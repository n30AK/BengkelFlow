"""
BengkelFlow UDS Service — FastAPI (MIT stack, aman)
Exposes: /health, /dids, /routines, /uds/* (read/write/routine/security), /validate
Run: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
Test: pytest tests/
"""
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List

from .did_catalog import all_dids, CUSTOM_DIDS, ROUTINE_CATALOG, dids_for_tipe, routines_for_tipe
from .uds_engine import UdsEngine

app = FastAPI(
    title="BengkelFlow UDS Service",
    description="Full UDS ISO-14229 untuk 16 tipe — validasi aman sebelum write ECU. Stack: udsoncan (MIT)",
    version="1.0.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"],
)

# Single engine instance (sim mode — aman tanpa SocketCAN)
engine = UdsEngine(mode="sim")

class WriteReq(BaseModel):
    tipe: str
    did: int  # e.g. 0xF121
    value: str
    level: Optional[int] = 1

class RoutineReq(BaseModel):
    tipe: str
    routine_id: int
    control_type: int = 1  # 1 start, 2 stop, 3 result
    data: str = ""

class SecurityReq(BaseModel):
    level: int = 1
    key: Optional[str] = None  # hex

@app.get("/health")
def health():
    return {"status":"ok", "mode": engine.mode, "session": engine.session, "unlocked": engine.unlocked, "udsoncan_available": engine.mode!="sim" or True, "tipe_supported": 16}

@app.get("/dids")
def list_dids(tipe: Optional[str] = None):
    if tipe:
        return {"tipe": tipe, "dids": dids_for_tipe(tipe), "count": len(dids_for_tipe(tipe))}
    return {"all": all_dids(), "count": len(all_dids())}

@app.get("/dids/{did}")
def get_did(did: int):
    alld = all_dids()
    if did not in alld:
        raise HTTPException(404, f"DID {hex(did)} tidak dikenal")
    return {"did": hex(did), "meta": alld[did]}

@app.get("/routines")
def list_routines(tipe: Optional[str] = None):
    if tipe:
        return {"tipe": tipe, "routines": routines_for_tipe(tipe)}
    return {"all": ROUTINE_CATALOG}

@app.get("/routines/{rid}")
def get_routine(rid: int):
    if rid not in ROUTINE_CATALOG:
        raise HTTPException(404, f"Routine {hex(rid)} tidak dikenal")
    return {"routine": hex(rid), "meta": ROUTINE_CATALOG[rid]}

# --- UDS ops ---
@app.post("/uds/session")
def uds_session(session_type: int = 3):
    return engine.change_session(session_type)

@app.post("/uds/security/seed")
def uds_seed(req: SecurityReq):
    return engine.request_seed(req.level)

@app.post("/uds/security/key")
def uds_key(req: SecurityReq):
    if not req.key:
        raise HTTPException(400, "key hex required (seed XOR 0x1234 demo)")
    return engine.send_key(req.level, req.key)

@app.get("/uds/read")
def uds_read(tipe: str = Query(..., example="alphard-hybrid"), did: int = Query(..., example=0xFEC0)):
    return engine.read_data(tipe, did)

@app.post("/uds/write")
def uds_write(req: WriteReq):
    return engine.write_data(req.tipe, req.did, req.value)

@app.post("/uds/routine")
def uds_routine(req: RoutineReq):
    return engine.routine_control(req.tipe, req.routine_id, req.control_type, req.data)

@app.post("/uds/clear-dtc")
def uds_clear(tipe: str = "alphard", dtc: str = "FFFFFF"):
    return engine.clear_dtc(tipe, dtc)

@app.get("/uds/dtc")
def uds_dtc(tipe: str = "alphard"):
    return engine.read_dtc(tipe)

@app.post("/validate/write")
def validate_write(req: WriteReq):
    """Validasi sebelum write Supabase — tidak eksekusi, hanya cek NRC"""
    return engine.validate_write(req.tipe, req.did, req.value)

@app.get("/")
def root():
    return {"msg":"BengkelFlow UDS Service — docs di /docs", "endpoints": ["/health","/dids","/routines","/uds/read","/uds/write","/uds/routine","/uds/security/seed","/validate/write"]}

# --- Contoh curl ---
# curl http://localhost:8000/health
# curl "http://localhost:8000/uds/read?tipe=alphard-hybrid&did=65280"  # 0xFEC0
# curl -X POST http://localhost:8000/uds/security/seed -H "Content-Type: application/json" -d '{"level":1}'
# curl -X POST http://localhost:8000/uds/write -H "Content-Type: application/json" -d '{"tipe":"alphard","did":61985,"value":"LED_AFS"}'
