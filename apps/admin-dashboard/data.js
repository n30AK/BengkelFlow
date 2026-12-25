// BengkelFlow Admin Dashboard — data seed + store
// Mode DEMO (offline): data tersimpan di localStorage. Untuk backend live,
// lihat supabase/README.md — tabel-schemanya di migrations/0001_schema.sql.

const STORAGE_KEY = 'bf_admin_v1';

const SEED_VEHICLES = [
  { id: 'v1', nama: 'Toyota Avanza 1.5 G', tipe: 'Mobil Bensin', nopol: 'B 1234 XY', tahun: 2022, status: 'normal' },
  { id: 'v2', nama: 'Honda Brio RS 1.2',    tipe: 'Mobil Bensin', nopol: 'B 2456 AB', tahun: 2021, status: 'normal' },
  { id: 'v3', nama: 'Toyota Innova 2.4 Diesel', tipe: 'Mobil Diesel', nopol: 'B 3456 CD', tahun: 2020, status: 'perhatian' },
  { id: 'v4', nama: 'Hino Deutro Euro4',     tipe: 'Truk Ringan', nopol: 'B 4567 EF', tahun: 2022, status: 'bahaya' },
  { id: 'v5', nama: 'Yamaha NMAX 155',       tipe: 'Motor Injeksi', nopol: 'B 5678 GH', tahun: 2023, status: 'normal' },
  { id: 'v6', nama: 'Honda Beat 110',        tipe: 'Motor Injeksi', nopol: 'B 6789 IJ', tahun: 2022, status: 'normal' },
  { id: 'v7', nama: 'Suzuki Ertiga 1.5',     tipe: 'Mobil Bensin', nopol: 'B 7890 KL', tahun: 2021, status: 'servis' },
];

const SEED_MECHANICS = [
  { id: 'm1', nama: 'Rahmat Widodo',  peran: 'Admin',   telepon: '+62 812-0001-0001', spesialisasi: 'Sistem & laporan' },
  { id: 'm2', nama: 'Akbar Fauzi',    peran: 'Mekanik', telepon: '+62 812-0002-0002', spesialisasi: 'Mesin diesel' },
  { id: 'm3', nama: 'Budi Santoso',   peran: 'Mekanik', telepon: '+62 812-0003-0003', spesialisasi: 'Sistem elektrik' },
  { id: 'm4', nama: 'Chandra Wijaya', peran: 'Mekanik', telepon: '+62 812-0004-0004', spesialisasi: 'Kendaraan bensin' },
  { id: 'm5', nama: 'Dedi Prasetyo',  peran: 'Mekanik', telepon: '+62 812-0005-0005', spesialisasi: 'Diesel & turbo' },
];

const SEED_REPAIRS = [
  { id: 'r1', kendaraanId: 'v4', komponen: 'alternator', skenario: 'Alternator Rusak', mekanikId: 'm2', status: 'selesai',     dt: '14:32', tanggal: '2026-12-24', diagnostik: 'Alternator gagal mengisi — 11.8V saat jalan.', dtc: ['P0563','P0620'] },
  { id: 'r2', kendaraanId: 'v4', komponen: 'turbo',      skenario: 'Turbo VNT Macet',  mekanikId: 'm5', status: 'selesai',     dt: '09:15', tanggal: '2026-12-23', diagnostik: 'Boost turun ke 1.3 bar.', dtc: ['P0299'] },
  { id: 'r3', kendaraanId: 'v3', komponen: 'radiator',   skenario: 'Overheat',         mekanikId: 'm3', status: 'verifikasi',  dt: '16:05', tanggal: '2026-12-22', diagnostik: 'Radiator/pendingin overheat — suhu naik ke 112°C.', dtc: ['P0117','P0118'] },
  { id: 'r4', kendaraanId: 'v1', komponen: 'engine',     skenario: 'Misfire',          mekanikId: 'm4', status: 'pending',     dt: '11:48', tanggal: '2026-12-21', diagnostik: 'Engine misfire — busi/koil lemah.', dtc: ['P0300','P0302'] },
  { id: 'r5', kendaraanId: 'v2', komponen: 'battery',    skenario: 'Aki Lemah',        mekanikId: 'm3', status: 'selesai',     dt: '08:20', tanggal: '2026-12-20', diagnostik: 'Aki lemah — 11.2V saat diam.', dtc: ['P0562'] },
  { id: 'r6', kendaraanId: 'v4', komponen: 'injector',   skenario: 'Common Rail Pressure Drop', mekanikId: 'm5', status: 'pending', dt: '13:30', tanggal: '2026-12-24', diagnostik: 'Rail pressure turun ke 420 bar.', dtc: ['P0087'] },
  { id: 'r7', kendaraanId: 'v7', komponen: 'fuelpump',   skenario: 'Injektor Kotor / Fuel Pump', mekanikId: 'm4', status: 'selesai', dt: '10:02', tanggal: '2026-12-19', diagnostik: 'Injektor kotor / pump lemah.', dtc: ['P0171'] },
  { id: 'r8', kendaraanId: 'v3', komponen: 'egr',        skenario: 'EGR Macet',        mekanikId: 'm2', status: 'verifikasi',  dt: '15:00', tanggal: '2026-12-24', diagnostik: 'Katup EGR macet — aliran turun.', dtc: ['P0401','P0400'] },
];

const STATUS_META = {
  normal:    { label: 'NORMAL',    color: '#22c55e', bg: '#052e16', border: '#22c55e' },
  perhatian: { label: 'PERHATIAN', color: '#f59e0b', bg: '#422006', border: '#f59e0b' },
  bahaya:    { label: 'BAHAYA',    color: '#ef4444', bg: '#450a0a', border: '#ef4444' },
  servis:    { label: 'SERVIS',    color: '#38bdf8', bg: '#082f49', border: '#0284c7' },
};

const REPAIR_META = {
  pending:     { label: 'PENDING',     color: '#fbbf24', bg: '#422006', border: '#f59e0b' },
  selesai:     { label: 'SELESAI',     color: '#34d399', bg: '#052e16', border: '#22c55e' },
  verifikasi:  { label: 'VERIFIKASI',  color: '#38bdf8', bg: '#082f49', border: '#0284c7' },
  ditolak:     { label: 'DITOLAK',     color: '#f87171', bg: '#450a0a', border: '#ef4444' },
};

function loadStore(){
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return {
    vehicles: SEED_VEHICLES.map(v => ({ ...v })),
    mechanics: SEED_MECHANICS.map(m => ({ ...m })),
    repairs: SEED_REPAIRS.map(r => ({ ...r })),
  };
}

function saveStore(store){
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (e) {}
}

function getStore(){ return loadStore(); }

function vehicleName(store, id){
  const v = store.vehicles.find(v => v.id === id);
  return v ? v.nama : '—';
}
function mechanicName(store, id){
  const m = store.mechanics.find(m => m.id === id);
  return m ? m.nama : '—';
}

function componentCounts(store){
  const counts = {};
  store.repairs.forEach(r => { counts[r.komponen] = (counts[r.komponen] || 0) + 1; });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}

function statusCount(store, key){
  const counts = {};
  store.repairs.forEach(r => { counts[r[key]] = (counts[r[key]] || 0) + 1; });
  return counts;
}
