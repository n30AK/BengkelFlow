// BengkelFlow Admin Dashboard — v1.2 tracer real-time + multi-agent + 4 grup
// Sentry (optional) — set window.SENTRY_DSN sebelum load
const Sentry = window.Sentry || { captureException:()=>{}, init:()=>{} };
try{ if(window.SENTRY_DSN) Sentry.init({ dsn: window.SENTRY_DSN, tracesSampleRate: 0.1, environment: location.hostname.includes('github.io')?'prod':'dev' }); }catch(_){}
const App = (function(){
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\"/g,'&quot;').replace(/'/g,'&#39;');
  let armadaGrupFilter='all', armadaTipeFilter='all';

  function badgeHtml(obj){ const m=obj.meta; return `<span class="badge" style="color:${m.color};background:${m.bg};border-color:${m.border}">${m.label}</span>`; }
  function vehicleBadge(s){ return badgeHtml({meta:STATUS_META[s]||STATUS_META.normal}); }
  function repairBadge(s){ return badgeHtml({meta:REPAIR_META[s]||REPAIR_META.pending}); }
  function toastErr(msg, err){ try{ if(err) Sentry.captureException(err); }catch(_){} toast(msg); }
  function toast(msg){ const t=$('toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(t._timer); t._timer=setTimeout(()=>t.classList.remove('show'),2600); }
  function grupInfo(tipe){ const vt=VEHICLE_TYPES.find(x=>x.id===tipe); return vt?{grup:vt.grup,icon:vt.icon,label:vt.label}:{grup:'lainnya',icon:'🚗',label:tipe}; }

  function activate(pageId){
    if(!pageId || !document.getElementById('page-'+pageId)) pageId='overview';
    document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+pageId));
    document.querySelectorAll('.nav-link[data-page]').forEach(n=>n.classList.toggle('active',n.dataset.page===pageId));
    const titles={
      overview:['Dashboard','32 armada · 16 tipe · 4 grup · Enterprise Management System & UDS Tracer'],
      armada:['Armada','32 kendaraan · 16 tipe — filter grup & scan tracer + Alphard'],
      laporan:['Laporan Perbaikan','Auto-detect DTC + multi-agent AI'],
      mekanik:['Mekanik','Tim & performa mekanik workshop'],
      erp:['ERP & Operasional','Work Order, Service Bay Scheduling, Procurement (PO → GRN) & Multi-Cabang'],
      crm:['CRM & Fleet Accounts','Pelanggan Korporat/Retail, Pipeline Kontrak SLA, Reminder Servis & Tiket CS'],
      hrd:['HRD & Payroll','Master Karyawan, Absensi/Lembur, Komisi WO Otomatis, PPh 21, BPJS & Slip Gaji'],
      accounting:['Accounting & Finance','COA PSAK, Jurnal Umum Double-Entry, Buku Besar, AR/AP, Laba Rugi & Neraca'],
      inventory:['Inventory & Gudang','Master SKU Sparepart, Reorder Point (ROP), Kartu Stok IN/OUT & Stock Opname'],
      master:['Master Data','Katalog Jasa Flat-Rate, Supplier Principal, Gudang/Bay, COA & Konfigurasi Pajak'],
      reports:['Laporan Enterprise','Pusat Laporan Lintas Modul — Export CSV (Excel), JSON & Print PDF'],
      billing:['Billing Pro','Paket Free Trial & Pro Enterprise Midtrans Snap'],
      analitik:['Analitik Armada','Sebaran 16 tipe, komponen & performa mekanik']
    };
    const t=titles[pageId]||titles.overview;
    $('pageTitle').innerHTML=t[0].replace(/\b(Admin|Mekanik|Armada|ERP|CRM|HRD|Accounting|Inventory|Master|Laporan)\b/,'<span>$1</span>');
    $('pageSub').textContent=t[1];
    if(location.hash !== '#'+pageId){ try{ history.replaceState(null,'','#'+pageId); }catch(_){} }
    render(pageId); $('main').scrollTop=0;
  }
  function render(pageId){
    const store=getStore();
    const fn={overview:renderOverview, armada:renderArmada, laporan:renderLaporan, mekanik:renderMekanik, analitik:renderAnalitik, billing:renderBilling}[pageId];
    if(fn) fn(store);
    if(window.EMS && typeof window.EMS.render==='function') window.EMS.render(pageId);
  }

  // ---------- tracer helpers ----------
  function buildTraceHtml(path, failedModuls){
    // path: array of modul names, failedModuls: set of komponen yang merah (lowercase)
    return path.map((name,i)=>{
      const key=name.toLowerCase().replace(/[^a-z0-9]/g,'');
      const isFailed = failedModuls.has(name.toLowerCase()) || failedModuls.has(key) || Array.from(failedModuls).some(f=> name.toLowerCase().includes(f));
      const cls=isFailed?'failed':'ok';
      return `<div class="trace-step ${cls}" data-modul="${esc(name)}" style="cursor:pointer" onclick="window.open('../../packages/core/system-flow/component.html?modul=${encodeURIComponent(name)}','_blank')">
        <span class="trace-dot">${isFailed?'🔴':'🟢'}</span><span class="trace-name">${esc(name)}</span><span class="trace-arrow">→</span>
      </div>`;
    }).join('');
  }

  function showTraceAnimation(vehicle, result){
    const panel=$('autoPanel');
    const out=$('autoResult');
    panel.style.display='block';
    const gi=grupInfo(vehicle.tipe);
    const tLabel=tipeLabel(vehicle.tipe);
    const agent = result.sehat ? null : runMultiAgent(result.dtc, vehicle.tipe);
    const failedSet = result.sehat ? new Set() : new Set(result.details.map(d=>d.komponen.toLowerCase()).concat(result.details.map(d=>d.modul).map(m=>m.toLowerCase())));
    // header
    let html=`<div style="display:flex;gap:10px;align-items:center;margin-bottom:12px"><span style="font-size:1.6rem">${gi.icon}</span><div><div style="font-weight:800">${esc(vehicle.nama)} — ${esc(tLabel)} (${esc(grupLabel(gi.grup))})</div><div style="color:var(--muted);font-size:.8rem">${esc(vehicle.nopol)} · ${vehicle.tahun} · ${STATUS_META[vehicle.status].label}</div></div></div>`;
    html+=`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px"><div class="kpi" style="padding:12px"><div class="kpi-label">RPM</div><div class="kpi-value" style="font-size:1.3rem">${result.live.rpm}</div></div><div class="kpi" style="padding:12px"><div class="kpi-label">Speed</div><div class="kpi-value" style="font-size:1.3rem">${result.live.speed} km/h</div></div><div class="kpi" style="padding:12px"><div class="kpi-label">Temp</div><div class="kpi-value" style="font-size:1.3rem">${result.live.temp}°C</div></div><div class="kpi" style="padding:12px"><div class="kpi-label">Throttle</div><div class="kpi-value" style="font-size:1.3rem">${result.live.throttle}%</div></div></div>`;

    // tracer container
    html+=`<div class="trace-grid"><div class="trace-col"><div class="trace-head">🔧 Jalur Mesin <span style="color:var(--muted);font-weight:400;font-size:.7rem">klik modul untuk detail</span></div><div id="traceEngine" class="trace-path">${buildTraceHtml(TRACE_PATH.engine, failedSet)}</div></div><div class="trace-col"><div class="trace-head">⚡ Jalur Electrical <span style="color:var(--muted);font-weight:400;font-size:.7rem">klik modul</span></div><div id="traceElectrical" class="trace-path">${buildTraceHtml(TRACE_PATH.electrical, failedSet)}</div></div></div>`;

    if(result.sehat){
      html+=`<div style="background:#052e16;border:1px solid #22c55e;border-radius:12px;padding:14px;margin-top:12px;display:flex;gap:12px;align-items:center"><span style="font-size:1.6rem">✅</span><div><div style="font-weight:800;color:#22c55e">Tidak ada masalah — semua modul hijau</div><div style="color:var(--muted);font-size:.82rem">Tracer melewati 19 modul tanpa hambatan. Siap jalan.</div></div></div>`;
    } else {
      html+=`<div style="background:#450a0a;border:1px solid #ef4444;border-radius:12px;padding:14px;margin-top:12px"><div style="font-weight:800;color:#f87171;margin-bottom:8px">🔴 ${result.dtc.length} DTC — modul MERAH terdeteksi, Multi-Agent langsung analisa</div>`;
      result.details.forEach(d=>{ html+=`<div style="background:rgba(0,0,0,.25);border-radius:8px;padding:10px;margin-bottom:8px;border-left:4px solid ${d.modul==='engine'?'#f59e0b':'#38bdf8'}"><div style="font-weight:800">${esc(d.code)} — ${esc(d.skenario)} <span style="color:var(--muted);font-weight:600">(${esc(d.komponen)} · ${esc(d.modul)})</span></div><div style="color:var(--muted);font-size:.82rem;margin-top:4px">${esc(d.diagnostik)}</div></div>`; });
      html+=`</div>`;
      // multi-agent
      html+=`<div style="margin-top:12px"><div style="font-weight:800;margin-bottom:8px">🤖 Multi-Agent AI — 5 agen membaca bersamaan</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px">`;
      agent.agents.forEach(a=>{
        html+=`<div style="background:var(--navy-900);border:1px solid var(--line-strong);border-left:4px solid ${a.warna};border-radius:10px;padding:10px"><div style="font-weight:800;font-size:.85rem;color:${a.warna}">${esc(a.nama)}</div><div style="color:var(--muted);font-size:.68rem;letter-spacing:.6px;text-transform:uppercase">${esc(a.peran)}</div><div style="font-size:.82rem;margin-top:6px;line-height:1.4">${esc(a.ringkas)}</div></div>`;
      });
      html+=`</div><div style="background:var(--navy-900);border:1px dashed #a78bfa;border-radius:10px;padding:12px;margin-top:10px;white-space:pre-wrap;font-size:.85rem;line-height:1.6">${esc(agent.solusi)}</div></div>`;
    }
    html+=`<div style="text-align:center;margin-top:12px"><a href="../../packages/core/system-flow/auto-trace.html?tipe=${encodeURIComponent(vehicle.tipe)}&nopol=${encodeURIComponent(vehicle.nopol)}" target="_blank" style="color:#38bdf8;font-size:.82rem">↗ Buka simulasi tracer full-screen + 3D realistis</a> · <a href="../../packages/core/system-flow/index-3d-v2.html?tipe=${encodeURIComponent(vehicle.tipe)}" target="_blank" style="color:#fbbf24;font-size:.82rem">🎮 Buka 3D per-kendaraan</a></div>`;
    out.innerHTML=html;
    // animasi tracer: highlight berurutan
    setTimeout(()=> animateTracer(failedSet), 120);
    out.scrollIntoView({behavior:'smooth', block:'center'});
  }

  function animateTracer(failedSet){
    const steps = document.querySelectorAll('.trace-step');
    let i=0;
    function next(){
      if(i>=steps.length) return;
      steps[i].classList.add('tracing');
      setTimeout(()=>{
        steps[i].classList.remove('tracing');
        // jika failed, biarkan merah kedip
        if(steps[i].classList.contains('failed')) steps[i].classList.add('pulse');
        i++; next();
      }, 180);
    }
    next();
  }

  // ---------- Renderers ----------
  function renderOverview(store){
    const done=store.repairs.filter(r=>r.status==='selesai').length, pending=store.repairs.filter(r=>r.status==='pending').length, verifikasi=store.repairs.filter(r=>r.status==='verifikasi').length, counts=componentCounts(store), topComp=counts[0]?counts[0][0]:'—', topCompCount=counts[0]?counts[0][1]:0, total=store.repairs.length;
    $('kpiCards').innerHTML=`<div class="kpi k-sky"><div class="kpi-ico">🚗</div><div class="kpi-label">Total Kendaraan</div><div class="kpi-value">${store.vehicles.length}</div><div class="kpi-sub">16 tipe · 4 grup</div></div><div class="kpi k-amber"><div class="kpi-ico">🛠️</div><div class="kpi-label">Total Perbaikan</div><div class="kpi-value">${total}</div><div class="kpi-sub">${done} selesai · ${pending} pending · ${verifikasi} verifikasi</div></div><div class="kpi k-green"><div class="kpi-ico">✅</div><div class="kpi-label">Selesai</div><div class="kpi-value">${done}</div><div class="kpi-sub">${total?Math.round(done/total*100):0}%</div></div><div class="kpi k-red"><div class="kpi-ico">🔥</div><div class="kpi-label">Komponen Sering Rusak</div><div class="kpi-value" style="font-size:1.15rem;text-transform:capitalize">${topComp}</div><div class="kpi-sub">${topCompCount}×</div></div>`;
    const gCounts=grupCounts(store);
    const grupOrder=['mobil-penumpang','motor','niaga','khusus'];
    $('grupCards').innerHTML=grupOrder.map(g=>{
      const meta=GRUP_META[g]; const n=gCounts[g]||0; const tipeInGrup=VEHICLE_TYPES.filter(t=>t.grup===g).length;
      return `<div class="kpi" style="border-left:4px solid ${meta.color}"><div class="kpi-ico">${meta.icon}</div><div class="kpi-label">${meta.label}</div><div class="kpi-value">${n}</div><div class="kpi-sub">${tipeInGrup} tipe · ${n} kendaraan</div></div>`;
    }).join('');
    const recent=[...store.repairs].sort((a,b)=>(b.tanggal+b.dt).localeCompare(a.tanggal+b.dt)).slice(0,5);
    $('recentRepairs').innerHTML=recent.map(r=>`<div class="repair-card"><div class="rc-ico">🛠️</div><div class="rc-body"><div class="rc-title">${esc(vehicleName(store,r.kendaraanId))} — ${esc(r.komponen.toUpperCase())}</div><div class="rc-sub">${esc(r.skenario)} · ${mechanicName(store,r.mekanikId)} · ${esc(r.tanggal)} ${esc(r.dt)} · ${esc(r.dtc.join(', '))}</div></div>${repairBadge(r.status)}</div>`).join('')||'<div class="empty"><div class="ico">📭</div>Belum ada laporan.</div>';
    const topCounts=counts.slice(0,5); const max=topCounts.length?topCounts[0][1]:1;
    $('compBars').innerHTML=topCounts.map(([c,n])=>`<div class="bar-row"><div class="bar-label">${esc(c.toUpperCase())}</div><div class="bar-track"><div class="bar-fill ${c==='alternator'?'red':''}" style="width:${Math.round(n/max*100)}%"></div></div><div class="bar-val">${n}×</div></div>`).join('')||'<div class="empty"><div class="ico">📊</div>Belum ada data.</div>';
    $('fleetSummary').innerHTML=`<div class="kpi-grid">${Object.keys(STATUS_META).map(s=>{ const n=store.vehicles.filter(v=>v.status===s).length; return `<div class="kpi"><div class="kpi-label">${STATUS_META[s].label}</div><div class="kpi-value" style="color:${STATUS_META[s].color}">${n}</div><div class="kpi-sub">kendaraan</div></div>`; }).join('')}</div>`;
    const maxG=Math.max(...Object.values(gCounts),1);
    $('grupBars').innerHTML=grupOrder.map(g=>{
      const meta=GRUP_META[g]; const n=gCounts[g]||0; const cls=g==='mobil-penumpang'?'':g==='motor'?'purple':g==='khusus'?'red':'amber';
      return `<div class="bar-row"><div class="bar-label"><span>${meta.icon}</span> ${meta.label}</div><div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.round(n/maxG*100)}%"></div></div><div class="bar-val">${n}</div></div>`;
    }).join('');
  }

  function renderArmada(store){
    const grups=['all',...Object.keys(GRUP_META)];
    $('grupFilters').innerHTML=grups.map(g=>{
      const label=g==='all'?'Semua Grup':GRUP_META[g].label; const icon=g==='all'?'🌐':GRUP_META[g].icon; const active=armadaGrupFilter===g?'active':'';
      return `<span class="chip ${active}" data-grup="${g}">${icon} ${label}</span>`;
    }).join('');
    const tipesInGrup=armadaGrupFilter==='all'?VEHICLE_TYPES:VEHICLE_TYPES.filter(t=>t.grup===armadaGrupFilter);
    $('tipeFilters').innerHTML=['all',...tipesInGrup.map(t=>t.id)].map(t=>{
      const label=t==='all'?'Semua Tipe':tipeLabel(t); const active=armadaTipeFilter===t?'active':'';
      return `<span class="chip ${active}" data-tipe="${t}">${esc(label)}</span>`;
    }).join('');
    document.querySelectorAll('[data-grup]').forEach(el=> el.addEventListener('click', ()=>{ armadaGrupFilter=el.dataset.grup; armadaTipeFilter='all'; renderArmada(getStore()); }));
    document.querySelectorAll('[data-tipe]').forEach(el=> el.addEventListener('click', ()=>{ armadaTipeFilter=el.dataset.tipe; renderArmada(getStore()); }));
    let list=store.vehicles;
    if(armadaGrupFilter!=='all') list=list.filter(v=>{ const vt=VEHICLE_TYPES.find(x=>x.id===v.tipe); return vt&&vt.grup===armadaGrupFilter; });
    if(armadaTipeFilter!=='all') list=list.filter(v=>v.tipe===armadaTipeFilter);
    $('vehicleCount').textContent=store.vehicles.length;
    $('vehicleSubCount').textContent=armadaGrupFilter!=='all'||armadaTipeFilter!=='all'?`· tampil ${list.length}`:'';
    $('vehicleTableBody').innerHTML=list.map(v=>{
      const gi=grupInfo(v.tipe);
      return `<tr class="tr-hover"><td><div class="td-strong">${esc(v.nama)}</div><div class="td-sub">${esc(v.nopol)} · ${v.tahun}</div></td><td><div class="td-strong" style="font-size:.8rem">${esc(tipeLabel(v.tipe))}</div><div class="td-sub">${gi.icon} ${esc(grupLabel(gi.grup))}</div></td><td>${esc(v.tahun)}</td><td>${vehicleBadge(v.status)}</td><td><div style="display:flex;gap:6px"><button class="btn sm outline" data-cycle="${esc(v.id)}">Ganti</button><button class="btn sm amber" data-scan="${esc(v.id)}">🔍 Tracer</button></div></td></tr>`;
    }).join('')||'<tr><td colspan="5"><div class="empty"><div class="ico">🔍</div>Tidak ada kendaraan di filter ini.</div></td></tr>';
    document.querySelectorAll('[data-cycle]').forEach(b=> b.addEventListener('click', ()=> cycleStatus(getStore(), b.dataset.cycle)));
    document.querySelectorAll('[data-scan]').forEach(b=> b.addEventListener('click', ()=> triggerAutoDetect(getStore(), b.dataset.scan)));
  }

  function cycleStatus(store, vehicleId){ const v=store.vehicles.find(v=>v.id===vehicleId); if(!v) return; const order=['normal','perhatian','bahaya','servis']; v.status=order[(order.indexOf(v.status)+1)%order.length]; saveStore(store); toast(`Status ${v.nama} → ${STATUS_META[v.status].label}`); render('armada'); }

  function triggerAutoDetect(store, vehicleId){
    const v=store.vehicles.find(x=>x.id===vehicleId); if(!v) return;
    const result=simulateAutoDetect(v.tipe);
    showTraceAnimation(v, result);
    if(!result.sehat){
      const first=result.details[0]; const now=new Date();
      const repair={ id:'r'+Date.now(), kendaraanId:v.id, komponen:first.komponen, skenario:first.skenario, mekanikId:store.mechanics[1]?.id||store.mechanics[0].id, status:'pending', dt:now.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}), tanggal:now.toISOString().slice(0,10), diagnostik: result.details.map(d=>`${d.code}: ${d.diagnostik}`).join(' | ')+` | Live: RPM ${result.live.rpm}, ${result.live.speed} km/h, ${result.live.temp}°C`, dtc: result.dtc };
      store.repairs.push(repair); saveStore(store); toast(`Tracer: ${result.dtc.join(', ')} → laporan pending + multi-agent`);
    } else toast(`Tracer: ${v.nama} sehat — semua modul hijau`);
  }

  function renderLaporan(store){
    const q=($('reportSearch').value||'').toLowerCase(); const f=$('reportFilter').value;
    const list=store.repairs.filter(r=>{
      const v=vehicleName(store,r.kendaraanId), m=mechanicName(store,r.mekanikId);
      const hay=`${v} ${m} ${r.komponen} ${r.skenario} ${r.diagnostik} ${r.dtc.join(' ')}`.toLowerCase();
      return (!q||hay.includes(q))&&(f==='all'||r.status===f);
    }).sort((a,b)=>(b.tanggal+b.dt).localeCompare(a.tanggal+b.dt));
    $('reportCount').textContent=list.length;
    $('reportTableBody').innerHTML=list.map(r=>`<tr class="tr-hover"><td><div class="td-strong">${esc(r.tanggal)}</div><div class="td-sub">${esc(r.dt)}</div></td><td>${esc(vehicleName(store,r.kendaraanId))}</td><td>${esc(r.komponen.toUpperCase())}<div class="td-sub">${esc(r.skenario)}</div><div class="td-sub" style="color:#fbbf24">${esc(r.dtc.join(', '))}</div></td><td>${esc(mechanicName(store,r.mekanikId))}</td><td>${repairBadge(r.status)}</td><td><button class="btn sm outline" data-export="${esc(r.id)}">⬇️</button></td></tr>`).join('')||'<tr><td colspan="6"><div class="empty"><div class="ico">🔍</div>Tidak ada laporan yang cocok.</div></td></tr>';
    document.querySelectorAll('[data-export]').forEach(b=> b.addEventListener('click', ()=> exportRepair(store, b.dataset.export)));
  }
  function exportRepair(store, id){ const r=store.repairs.find(x=>x.id===id); if(!r) return; const v=store.vehicles.find(x=>x.id===r.kendaraanId); const m=store.mechanics.find(x=>x.id===r.mekanikId); const data={ generatedAt:new Date().toLocaleString('id-ID'), vehicle:v?v.nama:'—', tipe:v?tipeLabel(v.tipe):'—', mechanic:m?m.nama:'—', component:r.komponen, skenario:r.skenario, diagnostik:r.diagnostik, dtc:r.dtc, status:r.status, tanggal:r.tanggal, dt:r.dt }; const json=JSON.stringify(data,null,2); const blob=new Blob([json],{type:'application/json'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=`laporan-${r.id}-${r.komponen}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),300); toast('Laporan diunduh (JSON)'); }
  function renderMekanik(store){ const repairs=store.repairs; $('mechGrid').innerHTML=store.mechanics.map(m=>{ const my=repairs.filter(r=>r.mekanikId===m.id); const done=my.filter(r=>r.status==='selesai').length; const pending=my.filter(r=>r.status==='pending').length; return `<div class="mech-card"><div class="mech-avatar">${esc(m.nama.split(' ').map(p=>p[0]).join('').toUpperCase().slice(0,2))}</div><div class="mech-name">${esc(m.nama)}</div><div class="mech-role">${esc(m.peran)}</div><div class="mech-spec">${esc(m.spesialisasi)}<br>${esc(m.telepon)}</div><div class="mech-stat"><span>Laporan: <b>${my.length}</b></span><span>Selesai: <b>${done}</b></span><span>Pending: <b>${pending}</b></span></div></div>`; }).join(''); }
  function renderBilling(store){
  const el=document.getElementById('billingQuota');
  if(!el) return;
  // Try Supabase if configured
  const url=window.SUPABASE_URL, key=window.SUPABASE_ANON_KEY;
  if(!url||!key){ el.textContent='(set SUPABASE_URL/ANON_KEY untuk cek quota)'; return; }
  fetch(url+'/rest/v1/v_billing_usage?select=*', {headers:{apikey:key, Authorization:'Bearer '+key}})
    .then(r=>r.json()).then(j=>{ el.textContent = JSON.stringify(j[0]||j).slice(0,200); }).catch(e=>{ el.textContent='gagal fetch '+e; });
  }

  async function checkoutPro(){
    const btn=document.getElementById('btnCheckoutPro');
    const orderEl=document.getElementById('orderId');
    const statusEl=document.getElementById('billingStatus');
    const url = window.SUPABASE_URL;
    const key = window.SUPABASE_ANON_KEY;
    const fnUrl = (url ? url.replace('.supabase.co','') : '') ? (window.EDGE_URL || (url + '/functions/v1/midtrans-checkout')) : null;
    // Fallback: use local mock if no Supabase configured
    if(!url || !key){
      toast('SUPABASE_URL belum set — pakai mock order');
      const mockOrder = 'BF-MOCK-'+Date.now();
      if(orderEl) orderEl.textContent = mockOrder;
      if(statusEl){ statusEl.textContent='mock — set .env.example'; statusEl.className='badge warn'; }
      // Simulate redirect after 1s
      setTimeout(()=>{ toast('Mock checkout → redirect ke Midtrans Sandbox (demo)'); window.open('https://app.sandbox.midtrans.com/snap/v2/vtweb/'+mockOrder,'_blank'); }, 800);
      try{ window.open('../../samples/invoice-sample.pdf','_blank'); }catch(_){}
      return;
    }
    if(btn){ btn.disabled=true; btn.textContent='⏳ Membuat Snap...'; }
    try{
      // Get bengkel_id from first kendaraan or default demo
      let bengkel_id = null;
      try{
        const r = await fetch(url + '/rest/v1/bengkel?select=id&limit=1', { headers:{ apikey:key, Authorization:'Bearer '+key }});
        const j = await r.json();
        bengkel_id = j?.[0]?.id;
      }catch(_){}
      if(!bengkel_id){ toastErr('bengkel_id tidak ditemukan — cek RLS'); if(btn){btn.disabled=false; btn.textContent='💳 Bayar Pro via Midtrans';} return; }
      const endpoint = window.MIDTRANS_FN_URL || (url + '/functions/v1/midtrans-checkout');
      const r2 = await fetch(endpoint, {
        method:'POST',
        headers:{ 'Content-Type':'application/json', apikey:key, Authorization:'Bearer '+key },
        body: JSON.stringify({ bengkel_id, plan_id:'pro' })
      });
      const j2 = await r2.json();
      if(orderEl) orderEl.textContent = j2.order_id || j2.orderId || '-';
      if(statusEl){ statusEl.textContent = j2.mock ? 'mock — set MIDTRANS_SERVER_KEY' : 'redirecting...'; statusEl.className='badge ok'; }
      toast('Order ' + (j2.order_id||'') + ' — redirect ke Midtrans');
      if(j2.redirect_url) window.open(j2.redirect_url,'_blank');
      if(j2.token) console.log('Midtrans token', j2.token);
    }catch(e){
      toastErr('Checkout gagal', e);
      if(statusEl){ statusEl.textContent='error'; statusEl.className='badge bad'; }
    }finally{
      if(btn){ btn.disabled=false; btn.textContent='💳 Bayar Pro via Midtrans'; }
    }
  }
  function downloadInvoice(){
    // Use generator sample — in prod, fetch from webhook invoice
    const a=document.createElement('a'); a.href='../../samples/invoice-sample.pdf'; a.download='invoice-sample.pdf'; a.click();
    toast('Download invoice PPN sample — real invoice dari webhook setelah settlement');
  }
  // expose for billing page
  window.AppCheckout = { checkoutPro, downloadInvoice };

function renderAnalitik(store){
    const counts=componentCounts(store); const max=counts.length?counts[0][1]:1;
    $('compBars2').innerHTML=counts.map(([c,n])=>`<div class="bar-row"><div class="bar-label">${esc(c.toUpperCase())}</div><div class="bar-track"><div class="bar-fill red" style="width:${Math.round(n/max*100)}%"></div></div><div class="bar-val">${n}×</div></div>`).join('');
    $('statusBars').innerHTML=Object.keys(REPAIR_META).map(s=>{ const n=store.repairs.filter(r=>r.status===s).length; const total=store.repairs.length||1; const cls=s==='selesai'?'green':s==='pending'?'amber':s==='verifikasi'?'':'red'; return `<div class="bar-row"><div class="bar-label">${REPAIR_META[s].label}</div><div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.round(n/total*100)}%"></div></div><div class="bar-val">${n}</div></div>`; }).join('');
    $('mechanicStats').innerHTML=store.mechanics.map(m=>{ const my=store.repairs.filter(r=>r.mekanikId===m.id); return `<tr><td class="td-strong">${esc(m.nama)}</td><td>${esc(m.peran)}</td><td>${my.length}</td><td>${my.filter(r=>r.status==='selesai').length}</td></tr>`; }).join('');
    const tCounts=tipeCounts(store); const maxT=tCounts.length?tCounts[0][1]:1;
    $('tipeBars').innerHTML=tCounts.map(([t,n])=>{ const vt=VEHICLE_TYPES.find(x=>x.id===t); const grup=vt?vt.grup:'lainnya'; const cls=grup==='mobil-penumpang'?'':grup==='motor'?'purple':grup==='khusus'?'red':'amber'; return `<div class="bar-row"><div class="bar-label"><span>${vt?vt.icon:'🚗'}</span> ${esc(tipeLabel(t))} <span style="color:var(--muted);font-weight:400;font-size:.72rem">(${esc(grupLabel(grup))})</span></div><div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.round(n/maxT*100)}%"></div></div><div class="bar-val">${n}</div></div>`; }).join('')||'<div class="empty">Belum ada data tipe.</div>';
  }

  function openModal(){ const store=getStore(); const vOpts=store.vehicles.map(v=>`<option value="${esc(v.id)}">${esc(v.nama)} — ${esc(tipeLabel(v.tipe))}</option>`).join(''); const mOpts=store.mechanics.map(m=>`<option value="${esc(m.id)}">${esc(m.nama)}</option>`).join(''); $('modalBody').innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0">Tambah Laporan</h3><button type="button" id="mX" style="background:transparent;border:1px solid #334155;color:#94a3b8;width:32px;height:32px;border-radius:8px;cursor:pointer">✕</button></div><div class="sub">Untuk backend live sync ke Supabase <code>perbaikan</code>.</div><div class="field-row"><div class="field"><label>Kendaraan</label><select id="mVehicle">${vOpts}</select></div><div class="field"><label>Mekanik</label><select id="mMechanic">${mOpts}</select></div></div><div class="field-row"><div class="field"><label>Komponen</label><input type="text" id="mComponent" placeholder="alternator, radiator, ..." value="alternator"></div><div class="field"><label>Skenario</label><input type="text" id="mScenario" placeholder="Alternator Rusak"></div></div><div class="field"><label>DTC (pisah koma)</label><input type="text" id="mDTC" placeholder="P0563, P0620"></div><div class="field"><label>Diagnosa / catatan</label><textarea id="mNote" placeholder="Hasil diagnosa..."></textarea></div><div class="modal-actions"><button class="btn outline" id="mCancel" type="button">Batal</button><button class="btn green" id="mSave" type="button">💾 Simpan</button></div>`; $('modal').classList.add('open'); $('mCancel').addEventListener('click', ()=> $('modal').classList.remove('open')); const mx=$('mX'); if(mx) mx.addEventListener('click', ()=> $('modal').classList.remove('open')); $('mSave').addEventListener('click', ()=> saveRepair(store)); }
  function saveRepair(store){ const vId=$('mVehicle').value; const mId=$('mMechanic').value; const comp=$('mComponent').value.trim(); const scen=$('mScenario').value.trim()||'-'; const dtc=$('mDTC').value.split(',').map(s=>s.trim()).filter(Boolean); const note=$('mNote').value.trim(); if(!comp){ toast('Isi komponen dulu'); return; } const now=new Date(); const repair={ id:'r'+Date.now(), kendaraanId:vId, komponen:comp.toLowerCase(), skenario:scen, mekanikId:mId, status:'pending', dt:now.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}), tanggal:now.toISOString().slice(0,10), diagnostik:note||'(belum diisi)', dtc:dtc }; store.repairs.push(repair); saveStore(store); $('modal').classList.remove('open'); toast('Laporan baru disimpan'); render('laporan'); }
  function randomAutoDetect(){ const store=getStore(); const v=store.vehicles[Math.floor(Math.random()*store.vehicles.length)]; const res=simulateAutoDetect(v.tipe); showTraceAnimation(v,res); if(!res.sehat){ const first=res.details[0]; const now=new Date(); const rep={ id:'r'+Date.now(), kendaraanId:v.id, komponen:first.komponen, skenario:first.skenario, mekanikId:store.mechanics[1]?.id||store.mechanics[0].id, status:'pending', dt:now.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}), tanggal:now.toISOString().slice(0,10), diagnostik: res.details.map(d=>`${d.code}: ${d.diagnostik}`).join(' | ')+` | Live: RPM ${res.live.rpm}`, dtc:res.dtc }; store.repairs.push(rep); saveStore(store); } activate('overview'); }
  function init(){
    document.querySelectorAll('.nav-link[data-page]').forEach(n=> n.addEventListener('click', e=>{ e.preventDefault(); activate(n.dataset.page); }));
    window.addEventListener('hashchange', ()=>{ const h=(location.hash||'').replace('#',''); if(h && document.getElementById('page-'+h)) activate(h); });
    $('btnNewReport').addEventListener('click', openModal);
    $('btnAutoDetect').addEventListener('click', randomAutoDetect);
    $('btnCloseAuto').addEventListener('click', ()=> $('autoPanel').style.display='none');
    $('modal').addEventListener('click', e=>{ if(e.target===$('modal')) $('modal').classList.remove('open'); });
    document.addEventListener('keydown', e=>{ if(e.key==='Escape'){ $('modal').classList.remove('open'); const ro=document.getElementById('reportOverlay'); if(ro) ro.style.display='none'; const ap=document.getElementById('autoPanel'); if(ap) ap.style.display='none'; }});
    $('btnReset').addEventListener('click', ()=>{
      if(confirm('Reset seluruh data Armada & Enterprise (ERP, CRM, HRD, Accounting, Inventory)?')){
        localStorage.removeItem(STORAGE_KEY);
        if(window.EMS && typeof window.EMS.reset==='function') window.EMS.reset();
        armadaGrupFilter='all'; armadaTipeFilter='all';
        const curHash=(location.hash||'').replace('#','')||'overview';
        activate(curHash);
        toast('Data Armada & Enterprise direset ke seed awal');
      }
    });
    $('reportSearch').addEventListener('input', ()=> renderLaporan(getStore()));
    $('reportFilter').addEventListener('change', ()=> renderLaporan(getStore()));
    const initPage=(location.hash||'').replace('#','');
    activate(initPage && document.getElementById('page-'+initPage) ? initPage : 'overview');
  }
  return { activate, checkoutPro, downloadInvoice, init, toast};
})();
window.App = App;
document.addEventListener('DOMContentLoaded', ()=> App.init());

// Uptime: https://stats.uptimerobot.com — monitor GET / & /rest/v1/did_catalog
