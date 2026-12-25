// ============================================================
//  MainActivity — BengkelFlow Mekanik
//  Hub: koneksi ELM327 (Bluetooth SPP) + Live Data + DTC + Bagan
// ============================================================
package com.bengkelflow.mekanik

import android.Manifest
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothDevice
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.ScrollView
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat

class MainActivity : AppCompatActivity() {

    private lateinit var bluetoothController: BluetoothEmController
    private var liveActive = false

    // UI
    private lateinit var btnConnect: Button
    private lateinit var btnReadDtc: Button
    private lateinit var btnLiveData: Button
    private lateinit var btnClearDtc: Button
    private lateinit var btnBagan: Button
    private lateinit var tvStatus: android.widget.TextView
    private lateinit var tvOutput: android.widget.TextView

    private val permissionRequest = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) afterPermission() else showToast("Izin Bluetooth ditolak — cek Settings")
    }

    private fun afterPermission() {
        restoreConnectIfNeeded()
    }

    private fun restoreConnectIfNeeded() {
        // Tahan state "READY" — biarkan user menekan Hubungkan secara eksplisit
        updateStatus("Siap — tekan Hubungkan")
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        btnConnect = findViewById(R.id.btnConnect)
        btnReadDtc = findViewById(R.id.btnReadDtc)
        btnLiveData = findViewById(R.id.btnLiveData)
        btnClearDtc = findViewById(R.id.btnClearDtc)
        btnBagan = findViewById(R.id.btnBagan)
        tvStatus = findViewById(R.id.tvStatus)
        tvOutput = findViewById(R.id.tvOutput)

        bluetoothController = BluetoothEmController(
            onResponse = { appendOutput(it) },
            onState = { setStatusText(it) }
        )

        btnConnect.setOnClickListener { onConnectClick() }
        btnReadDtc.setOnClickListener { requestDTC() }
        btnLiveData.setOnClickListener { toggleLiveData() }
        btnClearDtc.setOnClickListener { clearDTC() }
        btnBagan.setOnClickListener { openBagan() }

        updateStatus("Siap — tekan Hubungkan")

        // Minta izin Bluetooth runtime
        ensureBluetoothPermission()
    }

    override fun onDestroy() {
        try { bluetoothController.disconnect() } catch (_: Exception) {}
        super.onDestroy()
    }

    // ---------------- Bluetooth permission ----------------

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
            ContextCompat.checkSelfPermission(this, Manifest.permission.BLUETOOTH_CONNECT) !=
                PackageManager.PERMISSION_GRANTED ->
                permissionRequest.launch(Manifest.permission.BLUETOOTH_CONNECT)
            else -> afterPermission()
        }
    }

    // ---------------- Connect ----------------

    private fun onConnectClick() {
        val adapter = BluetoothAdapter.getDefaultAdapter()
        if (adapter == null) {
            showToast("Bluetooth tidak tersedia")
            return
        }
        if (!adapter.isEnabled) {
            showToast("Aktifkan Bluetooth dulu")
            return
        }

        val devices = bluetoothController.obdDevices()
        if (devices.isEmpty()) {
            // Tidak ada dongle terdeteksi — Mode Demo
            showToast("Dongle tidak ditemukan — Mode Demo (input manual)")
            setStatusText("Mode Demo — dongle tidak terdeteksi")
            appendOutput("DEMO: input kode perintah manual atau hubungkan dongle.\n")
            return
        }
        val target = devices.first()
        setStatusText("Menghubungkan ke ${target.name ?: "dongle"}...")
        bluetoothController.connect(target)
    }

    // ---------------- Actions ----------------

    private fun requestDTC() {
        if (!bluetoothController.isConnected) {
            appendOutput("[DEMO] DTC: P0300  —  Misfire Detected\n[DEMO] DTC: P0171  —  System Too Lean (Bank 1)\n")
            return
        }
        setStatusText("Membaca DTC...")
        bluetoothController.request("03\r")
    }

    private fun toggleLiveData() {
        liveActive = !liveActive
        if (liveActive) {
            btnLiveData.text = "Stop Live Data"
            setStatusText("Live Data aktif")
            runLiveTick()
        } else {
            btnLiveData.text = "Live Data"
            setStatusText("Live Data dihentikan")
        }
    }

    private fun runLiveTick() {
        if (!liveActive) return
        if (!bluetoothController.isConnected) {
            appendOutput("[DEMO] RPM ~ 1.200 · Speed ~ 45 km/h · Temp ~ 88°C\n")
        } else {
            bluetoothController.request("010C\r")
            bluetoothController.request("010D\r")
            bluetoothController.request("0105\r")
        }
        btnLiveData.postDelayed({ runLiveTick() }, 2000)
    }

    private fun clearDTC() {
        if (!bluetoothController.isConnected) {
            appendOutput("[DEMO] DTC dihapus (Mode 04)\n")
            return
        }
        setStatusText("Menghapus DTC...")
        bluetoothController.request("04\r")
    }

    private fun openBagan() {
        val intent = Intent(this, BaganWebViewActivity::class.java)
        startActivity(intent)
    }

    // ---------------- UI helpers ----------------

    private fun appendOutput(text: String) {
        runOnUiThread {
            tvOutput.text = (tvOutput.text?.toString() ?: "") + text
        }
    }

    private fun setStatusText(s: String) {
        runOnUiThread { tvStatus.text = s }
    }

    private fun updateStatus(s: String) {
        setStatusText(s)
    }

    private fun showToast(msg: String) {
        Toast.makeText(this, msg, Toast.LENGTH_LONG).show()
    }
}
