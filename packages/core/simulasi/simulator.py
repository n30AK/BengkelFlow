# ============================================================
#  SIMULATOR KENDARAAN - MESIN, ELECTRICAL, DLL
#  Untuk latihan diagnosis TANPA kendaraan asli
# ============================================================
#  Cara pakai:
#    python simulator.py
#  Lalu pilih kendaraan -> pilih skenario -> nyalakan mesin
# ============================================================

import random
import time

# ------------------------------------------------------------
# DATABASE KENDARAAN
# ------------------------------------------------------------
KENDARAAN = {
    "1": {
        "nama": "Toyota Avanza 1.5 G (2020)",
        "tipe": "Mobil Bensin",
        "mesin": "1496 cc, 4 silinder, DOHC",
        "idle": 750, "rpm_max": 6500,
        "suhu_normal": (85, 95), "volt_normal": (13.8, 14.4),
        "obd2": "Ya, standar CAN (ISO 15765-4)",
    },
    "2": {
        "nama": "Honda Brio RS 1.2 (2021)",
        "tipe": "Mobil Bensin",
        "mesin": "1199 cc, 4 silinder, SOHC",
        "idle": 800, "rpm_max": 6500,
        "suhu_normal": (85, 95), "volt_normal": (13.8, 14.4),
        "obd2": "Ya, standar CAN",
    },
    "3": {
        "nama": "Toyota Innova 2.4 Diesel (2019)",
        "tipe": "Mobil Diesel",
        "mesin": "2393 cc, 4 silinder, Turbo Diesel",
        "idle": 700, "rpm_max": 4000,
        "suhu_normal": (82, 92), "volt_normal": (13.8, 14.6),
        "obd2": "Ya, standar CAN",
        "diesel": True,
    },
    "4": {
        "nama": "Yamaha NMAX 155 (2022)",
        "tipe": "Motor Injeksi",
        "mesin": "155 cc, 1 silinder, VVA",
        "idle": 1500, "rpm_max": 10000,
        "suhu_normal": (80, 90), "volt_normal": (13.5, 14.5),
        "obd2": "Terbatas - butuh adapter motor 4-pin Yamaha",
    },
    "5": {
        "nama": "Honda Beat 110 (2021)",
        "tipe": "Motor Injeksi",
        "mesin": "109 cc, 1 silinder, PGM-FI",
        "idle": 1600, "rpm_max": 9000,
        "suhu_normal": (80, 90), "volt_normal": (13.5, 14.5),
        "obd2": "Terbatas - butuh adapter motor 5-pin Honda",
    },
    "6": {
        "nama": "Suzuki Ertiga 1.5 (2020)",
        "tipe": "Mobil Bensin",
        "mesin": "1462 cc, 4 silinder, DOHC",
        "idle": 750, "rpm_max": 6000,
        "suhu_normal": (85, 95), "volt_normal": (13.8, 14.4),
        "obd2": "Ya, standar CAN",
    },
    "7": {
        "nama": "Hino Deutro Euro4 (Dutro) 2.5T",
        "tipe": "Mobil Diesel - Truk Ringan",
        "mesin": "4.009 cc (N04C-WV/WY), 4 cyl Common Rail + VNT + Intercooler, DOC + EGR",
        "idle": 700, "rpm_max": 3300,
        "suhu_normal": (85, 95), "volt_normal": (13.8, 14.4),
        "obd2": "Ya, standar CAN + EDU (Engine Data Unit)",
        "diesel": True,
        "kuartal": "4.009 cc, 115-136 PS @ 2.500 rpm, torsi 353-392 Nm",
    },
}

# ------------------------------------------------------------
# SKENARIO KERUSAKAN (Mesin + Electrical + Lainnya)
# ------------------------------------------------------------
SKENARIO = {
    "1": {
        "nama": "Normal / Sehat",
        "sistem": "Semua",
        "dtc": [],
        "gejala": "Mesin halus, suhu stabil, aki normal.",
        "diagnosis": "Tidak ada tindakan. Lakukan servis berkala.",
    },
    "2": {
        "nama": "Overheat (Coolant Habis)",
        "sistem": "Mesin - Pendinginan",
        "dtc": ["P0117 - Suhu coolant terlalu tinggi", "P0118 - Sirkuit suhu tinggi"],
        "gejala": "Suhu naik >110°C, kipas menyala terus, bau coolant, tenaga turun.",
        "diagnosis": "1) Matikan mesin, tunggu dingin. 2) Cek level coolant. 3) Cek kebocoran selang/radiator. 4) Cek thermostat & water pump.",
    },
    "3": {
        "nama": "Misfire (Busi Mati)",
        "sistem": "Mesin - Pengapian",
        "dtc": ["P0300 - Misfire acak", "P0302 - Misfire silinder 2"],
        "gejala": "Mesin getar, RPM tidak stabil, bunyi 'brebet', Check Engine berkedip.",
        "diagnosis": "1) Cek busi silinder 2. 2) Cek koil & kabel. 3) Cek kompresi. 4) Cek injektor.",
    },
    "4": {
        "nama": "Sensor O2 Rusak",
        "sistem": "Mesin - Sensor",
        "dtc": ["P0130 - Sirkuit O2 Bank 1", "P0171 - Sistem terlalu miskin"],
        "gejala": "Boros BBM, asap hitam tipis, O2 stuck di 0.1V atau 0.9V.",
        "diagnosis": "1) Lihat Live Data O2 (harus naik-turun 0.1-0.9V). 2) Cek pemanas O2. 3) Ganti sensor O2 bila stuck.",
    },
    "5": {
        "nama": "Aki Lemah (Soak)",
        "sistem": "Electrical - Aki",
        "dtc": ["P0562 - Tegangan sistem rendah"],
        "gejala": "Starter berat 'ngek ngek', lampu redup, klakson lemah. Volt <12V saat diam.",
        "diagnosis": "1) Ukur aki (harus 12.4-12.6V diam). 2) Cek terminal korosi. 3) Uji beban aki. 4) Ganti aki bila <11.5V.",
    },
    "6": {
        "nama": "Alternator Rusak",
        "sistem": "Electrical - Pengisian",
        "dtc": ["P0563 - Tegangan sistem tinggi/rendah", "P0620 - Sirkuit pengisian"],
        "gejala": "Volt turun saat jalan (11.8V), lampu aki menyala, aki cepat habis.",
        "diagnosis": "1) Ukur volt saat mesin hidup (harus 13.8-14.4V). 2) Cek belt alternator. 3) Cek regulator & dioda. 4) Servis/ganti alternator.",
    },
    "7": {
        "nama": "Injektor Kotor / Fuel Pump Lemah",
        "sistem": "Mesin - Bahan Bakar",
        "dtc": ["P0171 - Sistem terlalu miskin (Bank 1)"],
        "gejala": "Mesin kadang mati saat idle, Fuel Trim +20% ke atas, tarikan berat.",
        "diagnosis": "1) Cek Fuel Trim di Live Data. 2) Cek tekanan fuel pump. 3) Bersihkan/ganti injektor. 4) Ganti filter bensin.",
    },
    "8": {
        "nama": "Parasitic Drain (Kebocoran Arus)",
        "sistem": "Electrical - Kelistrikan",
        "dtc": ["- (tidak selalu ada DTC, aki tekor saat parkir)"],
        "gejala": "Aki habis padahal baru diganti, mobil susah starter setelah parkir semalam.",
        "diagnosis": "1) Ukur arus diam (harus <50mA). 2) Cabut fuse satu-satu. 3) Cek aksesoris tambahan (alarm, audio). 4) Cek short circuit.",
    },
    "9": {
        "nama": "EGR Macet / Tersumbat",
        "sistem": "Euro 4 - Emission (EGR)",
        "diesel": True,
        "dtc": ["P0401 - Insufficient EGR flow", "P0400 - Sistem EGR malfunction"],
        "gejala": "NOx tinggi, asap hitam, tenaga turun, torque drop.",
        "diagnosis": "1) Cek katup EGR & solenoid. 2) Bersihkan saluran EGR. 3) Cek sensor posisi EGR. 4) Test aliran EGR di live data.",
    },
    "10": {
        "nama": "Turbo VNT Macet / Leak",
        "sistem": "Euro 4 - Mesin (Turbo)",
        "diesel": True,
        "dtc": ["P0299 - Turbo underboost", "P0234 - Turbo overboost"],
        "gejala": "Boost turun (1.3 bar vs target 2.2 bar), tarikan berat, brebet.",
        "diagnosis": "1) Cek selang boost & intercooler leak. 2) Cek nozzle VNT stuck. 3) Cek sensor MAP/boost. 4) Cek wastegate.",
    },
    "11": {
        "nama": "Glow Plug Lemah",
        "sistem": "Electrical - Starter Dingin",
        "diesel": True,
        "dtc": ["P0671 - Glow plug control circuit", "P0672 - Glow plug circuit Bank 1"],
        "gejala": "Starter berat saat dingin, mesin langsam mulai, butuh starter berulang.",
        "diagnosis": "1) Ukur resistansi glow plug (0.5-2 ohms). 2) Cek relay glow plug. 3) Test current (8-12A). 4) Ganti glow plug.",
    },
    "12": {
        "nama": "Common Rail Pressure Drop",
        "sistem": "Mesin - Bahan Bakar (Euro 4)",
        "diesel": True,
        "dtc": ["P0087 - Rail pressure too low", "P0086 - Rail pressure too high"],
        "gejala": "Tenaga turun, mesin brebet, RPM tidak stabil.",
        "diagnosis": "1) Cek sensor pressure rail. 2) Cek pump fuel & injektor. 3) Cek filter bensin (3x penyaringan Deutro). 4) Cek injektor wasted.",
    },
}

# ------------------------------------------------------------
# MESIN SIMULASI
# ------------------------------------------------------------
class Simulasi:
    def __init__(self, kendaraan, skenario):
        self.k = kendaraan
        self.s = skenario
        self.mesin_on = False
        self.throttle = 0
        self.rpm = 0
        self.suhu = 30  # suhu awal (dingin)
        self.volt = 12.4
        self.kecepatan = 0
        self.boost = 0.0
        self.egr_flow = 0.0
        self.rail_pressure = 0.0
        self.glow_current = 0.0

    def step(self):
        """Satu detik simulasi."""
        k, s = self.k, self.s
        nama = s["nama"]
        self.boost = 0.0
        self.egr_flow = 0.0
        self.rail_pressure = 0.0
        self.glow_current = 0.0

        if not self.mesin_on:
            self.rpm = 0
            self.kecepatan = 0
            self.suhu = max(30, self.suhu - 1)
            # Volt diam
            if "Aki Lemah" in nama:
                self.volt = 11.2
            elif "Parasitic" in nama:
                self.volt = 11.8
            else:
                self.volt = 12.4
            if k.get("diesel"):
                self.glow_current = 11.0 if "Glow" in nama else 0.0
            return

        # Mesin hidup: RPM menuju target
        target_rpm = k["idle"] + (self.throttle / 100) * (k["rpm_max"] * 0.6)
        if "Misfire" in nama or "Common Rail" in nama:
            target_rpm += random.randint(-150, 150)  # tidak stabil
        self.rpm += (target_rpm - self.rpm) * 0.4
        self.kecepatan = int((self.rpm / k["rpm_max"]) * 120)

        # Suhu
        if "Overheat" in nama:
            self.suhu = min(118, self.suhu + 2)
        else:
            target_suhu = 88 + self.throttle * 0.05
            self.suhu += (target_suhu - self.suhu) * 0.05

        # Volt pengisian
        if "Alternator Rusak" in nama:
            self.volt = 11.8
        elif "Aki Lemah" in nama:
            self.volt = 13.2  # alternator menolong, tapi aki tetap lemah
        else:
            self.volt = 14.2

        # Diesel-spesifik (Euro 4)
        if k.get("diesel"):
            if "Turbo VNT" in nama:
                self.boost = 1.3
            else:
                self.boost = 0.5 + (self.throttle / 100) * 1.7 + random.uniform(0, 0.1)
            if "EGR" in nama:
                self.egr_flow = 3.0
            else:
                self.egr_flow = 12.0 + (self.throttle / 100) * 3.0 + random.uniform(0, 2)
            if "Common Rail" in nama:
                self.rail_pressure = 420.0
            else:
                self.rail_pressure = 800.0 + (self.throttle / 100) * 640.0 + random.uniform(0, 40)
            if "Glow" in nama:
                self.glow_current = 11.5 + random.uniform(-1, 2)
            else:
                self.glow_current = 0.0

    def data(self):
        s = self.s["nama"]
        o2 = round(random.uniform(0.2, 0.8), 2) if self.mesin_on else 0
        if "Sensor O2" in s:
            o2 = 0.10  # stuck
        fuel_trim = round(random.uniform(-3, 3), 1)
        if "Injektor" in s:
            fuel_trim = 22.5
        if "Sensor O2" in s:
            fuel_trim = 18.0
        data = {
            "RPM": int(self.rpm),
            "Kecepatan": self.kecepatan,
            "Suhu Mesin": int(self.suhu),
            "Tegangan Aki": round(self.volt, 1),
            "Throttle": self.throttle,
            "Sensor O2": o2,
            "Fuel Trim": fuel_trim,
            "Arus Diam": "450 mA (ABNORMAL)" if "Parasitic" in s and not self.mesin_on else "25 mA (normal)",
        }
        if self.k.get("diesel"):
            data["Boost VNT"] = round(self.boost, 1)
            data["EGR Flow"] = round(self.egr_flow, 1)
            data["Rail Pressure"] = int(self.rail_pressure)
            data["Glow Plug"] = round(self.glow_current, 1)
        return data

# ------------------------------------------------------------
# MULTI-AGENT AI (rule-based offline)
# ------------------------------------------------------------
def agent_mesin(sim):
    k = sim.k
    n = sim.s["nama"]
    lines = []
    sev = "OK"
    if not sim.mesin_on:
        lines.append(f"Mesin mati — idle 0 rpm, suhu {int(sim.suhu)}C.")
    else:
        lines.append(f"RPM stabil: {int(sim.rpm)} rpm (idle {k['idle']})")
        if sim.suhu > 110:
            lines.append(f"SUHU {int(sim.suhu)}C — OVERHEAT! Matikan mesin segera.")
            sev = "DANGER"
        elif sim.suhu > 98:
            lines.append(f"Suhu {int(sim.suhu)}C — mendekati batas (normal 85-95C).")
            sev = "WARN"
        else:
            lines.append(f"Suhu {int(sim.suhu)}C — dalam batas normal.")
        if "Misfire" in n:
            lines.append("RPM tidak stabil - misfire / busi / injektor kotor.")
            sev = "DANGER" if sev == "DANGER" else "WARN"
        if "Common Rail" in n:
            lines.append(f"Rail pressure {int(sim.rail_pressure)} bar — di bawah target; cek pump fuel / injektor.")
            sev = "DANGER"
    if k.get("diesel"):
        if "Turbo VNT" in n:
            lines.append(f"Boost VNT turun: {sim.boost:.1f} bar (normal 2.0-2.4). Cek selang boost, nozzle VNT, MAP.")
            sev = "DANGER"
        elif sim.mesin_on:
            lines.append(f"Boost VNT normal: {sim.boost:.1f} bar.")
        if "Glow" in n:
            lines.append(f"Glow plug current {sim.glow_current:.1f} A — abnormal cold cranking. Cek resistansi & relay.")
            sev = "DANGER" if sev == "DANGER" else "WARN"
    return {"nama": "Agent Mesin", "icon": "⚙️", "lines": lines, "severity": sev}

def agent_emisi(sim):
    k = sim.k
    n = sim.s["nama"]
    lines = []
    sev = "OK"
    if not k.get("diesel"):
        lines.append("Kendaraan bensin — sistem Euro 4 (EGR/DOC) tidak berlaku. Fokus O2 & Fuel Trim.")
        if "Sensor O2" in n:
            lines.append("O2 stuck di 0.10V — cek sirkuit sensor & pemanas.")
            sev = "WARN"
        if "Injektor" in n:
            lines.append("Fuel Trim +22% — sistem terlalu miskin, bersihkan injektor.")
            sev = "DANGER" if sev == "DANGER" else "WARN"
        return {"nama": "Agent Emission", "icon": "💨", "lines": lines, "severity": sev}
    lines.append("Kendaraan diesel Euro 4 — EGR + DOC, VNT Turbo, Common Rail, EDU.")
    if "EGR" in n:
        lines.append(f"Aliran EGR {sim.egr_flow:.1f}% (normal 10-25%) — katup EGR macet/tersumbat.")
        lines.append("Tindakan: bersihkan saluran EGR, cek solenoid & sensor posisi EGR.")
        sev = "DANGER"
    else:
        lines.append(f"Aliran EGR normal: {sim.egr_flow:.1f}%.")
    lines.append("Monitor NOx/CO saat operasi — harus dalam batas Euro 4 (≤1.0 g/kWh NOx, ≤0.65 g/kWh CO).")
    if "Turbo VNT" in n:
        lines.append("VNT macet → boost turun → emisi tidak stabil.")
        sev = "DANGER"
    if "Common Rail" in n:
        lines.append("Rail pressure drop → pembakaran tidak lengkap → CO/HC tinggi.")
        sev = "DANGER"
    return {"nama": "Agent Emission", "icon": "💨", "lines": lines, "severity": sev}

def agent_elec(sim):
    k = sim.k
    n = sim.s["nama"]
    lines = []
    sev = "OK"
    if not sim.mesin_on:
        lines.append(f"Aki diam: {sim.volt:.1f} V")
        if sim.volt < 12.0:
            lines.append("Aki lemah — <12.0V saat diam (normal 12.4-12.6V). Uji beban & ganti bila <11.5V.")
            sev = "DANGER"
        elif sim.volt < 12.4:
            lines.append(f"Aki kurang — borderline {sim.volt:.1f}V. Isi ulang & cek terminal.")
            sev = "WARN"
        else:
            lines.append("Aki dalam batas normal.")
        if "Parasitic" in n:
            lines.append("Arus diam 450 mA (normal <50 mA) — parasitic drain! Cabut fuse satu-satu.")
            sev = "DANGER"
        if k.get("diesel") and "Glow" in n:
            lines.append(f"Glow plug pull: {sim.glow_current:.1f} A saat cold start — abnormal.")
            sev = "DANGER" if sev == "DANGER" else "WARN"
    else:
        lines.append(f"Mesin hidup: tegangan {sim.volt:.1f} V")
        if sim.volt < 13.5:
            lines.append("Alternator gagal mengisi — target 13.8-14.4V. Cek belt, regulator, dioda.")
            sev = "DANGER"
        else:
            lines.append("Alternator mengisi normal.")
        if "Aki Lemah" in n:
            lines.append(f"Aki lemah tapi alternator membantu ({sim.volt:.1f}V) — tapi starter tetap berat. Ganti aki.")
            sev = "DANGER"
    lines.append(f"Status starter: {'Cranking OK' if sim.mesin_on else '-'}")
    return {"nama": "Agent Electrical", "icon": "⚡", "lines": lines, "severity": sev}

def agent_rekom(findings):
    dangers = [f for f in findings if f["severity"] == "DANGER"]
    warns = [f for f in findings if f["severity"] == "WARN"]
    lines = []
    sev = "OK"
    if dangers:
        sev = "DANGER"
        lines.append("BAHAYA: " + ", ".join(f["nama"] for f in dangers) + " menemukan masalah kritis.")
    elif warns:
        sev = "WARN"
        lines.append("PERHATIAN: " + ", ".join(f["nama"] for f in warns) + " menemukan masalah signifikan.")
    else:
        lines.append("Semua agent melaporkan kondisi sehat.")
    lines.append("Prioritas tindakan (urut):")
    n = 1
    for f in dangers + warns:
        lines.append(f"#{n} [{f['nama']}] {f['lines'][-1] if f['lines'] else ''}")
        n += 1
    if not dangers and not warns:
        lines.append("1. Lakukan servis berkala: ganti oli, cek filter, periksa selang & kabel.")
    return {"nama": "Agent Rekomendasi", "icon": "🩺", "lines": lines, "severity": sev}

def agent_laporan(sim, findings):
    overall = [f["severity"] for f in findings]
    sev = "DANGER" if "DANGER" in overall else ("WARN" if "WARN" in overall else "OK")
    d = time.strftime("%A, %d %B %Y", time.localtime())
    lines = [
        f"LAPORAN MULTI-AGENT AI — {sim.k['nama']}",
        f"Tanggal: {d} | Skenario: {sim.s['nama']} | Kondisi: {'Mesin HIDUP' if sim.mesin_on else 'Mesin MATI'}",
        f"Data: RPM {int(sim.rpm)} | Suhu {int(sim.suhu)}C | Aki {sim.volt:.1f}V | Speed {sim.kecepatan} km/j",
    ]
    if sim.k.get("diesel"):
        lines.append(f"Diesel Euro 4: Boost {sim.boost:.1f} bar | EGR {sim.egr_flow:.1f}% | Rail {int(sim.rail_pressure)} bar | Glow {sim.glow_current:.1f} A")
    lines.append("")
    lines.append("FINDINGS AGENT:")
    for f in findings:
        lines.append(f"[{f['icon']} {f['nama']}] — {f['severity']}")
    lines.append("")
    lines.append("PRIORITAS TINDAKAN:")
    rekom = next((f for f in findings if f["nama"] == "Agent Rekomendasi"), None)
    if rekom:
        for l in rekom["lines"][1:]:
            lines.append("  • " + l)
    lines.append("")
    lines.append("⚠️ Simulasi offline — verifikasi di kendaraan nyata sebelum tindakan.")
    return {"nama": "Agent Laporan", "icon": "📋", "lines": lines, "severity": sev}

def collect_findings(sim):
    f_mesin = agent_mesin(sim)
    f_emisi = agent_emisi(sim)
    f_elec = agent_elec(sim)
    f_rekom = agent_rekom([f_mesin, f_emisi, f_elec])
    f_laporan = agent_laporan(sim, [f_mesin, f_emisi, f_elec, f_rekom])
    return {"mesin": f_mesin, "emisi": f_emisi, "elec": f_elec, "rekom": f_rekom, "laporan": f_laporan}

def run_agent(sim, agent_id):
    f = collect_findings(sim)
    if agent_id == "mesin":
        return f["mesin"]
    if agent_id == "emisi":
        return f["emisi"]
    if agent_id == "elec":
        return f["elec"]
    if agent_id == "rekom":
        return f["rekom"]
    if agent_id == "laporan":
        return f["laporan"]

def severity_label(sev):
    return {"OK": "🟢 AMAN", "WARN": "🟡 PERHATIAN", "DANGER": "🔴 BAHAYA"}.get(sev, sev)

# ------------------------------------------------------------
# PROGRAM UTAMA (CLI)
# ------------------------------------------------------------
def main():
    print("=" * 60)
    print("  SIMULATOR KENDARAAN + MULTI-AGENT AI")
    print("  Mesin • Electrical • Euro 4 (Hino Deutro)")
    print("  Latihan diagnosis tanpa kendaraan asli")
    print("=" * 60)

    print("\nPILIH KENDARAAN:")
    for kode, v in KENDARAAN.items():
        marker = "DIESEL " if v.get("diesel") else ""
        print(f"  {kode}. [{marker:7}] {v['nama']} - {v['tipe']} | {v['mesin']}")

    pilih_k = input(f"\nPilih kendaraan (1-{len(KENDARAAN)}): ").strip()
    kendaraan = KENDARAAN.get(pilih_k)
    if not kendaraan:
        print("Pilihan tidak valid.")
        return

    print(f"\nKendaraan: {kendaraan['nama']}")
    print(f"OBD2: {kendaraan['obd2']}")
    if kendaraan.get("diesel"):
        print(f"Diesel Euro 4: EGR + DOC, VNT Turbo, Common Rail, EDU")

    # Filter skenario sesuai kendaraan
    skenario_list = {k: v for k, v in SKENARIO.items() if not v.get("diesel") or kendaraan.get("diesel")}
    print("\nPILIH SKENARIO:")
    for kode, v in skenario_list.items():
        marker = "DIESEL " if v.get("diesel") else ""
        print(f"  {kode}. [{marker:7}] {v['nama']} [{v['sistem']}]")

    pilih_s = input(f"\nPilih skenario (1-{max(skenario_list.keys())}): ").strip()
    skenario = skenario_list.get(pilih_s)
    if not skenario:
        print("Pilihan tidak valid.")
        return

    print(f"\nSkenario: {skenario['nama']}")
    print(f"Gejala: {skenario['gejala']}")

    sim = Simulasi(kendaraan, skenario)

    while True:
        print("\n" + "-" * 60)
        print("  1. Nyalakan / Matikan Mesin")
        print("  2. Atur Gas (Throttle) 0-100%")
        print("  3. Lihat Live Data (5 detik)")
        print("  4. Baca DTC")
        print("  5. Lihat Diagnosis & Langkah Perbaikan")
        print("  6. 🤖 Multi-Agent Tugas")
        print("  0. Keluar")
        pilihan = input("Pilih (0-6): ").strip()

        if pilihan == "1":
            sim.mesin_on = not sim.mesin_on
            print(f"Mesin: {'HIDUP' if sim.mesin_on else 'MATI'}")
        elif pilihan == "2":
            try:
                sim.throttle = max(0, min(100, int(input("Throttle % (0-100): "))))
                print(f"Gas diatur ke {sim.throttle}%")
            except ValueError:
                print("Masukkan angka 0-100.")
        elif pilihan == "3":
            print("\nLive Data (5 detik):")
            for _ in range(5):
                sim.step()
                d = sim.data()
                print(" | ".join([f"{k}: {v}" for k, v in d.items()]))
                time.sleep(1)
        elif pilihan == "4":
            print("\n--- DTC ---")
            if skenario["dtc"]:
                for d in skenario["dtc"]:
                    print(f"  {d}")
            else:
                print("  Tidak ada DTC. Sistem sehat.")
        elif pilihan == "5":
            print(f"\n--- Diagnosis: {skenario['nama']} ---")
            print(f"Gejala: {skenario['gejala']}")
            print(f"Langkah: {skenario['diagnosis']}")
        elif pilihan == "6":
            multi_agent_menu(sim)
        elif pilihan == "0":
            print("Keluar dari simulator. Selamat belajar!")
            break
        else:
            print("Pilihan tidak dikenal.")

def multi_agent_menu(sim):
    while True:
        print("\n" + "=" * 60)
        print("  🤖 MULTI-AGENT AI — PILIH TUGAS")
        print("=" * 60)
        print("  1. 🌅 Cek Kondisi Hari Ini (Mesin + Electrical + Emission)")
        print("  2. 🔬 Diagnosis Kerusakan Aktif (semua agent + laporan)")
        print("  3. 💨 Cek Emission Euro 4 (diesel only)")
        print("  4. ⚡ Cek Electrical & Aki")
        print("  5. 📋 Laporan Servis Berkala (semua agent)")
        print("  0. Kembali ke menu utama")
        pilihan = input("Pilih (0-5): ").strip()

        tasks = {
            "1": ("Cek Kondisi Hari Ini", ["mesin", "elec", "emisi", "rekom"]),
            "2": ("Diagnosis Kerusakan Aktif", ["mesin", "emisi", "elec", "rekom", "laporan"]),
            "3": ("Cek Emission Euro 4", ["emisi", "rekom", "laporan"]),
            "4": ("Cek Electrical & Aki", ["elec", "rekom", "laporan"]),
            "5": ("Laporan Servis Berkala", ["mesin", "emisi", "elec", "rekom", "laporan"]),
        }

        if pilihan == "0":
            return
        if pilihan in tasks:
            label, agent_ids = tasks[pilihan]
            print(f"\n>>> TUGAS: {label}")
            print(f"Simulasi dimulai. Masih mesin {'HIDUP' if sim.mesin_on else 'MATI'}.")
            # Refresh: 3 ticks agar agent membaca data yang sudah "menetap"
            for _ in range(3):
                sim.step()
            findings = collect_findings(sim)
            for aid in agent_ids:
                f = findings[aid]
                print()
                print(f"  {f['icon']} [{f['nama']}] {severity_label(f['severity'])}")
                for l in f["lines"]:
                    print(f"      • {l}")
                time.sleep(0.5)
            rank = {"OK": 1, "WARN": 2, "DANGER": 3}
            worst = max((findings[aid]["severity"] for aid in agent_ids), key=lambda x: rank[x])
            print()
            print(f">>> 🏁 KONDISI KESELURUHAN: {severity_label(worst)} ({', '.join(agent_ids)})")
        else:
            print("Pilihan tidak dikenal.")

if __name__ == "__main__":
    main()
