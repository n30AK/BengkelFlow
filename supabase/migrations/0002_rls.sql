-- ============================================================
--  BengkelFlow — 0002_rls.sql
--  Row Level Security: admin full access, mekanik own-only,
--  viewer read-only.
-- ============================================================

-- Helper: ambil id bengkel profil user (re-usable)
create or replace function public.user_bengkel() returns uuid
language sql security definer stable
set search_path = public
as $$
  select bengkel_id from public.profiles where id = auth.uid()
$$;

-- Helper: peran user saat ini
create or replace function public.user_peran() returns text
language sql security definer stable
set search_path = public
as $$
  select peran from public.profiles where id = auth.uid()
$$;

-- Helper: peran admin
create or replace function public.is_admin() returns boolean
language sql security definer stable
set search_path = public
as $$
  select coalesce((select peran = 'admin' from public.profiles where id = auth.uid()), false)
$$;

-- RLS: profiles
alter table public.profiles enable row level security;

drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select using (
    id = auth.uid()
    or public.is_admin()
    or bengkel_id = public.user_bengkel()
  );

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_admin_insert" on public.profiles;
create policy "profiles_admin_insert" on public.profiles
  for insert with check (public.is_admin());

-- RLS: bengkel
alter table public.bengkel enable row level security;

drop policy if exists "bengkel_admin_all" on public.bengkel;
create policy "bengkel_admin_all" on public.bengkel
  for all using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "bengkel_select_own" on public.bengkel;
create policy "bengkel_select_own" on public.bengkel
  for select using (id = public.user_bengkel());

-- RLS: kendaraan
alter table public.kendaraan enable row level security;

drop policy if exists "kendaraan_select" on public.kendaraan;
create policy "kendaraan_select" on public.kendaraan
  for select using (
    public.is_admin()
    or bengkel_id = public.user_bengkel()
  );

drop policy if exists "kendaraan_modify" on public.kendaraan;
create policy "kendaraan_modify" on public.kendaraan
  for all using (public.is_admin())
  with check (public.is_admin());

-- RLS: perbaikan
alter table public.perbaikan enable row level security;

drop policy if exists "perbaikan_select" on public.perbaikan;
create policy "perbaikan_select" on public.perbaikan
  for select using (
    public.is_admin()
    or mekanik_id = auth.uid()
    or (bengkel_id = public.user_bengkel() and public.user_peran() = 'viewer')
  );

drop policy if exists "perbaikan_insert" on public.perbaikan;
create policy "perbaikan_insert" on public.perbaikan
  for insert with check (
    public.is_admin()
    or (mekanik_id = auth.uid() and bengkel_id = public.user_bengkel())
  );

drop policy if exists "perbaikan_update" on public.perbaikan;
create policy "perbaikan_update" on public.perbaikan
  for update using (
    public.is_admin()
    or (mekanik_id = auth.uid() and public.user_peran() = 'mekanik')
  ) with check (
    public.is_admin()
    or mekanik_id = auth.uid()
  );

drop policy if exists "perbaikan_delete" on public.perbaikan;
create policy "perbaikan_delete" on public.perbaikan
  for delete using (public.is_admin());

-- RLS: checklist_item
alter table public.checklist_item enable row level security;

drop policy if exists "checklist_select" on public.checklist_item;
create policy "checklist_select" on public.checklist_item
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.perbaikan p
      where p.id = checklist_item.perbaikan_id
        and (p.mekanik_id = auth.uid() or p.bengkel_id = public.user_bengkel())
    )
  );

drop policy if exists "checklist_modify" on public.checklist_item;
create policy "checklist_modify" on public.checklist_item
  for all using (
    public.is_admin()
    or exists (
      select 1 from public.perbaikan p
      where p.id = checklist_item.perbaikan_id
        and (p.mekanik_id = auth.uid() or p.bengkel_id = public.user_bengkel())
    )
  ) with check (
    public.is_admin()
    or exists (
      select 1 from public.perbaikan p
      where p.id = checklist_item.perbaikan_id
        and (p.mekanik_id = auth.uid() or p.bengkel_id = public.user_bengkel())
    )
  );

-- RLS: findings
alter table public.findings enable row level security;

drop policy if exists "findings_select" on public.findings;
create policy "findings_select" on public.findings
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.perbaikan p
      where p.id = findings.perbaikan_id
        and (p.mekanik_id = auth.uid() or p.bengkel_id = public.user_bengkel())
    )
  );

drop policy if exists "findings_modify" on public.findings;
create policy "findings_modify" on public.findings
  for all using (
    public.is_admin()
    or exists (
      select 1 from public.perbaikan p
      where p.id = findings.perbaikan_id
        and (p.mekanik_id = auth.uid() or p.bengkel_id = public.user_bengkel())
    )
  ) with check (
    public.is_admin()
    or exists (
      select 1 from public.perbaikan p
      where p.id = findings.perbaikan_id
        and (p.mekanik_id = auth.uid() or p.bengkel_id = public.user_bengkel())
    )
  );

-- RLS: laporan
alter table public.laporan enable row level security;

drop policy if exists "laporan_select" on public.laporan;
create policy "laporan_select" on public.laporan
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.perbaikan p
      where p.id = laporan.perbaikan_id
        and (p.mekanik_id = auth.uid() or p.bengkel_id = public.user_bengkel())
    )
  );

drop policy if exists "laporan_modify" on public.laporan;
create policy "laporan_modify" on public.laporan
  for all using (
    public.is_admin()
    or exists (
      select 1 from public.perbaikan p
      where p.id = laporan.perbaikan_id
        and (p.mekanik_id = auth.uid() or p.bengkel_id = public.user_bengkel())
    )
  ) with check (
    public.is_admin()
    or exists (
      select 1 from public.perbaikan p
      where p.id = laporan.perbaikan_id
        and (p.mekanik_id = auth.uid() or p.bengkel_id = public.user_bengkel())
    )
  );
