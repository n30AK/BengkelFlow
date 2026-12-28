// BengkelFlow Enterprise Management System — ERP · CRM · HRD · Accounting · Inventory · Master · Laporan
// v1.0 — data seed + renderers, self-contained IIFE exposed as window.Enterprise
const Enterprise = (function(){
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const rupiah = n => 'Rp' + Number(n||0).toLocaleString('id-ID');
  const juta = n => 'Rp' + (Number(n||0)/1e6).toFixed(1) + 'jt';
  const fmt = d => { const dt=new Date(d); return dt.toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'}); };
  const today = () => new Date().toISOString().slice(0,10);

  // ══════════════ ERP DATA ══════════════
  const WORK_ORDERS = [
    { id:'WO-2026-0412', cust:'PT Astra Niaga', vehicle:'Hino 500 FG (B 1717 PP)', tipe:'truk-berat', desc:'Overhaul transmisi + ganti kopling', mekanik:'Dedi Prasetyo', prioritas:'tinggi', status:'proses', tgl:'2026-12-26', estimasi:4500000, realisasi:null, jam:6 },
    { id:'WO-2026-0413', cust:'Bpk. H. Ahmad', vehicle:'Toyota Alphard 2.5 G (B 3030 SA)', tipe:'alphard', desc:'Service 40rb + ganti oli CVT', mekanik:'Chandra Wijaya', prioritas:'sedang', status:'proses', tgl:'2026-12-27', estimasi:1850000, realisasi:null, jam:3 },
    { id:'WO-2026-0414', cust:'CV Maju Jaya', vehicle:'Suzuki Carry Angkot (B 2121 RC)', tipe:'angkot', desc:'Perbaikan kelistrikan + harness', mekanik:'Budi Santoso', prioritas:'tinggi', status:'selesai', tgl:'2026-12-24', estimasi:950000, realisasi:1100000, jam:5 },
    { id:'WO-2026-0415', cust:'Ibu Siti', vehicle:'Honda Beat 110 (B 6789 IJ)', tipe:'motor', desc:'Tune up + ganti busi & filter', mekanik:'Akbar Fauzi', prioritas:'rendah', status:'selesai', tgl:'2026-12-23', estimasi:185000, realisasi:175000, jam:1 },
    { id:'WO-2026-0416', cust:'PT Logistik Nusantara', vehicle:'Mercedes OH 1626 Bus (B 1818 QQ)', tipe:'bus', desc:'Ganti kampas rem + cek sistem pengereman', mekanik:'Dedi Prasetyo', prioritas:'tinggi', status:'proses', tgl:'2026-12-27', estimasi:3200000, realisasi:null, jam:7 },
    { id:'WO-2026-0417', cust:'Bpk. Rudi', vehicle:'Toyota Avanza 1.5 G (B 1234 XY)', tipe:'mobil-bensin', desc:'Ganti timing belt + water pump', mekanik:'Chandra Wijaya', prioritas:'sedang', status:'antri', tgl:'2026-12-28', estimasi:1450000, realisasi:null, jam:0 },
    { id:'WO-2026-0418', cust:'Ibu Dewi', vehicle:'Wuling Air EV (B 6666 FF)', tipe:'mobil-listrik', desc:'Cek baterai + update BMS firmware', mekanik:'Budi Santoso', prioritas:'sedang', status:'antri', tgl:'2026-12-28', estimasi:750000, realisasi:null, jam:0 },
    { id:'WO-2026-0419', cust:'PT Trans Jaya', vehicle:'Mitsubishi Canter 136PS (B 1616 OO)', tipe:'truk-ringan', desc:'Ganti kopling + perbaikan girbox', mekanik:'Dedi Prasetyo', prioritas:'tinggi', status:'selesai', tgl:'2026-12-22', estimasi:2800000, realisasi:3100000, jam:8 },
    { id:'WO-2026-0420', cust:'Bpk. Hendra', vehicle:'Honda Civic 1.5 Turbo (B 1111 AA)', tipe:'mobil-bensin', desc:'Diagnosa ECU + ganti sensor oksigen', mekanik:'Chandra Wijaya', prioritas:'sedang', status:'selesai', tgl:'2026-12-21', estimasi:1250000, realisasi:1180000, jam:4 },
    { id:'WO-2026-0421', cust:'CV Sinar Abadi', vehicle:'Toyota HiAce Ambulance (B 1919 RA)', tipe:'ambulance', desc:'Servis sirine + kelistrikan darurat', mekanik:'Budi Santoso', prioritas:'tinggi', status:'proses', tgl:'2026-12-26', estimasi:680000, realisasi:null, jam:3 },
  ];
  const WO_STATUS = { antri:{label:'ANTRI',c:'#fbbf24',bg:'#422006'}, proses:{label:'PROSES',c:'#38bdf8',bg:'#082f49'}, selesai:{label:'SELESAI',c:'#34d399',bg:'#052e16'}, batal:{label:'BATAL',c:'#f87171',bg:'#450a0a'} };
  const PRIORITAS = { tinggi:{label:'TINGGI',c:'#ef4444'}, sedang:{label:'SEDANG',c:'#f59e0b'}, rendah:{label:'RENDAH',c:'#22c55e'} };

  const SCHEDULE = [
    { bay:'Bay 1', wo:'WO-2026-0412', kendaraan:'Hino 500 FG', mekanik:'Dedi', slot:'08:00–14:00', hari:'Sen–Kam' },
    { bay:'Bay 2', wo:'WO-2026-0413', kendaraan:'Alphard 2.5 G', mekanik:'Chandra', slot:'09:00–12:00', hari:'Sen' },
    { bay:'Bay 3', wo:'WO-2026-0416', kendaraan:'Mercedes OH 1626', mekanik:'Dedi', slot:'13:00–20:00', hari:'Sen–Rab' },
    { bay:'Bay 4', wo:'WO-2026-0417', kendaraan:'Avanza 1.5 G', mekanik:'Chandra', slot:'10:00–13:30', hari:'Sel' },
    { bay:'Bay 5', wo:'WO-2026-0418', kendaraan:'Wuling Air EV', mekanik:'Budi', slot:'14:00–16:00', hari:'Rab' },
    { bay:'Bay 6', wo:'WO-2026-0421', kendaraan:'HiAce Ambulance', mekanik:'Budi', slot:'08:00–11:00', hari:'Kam' },
  ];

  const JOB_COSTING = [
    { wo:'WO-2026-0412', sparepart:1850000, upah:1800000, overhead:450000, total:4100000, tagih:4500000, margin:400000 },
    { wo:'WO-2026-0413', sparepart:620000, upah:900000, overhead:180000, total:1700000, tagih:1850000, margin:150000 },
    { wo:'WO-2026-0414', sparepart:380000, upah:500000, overhead:95000, total:975000, tagih:1100000, margin:125000 },
    { wo:'WO-2026-0415', sparepart:65000, upah:90000, overhead:18000, total:173000, tagih:175000, margin:2000 },
    { wo:'WO-2026-0419', sparepart:1250000, upah:1400000, overhead:350000, total:3000000, tagih:3100000, margin:100000 },
    { wo:'2026-0420', sparepart:480000, upah:600000, overhead:120000, total:1200000, tagih:1180000, margin:-20000 },
  ];

  // ══════════════ CRM DATA ══════════════
  const CUSTOMERS = [
    { id:'C001', nama:'PT Astra Niaga', segmen:'korporat', kontak:'Bpk. Wisnu', telp:'+62 21-5551-234', email:'procurement@astraniaga.co.id', kota:'Jakarta', total_trx:48, total_nilai:285000000, terakhir:'2026-12-26', nps:9, status:'aktif' },
    { id:'C002', nama:'Bpk. H. Ahmad', segmen:'retail', kontak:'H. Ahmad', telp:'+62 812-1111-2222', email:'ahmad@gmail.com', kota:'Jakarta', total_trx:12, total_nilai:28500000, terakhir:'2026-12-27', nps:8, status:'aktif' },
    { id:'C003', nama:'CV Maju Jaya', segmen:'korporat', kontak:'Ibu Ratna', telp:'+62 21-5552-345', email:'finance@majujaya.co.id', kota:'Bekasi', total_trx:31, total_nilai:142000000, terakhir:'2026-12-24', nps:7, status:'aktif' },
    { id:'C004', nama:'Ibu Siti', segmen:'retail', kontak:'Siti Aminah', telp:'+62 813-2222-3333', email:'siti@gmail.com', kota:'Depok', total_trx:6, total_nilai:3200000, terakhir:'2026-12-23', nps:10, status:'aktif' },
    { id:'C005', nama:'PT Logistik Nusantara', segmen:'korporat', kontak:'Bpk. Gunawan', telp:'+62 21-5553-456', email:'ops@logistiknusantara.co.id', kota:'Tangerang', total_trx:56, total_nilai:412000000, terakhir:'2026-12-27', nps:8, status:'aktif' },
    { id:'C006', nama:'Bpk. Rudi', segmen:'retail', kontak:'Rudi Hartono', telp:'+62 814-3333-4444', email:'rudi@gmail.com', kota:'Jakarta', total_trx:4, total_nilai:5800000, terakhir:'2026-12-28', nps:9, status:'aktif' },
    { id:'C007', nama:'Ibu Dewi', segmen:'retail', kontak:'Dewi Lestari', telp:'+62 815-4444-5555', email:'dewi@gmail.com', kota:'Bogor', total_trx:3, total_nilai:2100000, terakhir:'2026-12-28', nps:10, status:'aktif' },
    { id:'C008', nama:'PT Trans Jaya', segmen:'korporat', kontak:'Bpk. Bambang', telp:'+62 21-5554-567', email:'purchasing@transjaya.co.id', kota:'Jakarta', total_trx:39, total_nilai:198000000, terakhir:'2026-12-22', nps:6, status:'pasif' },
    { id:'C009', nama:'Bpk. Hendra', segmen:'retail', kontak:'Hendra Wijaya', telp:'+62 816-5555-6666', email:'hendra@gmail.com', kota:'Jakarta', total_trx:8, total_nilai:12400000, terakhir:'2026-12-21', nps:8, status:'aktif' },
    { id:'C010', nama:'CV Sinar Abadi', segmen:'korporat', kontak:'Ibu Maya', telp:'+62 21-5555-678', email:'admin@sinarabadi.co.id', kota:'Bekasi', total_trx:22, total_nilai:86000000, terakhir:'2026-12-26', nps:7, status:'aktif' },
    { id:'C011', nama:'Bpk. Agus', segmen:'retail', kontak:'Agus Salim', telp:'+62 817-6666-7777', email:'agus@gmail.com', kota:'Depok', total_trx:2, total_nilai:1450000, terakhir:'2026-11-15', nps:5, status:'pasif' },
    { id:'C012', nama:'PT Fleet Pro', segmen:'korporat', kontak:'Ibu Linda', telp:'+62 21-5556-789', email:'linda@fleetpro.co.id', kota:'Jakarta', total_trx:17, total_nilai:94000000, terakhir:'2026-12-20', nps:9, status:'aktif' },
  ];
  const SEGMEN_META = { korporat:{label:'KORPORAT',c:'#38bdf8',bg:'#082f49'}, retail:{label:'RETAIL',c:'#fbbf24',bg:'#422006'} };

  const CRM_PIPELINE = [
    { nama:'PT Garuda Fleet', segmen:'korporat', tahap:'prospek', nilai:85000000, prob:20, kontak:'Bpk. Andi', tgl:'2026-12-10' },
    { nama:'CV Mitra Usaha', segmen:'korporat', tahap:'negosiasi', nilai:42000000, prob:60, kontak:'Ibu Sari', tgl:'2026-12-15' },
    { nama:'Bpk. Fajar', segmen:'retail', tahap:'penawaran', nilai:3500000, prob:40, kontak:'Fajar', tgl:'2026-12-18' },
    { nama:'PT Kargo Indonesia', segmen:'korporat', tahap:'prospek', nilai:120000000, prob:15, kontak:'Bpk. Doni', tgl:'2026-12-20' },
    { nama:'Ibu Ratna', segmen:'retail', tahap:'menang', nilai:2800000, prob:100, kontak:'Ratna', tgl:'2026-12-22' },
    { nama:'CV Berkah Motor', segmen:'korporat', tahap:'negosiasi', nilai:28000000, prob:70, kontak:'Bpk. Yudi', tgl:'2026-12-24' },
  ];
  const TAHAP_META = { prospek:{label:'PROSPEK',c:'#64748b',bg:'#1e293b',order:1}, penawaran:{label:'PENAWARAN',c:'#38bdf8',bg:'#082f49',order:2}, negosiasi:{label:'NEGOSIASI',c:'#f59e0b',bg:'#422006',order:3}, menang:{label:'MENANG',c:'#22c55e',bg:'#052e16',order:4}, kalah:{label:'KALAH',c:'#ef4444',bg:'#450a0a',order:5} };

  const CRM_COMMS = [
    { tgl:'2026-12-27 10:30', cust:'PT Astra Niaga', kanal:'telepon', arah:'masuk', ringkas:'Konfirmasi jadwal service 5 unit Hino minggu depan', oleh:'Rahmat Widodo' },
    { tgl:'2026-12-27 14:15', cust:'Bpk. H. Ahmad', kanal:'whatsapp', arah:'keluar', ringkas:'Kirim estimasi biaya service Alphard + foto kondisi', oleh:'Rahmat Widodo' },
    { tgl:'2026-12-26 09:00', cust:'PT Logistik Nusantara', kanal:'email', arah:'masuk', ringkas:'PO baru untuk 10 unit bus — minta penawaran', oleh:'Rahmat Widodo' },
    { tgl:'2026-12-25 16:45', cust:'Ibu Siti', kanal:'whatsapp', arah:'masuk', ringkas:'Terima kasih, motor sudah enak', oleh:'Rahmat Widodo' },
    { tgl:'2026-12-24 11:20', cust:'CV Maju Jaya', kanal:'telepon', arah:'keluar', ringkas:'Follow up invoice jatuh tempo 30 Des', oleh:'Rahmat Widodo' },
    { tgl:'2026-12-23 13:10', cust:'PT Trans Jaya', kanal:'email', arah:'keluar', ringkas:'Kirim invoice WO-2026-0419 + garansi 6 bulan', oleh:'Rahmat Widodo' },
  ];

  const CRM_SATISFACTION = [
    { cust:'PT Astra Niaga', csat:4.8, nps:9, resp:12, komentar:'Pelayanan cepat, teknisi kompeten' },
    { cust:'Bpk. H. Ahmad', csat:4.5, nps:8, resp:3, komentar:'Harga transparan, hasil memuaskan' },
    { cust:'CV Maju Jaya', csat:4.2, nps:7, resp:8, komentar:'OK, tapi antrean agak lama' },
    { cust:'Ibu Siti', csat:5.0, nps:10, resp:2, komentar:'Sangat puas, ramah!' },
    { cust:'PT Logistik Nusantara', csat:4.6, nps:8, resp:15, komentar:'Fleet management bagus' },
    { cust:'PT Trans Jaya', csat:3.5, nps:6, resp:10, komentar:'Ada keterlambatan, tapi ok' },
    { cust:'CV Sinar Abadi', csat:4.3, nps:7, resp:6, komentar:'Servis ambulance profesional' },
    { cust:'PT Fleet Pro', csat:4.7, nps:9, resp:5, komentar:'Sangat recommended untuk fleet' },
  ];

  // ══════════════ HRD & PAYROLL DATA ══════════════
  const EMPLOYEES = [
    { id:'E001', nama:'Rahmat Widodo', jabatan:'Admin / Operasional', dept:'Operasional', tgl_masuk:'2021-03-15', gaji:5500000, tunjangan:1200000, status:'tetap', telp:'+62 812-0001-0001', pendidikan:'S1 Manajemen' },
    { id:'E002', nama:'Akbar Fauzi', jabatan:'Mekanik Senior', dept:'Produksi', tgl_masuk:'2020-07-01', gaji:6000000, tunjangan:1500000, status:'tetap', telp:'+62 812-0002-0002', pendidikan:'SMK Otomotif' },
    { id:'E003', nama:'Budi Santoso', jabatan:'Mekanik Elektrik', dept:'Produksi', tgl_masuk:'2021-01-10', gaji:5500000, tunjangan:1200000, status:'tetap', telp:'+62 812-0003-0003', pendidikan:'D3 Teknik Listrik' },
    { id:'E004', nama:'Chandra Wijaya', jabatan:'Mekanik Bensin', dept:'Produksi', tgl_masuk:'2022-04-20', gaji:5000000, tunjangan:1000000, status:'tetap', telp:'+62 812-0004-0004', pendidikan:'SMK Otomotif' },
    { id:'E005', nama:'Dedi Prasetyo', jabatan:'Mekanik Diesel', dept:'Produksi', tgl_masuk:'2019-11-05', gaji:6500000, tunjangan:1800000, status:'tetap', telp:'+62 812-0005-0005', pendidikan:'D3 Teknik Mesin' },
    { id:'E006', nama:'Sari Puspita', jabatan:'Staf Admin', dept:'Keuangan', tgl_masuk:'2022-08-01', gaji:4000000, tunjangan:800000, status:'tetap', telp:'+62 813-0006-0006', pendidikan:'D3 Akuntansi' },
    { id:'E007', nama:'Rudi Hartono', jabatan:'Sales', dept:'Marketing', tgl_masuk:'2023-02-15', gaji:3500000, tunjangan:2000000, status:'tetap', telp:'+62 814-0007-0007', pendidikan:'S1 Marketing' },
    { id:'E008', nama:'Dewi Lestari', jabatan:'Customer Service', dept:'Marketing', tgl_masuk:'2023-06-01', gaji:3500000, tunjangan:700000, status:'tetap', telp:'+62 815-0008-0008', pendidikan:'D3 Komunikasi' },
    { id:'E009', nama:'Joko Susilo', jabatan:'Mekanik Junior', dept:'Produksi', tgl_masuk:'2024-01-10', gaji:3800000, tunjangan:600000, status:'kontrak', telp:'+62 816-0009-0009', pendidikan:'SMK Otomotif' },
    { id:'E010', nama:'Maya Sari', jabatan:'Staf Inventory', dept:'Operasional', tgl_masuk:'2022-10-15', gaji:4000000, tunjangan:800000, status:'tetap', telp:'+62 817-0010-0010', pendidikan:'D3 Logistik' },
  ];
  const EMP_STATUS = { tetap:{label:'TETAP',c:'#22c55e',bg:'#052e16'}, kontrak:{label:'KONTRAK',c:'#f59e0b',bg:'#422006'}, magang:{label:'MAGANG',c:'#38bdf8',bg:'#082f49'} };
  const DEPT_META = { 'Operasional':{c:'#38bdf8'}, 'Produksi':{c:'#f59e0b'}, 'Keuangan':{c:'#22c55e'}, 'Marketing':{c:'#a78bfa'} };

  const ATTENDANCE = [
    { tgl:'2026-12-28', emp:'E001', masuk:'07:55', keluar:null, status:'hadir' },
    { tgl:'2026-12-28', emp:'E002', masuk:'07:48', keluar:null, status:'hadir' },
    { tgl:'2026-12-28', emp:'E003', masuk:'08:02', keluar:null, status:'hadir' },
    { tgl:'2026-12-28', emp:'E004', masuk:'07:50', keluar:null, status:'hadir' },
    { tgl:'2026-12-28', emp:'E005', masuk:'07:45', keluar:null, status:'hadir' },
    { tgl:'2026-12-28', emp:'E006', masuk:'08:05', keluar:null, status:'terlambat' },
    { tgl:'2026-12-28', emp:'E007', masuk:'08:15', keluar:null, status:'terlambat' },
    { tgl:'2026-12-28', emp:'E008', masuk:'07:58', keluar:null, status:'hadir' },
    { tgl:'2026-12-28', emp:'E009', masuk:'08:10', keluar:null, status:'terlambat' },
    { tgl:'2026-12-28', emp:'E010', masuk:'07:52', keluar:null, status:'hadir' },
    { tgl:'2026-12-27', emp:'E001', masuk:'07:50', keluar:'17:05', status:'hadir' },
    { tgl:'2026-12-27', emp:'E002', masuk:'07:55', keluar:'17:10', status:'hadir' },
    { tgl:'2026-12-27', emp:'E005', masuk:'08:00', keluar:'18:30', status:'lembur' },
    { tgl:'2026-12-26', emp:'E003', masuk:'07:48', keluar:'17:00', status:'hadir' },
    { tgl:'2026-12-26', emp:'E007', masuk:'-', keluar:'-', status:'cuti' },
  ];
  const ATT_STATUS = { hadir:{label:'HADIR',c:'#22c55e',bg:'#052e16'}, terlambat:{label:'TERLAMBAT',c:'#f59e0b',bg:'#422006'}, lembur:{label:'LEMBUR',c:'#38bdf8',bg:'#082f49'}, cuti:{label:'CUTI',c:'#a78bfa',bg:'#2e1065'}, sakit:{label:'SAKIT',c:'#ef4444',bg:'#450a0a'}, alpha:{label:'ALPHA',c:'#64748b',bg:'#1e293b'} };

  const LEAVES = [
    { emp:'E007', jenis:'cuti tahunan', tgl_mulai:'2026-12-26', tgl_selesai:'2026-12-27', hari:2, alasan:'Keluarga', status:'disetujui' },
    { emp:'E009', jenis:'sakit', tgl_mulai:'2026-12-20', tgl_selesai:'2026-12-22', hari:3, alasan:'Demam', status:'disetujui' },
    { emp:'E004', jenis:'cuti tahunan', tgl_mulai:'2027-01-05', tgl_selesai:'2027-01-07', hari:3, alasan:'Liburan', status:'pending' },
    { emp:'E008', jenis:'cuti melahirkan', tgl_mulai:'2027-02-01', tgl_selesai:'2027-05-01', hari:90, alasan:'Melahirkan', status:'disetujui' },
  ];
  const LEAVE_STATUS = { disetujui:{label:'DISETUJUI',c:'#22c55e',bg:'#052e16'}, pending:{label:'PENDING',c:'#fbbf24',bg:'#422006'}, ditolak:{label:'DITOLAK',c:'#ef4444',bg:'#450a0a'} };

  const PAYROLL = [
    { emp:'E001', bulan:'2026-12', gaji_pokok:5500000, tunjangan:1200000, lembur:0, bonus:500000, potongan_bpjs:440000, potongan_pph:125000, total_terima:6635000 },
    { emp:'E002', bulan:'2026-12', gaji_pokok:6000000, tunjangan:1500000, lembur:750000, bonus:1000000, potongan_bpjs:480000, potongan_pph:175000, total_terima:8595000 },
    { emp:'E003', bulan:'2026-12', gaji_pokok:5500000, tunjangan:1200000, lembur:500000, bonus:500000, potongan_bpjs:440000, potongan_pph:125000, total_terima:7135000 },
    { emp:'E004', bulan:'2026-12', gaji_pokok:5000000, tunjangan:1000000, lembur:300000, bonus:250000, potongan_bpjs:400000, potongan_pph:75000, total_terima:6075000 },
    { emp:'E005', bulan:'2026-12', gaji_pokok:6500000, tunjangan:1800000, lembur:1200000, bonus:1500000, potongan_bpjs:520000, potongan_pph:225000, total_terima:10255000 },
    { emp:'E006', bulan:'2026-12', gaji_pokok:4000000, tunjangan:800000, lembur:0, bonus:200000, potongan_bpjs:320000, potongan_pph:0, total_terima:4680000 },
    { emp:'E007', bulan:'2026-12', gaji_pokok:3500000, tunjangan:2000000, lembur:0, bonus:1500000, potongan_bpjs:280000, potongan_pph:0, total_terima:6720000 },
    { emp:'E008', bulan:'2026-12', gaji_pokok:3500000, tunjangan:700000, lembur:0, bonus:150000, potongan_bpjs:280000, potongan_pph:0, total_terima:4070000 },
    { emp:'E009', bulan:'2026-12', gaji_pokok:3800000, tunjangan:600000, lembur:200000, bonus:0, potongan_bpjs:304000, potongan_pph:0, total_terima:4296000 },
    { emp:'E010', bulan:'2026-12', gaji_pokok:4000000, tunjangan:800000, lembur:150000, bonus:200000, potongan_bpjs:320000, potongan_pph:0, total_terima:4830000 },
  ];

  const RECRUITMENT = [
    { posisi:'Mekanik Junior', dept:'Produksi', pelamar:12, shortlist:4, interview:2, offer:1, status:'open', gaji:'3.5–4.5jt' },
    { posisi:'Staf Admin', dept:'Operasional', pelamar:8, shortlist:3, interview:1, offer:0, status:'open', gaji:'3.5–4.5jt' },
    { posisi:'Sales Executive', dept:'Marketing', pelamar:15, shortlist:5, interview:3, offer:1, status:'closed', gaji:'3jt + komisi' },
    { posisi:'Mekanik EV', dept:'Produksi', pelamar:6, shortlist:2, interview:1, offer:0, status:'open', gaji:'5–7jt' },
  ];
  const REC_STATUS = { open:{label:'OPEN',c:'#22c55e',bg:'#052e16'}, closed:{label:'CLOSED',c:'#64748b',bg:'#1e293b'}, onhold:{label:'ON HOLD',c:'#f59e0b',bg:'#422006'} };

  const KPI_EMP = [
    { emp:'E002', nama:'Akbar Fauzi', produktivitas:92, kualitas:88, kehadiran:98, kepuasan:95, skor:93.3 },
    { emp:'E005', nama:'Dedi Prasetyo', produktivitas:95, kualitas:90, kehadiran:96, kepuasan:92, skor:93.3 },
    { emp:'E003', nama:'Budi Santoso', produktivitas:88, kualitas:94, kehadiran:97, kepuasan:90, skor:92.3 },
    { emp:'E004', nama:'Chandra Wijaya', produktivitas:85, kualitas:86, kehadiran:95, kepuasan:88, skor:88.5 },
    { emp:'E001', nama:'Rahmat Widodo', produktivitas:90, kualitas:92, kehadiran:99, kepuasan:94, skor:93.8 },
    { emp:'E009', nama:'Joko Susilo', produktivitas:72, kualitas:75, kehadiran:85, kepuasan:80, skor:78.0 },
  ];

  // ══════════════ ACCOUNTING DATA ══════════════
  const COA = [
    { kode:'1-1001', nama:'Kas', tipe:'aset', saldo:45000000 },
    { kode:'1-1002', nama:'Bank BCA', tipe:'aset', saldo:285000000 },
    { kode:'1-1003', nama:'Bank Mandiri', tipe:'aset', saldo:120000000 },
    { kode:'1-1100', nama:'Piutang Usaha', tipe:'aset', saldo:85000000 },
    { kode:'1-1200', nama:'Persediaan Sparepart', tipe:'aset', saldo:175000000 },
    { kode:'1-1300', nama:'Peralatan Bengkel', tipe:'aset', saldo:95000000 },
    { kode:'1-1400', nama:'Akumulasi Penyusutan', tipe:'aset', saldo:-28000000 },
    { kode:'2-2001', nama:'Utang Usaha', tipe:'kewajiban', saldo:62000000 },
    { kode:'2-2002', nama:'Utang Gaji', tipe:'kewajiban', saldo:48000000 },
    { kode:'2-2003', nama:'Utang Pajak', tipe:'kewajiban', saldo:15000000 },
    { kode:'3-3001', nama:'Modal Pemilik', tipe:'ekuitas', saldo:400000000 },
    { kode:'3-3002', nama:'Laba Ditahan', tipe:'ekuitas', saldo:185000000 },
    { kode:'4-4001', nama:'Pendapatan Jasa', tipe:'pendapatan', saldo:520000000 },
    { kode:'4-4002', nama:'Pendapatan Sparepart', tipe:'pendapatan', saldo:185000000 },
    { kode:'4-4003', nama:'Pendapatan Lain', tipe:'pendapatan', saldo:12000000 },
    { kode:'5-5001', nama:'Beban Gaji', tipe:'beban', saldo:168000000 },
    { kode:'5-5002', nama:'Beban Sparepart', tipe:'beban', saldo:145000000 },
    { kode:'5-5003', nama:'Beban Listrik & Air', tipe:'beban', saldo:18000000 },
    { kode:'5-5004', nama:'Beban Sewa', tipe:'beban', saldo:36000000 },
    { kode:'5-5005', nama:'Beban Penyusutan', tipe:'beban', saldo:14000000 },
    { kode:'5-5006', nama:'Beban Lain-lain', tipe:'beban', saldo:22000000 },
  ];
  const COA_TIPE = { aset:{label:'ASET',c:'#38bdf8'}, kewajiban:{label:'KEWAJIBAN',c:'#f59e0b'}, ekuitas:{label:'EKUITAS',c:'#a78bfa'}, pendapatan:{label:'PENDAPATAN',c:'#22c55e'}, beban:{label:'BEBAN',c:'#ef4444'} };

  const JOURNALS = [
    { id:'JV-2026-1201', tgl:'2026-12-01', ket:'Terima jasa WO-2026-0419 PT Trans Jaya', debit:[{kode:'1-1002',nilai:3100000}], kredit:[{kode:'4-4001',nilai:3100000}], total:3100000 },
    { id:'JV-2026-1202', tgl:'2026-12-02', ket:'Beli sparepart dari PT Sumber Otomotif', debit:[{kode:'1-1200',nilai:8500000}], kredit:[{kode:'2-2001',nilai:8500000}], total:8500000 },
    { id:'JV-2026-1203', tgl:'2026-12-05', ket:'Terima jasa WO-2026-0420 Bpk. Hendra', debit:[{kode:'1-1002',nilai:1180000}], kredit:[{kode:'4-4001',nilai:1180000}], total:1180000 },
    { id:'JV-2026-1204', tgl:'2026-12-08', ket:'Bayar gaji November', debit:[{kode:'5-5001',nilai:62000000}], kredit:[{kode:'1-1002',nilai:62000000}], total:62000000 },
    { id:'JV-2026-1205', tgl:'2026-12-10', ket:'Bayar sewa bengkel Desember', debit:[{kode:'5-5004',nilai:12000000}], kredit:[{kode:'1-1002',nilai:12000000}], total:12000000 },
    { id:'JV-2026-1206', tgl:'2026-12-12', ket:'Penjualan sparepart tunai', debit:[{kode:'1-1001',nilai:2500000}], kredit:[{kode:'4-4002',nilai:2500000}], total:2500000 },
    { id:'JV-2026-1207', tgl:'2026-12-15', ket:'Terima jasa WO-2026-0414 CV Maju Jaya', debit:[{kode:'1-1002',nilai:1100000}], kredit:[{kode:'4-4001',nilai:1100000}], total:1100000 },
    { id:'JV-2026-1208', tgl:'2026-12-18', ket:'Bayar listrik & air', debit:[{kode:'5-5003',nilai:4500000}], kredit:[{kode:'1-1002',nilai:4500000}], total:4500000 },
    { id:'JV-2026-1209', tgl:'2026-12-20', ket:'Terima jasa WO-2026-0415 Ibu Siti', debit:[{kode:'1-1001',nilai:175000}], kredit:[{kode:'4-4001',nilai:175000}], total:175000 },
    { id:'JV-2026-1210', tgl:'2026-12-22', ket:'Beli oli & filter dari CV Sumber', debit:[{kode:'1-1200',nilai:3200000}], kredit:[{kode:'1-1002',nilai:3200000}], total:3200000 },
    { id:'JV-2026-1211', tgl:'2026-12-23', ket:'Beban penyusutan peralatan', debit:[{kode:'5-5005',nilai:4200000}], kredit:[{kode:'1-1400',nilai:4200000}], total:4200000 },
    { id:'JV-2026-1212', tgl:'2026-12-24', ket:'Terima jasa WO-2026-0414 CV Maju Jaya (pelunasan)', debit:[{kode:'1-1100',nilai:1100000}], kredit:[{kode:'1-1002',nilai:1100000}], total:1100000 },
    { id:'JV-2026-1213', tgl:'2026-12-25', ket:'Terima DP PT Logistik Nusantara', debit:[{kode:'1-1002',nilai:50000000}], kredit:[{kode:'2-2001',nilai:50000000}], total:50000000 },
    { id:'JV-2026-1214', tgl:'2026-12-26', ket:'Terima jasa WO-2026-0412 PT Astra Niaga (DP)', debit:[{kode:'1-1100',nilai:2000000}], kredit:[{kode:'4-4001',nilai:2000000}], total:2000000 },
    { id:'JV-2026-1215', tgl:'2026-12-27', ket:'Beban lain-lain (ATK, konsumsi)', debit:[{kode:'5-5006',nilai:1800000}], kredit:[{kode:'1-1001',nilai:1800000}], total:1800000 },
  ];

  const AR = [
    { cust:'PT Astra Niaga', invoice:'INV-2026-088', tgl:'2026-12-20', jatuh:'2027-01-19', nilai:18500000, dibayar:0, sisa:18500000, status:'belum' },
    { cust:'PT Logistik Nusantara', invoice:'INV-2026-089', tgl:'2026-12-22', jatuh:'2027-01-21', nilai:32000000, dibayar:0, sisa:32000000, status:'belum' },
    { cust:'CV Maju Jaya', invoice:'INV-2026-090', tgl:'2026-12-18', jatuh:'2027-01-17', nilai:8500000, dibayar:4000000, sisa:4500000, status:'sebagian' },
    { cust:'PT Trans Jaya', invoice:'INV-2026-085', tgl:'2026-12-10', jatuh:'2027-01-09', nilai:3100000, dibayar:3100000, sisa:0, status:'lunas' },
    { cust:'PT Fleet Pro', invoice:'INV-2026-091', tgl:'2026-12-24', jatuh:'2027-01-23', nilai:12500000, dibayar:0, sisa:12500000, status:'belum' },
    { cust:'CV Sinar Abadi', invoice:'INV-2026-092', tgl:'2026-12-26', jatuh:'2027-01-25', nilai:6800000, dibayar:0, sisa:6800000, status:'belum' },
  ];
  const AR_STATUS = { belum:{label:'BELUM BAYAR',c:'#ef4444',bg:'#450a0a'}, sebagian:{label:'SEBAGIAN',c:'#f59e0b',bg:'#422006'}, lunas:{label:'LUNAS',c:'#22c55e',bg:'#052e16'}, jatuh_tempo:{label:'JATUH TEMPO',c:'#ef4444',bg:'#450a0a'} };

  const AP = [
    { vendor:'PT Sumber Otomotif', invoice:'PO-2026-145', tgl:'2026-12-02', jatuh:'2027-01-01', nilai:8500000, dibayar:0, sisa:8500000, status:'belum' },
    { vendor:'CV Sumber Jaya', invoice:'PO-2026-146', tgl:'2026-12-10', jatuh:'2027-01-09', nilai:3200000, dibayar:3200000, sisa:0, status:'lunas' },
    { vendor:'PT Oli Nusantara', invoice:'PO-2026-147', tgl:'2026-12-15', jatuh:'2027-01-14', nilai:5600000, dibayar:0, sisa:5600000, status:'belum' },
    { vendor:'PT Aki Global', invoice:'PO-2026-148', tgl:'2026-12-18', jatuh:'2027-01-17', nilai:4200000, dibayar:2000000, sisa:2200000, status:'sebagian' },
    { vendor:'CV Kabel Indah', invoice:'PO-2026-149', tgl:'2026-12-20', jatuh:'2027-01-19', nilai:1800000, dibayar:0, sisa:1800000, status:'belum' },
  ];

  const TAXES = [
    { jenis:'PPN Keluaran', periode:'2026-12', dasar:717000000, tarif:11, jumlah:78870000, status:'belum bayar' },
    { jenis:'PPN Masukan', periode:'2026-12', dasar:18500000, tarif:11, jumlah:2035000, status:'belum bayar' },
    { jenis:'PPh Pasal 21', periode:'2026-12', dasar:168000000, tarif:0, jumlah:1050000, status:'belum bayar' },
    { jenis:'PPh Pasal 23', periode:'2026-12', dasar:45000000, tarif:2, jumlah:900000, status:'belum bayar' },
  ];

  // ══════════════ INVENTORY DATA ══════════════
  const INVENTORY = [
    { kode:'SP-001', nama:'Oli Mesin Castrol 5W-40 4L', kategori:'oli', satuan:'dus', stok:45, min:20, max:100, harga_beli:185000, harga_jual:240000, lokasi:'Rak A1', supplier:'PT Oli Nusantara' },
    { kode:'SP-002', nama:'Filter Oli Toyota', kategori:'filter', satuan:'pcs', stok:12, min:15, max:60, harga_beli:35000, harga_jual:55000, lokasi:'Rak A2', supplier:'PT Sumber Otomotif' },
    { kode:'SP-003', nama:'Busi NGK Iridium', kategori:'busi', satuan:'pcs', stok:80, min:30, max:150, harga_beli:45000, harga_jual:70000, lokasi:'Rak A3', supplier:'PT Sumber Otomotif' },
    { kode:'SP-004', nama:'Kampas Rem Depan Honda', kategori:'kampas rem', satuan:'set', stok:8, min:10, max:40, harga_beli:125000, harga_jual:185000, lokasi:'Rak B1', supplier:'PT Sumber Otomotif' },
    { kode:'SP-005', nama:'Aki GS Astra 12V 45Ah', kategori:'aki', satuan:'pcs', stok:15, min:8, max:30, harga_beli:520000, harga_jual:680000, lokasi:'Rak C1', supplier:'PT Aki Global' },
    { kode:'SP-006', nama:'Aki GS Astra 12V 70Ah', kategori:'aki', satuan:'pcs', stok:6, min:8, max:25, harga_beli:780000, harga_jual:980000, lokasi:'Rak C1', supplier:'PT Aki Global' },
    { kode:'SP-007', nama:'Timing Belt Toyota Kijang', kategori:'timing belt', satuan:'set', stok:5, min:6, max:20, harga_beli:285000, harga_jual:395000, lokasi:'Rak B2', supplier:'PT Sumber Otomotif' },
    { kode:'SP-008', nama:'Water Pump Avanza', kategori:'water pump', satuan:'pcs', stok:7, min:5, max:20, harga_beli:245000, harga_jual:345000, lokasi:'Rak B2', supplier:'PT Sumber Otomotif' },
    { kode:'SP-009', nama:'Radiator Cap 1.1 Bar', kategori:'radiator', satuan:'pcs', stok:25, min:15, max:60, harga_beli:28000, harga_jual:45000, lokasi:'Rak B3', supplier:'CV Sumber Jaya' },
    { kode:'SP-010', nama:'Oli Transmisi CVT Toyota 4L', kategori:'oli', satuan:'dus', stok:18, min:10, max:40, harga_beli:220000, harga_jual:295000, lokasi:'Rak A1', supplier:'PT Oli Nusantara' },
    { kode:'SP-011', nama:'Kopling Set Hino 500', kategori:'kopling', satuan:'set', stok:3, min:4, max:12, harga_beli:1850000, harga_jual:2450000, lokasi:'Rak D1', supplier:'PT Sumber Otomotif' },
    { kode:'SP-012', nama:'Kabel Harness Universal 10m', kategori:'kelistrikan', satuan:'roll', stok:9, min:5, max:20, harga_beli:185000, harga_jual:275000, lokasi:'Rak E1', supplier:'CV Kabel Indah' },
    { kode:'SP-013', nama:'Relay 12V 40A', kategori:'kelistrikan', satuan:'pcs', stok:35, min:20, max:80, harga_beli:15000, harga_jual:28000, lokasi:'Rak E2', supplier:'CV Kabel Indah' },
    { kode:'SP-014', nama:'Sekring 30A (set 10)', kategori:'kelistrikan', satuan:'set', stok:42, min:20, max:100, harga_beli:8000, harga_jual:15000, lokasi:'Rak E2', supplier:'CV Kabel Indah' },
    { kode:'SP-015', nama:'Sensor Oksigen Universal', kategori:'sensor', satuan:'pcs', stok:4, min:6, max:20, harga_beli:385000, harga_jual:525000, lokasi:'Rak F1', supplier:'PT Sumber Otomotif' },
    { kode:'SP-016', nama:'Sensor CKP Toyota', kategori:'sensor', satuan:'pcs', stok:6, min:4, max:15, harga_beli:425000, harga_jual:575000, lokasi:'Rak F1', supplier:'PT Sumber Otomotif' },
    { kode:'SP-017', nama:'Baterai Hybrid HV Module (Prius)', kategori:'hybrid', satuan:'pcs', stok:2, min:2, max:6, harga_beli:8500000, harga_jual:12500000, lokasi:'Rak G1', supplier:'PT Hybrid Parts' },
    { kode:'SP-018', nama:'Inverter Ioniq 5', kategori:'ev', satuan:'pcs', stok:1, min:2, max:5, harga_beli:15000000, harga_jual:22000000, lokasi:'Rak G1', supplier:'PT Hybrid Parts' },
    { kode:'SP-019', nama:'Cairan Radiator Coolant 5L', kategori:'cairan', satuan:'dus', stok:28, min:15, max:60, harga_beli:65000, harga_jual:95000, lokasi:'Rak H1', supplier:'PT Oli Nusantara' },
    { kode:'SP-020', nama:'Power Steering Fluid 1L', kategori:'cairan', satuan:'dus', stok:20, min:10, max:40, harga_beli:45000, harga_jual:68000, lokasi:'Rak H1', supplier:'PT Oli Nusantara' },
  ];
  const INV_KATEGORI = { oli:{label:'OLI',c:'#f59e0b'}, filter:{label:'FILTER',c:'#38bdf8'}, busi:{label:'BUSI',c:'#a78bfa'}, 'kampas rem':{label:'KAMPAS REM',c:'#ef4444'}, aki:{label:'AKI',c:'#22c55e'}, 'timing belt':{label:'TIMING BELT',c:'#fb923c'}, 'water pump':{label:'WATER PUMP',c:'#0ea5e9'}, radiator:{label:'RADIATOR',c:'#06b6d4'}, kopling:{label:'KOUPLING',c:'#d97706'}, kelistrikan:{label:'KELISTRIKAN',c:'#eab308'}, sensor:{label:'SENSOR',c:'#8b5cf6'}, hybrid:{label:'HYBRID',c:'#10b981'}, ev:{label:'EV',c:'#14b8a6'}, cairan:{label:'CAIRAN',c:'#3b82f6'} };

  const SUPPLIERS = [
    { id:'SUP-01', nama:'PT Sumber Otomotif', kontak:'Bpk. Andreas', telp:'+62 21-5551-001', email:'sales@sumberotomotif.co.id', kategori:'sparepart umum', terms:'30 hari', rating:4.8 },
    { id:'SUP-02', nama:'PT Oli Nusantara', kontak:'Ibu Kartika', telp:'+62 21-5551-002', email:'order@olinusantara.co.id', kategori:'oli & cairan', terms:'14 hari', rating:4.6 },
    { id:'SUP-03', nama:'PT Aki Global', kontak:'Bpk. Surya', telp:'+62 21-5551-003', email:'sales@akiglobal.co.id', kategori:'aki', terms:'30 hari', rating:4.5 },
    { id:'SUP-04', nama:'CV Sumber Jaya', kontak:'Bpk. Joko', telp:'+62 21-5551-004', email:'cv@sumberjaya.co.id', kategori:'sparepart minor', terms:'cash', rating:4.2 },
    { id:'SUP-05', nama:'CV Kabel Indah', kontak:'Ibu Indah', telp:'+62 21-5551-005', email:'info@kabelindah.co.id', kategori:'kelistrikan', terms:'14 hari', rating:4.4 },
    { id:'SUP-06', nama:'PT Hybrid Parts', kontak:'Bpk. Reza', telp:'+62 21-5551-006', email:'sales@hybridparts.co.id', kategori:'hybrid & EV', terms:'30 hari', rating:4.9 },
  ];

  const PURCHASE_ORDERS = [
    { id:'PO-2026-0145', supplier:'PT Sumber Otomotif', tgl:'2026-12-02', items:8, total:8500000, status:'diterima', jatuh:'2027-01-01' },
    { id:'PO-2026-0146', supplier:'CV Sumber Jaya', tgl:'2026-12-10', items:3, total:3200000, status:'diterima', jatuh:'2027-01-09' },
    { id:'PO-2026-0147', supplier:'PT Oli Nusantara', tgl:'2026-12-15', items:5, total:5600000, status:'dikirim', jatuh:'2027-01-14' },
    { id:'PO-2026-0148', supplier:'PT Aki Global', tgl:'2026-12-18', items:4, total:4200000, status:'sebagian', jatuh:'2027-01-17' },
    { id:'PO-2026-0149', supplier:'CV Kabel Indah', tgl:'2026-12-20', items:2, total:1800000, status:'proses', jatuh:'2027-01-19' },
    { id:'PO-2026-0150', supplier:'PT Hybrid Parts', tgl:'2026-12-24', items:2, total:23500000, status:'proses', jatuh:'2027-01-23' },
  ];
  const PO_STATUS = { proses:{label:'PROSES',c:'#fbbf24',bg:'#422006'}, dikirim:{label:'DIKIRIM',c:'#38bdf8',bg:'#082f49'}, diterima:{label:'DITERIMA',c:'#22c55e',bg:'#052e16'}, sebagian:{label:'SEBAGIAN',c:'#f59e0b',bg:'#422006'}, batal:{label:'BATAL',c:'#ef4444',bg:'#450a0a'} };

  const STOCK_MOVES = [
    { tgl:'2026-12-28 08:15', kode:'SP-003', tipe:'keluar', qty:4, ref:'WO-2026-0413', oleh:'Maya Sari', ket:'Ganti busi Alphard' },
    { tgl:'2026-12-28 09:30', kode:'SP-001', tipe:'keluar', qty:2, ref:'WO-2026-0413', oleh:'Maya Sari', ket:'Oli mesin + filter' },
    { tgl:'2026-12-27 14:00', kode:'SP-004', tipe:'keluar', qty:2, ref:'WO-2026-0416', oleh:'Maya Sari', ket:'Kampas rem bus' },
    { tgl:'2026-12-27 10:00', kode:'SP-011', tipe:'keluar', qty:1, ref:'WO-2026-0412', oleh:'Maya Sari', ket:'Kopling Hino' },
    { tgl:'2026-12-26 16:30', kode:'SP-005', tipe:'masuk', qty:10, ref:'PO-2026-0148', oleh:'Maya Sari', ket:'Terima aki dari PT Aki Global' },
    { tgl:'2026-12-25 11:00', kode:'SP-012', tipe:'masuk', qty:5, ref:'PO-2026-0149', oleh:'Maya Sari', ket:'Terima kabel harness' },
    { tgl:'2026-12-24 13:00', kode:'SP-002', tipe:'keluar', qty:3, ref:'WO-2026-0417', oleh:'Maya Sari', ket:'Filter oli Avanza' },
    { tgl:'2026-12-23 09:00', kode:'SP-017', tipe:'masuk', qty:1, ref:'PO-2026-0150', oleh:'Maya Sari', ket:'Baterai hybrid Prius' },
  ];

  // ══════════════ MASTER DATA ══════════════
  const MASTER_VEHICLES = [
    { id:'MV-001', merk:'Toyota', model:'Avanza 1.5 G', tipe:'mobil-bensin', tahun:'2022', mesin:'1.5L 4-silinder bensin', transmisi:'Manual/Automatic', bbm:'Bensin', kapasitas:'7 seat' },
    { id:'MV-002', merk:'Toyota', model:'Innova 2.4 Diesel', tipe:'mobil-diesel', tahun:'2020', mesin:'2.4L 4-silinder diesel turbo', transmisi:'Manual/Automatic', bbm:'Diesel', kapasitas:'7 seat' },
    { id:'MV-003', merk:'Toyota', model:'Alphard 2.5 G', tipe:'alphard', tahun:'2023', mesin:'2.5L 4-silinder bensin', transmisi:'CVT', bbm:'Bensin', kapasitas:'7 seat' },
    { id:'MV-004', merk:'Toyota', model:'Alphard Hybrid AH30', tipe:'alphard-hybrid', tahun:'2023', mesin:'2.5L Hybrid + Motor Listrik', transmisi:'e-CVT', bbm:'Bensin + Listrik', kapasitas:'7 seat' },
    { id:'MV-005', merk:'Honda', model:'Civic 1.5 Turbo', tipe:'mobil-bensin', tahun:'2023', mesin:'1.5L 4-silinder turbo', transmisi:'CVT', bbm:'Bensin', kapasitas:'5 seat' },
    { id:'MV-006', merk:'Wuling', model:'Air EV', tipe:'mobil-listrik', tahun:'2023', mesin:'Motor Listrik 40kW', transmisi:'Single-speed', bbm:'Listrik', kapasitas:'4 seat' },
    { id:'MV-007', merk:'Hino', model:'500 FG', tipe:'truk-berat', tahun:'2020', mesin:'5.1L 4-silinder diesel turbo', transmisi:'Manual 6-speed', bbm:'Diesel', kapasitas:'8 ton' },
    { id:'MV-008', merk:'Mercedes-Benz', model:'OH 1626 Bus', tipe:'bus', tahun:'2019', mesin:'6.0L 6-silinder diesel turbo', transmisi:'Manual 6-speed', bbm:'Diesel', kapasitas:'59 seat' },
    { id:'MV-009', merk:'Toyota', model:'HiAce Ambulance', tipe:'ambulance', tahun:'2022', mesin:'2.8L 4-silinder diesel turbo', transmisi:'Automatic', bbm:'Diesel', kapasitas:'3 + pasien' },
    { id:'MV-010', merk:'Suzuki', model:'Carry Angkot', tipe:'angkot', tahun:'2020', mesin:'1.5L 4-silinder bensin', transmisi:'Manual 5-speed', bbm:'Bensin', kapasitas:'11 seat' },
  ];

  const MASTER_COMPONENTS = [
    { kode:'CMP-001', nama:'Alternator', sistem:'kelistrikan', fungsi:'Mengisi aki & suplai listrik', interval:'cek 20rb km', umur:'80–120rb km' },
    { kode:'CMP-002', nama:'Radiator', sistem:'pendingin', fungsi:'Pendingin mesin', interval:'cek 40rb km', umur:'100–150rb km' },
    { kode:'CMP-003', nama:'Turbocharger', sistem:'mesin', fungsi:'Boost tekanan udara', interval:'cek 60rb km', umur:'150–250rb km' },
    { kode:'CMP-004', nama:'Injektor', sistem:'bahan bakar', fungsi:'Suntik bahan bakar', interval:'servis 40rb km', umur:'100–200rb km' },
    { kode:'CMP-005', nama:'Katup EGR', sistem:'emisi', fungsi:'Reduksi emisi NOx', interval:'bersih 40rb km', umur:'80–150rb km' },
    { kode:'CMP-006', nama:'Kampas Rem', sistem:'pengereman', fungsi:'Gesekan rem', interval:'cek 20rb km', umur:'30–60rb km' },
    { kode:'CMP-007', nama:'Busi', sistem:'pengapian', fungsi:'Percikan api', interval:'ganti 20rb km', umur:'20–40rb km' },
    { kode:'CMP-008', nama:'Timing Belt', sistem:'mesin', fungsi:'Sinkronisasi katup', interval:'ganti 80rb km', umur:'80–120rb km' },
    { kode:'CMP-009', nama:'Water Pump', sistem:'pendingin', fungsi:'Sirkulasi coolant', interval:'ganti 80rb km', umur:'80–120rb km' },
    { kode:'CMP-010', nama:'Aki', sistem:'kelistrikan', fungsi:'Penyimpan daya', interval:'cek 20rb km', umur:'2–4 tahun' },
    { kode:'CMP-011', nama:'Sensor Oksigen', sistem:'sensor', fungsi:'Ukur rasio O2', interval:'cek 60rb km', umur:'80–150rb km' },
    { kode:'CMP-012', nama:'Sensor CKP', sistem:'sensor', fungsi:'Posisi crankshaft', interval:'cek 60rb km', umur:'100–200rb km' },
    { kode:'CMP-013', nama:'Baterai Hybrid HV', sistem:'hybrid', fungsi:'Penyimpan daya HV', interval:'cek 40rb km', umur:'8–15 tahun' },
    { kode:'CMP-014', nama:'Inverter EV', sistem:'ev', fungsi:'Konversi daya motor', interval:'cek 40rb km', umur:'10–20 tahun' },
    { kode:'CMP-015', nama:'Kopling', sistem:'transmisi', fungsi:'Pindah gigi', interval:'cek 40rb km', umur:'80–150rb km' },
  ];

  const MASTER_DTC = [
    { kode:'P0300', nama:'Misfire Random', sistem:'mesin', modul:'engine', severity:'tinggi' },
    { kode:'P0299', nama:'Turbo Underboost', sistem:'mesin', modul:'engine', severity:'sedang' },
    { kode:'P0401', nama:'EGR Insufficient Flow', sistem:'emisi', modul:'engine', severity:'sedang' },
    { kode:'P0087', nama:'Fuel Rail Pressure Low', sistem:'bahan bakar', modul:'engine', severity:'tinggi' },
    { kode:'P0118', nama:'ECT High — Overheat', sistem:'pendingin', modul:'engine', severity:'tinggi' },
    { kode:'P0562', nama:'System Voltage Low', sistem:'kelistrikan', modul:'electrical', severity:'tinggi' },
    { kode:'P0620', nama:'Alternator Control Malfunction', sistem:'kelistrikan', modul:'electrical', severity:'sedang' },
    { kode:'P0A7F', nama:'Hybrid Battery Pack Deterioration', sistem:'hybrid', modul:'hybrid', severity:'tinggi' },
    { kode:'P0A80', nama:'Replace Hybrid Battery Pack', sistem:'hybrid', modul:'hybrid', severity:'tinggi' },
    { kode:'B1215', nama:'Siren Circuit Malfunction', sistem:'kelistrikan', modul:'electrical', severity:'sedang' },
    { kode:'U0155', nama:'Lost Comm with Instrument Panel', sistem:'jaringan', modul:'electrical', severity:'sedang' },
    { kode:'C1201', nama:'ABS System Malfunction', sistem:'pengereman', modul:'abs', severity:'tinggi' },
  ];
  const SEVERITY = { tinggi:{label:'TINGGI',c:'#ef4444',bg:'#450a0a'}, sedang:{label:'SEDANG',c:'#f59e0b',bg:'#422006'}, rendah:{label:'RENDAH',c:'#22c55e',bg:'#052e16'} };

  const MASTER_SERVICES = [
    { kode:'J01', nama:'Service Ringan', durasi:'1 jam', harga:150000, includes:'Ganti oli + filter + cek 20 titik' },
    { kode:'J02', nama:'Service Sedang', durasi:'2 jam', harga:350000, includes:'Service ringan + tune up + busi' },
    { kode:'J03', nama:'Service Berat', durasi:'4 jam', harga:750000, includes:'Service sedang + cek transmisi + rem' },
    { kode:'J04', nama:'Overhaul Mesin', durasi:'2 hari', harga:4500000, includes:'Bongkar mesin + ganti ring + bearing' },
    { kode:'J05', nama:'Diagnosa ECU', durasi:'1 jam', harga:200000, includes:'Scan OBD-II + UDS + laporan DTC' },
    { kode:'J06', nama:'Reset ECU', durasi:'30 menit', harga:150000, includes:'Clear DTC + reset adaptasi' },
    { kode:'J07', nama:'Setting ECU', durasi:'45 menit', harga:250000, includes:'Ubah parameter via UDS 0x2E' },
    { kode:'J08', nama:'Servis Hybrid/EV', durasi:'3 jam', harga:850000, includes:'Cek HV battery + BMS + inverter' },
    { kode:'J09', nama:'Ganti Kampas Rem', durasi:'1.5 jam', harga:285000, includes:'Ganti kampas depan/belakang + cek minyak rem' },
    { kode:'J10', nama:'Ganti Timing Belt', durasi:'3 jam', harga:650000, includes:'Ganti timing belt + water pump + tensioner' },
  ];

  const MASTER_BRANCHES = [
    { kode:'CBG-01', nama:'BengkelFlow Pusat', alamat:'Jl. Raya Industri No. 10, Jakarta', telp:'+62 21-5550-1000', kapasitas:'6 bay', manajer:'Rahmat Widodo', status:'aktif' },
    { kode:'CBG-02', nama:'BengkelFlow Cabang Bekasi', alamat:'Jl. Ahmad Yani No. 45, Bekasi', telp:'+62 21-5550-2000', kapasitas:'4 bay', manajer:'Dedi Prasetyo', status:'aktif' },
    { kode:'CBG-03', nama:'BengkelFlow Cabang Tangerang', alamat:'Jl. Sudirman No. 88, Tangerang', telp:'+62 21-5550-3000', kapasitas:'3 bay', manajer:'Akbar Fauzi', status:'aktif' },
  ];

  const MASTER_TAX = [
    { kode:'PPN', nama:'PPN', tarif:11, dasar:'Penyerahan barang/jasa', status:'aktif' },
    { kode:'PPh21', nama:'PPh Pasal 21', tarif:'0–30%', dasar:'Penghasilan karyawan', status:'aktif' },
    { kode:'PPh23', nama:'PPh Pasal 23', tarif:2, dasar:'Jasa & royalti', status:'aktif' },
    { kode:'PPh4(2)', nama:'PPh Pasal 4 Ayat 2', tarif:0.5, dasar:'Omzet UMKM', status:'aktif' },
  ];

  // ══════════════ HELPERS ══════════════
  function badge(label, meta){ return `<span class="badge" style="color:${meta.c};background:${meta.bg};border-color:${meta.c}">${meta.label||label}</span>`; }
  function kpiCard(ico,label,value,sub,cls){ return `<div class="kpi ${cls||''}"><div class="kpi-ico">${ico}</div><div class="kpi-label">${label}</div><div class="kpi-value">${value}</div><div class="kpi-sub">${sub||''}</div></div>`; }
  function barRow(label, val, max, cls, valLabel){ const w=max?Math.round(val/max*100):0; return `<div class="bar-row"><div class="bar-label">${label}</div><div class="bar-track"><div class="bar-fill ${cls||''}" style="width:${w}%"></div></div><div class="bar-val">${valLabel||val}</div></div>`; }
  function empty(msg,ico){ return `<div class="empty"><div class="ico">${ico||'📭'}</div>${msg||'Belum ada data.'}</div>`; }
  function empName(id){ const e=EMPLOYEES.find(x=>x.id===id); return e?e.nama:id; }
  function custName(id){ const c=CUSTOMERS.find(x=>x.id===id); return c?c.nama:id; }

  // ══════════════ RENDER: ERP ══════════════
  let erpTab='wo';
  function renderERP(){
    const el=$('ent-erp'); if(!el) return;
    const tabs=[['wo','Work Order'],['jadwal','Penjadwalan'],['costing','Job Costing']];
    let html=`<div class="ent-tabs">${tabs.map(t=>`<button class="ent-tab ${erpTab===t[0]?'active':''}" data-erptab="${t[0]}">${t[1]}</button>`).join('')}</div>`;
    if(erpTab==='wo'){
      const totalWO=WORK_ORDERS.length, proses=WORK_ORDERS.filter(w=>w.status==='proses').length, selesai=WORK_ORDERS.filter(w=>w.status==='selesai').length, antri=WORK_ORDERS.filter(w=>w.status==='antri').length;
      const nilProses=WORK_ORDERS.filter(w=>w.status==='proses').reduce((s,w)=>s+w.estimasi,0);
      html+=`<div class="kpi-grid">${kpiCard('📋','Total WO',totalWO,'bulan Desember','k-sky')}${kpiCard('⚙️','Proses',proses,`${rupiah(nilProses)} in-progress`,'k-amber')}${kpiCard('✅','Selesai',selesai,'bulan ini','k-green')}${kpiCard('⏳','Antri',antri,'menunggu slot','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📋</span> Daftar Work Order</div><button class="btn green sm" onclick="Enterprise.toast('Form WO baru (demo)')">➕ WO Baru</button></div><div class="table-wrap"><table class="data"><thead><tr><th>No. WO</th><th>Pelanggan</th><th>Kendaraan</th><th>Deskripsi</th><th>Mekanik</th><th>Prioritas</th><th>Status</th><th>Estimasi</th></tr></thead><tbody>`;
      WORK_ORDERS.forEach(w=>{ html+=`<tr class="tr-hover"><td><div class="td-strong">${w.id}</div><div class="td-sub">${fmt(w.tgl)}</div></td><td>${esc(w.cust)}</td><td><div class="td-strong" style="font-size:.8rem">${esc(w.vehicle)}</div><div class="td-sub">${esc(tipeLabel(w.tipe))}</div></td><td style="max-width:220px"><div class="td-sub" style="color:var(--text)">${esc(w.desc)}</div></td><td>${esc(w.mekanik)}</td><td>${badge('',PRIORITAS[w.prioritas])}</td><td>${badge('',WO_STATUS[w.status])}</td><td style="text-align:right;font-weight:700">${rupiah(w.estimasi)}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(erpTab==='jadwal'){
      html+=`<div class="kpi-grid">${kpiCard('🗓️','Bay Aktif',SCHEDULE.length,'dari 6 total','k-sky')}${kpiCard('👷','Mekanik Bertugas',new Set(SCHEDULE.map(s=>s.mekanik)).size,'hari ini','k-amber')}${kpiCard('⏰','Slot Terpakai',SCHEDULE.length+'/18','utilisasi 33%','k-green')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">🗓️</span> Jadwal Bay & Mekanik</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Bay</th><th>WO</th><th>Kendaraan</th><th>Mekanik</th><th>Slot Waktu</th><th>Hari</th></tr></thead><tbody>`;
      SCHEDULE.forEach(s=>{ html+=`<tr class="tr-hover"><td><div class="td-strong">${s.bay}</div></td><td>${s.wo}</td><td>${esc(s.kendaraan)}</td><td>${esc(s.mekanik)}</td><td><span class="badge" style="color:#38bdf8;background:#082f49;border-color:#0284c7">${s.slot}</span></td><td>${esc(s.hari)}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
      // Bay utilization grid
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">🏭</span> Utilisasi Bay (Mingguan)</div></div>`;
      const maxBay=8;
      ['Bay 1','Bay 2','Bay 3','Bay 4','Bay 5','Bay 6'].forEach(b=>{ const n=SCHEDULE.filter(s=>s.bay===b).length; html+=barRow(b,n,3,n>=2?'amber':n>=1?'green':'red',n+' WO'); });
      html+=`</div>`;
    } else if(erpTab==='costing'){
      const totalTagih=JOB_COSTING.reduce((s,j)=>s+j.tagih,0), totalBiaya=JOB_COSTING.reduce((s,j)=>s+j.total,0), totalMargin=JOB_COSTING.reduce((s,j)=>s+j.margin,0);
      html+=`<div class="kpi-grid">${kpiCard('💰','Total Tagih',juta(totalTagih),'dari WO selesai','k-green')}${kpiCard('📊','Total Biaya',juta(totalBiaya),'sparepart+upah+OH','k-red')}${kpiCard('📈','Margin',juta(totalMargin),`${totalTagih?Math.round(totalMargin/totalTagih*100):0}% margin`,'k-sky')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">🧮</span> Job Costing per WO</div></div><div class="table-wrap"><table class="data"><thead><tr><th>WO</th><th>Sparepart</th><th>Upah</th><th>Overhead</th><th>Total Biaya</th><th>Tagih</th><th>Margin</th></tr></thead><tbody>`;
      JOB_COSTING.forEach(j=>{ const mc=j.margin>=0?'#22c55e':'#ef4444'; html+=`<tr class="tr-hover"><td><div class="td-strong">${j.wo}</div></td><td>${rupiah(j.sparepart)}</td><td>${rupiah(j.upah)}</td><td>${rupiah(j.overhead)}</td><td style="font-weight:700">${rupiah(j.total)}</td><td style="font-weight:700;color:#38bdf8">${rupiah(j.tagih)}</td><td style="font-weight:800;color:${mc}">${rupiah(j.margin)}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    }
    el.innerHTML=html;
    el.querySelectorAll('[data-erptab]').forEach(b=>b.addEventListener('click',()=>{ erpTab=b.dataset.erptab; renderERP(); }));
  }

  // ══════════════ RENDER: CRM ══════════════
  let crmTab='cust';
  function renderCRM(){
    const el=$('ent-crm'); if(!el) return;
    const tabs=[['cust','Pelanggan'],['pipeline','Pipeline'],['comms','Komunikasi'],['csat','Kepuasan']];
    let html=`<div class="ent-tabs">${tabs.map(t=>`<button class="ent-tab ${crmTab===t[0]?'active':''}" data-crmtab="${t[0]}">${t[1]}</button>`).join('')}</div>`;
    if(crmTab==='cust'){
      const totalCust=CUSTOMERS.length, korp=CUSTOMERS.filter(c=>c.segmen==='korporat').length, retail=CUSTOMERS.filter(c=>c.segmen==='retail').length;
      const totalNilai=CUSTOMERS.reduce((s,c)=>s+c.total_nilai,0), avgNps=(CUSTOMERS.reduce((s,c)=>s+c.nps,0)/CUSTOMERS.length).toFixed(1);
      html+=`<div class="kpi-grid">${kpiCard('👥','Total Pelanggan',totalCust,`${korp} korporat · ${retail} retail`,'k-sky')}${kpiCard('💰','Total Nilai',juta(totalNilai),'lifetime value','k-green')}${kpiCard('⭐','Avg NPS',avgNps,'skala 0–10','k-amber')}${kpiCard('🔄','Repeat Rate','72%','pelanggan setia','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">👥</span> Database Pelanggan</div><div class="filters"><input type="search" id="crmSearch" placeholder="Cari nama/kota..."><select id="crmSegmen"><option value="all">Semua Segmen</option><option value="korporat">Korporat</option><option value="retail">Retail</option></select></div></div><div class="table-wrap"><table class="data"><thead><tr><th>ID</th><th>Nama</th><th>Segmen</th><th>Kontak</th><th>Kota</th><th>Trx</th><th>Total Nilai</th><th>NPS</th><th>Terakhir</th><th>Status</th></tr></thead><tbody id="crmTbody">`;
      html+=`</tbody></table></div></div>`;
    } else if(crmTab==='pipeline'){
      const totalPipe=CRM_PIPELINE.filter(p=>p.tahap!=='kalah'&&p.tahap!=='menang').reduce((s,p)=>s+p.nilai*p.prob/100,0);
      const totalDeal=CRM_PIPELINE.reduce((s,p)=>s+p.nilai,0);
      html+=`<div class="kpi-grid">${kpiCard('🎯','Pipeline Value',juta(totalDeal),'semua deal','k-sky')}${kpiCard('📊','Weighted',juta(totalPipe),'probabilitas tertimbang','k-amber')}${kpiCard('🏆','Menang',CRM_PIPELINE.filter(p=>p.tahap==='menang').length,'deal closed','k-green')}${kpiCard('⏳','Open',CRM_PIPELINE.filter(p=>!['menang','kalah'].includes(p.tahap)).length,'dalam negosiasi','k-purple')}</div>`;
      // Pipeline funnel
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">🔻</span> Sales Pipeline Funnel</div></div>`;
      ['prospek','penawaran','negosiasi','menang','kalah'].forEach(t=>{ const items=CRM_PIPELINE.filter(p=>p.tahap===t); const val=items.reduce((s,p)=>s+p.nilai,0); const meta=TAHAP_META[t]; html+=`<div class="bar-row"><div class="bar-label"><span style="color:${meta.c}">${meta.label}</span> <span style="color:var(--muted);font-size:.72rem">(${items.length})</span></div><div class="bar-track"><div class="bar-fill ${t==='menang'?'green':t==='kalah'?'red':t==='negosiasi'?'amber':''}" style="width:${totalDeal?Math.round(val/totalDeal*100):0}%"></div></div><div class="bar-val">${juta(val)}</div></div>`; });
      html+=`</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📋</span> Daftar Peluang</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Perusahaan</th><th>Segmen</th><th>Tahap</th><th>Nilai</th><th>Prob</th><th>Kontak</th><th>Tanggal</th></tr></thead><tbody>`;
      CRM_PIPELINE.forEach(p=>{ html+=`<tr class="tr-hover"><td><div class="td-strong">${esc(p.nama)}</div></td><td>${badge('',SEGMEN_META[p.segmen])}</td><td>${badge('',TAHAP_META[p.tahap])}</td><td style="font-weight:700">${rupiah(p.nilai)}</td><td><span class="badge" style="color:${TAHAP_META[p.tahap].c};background:${TAHAP_META[p.tahap].bg};border-color:${TAHAP_META[p.tahap].c}">${p.prob}%</span></td><td>${esc(p.kontak)}</td><td>${fmt(p.tgl)}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(crmTab==='comms'){
      html+=`<div class="kpi-grid">${kpiCard('💬','Total Interaksi',CRM_COMMS.length,'30 hari terakhir','k-sky')}${kpiCard('📞','Telepon',CRM_COMMS.filter(c=>c.kanal==='telepon').length,'masuk + keluar','k-amber')}${kpiCard('💬','WhatsApp',CRM_COMMS.filter(c=>c.kanal==='whatsapp').length,'chat','k-green')}${kpiCard('📧','Email',CRM_COMMS.filter(c=>c.kanal==='email').length,'korespondensi','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">💬</span> Log Komunikasi Pelanggan</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Waktu</th><th>Pelanggan</th><th>Kanal</th><th>Arah</th><th>Ringkasan</th><th>Oleh</th></tr></thead><tbody>`;
      CRM_COMMS.forEach(c=>{ const arah=c.arah==='masuk'?'📥':'📤'; const kIco=c.kanal==='telepon'?'📞':c.kanal==='whatsapp'?'💬':'📧'; html+=`<tr class="tr-hover"><td><div class="td-strong" style="font-size:.8rem">${c.tgl}</div></td><td>${esc(c.cust)}</td><td>${kIco} ${esc(c.kanal)}</td><td>${arah} ${esc(c.arah)}</td><td style="max-width:280px"><div class="td-sub" style="color:var(--text)">${esc(c.ringkas)}</div></td><td>${esc(c.oleh)}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(crmTab==='csat'){
      const avgCSAT=(CRM_SATISFACTION.reduce((s,c)=>s+c.csat,0)/CRM_SATISFACTION.length).toFixed(2);
      const avgNPS=(CRM_SATISFACTION.reduce((s,c)=>s+c.nps,0)/CRM_SATISFACTION.length).toFixed(1);
      const totalResp=CRM_SATISFACTION.reduce((s,c)=>s+c.resp,0);
      html+=`<div class="kpi-grid">${kpiCard('⭐','Avg CSAT',avgCSAT,'skala 1–5','k-amber')}${kpiCard('📊','Avg NPS',avgNPS,'skala 0–10','k-sky')}${kpiCard('📝','Total Respon',totalResp,'survei terkirim','k-green')}${kpiCard('😊','Promoter','68%','NPS 9–10','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">😊</span> Kepuasan Pelanggan</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Pelanggan</th><th>CSAT</th><th>NPS</th><th>Respon</th><th>Komentar</th></tr></thead><tbody>`;
      CRM_SATISFACTION.forEach(c=>{ const stars='★'.repeat(Math.round(c.csat))+'☆'.repeat(5-Math.round(c.csat)); const npsC=c.nps>=9?'#22c55e':c.nps>=7?'#f59e0b':'#ef4444'; html+=`<tr class="tr-hover"><td><div class="td-strong">${esc(c.cust)}</div></td><td><span style="color:#fbbf24;font-size:.9rem">${stars}</span> <span style="color:var(--muted);font-size:.76rem">${c.csat}</span></td><td><span style="color:${npsC};font-weight:800">${c.nps}</span></td><td>${c.resp}</td><td style="max-width:260px"><div class="td-sub" style="color:var(--text)">${esc(c.komentar)}</div></td></tr>`; });
      html+=`</tbody></table></div></div>`;
    }
    el.innerHTML=html;
    el.querySelectorAll('[data-crmtab]').forEach(b=>b.addEventListener('click',()=>{ crmTab=b.dataset.crmtab; renderCRM(); }));
    if(crmTab==='cust'){ renderCRMCust(); const s=$('crmSearch'), seg=$('crmSegmen'); if(s) s.addEventListener('input',renderCRMCust); if(seg) seg.addEventListener('change',renderCRMCust); }
  }
  function renderCRMCust(){
    const q=($('crmSearch')?.value||'').toLowerCase(), seg=$('crmSegmen')?.value||'all';
    const list=CUSTOMERS.filter(c=>{ const hay=`${c.nama} ${c.kontak} ${c.kota} ${c.email}`.toLowerCase(); return (!q||hay.includes(q))&&(seg==='all'||c.segmen===seg); });
    const tb=$('crmTbody'); if(!tb) return;
    tb.innerHTML=list.map(c=>`<tr class="tr-hover"><td><div class="td-strong">${c.id}</div></td><td><div class="td-strong">${esc(c.nama)}</div><div class="td-sub">${esc(c.kontak)}</div></td><td>${badge('',SEGMEN_META[c.segmen])}</td><td><div class="td-sub" style="color:var(--text)">${esc(c.telp)}</div><div class="td-sub">${esc(c.email)}</div></td><td>${esc(c.kota)}</td><td>${c.total_trx}</td><td style="font-weight:700">${rupiah(c.total_nilai)}</td><td><span style="color:${c.nps>=9?'#22c55e':c.nps>=7?'#f59e0b':'#ef4444'};font-weight:800">${c.nps}</span></td><td>${fmt(c.terakhir)}</td><td>${badge('',{label:c.status.toUpperCase(),c:c.status==='aktif'?'#22c55e':'#64748b',bg:c.status==='aktif'?'#052e16':'#1e293b'})}</td></tr>`).join('')||`<tr><td colspan="10">${empty('Tidak ada pelanggan yang cocok.','🔍')}</td></tr>`;
  }

  // ══════════════ RENDER: HRD & PAYROLL ══════════════
  let hrdTab='emp';
  function renderHRD(){
    const el=$('ent-hrd'); if(!el) return;
    const tabs=[['emp','Karyawan'],['absen','Absensi'],['cuti','Cuti'],['payroll','Payroll'],['recruit','Rekrutmen'],['kpi','KPI']];
    let html=`<div class="ent-tabs">${tabs.map(t=>`<button class="ent-tab ${hrdTab===t[0]?'active':''}" data-hrdtab="${t[0]}">${t[1]}</button>`).join('')}</div>`;
    if(hrdTab==='emp'){
      const totalEmp=EMPLOYEES.length, tetap=EMPLOYEES.filter(e=>e.status==='tetap').length, kontrak=EMPLOYEES.filter(e=>e.status==='kontrak').length;
      const totalGaji=EMPLOYEES.reduce((s,e)=>s+e.gaji+e.tunjangan,0);
      html+=`<div class="kpi-grid">${kpiCard('👷','Total Karyawan',totalEmp,`${tetap} tetap · ${kontrak} kontrak`,'k-sky')}${kpiCard('💰','Total Gaji+ Tunj',juta(totalGaji),'per bulan','k-green')}${kpiCard('🏢','Departemen',Object.keys(DEPT_META).length,'Operasional/Produksi/dll','k-amber')}${kpiCard('📈','Avg Masa Kerja','2.8 th','retensi baik','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">👷</span> Data Karyawan</div><button class="btn green sm" onclick="Enterprise.toast('Form karyawan baru (demo)')">➕ Karyawan</button></div><div class="table-wrap"><table class="data"><thead><tr><th>ID</th><th>Nama</th><th>Jabatan</th><th>Dept</th><th>Tgl Masuk</th><th>Gaji</th><th>Tunjangan</th><th>Pendidikan</th><th>Status</th></tr></thead><tbody>`;
      EMPLOYEES.forEach(e=>{ const dm=DEPT_META[e.dept]; html+=`<tr class="tr-hover"><td><div class="td-strong">${e.id}</div></td><td><div class="td-strong">${esc(e.nama)}</div><div class="td-sub">${esc(e.telp)}</div></td><td>${esc(e.jabatan)}</td><td><span class="badge" style="color:${dm.c};background:${dm.c}22;border-color:${dm.c}">${esc(e.dept)}</span></td><td>${fmt(e.tgl_masuk)}</td><td>${rupiah(e.gaji)}</td><td>${rupiah(e.tunjangan)}</td><td style="font-size:.78rem">${esc(e.pendidikan)}</td><td>${badge('',EMP_STATUS[e.status])}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(hrdTab==='absen'){
      const hadir=ATTENDANCE.filter(a=>a.status==='hadir').length, telat=ATTENDANCE.filter(a=>a.status==='terlambat').length, lembur=ATTENDANCE.filter(a=>a.status==='lembur').length, cuti=ATTENDANCE.filter(a=>a.status==='cuti').length;
      html+=`<div class="kpi-grid">${kpiCard('✅','Hadir',hadir,'hari ini','k-green')}${kpiCard('⏰','Terlambat',telat,'perlu perhatian','k-amber')}${kpiCard('🌙','Lembur',lembur,'overtime','k-sky')}${kpiCard('🏖️','Cuti',cuti,'disetujui','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📅</span> Rekap Absensi</div><div class="filters"><input type="date" id="absenDate" value="2026-12-28"></div></div><div class="table-wrap"><table class="data"><thead><tr><th>Tanggal</th><th>Karyawan</th><th>Masuk</th><th>Keluar</th><th>Status</th></tr></thead><tbody>`;
      ATTENDANCE.forEach(a=>{ html+=`<tr class="tr-hover"><td>${fmt(a.tgl)}</td><td><div class="td-strong">${empName(a.emp)}</div></td><td>${a.masuk}</td><td>${a.keluar||'-'}</td><td>${badge('',ATT_STATUS[a.status])}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(hrdTab==='cuti'){
      html+=`<div class="kpi-grid">${kpiCard('📝','Total Pengajuan',LEAVES.length,'bulan ini','k-sky')}${kpiCard('✅','Disetujui',LEAVES.filter(l=>l.status==='disetujui').length,'approved','k-green')}${kpiCard('⏳','Pending',LEAVES.filter(l=>l.status==='pending').length,'menunggu','k-amber')}${kpiCard('📅','Total Hari',LEAVES.reduce((s,l)=>s+l.hari,0),'hari cuti','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">🏖️</span> Data Cuti & Izin</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Karyawan</th><th>Jenis</th><th>Mulai</th><th>Selesai</th><th>Hari</th><th>Alasan</th><th>Status</th></tr></thead><tbody>`;
      LEAVES.forEach(l=>{ html+=`<tr class="tr-hover"><td><div class="td-strong">${empName(l.emp)}</div></td><td>${esc(l.jenis)}</td><td>${fmt(l.tgl_mulai)}</td><td>${fmt(l.tgl_selesai)}</td><td>${l.hari} hari</td><td>${esc(l.alasan)}</td><td>${badge('',LEAVE_STATUS[l.status])}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(hrdTab==='payroll'){
      const totalGaji=PAYROLL.reduce((s,p)=>s+p.total_terima,0), totalPotong=PAYROLL.reduce((s,p)=>s+p.potongan_bpjs+p.potongan_pph,0), totalLembur=PAYROLL.reduce((s,p)=>s+p.lembur,0), totalBonus=PAYROLL.reduce((s,p)=>s+p.bonus,0);
      html+=`<div class="kpi-grid">${kpiCard('💵','Total Take Home',juta(totalGaji),'gaji Desember 2026','k-green')}${kpiCard('✂️','Total Potongan',juta(totalPotong),'BPJS + PPh','k-red')}${kpiCard('🌙','Lembur',juta(totalLembur),'overtime','k-amber')}${kpiCard('🎁','Bonus',juta(totalBonus),'insentif','k-sky')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">💰</span> Payroll Desember 2026</div><button class="btn green sm" onclick="Enterprise.toast('Export payroll Excel (demo)')">⬇️ Export</button></div><div class="table-wrap"><table class="data"><thead><tr><th>Karyawan</th><th>Gaji Pokok</th><th>Tunjangan</th><th>Lembur</th><th>Bonus</th><th>BPJS</th><th>PPh</th><th>Total Terima</th></tr></thead><tbody>`;
      PAYROLL.forEach(p=>{ html+=`<tr class="tr-hover"><td><div class="td-strong">${empName(p.emp)}</div></td><td>${rupiah(p.gaji_pokok)}</td><td>${rupiah(p.tunjangan)}</td><td>${rupiah(p.lembur)}</td><td>${rupiah(p.bonus)}</td><td style="color:#f87171">-${rupiah(p.potongan_bpjs)}</td><td style="color:#f87171">-${rupiah(p.potongan_pph)}</td><td style="font-weight:800;color:#22c55e">${rupiah(p.total_terima)}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(hrdTab==='recruit'){
      const totalPelamar=RECRUITMENT.reduce((s,r)=>s+r.pelamar,0), openPos=RECRUITMENT.filter(r=>r.status==='open').length, totalOffer=RECRUITMENT.reduce((s,r)=>s+r.offer,0);
      html+=`<div class="kpi-grid">${kpiCard('📋','Posisi Buka',openPos,'sedang rekrut','k-sky')}${kpiCard('👥','Total Pelamar',totalPelamar,'semua posisi','k-amber')}${kpiCard('🤝','Offer Diberikan',totalOffer,'diterima','k-green')}${kpiCard('📊','Conversion','12%','pelamar→offer','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📋</span> Rekrutmen</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Posisi</th><th>Dept</th><th>Pelamar</th><th>Shortlist</th><th>Interview</th><th>Offer</th><th>Gaji</th><th>Status</th></tr></thead><tbody>`;
      RECRUITMENT.forEach(r=>{ html+=`<tr class="tr-hover"><td><div class="td-strong">${esc(r.posisi)}</div></td><td>${esc(r.dept)}</td><td>${r.pelamar}</td><td>${r.shortlist}</td><td>${r.interview}</td><td>${r.offer}</td><td>${esc(r.gaji)}</td><td>${badge('',REC_STATUS[r.status])}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(hrdTab==='kpi'){
      const avgSkor=(KPI_EMP.reduce((s,k)=>s+k.skor,0)/KPI_EMP.length).toFixed(1);
      html+=`<div class="kpi-grid">${kpiCard('📊','Avg Skor KPI',avgSkor,'skala 0–100','k-sky')}${kpiCard('🏆','Top Performer','Dedi Prasetyo','skor 93.3','k-amber')}${kpiCard('📈','Produktivitas Avg',(KPI_EMP.reduce((s,k)=>s+k.produktivitas,0)/KPI_EMP.length).toFixed(0)+'%','target 85%','k-green')}${kpiCard('⚠️','Perlu Perhatian',KPI_EMP.filter(k=>k.skor<80).length,'skor < 80','k-red')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">🎯</span> KPI Karyawan</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Karyawan</th><th>Produktivitas</th><th>Kualitas</th><th>Kehadiran</th><th>Kepuasan</th><th>Skor</th></tr></thead><tbody>`;
      KPI_EMP.forEach(k=>{ const sc=k.skor>=90?'#22c55e':k.skor>=80?'#f59e0b':'#ef4444'; html+=`<tr class="tr-hover"><td><div class="td-strong">${esc(k.nama)}</div></td><td>${barRow('',k.produktivitas,100,k.produktivitas>=85?'green':'amber',k.produktivitas+'%')}</td><td>${k.kualitas}%</td><td>${k.kehadiran}%</td><td>${k.kepuasan}%</td><td><span style="color:${sc};font-weight:800;font-size:1.05rem">${k.skor}</span></td></tr>`; });
      html+=`</tbody></table></div></div>`;
    }
    el.innerHTML=html;
    el.querySelectorAll('[data-hrdtab]').forEach(b=>b.addEventListener('click',()=>{ hrdTab=b.dataset.hrdtab; renderHRD(); }));
  }

  // ══════════════ RENDER: ACCOUNTING ══════════════
  let accTab='jurnal';
  function renderAccounting(){
    const el=$('ent-acc'); if(!el) return;
    const tabs=[['jurnal','Jurnal Umum'],['neraca','Neraca'],['labarugi','Laba Rugi'],['piutang','Piutang (AR)'],['utang','Utang (AP)'],['pajak','Pajak']];
    let html=`<div class="ent-tabs">${tabs.map(t=>`<button class="ent-tab ${accTab===t[0]?'active':''}" data-acctab="${t[0]}">${t[1]}</button>`).join('')}</div>`;
    if(accTab==='jurnal'){
      const totalDebit=JOURNALS.reduce((s,j)=>s+j.debit.reduce((a,d)=>a+d.nilai,0),0);
      html+=`<div class="kpi-grid">${kpiCard('📒','Total Jurnal',JOURNALS.length,'Desember 2026','k-sky')}${kpiCard('💳','Total Debit',juta(totalDebit),'saldo normal','k-amber')}${kpiCard('📄','COA Aktif',COA.length,'akun terdaftar','k-green')}${kpiCard('⚖️','Balance','✓ Seimbang','debit = kredit','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📒</span> Jurnal Umum</div></div><div class="table-wrap"><table class="data"><thead><tr><th>No. Jurnal</th><th>Tanggal</th><th>Keterangan</th><th>Debit</th><th>Kredit</th><th>Total</th></tr></thead><tbody>`;
      JOURNALS.forEach(j=>{ const d=j.debit.map(x=>`${x.kode}: ${rupiah(x.nilai)}`).join('<br>'); const k=j.kredit.map(x=>`${x.kode}: ${rupiah(x.nilai)}`).join('<br>'); html+=`<tr class="tr-hover"><td><div class="td-strong">${j.id}</div></td><td>${fmt(j.tgl)}</td><td style="max-width:240px"><div class="td-sub" style="color:var(--text)">${esc(j.ket)}</div></td><td style="font-size:.76rem">${d}</td><td style="font-size:.76rem">${k}</td><td style="font-weight:700">${rupiah(j.total)}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(accTab==='neraca'){
      const aset=COA.filter(c=>c.tipe==='aset').reduce((s,c)=>s+c.saldo,0);
      const kewajiban=COA.filter(c=>c.tipe==='kewajiban').reduce((s,c)=>s+c.saldo,0);
      const ekuitas=COA.filter(c=>c.tipe==='ekuitas').reduce((s,c)=>s+c.saldo,0);
      html+=`<div class="kpi-grid">${kpiCard('🏦','Total Aset',juta(aset),'harta kekayaan','k-sky')}${kpiCard('📋','Total Kewajiban',juta(kewajiban),'utang','k-amber')}${kpiCard('💰','Total Ekuitas',juta(ekuitas),'modal + laba','k-green')}${kpiCard('⚖️','Balance',aset===kewajiban+ekuitas?'✓':'✗','A = K + E','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📊</span> Neraca (Balance Sheet)</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Kode</th><th>Akun</th><th>Tipe</th><th>Saldo</th></tr></thead><tbody>`;
      COA.forEach(c=>{ const tm=COA_TIPE[c.tipe]; html+=`<tr class="tr-hover"><td><div class="td-strong">${c.kode}</div></td><td>${esc(c.nama)}</td><td>${badge('',tm)}</td><td style="font-weight:700;color:${c.saldo<0?'#ef4444':'var(--text)'}">${rupiah(c.saldo)}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(accTab==='labarugi'){
      const pendapatan=COA.filter(c=>c.tipe==='pendapatan').reduce((s,c)=>s+c.saldo,0);
      const beban=COA.filter(c=>c.tipe==='beban').reduce((s,c)=>s+c.saldo,0);
      const laba=pendapatan-beban;
      html+=`<div class="kpi-grid">${kpiCard('💵','Total Pendapatan',juta(pendapatan),'jasa + sparepart','k-green')}${kpiCard('📉','Total Beban',juta(beban),'operasional','k-red')}${kpiCard('📈','Laba Bersih',juta(laba),`${pendapatan?Math.round(laba/pendapatan*100):0}% margin`,'k-sky')}${kpiCard('📊','Margin',pendapatan?(laba/pendapatan*100).toFixed(1)+'%':'-','laba/pendapatan','k-amber')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📈</span> Laba Rugi (P&L)</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Kode</th><th>Akun</th><th>Tipe</th><th>Jumlah</th></tr></thead><tbody>`;
      COA.filter(c=>c.tipe==='pendapatan'||c.tipe==='beban').forEach(c=>{ const tm=COA_TIPE[c.tipe]; html+=`<tr class="tr-hover"><td>${c.kode}</td><td>${esc(c.nama)}</td><td>${badge('',tm)}</td><td style="font-weight:700;color:${c.tipe==='pendapatan'?'#22c55e':'#ef4444'}">${c.tipe==='beban'?'-':''}${rupiah(c.saldo)}</td></tr>`; });
      html+=`<tr style="background:var(--navy-900);font-weight:800"><td colspan="3">LABA BERSIH</td><td style="color:${laba>=0?'#22c55e':'#ef4444'};font-size:1.05rem">${rupiah(laba)}</td></tr>`;
      html+=`</tbody></table></div></div>`;
    } else if(accTab==='piutang'){
      const totalAR=AR.reduce((s,a)=>s+a.sisa,0), lunas=AR.filter(a=>a.status==='lunas').length, belum=AR.filter(a=>a.status==='belum').length;
      html+=`<div class="kpi-grid">${kpiCard('📥','Total Piutang',juta(totalAR),'outstanding','k-sky')}${kpiCard('✅','Lunas',lunas,'invoice','k-green')}${kpiCard('⏳','Belum Bayar',belum,'invoice','k-amber')}${kpiCard('⚠️','Overdue',AR.filter(a=>a.status==='jatuh_tempo').length,'lewat jatuh tempo','k-red')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📥</span> Accounts Receivable</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Pelanggan</th><th>Invoice</th><th>Tanggal</th><th>Jatuh Tempo</th><th>Nilai</th><th>Dibayar</th><th>Sisa</th><th>Status</th></tr></thead><tbody>`;
      AR.forEach(a=>{ html+=`<tr class="tr-hover"><td><div class="td-strong">${esc(a.cust)}</div></td><td>${a.invoice}</td><td>${fmt(a.tgl)}</td><td>${fmt(a.jatuh)}</td><td>${rupiah(a.nilai)}</td><td>${rupiah(a.dibayar)}</td><td style="font-weight:700;color:${a.sisa>0?'#ef4444':'#22c55e'}">${rupiah(a.sisa)}</td><td>${badge('',AR_STATUS[a.status])}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(accTab==='utang'){
      const totalAP=AP.reduce((s,a)=>s+a.sisa,0);
      html+=`<div class="kpi-grid">${kpiCard('📤','Total Utang',juta(totalAP),'outstanding','k-sky')}${kpiCard('✅','Lunas',AP.filter(a=>a.status==='lunas').length,'invoice','k-green')}${kpiCard('⏳','Belum Bayar',AP.filter(a=>a.status==='belum').length,'invoice','k-amber')}${kpiCard('📊','Rata-rata Terms','21 hari','payment term','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📤</span> Accounts Payable</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Vendor</th><th>Invoice</th><th>Tanggal</th><th>Jatuh Tempo</th><th>Nilai</th><th>Dibayar</th><th>Sisa</th><th>Status</th></tr></thead><tbody>`;
      AP.forEach(a=>{ html+=`<tr class="tr-hover"><td><div class="td-strong">${esc(a.vendor)}</div></td><td>${a.invoice}</td><td>${fmt(a.tgl)}</td><td>${fmt(a.jatuh)}</td><td>${rupiah(a.nilai)}</td><td>${rupiah(a.dibayar)}</td><td style="font-weight:700;color:${a.sisa>0?'#ef4444':'#22c55e'}">${rupiah(a.sisa)}</td><td>${badge('',AR_STATUS[a.status])}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(accTab==='pajak'){
      const totalPajak=TAXES.reduce((s,t)=>s+t.jumlah,0);
      html+=`<div class="kpi-grid">${kpiCard('🧾','Total Pajak',juta(totalPajak),'Desember 2026','k-sky')}${kpiCard('📊','PPN',TAXES.filter(t=>t.jenis.includes('PPN')).reduce((s,t)=>s+t.jumlah,0),'pPN masuk-keluar','k-amber')}${kpiCard('📋','PPh',TAXES.filter(t=>t.jenis.includes('PPh')).reduce((s,t)=>s+t.jumlah,0),'PPh 21+23','k-green')}${kpiCard('⏰','Jatuh Tempo','15 Jan 2027','SPT masa','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">🧾</span> Perhitungan Pajak</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Jenis Pajak</th><th>Periode</th><th>Dasar Pengenaan</th><th>Tarif</th><th>Jumlah</th><th>Status</th></tr></thead><tbody>`;
      TAXES.forEach(t=>{ html+=`<tr class="tr-hover"><td><div class="td-strong">${esc(t.jenis)}</div></td><td>${t.periode}</td><td>${rupiah(t.dasar)}</td><td>${t.tarif}%</td><td style="font-weight:700">${rupiah(t.jumlah)}</td><td>${badge('',{label:t.status.toUpperCase(),c:'#fbbf24',bg:'#422006'})}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📋</span> Master Pajak</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Kode</th><th>Nama</th><th>Tarif</th><th>Dasar</th><th>Status</th></tr></thead><tbody>`;
      MASTER_TAX.forEach(t=>{ html+=`<tr class="tr-hover"><td><div class="td-strong">${t.kode}</div></td><td>${esc(t.nama)}</td><td>${t.tarif}%</td><td>${esc(t.dasar)}</td><td>${badge('',{label:t.status.toUpperCase(),c:'#22c55e',bg:'#052e16'})}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    }
    el.innerHTML=html;
    el.querySelectorAll('[data-acctab]').forEach(b=>b.addEventListener('click',()=>{ accTab=b.dataset.acctab; renderAccounting(); }));
  }

  // ══════════════ RENDER: INVENTORY ══════════════
  let invTab='stok';
  function renderInventory(){
    const el=$('ent-inv'); if(!el) return;
    const tabs=[['stok','Stok Barang'],['masuk','Barang Masuk'],['keluar','Barang Keluar'],['opname','Stock Opname'],['supplier','Pemasok'],['po','Purchase Order']];
    let html=`<div class="ent-tabs">${tabs.map(t=>`<button class="ent-tab ${invTab===t[0]?'active':''}" data-invtab="${t[0]}">${t[1]}</button>`).join('')}</div>`;
    if(invTab==='stok'){
      const totalItem=INVENTORY.length, lowStock=INVENTORY.filter(i=>i.stok<i.min).length, totalNilai=INVENTORY.reduce((s,i)=>s+i.stok*i.harga_beli,0);
      html+=`<div class="kpi-grid">${kpiCard('📦','Total SKU',totalItem,'jenis barang','k-sky')}${kpiCard('⚠️','Low Stock',lowStock,'stok < min','k-red')}${kpiCard('💰','Nilai Persediaan',juta(totalNilai),'harga beli','k-green')}${kpiCard('🏪','Lokasi',new Set(INVENTORY.map(i=>i.lokasi)).size,'rak','k-amber')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📦</span> Stok Barang</div><div class="filters"><input type="search" id="invSearch" placeholder="Cari nama/kode..."><select id="invKat"><option value="all">Semua Kategori</option>${Object.entries(INV_KATEGORI).map(([k,v])=>`<option value="${k}">${v.label}</option>`).join('')}</select></div></div><div class="table-wrap"><table class="data"><thead><tr><th>Kode</th><th>Nama</th><th>Kategori</th><th>Stok</th><th>Min</th><th>Harga Beli</th><th>Harga Jual</th><th>Lokasi</th><th>Supplier</th></tr></thead><tbody id="invTbody">`;
      html+=`</tbody></table></div></div>`;
    } else if(invTab==='masuk'){
      const masuk=STOCK_MOVES.filter(m=>m.tipe==='masuk');
      html+=`<div class="kpi-grid">${kpiCard('📥','Total Masuk',masuk.length,'transaksi','k-green')}${kpiCard('📦','Barang Diterima',masuk.reduce((s,m)=>s+m.qty,0),'unit','k-sky')}${kpiCard('🏪','Supplier',new Set(masuk.map(m=>m.ref)).size,'PO','k-amber')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📥</span> Barang Masuk</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Waktu</th><th>Kode</th><th>Barang</th><th>Qty</th><th>Ref</th><th>Oleh</th><th>Keterangan</th></tr></thead><tbody>`;
      masuk.forEach(m=>{ const item=INVENTORY.find(i=>i.kode===m.kode); html+=`<tr class="tr-hover"><td style="font-size:.78rem">${m.tgl}</td><td>${m.kode}</td><td>${esc(item?item.nama:m.kode)}</td><td><span class="badge" style="color:#22c55e;background:#052e16;border-color:#22c55e">+${m.qty}</span></td><td>${m.ref}</td><td>${esc(m.oleh)}</td><td>${esc(m.ket)}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(invTab==='keluar'){
      const keluar=STOCK_MOVES.filter(m=>m.tipe==='keluar');
      html+=`<div class="kpi-grid">${kpiCard('📤','Total Keluar',keluar.length,'transaksi','k-amber')}${kpiCard('📦','Barang Keluar',keluar.reduce((s,m)=>s+m.qty,0),'unit','k-sky')}${kpiCard('🔧','WO Terkait',new Set(keluar.map(m=>m.ref)).size,'work order','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📤</span> Barang Keluar</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Waktu</th><th>Kode</th><th>Barang</th><th>Qty</th><th>Ref</th><th>Oleh</th><th>Keterangan</th></tr></thead><tbody>`;
      keluar.forEach(m=>{ const item=INVENTORY.find(i=>i.kode===m.kode); html+=`<tr class="tr-hover"><td style="font-size:.78rem">${m.tgl}</td><td>${m.kode}</td><td>${esc(item?item.nama:m.kode)}</td><td><span class="badge" style="color:#ef4444;background:#450a0a;border-color:#ef4444">-${m.qty}</span></td><td>${m.ref}</td><td>${esc(m.oleh)}</td><td>${esc(m.ket)}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(invTab==='opname'){
      const totalNilai=INVENTORY.reduce((s,i)=>s+i.stok*i.harga_beli,0);
      html+=`<div class="kpi-grid">${kpiCard('📋','Stok Opname','2026-12-28','terakhir','k-sky')}${kpiCard('📦','Item Dicek',INVENTORY.length,'semua SKU','k-amber')}${kpiCard('💰','Nilai Fisik',juta(totalNilai),'harga beli','k-green')}${kpiCard('✅','Selisih','0','akurasi 100%','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📋</span> Hasil Stock Opname</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Kode</th><th>Barang</th><th>Stok Sistem</th><th>Stok Fisik</th><th>Selisih</th><th>Nilai Selisih</th></tr></thead><tbody>`;
      INVENTORY.forEach(i=>{ const fisik=i.stok; const selisih=fisik-i.stok; html+=`<tr class="tr-hover"><td>${i.kode}</td><td>${esc(i.nama)}</td><td>${i.stok}</td><td>${fisik}</td><td style="color:${selisih===0?'#22c55e':'#ef4444'};font-weight:700">${selisih>0?'+':''}${selisih}</td><td>${rupiah(selisih*i.harga_beli)}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(invTab==='supplier'){
      const avgRating=(SUPPLIERS.reduce((a,s)=>a+s.rating,0)/SUPPLIERS.length).toFixed(1);
      html+=`<div class="kpi-grid">${kpiCard('🏪','Total Supplier',SUPPLIERS.length,'pemasok aktif','k-sky')}${kpiCard('⭐','Avg Rating',avgRating,'skala 1–5','k-amber')}${kpiCard('📦','Kategori',new Set(SUPPLIERS.map(s=>s.kategori)).size,'jenis supply','k-green')}${kpiCard('💳','Terms Avg','21 hari','payment term','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">🏪</span> Daftar Pemasok</div></div><div class="table-wrap"><table class="data"><thead><tr><th>ID</th><th>Nama</th><th>Kontak</th><th>Telepon</th><th>Email</th><th>Kategori</th><th>Terms</th><th>Rating</th></tr></thead><tbody>`;
      SUPPLIERS.forEach(s=>{ const stars='★'.repeat(Math.round(s.rating))+'☆'.repeat(5-Math.round(s.rating)); html+=`<tr class="tr-hover"><td><div class="td-strong">${s.id}</div></td><td>${esc(s.nama)}</td><td>${esc(s.kontak)}</td><td>${esc(s.telp)}</td><td style="font-size:.76rem">${esc(s.email)}</td><td>${esc(s.kategori)}</td><td>${esc(s.terms)}</td><td><span style="color:#fbbf24">${stars}</span> <span style="color:var(--muted);font-size:.76rem">${s.rating}</span></td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(invTab==='po'){
      const totalPO=PURCHASE_ORDERS.reduce((s,p)=>s+p.total,0), proses=PURCHASE_ORDERS.filter(p=>p.status==='proses').length, diterima=PURCHASE_ORDERS.filter(p=>p.status==='diterima').length;
      html+=`<div class="kpi-grid">${kpiCard('📋','Total PO',PURCHASE_ORDERS.length,'Desember','k-sky')}${kpiCard('💰','Nilai PO',juta(totalPO),'total','k-green')}${kpiCard('⚙️','Proses',proses,'belum terima','k-amber')}${kpiCard('✅','Diterima',diterima,'selesai','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📋</span> Purchase Order</div><button class="btn green sm" onclick="Enterprise.toast('Form PO baru (demo)')">➕ PO Baru</button></div><div class="table-wrap"><table class="data"><thead><tr><th>No. PO</th><th>Supplier</th><th>Tanggal</th><th>Items</th><th>Total</th><th>Jatuh Tempo</th><th>Status</th></tr></thead><tbody>`;
      PURCHASE_ORDERS.forEach(p=>{ html+=`<tr class="tr-hover"><td><div class="td-strong">${p.id}</div></td><td>${esc(p.supplier)}</td><td>${fmt(p.tgl)}</td><td>${p.items}</td><td style="font-weight:700">${rupiah(p.total)}</td><td>${fmt(p.jatuh)}</td><td>${badge('',PO_STATUS[p.status])}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    }
    el.innerHTML=html;
    el.querySelectorAll('[data-invtab]').forEach(b=>b.addEventListener('click',()=>{ invTab=b.dataset.invtab; renderInventory(); }));
    if(invTab==='stok'){ renderInvStok(); const s=$('invSearch'), kat=$('invKat'); if(s) s.addEventListener('input',renderInvStok); if(kat) kat.addEventListener('change',renderInvStok); }
  }
  function renderInvStok(){
    const q=($('invSearch')?.value||'').toLowerCase(), kat=$('invKat')?.value||'all';
    const list=INVENTORY.filter(i=>{ const hay=`${i.nama} ${i.kode} ${i.supplier}`.toLowerCase(); return (!q||hay.includes(q))&&(kat==='all'||i.kategori===kat); });
    const tb=$('invTbody'); if(!tb) return;
    tb.innerHTML=list.map(i=>{ const km=INV_KATEGORI[i.kategori]||{label:i.kategori,c:'#64748b'}; const low=i.stok<i.min; return `<tr class="tr-hover" style="${low?'background:rgba(239,68,68,.05)':''}"><td><div class="td-strong">${i.kode}</div></td><td>${esc(i.nama)}</td><td>${badge('',km)}</td><td><span style="color:${low?'#ef4444':'var(--text)'};font-weight:700">${i.stok}</span> ${low?'⚠️':''}</td><td>${i.min}</td><td>${rupiah(i.harga_beli)}</td><td>${rupiah(i.harga_jual)}</td><td>${esc(i.lokasi)}</td><td style="font-size:.76rem">${esc(i.supplier)}</td></tr>`; }).join('')||`<tr><td colspan="9">${empty('Tidak ada barang yang cocok.','🔍')}</td></tr>`;
  }

  // ══════════════ RENDER: MASTER DATA ══════════════
  let mdTab='kendaraan';
  function renderMaster(){
    const el=$('ent-master'); if(!el) return;
    const tabs=[['kendaraan','Kendaraan'],['komponen','Komponen'],['dtc','DTC'],['jasa','Jasa'],['cabang','Cabang'],['pajak','Pajak']];
    let html=`<div class="ent-tabs">${tabs.map(t=>`<button class="ent-tab ${mdTab===t[0]?'active':''}" data-mdtab="${t[0]}">${t[1]}</button>`).join('')}</div>`;
    if(mdTab==='kendaraan'){
      html+=`<div class="kpi-grid">${kpiCard('🚗','Master Kendaraan',MASTER_VEHICLES.length,'model terdaftar','k-sky')}${kpiCard('🏭','Merk',new Set(MASTER_VEHICLES.map(v=>v.merk)).size,'brand','k-amber')}${kpiCard('⛽','Jenis BBM',new Set(MASTER_VEHICLES.map(v=>v.bbm)).size,'bensin/diesel/listrik','k-green')}${kpiCard('🔧','Tipe',new Set(MASTER_VEHICLES.map(v=>v.tipe)).size,'kategori','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">🚗</span> Master Data Kendaraan</div></div><div class="table-wrap"><table class="data"><thead><tr><th>ID</th><th>Merk</th><th>Model</th><th>Tipe</th><th>Mesin</th><th>Transmisi</th><th>BBM</th><th>Kapasitas</th></tr></thead><tbody>`;
      MASTER_VEHICLES.forEach(v=>{ html+=`<tr class="tr-hover"><td><div class="td-strong">${v.id}</div></td><td>${esc(v.merk)}</td><td><div class="td-strong">${esc(v.model)}</div><div class="td-sub">${v.tahun}</div></td><td>${esc(tipeLabel(v.tipe))}</td><td style="font-size:.76rem">${esc(v.mesin)}</td><td>${esc(v.transmisi)}</td><td>${esc(v.bbm)}</td><td>${esc(v.kapasitas)}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(mdTab==='komponen'){
      html+=`<div class="kpi-grid">${kpiCard('🔧','Master Komponen',MASTER_COMPONENTS.length,'komponen','k-sky')}${kpiCard('⚙️','Sistem',new Set(MASTER_COMPONENTS.map(c=>c.sistem)).size,'kategori sistem','k-amber')}${kpiCard('⏱️','Interval Avg','48rb km','maintenance','k-green')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">🔧</span> Master Data Komponen</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Kode</th><th>Nama</th><th>Sistem</th><th>Fungsi</th><th>Interval</th><th>Umur Pakai</th></tr></thead><tbody>`;
      MASTER_COMPONENTS.forEach(c=>{ html+=`<tr class="tr-hover"><td><div class="td-strong">${c.kode}</div></td><td>${esc(c.nama)}</td><td><span class="badge" style="color:#38bdf8;background:#082f49;border-color:#0284c7">${esc(c.sistem)}</span></td><td style="font-size:.78rem">${esc(c.fungsi)}</td><td>${esc(c.interval)}</td><td>${esc(c.umur)}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(mdTab==='dtc'){
      html+=`<div class="kpi-grid">${kpiCard('🔍','Master DTC',MASTER_DTC.length,'kode terdaftar','k-sky')}${kpiCard('🔴','Severity Tinggi',MASTER_DTC.filter(d=>d.severity==='tinggi').length,'perlu perhatian','k-red')}${kpiCard('⚙️','Modul',new Set(MASTER_DTC.map(d=>d.modul)).size,'engine/electrical/hybrid','k-amber')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">🔍</span> Master Data DTC</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Kode</th><th>Nama</th><th>Sistem</th><th>Modul</th><th>Severity</th></tr></thead><tbody>`;
      MASTER_DTC.forEach(d=>{ html+=`<tr class="tr-hover"><td><div class="td-strong" style="color:#fbbf24">${d.kode}</div></td><td>${esc(d.nama)}</td><td>${esc(d.sistem)}</td><td><span class="badge" style="color:#38bdf8;background:#082f49;border-color:#0284c7">${esc(d.modul)}</span></td><td>${badge('',SEVERITY[d.severity])}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(mdTab==='jasa'){
      html+=`<div class="kpi-grid">${kpiCard('🛠️','Master Jasa',MASTER_SERVICES.length,'jenis layanan','k-sky')}${kpiCard('💰','Harga Avg',rupiah(MASTER_SERVICES.reduce((s,j)=>s+j.harga,0)/MASTER_SERVICES.length),'per jasa','k-amber')}${kpiCard('⏱️','Durasi Avg',(MASTER_SERVICES.reduce((s,j)=>s+parseFloat(j.durasi),0)/MASTER_SERVICES.length).toFixed(1)+' jam','rata-rata','k-green')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">🛠️</span> Master Data Jasa</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Kode</th><th>Nama Jasa</th><th>Durasi</th><th>Harga</th><th>Termasuk</th></tr></thead><tbody>`;
      MASTER_SERVICES.forEach(j=>{ html+=`<tr class="tr-hover"><td><div class="td-strong">${j.kode}</div></td><td>${esc(j.nama)}</td><td>${esc(j.durasi)}</td><td style="font-weight:700;color:#22c55e">${rupiah(j.harga)}</td><td style="font-size:.76rem">${esc(j.includes)}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(mdTab==='cabang'){
      html+=`<div class="kpi-grid">${kpiCard('🏪','Total Cabang',MASTER_BRANCHES.length,'lokasi','k-sky')}${kpiCard('🏭','Total Bay',MASTER_BRANCHES.reduce((s,b)=>s+parseInt(b.kapasitas),0),'kapasitas','k-amber')}${kpiCard('👷','Manajer',MASTER_BRANCHES.length,'1 per cabang','k-green')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">🏪</span> Master Data Cabang</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Kode</th><th>Nama</th><th>Alamat</th><th>Telepon</th><th>Kapasitas</th><th>Manajer</th><th>Status</th></tr></thead><tbody>`;
      MASTER_BRANCHES.forEach(b=>{ html+=`<tr class="tr-hover"><td><div class="td-strong">${b.kode}</div></td><td>${esc(b.nama)}</td><td style="font-size:.76rem">${esc(b.alamat)}</td><td>${esc(b.telp)}</td><td>${esc(b.kapasitas)}</td><td>${esc(b.manajer)}</td><td>${badge('',{label:b.status.toUpperCase(),c:'#22c55e',bg:'#052e16'})}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(mdTab==='pajak'){
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">🧾</span> Master Data Pajak</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Kode</th><th>Nama</th><th>Tarif</th><th>Dasar Pengenaan</th><th>Status</th></tr></thead><tbody>`;
      MASTER_TAX.forEach(t=>{ html+=`<tr class="tr-hover"><td><div class="td-strong">${t.kode}</div></td><td>${esc(t.nama)}</td><td>${t.tarif}%</td><td>${esc(t.dasar)}</td><td>${badge('',{label:t.status.toUpperCase(),c:'#22c55e',bg:'#052e16'})}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    }
    el.innerHTML=html;
    el.querySelectorAll('[data-mdtab]').forEach(b=>b.addEventListener('click',()=>{ mdTab=b.dataset.mdtab; renderMaster(); }));
  }

  // ══════════════ RENDER: LAPORAN ══════════════
  let lptTab='keuangan';
  function renderReports(){
    const el=$('ent-laporan'); if(!el) return;
    const tabs=[['keuangan','Keuangan'],['operasional','Operasional'],['inventori','Inventori'],['sdm','SDM'],['penjualan','Penjualan'],['perbaikan','Perbaikan']];
    let html=`<div class="ent-tabs">${tabs.map(t=>`<button class="ent-tab ${lptTab===t[0]?'active':''}" data-lpttab="${t[0]}">${t[1]}</button>`).join('')}</div>`;
    if(lptTab==='keuangan'){
      const pendapatan=COA.filter(c=>c.tipe==='pendapatan').reduce((s,c)=>s+c.saldo,0);
      const beban=COA.filter(c=>c.tipe==='beban').reduce((s,c)=>s+c.saldo,0);
      const laba=pendapatan-beban;
      const aset=COA.filter(c=>c.tipe==='aset').reduce((s,c)=>s+c.saldo,0);
      const kewajiban=COA.filter(c=>c.tipe==='kewajiban').reduce((s,c)=>s+c.saldo,0);
      html+=`<div class="kpi-grid">${kpiCard('💰','Pendapatan',juta(pendapatan),'jasa + sparepart','k-green')}${kpiCard('📉','Beban',juta(beban),'operasional','k-red')}${kpiCard('📈','Laba Bersih',juta(laba),`${pendapatan?Math.round(laba/pendapatan*100):0}% margin`,'k-sky')}${kpiCard('🏦','Total Aset',juta(aset),'harta kekayaan','k-amber')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📊</span> Ringkasan Keuangan</div><button class="btn green sm" onclick="Enterprise.toast('Export PDF (demo)')">⬇️ Export PDF</button></div><div class="table-wrap"><table class="data"><thead><tr><th>Metrik</th><th>Nilai</th><th>Keterangan</th></tr></thead><tbody>`;
      const rows=[['Total Pendapatan',rupiah(pendapatan),'Jasa + sparepart + lain'],['Total Beban',rupiah(beban),'Gaji + sparepart + operasional'],['Laba Bersih',rupiah(laba),`Margin ${pendapatan?(laba/pendapatan*100).toFixed(1):0}%`],['Total Aset',rupiah(aset),'Kas + bank + piutang + persediaan + peralatan'],['Total Kewajiban',rupiah(kewajiban),'Utang usaha + gaji + pajak'],['Ekuitas',rupiah(COA.filter(c=>c.tipe==='ekuitas').reduce((s,c)=>s+c.saldo,0)),'Modal + laba ditahan'],['Rasio Lancar',(kewajiban?(aset/kewajiban).toFixed(2):'0')+'x','Aset / Kewajiban'],['ROI',(aset?((laba/aset)*100).toFixed(1):0)+'%','Laba / Aset']];
      rows.forEach(r=>{ html+=`<tr class="tr-hover"><td><div class="td-strong">${r[0]}</div></td><td style="font-weight:700;color:#38bdf8">${r[1]}</td><td style="font-size:.76rem">${r[2]}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
      // Monthly revenue bar chart
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📈</span> Tren Pendapatan Bulanan (2026)</div></div>`;
      const months=[['Jan',320],['Feb',285],['Mar',410],['Apr',380],['Mei',450],['Jun',420],['Jul',480],['Agu',510],['Sep',490],['Okt',530],['Nov',580],['Des',717]];
      const maxM=Math.max(...months.map(m=>m[1]));
      months.forEach(m=>{ html+=barRow(m[0],m[1],maxM,'green',juta(m[1]*1e6)); });
      html+=`</div>`;
    } else if(lptTab==='operasional'){
      const totalWO=WORK_ORDERS.length, selesai=WORK_ORDERS.filter(w=>w.status==='selesai').length, proses=WORK_ORDERS.filter(w=>w.status==='proses').length;
      const avgJam=(WORK_ORDERS.reduce((s,w)=>s+w.jam,0)/WORK_ORDERS.length).toFixed(1);
      html+=`<div class="kpi-grid">${kpiCard('📋','Total WO',totalWO,'Desember','k-sky')}${kpiCard('✅','Selesai',selesai,`${totalWO?Math.round(selesai/totalWO*100):0}% completion`,'k-green')}${kpiCard('⚙️','Proses',proses,'in-progress','k-amber')}${kpiCard('⏱️','Avg Jam/WO',avgJam+' jam','per work order','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">🏭</span> Operasional Bengkel</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Metrik</th><th>Nilai</th><th>Target</th><th>Status</th></tr></thead><tbody>`;
      const ops=[['Work Order Selesai',selesai,20,'✓'],['Rata-rata Waktu Selesai',avgJam+' jam','4 jam','⚠'],['Tingkat Penyelesaian',(selesai/totalWO*100).toFixed(0)+'%','90%','⚠'],['WO Terlambat',WORK_ORDERS.filter(w=>w.status==='proses'&&w.jam>6).length,0,'⚠'],['Utilisasi Bay','33%','75%','⚠'],['Kepuasan Pelanggan','4.5/5','4.5/5','✓']];
      ops.forEach(o=>{ const ok=o[3]==='✓'; html+=`<tr class="tr-hover"><td><div class="td-strong">${o[0]}</div></td><td style="font-weight:700">${o[1]}</td><td>${o[2]}</td><td>${ok?'✅':'⚠️'}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
    } else if(lptTab==='inventori'){
      const totalNilai=INVENTORY.reduce((s,i)=>s+i.stok*i.harga_beli,0);
      const lowStock=INVENTORY.filter(i=>i.stok<i.min);
      html+=`<div class="kpi-grid">${kpiCard('📦','Total SKU',INVENTORY.length,'jenis barang','k-sky')}${kpiCard('💰','Nilai Persediaan',juta(totalNilai),'harga beli','k-green')}${kpiCard('⚠️','Low Stock',lowStock.length,'perlu restock','k-red')}${kpiCard('🔄','Turnover','4.2x','per tahun','k-amber')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">⚠️</span> Barang Perlu Restock</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Kode</th><th>Barang</th><th>Stok</th><th>Min</th><th>Kekurangan</th><th>Supplier</th></tr></thead><tbody>`;
      lowStock.forEach(i=>{ html+=`<tr class="tr-hover" style="background:rgba(239,68,68,.05)"><td>${i.kode}</td><td>${esc(i.nama)}</td><td style="color:#ef4444;font-weight:700">${i.stok}</td><td>${i.min}</td><td style="color:#ef4444">${i.min-i.stok}</td><td>${esc(i.supplier)}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📊</span> Nilai Persediaan per Kategori</div></div>`;
      const katMap={}; INVENTORY.forEach(i=>{ katMap[i.kategori]=(katMap[i.kategori]||0)+i.stok*i.harga_beli; });
      const maxK=Math.max(...Object.values(katMap));
      Object.entries(katMap).sort((a,b)=>b[1]-a[1]).forEach(([k,v])=>{ const km=INV_KATEGORI[k]||{label:k}; html+=barRow(km.label,v,maxK,'amber',juta(v)); });
      html+=`</div>`;
    } else if(lptTab==='sdm'){
      const totalGaji=PAYROLL.reduce((s,p)=>s+p.total_terima,0);
      const avgSkor=(KPI_EMP.reduce((s,k)=>s+k.skor,0)/KPI_EMP.length).toFixed(1);
      html+=`<div class="kpi-grid">${kpiCard('👷','Total Karyawan',EMPLOYEES.length,'aktif','k-sky')}${kpiCard('💰','Total Payroll',juta(totalGaji),'Desember','k-green')}${kpiCard('📊','Avg KPI',avgSkor,'skor 0–100','k-amber')}${kpiCard('📅','Kehadiran','96%','bulan ini','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">👷</span> Ringkasan SDM</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Metrik</th><th>Nilai</th><th>Keterangan</th></tr></thead><tbody>`;
      const sdm=[['Total Karyawan',EMPLOYEES.length,'Tetap + kontrak'],['Karyawan Tetap',EMPLOYEES.filter(e=>e.status==='tetap').length,'status tetap'],['Karyawan Kontrak',EMPLOYEES.filter(e=>e.status==='kontrak').length,'status kontrak'],['Total Payroll',rupiah(totalGaji),'gaji + tunjangan + lembur + bonus'],['Rata-rata KPI',avgSkor,'skor 0–100'],['Tingkat Kehadiran','96%','bulan Desember'],['Total Cuti Disetujui',LEAVES.filter(l=>l.status==='disetujui').length,'pengajuan'],['Posisi Buka',RECRUITMENT.filter(r=>r.status==='open').length,'recruitment']];
      sdm.forEach(s=>{ html+=`<tr class="tr-hover"><td><div class="td-strong">${s[0]}</div></td><td style="font-weight:700;color:#38bdf8">${s[1]}</td><td style="font-size:.76rem">${s[2]}</td></tr>`; });
      html+=`</tbody></table></div></div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">🏢</span> Karyawan per Departemen</div></div>`;
      const deptMap={}; EMPLOYEES.forEach(e=>{ deptMap[e.dept]=(deptMap[e.dept]||0)+1; });
      const maxD=Math.max(...Object.values(deptMap));
      Object.entries(deptMap).forEach(([d,n])=>{ const dm=DEPT_META[d]; html+=barRow(`<span style="color:${dm.c}">${d}</span>`,n,maxD,'',n+' org'); });
      html+=`</div>`;
    } else if(lptTab==='penjualan'){
      const totalNilai=CUSTOMERS.reduce((s,c)=>s+c.total_nilai,0);
      const avgTrx=(CUSTOMERS.reduce((s,c)=>s+c.total_trx,0)/CUSTOMERS.length).toFixed(1);
      html+=`<div class="kpi-grid">${kpiCard('💰','Total Penjualan',juta(totalNilai),'lifetime','k-green')}${kpiCard('👥','Pelanggan Aktif',CUSTOMERS.filter(c=>c.status==='aktif').length,'dari '+CUSTOMERS.length,'k-sky')}${kpiCard('📊','Avg Trx/Cust',avgTrx,'transaksi','k-amber')}${kpiCard('🔄','Repeat Rate','72%','pelanggan setia','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">🏆</span> Top Pelanggan</div></div>`;
      const topCust=[...CUSTOMERS].sort((a,b)=>b.total_nilai-a.total_nilai).slice(0,6);
      const maxC=topCust[0]?.total_nilai||1;
      topCust.forEach(c=>{ html+=barRow(esc(c.nama),c.total_nilai,maxC,'green',juta(c.total_nilai)); });
      html+=`</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">📊</span> Penjualan per Segmen</div></div>`;
      const segMap={}; CUSTOMERS.forEach(c=>{ segMap[c.segmen]=(segMap[c.segmen]||0)+c.total_nilai; });
      const maxS=Math.max(...Object.values(segMap));
      Object.entries(segMap).forEach(([s,v])=>{ const sm=SEGMEN_META[s]; html+=barRow(`<span style="color:${sm.c}">${sm.label}</span>`,v,maxS,'',juta(v)); });
      html+=`</div>`;
    } else if(lptTab==='perbaikan'){
      const totalRepair=8, selesai=3, pending=2, verifikasi=2;
      html+=`<div class="kpi-grid">${kpiCard('🔧','Total Perbaikan',totalRepair,'Desember','k-sky')}${kpiCard('✅','Selesai',selesai,`${Math.round(selesai/totalRepair*100)}%`,'k-green')}${kpiCard('⏳','Pending',pending,'menunggu','k-amber')}${kpiCard('🔍','Verifikasi',verifikasi,'cek ulang','k-purple')}</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">🔥</span> Komponen Paling Sering Rusak</div></div>`;
      const compCount={}; SEED_REPAIRS.forEach(r=>{ compCount[r.komponen]=(compCount[r.komponen]||0)+1; });
      const sortedC=Object.entries(compCount).sort((a,b)=>b[1]-a[1]);
      const maxCC=sortedC[0]?.[1]||1;
      sortedC.forEach(([c,n])=>{ html+=barRow(c.toUpperCase(),n,maxCC,c==='alternator'?'red':'',n+'×'); });
      html+=`</div>`;
      html+=`<div class="panel"><div class="panel-head"><div class="panel-title"><span class="ico">👷</span> Performa Mekanik</div></div><div class="table-wrap"><table class="data"><thead><tr><th>Mekanik</th><th>Total Laporan</th><th>Selesai</th><th>Pending</th><th>Completion</th></tr></thead><tbody>`;
      SEED_MECHANICS.forEach(m=>{ const my=SEED_REPAIRS.filter(r=>r.mekanikId===m.id); const done=my.filter(r=>r.status==='selesai').length; const pend=my.filter(r=>r.status==='pending').length; const pct=my.length?Math.round(done/my.length*100):0; html+=`<tr class="tr-hover"><td><div class="td-strong">${esc(m.nama)}</div><div class="td-sub">${esc(m.spesialisasi)}</div></td><td>${my.length}</td><td style="color:#22c55e">${done}</td><td style="color:#fbbf24">${pend}</td><td><div class="bar-track" style="width:80px;display:inline-block;vertical-align:middle"><div class="bar-fill green" style="width:${pct}%"></div></div> <span style="font-size:.76rem">${pct}%</span></td></tr>`; });
      html+=`</tbody></table></div></div>`;
    }
    el.innerHTML=html;
    el.querySelectorAll('[data-lpttab]').forEach(b=>b.addEventListener('click',()=>{ lptTab=b.dataset.lpttab; renderReports(); }));
  }

  // ══════════════ PUBLIC API ══════════════
  function toast(msg){ if(window.App&&window.App.toast) window.App.toast(msg); }
  return {
    renderERP, renderCRM, renderHRD, renderAccounting, renderInventory, renderMaster, renderReports,
    toast,
    // expose data for debugging
    _data: { WORK_ORDERS, CUSTOMERS, EMPLOYEES, INVENTORY, COA, JOURNALS, MASTER_VEHICLES, MASTER_DTC }
  };
})();
window.Enterprise = Enterprise;
