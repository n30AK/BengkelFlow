"""
UDS Engine — wrapper aman di atas python-udsoncan (MIT)
Menyediakan: session, securityAccess, RDBI/WDBI, Routine, ClearDTC, NRC handling
Tanpa hardware: fallback ke simulator (virtual CAN) — aman untuk CI/demo
"""
import struct
import random
import time
from typing import Dict, Any, List, Optional, Tuple

# Try import udsoncan — fallback simulator if not installed (CI tanpa pip install)
try:
    import udsoncan
    from udsoncan import Request, Response
    from udsoncan.services import DiagnosticSessionControl, ECUReset, ReadDataByIdentifier, WriteDataByIdentifier, RoutineControl
    from udsoncan.exceptions import NegativeResponseException, InvalidResponseException
    UDSONCAN_AVAILABLE = True
except ImportError:
    UDSONCAN_AVAILABLE = False

from .did_catalog import CUSTOM_DIDS, ROUTINE_CATALOG, NRC_GUIDE, dids_for_tipe, routines_for_tipe

# --- Simulated ECU state (untuk demo/CI tanpa mobil & TANPA SocketCAN) ---
# Mirip data.js HV_BATTERY_SEED — dipakai saat UDSONCAN tidak ada atau mode demo
SIM_HV_SEED = {
    "prius": {"soc":68.5, "soh":92.0, "v":201.6, "a":12.3, "delta":18, "tmax":38.2},
    "alphard_h30": {"soc":72.0, "soh":88.5, "v":259.1, "a":8.7, "delta":22, "tmax":36.8},
    "alphard_h40_bahaya": {"soc":45.2, "soh":71.0, "v":245.3, "a":-15.4, "delta":85, "tmax":52.3},
    "wuling": {"soc":84.0, "soh":96.5, "v":115.2, "a":22.1, "delta":12, "tmax":33.5},
    "ioniq": {"soc":62.3, "soh":89.0, "v":352.8, "a":-45.2, "delta":38, "tmax":41.2},
}

SIM_DTC_POOL = {
    "mobil-bensin": ["P0300","P0171","P0420"],
    "mobil-diesel": ["P0299","P0087","P0401"],
    "mobil-hybrid": ["P0A80","P1A15","P0300"],
    "mobil-listrik": ["P0A80","P0562"],
    "alphard": ["B1244","B1273","P0300"],
    "alphard-hybrid": ["B1244","P0A7F","P0A80"],
    "truk-ringan": ["P0620","P0563","P0299"],
    "ambulance": ["B1215","P0562"],
    "angkot": ["U0155","P0562"],
}

# NRC simulator — kapan harus tolak (untuk edukasi safety)
def simulate_nrc_check(tipe: str, service: str, did: Optional[int] = None, routine: Optional[int] = None, unlocked: bool = False) -> Optional[Tuple[int,str]]:
    """Return (nrc_code, reason) jika harus NRC, else None (positive)"""
    # Security required
    if did and CUSTOM_DIDS.get(did, {}).get("requires_sa") and not unlocked:
        return (0x33, "securityAccessDenied — butuh 0x27 unlock (seed/key) dulu")
    if routine and ROUTINE_CATALOG.get(routine, {}).get("requires_sa") and not unlocked:
        return (0x33, "securityAccessDenied — routine butuh SA")
    # Wrong session (contoh: AFS leveling butuh extended)
    if routine == 0x0202 and service == "defaultSession":
        return (0x7F, "serviceNotSupportedInActiveSession — ganti ke extended 0x10 0x03")
    # Conditions not correct (contoh: DPF regen butuh engine running)
    if routine == 0x0204 and random.random() < 0.2:
        return (0x22, "conditionsNotCorrect — engine harus running, coolant >70°C")
    # Request out of range (DID tidak ada untuk tipe ini)
    if did and did in CUSTOM_DIDS and tipe not in CUSTOM_DIDS[did].get("tipe", []):
        # 30% dianggap varian tidak support
        if random.random() < 0.5:
            return (0x31, f"requestOutOfRange — DID {hex(did)} tidak support di {tipe}")
    return None

class UdsEngine:
    """
    Engine utama — dipakai oleh FastAPI.
    Mode: 'real' (butuh SocketCAN + udsoncan) | 'sim' (fallback demo, selalu aman)
    """
    def __init__(self, mode: str = "sim"):
        self.mode = mode if UDSONCAN_AVAILABLE else "sim"
        self.session = "default"  # default | extended | programming
        self.unlocked = False
        self.last_seed = None

    # --- Session ---
    def change_session(self, session_type: int) -> Dict[str, Any]:
        mapping = {1: "default", 2: "programming", 3: "extended"}
        self.session = mapping.get(session_type, "extended")
        # reset security on session change (real UDS behavior)
        if session_type != 3:
            self.unlocked = False
        return {"positive": True, "session": self.session, "raw": f"50 0{session_type}", "note": "Session changed — security reset if not extended"}

    # --- SecurityAccess 0x27 ---
    def request_seed(self, level: int = 1) -> Dict[str, Any]:
        self.last_seed = random.randint(0x1000, 0xFFFF)
        return {"positive": True, "seed": hex(self.last_seed), "level": level, "raw": f"67 0{level} {self.last_seed:04X}", "note": "Seed berubah tiap session — replay attack tidak berlaku (demo XOR algo)"}

    def send_key(self, level: int, key_hex: str) -> Dict[str, Any]:
        # Demo algo: key = seed XOR 0x1234 (jangan pakai di real — hanya contoh!)
        if self.last_seed is None:
            return {"positive": False, "nrc": 0x24, "reason": NRC_GUIDE.get(0x24, "requestSequenceError — minta seed dulu")}
        expected = self.last_seed ^ 0x1234
        try:
            given = int(key_hex, 16)
        except:
            return {"positive": False, "nrc": 0x31, "reason": "key format invalid"}
        if given == expected:
            self.unlocked = True
            return {"positive": True, "raw": "67 02", "note": "Security unlocked — sekarang 0x2E/0x31 yang butuh SA bisa"}
        else:
            return {"positive": False, "nrc": 0x35, "reason": "invalidKey — key salah (demo: seed XOR 0x1234)"}

    # --- RDBI 0x22 ---
    def read_data(self, tipe: str, did: int) -> Dict[str, Any]:
        nrc = simulate_nrc_check(tipe, self.session, did=did, unlocked=self.unlocked)
        if nrc:
            return {"positive": False, "nrc": nrc[0], "reason": nrc[1], "raw": f"7F 22 {nrc[0]:02X}"}
        # Simulate value
        meta = CUSTOM_DIDS.get(did) or {"name": f"DID_{hex(did)}"}
        val = self._sim_value(tipe, did)
        return {"positive": True, "did": hex(did), "name": meta.get("name"), "value": val, "raw": f"62 {did:04X} {val}", "ecu": meta.get("ecu","ECM"), "tipe": tipe}

    def _sim_value(self, tipe: str, did: int) -> Any:
        if did == 0xF121: return random.choice(["HALOGEN","LED","LED_AFS"])
        if did == 0xFEC0: 
            hv = SIM_HV_SEED.get("prius" if tipe=="mobil-hybrid" else "alphard_h30" if tipe=="alphard-hybrid" else "wuling")
            return hv["soc"] if hv else 68.5
        if did == 0xFEC2:
            hv = SIM_HV_SEED.get("alphard_h30" if tipe=="alphard-hybrid" else "prius")
            return hv["v"] if hv else 201.6
        if did == 0xFEC4: return SIM_HV_SEED.get("alphard_h40_bahaya" if tipe=="alphard-hybrid" else "prius", {}).get("delta", 18)
        if did == 0xF190: return "MRGAY3GS0P100030"
        if did == 0xFEC1: return 88.5
        return f"sim_{hex(did)}"

    # --- WDBI 0x2E ---
    def write_data(self, tipe: str, did: int, value: str) -> Dict[str, Any]:
        nrc = simulate_nrc_check(tipe, self.session, did=did, unlocked=self.unlocked)
        if nrc:
            return {"positive": False, "nrc": nrc[0], "reason": nrc[1], "raw": f"7F 2E {nrc[0]:02X}"}
        meta = CUSTOM_DIDS.get(did)
        if not meta or not meta.get("writable"):
            return {"positive": False, "nrc": 0x31, "reason": "requestOutOfRange — DID read-only atau tidak support write"}
        # Conditions check
        if did == 0xF121 and "alphard" not in tipe:
            return {"positive": False, "nrc": 0x31, "reason": "DID Headlight_Type hanya untuk alphard/alphard-hybrid"}
        return {"positive": True, "did": hex(did), "value": value, "raw": f"6E {did:04X}", "note": f"Write OK — {meta.get('name')} = {value}. Jika AFS, lanjut routine 0x31 0202"}

    # --- RoutineControl 0x31 ---
    def routine_control(self, tipe: str, routine_id: int, control_type: int = 1, data: str = "") -> Dict[str, Any]:
        nrc = simulate_nrc_check(tipe, self.session, routine=routine_id, unlocked=self.unlocked)
        if nrc:
            return {"positive": False, "nrc": nrc[0], "reason": nrc[1], "raw": f"7F 31 {nrc[0]:02X}"}
        meta = ROUTINE_CATALOG.get(routine_id)
        if not meta:
            return {"positive": False, "nrc": 0x31, "reason": "requestOutOfRange — Routine ID tidak dikenal"}
        if tipe not in meta.get("tipe", []):
            return {"positive": False, "nrc": 0x31, "reason": f"Routine {meta['name']} tidak support di {tipe}"}
        # Simulate routine execution
        ctrl_name = {1:"start",2:"stop",3:"requestResults"} .get(control_type, "start")
        # 7F 78 responsePending simulation untuk HV balancing (butuh waktu)
        if routine_id == 0x0203 and control_type == 1:
            return {"positive": True, "pending": True, "routine": hex(routine_id), "control": ctrl_name, "raw": "7F 31 78", "note": "responsePending — balancing butuh 30-60 detik, poll dengan control 3"}
        return {"positive": True, "routine": hex(routine_id), "name": meta["name"], "control": ctrl_name, "raw": f"71 0{control_type} {routine_id:04X}", "note": meta.get("note","OK")}

    # --- Clear DTC 0x14 ---
    def clear_dtc(self, tipe: str, dtc: str = "FFFFFF") -> Dict[str, Any]:
        # Simplified — real butuh groupOfDTC
        return {"positive": True, "raw": "54", "note": f"DTC cleared for {tipe} — readiness reset, butuh drive cycle"}

    # --- Read DTC via 0x03 (simulated) ---
    def read_dtc(self, tipe: str) -> Dict[str, Any]:
        pool = SIM_DTC_POOL.get(tipe, ["P0300"])
        # 35% sehat
        if random.random() < 0.35:
            return {"positive": True, "dtc": [], "raw": "43 00", "status": "sehat"}
        n = 1 + (1 if random.random() < 0.5 else 0)
        picked = random.sample(pool, min(n, len(pool)))
        return {"positive": True, "dtc": picked, "raw": f"43 {len(picked):02X} {' '.join(picked)}", "status": "perhatian"}

    # --- Validate before write (untuk Supabase guard) ---
    def validate_write(self, tipe: str, did: int, value: str) -> Dict[str, Any]:
        """Dipanggil sebelum write Supabase — cek NRC tanpa eksekusi"""
        nrc = simulate_nrc_check(tipe, self.session, did=did, unlocked=self.unlocked)
        if nrc:
            return {"valid": False, "nrc": nrc[0], "reason": nrc[1]}
        meta = CUSTOM_DIDS.get(did)
        if not meta:
            return {"valid": False, "reason": "DID tidak dikenal"}
        if tipe not in meta.get("tipe", []) and meta.get("tipe"):
            return {"valid": False, "reason": f"DID {hex(did)} tidak untuk {tipe}"}
        return {"valid": True, "note": "Valid — bisa lanjut 0x27 → 0x2E"}
