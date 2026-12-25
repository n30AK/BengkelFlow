#!/usr/bin/env python3
"""
generate_report.py — Generator Laporan Pekerjaan Otomatis
=========================================================
Menghasilkan laporan perbaikan komponen dari data checklist (JSON hasil export dari 06-system-flow/component.html).

Format output: PDF · XLSX · CSV · DOCX

Cara pakai:
  python3 generate_report.py --demo                     # demo (Alternator, scenario 5)
  python3 generate_report.py --json <file-dari-app.json>  # dari export aplikasi

Data JSON yang diharapkan:
  {
    "generatedAt": "25/12/2026 14:00:00",
    "component": {"id":"alternator","name":"...","icon":"⚡","status":"BERMASALAH","isDiesel":false},
    "vehicle":   {"id":3,"name":"Hino Deutro Euro4","tipe":"Mobil Diesel - Truk Ringan"},
    "scenario":  {"id":5,"name":"Alternator Rusak","severity":"danger","diag":"...","dtc":["P0563","P0620"]},
    "checklist": [{"text":"Ganti belt","done":true,"detail":"...","catatan":"...","image":"assets/langkah-1.jpg"}],
    "findings":  [{"label":"Belt","status":"ok"}, ...],
    "live": {"value":"11.8V","status":"danger","desc":"..."},
    "note": "SIMULASI ..."
  }
"""
import argparse, csv, json, os, re, sys

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FLOW_DIR = os.path.normpath(os.path.join(BASE_DIR, '..'))
ASSETS_DIR = os.path.join(FLOW_DIR, 'assets')

# ---------- Demo data (Alternator, scenario 5) ----------
DEMO_DATA = {
    "generatedAt": "2026-12-25 14:30:00",
    "component": {"id":"alternator","name":"Alternator / Pengisian Aki","icon":"⚡","status":"BERMASALAH","isDiesel":False,"repair":"Ganti belt → check regulator → ganti diodes → ganti alternator."},
    "vehicle": {"id":3,"name":"Hino Deutro Euro4","tipe":"Mobil Diesel - Truk Ringan"},
    "scenario": {"id":5,"name":"Alternator Rusak","severity":"danger",
                 "diag":"Alternator gagal mengisi — 11.8V saat jalan.",
                 "dtc":["P0563","P0620"],"failIds":["alternator"]},
    "checklist": [
        {"text":"Ganti belt","done":True,"catatan":"Ganti belt ideal setiap ±40.000 KM atau saat retak. Belt putus = alternator mati total.",
         "detail":"LANGKAH: 1) Matikan mesin — kunci kontak OFF. 2) Lepaskan cover belt. 3) Longgarkan baut tensioner, putar ratchet/kunci 12mm. 4) Lepaskan belt lama, cek kondisi. 5) Pasang belt baru mengikuti layout pulley. 6) Cek defleksi ±10-15mm. 7) Kencangkan kembali tensioner & cover.",
         "image":"assets/langkah-1-belt.jpg"},
        {"text":"Check regulator","done":True,"catatan":"Check output 13.8-14.4V, ripple AC minimal.",
         "detail":"LANGKAH: 1) Matikan mesin — kunci kontak OFF. 2) Lepaskan konektor B+ dari alternator. 3) Sambungkan multimeter V ke terminal B+ dan ground. 4) Start mesin — ukur output. 5) Output normal 13.8-14.4V. 6) Jika <13.5V — regulator/rectifier bermasalah. 7) Ganti regulator baru jika rusak.",
         "image":"assets/langkah-2-regulator.jpg"},
        {"text":"Ganti diodes","done":True,"catatan":"Diode short = aki tidak terisi + damage aki.",
         "detail":"LANGKAH: 1) Matikan mesin — kunci kontak OFF. 2) Lepaskan alternator. 3) Buka cover rectifier. 4) Test diode dengan multimeter diode mode — 0.4-0.7V per diode; 0V atau reversed = rusak. 5) Ganti rectifier/diode baru. 6) Pasang kembali & rapatkan baut.",
         "image":"assets/langkah-3-diodes.jpg"},
        {"text":"Ganti alternator","done":False,"catatan":"Part number harus sesuai kendaraan.",
         "detail":"LANGKAH: 1) Matikan mesin — kunci kontak OFF. 2) Lepaskan terminal negatif baterai. 3) Lepaskan belt & pulley. 4) Lepaskan baut jangkar alternator & konektor kabel. 5) Angkat alternator lama keluar. 6) Pasang alternator baru — sesuaikan part number. 7) Pasang konektor & belt. 8) Start mesin — cek output 13.8-14.4V. 9) Tunggu 30 detik, cek battery charging.",
         "image":"assets/langkah-4-alternator.jpg"}
    ],
    "findings": [
        {"label":"Belt","status":"ok"},
        {"label":"Rotor","status":"ok"},
        {"label":"Stator","status":"ok"},
        {"label":"Rectifier","status":"fail"},
        {"label":"Output","status":"warn"}
    ],
    "live": {"value":"11.8V","status":"danger","desc":"Alternator output voltage"},
    "note":"SIMULASI — bukan laporan ECU asli. Verifikasi dengan alat ukur di kendaraan nyata. Nilai berasal dari data skenario, bukan pembacaan ECU langsung."
}

# ---------- sanitize ----------
def sanitize(s):
    if s is None: return ''
    s = str(s)
    repl = {'⚠️':'[WRN]','—':'-','–':'-','→':'>','·':'-','‘':"'",'’':"'",'“':'"','”':'"','…':'...','≤':'<=','≥':'>=','×':'x','Ω':'Ohm','°':' deg',
            '⚡':'[ELEK]','🔥':'[PANAS]','🔧':'[MESIN]','⚙️':'[MESIN]','💀':'[FAIL]','✅':'[OK]','⚠':'[WRN]','✗':'[X]','✓':'[OK]','\uFE0F':''}
    for a, b in repl.items(): s = s.replace(a, b)
    return s.encode('latin-1', 'replace').decode('latin-1')

def safe_name(s):
    s = re.sub(r'[^a-zA-Z0-9_-]+', '-', str(s)).strip('-').lower()
    return re.sub(r'-+', '-', s) or 'laporan'

def checklist_status(done): return 'SELESAI' if done else 'PENDING'

# ===================== PDF =====================
def generate_pdf(data, path):
    from fpdf import FPDF
    from fpdf.enums import XPos, YPos
    pdf = FPDF()
    pdf.set_auto_page_break(auto=True, margin=22)
    pdf.set_margins(14, 14, 14)

    comp = data.get('component', {})
    veh = data.get('vehicle', {})
    scen = data.get('scenario', {})
    live = data.get('live', {})
    checklist = data.get('checklist', [])
    findings = data.get('findings', [])
    done = sum(1 for s in checklist if s.get('done'))
    total = len(checklist)

    # ---- cover page ----
    pdf.add_page()
    cover = os.path.join(FLOW_DIR, 'assets', 'laporan-cover.jpg')
    pdf.set_font('helvetica', 'B', 17)
    pdf.set_text_color(15, 23, 42)
    pdf.set_xy(14, 12)
    pdf.cell(182, 9, sanitize('LAPORAN PERBAIKAN KOMPONEN'), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.set_font('helvetica', 'B', 24)
    pdf.set_text_color(2, 132, 199)
    pdf.multi_cell(182, 11, sanitize(comp.get('name', 'Komponen')))
    pdf.set_font('helvetica', '', 12)
    pdf.set_text_color(71, 85, 105)
    pdf.cell(182, 8, sanitize('%s · %s' % (veh.get('name', ''), veh.get('tipe', ''))), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.set_font('helvetica', '', 10)
    pdf.cell(182, 6, sanitize('Tanggal: %s' % data.get('generatedAt', '-')), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.cell(182, 6, sanitize('Skenario: %s' % scen.get('name', '-')), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.cell(182, 6, sanitize('DTC: %s' % (', '.join(scen.get('dtc', []) or ['-']))), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    if os.path.isfile(cover):
        pdf.image(cover, x=14, y=pdf.get_y() + 4, w=182 * 0.82, keep_aspect_ratio=True)
        pdf.set_xy(14, pdf.get_y() + 4 + (182 * 0.82 * 0.667) + 4)
    else:
        pdf.set_fill_color(15, 23, 42)
        pdf.rect(14, pdf.get_y() + 4, 182, 70, 'F')
        pdf.set_xy(14, pdf.get_y() + 78)
    # progress bar
    pdf.set_fill_color(226, 232, 240)
    pdf.rect(14, 230, 182, 8, 'F')
    if total:
        pdf.set_fill_color(34, 197, 94)
        pdf.rect(14, 230, 182 * (done / total), 8, 'F')
    pdf.set_font('helvetica', 'B', 11)
    pdf.set_text_color(255, 255, 255)
    pdf.set_fill_color(15, 23, 42)
    pdf.set_xy(14, 242)
    pdf.cell(182, 10, sanitize('PROGRESS: %d/%d langkah (%.0f%%) · STATUS: %s' % (done, total, (done / total * 100) if total else 0, comp.get('status', 'NORMAL'))), align='C', fill=True)

    # ---- page: Ringkasan ----
    pdf.add_page()
    pdf.set_font('helvetica', 'B', 16)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(0, 10, sanitize('RINGKASAN'), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.set_draw_color(245, 158, 11)
    pdf.set_line_width(0.8)
    pdf.line(14, pdf.get_y(), 196, pdf.get_y())
    pdf.ln(3)

    pdf.set_font('helvetica', '', 10.5)
    pdf.set_text_color(51, 65, 85)
    pdf.multi_cell(0, 6.5, sanitize('Skenario %s (%s): %s' % (scen.get('name', '-'), scen.get('severity', '-'), scen.get('diag', '-'))))
    pdf.ln(2)

    # live box
    pdf.set_fill_color(241, 245, 249)
    pdf.rect(14, pdf.get_y(), 182, 13, 'F')
    pdf.set_xy(16, pdf.get_y() + 3)
    pdf.set_font('helvetica', 'B', 12)
    pdf.set_text_color(2, 132, 199)
    pdf.cell(50, 8, sanitize('LIVE: %s' % live.get('value', '-')))
    pdf.set_font('helvetica', '', 9)
    pdf.set_text_color(71, 85, 105)
    pdf.cell(0, 8, sanitize(live.get('desc', '')))
    pdf.set_text_color(15, 23, 42)
    pdf.ln(16)

    # checklist table
    pdf.set_font('helvetica', 'B', 12)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(0, 9, sanitize('CHECKLIST PERBAIKAN'), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(1)
    _draw_table(pdf, ['#', 'Langkah', 'Status'],
                [[str(i+1), s.get('text', ''), checklist_status(s.get('done'))] for i, s in enumerate(checklist)],
                [12, 120, 50])
    pdf.ln(3)

    # findings table
    pdf.set_font('helvetica', 'B', 12)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(0, 9, sanitize('TEMUAN TAHAP (AUTO-TRACE)'), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.ln(1)
    status_map = {'fail': 'BERMASALAH', 'warn': 'BELUM DI-CHECK', 'ok': 'NORMAL'}
    rows = [[f.get('label', ''), status_map.get(f.get('status'), f.get('status', ''))] for f in findings]
    _draw_table(pdf, ['Tahap', 'Status'], rows, [120, 62])

    # ---- instructions section ----
    if any(s.get('image') or s.get('detail') for s in checklist):
        pdf.add_page()
        pdf.set_font('helvetica', 'B', 16)
        pdf.set_text_color(15, 23, 42)
        pdf.cell(0, 10, sanitize('LANGKAH-LANGKAH PERBAIKAN'), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        pdf.set_draw_color(245, 158, 11)
        pdf.set_line_width(0.8)
        pdf.line(14, pdf.get_y(), 196, pdf.get_y())
        pdf.ln(4)
        for i, s in enumerate(checklist):
            _ensure_space(pdf, 60)
            pdf.set_font('helvetica', 'B', 13)
            pdf.set_text_color(2, 132, 199)
            pdf.cell(0, 8, sanitize('%d. %s' % (i + 1, s.get('text', ''))), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
            catatan = s.get('catatan')
            if catatan:
                pdf.set_font('helvetica', 'I', 9)
                pdf.set_text_color(100, 116, 139)
                pdf.multi_cell(0, 5, sanitize('Catatan: ' + catatan))
            img_path = os.path.join(FLOW_DIR, s.get('image') or '') if s.get('image') else None
            if img_path and os.path.isfile(img_path):
                _ensure_space(pdf, 107)
                pdf.image(img_path, x=14, y=pdf.get_y() + 1, w=120, keep_aspect_ratio=True)
                pdf.set_xy(14, pdf.get_y() + 1 + (120 * _get_aspect(img_path)) + 2)
                pdf.ln(3)
            det = s.get('detail')
            if det:
                _ensure_space(pdf, 25)
                pdf.set_font('helvetica', '', 9.5)
                pdf.set_text_color(51, 65, 85)
                pdf.multi_cell(0, 6, sanitize(det))
            pdf.ln(3)

    # ---- rekomendasi ----
    _ensure_space(pdf, 60)
    pdf.set_font('helvetica', 'B', 16)
    pdf.set_text_color(15, 23, 42)
    pdf.cell(0, 10, sanitize('REKOMENDASI'), new_x=XPos.LMARGIN, new_y=YPos.NEXT)
    pdf.set_draw_color(245, 158, 11)
    pdf.line(14, pdf.get_y(), 196, pdf.get_y())
    pdf.ln(2)
    pdf.set_font('helvetica', '', 10.5)
    pdf.set_text_color(51, 65, 85)
    pdf.multi_cell(0, 6.5, sanitize(comp.get('repair', 'Tidak ada catatan khusus — lanjutkan servis berkala.') if comp.get('repair') else 'Tidak ada catatan khusus.'))
    pdf.ln(2)
    pdf.set_font('helvetica', 'I', 8)
    pdf.set_text_color(100, 116, 139)
    pdf.multi_cell(0, 5, sanitize('⚠️ ' + data.get('note', 'SIMULASI — bukan laporan ECU asli.')))
    pdf.output(path)

def _get_aspect(image_path):
    from PIL import Image
    with Image.open(image_path) as im:
        w, h = im.size
        return h / w

def _ensure_space(pdf, needed):
    if pdf.get_y() > pdf.h - needed:
        pdf.add_page()

def _draw_table(pdf, headers, rows, widths):
    total_w = sum(widths)
    pdf.set_font('helvetica', 'B', 9)
    pdf.set_fill_color(15, 23, 42)
    pdf.set_text_color(255, 255, 255)
    for w, h in zip(widths, headers):
        pdf.cell(w, 9, sanitize(h), border=1, fill=True)
    pdf.ln()
    pdf.set_font('helvetica', '', 9)
    pdf.set_text_color(15, 23, 42)
    for j, row in enumerate(rows):
        pdf.set_fill_color(241, 245, 249) if j % 2 == 0 else pdf.set_fill_color(255, 255, 255)
        for w, c in zip(widths, row):
            pdf.cell(w, 9, sanitize(str(c)), border=1, fill=True)
        pdf.ln()

# ===================== XLSX =====================
def generate_xlsx(data, path):
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
    from openpyxl.utils import get_column_letter
    from openpyxl.worksheet.page import PageMargins

    comp = data.get('component', {})
    veh = data.get('vehicle', {})
    scen = data.get('scenario', {})
    live = data.get('live', {})
    checklist = data.get('checklist', [])
    findings = data.get('findings', [])
    done = sum(1 for s in checklist if s.get('done'))
    total = len(checklist)

    wb = Workbook()
    ws = wb.active
    ws.title = 'Laporan'
    ws.page_setup.orientation = 'landscape'
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.page_setup.paperSize = 5  # legal
    ws.page_margins = PageMargins(left=0.3, right=0.3, top=0.3, bottom=0.3)

    NAVY = '1F2937'; ORANGE = 'F59E0B'; LIGHT = 'F1F5F9'
    def fill(color): return PatternFill('solid', fgColor=color)
    thin = Side(style='thin', color='CBD5E1')
    box = Border(left=thin, right=thin, top=thin, bottom=thin)

    ws.merge_cells('A1:D1')
    ws['A1'] = 'LAPORAN PEKERJAAN PERBAIKAN'
    ws['A1'].font = Font(name='Calibri', size=16, bold=True, color='FFFFFF')
    ws['A1'].fill = fill(NAVY)
    ws['A1'].alignment = Alignment(horizontal='center', vertical='center')
    ws.row_dimensions[1].height = 30

    ws.merge_cells('A2:D2')
    ws['A2'] = comp.get('name', '')
    ws['A2'].font = Font(size=14, bold=True, color=NAVY)
    ws['A2'].alignment = Alignment(horizontal='center', vertical='center')
    ws.row_dimensions[2].height = 22

    r = 3
    meta = [
        ('Tanggal', data.get('generatedAt', '-')),
        ('Kendaraan', '%s (%s)' % (veh.get('name', '-'), veh.get('tipe', '-'))),
        ('Skenario', '%s (%s)' % (scen.get('name', '-'), scen.get('severity', '-'))),
        ('DTC', ', '.join(scen.get('dtc', []) or ['-'])),
        ('Live', '%s (%s)' % (live.get('value', '-'), live.get('desc', ''))),
        ('Status', comp.get('status', 'NORMAL')),
        ('Progress', '%d/%d langkah selesai' % (done, total))
    ]
    for k, v in meta:
        ws['A%d' % r] = k; ws['B%d' % r] = v
        ws.merge_cells('B%d:D%d' % (r, r))
        ws['A%d' % r].font = Font(bold=True, color='475569')
        ws['A%d' % r].fill = fill(LIGHT)
        ws['A%d' % r].border = box; ws['B%d' % r].border = box
        for c in ['C%d' % r, 'D%d' % r]: ws[c].border = box
        ws['B%d' % r].font = Font(bold=True, color=NAVY)
        r += 1

    r += 1
    ws.merge_cells('A%d:D%d' % (r, r))
    ws['A%d' % r] = 'CHECKLIST PERBAIKAN'
    ws['A%d' % r].font = Font(bold=True, size=11, color='FFFFFF')
    ws['A%d' % r].fill = fill(ORANGE)
    r += 1
    header_row = r
    ws['A%d' % r] = '#'; ws['B%d' % r] = 'Langkah'; ws['C%d' % r] = 'Status'; ws['D%d' % r] = 'Catatan'
    for col in 'ABCD':
        cell = ws['%s%d' % (col, r)]
        cell.font = Font(bold=True, color='475569')
        cell.fill = fill(LIGHT)
        cell.border = box
        cell.alignment = Alignment(horizontal='center' if col in '#A' else 'left', vertical='center')
    r += 1
    for i, s in enumerate(checklist):
        ws['A%d' % r] = i + 1
        ws['B%d' % r] = s.get('text', '')
        ws['C%d' % r] = checklist_status(s.get('done'))
        ws['D%d' % r] = s.get('catatan', '')
        ws['A%d' % r].alignment = Alignment(horizontal='center', vertical='center')
        ws['C%d' % r].alignment = Alignment(horizontal='center', vertical='center')
        ws['C%d' % r].font = Font(bold=True, color='047857' if s.get('done') else 'B91C1C')
        ws['B%d' % r].alignment = Alignment(wrap_text=True, vertical='center')
        ws['D%d' % r].alignment = Alignment(wrap_text=True, vertical='center')
        for col in 'ABCD': ws['%s%d' % (col, r)].border = box
        ws.row_dimensions[r].height = 28
        r += 1
    last_checklist_row = r - 1

    r += 1
    ws.merge_cells('A%d:D%d' % (r, r))
    ws['A%d' % r] = 'TEMUAN TAHAP (AUTO-TRACE)'
    ws['A%d' % r].font = Font(bold=True, size=11, color='FFFFFF')
    ws['A%d' % r].fill = fill(ORANGE)
    r += 1
    status_map = {'fail': ('BERMASALAH', 'B91C1C'), 'warn': ('BELUM DI-CHECK', 'B45309'), 'ok': ('NORMAL', '047857')}
    for f in findings:
        label, color = status_map.get(f.get('status'), (str(f.get('status', '-')).upper(), '475569'))
        ws['A%d' % r] = f.get('label', '')
        ws.merge_cells('A%d:B%d' % (r, r))
        ws['C%d' % r] = label
        ws['C%d' % r].font = Font(bold=True, color=color)
        ws['C%d' % r].alignment = Alignment(horizontal='center', vertical='center')
        ws.merge_cells('C%d:D%d' % (r, r))
        for col in 'ABCD': ws['%s%d' % (col, r)].border = box
        r += 1

    r += 1
    ws.merge_cells('A%d:D%d' % (r, r))
    ws['A%d' % r] = 'REKOMENDASI'
    ws['A%d' % r].font = Font(bold=True, size=11, color='FFFFFF')
    ws['A%d' % r].fill = fill(ORANGE)
    r += 1
    ws.merge_cells('A%d:D%d' % (r, r + 2))
    ws['A%d' % r] = comp.get('repair', 'Tidak ada catatan khusus.')
    ws['A%d' % r].alignment = Alignment(wrap_text=True, vertical='top')
    ws['A%d' % r].border = box
    r += 4

    ws.merge_cells('A%d:D%d' % (r, r))
    ws['A%d' % r] = '⚠️  ' + data.get('note', '')
    ws['A%d' % r].font = Font(size=8, italic=True, color='64748B')
    ws['A%d' % r].alignment = Alignment(wrap_text=True, vertical='center')

    ws.freeze_panes = 'A3'
    ws.auto_filter.ref = 'A%d:D%d' % (header_row, last_checklist_row)
    ws.column_dimensions['A'].width = 40
    ws.column_dimensions['B'].width = 55
    ws.column_dimensions['C'].width = 22
    ws.column_dimensions['D'].width = 55
    ws.sheet_view.showGridLines = False
    wb.save(path)

# ===================== CSV =====================
def generate_csv(data, path):
    comp = data.get('component', {})
    veh = data.get('vehicle', {})
    scen = data.get('scenario', {})
    live = data.get('live', {})
    checklist = data.get('checklist', [])
    findings = data.get('findings', [])
    done = sum(1 for s in checklist if s.get('done'))
    total = len(checklist)

    with open(path, 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.writer(f)
        w.writerow(['LAPORAN PEKERJAAN PERBAIKAN'])
        w.writerow(['Tanggal', data.get('generatedAt', '-')])
        w.writerow(['Kendaraan', '%s (%s)' % (veh.get('name', '-'), veh.get('tipe', '-'))])
        w.writerow(['Skenario', '%s (%s)' % (scen.get('name', '-'), scen.get('severity', '-'))])
        w.writerow(['DTC', ', '.join(scen.get('dtc', []) or ['-'])])
        w.writerow(['Komponen', comp.get('name', '-')])
        w.writerow(['Status', comp.get('status', 'NORMAL')])
        w.writerow(['Progress', '%d/%d langkah selesai' % (done, total)])
        w.writerow(['Live', '%s (%s)' % (live.get('value', '-'), live.get('desc', ''))])
        w.writerow([])
        w.writerow(['#', 'Langkah', 'Status', 'Catatan'])
        for i, s in enumerate(checklist):
            w.writerow([i + 1, s.get('text', ''), checklist_status(s.get('done')), s.get('catatan', '')])
        w.writerow([])
        w.writerow(['Tahap', 'Status'])
        status_map = {'fail': 'BERMASALAH', 'warn': 'BELUM DI-CHECK', 'ok': 'NORMAL'}
        for f in findings:
            w.writerow([f.get('label', ''), status_map.get(f.get('status'), f.get('status', '-'))])
        w.writerow([])
        w.writerow(['Rekomendasi', comp.get('repair', '-')])
        w.writerow(['Catatan', data.get('note', '')])

# ===================== DOCX =====================
def generate_docx(data, path):
    from docx import Document
    from docx.shared import Pt, Inches, RGBColor
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.enum.table import WD_TABLE_ALIGNMENT
    from docx.oxml import OxmlElement
    from docx.oxml.ns import qn

    comp = data.get('component', {})
    veh = data.get('vehicle', {})
    scen = data.get('scenario', {})
    live = data.get('live', {})
    checklist = data.get('checklist', [])
    findings = data.get('findings', [])
    done = sum(1 for s in checklist if s.get('done'))
    total = len(checklist)

    doc = Document()
    for section in doc.sections:
        section.page_width = Inches(8.27); section.page_height = Inches(11.69)
        section.left_margin = Inches(0.6); section.right_margin = Inches(0.6)
        section.top_margin = Inches(0.5); section.bottom_margin = Inches(0.5)

    styles = doc.styles
    styles['Title'].font.name = 'Georgia'; styles['Title'].font.size = Pt(26)
    styles['Title'].font.bold = True; styles['Title'].font.color.rgb = RGBColor(0x1F, 0x29, 0x37)
    for h in ['Heading 1', 'Heading 2']:
        styles[h].font.name = 'Georgia'; styles[h].font.bold = True
        styles[h].font.color.rgb = RGBColor(0x0E, 0x5A, 0x8B)
    styles['Normal'].font.name = 'Georgia'; styles['Normal'].font.size = Pt(10.5)

    p = doc.add_paragraph(); p.add_run('LAPORAN PERBAIKAN KOMPONEN').font.size = Pt(9)
    p.paragraph_format.space_after = Pt(0)
    r = p.runs[0]; r.font.name = 'Georgia'; r.font.bold = True
    r.font.color.rgb = RGBColor(0x64, 0x74, 0x8B); r.font.all_caps = True

    doc.add_paragraph(comp.get('name', 'Komponen'), style='Title')
    p = doc.add_paragraph()
    p.add_run('%s  ·  %s' % (veh.get('name', '-'), veh.get('tipe', '-'))).font.size = Pt(12)
    p = doc.add_paragraph()
    p.add_run('Tanggal: %s     Skenario: %s     DTC: %s' % (data.get('generatedAt', '-'), scen.get('name', '-'), ', '.join(scen.get('dtc', []) or ['-']))).font.size = Pt(9)

    p = doc.add_paragraph(); r = p.add_run('PROGRESS: %d/%d langkah selesai (%.0f%%) — STATUS: %s   ·   LIVE: %s' % (done, total, (done / total * 100) if total else 0, comp.get('status', 'NORMAL'), live.get('value', '-')))
    r.font.bold = True; r.font.size = Pt(11)
    r.font.color.rgb = RGBColor(0xB4, 0x53, 0x09)

    def set_cell_bg(cell, hex_color):
        tcPr = cell._tc.get_or_add_tcPr()
        shd = OxmlElement('w:shd'); shd.set(qn('w:val'),'clear'); shd.set(qn('w:color'),'auto'); shd.set(qn('w:fill'),hex_color)
        tcPr.append(shd)

    doc.add_heading('Ringkasan', level=1)
    p = doc.add_paragraph(); p.add_run('Skenario %s (%s): %s' % (scen.get('name', '-'), scen.get('severity', '-'), scen.get('diag', '-')))

    doc.add_heading('Checklist Perbaikan', level=2)
    table = doc.add_table(rows=1, cols=3)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = True
    hdr = table.rows[0].cells
    for i, h in enumerate(['#', 'Langkah', 'Status']):
        hdr[i].paragraphs[0].add_run(h).font.bold = True
        set_cell_bg(hdr[i], '1F2937')
        hdr[i].paragraphs[0].runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
    for i, s in enumerate(checklist):
        row = table.add_row().cells
        row[0].paragraphs[0].add_run(str(i + 1))
        row[1].paragraphs[0].add_run(s.get('text', ''))
        done_txt = checklist_status(s.get('done'))
        run = row[2].paragraphs[0].add_run(done_txt)
        run.font.bold = True
        run.font.color.rgb = RGBColor(0x04, 0x78, 0x57) if s.get('done') else RGBColor(0xB9, 0x1C, 0x1C)

    doc.add_heading('Temuan Tahap (Auto-Trace)', level=2)
    status_map = {'fail': ('BERMASALAH', RGBColor(0xB9, 0x1C, 0x1C)), 'warn': ('BELUM DI-CHECK', RGBColor(0xB4, 0x53, 0x09)), 'ok': ('NORMAL', RGBColor(0x04, 0x78, 0x57))}
    ft = doc.add_table(rows=1, cols=2)
    ft.autofit = True
    for i, h in enumerate(['Tahap', 'Status']):
        ft.rows[0].cells[i].paragraphs[0].add_run(h).font.bold = True
        set_cell_bg(ft.rows[0].cells[i], '1F2937')
        ft.rows[0].cells[i].paragraphs[0].runs[0].font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
    for f in findings:
        row = ft.add_row().cells
        row[0].paragraphs[0].add_run(f.get('label', ''))
        txt, color = status_map.get(f.get('status'), (str(f.get('status', '-')).upper(), RGBColor(0x47, 0x55, 0x69)))
        run = row[1].paragraphs[0].add_run(txt); run.font.bold = True; run.font.color.rgb = color

    doc.add_heading('Rekomendasi', level=1)
    p = doc.add_paragraph(); p.add_run(comp.get('repair', 'Tidak ada catatan khusus.'))

    doc.add_paragraph('* ' + data.get('note', '')).runs[0].font.italic = True

    doc.save(path)

# ===================== main =====================
def main():
    ap = argparse.ArgumentParser(description='Generator Laporan Pekerjaan Otomatis (PDF/XLSX/CSV/DOCX)')
    ap.add_argument('--json', help='Path JSON hasil export dari 06-system-flow/component.html')
    ap.add_argument('--demo', action='store_true', help='Generate demo report (Alternator, scenario 5)')
    ap.add_argument('--outdir', default=os.path.join(BASE_DIR, 'output'), help='Folder output (default: laporan-generator/output/)')
    args = ap.parse_args()

    if args.json:
        with open(args.json, 'r', encoding='utf-8') as f:
            data = json.load(f)
    elif args.demo:
        data = DEMO_DATA
    else:
        ap.print_help()
        print('\nContoh: python3 generate_report.py --demo')
        print('        python3 generate_report.py --json <file.json>')
        sys.exit(1)

    os.makedirs(args.outdir, exist_ok=True)
    comp = data.get('component', {})
    veh = data.get('vehicle', {})
    scen = data.get('scenario', {})
    base = 'laporan-%s-%s-%s' % (safe_name(comp.get('id', 'comp')), safe_name(veh.get('name', 'veh')), safe_name(scen.get('name', 'scen')))
    base = base.replace('__', '-')

    paths = {}
    paths['pdf'] = os.path.join(args.outdir, base + '.pdf')
    paths['xlsx'] = os.path.join(args.outdir, base + '.xlsx')
    paths['csv'] = os.path.join(args.outdir, base + '.csv')
    paths['docx'] = os.path.join(args.outdir, base + '.docx')

    print('Membuat output di:', args.outdir)
    print('  - PDF  :', paths['pdf'])
    generate_pdf(data, paths['pdf'])
    print('  - XLSX :', paths['xlsx'])
    generate_xlsx(data, paths['xlsx'])
    print('  - CSV  :', paths['csv'])
    generate_csv(data, paths['csv'])
    print('  - DOCX :', paths['docx'])
    generate_docx(data, paths['docx'])
    print('\nSelesai. Output tersedia di:', args.outdir)

if __name__ == '__main__':
    main()
