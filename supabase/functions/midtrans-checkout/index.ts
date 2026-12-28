// Midtrans Checkout — BengkelFlow Pro (Deno Edge)
// POST {bengkel_id, plan_id} → {token, redirect_url} (Midtrans Snap)
// ENV: MIDTRANS_SERVER_KEY, MIDTRANS_IS_PRODUCTION=false, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
import { serve } from "https://deno.land/std@0.224.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4"

const MIDTRANS_URL = (Deno.env.get("MIDTRANS_IS_PRODUCTION")==="true"
  ? "https://app.midtrans.com/snap/v1/transactions"
  : "https://app.sandbox.midtrans.com/snap/v1/transactions")

serve(async (req)=>{
  const headers = { "Content-Type":"application/json", "Access-Control-Allow-Origin":"*" }
  if(req.method==="OPTIONS") return new Response(null,{headers:{"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, content-type"}})
  if(req.method!=="POST") return new Response(JSON.stringify({msg:"POST {bengkel_id, plan_id}"}),{headers})
  const { bengkel_id, plan_id="pro" } = await req.json().catch(()=>({}))
  if(!bengkel_id) return new Response(JSON.stringify({error:"bengkel_id required"}),{status:400,headers})

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!)
  const { data: plan } = await supabase.from("billing_plan").select("*").eq("id", plan_id).single()
  if(!plan) return new Response(JSON.stringify({error:"plan tidak ditemukan"}),{status:404,headers})

  const { data: bengkel } = await supabase.from("bengkel").select("id,nama").eq("id", bengkel_id).single()
  if(!bengkel) return new Response(JSON.stringify({error:"bengkel tidak ditemukan"}),{status:404,headers})

  // Midtrans Snap — jika SERVER_KEY belum set, return mock (untuk demo tanpa Midtrans)
  const serverKey = Deno.env.get("MIDTRANS_SERVER_KEY")
  if(!serverKey){
    const mockOrder = `BF-${bengkel_id.slice(0,8)}-${Date.now()}`
    await supabase.from("bengkel_subscription").upsert({ bengkel_id, plan_id, status:"trialing", midtrans_order_id: mockOrder }, {onConflict:"bengkel_id"})
    return new Response(JSON.stringify({
      mock:true, order_id: mockOrder, plan, bengkel,
      note:"MIDTRANS_SERVER_KEY belum set — ini mock Snap. Set env untuk real checkout.",
      redirect_url:`https://app.sandbox.midtrans.com/snap/v2/vtweb/${mockOrder}`,
      next:"POST /midtrans-webhook {order_id, transaction_status} untuk active"
    }),{headers})
  }

  const order_id = `BF-${bengkel_id.slice(0,8)}-${Date.now()}`
  const gross = plan.harga_bulanan
  const auth = btoa(serverKey + ":")
  const snapRes = await fetch(MIDTRANS_URL, {
    method:"POST",
    headers:{ "Content-Type":"application/json", "Authorization":`Basic ${auth}`, "Accept":"application/json"},
    body: JSON.stringify({
      transaction_details:{ order_id, gross_amount: gross },
      item_details:[{ id: plan_id, price: gross, quantity:1, name:`BengkelFlow ${plan.nama} — ${plan.max_kendaraan} kendaraan`}],
      customer_details:{ first_name: bengkel.nama, email: `${bengkel_id}@bengkel.local`},
      callbacks:{ finish: Deno.env.get("APP_URL") ?? "https://n30ak.github.io/BengkelFlow/" }
    })
  })
  const snap = await snapRes.json()
  if(!snapRes.ok) return new Response(JSON.stringify({error:"midtrans", detail:snap}),{status:502,headers})

  await supabase.from("bengkel_subscription").upsert({ bengkel_id, plan_id, status:"trialing", midtrans_order_id: order_id }, {onConflict:"bengkel_id"})
  return new Response(JSON.stringify({ order_id, token: snap.token, redirect_url: snap.redirect_url, plan }),{headers})
})
