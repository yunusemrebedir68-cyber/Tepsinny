/* Tepsi önbellek çalışanı: oyun bir kez açıldıktan sonra internetsiz ve hızlı açılır.
   Yeni sürümde yalnız VER değişir (index.html'deki ?v= ile aynı olmalı); hangi js/css
   dosyalarının saklanacağını index.html'in kendisinden okur, ayrı liste tutulmaz. */
const VER = "28.12-K56c";
const C_CORE = "tepsi-core-" + VER, C_IMG = "tepsi-gorsel-v1", C_YAZI = "tepsi-yazi-v1";
const EK = ["manifest.webmanifest", "js/sehir-liman.js?v=" + VER, "js/liman-tesis.js?v=" + VER, "gorseller/simge-192.png"];   // index.html'de geçmeyen, sonradan yüklenenler
const BEKLE = 3500;                                                                              // yavaş ağda sayfa en çok bu kadar beklenir (ms)

/* index.html gerçekten bizim sayfamız mı (okul ağlarının giriş sayfası değil)? Öyleyse metnini döndürür. */
async function sayfaMetni(res) {
  if (!res || !res.ok) return null;
  const t = await res.clone().text();
  return t.includes('name="tepsi-build"') ? t : null;
}
async function kur() {
  const res = await fetch("index.html?vc=kur", { cache: "no-store" }), t = await sayfaMetni(res);
  if (!t) throw new Error("index.html alınamadı");
  const L = [...t.matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)].map(m => m[1]);
  const c = await caches.open(C_CORE);
  await c.addAll([...new Set(L.concat(EK))]);
  await c.put("index.html", new Response(t, { headers: { "Content-Type": "text/html; charset=utf-8" } }));
}
self.addEventListener("install", e => { e.waitUntil(kur().then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("tepsi-core-") && k !== C_CORE).map(k => caches.delete(k))))
    .then(() => caches.open(C_IMG)).then(c => Promise.all([180, 192, 512].map(n => c.delete("gorseller/simge-" + n + ".png"))))   // simge yenilendi, eskisi kalmasın
    .then(() => self.clients.claim()));
});

/* Sayfa: önce ağ (hep en yeni sürüm), ağ yoksa ya da çok yavaşsa saklanan kopya. */
async function sayfa(r) {
  const agdan = fetch(r).then(async res => {
    const t = await sayfaMetni(res);
    /* yalnız BU sürümün sayfası saklanır. Yeni sürümün sayfasını kendi çalışanı, bütün dosyaları inince saklar;
       yoksa yarım kalan güncelleme internetsiz açılışı kilitler. */
    if (t && t.includes('content="' + VER + '"')) { const c = await caches.open(C_CORE); await c.put("index.html", new Response(t, { headers: { "Content-Type": "text/html; charset=utf-8" } })); }
    return res;
  });
  const sakli = await caches.match("index.html", { ignoreSearch: true });
  if (!sakli) return agdan;
  const sure = new Promise(ok => setTimeout(() => ok(null), BEKLE));
  const res = await Promise.race([agdan.catch(() => null), sure]);
  return res && (res.ok || res.type === "opaqueredirect") ? res : sakli;
}
/* Dosya: önce önbellek, yoksa ağ; yalnız sağlam yanıt saklanır. */
async function dosya(r, ad) {
  const hit = await caches.match(r); if (hit) return hit;
  const res = await fetch(r);
  if (res.ok && res.status === 200) { const c = await caches.open(ad); c.put(r, res.clone()).catch(() => {}); }
  return res;
}
/* Oyunun yazı tipi (Google Fonts): internetsizken de aynı görünsün. */
async function yazi(r) {
  const c = await caches.open(C_YAZI), hit = await c.match(r.url);
  const al = () => fetch(r.url, { mode: "cors", credentials: "omit" }).then(res => { if (res.ok) c.put(r.url, res.clone()).catch(() => {}); return res; });
  if (hit) { if (r.url.includes("googleapis")) al().catch(() => {}); return hit; }
  return al();
}
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") { e.respondWith(yazi(r)); return; }
  if (u.origin !== location.origin) return;
  if (u.searchParams.has("vc")) return;                       // sürüm denetimi her zaman ağdan
  if (r.mode === "navigate" || u.pathname.endsWith("/index.html") || u.pathname.endsWith("/")) { e.respondWith(sayfa(r)); return; }
  e.respondWith(dosya(r, u.pathname.includes("/gorseller/") ? C_IMG : C_CORE));
});
