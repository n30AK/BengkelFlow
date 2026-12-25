-- ============================================================
--  BengkelFlow — 0001_schema.sql
--  Skema database enterprise: bengkel → profil mekanik → armada
--  → perbaikan (repair) → checklist → temuan → laporan
-- ============================================================

create extension if not exists "pgcrypto";

-- ============================================================
-- Workshops / Bengkel (enterprise tenant)
-- ============================================================
create table if not exists public.bengkel (
  id uuid default gen_random_uuid() primary key,
  nama text not null,
  alamat text,
  telepon text,
  email text,
  aktif boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- Profiles (admin / mekanik / viewer) — extend auth.users
-- ============================================================
create table if not exists public.profiles (
  id uuid references auth.users(id) primary key,
  nama text not null,
  peran text not null default 'mekanik'
    check (peran in ('admin','mekanik','viewer')),
  telepon text,
  bengkel_id uuid references public.bengkel(id),
  foto_url text,
  aktif boolean default true,
  created_at timestamptz default now()
);

-- ============================================================
-- Armada / Kendaraan
-- ============================================================
create table if not exists public.kendaraan (
  id uuid default gen_random_uuid() primary key,
  bengkel_id uuid references public.bengkel(id) on delete set null,
  nama text not null,                   -- e.g. "Hino Deutro Euro4"
  tipe text not null
    check (tipe in ('mobil-bensin','mobil-diesel','motor','truk-ringan','truk-berat')),
  tahun integer,
  nomor_polisi text,
  vin text,
  status text default 'normal'
    check (status in ('normal','perhatian','bahaya','servis')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- Laporan Perbaikan (1 record = 1 job / perbaikan)
-- ============================================================
create table if not exists public.perbaikan (
  id uuid default gen_random_uuid() primary key,
  bengkel_id uuid references public.bengkel(id) on delete set null,
  kendaraan_id uuid references public.kendaraan(id) on delete set null,
  mekanik_id uuid references public.profiles(id),
  komponen text not null,               -- engine | turbo | injector | alternator | ...
  skenario text,                        -- e.g. "Alternator Rusak"
  diagnostik text,                      -- hasil diagnosa
  dtc text[] default '{}',              -- DTC array
  status text default 'pending'
    check (status in ('pending','selesai','verifikasi','ditolak')),
  catatan text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  selesai_pada timestamptz
);

-- ============================================================
-- Checklist item (1 record = 1 langkah perbaikan)
-- ============================================================
create table if not exists public.checklist_item (
  id uuid default gen_random_uuid() primary key,
  perbaikan_id uuid not null references public.perbaikan(id) on delete cascade,
  urutan integer not null,
  langkah text not null,
  selesai boolean default false,
  catatan text,
  selesai_pada timestamptz,
  created_at timestamptz default now()
);

-- ============================================================
-- Temuan Tahap (findings dari auto-trace)
-- ============================================================
create table if not exists public.findings (
  id uuid default gen_random_uuid() primary key,
  perbaikan_id uuid not null references public.perbaikan(id) on delete cascade,
  tahap text not null,
  status text not null check (status in ('normal','perhatian','bermasalah')),
  nilai text,
  created_at timestamptz default now()
);

-- ============================================================
-- Laporan output (PDF / XLSX / CSV / DOCX)
-- ============================================================
create table if not exists public.laporan (
  id uuid default gen_random_uuid() primary key,
  perbaikan_id uuid not null references public.perbaikan(id) on delete cascade,
  format text not null check (format in ('pdf','xlsx','csv','docx','txt')),
  file_path text,
  dibuat timestamptz default now()
);

-- ============================================================
-- Trigger: updated_at
-- ============================================================
create or replace function public.set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_bengkel_updated on public.bengkel;
create trigger trg_bengkel_updated before update on public.bengkel
  for each row execute function public.set_updated_at();

drop trigger if exists trg_kendaraan_updated on public.kendaraan;
create trigger trg_kendaraan_updated before update on public.kendaraan
  for each row execute function public.set_updated_at();

drop trigger if exists trg_perbaikan_updated on public.perbaikan;
create trigger trg_perbaikan_updated before update on public.perbaikan
  for each row execute function public.set_updated_at();

-- ============================================================
-- Indexes (enterprise query performance)
-- ============================================================
create index if not exists idx_kendaraan_bengkel  on public.kendaraan(bengkel_id);
create index if not exists idx_kendaraan_status   on public.kendaraan(status);
create index if not exists idx_perbaikan_bengkel  on public.perbaikan(bengkel_id);
create index if not exists idx_perbaikan_kendaraan on public.perbaikan(kendaraan_id);
create index if not exists idx_perbaikan_mekanik  on public.perbaikan(mekanik_id);
create index if not exists idx_perbaikan_status   on public.perbaikan(status);
create index if not exists idx_perbaikan_created  on public.perbaikan(created_at desc);
create index if not exists idx_checklist_perbaikan on public.checklist_item(perbaikan_id);
create index if not exists idx_findings_perbaikan  on public.findings(perbaikan_id);
create index if not exists idx_laporan_perbaikan  on public.laporan(perbaikan_id);

-- ============================================================
-- View: ringkasan dashboard admin (KPI)
-- ============================================================
create or replace view public.v_kpi as
  select
    (select count(*) from public.kendaraan)                       as total_kendaraan,
    (select count(*) from public.perbaikan)                       as total_perbaikan,
    (select count(*) from public.perbaikan where status = 'pending') as pending,
    (select count(*) from public.perbaikan where status = 'selesai') as selesai,
    (select count(*) from public.checklist_item where selesai)    as checklist_done,
    (select count(*) from public.checklist_item)                  as checklist_total,
    (select komponen from public.perbaikan
       group by komponen order by count(*) desc limit 1)          as komponen_paling_gagal,
    (select count(*) from public.findings where status = 'bermasalah') as temuan_bermasalah;

-- Realtime: subscribe profil, kendaraan, perbaikan, checklist, laporan (idempoten)
do $$
declare t text;
begin
  foreach t in array array['bengkel','kendaraan','perbaikan','checklist_item','laporan']
  loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and tablename = t
    ) then
      execute 'alter publication supabase_realtime add table public.' || t;
    end if;
  end loop;
end $$;
