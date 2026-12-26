-- ============================================================
--  BengkelFlow — 0004_expand_tipe.sql
--  12 tipe kendaraan dalam 3 grup + seed 17 kendaraan tambahan
-- ============================================================

-- Expand kendaraan.tipe untuk 12 jenis + grouping
do $$ begin
  if exists (select 1 from pg_constraint where conname='kendaraan_tipe_check' and conrelid='public.kendaraan'::regclass) then
    alter table public.kendaraan drop constraint kendaraan_tipe_check;
  end if;
end $$;
alter table public.kendaraan add constraint kendaraan_tipe_check check (tipe in ('mobil-bensin','mobil-diesel','mobil-hybrid','mobil-listrik','motor','motor-listrik','suv','mpv','pickup','truk-ringan','truk-berat','bus'));

-- kolom grup generated
alter table public.kendaraan add column if not exists grup text generated always as (
  case
    when tipe in ('mobil-bensin','mobil-diesel','mobil-hybrid','mobil-listrik','suv','mpv') then 'mobil-penumpang'
    when tipe in ('motor','motor-listrik') then 'motor'
    when tipe in ('pickup','truk-ringan','truk-berat','bus') then 'niaga'
    else 'lainnya'
  end
) stored;

-- View grouping
create or replace view public.v_kendaraan_grup as
  select tipe, grup, count(*) as jumlah, count(*) filter (where status='normal') as normal, count(*) filter (where status='perhatian') as perhatian, count(*) filter (where status='bahaya') as bahaya
  from public.kendaraan group by tipe, grup order by grup, tipe;

-- Seed tambahan 17 kendaraan (total 24)
insert into public.kendaraan (bengkel_id, nama, tipe, tahun, nomor_polisi, status)
select b.id, v.nama, v.tipe, v.tahun, v.nopol, v.status
from public.bengkel b, (values
  ('Honda Civic 1.5 Turbo', 'mobil-bensin', 2023, 'B 1111 AA', 'normal'),
  ('Daihatsu Xenia 1.3', 'mobil-bensin', 2022, 'B 2222 BB', 'perhatian'),
  ('Toyota Fortuner 2.4 Diesel', 'mobil-diesel', 2021, 'B 3333 CC', 'normal'),
  ('Mitsubishi Pajero Sport', 'mobil-diesel', 2022, 'B 4444 DD', 'bahaya'),
  ('Toyota Prius Hybrid', 'mobil-hybrid', 2023, 'B 5555 EE', 'normal'),
  ('Wuling Air EV', 'mobil-listrik', 2023, 'B 6666 FF', 'normal'),
  ('Hyundai Ioniq 5', 'mobil-listrik', 2023, 'B 7777 GG', 'perhatian'),
  ('Honda Vario 160', 'motor', 2023, 'B 8888 HH', 'normal'),
  ('Yamaha Aerox 155', 'motor', 2022, 'B 9999 II', 'normal'),
  ('Gesits G1', 'motor-listrik', 2023, 'B 1010 JJ', 'normal'),
  ('Honda CR-V 1.5 Turbo', 'suv', 2022, 'B 1212 KK', 'normal'),
  ('Mitsubishi Xpander Cross', 'mpv', 2021, 'B 1313 LL', 'perhatian'),
  ('Toyota Hilux 2.4', 'pickup', 2020, 'B 1414 MM', 'bahaya'),
  ('Suzuki Carry 1.5', 'pickup', 2021, 'B 1515 NN', 'normal'),
  ('Mitsubishi Canter 136PS', 'truk-ringan', 2021, 'B 1616 OO', 'servis'),
  ('Hino 500 FG', 'truk-berat', 2020, 'B 1717 PP', 'perhatian'),
  ('Mercedes OH 1626 Bus', 'bus', 2019, 'B 1818 QQ', 'normal')
) as v(nama, tipe, tahun, nopol, status)
where b.nama='BengkelFlow Demo' and not exists (select 1 from public.kendaraan k where k.nomor_polisi=v.nopol);
