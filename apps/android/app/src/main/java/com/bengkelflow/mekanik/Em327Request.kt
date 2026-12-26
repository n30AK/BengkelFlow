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

data class DtcCode(val rawHex: String, val decoded: String)

object ObdParser {

    fun parseRpm(response: String): Int? {
        val hex = extractData(response)?.filter { it.isDigit() || it in 'A'..'F' || it in 'a'..'f' }
        // "10C1" -> A 4B 2D -> rpm = (A*256 + B) / 4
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

    // DTC: "03" -> "43" + 2-4 byte data
    fun parseDtcs(response: String): List<DtcCode> {
        val hex = extractData(response)?.uppercase() ?: return emptyList()
        val bytes = hex.filter { it.isDigit() || it in 'A'..'F' }.uppercase()
            .chunked(2).mapNotNull { try { it.toInt(16) } catch (e: Exception) { null } }
        if (bytes.isEmpty()) return emptyList()

        val codes = mutableListOf<DtcCode>()
        var i = 0
        // Format DTC: 2 byte per code -> prefix digit (P1/P2/C/B/U) + 3 digit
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
            codes.add(DtcCode("$prefix${hi % 16}${lo / 16}${lo % 16}", "DTC $dtc"))
            i += 2
        }
        return codes
    }

    /** Abaikan header "NO DATA", "SEARCHING", "STOPPED", "OK", dll. */
    private fun extractData(response: String): String? {
        val cleaned = response.uppercase()
            .replace("\r", "\n")
            .split("\n")
            .map { it.trim() }
            .filter { it.isNotEmpty() }
            .filter { it !in listOf("OK", "SEARCHING", "STOPPED", "NO DATA", "ERROR", "?", "") }
            .lastOrNull() ?: return null
        // "10C1 1F" -> take after last space
        val token = cleaned.split(' ').last()
        return token.filter { it.isDigit() || it.isLetter() }
    }
}
