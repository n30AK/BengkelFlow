// BengkelFlow Enterprise Management System (EMS) — Data Seed & Integrated Store
// Terintegrasi antar modul: ERP <-> Inventory <-> Accounting <-> HRD & Payroll <-> CRM <-> Master Data

const EMS_STORAGE_KEY = 'bf_enterprise_v2';

function formatIDR(n) {
  const num = Number(n) || 0;
  const sign = num < 0 ? '-' : '';
  return sign + 'Rp ' + Math.abs(Math.round(num)).toLocaleString('id-ID');
}

const EMS_SEED = {
  company: {
    nama: 'PT BengkelFlow Otomotif Nusantara',
    npwp: '01.842.991.4-602.000',
    alamat: 'Jl. Ahmad Yani No. 188, Surabaya — East Java Fleet Hub',
    telepon: '(031) 829-4410',
    email: 'finance@bengkelflow.id',
    ppnRate: 11,
    pph23Rate: 2,
    komisiDefaultPct: 12,
    periodeAktif: '2026-12'
  },

  branches: [
    { id: 'BR-SBY', kode: 'SBY-01', nama: 'Surabaya Pusat (HQ)', kota: 'Surabaya', kepala: 'Rahmat Widodo', bays: 4, status: 'Aktif', targetBulanan: 220000000 },
    { id: 'BR-MJK', kode: 'MJK-02', nama: 'Mojokerto Fleet & Niaga Hub', kota: 'Mojokerto', kepala: 'Akbar Fauzi', bays: 2, status: 'Aktif', targetBulanan: 135000000 },
    { id: 'BR-SDA', kode: 'SDA-03', nama: 'Sidoarjo EV & Hybrid Center', kota: 'Sidoarjo', kepala: 'Budi Santoso', bays: 2, status: 'Aktif', targetBulanan: 145000000 },
  ],

  bays: [
    { id: 'BAY-01', nama: 'Bay 1 — Quick Service & Tune Up', cabangId: 'BR-SBY', tipe: 'Light Vehicle', maxTon: 3.5, hvCertified: false, status: 'Terisi', currentWo: 'WO-2026-0841' },
    { id: 'BAY-02', nama: 'Bay 2 — Engine & Overhaul', cabangId: 'BR-SBY', tipe: 'MPV / SUV / Sedan', maxTon: 4.0, hvCertified: false, status: 'Terisi', currentWo: 'WO-2026-0842' },
    { id: 'BAY-03', nama: 'Bay 3 — EV / HV High Voltage 800V', cabangId: 'BR-SDA', tipe: 'Hybrid & EV Only', maxTon: 4.5, hvCertified: true, status: 'Terisi', currentWo: 'WO-2026-0843' },
    { id: 'BAY-04', nama: 'Bay 4 — Diesel Common Rail & Turbo', cabangId: 'BR-MJK', tipe: 'Pickup / Diesel', maxTon: 6.0, hvCertified: false, status: 'Terisi', currentWo: 'WO-2026-0844' },
    { id: 'BAY-05', nama: 'Bay 5 — Heavy Truck & Bus Pit', cabangId: 'BR-MJK', tipe: 'Niaga Berat', maxTon: 24.0, hvCertified: false, status: 'Terisi', currentWo: 'WO-2026-0845' },
    { id: 'BAY-06', nama: 'Bay 6 — UDS Coding & Kelistrikan', cabangId: 'BR-SBY', tipe: 'Diagnostics / BCM', maxTon: 4.0, hvCertified: true, status: 'Tersedia', currentWo: null },
  ],

  suppliers: [
    { id: 'SUP-01', kode: 'AOP', nama: 'PT Astra Otoparts Tbk', kategori: 'OEM & Fast Moving', termin: 'Net 30', npwp: '01.302.441.2-091.000', pic: 'Hendra Wijaya (0811-3401-220)', kota: 'Jakarta', rating: 4.9 },
    { id: 'SUP-02', kode: 'DNS', nama: 'PT Denso Sales Indonesia', kategori: 'Injektor, AC & Sensor', termin: 'Net 30', npwp: '01.410.882.1-055.000', pic: 'Rina Kusuma (0812-8890-112)', kota: 'Bekasi', rating: 4.8 },
    { id: 'SUP-03', kode: 'BSH', nama: 'PT Robert Bosch Automotive', kategori: 'ECU, Alternator & Rem', termin: 'Net 14', npwp: '01.552.129.8-011.000', pic: 'Taufik Hidayat (0813-2201-998)', kota: 'Jakarta', rating: 4.8 },
    { id: 'SUP-04', kode: 'HINO', nama: 'PT Hino Motors Sales Parts', kategori: 'Niaga & Truk Euro4', termin: 'Net 30', npwp: '01.662.309.4-042.000', pic: 'Bagus Santoso (0815-7741-500)', kota: 'Surabaya', rating: 4.7 },
    { id: 'SUP-05', kode: 'PTM', nama: 'PT Pertamina Lubricants', kategori: 'Oli & Fluida EV/Diesel', termin: 'COD', npwp: '01.001.221.9-051.000', pic: 'Sari Melati (0811-9002-771)', kota: 'Surabaya', rating: 4.9 },
  ],

  warehouses: [
    { id: 'WH-01', kode: 'GD-UTAMA', nama: 'Gudang Utama Surabaya', cabangId: 'BR-SBY', rak: 'Rak A1–D8 (240 bin)', penanggungJawab: 'Fajar Nugroho' },
    { id: 'WH-02', kode: 'GD-HV', nama: 'Ruang Isolasi Part HV/EV', cabangId: 'BR-SDA', rak: 'Rak HV-1–HV-4 (ESD Safe)', penanggungJawab: 'Budi Santoso' },
    { id: 'WH-03', kode: 'GD-MJK', nama: 'Gudang Niaga Mojokerto', cabangId: 'BR-MJK', rak: 'Rak N1–N6 (Heavy Duty)', penanggungJawab: 'Akbar Fauzi' },
  ],

  servicesMaster: [
    { id: 'SVC-01', kode: 'JSA-001', nama: 'Diagnostik Full UDS + Multi-ECU Scan', kategori: 'Diagnostik', jam: 1.0, tarifPerJam: 350000, hargaPaket: 350000 },
    { id: 'SVC-02', kode: 'JSA-002', nama: 'Coding & Retrofit BCM / AFS Headlight (0x27+0x2E)', kategori: 'UDS Coding', jam: 2.0, tarifPerJam: 625000, hargaPaket: 1250000 },
    { id: 'SVC-03', kode: 'JSA-003', nama: 'Servis Berkala Bensin 10.000 KM + Tune Up', kategori: 'Berkala', jam: 2.0, tarifPerJam: 225000, hargaPaket: 450000 },
    { id: 'SVC-04', kode: 'JSA-004', nama: 'DPF Regeneration (0x31) & EGR Cleaning Diesel', kategori: 'Diesel', jam: 2.5, tarifPerJam: 380000, hargaPaket: 950000 },
    { id: 'SVC-05', kode: 'JSA-005', nama: 'Overhaul Alternator & Sistem Pengisian 24V/12V', kategori: 'Elektrik', jam: 3.0, tarifPerJam: 300000, hargaPaket: 900000 },
    { id: 'SVC-06', kode: 'JSA-006', nama: 'HV Battery Cell Balancing & Kalibrasi BMS (EV/Hybrid)', kategori: 'EV / HV', jam: 3.5, tarifPerJam: 500000, hargaPaket: 1750000 },
    { id: 'SVC-07', kode: 'JSA-007', nama: 'Kalibrasi Injektor Common Rail (4 Silinder)', kategori: 'Diesel', jam: 4.0, tarifPerJam: 400000, hargaPaket: 1600000 },
    { id: 'SVC-08', kode: 'JSA-008', nama: 'Perbaikan Harness & Relay Sirine Darurat', kategori: 'Khusus', jam: 2.0, tarifPerJam: 275000, hargaPaket: 550000 },
    { id: 'SVC-09', kode: 'JSA-009', nama: 'Overhaul Turbo VNT & Aktuator Boost', kategori: 'Diesel', jam: 4.5, tarifPerJam: 420000, hargaPaket: 1890000 },
    { id: 'SVC-10', kode: 'JSA-010', nama: 'Servis Rem & Kaki-Kaki Armada Niaga', kategori: 'Chassis', jam: 2.5, tarifPerJam: 260000, hargaPaket: 650000 },
  ],

  customers: [
    { id: 'CUS-01', kode: 'CUST-101', nama: 'PT Logistik Nusantara Jaya', segmen: 'Fleet Korporat', pic: 'Ir. Bambang Hermanto', telepon: '0812-3300-4411', email: 'fleet@logistiknusantara.co.id', kota: 'Mojokerto', jumlahUnit: 8, limitKredit: 150000000, piutang: 24500000, ltv: 184200000, status: 'Aktif VIP', lastService: '2026-12-26' },
    { id: 'CUS-02', kode: 'CUST-102', nama: 'RSUD dr. Wahidin Sudirohusodo', segmen: 'Instansi / Medis', pic: 'dr. Kartika Sari', telepon: '0321-322198', email: 'sarpras@rsudmojokerto.go.id', kota: 'Mojokerto', jumlahUnit: 4, limitKredit: 100000000, piutang: 4850000, ltv: 72400000, status: 'SLA 2 Jam', lastService: '2026-12-24' },
    { id: 'CUS-03', kode: 'CUST-103', nama: 'PT Eksekutif Trans Mandiri', segmen: 'Fleet Korporat', pic: 'Denny Kusuma', telepon: '0811-3198-772', email: 'ops@eksekutiftrans.id', kota: 'Surabaya', jumlahUnit: 6, limitKredit: 200000000, piutang: 14800000, ltv: 241500000, status: 'Aktif VIP', lastService: '2026-12-27' },
    { id: 'CUS-04', kode: 'CUST-104', nama: 'Koperasi Angkutan Kota Jaya', segmen: 'Koperasi / Umum', pic: 'H. Syaiful Anwar', telepon: '0856-4412-901', email: 'koperasi.angkot@gmail.com', kota: 'Sidoarjo', jumlahUnit: 7, limitKredit: 40000000, piutang: 6200000, ltv: 58900000, status: 'Aktif', lastService: '2026-12-24' },
    { id: 'CUS-05', kode: 'CUST-105', nama: 'Bapak Hendrawan Wijaya', segmen: 'Retail VIP', pic: 'Hendrawan Wijaya', telepon: '0817-8892-110', email: 'hendrawan.w@icloud.com', kota: 'Surabaya', jumlahUnit: 2, limitKredit: 25000000, piutang: 0, ltv: 46800000, status: 'Aktif VIP', lastService: '2026-12-20' },
    { id: 'CUS-06', kode: 'CUST-106', nama: 'PT Energi Hijau Armada EV', segmen: 'Fleet Korporat', pic: 'Nadia Putri', telepon: '0812-9910-550', email: 'ev-fleet@energihijau.id', kota: 'Sidoarjo', jumlahUnit: 5, limitKredit: 120000000, piutang: 8950000, ltv: 96300000, status: 'Aktif', lastService: '2026-12-25' },
  ],

  crmDeals: [
    { id: 'DL-01', judul: 'Kontrak Maintenance 15 Truk Hino Euro4 (1 Tahun)', customerId: 'CUS-01', nilai: 240000000, stage: 'Negosiasi', prob: 80, owner: 'Siti Rahma', targetClose: '2027-01-10', sla: 'Response < 4 Jam' },
    { id: 'DL-02', judul: 'SLA Ambulance Gawat Darurat 24/7 (6 Unit)', customerId: 'CUS-02', nilai: 96000000, stage: 'Menang (Kontrak)', prob: 100, owner: 'Rahmat Widodo', targetClose: '2026-12-15', sla: 'Response < 2 Jam' },
    { id: 'DL-03', judul: 'Perawatan Fleet EV Taxi Ioniq 5 & Air EV (20 Unit)', customerId: 'CUS-06', nilai: 310000000, stage: 'Proposal', prob: 60, owner: 'Siti Rahma', targetClose: '2027-01-25', sla: 'Prioritas Bay HV' },
    { id: 'DL-04', judul: 'Retrofit LED AFS & Fleet Care Alphard VIP (4 Unit)', customerId: 'CUS-03', nilai: 68000000, stage: 'Survey Unit', prob: 45, owner: 'Chandra Wijaya', targetClose: '2027-02-05', sla: 'Same-day coding' },
    { id: 'DL-05', judul: 'Paket Servis Rutin 30 Unit Angkot Koperasi', customerId: 'CUS-04', nilai: 108000000, stage: 'Lead Masuk', prob: 25, owner: 'Siti Rahma', targetClose: '2027-02-18', sla: 'Diskon Part 10%' },
  ],

  crmTickets: [
    { id: 'TCK-01', customerId: 'CUS-02', kendaraan: 'Toyota HiAce Ambulance (B 1919 RA)', jenis: 'Reminder Servis 10.000 KM', jadwal: '2027-01-03', prioritas: 'Tinggi', status: 'Siap Kirim', nps: 10, catatan: 'Jatuh tempo ganti oli & uji kelistrikan sirine bulanan.' },
    { id: 'TCK-02', customerId: 'CUS-01', kendaraan: 'Hino Deutro Euro4 (B 4567 EF)', jenis: 'Follow-up Garansi Alternator', jadwal: '2026-12-30', prioritas: 'Sedang', status: 'Terkirim WA', nps: 9, catatan: 'Cek tegangan pengisian 14.2V setelah 7 hari pemakaian.' },
    { id: 'TCK-03', customerId: 'CUS-03', kendaraan: 'Toyota Alphard 2.5 G (B 3030 SA)', jenis: 'Komplain Sensor AFS Berkedip', jadwal: '2026-12-28', prioritas: 'Tinggi', status: 'Diproses', nps: 7, catatan: 'Customer minta jadwal kalibrasi leveling 0x31 0202 ulang.' },
    { id: 'TCK-04', customerId: 'CUS-06', kendaraan: 'Hyundai Ioniq 5 (B 7777 GG)', jenis: 'Reminder Balancing HV 6 Bulan', jadwal: '2027-01-08', prioritas: 'Normal', status: 'Siap Kirim', nps: 9, catatan: 'Cell delta terakhir 38 mV — disarankan balancing preventif.' },
  ],

  inventory: [
    { id: 'SKU-001', kode: 'ELC-ALT-HNO', oem: '27060-E0230', nama: 'Alternator Assembly 24V 60A Hino Dutro', kategori: 'Kelistrikan', warehouseId: 'WH-03', rak: 'N1-02', stok: 3, minStok: 3, satuan: 'Unit', hpp: 3250000, hargaJual: 4350000, supplierId: 'SUP-04' },
    { id: 'SKU-002', kode: 'DSL-INJ-CR4', oem: '23670-0E010', nama: 'Injektor Common Rail Denso 2GD/1GD', kategori: 'Diesel & Fuel', warehouseId: 'WH-03', rak: 'N2-01', stok: 2, minStok: 4, satuan: 'Pcs', hpp: 2900000, hargaJual: 3850000, supplierId: 'SUP-02' },
    { id: 'SKU-003', kode: 'LGT-LED-APH', oem: '81145-58490', nama: 'Headlamp Module LED AFS Alphard AH30/AH40', kategori: 'Lampu & BCM', warehouseId: 'WH-01', rak: 'A3-04', stok: 4, minStok: 2, satuan: 'Set', hpp: 7800000, hargaJual: 10500000, supplierId: 'SUP-01' },
    { id: 'SKU-004', kode: 'HV-CEL-TYT', oem: 'G9510-47110', nama: 'Modul Cell Baterai NiMH / Li-Ion HV Pack', kategori: 'EV / HV Part', warehouseId: 'WH-02', rak: 'HV-01', stok: 5, minStok: 4, satuan: 'Modul', hpp: 2150000, hargaJual: 2950000, supplierId: 'SUP-01' },
    { id: 'SKU-005', kode: 'HV-CLT-EV1', oem: '08889-80150', nama: 'Coolant EV Low-Conductivity BSC-1 (4L)', kategori: 'Oli & Fluida', warehouseId: 'WH-02', rak: 'HV-03', stok: 14, minStok: 6, satuan: 'Galon', hpp: 340000, hargaJual: 495000, supplierId: 'SUP-05' },
    { id: 'SKU-006', kode: 'OIL-DSL-1540', oem: 'RML-R4X-10L', nama: 'Oli Diesel Rimula R4X 15W-40 Euro4 (10L)', kategori: 'Oli & Fluida', warehouseId: 'WH-03', rak: 'N4-01', stok: 18, minStok: 10, satuan: 'Pail', hpp: 680000, hargaJual: 920000, supplierId: 'SUP-05' },
    { id: 'SKU-007', kode: 'OIL-GAS-0W20', oem: 'FSTR-0W20-4L', nama: 'Oli Mesin Full Synthetic 0W-20 (4L)', kategori: 'Oli & Fluida', warehouseId: 'WH-01', rak: 'B1-01', stok: 28, minStok: 12, satuan: 'Galon', hpp: 310000, hargaJual: 445000, supplierId: 'SUP-05' },
    { id: 'SKU-008', kode: 'ELC-RLY-SRN', oem: 'RLY-12V-40A', nama: 'Relay Heavy Duty Sirine & Lampu Strobo 40A', kategori: 'Kelistrikan', warehouseId: 'WH-01', rak: 'C2-05', stok: 4, minStok: 8, satuan: 'Pcs', hpp: 95000, hargaJual: 165000, supplierId: 'SUP-03' },
    { id: 'SKU-009', kode: 'ELC-HRN-ANG', oem: 'WRG-CARRY-G15', nama: 'Sub-Harness Wiring Pintu & Dashboard Carry', kategori: 'Kelistrikan', warehouseId: 'WH-01', rak: 'C4-02', stok: 6, minStok: 4, satuan: 'Set', hpp: 420000, hargaJual: 650000, supplierId: 'SUP-01' },
    { id: 'SKU-010', kode: 'BRK-PAD-SUV', oem: '04465-0K380', nama: 'Kampas Rem Depan Ceramic Fortuner/Pajero', kategori: 'Chassis & Rem', warehouseId: 'WH-01', rak: 'D1-03', stok: 11, minStok: 6, satuan: 'Set', hpp: 540000, hargaJual: 790000, supplierId: 'SUP-01' },
    { id: 'SKU-011', kode: 'DSL-EGR-VLV', oem: '25620-0L020', nama: 'Katup EGR Valve Assembly 2KD/2GD Diesel', kategori: 'Diesel & Fuel', warehouseId: 'WH-03', rak: 'N2-04', stok: 1, minStok: 3, satuan: 'Unit', hpp: 2450000, hargaJual: 3300000, supplierId: 'SUP-02' },
    { id: 'SKU-012', kode: 'ELC-AKI-AGM', oem: 'DIN-80AH-AGM', nama: 'Aki Mobil AGM 80Ah Start-Stop / Hybrid Aux', kategori: 'Kelistrikan', warehouseId: 'WH-01', rak: 'A1-01', stok: 5, minStok: 4, satuan: 'Unit', hpp: 1850000, hargaJual: 2450000, supplierId: 'SUP-03' },
  ],

  stockMovements: [
    { id: 'MOV-01', tanggal: '2026-12-27 14:15', skuId: 'SKU-001', tipe: 'OUT', qty: 1, ref: 'WO-2026-0845', gudang: 'GD-MJK', ket: 'Pengeluaran part untuk Hino Deutro Alternator' },
    { id: 'MOV-02', tanggal: '2026-12-26 10:30', skuId: 'SKU-007', tipe: 'IN', qty: 20, ref: 'GRN-2026-031', gudang: 'GD-UTAMA', ket: 'Penerimaan PO-2026-1201 Pertamina Lubricants' },
    { id: 'MOV-03', tanggal: '2026-12-25 16:05', skuId: 'SKU-004', tipe: 'OUT', qty: 2, ref: 'WO-2026-0843', gudang: 'GD-HV', ket: 'Penggantian modul HV Alphard Hybrid AH40' },
    { id: 'MOV-04', tanggal: '2026-12-24 09:45', skuId: 'SKU-008', tipe: 'OUT', qty: 2, ref: 'WO-2026-0841', gudang: 'GD-UTAMA', ket: 'Relay sirine Toyota HiAce Ambulance' },
  ],

  workOrders: [
    { id: 'WO-2026-0841', tanggal: '2026-12-27', kendaraanId: 'v25', customerId: 'CUS-02', cabangId: 'BR-SBY', bayId: 'BAY-01', mekanikId: 'm3', stage: 'QC / Uji Jalan', keluhan: 'Sirine & lampu rotator mati (DTC B1215)', jasaIds: ['SVC-01', 'SVC-08'], parts: [{ skuId: 'SKU-008', qty: 2, harga: 165000 }], biayaJasa: 900000, biayaPart: 330000, diskon: 0, estimasiSelesai: '2026-12-28 15:00', prioritas: 'Darurat' },
    { id: 'WO-2026-0842', tanggal: '2026-12-27', kendaraanId: 'v29', customerId: 'CUS-03', cabangId: 'BR-SBY', bayId: 'BAY-02', mekanikId: 'm4', stage: 'Pengerjaan', keluhan: 'Retrofit headlamp LED AFS + coding BCM 0x2E (B1244)', jasaIds: ['SVC-02'], parts: [{ skuId: 'SKU-003', qty: 1, harga: 10500000 }], biayaJasa: 1250000, biayaPart: 10500000, diskon: 500000, estimasiSelesai: '2026-12-28 17:30', prioritas: 'VIP' },
    { id: 'WO-2026-0843', tanggal: '2026-12-26', kendaraanId: 'v32', customerId: 'CUS-03', cabangId: 'BR-SDA', bayId: 'BAY-03', mekanikId: 'm3', stage: 'Pengerjaan', keluhan: 'HV Battery SOH 71% cell delta 85mV (P0A7F)', jasaIds: ['SVC-01', 'SVC-06'], parts: [{ skuId: 'SKU-004', qty: 2, harga: 2950000 }, { skuId: 'SKU-005', qty: 1, harga: 495000 }], biayaJasa: 2100000, biayaPart: 6395000, diskon: 0, estimasiSelesai: '2026-12-29 14:00', prioritas: 'Tinggi' },
    { id: 'WO-2026-0844', tanggal: '2026-12-26', kendaraanId: 'v6', customerId: 'CUS-01', cabangId: 'BR-MJK', bayId: 'BAY-04', mekanikId: 'm2', stage: 'Diagnostik UDS', keluhan: 'Tenaga drop + EGR macet P0401 & DPF penuh', jasaIds: ['SVC-04'], parts: [{ skuId: 'SKU-011', qty: 1, harga: 3300000 }], biayaJasa: 950000, biayaPart: 3300000, diskon: 0, estimasiSelesai: '2026-12-29 11:00', prioritas: 'Normal' },
    { id: 'WO-2026-0845', tanggal: '2026-12-25', kendaraanId: 'v21', customerId: 'CUS-01', cabangId: 'BR-MJK', bayId: 'BAY-05', mekanikId: 'm5', stage: 'Siap Serah', keluhan: 'Alternator 11.8V tidak mengisi (P0620/P0563)', jasaIds: ['SVC-05'], parts: [{ skuId: 'SKU-001', qty: 1, harga: 4350000 }, { skuId: 'SKU-006', qty: 1, harga: 920000 }], biayaJasa: 900000, biayaPart: 5270000, diskon: 0, estimasiSelesai: '2026-12-28 11:00', prioritas: 'Tinggi' },
    { id: 'WO-2026-0846', tanggal: '2026-12-24', kendaraanId: 'v27', customerId: 'CUS-04', cabangId: 'BR-SBY', bayId: 'BAY-06', mekanikId: 'm3', stage: 'Antri', keluhan: 'Harness pintu geser putus & IPC lost comm (U0155)', jasaIds: ['SVC-08'], parts: [{ skuId: 'SKU-009', qty: 1, harga: 650000 }], biayaJasa: 550000, biayaPart: 650000, diskon: 0, estimasiSelesai: '2026-12-29 16:00', prioritas: 'Normal' },
    { id: 'WO-2026-0840', tanggal: '2026-12-22', kendaraanId: 'v1', customerId: 'CUS-05', cabangId: 'BR-SBY', bayId: 'BAY-01', mekanikId: 'm4', stage: 'Selesai & Lunas', keluhan: 'Servis berkala 40.000 KM + scan UDS', jasaIds: ['SVC-01', 'SVC-03'], parts: [{ skuId: 'SKU-007', qty: 1, harga: 445000 }], biayaJasa: 800000, biayaPart: 445000, diskon: 0, estimasiSelesai: '2026-12-22 14:30', prioritas: 'Normal' },
  ],

  purchaseOrders: [
    { id: 'PO-2026-1201', tanggal: '2026-12-24', supplierId: 'SUP-05', warehouseId: 'WH-01', skuId: 'SKU-007', qty: 20, hargaSatuan: 310000, total: 6882000, ppn: 682000, status: 'Received (GRN)', ket: 'Restock oli synthetic 0W-20' },
    { id: 'PO-2026-1202', tanggal: '2026-12-27', supplierId: 'SUP-02', warehouseId: 'WH-03', skuId: 'SKU-002', qty: 6, hargaSatuan: 2900000, total: 19314000, ppn: 1914000, status: 'Approved (On Order)', ket: 'Kebutuhan mendesak Injektor Common Rail 2GD' },
    { id: 'PO-2026-1203', tanggal: '2026-12-27', supplierId: 'SUP-03', warehouseId: 'WH-01', skuId: 'SKU-008', qty: 25, hargaSatuan: 95000, total: 2636250, ppn: 261250, status: 'Approved (On Order)', ket: 'Restock Relay Sirine 40A di bawah ROP' },
    { id: 'PO-2026-1204', tanggal: '2026-12-28', supplierId: 'SUP-02', warehouseId: 'WH-03', skuId: 'SKU-011', qty: 4, hargaSatuan: 2450000, total: 10878000, ppn: 1078000, status: 'Draft', ket: 'Stok EGR Valve menipis (sisa 1)' },
  ],

  employees: [
    { id: 'EMP-01', nik: 'BF-2021-001', nama: 'Rahmat Widodo', jabatan: 'Kepala Bengkel & Operations', departemen: 'Manajemen', cabangId: 'BR-SBY', statusKerja: 'PKWTT', sertifikasi: 'Master Diagnostik & ISO 9001', gajiPokok: 11500000, tunjangan: 3500000, komisiPct: 2, npwp: '71.224.119.2-602.000', ptkp: 'K/2', bank: 'BCA 0881239911', mekanikRef: 'm1' },
    { id: 'EMP-02', nik: 'BF-2022-004', nama: 'Akbar Fauzi', jabatan: 'Lead Mechanic Diesel & Niaga', departemen: 'Teknis', cabangId: 'BR-MJK', statusKerja: 'PKWTT', sertifikasi: 'Hino Euro4 & Common Rail Master', gajiPokok: 6800000, tunjangan: 1750000, komisiPct: 12, npwp: '72.104.881.1-602.000', ptkp: 'K/1', bank: 'BCA 0884510022', mekanikRef: 'm2' },
    { id: 'EMP-03', nik: 'BF-2022-007', nama: 'Budi Santoso', jabatan: 'EV/HV & UDS Specialist', departemen: 'Teknis', cabangId: 'BR-SDA', statusKerja: 'PKWTT', sertifikasi: 'High Voltage Level 3 (800V)', gajiPokok: 7600000, tunjangan: 2250000, komisiPct: 14, npwp: '74.882.310.5-602.000', ptkp: 'K/0', bank: 'Mandiri 1420091283', mekanikRef: 'm3' },
    { id: 'EMP-04', nik: 'BF-2023-011', nama: 'Chandra Wijaya', jabatan: 'Senior Mechanic Bensin & BCM', departemen: 'Teknis', cabangId: 'BR-SBY', statusKerja: 'PKWTT', sertifikasi: 'Toyota T-TEP & UDS Coding', gajiPokok: 6200000, tunjangan: 1400000, komisiPct: 12, npwp: '75.330.118.9-602.000', ptkp: 'TK/0', bank: 'BCA 0887723100', mekanikRef: 'm4' },
    { id: 'EMP-05', nik: 'BF-2023-014', nama: 'Dedi Prasetyo', jabatan: 'Mechanic Diesel & Turbo', departemen: 'Teknis', cabangId: 'BR-MJK', statusKerja: 'PKWT', sertifikasi: 'Turbo VNT & Heavy Duty', gajiPokok: 5800000, tunjangan: 1200000, komisiPct: 10, npwp: '76.112.904.3-602.000', ptkp: 'K/1', bank: 'BRI 009101228391', mekanikRef: 'm5' },
    { id: 'EMP-06', nik: 'BF-2023-019', nama: 'Siti Rahma Putri', jabatan: 'Service Advisor & CRM Lead', departemen: 'CRM & Frontdesk', cabangId: 'BR-SBY', statusKerja: 'PKWTT', sertifikasi: 'Customer Care & Fleet SLA', gajiPokok: 6000000, tunjangan: 1500000, komisiPct: 3, npwp: '78.442.190.1-602.000', ptkp: 'TK/0', bank: 'BCA 0889912344', mekanikRef: null },
    { id: 'EMP-07', nik: 'BF-2024-022', nama: 'Dewi Anggraini', jabatan: 'Finance, Accounting & Tax', departemen: 'Keuangan', cabangId: 'BR-SBY', statusKerja: 'PKWTT', sertifikasi: 'Brevet A & B Pajak', gajiPokok: 6900000, tunjangan: 1600000, komisiPct: 0, npwp: '79.551.820.7-602.000', ptkp: 'K/0', bank: 'Mandiri 1420077812', mekanikRef: null },
    { id: 'EMP-08', nik: 'BF-2024-025', nama: 'Fajar Nugroho', jabatan: 'Kepala Gudang & Purchasing', departemen: 'Inventory', cabangId: 'BR-SBY', statusKerja: 'PKWT', sertifikasi: 'Warehouse & ROP Control', gajiPokok: 5400000, tunjangan: 1100000, komisiPct: 0, npwp: '80.119.332.4-602.000', ptkp: 'TK/0', bank: 'BCA 0886612098', mekanikRef: null },
  ],

  attendance: [
    { empId: 'EMP-01', hadir: 22, telat: 0, izin: 0, cuti: 0, lemburJam: 4, shift: 'Reguler 08-17' },
    { empId: 'EMP-02', hadir: 21, telat: 1, izin: 0, cuti: 1, lemburJam: 11, shift: 'Shift A 08-17' },
    { empId: 'EMP-03', hadir: 22, telat: 0, izin: 0, cuti: 0, lemburJam: 14, shift: 'Shift A 08-17' },
    { empId: 'EMP-04', hadir: 20, telat: 2, izin: 1, cuti: 1, lemburJam: 6, shift: 'Shift B 09-18' },
    { empId: 'EMP-05', hadir: 22, telat: 0, izin: 0, cuti: 0, lemburJam: 9, shift: 'Shift A 08-17' },
    { empId: 'EMP-06', hadir: 22, telat: 0, izin: 0, cuti: 0, lemburJam: 3, shift: 'Frontdesk 08-17' },
    { empId: 'EMP-07', hadir: 22, telat: 0, izin: 0, cuti: 0, lemburJam: 5, shift: 'Office 08-17' },
    { empId: 'EMP-08', hadir: 21, telat: 1, izin: 1, cuti: 0, lemburJam: 7, shift: 'Gudang 08-17' },
  ],

  payrollRuns: [
    // Periode 2026-12 (dihitung otomatis saat init / recalc)
  ],

  coa: [
    { kode: '1-1101', nama: 'Kas Kecil Workshop', tipe: 'Aset Lancar', normal: 'Debit', saldo: 14500000 },
    { kode: '1-1102', nama: 'Bank BCA Operasional (088-391-2201)', tipe: 'Aset Lancar', normal: 'Debit', saldo: 284600000 },
    { kode: '1-1103', nama: 'Bank Mandiri Fleet Escrow', tipe: 'Aset Lancar', normal: 'Debit', saldo: 142300000 },
    { kode: '1-1201', nama: 'Piutang Usaha (AR)', tipe: 'Aset Lancar', normal: 'Debit', saldo: 54500000 },
    { kode: '1-1301', nama: 'Persediaan Sparepart & Oli', tipe: 'Aset Lancar', normal: 'Debit', saldo: 118450000 },
    { kode: '1-2101', nama: 'Peralatan Diagnostik & Lift Bay', tipe: 'Aset Tetap', normal: 'Debit', saldo: 485000000 },
    { kode: '1-2109', nama: 'Akumulasi Penyusutan Peralatan', tipe: 'Aset Tetap (Kontra)', normal: 'Kredit', saldo: 68500000 },
    { kode: '2-1101', nama: 'Hutang Usaha Supplier (AP)', tipe: 'Kewajiban', normal: 'Kredit', saldo: 21950250 },
    { kode: '2-1201', nama: 'PPN Keluaran (11%)', tipe: 'Kewajiban', normal: 'Kredit', saldo: 12430000 },
    { kode: '2-1202', nama: 'Hutang PPh 21 & BPJS Karyawan', tipe: 'Kewajiban', normal: 'Kredit', saldo: 6840000 },
    { kode: '3-1101', nama: 'Modal Disetor Pemilik', tipe: 'Ekuitas', normal: 'Kredit', saldo: 800000000 },
    { kode: '3-1201', nama: 'Laba Ditahan', tipe: 'Ekuitas', normal: 'Kredit', saldo: 146219750 },
    { kode: '4-1101', nama: 'Pendapatan Jasa Servis & UDS Coding', tipe: 'Pendapatan', normal: 'Kredit', saldo: 88450000 },
    { kode: '4-1102', nama: 'Pendapatan Penjualan Sparepart & Oli', tipe: 'Pendapatan', normal: 'Kredit', saldo: 146200000 },
    { kode: '5-1101', nama: 'Harga Pokok Penjualan (HPP) Sparepart', tipe: 'HPP', normal: 'Debit', saldo: 102340000 },
    { kode: '6-1101', nama: 'Beban Gaji, Lembur & Komisi Mekanik', tipe: 'Beban Operasional', normal: 'Debit', saldo: 64200000 },
    { kode: '6-1201', nama: 'Beban Sewa, Listrik & Internet Cloud', tipe: 'Beban Operasional', normal: 'Debit', saldo: 18500000 },
    { kode: '6-1301', nama: 'Beban Penyusutan & Lisensi Software', tipe: 'Beban Operasional', normal: 'Debit', saldo: 6200000 },
  ],

  journals: [
    { id: 'JRN-2026-1201', tanggal: '2026-12-22', bukti: 'INV-2026-840', ket: 'Pelunasan WO-2026-0840 Toyota Avanza (Pak Hendrawan)', debitKode: '1-1102', kreditKode: '4-1101', nominal: 800000, ref: 'WO-2026-0840' },
    { id: 'JRN-2026-1202', tanggal: '2026-12-22', bukti: 'INV-2026-840B', ket: 'Penjualan Oli 0W-20 + PPN WO-2026-0840', debitKode: '1-1102', kreditKode: '4-1102', nominal: 445000, ref: 'WO-2026-0840' },
    { id: 'JRN-2026-1203', tanggal: '2026-12-24', bukti: 'GRN-2026-031', ket: 'Pembelian Oli Synthetic PO-2026-1201 (Pertamina)', debitKode: '1-1301', kreditKode: '1-1102', nominal: 6200000, ref: 'PO-2026-1201' },
    { id: 'JRN-2026-1204', tanggal: '2026-12-25', bukti: 'INV-2026-845', ket: 'Tagihan AR Hino Deutro Alternator (PT Logistik)', debitKode: '1-1201', kreditKode: '4-1102', nominal: 6170000, ref: 'WO-2026-0845' },
    { id: 'JRN-2026-1205', tanggal: '2026-12-26', bukti: 'COST-843', ket: 'HPP Pemakaian 2 Modul HV Pack WO-2026-0843', debitKode: '5-1101', kreditKode: '1-1301', nominal: 4300000, ref: 'WO-2026-0843' },
    { id: 'JRN-2026-1206', tanggal: '2026-12-27', bukti: 'PO-1202-AP', ket: 'Pengakuan Hutang PO-2026-1202 Denso Injektor', debitKode: '1-1301', kreditKode: '2-1101', nominal: 19314000, ref: 'PO-2026-1202' },
    { id: 'JRN-2026-1207', tanggal: '2026-12-27', bukti: 'OPX-1227', ket: 'Pembayaran Listrik 3 Cabang & Cloud Server Supabase', debitKode: '6-1201', kreditKode: '1-1102', nominal: 8450000, ref: 'UTIL-12' },
  ],

  invoicesAR: [
    { id: 'INV-2026-845', tanggal: '2026-12-25', jatuhTempo: '2027-01-24', customerId: 'CUS-01', woId: 'WO-2026-0845', subtotal: 6170000, ppn: 678700, total: 6848700, terbayar: 0, status: 'Belum Lunas' },
    { id: 'INV-2026-838', tanggal: '2026-12-10', jatuhTempo: '2026-12-25', customerId: 'CUS-01', woId: 'WO-2026-0838', subtotal: 15902072, ppn: 1749228, total: 17651300, terbayar: 0, status: 'Jatuh Tempo (3 Hr)' },
    { id: 'INV-2026-839', tanggal: '2026-12-18', jatuhTempo: '2027-01-02', customerId: 'CUS-03', woId: 'WO-2026-0839', subtotal: 13333333, ppn: 1466667, total: 14800000, terbayar: 0, status: 'Belum Lunas' },
    { id: 'INV-2026-835', tanggal: '2026-12-05', jatuhTempo: '2026-12-20', customerId: 'CUS-04', woId: 'WO-2026-0835', subtotal: 5585586, ppn: 614414, total: 6200000, terbayar: 0, status: 'Jatuh Tempo (8 Hr)' },
    { id: 'INV-2026-841', tanggal: '2026-12-24', jatuhTempo: '2027-01-08', customerId: 'CUS-02', woId: 'WO-2026-0841', subtotal: 4369369, ppn: 480631, total: 4850000, terbayar: 0, status: 'Belum Lunas' },
    { id: 'INV-2026-840', tanggal: '2026-12-22', jatuhTempo: '2026-12-22', customerId: 'CUS-05', woId: 'WO-2026-0840', subtotal: 1245000, ppn: 136950, total: 1381950, terbayar: 1381950, status: 'Lunas' },
  ],

  billsAP: [
    { id: 'BILL-2026-401', tanggal: '2026-12-27', jatuhTempo: '2027-01-26', supplierId: 'SUP-02', poId: 'PO-2026-1202', total: 19314000, terbayar: 0, status: 'Belum Dibayar' },
    { id: 'BILL-2026-402', tanggal: '2026-12-27', jatuhTempo: '2027-01-10', supplierId: 'SUP-03', poId: 'PO-2026-1203', total: 2636250, terbayar: 0, status: 'Belum Dibayar' },
    { id: 'BILL-2026-399', tanggal: '2026-12-24', jatuhTempo: '2026-12-24', supplierId: 'SUP-05', poId: 'PO-2026-1201', total: 6882000, terbayar: 6882000, status: 'Lunas' },
  ],
};

function computePayrollForPeriod(ems, periode) {
  const lemburRate = 45000;
  return ems.employees.map(emp => {
    const att = ems.attendance.find(a => a.empId === emp.id) || { hadir: 22, telat: 0, izin: 0, cuti: 0, lemburJam: 0 };
    // Hitung komisi dari WO yang ditangani mekanik
    let jasaHandled = 0;
    let woCount = 0;
    if (emp.mekanikRef) {
      ems.workOrders.forEach(w => {
        if (w.mekanikId === emp.mekanikRef) {
          jasaHandled += Number(w.biayaJasa) || 0;
          woCount++;
        }
      });
    } else if (emp.komisiPct > 0) {
      // Service advisor / Kepala bengkel dapat porsi dari total jasa
      jasaHandled = ems.workOrders.reduce((s, w) => s + (Number(w.biayaJasa) || 0), 0);
      woCount = ems.workOrders.length;
    }
    const uangLembur = (att.lemburJam || 0) * lemburRate;
    const komisi = Math.round(jasaHandled * ((emp.komisiPct || 0) / 100));
    const bruto = emp.gajiPokok + emp.tunjangan + uangLembur + komisi;
    // Potongan BPJS Kes 1% (cap 12jt) & BPJS TK (JHT 2% + JP 1% = 3%)
    const bpjsKes = Math.round(Math.min(emp.gajiPokok, 12000000) * 0.01);
    const bpjsTk = Math.round(emp.gajiPokok * 0.03);
    // Estimasi PPh 21 TER efektif sederhana (kategori berdasarkan PTKP)
    const pphRate = bruto <= 6000000 ? 0.005 : bruto <= 9000000 ? 0.0175 : bruto <= 15000000 ? 0.045 : 0.07;
    const pph21 = Math.round(bruto * pphRate);
    const totalPotongan = bpjsKes + bpjsTk + pph21;
    const thp = bruto - totalPotongan;
    return {
      id: `PAY-${periode}-${emp.id}`,
      periode,
      empId: emp.id,
      nama: emp.nama,
      jabatan: emp.jabatan,
      nik: emp.nik,
      bank: emp.bank,
      gajiPokok: emp.gajiPokok,
      tunjangan: emp.tunjangan,
      lemburJam: att.lemburJam || 0,
      uangLembur,
      woCount,
      komisi,
      bruto,
      bpjsKes,
      bpjsTk,
      pph21,
      totalPotongan,
      thp,
      status: 'Approved'
    };
  });
}

function loadEMS() {
  try {
    const raw = localStorage.getItem(EMS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.workOrders && parsed.coa && parsed.inventory) {
        return parsed;
      }
    }
  } catch (e) {}
  const fresh = JSON.parse(JSON.stringify(EMS_SEED));
  fresh.payrollRuns = computePayrollForPeriod(fresh, fresh.company.periodeAktif);
  saveEMS(fresh);
  return fresh;
}

function saveEMS(data) {
  try {
    localStorage.setItem(EMS_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {}
}

function resetEMS() {
  try { localStorage.removeItem(EMS_STORAGE_KEY); } catch (e) {}
  return loadEMS();
}
