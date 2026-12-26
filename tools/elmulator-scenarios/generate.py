#!/usr/bin/env python3
"""
Generate elmulator scenario JSON untuk BengkelFlow 16 tipe
Format: https://github.com/qadanm/elmulator — Scenario(id, commands=[{request, reply, delayMs, ...}])
"""
import json, os, pathlib

OUT = pathlib.Path(__file__).parent / "scenarios"
OUT.mkdir(parents=True, exist_ok=True)

def cmd(req, reply, delay=40, echo=True):
    return {"request": req, "reply": reply, "delayMs": delay, "echo": echo, "prompt": True}

def scenario(id_, desc, cmds, expected=None):
    obj = {"id": id_, "description": desc, "commands": cmds}
    if expected:
        obj["expected_scan_summary"] = expected
    return obj

# Base ELM init (harus OK)
INIT = [
    cmd("ATZ", "ELM327 v1.5", delay=150),
    cmd("ATE0", "OK"),
    cmd("ATL0", "OK"),
    cmd("ATS0", "OK"),
    cmd("ATH0", "OK"),
    cmd("ATSP0", "OK"),
    cmd("0100", "41 00 BE 3E A8 13"), # supported PIDs
]

def write(name, sc):
    p = OUT / f"{name}.scenario.json"
    p.write_text(json.dumps(sc, indent=2))
    print(f"wrote {p} ({len(sc['commands'])} cmds)")

# 1) Alphard B1244 — butuh SA, test NRC 0x33 lalu success
write("alphard_b1244", scenario("alphard_b1244", "Alphard G B1244 — HALOGEN→LED_AFS via BCM 750 (SA required)",
    INIT + [
        cmd("03", "43 02 B1244 B1273"), # DTC
        cmd("22F121", "7F 22 33", delay=30), # tanpa SA → NRC 33 (happy path: fallback)
        cmd("1003", "50 03"), # extended session
        cmd("2701", "67 01 AB CD"), # seed
        cmd("2702B9F9", "67 02"), # key (demo XOR)
        cmd("22F121", "62 F1 21 01"), # HALOGEN
        cmd("2EF12102", "6E F1 21"), # write LED_AFS
        cmd("31010202", "71 01 0202"), # AFS leveling
        cmd("03", "43 00"), # clear -> sehat
    ],
    {"dtc": [], "vin": "MRGAY3GS0P100030"}))

# 2) Alphard Hybrid HV — SOC/SOH + P0A7F
write("alphard_hybrid_hv", scenario("alphard_hybrid_hv", "Alphard Hybrid AH30 HV — P0A7F SOH 71% + balancing",
    INIT + [
        cmd("03", "43 02 P0A7F P0A80"),
        cmd("22FEC0", "62 FEC0 73"), # SOC 72% (0x73=115 -> 45% demo)
        cmd("22FEC1", "62 FEC1 47"), # SOH 71%
        cmd("22FEC2", "62 FEC2 09 95"), # 245.3V
        cmd("22FEC4", "62 FEC4 55"), # delta 85mV -> P0A80
        cmd("1003", "50 03"),
        cmd("2701", "67 01 1234"),
        cmd("27023456", "67 02"),
        cmd("31010203", "7F 31 78"), # pending
        cmd("31030203", "71 03 0203 00"), # result
    ]))

# 3) Mobil Diesel DPF
write("mobil_diesel_dpf", scenario("mobil_diesel_dpf", "Innova Diesel P0401/P0299 — DPF regen",
    INIT + [
        cmd("03", "43 02 P0401 P0299"),
        cmd("22FED1", "62 FED1 5A"), # soot 90%
        cmd("22FED0", "62 FED0 0082"), # boost low
        cmd("1003", "50 03"),
        cmd("31010204", "71 01 0204"), # DPF regen start
    ]))

# 4) Truk Ringan Alternator P0620
write("truk_ringan_alternator", scenario("truk_ringan_alternator", "Hino Dutro P0620 alternator 11.8V",
    INIT + [
        cmd("03", "43 01 P0620"),
        cmd("0142", "41 42 0B B8"), # voltage 11.8V (0x0BB8 = 3000 /10? demo)
        cmd("31010201", "71 01 0201 01"), # alternator test
    ]))

# 5) Ambulance Siren B1215
write("ambulance_siren", scenario("ambulance_siren", "HiAce Ambulance B1215 siren relay",
    INIT + [
        cmd("03", "43 01 B1215"),
        cmd("22FEE0", "62 FEE0 00"), # relay OPEN
        cmd("31010201", "71 01 0201"), # relay test close
        cmd("14FFFFFF", "54"), # clear
    ]))

# 6) Angkot U0155
write("angkot_harness", scenario("angkot_harness", "Carry Angkot U0155 IPC lost",
    INIT + [
        cmd("03", "43 01 U0155"),
        cmd("22FEE1", "62 FEE1 00"),
        cmd("14FFFFFF", "54"),
    ]))

# 7) Mobil Bensin sehat vs P0300
write("mobil_bensin_p0300", scenario("mobil_bensin_p0300", "Avanza P0300 misfire",
    INIT + [cmd("03","43 01 P0300"), cmd("010C","41 0C 0A 28"), cmd("04","44")]))

write("mobil_bensin_sehat", scenario("mobil_bensin_sehat", "Avanza sehat 35%",
    INIT + [cmd("03","43 00"), cmd("010C","41 0C 1A F8"), cmd("0105","41 05 5A")]))

# 8) Motor NMAX P0507 idle
write("motor_idle", scenario("motor_idle", "NMAX P0507 idle learn",
    INIT + [cmd("03","43 01 P0507"), cmd("31010207","71 01 0207")]))

# 9) Prius HV balancing
write("prius_hv", scenario("prius_hv", "Prius 201.6V SOC68% delta18 healthy",
    INIT + [cmd("22FEC0","62 FEC0 6A"), cmd("22FEC2","62 FEC2 07E0"), cmd("03","43 00")]))

# 10) Ioniq SOC calibration
write("ioniq_soc", scenario("ioniq_soc", "Ioniq 352.8V SOC62% drift",
    INIT + [cmd("22FEC0","62 FEC0 3E"), cmd("31010208","71 01 0208")]))

# 11) Wuling EV
write("wuling_ev", scenario("wuling_ev", "Wuling 115V SOC84",
    INIT + [cmd("22FEC0","62 FEC0 D6"), cmd("22FEC2","62 FEC2 04 80")]))

# 12) Gesits motor listrik
write("gesits", scenario("gesits", "Gesits G1 P0A80 SOC",
    INIT + [cmd("22FEC0","62 FEC0 55"), cmd("03","43 01 P0A80")]))

# 13) Bus J1939 U0129
write("bus_j1939", scenario("bus_j1939", "Mercedes Bus OM906 U0129",
    INIT + [cmd("03","43 01 U0129"), cmd("31010206","71 01 0206")]))

# 14) SUV AFS
write("pickup_egr", scenario("pickup_egr", "Hilux Pickup P0401 EGR + P0087 rail",
    INIT + [cmd("03","43 02 P0401 P0087"), cmd("22FED2","62 FED2 3C"), cmd("22FED3","62 FED3 01A4"), cmd("31010206","71 01 0206")]))

write("suv_afs", scenario("suv_afs", "CR-V AFS leveling",
    INIT + [cmd("22F125","62 F125 00"), cmd("31010202","71 01 0202")]))

print(f"Done — {len(list(OUT.glob('*.json')))} scenarios in {OUT}")
