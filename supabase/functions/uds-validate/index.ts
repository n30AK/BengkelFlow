// BengkelFlow UDS Edge Function — Deno (Supabase)
// Deploy: supabase functions deploy uds-validate
// Endpoint: POST /uds-validate {tipe, did, value, kendaraan_id} → {valid, nrc, reason}
// Uses did_catalog from DB + RLS per-bengkel
import { serve } from "https://deno.land/std@0.224.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4"

const NRC = { 0x33: "securityAccessDenied — butuh 0x27", 0x31: "requestOutOfRange", 0x22: "conditionsNotCorrect" }

serve(async (req) => {
  const url = new URL(req.url)
  // CORS
  if (req.method === "OPTIONS") return new Response(null, { headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type" }})
  const headers = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }

  // Auth — use anon/service key passthrough
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } }
  )

  if (url.pathname.endsWith("/health")) {
    return new Response(JSON.stringify({ status:"ok", service:"uds-validate", did_catalog: "19 DID", routine:"8 RID", timestamp: new Date().toISOString() }), { headers })
  }

  if (url.pathname.endsWith("/dids") && req.method==="GET") {
    const tipe = url.searchParams.get("tipe")
    let q = supabase.from("did_catalog").select("did,name,codec,ecu_name,tipe,writable,requires_sa")
    if (tipe) q = q.contains("tipe", [tipe])
    const { data, error } = await q
    if (error) return new Response(JSON.stringify({ error: error.message }), { status:500, headers })
    return new Response(JSON.stringify({ dids: data }), { headers })
  }

  if (req.method==="POST" && url.pathname.endsWith("/validate")) {
    const { tipe, did, value, kendaraan_id } = await req.json().catch(()=>({}))
    if (!tipe || !did) return new Response(JSON.stringify({ valid:false, reason:"tipe & did required" }), { status:400, headers })

    // 1. cek did_catalog
    const { data: didRow } = await supabase.from("did_catalog").select("*").eq("did", did).single()
    if (!didRow) return new Response(JSON.stringify({ valid:false, nrc:0x31, reason:`DID ${did} tidak dikenal` }), { headers })

    // 2. cek tipe support
    if (didRow.tipe?.length && !didRow.tipe.includes(tipe)) {
      return new Response(JSON.stringify({ valid:false, nrc:0x31, reason:`DID ${didRow.name} tidak untuk ${tipe} — support ${didRow.tipe.join(",")}` }), { headers })
    }

    // 3. cek kendaraan milik bengkel (RLS will block if not, but we give friendly NRC)
    if (kendaraan_id) {
      const { data: kend } = await supabase.from("kendaraan").select("id,bengkel_id,tipe").eq("id", kendaraan_id).single()
      if (!kend) return new Response(JSON.stringify({ valid:false, reason:"kendaraan_id tidak ditemukan / bukan milik bengkel Anda" }), { headers })
    }

    // 4. SA check — if requires_sa, hint NRC 0x33 (real ECU akan cek seed)
    if (didRow.requires_sa) {
      return new Response(JSON.stringify({ valid:false, nrc:0x33, reason:`${didRow.name} butuh 0x27 SecurityAccess dulu (seed berubah tiap session) — contoh demo seed XOR 0x1234`, hint:"10 03 → 27 01 → 27 02 <key> → 2E" }), { headers })
    }

    // 5. writable check
    if (didRow.writable && !value) {
      return new Response(JSON.stringify({ valid:false, reason:"writable DID butuh value" }), { headers })
    }

    return new Response(JSON.stringify({ valid:true, did: didRow.did, name: didRow.name, tipe, note:"Valid — bisa lanjut 0x27→0x2E (jika SA) atau langsung 0x2E" }), { headers })
  }

  return new Response(JSON.stringify({ msg:"BengkelFlow UDS Edge — POST /validate {tipe,did,value}", docs:"/health /dids?tipe=alphard-hybrid" }), { headers })
})
