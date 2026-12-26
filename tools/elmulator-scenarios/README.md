# elmulator Scenarios — BengkelFlow 16 Tipe (MIT, tanpa mobil)

Pakai `qadanm/elmulator` (MIT) untuk test tanpa mobil. Setiap scenario = JSON fixture (request/reply) + delay + chunking.

## Install
```bash
pip install elmulator
# atau via Swift: swift run elmulator
```

## Jalankan satu scenario (TCP — untuk Android WiFi transport)
```bash
elmulator serve scenarios/alphard_hybrid_b1244.scenario.json --port 35000
# di Android: WiFi transport point ke 127.0.0.1:35000 (emulator) atau 10.0.2.2:35000 (AVD)
```

## Jalankan semua di CI ( lihat .github/workflows/uds-tests.yml )
`elmulator serve` + `pytest tools/uds-service/tests` jalan bareng.

## Scenario Map
- `alphard_b1244.json` — BCM 750 Headlight_Type HALOGEN → LED_AFS (butuh 0x27, NRC 0x33 test)
- `alphard_hybrid_hv.json` — HV SOC/SOH/Voltage + P0A7F/P0A80 + balancing 31 0203
- `mobil_diesel_dpf.json` — P0401/P0299 + DPF 0x0204
- `truk_ringan_alternator.json` — P0620 + routine 0x0201
- `ambulance_siren.json` — B1215
- `angkot_harness.json` — U0155
- plus `*_sehat.json` untuk 35% healthy case

## Generate
Edit `generate.py` lalu `python generate.py` — produce semua 16 tipe.

## Lisensi
MIT — semua scenario hand-written, clean-room SAE J1979.
