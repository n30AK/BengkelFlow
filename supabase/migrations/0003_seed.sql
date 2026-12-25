-- ============================================================
--  BengkelFlow — 0003_seed.sql
--  Data referensi demo (bukan data bengkel nyata).
--  Admin/mekanik diambil dari auth.users (auth.json), bukan di-seed di sini.
-- ============================================================

-- Bengkel demo (1)
insert into public.bengkel (nama, alamat, telepon)
values ('BengkelFlow Demo', 'Jl. Bengkel Flow No.1, Surabaya', '+62 31 555 0001')
on conflict do nothing;

-- 7 kendaraan demo (sesuai database aplikasi)
insert into public.kendaraan (bengkel_id, nama, tipe, tahun, nomor_polisi, status)
select b.id, v.nama, v.tipe, v.tahun, v.nopol, 'normal'
from public.bengkel b, (values
  ('Toyota Avanza 1.5 G',       'mobil-bensin', 2022, 'B 1234 XY'),
  ('Honda Brio RS 1.2',         'mobil-bensin', 2021, 'B 2456 AB'),
  ('Toyota Innova 2.4 Diesel',  'mobil-diesel', 2020, 'B 3456 CD'),
  ('Hino Deutro Euro4',         'truk-ringan',  2022, 'B 4567 EF'),
  ('Yamaha NMAX 155',           'motor',        2023, 'B 5678 GH'),
  ('Honda Beat 110',            'motor',        2022, 'B 6789 IJ'),
  ('Suzuki Ertiga 1.5',         'mobil-bensin', 2021, 'B 7890 KL')
) as v(nama, tipe, tahun, nopol)
where b.nama = 'BengkelFlow Demo';

-- Pastikan RLS aktif
alter table public.bengkel enable row level security;
alter table public.profiles enable row level security;
alter table public.kendaraan enable row level security;
alter table public.perbaikan enable row level security;
alter table public.checklist_item enable row level security;
alter table public.findings enable row level security;
alter table public.laporan enable row level security;
