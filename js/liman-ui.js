/* =====================================================================
   TEPSİ · LİMAN ARAYÜZÜ                                    TEPSI_UI.liman
   ---------------------------------------------------------------------
   Mavi Liman şubesinin klinik ekranına eklenen parçalar:
   1) Yardımcılar, kayıt (S.ui2.lm)     2) İkonlar ve bayraklar
   3) Kil modeller: tekneler, bölümler, yolcular (tek vitrin çizicisi)
   4) Yolcular ve şikâyetleri           5) Deniz bağı (__c3d.deniz)
   6) Tarife hapı, tarife sayfası       7) Yanaşma haberi
   8) Yolcu karşılama oyunu             9) Yeni liman tanıtımı
   Yalnız Liman'da ve klinik sekmesinde görünür. Deniz bilgisi yoksa
   (__c3d.deniz null) sessizce gizlenir. Jeton yalnız __c3d.bahsis() ile,
   günlük tahsilat sınırının içinden verilir; soru istatistiği (rec) ve XP
   yoktur. Arayüz: calisma/tasarim/02-sozlesme-k55.md. Css öneki: .lm2-
   ===================================================================== */
(function(){
"use strict";
const U=window.TEPSI_UI, M=window.TEPSI_MASKOT; if(!U) return;
const {tb,yd,ik,ikR,cip,sayfa,bildir,titres,ses,az}=U, NS="http://www.w3.org/2000/svg", TAU=Math.PI*2;
let A=null, h=null, T=null;                       // A: köprü · h: öğe kurucu · T: three.js
const dene=(f,y)=>{ try{ return f(); }catch(e){ console.warn("liman",e); return y; } };
const kis=(x,a,b)=>x<a?a:x>b?b:x, ara=(a,b,k)=>a+(b-a)*k, yum=k=>k*k*(3-2*k);
const merkez=el=>{ const r=el.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; };
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
/* son girdi klavye miydi? odak yalnız o zaman düğmeye taşınır: dokunan oyuncu odak çerçevesi görmez */
let KLV=false; addEventListener("keydown",e=>{ if(/^(Tab|Enter| |Arrow.*)$/.test(e.key)) KLV=true; },true); addEventListener("pointerdown",()=>{ KLV=false; },true);
const odakla=(el,yedek)=>requestAnimationFrame(()=>dene(()=>{ const q=KLV?el:yedek||el; if(q&&q.isConnected&&(KLV||yedek)) q.focus({preventScroll:true}); }));
/* tohumlu rastgele: aynı seferin yolcuları her cihazda aynı kişilerdir */
const tohum=t=>{ let s=2166136261; for(const c of String(t||"")){ s^=c.charCodeAt(0); s=Math.imul(s,16777619); } return s>>>0; };
const zar=s=>{ s=s>>>0||1; return ()=>{ s=(Math.imul(s,1664525)+1013904223)>>>0; return s/4294967296; }; };
const sec1=(L,r)=>L[Math.floor((r?r():Math.random())*L.length)%L.length];
const karistir=(L,r)=>{ const a=L.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor((r?r():Math.random())*(i+1)), t=a[i]; a[i]=a[j]; a[j]=t; } return a; };
/* sesler ses.js'ten; gemi düdüğü burada */
const cal=(ad,o)=>dene(()=>{ if(window.TEPSI_SES) TEPSI_SES.cal(ad,o); else ses(ad==="yanlis"?"bad":"ok"); });
function duduk(k){ if(!A.sesAcik) return; dene(()=>{ const C=A.audioCtx(), t=C.currentTime; [[131,.055],[165,.045],[262,.012]].forEach(([f,g])=>[[0,.32],[.42,.85]].forEach(([b,s])=>{ const o=C.createOscillator(), v=C.createGain(), z=C.createBiquadFilter(); o.type="sawtooth"; o.frequency.setValueAtTime(f,t+b); o.frequency.exponentialRampToValueAtTime(f*.97,t+b+s); z.type="lowpass"; z.frequency.value=720; v.gain.setValueAtTime(.0001,t+b); v.gain.exponentialRampToValueAtTime(g*(k||1),t+b+.05); v.gain.setValueAtTime(g*(k||1),t+b+s-.1); v.gain.exponentialRampToValueAtTime(.0001,t+b+s); o.connect(z); z.connect(v); v.connect(C.destination); o.start(t+b); o.stop(t+b+s+.04); })); }); }

/* ------------------------------------------------------------------ */
/* KAYIT: S.ui2.lm = {g:gün, s:[karşılanan seferler], n:ödüllü sayısı,   */
/*        k:1 bugün haber kartı kapatıldı, r:1 bugün gemi günü haberi     */
/*        gösterildi, d:[son görülen cümleler], t:1 tanıtım görüldü}      */
/* ------------------------------------------------------------------ */
const ODUL_EN=6;                                  // günde ödüllü karşılama sayısı
const gunNo=()=>dene(()=>A.localDayKey(),"")||new Date().toDateString();
function kayit(){ const S=A.S, u=S.ui2||(S.ui2={}), L=u.lm||(u.lm={}), g=gunNo(); if(L.g!==g){ L.g=g; L.s=[]; L.n=0; delete L.k; delete L.r; } if(!Array.isArray(L.s)) L.s=[]; return L; }
const karsilandi=id=>kayit().s.indexOf(String(id))>=0;
const odulKalan=()=>Math.max(0,ODUL_EN-(Number(kayit().n)||0));
const kaydet=()=>dene(()=>A.save());

/* ------------------------------------------------------------------ */
/* 2) İKONLAR: arayüz kitaplığının çizgi diliyle, "lm2-" önekli          */
/* ------------------------------------------------------------------ */
Object.assign(U.CIZGI,{
  "lm2-gemi":'<path d="M3 14.300 12 11l9 3.300-2 4.900c-1.200.9-2.300.9-3.500 0-1.200.9-2.300.9-3.500 0-1.200.9-2.300.9-3.500 0-1.200.9-2.300.9-3.500 0Z"/><path d="M6.300 13V7.300h11.400V13M10 7.200V3.800h4v3.400"/>',
  "lm2-capa":'<circle cx="12" cy="5.200" r="2.200"/><path d="M12 7.400v12.800M7.800 10.800h8.400M4.300 13.600c.5 4 3.500 6.600 7.700 6.600s7.200-2.600 7.700-6.600M4.300 13.600l-1.300 2M4.300 13.600l2.100 1.300M19.700 13.600l1.300 2M19.700 13.600l-2.100 1.300"/>',
  "lm2-valiz":'<rect x="4.200" y="7.600" width="15.600" height="11.600" rx="2.600"/><path d="M9 7.400V5.600c0-.7.5-1.200 1.200-1.200h3.600c.7 0 1.200.5 1.200 1.200v1.800M8.400 7.800v11.200M15.600 7.800v11.200"/>',
  "lm2-goz":U.CIZGI.goz
});
function cizim(kutu,ic,o){ o=o||{}; const s=document.createElementNS(NS,"svg"); s.setAttribute("viewBox",kutu); if(o.b) s.setAttribute("width",o.b); if(o.g||o.b) s.setAttribute("height",o.g||o.b); s.setAttribute("aria-hidden","true"); s.setAttribute("focusable","false"); if(o.sinif) s.setAttribute("class",o.sinif); if(o.sigdir) s.setAttribute("preserveAspectRatio",o.sigdir); s.innerHTML=ic; return s; }

/* bayraklar: 60×40, düz çizim; armalar sadeleştirildi */
const by=(...r)=>r.map((c,i)=>`<path d="M0 ${(i*40/r.length).toFixed(2)}h60v${(40/r.length+.4).toFixed(2)}H0Z" fill="${c}"/>`).join("");
const bd=(...r)=>r.map((c,i)=>`<path d="M${(i*60/r.length).toFixed(2)} 0h${(60/r.length+.4).toFixed(2)}v40h-${(60/r.length+.4).toFixed(2)}Z" fill="${c}"/>`).join("");
const bh=(z,c,ic)=>`<path d="M0 0h60v40H0Z" fill="${z}"/><path d="M0 15h60v10H0ZM17 0h10v40H17Z" fill="${c}"/>`+(ic?`<path d="M0 17.500h60v5H0ZM19.500 0h5v40h-5Z" fill="${ic}"/>`:"");
const BAYRAK={
  "Almanya":by("#111111","#DD1C1A","#FFCE00"), "Avusturya":by("#E3283C","#FFFFFF","#E3283C"), "Hollanda":by("#B3202E","#FFFFFF","#26508F"), "Bulgaristan":by("#FFFFFF","#0B9A73","#D73027"), "Polonya":by("#FFFFFF","#DC1F3E"), "Ukrayna":by("#1C63B7","#FFD92E"),
  "İtalya":bd("#0B9350","#FFFFFF","#CF2F3B"), "Fransa":bd("#1D4FA0","#FFFFFF","#EB3D3A"), "Belçika":bd("#111111","#FDDA24","#EF3340"), "İrlanda":bd("#1C9E66","#FFFFFF","#FF8A3D"), "Romanya":bd("#123F92","#FCD320","#CE1B2F"),
  "İsveç":bh("#1668A8","#FECC1B"), "Danimarka":bh("#CC1B32","#FFFFFF"), "Norveç":bh("#C2162F","#FFFFFF","#1B2C5E"), "Finlandiya":bh("#FFFFFF","#1B4585"),
  "İsviçre":'<path d="M0 0h60v40H0Z" fill="#DA2A22"/><path d="M26 8h8v8h8v8h-8v8h-8v-8h-8v-8h8Z" fill="#fff"/>',
  "Yunanistan":'<path d="M0 0h60v40H0Z" fill="#1F62AF"/><path d="M0 4.440h60v4.440H0ZM0 13.330h60v4.440H0ZM0 22.220h60v4.440H0ZM0 31.110h60v4.440H0Z" fill="#fff"/><path d="M0 0h22.220v22.220H0Z" fill="#1F62AF"/><path d="M8.890 0h4.440v22.220H8.890ZM0 8.890h22.220v4.440H0Z" fill="#fff"/>',
  "İspanya":'<path d="M0 0h60v40H0Z" fill="#C2202B"/><path d="M0 10h60v20H0Z" fill="#F7C51E"/><path d="M14 15h9v6.500c0 3-2 4.500-4.500 5.500-2.500-1-4.500-2.500-4.500-5.500Z" fill="#C2202B"/><path d="M15.500 12.500h6l-1 2.500h-4Z" fill="#B98A10"/>',
  "İngiltere":'<path d="M0 0h60v40H0Z" fill="#1F3C86"/><path d="M0 0l60 40M60 0 0 40" stroke="#fff" stroke-width="8"/><path d="M0 0l60 40M60 0 0 40" stroke="#D22A3C" stroke-width="3"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="13.300"/><path d="M30 0v40M0 20h60" stroke="#D22A3C" stroke-width="8"/>',
  "Portekiz":'<path d="M0 0h60v40H0Z" fill="#DC2A22"/><path d="M0 0h24v40H0Z" fill="#0E7A46"/><circle cx="24" cy="20" r="7.500" fill="#FFD92E"/><path d="M20.300 15.800h7.400v5.200c0 2.500-1.700 3.800-3.700 4.600-2-.8-3.700-2.100-3.700-4.600Z" fill="#fff" stroke="#DC2A22" stroke-width="1.800"/>',
  "Japonya":'<path d="M0 0h60v40H0Z" fill="#fff"/><circle cx="30" cy="20" r="12" fill="#C8213F"/>'
};
let bayrakNo=0;
/* köşeleri yuvarlak bayrak; b: genişlik */
function bayrak(ulke,b){ const n="lm2b"+(++bayrakNo), g=b||27; return cizim("0 0 60 40",`<clipPath id="${n}"><rect width="60" height="40" rx="6"/></clipPath><g clip-path="url(#${n})">${BAYRAK[ulke]||by("#CFE0DE","#EAF2F1","#CFE0DE")}</g><rect x=".8" y=".8" width="58.400" height="38.400" rx="5.400" fill="none" stroke="rgba(16,56,74,.24)" stroke-width="1.600"/>`,{b:g,g:Math.round(g*2/3),sinif:"lm2-bayrak"}); }

/* ------------------------------------------------------------------ */
/* 3) KİL MODELLER: Dişçik'in atölyesindeki yoğurma ve malzemeyle        */
/* ------------------------------------------------------------------ */
/* Ağlar bir kez yoğrulur (M.geo), modül ömrü boyunca durur. Küçük resimler M.resim ile bir kez çizilir.
   K0 yoğurma sıklığı: küçük resimler kaba (1.5), oyun sahnesi ince (1; zayıf cihazda 1.4) */
const BEY="#ffffff", LAC="#1c4f86", TUR="#17b3bd", MER="#ff6b57", SAR="#ffc531", CAM="#173f58", AHS="#d99f62", MINE="#ffffff", ETI="#ff8f9c";
let K0=1; const ince=()=>K0, kg=(ad,f)=>M.geo("lm2-"+ad+(K0>1?K0:""),f), vazo=(P,n)=>new T.LatheGeometry(P.map(p=>new T.Vector2(p[0],p[1])),n||28), CM={pur:.12,cila:1}, MT={pur:.24,met:.62,cila:.8}, PR={pur:.34,cila:.9};
const kure=(a,b)=>new T.SphereGeometry(1,a||16,b||11), silg=(u,a,y,n)=>new T.CylinderGeometry(u,a,y,n||22), tor=(r,k,n,s)=>new T.TorusGeometry(r,k,n||9,s||26);
/* pahlı kutu: 44 üçgen. Yönler yüzlere aittir, kenarda birbirine karışır: küçük parça yuvarlak köşeli görünür (GX.yumusakKutu 300 üçgendir) */
const pah=(w,y,d,b)=>{ const L=[w/2,y/2,d/2], P=[], N=[], I=[]; b=Math.min(b,L[0],L[1],L[2])*.999; for(let c=0;c<8;c++){ const s=[c&1?1:-1,c&2?1:-1,c&4?1:-1]; for(let e=0;e<3;e++){ for(let k=0;k<3;k++){ P.push(s[k]*(L[k]-(k===e?0:b))); N.push(k===e?s[k]:0); } } }
  const uc=(i,j,k)=>{ const v=q=>P.slice(q*3,q*3+3), a=v(i), c=v(j), e=v(k), u=[c[0]-a[0],c[1]-a[1],c[2]-a[2]], z=[e[0]-a[0],e[1]-a[1],e[2]-a[2]], n=[u[1]*z[2]-u[2]*z[1],u[2]*z[0]-u[0]*z[2],u[0]*z[1]-u[1]*z[0]]; let o=0; [i,j,k].forEach(q=>{ for(let m=0;m<3;m++) o+=N[q*3+m]*n[m]; }); o<0?I.push(i,k,j):I.push(i,j,k); }, dort=(a,c,e,f)=>{ uc(a,c,e); uc(a,e,f); };
  for(let e=0;e<3;e++){ const f=(e+1)%3, g=(e+2)%3, B=k=>1<<k; [0,1].forEach(s=>{ const o=s*B(e); dort(o*3+e,(o|B(f))*3+e,(o|B(f)|B(g))*3+e,(o|B(g))*3+e); [0,1].forEach(r=>{ const m=o|r*B(f); dort(m*3+e,(m|B(g))*3+e,(m|B(g))*3+f,m*3+f); }); }); } for(let c=0;c<8;c++) uc(c*3,c*3+1,c*3+2);
  const G=new T.BufferGeometry(); G.setAttribute("position",new T.Float32BufferAttribute(P,3)); G.setAttribute("normal",new T.Float32BufferAttribute(N,3)); G.setIndex(I); return G; };
/* düz cam: yuvarlak köşeli pencere; z'nin işareti baktığı yandır */
const cam=(Q,w,y,r,x,yy,z,c,yan)=>{ const s=new T.Shape(), a=w/2, b=y/2; s.moveTo(-a+r,-b); s.lineTo(a-r,-b); s.quadraticCurveTo(a,-b,a,-b+r); s.lineTo(a,b-r); s.quadraticCurveTo(a,b,a-r,b); s.lineTo(-a+r,b); s.quadraticCurveTo(-a,b,-a,b-r); s.lineTo(-a,-b+r); s.quadraticCurveTo(-a,-b,-a+r,-b); return Q.ekle(new T.ShapeGeometry(s,3),c||CAM,[x,yy,z],1,[0,yan?Math.PI/2:z<0?Math.PI:0,0],CM); };
/* düz üçgen yelken: hafif bombeli */
function yelken(P,bom){ const s=new T.Shape(); s.moveTo(P[0][0],P[0][1]); for(let i=1;i<P.length;i++){ const p=P[i]; p.length>2? s.quadraticCurveTo(p[2],p[3],p[0],p[1]) : s.lineTo(p[0],p[1]); } const g=new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:10}); g.translate(0,0,bom||0); return g; }
/* baca: beyaz kuşaklı, ağzı koyu; eg geriye yatıklığı */
const baca=(Q,c,x,y,z,r,b,eg)=>{ const k=(u,v)=>[x-Math.sin(eg)*u,y+Math.cos(eg)*u,z], d=[0,0,eg]; Q.ekle(silg(r*.94,r,b,28),c,k(b/2),1,d,PR).ekle(silg(r*1.01,r*1.03,b*.22,28),BEY,k(b*.60),1,d,PR).ekle(tor(r*.86,r*.15,9,28),c,k(b),1,[Math.PI/2,-eg,0],PR).ekle(silg(r*.80,r*.80,.012,24),"#17323f",k(b+.004),1,d,{pur:.9,cila:0}); };
const feribotKil=()=>new M.Kil().kutu(BEY,2.40,.68,1.02,.25,-.16,.32,0).kapsul(BEY,[.92,.20,0],[1.20,.46,0],.40,.31,{k:.30}).kutu(LAC,9,.46,4,.01,0,-.06,0,{boya:1,k:.004}).kutu(BEY,1.90,.36,.84,.12,-.30,.78,0,{k:.02}).kutu(BEY,1.46,.30,.70,.11,-.22,1.09,0,{k:.02}).kutu(BEY,.58,.28,.58,.10,.26,1.42,0,{k:.02});
const TEKNE={
  /* feribot: iki yolcu katı, çizgili tente. c: seferin boyası (kuşak, çatı, tente, baca) */
  feribot:c=>[ kg("feribot",()=>feribotKil().bitir(K0*.046,{golge:.16})),
    kg("feribot-ek",()=>{ const Q=new M.Montaj(); [1,-1].forEach(z=>{ for(let i=0;i<7;i++) cam(Q,.165,.150,.042,-1.12+i*.262,.800,z*.426); for(let i=0;i<5;i++) cam(Q,.175,.130,.042,-.78+i*.262,1.100,z*.356); cam(Q,.36,.12,.035,.29,1.44,z*.296); [.62,.90].forEach(x=>Q.ekle(silg(.052,.052,.03,16),CAM,[x,.47,z*(x>.8?.440:.505)],1,[Math.PI/2,0,0],CM)); [-1.02,-.40].forEach(x=>Q.ekle(kure(),"#ff8a3d",[x,1.02,z*.475],[.17,.065,.075],null,PR)); Q.ekle(tor(.085,.030),MER,[.28,.50,z*.515],1,null,PR); });
      cam(Q,.40,.12,.03,.556,1.44,0,CAM,1); Q.ekle(silg(.016,.016,.62,8),"#dfe9ec",[-1.26,.96,0],1,null,PR).ekle(pah(.30,.18,.02,.008),MER,[-1.42,1.18,0],1,null,{pur:.6}).ekle(silg(.014,.014,.34,8),"#dfe9ec",[.10,1.80,0],1,null,PR).ekle(kure(10,7),"#ffe07a",[.10,1.98,0],.035,null,{pur:.3,isi:1.2}); return Q.bitir(); }),
    kg("feribot-r"+(c||""),()=>{ const G=new Giysi(feribotKil()), Q=G.Q, r=c||TUR, k={pur:.36,cila:1}; G.bant(r,.185,.054,.016,{n:56,ek:[1.5,.62],mal:PR}); for(let i=0;i<8;i++) Q.ekle(pah(.2055,.080,.86,.022),i%2?BEY:r,[-.939+i*.2055,1.268,0],1,null,{pur:.7,cila:.2}); Q.kutu(r,.70,.080,.70,.26,1.600,0,Object.assign({r:.036},k)).kutu(r,2.02,.060,.96,-.30,.655,0,Object.assign({r:.028},k)); baca(Q,r,-.56,1.300,0,.150,.42,0); return Q.bitir(); }) ],
  /* kruvaziyer: beyaz gövde, dört kat, cam güverte */
  gemi:()=>[ kg("gemi",()=>new Giysi(new M.Kil().kutu(BEY,3.00,.66,.96,.24,-.20,.32,0).kapsul(BEY,[1.18,.20,0],[1.56,.50,0],.38,.25,{k:.32}).kutu(LAC,9,.42,4,.01,0,-.025,0,{boya:1,k:.004})
      .kutu(BEY,2.70,.26,.82,.10,-.24,.74,0,{k:.02}).kutu(BEY,2.40,.26,.76,.10,-.26,1.02,0).kutu(BEY,2.02,.26,.70,.10,-.30,1.30,0).kutu(BEY,1.10,.24,.60,.10,.02,1.57,0)).bant(MER,.200,.050,.016,{n:56,ek:[1.6,.55],mal:PR}).bitir(K0*.048,.14)),
    kg("gemi-ek",()=>{ const Q=new M.Montaj(), g={r:.022,pur:.4,cila:1}; [1,-1].forEach(z=>{ [[-1.46,9,.75,.413],[-1.32,8,1.03,.383],[-1.16,7,1.31,.353]].forEach(([x0,n,y,d])=>{ for(let i=0;i<n;i++) cam(Q,.155,.115,.030,x0+i*.282,y,z*(d+.008),"#3f8fb8"); }); cam(Q,.86,.10,.03,.06,1.585,z*.311); [-.62,-.10,.42].forEach(x=>Q.ekle(kure(),"#ff8a3d",[x,.915,z*.455],[.15,.055,.06],null,PR)); for(let i=0;i<8;i++) Q.ekle(silg(.036,.036,.03,14),CAM,[-1.30+i*.33,.44,z*.482],1,[Math.PI/2,0,0],CM); });
      Q.kutu("#2f8fe0",2.80,.055,.90,-.24,.885,0,g).kutu(MER,2.50,.055,.84,-.26,1.165,0,g).kutu("#2f8fe0",2.12,.055,.78,-.30,1.445,0,g).kutu("#d8ecf8",1.20,.055,.68,.02,1.70,0,g); baca(Q,MER,-.72,1.46,0,.165,.46,.30);
      cam(Q,.46,.11,.03,.592,1.585,0,CAM,1).ekle(silg(.016,.016,.40,8),"#dfe9ec",[.10,1.90,0],1,null,PR).ekle(kure(),"#eaf4fb",[.36,1.80,0],[.10,.07,.10],null,PR); return Q.bitir(); }) ],
  /* su taksisi: sarı gövde, damalı kuşak, tenteli */
  taksi:()=>[ kg("taksi",()=>new M.Kil().kutu(SAR,1.84,.50,.84,.20,-.16,.26,0).kapsul(SAR,[.66,.18,0],[.94,.36,0],.33,.22,{k:.26}).kutu(AHS,1.50,.42,.56,.09,-.18,.58,0,{cik:1,k:.03,pur:.7,cila:.2}).kutu(BEY,9,.07,4,.01,0,.35,0,{boya:1,k:.010}).kutu(LAC,9,.30,4,.01,0,-.06,0,{boya:1,k:.010}).kutu(BEY,1.12,.095,.86,.045,-.30,1.10,0).kutu(SAR,.40,.13,.24,.05,-.30,1.21,0,{k:.01}).bitir(K0*.042,{golge:.14})),
    kg("taksi-ek",()=>{ const Q=new M.Montaj(); [1,-1].forEach(z=>{ for(let i=0;i<9;i++) Q.kutu("#17323f",.085,.085,.02,-.98+i*.17,.235,z*.428,{r:.012,pur:.5}); [-.78,.18].forEach(x=>Q.ekle(silg(.022,.022,.62,8),BEY,[x,.77,z*.36],1,null,PR)); }); Q.kutu("#9fdcf2",.035,.30,.60,.30,.66,0,{r:.02,don:[0,0,-.34],pur:.08,cila:1}); [-.62,-.24].forEach(x=>Q.kutu(TUR,.24,.12,.50,x,.42,0,{r:.05,pur:.6}).kutu(TUR,.08,.26,.50,x-.13,.54,0,{r:.03,pur:.6})); Q.ekle(tor(.09,.022),"#17323f",[.10,.62,0],1,[0,Math.PI/2,0],PR); return Q.bitir(); }) ],
  /* yelkenli yat */
  yat:()=>[ kg("yat",()=>new M.Kil().kutu(BEY,1.76,.42,.66,.18,-.18,.23,0).kapsul(BEY,[.66,.18,0],[1.12,.35,0],.25,.10,{k:.26}).kutu(LAC,9,.24,4,.01,0,-.02,0,{boya:1,k:.012}).kutu(MER,9,.05,4,.01,0,.21,0,{boya:1,k:.010}).kutu(AHS,1.5,.10,.40,.04,-.16,.44,0,{cik:1,k:.03,pur:.7,cila:.2}).kutu(BEY,.72,.22,.40,.09,.10,.50,0,{k:.03}).kapsul("#e9eef0",[.18,.4,0],[.18,2.34,0],.032,.022,{k:.01}).kapsul("#e9eef0",[.18,.70,0],[-.98,.70,0],.024,.020,{k:.01}).bitir(K0*.040,{golge:.12})),
    kg("yat-ek",()=>{ const Q=new M.Montaj(); Q.ekle(yelken([[.12,.78],[-.92,.78],[.12,2.24,-.52,1.66]],.0),BEY,[0,0,0],1,[0,.06,0],{pur:.7,cila:.15}).ekle(yelken([[.27,.62],[1.24,.50],[.22,2.02,.62,1.40]],.0),MER,[0,0,.02],1,[0,-.10,0],{pur:.7,cila:.15}); [1,-1].forEach(z=>[-.06,.14,.34].forEach(x=>Q.ekle(silg(.045,.045,.02,16),CAM,[x-.04,.52,z*.205],1,[Math.PI/2,0,0],CM))); Q.kutu(TUR,.22,.13,.015,.31,2.28,0,{r:.006,pur:.6}); return Q.bitir(); }) ]
};
const TEKNE_BAK={feribot:[.84,3.02,-.70,.20],gemi:[.86,3.62,-.70,.20],taksi:[.60,2.36,-.66,.24],yat:[1.14,2.78,-.56,.14]};

/* bölümler: her odanın tek bakışta tanınan eşyası */
const disKil=(K,x,y,s,o)=>{ o=o||{}; const c=o.c||MINE, k=q=>({k:q*s}); K.kutu(c,.82*s,.56*s,.68*s,.25*s,x,y+.94*s,0,o.ilk?{}:{k:.004}); [[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([a,b])=>K.kure(c,.185*s,x+a*.205*s,y+1.17*s,b*.12*s,k(.11))); K.elips(c,.345*s,.26*s,.29*s,x,y+.64*s,0,k(.15)); if(o.kok!==false) [[-1],[1]].forEach(([a])=>K.kapsul(c,[x+a*.165*s,y+.56*s,0],[x+a*.215*s,y+.10*s,0],.155*s,.078*s,k(.10))); return K; };
const BOLUM_KIL={
  /* muayene: diş ve ayna */
  op1:()=>[ kg("b-op1",()=>disKil(new M.Kil(),-.16,0,.98,{ilk:1}).bitir(.032*ince(),{golge:.2})), kg("b-op1e",()=>{ const Q=new M.Montaj(); Q.ekle(silg(.040,.050,1.02,14),"#c9d6dc",[.60,.40,.40],1,[0,0,.30],MT).ekle(silg(.062,.062,.22,14),TUR,[.72,.05,.40],1,[0,0,.30],PR).ekle(silg(.265,.265,.05,34),"#c9d6dc",[.36,1.06,.42],1,[Math.PI/2-.12,0,.16],MT).ekle(silg(.222,.222,.056,34),"#bfeeff",[.36,1.06,.428],1,[Math.PI/2-.12,0,.16],{pur:.05,cila:1,isi:.10}); return Q.bitir(); }) ],
  /* endodonti: kök kanalları görünen diş ve eğe */
  endo:()=>[ kg("b-endo",()=>disKil(new M.Kil(),0,-.04,1.0,{ilk:1}).bitir(.032*ince(),{golge:.2})), kg("b-endoe",()=>{ const Q=new M.Montaj(), c="#ff5a4d", o={pur:.4,isi:.10}; Q.ekle(kure(20,14),c,[0,.88,.262],[.185,.125,.10],null,o); [-1,1].forEach(a=>Q.ekle(silg(.050,.026,.60,14),c,[a*.150,.50,.122],[1,1,.9],[.17,0,a*.10],o).ekle(kure(12,9),c,[a*.116,.79,.205],[.055,.06,.05],null,o)); Q.ekle(silg(.022,.022,.36,10),"#c9d6dc",[.10,1.33,0],1,[0,0,-.12],MT).ekle(silg(.105,.115,.30,18),SAR,[.145,1.62,0],1,[0,0,-.12],PR); [0,1,2].forEach(i=>Q.ekle(tor(.112,.020,8,22),"#e39a00",[.133+i*.009,1.54+i*.075,0],1,[Math.PI/2,.12,0],PR)); return Q.bitir(); }) ],
  /* periodontoloji: diş etinden çıkan üç diş */
  perio:()=>[ kg("b-perio",()=>{ const K=new M.Kil(); K.kutu(MINE,.50,.66,.46,.19,0,.80,.02); [[-1],[1]].forEach(([a])=>K.kutu(MINE,.42,.56,.42,.17,a*.50,.74,-.04,{k:.004})); K.kapsul(ETI,[-.72,.30,-.02],[.72,.30,-.02],.30,.30,{k:.03,pur:.30}); [[0,.54,.26],[-.50,.50,.20],[.50,.50,.20]].forEach(([x,y,z])=>K.elips(ETI,.20,.13,.10,x-.0,y-.16,z,{k:.08,pur:.30})); [[-.25],[.25]].forEach(([x])=>K.elips(ETI,.075,.22,.16,x,.56,.14,{k:.06,pur:.30})); return K.bitir(.030*ince(),{golge:.18}); }) ],
  /* cerrahi: dişi kavrayan davye */
  surgery:()=>[ kg("b-cer",()=>disKil(new M.Kil(),0,-.10,.66,{ilk:1}).bitir(.026*ince(),{golge:.14})), kg("b-cere",()=>{ const o={k:.05,pur:.24,met:.55,cila:.9}, c="#c3d2da", K=new M.Kil(); K.kapsul(c,[-.20,.62,0],[-.27,.84,0],.055,.070,{pur:.24,met:.55,cila:.9}).kapsul(c,[-.27,.84,0],[.06,1.10,.03],.070,.075,o).kapsul(c,[.06,1.10,.03],[.36,1.66,.03],.070,.060,o); K.kapsul(c,[.20,.62,0],[.27,.84,0],.055,.070,Object.assign({},o,{k:.004})).kapsul(c,[.27,.84,0],[-.06,1.10,-.03],.070,.075,o).kapsul(c,[-.06,1.10,-.03],[-.36,1.66,-.03],.070,.060,o); K.sil("#8fa3ae",.095,.20,.03,0,1.06,0,{don:[Math.PI/2,0,0],k:.02,pur:.3,met:.5}); [[-1],[1]].forEach(([a])=>K.kapsul(MER,[a*.245,1.44,a*-.03],[a*.365,1.67,a*-.03],.082,.080,{k:.012,pur:.4})); return K.bitir(.026*ince(),{golge:.1}); }) ],
  /* implantoloji: vida ve üstündeki kron */
  implant:()=>[ kg("b-imp",()=>new M.Kil().kutu(MINE,.70,.46,.60,.21,0,1.28,0).kure(MINE,.16,.17,1.46,.10,{k:.10}).kure(MINE,.16,-.17,1.46,.10,{k:.10}).kure(MINE,.16,.17,1.46,-.10,{k:.10}).kure(MINE,.16,-.17,1.46,-.10,{k:.10}).elips(ETI,.56,.13,.42,0,.93,0,{k:.01,pur:.3}).bitir(.030*ince(),{golge:.16})), kg("b-impe",()=>{ const Q=new M.Montaj(), c="#aebfca"; Q.ekle(vazo([[.0,0],[.10,.01],[.135,.12],[.185,.50],[.200,.82],[0,.82]]),c,[0,.06,0],1,null,MT); for(let i=0;i<6;i++) Q.ekle(tor(.140+i*.011,.034,9,28),"#cfdbe2",[0,.17+i*.118,0],1,[Math.PI/2+.10,0,0],MT); return Q.bitir(); }) ],
  /* protez: alt tam protez, dişler yukarı bakar */
  lab:()=>[ kg("b-lab",()=>new M.Kil().halka("#ff7f90",.54,.200,0,.24,0,{pur:.26}).elips("#ff97a4",.74,.10,.74,0,.14,0,{k:.05,pur:.26}).elips("#ff7f90",.30,.5,.34,0,.2,-.08,{cik:1,k:.10,pur:.3}).kutu("#ff7f90",3,2,1.2,.05,0,.4,-1.02,{cik:1,k:.05,pur:.3}).bitir(.032*ince(),{golge:.16})), kg("b-labe",()=>{ const Q=new M.Montaj(); [-112,-88,-63,-40,-19.5,0,19.5,40,63,88,112].forEach((g,i)=>{ const a=g*Math.PI/180, t=Math.abs(i-5), w=[.185,.165,.18,.23,.24,.22][t]; Q.kutu("#fffdf5",w,t<3?.34:.27,t<3?.15:.23,Math.sin(a)*.555,t<3?.50:.46,Math.cos(a)*.555,{r:.060,don:[0,a,0],pur:.2,cila:1}); }); return Q.bitir(); }) ],
  /* röntgen: ışıklı film */
  xray:()=>[ kg("b-xray",()=>{ const Q=new M.Montaj(), s=new T.Shape(); s.moveTo(0,.20); s.bezierCurveTo(-.12,.32,-.36,.30,-.33,.02); s.bezierCurveTo(-.30,-.12,-.25,-.16,-.23,-.28); s.bezierCurveTo(-.21,-.52,-.08,-.50,-.07,-.24); s.bezierCurveTo(-.05,-.13,.05,-.13,.07,-.24); s.bezierCurveTo(.08,-.50,.21,-.52,.23,-.28); s.bezierCurveTo(.25,-.16,.30,-.12,.33,.02); s.bezierCurveTo(.36,.30,.12,.32,0,.20); const g=new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:8});
      Q.kutu("#0f2836",1.10,1.30,.05,0,.80,.050,{r:.02,pur:.14,cila:1}).ekle(g,"#aeeaff",[0,.86,.080],[1.10,1.12,1],null,{pur:.4,isi:.75}).ekle(g,"#5fb6dc",[-.50,.82,.066],[.50,.90,.6],null,{pur:.5,isi:.22}).ekle(g,"#5fb6dc",[.50,.82,.066],[.50,.90,.6],null,{pur:.5,isi:.22}); [-1,1].forEach(q=>Q.kutu("#f4f8fa",.17,1.50,.20,q*.600,.80,.030,{r:.055,pur:.4}).kutu("#f4f8fa",1.36,.17,.20,0,.80+q*.665,.030,{r:.055,pur:.4})); [-.09,.09].forEach(x=>Q.kutu("#ff5a4d",.030,.34,.02,x*1.72,.62,.112,{r:.008,don:[0,0,x*1.1],pur:.5,isi:.35})); Q.kutu(SAR,.40,.15,.24,0,1.55,.03,{r:.06,pur:.4}); return Q.bitir(); }) ]
};
const BOLUM_BAK={op1:[.72,1.92,-.22,.12],endo:[.86,2.10,-.20,.10],perio:[.56,1.94,-.24,.18],surgery:[.80,2.02,-.18,.10],implant:[.80,1.86,-.24,.14],lab:[.30,1.62,-.26,.62],xray:[.82,1.92,-.34,.10]};
let kilMal0=null;
const kilG=L=>{ if(!kilMal0) kilMal0=M.kilMal({yansi:1}); const g=new T.Group(); L.forEach(q=>g.add(new T.Mesh(q,kilMal0))); return g; };
function resimKayit(){ if(!M||!M.resimKur||M.resimKur.lm2) return; M.resimKur.lm2=(a,b)=>{ T=T||window.THREE; K0=b==="b"?1:1.5; if(a==="valiz"){ const g=boya("valiz",["#ff6b57","#24404f","#ffd76a"]), k=kilG([g]); return {kok:k,orta:.50,by:1.24,yaw:-.42,pit:.16,birak(){ g.userData.birak(); }}; } const L=()=>(TEKNE[a]||BOLUM_KIL[a]||TEKNE.feribot)(/^[0-9a-f]{6}$/i.test(b)?"#"+b:null), B=TEKNE_BAK[a]||BOLUM_BAK[a]||TEKNE_BAK.feribot; return {kok:kilG(L()),orta:B[0],by:B[1],yaw:B[2],pit:B[3],birak(){}}; }; }
const resim=(ad,px,yedek,sinif)=>U.resim?U.resim(ad,px,yedek||"lm2-gemi",sinif):h("span",{class:"rs "+(sinif||""),style:{width:px+"px",height:px+"px"}},ik(yedek||"lm2-gemi",Math.round(px*.7)));
/* feribotun boyası sahnedeki tekneyle aynıdır: sefer kaydında renk varsa o, yoksa addan bulunur */
const BOYA={"Ege Martısı":"#1f78c8","İmbat":"#12959b","Sakız Çiçeği":"#dc5548","Halikarnas":"#2d4f9e","Zeytin Dalı":"#4c8a55","Yakamoz":"#ef8733","Mavi Yunus":"#2b9fd6","Gün Batımı":"#8a62bd"};
const tekneRengi=s=>{ const r=s&&s.tur==="feribot"?(Array.isArray(s.renk)?s.renk[0]:s.renk)||BOYA[s.ad]:null; return /^#[0-9a-f]{6}$/i.test(r||"")?r:null; };
const tekneAdi=s=>{ const r=tekneRengi(s); return "lm2:"+(TEKNE[s.tur]?s.tur:"feribot")+(r?":"+r.slice(1):""); };
const tekneResmi=(s,px,sinif)=>resim(tekneAdi(s),px,"lm2-gemi",sinif);
/* ---- yolcular: kilden küçük insanlar ----
   Biçimler üç işaret rengiyle bir kez kurulur (kırmızı, yeşil, mavi), her yolcuda gerçek renklere çevrilir; beyaz işaret beyaz, siyah işaret
   koyu lacivert kalır. Yüz, kaş ve ağız Dişçik'in gölgelendiricisidir; ruh hâlleri ve hareketler de oradan gelir. */
const R1="#ff0000", R2="#00ff00", R3="#0000ff", R4="#ffffff", R5="#000000", KOYU="#24404f";
const TEN=["#ffe0c7","#fbd3b0","#eebc90","#d8a273","#b07c50"], SACR={siyah:"#2a211f",kestane:"#5a3622",kahve:"#7d4c2b",kumral:"#b07a42",sari:"#e2b257",kizil:"#c5602f",kir:"#c3c9cf",ak:"#eef1f3"};
const GIY=["#17b3bd","#ff6b57","#7a5cff","#2f9bff","#ffb42e","#2fbf71","#ff7eb6"], PAN=["#2f5f8a","#e9dcc0","#4a5a66","#8a6f52","#3f8f86"], AYK=["#ffffff","#ff6b57","#ffc531","#17323f"], VAL=["#ff6b57","#17b3bd","#ffb42e","#7a5cff","#2f9bff","#2fbf71"];
const KUMAS={pur:.62,cila:.45}, YATAY=[Math.PI/2,0,0];
/* iki ağı tek ağda toplar (aynı köşe biçimi) */
function kat(a,b){ const g=new T.BufferGeometry(), n=a.attributes.position.count, t=n+b.attributes.position.count; ["position","normal","aKR","aKM"].forEach(k=>{ const p=a.attributes[k], q=b.attributes[k], D=new p.array.constructor(p.array.length+q.array.length); D.set(p.array); D.set(q.array,p.array.length); g.setAttribute(k,new T.BufferAttribute(D,p.itemSize,p.normalized)); });
  const i=a.index.array, j=b.index.array, I=t>65535?new Uint32Array(i.length+j.length):new Uint16Array(i.length+j.length); I.set(i); for(let k=0;k<j.length;k++) I[i.length+k]=j[k]+n; g.setIndex(new T.BufferAttribute(I,1)); g.computeBoundingSphere(); return g; }
/* TEMİZ DİKİŞ. Kil ağında iki rengin sınırı hücre boyunda tırtıklanır; bu yüzden etek ucu, kemer, çizgi, çiçek, düğme gibi her renk değişimi
   yüzeye oturan ayrı ve keskin bir parçadır. Yüzey noktası kilin uzaklık alanından ışınla bulunur. */
class Giysi{
  constructor(K){ this.K=K; this.Q=new M.Montaj(); this.n=0; }
  yon(p){ const K=this.K, e=.007; return new T.Vector3(K.d(p.x+e,p.y,p.z)-K.d(p.x-e,p.y,p.z),K.d(p.x,p.y+e,p.z)-K.d(p.x,p.y-e,p.z),K.d(p.x,p.y,p.z+e)-K.d(p.x,p.y,p.z-e)).normalize(); }
  isin(x,y,z,ux,uz){ for(let i=0;i<30;i++){ const d=this.K.d(x,y,z); x-=ux*d*.94; z-=uz*d*.94; if(d<.0008) break; } const p=new T.Vector3(x,y,z); return {p,n:this.yon(p)}; }
  /* a açısındaki yüzey (0: ön) · ek [ex,ez]: uzun gövdelerde açıları köşelere sıklaştırır */
  cevre(a,y,ek){ let ux=Math.sin(a)*(ek?ek[0]:1), uz=Math.cos(a)*(ek?ek[1]:1); const m=Math.hypot(ux,uz), R=ek?3:.9; ux/=m; uz/=m; return this.isin(ux*R,y,uz*R,ux,uz); }
  on(x,y){ return this.isin(x,y,.8,0,1); }
  ekle(geo,c,p,s,r,o){ this.Q.ekle(geo,c,p,s,r,o||KUMAS); this.n++; return this; }
  /* gövdeyi saran bant: yuk yarı yüksekliği, kal kabarıklığı */
  bant(c,y,yuk,kal,o){ o=o||{}; const n=o.n||40, m=6, P=[], N=[], I=[]; for(let i=0;i<=n;i++){ const a=i/n*TAU, q=this.cevre(a,typeof y==="function"?y(a):y,o.ek), h=new T.Vector3(0,1,0).cross(q.n).normalize(), u=new T.Vector3().crossVectors(q.n,h).normalize(); if(u.y<0) u.negate();
      for(let j=0;j<=m;j++){ const f=(j/m-.5)*3.5, cf=Math.cos(f), sf=Math.sin(f); P.push(q.p.x+q.n.x*kal*cf+u.x*yuk*sf,q.p.y+q.n.y*kal*cf+u.y*yuk*sf,q.p.z+q.n.z*kal*cf+u.z*yuk*sf); const w=new T.Vector3().addScaledVector(q.n,cf/kal).addScaledVector(u,sf/yuk).normalize(); N.push(w.x,w.y,w.z); } }
    for(let i=0;i<n;i++) for(let j=0;j<m;j++){ const a=i*(m+1)+j, b=a+m+1; I.push(a,b,a+1,b,b+1,a+1); } return this.ag(c,P,N,I,o.mal); }
  /* ön yüzde iki kenar arasındaki pano: x0(y), x1(y) */
  pano(c,xf,y0,y1,kal,o){ const nx=8, ny=14, P=[], N=[], I=[]; for(let j=0;j<=ny;j++){ const y=ara(y0,y1,j/ny), [a,b]=xf(y); for(let i=0;i<=nx;i++){ const q=this.on(ara(a,b,i/nx),y); P.push(q.p.x+q.n.x*kal,q.p.y+q.n.y*kal,q.p.z+q.n.z*kal); N.push(q.n.x,q.n.y,q.n.z); } } for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ const a=j*(nx+1)+i, b=a+nx+1; I.push(a,a+1,b,a+1,b+1,b); } return this.ag(c,P,N,I,o); }
  ag(c,P,N,I,o){ const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(P,3)); g.setAttribute("normal",new T.Float32BufferAttribute(N,3)); g.setIndex(I); return this.ekle(g,c,null,1,null,o); }
  /* yüzey boyunca fitil: L [[x,y],...] ön yüzde */
  fitil(c,L,r,o){ const V=L.map(([x,y])=>{ const q=this.on(x,y); return q.p.addScaledVector(q.n,r*.35); }); return this.ekle(new T.TubeGeometry(new T.CatmullRomCurve3(V),18,r,8),c,null,1,null,o); }
  /* yüzeye yatırılmış küçük parça (geo +z'ye bakar) */
  pul(c,q,geo,s,don,o){ const d=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),q.n).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),don||0)), e=new T.Euler().setFromQuaternion(d); return this.ekle(geo,c,[q.p.x,q.p.y,q.p.z],s||1,[e.x,e.y,e.z],o); }
  bitir(H,golge){ const g=this.K.bitir(H,{golge}); return this.n?kat(g,this.Q.bitir()):g; }
}
/* küçük düz biçimler: çiçek, kalp */
const kusakGeo=(w,d,r,h)=>{ const s=new T.Shape(), x=w/2-.005, y=d/2-.005, b=.005; r-=b; s.moveTo(-x+r,-y); s.lineTo(x-r,-y); s.quadraticCurveTo(x,-y,x,-y+r); s.lineTo(x,y-r); s.quadraticCurveTo(x,y,x-r,y); s.lineTo(-x+r,y); s.quadraticCurveTo(-x,y,-x,y-r); s.lineTo(-x,-y+r); s.quadraticCurveTo(-x,-y,-x+r,-y); const g=new T.ExtrudeGeometry(s,{depth:h-b*2,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:6}); g.translate(0,0,-(h-b*2)/2); g.rotateX(Math.PI/2); return g; };
const levha=(ad,ciz,d)=>kg("lv-"+ad,()=>{ const s=new T.Shape(); ciz(s); const g=new T.ExtrudeGeometry(s,{depth:d||.004,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2,curveSegments:5}); return g; });
const cicekGeo=()=>kg("cicek",()=>{ const n=30, P=[0,0,.011], I=[], r=a=>.026+.024*Math.pow(Math.abs(Math.cos(a*2.5)),.7); [[.74,.010],[1,0]].forEach(([k,z])=>{ for(let i=0;i<n;i++){ const a=i/n*TAU; P.push(Math.cos(a)*r(a)*k,Math.sin(a)*r(a)*k,z); } }); for(let i=0;i<n;i++){ const j=(i+1)%n, a=1+i, b=1+j, c=1+n+i, d=1+n+j; I.push(0,a,b,a,c,b,b,c,d); } const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(P,3)); g.setIndex(I); g.computeVertexNormals(); return g; });
const kalpGeo=()=>levha("kalp",s=>{ s.moveTo(0,-.066); s.bezierCurveTo(-.038,-.036,-.074,-.008,-.074,.028); s.bezierCurveTo(-.074,.064,-.022,.076,0,.036); s.bezierCurveTo(.022,.076,.074,.064,.074,.028); s.bezierCurveTo(.074,-.008,.038,-.036,0,-.066); },.006);
/* gövde: gömlek (R1), y0 altında pantolon (R2) */
const govdeKil=y0=>new M.Kil().elips(R1,.265,.21,.195,0,.665,0).elips(R1,.285,.21,.205,0,.53,0,{k:.12}).elips(R1,.268,.15,.202,0,.385,0,{k:.05}).kutu(R2,3,1,3,.01,0,y0-.5,0,{boya:1,k:.004});
const yaka=(G,c,r)=>G.ekle(tor(.122,r||.028,9,30),c,[0,.834,0],[1,.94,1],YATAY);
const BICIM={
  bas:()=>new M.Kil().elips(R1,.375,.345,.335,0,1.12,0).elips(R1,.315,.215,.285,0,1.00,.02,{k:.12}).kure(R1,.080,.366,1.085,-.01,{k:.03}).kure(R1,.080,-.366,1.085,-.01,{k:.03}).elips(R2,.047,.040,.042,0,1.050,.340,{k:.03}).kapsul(R1,[0,.70,0],[0,.90,0],.115,.12,{k:.06}).bitir(.034*K0,{golge:.14}),
  /* gövdeler: gömlek (R1), pantolon (R2), yaka ve desen (R3) */
  duz:()=>{ const G=new Giysi(govdeKil(.43)); G.bant(R1,.43,.034,.015).pul(R3,G.on(.105,.690),kalpGeo(),.78,-.12); return yaka(G,R3).bitir(.034*K0,.12); },
  cizgili:()=>{ const G=new Giysi(govdeKil(.43)); [.520,.602,.684,.762].forEach(y=>G.bant(R3,y,.022,.006)); G.bant(R1,.43,.034,.015); return yaka(G,R3).bitir(.034*K0,.12); },
  cicekli:()=>{ const G=new Giysi(govdeKil(.41)); [[-.62,.72],[.22,.74],[.92,.66],[-.10,.60],[-1.25,.62],[.60,.55],[-.62,.50],[1.45,.52],[-1.95,.56],[2.1,.62],[.05,.475],[2.9,.60],[-2.6,.68]].forEach(([a,y],i)=>{ const q=G.cevre(a,y); G.pul(R3,q,cicekGeo(),1.12-(i%3)*.12,i*1.3); q.p.addScaledVector(q.n,.008); G.pul(R1,q,kure(8,6),[.013,.013,.006]); }); G.bant(R1,.41,.034,.015); return yaka(G,R1,.034).bitir(.034*K0,.12); },
  ceket:()=>{ const G=new Giysi(govdeKil(.40)), xf=y=>{ const x=ara(.082,.046,yum(kis((y-.60)/.24,0,1))); return [-x,x]; }; G.pano(R3,xf,.39,.845,.006,{pur:.55,cila:.5}); [-1,1].forEach(s=>G.fitil(R1,[.385,.47,.56,.65,.73,.80,.85].map(y=>[s*xf(y)[1],y]),.021)); [.50,.595,.69].forEach(y=>G.pul(R2,G.on(0,y),kure(10,7),[.016,.016,.011])); G.bant(R1,.40,.032,.014,{n:44}); return yaka(G,R1,.040).bitir(.034*K0,.12); },
  elbise:()=>{ const G=new Giysi(new M.Kil().elips(R1,.250,.20,.190,0,.67,0).elips(R1,.355,.17,.285,0,.40,0,{k:.22})); G.bant(R3,.585,.028,.012).bant(R3,.292,.022,.012,{n:48}); const q=G.on(.075,.585), e=(x,y,s,r)=>G.ekle(kure(12,9),R3,[q.p.x+x,q.p.y+y,q.p.z+.020],s,[0,0,r]); e(.046,.006,[.046,.030,.018],.35); e(-.046,.006,[.046,.030,.018],-.35); e(0,0,[.019,.021,.021],0); e(.020,-.050,[.016,.042,.010],.28); e(-.020,-.050,[.016,.042,.010],-.28); return yaka(G,R3,.024).bitir(.034*K0,.12); },
  /* kol: yen (R1), ten (R2), yen kenarı (R3) */
  kolO:()=>kolYap(1), kolS:()=>kolYap(-1), uzunO:()=>kolYap(1,1), uzunS:()=>kolYap(-1,1),
  /* bacak: pantolon (R1), ayakkabı (R2), taban (R3) · şort: şort (R1), ten (R2), ayakkabı (R3) */
  pantO:()=>pantYap(1), pantS:()=>pantYap(-1), sortO:()=>sortYap(1), sortS:()=>sortYap(-1),
  /* saçlar (R1), toka (R2) · sonu S olanlar şapkanın altında kalır */
  kisa:()=>sacTaban().kapsul(R1,[-.20,1.385,.235],[.22,1.365,.235],.100,.075,{k:.06}).bitir(.034*K0,{golge:.10}),
  yan:()=>sacTaban().kapsul(R1,[-.24,1.36,.22],[.10,1.44,.24],.120,.110,{k:.06}).kapsul(R1,[.10,1.44,.24],[.29,1.31,.20],.100,.050,{k:.06}).bitir(.034*K0,{golge:.10}),
  uzun:()=>uzunSac().kapsul(R1,[-.27,1.34,.20],[.02,1.46,.22],.095,.085,{k:.05}).kapsul(R1,[.27,1.34,.20],[.02,1.46,.22],.095,.085,{k:.05}).bitir(.036*K0,{golge:.10}),
  kut:()=>kutSac().kutu(R1,.56,.13,.14,.06,0,1.355,.235,{k:.05}).bitir(.036*K0,{golge:.10}),
  kisaS:()=>perlem(sacTaban()).bitir(.036*K0,{golge:.10}), kisaK:()=>sacTaban().bitir(.036*K0,{golge:.10}), uzunS_:()=>perlem(uzunSac()).bitir(.036*K0,{golge:.10}), kutS:()=>perlem(kutSac()).bitir(.036*K0,{golge:.10}),
  topuz:()=>sacTaban().kure(R1,.165,0,1.60,-.10,{k:.05}).kapsul(R1,[-.27,1.32,.20],[0,1.44,.23],.085,.080,{k:.05}).kapsul(R1,[.27,1.32,.20],[0,1.44,.23],.085,.080,{k:.05}).bitir(.034*K0,{golge:.10}),
  kivir:()=>{ const K=sacTaban(); [[-.30,1.34,.10],[-.14,1.47,.14],[.10,1.49,.13],[.29,1.36,.10],[-.38,1.17,-.02],[.38,1.17,-.02],[-.24,1.45,-.14],[.22,1.46,-.14],[0,1.53,-.05],[-.375,1.03,-.05],[.375,1.03,-.05],[-.16,1.37,.27],[.08,1.39,.28],[-.30,1.18,-.24],[.30,1.18,-.24],[0,1.30,-.34],[-.18,1.05,-.30],[.18,1.05,-.30]].forEach(p=>K.kure(R1,.130,p[0],p[1],p[2],{k:.035})); return K.bitir(.038*K0,{golge:.12}); },
  kel:()=>new M.Kil().elips(R1,.105,.17,.22,.330,1.10,-.09).elips(R1,.105,.17,.22,-.330,1.10,-.09).elips(R1,.33,.17,.12,0,1.08,-.270,{k:.10}).bitir(.034*K0,{golge:.08}),
  sakal:()=>new M.Kil().kapsul(R1,[-.310,1.02,.07],[-.17,.835,.215],.075,.095).kapsul(R1,[-.17,.835,.215],[.17,.835,.215],.095,.095,{k:.04}).kapsul(R1,[.17,.835,.215],[.310,1.02,.07],.095,.075,{k:.04}).bitir(.032*K0,{golge:.06}),
  biyik:()=>new M.Kil().kapsul(R1,[0,1.000,.345],[-.115,.985,.305],.036,.022).kapsul(R1,[0,1.000,.345],[.115,.985,.305],.036,.022,{k:.02}).bitir(.018*K0,{golge:.03}),
  toka:()=>new M.Montaj().ekle(tor(.118,.034,9,28),R1,[0,1.478,-.092],[1,1,1],YATAY,PR).bitir(),
  /* şapkalar: gövde (R1), kurdele ya da siperlik (R2) */
  hasir:()=>{ const Q=new M.Montaj(), o={pur:.85,cila:.08}, y=[0,1.372,-.02], r=[.075,0,0], P=[[.30,-.004],[.50,-.012],[.636,-.018],[.654,-.004],[.646,.012]]; for(let i=1;i<=9;i++) P.push([ara(.640,.402,i/9),.014+(i%2?.010:0)+i*.0012]); [[.390,.034],[.393,.075],[.391,.110],[.386,.145],[.375,.180],[.356,.212],[.328,.242],[.290,.268],[.240,.289],[.180,.303],[.110,.311],[0,.314]].forEach(p=>P.push(p));
    Q.ekle(vazo(P,40),R1,y,1,r,o).ekle(vazo([[.392,.036],[.404,.040],[.407,.072],[.403,.106],[.390,.110]],40),R2,y,1,r,{pur:.5,cila:.6}); [[-.040,.008,.45],[.040,.008,-.45]].forEach(([x,b,a])=>Q.ekle(kure(12,9),R2,[.395*Math.sin(.9)+x*.62,1.372+.066+b,.395*Math.cos(.9)-.02-x*.78],[.050,.030,.024],[0,.9,a],{pur:.5,cila:.6})); return Q.bitir(); },
  kep:()=>{ const Q=new M.Montaj(), o={pur:.72,cila:.12}, y=1.285; return Q.ekle(new T.SphereGeometry(1,30,12,0,TAU,0,Math.PI*.52),R1,[0,y,-.025],[.418,.322,.400],null,o).ekle(vazo([[.408,-.024],[.424,-.018],[.428,.0],[.424,.018],[.412,.024]],36),R1,[0,y,-.025],[1,1,.957],null,o).ekle(kure(28,10),R2,[0,y+.026,.335],[.290,.028,.315],[.215,0,0],o).ekle(kure(12,8),R2,[0,y+.320,-.025],[.042,.022,.042],null,o).ekle(silg(.074,.074,.014,24),R2,[0,y+.168,.312],1,[1.08,0,0],o).bitir(); },
  /* valiz: gövde (R1), koyu parçalar, etiket (beyaz), kayış (R3) */
  valiz:()=>{ const Q=new M.Montaj(), c={pur:.36,cila:.8}, k={pur:.4,cila:.6}; Q.kutu(R1,.44,.56,.24,0,.385,0,{r:.075,pur:.36,cila:.8}); [-.135,-.045,.045,.135].forEach(x=>Q.ekle(pah(.036,.46,.030,.012),R1,[x,.385,.118],1,null,c)); Q.ekle(kusakGeo(.450,.250,.078,.046),R3,[0,.505,0],1,null,k).ekle(pah(.070,.066,.030,.010),R5,[0,.505,.130],1,null,k); [-.10,.10].forEach(x=>Q.ekle(silg(.016,.016,.30,10),R5,[x,.79,-.02],1,null,k)); Q.ekle(pah(.26,.050,.056,.018),R5,[0,.945,-.02],1,null,k); [[-.16,.07],[.16,.07],[-.16,-.07],[.16,-.07]].forEach(([x,z])=>Q.ekle(silg(.052,.052,.036,14),R5,[x,.052,z],1,[0,0,Math.PI/2],k)); Q.ekle(pah(.105,.135,.016,.006),R4,[.150,.285,.140],1,[0,0,-.10],k); return Q.bitir(); }
};
const sacTaban=()=>new M.Kil().elips(R1,.402,.350,.362,0,1.190,-.045,{pur:.5,cila:.55}).elips(R1,.330,.330,.30,0,1.010,.250,{cik:1,k:.05});
const uzunSac=()=>sacTaban().elips(R1,.385,.46,.20,0,.98,-.215,{k:.10}).kapsul(R1,[-.345,1.20,.02],[-.355,.76,.02],.100,.085,{k:.06}).kapsul(R1,[.345,1.20,.02],[.355,.76,.02],.100,.085,{k:.06});
const kutSac=()=>sacTaban().elips(R1,.41,.30,.30,0,1.06,-.12,{k:.10}).kapsul(R1,[-.365,1.20,.06],[-.365,.93,.08],.090,.085,{k:.06}).kapsul(R1,[.365,1.20,.06],[.365,.93,.08],.090,.085,{k:.06});
const perlem=K=>K.kapsul(R1,[-.225,1.300,.235],[-.02,1.335,.262],.068,.054,{k:.05}).kapsul(R1,[.225,1.300,.235],[.02,1.335,.262],.068,.054,{k:.05});
/* kol ve bacak döner profillerdir: dirsek gölgelendiricide büküldüğü için boyunca sık halka taşırlar */
const kolYap=(s,uzun)=>{ const Q=new M.Montaj(), t={pur:.42,cila:.9};
  Q.ekle(vazo(uzun?[[.050,-.306],[.072,-.314],[.081,-.303],[.082,-.27],[.084,-.22],[.087,-.16],[.090,-.10],[.092,-.04],[.092,0],[.084,.045],[.055,.082],[0,.096]]:[[.058,-.188],[.086,-.196],[.095,-.184],[.095,-.15],[.094,-.11],[.093,-.07],[.092,-.03],[.092,0],[.084,.045],[.055,.082],[0,.096]],22),R1,null,1,null,KUMAS)
   .ekle(tor(uzun?.077:.089,.0125,6,22),R3,[0,uzun?-.302:-.184,0],1,YATAY,KUMAS); if(uzun) Q.ekle(tor(.058,.014,6,18),R4,[0,-.322,0],1,YATAY,KUMAS);
  return Q.ekle(vazo([[.044,-.350],[.051,-.325],[.054,-.29],[.056,-.25],[.058,-.21],[.059,-.17]],18),R2,null,1,null,t).ekle(kure(16,11),R2,[0,-.368,0],[.080,.088,.072],null,t).ekle(kure(12,9),R2,[-s*.066,-.350,.040],[.030,.052,.031],[.25,0,-s*.62],t).bitir(); };
/* bacak ekseni gövdenin dışında durur (Dişçik'in kalçası): biçim içeri kaydırılır */
const ayakkabi=(Q,x,c,t)=>{ const o={pur:.4,cila:.8}; Q.ekle(kure(18,12),c,[x,-.362,.045],[.104,.082,.150],null,o).ekle(vazo([[0,-.027],[.90,-.027],[.98,-.016],[1,0],[.98,.016],[.92,.026],[0,.027]],24),t,[x,-.420,.047],[.114,1,.162],null,{pur:.6,cila:.4}); [[.068,-.291,.30],[.098,-.303,.52]].forEach(([z,y,a])=>Q.ekle(kure(10,7),t,[x,y,.045+z],[.044,.010,.012],[a,0,0],o)); return Q; };
const pantYap=s=>{ const Q=new M.Montaj(), x=s*.075; Q.ekle(vazo([[.070,-.330],[.102,-.336],[.109,-.324],[.108,-.26],[.110,-.18],[.113,-.10],[.114,-.02],[.110,.06],[.090,.12]],22),R1,[x,0,0],1,null,KUMAS).ekle(tor(.102,.014,6,22),R1,[x,-.322,0],1,YATAY,KUMAS); return ayakkabi(Q,x,R2,R3).bitir(); };
const sortYap=s=>{ const Q=new M.Montaj(), x=s*.075; Q.ekle(vazo([[.070,-.168],[.121,-.174],[.130,-.162],[.127,-.11],[.122,-.05],[.116,.02],[.108,.08],[.090,.12]],24),R1,[x,0,0],1,null,KUMAS).ekle(tor(.1235,.013,6,24),R1,[x,-.163,0],1,YATAY,KUMAS).ekle(vazo([[.058,-.34],[.060,-.30],[.066,-.25],[.066,-.20],[.064,-.13]],18),R2,[x,0,0],1,null,{pur:.42,cila:.9}).ekle(vazo([[.062,-.345],[.070,-.335],[.073,-.300],[.069,-.274],[.058,-.270]],20),R4,[x,0,0],1,null,KUMAS); return ayakkabi(Q,x,R3,R4).bitir(); };
const TEMEL=new Map();
const temel=k=>{ const n=k+"|"+K0; let g=TEMEL.get(n); if(!g){ g=BICIM[k](); TEMEL.set(n,g); } return g; };
/* işaret renklerini gerçek renklere çevirir: konum ve yön dizileri ortak kalır, yalnız renk dizisi yenidir */
const dogrusal=x=>new T.Color(x).convertSRGBToLinear(), kok255=x=>255*Math.sqrt(kis(x,0,1));
function boya(k,renk){ const g0=temel(k), g=new T.BufferGeometry(), s=g0.attributes.aKR.array, n=new Uint8Array(s.length), C=renk.map(dogrusal), D=dogrusal(KOYU); while(C.length<3) C.push(C[C.length-1]);
  for(let i=0;i<s.length;i+=4){ const R=s[i], G=s[i+1], B=s[i+2]; n[i+3]=s[i+3]; if(R>250&&G>250&&B>250){ n[i]=n[i+1]=n[i+2]=255; continue; } if(R<5&&G<5&&B<5){ n[i]=kok255(D.r); n[i+1]=kok255(D.g); n[i+2]=kok255(D.b); continue; }
    const a=R*R/65025, b=G*G/65025, c=B*B/65025; n[i]=kok255(a*C[0].r+b*C[1].r+c*C[2].r); n[i+1]=kok255(a*C[0].g+b*C[1].g+c*C[2].g); n[i+2]=kok255(a*C[0].b+b*C[1].b+c*C[2].b); }
  ["position","normal","aKM"].forEach(q=>g.setAttribute(q,g0.attributes[q])); g.setAttribute("aKR",new T.BufferAttribute(n,4,true)); g.setIndex(g0.index); g.boundingSphere=g0.boundingSphere;
  g.userData.birak=()=>{ ["position","normal","aKM"].forEach(q=>g.deleteAttribute(q)); g.index=null; g.dispose(); }; return g; }
/* gözlük: güneş gözlüğü alında, okuma gözlüğü gözde */
const gozlukGeo=gunes=>kg("gozluk"+(gunes?"g":""),()=>{ const Q=new M.Montaj(), y=gunes?1.375:1.105, z=gunes?.300:.322, e=gunes?-.62:0; [-1,1].forEach(s=>{ if(gunes) Q.ekle(kure(18,12),"#1b2f3b",[s*.135,y,z],[.115,.085,.030],[e,s*.16,0],CM); else Q.ekle(tor(.098,.013,8,28),"#3a4b57",[s*.140,y,z+.005],[1,.95,1],[0,s*.22,0],PR); if(!gunes) Q.ekle(silg(.010,.010,.30,8),"#3a4b57",[s*.300,y,z-.16],1,[Math.PI/2,0,0],PR); }); Q.kutu(gunes?"#ffc531":"#3a4b57",.075,.018,.018,0,y+.012,z+(gunes?.028:.018),{r:.006}); return Q.bitir(); });
const makineGeo=()=>kg("makine",()=>{ const Q=new M.Montaj(), P=new T.CatmullRomCurve3([[-.115,.60,.225],[-.185,.70,.165],[-.165,.815,.02],[0,.85,-.13],[.165,.815,.02],[.185,.70,.165],[.115,.60,.225]].map(p=>new T.Vector3(...p))); Q.ekle(new T.TubeGeometry(P,30,.014,7),"#17323f",[0,0,0],1,null,{pur:.7}).kutu("#24404f",.27,.17,.10,0,.565,.265,{r:.03,pur:.5}).kutu("#dfe9ec",.27,.045,.102,0,.635,.265,{r:.016,pur:.4}).ekle(silg(.062,.062,.08,20),"#17323f",[0,.555,.330],1,[Math.PI/2,0,0],PR).ekle(silg(.046,.046,.09,20),"#8fd6f2",[0,.555,.332],1,[Math.PI/2,0,0],CM).ekle(silg(.018,.018,.03,10),MER,[.085,.665,.265],1,null,PR); return Q.bitir(); });
/* ruh hâlleri: ağrı (el yanakta) ve rahatlama */
function ruhKayit(){ if(M.RUH.lm2agri) return; M.RUH.lm2agri={g:.70,ak:-.62,aw:.80,kv:1,kh:.002,ka:-.50,yn:.34,egX:.05,egZ:.06,aS:2.66,bS:.62,kS:.30,gy:-.25,gx:-.15}; M.RUH.lm2dert={g:.88,ak:-.38,aw:.74,kv:1,kh:.010,ka:-.40,yn:.30,aO:.14,aS:.14}; M.RUH.lm2iyi={ak:.85,aa:.16,aw:1.02,yn:.70}; M.RUH.lm2sevinc={mg:1,ak:1,aa:.80,aw:1.12,yn:.95,aO:2.35,aS:2.35,kO:.05,kS:.05}; }
let YolcuS=null;
/* y: yolcuYap() çıktısı · M.Maskot'un iskeletini kullanır: aynı pozlar, aynı yaylar */
function yolcuSinifi(){ if(YolcuS) return YolcuS; T=T||window.THREE; ruhKayit();
  return YolcuS=class extends M.Maskot{
    constructor(y,o){ super(Object.assign({evre:0},o||{})); this.y=y; this.kir=[]; this.aks.clear(); const g=(k,r)=>{ const q=boya(k,r); this.kir.push(q); return q; }, ek=(q,m)=>{ const a=this.ag(q,m||this.mL); this.ic.add(a); return a; };
      this.ic.children[0].geometry=g("bas",[y.ten,y.burun]); this.YU.uYer.value.set(.142,1.112,.948,.90); this.YU.uGozR.value.copy(dogrusal(y.goz));
      const elb=y.govde==="elbise", uz=y.govde==="ceket", kn=y.govde==="cizgili"||y.govde==="duz"?y.desen:y.giysi; ek(g(y.govde,[y.giysi,elb?y.giysi:y.pantolon,y.desen]));
      this.kO.geometry=g(uz?"uzunO":"kolO",[y.giysi,y.ten,kn]); this.kS.geometry=g(uz?"uzunS":"kolS",[y.giysi,y.ten,kn]); this.kO.position.set(-.262,.745,.01); this.kS.position.set(.262,.745,.01);
      const kisa=elb||y.sort, bc=kisa?[elb?y.giysi:y.pantolon,y.ten,y.ayak]:[y.pantolon,y.ayak,y.ayak==="#ffffff"?"#ffb42e":"#ffffff"]; this.lO.geometry=g(kisa?"sortO":"pantO",bc); this.lS.geometry=g(kisa?"sortS":"pantS",bc);
      this.sac=ek(g(y.stil,[y.sac,y.toka])); if(y.stil==="topuz") ek(g("toka",[y.toka])); if(y.sakal) ek(g("sakal",[y.sac])); if(y.biyik) ek(g("biyik",[y.sac])); if(y.sapka) this.sapka=ek(g(y.sapka,y.sapkaR),this.mA); if(y.gozluk) ek(gozlukGeo(y.gozluk==="gunes"),this.mA); if(y.makine) ek(makineGeo(),this.mA);
      this.valiz=this.ag(g("valiz",[y.valiz,"#24404f",y.kayis]),this.mL); this.valiz.position.set(.62,0,.02); this.valiz.rotation.y=-.35; this.kok.add(this.valiz); this.yur=0; this.yurH=0; this.adim=Math.random()*6; this.boyH=this.boy=y.boy; this.baz="lm2iyi"; }
    evre(){ this.boyH=this.boy=1; return this; }
    tik(dt){ super.tik(dt); dt=Math.min(dt,.05); this.yur+=(this.yurH-this.yur)*(1-Math.exp(-9*dt)); const k=this.yur; if(k>.01){ this.adim+=dt*11*k; const a=Math.sin(this.adim)*.62*k; this.lO.rotation.x+=a; this.lS.rotation.x-=a; this.kO.rotation.x-=a*.8; this.kS.rotation.x+=a*.3; this.govde.position.y+=Math.abs(Math.cos(this.adim))*.045*k; this.lO.position.y+=Math.max(0,-Math.cos(this.adim))*.05*k; this.lS.position.y+=Math.max(0,Math.cos(this.adim))*.05*k; }
      const v=this.valiz, q=this.don.rotation.y; v.rotation.z=-.42*k*Math.sign(Math.sin(q)||1); v.position.set(ara(.62,-Math.sin(q)*.62,k),Math.abs(Math.sin(this.adim*.5))*.012*k,ara(.04,.16,k)); }
    birak(){ super.birak(); this.kir.splice(0).forEach(g=>g.userData.birak()); }
  };
}
/* tek resim: özet kartlarındaki yüzler. ad: lm2y:<tohum>-<ülke sırası>-<yaş>-<cins>:<ruh> */
function yolcuResim(){ if(!M||!M.resimKur||M.resimKur.lm2y) return; M.resimKur.lm2y=(a,b)=>{ T=T||window.THREE; const S=yolcuSinifi(), k0=K0; K0=1.35; let y; try{ y=new S(yolcuCoz(a),{sade:dene(()=>M.kademe(),2)===0}); }finally{ K0=k0; } y.ruh(b==="tam"?"lm2iyi":b||"lm2iyi"); y.valiz.visible=b==="tam"; for(let i=0;i<26;i++) y.tik(.04); y.kirp=9; y.tik(.001); const s=y.y.sapka==="hasir"; return b==="tam"?{kok:y.kok,orta:.80,by:2.02,yaw:-.25,pit:.14,birak:()=>y.birak()}:{kok:y.kok,orta:s?1.14:1.12,by:s?1.40:1.22,yaw:-.18,pit:.05,birak:()=>y.birak()}; }; }

/* ------------------------------------------------------------------ */
/* 4) YOLCULAR VE ŞİKÂYETLERİ                                           */
/* ------------------------------------------------------------------ */
const BOLUM={ op1:{ad:"Muayene",renk:"tea",e:"muayene odasında"}, endo:{ad:"Endodonti",renk:"mercan",e:"endodontide"}, perio:{ad:"Periodontoloji",renk:"pembe",e:"periodontolojide"}, surgery:{ad:"Cerrahi",renk:"mavi",e:"cerrahide"}, implant:{ad:"İmplantoloji",renk:"mor",e:"implantolojide"}, lab:{ad:"Protez",renk:"sari",e:"protez bölümünde"}, xray:{ad:"Röntgen",renk:"mavi",e:"röntgende"} };
/* Şikâyet cümleleri oyun.js CASE_TALK'tan harfi harfine alındı; bölümü tartışmasız olmayanlar listede yok.
   Biçim: [cümle, doğru bölüm, yanlış, yanlış, neden, {a:[yaş aralığı], ag: ağrılı mı, par: çocuğu için gelen veli}]
   Kural: şikâyeti olan hastaya "Muayene" yanlış seçenek olarak sunulmaz (önce muayene edilmek yanlış değildir). */
const SIKAYET=[
  ["Gece zonklayan ağrım var, sıcak içince artıyor.","endo","perio","implant","Gece zonklaması ve sıcakla artan ağrı pulpa iltihabını düşündürür; tedavisi endodontidedir.",{ag:1}],
  ["Kanal tedavim yarım kaldı, dişim hassas.","endo","perio","lab","Yarım kalan kanal tedavisi endodontide tamamlanır.",{ag:1}],
  ["Kanal tedavim başlıyor; ağzıma lastik örtü takılacakmış.","endo","surgery","lab","Lastik örtü, kanal tedavisinde dişi tükürükten ayırmak için endodontide takılır."],
  ["Diş fırçalarken dişetlerim kanıyor.","perio","endo","lab","Fırçalarken kanama diş eti iltihabının sık görülen belirtisidir; diş etine periodontoloji bakar."],
  ["Ağzımda kötü koku var, dişim sallanıyor.","perio","endo","lab","Kötü kokuyla birlikte sallanan diş, dişi tutan dokuların hastalığını düşündürür; periodontoloji değerlendirir.",{a:[40,74]}],
  ["Diş taşı temizliği yaptırmak istiyorum.","perio","surgery","endo","Diş taşı temizliği periodontolojinin temel işlemidir."],
  ["Dişeti ameliyatı olacağım, nelere dikkat etmeliyim?","perio","endo","lab","Diş eti ameliyatlarını periodontoloji yapar, öncesini ve sonrasını da o anlatır.",{a:[30,68]}],
  ["Yirmi yaş dişim şişti, ağzımı açamıyorum.","surgery","endo","implant","Yirmi yaş dişi çevresindeki şişlik ve ağzı açamama cerrahide değerlendirilir.",{a:[18,32],ag:1}],
  ["Çekimden önce iğne yapılacakmış, çok korkuyorum.","surgery","lab","perio","Diş çekimi ve öncesindeki lokal anestezi cerrahide yapılır."],
  ["Kan sulandırıcı kullanıyorum, dişim çekilebilir mi?","surgery","lab","endo","Çekimi cerrahi planlar; kan sulandırıcı, ilacı yazan hekime danışılmadan kesilmez.",{a:[50,84]}],
  ["Dişim çekildi ama kanama durmuyor.","surgery","perio","endo","Çekim sonrası kanamayı cerrahi kontrol eder, tampon ve gerekirse dikişle durdurur.",{ag:1}],
  ["Diş çekimi için randevum vardı.","surgery","endo","perio","Diş çekimleri cerrahide yapılır."],
  ["Çenemde ağrısız bir şişlik var, röntgen çekildi.","surgery","implant","lab","Çenedeki şişliğin nedenini araştırmak ve tedavi etmek çene cerrahisinin işidir."],
  ["İmplant ameliyatım bugün.","implant","endo","lab","İmplant, implantoloji bölümünde yerleştirilir.",{a:[35,74]}],
  ["İmplantımın etrafı kızardı.","implant","endo","lab","İmplant çevresindeki kızarıklık iltihap belirtisi olabilir; implantoloji kontrol eder.",{a:[35,76]}],
  ["İmplant üstü kronum gevşedi.","implant","endo","perio","Gevşeyen implant üstü kronun bağlantısı implantolojide kontrol edilir.",{a:[35,76]}],
  ["İmplantlarıma kron takılacak.","implant","perio","endo","Bu klinikte implant üstü kron implant odasında takılır; kronu protez bölümü hazırlar.",{a:[35,76]}],
  ["Yeni kron için ölçü alınacaktı.","lab","endo","surgery","Kron ölçüsü protez bölümünde alınır."],
  ["Ölçü alınırken midem bulanıyor.","lab","perio","surgery","Ölçüyü protez bölümü alır; bulantıyı azaltmak için kaşığı ve oturuşu ayarlar."],
  ["Ölçümden model hazırlanacakmış; ölçü nasıl korunuyor?","lab","surgery","endo","Ölçünün saklanması ve modelin dökülmesi protez bölümünün işidir."],
  ["Protezim damağımı vuruyor.","lab","perio","surgery","Vuran protez, protez bölümünde düzeltilir.",{a:[58,86],ag:1}],
  ["Protezim konuşurken düşüyor.","lab","perio","endo","Protezin tutuculuğu ve kapanışı protez bölümünde kontrol edilir.",{a:[58,86]}],
  ["Protezimi nasıl temizleyip saklamalıyım?","lab","perio","surgery","Protezin temizliğini ve saklanmasını protez bölümü anlatır.",{a:[58,86]}],
  ["İlk kez protez yaptıracağım, süreç nasıl işliyor?","lab","endo","surgery","Ölçüden teslime kadar protezin bütün aşamalarını protez bölümü yürütür.",{a:[55,84]}],
  ["Geçici kronum düştü!","lab","perio","surgery","Düşen geçici kronu protez bölümü temizleyip yeniden yapıştırır."],
  ["Dişime kron yapılacak, geçici diş takılacakmış.","lab","endo","surgery","Kron hazırlanana kadar dişi koruyan geçici kronu protez bölümü takar."],
  ["Dolgum düştü.","op1","surgery","implant","Düşen dolgunun yeri muayenede kontrol edilir, dolgu yenilenir."],
  ["Ön dişimdeki dolgunun rengi değişti.","op1","surgery","perio","Rengi değişen dolgu muayenede değerlendirilir; cilalanır ya da yenilenir."],
  ["Dolgudan sonra dişim hassaslaştı.","op1","implant","surgery","Dolgudan sonraki hassasiyette önce muayenede dolgunun yüksekliğine ve kenarlarına bakılır.",{ag:1}],
  ["Çocuğumun dişleri kaç tane olmalı, düzgün mü sürüyor?","op1","implant","surgery","Dişlerin sayısı ve sürme sırası muayenede değerlendirilir.",{a:[28,42],par:1}],
  ["Panoramik röntgen çekilecekmiş, nelere dikkat etmeliyim?","xray","op1","lab","Panoramik film röntgen odasında çekilir; önce takılar ve metal eşyalar çıkarılır."],
  ["Dişimin tek röntgeni çekilecek.","xray","perio","lab","Tek bir dişi gösteren film röntgen odasında çekilir."],
  ["Röntgen görüntüm bulanık çıktı, tekrar mı çekilecek?","xray","endo","lab","Görüntünün neden bulanık çıktığına röntgende bakılır, gerekirse çekim yinelenir."],
  ["İmplant için üç boyutlu tomografi istendi.","xray","implant","surgery","İmplant planından önce istenen tomografi röntgende çekilir.",{a:[32,74]}]
];
/* ülkeler: selam sözü kendi dilinde; adlar Türkçe okunuşu kolay olanlardan */
const ULKE=[
  ["Yunanistan","Yassas!","Eleni Katerina Sofia Despina","Nikos Yorgos Kostas Dimitris","siyah kestane kahve",[1,2,3]], ["Almanya","Hallo!","Lena Greta Anna Heidi","Lukas Jonas Klaus Stefan","kumral sari kahve",[0,1]], ["İtalya","Ciao!","Chiara Francesca Bianca","Marco Luca Paolo","siyah kestane kahve",[1,2]],
  ["Fransa","Bonjour!","Claire Sophie Margot","Pierre Louis Antoine","kestane kahve siyah",[0,1,2]], ["Hollanda","Hallo!","Emma Femke Lotte","Daan Willem Pieter","sari kumral kizil",[0,1]], ["İngiltere","Hello!","Emily Grace Olivia","Harry George Thomas","kahve kizil kumral",[0,1,4]],
  ["İspanya","¡Hola!","Lucia Carmen Marta","Pablo Diego Sergio","siyah kestane",[1,2,3]], ["İsveç","Hej!","Astrid Elsa Maja","Erik Lars Nils","sari kumral",[0,1]], ["Norveç","Hei!","Ingrid Nora Solveig","Magnus Olav Sigurd","sari kumral kizil",[0,1]], ["Danimarka","Hej!","Freja Karen Signe","Mikkel Anders Jens","sari kumral kahve",[0,1]],
  ["Finlandiya","Hei!","Aino Helmi Venla","Mikko Eero Juhani","sari kumral",[0,1]], ["Polonya","Cześć!","Zofia Hanna Maja","Piotr Marek Jan","kumral kahve sari",[0,1]], ["Ukrayna","Pryvit!","Olena Daria Oksana","Taras Andriy Bohdan","kumral sari kestane",[0,1]], ["Romanya","Bună!","Ioana Elena Raluca","Andrei Mihai Radu","kestane siyah kahve",[1,2]],
  ["Bulgaristan","Zdravei!","Raya Mila Ivana","Georgi Ivan Petar","kestane siyah kahve",[1,2]], ["Avusturya","Servus!","Johanna Leonie Marie","Felix Max Tobias","kumral kahve",[0,1]], ["Belçika","Bonjour!","Louise Elise Charlotte","Arthur Jules Victor","kahve kumral kestane",[0,1,4]], ["İrlanda","Hello!","Fiona Nora Maeve","Liam Conor Sean","kizil kahve",[0]],
  ["İsviçre","Grüezi!","Laura Mia Regula","Noah Urs Reto","kumral kahve",[0,1]], ["Portekiz","Olá!","Ines Beatriz Joana","Tiago Rui Duarte","siyah kestane",[1,2,3]], ["Japonya","Konnichiwa!","Yuki Hana Aiko","Kenji Haruto Daichi","siyah",[0,1]]
];
const ulkeNo=ad=>ULKE.findIndex(u=>u[0]===ad);
/* kalkış limanından ülke: ilk yolcu gerçekten oralıdır; öbürleri aynı gemiyle gezen turistler */
const LIMAN_ULKE=[[/rodos|kos\b|istanköy|midilli|sakız|sisam|simi|sömbeki|girit|kandiye|hanya|pire|atina|selanik|santorini|mikonos|patmos|leros|kalimnos|meis|korfu/i,"Yunanistan"],[/napoli|venedik|bari|brindisi|ancona|cenova|sicilya|palermo|roma|livorno|messina|trieste/i,"İtalya"],[/marsilya|nice|toulon|korsika/i,"Fransa"],[/barselona|valensiya|malaga|mayorka/i,"İspanya"],[/lizbon|porto/i,"Portekiz"],[/varna|burgaz/i,"Bulgaristan"],[/köstence/i,"Romanya"],[/odesa/i,"Ukrayna"]];
const limanUlkesi=yer=>{ const q=LIMAN_ULKE.find(x=>x[0].test(String(yer||""))); return q?ulkeNo(q[1]):-1; };
/* şapkanın altında tepesi düz saç: perçem şapkadan taşmaz */
const SAPKALI={kisa:"kisaS",yan:"kisaS",uzun:"uzunS_",kut:"kutS"};
/* görünüş yalnız tohum, ülke, yaş ve cinsten çıkar: aynı kişi her yerde aynı görünür */
const yolcuKodu=y=>[y.t,y.u,y.yas,y.f?1:0].join("-");
function yolcuCoz(k){ const [t,u,yas,f]=String(k).split("-").map(Number); return yolcuYap(t||1,kis(u||0,0,ULKE.length-1),yas||34,!!f); }
function yolcuYap(t,u,yas,f){ const r=zar(t^0x5bd1e995), W=ULKE[u], ad=sec1(W[f?2:3].split(" "),r), ten=TEN[sec1(W[5],r)], yasli=yas>=60, kis_=dene(()=>A.campusSeason(),"yaz")==="kis", G=karistir(GIY,r);
  const y={t,u,yas,f,ad,ulke:W[0],selam:W[1],ten,burun:({"#ffe0c7":"#ffb9a0","#fbd3b0":"#f3a88a","#eebc90":"#d98f6c","#d8a273":"#b97650","#b07c50":"#8f5a38"})[ten],goz:sec1(ten===TEN[0]?["#2f7fb0","#3f8f6a","#6a4a32"]:["#5a3a26","#6a4a32","#3f6f52"],r),sac:yasli?(r()<.5?SACR.kir:SACR.ak):SACR[sec1(W[4].split(" "),r)],toka:G[3],giysi:G[0],desen:"#ffffff",pantolon:sec1(PAN,r),ayak:sec1(AYK,r),valiz:VAL[Math.floor(r()*VAL.length)],kayis:"#ffffff",boy:(f?.97:1.02)*(yasli?.97:1)};
  if(y.valiz===y.giysi) y.valiz=VAL[(VAL.indexOf(y.valiz)+2)%VAL.length]; y.kayis=y.valiz==="#ffb42e"?"#ff6b57":"#ffd76a"; const q=r(), b=r(), g=r(), s=r();
  if(f){ y.stil=yasli?(q<.5?"topuz":"kut"):q<.34?"uzun":q<.56?"kut":q<.80?"topuz":"kivir"; y.govde=b<.36?"elbise":b<.58?"cicekli":b<.80?"cizgili":"duz"; } else { y.stil=yasli&&q<.55?"kel":q<.44?"kisa":q<.86?"yan":"kivir"; y.govde=b<.30?"cicekli":b<.56?"cizgili":b<.78?"ceket":"duz"; if(g<.30) y.sakal=1; else if(g<.44) y.biyik=1; }
  if(y.govde==="cicekli") y.desen=sec1(["#fff3cf","#ffffff"],r); if(y.govde==="cizgili"){ y.desen=y.giysi; y.giysi="#ffffff"; } if(y.govde==="ceket"){ y.giysi=sec1(["#2f5f8a","#4a5a66","#8a6f52"],r); y.desen="#ffffff"; if(y.pantolon===y.giysi) y.pantolon="#e9dcc0"; }
  y.sort=!kis_&&!yasli&&y.govde!=="ceket"&&y.govde!=="elbise"&&r()<.42; if(y.stil!=="kivir"&&y.stil!=="topuz"){ if(s<(f?.40:.26)){ y.sapka="hasir"; y.sapkaR=["#f0d08a",G[2]]; } else if(!f&&s<.44){ y.sapka="kep"; y.sapkaR=[G[2],"#ffffff"]; } }
  if(yasli&&r()<.6) y.gozluk="oku"; else if(!y.sapka&&!yasli&&(y.stil==="uzun"||y.stil==="kisa")&&r()<.5) y.gozluk="gunes"; if(y.sapka) y.stil=y.sapka==="kep"&&y.stil!=="kel"?"kisaK":SAPKALI[y.stil]||y.stil; if(r()<.30&&y.govde!=="ceket") y.makine=1; return y; }
/* bir seferin üç yolcusu: üç ayrı bölüm, son görülen cümleler geri plana atılır */
function yolcular(sefer){ const s0=tohum(sefer.id||sefer.ad), r=zar(s0), L=kayit(), eski=Array.isArray(L.d)?L.d:[], G={}; SIKAYET.forEach((q,i)=>{ (G[q[1]]=G[q[1]]||[]).push(i); });
  const od=karistir(Object.keys(G),r).slice(0,3), ev=limanUlkesi(sefer.nereden), uz=karistir(ULKE.map((_,i)=>i).filter(i=>i!==ev),r), adlar={};
  return od.map((o,k)=>{ const hav=G[o].slice().sort((a,b)=>eski.lastIndexOf(a)-eski.lastIndexOf(b)), taze=hav.filter(i=>eski.indexOf(i)<0), i=taze.length?sec1(taze,r):hav[0], q=SIKAYET[i], x=q[5]||{}, a=x.a||[22,70], yas=Math.round(ara(a[0],a[1],r())), u=k===0&&ev>=0?ev:uz[k];
    let f=r()<.5, t=(s0+k*7919)>>>0, y=yolcuYap(t,u,yas,f); for(let n=0;n<5&&adlar[y.ad];n++){ t=(t+104729)>>>0; y=yolcuYap(t,u,yas,f); } adlar[y.ad]=1;
    return Object.assign(y,{no:i,sik:q[0],dogru:q[1],neden:q[4],ag:!!x.ag,par:!!x.par,sec:karistir([q[1],q[2],q[3]],r)}); }); }
/* geçen seferlerin cümlelerini hatırlar (en çok 18) */
const gorulen=L0=>{ const L=kayit(); L.d=(Array.isArray(L.d)?L.d:[]).concat(L0).slice(-18); };
/* -den / -dan / -ten / -tan; özel adda kesme işaretiyle, cins adda bitişik ("Açıktaki gemilerden"), iyelikli adda n ile ("Kuşadası’ndan") */
function den(ad){ const s=String(ad||"").trim(), k=s.toLocaleLowerCase("tr"), v=(k.match(/[aıoueiöü]/g)||["e"]).pop(), t=/[fstkçşhp]$/.test(k), n=/(ası|esi|burnu|koyu|köyü|limanı|sahili|kalesi|boğazı|hisarı)$/.test(k), ozel=s.split(/\s+/).every(q=>q.charAt(0)!==q.charAt(0).toLocaleLowerCase("tr")); return s+(ozel?"’":"")+(n?"n":"")+(t?"t":"d")+("aıou".indexOf(v)>=0?"an":"en"); }

/* ------------------------------------------------------------------ */
/* 5) DENİZ BAĞI: seferler, yanaşma olayı, kamera                       */
/* ------------------------------------------------------------------ */
const sahneApi=()=>{ const K=window.__c3d; return K&&K.stage&&K.stage.isConnected&&!K.stage._bitti?K:null; };
const limanda=()=>dene(()=>A.brCur()==="liman",false);
/* 3B açılamayan cihaz: seferler yine saatten hesaplanır, izlenecek sahne olmaz */
let SAHNESIZ=null;
const ucYok=()=>dene(()=>A.ISO_STATE.mode3d===false||!A.webglOK(),false);
const sahnesiz=()=>{ const D=window.TEPSI_DENIZ; if(!D||!D.tarife||!limanda()) return null; const kr=kruvazGunu(); if(!SAHNESIZ||SAHNESIZ.kr!==kr) SAHNESIZ={kr,D:D.tarife({kruvaziyer:kr})}; return SAHNESIZ.D; };
const denizAl=()=>{ const K=sahneApi(); return K?dene(()=>K.deniz,null)||(K.kiyi?sahnesiz():null):ucYok()?sahnesiz():null; };
const izlenir=()=>{ const K=sahneApi(); return !!(K&&K.flyTo); };
/* varışa göre sıralı sefer listesi; deniz bölümü yoksa ya da boşsa [] */
function seferler(n){ const D=denizAl(); if(!D||typeof D.seferler!=="function") return []; const L=dene(()=>D.seferler(n||14),null); if(!Array.isArray(L)) return []; return L.filter(s=>s&&s.id!=null&&isFinite(s.varis)).sort((a,b)=>a.varis-b.varis); }
const durumu=s=>s.durum||(Date.now()<s.varis?"yolda":Date.now()<(s.kalkis||Infinity)?"iskelede":"ayriliyor");
const yolculu=s=>s.tur==="feribot"||s.tur==="gemi";
const karsilanir=s=>yolculu(s)&&durumu(s)==="iskelede"&&!(s.yolcu===0)&&!karsilandi(s.id);
/* şimdi karşılanabilecek sefer: önce feribot, sonra bütün gün yanaşık duran gemi */
const bekleyen=L=>(L||seferler()).filter(karsilanir).sort((a,b)=>(a.tur==="gemi")-(b.tur==="gemi")||b.varis-a.varis)[0]||null;
/* sıradaki tekne: henüz yanaşmamış ilk sefer */
const siradaki=L=>(L||seferler()).filter(s=>s.tur!=="gemi"&&s.varis>Date.now()&&durumu(s)!=="ayriliyor")[0]||null;
const iki=n=>String(n).padStart(2,"0"), saatYaz=t=>{ const d=new Date(t); return iki(d.getHours())+":"+iki(d.getMinutes()); };
const sayim=ms=>{ const s=Math.max(0,Math.ceil(ms/1000)); return s>=3600?Math.floor(s/3600)+" sa "+iki(Math.floor(s/60)%60)+" dk":Math.floor(s/60)+":"+iki(s%60); };
const sayimSoz=ms=>{ const s=Math.max(0,Math.ceil(ms/1000)), d=Math.floor(s/60); return (d?d+" dakika ":"")+(s%60||!d?(s%60)+" saniye":""); };
const kisaSure=ms=>{ const s=Math.max(0,Math.round(ms/1000)); return s<60?s+" sn":s<3600?Math.round(s/60)+" dk":Math.round(s/3600)+" saat"; };
/* kamera tekneye uçar: deniz bölümü yer veriyorsa o, yoksa plandaki yanaşma yeri */
function izle(s){ const K=sahneApi(); if(!K||!K.flyTo) return false; const D=denizAl(), P=dene(()=>K.plan,null); let c=D&&typeof D.izle==="function"?dene(()=>D.izle(s&&s.id),null):null; if(c&&c.tx==null&&c.x!=null) c={tx:c.x,tz:c.z}; if(!c||c.tx==null){ const Y=P&&P.yanas, y=Y&&(Y[s&&s.tur]||Y.feribot); if(!y) return false; c=s&&s.tur==="gemi"?{tx:y.x+4,tz:y.z+4}:{tx:y.x-1.5,tz:y.z+1}; }
  K.flyTo(Object.assign({dist:s&&s.tur==="gemi"?62:40,yaw:.56,pitch:.50},c),az()?1:1000); titres("hafif"); return true; }
/* olay tek kez bağlanır; sahne yeniden kurulunca yeni D'ye geçilir */
let bagliD=null; const gelenler=new Set();
function denizBagla(){ const D=denizAl(); if(!D||D===bagliD) return; bagliD=D; gelenler.clear(); seferler().forEach(s=>{ if(durumu(s)==="iskelede") gelenler.add(String(s.id)); });
  if(typeof D.on==="function") dene(()=>D.on("yanasti",e=>{ if(D===bagliD) dene(()=>yanasti(e)); })); }
/* olaydaki tekne hangi sefer? kimlik, tür ya da en son yanaşan */
function seferBul(e){ const L=seferler(), ic=e&&typeof e==="object"?[e.id,e.sefer&&e.sefer.id,e.sefer,e.gemi&&e.gemi.id,e.gemi,e.tur]:[e]; for(const k of ic){ if(k==null||typeof k==="object") continue; const s=L.find(q=>String(q.id)===String(k))||L.filter(q=>q.tur===k&&durumu(q)==="iskelede").sort((a,b)=>b.varis-a.varis)[0]; if(s) return s; } return L.filter(s=>durumu(s)==="iskelede"&&s.tur!=="gemi").sort((a,b)=>b.varis-a.varis)[0]||null; }
function yanasti(e){ const s=seferBul(e); if(!s) return; const k=String(s.id); if(gelenler.has(k)) return; gelenler.add(k); haber(s); hapCiz(); if(TAR) TAR.tazele(); }

/* ------------------------------------------------------------------ */
/* 6) TARİFE: küçük hap ve alttan sayfa                                 */
/* ------------------------------------------------------------------ */
let EK=null;                                      // açık klinik ekranına eklenenler: {kok,hap,...}
function hapKur(kok){ const ust=kok.querySelector(".kl-ust"), sube=kok.querySelector(".kl-sube"), alt=kok.querySelector(".kl-alt"); if(!ust||!sube||!alt) return null;
  const im=h("span",{class:"lm2-hap-im"}), yz=h("b",null,""), nk=h("i",{class:"lm2-hap-n","aria-hidden":"true",hidden:true}), hap=h("button",{type:"button",class:"lm2-hap",hidden:true,onclick:()=>{ titres("sec"); tarife(); }}, im, yz, nk), sira=h("div",{class:"lm2-sira"});
  sube.replaceWith(sira); sira.append(sube,hap); return EK={kok,alt,hap,im,yz,nk,tur:"",haber:null}; }
function hapCiz(){ if(!EK||!EK.kok.isConnected) return; const L=seferler(), b=odulKalan()>0?bekleyen(L):null, s=b&&b.tur!=="gemi"?b:siradaki(L), {hap,im,yz,nk}=EK; if(!s){ hap.hidden=true; return; }
  if(hap.hidden){ hap.hidden=false; if(!az()&&hap.animate) hap.animate([{transform:"scale(.6)",opacity:0},{transform:"scale(1.06)",opacity:1,offset:.7},{transform:"none"}],{duration:320,easing:"ease-out"}); }
  const ad=tekneAdi(s); if(EK.tur!==ad){ EK.tur=ad; im.replaceChildren(tekneResmi(s,38)); }
  const d=durumu(s), t=s===b?"İskelede":d==="yanasiyor"?"Geliyor":sayim(s.varis-Date.now()); if(yz.textContent!==t) yz.textContent=t; hap.classList.toggle("var",s===b); hap.classList.toggle("gelir",d==="yanasiyor"); nk.hidden=!b;
  const a=s===b?`Gemi tarifesi. ${s.ad} iskelede, yolcular karşılanmayı bekliyor`:`Gemi tarifesi. Sıradaki: ${s.ad}, ${d==="yanasiyor"?"yanaşıyor":kisaSure(s.varis-Date.now())+" sonra"}`; if(hap.getAttribute("aria-label")!==a) hap.setAttribute("aria-label",a); }

const kruvazGunu=()=>dene(()=>A.brCruiseDay(),false), kruvazKalan=()=>(3-Math.floor(Date.now()/864e5)%3)%3;
const sade=t=>String(t||"").replace(/[\u{1F1E6}-\u{1F1FF}\p{Extended_Pictographic}\uFE0F\u200D]/gu,"").replace(/\s{2,}/g," ").trim();
/* turist vakası: Hastalar sayfasındaki "liman" satırıyla aynı kural, aynı sayaç */
function turVaka(){ return dene(()=>{ A.resetDaily(); if(!(Number(A.S.clinic.buildTier)>=1)) return null; const kr=kruvazGunu(), en=kr?2:1, n=A.S.daily.limanTourN||0; if(n>=en) return null; const p=A.LIMAN_TOUR_CASES[(new Date().getDate()+n)%A.LIMAN_TOUR_CASES.length]; return p?{p,kr,ulke:sade(p.country)}:null; },null); }
function turAc(v){ A.openLimanTourCase(v.p,v.kr?1.5:1,()=>{ dene(()=>A.sahneImzaYenile()); dene(()=>A.liveCoins()); }); }
/* gemi yolu resmi: kalkış adası solda, Mavi Liman sağda; tekne arada ilerler */
const YOL_ADA='<path d="M-6 74C4 44 26 26 52 24c24-2 40 18 58 34 8 8 14 12 18 16Z" fill="#7FA865"/><path d="M-6 74c8-20 22-30 40-32 20-2 34 14 48 32Z" fill="#94B976"/><g fill="#fff"><path d="M30 62V50h13v12ZM47 66V52h15v14ZM66 68V56h12v12ZM20 68v-9h9v9ZM52 48v-9h10v9Z"/></g><path d="M47 52a7.500 6 0 0 1 15 0Z" fill="#2F8FE0"/><path d="M29 50h15v-2.500H29ZM65 56h14v-2.500H65ZM19 59h11v-2.300H19ZM51 39h12v-2.300H51Z" fill="#E07A54"/><path d="M34 55.500h3v3h-3ZM53 57h3.500v9H53ZM70 60h3v3h-3ZM55.500 42h3v3h-3Z" fill="#2B5E86"/>';
const YOL_LIMAN='<path d="M0 60h96v20H0Z" fill="#E7D2AC"/><path d="M0 60h96v4H0Z" fill="#F8EBD0"/><path d="M4 66h10M20 71h12M42 66h9M60 71h12M80 66h10" stroke="#D2B98C" stroke-width="2" stroke-linecap="round"/><path d="M34 60V28h34v32Z" fill="#fff"/><path d="M30 29h42l-4-7H34Z" fill="#E07A54"/><path d="M48 60V47h9v13Z" fill="#2F8FE0"/><path d="M39 34h6v6h-6ZM57 34h6v6h-6Z" fill="#8FD0EE"/><path d="M49.500 33h3v3h3v3h-3v3h-3v-3h-3v-3h3Z" fill="#FF6B57"/><path d="M76 60V34" stroke="#17323F" stroke-width="2.400" stroke-linecap="round"/><path d="M76 34h14l-4 4.500 4 4.500H76Z" fill="#17B3BD"/><path d="M12 60V50" stroke="#8A5A34" stroke-width="3" stroke-linecap="round"/><path d="M12 51c-8-4-10 1-11 4 4-3 8-2 11-3 3 1 7 0 11 3-1-3-3-8-11-4ZM12 50c-2-6-8-5-10-3 4 0 7 1 10 4 3-3 6-4 10-4-2-2-8-3-10 3Z" fill="#2FA36B"/>';
let TAR=null;
function tarife(){
  if(TAR||!EK) return TAR; let z=0, heroId=null, HE=null, sonB="", listeK=""; haberKapat("sayfa");
  const s=sayfa({baslik:"Gemi tarifesi",im:"lm2-gemi",renk:"mavi",sinif:"lm2-s",kapaninca:()=>{ clearInterval(z); TAR=null; }});
  const heroY=h("div",{class:"lm2-kahraman"}), liste=h("div",{class:"lm2-liste",role:"list"}), listeB=h("h3",{class:"lm2-ara"},"Sonraki seferler"), limanY=h("div",{class:"lm2-limanda"}), alt=h("p",{class:"lm2-dip"});
  s.doldur(heroY,listeB,liste,limanY,alt);
  const iz=izlenir(), izleKapat=q=>{ s.kapat(); setTimeout(()=>izle(q),az()?0:160); };
  function hero(q,L){ const b=karsilanir(q), id=q.id+"|"+b; if(heroId!==id){ heroId=id; const yol=h("i",{class:"lm2-tekne"},tekneResmi(q,92)), say=h("b",{class:"lm2-say"}), ne=h("small",null), saat=h("span",null), d=h("span",{class:"cip"}); HE={yol,say,ne,saat,d};
      const g=!!(sahneApi()||{}).gece, ak=!!(sahneApi()||{}).aksam;
      heroY.replaceChildren(h("div",{class:"lm2-yol"+(g?" gece":ak?" aksam":"")}, h("i",{class:"lm2-yg"}), h("i",{class:"lm2-kiyi a"},cizim("-6 14 140 62",YOL_ADA,{sigdir:"xMinYMax meet"})), h("i",{class:"lm2-kiyi b"},cizim("0 14 96 66",YOL_LIMAN,{sigdir:"xMaxYMax meet"})), h("i",{class:"lm2-cizgi"}), h("i",{class:"lm2-su a"}), yol, h("i",{class:"lm2-su b"}), h("div",{class:"lm2-yaz"},h("span",{class:"lm2-ad"},h("b",null,q.ad),d),h("span",{class:"lm2-kal"},ne,say))),
        h("div",{class:"lm2-bilgi"}, h("span",null,ik("saat",20),saat), h("span",null,ik("insanlar",20),h("b",null,q.yolcu+" yolcu")), h("span",null,ik("lm2-capa",20),h("b",null,q.nereden||"Açık deniz")))); }
    const n=Date.now(), du=durumu(q), k=du==="iskelede"?1:kis(1-(q.varis-n)/150000,0,.97); HE.yol.style.left=(17+k*50).toFixed(1)+"%"; HE.yol.classList.toggle("durdu",k===1); const t=sayim(du==="iskelede"?(q.kalkis||n)-n:q.varis-n); if(HE.say.textContent!==t) HE.say.textContent=t; const nt=du==="iskelede"?"Kalkışa":"Yanaşmasına"; if(HE.ne.textContent!==nt) HE.ne.textContent=nt;
    const st=saatYaz(q.varis); if(HE.saat.textContent!==st) HE.saat.replaceChildren(h("b",null,st)); const dt=du==="iskelede"?"İskelede":du==="yanasiyor"?"Yanaşıyor":"Yolda"; if(HE.d.textContent!==dt){ HE.d.textContent=dt; HE.d.className="cip "+(du==="iskelede"?"yesil":du==="yanasiyor"?"sari":"mavi"); } }
  function satirlar(L,q){ const G=L.filter(x=>x!==q&&x.tur!=="gemi"&&x.varis>Date.now()), f=G.find(yolculu), R=G.filter(x=>x!==f).slice(0,f?1:2).concat(f||[]).sort((x,y)=>x.varis-y.varis) /* sıradaki feribot hep görünür */, k=R.map(x=>x.id).join(); listeB.hidden=!R.length; if(k!==listeK){ listeK=k; liste.replaceChildren(...R.map(x=>h("div",{role:"listitem"},h(iz?"button":"div",Object.assign({class:"secim lm2-sefer","data-id":x.id},iz?{type:"button",onclick:()=>{ titres("sec"); izleKapat(x); }}:null), h("span",{class:"lm2-kare"},tekneResmi(x,46)), h("span",{class:"orta"},h("b",null,x.ad),h("small",null,(x.nereden?den(x.nereden)+" · ":"")+x.yolcu+" yolcu")), h("span",{class:"lm2-vakit"},h("b",null,saatYaz(x.varis)),h("small",null,"")))))); }
    R.forEach(x=>{ const e=liste.querySelector('[data-id="'+String(x.id).replace(/["\\]/g,"")+'"]'); if(!e) return; const t=durumu(x)==="yanasiyor"?"yanaşıyor":kisaSure(x.varis-Date.now())+" sonra", m=e.querySelector(".lm2-vakit small"); if(m&&m.textContent!==t) m.textContent=t; e.setAttribute("aria-label",`${x.ad}, ${x.yolcu} yolcu, saat ${saatYaz(x.varis)}, ${t}${iz?". İzle":""}`); }); }
  function limanCiz(L){ const kr=kruvazGunu(), kal=kruvazKalan(), g=L.find(x=>x.tur==="gemi"), v=turVaka(), gk=g&&karsilanir(g);
    limanY.replaceChildren(...[ h("section",{class:"lm2-kr"+(kr?" on":"")}, h("span",{class:"lm2-kr-r"},resim(kr?"lm2:gemi:b":"lm2:gemi",kr?104:72,"lm2-gemi")), h("div",{class:"orta"}, h("b",null,kr?"Kruvaziyer günü":"Kruvaziyer gemisi"), h("p",null,kr?`${g?g.ad+" bugün limanda":"Gemi bugün limanda"}. Yabancı hasta daha çok gelir.`:`${kal===1?"Yarın":kal+" gün sonra"} yanaşacak. O gün yabancı hasta artar.`), kr?h("span",{class:"lm2-kr-d"}, gk?tb({t:"Karşıla",boy:"k",ik:"insanlar",tikla:()=>oyunaGec(g)}):null, iz?tb({t:"İzle",boy:"k",renk:"beyaz",ik:"goz",tikla:()=>izleKapat(g||{tur:"gemi"})}):null):null)),
      v?h("button",{type:"button",class:"secim lm2-tur",onclick:()=>{ titres("sec"); s.kapat(); setTimeout(()=>dene(()=>turAc(v)),az()?0:180); }}, h("span",{class:"lm2-kare"},bayrak(v.ulke,40)), h("span",{class:"orta"},h("b",null,"Turist vakası"),h("small",null,`${v.p.name}, ${v.ulke}${v.kr?" · ödül 1,5 kat":""}`)), ik("ileri",22)):null ].filter(Boolean)); }
  function oyunaGec(q){ s.kapat(); setTimeout(()=>karsila(q),az()?0:170); }
  function ciz(ilk){ if(!s.acik) return; const L=seferler(), q=bekleyen(L.filter(x=>x.tur!=="gemi"))||siradaki(L)||L[0]; if(!q){ s.doldur(h("div",{class:"lm2-bos"},resim("lm2:yat",120,"lm2-gemi"),h("p",{class:"soluk"},"Şu an görünen sefer yok."))); s.son(); return; } hero(q,L); satirlar(L,q);
    const kar=karsilanir(q), kalan=odulKalan(), kb=(kar?"k":"i")+q.id; if(sonB!==kb){ sonB=kb; s.son(...(!iz?(kar?[tb({t:"Yolcuları karşıla",renk:"sari",boy:"b",gen:true,tikla:()=>oyunaGec(q)})]:[]):kar?[h("div",{class:"lm2-iki"},tb({t:"İzle",renk:"beyaz",ik:"goz",ad:"İskeleyi izle",tikla:()=>izleKapat(q)}),tb({t:"Yolcuları karşıla",renk:"sari",boy:"b",gen:true,tikla:()=>oyunaGec(q)}))]:[tb({t:"İskeleyi izle",ik:"goz",renk:"sari",boy:"b",gen:true,tikla:()=>izleKapat(q)})])); }
    if(ilk){ limanCiz(L); alt.textContent=kalan>0?`Bugün ${kalan} karşılamada daha bahşiş alabilirsin.`:"Bugünkü bahşişli karşılamaların bitti. İstersen alıştırma için karşılayabilirsin."; } }
  ciz(true); z=setInterval(()=>dene(()=>ciz(false)),500); return TAR={s,tazele:()=>dene(()=>ciz(true)),kapat:()=>s.kapat()};
}

/* ------------------------------------------------------------------ */
/* 7) YANAŞMA HABERİ: alttaki kartın üstünde duran küçük kart            */
/* ------------------------------------------------------------------ */
/* başka pencere, mod ya da takip açıkken çıkmaz */
const mesgul=()=>document.hidden||!!document.querySelector(".modal,.perde:not(.git),.tut-ov,.lb-daire")||["kl-k-oda","kl-k-mod","kl-k-film"].some(c=>document.documentElement.classList.contains(c))||!!(sahneApi()||{}).takipte;
let PASLA=0;                                      // üst üste üç kart yanıtsız kalırsa bu oturumda susar; hap yine gösterir
/* gun: kruvaziyer gününün günde bir çıkan kartı */
function haber(s,gun){ if(!EK||!EK.kok.isConnected||!karsilanir(s)||kayit().k||odulKalan()<=0||PASLA>=3||mesgul()) return false; if(EK.haber&&seferler().some(q=>String(q.id)===EK.haber.id&&karsilanir(q))) return false; /* açık kart parmağın ya da odağın altından değişmez; yenisi hapta görünür */ haberKapat("yeni"); const SN=12000;
  const c=h("i",{class:"lm2-haber-c",style:{animationDuration:SN+"ms"}}), kart=h("div",{class:"lm2-haber",role:"status","aria-live":"polite"}, h("span",{class:"lm2-haber-im","aria-hidden":"true"},tekneResmi(s,62)), h("span",{class:"orta"},h("b",null,gun?"Kruvaziyer günü":`${s.ad} yanaştı`),h("small",null,gun?`${s.ad} · ${A.fmt(s.yolcu)} yolcu`:(s.nereden&&s.ad.indexOf(s.nereden)<0?den(s.nereden)+" · ":"")+`${s.yolcu} yolcu`)), tb({t:"Karşıla",ad:`${s.ad} yolcularını karşıla`,tikla:()=>{ haberKapat("oyun"); karsila(s); }}), yd("kapat","Bugün gemi haberi gösterme",()=>{ kayit().k=1; kaydet(); haberKapat("x"); bildir("Bugün gemi haberi çıkmayacak",{im:"lm2-gemi"}); },{b:18,sinif:"lm2-haber-x"}), c);
  const H0=EK.haber={kart,id:String(s.id),z:0}, kur=ms=>{ clearTimeout(H0.z); H0.z=setTimeout(()=>haberKapat("sure"),ms); }; kur(SN);
  /* klavyeyle karta gelen oyuncunun elinden kaçmaz */
  kart.addEventListener("focusin",()=>{ clearTimeout(H0.z); c.style.animationPlayState="paused"; }); kart.addEventListener("focusout",()=>{ if(EK&&EK.haber===H0){ c.style.animationPlayState=""; kur(5000); } });
  EK.alt.append(kart); cal("bildirim"); titres("hafif"); return true; }
function gemiGunu(){ if(!kruvazGunu()||kayit().r||EK.haber) return; const g=seferler().find(s=>s.tur==="gemi"); if(g&&haber(g,true)){ kayit().r=1; kaydet(); } }
/* süre dolunca tarife hapına doğru küçülür */
function haberKapat(neden){ const H0=EK&&EK.haber; if(!H0) return; EK.haber=null; clearTimeout(H0.z); if(neden==="sure") PASLA++; else if(neden==="oyun") PASLA=0; const k=H0.kart, hap=EK.hap; if(az()||!k.animate||neden==="yeni"||neden==="ekran"){ k.remove(); return; } k.style.pointerEvents="none"; let kr=[{transform:"none",opacity:1},{transform:"translateY(18px) scale(.96)",opacity:0}], sure=170;
  if(neden==="sure"&&!hap.hidden){ const a=merkez(k), b=merkez(hap); kr=[{transform:"none",opacity:1},{transform:`translate(${b[0]-a[0]}px,${b[1]-a[1]}px) scale(.16)`,opacity:.25}]; sure=460; setTimeout(()=>{ if(hap.animate) hap.animate([{transform:"scale(1)"},{transform:"scale(1.14)"},{transform:"scale(1)"}],{duration:300}); },sure-60); }
  k.animate(kr,{duration:sure,easing:"cubic-bezier(.5,0,.6,1)",fill:"forwards"}).onfinish=()=>k.remove(); setTimeout(()=>k.remove(),sure+200); }

/* ------------------------------------------------------------------ */
/* 8) YOLCU KARŞILAMA OYUNU                                             */
/* ------------------------------------------------------------------ */
/* ---- 3B rıhtım: arkada tekne, önde sıradaki yolcular ---- */
const DLG=["#0F8FA6","#1FA6BA","#3DBBC9","#62CDD6","#86DCE2"];
function dalgaSeridi(c,y0,gen,bas,adim){ const s=new T.Shape(), n=Math.round(gen/adim); s.moveTo(-gen/2,-1.6); s.lineTo(-gen/2,y0); for(let i=0;i<n;i++){ const x=-gen/2+i*adim; s.quadraticCurveTo(x+adim*.5,y0+bas*2,x+adim,y0); } s.lineTo(gen/2,-1.6); s.closePath(); return new T.ShapeGeometry(s,4); }
const RIHTIM={
  tas:()=>kg("rihtim",()=>{ const Q=new M.Montaj(), kt=new T.BoxGeometry(1,1,1), r=zar(77), o={pur:.86,cila:.12}, TS=["#c9a66f","#bd9860","#d2b27e","#b58f58"]; Q.ekle(kt,"#a88a5c",[0,-.62,1.2],[26,1.1,4.6],null,o);
      for(let z=0;z<4;z++) for(let x=-9;x<9;x++) Q.ekle(pah(1.13,.10,.88,.030),sec1(TS,r),[x*1.16+(z%2)*.58,-.055,-.40+z*.905],1,null,o); for(let x=-10;x<10;x++) Q.ekle(pah(1.02,.20,.34,.045),x%2?"#ecd6ab":"#e0c693",[x*1.05+.5,-.03,-1.03],1,null,{pur:.8,cila:.2});
      [-2.55,1.46,4.4,-5.6].forEach(x=>{ Q.ekle(vazo([[0,0],[.17,0],[.18,.04],[.12,.09],[.105,.26],[.175,.31],[.19,.37],[.15,.43],[0,.44]],26),"#2a4a5a",[x,.05,-1.0],1,null,{pur:.45,cila:.5}); Q.ekle(tor(.118,.030,8,22),"#e8c98c",[x,.17,-1.0],1,[Math.PI/2,.1,0],{pur:.9,cila:0}); }); return Q.bitir(); }),
  /* begonvil saksısı */
  saksi:()=>kg("saksi",()=>{ const Q=new M.Montaj(), r=zar(31), o={pur:.8,cila:.12}; Q.ekle(vazo([[0,0],[.165,0],[.180,.016],[.232,.300],[.262,.306],[.270,.330],[.268,.392],[.250,.404],[.226,.396],[.220,.350],[0,.350]],30),"#cf7347",null,1,null,o);
      for(let i=0;i<13;i++){ const a=i*2.4, q=.07+.23*Math.sqrt(i/13), k=.135+r()*.055; Q.ekle(kure(11,8),i%3?"#3f9a5c":"#55b36d",[Math.cos(a)*q,.56+r()*.40-q*.35,Math.sin(a)*q*.85],[k,k*.92,k],null,{pur:.7,cila:.3}); }
      for(let i=0;i<30;i++){ const a=i*2.4, y=.46+(i/30)*.62, q=(.33-.20*Math.pow(i/30,2.2))*(.86+r()*.26), k=.048+r()*.026; Q.ekle(kure(8,6),["#e8479b","#ff6fb0","#d23a8c"][i%3],[Math.cos(a)*q,y,Math.sin(a)*q*.88+.02],[k,k*.86,k],[r(),r(),r()],{pur:.5,cila:.5}); } return Q.bitir(); }),
  /* teknenin kapısı ve iskele köprüsü */
  kopru:()=>kg("kopru",()=>{ const Q=new M.Montaj(); for(let i=0;i<8;i++) Q.ekle(pah(.62,.05,.138,.014),i%2?"#c98f55":"#d9a268",[0,.30-i*.040,-.60+i*.150],1,[.26,0,0],{pur:.8,cila:.1}); [-1,1].forEach(s=>{ Q.ekle(silg(.024,.024,1.22,10),"#e9f1f4",[s*.33,.55,-.06],1,[Math.PI/2+.26,0,0],PR); [-.56,-.06,.44].forEach(z=>Q.ekle(silg(.022,.022,.40,8),"#e9f1f4",[s*.33,.36-z*.27,z],1,null,PR)); }); return Q.bitir(); }),
  kapi:()=>kg("kapi",()=>{ const Q=new M.Montaj(); Q.kutu("#fff3d2",.50,.62,.05,0,.31,0,{r:.05,pur:.5}).kutu("#1b3d52",.40,.54,.06,0,.29,.006,{r:.05,pur:.5}).kutu("#ffd98a",.34,.44,.05,0,.27,.016,{r:.04,pur:.5,isi:.35}); return Q.bitir(); })
};
/* Y: yolcular · dönen söz: {ileri(i),tepki(i,ok),selam(i),git(i),final(D),bas(i),birak()} ya da null (WebGL yoksa).
   Modeller parça parça kurulur (nefes): telefon takılmaz, bekleme simgesi oynar. canli() false olursa yarıda bırakılır. */
const nefes=()=>new Promise(r=>setTimeout(r,0));
/* saatin tonu: [rıhtım, deniz ve tekne · yolcular] */
const TONLAR={gece:[[.50,.60,.90],[.84,.88,1]],aksam:[[1,.85,.78],[1,.94,.89]]};
async function rihtim3B(kap,sefer,Y,ufuk,canli,hal){ const tur=sefer.tur;
  if(!M||!window.THREE) return null; T=T||window.THREE; const zayif=dene(()=>M.kademe(),2)===0, K1=zayif?1.4:1; let H=null, ew=0, eh=0, ez=0, uy=null; const S0={p:[],t:0};
  /* vitrin boyut değişince kendi kamerasını kurar: burada her karede bizimki geri konur */
  const kamera=()=>{ const w=kap.clientWidth, y=kap.clientHeight, c=H.kamera, a=w/y; if(!w||!y||(w===ew&&y===eh&&c.aspect===a&&c.position.z===ez)) return; ew=w; eh=y; const tan=Math.tan(c.fov*Math.PI/360), boy=3.40*kis(500/y,1,1.26), d=Math.max(boy/2/tan,1.22/tan/a), orta=1.27+(d*2*tan-3.40)*.30; c.aspect=a; c.position.set(0,orta+.40,d); ez=c.position.z; c.lookAt(0,orta,0); c.updateProjectionMatrix(); c.updateMatrixWorld(true); const q=new T.Vector3(0,-.30,-34).project(c), u=Math.round((1-q.y)/2*y); if(u!==uy){ uy=u; ufuk(u); } };
  H=dene(()=>M.yerles(kap,{tur:"esya",ad:"yildiz",golge:false,her:()=>kamera()}),null); if(!H) return null; H.nesne.kok.visible=false; kap.classList.add("kuruluyor");
  const G=new T.Group(), bit=()=>{ dene(()=>H.birak()); return null; }, kur=async f=>{ K0=K1; try{ f(); }finally{ K0=1; } await nefes(); return canli(); }, tn=TONLAR[hal], tonla=i=>tn?{ton:{value:new T.Color(...tn[i])}}:{}, mal=M.kilMal(Object.assign({yansi:hal==="gece"?.7:1,sade:zayif},tonla(0))), cift=M.kilMal(Object.assign({yansi:hal==="gece"?.7:1,sade:zayif,cift:true},tonla(0))), at=[], ag=(g,x,y,z,m)=>{ const q=new T.Mesh(g,m||mal); q.position.set(x||0,y||0,z||0); G.add(q); return q; };
  /* deniz: arkaya doğru açılan şeritler */
  const DL=[[0,-1.40,-.42,.055,1.10],[1,-3.70,-.36,.060,1.35],[2,-5.80,-.32,.070,1.60],[3,-9.20,-.30,.085,2.10],[4,-16.0,-.28,.110,3.00]].map(([i,z,y,b,ad],k)=>{ const Q=new M.Montaj(); Q.ekle(dalgaSeridi("",y+.045,k<3?26:60,b,ad),"#e9fbfb",[0,0,-.012],1,null,{pur:1,cila:0}).ekle(dalgaSeridi("",y,k<3?26:60,b,ad),DLG[i],[0,0,0],1,null,{pur:1,cila:0}); const g=Q.bitir(); at.push(g); const m=ag(g,0,0,z,cift); m.userData.ad=ad; return m; });
  const gem=new T.Group(), buyuk=tur==="gemi"; gem.position.set(buyuk?-1.35:-1.28,-.30,-2.42); gem.scale.setScalar(buyuk?1.42:1.26); G.add(gem);
  const E={kok:G,tik(){},birak(){ S0.p.forEach(p=>{ dene(()=>{ p.lk.geometry.dispose(); p.lk.material.dispose(); p.birak(); }); }); at.forEach(g=>g.dispose()); mal.dispose(); cift.dispose(); }}; H.ekle(E); kamera();
  if(!await kur(()=>{ ag(RIHTIM.tas()); ag(RIHTIM.kapi(),-.98,-.02,-1.745); ag(RIHTIM.kopru(),-.98,.06,-1.30); })) return bit();
  if(!await kur(()=>{ const sk=ag(RIHTIM.saksi(),1.62,0,-.52); sk.rotation.y=.6; const sk2=ag(RIHTIM.saksi(),-2.9,0,-.50); sk2.rotation.y=2; })) return bit();
  if(!await kur(()=>{ K0=1.5; /* hapın ve sayfanın resmiyle aynı ağ: yeniden yoğrulmaz */ (TEKNE[tur]||TEKNE.feribot)(tekneRengi(sefer)).forEach(g=>gem.add(new T.Mesh(g,mal))); })) return bit();
  /* yolcular */
  const SN=yolcuSinifi(); for(const y of Y){ if(!await kur(()=>{ temel("bas"); temel(y.stil); })||!await kur(()=>{ temel(y.govde); if(y.sakal) temel("sakal"); })) return bit();
    if(!await kur(()=>{ const p=new SN(y,Object.assign({sade:zayif,golge:false},tonla(1))), lk=M.golgeLekesi(); lk.scale.set(1.05,1,.66); lk.position.set(.10,.012,.02); p.kok.add(lk); p.lk=lk; p.kok.visible=false; H.sahne.add(p.kok); p.ruh(y.ag?"lm2agri":"lm2iyi"); p.h=null; S0.p.push(p); })) return bit(); }
  const YER=[[-.02,.42,0],[.90,-.46,-.26],[-.98,-1.22,.12]], kopruY=z=>z>-.95?0:kis((-.95-z)*.27,0,.24), koy=(p,x,z,a)=>{ p.kok.position.set(x,kopruY(z),z); p.aci=a||0; };
  S0.p.forEach((p,i)=>{ const q=YER[Math.min(2,i)]; p.kok.visible=true; if(az()) koy(p,q[0],q[1],q[2]); else koy(p,-.98,-.80-.42*i,.2); });
  /* hedefe yürür; varınca true, yolda başka yere çağrılırsa false */
  const yuru=(p,x,z,a,hiz)=>new Promise(coz=>{ if(p.h&&p.h.coz) p.h.coz(false); if(az()){ koy(p,x,z,a); p.h=null; coz(true); return; } p.h={x,z,a:a||0,hiz:hiz||1.75,coz}; });
  const tikP=(p,dt)=>{ const q=p.h, k=p.kok.position; if(q){ const dx=q.x-k.x, dz=q.z-k.z, m=Math.hypot(dx,dz), a=q.hiz*dt; if(m<=a+.004){ k.x=q.x; k.z=q.z; k.y=kopruY(k.z); p.yurH=0; p.h=null; p.aciH=q.a; q.coz&&q.coz(true); } else { k.x+=dx/m*a; k.z+=dz/m*a; k.y=kopruY(k.z); p.yurH=1; p.aciH=Math.atan2(dx,dz)*.86; } } else if(p.aciH==null) p.aciH=p.aci; let f=(p.aciH==null?p.aci:p.aciH)-p.aci; f=Math.atan2(Math.sin(f),Math.cos(f)); p.aci+=f*(1-Math.exp(-9*dt)); p.tik(dt); p.lk.visible=p.kok.visible; };
  E.tik=dt=>{ S0.t+=dt; const t=S0.t, a=az()?0:1; DL.forEach((m,i)=>{ m.position.x=a*((i%2?-1:1)*t*(.16+i*.02)%m.userData.ad); m.position.y=a*Math.sin(t*.9+i*1.3)*.022; }); gem.position.y=-.30+a*Math.sin(t*1.1)*.026; gem.rotation.x=a*Math.sin(t*.8+1)*.010; S0.p.forEach(p=>tikP(p,dt)); };
  kap.classList.remove("kuruluyor");
  const bas=i=>{ const p=S0.p[i]; if(!p) return null; const v=new T.Vector3(YER[0][0],(1.50+({hasir:.20,kep:.10}[p.y.sapka]||({topuz:.24,kivir:.12}[p.y.stil]||0)))*p.boyH,YER[0][1]).project(H.kamera); return [(v.x+1)/2*kap.clientWidth,(1-v.y)/2*kap.clientHeight]; };
  return { H, bas,
    ileri(i){ const P=S0.p; for(let k=i+1;k<P.length;k++){ const q=YER[Math.min(2,k-i)]; setTimeout(()=>{ if(H.canli) yuru(P[k],q[0],q[1],q[2],1.6); },az()?0:260*(k-i)); } return yuru(P[i],YER[0][0],YER[0][1],0,1.9); },
    selam(i){ const p=S0.p[i]; p&&p.yap("selam"); },
    tepki(i,ok){ const p=S0.p[i], k=p.kok.position; if(ok){ p.ruh("lm2sevinc"); p.yap("kutla"); setTimeout(()=>{ if(H.canli) p.ruh("coskulu"); },2300); H.patlat("kalp",{x:k.x,y:1.45,z:k.z+.4,n:12,boy:.17,guc:.9,yuk:2.6}); H.patlat("konfeti",{x:k.x,y:1.5,z:k.z+.3,n:22,boy:.13,guc:1.4,yuk:2.8,omur:1.5}); } else { p.yap("sasir"); p.ruh("lm2dert"); } },
    /* yolcu kliniğe doğru, sağdan çıkar */
    git(i){ const p=S0.p[i]; if(!p) return; p.ruh("mutlu"); p.dur(); if(az()){ p.kok.visible=false; return; } yuru(p,3.1,.62,1.3,2.5).then(v=>{ if(v&&H.canli) p.kok.visible=false; }); },
    final(D){ S0.p.forEach((p,i)=>{ p.kok.visible=true; p.valiz.visible=false; p.dur(); const x=[-.02,-.76,.76][i], z=[.42,-.02,-.02][i]; if(!az()) p.kok.position.set(3.1+i*.5,0,.5); yuru(p,x,z,0,3.4).then(()=>{ if(!H.canli) return; p.ruh(D[i]?"coskulu":"lm2iyi"); setTimeout(()=>{ if(H.canli) p.yap(D[i]?["kutla","dans","zipla"][i%3]:"selam"); },120*i); }); }); setTimeout(()=>{ if(H.canli&&D.some(Boolean)) H.patlat("konfeti",{x:0,y:2.4,z:.4,n:60,boy:.17,guc:1.7,yuk:3.2,omur:2.4}); },az()?0:1300); },
    birak(){ dene(()=>H.birak()); } };
}
/* ---- 2B yedek: 3B açılamayan cihazda aynı kişinin düz çizimi ---- */
function yuz2B(y,ruh,b){ const s=y.sac, k=ruh==="iyi", d=ruh==="dert", st=y.stil.replace(/S_?$|K$/,""), G=y.giysi, D=y.desen, K="#17323F", [q1,q2]=y.sapkaR||[];
  const giysi=`<path d="M12 112c0-20 13-31 38-31s38 11 38 31Z" fill="${G}"/>`+(y.govde==="cizgili"?`<path d="M22 90h56M16 98h68M13 106h74" stroke="${D}" stroke-width="4.500"/>`:y.govde==="cicekli"?[[28,96],[44,103],[60,95],[74,102],[36,88],[66,88]].map(([x,z])=>`<circle cx="${x}" cy="${z}" r="3.600" fill="${D}"/>`).join(""):y.govde==="ceket"?`<path d="M43 82h14l3 30H40Z" fill="#fff"/>`:"");
  const arka=st==="uzun"||st==="kut"?`<path d="M18 46c0-26 13-38 32-38s32 12 32 38l3 ${st==="uzun"?36:22}H15Z" fill="${s}"/>`:st==="kivir"?[[22,30],[30,17],[44,10],[58,10],[71,17],[79,30],[82,45],[18,45]].map(([x,z])=>`<circle cx="${x}" cy="${z}" r="11.500" fill="${s}"/>`).join(""):st==="topuz"?`<circle cx="50" cy="8" r="11" fill="${s}"/>`:"";
  const on=st==="kel"?`<path d="M23 56c-5-12-3-22 2-26l3 24ZM77 56c5-12 3-22-2-26l-3 24Z" fill="${s}"/>`:`<path d="M21 45C18 20 33 11 50 11s32 9 29 34c-5-3-8-9-9-16-12 6-27 6-40 0-1 7-4 13-9 16Z" fill="${s}"/>`;
  const sapka=y.sapka==="hasir"?`<path d="M26 29C27 12 36 5 50 5s23 7 24 24Z" fill="${q1}"/><path d="M26 29c0-3 .3-5 .8-7.500h46.400c.5 2.500.8 4.500.8 7.500Z" fill="${q2}"/><ellipse cx="50" cy="29.500" rx="43" ry="6.200" fill="${q1}"/>`:y.sapka==="kep"?`<path d="M20 31C21 13 33 6 50 6s29 7 30 25Z" fill="${q1}"/><path d="M27 30c14-5 32-5 46 0 2 3-1 6-5 5.500-12-2-24-2-36 0-4 .5-7-2.500-5-5.500Z" fill="${q2}"/>`:"";
  const goz=k?`<path d="M32 49q6.500-9 13 0M55 49q6.500-9 13 0" fill="none" stroke="${K}" stroke-width="3.400" stroke-linecap="round"/>`:[38.500,61.500].map(x=>`<ellipse cx="${x}" cy="48" rx="5.600" ry="7.600" fill="${K}"/><circle cx="${x-1.700}" cy="45" r="2.100" fill="#fff"/><circle cx="${x+1.900}" cy="51" r="1.200" fill="#fff"/>`).join("");
  return cizim("0 0 100 112",`${giysi}<path d="M42 66h16v18c-5 4-11 4-16 0Z" fill="${y.ten}"/>${arka}<circle cx="22" cy="51" r="6.500" fill="${y.ten}"/><circle cx="78" cy="51" r="6.500" fill="${y.ten}"/><ellipse cx="50" cy="46" rx="29" ry="29" fill="${y.ten}"/>${on}${y.sakal?`<path d="M22 52c3 22 14 28 28 28s25-6 28-28c-6 11-14 13-28 13s-22-2-28-13Z" fill="${s}"/>`:""}<circle cx="31" cy="58" r="5" fill="#FF7A6B" opacity=".32"/><circle cx="69" cy="58" r="5" fill="#FF7A6B" opacity=".32"/>${goz}<circle cx="50" cy="55" r="2.700" fill="${y.burun}"/>${y.biyik?`<path d="M40 60c4-4 8-3 10-1 2-2 6-3 10 1-4 2-8 2-10 0-2 2-6 2-10 0Z" fill="${s}"/>`:""}${d?`<path d="M30 38l11-3.500M70 38l-11-3.500" stroke="${K}" stroke-width="2.800" stroke-linecap="round"/><path d="M43 67q7-6 14 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`:k?`<path d="M40 61h20c0 8-4 12-10 12s-10-4-10-12Z" fill="#B2304A" stroke="${K}" stroke-width="2"/>`:`<path d="M42 63q8 7 16 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`}${y.gozluk==="oku"?`<g fill="none" stroke="${K}" stroke-width="2"><circle cx="38.500" cy="48" r="9.500"/><circle cx="61.500" cy="48" r="9.500"/><path d="M48 48h4"/></g>`:""}${sapka}`,{b:b||110,g:Math.round((b||110)*1.12),sinif:"lm2-yuz2"}); }

/* ---- ufuk çizimleri: kasabası beyaz badanalı ada ---- */
const ADA='<path d="M196 100C214 66 246 44 284 44c30 0 40 18 62 22 24 4 40 14 62 34Z" fill="#6F9A6A"/><path d="M150 100c16-22 44-38 78-38 36 0 52 16 74 38Z" fill="#8DB57C"/><path d="M-10 100c12-20 30-30 54-30 26 0 40 12 58 30Z" fill="#7FA9A0" opacity=".8"/><g fill="#fff"><path d="M206 92V76h16v16ZM224 92V70h18v22ZM244 92V79h14v13ZM262 92V72h17v20ZM282 92V80h15v12ZM300 92V74h16v18ZM319 92V82h13v10ZM236 70V58h14v12ZM256 72V60h15v12ZM278 72V62h12v10Z"/></g><path d="M226 70a7 6.500 0 0 1 14 0Z" fill="#2F8FE0"/><path d="M302 74a6 5.600 0 0 1 12 0Z" fill="#2F8FE0"/><path d="M204 77h20v-3h-20ZM242 80h18v-3h-18ZM260 73h21v-3h-21ZM280 81h19v-3h-19ZM234 59h18v-3h-18ZM254 61h19v-3h-19Z" fill="#E07A54"/><g fill="#2B5E86"><path d="M211 82h4v5h-4ZM231 78h4v14h-4ZM249 84h4v4h-4ZM268 79h5v5h-5ZM287 84h4v8h-4ZM306 80h4v5h-4ZM241 62h4v4h-4ZM262 64h4v4h-4Z"/></g><path d="M338 88V66h12v22Z" fill="#fff"/><path d="M336 67h16l-8-9Z" fill="#8A5A34"/><g stroke="#8A5A34" stroke-width="1.800" stroke-linecap="round"><path d="M344 64 330 52M344 64l14-12M344 64l-12 14M344 64l12 14"/></g><g fill="#3F7F55"><path d="M198 92c-2-12 0-20 3-24 3 4 5 12 3 24ZM333 92c-2-9 0-15 2.500-18 2.500 3 4 9 2.500 18Z"/></g>';

let OYUN=null;
/* küçük bahşiş: en çok 6 jeton, günlük tahsilat sınırının içinden (oyun.js bahsis saatlik gelirle büyür, burada kısılır) */
const bahsisAl=()=>dene(()=>{ const K=sahneApi(), net=Number(A.clinicNetPerHour())||0; const k=net>200?200/net:1; return K?K.bahsis(k):A.bahsisVer(k); },0)||0;
const TESEKKUR=["Çok teşekkür ederim!","Harika, hemen gidiyorum!","Ne güzel karşıladınız!","Tam aradığım yer, sağ olun!"], OLSUN=["Söylediğiniz iyi oldu, teşekkürler.","Tamam, o bölüme gidiyorum.","Anladım, yolu biliyorum artık."];
function karsila(sefer){
  if(OYUN) return OYUN; if(!sefer) return null; const Y=dene(()=>yolcular(sefer),null); if(!Y||!Y.length) return null; haberKapat("oyun");
  const odullu=odulKalan()>0&&!karsilandi(sefer.id), LOG=[], zl=[]; let acik=true, i=-1, bekler=false, jeton=0, sayildi=false, bitti=false, V=null, geriSil=null, C=null, GB=null, sinirDoldu=false;
  const g=!!(sahneApi()||{}).gece, ak=!!(sahneApi()||{}).aksam, sonra=(ms,f)=>{ const z=setTimeout(()=>{ if(acik) dene(f); },ms); zl.push(z); return z; };
  const sahneK=h("div",{class:"lm2-sahne"}), vit=h("div",{class:"lm2-vit mk-kap","aria-hidden":"true"}), ada=h("i",{class:"lm2-ada","aria-hidden":"true"},cizim("0 40 400 60",ADA,{sigdir:"xMaxYMax slice"})), kim=h("div",{class:"lm2-kim"}), soz=h("p",null,""), balon=h("div",{class:"lm2-balon",role:"status","aria-live":"polite",hidden:true},kim,soz);
  sahneK.append(h("i",{class:"lm2-gunes"}),h("i",{class:"lm2-bulut b1"}),h("i",{class:"lm2-bulut b2"}),ada,h("i",{class:"lm2-deniz"}),vit,balon);
  const jy=h("b",null,"0"), jh=h("span",{class:"lm2-jet",hidden:!odullu,"aria-label":"Bahşiş"},ikR("jeton",24),jy), adim=h("div",{class:"lm2-adim",role:"img"}), ust=h("header",{class:"lm2-ust"},yd("kapat","Kapat",()=>kapat(),{b:24}),h("div",{class:"lm2-bas"},h("b",null,sefer.ad),adim),jh), panel=h("section",{class:"lm2-panel"});
  const kok=h("div",{class:"modal lm2-oyun "+(g?"gece":ak?"aksam":"gun"),role:"dialog","aria-modal":"true","aria-label":"Yolcu karşılama: "+sefer.ad,tabindex:"-1"},sahneK,ust,panel);
  const adimCiz=()=>{ adim.replaceChildren(...Y.map((y,k)=>h("i",{class:LOG[k]!=null?(LOG[k]?"ok":"no"):k===i?"su":""}, LOG[k]!=null?ik(LOG[k]?"tik":"kapat",12):null))); adim.setAttribute("aria-label",`${Math.min(3,i+1)}. yolcu, toplam 3`); };
  const kimCiz=y=>kim.replaceChildren(bayrak(y.ulke,30),h("b",null,y.ad),h("span",null,y.ulke));
  const balonYer=()=>{ const b=V&&!bitti?dene(()=>V.bas(i),null):null, y=balon.offsetHeight, en=ust.offsetTop+ust.offsetHeight+2; balon.style.top=(b?Math.max(en,b[1]-y-20):en+4)+"px"; };
  /* iki satıra bölünen sözde balon yazıya kadar daralır */
  const daralt=()=>dene(()=>{ balon.style.width=""; const R=document.createRange(); R.selectNodeContents(soz); let w=R.getBoundingClientRect().width; if(kim.firstChild){ R.selectNodeContents(kim); w=Math.max(w,R.getBoundingClientRect().width); } const c=getComputedStyle(balon); balon.style.width=Math.ceil(w+parseFloat(c.paddingLeft)+parseFloat(c.paddingRight)+1)+"px"; });
  const soyle=(t,k)=>{ soz.textContent=t; balon.hidden=false; daralt(); balonYer(); balon.classList.toggle("selam",!!k); if(!az()&&balon.animate) balon.animate([{transform:"translateX(-50%) scale(.84)",opacity:.2},{transform:"translateX(-50%) scale(1.03)",opacity:1,offset:.65},{transform:"translateX(-50%) scale(1)"}],{duration:260,easing:"ease-out"}); };
  const secenek=b=>h("span",{class:"lm2-bl"},h("span",{class:"lm2-bl-r"},resim("lm2:"+b,52,"dis")),h("b",null,BOLUM[b].ad));
  const giris=L=>{ if(!az()&&panel.animate) L.forEach((e,k)=>e.animate([{opacity:0,transform:"translateY(20px)"},{opacity:1,transform:"none"}],{duration:230,delay:k*55,easing:"cubic-bezier(.2,.9,.3,1)",fill:"backwards"})); };
  /* sıradaki yolcu */
  function yolcu(){ i++; if(i>=Y.length){ ozet(); return; } const y=Y[i]; GB=null; bekler=false; adimCiz(); kimCiz(y); C=U.cevaplar({s:y.sec.map(secenek),d:y.sec.indexOf(y.dogru),sec:(k,ok)=>sec(k,ok)}); C.dugmeler.forEach((b,k)=>b.setAttribute("aria-label",BOLUM[y.sec[k]].ad));
    panel.replaceChildren(h("h2",{class:"lm2-soru"},"Hangi bölüme götürelim?"),C.el); boyDegis(); C.el.classList.add("lm2-bekle"); soyle(`${y.selam} Ben ${y.ad}.`,true); const v=V?V.ileri(i):Promise.resolve(); if(!V) yuzKoy(y.ag?"dert":"notr"); if(V) V.selam(i);
    Promise.race([v,bekle(1500)]).then(()=>bekle(az()?0:i?420:620)).then(()=>{ if(!acik||bitti) return; soyle(y.sik); C.el.classList.remove("lm2-bekle"); giris(C.dugmeler); bekler=true; odakla(C.dugmeler[0],i?kok:null); }); }
  function yuzKoy(r){ let e=vit.querySelector(".lm2-2b"); if(!e){ e=h("div",{class:"lm2-2b"}); vit.append(e); } e.replaceChildren(yuz2B(Y[Math.min(i,2)],r,Math.round(kis(vit.clientHeight*.36,120,260)))); }
  function sec(k,ok){ if(!bekler||!acik) return; bekler=false; const y=Y[i], el=C.dugmeler[k], p=merkez(el); LOG[i]=!!ok; gorulen([y.no]);
    if(!sayildi){ sayildi=true; const L=kayit(); L.s=L.s.concat(String(sefer.id)).slice(-10); if(odullu) L.n=(Number(L.n)||0)+1; kaydet(); }
    C.goster(k); adimCiz(); titres(ok?"dogru":"yanlis"); cal(ok?"dogru":"yanlis",{n:LOG.filter(Boolean).length-1}); if(V) V.tepki(i,ok); else yuzKoy(ok?"iyi":"dert"); let n=0; if(ok&&odullu){ n=bahsisAl(); if(!n) sinirDoldu=true; }
    if(n){ jeton+=n; sonra(az()?0:420,()=>{ cal("coin"); jy.textContent=String(jeton); const q=merkez(jh); if(!az()) ucur(p,q,Math.min(6,n+2)); if(!az()&&jh.animate) jh.animate([{transform:"scale(1)"},{transform:"scale(1.16)"},{transform:"scale(1)"}],{duration:320,delay:380}); }); }
    sonra(az()?0:260,()=>soyle(ok?sec1(TESEKKUR):sec1(OLSUN)));
    sonra(az()?60:640,()=>{ GB=U.geriBildirim({ok:!!ok,baslik:ok?"Doğru bölüm!":"Olmadı",puan:n?`+${n} jeton`:null,ek:h("div",{class:"lm2-gbb"},h("span",{class:"lm2-bl-r"},resim("lm2:"+y.dogru,64,"dis")),h("div",null,h("b",null,(ok?"":"Doğrusu: ")+BOLUM[y.dogru].ad),h("p",null,y.neden))),dugme:i<Y.length-1?"Sıradaki yolcu":"Bitir",oto:ok?kis(2400+y.neden.length*26,3200,5600):undefined,tikla:()=>{ if(!acik) return; if(V) V.git(i); if(GB) GB.kapat(); yolcu(); }}); GB.el.addEventListener("pointerdown",e=>{ if(GB&&!e.target.closest(".tb")) GB.bekle(); }); panel.append(GB.el); }); }
  /* jetonlar seçilen karttan üst sayaca uçar */
  function ucur(a,b,n){ for(let k=0;k<n;k++){ const e=h("i",{class:"lm2-ucan"},ikR("jeton",24)); e.style.left=a[0]+"px"; e.style.top=a[1]+"px"; kok.append(e); const s=(k/n-.5)*120; e.animate([{transform:"translate(-50%,-50%) scale(.3)",opacity:0},{transform:`translate(${s-12}px,-64px) scale(1.1)`,opacity:1,offset:.32},{transform:`translate(${b[0]-a[0]-12}px,${b[1]-a[1]-12}px) scale(.7)`,opacity:1}],{duration:560+k*50,easing:"cubic-bezier(.4,0,.5,1)",fill:"forwards"}).onfinish=()=>e.remove(); } }
  /* özet: üç yolcu, gittikleri bölümler ve bahşiş */
  function ozet(){ bitti=true; const n=LOG.filter(Boolean).length, v=turVaka(); adim.hidden=true; kok.classList.add("bitti"); if(V) V.final(LOG); else yuzKoy("iyi"); kim.replaceChildren(); soyle(n?"Mavi Liman’a hoş geldik!":"Yine de teşekkürler!"); cal(n===3?"up":n?"tamam":"kapa"); titres(n===3?"buyuk":"odul");
    const kart=(y,k)=>h("div",{class:"lm2-kisi"+(LOG[k]?" ok":" no"),style:{animationDelay:(k*90)+"ms"}}, h("span",{class:"lm2-kisi-r"},U.resim?U.resim("lm2y:"+yolcuKodu(y)+":"+(LOG[k]?"coskulu":"lm2iyi"),72,"insanlar"):yuz2B(y,"iyi",60),h("i",null,ik(LOG[k]?"tik":"kapat",15))), h("b",null,y.ad), h("small",null,BOLUM[y.dogru].ad));
    const od=jeton>0?h("span",{class:"lm2-odul"},ikR("jeton",28),h("b",null,"+"+jeton)):null, not=!odullu?"Alıştırma turuydu, bahşiş verilmedi.":!jeton&&n&&sinirDoldu?"Klinik bugünkü jeton sınırına ulaştı, bahşiş verilmedi.":null;
    const L=[h("div",{class:"lm2-ozet-b"},h("h2",null,n===3?"Üçü de doğru bölümde!":n===2?"İki yolcu doğru bölümde":n===1?"Bir yolcu doğru bölümde":"Bir dahaki sefere"),od), not?h("p",{class:"soluk"},not):null, h("div",{class:"lm2-kisiler"},Y.map(kart)), h("div",{class:"lm2-dg"}, v?tb({t:"Turist vakası",renk:"beyaz",ik:"stetoskop",tikla:()=>{ kapat(); setTimeout(()=>dene(()=>turAc(v)),az()?0:220); }}):null, tb({t:"Tamam",renk:"sari",boy:"b",gen:true,tikla:()=>kapat()}))].filter(Boolean); panel.replaceChildren(...L); boyDegis(); giris(L); odakla(panel.querySelector(".tb.sari"),kok); }
  /* tuval tektir: başka bir vitrin öne geçerse bizimki geri alınır */
  const nobet=setInterval(()=>dene(()=>{ const q=M&&M.vitrin&&M.vitrin.yigin; if(!V||!q||!q.length||q[q.length-1].kap===vit) return; const K=q.find(k=>k.kap===vit); if(K){ M.katAl(K); M.katKoy(K); } }),700);
  const tus=e=>{ if(!bekler||e.altKey||e.ctrlKey||e.metaKey) return; const k="123".indexOf(e.key)>=0?"123".indexOf(e.key):"abc".indexOf(String(e.key).toLowerCase()); if(e.key&&e.key.length===1&&k>=0&&C&&C.dugmeler[k]){ e.preventDefault(); C.dugmeler[k].click(); } }, yeniden=()=>{ if(!acik) return; V=null; vitKur().then(()=>{ if(V&&i>=0&&!bitti) V.ileri(i); else if(V&&bitti) V.final(LOG); }); };
  async function vitKur(){ if(V||!acik) return; let q=null; try{ q=await rihtim3B(vit,sefer,Y,y=>{ sahneK.style.setProperty("--uf",y+"px"); requestAnimationFrame(()=>{ if(acik) balonYer(); }); },()=>acik,g?"gece":ak?"aksam":""); }catch(e){ console.warn("rıhtım",e); } if(!acik){ if(q) q.birak(); return; } V=q; vit.classList.remove("kuruluyor"); kok.classList.toggle("duz",!V); }
  /* panonun boyu değişince tuval aynı karede yeniden boyutlansın */
  const boyDegis=()=>{ if(M&&M.vitrin) M.vitrin.sahip=null; };
  function kapat(){ if(!acik) return; acik=false; OYUN=null; zl.forEach(clearTimeout); clearInterval(nobet); if(GB) GB.kapat(); const W=V; V=null; geriSil&&geriSil(); document.removeEventListener("keydown",tus,true); document.removeEventListener("vitrin:yeniden",yeniden); U.siraTut("lm2",false); dene(()=>{ A.ISO_STATE.uyku=false; }); dene(()=>A.liveCoins()); kok.classList.add("git"); setTimeout(()=>{ if(W) W.birak(); at(); },az()?0:200); hapCiz(); if(KLV&&EK) odakla(EK.hap); }
  const at=kok.remove.bind(kok); kok.remove=kapat; OYUN={el:kok,kapat,get acik(){ return acik; },get V(){ return V; },Y,LOG}; document.body.append(kok); geriSil=U.geri(()=>kapat()); U.siraTut("lm2",true); dene(()=>{ A.ISO_STATE.uyku=true; }); document.addEventListener("keydown",tus,true); document.addEventListener("vitrin:yeniden",yeniden); duduk(.6);
  adimCiz(); panel.append(h("h2",{class:"lm2-soru"},"Yolcular iniyor"),h("div",{class:"lm2-hazir"},resim("lm2:valiz",104,"lm2-valiz"),h("p",null,"Üç yolcuya doğru bölümü göster."))); requestAnimationFrame(()=>dene(()=>kok.focus({preventScroll:true}))); setTimeout(()=>{ if(!acik) return; const t0=performance.now(); vitKur().then(()=>sonra(az()?0:Math.max(60,520-(performance.now()-t0)),()=>yolcu())); },60); return OYUN;
}

/* ------------------------------------------------------------------ */
/* 9) YENİ LİMAN TANITIMI: bir kez, üç adım, istenince atlanır            */
/* ------------------------------------------------------------------ */
let GEZI=null;
function gezi(zorla){
  if(GEZI||!EK||!EK.kok.isConnected||(!zorla&&(kayit().t||mesgul()))) return null; const K=sahneApi(), P=K&&dene(()=>K.plan,null); if(!K||!P||!P.iskele) return null; haberKapat("ekran");
  const once={tx:K.cam3d.tx,tz:K.cam3d.tz,dist:K.cam3d.dist,yaw:K.cam3d.yaw,pitch:K.cam3d.pitch}, arazi=!!A.S.facExp, kurulu=(Number(A.S.clinic.buildTier)||0)>=2, yb=P.yanas&&P.yanas.feribot||{x:P.px,z:-10}, dg=K.W+15, mob=innerWidth<innerHeight;
  const D=[ {im:"lm2:feribot",t:"Yurt dışındaki hastaların artık gemiyle bu iskeleye geliyor.",c:{tx:P.px+4.5,tz:-9.5,dist:mob?54:40,yaw:.56,pitch:.52}},
    {im:"klinik:"+kis(Number(A.S.clinic.buildTier)||1,1,11),t:kurulu?"Rıhtımdan yürüyüp kliniğine giriyorlar; her bölümün artık kendi binası var.":"Rıhtımdan yürüyüp kliniğine girecekler; her bölümün kendi binası olacak.",c:{tx:K.W*.42,tz:K.D*.42,dist:mob?62:48,yaw:.56,pitch:.66}},
    {im:"kl:"+(arazi?"tesis":"arazi"),t:arazi?"Tesislerin artık doğu rıhtımında; dokunup yönetebilirsin.":"Doğudaki rıhtımı alınca buraya kendi tesislerini kurabilirsin.",c:{tx:dg,tz:K.D*.30,dist:mob?64:50,yaw:.40,pitch:.62}} ];
  let i=-1, acik=true, geriSil=null; const im=h("span",{class:"lm2-gz-im","aria-hidden":"true"}), yz=h("p",null,""), nk=h("span",{class:"lm2-gz-n","aria-hidden":"true"},D.map(()=>h("i"))), ileriB=tb({t:"İleri",renk:"sari",tikla:()=>git()}), gec=h("button",{type:"button",class:"lm2-gz-g",onclick:()=>{ titres("sec"); bitir(); }},"Geç");
  const kart=h("div",{class:"lm2-gz-k"},h("div",{class:"lm2-gz-u"},im,yz),h("div",{class:"lm2-gz-a"},gec,nk,ileriB)), kok=h("div",{class:"modal lm2-gezi",role:"dialog","aria-modal":"true","aria-label":"Yeni Mavi Liman",tabindex:"-1"},kart);
  function git(){ i++; if(i>=D.length){ bitir(); return; } const q=D[i], N=sahneApi(); im.replaceChildren(resim(q.im,72,"lm2-gemi")); yz.textContent=q.t; yz.setAttribute("aria-live","polite"); [...nk.children].forEach((e,k)=>e.classList.toggle("on",k===i)); ileriB.querySelector("span").textContent=i===D.length-1?"Başla":"İleri"; gec.style.visibility=i===D.length-1?"hidden":""; if(N) N.flyTo(q.c,az()?1:1500); odakla(ileriB,kok); if(!az()&&kart.animate&&i) im.animate([{transform:"scale(.7)",opacity:.2},{transform:"scale(1.06)",opacity:1,offset:.7},{transform:"none"}],{duration:300,easing:"ease-out"}); }
  function bitir(){ if(!acik) return; acik=false; GEZI=null; kayit().t=1; kaydet(); geriSil&&geriSil(); document.documentElement.classList.remove("lm2-gez"); kok.classList.add("git"); setTimeout(()=>at(),az()?0:200); const N=sahneApi(); if(N) N.flyTo(once,az()?1:900); }
  const at=kok.remove.bind(kok); kok.remove=bitir; GEZI={el:kok,git,bitir}; document.documentElement.classList.add("lm2-gez"); document.body.append(kok); geriSil=U.geri(()=>bitir()); kok.addEventListener("keydown",e=>{ if(e.key==="ArrowRight"||(e.target===kok&&(e.key==="Enter"||e.key===" "))){ e.preventDefault(); git(); } }); git(); return GEZI; }

/* ------------------------------------------------------------------ */
/* OYUNA BAĞLANMA                                                       */
/* ------------------------------------------------------------------ */
let geziBek=0;
/* saniyede bir: deniz bağı, hap, bekleyen tanıtım */
function tik(){ if(!EK||!EK.kok.isConnected||document.hidden) return; const D=denizAl(); if(!D) return; dene(denizBagla); if(D.yokla) dene(()=>D.yokla()); dene(hapCiz); if(EK.haber&&mesgul()) haberKapat("ekran"); if(!kayit().t&&!GEZI&&izlenir()){ geziBek=mesgul()||dene(()=>sahneApi().tween,null)?0:geziBek+1; if(geziBek>=3) dene(()=>gezi()); } else if(!GEZI) dene(gemiGunu); }
function ekran(d){ EK=null; geziBek=0; if(GEZI) GEZI.bitir(); if(TAR) TAR.kapat(); const kok=d&&d.root; if(!d||d.sekme!=="clinic"||!kok||!kok.classList||!kok.classList.contains("kl")||!limanda()) return; if(!hapKur(kok)) return; A.every(1000,tik); A.temizle(()=>{ haberKapat("ekran"); if(TAR) TAR.kapat(); if(GEZI) GEZI.bitir(); if(OYUN) OYUN.kapat(); EK=null; bagliD=null; }); tik(); }
(window.TEPSI_EK=window.TEPSI_EK||[]).push(function(api){
  A=api; h=api.h; if(!A.brCur||!A.olay) return; dene(resimKayit); dene(yolcuResim);
  A.olay.addEventListener("ekran",e=>dene(()=>ekran(e.detail)));
  /* ana oturum ve sınama için: tarife, karşılama, tanıtım */
  U.liman={ tarife:()=>tarife(), karsila:s=>karsila(s||bekleyen()), gezi:()=>gezi(true), haber:s=>{ const q=s||bekleyen(); if(q) haber(q); }, seferler, get acik(){ return !!(EK&&EK.kok.isConnected); }, get oyun(){ return OYUN; } };
});
})();
