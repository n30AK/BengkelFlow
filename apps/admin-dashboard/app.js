/* BengkelFlow v2.2 800px sidebar fix + cache bust */
// BengkelFlow Enterprise v2 — ERP · CRM · HRD & Payroll · Accounting · Inventory · Master · Laporan
// Full detail per modul — 32 armada · 16 tipe · 3 cabang · 7 gudang
var Sentry = window.Sentry || { captureException:()=>{}, init:()=>{} }; if (typeof window.Sentry !== 'undefined' && window.Sentry !== Sentry) { try{ Sentry = window.Sentry; }catch(_){} }
try{ if(window.SENTRY_DSN) Sentry.init({ dsn: window.SENTRY_DSN, tracesSampleRate: 0.1, environment: location.hostname.includes('github.io')?'prod':'dev' }); }catch(_){}

var App = (function(){
  const $ = id => document.getElementById(id);
  const esc = s => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  let armadaGrupFilter='all', armadaTipeFilter='all';

  function rupiah(n){ return 'Rp'+Number(n||0).toLocaleString('id-ID'); }
  function vinMask(v){ if(!v) return '—'; return v.slice(0,6)+'••••'+v.slice(-4); }
  function badgeHtml(meta){ return `<span class="badge" style="color:${meta.color};background:${meta.bg};border-color:${meta.border}">${meta.label}</span>`; }
  function vehicleBadge(s){ return badgeHtml({meta:STATUS_META[s]||STATUS_META.normal}); }
  function repairBadge(s){ return badgeHtml({meta:REPAIR_META[s]||REPAIR_META.pending}); }
  function softBadge(txt,color){ return `<span class="badge-soft" style="background:${color}15;color:${color};border:1px solid ${color}40">${esc(txt)}</span>`; }
  function toast(msg){ const t=$('toast'); if(!t) return; t.textContent=msg; t.classList.add('show'); clearTimeout(t._timer); t._timer=setTimeout(()=>t.classList.remove('show'),2600); }
  function toastErr(msg,err){ try{ if(err) Sentry.captureException(err);}catch(_){ } toast(msg); }
  function grupInfo(tipe){ const vt=VEHICLE_TYPES.find(x=>x.id===tipe); return vt?{grup:vt.grup,icon:vt.icon,label:vt.label}:{grup:'lainnya',icon:'🚗',label:tipe}; }
  function closeModal(){ $('modal').classList.remove('open'); }

  function activate(pageId){
    if(!pageId || !document.getElementById('page-'+pageId)) pageId='executive';
    document.querySelectorAll('.page').forEach(p=> p.classList.toggle('active', p.id==='page-'+pageId));
    document.querySelectorAll('.nav-link').forEach(n=> n.classList.toggle('active', n.dataset.page===pageId));
    // auto-expand parent group of active link & ensure visible
    try{
      const activeLink=document.querySelector('.nav-link[data-page="'+pageId+'"]');
      if(activeLink){
        const groupItems=activeLink.closest('.nav-group-items');
        if(groupItems){
          const group=groupItems.previousElementSibling;
          if(group && group.classList.contains('nav-group') && group.classList.contains('collapsed')){
            group.classList.remove('collapsed');
            group.setAttribute('aria-expanded','true');
            groupItems.style.maxHeight='800px';
          }
          try{ activeLink.scrollIntoView({block:'nearest', inline:'nearest'}); }catch(_){}
        }
      }
    }catch(_){}
    // persist & hash
    try{ localStorage.setItem('bf_page', pageId); }catch(e){}
    try{ if(location.hash !== '#'+pageId) history.replaceState(null,'','#'+pageId); }catch(e){}
    const titles={
      executive:['Dashboard <span>Executive</span>','Enterprise ERP — 32 armada · 16 tipe · 3 cabang · Revenue vs Target'],
      'master-kendaraan':['Master <span>Kendaraan</span>','32 armada · VIN mask · histori WO — 16 tipe dalam 4 grup'],
      'master-pelanggan':['Master <span>Pelanggan</span>','7 pelanggan · Perorangan/PT/Koperasi/Instansi · NPWP/NIK · Tier & Piutang'],
      'master-supplier':['Master <span>Supplier</span>','6 vendor · Termin NET/COD · Rating · Hutang'],
      'master-sparepart':['Master <span>Sparepart</span>','12 SKU · FIFO HPP · Stok per gudang · Min-stock alert'],
      'master-layanan':['Master <span>Layanan</span>','11 paket jasa · Estimasi jam · Harga jasa'],
      'master-cabang':['Master <span>Cabang & Gudang</span>','3 cabang · 7 gudang · Manager & NPWP'],
      'master-user':['User & <span>Hak Akses</span>','6 user · RBAC · Super Admin → Auditor'],
      'crm':['CRM <span>360°</span>','Pelanggan 360° · Loyalty · Reminder servis berkala'],
      'crm-booking':['CRM <span>Booking</span>','4 booking · WA/Telp/Aplikasi · Antrian bengkel'],
      'crm-komplain':['CRM <span>Komplain</span>','2 kasus · Investigasi & kompensasi · CSAT/NPS'],
      'erp-wo':['Work Order <span>/ SPK</span>','5 WO · Progress · Kanban · Cabang & bayar'],
      'erp-estimasi':['Estimasi <span>& Quotation</span>','Rincian jasa+part+PPN11%+diskon tier → WO'],
      'erp-qc':['QC <span>Checklist</span>','80+ poin · Kepala Bengkel approve · Foto dokumentasi'],
      'ecu':['ECU <span>Diagnostics</span>','16 tipe · Full UDS 0x10/0x22/0x2E/0x31/0x27 · HV Battery'],
      'armada':['Armada <span>(Legacy)</span>','32 kendaraan · Filter grup & tipe — legacy view'],
      'laporan':['Laporan <span>Perbaikan</span>','Legacy — 8 laporan · auto-detect ELM327'],
      'inv-stok':['Inventory <span>Stok</span>','Stok real-time · 7 gudang · FIFO · Kartu stok'],
      'inv-po':['Inventory <span>Pembelian</span>','4 PO · Request → Approve → Dikirim → GR'],
      'inv-gr':['Inventory <span>Penerimaan</span>','GR & QC · Transfer antar gudang'],
      'inv-opname':['Inventory <span>Opname</span>','Stock opname · Selisih · Jurnal penyesuaian'],
      'hrd-karyawan':['HRD <span>Karyawan</span>','7 karyawan · NIK · Gaji · Tunjangan · BPJS'],
      'hrd-absensi':['HRD <span>Absensi & Cuti</span>','Harian · Lembur · Cuti 12 hari/tahun'],
      'hrd-payroll':['HRD <span>Payroll</span>','Brutto → BPJS + PPh21 → Netto · THR'],
      'hrd-kpi':['HRD <span>KPI</span>','WO selesai · On-time · CSAT · Produktivitas'],
      'acc-coa':['Accounting <span>COA</span>','16 akun PSAK 4-digit · Saldo D/K'],
      'acc-jurnal':['Accounting <span>Jurnal</span>','5 jurnal double-entry · Buku besar'],
      'acc-apar':['Accounting <span>Hutang/Piutang</span>','AP 3 · AR 4 · Aging schedule'],
      'acc-aset':['Accounting <span>Aset Tetap</span>','3 aset · Penyusutan garis lurus'],
      'acc-pajak':['Accounting <span>Pajak</span>','PPN 11% Keluaran/Masukan · PPh21 e-Bupot'],
      'laporan-eksekutif':['Laporan <span>Eksekutif</span>','Laba Rugi · Neraca · Arus Kas · Audit Trail'],
      'laporan-operasional':['Laporan <span>Operasional</span>','WO · Inventory · HRD summary'],
      'mekanik':['Tim <span>Mekanik</span>','Legacy — 7 mekanik · Performa'],
      'analitik':['Analitik <span>Legacy</span>','Sebaran tipe & kerusakan'],
      'billing':['Billing <span>Pro</span>','Free vs Pro · Midtrans Snap · PPN 11%']
    };
    const t=titles[pageId]||titles.executive;
    $('pageTitle').innerHTML=t[0];
    $('pageSub').textContent=t[1];
    render(pageId); setTimeout(applyRBAC, 80);
    $('main').scrollTop=0;
    window.scrollTo(0,0);
  }

  function render(pageId){
    const store=getStore();
    const map={
      executive: renderExecutive,
      'master-kendaraan': renderMasterKendaraan,
      'master-pelanggan': renderMasterPelanggan,
      'master-supplier': renderMasterSupplier,
      'master-sparepart': renderMasterSparepart,
      'master-layanan': renderMasterLayanan,
      'master-cabang': renderMasterCabang,
      'master-user': renderMasterUser,
      'crm': renderCrm,
      'crm-booking': renderCrmBooking,
      'crm-komplain': renderCrmKomplain,
      'erp-wo': renderErpWo,
      'erp-estimasi': renderErpEstimasi,
      'erp-qc': renderErpQc,
      'ecu': renderEcu,
      'armada': renderArmada,
      'laporan': renderLaporan,
      'inv-stok': renderInvStok,
      'inv-po': renderInvPo,
      'inv-gr': renderInvGr,
      'inv-opname': renderInvOpname,
      'hrd-karyawan': renderHrdKaryawan,
      'hrd-absensi': renderHrdAbsensi,
      'hrd-payroll': renderHrdPayroll,
      'hrd-kpi': renderHrdKpi,
      'acc-coa': renderAccCoa,
      'acc-jurnal': renderAccJurnal,
      'acc-apar': renderAccApar,
      'acc-aset': renderAccAset,
      'acc-pajak': renderAccPajak,
      'laporan-eksekutif': renderLaporanEksekutif,
      'laporan-operasional': renderLaporanOperasional,
      'mekanik': renderMekanik,
      'analitik': renderAnalitik,
      'billing': renderBilling
    };
    const fn=map[pageId];
    if(fn) fn(store);
  }

  // ---------- Tracer helpers (legacy preserved) ----------
  function buildTraceHtml(path, failedModuls){
    return path.map(name=>{
      const key=name.toLowerCase().replace(/[^a-z0-9]/g,'');
      const isFailed = failedModuls.has(name.toLowerCase()) || failedModuls.has(key) || Array.from(failedModuls).some(f=> name.toLowerCase().includes(f));
      const cls=isFailed?'failed':'ok';
      return `<div class="trace-step ${cls}" data-modul="${esc(name)}" style="cursor:pointer" onclick="window.open('../packages/core/system-flow/component.html?modul=${encodeURIComponent(name)}','_blank')"><span class="trace-dot">${isFailed?'🔴':'🟢'}</span><span class="trace-name">${esc(name)}</span><span class="trace-arrow">→</span></div>`;
    }).join('');
  }
  function showTraceAnimation(vehicle, result){
    const panel=$('autoPanel'); const out=$('autoResult');
    if(!panel||!out) return;
    panel.style.display='block';
    const gi=grupInfo(vehicle.tipe); const tLabel=tipeLabel(vehicle.tipe);
    const agent = result.sehat ? null : runMultiAgent(result.dtc, vehicle.tipe);
    const failedSet = result.sehat ? new Set() : new Set(result.details.map(d=>d.komponen.toLowerCase()).concat(result.details.map(d=>d.modul).map(m=>m.toLowerCase())));
    let html=`<div style="display:flex;gap:10px;align-items:center;margin-bottom:12px"><span style="font-size:1.6rem">${gi.icon}</span><div><div style="font-weight:800">${esc(vehicle.nama)} — ${esc(tLabel)} (${esc(grupLabel(gi.grup))})</div><div style="color:var(--muted);font-size:.8rem">${esc(vehicle.nopol)} · ${vehicle.tahun} · ${STATUS_META[vehicle.status].label}</div></div></div>`;
    html+=`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px"><div class="kpi" style="padding:12px"><div class="kpi-label">RPM</div><div class="kpi-value" style="font-size:1.3rem">${result.live.rpm}</div></div><div class="kpi" style="padding:12px"><div class="kpi-label">Speed</div><div class="kpi-value" style="font-size:1.3rem">${result.live.speed} km/h</div></div><div class="kpi" style="padding:12px"><div class="kpi-label">Temp</div><div class="kpi-value" style="font-size:1.3rem">${result.live.temp}°C</div></div><div class="kpi" style="padding:12px"><div class="kpi-label">Throttle</div><div class="kpi-value" style="font-size:1.3rem">${result.live.throttle}%</div></div></div>`;
    html+=`<div class="trace-grid"><div class="trace-col"><div class="trace-head">🔧 Jalur Mesin <span style="color:var(--muted);font-weight:400;font-size:.7rem">klik modul</span></div><div class="trace-path">${buildTraceHtml(TRACE_PATH.engine, failedSet)}</div></div><div class="trace-col"><div class="trace-head">⚡ Jalur Electrical <span style="color:var(--muted);font-weight:400;font-size:.7rem">klik modul</span></div><div class="trace-path">${buildTraceHtml(TRACE_PATH.electrical, failedSet)}</div></div></div>`;
    if(result.sehat){
      html+=`<div style="background:#052e16;border:1px solid #22c55e;border-radius:12px;padding:14px;margin-top:12px;display:flex;gap:12px;align-items:center"><span style="font-size:1.6rem">✅</span><div><div style="font-weight:800;color:#22c55e">Tidak ada masalah — semua modul hijau</div><div style="color:var(--muted);font-size:.82rem">Tracer melewati 19 modul tanpa hambatan. Siap jalan.</div></div></div>`;
    } else {
      html+=`<div style="background:#450a0a;border:1px solid #ef4444;border-radius:12px;padding:14px;margin-top:12px"><div style="font-weight:800;color:#f87171;margin-bottom:8px">🔴 ${result.dtc.length} DTC — modul MERAH terdeteksi, Multi-Agent analisa</div>`;
      result.details.forEach(d=>{ html+=`<div style="background:rgba(0,0,0,.25);border-radius:8px;padding:10px;margin-bottom:8px;border-left:4px solid ${d.modul==='engine'?'#f59e0b':'#38bdf8'}"><div style="font-weight:800">${esc(d.code)} — ${esc(d.skenario)} <span style="color:var(--muted);font-weight:600">(${esc(d.komponen)} · ${esc(d.modul)})</span></div><div style="color:var(--muted);font-size:.82rem;margin-top:4px">${esc(d.diagnostik)}</div></div>`; });
      html+=`</div>`;
      html+=`<div style="margin-top:12px"><div style="font-weight:800;margin-bottom:8px">🤖 Multi-Agent AI — 5 agen membaca bersamaan</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px">`;
      agent.agents.forEach(a=>{ html+=`<div style="background:var(--navy-900);border:1px solid var(--line-strong);border-left:4px solid ${a.warna};border-radius:10px;padding:10px"><div style="font-weight:800;font-size:.85rem;color:${a.warna}">${esc(a.nama)}</div><div style="color:var(--muted);font-size:.68rem;letter-spacing:.6px;text-transform:uppercase">${esc(a.peran)}</div><div style="font-size:.82rem;margin-top:6px;line-height:1.4">${esc(a.ringkas)}</div></div>`; });
      html+=`</div><div style="background:var(--navy-900);border:1px dashed #a78bfa;border-radius:10px;padding:12px;margin-top:10px;white-space:pre-wrap;font-size:.85rem;line-height:1.6">${esc(agent.solusi)}</div></div>`;
    }
    html+=`<div style="text-align:center;margin-top:12px"><a href="../packages/core/system-flow/auto-trace.html?tipe=${encodeURIComponent(vehicle.tipe)}&nopol=${encodeURIComponent(vehicle.nopol)}" target="_blank" style="color:#38bdf8;font-size:.82rem">↗ Tracer full-screen + 3D realistis</a> · <a href="../packages/core/system-flow/index-3d-v2.html?tipe=${encodeURIComponent(vehicle.tipe)}" target="_blank" style="color:#fbbf24;font-size:.82rem">🎮 Buka 3D per-kendaraan</a></div>`;
    out.innerHTML=html;
    setTimeout(()=> animateTracer(failedSet), 120);
    out.scrollIntoView({behavior:'smooth', block:'center'});
  }
  function animateTracer(failedSet){
    const steps = document.querySelectorAll('.trace-step');
    let i=0; function next(){ if(i>=steps.length) return; steps[i].classList.add('tracing'); setTimeout(()=>{ steps[i].classList.remove('tracing'); if(steps[i].classList.contains('failed')) steps[i].classList.add('pulse'); i++; next(); }, 180); } next();
  }

  // ========= EXECUTIVE =========
  function renderExecutive(store){
    const lap=SEED_LAPORAN.eksekutif;
    const pct=Math.round(lap.revenue/lap.target*100);
    const totalPiutang = SEED_PELANGGAN.reduce((a,c)=>a+c.piutang,0);
    const totalHutang = SEED_SUPPLIER.reduce((a,s)=>a+s.hutang,0);
    const stokKritis = SEED_SPAREPART.filter(p=>p.stok<=p.min).length;
    const woTotal=SEED_WO.length, woSelesai=SEED_WO.filter(w=>w.status==='Selesai').length;
    $('execKpi').innerHTML=`
      <div class="kpi k-sky"><div class="kpi-ico">💰</div><div class="kpi-label">Revenue Des (MTD)</div><div class="kpi-value">${rupiah(lap.revenue)}</div><div class="kpi-sub">Target ${rupiah(lap.target)} · ${pct}%</div><div class="kpi-trend up">▲ +12.4% vs Nov</div></div>
      <div class="kpi k-green"><div class="kpi-ico">📈</div><div class="kpi-label">Gross Profit</div><div class="kpi-value">${rupiah(lap.gross)}</div><div class="kpi-sub">Margin ${lap.margin}% · Laba bersih ${rupiah(SEED_LAPORAN.keuangan.labaBersih)}</div><div class="kpi-trend up">▲ +8.1%</div></div>
      <div class="kpi k-amber"><div class="kpi-ico">📋</div><div class="kpi-label">Work Orders</div><div class="kpi-value">${woTotal}</div><div class="kpi-sub">${woSelesai} selesai · ${woTotal-woSelesai} aktif · Utilisasi ${lap.utilization}%</div><div class="kpi-trend up">On-time ${lap.cac? '—' : ''} 88%</div></div>
      <div class="kpi k-red"><div class="kpi-ico">⚠️</div><div class="kpi-label">Stok Kritis & AP</div><div class="kpi-value">${stokKritis}</div><div class="kpi-sub">${stokKritis} SKU ≤ min · Hutang ${rupiah(totalHutang)}</div><div class="kpi-trend down">▼ Perlu PO JPN 12.4jt</div></div>
      <div class="kpi k-purple"><div class="kpi-ico">👥</div><div class="kpi-label">Pelanggan & Piutang</div><div class="kpi-value">7</div><div class="kpi-sub">Piutang ${rupiah(totalPiutang)} · CSAT ${lap.csat}/5</div><div class="kpi-trend up">Platinum 3 · Gold 2</div></div>
      <div class="kpi k-indigo"><div class="kpi-ico">🏢</div><div class="kpi-label">Cabang & Armada</div><div class="kpi-value">32</div><div class="kpi-sub">16 tipe · 3 cabang · 7 gudang · 7 karyawan</div></div>
    `;
    $('execAlert').innerHTML=`<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><span style="font-size:1.4rem">⚠️</span><div style="flex:1;min-width:220px"><div style="font-weight:800">Perlu Tindakan Hari Ini (3)</div><div style="color:var(--muted);font-size:.80rem">1) PO-20261226-002 Alphard JPN <b>menunggu approve HO</b> (Rp19.4jt, ETA 5 Jan) — agar WO Alphard B 3030 SA bisa lanjut. 2) Stok <b>Harness Angkot 0</b> (min 3) — WO Angkot B 2121 RC pending. 3) <b>Payroll Des 2026 masih Draft</b> — closing sebelum 31 Des.</div></div><button class="btn sm amber" onclick="App.activate('inv-po')">Approve PO →</button><button class="btn sm outline" onclick="App.activate('hrd-payroll')">Closing Payroll →</button></div>`;

    const revPct = Math.round(lap.revenue/lap.target*100);
    $('execRevBar').innerHTML=`<div class="bar-row"><div class="bar-label">Revenue</div><div class="bar-track"><div class="bar-fill green" style="width:${revPct}%"></div></div><div class="bar-val">${revPct}%</div></div><div class="bar-row"><div class="bar-label">Laba Kotor</div><div class="bar-track"><div class="bar-fill amber" style="width:${lap.margin*2}%"></div></div><div class="bar-val">${lap.margin}%</div></div>`;
    $('execRevFill').style.width=revPct+'%';
    $('execRevMetaL').textContent=`${rupiah(lap.revenue)} / ${rupiah(lap.target)}`;
    $('execRevMetaR').textContent=revPct+'% tercapai (3 hari sisa)';
    $('execUtil').innerHTML=`<div class="bar-row"><div class="bar-label">WO Aktif / Kapasitas</div><div class="bar-track"><div class="bar-fill" style="width:${lap.utilization}%"></div></div><div class="bar-val">${lap.utilization}%</div></div><div style="color:var(--muted);font-size:.74rem;margin-top:6px">Kapasitas 10 WO/hari · Hari ini 7 WO aktif · 3 slot kosong</div>`;
    $('execOnTime').textContent='88%';
    $('execCsat').textContent='4.6 / 5.0';

    // Aging ringkas
    $('execAging').innerHTML=`
      <div class="bar-row"><div class="bar-label">Piutang ${rupiah(totalPiutang)}</div><div class="bar-track"><div class="bar-fill amber" style="width:68%"></div></div><div class="bar-val">68%</div></div>
      <div class="bar-row"><div class="bar-label">Hutang ${rupiah(totalHutang)}</div><div class="bar-track"><div class="bar-fill red" style="width:55%"></div></div><div class="bar-val">55%</div></div>
      <div style="color:var(--muted);font-size:.74rem;margin-top:8px">AR terbesar: PT Sinar Armada 45.2jt · AP terbesar: Alphard JPN 19.4jt (belum jatuh tempo)</div>
    `;
    // Stok kritis
    const kritis = SEED_SPAREPART.filter(p=>p.stok<=p.min).slice(0,5);
    $('execStokKritis').innerHTML=kritis.map(p=>{
      const pct = p.min? Math.round(p.stok/p.min*100):0;
      const cls = p.stok===0?'red':pct<50?'amber':'green';
      return `<div class="bar-row"><div class="bar-label" title="${esc(p.nama)}">${esc(p.sku)}<span style="color:var(--muted);font-weight:400"> ${esc(p.nama.slice(0,22))}</span></div><div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.min(100,pct)}%"></div></div><div class="bar-val">${p.stok}/${p.min}</div></div>`;
    }).join('')||'<div class="empty">Semua stok aman.</div>';

    const gCounts=grupCounts(store);
    const grupOrder=Object.keys(GRUP_META);
    $('execFleet').innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:12px">${grupOrder.map(g=>{
      const meta=GRUP_META[g]; const n=gCounts[g]||0;
      return `<div class="mini-kpi" style="border-left:3px solid ${meta.color}"><div class="label">${meta.icon} ${meta.label}</div><div class="val">${n}</div><div class="sub">${VEHICLE_TYPES.filter(t=>t.grup===g).length} tipe</div></div>`;
    }).join('')}</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${Object.entries(STATUS_META).map(([k,meta])=>{
      const n=store.vehicles.filter(v=>v.status===k).length;
      return `<div style="background:var(--navy-900);border:1px solid var(--line);border-radius:10px;padding:10px;text-align:center"><div style="font-size:.68rem;color:var(--muted);letter-spacing:.8px;text-transform:uppercase">${meta.label}</div><div style="font-size:1.4rem;font-weight:800;color:${meta.color}">${n}</div></div>`;
    }).join('')}</div>`;
  }

  // ========= MASTER KENDARAAN =========
  function renderMasterKendaraan(store){
    // Reuse armada logic but with VIN + pelanggan link
    const grups=['all',...Object.keys(GRUP_META)];
    const gEl=$('grupFilters'), tEl=$('tipeFilters');
    if(gEl) gEl.innerHTML=grups.map(g=>{
      const label=g==='all'?'Semua Grup':GRUP_META[g].label; const icon=g==='all'?'🌐':GRUP_META[g].icon;
      const active=armadaGrupFilter===g?'active':'';
      return `<span class="chip ${active}" data-grup="${g}">${icon} ${label}</span>`;
    }).join('');
    const tipesInGrup=armadaGrupFilter==='all'?VEHICLE_TYPES:VEHICLE_TYPES.filter(t=>t.grup===armadaGrupFilter);
    if(tEl) tEl.innerHTML=['all',...tipesInGrup.map(t=>t.id)].map(t=>{
      const label=t==='all'?'Semua Tipe':tipeLabel(t); const active=armadaTipeFilter===t?'active':'';
      return `<span class="chip ${active}" data-tipe="${t}">${esc(label)}</span>`;
    }).join('');
    document.querySelectorAll('#grupFilters [data-grup]').forEach(el=> el.addEventListener('click', ()=>{ armadaGrupFilter=el.dataset.grup; armadaTipeFilter='all'; renderMasterKendaraan(getStore()); }));
    document.querySelectorAll('#tipeFilters [data-tipe]').forEach(el=> el.addEventListener('click', ()=>{ armadaTipeFilter=el.dataset.tipe; renderMasterKendaraan(getStore()); }));
    let list=store.vehicles;
    if(armadaGrupFilter!=='all') list=list.filter(v=>{ const vt=VEHICLE_TYPES.find(x=>x.id===v.tipe); return vt&&vt.grup===armadaGrupFilter; });
    if(armadaTipeFilter!=='all') list=list.filter(v=>v.tipe===armadaTipeFilter);
    const countEl=$('vehicleCount'); if(countEl) countEl.textContent=store.vehicles.length;
    // pelanggan map: cari pelanggan yang punya kendaraan id ini
    function pelangganOf(vid){
      const c=SEED_PELANGGAN.find(c=> c.kendaraan.includes(vid));
      return c? c.nama : '<span style="color:var(--muted)">— Belum link</span>';
    }
    $('vehicleTableBody').innerHTML=list.map(v=>{
      const gi=grupInfo(v.tipe);
      const isAud = getRole().role==='Auditor'; const vinDisp = isAud ? esc(vinMask(v.vin)) : esc(v.vin); const vinTitle = isAud ? 'VIN masked untuk Auditor (RLS)' : esc(v.vin); return `<tr class="tr-hover"><td><div class="td-strong">${esc(v.nama)}</div><div class="td-sub">${esc(v.nopol)} · ${v.tahun} · ${Number(v.km).toLocaleString('id-ID')} km</div></td><td><div class="td-strong" style="font-size:.8rem">${esc(tipeLabel(v.tipe))}</div><div class="td-sub">${gi.icon} ${esc(grupLabel(gi.grup))}</div></td><td class="td-mono" title="${vinTitle}">${vinDisp}</td><td>${Number(v.km).toLocaleString('id-ID')}</td><td style="font-size:.80rem">${pelangganOf(v.id)}</td><td>${vehicleBadge(v.status)}</td><td><div style="display:flex;gap:6px"><button class="btn xs outline" onclick="App.showVehicle('${v.id}')">Detail</button><button class="btn xs amber" data-scan2="${esc(v.id)}">🔍 Tracer</button></div></td></tr>`;
    }).join('')||'<tr><td colspan="7"><div class="empty"><div class="ico">🔍</div>Tidak ada kendaraan di filter ini.</div></td></tr>';
    document.querySelectorAll('[data-scan2]').forEach(b=> b.addEventListener('click', ()=> triggerAutoDetect(getStore(), b.dataset.scan2)));
  }
  function showVehicle(id){
    const store=getStore(); const v=store.vehicles.find(x=>x.id===id); if(!v) return;
    const gi=grupInfo(v.tipe);
    const pelanggan=SEED_PELANGGAN.find(c=>c.kendaraan.includes(id));
    const wo=SEED_WO.filter(w=> w.nopol===v.nopol);
    const hv=HV_BATTERY_SEED[id];
    $('modalBody').innerHTML=`
      <h3>${esc(v.nama)} — ${esc(v.nopol)}</h3>
      <div class="sub">${esc(tipeLabel(v.tipe))} · ${gi.icon} ${esc(grupLabel(gi.grup))} · ${v.tahun} · VIN ${esc(v.vin)} · KM ${Number(v.km).toLocaleString('id-ID')}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">
        <div class="mini-kpi"><div class="label">Status</div><div class="val" style="color:${STATUS_META[v.status].color}">${STATUS_META[v.status].label}</div><div class="sub">${esc(v.nopol)}</div></div>
        <div class="mini-kpi"><div class="label">Pelanggan</div><div class="val" style="font-size:.9rem">${pelanggan?esc(pelanggan.nama):'—'}</div><div class="sub">${pelanggan?esc(pelanggan.tier):'Belum ada'}</div></div>
      </div>
      ${hv? `<div class="panel" style="margin:0 0 12px;padding:12px"><div class="panel-title" style="font-size:.85rem"><span class="ico">🔋</span> HV Battery — ${hv.v}V · SOC ${hv.soc}% · SOH ${hv.soh}% · Δ ${hv.delta}mV</div><div style="color:var(--muted);font-size:.76rem">Health: ${hv.health} · Cycles ${hv.cycles} · ${hv.kwh}kWh · Tmax ${hv.tmax}°C</div></div>`:''}
      <div style="margin-bottom:10px"><b>Work Order terkait (${wo.length})</b></div>
      ${wo.length? wo.map(w=> `<div style="background:var(--navy-900);border:1px solid var(--line);border-radius:10px;padding:10px;margin-bottom:8px"><div style="font-weight:700">${esc(w.id)} — ${esc(w.layanan)}</div><div style="color:var(--muted);font-size:.76rem">${esc(w.status)} · ${esc(w.mekanik)} · ${rupiah(w.biaya)} · ${esc(w.bayar)}</div></div>`).join('') : '<div class="empty" style="padding:12px">Belum ada WO — histori kosong.</div>'}
      <div class="modal-actions"><button class="btn outline" onclick="App.closeModal()">Tutup</button><button class="btn amber" onclick="App.toast('Buka 3D & tracer untuk '+ '${esc(v.tipe)}'); window.open('../packages/core/system-flow/index-3d-v2.html?tipe=${encodeURIComponent(v.tipe)}','_blank')">🎮 Buka 3D</button><button class="btn green" onclick="App.toast('Tracer '+ '${esc(v.nama)}'); App.closeModal(); document.querySelector('[data-scan2=&quot;${v.id}&quot;]')?.click()">🔍 Tracer</button></div>
    `;
    $('modal').classList.add('open');
  }

  // ========= MASTER PELANGGAN =========
  function renderMasterPelanggan(){
    const totalPiutang=SEED_PELANGGAN.reduce((a,c)=>a+c.piutang,0);
    const totalLifetime=SEED_PELANGGAN.reduce((a,c)=>a+c.lifetime,0);
    $('pelangganKpi').innerHTML=`
      <div class="kpi k-sky"><div class="kpi-label">Total Pelanggan</div><div class="kpi-value">${SEED_PELANGGAN.length}</div><div class="kpi-sub">Platinum 3 · Gold 2 · Reguler 1</div></div>
      <div class="kpi k-amber"><div class="kpi-label">Total Piutang</div><div class="kpi-value" style="font-size:1.35rem">${rupiah(totalPiutang)}</div><div class="kpi-sub">AR 4 invoice aktif</div></div>
      <div class="kpi k-green"><div class="kpi-label">Lifetime Value</div><div class="kpi-value" style="font-size:1.35rem">${rupiah(totalLifetime)}</div><div class="kpi-sub">Rata ${rupiah(Math.round(totalLifetime/SEED_PELANGGAN.length))}/pelanggan</div></div>
      <div class="kpi k-purple"><div class="kpi-label">CSAT Rata</div><div class="kpi-value">4.6</div><div class="kpi-sub">NPS 7-10 · Platinum paling loyal</div></div>
    `;
    const q=($('pelangganSearch')?.value||'').toLowerCase();
    let list=SEED_PELANGGAN;
    if(q) list=list.filter(c=> `${c.nama} ${c.npwp} ${c.nik} ${c.telp}`.toLowerCase().includes(q));
    $('pelangganTable').innerHTML=list.map(c=>{
      const tierColor=c.tier==='Platinum'?'#eab308':c.tier==='Gold'?'#f59e0b':c.tier==='Silver'?'#94a3b8':'#64748b';
      return `<tr class="tr-hover"><td><div class="td-strong">${esc(c.nama)}</div><div class="td-sub">${esc(c.alamat.slice(0,42))}</div></td><td>${softBadge(c.tipe, c.tipe==='Perusahaan'?'#38bdf8':c.tipe==='Instansi'?'#22c55e':'#a78bfa')}</td><td class="td-mono" style="font-size:.74rem">${esc(c.npwp!=='-'?c.npwp:c.nik)}<div class="td-sub">${esc(c.npwp!=='-'?'NPWP':'NIK')}</div></td><td><div class="td-strong" style="font-size:.80rem">${esc(c.telp)}</div><div class="td-sub">${esc(c.email)}</div></td><td><span class="badge" style="color:${tierColor};background:${tierColor}14;border-color:${tierColor}60">${c.tier}</span><div class="td-sub">Disc ${c.disc}%</div></td><td style="text-align:center">${c.kendaraan.length} unit<div class="td-sub">${c.kendaraan.join(', ')}</div></td><td style="color:${c.piutang>10000000?'#f87171':'var(--text)'};font-weight:700">${rupiah(c.piutang)}</td><td>${rupiah(c.lifetime)}</td><td><button class="btn xs outline" onclick="App.showPelanggan('${c.id}')">360°</button></td></tr>`;
    }).join('');
    const el=$('pelangganSearch'); if(el && !el._bound){ el._bound=true; el.addEventListener('input', renderMasterPelanggan); }
  }
  function showPelanggan(id){
    const c=SEED_PELANGGAN.find(x=>x.id===id); if(!c) return;
    const store=getStore();
    const kends = store.vehicles.filter(v=> c.kendaraan.includes(v.id));
    const wo = SEED_WO.filter(w=> c.kendaraan.some(vid=> store.vehicles.find(v=>v.id===vid)?.nopol===w.nopol));
    $('modalBody').innerHTML=`
      <h3>${esc(c.nama)} <span style="font-weight:600;color:var(--muted);font-size:.85rem">— ${esc(c.tier)} · Disc ${c.disc}%</span></h3>
      <div class="sub">${esc(c.tipe)} · ${esc(c.alamat)} · ${esc(c.telp)} · ${esc(c.email)}<br>NPWP/NIK: ${esc(c.npwp!=='-'?c.npwp:c.nik)} · CSAT ${c.csat}/5 · Last service ${esc(c.lastService)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:12px">
        <div class="mini-kpi"><div class="label">Piutang</div><div class="val" style="font-size:1rem">${rupiah(c.piutang)}</div></div>
        <div class="mini-kpi"><div class="label">Lifetime</div><div class="val" style="font-size:1rem">${rupiah(c.lifetime)}</div></div>
        <div class="mini-kpi"><div class="label">Kendaraan</div><div class="val">${c.kendaraan.length}</div><div class="sub">${kends.map(k=>k.nopol).join(', ')}</div></div>
      </div>
      <div style="margin-bottom:8px;font-weight:700">Kendaraan (${kends.length})</div>
      ${kends.map(v=> `<div style="background:var(--navy-900);border:1px solid var(--line);border-radius:10px;padding:9px;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center"><div><div style="font-weight:700">${esc(v.nama)}</div><div style="color:var(--muted);font-size:.74rem">${esc(v.nopol)} · ${esc(tipeLabel(v.tipe))} · ${v.tahun} · ${Number(v.km).toLocaleString('id-ID')}km</div></div>${vehicleBadge(v.status)}</div>`).join('')||'<div class="empty" style="padding:10px">Tidak ada kendaraan.</div>'}
      <div style="margin:10px 0 8px;font-weight:700">Work Order terkait</div>
      ${wo.map(w=> `<div style="background:var(--navy-900);border:1px solid var(--line);border-radius:10px;padding:9px;margin-bottom:6px"><div style="font-weight:700">${esc(w.id)}</div><div style="color:var(--muted);font-size:.76rem">${esc(w.layanan)} · ${esc(w.status)} · ${rupiah(w.biaya)}</div></div>`).join('')||'<div class="empty" style="padding:10px">Belum ada WO.</div>'}
      <div class="modal-actions"><button class="btn outline" onclick="App.closeModal()">Tutup</button><button class="btn green" onclick="App.toast('WA ke ${esc(c.telp)} — template reminder servis'); App.closeModal()">💬 WA Broadcast</button></div>
    `;
    $('modal').classList.add('open');
  }

  // ========= MASTER SUPPLIER =========
  function renderMasterSupplier(){
    const hutang=SEED_SUPPLIER.reduce((a,s)=>a+s.hutang,0);
    $('supplierKpi').innerHTML=`
      <div class="kpi k-sky"><div class="kpi-label">Total Supplier</div><div class="kpi-value">${SEED_SUPPLIER.length}</div><div class="kpi-sub">OEM · Oli · Ban · HV</div></div>
      <div class="kpi k-red"><div class="kpi-label">Total Hutang</div><div class="kpi-value" style="font-size:1.35rem">${rupiah(hutang)}</div><div class="kpi-sub">AP 3 invoice · JPN terbesar</div></div>
      <div class="kpi k-green"><div class="kpi-label">Rating Rata</div><div class="kpi-value">4.6</div><div class="kpi-sub">JPN 4.9 tertinggi</div></div>
      <div class="kpi k-amber"><div class="kpi-label">Termin</div><div class="kpi-value" style="font-size:1rem">NET 14-60</div><div class="kpi-sub">COD 1 · NET 30 mayoritas</div></div>
    `;
    $('supplierTable').innerHTML=SEED_SUPPLIER.map(s=>`
      <tr class="tr-hover"><td><div class="td-strong">${esc(s.nama)}</div><div class="td-sub">${esc(s.alamat)}</div></td><td>${softBadge(s.kategori,'#38bdf8')}</td><td><div class="td-strong" style="font-size:.80rem">${esc(s.kontak)}</div><div class="td-sub">${esc(s.email)}</div></td><td><span class="badge" style="color:#fbbf24;background:#422006;border-color:#f59e0b">${esc(s.termin)}</span></td><td>⭐ ${s.rating}</td><td style="font-weight:700;color:${s.hutang>50000000?'#f87171':'var(--text)'}">${rupiah(s.hutang)}</td><td><button class="btn xs outline" onclick="App.toast('PO ke ${esc(s.nama)} — termin ${esc(s.termin)}')">Buat PO</button></td></tr>
    `).join('');
  }

  // ========= MASTER SPAREPART =========
  function renderMasterSparepart(){
    const totalNilai=SEED_SPAREPART.reduce((a,p)=>a+p.hpp*p.stok,0);
    const kritis=SEED_SPAREPART.filter(p=>p.stok<=p.min).length;
    const fast=SEED_SPAREPART.filter(p=>p.fast).length;
    $('sparepartKpi').innerHTML=`
      <div class="kpi k-sky"><div class="kpi-label">Total SKU</div><div class="kpi-value">${SEED_SPAREPART.length}</div><div class="kpi-sub">Fast ${fast} · Slow ${SEED_SPAREPART.length-fast}</div></div>
      <div class="kpi k-green"><div class="kpi-label">Nilai Persediaan</div><div class="kpi-value" style="font-size:1.25rem">${rupiah(totalNilai)}</div><div class="kpi-sub">HPP × stok · FIFO</div></div>
      <div class="kpi k-red"><div class="kpi-label">Stok Kritis</div><div class="kpi-value">${kritis}</div><div class="kpi-sub">${kritis} SKU ≤ min · Perlu PO</div></div>
      <div class="kpi k-amber"><div class="kpi-label">Margin Rata</div><div class="kpi-value">~27%</div><div class="kpi-sub">Jual - HPP vs HPP</div></div>
    `;
    const q=($('partSearch')?.value||'').toLowerCase();
    const kat=$('partKategori')?.value||'all';
    let list=SEED_SPAREPART;
    if(q) list=list.filter(p=> `${p.sku} ${p.nama} ${p.kategori}`.toLowerCase().includes(q));
    if(kat!=='all') list=list.filter(p=> p.kategori===kat);
    $('sparepartTable').innerHTML=list.map(p=>{
      const margin=Math.round((p.jual-p.hpp)/p.hpp*100);
      const status=p.stok===0?'HABIS':p.stok<=p.min?'KRITIS':p.stok<=p.min*1.5?'WASPADA':'AMAN';
      const col=status==='HABIS'?'#ef4444':status==='KRITIS'?'#f59e0b':status==='WASPADA'?'#eab308':'#22c55e';
      const bg=status==='HABIS'?'#450a0a':status==='KRITIS'?'#422006':status==='WASPADA'?'#422006':'#052e16';
      return `<tr class="tr-hover" style="${p.stok<=p.min?'background:rgba(239,68,68,.05)':''}"><td class="td-mono">${esc(p.sku)}</td><td><div class="td-strong">${esc(p.nama)}</div><div class="td-sub">${esc(p.kategori)} ${p.fast?'<span style="color:#22c55e">● Fast</span>':'<span style="color:var(--muted)">○ Slow</span>'}</div></td><td>${esc(p.gudang)}</td><td style="text-align:center;font-weight:800;color:${col}">${p.stok}</td><td style="text-align:center">${p.min}</td><td><span class="badge" style="color:${col};background:${bg};border-color:${col}">${status}</span></td><td>${rupiah(p.hpp)}</td><td>${rupiah(p.jual)}</td><td><span style="color:#22c55e;font-weight:700">+${margin}%</span></td><td style="font-size:.76rem">${esc(SEED_SUPPLIER.find(s=>s.id===p.supplier)?.nama.split(' ')[0]||p.supplier)}</td></tr>`;
    }).join('')||'<tr><td colspan="10"><div class="empty">Tidak ada SKU.</div></td></tr>';
    const sEl=$('partSearch'), kEl=$('partKategori');
    if(sEl && !sEl._bound){ sEl._bound=true; sEl.addEventListener('input', renderMasterSparepart); }
    if(kEl && !kEl._bound){ kEl._bound=true; kEl.addEventListener('change', renderMasterSparepart); }
  }

  // ========= MASTER LAYANAN =========
  function renderMasterLayanan(){
    $('layananTable').innerHTML=SEED_LAYANAN.map(j=>`
      <tr class="tr-hover"><td class="td-mono">${esc(j.kode)}</td><td><div class="td-strong">${esc(j.nama)}</div><div class="td-sub">${esc(j.ket)}</div></td><td>${softBadge(j.kategori,'#a78bfa')}</td><td>${j.jam} jam</td><td style="font-weight:700">${rupiah(j.harga)}</td><td style="color:var(--muted);font-size:.76rem">${esc(j.ket)}</td></tr>
    `).join('');
  }

  // ========= MASTER CABANG =========
  function renderMasterCabang(){
    $('cabangCards').innerHTML=SEED_CABANG.map(c=>`
      <div class="panel" style="margin:0">
        <div style="display:flex;gap:10px;align-items:center;margin-bottom:10px"><span style="font-size:1.5rem">🏢</span><div><div style="font-weight:800">${esc(c.nama)}</div><div style="color:var(--muted);font-size:.76rem">${esc(c.id)} · Manager ${esc(c.manager)}</div></div><span class="badge" style="color:#22c55e;background:#052e16;border-color:#22c55e">AKTIF</span></div>
        <div style="color:var(--muted);font-size:.80rem;line-height:1.5;margin-bottom:10px">${esc(c.alamat)}<br>Tel ${esc(c.telp)} · NPWP ${esc(c.npwp)} · Jam ${esc(c.jam)}</div>
        <div style="font-size:.76rem;font-weight:700;margin-bottom:6px">Gudang (${c.gudang.length})</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${c.gudang.map(g=> `<span class="badge" style="color:#38bdf8;background:#0c4a6e;border-color:#0284c7">${esc(g)}</span>`).join('')}</div>
        <div style="margin-top:10px;display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <div class="mini-kpi"><div class="label">Stok di cabang</div><div class="val">${SEED_SPAREPART.filter(p=> c.gudang.some(g=> p.gudang.includes(g.split(' ')[0]))).length} SKU</div></div>
          <div class="mini-kpi"><div class="label">WO aktif</div><div class="val">${SEED_WO.filter(w=>w.gudang===c.id).length}</div></div>
        </div>
      </div>
    `).join('');
  }

  // ========= MASTER USER =========
  function renderMasterUser(){
    $('userTable').innerHTML=SEED_USERS.map(u=>{
      const roleColor=u.role.includes('Super')?'#ef4444':u.role.includes('Finance')?'#22c55e':u.role.includes('Mekanik')?'#f59e0b':u.role.includes('Auditor')?'#94a3b8':'#38bdf8';
      return `<tr class="tr-hover"><td><div class="td-strong">${esc(u.nama)}</div></td><td><span class="badge" style="color:${roleColor};background:${roleColor}14;border-color:${roleColor}60">${esc(u.role)}</span></td><td>${esc(u.cabang)}</td><td style="font-size:.76rem">${esc(u.email)}</td><td><span class="badge" style="color:#22c55e;background:#052e16;border-color:#22c55e">Aktif</span></td><td style="font-size:.76rem;color:var(--muted)">${esc(u.lastLogin)}</td><td><button class="btn xs outline" onclick="App.toast('Edit ${esc(u.nama)} — ganti role & cabang')">Edit</button></td></tr>`;
    }).join('');
  }

  // ========= CRM =========
  function renderCrm(){
    const platinum=SEED_PELANGGAN.filter(c=>c.tier==='Platinum').length;
    $('crmKpi').innerHTML=`
      <div class="kpi k-sky"><div class="kpi-label">Total Pelanggan CRM</div><div class="kpi-value">${SEED_PELANGGAN.length}</div><div class="kpi-sub">Platinum ${platinum} · Aktif 7</div></div>
      <div class="kpi k-amber"><div class="kpi-label">Booking Aktif</div><div class="kpi-value">${SEED_BOOKING.filter(b=>b.status!=='Selesai').length}</div><div class="kpi-sub">Menunggu 2 · Dikerjakan 1</div></div>
      <div class="kpi k-green"><div class="kpi-label">CSAT / NPS</div><div class="kpi-value">4.6</div><div class="kpi-sub">NPS 7-10 · Komplain 1 investigasi</div></div>
      <div class="kpi k-purple"><div class="kpi-label">Loyalty Poin</div><div class="kpi-value">${SEED_LOYALTY.reduce((a,l)=>a+l.poin,0).toLocaleString('id-ID')}</div><div class="kpi-sub">Voucher aktif 3</div></div>
    `;
    $('crm360').innerHTML=SEED_PELANGGAN.map(c=>{
      const loy=SEED_LOYALTY.find(l=> l.pelanggan===c.nama);
      return `<div style="background:var(--navy-900);border:1px solid var(--line-strong);border-radius:12px;padding:14px;margin-bottom:10px;display:grid;grid-template-columns:1.2fr .8fr;gap:12px">
        <div><div style="font-weight:800">${esc(c.nama)} <span class="badge" style="color:#fbbf24;background:#422006;border-color:#f59e0b">${c.tier}</span></div><div style="color:var(--muted);font-size:.76rem;margin:4px 0">${esc(c.tipe)} · ${c.kendaraan.length} kendaraan · ${c.kendaraan.join(', ')} · Last ${esc(c.lastService)}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px"><div class="mini-kpi"><div class="label">Lifetime</div><div class="val" style="font-size:1rem">${rupiah(c.lifetime)}</div></div><div class="mini-kpi"><div class="label">Piutang</div><div class="val" style="font-size:1rem">${rupiah(c.piutang)}</div></div></div></div>
        <div style="background:var(--navy-800);border:1px solid var(--line);border-radius:10px;padding:10px"><div style="font-weight:700;font-size:.82rem">Loyalty ${loy? loy.poin.toLocaleString('id-ID')+' poin':''}</div><div style="color:var(--muted);font-size:.76rem;margin:4px 0">${loy? `Tier ${loy.tier} · Voucher ${loy.voucher} · Kunjungan ${loy.kunjungan} · NPS ${loy.nps}`:'—'}</div><div style="font-size:.74rem;margin-top:6px">${loy?.sisa? `Sisa: <b>${esc(loy.sisa)}</b>`:''}</div><button class="btn xs outline" style="margin-top:8px" onclick="App.showPelanggan('${c.id}')">Buka 360° →</button></div>
      </div>`;
    }).join('');

    // Reminder: pelanggan yang lastService >30 hari
    const reminder = SEED_PELANGGAN.filter(c=> c.lastService < '2026-11-28').map(c=> `<div style="background:var(--navy-900);border:1px solid var(--line);border-radius:10px;padding:10px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center"><div><div style="font-weight:700">${esc(c.nama)} — ${c.kendaraan[0]}</div><div style="color:var(--muted);font-size:.74rem">Last servis ${esc(c.lastService)} · ${esc(c.telp)} · Template: “Halo ${esc(c.nama.split(' ')[0])}, waktunya servis berkala 10K. Slot besok 08:00/13:00?”</div></div><button class="btn xs green" onclick="App.toast('WA reminder ke ${esc(c.nama)} — terkirim')">💬 Kirim WA</button></div>`).join('');
    $('crmReminder').innerHTML=reminder||'<div class="empty"><div class="ico">✅</div>Semua pelanggan sudah servis &lt;30 hari — kecuali Siti Aminah (last 2026-11-28) → perlu reminder.</div>';
    if(!reminder) $('crmReminder').innerHTML+=`<div style="background:var(--navy-900);border:1px solid var(--line);border-radius:10px;padding:10px;margin-top:8px;display:flex;justify-content:space-between;align-items:center"><div><div style="font-weight:700">Siti Aminah — B 5678 GH NMAX</div><div style="color:var(--muted);font-size:.74rem">Last 2026-11-28 (30 hari) — servis 10K jatuh tempo</div></div><button class="btn xs amber" onclick="App.toast('WA reminder Siti — terkirim')">💬 WA</button></div>`;
  }

  function renderCrmBooking(){
    $('bookingKpi').innerHTML=`
      <div class="kpi k-sky"><div class="kpi-label">Booking Hari Ini (28 Des)</div><div class="kpi-value">2</div><div class="kpi-sub">Menunggu 2 · CB01</div></div>
      <div class="kpi k-green"><div class="kpi-label">Dikerjakan</div><div class="kpi-value">1</div><div class="kpi-sub">B 1234 XY Avanza — Chandra</div></div>
      <div class="kpi k-amber"><div class="kpi-label">Selesai (Minggu)</div><div class="kpi-value">11</div><div class="kpi-sub">On-time 88%</div></div>
      <div class="kpi k-purple"><div class="kpi-label">Channel</div><div class="kpi-value" style="font-size:1.1rem">WA 50%</div><div class="kpi-sub">WA 2 · Telp 1 · App 1</div></div>
    `;
    $('bookingTable').innerHTML=SEED_BOOKING.map(b=>{
      const st=b.status==='Menunggu'?'#f59e0b':b.status==='Dikerjakan'?'#38bdf8':'#22c55e';
      const bg=b.status==='Menunggu'?'#422006':b.status==='Dikerjakan'?'#0c4a6e':'#052e16';
      return `<tr class="tr-hover"><td class="td-mono">${esc(b.id)}<div class="td-sub">${esc(b.tgl)}</div></td><td><div class="td-strong">${esc(b.pelanggan)}</div><div class="td-sub">${esc(b.nopol)} · ${esc(b.armada)}</div></td><td style="font-size:.80rem">${esc(b.layanan)}</td><td style="font-size:.76rem">${esc(b.tgl)}</td><td>${softBadge(b.channel,'#38bdf8')}</td><td>${esc(b.mekanik)}</td><td style="font-weight:700">${rupiah(b.estimasi)}</td><td><span class="badge" style="color:${st};background:${bg};border-color:${st}">${esc(b.status)}</span></td></tr>`;
    }).join('');
    $('antrianBoard').innerHTML=`
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">
        <div><div style="font-weight:800;font-size:.82rem;margin-bottom:8px">🟡 Menunggu (2)</div>${SEED_BOOKING.filter(b=>b.status==='Menunggu').map(b=> `<div style="background:var(--navy-800);border:1px solid var(--line);border-left:4px solid #f59e0b;border-radius:10px;padding:10px;margin-bottom:8px"><div style="font-weight:700">${esc(b.nopol)} ${esc(b.armada.split(' ')[0])}</div><div style="color:var(--muted);font-size:.74rem">${esc(b.layanan.slice(0,28))} · ${esc(b.pelanggan.slice(0,20))}</div><div style="font-size:.74rem;margin-top:4px">${esc(b.tgl.slice(11))} · ${esc(b.mekanik)}</div></div>`).join('')}</div>
        <div><div style="font-weight:800;font-size:.82rem;margin-bottom:8px">🔵 Dikerjakan (1)</div>${SEED_BOOKING.filter(b=>b.status==='Dikerjakan').map(b=> `<div style="background:var(--navy-800);border:1px solid var(--line);border-left:4px solid #38bdf8;border-radius:10px;padding:10px;margin-bottom:8px"><div style="font-weight:700">${esc(b.nopol)}</div><div style="color:var(--muted);font-size:.74rem">${esc(b.layanan.slice(0,28))}</div><div class="progress" style="margin:8px 0 4px"><div class="progress-fill" style="width:65%"></div></div><div style="font-size:.72rem;color:var(--muted)">Progress 65%</div></div>`).join('')}</div>
        <div><div style="font-weight:800;font-size:.82rem;margin-bottom:8px">🟢 Selesai (1)</div>${SEED_BOOKING.filter(b=>b.status==='Selesai').map(b=> `<div style="background:var(--navy-800);border:1px solid var(--line);border-left:4px solid #22c55e;border-radius:10px;padding:10px;margin-bottom:8px;opacity:.8"><div style="font-weight:700">${esc(b.nopol)} ✓</div><div style="color:var(--muted);font-size:.74rem">${esc(b.layanan.slice(0,28))}</div><div style="font-size:.74rem;margin-top:4px">${esc(b.tgl)}</div></div>`).join('')}</div>
      </div>
    `;
  }

  function renderCrmKomplain(){
    $('komplainKpi').innerHTML=`
      <div class="kpi k-amber"><div class="kpi-label">Komplain Terbuka</div><div class="kpi-value">1</div><div class="kpi-sub">Investigasi — Angkot B 2121 RC</div></div>
      <div class="kpi k-green"><div class="kpi-label">Selesai (Bulan)</div><div class="kpi-value">1</div><div class="kpi-sub">Kompensasi voucher 150K</div></div>
      <div class="kpi k-sky"><div class="kpi-label">CSAT Rata</div><div class="kpi-value">4.6</div><div class="kpi-sub">NPS 7-10 · Target 4.7</div></div>
      <div class="kpi k-purple"><div class="kpi-label">Loyalty Tier</div><div class="kpi-value">Platinum 3</div><div class="kpi-sub">Voucher aktif 3</div></div>
    `;
    $('komplainTable').innerHTML=SEED_KOMPLAIN.map(k=>{
      const col=k.status==='Investigasi'?'#f59e0b':'#22c55e'; const bg=k.status==='Investigasi'?'#422006':'#052e16';
      return `<tr class="tr-hover"><td class="td-mono">${esc(k.id)}</td><td class="td-strong">${esc(k.pelanggan)}</td><td style="font-size:.76rem">${esc(k.tgl)}</td><td style="font-size:.80rem">${esc(k.keluhan)}</td><td>${softBadge(k.kategori,'#a78bfa')}</td><td><span class="badge" style="color:${col};background:${bg};border-color:${col}">${esc(k.status)}</span></td><td>${esc(k.penanggung)}</td><td style="font-size:.76rem;color:var(--muted)">${esc(k.solusi)}</td></tr>`;
    }).join('');
    $('loyaltyBoard').innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">${SEED_LOYALTY.map(l=>`
      <div style="background:var(--navy-900);border:1px solid var(--line-strong);border-radius:12px;padding:12px;border-left:4px solid ${l.tier==='Platinum'?'#eab308':l.tier==='Gold'?'#f59e0b':'#94a3b8'}">
        <div style="font-weight:800">${esc(l.pelanggan)}</div><div style="color:var(--muted);font-size:.76rem">${l.tier} · ${l.poin.toLocaleString('id-ID')} poin · ${l.kunjungan} kunjungan · NPS ${l.nps}</div>
        <div style="margin-top:8px;font-size:.80rem"><b>${esc(l.voucher)}</b><div style="color:var(--muted);font-size:.74rem">${esc(l.sisa)}</div></div>
      </div>
    `).join('')}</div>`;
  }

  // ========= ERP WO =========
  function renderErpWo(store){
    const woTotal=SEED_WO.length, dikerjakan=SEED_WO.filter(w=>w.status==='Dikerjakan').length, menunggu=SEED_WO.filter(w=>w.status.includes('Menunggu')).length, selesai=SEED_WO.filter(w=>w.status==='Selesai').length;
    const totalNilai=SEED_WO.reduce((a,w)=>a+w.biaya,0);
    $('woKpi').innerHTML=`
      <div class="kpi k-sky"><div class="kpi-label">Total WO Aktif</div><div class="kpi-value">${woTotal}</div><div class="kpi-sub">Menunggu ${menunggu} · Dikerjakan ${dikerjakan} · Selesai ${selesai}</div></div>
      <div class="kpi k-amber"><div class="kpi-label">Nilai WO</div><div class="kpi-value" style="font-size:1.25rem">${rupiah(totalNilai)}</div><div class="kpi-sub">Rata ${rupiah(Math.round(totalNilai/woTotal))}/WO</div></div>
      <div class="kpi k-green"><div class="kpi-label">On-Time Target</div><div class="kpi-value">88%</div><div class="kpi-sub">2 WO lewat estimasi (Angkot, Alphard)</div></div>
      <div class="kpi k-red"><div class="kpi-label">Perlu Part</div><div class="kpi-value">1</div><div class="kpi-sub">Alphard B 3030 SA — LED AFS indent JPN</div></div>
    `;
    const q=($('woSearch')?.value||'').toLowerCase();
    const f=$('woStatus')?.value||'all';
    let list=SEED_WO;
    if(q) list=list.filter(w=> `${w.id} ${w.nopol} ${w.pelanggan} ${w.layanan}`.toLowerCase().includes(q));
    if(f!=='all') list=list.filter(w=> w.status===f);
    $('woTable').innerHTML=list.map(w=>{
      const stCol=w.status==='Selesai'?'#22c55e':w.status==='Dikerjakan'?'#38bdf8':w.status==='QC'?'#a78bfa':w.status==='Menunggu Part'?'#ef4444':'#f59e0b';
      const stBg=w.status==='Selesai'?'#052e16':w.status==='Dikerjakan'?'#0c4a6e':w.status==='QC'?'#2e1065':w.status==='Menunggu Part'?'#450a0a':'#422006';
      return `<tr class="tr-hover"><td class="td-mono">${esc(w.id)}<div class="td-sub">${esc(w.gudang)}</div></td><td><div class="td-strong">${esc(w.nopol)} · ${esc(w.pelanggan.slice(0,18))}</div><div class="td-sub">${esc(w.pelanggan)}</div></td><td style="font-size:.80rem">${esc(w.layanan)}</td><td style="font-size:.76rem">${esc(w.mekanik)}</td><td><div class="progress" style="margin:0;width:90px"><div class="progress-fill" style="width:${w.progress}%"></div></div><div class="td-sub">${w.progress}%</div></td><td style="font-size:.74rem">${esc(w.masuk)}<div class="td-sub">→ ${esc(w.estimasiSelesai)}</div></td><td style="font-weight:700">${rupiah(w.biaya)}</td><td>${softBadge(w.bayar, w.bayar.includes('Lunas')?'#22c55e':w.bayar.includes('DP')?'#f59e0b':'#64748b')}</td><td><span class="badge" style="color:${stCol};background:${stBg};border-color:${stCol}">${esc(w.status)}</span></td></tr>`;
    }).join('')||'<tr><td colspan="9"><div class="empty">Tidak ada WO.</div></td></tr>';

    // Kanban
    const cols=[
      {id:'Menunggu', label:'Menunggu', color:'#f59e0b'},
      {id:'Dikerjakan', label:'Dikerjakan', color:'#38bdf8'},
      {id:'QC', label:'QC', color:'#a78bfa'},
      {id:'Selesai', label:'Selesai', color:'#22c55e'}
    ];
    $('woKanban').innerHTML=cols.map(col=>{
      const items=SEED_WO.filter(w=> col.id==='Menunggu' ? w.status.includes('Menunggu') : w.status===col.id);
      return `<div class="kanban-col"><div class="kanban-head" style="color:${col.color}">${col.label} (${items.length})</div>${items.map(w=> `<div class="kanban-card"><div class="kc-title">${esc(w.nopol)} — ${esc(w.pelanggan.split(' ')[0])}</div><div class="kc-sub">${esc(w.layanan.slice(0,36))} · ${esc(w.mekanik.split('/')[0])}<br>${rupiah(w.biaya)} · ${w.progress}%</div></div>`).join('')||'<div class="empty" style="padding:10px">Kosong</div>'}</div>`;
    }).join('');

    const sEl=$('woSearch'), fEl=$('woStatus');
    if(sEl && !sEl._bound){ sEl._bound=true; sEl.addEventListener('input', ()=> renderErpWo(getStore())); }
    if(fEl && !fEl._bound){ fEl._bound=true; fEl.addEventListener('change', ()=> renderErpWo(getStore())); }
  }

  function renderErpEstimasi(){
    $('estimasiDemo').innerHTML=`
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px">
        <div class="mini-kpi"><div class="label">Estimasi Aktif</div><div class="val">2</div><div class="sub">EST-001 Dutro, EST-002 Alphard — menunggu approve</div></div>
        <div class="mini-kpi"><div class="label">Konversi ke WO</div><div class="val">78%</div><div class="sub">Rata 2.1 hari approve</div></div>
      </div>
      <div class="table-wrap"><table class="data"><thead><tr><th>No</th><th>Pelanggan / Kendaraan</th><th>Items (Jasa+Part)</th><th>Subtotal</th><th>Diskon</th><th>PPN 11%</th><th>Grand Total</th><th>Status</th></tr></thead><tbody>
        <tr class="tr-hover"><td class="td-mono">EST-20261228-001</td><td><div class="td-strong">PT Sinar Armada — B 4567 EF Dutro</div><div class="td-sub">Alternator Assy + Jasa</div></td><td style="font-size:.76rem">Jasa 650K + Part 5.45jt</td><td>${rupiah(6100000)}</td><td style="color:#22c55e">-915K (15%)</td><td>${rupiah(570350)}</td><td style="font-weight:700">${rupiah(5755350)}</td><td><span class="badge" style="color:#f59e0b;background:#422006;border-color:#f59e0b">Menunggu Approve</span></td></tr>
        <tr class="tr-hover"><td class="td-mono">EST-20261227-002</td><td><div class="td-strong">PT Alphard Exec — B 3030 SA</div><div class="td-sub">Headlamp LED AFS JPN</div></td><td style="font-size:.76rem">Part 9.85jt + Jasa 650K</td><td>${rupiah(10500000)}</td><td style="color:#22c55e">-1.26jt (12%)</td><td>${rupiah(1016400)}</td><td style="font-weight:700">${rupiah(10256400)}</td><td><span class="badge" style="color:#38bdf8;background:#0c4a6e;border-color:#38bdf8">Disetujui → WO-002</span></td></tr>
      </tbody></table></div>
      <div style="color:var(--muted);font-size:.74rem;margin-top:8px">* Diskon otomatis sesuai tier pelanggan (Platinum 10-15%, Gold 7%, dll). PPN 11% di atas harga setelah diskon. Estimasi berlaku 3 hari.</div>
    `;
  }

  function renderErpQc(){
    const pts=[
      {kat:'Mesin', items:['Oli & filter (level & bocor)','Coolant & radiator (112°C cek)','V-belt & tension','Mounting mesin','Knalpot & katalis'], ok:4},
      {kat:'Electrical', items:['Aki 12V & alternator (11.8-14.2V)','ECU DTC scan (0x03) — clear?','Lampu utama & DRL Alphard','Sirine Ambulance relay','Harness pintu geser Angkot'], ok:3},
      {kat:'Kaki-kaki & Rem', items:['Kampas rem & cakram','Minyak rem & bleeding ABS (C1201)','Ban tekanan & profil','Shock & bushing','Spooring (jika perlu)'], ok:5},
      {kat:'Test Drive', items:['Idle stabil (P0507)','Boost turbo (P0299)','Rem ABS & EBD','AC dingin','Tidak ada bunyi aneh'], ok:5},
    ];
    $('qcChecklist').innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px">${pts.map(p=>`
      <div style="background:var(--navy-900);border:1px solid var(--line-strong);border-radius:12px;padding:12px">
        <div style="font-weight:800;margin-bottom:8px">${esc(p.kat)} <span style="color:var(--muted);font-weight:600">(${p.ok}/5)</span></div>
        ${p.items.map((it,i)=> `<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px dashed var(--line);font-size:.80rem"><input type="checkbox" ${i<p.ok?'checked':''} disabled style="accent-color:#22c55e"> <span style="${i<p.ok?'':'color:var(--muted)'}">${esc(it)}</span> ${i<p.ok?'<span style="color:#22c55e">✓</span>':'<span style="color:#f59e0b">○</span>'}</div>`).join('')}
        <div class="progress" style="margin-top:10px"><div class="progress-fill" style="width:${p.ok/5*100}%"></div></div>
      </div>
    `).join('')}</div><div style="background:#052e16;border:1px solid #22c55e;border-radius:12px;padding:12px;margin-top:12px;display:flex;gap:10px;align-items:center"><span style="font-size:1.3rem">✅</span><div><div style="font-weight:800">WO-004 HiAce Ambulance — QC Lolos (20/20)</div><div style="color:var(--muted);font-size:.76rem">Kepala Bengkel: Eko Saputra · 2026-12-24 10:15 · Foto 4 terlampir · Siap serah pelanggan</div></div><button class="btn green sm" onclick="App.toast('QC approve — WO siap invoicing')">Approve QC →</button></div>`;
  }

  // ========= ECU =========
  function renderEcu(store){
    $('ecuKpi').innerHTML=`
      <div class="kpi k-sky"><div class="kpi-label">Tipe Tercover</div><div class="kpi-value">16</div><div class="kpi-sub">4 grup · CAN/J1939/K-Line</div></div>
      <div class="kpi k-amber"><div class="kpi-label">Layanan UDS</div><div class="kpi-value" style="font-size:1.1rem">0x10/0x22/0x2E</div><div class="kpi-sub">+0x31 Routine, 0x27 SecAccess, 0x14 Clear</div></div>
      <div class="kpi k-green"><div class="kpi-label">DTC Catalog</div><div class="kpi-value">${Object.keys(DTC_CATALOG).length}</div><div class="kpi-sub">Engine 10 · Electrical 14 · HV 4</div></div>
      <div class="kpi k-purple"><div class="kpi-label">ECU Jobs</div><div class="kpi-value">${ECU_JOBS.length}</div><div class="kpi-sub">Alphard lampu + semua skenario</div></div>
    `;
    $('ecuJobsTable').innerHTML=ECU_JOBS.map(j=>{
      const v=store.vehicles.find(x=>x.id===j.kendaraanId);
      const col=j.status==='pending'?'#f59e0b':'#22c55e'; const bg=j.status==='pending'?'#422006':'#052e16';
      return `<tr class="tr-hover"><td><div class="td-strong">${esc(j.param)}</div><div class="td-sub">${esc(j.sebelum)} → ${esc(j.sesudah)}</div></td><td><div class="td-strong">${v?esc(v.nama):esc(j.tipe)}</div><div class="td-sub">${v?esc(v.nopol):''}</div></td><td style="font-size:.76rem">${esc(j.ecu)}</td><td style="font-size:.76rem">${esc(j.param)}</td><td class="td-mono">${esc(j.dtc)}</td><td style="font-size:.74rem">${esc(j.layanan)}</td><td><span class="badge" style="color:${col};background:${bg};border-color:${col}">${esc(j.status)}</span></td></tr>`;
    }).join('');
    // HV board
    $('hvBoard').innerHTML=Object.entries(HV_BATTERY_SEED).map(([vid,hv])=>{
      const v=store.vehicles.find(x=>x.id===vid);
      const col=hv.health==='sehat'?'#22c55e':hv.health==='perhatian'?'#f59e0b':'#ef4444';
      return `<div style="background:var(--navy-900);border:1px solid var(--line);border-left:4px solid ${col};border-radius:10px;padding:10px;margin-bottom:8px"><div style="font-weight:700">${v?esc(v.nama):vid} — ${hv.v}V · ${hv.soc}% SOC · ${hv.soh}% SOH</div><div style="color:var(--muted);font-size:.74rem">Δ ${hv.delta}mV · ${hv.kwh}kWh · ${hv.cycles} cycles · T ${hv.tmin}-${hv.tmax}°C · ${hv.health}</div><div class="progress" style="margin:8px 0 4px"><div class="progress-fill" style="width:${hv.soc}%;background:${col}"></div></div></div>`;
    }).join('');
    $('dtcBoard').innerHTML=Object.entries(DTC_CATALOG).slice(0,28).map(([code,info])=> `<div style="padding:7px 0;border-bottom:1px dashed var(--line);display:grid;grid-template-columns:70px 1fr;gap:8px"><div class="td-mono" style="font-weight:800;color:${info.modul==='engine'?'#f59e0b':'#38bdf8'}">${esc(code)}</div><div><div style="font-weight:600;font-size:.82rem">${esc(info.skenario)} <span style="color:var(--muted);font-weight:400">(${esc(info.komponen)})</span></div><div style="color:var(--muted);font-size:.74rem">${esc(info.diagnostik)}</div></div></div>`).join('');
  }

  // ========= LEGACY ARMADA =========
  function renderArmada(store){
    const gEl=$('grupFilters2'), tEl=$('tipeFilters2');
    if(!gEl || !tEl){ // fallback to master kendaraan filters if legacy not rendered
      // also update master kendaraan if on that page
      const altG=$('grupFilters'), altT=$('tipeFilters');
      if(altG && altT) return renderMasterKendaraan(store);
      return;
    }
    const grups=['all',...Object.keys(GRUP_META)];
    gEl.innerHTML=grups.map(g=>{
      const label=g==='all'?'Semua Grup':GRUP_META[g].label; const icon=g==='all'?'🌐':GRUP_META[g].icon; const active=armadaGrupFilter===g?'active':'';
      return `<span class="chip ${active}" data-grup2="${g}">${icon} ${label}</span>`;
    }).join('');
    const tipesInGrup=armadaGrupFilter==='all'?VEHICLE_TYPES:VEHICLE_TYPES.filter(t=>t.grup===armadaGrupFilter);
    tEl.innerHTML=['all',...tipesInGrup.map(t=>t.id)].map(t=>{
      const label=t==='all'?'Semua Tipe':tipeLabel(t); const active=armadaTipeFilter===t?'active':'';
      return `<span class="chip ${active}" data-tipe2="${t}">${esc(label)}</span>`;
    }).join('');
    document.querySelectorAll('[data-grup2]').forEach(el=> el.addEventListener('click', ()=>{ armadaGrupFilter=el.dataset.grup2; armadaTipeFilter='all'; renderArmada(getStore()); }));
    document.querySelectorAll('[data-tipe2]').forEach(el=> el.addEventListener('click', ()=>{ armadaTipeFilter=el.dataset.tipe2; renderArmada(getStore()); }));
    let list=store.vehicles;
    if(armadaGrupFilter!=='all') list=list.filter(v=>{ const vt=VEHICLE_TYPES.find(x=>x.id===v.tipe); return vt&&vt.grup===armadaGrupFilter; });
    if(armadaTipeFilter!=='all') list=list.filter(v=>v.tipe===armadaTipeFilter);
    const cnt=$('vehicleCount2'); if(cnt) cnt.textContent=store.vehicles.length;
    $('vehicleTableBody2').innerHTML=list.map(v=>{
      const gi=grupInfo(v.tipe);
      return `<tr class="tr-hover"><td><div class="td-strong">${esc(v.nama)}</div><div class="td-sub">${esc(v.nopol)} · ${v.tahun}</div></td><td><div class="td-strong" style="font-size:.8rem">${esc(tipeLabel(v.tipe))}</div><div class="td-sub">${gi.icon} ${esc(grupLabel(gi.grup))}</div></td><td>${esc(v.tahun)}</td><td>${vehicleBadge(v.status)}</td><td><div style="display:flex;gap:6px"><button class="btn sm outline" data-cycle2="${esc(v.id)}">Ganti</button><button class="btn sm amber" data-scanL="${esc(v.id)}">🔍 Tracer</button></div></td></tr>`;
    }).join('')||'<tr><td colspan="5"><div class="empty">Tidak ada kendaraan di filter ini.</div></td></tr>';
    document.querySelectorAll('[data-cycle2]').forEach(b=> b.addEventListener('click', ()=> cycleStatusLegacy(getStore(), b.dataset.cycle2)));
    document.querySelectorAll('[data-scanL]').forEach(b=> b.addEventListener('click', ()=> triggerAutoDetect(getStore(), b.dataset.scanL)));
  }
  function cycleStatusLegacy(store, vehicleId){ const v=store.vehicles.find(v=>v.id===vehicleId); if(!v) return; const order=['normal','perhatian','bahaya','servis']; v.status=order[(order.indexOf(v.status)+1)%order.length]; saveStore(store); toast(`Status ${v.nama} → ${STATUS_META[v.status].label}`); render('armada'); }

  function triggerAutoDetect(store, vehicleId){
    const v=store.vehicles.find(x=>x.id===vehicleId); if(!v) return;
    const result=simulateAutoDetect(v.tipe);
    showTraceAnimation(v, result);
    if(!result.sehat){
      const first=result.details[0]; const now=new Date();
      const repair={ id:'r'+Date.now(), kendaraanId:v.id, komponen:first.komponen, skenario:first.skenario, mekanikId:store.mechanics[1]?.id||store.mechanics[0].id, status:'pending', dt:now.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}), tanggal:now.toISOString().slice(0,10), diagnostik: result.details.map(d=>`${d.code}: ${d.diagnostik}`).join(' | ')+` | Live: RPM ${result.live.rpm}, ${result.live.speed} km/h, ${result.live.temp}°C`, dtc: result.dtc, biaya: 450000+Math.floor(Math.random()*2000000) };
      store.repairs.push(repair); saveStore(store); toast(`Tracer: ${result.dtc.join(', ')} → laporan pending + multi-agent`);
    } else toast(`Tracer: ${v.nama} sehat — semua modul hijau`);
  }

  // ========= LAPORAN LEGACY =========
  function renderLaporan(store){
    const q=($('reportSearch')?.value||'').toLowerCase(); const f=$('reportFilter')?.value||'all';
    const list=store.repairs.filter(r=>{
      const v=vehicleName(store,r.kendaraanId), m=mechanicName(store,r.mekanikId);
      const hay=`${v} ${m} ${r.komponen} ${r.skenario} ${r.diagnostik} ${r.dtc.join(' ')}`.toLowerCase();
      return (!q||hay.includes(q))&&(f==='all'||r.status===f);
    }).sort((a,b)=>(b.tanggal+b.dt).localeCompare(a.tanggal+b.dt));
    const cnt=$('reportCount'); if(cnt) cnt.textContent=list.length;
    const body=$('reportTableBody'); if(!body) return;
    body.innerHTML=list.map(r=>`<tr class="tr-hover"><td><div class="td-strong">${esc(r.tanggal)}</div><div class="td-sub">${esc(r.dt)}</div></td><td>${esc(vehicleName(store,r.kendaraanId))}</td><td>${esc(r.komponen.toUpperCase())}<div class="td-sub">${esc(r.skenario)}</div><div class="td-sub" style="color:#fbbf24">${esc(r.dtc.join(', '))}</div><div class="td-sub">${rupiah(r.biaya||0)}</div></td><td>${esc(mechanicName(store,r.mekanikId))}</td><td>${repairBadge(r.status)}</td><td><button class="btn sm outline" data-export="${esc(r.id)}">⬇️</button></td></tr>`).join('')||'<tr><td colspan="6"><div class="empty"><div class="ico">🔍</div>Tidak ada laporan yang cocok.</div></td></tr>';
    document.querySelectorAll('[data-export]').forEach(b=> b.addEventListener('click', ()=> exportRepair(store, b.dataset.export)));
  }
  function exportRepair(store, id){ const r=store.repairs.find(x=>x.id===id); if(!r) return; const v=store.vehicles.find(x=>x.id===r.kendaraanId); const m=store.mechanics.find(x=>x.id===r.mekanikId); const data={ generatedAt:new Date().toLocaleString('id-ID'), vehicle:v?v.nama:'—', tipe:v?tipeLabel(v.tipe):'—', mechanic:m?m.nama:'—', component:r.komponen, skenario:r.skenario, diagnostik:r.diagnostik, dtc:r.dtc, status:r.status, tanggal:r.tanggal, dt:r.dt, biaya:r.biaya }; const json=JSON.stringify(data,null,2); const blob=new Blob([json],{type:'application/json'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=`laporan-${r.id}-${r.komponen}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),300); toast('Laporan diunduh (JSON)'); }

  // ========= INV STOK =========
  function renderInvStok(){
    const totalNilai=SEED_SPAREPART.reduce((a,p)=>a+p.hpp*p.stok,0);
    const kritis=SEED_SPAREPART.filter(p=>p.stok<=p.min).length;
    $('invKpi').innerHTML=`
      <div class="kpi k-sky"><div class="kpi-label">Nilai Persediaan (HPP)</div><div class="kpi-value" style="font-size:1.3rem">${rupiah(totalNilai)}</div><div class="kpi-sub">FIFO · 12 SKU</div></div>
      <div class="kpi k-red"><div class="kpi-label">Stok Kritis</div><div class="kpi-value">${kritis}</div><div class="kpi-sub">${kritis} ≤ min · Perlu PO segera</div></div>
      <div class="kpi k-amber"><div class="kpi-label">Gudang</div><div class="kpi-value">7</div><div class="kpi-sub">CB01 4 · CB02 2 · CB03 1</div></div>
      <div class="kpi k-green"><div class="kpi-label">Fast Moving</div><div class="kpi-value">${SEED_SPAREPART.filter(p=>p.fast).length}</div><div class="kpi-sub">Slow ${SEED_SPAREPART.filter(p=>!p.fast).length}</div></div>
    `;
    const q=($('stokSearch')?.value||'').toLowerCase();
    const g=$('stokGudang')?.value||'all';
    let list=SEED_SPAREPART;
    if(q) list=list.filter(p=> `${p.sku} ${p.nama}`.toLowerCase().includes(q));
    if(g!=='all') list=list.filter(p=> p.gudang===g);
    $('stokTable').innerHTML=list.map(p=>{
      const status=p.stok===0?'HABIS':p.stok<=p.min?'KRITIS':'AMAN';
      const col=status==='HABIS'?'#ef4444':status==='KRITIS'?'#f59e0b':'#22c55e';
      const bg=status==='HABIS'?'#450a0a':status==='KRITIS'?'#422006':'#052e16';
      return `<tr class="tr-hover" style="${p.stok<=p.min?'background:rgba(239,68,68,.06)':''}"><td class="td-mono">${esc(p.sku)}</td><td><div class="td-strong">${esc(p.nama)}</div><div class="td-sub">${esc(p.kategori)} ${p.fast?'● Fast':'○'}</div></td><td>${esc(p.gudang)}</td><td style="text-align:center;font-weight:800;color:${col}">${p.stok}</td><td style="text-align:center">${p.min}</td><td><span class="badge" style="color:${col};background:${bg};border-color:${col}">${status}</span></td><td>${rupiah(p.hpp)}</td><td style="font-weight:700">${rupiah(p.hpp*p.stok)}</td><td style="font-size:.76rem">${esc(SEED_SUPPLIER.find(s=>s.id===p.supplier)?.nama.split(' ')[0]||p.supplier)}</td></tr>`;
    }).join('');
    $('invFastSlow').innerHTML=`
      <div class="bar-row"><div class="bar-label">Oli Helix 5W-30</div><div class="bar-track"><div class="bar-fill green" style="width:92%"></div></div><div class="bar-val">42→18/bulan</div></div>
      <div class="bar-row"><div class="bar-label">Ban Duravis</div><div class="bar-track"><div class="bar-fill green" style="width:68%"></div></div><div class="bar-val">6→4/bulan</div></div>
      <div class="bar-row"><div class="bar-label">Kampas Rem</div><div class="bar-track"><div class="bar-fill amber" style="width:45%"></div></div><div class="bar-val">3→1/bulan</div></div>
      <div class="bar-row"><div class="bar-label">Headlamp Alphard</div><div class="bar-track"><div class="bar-fill red" style="width:12%"></div></div><div class="bar-val">1→0.2/bulan</div></div>
      <div style="color:var(--muted);font-size:.74rem;margin-top:8px">* Fast moving = &gt;3× mutasi/bulan. Alphard LED slow karena indent JPN & harga tinggi.</div>
    `;
    const sEl=$('stokSearch'), gEl=$('stokGudang');
    if(sEl && !sEl._bound){ sEl._bound=true; sEl.addEventListener('input', renderInvStok); }
    if(gEl && !gEl._bound){ gEl._bound=true; gEl.addEventListener('change', renderInvStok); }
  }

  function renderInvPo(){
    const totalPO=SEED_PO.reduce((a,p)=>a+p.total,0);
    const menunggu=SEED_PO.filter(p=>p.status.includes('Menunggu')).length;
    $('poKpi').innerHTML=`
      <div class="kpi k-sky"><div class="kpi-label">Total PO Aktif</div><div class="kpi-value">${SEED_PO.length}</div><div class="kpi-sub">Menunggu ${menunggu} · Dikirim 1 · Selesai 1</div></div>
      <div class="kpi k-amber"><div class="kpi-label">Nilai PO</div><div class="kpi-value" style="font-size:1.2rem">${rupiah(totalPO)}</div><div class="kpi-sub">JPN terbesar 19.4jt</div></div>
      <div class="kpi k-green"><div class="kpi-label">GR Selesai</div><div class="kpi-value">1</div><div class="kpi-sub">Ban Duravis 26 Des — hutang lunas</div></div>
      <div class="kpi k-red"><div class="kpi-label">Perlu Approve</div><div class="kpi-value">1</div><div class="kpi-sub">PO JPN — HO</div></div>
    `;
    $('poTable').innerHTML=SEED_PO.map(po=>{
      const col=po.status==='Selesai'?'#22c55e':po.status==='Dikirim'?'#38bdf8':po.status.includes('Menunggu')?'#f59e0b':'#ef4444';
      const bg=po.status==='Selesai'?'#052e16':po.status==='Dikirim'?'#0c4a6e':'#422006';
      return `<tr class="tr-hover"><td class="td-mono">${esc(po.id)}</td><td class="td-strong" style="font-size:.80rem">${esc(po.supplier)}</td><td style="font-size:.76rem">${esc(po.tgl)}</td><td style="font-size:.76rem">${esc(po.items)}</td><td style="font-weight:700">${rupiah(po.total)}</td><td><span class="badge" style="color:${col};background:${bg};border-color:${col}">${esc(po.status)}</span></td><td style="font-size:.76rem">${esc(po.eta)}</td><td style="font-size:.74rem">${esc(po.requestBy)}<div class="td-sub">→ ${esc(po.approveBy)}</div></td></tr>`;
    }).join('');
  }

  function renderInvGr(){
    $('grTable').innerHTML=SEED_PENERIMAAN.map(gr=>{
      const col=gr.qc.includes('Lolos 4')?'#f59e0b':'#22c55e'; const bg=gr.qc.includes('Lolos 4')?'#422006':'#052e16';
      return `<tr class="tr-hover"><td class="td-mono">${esc(gr.id)}</td><td class="td-mono">${esc(gr.po)}</td><td>${esc(gr.supplier)}</td><td style="font-size:.76rem">${esc(gr.tgl)}</td><td style="font-size:.76rem">${esc(gr.items)}</td><td><span class="badge" style="color:${col};background:${bg};border-color:${col}">${esc(gr.qc)}</span></td><td style="color:${gr.selisih==='0'?'var(--muted)':'#f59e0b'};font-weight:700">${esc(gr.selisih)}</td><td>${esc(gr.gudang)}</td></tr>`;
    }).join('');
    $('transferTable').innerHTML=SEED_TRANSFER.map(tf=>`
      <tr class="tr-hover"><td class="td-mono">${esc(tf.id)}</td><td style="font-size:.80rem">${esc(tf.dari)}<div class="td-sub">→ ${esc(tf.ke)}</div></td><td style="font-size:.76rem">${esc(tf.items)}</td><td style="font-size:.76rem">${esc(tf.tgl)}</td><td><span class="badge" style="color:#38bdf8;background:#0c4a6e;border-color:#38bdf8">${esc(tf.status)}</span></td><td style="font-size:.76rem">${esc(tf.kurir)}</td><td style="font-size:.76rem">${esc(tf.eta)}</td></tr>
    `).join('');
  }

  function renderInvOpname(){
    $('opnameDemo').innerHTML=`
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:12px">
        <div class="mini-kpi"><div class="label">Opname Terakhir</div><div class="val" style="font-size:1rem">28 Des 2026</div><div class="sub">CB01 — Gudang Utama · 12 SKU</div></div>
        <div class="mini-kpi"><div class="label">Selisih</div><div class="val" style="color:#f59e0b">-2 (Aki NS60)</div><div class="sub">Fisik 8 vs Sistem 10 — klaim supplier 2</div></div>
        <div class="mini-kpi"><div class="label">Akurasi</div><div class="val" style="color:#22c55e">98.4%</div><div class="sub">Target ≥98%</div></div>
      </div>
      <div class="table-wrap"><table class="data"><thead><tr><th>SKU</th><th>Nama</th><th>Sistem</th><th>Fisik</th><th>Selisih</th><th>Penyebab</th><th>Jurnal</th></tr></thead><tbody>
        <tr class="tr-hover"><td class="td-mono">SP-EL-001</td><td>Aki GS NS60</td><td>10</td><td>8</td><td style="color:#f59e0b;font-weight:700">-2</td><td style="font-size:.76rem">Kurang kirim supplier — klaim PO-003</td><td style="font-size:.74rem;color:var(--muted)">1301/2101 -595K</td></tr>
        <tr class="tr-hover"><td class="td-mono">SP-ENG-001</td><td>Oli Helix 5W30</td><td>42</td><td>42</td><td>0</td><td style="font-size:.76rem">—</td><td>—</td></tr>
        <tr class="tr-hover"><td class="td-mono">SP-HR-001</td><td>Harness Angkot</td><td>0</td><td>0</td><td>0</td><td style="font-size:.76rem">Stok habis — sudah PO</td><td>—</td></tr>
      </tbody></table></div>
      <div style="color:var(--muted);font-size:.74rem;margin-top:8px">* Jurnal penyesuaian: Debit Beban Selisih / Kredit Persediaan. Opname rutin tiap akhir bulan + spot-check mingguan fast-moving.</div>
    `;
  }

  // ========= HRD =========
  function renderHrdKaryawan(){
    const tetap=SEED_KARYAWAN.filter(k=>k.status==='Tetap').length;
    $('hrdKpi').innerHTML=`
      <div class="kpi k-sky"><div class="kpi-label">Total Karyawan</div><div class="kpi-value">${SEED_KARYAWAN.length}</div><div class="kpi-sub">Tetap ${tetap} · Kontrak ${SEED_KARYAWAN.length-tetap} · 3 cabang</div></div>
      <div class="kpi k-amber"><div class="kpi-label">Gaji Pokok Total</div><div class="kpi-value" style="font-size:1.2rem">${rupiah(SEED_KARYAWAN.reduce((a,k)=>a+k.gajiPokok,0))}</div><div class="kpi-sub">/bulan belum tunjangan</div></div>
      <div class="kpi k-green"><div class="kpi-label">Mekanik</div><div class="kpi-value">3</div><div class="kpi-sub">Diesel, Electrical, Hybrid/EV</div></div>
      <div class="kpi k-purple"><div class="kpi-label">Masa Kerja</div><div class="kpi-value" style="font-size:1.1rem">1-4 th</div><div class="kpi-sub">Tertua Eko 2021</div></div>
    `;
    const q=($('karyawanSearch')?.value||'').toLowerCase();
    let list=SEED_KARYAWAN;
    if(q) list=list.filter(k=> `${k.nama} ${k.nik} ${k.jabatan}`.toLowerCase().includes(q));
    $('karyawanTable').innerHTML=list.map(k=>`
      <tr class="tr-hover"><td><div class="td-strong">${esc(k.nama)}</div><div class="td-sub">${esc(k.cabang)} · ${k.status==='Tetap'?'<span style="color:#22c55e">Tetap</span>':'<span style="color:#f59e0b">Kontrak</span>'}</div></td><td class="td-mono" style="font-size:.74rem">${esc(k.nik)}</td><td><div class="td-strong" style="font-size:.80rem">${esc(k.jabatan)}</div></td><td>${esc(k.cabang)}</td><td style="font-size:.76rem">${esc(k.gabung)}</td><td style="font-weight:700">${rupiah(k.gajiPokok)}</td><td>${rupiah(k.tunjTetap+k.tunjTidakTetap)}</td><td>${k.status==='Tetap'?'<span class="badge" style="color:#22c55e;background:#052e16;border-color:#22c55e">Tetap</span>':'<span class="badge" style="color:#f59e0b;background:#422006;border-color:#f59e0b">Kontrak</span>'}</td></tr>
    `).join('');
    const el=$('karyawanSearch'); if(el && !el._bound){ el._bound=true; el.addEventListener('input', renderHrdKaryawan); }
  }

  function renderHrdAbsensi(){
    $('absensiTable').innerHTML=SEED_ABSENSI.map(a=>{
      const col=a.status==='Hadir'?'#22c55e':a.status.includes('Terlambat')?'#f59e0b':a.status.includes('Cuti')?'#38bdf8':'#94a3b8';
      const bg=a.status==='Hadir'?'#052e16':a.status.includes('Terlambat')?'#422006':'#0c4a6e';
      return `<tr class="tr-hover"><td style="font-size:.76rem">${esc(a.tgl)}</td><td class="td-strong">${esc(a.karyawan)}</td><td class="td-mono">${esc(a.masuk)}</td><td class="td-mono">${esc(a.keluar)}</td><td style="font-weight:700">${a.lembur? a.lembur+' jam':''}</td><td><span class="badge" style="color:${col};background:${bg};border-color:${col}">${esc(a.status)}</span></td><td style="font-size:.76rem;color:var(--muted)">${esc(a.ket)}</td></tr>`;
    }).join('');
    $('cutiTable').innerHTML=SEED_CUTI.map(c=>{
      const col=c.status==='Disetujui'?'#22c55e':c.status==='Menunggu'?'#f59e0b':'#94a3b8'; const bg=c.status==='Disetujui'?'#052e16':'#422006';
      return `<tr class="tr-hover"><td class="td-mono">${esc(c.id)}</td><td class="td-strong">${esc(c.karyawan)}</td><td>${softBadge(c.jenis,'#a78bfa')}</td><td style="font-size:.76rem">${esc(c.tgl)}</td><td>${esc(c.sisa)}</td><td><span class="badge" style="color:${col};background:${bg};border-color:${col}">${esc(c.status)}</span></td><td style="font-size:.76rem">${esc(c.approve)}</td></tr>`;
    }).join('');
  }

  function renderHrdPayroll(){
    const totalBrutto=SEED_PAYROLL.filter(p=>p.periode==='2026-12').reduce((a,p)=>a+p.brutto,0);
    const totalNetto=SEED_PAYROLL.filter(p=>p.periode==='2026-12').reduce((a,p)=>a+p.netto,0);
    $('payrollKpi').innerHTML=`
      <div class="kpi k-sky"><div class="kpi-label">Payroll Des 2026 (Draft)</div><div class="kpi-value" style="font-size:1.2rem">${rupiah(totalNetto)}</div><div class="kpi-sub">Netto 2 karyawan sample · Total 7 karyawan belum</div></div>
      <div class="kpi k-amber"><div class="kpi-label">Brutto</div><div class="kpi-value" style="font-size:1.2rem">${rupiah(totalBrutto)}</div><div class="kpi-sub">Pokok+tunjang+lembur</div></div>
      <div class="kpi k-green"><div class="kpi-label">BPJS Perusahaan</div><div class="kpi-value" style="font-size:1.1rem">7.7%</div><div class="kpi-sub">3.7% TK + 4% Kes · di luar potongan karyawan</div></div>
      <div class="kpi k-red"><div class="kpi-label">Status</div><div class="kpi-value" style="font-size:1rem">Draft</div><div class="kpi-sub">Belum closing · Belum transfer BCA</div></div>
    `;
    $('payrollTable').innerHTML=SEED_PAYROLL.map(p=>{
      const col=p.status.includes('Sudah')?'#22c55e':'#f59e0b'; const bg=p.status.includes('Sudah')?'#052e16':'#422006';
      return `<tr class="tr-hover"><td class="td-mono">${esc(p.periode)}</td><td class="td-strong">${esc(p.karyawan)}</td><td>${rupiah(p.brutto)}</td><td style="color:#ef4444">${rupiah(p.bpjsTK)}</td><td style="color:#ef4444">${rupiah(p.bpjsKes)}</td><td style="color:#ef4444">${rupiah(p.pph21)}</td><td style="font-weight:800;color:#22c55e">${rupiah(p.netto)}</td><td><span class="badge" style="color:${col};background:${bg};border-color:${col}">${esc(p.status)}</span></td></tr>`;
    }).join('');
  }

  function renderHrdKpi(){
    $('kpiTable').innerHTML=SEED_KPI.map(k=>{
      const gradeCol=k.grade==='A+'?'#eab308':k.grade==='A'?'#22c55e':k.grade==='B+'?'#38bdf8':'#94a3b8';
      return `<tr class="tr-hover"><td class="td-strong">${esc(k.karyawan)}</td><td>${softBadge(k.role,'#94a3b8')}</td><td>${k.wo}</td><td>${k.selesai}</td><td>${k.onTime}%</td><td>⭐ ${k.csat}</td><td>${k.produktivitas}%</td><td><span class="badge" style="color:${gradeCol};background:${gradeCol}14;border-color:${gradeCol}60">${esc(k.grade)}</span></td></tr>`;
    }).join('');
  }

  // ========= ACCOUNTING =========
  function renderAccCoa(){
    const aset=SEED_COA.filter(c=>c.tipe.includes('Aset')).reduce((a,c)=>a+(c.saldo>0?c.saldo:0),0);
    const hutang=SEED_COA.filter(c=>c.tipe==='Kewajiban').reduce((a,c)=>a+c.saldo,0);
    $('coaKpi').innerHTML=`
      <div class="kpi k-sky"><div class="kpi-label">Total Akun</div><div class="kpi-value">${SEED_COA.length}</div><div class="kpi-sub">PSAK 4 digit · Neraca + Laba Rugi</div></div>
      <div class="kpi k-green"><div class="kpi-label">Aset (D)</div><div class="kpi-value" style="font-size:1.15rem">${rupiah(aset)}</div><div class="kpi-sub">Kas+Bank+Piutang+Persediaan+Aset Tetap</div></div>
      <div class="kpi k-amber"><div class="kpi-label">Kewajiban (K)</div><div class="kpi-value" style="font-size:1.15rem">${rupiah(hutang)}</div><div class="kpi-sub">Hutang Usaha + Pajak</div></div>
      <div class="kpi k-purple"><div class="kpi-label">Ekuitas</div><div class="kpi-value" style="font-size:1.15rem">${rupiah(1200000000)}</div><div class="kpi-sub">Modal disetor</div></div>
    `;
    $('coaTable').innerHTML=SEED_COA.map(c=>{
      const dkCol=c.dk==='D'?'#38bdf8':'#22c55e';
      return `<tr class="tr-hover"><td class="td-mono" style="font-weight:800">${esc(c.kode)}</td><td class="td-strong">${esc(c.nama)}</td><td>${softBadge(c.tipe,'#64748b')}</td><td style="font-weight:700;color:${c.saldo<0?'#f87171':'var(--text)'}">${c.saldo<0?'-':''}${rupiah(Math.abs(c.saldo))}</td><td><span class="badge" style="color:${dkCol};background:${dkCol}14;border-color:${dkCol}60">${esc(c.dk)}</span></td></tr>`;
    }).join('');
  }

  function renderAccJurnal(){
    const deb=SEED_JURNAL.reduce((a,j)=>a+j.debit,0);
    $('jurnalKpi').innerHTML=`
      <div class="kpi k-sky"><div class="kpi-label">Jurnal Bulan Ini</div><div class="kpi-value">${SEED_JURNAL.length}</div><div class="kpi-sub">Semua Posted · Auto-balance</div></div>
      <div class="kpi k-green"><div class="kpi-label">Total Mutasi</div><div class="kpi-value" style="font-size:1.15rem">${rupiah(deb)}</div><div class="kpi-sub">Debit = Kredit</div></div>
      <div class="kpi k-amber"><div class="kpi-label">Terakhir</div><div class="kpi-value" style="font-size:1rem">${esc(SEED_JURNAL[0].id)}</div><div class="kpi-sub">${esc(SEED_JURNAL[0].tgl)} · ${esc(SEED_JURNAL[0].user)}</div></div>
      <div class="kpi k-purple"><div class="kpi-label">Sumber</div><div class="kpi-value" style="font-size:.95rem">WO·PO·GR·Gaji</div><div class="kpi-sub">Otomatis + manual</div></div>
    `;
    $('jurnalTable').innerHTML=SEED_JURNAL.map(j=>`
      <tr class="tr-hover"><td class="td-mono">${esc(j.id)}</td><td style="font-size:.76rem">${esc(j.tgl)}</td><td style="font-size:.80rem">${esc(j.ket)}<div class="td-sub">${esc(j.akun)}</div></td><td style="font-size:.74rem;color:var(--muted)">${esc(j.akun)}</td><td style="font-weight:700">${rupiah(j.debit)}</td><td style="font-weight:700">${rupiah(j.kredit)}</td><td><span class="badge" style="color:#22c55e;background:#052e16;border-color:#22c55e">${esc(j.status)}</span></td><td style="font-size:.76rem">${esc(j.user)}</td></tr>
    `).join('');
    // Buku besar 1301
    $('bukuBesar').innerHTML=`
      <div style="color:var(--muted);font-size:.76rem;margin-bottom:8px">Akun 1301 Persediaan Sparepart — Mutasi Des 2026 (saldo awal ${rupiah(187000000)})</div>
      <div class="ledger-row head"><span>Tgl</span><span>Keterangan</span><span>Debit</span><span>Kredit</span></div>
      <div class="ledger-row"><span>01 Des</span><span>Saldo Awal</span><span>${rupiah(187000000)}</span><span>-</span></div>
      <div class="ledger-row"><span>25 Des</span><span>PO-003 Aki NS60 DP 30%</span><span>${rupiah(1560000)}</span><span>-</span></div>
      <div class="ledger-row"><span>26 Des</span><span>GR-001 Ban Duravis ×4</span><span>${rupiah(5800000)}</span><span>-</span></div>
      <div class="ledger-row" style="font-weight:800;border-top:2px solid var(--line-strong);margin-top:4px;padding-top:8px"><span></span><span>Saldo Akhir 28 Des</span><span>${rupiah(194360000)}</span><span></span></div>
    `;
  }

  function renderAccApar(){
    const totalAP=SEED_AP.reduce((a,x)=>a+x.sisa,0);
    const totalAR=SEED_AR.reduce((a,x)=>a+x.sisa,0);
    $('aparKpi').innerHTML=`
      <div class="kpi k-red"><div class="kpi-label">Hutang (AP) Sisa</div><div class="kpi-value" style="font-size:1.2rem">${rupiah(totalAP)}</div><div class="kpi-sub">3 supplier · JPN 19.4jt terbesar</div></div>
      <div class="kpi k-amber"><div class="kpi-label">Piutang (AR) Sisa</div><div class="kpi-value" style="font-size:1.2rem">${rupiah(totalAR)}</div><div class="kpi-sub">4 pelanggan · Sinar Armada 8.7jt</div></div>
      <div class="kpi k-sky"><div class="kpi-label">Jatuh Tempo ≤7 hari</div><div class="kpi-value">1</div><div class="kpi-sub">CV Angkutan 735K (31 Des)</div></div>
      <div class="kpi k-green"><div class="kpi-label">Aging Rata</div><div class="kpi-value" style="font-size:1.1rem">18 hari</div><div class="kpi-sub">AP 25 · AR 12 hari rata</div></div>
    `;
    $('apTable').innerHTML=SEED_AP.map(a=>{
      const col=a.status==='Lunas'?'#22c55e':a.status.includes('Belum')?'#f59e0b':'#38bdf8';
      const bg=a.status==='Lunas'?'#052e16':'#422006';
      return `<tr class="tr-hover"><td class="td-mono">${esc(a.id)}</td><td style="font-size:.80rem">${esc(a.supplier)}</td><td class="td-mono" style="font-size:.74rem">${esc(a.invoice)}<div class="td-sub">${esc(a.tgl)}</div></td><td style="font-size:.76rem">${esc(a.jatuh)}</td><td>${rupiah(a.total)}</td><td>${rupiah(a.bayar)}</td><td style="font-weight:700">${rupiah(a.sisa)}</td><td><span class="badge" style="color:${col};background:${bg};border-color:${col}">${esc(a.status)}</span></td></tr>`;
    }).join('');
    $('arTable').innerHTML=SEED_AR.map(a=>{
      const col=a.status==='Lunas'?'#22c55e':a.status.includes('Hampir')?'#f59e0b':a.status.includes('DP')?'#38bdf8':'#fbbf24';
      const bg=a.status==='Lunas'?'#052e16':a.status.includes('Hampir')?'#422006':'#0c4a6e';
      return `<tr class="tr-hover"><td class="td-mono">${esc(a.id)}</td><td style="font-size:.80rem">${esc(a.pelanggan)}</td><td class="td-mono" style="font-size:.74rem">${esc(a.invoice)}<div class="td-sub">${esc(a.tgl)}</div></td><td style="font-size:.76rem">${esc(a.jatuh)}</td><td>${rupiah(a.total)}</td><td style="font-weight:700">${rupiah(a.sisa)}</td><td><span class="badge" style="color:${col};background:${bg};border-color:${col}">${esc(a.status)}</span></td></tr>`;
    }).join('');
    $('agingDetail').innerHTML=`
      <div class="bar-row"><div class="bar-label">0-7 hari</div><div class="bar-track"><div class="bar-fill green" style="width:45%"></div></div><div class="bar-val">45%</div></div>
      <div class="bar-row"><div class="bar-label">8-30 hari</div><div class="bar-track"><div class="bar-fill amber" style="width:35%"></div></div><div class="bar-val">35%</div></div>
      <div class="bar-row"><div class="bar-label">31-60 hari</div><div class="bar-track"><div class="bar-fill red" style="width:20%"></div></div><div class="bar-val">20%</div></div>
      <div style="color:var(--muted);font-size:.74rem;margin-top:8px">CV Angkutan (735K) jatuh 31 Des — follow-up WA. Sinar Armada 8.7jt masih 26 hari.</div>
    `;
  }

  function renderAccAset(){
    $('asetTable').innerHTML=SEED_ASET.map(a=>`
      <tr class="tr-hover"><td class="td-mono">${esc(a.kode)}</td><td><div class="td-strong">${esc(a.nama)}</div></td><td>${softBadge(a.kategori,'#94a3b8')}</td><td style="font-size:.76rem">${esc(a.tgl)}</td><td>${rupiah(a.harga)}</td><td>${a.umur} th</td><td>${rupiah(a.susutTh)}</td><td style="color:#f87171">${rupiah(a.akumulasi)}</td><td style="font-weight:700;color:#22c55e">${rupiah(a.nilaiBuku)}</td><td style="font-size:.76rem">${esc(a.lokasi)}</td></tr>
    `).join('');
  }

  function renderAccPajak(){
    const ppnOut=SEED_PAJAK.filter(p=>p.jenis.includes('Keluaran') && p.periode==='2026-12').reduce((a,p)=>a+p.pajak,0);
    const ppnIn=SEED_PAJAK.filter(p=>p.jenis.includes('Masukan') && p.periode==='2026-12').reduce((a,p)=>a+p.pajak,0);
    const kurang=ppnOut-ppnIn;
    $('pajakKpi').innerHTML=`
      <div class="kpi k-amber"><div class="kpi-label">PPN Keluaran Des</div><div class="kpi-value" style="font-size:1.15rem">${rupiah(ppnOut)}</div><div class="kpi-sub">3 faktur · 11% dari penjualan</div></div>
      <div class="kpi k-green"><div class="kpi-label">PPN Masukan Des</div><div class="kpi-value" style="font-size:1.15rem">${rupiah(ppnIn)}</div><div class="kpi-sub">4 faktur · kredit pajak</div></div>
      <div class="kpi ${kurang>0?'k-red':'k-green'}"><div class="kpi-label">${kurang>0?'Kurang Bayar':'Lebih Bayar'}</div><div class="kpi-value" style="font-size:1.15rem">${rupiah(Math.abs(kurang))}</div><div class="kpi-sub">${kurang>0?'Setor ke DJP 15 Jan 2027':'Kompensasi bulan depan'}</div></div>
      <div class="kpi k-purple"><div class="kpi-label">PPh21 Des</div><div class="kpi-value" style="font-size:1.15rem">${rupiah(485000)}</div><div class="kpi-sub">e-Bupot · setor 10 Jan</div></div>
    `;
    $('pajakTable').innerHTML=SEED_PAJAK.map(p=>`
      <tr class="tr-hover"><td class="td-mono">${esc(p.periode)}</td><td><div class="td-strong">${esc(p.jenis)}</div></td><td>${p.dasar? rupiah(p.dasar):'—'}</td><td style="font-weight:700">${rupiah(p.pajak)}</td><td>${p.status.includes('Sudah')?'<span class="badge" style="color:#22c55e;background:#052e16;border-color:#22c55e">Selesai</span>':p.status.includes('Belum')?'<span class="badge" style="color:#f59e0b;background:#422006;border-color:#f59e0b">Belum Setor</span>':'<span class="badge" style="color:#38bdf8;background:#0c4a6e;border-color:#38bdf8">Kredit</span>'}</td><td style="font-size:.76rem">${esc(p.jatuh)}</td><td style="font-size:.76rem">${esc(p.efaktur)}</td></tr>
    `).join('');
  }

  // ========= LAPORAN EKSEKUTIF =========
  function renderLaporanEksekutif(){
    const keu=SEED_LAPORAN.keuangan;
    $('lapEksekutifKpi').innerHTML=`
      <div class="kpi k-green"><div class="kpi-label">Laba Bersih Des (MTD)</div><div class="kpi-value" style="font-size:1.25rem">${rupiah(keu.labaBersih)}</div><div class="kpi-sub">Margin ${Math.round(keu.labaBersih/(keu.pendapatanJasa+keu.pendapatanPart)*100)}%</div></div>
      <div class="kpi k-sky"><div class="kpi-label">Pendapatan Total</div><div class="kpi-value" style="font-size:1.25rem">${rupiah(keu.pendapatanJasa+keu.pendapatanPart)}</div><div class="kpi-sub">Jasa ${rupiah(keu.pendapatanJasa)} + Part ${rupiah(keu.pendapatanPart)}</div></div>
      <div class="kpi k-amber"><div class="kpi-label">HPP</div><div class="kpi-value" style="font-size:1.25rem">${rupiah(keu.hpp)}</div><div class="kpi-sub">39% dari pendapatan</div></div>
      <div class="kpi k-red"><div class="kpi-label">Beban Gaji</div><div class="kpi-value" style="font-size:1.25rem">${rupiah(keu.bebanGaji)}</div><div class="kpi-sub">13% · Payroll 7 karyawan</div></div>
    `;
    $('lapLabaRugi').innerHTML=`
      <div class="ledger-row" style="font-weight:700"><span></span><span>Pendapatan</span><span style="text-align:right">${rupiah(keu.pendapatanJasa+keu.pendapatanPart)}</span><span></span></div>
      <div class="ledger-row"><span>4101</span><span>Pendapatan Jasa Bengkel</span><span style="text-align:right">${rupiah(keu.pendapatanJasa)}</span><span></span></div>
      <div class="ledger-row"><span>4102</span><span>Pendapatan Penjualan Sparepart</span><span style="text-align:right">${rupiah(keu.pendapatanPart)}</span><span></span></div>
      <div class="ledger-row"><span>5101</span><span>HPP Sparepart</span><span></span><span style="text-align:right;color:#f87171">(${rupiah(keu.hpp)})</span></div>
      <div class="ledger-row" style="font-weight:700;background:var(--navy-900)"><span></span><span>Laba Kotor</span><span style="text-align:right;color:#22c55e">${rupiah(keu.labaKotor)}</span><span></span></div>
      <div class="ledger-row"><span>5102</span><span>Beban Gaji & Tunjangan</span><span></span><span style="text-align:right;color:#f87171">(${rupiah(keu.bebanGaji)})</span></div>
      <div class="ledger-row"><span>5109</span><span>Beban Penyusutan</span><span></span><span style="text-align:right;color:#f87171">(${rupiah(4500000)})</span></div>
      <div class="ledger-row" style="font-weight:800;border-top:2px solid var(--line-strong)"><span></span><span>Laba Bersih</span><span style="text-align:right;color:#22c55e">${rupiah(keu.labaBersih)}</span><span></span></div>
    `;
    $('lapNeraca').innerHTML=`
      <div class="ledger-row head"><span>Kode</span><span>Akun</span><span>Saldo</span><span></span></div>
      <div class="ledger-row"><span>1102</span><span>Bank BCA</span><span style="text-align:right">${rupiah(452000000)}</span><span></span></div>
      <div class="ledger-row"><span>1201</span><span>Piutang Usaha</span><span style="text-align:right">${rupiah(98000000)}</span><span></span></div>
      <div class="ledger-row"><span>1301</span><span>Persediaan</span><span style="text-align:right">${rupiah(194360000)}</span><span></span></div>
      <div class="ledger-row"><span>1501</span><span>Aset Tetap (net)</span><span style="text-align:right">${rupiah(656000000)}</span><span></span></div>
      <div class="ledger-row" style="font-weight:700;background:var(--navy-900)"><span></span><span>Total Aset</span><span style="text-align:right">${rupiah(1400360000)}</span><span></span></div>
      <div class="ledger-row"><span>2101</span><span>Hutang Usaha</span><span></span><span style="text-align:right">${rupiah(212000000)}</span></div>
      <div class="ledger-row"><span>3101</span><span>Modal + Laba</span><span></span><span style="text-align:right">${rupiah(1242360000)}</span></div>
    `;
    $('lapArusKas').innerHTML=`
      <div class="ledger-row"><span>Operasi</span><span>Laba bersih + penyusutan + perubahan modal kerja</span><span style="text-align:right">${rupiah(51200000)}</span><span></span></div>
      <div class="ledger-row"><span>Investasi</span><span>Pembelian peralatan — tidak ada Des</span><span style="text-align:right">0</span><span></span></div>
      <div class="ledger-row"><span>Pendanaan</span><span>—</span><span style="text-align:right">0</span><span></span></div>
      <div class="ledger-row" style="font-weight:800;border-top:2px solid var(--line-strong)"><span></span><span>Kenaikan Kas Des (MTD)</span><span style="text-align:right;color:#22c55e">${rupiah(51200000)}</span><span></span></div>
    `;
    $('auditTrail').innerHTML=`
      <div class="tl-item ok"><div class="tl-title">WO-004 Selesai — HiAce Ambulance B 1919 RA · Sinta Dewi · 24 Des 10:15</div><div class="tl-sub">QC lolos 20/20 · Invoice 780K PPN 11% · Transfer BCA lunas</div></div>
      <div class="tl-item"><div class="tl-title">PO-002 Dibuat — Alphard JPN 19.4jt · Budi Santoso · 26 Des 14:30</div><div class="tl-sub">Menunggu approve HO · Headlamp LED AFS LH ×2 + Harness ×3</div></div>
      <div class="tl-item warn"><div class="tl-title">GR-002 Selisih -2 — Aki NS60 · Ayu Lestari · 27 Des 14:00</div><div class="tl-sub">PO-003 kurang kirim 2 — klaim supplier PT GS Astra</div></div>
      <div class="tl-item"><div class="tl-title">Payroll Des Draft — Sinta Dewi · 27 Des 16:00</div><div class="tl-sub">2 karyawan sample — bruto 15.1jt · netto 14.25jt · menunggu closing</div></div>
      <div class="tl-item"><div class="tl-title">Scan ELM327 — B 4567 EF Dutro (P0299+P0620) · Akbar Fauzi · 28 Des 07:45</div><div class="tl-sub">Tracer merah Turbo & Alternator · Auto WO-001 65% · Multi-agent 5 agen</div></div>
    `;
  }

  function renderLaporanOperasional(){
    $('lapOperasional').innerHTML=`
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:12px">
        <div class="mini-kpi"><div class="label">WO Selesai Tepat Waktu</div><div class="val" style="color:#22c55e">88%</div><div class="sub">Target 90% · 2 WO lewat estimasi</div></div>
        <div class="mini-kpi"><div class="label">Rata Jam/WO</div><div class="val">2.4 jam</div><div class="sub">Mekanik produktivitas 91%</div></div>
        <div class="mini-kpi"><div class="label">Repeat Order 30d</div><div class="val" style="color:#38bdf8">34%</div><div class="sub">Loyalty · Fleet paling tinggi</div></div>
      </div>
      <div class="table-wrap"><table class="data"><thead><tr><th>Mekanik</th><th>WO</th><th>Selesai</th><th>On-Time</th><th>CSAT</th><th>Produktivitas</th></tr></thead><tbody>${SEED_KPI.map(k=> `<tr><td class="td-strong">${esc(k.karyawan)}</td><td>${k.wo}</td><td>${k.selesai}</td><td>${k.onTime}%</td><td>${k.csat}</td><td>${k.produktivitas}%</td></tr>`).join('')}</tbody></table></div>
    `;
    const totalNilai=SEED_SPAREPART.reduce((a,p)=>a+p.hpp*p.stok,0);
    $('lapInventory').innerHTML=`
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:12px">
        <div class="mini-kpi"><div class="label">Nilai Persediaan</div><div class="val" style="font-size:1rem">${rupiah(totalNilai)}</div><div class="sub">FIFO · 12 SKU · 7 gudang</div></div>
        <div class="mini-kpi"><div class="label">Akurasi Stok</div><div class="val" style="color:#22c55e">98.4%</div><div class="sub">Opname 28 Des — selisih -2 Aki</div></div>
        <div class="mini-kpi"><div class="label">Perputaran</div><div class="val">4.2×/bln</div><div class="sub">Fast moving 42→18 Oli</div></div>
      </div>
      <div class="bar-row"><div class="bar-label">Oli Helix</div><div class="bar-track"><div class="bar-fill green" style="width:78%"></div></div><div class="bar-val">Fast</div></div>
      <div class="bar-row"><div class="bar-label">Ban Duravis</div><div class="bar-track"><div class="bar-fill green" style="width:55%"></div></div><div class="bar-val">Fast</div></div>
      <div class="bar-row"><div class="bar-label">Harness Angkot</div><div class="bar-track"><div class="bar-fill red" style="width:8%"></div></div><div class="bar-val">Stok 0</div></div>
    `;
    $('lapHrd').innerHTML=`
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:12px">
        <div class="mini-kpi"><div class="label">Kehadiran Des</div><div class="val">97%</div><div class="sub">Terlambat 1 · Cuti 1</div></div>
        <div class="mini-kpi"><div class="label">Lembur Total</div><div class="val">2.5 jam</div><div class="sub">Akbar 2.5j · Budi 0</div></div>
        <div class="mini-kpi"><div class="label">Cuti Terpakai</div><div class="val">3 hari</div><div class="sub">Sisa rata 9/12</div></div>
      </div>
      <div class="table-wrap"><table class="data"><thead><tr><th>Karyawan</th><th>Jabatan</th><th>Hadir</th><th>Lembur</th><th>Cuti</th><th>Grade</th></tr></thead><tbody><tr><td>Akbar Fauzi</td><td>Mekanik Diesel</td><td>28/28</td><td>2.5j</td><td>0</td><td>A</td></tr><tr><td>Sinta Dewi</td><td>Finance</td><td>27/28</td><td>0</td><td>1</td><td>A</td></tr></tbody></table></div>
    `;
  }

  // ========= LEGACY MEKANIK etc =========
  function renderMekanik(store){
    const repairs=store.repairs;
    if(!$('mechGrid')) return;
    $('mechGrid').innerHTML=store.mechanics.map(m=>{
      const my=repairs.filter(r=>r.mekanikId===m.id); const done=my.filter(r=>r.status==='selesai').length; const pending=my.filter(r=>r.status==='pending').length;
      return `<div class="mech-card"><div class="mech-avatar">${esc(m.nama.split(' ').map(p=>p[0]).join('').toUpperCase().slice(0,2))}</div><div class="mech-name">${esc(m.nama)}</div><div class="mech-role">${esc(m.peran)} · ${esc(m.cabang||'')}</div><div class="mech-spec">${esc(m.spesialisasi)}<br>${esc(m.telepon)}</div><div class="mech-stat"><span>Laporan: <b>${my.length}</b></span><span>Selesai: <b>${done}</b></span><span>Pending: <b>${pending}</b></span></div></div>`;
    }).join('');
  }
  function renderAnalitik(store){
    if(!$('compBars2')) return;
    const counts=componentCounts(store); const max=counts.length?counts[0][1]:1;
    $('compBars2').innerHTML=counts.map(([c,n])=>`<div class="bar-row"><div class="bar-label">${esc(c.toUpperCase())}</div><div class="bar-track"><div class="bar-fill red" style="width:${Math.round(n/max*100)}%"></div></div><div class="bar-val">${n}×</div></div>`).join('');
    $('statusBars').innerHTML=Object.keys(REPAIR_META).map(s=>{ const n=store.repairs.filter(r=>r.status===s).length; const total=store.repairs.length||1; const cls=s==='selesai'?'green':s==='pending'?'amber':s==='verifikasi'?'':'red'; return `<div class="bar-row"><div class="bar-label">${REPAIR_META[s].label}</div><div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.round(n/total*100)}%"></div></div><div class="bar-val">${n}</div></div>`; }).join('');
    if($('mechanicStats')) $('mechanicStats').innerHTML=store.mechanics.map(m=>{ const my=store.repairs.filter(r=>r.mekanikId===m.id); return `<tr><td class="td-strong">${esc(m.nama)}</td><td>${esc(m.peran)}</td><td>${my.length}</td><td>${my.filter(r=>r.status==='selesai').length}</td></tr>`; }).join('');
    const tCounts=tipeCounts(store); const maxT=tCounts.length?tCounts[0][1]:1;
    if($('tipeBars')) $('tipeBars').innerHTML=tCounts.map(([t,n])=>{ const vt=VEHICLE_TYPES.find(x=>x.id===t); const grup=vt?vt.grup:'lainnya'; const cls=grup==='mobil-penumpang'?'':grup==='motor'?'purple':grup==='khusus'?'red':'amber'; return `<div class="bar-row"><div class="bar-label"><span>${vt?vt.icon:'🚗'}</span> ${esc(tipeLabel(t))} <span style="color:var(--muted);font-weight:400;font-size:.72rem">(${esc(grupLabel(grup))})</span></div><div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.round(n/maxT*100)}%"></div></div><div class="bar-val">${n}</div></div>`; }).join('')||'<div class="empty">Belum ada data tipe.</div>';
  }

  // ========= BILLING =========
  function renderBilling(store){
    const el=$('billingQuota'); if(!el) return;
    const url=window.SUPABASE_URL, key=window.SUPABASE_ANON_KEY;
    if(!url||!key){ el.textContent='(set SUPABASE_URL/ANON_KEY untuk cek quota live)'; return; }
    fetch(url+'/rest/v1/v_billing_usage?select=*', {headers:{apikey:key, Authorization:'Bearer '+key}})
      .then(r=>r.json()).then(j=>{ el.textContent = JSON.stringify(j[0]||j).slice(0,200); }).catch(e=>{ el.textContent='gagal fetch '+e; });
  }
  async function checkoutPro(){
    const btn=$('btnCheckoutPro'); const orderEl=$('orderId'); const statusEl=$('billingStatus');
    const url = window.SUPABASE_URL; const key = window.SUPABASE_ANON_KEY;
    if(!url || !key){
      toast('SUPABASE_URL belum set — pakai mock order');
      const mockOrder = 'BF-MOCK-'+Date.now();
      if(orderEl) orderEl.textContent = mockOrder;
      if(statusEl){ statusEl.textContent='mock — set .env.example'; statusEl.className='badge'; }
      setTimeout(()=>{ toast('Mock checkout → Midtrans Sandbox (demo)'); window.open('https://app.sandbox.midtrans.com/snap/v2/vtweb/'+mockOrder,'_blank'); }, 800);
      try{ window.open('../../samples/invoice-sample.pdf','_blank'); }catch(_){}
      return;
    }
    if(btn){ btn.disabled=true; btn.textContent='⏳ Membuat Snap...'; }
    try{
      let bengkel_id = null;
      try{ const r = await fetch(url + '/rest/v1/bengkel?select=id&limit=1', { headers:{ apikey:key, Authorization:'Bearer '+key }}); const j = await r.json(); bengkel_id = j?.[0]?.id; }catch(_){}
      if(!bengkel_id){ toastErr('bengkel_id tidak ditemukan — cek RLS'); if(btn){btn.disabled=false; btn.textContent='💳 Bayar Pro via Midtrans';} return; }
      const endpoint = window.MIDTRANS_FN_URL || (url + '/functions/v1/midtrans-checkout');
      const r2 = await fetch(endpoint, { method:'POST', headers:{ 'Content-Type':'application/json', apikey:key, Authorization:'Bearer '+key }, body: JSON.stringify({ bengkel_id, plan_id:'pro' }) });
      const j2 = await r2.json();
      if(orderEl) orderEl.textContent = j2.order_id || j2.orderId || '-';
      if(statusEl){ statusEl.textContent = j2.mock ? 'mock — set MIDTRANS_SERVER_KEY' : 'redirecting...'; }
      toast('Order ' + (j2.order_id||'') + ' — redirect ke Midtrans');
      if(j2.redirect_url) window.open(j2.redirect_url,'_blank');
    }catch(e){ toastErr('Checkout gagal', e); if($('billingStatus')){$('billingStatus').textContent='error';} }finally{ if(btn){ btn.disabled=false; btn.textContent='💳 Bayar Pro via Midtrans'; } }
  }
  function downloadInvoice(){ const a=document.createElement('a'); a.href='../../samples/invoice-sample.pdf'; a.download='invoice-sample.pdf'; document.body.appendChild(a); a.click(); a.remove(); toast('Download invoice PPN sample'); }
  function exportCSV(kind){ toast('⬇ Export '+kind+' — CSV generating... (demo, data dari seed)'); const data=kind==='stok'? SEED_SPAREPART : kind==='pelanggan'? SEED_PELANGGAN : kind==='kendaraan'? getStore().vehicles : SEED_WO; const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=kind+'.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),500); }

  // ========= LEGACY modal for laporan =========
  function openModal(){
    const store=getStore(); const vOpts=store.vehicles.map(v=>`<option value="${esc(v.id)}">${esc(v.nama)} — ${esc(tipeLabel(v.tipe))}</option>`).join(''); const mOpts=store.mechanics.map(m=>`<option value="${esc(m.id)}">${esc(m.nama)}</option>`).join('');
    $('modalBody').innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0">Tambah Laporan</h3></div><div class="sub">Untuk backend live sync ke Supabase <code>perbaikan</code>.</div><div class="field-row"><div class="field"><label>Kendaraan</label><select id="mVehicle">${vOpts}</select></div><div class="field"><label>Mekanik</label><select id="mMechanic">${mOpts}</select></div></div><div class="field-row"><div class="field"><label>Komponen</label><input type="text" id="mComponent" placeholder="alternator, radiator, ..." value="alternator"></div><div class="field"><label>Skenario</label><input type="text" id="mScenario" placeholder="Alternator Rusak"></div></div><div class="field"><label>DTC (pisah koma)</label><input type="text" id="mDTC" placeholder="P0563, P0620"></div><div class="field"><label>Diagnosa / catatan</label><textarea id="mNote" placeholder="Hasil diagnosa..."></textarea></div><div class="modal-actions"><button class="btn outline" onclick="App.closeModal()" type="button">Batal</button><button class="btn green" id="mSave" type="button">💾 Simpan</button></div>`;
    $('modal').classList.add('open'); $('mSave').addEventListener('click', ()=> saveRepair(store));
  }
  function saveRepair(store){ const vId=$('mVehicle').value; const mId=$('mMechanic').value; const comp=$('mComponent').value.trim(); const scen=$('mScenario').value.trim()||'-'; const dtc=$('mDTC').value.split(',').map(s=>s.trim()).filter(Boolean); const note=$('mNote').value.trim(); if(!comp){ toast('Isi komponen dulu'); return; } const now=new Date(); const repair={ id:'r'+Date.now(), kendaraanId:vId, komponen:comp.toLowerCase(), skenario:scen, mekanikId:mId, status:'pending', dt:now.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}), tanggal:now.toISOString().slice(0,10), diagnostik:note||'(belum diisi)', dtc:dtc, biaya: 500000 }; store.repairs.push(repair); saveStore(store); closeModal(); toast('Laporan baru disimpan'); render('laporan'); }
  function randomAutoDetect(){ const store=getStore(); const v=store.vehicles[Math.floor(Math.random()*store.vehicles.length)]; const res=simulateAutoDetect(v.tipe); showTraceAnimation(v,res); if(!res.sehat){ const first=res.details[0]; const now=new Date(); const rep={ id:'r'+Date.now(), kendaraanId:v.id, komponen:first.komponen, skenario:first.skenario, mekanikId:store.mechanics[1]?.id||store.mechanics[0].id, status:'pending', dt:now.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}), tanggal:now.toISOString().slice(0,10), diagnostik: res.details.map(d=>`${d.code}: ${d.diagnostik}`).join(' | ')+` | Live: RPM ${res.live.rpm}`, dtc:res.dtc, biaya: 750000 }; store.repairs.push(rep); saveStore(store); } try{ activate('executive'); setTimeout(applyRBAC, 200); }catch(_){} }


  // ---------- RBAC & Login ----------
  const ROLE_PERMS = {
    'Super Admin': { all:true, label:'👑 Super Admin' },
    'Kepala Cabang': { master:false, crm:true, erp:true, inv:true, hrd:true, acc:'read', reports:true, billing:false, ecu:true },
    'Finance': { master:false, crm:false, erp:'read', inv:'approve', hrd:true, acc:true, reports:true, billing:true, ecu:false },
    'Kasir': { master:false, crm:true, erp:['billing','wo-read'], inv:'gr', hrd:false, acc:false, reports:false, billing:true, ecu:false },
    'Mekanik': { master:false, crm:false, erp:true, inv:false, hrd:false, acc:false, reports:false, billing:false, ecu:true },
    'Auditor': { readOnly:true, master:'read', crm:'read', erp:'read', inv:'read', hrd:'read', acc:'read', reports:'read', billing:'read', ecu:'read' }
  };
  function getRole(){ try{ const r=localStorage.getItem('bf_role'); return r? JSON.parse(r) : {role:'Super Admin', branch:'CB01'}; }catch(e){ return {role:'Super Admin', branch:'CB01'}; } }
  function setRole(o){ try{ localStorage.setItem('bf_role', JSON.stringify(o)); }catch(e){} }
  function isReadOnly(){ const r=getRole().role; return r==='Auditor'; }
  function canWrite(pageId){
    const role=getRole().role;
    if(role==='Super Admin') return true;
    if(role==='Auditor') return false;
    if(role==='Mekanik') return ['erp-wo','ecu','armada','laporan'].includes(pageId);
    if(role==='Kasir') return ['erp-wo','billing','inv-gr','crm-booking'].includes(pageId);
    if(role==='Finance') return ['acc-coa','acc-jurnal','acc-apar','acc-aset','acc-pajak','inv-po','hrd-payroll','laporan-eksekutif'].includes(pageId);
    return true;
  }
  function applyRBAC(){
    const cur=getRole();
    const badge=$('roleBadge'); if(badge) badge.textContent=`👤 ${cur.role} (${cur.branch})`;
    // Mask VIN for Auditor
    // Disable Add buttons for readOnly
    const readOnly=isReadOnly();
    document.querySelectorAll('button').forEach(b=>{
      if(readOnly && (b.textContent.includes('Tambah')||b.textContent.includes('Buat')||b.textContent.includes('Closing')||b.textContent.includes('Approve'))){
        b.disabled=true; b.title='Read-only (Auditor)'; b.style.opacity='.5';
      } else { b.disabled=false; b.style.opacity='1'; }
    });
    // Hide nav per role for Mekanik/Kasir
    const role=cur.role;
    document.querySelectorAll('.nav-link[data-page]').forEach(a=>{
      const page=a.dataset.page;
      let hide=false;
      if(role==='Mekanik' && !['executive','erp-wo','ecu','armada','laporan','mekanik'].includes(page)) hide=true;
      // Kasir sees all but limited write - no hide
      if(role==='Auditor') a.style.opacity='0.9'; else a.style.opacity='1';
      a.style.display = hide ? 'none' : 'flex';
    });
    // hide empty nav-group headers when all its items are hidden
    document.querySelectorAll('.nav-group').forEach(g=>{
      const items=g.nextElementSibling;
      if(items && items.classList.contains('nav-group-items')){
        const visibleLinks=Array.from(items.querySelectorAll('.nav-link')).filter(a=> a.style.display!=='none');
        const shouldHide = visibleLinks.length===0 && (getRole().role==='Mekanik');
        g.style.display = shouldHide ? 'none' : 'flex';
        items.style.display = shouldHide ? 'none' : 'flex';
        if(!shouldHide && !g.classList.contains('collapsed') && window.innerWidth>1024){
          // recalc maxHeight after RBAC visibility change - fixed 800px
          items.style.maxHeight='800px';
        }
      }
    });
  }
  function openLogin(){ $('loginModal').classList.add('open'); }
  function closeLogin(){ $('loginModal').classList.remove('open'); applyRBAC(); toast('Role: '+getRole().role+' ('+getRole().branch+')'); }
  function login(role,branch){ setRole({role,branch}); const sel=$('branchSel'); if(sel) sel.value=branch; closeLogin(); render(getCurrentPage()); }
  function logout(){ localStorage.removeItem('bf_role'); toast('Logout — kembali ke Super Admin'); setRole({role:'Super Admin', branch:'CB01'}); applyRBAC(); }
  function getCurrentPage(){ const active=document.querySelector('.page.active'); return active? active.id.replace('page-','') : 'executive'; }

  // ---------- Export PDF/Excel ----------
  function exportPDF(kind){
    try{
      const {jsPDF} = window.jspdf || {};
      if(!jsPDF){ toast('jsPDF belum load — pakai Export JSON'); return exportCSV(kind); }
      const doc=new jsPDF({orientation:'landscape', unit:'mm', format:'a4'});
      doc.setFontSize(14); doc.text('BengkelFlow Enterprise — '+kind.toUpperCase()+' — 28 Dec 2026', 14, 14);
      doc.setFontSize(8); doc.setTextColor(100);
      doc.text('PT BengkelFlow Digital · CB01 Mojokerto · PPN 11% · PSAK · 32 armada · Dicetak '+new Date().toLocaleString('id-ID')+' oleh '+getRole().role, 14, 20);
      let y=28; const line=(txt)=>{ doc.text(txt,14,y); y+=6; if(y>190){doc.addPage(); y=14;} };
      // Add content per kind
      if(kind==='labarugi'){
        const keu=SEED_LAPORAN.keuangan;
        doc.setFontSize(10); doc.setTextColor(0); line('LABA RUGI Des 2026 MTD');
        doc.setFontSize(8); line('Pendapatan Jasa: '+rupiah(keu.pendapatanJasa)); line('Pendapatan Part: '+rupiah(keu.pendapatanPart)); line('Total: '+rupiah(keu.pendapatanJasa+keu.pendapatanPart));
        line('HPP: ('+rupiah(keu.hpp)+')'); line('Laba Kotor: '+rupiah(keu.labaKotor)); line('Beban Gaji: ('+rupiah(keu.bebanGaji)+')'); line('Laba Bersih: '+rupiah(keu.labaBersih));
      } else if(kind==='stok'){
        doc.setFontSize(10); line('STOK REAL-TIME — 12 SKU — Nilai '+rupiah(SEED_SPAREPART.reduce((a,p)=>a+p.hpp*p.stok,0)));
        SEED_SPAREPART.slice(0,12).forEach(p=> line(p.sku+' — '+p.nama.slice(0,40)+' — '+p.gudang+' — '+p.stok+'/'+p.min+' — '+rupiah(p.hpp)));
      } else if(kind==='payroll'){
        doc.setFontSize(10); line('PAYROLL Des 2026 — Draft');
        SEED_PAYROLL.forEach(p=> line(p.periode+' — '+p.karyawan+' — Brutto '+rupiah(p.brutto)+' → Netto '+rupiah(p.netto)+' — '+p.status));
      } else {
        doc.setFontSize(8); line('Export '+kind+' — data JSON terlampir di Excel');
      }
      doc.save('BengkelFlow-'+kind+'-28Des2026.pdf');
      toast('📄 PDF '+kind+' diunduh');
    }catch(e){ toastErr('Export PDF gagal',e); exportCSV(kind); }
  }
  function exportExcel(kind){
    try{
      if(!window.XLSX){ toast('XLSX belum load — pakai JSON'); return exportCSV(kind); }
      let data=[] , sheetName=kind;
      if(kind==='stok') data=SEED_SPAREPART.map(p=>({SKU:p.sku, Nama:p.nama, Kategori:p.kategori, Gudang:p.gudang, Stok:p.stok, Min:p.min, HPP:p.hpp, Jual:p.jual}));
      else if(kind==='pelanggan') data=SEED_PELANGGAN.map(c=>({Nama:c.nama, Tipe:c.tipe, NPWP:c.npwp, Telp:c.telp, Tier:c.tier, Piutang:c.piutang, Lifetime:c.lifetime}));
      else if(kind==='wo') data=SEED_WO.map(w=>({ID:w.id, Nopol:w.nopol, Pelanggan:w.pelanggan, Layanan:w.layanan, Mekanik:w.mekanik, Status:w.status, Biaya:w.biaya}));
      else if(kind==='payroll') data=SEED_PAYROLL.map(p=>({Periode:p.periode, Karyawan:p.karyawan, Brutto:p.brutto, Netto:p.netto, Status:p.status}));
      else data=[{kind, note:'export generic', date:new Date().toISOString()}];
      const ws=XLSX.utils.json_to_sheet(data); const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0,31));
      XLSX.writeFile(wb, 'BengkelFlow-'+kind+'-28Des2026.xlsx');
      toast('📊 Excel '+kind+' diunduh');
    }catch(e){ toastErr('Export Excel gagal',e); }
  }
  // Override exportCSV to offer choice
  const _origExportCSV = exportCSV;
  exportCSV = function(kind){
    // Show choice: PDF / Excel / JSON
    const choice = prompt('Export '+kind+' — pilih: 1=PDF, 2=Excel, 3=JSON (default 1)','1');
    if(choice==='2') return exportExcel(kind);
    if(choice==='3') return _origExportCSV(kind);
    return exportPDF(kind);
  };

  // ---------- Supabase Sync Adapter ----------
  function saveSupa(){ const u=$('supaUrl')?.value?.trim(), k=$('supaKey')?.value?.trim(); if(!u||!k){ toast('Isi URL & Key dulu'); return; } localStorage.setItem('bf_supabase_url', u); localStorage.setItem('bf_supabase_key', k); toast('✅ Supabase config disimpan (local)'); }
  async function testSupa(){ const url=localStorage.getItem('bf_supabase_url')||$('supaUrl')?.value; const key=localStorage.getItem('bf_supabase_key')||$('supaKey')?.value; if(!url||!key){ toast('Set URL & Key dulu'); return; } toast('🔍 Test '+url.slice(0,28)+'...'); try{ const r=await fetch(url+'/rest/v1/pelanggan?select=*&limit=1', {headers:{apikey:key, Authorization:'Bearer '+key}}); const j=await r.json(); toast(r.ok?'✅ Supabase OK — '+JSON.stringify(j).slice(0,80):'⚠️ '+r.status+' '+JSON.stringify(j).slice(0,80)); }catch(e){ toast('❌ CORS/network — fallback local: '+e.message.slice(0,60)); } }
  async function syncToSupabase(table, data){
    const url=localStorage.getItem('bf_supabase_url') || window.SUPABASE_URL;
    const key=localStorage.getItem('bf_supabase_key') || window.SUPABASE_ANON_KEY;
    if(!url || !key){ console.log('Supabase not configured — local only', table); return {ok:false, reason:'no_config'}; }
    try{
      const r=await fetch(url+'/rest/v1/'+table, {method:'POST', headers:{apikey:key, Authorization:'Bearer '+key, 'Content-Type':'application/json', Prefer:'return=representation'}, body: JSON.stringify(data)});
      const j=await r.json(); return {ok:r.ok, data:j};
    }catch(e){ return {ok:false, error:e}; }
  }
  async function syncFromSupabase(table){
    const url=localStorage.getItem('bf_supabase_url') || window.SUPABASE_URL;
    const key=localStorage.getItem('bf_supabase_key') || window.SUPABASE_ANON_KEY;
    if(!url || !key) return null;
    try{ const r=await fetch(url+'/rest/v1/'+table+'?select=*', {headers:{apikey:key, Authorization:'Bearer '+key}}); return await r.json(); }catch(e){ return null; }
  }
  function openReceipt(){ window.open('assets/print/receipt-58mm.html','_blank'); }
  function openLabel(){ window.open('assets/print/label-sparepart.html','_blank'); }


  function init(){
    // Prefill Supabase URL from storage
    setTimeout(()=>{ const u=localStorage.getItem('bf_supabase_url'), k=localStorage.getItem('bf_supabase_key'); const iu=$('supaUrl'), ik=$('supaKey'); if(iu&&u) iu.value=u; if(ik&&k) ik.value=k; }, 300);

    // restore last page from hash or localStorage
    let startPage='executive';
    try{
      const saved=localStorage.getItem('bf_page');
      const hash=location.hash ? location.hash.replace('#','').trim() : '';
      if(hash && document.getElementById('page-'+hash)) startPage=hash;
      else if(saved && document.getElementById('page-'+saved)) startPage=saved;
    }catch(e){}

    document.querySelectorAll('.nav-link[data-page]').forEach(n=> n.addEventListener('click', e=>{ e.preventDefault(); activate(n.dataset.page); }));
    // nav-group collapse - accurate with aria and resize handling (fixed: no scrollHeight, use 800px)
    document.querySelectorAll('.nav-group').forEach(g=>{
      const items=g.nextElementSibling;
      if(items && items.classList.contains('nav-group-items')){
        g.setAttribute('role','button');
        g.setAttribute('tabindex','0');
        g.setAttribute('aria-expanded', g.classList.contains('collapsed') ? 'false' : 'true');
        // init maxHeight - use fixed 800px (cukup untuk 7 items ~280px) agar tidak terpotong jika scrollHeight masih 0
        if(!g.classList.contains('collapsed')) items.style.maxHeight='800px';
        else items.style.maxHeight='0';
        const toggle=()=>{
          const isCollapsed=g.classList.toggle('collapsed');
          g.setAttribute('aria-expanded', isCollapsed ? 'false' : 'true');
          if(isCollapsed) items.style.maxHeight='0';
          else items.style.maxHeight='800px';
        };
        g.addEventListener('click', toggle);
        g.addEventListener('keydown', e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); toggle(); }});
      }
    });
    // responsive reset on resize (fixed)
    window.addEventListener('resize', ()=>{
      document.querySelectorAll('.nav-group').forEach(g=>{
        const items=g.nextElementSibling;
        if(items && items.classList.contains('nav-group-items') && !g.classList.contains('collapsed')){
          if(window.innerWidth > 1024) items.style.maxHeight='800px';
          else items.style.maxHeight='none';
        }
      });
    });
    window.addEventListener('hashchange', ()=>{
      const h=(location.hash||'').replace('#','').trim();
      if(h && document.getElementById('page-'+h) && h!==getCurrentPage()) activate(h);
    });
    const btnNew=$('btnNewReport'); if(btnNew) btnNew.addEventListener('click', openModal);
    const btnAuto=$('btnAutoDetect'); if(btnAuto) btnAuto.addEventListener('click', randomAutoDetect);
    const btnClose=$('btnCloseAuto'); if(btnClose) btnClose.addEventListener('click', ()=> $('autoPanel').style.display='none');
    $('modal').addEventListener('click', e=>{ if(e.target===$('modal')) closeModal(); });
    document.addEventListener('keydown', e=>{ if(e.key==='Escape'){ closeModal(); const ap=$('autoPanel'); if(ap) ap.style.display='none'; }});
    const btnReset=$('btnReset'); if(btnReset) btnReset.addEventListener('click', ()=>{ if(confirm('Reset ke seed 32 kendaraan (16 tipe)?')){ localStorage.removeItem(STORAGE_KEY); armadaGrupFilter='all'; armadaTipeFilter='all'; render('executive'); toast('Data direset 32 kendaraan'); }});
    const sel=$('branchSel'); if(sel) sel.addEventListener('change', ()=> toast('Cabang aktif: '+sel.value+' — filter diterapkan (demo: semua data tetap tampil)'));
    // legacy search listeners delegated inside renderers
    activate(startPage); setTimeout(applyRBAC, 200);
    // ensure active sidebar link visible after RBAC
    setTimeout(()=>{ try{ const cur=getCurrentPage(); const al=document.querySelector('.nav-link[data-page="'+cur+'"]'); if(al) al.scrollIntoView({block:'nearest'}); }catch(_){} }, 350);
  }
  return { activate, closeModal, showVehicle, showPelanggan, toast, checkoutPro, downloadInvoice, exportCSV, exportPDF, exportExcel, openLogin, closeLogin, login, logout, saveSupa, testSupa, syncToSupabase, syncFromSupabase, openReceipt, openLabel, init, getCurrentPage };
})();
window.App = App; try{ if(window.App) window.App=App; }catch(_){}
document.addEventListener('DOMContentLoaded', ()=> App.init());
