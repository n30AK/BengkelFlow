-- 0009_billing_pro.sql — BengkelFlow Billing Pro (tanpa Play Store)
-- Paket Free 5 kendaraan → Pro 32, Midtrans placeholder
create table if not exists public.billing_plan (
  id text primary key, -- free, pro
  nama text not null,
  max_kendaraan int not null,
  max_uds_per_hari int not null,
  harga_bulanan int not null, -- IDR
  fitur text[] default '{}'
);
insert into public.billing_plan (id, nama, max_kendaraan, max_uds_per_hari, harga_bulanan, fitur) values
('free','Free Trial',5,20,0,'{5 kendaraan,20 UDS/hari,community support}'),
('pro','Pro',32,10000,199000,'{32 kendaraan 16 tipe,unlimited UDS,PITR 30 hari,WA support,invoice PPN}')
on conflict (id) do update set nama=excluded.nama, max_kendaraan=excluded.max_kendaraan, max_uds_per_hari=excluded.max_uds_per_hari, harga_bulanan=excluded.harga_bulanan, fitur=excluded.fitur;

create table if not exists public.bengkel_subscription (
  bengkel_id uuid primary key references public.bengkel(id) on delete cascade,
  plan_id text not null references public.billing_plan(id),
  status text not null default 'trialing' check (status in ('trialing','active','past_due','canceled')),
  trial_end timestamptz default now() + interval '14 days',
  current_period_end timestamptz default now() + interval '1 month',
  midtrans_order_id text,
  updated_at timestamptz default now()
);
alter table public.bengkel_subscription enable row level security;
drop policy if exists "sub_select" on public.bengkel_subscription;
create policy "sub_select" on public.bengkel_subscription for select using (public.is_admin() or bengkel_id = public.user_bengkel());
drop policy if exists "sub_modify" on public.bengkel_subscription;
create policy "sub_modify" on public.bengkel_subscription for all using (public.is_admin()) with check (public.is_admin());

-- seed demo pro untuk BengkelFlow Demo
insert into public.bengkel_subscription (bengkel_id, plan_id, status)
select id, 'pro', 'active' from public.bengkel where nama='BengkelFlow Demo'
on conflict (bengkel_id) do update set plan_id='pro', status='active';

-- Trigger: set_updated_at
drop trigger if exists trg_sub_updated on public.bengkel_subscription;
create trigger trg_sub_updated before update on public.bengkel_subscription for each row execute function public.set_updated_at();

-- View: usage vs quota
create or replace view public.v_billing_usage as
select
  b.id as bengkel_id, b.nama,
  coalesce(s.plan_id,'free') as plan_id, p.max_kendaraan, p.max_uds_per_hari,
  (select count(*) from public.kendaraan k where k.bengkel_id=b.id) as jml_kendaraan,
  (select count(*) from public.uds_audit a join public.kendaraan k on k.id=a.kendaraan_id where k.bengkel_id=b.id and a.created_at > date_trunc('day', now())) as uds_hari_ini,
  case when (select count(*) from public.kendaraan k where k.bengkel_id=b.id) > p.max_kendaraan then 'over_kendaraan'
       when (select count(*) from public.uds_audit a join public.kendaraan k on k.id=a.kendaraan_id where k.bengkel_id=b.id and a.created_at > date_trunc('day', now())) > p.max_uds_per_hari then 'over_uds'
       else 'ok' end as quota_status,
  s.status, s.trial_end, s.current_period_end
from public.bengkel b left join public.bengkel_subscription s on s.bengkel_id=b.id left join public.billing_plan p on p.id=coalesce(s.plan_id,'free');

-- Helper: cek quota sebelum insert kendaraan
create or replace function public.can_add_kendaraan(bid uuid) returns boolean
language sql stable security definer set search_path=public as $$
  select (select jml_kendaraan from public.v_billing_usage where bengkel_id=bid) < (select max_kendaraan from public.v_billing_usage where bengkel_id=bid)
$$;

-- Realtime
do $$ declare t text; begin foreach t in array array['billing_plan','bengkel_subscription'] loop if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and tablename=t) then execute 'alter publication supabase_realtime add table public.'||t; end if; end loop; end $$;
