// Offline support: keeps the app's own files on the device so it opens without a network.
// Online, the network copy always wins, so updates arrive as before. /api/ is never cached.
const CACHE = "two-minutes-v1";
const SHELL = ["/", "/seed.json", "/manifest.json", "/logo.svg", "/icon-180.png", "/icon-192.png", "/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  const cached = async () =>
    (await cache.match(req, { ignoreSearch: true })) || (req.mode === "navigate" ? cache.match("/") : undefined);
  const live = fetch(req).then((res) => {
    if (res && res.ok) cache.put(req, res.clone());
    return res;
  });
  try {
    // A slow network should not block opening the app when a saved copy exists.
    const slow = new Promise((resolve) => setTimeout(resolve, 4000, "slow"));
    const first = await Promise.race([live, slow]);
    if (first !== "slow") return first;
    return (await cached()) || live;
  } catch (err) {
    const hit = await cached();
    if (hit) return hit;
    throw err;
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res && (res.ok || res.type === "opaque")) cache.put(req, res.clone());
  return res;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith("/api/")) return;
    e.respondWith(networkFirst(req));
  } else if (/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(cacheFirst(req));
  }
});
