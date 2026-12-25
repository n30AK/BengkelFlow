# Simulator Kendaraan + Multi-Agent AI — Hino Deutro Euro4 diantaranya

Latihan diagnosis **tanpa kendaraan asli**. Ideal untuk pemula & mekanik.

## Kendaraan (7)
| # | Kendaraan | Tipe | Catatan OBD2 |
|---|---|---|---|
| 1 | Toyota Avanza 1.5 G | Mobil Bensin | Standar CAN |
| 2 | Honda Brio RS 1.2 | Mobil Bensin | Standar CAN |
| 3 | Toyota Innova 2.4 Diesel | Mobil Diesel | Standar CAN |
| 4 | **Hino Deutro Euro4 (Dutro) 2.5T** | Mobil Diesel - Truk Ringan | CAN + EDU |
| 5 | Yamaha NMAX 155 | Motor Injeksi | Butuh adapter 4-pin |
| 6 | Honda Beat 110 | Motor Injeksi | Butuh adapter 5-pin |
| 7 | Suzuki Ertiga 1.5 | Mobil Bensin | Standar CAN |

## Hino Deutro Euro4 — spesifikasi resmi (per Hino Indonesia)
- Mesin: **4.009 cc** (N04C-WV/WY), 4 silinder segaris, **Common Rail**, Direct Injection, **Variable Nozzle Turbo (VNT)** + **Intercooler**
- Tenaga: **115 PS @ 2.500 rpm** (WV) / **136 PS @ 2.500 rpm** (WY)
- Torsi: **353-392 Nm** (WV: 1.200-2.200 rpm / WY: 1.400-2.500 rpm)
- Emisi: **Euro IV** — sistem **EGR + DOC** (tidak DPF untuk Deutro 4-roda), ECU terbaru + **EDU**
- Transmisi: RE50 5-percepatan / RE61 6-percepatan
- Rujukan: hino.indomobil.co.id / mobilkomersial.com (2022). Nilai idle/boost/rail di simulator adalah perkiraan representatif.

## Skenario (per kendaraan)
**Semua kendaraan:** Normal, Overheat, Misfire, Sensor O2 Rusak, Aki Lemah, Alternator Rusak, Injektor Kotor, Parasitic Drain

**Hanya Diesel (Deutro & Innova Diesel):**
- **EGR Macet/Tersumbat** — DTC P0401/P0400, NOx tinggi
- **Turbo VNT Macet/Leak** — DTC P0299/P0234, boost turun
- **Glow Plug Lemah** — DTC P0671/P0672, starter berat
- **Common Rail Pressure Drop** — DTC P0087/P0086, rail pressure turun

## Multi-Agent AI (5 agent)
| Agent | Fungsi |
|---|---|
| ⚙️ Agent Mesin | RPM, suhu, boost VNT, glow plug |
| 💨 Agent Emission | EGR, DOC, NOx, rail pressure (Euro 4) |
| ⚡ Agent Electrical | Aki, alternator, parasitic drain, starter |
| 🩺 Agent Rekomendasi | Sintesis temuan → prioritas tindakan (sort by severity) |
| 📋 Agent Laporan | Laporan perbaikan siap print/copy |

**Mode operasi:** offline simulasi rule-based (tanpa LLM). Untuk LLM sungguhan (Ollama), isi endpoint + model di panel "Mode LLM (opsional)" lalu Test LLM — jika terhubung, agent Laporan memakai model AI nyata.

### Tugas yang tersedia (CLI menu 6 / web daftar tugas)
- 🌅 Cek Kondisi Hari Ini — Mesin + Electrical + Emission → Rekomendasi
- 🔬 Diagnosis Kerusakan Aktif — semua agent + Laporan
- 💨 Cek Emission Euro 4 — Emission → Rekomendasi → Laporan (diesel)
- ⚡ Cek Electrical & Aki — Electrical → Rekomendasi → Laporan
- 📋 Laporan Servis Berkala — semua agent + Laporan

## Cara pakai
**Web (visual):** `04-simulasi/index.html` di browser → pilih kendaraan → skenario → nyalakan → pilih tugas → lihat console & laporan modal
**CLI:** `python 04-simulasi/simulator.py` → pilih kendaraan → skenario → menu 6

## Nilai normal (hafalkan!)
- Aki diam: 12.4-12.6V | Mesin hidup: 13.8-14.4V | Suhu: 85-95°C | Arus diam: <50mA | O2: 0.1-0.9V | Fuel Trim: ±10%
- Deutro Euro 4: Boost 2.0-2.4 bar | EGR 10-25% | Rail 800-1600 bar | Glow plug cold cranking 8-12A (off setelah start)
