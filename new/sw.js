const CACHE = "nf-v2", FILES = ["./", "./index.html", "./app.css", "./curriculum.js", "./engine.js", "./draw.js", "./activities.js", "./mission.js", "./games.js", "./app.js", "./manifest.json", "./icon-180.png", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
// Other apps share this origin: only ever remove our own old caches.
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("nf-") && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (u.hostname === "cdn.jsdelivr.net") { e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(h => h || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })))); return; }
  if (u.origin !== location.origin) return;
  const key = u.origin + u.pathname;
  e.respondWith(fetch(e.request, { cache: "no-store" }).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy))); } return r; }).catch(() => caches.open(CACHE).then(c => c.match(key)).then(r => r || Response.error())));
});
