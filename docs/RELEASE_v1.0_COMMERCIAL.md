# BengkelFlow v1.0 Commercial — Release Notes (28 Dec 2026, skip Play Store)

**Live:** `n30ak.github.io/BengkelFlow` + Supabase `lphyebexxtuutbdjyqii` (ap-south-1, ACTIVE_HEALTHY, 17.12)

**Tag:** `v1.0-commercial` — `93eb4bf` + `b13e9e0` + `e7baa78` + `497c9e1` + `40546d5` + `ff710f6`

## Apa yang siap jual (tanpa Play Store)
- **16 tipe** 32 kendaraan 4 grup, tracer 19 modul real-time merah, multi-agent 5 agen
- **Full UDS** ELM327 `0x10/22/2E/31/27/14/11` — `ecu-reader.html` + `uds-console.html` (19 DID, 8 RID, SIM NRC 0x33/0x31/0x78)
- **HV deepening** 201.6V Prius / 259V Alphard Hybrid / 115V Wuling / 352V Ioniq, `v_hv_health` + SOH prediksi
- **Stack aman MIT/Apache:** `python-udsoncan 1.26.1`, `kotlin-obd-api 1.4.1`, `elmulator` 16 scenario, `NOTICE.md`
- **Hardening 0008:** RLS per-bengkel (`hv_battery` etc `kendaraan_milik_bengkel`), VIN mask `MRG***030`, `uds_rate_ok 60/min`, `did_catalog` public read
- **Billing Pro 0009:** `billing_plan` Free 5 kendaraan 20 UDS/hari → Pro 32 Rp199k (PPN 11% → 220.890), `bengkel_subscription` trial 14d, `v_billing_usage`, `can_add_kendaraan()`
- **Midtrans:** `midtrans-checkout` (Snap sandbox/prod, mock jika SERVER_KEY unset) + `midtrans-webhook` (active/past_due, periodEnd) + Invoice PPN PDF `tools/invoice/generator.py` → `samples/invoice-sample.pdf` 2.6K
- **Billing UI live:** `index.html` Billing card — Bayar Pro (fetch `bengkel_id` → POST `/functions/v1/midtrans-checkout` → redirect), Download Invoice, quota live, uptime/sentry badges
- **Sentry:** bundle 8.24.0 + `window.SENTRY_DSN` + `toastErr` capture, `.env.example`
- **Uptime:** `.github/workflows/uptime.yml` cron */15 + `QA_LOAD_MONITORING.md` + `k6_like.py` (15k kendaraan) + `backup/cron.sh` PITR
- **E2E:** `tests/e2e/bengkel_flow_e2e.spec.js` 4 spec + `playwright.config.js`, `android-ci` + `uds-tests` green
- **Legal:** `TERMS_PRIVACY_DISCLAIMER.md` (PPN, GDPR, ELM327 clone, SA seed tiap session)

## Cara live beta (5 menit)
1. Supabase Dashboard → SQL Editor → paste `0008_hardening_rls_commercial.sql` → Run, lalu `0009_billing_pro.sql` → Run
2. `supabase functions deploy midtrans-checkout midtrans-webhook uds-validate` (set `MIDTRANS_SERVER_KEY` & `SUPABASE_SERVICE_ROLE_KEY` di Vault)
3. Pages: `https://n30ak.github.io/BengkelFlow/apps/admin-dashboard/` → Billing → Bayar Pro → cek Snap sandbox
4. Set `window.SENTRY_DSN` di `index.html` atau via `localStorage`

## Belum (sesuai skip)
- Play Store (Android) — APK debug di CI, belum signed release

## Next (opsional)
- Midtrans production webhook verify signature + email invoice
- Supabase Pro upgrade (PITR 30 hari) untuk 300 bengkel
- Sentry performance + UptimeRobot dashboard public

