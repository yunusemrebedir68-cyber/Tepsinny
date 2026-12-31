/* =====================================================================
   TEPSİ · KLİNİK YÖNETİM EKRANI
   ---------------------------------------------------------------------
   3B klinik sahnesinin (oyun.js scene3D) üstündeki oyun arayüzü:
   kasa hapı, kamera düğmeleri, dokunma hareketleri, "sıradaki adım" kartı,
   dörtlü alt menü ve bütün klinik sayfaları (oda, geliştir, ekip, hastalar,
   dekor, düzen, devir). Sahne bir kez kurulur; paneller, alışveriş ve
   toplama onu yeniden kurmaz (oyun.js SAHNE3D imzası + _api.canli).
   Bu dosya yüklenmezse ya da hata verirse oyun eski klinik ekranını açar.
   Parçaları: S/is/klinik-teslim/parca/*.js sırayla birleştirilir.
   ===================================================================== */
(function(){
"use strict";
const U=window.TEPSI_UI, M=window.TEPSI_MASKOT; if(!U) return;
const {tb,yd,ik,ikR,cip,cubuk,halka,say,kartBas,sayfa,kutu,bildir,titres,ses,az}=U;
let A=null, h=null, E=null;                       // A: köprü · h: öğe kurucu · E: açık klinik ekranı
const TAU=Math.PI*2, C_=()=>A.S.clinic, fmt=n=>A.fmt(Math.round(n||0));
const dene=(f,y)=>{ try{ return f(); }catch(e){ console.warn("klinik",e); return y; } };
const kaydet=()=>{ A.save(); dene(()=>A.pushBoard()); };
const kis=(x,a,b)=>Math.max(a,Math.min(b,x));
const gun=()=>new Date().toDateString();
const kat=()=>Number(C_().buildTier)||0, arsaNo=()=>{ const n=Number(C_().landTier); return isFinite(n)?n:-1; };
const binaVar=()=>kat()>=1&&arsaNo()>=0;
const ekranda=()=>!!(E&&E.kok.isConnected);
const kokSinif=(ad,v)=>document.documentElement.classList.toggle(ad,!!v);      // HUD ve alt menü #app dışında: kök sınıfla gizlenir
const res=(ad,px,yedek,sinif)=>U.resim?U.resim(ad,px,yedek,sinif):h("span",{class:"rs "+(sinif||""),style:{width:px+"px",height:px+"px"}},ikR(yedek||"jeton",Math.round(px*.8)));
const merkez=el=>{ const r=el.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; };
const temiz=t=>String(t||"").replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D]/gu,"").replace(/\s{2,}/g," ").trim();

/* ------------------------------------------------------------------ */
/* İKONLAR: arayüz kitaplığının çizgi diliyle, "kl-" önekli             */
/* ------------------------------------------------------------------ */
Object.assign(U.CIZGI,{
  "kl-cati":'<path d="M3.400 9.600 12 3.600l8.600 6"/><path d="M5.600 13.200v5.600c0 .8.6 1.400 1.400 1.400h10c.8 0 1.400-.6 1.400-1.400v-5.600"/><path d="M9.300 20v-4.200c0-.5.4-.9.9-.9h3.600c.5 0 .9.4.9.9V20"/>',
  "kl-kamera":'<rect x="3" y="7" width="12.600" height="10.600" rx="2.800"/><path d="M15.600 11.400l4.300-2.500c.5-.3 1.100.1 1.100.6v5.600c0 .6-.6.9-1.100.6l-4.300-2.500"/><circle class="d" cx="6.800" cy="10.600" r="1.100"/>',
  "kl-takip":'<path d="M4 8V5.600A1.600 1.600 0 0 1 5.600 4H8M16 4h2.400A1.600 1.600 0 0 1 20 5.600V8M20 16v2.400a1.600 1.600 0 0 1-1.600 1.600H16M8 20H5.600A1.600 1.600 0 0 1 4 18.400V16"/><circle cx="12" cy="9.800" r="2.400"/><path d="M7.600 16.600c.4-2.200 2-3.300 4.400-3.300s4 1.100 4.400 3.300"/>',
  "kl-sinema":'<path d="M4 10.600h16v7.800a1.800 1.800 0 0 1-1.800 1.800H5.800A1.800 1.800 0 0 1 4 18.400Z"/><path d="M4 10.500l-.6-3.100 15.800-3.300.6 3.100ZM8.300 6.500l2.300 3.200M13.200 5.500l2.300 3.200"/>',
  "kl-yakin":'<circle cx="10.800" cy="10.800" r="6.300"/><path d="M15.500 15.500l4.700 4.700M10.800 8.300v5M8.300 10.800h5"/>',
  "kl-uzak":'<circle cx="10.800" cy="10.800" r="6.300"/><path d="M15.500 15.500l4.700 4.700M8.300 10.800h5"/>',
  "kl-genel":'<path d="M4 9V5.600A1.600 1.600 0 0 1 5.600 4H9M15 4h3.400A1.600 1.600 0 0 1 20 5.600V9M20 15v3.400a1.600 1.600 0 0 1-1.600 1.600H15M9 20H5.600A1.600 1.600 0 0 1 4 18.400V15"/><path d="M8.400 12.300 12 9.300l3.600 3v2.900H8.400Z"/>',
  "kl-gelistir":'<path d="M13.300 7 4.900 15.400a2.300 2.300 0 0 0 3.300 3.300L16.600 10.300"/><path d="M11.600 5.300l3.200-1.500c1.200-.6 2.600-.3 3.500.6l1.300 1.300-1.400 1.500 1.600 1.600-2.700 2.700Z"/>',
  "kl-tabela":'<rect x="3.500" y="5" width="17" height="9" rx="2.200"/><path d="M8 14v6M16 14v6M7.500 9.500h9"/>',
  "kl-dekor":'<path d="M7.400 14.600h9.200l-.9 4.600a1.500 1.500 0 0 1-1.500 1.200H9.800a1.500 1.500 0 0 1-1.500-1.200Z"/><path d="M12 14.500V8.800M12 10.900c-3.400 0-5.100-1.900-5.100-5.100 3.400 0 5.100 1.900 5.100 5.100ZM12 8.900c0-2.900 1.600-4.800 5-5 0 3.400-1.700 5.100-5 5Z"/>',
  "kl-supurge":'<path d="M14.800 3.800 11.200 11.500"/><path d="M8.300 10.300l6.100 2.800-1.600 7c-3.800.4-6.700-.9-8.600-3.900Z"/><path d="M9.300 18.800l1.200-3.400M6.200 17l1.800-2.700"/>',
  "kl-plan":'<rect x="3.800" y="3.800" width="16.400" height="16.400" rx="2.600"/><path d="M3.800 10.500H11M11 3.800v3.400M11 10.500v3M11 16.800v3.400M11 14h9.200"/>',
  "kl-tesis":'<path d="M3.600 20V10.700l4.900 3v-3l4.900 3v-3l2.800 1.700V5h3.600v15Z"/><path d="M7.400 17h1.200M11.600 17h1.200M16 17h1.200"/>',
  "kl-ar":'<path d="M9.300 3.800h5.400M10.500 3.800v5.800l-5.200 8.500a1.500 1.500 0 0 0 1.300 2.200h10.800a1.500 1.500 0 0 0 1.300-2.200l-5.200-8.500V3.800"/><path d="M7.700 15.200h8.600"/>',
  "kl-el":'<path d="M7.600 12.700V7a1.400 1.400 0 0 1 2.800 0v4-5.700a1.400 1.400 0 0 1 2.800 0V11 6.300a1.400 1.400 0 0 1 2.800 0V13 9.600a1.400 1.400 0 0 1 2.800 0v5.200c0 3.500-2.300 5.900-5.600 5.900-2.800 0-4.400-1.300-5.700-3.700l-2-3.500a1.400 1.400 0 0 1 2.100-1.800Z"/>',
  "kl-kasa":'<rect x="3.600" y="4.600" width="16.800" height="13.600" rx="2.600"/><circle cx="12" cy="11.400" r="3.200"/><path d="M12 8.200v1.300M12 13.300v1.300M15.200 11.400h-1.300M10.100 11.400H8.800M6.800 18.400v1.500M17.200 18.400v1.500"/>',
  "kl-okul":'<path d="M12 5 2.800 9.300 12 13.600l9.200-4.300Z"/><path d="M6.600 11.300v4.400c1.300 1.400 3.100 2.100 5.400 2.100s4.100-.7 5.400-2.100v-4.400M21 9.500v4.800"/>',
  "kl-denetim":'<rect x="4.800" y="4.600" width="11.800" height="15.800" rx="2.400"/><path d="M8.300 4.600V4c0-.5.4-.9.9-.9h3c.5 0 .9.400.9.900v.6M8 9.600h5M8 13h2.600"/><circle cx="15.800" cy="15" r="3.300"/><path d="M18.200 17.400l2.300 2.300"/>',
  "kl-arsa":'<path d="M3.500 7.200 9 4.600l6 2.400 5.500-2.600v12.400L15 19.400l-6-2.400-5.500 2.600Z"/><path d="M9 4.700V17M15 7v12.300"/>',
  "kl-boya":'<path d="M5.200 4.200h11.600c.6 0 1.100.5 1.100 1.100v3.200c0 .6-.5 1.100-1.100 1.100H5.200c-.6 0-1.100-.5-1.100-1.100V5.300c0-.6.500-1.100 1.100-1.100Z"/><path d="M17.900 6.700h1.200c.7 0 1.200.5 1.200 1.200v2.800c0 .7-.5 1.200-1.200 1.200h-6.700c-.6 0-1 .4-1 1v1.400"/><rect x="9.700" y="14.300" width="3.500" height="6.300" rx="1.300"/>',
  "kl-hiz":'<path d="M4.200 17.200a8.600 8.600 0 1 1 15.600 0"/><path d="M12 14.600l3.600-4.900"/><circle class="d" cx="12" cy="14.900" r="1.500"/>',
  "kl-sorumlu":'<circle cx="12" cy="7.800" r="3.500"/><path d="M4.900 20.200c.4-4 2.900-6.200 7.100-6.200s6.700 2.200 7.100 6.200"/><path d="M12 14.200l-1.300 2.100 1.300 3 1.300-3Z"/>',
  "kl-devir":'<path d="M12 3.400l2.300 4.700 5.100.7-3.700 3.600.9 5.100-4.600-2.400-4.600 2.400.9-5.100-3.700-3.600 5.100-.7Z"/><path d="M5.500 20.600h13"/>',
  "kl-gezici":'<path d="M2.800 16.600V7.200c0-.8.600-1.400 1.400-1.400h9.400c.8 0 1.400.6 1.400 1.400v9.400"/><path d="M15 9.400h3l3.200 3.500v3.700h-2M2.800 16.600h1.900M9 16.600h6"/><circle cx="6.800" cy="17" r="2"/><circle cx="17.200" cy="17" r="2"/><path d="M8.900 8.600v4.200M6.800 10.700H11"/>'
});

/* ------------------------------------------------------------------ */
/* ODA, EKİPMAN VE KAZANÇ HESAPLARI                                     */
/* ------------------------------------------------------------------ */
const ODA_IK={op1:"dis",op2:"dis",steri:"saat",xray:"galeri",lab:"kl-ar",reception:"insanlar",endo:"dis",perio:"dis",surgery:"stetoskop",implant:"dis",academy:"kl-okul",rest:"kalp"};
const ODA_RENK={op1:"tea",op2:"mavi",steri:"sari",xray:"mavi",lab:"mercan",reception:"tea",endo:"mavi",perio:"yesil",surgery:"mercan",implant:"mor",academy:"mavi",rest:"sari"};
const odaAdi=id=>(A.ROOM_DEF[id]||{}).t||id;
const odaKisa=id=>({lab:"Protez lab.",reception:"Kabul salonu"})[id]||odaAdi(id);
const odalar=()=>dene(()=>A.getLayout().filter(q=>A.ROOM_DEF[q.id]),[])||[];
const odaVar=id=>odalar().some(q=>q.id===id)&&kat()>=(A.ROOM_DEF[id]||{tier:0}).tier;
const esyaOda=id=>(A.ISO_ITEM[id]||[])[0]||null;
const odaEsya=oda=>A.CLINIC_ITEMS.filter(it=>it.id!=="starter"&&it.id!=="assistant"&&esyaOda(it.id)===oda);
/* oda adıyla karışan ekipmanların görünen adı; kimlikler ve kayıt aynı kalır */
const ESYA_AD={unit2:"Ek tedavi koltukları",waiting:"Bekleme koltukları",surgery:"Cerrahi ünit",lab:"Protez tezgâhı",academy:"Eğitim köşesi"}, esyaAd=it=>ESYA_AD[it.id]||it.t;
const adet=id=>Number((C_().owned||{})[id])||0;
/* geçici bir değişikliğin saatlik net kazanca etkisi: durum geri alınır, kayda dokunulmaz */
let NET0=null;                                      // toplu hesapta bugünkü net bir kez alınır
function netFark(yap){ const a=NET0==null?A.clinicNetPerHour():NET0, c0=C_(); let geri=null,b=a; try{ c0._onizle=1; geri=yap(); b=A.clinicNetPerHour(); }catch(e){ b=a; } finally{ try{ geri&&geri(); }catch(e){} delete c0._onizle; } return b-a; }
const alKazanci=it=>netFark(()=>{ const o=C_().owned, v=o[it.id]; o[it.id]=(v||0)+1; return ()=>{ if(v==null) delete o[it.id]; else o[it.id]=v; }; });
const seviyeKazanci=(it,lv)=>netFark(()=>{ const c=C_(); c.lv=c.lv||{}; const v=c.lv[it.id]; c.lv[it.id]=lv; return ()=>{ if(v==null) delete c.lv[it.id]; else c.lv[it.id]=v; }; });
const kurKazanci=()=>netFark(()=>{ const c=C_(), v=c.buildTier; c.buildTier=v+1; return ()=>{ c.buildTier=v; }; });
const arsaKazanci=i=>netFark(()=>{ const c=C_(), v=c.landTier; c.landTier=i; return ()=>{ c.landTier=v; }; });
/* bir ekipmanın durumu: {alinir, neden, eksikXp, eksikPuan, bedel, ...} */
function esyaDurum(it){
  const n=adet(it.id), lv=A.itemLv(it.id), S=A.S, rk=A.clinicRank().i, oda=esyaOda(it.id), tier=(A.ROOM_DEF[oda]||{tier:1}).tier;
  const D={it,n,lv,oda,dolu:n>=it.max,odaYok:!odaVar(oda),tier,puan:it.skill?puan(it.skill):0};
  if(!D.dolu){ D.bedel=it.price; D.xp=S.xp<it.xp?it.xp:0; D.uzman=it.skill&&D.puan<it.need?it.need-D.puan:0; D.acik=!D.odaYok&&!D.xp&&!D.uzman&&binaVar(); }
  if(n>0&&lv<5){ const s=lv+1; D.sev={lv:s,bedel:Math.round(it.price*A.ITEM_LV_COST[s]),rk:A.ITEM_LV_RANK[s],acik:rk>=A.ITEM_LV_RANK[s]}; if(it.id==="starter"||!it.price) D.sev=null; }
  return D;
}
const uzmanKonu=skill=>{ const s=A.CLINIC_SKILLS.find(q=>q.id===skill); return s?s.modules:[]; };
const uzmanAdi=skill=>(A.CLINIC_SKILLS.find(q=>q.id===skill)||{t:""}).t;
const puan=skill=>Number(((C_().skill)||{})[skill])||0;

/* ------------------------------------------------------------------ */
/* SAHNE BAĞI: kurulan sahnenin üstüne hareketler, etiket süzgeci, kamera */
/* ------------------------------------------------------------------ */
const sahne=()=>{ const K=A.sahne3D; return K&&!K.stage._bitti&&K.stage.isConnected&&K.stage._api||null; };
const SEC={ yeniKabuk:true,
  onOda:(id,esya,p)=>dene(()=>sahneDokun(id,esya,p)), onFacility:id=>dene(()=>tesisSayfa(id)), onExpand:()=>dene(()=>gelistir("tesis")),
  balonYaz:(b,tur)=>{ b.className="c3d-bub kl-bal "+tur; b.replaceChildren(h("i",null,ik("kl-el",22)),h("b",null,"Hekim çağırıyor")); },
  onFacilityAction:id=>dene(()=>{ titres("sec"); tesisIs(id); }),
  tesisBalon:(b,id,st)=>{ const R={coin:["sari","jeton",1,fmt(st.amount||0)],maint:["mercan","aletler",0,"Bakım"],scan:["mor","hedef",0,`${st.n} çekim`],vip:["mavi","yildiz",0,"Özel hasta"]}[st.ready]; if(!R) return; b.className="c3d-bub kl-tb r-"+R[0]; b.replaceChildren(h("i",null,R[2]?ikR(R[1],22):ik(R[1],20)),h("b",null,R[3])); b.setAttribute("aria-label",(A.FAC_BY[id]||{t:"Tesis"}).t+": "+R[3]); },
  hazir:K=>dene(()=>sahneHazir(K)), redraw:()=>dene(()=>ciz()), rozet:hastaRozeti, kameraTut:()=>kameraTut(),
  asama:k=>[KADEME[k]||"Yeni kademe",`${k}. inşaat kademesi tamam`,KURFARK>0?`Klinik geliri +${fmt(KURFARK)}/saat`:KADEME_AC[k]||""] };
let KURFARK=0;                                      // son inşaatın gelire katkısı
/* hastanın üstündeki küçük işaret: yalnız bir anlamı varsa çıkar; uzaktan bakarken yalnız acil hasta */
function hastaRozeti(w,d){ const t=w.el.textContent, m=w.mood, r=w.angry||(w.wait&&m<=.2)?"kizgin":t==="\u2615"?"cay":t==="\uD83D\uDEAB"?"kapali":w.wait&&m<=.5?"bekle":w.star||(w.type&&w.type.gold)?"vip":w.type&&w.type.rush?"acil":w.foreign?"yab":""; if(w.el.dataset.r!==r) w.el.dataset.r=r; return !!r&&!SINE&&!MOD&&(d<=70||r==="acil"); }
const sahneSecenek=()=>Object.assign({},SEC,{cases:dene(()=>A.casesState().q.length,0)});
/* bir iş için yaklaşan kamera, iş bitince oyuncunun bıraktığı yere döner (arada sahneye dokunulmadıysa) */
function kameraTut(){ const K=sahne(); if(!K) return null; const s=K.tween?K.tween.b:K.cam3d, o={tx:s.tx,tz:s.tz,dist:s.dist,yaw:s.yaw,pitch:s.pitch}, n=K.stage._dok||0; return ()=>{ const Q=sahne(); if(Q&&Q===K&&(K.stage._dok||0)===n&&!SAYFA_ODA&&!MOD&&!SINE&&!K.takipte) Q.flyTo(o,760); }; }
/* sahneyi güncel duruma getirir: imza aynıysa yalnız canlı değerler tazelenir, değiştiyse yeniden kurulur */
/* yeni sahne kurulurken eski sahnenin son karesi durur: ekran boşalmaz, yeni sahne onun üstüne belirir */
let DNK=0; function dondur(K){ let u=null; try{ u=K.foto("image/jpeg"); }catch(e){ return; } if(!u||u.length<4000) return; const e=E.harita; e.style.background=`url(${u}) center/100% 100% no-repeat`; e.classList.add("donuk"); clearTimeout(DNK); DNK=setTimeout(coz,9000); }
function coz(){ clearTimeout(DNK); if(E&&E.harita){ E.harita.style.background=""; E.harita.classList.remove("donuk"); } }
function ciz(){ if(!ekranda()) return; const K0=sahne(), w=A.renderClinicIso(sahneSecenek()); if(E.sar!==w||!w.isConnected){ if(K0&&!document.querySelector(".perde:not(.git)")) dondur(K0); E.sar=w; E.harita.replaceChildren(w); } bosluk(); tazele(); }
/* canlı bir değişiklikten sonra: sahneye işlendiyse imza yenilenir, işlenemediyse sahne kurulur */
function sahneIsle(oldu){ if(oldu) dene(()=>A.sahneImzaYenile()); else ciz(); }

/* iki muayene odası birleşti: şube başına bir kez kısa bilgi, varsa iade tutarı */
function birlesHaber(K){ if(!ekranda()||sahne()!==K||MOD) return; const B=A.S.odaIade, m=B&&B[A.brCur()==="liman"?"liman":"ana"]; if(!m||m.haber==null) return; const n=m.haber; delete m.haber; A.save(); bildir(n>0?`Muayene odaları birleşti. ${fmt(n)} jeton geri ödendi.`:"Muayene odaların tek büyük odada birleşti.",{im:n>0?"jeton":"tik",sure:5200}); }
let ILK=true, SINE=null;
function sahneHazir(K){
  setTimeout(()=>{ coz(); HAZIRDA.splice(0).forEach(f=>dene(f)); },760);
  setTimeout(()=>dene(()=>birlesHaber(K)),2600);
  jestKur(K); bosluk(); const st=K.cam3d, H0=evGorus(K);
  K.stage._gizle=etiketGizle; K.stage._kare=kare;
  /* açılış süzülüşü: yüksekten ve yandan gelip kliniği ortalar */
  if(MOD||SAYFA_ODA){ return; }
  if(A.ISO_STATE.klKam&&!ILK){ K.bak(A.ISO_STATE.klKam); A.ISO_STATE.klKam=null; return; }
  if(ILK&&!az()){ K.bak(Object.assign({},H0,{dist:Math.min(108,H0.dist*1.75),yaw:H0.yaw+.75,pitch:Math.min(1.15,H0.pitch+.22)})); setTimeout(()=>{ if(sahne()===K) K.flyTo(H0,2300); },60); } else K.bak(H0);
  ILK=false; void st;
}
/* L: [x,z,en,boy] dikdörtgenleri; hepsini üstteki ve alttaki arayüzün arasındaki boşluğa sığdıran kamera */
function cerceve(K,L,o){
  const H0=K.HOME, w=innerWidth, y=innerHeight, T=window.THREE, c={tx:H0.tx,tz:H0.tz,dist:H0.dist,yaw:H0.yaw,pitch:o.pitch||H0.pitch}; if(!L.length||!T||!K.cam) return c;
  const ust=(E&&E.ustPx||100)+14, a=E&&(MOD?E.modCubuk:E.alt).getBoundingClientRect(), alt=a&&a.height? a.top-14 : y-210, yk=o.yuk||1.3, cam=new T.PerspectiveCamera(K.cam.fov,w/y,.5,400), V=new T.Vector3(), tn=Math.tan(cam.fov*Math.PI/360), gen=w-20, bos=Math.max(140,alt-ust), cy=Math.cos(c.yaw), sy=Math.sin(c.yaw), cp=Math.cos(c.pitch), sp=Math.sin(c.pitch);
  for(let i=0;i<8;i++){ cam.position.set(c.tx+sy*cp*c.dist,sp*c.dist,c.tz+cy*cp*c.dist); cam.lookAt(c.tx,0,c.tz); cam.updateMatrixWorld(true); let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    L.forEach(([x,z,g,d])=>{ for(let k=0;k<8;k++){ V.set(x+(k&1?g:0),k&2?yk:0,z+(k&4?d:0)).project(cam); const px=(V.x+1)*w/2, py=(1-V.y)*y/2; x0=Math.min(x0,px); x1=Math.max(x1,px); y0=Math.min(y0,py); y1=Math.max(y1,py); } });
    /* önce ortala, sonra ölçekle */
    const dx=((x0+x1)/2-w/2)*2*tn*c.dist/y, dz=((y0+y1)/2-(ust+alt)/2)*2*tn*c.dist/y/sp; c.tx+=dx*cy+dz*sy; c.tz+=-dx*sy+dz*cy; c.dist=kis(c.dist*Math.max((x1-x0)/gen,(y1-y0)/bos),o.enAz||30,108); }
  return c; }
/* kliniğin genel görünümü: açık odalar; hepsi sığmıyorsa uzaktaki Ekip odası dışarıda kalır.
   Arsa var ama bina yoksa vinç ve ilk kurulacak iki oda. */
function evGorus(K){
  const H0=K.HOME, dk=q=>[q.x,q.y,q.w,q.d]; if(K.kiyi) return {tx:H0.tx,tz:H0.tz,dist:H0.dist,yaw:H0.yaw,pitch:H0.pitch};   /* Liman: iskele ve rıhtım da kadrajda (R.liman.kampus · home) */ if(arsaNo()<0) return {tx:H0.tx,tz:H0.tz,dist:kis(H0.dist*.8,16,104),yaw:H0.yaw,pitch:H0.pitch};
  if(!binaVar()) return cerceve(K,odalar().filter(q=>q.id==="op1"||q.id==="reception").map(q=>[q.x-1,q.y-1,q.w+2,q.d+2]),{enAz:40});
  const hepsi=K.rooms.filter(r=>r.ok), ana=hepsi.filter(r=>r.id!=="rest"), o={yuk:K.cati?3.4:1.3}, c=cerceve(K,hepsi.map(dk),o); return c.dist>=107&&ana.length<hepsi.length? cerceve(K,ana.map(dk),o) : c; }
function bosluk(){ if(!E) return; const hd=document.querySelector(".g-hud:not([hidden])"), k=E.kasa.getBoundingClientRect(), sg=E.sag.getBoundingClientRect(); E.ustPx=Math.max(48,hd?hd.getBoundingClientRect().bottom:64); const K=A.sahne3D; if(!K) return;
  const r=K.stage.getBoundingClientRect(), a=(MOD?E.modCubuk:E.alt).getBoundingClientRect(); K.stage._bosluk={ust:Math.max(E.ustPx,MOD?0:k.height?k.bottom:0)-r.top+4,alt:Math.max(40,r.bottom-(a.height?a.top:r.bottom)+6),sagAlt:MOD?0:sg.bottom-r.top,sag:MOD?6:66}; }
/* etiketler: uzaktan bakınca yalnız gerekli olan; aynı anda en çok bir çağrı balonu */
function etiketGizle(t){
  if(SINE) return true; if(MOD) return !t.el.classList.contains("kl-dz"); const K=A.sahne3D; if(!K) return false; const st=K.stage._api.cam3d;
  if(t.tur==="tesis") return !!SAYFA_ODA||st.dist>96;
  if(t.tur) return t.tur!==(simdiTur&&simdiTur.balon)||!!SAYFA_ODA;
  if(t.oda) return SAYFA_ODA? true : st.dist>62&&!E.etiket;
  return !!SAYFA_ODA;
}

/* ------------------------------------------------------------------ */
/* DOKUNMA HAREKETLERİ                                                  */
/* ------------------------------------------------------------------ */
/* tek parmak: zemini tutup sürükler, bırakınca ataletle kayar · iki parmak: yakınlaştırır, döndürür, eğer · çift dokunuş: yaklaşır.
   Sahnenin kendi dinleyicileri canvas üstünde; bunlar yakalama aşamasında önce çalışır. */
const SICAK={v:null};
function jestKur(K){
  const stage=K.stage; if(stage._jest) return; stage._jest=true; const cv=K.renderer.domElement, st=K.cam3d, P=new Map();
  let tut=null, iki=null, oynadi=false, basT=0, iz=[], sonTap=null, tapZ=0; const v={x:0,z:0}; stage._hiz=v;
  const S0=()=>{ if(K.kiyi&&K.plan) return {x0:-14,x1:Math.max(K.W+6,K.plan.X1),z0:-24,z1:K.D+5}; const m=K.CAMPUS?4:6; return {x0:-m,x1:K.W+m,z0:K.CAMPUS?-14:-m,z1:K.D+m+1}; };   /* Liman'da iskele, gemi ve tesis bölgesi de ortaya getirilebilir */
  const yer=(x,y)=>{ const p=K.zeminde(x,y); if(!p) return null; const d=Math.hypot(p.x-st.tx,p.z-st.tz); return d<st.dist*2.2? p : null; };
  const yumusak=()=>{ const s=S0(), g=x=>x*.35; if(st.tx<s.x0) st.tx=s.x0-g(s.x0-st.tx); if(st.tx>s.x1) st.tx=s.x1+g(st.tx-s.x1); if(st.tz<s.z0) st.tz=s.z0-g(s.z0-st.tz); if(st.tz>s.z1) st.tz=s.z1+g(st.tz-s.z1); };
  const cek=(x,y,p0)=>{ K.upd(); const p=yer(x,y); if(p&&p0){ st.tx+=p0.x-p.x; st.tz+=p0.z-p.z; } K.upd(); };
  const orta=()=>{ const [a,b]=[...P.values()]; return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(12,Math.hypot(a.x-b.x,a.y-b.y)),a:Math.atan2(b.y-a.y,b.x-a.x)}; };
  const durdur=()=>{ v.x=v.z=0; if(K.tween) K.dur(); };
  const bas=e=>{ if(e.target!==cv||e.button===1) return; e.stopImmediatePropagation(); try{ cv.setPointerCapture(e.pointerId); }catch(x){}
    stage._dok=(stage._dok||0)+1; const kayiyordu=Math.abs(v.x)+Math.abs(v.z)>1.2||!!K.tween; durdur(); SICAK.v=null; P.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(P.size===1){ basT=performance.now(); oynadi=kayiyordu&&!sonTap; iz=[]; tut={x:e.clientX,y:e.clientY,p:yer(e.clientX,e.clientY),tx:st.tx,tz:st.tz,sag:e.button===2||e.ctrlKey||e.shiftKey,yaw:st.yaw,pit:st.pitch};
      if(MOD&&MOD.bas&&!tut.sag&&MOD.bas(e.clientX,e.clientY,K)) tut.mod=true; }
    if(P.size===2){ if(tut&&tut.mod&&MOD.birak) MOD.birak(true); tut=null; oynadi=true; const o=orta(); iki={x:o.x,y:o.y,d:o.d,a:o.a,dist:st.dist,yaw:st.yaw,pit:st.pitch,p:yer(o.x,o.y),kip:null}; if(K.takipte) K.stopFollow(); } };
  const oyna=e=>{ if(!P.has(e.pointerId)) return; e.stopImmediatePropagation(); P.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(P.size>=2&&iki){ const o=orta(), dy=o.y-iki.y; let da=Math.atan2(Math.sin(o.a-iki.a),Math.cos(o.a-iki.a));
      if(!iki.kip){ if(Math.abs(dy)>20&&Math.abs(o.d-iki.d)<16&&Math.abs(da)<.12) iki.kip="eg"; else if(Math.abs(o.d-iki.d)>9||Math.abs(da)>.07||Math.abs(o.x-iki.x)>14) iki.kip="tut"; else return; }
      if(iki.kip==="eg"){ st.pitch=kis(iki.pit+dy*.0045,.42,1.32); K.upd(); return; }
      st.dist=kis(iki.dist*iki.d/o.d,5.5,112); st.yaw=iki.yaw+(Math.abs(da)<.09?0:da-Math.sign(da)*.09); cek(o.x,o.y,iki.p); yumusak(); K.upd(); return; }
    if(!tut) return; const dx=e.clientX-tut.x, dy=e.clientY-tut.y;
    if(tut.mod){ if(MOD&&MOD.oyna) MOD.oyna(e.clientX,e.clientY,K); if(Math.abs(dx)+Math.abs(dy)>7) oynadi=true; return; }
    if(!oynadi){ if(Math.hypot(dx,dy)<(e.pointerType==="mouse"?5:9)) return; oynadi=true; if(K.takipte) K.stopFollow(); if(SINE) sinemaDur(); tut.x=e.clientX; tut.y=e.clientY; tut.p=yer(e.clientX,e.clientY); tut.yaw=st.yaw; tut.pit=st.pitch; return; }
    if(tut.sag){ st.yaw=tut.yaw-dx*.006; st.pitch=kis(tut.pit+dy*.0045,.42,1.32); K.upd(); return; }
    if(tut.p) cek(e.clientX,e.clientY,tut.p); else { const k=st.dist*.0021, c=Math.cos(st.yaw), s=Math.sin(st.yaw); st.tx-=(e.movementX*c+e.movementY*s*1.25)*k; st.tz-=(-e.movementX*s+e.movementY*c*1.25)*k; }
    yumusak(); K.upd(); const n=performance.now(); iz.push([n,st.tx,st.tz]); while(iz.length>2&&n-iz[0][0]>90) iz.shift(); };
  const birak=(e,iptal)=>{ if(!P.has(e.pointerId)) return; e.stopImmediatePropagation(); P.delete(e.pointerId);
    if(iki&&P.size<2){ iki=null; if(P.size===1){ const q=[...P.values()][0]; tut={x:q.x,y:q.y,p:yer(q.x,q.y),yaw:st.yaw,pit:st.pitch}; iz=[]; oynadi=true; } }
    if(P.size) return; const t=tut; tut=null; if(!t) return;
    if(t.mod){ if(MOD&&MOD.birak) MOD.birak(iptal,oynadi); if(oynadi||iptal) return; if(MOD&&MOD.dokun) MOD.dokun(e.clientX,e.clientY,K); return; }
    if(oynadi||iptal){ const n=performance.now(); if(iz.length>1&&n-iz[iz.length-1][0]<60&&!az()){ const a=iz[0], b=iz[iz.length-1], dt=Math.max(.016,(b[0]-a[0])/1000); v.x=(b[1]-a[1])/dt; v.z=(b[2]-a[2])/dt; const m=Math.hypot(v.x,v.z), en=st.dist*2.6; if(m>en){ v.x*=en/m; v.z*=en/m; } } return; }
    if(performance.now()-basT>700) return;
    /* çift dokunuş yaklaşma ile karışmasın: tek dokunuş kısa bir bekleyişten sonra işlenir, dalga hemen görünür */
    const x=e.clientX,y=e.clientY; if(MOD&&MOD.dokun){ MOD.dokun(x,y,K); return; }
    if(sonTap&&performance.now()-sonTap.t<300&&Math.hypot(x-sonTap.x,y-sonTap.y)<34){ clearTimeout(tapZ); sonTap=null; const p=yer(x,y); titres("hafif"); if(p) K.flyTo({tx:st.tx+(p.x-st.tx)*.8,tz:st.tz+(p.z-st.tz)*.8,dist:st.dist<13?Math.min(K.HOME.dist,46):Math.max(9.5,st.dist*.48)},440); return; }
    sonTap={x,y,t:performance.now()}; dalga(x,y); clearTimeout(tapZ); tapZ=setTimeout(()=>{ sonTap=null; if(sahne()===K) K.dokun(x,y); },225); };
  stage.addEventListener("pointerdown",bas,true); stage.addEventListener("pointermove",oyna,true); stage.addEventListener("pointerup",e=>birak(e),true); stage.addEventListener("pointercancel",e=>birak(e,true),true);
  stage.addEventListener("contextmenu",e=>e.preventDefault());
  stage.addEventListener("wheel",e=>{ if(e.target!==cv) return; e.preventDefault(); e.stopImmediatePropagation(); durdur(); if(K.takipte) K.stopFollow(); const p=yer(e.clientX,e.clientY); st.dist=kis(st.dist*(e.deltaY>0?1.12:1/1.12),5.5,112); cek(e.clientX,e.clientY,p); yumusak(); K.upd(); },{capture:true,passive:false});
  /* atalet ve sınırdan geri dönüş: kare işleyicisi çağırır */
  stage._atalet=dt=>{ if(P.size) return; const s=S0(); let ok=false; if(v.x||v.z){ st.tx+=v.x*dt; st.tz+=v.z*dt; const q=Math.exp(-dt*4.4); v.x*=q; v.z*=q; if(Math.hypot(v.x,v.z)<st.dist*.012) v.x=v.z=0; ok=true; }
    if(!K.tween&&!K.takipte){ const cx=kis(st.tx,s.x0,s.x1), cz=kis(st.tz,s.z0,s.z1); if(Math.abs(cx-st.tx)+Math.abs(cz-st.tz)>.01){ const q=1-Math.exp(-dt*9); st.tx+=(cx-st.tx)*q; st.tz+=(cz-st.tz)*q; v.x*=.6; v.z*=.6; ok=true; } } if(ok) K.upd(); };
}
function dalga(x,y){ if(az()||!ekranda()) return; const d=h("i",{class:"kl-dalga",style:{left:x+"px",top:y+"px"}}); E.kok.append(d); setTimeout(()=>d.remove(),460); }
/* sahnenin her karesinde: atalet, sinema, uçan yazıların takibi */
function kare(dt,now){ const K=A.sahne3D; if(!K||!K.stage._api) return; dt=Math.min(dt,.05); if(K.stage._atalet) K.stage._atalet(dt); if(SINE) sinemaKare(K.stage._api,dt,now); if(MOD&&MOD.kare) MOD.kare(K.stage._api,dt,now); }

/* ------------------------------------------------------------------ */
/* SAHNEDEKİ KUTLAMA VE UÇAN YAZI                                       */
/* ------------------------------------------------------------------ */
/* p: {x,y,z}; metin: "+12/saat" gibi. Parçacık + yükselen yazı + ses */
const HAZIRDA=[];                                   // sahne kurulurken gelen kutlamalar burada bekler
function parilti(p,metin,tur){ titres("odul"); if(p&&p.oda&&p.x==null){ if(!sahne()&&A.sahne3D&&!A.sahne3D.stage._bitti){ HAZIRDA.push(()=>parilti(p,metin,tur)); return; } p=odaOrta(p.oda); } const K=sahne(); if(!K||!p){ if(metin) bildir(metin,{im:"yildiz"}); return; }
  if(tur==="esya"){ K.kutla("toz",p.x,p.y-.2,p.z,.55); K.kutla("yildiz",p.x,p.y+.1,p.z,1.5); } else K.kutla(tur||"yeni",p.x,p.y,p.z,1.2); if(metin) ucanYazi(K,p,metin); }
function ucanYazi(K,p,metin){ const q=K.proj(p.x,p.y+.5,p.z); if(!(q[2]<1)) return; const e=h("div",{class:"kl-ucan",role:"status"},metin); const w=K.stage.clientWidth, y=K.stage.clientHeight; e.style.left=kis(q[0],70,w-70)+"px"; e.style.top=kis(q[1],150,y-90)+"px"; K.overlay.append(e); setTimeout(()=>e.remove(),1900); }
/* sayının değişimini göstererek yazar */
function sayac(el,b,bicim){ const a=Number(el.dataset.v); el.dataset.v=b; if(!isFinite(a)||a===b||az()){ el.textContent=(bicim||fmt)(b); return; } say(el,a,b,620,bicim||fmt); }
const hudJeton=()=>dene(()=>A.liveCoins());

/* ------------------------------------------------------------------ */
/* EKRAN KABUĞU                                                         */
/* ------------------------------------------------------------------ */
let MOD=null, SAYFA_ODA=null, simdiTur=null;       // MOD: dekor/düzen modu · SAYFA_ODA: açık oda sayfası · simdiTur: ilgilenilecek iş
const yuvarlak=(ikon,ad,tikla,sinif)=>yd(ikon,ad,e=>{ titres("sec"); tikla(e); },{b:24,sinif:"kl-yd "+(sinif||"")});
function ac(){
  dene(()=>kapatSayfalar());                        // klinik sayfaları başka ekranın üstünde kalmaz
  dene(()=>A.resetDaily()); dene(()=>{ A.idPerks(); A.idApplyDisc&&A.idApplyDisc(); });
  A.sekme="clinic"; A.ISO_STATE.editOn=A.ISO_STATE.layOn=false; A.ISO_STATE.sel=null; A.ISO_STATE.hand=null; MOD=null; SAYFA_ODA=null; SINE=null; HAZIRDA.length=0;
  const X={}; X.harita=h("div",{class:"m-map kl-harita"});
  /* kasa hapı: 3B jeton, biriken miktar, dolum halkası */
  X.kHalka=halka({boy:48,kalin:5,oran:0,renk:"var(--t-sari)",zemin:"#F4E7C4",ic:res("jeton",32,"jeton")}); X.kSayi=h("b",null,"0"); X.kAlt=h("small",null,"Kasa");
  X.kasa=h("button",{type:"button",class:"kl-kasa",onclick:()=>kasaTopla()}, X.kHalka, h("span",{class:"kl-kasa-y"},X.kSayi,X.kAlt));
  /* şimdi ilgilen: aynı anda tek iş */
  X.simdi=h("button",{type:"button",class:"kl-simdi",hidden:true,onclick:()=>{ if(simdiTur&&simdiTur.git){ titres("orta"); simdiTur.git(); } }}); X.sube=h("div",{class:"kl-sube"});
  X.ust=h("div",{class:"kl-ust"}, X.kasa, X.simdi, X.sube);
  /* sağdaki üç düğme */
  X.bCati=yuvarlak("kl-cati","Çatıları aç",()=>catiDegis()); X.bKam=yuvarlak("kl-kamera","Kamera",()=>yelpaze()); X.bAyar=yuvarlak("liste","Klinik defteri",()=>defter());
  X.yelpaze=h("div",{class:"kl-yelpaze",hidden:true,role:"group","aria-label":"Kamera"}); X.sag=h("div",{class:"kl-sag"}, X.bCati, X.bKam, X.bAyar, X.yelpaze);
  /* alt: sıradaki adım ve dörtlü menü */
  X.adim=h("div",{class:"kl-adim",hidden:true}); X.dock={};
  const dg=(k,ad,im,yed,tikla)=>{ const n=h("i",{class:"nokta",hidden:true}), b=h("button",{type:"button",class:"kl-dg",onclick:()=>{ titres("sec"); tikla(); }}, h("span",{class:"kl-dg-im"},res(im,38,yed)), h("b",null,ad), n); b.nokta=v=>{ n.hidden=!v; n.classList.toggle("bos",v===true); n.textContent=v===true?"":String(v||""); }; X.dock[k]=b; return b; };
  X.dockEl=h("nav",{class:"kl-dock","aria-label":"Klinik"}, h("div",{class:"kl-dk"}, dg("hasta","Hastalar","kl:hasta","kalp",()=>hastalar()), dg("ekip","Ekip","kl:ekip","tac",()=>ekip())), h("div",{class:"kl-dk"}, dg("gel","Geliştir","kl:gelistir","yildiz",()=>gelistir()), dg("dekor","Dekor","kl:dekor","hediye",()=>dekorAc())));
  X.alt=h("div",{class:"kl-alt"}, X.adim, X.dockEl);
  X.film=h("div",{class:"kl-film",hidden:true}); X.modCubuk=h("div",{class:"kl-mod",hidden:true});
  X.kok=h("div",{class:"wrap kl"}, X.harita, X.ust, X.sag, X.alt, X.modCubuk, X.film); E=X;
  X.sar=A.renderClinicIso(sahneSecenek()); X.harita.append(X.sar);
  A.screen(X.kok); bosluk(); const K=sahne(); if(K){ jestKur(K); K.stage._gizle=etiketGizle; K.stage._kare=kare; K.kay(0); K.etiketSec(); if(!az()){ const H0=evGorus(K); K.bak(Object.assign({},H0,{dist:H0.dist*1.22,yaw:H0.yaw+.22})); K.flyTo(H0,1100); } }
  /* olay döngüsü ve oda sorumluları ekranın temizleyicisine bağlanır: screen() SONRASI */
  dene(()=>A.evLoop(()=>canliTazele())); dene(()=>A.evTick(null)); dene(()=>A.autoStart(()=>canliTazele()));
  A.every(1000,tik); A.every(20000,()=>dene(()=>gorselDenetle())); const boy=()=>{ bosluk(); }; addEventListener("resize",boy);
  A.temizle(()=>{ removeEventListener("resize",boy); dene(()=>kapatSayfalar()); yelpazeKapat(); ["kl-k-oda","kl-k-mod","kl-k-film"].forEach(q=>kokSinif(q,false)); if(E===X){ const s=sahne(); if(s){ s.kay(0); if(!SINE&&!MOD) A.ISO_STATE.klKam=null; } sinemaDur(true); if(MOD) dene(()=>MOD.bit(true)); MOD=null; } });
  cizCati(); subeCiz(); tazele(); dene(()=>karsila());
}
/* gece/gündüz, mevsim gibi yavaş değişenler: imza bozulduysa ve oyuncu boştaysa sahne yenilenir */
function gorselDenetle(){ if(!ekranda()||MOD||SAYFA_ODA||SINE||document.querySelector(".modal")||document.hidden) return; if(A.sahne3D&&!A.sahneGuncel()){ const K=sahne(); if(K){ A.ISO_STATE.klKam=Object.assign({},{tx:K.cam3d.tx,tz:K.cam3d.tz,dist:K.cam3d.dist,yaw:K.cam3d.yaw,pitch:K.cam3d.pitch}); } ciz(); } }
const canliTazele=()=>{ if(!ekranda()) return; dene(()=>A.sahneImzaYenile()); tazele(); };

/* ---- saniyede bir ---- */
function tik(){ if(!ekranda()) return; kasaCiz(); simdiCiz(); bosluk(); if(++E.sn%5===0||!E.sn){ E.sn=E.sn||1; dockCiz(); } }
function tazele(){ if(!ekranda()) return; E.sn=E.sn||0; hudJeton(); kasaCiz(); simdiCiz(); adimCiz(); dockCiz(); bosluk(); }

/* ------------------------------------------------------------------ */
/* KASA                                                                 */
/* ------------------------------------------------------------------ */
function kasaHesap(){ const L=[]; let tesis=0; const hak=A.clinicDailyLeft(); if(!binaVar()) return {kasa:0,tesis:0,L,hak,top:0,oran:0};
  const kasa=A.clinicPending(); if(A.S.facExp) A.FAC.forEach(F=>{ if(!A.facLv(F.id)) return; const a=dene(()=>A.facProdAmount(F.id),0)||0; if(a>=5){ L.push([F,a]); tesis+=a; } });
  return {kasa,tesis,L,hak,top:Math.min(Math.max(0,hak),kasa+tesis),oran:kis(A.clinicElapsed()/Math.max(.1,A.idCapH()),0,1)}; }
function kasaCiz(){ const k=E.kasa; k.hidden=!binaVar()||!!MOD; if(k.hidden) return; const H=kasaHesap(), dolu=H.oran>=.995&&H.kasa>0, bitti=H.hak<=0;
  if(E.kSon!==H.top){ E.kSon=H.top; sayac(E.kSayi,H.top); } E.kHalka.oran(bitti?1:H.oran); const kalan=(1-H.oran)*A.idCapH(), tk=dene(()=>A.idBoostLeft(),0), t=bitti?"Bugünlük doldu":tk>0?`2 kat · ${Math.max(1,Math.ceil(tk/60000))} dk`:dolu?"Kasa dolu":H.top>0?(kalan>=1?`${Math.ceil(kalan)} saatte dolar`:`${Math.max(1,Math.ceil(kalan*60))} dk’da dolar`):`+${fmt(A.clinicNetPerHour())}/saat`;
  if(E.kAlt.textContent!==t) E.kAlt.textContent=t; k.classList.toggle("dolu",dolu&&!bitti); k.classList.toggle("bos",!(H.top>0)); k.setAttribute("aria-label",H.top>0?`Klinik kasası: ${fmt(H.top)} jeton, topla`:`Klinik kasası, ${t}`); }
/* tek tesisin birikimi: eski kuralla aynı (günlük tahsilat sınırı içinde) */
function tesisAl(id){ const F=A.FAC_BY[id], f=A.facS(id); if(!F||!f) return 0; const a=A.facProdAmount(id), n=Math.min(a,A.clinicDailyLeft()); if(a<5||n<=0) return 0;
  A.S.coins+=n; A.resetDaily(); A.S.daily.clinicClaimed=(A.S.daily.clinicClaimed||0)+n; if(F.kind==="scan") f.plast=Date.now(); else f.last=Date.now(); return n; }
function kasaTopla(){
  const H=kasaHesap(); if(!binaVar()) return;
  if(H.hak<=0){ titres("yanlis"); kasaSayfa(); return; } if(!(H.top>0)){ kasaSayfa(); return; }
  const m=A.studyMult(), kal=20-A.studyToday(), tam=Math.min(H.hak,Math.floor(H.kasa/Math.max(.1,m))+H.tesis);
  if(m<1&&kal>0&&tam-H.top>=80&&U.oku("tepsi.kasaGun","")!==gun()){ U.yaz("tepsi.kasaGun",gun());
    kutu({im:res("jeton",92,"jeton"),kapanir:true,baslik:"Kasayı şimdi mi alalım?",metin:`Bugün ${kal} soru daha çözersen klinik tam verime çıkar ve kasada yaklaşık ${fmt(tam)} jeton olur.`,dugmeler:[{t:`${kal} soru çöz`,renk:"sari",tikla:()=>A.start("quiz",{mods:null})},{t:`Şimdi ${fmt(H.top)} al`,renk:"beyaz",tikla:()=>kasaAl()}]}); return; }
  kasaAl();
}
function kasaAl(){
  const H=kasaHesap(); if(!(H.top>0)) return 0; const fx=A.fxText; let n=0;
  try{ A.fxText=()=>{}; if(H.kasa>0) n+=A.collectClinicIncome()||0; H.L.forEach(([F])=>{ n+=tesisAl(F.id); }); } finally{ A.fxText=fx; }
  if(!n) return 0; kaydet(); ses("coin"); titres("odul"); E.kasa.classList.remove("al"); void E.kasa.offsetWidth; E.kasa.classList.add("al");
  const p=merkez(E.kHalka), K=sahne(); if(K&&!SAYFA_ODA){ K.kutla("kasa",K.recP[0],K.recP[1]-.6,K.recP[2],1.5); const q=K.proj(K.recP[0],K.recP[1],K.recP[2]); if(q[2]<1&&U.jetonUc&&q[0]>0&&q[0]<innerWidth) U.jetonUc(q[0],kis(q[1],120,innerHeight-180),7); H.L.forEach(([F])=>{ const f=tesisYeri(K,F.id); if(f) K.kutla("para",f.x,1.6,f.z,1.1); }); }
  if(U.jetonUc) U.jetonUc(p[0],p[1],8); setTimeout(()=>{ if(ekranda()){ hudJeton(); tazele(); } },az()?0:640); E.kSon=null; kasaCiz(); return n;
}
function tesisYeri(K,id){ const y=K&&K.tesisYer? dene(()=>K.tesisYer(id),null) : null; if(y) return {x:y[0],z:y[1]}; const f=dene(()=>A.facRectsOf().find(q=>q.fid===id),null); return f? {x:f.x+f.w/2,z:f.y+f.d/2} : null; }
/* kasa ayrıntısı: bugün ne girdi, kasa nasıl büyür */
function kasaSayfa(){
  const H=kasaHesap(), t=A.S.daily.cashbook||{}, net=A.clinicNetPerHour(), m=A.studyMult(), kal=Math.max(0,20-A.studyToday());
  const sat=(ikon,renk,ad,v)=>h("div",{class:"satir"},h("span",{class:"ikon-kare r-"+renk,style:{width:"42px",height:"42px"}},ik(ikon,22)),h("div",{class:"orta"},h("b",{class:"kl-sb"},ad)),h("b",{class:"kl-sayi"},v));
  const s=klSayfa({baslik:"Klinik kasası",im:"jeton",renk:"sari",ic:()=>[
    h("div",{class:"kl-ozet"}, halka({boy:104,kalin:10,oran:H.oran,renk:"var(--t-sari)",zemin:"#F4E7C4",ic:res("jeton",62,"jeton")}), h("div",null, h("b",{class:"kl-dev"},fmt(H.top)), h("p",{class:"soluk"},H.hak<=0?"Bugünkü tahsilat sınırına ulaştın. Oyunlardan jeton kazandıkça sınır büyür.":`Kasa en çok ${A.idCapH()} saatlik geliri tutar. Saatte ${fmt(net)} jeton birikiyor.`))),
    h("div",{class:"kart kl-liste"}, sat("insanlar","tea","Bugün hastalardan",fmt(t.patient||0)), sat("kl-kasa","sari","Bugün kasadan",fmt((t.manual||0)+(t.auto||0))), sat("hedef","mor","Bugün alabileceğin",fmt(Math.max(0,H.hak)))),
    m<1&&kal>0? h("div",{class:"kart renkli r-mavi satir"}, h("span",{class:"orta"},h("b",{class:"kl-sb"},`${kal} soru daha çöz`),h("span",{class:"soluk"},`Klinik şu an %${Math.round(m*100)} verimle çalışıyor. 20 soruda tam verime çıkar.`)) ) : null, U.takviye?U.takviye(()=>s.kapat()):null ].filter(Boolean),
    son:()=>H.top>0&&H.hak>0? tb({t:`${fmt(H.top)} jetonu al`,renk:"sari",boy:"b",gen:true,tikla:()=>{ s.kapat(); kasaAl(); }}) : tb({t:"Soru çöz",ik:"oyna",renk:"sari",boy:"b",gen:true,tikla:()=>{ s.kapat(); A.start("quiz",{mods:null}); }}) });
}

/* ------------------------------------------------------------------ */
/* ŞİMDİ İLGİLEN: hekim çağrısı > acil hasta > olay                     */
/* ------------------------------------------------------------------ */
const OLAY={ grip:{ik:"insanlar",renk:"mavi",t:"Grip salgını",d:"Klinik kalabalık, ödemeler %20 daha yüksek. Bulaşmayı önlemek için soruları çöz."},
  unlu:{ik:"yildiz",renk:"sari",t:"Ünlü bir hasta geldi",d:"Tedavisi büyük ödeme ve itibar getirir. Ekibini hazırlamak için soruları çöz."},
  okul:{ik:"kl-okul",renk:"yesil",t:"Okul tarama günü",d:"Yakındaki okuldan çocuklar geldi. Taramayı yönetmek için soruları çöz."} };
function simdiBul(){
  if(!binaVar()||MOD) return null; const K=sahne(), L=(K&&K.c3dLive)||{}, q=dene(()=>A.casesState().q,[])||[];
  if(L.assist) return {k:"assist",balon:"assist",renk:"tea",ik:"kl-el",t:"Hekim yardım istiyor",yer:[L.assist.x,2.05,L.assist.z],git:()=>{ if(K.stage._cagri) K.stage._cagri(); }};
  const ac=q.find(c=>c.urgent); if(ac) return {k:"acil"+ac.id,renk:"mercan",ik:"kalp",t:"Acil hasta: "+ac.name,git:()=>vakaAc(ac)};
  const ev=dene(()=>A.evCur(),null); if(ev&&!ev.bannerDismissed&&!(ev.solved)){ const O=OLAY[ev.cur]||{ik:"bilgi",renk:"mavi",t:temiz((A.EVENTS[ev.cur]||{}).t)}; return {k:"olay"+ev.cur,renk:O.renk,ik:O.ik,t:O.t,git:()=>olayAc()}; }
  const kir=A.clinicDirt(); if(kir>=60) return {k:"kir",renk:"sari",ik:"kl-supurge",t:"Klinik kirlendi",git:()=>temizlik()};
  if(A.S.facExp){ const f=A.FAC.map(F=>[F,dene(()=>A.facState(F.id),{})||{}]), o=f.find(q=>q[1].ready==="vip")||f.find(q=>q[1].ready==="scan")||f.find(q=>q[1].ready==="maint"); if(o){ const [F,st]=o, y=tesisYeri(K||{},F.id); return {k:"tes"+F.id+st.ready,balon:y?"tesis":null,renk:st.ready==="vip"?"mavi":st.ready==="scan"?"mor":"mercan",ik:st.ready==="vip"?"yildiz":st.ready==="scan"?"hedef":"aletler",t:st.ready==="vip"?"Özel hasta kapıda":st.ready==="scan"?`${st.n} kişi çekim bekliyor`:"Tesis bakım istiyor",yer:y?[y.x,2.7,y.z]:null,git:()=>tesisIs(F.id)}; } }
  return null;
}
function simdiCiz(){ const s=simdiTur=simdiBul(), b=E.simdi; const K=sahne(); if(K) K.stage._gizle=etiketGizle;
  /* sahnedeki balon görünüyorsa şerit çıkmaz: aynı iş iki yerde durmaz */
  let gorunur=false; if(s&&s.balon&&K&&!SAYFA_ODA){ const p=K.proj(s.yer[0],s.yer[1],s.yer[2]), B=K.stage._bosluk; gorunur=(s.balon!=="tesis"||K.cam3d.dist<=96)&&p[2]<1&&p[0]>30&&p[0]<innerWidth-30&&p[1]>B.ust&&p[1]<K.stage.clientHeight-B.alt; }
  const g=s&&!gorunur&&!SINE&&!SAYFA_ODA; if(!g){ if(!b.hidden){ b.hidden=true; E.simdiK=null; } return; }
  if(E.simdiK!==s.k){ E.simdiK=s.k; b.className="kl-simdi r-"+s.renk; b.replaceChildren(h("span",{class:"kl-simdi-ik"},ik(s.ik,22)),h("b",null,s.t),ik("ileri",18)); b.setAttribute("aria-label",s.t); } b.hidden=false; }
function olayAc(){ const ev=A.evCur(); if(!ev) return; const D=A.EVENTS[ev.cur]; if(!D) return; const O=OLAY[ev.cur]||{ik:"bilgi",renk:"mavi",t:temiz(D.t)}, jt=dene(()=>A.olayJetonu(),0), dk=Math.max(1,Math.round((ev.until-Date.now())/60000));
  const gor=()=>{ const c=A.evState(); if(c.cur===ev.cur&&c.until===ev.until){ c.bannerDismissed=true; A.save(); } tazele(); };
  const dg=D.quiz&&!ev.solved? [{t:O.dg||"Soruları çöz",renk:"sari",tikla:()=>A.evQuiz(()=>canliTazele())},{t:"Şimdi değil",renk:"beyaz",tikla:gor}] : [{t:"Tamam",renk:"sari",tikla:gor}];
  kutu({im:h("div",{style:{display:"grid",placeItems:"center",marginBottom:"8px"}},h("span",{class:"ikon-kare r-"+O.renk,style:{width:"76px",height:"76px",borderRadius:"26px"}},ik(O.ik,42))),kapanir:true,baslik:O.t,metin:(O.d||temiz(D.d))+(D.quiz&&!ev.solved?` ${D.quiz.n} sorudan ${D.quiz.need} doğru yeter${jt?`, ödülü ${fmt(jt)} jeton`:""}.`:"")+` ${dk} dakika kaldı.`,dugmeler:dg}); }

/* ------------------------------------------------------------------ */
/* DÖRTLÜ MENÜ VE ŞUBE                                                  */
/* ------------------------------------------------------------------ */
function dockCiz(){ if(!ekranda()) return; const q=dene(()=>A.casesState().q.length,0); E.dock.hasta.nokta(binaVar()&&q||false); const al=dene(()=>adaylar().filter(a=>a.acik&&a.bedel<=A.S.coins).length,0); E.dock.gel.nokta(al?true:false);
  const k=binaVar(); E.dock.hasta.classList.toggle("kapali",!k); E.dock.ekip.classList.toggle("kapali",!k); E.dock.dekor.classList.toggle("kapali",arsaNo()<0); }
function subeCiz(){ const iki=dene(()=>A.brOpened("liman"),false); if(!iki){ E.sube.replaceChildren(); return; } const C=A.brCity(); E.sube.replaceChildren(h("button",{type:"button",class:"kl-sube-b","aria-label":"Şube değiştir",onclick:()=>{ titres("sec"); A.brSheet(); }}, ik("harita",18), h("b",null,C.id==="ana"?"Ana şehir":C.t), ik("asagi",16))); }
/* ilk gelişte tek cümlelik karşılama */
function karsila(){ if(A.S.ui2&&A.S.ui2.klGor) return; A.S.ui2=A.S.ui2||{}; A.S.ui2.klGor=Date.now(); A.save(); }

/* ------------------------------------------------------------------ */
/* YATIRIMLAR: alınabilecek her şey tek listede                         */
/* ------------------------------------------------------------------ */
const KADEME=["","İlk muayene odan","Zemin ve temel","Duvarlar ve çatı","Sterilizasyon odası","Röntgen odası","Endodonti ve periodontoloji","Cerrahi ve implant","Protez laboratuvarı","Büyük açılış","İleri klinik ve ek kat","Ağız ve diş sağlığı merkezi"];
const KADEME_KISA=["","İlk odan","Sağlam bina","Ekip odası","Sterilizasyon","Röntgen","İki yeni oda","İki yeni oda","Laboratuvar","Daha çok itibar","Ek kat","En üst seviye"];
const KADEME_AC=["","Hastaların gelmeye başlar","Bina sağlamlaşır, gelir artar","Ekip odası, tesis arazisi ve iç dekor açılır","Alet döngüsü hızlanır","Görüntüleme cihazları açılır","Kanal ve diş eti tedavileri açılır","Çekim ve implant tedavileri açılır","Protez cihazları açılır","İtibarın ve gelirin yükselir","Bina büyür, gelir artar","En üst seviye: tam donanımlı merkez"];
const ARSA_AD=()=>dene(()=>A.brCur()==="liman",false)? ["Sahil koyu parseli","Marina kordonu parseli","Palmiyeli sahil bulvarı","Denizcilik kampüsü yanı","Kruvaziyer limanı bölgesi","Mavi Liman prestij burnu"] : A.CLINIC_LANDS.map(l=>l.t);
const para=()=>A.S.coins+(binaVar()?A.clinicPending():0);
/* eski işlevlerin emojili bildirimlerini susturur: geri bildirimi yeni ekran verir */
function sessizce(is){ const t=A.toast, f=A.fxText, c=A.confetti; let son=null; A.toast=m=>{ son=m; }; A.fxText=()=>{}; A.confetti=()=>{}; try{ const r=is(); return {r,son:temiz(son)}; } finally{ A.toast=t; A.fxText=f; A.confetti=c; } }
const YAN_HIZ={steri:"Bütün tedaviler biraz hızlanır",lab:"Protez ve implant işleri hızlanır"};
let ADAY=null, ADAYT=0, ADAYI="";
/* listeyi değiştirebilecek her şey; jeton burada yok, yeterlilik çizerken bakılır */
const adayImza=()=>{ const c=C_(), S=A.S; return JSON.stringify([c.landTier,c.buildTier,c.owned,c.lv,c.up,c.mgr,c.res,c.rp,c.recUp,c.skill,(c.staff||[]).map(p=>[p.role,p.lv,p.dept]),S.facExp,S.fac&&Object.keys(S.fac).map(q=>[q,S.fac[q].lv]),S.xp,A.studyToday(),(S.prestige||{}).stars,c.theme&&c.theme.cur]); };
function adaylar(){
  const im=adayImza(); if(ADAY&&ADAYI===im&&performance.now()-ADAYT<90000) return ADAY; ADAYI=im; const L=[], c=C_(), S=A.S, k=kat(), a=arsaNo(), rk=A.clinicRank().i; NET0=A.clinicNetPerHour(); try{
  if(a>=0&&k<A.CLINIC_BUILDS.length){ const nb=A.CLINIC_BUILDS[k]; L.push({k:"insaat",tur:"insaat",t:KADEME[k+1]||nb.t,alt:KADEME_AC[k+1]||"",im:"klinik:"+(k+1),bedel:nb.price,xp:S.xp<nb.xp?nb.xp:0,kazanc:k?kurKazanci():5,yap:()=>insaatYap()}); }
  if(a+1<A.CLINIC_LANDS.length){ const n=A.CLINIC_LANDS[a+1], b=n.price-(a>=0?A.CLINIC_LANDS[a].price:0); L.push({k:"arsa",tur:"arsa",t:ARSA_AD()[a+1],alt:a<0?"Kliniğini burada kuracaksın":"Daha geniş alan, daha yüksek gelir",im:"klinik:0",bedel:b,xp:S.xp<n.xp?n.xp:0,kazanc:a>=0&&k?arsaKazanci(a+1):0,yap:()=>arsaAl(a+1)}); }
  if(binaVar()){
    A.CLINIC_ITEMS.forEach(it=>{ if(!it.price) return; const D=esyaDurum(it);
      if(!D.dolu) L.push({k:"al:"+it.id,tur:"esya",it,D,oda:D.oda,t:esyaAd(it),sevAd:D.n?"+1 adet":"Yeni",alt:odaKisa(D.oda),im:"esya:"+it.id+":"+D.lv,bedel:D.bedel,xp:D.xp,uzman:D.uzman,skill:it.skill,odaYok:D.odaYok,tier:D.tier,kazanc:alKazanci(it),yap:()=>esyaAl(it)});
      if(D.sev) L.push({k:"sv:"+it.id,tur:"seviye",it,D,oda:D.oda,t:esyaAd(it),sevAd:A.ITEM_LV_NAMES[D.sev.lv],alt:`${A.ITEM_LV_NAMES[D.sev.lv]} seviye`,im:"esya:"+it.id+":"+D.sev.lv,bedel:D.sev.bedel,rk:D.sev.acik?null:D.sev.rk,kazanc:seviyeKazanci(it,D.sev.lv),yap:()=>esyaYukselt(it)}); });
    A.openRooms().forEach(([id])=>{ if(A.upLv(id,"qual")<A.UP_DEF.qual.max) L.push({k:"ql:"+id,tur:"kalite",oda:id,t:`${odaKisa(id)} kalitesi`,alt:"Bu odanın geliri artar",im:"oda:"+id,bedel:A.upCost(id,"qual"),kazanc:netFark(()=>{ const u=c.up=c.up||{}, v=u[id], w=(v&&v.qual)||0; u[id]=Object.assign({},v,{qual:w+1}); return ()=>{ if(v) u[id]=v; else delete u[id]; }; }),yap:()=>odaYukselt(id,"qual")});
      if(A.upLv(id,"spd")<A.UP_DEF.spd.max) L.push({k:"hz:"+id,tur:"hiz",oda:id,t:`${odaKisa(id)} hızı`,alt:YAN_HIZ[id]||"Hastalar %14 daha çabuk çıkar",im:"oda:"+id,bedel:A.upCost(id,"spd"),kazanc:0,yap:()=>odaYukselt(id,"spd")});
      if(!A.hasMgr(id)) L.push({k:"so:"+id,tur:"sorumlu",oda:id,t:`${odaKisa(id)} sorumlusu`,alt:"Odanın gelirini kendi toplar",im:"kisi:sorumlu:"+id.length,bedel:A.mgrCost(),kazanc:0,yap:()=>sorumluAta(id)}); });
    Object.keys(A.STAFF_ROLES).forEach(r=>{ const R=A.STAFF_ROLES[r]; if(A.staffOf(r).length>=R.max) return; L.push({k:"is:"+r,tur:"personel",rol:r,t:R.t,alt:"Ekibe katılsın",im:"kisi:"+r+":"+(A.staffOf(r).length+1),bedel:A.staffCost(r),kazanc:personelKazanci(r),yap:()=>iseAl(r)}); });
    A.RES_BRANCHES.forEach(B=>{ const n=A.resNext(B.id); if(n) L.push({k:"ar:"+B.id,tur:"arastirma",dal:B.id,t:n.t,alt:temiz(n.d),im:"kl:arastirma",bedel:n.c,rp:A.resRP(B.id)<n.rp?n.rp-A.resRP(B.id):0,mods:B.mods,kazanc:n.e&&n.e.inc?netFark(()=>{ const r=c.res=c.res||{}, v=r[B.id]||0; r[B.id]=v+1; return ()=>{ r[B.id]=v; }; }):0,yap:()=>arastir(B.id)}); });
    if(k>=3){ if(!S.facExp){ const F=A.facCityInfo(); L.push({k:"genis",tur:"tesis",t:temiz(F.t),alt:"Tesis kurabileceğin yeni alan",im:"kl:arazi",bedel:F.cost,kazanc:0,yap:()=>araziGenislet()}); }
      else A.FAC.forEach(F=>{ const l=A.facLv(F.id); if(l>=3) return; const need=A.facNeedRk(F,l+1); L.push({k:"te:"+F.id,tur:"tesis",fac:F,t:l?`${F.t} ${l+1}`:F.t,alt:l?`Seviye ${l+1}`:"Yeni tesis",im:"tesis:"+F.id+":"+(l+1),bedel:F.cost[l],rk:rk>=need?null:need,kazanc:F.bonus?netFark(()=>{ const f=S.fac=S.fac||{}, v=f[F.id]; f[F.id]=Object.assign({last:Date.now()},v,{lv:l+1,maint:Date.now()}); return ()=>{ if(v) f[F.id]=v; else delete f[F.id]; }; })+(F.rate?Math.round((F.rate[l]-(l?F.rate[l-1]:0))*A.studyMult()):0):0,yap:()=>tesisKur(F.id)}); }); }
    A.REC_UP.forEach(u=>{ if((c.recUp||{})[u.k]) return; L.push({k:"bk:"+u.k,tur:"bekleme",oda:"reception",u,t:u.t,alt:"Bekleme salonu",im:"dekor:"+(u.th||u.k),bedel:u.p,rk:rk>=u.rk?null:u.rk,kazanc:netFark(()=>{ const r=c.recUp=c.recUp||{}; r[u.k]=1; return ()=>{ delete r[u.k]; }; }),yap:()=>beklemeAl(u)}); });
  }
  }finally{ NET0=null; }
  L.forEach(x=>{ x.acik=!x.xp&&!x.uzman&&!x.odaYok&&x.rk==null&&!x.rp; x.verim=(x.kazanc>0?x.kazanc:x.tur==="hiz"?.8:x.tur==="sorumlu"?1.2:x.tur==="arastirma"?2:.2)/Math.max(60,x.bedel); if(x.tur==="insaat") x.verim*=3; });
  ADAY=L; ADAYT=performance.now(); return L; }
const adayBos=()=>{ ADAY=null; };
/* bütçeye göre değer: az jetonda verimlisi, çok jetonda en çok kazandıranı öne geçer */
const deger=(a,pr)=>(a.kazanc>0?a.kazanc:a.tur==="arastirma"?2:a.tur==="sorumlu"?1.2:a.tur==="hiz"?.8:.2)/Math.max(60,a.bedel,(pr==null?para():pr)*.06);
const degerSira=(L,pr)=>L.slice().sort((x,y)=>deger(y,pr)-deger(x,pr)||x.bedel-y.bedel);
/* aynı eşyanın yeni adedi ve seviyesi tek kart olur: değerlisi kalır */
const tekle=L=>{ const G=new Set(); return L.filter(a=>{ const k=a.it?a.it.id:a.k; if(G.has(k)) return false; G.add(k); return true; }); };
/* neden kilitli: kısa cümle */
function kilitYazi(a){ if(a.odaYok) return `${a.tier}. inşaat kademesinde açılır`; if(a.xp) return `${fmt(a.xp-A.S.xp)} XP daha`; if(a.uzman) return `${uzmanAdi(a.skill)}: ${fmt(a.uzman)} puan daha`; if(a.rp) return `${a.rp} araştırma puanı daha`; if(a.rk!=null) return `${temiz(A.CLINIC_RANKS[a.rk].t)} seviyesinde`; return ""; }
/* kilidi açan soruların konuları */
function kilitKonu(a){ if(a.uzman) return uzmanKonu(a.skill); if(a.rp) return a.mods; if(a.xp) return null; return undefined; }
const oyunOrt=()=>{ const S=A.S; return S.games>3? kis(S.xp/S.games/20,25,140) : 55; };
const oyunYazi=eksik=>{ const n=Math.max(1,Math.ceil(eksik/oyunOrt())); return n<=9?`${n} oyun`:""; };

/* ------------------------------------------------------------------ */
/* SIRADAKİ ADIM KARTI                                                  */
/* ------------------------------------------------------------------ */
function adimBul(){
  const S=A.S, c=C_(), pr=para(); 
  if(arsaNo()<0||kat()<1){ const arsa=arsaNo()<0, b=arsa?A.CLINIC_LANDS[0].price:A.CLINIC_BUILDS[0].price, a={k:arsa?"arsa":"insaat",tur:arsa?"arsa":"insaat",t:arsa?"İlk arsanı al":KADEME[1],alt:arsa?"Kliniğin burada yükselecek":KADEME_AC[1],im:arsa?"klinik:0":"klinik:1",bedel:b,acik:true,kazanc:0,yap:()=>arsa?arsaAl(0):insaatYap()};
    if(pr<b&&!arsa&&!S.roomGrant) a.destek=true; return a; }
  /* şubede odalar elle yerleştirilir: yeri seçilmemiş oda varsa önce o */
  const yersiz=A.ODA_LISTE.filter(r=>kat()>=r.tier&&r.id!=="rest"&&!odalar().some(q=>q.id===r.id)&&(r.id==="op1"||dene(()=>A.brCur()!=="ana",false)))[0]; if(yersiz) return {k:"yer"+yersiz.id,tur:"duzen",t:`${odaKisa(yersiz.id)} için yer seç`,alt:"Boş arsada yerini sen belirle",im:"kl:arazi",bedel:0,kazanc:0,acik:true,duzen:true};
  const L=adaylar().filter(a=>a.acik), ins=L.find(a=>a.tur==="insaat"), al=degerSira(L.filter(a=>a.bedel<=pr),pr);
  if(ins&&ins.bedel<=pr) return ins;
  const iyi=al.find(a=>a.tur!=="hiz"&&a.tur!=="bekleme")||al[0];
  if(iyi&&(!ins||iyi.bedel<ins.bedel*.35)) return iyi; if(ins) return ins; if(iyi) return iyi;
  /* hiçbir şeye yetmiyor: en yakın hedef */
  const hd=L.filter(a=>a.kazanc>0||a.tur==="arsa").sort((x,y)=>x.bedel-y.bedel)[0]||L.sort((x,y)=>x.bedel-y.bedel)[0]; if(hd) return hd;
  const kl=adaylar().filter(a=>a.uzman||a.rp||a.xp).sort((x,y)=>(x.uzman||x.rp||999)-(y.uzman||y.rp||999))[0]; if(kl) return kl;
  return dene(()=>A.brCur()==="ana"&&A.idPrReqs().every(r=>r.v>=r.need),false)? {k:"devir",tur:"devir",t:"Kliniğini devret",alt:"Yıldız kazan, daha güçlü başla",im:"yildiz",bedel:0,acik:true,devir:true} : null; }
function adimCiz(){ const el=E.adim; if(MOD){ el.hidden=true; return; } const a=dene(()=>adimBul(),null); if(!a){ el.hidden=true; E.adimK=null; return; }
  const pr=para(), yeter=pr>=a.bedel, eksik=Math.max(0,a.bedel-pr), K=[a.k,a.t,a.bedel,a.im,a.acik,yeter,yeter?0:Math.round(eksik/5),a.kazanc].join("|"); el.hidden=false; if(E.adimK===K) return; const ilk=!E.adimK||E.adimK.split("|")[0]!==a.k; E.adimK=K;
  let alt, dg; const fiyat=()=>h("span",{class:"kl-fiyat"},res("jeton",20,"jeton"),fmt(a.bedel));
  if(a.duzen){ alt=h("small",null,a.alt); dg=tb({t:"Yerleştir",renk:"sari",tikla:()=>duzenAc()}); }
  else if(a.devir){ alt=h("small",null,a.alt); dg=tb({t:"Devret",renk:"sari",tikla:()=>devir()}); }
  else if(!a.acik){ const kn=kilitKonu(a); alt=h("small",null,kilitYazi(a)); dg=tb({t:"Soru çöz",renk:"sari",tikla:()=>A.start("quiz",{mods:kn||null})}); }
  else if(yeter){ alt=h("small",null,fiyat(),getiri(a)); dg=tb({t:({insaat:"Kur",arsa:"Al",seviye:"Yükselt",kalite:"Yükselt",hiz:"Hızlandır",personel:"İşe al",sorumlu:"Ata",arastirma:"Araştır",tesis:"Kur"})[a.tur]||"Al",renk:"sari",tikla:()=>{ titres("orta"); if(a.oda&&a.tur!=="sorumlu") odaGoster(a.oda); a.yap(); }}); }
  else if(a.destek){ alt=h("small",null,`${fmt(eksik)} jeton eksik, bir vakayla tamamla`); dg=tb({t:"Vakaya bak",renk:"sari",tikla:()=>A.roomCase()}); }
  else { const o=oyunYazi(eksik); alt=h("small",null,res("jeton",20,"jeton"),`${fmt(eksik)} jeton daha`+(o?`: ${o}`:"")); dg=tb({t:"Oyna",ik:"oyna",renk:"sari",tikla:()=>A.start("quiz",{mods:null})}); }
  const ob=h("i",{style:{transform:`scaleX(${a.acik&&!yeter?kis(pr/Math.max(1,a.bedel),0,1).toFixed(3):0})`}});
  el.classList.toggle("yeni",ilk); el.replaceChildren(h("button",{type:"button",class:"kl-adim-b","aria-label":"Ayrıntı: "+a.t,onclick:()=>{ titres("sec"); adimAyrinti(a); }}, kartResmi(a.im,56,a), h("span",{class:"orta"},h("b",null,a.t),alt)), dg, h("span",{class:"kl-adim-c"+(a.acik&&!yeter?" var":"")},ob)); if(ilk&&!az()){ void el.offsetWidth; } }
/* adım kartındaki kısa kazanç: inşaatta ne açıldığı, küçük artışta genel yarar */
function getiri(a){ const t=a.tur==="insaat"?KADEME_KISA[kat()+1]:a.tur==="arsa"?(arsaNo()<0?"Kliniğinin yeri":a.kazanc>2?`+${fmt(a.kazanc)}/saat`:"Daha geniş alan"):a.kazanc>0?`+${fmt(a.kazanc)}/saat`:""; return t?h("em",null,t):null; }
function adimAyrinti(a){ if(a.duzen) return duzenAc(); if(a.oda&&odaVar(a.oda)) return odaSayfa(a.oda); if(a.tur==="insaat"||a.tur==="arsa") return gelistir("insaat"); if(a.tur==="tesis") return gelistir("tesis"); if(a.tur==="arastirma") return gelistir("arastirma"); if(a.tur==="personel") return ekip(); if(a.devir) return devir(); gelistir(); }

/* ------------------------------------------------------------------ */
/* KART RESİMLERİ: sahnedeki gerçek modellerden                          */
/* ------------------------------------------------------------------ */
/* ad: "esya:unit:2" "kisi:hekim:3" "tesis:enerji:1" "dekor:bank" "oda:endo" (sahneden) · "klinik:3" "yildiz" "kl:..." (maskot çizicisinden) */
const RES_SAHNE=/^(esya|kisi|tesis|dekor|oda):/, RESD=new Map(), RESQ=[]; let RESZ=0;
function kartResmi(ad,px,a){ const s=h("span",{class:"rs kl-rs",style:{width:px+"px",height:px+"px"},"aria-hidden":"true"}); if(!RES_SAHNE.test(ad)) return U.resimKoy?(U.resimKoy(s,ad,px,"yildiz"),s):s;
  const u=RESD.get(ad); if(u){ s.append(h("img",{src:u,alt:"",draggable:"false"})); return s; }
  s.append(yedekResim(ad,px)); RESQ.push([ad,s]); if(!RESZ) RESZ=setTimeout(resimTik,30); void a; return s; }
function yedekResim(ad){ const p=ad.split(":"), ikon=p[0]==="kisi"?"insanlar":p[0]==="tesis"?"kl-tesis":p[0]==="oda"?(ODA_IK[p[1]]||"bina"):p[0]==="dekor"?"kl-dekor":"aletler", renk=p[0]==="oda"?(ODA_RENK[p[1]]||"tea"):p[0]==="esya"?(ODA_RENK[esyaOda(p[1])]||"tea"):"tea"; return h("span",{class:"kl-ry r-"+renk},ik(ikon,24)); }
function resimTik(){ RESZ=0; const K=sahne(); let n=0; if(!K||!K.resim){ if(RESQ.length&&ekranda()) RESZ=setTimeout(resimTik,400); else RESQ.length=0; return; }
  const t0=performance.now(); while(RESQ.length&&performance.now()-t0<9&&n<4){ const [ad,s]=RESQ.shift(); if(!s.isConnected&&!RESD.has(ad)&&RESQ.length) { if(!document.contains(s)) continue; } let u=RESD.get(ad); if(u==null){ u=dene(()=>K.resim(ad),null)||""; RESD.set(ad,u); n++; } if(u) s.replaceChildren(h("img",{src:u,alt:"",draggable:"false",class:az()?"":"gel"})); }
  if(RESQ.length) RESZ=setTimeout(resimTik,24); }

/* ------------------------------------------------------------------ */
/* ALIŞVERİŞ İŞLEMLERİ: kurallar ve kayıt eskisiyle aynı; sonuç sahnede   */
/* ------------------------------------------------------------------ */
let MESGUL=0;                                       // üst üste dokunuşta ikinci alışverişi önler
const serbest=()=>{ const n=performance.now(); if(n<MESGUL) return false; MESGUL=n+420; return true; };
function yetmedi(bedel){ const e=Math.max(1,Math.ceil(bedel-para())), o=oyunYazi(e); ses("bad");
  kutu({im:res("jeton",92,"jeton"),kapanir:true,baslik:`${fmt(e)} jeton eksik`,metin:o?`Yaklaşık ${o} oynayınca tamamlanır.`:"Oyun oynadıkça ve kliniğin çalıştıkça jetonun birikir.",dugmeler:[{t:"Oyna",ik:"oyna",renk:"sari",tikla:()=>A.start("quiz",{mods:null})},{t:"Sonra",renk:"beyaz"}]}); return false; }
/* jetonu düşer; kasadaki gelir gerekiyorsa önce o alınır (eski clinicSpend) */
function harca(bedel){ if(!serbest()) return false; if(para()<bedel) return yetmedi(bedel); const s=sessizce(()=>A.clinicSpend(bedel)); if(!s.r) return yetmedi(bedel); return true; }
/* uzmanlık, XP ya da seviye eksikse: nedenini söyler, soruyla açma yolunu gösterir */
function kilitli(a){ titres("yanlis"); const kn=kilitKonu(a), y=kilitYazi(a);
  if(a.uzman||a.rp||a.xp) kutu({im:kartResmi(a.im,96,a),kapanir:true,sinif:"kl-kutu",baslik:a.t,metin:a.uzman?`Bunu kurmak için ${uzmanAdi(a.skill)} alanında ${fmt(a.uzman)} uzmanlık puanı daha gerekiyor. Bu konudan soru çözdükçe puanın artar.`:a.rp?`${a.rp} araştırma puanı daha gerekiyor. Bu bölümün sorularını çözdükçe birikir.`:`${y} gerekiyor. Her oyun XP kazandırır.`,dugmeler:[{t:kn?"Bu konudan soru çöz":"Oyna",ik:"oyna",renk:"sari",tikla:()=>A.start("quiz",{mods:kn||null})},{t:"Kapat",renk:"beyaz"}]});
  else bildir(y,{im:"kilit"}); return false; }
const kamSakla=()=>{ const K=sahne(); if(K){ const s=K.cam3d; A.ISO_STATE.klKam={tx:s.tx,tz:s.tz,dist:s.dist,yaw:s.yaw,pitch:s.pitch}; } };
const odaYeri=id=>({oda:id});                       // kutlamanın odası: yeri sahne hazır olunca bulunur
const odaOrta=id=>{ const K=sahne(), r=K&&K.rooms.find(q=>q.id===id); return r?{x:r.x+r.w/2,y:1.2,z:r.y+r.d/2}:null; };
const saatYazi=n=>n>0?`+${fmt(n)}/saat`:"";
/* kamerayı odaya götürür; varınca iş yapılır (oda sayfası açıksa zaten oradayız) */
function gosterVe(oda,is){ const K=sahne(), r=K&&oda&&K.rooms.find(q=>q.id===oda&&q.ok); if(!r||SAYFA_ODA||az()){ is(); return; } const c=K.binaBak(r); K.flyTo(Object.assign({},c,{dist:c.dist*1.18}),620); setTimeout(is,560); }
const odaGoster=id=>gosterVe(id,()=>{});
function sonra(fark,p,metin,tur){ adayBos(); hudJeton(); tazele(); parilti(p,metin||saatYazi(fark)||"Hazır",tur); if(SAYFA_ODA) SAYFA_ODA.yenile(); if(GEL) GEL.yenile(); }

function esyaAl(it){ const D=esyaDurum(it); if(D.dolu) return; if(!D.acik) return kilitli(Object.assign({t:esyaAd(it),im:"esya:"+it.id+":1",skill:it.skill},{odaYok:D.odaYok,tier:D.tier,xp:D.xp,uzman:D.uzman})); if(!harca(it.price)) return;
  const n0=A.clinicNetPerHour(), c=C_(); c.owned[it.id]=(c.owned[it.id]||0)+1; c.invested=(c.invested||0)+it.price; A.clinicActivity(`${it.t} satın aldı ve kliniğine ekledi.`,it.ic||"🦷"); if(!A.S.badges.shop) A.S.badges.shop=Date.now(); dene(()=>A.checkBadges({})); kaydet(); ses("build");
  const fark=A.clinicNetPerHour()-n0;
  gosterVe(D.oda,()=>{ const K=sahne(); let p=K? dene(()=>K.canli.esyaEkle(it.id,D.lv),null) : null; if(p) sahneIsle(true); else { kamSakla(); ciz(); p=odaYeri(D.oda); } sonra(fark,p,null,"esya"); }); return true; }
function esyaYukselt(it){ const D=esyaDurum(it), s=D.sev; if(!s) return; if(!s.acik){ titres("yanlis"); bildir(`${temiz(A.CLINIC_RANKS[s.rk].t)} klinik seviyesinde açılır`,{im:"kilit"}); return; } if(!harca(s.bedel)) return;
  const n0=A.clinicNetPerHour(), c=C_(); c.lv=c.lv||{}; c.lv[it.id]=s.lv; c.invested=(c.invested||0)+s.bedel; dene(()=>A.checkBadges({})); kaydet(); ses("up"); const fark=A.clinicNetPerHour()-n0;
  gosterVe(D.oda,()=>{ const K=sahne(); let p=K? dene(()=>K.canli.esyaSeviye(it.id,s.lv),null) : null; if(p) sahneIsle(true); else { kamSakla(); ciz(); p=odaYeri(D.oda); } sonra(fark,p,`${A.ITEM_LV_NAMES[s.lv]}${fark>0?`  +${fmt(fark)}/saat`:""}`,"yildiz"); if(s.lv>=5) dene(()=>A.confetti(60)); }); return true; }
function esyaSat(it){ const n=adet(it.id); if(!n||it.id==="starter") return; const iade=Math.floor(it.price*.4);
  kutu({im:kartResmi("esya:"+it.id+":"+A.itemLv(it.id),96),kapanir:true,sinif:"kl-kutu",baslik:`${esyaAd(it)} satılsın mı?`,metin:`Karşılığında ${fmt(iade)} jeton alırsın. Klinik geliri düşer.`,dugmeler:[{t:"Sat",renk:"mercan",tikla:()=>{ const c=C_(); if(!(c.owned[it.id]>0)) return; c.owned[it.id]--; A.S.coins+=iade; c.invested=Math.max(0,(c.invested||0)-iade); A.clinicActivity(`${it.t} ekipmanını sattı.`,it.ic||"🦷"); kaydet(); ses("coin"); kamSakla(); ciz(); adayBos(); hudJeton(); tazele(); if(SAYFA_ODA) SAYFA_ODA.yenile(); bildir(`${esyaAd(it)} satıldı`,{im:"jeton"}); }},{t:"Vazgeç",renk:"beyaz"}]}); }
/* oda hızı ve kalitesi: gelir çarpanı ya da tedavi süresi */
function odaYukselt(id,k){ const b=A.upCost(id,k); if(!serbest()) return; if(para()<b) return yetmedi(b); const n0=A.clinicNetPerHour(), s=sessizce(()=>A.upBuy(id,k)); if(!s.r){ if(s.son) bildir(s.son); return; } ses("up"); dene(()=>A.sahneImzaYenile());
  const fark=A.clinicNetPerHour()-n0; gosterVe(id,()=>sonra(fark,odaYeri(id),k==="spd"?`Hız ${A.upLv(id,"spd")}`:`Kalite ${A.upLv(id,"qual")}${fark>0?`  +${fmt(fark)}/saat`:""}`,"yildiz")); return true; }
function sorumluAta(id){ const b=A.mgrCost(); if(!serbest()) return; if(para()<b) return yetmedi(b); const s=sessizce(()=>A.mgrHire(id)); if(!s.r){ if(s.son) bildir(s.son); return; } ses("build"); dene(()=>A.sahneImzaYenile()); gosterVe(id,()=>sonra(0,odaYeri(id),"Sorumlu göreve başladı","mutlu")); return true; }
function beklemeAl(u){ if((C_().recUp||{})[u.k]) return; if(!harca(u.p)) return; const n0=A.clinicNetPerHour(), c=C_(); c.recUp=c.recUp||{}; c.recUp[u.k]=1; kaydet(); ses("build"); const fark=A.clinicNetPerHour()-n0; gosterVe("reception",()=>{ kamSakla(); ciz(); sonra(fark,odaYeri("reception"),u.t,"yeni"); }); return true; }
/* araştırma: puan ve jetonla açılır; etkisi bütün kliniğe işler */
function arastir(dal){ const n=A.resNext(dal); if(!n) return; if(A.resRP(dal)<n.rp) return kilitli({t:n.t,im:"kl:arastirma",rp:n.rp-A.resRP(dal),mods:(A.RES_BRANCHES.find(b=>b.id===dal)||{}).mods}); if(!serbest()) return; if(para()<n.c) return yetmedi(n.c); const s=sessizce(()=>A.resBuy(dal)); if(!s.r){ if(s.son) bildir(s.son); return; }
  ses("up"); titres("buyuk"); adayBos(); dene(()=>A.sahneImzaYenile()); hudJeton(); tazele(); if(GEL) GEL.yenile(); dene(()=>A.confetti(50)); kutu({im:res("kl:arastirma",112,"ampul"),kapanir:true,baslik:n.t,metin:temiz(n.d),dugmeler:[{t:"Harika",renk:"sari"}]}); return true; }

/* ---- arsa, inşaat, tesis: sahne gerçekten değişir, perde altında bir kez kurulur ---- */
async function yenidenKur(baslik,once,son){ kapatSayfalar(); if(!ekranda()){ once&&once(); return; } const kur=()=>{ once&&once(); ciz(); }; if(sahne()&&U.perdeyle&&!az()) await U.perdeyle(baslik,async()=>kur(),{ipucu:false,enAz:420}); else kur(); if(son) son(); }
function kapatSayfalar(){ if(SAYFA_ODA) SAYFA_ODA.kapat(); if(GEL) GEL.kapat(); document.querySelectorAll(".modal.alt-kat.kl-s").forEach(m=>{ if(m._kapat) m._kapat(); }); }
/* yeni kurulan yapının yerindeki dekor depoya döner (kurulmamış yapının yeri artık işaretli değil) */
function dekorTopla(L){ const c=C_(), X=A.ISO.BX, Y=A.ISO.BY; if(!L.length||!(c.decor||[]).length) return; const kal=c.decor.filter(d=>{ const x=d.x-X, y=d.y-Y; if(!L.some(q=>x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.d)) return true; c.decorInv=c.decorInv||{}; c.decorInv[d.t]=(c.decorInv[d.t]||0)+1; return false; }), n=c.decor.length-kal.length; if(n){ c.decor=kal; bildir(`${n} dekor depoya kaldırıldı`,{im:"hediye"}); } }
function insaatYap(){
  const k=kat(), nb=A.CLINIC_BUILDS[k]; if(!nb) return; if(arsaNo()<0) return arsaAl(0); if(A.S.xp<nb.xp) return kilitli({t:KADEME[k+1],im:"klinik:"+(k+1),xp:nb.xp}); if(!harca(nb.price)) return;
  const n0=A.clinicNetPerHour(), c=C_(); c.buildTier=k+1; dene(()=>dekorTopla(odalar().filter(q=>A.ROOM_DEF[q.id].tier===k+1))); c.invested=(c.invested||0)+nb.price; if(k===0) c.owned.starter=1; A.clinicActivity(`${nb.t} inşaat aşamasını tamamladı.`,"🏗️"); dene(()=>A.checkBadges({})); kaydet(); ses("build"); titres("buyuk"); adayBos(); hudJeton(); const fark=A.clinicNetPerHour()-n0;
  yenidenKur("İnşaat tamamlanıyor",()=>{ const cine=!A.reduceMotion()&&A.use3D(); A.ISO_STATE.justBuilt=cine?{tier:k+1,at:Date.now()}:null; A.ISO_STATE.klKam=null; KURFARK=fark; },()=>{ tazele(); const K=sahne(), n=K&&K.stage._dok||0; /* kutlama bitince, oyuncu ekrana dokunmadıysa genel görünüme dönülür */ setTimeout(()=>{ const Q=sahne(); if(Q&&Q===K&&(K.stage._dok||0)===n&&!SAYFA_ODA&&!MOD&&!SINE&&!document.querySelector(".modal")) Q.flyTo(evGorus(Q),1500); },6200); }); return true; }
function arsaAl(i){ const L=A.CLINIC_LANDS[i], a=arsaNo(); if(!L||i<=a) return; if(A.S.xp<L.xp) return kilitli({t:ARSA_AD()[i],im:"klinik:0",xp:L.xp}); const bedel=L.price-(a>=0?A.CLINIC_LANDS[a].price:0); if(!harca(bedel)) return;
  const c=C_(); c.landTier=i; c.landInvested=L.price; c.invested=(c.invested||0)+bedel; A.clinicActivity(`${ARSA_AD()[i]} arsasını satın aldı.`,"🏞️"); dene(()=>A.checkBadges({})); kaydet(); ses("build"); titres("buyuk"); adayBos(); hudJeton();
  yenidenKur(a<0?"Arsan hazırlanıyor":"Kliniğin taşınıyor",()=>{ A.ISO_STATE.klKam=null; ILK=true; },()=>{ dene(()=>A.confetti(40)); tazele(); if(a>=0) bildir(`Yeni yerin: ${ARSA_AD()[i]}`,{im:"hediye",sure:3400}); }); return true; }
function tesisUc(id){ const K=sahne(), f=K&&tesisYeri(K,id); if(f) K.flyTo({tx:f.x,tz:f.z,dist:K.mob?19:16,pitch:.72},700); return f; }
function araziGenislet(){ const F=A.facCityInfo(), S=A.S; if(S.facExp) return; if(kat()<3){ titres("yanlis"); bildir("3. inşaat kademesinde açılır",{im:"kilit"}); return; } if(!harca(F.cost)) return; S.facExp=true; C_().invested=(C_().invested||0)+F.cost; A.clinicActivity(temiz(F.t)+" açıldı.","🏭"); kaydet(); ses("build"); titres("buyuk"); adayBos(); hudJeton(); yenidenKur("Tesis alanı açılıyor",()=>kamSakla(),()=>{ tazele(); setTimeout(()=>{ if(ekranda()&&!GEL) gelistir("tesis"); },900); }); return true; }
function tesisKur(id){ const F=A.FAC_BY[id], S=A.S, l=A.facLv(id), n=l+1; if(!F||l>=3) return; if(!S.facExp) return araziGenislet(); const need=A.facNeedRk(F,n); if(A.clinicRank().i<need){ titres("yanlis"); bildir(`${temiz(A.CLINIC_RANKS[need].t)} klinik seviyesinde açılır`,{im:"kilit"}); return; } if(!harca(F.cost[l])) return;
  S.fac=S.fac||{}; const now=Date.now(), f=S.fac[id]||{lv:0,last:now,maint:0}; f.lv=n; if(n===1){ if(F.kind==="vip") f.last=now-F.every[0]*60000+600000; if(F.kind==="maint") f.maint=now; if(F.kind==="scan"){ f.last=now-F.scan.every[0]*60000; f.plast=now; } } S.fac[id]=f; if(n===1&&C_().city!=="liman") dene(()=>dekorTopla((A.facRectsOf()||[]).filter(q=>q.fid===id))); C_().invested=(C_().invested||0)+F.cost[l]; A.clinicActivity(`${F.t} ${n===1?"kuruldu":n+". seviyeye çıktı"}.`,F.ic||"🏭"); dene(()=>A.checkBadges({})); kaydet(); ses("build"); titres("buyuk"); adayBos(); hudJeton();
  yenidenKur(n===1?`${F.t} kuruluyor`:`${F.t} büyüyor`,()=>kamSakla(),()=>{ tazele(); const p=tesisUc(id); setTimeout(()=>{ if(p) parilti({x:p.x,y:2,z:p.z},n===1?"Kuruldu":`Seviye ${n}`,"yeni"); },720); }); return true; }

/* ---- personel ---- */
/* işe alma öncesi gerçek etki: geçici bir kişiyle net kazanç farkı (maaş düşülmüş) */
function personelKazanci(rol,dept){ return netFark(()=>{ const c=C_(), L=c.staff; c.staff=(L||[]).concat([{id:"_dene",role:rol,name:"",av:"",lv:1,dept:dept===undefined?bosBolum(rol):dept,q:0}]); return ()=>{ c.staff=L; }; }); }
/* o görev için en az kişisi olan açık bölüm */
function bosBolum(rol){ const R=A.STAFF_ROLES[rol]; if(!R||!R.dept) return null; const D=A.STAFF_DEPTS.map(d=>d[0]).filter(id=>A.roomUnlockedId(id)); if(!D.length) return null; const say=id=>A.staffOf(rol).filter(p=>p.dept===id).length; return D.sort((a,b)=>say(a)-say(b))[0]; }
function iseAl(rol,istenen){ const R=A.STAFF_ROLES[rol], b=A.staffCost(rol); if(!R||A.staffOf(rol).length>=R.max) return; if(!serbest()) return; if(para()<b) return yetmedi(b); const n0=A.clinicNetPerHour(), eski=A.staffList().map(p=>p.id);
  if(rol==="temizlik") dene(()=>A.dirtSet(A.clinicDirt())); const dept=istenen||bosBolum(rol), s=sessizce(()=>A.staffHire(rol)); if(!s.r){ if(s.son) bildir(s.son); return; } const p=A.staffList().find(q=>eski.indexOf(q.id)<0); if(p&&R.dept&&dept) p.dept=dept; /* pencerede yazan bölüm */ kaydet(); ses("up"); adayBos();
  const fark=A.clinicNetPerHour()-n0, oda=p&&p.dept||(rol==="steril"?"steri":"reception"); gosterVe(oda,()=>{ const K=sahne(); let q=K&&p? dene(()=>K.canli.kisiEkle(p),null) : null; if(q) sahneIsle(true); else { kamSakla(); ciz(); q=odaYeri(oda); } sonra(fark,q,p?`${p.name} işe başladı`:"Ekip büyüdü","mutlu"); if(EKP) EKP.yenile(); }); return true; }
let GEL=null, EKP=null;                             // açık Geliştir ve Ekip sayfaları

/* ------------------------------------------------------------------ */
/* SAYFA YARDIMCILARI                                                   */
/* ------------------------------------------------------------------ */
/* klinik sayfası: kl-s sınıfı, kapatma kancası ve kaydırma yerini koruyan tazeleme */
function klSayfa(o){ const s=sayfa(Object.assign({},o,{sinif:"kl-s "+(o.sinif||"")})); s.el._kapat=()=>s.kapat(); s.tazele=kur=>{ const y=s.ic.scrollTop, X={}; s.ic.querySelectorAll("[data-serit]").forEach(e=>{ X[e.dataset.serit]=e.scrollLeft; }); s.doldur(kur(s)); s.ic.scrollTop=y; s.ic.querySelectorAll("[data-serit]").forEach(e=>{ if(X[e.dataset.serit]) e.scrollLeft=X[e.dataset.serit]; }); }; return s; }
const bolumBas=(t,sag)=>h("div",{class:"kl-bb"},h("h3",null,t),sag||null);
/* yatay kaydırılan şerit; fareyle de sürüklenir */
function serit(ad,...k){ const e=h("div",{class:"kl-serit","data-serit":ad},...k); let x0=null,s0=0; e.addEventListener("pointerdown",ev=>{ if(ev.pointerType!=="mouse") return; x0=ev.clientX; s0=e.scrollLeft; }); e.addEventListener("pointermove",ev=>{ if(x0==null) return; const d=ev.clientX-x0; if(Math.abs(d)>5){ e.scrollLeft=s0-d; e.classList.add("tutulu"); } }); const b=()=>{ x0=null; setTimeout(()=>e.classList.remove("tutulu"),40); }; e.addEventListener("pointerup",b); e.addEventListener("pointerleave",b); return e; }
const fiyatTb=(bedel,o)=>tb(Object.assign({t:fmt(bedel),ikR:"jeton",ib:20,boy:"k",renk:para()>=bedel?"":"beyaz",sinif:"kl-ft"+(para()>=bedel?"":" az")},o||{}));
const seviyeNok=(lv,en)=>h("span",{class:"kl-nok","aria-label":`Seviye ${lv}`},Array.from({length:en||5},(_,i)=>h("i",{class:i<lv?"on":""})));
const SETRESIM={forceps:"forcepsSet",elevators:"elevatorSet",rootpicks:"elevatorSet",luxators:"luxatorSet",suture:"sutureSet",microkit:"sutureSet",bonegraft:"implantSet",probe:"perioSet",gracey:"perioSet",rootplaning:"perioSet",periosurgery:"perioSet",rotary:"endoSet",retreatment:"endoSet",implantkit:"implantSet",torque:"implantSet",guidedkit:"implantSet",implantplan:"implantSet",tray:"prosthoSet",facebow:"prosthoSet"};

/* alışveriş kartı: her yatırım türü aynı kartla görünür */
function urun(a,o){ o=o||{}; const yeter=para()>=a.bedel, k=h("div",{class:"kl-urun"+(a.acik?"":" kilitli")+(o.sinif?" "+o.sinif:"")});
  const ust=h("button",{type:"button",class:"kl-urun-u","aria-label":a.t+", ayrıntı",onclick:()=>{ titres("sec"); (o.ayrinti||urunAyrinti)(a); }}, h("span",{class:"kl-urun-r r-"+(ODA_RENK[a.oda]||a.renk||"tea")}, kartResmi(a.im,o.px||84,a), a.sevAd?h("em",null,a.sevAd):null), h("b",null,a.t), a.D&&a.D.n?seviyeNok(a.D.lv):h("small",null,a.acik?(o.alt===false?"":a.alt):""));
  const son=a.acik? fiyatTb(a.bedel,{tikla:()=>a.yap()}) : h("button",{type:"button",class:"kl-kilit",onclick:()=>kilitli(a)},ik("kilit",15),h("span",null,kilitYazi(a)));
  k.append(ust,a.kazanc>0&&a.acik?h("span",{class:"kl-art"},`+${fmt(a.kazanc)}/saat`):h("span",{class:"kl-art bos"}),son); void yeter; return k; }
function urunAyrinti(a){ if(a.it) return esyaKutu(a.it); if(a.tur==="tesis"&&a.fac) return tesisSayfa(a.fac.id); if(a.tur==="arastirma") return gelistir("arastirma"); if(a.tur==="insaat"||a.tur==="arsa") return gelistir("insaat"); if(a.tur==="personel") return ekip(a.rol); if(a.oda) return odaSayfa(a.oda); }

/* tek ekipman: ne işe yarar, seviyesi, alma, yükseltme, satma */
function esyaKutu(it){ const D=esyaDurum(it), n=D.n, k=alKazanci(it), s=D.sev; let K=null; const dg=[]; 
  if(s) dg.push({t:`${A.ITEM_LV_NAMES[s.lv]} yap · ${fmt(s.bedel)}`,ikR:"jeton",ib:22,renk:"sari",kapali:!s.acik,tikla:()=>esyaYukselt(it)}); else if(!D.dolu&&D.acik) dg.push({t:`Al · ${fmt(D.bedel)}`,ikR:"jeton",ib:22,renk:"sari",tikla:()=>esyaAl(it)}); else if(!D.dolu&&D.uzman) dg.push({t:"Bu konudan soru çöz",ik:"oyna",renk:"sari",tikla:()=>A.start("quiz",{mods:uzmanKonu(it.skill)})});
  if(s&&!D.dolu&&D.acik) dg.push({t:`Bir tane daha al · ${fmt(D.bedel)}`,ikR:"jeton",ib:20,renk:"beyaz",tikla:()=>esyaAl(it)});
  const sat=(ikon,t,v)=>h("div",{class:"kl-sat"},ik(ikon,18),h("span",null,t),h("b",null,v)), L=[]; if(n) L.push(sat("yildiz","Seviye",`${A.ITEM_LV_NAMES[D.lv]} (${D.lv}/5)`)); if(it.max>1) L.push(sat("konu","Adet",`${n} / ${it.max}`)); if(s&&D.sev) L.push(sat("yukari","Yükseltince",saatYazi(seviyeKazanci(it,s.lv))||"daha hızlı")); else if(!D.dolu) L.push(sat("yukari","Kazancı",saatYazi(k)||"itibar")); if(!D.dolu&&!D.acik) L.push(sat("kilit",n?"Bir tane daha":"Şart",kilitYazi(Object.assign({skill:it.skill,odaYok:D.odaYok,tier:D.tier,xp:D.xp,uzman:D.uzman})))); if(s&&!s.acik) L.push(sat("kilit","Şart",`${temiz(A.CLINIC_RANKS[s.rk].t)} seviyesi`));
  const alt=n&&it.price&&it.id!=="starter"? h("button",{type:"button",class:"kl-yazi-d",onclick:()=>{ K.kapat(); esyaSat(it); }},`Sat · ${fmt(Math.floor(it.price*.4))} jeton`) : null;
  K=kutu({im:h("div",{class:"kl-kb r-"+(ODA_RENK[D.oda]||"tea")},kartResmi("esya:"+it.id+":"+(s?s.lv:D.lv),132)),kapanir:true,sinif:"kl-kutu",baslik:esyaAd(it),metin:it.d,ic:h("div",{class:"kl-satlar"},L, h("button",{type:"button",class:"kl-sat kl-rehber-d",onclick:()=>{ titres("sec"); K.kapat(); rehberSayfa(it); }}, ik("kitap",20), h("span",null,"Nasıl kullanılır?"), ik("ileri",18))),dugmeler:dg}); if(alt) K.kart.append(alt); return K; }
/* cihaz rehberi: üç klinik kural ve üç soruluk kısa deneme (ödül günde bir kez tam) */
function rehberSayfa(it){ const R=A.techGuideFor(it), bugun=!!((A.S.daily||{}).devQ||{})[it.id];
  const s=klSayfa({baslik:esyaAd(it),im:"kitap",renk:"mavi",ic:()=>[ h("div",{class:"kl-rehber-r r-mavi"},kartResmi("esya:"+it.id+":"+A.itemLv(it.id),120)), h("h3",{class:"bas2"},"Kullanım ve bakım"), h("ol",{class:"kl-rehber"},R.r.map((t,i)=>h("li",null,h("i",null,String(i+1)),h("span",null,t)))) ],
    son:()=>tb({t:bugun?"Bir daha dene · 3 soru":"Kendini dene · +25 jeton",ik:"oyna",renk:"sari",boy:"b",gen:true,tikla:()=>{ s.kapat(); A.itemGuideQuiz(it,R); }}) }); return s; }

/* ------------------------------------------------------------------ */
/* ODA SAYFASI                                                          */
/* ------------------------------------------------------------------ */
/* odanın saatlik geliri: ekipmanı geçici olarak yok sayıp farkına bakar */
function odaGelir(id){ return Math.max(0,-netFark(()=>{ const o=C_().owned, Y=[]; Object.keys(o).forEach(k=>{ if(esyaOda(k)===id&&o[k]>0){ Y.push([k,o[k]]); o[k]=0; } }); return ()=>Y.forEach(([k,v])=>{ o[k]=v; }); })); }
const odaKisi=id=>A.staffList().filter(p=>p.dept===id||(id==="steri"&&p.role==="steril")||(id==="reception"&&(p.role==="sekreter"||p.role==="cayci"||p.role==="temizlik")));
const ODA_ACIK={op1:"Muayene, dolgu ve ölçü işlemleri burada yapılır.",steri:"Aletler burada temizlenir. Hızlanınca bütün odalar hızlanır.",xray:"Filmler burada çekilir.",lab:"Protezler burada hazırlanır. Hızlanınca protez ve implant işleri çabuk biter.",reception:"Hastalar burada karşılanır, bekler ve ödeme yapar.",endo:"Kanal tedavileri burada yapılır.",perio:"Diş eti tedavileri burada yapılır.",surgery:"Çekim ve cerrahi işlemler burada yapılır.",implant:"İmplant tedavileri burada yapılır.",rest:"Yorulan ekip burada dinlenir, sonra daha hızlı çalışır. Eğitim de burada verilir."};
function odaSayfa(id,esya){
  if(MOD||!ekranda()) return; if(!odaVar(id)){ titres("yanlis"); bildir(`${odaAdi(id)}, ${(A.ROOM_DEF[id]||{}).tier}. inşaat kademesinde açılır`,{im:"kilit"}); return; }
  if(SAYFA_ODA){ if(SAYFA_ODA.id!==id) SAYFA_ODA.git(id); if(esya) SAYFA_ODA.vurgu(esya); return; } if(SINE) sinemaDur();
  const K=sahne(), once=K?{tx:K.cam3d.tx,tz:K.cam3d.tz,dist:K.cam3d.dist,yaw:K.cam3d.yaw,pitch:K.cam3d.pitch}:null;
  const O=SAYFA_ODA={id,once}; kokSinif("kl-k-oda",true); yelpazeKapat(); const s=O.s=klSayfa({baslik:odaAdi(id),im:ODA_IK[id]||"bina",renk:ODA_RENK[id]||"tea",sinif:"kl-oda-kat",ic:()=>odaIc(O.id),kapaninca:()=>{ SAYFA_ODA=null; kokSinif("kl-k-oda",false); A.ISO_STATE.sel=null; const Q=sahne(); if(Q){ Q.kay(0); Q.etiketSec(); if(!O.kal&&O.once) Q.flyTo(O.once,620); } bosluk(); if(ekranda()) tazele(); }});
  O.kapat=kal=>{ O.kal=kal; s.kapat(); }; O.yenile=()=>{ s.tazele(()=>odaIc(O.id)); };
  O.git=yeni=>{ O.id=yeni; s.baslik(odaAdi(yeni)); const im=s.kart.querySelector(".alt-bas .ikon-kare"); if(im){ im.className="ikon-kare r-"+(ODA_RENK[yeni]||"tea"); im.replaceChildren(ik(ODA_IK[yeni]||"bina",24)); } s.doldur(odaIc(yeni)); s.ic.scrollTop=0; bak(); };
  O.vurgu=e=>{ const t=s.ic.querySelector(`[data-esya="${e}"]`); if(t){ try{ t.scrollIntoView({block:"nearest",inline:"center",behavior:az()?"auto":"smooth"}); }catch(x){} t.classList.remove("vurgu"); void t.offsetWidth; t.classList.add("vurgu"); } };
  const bak=()=>{ const Q=sahne(), r=Q&&Q.rooms.find(q=>q.id===O.id); if(!r) return; A.ISO_STATE.sel=O.id; const H=s.kart.offsetHeight, yatay=innerWidth>innerHeight&&innerHeight<520, ust=(E.ustPx||100); const c=Q.binaBak(r); Q.kay(yatay?0:Math.max(0,(H-ust)/2),yatay?s.kart.offsetWidth/2:0);   /* yatay ekranda sayfa sağdadır: görüntü sola kayar */ const oran=yatay?1:kis((innerHeight-H-ust)/330,.62,1), V=Object.assign({},c,{dist:c.dist/oran}); Q.flyTo(V,640); };
  requestAnimationFrame(bak); if(esya) setTimeout(()=>O.vurgu(esya),420); }
function odaIc(id){
  const c=C_(), L=adaylar().filter(a=>a.oda===id), gelir=odaGelir(id), otm=A.openRooms().some(r=>r[0]===id), kisi=odaKisi(id), X=[];
  /* özet: kazanç, hız, kalite */
  X.push(h("div",{class:"kl-oz"}, h("div",{class:"kl-oz-b"}, res("jeton",30,"jeton"), h("span",null,h("b",null,gelir>0?`+${fmt(gelir)}`:"0"),h("small",null,"saatte kazanç"))), h("p",{class:"soluk"},ODA_ACIK[id]||"")));
  /* sıradaki en iyi yükseltme */
  const acik=L.filter(a=>a.acik), pr=para(), iyi=degerSira(acik.filter(a=>a.bedel<=pr),pr)[0]||acik.sort((x,y)=>x.bedel-y.bedel)[0]||L.filter(a=>a.uzman)[0]; if(iyi) X.push(oneri(iyi));
  /* ekipman şeridi */
  const E1=odaEsya(id).map(it=>{ const D=esyaDurum(it), n=D.n; let a=(n&&D.sev)? L.find(q=>q.k==="sv:"+it.id) : L.find(q=>q.k==="al:"+it.id); if(!a&&!D.dolu) a=L.find(q=>q.k==="al:"+it.id); return {it,D,a,sira:!n?(D.acik?1:3):(D.sev?0:2)}; }).sort((x,y)=>x.sira-y.sira||(x.a?x.a.bedel:0)-(y.a?y.a.bedel:0));
  const kart=q=>{ const {it,D,a}=q; const im="esya:"+it.id+":"+D.lv, u=h("div",{class:"kl-urun"+(D.n?" var":"")+(a&&a.acik||D.n?"":" kilitli"),"data-esya":it.id}, h("button",{type:"button",class:"kl-urun-u","aria-label":esyaAd(it)+", ayrıntı",onclick:()=>{ titres("sec"); esyaKutu(it); }}, h("span",{class:"kl-urun-r r-"+(ODA_RENK[id]||"tea")},kartResmi(im,84), D.n>1?h("em",null,"x"+D.n):null), h("b",null,esyaAd(it)), D.n?seviyeNok(D.lv):h("small",null,D.acik?"Yeni":"")), h("span",{class:"kl-art"+(a&&a.acik&&a.kazanc>0?"":" bos")},a&&a.acik&&a.kazanc>0?`+${fmt(a.kazanc)}/saat`:""),
      a? (a.acik? fiyatTb(a.bedel,{ad:(D.n&&D.sev?`${esyaAd(it)} yükselt`:`${esyaAd(it)} al`)+`, ${fmt(a.bedel)} jeton`,tikla:()=>a.yap()}) : a.rk!=null? h("button",{type:"button",class:"kl-kilit",onclick:()=>kilitli(a)},ik("kilit",15),h("span",null,temiz(A.CLINIC_RANKS[a.rk].t))) : h("button",{type:"button",class:"kl-kilit",onclick:()=>kilitli(a)},ik("kilit",15),h("span",null,a.uzman?`${fmt(a.uzman)} puan`:a.xp?`${fmt(a.xp-A.S.xp)} XP`:`${a.tier}. kademe`))) : h("span",{class:"kl-tam"},ik("tik",16),D.n?"En iyisi":"Tamam")); return u; };
  const ek=id==="reception"? A.REC_UP.map(u=>{ const a=L.find(q=>q.k==="bk:"+u.k), var_=!!(c.recUp||{})[u.k]; return h("div",{class:"kl-urun"+(var_?" var":a&&a.acik?"":" kilitli")}, h("div",{class:"kl-urun-u"},h("span",{class:"kl-urun-r r-tea"},kartResmi("dekor:"+(u.th||u.k),84)),h("b",null,u.t),h("small",null,var_?"Salonda":temiz(u.d||""))), h("span",{class:"kl-art bos"}), var_||!a? h("span",{class:"kl-tam"},ik("tik",16),"Kuruldu") : a.acik? fiyatTb(a.bedel,{tikla:()=>a.yap()}) : h("button",{type:"button",class:"kl-kilit",onclick:()=>kilitli(a)},ik("kilit",15),h("span",null,temiz(A.CLINIC_RANKS[a.rk].t)))); }) : [];
  if(E1.length||ek.length) X.push(bolumBas("Ekipman",h("span",{class:"soluk"},`${E1.filter(q=>q.D.n).length+(ek.length?Object.keys(c.recUp||{}).length:0)} / ${E1.length+ek.length}`)), serit("esya",...E1.map(kart),...ek));
  /* oda gücü: hız, kalite, sorumlu */
  if(otm){ const g=(k,ikon,renk,ad,acikl)=>{ const l=A.upLv(id,k), en=A.UP_DEF[k].max, a=L.find(q=>q.k===(k==="spd"?"hz:":"ql:")+id); return h("div",{class:"kl-guc r-"+renk}, h("span",{class:"ikon-kare"},ik(ikon,24)), h("b",null,ad), seviyeNok(l,en), h("small",null,l>=en?"En üst seviye":a&&a.kazanc>0?`+${fmt(a.kazanc)}/saat`:acikl), l>=en?h("span",{class:"kl-tam"},ik("tik",16),"Tamam"):fiyatTb(A.upCost(id,k),{ad:`${ad} yükselt`,tikla:()=>odaYukselt(id,k)})); };
    const m=A.hasMgr(id); X.push(bolumBas("Odanın gücü"), h("div",{class:"kl-gucler"}, g("spd","kl-hiz","mavi","Hız",YAN_HIZ[id]||"Tedavi süresi kısalır"), g("qual","yildiz","sari","Kalite","Gelir artar"), h("div",{class:"kl-guc r-mor"}, h("span",{class:"ikon-kare"},ik("kl-sorumlu",24)), h("b",null,"Sorumlu"), h("small",null,m?"Geliri kendi topluyor":"Geliri kendi toplar"), m?h("span",{class:"kl-tam"},ik("tik",16),"Görevde"):fiyatTb(A.mgrCost(),{ad:"Sorumlu ata",tikla:()=>sorumluAta(id)})))); }
  /* ekip */
  const gorev=id==="steri"?["steril"]:id==="reception"?["sekreter","cayci","temizlik"]:A.STAFF_DEPTS.some(d=>d[0]===id)?["hekim","asistan"]:[]; const ac=gorev.find(r=>A.staffOf(r).length<A.STAFF_ROLES[r].max&&!kisi.some(p=>p.role===r))||null;
  if(kisi.length||ac) X.push(bolumBas("Ekip"), h("div",{class:"kl-yuzler"}, kisi.map(p=>h("button",{type:"button",class:"kl-yuz",onclick:()=>{ titres("sec"); kisiKutu(p.id); }}, kisiYuz(p,58), h("b",null,p.name.split(" ")[0]), seviyeNok(p.lv))), ac?h("button",{type:"button",class:"kl-yuz ekle",onclick:()=>{ titres("sec"); iseAlKutu(ac,id); }}, h("span",{class:"kl-arti"},ik("arti",26)), h("b",null,A.STAFF_ROLES[ac].t), h("small",null,"İşe al")):null));
  /* Ekip odası: personel eğitimi buradan da açılır */
  if(id==="rest"){ const T=A.staffList().slice().sort((a,b)=>(a.lv>=5)-(b.lv>=5)||(b.q||0)/(A.staffTrainNeed(b)||1)-(a.q||0)/(A.staffTrainNeed(a)||1)||a.lv-b.lv); X.push(bolumBas("Personel eğitimi",T.length?h("span",{class:"soluk"},`${T.filter(p=>p.lv>=5).length} / ${T.length} usta`):null));
    X.push(T.length? h("div",{class:"kl-kisiler"},T.map(p=>{ const need=A.staffTrainNeed(p), n=p.q||0, son=p.lv>=5; return h("div",{class:"kl-kisi","data-egit":p.id}, h("button",{type:"button",class:"kl-kisi-u",onclick:()=>{ titres("sec"); kisiKutu(p.id); }}, kisiYuz(p,64), h("span",{class:"orta"},h("b",null,p.name),h("small",null,A.STAFF_ROLES[p.role].t+(p.dept?` · ${bolumAdi(p.dept)}`:"")))), son? h("span",{class:"kl-egit tam"},halka({boy:52,kalin:5,oran:1,renk:"var(--t-sari)",ic:ik("yildiz",22)}),h("small",null,"Usta")) : h("button",{type:"button",class:"kl-egit","aria-label":`${p.name}, eğitim ${n}/${need}`,onclick:()=>egit(p.id)}, halka({boy:52,kalin:5,oran:need?n/need:0,renk:"var(--t-mor)",ic:ik("kitap",22)}), h("small",null,`${n}/${need}`)), h("span",{class:"kl-kisi-n"},seviyeNok(p.lv))); }))
      : h("p",{class:"soluk kl-bos"},"Henüz çalışanın yok. İşe aldığın kişiler burada eğitim alır.")); }
  /* görünüm: duvar rengi ve zemin */
  const rk=(c.roomColors||{})[id]||null, zm=(c.floorStyle||{})[id]||(id==="reception"||id==="rest"?"parke":"karo");
  X.push(bolumBas("Görünüm",h("span",{class:"soluk kl-jt"},res("jeton",18,"jeton"),"50")), h("div",{class:"kl-renkler"}, h("button",{type:"button",class:"kl-renk oz"+(rk?"":" on"),"aria-label":"Varsayılan renk",onclick:()=>odaRenk(id,null)},ik("yeniden",20)), A.ROOM_COLORS.map(q=>h("button",{type:"button",class:"kl-renk"+(rk===q[1]?" on":""),style:{background:q[1]},"aria-label":q[0],title:q[0],onclick:()=>odaRenk(id,q[1])},rk===q[1]?ik("tik",20):null))),
    h("div",{class:"kl-zeminler"}, Object.keys(A.FLOOR_STYLES).map(f=>h("button",{type:"button",class:"kl-zemin z-"+f+(zm===f?" on":""),onclick:()=>odaZemin(id,f)},h("i"),h("span",null,({karo:"Karo",parke:"Parke",mermer:"Mermer",hali:"Halı"})[f]||temiz(A.FLOOR_STYLES[f].t))))));
  return X; }
/* tek sarı düğmeli öneri kartı */
function oneri(a,bas){ const yeter=para()>=a.bedel, eksik=a.bedel-para(); const dg=!a.acik? tb({t:"Soru çöz",ik:"oyna",renk:"sari",tikla:()=>A.start("quiz",{mods:kilitKonu(a)||null})}) : yeter? tb({t:fmt(a.bedel),ikR:"jeton",renk:"sari",ad:`${a.t}, ${fmt(a.bedel)} jeton`,tikla:()=>a.yap()}) : tb({t:"Oyna",ik:"oyna",renk:"sari",tikla:()=>A.start("quiz",{mods:null})});
  return h("div",{class:"kl-oneri"}, kartResmi(a.im,64,a), h("div",{class:"orta"}, h("small",{class:"kl-ot"},bas||"Sıradaki en iyi adım"), h("b",null,a.t), h("span",{class:"kl-oa"},!a.acik?kilitYazi(a):yeter?([a.it?a.sevAd:"",saatYazi(a.kazanc)].filter(Boolean).join(" · ")||a.alt):`${fmt(eksik)} jeton daha gerekli`)), dg); }
function odaRenk(id,hex){ const c=C_(); c.roomColors=c.roomColors||{}; if((c.roomColors[id]||null)===hex) return; if(hex===null){ delete c.roomColors[id]; kaydet(); } else { if(A.S.coins<50&&para()<50) return yetmedi(50); if(!harca(50)) return; c.roomColors[id]=hex; kaydet(); } ses("up"); kamSakla(); ciz(); sonra(0,odaYeri(id),hex?"Yeni renk":"Eski renk","yeni"); }
function odaZemin(id,f){ const c=C_(); c.floorStyle=c.floorStyle||{}; if(c.floorStyle[id]===f) return; c.floorStyle[id]=f; A.save(); titres("hafif"); kamSakla(); ciz(); sonra(0,odaYeri(id),({karo:"Karo zemin",parke:"Parke zemin",mermer:"Mermer zemin",hali:"Halı zemin"})[f],"toz"); }
/* sahnede bir yere dokunuldu */
function sahneDokun(id,esya){ if(MOD||!ekranda()) return; if(id){ titres("sec"); odaSayfa(id,esya); } else if(SAYFA_ODA) SAYFA_ODA.kapat(); }

/* ------------------------------------------------------------------ */
/* GELİŞTİR                                                             */
/* ------------------------------------------------------------------ */
let SUZ="al";                                       // son seçilen süzgeç
function gelistir(bolum){
  if(MOD||!ekranda()) return; bolum=bolum||"ana"; if(SAYFA_ODA) SAYFA_ODA.kapat(); if(EKP) EKP.kapat(); if(GEL){ GEL.git(bolum); return; }
  const BAS={ana:["Geliştir","kl-gelistir","tea"],insaat:["İnşaat","sehir","sari"],arsa:["Arsa","kl-arsa","yesil"],tesis:["Tesisler","kl-tesis","mercan"],arastirma:["Araştırma","kl-ar","mor"]}, IC={ana:gelAna,insaat:gelInsaat,arsa:gelArsa,tesis:gelTesis,arastirma:gelArastirma};
  const s=klSayfa({baslik:BAS[bolum][0],im:BAS[bolum][1],renk:BAS[bolum][2],sinif:"kl-uzun",kapaninca:()=>{ GEL=null; if(s.geriSil) s.geriSil(); if(ekranda()) tazele(); }}); s.yer=bolum; GEL=s; let geriSil=null;
  /* alt sayfada başlığın solunda geri düğmesi durur; telefonun geri tuşu da önce ana sayfaya döner */
  const im=s.kart.querySelector(".alt-bas .ikon-kare"), gb=yd("geri","Geri",()=>s.git("ana"),{b:24}); gb.hidden=true; s.kart.querySelector(".alt-bas").prepend(gb);
  s.git=b=>{ const eski=s.yer; s.yer=b; s.hepsi=false; if(geriSil){ geriSil(); geriSil=null; } if(b!=="ana"&&eski==="ana"&&s.acildi) geriSil=U.geri(()=>{ geriSil=null; s.git("ana"); }); s.acildi=true; s.geriSil=()=>{ if(geriSil) geriSil(); geriSil=null; }; s.baslik(BAS[b][0]); gb.hidden=b==="ana"; im.hidden=b!=="ana"; s.doldur(IC[b](s)); s.ic.scrollTop=0; const o=s.ic.querySelector(".kl-odak"); if(o) requestAnimationFrame(()=>{ s.ic.scrollTop=Math.max(0,o.offsetTop-s.ic.clientHeight/2+o.offsetHeight/2); }); if(!az()){ s.ic.classList.remove("gir"); void s.ic.offsetWidth; s.ic.classList.add("gir"); } };
  s.yenile=()=>{ if(s.acik) s.tazele(()=>IC[s.yer](s)); }; s.git(bolum); }
/* ana sayfa: dört büyük kapı ve alınabilecekler */
function gelAna(s){
  const k=kat(), top=A.CLINIC_BUILDS.length, X=[], ins=adaylar().find(a=>a.tur==="insaat"), ar=adaylar().find(a=>a.tur==="arsa"), arL=adaylar().filter(a=>a.tur==="arastirma"), tsL=A.S.facExp?A.FAC.filter(F=>A.facLv(F.id)).length:0;
  const kapi=(yer,im,renk,ad,alt,oran,hazir)=>h("button",{type:"button",class:"kl-kapi r-"+renk,onclick:()=>{ titres("sec"); s.git(yer); }}, h("span",{class:"kl-kapi-r"},im), h("b",null,ad), h("small",null,alt), oran!=null?cubuk(oran):null, hazir?h("i",{class:"nokta bos"}):null);
  X.push(h("div",{class:"kl-kapilar"}, kapi("insaat",kartResmi("klinik:"+Math.max(1,Math.min(top,k+1)),72),"sari","İnşaat",ins?`${k}/${top} kademe`:"Tamamlandı",k/top,ins&&ins.acik&&ins.bedel<=para()), kapi("arsa",res("kl:arazi",72,"kl-arsa"),"yesil","Arsa",arsaNo()<0?"Henüz yok":`${arsaNo()+1}. büyüklük`,(arsaNo()+1)/A.CLINIC_LANDS.length,ar&&ar.acik&&ar.bedel<=para()),
    kapi("tesis",res("kl:tesis",72,"kl-tesis"),"mercan","Tesisler",k<3?"3. kademede":A.S.facExp?`${tsL}/${A.FAC.length} tesis`:"Alan aç",A.S.facExp?tsL/A.FAC.length:0,A.S.facExp&&A.FAC.some(F=>{ const r=(dene(()=>A.facState(F.id),null)||{}).ready; return r&&r!=="coin"; })), kapi("arastirma",res("kl:arastirma",72,"kl-ar"),"mor","Araştırma",`${A.RES_BRANCHES.reduce((n,B)=>n+A.resLv(B.id),0)}/${A.RES_BRANCHES.length*4} buluş`,A.RES_BRANCHES.reduce((n,B)=>n+A.resLv(B.id),0)/(A.RES_BRANCHES.length*4),arL.some(a=>a.acik&&a.bedel<=para()))));
  if(!binaVar()){ const a=adimBul(); if(a) X.push(oneri(a,"Buradan başla")); return X; }
  const L=adaylar().filter(a=>["insaat","arsa","hiz"].indexOf(a.tur)<0), pr=para(), al=tekle(degerSira(L.filter(a=>a.acik&&a.bedel<=pr),pr)), yak=tekle(L.filter(a=>!(a.acik&&a.bedel<=pr)&&!a.odaYok).sort((x,y)=>(x.acik?0:1)-(y.acik?0:1)||x.bedel-y.bedel));
  if(SUZ==="al"&&!al.length) SUZ="yak"; const hap=(id,t,n)=>h("button",{type:"button",class:"kl-hap"+(SUZ===id?" on":""),"aria-pressed":SUZ===id?"true":"false",onclick:()=>{ if(SUZ===id) return; titres("sec"); SUZ=id; s.yenile(); }},t,n?h("i",null,n>9?"9+":n):null);
  X.push(h("div",{class:"kl-haplar",role:"group","aria-label":"Süzgeç"},hap("al","Alabildiklerim",al.length),hap("yak","Yakında",0),hap("bolum","Bölümler",0)));
  if(SUZ==="bolum"){ X.push(h("div",{class:"kl-odalar"}, odalar().filter(q=>A.ROOM_DEF[q.id]).sort((a,b)=>A.ROOM_DEF[a.id].tier-A.ROOM_DEF[b.id].tier).map(q=>{ const v=odaVar(q.id), n=al.filter(a=>a.oda===q.id).length; return h("button",{type:"button",class:"kl-oda"+(v?"":" kilitli"),onclick:()=>{ titres("sec"); if(!v){ bildir(`${A.ROOM_DEF[q.id].tier}. inşaat kademesinde açılır`,{im:"kilit"}); return; } s.kapat(); odaSayfa(q.id); }}, h("span",{class:"kl-oda-r r-"+(ODA_RENK[q.id]||"tea")}, v?kartResmi("oda:"+q.id,150):ik("kilit",26)), h("b",null,odaKisa(q.id)), h("small",null,v?(n?`${n} yenilik hazır`:"Her şey yolunda"):`${A.ROOM_DEF[q.id].tier}. kademe`), n?h("i",{class:"nokta"},n):null); }))); return X; }
  const G=(SUZ==="al"?al:yak), ilk=G.slice(0,s.hepsi?60:6); X.push(ilk.length? h("div",{class:"kl-izgara"},ilk.map(a=>urun(a))) : h("p",{class:"soluk kl-bos"},"Şimdilik alınacak bir şey yok."));
  if(!s.hepsi&&G.length>6) X.push(tb({t:`Kalan ${G.length-6} seçeneği göster`,renk:"beyaz",gen:true,tikla:()=>{ s.hepsi=true; s.yenile(); }})); return X; }
/* inşaat yolu: on bir basamak */
function gelInsaat(s){
  const k=kat(), n=A.CLINIC_BUILDS.length, S=A.S, X=[]; X.push(h("div",{class:"kl-yol"}, A.CLINIC_BUILDS.map((b,i)=>{ const bit=i<k, su=i===k, xp=S.xp<b.xp, yeter=para()>=b.price, kz=su&&k?kurKazanci():0;
    const yan=bit? h("span",{class:"kl-tam"},ik("tik",18),"Bitti") : su? (arsaNo()<0? tb({t:"Önce arsa al",renk:"sari",boy:"k",tikla:()=>s.git("arsa")}) : xp? h("button",{type:"button",class:"kl-kilit",onclick:()=>kilitli({t:KADEME[i+1],im:"klinik:"+(i+1),xp:b.xp})},ik("kilit",15),h("span",null,`${fmt(b.xp-S.xp)} XP daha`)) : tb({t:yeter?`Kur · ${fmt(b.price)}`:`${fmt(b.price-para())} eksik`,ikR:"jeton",ib:22,renk:yeter?"sari":"beyaz",tikla:()=>insaatYap()})) : h("span",{class:"kl-fy"},res("jeton",18,"jeton"),fmt(b.price));
    return h("div",{class:"kl-basamak"+(bit?" bitti":su?" kl-odak simdi":" ileride")}, h("span",{class:"kl-bas-r"},kartResmi("klinik:"+(i+1),su?104:76),h("i",{class:"kl-no"},bit?ik("tik",16):String(i+1))), h("div",{class:"orta"}, h("b",null,KADEME[i+1]||b.t), h("small",null,KADEME_AC[i+1]||""), kz>0?h("em",null,`+${fmt(kz)}/saat`):null, su?h("div",{class:"kl-bas-d"},yan):null), su?null:yan); })), k>=n?h("p",{class:"soluk kl-bos"},"Bütün kademeler tamam. Kliniğin artık bir ağız ve diş sağlığı merkezi."):null); return X.filter(Boolean); }
/* arsalar */
function gelArsa(s){ const a=arsaNo(), S=A.S; return [h("p",{class:"soluk"},"Büyük arsa daha geniş bir klinik ve daha yüksek gelir demek. Eskisinin bedeli yeni arsadan düşülür."), h("div",{class:"kl-arsalar"}, A.CLINIC_LANDS.map((L,i)=>{ const bedel=L.price-(a>=0?A.CLINIC_LANDS[a].price:0), sn=i===a+1, xp=S.xp<L.xp, kz=i>a&&kat()&&a>=0?arsaKazanci(i):0, yeter=para()>=bedel;
    return h("div",{class:"kl-arsa"+(i===a?" kl-odak burada":i<a?" gecti":"")}, h("span",{class:"r"},h("img",{src:A.CLINIC_ART[L.art],alt:"",loading:"lazy",draggable:"false"})), h("div",{class:"kl-arsa-y"}, h("b",null,ARSA_AD()[i]), h("small",null,`${fmt(L.area)} m²${kz>0?` · +${fmt(kz)}/saat`:""}`), i<=a? h("span",{class:"kl-tam"},ik("tik",16),i===a?"Şu an buradasın":"Geçildi") : xp? h("button",{type:"button",class:"kl-kilit",onclick:()=>kilitli({t:ARSA_AD()[i],im:"klinik:0",xp:L.xp})},ik("kilit",15),h("span",null,`${fmt(L.xp-S.xp)} XP daha`)) : tb({t:fmt(bedel),ikR:"jeton",ib:20,boy:"k",renk:sn&&yeter?"sari":yeter?"":"beyaz",ad:`${ARSA_AD()[i]}, ${fmt(bedel)} jeton`,tikla:()=>arsaOnay(i,bedel)}))); }))]; }
function arsaOnay(i,bedel){ if(arsaNo()<0||para()<bedel) return arsaAl(i); kutu({im:h("div",{class:"kl-kb kl-kb-g"},h("img",{src:A.CLINIC_ART[A.CLINIC_LANDS[i].art],alt:""})),kapanir:true,sinif:"kl-kutu",baslik:ARSA_AD()[i],metin:`Kliniğin ${fmt(bedel)} jetona buraya taşınsın mı? Odaların ve ekipmanların seninle gelir.`,dugmeler:[{t:"Taşı",renk:"sari",tikla:()=>arsaAl(i)},{t:"Vazgeç",renk:"beyaz"}]}); }
/* tesisler */
const TESIS_AC={enerji:"Gelire kalıcı katkı verir, fazla elektriği satıp jeton biriktirir.",kompresor:"Ünitelere basınçlı hava verir, gelirini sürekli artırır.",su:"Ünit suyunu arıtır, gelirini sürekli artırır.",atik:"Tıbbi atığı güvenle bertaraf eder, hizmetinden jeton biriktirir.",otopark:"Daha çok hasta bekleyebilir; günlük hasta sınırın da büyür.",ambulans:"Daha çok acil hasta gelir ve daha çok kazandırır.",turizm:"Yurt dışından özel hastalar gelir. Zor vakayı doğru çözersen iki kat jeton alırsın."};
const tesisAc=F=>F.art||!TESIS_AC[F.id]? temiz(F.d).split(". ").slice(0,2).join(". ").replace(/\.?$/,".") : TESIS_AC[F.id];
const TESIS_IS={coin:"Topla",maint:"Bakım yap",scan:"Çekim yap",vip:"Hastayı al"};
function tesisDurum(F){ const l=A.facLv(F.id); if(!l) return null; const st=dene(()=>A.facState(F.id),{})||{}; return {l,st,a:st.amount||0,is:st.ready||null}; }
function gelTesis(s){ const S=A.S, k=kat(), X=[]; if(!S.facExp){ const F=A.facCityInfo(), yeter=para()>=F.cost; X.push(h("div",{class:"kl-tanit r-mercan"}, res("kl:tesis",150,"kl-tesis"), h("h3",{class:"bas1"},temiz(F.t)), h("p",{class:"soluk"},"Kliniğin yanına enerji, su, otopark gibi tesisler kurarsın. Her biri ek gelir ya da kolaylık sağlar."), k<3? h("span",{class:"kl-kilit"},ik("kilit",16),h("span",null,"3. inşaat kademesinde açılır")) : tb({t:yeter?`Alanı aç · ${fmt(F.cost)}`:`${fmt(F.cost-para())} jeton eksik`,ikR:"jeton",renk:yeter?"sari":"beyaz",boy:"b",tikla:()=>araziGenislet()})), h("div",{class:"kl-onizle"},A.FAC.map(q=>h("div",null,h("span",{class:"kl-urun-r r-mercan"},kartResmi("tesis:"+q.id+":1",78)),h("small",null,q.t))))); return X; }
  X.push(h("div",{class:"kl-izgara"}, A.FAC.map(F=>{ const l=A.facLv(F.id), D=tesisDurum(F), a=adaylar().find(q=>q.k==="te:"+F.id); return h("div",{class:"kl-urun"+(l?" var":a&&a.acik?"":" kilitli")}, h("button",{type:"button",class:"kl-urun-u",onclick:()=>{ titres("sec"); tesisSayfa(F.id); }}, h("span",{class:"kl-urun-r genis r-mercan"},kartResmi("tesis:"+F.id+":"+Math.max(1,l),108)), h("b",null,F.t), l?seviyeNok(l,3):h("small",null,"Kurulmadı")), h("span",{class:"kl-art"+(D&&D.is==="coin"?"":a&&a.acik&&a.kazanc>0?"":" bos")},D&&D.is==="coin"?`${fmt(D.a)} jeton hazır`:a&&a.acik&&a.kazanc>0?`+${fmt(a.kazanc)}/saat`:""), D&&D.is? tb({t:TESIS_IS[D.is]||"İlgilen",renk:"yesil",boy:"k",tikla:()=>tesisIs(F.id)}) : !a? h("span",{class:"kl-tam"},ik("tik",16),"En iyisi") : a.acik? fiyatTb(a.bedel,{tikla:()=>tesisKur(F.id)}) : h("button",{type:"button",class:"kl-kilit",onclick:()=>kilitli(a)},ik("kilit",15),h("span",null,kilitYazi(a).replace(" seviyesinde","")))); }))); return X; }
/* tesisin hazır işi: üretim toplama, bakım, özel hasta ya da çekim (eski facilityAction) */
function tesisIs(id){ const st=dene(()=>A.facState(id),{})||{}; if(st.ready==="coin"){ if(A.clinicDailyLeft()<=0){ kasaSayfa(); return; } const n=tesisAl(id); if(!n) return; kaydet(); ses("coin"); hudJeton(); const K=sahne(), p=K&&tesisYeri(K,id); if(p) parilti({x:p.x,y:1.6,z:p.z},`+${fmt(n)}`,"para"); else titres("odul"); if(U.jetonUc) U.jetonUc(innerWidth/2,innerHeight*.5,8); if(GEL) GEL.yenile(); tazele(); return; }
  if(GEL) GEL.kapat(); tesisUc(id); A.facilityAction(id,()=>{ adayBos(); canliTazele(); }); }
function tesisSayfa(id){ const F=A.FAC_BY[id]; if(!F||MOD) return; if(SAYFA_ODA) SAYFA_ODA.kapat(true); if(!A.S.facExp) return gelistir("tesis"); const l=A.facLv(id), D=tesisDurum(F), a=adaylar().find(q=>q.k==="te:"+id); if(l&&!GEL) tesisUc(id); const dg=[]; if(D&&D.is) dg.push({t:D.is==="coin"?`${fmt(D.a)} jetonu topla`:TESIS_IS[D.is]||"İlgilen",renk:"sari",tikla:()=>tesisIs(id)});
  if(a) dg.push({t:a.acik?`${l?`${l+1}. seviye`:"Kur"} · ${fmt(a.bedel)}`:kilitYazi(a),ikR:a.acik?"jeton":null,ik:a.acik?null:"kilit",ib:20,renk:D&&D.is?"beyaz":a.acik?"sari":"beyaz",tikla:()=>a.acik?tesisKur(id):kilitli(a)}); const m=dene(()=>A.facStatusText(id),"")||"";
  kutu({im:h("div",{class:"kl-kb r-mercan"},kartResmi("tesis:"+id+":"+Math.max(1,l),148)),kapanir:true,sinif:"kl-kutu",baslik:F.t,metin:tesisAc(F),ic:l?h("div",{class:"kl-satlar"},h("div",{class:"kl-sat"},ik("yildiz",18),h("span",null,"Seviye"),h("b",null,`${l} / 3`)),h("div",{class:"kl-sat"},ik("saat",18),h("span",null,"Durum"),h("b",null,temiz(m)||"Çalışıyor"))):null,dugmeler:dg}); }
/* araştırma: beş dal, her dalda dört buluş */
const DAL_IK={rad:"galeri",endo:"dis",perio:"dis",cer:"stetoskop",prot:"kl-ar",ster:"kl-supurge"};
function gelArastirma(s){ const X=[h("p",{class:"soluk"},"Bir alandan soru çözdükçe araştırma puanı birikir. Buluşlar bütün kliniği güçlendirir.")];
  X.push(h("div",{class:"kl-dallar"}, A.RES_BRANCHES.map(B=>{ const lv=A.resLv(B.id), N=A.RES_NODES[B.id], n=A.resNext(B.id), rp=A.resRP(B.id), tam=n&&rp>=n.rp, yeter=n&&para()>=n.c;
    return h("div",{class:"kl-dal",style:{"--dr":B.col}}, h("div",{class:"satir"}, h("span",{class:"ikon-kare"},ik(DAL_IK[B.id]||"kl-ar",24)), h("div",{class:"orta"}, h("b",{class:"kl-sb"},temiz(B.t)), h("span",{class:"soluk"},n?`${rp} / ${n.rp} puan`:"Dal tamamlandı")), h("span",{class:"kl-tuplar","aria-label":`${lv} / ${N.length} buluş`},N.map((x,i)=>h("i",{class:i<lv?"on":""})))),
      n?h("div",{class:"kl-dal-a"}, h("div",{class:"orta"},h("b",null,n.t),h("small",null,temiz(n.d)),cubuk(Math.min(1,rp/n.rp))), !tam? tb({t:"Soru çöz",ik:"oyna",ib:18,boy:"k",renk:"mor",tikla:()=>A.start("quiz",{mods:B.mods})}) : fiyatTb(n.c,{ad:`${n.t} araştır`,tikla:()=>arastir(B.id)})):null); }))); return X; }

/* ------------------------------------------------------------------ */
/* EKİP                                                                 */
/* ------------------------------------------------------------------ */
const ROL_AC={hekim:"Hastaları tedavi eder. Bölümü hızlanır, geliri artar.",asistan:"Hekime yardım eder. Bölümü hızlanır.",sekreter:"Kayıt ve ödemeyi hızlandırır.",steril:"Aletleri hazırlar, itibarı yükseltir.",temizlik:"Kliniği temiz tutar.",cayci:"Bekleyenlere ikram eder, hastalar daha sabırlı olur."};
const ROL_RENK={hekim:"tea",asistan:"yesil",sekreter:"mavi",steril:"mor",temizlik:"sari",cayci:"mercan"};
const yuzSeed=p=>{ const n=(p.name||"x").length*3, L=A.staffList().filter(q=>q.dept===p.dept&&q.role===p.role); return n+Math.max(0,L.indexOf(p)); };
const kisiYuz=(p,px)=>h("span",{class:"kl-yuz-r r-"+(ROL_RENK[p.role]||"tea"),style:{width:px+"px",height:px+"px"}},kartResmi(`kisi:${p.role}:${yuzSeed(p)}`,px));
/* bir kişinin bugünkü net etkisi: kadroda yokmuş gibi hesaplanan fark */
const kisiEtki=p=>-netFark(()=>{ const c=C_(), L=c.staff; c.staff=L.filter(q=>q.id!==p.id); return ()=>{ c.staff=L; }; });
const etkiYazi=n=>n>0?`+${fmt(n)}/saat`:n<0?`${fmt(-n)}/saat gider`:"Gelire etkisi yok";
const bolumAdi=id=>id?odaKisa(id):"";
function ekip(vurgu){
  if(MOD||!ekranda()) return; if(!binaVar()){ titres("yanlis"); bildir("Önce ilk muayene odanı aç",{im:"kilit"}); return; } if(SAYFA_ODA) SAYFA_ODA.kapat(); if(GEL) GEL.kapat(); if(EKP) return;
  const s=klSayfa({baslik:"Ekip",im:"insanlar",renk:"tea",sinif:"kl-uzun",kapaninca:()=>{ EKP=null; if(ekranda()) tazele(); }}); EKP=s; s.yenile=()=>{ if(s.acik) s.tazele(()=>ekipIc(s)); }; s.doldur(ekipIc(s)); if(vurgu) requestAnimationFrame(()=>{ const e=s.ic.querySelector(`[data-rol="${vurgu}"]`); if(e) e.scrollIntoView({block:"center"}); }); }
function ekipIc(s){
  const L=A.staffList(), kir=A.clinicDirt(), X=[]; const katki=A.staffIncomeBonus(), maas=A.staffPayPerHour();
  if(L.length) X.push(h("div",{class:"kl-uclu"}, h("div",null,h("b",null,String(L.length)),h("small",null,"kişi")), h("div",null,h("b",null,`+%${katki}`),h("small",null,"gelir")), h("div",null,h("b",null,fmt(maas)),h("small",null,"maaş/saat"))));
  /* temizlik */
  X.push(h("button",{type:"button",class:"kart kl-temiz satir",onclick:()=>{ titres("sec"); temizlik(); }}, h("span",{class:"ikon-kare r-"+(kir>=60?"mercan":kir>=35?"sari":"yesil")},ik("kl-supurge",26)), h("span",{class:"orta"},h("b",{class:"kl-sb"},kir<20?"Klinik pırıl pırıl":kir<45?"Klinik temiz":kir<70?"Klinik kirleniyor":"Klinik çok kirli"),cubuk(1-kir/100,kir>=60?"mercan":kir>=35?"sari":"yesil")), kir>=10?h("span",{class:"kl-hap on"},"Temizlet"):h("span",{class:"kl-tam"},ik("tik",16),"%"+Math.round(100-kir))));
  if(L.length) X.push(bolumBas("Çalışanlar"), h("div",{class:"kl-kisiler"},L.slice().sort((a,b)=>b.lv-a.lv).map(p=>{ const R=A.STAFF_ROLES[p.role], need=A.staffTrainNeed(p), q=p.q||0, e=kisiEtki(p); return h("div",{class:"kl-kisi"}, h("button",{type:"button",class:"kl-kisi-u",onclick:()=>{ titres("sec"); kisiKutu(p.id); }}, kisiYuz(p,64), h("span",{class:"orta"},h("b",null,p.name),h("small",null,R.t+(R.dept&&p.dept?` · ${bolumAdi(p.dept)}`:R.dept?" · Bölüm seç":"")),h("em",{class:e>0?"":"n"},etkiYazi(e)))), p.lv<5? h("button",{type:"button",class:"kl-egit","aria-label":`${p.name}, eğitim ${q}/${need}`,onclick:()=>egit(p.id)}, halka({boy:52,kalin:5,oran:need?q/need:0,renk:"var(--t-mor)",ic:ik("kitap",22)}), h("small",null,`${q}/${need}`)) : h("span",{class:"kl-egit tam"},halka({boy:52,kalin:5,oran:1,renk:"var(--t-sari)",ic:ik("yildiz",22)}),h("small",null,"Usta")), h("span",{class:"kl-kisi-n"},seviyeNok(p.lv))); })));
  X.push(bolumBas(L.length?"İşe al":"İlk çalışanını seç"), h("div",{class:"kl-izgara"}, Object.keys(A.STAFF_ROLES).map(r=>{ const R=A.STAFF_ROLES[r], n=A.staffOf(r).length, dolu=n>=R.max, b=A.staffCost(r), k=dolu?0:personelKazanci(r), tm=r==="sekreter"||r==="cayci"||r==="steril"||r==="temizlik"; return h("div",{class:"kl-urun"+(dolu?" var":""),"data-rol":r}, h("button",{type:"button",class:"kl-urun-u",onclick:()=>{ titres("sec"); iseAlKutu(r); }}, h("span",{class:"kl-urun-r kisi r-"+ROL_RENK[r]},kartResmi(`kisi:${r}:${(n+1)*7+r.length}`,96),h("em",null,`${n}/${R.max}`)), h("b",null,R.t), h("small",{class:"ac"},ROL_AC[r])), h("span",{class:"kl-art"+(k>0?"":dolu||k===0?" bos":" n")},dolu?"":k>0?`+${fmt(k)}/saat`:k<0?`${fmt(-k)}/saat gider`:tm?"":""), dolu?h("span",{class:"kl-tam"},ik("tik",16),"Kadro dolu"):fiyatTb(b,{ad:`${R.t} işe al, ${fmt(b)} jeton`,tikla:()=>iseAl(r)})); }))); return X; }
/* işe almadan önce: ne katar, ne kadar maaş alır, net sonucu ne olur */
function iseAlKutu(rol,dept){ const R=A.STAFF_ROLES[rol], b=A.staffCost(rol), n=A.staffOf(rol).length, dolu=n>=R.max, k=personelKazanci(rol,dept); if(dolu){ bildir(`${R.t} kadrosu dolu`); return; }
  kutu({im:h("div",{class:"kl-kb r-"+ROL_RENK[rol]},kartResmi(`kisi:${rol}:${(n+1)*7+rol.length}`,132)),kapanir:true,sinif:"kl-kutu",baslik:R.t+" işe al",metin:ROL_AC[rol],ic:h("div",{class:"kl-satlar"}, h("div",{class:"kl-sat"},ik("jeton",18),h("span",null,"Maaş"),h("b",null,`${fmt(R.pay)}/saat`)), R.dept?h("div",{class:"kl-sat"},ik("bina",18),h("span",null,"Bölüm"),h("b",null,bolumAdi(dept||bosBolum(rol))||"Sonra seçilir")):null, h("div",{class:"kl-sat"},ik("yukari",18),h("span",null,"Net sonuç"),h("b",{class:k<0?"kotu":"iyi"},etkiYazi(k)))),
    dugmeler:[{t:`İşe al · ${fmt(b)}`,ikR:"jeton",renk:"sari",ad:`İşe al, ${fmt(b)} jeton`,tikla:()=>iseAl(rol,dept)},{t:"Vazgeç",renk:"beyaz"}]}); }
/* kişi kartı: bölüm, eğitim, işten çıkarma */
function kisiKutu(id){ const p=A.staffList().find(q=>q.id===id); if(!p) return; const R=A.STAFF_ROLES[p.role], need=A.staffTrainNeed(p), q=p.q||0; let K=null;
  const bl=R.dept? h("div",{class:"kl-haplar sar"}, A.STAFF_DEPTS.filter(d=>A.roomUnlockedId(d[0])).map(d=>h("button",{type:"button",class:"kl-hap"+(p.dept===d[0]?" on":""),onclick:e=>{ if(p.dept===d[0]) return; titres("sec"); p.dept=d[0]; kaydet(); adayBos(); e.currentTarget.parentNode.querySelectorAll(".kl-hap").forEach(b=>b.classList.toggle("on",b===e.currentTarget)); K.degisti=true; }},bolumAdi(d[0])))) : null;
  K=kutu({im:h("div",{class:"kl-kb r-"+(ROL_RENK[p.role]||"tea")},kartResmi(`kisi:${p.role}:${yuzSeed(p)}`,132)),kapanir:true,sinif:"kl-kutu",baslik:p.name,metin:`${R.t} · ${A.STAFF_LV_NAMES[p.lv]}`,ic:h("div",null,h("div",{style:{textAlign:"center",margin:"-4px 0 10px"}},seviyeNok(p.lv)),bl,h("div",{class:"kl-satlar"},h("div",{class:"kl-sat"},ik("jeton",18),h("span",null,"Maaş"),h("b",null,`${fmt(R.pay*(1+(p.lv-1)*.45))}/saat`)),h("div",{class:"kl-sat"},ik("yukari",18),h("span",null,"Net sonuç"),h("b",null,etkiYazi(kisiEtki(p)))))),
    dugmeler:p.lv<5?[{t:`Eğit · ${need-q} doğru cevap`,ik:"kitap",renk:"sari",tikla:()=>egit(id)}]:[],kapaninca:()=>{ if(K&&K.degisti){ kamSakla(); ciz(); if(SAYFA_ODA) SAYFA_ODA.yenile(); if(EKP) EKP.yenile(); } }});
  K.kart.append(h("button",{type:"button",class:"kl-yazi-d",onclick:()=>{ K.kapat(); kutu({im:"uyari",renk:"mercan",kapanir:true,baslik:`${p.name} ayrılsın mı?`,metin:"Eğitim ilerlemesi silinir, ödediğin jeton geri gelmez.",dugmeler:[{t:"Ekipten çıkar",renk:"mercan",tikla:()=>{ C_().staff=A.staffList().filter(x=>x.id!==id); kaydet(); adayBos(); kamSakla(); ciz(); if(SAYFA_ODA) SAYFA_ODA.yenile(); if(EKP) EKP.yenile(); bildir(`${p.name} ekipten ayrıldı`); }},{t:"Vazgeç",renk:"beyaz"}]}); }},"Ekipten çıkar")); }
/* eğitim: kişinin konusundan soru oyunu açılır (eski staffTrain, onay penceresi olmadan) */
function egit(id){ const p=A.staffList().find(q=>q.id===id); if(!p||p.lv>=5) return; titres("orta"); const a=A.ask; A.ask=(b,m,e,f)=>f(); try{ A.staffTrain(p); } finally{ A.ask=a; } }

/* ------------------------------------------------------------------ */
/* TEMİZLİK                                                             */
/* ------------------------------------------------------------------ */
function temizlik(){ const kir=Math.round(A.clinicDirt()), kay=Math.round((1-A.clinicCleanMult())*100), rol=A.staffOf("temizlik").length; if(kir<5){ bildir("Klinik zaten pırıl pırıl",{im:"yildiz"}); return; }
  kutu({im:h("div",{class:"kl-kb r-"+(kir>=60?"mercan":"sari")},res("kl:supurge",120,"kl-supurge")),kapanir:true,sinif:"kl-kutu",baslik:kir>=60?"Klinik kirlendi":"Kliniği temizle",metin:(kay>0?`Kirli klinik geliri %${kay} düşürüyor. `:"")+"Temizlik kurallarıyla ilgili bir soruyu bilirsen klinik temizlenir."+(rol?"":" Temizlik görevlisi alırsan daha yavaş kirlenir."),ic:cubuk(1-kir/100,kir>=60?"mercan":"sari"),dugmeler:[{t:"Temizle",ik:"kl-supurge",renk:"sari",tikla:()=>A.dirtCleanQuiz(()=>{ adayBos(); if(EKP) EKP.yenile(); kamSakla(); canliTazele(); if(ekranda()) ciz(); })},{t:"Sonra",renk:"beyaz"}]}); }

/* ------------------------------------------------------------------ */
/* HASTALAR                                                             */
/* ------------------------------------------------------------------ */
/* 3B kişi modelinin görünümü tohumdan çıkar: ada (kadın/erkek) ve yaşa uyan ilk tohum seçilir */
const KADIN=new Set("Ayşe Zeynep Elif Fatma Selin Büşra Derya Melek Nur Ece Ayten Giulia Sanne Camille".split(" "));
function hastaTohum(ad,yas,g){ const f=g==="f"||(!g&&KADIN.has(ad)), y=(Number(yas)||30)>=60, r8=s=>(((s+3)*9301+49297+8*7919)%233280)/233280; let n=0; String(ad||"x").split("").forEach(x=>{ n=(n*31+x.charCodeAt(0))%997; });
  for(let i=0;i<240;i++){ const s=n+i; if((r8(s)<.5)===f&&(s%3===2)===y&&s%6!==3) return s; } return n; }
const modAdi=m=>{ const q=A.MODS.find(x=>x.id===m); return q?temiz(q.name):""; };
let HST=null;
function vakaAc(c,son){ if(!c) return; if(HST) HST.kapat(); const K=sahne(), geriK=kameraTut(); if(K&&!az()) K.flyTo({tx:K.recP[0],tz:K.recP[2],dist:K.mob?18:15,pitch:.66},620); setTimeout(()=>A.openCase(c,()=>{ adayBos(); canliTazele(); if(geriK) geriK(); if(son) son(); }),az()?0:260); }
function hastaListe(){ const C=A.casesState(), L=C.q.map(c=>({k:c.id,c,ad:c.name,yas:c.age,sik:temiz(c.complaint),mod:modAdi(c.mod),acil:!!c.urgent,vip:!!c.vip,im:"kisi:"+(c.vip?"turist":"hasta")+":"+hastaTohum(c.name,c.vip?30:c.age,c.g),ac:()=>vakaAc(c)}));
  const u=A.S.daily.consultN||0, bugun=new Date().getDate(), son=()=>canliTazele(); if(u<2&&kat()>=1){ const p=A.CONSULT_CASES[(bugun+u)%A.CONSULT_CASES.length]; if(p) L.push({k:"kons",ad:p.name,yas:p.age,sik:temiz(p.complaint),mod:"Baştan sona vaka",kons:true,im:"kisi:hasta:"+hastaTohum(p.name,p.age),ac:()=>{ if(HST) HST.kapat(); A.openConsultCase(Object.assign({},p,{steps:p.steps.map(q=>Object.assign({},q))}),son); }}); }
  if(dene(()=>A.brCur()==="liman",false)){ const kr=dene(()=>A.brCruiseDay(),false), en=kr?2:1, n=A.S.daily.limanTourN||0; if(n<en){ const p=A.LIMAN_TOUR_CASES[(bugun+n)%A.LIMAN_TOUR_CASES.length]; if(p) L.push({k:"liman",ad:p.name,yas:p.age,sik:temiz(p.complaint),mod:temiz(p.country)||"Turist",vip:true,im:"kisi:turist:"+hastaTohum(p.name,30),ac:()=>{ if(HST) HST.kapat(); A.openLimanTourCase(p,kr?1.5:1,son); }}); } }
  return L; }
function hastalar(){
  if(MOD||!ekranda()) return; if(!binaVar()){ titres("yanlis"); bildir("Önce ilk muayene odanı aç",{im:"kilit"}); return; } if(SAYFA_ODA) SAYFA_ODA.kapat(); if(GEL) GEL.kapat(); if(EKP) EKP.kapat(); if(HST) return;
  const C=A.casesState(), L=hastaListe(), en=A.caseMaxQ(), gn=A.caseDay(); let sec=L.find(x=>x.acil)||L[0]||null; const dk=Math.max(1,Math.ceil((A.CASE_EVERY-(Date.now()-(C.last||0)))/60000));
  const s=HST=klSayfa({baslik:"Hastalar",im:"kalp",renk:"mercan",kapaninca:()=>{ HST=null; if(ekranda()) tazele(); }});
  const ciz2=()=>{ s.doldur( L.length? h("div",{class:"kl-hastalar",role:"radiogroup","aria-label":"Bekleyen hastalar"}, L.map(x=>h("button",{type:"button",class:"kl-hasta"+(x===sec?" on":"")+(x.acil?" acil":""),role:"radio","aria-checked":x===sec?"true":"false",onclick:()=>{ if(x===sec) return; titres("sec"); sec=x; ciz2(); }}, h("span",{class:"kl-yuz-r r-"+(x.acil?"mercan":x.kons?"mor":x.vip?"sari":"mavi"),style:{width:"68px",height:"68px"}},kartResmi(x.im,68)), h("span",{class:"orta"}, h("b",null,x.ad+(x.yas?`, ${x.yas}`:"")), h("span",{class:"kl-sikayet"},x.sik), h("span",{class:"kl-etk"},x.acil?cip("Acil","r-mercan"):null,x.vip&&!x.kons?cip("Özel hasta","r-sari"):null,x.mod?cip(x.mod,x.kons?"r-mor":""):null)))))
      : h("div",{class:"kl-tanit"}, res("kl:hasta",140,"insanlar"), h("h3",{class:"bas1"},"Bekleme salonu boş"), h("p",{class:"soluk"},C.n>=gn?"Bugünlük bütün hastalara baktın. Yarın yenileri gelecek.":`Yeni hasta yaklaşık ${dk} dakika sonra gelir.`)),
      L.length? h("p",{class:"soluk kl-alt-not"}, C.n>=gn?"Bugünlük yeni hasta sınırına ulaştın.":C.q.length>=en?"Bekleme salonu dolu. Birini tedavi edince yenisi gelir.":`Sıradaki hasta yaklaşık ${dk} dk sonra · bugün ${C.n}/${gn}`) : null);
    s.son(sec? tb({t:sec.kons?"Vakayı yönet":"Tedavi et",ik:"stetoskop",renk:"sari",boy:"b",gen:true,tikla:()=>sec.ac()}) : tb({t:"Soru çöz",ik:"oyna",renk:"sari",boy:"b",gen:true,tikla:()=>{ s.kapat(); A.start("quiz",{mods:null}); }})); };
  ciz2(); }

/* ------------------------------------------------------------------ */
/* DEKOR MODU: eşya şeridi, sürükleyip yerleştirme                       */
/* ------------------------------------------------------------------ */
/* Sahne kurulmaz: hayalet, yerleştirme ve silme _api.canli üstünden yapılır.  EL: elde tutulan {t,x,z,aci,iyi,id?,x0,z0,a0} */
const dekorAci=id=>Number((((A.S.ui2||{}).da)||{})[id])||0;
function dekorAciYaz(id,a){ const u=A.S.ui2=A.S.ui2||{}; u.da=u.da||{}; a=((a%4)+4)%4; if(a) u.da[id]=a; else delete u.da[id]; }
const RESDEKOR=()=>Object.keys(A.DECOR).filter(k=>!A.REC_BY[k]);
const DGRUP={bitki:"saksi cit bitki cicek agac cam kiraz limon palmiye gulkemer balon".split(" "),oturma:"koltuk sandalye sehpa bank semsiye piknik cardak sezlong plajset hamak".split(" ")};
const dGrup=t=>DGRUP.bitki.indexOf(t)>=0?"bitki":DGRUP.oturma.indexOf(t)>=0?"oturma":"sus";
let DSUZ="hepsi";
function modAc(m){ if(SAYFA_ODA) SAYFA_ODA.kapat(true); if(GEL) GEL.kapat(); if(EKP) EKP.kapat(); if(SINE) sinemaDur(); MOD=m; yelpazeKapat(); kokSinif("kl-k-mod",true); E.modCubuk.hidden=false; E.adimK=null; const K=sahne(); if(K&&K.takipte) K.stopFollow(); bosluk(); m.geriSil=U.geri(()=>{ m.geriSil=null; m.bit(); }); tazele(); }
function modKapat(m){ if(MOD!==m) return; MOD=null; if(m.geriSil){ m.geriSil(); m.geriSil=null; } if(E&&E.kok){ kokSinif("kl-k-mod",false); E.modCubuk.hidden=true; E.modCubuk.replaceChildren(); } bosluk(); if(ekranda()) tazele(); }
function dekorAc(){
  if(MOD||!ekranda()) return; if(arsaNo()<0){ titres("yanlis"); bildir("Önce bir arsa al",{im:"kilit"}); return; } const K=sahne(); if(!K){ bildir("3B görünüm açılmadan dekor yerleştirilemez",{im:"uyari"}); return; }
  let EL=null, tut=null; const V=[...(C_().decor||[])]; void V; const BX=K.BX, BY=K.BY;
  const kut=(x,z)=>[Math.floor(x)+BX,Math.floor(z)+BY], uygun=(x,z,id)=>dene(()=>A.decorTileOk(Math.floor(x)+BX,Math.floor(z)+BY,id),false);
  const hay=()=>{ if(!EL){ K.canli.hayalet(null); return; } EL.iyi=uygun(EL.x,EL.z,EL.id); K.canli.hayalet(EL.t,EL.x,EL.z,EL.aci,EL.iyi); elCiz(); };
  /* ilk yer oda dışında olsun; kutucukla kamera arasında bir oda varsa eşya duvarın arkasında kalır */
  const gorunur=(x,z)=>{ const y=K.cam3d.yaw; return ![0,.9,1.7,2.5].some(s=>K.inRoom(Math.floor(x+Math.sin(y)*s),Math.floor(z+Math.cos(y)*s))); };
  /* ekrandaki boş alanın ortasına en yakın uygun ve görünür kutucuk */
  const yakinYer=()=>{ const cx=innerWidth/2, cy=(E.ustPx||100)+(innerHeight-(E.ustPx||100)-E.modCubuk.offsetHeight)/2, p=K.zeminde(cx,cy)||{x:K.W/2,z:K.D/2}, X=Math.floor(p.x), Z=Math.floor(p.z); for(const gor of [true,false]) for(let r=0;r<(gor?9:14);r++) for(let i=-r;i<=r;i++) for(let j=-r;j<=r;j++){ if(Math.max(Math.abs(i),Math.abs(j))!==r) continue; const x=X+i+.5, z=Z+j+.5; if((!gor||gorunur(x,z))&&uygun(x,z)) return [x,z]; } return [X+.5,Z+.5]; };
  const sec=t=>{ const D=A.DECOR[t]; if(A.clinicRank().i<D.rk){ titres("yanlis"); bildir(`${temiz(A.CLINIC_RANKS[D.rk].t)} klinik seviyesinde açılır`,{im:"kilit"}); return; } geriKoy(); const [x,z]=yakinYer(); EL={t,x,z,aci:0}; titres("hafif"); hay(); cizMod(); };
  /* elde tutulan eski dekoru olduğu yere bırakır */
  const geriKoy=()=>{ if(EL&&EL.id){ K.canli.dekorKoy(EL.id,EL.t,EL.x0,EL.z0,EL.a0,true); } EL=null; K.canli.hayalet(null); elCiz(); };
  const koy=()=>{ if(!EL) return; if(!EL.iyi){ titres("yanlis"); bildir("Buraya sığmıyor, yeşil bir yere sürükle",{im:"uyari"}); return; } const c=C_(), [tx,ty]=kut(EL.x,EL.z); c.decor=c.decor||[]; c.decorInv=c.decorInv||{};
    if(EL.id){ const d=c.decor.find(q=>q.id===EL.id); if(!d) return; d.x=tx; d.y=ty; dekorAciYaz(d.id,EL.aci); K.canli.dekorKoy(d.id,d.t,EL.x,EL.z,EL.aci); kaydet(); sahneIsle(true); titres("orta"); ses("build"); EL=null; K.canli.hayalet(null); elCiz(); cizMod(); return; }
    const n0=A.clinicAmbiance(); if(!(c.decorInv[EL.t]>0)){ const D=A.DECOR[EL.t]; if(!harca(D.p)) return; c.decorInv[EL.t]=(c.decorInv[EL.t]||0)+1; }
    const id=Date.now().toString(36)+Math.floor(Math.random()*1e4); c.decorInv[EL.t]--; c.decor.push({id,t:EL.t,x:tx,y:ty}); dekorAciYaz(id,EL.aci); dene(()=>A.checkBadges({})); kaydet(); K.canli.dekorKoy(id,EL.t,EL.x,EL.z,EL.aci); sahneIsle(true); ses("build"); titres("odul"); hudJeton(); adayBos();
    const f=A.clinicAmbiance()-n0; K.kutla("toz",EL.x,.4,EL.z,.5); K.kutla("yildiz",EL.x,.7,EL.z,1.3); if(f>0) ucanYazi(K,{x:EL.x,y:1,z:EL.z},`Ambiyans +${f}`); const t=EL.t, aci=EL.aci; EL=null; K.canli.hayalet(null); if(c.decorInv[t]>0){ const [x,z]=yakinYer(); EL={t,x,z,aci}; hay(); } elCiz(); cizMod(); };
  const kaldir=()=>{ if(!EL||!EL.id) return; const c=C_(), i=c.decor.findIndex(q=>q.id===EL.id); if(i<0) return; c.decorInv=c.decorInv||{}; c.decorInv[EL.t]=(c.decorInv[EL.t]||0)+1; c.decor.splice(i,1); dekorAciYaz(EL.id,0); K.canli.hayalet(null); K.canli.dekorSil(EL.id,EL.x0,EL.z0); EL=null; kaydet(); sahneIsle(true); titres("orta"); bildir("Depoya kaldırıldı",{im:"hediye"}); elCiz(); cizMod(); };
  const bul=(x,z)=>{ const c=C_(), L=(c.decor||[]).filter(d=>A.DECOR[d.t]); let en=null, em=.95; L.forEach(d=>{ const m=Math.hypot(d.x-BX+.5-x,d.y-BY+.5-z); if(m<em){ em=m; en=d; } }); return en; };
  /* eldekinin üstünde yüzen üç düğme */
  const cub=h("div",{class:"kl-el",hidden:true}); E.kok.append(cub);
  const elCiz=()=>{ if(!EL){ cub.hidden=true; cub.dataset.k=""; return; } const c=C_(), var_=EL.id||((c.decorInv||{})[EL.t]>0), bedel=A.DECOR[EL.t].p, yeter=para()>=bedel, k=[EL.id||"",EL.t,EL.iyi,var_,yeter].join("|"); cub.hidden=false; if(cub.dataset.k!==k){ cub.dataset.k=k; cub.replaceChildren(yd("kapat","Vazgeç",()=>{ geriKoy(); cizMod(); },{b:22,sinif:"kl-el-b"}), yd("dondur","Döndür",()=>{ EL.aci=(EL.aci+1)%4; hay(); },{b:22,sinif:"kl-el-b"}), EL.id?yd("sil","Depoya kaldır",kaldir,{b:22,sinif:"kl-el-b sil"}):null, tb({t:var_?(EL.id?"Bırak":"Yerleştir"):fmt(bedel),ik:var_?"tik":null,ikR:var_?null:"jeton",ib:22,renk:EL.iyi&&(var_||yeter)?"sari":"beyaz",tikla:koy})); } yerlestir(); };
  const yerlestir=()=>{ if(!EL||cub.hidden) return; const q=K.proj(EL.x,1.5,EL.z), w=cub.offsetWidth||230; cub.style.transform=`translate(${Math.round(kis(q[0]-w/2,8,innerWidth-w-8))}px,${Math.round(kis(q[1]-84,(E.ustPx||100)+4,innerHeight-E.modCubuk.offsetHeight-66))}px)`; };
  const m={ kare(){ yerlestir(); if(tut&&tut.kenar) kenarKay(); },
    bas(x,y){ const p=K.zeminde(x,y); if(!p) return false; if(EL){ const q=K.proj(EL.x,.4,EL.z); if(Math.hypot(p.x-EL.x,p.z-EL.z)<1.25||Math.hypot(q[0]-x,q[1]-y)<46){ tut={dx:EL.x-p.x,dz:EL.z-p.z,x,y}; return true; } return false; } return false; },
    oyna(x,y){ if(!tut||!EL) return; tut.x=x; tut.y=y; tasi(); const k=58; tut.kenar=x<k||x>innerWidth-k||y<(E.ustPx||100)+20||y>innerHeight-E.modCubuk.offsetHeight-20; },
    birak(){ tut=null; },
    dokun(x,y){ const p=K.zeminde(x,y); if(!p) return; if(EL){ const X=Math.floor(p.x)+.5, Z=Math.floor(p.z)+.5; const d=!EL.id&&bul(p.x,p.z); if(d){ geriKoy(); al(d); return; } EL.x=X; EL.z=Z; titres("hafif"); hay(); return; } const d=bul(p.x,p.z); if(d) al(d); else dalga(x,y); },
    bit(sessiz){ geriKoy(); K.canli.izgara(false); cub.remove(); modKapat(m); if(!sessiz) dene(()=>A.sahneImzaYenile()); } };
  const al=d=>{ const x=d.x-BX+.5, z=d.y-BY+.5, a=dekorAci(d.id); EL={id:d.id,t:d.t,x,z,aci:a,x0:x,z0:z,a0:a}; K.canli.dekorSil(d.id,x,z); titres("orta"); hay(); cizMod(); };
  const tasi=()=>{ const p=K.zeminde(tut.x,tut.y); if(!p) return; const X=Math.floor(p.x+tut.dx)+.5, Z=Math.floor(p.z+tut.dz)+.5; if(X!==EL.x||Z!==EL.z){ EL.x=X; EL.z=Z; titres("sec"); hay(); } };
  /* kenara dayanınca kamera o yöne kayar */
  const kenarKay=()=>{ const st=K.cam3d, dx=(tut.x-innerWidth/2)/innerWidth, dy=(tut.y-innerHeight/2)/innerHeight, k=st.dist*.012, c=Math.cos(st.yaw), s=Math.sin(st.yaw); st.tx+=(dx*c+dy*s*1.25)*k; st.tz+=(-dx*s+dy*c*1.25)*k; K.upd(); tasi(); };
  /* alt çubuk: süzgeç ve eşya şeridi */
  const cizMod=()=>{ const c=C_(), inv=c.decorInv||{}, rk=A.clinicRank().i, once=E.modCubuk.querySelector(".kl-serit"), sl=once?once.scrollLeft:0; const T=RESDEKOR().map(t=>({t,D:A.DECOR[t],n:inv[t]||0})), dep=T.filter(q=>q.n>0).length; if(DSUZ==="depo"&&!dep) DSUZ="hepsi";
    const G=T.filter(q=>DSUZ==="depo"?q.n>0:DSUZ==="hepsi"||dGrup(q.t)===DSUZ).sort((a,b)=>(b.n>0)-(a.n>0)||(a.D.rk<=rk?0:1)-(b.D.rk<=rk?0:1)||a.D.p-b.D.p); const hap=(k,ad,n)=>h("button",{type:"button",class:"kl-hap"+(DSUZ===k?" on":""),onclick:()=>{ titres("sec"); DSUZ=k; sl0=true; cizMod(); }},ad,n?h("i",null,n):null);
    const sr=serit("dekor",...G.map(q=>{ const kl=q.D.rk>rk, yeter=para()>=q.D.p; return h("button",{type:"button",class:"kl-dk-e"+(EL&&!EL.id&&EL.t===q.t?" on":"")+(kl?" kilitli":""),"aria-label":q.D.t+(q.n?`, depoda ${q.n}`:`, ${q.D.p} jeton`),onclick:()=>sec(q.t)}, h("span",{class:"kl-dk-r"},kartResmi("dekor:"+q.t,74),q.n?h("em",null,"x"+q.n):null), h("b",null,q.D.t), kl?h("small",{class:"kl-dk-f"},ik("kilit",13),temiz(A.CLINIC_RANKS[q.D.rk].t)):q.n?h("small",{class:"kl-dk-f var"},"Depoda"):h("small",{class:"kl-dk-f"+(yeter?"":" az")},res("jeton",16,"jeton"),fmt(q.D.p))); }));
    E.modCubuk.replaceChildren(h("div",{class:"kl-mod-u"},h("div",{class:"kl-haplar"},hap("hepsi","Hepsi"),dep?hap("depo","Depo",dep):null,hap("bitki","Bitkiler"),hap("oturma","Oturma"),hap("sus","Süsler")), tb({t:"Bitti",ik:"tik",ib:20,boy:"k",tikla:()=>m.bit()})), sr); if(!sl0) sr.scrollLeft=sl; sl0=false; bosluk(); };
  let sl0=true; modAc(m); K.canli.izgara(true); cizMod(); const st=K.cam3d; if(st.dist>46) K.flyTo({dist:K.mob?44:38},620);
  if(!(A.S.ui2||{}).klDek){ A.S.ui2=A.S.ui2||{}; A.S.ui2.klDek=1; A.save(); bildir("Bir eşya seç, sahnede sürükleyip yerleştir",{im:"kl-dekor",sure:4200}); } }

/* ------------------------------------------------------------------ */
/* ODA DÜZENİ MODU: binalar saydam kutularla taşınır, sonda bir kez kurulur */
/* ------------------------------------------------------------------ */
function duzenAc(){
  if(MOD||!ekranda()) return; if(!binaVar()){ bildir("Önce ilk muayene odanı aç",{im:"kilit"}); return; } const K=sahne(); if(!K) return; const T=window.THREE, AL=dene(()=>A.buildArea(),null); if(!AL) return;
  const L=A.getLayout().map(q=>Object.assign({},q)), F0=K.kiyi?{}:JSON.parse(JSON.stringify(C_().facPos||{})), F=JSON.parse(JSON.stringify(F0)), KUT=new Map(), grup=new T.Group(); K.scene.add(grup); let SEC1=null, tut=null, degisti=false; const eskiCati=K.cati, KAM={tx:K.cam3d.tx,tz:K.cam3d.tz,dist:K.cam3d.dist,yaw:K.cam3d.yaw,pitch:K.cam3d.pitch};   // çıkınca aynı bakışa dönülür
  const RK={tea:0x12b5a0,mavi:0x3d8bfd,sari:0xffc531,mor:0x7a5cff,mercan:0xff6b57,yesil:0x43c465}, hepsi=()=>L.map(q=>({id:q.id,ref:q,x:q.x,y:q.y,w:q.w,d:q.d,ad:odaKisa(q.id),renk:ODA_RENK[q.id]||"tea"})).concat(Object.keys(F).map(id=>({id:"fac:"+id,fid:id,ref:F[id],x:F[id].x,y:F[id].y,w:A.FAC_W,d:A.FAC_D,ad:(A.FAC_BY[id]||{t:id}).t,renk:"mercan"})));
  const bul=id=>hepsi().find(q=>q.id===id);
  /* düzen kuralları oyunun kendisinden: çakışma, en az boyut, yol bağlantısı */
  const hata=()=>{ const s=C_().facPos; let r=null; C_().facPos=F; try{ r=A.layoutError(L.map(q=>({id:q.id,x:q.x,y:q.y,w:q.w,d:q.d})),AL,SEC1); if(!r&&K.kiyi&&L.some(q=>q.y<2&&q.x<16&&q.x+q.w>14)) r="Deniz kapısının önü boş kalmalı."; if(!r&&!A.layoutConnected(L,AL)) r="Bir odaya yol kalmadı."; } catch(e){ r=null; } finally{ C_().facPos=s; } return r; };
  const kutuKur=()=>{ hepsi().forEach(q=>{ let k=KUT.get(q.id); if(!k){ const g=new T.Group(), m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:RK[q.renk]||RK.tea,transparent:true,opacity:.5,depthWrite:false})), e=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1,1,1)),new T.LineBasicMaterial({color:0xffffff})); g.add(m,e); grup.add(g); const el=h("button",{type:"button",class:"c3d-tag sm kl-dz"},q.ad); el.onclick=()=>secil(q.id); const tg=K.addTag(el,[0,0,0]); k={g,m,e,tg,el}; KUT.set(q.id,k); } k.g.scale.set(q.w-.06,q.fid?1.2:3.6,q.d-.06); k.g.position.set(q.x+q.w/2,(q.fid?.6:1.8)+.12,q.y+q.d/2); k.tg.pos=[q.x+q.w/2,q.fid?1.5:3.9,q.y+q.d/2]; const on=q.id===SEC1; k.m.material.opacity=on?.78:.5; k.el.classList.toggle("on",on); }); [...KUT.keys()].forEach(id=>{ if(!bul(id)){ const k=KUT.get(id); grup.remove(k.g); k.el.remove(); const i=K.tags.indexOf(k.tg); if(i>=0) K.tags.splice(i,1); KUT.delete(id); } }); };
  const boya=()=>{ const H=hata(); KUT.forEach((k,id)=>{ const q=bul(id); k.m.material.color.set(id===SEC1&&H?0xe53935:(RK[q.renk]||RK.tea)); }); return H; };
  const secil=id=>{ SEC1=id; titres("sec"); kutuKur(); cizMod(); };
  const oynat=(fn)=>{ const q=bul(SEC1); if(!q) return; const o=q.ref, e={x:o.x,y:o.y,w:o.w,d:o.d}; fn(o,q); const H=hata(); if(H&&!tut){ Object.assign(o,e); titres("yanlis"); bildir(H,{im:"uyari"}); } else { degisti=true; titres("hafif"); } kutuKur(); cizMod(); };
  const m={ duzen:true, kare(){},
    bas(x,y){ const p=K.zeminde(x,y); if(!p) return false; const q=hepsi().find(r=>p.x>=r.x&&p.x<r.x+r.w&&p.z>=r.y&&p.z<r.y+r.d); if(!q||q.id!==SEC1) return false; tut={dx:q.x-p.x,dz:q.y-p.z,x0:q.x,y0:q.y}; return true; },
    oyna(x,y){ if(!tut) return; const p=K.zeminde(x,y), q=bul(SEC1); if(!p||!q) return; const X=Math.round(p.x+tut.dx), Y=Math.round(p.z+tut.dz), nx=kis(X,0,AL.W-q.w), ny=kis(Y,0,AL.D-q.d); if(nx===q.x&&ny===q.y) return; q.ref.x=nx; q.ref.y=ny; titres("sec"); kutuKur(); boya(); },
    birak(){ if(!tut) return; const t=tut, q=bul(SEC1); tut=null; if(q){ const H=hata(); if(H){ q.ref.x=t.x0; q.ref.y=t.y0; titres("yanlis"); bildir(H,{im:"uyari"}); } else if(q.x!==t.x0||q.y!==t.y0){ degisti=true; titres("orta"); } } kutuKur(); boya(); cizMod(); },
    dokun(x,y){ const p=K.zeminde(x,y); if(!p) return; const q=hepsi().find(r=>p.x>=r.x&&p.x<r.x+r.w&&p.z>=r.y&&p.z<r.y+r.d); SEC1=q?q.id:null; if(q) titres("sec"); kutuKur(); boya(); cizMod(); },
    bit(sessiz){ const kaydetMi=degisti&&!sessiz&&!hata(); K.scene.remove(grup); KUT.forEach(k=>{ k.el.remove(); const i=K.tags.indexOf(k.tg); if(i>=0) K.tags.splice(i,1); k.m.geometry.dispose(); k.m.material.dispose(); k.e.geometry.dispose(); k.e.material.dispose(); }); K.cati=eskiCati; modKapat(m); if(kaydetMi){ C_().layout=L.map(q=>Object.assign({},q)); if(F.otopark&&F0.otopark&&(F.otopark.x!==F0.otopark.x||F.otopark.y!==F0.otopark.y)) C_().facYol=9; if(!K.kiyi) C_().facPos=F; kaydet(); yenidenKur("Klinik düzenleniyor",()=>{ A.ISO_STATE.klKam=null; },()=>{ tazele(); bildir("Yeni düzen hazır",{im:"tik"}); }); } else if(!sessiz) K.flyTo(KAM,700); } };
  const cizMod=()=>{ const q=SEC1&&bul(SEC1), oda=q&&!q.fid, ek=A.ODA_LISTE.filter(r=>!L.some(z=>z.id===r.id)&&kat()>=r.tier); const kucuk=(ikon,ad,fn)=>yd(ikon,ad,fn,{b:22,sinif:"kl-dz-b"});
    E.modCubuk.replaceChildren(h("div",{class:"kl-mod-u"}, h("b",{class:"kl-dz-ad"},q?q.ad:"Oda düzeni"), tb({t:"Bitti",ik:"tik",ib:20,boy:"k",renk:degisti?"sari":"",tikla:()=>m.bit()})),
      q? h("div",{class:"kl-dz-a"}, oda?h("span",{class:"kl-dz-g"},h("small",null,"Genişlik"),kucuk("eksi","Daralt",()=>oynat(o=>{ o.w--; })),h("b",null,q.w),kucuk("arti","Genişlet",()=>oynat(o=>{ o.w++; }))):null, oda?h("span",{class:"kl-dz-g"},h("small",null,"Derinlik"),kucuk("eksi","Kısalt",()=>oynat(o=>{ o.d--; })),h("b",null,q.d),kucuk("arti","Uzat",()=>oynat(o=>{ o.d++; }))):null, oda?h("span",{class:"kl-dz-g"},h("small",null,"Çevir"),kucuk("dondur","Çevir",()=>oynat(o=>{ const w=o.w; o.w=o.d; o.d=w; }))):h("p",{class:"soluk"},"Tesisi sürükleyerek taşı.")) : h("p",{class:"soluk kl-dz-n"},"Bir odaya dokun, sonra sürükleyerek taşı. Odalar arasında yol kalmalı."),
      h("div",{class:"kl-dz-e"}, ek.map(r=>tb({t:odaKisa(r.id)+" ekle",ik:"arti",ib:18,boy:"k",renk:"beyaz",tikla:()=>{ const b=A.ROOM_MIN[r.id]||[2,3], kb=L.find(q=>q.id==="reception")||{x:AL.W/2,y:AL.D/2,w:0,d:0}, Y=[]; for(let y=0;y+b[1]<=AL.D;y++) for(let x=0;x+b[0]<=AL.W;x++) Y.push([Math.hypot(x+b[0]/2-kb.x-kb.w/2,y+b[1]/2-kb.y-kb.d/2),x,y]);
      /* kabul salonuna en yakın uygun yer */
      Y.sort((p,q)=>p[0]-q[0]); for(const [,x,y] of Y){ L.push({id:r.id,x,y,w:b[0],d:b[1]}); if(!hata()){ SEC1=r.id; degisti=true; kutuKur(); boya(); cizMod(); titres("orta"); return; } L.pop(); } bildir("Yeni oda için boş yer yok",{im:"uyari"}); }})), tb({t:"Hazır düzene dön",ik:"yeniden",ib:18,boy:"k",renk:"beyaz",tikla:()=>{ const D=dene(()=>A.defaultLayout(),null); if(!D) return; L.length=0; D.forEach(q2=>L.push(Object.assign({},q2))); Object.keys(F).forEach(k=>delete F[k]); Object.assign(F,JSON.parse(JSON.stringify(F0))); if(hata()){ Object.keys(F).forEach(k=>delete F[k]); } degisti=true; SEC1=null; kutuKur(); boya(); cizMod(); titres("orta"); }}))); bosluk(); };
  modAc(m); K.cati=false; kutuKur(); cizMod(); K.flyTo(cerceve(K,hepsi().map(q=>[q.x,q.y,q.w,q.d]).concat(K.CAMPUS?[]:[[0,0,AL.W,AL.D]]),{pitch:1.12,yuk:3.6}),700); }

/* ------------------------------------------------------------------ */
/* DEVİR: ne kalır, ne sıfırlanır, ne kazanılır                         */
/* ------------------------------------------------------------------ */
const SEMT={merkez:["Şehir merkezi","İş insanları gelir, özel hasta çoktur","sehir","mavi"],sahil:["Sahil","Tatilciler gelir, acil ve özel hasta artar","gunes","sari"],kampus:["Kampüs","Genç hastalar, hızlı akış","kl-okul","mor"],mahalle:["Mahalle","Aileler gelir, çocuk ve yaşlı hasta çoktur","ev","yesil"]};
const GUC={loyal:["Sadık hastalar","kalp","mercan",l=>`Gelir kalıcı +%${5*l}`],cap:["Büyük kasa","kl-kasa","sari",l=>`Kasa ${A.EKO.kasaSaat+l} saat biriktirir`],disc:["Toptancı","sepet","tea",l=>`Ekipman %${5*l} ucuz`],start:["Hazır klinik","sehir","mavi",l=>`Yeni klinik ${2*l}. kademeden başlar`],boost:["Uzun takviye","simsek","mor",l=>`Takviye ${30+10*l} dakika sürer`]};
const kati=n=>"×"+n.toFixed(2).replace(".",",");
let DVR=null;
function devir(){
  if(DVR&&DVR.acik) return; dene(()=>A.idPerks()); if(ekranda()){ if(MOD) return; if(SAYFA_ODA) SAYFA_ODA.kapat(); if(GEL) GEL.kapat(); }
  const ana=dene(()=>A.brCur()==="ana",true); let semt=A.prestigeState().district==="mahalle"?"merkez":"mahalle";
  const s=DVR=klSayfa({baslik:"Kliniği devret",im:"yildiz",renk:"sari",sinif:"kl-uzun",kapaninca:()=>{ DVR=null; if(ekranda()) tazele(); }});
  const ic=()=>{ const P=A.prestigeState(), R=A.idPrReqs(), hazir=ana&&A.prestigeReady(), kaz=A.prestigeGain(), m0=A.prestigeIncomeMult(), m1=(1+(P.stars+kaz)*.10)*(1+.05*((P.perks||{}).loyal||0)), X=[];
    X.push(h("div",{class:"kl-dv-ust"}, h("span",{class:"kl-dv-im"},res("klinik:"+Math.max(1,Math.min(11,kat())),92,"hediye"),ik("ileri",24),res("yildiz",74,"yildiz")), h("p",{class:"kl-dv-c"},"Kliniğini devret, yıldız kazan, yeni bir semtte daha güçlü başla."),
      h("div",{class:"kl-dv-k"}, h("div",null,h("b",null,`+${kaz}`),h("small",null,"yıldız")), h("div",null,h("b",null,`${kati(m0)} → ${kati(m1)}`),h("small",null,"kalıcı gelir")), h("div",null,h("b",null,fmt(1500*(P.stars+kaz))),h("small",null,"başlangıç jetonu")))));
    if(!ana) X.push(h("div",{class:"kart renkli r-mavi"},h("b",{class:"kl-sb"},"Devir ana şehirde yapılır"),h("p",{class:"soluk"},"Yıldızların bu şubede de geçerli. Devretmek için ana şehirdeki kliniğine geç.")));
    else if(!hazir){ const AD=["İnşaat kademesi","Kliniğe yatırım","Bu klinikte doğru cevap"], IK=["sehir","jeton","kitap"], RN=["sari","sari","mor"]; X.push(h("div",{class:"kart kl-sartlar"}, R.map((r,i)=>{ const ok=r.v>=r.need; return h("div",{class:"satir"}, h("span",{class:"ikon-kare r-"+(ok?"yesil":RN[i]),style:{width:"42px",height:"42px"}},ok?ik("tik",24):IK[i]==="jeton"?ikR("jeton",26):ik(IK[i],24)), h("div",{class:"orta"},h("b",{class:"kl-sb"},AD[i]||temiz(r.t)),cubuk(Math.min(1,r.v/r.need),ok?"yesil":RN[i])), h("b",{class:"kl-sayi"},ok?"Tamam":`${fmt(r.v)}/${fmt(r.need)}`)); }))); }
    const li=(L,ok)=>h("ul",{class:ok?"kal":"git"},L.map(t=>h("li",null,ik(ok?"tik":"yeniden",18),h("span",null,t))));
    X.push(h("div",{class:"kl-iki"}, h("div",{class:"kart renkli r-yesil"},h("b",{class:"kl-sb"},"Sende kalır"),li(["Jetonun ve XP’n","Araştırmalar","Kartlar ve yıldızlar","Tesislerin","Temalar, depodaki dekor","Tabelandaki ad"],true)), h("div",{class:"kart renkli r-mercan"},h("b",{class:"kl-sb"},"Baştan başlar"),li(["Arsa ve bina","Ekipman","Ekip ve sorumlular","Oda hızı ve kalitesi","Yerleştirdiğin dekor"],false))));
    if(hazir) X.push(bolumBas("Yeni semtin"), h("div",{class:"izgara2",role:"radiogroup","aria-label":"Yeni semt"}, Object.keys(A.DISTRICTS).map(k=>{ const D=SEMT[k]||[A.DISTRICTS[k].t,"","ev","tea"]; return h("button",{type:"button",class:`secim kare r-${D[3]}`+(semt===k?" on":""),role:"radio","aria-checked":semt===k?"true":"false",onclick:()=>{ if(semt===k) return; titres("sec"); semt=k; s.tazele(ic); }}, h("span",{class:"ikon-kare r-"+D[3]},ik(D[2],26)), h("span",{class:"orta"},h("b",null,D[0]),h("small",null,D[1]))); })));
    if(P.stars||P.pts) X.push(bolumBas("Kalıcı güçler",h("span",{class:"cip sari"},ikR("yildiz",17),`${fmt(P.pts||0)} puan`)), serit("guc",...A.ID_PERKS.map(q=>{ const G=GUC[q.id]||[q.t,"yildiz","sari",q.fx], l=(P.perks||{})[q.id]||0, son=l>=q.max, b=son?0:q.cost(l), yeter=(P.pts||0)>=b; return h("div",{class:"kl-urun kl-guck"+(l?" var":"")}, h("div",{class:"kl-urun-u"},h("span",{class:"kl-urun-r r-"+G[2]},ik(G[1],44)),h("b",null,G[0]),seviyeNok(l,q.max),h("small",{class:"ac"},G[3](son?l:l+1))), son?h("span",{class:"kl-tam"},ik("tik",16),"En iyisi"):tb({t:`${b} puan`,ikR:"yildiz",ib:18,boy:"k",renk:yeter?"":"beyaz",ad:`${G[0]}, ${b} yıldız puanı`,tikla:()=>{ if(!yeter){ titres("yanlis"); bildir(`${b-(P.pts||0)} yıldız puanı daha gerekli`,{im:"yildiz"}); return; } sessizce(()=>A.idPerkBuy(q.id)); ses("up"); titres("odul"); adayBos(); bildir(`${G[0]}: ${G[3](l+1)}`,{im:"yildiz"}); s.tazele(ic); }})); })));
    s.son(hazir? tb({t:`Devret, +${kaz} yıldız kazan`,ik:"yildiz",renk:"sari",boy:"b",gen:true,tikla:onay}) : ana? tb({t:"Soru çöz",ik:"oyna",renk:"sari",boy:"b",gen:true,tikla:()=>{ s.kapat(); A.start("quiz",{mods:null}); }}) : tb({t:"Tamam",renk:"beyaz",gen:true,tikla:()=>s.kapat()}));
    return X; };
  const onay=()=>{ const kaz=A.prestigeGain(), D=SEMT[semt]||["Yeni semt"]; kutu({im:h("div",{class:"kl-kb r-sari"},res("yildiz",118,"yildiz")),kapanir:true,sinif:"kl-kutu",baslik:"Emin misin?",metin:`Şu anki kliniğin kapanır ve ${D[0]} semtinde yeni bir klinik açarsın. Bu işlem geri alınmaz.`,dugmeler:[{t:`Devret, +${kaz} yıldız`,renk:"sari",tikla:()=>{ s.kapat(); A.ISO_STATE.klKam=null; ILK=true; adayBos(); sessizce(()=>A.prestigeDo(semt)); }},{t:"Vazgeç",renk:"beyaz"}]}); };
  s.doldur(ic()); }
/* devir kutlaması: yıldız sahnesi, artan çarpan, yeni semt */
function devirKutla(kaz,m0,m1,nereden,nereye){
  const ad=D=>{ const k=Object.keys(A.DISTRICTS).find(q=>A.DISTRICTS[q]===D); return (SEMT[k]||[D&&D.t||"Yeni semt"])[0]; }; const git=()=>A.clinic();
  if(!U.sahneKat){ git(); return; } const bas=()=>{ const K=U.sahneKat({ad:"Klinik devredildi",renk:"sk-yildiz",yedek:"yildiz",n3:{tur:"esya",ad:"yildiz",boy:3.0,orta:.80},kapaninca:git}), kt=h("b",{class:"kl-dv-s"},kati(m0));
    K.ust.append(h("h2",null,`+${kaz} yıldız`), h("p",null,`${ad(nereden)} kliniğini devrettin.`)); K.alt.append(h("div",{class:"kl-dv-p"}, h("small",null,"Kalıcı gelir"), kt), h("p",{class:"kl-dv-n"},`${ad(nereye)} semtinde yeni kliniğin seni bekliyor.`), tb({t:"Yeni kliniğe git",ik:"ileri",renk:"sari",boy:"b",gen:true,tikla:()=>K.kapat()}));
    ses("up"); titres("buyuk"); setTimeout(()=>{ if(!K.acik) return; K.konfeti(90); K.pat("yildiz",{y:1.2,n:30}); if(K.H) K.H.yap("zipla"); const t0=performance.now(), ar=()=>{ const k=az()?1:Math.min(1,(performance.now()-t0)/1100), e=1-Math.pow(1-k,3); kt.textContent=kati(m0+(m1-m0)*e); if(k<1&&K.acik) requestAnimationFrame(ar); else kt.classList.add("bit"); }; ar(); },az()?0:480); };
  bas(); }

/* ------------------------------------------------------------------ */
/* KAMERA: çatı, yelpaze, takip, sinema, fotoğraf                       */
/* ------------------------------------------------------------------ */
function cizCati(){ if(!E) return; const K=sahne(), v=K?K.cati:A.ISO_STATE.showRoofs===true, b=E.bCati, ad=v?"Çatıları kaldır":"Çatıları kapat"; b.classList.toggle("on",v); b.setAttribute("aria-label",ad); b.setAttribute("aria-pressed",v?"true":"false"); b.title=ad; }
function catiDegis(){ const K=sahne(); yelpazeKapat(); if(!K) return; K.cati=!K.cati; cizCati(); titres("hafif"); }
let YEL=null;                                       // açık yelpazenin geri tuşu kaydı
function yelpazeKapat(){ if(!YEL) return; const s=YEL; YEL=null; s.sil&&s.sil(); removeEventListener("pointerdown",s.dis,true); if(E){ E.yelpaze.hidden=true; E.bKam.classList.remove("on"); E.bKam.setAttribute("aria-expanded","false"); } }
function yelpaze(){
  if(YEL){ yelpazeKapat(); return; } const K=sahne(); if(!K){ bildir("3B görünüm hazırlanıyor",{im:"saat"}); return; } const st=K.cam3d;
  const d=(ikon,ad,is,on)=>h("button",{type:"button",class:"kl-yl"+(on?" on":""),onclick:()=>{ titres("sec"); is(); }}, h("span",null,ik(ikon,24)), h("b",null,ad));
  E.yelpaze.replaceChildren(
    d("kl-yakin","Yaklaş",()=>K.flyTo({dist:Math.max(6,st.dist*.66)},420)), d("kl-genel","Tümü",()=>{ yelpazeKapat(); K.flyTo(evGorus(K),760); }), d("dondur","Döndür",()=>K.flyTo({yaw:st.yaw+Math.PI/4},520)),
    d("kl-takip","Takip",()=>{ yelpazeKapat(); takip(); },K.takipte), d("kl-sinema","Sinema",()=>{ yelpazeKapat(); sinema(); }), d("foto","Fotoğraf",()=>{ yelpazeKapat(); fotoCek(); }));
  E.yelpaze.hidden=false; E.bKam.classList.add("on"); E.bKam.setAttribute("aria-expanded","true");
  const s=YEL={dis:e=>{ if(!E||E.yelpaze.contains(e.target)||E.bKam.contains(e.target)) return; yelpazeKapat(); }}; s.sil=U.geri(()=>{ s.sil=null; yelpazeKapat(); }); setTimeout(()=>{ if(YEL===s) addEventListener("pointerdown",s.dis,true); },0);
}
/* bir hastayı kapıdan çıkışa kadar izler; sahneye dokunmak ya da sürüklemek bırakır */
function takip(){ const K=sahne(); if(!K) return; if(K.takipte){ takipDur(); return; } if(!binaVar()){ bildir("Önce ilk muayene odanı aç",{im:"kilit"}); return; } if(SINE) sinemaDur(true); K.startFollow(); E.kok.classList.add("takip"); titres("orta"); bildir("Hasta izleniyor. Bırakmak için ekranı kaydır.",{im:"kl-takip",sure:2600}); }
function takipDur(){ const K=sahne(); if(K&&K.takipte){ K.stopFollow(); K.flyTo({dist:Math.max(K.cam3d.dist,14),pitch:.72},620); } if(E) E.kok.classList.remove("takip"); }

/* ---- sinema: kliniğin içinde ve çevresinde kendi kendine dolaşan kamera ---- */
function sinemaPlani(K){
  const H0=evGorus(K), R=K.rooms.filter(r=>r.ok), P=[], ac=id=>R.find(r=>r.id===id), or=r=>({tx:r.x+r.w/2,tz:r.y+r.d/2});
  P.push({s:9,a:Object.assign({},H0,{dist:H0.dist*1.02,yaw:H0.yaw-.35,pitch:.62}),b:Object.assign({},H0,{dist:H0.dist*.86,yaw:H0.yaw+.45,pitch:.74})});
  const L=(K.chairs||[]).filter(c=>c.busy).map(c=>c.room), od=[...new Set(L.concat(["reception","op1","endo","surgery","lab","xray","implant","perio","rest"]))].map(ac).filter(Boolean).slice(0,5);
  od.forEach((r,i)=>{ const o=or(r), b=K.binaBak(r), y=i%2?1:-1; P.push({s:7.5,a:Object.assign({},b,o,{dist:b.dist*1.06,yaw:.61+y*.34,pitch:.62}),b:Object.assign({},b,o,{dist:b.dist*.72,yaw:.61-y*.16,pitch:.50})}); });
  P.push({s:9,a:Object.assign({},H0,{dist:H0.dist*.72,yaw:H0.yaw+2.7,pitch:.5}),b:Object.assign({},H0,{dist:H0.dist*.98,yaw:H0.yaw+3.5,pitch:.66})}); return P;
}
function sinema(){ const K=sahne(); if(!K||MOD) return; if(SAYFA_ODA) SAYFA_ODA.kapat(true); if(K.takipte) takipDur(); SINE={P:sinemaPlani(K),i:-1,t:0,once:Object.assign({},{tx:K.cam3d.tx,tz:K.cam3d.tz,dist:K.cam3d.dist,yaw:K.cam3d.yaw,pitch:K.cam3d.pitch})}; const f=E.film; kokSinif("kl-k-film",true);
  f.replaceChildren(h("i",{class:"kl-perde"}), h("button",{type:"button",class:"kl-film-c",onclick:()=>{ titres("sec"); sinemaDur(); }}, ik("kapat",18), h("span",null,"Dokun, çık"))); f.hidden=false; f.onclick=e=>{ if(e.target===f){ titres("sec"); sinemaDur(); } }; SINE.sil=U.geri(()=>{ if(SINE) SINE.sil=null; sinemaDur(); }); sinemaSahne(K); simdiCiz(); }
function sinemaSahne(K){ const S=SINE; S.i=(S.i+1)%S.P.length; S.t=0; S.kes=0; const p=S.P[S.i]; K.dur(); K.bak(p.a); const q=E.film.querySelector(".kl-perde"); if(q&&!az()){ q.classList.remove("ac"); void q.offsetWidth; q.classList.add("ac"); } }
function sinemaKare(K,dt){ const S=SINE; if(!S) return; const p=S.P[S.i]; S.t+=dt; const k=Math.min(1,S.t/p.s), e=k<.5?2*k*k:1-Math.pow(2-2*k,2)/2, c={}; ["tx","tz","dist","yaw","pitch"].forEach(n=>{ c[n]=p.a[n]+(p.b[n]-p.a[n])*e; }); K.bak(c); if(k>.94&&!S.kes){ S.kes=1; const q=E&&E.film.querySelector(".kl-perde"); if(q&&!az()){ q.classList.remove("ac"); q.classList.add("kap"); setTimeout(()=>q.classList.remove("kap"),460); } } if(k>=1) sinemaSahne(K); }
function sinemaDur(sessiz){ const S=SINE; if(!S) return; SINE=null; if(S.sil) S.sil(); kokSinif("kl-k-film",false); if(!E) return; E.film.hidden=true; E.film.replaceChildren(); const K=sahne(); if(K&&!sessiz) K.flyTo(S.once,820); if(ekranda()) tazele(); }

/* ---- fotoğraf: arayüzsüz kare, kartpostal olarak paylaşılır ---- */
async function fotoCek(){
  const K=sahne(); if(!K) return; const v=E.kok; if(!az()){ const f=h("div",{class:"kl-flas"}); v.append(f); setTimeout(()=>f.remove(),420); } ses("ok"); titres("orta"); let u=null; try{ u=K.foto("image/jpeg"); }catch(e){ console.warn("foto",e); } if(!u||u.length<2000){ bildir("Fotoğraf çekilemedi",{im:"uyari"}); return; }
  const im=new Image(); im.src=u; try{ await im.decode(); }catch(e){ return; }
  /* 4:5 kırpma, beyaz çerçeve ve alt yazı */
  const G=1080, Y=1350, cv=document.createElement("canvas"); cv.width=G; cv.height=Y; const x=cv.getContext("2d"), kx=48, kw=G-kx*2, ky=48, kh=Y-ky-190, o=kw/kh; let sw=im.width, sh=im.height; if(sw/sh>o) sw=sh*o; else sh=sw/o; x.fillStyle="#fff"; x.fillRect(0,0,G,Y);
  x.save(); x.beginPath(); const r=34; x.moveTo(kx+r,ky); x.arcTo(kx+kw,ky,kx+kw,ky+kh,r); x.arcTo(kx+kw,ky+kh,kx,ky+kh,r); x.arcTo(kx,ky+kh,kx,ky,r); x.arcTo(kx,ky,kx+kw,ky,r); x.closePath(); x.clip(); x.drawImage(im,(im.width-sw)/2,(im.height-sh)*.46,sw,sh,kx,ky,kw,kh); x.restore();
  const ad=klinikAdi(); x.fillStyle="#10384A"; x.font="600 62px Fredoka, 'Segoe UI', sans-serif"; x.textBaseline="middle"; let t=ad; while(x.measureText(t).width>kw-260&&t.length>4) t=t.slice(0,-2)+"…"; x.fillText(t,kx+6,Y-116); x.fillStyle="#567482"; x.font="500 38px Fredoka, 'Segoe UI', sans-serif"; x.fillText(new Date().toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric"}),kx+6,Y-58); x.fillStyle="#12B5A0"; x.font="600 54px Fredoka, 'Segoe UI', sans-serif"; x.textAlign="right"; x.fillText("Tepsi",G-kx-6,Y-86);
  const b=await new Promise(c=>cv.toBlob(c,"image/jpeg",.92)); if(!b) return; const adr=URL.createObjectURL(b), dos=(()=>{ try{ return new File([b],"klinigim.jpg",{type:"image/jpeg"}); }catch(e){ return null; } })(), pay=!!(dos&&navigator.canShare&&navigator.canShare({files:[dos]}));
  const kaydet2=()=>{ const l=h("a",{href:adr,download:"klinigim.jpg"}); document.body.append(l); l.click(); l.remove(); };
  kutu({im:h("img",{class:"kl-kare",src:adr,alt:"Kliniğinin fotoğrafı"}),kapanir:true,sinif:"kl-kutu kl-foto",baslik:"Kliniğinden bir kare",dugmeler:[pay?{t:"Paylaş",ik:"paylas",renk:"sari",tikla:()=>{ navigator.share({files:[dos],title:ad}).catch(()=>{}); }}:{t:"Kaydet",ik:"galeri",renk:"sari",tikla:kaydet2},{t:"Kapat",renk:"beyaz"}],kapaninca:()=>setTimeout(()=>URL.revokeObjectURL(adr),4000)});
}
const klinikAdi=()=>{ const n=String(A.S.nick||"").trim(); return n?n+" Kliniği":"Benim kliniğim"; };

/* ------------------------------------------------------------------ */
/* KLİNİK DEFTERİ: durum, bilgiler ve seyrek kullanılan işler            */
/* ------------------------------------------------------------------ */
const RUTBE=["Öğrenci muayenehanesi","Gelişen klinik","Uzman klinik","Ağız ve diş sağlığı merkezi","Eğitim ve araştırma merkezi"];
function defter(){
  if(MOD||!ekranda()) return; yelpazeKapat(); if(SAYFA_ODA) SAYFA_ODA.kapat(); const R=A.clinicRank(), N=R.next, S=A.S, k=kat(); let s=null;
  const olcu=(ikon,renk,ad,v,oran,bilgi)=>h("button",{type:"button",class:"kl-olcu r-"+renk,"aria-label":`${ad}: ${v}`,onclick:()=>{ titres("sec"); kutu({im:h("div",{style:{display:"grid",placeItems:"center",marginBottom:"8px"}},halka({boy:112,kalin:11,oran,renk:"var(--r,var(--t-"+(renk==="yesil"?"dogru":renk)+"))",ic:ik(ikon,42)})),kapanir:true,baslik:`${ad}: ${v}`,metin:bilgi,dugmeler:[{t:"Tamam"}]}); }}, halka({boy:52,kalin:6,oran,renk:"var(--r)",zemin:"var(--r-y)",ic:ik(ikon,22)}), h("b",null,v), h("small",null,ad));
  const it=A.clinicRep(), kir=Math.round(A.clinicDirt()), am=A.clinicAmbiance(), m=A.studyMult(), n=A.studyToday();
  const kapi=(im,ad,alt,is,yeni)=>h("button",{type:"button",class:"kl-is",onclick:()=>{ titres("sec"); s.kapat(); setTimeout(is,az()?0:160); }}, im, h("b",null,ad), h("small",null,alt), yeni?h("i",{class:"nokta bos"}):null);
  const kr=(ikon,renk)=>h("span",{class:"ikon-kare r-"+renk},ik(ikon,28));
  const L=[]; if(binaVar()) L.push(kapi(kr("kl-plan","mavi"),"Oda düzeni","Odaların yerini değiştir",duzenAc)); if(k>=1) L.push(kapi(kr("palet","mor"),"Tema","Renk ve zemin takımı",temaSayfa)); if(k>=1) L.push(kapi(kr("kl-tabela","tea"),"Tabela",dene(()=>A.tabelaAdi(),"")||"Kliniğinin adı",tabelaSayfa));
  if(dene(()=>A.brCur()==="ana",true)&&(k>=6||A.prestigeState().stars)) L.push(kapi(kr("yildiz","sari"),"Devir",dene(()=>A.prestigeReady(),false)?"Devretmeye hazırsın":`Hazırlık %${Math.round(dene(()=>A.idPrPct(),0)*100)}`,devir,dene(()=>A.prestigeReady(),false)));
  if(U.uygulama&&U.uygulama.sayfa) L.push(kapi(kr("aletler","tea"),"Uygulama","El becerini geliştir",()=>U.uygulama.sayfa())); if(k>=1) L.push(kapi(kr("kl-gezici","mercan"),"Gezici klinik",dene(()=>A.k52StatusText(A.k52Read()),"")||"Sefere çık",()=>A.k52Hub(null,()=>canliTazele()),dene(()=>{ const d=A.k52Read(); return !!d.job&&d.job.end<=Date.now(); },false))); L.push(kapi(kr("goz","yesil"),"Görünüm","Saat, kalite, pil",gorunumSayfa));
  const bag=(ikon,t,f)=>h("button",{type:"button",class:"kl-bag",onclick:()=>{ titres("sec"); s.kapat(); setTimeout(f,az()?0:160); }},ikR(ikon,24),h("span",null,t));
  const B=[]; if(U.bugun) B.push(bag("takvim","Bugün",()=>U.bugun())); if(U.yolculuk&&U.acik("yol")) B.push(bag("yol","Görevler",()=>U.yolculuk())); if(U.sezon&&U.acik("sezon")) B.push(bag("madalya","Sezon",()=>U.sezon()));
  s=klSayfa({baslik:"Klinik defteri",im:"liste",renk:"tea",ic:()=>[
    h("div",{class:"kl-kimlik"}, res("klinik:"+(k>=1?Math.min(11,k):0),104,"hediye"), h("div",{class:"orta"}, h("b",{class:"bas1"},RUTBE[R.i]||temiz(R.t)), h("span",{class:"kl-kdm",role:"img","aria-label":`5 kademenin ${R.i+1}. basamağı`},[0,1,2,3,4].map(i=>h("i",{class:i<=R.i?"on":""})),h("small",null,`${R.i+1}/5`)), N?h("p",{class:"soluk"},sonrakiYazi(N)):h("p",{class:"soluk"},"En üst seviyedesin."), N?cubuk(Math.min(1,(Math.min(1,S.xp/Math.max(1,N.xp))+Math.min(1,(C_().invested||0)/Math.max(1,N.spent)))/2),"sari"):null)),
    k>=1?h("div",{class:"kl-olculer"}, olcu("kalp","mercan","İtibar",String(it),it/100,"Doğru tedaviler ve temiz bir klinik itibarı yükseltir. Yüksek itibar geliri artırır."), olcu("kl-supurge","yesil","Temizlik","%"+(100-kir),1-kir/100,"Klinik saatler geçtikçe kirlenir. Temizlik görevlisi al ya da Ekip sayfasından temizlet."), olcu("kl-dekor","mor","Ambiyans",String(am),am/100,"Dekor, bekleme salonu eşyaları ve tema ambiyansı yükseltir. Gelire en çok %10 katkı verir."), olcu("kitap","mavi","Verim","%"+Math.round(m*100),Math.min(1,m),n<20?`Klinik her gün yarım verimle başlar. Bugün ${n} soru çözdün; 20 soruda tam verime çıkar.`:n<40?"Tam verimdesin. 40 soruda verim %110 olur.":"Bugünkü en yüksek verimdesin.")):null,
    h("div",{class:"kl-isler"},L), B.length?h("div",{class:"kl-baglar"},B):null ].filter(Boolean)}); }
/* ---- girişteki tabelanın adı ---- */
function tabelaSayfa(){
  if(MOD||!ekranda()||document.querySelector(".kl-tabela")) return; yelpazeKapat(); if(SAYFA_ODA) SAYFA_ODA.kapat(); const liman=dene(()=>A.brCur()==="liman",false), ilk=A.tabelaIlk[liman?"liman":"ana"], nick=A.tabelaTemiz(A.S.nick);
  const gir=h("input",{type:"text",maxlength:"18",autocomplete:"off",spellcheck:"false",enterkeyhint:"done",placeholder:ilk,"aria-label":"Tabeladaki ad"}); gir.value=A.tabelaTemiz(C_().ad);
  const lev=h("div",{class:"kl-tb-levha","aria-hidden":"true"}), goster=()=>{ const t=(A.tabelaTemiz(gir.value)||ilk).toLocaleUpperCase("tr"); lev.textContent=t; lev.style.fontSize=(t.length>14?1.25:t.length>10?1.5:1.8)+"rem"; }; gir.addEventListener("input",goster); goster();
  const oner=[ilk]; if(nick) ["Diş","Kliniği"].forEach(e=>{ const t=nick+" "+e; if(t.length<=18) oner.push(t); });
  let s=null; const bitir=()=>{ const v=A.tabelaTemiz(gir.value), yeni=v===ilk?"":v, eski=A.tabelaTemiz(C_().ad); s.kapat(); if(yeni===eski) return; const yaz=()=>{ if(yeni) C_().ad=yeni; else delete C_().ad; kaydet(); };
    const son=()=>bildir(`Tabelada artık “${yeni||ilk}” yazıyor`); if(!liman&&sahne()&&A.ISO_STATE.tabelaCiz&&A.ISO_STATE.tabelaCiz(yeni||ilk)){ yaz(); dene(()=>A.sahneImzaYenile()); son(); } else yenidenKur("Tabela değişiyor",()=>{ yaz(); kamSakla(); },son); };
  gir.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); bitir(); } });
  s=klSayfa({baslik:"Tabeladaki ad",im:"kl-tabela",renk:"tea",sinif:"kl-tabela",ic:()=>[ lev, gir, h("div",{class:"kl-tb-oner"},oner.map(t=>h("button",{type:"button",class:"kl-bag",onclick:()=>{ titres("sec"); gir.value=t; goster(); }},t))), h("p",{class:"soluk"},"En çok 18 harf. Kliniğini gezen arkadaşların da bu adı görür.") ], son:tb({t:"Tabelaya yaz",gen:true,tikla:bitir})}); }
function sonrakiYazi(N){ const a=[], x=N.xp-A.S.xp, y=N.spent-(C_().invested||0); if(x>0) a.push(`${fmt(x)} XP`); if(y>0) a.push(`${fmt(y)} jetonluk yatırım`); return `Sonraki seviye için ${a.join(" ve ")||"az kaldı"}`; }

/* ---- görünüm ayarları: günün saati, grafik kalitesi, pil ---- */
function gorunumSayfa(){
  const GX=window.TEPSI_GFX, s=klSayfa({baslik:"Görünüm",im:"goz",renk:"yesil"}); const sec=(ad,L,su,fn)=>h("div",{class:"kart kl-ayar"},h("b",{class:"kl-sb"},ad),h("div",{class:"kl-haplar sar",role:"group","aria-label":ad},L.map(([v,t,ikon])=>h("button",{type:"button",class:"kl-hap"+(su===v?" on":""),"aria-pressed":su===v?"true":"false",onclick:()=>{ if(su===v) return; titres("sec"); fn(v); s.tazele(ic); }},ikon?ik(ikon,18):null,t))));
  const yeniden=()=>{ kamSakla(); const Q=A.sahne3D; if(Q) Q.imza=""; ciz(); cizCati(); };
  const ic=()=>[ sec("Günün saati",[["auto","Gerçek saat","saat"],["day","Gündüz","gunes"],["sunset","Akşam","gunes"],["night","Gece","ay"]],A.todMode(),v=>{ A.ISO_STATE.tod=v; A.ISO_STATE.night=null; yeniden(); }),
    GX&&GX.kalite?sec("Grafik kalitesi",[["oto","Otomatik"],[0,"Düşük"],[1,"Orta"],[2,"Yüksek"],[3,"En yüksek"]],GX.kalite.secim(),v=>{ GX.kalite.sec(v); yeniden(); }):null,
    GX&&GX.kalite?h("button",{type:"button",class:"kart satir kl-anahtar",role:"switch","aria-checked":GX.kalite.pil()?"true":"false",onclick:()=>{ titres("sec"); GX.kalite.pilSec(!GX.kalite.pil()); if(M&&M.pilSec) M.pilSec(GX.kalite.pil()); s.tazele(ic); }}, h("span",{class:"ikon-kare r-yesil"},ik("pil",26)), h("span",{class:"orta"},h("b",{class:"kl-sb"},"Pil tasarrufu"),h("span",{class:"soluk"},"Daha az kare çizer, telefon daha az ısınır.")), h("i",{class:"kl-sw"+(GX.kalite.pil()?" on":"")})):null ].filter(Boolean); s.doldur(ic()); }

/* ------------------------------------------------------------------ */
/* TEMA VE BAŞHEKİM                                                     */
/* ------------------------------------------------------------------ */
const TEMA={modern:["Modern","Açık griler ve beyaz mermer"],cocuk:["Çocuk kliniği","Canlı renkler ve yumuşak halı"],luks:["Lüks klinik","Koyu parke ve sıcak tonlar"],doga:["Doğa","Yeşil tonlar ve ahşap zemin"]};
function temaSayfa(){
  if(!ekranda()) return; const s=klSayfa({baslik:"Tema",im:"palet",renk:"mor",kapaninca:()=>{ if(!ekranda()) return; if(s.kisi){ kamSakla(); ciz(); } }});
  const ic=()=>{ const c=A.themeState(), Lk=A.avatarLook(), kart=k=>{ const D=A.THEMES[k], var_=!!c.theme.owned[k], su=c.theme.cur===k, T=TEMA[k]||[D.t,temiz(D.d)], yeter=para()>=D.price;
      return h("div",{class:"kl-tema"+(su?" on":"")}, h("span",{class:"kl-tema-r z-"+D.floor,style:{"--dv":D.col}},h("i"),h("i")), h("b",null,T[0]), h("small",null,T[1]), h("span",{class:"kl-art"},`Ambiyans +${D.amb}`), su?h("span",{class:"kl-tam"},ik("tik",16),"Kullanılıyor") : var_?tb({t:"Uygula",boy:"k",tikla:()=>uygula(k)}) : fiyatTb(D.price,{ad:`${T[0]} teması, ${fmt(D.price)} jeton`,tikla:()=>yeter?uygula(k,D.price):yetmedi(D.price)})); };
    const renk=(L,ad,k)=>h("div",{class:"kl-renkler",role:"group","aria-label":ad},L.map((q,i)=>h("button",{type:"button",class:"kl-renk"+(Lk[k]===i?" on":""),style:{background:q},"aria-label":`${ad} ${i+1}`,onclick:()=>{ if(Lk[k]===i) return; titres("sec"); Lk[k]=i; A.save(); s.kisi=true; s.tazele(ic); }},Lk[k]===i?ik("tik",20):null)));
    return [ h("p",{class:"soluk"},"Tema bütün odaların rengini ve zeminini birlikte değiştirir. Bir kez aldığın temaya hep geri dönebilirsin."), h("div",{class:"kl-izgara"},Object.keys(A.THEMES).map(kart)), c.theme.cur?tb({t:"Temayı kaldır",renk:"beyaz",gen:true,tikla:()=>{ kutu({im:"soru",kapanir:true,baslik:"Tema kaldırılsın mı?",metin:"Oda renkleri ve zeminler ilk hâline döner.",dugmeler:[{t:"Kaldır",renk:"mercan",tikla:()=>{ sessizce(()=>A.themeClear()); son("Tema kaldırıldı"); }},{t:"Vazgeç",renk:"beyaz"}]}); }}):null,
      bolumBas("Başhekim"), h("div",{class:"kart kl-ayar"}, h("small",null,"Önlük"), renk(A.AV_TOPS,"Önlük","top"), h("small",null,"Saç"), renk(A.AV_HAIR,"Saç","hair")) ].filter(Boolean); };
  const son=t=>{ adayBos(); kamSakla(); ciz(); hudJeton(); tazele(); s.tazele(ic); bildir(t,{im:"palet"}); };
  const uygula=(k,bedel)=>kutu({im:h("div",{class:"kl-kb r-mor"},h("span",{class:"kl-tema-r b z-"+A.THEMES[k].floor,style:{"--dv":A.THEMES[k].col}},h("i"),h("i"))),kapanir:true,sinif:"kl-kutu",baslik:`${(TEMA[k]||[A.THEMES[k].t])[0]} teması`,metin:"Bütün odaların rengi ve zemini değişir; elle seçtiğin oda renkleri silinir.",dugmeler:[{t:bedel?`Al · ${fmt(bedel)}`:"Uygula",ikR:bedel?"jeton":null,ib:22,renk:"sari",tikla:()=>{ const n0=A.clinicNetPerHour(), r=sessizce(()=>A.themeBuy(k)); if(!r.r){ yetmedi(A.THEMES[k].price); return; } ses("up"); titres("odul"); const f=A.clinicNetPerHour()-n0; son(f>0?`Yeni tema: +${fmt(f)}/saat`:"Yeni tema hazır"); }},{t:"Vazgeç",renk:"beyaz"}]});
  s.doldur(ic()); }

/* ------------------------------------------------------------------ */
/* 3B SİMGELER: alt menü ve kart kapıları için küçük modeller            */
/* ------------------------------------------------------------------ */
/* M.resim("kl:hasta") ... Dişçik'in atölyesindeki malzemeyle çizilir. Malzeme modül ömrü boyunca bir tanedir. */
const KLM={}; let klMal=null;
function simgeKur(){
  if(!M||!M.resimKur||M.resimKur.kl) return; const T=window.THREE, G={}; if(!T) return;
  const kure=(a,b)=>G["k"+a+b]||(G["k"+a+b]=new T.SphereGeometry(1,a||26,b||18)), sil=(u,a,h,n)=>new T.CylinderGeometry(u,a,h,n||28), tur=(r,k,y)=>new T.TorusGeometry(r,k,12,34,y||Math.PI*2), don=(P,n)=>new T.LatheGeometry(P.map(p=>new T.Vector2(p[0],p[1])),n||32);
  const P={pur:.34,cila:.9}, MT={pur:.24,met:.45,cila:1};
  const kalp=()=>{ const s=new T.Shape(); s.moveTo(0,-.62); s.bezierCurveTo(-.98,.02,-.72,.72,-.30,.72); s.bezierCurveTo(-.10,.72,0,.58,0,.46); s.bezierCurveTo(0,.58,.10,.72,.30,.72); s.bezierCurveTo(.72,.72,.98,.02,0,-.62); return new T.ExtrudeGeometry(s,{depth:.20,bevelEnabled:true,bevelSize:.10,bevelThickness:.11,bevelSegments:4,curveSegments:18}); };
  /* yarım boy kişi: gövde, baş, saç ya da bone */
  const kisi=(K,x,z,b,govde,sac,bone)=>{ K.ekle(don([[.02,0],[.36,.02],[.40,.16],[.36,.42],[.20,.56],[.02,.60]]),govde,[x,0,z],b,null,P); K.ekle(kure(),"#ffd2b0",[x,.82*b,z],[.27*b,.28*b,.26*b],null,{pur:.5,cila:.3}); if(bone) K.ekle(kure(),bone,[x,.93*b,z-.03*b],[.29*b,.20*b,.28*b],null,P); else K.ekle(kure(),sac,[x,.90*b,z-.06*b],[.30*b,.25*b,.27*b],null,{pur:.6,cila:.4}); K.ekle(kure(12,8),"#2b3a44",[x-.09*b,.81*b,z+.24*b],.030*b,null,{pur:.3}); K.ekle(kure(12,8),"#2b3a44",[x+.09*b,.81*b,z+.24*b],.030*b,null,{pur:.3}); };
  const MODEL={
    hasta:K=>{ K.ekle(kalp(),"#ff4d63",[0,.66,-.10],.98,null,{pur:.26,cila:1}); K.kutu("#ffffff",.17,.52,.14,0,.74,.22,{r:.05,pur:.3}); K.kutu("#ffffff",.52,.17,.14,0,.74,.22,{r:.05,pur:.3}); return {orta:.70,by:1.72,yaw:-.34,pit:.12}; },
    ekip:K=>{ kisi(K,-.46,-.22,.86,"#4aa3ff","#5a3a26"); kisi(K,.46,-.22,.86,"#ffb42e","#2e2622"); kisi(K,0,.16,1.08,"#ffffff","#7a4b2a","#12b5a0"); K.kutu("#12b5a0",.07,.20,.04,0,.36,.56,{r:.02}); K.kutu("#12b5a0",.20,.07,.04,0,.36,.56,{r:.02}); return {orta:.60,by:1.66,yaw:-.16,pit:.16}; },
    gelistir:K=>{ K.ekle(sil(.085,.105,1.28),"#c98a4b",[.02,.56,0],1,[0,0,-.62],{pur:.5,cila:.6}); K.kutu("#5d7a8a",.40,.34,.36,.36,1.05,0,{r:.07,don:[0,0,-.62],pur:.25,met:.4,cila:1}); K.kutu("#ff6b57",.34,.40,.42,.10,1.24,0,{r:.10,don:[0,0,-.62],pur:.35,cila:1}); K.kutu("#ff6b57",.34,.40,.42,.62,.86,0,{r:.10,don:[0,0,-.62],pur:.35,cila:1}); K.ekle(tur(.115,.035),"#ffc531",[-.36,.05,0],1,[0,Math.PI/2,-.62],P); return {orta:.66,by:1.68,yaw:-.36,pit:.14}; },
    dekor:K=>{ K.ekle(don([[.0,0],[.30,0],[.34,.05],[.42,.46],[.46,.47],[.47,.60],[.40,.61],[.38,.52],[0,.50]]),"#ff7a5c",[0,0,0],1,null,{pur:.45,cila:.7}); [[0,1.10,0,.30,.44,.20,0],[-.34,.92,.04,.24,.36,.16,.72],[.34,.94,.02,.24,.37,.16,-.70],[-.16,1.0,.20,.18,.32,.13,.34],[.18,.98,.22,.18,.30,.13,-.36]].forEach((q,i)=>K.ekle(kure(),["#2fbf71","#22a862","#3fd187","#57dd97","#2fbf71"][i],[q[0],q[1],q[2]],[q[3],q[4],q[5]],[.12,0,q[6]],{pur:.38,cila:.9})); K.ekle(kure(),"#ffd34d",[.02,1.44,.12],.12,null,P); K.ekle(kure(),"#ff7eb6",[-.42,1.20,.18],.10,null,P); K.ekle(kure(),"#ff7eb6",[.42,1.24,.14],.10,null,P); return {orta:.74,by:1.72,yaw:-.3,pit:.14}; },
    tesis:K=>{ K.kutu("#f3f7f8",1.22,.62,.78,0,.33,0,{r:.06,pur:.5}); for(let i=0;i<3;i++) K.ekle(new T.CylinderGeometry(.30,.30,.80,3),"#ff6b57",[-.40+i*.40,.74,0],[.78,1,.62],[Math.PI/2,Math.PI/2,0],Object.assign({duz:true},P)); K.ekle(sil(.12,.15,.92),"#8fa7b1",[.42,1.02,-.20],1,null,P); K.ekle(tur(.125,.035),"#ff6b57",[.42,1.36,-.20],1,[Math.PI/2,0,0],P); K.ekle(kure(),"#ffffff",[.50,1.62,-.20],.13,null,{pur:.8,cila:0}); K.ekle(kure(),"#ffffff",[.66,1.76,-.18],.10,null,{pur:.8,cila:0}); [-.36,0,.36].forEach(x=>K.kutu("#5cc3ff",.20,.22,.06,x,.36,.40,{r:.03,pur:.2,isi:.35})); return {orta:.78,by:1.98,yaw:-.5,pit:.26}; },
    arastirma:K=>{ K.ekle(don([[0,0],[.50,.01],[.56,.10],[.52,.24],[.20,.80],[.18,1.14],[0,1.14]]),"#d8f2ff",[0,0,0],1,null,{pur:.12,cila:1}); K.ekle(don([[0,.02],[.51,.03],[.575,.11],[.535,.25],[.40,.47],[0,.47]]),"#8b6bff",[0,-.004,0],1.012,null,{pur:.2,cila:1,isi:.22}); K.ekle(tur(.20,.055),"#ffffff",[0,1.14,0],1,[Math.PI/2,0,0],P); K.ekle(kure(),"#ffd34d",[-.14,.30,.40],.085,null,P); K.ekle(kure(),"#ff7eb6",[.16,.20,.44],.065,null,P); K.ekle(kure(),"#c4b3ff",[.06,1.36,0],.11,null,P); K.ekle(kure(),"#8b6bff",[-.12,1.54,.02],.08,null,P); return {orta:.72,by:1.86,yaw:-.2,pit:.16}; },
    supurge:K=>{ K.ekle(sil(.055,.06,1.16),"#ffb42e",[.22,.96,0],1,[0,0,-.34],P); K.kutu("#12b5a0",.46,.16,.30,-.02,.42,0,{r:.06,don:[0,0,-.34],pur:.4}); K.ekle(new T.CylinderGeometry(.25,.44,.42,20),"#ffd98a",[-.12,.16,0],[1,1,.6],[0,0,-.34],{pur:.9,cila:0}); [[-.62,.66,.16],[-.44,.98,.10],[.56,.34,.12]].forEach(q=>K.ekle(kure(),"#bfeaff",[q[0],q[1],.1],q[2],null,{pur:.08,cila:1})); return {orta:.72,by:1.78,yaw:-.2,pit:.14}; },
    arazi:K=>{ K.kutu("#c79a63",1.30,.22,1.30,0,.11,0,{r:.07,pur:.8,cila:.1}); K.kutu("#6cc46a",1.32,.16,1.32,0,.27,0,{r:.07,pur:.7,cila:.2}); K.ekle(sil(.035,.035,1.02,14),"#f3f7f8",[-.30,.84,-.20],1,null,P); K.kutu("#ff6b57",.46,.30,.05,-.06,1.18,-.20,{r:.03,pur:.4}); K.kutu("#f3f7f8",.62,.30,.42,.22,.50,.18,{r:.05,pur:.5}); K.ekle(new T.ConeGeometry(.50,.28,4),"#ff8a79",[.22,.79,.18],[1,1,.78],[0,Math.PI/4,0],Object.assign({duz:true},P)); return {orta:.62,by:1.98,yaw:-.55,pit:.42}; }
  };
  M.resimKur.kl=a=>{ const ku=MODEL[a]||MODEL.gelistir; let o=KLM[a]; if(!o){ const K=new M.Montaj(), g=ku(K); o=KLM[a]=Object.assign({geo:K.bitir()},g); } if(!klMal) klMal=M.kilMal({yansi:1.0}); const kok=new T.Group(); kok.add(new T.Mesh(o.geo,klMal)); return {kok,orta:o.orta,by:o.by,yaw:o.yaw,pit:o.pit,birak(){}}; };
}

/* ------------------------------------------------------------------ */
/* OYUNA BAĞLANMA                                                       */
/* ------------------------------------------------------------------ */
/* başka ekranlar da klinik sayfalarını açabilir: klinik kapalıysa önce ona geçilir */
const klinikte=is=>{ if(ekranda()){ is(); return; } if(!U.git){ is(); return; } Promise.resolve(U.git("clinic")).then(()=>{ if(ekranda()) setTimeout(is,az()?0:260); }); };
U.tabela=()=>dene(()=>tabelaSayfa()); U.klinik={ gelistir:b=>klinikte(()=>gelistir(b)), ekip:r=>klinikte(()=>ekip(r)), hastalar:()=>klinikte(()=>hastalar()), dekor:()=>klinikte(()=>dekorAc()), duzen:()=>klinikte(()=>duzenAc()), oda:id=>klinikte(()=>odaSayfa(id)), kasa:()=>klinikte(()=>kasaSayfa()), defter:()=>klinikte(()=>defter()), tema:()=>klinikte(()=>temaSayfa()), devir:()=>devir(), get acik(){ return ekranda(); } };
(window.TEPSI_EK=window.TEPSI_EK||[]).push(function(api){
  A=api; h=api.h; if(!A.sahneImzaYenile) return;   // köprü yaması yoksa eski ekran sürer
  dene(simgeKur);
  A.sar("clinicMain",eski=>function(){ try{ return ac(); }catch(e){ console.error("klinik",e); dene(()=>{ if(E&&MOD) MOD.bit(true); }); E=null; MOD=null; SAYFA_ODA=null; SINE=null; GEL=EKP=HST=null; document.querySelectorAll(".modal.kl-s").forEach(m=>m.remove()); return eski.apply(this,arguments); } });
  A.idPrestige=()=>devir(); A.prestigeAsk=()=>devir(); A.sar("idPrCelebrate",eski=>function(){ try{ return devirKutla.apply(this,arguments); }catch(e){ console.warn("devir",e); return eski.apply(this,arguments); } });
});
})();
