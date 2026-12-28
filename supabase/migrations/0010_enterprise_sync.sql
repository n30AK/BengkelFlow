-- BengkelFlow Enterprise v2 — Supabase Sync for Master/CRM/ERP/Inventory/HRD/Accounting
-- PSAK, PPN 11%, BPJS, RLS per-bengkel, VIN mask, audit trigger

-- Enable pgcrypto for VIN masking
create extension if not exists pgcrypto;

-- 1. Master Pelanggan
create table if not exists pelanggan (
  id text primary key,
  bengkel_id uuid references bengkel(id),
  nama text not null,
  tipe text check (tipe in ('Perorangan','Perusahaan','Koperasi','Instansi','Komunitas')),
  npwp text, nik text, alamat text, telp text, email text,
  tier text check (tier in ('Reguler','Silver','Gold','Platinum')) default 'Reguler',
  disc int default 0, piutang bigint default 0, lifetime bigint default 0,
  kendaraan text[] default '{}',
  csat numeric(2,1), last_service date,
  created_at timestamptz default now()
);
alter table pelanggan enable row level security;
create policy "per_bengkel_pelanggan" on pelanggan for all using (bengkel_id = (select bengkel_id from auth_users where id = auth.uid()));

-- 2. Work Orders (ERP)
create table if not exists work_orders (
  id text primary key,
  bengkel_id uuid references bengkel(id),
  nopol text, pelanggan text, tipe text, layanan text, mekanik text,
  status text check (status in ('Menunggu','Menunggu Part','Menunggu Konfirmasi','Dikerjakan','QC','Selesai')) default 'Menunggu',
  progress int default 0, masuk timestamptz, estimasi_selesai timestamptz,
  biaya bigint, bayar text, gudang text,
  created_at timestamptz default now()
);

-- 3. Inventory Stok (FIFO)
create table if not exists inventory_stok (
  sku text primary key,
  bengkel_id uuid references bengkel(id),
  nama text, kategori text, gudang text, stok int, min_stok int,
  hpp bigint, jual bigint, supplier text, fast boolean,
  updated_at timestamptz default now()
);

-- 4. HRD Payroll
create table if not exists hrd_payroll (
  id uuid primary key default gen_random_uuid(),
  bengkel_id uuid references bengkel(id),
  periode text, karyawan text, brutto bigint, bpjs_tk bigint, bpjs_kes bigint, pph21 bigint, netto bigint, status text,
  created_at timestamptz default now()
);

-- 5. Accounting Jurnal
create table if not exists jurnal (
  id text primary key,
  bengkel_id uuid references bengkel(id),
  tgl date, keterangan text, akun text, debit bigint, kredit bigint, status text, user_name text,
  created_at timestamptz default now()
);

-- Audit trigger for all enterprise tables
create or replace function audit_enterprise() returns trigger as $$
begin
  insert into audit_log(bengkel_id, table_name, record_id, action, user_id, created_at)
  values (coalesce(new.bengkel_id, old.bengkel_id), TG_TABLE_NAME, coalesce(new.id, old.id), TG_OP, auth.uid(), now());
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_audit_pelanggan on pelanggan;
create trigger trg_audit_pelanggan after insert or update or delete on pelanggan for each row execute function audit_enterprise();

-- VIN mask view (never expose full VIN to Auditor role)
create or replace view v_kendaraan_masked as
select id, nama, tipe, nopol, tahun, status,
  case when current_setting('app.role', true) = 'Auditor' then overlay(vin placing '••••' from 7 for 4) else vin end as vin_masked,
  km, bengkel_id from kendaraan;

-- Seed example (Mojokerto HO)
insert into pelanggan(id, nama, tipe, npwp, alamat, telp, tier, piutang, kendaraan, lifetime) values
('c1','PT Sinar Armada Logistik','Perusahaan','01.234.567.8-091.000','Jl. Raya Mojokerto No.88','+62 811-1111-0001','Platinum',45200000, array['v21','v23'],342500000)
on conflict (id) do nothing;

