# BengkelFlow — Diagnostik Kendaraan Modern

> **Diagnostik kendaraan modern — dari dashboard admin sampai genggaman mekanik**

BengkelFlow adalah sistem diagnostik kendaraan berbasis **OBD-II** yang mencakup:

| Komponen | Lokasi | Fungsi |
|---|---|---|
| Admin Dashboard | `apps/admin-dashboard/` | Enterprise system management untuk admin (armada, laporan perbaikan, mekanik, analitik) |
| Android App | `apps/android/` | Aplikasi untuk mekanik: ELM327 Bluetooth SPP, Live Data, DTC, bagan |
| Supabase Backend | `supabase/migrations/` | Skema + RLS (admin full, mekanik own-only, viewer read-only) |
| Core Packages | `packages/core/` | Bagan 2D/3D, simulasi Multi-Agent, sesi |
| Python Scanner | `tools/python-scanner/` | CLI scanner OBD-II Python |

## Arsitektur
\`\`\`
BengkelFlow/
├── apps/
│   ├── admin-dashboard/   # Dashboard admin (offline localStorage + Supabase)
│   └── android/           # Android app mekanik (Kotlin)
├── packages/core/
│   ├── system-flow/       # Bagan 2D (primary) + 3D (secondary)
│   ├── simulasi/          # Multi-Agent AI (5 agents, offline rule-based)
│   └── sessions/
├── tools/python-scanner/
├── supabase/migrations/   # 0001 schema, 0002 RLS, 0003 seed
├── docs/
└── README.md
\`\`\`

## Quickstart

### Admin Dashboard (offline demo)
1. Buka `apps/admin-dashboard/index.html` di browser.
2. Data demo 7 kendaraan / 5 mekanik / 8 laporan (localStorage \`bf_admin_v1\`).
3. Tambah laporan, export JSON, reset.

### Android App
1. Buka `apps/android/` di Android Studio.
2. \`local.properties\`: \`sdk.dir=/path/to/android/sdk\`
3. Build: \`./gradlew assembleDebug\` (butuh RAM 2GB+, JDK 17/21, Android SDK 34).
4. Pairing ELM327 di Settings Android → Hubungkan → DTC / Live Data / Hapus / Bagan.

### Supabase Backend
\`\`\`bash
supabase login
supabase link --project-ref <ref>
supabase db push
# atau jalankan manual di SQL Editor:
# 0001_schema.sql → 0002_rls.sql → 0003_seed.sql
\`\`\`

## Mode Demo vs Live
- **Demo offline**: dashboard & app jalan tanpa internet (localStorage / Mode Demo fallback).
- **Live Supabase**: admin & mekanik sinkron via Postgres RLS.

## Catatan Penting
- Rekomendasi di bagan \`06-system-flow\` adalah **konten generik hand-coded**, bukan output AI.
- Multi-Agent AI (5 agents) ada di \`04-simulasi\` / \`packages/core/simulasi\` (offline rule-based).
- Build Android di sandbox terbatas RAM (1.5GB); untuk APK gunakan Android Studio lokal.

## Lisensi
MIT
