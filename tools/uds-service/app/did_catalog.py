"""
BengkelFlow DID Catalog — sinkron dengan data.js ECU_PROFILE (16 tipe)
Sumber: udsoncan DataIdentifier + Toyota/Hino/Mitsubishi/Hyundai/Gesits custom
Aman: MIT, tidak copy proprietary DB — hanya mapping DID publik + custom BengkelFlow
"""
from typing import Dict, Any

# Standard UDS DIDs (ISO 14229, SAE J1979 mode 09 mapping via 0x22)
STD_DIDS = {
    0xF190: {"name": "VIN", "codec": "ascii:17", "ecu": "ECM/BCM", "desc": "Vehicle Identification Number"},
    0xF18C: {"name": "ECU_SERIAL", "codec": "ascii", "ecu": "ECM", "desc": "ECU Serial Number"},
    0xF1A0: {"name": "CALIBRATION_ID", "codec": "hex", "ecu": "ECM", "desc": "Calibration ID"},
    0x010C: {"name": "RPM", "codec": "rpm", "ecu": "ECM", "desc": "Engine RPM (Mode 01 0C via 22)"},
    0x010D: {"name": "SPEED", "codec": "speed", "ecu": "ECM", "desc": "Vehicle Speed"},
    0x0105: {"name": "ECT", "codec": "temp", "ecu": "ECM", "desc": "Engine Coolant Temp"},
    0x0146: {"name": "AMBIENT_TEMP", "codec": "temp", "ecu": "ECM", "desc": "Ambient Temperature"},
}

# Custom BengkelFlow DIDs — untuk setting menu (0x2E) & HV (0x22 FECx)
CUSTOM_DIDS: Dict[int, Dict[str, Any]] = {
    # --- BCM Alphard 750/758 (Toyota AH30/40) ---
    0xF121: {"name": "Headlight_Type", "codec": "enum:HALOGEN/LED/LED_AFS", "ecu": "BCM 750", "tipe": ["alphard","alphard-hybrid"], "writable": True, "requires_sa": True, "note": "B1244 fix — HALOGEN→LED_AFS butuh 0x27 seed/key"},
    0xF122: {"name": "DRL_Enable", "codec": "bool", "ecu": "BCM 750", "tipe": ["alphard","alphard-hybrid"], "writable": True},
    0xF123: {"name": "Welcome_Light", "codec": "bool", "ecu": "BCM 750", "tipe": ["alphard"], "writable": True},
    0xF124: {"name": "Auto_Light_Sensitivity", "codec": "u8 1-5", "ecu": "BCM 750", "tipe": ["alphard","alphard-hybrid"], "writable": True},
    0xF125: {"name": "AFS_Offset", "codec": "s16", "ecu": "AFS 7A0", "tipe": ["alphard","alphard-hybrid","suv"], "writable": True, "note": "B1273 leveling — routine 31 02 02 setelah write"},
    # --- HV Hybrid/EV (Prius 201.6V, Alphard Hybrid 259V, Wuling 115V, Ioniq 352V) ---
    0xFEC0: {"name": "HV_SOC", "codec": "u8 pct", "ecu": "HV 7E2/7EA", "tipe": ["mobil-hybrid","alphard-hybrid","mobil-listrik","motor-listrik"], "writable": False, "note": "SOC 0-100% via 22 FEC0"},
    0xFEC1: {"name": "HV_SOH", "codec": "u8 pct", "ecu": "HV 7E2", "tipe": ["mobil-hybrid","alphard-hybrid"], "writable": False},
    0xFEC2: {"name": "HV_Voltage", "codec": "u16 /10 V", "ecu": "HV 7E2", "tipe": ["mobil-hybrid","alphard-hybrid","mobil-listrik"], "writable": False, "note": "201.6V Prius / 259.1V AH30 / 115.2V Wuling / 352.8V Ioniq"},
    0xFEC3: {"name": "HV_Current", "codec": "s16 /10 A", "ecu": "HV 7E2", "tipe": ["mobil-hybrid","alphard-hybrid","mobil-listrik"], "writable": False},
    0xFEC4: {"name": "HV_Delta_mV", "codec": "u16 mV", "ecu": "HV 7E2", "tipe": ["mobil-hybrid","alphard-hybrid"], "writable": False, "note": "Cell delta — threshold 30mV; >85mV = P0A80"},
    0xFEC5: {"name": "HV_Temp_Max", "codec": "s8 C", "ecu": "HV 7E2", "tipe": ["mobil-hybrid"], "writable": False},
    0xFEC6: {"name": "HV_Cycles", "codec": "u16", "ecu": "BMS 7E3", "tipe": ["mobil-hybrid","mobil-listrik"], "writable": False},
    # --- Diesel / Turbo ---
    0xFED0: {"name": "Turbo_Boost_bar", "codec": "u16 /100 bar", "ecu": "ECM-D 7E0", "tipe": ["mobil-diesel","truk-ringan","truk-berat"], "writable": False, "note": "P0299 underboost detection"},
    0xFED1: {"name": "DPF_Soot_pct", "codec": "u8 pct", "ecu": "DPF 7E4", "tipe": ["mobil-diesel","truk-ringan","truk-berat"], "writable": False},
    0xFED2: {"name": "EGR_Position_pct", "codec": "u8 pct", "ecu": "EGR 7E5", "tipe": ["mobil-diesel","truk-berat","bus"], "writable": False},
    0xFED3: {"name": "Rail_Pressure_bar", "codec": "u16 bar", "ecu": "ECM-D 7E0", "tipe": ["mobil-diesel","pickup","truk-berat"], "writable": False, "note": "P0087 low rail"},
    # --- Khusus ---
    0xFEE0: {"name": "Siren_Relay", "codec": "bool", "ecu": "BCM 750", "tipe": ["ambulance"], "writable": True, "requires_sa": False, "note": "B1215 relay test — routine 31"},
    0xFEE1: {"name": "IPC_Status", "codec": "bool", "ecu": "IPC", "tipe": ["angkot"], "writable": False, "note": "U0155 lost comm"},
}

# Routine IDs (0x31)
ROUTINE_CATALOG = {
    0x0201: {"name": "Alternator_Test", "ecu": "ECM 18DAF1DB", "tipe": ["truk-ringan"], "control": "start/stop", "note": "P0620 — startRoutine"},
    0x0202: {"name": "AFS_Leveling_Calibration", "ecu": "AFS 7A0", "tipe": ["alphard","alphard-hybrid"], "control": "start", "requires_sa": True, "note": "B1273 — must after Headlight_Type write, ignition ON, vehicle stationary"},
    0x0203: {"name": "HV_Balancing", "ecu": "HV 7E2", "tipe": ["mobil-hybrid","alphard-hybrid"], "control": "start", "note": "P0A80 delta >30mV"},
    0x0204: {"name": "DPF_Regeneration", "ecu": "DPF 7E4", "tipe": ["mobil-diesel"], "control": "start", "note": "P0401 soot >80%"},
    0x0205: {"name": "Turbo_VNT_Learn", "ecu": "ECM-D 7E0", "tipe": ["mobil-diesel","truk-ringan"], "control": "start"},
    0x0206: {"name": "EGR_Learn", "ecu": "EGR 7E5", "tipe": ["mobil-diesel","truk-berat"], "control": "start"},
    0x0207: {"name": "Idle_Learn", "ecu": "ECM 7E0", "tipe": ["motor"], "control": "start", "note": "P0507 — throttle body learn"},
    0x0208: {"name": "SOC_Calibration", "ecu": "BMS 7E3", "tipe": ["mobil-listrik"], "control": "start", "note": "Wuling/Ioniq SOC drift"},
}

# NRC mapping — sinkron dengan udsoncan ResponseCode
NRC_GUIDE = {
    0x31: "requestOutOfRange — DID/Routine tidak support di varian/session ini",
    0x33: "securityAccessDenied — butuh 0x27 unlock dulu",
    0x22: "conditionsNotCorrect — ignition/voltage/vehicle state belum memenuhi",
    0x13: "incorrectMessageLengthOrInvalidFormat — panjang data salah",
    0x7F: "serviceNotSupportedInActiveSession — ganti ke extended session 0x10 0x03",
}

def all_dids():
    return {**STD_DIDS, **CUSTOM_DIDS}

def dids_for_tipe(tipe: str):
    out = {}
    for did, meta in CUSTOM_DIDS.items():
        if tipe in meta.get("tipe", []):
            out[did] = meta
    # STD selalu tersedia
    out.update(STD_DIDS)
    return out

def routines_for_tipe(tipe: str):
    return {rid: m for rid, m in ROUTINE_CATALOG.items() if tipe in m["tipe"]}
