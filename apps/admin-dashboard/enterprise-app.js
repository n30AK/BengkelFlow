// BengkelFlow Enterprise Management System (EMS) — 7 Integrated Modules
// Modules: erp, crm, hrd, accounting, inventory, master, reports

window.EMS = (function () {
  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const subTabState = {
    erp: 'wo',
    crm: 'customers',
    hrd: 'payroll',
    accounting: 'summary',
    inventory: 'stock',
    master: 'services',
    reports: 'pl'
  };

  let invFilterCat = 'all';
  let invFilterLow = false;
  let invSearch = '';
  let ledgerAccountFilter = 'all';
  let crmSegmentFilter = 'all';

  function notify(msg) {
    if (window.App && typeof window.App.toast === 'function') window.App.toast(msg);
  }

  function openModal(html, wide = false) {
    const m = document.querySelector('#modal .modal');
    if (m) m.classList.toggle('wide', !!wide);
    const body = document.getElementById('modalBody');
    if (body) body.innerHTML = html;
    const bd = document.getElementById('modal');
    if (bd) bd.classList.add('open');
  }

  function closeModal() {
    const bd = document.getElementById('modal');
    if (bd) bd.classList.remove('open');
  }

  function getVehicle(id) {
    const store = typeof getStore === 'function' ? getStore() : { vehicles: [], mechanics: [] };
    return (store.vehicles || []).find(v => v.id === id) || { nama: id, nopol: '-', tipe: '-' };
  }

  function getMechanic(id) {
    const store = typeof getStore === 'function' ? getStore() : { vehicles: [], mechanics: [] };
    return (store.mechanics || []).find(m => m.id === id) || { nama: id };
  }

  function getCustomer(ems, id) {
    return ems.customers.find(c => c.id === id) || { nama: id, segmen: '-' };
  }

  function getSupplier(ems, id) {
    return ems.suppliers.find(s => s.id === id) || { nama: id, kode: '-' };
  }

  function getSku(ems, id) {
    return ems.inventory.find(x => x.id === id) || { nama: id, kode: '-', hargaJual: 0, hpp: 0 };
  }

  function getCoa(ems, kode) {
    return ems.coa.find(c => c.kode === kode) || { kode, nama: kode, tipe: '-', normal: 'Debit', saldo: 0 };
  }

  // Post double-entry journal & update COA balances automatically
  function postJournal(ems, { bukti, ket, debitKode, kreditKode, nominal, ref, tanggal }) {
    const amount = Math.round(Number(nominal) || 0);
    if (amount <= 0) return null;
    const tgl = tanggal || new Date().toISOString().slice(0, 10);
    const id = 'JRN-' + Date.now().toString().slice(-6);
    const entry = { id, tanggal: tgl, bukti, ket, debitKode, kreditKode, nominal: amount, ref: ref || '-' };
    ems.journals.unshift(entry);

    const dAcc = ems.coa.find(c => c.kode === debitKode);
    if (dAcc) {
      dAcc.saldo += (dAcc.normal === 'Debit' ? amount : -amount);
    }
    const kAcc = ems.coa.find(c => c.kode === kreditKode);
    if (kAcc) {
      kAcc.saldo += (kAcc.normal === 'Kredit' ? amount : -amount);
    }
    return entry;
  }

  function renderSubTabs(pageId, tabs) {
    const active = subTabState[pageId] || tabs[0].id;
    return `<div class="sub-tabs">${tabs.map(t =>
      `<button type="button" class="sub-tab ${active === t.id ? 'active' : ''}" data-emstab="${pageId}:${t.id}">${t.icon} ${esc(t.label)}</button>`
    ).join('')}</div>`;
  }

  function bindSubTabs(container, pageId) {
    container.querySelectorAll('[data-emstab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [, tab] = btn.dataset.emstab.split(':');
        subTabState[pageId] = tab;
        render(pageId);
      });
    });
  }

  function stagePill(stage) {
    const map = {
      'Antri': 'pill-slate',
      'Diagnostik UDS': 'pill-purple',
      'Pengerjaan': 'pill-amber',
      'QC / Uji Jalan': 'pill-sky',
      'Siap Serah': 'pill-green',
      'Selesai & Lunas': 'pill-green',
      'Draft': 'pill-slate',
      'Approved (On Order)': 'pill-amber',
      'Received (GRN)': 'pill-green',
      'Lunas': 'pill-green',
      'Belum Lunas': 'pill-amber',
      'Belum Dibayar': 'pill-amber',
      'Menang (Kontrak)': 'pill-green',
      'Negosiasi': 'pill-amber',
      'Proposal': 'pill-sky',
      'Survey Unit': 'pill-purple',
      'Lead Masuk': 'pill-slate'
    };
    const cls = map[stage] || (String(stage).includes('Jatuh Tempo') ? 'pill-red' : 'pill-sky');
    return `<span class="pill ${cls}">${esc(stage)}</span>`;
  }

  // ==================== 0. OVERVIEW ENTERPRISE STRIP ====================
  function renderOverviewSummary() {
    const host = document.getElementById('emsOverviewStrip');
    if (!host) return;
    const ems = loadEMS();
    const revJasa = getCoa(ems, '4-1101').saldo;
    const revPart = getCoa(ems, '4-1102').saldo;
    const totalRev = revJasa + revPart;
    const activeWo = ems.workOrders.filter(w => w.stage !== 'Selesai & Lunas').length;
    const lowStock = ems.inventory.filter(i => i.stok <= i.minStok).length;
    const arOpen = ems.invoicesAR.reduce((s, a) => s + Math.max(0, a.total - a.terbayar), 0);
    const totalCash = getCoa(ems, '1-1101').saldo + getCoa(ems, '1-1102').saldo + getCoa(ems, '1-1103').saldo;

    host.innerHTML = `
      <div class="ems-banner">
        <div>
          <div style="font-weight:800;font-size:.98rem;color:#fbbf24">🏢 BengkelFlow Enterprise Management System (ERP · CRM · HRD · Accounting · Inventory)</div>
          <div style="font-size:.78rem;color:var(--muted);margin-top:3px">Terintegrasi real-time: Work Order, PO/GRN, Kartu Stok, Piutang/Hutang, Jurnal PSAK & Payroll Mekanik</div>
        </div>
        <div class="ems-quick-links">
          <button type="button" class="btn sm" onclick="App.activate('erp')">🏭 ERP (${activeWo} WO)</button>
          <button type="button" class="btn sm outline" onclick="App.activate('crm')">🤝 CRM (${ems.customers.length})</button>
          <button type="button" class="btn sm outline" onclick="App.activate('hrd')">👥 HRD & Payroll</button>
          <button type="button" class="btn sm outline" onclick="App.activate('accounting')">💰 Accounting</button>
          <button type="button" class="btn sm ${lowStock > 0 ? 'amber' : 'outline'}" onclick="App.activate('inventory')">📦 Inventory (${lowStock} ROP)</button>
          <button type="button" class="btn sm outline" onclick="App.activate('reports')">📑 Laporan</button>
        </div>
      </div>
      <div class="kpi-grid" style="margin-bottom:18px">
        <div class="kpi k-green"><div class="kpi-ico">💹</div><div class="kpi-label">Pendapatan MTD</div><div class="kpi-value" style="font-size:1.35rem">${formatIDR(totalRev)}</div><div class="kpi-sub">Jasa ${formatIDR(revJasa)} · Part ${formatIDR(revPart)}</div></div>
        <div class="kpi k-sky"><div class="kpi-ico">🏦</div><div class="kpi-label">Total Kas & Bank</div><div class="kpi-value" style="font-size:1.35rem">${formatIDR(totalCash)}</div><div class="kpi-sub">3 Rekening Kas/Bank Aktif</div></div>
        <div class="kpi k-amber"><div class="kpi-ico">🧾</div><div class="kpi-label">Piutang Usaha (AR)</div><div class="kpi-value" style="font-size:1.35rem">${formatIDR(arOpen)}</div><div class="kpi-sub">${ems.invoicesAR.filter(a => a.status !== 'Lunas').length} invoice outstanding</div></div>
        <div class="kpi k-red"><div class="kpi-ico">📦</div><div class="kpi-label">Peringatan Stok (ROP)</div><div class="kpi-value">${lowStock} <span style="font-size:.9rem;font-weight:600;color:var(--muted)">SKU</span></div><div class="kpi-sub">${ems.purchaseOrders.filter(p => p.status !== 'Received (GRN)').length} PO dalam proses</div></div>
      </div>
    `;
  }

  // ==================== 1. ERP MODULE ====================
  const WO_STAGES = ['Antri', 'Diagnostik UDS', 'Pengerjaan', 'QC / Uji Jalan', 'Siap Serah', 'Selesai & Lunas'];

  function renderERP(ems) {
    const el = document.getElementById('page-erp');
    if (!el) return;
    const tab = subTabState.erp;
    const activeWOs = ems.workOrders.filter(w => w.stage !== 'Selesai & Lunas');
    const totalNilaiWO = activeWOs.reduce((s, w) => s + w.biayaJasa + w.biayaPart - (w.diskon || 0), 0);
    const openPOs = ems.purchaseOrders.filter(p => p.status !== 'Received (GRN)');
    const busyBays = ems.bays.filter(b => b.status === 'Terisi').length;

    let html = `
      <div class="kpi-grid">
        <div class="kpi k-sky"><div class="kpi-ico">📋</div><div class="kpi-label">Work Order Aktif</div><div class="kpi-value">${activeWOs.length}</div><div class="kpi-sub">Total nilai ${formatIDR(totalNilaiWO)}</div></div>
        <div class="kpi k-amber"><div class="kpi-ico">🔧</div><div class="kpi-label">Utilisasi Service Bay</div><div class="kpi-value">${busyBays}/${ems.bays.length}</div><div class="kpi-sub">${Math.round(busyBays / ems.bays.length * 100)}% kapasitas terpakai</div></div>
        <div class="kpi k-purple"><div class="kpi-ico">🛒</div><div class="kpi-label">Purchase Order Open</div><div class="kpi-value">${openPOs.length}</div><div class="kpi-sub">${formatIDR(openPOs.reduce((s, p) => s + p.total, 0))} on order</div></div>
        <div class="kpi k-green"><div class="kpi-ico">🏢</div><div class="kpi-label">Cabang Bengkel</div><div class="kpi-value">${ems.branches.length}</div><div class="kpi-sub">Surabaya · Mojokerto · Sidoarjo</div></div>
      </div>
      ${renderSubTabs('erp', [
        { id: 'wo', icon: '📋', label: 'Work Order & Service Bay' },
        { id: 'po', icon: '🛒', label: 'Procurement (PO → GRN)' },
        { id: 'branches', icon: '🏢', label: 'Cabang & Target Operasional' }
      ])}
    `;

    if (tab === 'wo') {
      html += `
        <div class="panel">
          <div class="panel-head">
            <div><div class="panel-title">🔧 Monitor Service Bay / Stall Real-Time</div><div class="panel-note">Kapasitas tonase & sertifikasi EV/HV 800V per bay</div></div>
          </div>
          <div class="split-3" style="margin-bottom:0">
            ${ems.bays.map(b => {
              const br = ems.branches.find(x => x.id === b.cabangId);
              return `<div class="fin-box" style="border-left:4px solid ${b.status === 'Terisi' ? '#f59e0b' : '#22c55e'}">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                  <b style="font-size:.86rem">${esc(b.nama)}</b>
                  <span class="pill ${b.status === 'Terisi' ? 'pill-amber' : 'pill-green'}">${esc(b.status)}</span>
                </div>
                <div style="font-size:.75rem;color:var(--muted);line-height:1.5">
                  Cabang: <b>${esc(br ? br.kode : b.cabangId)}</b> · Max ${b.maxTon}T · ${b.hvCertified ? '<span style="color:#38bdf8">⚡ HV 800V Safe</span>' : esc(b.tipe)}<br>
                  WO Aktif: <b style="color:#fbbf24">${b.currentWo ? esc(b.currentWo) : 'Siap Terima Unit'}</b>
                </div>
              </div>`;
            }).join('')}
          </div>
        </div>

        <div class="panel">
          <div class="panel-head">
            <div><div class="panel-title">📋 Work Order Pipeline & SPK</div><div class="panel-note">Klik "Naik Stage" hingga "Selesai & Lunas" → otomatis buat Invoice AR, Jurnal Accounting & Komisi Mekanik</div></div>
            <button type="button" class="btn green sm" id="btnNewWO">➕ Buat Work Order (SPK)</button>
          </div>
          <div class="table-wrap">
            <table class="data">
              <thead><tr><th>No. WO / Tgl</th><th>Unit & Customer</th><th>Bay & Mekanik</th><th>Keluhan & Jasa</th><th>Total (Inc. PPN)</th><th>Stage</th><th>Aksi</th></tr></thead>
              <tbody>
                ${ems.workOrders.map(w => {
                  const v = getVehicle(w.kendaraanId);
                  const c = getCustomer(ems, w.customerId);
                  const m = getMechanic(w.mekanikId);
                  const sub = w.biayaJasa + w.biayaPart - (w.diskon || 0);
                  const grand = Math.round(sub * (1 + ems.company.ppnRate / 100));
                  const canAdvance = w.stage !== 'Selesai & Lunas';
                  return `<tr class="tr-hover">
                    <td><div class="td-strong">${esc(w.id)}</div><div class="td-sub">${esc(w.tanggal)} · <span style="color:#fbbf24">${esc(w.prioritas)}</span></div></td>
                    <td><div class="td-strong">${esc(v.nama)}</div><div class="td-sub">${esc(v.nopol)} · ${esc(c.nama)}</div></td>
                    <td><div class="td-strong">${esc(w.bayId)}</div><div class="td-sub">👷 ${esc(m.nama)}</div></td>
                    <td><div style="font-size:.8rem">${esc(w.keluhan)}</div><div class="td-sub">Jasa: ${formatIDR(w.biayaJasa)} · Part: ${formatIDR(w.biayaPart)}</div></td>
                    <td><div class="td-strong">${formatIDR(grand)}</div><div class="td-sub">DPP ${formatIDR(sub)}</div></td>
                    <td>${stagePill(w.stage)}</td>
                    <td><div style="display:flex;gap:6px;flex-wrap:wrap">
                      <button type="button" class="btn sm outline" data-wodetail="${esc(w.id)}">Detail</button>
                      ${canAdvance ? `<button type="button" class="btn sm amber" data-woadvance="${esc(w.id)}">Naik Stage ➔</button>` : ''}
                    </div></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (tab === 'po') {
      html += `
        <div class="panel">
          <div class="panel-head">
            <div><div class="panel-title">🛒 Procurement — Purchase Order & Goods Receipt Note (GRN)</div><div class="panel-note">Terima Barang (GRN) otomatis menambah stok SKU di Inventory & mencatat Hutang Usaha (AP)</div></div>
            <button type="button" class="btn green sm" id="btnNewPO">➕ Buat Purchase Order</button>
          </div>
          <div class="table-wrap">
            <table class="data">
              <thead><tr><th>No. PO / Tgl</th><th>Supplier</th><th>SKU & Gudang</th><th>Qty</th><th>Total (Inc. PPN 11%)</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                ${ems.purchaseOrders.map(p => {
                  const sup = getSupplier(ems, p.supplierId);
                  const sku = getSku(ems, p.skuId);
                  return `<tr class="tr-hover">
                    <td><div class="td-strong">${esc(p.id)}</div><div class="td-sub">${esc(p.tanggal)}</div></td>
                    <td><div class="td-strong">${esc(sup.nama)}</div><div class="td-sub">${esc(p.ket)}</div></td>
                    <td><div class="td-strong">${esc(sku.nama)}</div><div class="td-sub">${esc(sku.kode)} → ${esc(p.warehouseId)}</div></td>
                    <td class="td-strong">${p.qty} ${esc(sku.satuan || 'pcs')}</td>
                    <td><div class="td-strong">${formatIDR(p.total)}</div><div class="td-sub">PPN ${formatIDR(p.ppn)}</div></td>
                    <td>${stagePill(p.status)}</td>
                    <td>${p.status !== 'Received (GRN)' ? `<button type="button" class="btn sm green" data-grn="${esc(p.id)}">📥 Terima (GRN)</button>` : '<span class="td-sub">Stok Masuk ✓</span>'}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else {
      html += `
        <div class="panel">
          <div class="panel-head"><div class="panel-title">🏢 Kinerja Multi-Cabang BengkelFlow</div></div>
          <div class="split-3">
            ${ems.branches.map(b => {
              const wos = ems.workOrders.filter(w => w.cabangId === b.id);
              const real = wos.reduce((s, w) => s + w.biayaJasa + w.biayaPart, 0) + (b.id === 'BR-SBY' ? 142000000 : b.id === 'BR-MJK' ? 98000000 : 104000000);
              const pct = Math.min(100, Math.round(real / b.targetBulanan * 100));
              return `<div class="fin-box">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                  <b style="color:#fbbf24">${esc(b.nama)}</b><span class="pill pill-green">${esc(b.status)}</span>
                </div>
                <div style="font-size:.78rem;color:var(--muted);margin-bottom:8px">Kepala: <b>${esc(b.kepala)}</b> · ${b.bays} Bay · ${wos.length} WO</div>
                <div class="fin-row"><span>Realisasi MTD</span><b>${formatIDR(real)}</b></div>
                <div class="fin-row"><span>Target Bulanan</span><span>${formatIDR(b.targetBulanan)}</span></div>
                <div class="progress"><div class="progress-fill" style="width:${pct}%"></div></div>
                <div class="progress-meta"><span>Pencapaian Target</span><span>${pct}%</span></div>
              </div>`;
            }).join('')}
          </div>
        </div>
      `;
    }

    el.innerHTML = html;
    bindSubTabs(el, 'erp');

    const btnNewWO = document.getElementById('btnNewWO');
    if (btnNewWO) btnNewWO.addEventListener('click', () => openNewWOModal(ems));
    const btnNewPO = document.getElementById('btnNewPO');
    if (btnNewPO) btnNewPO.addEventListener('click', () => openNewPOModal(ems));

    el.querySelectorAll('[data-woadvance]').forEach(btn => {
      btn.addEventListener('click', () => advanceWorkOrder(btn.dataset.woadvance));
    });
    el.querySelectorAll('[data-wodetail]').forEach(btn => {
      btn.addEventListener('click', () => showWODetailModal(btn.dataset.wodetail));
    });
    el.querySelectorAll('[data-grn]').forEach(btn => {
      btn.addEventListener('click', () => receivePO_GRN(btn.dataset.grn));
    });
  }

  function advanceWorkOrder(woId) {
    const ems = loadEMS();
    const w = ems.workOrders.find(x => x.id === woId);
    if (!w) return;
    const idx = WO_STAGES.indexOf(w.stage);
    if (idx < 0 || idx >= WO_STAGES.length - 1) return;
    w.stage = WO_STAGES[idx + 1];

    if (w.stage === 'Selesai & Lunas') {
      // Bebaskan bay
      const bay = ems.bays.find(b => b.id === w.bayId);
      if (bay && bay.currentWo === w.id) {
        bay.status = 'Tersedia';
        bay.currentWo = null;
      }
      // Generate Invoice AR lunas & Jurnal Accounting
      const sub = w.biayaJasa + w.biayaPart - (w.diskon || 0);
      const ppn = Math.round(sub * (ems.company.ppnRate / 100));
      const grand = sub + ppn;
      const invId = 'INV-' + w.id.replace('WO-', '');
      if (!ems.invoicesAR.find(a => a.woId === w.id)) {
        ems.invoicesAR.unshift({
          id: invId,
          tanggal: new Date().toISOString().slice(0, 10),
          jatuhTempo: new Date().toISOString().slice(0, 10),
          customerId: w.customerId,
          woId: w.id,
          subtotal: sub,
          ppn,
          total: grand,
          terbayar: grand,
          status: 'Lunas'
        });
      }
      if (w.biayaJasa > 0) {
        postJournal(ems, { bukti: invId, ket: `Pendapatan Jasa ${w.id}`, debitKode: '1-1102', kreditKode: '4-1101', nominal: w.biayaJasa, ref: w.id });
      }
      if (w.biayaPart > 0) {
        postJournal(ems, { bukti: invId, ket: `Penjualan Sparepart ${w.id}`, debitKode: '1-1102', kreditKode: '4-1102', nominal: w.biayaPart, ref: w.id });
      }
      if (ppn > 0) {
        postJournal(ems, { bukti: invId + '-TAX', ket: `PPN Keluaran 11% ${w.id}`, debitKode: '1-1102', kreditKode: '2-1201', nominal: ppn, ref: w.id });
      }
      // Update customer LTV
      const cus = ems.customers.find(c => c.id === w.customerId);
      if (cus) {
        cus.ltv += grand;
        cus.lastService = new Date().toISOString().slice(0, 10);
      }
      // Recalc payroll komisi
      ems.payrollRuns = computePayrollForPeriod(ems, ems.company.periodeAktif);
      notify(`${w.id} Selesai & Lunas — Invoice, Jurnal & Komisi Mekanik otomatis tercatat!`);
    } else {
      notify(`${w.id} → Stage "${w.stage}"`);
    }
    saveEMS(ems);
    render('erp');
  }

  function showWODetailModal(woId) {
    const ems = loadEMS();
    const w = ems.workOrders.find(x => x.id === woId);
    if (!w) return;
    const v = getVehicle(w.kendaraanId);
    const c = getCustomer(ems, w.customerId);
    const m = getMechanic(w.mekanikId);
    const sub = w.biayaJasa + w.biayaPart - (w.diskon || 0);
    const ppn = Math.round(sub * (ems.company.ppnRate / 100));
    const grand = sub + ppn;

    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <h3 style="margin:0">📋 Surat Perintah Kerja — ${esc(w.id)}</h3>
        ${stagePill(w.stage)}
      </div>
      <div class="sub">${esc(v.nama)} (${esc(v.nopol)}) · Pelanggan: <b>${esc(c.nama)}</b> · Bay: ${esc(w.bayId)} · Mekanik: ${esc(m.nama)}</div>
      <div class="slip-box">
        <div class="fin-row"><span>Keluhan / Diagnosa UDS</span><b>${esc(w.keluhan)}</b></div>
        <div class="fin-row"><span>Biaya Jasa (${w.jasaIds.map(id => esc(id)).join(', ')})</span><b>${formatIDR(w.biayaJasa)}</b></div>
        <div class="fin-row"><span>Pemakaian Sparepart</span><b>${formatIDR(w.biayaPart)}</b></div>
        ${(w.parts || []).map(pt => {
          const sk = getSku(ems, pt.skuId);
          return `<div class="fin-row" style="padding-left:14px;color:var(--muted)"><span>• ${esc(sk.nama)} × ${pt.qty}</span><span>${formatIDR(pt.harga * pt.qty)}</span></div>`;
        }).join('')}
        <div class="fin-row"><span>Diskon</span><span>-${formatIDR(w.diskon || 0)}</span></div>
        <div class="fin-row"><span>DPP</span><b>${formatIDR(sub)}</b></div>
        <div class="fin-row"><span>PPN ${ems.company.ppnRate}%</span><b>${formatIDR(ppn)}</b></div>
        <div class="fin-row total"><span>GRAND TOTAL TAGIHAN</span><span>${formatIDR(grand)}</span></div>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn outline" onclick="window.print()">🖨️ Cetak SPK</button>
        <button type="button" class="btn" id="btnCloseModal">Tutup</button>
      </div>
    `, true);
    document.getElementById('btnCloseModal').addEventListener('click', closeModal);
  }

  function openNewWOModal(ems) {
    const store = getStore();
    openModal(`
      <h3>➕ Buat Work Order (SPK) Baru</h3>
      <div class="sub">Alokasi bay, mekanik, paket jasa & sparepart (stok otomatis berkurang jika pilih part).</div>
      <div class="field-row">
        <div class="field"><label>Kendaraan</label><select id="woVeh">${store.vehicles.map(v => `<option value="${esc(v.id)}">${esc(v.nama)} (${esc(v.nopol)})</option>`).join('')}</select></div>
        <div class="field"><label>Customer</label><select id="woCus">${ems.customers.map(c => `<option value="${esc(c.id)}">${esc(c.nama)}</option>`).join('')}</select></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Service Bay</label><select id="woBay">${ems.bays.map(b => `<option value="${esc(b.id)}">${esc(b.nama)} (${esc(b.status)})</option>`).join('')}</select></div>
        <div class="field"><label>Mekanik</label><select id="woMech">${store.mechanics.map(m => `<option value="${esc(m.id)}">${esc(m.nama)} — ${esc(m.spesialisasi)}</option>`).join('')}</select></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Paket Jasa</label><select id="woSvc">${ems.servicesMaster.map(s => `<option value="${esc(s.id)}">${esc(s.nama)} (${formatIDR(s.hargaPaket)})</option>`).join('')}</select></div>
        <div class="field"><label>Sparepart (Opsional)</label><select id="woPart"><option value="">-- Tanpa Sparepart --</option>${ems.inventory.filter(i => i.stok > 0).map(i => `<option value="${esc(i.id)}">${esc(i.nama)} (Stok ${i.stok} · ${formatIDR(i.hargaJual)})</option>`).join('')}</select></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Prioritas</label><select id="woPrio"><option>Normal</option><option>Tinggi</option><option>VIP</option><option>Darurat</option></select></div>
        <div class="field"><label>Keluhan / Kode DTC</label><input id="woKeluhan" value="Scan UDS & perbaikan komponen"></div>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn outline" id="woCancel">Batal</button>
        <button type="button" class="btn green" id="woSave">💾 Terbitkan SPK</button>
      </div>
    `, true);
    document.getElementById('woCancel').addEventListener('click', closeModal);
    document.getElementById('woSave').addEventListener('click', () => {
      const data = loadEMS();
      const svc = data.servicesMaster.find(s => s.id === document.getElementById('woSvc').value);
      const partId = document.getElementById('woPart').value;
      const bayId = document.getElementById('woBay').value;
      const bay = data.bays.find(b => b.id === bayId);
      const woId = 'WO-2026-' + Math.floor(850 + Math.random() * 140);
      const parts = [];
      let biayaPart = 0;
      if (partId) {
        const sku = data.inventory.find(x => x.id === partId);
        if (sku && sku.stok > 0) {
          sku.stok -= 1;
          biayaPart = sku.hargaJual;
          parts.push({ skuId: sku.id, qty: 1, harga: sku.hargaJual });
          data.stockMovements.unshift({
            id: 'MOV-' + Date.now().toString().slice(-5),
            tanggal: new Date().toISOString().slice(0, 16).replace('T', ' '),
            skuId: sku.id, tipe: 'OUT', qty: 1, ref: woId, gudang: sku.warehouseId,
            ket: `Pemakaian otomatis untuk ${woId}`
          });
          postJournal(data, { bukti: woId, ket: `HPP Part ${sku.kode} (${woId})`, debitKode: '5-1101', kreditKode: '1-1301', nominal: sku.hpp, ref: woId });
        }
      }
      data.workOrders.unshift({
        id: woId,
        tanggal: new Date().toISOString().slice(0, 10),
        kendaraanId: document.getElementById('woVeh').value,
        customerId: document.getElementById('woCus').value,
        cabangId: bay ? bay.cabangId : 'BR-SBY',
        bayId,
        mekanikId: document.getElementById('woMech').value,
        stage: 'Diagnostik UDS',
        keluhan: document.getElementById('woKeluhan').value || 'Diagnostik umum',
        jasaIds: svc ? [svc.id] : [],
        parts,
        biayaJasa: svc ? svc.hargaPaket : 350000,
        biayaPart,
        diskon: 0,
        estimasiSelesai: new Date(Date.now() + 86400000).toISOString().slice(0, 10) + ' 16:00',
        prioritas: document.getElementById('woPrio').value
      });
      if (bay) { bay.status = 'Terisi'; bay.currentWo = woId; }
      data.payrollRuns = computePayrollForPeriod(data, data.company.periodeAktif);
      saveEMS(data);
      closeModal();
      notify(`${woId} berhasil diterbitkan!`);
      render('erp');
    });
  }

  function openNewPOModal(ems, prefillSkuId = null) {
    openModal(`
      <h3>🛒 Buat Purchase Order (PO) Baru</h3>
      <div class="sub">Order pembelian ke supplier resmi — setelah diterima (GRN) stok & hutang AP otomatis terupdate.</div>
      <div class="field-row">
        <div class="field"><label>Supplier</label><select id="poSup">${ems.suppliers.map(s => `<option value="${esc(s.id)}">${esc(s.nama)} (${esc(s.termin)})</option>`).join('')}</select></div>
        <div class="field"><label>Gudang Tujuan</label><select id="poWh">${ems.warehouses.map(w => `<option value="${esc(w.id)}">${esc(w.nama)}</option>`).join('')}</select></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Sparepart / SKU</label><select id="poSku">${ems.inventory.map(i => `<option value="${esc(i.id)}" ${prefillSkuId === i.id ? 'selected' : ''}>${esc(i.kode)} — ${esc(i.nama)} (HPP ${formatIDR(i.hpp)})</option>`).join('')}</select></div>
        <div class="field"><label>Quantity</label><input type="number" id="poQty" min="1" value="5"></div>
      </div>
      <div class="field"><label>Keterangan</label><input id="poKet" value="Pengadaan stok rutin / ROP"></div>
      <div class="modal-actions">
        <button type="button" class="btn outline" id="poCancel">Batal</button>
        <button type="button" class="btn green" id="poSave">💾 Buat PO</button>
      </div>
    `);
    document.getElementById('poCancel').addEventListener('click', closeModal);
    document.getElementById('poSave').addEventListener('click', () => {
      const data = loadEMS();
      const sku = data.inventory.find(x => x.id === document.getElementById('poSku').value);
      const qty = Math.max(1, parseInt(document.getElementById('poQty').value, 10) || 1);
      const dpp = (sku ? sku.hpp : 100000) * qty;
      const ppn = Math.round(dpp * (data.company.ppnRate / 100));
      const poId = 'PO-2026-' + Math.floor(1210 + Math.random() * 800);
      data.purchaseOrders.unshift({
        id: poId,
        tanggal: new Date().toISOString().slice(0, 10),
        supplierId: document.getElementById('poSup').value,
        warehouseId: document.getElementById('poWh').value,
        skuId: sku.id,
        qty,
        hargaSatuan: sku.hpp,
        ppn,
        total: dpp + ppn,
        status: 'Approved (On Order)',
        ket: document.getElementById('poKet').value || 'Order pembelian'
      });
      saveEMS(data);
      closeModal();
      notify(`${poId} dibuat (${qty} × ${sku.kode})`);
      if (subTabState.erp === 'po') render('erp'); else render('inventory');
    });
  }

  function receivePO_GRN(poId) {
    const ems = loadEMS();
    const po = ems.purchaseOrders.find(p => p.id === poId);
    if (!po || po.status === 'Received (GRN)') return;
    po.status = 'Received (GRN)';
    const sku = ems.inventory.find(x => x.id === po.skuId);
    if (sku) {
      sku.stok += po.qty;
      ems.stockMovements.unshift({
        id: 'MOV-' + Date.now().toString().slice(-5),
        tanggal: new Date().toISOString().slice(0, 16).replace('T', ' '),
        skuId: sku.id,
        tipe: 'IN',
        qty: po.qty,
        ref: 'GRN-' + po.id,
        gudang: po.warehouseId,
        ket: `Penerimaan barang dari ${getSupplier(ems, po.supplierId).nama}`
      });
    }
    if (!ems.billsAP.find(b => b.poId === po.id)) {
      ems.billsAP.unshift({
        id: 'BILL-' + Date.now().toString().slice(-5),
        tanggal: new Date().toISOString().slice(0, 10),
        jatuhTempo: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        supplierId: po.supplierId,
        poId: po.id,
        total: po.total,
        terbayar: 0,
        status: 'Belum Dibayar'
      });
    }
    postJournal(ems, {
      bukti: 'GRN-' + po.id,
      ket: `Penerimaan Stok ${po.id} (${sku ? sku.kode : po.skuId})`,
      debitKode: '1-1301',
      kreditKode: '2-1101',
      nominal: po.total,
      ref: po.id
    });
    saveEMS(ems);
    notify(`GRN ${po.id} berhasil — Stok bertambah +${po.qty} & Hutang AP tercatat!`);
    render('erp');
  }

  // ==================== 2. CRM MODULE ====================
  function renderCRM(ems) {
    const el = document.getElementById('page-crm');
    if (!el) return;
    const tab = subTabState.crm;
    const totalLtv = ems.customers.reduce((s, c) => s + c.ltv, 0);
    const totalUnits = ems.customers.reduce((s, c) => s + c.jumlahUnit, 0);
    const pipeTotal = ems.crmDeals.reduce((s, d) => s + d.nilai, 0);
    const avgNps = (ems.crmTickets.reduce((s, t) => s + t.nps, 0) / Math.max(1, ems.crmTickets.length)).toFixed(1);

    let html = `
      <div class="kpi-grid">
        <div class="kpi k-sky"><div class="kpi-ico">🤝</div><div class="kpi-label">Pelanggan Aktif</div><div class="kpi-value">${ems.customers.length}</div><div class="kpi-sub">${totalUnits} unit armada terhubung</div></div>
        <div class="kpi k-green"><div class="kpi-ico">💎</div><div class="kpi-label">Total Customer LTV</div><div class="kpi-value" style="font-size:1.35rem">${formatIDR(totalLtv)}</div><div class="kpi-sub">Akumulasi nilai transaksi</div></div>
        <div class="kpi k-amber"><div class="kpi-ico">📈</div><div class="kpi-label">Pipeline Kontrak B2B</div><div class="kpi-value" style="font-size:1.35rem">${formatIDR(pipeTotal)}</div><div class="kpi-sub">${ems.crmDeals.length} peluang aktif</div></div>
        <div class="kpi k-purple"><div class="kpi-ico">⭐</div><div class="kpi-label">Skor CSAT / NPS</div><div class="kpi-value">${avgNps}/10</div><div class="kpi-sub">${ems.crmTickets.length} tiket & reminder aktif</div></div>
      </div>
      ${renderSubTabs('crm', [
        { id: 'customers', icon: '🏢', label: 'Database Pelanggan & Fleet' },
        { id: 'pipeline', icon: '💼', label: 'Sales Pipeline & Kontrak SLA' },
        { id: 'tickets', icon: '🔔', label: 'Service Reminder & Tiket CS' }
      ])}
    `;

    if (tab === 'customers') {
      const segs = ['all', 'Fleet Korporat', 'Instansi / Medis', 'Koperasi / Umum', 'Retail VIP'];
      const list = crmSegmentFilter === 'all' ? ems.customers : ems.customers.filter(c => c.segmen === crmSegmentFilter);
      html += `
        <div class="panel">
          <div class="panel-head">
            <div><div class="panel-title">🏢 Direktori Pelanggan & Akun Korporat</div><div class="panel-note">Monitoring limit kredit, piutang berjalan & total unit per akun</div></div>
            <button type="button" class="btn green sm" id="btnNewCustomer">➕ Tambah Pelanggan</button>
          </div>
          <div class="filters" style="margin-bottom:14px">
            ${segs.map(s => `<span class="chip ${crmSegmentFilter === s ? 'active' : ''}" data-crmseg="${esc(s)}">${s === 'all' ? '🌐 Semua Segmen' : esc(s)}</span>`).join('')}
          </div>
          <div class="table-wrap">
            <table class="data">
              <thead><tr><th>Pelanggan / PIC</th><th>Segmen & Kota</th><th>Unit</th><th>Piutang / Limit Kredit</th><th>Lifetime Value (LTV)</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                ${list.map(c => {
                  const pct = Math.min(100, Math.round(c.piutang / Math.max(1, c.limitKredit) * 100));
                  return `<tr class="tr-hover">
                    <td><div class="td-strong">${esc(c.nama)}</div><div class="td-sub">${esc(c.pic)} · ${esc(c.telepon)}</div></td>
                    <td><div class="td-strong">${esc(c.segmen)}</div><div class="td-sub">${esc(c.kota)} · Servis: ${esc(c.lastService)}</div></td>
                    <td class="td-strong">${c.jumlahUnit} unit</td>
                    <td><div class="td-strong">${formatIDR(c.piutang)}</div><div class="td-sub">Limit ${formatIDR(c.limitKredit)} (${pct}%)</div></td>
                    <td class="td-strong" style="color:#34d399">${formatIDR(c.ltv)}</td>
                    <td><span class="pill ${c.status.includes('VIP') ? 'pill-amber' : c.status.includes('SLA') ? 'pill-red' : 'pill-sky'}">${esc(c.status)}</span></td>
                    <td><button type="button" class="btn sm outline" data-cus360="${esc(c.id)}">360° View</button></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (tab === 'pipeline') {
      const stages = ['Lead Masuk', 'Survey Unit', 'Proposal', 'Negosiasi', 'Menang (Kontrak)'];
      html += `
        <div class="panel">
          <div class="panel-head">
            <div><div class="panel-title">💼 Sales Pipeline Kontrak Maintenance Fleet</div><div class="panel-note">Negosiasi B2B, kontrak SLA 24/7 & estimasi nilai tahunan</div></div>
            <button type="button" class="btn green sm" id="btnNewDeal">➕ Tambah Peluang B2B</button>
          </div>
          <div class="table-wrap">
            <table class="data">
              <thead><tr><th>Peluang / Kontrak</th><th>Pelanggan</th><th>SLA / Paket</th><th>Nilai Tahunan</th><th>Probabilitas</th><th>Stage</th><th>Aksi</th></tr></thead>
              <tbody>
                ${ems.crmDeals.map(d => {
                  const cus = getCustomer(ems, d.customerId);
                  const canNext = stages.indexOf(d.stage) < stages.length - 1;
                  return `<tr class="tr-hover">
                    <td><div class="td-strong">${esc(d.judul)}</div><div class="td-sub">Owner: ${esc(d.owner)} · Target: ${esc(d.targetClose)}</div></td>
                    <td>${esc(cus.nama)}</td>
                    <td><span class="pill pill-sky">${esc(d.sla)}</span></td>
                    <td class="td-strong">${formatIDR(d.nilai)}</td>
                    <td><b>${d.prob}%</b></td>
                    <td>${stagePill(d.stage)}</td>
                    <td>${canNext ? `<button type="button" class="btn sm amber" data-dealnext="${esc(d.id)}">Advance ➔</button>` : '<span class="td-sub">Kontrak Aktif ✓</span>'}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else {
      html += `
        <div class="panel">
          <div class="panel-head">
            <div><div class="panel-title">🔔 Service Reminder Otomatis & Tiket Komplain CS</div><div class="panel-note">Kirim notifikasi WA/Email untuk jadwal servis berkala & tindak lanjuti garansi</div></div>
            <button type="button" class="btn green sm" id="btnNewTicket">➕ Buat Reminder / Tiket</button>
          </div>
          <div class="table-wrap">
            <table class="data">
              <thead><tr><th>Tiket / Pelanggan</th><th>Unit Kendaraan</th><th>Jenis & Jadwal</th><th>Prioritas</th><th>NPS</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                ${ems.crmTickets.map(t => {
                  const cus = getCustomer(ems, t.customerId);
                  return `<tr class="tr-hover">
                    <td><div class="td-strong">${esc(t.id)} — ${esc(cus.nama)}</div><div class="td-sub">${esc(t.catatan)}</div></td>
                    <td>${esc(t.kendaraan)}</td>
                    <td><div class="td-strong">${esc(t.jenis)}</div><div class="td-sub">Jatuh tempo: ${esc(t.jadwal)}</div></td>
                    <td><span class="pill ${t.prioritas === 'Tinggi' ? 'pill-red' : 'pill-amber'}">${esc(t.prioritas)}</span></td>
                    <td class="td-strong">${t.nps}/10</td>
                    <td><span class="pill ${t.status === 'Selesai' || t.status === 'Terkirim WA' ? 'pill-green' : 'pill-sky'}">${esc(t.status)}</span></td>
                    <td><div style="display:flex;gap:6px">
                      ${t.status === 'Siap Kirim' ? `<button type="button" class="btn sm amber" data-sendwa="${esc(t.id)}">📲 Kirim WA</button>` : ''}
                      ${t.status !== 'Selesai' ? `<button type="button" class="btn sm green" data-closetck="${esc(t.id)}">Selesai</button>` : ''}
                    </div></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    el.innerHTML = html;
    bindSubTabs(el, 'crm');

    el.querySelectorAll('[data-crmseg]').forEach(ch => ch.addEventListener('click', () => {
      crmSegmentFilter = ch.dataset.crmseg;
      render('crm');
    }));
    el.querySelectorAll('[data-cus360]').forEach(b => b.addEventListener('click', () => showCustomer360(b.dataset.cus360)));
    el.querySelectorAll('[data-dealnext]').forEach(b => b.addEventListener('click', () => {
      const data = loadEMS();
      const stages = ['Lead Masuk', 'Survey Unit', 'Proposal', 'Negosiasi', 'Menang (Kontrak)'];
      const d = data.crmDeals.find(x => x.id === b.dataset.dealnext);
      if (d) {
        const idx = stages.indexOf(d.stage);
        if (idx < stages.length - 1) {
          d.stage = stages[idx + 1];
          d.prob = [25, 45, 60, 80, 100][idx + 1];
          saveEMS(data);
          notify(`Deal ${d.id} → ${d.stage}`);
          render('crm');
        }
      }
    }));
    el.querySelectorAll('[data-sendwa]').forEach(b => b.addEventListener('click', () => {
      const data = loadEMS();
      const t = data.crmTickets.find(x => x.id === b.dataset.sendwa);
      if (t) { t.status = 'Terkirim WA'; saveEMS(data); notify(`Reminder WA terkirim ke ${getCustomer(data, t.customerId).telepon}`); render('crm'); }
    }));
    el.querySelectorAll('[data-closetck]').forEach(b => b.addEventListener('click', () => {
      const data = loadEMS();
      const t = data.crmTickets.find(x => x.id === b.dataset.closetck);
      if (t) { t.status = 'Selesai'; saveEMS(data); notify(`Tiket ${t.id} ditutup`); render('crm'); }
    }));

    const btnNewCustomer = document.getElementById('btnNewCustomer');
    if (btnNewCustomer) btnNewCustomer.addEventListener('click', () => openNewCustomerModal());
    const btnNewDeal = document.getElementById('btnNewDeal');
    if (btnNewDeal) btnNewDeal.addEventListener('click', () => openNewDealModal(ems));
    const btnNewTicket = document.getElementById('btnNewTicket');
    if (btnNewTicket) btnNewTicket.addEventListener('click', () => openNewTicketModal(ems));
  }

  function showCustomer360(cusId) {
    const ems = loadEMS();
    const c = getCustomer(ems, cusId);
    const wos = ems.workOrders.filter(w => w.customerId === cusId);
    const invs = ems.invoicesAR.filter(a => a.customerId === cusId);
    openModal(`
      <h3>🏢 Profil 360° Pelanggan — ${esc(c.nama)}</h3>
      <div class="sub">${esc(c.kode)} · ${esc(c.segmen)} · PIC: ${esc(c.pic)} (${esc(c.telepon)}) · ${esc(c.email)}</div>
      <div class="split-2">
        <div class="fin-box">
          <div class="fin-row"><span>Jumlah Unit Terhubung</span><b>${c.jumlahUnit} unit</b></div>
          <div class="fin-row"><span>Lifetime Value (LTV)</span><b style="color:#34d399">${formatIDR(c.ltv)}</b></div>
          <div class="fin-row"><span>Limit Kredit</span><b>${formatIDR(c.limitKredit)}</b></div>
          <div class="fin-row"><span>Piutang Berjalan</span><b style="color:#fbbf24">${formatIDR(c.piutang)}</b></div>
        </div>
        <div class="fin-box">
          <div style="font-weight:800;margin-bottom:6px;color:var(--sky)">Work Order Terakhir (${wos.length})</div>
          ${wos.map(w => `<div class="fin-row"><span>${esc(w.id)} (${esc(w.stage)})</span><b>${formatIDR(w.biayaJasa + w.biayaPart)}</b></div>`).join('') || '<div class="td-sub">Belum ada WO</div>'}
        </div>
      </div>
      <div style="font-weight:800;margin-bottom:6px">Tagihan / Invoice AR (${invs.length})</div>
      <div class="table-wrap"><table class="data"><thead><tr><th>Invoice</th><th>Jatuh Tempo</th><th>Total</th><th>Status</th></tr></thead><tbody>
        ${invs.map(a => `<tr><td>${esc(a.id)}</td><td>${esc(a.jatuhTempo)}</td><td>${formatIDR(a.total)}</td><td>${stagePill(a.status)}</td></tr>`).join('') || '<tr><td colspan="4">Tidak ada invoice</td></tr>'}
      </tbody></table></div>
      <div class="modal-actions"><button type="button" class="btn" id="c360Close">Tutup</button></div>
    `, true);
    document.getElementById('c360Close').addEventListener('click', closeModal);
  }

  function openNewCustomerModal() {
    openModal(`
      <h3>➕ Tambah Pelanggan Baru</h3>
      <div class="field-row">
        <div class="field"><label>Nama Perusahaan / Pemilik</label><input id="ncNama" placeholder="PT Armada Maju Sejahtera"></div>
        <div class="field"><label>Segmen</label><select id="ncSeg"><option>Fleet Korporat</option><option>Instansi / Medis</option><option>Koperasi / Umum</option><option>Retail VIP</option></select></div>
      </div>
      <div class="field-row">
        <div class="field"><label>PIC</label><input id="ncPic" placeholder="Bapak Budi"></div>
        <div class="field"><label>Telepon / WA</label><input id="ncTel" placeholder="0812-xxxx-xxxx"></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Kota</label><input id="ncKota" value="Surabaya"></div>
        <div class="field"><label>Limit Kredit (Rp)</label><input type="number" id="ncLimit" value="50000000"></div>
      </div>
      <div class="modal-actions"><button type="button" class="btn outline" id="ncCancel">Batal</button><button type="button" class="btn green" id="ncSave">Simpan</button></div>
    `);
    document.getElementById('ncCancel').addEventListener('click', closeModal);
    document.getElementById('ncSave').addEventListener('click', () => {
      const nama = document.getElementById('ncNama').value.trim();
      if (!nama) { notify('Nama pelanggan wajib diisi'); return; }
      const data = loadEMS();
      data.customers.unshift({
        id: 'CUS-' + (data.customers.length + 10),
        kode: 'CUST-' + (101 + data.customers.length),
        nama,
        segmen: document.getElementById('ncSeg').value,
        pic: document.getElementById('ncPic').value || nama,
        telepon: document.getElementById('ncTel').value || '-',
        email: 'crm@customer.id',
        kota: document.getElementById('ncKota').value || 'Surabaya',
        jumlahUnit: 1,
        limitKredit: Number(document.getElementById('ncLimit').value) || 25000000,
        piutang: 0,
        ltv: 0,
        status: 'Aktif',
        lastService: new Date().toISOString().slice(0, 10)
      });
      saveEMS(data);
      closeModal();
      notify(`Pelanggan ${nama} ditambahkan`);
      render('crm');
    });
  }

  function openNewDealModal(ems) {
    openModal(`
      <h3>➕ Tambah Peluang Kontrak B2B</h3>
      <div class="field"><label>Judul Penawaran / Kontrak</label><input id="ndJudul" placeholder="Kontrak Servis 10 Unit Ambulance"></div>
      <div class="field-row">
        <div class="field"><label>Pelanggan</label><select id="ndCus">${ems.customers.map(c => `<option value="${esc(c.id)}">${esc(c.nama)}</option>`).join('')}</select></div>
        <div class="field"><label>Nilai Kontrak / Tahun (Rp)</label><input type="number" id="ndNilai" value="120000000"></div>
      </div>
      <div class="field-row">
        <div class="field"><label>SLA</label><input id="ndSla" value="Response < 4 Jam"></div>
        <div class="field"><label>Target Close</label><input type="date" id="ndDate" value="2027-01-30"></div>
      </div>
      <div class="modal-actions"><button type="button" class="btn outline" id="ndCancel">Batal</button><button type="button" class="btn green" id="ndSave">Simpan</button></div>
    `);
    document.getElementById('ndCancel').addEventListener('click', closeModal);
    document.getElementById('ndSave').addEventListener('click', () => {
      const judul = document.getElementById('ndJudul').value.trim();
      if (!judul) { notify('Judul peluang wajib diisi'); return; }
      const data = loadEMS();
      data.crmDeals.unshift({
        id: 'DL-' + Date.now().toString().slice(-4),
        judul,
        customerId: document.getElementById('ndCus').value,
        nilai: Number(document.getElementById('ndNilai').value) || 50000000,
        stage: 'Lead Masuk',
        prob: 25,
        owner: 'Siti Rahma',
        targetClose: document.getElementById('ndDate').value,
        sla: document.getElementById('ndSla').value || 'Standard SLA'
      });
      saveEMS(data);
      closeModal();
      notify('Peluang kontrak B2B ditambahkan');
      render('crm');
    });
  }

  function openNewTicketModal(ems) {
    openModal(`
      <h3>➕ Buat Service Reminder / Tiket CS</h3>
      <div class="field-row">
        <div class="field"><label>Pelanggan</label><select id="ntCus">${ems.customers.map(c => `<option value="${esc(c.id)}">${esc(c.nama)}</option>`).join('')}</select></div>
        <div class="field"><label>Kendaraan</label><input id="ntVeh" placeholder="Toyota Alphard (B 3030 SA)"></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Jenis Reminder / Tiket</label><input id="ntJenis" value="Reminder Servis Berkala 10.000 KM"></div>
        <div class="field"><label>Jadwal</label><input type="date" id="ntJadwal" value="2027-01-10"></div>
      </div>
      <div class="field"><label>Catatan</label><textarea id="ntCat"></textarea></div>
      <div class="modal-actions"><button type="button" class="btn outline" id="ntCancel">Batal</button><button type="button" class="btn green" id="ntSave">Simpan</button></div>
    `);
    document.getElementById('ntCancel').addEventListener('click', closeModal);
    document.getElementById('ntSave').addEventListener('click', () => {
      const data = loadEMS();
      data.crmTickets.unshift({
        id: 'TCK-' + Date.now().toString().slice(-4),
        customerId: document.getElementById('ntCus').value,
        kendaraan: document.getElementById('ntVeh').value || 'Armada Fleet',
        jenis: document.getElementById('ntJenis').value || 'Reminder Servis',
        jadwal: document.getElementById('ntJadwal').value,
        prioritas: 'Sedang',
        status: 'Siap Kirim',
        nps: 9,
        catatan: document.getElementById('ntCat').value || 'Follow up berkala.'
      });
      saveEMS(data);
      closeModal();
      notify('Reminder / Tiket CS berhasil dibuat');
      render('crm');
    });
  }

  // ==================== 3. HRD & PAYROLL MODULE ====================
  function renderHRD(ems) {
    const el = document.getElementById('page-hrd');
    if (!el) return;
    const tab = subTabState.hrd;
    const runs = ems.payrollRuns || [];
    const totalBruto = runs.reduce((s, r) => s + r.bruto, 0);
    const totalTHP = runs.reduce((s, r) => s + r.thp, 0);
    const totalKomisi = runs.reduce((s, r) => s + r.komisi, 0);
    const totalPPh = runs.reduce((s, r) => s + r.pph21, 0);
    const totalLembur = ems.attendance.reduce((s, a) => s + a.lemburJam, 0);

    let html = `
      <div class="kpi-grid">
        <div class="kpi k-sky"><div class="kpi-ico">👥</div><div class="kpi-label">Total Karyawan</div><div class="kpi-value">${ems.employees.length}</div><div class="kpi-sub">${ems.employees.filter(e => e.statusKerja === 'PKWTT').length} PKWTT · ${ems.employees.filter(e => e.statusKerja === 'PKWT').length} PKWT</div></div>
        <div class="kpi k-green"><div class="kpi-ico">💵</div><div class="kpi-label">Total Take Home Pay</div><div class="kpi-value" style="font-size:1.35rem">${formatIDR(totalTHP)}</div><div class="kpi-sub">Periode ${esc(ems.company.periodeAktif)} · Bruto ${formatIDR(totalBruto)}</div></div>
        <div class="kpi k-amber"><div class="kpi-ico">🔧</div><div class="kpi-label">Total Komisi Mekanik</div><div class="kpi-value" style="font-size:1.35rem">${formatIDR(totalKomisi)}</div><div class="kpi-sub">Otomatis dari jasa Work Order</div></div>
        <div class="kpi k-purple"><div class="kpi-ico">🏛️</div><div class="kpi-label">PPh 21 & Lembur</div><div class="kpi-value" style="font-size:1.35rem">${formatIDR(totalPPh)}</div><div class="kpi-sub">Total lembur bulan ini: ${totalLembur} jam</div></div>
      </div>
      ${renderSubTabs('hrd', [
        { id: 'payroll', icon: '💵', label: 'Payroll, Komisi & Slip Gaji' },
        { id: 'employees', icon: '🪪', label: 'Master Karyawan & Sertifikasi' },
        { id: 'attendance', icon: '🕒', label: 'Absensi, Shift & Lembur' }
      ])}
    `;

    if (tab === 'payroll') {
      html += `
        <div class="panel">
          <div class="panel-head">
            <div><div class="panel-title">💵 Penggajian Bulanan (Payroll Engine — ${esc(ems.company.periodeAktif)})</div><div class="panel-note">Gaji Pokok + Tunjangan + Lembur (Rp45rb/jam) + Komisi WO − BPJS Kes (1%) − BPJS TK (3%) − PPh 21 TER</div></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn sm outline" id="btnRecalcPay">🔄 Hitung Ulang Komisi</button>
              <button type="button" class="btn sm green" id="btnPostPayroll">💳 Bayar Payroll & Jurnal Accounting</button>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data">
              <thead><tr><th>Karyawan</th><th>Pokok + Tunjangan</th><th>Lembur</th><th>Komisi WO</th><th>Potongan (BPJS+PPh21)</th><th>Take Home Pay</th><th>Status</th><th>Slip</th></tr></thead>
              <tbody>
                ${runs.map(r => `<tr class="tr-hover">
                  <td><div class="td-strong">${esc(r.nama)}</div><div class="td-sub">${esc(r.nik)} · ${esc(r.jabatan)}</div></td>
                  <td><div class="td-strong">${formatIDR(r.gajiPokok + r.tunjangan)}</div><div class="td-sub">Pokok ${formatIDR(r.gajiPokok)}</div></td>
                  <td><div class="td-strong">${formatIDR(r.uangLembur)}</div><div class="td-sub">${r.lemburJam} jam</div></td>
                  <td><div class="td-strong" style="color:#fbbf24">${formatIDR(r.komisi)}</div><div class="td-sub">${r.woCount} WO</div></td>
                  <td><div class="td-strong" style="color:#f87171">-${formatIDR(r.totalPotongan)}</div><div class="td-sub">BPJS ${formatIDR(r.bpjsKes + r.bpjsTk)} · PPh21 ${formatIDR(r.pph21)}</div></td>
                  <td class="td-strong" style="color:#34d399">${formatIDR(r.thp)}</td>
                  <td><span class="pill ${r.status === 'Paid' ? 'pill-green' : 'pill-sky'}">${esc(r.status)}</span></td>
                  <td><button type="button" class="btn sm outline" data-slip="${esc(r.empId)}">🧾 Slip</button></td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (tab === 'employees') {
      html += `
        <div class="panel">
          <div class="panel-head">
            <div><div class="panel-title">🪪 Master Data Karyawan, Kontrak & Sertifikasi</div></div>
            <button type="button" class="btn green sm" id="btnNewEmp">➕ Tambah Karyawan</button>
          </div>
          <div class="table-wrap">
            <table class="data">
              <thead><tr><th>NIK & Nama</th><th>Jabatan & Dept</th><th>Cabang / Kontrak</th><th>Sertifikasi</th><th>Gaji Pokok</th><th>Komisi</th><th>Rekening</th></tr></thead>
              <tbody>
                ${ems.employees.map(e => `<tr class="tr-hover">
                  <td><div class="td-strong">${esc(e.nama)}</div><div class="td-sub">${esc(e.nik)} · PTKP ${esc(e.ptkp)}</div></td>
                  <td><div class="td-strong">${esc(e.jabatan)}</div><div class="td-sub">${esc(e.departemen)}</div></td>
                  <td><div>${esc(e.cabangId)}</div><span class="pill ${e.statusKerja === 'PKWTT' ? 'pill-green' : 'pill-amber'}">${esc(e.statusKerja)}</span></td>
                  <td style="font-size:.78rem">${esc(e.sertifikasi)}</td>
                  <td class="td-strong">${formatIDR(e.gajiPokok)}</td>
                  <td><b>${e.komisiPct}%</b></td>
                  <td class="td-sub">${esc(e.bank)}</td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else {
      html += `
        <div class="panel">
          <div class="panel-head">
            <div><div class="panel-title">🕒 Rekap Absensi, Shift Kerja & Lembur (${esc(ems.company.periodeAktif)})</div></div>
            <button type="button" class="btn amber sm" id="btnAddOvertime">⏱️ Input Lembur / Koreksi Absen</button>
          </div>
          <div class="table-wrap">
            <table class="data">
              <thead><tr><th>Karyawan</th><th>Shift Kerja</th><th>Hadir (Hari)</th><th>Terlambat</th><th>Izin / Cuti</th><th>Lembur (Jam)</th><th>Estimasi Uang Lembur</th></tr></thead>
              <tbody>
                ${ems.attendance.map(a => {
                  const emp = ems.employees.find(e => e.id === a.empId) || { nama: a.empId, nik: '-' };
                  return `<tr class="tr-hover">
                    <td><div class="td-strong">${esc(emp.nama)}</div><div class="td-sub">${esc(emp.nik)}</div></td>
                    <td>${esc(a.shift)}</td>
                    <td class="td-strong" style="color:#34d399">${a.hadir} hari</td>
                    <td>${a.telat > 0 ? `<span class="pill pill-amber">${a.telat}×</span>` : '0'}</td>
                    <td>${a.izin} izin / ${a.cuti} cuti</td>
                    <td class="td-strong">${a.lemburJam} jam</td>
                    <td class="td-strong">${formatIDR(a.lemburJam * 45000)}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    el.innerHTML = html;
    bindSubTabs(el, 'hrd');

    const btnRecalc = document.getElementById('btnRecalcPay');
    if (btnRecalc) btnRecalc.addEventListener('click', () => {
      const data = loadEMS();
      data.payrollRuns = computePayrollForPeriod(data, data.company.periodeAktif);
      saveEMS(data);
      notify('Payroll & komisi mekanik dihitung ulang dari Work Order aktif');
      render('hrd');
    });

    const btnPost = document.getElementById('btnPostPayroll');
    if (btnPost) btnPost.addEventListener('click', () => {
      const data = loadEMS();
      if (data.payrollRuns.every(r => r.status === 'Paid')) {
        notify('Payroll periode ini sudah dibayar & diposting ke Accounting');
        return;
      }
      const totThp = data.payrollRuns.reduce((s, r) => s + r.thp, 0);
      const totTax = data.payrollRuns.reduce((s, r) => s + r.totalPotongan, 0);
      data.payrollRuns.forEach(r => { r.status = 'Paid'; });
      postJournal(data, {
        bukti: 'PAY-' + data.company.periodeAktif,
        ket: `Pembayaran Gaji & Komisi Mekanik ${data.company.periodeAktif}`,
        debitKode: '6-1101',
        kreditKode: '1-1102',
        nominal: totThp,
        ref: 'PAYROLL-' + data.company.periodeAktif
      });
      postJournal(data, {
        bukti: 'TAX-' + data.company.periodeAktif,
        ket: `Potongan PPh 21 & BPJS Karyawan ${data.company.periodeAktif}`,
        debitKode: '6-1101',
        kreditKode: '2-1202',
        nominal: totTax,
        ref: 'PAYROLL-' + data.company.periodeAktif
      });
      saveEMS(data);
      notify(`Payroll Paid (${formatIDR(totThp)}) & otomatis diposting ke Jurnal Accounting!`);
      render('hrd');
    });

    el.querySelectorAll('[data-slip]').forEach(btn => btn.addEventListener('click', () => showSlipGaji(btn.dataset.slip)));
    const btnNewEmp = document.getElementById('btnNewEmp');
    if (btnNewEmp) btnNewEmp.addEventListener('click', () => openNewEmployeeModal(ems));
    const btnOT = document.getElementById('btnAddOvertime');
    if (btnOT) btnOT.addEventListener('click', () => openOvertimeModal(ems));
  }

  function showSlipGaji(empId) {
    const ems = loadEMS();
    const r = (ems.payrollRuns || []).find(x => x.empId === empId);
    const emp = ems.employees.find(e => e.id === empId);
    if (!r || !emp) return;
    openModal(`
      <div class="slip-box">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid var(--line-strong);padding-bottom:10px;margin-bottom:12px">
          <div>
            <div style="font-weight:800;font-size:1.05rem;color:#fbbf24">${esc(ems.company.nama)}</div>
            <div style="font-size:.75rem;color:var(--muted)">SLIP GAJI RESMI — PERIODE ${esc(r.periode)}</div>
          </div>
          <span class="pill ${r.status === 'Paid' ? 'pill-green' : 'pill-sky'}">${esc(r.status)}</span>
        </div>
        <div class="split-2" style="margin-bottom:12px">
          <div>
            <div>Nama: <b>${esc(emp.nama)}</b></div>
            <div>NIK: <b>${esc(emp.nik)}</b> · PTKP: ${esc(emp.ptkp)}</div>
            <div>Jabatan: ${esc(emp.jabatan)}</div>
          </div>
          <div>
            <div>Departemen: <b>${esc(emp.departemen)}</b></div>
            <div>Transfer ke: <b>${esc(emp.bank)}</b></div>
            <div>NPWP: ${esc(emp.npwp)}</div>
          </div>
        </div>
        <div class="split-2">
          <div class="fin-box">
            <div class="fin-row subhead"><span>PENERIMAAN</span><span>NOMINAL</span></div>
            <div class="fin-row"><span>Gaji Pokok</span><b>${formatIDR(r.gajiPokok)}</b></div>
            <div class="fin-row"><span>Tunjangan Jabatan & Sertifikasi</span><b>${formatIDR(r.tunjangan)}</b></div>
            <div class="fin-row"><span>Uang Lembur (${r.lemburJam} jam)</span><b>${formatIDR(r.uangLembur)}</b></div>
            <div class="fin-row"><span>Komisi Jasa WO (${r.woCount} WO)</span><b>${formatIDR(r.komisi)}</b></div>
            <div class="fin-row total"><span>Total Bruto</span><span>${formatIDR(r.bruto)}</span></div>
          </div>
          <div class="fin-box">
            <div class="fin-row subhead"><span>POTONGAN</span><span>NOMINAL</span></div>
            <div class="fin-row"><span>BPJS Kesehatan (1%)</span><b>-${formatIDR(r.bpjsKes)}</b></div>
            <div class="fin-row"><span>BPJS Ketenagakerjaan (3%)</span><b>-${formatIDR(r.bpjsTk)}</b></div>
            <div class="fin-row"><span>PPh 21 (TER Efektif)</span><b>-${formatIDR(r.pph21)}</b></div>
            <div class="fin-row total" style="color:#f87171"><span>Total Potongan</span><span>-${formatIDR(r.totalPotongan)}</span></div>
          </div>
        </div>
        <div class="fin-box" style="margin-top:10px;border:2px solid #22c55e">
          <div class="fin-row total" style="margin:0;padding:0;border:none;color:#34d399;font-size:1.08rem">
            <span>TAKE HOME PAY (DITERIMA BERSIH)</span>
            <span>${formatIDR(r.thp)}</span>
          </div>
        </div>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn outline" onclick="window.print()">🖨️ Cetak / PDF Slip</button>
        <button type="button" class="btn" id="slipClose">Tutup</button>
      </div>
    `, true);
    document.getElementById('slipClose').addEventListener('click', closeModal);
  }

  function openNewEmployeeModal(ems) {
    openModal(`
      <h3>➕ Tambah Karyawan Baru</h3>
      <div class="field-row">
        <div class="field"><label>Nama Lengkap</label><input id="neNama" placeholder="Andi Kurniawan"></div>
        <div class="field"><label>Jabatan</label><input id="neJab" placeholder="Mechanic EV / Hybrid"></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Departemen</label><select id="neDept"><option>Teknis</option><option>CRM & Frontdesk</option><option>Inventory</option><option>Keuangan</option><option>Manajemen</option></select></div>
        <div class="field"><label>Cabang</label><select id="neCab">${ems.branches.map(b => `<option value="${esc(b.id)}">${esc(b.nama)}</option>`).join('')}</select></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Gaji Pokok (Rp)</label><input type="number" id="nePokok" value="5500000"></div>
        <div class="field"><label>Tunjangan (Rp)</label><input type="number" id="neTunj" value="1000000"></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Status Kontrak</label><select id="neStat"><option>PKWT</option><option>PKWTT</option></select></div>
        <div class="field"><label>Komisi Jasa (%)</label><input type="number" id="neKom" value="10"></div>
      </div>
      <div class="modal-actions"><button type="button" class="btn outline" id="neCancel">Batal</button><button type="button" class="btn green" id="neSave">Simpan</button></div>
    `);
    document.getElementById('neCancel').addEventListener('click', closeModal);
    document.getElementById('neSave').addEventListener('click', () => {
      const nama = document.getElementById('neNama').value.trim();
      if (!nama) { notify('Nama wajib diisi'); return; }
      const data = loadEMS();
      const id = 'EMP-' + String(data.employees.length + 1).padStart(2, '0');
      data.employees.push({
        id,
        nik: 'BF-2026-0' + (30 + data.employees.length),
        nama,
        jabatan: document.getElementById('neJab').value || 'Staff Teknis',
        departemen: document.getElementById('neDept').value,
        cabangId: document.getElementById('neCab').value,
        statusKerja: document.getElementById('neStat').value,
        sertifikasi: 'BengkelFlow Onboarding Certified',
        gajiPokok: Number(document.getElementById('nePokok').value) || 5000000,
        tunjangan: Number(document.getElementById('neTunj').value) || 1000000,
        komisiPct: Number(document.getElementById('neKom').value) || 0,
        npwp: '81.201.440.2-602.000',
        ptkp: 'TK/0',
        bank: 'BCA 088000' + (1000 + data.employees.length),
        mekanikRef: null
      });
      data.attendance.push({ empId: id, hadir: 22, telat: 0, izin: 0, cuti: 0, lemburJam: 0, shift: 'Shift A 08-17' });
      data.payrollRuns = computePayrollForPeriod(data, data.company.periodeAktif);
      saveEMS(data);
      closeModal();
      notify(`${nama} ditambahkan & masuk payroll!`);
      render('hrd');
    });
  }

  function openOvertimeModal(ems) {
    openModal(`
      <h3>⏱️ Input Lembur & Koreksi Absensi</h3>
      <div class="field"><label>Karyawan</label><select id="otEmp">${ems.employees.map(e => `<option value="${esc(e.id)}">${esc(e.nama)} — ${esc(e.jabatan)}</option>`).join('')}</select></div>
      <div class="field-row">
        <div class="field"><label>Tambah Jam Lembur</label><input type="number" id="otJam" min="1" value="3"></div>
        <div class="field"><label>Tambah Hari Hadir / Izin</label><select id="otJenis"><option value="lembur">Tambah Lembur Saja</option><option value="cuti">Tambah 1 Hari Cuti</option></select></div>
      </div>
      <div class="modal-actions"><button type="button" class="btn outline" id="otCancel">Batal</button><button type="button" class="btn green" id="otSave">Simpan</button></div>
    `);
    document.getElementById('otCancel').addEventListener('click', closeModal);
    document.getElementById('otSave').addEventListener('click', () => {
      const data = loadEMS();
      const empId = document.getElementById('otEmp').value;
      const att = data.attendance.find(a => a.empId === empId);
      if (att) {
        att.lemburJam += Number(document.getElementById('otJam').value) || 0;
        if (document.getElementById('otJenis').value === 'cuti') att.cuti += 1;
      }
      data.payrollRuns = computePayrollForPeriod(data, data.company.periodeAktif);
      saveEMS(data);
      closeModal();
      notify('Absensi & uang lembur diperbarui di Payroll!');
      render('hrd');
    });
  }

  // ==================== 4. ACCOUNTING MODULE ====================
  function computeFinancials(ems) {
    const revJasa = getCoa(ems, '4-1101').saldo;
    const revPart = getCoa(ems, '4-1102').saldo;
    const totalRev = revJasa + revPart;
    const hpp = getCoa(ems, '5-1101').saldo;
    const grossProfit = totalRev - hpp;
    const expGaji = getCoa(ems, '6-1101').saldo;
    const expOps = getCoa(ems, '6-1201').saldo;
    const expDepr = getCoa(ems, '6-1301').saldo;
    const totalExp = expGaji + expOps + expDepr;
    const netProfit = grossProfit - totalExp;

    const cashTotal = getCoa(ems, '1-1101').saldo + getCoa(ems, '1-1102').saldo + getCoa(ems, '1-1103').saldo;
    const ar = getCoa(ems, '1-1201').saldo;
    const inv = getCoa(ems, '1-1301').saldo;
    const asetTetap = getCoa(ems, '1-2101').saldo - getCoa(ems, '1-2109').saldo;
    const totalAset = cashTotal + ar + inv + asetTetap;

    const ap = getCoa(ems, '2-1101').saldo;
    const ppn = getCoa(ems, '2-1201').saldo;
    const pphBpjs = getCoa(ems, '2-1202').saldo;
    const totalLiab = ap + ppn + pphBpjs;

    const modal = getCoa(ems, '3-1101').saldo;
    const labaDitahan = getCoa(ems, '3-1201').saldo;
    const totalEkuitas = modal + labaDitahan + netProfit;

    return { revJasa, revPart, totalRev, hpp, grossProfit, expGaji, expOps, expDepr, totalExp, netProfit, cashTotal, ar, inv, asetTetap, totalAset, ap, ppn, pphBpjs, totalLiab, modal, labaDitahan, totalEkuitas };
  }

  function renderAccounting(ems) {
    const el = document.getElementById('page-accounting');
    if (!el) return;
    const tab = subTabState.accounting;
    const f = computeFinancials(ems);

    let html = `
      <div class="kpi-grid">
        <div class="kpi k-sky"><div class="kpi-ico">🏦</div><div class="kpi-label">Saldo Kas & Bank</div><div class="kpi-value" style="font-size:1.35rem">${formatIDR(f.cashTotal)}</div><div class="kpi-sub">Kas Kecil + BCA + Mandiri</div></div>
        <div class="kpi k-green"><div class="kpi-ico">📈</div><div class="kpi-label">Laba Bersih (P&L MTD)</div><div class="kpi-value" style="font-size:1.35rem">${formatIDR(f.netProfit)}</div><div class="kpi-sub">Margin ${f.totalRev ? Math.round(f.netProfit / f.totalRev * 100) : 0}% dari omzet</div></div>
        <div class="kpi k-amber"><div class="kpi-ico">📥</div><div class="kpi-label">Piutang Usaha (AR)</div><div class="kpi-value" style="font-size:1.35rem">${formatIDR(f.ar)}</div><div class="kpi-sub">${ems.invoicesAR.filter(a => a.status !== 'Lunas').length} tagihan belum lunas</div></div>
        <div class="kpi k-red"><div class="kpi-ico">📤</div><div class="kpi-label">Hutang Supplier (AP)</div><div class="kpi-value" style="font-size:1.35rem">${formatIDR(f.ap)}</div><div class="kpi-sub">${ems.billsAP.filter(b => b.status !== 'Lunas').length} tagihan supplier</div></div>
      </div>
      ${renderSubTabs('accounting', [
        { id: 'summary', icon: '🏦', label: 'Kas, Bank & Ringkasan' },
        { id: 'journal', icon: '📒', label: 'Jurnal Umum & Buku Besar' },
        { id: 'arap', icon: '💳', label: 'Piutang (AR) & Hutang (AP)' },
        { id: 'statements', icon: '📊', label: 'Laba Rugi & Neraca (PSAK)' }
      ])}
    `;

    if (tab === 'summary') {
      html += `
        <div class="split-2">
          <div class="panel">
            <div class="panel-head"><div class="panel-title">🏦 Posisi Rekening Kas & Bank</div></div>
            <div class="fin-box">
              <div class="fin-row"><span>1-1101 · Kas Kecil Workshop</span><b>${formatIDR(getCoa(ems, '1-1101').saldo)}</b></div>
              <div class="fin-row"><span>1-1102 · Bank BCA Operasional</span><b>${formatIDR(getCoa(ems, '1-1102').saldo)}</b></div>
              <div class="fin-row"><span>1-1103 · Bank Mandiri Fleet Escrow</span><b>${formatIDR(getCoa(ems, '1-1103').saldo)}</b></div>
              <div class="fin-row total"><span>Total Likuiditas Kas & Bank</span><span>${formatIDR(f.cashTotal)}</span></div>
            </div>
          </div>
          <div class="panel">
            <div class="panel-head"><div class="panel-title">🧾 Posisi Pajak & Kewajiban Jangka Pendek</div></div>
            <div class="fin-box">
              <div class="fin-row"><span>2-1101 · Hutang Usaha Supplier (AP)</span><b>${formatIDR(f.ap)}</b></div>
              <div class="fin-row"><span>2-1201 · PPN Keluaran (11%)</span><b>${formatIDR(f.ppn)}</b></div>
              <div class="fin-row"><span>2-1202 · Hutang PPh 21 & BPJS</span><b>${formatIDR(f.pphBpjs)}</b></div>
              <div class="fin-row total"><span>Total Kewajiban Lancar</span><span>${formatIDR(f.totalLiab)}</span></div>
            </div>
          </div>
        </div>
      `;
    } else if (tab === 'journal') {
      const filtered = ledgerAccountFilter === 'all' ? ems.journals : ems.journals.filter(j => j.debitKode === ledgerAccountFilter || j.kreditKode === ledgerAccountFilter);
      html += `
        <div class="panel">
          <div class="panel-head">
            <div><div class="panel-title">📒 Jurnal Umum (Double-Entry) & Buku Besar per Akun</div><div class="panel-note">Setiap mutasi WO, GRN, Payroll, AR/AP otomatis tercatat double-entry</div></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <select id="ledgerAccFilter">
                <option value="all">Semua Akun COA (Jurnal Umum)</option>
                ${ems.coa.map(c => `<option value="${esc(c.kode)}" ${ledgerAccountFilter === c.kode ? 'selected' : ''}>${esc(c.kode)} — ${esc(c.nama)} (${formatIDR(c.saldo)})</option>`).join('')}
              </select>
              <button type="button" class="btn green sm" id="btnNewJournal">➕ Input Jurnal Manual</button>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data">
              <thead><tr><th>Tanggal / ID</th><th>No. Bukti & Keterangan</th><th>Akun Debit</th><th>Akun Kredit</th><th>Nominal</th></tr></thead>
              <tbody>
                ${filtered.map(j => {
                  const d = getCoa(ems, j.debitKode);
                  const k = getCoa(ems, j.kreditKode);
                  return `<tr class="tr-hover">
                    <td><div class="td-strong">${esc(j.tanggal)}</div><div class="td-sub">${esc(j.id)}</div></td>
                    <td><div class="td-strong">${esc(j.bukti)}</div><div class="td-sub">${esc(j.ket)}</div></td>
                    <td><span class="pill pill-green">D: ${esc(d.kode)}</span><div class="td-sub">${esc(d.nama)}</div></td>
                    <td><span class="pill pill-amber">K: ${esc(k.kode)}</span><div class="td-sub">${esc(k.nama)}</div></td>
                    <td class="td-strong">${formatIDR(j.nominal)}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (tab === 'arap') {
      html += `
        <div class="panel">
          <div class="panel-head"><div class="panel-title">📥 Piutang Usaha — Accounts Receivable (AR)</div><div class="panel-note">Klik "Terima Pelunasan" untuk mencatat kas masuk Bank BCA & menutup saldo piutang</div></div>
          <div class="table-wrap">
            <table class="data">
              <thead><tr><th>Invoice / WO</th><th>Pelanggan</th><th>Jatuh Tempo</th><th>Total (Inc. PPN)</th><th>Sisa Tagihan</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                ${ems.invoicesAR.map(a => {
                  const c = getCustomer(ems, a.customerId);
                  const sisa = Math.max(0, a.total - a.terbayar);
                  return `<tr class="tr-hover">
                    <td><div class="td-strong">${esc(a.id)}</div><div class="td-sub">Ref: ${esc(a.woId)} (${esc(a.tanggal)})</div></td>
                    <td>${esc(c.nama)}</td>
                    <td>${esc(a.jatuhTempo)}</td>
                    <td>${formatIDR(a.total)}</td>
                    <td class="td-strong" style="color:${sisa > 0 ? '#fbbf24' : '#34d399'}">${formatIDR(sisa)}</td>
                    <td>${stagePill(a.status)}</td>
                    <td>${sisa > 0 ? `<button type="button" class="btn sm green" data-payar="${esc(a.id)}">💵 Terima Pelunasan</button>` : '<span class="td-sub">Lunas ✓</span>'}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head"><div class="panel-title">📤 Hutang Supplier — Accounts Payable (AP)</div></div>
          <div class="table-wrap">
            <table class="data">
              <thead><tr><th>Tagihan / PO</th><th>Supplier</th><th>Jatuh Tempo</th><th>Total Tagihan</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                ${ems.billsAP.map(b => {
                  const s = getSupplier(ems, b.supplierId);
                  const sisa = Math.max(0, b.total - b.terbayar);
                  return `<tr class="tr-hover">
                    <td><div class="td-strong">${esc(b.id)}</div><div class="td-sub">PO: ${esc(b.poId)}</div></td>
                    <td>${esc(s.nama)}</td>
                    <td>${esc(b.jatuhTempo)}</td>
                    <td class="td-strong">${formatIDR(b.total)}</td>
                    <td>${stagePill(b.status)}</td>
                    <td>${sisa > 0 ? `<button type="button" class="btn sm amber" data-payap="${esc(b.id)}">🏦 Bayar Supplier</button>` : '<span class="td-sub">Terbayar ✓</span>'}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else {
      html += `
        <div class="split-2">
          <div class="panel">
            <div class="panel-head"><div class="panel-title">📊 Laporan Laba Rugi (Income Statement)</div><button type="button" class="btn sm outline" onclick="window.print()">🖨️ Print</button></div>
            <div class="fin-box">
              <div class="fin-row subhead"><span>PENDAPATAN USAHA</span><span>MTD (RP)</span></div>
              <div class="fin-row"><span>4-1101 · Jasa Servis & UDS Coding</span><b>${formatIDR(f.revJasa)}</b></div>
              <div class="fin-row"><span>4-1102 · Penjualan Sparepart & Oli</span><b>${formatIDR(f.revPart)}</b></div>
              <div class="fin-row"><span><b>Total Pendapatan</b></span><b>${formatIDR(f.totalRev)}</b></div>
              <div class="fin-row subhead"><span>HARGA POKOK PENJUALAN (HPP)</span><span></span></div>
              <div class="fin-row"><span>5-1101 · HPP Sparepart & Material</span><b style="color:#f87171">(${formatIDR(f.hpp)})</b></div>
              <div class="fin-row total"><span>Laba Kotor (Gross Profit)</span><span>${formatIDR(f.grossProfit)}</span></div>
              <div class="fin-row subhead"><span>BEBAN OPERASIONAL</span><span></span></div>
              <div class="fin-row"><span>6-1101 · Beban Gaji, Lembur & Komisi</span><span>(${formatIDR(f.expGaji)})</span></div>
              <div class="fin-row"><span>6-1201 · Beban Sewa, Listrik & Cloud</span><span>(${formatIDR(f.expOps)})</span></div>
              <div class="fin-row"><span>6-1301 · Beban Penyusutan & Lisensi</span><span>(${formatIDR(f.expDepr)})</span></div>
              <div class="fin-row total" style="color:#34d399;font-size:1rem"><span>LABA BERSIH OPERASIONAL</span><span>${formatIDR(f.netProfit)}</span></div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-head"><div class="panel-title">⚖️ Neraca Keuangan (Balance Sheet)</div><span class="pill pill-green">PSAK Akrual</span></div>
            <div class="fin-box">
              <div class="fin-row subhead"><span>AKTIVA (ASET)</span><span>SALDO</span></div>
              <div class="fin-row"><span>Kas & Bank (1-1101..1103)</span><b>${formatIDR(f.cashTotal)}</b></div>
              <div class="fin-row"><span>Piutang Usaha (1-1201)</span><b>${formatIDR(f.ar)}</b></div>
              <div class="fin-row"><span>Persediaan Sparepart (1-1301)</span><b>${formatIDR(f.inv)}</b></div>
              <div class="fin-row"><span>Aset Tetap Bersih (Peralatan − Akum. Penyusutan)</span><b>${formatIDR(f.asetTetap)}</b></div>
              <div class="fin-row total"><span>TOTAL AKTIVA</span><span>${formatIDR(f.totalAset)}</span></div>
              <div class="fin-row subhead"><span>KEWAJIBAN & EKUITAS</span><span>SALDO</span></div>
              <div class="fin-row"><span>Hutang Usaha Supplier (2-1101)</span><b>${formatIDR(f.ap)}</b></div>
              <div class="fin-row"><span>Hutang Pajak PPN, PPh 21 & BPJS</span><b>${formatIDR(f.ppn + f.pphBpjs)}</b></div>
              <div class="fin-row"><span>Modal Disetor & Laba Ditahan</span><b>${formatIDR(f.modal + f.labaDitahan)}</b></div>
              <div class="fin-row"><span>Laba Tahun Berjalan (Current Earnings)</span><b style="color:#34d399">${formatIDR(f.netProfit)}</b></div>
              <div class="fin-row total"><span>TOTAL KEWAJIBAN & EKUITAS</span><span>${formatIDR(f.totalLiab + f.totalEkuitas)}</span></div>
            </div>
          </div>
        </div>
      `;
    }

    el.innerHTML = html;
    bindSubTabs(el, 'accounting');

    const lf = document.getElementById('ledgerAccFilter');
    if (lf) lf.addEventListener('change', () => { ledgerAccountFilter = lf.value; render('accounting'); });
    const btnNJ = document.getElementById('btnNewJournal');
    if (btnNJ) btnNJ.addEventListener('click', () => openNewJournalModal(ems));

    el.querySelectorAll('[data-payar]').forEach(b => b.addEventListener('click', () => {
      const data = loadEMS();
      const inv = data.invoicesAR.find(a => a.id === b.dataset.payar);
      if (!inv) return;
      const sisa = inv.total - inv.terbayar;
      if (sisa <= 0) return;
      inv.terbayar = inv.total;
      inv.status = 'Lunas';
      const cus = data.customers.find(c => c.id === inv.customerId);
      if (cus) cus.piutang = Math.max(0, cus.piutang - sisa);
      postJournal(data, { bukti: 'PAY-' + inv.id, ket: `Pelunasan Piutang ${inv.id} (${cus ? cus.nama : ''})`, debitKode: '1-1102', kreditKode: '1-1201', nominal: sisa, ref: inv.id });
      saveEMS(data);
      notify(`Pelunasan ${inv.id} (${formatIDR(sisa)}) diterima & dijurnal!`);
      render('accounting');
    }));

    el.querySelectorAll('[data-payap]').forEach(b => b.addEventListener('click', () => {
      const data = loadEMS();
      const bill = data.billsAP.find(x => x.id === b.dataset.payap);
      if (!bill) return;
      const sisa = bill.total - bill.terbayar;
      if (sisa <= 0) return;
      bill.terbayar = bill.total;
      bill.status = 'Lunas';
      postJournal(data, { bukti: 'TR-' + bill.id, ket: `Pembayaran Hutang ${bill.id} (${getSupplier(data, bill.supplierId).nama})`, debitKode: '2-1101', kreditKode: '1-1102', nominal: sisa, ref: bill.poId });
      saveEMS(data);
      notify(`Pembayaran AP ${bill.id} (${formatIDR(sisa)}) selesai!`);
      render('accounting');
    }));
  }

  function openNewJournalModal(ems) {
    openModal(`
      <h3>📒 Input Jurnal Umum (Double-Entry)</h3>
      <div class="sub">Saldo COA otomatis berubah sesuai saldo normal akun (Debit / Kredit).</div>
      <div class="field-row">
        <div class="field"><label>Tanggal</label><input type="date" id="jnTgl" value="${new Date().toISOString().slice(0, 10)}"></div>
        <div class="field"><label>No. Bukti</label><input id="jnBukti" value="JRN-MANUAL-${Date.now().toString().slice(-4)}"></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Akun Debit</label><select id="jnD">${ems.coa.map(c => `<option value="${esc(c.kode)}">${esc(c.kode)} — ${esc(c.nama)}</option>`).join('')}</select></div>
        <div class="field"><label>Akun Kredit</label><select id="jnK">${ems.coa.map((c, idx) => `<option value="${esc(c.kode)}" ${idx === 1 ? 'selected' : ''}>${esc(c.kode)} — ${esc(c.nama)}</option>`).join('')}</select></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Nominal (Rp)</label><input type="number" id="jnNom" min="1000" value="500000"></div>
        <div class="field"><label>Keterangan Transaksi</label><input id="jnKet" placeholder="Contoh: Biaya operasional workshop"></div>
      </div>
      <div class="modal-actions"><button type="button" class="btn outline" id="jnCancel">Batal</button><button type="button" class="btn green" id="jnSave">💾 Posting Jurnal</button></div>
    `);
    document.getElementById('jnCancel').addEventListener('click', closeModal);
    document.getElementById('jnSave').addEventListener('click', () => {
      const d = document.getElementById('jnD').value;
      const k = document.getElementById('jnK').value;
      const nom = Number(document.getElementById('jnNom').value);
      if (d === k) { notify('Akun Debit dan Kredit tidak boleh sama'); return; }
      if (!nom || nom <= 0) { notify('Nominal harus > 0'); return; }
      const data = loadEMS();
      postJournal(data, {
        tanggal: document.getElementById('jnTgl').value,
        bukti: document.getElementById('jnBukti').value,
        ket: document.getElementById('jnKet').value || 'Jurnal penyesuaian manual',
        debitKode: d,
        kreditKode: k,
        nominal: nom,
        ref: 'MANUAL'
      });
      saveEMS(data);
      closeModal();
      notify('Jurnal berhasil diposting ke Buku Besar!');
      render('accounting');
    });
  }

  // ==================== 5. INVENTORY MODULE ====================
  function renderInventory(ems) {
    const el = document.getElementById('page-inventory');
    if (!el) return;
    const tab = subTabState.inventory;
    const totalVal = ems.inventory.reduce((s, i) => s + i.stok * i.hpp, 0);
    const totalQty = ems.inventory.reduce((s, i) => s + i.stok, 0);
    const lowItems = ems.inventory.filter(i => i.stok <= i.minStok);

    let html = `
      <div class="kpi-grid">
        <div class="kpi k-sky"><div class="kpi-ico">📦</div><div class="kpi-label">Total SKU Aktif</div><div class="kpi-value">${ems.inventory.length}</div><div class="kpi-sub">${totalQty} unit fisik di ${ems.warehouses.length} gudang</div></div>
        <div class="kpi k-green"><div class="kpi-ico">💰</div><div class="kpi-label">Valuasi Persediaan (HPP)</div><div class="kpi-value" style="font-size:1.35rem">${formatIDR(totalVal)}</div><div class="kpi-sub">Nilai aset gudang real-time</div></div>
        <div class="kpi k-red"><div class="kpi-ico">⚠️</div><div class="kpi-label">Stok di Bawah ROP</div><div class="kpi-value">${lowItems.length}</div><div class="kpi-sub">Wajib reorder segera</div></div>
        <div class="kpi k-amber"><div class="kpi-ico">🔄</div><div class="kpi-label">Mutasi Stok Tercatat</div><div class="kpi-value">${ems.stockMovements.length}</div><div class="kpi-sub">Kartu stok IN / OUT / ADJ</div></div>
      </div>
      ${renderSubTabs('inventory', [
        { id: 'stock', icon: '📦', label: 'Stok Sparepart & ROP Alert' },
        { id: 'movements', icon: '🔄', label: 'Kartu Stok & Mutasi IN/OUT' },
        { id: 'opname', icon: '📋', label: 'Stock Opname Fisik' }
      ])}
    `;

    if (tab === 'stock') {
      const cats = ['all', ...new Set(ems.inventory.map(i => i.kategori))];
      const filtered = ems.inventory.filter(i => {
        const hay = `${i.kode} ${i.oem} ${i.nama} ${i.kategori}`.toLowerCase();
        return (!invSearch || hay.includes(invSearch.toLowerCase())) &&
          (invFilterCat === 'all' || i.kategori === invFilterCat) &&
          (!invFilterLow || i.stok <= i.minStok);
      });
      html += `
        <div class="panel">
          <div class="panel-head">
            <div><div class="panel-title">📦 Katalog Sparepart, Oli & Part EV/HV</div><div class="panel-note">Reorder Point (ROP) merah = klik "Buat PO" untuk langsung menerbitkan Purchase Order</div></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn amber sm" id="btnNewMut">🔄 Catat Mutasi</button>
              <button type="button" class="btn green sm" id="btnNewSku">➕ Tambah SKU</button>
            </div>
          </div>
          <div class="filters" style="margin-bottom:14px">
            <input type="search" id="invSearchInput" placeholder="Cari SKU, Part OEM, Nama..." value="${esc(invSearch)}">
            ${cats.map(c => `<span class="chip ${invFilterCat === c ? 'active' : ''}" data-invcat="${esc(c)}">${c === 'all' ? 'Semua Kategori' : esc(c)}</span>`).join('')}
            <span class="chip ${invFilterLow ? 'active' : ''}" id="chipLowStock">⚠️ Hanya Stok Menipis (${lowItems.length})</span>
          </div>
          <div class="table-wrap">
            <table class="data">
              <thead><tr><th>SKU / OEM</th><th>Nama Sparepart</th><th>Lokasi Rak</th><th>Stok / Min</th><th>HPP & Harga Jual</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                ${filtered.map(i => {
                  const isLow = i.stok <= i.minStok;
                  return `<tr class="tr-hover">
                    <td><div class="td-strong">${esc(i.kode)}</div><div class="td-sub">OEM: ${esc(i.oem)}</div></td>
                    <td><div class="td-strong">${esc(i.nama)}</div><div class="td-sub">${esc(i.kategori)}</div></td>
                    <td><div>${esc(i.warehouseId)}</div><div class="td-sub">Rak ${esc(i.rak)}</div></td>
                    <td><div class="td-strong" style="color:${isLow ? '#f87171' : '#34d399'}">${i.stok} ${esc(i.satuan)}</div><div class="td-sub">Min ROP: ${i.minStok}</div></td>
                    <td><div>Jual: <b>${formatIDR(i.hargaJual)}</b></div><div class="td-sub">HPP: ${formatIDR(i.hpp)}</div></td>
                    <td><span class="pill ${i.stok === 0 ? 'pill-red' : isLow ? 'pill-amber' : 'pill-green'}">${i.stok === 0 ? 'Habis' : isLow ? 'Perlu Restock' : 'Aman'}</span></td>
                    <td><button type="button" class="btn sm ${isLow ? 'amber' : 'outline'}" data-quickpo="${esc(i.id)}">🛒 Buat PO</button></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (tab === 'movements') {
      html += `
        <div class="panel">
          <div class="panel-head">
            <div><div class="panel-title">🔄 Kartu Stok & Riwayat Mutasi Barang</div></div>
            <button type="button" class="btn green sm" id="btnNewMut2">➕ Catat Mutasi IN / OUT</button>
          </div>
          <div class="table-wrap">
            <table class="data">
              <thead><tr><th>Waktu</th><th>Kode & Nama SKU</th><th>Tipe</th><th>Qty</th><th>Gudang</th><th>Referensi</th><th>Keterangan</th></tr></thead>
              <tbody>
                ${ems.stockMovements.map(m => {
                  const sku = getSku(ems, m.skuId);
                  return `<tr class="tr-hover">
                    <td class="td-sub">${esc(m.tanggal)}</td>
                    <td><div class="td-strong">${esc(sku.nama)}</div><div class="td-sub">${esc(sku.kode)}</div></td>
                    <td><span class="pill ${m.tipe === 'IN' ? 'pill-green' : m.tipe === 'OUT' ? 'pill-amber' : 'pill-purple'}">${esc(m.tipe)}</span></td>
                    <td class="td-strong">${m.tipe === 'OUT' ? '-' : '+'}${m.qty}</td>
                    <td>${esc(m.gudang)}</td>
                    <td class="td-strong">${esc(m.ref)}</td>
                    <td class="td-sub">${esc(m.ket)}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else {
      html += `
        <div class="panel">
          <div class="panel-head">
            <div><div class="panel-title">📋 Stock Opname Fisik Gudang</div><div class="panel-note">Masukkan hasil hitung fisik lalu klik "Post Penyesuaian Opname" untuk sinkronisasi stok & jurnal selisih</div></div>
            <button type="button" class="btn green sm" id="btnPostOpname">✅ Post Penyesuaian Opname</button>
          </div>
          <div class="table-wrap">
            <table class="data">
              <thead><tr><th>SKU</th><th>Nama Barang</th><th>Stok Sistem</th><th>Stok Fisik (Input)</th><th>Nilai HPP/Unit</th></tr></thead>
              <tbody>
                ${ems.inventory.map(i => `<tr class="tr-hover">
                  <td class="td-strong">${esc(i.kode)}</td>
                  <td>${esc(i.nama)}</td>
                  <td><b>${i.stok}</b> ${esc(i.satuan)}</td>
                  <td><input type="number" min="0" value="${i.stok}" data-opname="${esc(i.id)}" style="width:90px;padding:6px 8px;background:var(--navy-950);border:1px solid var(--line-strong);color:var(--text);border-radius:8px"></td>
                  <td>${formatIDR(i.hpp)}</td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    el.innerHTML = html;
    bindSubTabs(el, 'inventory');

    const si = document.getElementById('invSearchInput');
    if (si) si.addEventListener('input', () => { invSearch = si.value; render('inventory'); });
    el.querySelectorAll('[data-invcat]').forEach(c => c.addEventListener('click', () => { invFilterCat = c.dataset.invcat; render('inventory'); }));
    const clow = document.getElementById('chipLowStock');
    if (clow) clow.addEventListener('click', () => { invFilterLow = !invFilterLow; render('inventory'); });
    el.querySelectorAll('[data-quickpo]').forEach(b => b.addEventListener('click', () => openNewPOModal(ems, b.dataset.quickpo)));

    const btnMut = document.getElementById('btnNewMut') || document.getElementById('btnNewMut2');
    if (btnMut) btnMut.addEventListener('click', () => openMutasiModal(ems));
    const btnSku = document.getElementById('btnNewSku');
    if (btnSku) btnSku.addEventListener('click', () => openNewSkuModal(ems));
    const btnOp = document.getElementById('btnPostOpname');
    if (btnOp) btnOp.addEventListener('click', () => {
      const data = loadEMS();
      let changed = 0;
      el.querySelectorAll('[data-opname]').forEach(inp => {
        const sku = data.inventory.find(x => x.id === inp.dataset.opname);
        const fisik = Math.max(0, parseInt(inp.value, 10) || 0);
        if (sku && fisik !== sku.stok) {
          const diff = fisik - sku.stok;
          sku.stok = fisik;
          changed++;
          data.stockMovements.unshift({
            id: 'MOV-' + Date.now().toString().slice(-5),
            tanggal: new Date().toISOString().slice(0, 16).replace('T', ' '),
            skuId: sku.id, tipe: 'ADJ', qty: Math.abs(diff), ref: 'OPNAME-12', gudang: sku.warehouseId,
            ket: `Penyesuaian Stock Opname (${diff > 0 ? '+' : ''}${diff})`
          });
        }
      });
      saveEMS(data);
      notify(changed > 0 ? `Stock Opname diposting: ${changed} SKU disesuaikan` : 'Tidak ada selisih stok fisik');
      render('inventory');
    });
  }

  function openMutasiModal(ems) {
    openModal(`
      <h3>🔄 Catat Mutasi Barang (IN / OUT)</h3>
      <div class="field-row">
        <div class="field"><label>Sparepart SKU</label><select id="mutSku">${ems.inventory.map(i => `<option value="${esc(i.id)}">${esc(i.kode)} — ${esc(i.nama)} (Stok: ${i.stok})</option>`).join('')}</select></div>
        <div class="field"><label>Jenis Mutasi</label><select id="mutTipe"><option value="OUT">OUT — Pengeluaran ke WO / Pemakaian</option><option value="IN">IN — Penerimaan Barang</option></select></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Quantity</label><input type="number" id="mutQty" min="1" value="1"></div>
        <div class="field"><label>Referensi WO / Dokumen</label><input id="mutRef" value="WO-2026-0842"></div>
      </div>
      <div class="field"><label>Keterangan</label><input id="mutKet" value="Pemakaian workshop harian"></div>
      <div class="modal-actions"><button type="button" class="btn outline" id="mutCancel">Batal</button><button type="button" class="btn green" id="mutSave">Simpan Mutasi</button></div>
    `);
    document.getElementById('mutCancel').addEventListener('click', closeModal);
    document.getElementById('mutSave').addEventListener('click', () => {
      const data = loadEMS();
      const sku = data.inventory.find(x => x.id === document.getElementById('mutSku').value);
      const tipe = document.getElementById('mutTipe').value;
      const qty = Math.max(1, parseInt(document.getElementById('mutQty').value, 10) || 1);
      if (!sku) return;
      if (tipe === 'OUT' && sku.stok < qty) { notify(`Stok ${sku.kode} tidak mencukupi (sisa ${sku.stok})`); return; }
      sku.stok += (tipe === 'IN' ? qty : -qty);
      const ref = document.getElementById('mutRef').value || 'MANUAL';
      data.stockMovements.unshift({
        id: 'MOV-' + Date.now().toString().slice(-5),
        tanggal: new Date().toISOString().slice(0, 16).replace('T', ' '),
        skuId: sku.id, tipe, qty, ref, gudang: sku.warehouseId,
        ket: document.getElementById('mutKet').value || '-'
      });
      if (tipe === 'OUT') {
        postJournal(data, { bukti: ref, ket: `HPP Keluar ${sku.kode} × ${qty}`, debitKode: '5-1101', kreditKode: '1-1301', nominal: sku.hpp * qty, ref });
      }
      saveEMS(data);
      closeModal();
      notify(`Mutasi ${tipe} ${qty} × ${sku.kode} berhasil!`);
      render('inventory');
    });
  }

  function openNewSkuModal(ems) {
    openModal(`
      <h3>➕ Tambah SKU Sparepart Baru</h3>
      <div class="field-row">
        <div class="field"><label>Kode SKU Internal</label><input id="nsKode" placeholder="ELC-SNS-CKP"></div>
        <div class="field"><label>Part Number OEM</label><input id="nsOem" placeholder="90919-05060"></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Nama Sparepart</label><input id="nsNama" placeholder="Sensor CKP Crankshaft Toyota"></div>
        <div class="field"><label>Kategori</label><select id="nsKat"><option>Kelistrikan</option><option>Diesel & Fuel</option><option>EV / HV Part</option><option>Oli & Fluida</option><option>Chassis & Rem</option><option>Lampu & BCM</option></select></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Stok Awal</label><input type="number" id="nsStok" value="5"></div>
        <div class="field"><label>Min Stok (ROP)</label><input type="number" id="nsMin" value="3"></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Harga Beli HPP (Rp)</label><input type="number" id="nsHpp" value="350000"></div>
        <div class="field"><label>Harga Jual (Rp)</label><input type="number" id="nsJual" value="520000"></div>
      </div>
      <div class="modal-actions"><button type="button" class="btn outline" id="nsCancel">Batal</button><button type="button" class="btn green" id="nsSave">Simpan SKU</button></div>
    `);
    document.getElementById('nsCancel').addEventListener('click', closeModal);
    document.getElementById('nsSave').addEventListener('click', () => {
      const nama = document.getElementById('nsNama').value.trim();
      if (!nama) { notify('Nama SKU wajib diisi'); return; }
      const data = loadEMS();
      data.inventory.unshift({
        id: 'SKU-' + String(data.inventory.length + 1).padStart(3, '0'),
        kode: document.getElementById('nsKode').value || 'SKU-NEW',
        oem: document.getElementById('nsOem').value || '-',
        nama,
        kategori: document.getElementById('nsKat').value,
        warehouseId: 'WH-01',
        rak: 'A2-01',
        stok: Number(document.getElementById('nsStok').value) || 0,
        minStok: Number(document.getElementById('nsMin').value) || 2,
        satuan: 'Pcs',
        hpp: Number(document.getElementById('nsHpp').value) || 100000,
        hargaJual: Number(document.getElementById('nsJual').value) || 150000,
        supplierId: 'SUP-01'
      });
      saveEMS(data);
      closeModal();
      notify(`SKU ${nama} ditambahkan ke gudang!`);
      render('inventory');
    });
  }

  // ==================== 6. MASTER DATA MODULE ====================
  function renderMaster(ems) {
    const el = document.getElementById('page-master');
    if (!el) return;
    const tab = subTabState.master;

    let html = `
      <div class="kpi-grid">
        <div class="kpi k-sky"><div class="kpi-ico">🛠️</div><div class="kpi-label">Master Jasa Flat-Rate</div><div class="kpi-value">${ems.servicesMaster.length}</div><div class="kpi-sub">Standar tarif & estimasi jam</div></div>
        <div class="kpi k-amber"><div class="kpi-ico">🏭</div><div class="kpi-label">Master Supplier</div><div class="kpi-value">${ems.suppliers.length}</div><div class="kpi-sub">Principal OEM & Lubricants</div></div>
        <div class="kpi k-green"><div class="kpi-ico">🏗️</div><div class="kpi-label">Gudang & Service Bay</div><div class="kpi-value">${ems.warehouses.length} / ${ems.bays.length}</div><div class="kpi-sub">Tersebar di ${ems.branches.length} cabang</div></div>
        <div class="kpi k-purple"><div class="kpi-ico">🧾</div><div class="kpi-label">Akun COA & Pajak</div><div class="kpi-value">${ems.coa.length}</div><div class="kpi-sub">PPN ${ems.company.ppnRate}% · PPh23 ${ems.company.pph23Rate}%</div></div>
      </div>
      ${renderSubTabs('master', [
        { id: 'services', icon: '🛠️', label: 'Master Jasa & Flat-Rate' },
        { id: 'suppliers', icon: '🏭', label: 'Master Supplier' },
        { id: 'facilities', icon: '🏗️', label: 'Gudang, Bay & Cabang' },
        { id: 'coa', icon: '🧾', label: 'Chart of Accounts & Pajak' }
      ])}
    `;

    if (tab === 'services') {
      html += `
        <div class="panel">
          <div class="panel-head">
            <div><div class="panel-title">🛠️ Master Katalog Jasa & Standar Flat-Rate</div></div>
            <button type="button" class="btn green sm" id="btnNewSvc">➕ Tambah Jasa</button>
          </div>
          <div class="table-wrap"><table class="data"><thead><tr><th>Kode</th><th>Nama Pekerjaan</th><th>Kategori</th><th>Std Jam</th><th>Tarif/Jam</th><th>Harga Paket</th></tr></thead><tbody>
            ${ems.servicesMaster.map(s => `<tr class="tr-hover">
              <td class="td-strong">${esc(s.kode)}</td><td>${esc(s.nama)}</td><td><span class="pill pill-sky">${esc(s.kategori)}</span></td>
              <td>${s.jam} jam</td><td>${formatIDR(s.tarifPerJam)}</td><td class="td-strong" style="color:#fbbf24">${formatIDR(s.hargaPaket)}</td>
            </tr>`).join('')}
          </tbody></table></div>
        </div>
      `;
    } else if (tab === 'suppliers') {
      html += `
        <div class="panel">
          <div class="panel-head">
            <div><div class="panel-title">🏭 Master Data Supplier & Principal Sparepart</div></div>
            <button type="button" class="btn green sm" id="btnNewSup">➕ Tambah Supplier</button>
          </div>
          <div class="table-wrap"><table class="data"><thead><tr><th>Kode / Nama Supplier</th><th>Kategori</th><th>Termin</th><th>NPWP</th><th>PIC & Kontak</th><th>Rating</th></tr></thead><tbody>
            ${ems.suppliers.map(s => `<tr class="tr-hover">
              <td><div class="td-strong">${esc(s.nama)}</div><div class="td-sub">${esc(s.kode)} · ${esc(s.kota)}</div></td>
              <td>${esc(s.kategori)}</td><td><span class="pill pill-amber">${esc(s.termin)}</span></td>
              <td class="td-sub">${esc(s.npwp)}</td><td class="td-sub">${esc(s.pic)}</td><td class="td-strong">⭐ ${s.rating}</td>
            </tr>`).join('')}
          </tbody></table></div>
        </div>
      `;
    } else if (tab === 'facilities') {
      html += `
        <div class="split-2">
          <div class="panel">
            <div class="panel-head"><div class="panel-title">📦 Master Gudang & Rak</div></div>
            <div class="table-wrap"><table class="data"><thead><tr><th>Kode</th><th>Nama Gudang</th><th>Rak</th><th>PIC</th></tr></thead><tbody>
              ${ems.warehouses.map(w => `<tr><td class="td-strong">${esc(w.kode)}</td><td>${esc(w.nama)}</td><td class="td-sub">${esc(w.rak)}</td><td>${esc(w.penanggungJawab)}</td></tr>`).join('')}
            </tbody></table></div>
          </div>
          <div class="panel">
            <div class="panel-head"><div class="panel-title">🏢 Master Cabang Bengkel</div></div>
            <div class="table-wrap"><table class="data"><thead><tr><th>Kode</th><th>Nama Cabang</th><th>Kepala</th><th>Target</th></tr></thead><tbody>
              ${ems.branches.map(b => `<tr><td class="td-strong">${esc(b.kode)}</td><td>${esc(b.nama)}</td><td>${esc(b.kepala)}</td><td>${formatIDR(b.targetBulanan)}</td></tr>`).join('')}
            </tbody></table></div>
          </div>
        </div>
      `;
    } else {
      html += `
        <div class="split-2">
          <div class="panel">
            <div class="panel-head"><div class="panel-title">🧾 Chart of Accounts (COA — PSAK)</div></div>
            <div class="table-wrap"><table class="data"><thead><tr><th>Kode</th><th>Nama Akun</th><th>Tipe</th><th>Normal</th><th>Saldo</th></tr></thead><tbody>
              ${ems.coa.map(c => `<tr><td class="td-strong">${esc(c.kode)}</td><td>${esc(c.nama)}</td><td class="td-sub">${esc(c.tipe)}</td><td>${esc(c.normal)}</td><td class="td-strong">${formatIDR(c.saldo)}</td></tr>`).join('')}
            </tbody></table></div>
          </div>
          <div class="panel">
            <div class="panel-head"><div class="panel-title">⚙️ Parameter Perusahaan & Pajak</div></div>
            <div class="field"><label>Nama Entitas</label><input id="cfgNama" value="${esc(ems.company.nama)}"></div>
            <div class="field"><label>NPWP Perusahaan</label><input id="cfgNpwp" value="${esc(ems.company.npwp)}"></div>
            <div class="field-row">
              <div class="field"><label>Tarif PPN (%)</label><input type="number" id="cfgPpn" value="${ems.company.ppnRate}"></div>
              <div class="field"><label>Tarif PPh 23 Jasa (%)</label><input type="number" id="cfgPph23" value="${ems.company.pph23Rate}"></div>
            </div>
            <div class="field-row">
              <div class="field"><label>Komisi Mekanik Default (%)</label><input type="number" id="cfgKom" value="${ems.company.komisiDefaultPct}"></div>
              <div class="field"><label>Periode Aktif</label><input id="cfgPer" value="${esc(ems.company.periodeAktif)}"></div>
            </div>
            <button type="button" class="btn green" id="btnSaveTaxCfg">💾 Simpan Konfigurasi Master</button>
          </div>
        </div>
      `;
    }

    el.innerHTML = html;
    bindSubTabs(el, 'master');

    const btnSvc = document.getElementById('btnNewSvc');
    if (btnSvc) btnSvc.addEventListener('click', () => {
      openModal(`
        <h3>➕ Tambah Master Jasa Flat-Rate</h3>
        <div class="field-row"><div class="field"><label>Kode Jasa</label><input id="msKode" value="JSA-011"></div><div class="field"><label>Kategori</label><input id="msKat" value="Diagnostik"></div></div>
        <div class="field"><label>Nama Pekerjaan</label><input id="msNama" placeholder="Reset & Kalibrasi Kamera ADAS"></div>
        <div class="field-row"><div class="field"><label>Std Jam</label><input type="number" step="0.5" id="msJam" value="1.5"></div><div class="field"><label>Harga Paket (Rp)</label><input type="number" id="msHarga" value="650000"></div></div>
        <div class="modal-actions"><button type="button" class="btn outline" id="msCancel">Batal</button><button type="button" class="btn green" id="msSave">Simpan</button></div>
      `);
      document.getElementById('msCancel').addEventListener('click', closeModal);
      document.getElementById('msSave').addEventListener('click', () => {
        const data = loadEMS();
        const jam = Number(document.getElementById('msJam').value) || 1;
        const harga = Number(document.getElementById('msHarga').value) || 300000;
        data.servicesMaster.push({
          id: 'SVC-' + (data.servicesMaster.length + 1),
          kode: document.getElementById('msKode').value,
          nama: document.getElementById('msNama').value || 'Jasa Baru',
          kategori: document.getElementById('msKat').value || 'Umum',
          jam,
          tarifPerJam: Math.round(harga / jam),
          hargaPaket: harga
        });
        saveEMS(data); closeModal(); notify('Master jasa ditambahkan'); render('master');
      });
    });

    const btnSup = document.getElementById('btnNewSup');
    if (btnSup) btnSup.addEventListener('click', () => {
      openModal(`
        <h3>➕ Tambah Master Supplier</h3>
        <div class="field-row"><div class="field"><label>Kode</label><input id="spKode" value="SUP-NEW"></div><div class="field"><label>Nama PT Supplier</label><input id="spNama" placeholder="PT Mitrabintang Auto Parts"></div></div>
        <div class="field-row"><div class="field"><label>Kategori</label><input id="spKat" value="Sparepart Umum"></div><div class="field"><label>Termin</label><select id="spTerm"><option>Net 30</option><option>Net 14</option><option>COD</option></select></div></div>
        <div class="field"><label>PIC & Kontak</label><input id="spPic" placeholder="Bapak Andi (0812-xxx)"></div>
        <div class="modal-actions"><button type="button" class="btn outline" id="spCancel">Batal</button><button type="button" class="btn green" id="spSave">Simpan</button></div>
      `);
      document.getElementById('spCancel').addEventListener('click', closeModal);
      document.getElementById('spSave').addEventListener('click', () => {
        const data = loadEMS();
        data.suppliers.push({
          id: 'SUP-' + String(data.suppliers.length + 1).padStart(2, '0'),
          kode: document.getElementById('spKode').value,
          nama: document.getElementById('spNama').value || 'Supplier Baru',
          kategori: document.getElementById('spKat').value,
          termin: document.getElementById('spTerm').value,
          npwp: '01.999.111.2-051.000',
          pic: document.getElementById('spPic').value || '-',
          kota: 'Surabaya',
          rating: 4.8
        });
        saveEMS(data); closeModal(); notify('Supplier ditambahkan'); render('master');
      });
    });

    const btnCfg = document.getElementById('btnSaveTaxCfg');
    if (btnCfg) btnCfg.addEventListener('click', () => {
      const data = loadEMS();
      data.company.nama = document.getElementById('cfgNama').value;
      data.company.npwp = document.getElementById('cfgNpwp').value;
      data.company.ppnRate = Number(document.getElementById('cfgPpn').value) || 11;
      data.company.pph23Rate = Number(document.getElementById('cfgPph23').value) || 2;
      data.company.komisiDefaultPct = Number(document.getElementById('cfgKom').value) || 12;
      data.company.periodeAktif = document.getElementById('cfgPer').value || '2026-12';
      saveEMS(data);
      notify('Konfigurasi Master & Pajak berhasil disimpan!');
      render('master');
    });
  }

  // ==================== 7. ENTERPRISE REPORTS CENTER ====================
  function exportCSV(filename, headers, rows) {
    const csvCell = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const lines = [headers.map(csvCell).join(',')].concat(rows.map(r => r.map(csvCell).join(',')));
    const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 400);
    notify(`Export CSV: ${filename}`);
  }

  function renderReports(ems) {
    const el = document.getElementById('page-reports');
    if (!el) return;
    const tab = subTabState.reports;
    const f = computeFinancials(ems);

    let title = '';
    let headers = [];
    let rows = [];
    let summaryHtml = '';

    if (tab === 'pl') {
      title = 'Laporan Laba Rugi & Posisi Neraca (Accounting PSAK)';
      headers = ['Kode Akun', 'Nama Akun', 'Klasifikasi', 'Saldo Normal', 'Saldo (Rp)'];
      rows = ems.coa.map(c => [c.kode, c.nama, c.tipe, c.normal, c.saldo]);
      summaryHtml = `<div class="kpi-grid">
        <div class="kpi k-sky"><div class="kpi-label">Pendapatan Total</div><div class="kpi-value" style="font-size:1.3rem">${formatIDR(f.totalRev)}</div></div>
        <div class="kpi k-amber"><div class="kpi-label">Laba Kotor</div><div class="kpi-value" style="font-size:1.3rem">${formatIDR(f.grossProfit)}</div></div>
        <div class="kpi k-green"><div class="kpi-label">Laba Bersih</div><div class="kpi-value" style="font-size:1.3rem">${formatIDR(f.netProfit)}</div></div>
        <div class="kpi k-purple"><div class="kpi-label">Total Aset</div><div class="kpi-value" style="font-size:1.3rem">${formatIDR(f.totalAset)}</div></div>
      </div>`;
    } else if (tab === 'sales') {
      title = 'Laporan Penjualan Jasa, Sparepart & Profitabilitas Work Order (ERP)';
      headers = ['No. WO', 'Tanggal', 'Kendaraan', 'Customer', 'Cabang', 'Jasa (Rp)', 'Sparepart (Rp)', 'Total DPP (Rp)', 'Stage'];
      rows = ems.workOrders.map(w => [w.id, w.tanggal, getVehicle(w.kendaraanId).nama, getCustomer(ems, w.customerId).nama, w.cabangId, w.biayaJasa, w.biayaPart, w.biayaJasa + w.biayaPart - (w.diskon || 0), w.stage]);
      const totJasa = ems.workOrders.reduce((s, w) => s + w.biayaJasa, 0);
      const totPart = ems.workOrders.reduce((s, w) => s + w.biayaPart, 0);
      summaryHtml = `<div class="kpi-grid">
        <div class="kpi k-sky"><div class="kpi-label">Jumlah WO</div><div class="kpi-value">${ems.workOrders.length}</div></div>
        <div class="kpi k-green"><div class="kpi-label">Total Jasa WO</div><div class="kpi-value" style="font-size:1.3rem">${formatIDR(totJasa)}</div></div>
        <div class="kpi k-amber"><div class="kpi-label">Total Part WO</div><div class="kpi-value" style="font-size:1.3rem">${formatIDR(totPart)}</div></div>
        <div class="kpi k-purple"><div class="kpi-label">Omzet Gabungan</div><div class="kpi-value" style="font-size:1.3rem">${formatIDR(totJasa + totPart)}</div></div>
      </div>`;
    } else if (tab === 'inv') {
      title = 'Laporan Valuasi Persediaan, Stok Gudang & Reorder Point (Inventory)';
      headers = ['Kode SKU', 'OEM Part', 'Nama Sparepart', 'Kategori', 'Gudang', 'Stok', 'Min ROP', 'HPP Satuan', 'Valuasi Total (Rp)', 'Status'];
      rows = ems.inventory.map(i => [i.kode, i.oem, i.nama, i.kategori, i.warehouseId, i.stok, i.minStok, i.hpp, i.stok * i.hpp, i.stok <= i.minStok ? 'ROP ALERT' : 'Aman']);
      const val = ems.inventory.reduce((s, i) => s + i.stok * i.hpp, 0);
      const low = ems.inventory.filter(i => i.stok <= i.minStok).length;
      summaryHtml = `<div class="kpi-grid">
        <div class="kpi k-sky"><div class="kpi-label">Total SKU</div><div class="kpi-value">${ems.inventory.length}</div></div>
        <div class="kpi k-green"><div class="kpi-label">Total Valuasi HPP</div><div class="kpi-value" style="font-size:1.3rem">${formatIDR(val)}</div></div>
        <div class="kpi k-red"><div class="kpi-label">SKU Perlu PO (ROP)</div><div class="kpi-value">${low}</div></div>
        <div class="kpi k-amber"><div class="kpi-label">Mutasi Tercatat</div><div class="kpi-value">${ems.stockMovements.length}</div></div>
      </div>`;
    } else if (tab === 'hrd') {
      title = 'Laporan Rekapitulasi Payroll, Lembur, Komisi Mekanik & PPh 21 (HRD)';
      const runs = ems.payrollRuns || [];
      headers = ['NIK', 'Nama Karyawan', 'Jabatan', 'Gaji Pokok', 'Tunjangan', 'Lembur', 'Komisi WO', 'Bruto', 'BPJS+PPh21', 'Take Home Pay', 'Status'];
      rows = runs.map(r => [r.nik, r.nama, r.jabatan, r.gajiPokok, r.tunjangan, r.uangLembur, r.komisi, r.bruto, r.totalPotongan, r.thp, r.status]);
      summaryHtml = `<div class="kpi-grid">
        <div class="kpi k-sky"><div class="kpi-label">Total Karyawan</div><div class="kpi-value">${runs.length}</div></div>
        <div class="kpi k-green"><div class="kpi-label">Total THP</div><div class="kpi-value" style="font-size:1.3rem">${formatIDR(runs.reduce((s, r) => s + r.thp, 0))}</div></div>
        <div class="kpi k-amber"><div class="kpi-label">Total Komisi</div><div class="kpi-value" style="font-size:1.3rem">${formatIDR(runs.reduce((s, r) => s + r.komisi, 0))}</div></div>
        <div class="kpi k-purple"><div class="kpi-label">Total PPh21 & BPJS</div><div class="kpi-value" style="font-size:1.3rem">${formatIDR(runs.reduce((s, r) => s + r.totalPotongan, 0))}</div></div>
      </div>`;
    } else if (tab === 'crm') {
      title = 'Laporan Aging Piutang (AR), Hutang (AP) & Top Fleet Customers (CRM)';
      headers = ['No. Invoice', 'Customer', 'Segmen', 'Tanggal', 'Jatuh Tempo', 'Total (Rp)', 'Terbayar (Rp)', 'Sisa AR (Rp)', 'Status'];
      rows = ems.invoicesAR.map(a => {
        const c = getCustomer(ems, a.customerId);
        return [a.id, c.nama, c.segmen, a.tanggal, a.jatuhTempo, a.total, a.terbayar, Math.max(0, a.total - a.terbayar), a.status];
      });
      const arOpen = ems.invoicesAR.reduce((s, a) => s + Math.max(0, a.total - a.terbayar), 0);
      summaryHtml = `<div class="kpi-grid">
        <div class="kpi k-amber"><div class="kpi-label">Total Piutang Open</div><div class="kpi-value" style="font-size:1.3rem">${formatIDR(arOpen)}</div></div>
        <div class="kpi k-red"><div class="kpi-label">Invoice Jatuh Tempo</div><div class="kpi-value">${ems.invoicesAR.filter(a => a.status.includes('Jatuh Tempo')).length}</div></div>
        <div class="kpi k-green"><div class="kpi-label">Total Customer LTV</div><div class="kpi-value" style="font-size:1.3rem">${formatIDR(ems.customers.reduce((s, c) => s + c.ltv, 0))}</div></div>
        <div class="kpi k-sky"><div class="kpi-label">Pipeline Deals B2B</div><div class="kpi-value" style="font-size:1.3rem">${formatIDR(ems.crmDeals.reduce((s, d) => s + d.nilai, 0))}</div></div>
      </div>`;
    } else {
      title = 'Laporan Diagnostik DTC & Performa Mekanik / Armada (Operasional)';
      const store = typeof getStore === 'function' ? getStore() : { repairs: [], vehicles: [], mechanics: [] };
      headers = ['ID Perbaikan', 'Tanggal', 'Kendaraan', 'Komponen', 'Skenario', 'DTC', 'Mekanik', 'Status'];
      rows = (store.repairs || []).map(r => [r.id, r.tanggal, getVehicle(r.kendaraanId).nama, r.komponen, r.skenario, (r.dtc || []).join(' '), getMechanic(r.mekanikId).nama, r.status]);
      summaryHtml = `<div class="kpi-grid">
        <div class="kpi k-sky"><div class="kpi-label">Armada Terdaftar</div><div class="kpi-value">${(store.vehicles || []).length}</div></div>
        <div class="kpi k-amber"><div class="kpi-label">Total Laporan DTC</div><div class="kpi-value">${(store.repairs || []).length}</div></div>
        <div class="kpi k-green"><div class="kpi-label">Laporan Selesai</div><div class="kpi-value">${(store.repairs || []).filter(r => r.status === 'selesai').length}</div></div>
        <div class="kpi k-purple"><div class="kpi-label">Bay Tersedia</div><div class="kpi-value">${ems.bays.filter(b => b.status === 'Tersedia').length}/${ems.bays.length}</div></div>
      </div>`;
    }

    el.innerHTML = `
      ${renderSubTabs('reports', [
        { id: 'pl', icon: '📊', label: 'Laba Rugi & Akun' },
        { id: 'sales', icon: '🧾', label: 'Penjualan & WO' },
        { id: 'inv', icon: '📦', label: 'Valuasi Stok' },
        { id: 'hrd', icon: '💵', label: 'Payroll & Pajak' },
        { id: 'crm', icon: '💳', label: 'AR / AP & CRM' },
        { id: 'ops', icon: '🛠️', label: 'Diagnostik & Armada' }
      ])}
      ${summaryHtml}
      <div class="panel">
        <div class="panel-head">
          <div><div class="panel-title">📑 ${esc(title)}</div><div class="panel-note">Periode ${esc(ems.company.periodeAktif)} · Entitas: ${esc(ems.company.nama)}</div></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn sm green" id="btnRptCsv">⬇️ Export CSV (Excel)</button>
            <button type="button" class="btn sm outline" id="btnRptJson">⬇️ Export JSON</button>
            <button type="button" class="btn sm amber" onclick="window.print()">🖨️ Cetak / PDF</button>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data">
            <thead><tr>${headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
            <tbody>
              ${rows.map(r => `<tr class="tr-hover">${r.map((cell, i) => {
                const isMoney = typeof cell === 'number' && cell >= 10000;
                return `<td class="${i === 0 ? 'td-strong' : ''}">${isMoney ? formatIDR(cell) : esc(cell)}</td>`;
              }).join('')}</tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    bindSubTabs(el, 'reports');
    document.getElementById('btnRptCsv').addEventListener('click', () => {
      exportCSV(`bengkelflow-laporan-${tab}-${ems.company.periodeAktif}.csv`, headers, rows);
    });
    document.getElementById('btnRptJson').addEventListener('click', () => {
      const jsonObj = rows.map(r => Object.fromEntries(headers.map((h, i) => [h, r[i]])));
      const blob = new Blob([JSON.stringify({ report: title, generatedAt: new Date().toISOString(), rows: jsonObj }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `bengkelflow-laporan-${tab}-${ems.company.periodeAktif}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 400);
      notify('Export JSON selesai');
    });
  }

  function render(pageId) {
    const ems = loadEMS();
    if (pageId === 'overview') renderOverviewSummary();
    if (pageId === 'erp') renderERP(ems);
    if (pageId === 'crm') renderCRM(ems);
    if (pageId === 'hrd') renderHRD(ems);
    if (pageId === 'accounting') renderAccounting(ems);
    if (pageId === 'inventory') renderInventory(ems);
    if (pageId === 'master') renderMaster(ems);
    if (pageId === 'reports') renderReports(ems);
  }

  return { render, reset: resetEMS, renderOverviewSummary };
})();
