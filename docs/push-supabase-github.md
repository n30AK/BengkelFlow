# Cara Push ke GitHub & Supabase (manual, 2 menit)

## 1) GitHub — https://github.com/n30AK/BengkelFlow

Repo lokal sudah commit `16f1256` di branch `main` (62 files).

### Opsi A: via token (di sandbox ini)
1. Buat Personal Access Token (GitHub → Settings → Developer settings → Tokens classic → Generate, scope `repo`).
2. Jalankan di terminal sandbox:
```
cd /home/user/BengkelFlow
git remote set-url origin https://<TOKEN>@github.com/n30AK/BengkelFlow.git
git push -u origin main
```

### Opsi B: download & push dari laptop
1. Download folder `/home/user/BengkelFlow` (zip).
2. Di laptop:
```
cd BengkelFlow
git remote add origin https://github.com/n30AK/BengkelFlow.git
git push -u origin main
```

## 2) Supabase — project qqznhuykohbcstbwhdof (INACTIVE)

Dashboard Anda menyebut `lphyebexxtuutbdjyqii`, tapi akun yang terhubung hanya punya `qqznhuykohbcstbwhdof` (INACTIVE/paused) di region ap-northeast-2.
API menolak `restore_project` (403) — harus restore manual.

### Langkah:
1. Buka https://supabase.com/dashboard/project/qqznhuykohbcstbwhdof
   - Jika project `lphyebexx...` yang dimaksud, login dengan akun yang punya akses ke project itu, lalu hubungkan ulang di Arena.
2. Klik **Restore** / **Unpause** (tunggu 1-2 menit hingga status ACTIVE).
3. Buka **SQL Editor** → jalankan berurutan:
   - `supabase/migrations/0001_schema.sql`
   - `supabase/migrations/0002_rls.sql`
   - `supabase/migrations/0003_seed.sql`
   Alternatif CLI:
```
supabase link --project-ref qqznhuykohbcstbwhdof
supabase db push
```
4. Verifikasi: `select * from public.bengkel;` harus muncul "BengkelFlow Demo".

## 3) Android APK

Build penuh butuh RAM 2GB+ & Android Studio. Di sandbox 1.9GB sering OOM.

Build lokal:
```
cd apps/android
# pastikan local.properties berisi:
# sdk.dir=/path/to/Android/Sdk
./gradlew assembleDebug
# APK ada di app/build/outputs/apk/debug/app-debug.apk
```

Source sudah siap: MainActivity (199 baris), BluetoothEmController (134), Em327Request (97), bagan offline.
