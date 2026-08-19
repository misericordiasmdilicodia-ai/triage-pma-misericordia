// Cloudflare Pages Function
// Route: /api/kv?prefix=...  (GET) — elenca le chiavi presenti nel KV.

export async function onRequestGet({ request, env }) {
  if (!env.TRIAGE_KV) {
    return new Response(JSON.stringify({ error: "KV non collegato (TRIAGE_KV mancante)" }), {
      status: 500,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  }
  const url = new URL(request.url);
  const prefix = url.searchParams.get("prefix") || "";
  const list = await env.TRIAGE_KV.list({ prefix });
  return new Response(JSON.stringify({ keys: list.keys.map((k) => k.name) }), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
