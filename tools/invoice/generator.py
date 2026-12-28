#!/usr/bin/env python3
"""
Invoice PPN PDF — BengkelFlow Pro (tanpa Play Store)
Generate invoice dari v_billing_usage + billing_plan
pip install reportlab qrcode[pil]
Usage:
  python generator.py --bengkel "BengkelFlow Demo" --plan pro --gross 199000
  python generator.py --test  # generate samples/invoice-sample.pdf
"""
import argparse, os, datetime, pathlib
try:
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.units import mm
    from reportlab.lib.colors import HexColor
    from reportlab.pdfgen import canvas
    from reportlab.lib.styles import getSampleStyleSheet
    HAS_RL=True
except ImportError:
    HAS_RL=False
    print("pip install reportlab — fallback ke txt")

def generate(bengkel="BengkelFlow Demo", plan="Pro", gross=199000, ppn_rate=0.11, nopol="B 1234 XY", tipe="mobil-bensin", out="invoice.pdf"):
    ppn = round(gross*ppn_rate)
    total = gross+ppn
    now = datetime.datetime.now().strftime("%d %b %Y %H:%M")
    order = f"BF-{bengkel[:3].upper()}-{datetime.datetime.now().strftime('%Y%m%d%H%M')}"
    if not HAS_RL:
        pathlib.Path(out).write_text(f"INVOICE {order}\nBengkel: {bengkel}\nPlan: {plan} {gross}\nPPN 11%: {ppn}\nTOTAL: {total}\nTanggal: {now}\n")
        print(f"Wrote txt {out}")
        return out
    c = canvas.Canvas(out, pagesize=A4)
    W,H = A4
    # Header
    c.setFillColor(HexColor("#0f172a")); c.rect(0,H-48*mm,W,48*mm,fill=1,stroke=0)
    c.setFillColor(HexColor("#38bdf8")); c.setFont("Helvetica-Bold",16); c.drawString(14*mm,H-18*mm,"BengkelFlow")
    c.setFillColor(HexColor("#ffffff")); c.setFont("Helvetica",9); c.drawString(14*mm,H-26*mm,"Enterprise Bengkel → Mekanik → Armada → Perbaikan")
    c.setFont("Helvetica-Bold",13); c.drawString(W-70*mm,H-18*mm,"INVOICE")
    c.setFont("Helvetica",8); c.drawString(W-70*mm,H-26*mm,f"{order}  |  {now}")
    # Box
    y=H-68*mm
    c.setFillColor(HexColor("#020617")); c.setFont("Helvetica",9)
    c.drawString(14*mm,y,"Bengkel:"); c.setFont("Helvetica-Bold",9); c.drawString(32*mm,y,bengkel)
    c.setFont("Helvetica",9); y-=6*mm; c.drawString(14*mm,y,f"Kendaraan: {nopol} ({tipe})  |  Plan: {plan}")
    # Table
    y-=14*mm
    c.setFillColor(HexColor("#e2e8f0")); c.setFont("Helvetica-Bold",9)
    c.drawString(14*mm,y,"Deskripsi"); c.drawString(W-48*mm,y,"Jumlah")
    c.setStrokeColor(HexColor("#334155")); c.line(14*mm,y-2*mm,W-14*mm,y-2*mm)
    y-=8*mm; c.setFillColor(HexColor("#020617")); c.setFont("Helvetica",9)
    c.drawString(14*mm,y,f"BengkelFlow {plan} — 32 kendaraan 16 tipe, unlimited UDS, PITR 30 hari"); c.drawRightString(W-14*mm,y,f"Rp {gross:,}".replace(",","."))
    y-=6*mm; c.drawString(14*mm,y,"PPN 11%"); c.drawRightString(W-14*mm,y,f"Rp {ppn:,}".replace(",","."))
    y-=8*mm; c.setFont("Helvetica-Bold",10); c.drawString(14*mm,y,"TOTAL"); c.drawRightString(W-14*mm,y,f"Rp {total:,}".replace(",","."))
    c.setStrokeColor(HexColor("#22c55e")); c.setLineWidth(1.2); c.line(14*mm,y-3*mm,W-14*mm,y-3*mm)
    # Footer
    y-=16*mm; c.setFont("Helvetica",7); c.setFillColor(HexColor("#64748b"))
    c.drawString(14*mm,y,"Pembayaran via Midtrans Snap — status akan update bengkel_subscription → active. Simpan invoice ini untuk PPN.")
    c.drawString(14*mm,y-4*mm,"Terms: docs/TERMS_PRIVACY_DISCLAIMER.md  |  Support WA BengkelFlow  |  Supabase lphyebexxtuutbdjyqii")
    # QR placeholder
    y-=18*mm; c.setStrokeColor(HexColor("#334155")); c.rect(W-36*mm,y-12*mm,22*mm,22*mm,stroke=1,fill=0)
    c.setFont("Helvetica",6); c.drawCentredString(W-25*mm,y-2*mm,"QR Midtrans")
    c.save()
    print(f"Wrote {out} ({gross}+{ppn}={total})")
    return out

if __name__=="__main__":
    ap=argparse.ArgumentParser()
    ap.add_argument("--bengkel", default="BengkelFlow Demo")
    ap.add_argument("--plan", default="Pro")
    ap.add_argument("--gross", type=int, default=199000)
    ap.add_argument("--out", default="samples/invoice-sample.pdf")
    ap.add_argument("--test", action="store_true", help="generate samples")
    args=ap.parse_args()
    if args.test:
        pathlib.Path(__file__).parent.joinpath("samples").mkdir(exist_ok=True)
        generate(args.bengkel, args.plan, args.gross, out=str(pathlib.Path(__file__).parent / args.out) if not args.out.startswith("/") else args.out)
        # also txt fallback
        generate(args.bengkel, args.plan, args.gross, out=args.out.replace(".pdf",".txt"))
    else:
        generate(args.bengkel, args.plan, args.gross, out=str(pathlib.Path(__file__).parent / args.out) if not args.out.startswith("/") else args.out)
