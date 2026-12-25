// BengkelFlow Admin Dashboard — app controller
const App = (function(){
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');

  function badgeHtml(obj){
    const m = obj.meta;
    return `<span class="badge" style="color:${m.color};background:${m.bg};border-color:${m.border}">${m.label}</span>`;
  }

  function vehicleBadge(s){ return badgeHtml({ meta: STATUS_META[s] || STATUS_META.normal }); }
  function repairBadge(s){ return badgeHtml({ meta: REPAIR_META[s] || REPAIR_META.pending }); }

  function toast(msg){
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  // ---------- Navigation ----------
  function activate(pageId){
    document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + pageId));
    document.querySelectorAll('.nav-link').forEach(n => n.classList.toggle('active', n.dataset.page === pageId));
    const titles = {
      overview: ['Dashboard', 'Ringkasan enterprise sistem BengkelFlow'],
      armada:   ['Armada', 'Daftar kendaraan + status armada'],
      laporan:  ['Laporan Perbaikan', 'Semua laporan perbaikan + aksi'],
      mekanik:  ['Mekanik', 'Daftar mekanik + peran + statistik'],
      analitik: ['Analitik', 'Statistik kerusakan + perbandingan'],
    };
    const t = titles[pageId] || titles.overview;
    $('pageTitle').innerHTML = t[0].replace(/\b(Admin|Mekanik|Armada)\b/, '<span>$1</span>');
    $('pageSub').textContent = t[1];
    render(pageId);
    $('main').scrollTop = 0;
  }

  function render(pageId){
    const store = getStore();
    const fn = { overview: renderOverview, armada: renderArmada, laporan: renderLaporan, mekanik: renderMekanik, analitik: renderAnalitik }[pageId];
    if (fn) fn(store);
  }

  // ---------- Renderers ----------
  function renderOverview(store){
    const done = store.repairs.filter(r => r.status === 'selesai').length;
    const pending = store.repairs.filter(r => r.status === 'pending').length;
    const verifikasi = store.repairs.filter(r => r.status === 'verifikasi').length;
    const counts = componentCounts(store);
    const topComp = counts[0] ? counts[0][0] : '—';
    const topCompCount = counts[0] ? counts[0][1] : 0;
    const total = store.repairs.length;
    $('kpiCards').innerHTML = `
      <div class="kpi k-sky"><div class="kpi-ico">🚗</div><div class="kpi-label">Total Kendaraan</div><div class="kpi-value">${store.vehicles.length}</div><div class="kpi-sub">armada aktif</div></div>
      <div class="kpi k-amber"><div class="kpi-ico">🛠️</div><div class="kpi-label">Total Perbaikan</div><div class="kpi-value">${total}</div><div class="kpi-sub">${done} selesai · ${pending} pending · ${verifikasi} verifikasi</div></div>
      <div class="kpi k-green"><div class="kpi-ico">✅</div><div class="kpi-label">Selesai</div><div class="kpi-value">${done}</div><div class="kpi-sub">${total ? Math.round(done/total*100) : 0}% dari total</div></div>
      <div class="kpi k-red"><div class="kpi-ico">🔥</div><div class="kpi-label">Komponen Sering Rusak</div><div class="kpi-value" style="font-size:1.15rem;text-transform:capitalize">${topComp}</div><div class="kpi-sub">${topCompCount}× dari semua laporan</div></div>
    `;

    const recent = [...store.repairs].sort((a,b) => (b.tanggal + b.dt).localeCompare(a.tanggal + a.dt)).slice(0, 5);
    $('recentRepairs').innerHTML = recent.map(r => `
      <div class="repair-card">
        <div class="rc-ico">🛠️</div>
        <div class="rc-body">
          <div class="rc-title">${esc(vehicleName(store, r.kendaraanId))} — ${esc(r.komponen.toUpperCase())}</div>
          <div class="rc-sub">${esc(r.skenario)} · ${mechanicName(store, r.mekanikId)} · ${esc(r.tanggal)} ${esc(r.dt)}</div>
        </div>
        ${repairBadge(r.status)}
      </div>
    `).join('') || '<div class="empty"><div class="ico">📭</div>Belum ada laporan.</div>';

    const topCounts = counts.slice(0, 5);
    const max = topCounts.length ? topCounts[0][1] : 1;
    $('compBars').innerHTML = topCounts.map(([c, n]) => `
      <div class="bar-row">
        <div class="bar-label">${esc(c.toUpperCase())}</div>
        <div class="bar-track"><div class="bar-fill ${c==='alternator'?'red':''}" style="width:${Math.round(n/max*100)}%"></div></div>
        <div class="bar-val">${n}×</div>
      </div>`).join('') || '<div class="empty"><div class="ico">📊</div>Belum ada data.</div>';

    $('fleetSummary').innerHTML = `
      <div class="kpi-grid">
        ${Object.keys(STATUS_META).map(s => {
          const n = store.vehicles.filter(v => v.status === s).length;
          return `<div class="kpi"><div class="kpi-label">${STATUS_META[s].label}</div><div class="kpi-value" style="color:${STATUS_META[s].color}">${n}</div><div class="kpi-sub">kendaraan berstatus ini</div></div>`;
        }).join('')}
      </div>`;
  }

  function renderArmada(store){
    $('vehicleCount').textContent = store.vehicles.length;
    $('vehicleTableBody').innerHTML = store.vehicles.map(v => `
      <tr class="tr-hover">
        <td><div class="td-strong">${esc(v.nama)}</div><div class="td-sub">${esc(v.tipe)} · ${esc(v.nopol)}</div></td>
        <td>${esc(v.tahun)}</td>
        <td>${vehicleBadge(v.status)}</td>
        <td><button class="btn sm outline" data-cycle="${esc(v.id)}">Ganti status</button></td>
      </tr>`).join('');
    document.querySelectorAll('[data-cycle]').forEach(b => b.addEventListener('click', () => cycleStatus(store, b.dataset.cycle)));
  }

  function cycleStatus(store, vehicleId){
    const v = store.vehicles.find(v => v.id === vehicleId);
    if (!v) return;
    const order = ['normal','perhatian','bahaya','servis'];
    v.status = order[(order.indexOf(v.status)+1) % order.length];
    saveStore(store);
    toast(`Status kendaraan diubah menjadi ${STATUS_META[v.status].label}`);
    render('armada');
  }

  function renderLaporan(store){
    const q = ($('reportSearch').value || '').toLowerCase();
    const f = $('reportFilter').value;
    const list = store.repairs.filter(r => {
      const v = vehicleName(store, r.kendaraanId), m = mechanicName(store, r.mekanikId);
      const hay = `${v} ${m} ${r.komponen} ${r.skenario} ${r.diagnostik} ${r.dtc.join(' ')}`.toLowerCase();
      return (!q || hay.includes(q)) && (f === 'all' || r.status === f);
    }).sort((a,b) => (b.tanggal + b.dt).localeCompare(a.tanggal + a.dt));

    $('reportCount').textContent = list.length;
    $('reportTableBody').innerHTML = list.map(r => `
      <tr class="tr-hover">
        <td><div class="td-strong">${esc(r.tanggal)}</div><div class="td-sub">${esc(r.dt)}</div></td>
        <td>${esc(vehicleName(store, r.kendaraanId))}</td>
        <td>${esc(r.komponen.toUpperCase())}<div class="td-sub">${esc(r.skenario)}</div></td>
        <td>${esc(mechanicName(store, r.mekanikId))}</td>
        <td>${repairBadge(r.status)}</td>
        <td><button class="btn sm outline" data-export="${esc(r.id)}">⬇️</button></td>
      </tr>`).join('') || '<tr><td colspan="6"><div class="empty"><div class="ico">🔍</div>Tidak ada laporan yang cocok.</div></td></tr>';
    document.querySelectorAll('[data-export]').forEach(b => b.addEventListener('click', () => exportRepair(store, b.dataset.export)));
  }

  function exportRepair(store, id){
    const r = store.repairs.find(x => x.id === id);
    if (!r) return;
    const v = store.vehicles.find(x => x.id === r.kendaraanId);
    const m = store.mechanics.find(x => x.id === r.mekanikId);
    const data = {
      generatedAt: new Date().toLocaleString('id-ID'),
      vehicle: v ? v.nama : '—',
      mechanic: m ? m.nama : '—',
      component: r.komponen, skenario: r.skenario, diagnostik: r.diagnostik,
      dtc: r.dtc, status: r.status, tanggal: r.tanggal, dt: r.dt,
    };
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `laporan-${r.id}-${r.komponen}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 300);
    toast('Laporan diunduh (JSON)');
  }

  function renderMekanik(store){
    const repairs = store.repairs;
    $('mechGrid').innerHTML = store.mechanics.map(m => {
      const my = repairs.filter(r => r.mekanikId === m.id);
      const done = my.filter(r => r.status === 'selesai').length;
      const pending = my.filter(r => r.status === 'pending').length;
      return `
        <div class="mech-card">
          <div class="mech-avatar">${esc(m.nama.split(' ').map(p => p[0]).join('').toUpperCase().slice(0, 2))}</div>
          <div class="mech-name">${esc(m.nama)}</div>
          <div class="mech-role">${esc(m.peran)}</div>
          <div class="mech-spec">${esc(m.spesialisasi)}<br>${esc(m.telepon)}</div>
          <div class="mech-stat"><span>Laporan: <b>${my.length}</b></span><span>Selesai: <b>${done}</b></span><span>Pending: <b>${pending}</b></span></div>
        </div>`;
    }).join('');
  }

  function renderAnalitik(store){
    const counts = componentCounts(store);
    const max = counts.length ? counts[0][1] : 1;
    $('compBars2').innerHTML = counts.map(([c, n]) => `
      <div class="bar-row">
        <div class="bar-label">${esc(c.toUpperCase())}</div>
        <div class="bar-track"><div class="bar-fill red" style="width:${Math.round(n/max*100)}%"></div></div>
        <div class="bar-val">${n}×</div>
      </div>`).join('');

    $('statusBars').innerHTML = Object.keys(REPAIR_META).map(s => {
      const n = store.repairs.filter(r => r.status === s).length;
      const total = store.repairs.length || 1;
      const cls = s === 'selesai' ? 'green' : s === 'pending' ? 'amber' : s === 'verifikasi' ? '' : 'red';
      return `
        <div class="bar-row">
          <div class="bar-label">${REPAIR_META[s].label}</div>
          <div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.round(n/total*100)}%"></div></div>
          <div class="bar-val">${n}</div>
        </div>`;
    }).join('');

    $('mechanicStats').innerHTML = store.mechanics.map(m => {
      const my = store.repairs.filter(r => r.mekanikId === m.id);
      return `
        <tr><td class="td-strong">${esc(m.nama)}</td><td>${esc(m.peran)}</td><td>${my.length}</td><td>${my.filter(r => r.status === 'selesai').length}</td></tr>`;
    }).join('');
  }

  // ---------- Add repair modal ----------
  function openModal(){
    const store = getStore();
    const vOpts = store.vehicles.map(v => `<option value="${esc(v.id)}">${esc(v.nama)}</option>`).join('');
    const mOpts = store.mechanics.map(m => `<option value="${esc(m.id)}">${esc(m.nama)}</option>`).join('');
    $('modalBody').innerHTML = `
      <div class="field-row">
        <div class="field"><label>Kendaraan</label><select id="mVehicle">${vOpts}</select></div>
        <div class="field"><label>Mekanik</label><select id="mMechanic">${mOpts}</select></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Komponen</label><input type="text" id="mComponent" placeholder="alternator, radiator, ..." value="alternator"></div>
        <div class="field"><label>Skenario</label><input type="text" id="mScenario" placeholder="Alternator Rusak"></div>
      </div>
      <div class="field"><label>DTC (pisah koma)</label><input type="text" id="mDTC" placeholder="P0563, P0620"></div>
      <div class="field"><label>Diagnosa / catatan</label><textarea id="mNote" placeholder="Hasil diagnosa..."></textarea></div>
      <div class="modal-actions">
        <button class="btn outline" id="mCancel" type="button">Batal</button>
        <button class="btn green" id="mSave" type="button">💾 Simpan Laporan</button>
      </div>`;
    $('modal').classList.add('open');
    $('mCancel').addEventListener('click', () => $('modal').classList.remove('open'));
    $('mSave').addEventListener('click', () => saveRepair(store));
  }

  function saveRepair(store){
    const vId = $('mVehicle').value;
    const mId = $('mMechanic').value;
    const comp = $('mComponent').value.trim();
    const scen = $('mScenario').value.trim() || '-';
    const dtc = $('mDTC').value.split(',').map(s => s.trim()).filter(Boolean);
    const note = $('mNote').value.trim();
    if (!comp){ toast('Isi komponen dulu'); return; }
    const now = new Date();
    const repair = {
      id: 'r' + Date.now(),
      kendaraanId: vId,
      komponen: comp.toLowerCase(),
      skenario: scen,
      mekanikId: mId,
      status: 'pending',
      dt: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      tanggal: now.toISOString().slice(0, 10),
      diagnostik: note || '(belum diisi)',
      dtc: dtc,
    };
    store.repairs.push(repair);
    saveStore(store);
    $('modal').classList.remove('open');
    toast('Laporan baru disimpan');
    render('laporan');
  }

  // ---------- init & events ----------
  function init(){
    document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', e => { e.preventDefault(); activate(n.dataset.page); }));
    $('btnNewReport').addEventListener('click', openModal);
    $('btnReset').addEventListener('click', () => {
      if (confirm('Reset semua data ke seed bawaan? Data yang ditambahkan akan hilang.')){
        localStorage.removeItem(STORAGE_KEY);
        render('overview');
        toast('Data direset ke bawaan');
      }
    });
    $('reportSearch').addEventListener('input', () => renderLaporan(getStore()));
    $('reportFilter').addEventListener('change', () => renderLaporan(getStore()));
    activate('overview');
  }

  return { init, toast };
})();

document.addEventListener('DOMContentLoaded', () => App.init());
