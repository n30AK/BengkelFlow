# ============================================================
#  SESSION SCANNER - SIMULASI AT COMMAND ELM327 (CLI)
#  Replay sesi scanner sungguhan dalam teks
# ============================================================
#  Cara pakai:
#    python session.py            # simulasi interaktif
#    python session.py --demo 3 9 # kendaraan 3 (Deutro), skenario 9 (Turbo VNT)
# ============================================================

import sys
import time
import random

KENDARAAN = {
    "1": {"nama": "Toyota Avanza 1.5 G", "tipe": "Mobil Bensin", "idle": 750, "max": 6500, "diesel": False, "vin": "MLGCV5F…SIM"},
    "2": {"nama": "Honda Brio RS 1.2", "tipe": "Mobil Bensin", "idle": 800, "max": 6500, "diesel": False, "vin": "MHKAY6R…SIM"},
    "3": {"nama": "Toyota Innova Diesel", "tipe": "Mobil Diesel", "idle": 700, "max": 4000, "diesel": True, "vin": "MAZRT1F…SIM"},
    "4": {"nama": "Hino Deutro Euro4", "tipe": "Mobil Diesel - Truk Ringan", "idle": 700, "max": 3300, "diesel": True, "vin": "MHY42K…SIM"},
    "5": {"nama": "Yamaha NMAX 155", "tipe": "Motor Injeksi", "idle": 1500, "max": 10000, "diesel": False, "vin": "M10H…SIM"},
    "6": {"nama": "Honda Beat 110", "tipe": "Motor Injeksi", "idle": 1600, "max": 9000, "diesel": False, "vin": "MVK11…SIM"},
    "7": {"nama": "Suzuki Ertiga 1.5", "tipe": "Mobil Bensin", "idle": 750, "max": 6000, "diesel": False, "vin": "MJTOP4E…SIM"},
}

SKENARIO = {
    "1":  {"nama": "Normal / Sehat", "stft": 2,  "speed": 25, "suhu": 88, "load": 30, "volt": 13.9, "dtc": []},
    "2":  {"nama": "Overheat", "stft": 8,  "speed": 0,  "suhu": 112, "load": 50, "volt": 13.9, "dtc": [["P0117","Suhu coolant terlalu tinggi"],["P0118","Sirkuit suhu tinggi"]]},
    "3":  {"nama": "Misfire", "stft": 12, "speed": 30, "suhu": 90,  "load": 40, "volt": 13.9, "dtc": [["P0300","Misfire acak"],["P0302","Misfire silinder 2"]]},
    "4":  {"nama": "Sensor O2 Rusak", "stft": 20, "speed": 35, "suhu": 87, "load": 35, "volt": 13.9, "dtc": [["P0130","Sirkuit O2 Bank 1"],["P0171","Sistem terlalu miskin"]]},
    "5":  {"nama": "Aki Lemah", "stft": 3,  "speed": 0,  "suhu": 88,  "load": 25, "volt": 11.2, "dtc": [["P0562","Tegangan sistem rendah"]]},
    "6":  {"nama": "Alternator Rusak", "stft": 3, "speed": 40, "suhu": 88, "load": 40, "volt": 11.8, "dtc": [["P0563","Tegangan sistem abnormal"],["P0620","Sirkuit pengisian"]]},
    "7":  {"nama": "Injektor Kotor", "stft": 22, "speed": 20, "suhu": 89, "load": 55, "volt": 13.9, "dtc": [["P0171","Sistem terlalu miskin"]]},
    "8":  {"nama": "Parasitic Drain", "stft": 2, "speed": 0, "suhu": 88, "load": 25, "volt": 11.8, "dtc": []},
    "9":  {"nama": "EGR Macet / Tersumbat", "diesel": True, "stft": 14, "speed": 18, "suhu": 95, "load": 45, "volt": 13.9, "dtc": [["P0401","EGR insufficient flow"],["P0400","Sistem EGR malfunction"]]},
    "10": {"nama": "Turbo VNT Macet", "diesel": True, "stft": 18, "speed": 22, "suhu": 92, "load": 55, "volt": 13.9, "dtc": [["P0299","Turbo underboost"]]},
    "11": {"nama": "Glow Plug Lemah", "diesel": True, "stft": 10, "speed": 0, "suhu": 30, "load": 10, "volt": 12.4, "dtc": [["P0671","Glow plug circuit"]]},
    "12": {"nama": "Common Rail Pressure Drop", "diesel": True, "stft": 16, "speed": 10, "suhu": 98, "load": 50, "volt": 13.9, "dtc": [["P0087","Rail pressure too low"]]},
}

def hex2(n): return f"{n:02X}"

def cvt_rpm(rpm):
    v = round(rpm * 4); return v >> 8, v & 0xff

def cvt_speed(s):
    v = round(s * 256); return v >> 8, v & 0xff

def session(kendaraan, skenario, verbose=True):
    k, s = kendaraan, skenario

    def log(tag, text):
        if verbose:
            print(f"[{tag:7}]  {text}")

    print("=" * 62)
    print("  🔌 SESSION SCANNER [SIMULASI]")
    print("=" * 62)
    print(f"Kendaraan : {k['nama']}  ({k['tipe']})")
    print(f"Skenario  : {s['nama']}")
    print(f"VIN       : {k['vin']}  [SIM]")
    print("=" * 62)
    time.sleep(0.4)

    # --- ATZ ---
    log("CMD", "ELM327> ATZ")
    time.sleep(0.3); log("RESP", "ELM327 v1.5 (GenN) — RESET OK")

    # --- ATE0 ---
    log("CMD", "ELM327> ATE0"); time.sleep(0.2); log("RESP", "OK")

    # --- ATSP0 ---
    log("CMD", "ELM327> ATSP0  (search protocol)")
    time.sleep(0.5); log("RESP", "ISO 15765-4 (CAN 11-bit, 500 kbps)")
    log("NOTE", "— ECU merespons. Protokol otomatis ditemukan.")

    # --- 0100 ---
    log("CMD", "ELM327> 0100  (supported PIDs)"); time.sleep(0.5)
    log("RESP", "41006C0D0506060102281F")
    log("DECODE", "↓ PIDs didukung: 06(STFT), 0B(Load), 0C(RPM), 0D(Speed), 05(Coolant)")

    d = session_data(k, s)

    # --- 0105 ---
    log("CMD", "ELM327> 0105  (Coolant temp)"); time.sleep(0.5)
    coolant = round(d["suhu"] + 40)
    log("RESP", f"4105{hex2(coolant)}")
    log("DECODE", f"↓ Suhu coolant = {d['suhu']} °C {'⚠️ OVERHEAT' if d['suhu']>105 else '✅ normal'}")

    # --- 010C ---
    log("CMD", "ELM327> 010C  (RPM)"); time.sleep(0.5)
    a, b = cvt_rpm(d["rpm"])
    log("RESP", f"410C{hex2(a)}{hex2(b)}")
    log("DECODE", f"↓ RPM = {d['rpm']}")

    # --- 010D ---
    log("CMD", "ELM327> 010D  (Speed)"); time.sleep(0.5)
    a, b = cvt_speed(d["speed"])
    log("RESP", f"410D{hex2(a)}{hex2(b)}")
    log("DECODE", f"↓ Kecepatan = {d['speed']} km/jam")

    # --- 0104 ---
    log("CMD", "ELM327> 0104  (Calculated load)"); time.sleep(0.5)
    load_val = round(d["load"] / 100 * 255)
    log("RESP", f"4104{hex2(0x00)}{hex2(load_val)}")
    log("DECODE", f"↓ Load mesin = {d['load']}%")

    # --- 0106 ---
    log("CMD", "ELM327> 0106  (STFT Bank 1)"); time.sleep(0.5)
    stft = d["stft"]
    v = round(stft * 2)
    log("RESP", f"4106{hex2(max(v, 0))}")
    log("DECODE", f"↓ STFT = {stft:+.1f}% {'⚠️ menyimpang' if abs(stft)>10 else '✅ normal'}")

    # --- 0902 ---
    log("CMD", "ELM327> 0902  (VIN — Mode 09 PID 02)"); time.sleep(0.5)
    log("RESP", "49 02 <multi-frame disederhanakan>")
    log("DECODE", f"↓ VIN = {k['vin']} [SIM]")

    # --- 03 ---
    log("CMD", "ELM327> 03  (Read DTCs — Mode 03)"); time.sleep(0.5)
    if not s["dtc"]:
        log("RESP", "43 00")
        log("DECODE", "↓ 0 DTC tersimpan — sistem sehat ✅")
    else:
        cnt = len(s["dtc"])
        log("RESP", f"43 0{cnt} <pairs disederhanakan — lihat decode >")
        for code, arti in s["dtc"]:
            log("DECODE", f"↓ DTC: {code} — {arti}")

    # --- electrical note ---
    log("NOTE", "⚠️ OBD2 tidak membaca arus parasitic / arus alternator / health aki — lihat panel electrical (alat meter).")
    log("NOTE", f"— Tegangan (device-specific): {d['volt']:.1f} V")

    # --- summary ---
    print()
    print("=" * 62)
    print("  RINGKASAN SESI SCANNER [SIMULASI]")
    print("=" * 62)
    print(f"  RPM: {d['rpm']} rpm  |  Speed: {d['speed']} km/j  |  Coolant: {d['suhu']}°C")
    print(f"  STFT: {d['stft']:+.1f}%  |  Load: {d['load']}%  |  Volt: {d['volt']:.1f} V")
    print(f"  DTC: {', '.join(c[0] for c in s['dtc']) if s['dtc'] else 'tidak ada'}")
    print("  Catatan: Simulasi — verifikasi di kendaraan asli.")
    print("=" * 62)

def session_data(k, s):
    rpm = k["idle"] + 80 if s["suhu"] >= 100 else k["idle"]
    rpm = rpm + random.randint(-30, 30)
    return {
        "rpm": rpm,
        "speed": s["speed"],
        "suhu": s["suhu"],
        "stft": s["stft"],
        "load": max(10, min(80, s["load"])),
        "volt": s.get("volt", 13.9),
    }

def main():
    print("=" * 62)
    print("  🔌 SESSION SCANNER — Simulasi ELM327 (CLI)")
    print("  Kendaraan sebanyak 7, skenario 12")
    print("=" * 62)
    print("\nPILIH KENDARAAN:")
    for kode, v in KENDARAAN.items():
        diesel = " [DIESEL]" if v["diesel"] else ""
        print(f"  {kode}. {v['nama']} — {v['tipe']}{diesel}")

    pilih_k = input("\nPilih kendaraan (1-7): ").strip()
    kendaraan = KENDARAAN.get(pilih_k)
    if not kendaraan:
        print("Kendaraan tidak dikenal.")
        sys.exit(1)

    skenario_list = {k: v for k, v in SKENARIO.items() if not v.get("diesel") or kendaraan["diesel"]}
    print("\nPILIH SKENARIO:")
    for kode, v in skenario_list.items():
        diesel = " [DIESEL]" if v.get("diesel") else ""
        print(f"  {kode}. {v['nama']}{diesel}")
    pilih_s = input("\nPilih skenario (1-12): ").strip()
    skenario = skenario_list.get(pilih_s)
    if not skenario:
        print("Skenario tidak dikenal.")
        sys.exit(1)

    session(kendaraan, skenario)

if __name__ == "__main__":
    args = sys.argv[1:]
    if args and args[0] == "--demo":
        # python session.py --demo <kendaraan_no> <skenario_no>
        kendaraan = KENDARAAN[args[1]]
        skenario = SKENARIO[args[2]]
        session(kendaraan, skenario)
    else:
        main()
