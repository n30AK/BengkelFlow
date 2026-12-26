# Analisa Repo GitHub ECU — Aman untuk BengkelFlow (16 Tipe Multi-Brand Full UDS)

**Tanggal:** 2026-12-27 — untuk `BengkelFlow` (admin-dashboard + Android ELM327 + Supabase)
**Tujuan:** Memperdalam `baca semua data via OBD2/UDS (0x03/0x09/0x22) + reset 0x14 + setting 0x10/0x2E/0x31/0x27/0x11` untuk **SEMUA 16 tipe** (bukan hanya lampu Alphard), HV Hybrid/EV deepening, 16 ECU_PROFILE, DTC multi-brand.

---

## 1. Kriteria "Aman"

| Kriteria | Syarat BengkelFlow |
|---|---|
| **Lisensi** | MIT / Apache-2.0 → boleh komersial, tidak menular (copyleft). Hindari GPL v2/v3 & CC-BY-NC-SA jika app closed-source |
| **Maintenance** | Update < 6 bulan, CI hijau, issue dijawab, bukan ARCHIVED |
| **Security** | SECURITY.md, tidak hardcode key, timeout & NRC handling, tidak by-pass SecurityAccess |
| **Fungsi** | Cocok untuk ELM327 + UDS Full (0x10/22/2E/31/27) + DTC + Live + HV |
| **Platform** | Kotlin/Android (untuk `apps/android`) + Python/CAN (untuk tooling/test backend) |

---

## 2. Kandidat UTAMA — AMAN, DIREKOMENDASIKAN

### A. Python UDS (Backend / Referensi Protokol) — dua opsi MIT

#### 1) `pylessard/python-udsoncan` — **Rekomendasi #1 untuk Full UDS**
- **Stars:** ~800+ · **License:** MIT [GITHUB](https://github.com/pylessard/python-udsoncan) · **Python:** 3.7+ · **Release:** 1.26.1 (25 Jun 2026)
- **Scope:** Implementasi UDS ISO-14229-2020 lengkap client-side. Semua service yang BengkelFlow butuhkan ada: `0x10 DiagnosticSessionControl, 0x22 RDBI, 0x2E WDBI, 0x27 SecurityAccess (seed/key), 0x31 RoutineControl, 0x14 ClearDTC, 0x11 ECUReset`. Plus `DidCodec`, `MemoryLocation`, `DTC` object.
- **Transport:** `IsoTPSocketConnection` (SocketCAN `can0`), `PythonIsoTpConnection` (python-can + can-isotp), `SyncAioIsotpConnection (virtual)`, `J2534Connection` (Windows Tactrix/J2534).
- **Contoh BengkelFlow (BCM Alphard 750/758):**
  ```python
  conn = IsoTPSocketConnection('can0', isotp.Address(Normal_11bits, rxid=0x758, txid=0x750))
  with Client(conn, config=MyCar.config) as c:
      c.change_session(3) # extended
      c.unlock_security_access(1) # level 1 — algo XOR demo bisa diganti Toyota algo
      c.write_data_by_identifier(0xF190, 'HALOGEN->LED_AFS') # 0x2E
      c.routine_control(1, 0x0202) # 0x31 AFS leveling
  ```
- **Keamanan:** NRC (`0x7F 22 31` etc) di-handle via `NegativeResponseException` → cocok untuk tracer merah BengkelFlow. Logging via `udsoncan.setup_logging()`.
- **Integrasi:** Jadikan referensi DID/routine di `data.js` (`ECU_PROFILE`, `ECU_JOBS`) atau buat microservice Python `/tools/uds_service.py` untuk validasi setting sebelum push ke Supabase. MIT → bebas bundle.
- **Risiko:** Hanya client, no server simulation — tapi untuk BengkelFlow sudah cukup (kita client).

#### 2) `mdabrowski1990/uds` (`py-uds` di PyPI) — **Rekomendasi #2 Next-Gen**
- **Stars:** 145 · **License:** MIT · **PyPI:** `py-uds 5.0.0` (28 Sep 2026, Python 3.12+) · **Docs:** https://uds.readthedocs.io
- **Scope:** Arsitektur paling modern: support **CAN, Ethernet, LIN, FlexRay, K-Line + custom bus**, **client & server** (server planned), timing `N_As/N_Bs` detail, sniffer/decoder. Bandingkan: `python-udsoncan` hanya CAN & client.
- **Status implementasi:** UDS Messages/Packets, Segmentation, Client Simulation ✅ — Server & Sniffer planned. Artinya untuk BengkelFlow **CAN client** sudah production.
- **Security:** Punya `SECURITY.md`, CI + Security Scan badge, best-practices.
- **Integrasi:** Cocok jika nanti BengkelFlow butuh **simulasi ECU server** (untuk test tanpa mobil) atau pindah ke Ethernet/DoIP. API mirip `uds` package, bisa ganti `udsoncan` secara gradual.

> **Keputusan:** Pakai `python-udsoncan` sekarang (mature docs), siapkan migrasi ke `mdabrowski/uds` untuk server-simulation. Keduanya MIT → aman berdampingan.

---

### B. Kotlin / Android ELM327 — langsung drop-in ke `apps/android`

#### 3) `eltonvs/kotlin-obd-api` — **Paling Ringan, Paling Aman untuk Android**
- **License:** MIT · **Package:** `com.github.eltonvs:kotlin-obd-api:1.4.1` (JitPack)
- **Fitur:** Connection-agnostic (`InputStream/OutputStream`) → jalan di Bluetooth Classic, Wi-Fi, USB. Sudah ada command siap: `RPMCommand(), VINCommand(), TroubleCodesCommand()`, plus `ResetAdapterCommand(), SetEchoCommand(OFF)` dll — presis init sequence yang kita hardcode di `Em327Request.kt`.
- **Keamanan:** Serialized `Mutex` per-connection (tidak mixed AT response), `maxRetries*500ms` timeout — fix bug “semua AT gagal karena state CONNECTING” yang pernah di repo lain.
- **Integrasi BengkelFlow:**
  ```kotlin
  val conn = ObdDeviceConnection(btInput, btOutput)
  conn.run(ResetAdapterCommand())
  conn.run(SetEchoCommand(Switcher.OFF))
  // ganti parseRpm() manual kita dengan:
  val rpm = conn.run(RPMCommand()).value // sudah Pint-like
  ```
  Tetap pertahankan `DtcCatalog` 16 tipe kita, tapi parser raw `[P0300..B1273]` diganti `TroubleCodesCommand()` yang sudah handle `7F` NRC.
- **Risiko:** Hanya Mode 01/03/04/09. Untuk `0x22/0x2E/0x31` custom (HV SOC, BCM 750) perlu extend sendiri — tapi justru cocok: kita tetap kontrol DID `0xFEC0`.

#### 4) `aL0NEW0LF/obd-kotlin` — **Paling Lengkap (Kotlin Multiplatform)**
- **License:** Apache-2.0 · **Struktur:** `obd-core` (ELM327 driver + decoders + WiFi), `obd-android` (BT Classic+LE), `obd-simulator` (ELM327+ECU in-process)
- **Fitur:** Connect picker (paired BT, BLE scan, Wi-Fi `192.168.0.10:35000`, demo), recording + ReplayTransport, auto-reconnect 2 menit (trip tetap jalan), safety: **clear-code hanya jika explicitly enabled** + konfirmasi.
- **Kelebihan vs kotlin-obd-api:** Sudah ada simulator built-in → bisa test DTC `P0A7F`, `B1244` tanpa mobil, plus `obd-core` tanpa dependensi Android → unit test JVM murni (seperti `ObdParser` kita).
- **Lisensi Apache-2.0:** Komersial aman, wajib NOTICE tapi tidak copyleft.
- **Rekomendasi:** Jika mau **one-stop** (BT+LE+WiFi+simulator), pilih ini. Jika mau minimal, pilih `kotlin-obd-api`.

#### 5) `acpdk/obdnex` (`core/transport/data/app`) — **Referensi Arsitektur**
- **License:** MIT · **Modul:** `core` pure Kotlin (protocol), `transport` (BT/LE/WiFi/USB), `data` (Room), `app` Compose — sangat mirip struktur BengkelFlow yang kita mau.
- **Manfaat:** Contoh clean architecture untuk memecah `Em327Request.kt` (sekarang 175 baris campur parser) jadi `core/PidDecoder.kt` + `transport/BluetoothClassicTransport.kt` + `ObdViewModel` single source of truth. Bisa copy pattern tanpa copy code.

---

### C. Emulator / Testing — tanpa mobil & tanpa risiko merusak ECU

#### 6) `qadanm/elmulator` — **MIT, BLE+TCP, CI-ready**
- License MIT (vs `ELM327-emulator` yang CC-BY-NC-SA dilarang komersial). Mendukung BLE GATT (yang dipakai iOS Vgate/Veepeak) + TCP. Scenario = JSON fixture → bisa buat `scenarios/alphard_b1244.scenario.json` dan `p0a7f_hv.json` untuk 16 tipe. Bisa jalan di GitHub Actions tanpa hardware.

#### 7) `PitLogger/elm327-emulator` (ESP32) — **MIT, hardware kecil**
- ESP32 jadi ELM327 USB+BT Classic+BLE sekaligus + CAN transceiver SN65HVD230 (500 kbit 11bit). Sudah ada drive profile (speed 0-120 km/h) + recorded answers Hyundai i30 N & Toyota bZ4X via `ATSH` — cara yang persis kita pakai untuk `750/758` vs `7E2/7EA`.

---

## 3. Kandidat DITOLAK / HATI-HATI — Jangan bundle langsung

| Repo | Masalah | Dampak BengkelFlow |
|---|---|---|
| `brendan-w/python-OBD` (1.3k ⭐) | **GPL v2** copyleft | Jika dibundle, BengkelFlow wajib open-source GPL — tidak cocok jika mau private/komersial. Pakai hanya sebagai **referensi rumus** `((A*256)+B)/4` untuk RPM. |
| `ELM327-emulator` (Python, 720 ⭐) | **CC-BY-NC-SA 4.0** | Non-komersial — tidak boleh dipakai di produk berbayar BengkelFlow. Ganti dengan `elmulator` MIT. |
| `cedricp/ddt4all` (2k ⭐) | **GPL-3.0**, warning “Expert mode bisa rusak mobil” | Powerful (Renault/Dacia), tapi GPL + berisiko write ECU tanpa SA. Hanya untuk lab, jangan embed. |
| `richClubb/python-uds` | **ARCHIVED 2 Jun 2026** → pindah ke Codeberg | Tidak maintenance, docs minim, jangan pakai. |
| `Apophenic/ELM327-OBD-Simulator` | No release, hanya Mode 01 | Kurang fitur UDS. |

---

## 4. Rencana Integrasi Aman (3 Fase) — tanpa rewrite total

### Fase 1 — Android (minggu ini, risiko nol)
1. Tambah `implementation("com.github.eltonvs:kotlin-obd-api:1.4.1")` **atau** `obd-kotlin` (pilih salah satu — rekomendasi `kotlin-obd-api` dulu karena ringan).
2. Refactor `Em327Request.kt`:
   - Pindahkan `parseRpm/Speed/Temp/Throttle/DTC` manual → `RPMCommand/SpeedCommand/TroubleCodesCommand`
   - Pertahankan `DtcCatalog.poolsForTipe()` & `canIdForTipe()/bcmCanId()` (16 tipe) — library tidak punya mapping Toyota Alphard.
   - Bungkus `ObdDeviceConnection` dengan `Mutex` + timeout 4s (contoh `OpenTorque`).
3. Test dengan `elmulator serve scenarios/p0a7f.scenario.json --port 35000` (TCP) → tidak perlu mobil.

### Fase 2 — Web Admin + Supabase (validasi UDS)
1. `tools/uds_service.py` (FastAPI) pakai `udsoncan` untuk validasi `0x2E`/`0x31` sebelum write Supabase:
   - Endpoint `POST /uds/validate {"tipe":"alphard","did":"Headlight_Type","value":"LED_AFS"}` → cek `NRC 0x31 requestOutOfRange` vs `0x22 conditionsNotCorrect`.
2. Sync `ECU_PROFILE` di `data.js` & `ecu-reader.html` dengan `udsoncan.DataIdentifier.VIN (0xF190)` catalogue.

### Fase 3 — Simulator & CI
1. Tambah GitHub Action `elmulator` TCP (port dari step Fase 1) untuk unit test `Em327Request`.
2. (Opsional) ESP32 PitLogger untuk demo offline di bengkel.

**Atribusi wajib:** `udsoncan` MIT → sertakan `LICENSE` di `NOTICE.md`. `obd-kotlin` Apache-2.0 → sertakan `NOTICE`.

---

## 5. Kesimpulan — Yang paling ‘aman + bermanfaat’

> **Pakai 3 ini saja sudah memperdalam 80% fungsi tanpa risiko:**
> 1. **`pylessard/python-udsoncan` (MIT)** — jadi otak UDS Full (session, SA, RDBI/WDBI, Routine, Clear DTC) untuk semua 16 tipe.
> 2. **`eltonvs/kotlin-obd-api` atau `aL0NEW0LF/obd-kotlin` (MIT/Apache)** — ganti parser manual di Android jadi library teruji + BLE/LE.
> 3. **`qadanm/elmulator` (MIT)** — test semua DTC `P0299/P0401/P0A80/B1244/B1273/U0155/B1215` tanpa mobil.

Hindari `python-OBD` GPL & `ELM327-emulator` NC untuk bundle. Jika butuh server-simulation nanti, migrasi ke `mdabrowski1990/uds`.

Ingin saya langsung eksekusi Fase 1 (patch `Em327Request.kt` + tambah `elmulator` scenario) ?
