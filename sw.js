/* Tepsi önbellek çalışanı: oyun bir kez açıldıktan sonra internetsiz ve hızlı açılır. */
const VER = "07.12-K36";
const CORE = ["./", "index.html", "manifest.webmanifest", "js/three.min.js?v=07.12-K36", "js/sorular.js?v=07.12-K36", "js/sorular-ek.js?v=07.12-K36", "js/oyun.js?v=07.12-K36", "js/sehir-liman.js?v=07.12-K36"];
const C_CORE = "tepsi-core-" + VER, C_IMG = "tepsi-gorsel-v1";
self.addEventListener("install", e => { e.waitUntil(caches.open(C_CORE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("tepsi-core-") && k !== C_CORE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (u.searchParams.has("vc")) return;                       // sürüm denetimi her zaman ağdan
  if (r.mode === "navigate" || u.pathname.endsWith("/index.html") || u.pathname.endsWith("/")) {
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(C_CORE).then(c => c.put("index.html", cp)); return res; })
      .catch(() => caches.match("index.html", {ignoreSearch: true}))); return;
  }
  const isImg = u.pathname.includes("/gorseller/");
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(isImg ? C_IMG : C_CORE).then(c => c.put(r, cp)); }
    return res; })));
});
