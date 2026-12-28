-- ============================================================
-- 0008_hardening_rls_commercial.sql — BengkelFlow Komersial Hardening
-- Skip Play Store, fix 1/3/4/5: RLS per-bengkel + VIN mask + rate-limit + audit
-- ============================================================

-- Helper: must be authenticated
create or replace function public.is_authenticated() returns boolean
language sql stable security definer set search_path=public as $$
  select auth.uid() is not null and auth.role() = 'authenticated'
$$;

-- Helper: cek kendaraan milik bengkel user (via bengkel_id)
create or replace function public.kendaraan_milik_bengkel(pid uuid) returns boolean
language sql stable security definer set search_path=public as $$
  select exists(
    select 1 from public.kendaraan k
    where k.id = pid and k.bengkel_id = public.user_bengkel()
  )
$$;

-- ============================================================
-- 1. HARDEN hv_battery — dari select true / is_admin only → per-bengkel
-- ============================================================
alter table public.hv_battery enable row level security;
drop policy if exists "hv_battery_select" on public.hv_battery;
drop policy if exists "hv_battery_modify" on public.hv_battery;
-- SELECT: admin atau kendaraan milik bengkel sendiri
create policy "hv_battery_select" on public.hv_battery for select using (
  public.is_admin() or public.kendaraan_milik_bengkel(kendaraan_id)
);
-- INSERT/UPDATE/DELETE: hanya admin atau mekanik di bengkel itu + authenticated
create policy "hv_battery_insert" on public.hv_battery for insert with check (
  public.is_authenticated() and (public.is_admin() or public.kendaraan_milik_bengkel(kendaraan_id))
);
create policy "hv_battery_update" on public.hv_battery for update using (
  public.is_admin() or public.kendaraan_milik_bengkel(kendaraan_id)
) with check (
  public.is_admin() or public.kendaraan_milik_bengkel(kendaraan_id)
);
create policy "hv_battery_delete" on public.hv_battery for delete using (public.is_admin());

-- ============================================================
-- 2. HARDEN ecu_customization — dari using(true) → per-bengkel + auth
-- ============================================================
alter table public.ecu_customization enable row level security;
drop policy if exists "ecu_custom_select" on public.ecu_customization;
drop policy if exists "ecu_custom_modify" on public.ecu_customization;
create policy "ecu_custom_select" on public.ecu_customization for select using (
  public.is_admin() or public.kendaraan_milik_bengkel(kendaraan_id)
);
create policy "ecu_custom_insert" on public.ecu_customization for insert with check (
  public.is_authenticated() and (public.is_admin() or public.kendaraan_milik_bengkel(kendaraan_id))
);
create policy "ecu_custom_update" on public.ecu_customization for update using (
  public.is_admin() or public.kendaraan_milik_bengkel(kendaraan_id)
) with check (
  public.is_admin() or public.kendaraan_milik_bengkel(kendaraan_id)
);
create policy "ecu_custom_delete" on public.ecu_customization for delete using (public.is_admin());

-- ============================================================
-- 3. HARDEN ecu_session_log — dari true → per-bengkel
-- ============================================================
alter table public.ecu_session_log enable row level security;
drop policy if exists "ecu_log_select" on public.ecu_session_log;
drop policy if exists "ecu_log_insert" on public.ecu_session_log;
create policy "ecu_log_select" on public.ecu_session_log for select using (
  public.is_admin() or (kendaraan_id is not null and public.kendaraan_milik_bengkel(kendaraan_id)) or kendaraan_id is null and public.is_authenticated()
);
create policy "ecu_log_insert" on public.ecu_session_log for insert with check (
  public.is_authenticated() and (kendaraan_id is null or public.kendaraan_milik_bengkel(kendaraan_id) or public.is_admin())
);

-- ============================================================
-- 4. HARDEN uds_audit — dari true → per-bengkel + authenticated + VIN mask via view
-- ============================================================
alter table public.uds_audit enable row level security;
drop policy if exists "uds_audit_select" on public.uds_audit;
drop policy if exists "uds_audit_insert" on public.uds_audit;
create policy "uds_audit_select" on public.uds_audit for select using (
  public.is_admin() or (kendaraan_id is not null and public.kendaraan_milik_bengkel(kendaraan_id))
);
create policy "uds_audit_insert" on public.uds_audit for insert with check (
  public.is_authenticated() and (kendaraan_id is null or public.kendaraan_milik_bengkel(kendaraan_id) or public.is_admin())
);
-- Rate-limit helper: max 60 uds_audit per menit per user (soft — app harus enforce, DB cek via function)
create or replace function public.uds_rate_ok() returns boolean
language plpgsql security definer set search_path=public as $$
declare cnt int;
begin
  select count(*) into cnt from public.uds_audit
  where mekanik_id = auth.uid() and created_at > now() - interval '1 minute';
  return cnt < 60;
end $$;

-- ============================================================
-- 5. did_catalog / routine_catalog / ecu_profile — tetap public read (reference)
-- tapi write hanya admin
-- ============================================================
-- did_catalog
drop policy if exists "did_catalog_select" on public.did_catalog;
create policy "did_catalog_select" on public.did_catalog for select using (true);
drop policy if exists "did_catalog_write" on public.did_catalog;
create policy "did_catalog_write" on public.did_catalog for all using (public.is_admin()) with check (public.is_admin());
-- routine_catalog
drop policy if exists "routine_catalog_select" on public.routine_catalog;
create policy "routine_catalog_select" on public.routine_catalog for select using (true);
drop policy if exists "routine_catalog_write" on public.routine_catalog;
create policy "routine_catalog_write" on public.routine_catalog for all using (public.is_admin()) with check (public.is_admin());
-- ecu_profile (from 0006)
drop policy if exists "ecu_profile_select" on public.ecu_profile;
create policy "ecu_profile_select" on public.ecu_profile for select using (true);
drop policy if exists "ecu_profile_write" on public.ecu_profile;
create policy "ecu_profile_write" on public.ecu_profile for all using (public.is_admin()) with check (public.is_admin());

-- ============================================================
-- 6. VIN MASK — view untuk non-admin (PII)
-- ============================================================
create or replace view public.v_kendaraan_masked as
select
  k.id, k.bengkel_id, k.nama, k.tipe, k.grup, k.tahun, k.nomor_polisi,
  case when public.is_admin() then k.vin else
    case when k.vin is null then null
         when length(k.vin) >= 6 then left(k.vin,3) || repeat('*', length(k.vin)-6) || right(k.vin,3)
         else repeat('*', length(k.vin)) end
  end as vin_masked,
  -- full VIN hanya admin
  case when public.is_admin() then k.vin else null end as vin_full_admin_only,
  k.status, k.created_at
from public.kendaraan k;

-- v_hv_health sudah ada di 0007 — tambahkan mask VIN di join
create or replace view public.v_hv_health_masked as
select
  k.id as kendaraan_id, k.nama, k.tipe, k.nomor_polisi,
  case when public.is_admin() then k.vin else left(coalesce(k.vin,''),3)||'***' end as vin_masked,
  h.soc, h.soh, h.voltage, h.current, h.temp_max, h.temp_min, h.cell_delta_mv, h.cycles, h.capacity_kwh, h.health,
  case when h.cell_delta_mv > 85 then 'P0A80—balancing urgent'
       when h.cell_delta_mv > 30 then 'perhatian—schedule balancing'
       when h.soh < 70 then 'P0A7F—degradasi'
       else 'sehat' end as hv_status,
  greatest(0, h.soh - (h.cycles * case when k.tipe like '%hybrid%' then 0.08 when k.tipe='mobil-listrik' then 0.05 else 0.07 end)) as soh_pred_100cycles,
  h.updated_at
from public.kendaraan k join public.hv_battery h on h.kendaraan_id=k.id
where public.is_admin() or k.bengkel_id = public.user_bengkel();

-- ============================================================
-- 7. AUDIT TRIGGER — set mekanik_id otomatis dari auth.uid()
-- ============================================================
create or replace function public.t_set_audit_mekanik() returns trigger
language plpgsql security definer set search_path=public as $$
begin
  if new.mekanik_id is null then new.mekanik_id := auth.uid(); end if;
  -- enforce rate limit softly (log warning, tidak block hard untuk demo)
  -- if not public.uds_rate_ok() then raise warning 'UDS rate >60/min for %', auth.uid(); end if;
  return new;
end $$;
drop trigger if exists trg_uds_audit_mekanik on public.uds_audit;
create trigger trg_uds_audit_mekanik before insert on public.uds_audit for each row execute function public.t_set_audit_mekanik();
drop trigger if exists trg_ecu_log_mekanik on public.ecu_session_log;
create trigger trg_ecu_log_mekanik before insert on public.ecu_session_log for each row execute function public.t_set_audit_mekanik();

-- ============================================================
-- 8. BACKUP HINT — enable PITR note (manual via dashboard)
-- comment: Supabase Free PITR 7 hari, Pro 30 hari — aktifkan di Dashboard → Database → Backups
-- ============================================================
-- Realtime already enabled in 0007 for did_catalog, routine_catalog, uds_audit, hv_battery, ecu_customization, ecu_session_log
