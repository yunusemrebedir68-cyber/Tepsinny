/* =====================================================================
   TEPSİ · SINIF, PROFİL, ROZETLER, AYARLAR, ÖĞRETMEN
   ---------------------------------------------------------------------
   1) Sınıf sekmesi: "Bu hafta" (lig, 3B kürsü, sıralama) ve "Sınıf"
      (arkadaşlar, günün yarışması, zorlu hasta katkısı, gelen kutusu)
   2) Profil: Dişçik sahnesi, sayılar, rozetler, görünüm, skor kartı
   3) Ayarlar: tek alt sayfa      4) Öğretmen paneli ve tahta sorusu
   Veri okuma/yazma, puan ve ödül hesabı oyun.js'tedir; burada yalnız
   gösterilir ve oradaki işlevler çağrılır. Bir ekran hata verirse köprü
   eski ekranı açar.
   ===================================================================== */
(function(){
"use strict";
const U=window.TEPSI_UI, M=window.TEPSI_MASKOT, GX=window.TEPSI_GFX; if(!U) return;
let A=null, h=null, T=null;
const { ik, ikR, tb, yd, cip, cubuk, sayfa, bildir, titres, ses, az }=U;
/* bu modülün pencereleri: ortak pencere + 48 px kapatma düğmesi ve 14 px alt sınırlı yazı */
const kutu=o=>U.kutu(Object.assign({},o,{sinif:"sf-ku"+(o.sinif?" "+o.sinif:"")}));
const NS="http://www.w3.org/2000/svg", KOK=document.documentElement;
const dene=(f,y)=>{ try{ return f(); }catch(e){ console.warn("sınıf",e); return y; } };
const sayi=n=>A.fmt(Math.round(Number(n)||0));
const oran=(a,b)=>b>0?Math.max(0,Math.min(1,a/b)):0;
const kisa=(s,n)=>{ s=String(s==null?"":s); return s.length>n? s.slice(0,n) : s; };
const merkez=el=>{ const r=el.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; };
/* klinik maketinin modeli lobi kurulunca kaydolur; lobiden geçmeden gelinirse burada kaydettir */
const resim=(ad,px,yedek,sinif)=>{ if(/^(klinik|sehir)/.test(ad)&&window.TEPSI_DIYORAMA) dene(()=>window.TEPSI_DIYORAMA.hazir()); return U.resim(ad,px,yedek,sinif); };
/* aynı model her ölçüde yeniden çizilmesin: resim birkaç ölçüde üretilir ve kutusuna sığdırılır */
const olculu=(ad,px,cizim,yedek,sinif)=>U.resimKoy(h("span",{class:"rs sf-rs"+(sinif?" "+sinif:""),style:{width:px+"px",height:px+"px"},"aria-hidden":"true"}),ad,cizim,yedek);
const karma=s=>{ let v=7; s=String(s); for(let i=0;i<s.length;i++) v=(v*31+s.charCodeAt(i))>>>0; return v; };
const evreNo=()=>dene(()=>A.idPetStage(),0);
const evreD=c=>{ let i=0; A.ID_PET_ST.forEach((s,k)=>{ if(c>=s.at) i=k; }); return i; };
const emojisiz=s=>String(s==null?"":s).replace(/^(?:\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*\s*)+/u,"").replace(/\s*🪙/gu," jeton").replace(/\p{Extended_Pictographic}\uFE0F?/gu,"").trim();
/* kendi küçük kayıt alanı: S.ui2.sf */
const not_=()=>{ const S=A.S; S.ui2=S.ui2||{}; return S.ui2.sf||(S.ui2.sf={}); };
/* "3'ü", "1'i": hediye ve öğrenci sayılarında kullanılan iyelik eki */
const EK=["ı","i","si","ü","ü","i","sı","si","i","u"], EK10=["","u","si","u","ı","si","ı","i","i","ı"];
const eki=n=>{ n=Math.abs(Math.round(n)); const b=n%10; return n+"'"+(b||!n? (n?EK[b]:"ı") : n%100? EK10[n%100/10] : n%1000? "ü" : "i"); };
function once(t){ t=Number(t)||0; if(!t) return "bilinmiyor"; const d=Math.max(0,Math.round((Date.now()-t)/60000)); return d<2?"az önce":d<60?`${d} dk önce`:d<1440?`${Math.round(d/60)} saat önce`:d<2880?"dün":`${Math.round(d/1440)} gün önce`; }

/* ------------------------------------------------------------------ */
/* İKONLAR VE AVATARLAR                                                */
/* ------------------------------------------------------------------ */
const EKIK={
  zarf:'<rect x="3.400" y="5.600" width="17.200" height="13.200" rx="2.900"/><path d="M4.300 7.700 12 13.300l7.700-5.600"/>',
  beslik:'<path d="M7.400 13V6.900a1.450 1.450 0 0 1 2.900 0v4.400M10.300 10.900V5.100a1.450 1.450 0 0 1 2.900 0v5.800M13.200 11V6a1.450 1.450 0 0 1 2.900 0v6M16.100 12V8.700a1.450 1.450 0 0 1 2.900 0v5.600c0 4-2.600 6.600-6.200 6.600-2.900 0-4.600-1.200-5.900-3.500L4.400 13c-.9-1.600 1.200-2.900 2.300-1.400l.7 1"/>',
  indir:'<path d="M12 3.800v10.900M8 11l4 4 4-4"/><path d="M5 17.400v1.300c0 .8.700 1.500 1.500 1.500h11c.8 0 1.500-.7 1.500-1.500v-1.300"/>',
  kopyala:'<rect x="8.600" y="8.600" width="11.400" height="11.600" rx="2.700"/><path d="M15.500 8.400V6.300a2.500 2.500 0 0 0-2.500-2.500H6.500A2.500 2.500 0 0 0 4 6.300v6.600a2.500 2.500 0 0 0 2.500 2.500h1.900"/>',
  suzgec:'<path d="M4 7.500h8.700M18.700 7.500H20M4 16.500h1.300M11.300 16.500H20"/><circle cx="15.700" cy="7.500" r="2.800"/><circle cx="8.300" cy="16.500" r="2.800"/>',
  ust2:'<path d="M6 12.300l6-6 6 6M6 18.500l6-6 6 6"/>', alt2:'<path d="M6 5.500l6 6 6-6M6 11.700l6 6 6-6"/>',
  tahta:'<rect x="3.400" y="4.400" width="17.200" height="11.800" rx="2.300"/><path d="M12 16.200v2.200M8.300 20.300l3.700-1.900 3.700 1.900M8.300 10.500l2.300 2.200 5-5"/>',
  konusma:'<path d="M12 4.300c4.900 0 8.600 3 8.600 7s-3.700 7-8.600 7c-.9 0-1.800-.1-2.600-.3L5.300 20l.8-3.600c-1.700-1.300-2.700-3.100-2.700-5.100 0-4 3.700-7 8.600-7Z"/>'
};
Object.keys(EKIK).forEach(k=>{ if(!U.CIZGI[k]) U.CIZGI[k]=EKIK[k]; });
const YZ='<circle cx="20.300" cy="20.600" r="1.450" fill="#10384A"/><circle cx="27.700" cy="20.600" r="1.450" fill="#10384A"/><path d="M20.600 25.200c2 1.700 4.800 1.700 6.800 0" fill="none" stroke="#B4553F" stroke-width="1.700" stroke-linecap="round"/>';
const ONLUK='<path d="M7 48c0-9 7-13.500 17-13.500S41 39 41 48Z" fill="#fff"/><path d="M19 34.700 24 42l5-7.300Z" fill="#7FDCCB"/><path d="M15.500 36.500v4a3.400 3.400 0 0 0 6.800 0" fill="none" stroke="#2F9BFF" stroke-width="2.100" stroke-linecap="round"/><path d="M32.500 40.500v4M30.500 42.500h4" stroke="#FF6B57" stroke-width="2" stroke-linecap="round"/>';
/* mağazadaki avatarların çizimleri (kayıtta emoji olarak durur, ekranda çizim görünür) */
const AV={
  "🪥":["#CFF3EC",'<g transform="rotate(38 24 24)"><rect x="19.800" y="3" width="8" height="42" rx="4" fill="#2F9BFF"/><rect x="21.300" y="5" width="2.300" height="38" rx="1.150" fill="#8CC9FF"/><rect x="27" y="5.500" width="8.500" height="15" rx="2" fill="#fff"/><path d="M29.800 6v14M32.600 6v14" stroke="#BCD9EE" stroke-width="1.300"/><rect x="27" y="5.500" width="3" height="15" fill="#FF8A79" opacity=".85"/></g>'],
  "😁":["#FFE9A8",'<circle cx="24" cy="24" r="17.500" fill="#FFC531"/><path d="M13 20c1-2.800 4.400-2.800 5.400 0M29.600 20c1-2.800 4.400-2.800 5.400 0" stroke="#6B4300" stroke-width="2.700" stroke-linecap="round" fill="none"/><path d="M12.800 25.500h22.400c-.7 6.500-5.300 9.700-11.200 9.700s-10.500-3.200-11.200-9.700Z" fill="#fff" stroke="#6B4300" stroke-width="2.200" stroke-linejoin="round"/><path d="M18.500 26v7.600M24 26v8.800M29.500 26v7.600M14 29.700h20" stroke="#E3CF9E" stroke-width="1.200"/>'],
  "🧽":["#DDEFFF",'<g transform="rotate(-9 24 24)"><rect x="8" y="14" width="32" height="18" rx="5.500" fill="#FFD34D"/><path d="M8 27h32v3.500a5.500 5.500 0 0 1-5.500 5.500h-21A5.500 5.500 0 0 1 8 30.500Z" fill="#2FBF71"/><circle cx="15.500" cy="20" r="2.300" fill="#E9A91F"/><circle cx="24" cy="22.500" r="1.700" fill="#E9A91F"/><circle cx="32" cy="19.200" r="2.500" fill="#E9A91F"/></g><circle cx="38" cy="10" r="3.600" fill="#fff"/><circle cx="31.500" cy="7" r="2" fill="#fff"/><circle cx="10" cy="40" r="2.600" fill="#fff"/>'],
  "🦴":["#F6D9BF",'<g transform="rotate(-42 24 24)" fill="#fff"><rect x="12" y="19.500" width="24" height="9" rx="3.500"/><circle cx="10.800" cy="19.200" r="5.400"/><circle cx="10.800" cy="28.800" r="5.400"/><circle cx="37.200" cy="19.200" r="5.400"/><circle cx="37.200" cy="28.800" r="5.400"/><path d="M15 26.800h18" stroke="#EAD9C9" stroke-width="2.200" stroke-linecap="round"/></g>'],
  "🧑‍⚕️":["#D8F5EF",ONLUK+'<circle cx="24" cy="20.500" r="10.800" fill="#F6C7A0"/><path d="M12.800 20C11.500 11 16.500 7 24 7s12.500 4 11.200 13c-2.100-1.500-3-3.900-3.400-6-4.700 1.800-10.900 1.800-15.600 0-.4 2.100-1.300 4.500-3.400 6Z" fill="#8A5530"/>'+YZ],
  "👩‍⚕️":["#FFE1EC",'<path d="M11.500 21.500C10.500 10.500 16 6 24 6s13.500 4.500 12.500 15.500c0 5.500.9 9.500 2.500 13H9c1.600-3.500 2.500-7.500 2.500-13Z" fill="#6B3A22"/>'+ONLUK+'<circle cx="24" cy="20.500" r="10.300" fill="#FBD3B1"/><path d="M13.600 19.300C15 13 19 10 24.500 10c5.300 0 9 3 9.900 9.300-4.600-.6-8.500-2.700-11-6-2 3.300-5.300 5.400-9.800 6Z" fill="#6B3A22"/>'+YZ],
  "👨‍⚕️":["#DDEFFF",ONLUK+'<circle cx="24" cy="20.500" r="10.800" fill="#E9B48A"/><path d="M12.900 18.500c-.5-8 5-11.700 11.500-11.700 7 0 11.500 4 10.700 11.700-1.800-1.700-2.700-3.300-3-5-5.300.6-10.500.1-14.900-1.700-.5 2.900-1.900 5-4.300 6.700Z" fill="#2B2A3D"/>'+YZ+'<g fill="none" stroke="#10384A" stroke-width="1.500"><circle cx="19.700" cy="20.700" r="3.700"/><circle cx="28.300" cy="20.700" r="3.700"/><path d="M23.400 20.300h1.200"/></g>'],
  "🔬":["#EAE4FF",'<path d="M12 41h25" stroke="#10384A" stroke-width="4.400" stroke-linecap="round"/><path d="M27 14.500c7 2 10.600 7.300 9.600 13.900-.8 5-4 9-8.600 12" fill="none" stroke="#6E8794" stroke-width="4.600" stroke-linecap="round"/><g transform="rotate(-28 20 18)"><rect x="15" y="6.500" width="10" height="20" rx="3.300" fill="#7A5CFF"/><rect x="17" y="8.500" width="2.600" height="16" rx="1.300" fill="#B9A8FF"/><rect x="16.500" y="2" width="7" height="6.500" rx="2" fill="#10384A"/><rect x="17.300" y="26" width="5.400" height="5.500" rx="1.700" fill="#FFC531"/></g><path d="M15 34h11.500" stroke="#10384A" stroke-width="3.200" stroke-linecap="round"/>'],
  "🧪":["#DDF6E7",'<g transform="rotate(27 24 24)"><path d="M18 8v26a6 6 0 0 0 12 0V8Z" fill="#fff"/><path d="M18 20h12v14a6 6 0 0 1-12 0Z" fill="#2FBF71"/><path d="M20.300 22v12" stroke="#8EE8B7" stroke-width="2" stroke-linecap="round"/><circle cx="25.500" cy="27" r="1.700" fill="#C9F7DD"/><circle cx="24" cy="33" r="1.300" fill="#C9F7DD"/><path d="M16 7.500h16" stroke="#10384A" stroke-width="4" stroke-linecap="round"/></g>'],
  "💉":["#FFE5E0",'<g transform="rotate(42 24 24)"><path d="M24 1.500V11" stroke="#8FA7B1" stroke-width="2.200" stroke-linecap="round"/><rect x="21" y="8.500" width="6" height="5" rx="1.500" fill="#8FA7B1"/><rect x="17.700" y="12.500" width="12.600" height="21" rx="3" fill="#fff"/><path d="M17.700 20.500h12.600v10a3 3 0 0 1-3 3h-6.600a3 3 0 0 1-3-3Z" fill="#FF8A79"/><path d="M26.500 15.500h3.500M26.500 19h3.500M26.500 24h3.500M26.500 28h3.500" stroke="#B9CCD4" stroke-width="1.500"/><path d="M14.800 34.500h18.400" stroke="#2F9BFF" stroke-width="3.600" stroke-linecap="round"/><path d="M24 35v7.500M19 44h10" stroke="#2F9BFF" stroke-width="3.600" stroke-linecap="round"/></g>'],
  "🩺":["#CFF3EC",'<path d="M12.500 9v9a8.500 8.500 0 0 0 17 0V9M21 26.500V31a8 8 0 0 0 16 0v-3" fill="none" stroke="#0B8577" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12.500" cy="8" r="3" fill="#10384A"/><circle cx="29.500" cy="8" r="3" fill="#10384A"/><circle cx="37" cy="23.500" r="5.600" fill="#FFC531"/><circle cx="37" cy="23.500" r="2.500" fill="#fff"/>'],
  "🦄":["#EAE4FF",'<path d="M27 12 34.500 1.500 33.500 14Z" fill="#FFC531"/><path d="M29 9.300l4 1.700" stroke="#DB9500" stroke-width="1.300"/><path d="M13.500 44c.3-7 1.300-11.500.2-15.500-3.600.4-6.400 2.900-8.700 1.200-2.600-1.900-.6-6.200 2.300-9.500C10.500 16.300 15.500 11 22.500 11c8 0 13.500 5.500 14 14 .4 7-1.500 13-1.500 19Z" fill="#fff"/><path d="M23 10.500c9-2.500 17 3.500 18 13 .7 7-1 13.500-1 20.500h-8c1-6.500 2.200-13 .3-19-1.600-5.200-4.800-9.500-9.300-14.500Z" fill="#B98CFF"/><path d="M29.500 13.500c5 3.500 7.300 9.500 7 17" fill="none" stroke="#FF9CC7" stroke-width="3" stroke-linecap="round"/><circle cx="19.500" cy="21" r="2" fill="#10384A"/><path d="M8.500 26c.8.600 2 .600 2.800 0" fill="none" stroke="#C9A7B8" stroke-width="1.600" stroke-linecap="round"/><circle cx="17" cy="26.500" r="2.400" fill="#FFD0E0"/>'],
  "👑":["#FFF2CD",'<path d="M6.500 15.500l8.700 8L24 9.500l8.800 14 8.700-8L38 36H10Z" fill="#FFC531" stroke="#FFC531" stroke-width="2.400" stroke-linejoin="round"/><path d="M24 9.500l8.800 14 8.700-8L38 36H24Z" fill="#F6AC12"/><path d="M10 36h28v5.200H10Z" fill="#DB9500"/><circle cx="24" cy="29" r="3.200" fill="#FF6B57"/><circle cx="15.500" cy="30.500" r="2" fill="#12B5A0"/><circle cx="32.500" cy="30.500" r="2" fill="#12B5A0"/><circle cx="24" cy="8" r="2.700" fill="#FFE38A"/>']
};
Object.keys(AV).forEach(k=>{ const y=k.replace(/\uFE0F/g,""); if(y!==k){ AV[y]=AV[k]; } });
const avAnahtar=a=>String(a||"🦷").replace(/\uFE0F/g,"");
function avCiz(a){ const t=AV[avAnahtar(a)]; if(!t) return null; const s=document.createElementNS(NS,"svg"); s.setAttribute("viewBox","0 0 48 48"); s.setAttribute("class","sf-avs"); s.setAttribute("aria-hidden","true"); s.innerHTML=t[1]; return s; }
/* avatar("🦷",44,{evre}) → yuvarlak resim; varsayılan avatar oyuncunun evresindeki Dişçik'tir */
function avatar(a,px,o){
  o=o||{}; const k=avAnahtar(a), t=AV[k], el=h("span",{class:"sf-av"+(o.sinif?" "+o.sinif:""),style:{width:px+"px",height:px+"px","--z":t?t[0]:"#D8F5EF",fontSize:Math.round(px*.5)+"px"},"aria-hidden":"true"});
  if(k==="🦷") U.resimKoy(el,"sfyuz:"+(o.evre||0)+":"+(o.ruh||"mutlu"),px>56?96:56,"dis"); else el.append(avCiz(a)||kisa(a,8)); return el;
}

/* ------------------------------------------------------------------ */
/* 3B MODELLER: lig arması, rozet madalyası, kürsü                     */
/* ------------------------------------------------------------------ */
const LG=[ {k:"#8E4A20",a:"#D98A4E",y:"#FFD9B4",s:"#FFF0DF"}, {k:"#5F7787",a:"#B7C9D6",y:"#F1F7FB",s:"#FFFFFF"}, {k:"#B87400",a:"#FFC021",y:"#FFF0B8",s:"#FFFFFF"}, {k:"#1767C4",a:"#4DB8FF",y:"#D6F3FF",s:"#FFFFFF"}, {k:"#4A25C2",a:"#8C62FF",y:"#E9DEFF",s:"#FFD24A"} ];
const MADALYA={ sari:["#FFC021","#E69500","#FFE38A"], tea:["#17C0AB","#0B8577","#8FEBDD"], mor:["#8B6CFF","#5638D3","#CFC2FF"], mercan:["#FF7866","#D4452F","#FFC1B8"], mavi:["#3BA3FF","#1670CC","#A9D7FF"], pembe:["#FF86BB","#D94F8C","#FFCBE1"], yesil:["#38C97B","#1B8F51","#A6EFC6"] };
const PAR={pur:.24,met:.42,cila:1};
function kalkan(k){ const s=new T.Shape(); s.moveTo(0,.98*k); s.bezierCurveTo(.28*k,.80*k,.56*k,.73*k,.86*k,.73*k); s.bezierCurveTo(.94*k,.08*k,.62*k,-.62*k,0,-1.02*k); s.bezierCurveTo(-.62*k,-.62*k,-.94*k,.08*k,-.86*k,.73*k); s.bezierCurveTo(-.56*k,.73*k,-.28*k,.80*k,0,.98*k); return s; }
function yildizSekli(r){ const s=new T.Shape(); for(let i=0;i<10;i++){ const a=i/10*Math.PI*2+Math.PI/2, q=(i%2?.47:1)*r; i?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(Math.cos(a)*q,Math.sin(a)*q); } s.closePath(); return s; }
const kalin=(s,d,b,e)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:e||12});
/* malzemeler ve gölge lekeleri modül ömrü boyunca tutulur: bırakılırsa programları da silinir ve her girişte yeniden derlenir */
const MAL=[], LEKE=[], AGLAR=new Map(); let silMal=null;
const malzeme=()=>{ const s=M.kademe()===0?1:0; return MAL[s]||(MAL[s]=M.kilMal({sade:!!s,yansi:1.1})); };
const leke=(i,k)=>{ const l=LEKE[i]||(LEKE[i]=M.golgeLekesi()); l.visible=true; l.position.set(0,0,0); l.material.uniforms.uK.value=k; return l; };
/* Montaj'ı tek ağa çevirir. ad verilirse ağ saklanır (kürsü ve kaide her girişte aynıdır); verilmezse birak() siler */
function modelle(kur,ad){ let g=ad?AGLAR.get(ad):null; if(!g){ const m=new M.Montaj(); kur(m); g=m.bitir(); m.p.forEach(q=>{ if(q.geo&&q.geo.dispose) q.geo.dispose(); }); if(ad) AGLAR.set(ad,g); } const ag=new T.Mesh(g,malzeme()), kok=new T.Group(); kok.add(ag); return {kok,ag,birak(){ if(!ad) g.dispose(); }}; }
/* gölgelendiriciler arka planda derlenir; bitene kadar çizim bekler, dokunuş takılmaz */
const isit=H=>{ if(M.isit) dene(()=>M.isit([{sahne:H.sahne,kamera:H.kamera,hedef:null}])); };
function armaKur(a){
  T=window.THREE; const t=Math.max(0,Math.min(4,+a||0)), R=LG[t];
  const N=modelle(m=>{
    if(t>=2) [-1,1].forEach(s=>{ for(let i=0;i<3;i++) m.ekle(new T.SphereGeometry(1,18,12),i%2?R.y:"#ffffff",[s*(1.02-i*.05),.46-i*.27,-.06],[.40-i*.05,.115,.10],[0,0,s*(.62-i*.24)],{pur:.35,cila:.8}); });
    m.ekle(kalin(kalkan(1),.16,.07),R.k,[0,0,-.12],1,null,PAR).ekle(kalin(kalkan(.82),.08,.06),R.a,[0,.01,.10],1,null,PAR).ekle(kalin(kalkan(.60),.02,.04),R.y,[0,.02,.22],1,null,{pur:.3,met:.15,cila:1});
    if(t===3) m.ekle(new T.CylinderGeometry(.27,.47,.20,8),"#A9EAFF",[0,.21,.34],[1,1,.62],[.22,.39,0],{pur:.12,met:.1,cila:1,duz:1}).ekle(new T.ConeGeometry(.47,.56,8),"#1E9BF0",[0,-.165,.27],[1,1,.62],[.22+Math.PI,.39,0],{pur:.12,met:.12,cila:1,duz:1});
    else if(t===4){ const s=new T.Shape(); [[-.40,-.26],[-.50,.26],[-.21,.03],[0,.40],[.21,.03],[.50,.26],[.40,-.26]].forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1])); s.closePath(); m.ekle(kalin(s,.10,.04,2),"#FFC021",[0,.04,.28],.86,null,PAR); [[-.43,.29],[0,.42],[.43,.29]].forEach(p=>m.ekle(new T.SphereGeometry(.075,14,10),"#FFE38A",[p[0],p[1],.36],1,null,PAR)); m.ekle(new T.SphereGeometry(.08,14,10),"#FF6B57",[0,-.08,.42],[1,1,.6],null,{pur:.15,cila:1}); }
    else { const n=t+1, X=[[0],[-.235,.235],[-.30,0,.30]][t], B=[.44,.235,.205][t], c=["#C9742F","#7F98A9","#F09A00"][t]; for(let i=0;i<n;i++) m.ekle(kalin(yildizSekli(B),.07,.035,2),c,[X[i],(n===3?(i===1?.20:-.04):.05),.28],1,null,Object.assign({},PAR,{met:.25})); }
  });
  return {kok:N.kok,orta:-.02,by:t>=2?2.62:2.36,yaw:-.22,pit:.10,birak:N.birak};
}
function madalyaKur(a){
  T=window.THREE; const R=MADALYA[a]||MADALYA.sari, s=new T.Shape(), n=14; for(let i=0;i<=n*5;i++){ const x=i/(n*5)*Math.PI*2, r=.80+.045*Math.cos(x*n); i?s.lineTo(Math.cos(x)*r,Math.sin(x)*r):s.moveTo(r,0); }
  const P2={pur:.28,met:.16,cila:1}, N=modelle(m=>{ [-1,1].forEach(y=>m.kutu(y<0?R[1]:R[0],.40,.78,.07,y*.27,-.72,-.14,{r:.03,don:[0,0,y*.24],pur:.55,cila:.3}));
    m.ekle(kalin(s,.10,.055,2),R[0],[0,.08,-.05],1,null,a==="sari"?PAR:P2).ekle(new T.TorusGeometry(.61,.05,8,48),R[2],[0,.08,.105],1,null,P2).ekle(new T.CylinderGeometry(.585,.585,.06,56),R[1],[0,.08,.085],1,[Math.PI/2,0,0],{pur:.34,met:.14,cila:.9}); });
  return {kok:N.kok,orta:-.12,by:2.16,yaw:-.12,pit:.08,birak:N.birak};
}
/* yuvarlak avatar: kep ve taç çemberin dışında kalmasın diye her evrenin kadrajı ayrı */
const YUZ=[[1.02,1.24],[1.09,1.42],[1.11,1.64],[1.17,1.68]];
function yuzKur(a,b){ const e=Math.max(0,Math.min(3,+a||0)), N=new M.Maskot({evre:e,sade:M.kademe()===0}); N.ruh(b||"mutlu"); for(let i=0;i<26;i++) N.tik(.04); N.kirp=9; N.tik(.001); return {kok:N.kok,orta:YUZ[e][0],by:YUZ[e][1],yaw:0,pit:.16,birak(){ N.birak&&N.birak(); }}; }
if(M&&M.resimKur){ M.resimKur.lig=armaKur; M.resimKur.sfmadalya=madalyaKur; M.resimKur.sfyuz=yuzKur; }
const arma=(t,px)=>olculu("lig:"+t,px,66,"kupa","sf-arma");

/* kürsü: tek vitrin, üç basamak, üç Dişçik */
let POD=null;
function rakam(m,n,x,y,z,c){ const o={pur:.35,met:.25,cila:.8}, H=Math.PI/180;
  if(n===1) m.kutu(c,.10,.36,.06,x+.02,y,z,{r:.02,...o}).kutu(c,.10,.17,.06,x-.045,y+.115,z,{r:.02,don:[0,0,-.85],...o}).kutu(c,.26,.08,.06,x+.02,y-.155,z,{r:.02,...o});
  else if(n===2) m.ekle(new T.TorusGeometry(.10,.045,8,18,H*205),c,[x,y+.075,z],1,[0,0,-H*35],o).kutu(c,.09,.25,.06,x-.005,y-.05,z,{r:.02,don:[0,0,-.85],...o}).kutu(c,.28,.08,.06,x,y-.155,z,{r:.02,...o});
  else m.ekle(new T.TorusGeometry(.080,.043,8,16,H*250),c,[x-.01,y+.090,z],1,[0,0,-H*100],o).ekle(new T.TorusGeometry(.092,.045,8,16,H*250),c,[x-.01,y-.080,z],1,[0,0,-H*150],o); }
function podyumBirak(){ if(POD){ const p=POD; POD=null; dene(()=>p.birak()); } }
/* L: [1.,2.,3.] → {evre,me}; kurulamazsa null (2B yedek gösterilir) */
function podyumKur(kap,L){
  podyumBirak(); if(!M||!M.hazirla()) return null; T=window.THREE; const Y=[1.06,.76,.54], X=[0,-1.87,1.87], TEP=["#FFC021","#C3D2DC","#D98A4E"], BEK=[.50,.25,0], sade=M.kademe()===0;
  const D={t:0,sis:null,n:2.4,B:[],K:[]}; let H=null;
  const her=dt=>{ if(!D.B.length) return; const simdi=performance.now(); if(!D.bas) D.bas=simdi; D.t=(simdi-D.bas)/1000; const son=az(); D.B.forEach((b,i)=>{ const q=son?1:Math.max(0,Math.min(1,(D.t-BEK[i])/.42)), e=q>=1?1:1+2.1*Math.pow(q-1,3)+1.1*Math.pow(q-1,2); b.kok.visible=q>0; b.kok.scale.y=Math.max(.001,e); const m=D.K[i]; if(m){ m.kok.visible=q>.08; m.kok.position.y=Y[i]*e; } b.lk.visible=q>.5; });
    if(!son&&D.t>1.1&&!D.basla){ D.basla=true; const b=L.findIndex(x=>x.me); if(D.K[b<0?0:b]) D.K[b<0?0:b].yap("kutla"); if(b>=0) H.patlat("konfeti",{x:X[b],y:Y[b]+1.6,z:.3,n:46}); }
    D.n-=dt; if(D.basla&&D.n<0){ D.n=3.2+Math.random()*3; const i=Math.floor(Math.random()*D.K.length), m=D.K[i]; if(m&&!m.act) m.yap(L[i].me?["kutla","dans","zipla"][Math.floor(Math.random()*3)]:["selam","zipla","dogru","selam"][Math.floor(Math.random()*4)]); } };
  H=M.yerles(kap,{tur:"maskot",evre:L[0]?L[0].evre:0,ruh:"coskulu",boy:3.44,en:6.0,orta:1.53,egim:.34,golge:false,her}); if(!H) return null;
  L.forEach((r,i)=>{ let m=H.nesne; if(i){ m=H.ekle(new M.Maskot({evre:r.evre,sade})); m.ruh(r.me?"coskulu":"mutlu"); } m.kok.position.set(X[i],0,0); m.kok.rotation.y=i===1?.20:i===2?-.20:0; m.kok.visible=false; D.K.push(m); });
  [0,1,2].forEach(i=>{ const b=modelle(q=>{ const y=Y[i]; q.kutu("#FFF9EF",1.62,y,1.24,0,y/2,0,{r:.09,pur:.55,cila:.5}).kutu(TEP[i],1.70,.13,1.32,0,y-.05,0,{r:.055,pur:.3,met:.3,cila:.9}); rakam(q,i+1,0,y*.44,.635,TEP[i]); },"kursu"+i);
    const lk=leke(i,.26); lk.scale.set(1.15,1,.8); lk.position.set(X[i],Y[i]+.022,.03); b.lk=lk; b.kok.position.x=X[i]; b.kok.visible=false; lk.visible=false; H.sahne.add(b.kok,lk); D.B.push(b); });
  const yer=leke(3,.30); yer.scale.set(7.2,1,2.6); H.sahne.add(yer); isit(H);
  const gz=window.IntersectionObserver? new IntersectionObserver(e=>{ if(H.canli) H.sahne.visible=e[0].isIntersecting; }) : null; if(gz) gz.observe(kap);
  POD={ H, dokun(i){ const m=D.K[i]; if(m&&!m.act){ titres("hafif"); m.yap("gidik"); } }, birak(){ if(gz) gz.disconnect(); D.B.forEach(b=>{ b.birak(); H.sahne.remove(b.lk); }); H.sahne.remove(yer); D.B=[]; H.birak(); } };
  return POD;
}
/* ------------------------------------------------------------------ */
/* VERİ                                                                */
/* ------------------------------------------------------------------ */
const LIGAD=t=>A.LEAGUES[t].t;
/* haftanın sıralaması: sen + sınıf arkadaşların + boş yerleri dolduran rakip klinikler (eşitlikte öndesin, sonuç hesabı da öyle yapar) */
function ligVeri(){
  const G=A.leagueState(), S=A.S, L=A.leagueBots(A.weekKey(),G.tier).map(b=>({b,id:b.id,real:!!b.real,ad:String(b.nick||"Adsız").replace(/^🎓\s*/u,""),av:b.av,pts:A.botPts(b)}));
  L.push({me:true,ad:S.nick||"Sen",av:S.avatar||"🦷",pts:G.pts||0}); L.sort((a,b)=>b.pts-a.pts||(a.me?-1:b.me?1:0)); L.forEach((r,i)=>{ r.sira=i+1; });
  L.forEach(r=>{ r.evre=r.me?evreNo():r.real?satirEvre(r.id):karma(r.ad)%4; });
  const n=L.length; return {G,L,n,tier:G.tier,ben:L.find(r=>r.me),dus:G.tier>0?Math.max(4,n-2):0,cik:G.tier<A.LEAGUES.length-1,cp:A.LEAGUES[G.tier].base,kp:G.tier>0?A.LEAGUES[G.tier-1].base:0,enCok:Math.max(1,L[0].pts)};
}
const satirBul=id=>((A.NET&&A.NET.rows)||[]).find(r=>r.id===id)||null;
function satirEvre(id){ const r=satirBul(id); return r?evreD(Math.round((Number(r.answered)||0)*(Number(r.acc)||0)/100)):0; }
/* sınıf satırları; kendi satırın her zaman bu cihazdaki güncel hâliyle gösterilir */
function sinifVeri(){
  const N=A.NET||{}, S=A.S, wk=A.weekKey(), gun=new Date().toDateString();
  const R=(N.rows||[]).filter(r=>r&&r.id!==N.uid).map(r=>({r,id:r.id,ad:kisa(r.nick||"Adsız",24),av:kisa(r.avatar||"🦷",8),unvan:kisa(r.title||"",30),xp:Number(r.xp)||0,hafta:r.week===wk?Number(r.weekPts)||0:0,bugun:r.day===gun?Number(r.today)||0:0,seri:Number(r.streak)||0,tier:Math.max(0,Math.min(4,Number(r.tier)||0)),evre:evreD(Math.round((Number(r.answered)||0)*(Number(r.acc)||0)/100)),son:Number(r.updatedAt)||0}));
  let ben=null; if(R.length){ ben={me:true,id:N.uid,ad:S.nick||"Sen",av:S.avatar||"🦷",unvan:S.title||"",xp:S.xp||0,hafta:dene(()=>A.leagueState().pts,0)||0,bugun:A.studyToday(),seri:A.streakNow(),tier:dene(()=>A.leagueState().tier,0),evre:evreNo()}; R.push(ben); }
  R.sort((a,b)=>b.xp-a.xp||(a.me?-1:b.me?1:0)); R.forEach((r,i)=>{ r.sira=i+1; r.sev=A.levelOf(r.xp); });
  return {R,ben,n:R.length,ark:R.length-(ben?1:0),bugunN:R.filter(r=>r.bugun>0).length,durum:N.status||"off"};
}
function kalanMs(){ const d=new Date(), g=(d.getDay()+6)%7; return new Date(d.getFullYear(),d.getMonth(),d.getDate()+7-g)-d; }
function sureYaz(ms){ const dk=Math.max(1,Math.ceil(ms/60000)), g=Math.floor(dk/1440), s=Math.floor(dk%1440/60); return g>0?`${g} gün ${s} saat`:s>0?`${s} saat ${dk%60} dk`:`${dk} dakika`; }
function oyna(el){ titres("orta"); const p=el?merkez(el):[innerWidth/2,innerHeight*.8]; U.daireGecis(p[0],p[1],()=>A.start("quiz",{mods:null})); }

/* ------------------------------------------------------------------ */
/* SINIF SEKMESİ                                                       */
/* ------------------------------------------------------------------ */
let E=null, sayfaAdi="hafta";           // açık ekran ve seçili bölüm
function ligEkran(){
  A.sekme="league"; dene(()=>A.fbRowsRefresh("view"));
  const K={}, sec=(ad,t,ikon)=>h("button",{type:"button",role:"tab",class:"sf-iki-b","data-ad":ad,onclick:()=>{ if(sayfaAdi===ad) return; titres("sec"); sayfaAdi=ad; window.scrollTo(0,0); ciz(true); }}, ik(ikon,20), h("span",null,t));
  K.iki=h("div",{class:"sf-iki",role:"tablist","aria-label":"Sınıf bölümleri"}, h("i",{"aria-hidden":"true"}), sec("hafta","Bu hafta","kupa"), sec("sinif","Sınıf","insanlar"));
  K.zarf=yd("zarf","Gelen kutusu",()=>gelenKutusu(),{b:24,sinif:"sf-zarf"}); K.zarfN=h("span",{class:"nokta",hidden:true}); K.zarf.append(K.zarfN);
  K.ustlik=h("div",{class:"sf-ustlik"}); K.podKap=h("div",{class:"sf-podyum mk-kap"}); K.adlar=h("div",{class:"sf-adlar"});
  K.bas=h("header",{class:"sf-bas"}, h("div",{class:"sf-isin","aria-hidden":"true"}), h("div",{class:"sf-bas-ic"}, h("div",{class:"sf-ust"},K.iki,K.zarf), K.ustlik, K.podKap, K.adlar));
  K.govde=h("div",{class:"sf-govde"}); K.dok=h("div",{class:"sf-dok",hidden:true});
  K.kok=h("div",{class:"sf-kok"}, K.bas, K.govde, K.dok); A.screen(K.kok); E=K; KOK.classList.add("sf-acik");
  const kay=()=>KOK.classList.toggle("sf-kaydi",window.scrollY>Math.max(20,K.bas.offsetHeight-84)); addEventListener("scroll",kay,{passive:true}); KOK.classList.remove("sf-kaydi");
  A.temizle(()=>{ cancelAnimationFrame(K.podT||0); if(E===K){ E=null; podyumBirak(); } if(K.gz) K.gz.disconnect(); clearTimeout(bekT); removeEventListener("scroll",kay); KOK.classList.remove("sf-acik","sf-kaydi"); });
  K.podKap.addEventListener("click",e=>{ if(!POD) return; const r=K.podKap.getBoundingClientRect(), x=(e.clientX-r.left)/r.width; POD.dokun(x<1/3?1:x>2/3?2:0); });
  ciz(true); let sn=0; A.every(1000,()=>{ if(E!==K||document.hidden) return; sn++; const s=K.kok.querySelector(".sf-kalan b"); if(s) s.textContent=sureYaz(kalanMs()); if(sn%45===0&&!document.querySelector(".modal")) ciz(); });
}
function ciz(ilk){
  const K=E; if(!K||!K.kok.isConnected) return; const hafta=sayfaAdi==="hafta";
  K.iki.querySelectorAll(".sf-iki-b").forEach(b=>{ const on=b.dataset.ad===sayfaAdi; b.classList.toggle("on",on); b.setAttribute("aria-selected",on?"true":"false"); }); K.iki.classList.toggle("sag",!hafta);
  if(hafta) haftaCiz(K,ilk); else sinifCiz(K,ilk);
  zarfNokta(K); if(ilk&&!az()){ if(K.govde.classList.contains("sayfa-giris")){ K.govde.classList.remove("sayfa-giris"); void K.govde.offsetWidth; } K.govde.classList.add("sayfa-giris"); }
}

/* ---------- Bu hafta ---------- */
const cizgi=(yon,t)=>h("div",{class:"sf-cizgi "+yon}, h("span",null, ik(yon==="ust"?"ust2":"alt2",17), t));
function haftaCiz(K,ilk){
  const V=K.V=ligVeri(), t=V.tier; K.kok.className="sf-kok sf-l"+t;
  if(K.imT!==t||!K.ustlik.firstChild||K.ustlik.dataset.k!=="h"){ K.imT=t; K.ustlik.dataset.k="h"; K.ustlik.replaceChildren(h("button",{type:"button",class:"sf-lig",onclick:()=>{ titres("sec"); ligBilgi(); },"aria-label":`${LIGAD(t)} ligi. Lig nasıl işler?`}, arma(t,66), h("span",{class:"sf-lig-t"}, h("b",null,LIGAD(t)+" ligi"), h("span",{class:"sf-kalan"},ik("sure",18),h("b",null,sureYaz(kalanMs())),h("span",null,"kaldı"))), h("span",{class:"sf-lig-i"},ik("bilgi",22)))); }
  const ilk3=V.L.slice(0,3), imza=ilk3.map(r=>(r.me?"ben":r.id)+":"+r.evre).join("|"); K.podKap.hidden=false;
  /* kürsü ilk boyamadan sonraki karede kurulur: sekme dokunuşa hemen açılır */
  if(imza!==K.podImza||(!POD&&!K.podT)){ K.podImza=imza; podyumBirak(); cancelAnimationFrame(K.podT||0); K.podT=requestAnimationFrame(()=>{ K.podT=0; if(E!==K||sayfaAdi!=="hafta"||!K.podKap.isConnected) return; K.podKap.querySelectorAll(".sf-duzpod").forEach(e=>e.remove());
    if(!podyumKur(K.podKap,ilk3)) K.podKap.append(h("div",{class:"sf-duzpod"},[1,0,2].map(i=>ilk3[i]?h("div",{class:"b"+(i+1)},avatar(ilk3[i].av,54,{evre:ilk3[i].evre}),h("i",null,String(i+1))):null))); }); }
  K.adlar.hidden=false; K.adlar.replaceChildren(...[1,0,2].map(i=>{ const r=ilk3[i]; return r?h("button",{type:"button",class:"sf-ad"+(r.me?" ben":""),onclick:()=>rakipAc(r),"aria-label":`${r.sira}. ${r.ad}, ${sayi(r.pts)} puan`}, h("b",null,r.me?"Sen":r.ad), h("span",null,sayi(r.pts)+" puan")):h("span",null); }));
  /* ilk üç dik ekranda kürsüde, yatay ekranda listede görünür (css: .sf-yatay) */
  const Y=ilk3.map(r=>{ const e=ligSatir(r,V); e.classList.add("sf-yatay"); return e; }); Y.push(V.cik?cizgi("ust",`İlk 3 ya da ${sayi(V.cp)} puan: ${LIGAD(t+1)} ligi`):cizgi("ust","En üst ligdesin, ilk 3'te kal"));
  V.L.slice(3).forEach(r=>{ if(V.dus&&r.sira===V.dus) Y.push(cizgi("alt",`Son 3: ${sayi(V.kp)} puana ulaşamayan düşer`)); Y.push(ligSatir(r,V)); });
  Y.push(h("p",{class:"sf-dip"}, V.L.every(r=>r.real||r.me)?"Bu hafta listede yalnız sınıf arkadaşların var.":V.L.some(r=>r.real)?"Rakip klinikleri bilgisayar yönetir. Sınıftan daha çok kişi oynadıkça yerlerini arkadaşların alır.":"Rakip klinikleri bilgisayar yönetir. Bu hafta oynayan sınıf arkadaşların da bu listeye girer."));
  K.govde.replaceChildren(h("div",{class:"sf-liste"},Y)); if(ilk&&!az()) K.govde.querySelectorAll(".sf-s:not(.sf-yatay)").forEach((e,i)=>{ e.style.animationDelay=Math.min(i,9)*28+"ms"; e.classList.add("gel"); });
  /* alttaki satır: yerin ve bir sonraki hedef */
  const b=V.ben, L=V.L; let bas=`${b.sira}. sıradasın`, alt="", kotu=false;
  if(ilk){ const n=not_(), w=A.weekKey(), e=n.lig; K.fark=e&&e.w===w&&b.pts?e.s-b.sira:0; if(b.pts&&(!e||e.w!==w||e.s!==b.sira)){ n.lig={w,s:b.sira}; A.save(); } if(K.fark>0){ titres("odul"); ses("up"); } }
  if(!b.pts){ bas="Henüz puanın yok"; alt="Bir oyun bitir, sıraya gir"; }
  else if(V.cik&&b.pts>=V.cp&&b.sira>1) alt=`${LIGAD(t+1)} ligine çıkıyorsun`;
  else if(b.sira===1){ bas="Birincisin!"; alt=L[1]?`${sayi(b.pts-L[1].pts)} puan öndesin`:""; }
  else if(b.sira<=3){ alt=V.cik?"Yükselme bölgesindesin":`Birinciye ${sayi(L[0].pts-b.pts)} puan`; }
  else if(V.dus&&b.sira>=V.dus&&b.pts<V.kp){ kotu=true; alt=`Kurtulmaya ${sayi(Math.min(V.kp-b.pts,L[V.dus-2].pts-b.pts+1))} puan`; }
  else if(V.cik&&V.cp-b.pts<L[2].pts-b.pts+1) alt=`${LIGAD(t+1)} ligine ${sayi(V.cp-b.pts)} puan`;
  else alt=`İlk üçe ${sayi(L[2].pts-b.pts+1)} puan`;
  dokYaz(K,b.pts?String(b.sira):"–",bas,alt,b.pts&&b.sira===1?"Oyna":"Yüksel",kotu,K.fark);
}
function ligSatir(r,V){
  return h("button",{type:"button",class:"sf-s"+(r.me?" ben":r.real?" gercek":"")+(V.dus&&r.sira>=V.dus&&r.pts<V.kp?" dus":""),style:{"--w":Math.max(3,Math.round(100*oran(r.pts,V.enCok)))+"%"},onclick:()=>rakipAc(r),"aria-label":`${r.sira}. sırada ${r.me?"sen":r.ad}, ${sayi(r.pts)} puan`},
    h("i",{class:"sf-s-n n"+(r.sira<4?r.sira:0)},String(r.sira)), avatar(r.av,42,{evre:r.evre}), h("span",{class:"sf-s-o"}, h("b",null,r.ad), h("small",null,r.me?"Sen":r.real?"Sınıf arkadaşın":"Rakip klinik")), h("b",{class:"sf-s-p"},sayi(r.pts)));
}
function dokYaz(K,no,bas,alt,dugme,kotu,fark){
  K.dok.hidden=false; fark=fark||0; const yazi=no+bas+alt+dugme+(kotu?1:0)+fark; if(K.dokY===yazi&&K.dok.firstChild) return; K.dokY=yazi;
  K.dok.replaceChildren(h("button",{type:"button",class:"sf-dok-ben"+(kotu?" kotu":""),"aria-label":`${bas}. ${fark?`Son bakışından beri ${Math.abs(fark)} sıra ${fark>0?"çıktın":"indin"}. `:""}${alt}`,onclick:()=>{ const b=K.govde.querySelector(".sf-s.ben"); if(b&&b.offsetParent){ titres("sec"); b.scrollIntoView({block:"center",behavior:az()?"auto":"smooth"}); b.classList.remove("vur"); void b.offsetWidth; b.classList.add("vur"); } else window.scrollTo({top:0,behavior:az()?"auto":"smooth"}); }}, h("i",null,no), h("span",null,h("b",null,bas,fark?h("em",{class:fark>0?"cikti":"indi"},ik(fark>0?"yukari":"asagi",15),String(Math.abs(fark))):null),h("small",null,alt))),
    tb({t:dugme,renk:"sari",ik:"oyna",sinif:"sf-dok-b",ad:dugme==="Oyna"?"Oyna":"Sıralamada yüksel: oyuna başla",tikla:(e,b)=>oyna(b)}));
}
/* lig nasıl işler: ödüller, merdiven, geçmiş haftalar */
function ligBilgi(){
  const V=ligVeri(), G=V.G, OD=[300,200,150], s=sayfa({baslik:"Haftalık lig",im:"kupa",renk:"sari",sinif:"sf-alt"}), madde=(i,r,t)=>h("div",{class:"satir sf-madde"},h("span",{class:"ikon-kare r-"+r},ik(i,24)),h("p",{class:"orta"},t));
  s.doldur(h("div",{class:"kart sf-odul"}, [1,0,2].map(i=>h("div",{class:"o"+(i+1)}, h("i",null,String(i+1)), resim("jeton",34,"jeton"), h("b",null,String(OD[i]))))),
    h("div",{class:"kart sf-maddeler"}, madde("oyna","tea","Her oyunda aldığın puanın onda biri lig puanı olur. Kliniğinde tedavi ettiğin hastalar da puan getirir."), madde("ust2","yesil",`Hafta pazar gecesi biter. ${V.cik?`İlk üç ve ${sayi(V.cp)} puana ulaşan herkes ${LIGAD(V.tier+1)} ligine çıkar`:"En üst ligdesin"}, katılan herkes en az 50 jeton alır.`), madde("alt2","mercan",V.dus?`Son üç sırada kalıp ${sayi(V.kp)} puana ulaşamayan ${LIGAD(V.tier-1)} ligine iner.`:"Bronz ligden aşağı düşülmez."), madde("bina","mavi","Sınıf arkadaşların yetmezse boş yerleri bilgisayarın yönettiği rakip klinikler doldurur.")),
    h("div",{class:"kart sf-merdiven"}, A.LEAGUES.map((l,i)=>h("div",{class:i===V.tier?"on":i<V.tier?"gec":""}, arma(i,46), h("b",null,l.t), i===V.tier?h("small",null,"Buradasın"):null)).reverse()),
    (G.hist||[]).length?h("div",{class:"kart"}, h("h3",{class:"bas2"},"Geçen haftaların"), h("div",{class:"sf-gecmis"}, G.hist.slice(-6).reverse().map(x=>h("div",{class:"satir"}, arma(Math.max(0,Math.min(4,x.from||0)),34), h("b",{class:"orta"},x.pts>0?`${x.place}. sıra`:"Katılmadın"), h("span",{class:"soluk minik"},x.pts>0?sayi(x.pts)+" puan":""), x.to>x.from?cip("Yükseldin","yesil"):x.to<x.from?cip("Düştün","mercan"):cip("Kaldın"))))):null);
}

/* ---------- Sınıf ---------- */
let bekT=0;
function sinifCiz(K){
  const V=K.SV=sinifVeri(); cancelAnimationFrame(K.podT||0); K.podT=0; podyumBirak(); K.podImza=""; K.podKap.hidden=true; K.adlar.hidden=true; K.kok.className="sf-kok sf-sinif";
  K.ustlik.dataset.k="s"; const yuz=V.R.filter(r=>!r.me).sort((a,b)=>b.bugun-a.bugun||b.xp-a.xp).slice(0,4);
  K.ustlik.replaceChildren(V.ark?h("div",{class:"sf-ozet"}, h("span",{class:"sf-yuzler"},yuz.map(r=>avatar(r.av,46,{evre:r.evre}))), h("span",{class:"sf-lig-t"}, h("b",null,`${sayi(V.ark)} arkadaş`), h("span",null,V.bugunN?`Bugün ${V.bugunN} kişi çalıştı`:"Bugün ilk çalışan sen ol"))) : h("div",{class:"sf-ozet bos"}, h("span",{class:"sf-lig-t"}, h("b",null,"Sınıfın"), h("span",null,"Birlikte çalışmak daha kolay"))));
  const Y=[dene(bossSatiri,null), dene(()=>yarismaKarti(V),null)];
  if(V.ark){ const kap=h("div",{class:"sf-liste"}); Y.push(h("h2",{class:"sf-baslik"},"Sınıf sıralaması",h("small",null,"toplam puan")), kap); satirlariKoy(K,kap,V.R); }
  else Y.unshift(bosSinif(V));
  K.govde.replaceChildren(...Y.filter(Boolean)); clearTimeout(bekT);
  if(V.durum==="loading"&&!V.ark) bekT=setTimeout(()=>{ if(E===K&&sayfaAdi==="sinif"&&!sinifVeri().ark) K.govde.querySelectorAll(".sf-tekrar").forEach(e=>{ e.hidden=false; }); },8000);
  const b=V.ben; if(b){ const on=V.R[b.sira-2]; dokYaz(K,String(b.sira),`${b.sira}. sıradasın`,on?`Öndekine ${sayi(on.xp-b.xp+1)} puan`:"Sınıfın zirvesindesin","Oyna",false,0); } else { const n=A.studyToday(); dokYaz(K,String(n),"Bugünkü soruların",n?"Devam et":"İlk sorunu çöz","Oyna",false,0); }
}
/* kalabalık sınıfta satırlar parça parça eklenir; tablo yenilenince o ana kadar açılan kadarı birlikte gelir, sayfa zıplamaz */
function satirlariKoy(K,kap,R){
  if(K.gz){ K.gz.disconnect(); K.gz=null; } let i=0; const ekle=n=>{ const f=document.createDocumentFragment(); for(let k=0;k<n&&i<R.length;k++,i++) f.append(sinifSatir(R[i])); kap.append(f); K.acik=i; };
  const ben=R.findIndex(r=>r.me); ekle(Math.max(30,ben+4,K.acik||0)); if(i>=R.length) return; if(!window.IntersectionObserver){ ekle(R.length); return; }
  const son=h("div",{class:"sf-son","aria-hidden":"true"}); kap.append(son); const g=K.gz=new IntersectionObserver(e=>{ if(!e[0].isIntersecting) return; son.remove(); ekle(30); if(i<R.length) kap.append(son); else g.disconnect(); },{rootMargin:"500px"}); g.observe(son);
}
function sinifSatir(r){
  return h("button",{type:"button",class:"sf-s sade"+(r.me?" ben":""),onclick:()=>{ if(r.me){ titres("sec"); U.git("profile"); } else arkadasKart(r); },"aria-label":`${r.sira}. sırada ${r.me?"sen":r.ad}, seviye ${r.sev.i+1}, ${sayi(r.xp)} puan${r.bugun?", bugün çalıştı":""}`},
    h("i",{class:"sf-s-n n"+(r.sira<4?r.sira:0)},String(r.sira)), h("span",{class:"sf-avk"}, avatar(r.av,44,{evre:r.evre}), r.bugun?h("i",{class:"sf-canli"}):null), h("span",{class:"sf-s-o"}, h("b",null,r.ad), h("small",null,`Seviye ${r.sev.i+1}`, r.seri>1?h("span",{class:"sf-seri"},ikR("alev",15),String(r.seri)):null, r.unvan?h("em",null,r.unvan):null)), h("b",{class:"sf-s-p"},sayi(r.xp)));
}
/* zorlu hastaya sınıfın katkısı: tek satır */
function bossSatiri(){
  if(!U.acik("boss")) return null; const i=A.idBossInfo(); if(!(i.total>0)&&!i.dead) return null; const y=Math.min(100,Math.max(1,Math.round(100*oran(i.hp-i.left,i.hp)))), no=Math.max(0,A.ID_BOSSES.indexOf(i.D));
  return h("button",{type:"button",class:"secim r-mercan sf-boss",onclick:()=>{ titres("sec"); U.boss(); }}, resim("boss:"+no,54,"canavar"), h("span",{class:"orta"}, h("b",null,i.dead?(i.n>1?"Zorlu hastayı birlikte iyileştirdiniz":"Zorlu hastayı iyileştirdin"):i.n>1?`Zorlu hasta sınıfça %${y} iyileşti`:`Zorlu hastayı %${y} iyileştirdin`), i.dead?h("small",null,"Yeni hasta pazartesi gelir"):cubuk(y/100,"mercan")), ik("ileri",22));
}
/* günün yarışması: tek kart */
function yarismaKarti(V){
  dene(()=>A.resetDaily()); const D=A.S.daily||{}, puan=Number(D.contestScore)||0, bonus=Math.min(150*A.EKO.oyun,Number(D.contestCoins)||0), n=Number(D.contestGames)||0, bug=V.R.filter(r=>r.bugun>0).sort((a,b)=>b.bugun-a.bugun).slice(0,3);
  return h("section",{class:"kart sf-yaris","aria-label":"Günün yarışması"}, h("div",{class:"satir"}, h("span",{class:"ikon-kare r-mor"},ik("simsek",26)), h("div",{class:"orta"}, h("h2",{class:"bas2"},"Günün yarışması"), h("p",{class:"soluk minik"},n?`${n} oyun oynadın`:"Bugün henüz oynamadın")), h("div",{class:"sf-yaris-p"}, h("b",null,sayi(puan)), h("small",null,"puan"))),
    h("div",{class:"sf-bonus"}, resim("jeton",30,"jeton"), h("div",{class:"orta"}, h("p",null,bonus>=150?"Bugünkü bonusun tamam":"Oyun bitir, bonus jeton al"), cubuk(bonus/150,"sari")), h("b",null,`${bonus}/150`)),
    bug.length?h("div",{class:"sf-bugun"}, h("small",null,"Bugün en çok soru çözenler"), h("div",null,bug.map((r,i)=>h("button",{type:"button",class:r.me?"ben":"",onclick:()=>{ if(!r.me) arkadasKart(r); },"aria-label":`${i+1}. ${r.ad}, ${r.bugun} soru`}, avatar(r.av,34,{evre:r.evre}), h("span",null,h("b",null,r.me?"Sen":r.ad),h("small",null,`${r.bugun} soru`)))))):null);
}
function bosSinif(V){
  const d=V.durum, tekrar=()=>{ titres("sec"); bildir("Yeniden bağlanıyor",{im:"bulut"}); dene(()=>A.bulut?A.fbBoot():A.initNet()); }, yuk=d==="loading"||d==="slow", hata=d==="err"||(A.bulut&&!!A.bulutDurum().hata);
  const metin=hata?"Tabloya şu an ulaşılamıyor. Puanların bu telefonda güvende.":yuk?"Arkadaşların getiriliyor.":d==="ok"?"Bir oyun bitir, sınıf tablosuna ilk sen gir.":"Sınıf hesabınla girince arkadaşlarını burada görür, kliniklerini gezer, hediye gönderirsin.";
  return h("section",{class:"kart sf-bos yan"}, resim("maskot:"+evreNo()+":"+(hata?"dusunen":"mutlu"),112,"insanlar"), h("div",{class:"orta"}, h("h2",{class:"bas2"},hata?"Bağlantı kurulamadı":yuk?"Sınıf yükleniyor":"Sınıf arkadaşların burada görünecek"), h("p",{class:"soluk"},metin),
    hata||yuk?h("div",{class:"sf-tekrar",hidden:!hata&&d!=="slow"},tb({t:"Tekrar dene",ik:"dondur",renk:"beyaz",tikla:tekrar})):null), yuk&&!hata?h("div",{class:"sf-iskelet","aria-hidden":"true"},h("i"),h("i"),h("i")):null);
}

/* ------------------------------------------------------------------ */
/* ARKADAŞ VE RAKİP KARTI, TEBRİK, HEDİYE, GELEN KUTUSU                 */
/* ------------------------------------------------------------------ */
/* giden kutusu 15 kayıtla sınırlı: o gün kimin tebrik edildiği ayrıca küçük bir listede durur */
const tebGun=()=>{ const n=not_(), g=A.localDayKey(); if(!n.teb||n.teb.g!==g||!Array.isArray(n.teb.L)) n.teb={g,L:[]}; return n.teb.L; };
const bugunGitti=(id,k)=>{ const g=A.localDayKey(); return (k==="clap"&&tebGun().indexOf(id)>=0)||(A.socialState().sent||[]).some(x=>x.to===id&&x.k===k&&x.d===g); };
function hediyeHakki(){ const n=A.SOSYAL.gunde, g=Math.min(n,A.socialState().sentToday||0); return {n,g,kalan:n-g,yazi:g===0?`Bugün ${n} hediye hakkın var`:g>=n?`Bugünkü ${n} hediyenin hepsi gitti, yarın yenilenir`:`Bugün ${n} hediyenin ${eki(g)} gitti`}; }
/* tek kapı: tebrik ve hediye her yerden bu işlevle gönderilir → true/false */
function sosyalGonder(k,tur){ const ok=dene(()=>A.socialSend({id:k.id,nick:k.ad},tur),false); if(ok){ if(tur==="clap"&&tebGun().indexOf(k.id)<0){ tebGun().push(k.id); A.save(); } titres(tur==="gift"?"odul":"dogru"); } return ok; }
const klinikVar=s=>!!(s&&s.owned&&s.land>=0&&s.build>=1);
/* ziyaret: şehir ekranının kendi görünümü açılır, geri tuşu buraya döner */
function gez(ad,snap,k){ titres("orta"); U.perdeyle("Kliniğe gidiliyor",()=>A.visitClinic(ad,snap,()=>A.leagueScreen(),{id:k.id,nick:ad,bot:!!k.bot})); }
function klinikKarti(ad,snap,k,kapat){
  const v=klinikVar(snap), rk=v?A.CLINIC_RANKS[Math.max(0,Math.min(A.CLINIC_RANKS.length-1,Number(snap.rk)||0))]:null;
  return h("div",{class:"kart satir sf-klinik"}, resim(v?"klinik:"+Math.min(10,Number(snap.build)||1):"klinik:1",84,"bina",v?"":"sf-soluk"), h("div",{class:"orta"}, h("b",null,v?rk.t:"Kliniği henüz yok"), h("small",{class:"soluk"},v?`İtibar ${Math.max(0,Math.min(100,Math.round(Number(snap.rep)||0)))}/100`:"İlk kliniğini kurunca gezebilirsin")), v?tb({t:"Gez",renk:"sari",boy:"k",ad:`${ad}: kliniğini gez`,tikla:()=>{ kapat(); setTimeout(()=>gez(ad,snap,k),az()?0:220); }}):null);
}
function rakipAc(r){
  titres("sec"); if(r.me){ U.git("profile"); return; }
  if(r.real){ const k=sinifVeri().R.find(x=>x.id===r.id); arkadasKart(k||{id:r.id,ad:r.ad,av:r.av,hafta:r.pts,evre:r.evre,yok:true}); return; }
  const snap=dene(()=>A.botSnap(r.b),null), s=sayfa({baslik:r.ad,sinif:"sf-alt sf-kisi"});
  s.doldur(h("div",{class:"sf-kisi-bas"}, avatar(r.av,84,{evre:r.evre}), h("div",null, cip("Rakip klinik","mavi","bina"), h("p",{class:"soluk"},"Bu kliniği bilgisayar yönetiyor."))),
    h("div",{class:"izgara2 sf-kutular"}, kutucuk(sayi(r.pts),"Bu haftaki puan"), kutucuk(r.sira+".","Sırası")), snap?klinikKarti(r.ad,snap,{id:r.id,bot:true},()=>s.kapat()):null);
}
const kutucuk=(b,t,im)=>h("div",{class:"kart sf-kut"}, im||null, h("b",null,b), h("small",null,t));
function arkadasKart(k){
  titres("sec"); const s=sayfa({baslik:k.ad,sinif:"sf-alt sf-kisi"});
  const ciz2=()=>{ const H=hediyeHakki(), teb=bugunGitti(k.id,"clap"), sev=k.sev, D=A.SOSYAL;
    const bT=tb({t:teb?"Gönderildi":"Tebrik et",ad:teb?"Bugün tebrik ettin":null,ik:teb?"tik":"beslik",renk:"beyaz",kapali:teb,tikla:(e,b)=>{ if(sosyalGonder(k,"clap")){ ucur(b,"beslik"); ciz2(); } }});
    const bH=tb({t:"Hediye",ikR:"hediye",renk:"beyaz",kapali:H.kalan<1,ad:`Hediye gönder, ${D.bedel} jeton`,son:h("span",{class:"sf-fiyat"},ikR("jeton",18),String(D.bedel)),tikla:(e,b)=>{ if((A.S.coins||0)<D.bedel){ titres("yanlis"); bildir(`Hediye ${D.bedel} jeton, biraz daha biriktir`,{im:"jeton"}); return; } if(sosyalGonder(k,"gift")){ ucur(b,"hediye"); ciz2(); } }});
    s.doldur(h("div",{class:"sf-kisi-bas"}, avatar(k.av,84,{evre:k.evre}), h("div",null, sev?h("b",{class:"bas2"},`Seviye ${sev.i+1}`):null, h("p",{class:"soluk"},k.unvan||(sev?sev.title:"Sınıf arkadaşın")), k.yok?null:h("div",{class:"sf-cipler"}, k.seri>1?h("span",{class:"cip mercan"},ikR("alev",17),`${k.seri} gün`):null, k.bugun?cip(`Bugün ${k.bugun} soru`,"tea"):k.son?cip(once(k.son)):null))),
      h("div",{class:k.yok?"sf-kutular":"izgara3 sf-kutular"}, kutucuk(sayi(k.hafta),"Bu hafta"), k.yok?null:kutucuk(sayi(k.xp),"Toplam puan"), k.yok?null:h("div",{class:"kart sf-kut"}, arma(k.tier,36), h("small",null,LIGAD(k.tier)))),
      k.r?klinikKarti(k.ad,k.r.snap,{id:k.id},()=>s.kapat()):null,
      h("div",{class:"kart sf-gonder"}, h("div",{class:"izgara2"},bT,bH), h("p",{class:"soluk minik"},H.kalan?`${H.yazi}. Arkadaşın ${D.deger} jeton alır.`:H.yazi+"."))); };
  ciz2();
}
/* gönderilen şey düğmeden yukarı uçar */
function ucur(el,ad){ if(az()||!el||!document.body.animate) return; const p=merkez(el), x=h("span",{class:"sf-ucan","aria-hidden":"true",style:{left:p[0]+"px",top:p[1]+"px"}}, ad==="hediye"?resim("hediye",64,"hediye"):h("span",{class:"sf-el"},ik(ad,40))); document.body.append(x); const a=x.animate([{transform:"translate(-50%,-50%) scale(.4)",opacity:0},{transform:"translate(-50%,-120%) scale(1.15)",opacity:1,offset:.3},{transform:"translate(-50%,-320%) scale(.9)",opacity:0}],{duration:900,easing:"cubic-bezier(.2,.8,.3,1)"}); a.onfinish=()=>x.remove(); setTimeout(()=>x.remove(),1100); }

/* ---------- gelen kutusu ---------- */
const gunluk=()=>((A.S.social&&A.S.social.log)||[]).filter(x=>x&&x.t);
const okunmamis=()=>{ const o=Number((A.S.ui2&&A.S.ui2.sf||{}).okundu)||0; return gunluk().filter(x=>(x.at||0)>o).length; };
function zarfNokta(K){ if(!K) return; const n=dene(okunmamis,0); K.zarfN.hidden=!n; K.zarfN.textContent=n>9?"9+":String(n); K.zarf.setAttribute("aria-label",n?`Gelen kutusu, ${n} yeni`:"Gelen kutusu"); }
function gelenKutusu(){
  titres("sec"); const L=gunluk(), o=Number((A.S.ui2&&A.S.ui2.sf||{}).okundu)||0, H=hediyeHakki(), so=A.socialState();
  const s=sayfa({baslik:"Gelen kutusu",im:"zarf",renk:"mavi",sinif:"sf-alt"}), R=sinifVeri().R;
  const oge=x=>{ const t=String(x.t), tur=/^🎁/u.test(t)?"hediye":/^🤝/u.test(t)?"destek":"tebrik", y=emojisiz(t), k=R.find(r=>!r.me&&y.indexOf(r.ad+" ")===0), teb=k&&bugunGitti(k.id,"clap");
    return h("div",{class:"sf-gelen"+((x.at||0)>o?" yeni":"")}, tur==="hediye"?resim("hediye",44,"hediye"):h("span",{class:"ikon-kare r-"+(tur==="destek"?"tea":"mercan")},ik(tur==="destek"?"stetoskop":"beslik",26)), h("div",{class:"orta"}, h("b",null,y), h("small",{class:"soluk"},once(x.at))), k&&!teb?tb({t:"Karşılık ver",renk:"beyaz",boy:"k",tikla:(e,b)=>{ if(sosyalGonder(k,"clap")){ ucur(b,"beslik"); b.replaceWith(cip("Gönderildi","yesil","tik")); } }}):null); };
  s.doldur(L.length?h("div",{class:"kart sf-gelenler"},L.map(oge)):h("div",{class:"kart sf-bos"}, resim("hediye",96,"hediye"), h("h3",{class:"bas2"},"Kutun şimdilik boş"), h("p",{class:"soluk"},"Arkadaşlarının tebrikleri ve hediyeleri buraya düşer. İlk adımı sen at.")),
    h("div",{class:"kart sf-hak"}, h("div",{class:"satir"}, h("span",{class:"ikon-kare r-mercan"},ik("hediye",24)), h("p",{class:"orta"},H.yazi+"."), h("span",{class:"sf-hak-n","aria-hidden":"true"},Array.from({length:H.n},(x,i)=>h("i",{class:i<H.g?"":"on"})))), so.gotToday>0?h("p",{class:"soluk minik"},`Bugün arkadaşlarından ${sayi(so.gotToday)} jeton aldın. Bir günde en çok ${A.SOSYAL.alGunde} jeton gelir, fazlası yarına kalır.`):null));
  not_().okundu=Date.now(); if(L.some(x=>(x.at||0)>o)) A.save(); zarfNokta(E); dene(()=>A.updateTabBar());
}

/* ------------------------------------------------------------------ */
/* ROZETLER: oyundaki iki ayrı liste (rozet + başarım) tek yerde        */
/* ------------------------------------------------------------------ */
/* kimlik: [ikon, renk, ilerleme işlevi → [şimdi, hedef]] */
const ROZ={
  first:["oyna","tea",S=>[S.games||0,1]], eye:["goz","mavi"], apex:["hedef","mercan"], streak:["simsek","sari"], hard5:["yildiz","mor"], exam80:["sinav","mavi"], proto:["sira","tea"],
  case10:["kalp","pembe",S=>[(S.cases||{}).solved||0,10]], decor10:["palet","mercan",S=>[(S.clinic.decor||[]).length,10]], lv5:["aletler","mor",S=>[Math.max(0,...Object.keys(S.clinic.lv||{}).map(k=>Number(S.clinic.lv[k])||0)),5]], fac7:["bina","yesil"],
  tray:["konu","sari",S=>[A.MODS.filter(m=>S.stats[m.id]&&S.stats[m.id].a>=5).length,A.MODS.length]], shop:["sepet","mavi",S=>[Object.keys(S.clinic.owned||{}).some(k=>k!=="starter"&&S.clinic.owned[k]>0)?1:0,1]], cards:["kart","mor",S=>[S.cards||0,50]], er:["stetoskop","tea",S=>[(S.cases||{}).solved||0,1]],
  star5:["yildiz","sari",()=>[dene(()=>A.clinicRep(),0),90]], champ:["tac","sari"], boss:["canavar","mercan"], master:["hoca","mor"],
  p100:["dis","tea"], p500:["dis","mavi"], p2000:["dis","sari"], c500:["tik","yesil"], c2000:["tik","sari"], m20:["oyun","mor"], m80:["hedef","mor"], e5:["cark","mercan"], r6:["ampul","mavi"], r24:["ampul","sari"], h5:["insanlar","tea"], br1:["bayrak","mavi"], f50:["harita","yesil"], f300:["harita","sari"], s10:["takvim","mor"], s30:["kupa","sari"]
};
const BAS={ patient:n=>`Kliniğinde ${sayi(n)} hasta tedavi et`, correct:n=>`Toplam ${sayi(n)} soruyu doğru cevapla`, mini:n=>`${n} mini oyun bitir`, mini80:n=>`Mini oyunlarda ${n} kez %80 ve üzeri yap`, event:n=>`${n} konsültasyon ya da klinik olayı tamamla`, research:n=>`${n} araştırma tamamla`, hire:n=>`${n} personel işe al`, branch:()=>"İlk şubeni aç", foreign:n=>`Mavi Liman'da ${n} yabancı hasta tedavi et`, tier:n=>`Bir sezonda ${n}. kademeye ulaş` };
function rozetler(){
  const S=A.S, P=A.prog(), B=S.badges||{};
  const L=A.BADGES.map(b=>{ const r=ROZ[b.id]||["yildiz","sari"], p=r[2]?dene(()=>r[2](S),null):null; return {id:b.id,t:b.t,d:b.d,ik:r[0],renk:r[1],var:!!B[b.id],an:Number(B[b.id])||0,p}; })
    .concat(A.ACHS.map(a=>{ const r=ROZ[a.id]||["kupa","sari"]; return {id:a.id,t:a.t,d:(BAS[a.k]||(()=>a.t))(a.goal),ik:r[0],renk:r[1],var:!!P.ach[a.id],an:Number(P.ach[a.id])||0,p:[P.tot[a.k]||0,a.goal]}; }));
  L.forEach(r=>{ r.o=r.var?1:r.p?Math.min(.99,oran(r.p[0],r.p[1])):0; }); return L.sort((a,b)=>(b.var-a.var)||(a.var?b.an-a.an:b.o-a.o));
}
function madalya(r,px){ return h("span",{class:"sf-mad"+(r.var?"":" yok"),style:{width:px+"px",height:px+"px"},"aria-hidden":"true"}, olculu("sfmadalya:"+r.renk,px,px>100?168:84,"madalya"), ik(r.ik,Math.round(px*.35))); }
/* son bakıştan sonra kazanılanlar; ilk kullanımda eldekiler "görülmüş" sayılır */
function yeniRoz(L){ const n=not_(), V=L.filter(r=>r.var).map(r=>r.id); if(!Array.isArray(n.roz)){ n.roz=V; A.save(); return []; } return V.filter(id=>n.roz.indexOf(id)<0); }
const tarih=t=>{ const d=new Date(t); return isNaN(d)?"":d.toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric"}); };
function rozetAc(r){
  titres(r.var?"odul":"sec"); const v=r.p?Math.min(r.p[1],r.p[0]):0;
  kutu({im:h("div",{class:"sf-rozb"+(r.var?" var":"")},madalya(r,168)),baslik:r.t,metin:r.d,kapanir:true,sinif:"sf-rozk",ic:r.var?(r.an>1e12?h("div",{class:"sf-orta"},cip(tarih(r.an),"yesil","tik")):null):r.p?h("div",{class:"sf-rozp"},cubuk(v/r.p[1],"sari"),h("b",null,v>=r.p[1]?"Tamamladın, sıradaki oyunun sonunda senin":`${sayi(v)} / ${sayi(r.p[1])}`)):h("div",{class:"sf-orta"},cip("Henüz kazanılmadı"))});
}
function rozetSayfa(){
  const L=rozetler(), n=L.filter(r=>r.var).length, YN=yeniRoz(L), yakin=L.filter(r=>!r.var&&r.o>0)[0], s=sayfa({baslik:"Rozetler",sinif:"sf-alt sf-rozetler",ust:h("b",{class:"cip sari"},`${n}/${L.length}`)});
  s.doldur(yakin?h("button",{type:"button",class:"kart satir sf-yakin",onclick:()=>rozetAc(yakin)}, madalya(yakin,64), h("span",{class:"orta"}, h("small",null,"Sıradaki rozetin"), h("b",null,yakin.t), h("span",{class:"satir"},cubuk(yakin.o,"sari"),h("small",null,`${sayi(yakin.p[0])}/${sayi(yakin.p[1])}`)))):null,
    h("div",{class:"sf-rozg"}, L.map(r=>h("button",{type:"button",class:r.var?"var"+(YN.indexOf(r.id)>=0?" yeni":""):"",onclick:()=>rozetAc(r),"aria-label":`${r.t}, ${r.var?"kazanıldı":"henüz kazanılmadı"}`}, madalya(r,84), h("b",null,r.t), !r.var&&r.p&&r.o>0?cubuk(r.o,"sari"):null))));
  if(YN.length){ not_().roz=L.filter(r=>r.var).map(r=>r.id); A.save(); titres("odul"); if(PR) setTimeout(profilCiz,260); }
}

/* ------------------------------------------------------------------ */
/* PROFİL                                                              */
/* ------------------------------------------------------------------ */
let PR=null, donus="home";
const PRENK=[["#C2437F","#FF9CC7"],["#0B7F73","#2AD0BB"],["#1557AE","#5BB9FF"],["#43209F","#9A74FF"]];
function profilEkran(){
  const eskiS=A.sekme; if(eskiS&&eskiS!=="profile") donus=eskiS; A.sekme="profile"; const K=PR={};
  const don=()=>{ titres("sec"); const d=donus; donus="home"; U.git(d); };
  K.geri=yd("geri","Geri dön",don,{b:26}); K.geri.dataset.geri="1";
  K.sahne=h("div",{class:"sf-psahne mk-kap"}); K.evre=h("div",{class:"sf-evre"});
  K.bas=h("header",{class:"sf-bas sf-pbas"}, h("div",{class:"sf-isin","aria-hidden":"true"}), h("div",{class:"sf-bas-ic"}, h("div",{class:"sf-pust"}, K.geri, h("b",null,"Profilim"), yd("ayar","Ayarlar",()=>{ titres("sec"); A.openSettings(); },{b:25})), K.sahne, K.evre));
  K.govde=h("div",{class:"sf-govde sf-pgovde"}); K.kok=h("div",{class:"sf-kok sf-profil"},K.bas,K.govde);
  A.screen(K.kok); let H=null; KOK.classList.add("sf-pacik"); A.temizle(()=>{ if(PR===K) PR=null; if(H){ const x=H; H=null; x.son(); x.birak(); } KOK.classList.remove("sf-pacik"); });
  profilCiz(); requestAnimationFrame(()=>{ if(PR!==K||!K.sahne.isConnected) return; H=dene(()=>profilSahne(K.sahne),null); if(!H) K.sahne.append(resim("maskot:"+evreNo()+":mutlu",220,"dis")); });
  K.sahne.addEventListener("click",()=>{ if(H&&!H.nesne.act){ titres("hafif"); ses("ok"); H.yap(["gidik","zipla","dans","kutla"][Math.floor(Math.random()*4)]); H.patlat("yildiz",{y:1.3,n:14}); } });
  if(!az()){ K.govde.classList.add("sayfa-giris"); }
}
/* ortada sen, solda bir önceki evren, sağda sıradaki evrenin gölgesi */
function profilSahne(kap){
  if(!M||!M.hazirla()) return null; T=window.THREE; const e=evreNo(), sade=M.kademe()===0, at=[]; let n=4, li=0;
  const H=M.yerles(kap,{tur:"maskot",evre:e,ruh:"mutlu",boy:2.5,en:4.18,orta:.84,egim:.40,golge:false,her:dt=>{ if(az()) return; n-=dt; if(n<0){ n=5+Math.random()*4; if(!H.nesne.act) H.yap(["selam","zipla","dogru","dusun"][Math.floor(Math.random()*4)]); } }}); if(!H) return null;
  const kaide=(x,z,r,c)=>{ const N=modelle(m=>m.ekle(new T.CylinderGeometry(r,r*1.08,.30,56),"#FFF9EF",[0,-.15,0],1,null,{pur:.55,cila:.5}).ekle(new T.TorusGeometry(r*.985,.055,12,64),c,[0,-.02,0],1,[Math.PI/2,0,0],PAR),"kaide"+r); N.kok.position.set(x,0,z); H.sahne.add(N.kok); const l=leke(li++,.34); l.scale.set(r*1.7,1,r*1.2); l.position.set(x,.012,z); H.sahne.add(l); at.push(()=>H.sahne.remove(l)); };
  kaide(0,0,.98,"#FFC021");
  if(e>0){ const m=H.ekle(new M.Maskot({evre:e-1,sade})); m.ruh("iyi"); m.kok.position.set(-1.66,-.10,-1.25); m.kok.rotation.y=.35; kaide(-1.66,-1.25,.62,"#C3D2DC"); }
  if(e<3){ const m=H.ekle(new M.Maskot({evre:e+1,sade})), g=silMal||(silMal=new T.MeshBasicMaterial()); g.color.set(PRENK[e][0]).convertSRGBToLinear().multiplyScalar(.62); m.kok.traverse(o=>{ if(o.isMesh) o.material=g; }); m.kok.position.set(1.66,-.10,-1.25); m.kok.rotation.y=-.35; kaide(1.66,-1.25,.62,"#C3D2DC"); }
  isit(H);
  setTimeout(()=>{ if(H.canli) H.yap("selam"); },350); H.son=()=>at.splice(0).forEach(f=>dene(f)); return H;
}
const unvanlar=()=>{ const S=A.S, L=[]; ((S.owned||{}).title||[]).concat(S.titles||[],S.title||[]).forEach(t=>{ if(t&&L.indexOf(t)<0) L.push(t); }); return L; };
function profilCiz(){
  const K=PR; if(!K||!K.kok.isConnected) return; const S=A.S, e=evreNo(), E2=A.ID_PET_ST, sn=E2[e+1], c=S.correct||0, lv=A.levelOf(S.xp||0), R=rozetler(), rn=R.filter(r=>r.var).length, yn=yeniRoz(R).length;
  K.bas.style.setProperty("--l1",PRENK[e][0]); K.bas.style.setProperty("--l2",PRENK[e][1]);
  K.evre.replaceChildren(h("div",{class:"satir"}, h("b",null,E2[e].n), h("span",null,sn?`${sn.n.replace(" Dişçik","")} için ${sayi(sn.at-c)} doğru`:"En üst evre")), cubuk(sn?oran(c-E2[e].at,sn.at-E2[e].at):1,"sari"));
  const kut=(b,t,i,r)=>h("div",{class:"r-"+r}, ik(i,22), h("b",null,b), h("small",null,t)), isb=S.answered?Math.round(100*S.correct/S.answered):0;
  const goster=R.filter(r=>r.var).slice(0,4); if(goster.length<4) R.filter(r=>!r.var).slice(0,4-goster.length).forEach(r=>goster.push(r));
  const kucuk=(im,b,t,f)=>h("button",{type:"button",class:"sf-kisayol",onclick:()=>{ titres("sec"); f(); }}, im, h("b",null,b), h("small",null,t));
  K.govde.replaceChildren(
    h("section",{class:"kart sf-kimlik"}, h("div",{class:"satir"}, h("button",{type:"button",class:"sf-kim-av",onclick:gorunum,"aria-label":"Görünümü değiştir"}, avatar(S.avatar,68,{evre:e}), h("i",null,ik("duzenle",16))), h("div",{class:"orta"}, h("button",{type:"button",class:"sf-kim-ad",onclick:()=>adDegistir(profilCiz),"aria-label":"Takma adını değiştir"}, h("b",{class:String(S.nick||"").length>13?"uzun":""},S.nick||"Adını yaz"), ik("duzenle",18)), h("button",{type:"button",class:"sf-kim-un",onclick:gorunum}, S.title||"Unvan seç", ik("ileri",15)))),
      h("div",{class:"sf-sev"}, h("i",null,String(lv.i+1)), h("div",{class:"orta"}, h("div",{class:"satir"}, h("b",null,lv.title), h("small",null,lv.to?`${sayi(S.xp)} / ${sayi(lv.to)}`:sayi(S.xp))), cubuk(lv.to?oran(S.xp-lv.from,lv.to-lv.from):1,"tea")))),
    h("section",{class:"sf-dort","aria-label":"Sayıların"}, kut(sayi(S.correct),"Doğru","tik","yesil"), kut("%"+isb,"İsabet","hedef","mavi"), kut(String(A.streakNow()),"Gün seri","simsek","mercan"), kut(sayi(S.games),"Oyun","oyna","mor")),
    h("button",{type:"button",class:"kart sf-rozkart",onclick:rozetSayfa,"aria-label":`Rozetler, ${rn} / ${R.length}`}, h("span",{class:"satir"}, h("b",{class:"bas2 orta"},"Rozetler"), yn?h("span",{class:"cip mercan"},yn+" yeni"):null, h("span",{class:"cip sari"},`${rn}/${R.length}`), ik("ileri",22)), h("span",{class:"sf-rozs"},goster.map(r=>madalya(r,70)))),
    h("section",{class:"izgara3 sf-kisayollar"}, kucuk(resim("kart",46,"kart"),`${A.idCardsOwned()}/${A.P.img.length}`,"Albüm",()=>A.idAlbum()), kucuk(ikR("yildiz",40),`${A.idMtStars()}/${A.SECTIONS.length*3}`,"Ustalık",()=>A.idMastery()), kucuk(ikR("tac",40),String(A.prestigeState().stars||0),"Prestij",()=>{ if(U.acik("prestij")) A.idPrestige(); else bildir("Prestij 7. seviyede açılır",{im:"kilit"}); })),
    h("section",{class:"kart satir sf-skor"}, h("span",{class:"ikon-kare r-tea"},ik("paylas",25)), h("div",{class:"orta"}, h("b",null,"Skor kartım"), h("small",null,"Resim olarak paylaş ya da öğretmenine gönder")), tb({t:"Aç",renk:"sari",boy:"k",ad:"Skor kartını aç",tikla:()=>A.scoreCard()})));
}
/* takma ad: bulut hesabı varsa ad değişikliği hesabın kendi penceresinden (PIN ile) yürür */
function adDegistir(son){
  const S=A.S, g=h("input",{type:"text",class:"sf-girdi",maxlength:"24",autocomplete:"off",spellcheck:"false",placeholder:"Takma adın","aria-label":"Takma ad"}), u=h("p",{class:"sf-uyari","aria-live":"polite"},""); g.value=S.nick||"";
  const tamam=()=>{ const n=g.value.trim().slice(0,24); if(n.length<3){ u.textContent="En az 3 harf olmalı."; titres("yanlis"); g.focus(); return; } if(n===S.nick){ K.kapat(); return; } K.kapat(); if(A.bulut&&A.accSaved()){ A.renameAccount(n); return; } A.S.nick=n; A.save(); dene(()=>A.pushBoard()); titres("dogru"); bildir("Adın kaydedildi",{im:"tik"}); son&&son(); dene(()=>A.updateTabBar()); };
  g.addEventListener("keydown",e=>{ if(e.key==="Enter") tamam(); });
  const K=kutu({baslik:"Takma adın",metin:"Sınıf listesinde bu ad görünür. Gerçek adını yazma.",kapanir:true,ic:h("div",null,g,u),dugmeler:[{t:"Kaydet",renk:"sari",kal:true,tikla:tamam}]}); setTimeout(()=>{ g.focus(); g.select(); },120);
}
/* avatar ve unvan: yalnız sahip olunanlar */
function gorunum(){
  titres("sec"); const s=sayfa({baslik:"Görünümün",im:"duzenle",renk:"mor",sinif:"sf-alt",kapaninca:()=>{ profilCiz(); dene(()=>A.updateTabBar()); }}), kay=()=>{ A.save(); dene(()=>A.pushBoard()); };
  const ciz3=()=>{ const S=A.S, e=evreNo(), AVL=[]; ["🦷"].concat((S.owned||{}).avatar||[],S.avatar||[]).forEach(a=>{ if(a&&AVL.indexOf(a)<0) AVL.push(a); }); const UL=unvanlar();
    s.doldur(h("div",{class:"sf-onizle"}, avatar(S.avatar,96,{evre:e}), h("b",null,S.nick||"Oyuncu"), h("span",null,S.title||A.levelOf(S.xp||0).title)),
      AVL.length>1?h("div",{class:"kart"}, h("h3",{class:"bas2"},"Avatarın"), h("div",{class:"sf-avg",role:"radiogroup","aria-label":"Avatar"}, AVL.map((a,i)=>h("button",{type:"button",role:"radio","aria-checked":a===(S.avatar||"🦷")?"true":"false","aria-label":i?`${i+1}. avatar`:"Dişçik",class:a===(S.avatar||"🦷")?"on":"",onclick:()=>{ titres("hafif"); A.S.avatar=a; kay(); ciz3(); }},avatar(a,56,{evre:e}))))):null,
      h("div",{class:"kart"}, h("h3",{class:"bas2"},"Unvanın"), h("div",{class:"sf-unl",role:"radiogroup","aria-label":"Unvan"}, [""].concat(UL).map(t=>h("button",{type:"button",role:"radio","aria-checked":t===(S.title||"")?"true":"false",class:"cip"+(t===(S.title||"")?" mor on":""),onclick:()=>{ titres("hafif"); A.S.title=t; kay(); ciz3(); }},t||"Unvansız"))),
        h("div",{class:"sf-unn"}, h("p",{class:"soluk minik"},"Yeni unvanları sezon yolunun 10, 20 ve 30. kademesinde kazanırsın."), tb({t:"Sezonu aç",renk:"beyaz",boy:"k",tikla:()=>{ s.kapat(); setTimeout(()=>U.sezon(),az()?0:230); }})))); };
  ciz3();
}

/* ------------------------------------------------------------------ */
/* SKOR KARTI: resim (paylaş, indir) ve öğretmene gönderilecek metin    */
/* ------------------------------------------------------------------ */
function skorMetni(){
  const S=A.S, lv=A.levelOf(S.xp||0), d=new Date(), R=rozetler(), L=[`Tepsi skor kartı: ${S.nick||"Adsız"}`,`Tarih: ${d.toLocaleDateString("tr-TR")} ${d.toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"})}`,`Seviye: ${lv.i+1} · ${lv.title} · ${sayi(S.xp)} puan`,`İsabet: %${S.answered?Math.round(100*S.correct/S.answered):0} (${sayi(S.correct)}/${sayi(S.answered)} cevap)`,`Oyun: ${sayi(S.games)} · Rozet: ${R.filter(r=>r.var).length}/${R.length}`,`Klinik: ${A.clinicRank().t} · yapı aşaması ${S.clinic.buildTier||0}/${A.CLINIC_BUILDS.length}`], KL=A.MODS.filter(m=>S.stats[m.id]&&S.stats[m.id].a);
  if(KL.length) L.push("Konular:"); KL.forEach(m=>{ const st=S.stats[m.id]; L.push(`  ${m.name}: %${Math.round(100*st.c/st.a)} (${st.a} soru)`); }); if(A.DEMO) L.push("(Demo modu, gerçek skor değildir)"); return L.join("\n");
}
const yukle=u=>new Promise(c=>{ if(!u){ c(null); return; } const i=new Image(); i.onload=()=>c(i); i.onerror=()=>c(null); i.src=u; });
const ikonResmi=(ad,renk)=>{ const s=ik(ad,96); s.setAttribute("xmlns",NS); s.setAttribute("fill","none"); s.setAttribute("stroke",renk); s.setAttribute("stroke-width","2.1"); s.setAttribute("stroke-linecap","round"); s.setAttribute("stroke-linejoin","round"); s.querySelectorAll(".d").forEach(e=>{ e.setAttribute("fill",renk); e.setAttribute("stroke","none"); }); s.querySelectorAll(".y").forEach(e=>{ e.setAttribute("fill",renk); e.setAttribute("stroke","none"); e.setAttribute("opacity",".18"); }); return yukle("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s.outerHTML)); };
async function skorCiz(){
  const W=1080, Hh=1350, c=document.createElement("canvas"), x=c.getContext("2d"), S=A.S, e=evreNo(), lv=A.levelOf(S.xp||0), R=rozetler(), var_=R.filter(r=>r.var), rk=PRENK[e]; c.width=W; c.height=Hh;
  try{ if(document.fonts&&document.fonts.load) await Promise.all([document.fonts.load("600 60px Fredoka"),document.fonts.load("500 40px Fredoka")]); }catch(q){}
  await U.bekle(az()?0:360); for(let i=0;i<80&&M&&M.vitrin&&M.vitrin.bekle;i++) await U.bekle(50);   /* sayfa açılışı takılmasın; gölgelendirici derlenirken 3B resim çizilemez */
  const F=(k,b)=>`${k} ${b}px Fredoka, "Baloo 2", system-ui, sans-serif`, kut=(a,b,w,hh,r)=>{ x.beginPath(); x.moveTo(a+r,b); x.arcTo(a+w,b,a+w,b+hh,r); x.arcTo(a+w,b+hh,a,b+hh,r); x.arcTo(a,b+hh,a,b,r); x.arcTo(a,b,a+w,b,r); x.closePath(); };
  const yaz1=(t,a,b,k,by,renk,en,hiza)=>{ let p=by; x.textAlign=hiza||"center"; x.fillStyle=renk; do{ x.font=F(k,p); p-=2; }while(x.measureText(t).width>en&&p>20); x.fillText(t,a,b); };
  const g=x.createLinearGradient(0,0,0,Hh); g.addColorStop(0,rk[0]); g.addColorStop(1,rk[1]); x.fillStyle=g; x.fillRect(0,0,W,Hh);
  x.save(); x.translate(W/2,430); for(let i=0;i<20;i++){ x.rotate(Math.PI/10); x.beginPath(); x.moveTo(0,0); x.lineTo(1200,-105); x.lineTo(1200,105); x.closePath(); x.fillStyle="rgba(255,255,255,.055)"; x.fill(); } x.restore();
  x.textBaseline="alphabetic"; yaz1("Tepsi",70,112,600,60,"#fff",400,"left"); yaz1(new Date().toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric"}),W-70,108,500,36,"rgba(255,255,255,.92)",460,"right");
  const mk=await yukle(M&&M.resim("maskot:"+e+":coskulu",384)); x.fillStyle="rgba(9,38,52,.20)"; x.beginPath(); x.ellipse(W/2,612,190,34,0,0,Math.PI*2); x.fill(); if(mk) x.drawImage(mk,W/2-265,118,530,530);
  yaz1(S.nick||"Oyuncu",W/2,722,600,92,"#fff",W-140); yaz1(`Seviye ${lv.i+1} · ${S.title||lv.title}`,W/2,784,500,44,"rgba(255,255,255,.95)",W-160);
  const D=[[sayi(S.correct),"doğru"],["%"+(S.answered?Math.round(100*S.correct/S.answered):0),"isabet"],[String(A.streakNow()),"gün seri"],[sayi(S.games),"oyun"]], bw=222; D.forEach((d,i)=>{ const a=60+i*(bw+24); x.fillStyle="#fff"; kut(a,834,bw,176,40); x.fill(); yaz1(d[0],a+bw/2,926,600,68,"#10384A",bw-30); yaz1(d[1],a+bw/2,980,500,34,"#567482",bw-30); });
  x.fillStyle="rgba(9,38,52,.20)"; kut(60,1040,W-120,232,48); x.fill(); yaz1("Rozetler",104,1102,600,42,"#fff",400,"left"); yaz1(`${var_.length}/${R.length}`,W-104,1102,600,42,"#fff",300,"right");
  const G5=(var_.length?var_:R).slice(0,7); for(let i=0;i<G5.length;i++){ const r=G5[i], a=W/2-(G5.length*127-12)/2+i*127+5, im=await yukle(M&&M.resim("sfmadalya:"+r.renk,168)), i2=await ikonResmi(r.ik,"#ffffff"); x.globalAlpha=r.var?1:.4; if(im) x.drawImage(im,a-8,1126,126,126); if(i2) x.drawImage(i2,a+33,1154,46,46); x.globalAlpha=1; }
  if(A.DEMO) yaz1("Demo modu, gerçek skor değildir",W/2,1318,500,32,"rgba(255,255,255,.9)",W-140); return c;
}
function skorKarti(){
  titres("sec"); const s=sayfa({baslik:"Skor kartım",im:"paylas",renk:"tea",sinif:"sf-alt"}), on=h("div",{class:"sf-skoron"},h("span",{class:"sf-bekle"})), ad="tepsi-skor.png"; let blob=null;
  const paylas=tb({t:"Paylaş",ik:"paylas",renk:"sari",gen:true,kapali:true,tikla:async()=>{ try{ const f=new File([blob],ad,{type:"image/png"}); await navigator.share({files:[f],title:"Tepsi skor kartım"}); }catch(e){ if(e&&e.name!=="AbortError") indir(); } }});
  const indir=()=>{ if(!blob) return; const u=URL.createObjectURL(blob), a=h("a",{href:u,download:ad}); document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); bildir("Resim kaydedildi",{im:"tik"}); };
  let olur=false; try{ olur=!!(navigator.canShare&&navigator.canShare({files:[new File(["x"],ad,{type:"image/png"})]})); }catch(e){}
  const bI=tb({t:"İndir",ik:"indir",renk:olur?"beyaz":"sari",kapali:true,tikla:indir}), bK=tb({t:"Kopyala",ad:"Skor metnini kopyala",ik:"kopyala",renk:"beyaz",tikla:async()=>{ const t=skorMetni(); try{ await navigator.clipboard.writeText(t); bildir("Metin kopyalandı, öğretmenine yapıştırabilirsin",{im:"tik"}); }catch(e){ metinSec(t); } }});
  s.doldur(on,h("p",{class:"soluk minik sf-orta"},"Kopyala düğmesi, öğretmenine gönderebileceğin metni alır. Metinde konu konu başarın da yazar.")); const iki=h("div",{class:"izgara2",style:olur?{marginTop:"9px"}:null},bI,bK); if(olur) s.son(paylas,iki); else s.son(iki);
  skorCiz().then(c=>{ if(!s.acik) return; on.replaceChildren(h("img",{src:c.toDataURL("image/png"),alt:"Skor kartı resmi"})); c.toBlob(b=>{ blob=b; bI.disabled=paylas.disabled=!b; },"image/png"); }).catch(e=>{ console.warn("skor kartı",e); on.replaceChildren(h("p",{class:"soluk"},"Resim çizilemedi. Metni kopyalayabilirsin.")); });
}
/* pano izni yoksa metin seçili gösterilir */
function metinSec(t){ const a=h("textarea",{class:"sf-metin",readonly:true,rows:"9","aria-label":"Skor kartı metni"}); a.value=t; kutu({baslik:"Metni kopyala",metin:"Metin seçili. Basılı tutup kopyala.",kapanir:true,ic:a}); setTimeout(()=>{ a.focus(); a.select(); },150); }

/* ------------------------------------------------------------------ */
/* AYARLAR: tek alt sayfa; seyrek işler "Gelişmiş" sayfasında           */
/* ------------------------------------------------------------------ */
/* eski işlevler her değişiklikte bildirim gösterir; anahtar durumu zaten gösterdiği için burada susturulur */
function sessizce(f){ const o=A.toast; A.toast=()=>{}; try{ f(); }finally{ A.toast=o; } }
const satirB=(ikon,renk,t,alt,f,o)=>h("button",{type:"button",class:"sf-satir r-"+renk+(o&&o.sinif?" "+o.sinif:""),onclick:()=>{ titres("sec"); f(); }}, h("span",{class:"ikon-kare"},ik(ikon,24)), h("span",{class:"orta"},h("b",null,t),alt?h("small",null,alt):null), o&&o.son||ik("ileri",22));
const anahtar=(ikon,renk,t,alt,acik,is)=>h("label",{class:"sf-satir sf-anahtar r-"+renk}, h("span",{class:"ikon-kare"},ik(ikon,24)), h("span",{class:"orta"},h("b",null,t),alt?h("small",null,alt):null), h("input",{type:"checkbox",role:"switch",checked:acik||null,onchange:e=>{ titres("hafif"); dene(()=>is(e.target.checked,e.target)); }}), h("i",{"aria-hidden":"true"}));
const KALITE=[["oto","Otomatik","Telefonunun gücüne göre kendisi ayarlanır."],[0,"Düşük","En akıcı görüntü, en az pil."],[1,"Orta","Eski telefonlar için dengeli."],[2,"Yüksek","Çoğu telefonda rahat çalışır."],[3,"En yüksek","Güçlü telefonlar için en ayrıntılı görüntü."]];
/* satın alınan temaların düğme rengi; temanın kendisini applyTheme ve css/tema.css uygular */
const TEMA={lavanta:"#8B6BFF",mercan:"#FF7A66",okyanus:"#2F9BFF",altin:"#EFA512",nane:"#12B5A0"};
/* seçilen kalite yeni kurulan 3B sahnelerde geçerli olur; açık olan sahne burada yeniden kurulur */
function goruntuUygula(){ if(M&&M.vitrin&&M.vitrin.r&&GX&&GX.kalite) dene(()=>{ M.vitrin.kad=GX.kalite.baslangic(M.vitrin.mob).kademe; }); const s=A.sekme; if(s==="home"||s==="profile"||s==="league") U.git(s); }
function ayarlar(){
  let degisti=false, geriSil=null, muzT=0; const kal=GX&&GX.kalite;
  const s=sayfa({baslik:"Ayarlar",im:"ayar",renk:"mavi",sinif:"sf-alt sf-ayar",kapaninca:()=>{ geriSil&&geriSil(); if(degisti) setTimeout(()=>dene(goruntuUygula),az()?0:240); }});
  const bas=s.el.querySelector(".alt-bas"), ikonK=bas.querySelector(".ikon-kare"), gb=yd("geri","Ayarlara dön",()=>ana(),{b:22}); gb.hidden=true; bas.prepend(gb);
  const sec=(yon,baslik,...k)=>{ gb.hidden=yon<1; if(ikonK) ikonK.hidden=yon>0; s.baslik(baslik); s.doldur(k); s.ic.scrollTop=0; if(!az()){ s.ic.classList.remove("sf-sag","sf-sol"); void s.ic.offsetWidth; if(yon) s.ic.classList.add(yon>0?"sf-sag":"sf-sol"); } };
  const ana=ilk=>{ geriSil&&geriSil(); geriSil=null; sec(ilk===true?0:-1,"Ayarlar",sesK(),goruntuK(),temaK(),tabloK(),h("div",{class:"kart sf-ayk"}, U.yukleYolu&&U.yukleYolu()?satirB("yukle","mavi","Telefonuna yükle","Tam ekran ve internetsiz açılır",()=>kapatVe(U.yukle)):null, satirB("suzgec","mor","Gelişmiş",A.bulut?"Hesap, öğretmen girişi, sıfırlama":"Öğretmen girişi, demo modu, sıfırlama",gelismis))); };
  const sesK=()=>{
    const cub=h("input",{type:"range",min:"0",max:"100",step:"5",class:"sf-kay","aria-label":"Müzik sesi"}), yz=h("b",null,""), sat=h("div",{class:"sf-duzey",hidden:!A.muzikAcik},ik("sessiz",20),cub,yz);
    const goster=()=>{ yz.textContent="%"+cub.value; cub.style.setProperty("--d",cub.value+"%"); }; cub.value=Math.round(100*Math.max(0,Math.min(1,Number(A.muzikSes)||0))); goster();
    cub.addEventListener("input",()=>{ goster(); A.muzikSes=cub.value/100; clearTimeout(muzT); muzT=setTimeout(()=>{ if(A.muzikAcik) dene(()=>{ A.musicStop(); A.musicStart(); }); },260); });
    return h("div",{class:"kart sf-ayk"},
      anahtar("ses","tea","Ses efektleri",null,A.sesAcik,v=>sessizce(()=>A.setSound(v))),
      anahtar("muzik","mor","Müzik",null,A.muzikAcik,v=>{ sessizce(()=>A.setMusic(v)); sat.hidden=!v; }), sat,
      navigator.vibrate?anahtar("titresim","sari","Titreşim","Dokunuş ve cevaplarda hafif titrer",U.titresimAcik(),v=>{ U.titresimSec(v); if(v) titres("odul"); }):null);
  };
  const goruntuK=()=>{ if(!kal) return null; const not=h("p",{class:"soluk minik"}), g=h("div",{class:"sf-kal",role:"radiogroup","aria-label":"Görüntü kalitesi"});
    const ciz4=()=>{ const v=kal.secim(), x=KALITE.find(k=>k[0]===v)||KALITE[0]; not.textContent=x[2]; g.replaceChildren(...KALITE.map(k=>h("button",{type:"button",role:"radio","aria-checked":k===x?"true":"false",class:k===x?"on":"",onclick:()=>{ if(kal.secim()===k[0]) return; titres("hafif"); kal.sec(k[0]); degisti=true; ciz4(); }},k[1]))); }; ciz4();
    return h("div",{class:"kart sf-ayk"}, h("div",{class:"sf-satir sf-durgun r-mavi"}, h("span",{class:"ikon-kare"},ik("goz",24)), h("span",{class:"orta"},h("b",null,"Görüntü kalitesi"),not)), g, anahtar("pil","yesil","Pil tasarrufu","Telefonun daha az ısınır",kal.pil(),v=>{ kal.pilSec(v); if(M&&M.pilSec) M.pilSec(v); degisti=true; })); };
  const temaK=()=>{ const L=A.SHOP.theme.filter(t=>t.id==="nane"||(((A.S.owned||{}).theme)||[]).indexOf(t.id)>=0||A.S.theme===t.id); if(L.length<2) return null;
    const g=h("div",{class:"sf-temalar",role:"radiogroup","aria-label":"Renk teması"}), ciz5=()=>g.replaceChildren(...L.map(t=>{ const on=(A.S.theme||"nane")===t.id; return h("button",{type:"button",role:"radio","aria-checked":on?"true":"false",class:on?"on":"",style:{"--c":TEMA[t.id]||t.l},onclick:()=>{ titres("hafif"); A.S.theme=t.id; A.save(); A.applyTheme(); ciz5(); }},h("i",null,on?ik("tik",24):null),h("span",null,t.t)); })); ciz5();
    return h("div",{class:"kart sf-ayk"}, h("div",{class:"sf-satir sf-durgun r-pembe"}, h("span",{class:"ikon-kare"},ik("palet",24)), h("span",{class:"orta"},h("b",null,"Renk teması"))), g); };
  const tabloK=()=>!A.bulut&&A.NET.db?h("div",{class:"kart sf-ayk"}, anahtar("insanlar","tea","Sınıf tablosunda görün","Kapatırsan satırın listeden kalkar",A.S.onBoard!==false,v=>{ A.S.onBoard=v; A.save(); if(v) dene(()=>A.pushBoard()); else dene(()=>A.removeFromBoard()); })):null;
  const kapatVe=f=>{ s.kapat(); setTimeout(()=>dene(f),az()?0:230); };
  function gelismis(){
    geriSil&&geriSil(); geriSil=U.geri(()=>{ geriSil=null; ana(); }); const D=A.bulutDurum(), S=A.S;
    const hesap=A.bulut? D.ad?
        [h("div",{class:"sf-satir sf-durgun r-"+(D.hata?"mercan":"mavi")}, h("span",{class:"ikon-kare"},ik(D.hata?"uyari":"bulutTik",24)), h("span",{class:"orta"},h("b",null,D.ad),h("small",null,D.hata?"Bağlantı sorunu var. İlerlemen bu telefonda duruyor, kendiliğinden yeniden denenecek.":D.son?`Buluta kaydedildi, ${new Date(D.son).toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"})}`:"İlerlemen buluta kaydediliyor"))),
         satirB("duzenle","tea","Takma adını değiştir","PIN'in sorulur, ilerlemen aynen kalır",()=>kapatVe(()=>adDegistir(profilCiz))), satirB("cikis","mercan","Hesaptan çık","Aynı ad ve PIN ile geri girebilirsin",()=>A.fbLogout())]
      : [satirB("bulut","mavi","Hesap aç ya da gir","İlerlemen başka telefonda da sürer",()=>kapatVe(()=>A.accountScreen()))]
      : [satirB("duzenle","tea","Takma adın",S.nick||"Henüz yazılmadı",()=>kapatVe(()=>adDegistir(profilCiz)))];
    /* iki cihaz ayrıştığında seçilmeyen kopya: yanlış seçen öğrenci geri dönebilsin */
    const Y=dene(()=>A.yedekBilgi(),null), yedek=Y?[satirB("tasi","sari","Öbür kopyana dön",`${sayi(Y.xp)} XP, ${sayi(Y.jeton)} jeton`+(Y.t?` · ${new Date(Y.t).toLocaleDateString("tr-TR",{day:"numeric",month:"long"})}`:""),()=>kutu({im:"bulut",renk:"mavi",baslik:"Öbür kopyana dönülsün mü?",metin:`${Y.sev}, ${sayi(Y.xp)} XP, ${sayi(Y.jeton)} jeton. Şimdiki ilerlemen silinmez, onun yerine burada durur. İstersen yine dönersin.`,kapanir:true,dugmeler:[{t:"Kopyama dön",renk:"sari",tikla:()=>{ if(!A.yedekDon()) return; s.kapat(); setTimeout(()=>{ A.home(); bildir("Öbür kopyana döndün",{im:"tik"}); },az()?0:240); }},{t:"Vazgeç",renk:"beyaz"}]}))]:[];
    sec(1,"Gelişmiş", h("div",{class:"kart sf-ayk"},hesap.concat(yedek)),
      h("div",{class:"kart sf-ayk"}, satirB("hoca","mor","Öğretmen girişi","Sınıf listesi ve tahta soruları",()=>kapatVe(()=>A.teacherPanel())),
        A.DEMO?satirB("cikis","mavi","Demodan çık","Kendi ilerlemene dönersin",()=>A.exitDemo()):satirB("oyun","mavi","Demo modu","Her şey açık bir deneme profili",()=>kutu({im:"oyun",renk:"mavi",baslik:"Demo modu açılsın mı?",metin:"Oyun yeniden açılır ve bol jetonlu bir deneme profili gelir. Kendi ilerlemen olduğu gibi durur; çıkınca ona dönersin.",kapanir:true,dugmeler:[{t:"Demoyu aç",renk:"sari",tikla:()=>{ try{ localStorage.setItem("tepsi.mode","demo"); }catch(e){} location.reload(); }},{t:"Vazgeç",renk:"duz"}]}))),
      h("div",{class:"kart sf-ayk"}, satirB("yeniden","mercan","İlerlemeyi sıfırla","Her şeyi baştan başlatır",()=>sifirSor(s),{sinif:"sf-tehlike"})),
      h("p",{class:"sf-surum"},"Tepsi, "+A.BUILD_ID));
  }
  ana(true); return s;
}
function sifirSor(s){
  const demo=A.DEMO; kutu({im:"uyari",renk:"mercan",baslik:demo?"Demo sıfırlansın mı?":"İlerlemen sıfırlansın mı?",kapanir:true,
    ic:h("ul",{class:"sf-silinir"}, ["Puanın, seviyen ve jetonların","Kliniğin ve ekipmanların","Rozetlerin ve kart albümün","Tekrar listen ve istatistiklerin"].map(t=>h("li",null,ik("kapat",18),t)), demo?h("li",{class:"kalir"},ik("tik",18),"Kendi profiline dokunulmaz"):[h("li",{class:"kalir"},ik("tik",18),"Takma adın kalır"),A.bulut?h("li",null,ik("kapat",18),"Buluttaki kaydın da sıfırlanır"):null].filter(Boolean)),
    dugmeler:[{t:"Vazgeç",renk:"beyaz"},{t:"Devam et",renk:"mercan",tikla:()=>{ kutu({im:"uyari",renk:"mercan",baslik:"Bu geri alınamaz",metin:"Sıfırladıktan sonra eski ilerlemene dönemezsin. Emin misin?",kapanir:true,dugmeler:[{t:"Hayır, dursun",renk:"sari"},{t:"Evet, sıfırla",renk:"mercan",tikla:()=>{ A.sifirla(); s&&s.kapat(); titres("yikim"); setTimeout(()=>{ A.home(); bildir("Baştan başladın. Hadi bakalım!",{im:"tik"}); },az()?0:240); }}]}); }}]});
}

/* ------------------------------------------------------------------ */
/* ÖĞRETMEN                                                            */
/* ------------------------------------------------------------------ */
function ogretmenGiris(){
  const g=h("input",{type:"password",class:"sf-girdi",autocomplete:"off",placeholder:"Öğretmen kodu","aria-label":"Öğretmen kodu"}), u=h("p",{class:"sf-uyari","aria-live":"polite"});
  const ac=()=>{ if(!g.value.trim()){ g.focus(); return; } if(!A.ogretmenKodu(g.value)){ u.textContent="Kod yanlış."; titres("yanlis"); g.value=""; g.focus(); return; } K.kapat(); titres("dogru"); A.teacherScreen(); };
  g.addEventListener("keydown",e=>{ if(e.key==="Enter") ac(); }); const K=kutu({im:"hoca",renk:"mor",baslik:"Öğretmen girişi",metin:"Sınıf listesini ve konu durumunu görmek için kodunu yaz.",kapanir:true,ic:h("div",null,g,u),dugmeler:[{t:"Aç",renk:"sari",kal:true,tikla:ac}]}); setTimeout(()=>g.focus(),120);
}
let OGR={sira:"ad",suz:false}, OE=null, ogrAn=0;
const SIRA=[["ad","Ad"],["bugun","Bugün"],["xp","Puan"],["acc","İsabet"],["son","Son giriş"]];
const bugunku=r=>r.day===new Date().toDateString()?Number(r.today)||0:0;
const isabet=r=>Math.max(0,Math.min(100,Math.round(Number(r.acc)||0)));
const konuAd=id=>A.SHORT[id]||(A.MOD[id]?A.MOD[id].name:id);
const konular=r=>Object.keys(r.mods||{}).map(m=>{ const v=r.mods[m]; return A.MOD[m]&&Array.isArray(v)&&v[0]>0?{id:m,a:Number(v[0])||0,c:Number(v[1])||0}:null; }).filter(Boolean).map(x=>{ x.p=Math.round(100*x.c/x.a); return x; });
const zayif=r=>konular(r).filter(x=>x.a>=5).sort((a,b)=>a.p-b.p)[0]||null;
const pRenk=p=>p<55?"mercan":p<75?"sari":"yesil";
function sinifKonu(L){ const G={}; L.forEach(r=>konular(r).forEach(x=>{ const g=G[x.id]||(G[x.id]={id:x.id,a:0,c:0}); g.a+=x.a; g.c+=x.c; })); return Object.keys(G).map(k=>G[k]).filter(x=>x.a>=3).map(x=>{ x.p=Math.round(100*x.c/x.a); return x; }).sort((a,b)=>a.p-b.p||b.a-a.a); }
function ogretmenEkran(canli){
  if(!canli) A.fbTeacherFetch().then(()=>{ if(A.sekme==="teacher") A.teacherScreen(true); }).catch(()=>{});
  const ayni=canli&&OE&&OE.kok.isConnected; A.sekme="teacher"; ogrAn=Date.now();
  if(!ayni){ const K=OE={}; const g=yd("geri","Ana sayfa",()=>A.home(),{b:26}); g.dataset.geri="1"; K.ozet=h("div",{class:"sf-oz3"}); K.govde=h("div",{class:"sf-govde"}); K.yen=yd("yeniden","Yenile",()=>{ K.yen.classList.add("don"); setTimeout(()=>K.yen.classList.remove("don"),900); A.teacherScreen(); bildir(A.bulut?"Yenileniyor":"Bu bağlantı yalnız oyunun internet sürümünde çalışır",{im:A.bulut?"yeniden":"bilgi"}); },{b:24});
    K.kok=h("div",{class:"sf-kok sf-profil sf-ogr"}, h("header",{class:"sf-bas sf-pbas"}, h("div",{class:"sf-bas-ic"}, h("div",{class:"sf-pust"},g,h("b",null,"Öğretmen paneli"),K.yen), K.ozet)), K.govde);
    A.screen(K.kok); KOK.classList.add("sf-pacik"); A.temizle(()=>{ if(OE===K) OE=null; KOK.classList.remove("sf-pacik"); }); }
  const y=window.scrollY; ogrCiz(); if(ayni) window.scrollTo(0,y);
}
function ogrCiz(){
  const K=OE; if(!K) return; const L=(A.NET.rows||[]).slice(), H=A.STUDY_GOAL, S=A.S, cal=L.filter(r=>bugunku(r)>0).length, hed=L.filter(r=>bugunku(r)>=H).length;
  const ok=(n,t)=>h("div",null,h("b",null,String(n)),h("small",null,t)); K.ozet.replaceChildren(ok(L.length,"öğrenci"),ok(cal,"bugün çalıştı"),ok(hed,"hedefi doldurdu"));
  const benim=!L.length&&S.answered>0, Z=sinifKonu(L.length?L:benim?[{mods:Object.keys(S.stats||{}).reduce((o,k)=>{ o[k]=[S.stats[k].a||0,S.stats[k].c||0]; return o; },{})}]:[]);
  const konuSat=x=>h("div",{class:"sf-konu"}, h("div",{class:"orta"}, h("div",{class:"satir"},h("b",null,konuAd(x.id)),h("small",null,"%"+x.p)), cubuk(x.p/100,pRenk(x.p))), tb({t:"Sor",ik:"tahta",renk:"beyaz",boy:"k",ad:konuAd(x.id)+" konusundan tahtada sor",tikla:()=>A.openTeacherBoardQ(x.id)}));
  const konuK=h("section",{class:"kart sf-konular"}, U.kartBas("hedef","mercan",Z.length?"En çok zorlanılan konular":"Konu durumu",Z.length?(benim?"Bu cihazdaki kendi cevaplarına göre":"Derste önce bunları tekrar edin"):"Öğrenciler soru çözdükçe zorlandıkları konular burada görünür."), Z.slice(0,3).map(konuSat),
    h("div",{class:"satir sf-konu-d"}, tb({t:"Tahtada soru aç",ik:"tahta",renk:"sari",gen:true,tikla:()=>A.openTeacherBoardQ(Z[0]&&Z[0].id)})), Z.length>3?h("button",{type:"button",class:"sf-yazid",onclick:()=>{ titres("sec"); const s=sayfa({baslik:"Bütün konular",im:"konu",renk:"mor",sinif:"sf-alt"}); s.doldur(h("div",{class:"kart sf-konular"},Z.map(konuSat))); }},`Bütün konular (${Z.length})`,ik("ileri",18)):null);
  const D=A.bulutDurum(), durum=D.hata?"Sunucuya bağlanılamadı. Yenile düğmesine bas.":D.satir?`Liste canlı. Son veri ${new Date(D.satir).toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}`:A.bulut?"Sunucudan veri bekleniyor.":"";
  if(!L.length){ K.govde.replaceChildren(konuK,h("section",{class:"kart sf-bos"},resim("maskot:1:dusunen",132,"insanlar"),h("h3",null,A.bulut?"Henüz öğrenci yok":"Sınıfa bağlı değil"),h("p",{class:"soluk"},A.bulut?"Öğrenciler hesap açınca burada listelenir. Bağlantı kuruluyorsa birkaç saniye bekle.":"Öğrenci listesi, oyunun internet sürümünde dolar."),durum?h("p",{class:"soluk minik"},durum):null)); return; }
  const az2=L.filter(r=>bugunku(r)<=0).length; let G=OGR.suz?L.filter(r=>bugunku(r)<=0):L; const n=r=>String(r.nick||""), k=OGR.sira;
  const S2=(x,y)=>(Number(y)||0)-(Number(x)||0);
  G=G.slice().sort((a,b)=>(k==="bugun"?bugunku(b)-bugunku(a):k==="xp"?S2(a.xp,b.xp):k==="acc"?S2(a.acc,b.acc):k==="son"?S2(a.updatedAt,b.updatedAt):0)||n(a).localeCompare(n(b),"tr"));
  K.govde.replaceChildren(konuK, h("h3",{class:"sf-baslik"},"Öğrenciler",h("small",null,OGR.suz?`${G.length} / ${L.length}`:`Günlük hedef ${H} soru`)),
    h("div",{class:"sf-sira",role:"radiogroup","aria-label":"Sıralama"}, SIRA.map(x=>h("button",{type:"button",role:"radio","aria-checked":x[0]===k?"true":"false",class:x[0]===k?"on":"",onclick:()=>{ titres("hafif"); OGR.sira=x[0]; ogrCiz(); }},x[1]))),
    h("div",{class:"kart sf-ayk"}, anahtar("sure","mercan","Bugün çalışmayanlar",`${az2} öğrenci bugün hiç soru çözmedi`,OGR.suz,v=>{ OGR.suz=v; ogrCiz(); })),
    G.length?h("div",{class:"sf-ogl"},G.map(ogrKart)):h("section",{class:"kart sf-bos"},resim("kupa",96,"kupa"),h("h3",null,"Bugün herkes çalıştı")),
    h("div",{class:"sf-ogr-son"}, tb({t:"Tabloyu kopyala",ik:"kopyala",renk:"beyaz",gen:true,tikla:()=>tabloKopyala(L)}), h("p",{class:"soluk minik"},"Excel ya da Google E-Tablolar'a yapıştırabilirsin."), durum?h("p",{class:"soluk minik"},durum):null));
}
const liman=r=>!!(r.snap&&r.snap.br&&r.snap.br.liman);
function ogrKart(r){
  const H=A.STUDY_GOAL, b=bugunku(r), z=zayif(r), Y=(t,i,c)=>h("span",{class:c||""},ik(i,16),t);
  return h("button",{type:"button",class:"sf-ogrk"+(b>=H?" tam":b?"":" yok"),onclick:()=>{ titres("sec"); ogrAc(r); }}, avatar(r.avatar,48,{evre:evreD(satirDogru(r))}), h("span",{class:"orta"}, h("b",null,String(r.nick||"Adsız"),liman(r)?ik("bayrak",16):null), h("small",null,`${sayi(r.xp)} puan${Number(r.updatedAt)>0?", "+once(r.updatedAt):""}`), h("span",{class:"sf-ogrm"},h("span",null,"%"+isabet(r)+" isabet"),h("span",null,sayi(r.answered)+" soru"),r.streak>0?Y(r.streak+" gün","simsek","seri"):null,z?Y("Zayıf: "+konuAd(z.id),"uyari","zay"):null)), U.halka({boy:52,kalin:6,oran:oran(b,H),renk:b>=H?"var(--t-dogru)":"var(--t-sari)",ic:h("b",null,b>=H?ik("tik",22):String(b))}));
}
const satirDogru=r=>Math.round((Number(r.answered)||0)*(Number(r.acc)||0)/100);
function ogrAc(r){
  const b=bugunku(r), G=konular(r).sort((x,y)=>x.p-y.p), k=(v,t)=>h("div",{class:"kart sf-kut"},h("b",null,v),h("small",null,t)), s=sayfa({baslik:String(r.nick||"Adsız"),sinif:"sf-alt"});
  s.doldur(h("div",{class:"sf-kisi-bas"}, avatar(r.avatar,76,{evre:evreD(satirDogru(r))}), h("div",null,h("b",{class:"bas2"},String(r.level||"")),h("p",{class:"soluk"},`Son giriş: ${once(r.updatedAt)}`),liman(r)?h("div",{class:"sf-cipler"},cip("Mavi Liman şubesi","mavi")):null)),
    h("div",{class:"izgara2 sf-kutular"},k(`${b}/${A.STUDY_GOAL}`,"Bugün"),k("%"+isabet(r),"İsabet"),k(sayi(r.answered),"Çözülen soru"),k(sayi(r.streak),"Gün seri")),
    G.length?h("div",{class:"kart sf-konular"},h("h3",{class:"bas2"},"Konuları"),G.map(x=>h("div",{class:"sf-konu"},h("div",{class:"orta"},h("div",{class:"satir"},h("b",null,konuAd(x.id)),h("small",null,`%${x.p}, ${x.a} soru`)),cubuk(x.p/100,pRenk(x.p)))))):h("p",{class:"kart soluk sf-orta"},"Henüz konu verisi yok."));
}
async function tabloKopyala(L){
  const once2=t=>{ if(!t) return "—"; const d=Math.round((Date.now()-t)/60000); return d<60?`${d} dk önce`:d<1440?`${Math.round(d/60)} sa önce`:`${Math.round(d/1440)} gün önce`; }, R=L.slice().sort((a,b)=>String(a.nick||"").localeCompare(String(b.nick||""),"tr"));
  const t=["Takma ad\tSeviye\tXP\tÇözülen soru\tDoğruluk %\tBugün\tSeri gün\tSon giriş\tEn zayıf bölüm"].concat(R.map(r=>{ const z=zayif(r); return [r.nick,r.level,r.xp,r.answered,r.acc,bugunku(r),r.streak,once2(r.updatedAt),z?`${A.MOD[z.id].name} (%${z.p})`:"—"].map(x=>String(x==null?"":x).replace(/[\t\r\n]+/g," ")).join("\t"); })).join("\n");
  try{ await navigator.clipboard.writeText(t); bildir("Tablo kopyalandı",{im:"tik"}); }catch(e){ metinSec(t); }
}
/* tahtaya yansıtılacak büyük yazılı soru; puan yazmaz, istatistiğe girmez */
function tahtaSorusu(mod){
  let P=A.P.mcq.filter(q=>!mod||q.m===mod); if(!P.length) P=A.P.mcq; const kat=h("div",{class:"modal sf-tahta",role:"dialog","aria-modal":"true","aria-label":"Tahtada sınıf sorusu"}), ic=h("div",{class:"sf-tahta-ic"}); let son=null, acik=true;
  const kapat=()=>{ if(!acik) return; acik=false; sil(); kat.remove(); if(A.sekme==="teacher"&&OE) dene(ogrCiz); }, sil=U.geri(kapat);
  const yeni=()=>{ let q=P[Math.floor(Math.random()*P.length)]; if(P.length>1) while(q===son) q=P[Math.floor(Math.random()*P.length)]; son=q;
    const O=q.o.map((t,i)=>({t,d:i===0})); for(let i=O.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)), x=O[i]; O[i]=O[j]; O[j]=x; } const d=O.findIndex(o=>o.d), alt=h("div",{class:"sf-tahta-alt"});
    const bitir=i=>{ C.goster(i); if(i>=0){ titres(i===d?"dogru":"yanlis"); ses(i===d?"ok":"bad"); } alt.replaceChildren(h("div",{class:"sf-acikla"+(i>=0&&i!==d?" no":"")}, h("b",null,"ABCDEF"[d]+") "+O[d].t), q.e?h("p",null,q.e):null), h("div",{class:"izgara2"}, tb({t:"Kapat",renk:"beyaz",tikla:kapat}), tb({t:"Yeni soru",ik:"yeniden",renk:"sari",tikla:yeni}))); alt.scrollIntoView({block:"nearest",behavior:az()?"auto":"smooth"}); };
    const C=U.cevaplar({s:O.map(o=>o.t),d,iki:innerWidth>=700,sec:i=>bitir(i)}); alt.append(tb({t:"Cevabı göster",ik:"ampul",renk:"beyaz",tikla:()=>bitir(-1)}));
    ic.replaceChildren(h("div",{class:"sf-pust"}, yd("kapat","Kapat",kapat,{b:22}), h("b",null,A.MOD[q.m]?konuAd(q.m):"Karışık"), h("span",{style:{width:"48px"}})), h("div",{class:"sf-tahta-or"}, q.img?h("img",{class:"sf-tahta-im",src:q.img,alt:"Soru görseli"}):null, h("h2",null,q.q), C.el, alt)); kat.scrollTop=0; };
  kat.append(ic); document.body.append(kat); yeni();
}

/* ------------------------------------------------------------------ */
/* OYUNA BAĞLANMA                                                      */
/* ------------------------------------------------------------------ */
const guvenli=(ad,yeni)=>A.sar(ad,eski=>function(){ try{ return yeni.apply(null,arguments); }catch(e){ console.error("sınıf",ad,e); return eski.apply(null,arguments); } });
(window.TEPSI_EK=window.TEPSI_EK||[]).push(function(api){
  A=api; h=api.h;
  guvenli("leagueScreen",()=>ligEkran());
  /* tebrik ve destek bildirimleri emoji yerine ikonla görünür */
  A.sar("toast",eski=>function(m){ const e=typeof m==="string"&&/^(👏|🤝)\s*/u.exec(m); return e?bildir(m.slice(e[0].length),{im:e[1]==="👏"?"beslik":"stetoskop"}):eski.apply(this,arguments); });
  /* sınıf verisi gelince açık ekran yerinde yenilenir */
  A.sar("refreshBoard",eski=>function(){ const r=eski.apply(this,arguments); dene(()=>{ if(E&&!document.querySelector(".modal")) ciz(); else zarfNokta(E); }); return r; });
  /* alt menüde Sınıf sekmesinin sayacı: okunmamış tebrik ve hediyeler */
  { const o=U.sayac; U.sayac=()=>{ const N=o?o():{}; const n=dene(okunmamis,0); if(n&&A.sekme!=="league") N.league=n; return N; }; }
  /* seçilen avatar üst çubukta da çizim olarak görünsün */
  A.sar("gameHud",eski=>function(){ const r=eski.apply(this,arguments); dene(()=>{ const f=document.querySelector(".g-hud .g-face"), a=A.S.avatar||"🦷"; if(f&&avAnahtar(a)!=="🦷"&&f.dataset.sf!==a){ const s=avCiz(a); if(s){ f.replaceChildren(s); f.dataset.sf=a; } } else if(f&&avAnahtar(a)==="🦷") delete f.dataset.sf; }); return r; });
  U.avatar=avatar; U.gelenKutusu=gelenKutusu; U.sosyalGonder=sosyalGonder; U.hediyeHakki=hediyeHakki; U.tebrikGitti=id=>bugunGitti(id,"clap"); U.arma=arma; U.sinifSec=ad=>{ sayfaAdi=ad==="sinif"?"sinif":"hafta"; };
  guvenli("profileScreen",()=>profilEkran());
  guvenli("scoreCard",()=>skorKarti());
  U.rozetSayfa=rozetSayfa; U.gorunum=gorunum; U.avatarCiz=avCiz;
  guvenli("openSettings",()=>ayarlar());
  guvenli("teacherPanel",()=>ogretmenGiris());
  guvenli("teacherScreen",canli=>ogretmenEkran(canli===true));
  guvenli("openTeacherBoardQ",mod=>tahtaSorusu(typeof mod==="string"?mod:null));
  U.ayarlar=ayarlar;
});
})();
