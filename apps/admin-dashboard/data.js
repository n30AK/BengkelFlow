/* BengkelFlow v2.2 800px sidebar fix + cache bust */
// BengkelFlow Enterprise — Data Seed + Store (Master, CRM, ERP, Inventory, HRD, Accounting, Laporan)
// Legacy v1 compatibility + Enterprise v2
const STORAGE_KEY = 'bf_admin_v1';
const STORAGE_ENT = 'bf_enterprise_v2';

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
  { id: 'v1', nama: 'Toyota Avanza 1.5 G', tipe: 'mobil-bensin', nopol: 'B 1234 XY', tahun: 2022, status: 'normal', vin:'MHKM1CA2JPK012301', km:45230 },
  { id: 'v2', nama: 'Honda Brio RS 1.2', tipe: 'mobil-bensin', nopol: 'B 2456 AB', tahun: 2021, status: 'normal', vin:'MHJF1234567890123', km:61200 },
  { id: 'v3', nama: 'Honda Civic 1.5 Turbo', tipe: 'mobil-bensin', nopol: 'B 1111 AA', tahun: 2023, status: 'normal', vin:'19XFC212345678901', km:18400 },
  { id: 'v4', nama: 'Daihatsu Xenia 1.3', tipe: 'mobil-bensin', nopol: 'B 2222 BB', tahun: 2022, status: 'perhatian', vin:'MHKS1234567890456', km:78300 },
  { id: 'v5', nama: 'Suzuki Ertiga 1.5', tipe: 'mobil-bensin', nopol: 'B 7890 KL', tahun: 2021, status: 'normal', vin:'MHY1234567890789', km:52300 },
  { id: 'v6', nama: 'Toyota Innova 2.4 Diesel', tipe: 'mobil-diesel', nopol: 'B 3456 CD', tahun: 2020, status: 'perhatian', vin:'MHFX1234567890321', km:124500 },
  { id: 'v7', nama: 'Toyota Fortuner 2.4 Diesel', tipe: 'mobil-diesel', nopol: 'B 3333 CC', tahun: 2021, status: 'normal', vin:'MHF1234567890654', km:89200 },
  { id: 'v8', nama: 'Mitsubishi Pajero Sport', tipe: 'mobil-diesel', nopol: 'B 4444 DD', tahun: 2022, status: 'bahaya', vin:'MMCG1234567890987', km:67500 },
  { id: 'v9', nama: 'Toyota Prius Hybrid', tipe: 'mobil-hybrid', nopol: 'B 5555 EE', tahun: 2023, status: 'normal', vin:'JTDK1234567890112', km:34200 },
  { id: 'v10', nama: 'Wuling Air EV', tipe: 'mobil-listrik', nopol: 'B 6666 FF', tahun: 2023, status: 'normal', vin:'LZW1234567890145', km:22100 },
  { id: 'v11', nama: 'Hyundai Ioniq 5', tipe: 'mobil-listrik', nopol: 'B 7777 GG', tahun: 2023, status: 'perhatian', vin:'KMHK1234567890178', km:28900 },
  { id: 'v12', nama: 'Honda CR-V 1.5 Turbo', tipe: 'suv', nopol: 'B 1212 KK', tahun: 2022, status: 'normal', vin:'MHFC1234567890201', km:41200 },
  { id: 'v13', nama: 'Mitsubishi Xpander Cross', tipe: 'mpv', nopol: 'B 1313 LL', tahun: 2021, status: 'perhatian', vin:'MMCX1234567890234', km:67800 },
  { id: 'v14', nama: 'Yamaha NMAX 155', tipe: 'motor', nopol: 'B 5678 GH', tahun: 2023, status: 'normal', vin:'MH3SG1234567890267', km:15600 },
  { id: 'v15', nama: 'Honda Beat 110', tipe: 'motor', nopol: 'B 6789 IJ', tahun: 2022, status: 'normal', vin:'MH1JM1234567890290', km:23400 },
  { id: 'v16', nama: 'Honda Vario 160', tipe: 'motor', nopol: 'B 8888 HH', tahun: 2023, status: 'normal', vin:'MH1KM1234567890323', km:8900 },
  { id: 'v17', nama: 'Yamaha Aerox 155', tipe: 'motor', nopol: 'B 9999 II', tahun: 2022, status: 'normal', vin:'MH3SG1234567890356', km:18700 },
  { id: 'v18', nama: 'Gesits G1', tipe: 'motor-listrik', nopol: 'B 1010 JJ', tahun: 2023, status: 'normal', vin:'GES1234567890389', km:7200 },
  { id: 'v19', nama: 'Toyota Hilux 2.4', tipe: 'pickup', nopol: 'B 1414 MM', tahun: 2020, status: 'bahaya', vin:'MRO1234567890412', km:145600 },
  { id: 'v20', nama: 'Suzuki Carry 1.5', tipe: 'pickup', nopol: 'B 1515 NN', tahun: 2021, status: 'normal', vin:'MHY1234567890445', km:92300 },
  { id: 'v21', nama: 'Hino Deutro Euro4', tipe: 'truk-ringan', nopol: 'B 4567 EF', tahun: 2022, status: 'bahaya', vin:'MHC1234567890478', km:156700 },
  { id: 'v22', nama: 'Mitsubishi Canter 136PS', tipe: 'truk-ringan', nopol: 'B 1616 OO', tahun: 2021, status: 'servis', vin:'MMCT1234567890501', km:178900 },
  { id: 'v23', nama: 'Hino 500 FG', tipe: 'truk-berat', nopol: 'B 1717 PP', tahun: 2020, status: 'perhatian', vin:'MHC1234567890534', km:234000 },
  { id: 'v24', nama: 'Mercedes OH 1626 Bus', tipe: 'bus', nopol: 'B 1818 QQ', tahun: 2019, status: 'normal', vin:'WDB1234567890567', km:312000 },
  { id: 'v25', nama: 'Toyota HiAce Ambulance', tipe: 'ambulance', nopol: 'B 1919 RA', tahun: 2022, status: 'normal', vin:'JTF1234567890590', km:67800 },
  { id: 'v26', nama: 'Suzuki APV Ambulance', tipe: 'ambulance', nopol: 'B 2020 RB', tahun: 2021, status: 'perhatian', vin:'MHY1234567890623', km:89200 },
  { id: 'v27', nama: 'Suzuki Carry Angkot Kuning', tipe: 'angkot', nopol: 'B 2121 RC', tahun: 2020, status: 'bahaya', vin:'MHY1234567890656', km:134500 },
  { id: 'v28', nama: 'Daihatsu Gran Max Angkot', tipe: 'angkot', nopol: 'B 2222 RD', tahun: 2021, status: 'normal', vin:'MHK1234567890689', km:112300 },
  { id: 'v29', nama: 'Toyota Alphard 2.5 G', tipe: 'alphard', nopol: 'B 3030 SA', tahun: 2023, status: 'normal', vin:'AGH3012345670712', km:22300 },
  { id: 'v30', nama: 'Toyota Alphard 3.5 S-C', tipe: 'alphard', nopol: 'B 3131 SB', tahun: 2022, status: 'perhatian', vin:'GGH3012345670745', km:45600 },
  { id: 'v31', nama: 'Toyota Alphard Hybrid AH30 E-Four', tipe: 'alphard-hybrid', nopol: 'B 3232 SH', tahun: 2023, status: 'normal', vin:'AYH3012345670778', km:31200 },
  { id: 'v32', nama: 'Toyota Alphard Hybrid AH40 E-Four', tipe: 'alphard-hybrid', nopol: 'B 3333 SH', tahun: 2024, status: 'bahaya', vin:'AYH4012345670801', km:18900 },
];
const SEED_MECHANICS = [
  { id: 'm1', nama: 'Rahmat Widodo',  peran: 'Admin',   telepon: '+62 812-0001-0001', spesialisasi: 'Sistem & laporan', cabang:'Pusat Mojokerto' },
  { id: 'm2', nama: 'Akbar Fauzi',    peran: 'Mekanik', telepon: '+62 812-0002-0002', spesialisasi: 'Mesin diesel', cabang:'Pusat Mojokerto' },
  { id: 'm3', nama: 'Budi Santoso',   peran: 'Mekanik', telepon: '+62 812-0003-0003', spesialisasi: 'Sistem elektrik', cabang:'Surabaya' },
  { id: 'm4', nama: 'Chandra Wijaya', peran: 'Mekanik', telepon: '+62 812-0004-0004', spesialisasi: 'Kendaraan bensin', cabang:'Malang' },
  { id: 'm5', nama: 'Dedi Prasetyo',  peran: 'Mekanik', telepon: '+62 812-0005-0005', spesialisasi: 'Diesel & turbo', cabang:'Pusat Mojokerto' },
  { id: 'm6', nama: 'Eko Saputra', peran:'Kepala Bengkel', telepon:'+62 812-0006-0006', spesialisasi:'QC & Final Check', cabang:'Pusat Mojokerto' },
  { id: 'm7', nama: 'Fajar Nugroho', peran:'Mekanik', telepon:'+62 812-0007-0007', spesialisasi:'Hybrid/EV', cabang:'Surabaya' },
];
const SEED_REPAIRS = [
  { id: 'r1', kendaraanId: 'v21', komponen: 'alternator', skenario: 'Alternator Rusak', mekanikId: 'm2', status: 'selesai',     dt: '14:32', tanggal: '2026-12-24', diagnostik: 'Alternator gagal mengisi — 11.8V saat jalan.', dtc: ['P0563','P0620'], biaya: 1850000 },
  { id: 'r2', kendaraanId: 'v21', komponen: 'turbo',      skenario: 'Turbo VNT Macet',  mekanikId: 'm5', status: 'selesai',     dt: '09:15', tanggal: '2026-12-23', diagnostik: 'Boost turun ke 1.3 bar.', dtc: ['P0299'], biaya: 3200000 },
  { id: 'r3', kendaraanId: 'v6', komponen: 'radiator',   skenario: 'Overheat',         mekanikId: 'm3', status: 'verifikasi',  dt: '16:05', tanggal: '2026-12-22', diagnostik: 'Radiator/pendingin overheat — suhu naik ke 112°C.', dtc: ['P0117','P0118'], biaya: 950000 },
  { id: 'r4', kendaraanId: 'v27', komponen: 'electrical', skenario: 'Kabel Angkot Putus', mekanikId: 'm3', status: 'pending', dt: '11:48', tanggal: '2026-12-24', diagnostik: 'Kabel harness angkot korosi — lampu mati.', dtc: ['P0562','U0155'], biaya: 450000 },
  { id: 'r5', kendaraanId: 'v25', komponen: 'siren', skenario: 'Sirine Ambulance Mati', mekanikId: 'm3', status: 'verifikasi', dt: '08:20', tanggal: '2026-12-24', diagnostik: 'Sirine & kelistrikan darurat tidak aktif — relay putus.', dtc: ['B1215','P0562'], biaya: 780000 },
  { id: 'r6', kendaraanId: 'v21', komponen: 'injector',   skenario: 'Common Rail Pressure Drop', mekanikId: 'm5', status: 'pending', dt: '13:30', tanggal: '2026-12-24', diagnostik: 'Rail pressure turun ke 420 bar.', dtc: ['P0087'], biaya: 2450000 },
  { id: 'r7', kendaraanId: 'v5', komponen: 'fuelpump',   skenario: 'Injektor Kotor / Fuel Pump', mekanikId: 'm4', status: 'selesai', dt: '10:02', tanggal: '2026-12-19', diagnostik: 'Injektor kotor / pump lemah.', dtc: ['P0171'], biaya: 1250000 },
  { id: 'r8', kendaraanId: 'v6', komponen: 'egr',        skenario: 'EGR Macet',        mekanikId: 'm2', status: 'verifikasi',  dt: '15:00', tanggal: '2026-12-24', diagnostik: 'Katup EGR macet — aliran turun.', dtc: ['P0401','P0400'], biaya: 1750000 },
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
const DTC_CATALOG = {
  'P0300': { komponen: 'engine', skenario: 'Misfire Random', diagnostik: 'Misfire terdeteksi — cek busi/koil/injektor.', modul: 'engine' },
  'P0301': { komponen: 'engine', skenario: 'Misfire Silinder 1', diagnostik: 'Silinder 1 misfire.', modul: 'engine' },
  'P0171': { komponen: 'fuelpump', skenario: 'System Too Lean', diagnostik: 'Campuran terlalu kurus — cek injektor/pump.', modul: 'engine' },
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
  'B1244': { komponen: 'light', skenario: 'Light Control ECU Mismatch', diagnostik: 'Alphard: tipe lampu tidak sesuai setting BCM.', modul: 'electrical' },
  'B1273': { komponen: 'afs', skenario: 'AFS Leveling Fault', diagnostik: 'Alphard AFS leveling belum kalibrasi.', modul: 'electrical' },
  'P0A7F': { komponen: 'battery-hv', skenario: 'HV Battery Deterioration', diagnostik: 'Alphard Hybrid HV SOH <70%.', modul: 'electrical' },
  'C1201': { komponen: 'abs', skenario: 'ABS Fault', diagnostik: 'ECU engine komunikasi ke ABS/ESP terputus.', modul: 'electrical' },
  'U0100': { komponen: 'can', skenario: 'Lost Comm ECM', diagnostik: 'CAN komunikasi ECM hilang.', modul: 'electrical' },
  'U0129': { komponen: 'can', skenario: 'Lost Comm Brake ECU', diagnostik: 'Komunikasi Brake ECU hilang.', modul: 'electrical' },
  'P1604': { komponen: 'ecu', skenario: 'ECM Startability', diagnostik: 'ECM tidak bisa start.', modul: 'electrical' },
};
const ECU_PROFILE = {
  'mobil-bensin': { protokol:'CAN 11bit 500k', ecu:['ECM 7E0/7E8','BCM 750/758','ABS 7B0'], layanan:['0x10','0x22','0x2E','0x31','0x14','0x27'], note:'P0300 misfire, P0171 lean, P0420 catalyst — BCM untuk lampu/custom' },
  'mobil-diesel': { protokol:'CAN 500k', ecu:['ECM-D 7E0/7E8','DPF 7E4','EGR 7E5'], layanan:['0x10','0x22','0x2E','0x31','0x14','0x27'], note:'P0299 turbo, P0087 rail, P0400/0401 EGR — DPF regen 0x31' },
  'mobil-hybrid': { protokol:'CAN 500k', ecu:['ECM 7E0','HV ECU 7E2/7EA','Battery ECU 7E3','BCM 750'], layanan:['0x10','0x22','0x31','0x14','0x27'], note:'P0A80/P0A7F HV, 201.6V SOC/SOH via 22 FEC0/FEC1' },
  'mobil-listrik': { protokol:'CAN-FD 500k/2M', ecu:['EV ECU 7E2/7EA','BMS 7E3/7EB','OBC 7E4','BCM 750'], layanan:['0x10','0x22','0x2E','0x31','0x14'], note:'HV 115V/352V 800V, SOC/SOH, cell delta, OBC V2L' },
  'suv': { protokol:'CAN 500k', ecu:['ECM 7E0','BCM 750','AFS 7A0'], layanan:['0x22','0x2E','0x31','0x14'], note:'CR-V: P0300, P0171 — AFS leveling' },
  'mpv': { protokol:'CAN 500k', ecu:['ECM 7E0','BCM 750'], layanan:['0x22','0x2E','0x14'], note:'Xpander: P0300, P0118' },
  'alphard': { protokol:'CAN 500k', ecu:['ECM 7E0/7E8','BCM 750/758','AFS 7A0/7A8','HVAC 7B0'], layanan:['0x10','0x22','0x2E','0x31','0x14','0x27'], note:'B1244/B1273 lampu+AFS + semua skenario umum — Headlight_Type via 2E (27)' },
  'alphard-hybrid': { protokol:'CAN 500k', ecu:['ECM-HV 7E0','HV ECU 7E2/7EA','BMS 7E3','BCM 750/758','AFS 7A0'], layanan:['0x10','0x22','0x2E','0x31','0x14','0x27'], note:'AH30/40 E-Four 259V 6.5kWh — lampu + HV balancing' },
  'motor': { protokol:'K-Line/CAN 250k', ecu:['ECM 7E0/7E8','BCM'], layanan:['0x10','0x22','0x14','0x2E'], note:'NMAX: P0335 CKP, P0340 CMP, P0507 idle' },
  'motor-listrik': { protokol:'CAN 250k', ecu:['EV-C 7E2/7EA','BMS'], layanan:['0x22','0x31'], note:'Gesits: SOC, balancing, 2×1.5kWh' },
  'pickup': { protokol:'CAN 500k', ecu:['ECM 7E0','DPF'], layanan:['0x22','0x31','0x14'], note:'Hilux 2GD: P0401 EGR, P0087 rail, DPF regen' },
  'truk-ringan': { protokol:'CAN 250k J1939 UDS', ecu:['ECM 18DAF1DB','ACM 18DAF1E0'], layanan:['0x10','0x22','0x31','0x14','0x27'], note:'Dutro N04C: P0620 alternator, P0563, P0299 — alternator test' },
  'truk-berat': { protokol:'CAN 250k J1939', ecu:['ECM 18DAF1DB','ACM','DPF'], layanan:['0x22','0x31','0x14'], note:'J08E: P0401 EGR, P0299, P0087 — DPF, injector coding' },
  'bus': { protokol:'CAN 250k J1939', ecu:['ECM PLD/MR 18DAF1DB','BCM'], layanan:['0x22','0x31','0x14'], note:'OM906LA: P0401, P0118, U0129 brake comm — PLD routine' },
  'ambulance': { protokol:'CAN 500k', ecu:['ECM 7E0','BCM 750/758','Siren Relay'], layanan:['0x22','0x2E','0x31','0x14'], note:'HiAce: B1215 siren relay + BCM custom + 2TR engine' },
  'angkot': { protokol:'CAN 500k', ecu:['ECM 7E0','BCM','IPC U0155'], layanan:['0x22','0x2E','0x14'], note:'Carry G15A: U0155 IPC lost (harness pintu geser)' },
};
const HV_BATTERY_SEED = {
  'v9':  { soc:68.5, soh:92.0, v:201.6, a:12.3, tmax:38.2, tmin:32.1, delta:18, cycles:142, kwh:1.6, health:'sehat' },
  'v31': { soc:72.0, soh:88.5, v:259.1, a:8.7, tmax:36.8, tmin:30.5, delta:22, cycles:89, kwh:6.5, health:'sehat' },
  'v32': { soc:45.2, soh:71.0, v:245.3, a:-15.4, tmax:52.3, tmin:28.1, delta:85, cycles:210, kwh:6.5, health:'bahaya' },
  'v10': { soc:84.0, soh:96.5, v:115.2, a:22.1, tmax:33.5, tmin:29.8, delta:12, cycles:45, kwh:17.3, health:'sehat' },
  'v11': { soc:62.3, soh:89.0, v:352.8, a:-45.2, tmax:41.2, tmin:31.0, delta:38, cycles:98, kwh:58.0, health:'perhatian' },
};
const ECU_JOBS = [
  { id:'lc1', kendaraanId:'v29', tipe:'alphard', ecu:'BCM 750/758', param:'Headlight_Type', sebelum:'HALOGEN', sesudah:'LED_AFS', dtc:'B1244', layanan:'0x27+0x2E', status:'pending', note:'Halogen→LED AFS, butuh 27+2E F121 + AFS 31 02 02.' },
  { id:'lc2', kendaraanId:'v30', tipe:'alphard', ecu:'BCM 750/758', param:'DRL_Enable', sebelum:'OFF', sesudah:'ON', dtc:'—', layanan:'0x2E', status:'pending', note:'Aktifkan DRL via BCM.' },
  { id:'j3', kendaraanId:'v21', tipe:'truk-ringan', ecu:'ECM 18DAF1DB', param:'Alternator_Test', sebelum:'FAIL', sesudah:'PASS', dtc:'P0620', layanan:'0x31', status:'pending', note:'Dutro: alternator 11.8V → routine 31 0201.' },
  { id:'j4', kendaraanId:'v6', tipe:'mobil-diesel', ecu:'ECM-D 7E0', param:'DPF_Regeneration', sebelum:'CLOGGED', sesudah:'REGENERATED', dtc:'P0401', layanan:'0x31', status:'pending', note:'Innova Diesel: DPF clogged + EGR — 31 01 DPF.' },
  { id:'j5', kendaraanId:'v9', tipe:'mobil-hybrid', ecu:'HV ECU 7E2', param:'HV_Balancing', sebelum:'DELTA 85mV', sesudah:'DELTA 18mV', dtc:'P0A80', layanan:'0x31 0203', status:'pending', note:'Prius: cell delta tinggi → balancing.' },
  { id:'j6', kendaraanId:'v25', tipe:'ambulance', ecu:'BCM 750/758', param:'Siren_Relay_Test', sebelum:'OPEN', sesudah:'CLOSED', dtc:'B1215', layanan:'0x31', status:'pending', note:'HiAce Ambulance: siren relay putus — 0x31.' },
  { id:'j7', kendaraanId:'v27', tipe:'angkot', ecu:'IPC', param:'Harness_Repair', sebelum:'U0155', sesudah:'OK', dtc:'U0155', layanan:'0x22+0x14', status:'pending', note:'Carry Angkot: U0155 IPC lost — cek harness pintu geser.' },
  { id:'j8', kendaraanId:'v11', tipe:'mobil-listrik', ecu:'BMS 7E3', param:'SOC_Calibration', sebelum:'62% drift', sesudah:'84% calibrated', dtc:'P0562', layanan:'0x31', status:'pending', note:'Ioniq 5: SOC calibration + cell delta.' },
  { id:'j9', kendaraanId:'v14', tipe:'motor', ecu:'ECM 7E0', param:'Idle_Learn', sebelum:'P0507', sesudah:'LEARNED', dtc:'P0507', layanan:'0x31', status:'pending', note:'NMAX VVA: idle tinggi → throttle learn.' },
];
const ALPHARD_LAMP_JOBS = ECU_JOBS.filter(j=> j.param.includes('Headlight')||j.param.includes('DRL'));
const TRACE_PATH = {
  engine: ['Filter Udara','Throttle Body','Intake Manifold','Injektor','Ruang Bakar','Piston','Turbo','EGR','Katalis','Knalpot'],
  electrical: ['Aki 12V','Sekring Utama','Kabel Harness','ECU','Sensor CKP/CMP','Koil','Busi','Alternator','Sirine/Relay']
};

// ============ ENTERPRISE SEED ============
// Master Data tambahan
const SEED_PELANGGAN = [
  { id:'c1', nama:'PT Sinar Armada Logistik', tipe:'Perusahaan', npwp:'01.234.567.8-091.000', nik:'-', alamat:'Jl. Raya Mojokerto No.88, Mojokerto', telp:'+62 811-1111-0001', email:'fleet@sinararmada.co.id', tier:'Platinum', disc:15, piutang: 45200000, kendaraan:['v21','v23','v22'], lifetime: 342500000, lastService:'2026-12-22', csat:4.7 },
  { id:'c2', nama:'Budi Hartono', tipe:'Perorangan', npwp:'-', nik:'3578011205850001', alamat:'Perum Graha Mojokerto B-12', telp:'+62 812-3456-7890', email:'budi.hartono@gmail.com', tier:'Gold', disc:7, piutang: 0, kendaraan:['v1'], lifetime: 18500000, lastService:'2026-12-18', csat:4.8 },
  { id:'c3', nama:'CV Angkutan Sejahtera (Angkot)', tipe:'Koperasi', npwp:'02.111.222.3-045.000', nik:'-', alamat:'Terminal Mojokerto', telp:'+62 813-2222-3333', email:'angkot.sejahtera@gmail.com', tier:'Silver', disc:5, piutang: 8700000, kendaraan:['v27','v28'], lifetime: 67800000, lastService:'2026-12-10', csat:3.9 },
  { id:'c4', nama:'RSUD Mojokerto (Ambulance)', tipe:'Instansi', npwp:'00.999.888.7-091.000', nik:'-', alamat:'Jl. Gajah Mada No.17', telp:'+62 321-321321', email:'logistik@rsud-mojokerto.go.id', tier:'Platinum', disc:10, piutang: 12500000, kendaraan:['v25','v26'], lifetime: 98700000, lastService:'2026-12-24', csat:4.9 },
  { id:'c5', nama:'Siti Aminah', tipe:'Perorangan', npwp:'-', nik:'3578024507900002', alamat:'Jl. RA Kartini 45, Mojokerto', telp:'+62 821-9999-0002', email:'siti.aminah@gmail.com', tier:'Reguler', disc:2, piutang: 450000, kendaraan:['v14'], lifetime: 4200000, lastService:'2026-11-28', csat:4.5 },
  { id:'c6', nama:'PT Alphard Executive Transport', tipe:'Perusahaan', npwp:'03.333.444.5-091.000', nik:'-', alamat:'Ciputra World Surabaya', telp:'+62 811-7777-8888', email:'ops@alphardexec.co.id', tier:'Platinum', disc:12, piutang: 28900000, kendaraan:['v29','v31','v32'], lifetime: 215000000, lastService:'2026-12-23', csat:4.6 },
  { id:'c7', nama:'Komunitas Gesits Mojokerto', tipe:'Komunitas', npwp:'-', nik:'-', alamat:'Jl. Pemuda 12', telp:'+62 812-8888-7777', email:'gesits.mjk@gmail.com', tier:'Gold', disc:7, piutang: 0, kendaraan:['v18'], lifetime: 3200000, lastService:'2026-12-05', csat:5.0 },
];
const SEED_SUPPLIER = [
  { id:'s1', nama:'PT Astra Otoparts Tbk', kategori:'Sparepart OEM', kontak:'+62 21-1111-2222', email:'sales@astra-otoparts.co.id', termin:'NET 30', rating:4.8, hutang: 67800000, alamat:'Jl. Pegangsaan Dua, Jakarta' },
  { id:'s2', nama:'PT Indoprima Gemilang (Oli Shell)', kategori:'Oli & Chemical', kontak:'+62 21-3333-4444', email:'order@indoprima.co.id', termin:'NET 14', rating:4.6, hutang: 23400000, alamat:'Surabaya' },
  { id:'s3', nama:'UD Sumber Ban Mojokerto', kategori:'Ban & Kaki-kaki', kontak:'+62 813-4444-5555', email:'sumberban@gmail.com', termin:'COD', rating:4.3, hutang: 4500000, alamat:'Jl. By Pass Mojokerto' },
  { id:'s4', nama:'PT GS Astra (Aki)', kategori:'Aki & Electrical', kontak:'+62 21-5555-6666', email:'gs@astra.co.id', termin:'NET 30', rating:4.7, hutang: 18900000, alamat:'Jakarta' },
  { id:'s5', nama:'Alphard Genuine Parts JPN (Import)', kategori:'Toyota Genuine', kontak:'+81 90-1234-5678', email:'order@toyota-genuine.jp', termin:'NET 45', rating:4.9, hutang: 112000000, alamat:'Nagoya, JP' },
  { id:'s6', nama:'Wuling EV Battery (SGMW)', kategori:'HV Battery', kontak:'+62 21-7777-8888', email:'ev@wuling.co.id', termin:'NET 60', rating:4.5, hutang: 0, alamat:'Cikarang' },
];
const SEED_SPAREPART = [
  { sku:'SP-ENG-001', nama:'Oli Mesin Shell Helix 5W-30 (4L)', kategori:'Oli Mesin', stok:42, min:10, gudang:'Gudang Oli', hpp:385000, jual:495000, supplier:'s2', fast:true },
  { sku:'SP-ENG-002', nama:'Filter Oli Toyota Genuine 04152-YZZA1', kategori:'Filter', stok:28, min:15, gudang:'Rak A1', hpp:45000, jual:75000, supplier:'s1', fast:true },
  { sku:'SP-ENG-003', nama:'Busi NGK Iridium (1 set 4)', kategori:'Pengapian', stok:6, min:12, gudang:'Rak A2', hpp:285000, jual:420000, supplier:'s1', fast:false },
  { sku:'SP-EL-001', nama:'Aki GS Astra 12V 60Ah NS60', kategori:'Aki', stok:9, min:8, gudang:'Rak B1', hpp:985000, jual:1350000, supplier:'s4', fast:true },
  { sku:'SP-BR-001', nama:'Kampas Rem Depan Innova/Dutro', kategori:'Rem', stok:3, min:6, gudang:'Rak B2', hpp:650000, jual:890000, supplier:'s1', fast:false },
  { sku:'SP-HV-001', nama:'HV Battery Cell Prius 7.2V Module', kategori:'Hybrid', stok:4, min:4, gudang:'Gudang HV (AC)', hpp:2850000, jual:3850000, supplier:'s1', fast:false },
  { sku:'SP-HV-002', nama:'Battery Balancing Harness Alphard AH30', kategori:'Hybrid', stok:2, min:3, gudang:'Gudang HV (AC)', hpp:1250000, jual:1750000, supplier:'s5', fast:false },
  { sku:'SP-LP-001', nama:'Headlamp Assy Alphard LED AFS LH', kategori:'Lampu', stok:1, min:2, gudang:'Rak C1 (Alphard)', hpp:7850000, jual:9850000, supplier:'s5', fast:false },
  { sku:'SP-CB-001', nama:'Ban Bridgestone Duravis 195/75 R16 (Hino Dutro)', kategori:'Ban', stok:6, min:4, gudang:'Gudang Ban', hpp:1450000, jual:1890000, supplier:'s3', fast:true },
  { sku:'SP-EL-002', nama:'Alternator Assy Hino Dutro N04C 24V 60A', kategori:'Electrical', stok:1, min:2, gudang:'Rak B3', hpp:4250000, jual:5450000, supplier:'s1', fast:false },
  { sku:'SP-SR-001', nama:'Sirine Whelen + Relay Ambulance HiAce', kategori:'Khusus', stok:2, min:2, gudang:'Rak Khusus', hpp:2250000, jual:3100000, supplier:'s4', fast:false },
  { sku:'SP-HR-001', nama:'Harness Pintu Geser Carry Angkot', kategori:'Kabel', stok:0, min:3, gudang:'Rak B4', hpp:185000, jual:285000, supplier:'s1', fast:false },
];
const SEED_LAYANAN = [
  { kode:'JAS-001', nama:'Servis Berkala 10.000 KM (Bensin)', kategori:'Bensin', jam:1.5, harga:350000, ket:'Oli + filter + inspeksi 23 poin' },
  { kode:'JAS-002', nama:'Servis Berkala 40.000 KM Full', kategori:'Bensin', jam:3.0, harga:1250000, ket:'Oli, filter udara, busi, rem, coolant' },
  { kode:'JAS-003', nama:'Tune Up + Carbon Clean Diesel', kategori:'Diesel', jam:2.5, harga:850000, ket:'Purge + EGR clean + filter solar' },
  { kode:'JAS-004', nama:'DPF Regeneration Forced (UDS 0x31)', kategori:'Diesel', jam:1.0, harga:450000, ket:'Routine 0x31 + monitoring suhu' },
  { kode:'JAS-005', nama:'HV Battery Health Check + Balancing', kategori:'Hybrid/EV', jam:2.0, harga:750000, ket:'SOC/SOH via UDS 0x22 FEC0/FEC1, balancing 0x31' },
  { kode:'JAS-006', nama:'Diagnosa ECU Full Scan (16 tipe)', kategori:'Diagnostik', jam:0.5, harga:150000, ket:'Scan DTC 0x03 + live data 0x22 + report multi-agent' },
  { kode:'JAS-007', nama:'Custom BCM Alphard (LED AFS/DRL/Welcome)', kategori:'Custom', jam:1.5, harga:650000, ket:'SecurityAccess 0x27 + Write 0x2E F121 + AFS leveling' },
  { kode:'JAS-008', nama:'Overhaul Rem + ABS Bleeding', kategori:'Kaki-kaki', jam:2.0, harga:950000, ket:'Ganti kampas + bleeding + DTC C1201' },
  { kode:'JAS-009', nama:'AC Service + Freon + Filter Kabin', kategori:'AC', jam:1.0, harga:450000, ket:'Cuci evaporator + isi freon R134a' },
  { kode:'JAS-010', nama:'Spooring Balancing 3D + Nitrogen', kategori:'Ban', jam:0.7, harga:250000, ket:'Hunter 3D' },
  { kode:'JAS-011', nama:'Sirine & Electrical Ambulance Check', kategori:'Khusus', jam:1.0, harga:350000, ket:'Test relay sirine 0x31 + kelistrikan darurat' },
];
const SEED_CABANG = [
  { id:'CB01', nama:'Pusat Mojokerto (HO)', alamat:'Jl. Raya Mojokerto No.88, Kedundung, Mojokerto 61313', telp:'0321-123456', manager:'Rahmat Widodo', gudang:['Gudang Utama','Gudang Oli','Gudang Ban','Gudang HV (AC)'], jam:'08:00-17:00', npwp:'01.234.567.8-091.000' },
  { id:'CB02', nama:'Cabang Surabaya ( Darmo )', alamat:'Jl. Raya Darmo No.45, Surabaya', telp:'031-987654', manager:'Budi Santoso', gudang:['Gudang Surabaya','Gudang Oli SBY'], jam:'08:00-17:00', npwp:'01.234.567.8-091.001' },
  { id:'CB03', nama:'Cabang Malang ( Sawojajar )', alamat:'Jl. Danau Toba No.12, Malang', telp:'0341-112233', manager:'Chandra Wijaya', gudang:['Gudang Malang'], jam:'08:00-17:00', npwp:'01.234.567.8-091.002' },
];
const SEED_USERS = [
  { id:'u1', nama:'Rahmat Widodo', role:'Super Admin', cabang:'CB01', email:'admin@bengkelflow.id', aktif:true, lastLogin:'2026-12-28 07:30' },
  { id:'u2', nama:'Sinta Dewi', role:'Finance (Accounting)', cabang:'CB01', email:'finance@bengkelflow.id', aktif:true, lastLogin:'2026-12-27 16:20' },
  { id:'u3', nama:'Budi Santoso', role:'Kepala Cabang', cabang:'CB02', email:'budi.sby@bengkelflow.id', aktif:true, lastLogin:'2026-12-28 06:10' },
  { id:'u4', nama:'Akbar Fauzi', role:'Mekanik', cabang:'CB01', email:'akbar@bengkelflow.id', aktif:true, lastLogin:'2026-12-28 07:00' },
  { id:'u5', nama:'Kasir 1 (Ayu)', role:'Kasir', cabang:'CB01', email:'kasir@bengkelflow.id', aktif:true, lastLogin:'2026-12-27 17:45' },
  { id:'u6', nama:'Auditor (Read-Only)', role:'Auditor', cabang:'CB01', email:'audit@bengkelflow.id', aktif:true, lastLogin:'2026-12-20 09:00' },
];
// CRM tambahan
const SEED_BOOKING = [
  { id:'BK-20261228-001', pelanggan:'PT Sinar Armada Logistik', nopol:'B 4567 EF', armada:'Hino Deutro Euro4', tipe:'truk-ringan', layanan:'Alternator Test + Turbo Check', tgl:'2026-12-28 08:00', status:'Menunggu', channel:'WA', mekanik:'Akbar Fauzi', estimasi: 2100000 },
  { id:'BK-20261228-002', pelanggan:'PT Alphard Executive Transport', nopol:'B 3030 SA', armada:'Alphard 2.5 G', tipe:'alphard', layanan:'Custom BCM LED AFS + AFS Leveling', tgl:'2026-12-28 09:30', status:'Menunggu', channel:'Aplikasi', mekanik:'Budi Santoso', estimasi: 650000 },
  { id:'BK-20261227-003', pelanggan:'Budi Hartono', nopol:'B 1234 XY', armada:'Avanza 1.5 G', tipe:'mobil-bensin', layanan:'Servis 40K', tgl:'2026-12-27 13:00', status:'Dikerjakan', channel:'Telp', mekanik:'Chandra Wijaya', estimasi: 1250000 },
  { id:'BK-20261226-004', pelanggan:'RSUD Mojokerto', nopol:'B 1919 RA', armada:'HiAce Ambulance', tipe:'ambulance', layanan:'Sirine Electrical Check', tgl:'2026-12-26 07:00', status:'Selesai', channel:'WA', mekanik:'Budi Santoso', estimasi: 350000 },
];
const SEED_LOYALTY = [
  { pelanggan:'PT Sinar Armada Logistik', poin:45200, tier:'Platinum', voucher:'VOUCHER-PLAT-15%', sisa:'15% disc next service', kunjungan:34, nps:9 },
  { pelanggan:'Budi Hartono', poin:3200, tier:'Gold', voucher:'VOUCHER-GOLD-200K', sisa:'Rp200K potongan', kunjungan:8, nps:10 },
  { pelanggan:'CV Angkutan Sejahtera', poin:8900, tier:'Silver', voucher:'-', sisa:'-', kunjungan:18, nps:7 },
  { pelanggan:'RSUD Mojokerto', poin:22100, tier:'Platinum', voucher:'VOUCHER-PLAT-10%', sisa:'10% disc', kunjungan:22, nps:10 },
];
const SEED_KOMPLAIN = [
  { id:'KP-001', pelanggan:'CV Angkutan Sejahtera', tgl:'2026-12-20', keluhan:'Angkot B 2121 RC setelah servis masih brebet', kategori:'Kualitas Servis', status:'Investigasi', penanggung:'Eko Saputra', solusi:'Cek ulang harness + DTC U0155, estimasi 2 jam' },
  { id:'KP-002', pelanggan:'Budi Hartono', tgl:'2026-11-30', keluhan:'Estimasi meleset 15%', kategori:'Estimasi', status:'Selesai', penanggung:'Sinta Dewi', solusi:'Kompensasi voucher Rp150K, SOP estimasi diperbaiki' },
];
// ERP Work Orders (SPK)
const SEED_WO = [
  { id:'WO-20261228-001', nopol:'B 4567 EF', pelanggan:'PT Sinar Armada Logistik', tipe:'truk-ringan', layanan:'P0299 Turbo VNT + P0620 Alternator', mekanik:'Akbar Fauzi / Dedi Prasetyo', status:'Dikerjakan', progress:65, masuk:'2026-12-28 07:45', estimasiSelesai:'2026-12-28 15:00', biaya:5050000, bayar:'Belum', gudang:'CB01' },
  { id:'WO-20261227-002', nopol:'B 3030 SA', pelanggan:'PT Alphard Executive Transport', tipe:'alphard', layanan:'B1244 Headlight_Type HALOGEN→LED_AFS', mekanik:'Budi Santoso', status:'Menunggu Part', progress:30, masuk:'2026-12-27 14:00', estimasiSelesai:'2026-12-28 12:00', biaya:9850000, bayar:'DP 50%', gudang:'CB01' },
  { id:'WO-20261227-003', nopol:'B 1234 XY', pelanggan:'Budi Hartono', tipe:'mobil-bensin', layanan:'Servis 40K + P0171 Lean', mekanik:'Chandra Wijaya', status:'QC', progress:90, masuk:'2026-12-27 09:00', estimasiSelesai:'2026-12-27 16:00', biaya:1650000, bayar:'Belum', gudang:'CB01' },
  { id:'WO-20261224-004', nopol:'B 1919 RA', pelanggan:'RSUD Mojokerto', tipe:'ambulance', layanan:'B1215 Sirine Relay', mekanik:'Budi Santoso', status:'Selesai', progress:100, masuk:'2026-12-24 08:20', estimasiSelesai:'2026-12-24 10:00', biaya:780000, bayar:'Lunas (Transfer)', gudang:'CB01' },
  { id:'WO-20261224-005', nopol:'B 2121 RC', pelanggan:'CV Angkutan Sejahtera', tipe:'angkot', layanan:'U0155 IPC Lost + P0562 Voltage', mekanik:'Akbar Fauzi', status:'Menunggu Konfirmasi', progress:15, masuk:'2026-12-24 11:48', estimasiSelesai:'2026-12-25 12:00', biaya:735000, bayar:'Belum', gudang:'CB01' },
];
// Inventory PO
const SEED_PO = [
  { id:'PO-20261227-001', supplier:'PT Astra Otoparts', tgl:'2026-12-27', items:'Filter Oli ×40, Kampas Rem ×8', total: 5200000, status:'Dikirim', eta:'2026-12-29', requestBy:'Gudang Utama', approveBy:'Rahmat Widodo' },
  { id:'PO-20261226-002', supplier:'Alphard Genuine Parts JPN', tgl:'2026-12-26', items:'Headlamp LED AFS LH ×2, Harness AH30 ×3', total: 19450000, status:'Menunggu Konfirmasi', eta:'2027-01-05 (Import)', requestBy:'Budi Santoso', approveBy:'Menunggu HO' },
  { id:'PO-20261225-003', supplier:'PT GS Astra', tgl:'2026-12-25', items:'Aki NS60 ×6', total: 5910000, status:'Diterima Sebagian (4/6)', eta:'2026-12-28', requestBy:'Gudang Utama', approveBy:'Sinta Dewi' },
  { id:'PO-20261224-004', supplier:'UD Sumber Ban', tgl:'2026-12-24', items:'Ban Duravis 195/75 ×4', total: 5800000, status:'Selesai', eta:'Sudah diterima 2026-12-26', requestBy:'Gudang Ban', approveBy:'Rahmat Widodo' },
];
const SEED_PENERIMAAN = [
  { id:'GR-20261226-001', po:'PO-20261224-004', supplier:'UD Sumber Ban', tgl:'2026-12-26 10:30', items:'Ban Duravis ×4 sesuai', qc:'Lolos', selisih:'0', gudang:'Gudang Ban' },
  { id:'GR-20261227-002', po:'PO-20261225-003', supplier:'PT GS Astra', tgl:'2026-12-27 14:00', items:'Aki NS60 ×4 (kurang 2)', qc:'Lolos 4, klaim 2', selisih:'-2', gudang:'Rak B1' },
];
const SEED_TRANSFER = [
  { id:'TF-20261227-001', dari:'Gudang Utama (CB01)', ke:'Gudang Surabaya (CB02)', items:'Oli Helix 5W-30 ×12', tgl:'2026-12-27 09:00', status:'Dalam Perjalanan', kurir:'Armada B 1234 XY', eta:'2026-12-27 14:00' },
];
// HRD
const SEED_KARYAWAN = [
  { id:'K-001', nama:'Rahmat Widodo', nik:'3578010101800001', jabatan:'Branch Manager', cabang:'CB01', gabung:'2022-01-10', gajiPokok:8500000, tunjTetap:2000000, tunjTidakTetap:1000000, bpjsTK:  427500, bpjsKes:340000, status:'Tetap' },
  { id:'K-002', nama:'Akbar Fauzi', nik:'3578021505900002', jabatan:'Mekanik Diesel Senior', cabang:'CB01', gabung:'2023-03-15', gajiPokok:5200000, tunjTetap:800000, tunjTidakTetap:650000, bpjsTK:262500, bpjsKes:208000, status:'Tetap' },
  { id:'K-003', nama:'Budi Santoso', nik:'3578032005880003', jabatan:'Mekanik Electrical', cabang:'CB02', gabung:'2023-06-01', gajiPokok:4800000, tunjTetap:700000, tunjTidakTetap:500000, bpjsTK:242000, bpjsKes:192000, status:'Tetap' },
  { id:'K-004', nama:'Sinta Dewi', nik:'3578041205920004', jabatan:'Finance & Accounting', cabang:'CB01', gabung:'2022-08-20', gajiPokok:6200000, tunjTetap:1200000, tunjTidakTetap:400000, bpjsTK:312000, bpjsKes:248000, status:'Tetap' },
  { id:'K-005', nama:'Ayu Lestari', nik:'3578050505950005', jabatan:'Kasir', cabang:'CB01', gabung:'2024-01-05', gajiPokok:3800000, tunjTetap:500000, tunjTidakTetap:300000, bpjsTK:191500, bpjsKes:152000, status:'Kontrak' },
  { id:'K-006', nama:'Eko Saputra', nik:'3578061005860006', jabatan:'Kepala Bengkel', cabang:'CB01', gabung:'2021-11-01', gajiPokok:7800000, tunjTetap:1500000, tunjTidakTetap:900000, bpjsTK:391500, bpjsKes:312000, status:'Tetap' },
  { id:'K-007', nama:'Fajar Nugroho', nik:'3578071805950007', jabatan:'Mekanik Hybrid/EV', cabang:'CB02', gabung:'2024-02-10', gajiPokok:5500000, tunjTetap:900000, tunjTidakTetap:700000, bpjsTK:277000, bpjsKes:220000, status:'Tetap' },
];
const SEED_ABSENSI = [
  { tgl:'2026-12-28', karyawan:'Akbar Fauzi', masuk:'07:58', keluar:'17:05', lembur:1.0, status:'Hadir', ket:'Lembur WO-001' },
  { tgl:'2026-12-28', karyawan:'Budi Santoso', masuk:'08:02', keluar:'17:00', lembur:0, status:'Hadir', ket:'' },
  { tgl:'2026-12-28', karyawan:'Ayu Lestari', masuk:'07:55', keluar:'17:10', lembur:0, status:'Hadir', ket:'' },
  { tgl:'2026-12-27', karyawan:'Akbar Fauzi', masuk:'07:45', keluar:'18:30', lembur:1.5, status:'Hadir', ket:'Dutro lembur' },
  { tgl:'2026-12-27', karyawan:'Sinta Dewi', masuk:'-', keluar:'-', lembur:0, status:'Cuti Tahunan', ket:'Cuti 1 hari' },
  { tgl:'2026-12-26', karyawan:'Budi Santoso', masuk:'08:10', keluar:'17:00', lembur:0, status:'Terlambat 10m', ket:'Macet Darmo' },
];
const SEED_CUTI = [
  { id:'CT-001', karyawan:'Sinta Dewi', jenis:'Tahunan', tgl:'2026-12-27 s/d 2026-12-27 (1 hari)', sisa:'11/12', status:'Disetujui', approve:'Rahmat Widodo' },
  { id:'CT-002', karyawan:'Ayu Lestari', jenis:'Sakit', tgl:'2026-12-20 (1 hari)', sisa:'-', status:'Disetujui', approve:'Eko Saputra' },
  { id:'CT-003', karyawan:'Budi Santoso', jenis:'Tahunan', tgl:'2026-12-30 s/d 2027-01-02 (3 hari)', sisa:'7/12', status:'Menunggu', approve:'-' },
];
const SEED_PAYROLL = [
  { periode:'2026-12', karyawan:'Akbar Fauzi', pokok:5200000, tunjTetap:800000, tunjTidak:650000, lembur: 485000, brutto:7335000, bpjsTK:262500, bpjsKes:52000, pph21:  68500, netto: 6952000, status:'Draft (belum closing)' },
  { periode:'2026-12', karyawan:'Sinta Dewi', pokok:6200000, tunjTetap:1200000, tunjTidak:400000, lembur: 0, brutto:7800000, bpjsTK:312000, bpjsKes:62000, pph21: 124000, netto: 7302000, status:'Draft' },
  { periode:'2026-11', karyawan:'Akbar Fauzi', pokok:5200000, tunjTetap:800000, tunjTidak:500000, lembur: 320000, brutto:6820000, bpjsTK:262500, bpjsKes:52000, pph21:  42000, netto: 6463500, status:'Sudah Transfer BCA 2026-12-01' },
];
const SEED_KPI = [
  { karyawan:'Akbar Fauzi', role:'Mekanik Diesel', wo:18, selesai:16, onTime:88, csat:4.7, produktivitas:94, grade:'A' },
  { karyawan:'Budi Santoso', role:'Mekanik Electrical', wo:14, selesai:13, onTime:92, csat:4.8, produktivitas:91, grade:'A' },
  { karyawan:'Chandra Wijaya', role:'Mekanik Bensin', wo:22, selesai:20, onTime:85, csat:4.5, produktivitas:88, grade:'B+' },
  { karyawan:'Ayu Lestari', role:'Kasir', wo:45, selesai:45, onTime:100, csat:4.9, produktivitas:98, grade:'A+' },
];
// Accounting
const SEED_COA = [
  { kode:'1101', nama:'Kas Kecil (Petty Cash) CB01', tipe:'Aset Lancar', saldo:  12500000, dk:'D' },
  { kode:'1102', nama:'Bank BCA 1234567890 (Operasional)', tipe:'Aset Lancar', saldo: 452000000, dk:'D' },
  { kode:'1103', nama:'Bank BCA 0987654321 (Pajak)', tipe:'Aset Lancar', saldo:  78000000, dk:'D' },
  { kode:'1201', nama:'Piutang Usaha', tipe:'Aset Lancar', saldo:  98000000, dk:'D' },
  { kode:'1301', nama:'Persediaan Sparepart', tipe:'Aset Lancar', saldo: 187000000, dk:'D' },
  { kode:'1501', nama:'Aset Tetap - Peralatan Bengkel', tipe:'Aset Tetap', saldo: 890000000, dk:'D' },
  { kode:'1509', nama:'Akumulasi Penyusutan Peralatan', tipe:'Aset Tetap', saldo: -234000000, dk:'K' },
  { kode:'2101', nama:'Hutang Usaha', tipe:'Kewajiban', saldo: 212000000, dk:'K' },
  { kode:'2102', nama:'Hutang Pajak PPN Keluaran', tipe:'Kewajiban', saldo:  34500000, dk:'K' },
  { kode:'2103', nama:'Hutang PPh 21', tipe:'Kewajiban', saldo:   8500000, dk:'K' },
  { kode:'3101', nama:'Modal Disetor', tipe:'Ekuitas', saldo: 1200000000, dk:'K' },
  { kode:'4101', nama:'Pendapatan Jasa Bengkel', tipe:'Pendapatan', saldo: 0, dk:'K' },
  { kode:'4102', nama:'Pendapatan Penjualan Sparepart', tipe:'Pendapatan', saldo: 0, dk:'K' },
  { kode:'5101', nama:'HPP Sparepart', tipe:'Beban', saldo: 0, dk:'D' },
  { kode:'5102', nama:'Beban Gaji & Tunjangan', tipe:'Beban', saldo: 0, dk:'D' },
  { kode:'5103', nama:'Beban BPJS & PPh 21', tipe:'Beban', saldo: 0, dk:'D' },
  { kode:'5109', nama:'Beban Penyusutan', tipe:'Beban', saldo: 0, dk:'D' },
];
const SEED_JURNAL = [
  { id:'JU-20261228-001', tgl:'2026-12-28', ket:'WO-001 Uang Muka 50% Alphard B 3030 SA (Transfer BCA)', akun:'1102 Bank BCA / 1201 Piutang / 4101 Jasa', debit:4925000, kredit:4925000, status:'Posted', user:'Sinta Dewi' },
  { id:'JU-20261227-002', tgl:'2026-12-27', ket:'PO-001 Bayar DP 30% Astra Otoparts', akun:'1301 Persediaan (DP) / 1102 Bank', debit:1560000, kredit:1560000, status:'Posted', user:'Sinta Dewi' },
  { id:'JU-20261227-003', tgl:'2026-12-27', ket:'Penerimaan Ban Duravis 195/75 ×4 (GR-001)', akun:'1301 Persediaan / 2101 Hutang Usaha', debit:5800000, kredit:5800000, status:'Posted', user:'Ayu Lestari' },
  { id:'JU-20261226-004', tgl:'2026-12-26', ket:'Penjualan Sparepart + Jasa WO-004 (Lunas)', akun:'1102 Bank / 4101 Jasa / 4102 Sparepart / 2102 PPN', debit:780000, kredit:780000, status:'Posted', user:'Ayu Lestari' },
  { id:'JU-20261225-005', tgl:'2026-12-25', ket:'Beban Gaji Mingguan Mekanik', akun:'5102 Beban Gaji / 1101 Kas Kecil', debit:4500000, kredit:4500000, status:'Posted', user:'Rahmat Widodo' },
];
const SEED_AP = [
  { id:'AP-001', supplier:'PT Astra Otoparts', invoice:'INV-ASTRA-20261227', tgl:'2026-12-27', jatuh:'2027-01-26', total:5200000, bayar:1560000, sisa:3640000, status:'Belum Jatuh Tempo' },
  { id:'AP-002', supplier:'Alphard Genuine JPN', invoice:'INV-JPN-20261226', tgl:'2026-12-26', jatuh:'2027-02-09', total:19450000, bayar:0, sisa:19450000, status:'Belum Jatuh Tempo' },
  { id:'AP-003', supplier:'UD Sumber Ban', invoice:'INV-BAN-20261224', tgl:'2026-12-24', jatuh:'2026-12-24 (COD)', total:5800000, bayar:5800000, sisa:0, status:'Lunas' },
];
const SEED_AR = [
  { id:'AR-001', pelanggan:'PT Sinar Armada Logistik', invoice:'INV-BF-20261224-004', tgl:'2026-12-24', jatuh:'2027-01-23', total:8728000, bayar:0, sisa:8728000, status:'Belum Jatuh Tempo', wo:'WO-20261224-004 + WO-001' },
  { id:'AR-002', pelanggan:'PT Alphard Executive', invoice:'INV-BF-20261227-002', tgl:'2026-12-27', jatuh:'2027-01-26', total:4925000, bayar:4925000, sisa:0, status:'DP Lunas' },
  { id:'AR-003', pelanggan:'CV Angkutan Sejahtera', invoice:'INV-BF-20261224-005', tgl:'2026-12-24', jatuh:'2026-12-31', total:735000, bayar:0, sisa:735000, status:'Hampir Jatuh Tempo' },
  { id:'AR-004', pelanggan:'RSUD Mojokerto', invoice:'INV-BF-20261224-004A', tgl:'2026-12-24', jatuh:'2027-01-08', total:780000, bayar:780000, sisa:0, status:'Lunas' },
];
const SEED_ASET = [
  { kode:'AST-001', nama:'Lift Hidrolik 4-Ton (2 unit)', kategori:'Peralatan Bengkel', tgl:'2022-02-10', harga:180000000, umur:8, susutTh:22500000, akumulasi:67500000, nilaiBuku:112500000, lokasi:'CB01' },
  { kode:'AST-002', nama:'Scanner ECU Launch + ELM327 Fleet (5 unit)', kategori:'Peralatan Diagnostik', tgl:'2023-06-15', harga:45000000, umur:5, susutTh:9000000, akumulasi:13500000, nilaiBuku:31500000, lokasi:'CB01/CB02' },
  { kode:'AST-003', nama:'Compressor + Tools Set', kategori:'Peralatan', tgl:'2022-08-20', harga:65000000, umur:8, susutTh:8125000, akumulasi:24375000, nilaiBuku:40625000, lokasi:'CB01' },
];
const SEED_PAJAK = [
  { periode:'2026-12', jenis:'PPN Keluaran 11%', dasar: 24500000, pajak:2695000, status:'Belum Setor', jatuh:'2027-01-15', efaktur:'3 faktur' },
  { periode:'2026-12', jenis:'PPN Masukan 11%', dasar: 17800000, pajak:1958000, status:'Kredit Pajak', jatuh:'-', efaktur:'4 faktur' },
  { periode:'2026-12', jenis:'PPh 21 Karyawan', dasar: null, pajak: 485000, status:'Belum Setor', jatuh:'2027-01-10', efaktur:'- (e-Bupot)' },
  { periode:'2026-11', jenis:'PPN Keluaran 11%', dasar: 31200000, pajak:3432000, status:'Sudah Setor 2026-12-12', jatuh:'-', efaktur:'5 faktur' },
];

// Laporan
const SEED_LAPORAN = {
  eksekutif: { revenue: 342500000, target: 400000000, woTotal: 128, woSelesai: 102, gross: 98500000, margin: 28.7, cac: 185000, csat: 4.6, utilization: 78 },
  keuangan: { pendapatanJasa: 185000000, pendapatanPart: 157500000, hpp: 134000000, bebanGaji: 45600000, labaKotor: 98500000, labaBersih: 42800000 },
};

function loadStore(){ try{ const raw=localStorage.getItem(STORAGE_KEY); if(raw){ const p=JSON.parse(raw); if(p.vehicles && p.vehicles.length<14) return { vehicles: SEED_VEHICLES.map(v=>({...v})), mechanics: SEED_MECHANICS.map(m=>({...m})), repairs: SEED_REPAIRS.map(r=>({...r}))}; return p; } }catch(e){} return { vehicles: SEED_VEHICLES.map(v=>({...v})), mechanics: SEED_MECHANICS.map(m=>({...m})), repairs: SEED_REPAIRS.map(r=>({...r})) }; }
function saveStore(s){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); }catch(e){} }
function getStore(){ return loadStore(); }
function vehicleName(s,id){ const v=s.vehicles.find(v=>v.id===id); return v?v.nama:'—'; }
function mechanicName(s,id){ const m=s.mechanics.find(m=>m.id===id); return m?m.nama:'—'; }
function componentCounts(s){ const c={}; s.repairs.forEach(r=>{ c[r.komponen]=(c[r.komponen]||0)+1;}); return Object.entries(c).sort((a,b)=>b[1]-a[1]);}
function statusCount(s,k){ const c={}; s.repairs.forEach(r=>{ c[r[k]]=(c[r[k]]||0)+1;}); return c; }
function grupCounts(s){ const o={}; s.vehicles.forEach(v=>{ const t=VEHICLE_TYPES.find(x=>x.id===v.tipe); const g=t?t.grup:'lainnya'; o[g]=(o[g]||0)+1;}); return o; }
function tipeCounts(s){ const o={}; s.vehicles.forEach(v=>{ o[v.tipe]=(o[v.tipe]||0)+1;}); return Object.entries(o).sort((a,b)=>b[1]-a[1]); }
function simulateAutoDetect(tipe){ const pools={'mobil-bensin':['P0300','P0171','P0420','P0442','P0507'],'mobil-diesel':['P0299','P0087','P0401','P0400','P0118'],'mobil-hybrid':['P0A80','P1A15','P0300'],'mobil-listrik':['P0A80','P1A15','P0562'],'motor':['P0335','P0340','P0507','P0131'],'motor-listrik':['P0A80','P1A15'],'suv':['P0300','P0171','P0420'],'mpv':['P0300','P0118'],'pickup':['P0401','P0087'],'truk-ringan':['P0620','P0563','P0299'],'truk-berat':['P0401','P0299','P0087'],'bus':['P0401','P0118'],'ambulance':['B1215','P0562','P0300','U0155'],'angkot':['U0155','P0562','P0171','P0335'],'alphard':['B1244','B1273','P0300','P0171'],'alphard-hybrid':['B1244','P0A7F','P0A80','P1A15']}; const list=pools[tipe]||['P0300','P0171']; if(Math.random()<0.35) return {sehat:true,dtc:[],details:[],live:{rpm:800+Math.floor(Math.random()*600),speed:0,temp:85+Math.floor(Math.random()*8),throttle:0}}; const n=1+Math.floor(Math.random()*2); const picked=[...list].sort(()=>Math.random()-0.5).slice(0,n); const details=picked.map(c=>({code:c,...(DTC_CATALOG[c]||{komponen:'engine',skenario:'Unknown',diagnostik:'Kode tidak dikenal',modul:'engine'})})); return {sehat:false,dtc:picked,details,live:{rpm:650+Math.floor(Math.random()*900),speed:Math.floor(Math.random()*60),temp:88+Math.floor(Math.random()*20),throttle:Math.floor(Math.random()*40)}}; }
function runMultiAgent(dtcList,tipe){ const details=dtcList.map(c=>DTC_CATALOG[c]||{komponen:'engine',skenario:'Unknown',diagnostik:'-',modul:'engine'}); const hasEngine=details.some(d=>d.modul==='engine'); const hasElectrical=details.some(d=>d.modul==='electrical'); return {agents:[{nama:'Engine Analyst',peran:'Mesin',warna:'#f59e0b',ringkas:hasEngine?`Mendeteksi ${details.filter(d=>d.modul==='engine').map(d=>d.komponen).join(', ')} bermasalah`:'Mesin normal'},{nama:'Electrical Analyst',peran:'Kelistrikan',warna:'#38bdf8',ringkas:hasElectrical?`Kelistrikan ${details.filter(d=>d.modul==='electrical').map(d=>d.komponen).join(', ')} gangguan`:'Kelistrikan normal'},{nama:'Safety Checker',peran:'Keselamatan',warna:'#ef4444',ringkas:dtcList.includes('B1215')?'Sirine darurat wajib cek — keselamatan pasien':dtcList.includes('U0155')?'Harness putus — risiko lampu/mesin mati':'Risiko rendah'},{nama:'Cost Estimator',peran:'Biaya',warna:'#22c55e',ringkas:`Estimasi Rp${(300+details.length*250)}rb — ${details.length} komponen`},{nama:'Solution Synthesizer',peran:'Solusi',warna:'#a78bfa',ringkas:details.map(d=> d.komponen==='alternator'?'Ganti regulator/cek belt':d.komponen==='siren'?'Ganti relay sirine & sekring':d.komponen==='electrical'?'Periksa harness & konektor':'Bersihkan/ ganti komponen terkait').join(' | ')}],hasEngine,hasElectrical,solusi:details.map(d=>`• ${d.skenario}: ${d.diagnostik}`).join('\n')}; }

// Enterprise helpers
function rupiah(n){ return 'Rp'+ Number(n||0).toLocaleString('id-ID'); }
function fmtDate(s){ return s; }
function getEnterpriseStore(){ try{ const r=localStorage.getItem(STORAGE_ENT); if(r) return JSON.parse(r);}catch(e){} return null; }
function saveEnterpriseStore(o){ try{ localStorage.setItem(STORAGE_ENT, JSON.stringify(o));}catch(e){} }
