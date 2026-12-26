// BengkelFlow Admin Dashboard — data seed + store + auto-detect + multi-agent
const STORAGE_KEY = 'bf_admin_v1';

const VEHICLE_TYPES = [
  { id: 'mobil-bensin', label: 'Mobil Bensin', grup: 'mobil-penumpang', icon: '🚗' },
  { id: 'mobil-diesel', label: 'Mobil Diesel', grup: 'mobil-penumpang', icon: '🚙' },
  { id: 'mobil-hybrid', label: 'Mobil Hybrid', grup: 'mobil-penumpang', icon: '🔋' },
  { id: 'mobil-listrik', label: 'Mobil Listrik', grup: 'mobil-penumpang', icon: '⚡' },
  { id: 'suv', label: 'SUV', grup: 'mobil-penumpang', icon: '🚐' },
  { id: 'mpv', label: 'MPV', grup: 'mobil-penumpang', icon: '🚐' },
  { id: 'alphard', label: 'Alphard', grup: 'mobil-penumpang', icon: '🚐' },
  { id: 'alphard-hybrid', label: 'Alphard Hybrid', grup: 'mobil-penumpang', icon: '🔋' },
  { id: 'motor', label: 'Motor', grup: 'motor', icon: '🏍️' },
  { id: 'motor-listrik', label: 'Motor Listrik', grup: 'motor', icon: '🛵' },
  { id: 'pickup', label: 'Pickup', grup: 'niaga', icon: '🛻' },
  { id: 'truk-ringan', label: 'Truk Ringan', grup: 'niaga', icon: '🚚' },
  { id: 'truk-berat', label: 'Truk Berat', grup: 'niaga', icon: '🚛' },
  { id: 'bus', label: 'Bus', grup: 'niaga', icon: '🚌' },
  { id: 'ambulance', label: 'Ambulance', grup: 'khusus', icon: '🚑' },
  { id: 'angkot', label: 'Angkot', grup: 'khusus', icon: '🚐' },
];

const GRUP_META = {
  'mobil-penumpang': { label: 'Mobil Penumpang', color: '#38bdf8', bg: '#0c4a6e', icon: '🚗' },
  'motor': { label: 'Motor', color: '#a78bfa', bg: '#2e1065', icon: '🏍️' },
  'niaga': { label: 'Niaga', color: '#fbbf24', bg: '#422006', icon: '🚚' },
  'khusus': { label: 'Khusus (Ambulance/Angkot)', color: '#ef4444', bg: '#450a0a', icon: '🚑' },
};

function tipeLabel(id){ const t = VEHICLE_TYPES.find(x=>x.id===id); return t ? t.label : id; }
function grupLabel(g){ return GRUP_META[g]?.label || g; }

const SEED_VEHICLES = [
  { id: 'v1', nama: 'Toyota Avanza 1.5 G', tipe: 'mobil-bensin', nopol: 'B 1234 XY', tahun: 2022, status: 'normal' },
  { id: 'v2', nama: 'Honda Brio RS 1.2', tipe: 'mobil-bensin', nopol: 'B 2456 AB', tahun: 2021, status: 'normal' },
  { id: 'v3', nama: 'Honda Civic 1.5 Turbo', tipe: 'mobil-bensin', nopol: 'B 1111 AA', tahun: 2023, status: 'normal' },
  { id: 'v4', nama: 'Daihatsu Xenia 1.3', tipe: 'mobil-bensin', nopol: 'B 2222 BB', tahun: 2022, status: 'perhatian' },
  { id: 'v5', nama: 'Suzuki Ertiga 1.5', tipe: 'mobil-bensin', nopol: 'B 7890 KL', tahun: 2021, status: 'normal' },
  { id: 'v6', nama: 'Toyota Innova 2.4 Diesel', tipe: 'mobil-diesel', nopol: 'B 3456 CD', tahun: 2020, status: 'perhatian' },
  { id: 'v7', nama: 'Toyota Fortuner 2.4 Diesel', tipe: 'mobil-diesel', nopol: 'B 3333 CC', tahun: 2021, status: 'normal' },
  { id: 'v8', nama: 'Mitsubishi Pajero Sport', tipe: 'mobil-diesel', nopol: 'B 4444 DD', tahun: 2022, status: 'bahaya' },
  { id: 'v9', nama: 'Toyota Prius Hybrid', tipe: 'mobil-hybrid', nopol: 'B 5555 EE', tahun: 2023, status: 'normal' },
  { id: 'v10', nama: 'Wuling Air EV', tipe: 'mobil-listrik', nopol: 'B 6666 FF', tahun: 2023, status: 'normal' },
  { id: 'v11', nama: 'Hyundai Ioniq 5', tipe: 'mobil-listrik', nopol: 'B 7777 GG', tahun: 2023, status: 'perhatian' },
  { id: 'v12', nama: 'Honda CR-V 1.5 Turbo', tipe: 'suv', nopol: 'B 1212 KK', tahun: 2022, status: 'normal' },
  { id: 'v13', nama: 'Mitsubishi Xpander Cross', tipe: 'mpv', nopol: 'B 1313 LL', tahun: 2021, status: 'perhatian' },
  { id: 'v14', nama: 'Yamaha NMAX 155', tipe: 'motor', nopol: 'B 5678 GH', tahun: 2023, status: 'normal' },
  { id: 'v15', nama: 'Honda Beat 110', tipe: 'motor', nopol: 'B 6789 IJ', tahun: 2022, status: 'normal' },
  { id: 'v16', nama: 'Honda Vario 160', tipe: 'motor', nopol: 'B 8888 HH', tahun: 2023, status: 'normal' },
  { id: 'v17', nama: 'Yamaha Aerox 155', tipe: 'motor', nopol: 'B 9999 II', tahun: 2022, status: 'normal' },
  { id: 'v18', nama: 'Gesits G1', tipe: 'motor-listrik', nopol: 'B 1010 JJ', tahun: 2023, status: 'normal' },
  { id: 'v19', nama: 'Toyota Hilux 2.4', tipe: 'pickup', nopol: 'B 1414 MM', tahun: 2020, status: 'bahaya' },
  { id: 'v20', nama: 'Suzuki Carry 1.5', tipe: 'pickup', nopol: 'B 1515 NN', tahun: 2021, status: 'normal' },
  { id: 'v21', nama: 'Hino Deutro Euro4', tipe: 'truk-ringan', nopol: 'B 4567 EF', tahun: 2022, status: 'bahaya' },
  { id: 'v22', nama: 'Mitsubishi Canter 136PS', tipe: 'truk-ringan', nopol: 'B 1616 OO', tahun: 2021, status: 'servis' },
  { id: 'v23', nama: 'Hino 500 FG', tipe: 'truk-berat', nopol: 'B 1717 PP', tahun: 2020, status: 'perhatian' },
  { id: 'v24', nama: 'Mercedes OH 1626 Bus', tipe: 'bus', nopol: 'B 1818 QQ', tahun: 2019, status: 'normal' },
  { id: 'v25', nama: 'Toyota HiAce Ambulance', tipe: 'ambulance', nopol: 'B 1919 RA', tahun: 2022, status: 'normal' },
  { id: 'v26', nama: 'Suzuki APV Ambulance', tipe: 'ambulance', nopol: 'B 2020 RB', tahun: 2021, status: 'perhatian' },
  { id: 'v27', nama: 'Suzuki Carry Angkot Kuning', tipe: 'angkot', nopol: 'B 2121 RC', tahun: 2020, status: 'bahaya' },
  { id: 'v28', nama: 'Daihatsu Gran Max Angkot', tipe: 'angkot', nopol: 'B 2222 RD', tahun: 2021, status: 'normal' },
  { id: 'v29', nama: 'Toyota Alphard 2.5 G', tipe: 'alphard', nopol: 'B 3030 SA', tahun: 2023, status: 'normal' },
  { id: 'v30', nama: 'Toyota Alphard 3.5 S-C', tipe: 'alphard', nopol: 'B 3131 SB', tahun: 2022, status: 'perhatian' },
  { id: 'v31', nama: 'Toyota Alphard Hybrid AH30 E-Four', tipe: 'alphard-hybrid', nopol: 'B 3232 SH', tahun: 2023, status: 'normal' },
  { id: 'v32', nama: 'Toyota Alphard Hybrid AH40 E-Four', tipe: 'alphard-hybrid', nopol: 'B 3333 SH', tahun: 2024, status: 'bahaya' },
];

const SEED_MECHANICS = [
  { id: 'm1', nama: 'Rahmat Widodo',  peran: 'Admin',   telepon: '+62 812-0001-0001', spesialisasi: 'Sistem & laporan' },
  { id: 'm2', nama: 'Akbar Fauzi',    peran: 'Mekanik', telepon: '+62 812-0002-0002', spesialisasi: 'Mesin diesel' },
  { id: 'm3', nama: 'Budi Santoso',   peran: 'Mekanik', telepon: '+62 812-0003-0003', spesialisasi: 'Sistem elektrik' },
  { id: 'm4', nama: 'Chandra Wijaya', peran: 'Mekanik', telepon: '+62 812-0004-0004', spesialisasi: 'Kendaraan bensin' },
  { id: 'm5', nama: 'Dedi Prasetyo',  peran: 'Mekanik', telepon: '+62 812-0005-0005', spesialisasi: 'Diesel & turbo' },
];

const SEED_REPAIRS = [
  { id: 'r1', kendaraanId: 'v21', komponen: 'alternator', skenario: 'Alternator Rusak', mekanikId: 'm2', status: 'selesai',     dt: '14:32', tanggal: '2026-12-24', diagnostik: 'Alternator gagal mengisi — 11.8V saat jalan.', dtc: ['P0563','P0620'] },
  { id: 'r2', kendaraanId: 'v21', komponen: 'turbo',      skenario: 'Turbo VNT Macet',  mekanikId: 'm5', status: 'selesai',     dt: '09:15', tanggal: '2026-12-23', diagnostik: 'Boost turun ke 1.3 bar.', dtc: ['P0299'] },
  { id: 'r3', kendaraanId: 'v6', komponen: 'radiator',   skenario: 'Overheat',         mekanikId: 'm3', status: 'verifikasi',  dt: '16:05', tanggal: '2026-12-22', diagnostik: 'Radiator/pendingin overheat — suhu naik ke 112°C.', dtc: ['P0117','P0118'] },
  { id: 'r4', kendaraanId: 'v27', komponen: 'electrical', skenario: 'Kabel Angkot Putus', mekanikId: 'm3', status: 'pending', dt: '11:48', tanggal: '2026-12-24', diagnostik: 'Kabel harness angkot korosi — lampu mati.', dtc: ['P0562','U0155'] },
  { id: 'r5', kendaraanId: 'v25', komponen: 'siren', skenario: 'Sirine Ambulance Mati', mekanikId: 'm3', status: 'verifikasi', dt: '08:20', tanggal: '2026-12-24', diagnostik: 'Sirine & kelistrikan darurat tidak aktif — relay putus.', dtc: ['B1215','P0562'] },
  { id: 'r6', kendaraanId: 'v21', komponen: 'injector',   skenario: 'Common Rail Pressure Drop', mekanikId: 'm5', status: 'pending', dt: '13:30', tanggal: '2026-12-24', diagnostik: 'Rail pressure turun ke 420 bar.', dtc: ['P0087'] },
  { id: 'r7', kendaraanId: 'v5', komponen: 'fuelpump',   skenario: 'Injektor Kotor / Fuel Pump', mekanikId: 'm4', status: 'selesai', dt: '10:02', tanggal: '2026-12-19', diagnostik: 'Injektor kotor / pump lemah.', dtc: ['P0171'] },
  { id: 'r8', kendaraanId: 'v6', komponen: 'egr',        skenario: 'EGR Macet',        mekanikId: 'm2', status: 'verifikasi',  dt: '15:00', tanggal: '2026-12-24', diagnostik: 'Katup EGR macet — aliran turun.', dtc: ['P0401','P0400'] },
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

// DTC catalog + engine/electrical pools
const DTC_CATALOG = {
  'P0300': { komponen: 'engine', skenario: 'Misfire Random', diagnostik: 'Misfire terdeteksi — cek busi/koil/injektor.', modul: 'engine' },
  'P0301': { komponen: 'engine', skenario: 'Misfire Silinder 1', diagnostik: 'Silinder 1 misfire.', modul: 'engine' },
  'P0302': { komponen: 'engine', skenario: 'Misfire Silinder 2', diagnostik: 'Silinder 2 misfire.', modul: 'engine' },
  'P0171': { komponen: 'fuelpump', skenario: 'System Too Lean', diagnostik: 'Campuran terlalu kurus — cek injektor/pump.', modul: 'engine' },
  'P0172': { komponen: 'fuelpump', skenario: 'System Too Rich', diagnostik: 'Campuran terlalu kaya.', modul: 'engine' },
  'P0087': { komponen: 'injector', skenario: 'Fuel Rail Pressure Low', diagnostik: 'Tekanan rail turun.', modul: 'engine' },
  'P0117': { komponen: 'radiator', skenario: 'ECT Low', diagnostik: 'Sensor suhu rendah.', modul: 'engine' },
  'P0118': { komponen: 'radiator', skenario: 'ECT High', diagnostik: 'Overheat — cek radiator/thermostat.', modul: 'engine' },
  'P0401': { komponen: 'egr', skenario: 'EGR Insufficient', diagnostik: 'EGR aliran kurang.', modul: 'engine' },
  'P0400': { komponen: 'egr', skenario: 'EGR Malfunction', diagnostik: 'EGR macet.', modul: 'engine' },
  'P0299': { komponen: 'turbo', skenario: 'Turbo Underboost', diagnostik: 'Boost turbo kurang.', modul: 'engine' },
  'P0562': { komponen: 'battery', skenario: 'Voltage Low', diagnostik: 'Aki lemah — 11.2V.', modul: 'electrical' },
  'P0563': { komponen: 'battery', skenario: 'Voltage High', diagnostik: 'Tegangan tinggi — cek alternator.', modul: 'electrical' },
  'P0620': { komponen: 'alternator', skenario: 'Alternator Control', diagnostik: 'Alternator kontrol gagal.', modul: 'electrical' },
  'P0420': { komponen: 'catalyst', skenario: 'Catalyst Low Efficiency', diagnostik: 'Katalis efisiensi turun.', modul: 'engine' },
  'P0442': { komponen: 'evap', skenario: 'EVAP Small Leak', diagnostik: 'Bocor kecil EVAP.', modul: 'engine' },
  'P0507': { komponen: 'idle', skenario: 'Idle High', diagnostik: 'Idle tinggi — cek throttle body.', modul: 'engine' },
  'P0335': { komponen: 'sensor', skenario: 'CKP Sensor', diagnostik: 'Sensor CKP bermasalah.', modul: 'electrical' },
  'P0340': { komponen: 'sensor', skenario: 'CMP Sensor', diagnostik: 'Sensor CMP bermasalah.', modul: 'electrical' },
  'P0131': { komponen: 'oxygen', skenario: 'O2 Low Voltage', diagnostik: 'Sensor O2 low.', modul: 'electrical' },
  'P0A80': { komponen: 'battery-hv', skenario: 'HV Battery Degraded', diagnostik: 'Baterai HV degradasi.', modul: 'electrical' },
  'P1A15': { komponen: 'bms', skenario: 'BMS Fault', diagnostik: 'BMS error — cek kelistrikan HV.', modul: 'electrical' },
  'B1215': { komponen: 'siren', skenario: 'Sirine Relay', diagnostik: 'Relay sirine ambulance putus.', modul: 'electrical' },
  'U0155': { komponen: 'electrical', skenario: 'Lost Communication IPC', diagnostik: 'Harness angkot putus — komunikasi IPC hilang.', modul: 'electrical' },
  'B1244': { komponen: 'light', skenario: 'Light Control ECU Mismatch', diagnostik: 'Alphard: tipe lampu tidak sesuai setting BCM — ganti halogen→LED perlu 0x2E. AFS leveling belum init.', modul: 'electrical' },
  'B1273': { komponen: 'afs', skenario: 'AFS Leveling Fault', diagnostik: 'Alphard AFS leveling belum kalibrasi setelah ganti lampu.', modul: 'electrical' },
  'P0A7F': { komponen: 'battery-hv', skenario: 'HV Battery Deterioration', diagnostik: 'Alphard Hybrid HV SOH <70%.', modul: 'electrical' },
  'C1201': { komponen: 'abs', skenario: 'ABS Fault', diagnostik: 'ECU engine komunikasi ke ABS/ESP terputus.', modul: 'electrical' },
  'U0100': { komponen: 'can', skenario: 'Lost Comm ECM', diagnostik: 'CAN komunikasi ECM hilang — cek harness CAN.', modul: 'electrical' },
  'U0129': { komponen: 'can', skenario: 'Lost Comm Brake ECU', diagnostik: 'Komunikasi Brake ECU hilang.', modul: 'electrical' },
  'P1604': { komponen: 'ecu', skenario: 'ECM Startability', diagnostik: 'ECM tidak bisa start — cek immo/baterai.', modul: 'electrical' },
};

// ECU capabilities per TIPE — full multi-brand Full UDS, semua skenario aplikasi (engine, turbo, EGR, injector, radiator, battery, HV, siren, harness, light/AFS)
const ECU_PROFILE = {
  'mobil-bensin': { protokol:'CAN 11bit 500k', ecu:['ECM 7E0/7E8','BCM 750/758','ABS 7B0'], layanan:['0x10','0x22','0x2E','0x31','0x14','0x27'], note:'Skema: P0300 misfire, P0171 lean, P0420 catalyst, P0442 EVAP, P0507 idle, P1604 start, U0100 CAN — BCM untuk lampu/custom' },
  'mobil-diesel': { protokol:'CAN 500k', ecu:['ECM-D 7E0/7E8','DPF 7E4','EGR 7E5'], layanan:['0x10','0x22','0x2E','0x31','0x14','0x27'], note:'Skema: P0299 turbo, P0087 rail, P0400/0401 EGR, P0117/0118 ECT — Routine DPF regen 0x31, turbo learn, EGR learn' },
  'mobil-hybrid': { protokol:'CAN 500k', ecu:['ECM 7E0','HV ECU 7E2/7EA','Battery ECU 7E3','BCM 750'], layanan:['0x10','0x22','0x31','0x14','0x27'], note:'Skema: P0A80/P0A7F HV, P1A15 BMS, P0300 engine — HV SOC/SOH 201.6V via 22 FEC0/FEC1, balancing 31 0203' },
  'mobil-listrik': { protokol:'CAN-FD 500k/2M', ecu:['EV ECU 7E2/7EA','BMS 7E3/7EB','OBC 7E4','BCM 750'], layanan:['0x10','0x22','0x2E','0x31','0x14'], note:'Skema: P0A80/P0562 HV, P1A15 — HV 115V/352V 800V, SOC/SOH, cell delta, OBC V2L' },
  'suv': { protokol:'CAN 500k', ecu:['ECM 7E0','BCM 750','AFS 7A0'], layanan:['0x22','0x2E','0x31','0x14'], note:'CR-V: P0300, P0171, P0420 — AFS leveling, turbo boost' },
  'mpv': { protokol:'CAN 500k', ecu:['ECM 7E0','BCM 750'], layanan:['0x22','0x2E','0x14'], note:'Xpander: P0300, P0118 — BCM custom door/light' },
  'alphard': { protokol:'CAN 500k', ecu:['ECM 7E0/7E8','BCM 750/758','AFS 7A0/7A8','HVAC 7B0'], layanan:['0x10','0x22','0x2E','0x31','0x14','0x27'], note:'ALPHARD FOKUS TAPI BUKAN HANYA LAMPU: P0300, B1244/B1273 lampu+AFS, plus semua skenario umum — Headlight_Type HALOGEN→LED_AFS via 2E (27), DRL, welcome, leveling 31 02 02' },
  'alphard-hybrid': { protokol:'CAN 500k', ecu:['ECM-HV 7E0','HV ECU 7E2/7EA','BMS 7E3','BCM 750/758','AFS 7A0'], layanan:['0x10','0x22','0x2E','0x31','0x14','0x27'], note:'AH30/40 E-Four 259V 6.5kWh — semua skenario alphard + HV P0A7F/P0A80 balancing/reset' },
  'motor': { protokol:'K-Line/CAN 250k', ecu:['ECM 7E0/7E8','BCM'], layanan:['0x10','0x22','0x14','0x2E'], note:'NMAX: P0335 CKP, P0340 CMP, P0507 idle, P0131 O2 — throttle learn' },
  'motor-listrik': { protokol:'CAN 250k', ecu:['EV-C 7E2/7EA','BMS'], layanan:['0x22','0x31'], note:'Gesits: P0A80 controller, SOC, balancing, 2×1.5kWh swap' },
  'pickup': { protokol:'CAN 500k', ecu:['ECM 7E0','DPF'], layanan:['0x22','0x31','0x14'], note:'Hilux 2GD: P0401 EGR, P0087 rail, DPF regen' },
  'truk-ringan': { protokol:'CAN 250k J1939 UDS', ecu:['ECM 18DAF1DB','ACM 18DAF1E0'], layanan:['0x10','0x22','0x31','0x14','0x27'], note:'Dutro N04C: P0620 alternator, P0563 voltage, P0299 turbo — alternator test, turbo learn' },
  'truk-berat': { protokol:'CAN 250k J1939', ecu:['ECM 18DAF1DB','ACM','DPF'], layanan:['0x22','0x31','0x14'], note:'J08E: P0401 EGR, P0299, P0087 — DPF, injector coding, turbo' },
  'bus': { protokol:'CAN 250k J1939', ecu:['ECM PLD/MR 18DAF1DB','BCM'], layanan:['0x22','0x31','0x14'], note:'OM906LA: P0401, P0118, U0129 brake comm — PLD routine' },
  'ambulance': { protokol:'CAN 500k', ecu:['ECM 7E0','BCM 750/758','Siren Relay'], layanan:['0x22','0x2E','0x31','0x14'], note:'HiAce: B1215 siren relay + full BCM custom + 2TR engine' },
  'angkot': { protokol:'CAN 500k', ecu:['ECM 7E0','BCM','IPC U0155'], layanan:['0x22','0x2E','0x14'], note:'Carry G15A: U0155 IPC lost (harness pintu geser), P0562, P0171' },
};

// HV battery seed untuk hybrid/EV (deepening)
const HV_BATTERY_SEED = {
  'v9':  { soc:68.5, soh:92.0, v:201.6, a:12.3, tmax:38.2, tmin:32.1, delta:18, cycles:142, kwh:1.6, health:'sehat' },
  'v31': { soc:72.0, soh:88.5, v:259.1, a:8.7, tmax:36.8, tmin:30.5, delta:22, cycles:89, kwh:6.5, health:'sehat' },
  'v32': { soc:45.2, soh:71.0, v:245.3, a:-15.4, tmax:52.3, tmin:28.1, delta:85, cycles:210, kwh:6.5, health:'bahaya' },
  'v10': { soc:84.0, soh:96.5, v:115.2, a:22.1, tmax:33.5, tmin:29.8, delta:12, cycles:45, kwh:17.3, health:'sehat' },
  'v11': { soc:62.3, soh:89.0, v:352.8, a:-45.2, tmax:41.2, tmin:31.0, delta:38, cycles:98, kwh:58.0, health:'perhatian' },
};

// ECU Customization & Routine jobs — semua skenario aplikasi, 16 tipe (bukan hanya lampu)
// Tiap job mirip perbaikan: bisa baca DTC → lakukan routine/customization → verifikasi
const ECU_JOBS = [
  // Alphard lampu (contoh awal, tetap ada)
  { id:'lc1', kendaraanId:'v29', tipe:'alphard', ecu:'BCM 750/758', param:'Headlight_Type', sebelum:'HALOGEN', sesudah:'LED_AFS', dtc:'B1244', layanan:'0x27+0x2E', status:'pending', note:'Alphard G: halogen→LED AFS, butuh 27+2E F121 + AFS 31 02 02. B1244 hilang setelah.' },
  { id:'lc2', kendaraanId:'v30', tipe:'alphard', ecu:'BCM 750/758', param:'DRL_Enable', sebelum:'OFF', sesudah:'ON', dtc:'—', layanan:'0x2E', status:'pending', note:'Aktifkan DRL via BCM.' },
  // Multi-brand full scenarios
  { id:'j3', kendaraanId:'v21', tipe:'truk-ringan', ecu:'ECM 18DAF1DB', param:'Alternator_Test', sebelum:'FAIL', sesudah:'PASS', dtc:'P0620', layanan:'0x31', status:'pending', note:'Hino Dutro: alternator 11.8V → routine alternator test 0x31 0201.' },
  { id:'j4', kendaraanId:'v6', tipe:'mobil-diesel', ecu:'ECM-D 7E0', param:'DPF_Regeneration', sebelum:'CLOGGED', sesudah:'REGENERATED', dtc:'P0401', layanan:'0x31', status:'pending', note:'Innova Diesel: DPF clogged + EGR — routine 31 01 DPF.' },
  { id:'j5', kendaraanId:'v9', tipe:'mobil-hybrid', ecu:'HV ECU 7E2', param:'HV_Balancing', sebelum:'DELTA 85mV', sesudah:'DELTA 18mV', dtc:'P0A80', layanan:'0x31 0203', status:'pending', note:'Prius: cell delta tinggi → balancing routine.' },
  { id:'j6', kendaraanId:'v25', tipe:'ambulance', ecu:'BCM 750/758', param:'Siren_Relay_Test', sebelum:'OPEN', sesudah:'CLOSED', dtc:'B1215', layanan:'0x31', status:'pending', note:'HiAce Ambulance: siren relay putus — activation test 0x31.' },
  { id:'j7', kendaraanId:'v27', tipe:'angkot', ecu:'IPC', param:'Harness_Repair', sebelum:'U0155', sesudah:'OK', dtc:'U0155', layanan:'0x22+0x14', status:'pending', note:'Carry Angkot: U0155 IPC lost — cek harness pintu geser, clear DTC 0x14.' },
  { id:'j8', kendaraanId:'v11', tipe:'mobil-listrik', ecu:'BMS 7E3', param:'SOC_Calibration', sebelum:'62% drift', sesudah:'84% calibrated', dtc:'P0562', layanan:'0x31', status:'pending', note:'Ioniq 5: SOC calibration + cell delta check.' },
  { id:'j9', kendaraanId:'v14', tipe:'motor', ecu:'ECM 7E0', param:'Idle_Learn', sebelum:'P0507', sesudah:'LEARNED', dtc:'P0507', layanan:'0x31', status:'pending', note:'NMAX VVA: idle tinggi → throttle learn routine.' },
];
const ALPHARD_LAMP_JOBS = ECU_JOBS.filter(j=> j.param.includes('Headlight')||j.param.includes('DRL')); // compat


// Engine vs Electrical trace path (untuk animasi real-time)
const TRACE_PATH = {
  engine: ['Filter Udara','Throttle Body','Intake Manifold','Injektor','Ruang Bakar','Piston','Turbo','EGR','Katalis','Knalpot'],
  electrical: ['Aki 12V','Sekring Utama','Kabel Harness','ECU','Sensor CKP/CMP','Koil','Busi','Alternator','Sirine/Relay']
};

function loadStore(){
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.vehicles && parsed.vehicles.length < 14) {
        return { vehicles: SEED_VEHICLES.map(v => ({...v})), mechanics: SEED_MECHANICS.map(m=>({...m})), repairs: parsed.repairs || SEED_REPAIRS.map(r=>({...r})) };
      }
      return parsed;
    }
  } catch (e) {}
  return {
    vehicles: SEED_VEHICLES.map(v => ({ ...v })),
    mechanics: SEED_MECHANICS.map(m => ({ ...m })),
    repairs: SEED_REPAIRS.map(r => ({ ...r })),
  };
}
function saveStore(store){ try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (e) {} }
function getStore(){ return loadStore(); }
function vehicleName(store, id){ const v = store.vehicles.find(v => v.id === id); return v ? v.nama : '—'; }
function mechanicName(store, id){ const m = store.mechanics.find(m => m.id === id); return m ? m.nama : '—'; }
function componentCounts(store){ const counts={}; store.repairs.forEach(r=>{ counts[r.komponen]=(counts[r.komponen]||0)+1; }); return Object.entries(counts).sort((a,b)=>b[1]-a[1]); }
function statusCount(store, key){ const counts={}; store.repairs.forEach(r=>{ counts[r[key]]=(counts[r[key]]||0)+1; }); return counts; }
function grupCounts(store){ const out={}; store.vehicles.forEach(v=>{ const t=VEHICLE_TYPES.find(x=>x.id===v.tipe); const g=t?t.grup:'lainnya'; out[g]=(out[g]||0)+1; }); return out; }
function tipeCounts(store){ const out={}; store.vehicles.forEach(v=>{ out[v.tipe]=(out[v.tipe]||0)+1; }); return Object.entries(out).sort((a,b)=>b[1]-a[1]); }

function simulateAutoDetect(vehicleTipe){
  const pools = {
    'mobil-bensin': ['P0300','P0171','P0420','P0442','P0507'],
    'mobil-diesel': ['P0299','P0087','P0401','P0400','P0118'],
    'mobil-hybrid': ['P0A80','P1A15','P0300'],
    'mobil-listrik': ['P0A80','P1A15','P0562'],
    'motor': ['P0335','P0340','P0507','P0131'],
    'motor-listrik': ['P0A80','P1A15'],
    'suv': ['P0300','P0171','P0420'],
    'mpv': ['P0300','P0118'],
    'pickup': ['P0401','P0087'],
    'truk-ringan': ['P0620','P0563','P0299'],
    'truk-berat': ['P0401','P0299','P0087'],
    'bus': ['P0401','P0118'],
    'ambulance': ['B1215','P0562','P0300','U0155'],
    'angkot': ['U0155','P0562','P0171','P0335'],
    'alphard': ['B1244','B1273','P0300','P0171'],
    'alphard-hybrid': ['B1244','P0A7F','P0A80','P1A15'],
  };
  const list = pools[vehicleTipe] || ['P0300','P0171'];
  if (Math.random() < 0.35) return { sehat: true, dtc: [], details:[], live: { rpm: 800+Math.floor(Math.random()*600), speed: 0, temp: 85+Math.floor(Math.random()*8), throttle: 0 } };
  const n = 1 + Math.floor(Math.random()*2);
  const picked = [...list].sort(()=>Math.random()-0.5).slice(0,n);
  const details = picked.map(code=> ({ code, ...(DTC_CATALOG[code]||{komponen:'engine', skenario:'Unknown', diagnostik:'Kode tidak dikenal', modul:'engine'}) }));
  return { sehat: false, dtc: picked, details, live: { rpm: 650+Math.floor(Math.random()*900), speed: Math.floor(Math.random()*60), temp: 88+Math.floor(Math.random()*20), throttle: Math.floor(Math.random()*40) } };
}

// Multi-agent stub (dipanggil saat DTC ditemukan — simulasi 5 agen)
function runMultiAgent(dtcList, vehicleTipe){
  // Agent 1: Engine Analyst
  // Agent 2: Electrical Analyst
  // Agent 3: Safety Checker
  // Agent 4: Cost Estimator
  // Agent 5: Solution Synthesizer
  const details = dtcList.map(c=> DTC_CATALOG[c] || {komponen:'engine', skenario:'Unknown', diagnostik:'-', modul:'engine'});
  const hasEngine = details.some(d=>d.modul==='engine');
  const hasElectrical = details.some(d=>d.modul==='electrical');
  return {
    agents: [
      { nama:'Engine Analyst', peran:'Mesin', warna:'#f59e0b', ringkas: hasEngine ? `Mendeteksi ${details.filter(d=>d.modul==='engine').map(d=>d.komponen).join(', ')} bermasalah` : 'Mesin normal' },
      { nama:'Electrical Analyst', peran:'Kelistrikan', warna:'#38bdf8', ringkas: hasElectrical ? `Kelistrikan ${details.filter(d=>d.modul==='electrical').map(d=>d.komponen).join(', ')} gangguan` : 'Kelistrikan normal' },
      { nama:'Safety Checker', peran:'Keselamatan', warna:'#ef4444', ringkas: dtcList.includes('B1215') ? 'Sirine darurat wajib cek — keselamatan pasien' : dtcList.includes('U0155') ? 'Harness putus — risiko lampu/mesin mati' : 'Risiko rendah' },
      { nama:'Cost Estimator', peran:'Biaya', warna:'#22c55e', ringkas: `Estimasi Rp${(300+details.length*250)}rb — ${details.length} komponen` },
      { nama:'Solution Synthesizer', peran:'Solusi', warna:'#a78bfa', ringkas: details.map(d=> d.komponen==='alternator'? 'Ganti regulator/cek belt' : d.komponen==='siren'? 'Ganti relay sirine & sekring' : d.komponen==='electrical'? 'Periksa harness & konektor' : 'Bersihkan/ ganti komponen terkait').join(' | ') },
    ],
    hasEngine, hasElectrical,
    solusi: details.map(d=> `• ${d.skenario}: ${d.diagnostik}`).join('\n')
  };
}
