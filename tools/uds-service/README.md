# BengkelFlow UDS Service — Full UDS 16 Tipe (MIT)

Microservice **FastAPI + python-udsoncan (MIT)** untuk validasi & simulasi UDS sebelum write ke ECU/Supabase. Aman: mode `sim` tanpa SocketCAN/hardware.

## Stack Aman
- `udsoncan 1.26.1` (MIT) — ISO-14229 client
- `python-can + can-isotp` — transport CAN 11bit 500k / J1939
- `FastAPI + pydantic` — API
- Fallback simulator (tanpa `udsoncan` pun jalan)

## 16 Tipe Support
`mobil-bensin, mobil-diesel, mobil-hybrid, mobil-listrik, suv, mpv, alphard, alphard-hybrid, motor, motor-listrik, pickup, truk-ringan, truk-berat, bus, ambulance, angkot`

## DID & Routine
Lihat `app/did_catalog.py` — sinkron dengan `apps/admin-dashboard/data.js`:
- `0xF121 Headlight_Type (BCM 750, SA required, B1244)` → `0xF125 AFS_Offset` → routine `0x0202 AFS Leveling`
- `0xFEC0-FEC6 HV Battery (SOC/SOH/Voltage/Delta)` → routine `0x0203 Balancing`
- `0xFED0-FED3 Diesel (Turbo/DPF/EGR/Rail)` → routines `0x0204 DPF Regen, 0x0205 Turbo Learn`
- `0xFEE0 Siren, 0xFEE1 IPC`

## Jalankan
```bash
cd tools/uds-service
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
# docs: http://localhost:8000/docs
```

## Test
```bash
pytest tests/ -v
python tests/test_uds.py  # tanpa pytest
```

## API Contoh
```bash
curl http://localhost:8000/health
curl "http://localhost:8000/uds/read?tipe=alphard-hybrid&did=65280" # 0xFEC0 SOC
curl -X POST http://localhost:8000/uds/security/seed -d '{"level":1}' -H "Content-Type: application/json"
# seed 0xABCD -> key = ABCD XOR 1234 = B9F9
curl -X POST http://localhost:8000/uds/security/key -d '{"level":1,"key":"B9F9"}' -H "Content-Type: application/json"
curl -X POST http://localhost:8000/uds/write -d '{"tipe":"alphard","did":61985,"value":"LED_AFS"}' -H "Content-Type: application/json"
curl -X POST http://localhost:8000/uds/routine -d '{"tipe":"alphard","routine_id":514,"control_type":1}' -H "Content-Type: application/json"
curl "http://localhost:8000/uds/dtc?tipe=mobil-diesel"
```

## Integrasi Supabase
Guard `POST /validate/write` dipakai sebelum `supabase/ecu_customization` insert — cegah NRC 0x33/0x31.

## Lisensi
MIT — `udsoncan` MIT, service ini MIT. Sertakan NOTICE jika bundle.
