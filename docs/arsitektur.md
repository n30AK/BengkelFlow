# Arsitektur BengkelFlow

## Tenant: Bengkel
Satu bengkel = satu tenant. `bengkel.id` jadi foreign key di semua tabel.

## Peran
- **admin**: full RLS (SELECT/INSERT/UPDATE/DELETE semua tabel dalam bengkelnya)
- **mekanik**: own-only (hanya baris dimana `mekanik_id = auth.uid()` atau `created_by`)
- **viewer**: read-only

## Alur Data
Mekanik (Android) → Bluetooth ELM327 → OBD-II → DTC/LiveData → Supabase `perbaikan` → Admin Dashboard → KPI/Analitik

## File Penting
- `supabase/migrations/0001_schema.sql` — tabel + view v_kpi
- `supabase/migrations/0002_rls.sql` — helpers + policies
- `supabase/migrations/0003_seed.sql` — demo bengkel + 7 kendaraan
- `apps/admin-dashboard/data.js` — seed mirror (offline)
- `apps/android/app/src/main/java/com/bengkelflow/mekanik/` — Bluetooth + parser
