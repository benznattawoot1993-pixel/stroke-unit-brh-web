/* Stroke Nurse Notes offline service worker. Scope limited to the notes page. */
const VERSION = "snn-v4-watermark-20270102";
const CACHE = "stroke-nurse-notes-" + VERSION;
const PAGE_ASSETS = [
  "./stroke-nurse-notes",
  "./stroke-nurse-notes.html",
  "./assets/favicon.png",
  "./assets/stroke-nurse-notes-watermark.webp"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(c => Promise.all(PAGE_ASSETS.map(u => c.add(new Request(u, { cache: "reload" })).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("stroke-nurse-notes-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const isNotes = /\/stroke-nurse-notes(\.html)?$/.test(url.pathname);
  const isIcon = /\/assets\/(favicon\.png|stroke-nurse-notes-watermark\.webp)$/.test(url.pathname);
  if (!isNotes && !isIcon) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await fetch(req);
      if (fresh && fresh.ok) cache.put(req, fresh.clone());
      return fresh;
    } catch (e) {
      const cached = await cache.match(req, { ignoreSearch: true });
      if (cached) return cached;
      if (isNotes) {
        const alt = await cache.match("./stroke-nurse-notes") || await cache.match("./stroke-nurse-notes.html");
        if (alt) return alt;
      }
      return new Response("offline", { status: 503, statusText: "offline" });
    }
  })());
});
