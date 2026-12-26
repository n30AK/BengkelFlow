# NOTICE — Lisensi Third-Party BengkelFlow

BengkelFlow mengintegrasikan lib open-source **aman (MIT / Apache-2.0)** berikut. Tidak ada GPL yang dibundle.

## MIT
- **pylessard/python-udsoncan** (MIT) — https://github.com/pylessard/python-udsoncan — UDS ISO-14229 client. Digunakan di `tools/uds-service/app/uds_engine.py` & `did_catalog.py` (wrapper & DID mapping). Sertakan `LICENSE` asli di distribusi.
- **eltonvs/kotlin-obd-api** (MIT) — https://github.com/eltonvs/kotlin-obd-api — Kotlin OBD-II (ELM327) lightweight. Dipakai via `apps/android/app/src/main/java/com/bengkelflow/mekanik/ObdLibWrapper.kt` (reflection wrapper, fallback ke `ObdParser`). Jika build tanpa JitPack, fallback tetap jalan.
- **mdabrowski1990/uds (py-uds)** (MIT) — https://github.com/mdabrowski1990/uds — next-gen multi-bus UDS (opsional, uncomment di `tools/uds-service/requirements.txt`).
- **qadanm/elmulator** (MIT) — https://github.com/qadanm/elmulator — ELM327 simulator BLE+TCP. Scenario di `tools/elmulator-scenarios/scenarios/*.json` hand-written clean-room SAE J1979.
- **PitLogger/elm327-emulator** (MIT) — https://github.com/PitLogger/elm327-emulator — ESP32 ELM327 emulator (hardware opsional).

## Apache-2.0
- **aL0NEW0LF/obd-kotlin** (Apache-2.0) — referensi arsitektur alternatif untuk `obd-core` (tidak dibundle langsung, hanya pola).
- **acpdk/obdnex** (MIT) + **hardbyte/python-can**, **pylessard/can-isotp** (MIT) — transport layer.

## Tidak dibundle (hanya referensi, karena GPL/NC)
- `brendan-w/python-OBD` (GPL v2) — hanya rumus `((A*256)+B)/4` dipelajari, tidak dicopy.
- `ELM327-emulator` (Python, CC-BY-NC-SA 4.0) — non-komersial, tidak dibundle. Diganti `elmulator` MIT.
- `cedricp/ddt4all` (GPL-3.0) — lab only.

## Atribusi
Setiap distribusi APK / Pages yang mengandung lib di atas wajib menyertakan file ini + LICENSE masing-masing lib di `assets/licenses/`.
