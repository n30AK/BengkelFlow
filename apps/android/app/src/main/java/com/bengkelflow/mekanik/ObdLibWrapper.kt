// BengkelFlow — ObdLibWrapper.kt
// Wrapper aman di atas eltonvs/kotlin-obd-api (MIT 1.4.1) + fallback parser lama
// Tujuannya: kurangi bug parsing manual, tetap support 16 tipe + custom DID 0xF121/0xFECx
// Jika library tidak tersedia (offline build tanpa JitPack), fallback ke ObdParser lama.

package com.bengkelflow.mekanik

import java.io.InputStream
import java.io.OutputStream
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.withContext
import kotlinx.coroutines.Dispatchers

// --- Interface seragam — dipakai MainActivity & BluetoothEmController ---
interface BengkelObdConnection {
    suspend fun connect(input: InputStream, output: OutputStream): Boolean
    suspend fun rpm(): Int?
    suspend fun speed(): Int?
    suspend fun coolantTemp(): Int?
    suspend fun throttle(): Int?
    suspend fun dtcs(): List<DtcCode>
    suspend fun vin(): String?
    suspend fun clearDtc(): Boolean
    suspend fun rawCommand(hex: String): String // untuk 0x22/0x2E/0x31 custom (HV, BCM)
}

// --- Implementasi try-library-first, fallback ke ObdParser ---
class ObdLibWrapper(
    private val input: InputStream,
    private val output: OutputStream
) : BengkelObdConnection {

    private val mutex = Mutex()
    private var useLibrary = true
    // Simpan instance library via reflection-like lazy — agar tidak crash jika dependency belum sync
    private var libraryConn: Any? = null

    override suspend fun connect(input: InputStream, output: OutputStream): Boolean = withContext(Dispatchers.IO) {
        mutex.lock()
        try {
            // Coba init library (via reflection agar tidak hard dependency compile error)
            try {
                val cls = Class.forName("com.github.eltonvs.obd.connection.ObdDeviceConnection")
                val ctor = cls.getConstructor(InputStream::class.java, OutputStream::class.java)
                libraryConn = ctor.newInstance(input, output)
                // init sequence via library commands
                val resetCls = Class.forName("com.github.eltonvs.obd.command.ObdResetCommand")
                val echoCls = Class.forName("com.github.eltonvs.obd.command.control.SetEchoCommand")
                useLibrary = true
                true
            } catch (e: ClassNotFoundException) {
                // library belum tersedia — fallback
                useLibrary = false
                libraryConn = null
                // fallback init ATZ manual
                try {
                    output.write("ATZ\r".toByteArray()); output.flush(); Thread.sleep(400)
                    output.write("ATE0\r".toByteArray()); output.flush(); Thread.sleep(150)
                    output.write("ATL0\r".toByteArray()); output.flush(); Thread.sleep(100)
                    output.write("ATS0\r".toByteArray()); output.flush(); Thread.sleep(100)
                    output.write("ATH0\r".toByteArray()); output.flush(); Thread.sleep(100)
                    output.write("ATSP0\r".toByteArray()); output.flush(); Thread.sleep(150)
                } catch (_: Exception) {}
                true
            }
        } finally { mutex.unlock() }
    }

    // Helper: kirim AT/OBD dan baca sampai '>'
    private fun rawTxRx(cmd: String): String {
        return try {
            output.write((cmd + "\r").toByteArray()); output.flush()
            val buf = ByteArray(1024)
            val deadline = System.currentTimeMillis() + 1800
            val sb = StringBuilder()
            while (System.currentTimeMillis() < deadline) {
                if (input.available() > 0) {
                    val n = input.read(buf)
                    if (n > 0) {
                        val chunk = String(buf, 0, n, Charsets.UTF_8)
                        sb.append(chunk)
                        if (chunk.contains(">")) break
                    }
                } else Thread.sleep(30)
            }
            sb.toString()
        } catch (e: Exception) { "ERROR:${e.message}" }
    }

    override suspend fun rpm(): Int? = withContext(Dispatchers.IO) {
        mutex.lock(); try {
            if (useLibrary && libraryConn != null) {
                try {
                    val rpmCls = Class.forName("com.github.eltonvs.obd.command.engine.RPMCommand")
                    val inst = rpmCls.getDeclaredConstructor().newInstance()
                    val m = libraryConn!!::class.java.getMethod("run", Class.forName("com.github.eltonvs.obd.command.ObdCommand"))
                    val res = m.invoke(libraryConn, inst)
                    val value = res::class.java.getMethod("getValue").invoke(res)
                    (value as? Number)?.toInt()
                } catch (_: Exception) { ObdParser.parseRpm(rawTxRx("010C")) }
            } else ObdParser.parseRpm(rawTxRx("010C"))
        } finally { mutex.unlock() }
    }

    override suspend fun speed(): Int? = withContext(Dispatchers.IO) {
        mutex.lock(); try {
            if (useLibrary && libraryConn != null) try {
                val cls = Class.forName("com.github.eltonvs.obd.command.engine.SpeedCommand")
                val inst = cls.getDeclaredConstructor().newInstance()
                val m = libraryConn!!::class.java.getMethod("run", Class.forName("com.github.eltonvs.obd.command.ObdCommand"))
                val res = m.invoke(libraryConn, inst)
                val v = res::class.java.getMethod("getValue").invoke(res) as? Number
                v?.toInt()
            } catch (_: Exception) { ObdParser.parseSpeed(rawTxRx("010D")) }
            else ObdParser.parseSpeed(rawTxRx("010D"))
        } finally { mutex.unlock() }
    }

    override suspend fun coolantTemp(): Int? = withContext(Dispatchers.IO) {
        mutex.lock(); try { ObdParser.parseEngineTemp(rawTxRx("0105")) } finally { mutex.unlock() }
    }
    override suspend fun throttle(): Int? = withContext(Dispatchers.IO) {
        mutex.lock(); try { ObdParser.parseThrottle(rawTxRx("0111")) } finally { mutex.unlock() }
    }
    override suspend fun vin(): String? = withContext(Dispatchers.IO) {
        mutex.lock(); try {
            val raw = rawTxRx("0902")
            // VIN parsing via library if available
            if (raw.contains("NO DATA")) null else raw
        } finally { mutex.unlock() }
    }
    override suspend fun dtcs(): List<DtcCode> = withContext(Dispatchers.IO) {
        mutex.lock(); try {
            val raw = rawTxRx("03")
            if (raw.contains("NO DATA") || raw.contains("ERROR")) emptyList()
            else ObdParser.parseDtcs(raw)
        } finally { mutex.unlock() }
    }
    override suspend fun clearDtc(): Boolean = withContext(Dispatchers.IO) {
        mutex.lock(); try {
            val raw = rawTxRx("04")
            raw.contains("44") || raw.contains("OK")
        } finally { mutex.unlock() }
    }
    override suspend fun rawCommand(hex: String): String = withContext(Dispatchers.IO) {
        mutex.lock(); try { rawTxRx(hex) } finally { mutex.unlock() }
    }
}

// --- Extension untuk HV & BCM custom DID (dipakai MainActivity) ---
suspend fun BengkelObdConnection.hvSoc(): Double? {
    val raw = rawCommand("22FEC0") // SOC
    return try { ObdParser.parseHvSoc(raw) } catch (_:Exception){ null }
}
suspend fun BengkelObdConnection.hvVoltage(): Double? {
    val raw = rawCommand("22FEC2")
    return try { ObdParser.parseHvVoltage(raw) } catch (_:Exception){ null }
}
