/* =====================================================================
   TEPSİ · ARAYÜZ KİTAPLIĞI            window.TEPSI_UI
   ---------------------------------------------------------------------
   Bütün ekranların paylaştığı parçalar: ikonlar, düğmeler, alttan açılan
   sayfalar, pencereler, bildirimler, ödül sırası, titreşim, geçiş perdesi,
   telefonun geri tuşu, üst çubuk ve alt menü.
   Oyuna js/oyun.js içindeki köprüden (TEPSI_EK) bağlanır. Bu dosya
   yüklenmezse oyun eski görünümüyle çalışmayı sürdürür.
   ===================================================================== */
(function(){
"use strict";
const KOK=document.documentElement, NS="http://www.w3.org/2000/svg";
let A=null, h=null;                                   // A: köprü, h: öğe kurucu
const az=()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } };
const oku=(k,v)=>{ try{ const x=localStorage.getItem(k); return x==null?v:x; }catch(e){ return v; } };
const yaz=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
const bekle=ms=>new Promise(r=>setTimeout(r,ms));

/* ------------------------------------------------------------------ */
/* İKONLAR: tek çizgi kalınlığı, yuvarlak uçlar; renkliler dolu         */
/* ------------------------------------------------------------------ */
const CIZGI={
  yukle:'<rect x="6.500" y="2.500" width="11" height="19" rx="2.800"/><path d="M12 6.500v7.200M9 10.900l3 3 3-3M10.500 18.300h3"/>', paylas:'<path d="M12 14.500V3.200M8.200 6.800 12 3l3.800 3.800"/><path d="M8.200 10H6.800A1.800 1.800 0 0 0 5 11.800v7A1.800 1.800 0 0 0 6.800 20.600h10.400a1.800 1.800 0 0 0 1.800-1.800v-7a1.800 1.800 0 0 0-1.800-1.800h-1.400"/>', ekleKare:'<rect x="4" y="4" width="16" height="16" rx="4.500"/><path d="M12 8.300v7.400M8.300 12h7.400"/>',
  ev:'<path d="M3.600 11.300 12 4.200l8.400 7.100"/><path d="M5.900 9.600V19c0 .7.5 1.200 1.200 1.200h9.800c.7 0 1.200-.5 1.200-1.200V9.600"/><path d="M9.800 20v-4.600c0-.6.400-1 1-1h2.400c.6 0 1 .4 1 1V20"/>',
  kitap:'<path d="M12 6.500C10.100 5 7.400 4.300 3.800 4.500a.6.6 0 0 0-.6.600v12.600c0 .4.300.6.600.6 3.500-.1 6.200.5 8.200 2 2-1.500 4.700-2.100 8.200-2 .3 0 .6-.2.6-.6V5.100a.6.6 0 0 0-.6-.6c-3.600-.2-6.300.5-8.200 2Z"/><path d="M12 6.500v13.700"/>',
  dis:'<path d="M12 5.700C10.500 4.300 8.900 3.700 7.300 3.900 4.600 4.200 3.400 6.600 3.900 9.400c.5 2.600 1.500 3.500 1.900 6.200.3 2.300.6 5 2.100 5 1.700 0 1.500-5.200 4.100-5.200s2.400 5.200 4.100 5.200c1.500 0 1.800-2.700 2.100-5 .4-2.700 1.400-3.600 1.900-6.200.5-2.800-.7-5.200-3.400-5.500-1.600-.2-3.200.4-4.700 1.800Z"/>',
  bina:'<rect x="4.200" y="7.200" width="15.600" height="13" rx="2.200"/><path d="M8.500 7.200V5a1.200 1.200 0 0 1 1.200-1.200h4.600A1.200 1.200 0 0 1 15.500 5v2.200"/><path d="M12 10.700v5.200M9.400 13.300h5.200"/>',
  kupa:'<path d="M7.400 4h9.200v5.400a4.600 4.600 0 0 1-9.200 0Z"/><path d="M7.400 5.900H4.200c-.1 3 1.200 4.900 3.800 5.200M16.600 5.900h3.200c.1 3-1.200 4.900-3.800 5.200M12 14v2.800M8.300 20.200c0-2 1.500-3.300 3.700-3.300s3.700 1.300 3.700 3.300Z"/>',
  insanlar:'<circle cx="9" cy="8.400" r="3.400"/><path d="M2.900 19.600c.3-3.600 2.500-5.600 6.100-5.600s5.800 2 6.100 5.600"/><path d="M15.700 5.300a3.200 3.200 0 0 1 0 6.200M17.800 14.500c2 .7 3.100 2.400 3.300 4.700"/>',
  sehir:'<path d="M3 20.200h18"/><path d="M5.200 20V10.900c0-.4.200-.8.600-1l4.200-1.900V20"/><path d="M10 20V5.200c0-.7.700-1.200 1.400-.9l6.400 2.600c.4.200.7.600.7 1.100v12"/><path d="M13.400 10.600h1.900M13.400 14.200h1.900M7.400 13.400h.2M7.400 16.600h.2"/>',
  oyna:'<path class="d" d="M8 5.300c0-1.100 1.200-1.700 2.100-1.200l10 6.700c.8.600.8 1.800 0 2.400l-10 6.700c-.9.600-2.100 0-2.100-1.100Z"/>',
  kapat:'<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>', geri:'<path d="M14.800 5.500 8.300 12l6.500 6.500"/>', ileri:'<path d="M9.200 5.500 15.700 12l-6.500 6.500"/>', asagi:'<path d="M5.500 9.200 12 15.700l6.500-6.500"/>', yukari:'<path d="M5.500 14.800 12 8.300l6.500 6.500"/>',
  arti:'<path d="M12 5.500v13M5.500 12h13"/>', eksi:'<path d="M5.500 12h13"/>', tik:'<path d="M5 12.600l4.600 4.600L19 7.400"/>',
  kilit:'<rect x="5" y="10.500" width="14" height="9.700" rx="2.600"/><path d="M8.300 10.300V7.700a3.700 3.700 0 0 1 7.400 0v2.600"/><path class="d" d="M12 13.700a1.400 1.400 0 0 1 .8 2.500v1a.8.8 0 0 1-1.600 0v-1a1.400 1.400 0 0 1 .8-2.500Z"/>',
  ayar:'<circle cx="12" cy="12" r="3.100"/><path d="M12 3.200v2.300M12 18.500v2.300M20.800 12h-2.300M5.500 12H3.200M18.200 5.800l-1.600 1.600M7.400 16.600l-1.600 1.600M18.200 18.200l-1.600-1.600M7.400 7.400 5.800 5.800"/><circle cx="12" cy="12" r="6.500"/>',
  hedef:'<circle cx="12" cy="12" r="8.300"/><circle cx="12" cy="12" r="4.400"/><circle class="d" cx="12" cy="12" r="1.300"/>',
  saat:'<circle cx="12" cy="12.500" r="8"/><path d="M12 8v4.700l3 1.900"/>', sure:'<circle cx="12" cy="13.200" r="7.300"/><path d="M12 9.300v4.100l2.400 1.600M9.700 3.200h4.600M18.300 6.700l1.200-1.200"/>',
  simsek:'<path d="M13.400 3.300 5.900 12.700c-.4.500-.1 1.200.5 1.200h4.300l-1.100 6.300c-.1.700.7 1.100 1.200.5l7.400-9.300c.4-.5.1-1.200-.5-1.200h-4.300l1.200-6.400c.1-.7-.7-1.100-1.200-.5Z"/>',
  yildiz:'<path d="M12 3.500l2.600 5.300 5.800.8-4.200 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800-4.200-4.100 5.800-.8Z"/>',
  kalp:'<path d="M12 19.900C6.300 16.200 3.400 13 3.400 9.300c0-2.800 2.100-4.700 4.500-4.700 1.700 0 3.100.9 4.100 2.400 1-1.500 2.400-2.400 4.100-2.400 2.400 0 4.500 1.900 4.500 4.700 0 3.700-2.900 6.900-8.600 10.600Z"/>',
  ampul:'<path d="M9.300 17.200v-1c0-.9-.6-1.600-1.200-2.300a6 6 0 1 1 7.800 0c-.6.700-1.200 1.400-1.200 2.300v1Z"/><path d="M9.700 20.400h4.600"/>',
  yari:'<circle cx="12" cy="12" r="8.300"/><path d="M17.900 6.100 6.100 17.900"/><path d="M8.700 7.900v2.800M15.300 13.300v2.800M13.900 14.700h2.800"/>',
  atla:'<path d="M5.500 6.500 12 12l-6.500 5.500ZM13 6.500 19.500 12 13 17.500Z"/>',
  kart:'<rect x="3.600" y="6.800" width="12.800" height="13.200" rx="2.600"/><path d="M7.700 6.600V6A2.600 2.600 0 0 1 10.300 3.400h7.500A2.600 2.600 0 0 1 20.400 6v8.600a2.600 2.600 0 0 1-2.600 2.600h-1.200"/>',
  galeri:'<rect x="3.400" y="4.800" width="17.200" height="14.400" rx="2.800"/><circle cx="8.700" cy="9.700" r="1.700"/><path d="M4 17.200l4.600-4.100 3 2.500 4-4.300 4.700 4.700"/>',
  liste:'<path d="M9.300 6.500h10.500M9.300 12h10.500M9.300 17.500h10.500"/><path d="M4 6.600l1 .9 1.700-1.900M4 12.100l1 .9 1.700-1.900M4 17.600l1 .9 1.700-1.900"/>',
  sira:'<path d="M10.300 6h9.500M10.300 12h9.500M10.300 18h9.500"/><path d="M4.300 5l1.500-.9v4M4.200 11.200c.3-1.300 2.500-1.300 2.500.100 0 .9-1.300 1.400-2.500 2.700h2.600M4.200 16.500h2.400l-1.300 1.500c1.900 0 1.900 2.300-.1 2.300-.5 0-.8-.1-1.100-.4"/>',
  sinav:'<rect x="4.800" y="4.600" width="14.400" height="16" rx="2.600"/><path d="M9 4.600V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v.6a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1Z"/><path d="M8.300 11.300l1.300 1.300 2.300-2.500M14 11.400h2M8.300 16l1.300 1.300 2.300-2.500M14 16.100h2"/>',
  recete:'<path d="M6.300 3.800h8.300l4.100 4.100v11.300a1.400 1.400 0 0 1-1.400 1.400H6.300a1.400 1.400 0 0 1-1.400-1.400v-14a1.400 1.400 0 0 1 1.400-1.400Z"/><path d="M14.300 4v4.200h4.200M12 10.800v5.600M9.200 13.600h5.600"/>',
  ses:'<path d="M4 9.700v4.600c0 .4.300.7.700.7h2.700l3.900 3.500c.4.400 1.100.1 1.100-.5V6c0-.6-.7-.9-1.100-.5L7.400 9H4.700c-.4 0-.7.3-.7.700Z"/><path d="M15.700 9.200a4 4 0 0 1 0 5.600M18.200 6.700a7.500 7.500 0 0 1 0 10.600"/>',
  sessiz:'<path d="M4 9.700v4.600c0 .4.300.7.700.7h2.700l3.900 3.500c.4.400 1.100.1 1.100-.5V6c0-.6-.7-.9-1.100-.5L7.400 9H4.700c-.4 0-.7.3-.7.700Z"/><path d="M16 9.700l4.600 4.600M20.600 9.700 16 14.300"/>',
  muzik:'<path d="M9 17.600V6.300c0-.4.3-.7.700-.8l8-1.700c.5-.1 1 .3 1 .8v11"/><circle cx="6.600" cy="17.600" r="2.400"/><circle cx="16.300" cy="15.600" r="2.400"/>',
  titresim:'<rect x="8" y="4" width="8" height="16" rx="2.200"/><path d="M5 8.500v7M2.500 10v4M19 8.500v7M21.500 10v4"/>',
  pil:'<rect x="3" y="7.800" width="15.500" height="8.800" rx="2.400"/><path d="M21 11v2.400"/><path d="M6.200 11v2.400M9.200 11v2.400"/>',
  goz:'<path d="M2.800 12C5 8.200 8.200 6.200 12 6.200s7 2 9.200 5.800c-2.200 3.800-5.400 5.800-9.200 5.800S5 15.800 2.800 12Z"/><circle cx="12" cy="12" r="2.900"/>', gizli:'<path d="M4.500 4.500l15 15M9.900 6.400c.7-.1 1.400-.2 2.100-.2 3.800 0 7 2 9.200 5.800-.8 1.300-1.700 2.400-2.700 3.300M6.300 8c-1.400 1-2.500 2.300-3.500 4 2.200 3.800 5.400 5.800 9.200 5.800 1.300 0 2.500-.2 3.600-.7M9.800 10.200a2.900 2.900 0 0 0 4 4"/>',
  tasi:'<path d="M12 3.300v17.400M3.300 12h17.400M12 3.300 9.500 5.800M12 3.300l2.500 2.500M12 20.700l-2.500-2.500M12 20.700l2.500-2.500M3.300 12l2.500-2.500M3.300 12l2.500 2.500M20.700 12l-2.500-2.500M20.700 12l-2.500 2.500"/>',
  dondur:'<path d="M19.300 12a7.300 7.300 0 1 1-2.300-5.300l2.300 2.200"/><path d="M19.600 4.700v4.400h-4.400"/>', yeniden:'<path d="M4.700 12a7.300 7.300 0 1 0 2.300-5.300L4.700 8.900"/><path d="M4.400 4.700v4.400h4.400"/>',
  sil:'<path d="M4.500 7h15M9.500 6.800V5a1.200 1.200 0 0 1 1.200-1.200h2.600A1.200 1.200 0 0 1 14.500 5v1.800M6.500 7l.8 11.700a1.700 1.700 0 0 0 1.700 1.600h6a1.700 1.700 0 0 0 1.700-1.600L17.500 7M10.300 10.800v5.700M13.700 10.800v5.700"/>',
  ara:'<circle cx="10.800" cy="10.800" r="6.300"/><path d="M15.500 15.500l4.700 4.700"/>', paylas:'<path d="M12 14.500V3.800M8.200 7.400 12 3.600l3.800 3.800"/><path d="M6 11.500v7.300c0 .8.700 1.400 1.500 1.400h9c.8 0 1.500-.6 1.500-1.400v-7.300"/>',
  bulut:'<path d="M7.200 18.500a4.200 4.200 0 0 1-.5-8.400 5.500 5.500 0 0 1 10.600-.6 4.500 4.500 0 0 1-.3 9Z"/>', bulutTik:'<path d="M7.200 18.500a4.200 4.200 0 0 1-.5-8.400 5.500 5.500 0 0 1 10.600-.6 4.500 4.500 0 0 1-.3 9Z"/><path d="M9.200 13.700l2 2 3.700-3.900"/>',
  uyari:'<path d="M10.600 4.700 3.400 17.400c-.6 1.100.2 2.500 1.400 2.500h14.400c1.200 0 2-1.400 1.400-2.500L13.400 4.700c-.6-1.100-2.200-1.100-2.800 0Z"/><path d="M12 9.500v4.200M12 16.700v.1"/>', bilgi:'<circle cx="12" cy="12" r="8.400"/><path d="M12 11.300v4.900M12 8v.1"/>', soru:'<circle cx="12" cy="12" r="8.400"/><path d="M9.700 9.700a2.400 2.400 0 1 1 3.500 2.200c-.8.4-1.200.9-1.200 1.800M12 16.500v.1"/>',
  sepet:'<path d="M5.200 8.500h13.600l-1 10a1.900 1.900 0 0 1-1.900 1.700H8.100a1.900 1.900 0 0 1-1.900-1.700Z"/><path d="M8.700 10.500V7.300a3.300 3.300 0 0 1 6.600 0v3.200"/>',
  tac:'<path d="M4 8.200l3.800 3.600L12 5.200l4.200 6.600L20 8.200l-1.500 9.600h-13Z"/><path d="M5.700 20.300h12.600"/>',
  canavar:'<path d="M12 6.200c3.900 0 6.600 2.700 6.600 6.500S15.900 19 12 19s-6.600-2.500-6.600-6.300S8.100 6.200 12 6.200Z"/><path d="M12 6V3.300M7.300 8 5.300 6M16.700 8l2-2M5.300 13H2.700M18.700 13h2.600M7.200 17.400l-1.900 2M16.800 17.400l1.900 2"/><path class="d" d="M9.700 11a1.200 1.200 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400ZM14.300 11a1.200 1.200 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400Z"/><path d="M10.200 15.600c1.200.7 2.400.7 3.600 0"/>',
  takvim:'<rect x="4" y="5.400" width="16" height="14.800" rx="2.800"/><path d="M4.200 10h15.600M8.300 3.500v3.600M15.700 3.500v3.600"/><path d="M8.800 14.800l2.200 2.100 4.200-4.300"/>',
  cark:'<circle cx="12" cy="12.500" r="8"/><path d="M12 4.500v16M5.100 8.500l13.800 8M18.900 8.500 5.100 16.500"/><path class="d" d="M10.200 1.600h3.600L12 5.300Z"/>',
  hediye:'<rect x="3.700" y="8.300" width="16.600" height="4" rx="1.300"/><path d="M5.300 12.500v6.300a1.400 1.400 0 0 0 1.400 1.400h10.600a1.400 1.400 0 0 0 1.400-1.400v-6.300M12 8.300v11.900M12 8.100C9 8.100 7.200 7 7.400 5.200c.2-1.600 2.200-2 3.300-.6.7.9 1.100 2.100 1.300 3.500.2-1.400.6-2.600 1.300-3.500 1.100-1.400 3.100-1 3.300.6.2 1.800-1.600 2.900-4.600 2.900Z"/>',
  harita:'<path d="M9 4.300 3.900 6.500a.7.700 0 0 0-.4.600v11.700c0 .5.500.8.900.6L9 17.400l6 2.300 5.100-2.200c.300-.100.400-.300.400-.6V5.200c0-.5-.5-.8-.9-.6L15 6.600Z"/><path d="M9 4.300v13.100M15 6.600v13.100"/>',
  yol:'<circle cx="6" cy="18" r="2.300"/><circle cx="18" cy="6" r="2.300"/><path d="M8.300 18h7.200a3 3 0 0 0 0-6h-7a3 3 0 0 1 0-6h7.200"/>', bayrak:'<path d="M6 20.500V4.200M6 5c4-2.300 7 2 12.200-.2v8.600C13 15.600 10 11.300 6 13.600"/>',
  stetoskop:'<path d="M6 4H4.700v5a4.300 4.300 0 0 0 8.600 0V4H12M9 13.400v2.300a4.500 4.500 0 0 0 9 0v-2.200"/><circle cx="18" cy="11.300" r="2.100"/>', firca:'<path d="M4 20c4-.2 4.800-3 7.300-5.500L19.700 6c.8-.8.800-2 0-2.700-.8-.8-2-.8-2.800 0l-8.400 8.500C6 14.300 4.200 16 4 20Z"/><path d="M9.600 10.900l3.500 3.500"/>',
  palet:'<path d="M12 3.700c-4.900 0-8.700 3.500-8.700 8.100 0 4.700 3.600 8.500 8 8.500 1.500 0 2-1 1.600-2.100-.5-1.300.3-2.500 1.700-2.500h2.500c2.100 0 3.600-1.500 3.600-3.700 0-4.700-3.900-8.300-8.700-8.300Z"/><path class="d" d="M8 12.700a1.200 1.200 0 1 0 0-2.400 1.200 1.200 0 0 0 0 2.400ZM11 8.700a1.200 1.200 0 1 0 0-2.400 1.200 1.200 0 0 0 0 2.400ZM15.600 9.700a1.200 1.200 0 1 0 0-2.400 1.200 1.200 0 0 0 0 2.400Z"/>',
  foto:'<path d="M4.900 7.300h2.600l1.300-2.100c.200-.4.600-.6 1-.6h4.400c.4 0 .8.200 1 .6l1.300 2.100h2.600a1.700 1.700 0 0 1 1.700 1.700v8.700a1.700 1.700 0 0 1-1.700 1.700H4.900a1.700 1.700 0 0 1-1.700-1.700V9a1.700 1.700 0 0 1 1.700-1.700Z"/><circle cx="12" cy="13" r="3.500"/>',
  gunes:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2.200M12 18.800V21M21 12h-2.200M5.200 12H3M18.400 5.600l-1.600 1.600M7.200 16.800l-1.600 1.600M18.400 18.400l-1.600-1.600M7.200 7.200 5.600 5.600"/>', ay:'<path d="M20 14.300A8.200 8.200 0 1 1 9.700 4a6.700 6.700 0 0 0 10.300 10.300Z"/>',
  duraklat:'<path d="M8.500 5.500v13M15.500 5.500v13"/>', duzenle:'<path d="M4.300 19.700l.8-4L16 4.800a1.700 1.700 0 0 1 2.400 0l.8.800a1.700 1.700 0 0 1 0 2.400L8.300 18.900Z"/><path d="M14 6.800l3.200 3.200"/>', cikis:'<path d="M14 4.500H6.500A1.500 1.500 0 0 0 5 6v12a1.500 1.500 0 0 0 1.500 1.500H14M10 12h10.500M17 8.300l3.700 3.700-3.700 3.700"/>',
  konu:'<path d="M12 3.700 3.600 8 12 12.300 20.400 8Z"/><path d="M3.800 12.200 12 16.400l8.200-4.200M3.800 16.200 12 20.400l8.200-4.200"/>', aletler:'<path d="M7.300 20.500V11M5 3.500v4.300a2.300 2.300 0 0 0 4.600 0V3.500M7.300 3.500v4M16.500 20.500v-7.300M16.500 13.200c-1.900-.4-2.800-2-2.800-4.500 0-2.900 1.200-5 2.800-5s2.800 2.100 2.800 5c0 2.500-.9 4.100-2.800 4.500Z"/>',
  hoca:'<path d="M12 4.300 2.700 8.700 12 13.100l9.300-4.400Z"/><path d="M6.500 10.700v4.500c0 1.600 2.500 2.900 5.500 2.900s5.500-1.300 5.500-2.900v-4.500M21 9v5.300"/>', oyun:'<path d="M7.600 7.500h8.800c2.600 0 4.300 2.100 4.700 5.200.3 2.600-.2 4.800-2.100 4.800-1.700 0-2.300-2.400-4.100-2.400H9.100c-1.800 0-2.400 2.400-4.100 2.400-1.900 0-2.400-2.200-2.100-4.800.4-3.100 2.100-5.200 4.700-5.200Z"/><path d="M8.400 9.800v3M6.900 11.300h3M15.300 10.300v.1M17.200 12.200v.1"/>'
};
const RENKLI={
  jeton:'<circle cx="12" cy="12.700" r="9.700" fill="#D58A03"/><circle cx="12" cy="11.400" r="9.700" fill="#FFCE42"/><circle cx="12" cy="11.400" r="7.200" fill="#F6AC12"/><path d="M12 8.200c-.8-.8-1.700-1.100-2.600-1-1.500.2-2.200 1.500-1.900 3.100.3 1.400.8 2 1 3.400.2 1.400.3 2.900 1.200 2.900 1 0 .8-2.900 2.300-2.900s1.300 2.900 2.300 2.900c.9 0 1-1.500 1.200-2.900.2-1.400.7-2 1-3.400.3-1.600-.4-2.900-1.900-3.100-.9-.1-1.800.2-2.600 1Z" fill="#FFF1C6"/>',
  alev:'<path d="M12.900 1.900c.4 3.300 6.200 5.900 6.200 11.700 0 4.500-3.100 7.700-7.100 7.700s-7.100-3.100-7.100-7.300c0-3 1.700-4.700 2.900-6.500.4 1.500 1.200 2.300 2.200 2.600-.3-3.300.6-6.200 2.900-8.200Z" fill="#FF7A2F"/><path d="M12.300 11.200c.3 1.900 3.300 3 3.300 6 0 2.300-1.500 4-3.600 4s-3.600-1.600-3.600-3.700c0-1.700 1-2.600 1.600-3.600.4.700.8 1 1.400 1.100-.2-1.500.1-2.800.9-3.800Z" fill="#FFD34D"/>',
  yildiz:'<path d="M12 2.900l2.700 5.500 6 .9-4.300 4.300 1 6-5.400-2.800-5.400 2.800 1-6-4.300-4.300 6-.9Z" fill="#FFC531" stroke="#FFC531" stroke-width="1.800" stroke-linejoin="round"/><path d="M12 5.700l1.700 3.500 3.900.6" fill="none" stroke="#FFE79A" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round"/>',
  yildizBos:'<path d="M12 2.900l2.700 5.500 6 .9-4.300 4.300 1 6-5.400-2.800-5.400 2.800 1-6-4.300-4.300 6-.9Z" fill="#D9E5E8" stroke="#D9E5E8" stroke-width="1.800" stroke-linejoin="round"/>',
  xp:'<path d="M12 2.300 20.300 7v10L12 21.700 3.700 17V7Z" fill="#7A5CFF" stroke="#7A5CFF" stroke-width="1.600" stroke-linejoin="round"/><path d="M13.300 6.300 8.100 12.900h3.300l-.8 4.800 5.300-6.700h-3.300Z" fill="#FFE07A" stroke="#FFE07A" stroke-width=".8" stroke-linejoin="round"/>',
  sandik:'<path d="M3.200 11V9.200A4.700 4.700 0 0 1 7.900 4.500h8.200a4.700 4.700 0 0 1 4.700 4.700V11Z" fill="var(--s1,#C77B3F)"/><path d="M3.200 11h17.600v7.300a1.700 1.700 0 0 1-1.700 1.700H4.900a1.700 1.700 0 0 1-1.700-1.700Z" fill="var(--s2,#A55E2A)"/><path d="M2.700 10.200h18.600v2.200H2.700Z" fill="var(--s3,#FFCE42)"/><path d="M6.300 4.800v15.200M17.700 4.800v15.200" stroke="var(--s3,#FFCE42)" stroke-width="1.700"/><rect x="9.800" y="9.200" width="4.400" height="5.200" rx="1.300" fill="#FFF1C6"/><circle cx="12" cy="11.300" r="1" fill="#6B4300"/>',
  kalp:'<path d="M12 20.300C6.100 16.300 3 13.100 3 9.300 3 6.400 5.200 4.300 7.800 4.300c1.700 0 3.200.9 4.200 2.400 1-1.500 2.500-2.400 4.200-2.400 2.600 0 4.800 2.100 4.800 5 0 3.800-3.100 7-9 11Z" fill="#FF5D73"/><path d="M6.200 8.900c.1-1.100.8-1.800 1.800-1.900" fill="none" stroke="#FFC2CB" stroke-width="1.600" stroke-linecap="round"/>',
  kupa:'<path d="M7.200 5.700H3.700c-.1 3.500 1.400 5.700 4.400 6.100M16.800 5.700h3.500c.1 3.500-1.400 5.700-4.400 6.100" fill="none" stroke="#E79C0B" stroke-width="2"/><path d="M6.800 3.200h10.400v6.600a5.200 5.200 0 0 1-10.400 0Z" fill="#FFC531"/><path d="M8.800 3.200h2.300v10.500a5.200 5.200 0 0 1-2.300-3.900Z" fill="#FFE79A"/><path d="M10.900 14.500h2.200v3h-2.200Z" fill="#E79C0B"/><rect x="7.400" y="17.300" width="9.200" height="3.500" rx="1.300" fill="#7C5230"/>',
  kalkan:'<path d="M12 2.600c2.500 1.700 5.100 2.500 8 2.600 0 7.200-1.900 12.600-8 16.200-6.100-3.600-8-9-8-16.200 2.900-.1 5.500-.9 8-2.600Z" fill="#2F9BFF"/><path d="M12 2.600v18.800c-6.100-3.600-8-9-8-16.200 2.900-.1 5.500-.9 8-2.600Z" fill="#74BEFF"/><path d="M8.600 11.700l2.500 2.500 4.500-4.900" fill="none" stroke="#fff" stroke-width="2.100" stroke-linecap="round" stroke-linejoin="round"/>',
  ampul:'<path d="M12 2.300a7 7 0 0 0-4.300 12.500c.8.700 1.300 1.400 1.300 2.400h6c0-1 .5-1.700 1.300-2.400A7 7 0 0 0 12 2.300Z" fill="#FFD34D"/><path d="M8.300 8.900A3.900 3.900 0 0 1 11.600 5.600" fill="none" stroke="#FFF3C6" stroke-width="1.700" stroke-linecap="round"/><rect x="8.700" y="17.300" width="6.600" height="4.200" rx="1.700" fill="#8FA7B1"/>',
  saat:'<circle cx="12" cy="12.600" r="8.900" fill="#2F9BFF"/><circle cx="12" cy="12.600" r="6.700" fill="#fff"/><path d="M12 8.800v4l2.500 1.500" fill="none" stroke="#10384A" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/>',
  hediye:'<rect x="4.300" y="10.500" width="15.400" height="10.200" rx="1.900" fill="#FF6B57"/><rect x="3" y="7" width="18" height="4.900" rx="1.600" fill="#FF8A79"/><path d="M10.200 7h3.600v13.700h-3.600Z" fill="#FFD34D"/><path d="M12 7C8.700 7 6.600 5.900 6.800 4c.2-1.900 2.500-2.300 3.800-.8.8.9 1.200 2.200 1.400 3.800.2-1.600.6-2.900 1.400-3.800 1.300-1.500 3.600-1.100 3.800.8C17.400 5.900 15.300 7 12 7Z" fill="none" stroke="#F2A900" stroke-width="1.700"/>',
  canavar:'<path d="M12 5.800V2.900M7.100 7.600 5 5.300M16.900 7.600 19 5.300M4.900 13H2.200M19.100 13h2.700M6.900 18l-2 2.100M17.100 18l2 2.100" stroke="var(--c2,#5B3BD8)" stroke-width="2.200" stroke-linecap="round"/><ellipse cx="12" cy="12.900" rx="7.700" ry="7.400" fill="var(--c1,#8B6BFF)"/><ellipse cx="9.300" cy="11.900" rx="1.900" ry="2.200" fill="#fff"/><ellipse cx="14.700" cy="11.900" rx="1.900" ry="2.200" fill="#fff"/><circle cx="9.700" cy="12.300" r="1" fill="#1b2440"/><circle cx="14.300" cy="12.300" r="1" fill="#1b2440"/><path d="M9.300 16.200c1.700 1.300 3.700 1.300 5.400 0" fill="none" stroke="#1b2440" stroke-width="1.500" stroke-linecap="round"/>',
  madalya:'<path d="M7.200 2.500h4l1.800 6.100-3.600 1.800ZM16.800 2.500h-4l-1.800 6.100 3.600 1.800Z" fill="#2F9BFF"/><circle cx="12" cy="14.900" r="6.500" fill="#FFC531"/><circle cx="12" cy="14.900" r="4.500" fill="#F6AC12"/><path d="M12 11.900l1 1.900 2.100.300-1.500 1.500.3 2.100-1.900-1-1.900 1 .3-2.100-1.500-1.500 2.100-.3Z" fill="#FFF1C6"/>',
  yol:'<path d="M5.500 20.500c0-5 13-3.700 13-8.700 0-3.600-6.800-2.600-6.800-6" fill="none" stroke="#FFD34D" stroke-width="3.300" stroke-linecap="round" stroke-dasharray="4.200 4.400"/><path d="M11.700 1.900v7.300" stroke="#7C5230" stroke-width="1.800" stroke-linecap="round"/><path d="M12.300 2.200h7l-1.900 2.300 1.900 2.400h-7Z" fill="#FF6B57" stroke="#FF6B57" stroke-linejoin="round"/><circle cx="5.500" cy="20" r="2.300" fill="#12B5A0"/>',
  takvim:'<rect x="3.300" y="4.700" width="17.400" height="16.200" rx="3" fill="#fff"/><path d="M3.300 9.900V7.700a3 3 0 0 1 3-3h11.400a3 3 0 0 1 3 3v2.200Z" fill="#FF6B57"/><path d="M8 2.900v3.600M16 2.900v3.600" stroke="#10384A" stroke-width="1.900" stroke-linecap="round"/><path d="M8.300 15l2.500 2.500 4.900-5" fill="none" stroke="#12B5A0" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round"/>',
  cark:'<circle cx="12" cy="13" r="9" fill="#FF6B57"/><path d="M12 13 12 4a9 9 0 0 1 7.800 4.500ZM12 13l7.800 4.500A9 9 0 0 1 12 22ZM12 13l-7.800 4.500a9 9 0 0 1 0-9Z" fill="#FFD34D"/><circle cx="12" cy="13" r="2.700" fill="#fff"/><path d="M9.700 1.500h4.600L12 6.100Z" fill="#10384A"/>',
  kart:'<rect x="7.300" y="2.800" width="13" height="16.600" rx="2.600" fill="#7A5CFF" transform="rotate(9 13.800 11)"/><rect x="3.900" y="4.500" width="13" height="16.600" rx="2.600" fill="#fff" stroke="#DCE8E6"/><path d="M10.400 9.700c-1.600-1.500-4.100-.3-3.500 2.100.3 1.200.8 1.500 1 2.700.2 1 .3 2 .9 2 .8 0 .7-2.100 1.600-2.100s.8 2.100 1.600 2.100c.6 0 .7-1 .9-2 .2-1.200.7-1.500 1-2.700.6-2.400-1.900-3.600-3.500-2.100Z" fill="#12B5A0"/>',
  inci:'<circle cx="12" cy="12" r="8.700" fill="#E9F2FF"/><circle cx="12" cy="12" r="8.700" fill="none" stroke="#B9CFEA" stroke-width="1.300"/><path d="M7.500 10.200A5.300 5.300 0 0 1 11 6.700" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>',
  tac:'<path d="M3.500 7.900l4.300 3.900L12 4.500l4.200 7.300 4.300-3.900-1.700 10.400H5.200Z" fill="#FFC531" stroke="#FFC531" stroke-width="1.500" stroke-linejoin="round"/><path d="M5.200 18.300h13.600v2.500H5.200Z" fill="#E79C0B"/><circle cx="12" cy="14.500" r="1.700" fill="#FF6B57"/>'
};
function svgKur(ic,b,sinif){ const s=document.createElementNS(NS,"svg"); s.setAttribute("viewBox","0 0 24 24"); s.setAttribute("width",b||24); s.setAttribute("height",b||24); s.setAttribute("aria-hidden","true"); s.setAttribute("focusable","false"); s.setAttribute("class","ik "+sinif); s.innerHTML=ic; return s; }
/* ik("kitap",24): çizgi ikon (rengi yazı renginden alır) · ikR("jeton",28): renkli ikon */
const ik=(ad,b)=> CIZGI[ad]? svgKur(CIZGI[ad],b,"ik-c") : RENKLI[ad]? svgKur(RENKLI[ad],b,"ik-r") : svgKur(CIZGI.soru,b,"ik-c");
const ikR=(ad,b)=> RENKLI[ad]? svgKur(RENKLI[ad],b,"ik-r") : ik(ad,b);
/* ------------------------------------------------------------------ */
/* TİTREŞİM VE SES                                                     */
/* ------------------------------------------------------------------ */
const TIT={sec:7,hafif:10,orta:18,dogru:[14,30,22],yanlis:[34,40,34],odul:[16,34,20,34,46],buyuk:[24,40,24,40,24,40,90]};
const titresimAcik=()=>oku("tepsi.titresim","1")!=="0";
function titresDizi(p){ try{ const u=navigator.userActivation; if(titresimAcik()&&navigator.vibrate&&(!u||u.hasBeenActive)) navigator.vibrate(p); }catch(e){} }
const titres=ad=>titresDizi(TIT[ad]||ad||10);
const ses=ad=>{ try{ A&&A.sfx(ad); }catch(e){} };

/* ------------------------------------------------------------------ */
/* KÜÇÜK PARÇALAR                                                      */
/* ------------------------------------------------------------------ */
/* tb({t,ik,ikR,renk,boy,gen,tikla,kapali,ad}) → tombul düğme */
function tb(o){
  const b=h("button",{type:"button",class:"tb"+(o.renk?" "+o.renk:"")+(o.boy?" "+o.boy:"")+(o.gen?" gen":"")+(o.sinif?" "+o.sinif:""),disabled:!!o.kapali,"aria-label":o.ad||null},
    o.ikR?ikR(o.ikR,o.ib||24):o.ik?ik(o.ik,o.ib||22):null, o.t!=null?h("span",null,o.t):null, o.son||null);
  let son=-1e9; if(o.tikla) b.addEventListener("click",e=>{ const t=e.timeStamp; if(t-son<340||ciftMi(e)) return; son=t; titres("sec"); o.tikla(e,b); });
  return b;
}
/* çift dokunuş aynı işi iki kez yapmasın (satış, hediye, satın alma). Düğme arada yeniden çizilmiş olabilir: aynı noktaya 340 ms içinde gelen ikinci dokunuş sayılmaz.
   Süre parmağın dokunma anıyla (timeStamp) ölçülür: ilk dokunuş ekranı kurarken telefon takılsa da ikincisi geç sayılmaz */
const BAS={t:-1e9,x:0,y:0};
function ciftMi(e){ if(!e||!e.detail) return false; const t=e.timeStamp, c=t-BAS.t<340&&Math.abs(e.clientX-BAS.x)<26&&Math.abs(e.clientY-BAS.y)<26; if(!c){ BAS.t=t; BAS.x=e.clientX; BAS.y=e.clientY; } return c; }
/* kapanırken ekranda kısa süre daha duran pencere artık dokunuş almaz, altındakine de geçirmez */
const kapaliyken=(kat,acikMi)=>["click","pointerdown"].forEach(n=>kat.addEventListener(n,e=>{ if(!acikMi()){ e.stopPropagation(); e.preventDefault(); } },true));
/* GENEL KURAL: çift dokunuşun ikincisi, ekran değiştiği için parmağın altına yeni gelen bir düğmeye düşerse hiç sayılmaz ("Devam" → sonraki sorunun jokeri gibi).
   Süre sayılan son dokunuştan başlar: art arda bilerek geliştirmek yutulmaz; yalnız çok sık vurma (170 ms altı) sürdükçe beklenir.
   Mini oyunların oyun alanı dışında kalır: orada hızlı dokunmak oyunun kendisidir. */
const VUR={t:-1e9,s:-1e9,x:0,y:0,el:null};
document.addEventListener("click",e=>{ if(!e.detail) return; const q=e.target, el=(q.labels&&q.labels[0])||(q.closest&&(q.closest("label")||q.closest("button,a,[role=button]")))||q, t=e.timeStamp;
  const yakin=(t-VUR.t<340||t-VUR.s<170)&&Math.hypot(e.clientX-VUR.x,e.clientY-VUR.y)<26, oyun=q.closest&&q.closest(".mo-alan,.ak-tahta"); VUR.s=t; if(yakin&&el!==VUR.el&&!oyun){ e.stopImmediatePropagation(); e.preventDefault(); return; } VUR.t=t; VUR.x=e.clientX; VUR.y=e.clientY; VUR.el=el; },true);
/* yuvarlak köşeli ikon düğmesi */
function yd(ikon,ad,tikla,o){ o=o||{}; const b=h("button",{type:"button",class:"yd"+(o.koyu?" koyu":"")+(o.sinif?" "+o.sinif:""),"aria-label":ad,title:ad}, typeof ikon==="string"?ik(ikon,o.b||24):ikon); if(tikla) b.addEventListener("click",e=>{ titres("sec"); tikla(e,b); }); return b; }
const cip=(t,renk,ikon)=>h("span",{class:"cip"+(renk?" "+renk:"")}, ikon? (typeof ikon==="string"?ikR(ikon,17):ikon) : null, t);
function cubuk(oran,renk){ const i=h("i",{style:{width:Math.round(Math.max(0,Math.min(1,oran||0))*100)+"%"}}), e=h("div",{class:"cubuk"+(renk?" r-"+renk:"")},i); e.oran=x=>{ i.style.width=Math.round(Math.max(0,Math.min(1,x))*100)+"%"; }; return e; }
/* halka({boy,kalin,oran,renk,ic}) → ilerleme halkası; el.oran(x) ile güncellenir */
function halka(o){
  const b=o.boy||56,k=o.kalin||6,r=(b-k)/2,C=2*Math.PI*r, s=document.createElementNS(NS,"svg"); s.setAttribute("viewBox",`0 0 ${b} ${b}`); s.setAttribute("width",b); s.setAttribute("height",b); s.setAttribute("aria-hidden","true");
  s.innerHTML=`<circle cx="${b/2}" cy="${b/2}" r="${r}" fill="${o.dolgu||"none"}" stroke="${o.zemin||"#DCEAE8"}" stroke-width="${k}"/><circle class="dol" cx="${b/2}" cy="${b/2}" r="${r}" fill="none" stroke="${o.renk||"var(--t-tea)"}" stroke-width="${k}" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 ${b/2} ${b/2})"/>`;
  const d=s.querySelector(".dol"), e=h("span",{class:"halka",style:{width:b+"px",height:b+"px"}},s,o.ic!=null?h("span",{class:"halka-ic"},o.ic):null);
  e.oran=x=>{ x=Math.max(0,Math.min(1,x||0)); d.style.strokeDashoffset=C*(1-x); d.style.opacity=x>0?1:0; }; e.oran(o.oran); return e;
}
/* sayıyı sayarak artırır */
function say(el,a,b,ms,bicim){ const f=bicim||(x=>A.fmt(x)); if(az()||a===b||!(ms>0)){ el.textContent=f(b); return Promise.resolve(); }
  return new Promise(coz=>{ const t0=performance.now(); const ad=t=>{ if(!el.isConnected&&t-t0>200){ el.textContent=f(b); return coz(); } const k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,3); el.textContent=f(Math.round(a+(b-a)*e)); if(k<1) requestAnimationFrame(ad); else coz(); }; requestAnimationFrame(ad); }); }
const kartBas=(ikon,renk,baslik,alt,son)=>h("div",{class:"satir r-"+(renk||"tea")}, h("span",{class:"ikon-kare"}, typeof ikon==="string"?ik(ikon,26):ikon), h("div",{class:"orta"}, h("h3",{class:"bas2"},baslik), alt?h("p",{class:"soluk minik"},alt):null), son||null);

/* cevaplar({s:[metin ya da öğe,...], d:doğru sıra, sec:(i,ok)=>..., iki, harf}) → {el, dugmeler, goster(i), ele(i), kapat()}
   goster(i) doğruyu yeşil, seçileni (yanlışsa) kırmızı yapar; i=-1 süre doldu demektir. rec() çağrısı ekranın işidir. */
function cevaplar(o){
  let bitti=false; const B=o.s.map((t,i)=>h("button",{type:"button",class:"cevap",onclick:e=>{ if(bitti||B[i].disabled||ciftMi(e)) return; o.sec&&o.sec(i,i===o.d); }}, o.harf===false?null:h("span",{class:"harf","aria-hidden":"true"},"ABCDEFGH"[i]), h("span",{class:"yz"},t)));
  const el=h("div",{class:"cevaplar"+(o.iki?" iki":""),role:"group","aria-label":"Seçenekler"},B), im=(b,ad)=>{ const x=b.querySelector(".harf"); if(x) x.replaceChildren(ik(ad,22)); };
  return { el, dugmeler:B, get bitti(){ return bitti; }, kapat(){ bitti=true; B.forEach(b=>{ b.disabled=true; }); },
    ele(i){ B[i].disabled=true; B[i].classList.add("elendi"); },
    goster(i){ if(bitti) return; bitti=true; B.forEach((b,k)=>{ b.disabled=true; if(k===o.d){ b.classList.remove("elendi"); b.classList.add("dogru"); im(b,"tik"); if(i===o.d) b.classList.add("vur"); } else if(k===i){ b.classList.add("yanlis","vur"); im(b,"kapat"); } else b.classList.add("solgun"); }); } };
}
/* geriBildirim({ok, baslik, puan, dogrusu, metin, ek, dugme, tikla, oto:ms, sabit}) → {el, kapat()}
   sabit:true ekranın altına yapışır. oto verilirse düğme dolar ve kendiliğinden devam eder; dokunmak hemen geçer. */
function geriBildirim(o){
  let bitti=false, t=0; const ilerle=()=>{ if(bitti) return; bitti=true; clearTimeout(t); o.tikla&&o.tikla(); };
  const d=h("button",{type:"button",class:"tb",onclick:e=>{ if(ciftMi(e)) return; titres("sec"); ilerle(); }}, o.oto&&!az()?h("span",{class:"oto",style:{animationDuration:o.oto+"ms"}}):null, h("span",null,o.dugme||"Devam"));
  const ic=[o.dogrusu?h("p",null,h("b",null,"Doğrusu: "),o.dogrusu):null, o.metin?h("p",null,o.metin):null, o.ek||null].filter(Boolean);
  const el=h("div",{class:"gb"+(o.ok?"":" no")+(o.sabit?" sabit":""),role:"status","aria-live":"polite"}, h("div",{class:"gb-bas"}, h("span",{class:"gb-im"},ik(o.ok?"tik":"kapat",24)), h("b",null,o.baslik||(o.ok?"Doğru!":"Olmadı")), o.puan?h("span",{class:"cip"},o.puan):null), ic.length?h("div",{class:"gb-ic"},ic):null, o.tikla?d:null);
  if(o.oto) t=setTimeout(()=>{ if(el.isConnected) ilerle(); },o.oto); requestAnimationFrame(()=>{ try{ if(o.tikla) d.focus({preventScroll:true}); }catch(e){} });
  return { el, dugme:d, bekle(){ clearTimeout(t); const x=d.querySelector(".oto"); x&&x.remove(); }, kapat(){ bitti=true; clearTimeout(t); el.remove(); } };
}

/* ------------------------------------------------------------------ */
/* TELEFONUN GERİ TUŞU                                                 */
/* ------------------------------------------------------------------ */
const GERI=[]; let itildi=false, cikisAn=0;
/* geri(fn): geri tuşu basılınca çağrılacak işi yığına koyar; dönen işlev kaydı siler */
function geri(fn){ const o={fn}; GERI.push(o); return ()=>{ const i=GERI.indexOf(o); if(i>=0) GERI.splice(i,1); }; }
function it(){ if(itildi) return; try{ history.pushState({tepsi:1},""); itildi=true; }catch(e){} }
function geriIsle(){
  const son=GERI[GERI.length-1];
  if(son){ GERI.pop(); try{ son.fn(); }catch(e){ console.warn("geri",e); } return true; }
  const m=[...document.querySelectorAll(".modal")].pop(); if(m){ m.dispatchEvent(new MouseEvent("click",{bubbles:false})); document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"})); return true; }
  if(!A) return false;
  const bitir=document.querySelector(".ghead .btn.ghost,[data-geri]"); if(bitir&&bitir.offsetParent!==null){ bitir.click(); return true; }
  /* sınıf kodu, hesap ve ilk karşılama ekranları atlanamaz: geri tuşu buralarda uygulamadan çıkarır */
  if(!A.gateOk()||document.querySelector(".bs-giris,.bs-karsila")) return false;
  if(A.sekme!=="home"){ A.home(); return true; }
  if(performance.now()-cikisAn<2600) return false;
  cikisAn=performance.now(); bildir("Çıkmak için bir kez daha geri bas",{im:"cikis"}); return "bekle";
}
addEventListener("popstate",()=>{ itildi=false; const r=geriIsle(); if(r===true) it(); else if(r==="bekle") setTimeout(it,2700); });
document.addEventListener("click",it,true);
addEventListener("keydown",e=>{ if(e.key==="Escape"&&GERI.length&&!e.defaultPrevented){ const o=GERI.pop(); o.fn(); } });
/* klavye: pencere açıkken Tab arkadaki ekrana kaçmaz, pencerenin içinde döner */
const ODAK='button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
addEventListener("keydown",e=>{ if(e.key!=="Tab"||e.defaultPrevented) return; const m=[...document.querySelectorAll('.modal[aria-modal="true"]')].filter(x=>x.getClientRects().length&&!x.classList.contains("git")&&!x.classList.contains("kapaniyor")).pop(); if(!m) return;
  const F=[...m.querySelectorAll(ODAK)].filter(x=>x.getClientRects().length&&getComputedStyle(x).visibility!=="hidden"), a=document.activeElement, i=F.indexOf(a); if(!F.length){ e.preventDefault(); return; }
  if(!m.contains(a)||(e.shiftKey? i<=0 : i===F.length-1)){ e.preventDefault(); F[e.shiftKey?F.length-1:0].focus(); } });

/* ------------------------------------------------------------------ */
/* ALTTAN AÇILAN SAYFA                                                 */
/* ------------------------------------------------------------------ */
/* sayfa({baslik, im, renk, ic, son, ust, sinif, kilitli, kapaninca}) → {el,kart,ic,kapat(),baslik(t),doldur(...)}
   ic: öğe, dizi ya da (S)=>öğeler. kilitli: dış dokunuş ve sürükleme kapatmaz. */
function sayfa(o){
  let acik=true, geriSil=null; const once=document.activeElement;
  const bas=h("h2",null,o.baslik||""), ic=h("div",{class:"alt-ic"}), sonK=h("div",{class:"alt-son",hidden:!o.son});
  const S={ kapat(){ if(!acik) return; acik=false; geriSil&&geriSil(); kat.classList.add("kapaniyor"); setTimeout(()=>kat.remove(),az()?0:210); try{ o.kapaninca&&o.kapaninca(); }catch(e){ console.warn(e); } try{ once&&once.isConnected&&once.focus&&once.focus({preventScroll:true}); }catch(e){} },
    baslik(t){ bas.textContent=t; }, doldur(...k){ ic.replaceChildren(...k.flat()); return S; }, son(...k){ sonK.replaceChildren(...k.flat()); sonK.hidden=!k.length; return S; }, get acik(){ return acik; } };
  const x=o.kapatYok?null:yd("kapat","Kapat",()=>S.kapat(),{b:20});
  const ust=h("div",{class:"alt-bas"}, o.im?h("span",{class:"ikon-kare r-"+(o.renk||"tea"),style:{width:"42px",height:"42px"}}, typeof o.im==="string"?(RENKLI[o.im]?ikR(o.im,26):ik(o.im,24)):o.im):null, bas, o.ust||null, x);
  const kart=h("div",{class:"alt-kart",tabindex:"-1"}, ust, ic, sonK), fon=h("div",{class:"alt-fon",onclick:()=>{ if(!o.kilitli) S.kapat(); }});
  const kat=h("div",{class:"modal alt-kat"+(o.sinif?" "+o.sinif:""),role:"dialog","aria-modal":"true","aria-label":o.baslik||"Pencere"}, fon, kart);
  S.el=kat; S.kart=kart; S.ic=ic; kapaliyken(kat,()=>acik); document.body.append(kat); if(!o.kilitli) surukle(kart,ust,ic,()=>S.kapat());
  geriSil=geri(()=>S.kapat());
  const kid=typeof o.ic==="function"?o.ic(S):o.ic; if(kid) S.doldur(kid); if(o.son){ const s=typeof o.son==="function"?o.son(S):o.son; if(s) S.son(s); }
  requestAnimationFrame(()=>{ try{ kart.focus({preventScroll:true}); }catch(e){} }); titres("sec"); return S;
}
/* başlıktan ya da en üstteyken içerikten aşağı çekerek kapatma */
function surukle(kart,bas,ic,kapat){
  let y0=0,t0=0,dy=0,tut=false; const koy=y=>{ kart.style.transition="none"; kart.style.transform=y>0?`translateY(${y}px)`:""; };
  const birak=()=>{ if(!tut) return; tut=false; const hiz=dy/Math.max(1,performance.now()-t0); if(dy>130||(dy>36&&hiz>.55)) kapat(); else { kart.style.transition="transform .22s cubic-bezier(.2,.8,.2,1)"; kart.style.transform=""; } dy=0; };
  bas.addEventListener("pointerdown",e=>{ if(e.target.closest("button")) return; tut=true; y0=e.clientY; t0=performance.now(); dy=0; try{ bas.setPointerCapture(e.pointerId); }catch(x){} });
  bas.addEventListener("pointermove",e=>{ if(!tut) return; dy=Math.max(0,e.clientY-y0); koy(dy); }); bas.addEventListener("pointerup",birak); bas.addEventListener("pointercancel",birak);
  let bx=0,by=0,izle=false;
  ic.addEventListener("touchstart",e=>{ izle=ic.scrollTop<=0&&e.touches.length===1&&!e.target.closest("input,textarea,canvas,[data-surukleme]"); bx=e.touches[0].clientX; by=e.touches[0].clientY; },{passive:true});
  ic.addEventListener("touchmove",e=>{ if(!izle) return; const d=e.touches[0].clientY-by, q=Math.abs(e.touches[0].clientX-bx); if(!tut){ if(d<-4||q>d+6){ izle=false; return; } if(d>9&&ic.scrollTop<=0){ tut=true; y0=e.touches[0].clientY; t0=performance.now(); } else return; } if(e.cancelable) e.preventDefault(); dy=Math.max(0,e.touches[0].clientY-y0); koy(dy); },{passive:false});
  ic.addEventListener("touchend",birak); ic.addEventListener("touchcancel",birak);
}

/* ------------------------------------------------------------------ */
/* ORTADAKİ PENCERE                                                    */
/* ------------------------------------------------------------------ */
/* kutu({im,renk,baslik,metin,ic,dugmeler:[{t,renk,tikla,ik}],kapanir,sinif,kapaninca}) → {el,kapat()} */
function kutu(o){
  let acik=true, geriSil=null; const K={ kapat(neden){ if(!acik) return; acik=false; geriSil&&geriSil(); kat.style.transition="opacity .16s"; kat.style.opacity="0"; setTimeout(()=>kat.remove(),az()?0:170); try{ o.kapaninca&&o.kapaninca(neden); }catch(e){ console.warn(e); } }, get acik(){ return acik; } };
  const im=o.im? (typeof o.im==="string"? h("div",{style:{display:"grid",placeItems:"center",marginBottom:"10px"}}, RENKLI[o.im]?ikR(o.im,68):h("span",{class:"ikon-kare r-"+(o.renk||"tea"),style:{width:"68px",height:"68px",borderRadius:"24px"}},ik(o.im,38))) : o.im) : null;
  const dg=(o.dugmeler||[]).map(d=>tb(Object.assign({gen:true},d,{tikla:e=>{ if(d.kal){ d.tikla&&d.tikla(e,K); return; } K.kapat("dugme"); d.tikla&&d.tikla(e,K); }})));
  const kart=h("div",{class:"kutu",tabindex:"-1"}, o.kapanir&&!o.kapatYok?yd("kapat","Kapat",()=>K.kapat("x"),{b:18,sinif:"kutu-x"}):null, im, o.baslik?h("h2",null,o.baslik):null, o.metin?h("p",null,o.metin):null, o.ic||null, dg.length?h("div",{class:"dg"},dg):null);
  const kat=h("div",{class:"modal kutu-kat"+(o.sinif?" "+o.sinif:""),role:"dialog","aria-modal":"true","aria-label":o.baslik||"Pencere",onclick:e=>{ if(e.target===kat&&o.kapanir) K.kapat("dis"); }}, kart);
  K.el=kat; K.kart=kart; kapaliyken(kat,()=>acik); document.body.append(kat); geriSil=geri(()=>{ if(o.geri) o.geri(K); else K.kapat("geri"); }); requestAnimationFrame(()=>{ try{ kart.focus({preventScroll:true}); }catch(e){} }); return K;
}

/* ------------------------------------------------------------------ */
/* BİLDİRİMLER                                                         */
/* ------------------------------------------------------------------ */
let bilKat=null; const BIL=[];
const IM_AD={"🪙":"jeton","🔥":"alev","⭐":"yildiz","🌟":"yildiz","🏆":"kupa","🎁":"hediye","🃏":"kart","💖":"kalp","❤":"kalp","🎉":"madalya","🏅":"madalya","👑":"tac","🔊":"ses","🔇":"sessiz","🎵":"muzik","🔒":"kilit","⚠":"uyari","✅":"tik","💡":"ampul","🧰":"sandik","📦":"sandik","⚡":"simsek","📚":"konu","☁":"bulut"};
/* bildir("🪙 +50 jeton") ya da bildir("metin",{im:"jeton",sure:2600,tikla}) */
function bildir(m,o){
  o=o||{}; let metin=m==null?"":m, im=o.im; if(typeof metin==="string"&&!im){ const e=metin.match(/^(\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*)\s*/u); if(e){ im=IM_AD[e[1].replace(/\uFE0F/g,"")]||e[1]; metin=metin.slice(e[0].length); } }
  if(!bilKat){ bilKat=h("div",{class:"bildirimler",role:"status","aria-live":"polite"}); document.body.append(bilKat); }
  const ayni=BIL.find(b=>b.metin===metin); if(ayni){ ayni.yenile(); return ayni; }
  while(BIL.length>=2) BIL[0].git();
  const ikon=im? (typeof im!=="string"? im : RENKLI[im]? ikR(im,22) : CIZGI[im]? ik(im,20) : document.createTextNode(im)) : null;
  const el=h("div",{class:"bildirim"}, ikon?h("span",{class:"im"},ikon):null, h("span",null,metin));
  let t=0; const B={metin,el,yenile(){ clearTimeout(t); t=setTimeout(B.git,o.sure||2500); }, git(){ clearTimeout(t); const i=BIL.indexOf(B); if(i>=0) BIL.splice(i,1); el.classList.add("git"); setTimeout(()=>el.remove(),220); }};
  el.addEventListener("click",()=>{ B.git(); o.tikla&&o.tikla(); }); BIL.push(B); bilKat.append(el); B.yenile(); return B;
}

/* ------------------------------------------------------------------ */
/* ÖDÜL SIRASI: pencereler asla üst üste açılmaz                       */
/* ------------------------------------------------------------------ */
/* sirayaKoy("seviye",bitti=>{ ...pencereyi aç; kapanınca bitti()... },{onc:2,yer:"lobi"|"her"}) */
const SIRA=[], TUT=new Set(); let suan=null;
function sirayaKoy(ad,kur,o){ o=o||{}; if(!o.cok&&(SIRA.some(s=>s.ad===ad)||(suan&&suan.ad===ad))) return; SIRA.push({ad,kur,onc:o.onc==null?5:o.onc,yer:o.yer||"her"}); SIRA.sort((a,b)=>a.onc-b.onc); setTimeout(siraTik,80); }
const oyunda=()=>!!document.querySelector(".qcard:not(.res),.oy-kok:not(.bitti)")&&A&&!A.sekme;
function siraTik(){
  if(suan||!SIRA.length||!A||TUT.size||document.hidden||oyunda()||document.querySelector(".modal,.tut-ov,.perde:not(.git),.lb-daire")) return;
  const i=SIRA.findIndex(s=>s.yer==="her"||A.sekme==="home"&&document.querySelector(".lobi")); if(i<0) return; const s=suan=SIRA.splice(i,1)[0]; let bit=false;
  const bitti=()=>{ if(bit) return; bit=true; suan=null; setTimeout(siraTik,200); }; try{ if(s.kur(bitti)===false) bitti(); }catch(e){ console.warn("sıra",s.ad,e); bitti(); }
}
setInterval(siraTik,600);
/* sıra bir animasyon sürerken bekletilebilir: siraTut("sonuc",true/false) */
const siraTut=(k,v)=>{ if(v) TUT.add(k); else { TUT.delete(k); setTimeout(siraTik,120); } };

/* ------------------------------------------------------------------ */
/* GEÇİŞ PERDESİ: ağır 3B sahneler kurulurken                          */
/* ------------------------------------------------------------------ */
let perdeEl=null;
/* tek başına anlaşılan bilgi: kısa bir soru ve doğru cevabı. Görsele ya da şıklara bağlı sorular atlanır. */
const BAGLI=/yukarıdaki|aşağıdaki|görsel|resim|fotoğraf|görülen|hangisi değil|hangileri|boşluk|_{2,}|hangisidir|hangisi/i;
function ipucuSoru(){ try{ const P=A.P.mcq; for(let i=0;i<60;i++){ const q=P[Math.floor(Math.random()*P.length)]; if(q&&!q.img&&q.q&&q.o&&q.q.length<84&&String(q.o[0]).length<64&&!BAGLI.test(q.q)) return q; } }catch(e){} return null; }
function ipucu(){ const q=ipucuSoru(); return q? {s:q.q,c:String(q.o[0])} : {s:"",c:"Her gün biraz çalışmak, bir gecede çok çalışmaktan daha kalıcıdır."}; }
/* hangi ekran kabuğu açık? CSS'teki pahalı :has() kuralları yerine sınıf: sahnedeki her küçük yazı değişiminde bütün sayfa yeniden hesaplanmasın */
function kabukSec(){ const v=x=>!!document.querySelector(x); document.body.classList.toggle("eski-kabuk",v(".clinic-shell,.city-shell,.lm-shell")); KOK.classList.toggle("sh-acik",v(".sh-kok")); KOK.classList.toggle("sh-liste",v(".sh-lk")); }
/* index.html'deki sabit açılış perdesi: ilk ekran gelince kalkar */
function acilisKapat(hemen){ const a=document.getElementById("acilis"); if(!a||a.dataset.git) return; if(hemen){ a.remove(); return; } a.dataset.git=1; a.classList.add("git"); setTimeout(()=>a.remove(),360); }
function perde(o){ o=o||{}; acilisKapat(true); if(perdeEl) perdeEl.remove();
  const el=perdeEl=document.createElement("div"); el.className="perde"; el.setAttribute("role","status"); el.innerHTML='<div class="pic"><div class="dis"></div><b></b><p></p></div>'; el.querySelector(".dis").append((()=>{ const s=ik("dis",104); s.setAttribute("class","ik"); s.innerHTML='<path fill="#fff" d="M12 5.200C10.500 3.800 8.900 3.200 7.300 3.400 4.300 3.700 2.900 6.300 3.400 9.400c.5 2.700 1.500 3.600 1.900 6.300.4 2.600.8 5.400 2.600 5.400 2 0 1.800-5.100 4.100-5.100s2.100 5.100 4.100 5.100c1.800 0 2.200-2.800 2.600-5.400.4-2.700 1.400-3.600 1.900-6.300.5-3.100-.9-5.700-3.900-6-1.600-.2-3.200.4-4.700 1.800Z"/><path d="M9.300 10.200v1M14.700 10.200v1M10 13.200c1.300.9 2.700.9 4 0" stroke="#0B8577" stroke-width="1.400" stroke-linecap="round" fill="none"/>'; return s; })());
  el.querySelector("b").textContent=o.baslik||"Hazırlanıyor"; { const i=o.ipucu===false||!A?null:typeof o.ipucu==="string"?{s:"",c:o.ipucu}:ipucu(), p=el.querySelector("p"); if(i){ if(i.s){ const s=document.createElement("small"); s.textContent=i.s; p.append(s); } const c=document.createElement("span"); c.textContent=i.c; p.append(c); } else p.remove(); } document.body.append(el);
  return { el, ac(){ if(el!==perdeEl) return; perdeEl=null; el.classList.add("git"); setTimeout(()=>el.remove(),360); } }; }
const kare=n=>new Promise(r=>{ const f=()=>{ if(n--<=0) r(); else requestAnimationFrame(f); }; f(); });
/* perdeyle(baslik,is): perdeyi çizdirir, işi yapar, kareler akmaya başlayınca açar. perdeBekle(söz): 3B sahne programlarını derlerken perdeyi kapalı tutar */
const PB=[]; const perdeBekle=p=>{ PB.push(p); };
async function perdeyle(baslik,is,o){ const p=perde({baslik,ipucu:o&&o.ipucu}), t0=performance.now(); let sinir=t0+(o&&o.enCok||4200); PB.length=0; await kare(2); await bekle(40); try{ await is(); }catch(e){ console.warn(e); }
  let son=performance.now(), iyi=0; while(performance.now()<sinir){ await kare(1); if(PB.length){ await Promise.race([Promise.all(PB.splice(0)).catch(()=>{}),bekle(12000)]); son=performance.now(); iyi=0; sinir=Math.max(sinir,son+2500); continue; } const n=performance.now(); iyi=n-son<70?iyi+1:0; son=n; if(iyi>=3&&n-t0>(o&&o.enAz||520)) break; } p.ac(); }

/* ------------------------------------------------------------------ */
/* ÜST ÇUBUK VE ALT MENÜ                                               */
/* ------------------------------------------------------------------ */
let hud=null, H=null, nav=null;
const ACIL={ ogren:()=>true, clinic:()=>LK("klinik"), home:()=>true, league:()=>LK("sinif"), city:()=>LK("sehir") };
const LK=x=>{ try{ return UI.acik? UI.acik(x) : true; }catch(e){ return true; } };
const SEK=[["ogren","kitap","Öğren"],["clinic","bina","Klinik"],["home","ev","Ana"],["league","kupa","Sınıf"],["city","sehir","Şehir"]];
const KILIT={clinic:"Kliniğin, ilk hastan Deniz'in tepsisini hazırlayınca açılır",league:"Sınıf, 3. seviyede açılır",city:"Şehir, 4. seviyede açılır"};
/* sekme ve üst çubuk resimleri: 3B modellerden çizilir, hazır olana dek çizgi ikon durur */
const evreNo=()=>{ try{ return A.idPetStage(); }catch(e){ return 0; } };
const TABRES={ ogren:()=>"kitap", clinic:()=>{ const c=A.S.clinic||{}; return "klinik:"+(c.landTier<0||!(c.buildTier>=1)?1:Math.min(10,c.buildTier)); }, home:()=>"yuz:"+evreNo()+":mutlu", league:()=>"kupa", city:()=>"sehir" };
/* git("clinic"): sekme değiştirir; ağır 3B ekranlarda perde kullanır */
let gecis=false;
async function git(id){
  if(gecis) return; if(!(ACIL[id]||(()=>true))()){ titres("yanlis"); bildir(KILIT[id]||"Henüz kilitli",{im:"kilit"}); return; }
  try{ A.ISO_STATE.msheet=null; }catch(e){}
  const f={ogren:()=>UI.ogren?UI.ogren():A.atlas(),clinic:A.clinic,home:A.home,league:A.leagueScreen,city:A.cityScreen,profile:A.profileScreen}[id]; if(!f) return;
  if((id==="clinic"||id==="city")&&A.sekme!==id){ gecis=true; try{ await perdeyle(id==="clinic"?"Klinik hazırlanıyor":"Şehre gidiliyor",()=>f()); } finally{ gecis=false; } } else f();
}
function hudKur(){
  const C=2*Math.PI*21, s=document.createElementNS(NS,"svg"); s.setAttribute("viewBox","0 0 48 48"); s.setAttribute("class","g-halka"); s.innerHTML=`<circle cx="24" cy="24" r="21" class="g-ring-bg"/><circle cx="24" cy="24" r="21" class="g-ring" style="stroke-dasharray:${C};stroke-dashoffset:${C}"/>`;
  H={C,halka:s.querySelector(".g-ring"),yuz:h("span",{class:"g-face"}),sv:h("span",{class:"g-lv"}),ad:h("b",null),alt:h("span",null),seri:h("b",null),jeton:h("b",null)};
  H.kim=h("button",{type:"button",class:"g-kim","aria-label":"Profilim",onclick:()=>{ titres("sec"); git("profile"); }}, h("span",{class:"g-av"},s,H.yuz,H.sv), h("span",{class:"g-ad"},H.ad,H.alt));
  H.seriB=h("button",{type:"button",class:"g-pill g-streak","aria-label":"Günlük seri",onclick:()=>{ titres("sec"); UI.bugun?UI.bugun():git("home"); }}, ikR("alev",22), H.seri);
  H.jetonB=h("button",{type:"button",class:"g-pill g-coins","aria-label":"Jetonlarım",onclick:()=>{ if(A.sekme!=="clinic") git("clinic"); }}, ikR("jeton",24), H.jeton);
  hud=h("div",{class:"g-hud",role:"region","aria-label":"Oyuncu durumu",hidden:true}, H.kim, H.seriB, H.jetonB); document.body.append(hud);
}
function gameHud(){
  if(!hud) hudKur(); const goster=!!A.sekme, gizliydi=hud.hidden, S=A.S; hud.hidden=!goster; KOK.classList.toggle("g-hud-on",goster); if(!goster) return;
  const L=A.levelOf(S.xp||0), oran=L.to?((S.xp||0)-L.from)/(L.to-L.from):1; let seri=0; try{ seri=A.streakNow(); }catch(e){}
  H.halka.style.strokeDashoffset=H.C*(1-Math.max(0,Math.min(1,oran)));
  const yuz=S.avatar||"🦷"; if(H.yuz.dataset.y!==yuz){ H.yuz.dataset.y=yuz; H.yuz.replaceChildren(yuz==="🦷"?(()=>{ const i=ik("dis",24); i.style.color="var(--t-tea)"; return i; })():yuz); delete H.yuz.dataset.r; } if(yuz==="🦷"&&UI.resimKoy) UI.resimKoy(H.yuz,"yuz:"+evreNo()+":mutlu",40);
  H.sv.textContent=L.i+1; H.ad.textContent=S.nick||"Oyuncu"; H.alt.textContent=S.title||L.title; H.seri.textContent=seri; H.seriB.classList.toggle("on",seri>0); H.seriB.setAttribute("aria-label",`Günlük seri: ${seri} gün`);
  if(gizliydi||!H.jeton.textContent) H.jeton.textContent=A.fmt(S.coins||0);
}
function updateTabBar(){
  try{ A.gameHud(); }catch(e){ console.warn("hud",e); }
  const id=A.sekme; if(!nav){ nav=h("nav",{class:"m-tabbar no-sec","aria-label":"Ana menü"}, SEK.map(([k,ikon,t])=>{ const b=h("button",{type:"button",class:"m-tab"+(k==="home"?" orta":""),onclick:()=>{ if(A.sekme===k&&k!=="ogren"&&k!=="league"){ if(k==="home"&&UI.lobiDurt) UI.lobiDurt(); return; } titres("sec"); git(k); }}, h("span",{class:"ic","aria-hidden":"true"},ik(ikon,k==="home"?30:25)), h("span",{class:"lb"},t)); b.dataset.k=k; return b; })); document.body.append(nav); }
  if(UI.resimKoy) nav.querySelectorAll(".m-tab").forEach(b=>{ const k=b.dataset.k; UI.resimKoy(b.querySelector(".ic"),TABRES[k](),k==="home"?46:32); });
  const goster=!!id&&id!=="profile"; nav.hidden=!goster; KOK.classList.toggle("m-tabs",goster); const tam=goster&&(id==="clinic"||id==="city"); KOK.classList.toggle("m-full",tam); KOK.classList.toggle("tam-ekran",tam||id==="home"&&!!document.querySelector(".lobi"));
  const N=sayaclar(); nav.querySelectorAll(".m-tab").forEach(b=>{ const k=b.dataset.k, on=k===id, kl=!(ACIL[k]||(()=>true))(); b.classList.toggle("on",on); if(on) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current"); b.classList.toggle("kilit",kl);
    b.querySelectorAll(".dot,.kl").forEach(e=>e.remove()); if(kl) b.append(h("span",{class:"kl"},ik("kilit",12))); else if(N[k]) b.append(h("span",{class:"dot"},N[k]===true?"!":String(N[k]))); });
}
function sayaclar(){ const N={}; try{ const S=A.S; if(S.clinic&&S.clinic.buildTier>=1){ const c=A.casesState().q.length; if(c) N.clinic=c; } }catch(e){} try{ if(UI.sayac) Object.assign(N,UI.sayac()); }catch(e){} return N; }

/* ------------------------------------------------------------------ */
/* ------------------------------------------------------------------ */
/* TELEFONA YÜKLEME                                                    */
/* ------------------------------------------------------------------ */
/* Ana ekrandan açılınca oyun tam ekran ve internetsiz çalışır. Android'de tarayıcının kendi yükleme penceresi açılır, iPhone'da yol gösterilir.
   Oyun zaten ana ekrandan açıldıysa ya da tarayıcı yükleyemiyorsa hiçbir yerde görünmez. */
let yukleOlay=null; addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); yukleOlay=e; });
addEventListener("appinstalled",()=>{ yukleOlay=null; bildir("Tepsi telefonuna yüklendi",{im:"tik"}); });
const yukluMu=()=>{ try{ return navigator.standalone===true||["standalone","fullscreen"].some(m=>matchMedia("(display-mode: "+m+")").matches); }catch(e){ return false; } };
const yukleYolu=()=>yukluMu()||A.DEMO||!/^https?:$/.test(location.protocol)? "" : yukleOlay? "pencere" : /iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1)? "ios" : "";
function yukle(){
  const y=yukleYolu(); if(y==="pencere"){ const o=yukleOlay; yukleOlay=null; try{ o.prompt(); }catch(e){ console.warn("yükleme",e); } return; } if(y!=="ios") return;
  const adim=(n,ikon,b,k)=>h("li",{class:"yk-adim"}, h("span",{class:"ikon-kare r-mavi"},ik(ikon,26)), h("span",null,h("b",null,n+". "+b),h("small",null,k)));
  sayfa({baslik:"Telefonuna yükle",im:"yukle",renk:"mavi",ic:()=>[ h("p",{class:"soluk"},"Tepsi ana ekranında bir oyun gibi durur, tam ekran ve internetsiz açılır."),
    h("ol",{class:"yk-adimlar"}, adim(1,"paylas","Paylaş düğmesine dokun","Tarayıcının alt ya da üst çubuğunda"), adim(2,"ekleKare","Ana Ekrana Ekle'yi seç","Görünmüyorsa listeyi aşağı kaydır"), adim(3,"tik","Ekle'ye dokun","Yeni simgeden aç")),
    h("p",{class:"yk-not"}, A.bulutDurum&&A.bulutDurum().ad?"İlk açılışta sınıf kodunu, takma adını ve PIN'ini yaz. İlerlemen olduğu gibi gelir.":"Önce Ayarlar, Gelişmiş bölümünden hesap aç. Yoksa ilerlemen yeni simgeye geçmez.") ]});
}

const UI=window.TEPSI_UI={ surum:1, yukle, yukleYolu, ik, ikR, CIZGI, RENKLI, tb, yd, cip, cubuk, halka, say, kartBas, cevaplar, geriBildirim, sayfa, kutu, bildir, cift:ciftMi, sirayaKoy, siraTik, siraTut, titres, titresDizi, titresimAcik, titresimSec:v=>yaz("tepsi.titresim",v?"1":"0"), ses, geri, perde, perdeyle, perdeBekle, git, gecisVar:()=>gecis, ipucu, ipucuSoru, az, bekle, kare, oku, yaz, oyunda, get h(){ return h; }, get api(){ return !window.__tepsi? null : A; } };

/* ------------------------------------------------------------------ */
/* OYUNA BAĞLANMA                                                      */
/* ------------------------------------------------------------------ */
(window.TEPSI_EK=window.TEPSI_EK||[]).push(function(api){
  A=api; h=api.h; KOK.classList.add("ui2"); api.olay.addEventListener("ekran",()=>acilisKapat()); api.olay.addEventListener("ekran",kabukSec); kabukSec(); setTimeout(()=>acilisKapat(),15000);
  api.IS_M=()=>true; try{ api.applyViewMode(); }catch(e){}
  api.toast=m=>{ bildir(m); };
  api.idBuzz=titresDizi;
  api.ask=(baslik,metin,evet,isle)=>kutu({im:"soru",baslik,metin,kapanir:true,dugmeler:[{t:evet,renk:/sıfırla|sil|kaldır|bitir|çık|devret/i.test(evet)?"mercan":"",tikla:()=>isle()},{t:"Vazgeç",renk:"beyaz"}]}).el;
  /* eski küçük pencereler: aynı sınıf adlarıyla alttan açılan sayfa */
  api.miniBox=(baslik,govde,kapaninca)=>{
    let kapali=false, geriSil=null; const kapat=()=>{ if(kapali) return; m.remove(); kapaninca&&kapaninca(); };
    const bas=h("div",{class:"mini-head alt-bas"}, h("h2",null,String(baslik).replace(/^\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*\s*/u,"")), yd("kapat","Kapat",kapat,{b:20}));
    const ic=h("div",{class:"alt-ic"},govde), kart=h("div",{class:"box mini-box alt-kart",tabindex:"-1"},bas,ic);
    const soruVar=()=>!!ic.querySelector(".ev-opts button:not(:disabled),.mini-item:not(:disabled),.mini-task,.opt:not(:disabled),.cevap:not(:disabled)");
    const m=h("div",{class:"modal mini-modal alt-kat",role:"dialog","aria-modal":"true","aria-label":String(baslik)}, h("div",{class:"alt-fon",onclick:()=>{ if(soruVar()){ bas.animate&&!az()&&kart.animate([{transform:"translateY(0)"},{transform:"translateY(-7px)"},{transform:"translateY(0)"}],{duration:180}); } else kapat(); }}), kart);
    const sil=m.remove.bind(m); m.remove=()=>{ if(kapali) return; kapali=true; geriSil&&geriSil(); m.classList.add("kapaniyor"); m.classList.remove("mini-modal"); setTimeout(sil,az()?0:210); };
    document.body.append(m); surukle(kart,bas,{addEventListener(){}},()=>{ if(soruVar()){ kart.style.transition="transform .22s"; kart.style.transform=""; } else kapat(); }); geriSil=geri(kapat); return m;
  };
  api.gameHud=gameHud; api.updateTabBar=updateTabBar;
});
})();
