package com.bengkelflow.mekanik
import org.junit.Test
import org.junit.Assert.*

class ObdParserTest {
    @Test fun parseRpm_ok() {
        // 41 0C 1A F8 => (0x1A*256+0xF8)/4 = 1726
        assertEquals(1726, ObdParser.parseRpm("41 0C 1A F8\r\n>"))
        assertEquals(1726, ObdParser.parseRpm("41 0C 1A F8"))
    }
    @Test fun parseSpeed_ok() {
        assertEquals(60, ObdParser.parseSpeed("41 0D 3C"))
    }
    @Test fun parseTemp_ok() {
        // 41 05 5A => 90-40=50
        assertEquals(50, ObdParser.parseEngineTemp("41 05 5A"))
    }
    @Test fun parseDtcs_two() {
        val list = ObdParser.parseDtcs("43 02 03 00 01 33") // P0300, P0133
        assertTrue(list.any { it.rawHex=="P0300" || it.decoded.contains("P0300") })
    }
    @Test fun dtcCatalog_p0a7f() {
        val (komp, sk, diag) = DtcCatalog.lookup("P0A7F")
        assertEquals("battery-hv", komp)
    }
    @Test fun canIdForTipe_alphard() {
        val (req, resp) = ObdParser.canIdForTipe("alphard")
        assertEquals("750", req); assertEquals("758", resp)
    }
    @Test fun canIdForTipe_truk() {
        val (req, resp) = ObdParser.canIdForTipe("truk-ringan")
        assertEquals("18DAF1DB", req)
    }
    @Test fun hvParsing() {
        // SOC 0x73 =115 => 45%
        val soc = ObdParser.parseHvSoc("62 FEC0 73")
        assertNotNull(soc)
        assertTrue(soc!! > 40 && soc < 50)
    }
    @Test fun poolsContain16() {
        val pools = listOf("mobil-bensin","mobil-diesel","mobil-hybrid","mobil-listrik","suv","mpv","alphard","alphard-hybrid","motor","motor-listrik","pickup","truk-ringan","truk-berat","bus","ambulance","angkot")
        for(t in pools) assertTrue("pool $t kosong", DtcCatalog.poolsForTipe(t).isNotEmpty())
    }
}
