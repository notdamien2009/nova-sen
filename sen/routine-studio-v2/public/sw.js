// Golden Steps Routines offline shell. Only caches this site's own pages and static files.
const CACHE = "golden-steps-shell-v1";
const SHELL = ["/", "/studio", "/print", "/privacy", "/manifest.webmanifest", "/icon.svg"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  const u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== self.location.origin) return;
  if (r.mode !== "navigate" && !u.pathname.startsWith("/_next/static/") && !/\.(png|svg|ico|webmanifest)$/.test(u.pathname)) return;
  e.respondWith(
    fetch(r)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          e.waitUntil(caches.open(CACHE).then((c) => c.put(r, copy)));
        }
        return res;
      })
      .catch(async () => (await caches.match(r)) || (r.mode === "navigate" ? await caches.match("/studio") : undefined) || Response.error()),
  );
});
