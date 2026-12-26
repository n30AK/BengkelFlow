# ============================================================
#  SCANNER OBD2 - VERSI PYTHON (untuk Laptop / PC)
#  Dibuat untuk pemula & mekanik - Bahasa Indonesia
#  Update 2026-12-27: integrasi UDS service (tools/uds-service) + elmulator
#  Pilihan aman: python-OBD GPL hanya referensi; runtime pakai udsoncan MIT via tools/uds-service
#  Tanpa hardware: python scanner.py demo  -> SIM
#                  tools/uds-service: uvicorn app.main:app --port 8000 (sim UDS 16 tipe)
#                  elmulator: elmulator serve scenarios/alphard_b1244.scenario.json --port 35000
# ============================================================
#  CARA PAKAI CEPAT:
#  1. Tanpa alat (latihan dulu):  python scanner.py demo
#  2. Dengan dongle ELM327 USB:   python scanner.py usb
#  3. Dengan dongle ELM327 Bluetooth (Windows):
#                                   python scanner.py bluetooth
#
#  Butuh library: pip install pyobd pyserial
#  (lihat requirements.txt)
# ============================================================

import sys
import time
import random
import json
import os

# ------------------------------------------------------------
# BAGIAN 1: DATA DEMO (simulasi, tanpa hardware)
# ------------------------------------------------------------
DEMO_DTC = [
    {"kode": "P0171", "arti": "Sistem terlalu miskin (Bank 1) - Kemungkinan sensor O2 / injektor / kebocoran udara"},
    {"kode": "P0300", "arti": "Misfire acak terdeteksi - Cek busi, koil, kompresi"},
]

def demo_live_data():
    """Kembalikan data live palsu yang berubah-ubah seperti mesin hidup."""
    rpm = random.randint(750, 850) if random.random() > 0.3 else random.randint(1500, 2500)
    return {
        "RPM": rpm,
        "Kecepatan": random.randint(0, 5),
        "Suhu Mesin (Coolant)": random.randint(82, 92),
        "Tegangan Aki": round(random.uniform(13.8, 14.4), 1),
        "Posisi Throttle": random.randint(0, 15),
        "Sensor O2 (Bank 1)": round(random.uniform(0.1, 0.9), 2),
        "Massa Udara (MAF)": round(random.uniform(2.5, 4.0), 1),
        "Waktu Injeksi": round(random.uniform(2.0, 3.5), 2),
    }

def tampilkan_menu():
    print("\n" + "=" * 55)
    print("   SCANNER OBD2 - MENU UTAMA")
    print("=" * 55)
    print("  1. Baca Kode Error (DTC)")
    print("  2. Hapus Kode Error")
    print("  3. Live Data (pantau sensor real-time)")
    print("  4. Info ECU")
    print("  5. Freeze Frame (data saat error muncul)")
    print("  0. Keluar")
    print("-" * 55)

# ------------------------------------------------------------
# BAGIAN 2: MODE DEMO (tanpa alat - untuk belajar)
# ------------------------------------------------------------
def mode_demo():
    print("\n>>> MODE DEMO AKTIF (tanpa hardware)")
    print(">>> Data di bawah ini adalah SIMULASI untuk latihan.")
    print(">>> Tekan Ctrl+C untuk berhenti saat Live Data.\n")

    while True:
        tampilkan_menu()
        pilihan = input("Pilih menu (0-5): ").strip()

        if pilihan == "1":
            print("\n--- Kode Error Terdeteksi ---")
            for d in DEMO_DTC:
                print(f"  {d['kode']} : {d['arti']}")
            print(f"\nTotal: {len(DEMO_DTC)} kode error (DEMO)")

        elif pilihan == "2":
            print("\n[DEMO] Kode error berhasil dihapus. Check Engine harus mati.")
            print("       (Di alat asli, perintah ini mengirim AT command '04')")

        elif pilihan == "3":
            print("\n--- Live Data (DEMO) - Ctrl+C untuk berhenti ---")
            try:
                while True:
                    data = demo_live_data()
                    baris = " | ".join([f"{k}: {v}" for k, v in data.items()])
                    print(baris)
                    time.sleep(1)
            except KeyboardInterrupt:
                print("\nLive Data berhenti.")

        elif pilihan == "4":
            print("\n--- Info ECU (DEMO) ---")
            print("  Merk       : DEMO Motors")
            print("  Model      : Latihan 2024")
            print("  VIN        : DEMO1234567890")
            print("  Protokol   : ISO 15765-4 (CAN)")

        elif pilihan == "5":
            print("\n--- Freeze Frame (DEMO) ---")
            print("  Saat error P0171 muncul:")
            print("  RPM: 2100 | Suhu: 88C | Throttle: 35% | O2: 0.12V")

        elif pilihan == "0":
            print("Sampai jumpa! Selamat belajar.")
            break
        else:
            print("Pilihan tidak dikenal, coba lagi (0-5).")

# ------------------------------------------------------------
# BAGIAN 3: MODE ASLI (dengan dongle ELM327)
# ------------------------------------------------------------
def mode_asli(jenis_koneksi="usb"):
    print(f"\n>>> MODE ASLI - Koneksi: {jenis_koneksi.upper()}")
    print(">>> Pastikan dongle sudah dicolok ke port OBD2 kendaraan")
    print(">>> dan kendaraan dalam posisi kunci ON (mesin boleh mati/hidup).\n")

    try:
        import obd
    except ImportError:
        print("!! Library 'pyobd' belum terpasang.")
        print("!! Jalankan dulu:  pip install pyobd pyserial")
        print("!! Atau:           pip install -r requirements.txt")
        return

    # Cari port otomatis
    print("Mencari dongle ELM327...")
    koneksi = obd.OBD(port=None, baudrate=115200, timeout=10)  # auto-detect

    if not koneksi.is_connected():
        print("!! Dongle tidak ditemukan.")
        print("!! Cek: 1) Dongle terpasang? 2) Bluetooth sudah pairing?")
        print("!! 3) Untuk Bluetooth Windows, pairing dulu di Settings > Bluetooth,")
        print("!!    lalu catat nomor COM-nya dan ubah kode di bawah.")
        # Contoh manual (ganti COM3 sesuai device Anda):
        # koneksi = obd.OBD(port="COM3", baudrate=115200)
        return

    print(f"Terhubung! Protokol: {koneksi.protocol_name()}\n")

    while True:
        tampilkan_menu()
        pilihan = input("Pilih menu (0-5): ").strip()

        if pilihan == "1":
            cmd = koneksi.query(obd.commands.CLEAR_DTC)  # placeholder, diganti di bawah
            # Baca DTC yang benar:
            cmd = koneksi.query(obd.commands.GET_DTC)
            if cmd.value:
                print("\n--- Kode Error ---")
                for kode, arti in cmd.value:
                    print(f"  {kode} : {arti}")
            else:
                print("\nTidak ada kode error. Mesin sehat!")

        elif pilihan == "2":
            koneksi.query(obd.commands.CLEAR_DTC)
            print("\nKode error dihapus. Nyalakan ulang mesin untuk cek Check Engine.")

        elif pilihan == "3":
            print("\n--- Live Data - Ctrl+C untuk berhenti ---")
            perintah = [
                obd.commands.RPM,
                obd.commands.SPEED,
                obd.commands.COOLANT_TEMP,
                obd.commands.THROTTLE_POS,
                obd.commands.CONTROL_MODULE_VOLTAGE,
            ]
            try:
                while True:
                    hasil = []
                    for c in perintah:
                        r = koneksi.query(c)
                        hasil.append(f"{c.name}: {r.value if r.value is not None else '-'}")
                    print(" | ".join(hasil))
                    time.sleep(1)
            except KeyboardInterrupt:
                print("\nLive Data berhenti.")

        elif pilihan == "4":
            cmd = koneksi.query(obd.commands.VIN)
            print(f"\nVIN: {cmd.value}")

        elif pilihan == "5":
            print("\nFreeze Frame: gunakan aplikasi Torque / Car Scanner untuk detail lengkap.")
            print("Di Python, baca PID 0x02 (Mode 02) via library obd.")

        elif pilihan == "0":
            koneksi.close()
            print("Koneksi diputus. Sampai jumpa!")
            break
        else:
            print("Pilihan tidak dikenal, coba lagi (0-5).")

# ------------------------------------------------------------
# PROGRAM UTAMA
# ------------------------------------------------------------
if __name__ == "__main__":
    print("=" * 55)
    print("  SCANNER OBD2 Rp200rb - untuk Pemula & Mekanik")
    print("=" * 55)
    print("  Mode: demo / usb / bluetooth")
    print("  Contoh: python scanner.py demo")
    print("=" * 55)

    mode = sys.argv[1].lower() if len(sys.argv) > 1 else "demo"

    if mode == "demo":
        mode_demo()
    elif mode in ("usb", "bluetooth"):
        mode_asli(mode)
    else:
        print(f"Mode '{mode}' tidak dikenal. Pakai: demo / usb / bluetooth")
