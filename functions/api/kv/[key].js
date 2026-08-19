// Cloudflare Pages Function
// Route: /api/kv/:key  (GET, POST, DELETE)
// Richiede un binding KV chiamato TRIAGE_KV (vedi wrangler.toml
// e le istruzioni nel README per crearlo e collegarlo).

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

export async function onRequestGet({ params, env }) {
  if (!env.TRIAGE_KV) return json({ error: "KV non collegato (TRIAGE_KV mancante)" }, 500);
  const key = decodeURIComponent(params.key);
  const value = await env.TRIAGE_KV.get(key);
  return json({ key, value });
}

export async function onRequestPost({ params, env, request }) {
  if (!env.TRIAGE_KV) return json({ error: "KV non collegato (TRIAGE_KV mancante)" }, 500);
  const key = decodeURIComponent(params.key);
  const body = await request.json().catch(() => ({}));
  if (typeof body.value !== "string") return json({ error: "Campo 'value' mancante o non testuale" }, 400);
  await env.TRIAGE_KV.put(key, body.value);
  return json({ key, value: body.value });
}

export async function onRequestDelete({ params, env }) {
  if (!env.TRIAGE_KV) return json({ error: "KV non collegato (TRIAGE_KV mancante)" }, 500);
  const key = decodeURIComponent(params.key);
  await env.TRIAGE_KV.delete(key);
  return json({ key, deleted: true });
}
