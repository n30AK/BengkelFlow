// ============================================================
//  OBD-II request/response — format sederhana, offline
//  PENTING: ELM327 menjawab "NO DATA"/"ERROR" bila dongle tak terhubung
// ============================================================
package com.bengkelflow.mekanik

import kotlin.math.roundToInt

data class LiveData(
    val rpm: Int = 0,
    val speedKmh: Int = 0,
    val engineTempC: Int = 0,
    val throttlePct: Int = 0,
    val rawPacket: String = ""
)

data class DtcCode(val rawHex: String, val decoded: String, val komponen: String = "engine", val skenario: String = "")

// Katalog DTC → komponen/skenario/diagnostik (mirror data.js DTC_CATALOG)
object DtcCatalog {
    private val map = mapOf(
        "P0300" to Triple("engine","Misfire Random","Misfire terdeteksi — cek busi/koil/injektor."),
        "P0301" to Triple("engine","Misfire Silinder 1","Silinder 1 misfire."),
        "P0302" to Triple("engine","Misfire Silinder 2","Silinder 2 misfire."),
        "P0171" to Triple("fuelpump","System Too Lean","Campuran terlalu kurus — cek injektor/pump."),
        "P0172" to Triple("fuelpump","System Too Rich","Campuran terlalu kaya."),
        "P0087" to Triple("injector","Fuel Rail Pressure Low","Tekanan rail turun."),
        "P0117" to Triple("radiator","ECT Low","Sensor suhu rendah."),
        "P0118" to Triple("radiator","ECT High","Overheat — cek radiator/thermostat."),
        "P0401" to Triple("egr","EGR Insufficient","EGR aliran kurang."),
        "P0400" to Triple("egr","EGR Malfunction","EGR macet."),
        "P0299" to Triple("turbo","Turbo Underboost","Boost turbo kurang."),
        "P0562" to Triple("battery","Voltage Low","Aki lemah — 11.2V."),
        "P0563" to Triple("battery","Voltage High","Tegangan tinggi — cek alternator."),
        "P0620" to Triple("alternator","Alternator Control","Alternator kontrol gagal."),
        "P0420" to Triple("catalyst","Catalyst Low Efficiency","Katalis efisiensi turun."),
        "P0442" to Triple("evap","EVAP Small Leak","Bocor kecil EVAP."),
        "P0507" to Triple("idle","Idle High","Idle tinggi — cek throttle body."),
        "P0335" to Triple("sensor","CKP Sensor","Sensor CKP bermasalah."),
        "P0340" to Triple("sensor","CMP Sensor","Sensor CMP bermasalah."),
        "P0131" to Triple("oxygen","O2 Low Voltage","Sensor O2 low."),
        "P0A80" to Triple("battery-hv","HV Battery Degraded","Baterai HV degradasi."),
        "P0A7F" to Triple("battery-hv","HV Battery Deterioration","Alphard Hybrid SOH <70%."),
        "P1A15" to Triple("bms","BMS Fault","BMS error — cek kelistrikan HV."),
        "B1215" to Triple("siren","Sirine Relay","Relay sirine ambulance putus."),
        "U0155" to Triple("electrical","Lost IPC","Harness angkot/IPC putus."),
        "B1244" to Triple("light","Light ECU Mismatch","Alphard: tipe lampu tidak sesuai BCM — perlu 0x2E."),
        "B1273" to Triple("afs","AFS Leveling Fault","AFS leveling belum kalibrasi.")
    )
    fun lookup(code: String): Triple<String,String,String> = map[code.uppercase()] ?: Triple("engine","Unknown","Kode tidak dikenal")
    fun poolsForTipe(tipe: String): List<String> = when(tipe) {
        "mobil-bensin" -> listOf("P0300","P0171","P0420","P0442","P0507")
        "mobil-diesel" -> listOf("P0299","P0087","P0401","P0400","P0118")
        "mobil-hybrid" -> listOf("P0A80","P1A15","P0300")
        "mobil-listrik" -> listOf("P0A80","P1A15","P0562")
        "alphard" -> listOf("B1244","B1273","P0300","P0171")
        "alphard-hybrid" -> listOf("B1244","P0A7F","P0A80","P1A15")
        "motor" -> listOf("P0335","P0340","P0507","P0131")
        "motor-listrik" -> listOf("P0A80","P1A15")
        "suv" -> listOf("P0300","P0171","P0420")
        "mpv" -> listOf("P0300","P0118")
        "pickup" -> listOf("P0401","P0087")
        "truk-ringan" -> listOf("P0620","P0563","P0299")
        "truk-berat" -> listOf("P0401","P0299","P0087")
        "bus" -> listOf("P0401","P0118")
        "ambulance" -> listOf("B1215","P0562","P0300","U0155")
        "angkot" -> listOf("U0155","P0562","P0171","P0335")
        else -> listOf("P0300","P0171")
    }
}

object ObdParser {

    fun parseRpm(response: String): Int? {
        val hex = extractData(response)?.filter { it.isDigit() || it in 'A'..'F' || it in 'a'..'f' }
        val bytes = hex?.let { h ->
            val clean = h.filter { it.isDigit() || it in 'a'..'f' || it in 'A'..'F' }.uppercase()
            clean.chunked(2).mapNotNull { try { it.toInt(16) } catch (e: Exception) { null } }
        }
        if (bytes == null || bytes.size < 2) return null
        val rpm = (bytes[0] * 256 + bytes[1]) / 4
        return rpm
    }

    fun parseSpeed(response: String): Int? {
        val bytes = extractData(response)?.let { h ->
            h.filter { it.isDigit() || it in 'A'..'F' || it in 'a'..'f' }.uppercase()
                .chunked(2).mapNotNull { try { it.toInt(16) } catch (e: Exception) { null } }
        }
        return bytes?.firstOrNull()
    }

    fun parseEngineTemp(response: String): Int? {
        val bytes = extractData(response)?.let { h ->
            h.filter { it.isDigit() || it in 'A'..'F' || it in 'a'..'f' }.uppercase()
                .chunked(2).mapNotNull { try { it.toInt(16) } catch (e: Exception) { null } }
        }
        return bytes?.firstOrNull()?.let { it - 40 }
    }

    fun parseThrottle(response: String): Int? {
        val bytes = extractData(response)?.let { h ->
            h.filter { it.isDigit() || it in 'A'..'F' || it in 'a'..'f' }.uppercase()
                .chunked(2).mapNotNull { try { it.toInt(16) } catch (e: Exception) { null } }
        }
        return bytes?.firstOrNull()?.let { (it * 100.0 / 255.0).roundToInt() }
    }

    // Hybrid/EV HV battery helpers (simulasi via 0x22 DID)
    fun parseHvSoc(response: String): Double? {
        val bytes = extractData(response)?.let { h -> h.filter { it.isDigit() || it in 'A'..'F' || it in 'a'..'f' }.uppercase().chunked(2).mapNotNull { try { it.toInt(16) } catch(e:Exception){null} } }
        return bytes?.firstOrNull()?.let { it * 100.0 / 255.0 }
    }
    fun parseHvVoltage(response: String): Double? {
        val bytes = extractData(response)?.let { h -> h.filter { it.isDigit() || it in 'A'..'F' || it in 'a'..'f' }.uppercase().chunked(2).mapNotNull { try { it.toInt(16) } catch(e:Exception){null} } }
        if(bytes==null || bytes.size<2) return null
        return (bytes[0]*256 + bytes[1]) / 10.0
    }

    fun parseDtcs(response: String): List<DtcCode> {
        val hex = extractData(response)?.uppercase() ?: return emptyList()
        val bytes = hex.filter { it.isDigit() || it in 'A'..'F' }.uppercase()
            .chunked(2).mapNotNull { try { it.toInt(16) } catch (e: Exception) { null } }
        if (bytes.isEmpty()) return emptyList()
        val codes = mutableListOf<DtcCode>()
        var i = 0
        while (i < bytes.size) {
            val hi = bytes[i]
            val lo = if (i + 1 < bytes.size) bytes[i + 1] else 0
            val prefix = when (hi / 16) {
                1 -> "P"
                2 -> "C"
                3 -> "B"
                4 -> "U"
                else -> "P"
            }
            val dtc = "${prefix}${hi % 16}${lo / 16}${lo % 16}"
            val cat = DtcCatalog.lookup(dtc)
            codes.add(DtcCode(dtc, "DTC $dtc — ${cat.second}", cat.first, cat.second))
            i += 2
        }
        return codes
    }

    fun decodeDtcList(codes: List<String>): List<DtcCode> {
        return codes.map { c ->
            val cat = DtcCatalog.lookup(c)
            DtcCode(c, "DTC $c — ${cat.second}", cat.first, cat.second)
        }
    }

    // UDS helper untuk multi-brand: mapping tipe → CAN ID
    fun canIdForTipe(tipe:String): Pair<String,String> = when(tipe){
        "alphard","alphard-hybrid","mobil-bensin","mobil-hybrid" -> "7E0" to "7E8"
        "mobil-diesel","pickup" -> "7E0" to "7E8"
        "mobil-listrik","motor-listrik" -> "7E2" to "7EA"
        "truk-ringan","truk-berat","bus" -> "18DAF1DB" to "18DAF1E0"
        "ambulance","angkot" -> "750" to "758"
        else -> "7E0" to "7E8"
    }
    fun bcmCanId() = "750" to "758" // Alphard BCM khusus lampu

    private fun extractData(response: String): String? {
        val cleaned = response.uppercase()
            .replace("\r", "\n")
            .split("\n")
            .map { it.trim() }
            .filter { it.isNotEmpty() }
            .filter { it !in listOf("OK", "SEARCHING", "STOPPED", "NO DATA", "ERROR", "?", "") }
            .lastOrNull() ?: return null
        val token = cleaned.split(' ').last()
        return token.filter { it.isDigit() || it.isLetter() }
    }
}
