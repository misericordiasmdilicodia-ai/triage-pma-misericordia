// Implementa window.storage (get/set/delete/list) appoggiandosi
// alle Cloudflare Pages Functions in /functions/api/kv, che a loro
// volta leggono/scrivono su un Namespace Workers KV.
// Tutti i dati sono "condivisi" (visibili a chiunque apra il sito):
// è il comportamento corretto per un cruscotto usato da più operatori.

const API_BASE = "/api/kv";

async function get(key) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(key)}`);
  if (!res.ok) throw new Error(`Storage get failed (${res.status})`);
  const data = await res.json();
  if (data.value === null || data.value === undefined) {
    throw new Error("Key not found");
  }
  return { key: data.key, value: data.value, shared: true };
}

async function set(key, value) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ value }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return { key: data.key, value: data.value, shared: true };
}

async function del(key) {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(key)}`, { method: "DELETE" });
  if (!res.ok) return null;
  return { key, deleted: true, shared: true };
}

async function list(prefix = "") {
  const res = await fetch(`${API_BASE}?prefix=${encodeURIComponent(prefix)}`);
  if (!res.ok) return null;
  const data = await res.json();
  return { keys: data.keys || [], prefix, shared: true };
}

if (typeof window !== "undefined") {
  window.storage = { get, set, delete: del, list };
}
