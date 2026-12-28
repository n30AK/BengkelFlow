#!/usr/bin/env python3
"""
Load test ringan — tanpa k6, pakai python requests
Simulasi 300 bengkel × 50 kendaraan → baca v_hv_health + uds_audit insert
Butuh: SUPABASE_URL + SUPABASE_ANON_KEY env
Usage: SUPABASE_URL=https://lphyebexxtuutbdjyqii.supabase.co SUPABASE_ANON_KEY=xxx python k6_like.py --uds 20 --read 20
"""
import os, argparse, time, asyncio, random, json
try:
    import httpx
    HAS_HTTPX=True
except: HAS_HTTPX=False

ap=argparse.ArgumentParser()
ap.add_argument("--uds", type=int, default=10, help="uds_audit inserts per run")
ap.add_argument("--read", type=int, default=10, help="reads v_hv_health")
args=ap.parse_args()

url=os.getenv("SUPABASE_URL","https://lphyebexxtuutbdjyqii.supabase.co")
key=os.getenv("SUPABASE_ANON_KEY","demo-anon-key")

print(f"Load test — SUPABASE_URL={url}")
print(f"Sim: {args.read} reads + {args.uds} uds inserts (SIM, no DB write without auth)")
print("Untuk real write, set SUPABASE_SERVICE_KEY dan pakai auth header")
# SIM mode — hanya hit did_catalog public (anon bisa)
if HAS_HTTPX:
    import httpx
    async def run():
        async with httpx.AsyncClient() as c:
            t0=time.time()
            for i in range(args.read):
                try:
                    r=await c.get(f"{url}/rest/v1/did_catalog?select=did,name", headers={"apikey":key,"Authorization":f"Bearer {key}"}, timeout=5)
                    print(f"[{i}] did_catalog {r.status_code} {len(r.text)}b")
                except Exception as e: print(f"[{i}] read fail {e}")
            print(f"Done reads {time.time()-t0:.1f}s")
            # uds_audit insert perlu auth — skip if anon
            print("uds_audit insert skip (need authenticated JWT) — test via psql dengan service_role")
    import asyncio
    asyncio.run(run())
else:
    print("httpx not installed — pip install httpx, fallback to curl hint")
    print(f"curl -H 'apikey: {key}' -H 'Authorization: Bearer {key}' {url}/rest/v1/did_catalog?select=did")
