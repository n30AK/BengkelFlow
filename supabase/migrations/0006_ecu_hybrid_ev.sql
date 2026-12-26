-- ============================================================
-- 0006_ecu_hybrid_ev.sql
-- Multi-brand full-UDS ECU read/write + Hybrid/EV deepening + Alphard
-- Bekukan 3D: fokus ke ELM327/UDS, Alphard lamp ECU setting, HV battery
-- ============================================================

-- 1. Perluas tipe kendaraan: tambah alphard + alphard-hybrid (total 16 tipe)
do $$ begin
  if exists (select 1 from pg_constraint where conname='kendaraan_tipe_check' and conrelid='public.kendaraan'::regclass) then
    alter table public.kendaraan drop constraint kendaraan_tipe_check;
  end if;
end $$;
alter table public.kendaraan add constraint kendaraan_tipe_check check (tipe in (
  'mobil-bensin','mobil-diesel','mobil-hybrid','mobil-listrik',
  'suv','mpv','alphard','alphard-hybrid',
  'motor','motor-listrik',
  'pickup','truk-ringan','truk-berat','bus',
  'ambulance','angkot'
));

-- perbarui grup generated (alphard masuk mobil-penumpang)
drop view if exists public.v_kendaraan_grup;
alter table public.kendaraan drop column if exists grup;
alter table public.kendaraan add column grup text generated always as (
  case
    when tipe in ('mobil-bensin','mobil-diesel','mobil-hybrid','mobil-listrik','suv','mpv','alphard','alphard-hybrid') then 'mobil-penumpang'
    when tipe in ('motor','motor-listrik') then 'motor'
    when tipe in ('pickup','truk-ringan','truk-berat','bus') then 'niaga'
    when tipe in ('ambulance','angkot') then 'khusus'
    else 'lainnya'
  end
) stored;
create or replace view public.v_kendaraan_grup as
  select tipe, grup, count(*) as jumlah,
         count(*) filter (where status='normal') as normal,
         count(*) filter (where status='perhatian') as perhatian,
         count(*) filter (where status='bahaya') as bahaya,
         count(*) filter (where status='servis') as servis
  from public.kendaraan group by tipe, grup
  order by case grup when 'mobil-penumpang' then 1 when 'motor' then 2 when 'niaga' then 3 when 'khusus' then 4 else 5 end, tipe;

-- seed Alphard (demo)
insert into public.kendaraan (bengkel_id, nama, tipe, tahun, nomor_polisi, status, vin)
select b.id, v.nama, v.tipe, v.tahun, v.nopol, v.status, v.vin
from public.bengkel b, (values
  ('Toyota Alphard 2.5 G', 'alphard', 2023, 'B 3030 SA', 'normal', 'MRGAY3GS0P100030'),
  ('Toyota Alphard 3.5 S-C', 'alphard', 2022, 'B 3131 SB', 'perhatian', 'MRGAY3GS0P100031'),
  ('Toyota Alphard Hybrid 2.5 E-Four AH30', 'alphard-hybrid', 2023, 'B 3232 SH', 'normal', 'MRGAY3GS0H100032'),
  ('Toyota Alphard Hybrid 2.5 E-Four AH40', 'alphard-hybrid', 2024, 'B 3333 SH', 'bahaya', 'MRGAY4GS0H100033')
) as v(nama, tipe, tahun, nopol, status, vin)
where b.nama='BengkelFlow Demo' and not exists (select 1 from public.kendaraan k where k.nomor_polisi=v.nopol);

-- ============================================================
-- 2. ECU Profile — kemampuan per tipe/protokol (ELM327 multi-brand Full UDS)
-- ============================================================
create table if not exists public.ecu_profile (
  id uuid default gen_random_uuid() primary key,
  tipe text not null,
  ecu_name text not null, -- ECM, TCM, ABS, BCM, HV ECU, Battery ECU, EPS, etc
  protokol text not null, -- CAN 11bit 500k, CAN 250k, K-Line, CAN-FD, DoIP
  can_req text, -- mis. 7E0
  can_resp text, -- mis. 7E8
  layanan text[] default '{}', -- 0x10,0x22,0x2E,0x31,0x14,0x27
  butuh_security boolean default false,
  catatan text,
  unique(tipe, ecu_name)
);
alter table public.ecu_profile enable row level security;
drop policy if exists "ecu_profile_select" on public.ecu_profile;
create policy "ecu_profile_select" on public.ecu_profile for select using (true);

-- seed multi-brand (16 tipe × ECU)
insert into public.ecu_profile (tipe, ecu_name, protokol, can_req, can_resp, layanan, butuh_security, catatan) values
-- mobil bensin/diesel
('mobil-bensin','ECM','CAN 11bit 500k','7E0','7E8','{0x10,0x22,0x2E,0x31,0x14,0x27}','true','UDS Toyota 2NR/L15: Read VIN, DTC, Live PID + custom BCM'),
('mobil-bensin','BCM (Body)','CAN 500k','750','758','{0x22,0x2E,0x31}','true','Alphard-style: lampu DRL, auto-light sensitivity, door lock'),
('mobil-bensin','HVAC','CAN 500k','7B0','7B8','{0x22}','false','AC customization'),
('mobil-diesel','ECM-D','CAN 500k','7E0','7E8','{0x10,0x22,0x2E,0x31,0x14,0x27}','true','2GD-FTV: rail pressure, turbo vane, DPF'),
('mobil-diesel','DPF/EGR','CAN 500k','7E0','7E8','{0x22,0x31}','true','Regenerasi, EGR learn'),
-- hybrid
('mobil-hybrid','ECM','CAN 500k','7E0','7E8','{0x22,0x31}','true','2ZR-FXE Atkinson'),
('mobil-hybrid','HV ECU','CAN 500k','7E2','7EA','{0x22,0x31,0x14}','true','Hybrid control, SOC, SOH, cell voltage'),
('mobil-hybrid','Battery ECU','CAN 500k','7E2','7EA','{0x22}','false','HV battery 201.6V 28 modules'),
-- listrik
('mobil-listrik','EV ECU','CAN-FD 500k/2M','7E2','7EA','{0x22,0x31}','true','Wuling/Ioniq: inverter, OBC, BMS'),
('mobil-listrik','BMS','CAN-FD','7E3','7EB','{0x22}','false','LFP 17-77kWh, 800V, SOC/SOH, cell delta, temp'),
('mobil-listrik','OBC','CAN 500k','7E3','7EB','{0x22,0x31}','false','On-board charger 6.6kW, V2L'),
-- Alphard premium (fokus lampu)
('alphard','ECM','CAN 500k','7E0','7E8','{0x10,0x22,0x2E,0x31,0x14,0x27}','true','2GR-FKS 3.5 / 2AR-FE 2.5'),
('alphard','BCM','CAN 500k','750','758','{0x22,0x2E,0x31,0x27}','true','*** Lampu Alphard: headlight type (halogen/LED), DRL, auto-light, welcome light, fog, leveling — butuh 0x27 + 0x2E'),
('alphard','AFS (Adaptive Front)','CAN 500k','7A0','7A8','{0x22,0x2E}','true','AFS leveling init after lamp swap'),
('alphard-hybrid','ECM-HV','CAN 500k','7E0','7E8','{0x22,0x31}','true','A25A-FXS Hybrid + E-Four'),
('alphard-hybrid','HV ECU','CAN 500k','7E2','7EA','{0x22,0x31}','true','Hybrid E-Four, SOC/SOH 259V'),
('alphard-hybrid','BCM','CAN 500k','750','758','{0x22,0x2E,0x31,0x27}','true','Sama Alphard + HV interlock'),
-- motor
('motor','ECM','K-Line/CAN 250k','7E0','7E8','{0x22,0x14}','false','Yamaha NMAX: FI, Y-connect'),
('motor-listrik','EV-C','CAN 250k','7E2','7EA','{0x22}','false','Gesits: controller, 2x1.5kWh'),
-- niaga
('truk-ringan','ECM','CAN 250k','18DAF1DB','18DAF1E0','{0x22,0x31}','true','Hino N04C J1939 + UDS'),
('truk-berat','ECM','CAN 250k','18DAF1DB','18DAF1E0','{0x22,0x31,0x14}','true','J08E 7.7L + DPF'),
('bus','ECM','CAN 250k','18DAF1DB','18DAF1E0','{0x22,0x31}','true','OM906LA PLD/MR'),
-- khusus
('ambulance','BCM','CAN 500k','750','758','{0x22,0x2E,0x31}','true','Siren relay B1215 + full Alphard BCM'),
('angkot','ECM','CAN 500k','7E0','7E8','{0x22}','false','G15A simple')
on conflict (tipe, ecu_name) do nothing;

-- ============================================================
-- 3. HV Battery — hybrid & EV deepening
-- ============================================================
create table if not exists public.hv_battery (
  id uuid default gen_random_uuid() primary key,
  kendaraan_id uuid not null references public.kendaraan(id) on delete cascade,
  soc numeric(5,2), -- %
  soh numeric(5,2), -- %
  voltage numeric(6,1), -- V
  current numeric(6,1), -- A
  temp_max numeric(4,1),
  temp_min numeric(4,1),
  cell_delta_mv integer, -- mV
  cycles integer,
  capacity_kwh numeric(4,1),
  health text check (health in ('sehat','perhatian','bahaya')),
  updated_at timestamptz default now()
);
alter table public.hv_battery enable row level security;
drop policy if exists "hv_battery_select" on public.hv_battery;
create policy "hv_battery_select" on public.hv_battery for select using (true);
drop policy if exists "hv_battery_modify" on public.hv_battery;
create policy "hv_battery_modify" on public.hv_battery for all using (public.is_admin()) with check (public.is_admin());
create index if not exists idx_hv_kendaraan on public.hv_battery(kendaraan_id);

-- seed HV (existing hybrid/ev + new Alphard Hybrid)
insert into public.hv_battery (kendaraan_id, soc, soh, voltage, current, temp_max, temp_min, cell_delta_mv, cycles, capacity_kwh, health)
select k.id, v.soc, v.soh, v.voltage, v.current, v.tmax, v.tmin, v.delta, v.cycles, v.kwh, v.health
from public.kendaraan k
join (values
  ('B 5555 EE','mobil-hybrid', 68.5, 92.0, 201.6, 12.3, 38.2, 32.1, 18, 142, 1.6, 'sehat'),
  ('B 3232 SH','alphard-hybrid', 72.0, 88.5, 259.1, 8.7, 36.8, 30.5, 22, 89, 6.5, 'sehat'),
  ('B 3333 SH','alphard-hybrid', 45.2, 71.0, 245.3, -15.4, 52.3, 28.1, 85, 210, 6.5, 'bahaya'),
  ('B 6666 FF','mobil-listrik', 84.0, 96.5, 115.2, 22.1, 33.5, 29.8, 12, 45, 17.3, 'sehat'),
  ('B 7777 GG','mobil-listrik', 62.3, 89.0, 352.8, -45.2, 41.2, 31.0, 38, 98, 58.0, 'perhatian')
) as v(nopol, tipe, soc, soh, voltage, current, tmax, tmin, delta, cycles, kwh, health) on (k.nomor_polisi=v.nopol)
where not exists (select 1 from public.hv_battery h where h.kendaraan_id=k.id);

-- ============================================================
-- 4. ECU Customization — setting menu (Alphard lampu dkk)
-- ============================================================
create table if not exists public.ecu_customization (
  id uuid default gen_random_uuid() primary key,
  kendaraan_id uuid not null references public.kendaraan(id) on delete cascade,
  ecu_name text not null,
  parameter text not null, -- mis. Headlight_Type
  nilai text not null, -- HALOGEN / LED / LED_AFS
  nilai_sebelum text,
  status text default 'pending' check (status in ('pending','applied','failed')),
  mekanik_id uuid references public.profiles(id),
  created_at timestamptz default now(),
  applied_at timestamptz
);
alter table public.ecu_customization enable row level security;
drop policy if exists "ecu_custom_select" on public.ecu_customization;
create policy "ecu_custom_select" on public.ecu_customization for select using (true);
drop policy if exists "ecu_custom_modify" on public.ecu_customization;
create policy "ecu_custom_modify" on public.ecu_customization for all using (true) with check (true);
create index if not exists idx_ecu_custom_kendaraan on public.ecu_customization(kendaraan_id);

-- contoh Alphard lamp job (pending) — ganti lampu halogen → LED
insert into public.ecu_customization (kendaraan_id, ecu_name, parameter, nilai, nilai_sebelum, status)
select k.id, 'BCM', 'Headlight_Type', 'LED_AFS', 'HALOGEN', 'pending'
from public.kendaraan k where k.nomor_polisi='B 3030 SA'
and not exists (select 1 from public.ecu_customization c where c.kendaraan_id=k.id and c.parameter='Headlight_Type');

-- ============================================================
-- 5. ECU Session Log — audit trail baca/tulis (ELM327)
-- ============================================================
create table if not exists public.ecu_session_log (
  id uuid default gen_random_uuid() primary key,
  kendaraan_id uuid references public.kendaraan(id) on delete set null,
  mekanik_id uuid references public.profiles(id),
  service text not null, -- 0x22,0x2E,0x31,0x14
  can_req text,
  request_hex text,
  response_hex text,
  sukses boolean default true,
  created_at timestamptz default now()
);
alter table public.ecu_session_log enable row level security;
drop policy if exists "ecu_log_select" on public.ecu_session_log;
create policy "ecu_log_select" on public.ecu_session_log for select using (true);
drop policy if exists "ecu_log_insert" on public.ecu_session_log;
create policy "ecu_log_insert" on public.ecu_session_log for insert with check (true);
create index if not exists idx_ecu_log_kendaraan on public.ecu_session_log(kendaraan_id);
create index if not exists idx_ecu_log_created on public.ecu_session_log(created_at desc);

-- Realtime
do $$ declare t text; begin foreach t in array array['hv_battery','ecu_customization','ecu_session_log'] loop if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and tablename=t) then execute 'alter publication supabase_realtime add table public.'||t; end if; end loop; end $$;
