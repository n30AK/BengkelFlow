# QA, Load & Monitoring — BengkelFlow Komersial (skip Play Store)

## 1. E2E Checklist (manual 15 menit)

**Skenario enterprise:** `bengkel → mekanik → armada → perbaikan → checklist → temuan → laporan`

1. Login sebagai `admin@bengkel-demo` → `kalkun?` → cek `v_kendaraan_grup` 16 tipe
2. Tambah kendaraan `Alphard Hybrid B 9999 ZZ` → cek `grup mobil-penumpang` auto
3. Buat `perbaikan` `P0A7F` di `v32` → `checklist_item` 3 langkah → centang 2 → `findings` 1 `bermasalah`
4. Buka `uds-console.html` → `alphard-hybrid → 22 FEC0 (SOC)` → SIM `62 F1 21` → via API `uds/write F121 LED_AFS` → harus `7F 33` tanpa SA → `27 01` seed → `27 02` key → `2E` OK → `31 0203` HV balancing `7F 78` pending
5. `laporan` → Export `pdf/xlsx/csv` → cek `TERMS_PRIVACY_DISCLAIMER.md` muncul di footer

**Pass jika:** RLS per-bengkel (user A tidak lihat kendaraan user B), VIN mask `MRG***030` untuk viewer, `uds_audit` terisi `sukses=false` untuk NRC.

## 2. Load Test (Supabase + Pages)

**Target komersial:** 300 bengkel × 50 kendaraan = 15k kendaraan, 30k perbaikan, 90k `uds_audit`/bulan.

**Cara run (tanpa Play Store):**
```bash
# tools/load-test (k6 atau simple python)
pip install postgrest-py
python tools/load-test/k6_like.py --bengkel 300 --kendaraan 50 --uds 100
# atau via pgbench
pgbench -h db.lphyebexxtuutbdjyqii.supabase.co -U postgres -c 20 -t 100 -f query.sql
```

**Query.sql contoh:**
```sql
select * from v_hv_health_masked limit 50;
select * from did_catalog where 'alphard-hybrid' = any(tipe);
insert into uds_audit(kendaraan_id, tipe, service, did, request_hex) values ('...','alphard','0x22',65280,'22FEC0');
```

**Batas Free:** Supabase Free 500MB DB + 50k MAU — untuk 300 bengkel butuh **Pro $25/mo** (8GB + PITR 30 hari). Monitor di Dashboard → Usage.

## 3. Monitoring

- **Uptime:** UptimeRobot `GET https://n30ak.github.io/BengkelFlow/` + `GET https://lphyebexxtuutbdjyqii.supabase.co/rest/v1/did_catalog?select=did` (anon key) — alert 5 menit.
- **Sentry (opsional):** di `apps/admin-dashboard/app.js` + `uds-console.html`
  ```js
  import * as Sentry from "@sentry/browser";
  Sentry.init({ dsn: "https://xxx@o123.ingest.sentry.io/456", tracesSampleRate: 0.1 });
  ```
- **Supabase:** Dashboard → Logs → `postgres` slow query (>500ms) → index `idx_uds_audit_created` sudah, tambah `idx_hv_kendaraan`.
- **Pages:** GitHub → Insights → Traffic, Actions → `uds-tests` & `android-ci` green.

## 4. Backup & Restore

- Free: auto backup 7 hari, restore via Dashboard → Backups → Restore (downtime ~5 menit).
- Pro: PITR 30 hari + `pg_dump` cron via `tools/backup/cron.sh`.

## 5. CI Gate

- `uds-tests.yml` harus green sebelum merge `main` (block via Branch protection → Require status checks).
- `android-ci.yml` `assembleDebug` artifact — bukan Play Store, tapi APK internal via `app/build/outputs/apk/debug`.

## 6. Runbooks

- **RLS bocor:** cek `select * from pg_policies where tablename='uds_audit'` — harus `user_bengkel()` bukan `true`.
- **NRC flood:** `select mekanik_id,count(*) from uds_audit where created_at>now()-'1h'::interval group by 1 having count(*)>200` → block user.
- **VIN leak:** `select * from v_kendaraan_masked limit 1` — non-admin harus `***`.

