-- ============================================================
-- 0007_uds_deepening.sql — BengkelFlow UDS Deepening (MIT stack)
-- Sinkron did_catalog + routine_catalog + audit SOH prediction
-- Tools: python-udsoncan MIT + elmulator MIT — aman
-- ============================================================

-- 1. DID Catalog (mirror tools/uds-service/app/did_catalog.py)
create table if not exists public.did_catalog (
  did int primary key, -- e.g. 61985 = 0xF121
  name text not null, -- Headlight_Type
  codec text not null, -- enum:HALOGEN/LED/LED_AFS / u8 pct / u16 /10 V
  ecu_name text not null, -- BCM 750, HV 7E2, etc
  tipe text[] default '{}', -- array tipe yang support
  writable boolean default false,
  requires_sa boolean default false,
  catatan text
);
alter table public.did_catalog enable row level security;
drop policy if exists "did_catalog_select" on public.did_catalog;
create policy "did_catalog_select" on public.did_catalog for select using (true);

insert into public.did_catalog (did, name, codec, ecu_name, tipe, writable, requires_sa, catatan) values
(61696, 'VIN', 'ascii:17', 'ECM/BCM', '{}', false, false, 'VIN via 0xF190'),
(61724, 'ECU_SERIAL', 'ascii', 'ECM', '{}', false, false, 'ECU serial'),
(61856, 'CALIBRATION_ID', 'hex', 'ECM', '{}', false, false, 'CalID'),
(61985, 'Headlight_Type', 'enum:HALOGEN/LED/LED_AFS', 'BCM 750', '{alphard,alphard-hybrid}', true, true, 'B1244 — butuh 0x27 seed/key'),
(61986, 'DRL_Enable', 'bool', 'BCM 750', '{alphard,alphard-hybrid}', true, false, 'Daytime Running Light'),
(61987, 'Welcome_Light', 'bool', 'BCM 750', '{alphard}', true, false, 'Welcome light'),
(61988, 'Auto_Light_Sensitivity', 'u8 1-5', 'BCM 750', '{alphard,alphard-hybrid}', true, false, 'Auto light 1-5'),
(61989, 'AFS_Offset', 's16', 'AFS 7A0', '{alphard,alphard-hybrid,suv}', true, false, 'B1273 leveling — after 0x2E need 31 0202'),
(65280, 'HV_SOC', 'u8 pct', 'HV 7E2/7EA', '{mobil-hybrid,alphard-hybrid,mobil-listrik,motor-listrik}', false, false, 'SOC via 22 FEC0'),
(65281, 'HV_SOH', 'u8 pct', 'HV 7E2', '{mobil-hybrid,alphard-hybrid}', false, false, 'State of Health'),
(65282, 'HV_Voltage', 'u16 /10 V', 'HV 7E2', '{mobil-hybrid,alphard-hybrid,mobil-listrik}', false, false, '201.6V Prius / 259V AH30 / 115V Wuling / 352V Ioniq'),
(65283, 'HV_Current', 's16 /10 A', 'HV 7E2', '{mobil-hybrid,alphard-hybrid,mobil-listrik}', false, false, 'Current A'),
(65284, 'HV_Delta_mV', 'u16 mV', 'HV 7E2', '{mobil-hybrid,alphard-hybrid}', false, false, 'Cell delta — >30mV perhatian, >85mV P0A80'),
(65285, 'HV_Temp_Max', 's8 C', 'HV 7E2', '{mobil-hybrid}', false, false, 'Temp max'),
(65286, 'HV_Cycles', 'u16', 'BMS 7E3', '{mobil-hybrid,mobil-listrik}', false, false, 'Cycle count'),
(65296, 'Turbo_Boost_bar', 'u16 /100 bar', 'ECM-D 7E0', '{mobil-diesel,truk-ringan,truk-berat}', false, false, 'P0299 underboost'),
(65297, 'DPF_Soot_pct', 'u8 pct', 'DPF 7E4', '{mobil-diesel,truk-ringan,truk-berat}', false, false, 'DPF soot'),
(65298, 'EGR_Position_pct', 'u8 pct', 'EGR 7E5', '{mobil-diesel,truk-berat,bus}', false, false, 'EGR position'),
(65299, 'Rail_Pressure_bar', 'u16 bar', 'ECM-D 7E0', '{mobil-diesel,pickup,truk-berat}', false, false, 'P0087 low rail'),
(65248, 'Siren_Relay', 'bool', 'BCM 750', '{ambulance}', true, false, 'B1215 siren relay'),
(65249, 'IPC_Status', 'bool', 'IPC', '{angkot}', false, false, 'U0155 IPC lost')
on conflict (did) do update set name=excluded.name, codec=excluded.codec, ecu_name=excluded.ecu_name, tipe=excluded.tipe, writable=excluded.writable, requires_sa=excluded.requires_sa, catatan=excluded.catatan;

-- 2. Routine Catalog
create table if not exists public.routine_catalog (
  rid int primary key, -- 0x0201 = 513
  name text not null,
  ecu_name text not null,
  tipe text[] default '{}',
  control text default 'start/stop',
  requires_sa boolean default false,
  catatan text
);
alter table public.routine_catalog enable row level security;
drop policy if exists "routine_catalog_select" on public.routine_catalog;
create policy "routine_catalog_select" on public.routine_catalog for select using (true);

insert into public.routine_catalog (rid, name, ecu_name, tipe, control, requires_sa, catatan) values
(513, 'Alternator_Test', 'ECM 18DAF1DB', '{truk-ringan}', 'start/stop', false, 'P0620'),
(514, 'AFS_Leveling_Calibration', 'AFS 7A0', '{alphard,alphard-hybrid}', 'start', true, 'B1273 — must after Headlight_Type, ign ON, stationary'),
(515, 'HV_Balancing', 'HV 7E2', '{mobil-hybrid,alphard-hybrid}', 'start', false, 'P0A80 delta >30mV — 7F 78 pending 30-60s'),
(516, 'DPF_Regeneration', 'DPF 7E4', '{mobil-diesel}', 'start', false, 'P0401 soot >80%'),
(517, 'Turbo_VNT_Learn', 'ECM-D 7E0', '{mobil-diesel,truk-ringan}', 'start', false, 'P0299'),
(518, 'EGR_Learn', 'EGR 7E5', '{mobil-diesel,truk-berat}', 'start', false, 'EGR learn'),
(519, 'Idle_Learn', 'ECM 7E0', '{motor}', 'start', false, 'P0507 throttle learn'),
(520, 'SOC_Calibration', 'BMS 7E3', '{mobil-listrik}', 'start', false, 'SOC drift 62->84%')
on conflict (rid) do update set name=excluded.name, ecu_name=excluded.ecu_name, tipe=excluded.tipe, control=excluded.control, requires_sa=excluded.requires_sa, catatan=excluded.catatan;

-- 3. UDS Audit — deepening ecu_session_log dengan seed/key/did/routine/nrc
create table if not exists public.uds_audit (
  id uuid default gen_random_uuid() primary key,
  kendaraan_id uuid references public.kendaraan(id) on delete set null,
  mekanik_id uuid references public.profiles(id),
  tipe text,
  service text not null, -- 0x10/0x22/0x2E/0x31/0x14/0x27/0x11
  did int references public.did_catalog(did),
  rid int references public.routine_catalog(rid),
  can_req text,
  can_resp text,
  request_hex text,
  response_hex text,
  nrc int, -- null = positive, else 0x33,0x31,0x22,0x78 etc
  sukses boolean default true,
  durasi_ms int,
  created_at timestamptz default now()
);
alter table public.uds_audit enable row level security;
drop policy if exists "uds_audit_select" on public.uds_audit;
create policy "uds_audit_select" on public.uds_audit for select using (true);
drop policy if exists "uds_audit_insert" on public.uds_audit;
create policy "uds_audit_insert" on public.uds_audit for insert with check (true);
create index if not exists idx_uds_audit_kendaraan on public.uds_audit(kendaraan_id);
create index if not exists idx_uds_audit_did on public.uds_audit(did);
create index if not exists idx_uds_audit_rid on public.uds_audit(rid);
create index if not exists idx_uds_audit_created on public.uds_audit(created_at desc);
create index if not exists idx_uds_audit_nrc on public.uds_audit(nrc) where nrc is not null;

-- 4. HV Health View + SOH prediction helper
create or replace view public.v_hv_health as
select
  k.id as kendaraan_id, k.nama, k.tipe, k.nomor_polisi, k.status,
  h.soc, h.soh, h.voltage, h.current, h.temp_max, h.temp_min, h.cell_delta_mv, h.cycles, h.capacity_kwh, h.health,
  case when h.cell_delta_mv > 85 then 'P0A80—balancing urgent'
       when h.cell_delta_mv > 30 then 'perhatian—schedule balancing'
       when h.soh < 70 then 'P0A7F—degradasi'
       else 'sehat' end as hv_status,
  -- simple SOH prediction: linear degr 0.08% per cycle (Prius) / 0.05% EV
  greatest(0, h.soh - (h.cycles * case when k.tipe like '%hybrid%' then 0.08 when k.tipe='mobil-listrik' then 0.05 else 0.07 end)) as soh_pred_100cycles,
  h.updated_at
from public.kendaraan k join public.hv_battery h on h.kendaraan_id=k.id;

-- 5. Helper: log UDS (dipakai tools/uds-service -> supabase)
create or replace function public.log_uds(
  p_kendaraan uuid, p_tipe text, p_service text, p_did int, p_rid int,
  p_req text, p_resp text, p_nrc int, p_sukses boolean, p_durasi int
) returns uuid language plpgsql security definer as $$
declare nid uuid;
begin
  insert into public.uds_audit(kendaraan_id, tipe, service, did, rid, request_hex, response_hex, nrc, sukses, durasi_ms)
  values (p_kendaraan, p_tipe, p_service, p_did, p_rid, p_req, p_resp, p_nrc, p_sukses, p_durasi) returning id into nid;
  return nid;
end $$;

-- Realtime
do $$ declare t text; begin foreach t in array array['did_catalog','routine_catalog','uds_audit'] loop if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and tablename=t) then execute 'alter publication supabase_realtime add table public.'||t; end if; end loop; end $$;
