const CACHE_NAME = "toktok-math-v29";
const FONT_CACHE = "toktok-font-v1";
const ASSETS = ["./", "./index.html", "./ui.css", "./ui.js", "./play.css", "./play.js", "./manifest.json", "./icon-180.png", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME && k !== FONT_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // Fonts come from a versioned CDN path: keep them once seen so offline text looks the same.
  if (url.hostname === "cdn.jsdelivr.net") {
    e.respondWith(caches.open(FONT_CACHE).then(c => c.match(e.request).then(hit => hit ||
      fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (url.origin !== location.origin) return;
  // App files: newest when online, last good copy when offline.
  e.respondWith(fetch(e.request, { cache: "no-store" }).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE_NAME).then(c => c.put(url.origin + url.pathname, copy))); }
    return r;
  }).catch(() => caches.match(url.origin + url.pathname).then(r => r || (e.request.mode === "navigate" ? caches.match("./index.html") : Response.error()))));
});
