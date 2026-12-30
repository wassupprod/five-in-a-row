// Stores one JSON document per personal code in Cloudflare KV (binding: FIVE_KV).
// The code itself is never stored: the key is its SHA-256 hash.
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

async function keyFor(code) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("five:" + code));
  return "s:" + [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function state(request, env) {
  if (!env.FIVE_KV) return json({ error: "Storage is not set up: bind a KV namespace as FIVE_KV." }, 500);
  const code = request.headers.get("x-five-code") || "";
  if (code.length < 8 || code.length > 100) return json({ error: "The code must have 8 to 100 characters." }, 400);
  const key = await keyFor(code);

  if (request.method === "GET") {
    const value = await env.FIVE_KV.get(key);
    return new Response(value || "{}", {
      headers: { "content-type": "application/json", "cache-control": "no-store" },
    });
  }
  if (request.method === "PUT") {
    const text = await request.text();
    if (text.length > 1000000) return json({ error: "Too much data." }, 413);
    let body;
    try { body = JSON.parse(text); } catch (e) { return json({ error: "Not JSON." }, 400); }
    const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
    if (!isObj(body) || !isObj(body.phrases) || !isObj(body.days)) return json({ error: "Unexpected shape." }, 400);
    // A page loaded before notes existed sends none: keep the stored ones instead of wiping them.
    let notes = body.notes;
    if (!isObj(notes)) {
      try { notes = JSON.parse((await env.FIVE_KV.get(key)) || "{}").notes; } catch (e) { notes = null; }
    }
    await env.FIVE_KV.put(key, JSON.stringify({ phrases: body.phrases, days: body.days, notes: isObj(notes) ? notes : {} }));
    return json({ ok: true });
  }
  return json({ error: "Method not allowed." }, 405);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/state") return state(request, env);
    return env.ASSETS.fetch(request);
  },
};
