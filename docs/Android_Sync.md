# Android Sync — BengkelFlow Mekanik (ELM327)

## APK
- Debug: `BengkelFlow-v2.0-enterprise-debug.apk` 5.6MB
- Package: `com.bengkelflow.mekanik.debug`
- Build: Gradle 8.4, compileSdk 34, minSdk 26, JDK 17 Temurin, kotlin-obd-api optional (reflection fallback)
- Download: https://github.com/n30AK/BengkelFlow/releases/download/v2.0-enterprise/BengkelFlow-v2.0-enterprise-debug.apk

## Fitur Sync
- BLE ELM327 → scan DTC → auto WO di Web (simulateAutoDetect)
- Supabase REST sync: `POST /rest/v1/work_orders` + `GET /rest/v1/inventory_stok`
- Config: sama dengan Web — set Supabase URL/Key di Web Executive, APK baca via Intent atau manual input (todo: Settings screen)

## Print
- Thermal 58mm: Web `assets/print/receipt-58mm.html` via WebView print → Bluetooth ESC/POS (todo: native print)
- Label 50x30mm: via `assets/print/label-sparepart.html`

## TODO
- Native Settings screen untuk Supabase URL/Key
- Native Bluetooth print (ESC/POS) via `BluetoothAdapter`
- WorkManager periodic sync WO offline queue
