# BengkelFlow — Terms, Privacy & Disclaimer (Komersial)

**Versi 1.0 — 2026-12-27 — untuk `n30ak.github.io/BengkelFlow` + Supabase `lphyebexxtuutbdjyqii`**

---

## 1. Terms of Service

- BengkelFlow adalah **alat bantu diagnostik** untuk bengkel, bukan pengganti scanner resmi pabrikan (Toyota Techstream, Hino DX, Mercedes Xentry).
- Akun: 1 bengkel = 1 `bengkel_id`. Admin bengkel bertanggung jawab atas `profiles` (mekanik/viewer) dan `kendaraan` di bengkelnya. Dilarang akses bengkel lain (RLS `0008` enforce per-bengkel).
- Paket: Free trial 14 hari (max 5 kendaraan, 20 `uds_audit`/hari), Pro Rp199k/bulan (32 kendaraan 16 tipe, unlimited). Harga bisa berubah, notifikasi 14 hari.
- Pembayaran via Midtrans (akan diaktifkan) — invoice PPN 11% di `laporan` format `pdf/xlsx`. Keterlambatan 7 hari → akun jadi read-only.

## 2. Privacy Policy (PII)

- **Data yang disimpan:** `bengkel` (nama/alamat), `profiles` (nama/peran/telepon), `kendaraan` (nama/tipe/nopol/**VIN**), `hv_battery` (SOC/SOH/voltage), `uds_audit` (request/response hex).
- **VIN adalah PII EU GDPR.** Di DB: `v_kendaraan_masked` & `v_hv_health_masked` — non-admin hanya lihat `MRG***030`, full VIN hanya `is_admin()`. Log `uds_audit` tidak menyimpan VIN plain.
- **Lokasi:** Supabase `ap-south-1`, enkripsi at-rest AES-256, in-transit TLS. Backup PITR 7 hari (Free) / 30 hari (Pro).
- **Hak pengguna:** minta hapus data (`DELETE kendaraan` cascade ke `hv_battery/ecu_customization/uds_audit`) via `DELETE /rest/v1/kendaraan?id=eq.xxx` (RLS cek `bengkel_id = user_bengkel()`).
- **Tidak dijual** ke pihak ketiga. Hanya `udsoncan` lokal & `elmulator` SIM — tidak ada tracking iklan.

## 3. Disclaimer ELM327 / UDS (Wajib dibaca mekanik)

- **ELM327 clone bervariasi.** Adaptor `v1.5` fake sering gagal `ATSP0` & `7F 33`. Rekomendasi: **VGate vLinker FS** (updateable) atau **OBDLink**. Test kompatibilitas di `uds-console.html` sebelum reset.
- **UDS write berbahaya.** `0x2E (WDBI)` & `0x31 (Routine)` butuh `0x27 SecurityAccess` — seed berubah tiap session (anti-replay). Salah `DID` → `NRC 0x31 requestOutOfRange`, salah kondisi → `0x22 conditionsNotCorrect`, tanpa SA → `0x33 securityDenied`. Ikuti `did_catalog.requires_sa`.
- **Jangan tulis saat mesin jalan** kecuali routine butuh `engine running` (DPF `0204` butuh `coolant >70°C`). Untuk Alphard lampu `F121 HALOGEN→LED_AFS` → `10 03 extended → 27 01 seed → 27 02 key (seed XOR 0x1234 demo, real Toyota pakai algo proprietary) → 2E F121 → 31 02 02 AFS leveling` — butuh ign ON, kendaraan stationary. Salah urutan bisa `B1244/B1273` tetap.
- **Rate limit:** max 60 `uds_audit`/menit per mekanik (`uds_rate_ok()`). Jangan flood `0x22` — ECU bisa `0x21 busyRepeatRequest`.
- **Bengkel tanggung jawab.** Salah tulis bisa bikin DTC baru / lampu error. Selalu `03` baca → `22` cek → `validate/write` → `31` → `14` clear → test drive + cek `v_hv_health`.

## 4. Lisensi & Atribusi

- Stack aman MIT/Apache: `python-udsoncan MIT 1.26.1`, `kotlin-obd-api MIT`, `elmulator MIT`, `python-can MIT`, `py-uds MIT` (opsional). Lihat `NOTICE.md`. Tidak ada GPL/CC-NC ter-bundle.
- GLB 3D `vinish.dev` CC-BY 4.0 — atribusi di `assets/engines-glb/CREDITS.md`.

## 5. Kontak & SLA

- Support: WA BengkelFlow (jam kerja). Uptime target 99.5% (Pages + Supabase). Status di `https://status.supabase.com`.
- Pelanggaran: hapus data ilegal → `delete_project` irreversible.

---
*Dengan mendaftar, Anda setuju Terms ini + RLS 0008.*
