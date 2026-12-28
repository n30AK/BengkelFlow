// ============================================================
//  MainActivity — BengkelFlow Mekanik v2.0
//  Auto-detect: saat HP terhubung via ELM327, langsung scan
//  12 tipe kendaraan dalam 3 grup (mobil-penumpang/motor/niaga)
// ============================================================
package com.bengkelflow.mekanik

import android.Manifest
import android.bluetooth.BluetoothAdapter
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.view.View
import android.widget.*
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import kotlin.random.Random
import androidx.lifecycle.lifecycleScope
import kotlinx.coroutines.launch

class MainActivity : AppCompatActivity() {

    private lateinit var bluetoothController: BluetoothEmController
    private var liveActive = false
    private var lastDtcRaw = ""
    private var obdWrapper: ObdLibWrapper? = null // via BluetoothEmController if connected

    private lateinit var btnConnect: Button
    private lateinit var btnAutoScan: Button
    private lateinit var btnReadDtc: Button
    private lateinit var btnLiveData: Button
    private lateinit var btnClearDtc: Button
    private lateinit var btnBagan: Button
    private lateinit var btnEnterprise: Button
    private lateinit var tvStatus: TextView
    private lateinit var tvOutput: TextView
    private lateinit var tvAutoResult: TextView
    private lateinit var cardAuto: View
    private lateinit var spVehicleType: Spinner

    private val tipeList = listOf(
        "mobil-bensin" to "Mobil Bensin", "mobil-diesel" to "Mobil Diesel",
        "mobil-hybrid" to "Mobil Hybrid", "mobil-listrik" to "Mobil Listrik",
        "suv" to "SUV", "mpv" to "MPV",
        "alphard" to "Alphard", "alphard-hybrid" to "Alphard Hybrid",
        "motor" to "Motor", "motor-listrik" to "Motor Listrik",
        "pickup" to "Pickup", "truk-ringan" to "Truk Ringan",
        "truk-berat" to "Truk Berat", "bus" to "Bus",
        "ambulance" to "Ambulance", "angkot" to "Angkot"
    )
    private val tipeToGrup = mapOf(
        "mobil-bensin" to "mobil-penumpang", "mobil-diesel" to "mobil-penumpang",
        "mobil-hybrid" to "mobil-penumpang", "mobil-listrik" to "mobil-penumpang",
        "suv" to "mobil-penumpang", "mpv" to "mobil-penumpang",
        "alphard" to "mobil-penumpang", "alphard-hybrid" to "mobil-penumpang",
        "motor" to "motor", "motor-listrik" to "motor",
        "pickup" to "niaga", "truk-ringan" to "niaga", "truk-berat" to "niaga", "bus" to "niaga",
        "ambulance" to "khusus", "angkot" to "khusus"
    )

    private val permissionRequest = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) updateStatus("Siap — pilih tipe lalu Hubungkan")
        else showToast("Izin Bluetooth ditolak — cek Settings")
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        btnConnect = findViewById(R.id.btnConnect)
        btnAutoScan = findViewById(R.id.btnAutoScan)
        btnReadDtc = findViewById(R.id.btnReadDtc)
        btnLiveData = findViewById(R.id.btnLiveData)
        btnClearDtc = findViewById(R.id.btnClearDtc)
        btnBagan = findViewById(R.id.btnBagan)
        btnEnterprise = findViewById(R.id.btnEnterprise)
        tvStatus = findViewById(R.id.tvStatus)
        tvOutput = findViewById(R.id.tvOutput)
        tvAutoResult = findViewById(R.id.tvAutoResult)
        cardAuto = findViewById(R.id.cardAuto)
        spVehicleType = findViewById(R.id.spVehicleType)

        val adapter = ArrayAdapter(this, android.R.layout.simple_spinner_dropdown_item, tipeList.map { it.second })
        spVehicleType.adapter = adapter

        bluetoothController = BluetoothEmController(
            onResponse = { txt -> handleResponse(txt) },
            onState = { s -> runOnUiThread {
                tvStatus.text = s
                if (s.contains("Terhubung")) {
                    // auto scan 800ms setelah terhubung
                    tvStatus.postDelayed({ startAutoScan(silent = true) }, 800)
                }
            }}
        )

        btnConnect.setOnClickListener { onConnectClick() }
        btnAutoScan.setOnClickListener { startAutoScan(silent = false) }
        btnReadDtc.setOnClickListener { requestDTC() }
        btnLiveData.setOnClickListener { toggleLiveData() }
        btnClearDtc.setOnClickListener { clearDTC() }
        btnBagan.setOnClickListener { openBagan() }
        btnEnterprise.setOnClickListener { openEnterprise() }

        updateStatus("Siap — pilih tipe kendaraan, hubungkan ELM327")
        ensureBluetoothPermission()
    }

    override fun onDestroy() {
        try { bluetoothController.disconnect() } catch (_: Exception) {}
        super.onDestroy()
    }

    private fun ensureBluetoothPermission() {
        val adapter = BluetoothAdapter.getDefaultAdapter()
        if (adapter == null) {
            showToast("Bluetooth tidak tersedia di perangkat ini")
            return
        }
        if (!adapter.isEnabled) {
            showToast("Aktifkan Bluetooth di Settings dulu")
            return
        }
        when {
            ContextCompat.checkSelfPermission(this, Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED ->
                permissionRequest.launch(Manifest.permission.BLUETOOTH_CONNECT)
            else -> updateStatus("Siap — pilih tipe lalu Hubungkan")
        }
    }

    private fun onConnectClick() {
        val adapter = BluetoothAdapter.getDefaultAdapter()
        if (adapter == null) { showToast("Bluetooth tidak tersedia"); return }
        if (!adapter.isEnabled) { showToast("Aktifkan Bluetooth dulu"); return }
        val devices = bluetoothController.obdDevices()
        if (devices.isEmpty()) {
            showToast("Dongle tidak ditemukan — Mode Demo + Auto Scan")
            setStatusText("Mode Demo — simulasi auto-detect")
            startAutoScan(silent = false)
            return
        }
        val target = devices.first()
        setStatusText("Menghubungkan ke ${target.name ?: "dongle"}...")
        bluetoothController.connect(target)
    }

    // ---------- Auto Scan ----------
    private fun startAutoScan(silent: Boolean) {
        val tipe = tipeList[spVehicleType.selectedItemPosition].first
        val grup = tipeToGrup[tipe] ?: "lainnya"
        if (bluetoothController.isConnected) {
            if (!silent) appendOutput("\n🔍 Scan otomatis (${tipe} / ${grup}) — mengirim 03, 010C, 010D, 0105...\n")
            setStatusText("Mendeteksi otomatis (${tipe})...")
            // kirim berurutan dengan delay
            bluetoothController.request("03\r")
            tvAutoResult.postDelayed({ bluetoothController.request("010C\r") }, 500)
            tvAutoResult.postDelayed({ bluetoothController.request("010D\r") }, 900)
            tvAutoResult.postDelayed({ bluetoothController.request("0105\r") }, 1300)
            tvAutoResult.postDelayed({ bluetoothController.request("0111\r") }, 1700)
        } else {
            // Demo: simulasi DTC sesuai pool tipe
            val pool = DtcCatalog.poolsForTipe(tipe)
            val isSehat = Random.nextFloat() < 0.4f
            cardAuto.visibility = View.VISIBLE
            if (isSehat) {
                val rpm = 750 + Random.nextInt(600)
                val speed = 0
                val temp = 84 + Random.nextInt(8)
                tvAutoResult.text = "✅ ${tipe} (${grup}) — SEHAT\nTidak ada DTC. Live: RPM $rpm · ${speed}km/h · ${temp}°C · Throttle 0%\nSemua sistem normal. Cocok untuk ${grup}."
                appendOutput("\n[DEMO AUTO] ${tipe} → SEHAT — tidak ada DTC (grup ${grup})\nLive demo: RPM $rpm · Speed $speed · Temp ${temp}°C\n")
                if (!silent) showToast("Auto-detect: sehat — tidak ada masalah")
            } else {
                val n = 1 + Random.nextInt(2)
                val picked = pool.shuffled().take(n)
                val decoded = ObdParser.decodeDtcList(picked)
                val rpm = 650 + Random.nextInt(900)
                val speed = Random.nextInt(60)
                val temp = 88 + Random.nextInt(20)
                val throttle = Random.nextInt(40)
                val sb = StringBuilder()
                sb.append("⚠️ ${tipe} (${grup}) — ${picked.size} DTC terdeteksi:\n")
                decoded.forEach { d ->
                    sb.append("• ${d.rawHex} — ${d.skenario} (${d.komponen})\n  ${d.decoded}\n")
                }
                sb.append("Live: RPM $rpm · ${speed}km/h · ${temp}°C · Throttle ${throttle}%\n")
                sb.append("→ Laporan pending otomatis. Cek ${grup} segera.")
                tvAutoResult.text = sb.toString()
                appendOutput("\n[DEMO AUTO] ${tipe} (${grup}) → DTC: ${picked.joinToString(", ")}\n")
                decoded.forEach { d -> appendOutput("  ${d.rawHex}: ${d.skenario} — ${d.decoded}\n") }
                appendOutput("Live: RPM $rpm Speed $speed Temp ${temp} Throttle $throttle%\n")
                cardAuto.visibility = View.VISIBLE
                if (!silent) showToast("Auto-detect: ${picked.joinToString(", ")}")
            }
        }
        cardAuto.visibility = View.VISIBLE
    }

    private var liveTickRunnable: Runnable? = null

    private fun handleResponse(text: String) {
        // simpan raw untuk auto parse
        lastDtcRaw += text
        // coba parse DTC jika mengandung "43"
        if (text.contains("43", true) || text.contains("03", true)) {
            val dtcs = ObdParser.parseDtcs(text)
            if (dtcs.isNotEmpty()) {
                val tipe = tipeList[spVehicleType.selectedItemPosition].first
                val grup = tipeToGrup[tipe] ?: "lainnya"
                val sb = StringBuilder()
                sb.append("⚠️ ${tipe} (${grup}) — ${dtcs.size} DTC dari ELM327:\n")
                dtcs.forEach { d -> sb.append("• ${d.rawHex} — ${d.skenario} (${d.komponen})\n") }
                runOnUiThread {
                    cardAuto.visibility = View.VISIBLE
                    tvAutoResult.text = sb.toString()
                }
            }
        }
        // Live data parse
        if (text.contains("41 0C", true) || text.matches(Regex(".*[0-9A-Fa-f]{4}.*"))) {
            val rpm = ObdParser.parseRpm(text)
            if (rpm != null) runOnUiThread { appendOutput("RPM: $rpm\n") }
        }
        appendOutput(text)
    }

    private fun requestDTC() {
        if (!bluetoothController.isConnected) {
            appendOutput("[DEMO] DTC: P0300 — Misfire Detected\n[DEMO] DTC: P0171 — System Too Lean (Bank 1)\n")
            val tipe = tipeList[spVehicleType.selectedItemPosition].first
            val pool = DtcCatalog.poolsForTipe(tipe)
            val demo = pool.take(2)
            cardAuto.visibility = View.VISIBLE
            tvAutoResult.text = "DEMO DTC (${tipe}): ${demo.joinToString(", ")}"
            return
        }
        setStatusText("Membaca DTC...")
        bluetoothController.request("03\r")
    }

    private fun toggleLiveData() {
        liveActive = !liveActive
        if (liveActive) {
            btnLiveData.text = "Stop Live Data"
            setStatusText("Live Data aktif — auto 2 detik")
            runLiveTick()
        } else {
            btnLiveData.text = "Live Data"
            setStatusText("Live Data dihentikan")
            liveTickRunnable?.let { btnLiveData.removeCallbacks(it) }
        }
    }

    private fun runLiveTick() {
        if (!liveActive) return
        if (!bluetoothController.isConnected) {
            appendOutput("[DEMO] RPM ~ 1.200 · Speed ~ 45 km/h · Temp ~ 88°C\n")
        } else {
            bluetoothController.request("010C\r")
            btnLiveData.postDelayed({ bluetoothController.request("010D\r") }, 300)
            btnLiveData.postDelayed({ bluetoothController.request("0105\r") }, 600)
        }
        val r = Runnable { runLiveTick() }
        liveTickRunnable = r
        btnLiveData.postDelayed(r, 2000)
    }

    private fun clearDTC() {
        if (!bluetoothController.isConnected) {
            appendOutput("[DEMO] DTC dihapus (Mode 04)\n")
            cardAuto.visibility = View.GONE
            return
        }
        setStatusText("Menghapus DTC...")
        bluetoothController.request("04\r")
        cardAuto.visibility = View.GONE
    }

    private fun openBagan() {
        val intent = Intent(this, BaganWebViewActivity::class.java)
        startActivity(intent)
    }

    private fun openEnterprise() {
        val intent = Intent(this, BaganWebViewActivity::class.java)
        intent.putExtra("url", "https://n30ak.github.io/BengkelFlow/apps/admin-dashboard/index.html")
        intent.putExtra("title", "Enterprise Dashboard")
        startActivity(intent)
    }

    private fun appendOutput(text: String) {
        runOnUiThread {
            tvOutput.text = (tvOutput.text?.toString() ?: "") + text
            // auto scroll
            (tvOutput.parent as? View)?.let { v ->
                (v.parent as? android.widget.ScrollView)?.post { (v.parent as android.widget.ScrollView).fullScroll(android.widget.ScrollView.FOCUS_DOWN) }
            }
        }
    }

    private fun setStatusText(s: String) { runOnUiThread { tvStatus.text = s } }
    private fun updateStatus(s: String) { setStatusText(s) }
    private fun showToast(msg: String) { Toast.makeText(this, msg, Toast.LENGTH_LONG).show() }
}
