/* =====================================================================
   TEPSİ · MİNİ OYUNLAR VE KÜÇÜK SORULAR             (modül: minioyun)
   ---------------------------------------------------------------------
   1) Yardımcılar      ses, parçacık, sürükleme, kayıt
   2) Mini oyun sahnesi tam ekran; süre halkası, kombo, öğretme, sonuç
   3) Çizimler         aletler, atıklar, eldivenli el, yüzler
   4) Yedi oyun        hands · waste · tray · fdi · xray · mix · steril
   5) Uygulama sayfası TEPSI_UI.uygulama = { gunun(), liste(), ac(k), bolum() }
   6) Küçük sorular    tek bileşen: denetim, asistanlık, vaka, sınav, reçete ...
   7) Hasta akışı      k52Shift · 8) Gezici klinik  k52Hub
   Ödül ve kayıt kuralları oyun.js'tedir; burası onları çağırır.
   Dosya yüklenmezse ya da bir ekran hata verirse eski pencereler çalışır.
   ===================================================================== */
(function(){
"use strict";
const U=window.TEPSI_UI, M=window.TEPSI_MASKOT; if(!U) return;
let A=null, h=null;
const NS="http://www.w3.org/2000/svg", TAU=Math.PI*2;
const kis=(x,a,b)=>x<a?a:x>b?b:x, ara=(a,b,k)=>a+(b-a)*k, rast=n=>Math.floor(Math.random()*n), sec1=L=>L[rast(L.length)];
const karistir=L=>{ const a=L.slice(); for(let i=a.length-1;i>0;i--){ const j=rast(i+1), t=a[i]; a[i]=a[j]; a[j]=t; } return a; };
const dene=(f,y)=>{ try{ return f(); }catch(e){ console.warn("minioyun",e); return y; } };
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
/* Vitrin tuvali tektir: arkadaki ekran sonradan sahne kurarsa tuval oraya gider. Açık oyun kendi katmanını yeniden öne alır. */
const ustteTut=kap=>dene(()=>{ const Y=M&&M.vitrin&&M.vitrin.yigin; if(!Y||!Y.length||!kap.isConnected||Y[Y.length-1].kap===kap) return; const K=Y.find(k=>k.kap===kap); if(K){ M.katAl(K); M.katKoy(K); } });
/* cizim("0 0 24 24",ic,{b,g,sinif}): yalnız bu dosyadaki sabit çizimler için; oyuncu metni girmez */
function cizim(kutu,ic,o){ o=o||{}; const s=document.createElementNS(NS,"svg"); s.setAttribute("viewBox",kutu); if(o.b) s.setAttribute("width",o.b); if(o.g||o.b) s.setAttribute("height",o.g||o.b); s.setAttribute("aria-hidden","true"); s.setAttribute("focusable","false"); if(o.sinif) s.setAttribute("class",o.sinif); if(o.sigdir) s.setAttribute("preserveAspectRatio",o.sigdir); s.innerHTML=ic; return s; }
const cizgi=(d,b)=>cizim("0 0 24 24",d,{b:b||24,sinif:"ik ik-c"});
/* arayüz kitaplığında olmayan ikonlar, aynı çizgi diliyle */
const IK={
  el:'<path d="M8.400 12.600V5.900a1.500 1.500 0 0 1 3 0v5M11.400 10.600V4.600a1.500 1.500 0 0 1 3 0v6M14.400 11V6.400a1.500 1.500 0 0 1 3 0v8.100c0 3.400-2.200 5.900-5.500 5.900-2.600 0-4.100-1.100-5.400-3.100l-2.300-3.600c-.9-1.500 1-2.900 2.200-1.700l2 2.100"/>',
  parmak:'<path d="M9 11.500V5.200a1.600 1.600 0 0 1 3.200 0v5.600l4.600.9c1.300.3 2.100 1.400 1.900 2.700l-.6 3.500c-.3 1.600-1.600 2.700-3.200 2.700h-2.600c-1.200 0-2.300-.6-3-1.500l-3.200-4.600c-1-1.400.8-3 2.100-2Z"/>',
  atik:'<path d="M5.200 7.800h13.600l-1.100 11.400a1.700 1.700 0 0 1-1.700 1.500H8a1.700 1.700 0 0 1-1.700-1.500ZM3.800 7.800h16.400M9.300 7.600V5.300c0-.6.500-1.100 1.100-1.100h3.200c.6 0 1.100.5 1.100 1.100v2.300"/><path d="M10 11.500v5.300M14 11.500v5.300"/>',
  tepsi:'<path d="M2.900 12.300h18.200l-1.800 5a2 2 0 0 1-1.900 1.300H6.600a2 2 0 0 1-1.900-1.300Z"/><path d="M8.200 12.200V5.100M8.200 5.100l2.200-1.300M12.100 12.200V7.600M12.100 6a1.700 1.700 0 1 0 0-.1M16 12.200 17.200 4.500"/>',
  sema:'<path d="M4.500 5.500c0 6 .6 13.400 3.200 13.400 1.900 0 1.700-5.100 4.300-5.100s2.400 5.100 4.300 5.100c2.600 0 3.200-7.400 3.200-13.400"/><path d="M8.300 5.300v3M12 5.300v3M15.700 5.300v3"/>',
  rontgen:'<rect x="3.600" y="4" width="16.800" height="16" rx="2.600"/><path d="M12 8c-1.300-1.200-4-.8-4 1.600 0 2 .9 2.300 1.100 4 .2 1.500.4 2.800 1.200 2.800 1 0 .7-2.600 1.700-2.600s.7 2.600 1.700 2.600c.8 0 1-1.300 1.200-2.800.2-1.700 1.100-2 1.100-4 0-2.400-2.700-2.800-4-1.600Z"/>',
  kase:'<path d="M3.200 11.200h17.600c0 4.800-3.700 8.300-8.800 8.300s-8.800-3.500-8.800-8.300Z"/><path d="M9 20.500h6M13.200 11l3.900-7.500"/>',
  buhar:'<rect x="3.600" y="8.800" width="16.800" height="11.400" rx="2.400"/><circle cx="12" cy="14.500" r="3.400"/><path d="M8.400 6.200c-.9-1 .9-1.500 0-2.700M12 6.200c-.9-1 .9-1.500 0-2.700M15.600 6.200c-.9-1 .9-1.500 0-2.700"/>',
  gemi:'<path d="M3 14.300 12 11l9 3.300-2 4.900c-1.200.9-2.300.9-3.500 0-1.200.9-2.300.9-3.500 0-1.200.9-2.300.9-3.500 0-1.200.9-2.300.9-3.500 0Z"/><path d="M6.300 13V7.300h11.400V13M10 7.200V3.800h4v3.400"/>',
  motor:'<circle cx="12" cy="12" r="2.300"/><path d="M12 9.700c-1.600-2.500-1.400-6.200.9-6.200 2.200 0 2.900 3.300.9 6.700M14 13.100c3-.2 6.100 1.900 5 3.900-1.100 1.900-4.300.9-6.200-2.600M10 13.100c-1.400 2.700-4.700 4.500-5.900 2.500-1.100-1.900 1.400-4.200 5.300-4.100"/>',
  koltuk:'<path d="M7 12.400 6.200 6.300A2.200 2.200 0 0 1 8.400 3.800h7.200a2.200 2.200 0 0 1 2.200 2.500L17 12.400M5 10a1.900 1.900 0 0 0-1.900 1.900v3.400A2.600 2.600 0 0 0 5.700 18h12.600a2.600 2.600 0 0 0 2.600-2.700v-3.400A1.900 1.900 0 0 0 19 10M7 12.400h10M6.800 18l-.6 2.300M17.200 18l.6 2.300"/>',
  dumen:'<circle cx="12" cy="12" r="6.300"/><circle cx="12" cy="12" r="1.900"/><path d="M12 2.900v7.200M12 13.900v7.200M2.900 12h7.200M13.900 12h7.200M5.600 5.600l5 5M13.400 13.400l5 5M18.400 5.600l-5 5M10.600 13.400l-5 5"/>',
  dalgic:'<circle cx="10.500" cy="10" r="6"/><rect x="6.700" y="7.700" width="7.600" height="4.600" rx="2.100"/><path d="M16.400 9.200c2.700.2 3.500 2.400 1.900 4.200M7 15.300 5.400 20M14 15.300l1.600 4.700"/><path class="d" d="M19.700 5.200a1 1 0 1 0 .1 0Z"/>',
  kapi:'<path d="M6 20.300V5.400a1.700 1.700 0 0 1 1.700-1.700h8.600A1.700 1.700 0 0 1 18 5.400v14.900M3.800 20.300h16.400"/><path d="M14.600 12.200v.1"/>',
  geriAl:'<path d="M8.700 5 4.400 9.300l4.300 4.300M4.800 9.300h9.200c3.200 0 5.600 2.200 5.600 5.100S17.200 19.500 14 19.500h-3"/>',
  ileriOk:'<path d="M4 12h15.500M13 5.500l6.500 6.500-6.500 6.500"/>',
  toplam:'<path d="M12 4.200v9.600M8 10.300l4 4 4-4M4.500 16.500v1.700c0 1 .8 1.800 1.800 1.800h11.400c1 0 1.800-.8 1.800-1.800v-1.700"/>'
};
const mik=(ad,b)=> IK[ad]? cizgi(IK[ad],b||24) : U.ik(ad,b||24);
/* fotoğraf arama: etiketler Türkçe harflerle; karşılaştırma harf duyarsız */
const yalin=t=>String(t||"").toLocaleLowerCase("tr").replace(/[çğıöşüâî]/g,c=>({"ç":"c","ğ":"g","ı":"i","ö":"o","ş":"s","ü":"u","â":"a","î":"i"}[c]||c));
let FOTO=null;
function foto(etiket){ if(!FOTO){ FOTO={}; A.P.img.forEach(x=>{ FOTO[yalin(x.a)]=x; }); } return FOTO[yalin(etiket)]||null; }
/* küçük kayıt: kaç kez oynandı (öğretme ve zorluk için). Ödüle etkisi yoktur. */
function kayit(k){ const S=A.S; S.ui2=S.ui2||{}; const m=S.ui2.mo=S.ui2.mo||{}; return m[k]=m[k]||{n:0}; }
const enIyi=k=>dene(()=>A.miniState().best[k]||0,0);
const bugunOynandi=k=>dene(()=>{ const d=A.miniState().done[k]; return !!d&&d.day===A.localDayKey(); },false);
const yildizSay=p=>p>=90?3:p>=70?2:p>=50?1:0;

/* ------------------------------------------------------------------ */
/* SES: yükselen perde, metal sesi, savurma hışırtısı                   */
/* ------------------------------------------------------------------ */
const GAM=[0,2,4,7,9,12,14,16,19,21,24];
function ton(f,st,sure,tip,siddet,son){ if(!A.sesAcik) return; try{ const C=A.audioCtx(), t=C.currentTime+st, o=C.createOscillator(), g=C.createGain(); o.type=tip||"sine"; o.frequency.setValueAtTime(f,t); if(son) o.frequency.exponentialRampToValueAtTime(son,t+sure); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(siddet||.1,t+.012); g.gain.exponentialRampToValueAtTime(.0001,t+sure); o.connect(g); g.connect(C.destination); o.start(t); o.stop(t+sure+.03); }catch(e){} }
let HIS=null;
function hisirti(sure,f0,f1,siddet){ if(!A.sesAcik) return; try{ const C=A.audioCtx(); if(!HIS){ HIS=C.createBuffer(1,C.sampleRate*.5,C.sampleRate); const d=HIS.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; } const s=C.createBufferSource(), b=C.createBiquadFilter(), g=C.createGain(), t=C.currentTime; s.buffer=HIS; s.loop=sure>.45; b.type="bandpass"; b.Q.value=1.1; b.frequency.setValueAtTime(f0,t); b.frequency.exponentialRampToValueAtTime(f1,t+sure); g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(siddet||.14,t+sure*.3); g.gain.exponentialRampToValueAtTime(.0001,t+sure); s.connect(b); b.connect(g); g.connect(C.destination); s.start(t); s.stop(t+sure+.03); }catch(e){} }
const SES={
  dogru(k){ const f=523.25*Math.pow(2,GAM[Math.min(k||0,GAM.length-1)]/12); ton(f,0,.13,"triangle",.12); ton(f*1.5,.06,.2,"sine",.07); },
  yanlis(){ ton(233,0,.16,"triangle",.11,196); ton(175,.12,.24,"triangle",.1,147); },
  tut(){ ton(720,0,.05,"triangle",.05,880); },
  savur(){ hisirti(.2,900,3200,.12); },
  metal(){ ton(2093,0,.16,"sine",.045); ton(3322,.004,.22,"sine",.03); ton(5274,.008,.12,"sine",.014); },
  tok(){ ton(190,0,.09,"sine",.16,110); hisirti(.05,700,400,.06); },
  tik(son){ ton(son?1175:880,0,.045,"square",.025); },
  yildiz(i){ [0,4,7].forEach((n,j)=>ton(659.25*Math.pow(2,(i*4+n)/12),j*.05,.22,"triangle",.09)); },
  su(){ hisirti(.12,2600,3600,.05); }
};
if(window.TEPSI_SES&&TEPSI_SES.yerine) TEPSI_SES.yerine(SES);   // tınılar ses.js'ten

/* ------------------------------------------------------------------ */
/* PARÇACIKLAR: sahnenin üstünde tek 2B tuval                           */
/* ------------------------------------------------------------------ */
function parcaciklar(){
  const c=h("canvas",{class:"mo-fx","aria-hidden":"true"}), x=c.getContext("2d"), L=[]; let W=0,H=0,pr=1,kirli=false;
  const boyut=()=>{ const w=c.clientWidth||innerWidth, y=c.clientHeight||innerHeight; if(w===W&&y===H) return; W=w; H=y; pr=Math.min(2,window.devicePixelRatio||1); c.width=Math.round(W*pr); c.height=Math.round(H*pr); };
  const yild=(r)=>{ x.beginPath(); for(let i=0;i<10;i++){ const a=i/10*TAU-Math.PI/2, q=i%2?r*.45:r; i?x.lineTo(Math.cos(a)*q,Math.sin(a)*q):x.moveTo(Math.cos(a)*q,Math.sin(a)*q); } x.closePath(); x.fill(); };
  const F={ el:c, get canli(){ return L.length; },
    /* tur: yildiz | nokta | konfeti | damla | halka | duman */
    at(tur,px,py,o){ if(U.az()&&tur!=="halka") return; o=o||{}; boyut(); const n=tur==="halka"?1:Math.min(60,o.n||10), R=o.renk||["#FFE07A","#FFC531","#FFFFFF"]; if(L.length>260) L.splice(0,60);
      for(let i=0;i<n;i++){ const a=o.yon!=null? o.yon+(Math.random()-.5)*(o.yay==null?1:o.yay) : Math.random()*TAU, g=(o.guc||230)*(.45+Math.random()*.75); L.push({tur,x:px,y:py,vx:tur==="halka"?0:Math.cos(a)*g,vy:tur==="halka"?0:Math.sin(a)*g-(o.yuk==null?60:o.yuk),t:0,om:(o.omur||.7)*(tur==="halka"?1:.7+Math.random()*.6),r:(o.boy||7)*(tur==="halka"?1:.6+Math.random()*.7),renk:Array.isArray(R)?R[i%R.length]:R,a:Math.random()*TAU,va:(Math.random()-.5)*12,yer:o.yer==null?(tur==="duman"?-40:tur==="nokta"?320:620):o.yer}); } },
    iz(px,py,renk,r){ if(U.az()) return; boyut(); L.push({tur:"nokta",x:px,y:py,vx:0,vy:0,t:0,om:.28,r:r||9,renk:renk||"#fff",a:0,va:0,yer:0,iz:1}); },
    kare(dt){ if(!L.length){ if(kirli){ x.clearRect(0,0,c.width,c.height); kirli=false; } return; } boyut(); x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,c.width,c.height); kirli=true;
      for(let i=L.length-1;i>=0;i--){ const p=L[i]; p.t+=dt; if(p.t>=p.om){ L.splice(i,1); continue; } const k=p.t/p.om; p.vy+=p.yer*dt; p.vx*=1-1.6*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.a+=p.va*dt; x.setTransform(pr,0,0,pr,p.x*pr,p.y*pr); x.globalAlpha=p.iz?.35*(1-k):k>.6?(1-k)/.4:1; x.fillStyle=p.renk;
        if(p.tur==="halka"){ x.globalAlpha=(1-k)*.8; x.strokeStyle=p.renk; x.lineWidth=5*(1-k)+1; x.beginPath(); x.arc(0,0,p.r*(1+k*3.4),0,TAU); x.stroke(); }
        else if(p.tur==="yildiz"){ x.rotate(p.a); yild(p.r*(k<.2?k*5:1)); }
        else if(p.tur==="konfeti"){ x.rotate(p.a); x.scale(1,Math.cos(p.a*1.7)); x.fillRect(-p.r*.55,-p.r*.85,p.r*1.1,p.r*1.7); }
        else { x.beginPath(); x.arc(0,0,p.r*(p.tur==="duman"?1+k*2:1-k*.5),0,TAU); if(p.tur==="duman") x.globalAlpha*=.4; x.fill(); } }
      x.setTransform(1,0,0,1,0,0); x.globalAlpha=1; } };
  return F;
}

/* ------------------------------------------------------------------ */
/* SÜRÜKLEME: öğe parmağı izler; kısa dokunuş ayrı bildirilir           */
/* ------------------------------------------------------------------ */
/* surukle(el,{olur(),tut(),git(x,y,dx,dy),birak(x,y,{vx,vy,dx,dy,dokunus}),buyut}) ; birak yerini kendisi belirler */
function surukle(el,f){
  let id=null,x0=0,y0=0,t0=0,iz=[]; el.style.touchAction="none";
  const git=e=>{ if(e.pointerId!==id) return; const dx=e.clientX-x0, dy=e.clientY-y0; iz.push([e.clientX,e.clientY,performance.now()]); if(iz.length>6) iz.shift(); if(!f.sabit) el.style.transform="translate("+dx+"px,"+dy+"px) scale("+(f.buyut||1.08)+")"; f.git&&f.git(e.clientX,e.clientY,dx,dy); };
  const son=e=>{ if(e.pointerId!==id) return; id=null; ["pointermove","pointerup","pointercancel"].forEach((a,i)=>el.removeEventListener(a,i?son:git)); el.classList.remove("tutuldu"); const n=performance.now(), p=iz[0]||[x0,y0,t0], dt=Math.max(16,n-p[2]), dx=e.clientX-x0, dy=e.clientY-y0; const V={vx:(e.clientX-p[0])/dt*1000,vy:(e.clientY-p[1])/dt*1000,dx,dy,dokunus:Math.hypot(dx,dy)<9&&n-t0<420,iptal:e.type==="pointercancel"}; if(n-(iz.length?iz[iz.length-1][2]:t0)>90){ V.vx=0; V.vy=0; } f.birak(e.clientX,e.clientY,V); };
  el.addEventListener("pointerdown",e=>{ if(id!=null||(e.pointerType==="mouse"&&e.button)||(f.olur&&!f.olur())) return; e.preventDefault(); id=e.pointerId; try{ el.setPointerCapture(id); }catch(x){} x0=e.clientX; y0=e.clientY; t0=performance.now(); iz=[[x0,y0,t0]]; el.classList.add("tutuldu"); U.titres("sec"); f.tut&&f.tut(x0,y0); el.addEventListener("pointermove",git); el.addEventListener("pointerup",son); el.addEventListener("pointercancel",son); });
  /* klavye ve ekran okuyucu: Enter ya da boşluk dokunuş sayılır */
  el.addEventListener("keydown",e=>{ if(e.key!=="Enter"&&e.key!==" ") return; if(f.olur&&!f.olur()) return; e.preventDefault(); f.birak(0,0,{vx:0,vy:0,dx:0,dy:0,dokunus:true,klavye:true}); });
}
const orta=el=>{ const r=el.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2,r]; };
/* öğeyi bir yerden bir yere uçurur; animasyon yoksa ya da hareket azaltmada hemen biter */
function ucur(el,kareler,sure,egri){ if(U.az()||!el.animate) { return Promise.resolve(); } return new Promise(coz=>{ let bit=false; const son=()=>{ if(!bit){ bit=true; coz(); } }; const a=el.animate(kareler,{duration:sure,easing:egri||"cubic-bezier(.2,.8,.3,1)",fill:"forwards"}); a.onfinish=son; a.oncancel=son; setTimeout(son,sure+160); }); }
const salla=el=>{ if(!U.az()&&el.animate) el.animate([{transform:"translateX(-8px)"},{transform:"translateX(7px)"},{transform:"translateX(-4px)"},{transform:"none"}],{duration:220}); };

/* ------------------------------------------------------------------ */
/* MİNİ OYUN SAHNESİ                                                    */
/* ------------------------------------------------------------------ */
/* OYUN[k]={k,ad,kisa,renk,ik,max,cumle,kur(K)} · kur içinde oyun alanı doldurulur, bitince K.bitir(puan,not) çağrılır.
   K: alan, W, H, o (ölçek), her(fn), sonra(ms,fn), sure(sn,fn), saat(oran,yazı), puan(n,enÇok), can(n), gorev(...),
      dogru(x,y,{t}), yanlis(x,y,{t}), ogret({t,yol,tur}), temiz(fn), bitir(puan,not), D (Dişçik ya da null) */
const OYUN={}, SIRA=["hands","waste","tray","fdi","xray","mix","steril"];
let ACIK=null;
const evre=()=>dene(()=>A.idPetStage(),0);
function siradaki(k){ const L=SIRA.filter(x=>x!==k&&OYUN[x]); L.sort((a,b)=>(bugunOynandi(a)?1:0)-(bugunOynandi(b)?1:0)||enIyi(a)-enIyi(b)); return L[0]; }
function uygulamaTazele(){
  dene(()=>A.clinicSoftRefresh()); dene(()=>A.refreshCareerCards()); dene(()=>U.lobiTazele&&U.lobiTazele());
  document.querySelectorAll(".mini-sec:not(.mo-bolum)").forEach(e=>{ dene(()=>e.replaceWith(A.miniSection(()=>{}))); }); document.dispatchEvent(new CustomEvent("uygulama:tazele"));
}
function sahne(k,nokta){
  const O=OYUN[k]; if(!O) return null; if(ACIK) dene(()=>ACIK.remove());
  let klavye=false, acik=true, durdu=false, basladi=false, bitti=false, raf=0, sonT=0, geriSil=null, D=null, kombo=0, sayac=null, tikSn=-1, ogr=null, durKutu=null;
  const TEMIZ=[], HER=[], SONRA=[], FX=parcaciklar(); let vitK=null; const vitS=setInterval(()=>{ if(D&&vitK) ustteTut(vitK); },700);
  const saatY=h("b",null,""), saat=U.halka({boy:58,kalin:7,oran:1,renk:"#fff",zemin:"rgba(255,255,255,.34)",dolgu:"rgba(9,38,52,.55)",ic:saatY}); saat.classList.add("mo-saat"); saat.hidden=true;
  const puanY=h("b",null,"0"), puanE=h("div",{class:"mo-puan",hidden:true},U.ikR("yildiz",22),puanY), canE=h("div",{class:"mo-can",hidden:true}), komboE=h("div",{class:"mo-kombo","aria-hidden":"true"});
  const alan=h("div",{class:"mo-alan","data-surukleme":"1"}), gorev=h("div",{class:"mo-gorev",role:"status","aria-live":"polite",hidden:true}), vit=h("div",{class:"mo-vit mk-kap","aria-hidden":"true"});
  const ust=h("header",{class:"mo-ust"}, h("div",{class:"mo-sol"},U.yd("duraklat","Duraklat",()=>durdur(),{b:24,koyu:true}),canE), saat, h("div",{class:"mo-sag"},puanE));
  const kok=h("div",{class:"modal mini-modal oy-kok mo mo-"+k+" r-"+O.renk,role:"dialog","aria-modal":"true","aria-label":O.ad,"data-oyun":k,tabindex:"-1"}, h("div",{class:"mo-fon","aria-hidden":"true"}), vit, alan, ust, gorev, komboE, FX.el);
  const at=kok.remove.bind(kok);
  kok.remove=()=>{ if(!acik) return; acik=false; ACIK=null; cancelAnimationFrame(raf); clearInterval(vitS); TEMIZ.splice(0).forEach(f=>dene(f)); if(D) dene(()=>D.birak()); D=null; geriSil&&geriSil(); if(durKutu) durKutu.kapat("dis"); removeEventListener("resize",olc); document.removeEventListener("visibilitychange",gizli); U.siraTut("mini",false); dene(()=>{ A.ISO_STATE.uyku=false; }); at(); };
  const kapat=()=>{ if(!acik) return; kok.classList.add("git"); kok.classList.remove("mini-modal"); setTimeout(()=>{ kok.remove(); uygulamaTazele(); },U.az()?0:180); };
  const gizli=()=>{ if(document.hidden&&basladi&&!bitti) durdur(); };
  function durdur(){
    if(bitti){ kapat(); return; } if(durdu||!acik) return; durdu=true; kok.classList.add("durdu");
    durKutu=U.kutu({baslik:"Mola",metin:"Süre durdu.",im:resimli("maskot:"+evre()+":iyi",96,"duraklat"),sinif:"mo-mola",kapanir:true,kapatYok:true,
      dugmeler:[{t:"Devam et",renk:"sari",boy:"b",ik:"oyna"},{t:"Baştan başla",renk:"beyaz",ik:"yeniden",tikla:()=>{ kok.remove(); sahne(k); }},{t:"Oyundan çık",renk:"duz",tikla:()=>kapat()}],
      kapaninca:()=>{ durKutu=null; durdu=false; sonT=performance.now(); kok.classList.remove("durdu"); }});
  }
  const geriKur=()=>{ geriSil=U.geri(()=>{ if(bitti){ kapat(); return; } geriKur(); durdur(); }); };
  const olc=()=>{ K.W=alan.clientWidth||innerWidth; K.H=alan.clientHeight||innerHeight-120; K.yatay=innerWidth>innerHeight*1.15; K.o=kis(Math.min(K.W/390,K.H/(K.yatay?530:640)),.52,1.5); kok.style.setProperty("--o",K.o.toFixed(3)); kok.classList.toggle("yatay",K.yatay); if(O.boyut&&K.kuruldu) dene(()=>O.boyut(K)); };
  const K={ k, O, kok, alan, vit, fx:FX, W:390, H:640, o:1, kuruldu:false, don:false,
    get basladi(){ return basladi; }, get bitti(){ return bitti||!acik; }, get durdu(){ return durdu; }, get kombo(){ return kombo; }, get D(){ return D; }, set D(v){ D=v; },
    her(f){ HER.push(f); return ()=>{ const i=HER.indexOf(f); if(i>=0) HER.splice(i,1); }; },
    sonra(ms,f){ const o={t:ms/1000,f}; SONRA.push(o); return ()=>{ const i=SONRA.indexOf(o); if(i>=0) SONRA.splice(i,1); }; },
    temiz(f){ TEMIZ.push(f); },
    basla(){ if(basladi||bitti) return; basladi=true; if(ogr){ const e=ogr; ogr=null; e.classList.add("git"); setTimeout(()=>e.remove(),220); } O.basla&&dene(()=>O.basla(K)); },
    saat(oran,yazi,az){ saat.hidden=false; saat.oran(oran); const y=yazi==null?"":String(yazi); if(saatY.textContent!==y) saatY.textContent=y; saat.classList.toggle("az",!!az); },
    sure(sn,f){ sayac={top:sn,kal:sn,f}; tikSn=-1; K.saat(1,sn); },
    ekSure(sn){ if(sayac) sayac.kal=Math.max(0,sayac.kal+sn); }, get kalan(){ return sayac?sayac.kal:0; },
    puan(n,top){ puanE.hidden=false; const t=top?n+"/"+top:String(n); if(puanY.textContent!==t){ puanY.textContent=t; if(!U.az()&&puanE.animate) puanE.animate([{transform:"scale(1)"},{transform:"scale(1.16)"},{transform:"scale(1)"}],{duration:260}); } },
    can(n,top){ canE.hidden=false; canE.setAttribute("aria-label",n+" hak kaldı"); canE.replaceChildren(...Array.from({length:top||3},(_,i)=>{ const s=U.ikR("kalp",20); if(i>=n) s.classList.add("bos"); return s; })); },
    gorev(...c){ gorev.replaceChildren(...c.filter(x=>x!=null)); gorev.hidden=!c.length; kok.classList.toggle("gorevli",c.length>0); if(!U.az()&&gorev.animate) gorev.animate([{transform:"translateY(-8px) scale(.97)",opacity:.4},{transform:"none",opacity:1}],{duration:200,easing:"cubic-bezier(.2,1.35,.4,1)"}); }, gorevEl:gorev,
    dogru(x,y,o){ o=o||{}; SES.dogru(kombo); kombo++; U.titres("dogru"); if(x!=null){ FX.at("halka",x,y,{boy:26,renk:"#fff"}); FX.at("yildiz",x,y,{n:kombo>=5?16:10,guc:260}); if(o.t) K.yazi(x,y-34,o.t,"iyi"); } if(kombo>=2){ komboE.textContent="×"+kombo; komboE.className="mo-kombo on"+(kombo>=8?" uc":kombo>=5?" iki":""); if(!U.az()&&komboE.animate) komboE.animate([{transform:"scale(.6)"},{transform:"scale(1.25)"},{transform:"scale(1)"}],{duration:300,easing:"cubic-bezier(.2,1.35,.4,1)"}); } if(D) dene(()=>D.yap(kombo&&kombo%5===0?"kutla":"dogru")); },
    yanlis(x,y,o){ o=o||{}; kombo=0; SES.yanlis(); U.titres("yanlis"); komboE.className="mo-kombo"; if(x!=null){ FX.at("duman",x,y,{n:7,guc:90,boy:13,renk:"rgba(255,255,255,.9)"}); if(o.t) K.yazi(x,y-34,o.t,"kotu"); } if(!o.sakin) salla(alan); if(D) dene(()=>D.yap("yanlis")); },
    yazi(x,y,t,s){ const e=h("div",{class:"mo-yazi "+(s||""),"aria-hidden":"true",style:{left:kis(x,60,innerWidth-60)+"px",top:Math.max(90,y)+"px"}},t); kok.append(e); if(U.az()||!e.animate){ setTimeout(()=>e.remove(),700); return; } e.animate([{transform:"translate(-50%,0) scale(.5)",opacity:0},{transform:"translate(-50%,-12px) scale(1.1)",opacity:1,offset:.2},{transform:"translate(-50%,-22px) scale(1)",opacity:1,offset:.7},{transform:"translate(-50%,-48px) scale(.95)",opacity:0}],{duration:850,easing:"ease-out"}).onfinish=()=>e.remove(); },
    /* tek cümle + yol izleyen parmak; ilk dokunuşta kaybolur ve süre başlar */
    ogret(o){ if(ogr) ogr.remove(); const p=h("div",{class:"mo-parmak"},cizim("0 0 64 72",EL_ISARET,{b:64,g:72})); if(o.kart) K.gorev(o.kart,h("p",null,o.t,h("small",null,"Dokununca başlar"))); ogr=h("div",{class:"mo-ogret"}, o.kart?null:h("div",{class:"mo-ogretT"},h("b",null,o.t),h("span",null,"Dokununca başlar")), o.yol?p:null); kok.append(ogr);
      const Y=o.yol; if(Y){ const f=o.tur==="bas"? [{transform:"scale(1)"},{transform:"scale(.86)",offset:.25},{transform:"scale(.86)",offset:.75},{transform:"scale(1)"}] : null; p.style.left=Y[0][0]+"px"; p.style.top=Y[0][1]+"px"; if(!U.az()&&p.animate){ if(f) p.animate(f,{duration:1700,iterations:Infinity}); else { const n=Y.length, kr=[{transform:"translate(0,0) scale(1.12)",opacity:0,offset:0},{transform:"translate(0,0) scale(1)",opacity:1,offset:.14}]; for(let i=1;i<n;i++) kr.push({transform:"translate("+(Y[i][0]-Y[0][0])+"px,"+(Y[i][1]-Y[0][1])+"px) scale(1)",opacity:1,offset:.14+.62*i/(n-1)}); kr.push({transform:"translate("+(Y[n-1][0]-Y[0][0])+"px,"+(Y[n-1][1]-Y[0][1])+"px) scale(1.1)",opacity:0,offset:1}); p.animate(kr,{duration:o.sure||(o.tur==="savur"?1300:1900),iterations:Infinity,easing:o.tur==="savur"?"cubic-bezier(.5,0,.3,1)":"ease-in-out"}); } } } },
    bitir(skor,not){ if(bitti||!acik) return; bitti=true; HER.length=0; SONRA.length=0; sayac=null; kok.classList.add("bitiyor"); let R=null; try{ R=A.miniReward(k,Math.max(0,skor),O.max); const v=kayit(k); v.n=(v.n||0)+1; A.save(); }catch(e){ console.warn("mini ödül",e); R={pct:Math.round(skor/O.max*100),coins:0,xp:0,first:false}; }
      setTimeout(()=>{ if(acik) sonuc(R,not); },U.az()?80:520); }
  };
  function sonuc(R,not){
    const y=yildizSay(R.pct), bos=R.pct<50, enY=enIyi(k); kok.classList.add("bitti"); if(D){ dene(()=>D.birak()); D=null; }
    const yz=[0,1,2].map(i=>h("span",{class:"mo-yz y"+i}, resimli("yildizBos",i===1?104:82,"yildizBos"))), pct=h("b",{class:"mo-yuzde"},"%0"), kv=h("div",{class:"mo-kutla mk-kap","aria-hidden":"true"});
    const s=siradaki(k), odul=h("div",{class:"mo-oduller"}, R.coins? h("span",{class:"mo-odul"},U.resim("jeton",34,"jeton"),h("b",null,"+"+A.fmt(R.coins))) : null, R.xp? h("span",{class:"mo-odul"},U.ikR("xp",30),h("b",null,"+"+R.xp+" XP")) : null);
    const kutu=h("div",{class:"mo-sonuc",role:"status"}, kv, h("div",{class:"mo-yildizlar","aria-label":y+" yıldız"},yz),
      h("h2",null, y===3?(R.pct>=100?"Kusursuz!":"Harika!"):y===2?"Çok iyi!":y===1?"Güzel başladın":"Bir daha dene"), h("p",{class:"mo-alt"}, pct, h("span",null, R.pct>=enY&&kayit(k).n>1&&R.pct>0? "En iyi derecen" : "En iyin %"+enY)),
      (R.coins||R.xp)? odul : null, not? h("div",{class:"mo-not"},U.ikR("ampul",26),h("p",null,not)) : null,
      h("div",{class:"mo-dg"}, U.tb({t:"Tekrar",renk:"beyaz",ik:"yeniden",tikla:()=>{ kok.remove(); sahne(k); }}), s? U.tb({t:"Sıradaki: "+OYUN[s].kisa,renk:"sari",son:U.ik("ileri",22),tikla:()=>{ kok.remove(); sahne(s); }}) : U.tb({t:"Bitir",renk:"sari",tikla:()=>kapat()})));
    alan.replaceChildren(); gorev.hidden=true; ust.hidden=true; vit.hidden=true; komboE.remove(); kok.append(h("div",{class:"mo-isin","aria-hidden":"true"}), kutu, U.yd("kapat","Kapat",()=>kapat(),{b:24,koyu:true,sinif:"mo-x"}));
    vitK=kv; if(M) dene(()=>{ D=M.yerles(kv,{tur:"maskot",evre:evre(),ruh:bos?"iyi":y===3?"coskulu":"mutlu",boy:2.65,orta:1.0}); if(D) setTimeout(()=>{ if(acik&&D) dene(()=>D.yap(bos?"selam":y===3?"dans":"kutla")); },420); }); if(!D) kv.append(U.ikR(bos?"ampul":"kupa",110));
    const hiz=U.az()?0:1; for(let i=0;i<y;i++) setTimeout(()=>{ if(!acik) return; yz[i].replaceChildren(resimli("yildiz",i===1?104:82,"yildiz")); yz[i].classList.add("on"); SES.yildiz(i); U.titres("orta"); const p=orta(yz[i]); FX.at("yildiz",p[0],p[1],{n:14,guc:280,boy:8}); FX.at("halka",p[0],p[1],{boy:34,renk:"#FFE79A"}); },hiz*(260+i*330));
    if(!U.az()) U.say(pct,0,R.pct,900,x=>"%"+x); else pct.textContent="%"+R.pct;
    if(R.coins&&!U.az()) setTimeout(()=>{ if(acik){ const p=orta(odul); FX.at("konfeti",p[0],p[1],{n:22,guc:330,renk:["#FFC531","#7A5CFF","#FF6B57","#2FBF71","#fff"]}); } },900);
    raf=raf||0; dongu(); requestAnimationFrame(()=>{ const b=klavye&&kutu.querySelector(".tb.sari"); b&&dene(()=>b.focus({preventScroll:true})); });
  }
  function dongu(){
    cancelAnimationFrame(raf); sonT=performance.now();
    const f=t=>{ if(!acik) return; raf=requestAnimationFrame(f); const dt=Math.min(.05,Math.max(0,(t-sonT)/1000)); sonT=t; FX.kare(durdu?0:dt); if(durdu||bitti) return;
      for(let i=SONRA.length-1;i>=0;i--){ const s=SONRA[i]; if(s&&(s.t-=dt)<=0){ SONRA.splice(SONRA.indexOf(s),1); dene(s.f); if(bitti||!acik) return; } }
      if(sayac&&basladi&&!K.don){ sayac.kal=Math.max(0,sayac.kal-dt); const c=Math.ceil(sayac.kal), az5=sayac.kal<=5; K.saat(sayac.kal/sayac.top,c,az5); if(c!==tikSn){ tikSn=c; if(az5&&c>0){ SES.tik(c<=2); U.titres("sec"); } } if(sayac.kal<=0){ const F=sayac.f; sayac=null; dene(()=>F&&F()); if(bitti||!acik) return; } }
      for(let i=0;i<HER.length;i++){ try{ HER[i](dt,t); }catch(e){ console.warn("mini kare",e); HER.splice(i--,1); } if(bitti||!acik) return; } };
    raf=requestAnimationFrame(f);
  }
  alan.addEventListener("pointerdown",()=>K.basla(),true); kok.addEventListener("keydown",e=>{ klavye=true; if(e.key==="Enter"||e.key===" ") K.basla(); },true); kok.addEventListener("pointerdown",()=>{ klavye=false; },true);
  ACIK=kok; kok.moK=K; document.body.append(kok); geriKur(); U.siraTut("mini",true); dene(()=>{ A.ISO_STATE.uyku=true; }); addEventListener("resize",olc); document.addEventListener("visibilitychange",gizli); olc();
  vitK=vit; try{ if(O.vitrin!=="kendi"&&M) D=dene(()=>M.yerles(vit,{tur:"maskot",evre:evre(),ruh:"mutlu",boy:2.25,orta:.94}),null); O.kur(K); K.kuruldu=true; }
  catch(e){ console.warn("mini oyun",k,e); kok.remove(); return null; }
  const p=nokta||(A.sonDokunus&&A.sonDokunus.x!=null?[A.sonDokunus.x,A.sonDokunus.y]:[innerWidth/2,innerHeight/2]);
  if(!U.az()&&kok.animate&&window.CSS&&CSS.supports("clip-path","circle(1px at 1px 1px)")){ const r=Math.hypot(Math.max(p[0],innerWidth-p[0]),Math.max(p[1],innerHeight-p[1]))+20; kok.animate([{clipPath:"circle(0px at "+p[0]+"px "+p[1]+"px)"},{clipPath:"circle("+r+"px at "+p[0]+"px "+p[1]+"px)"}],{duration:340,easing:"cubic-bezier(.3,.7,.3,1)"}); }
  dongu(); dene(()=>kok.focus({preventScroll:true})); if(D) setTimeout(()=>{ if(acik&&D&&!bitti) dene(()=>D.yap("selam")); },500); return kok;
}
/* 3B küçük resim; çizilemezse renkli ikon */
function resimli(ad,b,yedek){ if(ad!=="yildizBos"){ const r=dene(()=>U.resim(ad,b,yedek),null); if(r) return r; } return U.ikR(yedek||ad,b); }

/* ------------------------------------------------------------------ */
/* ÇİZİMLER                                                             */
/* ------------------------------------------------------------------ */
const EL_ISARET='<path d="M18 40V10a6 6 0 0 1 12 0v16c3-2 8-1 9 2 3-2 8-1 9 2 4-2 8 0 8 4v12c0 12-8 21-19 21h-4c-7 0-11-3-15-8L8 47c-3-5 2-10 6-7Z" fill="#fff" stroke="#10384A" stroke-width="3.500" stroke-linejoin="round"/><path d="M30 26v11M39 28v9M48 30v7" fill="none" stroke="#10384A" stroke-width="2.600" stroke-linecap="round"/>';
/* ortak renk geçişleri: sayfada bir kez */
const TANIM=(()=>{ const g=(id,d,...s)=>'<linearGradient id="mo-'+id+'" '+d+'>'+s.map(q=>'<stop offset="'+q[0]+'" stop-color="'+q[1]+'"'+(q[2]!=null?' stop-opacity="'+q[2]+'"':'')+'/>').join("")+'</linearGradient>', Y='x1="0" y1="0" x2="1" y2="0"', D='x1="0" y1="0" x2="0" y2="1"';
  return g("cel",Y,[0,"#8FA2AE"],[.18,"#E9F0F4"],[.42,"#FFFFFF"],[.62,"#C3D0D8"],[.84,"#8A9DA9"],[1,"#B9C8D1"])+g("celD",D,[0,"#F4F8FA"],[.45,"#CBD7DE"],[.55,"#A9BAC5"],[1,"#E1E9ED"])+g("ayna",'x1="0" y1="0" x2="1" y2="1"',[0,"#EAF8FF"],[.45,"#A9DDF5"],[.55,"#D9F2FD"],[1,"#7FBFE0"])+g("cam",Y,[0,"#BFE6F5",.9],[.35,"#FFFFFF",.95],[1,"#8CCBE3",.9])
    +g("tur",Y,[0,"#1FA9C4"],[.35,"#7FE3F2"],[.7,"#35BFD8"],[1,"#138AA5"])+g("lac",Y,[0,"#1C5D86"],[.35,"#4E9BCB"],[1,"#174B6E"])+g("krm",D,[0,"#FF8A7A"],[1,"#E2453A"])+g("sar",D,[0,"#FFD95E"],[1,"#F5A800"])+g("mav",D,[0,"#6BC0FF"],[1,"#1F7FDB"])+g("mor",D,[0,"#B7A4FF"],[1,"#6C4DEB"])+g("yes",D,[0,"#79E0A5"],[1,"#22A35E"])
    +g("dis",D,[0,"#FFFFFF"],[.6,"#FBF4E6"],[1,"#E9DBC0"])+g("dise",D,[0,"#FF9FA6"],[1,"#E8646F"])+g("kart",D,[0,"#E3B27A"],[1,"#C48B50"])+g("eld",D,[0,"#8FE0FF"],[1,"#37A9DE"])+g("tepsi",'x1="0" y1="0" x2="1" y2="1"',[0,"#F6FAFC"],[.3,"#C9D6DE"],[.5,"#EFF5F8"],[.72,"#B7C7D1"],[1,"#E4ECF0"])
    +'<radialGradient id="mo-isik" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'; })();
function tanimKoy(){ if(document.getElementById("mo-tanim")) return; const s=cizim("0 0 1 1","<defs>"+TANIM+"</defs>",{b:1,g:1}); s.id="mo-tanim"; s.style.cssText="position:absolute;width:1px;height:1px;left:-9px;top:-9px;pointer-events:none"; document.body.append(s); }

/* ---------- el aletleri: 60×200, uç yukarıda ---------- */
const kon='stroke="#4C6473" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round"';
const tirtik=(y,n,w)=>'<g stroke="#6F8794" stroke-width="1.100" opacity=".6">'+Array.from({length:n},(_,i)=>'<path d="M'+(30-w/2+1.2)+' '+(y+i*5)+'l'+(w-2.4)+' 3.400M'+(30-w/2+1.2)+' '+(y+3.4+i*5)+'l'+(w-2.4)+' -3.400"/>').join("")+'</g>';
const sap=(y,b,w)=>'<rect x="'+(30-w/2)+'" y="'+y+'" width="'+w+'" height="'+b+'" rx="'+(w/2)+'" fill="url(#mo-cel)" '+kon+'/>';
const boyun=(d,w)=>'<path d="'+d+'" fill="none" stroke="#4C6473" stroke-width="'+(w+2.6)+'" stroke-linecap="round" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="#C9D6DE" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="#fff" stroke-width="'+(w*.32)+'" stroke-linecap="round" stroke-linejoin="round" transform="translate(-.9 0)" opacity=".9"/>';
const ALET={
  "Ayna":boyun("M30 92V66L35 48",4.6)+'<circle cx="38" cy="28" r="20" fill="url(#mo-celD)" '+kon+'/><circle cx="38" cy="28" r="15.500" fill="url(#mo-ayna)" stroke="#7FA9BC" stroke-width="1"/><path d="M29 31a10 10 0 0 1 8-13" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>'+sap(88,104,12)+tirtik(104,9,12),
  "Sond":boyun("M30 92V52C30 30 34 14 43 12c8-1 10 8 6 14-1.500 2.400-4 3.600-6.500 3.200",3)+sap(88,104,12)+tirtik(104,9,12),
  "Presel":'<path d="M27 194C19 150 17 104 24 66L29 34 36 12" fill="none" stroke="#4C6473" stroke-width="9.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M33 194C41 150 43 104 36 66L32 38 38 13" fill="none" stroke="#4C6473" stroke-width="9.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 194C19 150 17 104 24 66L29 34 36 12" fill="none" stroke="#DCE6EB" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M33 194C41 150 43 104 36 66L32 38 38 13" fill="none" stroke="#B9C8D1" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><g stroke="#6F8794" stroke-width="1.300" stroke-linecap="round">'+[104,110,116,122,128,134].map(y=>'<path d="M17.500 '+y+'h6M36.500 '+y+'h6"/>').join("")+'</g>',
  "Ekskavatör":boyun("M30 66V46L38 27",4)+boyun("M30 134v20l-8 19",4)+'<ellipse cx="41" cy="19" rx="6.500" ry="10" transform="rotate(24 41 19)" fill="url(#mo-celD)" '+kon+'/><ellipse cx="41.500" cy="18" rx="3.200" ry="6.200" transform="rotate(24 41 19)" fill="#8FA5B2"/><ellipse cx="19" cy="181" rx="6" ry="9.400" transform="rotate(24 19 181)" fill="url(#mo-celD)" '+kon+'/><ellipse cx="18.500" cy="182" rx="3" ry="5.800" transform="rotate(24 19 181)" fill="#8FA5B2"/>'+sap(62,76,12)+tirtik(76,10,12),
  "Aeratör":'<path d="M20.500 192V92c0-14 3-24 5-40h9c2 16 5 26 5 40v100a4 4 0 0 1-4 4h-11a4 4 0 0 1-4-4Z" fill="url(#mo-cel)" '+kon+'/><rect x="20.500" y="98" width="19" height="7" fill="url(#mo-mav)"/><path d="M21 116h18M21 122h18M21 128h18M21 134h18" stroke="#7C93A0" stroke-width="1.500"/><rect x="21" y="176" width="18" height="20" rx="3" fill="#7D93A0" '+kon+'/><path d="M10 45.500H1.500" stroke="#4C6473" stroke-width="4.200" stroke-linecap="round"/><path d="M10 45.500H2.500" stroke="#F3C13A" stroke-width="2.200" stroke-linecap="round"/><rect x="9" y="33" width="34" height="24" rx="10" fill="url(#mo-celD)" '+kon+'/><circle cx="33" cy="45" r="4.600" fill="#B9C8D1" '+kon+'/>',
  "Aspiratör":'<path d="M30 190V96c0-28 2-44 17-62" fill="none" stroke="#14708A" stroke-width="20" stroke-linecap="round"/><path d="M30 190V96c0-28 2-44 17-62" fill="none" stroke="#43C6DD" stroke-width="16.500" stroke-linecap="round"/><path d="M26 186V96c0-27 2-42 15-60" fill="none" stroke="#B9F0F8" stroke-width="4" stroke-linecap="round" opacity=".9"/><ellipse cx="49" cy="30" rx="8.800" ry="5.600" transform="rotate(-42 49 30)" fill="#0E5268" stroke="#14708A" stroke-width="2"/><rect x="18" y="150" width="24" height="44" rx="5" fill="#8FA5B2" '+kon+'/><path d="M18 162h24M18 172h24M18 182h24" stroke="#657E8C" stroke-width="2"/>',
  "Spatül":'<path d="M23.500 104 22 26C22 13 25 7 30 7s8 6 8 19l-1.500 78Z" fill="url(#mo-cel)" '+kon+'/><path d="M30 14v84" stroke="#fff" stroke-width="2" opacity=".8" stroke-linecap="round"/><rect x="22" y="98" width="16" height="96" rx="7.500" fill="url(#mo-lac)" stroke="#123F5D" stroke-width="1.600"/><path d="M26.500 108v76" stroke="#9BD0F0" stroke-width="2.400" stroke-linecap="round" opacity=".8"/>',
  "Enjektör":'<path d="M30 4v34" stroke="#4C6473" stroke-width="3" stroke-linecap="round"/><path d="M30 4v34" stroke="#E9F0F4" stroke-width="1.300" stroke-linecap="round"/><path d="M26 36h8l2 12H24Z" fill="url(#mo-sar)" stroke="#A86F00" stroke-width="1.400" stroke-linejoin="round"/><rect x="19.500" y="47" width="21" height="82" rx="5" fill="url(#mo-cel)" '+kon+'/><rect x="24" y="56" width="12" height="60" rx="3.500" fill="url(#mo-cam)" stroke="#6E9CB0" stroke-width="1.200"/><rect x="25" y="96" width="10" height="8" rx="2" fill="#E2453A"/><rect x="8" y="126" width="44" height="8.500" rx="4.200" fill="url(#mo-celD)" '+kon+'/><path d="M30 134v32" stroke="#4C6473" stroke-width="6.600"/><path d="M30 134v32" stroke="#DCE6EB" stroke-width="4"/><circle cx="30" cy="180" r="12" fill="none" stroke="#4C6473" stroke-width="8"/><circle cx="30" cy="180" r="12" fill="none" stroke="#D3DEE4" stroke-width="5.200"/>',
  "Davye":'<path d="M24 92C8 122 10 160 17 192" fill="none" stroke="#4C6473" stroke-width="12.500" stroke-linecap="round"/><path d="M36 92c16 30 14 68 7 100" fill="none" stroke="#4C6473" stroke-width="12.500" stroke-linecap="round"/><path d="M24 92C8 122 10 160 17 192" fill="none" stroke="#DCE6EB" stroke-width="9.600" stroke-linecap="round"/><path d="M36 92c16 30 14 68 7 100" fill="none" stroke="#BCCAD3" stroke-width="9.600" stroke-linecap="round"/><path d="M35 88C18 74 12 50 24 22c2-4 6-2 5.500 2-2 18 0 34 11 50Z" fill="url(#mo-celD)" '+kon+'/><path d="M25 88c17-14 23-38 11-66-2-4-6-2-5.500 2 2 18 0 34-11 50Z" fill="url(#mo-celD)" '+kon+'/><circle cx="30" cy="86" r="10" fill="url(#mo-celD)" '+kon+'/><circle cx="30" cy="86" r="3.600" fill="#7D93A0"/><g stroke="#8CA0AC" stroke-width="1.400" stroke-linecap="round"><path d="M9.500 146h7M10 154h7M11 162h7M43.500 146h7M43 154h7M42 162h7"/></g>',
  "Küret":boyun("M30 66V48c0-9-9-12-9-22",3.8)+'<path d="M21 27C18 12 33 3 43 11c2.500 2 .8 5.600-2.200 4.900-6-1.600-11.300 2-11.800 9.100Z" fill="url(#mo-celD)" '+kon+'/>'+boyun("M30 134v18c0 9 9 12 9 22",3.8)+'<path d="M39 173c3 15-12 24-22 16-2.500-2-.8-5.600 2.200-4.900 6 1.600 11.300-2 11.800-9.100Z" fill="url(#mo-celD)" '+kon+'/>'+sap(62,76,14)+'<g fill="#7A5CFF">'+[74,82,118,126].map(y=>'<rect x="23" y="'+y+'" width="14" height="3.600"/>').join("")+'</g>'+tirtik(90,5,14)
};
const alet=(ad,b)=>cizim("0 0 60 200",ALET[ad]||"",{b:b||60,g:(b||60)*200/60,sinif:"mo-alet"});

/* ---------- fotoğrafı olmayan malzemeler: 100×100 ---------- */
const kon2='stroke="#26495A" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"';
const MALZEME={
  "Asit jeli":'<g transform="rotate(38 50 50)"><path d="M50 2v14" stroke="#26495A" stroke-width="5" stroke-linecap="round"/><path d="M50 3v13" stroke="#8CD0FF" stroke-width="2.400" stroke-linecap="round"/><path d="M44 15h12l3 10H41Z" fill="#DDEBF2" '+kon2+'/><rect x="39" y="25" width="22" height="46" rx="5" fill="#EAF6FF" '+kon2+'/><rect x="42.500" y="32" width="15" height="28" rx="3" fill="url(#mo-mav)"/><rect x="31" y="70" width="38" height="7" rx="3.500" fill="#DDEBF2" '+kon2+'/><rect x="46" y="76" width="8" height="17" fill="#CADBE3" '+kon2+'/><rect x="38" y="91" width="24" height="6" rx="3" fill="#DDEBF2" '+kon2+'/></g>',
  "Bonding":'<rect x="30" y="40" width="40" height="52" rx="9" fill="url(#mo-sar)" '+kon2+'/><rect x="35" y="53" width="30" height="25" rx="4" fill="#fff"/><path d="M40 61h20M40 67h20M40 73h12" stroke="#7C93A0" stroke-width="2.600" stroke-linecap="round"/><path d="M39 40V29h22v11Z" fill="#2B4B5B" '+kon2+'/><path d="M43 29l4-19h6l4 19Z" fill="#3E6272" '+kon2+'/><path d="M34 46v38" stroke="#FFF1C6" stroke-width="3" stroke-linecap="round" opacity=".8"/>',
  "Kompozit":'<g transform="rotate(-36 50 50)"><rect x="36" y="4" width="28" height="15" rx="5" fill="#2F9BFF" '+kon2+'/><rect x="33" y="18" width="34" height="50" rx="6" fill="#3A4F5C" '+kon2+'/><rect x="37" y="27" width="26" height="27" rx="4" fill="#fff"/><text x="50" y="46" font-family="Fredoka,sans-serif" font-size="16" font-weight="700" text-anchor="middle" fill="#10384A">A2</text><rect x="29" y="66" width="42" height="7" rx="3.500" fill="#546E7C" '+kon2+'/><rect x="43" y="72" width="14" height="18" fill="#7C93A0" '+kon2+'/><rect x="36" y="89" width="28" height="7" rx="3.500" fill="#546E7C" '+kon2+'/></g>',
  "Işık cihazı":'<g transform="rotate(24 50 50)"><path d="M24 6C10 4 2 18 8 30l20-4Z" fill="#5BB8FF" opacity=".45"/><path d="M27 12h12c6 0 9 3 11 8l3 8-8 4-3-6c-1-2-2-3-4-3H27Z" fill="#DDEBF2" '+kon2+'/><path d="M27 11v14" stroke="#1F7FDB" stroke-width="5" stroke-linecap="round"/><rect x="41" y="27" width="20" height="64" rx="9" fill="url(#mo-celD)" '+kon2+'/><circle cx="51" cy="44" r="5" fill="#2FBF71" '+kon2+'/><rect x="46" y="56" width="10" height="16" rx="3" fill="#10384A"/><path d="M49 61h4M49 66h4" stroke="#7FE3F2" stroke-width="1.800"/></g>',
  "Matris bandı":'<path d="M50 24c22 0 34 10 34 22S72 68 50 68 16 58 16 46s12-22 34-22Zm0 9c-15 0-24 6-24 13s9 13 24 13 24-6 24-13-9-13-24-13Z" fill="url(#mo-cel)" '+kon2+' fill-rule="evenodd"/><path d="M50 68c-10 0-18-2-24-5l2 10c6 3 13 5 22 5s16-2 22-5l2-10c-6 3-14 5-24 5Z" fill="#A9BAC5" '+kon2+'/><path d="M24 42c4-6 14-10 26-10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="43" y="76" width="14" height="19" rx="4" fill="url(#mo-celD)" '+kon2+'/>',
  "Kron makası":'<path d="M54 50C62 34 66 20 80 8c3 12-6 32-20 48Z" fill="url(#mo-celD)" '+kon2+'/><path d="M46 50C44 34 48 18 66 4c0 14-4 32-12 50Z" fill="url(#mo-cel)" '+kon2+'/><path d="M50 52 36 74M52 54l14 20" stroke="#26495A" stroke-width="9" stroke-linecap="round"/><path d="M50 52 36 74M52 54l14 20" stroke="#CBD7DE" stroke-width="5.400" stroke-linecap="round"/><circle cx="29" cy="83" r="10" fill="none" stroke="#26495A" stroke-width="8"/><circle cx="29" cy="83" r="10" fill="none" stroke="#CBD7DE" stroke-width="4.400"/><circle cx="73" cy="83" r="10" fill="none" stroke="#26495A" stroke-width="8"/><circle cx="73" cy="83" r="10" fill="none" stroke="#CBD7DE" stroke-width="4.400"/><circle cx="51.500" cy="53" r="3.400" fill="#6F8794" '+kon2+'/>',
  "Enjektör":'<g transform="rotate(40 50 50) translate(20 -50)">'+ALET["Enjektör"]+'</g>', "Presel":'<g transform="rotate(40 50 50) translate(20 -50)">'+ALET["Presel"]+'</g>', "Aeratör":'<g transform="rotate(40 50 50) translate(20 -50)">'+ALET["Aeratör"]+'</g>'
};
["Enjektör","Presel","Aeratör"].forEach(a=>{ MALZEME[a]='<svg x="0" y="0" width="100" height="100" viewBox="-52 -2 204 204"><g transform="rotate(38 50 100) translate(20 0)">'+ALET[a]+'</g></svg>'; });
/* mini oyun terimi → fotoğraf etiketi */
const FOTO_AD={"Rubber-dam":"Lastik örtü","Kanal eğesi":"Kanal eğeleri","Kağıt kon":"Kağıt kon (paper point)","Güta perka":"Güta perka konları","Spreader":"Spreader (el tipi)","Davye":"Davye seti","Elevatör":"Bein (düz) elevatör","Aljinat":"Aljinat ölçü","Mum spatülü":"Pembe mum ve mum spatülleri","Küret":"Cerrahi küret","Steril tampon":"Spanç (steril gaz tampon)","Alçı":"Alçı karıştırma (bol ve spatül)","Lastik kap":"Alçı karıştırma (bol ve spatül)","Ultrasonik kazıyıcı":"Ultrasonik cihaz (kavitron)","Gracey küret":"Gracey küret seti","Profilaksi patı":"Profilaksi (detertraj) patı","Ayna":"Muayene seti (ayna, sond, presel)","Sond":"Muayene sondası","Hazır kaşık":"Delikli metal hazır kaşık","Su ölçeği":"Su ölçeği ve toz kaşığı","Spatül":"Plastik karıştırma spatülleri","Kaşık adezivi":"Kaşık adezivi uygulaması","Aspiratör":"Cerrahi aspiratör"};
/* terimin kart resmi: gerçek fotoğraf, yoksa çizim */
function kartResmi(ad){ if(!MALZEME[ad]){ const f=foto(FOTO_AD[ad]||ad); if(f) return h("img",{src:f.src,alt:"",draggable:"false",loading:"eager"}); } return MALZEME[ad]? cizim("0 0 100 100",MALZEME[ad],{sinif:"mo-malz"}) : h("span",{class:"mo-malz"},mik("tepsi",46)); }

/* ---------- yüzler: hasta, hekim, hoca, müfettiş ... ---------- */
const TEN=["#FFE0C7","#F8CDA6","#EDB88A","#D29A6C","#A97249"], SAC=["#2A1D1A","#4B3024","#7B4A2C","#B77B42","#20222B"], GIYSI=["#12B5A0","#FF6B57","#7A5CFF","#2F9BFF","#FFB020","#FF7EB6","#2FBF71"];
const tohum=t=>{ let s=2166136261; for(const c of String(t||"")){ s^=c.charCodeAt(0); s=Math.imul(s,16777619); } return s>>>0; };
/* yuz({ad,g:"f"|"m",yas,ruh:"agri|endise|notr|mutlu|uzgun",rol:"hekim|hoca|mufettis|teknik|personel",zemin,b,bust}) */
function yuz(o){
  o=o||{}; const s=tohum((o.ad||"x")+(o.g||"")), kadin=o.g==="f", yas=o.yas||32, cocuk=yas<13, yasli=yas>=60, ten=o.ten||TEN[(s>>>3)%4], koyuTen="rgba(120,50,20,.16)", sac=o.sac||(yasli?["#C9CFD6","#E1E5E9","#A9B1BA"][(s>>>7)%3]:SAC[(s>>>7)%(o.sarisin?4:3)+(o.sarisin?0:0)]), giysi=o.giysi||GIYSI[(s>>>11)%GIYSI.length], ruh=o.ruh||"notr", rol=o.rol||"", z=o.zemin||["#D8F5EF","#DDEFFF","#FFE9D6","#EAE4FF","#FFE6F1"][(s>>>15)%5];
  let stil=o.stil; if(!stil) stil= cocuk? (kadin?"orgu":"kakul") : kadin? ["uzun","kut","topuz","kivir","ortu"][(s>>>19)%5] : yasli? ["kel","yan"][(s>>>19)%2] : ["yan","kisa","kivirE"][(s>>>19)%3];
  const E=[], ry=cocuk?25.500:25, cy=cocuk?46:44, hoca=rol==="hoca", hek=rol==="hekim";
  E.push('<circle cx="50" cy="50" r="50" fill="'+z+'"/>');
  const arka={ uzun:'<path d="M22 46C20 18 36 9 50 9s30 9 28 37l3 34H19Z" fill="'+sac+'"/>', kut:'<path d="M21 46C19 18 35 9 50 9s31 9 29 37v18c-4 5-9 6-12 5H33c-3 1-8 0-12-5Z" fill="'+sac+'"/>', topuz:'<circle cx="50" cy="10" r="10" fill="'+sac+'"/>', orgu:'<path d="M22 50c-9 4-12 12-9 22 5 1 9-2 10-7ZM78 50c9 4 12 12 9 22-5 1-9-2-10-7Z" fill="'+sac+'"/><circle cx="20" cy="54" r="3.600" fill="#FF6B57"/><circle cx="80" cy="54" r="3.600" fill="#FF6B57"/>', kivir:'<g fill="'+sac+'"><circle cx="26" cy="34" r="13"/><circle cx="38" cy="20" r="14"/><circle cx="56" cy="17" r="14"/><circle cx="72" cy="29" r="13"/><circle cx="77" cy="46" r="11"/><circle cx="23" cy="48" r="11"/><circle cx="24" cy="60" r="8"/><circle cx="76" cy="60" r="8"/></g>', ortu:'<path d="M20 48C18 20 34 8 50 8s32 12 30 40c0 14-3 22-7 30H27c-4-8-7-16-7-30Z" fill="'+giysi+'"/>' }[stil];
  if(arka) E.push(arka);
  /* boyun ve omuz */
  const ust= hek||hoca||rol==="personel"? "#FFFFFF" : rol==="mufettis"? "#3A5568" : rol==="teknik"? "#2F6FA8" : giysi;
  E.push('<path d="M43 62h14v14H43Z" fill="'+ten+'"/><path d="M43 66c4 4 10 4 14 0v5c-4 4-10 4-14 0Z" fill="'+koyuTen+'"/><path d="M12 100c0-16 13-26 28-27 5 7 15 7 20 0 15 1 28 11 28 27Z" fill="'+ust+'"/>');
  if(stil==="ortu") E.push('<path d="M29 58c3 14 11 21 21 21s18-7 21-21c5 12 3 20-2 25-11 8-27 8-38 0-5-5-7-13-2-25Z" fill="'+giysi+'"/><path d="M30 66c5 10 12 14 20 14" fill="none" stroke="rgba(9,38,52,.16)" stroke-width="2.400" stroke-linecap="round"/>');
  if(hek||hoca||rol==="personel") E.push('<path d="M40 73 50 88l10-15" fill="'+(hoca?"#7A5CFF":"#12B5A0")+'"/><path d="M40 73 50 88l-4 12H36l-3-24ZM60 73 50 88l4 12h10l3-24Z" fill="#F4FAFA"/><path d="M40 73 50 88l10-15" fill="none" stroke="#C9DAD9" stroke-width="1.600" stroke-linejoin="round"/>');
  if(rol==="mufettis") E.push('<path d="M41 73 50 84l9-11" fill="#fff"/><path d="M50 84l-3 4 3 12 3-12Z" fill="#FF6B57"/>');
  if(rol==="teknik") E.push('<path d="M38 74v26M62 74v26" stroke="#FFC531" stroke-width="5"/>');
  /* baş */
  if(stil!=="ortu") E.push('<circle cx="'+(50-ry+1)+'" cy="'+(cy+3)+'" r="5.400" fill="'+ten+'"/><circle cx="'+(50+ry-1)+'" cy="'+(cy+3)+'" r="5.400" fill="'+ten+'"/>');
  E.push('<path d="M'+(50-ry)+' '+(cy-4)+'c0-15 11-21 '+ry+'-21s'+ry+' 6 '+ry+' 21c0 17-11 27-'+ry+' 27S'+(50-ry)+' '+(cy+13)+' '+(50-ry)+' '+(cy-4)+'Z" fill="'+ten+'"/>');
  /* ön saç */
  const on={ uzun:'M23 45C21 22 35 12 50 12s29 10 27 33c-5-3-8-9-10-15-9 5-22 5-29 1-3 7-8 12-15 14Z', kut:'M23 46C21 23 34 12 50 12s29 11 27 34c-3-2-6-7-7-12H31c-1 5-4 10-8 12Z', topuz:'M24 43C22 22 36 14 50 14s28 8 26 29c-4-3-7-8-9-13-10-6-24-6-34 0-2 5-5 10-9 13Z', kivir:'M25 40c2-14 12-20 25-20s23 6 25 20c-6-2-9-6-11-10-9 4-20 4-28 0-2 4-5 8-11 10Z', orgu:'M24 44C22 24 35 14 50 14s28 10 26 30c-9-3-19-9-26-19-7 10-17 16-26 19Z', kakul:'M23 42C20 22 34 12 47 13c4-6 11-6 13-3-2 1-3 2-3 4 14 2 22 12 20 28-4-3-6-7-7-11-12 4-27 3-36-3-3 7-6 11-11 14Z', yan:'M23 42C20 22 33 13 48 13c17 0 31 9 29 29-4-3-6-7-7-12-13 3-24 0-32-6-4 8-9 14-15 18Z', kisa:'M24 40C22 22 35 13 50 13s28 9 26 27c-3-3-5-7-6-11-13-5-27-5-40 0-1 4-3 8-6 11Z', kel:'M24 44c-2-7 0-13 3-17 1 5 1 9-3 17ZM76 44c2-7 0-13-3-17-1 5-1 9 3 17Z', ortu:'M25 46C22 24 36 14 50 14s28 10 25 32c-3-16-12-23-25-23S28 30 25 46Z', kivirE:'M24 40c-3-6 0-13 5-14 0-7 8-11 14-8 4-6 14-6 17-1 7-2 13 3 13 9 5 2 6 9 3 14-4-2-6-6-7-10-12 4-26 4-38 0-1 4-3 8-7 10Z' }[stil];
  if(on) E.push('<path d="'+on+'" fill="'+(stil==="ortu"?giysi:sac)+'"/>'+(stil==="ortu"?'<path d="M27 40C27 26 38 20 50 20s23 6 23 20" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2.400" stroke-linecap="round"/>':""));
  if(hek) E.push('<path d="M24 34C24 17 36 11 50 11s26 6 26 23c-16-6-36-6-52 0Z" fill="#58C7EE"/><path d="M24 34c16-6 36-6 52 0v4c-16-6-36-6-52 0Z" fill="#3AA6D0"/>');
  /* yüz ifadesi */
  const gy=cy+2, G=10.200, R=cocuk?4.200:3.500, goz=(x,t)=> t==="kapali"? '<path d="M'+(x-5)+' '+(gy+1)+'c2.500-4.500 7.500-4.500 10 0" fill="none" stroke="#1B2B3A" stroke-width="2.600" stroke-linecap="round"/>' : t==="kis"? '<path d="M'+(x-4.500)+' '+(gy+.500)+'c3 2 6 2 9 0" fill="none" stroke="#1B2B3A" stroke-width="2.600" stroke-linecap="round"/>' : '<ellipse cx="'+x+'" cy="'+gy+'" rx="'+R+'" ry="'+(R*1.180)+'" fill="#1B2B3A"/><circle cx="'+(x-1.100)+'" cy="'+(gy-1.500)+'" r="1.250" fill="#fff"/>';
  const kas=(x,yon,d)=>'<path d="M'+(x-5.500)+' '+(gy-8.500+d*yon)+'q5.500 -3 11 '+(-2*d*yon)+'" fill="none" stroke="'+(yasli?"#9AA4AE":stil==="ortu"?"#4B3024":sac)+'" stroke-width="2.400" stroke-linecap="round"/>';
  const tur= ruh==="mutlu"?"kapali":ruh==="agri"?"kis":"acik", kd= ruh==="agri"?3.200:ruh==="endise"||ruh==="uzgun"?2.200:-.4;
  E.push(goz(50-G,tur),goz(50+G,tur),kas(50-G,1,kd),kas(50+G,-1,kd).replace(/q5\.500 -3 11 (-?[\d.]+)/,(m,a)=>"q5.500 -3 11 "+a));
  E.push('<path d="M49 '+(gy+5)+'q1.500 3 3 .4" fill="none" stroke="rgba(120,50,20,.38)" stroke-width="1.900" stroke-linecap="round"/>');
  if(yasli) E.push('<path d="M'+(50-G-7)+' '+(gy+6)+'q3 2 6 1M'+(50+G+1)+' '+(gy+7)+'q3 1 6-1M44 '+(cy-14)+'h12" fill="none" stroke="rgba(120,50,20,.24)" stroke-width="1.600" stroke-linecap="round"/>');
  E.push('<ellipse cx="'+(50-G-4.500)+'" cy="'+(gy+7.500)+'" rx="4.200" ry="2.800" fill="#FF7A6B" opacity="'+(ruh==="mutlu"?.42:.26)+'"/>');
  if(ruh==="agri") E.push('<path d="M66 '+(gy+3)+'c9 0 12 6 10 12-2 7-10 8-14 3Z" fill="'+ten+'"/><ellipse cx="69" cy="'+(gy+10)+'" rx="7" ry="6" fill="#FF4F4F" opacity=".5"/><path d="M80 '+(gy-1)+'l6-4M82 '+(gy+7)+'l7 0M80 '+(gy+15)+'l6 4" stroke="#F2495C" stroke-width="2.800" stroke-linecap="round"/>'); else E.push('<ellipse cx="'+(50+G+4.500)+'" cy="'+(gy+7.500)+'" rx="4.200" ry="2.800" fill="#FF7A6B" opacity="'+(ruh==="mutlu"?.42:.26)+'"/>');
  const ay=cy+15; E.push({ mutlu:'<path d="M41 '+(ay-1.500)+'c5 1.500 13 1.500 18 0 0 7-4 10-9 10s-9-3-9-10Z" fill="#7E1E2C"/><path d="M41.500 '+(ay-1.500)+'c5 1.500 12 1.500 17 0l-.6 3.400c-5 1.300-11 1.300-15.800 0Z" fill="#fff"/><path d="M45 '+(ay+6)+'c3-2 7-2 10 0-1.500 1.700-3 2.300-5 2.300s-3.600-.7-5-2.300Z" fill="#FF7A8A"/>', agri:'<path d="M43 '+(ay+3)+'q2-3.500 4 0t4 0 4 0" fill="none" stroke="#7E1E2C" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>', endise:'<path d="M44 '+(ay+3)+'q6-4 12 0" fill="none" stroke="#7E1E2C" stroke-width="2.600" stroke-linecap="round"/>', uzgun:'<path d="M43 '+(ay+4)+'q7-6 14 0" fill="none" stroke="#7E1E2C" stroke-width="2.600" stroke-linecap="round"/>', notr:'<path d="M43.500 '+ay+'q6.500 5 13 0" fill="none" stroke="#7E1E2C" stroke-width="2.600" stroke-linecap="round"/>' }[ruh]||"");
  if(!kadin&&!cocuk&&rol!=="hekim"&&(s>>>23)%3===0&&ruh!=="agri") E.push('<path d="M40 '+(ay-3)+'c6-3 14-3 20 0" fill="none" stroke="'+sac+'" stroke-width="3.400" stroke-linecap="round"/>');
  if(hoca||o.gozluk||rol==="mufettis"||(yasli&&(s>>>25)%2)) E.push('<g fill="rgba(255,255,255,.18)" stroke="#2B4152" stroke-width="2"><circle cx="'+(50-G)+'" cy="'+gy+'" r="7.600"/><circle cx="'+(50+G)+'" cy="'+gy+'" r="7.600"/><path d="M47.500 '+gy+'h5" fill="none"/></g>');
  if(hek) E.push('<path d="M27 '+(gy+7)+'c7-3 15-4 23-4s16 1 23 4c0 10-3 15-9 19-9 4-19 4-28 0-6-4-9-9-9-19Z" fill="#EAF7FB"/><path d="M27 '+(gy+7)+'c-2-2-3-4-3-6M73 '+(gy+7)+'c2-2 3-4 3-6" stroke="#BFDDE6" stroke-width="2" fill="none"/><path d="M34 '+(gy+12)+'c10-2 22-2 32 0M35 '+(gy+18)+'c10-2 20-2 30 0" stroke="#BFDDE6" stroke-width="1.700" fill="none" stroke-linecap="round"/>');
  if(o.bust) return cizim("3 -3 94 103",E.slice(1).join(""),{b:o.b||120,g:(o.b||120)*103/94,sinif:"mo-bust"});   // zeminsiz yarım boy: pencerenin kenarından bakar
  return cizim("0 0 100 100",'<clipPath id="mo-yk"><circle cx="50" cy="50" r="50"/></clipPath><g clip-path="url(#mo-yk)">'+E.join("")+'</g>',{b:o.b||64,sinif:"mo-yuz"});
}
const HOCA=b=>yuz({ad:"Defne",g:"f",yas:41,rol:"hoca",stil:"topuz",ruh:"notr",ten:"#F8CDA6",sac:"#4B3024",zemin:"#EAE4FF",b});
const HEKIM=(b,ruh)=>yuz({ad:"Hekim",g:"m",yas:38,rol:"hekim",ten:"#F8CDA6",ruh:ruh||"notr",zemin:"rgba(255,255,255,.35)",b});

/* ------------------------------------------------------------------ */
/* TAM EKRAN VİTRİN: Dişçik ve 3B nesneler tek sahnede, piksel ölçüsünde */
/* ------------------------------------------------------------------ */
/* tamVitrin(K,{px}) → {H,x(px),y(py),b(pikseli dünyaya),koy(nesne,px,py),ekle(kök,tik,birak)} ya da null */
function tamVitrin(K,o){
  if(!M) return null; o=o||{}; const H0=Math.max(200,K.vit.clientHeight||innerHeight), boy=H0/(o.px||62);
  const H=dene(()=>M.yerles(K.vit,{tur:"maskot",evre:evre(),ruh:"mutlu",boy,en:.01,orta:0,egim:0,golge:false}),null); if(!H) return null; K.D=H;
  const V={ H, T:window.THREE, get oran(){ return boy/Math.max(1,K.vit.clientHeight); }, x:px=>(px-K.vit.clientWidth/2)*V.oran, y:py=>-(py-K.vit.clientHeight/2)*V.oran, b:p=>p*V.oran, koy(n,px,py){ n.position.x=V.x(px); n.position.y=V.y(py); return n; }, ekle(kok,tik,birak){ return H.ekle({kok,tik:tik||(()=>{}),birak:birak||(()=>{})}); } };
  const g=dene(()=>M.golgeLekesi(),null); if(g){ g.scale.set(1.7,1,1.1); H.nesne.kok.add(g); g.position.y=-.02; } return V;
}
/* çizimi 3B düzleme basmak için doku */
function cizimDoku(T,ic,kw,kh,b){ const c=document.createElement("canvas"); c.width=b; c.height=Math.round(b*kh/kw); const t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding; t.anisotropy=4; const i=new Image(); i.onload=()=>{ dene(()=>{ c.getContext("2d").drawImage(i,0,0,c.width,c.height); t.needsUpdate=true; }); }; i.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+c.width+'" height="'+c.height+'" viewBox="0 0 '+kw+' '+kh+'"><defs>'+TANIM+'</defs>'+ic+'</svg>'); return t; }

/* eldeki alet: malzeme ve dokular modül ömrü boyunca bir kez kurulur */
const ALET_MAL={}; let ALET_KARE=null;
const aletMal=(T,ad)=>ALET_MAL[ad]||(ALET_MAL[ad]=new T.MeshBasicMaterial({map:cizimDoku(T,ALET[ad],60,200,150),transparent:true,alphaTest:.12,side:T.DoubleSide}));
function aletAgi(T,ad,w){ if(!ALET_KARE) ALET_KARE=new T.PlaneGeometry(1,1); const p=new T.Mesh(ALET_KARE,aletMal(T,ad)); p.scale.set(w,w*200/60,1); return p; }
/* hekimin eldivenli eli: kilden yoğrulur, parmaklar bükülür */
const ELD="#8F7BFF";
function hekimEli(V){
  const T=V.T, G=new T.Group(), ic=new T.Group(); G.add(ic); const sade=!!(M.kademe&&M.kademe()<1), ince=sade?1.4:1;
  const avuc=M.geo("mo-avuc",()=>new M.Kil().kutu(ELD,1.10,1.06,.40,.19,0,.02,0).elips(ELD,.30,.44,.23,-.34,.12,.09,{k:.20}).elips(ELD,.48,.22,.20,.04,-.36,.07,{k:.18}).elips(ELD,.24,.40,.21,.36,.02,.05,{k:.18}).elips(ELD,.22,.28,.05,.06,.03,.285,{cik:1,k:.24}).kapsul(ELD,[0,.42,0],[0,1.02,0],.35,.36,{k:.20}).halka("#7C67EE",.362,.05,0,1.02,0,{k:.02}).bitir(.040*ince,{golge:.20}));
  const kol=M.geo("mo-kol",()=>new M.Kil().kapsul("#FFFFFF",[0,1.62,0],[0,5.6,0],.52,.68,{pur:.72,cila:.14}).sil("#FFFFFF",.575,.30,.11,0,1.40,0,{k:.05,pur:.72,cila:.14}).halka("#12B5A0",.585,.050,0,1.50,0,{k:.012,pur:.5,cila:.3}).kapsul(ELD,[0,.95,0],[0,1.30,0],.345,.345,{k:.01}).bitir(.052*ince,{golge:.3}));
  const parmak=(ad,L,r)=>M.geo("mo-parmak"+ad,()=>new M.Kil().kapsul(ELD,[0,.14,0],[0,-L,0],r,r*.92).elips("#A998FF",r*.62,r*.62,r*.5,0,-L+.02,-r*.55,{boya:1,k:.05}).bitir(.040*ince,{golge:.10}));
  const bP={value:.12}, bB={value:.10}, m0=M.kilMal({sade}), mP=M.kilMal({buk:bP,sade}), mB=M.kilMal({buk:bB,sade}); [m0,mP,mB].forEach(m=>{ m.envMapIntensity=.7; });
  const ag=(g,m)=>new T.Mesh(g,m); ic.add(ag(avuc,m0),ag(kol,m0)); [[-.405,-.44,.86,.152,-.075],[-.135,-.50,1.02,.158,-.022],[.140,-.49,.96,.155,.030],[.405,-.40,.74,.140,.095]].forEach((q,i)=>{ const p=ag(parmak(i,q[2],q[3]),mP); p.position.set(q[0],q[1],.01); p.rotation.z=q[4]; ic.add(p); });
  const bas=ag(parmak("b",.72,.168),mB); bas.position.set(-.45,.14,.10); bas.rotation.set(.12,.55,-.86); ic.add(bas);
  const tutK=new T.Group(); tutK.position.set(.02,-.62,.40); ic.add(tutK);
  let kapa=0, kapaH=0, t=0, sars=0; const E={ kok:G, ic, tutK, kapat(v){ kapaH=v; }, sars(){ sars=1; }, el:null, tik(dt){ t+=dt; kapa+=(kapaH-kapa)*Math.min(1,dt*13); sars=Math.max(0,sars-dt*2.6); const s=U.az()?0:Math.sin(t*3.4)*.05; bP.value=.13+s*.8+kapa*.80; bB.value=.12+s*.4+kapa*.62; ic.rotation.y=-.10+(U.az()?0:Math.sin(t*1.3)*.05); ic.rotation.z=Math.sin(sars*26)*.10*sars; ic.position.y=U.az()?0:Math.sin(t*1.9)*.05; }, birak(){ [m0,mP,mB].forEach(m=>m.dispose()); tutK.clear(); } };
  V.H.ekle(E); return E;
}

/* ------------------------------------------------------------------ */
/* 1 · DÖRT ELLİ ÇALIŞMA (hands): aleti hekimin eline savur             */
/* ------------------------------------------------------------------ */
const ALET_IS={
  "Ayna":["Arka tarafı göremiyorum.","Ayna, doğrudan görünmeyen yüzeyleri gösterir; dili ve yanağı da uzak tutar."],
  "Sond":["Şu yüzeyi sivri uçla yoklayacağım.","Sondun ince, kıvrık ucu diş yüzeyindeki çürüğü ve pürüzü yoklar."],
  "Presel":["Pamuk peleti yerine taşıyacağım.","Presel, pamuk pelet gibi küçük malzemeleri tutup taşır."],
  "Ekskavatör":["Yumuşak çürüğü elle kaldıracağım.","Ekskavatör, kaşık biçimli ucuyla yumuşamış çürük dokuyu kaldırır."],
  "Aeratör":["Su soğutmasıyla kaviteyi açıyorum.","Aeratör yüksek devirde, suyla soğutarak mine ve dentini keser."],
  "Aspiratör":["Ağız suyla doldu, çekelim.","Aspiratör ağızdaki suyu, tükürüğü ve aerosolü uzaklaştırır."],
  "Spatül":["Siman karıştırılacak.","Spatül, siman gibi malzemeleri karıştırmak için kullanılır."],
  "Enjektör":["Önce bölgeyi uyuşturalım.","Enjektör, karpüldeki lokal anesteziyi dokuya verir."],
  "Davye":["Diş gevşedi, kavrayıp çekiyorum.","Davye, gevşetilen dişi kavrayıp yuvasından çıkarır."],
  "Küret":["Diş eti altındaki taşı alacağım.","Küret, diş eti altındaki taşı ve kök yüzeyini temizler."]
};
OYUN.hands={ k:"hands", ad:"Dört elli çalışma", kisa:"Dört el", renk:"tea", ik:"el", max:12, vitrin:"kendi", cumle:"Hekimin istediği aleti eline savur.",
  kur(K){
    const TUR=12, N=5, tum=A.MINI_HAND.map(x=>x[0]).filter(a=>ALET[a]); let r=-1, puan=0, iste=null, sureT=0, sureK=0, acik=false, evreS=-1; const yanlislar=[];
    const V=tamVitrin(K,{px:62}), el=V?hekimEli(V):null; let elY=-1, elH=-1, elX=0;            // elY: 0 yerinde, -1 yukarıda
    const elD=V?null:h("div",{class:"mo-elD"},cizim("0 0 160 220",EL_CIZIM,{b:160,g:220})); if(elD) K.alan.append(elD);
    const yuva=[], raf=h("div",{class:"mo-tepsi mo-elT"}); K.alan.append(raf);
    for(let i=0;i<N;i++){ const y=h("div",{class:"mo-yuva"}); yuva.push({el:y,ad:null,b:null}); raf.append(y); }
    if(V){ tum.forEach(a=>aletMal(V.T,a)); const ilk=aletAgi(V.T,tum[0],.001); ilk.scale.setScalar(.001); el.kok.add(ilk); }   // malzeme ilk karede derlensin
    const goruneni=()=>yuva.map(y=>y.ad);
    function koy(i,ad,gec){ const y=yuva[i], b=h("button",{type:"button",class:"mo-aletB","aria-label":ad+" · hekime uzat"}, alet(ad,56), h("span",{class:"mo-aletAd"+(ad.length>9?" uzun":"")},ad)); y.ad=ad; y.b=b; y.el.replaceChildren(b); if(gec&&!U.az()&&b.animate) b.animate([{transform:"translateY(150px)",opacity:0},{transform:"none",opacity:1}],{duration:300,easing:"cubic-bezier(.2,1.2,.4,1)"});
      surukle(b,{ olur:()=>acik&&!K.durdu&&y.b===b, tut(){ SES.tut(); }, git(x,yy){ if(yy<innerHeight*.62) K.fx.iz(x,yy,"rgba(255,255,255,.8)",7); }, birak(x,yy,v){ const c=avucYeri(), yakin=!v.klavye&&Math.hypot(x-c[0],yy-c[1])<150*K.o, yukari=v.vy<-420||(v.dy<-90&&v.vy<=0); if(v.iptal||(!v.dokunus&&!yakin&&!yukari)){ geriDon(b,v); return; } ver(i,b,v); } }); }
    const geriDon=(b,v)=>{ const s=b.style.transform; b.style.transform=""; if(!U.az()&&b.animate&&s) b.animate([{transform:s},{transform:"none"}],{duration:240,easing:"cubic-bezier(.2,1.3,.4,1)"}); };
    const avucYeri=()=>{ const g=K.gorevEl.getBoundingClientRect(), ust=g.bottom, alt=raf.getBoundingClientRect().top; return [K.W*.56, ara(ust,alt,.52)]; };
    function yerlestir(){ const c=avucYeri(), olc=kis((raf.getBoundingClientRect().top-K.gorevEl.getBoundingClientRect().bottom)/330,.5,1.25); if(V){ elX=V.x(c[0]); el.taban=V.y(c[1]); el.kok.scale.setScalar(1.62*olc); el.kok.position.x=elX; el.kok.rotation.z=.16; const m=V.H.nesne.kok, t=raf.getBoundingClientRect(); V.koy(m,Math.max(58,K.W*.15),t.top+6); m.scale.setScalar(.95*Math.max(.7,olc)); m.rotation.y=.28; m.position.z=.4; } else { elD.style.left=c[0]+"px"; elD.style.top=(c[1])+"px"; } }
    K.boyutla=yerlestir;
    /* hekimin eli: geliş, alış, gidiş */
    K.her(dt=>{ elY+=(elH-elY)*Math.min(1,dt*(elH<0?7:11)); if(V){ const yol=V.b(K.vit.clientHeight*.62); el.kok.position.y=el.taban-elY*yol; } else elD.style.transform="translate(-50%,-50%) translateY("+(elY*340)+"px)"; if(!acik||!K.basladi) return; sureK=Math.max(0,sureK-dt); K.saat(sureK/sureT,Math.ceil(sureK),sureK<1); if(sureK<=0) kacti(); });
    function tur(){
      r++; if(r>=TUR){ bitti(); return; } const ev=r<4?0:r<8?1:2; if(ev!==evreS){ evreS=ev; raf.classList.toggle("adsiz",ev===1); if(ev===1) K.yazi(K.W/2,K.H*.52,"Etiketler kalktı","bilgi"); if(ev===2) K.yazi(K.W/2,K.H*.52,"Şimdi işi söylüyor","bilgi"); }
      const L=goruneni().filter(a=>a!==iste); iste=sec1(L); const is=ev===2; K.gorev(HEKIM(52), h("p",{class:is?"":"buyuk"}, is?ALET_IS[iste][0]:iste)); el&&el.kapat(0); if(el){ el.tutK.clear(); } elH=0; sureT=sureK=ara(3.5,1.9,r/(TUR-1))+(is?1.7:0); K.saat(1,Math.ceil(sureT)); K.sonra(260,()=>{ acik=true; });
    }
    function cek(){ elH=-1; }
    function ver(i,b,v){
      if(!acik) return; acik=false; const ad=yuva[i].ad, ok=ad===iste, a=b.getBoundingClientRect(), c=avucYeri(), o=[a.left+a.width/2,a.top+a.height/2], dx=c[0]-o[0], dy=c[1]+26*K.o-o[1], bas=b.style.transform||"none", don=ok?-74:-200; SES.savur(); U.titres("hafif"); b.classList.add("ucuyor");
      const varis="translate("+((v.klavye||v.dokunus?0:v.dx)+dx)+"px,"+((v.klavye||v.dokunus?0:v.dy)+dy)+"px) rotate("+don+"deg) scale("+(ok?.98:.9)+")";
      ucur(b,[{transform:bas},{transform:varis}],U.az()?0:210,"cubic-bezier(.3,.1,.5,1)").then(()=>{ if(K.bitti) return;
        if(ok){ puan++; K.puan(puan,TUR); K.dogru(c[0],c[1],{}); const an=yuva[i]; if(V){ const w=V.b(56*.98)/el.kok.scale.x, p=aletAgi(V.T,ad,w); p.rotation.z=(74*Math.PI/180)-el.kok.rotation.z; el.tutK.add(p); b.remove(); el.kapat(1); } else { elD.classList.add("tuttu"); b.classList.add("tutulan"); }
          K.sonra(V?190:120,()=>{ cek(); if(!V&&b.isConnected) ucur(b,[{transform:varis},{transform:varis.replace("translate(","translate(0,-420px) translate(")}],260).then(()=>b.remove()); });
          const yeni=sec1(tum.filter(x=>goruneni().indexOf(x)<0)); an.ad=null; K.sonra(330,()=>{ koy(i,yeni,true); if(elD) elD.classList.remove("tuttu"); }); K.sonra(V?520:480,tur); }
        else { b.classList.remove("ucuyor"); if(yanlislar.indexOf(iste)<0) yanlislar.push(iste); el&&el.sars(); K.yanlis(c[0],c[1],{t:iste+" istemişti"}); b.style.transform=""; if(!U.az()&&b.animate){ b.getAnimations&&b.getAnimations().forEach(x=>x.cancel()); b.animate([{transform:varis},{transform:"translate("+((v.dx||0)*.3)+"px,-120px) rotate(-300deg)",offset:.55},{transform:"none"}],{duration:430,easing:"cubic-bezier(.3,.5,.4,1)"}); } goster(iste); K.sonra(820,tur); } });
    }
    function goster(ad){ const y=yuva.find(q=>q.ad===ad); if(y&&y.b){ y.b.classList.add("parla"); K.sonra(760,()=>y.b&&y.b.classList.remove("parla")); } }
    function kacti(){ if(!acik) return; acik=false; if(yanlislar.indexOf(iste)<0) yanlislar.push(iste); const c=avucYeri(); el&&el.sars(); K.yanlis(c[0],c[1],{t:"Geç kaldın",sakin:true}); goster(iste); K.sonra(700,tur); }
    function bitti(){ cek(); const y=yanlislar[0]; K.bitir(puan, y? ALET_IS[y][1] : "Dört elli çalışmada alet, hekim istemeden hazır tutulur ve hastanın yüzünün üzerinden geçirilmez."); }
    karistir(tum).slice(0,N).forEach((a,i)=>koy(i,a)); K.puan(0,TUR); yerlestir(); K.sonra(80,yerlestir);
    const b0=orta(yuva[2].el), c0=avucYeri(); elH=0; K.ogret({t:"Hekimin istediği aleti eline savur",kart:HEKIM(52),yol:[[b0[0]-10,b0[1]-20],[c0[0]-10,c0[1]+20]],tur:"savur"});
    let ilk=false; const dinle=()=>{ if(ilk) return; ilk=true; K.sonra(120,tur); }; OYUN.hands.basla=dinle;
  },
  boyut(K){ K.boyutla&&K.boyutla(); }
};
/* WebGL yoksa kullanılan düz el çizimi */
const EL_CIZIM='<rect x="38" y="-120" width="84" height="196" rx="20" fill="#fff"/><rect x="34" y="62" width="92" height="20" rx="9" fill="#12B5A0"/><path d="M44 78h72v34c0 34-14 48-36 48s-36-14-36-48Z" fill="#8F7BFF"/><g stroke="#8F7BFF" stroke-width="21" stroke-linecap="round"><path d="M53 140l-5 40M72 146l-2 52M91 146l2 48M109 138l7 34M48 108 22 134"/></g><g stroke="#B2A4FF" stroke-width="5" stroke-linecap="round" opacity=".9"><path d="M50 142l-4 30M69 150l-1 38M88 150l2 34M106 142l5 22"/></g>';

/* ------------------------------------------------------------------ */
/* 2 · ATIK AYRIŞTIRMA (waste): atığı doğru kutuya savur                */
/* ------------------------------------------------------------------ */
/* çizimler MINI_WASTE sırasıyla, 120×120 */
const k3='stroke="#26495A" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"', KAN="#E23B46", KANK="#B3202E";
const damla=(x,y,b)=>'<path d="M'+x+' '+(y-b)+'c'+(b*.9)+' '+(b*1.1)+' '+(b*.8)+' '+(b*1.9)+' 0 '+(b*1.9)+'s-'+(b*.9)+'-'+(b*.8)+' 0-'+(b*1.9)+'Z" fill="'+KAN+'" stroke="'+KANK+'" stroke-width="1.400"/>';
const ATIK=[
  ["Kullanılmış iğne",'<g transform="rotate(42 60 60)"><path d="M60 6v46" stroke="#26495A" stroke-width="5.600" stroke-linecap="round"/><path d="M60 6v46" stroke="#EDF3F6" stroke-width="2.600" stroke-linecap="round"/><path d="M52 50h16l4 20H48Z" fill="url(#mo-sar)" '+k3+'/><rect x="45" y="68" width="30" height="30" rx="6" fill="url(#mo-sar)" '+k3+'/><path d="M53 74v18M60 74v18M67 74v18" stroke="#A86F00" stroke-width="2.400" stroke-linecap="round" opacity=".6"/><path d="M60 98v14" stroke="#26495A" stroke-width="4.600" stroke-linecap="round"/><path d="M60 98v13" stroke="#EDF3F6" stroke-width="2" stroke-linecap="round"/></g>'+damla(98,40,8)],
  ["Bistüri ucu",'<g transform="rotate(-38 60 60)"><path d="M46 112V62C46 34 56 14 70 8c8 14 10 34 4 54v50Z" fill="url(#mo-cel)" '+k3+'/><path d="M56 104V72h8v32Z" fill="#6A4BEA" opacity=".28" '+k3+'/><path d="M71 12c7 14 8 32 2 50" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M46 66h28" stroke="#7C93A0" stroke-width="2"/></g>'+damla(96,34,7)],
  ["Kırık kanal eğesi",'<g transform="rotate(36 60 60)"><rect x="46" y="66" width="28" height="42" rx="9" fill="url(#mo-krm)" '+k3+'/><path d="M46 78h28M46 87h28M46 96h28" stroke="#8E1F20" stroke-width="2.600" opacity=".55"/><rect x="52" y="58" width="16" height="10" rx="3" fill="#EDF3F6" '+k3+'/><path d="M60 58V31" stroke="#26495A" stroke-width="8" stroke-linecap="round"/><path d="M60 58V31" stroke="#DCE6EB" stroke-width="4.600" stroke-linecap="round"/><path d="M56 54l8-4M56 47l8-4M56 40l8-4M57 34l6-3" stroke="#5B7583" stroke-width="2.200" stroke-linecap="round"/></g><g transform="rotate(66 88 26)"><path d="M88 14v20" stroke="#26495A" stroke-width="7" stroke-linecap="round"/><path d="M88 14v20" stroke="#DCE6EB" stroke-width="3.800" stroke-linecap="round"/><path d="M85 30l6-3M85 24l6-3M86 18l4-2" stroke="#5B7583" stroke-width="2"/></g><path d="M74 24l-5-7M80 38l9 4M70 34l-7-1" stroke="#FFD95E" stroke-width="3.400" stroke-linecap="round"/>'],
  ["Sütür iğnesi",'<path d="M24 74C20 34 56 10 92 26" fill="none" stroke="#26495A" stroke-width="10" stroke-linecap="round"/><path d="M24 74C20 34 56 10 92 26" fill="none" stroke="#DCE6EB" stroke-width="6" stroke-linecap="round"/><path d="M88 22l16 9-14 1Z" fill="#DCE6EB" '+k3+'/><path d="M28 52C32 36 46 26 62 24" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/><path d="M24 76c2 22 18 30 34 22s14-28 0-26-10 30 12 32 26-10 36-18" fill="none" stroke="#1B2B3A" stroke-width="3.400" stroke-linecap="round"/>'],
  ["Çatlak cam karpül",'<g transform="rotate(28 60 60)"><rect x="42" y="18" width="36" height="86" rx="8" fill="url(#mo-cam)" '+k3+'/><rect x="46" y="8" width="28" height="14" rx="4" fill="url(#mo-cel)" '+k3+'/><rect x="42" y="84" width="36" height="16" rx="4" fill="#E2453A" '+k3+'/><path d="M42 40h36v18H42Z" fill="#fff" opacity=".85"/><path d="M48 46h24M48 52h16" stroke="#7C93A0" stroke-width="2.400" stroke-linecap="round"/><path d="M50 26v50" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/><path d="M78 60 66 66l5 6-13 5 4 6" fill="none" stroke="#26495A" stroke-width="2.800" stroke-linejoin="round" stroke-linecap="round"/></g><path d="M90 82l10 4-5 8ZM100 66l8-3-1 8Z" fill="#D5F0FA" '+k3+'/>'],
  ["Kanlı spanç",'<path d="M18 40 62 20l42 22-44 24Z" fill="#fff" '+k3+'/><path d="M18 40v30l42 28V66Z" fill="#E8EFF2" '+k3+'/><path d="M104 42v30L60 98V66Z" fill="#F7FAFB" '+k3+'/><path d="M28 47v30M38 53v30M49 60v30M72 60v30M83 54v30M94 48v30M20 52l40 26 44-26M20 62l40 26 44-26" stroke="#CBD8DE" stroke-width="1.600" fill="none"/><path d="M44 34c8-7 24-6 30 1 6 6 1 13-8 14-6 1-4 6-12 6-9 0-17-13-10-21Z" fill="'+KAN+'"/><path d="M60 66c6-6 16-4 18 4 2 7-4 10-7 16-2 5-11 6-11 0Z" fill="'+KAN+'" opacity=".9"/><g transform="translate(66 78) rotate(-14)"><rect x="0" y="0" width="46" height="19" rx="9.500" fill="#fff" '+k3+'/><path d="M22 1h14c8 0 9 17 0 17H22c4-5 4-12 0-17Z" fill="#F07A82"/></g>'],
  ["Çekilmiş yirmi yaş dişi",'<path d="M28 34c0-16 14-24 32-18 18-6 32 2 32 18 0 13-6 20-7 32-2 18-3 42-12 42-8 0-6-28-13-28s-5 28-13 28c-9 0-10-24-12-42-1-12-7-19-7-32Z" fill="url(#mo-dis)" '+k3+'/><path d="M40 30c6-4 12-4 20 0 8-4 14-4 20 0" fill="none" stroke="#D9C49C" stroke-width="3" stroke-linecap="round"/><path d="M36 74c2 18 3 34 11 34 7 0 6-20 10-26-8-4-16-6-21-8ZM84 74c-2 18-3 34-11 34-7 0-6-20-10-26 8-4 16-6 21-8Z" fill="'+KAN+'" opacity=".78"/><path d="M39 26c-3 4-4 9-3 14" stroke="#fff" stroke-width="4.600" stroke-linecap="round" fill="none"/><ellipse cx="72" cy="42" rx="8" ry="6" fill="#7A4B2B" opacity=".75"/>'],
  ["Kullanılmış aspiratör ucu",'<path d="M22 100 66 50c12-14 16-26 34-26" fill="none" stroke="#14708A" stroke-width="21" stroke-linecap="round"/><path d="M22 100 66 50c12-14 16-26 34-26" fill="none" stroke="#4FCBE2" stroke-width="16.500" stroke-linecap="round"/><path d="M20 94 60 48c11-13 16-24 32-27" fill="none" stroke="#C9F4FB" stroke-width="4.400" stroke-linecap="round" opacity=".95"/><ellipse cx="102" cy="24" rx="6" ry="9.500" fill="#0E5268" stroke="#14708A" stroke-width="2.600"/><path d="M84 18c8-3 14 0 14 6s-4 7-9 9-10 8-14 4 0-16 9-19Z" fill="'+KAN+'" opacity=".85"/>'+damla(100,50,8)+damla(86,58,5)],
  ["Kullanılmış eldiven",'<path d="M38 106c-2-16-10-24-18-36-5-8 5-14 11-7l9 11-6-42c-1-9 11-11 13-2l6 32V22c0-9 13-9 13 0v40l7-34c2-9 14-7 13 2l-5 38 8-20c4-8 14-4 12 4-5 20-11 36-15 54Z" fill="url(#mo-eld)" '+k3+'/><path d="M38 106h50v8H38Z" fill="#8FE0FF" '+k3+'/><path d="M46 78c6 5 22 6 30 0" fill="none" stroke="#1C84B8" stroke-width="2.600" stroke-linecap="round"/><path d="M52 24c0-9 14-9 14 0v14c-4 4-10 4-14 0Z" fill="'+KAN+'" opacity=".88"/><path d="M60 82c8-5 18-2 18 5s-8 10-15 9-12-9-3-14Z" fill="'+KAN+'" opacity=".88"/>'],
  ["Temiz eldiven kutusu",'<path d="M16 46 58 30l46 14-40 18Z" fill="#BFE3FF" '+k3+'/><path d="M16 46v40l48 22V62Z" fill="url(#mo-mav)" '+k3+'/><path d="M104 44v40l-40 24V62Z" fill="#8FD0FF" '+k3+'/><ellipse cx="60" cy="46" rx="20" ry="6.400" fill="#1C5D86" '+k3+'/><path d="M26 66l28 12v12L26 78Z" fill="#fff"/><path d="M32 73l16 7M32 79l10 4.500" stroke="#7C93A0" stroke-width="2.400" stroke-linecap="round"/><path d="M80 66l4 5 9-14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'],
  ["Temiz dış ambalaj",'<path d="M24 24h62l12 12v62H24Z" fill="#fff" '+k3+'/><path d="M86 24v12h12" fill="#DDE8EC" '+k3+'/><path d="M24 44h74M24 78h74" stroke="#CBD8DE" stroke-width="2"/><rect x="34" y="51" width="52" height="20" rx="4" fill="#D9F0FF" stroke="#2F9BFF" stroke-width="2.200"/><path d="M42 61h24M72 61h6" stroke="#2F9BFF" stroke-width="3" stroke-linecap="round"/><path d="M24 24 14 14M98 98l9 8" stroke="#26495A" stroke-width="2.600" stroke-linecap="round"/><path d="M34 86h30M34 91h20" stroke="#9FB4BF" stroke-width="2.400" stroke-linecap="round"/><path d="M24 24c4 8 10 11 18 10" fill="none" stroke="#9FB4BF" stroke-width="2.400" stroke-linecap="round"/>'],
  ["Temiz müsvedde kağıt",'<g transform="rotate(-9 60 60)"><path d="M26 22h58v74H26Z" fill="#EAF1F4" '+k3+'/></g><g transform="rotate(6 60 60)"><path d="M32 18h42l14 14v68H32Z" fill="#fff" '+k3+'/><path d="M74 18v14h14" fill="#DDE8EC" '+k3+'/><path d="M42 44h34M42 54h36M42 64h28M42 74h34M42 84h18" stroke="#8FB7D8" stroke-width="3" stroke-linecap="round"/><path d="M42 32h20" stroke="#FF9A3D" stroke-width="4" stroke-linecap="round"/></g>']
];
const KUTU={
  sari:{ad:"Sarı kutuya",et:"Kesici delici",renk:["#FFE07A","#FFC531","#FFF3C6"],ic:'<g class="kpk"><path d="M20 42h88l-8-16H28Z" fill="#E2453A" '+k3+'/><rect x="44" y="18" width="40" height="11" rx="5" fill="#C2322A" '+k3+'/></g><path d="M22 44h84l-6 84a8 8 0 0 1-8 7H36a8 8 0 0 1-8-7Z" fill="url(#mo-sar)" '+k3+'/><path d="M36 54l4 68" stroke="#FFF3C6" stroke-width="6" stroke-linecap="round" opacity=".8"/><circle cx="66" cy="88" r="23" fill="#fff" '+k3+'/><g transform="rotate(42 66 88)"><path d="M66 70v16" stroke="#26495A" stroke-width="2.800" stroke-linecap="round"/><path d="M61 86h10v14H61Z" fill="#FFC531" stroke="#26495A" stroke-width="2.200" stroke-linejoin="round"/><path d="M58 101h16M66 101v6" stroke="#26495A" stroke-width="2.800" stroke-linecap="round"/></g>'},
  kirmizi:{ad:"Kırmızı torbaya",et:"Tıbbi atık",renk:["#FF9A93","#F2495C","#FFD5D5"],ic:'<g class="kpk"><path d="M18 42c0-10 16-17 46-17s46 7 46 17Z" fill="#C2322A" '+k3+'/><rect x="54" y="16" width="20" height="11" rx="5" fill="#8E1F20" '+k3+'/></g><path d="M16 40h96c-3 6-2 10 0 14-5 5-5 10-3 16 2 20 0 44-8 62-24 5-50 5-74 0-8-18-10-42-8-62 2-6 2-11-3-16 2-4 3-8 0-14Z" fill="url(#mo-krm)" '+k3+'/><path d="M30 58c-3 18-2 40 4 62" stroke="#FFC0B8" stroke-width="6" stroke-linecap="round" fill="none" opacity=".75"/><circle cx="64" cy="90" r="24" fill="#fff" '+k3+'/><g fill="none" stroke="#C2322A" stroke-width="4"><circle cx="64" cy="82.500" r="7.500"/><circle cx="57" cy="95" r="7.500"/><circle cx="71" cy="95" r="7.500"/></g><circle cx="64" cy="91" r="3.400" fill="#C2322A"/>'},
  mavi:{ad:"Mavi kutuya",et:"Temiz ambalaj",renk:["#9AD4FF","#2F9BFF","#fff"],ic:'<g class="kpk"><path d="M16 42h96l-5-12a7 7 0 0 0-6-4H27a7 7 0 0 0-6 4Z" fill="#1C5D86" '+k3+'/></g><path d="M20 44h88l-7 84a8 8 0 0 1-8 7H35a8 8 0 0 1-8-7Z" fill="url(#mo-mav)" '+k3+'/><path d="M34 54l5 68" stroke="#CDEBFF" stroke-width="6" stroke-linecap="round" opacity=".75"/><circle cx="66" cy="89" r="23" fill="#fff" '+k3+'/><g fill="none" stroke="#1F7FDB" stroke-width="4.400" stroke-linecap="round" stroke-linejoin="round"><path d="M55 80a14 14 0 0 1 22-1M79 90a14 14 0 0 1-12 13M58 101a14 14 0 0 1-6-14"/><path d="M78 72v8h-8M74 105l-8-2 2-8M48 93l4-7 7 4"/></g>'}
};
const KUTU_SIRA=["sari","kirmizi","mavi"];
OYUN.waste={ k:"waste", ad:"Atık ayrıştırma", kisa:"Atık", renk:"mor", ik:"atik", get max(){ return A.MINI_WASTE.length; }, cumle:"Atığı doğru kutuya savur.",
  kur(K){
    const L=karistir(A.MINI_WASTE.map((w,i)=>({w,i}))), N=L.length, yanlislar=[]; let s=-1, puan=0, can=3, cur=null, kart=null;
    const kutular=h("div",{class:"mo-kutular"}), KE={}; KUTU_SIRA.forEach(b=>{ const e=h("button",{type:"button",class:"mo-kutu2 "+b,"aria-label":KUTU[b].et+" kutusu",onclick:()=>{ if(cur&&!cur.gitti&&K.basladi) at(b,{}); }}, cizim("0 0 128 140",KUTU[b].ic,{b:128,g:140}), h("span",null,KUTU[b].et)); KE[b]=e; kutular.append(e); });
    const oluk=h("div",{class:"mo-oluk","aria-hidden":"true"}); K.alan.append(oluk,kutular);
    const yer=()=>{ const r=kutular.getBoundingClientRect(), a=K.alan.getBoundingClientRect(); K.dip=r.top-a.top; K.bas=oluk.offsetTop+oluk.offsetHeight*.4; }; K.boyutla=yer; yer();
    function yeni(){
      s++; if(s>=N){ son(); return; } const q=L[s], ad=ATIK[q.i]?ATIK[q.i][0]:q.w.t, ic=h("button",{type:"button",class:"mo-atikO","aria-label":ad+". Sol ok sarı, aşağı ok kırmızı, sağ ok mavi."}, cizim("0 0 120 120",ATIK[q.i]?ATIK[q.i][1]:"",{b:120,g:120}), h("span",null,ad)), sar=h("div",{class:"mo-dus"},ic); K.alan.append(sar);
      const u=s/(N-1); cur={q,ad,ic,sar,y:-30,hiz:1/ara(6.4,3.5,u),t:0,gitti:false,tutuk:false}; yer(); if(!U.az()&&ic.animate) ic.animate([{transform:"scale(.3)",opacity:0},{transform:"scale(1)",opacity:1}],{duration:240,easing:"cubic-bezier(.2,1.3,.4,1)"});
      const C=cur; konum(C); surukle(ic,{ buyut:1.12, olur:()=>!C.gitti&&K.basladi&&!K.durdu&&!K.don, tut(){ C.tutuk=true; SES.tut(); }, git(x,y){ yakin(x,y); }, birak(x,y,v){ C.tutuk=false; KUTU_SIRA.forEach(b=>KE[b].classList.remove("acik")); if(v.dokunus||v.iptal){ ic.style.transform=""; return; }
        const b=yon(x,y,v); if(!b){ C.sx=(C.sx||0)+v.dx; C.t=kis(C.t+v.dy/Math.max(80,yolu()),0,.98); ic.style.transform=""; konum(C); return; } at(b,v); } });
    }
    const yolu=()=>K.dip-K.bas-60*K.o;
    const konum=C=>{ C.y=K.bas+yolu()*C.t; C.sar.style.transform="translate3d("+(C.sx||0)+"px,"+C.y+"px,0)"; };
    const yon=(x,y,v)=>{ const a=K.alan.getBoundingClientRect(); if(y>a.top+K.dip-46) return KUTU_SIRA[kis(Math.floor(x/innerWidth*3),0,2)]; const hiz=Math.hypot(v.vx,v.vy); if(hiz<260&&Math.hypot(v.dx,v.dy)<70) return null; const vx=hiz<260?v.dx:v.vx, vy=hiz<260?v.dy:v.vy; if(vy<-Math.abs(vx)*1.1) return null; return Math.abs(vx)>Math.abs(vy)*.62? (vx<0?"sari":"mavi") : vy>0?"kirmizi":null; };
    const yakin=(x,y)=>{ const a=K.alan.getBoundingClientRect(), ic=y>a.top+K.dip-150?KUTU_SIRA[kis(Math.floor(x/innerWidth*3),0,2)]:null; KUTU_SIRA.forEach(b=>KE[b].classList.toggle("acik",b===ic)); };
    function at(b,v){
      const C=cur; if(!C||C.gitti||K.durdu||K.don) return; C.gitti=true; SES.savur(); const ok=C.q.w.b===b, k=KE[b], a=C.ic.getBoundingClientRect(), r=k.getBoundingClientRect(), dx=r.left+r.width/2-(a.left+a.width/2), dy=r.top+r.height*.20-(a.top+a.height*.42), bx=v.dx||0, by=v.dy||0, bas=C.ic.style.transform||"none"; k.classList.add("acik"); C.ic.classList.add("ucuyor");
      ucur(C.ic,[{transform:bas},{transform:"translate("+(bx+dx*.55)+"px,"+(by+Math.min(dy*.35,dy-60))+"px) scale(.82) rotate("+(dx<0?-120:120)+"deg)",offset:.5},{transform:"translate("+(bx+dx)+"px,"+(by+dy)+"px) scale(.30) rotate("+(dx<0?-250:250)+"deg)"}],300,"cubic-bezier(.4,.1,.6,1)").then(()=>{ if(K.bitti) return; k.classList.remove("acik"); const kx=r.left+r.width/2, ky=r.top+r.height*.22;
        if(ok){ C.sar.remove(); cur=null; puan++; K.puan(puan,N); K.dogru(kx,ky,{}); K.fx.at("yildiz",kx,ky,{n:8,renk:KUTU[b].renk,guc:240,yon:-Math.PI/2,yay:1.6}); SES.tok(); if(!U.az()&&k.animate) k.animate([{transform:"scale(1)"},{transform:"scale(1.10,.88)"},{transform:"scale(.96,1.05)"},{transform:"scale(1)"}],{duration:300}); K.sonra(150,yeni); }
        else { C.sar.remove(); salla(k); hata(C,kx,ky); } });
    }
    function hata(C,x,y,dustu){ can--; K.can(can,3); yanlislar.push(C.q.w); cur=null; K.yanlis(x,y,{sakin:true}); const d=KE[C.q.w.b]; d.classList.add("parla"); K.don=true;
      const e=h("div",{class:"mo-bilgi",role:"alert"}, h("div",{class:"mo-bilgiR"},cizim("0 0 120 120",ATIK[C.q.i]?ATIK[C.q.i][1]:"",{b:76,g:76})), h("div",{class:"mo-bilgiY"}, h("b",null,dustu?"Yetişmedi: "+KUTU[C.q.w.b].ad.toLocaleLowerCase("tr"):KUTU[C.q.w.b].ad+" gider"), h("p",null,C.q.w.e)), U.tb({t:can>0?"Devam":"Bitir",renk:"sari",gen:true,tikla:()=>{ e.remove(); kart=null; d.classList.remove("parla"); K.don=false; if(can<=0) son(); else yeni(); }}));
      kart=e; K.sonra(260,()=>{ K.alan.append(e); if(!U.az()&&e.animate) e.animate([{transform:"translate(-50%,-40%) scale(.92)",opacity:0},{transform:"translate(-50%,-50%) scale(1)",opacity:1}],{duration:220,easing:"cubic-bezier(.2,1.3,.4,1)"}); }); }
    function son(){ if(cur){ cur.sar.remove(); cur=null; } K.bitir(puan, yanlislar.length? yanlislar[0].e : "Sarı kesici delici, kırmızı kan ve tükürük bulaşmış, mavi temiz ambalaj içindir."); }
    K.her(dt=>{ const C=cur; if(!C||C.gitti||C.tutuk||!K.basladi||K.don) return; C.t+=dt*C.hiz; konum(C); if(C.t>=1){ C.gitti=true; const p=orta(C.ic); C.sar.remove(); SES.tok(); hata(C,p[0],p[1],true); } });
    K.kok.addEventListener("keydown",e=>{ const b={ArrowLeft:"sari",ArrowDown:"kirmizi",ArrowRight:"mavi"}[e.key]; if(!b) return; e.preventDefault(); if(!K.basladi) K.basla(); else if(cur&&!cur.gitti) at(b,{}); });
    K.puan(0,N); K.can(3,3); yeni(); cur.t=.30; konum(cur); const p=orta(cur.ic), hedef=orta(KE[cur.q.w.b]); K.saat(1,50);
    K.ogret({t:"Atığı doğru kutuya savur",yol:[[p[0],p[1]-14],[hedef[0],hedef[1]-30]],tur:"savur"}); OYUN.waste.basla=()=>K.sure(50,son);
  }, boyut(K){ K.boyutla&&K.boyutla(); }
};

/* ------------------------------------------------------------------ */
/* 3 · ALET TEPSİSİ (tray): banttan geçen kartı çelik tepsiye sürükle   */
/* ------------------------------------------------------------------ */
/* yuvaya basılmış gölge: alet çiziminden ya da tek parça siluetten (100×100) */
const SILUET={
  "Rubber-dam":'<path fill-rule="evenodd" d="M20 18h60a8 8 0 0 1 8 8v48a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8Zm30 24a8 8 0 1 0 .1 0Z"/>',
  "Kanal eğesi":'<g transform="rotate(40 50 50)"><rect x="37" y="2" width="26" height="34" rx="7"/><path d="M46 36h8l3 8-5 5 4 6-5 5 3 6-3 6 1 20-2 5-2-5-1-22-3-5 4-6-4-5 4-6-4-6Z"/></g>',
  "Kağıt kon":'<path d="M18 14h13l-5 72h-3ZM43.500 14h13l-5 72h-3ZM69 14h13l-5 72h-3Z"/>',
  "Güta perka":'<path d="M17 18a7 7 0 0 1 14 0l-5 66h-4ZM43 18a7 7 0 0 1 14 0l-5 66h-4ZM69 18a7 7 0 0 1 14 0l-5 66h-4Z"/>',
  "Kanal patı":'<rect x="22" y="8" width="16" height="12" rx="4"/><path d="M17 23h26v54l-7 13H24l-7-13Z"/><rect x="62" y="8" width="16" height="12" rx="4"/><path d="M57 23h26v54l-7 13H64l-7-13Z"/>',
  "Spreader":'<g transform="rotate(40 50 50)"><rect x="43" y="38" width="14" height="60" rx="7"/><path d="M47.500 40 46 16C46 6 56 0 64-4l1 2c-7 5-12 10-11.500 18L53 40Z"/></g>',
  "Elevatör":'<g transform="rotate(40 50 50)"><path d="M43 0h14l-2 42h-10Z"/><path d="M39 42h22l4 10-4 40a7 7 0 0 1-7 6h-8a7 7 0 0 1-7-6l-4-40Z"/></g>',
  "Steril tampon":'<path d="M10 36 50 16l40 20v8L50 64 10 44Z"/><path d="M10 52l40 20 40-20v10L50 84 10 62Z"/>',
  "Ultrasonik kazıyıcı":'<g transform="rotate(40 50 50)"><path d="M39 36h22v54a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9Z"/><path d="M45 36V24c0-9 11-10 12-22l4 1c0 13-9 15-9 23v10Z"/></g>',
  "Lastik kon":'<path d="M32 12h36l-5 34H37Z"/><rect x="42" y="49" width="16" height="10" rx="3"/><rect x="44" y="62" width="12" height="28" rx="5"/>',
  "Profilaksi patı":'<rect x="20" y="16" width="60" height="18" rx="7"/><path d="M25 39h50v36a10 10 0 0 1-10 10H35a10 10 0 0 1-10-10Z"/>',
  "Hazır kaşık":'<path d="M50 18c26 0 36 18 36 40 0 18-6 28-15 28s-10-10-11-23c-1-11-4-15-10-15s-9 4-10 15c-1 13-2 23-11 23s-15-10-15-28c0-22 10-40 36-40Z"/><rect x="42" y="4" width="16" height="17" rx="6"/>',
  "Aljinat":'<path d="M24 10h52l5 11-5 7v52a9 9 0 0 1-9 9H33a9 9 0 0 1-9-9V28l-5-7Z"/>',
  "Su ölçeği":'<path d="M22 14h46l14 6-11 10-5 52a7 7 0 0 1-7 6H36a7 7 0 0 1-7-6Z"/>',
  "Lastik kap":'<path d="M8 32h84c0 28-14 44-31 49v7H39v-7C22 76 8 60 8 32Z"/>'
};
const SIL_ES={"Gracey küret":"Küret","Kaşık adezivi":"Bonding"};
function siluet(ad){ const a=SIL_ES[ad]||ad; if(SILUET[a]) return cizim("0 0 100 100",SILUET[a],{sinif:"mo-sil"}); if(ALET[a]) return cizim("-70 0 200 200",'<g transform="rotate(40 30 100)">'+ALET[a]+'</g>',{sinif:"mo-sil kara"}); return cizim("0 0 100 100",MALZEME[a]||"",{sinif:"mo-sil kara"}); }

OYUN.tray={ k:"tray", ad:"Alet tepsisi", kisa:"Tepsi", renk:"mavi", ik:"tepsi", max:6, cumle:"Gerekenleri banttan tepsiye taşı.",
  kur(K){
    const v=kayit("tray"), anahtar=sec1(Object.keys(A.MINI_TRAY).filter(k=>k!==v.son)); v.son=anahtar;
    const P=A.MINI_TRAY[anahtar], adli=(v.n||0)<4, KART=[]; let can=3, konan=0, hata=0, hiz=0, yol=0, W=390, G=130, bitti=false; const fazla=[];
    /* tepsi */
    const tep=h("div",{class:"mo-tepsi mo-tep"}), YV=P.need.map(ad=>{ const e=h("div",{class:"mo-yv"},siluet(ad)); tep.append(e); return {ad,e,dolu:false}; });
    const serit=h("i",{"aria-hidden":"true"}), bant=h("div",{class:"mo-bant"+(adli?"":" adsiz")}, h("div",{class:"mo-bantY"},serit), h("div",{class:"mo-bantR"})); K.alan.append(tep,bant);
    /* kartlar: ilk üçün içinde gereken en az bir alet olur */
    let sira=karistir(P.need.concat(karistir(P.wrong).slice(0,5))); if(!sira.slice(0,3).some(a=>P.need.indexOf(a)>=0)){ const i=sira.findIndex(a=>P.need.indexOf(a)>=0); const t=sira[1]; sira[1]=sira[i]; sira[i]=t; }
    sira.forEach(ad=>{ const b=h("button",{type:"button",class:"mo-tkart","aria-label":ad+" · tepsiye koy"}, h("span",{class:"mo-tfoto"},kartResmi(ad)), h("b",{class:ad.length>13?"uzun":""},ad)), sar=h("div",{class:"mo-tk"},b), c={ad,b,sar,x:0,tutuk:false,gitti:false}; KART.push(c); bant.append(sar);
      surukle(b,{ buyut:1.1, olur:()=>K.basladi&&!K.durdu&&!c.gitti&&!bitti,
        tut(){ c.tutuk=true; sar.classList.add("ust"); SES.tut(); }, git(x,y){ tep.classList.toggle("bekliyor",ustunde(x,y)); },
        birak(x,y,q){ tep.classList.remove("bekliyor"); if(!q.iptal&&(q.dokunus||ustunde(x,y)||(q.vy<-520&&q.dy<-40))) koy(c,q); else don(c); } }); });
    const ustunde=(x,y)=>{ const r=tep.getBoundingClientRect(); return x>r.left-34&&x<r.right+34&&y>r.top-60&&y<r.bottom+54; };
    const konum=c=>{ if(!c.tutuk) c.sar.style.transform="translate3d("+c.x.toFixed(1)+"px,0,0)"; };
    function don(c){ const a=c.b.getBoundingClientRect(); c.tutuk=false; c.b.style.transform=""; konum(c); const r=c.b.getBoundingClientRect(); c.sar.classList.remove("ust"); if(!U.az()&&c.b.animate) c.b.animate([{transform:"translate("+(a.left+a.width/2-r.left-r.width/2)+"px,"+(a.top+a.height/2-r.top-r.height/2)+"px) scale(1.06)"},{transform:"none"}],{duration:260,easing:"cubic-bezier(.2,1.25,.4,1)"}); }
    function koy(c,q){
      if(c.gitti||bitti) return; c.gitti=true; const y=YV.find(s=>s.ad===c.ad), hedef=orta(y?y.e:tep), a=orta(c.b), bas=c.b.style.transform||"none", dx=(q.dokunus?0:q.dx)+hedef[0]-a[0], dy=(q.dokunus?0:q.dy)+hedef[1]-a[1]; c.sar.classList.add("ust"); SES.savur(); U.titres("hafif");
      if(y){ y.dolu=true; const o=y.e.offsetWidth/c.b.offsetWidth; ucur(c.b,[{transform:bas},{transform:"translate("+dx+"px,"+dy+"px) scale("+(o*.98).toFixed(3)+")"}],190).then(()=>{ if(K.bitti) return; c.sar.remove(); KART.splice(KART.indexOf(c),1); y.e.classList.add("dolu"); y.e.append(h("span",{class:"mo-yvF"},kartResmi(c.ad)),h("span",{class:"mo-yvT"},U.ik("tik",18))); if(!U.az()&&y.e.animate) y.e.animate([{transform:"scale(1.12)"},{transform:"scale(.96)"},{transform:"none"}],{duration:260}); SES.metal(); konan++; K.puan(konan,6); K.dogru(hedef[0],hedef[1],adli?{}:{t:c.ad}); if(konan>=6) tamam(); }); }
      else { hata++; can--; fazla.push(c.ad); K.can(can,3); ucur(c.b,[{transform:bas},{transform:"translate("+dx+"px,"+(dy+14)+"px) scale(.9)"}],150).then(()=>{ if(K.bitti) return; K.yanlis(hedef[0],hedef[1],{t:c.ad+" gerekmez",sakin:true}); salla(tep); KART.splice(KART.indexOf(c),1); const son="translate("+(dx+(Math.random()<.5?-190:190))+"px,"+(dy+K.H*.75)+"px) scale(.7) rotate("+(Math.random()<.5?-140:140)+"deg)";
          ucur(c.b,[{transform:"translate("+dx+"px,"+(dy+14)+"px) scale(.9)"},{transform:"translate("+dx*1.1+"px,"+(dy-46)+"px) scale(.86) rotate(12deg)",offset:.3},{transform:son}],520,"cubic-bezier(.4,.1,.8,.6)").then(()=>c.sar.remove()); if(can<=0){ bitti=true; K.sonra(700,son2); } }); }
    }
    const not=()=>P.t+" tepsisi: "+P.need.map((a,i)=>i?a.toLocaleLowerCase("tr"):a).join(", ")+".";
    const son2=()=>K.bitir(Math.max(0,konan-hata),not());
    function tamam(){ bitti=true; K.don=true; K.yazi(K.W/2,orta(tep)[1]-orta(tep)[2].height/2-6,"Tepsi hazır!","iyi"); const p=orta(tep); K.fx.at("konfeti",p[0],p[1],{n:34,guc:420,renk:["#FFC531","#7A5CFF","#FF6B57","#2FBF71","#fff"]}); SES.yildiz(1); tep.classList.add("parla"); K.sonra(620,()=>{ ucur(tep,[{transform:"translateX(-50%)"},{transform:"translateX(-50%) translateY(14px)",offset:.25},{transform:"translateX(-50%) translateY(-"+(K.H*.75)+"px) rotate(-4deg)"}],420,"cubic-bezier(.5,0,.7,.4)"); K.sonra(300,son2); }); }
    K.boyutla=()=>{ W=K.W; const b=KART[0]&&KART[0].b.offsetWidth||118; const eski=G; G=b+Math.round(12*K.o); if(eski!==G) KART.forEach((c,i)=>{ c.x=14+i*G; konum(c); }); const a=K.alan.getBoundingClientRect(), g=K.gorevEl.getBoundingClientRect().bottom-a.top, alt=bant.offsetTop, bos=alt-g-tep.offsetHeight; tep.style.top=(g+Math.max(10,Math.min(bos*.46,120)))+"px"; };
    K.her(dt=>{ const hedef=K.basladi&&!bitti?ara(54,88,1-K.kalan/45)*K.o*(1+.22*(6-KART.length>0?6-KART.length:0)/6):0; hiz+=(hedef-hiz)*Math.min(1,dt*4); yol+=hiz*dt; serit.style.transform="translate3d("+(-(yol%36)).toFixed(1)+"px,0,0)"; let en=-G; for(const c of KART) if(!c.gitti&&c.x>en) en=c.x; const D=KART.filter(c=>!c.gitti); D.forEach(c=>{ c.x-=hiz*dt; if(c.x<-G&&!c.tutuk){ c.x=Math.max(en+G,W+6); en=c.x; } }); D.sort((p,q)=>p.x-q.x); let sinir=K.basladi?W*.30:1e9; D.forEach(c=>{ if(c.x>sinir) c.x=Math.max(sinir,c.x-560*K.o*dt); sinir=c.x+G; konum(c); }); });
    K.gorev(HEKIM(52), h("p",null,h("span",{class:"mo-buy"},P.t),h("small",null,"Gereken 6 parçayı tepsiye koy")));
    K.puan(0,6); K.can(3,3); K.saat(1,45); K.boyutla(); K.sonra(120,K.boyutla);
    const ilk=KART.slice(0,3).find(c=>P.need.indexOf(c.ad)>=0)||KART[0], p=orta(ilk.b), t=orta(tep); K.ogret({t:"Gerekenleri tepsiye sürükle",yol:[[p[0],p[1]],[t[0],t[1]+20]]});
    OYUN.tray.basla=()=>K.sure(45,()=>{ bitti=true; const e=YV.filter(y=>!y.dolu); e.forEach(y=>y.e.classList.add("eksik")); K.yazi(K.W/2,orta(tep)[1],"Süre doldu","kotu"); K.sonra(700,son2); });
  }, boyut(K){ K.boyutla&&K.boyutla(); }
};

/* ------------------------------------------------------------------ */
/* 4 · DİŞ ŞEMASI (fdi): önce çeyreğe, sonra dişe dokun                 */
/* ------------------------------------------------------------------ */
/* Ekranın solu hastanın sağıdır. Diş ölçüleri mm: yay boyunca genişlik ve yanak-dil derinliği. */
const DIS_OLCU={ u:[[8.6,7.2],[6.7,6.2],[7.7,8.2],[7.2,9],[7,9],[10.2,11],[9.8,11],[8.8,10]], a:[[6,6.2],[6.2,6.4],[7,7.8],[7.2,8],[7.4,8.4],[11,10.4],[10.4,10.2],[9.6,9.6]],
  su:[[7,5.8],[5.8,5.2],[7.2,7],[7.8,8.6],[9.2,9.8]], sa:[[5.4,5],[5.4,5],[6.2,5.8],[8,7.2],[10,8.8]] };
/* üstten görünüş; yerel eksen: x yay boyunca, y eksi yönü dudak ya da yanak */
function disCiz(tur,w,d){
  const p=(...a)=>a.map(v=>typeof v==="number"?v.toFixed(1):v).join(" "), oyuk='fill="none" stroke="#CBAE77" stroke-width="'+Math.max(1.2,w*.045).toFixed(1)+'" stroke-linecap="round"';
  if(tur==="k") return '<path class="g" d="'+p("M",-w*.5,-d*.12,"C",-w*.52,-d*.60,w*.52,-d*.60,w*.5,-d*.12,"C",w*.46,d*.26,w*.22,d*.5,0,d*.5,"C",-w*.22,d*.5,-w*.46,d*.26,-w*.5,-d*.12,"Z")+'"/><path d="'+p("M",-w*.33,-d*.17,"Q",0,-d*.34,w*.33,-d*.17)+'" fill="none" stroke="#fff" stroke-width="'+(d*.13).toFixed(1)+'" stroke-linecap="round"/><path d="'+p("M",-w*.16,d*.2,"Q",0,d*.30,w*.16,d*.2)+'" '+oyuk+'/>';
  if(tur==="c") return '<path class="g" d="'+p("M",-w*.5,0,"C",-w*.5,-d*.34,-w*.2,-d*.56,0,-d*.56,"C",w*.2,-d*.56,w*.5,-d*.34,w*.5,0,"C",w*.46,d*.32,w*.2,d*.5,0,d*.5,"C",-w*.2,d*.5,-w*.46,d*.32,-w*.5,0,"Z")+'"/><path d="'+p("M",-w*.3,-d*.06,"L",0,-d*.22,"L",w*.3,-d*.06)+'" fill="none" stroke="#fff" stroke-width="'+(d*.11).toFixed(1)+'" stroke-linecap="round" stroke-linejoin="round"/><path d="'+p("M",0,-d*.02,"V",d*.28)+'" '+oyuk+'/>';
  const r=Math.min(w,d)*(tur==="p"?.42:.30), t=(x,y,a,b)=>'<ellipse cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" rx="'+a.toFixed(1)+'" ry="'+b.toFixed(1)+'" fill="#fff" opacity=".85"/>', g='<rect class="g" x="'+(-w/2).toFixed(1)+'" y="'+(-d/2).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+d.toFixed(1)+'" rx="'+r.toFixed(1)+'"/>';
  if(tur==="p") return g+t(0,-d*.24,w*.27,d*.14)+t(0,d*.25,w*.24,d*.12)+'<path d="'+p("M",-w*.3,-d*.02,"Q",0,d*.09,w*.3,-d*.02)+'" '+oyuk+'/>';
  return g+t(-w*.22,-d*.22,w*.17,d*.16)+t(w*.23,-d*.22,w*.16,d*.16)+t(-w*.22,d*.24,w*.16,d*.15)+t(w*.23,d*.24,w*.16,d*.15)+'<path d="'+p("M",-w*.36,d*.02,"C",-w*.14,-d*.06,w*.14,d*.08,w*.36,0,"M",-w*.02,-d*.34,"C",w*.04,-d*.14,-w*.05,d*.16,w*.02,d*.36)+'" '+oyuk+'/>';
}
/* 400×560'lık ağız; döner {ic, D:[{c,q,n,x,y}]} */
function agizCiz(sut){
  const cx=200, a=sut?112:136, b=sut?150:182, yU=236, yA=324, son=sut?1.62:1.72, D=[], E=[]; let yaz="";
  const yay=(alt,M)=>{ const N=M.length, top=M.reduce((s,m)=>s+m[0],0), n=400, L=[0]; let u=0,px=0,py=-b; for(let i=1;i<=n;i++){ const t=son*i/n, x=a*Math.sin(t), y=-b*Math.cos(t); u+=Math.hypot(x-px,y-py); L.push(u); px=x; py=y; } const k=u/top; let s=0; const S=[]; for(let i=0;i<N;i++){ const h=s+M[i][0]*k/2; let j=0; while(j<n&&L[j]<h) j++; const t=son*j/n; S.push({t,w:M[i][0]*k*.965,d:M[i][1]*k*.97}); s+=M[i][0]*k; } return S; };
  [[0,DIS_OLCU[sut?"su":"u"]],[1,DIS_OLCU[sut?"sa":"a"]]].forEach(q=>{ const alt=q[0], S=yay(alt,q[1]); [-1,1].forEach(yan=>S.forEach((s,i)=>{ const n=i+1, x=cx+yan*a*Math.sin(s.t), y=alt? yA+b*Math.cos(s.t) : yU-b*Math.cos(s.t), nx=yan*Math.sin(s.t)/a, ny=(alt?1:-1)*Math.cos(s.t)/b, ac=Math.atan2(nx,-ny)*180/Math.PI, bol=(alt?(yan<0?4:3):(yan<0?1:2))+(sut?4:0), c=bol*10+n, tur=sut?(n<3?"k":n===3?"c":"m"):(n<3?"k":n===3?"c":n<6?"p":"m");
    D.push({c,q:bol,n,x,y}); E.push('<g class="mo-dis" data-c="'+c+'" style="--g:'+(i*28)+'ms" transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+ac.toFixed(1)+')"><g class="i"><ellipse cx="0" cy="'+(s.d*.10).toFixed(1)+'" rx="'+(s.w*.52).toFixed(1)+'" ry="'+(s.d*.54).toFixed(1)+'" fill="#8E2436" opacity=".28"/>'+disCiz(tur,s.w,s.d)+'</g></g>');
    yaz+='<text class="mo-no" data-c="'+c+'" x="'+x.toFixed(1)+'" y="'+(y+5.4).toFixed(1)+'">'+n+'</text>'; })); });
  const kemer=(y,yon)=>'M'+(cx-a)+' '+(y+yon*18)+'V'+y+'A'+a+' '+b+' 0 0 '+(yon>0?1:0)+' '+(cx+a)+' '+y+'V'+(y+yon*18);
  const ic='<rect x="5" y="5" width="390" height="550" rx="188" fill="#D9485A"/><rect x="5" y="5" width="390" height="550" rx="188" fill="none" stroke="#B4303F" stroke-width="5"/><path d="M60 118C92 52 140 24 200 24s108 28 140 94" fill="none" stroke="#FFA3A8" stroke-width="13" stroke-linecap="round" opacity=".75"/><path d="M86 466c30 42 66 60 114 60" fill="none" stroke="#FF8C95" stroke-width="10" stroke-linecap="round" opacity=".55"/><rect x="31" y="31" width="338" height="498" rx="166" fill="#571322"/>'
    +'<path d="'+kemer(yU,1)+'Z" fill="#F2848F"/><path d="M200 '+(yU-b+44)+'v'+(b-30)+'" stroke="#D9616E" stroke-width="4" stroke-linecap="round"/><g fill="none" stroke="#D9616E" stroke-width="4" stroke-linecap="round" opacity=".8">'+[0,1,2].map(i=>'<path d="M'+(186-i*4)+' '+(yU-b+66+i*20)+'q-22-10-'+(34+i*6)+' 6M'+(214+i*4)+' '+(yU-b+66+i*20)+'q22-10 '+(34+i*6)+' 6"/>').join("")+'</g>'
    +'<path d="'+kemer(yA,-1)+'Z" fill="#E46F7C"/><path d="M'+(cx-a*.60)+' '+(yA-14)+'c0-34 30-44 '+(a*.60)+'-44s'+(a*.60)+' 10 '+(a*.60)+' 44c0 '+(b*.44)+'-26 '+(b*.70)+'-'+(a*.60)+' '+(b*.70)+'s-'+(a*.60)+'-'+(b*.26)+'-'+(a*.60)+'-'+(b*.70)+'Z" fill="#FF8794" stroke="#D95A6A" stroke-width="3"/><path d="M200 '+(yA-34)+'v'+(b*.66).toFixed(0)+'" stroke="#D95A6A" stroke-width="4" stroke-linecap="round"/>'
    +'<path d="'+kemer(yU,1)+'" fill="none" stroke="#FFB0B5" stroke-width="'+(sut?50:58)+'" stroke-linecap="round"/><path d="'+kemer(yA,-1)+'" fill="none" stroke="#FFA2A9" stroke-width="'+(sut?46:54)+'" stroke-linecap="round"/>'
    +E.join("")+yaz;
  return {ic,D};
}
OYUN.fdi={ k:"fdi", ad:"Diş şeması", kisa:"Diş şeması", renk:"yesil", ik:"dis", max:10, cumle:"Söylenen dişi ağızda bul.",
  kur(K){
    const N=10, G=[], var1={}; while(G.length<N){ const i=G.length, kid=i>=6, q=(kid?5:1)+rast(4), n=1+rast(kid?5:8), c=q*10+n; if(var1[c]||(i&&G[i-1].q===q&&Math.random()<.8)) continue; var1[c]=1; G.push({c,q,n,kid,kod:i>=3&&i<6||i>=8,ad:A.FDI_QUAD[q]+(kid?" ":" ")+(kid?A.FDI_NAMES_KID:A.FDI_NAMES_ADULT)[n]}); }
    let i=-1, puan=0, acik=false, sut=null, D=[], yakin=0, olcek=1, bx=0, by=0, bit=false; const yanlis=[];
    const agiz=h("div",{class:"mo-agiz"}), etk=h("div",{class:"mo-agizE","aria-hidden":"true"}, h("span",{class:"sag"},"Hastanın sağı"), h("span",{class:"sol"},"Hastanın solu")), bolE=[0,1,2,3].map(j=>h("b",{class:"mo-bol b"+j,"aria-hidden":"true"},""));
    const geri=U.tb({t:"Tüm ağız",ik:"geri",renk:"beyaz",boy:"k",sinif:"mo-uzak",tikla:()=>uzak()}); K.alan.append(agiz,geri); geri.hidden=true;
    const yerles=()=>{ const g=K.gorevEl.hidden?70:K.gorevEl.getBoundingClientRect().bottom-K.alan.getBoundingClientRect().top; K.ustB=g+8; const w=K.W-12, y=K.H-g-18; olcek=Math.min(w/400,y/560); agiz.style.width=400*olcek+"px"; agiz.style.height=560*olcek+"px"; bx=(K.W-400*olcek)/2; by=g+8+Math.max(0,(y-560*olcek)/2); konum(); };
    const konum=()=>{ if(!yakin){ agiz.style.transform="translate("+bx+"px,"+by+"px) scale(1)"; return; } const L=D.filter(d=>d.q===yakin), x0=Math.min(...L.map(d=>d.x))-26, x1=Math.max(...L.map(d=>d.x))+26, y0=Math.min(...L.map(d=>d.y))-26, y1=Math.max(...L.map(d=>d.y))+26, w=K.W-20, y=K.H-K.ustB-(K.yatay?16:74), z=Math.min(w/((x1-x0)*olcek),y/((y1-y0)*olcek),3.4); agiz.style.transform="translate("+(K.W/2-(x0+x1)/2*olcek*z).toFixed(1)+"px,"+(K.ustB+4+y/2-(y0+y1)/2*olcek*z).toFixed(1)+"px) scale("+z.toFixed(3)+")"; };
    function dizil(s){ if(sut===s) return; sut=s; const R=agizCiz(s); D=R.D; const svg=cizim("0 0 400 560",R.ic,{sinif:"mo-agizS"}); svg.setAttribute("aria-hidden","false"); agiz.replaceChildren(svg,...bolE,etk); svg.querySelectorAll(".mo-dis").forEach(g=>{ const d=D.find(q=>q.c===+g.dataset.c); d.g=g; g.setAttribute("role","button"); g.setAttribute("tabindex","0"); g.setAttribute("aria-label",A.FDI_QUAD[d.q]+", orta hattan "+d.n+". diş"); g.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); sec(d); } }); }); agiz.classList.toggle("sut",s); agiz.classList.add("dizil"); K.sonra(700,()=>agiz.classList.remove("dizil")); }
    function uzak(){ if(!yakin) return; yakin=0; geri.hidden=true; agiz.classList.remove("yakin"); konum(); }
    function yaklas(q){ yakin=q; geri.hidden=false; agiz.classList.add("yakin"); SES.savur(); U.titres("hafif"); konum(); }
    function sor(){
      i++; if(i>=N||bit){ son(); return; } const g=G[i], yeni=sut!==g.kid; dizil(g.kid); uzak(); agiz.querySelectorAll(".mo-dis").forEach(e=>e.classList.remove("dogru","yanlis")); agiz.classList.toggle("kodlu",g.kod); bolE.forEach((b,j)=>{ b.textContent=(g.kid?[5,6,8,7]:[1,2,4,3])[j]; });
      K.gorev(HEKIM(52), g.kod? h("p",{class:"mo-kod"},h("b",null,String(g.c)),h("small",null,"numaralı dişi bul")) : h("p",null,g.ad)); K.puan(puan,N); if(yeni&&i) K.yazi(K.W/2,K.H*.5,"Şimdi süt dişleri","bilgi"); else if(g.kod&&!G[i-1].kod) K.yazi(K.W/2,K.H*.5,"Şimdi yalnız numara","bilgi"); yerles(); K.sonra(120,()=>{ acik=true; });
    }
    function sec(d){
      if(!acik||bit||K.durdu) return; acik=false; const g=G[i], ok=d.c===g.c, e=D.find(q=>q.c===g.c), p=orta(d.g); if(!yakin) yaklas(d.q);
      if(ok){ puan++; K.puan(puan,N); d.g.classList.add("dogru"); K.ekSure(2); K.dogru(p[0],p[1],{t:g.kod?"+2 sn":String(g.c)}); K.sonra(560,sor); }
      else { yanlis.push(g); d.g.classList.add("yanlis"); K.yanlis(p[0],p[1],{t:String(d.c),sakin:true}); const goster=()=>{ e.g.classList.add("dogru","parla"); const q=orta(e.g); K.yazi(q[0],q[1]-q[2].height/2-34,"Doğrusu "+g.c,"iyi"); K.sonra(1050,()=>{ e.g.classList.remove("parla"); sor(); }); }; if(e.q===d.q) K.sonra(260,goster); else K.sonra(420,()=>{ yaklas(e.q); K.sonra(360,goster); }); }
    }
    K.alan.addEventListener("click",x=>{ if(!acik||bit||x.target.closest("button")) return; const px=x.clientX, py=x.clientY; if(!yakin){ const r=agiz.getBoundingClientRect(), sol=px<r.left+r.width/2, ust=py<r.top+r.height/2; yaklas((ust?(sol?1:2):(sol?4:3))+(sut?4:0)); return; }
      let en=null, m=1e9; D.forEach(d=>{ if(d.q!==yakin) return; const p=orta(d.g), u=Math.hypot(p[0]-px,p[1]-py)-Math.min(p[2].width,p[2].height)*.4; if(u<m){ m=u; en=d; } }); if(en&&m<26) sec(en); else if(m>90) uzak(); });
    function son(){ if(bit&&i<0) return; bit=true; const y=yanlis[0]; K.bitir(puan, y? y.c+": "+y.ad+"." : "Ekranın solu hastanın sağıdır. Numara sağ üstten başlar: 1 sağ üst, 2 sol üst, 3 sol alt, 4 sağ alt."); }
    K.boyutla=yerles; sor(); acik=true; yerles(); K.sonra(100,yerles); K.saat(1,45);
    const g=G[0], r=K.alan.getBoundingClientRect(), hx=r.left+bx+400*olcek*(g.q===1||g.q===4?.27:.73), hy=r.top+by+560*olcek*(g.q<3?.24:.68); K.ogret({t:"Önce bölgeye, sonra dişe dokun",yol:[[hx,hy]],tur:"bas"});
    OYUN.fdi.basla=()=>K.sure(45,()=>{ acik=false; bit=true; K.yazi(K.W/2,K.H*.5,"Süre doldu","bilgi"); K.sonra(600,son); });
  }, boyut(K){ K.boyutla&&K.boyutla(); }
};

/* ------------------------------------------------------------------ */
/* 5 · RÖNTGEN (xray): tüpü yay üstünde sürükle, görüntü tam boy olsun  */
/* ------------------------------------------------------------------ */
/* Açıortay kuralı: ışın, diş ekseni ile film arasındaki açının ortayına dik gelirse görüntü dişle aynı boydadır.
   Boy oranı = cos(b-t)/cos(b-f): açı azsa uzar, fazlaysa kısalır. t: diş ekseni, f: film, b: ışın (derece). */
const RAD=Math.PI/180, RX_BOY=150, RX_K=[196,318];
const RX_HASTA=[ {ad:"Üst köpek dişi",tip:"c",t:24,f:62,kim:{ad:"Selin",g:"f",yas:28,ten:"#F6C79C"},cizgi:true,canli:true}, {ad:"Alt köpek dişi",tip:"c",t:4,f:38,alt:true,kim:{ad:"Kemal",g:"m",yas:61,ten:"#E3AE7E"},cizgi:false,canli:true}, {ad:"Üst büyük azı",tip:"m",t:2,f:42,kim:{ad:"Merve",g:"f",yas:22,ten:"#F8D3AE"},cizgi:true,canli:false} ];
const RX_DIS={ c:['M0 0C11-6 23-26 23-50 23-62 19-70 17-80 14-112 9-142 1-150-4-151-9-146-13-130-19-104-20-80-21-62-23-40-14-10 0 0Z','M0-24C6-34 5-60 4-84 3-112 2-128 0-138','M0 0C11-6 23-26 23-50 23-55 22-59 21-63 8-57-9-57-21-63-23-40-14-10 0 0Z'],
  m:['M-15 0C-31-4-35-24-33-44-32-58-31-70-33-92-35-122-31-148-25-150-16-150-12-112-5-92-1-83 6-83 10-92 18-112 20-146 28-148 36-148 35-110 32-84 30-62 33-52 33-42 34-22 27-4 13 0 5-8-7-8-15 0Z','M-6-34C-18-50-20-90-24-130M6-34C18-50 22-90 27-128M-8-32H8','M-15 0C-31-4-35-24-33-44-33-50-32-55-32-60-12-54 12-54 32-60 32-54 33-48 33-42 34-22 27-4 13 0 5-8-7-8-15 0Z'] };
/* yüz kesiti, kesici kenara göre (y eksi yönü kök tarafı): [deri, ağız boşluğu, koyu dudak çizgisi, dil] */
const RX_YUZ={ on:['M-92-340C-108-292-146-262-172-232-184-216-174-200-154-198-134-196-112-202-100-190-90-174-96-150-104-128-116-100-112-74-88-66L-58-62V14L-84 20C-112 26-114 54-98 70-88 84-106 100-104 130H230V-340Z','M-62-66C-30-74 0-60 60-120 120-168 180-190 230-196V70C150 66 40 44-60 16-52-10-52-40-62-66Z','M-154-198C-140-210-124-208-118-196M-104-128C-108-104-106-84-92-74','M10 62C20 20 80-26 150-40 190-48 230-46 230-46V96C140 96 60 90 10 62Z'],
  alt:['M-112 96C-124 70-118 32-92 20L-58 14V-60L-88-64C-112-72-114-98-100-120-92-136-104-150-112-172-124-206-108-250-66-262-20-272 60-262 130-268 180-274 230-284 230-284V130H-108Z','M-60 18C-52-4-50-34-58-62-30-74 0-60 50-112 110-160 180-184 230-190V96C120 96 20 60-60 18Z','M-100-120C-96-128-90-134-82-136','M14 40C30-10 90-50 160-60 200-64 230-62 230-62V80C140 80 60 70 14 40Z'],
  arka:['M-128-340C-150-270-158-180-150-110-146-60-134-20-138 40-140 80-130 110-120 130H230V-340Z','M-92-130C-102-80-100-30-84 16-60 50 20 74 110 78 170 80 230 74 230 74V-196C180-190 90-170 40-120 0-90-50-110-92-130Z','M-138 0C-130 6-124 16-124 28','M34 66C36 10 90-34 150-44 196-50 230-46 230-46V110C140 110 70 100 34 66Z'] };
/* röntgen filmi görünümü: 120×190; kök yukarıda, y=176 kesici kenar */
const rxResim=tip=>'<radialGradient id="mo-rxz" cx=".5" cy=".6" r=".8"><stop offset="0" stop-color="#5B6B75"/><stop offset=".7" stop-color="#2C3A44"/><stop offset="1" stop-color="#101A22"/></radialGradient><rect width="120" height="190" fill="url(#mo-rxz)"/><g opacity=".32" stroke="#C6D3DA" stroke-width="1.200" fill="none">'+Array.from({length:26},(_,i)=>'<path d="M'+(4+(i*37)%112)+' '+(4+(i*53)%104)+'l'+(6+i%5)+' '+(4+(i*3)%7)+'l-3 7"/>').join("")+'</g>';
const rxDis=(tip,b)=>{ const D=RX_DIS[tip]; return '<g transform="translate('+b+' 176)"><path d="'+D[0]+'" fill="#B9C6CE" stroke="#0C141A" stroke-width="3" paint-order="stroke"/><path d="'+D[0]+'" fill="none" stroke="#E8EFF3" stroke-width="1.600" opacity=".7"/><path d="'+D[2]+'" fill="#F7FBFD"/><path d="'+D[1]+'" fill="none" stroke="#39464F" stroke-width="'+(tip==="m"?6:7)+'" stroke-linecap="round" stroke-linejoin="round"/></g>'; };

OYUN.xray={ k:"xray", ad:"Röntgen açısı", kisa:"Röntgen", renk:"gece", ik:"rontgen", max:3, cumle:"Tüpü sürükle, dişi tam boyunda çek.",
  kur(K){
    let i=-1, H=null, b=0, hedef=0, puan=0, acik=false, bit=false, son="", geiger=0; const yanlis=[];
    const kat=h("div",{class:"mo-rx"}), film=h("div",{class:"mo-rxF"}), not2=h("div",{class:"mo-rxN","aria-live":"polite"}), dug=h("button",{type:"button",class:"mo-rxB","aria-label":"Röntgeni çek",onclick:()=>cek()}, h("span",{class:"i"},mik("foto",40)), h("b",null,"Çek")), sayac=h("div",{class:"mo-rxS","aria-hidden":"true"},[0,1,2].map(()=>h("i"))), flas=h("div",{class:"mo-flas","aria-hidden":"true"});
    K.alan.append(kat, h("div",{class:"mo-rxA"}, h("div",{class:"mo-rxC"},film,not2), h("div",{class:"mo-rxD"},sayac,dug)), flas);
    const oran=x=>Math.cos((x-H.t)*RAD)/Math.max(.12,Math.cos((x-H.f)*RAD)), dogru=()=>(H.t+H.f)/2;
    let G={};
    function kurSahne(){
      const T=H.t*RAD, F=H.f*RAD, k=Math.tan((H.f-H.t)*RAD), L=RX_BOY, P=RX_K, D=RX_DIS[H.tip], g=H.tip==="m"?1:.86, sag=y=>(y*k-13).toFixed(1), ort=dogru()*RAD, merkez=[P[0]+L*.46*Math.sin(T),P[1]-L*.46*Math.cos(T)]; G={P,merkez,T,F};
      const cene='M'+(-26*g)+' -54C'+(-44*g)+' -58 -56 -80 -56 -112C-58 -150 -40 -190 -30 -216H'+sag(196)+'L'+sag(150)+' -150C'+sag(118)+' -114 '+sag(86)+' -78 '+(24*g)+' -54Z', Y=RX_YUZ[H.tip==="m"?"arka":H.alt?"alt":"on"], ters=H.alt?'<g transform="translate(0 410) scale(1 -1)">':'<g>';
      const zemin='<defs><radialGradient id="mo-rxg" gradientUnits="userSpaceOnUse" cx="205" cy="205" r="232"><stop offset=".70" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="mo-rxm" maskUnits="userSpaceOnUse" x="-60" y="-60" width="520" height="530"><rect x="-60" y="-60" width="520" height="530" fill="url(#mo-rxg)"/></mask></defs>'+ters
        +'<g mask="url(#mo-rxm)"><g transform="translate('+P[0]+' '+P[1]+')"><path d="'+Y[0]+'" fill="'+H.kim.ten+'" stroke="rgba(120,50,20,.55)" stroke-width="5" stroke-linejoin="round"/><path d="'+Y[1]+'" fill="#7A1F33"/><path d="'+Y[3]+'" fill="#E8697A" stroke="#B9384E" stroke-width="3"/><path d="'+Y[2]+'" fill="none" stroke="rgba(120,50,20,.45)" stroke-width="4" stroke-linecap="round"/></g>'
        +'<g transform="translate('+P[0]+' '+P[1]+') rotate('+H.t+')"><path d="'+cene+'" fill="#F7E4C0" stroke="#F0848F" stroke-width="17" stroke-linejoin="round"/><path d="'+cene+'" fill="#F7E4C0" stroke="#DDBE86" stroke-width="2.600" stroke-linejoin="round"/><g fill="#E3C894">'+[[-34,-120],[-38,-160],[-26,-190],[46,-150],[62,-176],[34,-196],[72,-150],[-6,-184],[18,-178]].map(q=>'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="4.500"/>').join("")+'</g></g></g>'
        +'<g transform="translate('+P[0]+' '+P[1]+') rotate('+H.f+')"><rect x="-1" y="-214" width="13" height="222" rx="5" fill="#22333F" stroke="#E9F0F4" stroke-width="2.600"/></g>'
        +'<g transform="translate('+P[0]+' '+P[1]+') rotate('+H.t+')"><path d="'+D[0]+'" fill="#F3DDAC" stroke="#8B6B34" stroke-width="3" stroke-linejoin="round"/><path d="'+D[1]+'" fill="none" stroke="#E8747F" stroke-width="'+(H.tip==="m"?6:7)+'" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><path d="'+D[2]+'" fill="#fff" stroke="#8B6B34" stroke-width="2.600" stroke-linejoin="round"/></g>'
        +(H.cizgi?'<path d="M'+P[0]+' '+P[1]+'L'+(P[0]+232*Math.sin(ort)).toFixed(1)+' '+(P[1]-232*Math.cos(ort)).toFixed(1)+'" stroke="#8A5200" stroke-width="7" opacity=".35" stroke-dasharray="10 9" stroke-linecap="round"/><path d="M'+P[0]+' '+P[1]+'L'+(P[0]+232*Math.sin(ort)).toFixed(1)+' '+(P[1]-232*Math.cos(ort)).toFixed(1)+'" stroke="#FFC531" stroke-width="4.500" stroke-dasharray="10 9" stroke-linecap="round"/>':'')+'<path class="yay" d="" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="5" stroke-dasharray="1 15" stroke-linecap="round"/></g>';
      const ust='<defs><linearGradient id="mo-isin" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="400" y2="0"><stop offset="0" stop-color="#FFE45E" stop-opacity=".74"/><stop offset="1" stop-color="#FFE45E" stop-opacity=".12"/></linearGradient></defs>'+ters+'<path class="isin" d="" fill="url(#mo-isin)"/><g transform="translate('+P[0]+' '+P[1]+') rotate('+H.f+')"><line class="golge" x1="5" x2="5" y1="0" y2="-150" stroke="#57E9FF" stroke-width="10" stroke-linecap="round"/></g><path class="tepe" d="" fill="none" stroke="#7A4A00" stroke-width="2.600" stroke-dasharray="3 7" stroke-linecap="round"/>'
        +'<g class="tup"><rect x="-190" y="-13" width="40" height="26" rx="9" fill="#7D93A0" stroke="#26495A" stroke-width="2.600"/><rect x="-166" y="-47" width="98" height="94" rx="32" fill="url(#mo-celD)" stroke="#26495A" stroke-width="3"/><rect x="-74" y="-29" width="22" height="58" rx="5" fill="#8FA5B2" stroke="#26495A" stroke-width="2.600"/><rect x="-55" y="-33" width="52" height="66" rx="7" fill="url(#mo-celD)" stroke="#26495A" stroke-width="3"/><rect x="-10" y="-37" width="11" height="74" rx="5" fill="#12B5A0" stroke="#26495A" stroke-width="2.600"/><circle cx="-117" cy="0" r="24" fill="#FFC531" stroke="#26495A" stroke-width="2.600"/><g fill="#26495A"><circle cx="-117" cy="0" r="4.600"/>'+[0,120,240].map(a=>'<path transform="rotate('+a+' -117 0)" d="M-125.500-14.700A17 17 0 0 1-108.500-14.700L-112.600-7.600A8.800 8.800 0 0 0-121.400-7.600Z"/>').join("")+'</g></g></g>';
      const z=cizim("0 0 400 410",zemin,{sinif:"mo-rxS0"}), s=cizim("0 0 400 410",ust,{sinif:"mo-rxS0 ust"}); kat.replaceChildren(z,s); G.s=s; ["isin","golge","tepe","tup"].forEach(a=>{ G[a]=s.querySelector("."+a); }); G.yay=z.querySelector(".yay");
      const R=236, u=x=>[merkez[0]-R*Math.cos(x*RAD),merkez[1]-R*Math.sin(x*RAD)], y0=u(-12), y1=u(86); G.yay.setAttribute("d","M"+y0.map(v=>v.toFixed(1)).join(" ")+"A"+R+" "+R+" 0 0 1 "+y1.map(v=>v.toFixed(1)).join(" "));
      const r=cizim("0 0 120 190",rxResim(H.tip)+'<g class="g">'+rxDis(H.tip,60)+'</g><path class="kural" d="M10 176H110M10 '+(176-RX_BOY)+'H110" stroke="#5FF0C0" stroke-width="2.600" stroke-dasharray="7 6" stroke-linecap="round"/>',{sinif:"mo-rxR"}); film.replaceChildren(r,h("span",{class:"mo-rxY"},"Önizleme kapalı")); G.r=r.querySelector(".g"); G.kural=r.querySelector(".kural"); film.className="mo-rxF"+(H.canli?"":" kapali")+(H.alt?" alt":"");
    }
    function koy(){
      const d=[Math.cos(b*RAD),Math.sin(b*RAD)], n=[-d[1],d[0]], m=G.merkez, on=104, q=(s,y)=>(m[0]+d[0]*s+n[0]*y).toFixed(1)+" "+(m[1]+d[1]*s+n[1]*y).toFixed(1); G.tup.setAttribute("transform","translate("+q(-on,0)+") rotate("+b.toFixed(2)+")"); G.isin.setAttribute("d","M"+q(-on,-27)+"L"+q(210,-78)+"L"+q(210,78)+"L"+q(-on,27)+"Z");
      const o=oran(b), L=RX_BOY, A0=[G.P[0]+L*Math.sin(G.T),G.P[1]-L*Math.cos(G.T)], B0=[G.P[0]+L*o*Math.sin(G.F),G.P[1]-L*o*Math.cos(G.F)]; G.golge.setAttribute("y2",(-Math.min(o*L,206)).toFixed(1)); G.tepe.setAttribute("d","M"+(A0[0]-d[0]*110).toFixed(1)+" "+(A0[1]-d[1]*110).toFixed(1)+"L"+B0[0].toFixed(1)+" "+B0[1].toFixed(1)); if(H.canli||!acik) G.r.setAttribute("transform","translate(0 176) scale(1 "+o.toFixed(4)+") translate(0 -176)");
    }
    function sor(){ i++; if(i>=3||bit){ bitir(); return; } H=RX_HASTA[i]; not2.textContent=""; dug.disabled=false; const c=dogru(), y=Math.random()<.5?-1:1; b=hedef=kis(c+y*(24+rast(14)),-8,84); kurSahne(); acik=true; koy(); [...sayac.children].forEach((e,j)=>e.classList.toggle("sira",j===i)); K.gorev(yuz(Object.assign({b:52,ruh:"notr"},H.kim)), h("p",null,h("span",{class:"mo-buy"},H.ad),h("small",null,i===0?"Görüntü iki çizgiye tam otursun":i===1?"Bu kez açıortay çizgisi yok":"Önizleme yok: ışını sarı çizgiye dik tut"))); if(!U.az()&&kat.animate) kat.animate([{transform:"translateX(60px)",opacity:0},{transform:"none",opacity:1}],{duration:280,easing:"cubic-bezier(.2,.9,.3,1)"}); K.boyutla(); }
    function cek(){
      if(!acik||bit||K.durdu||!K.basladi) return; acik=false; dug.disabled=true; b=hedef; koy(); const f=b-dogru(), m=Math.abs(f), p=m<=4?1:m<=8?.5:0, o=oran(b); puan+=p; film.classList.remove("kapali"); G.r.setAttribute("transform","translate(0 176) scale(1 "+o.toFixed(4)+") translate(0 -176)");
      if(!U.az()&&flas.animate) flas.animate([{opacity:.95},{opacity:0}],{duration:420,easing:"ease-out"}); SES.tok(); U.titres("orta"); if(!U.az()&&film.animate) film.animate([{transform:"scale(1)"},{transform:"scale(1.22) rotate(-2deg)",offset:.35},{transform:"scale(1.16)",offset:.8},{transform:"scale(1)"}],{duration:1300,easing:"cubic-bezier(.2,.9,.3,1)"});
      const e=sayac.children[i]; e.className=p===1?"tam":p?"yarim":"yok"; const c=orta(film), metin=p===1?"Tam boy!":(f<0?(p?"Biraz uzamış":"Uzamış: açı az"):(p?"Biraz kısalmış":"Kısalmış: açı fazla")); not2.textContent=metin; not2.className="mo-rxN "+(p===1?"iyi":p?"orta":"kotu"); K.puan(puan%1?String(puan).replace(".",","):puan,3);
      K.sonra(240,()=>{ if(p) K.dogru(c[0],c[1]-c[2].height*.3,{}); else { yanlis.push(f<0?"uzun":"kisa"); K.yanlis(c[0],c[1]-c[2].height*.3,{sakin:true}); } }); K.sonra(1500,sor);
    }
    function bitir(){ if(son) return; son="1"; bit=true; K.bitir(puan,"Işın açıortaya dik gelirse diş gerçek boyunda çıkar. Dikey açı azsa görüntü uzar, fazlaysa kısalır."); }
    /* sürükleme: parmak tüpü yay boyunca götürür (göreli açı; parmak tüpün üstünde olmak zorunda değil) */
    const aci=(x,y)=>{ const r=G.s.getBoundingClientRect(), k=400/r.width, px=(x-r.left)*k, py0=(y-r.top)*410/r.height, py=H.alt?410-py0:py0; return Math.atan2(G.merkez[1]-py,G.merkez[0]-px)/RAD; }; let sur=null;
    K.alan.addEventListener("pointerdown",e=>{ if(!acik||e.target.closest("button")) return; const a=aci(e.clientX,e.clientY); sur={id:e.pointerId,a,b:hedef}; try{ K.alan.setPointerCapture(e.pointerId); }catch(x){} SES.tut(); });
    K.alan.addEventListener("pointermove",e=>{ if(!sur||e.pointerId!==sur.id||!acik||K.durdu) return; let a=aci(e.clientX,e.clientY)-sur.a; a=((a+540)%360)-180; const h0=hedef; hedef=kis(sur.b+a,-10,86); geiger+=Math.abs(hedef-h0); if(geiger>3){ geiger=0; U.titres("sec"); ton(520+hedef*4,0,.025,"square",.012); } });
    const birak=e=>{ if(sur&&e.pointerId===sur.id) sur=null; }; K.alan.addEventListener("pointerup",birak); K.alan.addEventListener("pointercancel",birak);
    K.kok.addEventListener("keydown",e=>{ const d={ArrowUp:1,ArrowDown:-1,ArrowLeft:-1,ArrowRight:1}[e.key]; if(!d||!acik) return; e.preventDefault(); hedef=kis(hedef+d*1.5*(H.alt&&e.key.length<10?-1:1),-10,86); });
    K.her(dt=>{ if(!H||!acik) return; const e=hedef-b; if(Math.abs(e)<.02) return; b+=e*Math.min(1,dt*13); koy(); });
    K.boyutla=()=>{ const a=K.alan.getBoundingClientRect(), g=K.gorevEl.getBoundingClientRect().bottom-a.top+4, alt=K.yatay?4:K.alan.querySelector(".mo-rxA").offsetHeight, y=K.H-g-alt-6, o=Math.min(K.W/400,y/410); kat.style.top=(g+(y-410*o)/2)+"px"; kat.style.width=400*o+"px"; kat.style.height=410*o+"px"; kat.style.left=(K.W-400*o)/2+"px"; };
    K.puan(0,3); K.saat(1,45); sor(); K.sonra(90,K.boyutla);
    const r=kat.getBoundingClientRect(), Y=x=>{ const R=225, k=r.width/400; return [r.left+(G.merkez[0]-R*Math.cos(x*RAD))*k,r.top+(G.merkez[1]-R*Math.sin(x*RAD))*k]; }; K.ogret({t:"Tüpü yay boyunca sürükle, sonra çek",yol:[b,(b+dogru())/2,dogru()].map(Y),sure:1900});
    OYUN.xray.basla=()=>K.sure(45,()=>{ if(!acik){ bit=true; return; } acik=false; bit=true; K.yazi(K.W/2,K.H*.45,"Süre doldu","bilgi"); K.sonra(600,bitir); });
  }, boyut(K){ K.boyutla&&K.boyutla(); }
};

/* ------------------------------------------------------------------ */
/* 6 · KARIŞTIRMA (mix): ekipmanı seç, tekniği seç, kıvamı yakala       */
/* ------------------------------------------------------------------ */
const KY=' stroke="#26495A" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const KAP_RES={
  bol:'<path d="M12 45h76c0 27-15 43-38 43S12 72 12 45Z" fill="#35B989"'+KY+'/><path d="M20 58c3 12 9 19 17 23" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/><ellipse cx="50" cy="45" rx="38" ry="10" fill="#1F8563"'+KY+'/><path d="M56 47 74 14" stroke="#26495A" stroke-width="11" stroke-linecap="round"/><path d="M56 47 74 14" stroke="#C98B4F" stroke-width="6" stroke-linecap="round"/><ellipse cx="50" cy="48" rx="24" ry="5" fill="#F4F0E6"/>',
  cam:'<path d="M8 62 36 38h56L68 62Z" fill="#D6F3FC"'+KY+'/><path d="M8 62v9h60v-9M68 71l24-23V38" fill="#A9DDEE"'+KY+'/><ellipse cx="46" cy="51" rx="13" ry="5.500" fill="#F3E3B3" stroke="#B49A55" stroke-width="2"/><path d="M52 50 84 16" stroke="#26495A" stroke-width="8" stroke-linecap="round"/><path d="M52 50 84 16" stroke="#DCE6EB" stroke-width="4" stroke-linecap="round"/>',
  kagit:'<path d="M10 64 34 36h56L68 64Z" fill="#fff"'+KY+'/><path d="M10 64v7h58v-7M68 71l22-28v-7" fill="#E3E9ED"'+KY+'/><path d="M24 58h42M31 50h42M38 42h42" stroke="#C5D6DF" stroke-width="2"/><ellipse cx="47" cy="52" rx="12" ry="5" fill="#F3E3B3" stroke="#B49A55" stroke-width="2"/><path d="M53 51 84 17" stroke="#26495A" stroke-width="8" stroke-linecap="round"/><path d="M53 51 84 17" stroke="#8FD0F2" stroke-width="4" stroke-linecap="round"/>',
  gode:'<path d="M24 48h44l-5 28c-1 6-5 9-10 9H39c-5 0-9-3-10-9Z" fill="url(#mo-cel)"'+KY+'/><ellipse cx="46" cy="48" rx="22" ry="7" fill="#8FA5B2"'+KY+'/><path d="M58 44 82 12M62 47 90 18" fill="none" stroke="#26495A" stroke-width="5" stroke-linecap="round"/>',
  porselen:'<path d="M20 50h50l-6 24c-2 7-6 10-12 10H38c-6 0-10-3-12-10Z" fill="#fff"'+KY+'/><ellipse cx="45" cy="50" rx="25" ry="8" fill="#DDE8EE"'+KY+'/><path d="M56 42 84 12" stroke="#26495A" stroke-width="7" stroke-linecap="round"/><path d="M56 42 84 12" stroke="#E0503C" stroke-width="3.500" stroke-linecap="round"/><path d="m49 50 4-10 6 6Z" fill="#7A4A2A"/>',
  bardak:'<path d="M26 28h42l-6 54a6 6 0 0 1-6 5H38a6 6 0 0 1-6-5Z" fill="#FFB09B"'+KY+'/><ellipse cx="47" cy="28" rx="21" ry="6" fill="#E07A62"'+KY+'/><rect x="66" y="6" width="10" height="56" rx="5" transform="rotate(16 71 34)" fill="#E9C68E"'+KY+'/>',
  pecete:'<path d="M16 34 58 24l24 40-42 14Z" fill="#fff"'+KY+'/><path d="m16 34 24 44 42-14L52 50Z" fill="#E9F0F4"'+KY+'/><path d="M62 40 86 12" stroke="#26495A" stroke-width="7" stroke-linecap="round"/><path d="M62 40 86 12" stroke="#DCE6EB" stroke-width="3.500" stroke-linecap="round"/>',
  kapsul:'<rect x="20" y="34" width="44" height="28" rx="14" fill="#8FD0F2"'+KY+'/><path d="M42 34h8a14 14 0 0 1 0 28h-8Z" fill="#F4F8FA"'+KY+'/><path d="M64 48h12" stroke="#26495A" stroke-width="7" stroke-linecap="round"/><path d="M14 26l-6-6M12 48H4M14 70l-6 6" stroke="#26495A" stroke-width="4" stroke-linecap="round"/>',
  bek:'<path d="M40 88h24M52 86V52" stroke="#26495A" stroke-width="12" stroke-linecap="round"/><path d="M40 88h24M52 86V52" stroke="#9FB3BF" stroke-width="6" stroke-linecap="round"/><path d="M52 50c-13-3-15-17-6-26 0 5 3 6 4 6 1-8 4-13 8-17 0 9 9 14 9 24 0 8-6 13-15 13Z" fill="#FF8A2B"'+KY+'/><path d="M52 48c-6-2-7-9-2-13 5 3 8 5 7 9-1 2-2 4-5 4Z" fill="#FFE07A"/>',
  el:'<path d="M30 90V62L17 48c-5-6 3-13 9-8l9 8V22c0-7 10-7 10 0v18-26c0-7 10-7 10 0v26-22c0-7 10-7 10 0v26-14c0-7 9-7 9 0v30c0 13-6 18-7 30Z" fill="#4D8DF0"'+KY+'/><path d="M30 78h43" stroke="#2A5FB8" stroke-width="4"/>',
  lateks:'<path d="M30 90V62L17 48c-5-6 3-13 9-8l9 8V22c0-7 10-7 10 0v18-26c0-7 10-7 10 0v26-22c0-7 10-7 10 0v26-14c0-7 9-7 9 0v30c0 13-6 18-7 30Z" fill="#F6E7C6"'+KY+'/><path d="M30 78h43" stroke="#D8BE86" stroke-width="4"/><g fill="#C9B48A"><circle cx="42" cy="58" r="2"/><circle cx="52" cy="66" r="2"/><circle cx="62" cy="56" r="2"/><circle cx="86" cy="26" r="3"/><circle cx="90" cy="44" r="2"/><circle cx="12" cy="68" r="3"/></g>',
  pamuk:'<rect x="10" y="50" width="56" height="20" rx="10" fill="#fff"'+KY+'/><rect x="26" y="30" width="56" height="20" rx="10" fill="#F4F8FA"'+KY+'/><circle cx="72" cy="40" r="4" fill="#C5D6DF"/><circle cx="56" cy="60" r="4" fill="#C5D6DF"/>',
  petri:'<ellipse cx="46" cy="58" rx="36" ry="15" fill="#D6F3FC"'+KY+'/><path d="M10 58v8c0 9 16 16 36 16s36-7 36-16v-8" fill="#A9DDEE"'+KY+'/><ellipse cx="46" cy="58" rx="26" ry="9" fill="#EEFBFF"/><path d="M58 46 84 14" stroke="#26495A" stroke-width="7" stroke-linecap="round"/><path d="M58 46 84 14" stroke="#7DE0A8" stroke-width="3.500" stroke-linecap="round"/>',
  poset:'<rect x="24" y="12" width="50" height="76" rx="6" fill="#EAF7FF"'+KY+'/><path d="M24 26h50" stroke="#26495A" stroke-width="3"/><path d="M34 40h30v36H34Z" fill="#fff" stroke="#9FC4D8" stroke-width="2.400"/><path d="M46 44v28M53 44v28" stroke="#8FA5B2" stroke-width="4" stroke-linecap="round"/>'
};
function kapAdi(t){ const s=yalin(t), L=[[/\bbol|bolu/,"bol"],[/kapsul/,"kapsul"],[/bunsen|\bbek/,"bek"],[/kagidi/,"kagit"],[/pecete/,"pecete"],[/nitril/,"el"],[/lateks/,"lateks"],[/porselen/,"porselen"],[/gode/,"gode"],[/\bcam/,"cam"],[/bardak/,"bardak"],[/petri/,"petri"],[/poset/,"poset"],[/pamuk/,"pamuk"]]; for(let i=0;i<L.length;i++) if(L[i][0].test(s)) return L[i][1]; return "gode"; }
/* renkler: toz, sıvı, bitmiş karışım */
const KARISIM=[[/aljinat/,{a:"#FFF6F0",b:"#8AD3F2",s:"#F58FB0",kap:"bol",kr:["#35B989","#1F8563"]}],[/cinko/,{a:"#FFFFFF",b:"#E2C873",s:"#F2DE9E",kap:"cam"}],[/iyonomer/,{a:"#FFFBE6",b:"#BFE3EE",s:"#F0D795",kap:"kagit",parlak:true}],[/silikon/,{a:"#7F6BF2",b:"#FFB13C",s:"#C08BE8",kap:"hamur"}],[/alci/,{a:"#FFFFFF",b:"#9BD8EE",s:"#F3CB69",kap:"bol",kr:["#4D8DF0","#2A5FB8"]}]];
const karRenk=t=>{ const s=yalin(t), k=KARISIM.find(q=>q[0].test(s)); return k?k[1]:KARISIM[0][1]; };
const rgb=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)), renkAra=(a,b,k)=>{ const p=rgb(a), q=rgb(b); return "rgb("+p.map((v,i)=>Math.round(ara(v,q[i],k))).join(",")+")"; };
/* ortak seçim kartları: L=[{t,r,ok}]; seçilince renklenir, süre sonunda cb(ok) */
/* görev kartının alt kenarı, oyun alanına göre (kart esnerken de doğru) */
const gorevAlt=K=>K.gorevEl.offsetTop+K.gorevEl.offsetHeight-K.alan.offsetTop;
/* açılıştaki işaret eli doğru şıkkı göstersin: şıklar her seferinde karışık gelir */
const dogruSik=kap=>[...kap.querySelectorAll(".mo-secK")].find(b=>b.moDogru)||null;
function secim(K,kap,L,sinif,cb){
  let bit=false; const B=L.map(x=>h("button",{type:"button",class:"mo-secK",onclick:()=>{ if(bit||K.durdu||K.bitti) return; bit=true; const p=orta(B[L.indexOf(x)]); B.forEach((b,i)=>{ b.disabled=true; b.classList.add(L[i].ok?"dogru":L[i]===x?"yanlis":"sonuk"); }); if(x.ok) K.dogru(p[0],p[1],{}); else K.yanlis(p[0],p[1],{sakin:true}); K.sonra(x.ok?620:1900,()=>cb(x.ok)); }}, x.r?h("span",{class:"r"},x.r):null, h("span",{class:"t"},x.t)));
  B.forEach((b,i)=>{ b.moDogru=!!L[i].ok; }); kap.replaceChildren(h("div",{class:"mo-sec "+(sinif||"")},B)); if(!U.az()) B.forEach((b,i)=>b.animate&&b.animate([{transform:"translateY(34px) scale(.92)",opacity:0},{transform:"none",opacity:1}],{duration:260,delay:i*50,easing:"cubic-bezier(.2,1.3,.4,1)",fill:"backwards"})); return B;
}
OYUN.mix={ k:"mix", ad:"Karıştırma", kisa:"Karıştırma", renk:"sari", ik:"kase", max:6, cumle:"Ekipmanı seç, karıştır, kıvamı yakala.",
  kur(K){
    const L=karistir(A.MINI_MIX).slice(0,2), TOP=6; let i=0, puan=0, bit=false, C=null; K.don=true;
    const kap=h("div",{class:"mo-kap"}); K.alan.append(kap);
    const yer=()=>{ const g=K.gorevEl.hidden?80:gorevAlt(K); kap.style.top=(g+16)+"px"; C&&C.boy(); }; K.boyutla=yer;
    const baslik=(t,r)=>{ const M0=L[i]; K.gorev(h("span",{class:"mo-gr"},cizim("0 0 100 100",KAP_RES[kapAdi(M0.eq[0])],{b:58,g:58})), h("p",null,M0.t,h("small",null,t))); yer(); };
    const ilerle=()=>{ i++; if(i>=L.length) son(); else ekipman(); };
    function ekipman(){ C=null; K.don=true; K.kok.classList.remove("karisim"); baslik("Neyle karıştırılır?"); secim(K,kap,karistir(L[i].eq.map((t,j)=>({t,ok:j===0,r:cizim("0 0 100 100",KAP_RES[kapAdi(t)],{b:84,g:84})}))),"dort",ok=>{ if(ok) puan++; K.puan(puan,TOP); teknik(); }); }
    function teknik(){ if(bit) return; baslik("Doğru teknik hangisi?"); secim(K,kap,karistir(L[i].tech.map((t,j)=>({t,ok:j===0}))),"uc",ok=>{ if(ok) puan++; K.puan(puan,TOP); karis(); }); }
    function karis(){
      if(bit) return; const M0=L[i], R0=karRenk(M0.t), z=M0.zone, hamur=R0.kap==="hamur"; let kiv=0, kab=0, hiz=0, yol=0, w=0, faz=0, bitti=false, tuttu=null, R=120, cx=0, cy=0, sx=0, sy=0, tx=0, ty=0, ilk=true, tur=0, dal=0, cat=0, zaman=0; const iz=[];
      baslik(hamur?"Parmağınla yoğur, yeşilde bırak":"Daire çizerek karıştır, yeşilde dur"); K.don=false; K.kok.classList.add("karisim");
      const tuval=h("canvas",{class:"mo-karC","aria-hidden":"true"}), c=tuval.getContext("2d"), dip=h("div",{class:"mo-karD "+R0.kap,"aria-hidden":"true",style:R0.kr?{"--k1":R0.kr[0],"--k2":R0.kr[1]}:null}), sp=h("div",{class:"mo-spat"+(hamur?" yumruk":""),"aria-hidden":"true"}, hamur? cizim("0 0 120 110",'<path d="M18 58c-6-18 4-30 16-28 2-12 18-14 23-4 6-9 21-7 23 4 12-4 24 6 20 22l-6 32c-3 14-13 20-26 20H48c-13 0-21-7-24-20Z" fill="#4D8DF0" stroke="#1E4E9C" stroke-width="4" stroke-linejoin="round"/><path d="M36 32c4 6 4 14 1 20M58 27c4 7 4 15 1 22M80 31c3 6 2 13-1 19" fill="none" stroke="#1E4E9C" stroke-width="4" stroke-linecap="round" opacity=".6"/><path d="M20 62c14-8 34-8 44 2 7 8 2 19-10 17l-18-3" fill="#6AA3F7" stroke="#1E4E9C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>') : cizim("0 0 60 230",'<path d="M30 226c-14 0-20-10-20-26 0-20 8-40 12-58h16c4 18 12 38 12 58 0 16-6 26-20 26Z" fill="url(#mo-cel)" stroke="#26495A" stroke-width="3.500" stroke-linejoin="round"/><path d="M21 196c0-12 4-26 8-38" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/><rect x="23" y="104" width="14" height="42" fill="url(#mo-celD)" stroke="#26495A" stroke-width="3"/><path d="M19 12c0-6 5-9 11-9s11 3 11 9l-3 96H22Z" fill="#C98B4F" stroke="#26495A" stroke-width="3.500" stroke-linejoin="round"/><path d="M26 14l1 84" stroke="#F0C48F" stroke-width="4" stroke-linecap="round" opacity=".8"/>'));
      const sev=h("i",{class:"s"}), kiv1=h("div",{class:"mo-kiv","aria-hidden":"true"}, h("i",{class:"z",style:{bottom:z[0]+"%",height:(z[1]-z[0])+"%"}},h("b",null,"Kıvam")), sev), ibre=h("i",{class:"n"}), tem=h("div",{class:"mo-tem","aria-hidden":"true"}, h("span",null,"Yavaş"),h("span",{class:"iyi"},"Tam tempo"),h("span",null,"Hızlı"), ibre), dug=U.tb({t:"Kıvam tamam",ik:"tik",renk:"yesil",boy:"b",sinif:"mo-kivB",tikla:()=>teslim()});
      const sah=h("div",{class:"mo-karS"},dip,tuval,sp), alt=h("div",{class:"mo-karA"},tem,dug); kap.replaceChildren(sah,kiv1,alt);
      const P=Array.from({length:52},(_,j)=>({a:Math.random()*TAU,r:Math.sqrt(Math.random())*.94,s:.05+Math.random()*.11,k:j%2})), B=[];
      const boy=()=>{ const ya=K.yatay, W=ya?kap.clientWidth/2:kap.clientWidth, H=kap.clientHeight-(ya?8:alt.offsetHeight+18); R=Math.min((W-84)/2/(R0.kap==="bol"?1.16:1.28),H/2/(R0.kap==="bol"?1.16:1.16)); R=Math.max(ya?56:80,R); const d=Math.min(2,window.devicePixelRatio||1), g=R*2.1; cx=(W-52)/2+4; cy=H/2+6; sah.style.width=W+"px"; sah.style.height=H+12+"px"; tuval.width=tuval.height=Math.round(g*d); tuval.style.width=tuval.style.height=g+"px"; tuval.style.left=(cx-g/2)+"px"; tuval.style.top=(cy-g/2)+"px"; c.setTransform(d*R,0,0,d*R,g*d/2,g*d/2); dip.style.setProperty("--R",R+"px"); dip.style.left=cx+"px"; dip.style.top=cy+"px"; kiv1.style.height=(ya?H-6:H-34)+"px"; if(ilk){ sx=tx=cx+R*.5; sy=ty=cy; } };
      const bolge=e=>{ c.beginPath(); if(R0.kap==="bol") c.arc(0,0,1,0,TAU); else { const N=40, g=hamur?.055:.05; for(let q=0;q<=N;q++){ const a=q/N*TAU, r=.93+g*Math.sin(a*3+faz*.7)+g*.7*Math.sin(a*5-faz*1.1)+(hamur?.03*Math.sin(a*2+faz*2.1):0); q?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(Math.cos(a)*r,Math.sin(a)*r); } c.closePath(); } };
      const ciz=()=>{
        const e=kis(kiv/((z[0]+z[1])/2),0,1), gec=kis((kiv-z[1])/14,0,1), zem=renkAra(R0.a,R0.b,.5), son=gec? renkAra(R0.s,"#A89C86",gec*.55):R0.s; c.save(); c.clearRect(-1.1,-1.1,2.2,2.2); bolge(); c.save(); c.clip(); c.fillStyle=typeof zem==="string"&&e<1? renkAra2(zem,son,e):son; c.fillRect(-1.1,-1.1,2.2,2.2);
        c.globalAlpha=kis(1.05-e*1.02,0,1); P.forEach(p=>{ c.save(); c.rotate(p.a); c.translate(p.r,0); c.beginPath(); const u=1+Math.min(1.7,Math.abs(w)*.34); c.ellipse(0,0,p.s*(1.15-e*.4)/Math.sqrt(u),p.s*u,0,0,TAU); c.fillStyle=p.k?R0.a:R0.b; c.fill(); c.restore(); }); c.globalAlpha=1;
        c.lineCap="round"; for(let q=0;q<4;q++){ const a=dal+q*TAU/4; c.beginPath(); for(let t=0;t<=1;t+=.1){ const r=.14+t*.74, b=a+t*2.1; t?c.lineTo(Math.cos(b)*r,Math.sin(b)*r):c.moveTo(Math.cos(b)*r,Math.sin(b)*r); } c.strokeStyle=q%2?"rgba(255,255,255,.34)":"rgba(90,50,10,.13)"; c.lineWidth=.05; c.stroke(); }
        for(let q=1;q<iz.length;q++){ const a=iz[q-1], b=iz[q]; c.beginPath(); c.moveTo((a[0]-cx)/R,(a[1]-cy)/R); c.lineTo((b[0]-cx)/R,(b[1]-cy)/R); c.strokeStyle="rgba(70,35,10,"+(.20*q/iz.length).toFixed(3)+")"; c.lineWidth=(hamur?.34:.20)*(.4+.6*q/iz.length); c.stroke(); }
        B.forEach(b=>{ c.beginPath(); c.arc(b.x,b.y,b.r,0,TAU); c.fillStyle="rgba(255,255,255,.55)"; c.fill(); c.lineWidth=.014; c.strokeStyle="rgba(90,60,20,.45)"; c.stroke(); });
        if(gec>.05){ c.strokeStyle="rgba(70,50,30,"+(.55*gec)+")"; c.lineWidth=.022; [[-.6,-.2,-.1,.1,.3,-.05,.7,.25],[-.2,.6,0,.2,.1,-.2,-.1,-.7],[.2,.5,.35,.2,.6,-.3,.55,-.55]].forEach(q=>{ c.beginPath(); c.moveTo(q[0],q[1]); c.lineTo(q[2],q[3]); c.lineTo(q[4],q[5]); c.lineTo(q[6],q[7]); c.stroke(); }); }
        c.beginPath(); c.ellipse(-.38,-.52,.34,.13,-.62,0,TAU); c.fillStyle="rgba(255,255,255,"+(R0.parlak&&!gec?.75:.42*(1-gec))+")"; c.fill(); c.restore(); bolge(); c.lineWidth=.045; c.strokeStyle=R0.kap==="bol"?"rgba(20,50,50,.35)":"rgba(90,60,20,.42)"; c.stroke(); c.restore();
      };
      const renkAra2=(x,y,k)=>{ const f=q=>q.slice(4,-1).split(",").map(Number), p=f(x), q=y[0]==="#"?rgb(y):f(y); return "rgb("+p.map((v,n)=>Math.round(ara(v,q[n],k))).join(",")+")"; };
      const koyS=()=>{ const aciS=kis((sx-cx)/R*16,-18,18); sp.style.transform=hamur? "translate("+(sx-R*.42).toFixed(1)+"px,"+(sy-R*.40).toFixed(1)+"px) scale("+(tuttu!=null?.95:1.04)+")" : "translate("+sx.toFixed(1)+"px,"+sy.toFixed(1)+"px) rotate("+(aciS+14).toFixed(1)+"deg)"; };
      const adim=dt=>{
        if(bitti&&!w) return; zaman+=dt; if(ilk&&!bitti){ const a=zaman*3.1; tx=cx+Math.cos(a)*R*.5; ty=cy+Math.sin(a)*R*.5; w=1.2; } const e=Math.min(1,dt*22); sx+=(tx-sx)*e; sy+=(ty-sy)*e; koyS(); iz.push([sx,sy]); if(iz.length>13) iz.shift();
        const an=yol/(R*Math.max(dt,.008)); yol=0; hiz+=(an-hiz)*Math.min(1,dt*5); w*=Math.pow(.12,dt); dal+=w*dt; faz+=Math.abs(w)*dt*1.4; P.forEach(p=>{ p.a+=w*dt*(1.15-p.r*.55); }); B.forEach(b=>{ const a=w*dt*.7, x=b.x*Math.cos(a)-b.y*Math.sin(a); b.y=b.x*Math.sin(a)+b.y*Math.cos(a); b.x=x; });
        if(!bitti&&!ilk){ const iyi=hiz>=2.2&&hiz<=9, cok=hiz>9; if(iyi) kiv+=dt*9.6; else if(cok){ kiv+=dt*13; kab=Math.min(1,kab+dt*.5); if(Math.random()<dt*16&&B.length<26){ const a=Math.random()*TAU, r=Math.random()*.8; B.push({x:Math.cos(a)*r,y:Math.sin(a)*r,r:.025+Math.random()*.045}); } } else if(kiv>z[0]) kiv+=dt*2.4; if(iyi&&B.length&&Math.random()<dt*1.6){ B.pop(); kab=Math.max(0,kab-.05); } tem.className="mo-tem"+(cok?" cok":iyi?" tam":""); kiv=Math.min(100,kiv); const ic=kiv>=z[0]&&kiv<=z[1]; dug.classList.toggle("hazir",ic); if(ic&&!cat){ cat=1; SES.tut(); U.titres("orta"); } if(kiv>=100) teslim(); }
        ibre.style.left=(kis(hiz/11.2,0,1)*100).toFixed(1)+"%"; sev.style.height=kiv.toFixed(1)+"%"; ciz();
      };
      const ab=e=>[e.clientX-sah.getBoundingClientRect().left,e.clientY-sah.getBoundingClientRect().top], sinir=q=>{ const dx=q[0]-cx, dy=q[1]-cy, d=Math.hypot(dx,dy), m=R*.80; return d>m?[cx+dx/d*m,cy+dy/d*m]:q; };
      const bas=e=>{ if(bitti||K.durdu||e.target.closest("button")) return; if(tuttu!=null) return; tuttu=e.pointerId; try{ K.alan.setPointerCapture(e.pointerId); }catch(x){} const q=sinir(ab(e)); tx=q[0]; ty=q[1]; if(ilk){ ilk=false; iz.length=0; w=0; } SES.tut(); };
      const git=e=>{ if(tuttu!==e.pointerId||bitti||K.durdu) return; const q=sinir(ab(e)), dx=q[0]-tx, dy=q[1]-ty, u=Math.hypot(dx,dy); yol+=u; const cap=((tx-cx)*dy-(ty-cy)*dx)/(R*R); w=kis(w+cap*3.2,-9,9); tur+=u/R; if(tur>1.7){ tur=0; U.titres("sec"); dene(()=>SES.su&&SES.su()); } tx=q[0]; ty=q[1]; };
      const kalk=e=>{ if(tuttu===e.pointerId) tuttu=null; }; K.alan.addEventListener("pointerdown",bas); K.alan.addEventListener("pointermove",git); K.alan.addEventListener("pointerup",kalk); K.alan.addEventListener("pointercancel",kalk);
      const tus=e=>{ if(bitti||!/^Arrow/.test(e.key)) return; e.preventDefault(); ilk=false; const a=Math.atan2(ty-cy,tx-cx)+(e.key==="ArrowLeft"||e.key==="ArrowUp"?-.7:.7); const x=cx+Math.cos(a)*R*.55, y=cy+Math.sin(a)*R*.55; yol+=Math.hypot(x-tx,y-ty); w=kis(w+.9,-9,9); tx=x; ty=y; }; K.kok.addEventListener("keydown",tus);
      function teslim(){
        if(bitti||bit||K.durdu) return; if(ilk){ K.yazi(K.W/2,K.H*.5,"Önce karıştır","bilgi"); return; } bitti=true; tuttu=null; K.don=true; dug.disabled=true; K.alan.removeEventListener("pointerdown",bas); K.alan.removeEventListener("pointermove",git); K.alan.removeEventListener("pointerup",kalk); K.alan.removeEventListener("pointercancel",kalk); K.kok.removeEventListener("keydown",tus);
        const ic=kiv>=z[0]&&kiv<=z[1], ok=ic&&kab<.62, r=sah.getBoundingClientRect(), x=r.left+cx, y=r.top+cy; if(ok){ puan++; K.puan(puan,TOP); K.dogru(x,y-R*.4,{t:"Tam kıvam!"}); } else K.yanlis(x,y-R*.4,{t:ic?"Kabarcıklı kaldı":kiv<z[0]?"Az karıştı":"Sertleşti",sakin:true}); K.gorev(h("span",{class:"mo-gr"},cizim("0 0 100 100",KAP_RES[kapAdi(M0.eq[0])],{b:58,g:58})), h("p",null,ok?"Aranan kıvam":ic?"Daha sakin karıştır":kiv<z[0]?"Biraz daha karıştır":"Daha erken bırak",h("small",null,M0.hint)));
        if(!U.az()&&sah.animate) sah.animate([{transform:"scale(1)"},{transform:"scale("+(ok?1.05:.97)+")"},{transform:"scale(1)"}],{duration:360,easing:"ease-out"}); K.sonra(ok?1900:2500,ilerle);
      }
      C={boy,adim}; boy(); ciz();
    }
    K.her(dt=>{ if(C&&!K.durdu) C.adim(dt); });
    function son(){ if(bit) return; bit=true; C=null; K.bitir(puan, puan>=5? "Klinik ve laboratuvar malzemelerinde tam kıvam." : "Her malzemenin ekipmanı ve çalışma süresi farklıdır."); }
    K.puan(0,TOP); K.saat(1,50); ekipman(); K.sonra(90,yer);
    K.sonra(120,()=>{ const b=dogruSik(kap); if(b&&!K.basladi){ const r=b.getBoundingClientRect(); K.ogret({t:"Önce doğru ekipmanı seç",yol:[[r.left+r.width*.6,r.top+r.height*.45]],tur:"bas"}); } });
    OYUN.mix.basla=()=>K.sure(50,()=>{ if(bit) return; K.yazi(K.W/2,K.H*.45,"Süre doldu","bilgi"); C=null; K.sonra(600,son); });
  }, boyut(K){ K.boyutla&&K.boyutla(); }
};

/* ------------------------------------------------------------------ */
/* 7 · STERİLİZASYON (steril): sıradakini seç, istasyonun hareketini yap */
/* ------------------------------------------------------------------ */
/* Doğru sıra MINI_STER'in kendisidir. Her istasyon: kur(I) → I.tamam() çağırır. Sahne kutusu 360×330. */
const ST_IK=["damla","fircaD","ruzgar","paket","buhar","dolap"];
IK.damla='<path d="M12 3.500c3.500 4.300 5.600 7.300 5.600 10.200a5.600 5.600 0 0 1-11.200 0c0-2.900 2.100-5.900 5.600-10.200Z"/><path d="M9.300 14.200c.1 1.500 1 2.500 2.300 2.800"/>';
IK.fircaD='<rect x="3" y="9" width="18" height="5.200" rx="2.600"/><path d="M5.500 14.200v4.600M8.500 14.200v4.600M11.500 14.200v4.600M14.500 14.200v4.600"/><path d="M8 5.800V4.200M12 6V3.600M16 5.800V4.200"/>';
IK.ruzgar='<path d="M3.500 9.300h10.300a2.700 2.700 0 1 0-2.600-3.500M3.500 13h14.300a2.700 2.700 0 1 1-2.600 3.500M3.500 16.700h6.700a2.200 2.200 0 1 1-2.100 2.900"/>';
IK.paket='<rect x="5" y="3.500" width="14" height="17" rx="2"/><path d="M5 7.500h14M8.500 11h7M8.500 14h7M8.500 17h4"/>';
IK.dolap='<rect x="4" y="3.500" width="16" height="16" rx="2"/><path d="M4 11.500h16M10.500 7.500h3M10.500 15.500h3M7 19.500v1.500M17 19.500v1.500"/>';
const stAletler=(x,y,o)=>'<g transform="translate('+x+' '+y+') scale('+(o||1)+')"><g transform="translate(-92 0) rotate(-3 30 100)">'+ALET["Ayna"]+'</g><g transform="translate(-30 0)">'+ALET["Sond"]+'</g><g transform="translate(32 0) rotate(3 30 100)">'+ALET["Presel"]+'</g></g>';
const stKir='<g class="kir"><path d="M-68 62c8-9 20-3 17 7s-15 9-18 2ZM-68 128c7-5 15 1 12 8s-15 4-12-8ZM-8 88c7-8 18-2 15 7s-17 5-15-7ZM2 34c5-5 12 0 10 6s-13 3-10-6ZM56 72c8-8 19-1 15 8s-17 5-15-8ZM58 134c6-6 14 0 11 7s-14 4-11-7Z" fill="#8A3B2A" opacity=".85"/></g>';
/* sahne arka planları ortak: açık renkli tezgâh */
const stTez='<path d="M0 262h360v68H0Z" fill="#DFF3EA"/><path d="M0 262h360v9H0Z" fill="#fff"/><path d="M0 284h360" stroke="#BFE3D2" stroke-width="3"/>';
const ISTASYON=[
  { t:"Basılı tut, aletler solüsyona insin", sure:1500, kur(I){
      const s=I.svg('<g class="sepet">'+stAletler(180,-18,.92)+'<g transform="translate(180 -18) scale(.92)">'+stKir+'</g><path d="M92 118h176l-10 48H102Z" fill="rgba(143,165,178,.25)" stroke="#26495A" stroke-width="4" stroke-linejoin="round"/><path d="M96 134h168M100 150h160M122 118l6 48M152 118l3 48M208 118l-3 48M238 118l-6 48" stroke="#26495A" stroke-width="2.600" opacity=".7"/><path d="M92 120 70 4M268 120 290 4" stroke="#26495A" stroke-width="6" stroke-linecap="round"/></g>'
        +'<path d="M56 134h248l-12 122a14 14 0 0 1-14 12H82a14 14 0 0 1-14-12Z" fill="rgba(47,155,255,.52)"/><path class="dalga" d="M55 134c20-9 42-9 62 0s42 9 62 0 42-9 62 0 42 9 62 0" fill="none" stroke="#BFE6FF" stroke-width="7" stroke-linecap="round"/><path d="M50 104h260l-16 154a16 16 0 0 1-16 14H82a16 16 0 0 1-16-14Z" fill="rgba(255,255,255,.14)" stroke="#26495A" stroke-width="5" stroke-linejoin="round"/><path d="M76 124 88 246" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/><g transform="translate(180 226)"><rect x="-62" y="-17" width="124" height="32" rx="10" fill="#fff" stroke="#26495A" stroke-width="3"/><text x="0" y="5" text-anchor="middle" class="mo-stY">Dezenfektan</text></g>');
      const sp=s.querySelector(".sepet"); let v=0, tut=false, kab=0; const koy=()=>{ sp.setAttribute("transform","translate(0 "+(-62+Math.min(1,v/.3)*74).toFixed(1)+")"); }; koy();
      I.bas(()=>{ tut=true; SES.tut(); }); I.kalk(()=>{ tut=false; }); I.her(dt=>{ if(I.bitti) return; v=kis(v+(tut?dt/1.5:-dt*.9),0,1); koy(); I.halka(v); kab+=dt; if(tut&&v>.28&&kab>.12){ kab=0; const p=I.ekran(110+rast(140),236); K_fx(I,"damla",p,1); if(Math.random()<.4){ SES.su(); U.titres("sec"); } } if(v>=1) I.tamam(); }); } },
  { t:"Fırçayı aletlerin üstünde gezdir", kur(I){
      const L=[[-64,40],[-60,92],[-62,146],[0,30],[2,84],[0,142],[62,44],[62,98],[66,150]], s=I.svg('<path d="M24 92h312l-20 160a16 16 0 0 1-16 14H60a16 16 0 0 1-16-14Z" fill="#DDE8EE" stroke="#26495A" stroke-width="5" stroke-linejoin="round"/><path d="M44 108h272l-14 128H58Z" fill="#B7CBD6"/><ellipse cx="180" cy="226" rx="17" ry="7" fill="#5E7A88"/><path d="M150 30V8h60v22c0 12-6 16-18 18h-24c-12-2-18-6-18-18Z" fill="url(#mo-celD)" stroke="#26495A" stroke-width="4"/><path d="M158 48h44l10 184h-64Z" fill="rgba(120,200,255,.42)"/><path class="su" d="M170 54v176M182 54v176M194 54v176" stroke="#fff" stroke-width="4" stroke-dasharray="16 20" stroke-linecap="round" opacity=".75"/>'+stAletler(180,42,.94)+'<g transform="translate(180 42) scale(.94)">'+L.map((q,i)=>'<g class="leke" data-i="'+i+'"><path d="M'+(q[0]-11)+' '+q[1]+'c3-11 19-12 23-2s-6 17-14 14-12-5-9-12Z" fill="#8A3B2A" stroke="#5E2216" stroke-width="2"/></g>').join("")+'</g><g class="firca" transform="translate(296 262)"><g transform="rotate(-24)"><rect x="-22" y="-14" width="112" height="24" rx="12" fill="#FF6B7D" stroke="#26495A" stroke-width="4"/><path d="M-20 10h58v20h-58Z" fill="#fff" stroke="#26495A" stroke-width="4" stroke-linejoin="round"/><path d="M-8 12v17M5 12v17M18 12v17" stroke="#9FC4D8" stroke-width="4"/></g></g>');
      const f=s.querySelector(".firca"), can=L.map(()=>1), E=[...s.querySelectorAll(".leke")]; let ses=0; I.surukle((x,y,d)=>{ f.setAttribute("transform","translate("+x.toFixed(1)+" "+y.toFixed(1)+")"); if(I.bitti) return; ses+=d; if(ses>34){ ses=0; hisirti(.07,1800,2600,.05); U.titres("sec"); } L.forEach((q,i)=>{ if(can[i]<=0) return; const u=Math.hypot(180+q[0]*.94-x,42+q[1]*.94-y); if(u<40){ can[i]-=d/52; E[i].style.opacity=kis(can[i],0,1); if(can[i]<=0){ const p=I.ekran(180+q[0]*.94,42+q[1]*.94); K_fx(I,"nokta",p,5,["#fff","#DDF4FF"]); SES.tut(); } } }); const n=can.filter(v=>v<=0).length; I.halka(n/L.length); if(n===L.length) I.tamam(); },[258,150]); } },
  { t:"Bezle damlaları sil", kur(I){
      const L=[[96,70],[128,118],[92,176],[146,196],[180,62],[176,128],[190,186],[232,84],[262,130],[240,184],[214,150]], s=I.svg('<rect x="28" y="22" width="304" height="236" rx="20" fill="#3FBF8F" stroke="#1B6B52" stroke-width="5"/><path d="M46 42h268M46 240h268" stroke="#8FE3C1" stroke-width="4" stroke-dasharray="12 10" stroke-linecap="round"/><path d="M96 24v232M264 24v232" stroke="#35A97D" stroke-width="3"/>'+stAletler(180,38,.96)+L.map(q=>'<g class="dam" transform="translate('+q[0]+' '+q[1]+')"><path d="M0-15C8-4 12 2 12 8a12 12 0 0 1-24 0C-12 2-8-4 0-15Z" fill="#7CCBFF" stroke="#1E78C8" stroke-width="3"/><path d="M-5 7c0 4 2 6 5 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>').join("")+'<g class="bez" transform="translate(300 268)"><path d="M-44-18c14-14 30-6 44-12s34-4 42 10-2 38-18 40-26-4-40 0-34-2-38-14 2-16 10-24Z" fill="#fff" stroke="#26495A" stroke-width="4" stroke-linejoin="round"/><path d="M-26-8c12 4 20-4 34 0M-20 10c16-4 28 2 40-4" fill="none" stroke="#C5D6DF" stroke-width="4" stroke-linecap="round"/></g>');
      const b=s.querySelector(".bez"), E=[...s.querySelectorAll(".dam")], var1=L.map(()=>true); let ses=0; I.surukle((x,y,d)=>{ b.setAttribute("transform","translate("+x.toFixed(1)+" "+y.toFixed(1)+")"); if(I.bitti) return; ses+=d; if(ses>60){ ses=0; hisirti(.12,900,500,.05); } L.forEach((q,i)=>{ if(var1[i]&&Math.hypot(q[0]-x,q[1]-y)<38&&d>1.2){ var1[i]=false; E[i].style.display="none"; K_fx(I,"nokta",I.ekran(q[0],q[1]),4,["#7CCBFF","#fff"]); ton(520+i*34,0,.07,"sine",.07); U.titres("sec"); } }); const n=var1.filter(v=>!v).length; I.halka(n/L.length); if(n===L.length) I.tamam(); },[250,120]); } },
  { t:"Kaydır, paketi kapat", kur(I){
      const d=new Date(), iki=n=>(n<10?"0":"")+n, tarih=iki(d.getDate())+"."+iki(d.getMonth()+1)+"."+d.getFullYear();
      const s=I.svg(stTez+'<rect x="66" y="14" width="228" height="268" rx="12" fill="#EAF7FF" stroke="#26495A" stroke-width="5"/><rect x="82" y="66" width="196" height="150" rx="8" fill="#fff" stroke="#9FC4D8" stroke-width="3"/><g transform="translate(180 62) scale(.74)">'+'<g transform="translate(-92 0) rotate(-3 30 100)">'+ALET["Ayna"]+'</g><g transform="translate(-30 0)">'+ALET["Sond"]+'</g><g transform="translate(32 0) rotate(3 30 100)">'+ALET["Presel"]+'</g></g><rect x="82" y="66" width="196" height="150" rx="8" fill="rgba(190,232,255,.34)"/><path d="M98 80 128 200" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/><rect x="82" y="26" width="196" height="26" rx="6" fill="#C5D6DF"/><rect class="muhur" x="82" y="26" width="0" height="26" rx="6" fill="#2F9BFF"/><path d="M96 39h168" stroke="#fff" stroke-width="3" stroke-dasharray="3 8" stroke-linecap="round" opacity=".9"/><g class="tut" transform="translate(82 39)"><circle r="25" fill="#FFC531" stroke="#26495A" stroke-width="4"/><path d="M-9-8 0 0-9 8M2-8l9 8-9 8" fill="none" stroke="#5C3000" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="100" y="228" width="160" height="40" rx="8" fill="#fff" stroke="#9FC4D8" stroke-width="3" stroke-dasharray="7 6"/><text class="mo-stY tarih" x="180" y="254" text-anchor="middle" opacity="0">'+tarih+'</text><g class="damga" transform="translate(180 158)" style="display:none"><rect x="-58" y="-60" width="116" height="26" rx="8" fill="#26495A"/><path d="M-12-62c-4-24-14-30-14-46a26 26 0 0 1 52 0c0 16-10 22-14 46Z" fill="#E0503C" stroke="#26495A" stroke-width="4"/><path d="M-12-108a13 13 0 0 1 10-12" stroke="#FFB3A6" stroke-width="5" fill="none" stroke-linecap="round"/></g>');
      const m=s.querySelector(".muhur"), t=s.querySelector(".tut"), dm=s.querySelector(".damga"), y=s.querySelector(".tarih"); let v=0, ev=0; I.surukle(x=>{ if(I.bitti||ev) return; const k=kis((x-82)/196,0,1); if(k>v&&k-v<.42){ if(Math.floor(k*9)>Math.floor(v*9)){ hisirti(.05,2400,3000,.06); U.titres("sec"); } v=k; } m.setAttribute("width",(196*v).toFixed(1)); t.setAttribute("transform","translate("+(82+196*v).toFixed(1)+" 39)"); I.halka(v*.6); if(v>=.97){ ev=1; t.style.display="none"; dm.style.display=""; SES.tok(); I.yazi("Tarihi damgala"); I.sonra(120,()=>{ ev=2; }); } },[82,39]);
      I.bas(()=>{ if(ev!==2||I.bitti) return; ev=3; const son=()=>{ y.setAttribute("opacity","1"); SES.tok(); U.titres("orta"); K_fx(I,"duman",I.ekran(180,250),6,["#fff"]); dm.setAttribute("transform","translate(180 120)"); I.halka(1); I.tamam(); }; if(U.az()) return son(); let u=0; I.her(dt=>{ if(ev!==3) return; u+=dt; dm.setAttribute("transform","translate(180 "+(158+(u<.13?u/.13:1)*114).toFixed(1)+")"); if(u>=.16){ ev=4; son(); } }); }); } },
  { t:"Kadranı 134 dereceye çevir", kur(I){
      const s=I.svg(stTez+'<rect x="22" y="18" width="316" height="248" rx="26" fill="#F4F8FA" stroke="#26495A" stroke-width="5"/><path d="M22 214h316v26a26 26 0 0 1-26 26H48a26 26 0 0 1-26-26Z" fill="#C5D6DF"/><circle cx="116" cy="124" r="80" fill="url(#mo-celD)" stroke="#26495A" stroke-width="5"/><circle cx="116" cy="124" r="58" fill="#17323F" stroke="#26495A" stroke-width="4"/><g class="ic"><rect x="82" y="92" width="68" height="64" rx="5" fill="#EAF7FF" stroke="#9FC4D8" stroke-width="3"/><path d="M98 100v46M116 100v46M134 100v46" stroke="#8FA5B2" stroke-width="6" stroke-linecap="round"/></g><circle class="kor" cx="116" cy="124" r="56" fill="#FF8A2B" opacity="0"/><path d="M76 92c10-16 26-24 44-24" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".45"/><rect x="214" y="36" width="108" height="46" rx="10" fill="#0E2430" stroke="#26495A" stroke-width="4"/><text class="mo-stS" x="268" y="69" text-anchor="middle">20 °C</text><path d="M'+[0,1].map(i=>{ const a=(135+(i?270:0))*RAD; return (268+56*Math.cos(a)).toFixed(1)+" "+(152+56*Math.sin(a)).toFixed(1); }).join("A56 56 0 1 1 ")+'" fill="none" stroke="#D3DEE4" stroke-width="13" stroke-linecap="round"/><path class="hed" d="" fill="none" stroke="#2FBF71" stroke-width="15"/><g class="kadran" transform="translate(268 152)"><circle r="42" fill="#0E4A5E" stroke="#26495A" stroke-width="4"/><circle r="33" fill="#13637D"/><path d="M0-14V-33" stroke="#FFC531" stroke-width="8" stroke-linecap="round"/></g>');
      const A0=-135, DEG=v=>A0+(v-20)/130*270, h0=s.querySelector(".hed"), yz=s.querySelector(".mo-stS"), kd=s.querySelector(".kadran"), kor=s.querySelector(".kor"), n=(v,r)=>{ const a=(DEG(v)-90)*RAD; return (268+r*Math.cos(a)).toFixed(1)+" "+(152+r*Math.sin(a)).toFixed(1); }; h0.setAttribute("d","M"+n(130,56)+"A56 56 0 0 1 "+n(138,56)); let v=20, bek=0, son=null, tik=20;
      const koy=()=>{ kd.setAttribute("transform","translate(268 152) rotate("+DEG(v).toFixed(1)+")"); yz.textContent=Math.round(v)+" °C"; kor.setAttribute("opacity",(kis((v-60)/90,0,1)*.7).toFixed(2)); yz.setAttribute("fill",v>=132&&v<=136?"#7DF5B0":v>138?"#FF8A95":"#8DF1FF"); }; koy();
      I.surukle((x,y,d,ilk)=>{ if(I.bitti) return; const a=Math.atan2(y-152,x-268)/RAD; if(ilk||son==null){ son=a; return; } let f=a-son; son=a; f=((f+540)%360)-180; if(Math.abs(f)>70) return; let q=f/270*130; if(v>128&&v<140) q*=.55; v=kis(v+q,20,150); if(Math.abs(v-tik)>=6){ tik=v; ton(240+v*3,0,.03,"square",.03); U.titres("sec"); } koy(); },null); I.kalk(()=>{ son=null; });
      I.her(dt=>{ if(I.bitti) return; if(v>127&&v<142){ const y=v; v+=(134-v)*Math.min(1,dt*3.4); if(Math.abs(y-v)>.02) koy(); } const ic=v>=132&&v<=136; bek=ic?bek+dt:0; I.halka(ic?.6+bek/.45*.4:kis((v-20)/114,0,1)*.6); if(bek>.45){ v=134; koy(); for(let i=0;i<3;i++) K_fx(I,"duman",I.ekran(70+i*46,20),5,["#fff","#EAF7FF"]); hisirti(.42,600,2400,.12); I.tamam(); } }); } },
  { t:"Paketi kuru dolaba sürükle", kur(I){
      const s=I.svg('<rect x="150" y="10" width="196" height="256" rx="14" fill="#8FD9C0" stroke="#26495A" stroke-width="5"/><rect x="164" y="24" width="168" height="228" rx="6" fill="#0F6F6B"/><path d="M164 98h168M164 176h168" stroke="#DDF5EC" stroke-width="8"/><g transform="translate(176 46)"><rect width="36" height="46" rx="4" fill="#EAF7FF" stroke="#26495A" stroke-width="3"/><path d="M0 9h36" stroke="#8A5A33" stroke-width="6"/></g><g transform="translate(220 46)"><rect width="36" height="46" rx="4" fill="#EAF7FF" stroke="#26495A" stroke-width="3"/><path d="M0 9h36" stroke="#8A5A33" stroke-width="6"/></g><g transform="translate(286 200)"><rect width="36" height="46" rx="4" fill="#EAF7FF" stroke="#26495A" stroke-width="3"/><path d="M0 9h36" stroke="#8A5A33" stroke-width="6"/></g><rect class="yuva" x="196" y="110" width="104" height="58" rx="8" fill="rgba(255,255,255,.16)" stroke="#FFE07A" stroke-width="5" stroke-dasharray="11 9" stroke-linecap="round"/><path d="M0 262h360v68H0Z" fill="#DFF3EA"/><path d="M0 262h360v9H0Z" fill="#fff"/><g class="pak" transform="translate(76 170)"><rect x="-54" y="-74" width="108" height="148" rx="9" fill="#EAF7FF" stroke="#26495A" stroke-width="5"/><rect x="-54" y="-62" width="108" height="19" fill="#8A5A33"/><path d="M-44-52h88" stroke="#C99766" stroke-width="4" stroke-dasharray="9 6"/><rect x="-42" y="-34" width="84" height="80" rx="6" fill="#fff" stroke="#9FC4D8" stroke-width="3"/><path d="M-20-24v60M0-24v60M20-24v60" stroke="#8FA5B2" stroke-width="8" stroke-linecap="round"/><path d="M-34 60h68" stroke="#26495A" stroke-width="5" stroke-linecap="round"/></g>');
      const p=s.querySelector(".pak"), y=s.querySelector(".yuva"); let x0=76, y0=170, tut=null; const koy=(k)=>p.setAttribute("transform","translate("+x0.toFixed(1)+" "+y0.toFixed(1)+") scale("+(k||1)+")");
      I.surukle((x,yy,d,ilk)=>{ if(I.bitti) return; if(ilk){ if(Math.hypot(x-x0,yy-y0)>100){ tut=null; return; } tut=[x-x0,yy-y0]; SES.tut(); } if(!tut) return; x0=x-tut[0]; y0=yy-tut[1]; const u=Math.hypot(x0-248,y0-138); koy(ara(.62,1.05,kis(u/150,0,1))); y.setAttribute("stroke",u<70?"#7DF5B0":"#FFE07A"); I.halka(kis(1-u/180,0,1)); },null);
      I.kalk(()=>{ if(!tut||I.bitti) return; tut=null; if(Math.hypot(x0-248,y0-138)<82){ x0=248; y0=140; p.setAttribute("transform","translate(248 140) scale(.56) rotate(90)"); y.style.display="none"; SES.tok(); U.titres("orta"); I.halka(1); I.tamam(); } else { x0=76; y0=170; koy(1); } }); } }
];
function K_fx(I,ad,p,n,renk){ I.K.fx.at(ad,p[0],p[1],{n,renk:renk||["#CDEBFF","#fff"],guc:.7,boy:ad==="duman"?16:9}); }
OYUN.steril={ k:"steril", ad:"Sterilizasyon", kisa:"Sterilizasyon", renk:"tea", ik:"buhar", max:6, cumle:"Sıradaki işlemi seç, sonra elinle yap.",
  kur(K){
    const L=A.MINI_STER.map(x=>x[0]), N=L.length; let i=-1, puan=0, bit=false, I=null, dinle=[];
    const yol=h("div",{class:"mo-stN","aria-hidden":"true"},L.map((t,j)=>h("i",null,mik(ST_IK[j],24)))), sah=h("div",{class:"mo-st"}), alt=h("div",{class:"mo-stA"}), kap=h("div",{class:"mo-kap mo-stK"},yol,sah,alt); K.alan.append(kap);
    const boy=()=>{ kap.style.top=(gorevAlt(K)+10)+"px"; const W=K.yatay?kap.clientWidth*.44:kap.clientWidth-20, H=K.yatay?kap.clientHeight-14:kap.clientHeight-yol.offsetHeight-Math.max(196,Math.min(alt.offsetHeight,260))-24, o=Math.min(W/360,H/330); sah.style.width=360*o+"px"; sah.style.height=330*o+"px"; }; K.boyutla=boy;
    const tezgah=()=>{ sah.replaceChildren(cizim("0 0 360 330",stTez+'<path d="M36 206h288l-18 62a14 14 0 0 1-13 9H67a14 14 0 0 1-13-9Z" fill="url(#mo-celD)" stroke="#26495A" stroke-width="5" stroke-linejoin="round"/><path d="M54 220h252" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/><g transform="translate(180 128) rotate(90) translate(0 -96)">'+'</g><g transform="translate(180 34) scale(.92)">'+stAletler(0,0,1).replace('translate(0 0) scale(1)','translate(0 0)')+stKir+'</g><path d="M30 196h300v16H30Z" fill="url(#mo-cel)" stroke="#26495A" stroke-width="4"/>',{sinif:"mo-stS0"})); };
    function secenek(){
      if(bit) return; i++; if(i>=N){ son(); return; } [...yol.children].forEach((e,j)=>{ e.className=j<i?e.className:j===i?"sira":""; }); const kalan=[], eski=[]; for(let j=0;j<N;j++) if(j>i) kalan.push(j); else if(j<i) eski.push(j); const Y=karistir(kalan).concat(karistir(eski)).slice(0,2);
      K.gorev(h("span",{class:"mo-stI"},mik("saat",30)), h("p",null,i?"Sırada ne var?":"Kirli aletler geldi",h("small",null,i?(i+1)+". işlemi seç":"İlk işlem hangisi?"))); boy();
      secim(K,alt,karistir([i].concat(Y)).map(j=>({t:L[j],ok:j===i,r:mik(ST_IK[j],30)})),"uc dar",ok=>{ if(ok){ puan++; K.puan(puan,N); } [...yol.children][i].className="sira"; istasyon(ok); }); boy();
    }
    function istasyon(ok){
      if(bit) return; const O=ISTASYON[i], halka=cizim("0 0 72 72",'<circle cx="36" cy="36" r="29" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="9"/><circle class="h" cx="36" cy="36" r="29" fill="none" stroke="#FFC531" stroke-width="9" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 36 36)"/>',{b:72,g:72}), hh=halka.querySelector(".h"), yz=h("b",null,O.t), kare=[]; let svg=null;
      K.gorev(h("span",{class:"mo-stI"},mik(ST_IK[i],30)), h("p",null,L[i])); alt.replaceChildren(h("div",{class:"mo-stT"},h("span",{class:"mo-stH"},halka,h("i",null,mik("parmak",30))),yz));
      const dl=(ad,f)=>{ K.alan.addEventListener(ad,f); dinle.push(()=>K.alan.removeEventListener(ad,f)); }; let basilan=null, sx=0, sy=0;
      I={ K, bitti:false, svg(ic){ svg=cizim("0 0 360 330",ic,{sinif:"mo-stS0"}); sah.replaceChildren(svg); if(!U.az()&&svg.animate) svg.animate([{transform:"translateX(90px)",opacity:0},{transform:"none",opacity:1}],{duration:260,easing:"cubic-bezier(.2,.9,.3,1)"}); return svg; },
        ekran(x,y){ const r=svg.getBoundingClientRect(); return [r.left+x/360*r.width,r.top+y/330*r.height]; }, yer(e){ const r=svg.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*360,(e.clientY-r.top)/r.height*330]; },
        her(f){ kare.push(f); }, kare, halka(v){ hh.setAttribute("stroke-dasharray",(kis(v,0,1)*100).toFixed(1)+" 100"); }, yazi(t){ yz.textContent=t; }, sonra(ms,f){ K.sonra(ms,f); },
        bas(f){ dl("pointerdown",e=>{ if(K.durdu||e.target.closest("button")) return; f(I.yer(e)); }); }, kalk(f){ dl("pointerup",f); dl("pointercancel",f); },
        surukle(f,bas0){ dl("pointerdown",e=>{ if(K.durdu||e.target.closest("button")||basilan!=null) return; basilan=e.pointerId; try{ K.alan.setPointerCapture(e.pointerId); }catch(x){} const q=I.yer(e); sx=q[0]; sy=q[1]; f(q[0],q[1],0,true); }); dl("pointermove",e=>{ if(e.pointerId!==basilan||K.durdu) return; const q=I.yer(e), d=Math.hypot(q[0]-sx,q[1]-sy), n=Math.max(1,Math.ceil(d/18)); for(let j=1;j<=n;j++) f(sx+(q[0]-sx)*j/n,sy+(q[1]-sy)*j/n,d/n,false); sx=q[0]; sy=q[1]; }); const b=e=>{ if(e.pointerId===basilan) basilan=null; }; dl("pointerup",b); dl("pointercancel",b); },
        tamam(){ if(I.bitti||bit) return; I.bitti=true; I.halka(1); [...yol.children][i].className=ok?"tam":"yok"; const r=sah.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height*.42; SES.dogru(ok?3:0); U.titres("dogru"); K.fx.at("yildiz",x,y,{n:ok?14:6}); K.ekSure(1); K.sonra(620,()=>{ dinle.splice(0).forEach(g=>g()); I=null; secenek(); }); } };
      O.kur(I); K.boyutla(); K.kok.querySelector(".mo-stT")&&K.sonra(30,boy);
      /* klavye ve yardımcı teknoloji: Boşluk hareketi kendi kendine tamamlar */
      const tus=e=>{ if(e.key!==" "||e.target.closest&&e.target.closest("button")) return; e.preventDefault(); I&&!I.bitti&&I.tamam(); }; K.kok.addEventListener("keydown",tus); dinle.push(()=>K.kok.removeEventListener("keydown",tus));
    }
    K.her(dt=>{ if(I&&!K.durdu) for(let j=0;j<I.kare.length;j++) I.kare[j](dt); }); K.temiz(()=>dinle.splice(0).forEach(g=>g()));
    function son(){ if(bit) return; bit=true; dinle.splice(0).forEach(g=>g()); I=null; K.bitir(puan, puan===N? "Alet yeniden kullanıma hazır." : "Doğru sıra: bekletme, fırçalama, kurutma, paketleme, otoklav, dolap."); }
    K.puan(0,N); K.saat(1,60); tezgah(); secenek(); K.sonra(90,boy);
    K.sonra(140,()=>{ const b=dogruSik(alt); if(b&&!K.basladi){ const r=b.getBoundingClientRect(); K.ogret({t:"Sıradaki işlemi seç",yol:[[r.left+r.width*.8,r.top+r.height*.5]],tur:"bas"}); } });
    OYUN.steril.basla=()=>K.sure(60,()=>{ if(bit) return; K.yazi(K.W/2,K.H*.45,"Süre doldu","bilgi"); if(I) I.bitti=true; K.sonra(600,son); });
  }, boyut(K){ K.boyutla&&K.boyutla(); }
};

/* ------------------------------------------------------------------ */
/* UYGULAMA SAYFASI: oyun kartları, en iyi yıldızlar, günün uygulaması   */
/* ------------------------------------------------------------------ */
const OYUN_RES={
  hands:()=>'<g transform="translate(66 -6) rotate(22) scale(.46)">'+ALET["Ayna"]+'</g><g transform="translate(0 6)">'+KAP_RES.el+'</g>',
  waste:()=>'<g transform="translate(58 -8) rotate(28) scale(.25)">'+ALET["Enjektör"]+'</g><path d="M20 44h58l-6 42a9 9 0 0 1-9 8H35a9 9 0 0 1-9-8Z" fill="#F2495C"'+KY+'/><path d="M16 38 74 30l3 10-60 8Z" fill="#FF7A88"'+KY+'/><path d="M32 54l3 30M66 54l-3 30" stroke="#B01E33" stroke-width="4" stroke-linecap="round" opacity=".55"/><g fill="none" stroke="#fff" stroke-width="4.600"><circle cx="49" cy="63" r="6"/><circle cx="43.500" cy="73" r="6"/><circle cx="54.500" cy="73" r="6"/></g>',
  tray:()=>'<g transform="translate(14 2) rotate(-12 30 100) scale(.34)">'+ALET["Ayna"]+'</g><g transform="translate(40 0) scale(.34)">'+ALET["Sond"]+'</g><g transform="translate(66 4) rotate(12 30 100) scale(.34)">'+ALET["Presel"]+'</g><path d="M4 54h92l-10 27a9 9 0 0 1-8 6H22a9 9 0 0 1-8-6Z" fill="url(#mo-celD)"'+KY+'/><path d="M14 62h72" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>',
  fdi:()=>{ let s='<path d="M20 86V50a30 32 0 0 1 60 0v36" fill="none" stroke="#26495A" stroke-width="31" stroke-linecap="round"/><path d="M20 86V50a30 32 0 0 1 60 0v36" fill="none" stroke="#FF9FA8" stroke-width="25" stroke-linecap="round"/>'; const N=[[-1,84],[-1,67],[-1,50],[-.62,0],[-.21,0],[.21,0],[.62,0],[1,50],[1,67],[1,84]]; N.forEach(q=>{ let x,y,a; if(Math.abs(q[0])===1){ x=50+q[0]*30; y=q[1]; a=q[0]*90; } else { const t=q[0]*Math.PI/2; x=50+30*Math.sin(t); y=50-32*Math.cos(t); a=q[0]*82; } s+='<rect x="-7" y="-8" width="14" height="16" rx="5" transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+a.toFixed(0)+')" fill="#FFFDF6" stroke="#8B6B34" stroke-width="2"/>'; }); return s; },
  xray:()=>'<g transform="rotate(8 50 50)"><rect x="20" y="5" width="60" height="90" rx="9" fill="#F4F8FA"'+KY+'/><rect x="27" y="12" width="46" height="76" rx="5" fill="#17252F"/><g transform="translate(50 82) scale(.44)"><path d="'+RX_DIS.m[0]+'" fill="#C9D6DE"/><path d="'+RX_DIS.m[2]+'" fill="#fff"/><path d="'+RX_DIS.m[1]+'" fill="none" stroke="#39464F" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g></g>',
  mix:()=>KAP_RES.bol,
  steril:()=>'<path d="M34 16c-4-5 4-7 0-12M50 16c-4-5 4-7 0-12M66 16c-4-5 4-7 0-12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/><rect x="6" y="22" width="88" height="68" rx="13" fill="#F4F8FA"'+KY+'/><circle cx="38" cy="56" r="23" fill="url(#mo-celD)"'+KY+'/><circle cx="38" cy="56" r="14" fill="#17323F" stroke="#26495A" stroke-width="2"/><path d="M29 52c2-5 7-7 11-6" stroke="#8DF1FF" stroke-width="3.500" fill="none" stroke-linecap="round"/><rect x="68" y="32" width="19" height="12" rx="3" fill="#0E2430"/><path d="M72 38h11" stroke="#7DF5B0" stroke-width="3" stroke-linecap="round"/><circle cx="77" cy="63" r="9" fill="#FF8A2B"'+KY+'/>'
};
const oyunResmi=(k,b)=>cizim("-4 -4 108 108",dene(()=>OYUN_RES[k](),KAP_RES.bol),{b:b||96,g:b||96});
const yildizlar=(n,b)=>h("span",{class:"mo-yl",role:"img","aria-label":n+" yıldız"},[0,1,2].map(i=>cizim("0 0 24 24",'<path d="M12 2.600 14.900 8.700l6.600.9-4.800 4.600 1.200 6.600L12 17.600l-5.900 3.200 1.200-6.600L2.500 9.600l6.600-.9Z" fill="'+(i<n?"#FFC531":"rgba(9,38,52,.28)")+'" stroke="'+(i<n?"#B97A00":"rgba(255,255,255,.55)")+'" stroke-width="1.700" stroke-linejoin="round"/>',{b:b||20})));
const bilgi=k=>{ const O=OYUN[k], p=enIyi(k); return { k, ad:O.ad, kisa:O.kisa, cumle:O.cumle, renk:O.renk, ik:O.ik, enIyi:p, yildiz:yildizSay(p), bugun:bugunOynandi(k), resim:b=>oyunResmi(k,b), ac:()=>ac(k) }; };
function ac(k){ const g=A.MINI_GAMES.find(x=>x.k===k); return g? g.fn() : null; }
function gununu(){ const L=SIRA.filter(k=>OYUN[k]), t=String(dene(()=>A.localDayKey(),"")); let s=7; for(let i=0;i<t.length;i++) s=(s*33+t.charCodeAt(i))>>>0; return bilgi(L[s%L.length]); }
const liste=()=>SIRA.filter(k=>OYUN[k]).map(bilgi);
function oyunKarti(b){ return h("button",{type:"button",class:"mo-uk mo-r-"+b.renk,"data-k":b.k,"aria-label":b.ad+". "+(b.enIyi?"En iyi yüzde "+b.enIyi+". ":"Henüz oynanmadı. ")+(b.bugun?"Bugün oynandı.":"Bugün tam ödül."),onclick:()=>b.ac()}, h("span",{class:"r"},b.resim(96)), h("b",null,b.kisa), yildizlar(b.yildiz,21), b.bugun?h("i",{class:"bg ok"},mik("tik",16)):h("i",{class:"bg"},mik("hediye",18))); }
function gununKarti(b){ return h("button",{type:"button",class:"mo-gk mo-r-"+b.renk,"data-k":b.k,"aria-label":"Günün uygulaması: "+b.ad+". "+b.cumle,onclick:()=>b.ac()}, h("span",{class:"yz"}, h("small",null,"Günün uygulaması"), h("b",null,b.ad), h("span",{class:"cm"},b.cumle), h("span",{class:"al"}, h("span",{class:"tb sari k"},h("span",null,"Oyna")), b.yildiz?yildizlar(b.yildiz,20):h("span",{class:"yn"},b.bugun?"Bugün oynandı":"Tam ödül"))), h("span",{class:"r"},b.resim(138))); }
/* bolum({gun:false, serit:true}): Öğren sayfasına ya da kliniğe konacak bölüm */
function bolum(o){ o=o||{}; const g=gununu(), s=h("section",{class:"mo-bolum mini-sec"+(o.sinif?" "+o.sinif:"")}); s.append(h("div",{class:"mo-bb"},h("h3",null,o.baslik||"Uygulama"), o.serit?h("button",{type:"button",class:"mo-tumu",onclick:()=>uygulamaSayfasi()},"Tümü"):null)); if(o.gun!==false) s.append(gununKarti(g)); s.append(h("div",{class:o.serit?"mo-serit":"mo-izgara"},liste().filter(b=>o.gun===false||b.k!==g.k).map(oyunKarti))); return s; }
let UYG=null;
function uygulamaSayfasi(){ if(UYG&&UYG.acik) return UYG; const ic=()=>[gununKarti(gununu()), h("div",{class:"mo-izgara"},liste().map(oyunKarti))]; UYG=U.sayfa({baslik:"Uygulama",im:cizgi(IK.tepsi,26),renk:"tea",sinif:"mo-liste",ic,kapaninca:()=>{ UYG=null; }}); return UYG; }
function listeTazele(){ if(UYG&&UYG.acik) dene(()=>UYG.doldur(gununKarti(gununu()),h("div",{class:"mo-izgara"},liste().map(oyunKarti)))); document.querySelectorAll(".mo-bolum").forEach(e=>dene(()=>{ const n=bolum({serit:!!e.querySelector(".mo-serit"),gun:!!e.querySelector(".mo-gk"),baslik:(e.querySelector("h3")||{}).textContent,sinif:e.classList.contains("panel")?"panel":""}); const k=e.querySelector(".mo-serit"), x=k?k.scrollLeft:0; e.replaceWith(n); const y=n.querySelector(".mo-serit"); if(y) y.scrollLeft=x; })); }
document.addEventListener("uygulama:tazele",()=>listeTazele());
U.uygulama={ gunun:gununu, liste, ac, bolum, sayfa:uygulamaSayfasi };

/* ------------------------------------------------------------------ */
/* KÜÇÜK SORU: on üç pencerenin tek bileşeni                            */
/* ------------------------------------------------------------------ */
/* kucukSoru(o) → {el, kapat(neden), acik}
   ad     ekran okuyucu adı · renk tea|mavi|mor|mercan|sari|yesil|gece · fon klinik|liman|gece|okul|lab|steril
   yer    küçük üst satır · isim · durum tek cümle · hak "3/6" · portre(ruh,boy)→öğe · ruh ilk ifade
   balon  konuşma metni, balonKim "Annesi anlatıyor", sozler [[doğruda],[yanlışta]] cevaptan sonra söyledikleri
   n, soru(i)→hazirla(q) · adlar aşama adları · sure saniye (tek soruda) · tekrar: yanlışta yeniden seçilir (ipucu metni)
   cevap({i,ok,q,sec,kalan})→{baslik,metin,odul:[öğe],ek,dugme}   kayıt ve ödül burada, soru başına bir kez yazılır
   son({ok,n,log})→{iyi,yildiz,baslik,metin,odul,dugme,tikla}     çok soruluda sonuç sayfası
   cikis  {baslik,metin,evet}: cevap verilmeden kapatılırken sorulur
   kapandi({neden,cevap,ok,dogru,bitti,kalan})                    nasıl kapanırsa kapansın tam bir kez */
const emojisiz=t=>String(t==null?"":t).replace(/[\u{1F1E6}-\u{1F1FF}]+|\p{Extended_Pictographic}[\uFE0F\u200D\u{1F3FB}-\u{1F3FF}\p{Extended_Pictographic}]*/gu,"").replace(/\s+/g," ").trim();
const hazirla=(q,enCok)=>{ let L=q.o.map((t,j)=>({t:String(t),ok:j===0})); if(enCok&&L.length>enCok) L=[L[0]].concat(karistir(L.slice(1)).slice(0,enCok-1)); L=karistir(L); return {q:q.q,s:L.map(x=>x.t),d:L.findIndex(x=>x.ok),img:q.img||null,e:q.e||"",asil:q}; };
const odulHap=(ikon,t,s)=>h("span",{class:"ks-hap"+(s?" "+s:"")},U.ikR(ikon,24),h("b",null,t));
const haplar=R=>[R.coins>0?odulHap("jeton","+"+A.fmt(R.coins)):null, R.xp>0?odulHap("xp","+"+R.xp+" XP"):null, R.rep>0?odulHap("kalp","İtibar +"+R.rep):R.rep<0?odulHap("kalp","İtibar "+R.rep,"eksi"):null, R.lg>0?odulHap("kupa","Lig +"+R.lg):null].filter(Boolean);
/* başlık resimleri: beyaz, yarı saydam siluetler (400×190) */
const KS_FON={
  klinik:'<g fill="#fff"><rect x="296" y="14" width="96" height="40" rx="8" opacity=".15"/><path d="M344 14v40" stroke="#fff" stroke-width="3" opacity=".2"/><path d="M214-6v26c0 9 6 14 15 14h12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".22"/><ellipse cx="262" cy="36" rx="25" ry="10" opacity=".3"/><path d="M241 42 214 190h100L283 42Z" opacity=".08"/><path d="M318 190v-46a9 9 0 0 1 9-9h80v55Z" opacity=".14"/><rect x="336" y="110" width="17" height="25" rx="5" opacity=".24"/><rect x="360" y="118" width="13" height="17" rx="4" opacity=".2"/><path d="M380 135c-3-13 2-24 9-30 5 9 6 20 0 30Z" opacity=".24"/></g>',
  liman:'<g fill="#fff"><circle cx="322" cy="44" r="25" opacity=".26"/><path d="M-10 132c26-12 40 12 66 0s40 12 66 0 40 12 66 0 40 12 66 0 40 12 66 0 40 12 66 0 40 12 66 0v80H-10Z" opacity=".13"/><path d="M-10 156c26-12 40 12 66 0s40 12 66 0 40 12 66 0 40 12 66 0 40 12 66 0 40 12 66 0 40 12 66 0v60H-10Z" opacity=".15"/><path d="M288 118h84l-11 20h-62Z" opacity=".3"/><path d="M302 118V98h40l8 20ZM314 98V84h13v14Z" opacity=".26"/><path d="M220 40q9-9 16 0q8-9 17 0M250 62q6-6 11 0q6-6 12 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".32"/></g>',
  gece:'<g fill="#fff"><circle cx="350" cy="40" r="22" opacity=".24"/><circle cx="341" cy="34" r="19" fill="#12284A"/><g opacity=".6"><circle cx="190" cy="24" r="2"/><circle cx="236" cy="48" r="2.600"/><circle cx="284" cy="18" r="2"/><circle cx="306" cy="78" r="1.800"/><circle cx="384" cy="92" r="2"/></g><path d="M300 92 270 140h22l-10 40 42-54h-24l16-34Z" fill="#FFC531" opacity=".8"/></g>',
  okul:'<g fill="#fff"><rect x="212" y="12" width="176" height="104" rx="12" opacity=".13"/><rect x="222" y="22" width="156" height="84" rx="7" opacity=".10"/><path d="M300 45c-6-6-19-4-18 9 1 9 5 11 6 20 1 8 2 15 7 15 5 0 3-14 9-14s4 14 9 14 6-7 7-15c1-9 5-11 6-20 1-13-12-15-18-9-3 3-5 3-8 0Z" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" opacity=".34"/><path d="M236 42h24M236 56h16M342 74h22M342 88h14" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".26"/><path d="M262 190l8-74M346 190l-8-74" stroke="#fff" stroke-width="7" opacity=".12"/></g>',
  lab:'<g fill="#fff"><path d="M206 84h200v8H206ZM206 160h200v30H206Z" opacity=".15"/><path d="M238 40h16v16l14 24a4 4 0 0 1-4 4h-36a4 4 0 0 1-4-4l14-24Z" opacity=".26"/><rect x="286" y="50" width="16" height="34" rx="6" opacity=".22"/><rect x="310" y="44" width="16" height="40" rx="6" opacity=".28"/><rect x="334" y="56" width="16" height="28" rx="6" opacity=".2"/><circle cx="376" cy="68" r="16" opacity=".2"/></g>',
  steril:'<g fill="#fff"><rect x="262" y="42" width="120" height="102" rx="16" opacity=".17"/><circle cx="312" cy="94" r="33" opacity=".2"/><circle cx="312" cy="94" r="20" opacity=".16"/><rect x="354" y="60" width="18" height="12" rx="3" opacity=".32"/><path d="M288 30c-7-8 7-11 0-20M312 30c-7-8 7-11 0-20M336 30c-7-8 7-11 0-20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".28"/><path d="M196 160h210v30H196Z" opacity=".14"/></g>'
};
/* seçenek yazılarının uzunluğuna göre boy: uzun şıklar küçük telefonda da sığsın */
const boySinifi=q=>{ const m=Math.max.apply(null,q.s.map(x=>x.length)), t=q.s.reduce((a,x)=>a+x.length,0); return m>92||t>300?" cok":m>52||t>170?" uzun":""; };
let KS=null;
function kucukSoru(o){
  if(KS) KS.kapat("yeni");
  const n=Math.max(1,o.n||1), LOG=[], FX=parcaciklar(), IP=[]; let acik=true, i=-1, q=null, bekler=false, sonOk=false, dogruN=0, bitti=false, geriSil=null, C=null, GB=null, kal=o.kalan||o.sure||0, sayac=0, tikSn=-1, raf=0, ruh="", dy=0;
  const portreK=h("div",{class:"ks-portre","aria-hidden":"true"}), saatY=h("b",null,o.sure?String(Math.ceil(kal)):""), saat=o.sure?U.halka({boy:56,kalin:7,oran:kal/o.sure,renk:"#fff",zemin:"rgba(255,255,255,.32)",dolgu:"rgba(9,38,52,.5)",ic:saatY}):null; if(saat) saat.classList.add("ks-saat");
  const balonP=h("p",null,o.balon||""), balonS=o.balonKim?h("small",null,o.balonKim):null, balon=o.balon?h("div",{class:"ks-balon"},balonS,balonP):null;
  const soyle=t=>{ if(!balon||!t) return; if(balonS) balonS.remove(); balonP.textContent=t; if(!U.az()&&balon.animate) balon.animate([{transform:"scale(.82)",opacity:.3},{transform:"scale(1.05)",opacity:1,offset:.6},{transform:"scale(1)"}],{duration:300,easing:"ease-out"}); };
  const bas=h("header",{class:"ks-bas alt-bas"+(balon?" sozlu":"")}, h("span",{class:"ks-fon","aria-hidden":"true"},cizim("0 0 400 190",KS_FON[o.fon||"klinik"],{sigdir:"xMaxYMid slice"})), portreK,
    h("div",{class:"ks-yazi"}, h("div",{class:"ks-ust"}, h("div",{class:"ks-ad"}, o.yer?h("span",{class:"ks-yer"},o.yerIm||null,o.yer):null, h("h2",null,o.isim), o.durum?h("p",null,o.durum):null), saat||(o.hak?h("span",{class:"ks-hak","aria-label":"Bugün "+o.hak},h("small",null,"Bugün"),h("b",null,o.hak)):null)), balon));
  const adim=h("div",{class:"ks-adim"+(o.adlar?" adli":""),hidden:n<2}), ic=h("div",{class:"alt-ic ks-ic"}), son=h("div",{class:"ks-son","aria-live":"polite",hidden:true}), govde=h("div",{class:"ks-govde"},adim,ic,son);
  const kart=h("div",{class:"alt-kart ks-kart",tabindex:"-1"},bas,govde), x=U.yd("kapat","Kapat",()=>cik("x"),{b:22,koyu:true,sinif:"ks-x"});
  const kok=h("div",{class:"modal "+(o.vaka?"case-modal":"mini-modal")+" alt-kat ks ks-"+(o.renk||"tea")+(o.sinif?" "+o.sinif:""),role:"dialog","aria-modal":"true","aria-label":o.ad||o.isim}, h("div",{class:"alt-fon",onclick:()=>{ if(bekler){ esne(); return; } cik("dis"); }}), h("div",{class:"ks-kutu"},x,kart), FX.el);
  const at=kok.remove.bind(kok);
  /* --- parçacık döngüsü yalnız parçacık varken çalışır --- */
  const don=()=>{ if(raf) return; let s=performance.now(); const f=t=>{ const dt=Math.min(.05,Math.max(0,(t-s)/1000)); s=t; FX.kare(dt); if(acik&&FX.canli) raf=requestAnimationFrame(f); else { raf=0; FX.kare(0); } }; raf=requestAnimationFrame(f); };
  const pat=(tur,px,py,p)=>{ FX.at(tur,px,py,p); don(); };
  const esne=()=>{ if(!U.az()&&kart.animate) kart.animate([{transform:"translateY(0)"},{transform:"translateY(-9px)"},{transform:"translateY(0)"}],{duration:190,easing:"ease-out"}); };
  function yuzKoy(r,ani){ if(!o.portre||r===ruh) return; ruh=r; const e=dene(()=>o.portre(r,balon?124:112),null); if(!e) return; portreK.replaceChildren(e); if(ani&&!U.az()&&e.animate) e.animate(r==="mutlu"?[{transform:"translateY(0) scale(1)"},{transform:"translateY(-20px) scale(.96,1.07)",offset:.3},{transform:"translateY(0) scale(1.07,.95)",offset:.62},{transform:"translateY(-7px) scale(1)",offset:.8},{transform:"translateY(0)"}]:[{transform:"rotate(0)"},{transform:"rotate(-5deg)"},{transform:"rotate(4deg)"},{transform:"rotate(0)"}],{duration:r==="mutlu"?640:360,easing:"ease-out"}); }
  function adimCiz(){ if(n<2) return; adim.replaceChildren(...Array.from({length:n},(_,k)=>h("i",{class:LOG[k]?(LOG[k].ok?"ok":"no"):k===i?"su":"","data-ad":o.adlar?o.adlar[k]:null},o.adlar?h("span",null,o.adlar[k]):null))); adim.setAttribute("role","img"); adim.setAttribute("aria-label",(i+1)+". soru, toplam "+n); }
  /* --- süre --- */
  function saatBasla(){ if(!o.sure||sayac) return; let t=performance.now(); sayac=setInterval(()=>{ const s=performance.now(), dt=Math.min(.6,(s-t)/1000); t=s; if(!acik) return; if(!kok.isConnected){ kapat("dis"); return; } if(!bekler||document.hidden||document.querySelector(".kutu-kat")) return;
      kal=Math.max(0,kal-dt); saat.oran(kal/o.sure); const c=Math.ceil(kal); if(c!==tikSn){ tikSn=c; saatY.textContent=c; if(c<=5&&c>0){ SES.tik(c<=2); U.titres("sec"); } } saat.classList.toggle("az",kal<=5); if(kal<=0) sec(-1,false); },100); }
  const saatDur=()=>{ clearInterval(sayac); sayac=0; if(saat) saat.classList.remove("az"); };
  /* --- fotoğraf --- */
  function foto1(src){ const im=h("img",{src,alt:o.fotoAd||"Soru görseli",draggable:"false"}), k=h("button",{type:"button",class:"ks-foto"+(o.fotoAcik?" acik":""),"aria-label":"Görseli büyüt",onclick:()=>buyut(src)},im,h("span",{class:"ks-buy","aria-hidden":"true"},U.ik("ara",20))); im.onload=()=>k.classList.add("hazir"); im.onerror=()=>k.remove(); return k; }
  function buyut(src){ let sil=null; const b=h("button",{type:"button",class:"ks-tam"+(o.fotoAcik?" acik":""),"aria-label":"Görseli küçült",onclick:()=>kaldir()},h("img",{src,alt:o.fotoAd||"Soru görseli"})), kaldir=()=>{ if(sil){ sil(); sil=null; } b.remove(); }; IP.push(kaldir); kok.append(b); sil=U.geri(kaldir); }
  /* --- soru --- */
  function sor(){
    i++; if(i>=n){ sonuc(); return; } q=o.soru(i); GB=null; kart.classList.remove("cevapli"); if(i){ kart.classList.add("ileri"); yuzKoy(o.araRuh||"notr"); } son.hidden=true; son.replaceChildren(); adimCiz();
    C=U.cevaplar({s:q.s,d:q.d,sec:(k,ok)=>sec(k,ok)}); C.el.className+=boySinifi(q); const u=q.q.length;
    ic.replaceChildren(...[q.ust?h("div",{class:"ks-not"},U.ikR("ampul",20),h("span",null,q.ust)):null, q.img?foto1(q.img):null, h("h3",{class:"ks-soru"+(u>150?" uzun":u>84?" orta":"")},q.q), C.el, o.tekrar?h("p",{class:"ks-ipucu","aria-live":"polite"}):null].filter(Boolean)); ic.scrollTop=0;
    if(!U.az()&&ic.animate) Array.from(ic.children).concat(C.dugmeler).filter(e=>e!==C.el).forEach((e,k)=>e.animate([{opacity:0,transform:i?"translateX(26px)":"translateY(18px)"},{opacity:1,transform:"none"}],{duration:230,delay:(i?0:150)+k*36,easing:"cubic-bezier(.2,.9,.3,1)",fill:"backwards"}));
    bekler=true; if(o.sure){ const im=ic.querySelector(".ks-foto img"); let b=false; const bas1=()=>{ if(!b&&acik){ b=true; saatBasla(); } }; if(im&&!im.complete){ im.addEventListener("load",bas1); im.addEventListener("error",bas1); setTimeout(bas1,3000); } else setTimeout(bas1,650); }
  }
  function sec(k,ok){
    if(!bekler||!acik) return; IP.splice(0).forEach(f=>dene(f)); const el=C.dugmeler[k>=0?k:q.d], p=orta(el);
    if(!ok&&o.tekrar&&k>=0){ C.ele(k); dene(()=>A.sfx("bad")); U.titres("yanlis"); salla(C.el); const t=ic.querySelector(".ks-ipucu"); if(t) t.textContent=o.tekrar; return; }
    bekler=false; saatDur(); sonOk=!!ok; if(ok) dogruN++; LOG.push({ok:!!ok,q}); C.goster(k);
    let R=null; try{ R=o.cevap({i,ok:!!ok,q,sec:k,kalan:kal}); }catch(e){ console.warn("küçük soru",e); } R=R||{};
    yuzKoy(ok?"mutlu":(o.kotuRuh||"uzgun"),true); adimCiz(); if(n===1&&o.sozler) soyle(sec1(o.sozler[ok?0:1])); if(saat) saat.classList.add("bitti");
    if(ok){ pat("halka",p[0],p[1],{boy:30,renk:"#2FBF71"}); pat("yildiz",p[0],p[1],{n:14,guc:300}); if(n===1){ const y=orta(portreK); pat("konfeti",y[0],y[1],{n:34,guc:420,omur:1.1,renk:["#FFC531","#7A5CFF","#FF6B57","#2FBF71","#fff"]}); } } else salla(kart);
    const oto=n>1&&ok&&!R.ek? kis(1300+(R.metin||q.e||"").length*34,1800,7000) : 0, hp=(R.odul||[]).filter(Boolean);
    GB=U.geriBildirim({ok:!!ok,baslik:R.baslik||(ok?"Doğru!":k<0?"Süre doldu":"Olmadı"),metin:R.metin==null?q.e:R.metin,ek:hp.length||R.ek?h("div",{class:"ks-ek"},R.ek?h("p",{class:"ks-ekT"},R.ek):null,hp.length?h("div",{class:"ks-haplar"},hp):null):null,oto:oto||undefined,dugme:R.dugme||(i+1<n?"Devam":o.son?"Sonucu gör":"Tamam"),tikla:()=>{ if(!acik) return; if(i+1<n||o.son) sor(); else kapat("tamam"); }});
    GB.el.addEventListener("pointerdown",e=>{ if(!e.target.closest(".tb")) GB&&GB.bekle(); }); son.replaceChildren(GB.el); son.hidden=false;
    kart.classList.add("cevapli"); const dibe=()=>{ if(acik&&!bitti&&ic.scrollHeight>ic.clientHeight+4) dene(()=>ic.scrollTo({top:ic.scrollHeight,behavior:U.az()?"auto":"smooth"})); }; dibe();
    { const c0=C; setTimeout(()=>{ if(acik&&C===c0){ c0.el.classList.add("sade"); setTimeout(dibe,U.az()?0:310); } },U.az()?0:520); }
  }
  /* --- sonuç --- */
  function sonuc(){
    bitti=true; let R=null; try{ R=o.son({ok:dogruN,n,log:LOG}); }catch(e){ console.warn("küçük soru sonucu",e); } R=R||{iyi:dogruN/n>=.5,baslik:"Bitti"}; const iyi=!!R.iyi, hp=(R.odul||[]).filter(Boolean);
    kart.classList.add("sonuc"); if(iyi) kok.classList.add("sevinc"); bas.append(h("span",{class:"ks-isin","aria-hidden":"true"})); ruh=""; yuzKoy(iyi?"mutlu":(o.sonKotu||"notr"),true); adim.hidden=true;
    const tn=h("div",{class:"ks-taneler"+(n>6?" cok":""),role:"img","aria-label":n+" soruda "+dogruN+" doğru"},LOG.map((l,k)=>h("i",{class:l.ok?"ok":"no",style:{animationDelay:(120+k*110)+"ms"}},U.ik(l.ok?"tik":"kapat",n>6?18:22))));
    ic.replaceChildren(...[tn,h("h3",{class:"ks-sonB"},R.baslik),R.metin?h("p",{class:"ks-sonM"},R.metin):null,hp.length?h("div",{class:"ks-haplar buyuk"},hp):null].filter(Boolean)); ic.scrollTop=0;
    const d=U.tb({t:R.dugme||"Tamam",renk:"sari",boy:"b",gen:true,tikla:()=>{ kapat("tamam"); R.tikla&&dene(R.tikla); }}); son.replaceChildren(d); son.hidden=false; requestAnimationFrame(()=>dene(()=>d.focus({preventScroll:true})));
    LOG.forEach((l,k)=>{ if(l.ok) setTimeout(()=>{ if(acik) SES.tut(); },160+k*110); }); setTimeout(()=>{ if(!acik) return; dene(()=>A.sfx(iyi?"up":"bad")); U.titres(iyi?"odul":"hafif"); if(iyi){ const p=orta(portreK); pat("konfeti",p[0],p[1],{n:56,guc:520,omur:1.3,renk:["#FFC531","#7A5CFF","#FF6B57","#2FBF71","#2F9BFF","#fff"]}); pat("yildiz",p[0],p[1],{n:18,guc:340}); } },220+LOG.length*110);
  }
  /* --- kapanış --- */
  function cik(neden){ if(bekler&&o.cikis&&(neden==="x"||neden==="geri"||neden==="dis")){ if(document.querySelector(".kutu-kat")) return; U.kutu({im:"soru",renk:o.renk==="gece"?"mavi":o.renk,baslik:o.cikis.baslik,metin:o.cikis.metin,kapanir:true,kapatYok:true,dugmeler:[{t:o.cikis.hayir||"Devam et",renk:"sari"},{t:o.cikis.evet||"Çık",renk:"beyaz",tikla:()=>kapat(neden)}]}); return; } kapat(neden); }
  function kapat(neden){
    if(!acik) return; acik=false; if(KS===K) KS=null; saatDur(); IP.splice(0).forEach(f=>dene(f)); geriSil&&geriSil(); document.removeEventListener("keydown",tus,true); if(GB) GB.bekle(); cancelAnimationFrame(raf);
    kok.classList.add("kapaniyor"); kok.classList.remove("mini-modal","case-modal"); setTimeout(at,U.az()||neden==="dis2"?0:220); dene(()=>A.liveCoins()); if(o.kapandi) dene(()=>o.kapandi({neden,cevap:LOG.length,ok:sonOk,dogru:dogruN,bitti,kalan:kal}));
  }
  kok.remove=()=>kapat("disaridan");
  const geriKur=()=>{ geriSil=U.geri(()=>{ geriKur(); cik("geri"); }); };
  const tus=e=>{ if(!acik||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey) return; const L=document.querySelectorAll(".modal"); if(L[L.length-1]!==kok) return; const k=bekler?"1234".indexOf(e.key)>=0?"1234".indexOf(e.key):"abcd".indexOf(String(e.key).toLowerCase()):-1; if(k>=0&&e.key!==""&&C.dugmeler[k]&&!C.dugmeler[k].disabled){ e.preventDefault(); C.dugmeler[k].click(); } };
  /* başlıktan aşağı çekerek kapatma; soru açıkken geri yaylanır */
  { let y0=0, t0=0, tut=false; bas.addEventListener("pointerdown",e=>{ tut=true; dy=0; y0=e.clientY; t0=performance.now(); dene(()=>bas.setPointerCapture(e.pointerId)); }); bas.addEventListener("pointermove",e=>{ if(!tut) return; dy=Math.max(0,e.clientY-y0); kart.style.transition="none"; kart.style.transform=dy>0?"translateY("+(bekler?dy*.35:dy)+"px)":""; }); const brk=()=>{ if(!tut) return; tut=false; const hz=dy/Math.max(1,performance.now()-t0); if(!bekler&&(dy>120||(dy>36&&hz>.55))) kapat("cek"); else { kart.style.transition="transform .24s cubic-bezier(.2,1.3,.4,1)"; kart.style.transform=""; } dy=0; }; bas.addEventListener("pointerup",brk); bas.addEventListener("pointercancel",brk); }
  const K=KS={ el:kok, kapat, get acik(){ return acik; }, get kalan(){ return kal; } };
  document.body.append(kok); geriKur(); document.addEventListener("keydown",tus,true); yuzKoy(o.ruh||"notr"); sor(); if(!acik) return K;
  requestAnimationFrame(()=>dene(()=>kart.focus({preventScroll:true}))); U.titres("sec"); return K;
}

/* ------------------------------------------------------------------ */
/* ON ÜÇ PENCERE: içerik ve sonuç; görünüm kucukSoru'da                 */
/* ------------------------------------------------------------------ */
const YAD_F=["Sanne","Leyla","Camille","Anna","Giulia","Sophie","Emma","Yuki","Olga","Ayten","Selin","Deniz","Serpil","Nermin"], SARISIN=["Hans","Sanne","Oliver","Camille","Anna","Liam","Lars","Emma","Olga","Sophie"], KOYU=["Haruto","Yuki"];
const kadinMi=(ad,g)=>g?g==="f":dene(()=>A.PNAMES_F.has(ad),false)||YAD_F.indexOf(ad)>=0;
const kisi=o=>(ruh,b)=>yuz(Object.assign({bust:true,ruh,b},o));
const hastaKisi=(ad,yas,g)=>kisi(Object.assign({ad,yas:yas||32,g:kadinMi(ad,g)?"f":"m"},SARISIN.indexOf(ad)>=0?{ten:"#FFE0C7",sac:yas>=60?"#D9DEE3":["#D9A441","#C98B3C","#E6BE6A"][tohum(ad)%3]}:KOYU.indexOf(ad)>=0?{ten:"#F8D7B0",sac:"#20222B"}:null));
const HOCA_K=kisi({ad:"Defne",g:"f",yas:41,rol:"hoca",stil:"topuz",ten:"#F8CDA6",sac:"#4B3024"}), HEKIM_K=(ruh,b)=>kisi({ad:"Hekim",g:"m",yas:38,rol:"hekim",ten:"#F8CDA6"})(ruh==="uzgun"?"endise":ruh,b);
/* Dişçik 3B modelden çizilmiş resmiyle konuşur */
const DISCIK_RUH={mutlu:"coskulu",uzgun:"saskin",notr:"mutlu"}, DISCIK_K=(ruh,b)=>{ const e=resimli("maskot:"+evre()+":"+(DISCIK_RUH[ruh]||"mutlu"),b,"kalp"); e.classList.add("ks-dis"); return e; };
const karoK=(src,ad)=>(ruh,b)=>h("span",{class:"ks-karo"},h("img",{src,alt:ad||"",draggable:"false"}));
const temizAd=t=>emojisiz(t).replace(/^\d+\.\s*/,"").replace(/\s*&\s*/g," ve ");
const kucukAd=id=>({steril:"Sterilizasyon",cer:"Cerrahi",abut:"İmplant",gecici:"Kron-köprü",asistan:"Asistanlık",restor:"Restoratif",radyo:"Radyoloji",pato:"Radyoloji",perio:"Diş eti"}[id]||(A.MOD[id]?A.MOD[id].name:"Klinik"));
/* minik bayraklar: turist hastaların ülkesi */
const BAYRAK_B={Almanya:["y","#1D1D1D","#D8202A","#FFCE2E"],Hollanda:["y","#C8202F","#fff","#24468E"],Rusya:["y","#fff","#2450A5","#D52B1E"],"İtalya":["d","#1E9B4B","#fff","#D32F36"],Fransa:["d","#24408E","#fff","#E0313C"]};
function bayrak(ad){ const B=BAYRAK_B[ad]; let s=""; if(B) s=B.slice(1).map((r,i)=>B[0]==="y"?'<rect y="'+i*6+'" width="27" height="6" fill="'+r+'"/>':'<rect x="'+i*9+'" width="9" height="18" fill="'+r+'"/>').join("");
  else if(ad==="Japonya") s='<rect width="27" height="18" fill="#fff"/><circle cx="13.500" cy="9" r="5" fill="#C8203C"/>'; else if(ad==="Kanada") s='<rect width="27" height="18" fill="#fff"/><rect width="7" height="18" fill="#D8202A"/><rect x="20" width="7" height="18" fill="#D8202A"/><path d="M13.500 3.500l1.500 3 2.500-.6-1 3 1.700 1.300-3.700 1.400v3h-2v-3l-3.700-1.400 1.700-1.300-1-3 2.500.6Z" fill="#D8202A"/>'; else if(ad==="Katar") s='<rect width="27" height="18" fill="#8A1538"/><path d="M0 0h8l3 1.800-3 1.800 3 1.800-3 1.800 3 1.800-3 1.800 3 1.800-3 1.800 3 1.800-3 1.800H0Z" fill="#fff"/>'; else if(ad==="Azerbaycan") s='<rect width="27" height="6" fill="#23A6D9"/><rect y="6" width="27" height="6" fill="#E02B38"/><rect y="12" width="27" height="6" fill="#4FAF47"/><circle cx="13" cy="9" r="2.600" fill="#fff"/><circle cx="13.900" cy="9" r="2.100" fill="#E02B38"/>';
  else if(ad==="İngiltere") s='<rect width="27" height="18" fill="#22408E"/><path d="M0 0l27 18M27 0 0 18" stroke="#fff" stroke-width="4"/><path d="M0 0l27 18M27 0 0 18" stroke="#D0202E" stroke-width="1.400"/><path d="M13.500 0v18M0 9h27" stroke="#fff" stroke-width="6"/><path d="M13.500 0v18M0 9h27" stroke="#D0202E" stroke-width="3.400"/>'; else return null;
  return cizim("0 0 27 18",s,{b:24,g:16,sinif:"ks-bayrak"}); }

/* 1 · klinik denetimi (3B sahnedeki işaret) */
const DENET_FON={radyo:"klinik",steril:"steril",olcu:"lab"};
function denetimAc(sc,onDone){
  dene(()=>A.resetDaily()); const n=A.S.daily.audits||0;
  return kucukSoru({ad:"Klinik denetimi: "+sc.tag,renk:"tea",fon:DENET_FON[sc.mod],yer:"Klinik denetimi",isim:sc.tag,hak:Math.min(6,n)+"/6",portre:kisi({ad:"Denetçi",g:"m",yas:47,rol:"mufettis",ten:"#EDB88A",sac:"#4B3024",stil:"yan"}),balon:sc.desc,sozler:[["Böyle daha güvenli, eline sağlık.","İşte doğru uygulama bu."],["Bunu notlarıma eklemem gerekiyor.","Bir dahaki denetime düzelmiş görmek isterim."]],
    soru:()=>hazirla(sc), cevap:({ok})=>({baslik:ok?"Kusur giderildi!":"Olmadı",odul:haplar(A.denetimSonuc(sc,ok))}), kapandi:({ok})=>onDone&&onDone(ok) });
}
/* 2 · hekim çağırıyor: 18 saniye, üç seçenek */
function asistAc(oda,islem,onDone){
  const L=A.CHAIR_ASSISTS.filter(a=>a.rooms.indexOf(oda)>=0), sc=sec1(L.length?L:A.CHAIR_ASSISTS);
  return kucukSoru({ad:"Hekim çağırıyor",renk:"mavi",yer:emojisiz(islem)||"Tedavi",isim:"Hekim çağırıyor",durum:"Süre bitmeden doğrusunu uzat.",portre:HEKIM_K,sure:18,
    soru:()=>hazirla(sc,3), cevap:({ok,sec:k})=>({baslik:ok?"Tam zamanında!":k<0?"Süre doldu":"Bu değildi",odul:haplar(A.asistSonuc(sc,ok))}), kapandi:({ok})=>onDone&&onDone(ok) });
}
/* 3 · cihazı tanı: üç soru, ikisi doğru olmalı */
function cihazAc(it,rehber){
  const L=A.cihazSorulari(it,rehber).map(q=>hazirla(q)), src=dene(()=>A.CLINIC_ART[A.CLINIC_ITEM_ART[it.id]||"unit"],""); let R=null;
  return kucukSoru({ad:it.t+": kendini dene",renk:"mor",fon:"okul",yer:"Kendini dene",isim:it.t,durum:L.length+" sorudan 2'sini bil.",portre:src?karoK(src,it.t):HOCA_K,n:L.length,soru:i=>L[i], cevap:({ok,q})=>{ A.rec(q.asil,ok); return {}; },
    son:({ok,n})=>{ R=A.cihazSonuc(it,ok); return ok>=2?{iyi:1,baslik:"Bu cihaz sende!",metin:it.t+" sorularını geçtin.",odul:haplar(R)}:{iyi:0,baslik:"Az kaldı",metin:"En az 2 doğru gerekiyordu. Rehbere göz atıp yeniden deneyebilirsin."}; } });
}
/* 4 · üç adımlı konsültasyon: hak ilk cevapta düşer, yarım kalırsa kalan adımlar yanlış sayılır */
function konsulAc(cc,after){
  let basladi=false, R=null; const n=cc.steps.length, pr=hastaKisi(cc.name,cc.age);
  return kucukSoru({ad:"Konsültasyon: "+cc.name,renk:"sari",fon:cc.mod==="olcu"?"lab":"klinik",yer:"Konsültasyon",isim:cc.name+", "+cc.age,durum:emojisiz(cc.title).replace(/ Konsültasyonu$/,""),portre:pr,ruh:cc.mod==="endo"||cc.mod==="cer"||cc.mod==="pedo"?"agri":"endise",kotuRuh:"endise",araRuh:"notr",sonKotu:"endise",balon:cc.complaint,balonKim:cc.par?cc.par.charAt(0).toUpperCase()+cc.par.slice(1)+" anlatıyor":null,
    n,adlar:cc.steps.map(s=>temizAd(s.t)),soru:i=>hazirla(cc.steps[i]),cikis:{baslik:"Konsültasyon yarım kalsın mı?",metin:"Kalan adımlar yanlış sayılır.",evet:"Bitir"},
    cevap:({i,ok})=>{ if(!basladi){ basladi=true; A.konsulBasla(); } cc.steps[i]._ok=ok; dene(()=>A.recSenaryo(cc.mod,ok)); return {baslik:ok?"Doğru karar!":"Olmadı"}; },
    son:({ok})=>{ R=A.konsulSonuc(cc,ok); if(ok===3) dene(()=>A.clinicActivity(cc.title+" vakasını 3/3 başarıyla yönetti.","🌟")); return {iyi:ok>=2,baslik:ok===3?"Kusursuz konsültasyon!":ok===2?"İyi iş!":"Bu vaka zorladı",metin:ok===3?cc.name+" için her adım eksiksiz tamamlandı.":ok===2?"Bir adımı gözden geçirirsen tam olacak.":"Açıklamaları hatırla, yarın yeni bir vaka gelecek.",odul:haplar(R)}; },
    kapandi:({neden,dogru})=>{ if(basladi&&!R){ R=A.konsulSonuc(cc,dogru); U.bildir("Konsültasyon yarım kaldı: 3 adımda "+dogru+" doğru, +"+R.coins+" jeton",{im:"jeton"}); } if(neden!=="disaridan") after&&after(); } });
}
/* 5 · Mavi Liman turist hastası */
function turAc(tc,kat,after){
  const ulke=emojisiz(tc.country);
  return kucukSoru({ad:"Sağlık turizmi: "+tc.name,renk:"mavi",fon:"liman",yer:ulke,yerIm:bayrak(ulke),isim:tc.name+", "+tc.age,durum:kat>1?"Kruvaziyer günü: ödül 1,5 kat":"Mavi Liman'a yeni geldi",portre:hastaKisi(tc.name,tc.age),ruh:"agri",balon:tc.complaint,sozler:[["Tatilim kurtuldu, teşekkürler!","Harika! Arkadaşlarıma da anlatacağım."],["Umarım yolculuğa yetişir…","Hâlâ sızlıyor…"]],
    soru:()=>hazirla(tc), cevap:({ok})=>({baslik:ok?tc.name+" gülerek ayrıldı!":"Olmadı",odul:haplar(A.turSonuc(tc,kat,ok))}), kapandi:({neden})=>{ if(neden!=="disaridan") after&&after(); } });
}
/* 6 · arkadaşın kliniğinde konuk */
function konukAc(ad,snap,kim,onDone){
  const q0=A.stajSoru(snap), q=hazirla(q0);
  return kucukSoru({ad:ad+" kliniğinde konuk",renk:"yesil",yer:"Konuk stajyer",isim:ad,durum:"Kliniğindeki vaka için sana danışıyor.",portre:kisi({ad,g:tohum(ad)%2?"f":"m",yas:27,rol:"personel"}),balon:kucukAd(q0.m)+" bölümünden bir sorum var, yardım eder misin?",sozler:[["Tam aradığım cevaptı, sağ ol!","Sen olmasan zor olurdu!"],["Yine de uğradığın için sağ ol.","Olsun, birlikte öğrendik."]],
    soru:()=>q, cevap:({ok})=>{ const R=A.stajSonuc(q0,ad,kim,ok); return {baslik:ok?"Yardımın yetişti!":"Olmadı",ek:R.sent?ad+" de destek ödülünü alacak.":null,odul:haplar(R)}; }, kapandi:({cevap,ok})=>{ if(cevap) onDone&&onDone(ok); } });
}
/* 7 · hasta vakası: hasta, çekim, bakım ve temizlik aynı pencerede */
const VAKA_SOZ={hasta:[["Çok rahatladım, teşekkür ederim!","İyi ki geldim, sağ olun!","Artık rahatça gülebilirim!"],["Hâlâ rahatsızım…","Bir de başka yere sorayım…"]],cocuk:[["Hiç acımadı, çok teşekkür ederiz!","Kahramanca oturdu, sağ olun!"],["Hâlâ canı yanıyor…","Biz yine uğrarız…"]],ekip:[["Tam da bunu istemiştim!","Süper, devam ediyoruz!"],["Tekrar kontrol edelim.","Bunu birlikte gözden geçirelim."]],temiz:[["Her yer pırıl pırıl oldu!"],["Biraz daha uğraşmamız gerekecek."]]};
const VAKA_KAL={};                                                         // muayene bırakılırsa süre kaldığı yerden sürer
function vakaAc(cs,after){
  const it=A.BYID[cs.qid]; if(!it) return null; const LIM=cs.vip?30:cs.urgent?20:35, sirada=!cs.clean&&!cs.scan&&!cs.maint&&!cs.vip, q=hazirla(it), zor=["","Kolay","Orta","Zor"][it.d||2], cocuk=cs.par, uls=cs.country?emojisiz(cs.country):"";
  const pers=cs.clean?kisi({ad:"Serpil",g:"f",yas:44,rol:"personel",stil:"ortu",giysi:"#2FBF71"}):cs.maint?kisi({ad:"Teknik",g:"m",yas:36,rol:"teknik",sac:"#4B3024",stil:"kisa"}):cs.by?(/hekim/i.test(cs.by)?HEKIM_K:kisi({ad:cs.by,g:/sterilizasyon/i.test(cs.by)?"f":"m",yas:40,rol:/sorumlu/i.test(cs.by)&&!/ster/i.test(cs.by)?"mufettis":"personel"})):hastaKisi(cs.name,cs.age,cs.g);
  const isim=cs.clean?"Genel temizlik":cs.maint?cs.title:cs.by||(cs.name+(cs.age?", "+cs.age:"")), agri=/ağrı|zonk|sızla|şiş|fenalaş|kırıl|kanama|vuruyor|hassas/i.test(cs.complaint||""), kim=cocuk?cs.par.charAt(0).toUpperCase()+cs.par.slice(1)+" anlatıyor":null;
  const Ozel={clean:{renk:"yesil",fon:"steril",yer:"Hijyen"},scan:{renk:"mor",fon:"klinik",yer:"Çekim · "+(cs.title||"")},maint:{renk:"gece",fon:"klinik",yer:"Bakım"},vip:{renk:"mor",fon:"klinik",yer:"VIP hasta"}}, tr=cs.clean?"clean":cs.scan?"scan":cs.maint?"maint":cs.vip?"vip":"", V=Ozel[tr]||{renk:cs.urgent?"mercan":"tea",fon:cs.mod==="steril"?"steril":cs.mod==="olcu"||cs.mod==="tam"?"lab":"klinik",yer:cs.urgent?"Acil hasta":kucukAd(cs.mod)};
  const balon=emojisiz(cs.complaint).replace(/ (Bakımı tamamlamak|Çekimi yapmak|Genel temizliği başlatmak) için .*$/,""), vazgec=tr==="vip"?{baslik:"VIP hasta gitsin mi?",metin:"Çıkarsan bu hasta kliniğinden ayrılır.",evet:"Çık"}:sirada?{baslik:"Muayeneyi bırak?",metin:cs.name+" sırada bekler, süre kaldığı yerden devam eder.",evet:"Sonra bak",hayir:"Muayeneye dön"}:null;
  return kucukSoru({vaka:true,sinif:"vaka"+(cs.urgent&&!tr?" acil":""),ad:"Hasta muayenesi: "+isim,renk:V.renk,fon:V.fon,yer:V.yer,yerIm:uls?bayrak(uls):null,isim,durum:zor+" soru",portre:pers,ruh:agri&&!cs.by&&!tr?"agri":cs.by||cs.clean||cs.maint?"notr":"endise",kotuRuh:tr==="clean"||tr==="maint"||cs.by?"endise":"uzgun",balon,balonKim:kim,sozler:VAKA_SOZ[tr==="clean"?"temiz":tr==="maint"||cs.by?"ekip":cocuk?"cocuk":"hasta"],sure:LIM,kalan:Math.max(6,Math.min(LIM,VAKA_KAL[cs.id]||LIM)),fotoAd:"Hastanın görüntüsü",cikis:vazgec,
    soru:()=>q,
    cevap:({ok,kalan,sec:k})=>{ delete VAKA_KAL[cs.id]; const R=A.vakaSonuc(cs,it,ok,kalan), O=haplar({coins:R.coins,rep:R.rep,lg:R.lg}); let b=k<0?"Süre doldu":"Olmadı", ek=null;
      if(R.tur==="temizlik") b=ok?"Klinik pırıl pırıl!":b; else if(R.tur==="cekim"){ b=R.ok?"Çekim tamam!":b; ek=R.ok?(R.sinir?"Bugünkü klinik gelir sınırına ulaştın.":null):"Hasta sırada bekliyor, çekimi yineleyebilirsin."; } else if(R.tur==="bakim"){ b=R.ok?"Bakım tamam!":b; ek=R.ok?cs.title+" "+A.FAC_MAINT_H+" saat tam verimle çalışacak.":"Biraz sonra yeniden deneyebilirsin."; }
      else { b=ok?(cs.by?"Tam isabet!":cs.name+" gülerek ayrıldı!"):b; const Y=[]; if(ok&&R.seri>1) Y.push("Üst üste "+R.seri+" vaka."); if(R.rozet&&R.rozet.length) Y.push("Yeni rozet: "+R.rozet.map(x=>x.t).join(", ")+"."); ek=Y.join(" ")||null; }
      return {baslik:b,ek,odul:O}; },
    kapandi:({cevap,kalan})=>{ if(!cevap&&sirada) VAKA_KAL[cs.id]=kalan; after&&after(); } });
}
/* 8 · ilk oda: aleti tanı, eksik jetonu Defne Hoca tamamlasın */
function odaAc(){
  const it=A.P.img.find(x=>x.a==="Muayene sondası"); if(!it) return null; const L=karistir(["Muayene sondası","Ağız aynası","Presel"]); let verildi=0;
  return kucukSoru({ad:"İlk oda vakası",renk:"mor",fon:"okul",yer:"İlk odan için",isim:"Defne Hoca",portre:HOCA_K,balon:"Deniz'in tepsisindeki bu aleti tanı, ilk odanın eksik "+A.fmt(A.odaEksik())+" jetonunu ben tamamlayayım.",fotoAd:"Tepsideki alet",fotoAcik:true,tekrar:"Uç biçimine bir daha bak.",
    soru:()=>({q:"Bu hangi alet?",s:L,d:L.indexOf("Muayene sondası"),img:it.src,e:"İnce ve sivri ucu diş yüzeyindeki çürüğü ve pürüzü yoklar."}),
    cevap:()=>{ verildi=A.odaDestek(); dene(()=>A.sfx("up")); return {baslik:"Muayene sondası!",ek:"Kuruluş desteğin hazır.",odul:haplar({coins:verildi}),dugme:"Odayı aç"}; },
    kapandi:({neden,cevap})=>{ if(!cevap) return; if(neden==="tamam") A.shiftBuild(); else dene(()=>U.lobiTazele&&U.lobiTazele()); } });
}
/* 9 · klinik olayları: elektrik kesintisi ve bakanlık denetimi */
function olayAc(ciz){
  const E=A.evState(), id=E.cur, D=A.EVENTS[id]; if(!D||!D.quiz) return null; E.until=Math.max(E.until,Date.now()+3*60000);
  const L=A.olaySorulari(D).map(q=>hazirla(q)), el=id==="elektrik"; if(L.length<D.quiz.n){ A.toast("Bu olay için yeterli soru yok."); return {bos:true}; }
  return kucukSoru({ad:emojisiz(D.t),renk:el?"gece":"mercan",fon:el?"gece":"steril",yer:emojisiz(D.t),isim:el?"Jeneratörü çalıştır":"Bakanlık müfettişi",durum:D.quiz.n+" sorudan "+D.quiz.need+" doğru yeter.",portre:el?kisi({ad:"Teknik",g:"m",yas:36,rol:"teknik",sac:"#4B3024",stil:"kisa"}):kisi({ad:"Müfettiş",g:"f",yas:49,rol:"mufettis",stil:"kut",sac:"#4B3024"}),ruh:el?"endise":"notr",kotuRuh:"endise",sonKotu:"uzgun",
    n:L.length,soru:i=>L[i],cikis:{baslik:el?"Jeneratör kapalı kalsın mı?":"Denetimden çık?",metin:"Olay sürerken yeniden deneyebilirsin."},cevap:({ok,q})=>{ A.rec(q.asil,ok); return {}; },
    son:({ok})=>{ const R=A.olaySonuc(id,D,ok); return R.gec?{iyi:0,baslik:"Olay sona erdi",metin:"Bu kez süre yetmedi."}:el?{iyi:R.win,baslik:R.win?"Işıklar geldi!":"Jeneratör çalışmadı",metin:R.win?"Klinik normale döndü.":"Kesinti sürüyor, yeniden deneyebilirsin."}:{iyi:R.win,baslik:R.win?"Denetim tertemiz!":"Eksikler bulundu",metin:R.win?"Müfettiş kliniğine tam not verdi.":"İtibarın biraz düştü. Sterilizasyon konusunu tekrar et.",odul:haplar(R)}; },
    kapandi:({bitti})=>{ if(bitti) ciz&&ciz(); } });
}
/* 10 · Defne Hoca'nın bölüm sınavı */
function sinavAc(tazele){
  const C=A.careerState(), no=C.ch, B=A.CAREER[no], S0=A.kariyerSorulari(); if(!S0) return {bos:true}; const L=S0.map(q=>hazirla(q));
  return kucukSoru({ad:"Bölüm sınavı: "+B.t,renk:"mor",fon:"okul",yer:(no+1)+". bölüm sınavı",isim:B.t,durum:"Geçmek için "+Math.ceil(L.length*.7-1e-9)+" doğru yeter.",portre:HOCA_K,n:L.length,soru:i=>L[i],cikis:{baslik:"Sınavdan çık?",metin:"Sınav baştan başlar."},cevap:({ok,q})=>{ A.rec(q.asil,ok); return {}; },
    son:({ok,n})=>{ const R=A.kariyerSonuc(ok,n,no); setTimeout(()=>dene(()=>tazele&&tazele()),40); return R.pass?{iyi:1,baslik:"Yeni unvan: "+R.unvan,metin:B.outro,odul:haplar(R)}:{iyi:0,baslik:"Bu sefer olmadı",metin:"Eksik kalan konulara göz at, sonra yeniden dene. Sorular her seferinde değişir."}; } });
}
/* 11 · genel kısa sınav: çalışma takviyesi ve sandık hızlandırma */
function kisaAc(baslik,n0,need,done){
  const L=A.idSorulari(n0).map(q=>hazirla(q)), n=L.length, P=emojisiz(baslik).split(" · "); let bit=false; const T=/sandı/i.test(baslik);
  const K=kucukSoru({ad:P[0],renk:T?"mavi":"sari",yer:"Dişçik ile",isim:P[0],durum:need>0?n+" sorudan "+need+" doğru gerekiyor.":"Her doğru cevap süreyi kısaltır.",portre:DISCIK_K,sonKotu:"uzgun",n,soru:i=>L[i],cevap:({ok,q})=>{ A.rec(q.asil,ok); return {}; },
    son:({ok})=>{ bit=true; const m=dene(()=>done(ok,n,true),"")||""; A.save(); const iyi=need>0?ok>=need:ok>0; return {iyi,baslik:iyi?(need>0?"Başardın!":ok+" doğru!"):"Bu sefer olmadı",metin:emojisiz(m).replace(/^\d+ doğru!\s*/,"")}; },
    kapandi:({dogru})=>{ if(!bit){ bit=true; dene(()=>done(dogru,n,false)); } } }); return K.el;
}
/* 12 · Defne Hoca'nın tekrar reçetesi */
function receteAc(after){
  const S0=A.receteSorulari(); if(!S0.length){ A.toast("Soru havuzu bulunamadı."); return {bos:true}; } let R=null;
  const L=S0.map(q=>{ const s=hazirla(q); s.zayif=!!(A.S.weak&&A.S.weak[q.id]); if(s.zayif) s.ust="Daha önce zorlandığın bir soru"; return s; });
  return kucukSoru({ad:"Tekrar reçetesi",renk:"mor",fon:"okul",yer:"Tekrar reçetesi",isim:"Defne Hoca",durum:"Zayıf konularını güçlendirelim.",portre:HOCA_K,sonKotu:"notr",n:L.length,soru:i=>L[i],
    cevap:({ok,q})=>{ A.rec(A.BYID[q.asil.id]||q.asil,ok); const k=A.S.weak&&A.S.weak[q.asil.id]; return {ek:ok&&q.zayif?(k?"Bir doğru daha, tamamen pekişecek.":"Bu soruyu artık biliyorsun!"):null}; },
    son:({ok,n})=>{ R=A.receteSonuc(ok); return {iyi:ok>=3,baslik:ok>=4?"Harika iş!":ok>=3?"Güzel gidiyorsun":"Tekrar iyi gelecek",metin:ok>=4?"Zorlandığın konular artık daha sağlam.":"Yanlışlarının açıklamasını hatırla, yarın yeni bir reçete yazacağım.",odul:haplar(R)}; },
    kapandi:({neden})=>{ if(neden==="disaridan") return; if(after) after(); else if(A.sekme==="home") A.home(); } });
}
/* 13 · Dişçik'in günün sorusu */
function gununSorusu(after){
  const q0=A.gunSorusu(); if(!q0){ A.toast("Günün sorusunu çözdün, yarın yenisi gelecek."); return {bos:true}; } const q=hazirla(q0);
  return kucukSoru({ad:"Günün sorusu",renk:"tea",yer:kucukAd(q0.m),isim:"Günün sorusu",durum:"Doğru cevaba 25 jeton.",portre:DISCIK_K,soru:()=>q,cevap:({ok})=>({baslik:ok?"Doğru!":"Olsun, denedin!",odul:haplar(A.gunSonuc(q0,ok))}),kapandi:({cevap})=>{ if(cevap) after&&after(); } });
}

/* ------------------------------------------------------------------ */
/* oyun.js'teki eski pencerelerin yerine geçer; hata olursa eskisi açılır */
/* ------------------------------------------------------------------ */
function baglaSorular(){
  const sar=(ad,f)=>dene(()=>A.sar(ad,eski=>function(){ let r=null; try{ r=f.apply(this,arguments); }catch(e){ console.warn("minioyun "+ad,e); if(KS) KS.kapat("hata"); } return r?(r.bos?undefined:r):eski.apply(this,arguments); }));
  sar("openClinicAudit",denetimAc); sar("openChairAssist",asistAc); sar("itemGuideQuiz",cihazAc); sar("openConsultCase",konsulAc); sar("openLimanTourCase",turAc); sar("guestInternQuiz",konukAc); sar("openCase",vakaAc);
  sar("roomCase",()=>{ const c=A.S.clinic; return c.landTier<0||c.buildTier>=1||A.S.roomGrant?null:odaAc(); });
  sar("evQuiz",olayAc); sar("careerExam",sinavAc); sar("idQuiz",kisaAc); sar("openCoachRx",receteAc); sar("idDailyQ",gununSorusu);
}

/* ------------------------------------------------------------------ */
/* HASTA AKIŞI (k52Shift): her oda bir turda bir hasta alır             */
/* ------------------------------------------------------------------ */
/* Satır = oda: solda kapıda bekleyenler, sağda oda. Satırdan bir hasta seçilir, "İlerlet" ile hepsi aynı anda yürür.
   Rota, çözücü, hedef ve puan oyun.js'teki k52Shift ile birebir aynıdır (akisKur). */
const AK_K='stroke="#26495A" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"';
const AK_ODA=[
  {ad:"Kayıt",r:"#2F9BFF",k:"#1670CC",ik:'<rect x="4" y="5.500" width="16" height="13" rx="2.200"/><path d="M8 10h8M8 14h5"/>',
   im:'<rect width="120" height="100" fill="#DDEFFF"/><path d="M0 74h120v26H0Z" fill="#B5D6F6"/><rect x="66" y="10" width="42" height="24" rx="5" fill="#fff" '+AK_K+'/><path d="M74 19h26M74 26h16" stroke="#2F9BFF" stroke-width="3.400" stroke-linecap="round"/><path d="M31 41c-8-6-8-16-3-22 5 5 7 14 3 22ZM31 41c2-9 9-14 16-13-1 8-7 13-16 13Z" fill="#3CC07A" '+AK_K+'/><path d="M23 40h16l-3 12H26Z" fill="#FF8A5C" '+AK_K+'/><rect x="56" y="34" width="28" height="19" rx="3.500" fill="#17323F" '+AK_K+'/><path d="M61 47l5-6 5 4 6-7" stroke="#7DF5B0" stroke-width="2.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="18" y="60" width="84" height="32" rx="7" fill="#fff" '+AK_K+'/><rect x="12" y="52" width="96" height="12" rx="6" fill="#2F9BFF" '+AK_K+'/><path d="M60 72c-3-3-8-2-8 3 0 4 2 5 3 9 0 3 1 5 3 5 2 0 1-5 2-5s0 5 2 5c2 0 3-2 3-5 1-4 3-5 3-9 0-5-5-6-8-3Z" fill="#CDE6FD" stroke="#2F9BFF" stroke-width="1.600"/>'},
  {ad:"Film",r:"#8B6BFF",k:"#5B3BD8",ik:'<rect x="4.500" y="4.500" width="15" height="15" rx="2.500"/><path d="M12 8.300c-1.200-1.100-3.600-.7-3.600 1.500 0 1.800.8 2.100 1 3.600.2 1.300.4 2.500 1.100 2.500.9 0 .6-2.300 1.500-2.300s.6 2.300 1.500 2.300c.7 0 .9-1.200 1.100-2.500.2-1.500 1-1.800 1-3.600 0-2.200-2.400-2.600-3.600-1.500Z"/>',
   im:'<rect width="120" height="100" fill="#EAE4FF"/><path d="M0 74h120v26H0Z" fill="#CBBEF8"/><rect x="66" y="12" width="44" height="46" rx="6" fill="#1D2B3A" '+AK_K+'/><path d="M88 24c-5-4-13-2-12 6 1 6 4 7 5 13 0 5 1 9 4 9 4 0 2-9 5-9s1 9 5 9c3 0 4-4 4-9 1-6 4-7 5-13 0-8-10-10-16-6Z" transform="translate(2 0) scale(.96)" fill="#EAF6FF"/><path d="M8 20h12c10 0 14 6 14 14v6" fill="none" stroke="#26495A" stroke-width="8" stroke-linecap="round"/><path d="M8 20h12c10 0 14 6 14 14v6" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round"/><rect x="20" y="38" width="28" height="20" rx="7" fill="#fff" '+AK_K+'/><path d="M46 42l12 4v5l-12 4Z" fill="#8B6BFF" '+AK_K+'/><path d="M28 70h20l5 22H23Z" fill="#fff" '+AK_K+'/><rect x="20" y="64" width="36" height="10" rx="5" fill="#8B6BFF" '+AK_K+'/>'},
  {ad:"Ünit",r:"#FF6B57",k:"#D4452F",ik:'<path d="M6 5l3.500 8.500h7L20 17M4.500 9.500l3 6H15M11 15.500V20M7.500 20h7"/><circle cx="17" cy="6.500" r="2.300"/>',
   im:'<rect width="120" height="100" fill="#FFE5E0"/><path d="M0 74h120v26H0Z" fill="#F7BDB3"/><path d="M84-4v14c0 6-4 9-10 10l-12 3" fill="none" stroke="#26495A" stroke-width="7" stroke-linecap="round"/><path d="M84-4v14c0 6-4 9-10 10l-12 3" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round"/><ellipse cx="55" cy="25" rx="14" ry="6.500" transform="rotate(-12 55 25)" fill="#FFD34D" '+AK_K+'/><path d="M44 31 34 60h36l-5-31Z" fill="#FFE07A" opacity=".45"/><path d="M20 34c-2-8 10-12 14-4l11 26c2 5 6 7 12 7h38c10 0 12 13 2 13H50c-10 0-15-4-19-12Z" fill="#FF6B57" '+AK_K+'/><path d="M27 34l12 27c3 6 7 8 13 8h43" fill="none" stroke="#FFB3A6" stroke-width="4" stroke-linecap="round"/><path d="M58 76h16v10H58Z" fill="#fff" '+AK_K+'/><rect x="44" y="85" width="44" height="9" rx="4.500" fill="#fff" '+AK_K+'/><rect x="92" y="38" width="20" height="8" rx="4" fill="#fff" '+AK_K+'/><path d="M102 46v30" stroke="#26495A" stroke-width="5"/>'},
  {ad:"Lab",r:"#F5A91C",k:"#B87400",ik:'<path d="M9 4h6M10 4v5.500L5 18c-.6 1.200.1 2 1.300 2h11.400c1.200 0 1.900-.8 1.300-2l-5-8.500V4M8 14.500h8"/>',
   im:'<rect width="120" height="100" fill="#FFF2CD"/><path d="M0 74h120v26H0Z" fill="#F2D288"/><rect x="12" y="12" width="96" height="7" rx="3.500" fill="#fff" '+AK_K+'/><rect x="20" y="-2" width="12" height="15" rx="4" fill="#7FE3F2" '+AK_K+'/><rect x="38" y="0" width="12" height="13" rx="4" fill="#FF9FB0" '+AK_K+'/><rect x="86" y="-3" width="14" height="16" rx="4" fill="#B7A4FF" '+AK_K+'/><path d="M34 32h14M37 33v11L25 62h32L45 44V33" fill="#EAF9FF" '+AK_K+'/><path d="M31 53h20l5 8H26Z" fill="#35BFD8"/><circle cx="40" cy="50" r="2" fill="#fff"/><path d="M68 62c0-14 6-20 15-20s15 6 15 20Z" fill="#FF9FA8" '+AK_K+'/><path d="M71 60v-6h6v-6h6v-3h6v5h5v9" fill="#fff" stroke="#26495A" stroke-width="2" stroke-linejoin="round"/><rect x="8" y="62" width="104" height="11" rx="5.500" fill="#F5A91C" '+AK_K+'/><path d="M18 73v21M102 73v21" stroke="#26495A" stroke-width="7" stroke-linecap="round"/>'},
  {ad:"Çıkış",r:"#2FBF71",k:"#1B8F51",ik:'<path d="M14 4.500H6.500A1.500 1.500 0 0 0 5 6v12a1.500 1.500 0 0 0 1.500 1.500H14M10.500 12h10M17.300 8.500l3.500 3.500-3.500 3.500"/>',
   im:'<rect width="120" height="100" fill="#DDF6E7"/><path d="M0 74h120v26H0Z" fill="#A9E2C1"/><path d="M40 94V28a16 16 0 0 1 16-16h30a16 16 0 0 1 16 16v66Z" fill="#8CDCF7" '+AK_K+'/><circle cx="86" cy="32" r="8" fill="#FFE07A"/><path d="M41 74c14-13 26-10 34-4 8-6 18-7 26-2v26H41Z" fill="#5CC886"/><path d="M58 94l9-18h11l9 18Z" fill="#F6E3B4"/><path d="M50 74c-5 0-7-4-5-8 0-6 9-8 11-2 5 1 5 9 0 10Z" fill="#2FA866"/><path d="M40 94V28a16 16 0 0 1 16-16h30a16 16 0 0 1 16 16v66" fill="none" stroke="#fff" stroke-width="7"/><path d="M40 94V28a16 16 0 0 1 16-16h30a16 16 0 0 1 16 16v66" fill="none" '+AK_K+'/><rect x="6" y="18" width="26" height="18" rx="5" fill="#2FBF71" '+AK_K+'/><path d="M12 27h12M20 22.500l5 4.500-5 4.500" stroke="#fff" stroke-width="2.800" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'}
];
const AK_YAS={Ece:27,Can:9,Ada:34,Ali:66,"İpek":45,Arda:23,Mina:8,Defne:31,Efe:38,Oya:70,Cem:52,"Eylül":19}, AK_F=["Ece","Ada","İpek","Mina","Defne","Oya","Eylül"];
/* oyun.js'teki k52Shift'in kurulumu: rota, en kısa çözüm ve hedef */
function akisKur(level){
  const names=["Ece","Can","Ada","Ali","İpek","Arda","Mina","Defne","Efe","Oya","Cem","Eylül"], n=level<=2?3:level<6?4:5;
  let seed=Math.imul(level,2654435761)>>>0; const dice=limit=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)>>>8)%limit;
  const route=Array.from({length:n},(_,i)=>{
    if(level===1) return [[0,2,4],[0,4],[2,4]][i];
    const middle=n===3?[2]:n===4?[1,2]:[1,2,3];
    if(level>=4) for(let j=middle.length-1;j>0;j--){ const k=dice(j+1), t=middle[k]; middle[k]=middle[j]; middle[j]=t; }
    if(i===1||(i>1&&dice(4)===0)) middle.pop();
    return (i===n-1&&middle.length?[]:[0]).concat(middle,[4]);
  });
  const people=route.map((r,i)=>names[(i+(level-1)*5)%names.length]), memo=new Map();
  function solve(pos){
    const key=pos.join(","); if(memo.has(key)) return memo.get(key); const groups=[];
    route.forEach((r,i)=>{ const v=r[pos[i]]; if(v!==undefined) (groups[v]||(groups[v]=[])).push(i); }); let result={turns:0,choices:[]};
    if(groups.length){ result.turns=Infinity; let candidates=[[]]; groups.forEach(group=>{ candidates=[].concat.apply([],candidates.map(a=>group.map(i=>a.concat(i)))); });
      for(const choices of candidates){ const next=pos.slice(); choices.forEach(i=>next[i]++); const turns=1+solve(next).turns; if(turns<result.turns) result={turns,choices}; } }
    memo.set(key,result); return result;
  }
  const origin=Array(n).fill(0); return {n,route,people,origin,solve,target:solve(origin).turns};
}
/* akisOyna(kap,{level,best,sonraki},finish(yıldız,puan)→mesaj,exit) */
function akisOyna(kap,durum,finish,exit){
  const level=Math.max(1,Math.floor(Number(durum.level)||1)), best=Number(durum.best)||0, G=akisKur(level), route=G.route, n=G.n, ODA=Array.from(new Set([].concat.apply([],route))).sort((a,b)=>a-b);
  let pos=G.origin.slice(), gecmis=[], secim=new Set(), mesgul=false, bitti=false, ipucuVar=true, soz="", FXraf=0, Y=null, parm=null, yildizOnce=3; const FX=parcaciklar();
  const don=()=>{ if(FXraf) return; let s=performance.now(); const f=t=>{ const dt=Math.min(.05,Math.max(0,(t-s)/1000)); s=t; FX.kare(dt); if(kok.isConnected&&FX.canli) FXraf=requestAnimationFrame(f); else { FXraf=0; FX.kare(0); } }; FXraf=requestAnimationFrame(f); }, pat=(t,x,y,o)=>{ const r=FX.el.getBoundingClientRect(); FX.at(t,x-r.left,y-r.top,o); don(); };
  const yz=[0,1,2].map(()=>h("span",{class:"ak-yz"},U.ikR("yildiz",30))), turY=h("b",null,"1"), ustE=h("div",{class:"ak-ust"}, h("div",{class:"ak-yildiz",role:"img"},yz), h("b",{class:"ak-bol"},level+". bölüm"), h("div",{class:"ak-tur"},h("small",null,"Tur"),turY,h("i",null,"/"+G.target)));
  const tahta=h("div",{class:"ak-tahta"}), sozE=h("p",{class:"ak-soz",role:"status","aria-live":"polite"}), geriB=U.yd(cizgi(IK.geriAl,26),"Son turu geri al",()=>geriAl(),{sinif:"ak-yd"}), ipB=U.yd(U.ikR("ampul",28),"İpucu",()=>ipucu(),{sinif:"ak-yd"}), ilB=U.tb({t:"İlerlet",renk:"sari",boy:"b",son:cizgi(IK.ileriOk,26),tikla:()=>ilerlet()});
  const kok=h("section",{class:"ak","aria-label":"Hasta akışı, "+level+". bölüm"},ustE,tahta,h("div",{class:"ak-alt"},sozE,h("div",{class:"ak-dg"},geriB,ipB,ilB)),FX.el); kap.replaceChildren(kok);
  /* --- odalar --- */
  const SAT={}; ODA.forEach(j=>{ const O=AK_ODA[j], kapi=h("i",{class:"ak-kapi"},h("i",null)), oda=h("div",{class:"ak-oda",style:{"--r":O.r,"--rk":O.k}},cizim("0 0 120 100",O.im,{sigdir:"xMidYMid slice"}),h("span",{class:"ak-ad"},cizgi(O.ik,17),O.ad),h("i",{class:"ak-is"}),kapi), s=h("div",{class:"ak-satir",style:{"--r":O.r,"--rk":O.k}},h("i",{class:"ak-yol"}),h("i",{class:"ak-mat"}),oda); SAT[j]={el:s,oda,kapi}; tahta.append(s); });
  /* --- hastalar --- */
  const P=G.people.map((ad,i)=>{ const g=AK_F.indexOf(ad)>=0?"f":"m", yuzK=h("span",{class:"ak-yuz"}), bilet=h("span",{class:"ak-bilet","aria-hidden":"true"}), govde=h("span",{class:"ak-gv"},h("i",{class:"ak-bacak"}),h("i",{class:"ak-bacak sag"}),yuzK), b=h("button",{type:"button",class:"ak-kisi",onclick:()=>sec(i)},h("i",{class:"ak-golge"}),govde,bilet); const p={ad,g,b,bilet,govde,yuzK,ruh:"",x:0,y:0}; tahta.append(b); return p; });
  const ruhKoy=(p,r)=>{ if(p.ruh===r) return; p.ruh=r; p.yuzK.replaceChildren(yuz({ad:p.ad,g:p.g,yas:AK_YAS[p.ad]||30,bust:true,ruh:r,b:52})); };
  P.forEach(p=>ruhKoy(p,"notr"));
  const sonra=i=>route[i][pos[i]], kuyruk=j=>route.map((r,i)=>i).filter(i=>sonra(i)===j), yildizTah=()=>{ const d=gecmis.length+G.solve(pos).turns-G.target; return d<=0?3:d===1?2:1; };
  /* --- yerleşim --- */
  function olc(){ const W=tahta.clientWidth||360, H=tahta.clientHeight||420, R=ODA.length, sh=Math.min(176,H/R), ust=(H-sh*R)/2, ow=kis(Math.min(W*.36,sh*1.12),98,190), kx=W-ow-8, o=kis(sh/108,.72,1.34); Y={W,H,sh,ust,ow,kx,mat:kx-30*o,o,satir:j=>ust+ODA.indexOf(j)*sh}; kok.style.setProperty("--ak",o.toFixed(3)); ODA.forEach(j=>{ const e=SAT[j].el; e.style.top=Y.satir(j)+"px"; e.style.height=sh+"px"; SAT[j].oda.style.width=ow+"px"; e.style.setProperty("--kx",kx+"px"); }); }
  const zemin=j=>Y.satir(j)+Y.sh-13*Y.o, koy=(p,x,y,z)=>{ p.x=x; p.y=y; p.b.style.transform="translate("+x.toFixed(1)+"px,"+y.toFixed(1)+"px)"; if(z!=null) p.b.style.zIndex=z; };
  function sirala(j){ const L=kuyruk(j), s=L.filter(i=>secim.has(i)); return s.concat(L.filter(i=>!secim.has(i))); }
  function yerlestir(atla){ ODA.forEach(j=>{ const L=sirala(j), ad=L.length>1?Math.min(62*Y.o,(Y.mat-28)/(L.length-1)):0; L.forEach((i,k)=>{ if(atla&&atla.indexOf(i)>=0) return; koy(P[i],Y.mat-k*ad,zemin(j),20-k); }); }); }
  /* --- çizim --- */
  function ciz(ani){
    tahta.classList.toggle("ani",!!ani&&!U.az()); yerlestir();
    ODA.forEach(j=>{ const L=kuyruk(j), dolu=L.some(i=>secim.has(i)); SAT[j].el.classList.toggle("acik",dolu); SAT[j].el.classList.toggle("bos",!L.length); SAT[j].el.classList.toggle("bekler",L.length>0&&!dolu&&secim.size>0); });
    P.forEach((p,i)=>{ const j=sonra(i), bit=j===undefined; p.b.hidden=bit; if(bit) return; const on=secim.has(i), kalan=route[i].slice(pos[i]+1), ara=kalan.filter(x=>x!==4), bl=(ara.length?ara:kalan.length?[4]:[]); p.b.classList.toggle("on",on); p.b.disabled=mesgul||bitti; p.b.setAttribute("aria-pressed",String(on)); p.b.setAttribute("aria-label",p.ad+", sırada "+AK_ODA[j].ad+(kalan.length?", sonra "+kalan.map(x=>AK_ODA[x].ad).join(", "):""));
      const im=bl.join(); if(p.im!==im){ p.im=im; p.bilet.replaceChildren(...bl.map(x=>h("i",{style:{background:AK_ODA[x].r}},cizgi(AK_ODA[x].ik,14)))); p.bilet.hidden=!bl.length; } });
    turY.textContent=gecmis.length+(bitti?0:1); const y=yildizTah(); yz.forEach((e,k)=>e.classList.toggle("yok",k>=y)); ustE.querySelector(".ak-yildiz").setAttribute("aria-label",y+" yıldız duruyor"); if(y<yildizOnce){ const e=yz[y]; salla(e); const q=orta(e); pat("duman",q[0],q[1],{n:8,guc:120,boy:9,renk:"#fff"}); } yildizOnce=y;
    geriB.disabled=!gecmis.length||mesgul||bitti; ipB.disabled=!ipucuVar||mesgul||bitti; ilB.disabled=!secim.size||mesgul||bitti;
    const acikta=ODA.filter(j=>kuyruk(j).length&&!kuyruk(j).some(i=>secim.has(i)));
    sozE.textContent=soz||(acikta.length? (acikta.length===1?AK_ODA[acikta[0]].ad+" kapısı boş, birini seç.":"Her kapı için bir hasta seç.") : level<=2&&!gecmis.length?"Yolu uzun olan önce girerse iş çabuk biter.":"Hepsi hazır.");
  }
  /* tek kişinin beklediği kapıda seçim gerekmez */
  const hazirla2=()=>{ secim.clear(); ODA.forEach(j=>{ const L=kuyruk(j); if(L.length===1) secim.add(L[0]); }); };
  function sec(i){ if(mesgul||bitti) return; const j=sonra(i); if(j===undefined) return; soz=""; if(secim.has(i)) secim.delete(i); else { kuyruk(j).forEach(k=>secim.delete(k)); secim.add(i); const p=P[i]; if(!U.az()&&p.govde.animate) p.govde.animate([{transform:"translateY(0)"},{transform:"translateY(-14px) scale(.96,1.05)"},{transform:"translateY(0) scale(1.05,.95)"},{transform:"none"}],{duration:300,easing:"ease-out"}); } SES.tut(); U.titres("sec"); ciz(true); parmak(); }
  function geriAl(){ if(mesgul||bitti||!gecmis.length) return; pos=gecmis.pop(); soz="Son tur geri alındı."; yildizOnce=0; SES.savur(); hazirla2(); ciz(true); yildizOnce=yildizTah(); }
  function ipucu(){ if(mesgul||bitti||!ipucuVar) return; ipucuVar=false; secim=new Set(G.solve(pos).choices); soz="En kısa yol için bu hastalar girsin."; SES.dogru(2); ciz(true); secim.forEach(i=>{ const q=orta(P[i].b); pat("yildiz",q[0],q[1]-20,{n:7,guc:170}); }); }
  const yuru=p=>p.b.classList.add("yuruyor"), dur=p=>p.b.classList.remove("yuruyor");
  async function ilerlet(){
    if(mesgul||bitti||!secim.size) return; mesgul=true; parmakSil(); soz=""; const L=Array.from(secim), once=pos; gecmis.push(once); pos=once.slice(); L.forEach(i=>pos[i]++); [geriB,ipB,ilB].forEach(b=>{ b.disabled=true; }); P.forEach(p=>{ p.b.disabled=true; }); const az=U.az();
    /* 1 · seçilenler aynı anda kapıdan girer */
    SES.savur(); U.titres("orta"); await Promise.all(L.map(i=>{ const p=P[i], j=once[i]===undefined?0:route[i][once[i]], x=Y.kx+Y.ow*.46, y=zemin(j); yuru(p); const a="translate("+p.x+"px,"+p.y+"px)", b="translate("+x+"px,"+y+"px)"; return ucur(p.b,[{transform:a,opacity:1},{transform:b,opacity:1,offset:.8},{transform:b+" scale(.82)",opacity:0}],az?0:470,"cubic-bezier(.4,.1,.4,1)").then(()=>{ dur(p); p.b.style.opacity="0"; p.x=x; p.y=y; p.b.style.transform=b; dene(()=>p.b.getAnimations().forEach(z=>z.cancel())); const O=SAT[j]; O.el.classList.remove("acik"); O.oda.classList.add("calis"); const q=orta(O.oda); if(j===4){ pat("yildiz",q[0],q[1],{n:14,guc:240}); pat("konfeti",q[0],q[1],{n:12,guc:260,renk:["#FFC531","#7A5CFF","#FF6B57","#2FBF71","#fff"]}); SES.dogru(gecmis.length); } else { pat("nokta",q[0],q[1],{n:9,guc:170,boy:6,renk:[AK_ODA[j].r,"#fff"]}); } }); })); if(!kok.isConnected) return; SES.metal();
    await bekle(az?0:230); ODA.forEach(j=>SAT[j].oda.classList.remove("calis")); if(!kok.isConnected) return;
    /* 2 · sıradaki kapının kuyruğuna geçerler; kalanlar öne kayar */
    hazirla2(); const devam=L.filter(i=>sonra(i)!==undefined); tahta.classList.toggle("ani",!az); yerlestir(devam);
    const H2=devam.map(i=>{ const j=sonra(i), S=sirala(j), k=S.indexOf(i), ad=S.length>1?Math.min(62*Y.o,(Y.mat-28)/(S.length-1)):0; return {i,x:Y.mat-k*ad,y:zemin(j),z:20-k}; });
    await Promise.all(H2.map(q=>{ const p=P[q.i], a="translate("+(Y.kx+6)+"px,"+p.y+"px)", m="translate("+(Y.kx-22)+"px,"+p.y+"px)", m2="translate("+(Y.kx-22)+"px,"+q.y+"px)", b="translate("+q.x+"px,"+q.y+"px)"; p.b.style.opacity=""; p.b.style.zIndex=q.z; yuru(p); return ucur(p.b,[{transform:a+" scale(.82)",opacity:0},{transform:m,opacity:1,offset:.2},{transform:m2,opacity:1,offset:.68},{transform:b,opacity:1}],az?0:640,"cubic-bezier(.4,.1,.4,1)").then(()=>{ dur(p); koy(p,q.x,q.y,q.z); dene(()=>p.b.getAnimations().forEach(z=>z.cancel())); }); })); if(!kok.isConnected) return;
    L.forEach(i=>{ if(sonra(i)===undefined){ P[i].b.hidden=true; } }); mesgul=false;
    if(route.every((r,i)=>sonra(i)===undefined)){ ciz(); son(); return; }
    const y=yildizTah(); if(y<yildizOnce) soz=y===2?"Bir tur fazladan gitti. İstersen geri al.":"Daha kısa bir yol vardı. Geri alıp deneyebilirsin."; ciz(true); parmak();
  }
  /* --- öğretme: ilk bölümde parmak önce hastayı, sonra düğmeyi gösterir --- */
  const parmakSil=()=>{ if(parm){ parm.remove(); parm=null; } };
  function parmak(){ parmakSil(); if(level!==1||bitti||mesgul||gecmis.length>1) return; const j=ODA.find(q=>kuyruk(q).length>1&&!kuyruk(q).some(i=>secim.has(i))); let e=null; if(j!=null){ const L=kuyruk(j).sort((a,b)=>route[b].length-route[a].length); e=P[L[0]].govde; } else if(gecmis.length<1) e=ilB; if(!e) return; const q=orta(e), r=kok.getBoundingClientRect(); parm=h("div",{class:"mo-parmak ak-parmak","aria-hidden":"true",style:{left:(q[0]-r.left)+"px",top:(q[1]-r.top)+"px"}},cizim("0 0 64 72",EL_ISARET,{b:58,g:65})); kok.append(parm); if(!U.az()&&parm.animate) parm.animate([{transform:"translate(8px,10px) scale(1)"},{transform:"translate(0,0) scale(.86)",offset:.35},{transform:"translate(8px,10px) scale(1)"}],{duration:1100,iterations:Infinity,easing:"ease-in-out"}); }
  /* --- sonuç --- */
  function son(){
    bitti=true; const fark=gecmis.length-G.target, y=fark===0?3:fark===1?2:1, puan=Math.round(1000*G.target/gecmis.length)+y*100+level*10; let mesaj=""; try{ mesaj=finish(y,puan)||""; }catch(e){ console.warn("hasta akışı",e); }
    const st=[0,1,2].map(i=>h("span",{class:"mo-yz y"+i},resimli("yildizBos",i===1?96:76,"yildizBos"))), hp=String(mesaj).split(" · ").filter(Boolean).map(t=>/inci/.test(t)?odulHap("inci",t):h("span",{class:"ks-hap"},mik("sure",22),h("b",null,t)));
    const ek=h("div",{class:"ak-son"}, h("div",{class:"mo-isin","aria-hidden":"true"}), h("div",{class:"mo-yildizlar",role:"img","aria-label":y+" yıldız"},st), h("h2",null,fark===0?"Kusursuz akış!":fark===1?"Çok iyi!":"Herkes tedavi oldu"), h("p",null,n+" hasta, "+gecmis.length+" turda evine döndü."+(fark>0?" En kısa yol "+G.target+" turdu.":"")), h("div",{class:"ak-yuzler","aria-hidden":"true"},P.map(p=>yuz({ad:p.ad,g:p.g,yas:AK_YAS[p.ad]||30,ruh:"mutlu",b:54}))), h("div",{class:"ks-haplar buyuk"},hp.concat([h("span",{class:"ks-hap"},U.ikR("kupa",24),h("b",null,puan+" puan"+(puan>best&&best?" · rekor":"")))])),
      h("div",{class:"ak-sdg"}, U.tb({t:"Tekneye dön",renk:"beyaz",tikla:()=>exit()}), durum.sonraki?U.tb({t:"Sonraki bölüm",renk:"sari",son:U.ik("ileri",22),tikla:()=>durum.sonraki()}):null)); kok.append(ek); kok.append(FX.el);
    for(let i=0;i<y;i++) setTimeout(()=>{ if(!kok.isConnected) return; st[i].replaceChildren(resimli("yildiz",i===1?96:76,"yildiz")); st[i].classList.add("on"); SES.yildiz(i); U.titres("orta"); const q=orta(st[i]); pat("yildiz",q[0],q[1],{n:14,guc:280,boy:8}); pat("halka",q[0],q[1],{boy:32,renk:"#FFE79A"}); },U.az()?0:260+i*320);
    setTimeout(()=>{ if(kok.isConnected&&y===3){ const q=orta(ek); pat("konfeti",q[0],q[1]*.7,{n:50,guc:520,omur:1.3,renk:["#FFC531","#7A5CFF","#FF6B57","#2FBF71","#fff"]}); } },U.az()?0:1250); requestAnimationFrame(()=>dene(()=>{ const b=ek.querySelector(".tb.sari")||ek.querySelector(".tb"); b.focus({preventScroll:true}); }));
  }
  const yenile=()=>{ if(!kok.isConnected){ removeEventListener("resize",yenile); return; } olc(); if(!mesgul){ tahta.classList.remove("ani"); yerlestir(); parmak(); } }; addEventListener("resize",yenile);
  olc(); hazirla2(); ciz(); setTimeout(()=>{ if(kok.isConnected){ olc(); ciz(); parmak(); } },60); return kok;
}

/* ------------------------------------------------------------------ */
/* GEZİCİ KLİNİK (k52Hub): tekne, seferler, geliştirme, görevler        */
/* ------------------------------------------------------------------ */
/* Tam sayfa: üstte deniz (düz katmanlar arasında 3B tekne), altta tek işli panel. İnci yalnız burada görünür.
   Süre, inci, hasta ve jeton hesapları oyun.js'teki k52* işlevlerindedir. */
SES.korna=()=>{ ton(174,0,.36,"sawtooth",.05); ton(220,0,.36,"sawtooth",.04); ton(174,.46,.7,"sawtooth",.055,165); ton(220,.46,.7,"sawtooth",.045,208); };
SES.inci=i=>{ ton(1175*Math.pow(2,(GAM[i%6])/12),0,.16,"sine",.07); ton(2350*Math.pow(2,(GAM[i%6])/12),.02,.12,"sine",.03); };
const TK_K='stroke="#1E4557" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"';
const cam3=(x,y,b)=>'<g transform="translate('+x+' '+y+') scale('+(b||1)+')"><rect x="-3" y="-9" width="6" height="11" rx="2" fill="#7A4E2D"/><path d="M-17-6 0-34 17-6Z" fill="#1E8F63"/><path d="M-13-20 0-46 13-20Z" fill="#2CB37A"/></g>';
const ev3=(x,y,r,b,isik)=>'<g transform="translate('+x+' '+y+') scale('+(b||1)+')"><rect x="-13" y="-19" width="26" height="20" rx="2" fill="#FFFDF4" '+TK_K+'/><path d="M-18-18 0-34 18-18Z" fill="'+r+'" '+TK_K+'/><rect x="-8" y="-13" width="7" height="7" rx="1.500" fill="'+(isik?"#FFD75A":"#6CC5E8")+'"/><rect x="3" y="-12" width="7" height="13" rx="1.500" fill="#8A5A34"/></g>';
const palm=(x,y,b)=>'<g transform="translate('+x+' '+y+') scale('+(b||1)+')"><path d="M0 2C1-14 5-24 10-32" fill="none" stroke="#9A6A3C" stroke-width="5" stroke-linecap="round"/><path d="M10-32c-8-8-20-6-25 2 9-3 17-2 25-2ZM10-32c0-11 10-18 21-14-9 3-14 8-21 14ZM10-32c9-4 20 0 22 10-8-5-14-8-22-10ZM10-32c-9 0-16 8-14 18 4-8 8-13 14-18Z" fill="#2CB37A" stroke="#157A50" stroke-width="1.400" stroke-linejoin="round"/></g>';
/* altı durak: ufuk çizgisi y=150 */
const TK_ADA=[
  '<path d="M20 150C40 108 90 84 142 88c44 3 60 24 104 24 40 0 70 14 94 38Z" fill="#7CCB6B"/><path d="M20 150c30-22 76-30 128-24 60 7 130 2 192 24Z" fill="#F2D9A0"/><path d="M110 92 118 22h26l10 70Z" fill="#fff" '+TK_K+'/><path d="M116 40h30l2 15h-34ZM112 72h38l2 14h-42Z" fill="#F0604F"/><rect x="112" y="14" width="38" height="8" rx="3" fill="#1E4557"/><rect x="119" y="0" width="24" height="15" rx="3" fill="#FFE07A" '+TK_K+'/><path d="M114 1 131-13 148 1Z" fill="#F0604F" '+TK_K+'/>'+ev3(214,126,"#F0604F",1)+ev3(256,132,"#2F9BFF",.86)+ev3(82,122,"#F5A91C",.8),
  '<path d="M10 150C30 92 90 64 160 76c60 10 90 2 130 24 30 16 50 32 60 50Z" fill="#59B878"/><path d="M10 150c50-24 110-26 170-20 70 6 120 4 170 20Z" fill="#EBCB8E"/>'+cam3(60,112,1.1)+cam3(92,98,1.3)+cam3(130,92,1.2)+cam3(292,116,1.15)+cam3(322,130,.95)+cam3(262,106,1.05)+'<rect x="172" y="84" width="62" height="42" rx="3" fill="#FFFDF4" '+TK_K+'/><path d="M164 86 203 58l39 28Z" fill="#F0604F" '+TK_K+'/><rect x="196" y="104" width="15" height="22" rx="3" fill="#8A5A34"/><rect x="179" y="96" width="11" height="11" rx="2" fill="#6CC5E8"/><rect x="217" y="96" width="11" height="11" rx="2" fill="#6CC5E8"/><circle cx="203" cy="76" r="6" fill="#FFE07A" '+TK_K+'/><path d="M203 58V38" '+TK_K+'/><path d="M203 38l17 5-17 6Z" fill="#F0604F"/>',
  '<path d="M60 150c10-34 60-56 124-56s124 22 138 56Z" fill="#F6E2B0"/><path d="M96 142c14-30 48-44 92-44s80 16 92 44Z" fill="#8AD47C"/>'+palm(116,140,1.25)+palm(276,142,1.15)+palm(256,132,.85)+'<rect x="164" y="88" width="50" height="38" rx="3" fill="#fff" '+TK_K+'/><path d="M156 90 189 64l33 26Z" fill="#7A5CFF" '+TK_K+'/><rect x="181" y="106" width="15" height="20" rx="3" fill="#8A5A34"/><circle cx="189" cy="82" r="5.500" fill="#FFE07A" '+TK_K+'/><path d="M84 146c2-12 20-14 24-3-6 7-18 8-24 3Z" fill="#FFB9CC" '+TK_K+'/><path d="M90 143l5-8M96 145l2-10M102 144l-2-9" stroke="#D94F8C" stroke-width="1.600" stroke-linecap="round"/>',
  '<path d="M12 150c4-50 34-88 74-84 30 4 36 32 62 36 50 6 120-2 200 48Z" fill="#E98A62"/><path d="M12 150c10-30 34-52 66-48-16 12-20 30-18 48ZM100 150c4-22 20-34 44-34-10 10-12 22-10 34Z" fill="#CF6B47" opacity=".7"/><path d="M140 150c40-22 120-22 206 0Z" fill="#F6D9A0"/>'+[[176,"#F0604F"],[222,"#12A594"],[268,"#F5A91C"]].map(q=>'<path d="M'+(q[0]-15)+' 118v28M'+(q[0]+15)+' 118v28" '+TK_K+'/><path d="M'+(q[0]-20)+' 118l6-17h28l6 17Z" fill="'+q[1]+'" '+TK_K+'/><path d="M'+(q[0]-7)+' 101h7l1 17h-10ZM'+(q[0]+7)+' 101h7l6 17h-10Z" fill="#fff"/><rect x="'+(q[0]-16)+'" y="131" width="32" height="13" rx="3" fill="#fff" '+TK_K+'/>').join("")+ev3(74,72,"#FFC531",.9),
  '<path d="M0 150v-34h132l12 14h256v20Z" fill="#3A4F86"/><rect x="24" y="66" width="54" height="52" rx="3" fill="#4C64A6" '+TK_K+'/><rect x="88" y="82" width="40" height="36" rx="3" fill="#5B74BA" '+TK_K+'/>'+[[33,76],[47,76],[61,76],[33,92],[61,92],[96,92],[110,92]].map(q=>'<rect x="'+q[0]+'" y="'+q[1]+'" width="8" height="8" rx="1.500" fill="#FFD75A"/>').join("")+'<path d="M176 130V44M176 52h72M176 44l66 8M232 52v26" fill="none" stroke="#F5A91C" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"/><rect x="220" y="78" width="26" height="17" rx="3" fill="#F0604F" '+TK_K+'/><circle cx="320" cy="88" r="36" fill="none" stroke="#C9D3FF" stroke-width="4"/><path d="M320 52v72M284 88h72M295 63l50 50M345 63l-50 50M302 132l18-44 18 44" stroke="#C9D3FF" stroke-width="3" fill="none"/>'+[[320,52],[345,63],[356,88],[345,113],[320,124],[295,113],[284,88],[295,63]].map((q,i)=>'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="5.500" fill="'+(i%2?"#FFC531":"#FF7EB6")+'"/>').join("")+'<path d="M8 116h380" stroke="#FFD75A" stroke-width="2.500" stroke-dasharray="1 16" stroke-linecap="round"/>',
  '<path d="M18 150c8-28 40-44 74-40 26 4 34 22 40 40Z" fill="#35618F"/><path d="M148 150c6-44 36-70 70-64 34 6 42 40 48 64Z" fill="#2C5480"/><path d="M280 150c6-22 28-34 54-30 22 4 32 16 36 30Z" fill="#3B6B9B"/>'+ev3(82,122,"#F0604F",.86,1)+ev3(206,100,"#7A5CFF",.95,1)+ev3(232,122,"#F5A91C",.8,1)+ev3(326,132,"#12A594",.78,1)+palm(54,126,.8)+palm(176,128,.95)+palm(352,138,.7)
];
/* dalga katmanı: kesintisiz yinelenen tepe, renk gökyüzüne göre */
const TK_SU={gun:["#7FDCE6","#3FC0CF","#1FA6BA","#0E8CA3"],aksam:["#EDB0A4","#C88399","#8A6CA8","#5E559A"],gece:["#3E6AA0","#2C5488","#1E4376","#122C54"]};
const dalgaUri=(r,a)=>'url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="74" viewBox="0 0 120 74" preserveAspectRatio="none"><path d="M0 14C15 3 45 3 60 14S105 25 120 14V74H0Z" fill="'+r+'"/><path d="M0 14C15 3 45 3 60 14S105 25 120 14" fill="none" stroke="#fff" stroke-opacity="'+a+'" stroke-width="3.500"/></svg>')+'")';
const TK_GOK=["gun","gun","gun","aksam","gece","gece"], TK_UPIK=[["motor","mavi"],["koltuk","tea"],["dumen","mor"],["dalgic","pembe"]], TK_UPAC=["Seferler daha çabuk biter.","Her seferde daha çok hasta.","Tekne peş peşe sefere çıkar.","Her seferde daha çok inci."];
const inciHap=(n,s)=>h("span",{class:"tk-inci"+(s?" "+s:"")},U.ikR("inci",22),h("b",null,A.fmt(n)));
/* ---- 3B tekne: kilden gövde, Dişçik kaptan ---- */
function tekneKur(kap,kopuk){
  if(!M||!window.THREE) return null; const T=window.THREE, H=dene(()=>M.yerles(kap,{tur:"maskot",evre:evre(),ruh:"mutlu",boy:2.62,orta:1.02,en:4.55,egim:.30,golge:false}),null); if(!H) return null;
  const G=new T.Group(), sal=new T.Group(), kad=dene(()=>M.kademe(),2), sade=kad===0, ince=sade?1.45:1; G.add(sal);
  const gov=M.geo("mo-tekne",()=>{ const K=new M.Kil(), ko="#174A68"; K.kutu(ko,2.62,.66,1.14,.27,-.08,0,0).elips(ko,.82,.38,.50,1.26,.05,0,{k:.28}).elips(ko,.44,.34,.52,-1.30,.02,0,{k:.22}).kutu("#E9B878",2.46,.44,.84,.10,-.02,.42,0,{cik:1,k:.03,pur:.7,cila:.2}).elips("#E9B878",.52,.26,.30,1.16,.44,0,{cik:1,k:.08,pur:.7,cila:.2}).kutu("#ffffff",6,.075,4,.01,0,.225,0,{boya:1,k:.014}).kutu("#F0604F",6,.6,4,.01,0,-.40,0,{boya:1,k:.014});
    K.kutu("#ffffff",1.30,.62,.78,.13,-.50,.50,0,{k:.02,pur:.3}).kutu("#12B5A0",1.50,.12,.96,.055,-.50,.87,0,{k:.008}).kutu("#ffffff",.60,.44,.60,.11,-.26,1.12,0,{k:.02,pur:.3}).kutu("#12B5A0",.76,.11,.76,.05,-.26,1.38,0,{k:.008}).sil("#F0604F",.155,.60,.045,-.90,1.16,0,{k:.02}).kutu("#ffffff",.5,.12,.5,.01,-.90,1.24,0,{boya:1,k:.012}).sil("#17323F",.105,.22,.02,-.90,1.47,0,{cik:1,k:.012});
    [.62,-1.22].forEach(x=>K.halka("#ffffff",.125,.046,x,.02,.575,{don:[Math.PI/2,0,0],k:.006}).halka("#F0604F",.125,.048,x,.02,.575,{don:[Math.PI/2,0,0],boya:1,k:.006}).kutu("#ffffff",.07,.5,.3,.01,x,.02,.62,{boya:1,k:.01}));
    K.kapsul("#ffffff",[1.66,.30,0],[1.74,.98,0],.026,.020,{k:.02}); return K.bitir(.044*ince,{golge:.16}); });
  const ek=M.geo("mo-tekne-ek",()=>{ const Q=new M.Montaj(), s=new T.Shape(); s.moveTo(0,.20); s.bezierCurveTo(-.12,.32,-.36,.30,-.33,.02); s.bezierCurveTo(-.30,-.12,-.25,-.16,-.23,-.28); s.bezierCurveTo(-.21,-.42,-.08,-.42,-.07,-.24); s.bezierCurveTo(-.05,-.13,.05,-.13,.07,-.24); s.bezierCurveTo(.08,-.42,.21,-.42,.23,-.28); s.bezierCurveTo(.25,-.16,.30,-.12,.33,.02); s.bezierCurveTo(.36,.30,.12,.32,0,.20); const g=new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:3,curveSegments:8}); [1,-1].forEach(z=>Q.ekle(g,"#ffffff",[-.30,.045,z*.545],[.36,.36,z*.6],null,{pur:.25,cila:1}));
    /* lombozlar ve içeriden bakan hastalar */
    const TN=["#F8CDA6","#D29A6C","#FFE0C7"], SC=["#4B3024","#20222B","#B77B42"]; [-.94,-.60,-.26].forEach((x,i)=>{ Q.ekle(new T.CylinderGeometry(.125,.125,.03,26),"#173A4C",[x,.54,.385],1,[Math.PI/2,0,0],{pur:.12,cila:1}).ekle(new T.TorusGeometry(.130,.026,10,30),"#FFC531",[x,.54,.402],1,null,{pur:.25,met:.45,cila:1}).ekle(new T.SphereGeometry(.082,18,12),SC[i],[x,.548,.396],[1,1.02,.30],null,{pur:.6}).ekle(new T.SphereGeometry(.068,18,12),TN[i],[x,.522,.402],[1,1.02,.42],null,{pur:.5}); [-.024,.024].forEach(e=>Q.ekle(new T.SphereGeometry(.0105,8,6),"#1B2B3A",[x+e,.532,.431],1,null,{pur:.2})); });
    Q.kutu("#173A4C",.40,.17,.03,-.26,1.15,.302,{r:.012,pur:.12,cila:1}).kutu("#173A4C",.03,.17,.38,.050,1.15,0,{r:.012,pur:.12,cila:1}).kutu("#ffffff",.022,.17,.036,-.26,1.15,.304,{r:.006}).kutu("#8A5A34",.20,.40,.03,.02,.44,.385,{r:.012,pur:.6}).ekle(new T.SphereGeometry(.018,10,8),"#FFC531",[.085,.44,.405],1,null,{pur:.2,met:.5}); return Q.bitir(); });
  const bay=M.geo("mo-tekne-bayrak",()=>new M.Montaj().kutu("#F0604F",.36,.22,.022,.19,0,0,{r:.01,pur:.6}).kutu("#ffffff",.10,.045,.030,.19,0,0,{r:.005}).kutu("#ffffff",.045,.12,.030,.19,0,0,{r:.005}).bitir()), isk=M.geo("mo-iskele",()=>{ const Q=new M.Montaj(); for(let i=0;i<9;i++) Q.kutu(i%2?"#C98F55":"#D9A268",.235,.075,1.5,-1.0+i*.245,.10+(i%3)*.004,0,{r:.02,pur:.8,cila:.1}); [[-1.0,.62],[-1.0,-.62],[.96,.62],[.96,-.62]].forEach(q=>Q.ekle(new T.CylinderGeometry(.075,.085,1.1,14),"#8A5A34",[q[0],-.10,q[1]],1,null,{pur:.85,cila:.05}).ekle(new T.SphereGeometry(.082,14,9),"#ffffff",[q[0],.46,q[1]],[1,.6,1],null,{pur:.6})); Q.ekle(new T.CylinderGeometry(.035,.035,1.05,10),"#17323F",[.62,.62,-.60],1,null,{pur:.4}).ekle(new T.SphereGeometry(.105,18,12),"#FFE07A",[.62,1.20,-.60],1,null,{pur:.3,isi:1.6}); return Q.bitir(); });
  const kep=M.geo("mo-kaptan",()=>new M.Kil().sil("#1F3A63",.345,.15,.04,0,1.425,-.02,{pur:.7,cila:.1}).elips("#ffffff",.430,.150,.410,0,1.575,-.05,{k:.03,pur:.7,cila:.1}).elips("#13263E",.255,.036,.17,0,1.372,.300,{don:[.30,0,0],k:.008,pur:.18}).kure("#FFC531",.060,0,1.445,.330,{k:.008,pur:.25,met:.4}).bitir(.026*ince,{golge:.08}));
  const mal=M.kilMal({yansi:1,sade}), malB=M.kilMal({cift:true,sade}), ag=(g,m)=>new T.Mesh(g,m||mal); sal.add(ag(gov),ag(ek)); const bayK=new T.Group(); bayK.position.set(1.735,.86,0); bayK.add(ag(bay,malB)); sal.add(bayK); const iskK=new T.Group(); iskK.position.set(-2.30,-.02,-1.05); iskK.add(ag(isk)); G.add(iskK);
  const D=H.nesne; sal.add(D.kok); D.kok.position.set(.74,.20,.06); D.boyH=D.boy=.60; D.aci=.36; dene(()=>{ D.aks.children.forEach(c=>{ if(["kep","tac","noel","fiyonk"].indexOf(c.name)>=0) c.visible=false; }); const m=ag(kep); m.name="kep"; D.aks.add(m); });
  const san=dene(()=>M.sandikYap(2,sade),null); let sanK=null; if(san){ sanK=new T.Group(); sanK.scale.setScalar(.40); sanK.position.set(1.18,.20,.14); sanK.rotation.y=-.5; sanK.add(san.kok); sal.add(sanK); sanK.visible=false; }
  G.rotation.y=-.36; let t=0, faz="idle", gx=0, gxH=0, sl=0, kop=0, gir=U.az()?0:-4.6; const NV=new T.Vector3(), nokta=(x,y,z)=>{ NV.set(x,y,z); sal.localToWorld(NV); NV.project(H.kamera); return [(NV.x+1)/2*kap.clientWidth,(1-NV.y)/2*kap.clientHeight]; }; const E={kok:G,tik(dt){ t+=dt; gir+=(0-gir)*Math.min(1,dt*3.2); G.position.x=-.10+gir; const a=U.az()?0:1, g=faz==="sailing"?1:0; sl+=(g-sl)*Math.min(1,dt*1.8); sal.rotation.z=a*(Math.sin(t*(1.25+sl*.9))*(.030+sl*.018))+sl*.035; sal.rotation.x=a*Math.sin(t*.95+1)*.028; sal.position.y=a*Math.sin(t*1.25+.6)*(.030+sl*.02); bayK.rotation.y=a*Math.sin(t*(5+sl*4))*.28-.2; gx+=(gxH-gx)*Math.min(1,dt*(gxH<gx?1.3:2.2)); iskK.position.x=-2.30+gx; iskK.visible=gx>-5.4; if(san&&sanK.visible) san.tik(dt); if(sl>.5&&a&&kopuk&&(kop+=dt)>.10){ kop=0; kopuk(nokta(1.36,-.10,.60),nokta(-1.52,-.12,.46)); } }, birak(){ mal.dispose(); malB.dispose(); san&&san.birak(); } }; H.ekle(E);
  return {H,D,faz(f,hemen){ faz=f; gxH=f==="sailing"?-6:0; if(hemen){ gx=gxH; sl=f==="sailing"?1:0; } if(sanK) sanK.visible=f==="ready"; if(san&&f==="ready") san.kapa(); D.ruh(f==="ready"?"coskulu":"mutlu"); }, ac(){ san&&san.acil(); H.patlat("yildiz",{x:1.0,y:.9,z:.7,n:30}); }, yap:a=>dene(()=>D.yap(a)), birak(){ dene(()=>H.birak()); }};
}
/* ------------------------------------------------------------------ */
let TK=null;
function tekneAc(view,refresh){
  if(TK) return TK; view=view||{}; const tazele=()=>dene(()=>refresh&&refresh()), R=A.K52_ROUTES, tier0=A.k52CityTier(); let acik=true, oyunda=false, V=null, sayac=0, faz="", geriSil=null, FXraf=0, sozT=0, adet=1, secili=sonAcik(), mujde=null; const FX=parcaciklar();
  function sonAcik(){ const d=A.k52Read(); return d.job?d.job.id:R.reduce((i,r,k)=>d.served>=r[1]?k:i,0); }
  const don=()=>{ if(FXraf) return; let s=performance.now(); const f=t=>{ const dt=Math.min(.05,Math.max(0,(t-s)/1000)); s=t; FX.kare(dt); if(acik&&FX.canli) FXraf=requestAnimationFrame(f); else { FXraf=0; FX.kare(0); } }; FXraf=requestAnimationFrame(f); }, pat=(a,x,y,o)=>{ FX.at(a,x,y,o); don(); };
  const vit=h("div",{class:"tk-vit mk-kap","aria-hidden":"true"}), adaK=h("div",{class:"tk-ada","aria-hidden":"true"}), dalga=s=>h("i",{class:"tk-dalga "+s}), soz=h("div",{class:"tk-soz",role:"status","aria-live":"polite",hidden:true});
  const sahneK=h("div",{class:"tk-sahne"}, h("i",{class:"tk-gunes"}), h("i",{class:"tk-yildizlar"}), h("i",{class:"tk-bulut b1"}), h("i",{class:"tk-bulut b2"}), h("i",{class:"tk-bulut b3"}), adaK, h("i",{class:"tk-deniz"}), dalga("d0"), dalga("d1"), vit, dalga("d2"), dalga("d3"), h("button",{type:"button",class:"tk-dokun","aria-label":"Dişçik'e dokun",onclick:()=>{ if(V){ V.yap(sec1(["selam","zipla","gidik"])); U.titres("hafif"); } SES.korna(); }}), soz);
  const inciY=h("b",null,A.fmt(A.k52Read().gems)), inciP=h("span",{class:"tk-inci","aria-label":"İncilerin"},U.ikR("inci",24),inciY), baslik=h("h2",null,"Gezici klinik"), solB=U.yd("kapat","Kapat",()=>geri(),{b:24}), ust=h("header",{class:"tk-ust"},solB,baslik,inciP);
  const yanD=(ik,renk,ad,f)=>{ const n=h("i",{class:"nokta bos",hidden:true}), b=h("button",{type:"button",class:"tk-yd r-"+renk,onclick:()=>{ U.titres("sec"); f(); }},h("span",null,mik(ik,28)),h("small",null,ad),n); b.nokta=v=>{ n.hidden=!v; }; return b; };
  const gelB=yanD("motor","mavi","Geliştir",()=>gelistir()), gorB=yanD("hedef","mercan","Görevler",()=>gorevler()), panel=h("section",{class:"tk-panel"}), oyunK=h("div",{class:"tk-oyun",hidden:true});
  const kok=h("div",{class:"modal k52-hub tk",role:"dialog","aria-modal":"true","aria-label":"Gezici klinik",tabindex:"-1"}, sahneK, h("div",{class:"tk-yan"},gelB,gorB), panel, oyunK, ust, FX.el), at=kok.remove.bind(kok);
  const soyle=(t,ms)=>{ clearTimeout(sozT); soz.textContent=t; soz.hidden=!t; if(t) sozT=setTimeout(()=>{ soz.hidden=true; },ms||3600); };
  const sureYaz=ms=>{ const s=Math.ceil(Math.max(0,ms)/1000); return s>=3600?Math.floor(s/3600)+" sa "+(Math.floor(s/60)%60?Math.floor(s/60)%60+" dk":""):s>=60?Math.floor(s/60)+" dk"+(s%60?" "+String(s%60).padStart(2,"0")+" sn":""):s+" sn"; };
  const kisaSure=ms=>{ const s=Math.ceil(ms/1000); return s<60?s+" sn":s<3600?Math.round(s/60)+" dk":(Math.round(s/360)/10+"").replace(".",",")+" saat"; };
  function noktalar(){ const d=A.k52Today(); gelB.nokta(A.K52_UP.some((u,i)=>{ const c=u[4][d.up[i]]; return c&&c<=d.gems; })); gorB.nokta(A.k52Daily(d).some((q,i)=>!(d.claims&(1<<i))&&q[1]>=q[2])); }
  function inciYaz(){ const n=A.k52Read().gems, e=Number(inciY.dataset.n||0); inciY.dataset.n=n; if(n>e) U.say(inciY,e,n,500); else inciY.textContent=A.fmt(n); }
  inciY.dataset.n=A.k52Read().gems;
  /* --- sahne: seçilen durak ufukta görünür --- */
  function adaKoy(i){ if(adaK.dataset.i===String(i)) return; adaK.dataset.i=i; adaK.replaceChildren(cizim("0 -20 400 170",TK_ADA[i],{sigdir:"xMidYMax meet"})); kok.classList.remove("gun","aksam","gece"); kok.classList.add(TK_GOK[i]); TK_SU[TK_GOK[i]].forEach((r,k)=>{ const e=sahneK.querySelector(".d"+k); if(e) e.style.backgroundImage=dalgaUri(r,[.35,.3,.55,.4][k]); }); if(!U.az()&&adaK.firstChild.animate) adaK.firstChild.animate([{transform:"translateX(60px)",opacity:0},{transform:"none",opacity:1}],{duration:340,easing:"cubic-bezier(.2,.9,.3,1)"}); }
  const durum=()=>{ const j=A.k52Today().job; return !j?"idle":j.end<=Date.now()?"ready":"sailing"; };
  /* yol: gidiş, muayene, dönüş */
  function yolda(j){ const top=1-Math.max(0,j.end-Date.now())/j.ms, k=top*j.n, no=Math.min(j.n,Math.floor(k)+1), f=kis(k-(no-1),0,1); return {no,f,x:f<.42?f/.42:f<.58?1:1-(f-.58)/.42,ne:f<.42?"Yola çıktık, "+R[j.id][0]+" bizi bekliyor.":f<.58?R[j.id][0]+" kıyısında hastalar muayene oluyor.":"Dönüş yolundayız."}; }
  /* --- panel --- */
  function ciz(ilk){
    if(!acik||oyunda) return; const d=A.k52Today(), yeni=durum(), degisti=yeni!==faz; faz=yeni; kok.dataset.faz=faz; const i=d.job?d.job.id:secili; adaKoy(i); noktalar(); if(V&&degisti) V.faz(faz,ilk);
    panel.replaceChildren(...(faz==="idle"?bosta(d):faz==="sailing"?seferde(d):dondu(d)).filter(Boolean)); if(faz==="idle") kaydirSec(ilk);
    if(!U.az()&&panel.animate&&degisti&&!ilk) panel.animate([{transform:"translateY(26px)",opacity:.4},{transform:"none",opacity:1}],{duration:260,easing:"cubic-bezier(.2,1.1,.3,1)"});
    clearInterval(sayac); if(faz==="sailing") sayac=setInterval(saatTik,500);
  }
  const oyunB=(d,sari)=>U.tb({t:sari?"Hastalara bak":h("span",null,"Hasta akışı",h("span",{class:"tk-blm"}," · "+(d.shift+1)+". bölüm")),ad:sari?null:"Hasta akışı, "+(d.shift+1)+". bölüm",renk:sari?"sari":"beyaz",boy:sari?"b":"",gen:true,ik:sari?"stetoskop":"oyun",tikla:()=>oyna()});
  function kart(r,i,d){ const kl=d.served<r[1], b=h("button",{type:"button",class:"tk-rota "+TK_GOK[i]+(i===secili?" on":"")+(kl?" kl":""),"aria-pressed":String(i===secili),"aria-label":r[0]+(kl?", "+(r[1]-d.served)+" hasta sonra açılır":""),onclick:()=>{ if(i===secili) return; U.titres("sec"); SES.tut(); secili=i; adet=1; mujde=null; ciz(); }}, h("span",{class:"r"},cizim("0 -20 400 170",TK_ADA[i],{sigdir:"xMidYMax meet"})), kl?h("span",{class:"k"},U.ik("kilit",22)):null, h("b",null,r[0]), h("small",null,kl?A.fmt(r[1])+" hasta":kisaSure(A.k52Quote(d,i,1).ms))); return b; }
  function kaydirSec(hemen){ const s=panel.querySelector(".tk-rotalar"), o=s&&s.querySelector(".on"); if(o) s.scrollTo({left:o.offsetLeft-(s.clientWidth-o.offsetWidth)/2,behavior:hemen||U.az()?"auto":"smooth"}); }
  function bosta(d){
    const r=R[secili], q=A.k52Quote(d,secili,adet), enCok=1+d.up[2], rota=h("div",{class:"tk-rotalar"},R.map((x,i)=>kart(x,i,d)));
    if(!q) return [h("div",{class:"tk-b"},h("h3",null,r[0]),h("p",null,r[6])), rota, h("div",{class:"tk-kilit"},U.cubuk(d.served/r[1],"tea"),h("p",null,A.fmt(r[1]-d.served)+" hasta daha taşıyınca açılır.")), U.tb({t:"Açık rotaya dön",renk:"sari",boy:"b",gen:true,tikla:()=>{ secili=sonAcik(); ciz(); }})];
    const say=h("div",{class:"tk-bilgi"}, h("span",null,mik("sure",22),h("b",null,kisaSure(q.ms))), h("span",null,U.ik("insanlar",22),h("b",null,q.passengers+" hasta")), h("span",null,U.ikR("inci",22),h("b",null,q.gems+" inci")));
    const ad=enCok>1?h("div",{class:"tk-adet"},h("span",null,"Peş peşe sefer"),U.yd("eksi","Bir sefer azalt",()=>{ adet=Math.max(1,adet-1); ciz(); },{b:20}),h("b",null,adet),U.yd("arti","Bir sefer ekle",()=>{ adet=Math.min(enCok,adet+1); ciz(); },{b:20})):null; if(ad){ const B=ad.querySelectorAll("button"); B[0].disabled=adet<=1; B[1].disabled=adet>=enCok; }
    return [mujde?h("div",{class:"tk-mujde",role:"status"},U.ikR("yildiz",26),h("span",null,mujde)):h("div",{class:"tk-b"},h("h3",null,d.served?"Nereye gidelim?":"İlk seferine hazır mısın?"),h("p",null,r[6]+" seni bekliyor.")), rota, say, ad, h("div",{class:"tk-dg"},U.tb({t:"Sefere çık",renk:"sari",boy:"b",gen:true,ik:"yol",tikla:()=>yolaCik()}), oyunB(d,false))];
  }
  let S2=null; function seferde(d){
    const j=d.job, saat=h("b",{class:"tk-saat"}), ne=h("p",null), tekne=h("i",{class:"tk-gemi"},cizim("0 0 40 30",'<path d="M3 17h34l-6 10H9Z" fill="#174A68"/><path d="M4 21h32l-1.500 3H6Z" fill="#F0604F"/><rect x="9" y="8" width="17" height="9" rx="2" fill="#fff" '+TK_K+'/><rect x="8" y="5" width="19" height="4" rx="2" fill="#12B5A0"/><rect x="11" y="0" width="5" height="6" rx="1.500" fill="#F0604F"/>',{b:40,g:30})), dolu=h("i",{class:"tk-dolu"}), hat=h("div",{class:"tk-hat",role:"img","aria-label":"Tekne yolda"},h("i",{class:"tk-cizgi"}),dolu,h("span",{class:"tk-uc"},U.ik("ev",20)),h("span",{class:"tk-uc sag"},U.ik("bayrak",20)),tekne); S2={saat,ne,tekne,dolu,j};
    const L=[h("div",{class:"tk-b"},h("h3",null,R[j.id][0]+(j.n>1?" seferi":" yolunda")),ne),hat,h("div",{class:"tk-kalan"},h("small",null,"Dönüşe kalan"),saat),oyunB(d,true),h("p",{class:"tk-dip"},"Bölüm geçtikçe sefer kısalır, inci kazanırsın.")]; saatTik(); return L;
  }
  function saatTik(){ if(!acik) return; const j=A.k52Read().job; if(!j||j.end<=Date.now()){ if(oyunda) return; clearInterval(sayac); if(faz==="sailing"){ ciz(); if(faz==="ready"){ SES.korna(); U.titres("odul"); if(V) V.yap("kutla"); soyle("Karaya vardık!"); tazele(); } } return; } if(!S2||oyunda) return; const y=yolda(j); S2.saat.textContent=sureYaz(j.end-Date.now()); const m=(j.n>1?y.no+". sefer · ":"")+y.ne; if(S2.ne.textContent!==m) S2.ne.textContent=m; S2.tekne.style.left=(9+y.x*82)+"%"; S2.tekne.classList.toggle("ters",y.f>=.58); S2.dolu.style.width=(y.x*82)+"%"; adaK.style.setProperty("--yak",y.x.toFixed(3)); }
  function dondu(d){ const j=d.job; return [h("div",{class:"tk-b orta"},h("h3",null,"Sefer tamam!"),h("p",null,R[j.id][0]+": "+j.passengers+" hasta muayene oldu.")), h("div",{class:"ks-haplar buyuk"},odulHap("inci","+"+j.gems+" inci")), U.tb({t:"Topla",renk:"sari",boy:"b",gen:true,ik:"hediye",tikla:(e,b)=>topla(b)}), oyunB(d,false)]; }
  function yolaCik(){ if(!A.k52Send(secili,adet)) return; mujde=null; adaK.style.setProperty("--yak","0"); SES.korna(); U.titres("orta"); if(V) V.yap("selam"); soyle(sec1(["Demir aldık!","Rüzgâr arkamızda!","Haydi yola!"])); tazele(); ciz(); }
  function topla(b){
    const p=orta(b), r=A.k52Collect(); if(!r) return; const q=orta(inciP), az=U.az(); dene(()=>A.liveCoins()); if(V) V.ac(); U.titres("odul"); pat("yildiz",p[0],p[1]-60,{n:18,guc:320});
    const say=Math.min(10,r.gems); for(let i=0;i<(az?0:say);i++){ const e=h("i",{class:"tk-ucan"},U.ikR("inci",26)); e.style.left=p[0]+"px"; e.style.top=(p[1]-40)+"px"; kok.append(e); const a=(i/say-.5)*150; e.animate([{transform:"translate(-50%,-50%) scale(.3)",opacity:0},{transform:"translate("+(a-13)+"px,-90px) scale(1.15)",opacity:1,offset:.32},{transform:"translate("+(q[0]-p[0]-13)+"px,"+(q[1]-p[1]+27)+"px) scale(.8)",opacity:1}],{duration:720+i*46,easing:"cubic-bezier(.4,0,.5,1)",fill:"forwards"}).onfinish=()=>{ e.remove(); SES.inci(i); if(!i) inciYaz(); }; } if(az||!say) inciYaz(); else setTimeout(()=>{ if(acik&&Number(inciY.dataset.n)!==A.k52Read().gems) inciYaz(); },950);
    tazele(); if(r.newRoutes.length){ secili=R.findIndex(x=>x[0]===r.newRoutes[0]); mujde="Yeni durak açıldı: "+r.newRoutes.join(", "); } else secili=r.id; adet=1;
    setTimeout(()=>{ if(!acik) return; ciz(); if(r.newRoutes.length) SES.yildiz(1); if(r.coins){ const t=A.K52_TOWN[r.now]; dene(()=>A.sfx("up")); U.kutu({im:h("div",{class:"tk-yapi"},yapiRes(r.now,120)),baslik:t[1]+" açıldı!",metin:"Taşıdığın hastalar sayesinde kıyıya yeni bir yer kuruldu.",ic:h("div",{class:"ks-haplar buyuk"},odulHap("jeton","+"+A.fmt(r.coins))),kapanir:true,kapatYok:true,dugmeler:[{t:"Harika",renk:"sari"}]}); } },az?0:900);
  }
  /* --- hasta akışı --- */
  function oyna(){
    oyunda=true; clearInterval(sayac); const d=A.k52Today(), level=d.shift+1; if(V){ V.birak(); V=null; } kok.classList.add("oyunda"); oyunK.hidden=false; baslik.textContent="Hasta akışı"; solB.replaceChildren(U.ik("geri",24)); solB.setAttribute("aria-label","Tekneye dön");
    A.k52Shift(oyunK,{level,best:d.best,sonraki:()=>oyna()},(y,p)=>{ const m=A.k52Win(level,y,p); inciYaz(); noktalar(); tazele(); return m; },()=>oyundanCik());
  }
  function oyundanCik(){ if(!oyunda) return; oyunda=false; oyunK.hidden=true; oyunK.replaceChildren(); kok.classList.remove("oyunda"); baslik.textContent="Gezici klinik"; solB.replaceChildren(U.ik("kapat",24)); solB.setAttribute("aria-label","Kapat"); faz=""; vitKur(); ciz(true); if(V) V.faz(faz,true); }
  /* --- ikinci sayfalar --- */
  function gelistir(){
    const s=U.sayfa({baslik:"Tekneni geliştir",im:mik("motor",26),renk:"mavi",sinif:"tk-sayfa",ust:null}); const yaz=()=>{ const d=A.k52Read(); s.doldur(h("div",{class:"tk-cuz"},h("span",null,"İncilerin"),inciHap(d.gems)), A.K52_UP.map((u,i)=>{ const lv=d.up[i], c=u[4][lv], T=TK_UPIK[i], b=c?h("button",{type:"button",class:"tb k "+(c<=d.gems?"sari":"beyaz"),disabled:c>d.gems,"aria-label":u[1]+" geliştir, "+c+" inci",onclick:e=>{ if((U.cift&&U.cift(e))||!A.k52Upgrade(i)) return; dene(()=>A.sfx("up")); U.titres("odul"); inciYaz(); noktalar(); tazele(); const p=orta(b); yaz(); pat("yildiz",p[0],p[1],{n:16,guc:260}); if(V) V.yap("zipla"); if(faz==="idle") ciz(); }},U.ikR("inci",20),h("span",null,A.fmt(c))):h("span",{class:"tk-tam"},U.ik("tik",18),"Tamam");
        return h("section",{class:"tk-gel r-"+T[1]},h("span",{class:"ikon-kare"},mik(T[0],30)),h("div",{class:"orta"},h("b",null,u[1]),h("p",null,TK_UPAC[i]),h("div",{class:"tk-sev","aria-label":"Seviye "+lv+" / "+u[4].length},u[4].map((_,k)=>h("i",{class:k<lv?"on":""})),h("span",null,c?u[3](lv)+" → "+u[3](lv+1):u[3](lv)))),b); })); }; yaz();
  }
  function yapiRes(i,b){ return cizim("0 0 100 100",[ "", '<path d="M50 96V34" stroke="#1E4557" stroke-width="7" stroke-linecap="round"/><path d="M50 36c0-14 24-14 24 2" fill="none" stroke="#1E4557" stroke-width="6" stroke-linecap="round"/><circle cx="74" cy="46" r="20" fill="#FFE07A" opacity=".4"/><circle cx="74" cy="46" r="10" fill="#FFD23F" '+TK_K+'/><path d="M6 94h88" stroke="#E9B878" stroke-width="9" stroke-linecap="round"/><path d="M20 90V62M34 90V62M17 68h20M17 78h20" stroke="#C98F55" stroke-width="5" stroke-linecap="round"/>', '<path d="M14 92V52h72v40Z" fill="#fff" '+TK_K+'/><path d="M8 52 18 28h64l10 24Z" fill="#FF7EB6" '+TK_K+'/><path d="M31 28h13l-2 24H27ZM56 28h13l5 24H59Z" fill="#fff"/><rect x="24" y="62" width="52" height="16" rx="4" fill="#DDF5F0" '+TK_K+'/><circle cx="50" cy="16" r="11" fill="#FF7EB6" '+TK_K+'/><path d="M44 15c0-6 11-7 12 0s-8 7-8 2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>', '<path d="M24 96 50 44l26 52" fill="none" stroke="#1E4557" stroke-width="6" stroke-linejoin="round"/><circle cx="50" cy="44" r="36" fill="#EAE4FF" '+TK_K+'/><path d="M50 8v72M14 44h72M25 19l50 50M75 19 25 69" stroke="#7A5CFF" stroke-width="3.500"/>'+[[50,8],[75,19],[86,44],[75,69],[50,80],[25,69],[14,44],[25,19]].map((q,k)=>'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="8" fill="'+["#FFC531","#FF6B57","#2FBF71","#2F9BFF"][k%4]+'" '+TK_K+'/>').join("")+'<circle cx="50" cy="44" r="8" fill="#FFC531" '+TK_K+'/>' ][i]||"",{b:b||60,g:b||60}); }
  function gorevler(){
    const s=U.sayfa({baslik:"Görevler",im:"hedef",renk:"mercan",sinif:"tk-sayfa"}), git=f=>{ s.kapat(); kapat(); setTimeout(()=>dene(f),60); }; const yaz=()=>{ const d=A.k52Today(), Q=A.k52Daily(d); s.doldur([].concat(Q.map((q,i)=>{ const al=!!(d.claims&(1<<i)), ok=q[1]>=q[2], n=Math.min(q[1],q[2]); return h("section",{class:"tk-gor"+(al?" bitti":ok?" hazir":"")}, h("div",{class:"orta"},h("b",null,q[0]),h("div",{class:"tk-il"},U.cubuk(n/q[2],ok?"yesil":"tea"),h("span",null,n+"/"+q[2]))), al?h("span",{class:"tk-tam"},U.ik("tik",18),"Alındı"):h("button",{type:"button",class:"tb k "+(ok?"sari":"beyaz"),disabled:!ok,"aria-label":q[0]+", ödül "+q[3]+" inci",onclick:e=>{ const p=orta(e.currentTarget); if(!A.k52Claim(i)) return; SES.inci(2); U.titres("odul"); inciYaz(); noktalar(); tazele(); yaz(); pat("yildiz",p[0],p[1],{n:14,guc:240}); if(faz==="idle") ciz(); }},U.ikR("inci",20),h("span",null,"+"+q[3]))); }), [h("p",{class:"tk-dip"},"Görevler her gece yenilenir."), h("h3",{class:"tk-ara"},"Kıyıda açılacaklar"), h("div",{class:"tk-yapilar"},A.K52_TOWN.slice(1).map((t,i)=>{ const ok=d.served>=t[0]; return h("section",{class:"tk-yp"+(ok?" ok":"")},yapiRes(i+1,64),h("b",null,t[1]),ok?h("span",{class:"tk-tam"},U.ik("tik",16),"Açıldı"):h("small",null,A.fmt(d.served)+"/"+A.fmt(t[0])+" hasta"),ok?null:U.cubuk(d.served/t[0],"sari")); })),
        view.dock?U.tb({t:"İskeleyi gör",renk:"beyaz",ik:"goz",gen:true,tikla:()=>git(()=>view.dock())}):null, A.k52CityTier(d.served)>0&&(view.wheel||dene(()=>A.webglOK(),false))?U.tb({t:"Şehirdeki kıyıya bak",renk:"beyaz",ik:"sehir",gen:true,tikla:()=>git(()=>{ if(view.wheel) view.wheel(); else { A.ISO_STATE.city3d=true; A.k52IskeleyeBak(); A.cityScreen(); } })}):null]).filter(Boolean)); }; yaz();
  }
  /* --- kurulum ve kapanış --- */
  const suYaz=()=>{ if(!acik) return; const y=V&&dene(()=>{ V.H.kamera.updateMatrixWorld(); const p=new window.THREE.Vector3(0,-.13,.55).project(V.H.kamera); return (1-p.y)/2*vit.clientHeight; },0); if(y>40) sahneK.style.setProperty("--su",y.toFixed(0)+"px"); };
  /* seyirde pruva ve kıçtan sıçrayan köpük: sahnenin 2B parçacık katmanında */
  const kopuk=(on,arka)=>{ if(!acik||oyunda) return; const r=vit.getBoundingClientRect(); FX.at("nokta",r.left+on[0],r.top+on[1],{n:3,yon:-1.05,yay:1.2,guc:120,boy:5.5,omur:.6,yuk:26,renk:["#fff","rgba(255,255,255,.8)"]}); pat("nokta",r.left+arka[0],r.top+arka[1],{n:2,yon:-2.5,yay:1,guc:70,boy:6.5,omur:.75,yuk:10,yer:120,renk:["rgba(255,255,255,.85)"]}); };
  function vitKur(){ if(V||!acik) return; V=dene(()=>tekneKur(vit,kopuk),null); suYaz(); requestAnimationFrame(()=>requestAnimationFrame(suYaz)); kok.classList.toggle("duz",!V); if(!V&&!vit.querySelector(".tk-2b")) vit.append(h("span",{class:"tk-2b"},cizim("0 0 200 130",'<path d="M12 78h176l-26 40H40Z" fill="#174A68" '+TK_K+'/><path d="M20 92h160l-7 11H28Z" fill="#F0604F"/><rect x="40" y="42" width="92" height="38" rx="7" fill="#fff" '+TK_K+'/><rect x="34" y="34" width="104" height="11" rx="5" fill="#12B5A0" '+TK_K+'/><rect x="50" y="6" width="20" height="30" rx="4" fill="#F0604F" '+TK_K+'/><g fill="#173A4C" stroke="#FFC531" stroke-width="3"><circle cx="58" cy="61" r="8"/><circle cx="86" cy="61" r="8"/><circle cx="114" cy="61" r="8"/></g><path d="M166 78V34" '+TK_K+'/><path d="M166 34l22 7-22 8Z" fill="#F0604F"/>',{b:260,g:170}))); }
  const vitS=setInterval(()=>{ if(V) ustteTut(vit); },700);
  function geri(){ if(oyunda){ oyundanCik(); return; } kapat(); }
  function kapat(){ if(!acik) return; acik=false; TK=null; clearInterval(sayac); clearInterval(vitS); clearTimeout(sozT); removeEventListener("resize",olcu); geriSil&&geriSil(); cancelAnimationFrame(FXraf); if(V){ V.birak(); V=null; } document.removeEventListener("vitrin:yeniden",yenidenV); dene(()=>{ A.ISO_STATE.uyku=false; }); kok.classList.add("git"); setTimeout(at,U.az()?0:190); tazele(); dene(()=>A.liveCoins()); if(tier0!==A.k52CityTier()&&view.sync) dene(()=>view.sync()); }
  kok.remove=kapat; const geriKur=()=>{ geriSil=U.geri(()=>{ geriKur(); geri(); }); }; const yenidenV=()=>{ V=null; if(!oyunda) vitKur(); }, olcu=()=>setTimeout(suYaz,140);
  TK={el:kok,kapat,get acik(){ return acik; }}; document.body.append(kok); geriKur(); document.addEventListener("vitrin:yeniden",yenidenV); addEventListener("resize",olcu); dene(()=>{ A.ISO_STATE.uyku=true; }); ciz(true); setTimeout(()=>{ if(!acik||oyunda) return; vitKur(); if(V){ V.faz(faz,true); setTimeout(()=>{ if(acik&&V) V.yap(faz==="ready"?"kutla":"selam"); },700); } setTimeout(suYaz,300); },70); requestAnimationFrame(()=>dene(()=>kok.focus({preventScroll:true}))); setTimeout(()=>{ if(acik&&!oyunda) soyle(faz==="ready"?"Karaya vardık!":faz==="sailing"?"Hastalar emin ellerde.":"Kaptan hazır!"); },900); return TK;
}

/* ------------------------------------------------------------------ */
/* OYUNA BAĞLANMA                                                       */
/* ------------------------------------------------------------------ */
(window.TEPSI_EK=window.TEPSI_EK||[]).push(function(api){
  A=api; h=api.h; tanimKoy();
  /* mini oyunlar: iki giriş de (liste ve kariyer görevi) g.fn'i çağrı anında okur */
  dene(()=>A.MINI_GAMES.forEach(g=>{ const eski=g.fn; if(!OYUN[g.k]) return; g.fn=function(){ const r=dene(()=>sahne(g.k),null); return r||eski.apply(this,arguments); }; }));
  A.sar("miniSection",eski=>function(){ const y=dene(()=>bolum({sinif:"panel",gun:false,baslik:"Uygulama"}),null); return y||eski.apply(this,arguments); });
  dene(baglaSorular);
  A.sar("k52Hub",eski=>function(gor,tazele){ try{ tekneAc(gor,tazele); }catch(e){ console.warn("gezici klinik",e); if(TK) dene(()=>TK.kapat()); return eski.apply(this,arguments); } });
  A.sar("k52Shift",eski=>function(kap,durum,finish,exit){ try{ return akisOyna(kap,durum,finish,exit); }catch(e){ console.warn("hasta akışı",e); return eski.apply(this,arguments); } });
});
})();
