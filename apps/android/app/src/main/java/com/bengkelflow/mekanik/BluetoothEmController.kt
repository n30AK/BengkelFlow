// ============================================================
//  BluetoothEmController — koneksi ELM327 (Bluetooth SPP)
//  Protokol: AT command (OBD-II universal). Offline.
// ============================================================
package com.bengkelflow.mekanik

import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothSocket
import android.util.Log
import java.io.InputStream
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import java.io.OutputStream
import java.util.UUID

class BluetoothEmController(
    private val timeoutMs: Int = 8000,
    private val onResponse: (String) -> Unit,
    private val onState: (String) -> Unit
) {
    companion object {
        private const val TAG = "BluetoothEm"
        // UUID standar SPP ELM327
        private val SPP_UUID: UUID = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB")
    }

    private var socket: BluetoothSocket? = null
    private var output: OutputStream? = null
    private var input: InputStream? = null
    private var readerThread: Thread? = null
    private var obdWrapper: ObdLibWrapper? = null
    private val ioMutex = Mutex()
    var isConnected: Boolean = false
        private set

    var device: BluetoothDevice? = null
        private set

    // ---- Device selection ----
    fun bondedDevices(): List<BluetoothDevice> {
        val adapter = BluetoothAdapter.getDefaultAdapter() ?: return emptyList()
        if (!adapter.isEnabled) return emptyList()
        return adapter.bondedDevices?.filter { it != null } ?: emptyList()
    }

    fun obdDevices(): List<BluetoothDevice> = bondedDevices().filter {
        val n = it.name ?: ""
        n.contains("OBD", true) || n.contains("ELM", true) || n.contains("ELM327", true)
    }

    // ---- Connect ----
    fun connect(device: BluetoothDevice) {
        if (isConnected) disconnect()
        this.device = device
        onState("Connecting…")
        readerThread = Thread {
            try {
                socket = device.createRfcommSocketToServiceRecord(SPP_UUID)
                socket?.connect()
                output = socket?.outputStream
                input = socket?.inputStream

                // Inisialisasi ELM327
                write("ATZ\r"); delay(500)
                write("ATE0\r"); delay(200)
                write("ATSP0\r"); delay(200)
                write("ATL0\r"); delay(100)
                write("ATH1\r"); delay(100)
                isConnected = true
                onState("Terhubung ke ${device.name ?: "device"}")
                try { obdWrapper = ObdLibWrapper(input!!, output!!); runBlocking { obdWrapper?.connect(input!!, output!!) } } catch (_:Exception){}
                startReader()
            } catch (e: Exception) {
                Log.e(TAG, "Connect failed", e)
                isConnected = false
                onState("Gagal: ${e.message}")
                cleanup()
            }
        }.also { it.start() }
    }

    // ---- Write + read ----
    fun request(command: String) {
        if (!isConnected) { onState("Belum terhubung"); return }
        readerThread?.interrupt()  // hentikan reader lama (pemberi respon)
        readerThread = Thread {
            try {
                write(command)
                delay(80)
            } catch (e: Exception) {
                Log.e(TAG, "request failed", e)
            }
        }.also { it.start() }
    }

    private fun write(cmd: String) {
        try {
            output?.write(cmd.toByteArray())
            output?.flush()
        } catch (e: Exception) {
            Log.e(TAG, "write failed", e)
        }
    }

    private fun startReader() {
        Thread {
            val buffer = ByteArray(1024)
            while (true) {
                try {
                    val n = input?.read(buffer) ?: break
                    if (n > 0) {
                        val text = String(buffer, 0, n, Charsets.US_ASCII)
                        onResponse(text)
                    }
                } catch (e: Exception) {
                    Log.e(TAG, "read failed", e)
                    break
                }
            }
        }.apply { isDaemon = true }.start()
    }

    private fun delay(ms: Long) { try { Thread.sleep(ms) } catch (e: InterruptedException) {} }

    fun disconnect() {
        isConnected = false
        readerThread?.interrupt()
        cleanup()
        onState("Terputus")
    }

    private fun cleanup() {
        try { input?.close() } catch (e: Exception) {}
        try { output?.close() } catch (e: Exception) {}
        try { socket?.close() } catch (e: Exception) {}
        socket = null; output = null; input = null
    }
}
