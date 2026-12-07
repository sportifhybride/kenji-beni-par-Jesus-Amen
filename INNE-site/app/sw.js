/* INNÉ app — offline shell. The API is never cached. */
const CACHE = "inne-app-v6";
const SHELL = ["./", "index.html", "app.css", "app.js", "content.js", "content2.js", "poses.js", "train.js", "manifest.webmanifest", "icons/icon-192.png", "icons/tree.png",
  "../fonts/cormorant-garamond-latin-500-normal.woff2", "../fonts/cormorant-garamond-latin-500-italic.woff2", "../fonts/cormorant-garamond-latin-600-normal.woff2",
  "../fonts/manrope-latin-400-normal.woff2", "../fonts/manrope-latin-500-normal.woff2", "../fonts/manrope-latin-600-normal.woff2", "../fonts/manrope-latin-700-normal.woff2"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== "inne-ex-img").map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  // coach exercise photos: cache first so a workout works offline
  if (e.request.method === "GET" && u.pathname.startsWith("/api/ex-img/")) {
    e.respondWith(caches.open("inne-ex-img").then((c) => c.match(e.request).then((m) => m || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (e.request.method !== "GET" || u.pathname.startsWith("/api/")) return;
  // network first so updates arrive, cache as fallback when offline
  e.respondWith(fetch(e.request).then((r) => { if (r.ok && u.origin === location.origin) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request).then((m) => m || caches.match("index.html"))));
});

// reminders sent by the server (Web Push)
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "INNÉ", { body: d.body || "", icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: d.tag || "inne", data: { url: d.url || "/app/" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/app/";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((ws) => {
    for (const w of ws) if (w.url.includes("/app/")) return w.focus();
    return self.clients.openWindow(url);
  }));
});
