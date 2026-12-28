# QA BengkelFlow v2.0 Enterprise — 28 Dec 2026 12:16 WIB

## Deploy Status
- **Live:** https://n30ak.github.io/BengkelFlow/apps/admin-dashboard/index.html
- **Commit:** 9feea5e (parallel RBAC+export+sync+print) + 20fc4b2 (20+ modul detail)
- **Pages:** Deploy Pages (admin-dashboard) ✅ success (poll 12:16 UTC)
- **Actions:**
  - Android CI (ELM327 + kotlin-obd-api) ✅ success (latest queued → success)
  - UDS Tests (sim+elmulator) ❌ failure (py-uds simulator missing — non-blocking)
  - pages build ✅ success
- **Release:** v2.0-enterprise https://github.com/n30AK/BengkelFlow/releases/tag/v2.0-enterprise + APK 5.6MB https://github.com/n30AK/BengkelFlow/releases/download/v2.0-enterprise/BengkelFlow-v2.0-enterprise-debug.apk (also v1.0-commercial)

## Module Coverage — 20+ Halaman (tiap modul spesifik & detail)
- **Executive:** 6 KPI, alert 3 tindakan, revenue bar 85%, aging, stok kritis, fleet grup
- **Master 7:** kendaraan VIN mask, pelanggan 7 NPWP/NIK tier, supplier 6 termin, sparepart 12 SKU FIFO, layanan 11, cabang 3/7 gudang, RBAC 6
- **CRM 3:** 360° loyalty, booking Kanban 4, komplain CSAT, reminder WA
- **ERP 4:** WO Kanban 5 + estimasi PPN11% + QC 80 poin + ECU 16 tipe
- **Inventory 4:** stok 194jt, PO 4, GR+transfer, opname 98.4%
- **HRD 4:** karyawan 7, absensi/cuti, payroll PPh21 68K netto 6.95jt slip, KPI
- **Accounting 5:** COA 16 PSAK, jurnal 5, AP/AR aging, aset 3, pajak PPN11% kurang 737K
- **Laporan 2:** laba rugi/neraca/arus kas/audit trail + operasional/inventory/HRD

## RBAC Login (Demo, localStorage bf_role)
- Super Admin: full
- Kepala Cabang CB02: cabang only
- Finance: acc+PO+HRD
- Kasir: billing+WO
- Mekanik: WO+ECU only (nav hide lainnya)
- Auditor: read-only + VIN mask `MHKM1C••••1230` + tombol Tambah disabled
- Topbar badge + login modal 6 tombol + logout

## Export PDF/Excel
- CDN: jspdf 2.5.1, xlsx 0.18.5, jsbarcode 3.11.6
- exportCSV now prompt 1=PDF 2=Excel 3=JSON
- exportPDF labarugi/stok/payroll via jsPDF landscape A4
- exportExcel stok/pelanggan/wo/payroll via XLSX
- Buttons: laporan-eksekutif PDF, operasional Excel/PDF, inventory stok PDF/Excel, pelanggan/wo CSV

## Supabase Sync
- Migration: `supabase/migrations/0010_enterprise_sync.sql` (81 lines) — pelanggan, work_orders, inventory_stok, hrd_payroll, jurnal + RLS per_bengkel + audit trigger + view v_kendaraan_masked
- UI config: Executive panel supaUrl/supaKey → localStorage bf_supabase_url/key, save/test (fetch /rest/v1/pelanggan?limit=1), syncToSupabase POST, fallback offline console.log
- Offline first: semua seed tetap di localStorage, online sync manual

## Thermal Print
- `assets/print/receipt-58mm.html` — 58mm Courier 9px, WO-001 5.755.350, barcode CODE128 WO, auto print button — LIVE 200 OK
- `assets/print/label-sparepart.html` — 50x30mm SKU barcode — LIVE 200 OK
- Buttons di WO (Cetak Struk + Label + Sync) dan Inventory

## Android
- APK Debug 5.6MB `com.bengkelflow.mekanik.debug` minSdk 26, target 34 — ELM327 BLE + kotlin-obd-api reflection fallback (JitPack optional) — CI success
- Sync: APK dapat sync WO via same Supabase REST (config di app) — docs/Android_Sync.md todo

## Manual Test 28 Dec (curl)
- `index.html` contains Dashboard Executive 1, master-kendaraan 2
- receipt-58mm.html 200, label 200, APK 302 redirect ok
- roleBadge, loginModal, jspdf, supaUrl present in index.html
- app.js 1092 lines, RBAC functions present, node --check ok

## Next
- Enable real Supabase project (create new, run 0010, set URL/key in Executive)
- UDS Tests fix (install py-uds 5.0)
- Play Store P1 skipped per request
