/* =====================================================================
   TEPSİ · LOBİ
   ---------------------------------------------------------------------
   Ana ekran (3B ada, Dişçik, tek "sıradaki en iyi adım" balonu, sandık
   yuvaları, OYNA), ona bağlı alt sayfalar (Bugün, Yolculuk, Zorlu hasta,
   Sezon, Oyun seç, Konu seç, Sandık), Öğren sekmesi ve kutlama sahneleri.
   Ödül miktarları ve kurallar js/oyun.js'tedir; bu dosya yalnız çağırır.
   ===================================================================== */
(function(){
"use strict";
const UI=window.TEPSI_UI; if(!UI) return;
const {ik,ikR,tb,yd,cip,cubuk,halka,say,kartBas,sayfa,kutu,bildir,sirayaKoy,titres,ses,az,bekle,kare,oku,yaz}=UI;
const M=window.TEPSI_MASKOT||null, DY=window.TEPSI_DIYORAMA||null, TAU=Math.PI*2;
let A=null,h=null;

const dene=(f,y)=>{ try{ return f(); }catch(e){ console.warn("lobi",e); return y; } };
const sayi=n=>A.fmt(Math.round(n||0));
const gun=()=>new Date().toDateString();
const seviye=()=>A.levelOf(A.S.xp||0).i+1;
const kaydet=()=>{ A.save(); dene(()=>A.pushBoard()); };
const oran=(a,b)=>b>0?Math.max(0,Math.min(1,a/b)):0;
const ekle=(el,...k)=>{ k.flat().forEach(x=>{ if(x!=null&&x!==false) el.append(x); }); return el; };

/* ------------------------------------------------------------------ */
/* KÜÇÜK 3B RESİMLER: önce ikon, sırası gelince modelden çizilmiş resim */
/* ------------------------------------------------------------------ */
const RHZ=new Set(), RSR=[]; let rT=0, perdede=false;
function resimKoy(el,ad,px,yedek){
  if(el.dataset.r===ad) return el; el.dataset.r=ad; const k=ad+"@"+px;
  const koy=()=>{ if(el.dataset.r!==ad||!M) return; const i=M.resimE(ad,px); if(i){ RHZ.add(k); el.replaceChildren(i); } };
  if(RHZ.has(k)||M&&M.resimVar(ad,px)) koy(); else { if(yedek&&!el.firstChild) el.append(ikR(yedek,Math.round(px*.72))); if(M){ RSR.push(koy); resimTik(); } } return el;
}
/* UI.resim("sandik:2",56,"sandik") → <span>; 3B resim hazır olunca ikonun yerine geçer */
function resim(ad,px,yedek,sinif){ return resimKoy(h("span",{class:"rs"+(sinif?" "+sinif:""),style:{width:px+"px",height:px+"px"},"aria-hidden":"true"}),ad,px,yedek); }
function resimTik(){ if(rT||!RSR.length) return; rT=setTimeout(()=>{ rT=0; if(!M.resimHazir()){ resimTik(); return; } const t0=performance.now(); do{ const f=RSR.shift(); if(f) dene(f); }while(RSR.length&&performance.now()-t0<(perdede?20:4)); resimTik(); },perdede?0:70); }
/* perde kapalıyken bekleyen resimleri bitirir */
async function resimBitir(enCok){ const t0=performance.now(); while(RSR.length&&performance.now()-t0<enCok){ const f=RSR.shift(); dene(f); await kare(1); } }

/* ------------------------------------------------------------------ */
/* AŞAMALI AÇILIM: çalışma özellikleri hep açık, oyun katmanları sırayla */
/* ------------------------------------------------------------------ */
const HEPSI=["yol","sandik","klinik","boss","sinif","sezon","sehir","takviye","prestij"];
const ACILIM={
  klinik:{t:"Klinik bölümü",d:"Kazandığın jetonlarla kendi kliniğini kur. Hastalar gelsin, sen yokken bile kasan dolsun.",im:"klinik:1",ik:"hediye",git:()=>UI.git("clinic")},
  boss:{t:"Zorlu hasta",d:"Her hafta yeni bir zorlu hasta gelir. Doğru cevapların onu tedavi eder; sınıfça yenerseniz ödül herkesin.",im:"boss:1",ik:"canavar",git:()=>bossSayfa()},
  sinif:{t:"Sınıf",d:"Haftalık ligde yarış, arkadaşlarının kliniklerini gez.",im:"kupa",ik:"kupa",git:()=>UI.git("league")},
  sehir:{t:"Şehir",d:"Bütün sınıfın klinikleri aynı şehirde. Haritada gezin, komşularını ziyaret et.",im:"sehir",ik:"yol",git:()=>UI.git("city")}
};
const YENI=[];
function ui2(){
  const S=A.S; let U=S.ui2; if(U&&U.v===1&&U.unl) return U;
  U=S.ui2={v:1,unl:{}}; const t=Date.now();
  /* bu sürümden önce oynamış olan hiçbir şeyi kilitli bulmaz */
  if(A.DEMO||(S.games||0)>0||(S.xp||0)>=500||(S.clinic&&S.clinic.landTier>=0)){ HEPSI.forEach(k=>{ U.unl[k]=t; }); if(!A.DEMO) U.yeni=1; }
  return U;
}
function acik(x){
  if(HEPSI.indexOf(x)<0) return true; const U=ui2(); if(U.unl[x]) return true;
  const S=A.S, s=seviye(), g=S.games||0, v=S.firstShift==="paid";
  const K={ yol:g>0||v, sandik:g>0, klinik:v||(S.clinic&&S.clinic.landTier>=0)||s>=2, boss:s>=2, sinif:s>=3, sezon:s>=3, sehir:s>=4, takviye:s>=4, prestij:s>=7 };
  if(!K[x]) return false; U.unl[x]=Date.now(); if(ACILIM[x]) YENI.push(x); dene(()=>A.save()); setTimeout(kilitSirala,400); return true;
}
function kilitSirala(){ if(YENI.length) sirayaKoy("kilit",bitti=>{ const L=YENI.splice(0); if(!L.length) return false; acilimPenceresi(L,bitti); },{onc:6,yer:"lobi"}); }
function acilimPenceresi(L,bitti){
  const ilk=ACILIM[L[0]]; let git=null;
  kutu({ im:h("div",{class:"lb-acilim"}, L.map(k=>resim(ACILIM[k].im,L.length>1?84:132,ACILIM[k].ik))), baslik:L.length>1?"Yeni bölümler açıldı":ilk.t+" açıldı",
    ic:h("div",{class:"lb-acl"}, L.map(k=>h("p",null, L.length>1?h("b",null,ACILIM[k].t+": "):null, ACILIM[k].d))),
    dugmeler:[ L.length===1?{t:"Göster",renk:"sari",tikla:()=>{ git=ilk.git; }}:null, {t:L.length>1?"Harika":"Sonra bakarım",renk:L.length>1?"sari":"beyaz"} ].filter(Boolean),
    kapaninca:()=>{ setTimeout(()=>{ bitti(); git&&git(); },180); } }); ses("up"); titres("odul");
}

/* ------------------------------------------------------------------ */
/* ALINABİLİR ÖDÜLLER VE ALMA İŞLERİ                                    */
/* ------------------------------------------------------------------ */
const S_=()=>A.S;
const gunlukVar=()=>!A.idLoginInfo().claimed;
const hazirSandik=()=>A.idChests().find(c=>A.idChState(c)==="ready")||null;
const bossOdul=()=>{ const i=A.idBossInfo(); return i.dead&&!i.B.claimed&&i.B.dmg>=A.ID_BOSS_MIN; };
const siradakiAdim=()=>{ const S=S_(); S.quest=S.quest||{c:{}}; return A.QUESTS.find(q=>!S.quest.c[q.id])||null; };
function adimAl(){ const q=siradakiAdim(); if(!q||!q.ok()) return 0; const S=S_(); S.quest.c[q.id]=Date.now(); S.coins+=q.r; kaydet(); return q.r; }
const sezonAlinacak=()=>{ const P=A.prog(), n=A.seasonTier(), L=[]; for(let k=1;k<=n;k++) if(!P.season.claimed[k]) L.push(k); return L; };
const haftalikler=()=>A.WEEKLY.filter(q=>!q.req||A.brOpened(q.req));
const haftaAlinacak=()=>{ const P=A.prog(); return haftalikler().filter(q=>!P.week.claimed[q.k]&&(P.week.c[q.k]||0)>=q.goal); };
const kariyerHazir=()=>{ const C=A.careerState(); return !C.done&&A.CAREER[C.ch].obj.every(A.objDone); };
const zayifN=()=>{ const w=S_().weak||{}; return Object.keys(w).filter(id=>A.BYID[id]&&(A.BYID[id].o||A.BYID[id].src)).length; };
/* Bugün durakları: 5 soru günün hediyesi, 10 çark, 20 günlük görevler, 40 üstün başarı. Tutarlar oyun.js EKO tablosundan gelir */
const DURAK=[5,10,20,40];
function durakDurum(k){ const S=S_(), n=A.studyToday(), D=S.daily; D.claimed=D.claimed||{};
  const alindi= k===5? !!(A.idPet().dq&&A.idPet().dq.done) : k===10? S.spinDay===gun() : k===20? !!(D.claimed.games&&D.claimed.answers) : !!D.claimed.accuracy;
  return alindi?"alindi":n>=k?"hazir":"bekle"; }
function durakJeton(k){ const T=id=>(A.DAILY_TASKS.find(t=>t.id===id)||{}).reward||0, C=(S_().daily.claimed||{}); return k===5?25*A.EKO.durak : k===20? (C.games?0:T("games"))+(C.answers?0:T("answers")) : k===40? T("accuracy") : 0; }
function durakAl(k){ if(k===10||durakDurum(k)!=="hazir") return 0; const S=S_(), D=S.daily, j=durakJeton(k);
  if(k===5) A.idPet().dq={done:true,ok:true}; else if(k===20) D.claimed.games=D.claimed.answers=true; else D.claimed.accuracy=true; S.coins+=j; kaydet(); return j; }
const bugunAlinacak=()=>(gunlukVar()?1:0)+DURAK.filter(k=>durakDurum(k)==="hazir").length;
function carkDondur(){ const S=S_(); if(S.spinDay===gun()||A.studyToday()<10) return null; const L=A.SPIN; let r=Math.random()*L.reduce((a,p)=>a+p.w,0),k=0; while(k<L.length-1&&r>L[k].w){ r-=L[k].w; k++; } S.spinDay=gun(); const ek=L[k].f(); kaydet(); return {k,t:ek||L[k].t}; }
const yolculukAlinacak=()=>{ const q=siradakiAdim(); return (q&&q.ok()?1:0)+haftaAlinacak().length+(kariyerHazir()?1:0); };

/* jetonların cüzdana uçuşu: 3B jeton resmiyle */
function jetonUc(x,y,k){
  const hd=[document.querySelector(".g-hud:not([hidden]) .g-coins"),...document.querySelectorAll(".coinbtn"),document.querySelector(".m-hud .m-chip")].find(e=>e&&e.getBoundingClientRect().width>0); if(!hd||az()) return;
  const r=hd.getBoundingClientRect(), tx=r.left+19, ty=r.top+r.height/2, n=Math.max(3,Math.min(12,k||6));
  for(let i=0;i<n;i++){ const c=resim("jeton",28,"jeton","lb-ucan"); c.style.left=(x-14)+"px"; c.style.top=(y-14)+"px"; document.body.append(c); const dx=tx-x,dy=ty-y,a=Math.random()*TAU,q=26+Math.random()*46;
    c.animate([{transform:"translate(0,0) scale(.3)",opacity:0},{transform:`translate(${Math.cos(a)*q}px,${Math.sin(a)*q-14}px) scale(1.05) rotate(${a*60}deg)`,opacity:1,offset:.28,easing:"cubic-bezier(.5,0,.8,.4)"},{transform:`translate(${dx}px,${dy}px) scale(.62) rotate(${a*200}deg)`,opacity:1}],{duration:620+i*46,delay:i*22,easing:"cubic-bezier(.2,.8,.4,1)",fill:"both"}).onfinish=()=>{ c.remove(); if(i%3===0){ titres(6); } }; }
  setTimeout(()=>{ hd.classList.remove("bump"); void hd.offsetWidth; hd.classList.add("bump"); },640);
}
const merkez=el=>{ const r=el.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; };

/* ------------------------------------------------------------------ */
/* OYUN VE KONU SEÇİMİ                                                  */
/* ------------------------------------------------------------------ */
const KISA={s_steril:"Sterilizasyon",s_asistan:"Asistanlık",s_pedo:"Pedodonti",s_endo:"Endodonti",s_perio:"Periodontoloji",s_cer:"Cerrahi",s_protez:"Protez",s_restor:"Restoratif",s_pato:"Patoloji",s_orto:"Ortodonti"};
const MODLAR=[
  {k:"quiz",t:"Hızlı sınav",d:"10 soru, soru başına 25 saniye",ik:"simsek",renk:"sari",n:()=>A.selected(A.P.mcq).length,en:4},
  {k:"gorsel",t:"Bu alet ne?",d:"Fotoğraftaki aleti tanı, 10 soru",ik:"galeri",renk:"mavi",n:()=>A.selected(A.P.img).length+A.selected(A.P.mcq).filter(x=>x.img).length,en:4},
  {k:"dy",t:"Doğru mu, yanlış mı?",d:"60 saniye, kartı sağa ya da sola savur",ik:"sure",renk:"yesil",n:()=>A.selected(A.P.tf).length,en:5},
  {k:"sira",t:"Sırala",d:"Klinik adımları doğru sıraya diz",ik:"sira",renk:"mor",n:()=>A.selected(A.P.order).length,en:1},
  {k:"esle",t:"Eşleştir",d:"Birbirine ait olanları çizgiyle bağla",ik:"yol",renk:"pembe",n:()=>A.selected(A.P.match).length,en:1},
  {k:"exam",t:"Deneme sınavı",d:"25 karışık soru, gerçek sınav provası",ik:"sinav",renk:"mercan",n:()=>A.selected(A.P.mcq).length,en:15},
  {k:"weak",t:"Zayıf noktalarım",d:"Yanlış bildiklerini yeniden çöz",ik:"hedef",renk:"tea",n:zayifN,en:3}
];
const modBul=k=>MODLAR.find(m=>m.k===k)||MODLAR[0];
const modUygun=m=>dene(()=>m.n()>=m.en,true);
function modSecili(){ const m=modBul(oku("tepsi.mod","quiz")); return modUygun(m)?m:MODLAR[0]; }
const bolumler=()=>A.SECTIONS.filter(sc=>sc.mods.every(id=>A.SEL.has(id)));
function konuAdi(){ const L=bolumler(), n=A.SECTIONS.length; if(L.length>=n||A.SEL.size>=A.MODS.length) return "Tüm konular"; if(L.length===1&&A.SEL.size===L[0].mods.length) return KISA[L[0].id]||L[0].name; return L.length?L.length+" konu":A.SEL.size+" alt konu"; }
function basla(m,opt,el){ m=m||modSecili(); const p=el?merkez(el):[innerWidth/2,innerHeight*.8]; daireGecis(p[0],p[1],()=>{ if(m.k==="weak") A.start("quiz",{weak:true,mods:null}); else A.start(m.k,Object.assign({mods:null},opt||{})); }); }
/* düğmeden açılan daire ile ekran geçişi */
function daireGecis(x,y,is){
  if(az()||!document.body.animate||!window.CSS||!CSS.supports("clip-path","circle(10px at 10px 10px)")){ is(); return; }
  const r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+20, el=h("div",{class:"lb-daire","aria-hidden":"true"}); document.body.append(el);
  const a=el.animate([{clipPath:`circle(0px at ${x}px ${y}px)`},{clipPath:`circle(${r}px at ${x}px ${y}px)`}],{duration:260,easing:"cubic-bezier(.4,0,.6,1)",fill:"forwards"}); let bit=false;
  const son=()=>{ if(bit) return; bit=true; try{ is(); }finally{ requestAnimationFrame(()=>requestAnimationFrame(()=>{ el.animate([{opacity:1},{opacity:0}],{duration:200,fill:"forwards"}); setTimeout(()=>el.remove(),230); })); } }; a.onfinish=son; setTimeout(son,420);
}

/* ------------------------------------------------------------------ */
/* SIRADAKİ EN İYİ ADIM: balonda tek bir öneri                          */
/* ------------------------------------------------------------------ */
/* → {im:[ad,yedek] | ikon adı, m:metin, t:düğme, f:iş, asagi:OYNA'yı gösterir} */
function adim(){
  const S=S_(), c=S.clinic, n=A.studyToday();
  if(!S.games&&S.firstShift!=="paid"&&c.landTier<0&&!A.DEMO) return {im:["kitap","kart"],m:"Deniz muayene için bekliyor. Tepsisini birlikte hazırlayalım!",t:"Başla",f:()=>A.firstShift()};
  if(gunlukVar()) return {im:["hediye","hediye"],m:"Bugünün hediyesi hazır, seni bekliyor!",t:"Aç",f:()=>bugun()};
  const hz=hazirSandik(); if(hz) return {im:["sandik:"+hz.t,"sandik"],m:A.ID_CH[hz.t].t+" açılmaya hazır!",t:"Aç",f:()=>sandikAc(hz)};
  if(acik("boss")&&bossOdul()) return {im:["boss:"+A.ID_BOSSES.indexOf(A.idBossInfo().D),"canavar"],m:"Zorlu hastayı iyileştirdiniz! Ödül payın hazır.",t:"Al",f:()=>bossSayfa()};
  const q=siradakiAdim(); if(q&&q.ok()) return {im:["yildiz","yildiz"],m:`“${q.t}” tamam!`,t:"+"+q.r+" al",f:el=>{ const p=merkez(el), r=adimAl(); if(r){ odulPat(); jetonUc(p[0],p[1],8); bildir("+"+r+" jeton",{im:"jeton"}); } tazele(); }};
  if(S.firstShift==="paid"&&c.buildTier<1){ const arsa=c.landTier<0, bedel=arsa?A.CLINIC_LANDS[0].price:A.CLINIC_BUILDS[0].price, ek=Math.max(0,bedel-S.coins-A.clinicPending()), im=["klinik:"+(arsa?-1:1),"hediye"];
    if(!ek) return {im,m:arsa?"Arsa alacak kadar jetonun var. Kliniğini kuralım!":"Arsan hazır. İlk muayene odanı açalım!",t:arsa?"Arsa al":"Odayı aç",f:()=>A.shiftBuild()};
    if(!arsa&&!S.roomGrant) return {im,m:`İlk odan için ${sayi(ek)} jeton eksik. Kısa bir vaka çöz, eksiği tamamlayalım.`,t:"Çöz",f:()=>A.roomCase()};
    return {im,m:`${arsa?"Arsan":"İlk odan"} için ${sayi(ek)} jeton kaldı. Oynadıkça dolar!`,asagi:true}; }
  if(kariyerHazir()&&acik("yol")) return {im:["kitap","kart"],m:"Defne Hoca'nın bölüm sınavına hazırsın!",t:"Gir",f:()=>yolculuk()};
  if(acik("yol")&&haftaAlinacak().length) return {im:["yildiz","yildiz"],m:"Haftalık görevini bitirdin, ödülünü al!",t:"Al",f:()=>yolculuk()};
  if(DURAK.some(k=>durakDurum(k)==="hazir")) return durakDurum(10)==="hazir"? {im:"cark",m:"Şans çarkını çevirme hakkın var!",t:"Çevir",f:()=>carkAc()} : {im:["jeton","jeton"],m:`Bugün ${n} soru çözdün, ödülün hazır!`,t:"Al",f:()=>bugun()};
  if(acik("sezon")&&sezonAlinacak().length) return {im:"madalya",m:`Sezonda ${sezonAlinacak().length} ödülün birikti!`,t:"Al",f:()=>sezon()};
  if(!n&&yukleOner()) return {im:"yukle",m:"Tepsi'yi telefonuna yükle, tam ekran ve internetsiz açılsın!",t:"Yükle",f:()=>{ ui2().yk=[A.localDayKey(),9]; kaydet(); UI.yukle(); tazele(); }};
  if(n>0&&n<20) return {im:null,m:`${20-n} soru daha çözersek klinik tam verimle çalışır.`,asagi:true};
  const z=zayifN(); if(z>=3&&!S.daily.rxDone&&n>=20) return {im:"recete",m:`${z} zayıf noktan var. Reçeteyi çözüp güçlenelim mi?`,t:"Çöz",f:()=>recete()};
  if(n>=20&&UI.uygulama){ const g=dene(()=>UI.uygulama.gunun(),null); if(g&&!g.bugun) return {im:()=>g.resim(50),m:"Günün uygulaması: "+g.ad+". İlk oynayışta tam ödül!",t:"Oyna",f:()=>g.ac()}; }
  if(q&&acik("klinik")) return {im:["yildiz","yildiz"],m:"Sıradaki hedef: "+q.t+".",t:"Git",f:()=>adimGit(q)};
  const L=(A.ID_PET_SAY[A.idPetMood()]||A.ID_PET_SAY.ok), s=L[Math.floor(Date.now()/600000)%L.length]; return {im:null,m:String(s).replace(/\p{Extended_Pictographic}\uFE0F?/gu,"").trim(),asagi:n<20};
}
/* yükleme önerisi: birkaç oyun oynamış öğrenciye en çok üç ayrı günde, henüz soru çözmemişken gösterilir */
function yukleOner(){ if(!UI.yukleYolu||!UI.yukleYolu()||(S_().games||0)<3) return false; const U=ui2(), g=A.localDayKey(), k=Array.isArray(U.yk)?U.yk:["",0]; if(k[0]===g) return k[1]<=3; if(k[1]>=3) return false; U.yk=[g,k[1]+1]; kaydet(); return true; }
function adimGit(q){ if(q.go==="clinic") UI.git("clinic"); else basla(modBul(q.go==="exam"?"exam":"quiz")); }
function recete(){ A.openCoachRx(()=>{ if(A.sekme==="ogren") ogren(); else tazele(); }); }

/* ------------------------------------------------------------------ */
/* 3B SAHNE                                                             */
/* ------------------------------------------------------------------ */
let D=null, Dz="", Dk=0, De=0, L=null, sonBitis=null, sonSelam=0;
const evreNo=()=>dene(()=>A.idPetStage(),0);
const katNo=()=>{ const c=S_().clinic||{}; return c.landTier<0||!(c.buildTier>=1)?-1:Math.min(10,c.buildTier); };
/* bugün hiç soru çözülmediyse Dişçik yalnız geceleri uykuludur; gündüz seni neşeyle karşılar */
const RUHLAR={sad:"iyi",sleepy:"iyi",ok:"iyi",happy:"mutlu",wow:"coskulu"};
const ruhAdi=()=>{ const r=dene(()=>A.idPetMood(),"ok"), s=new Date().getHours(); return (r==="sleepy"||r==="sad")&&(s>=23||s<6)?"uykulu":RUHLAR[r]||"iyi"; };
const imza=()=>[dene(()=>A.campusSeason(),"yaz"),dene(()=>A.todIsNight(),false)?1:0,dene(()=>A.todIsSunset(),false)?1:0,oku("tepsi.yilbasi","")].join("|");
const ustPx=()=>{ const e=document.querySelector(".g-hud:not([hidden])"); return e?e.getBoundingClientRect().bottom:64; };
/* telefon yan tutulunca panel sağda durur: sahne soldaki boşluğa ortalanır */
const yatay=()=>innerWidth>innerHeight&&innerHeight<=520, sagPx=()=>yatay()&&L&&L.balon?Math.max(0,innerWidth-L.balon.getBoundingClientRect().left):0;
const altPx=()=>{ if(yatay()){ const t=document.querySelector(".m-tabbar"); return (t?t.offsetHeight:62)+2; } if(!L||!L.balon) return innerHeight*.36; const r=L.balon.getBoundingClientRect(); return r.height? Math.max(60,innerHeight-r.top) : innerHeight*.36; };
function sahneKur(){ if(D){ D.birak(); D=null; } Dz=imza(); const z=Dz.split("|"); Dk=katNo(); De=evreNo(); D=DY.kur({evre:De,kat:Dk,mevsim:z[0],gece:z[1]==="1",aksam:z[2]==="1",ust:ustPx,alt:altPx,sag:sagPx,uyku:ruhAdi()==="uykulu",her:kasaYer}); return D; }
async function sahneAc(){
  const K=L; if(!K) return; if(!M||!DY||!dene(()=>DY.hazir(),false)){ duzSahne(); return; }
  if(D&&D.canli&&Dz===imza()){ D.goster(K.kap); esitle(); selam(); return; }
  const p=UI.perde({baslik:"Dişçik hazırlanıyor"}); perdede=true; M.sakHazir();
  try{ await kare(2); await bekle(30); await M.sakHazir(); if(L!==K) return; if(!dene(sahneKur,null)){ duzSahne(); return; }
    const isi=D.goster(K.kap); esitle(); await isi; if(L!==K) return; if(TEPSI_GFX.DERLEME.hata){ const d=D; D=null; dene(()=>d.birak()); duzSahne(); return; }   /* ekran kartı sahneyi kuramadı: çizim Dişçik */
    await kare(2); await resimBitir(900); D&&D.giris&&D.giris(); let son=performance.now(), iyi=0; const t0=son; while(performance.now()-t0<1500&&iyi<4){ await kare(1); const n=performance.now(); iyi=n-son<60?iyi+1:0; son=n; }
  } finally { perdede=false; p.ac(); setTimeout(()=>dene(()=>M.sakBitir()),6000); }
  if(L===K) setTimeout(selam,260);
}
/* WebGL yoksa: düz arka plan ve çizim Dişçik */
function duzSahne(){ if(!L) return; L.kok.classList.add("duz"); const w=h("button",{type:"button",class:"lb-duz","aria-label":"Dişçik'i sev",onclick:()=>sev()}, dene(()=>{ const r=A.idPetMood(); return A.idPetSvg(evreNo(),(r==="sleepy"||r==="sad")&&ruhAdi()!=="uykulu"?"happy":r); },null)); L.kap.replaceChildren(w); }
/* klinik büyüdüyse maketi, Dişçik büyüdüyse kılığını günceller */
function esitle(){ if(!D||!D.canli) return; const e=evreNo(), k=katNo(); if(e!==De){ De=e; D.evre(e); } if(k!==Dk){ const buyudu=k>Dk; Dk=k; D.klinik(k,buyudu); } D.ruh(ruhAdi()); const hz=hazirSandik(), t=hz?hz.t:null; if(L&&L.san!==t){ L.san=t; D.sandik(t); } }
function selam(){ if(!D||!D.gorunur) return; const t=performance.now(), b=sonBitis; sonBitis=null; if(b){ const g=b.g||{}, l=g.log||[], o=l.length?l.filter(x=>x.ok).length/l.length:0; D.yap(o>=.8?"kutla":o>=.5?"zipla":"dusun"); if(o>=.8) D.patlat("konfeti",{y:2.0,n:40}); sonSelam=t; return; } if(t-sonSelam>25000||!sonSelam){ sonSelam=t; D.yap("selam"); } }
function odulPat(){ if(D&&D.gorunur){ D.yap("zipla"); D.patlat("yildiz",{y:1.5,n:26}); } ses("up"); titres("odul"); }

/* parmak: sürükle = döndür, dokun = etkileş */
function parmak(kap){
  let b=null; kap.addEventListener("pointerdown",e=>{ b={x:e.clientX,sx:e.clientX,sy:e.clientY,t:performance.now(),surdu:false}; try{ kap.setPointerCapture(e.pointerId); }catch(x){} if(D) D.uyan(); });
  kap.addEventListener("pointermove",e=>{ if(!D||!D.gorunur) return; const r=kap.getBoundingClientRect(); if(b){ if(!b.surdu&&Math.abs(e.clientX-b.sx)>9){ b.surdu=true; b.x=e.clientX; } if(b.surdu){ D.surukle(e.clientX-b.x); b.x=e.clientX; } } D.bak((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1); });
  const bit=e=>{ const s=b; b=null; if(!D||!s) return; D.suruBirak(); if(e.type==="pointercancel"||s.surdu||performance.now()-s.t>650||Math.abs(e.clientY-s.sy)>14) return; const r=kap.getBoundingClientRect(), n=dene(()=>D.dokun(e.clientX-r.left,e.clientY-r.top),null);
    if(n==="sandik"){ const c=hazirSandik(); if(c) sandikAc(c); } else if(n==="maskot") sev(); else if(n==="klinik"){ titres("sec"); UI.git("clinic"); } };
  kap.addEventListener("pointerup",bit); kap.addEventListener("pointercancel",bit);
}
/* Dişçik'i sevmek: günde bir +5 jeton, her dokunuşta yeni bir bilgi */
let ipT=0;
function sev(){
  const P=A.idPet(), ilk=!P.petted, ip=UI.ipucuSoru();
  if(D&&D.gorunur){ D.yap("gidik"); D.maskot.gozTuru(2,1.3); D.patlat("kalp",{y:1.7,n:ilk?16:8}); } ses("ok"); titres("orta");
  if(ilk){ P.petted=true; S_().coins+=5; const p=D&&D.gorunur?D.nokta("maskot"):null; jetonUc(p?p.x:innerWidth/2,p?p.y+60:innerHeight*.4,4); } A.save();
  if(L&&ip){ balonYaz({im:"ampul",m:String(ip.o[0]),ust:ip.q,ipucu:true}); clearTimeout(ipT); ipT=setTimeout(()=>{ if(L) balon(); },11000); }
}

/* klinik maketinin üstündeki kasa balonu */
function kasaDurum(){ if(!acik("klinik")||!dene(()=>A.clinicHasBuilding(),false)) return 0; const n=A.clinicPending(); return n>=20&&A.clinicElapsed()>=.2?n:0; }
function kasa(){ if(!L) return; const n=kasaDurum(), k=L.kasa; k.hidden=!n; if(n){ k.querySelector("b").textContent=sayi(n); k.setAttribute("aria-label",`Klinik kasası: ${sayi(n)} jeton, topla`); k.classList.toggle("dolu",A.clinicElapsed()>=A.idCapH()-.01); kasaYer(); } }
function kasaYer(){ if(!L||!D||L.kasa.hidden) return; const p=D.nokta("klinik"), w=L.kap.clientWidth, x=Math.max(56,Math.min(w-sagPx()-104,p.x)), y=Math.max(ustPx()+26,p.y); if(Math.abs(x-(L.kx||0))+Math.abs(y-(L.ky||0))<.4) return; L.kx=x; L.ky=y; L.kasa.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; }
function kasaAl(){ const p=L&&!L.kasa.hidden?merkez(L.kasa):[innerWidth/2,innerHeight*.35], n=A.collectClinicIncome(); if(!n) return 0; kaydet(); titres("odul"); if(D&&D.gorunur){ const q=D.nokta("klinik"); D.patlat("jeton",{x:.6,y:2.4,z:-4.6,n:30}); D.yap("zipla"); void q; } jetonUc(p[0],p[1],10); tazele(); return n; }
/* verim düşükken toplamak kazancı düşürür: önce seçenek sunulur */
function kasaTopla(){
  const n=A.clinicPending(), m=A.studyMult(), tam=Math.min(A.clinicDailyLeft(),Math.floor(n/Math.max(.1,m))); if(!n) return;
  if(m>=1||tam-n<80||oku("tepsi.kasaGun","")===gun()){ kasaAl(); return; }
  yaz("tepsi.kasaGun",gun()); const kal=20-A.studyToday(); kutu({im:resim("jeton",92,"jeton"),kapanir:true,baslik:"Kasayı şimdi mi alalım?",metin:`Bugün ${kal} soru daha çözersen klinik tam verime çıkar ve kasada yaklaşık ${sayi(tam)} jeton olur.`,dugmeler:[{t:`${kal} soru çöz, ${sayi(tam)} al`,renk:"sari",tikla:()=>basla(modBul("quiz"))},{t:`Şimdi ${sayi(n)} al`,renk:"beyaz",tikla:()=>kasaAl()}]});
}

/* ------------------------------------------------------------------ */
/* LOBİ EKRANI                                                          */
/* ------------------------------------------------------------------ */
function yan(ad,im,tikla,sinif){ const n=h("i",{class:"nokta",hidden:true}), y=h("b",null,ad), b=h("button",{type:"button",class:"lb-yd "+(sinif||""),onclick:()=>{ titres("sec"); tikla(); }}, h("span",{class:"lb-yd-im"},im), y, n); b.nokta=v=>{ n.hidden=!v; n.classList.toggle("bos",v===true); n.textContent=v===true?"":String(v||""); }; b.yazi=t=>{ if(y.textContent!==t) y.textContent=t; }; return b; }
function lobi(){
  A.sekme="home"; dene(()=>A.leagueState()); dene(()=>A.careerState()); dene(()=>A.prog()); dene(()=>{ A.idPerks(); A.idApplyDisc(); });
  const K={san:undefined};
  K.kap=h("div",{class:"lb-sahne mk-kap"}); parmak(K.kap);
  K.kasa=h("button",{type:"button",class:"lb-kasa",hidden:true,onclick:()=>kasaTopla()}, resim("jeton",28,"jeton"), h("b",null,""));
  /* sol: günlük iş · sağ: haftalık/aylık yarış */
  K.hBugun=halka({boy:50,kalin:6,oran:0,renk:"var(--t-mercan)",zemin:"#FFE3DE",ic:h("span",{class:"lb-hs"},"0")}); K.hYol=halka({boy:50,kalin:6,oran:0,renk:"var(--t-tea)",zemin:"#D5EFEA",ic:ikR("yol",26)}); K.hSezon=halka({boy:50,kalin:6,oran:0,renk:"var(--t-mor)",zemin:"#E5DEFF",ic:h("span",{class:"lb-hs"},"1")});
  K.bugun=yan("Bugün",K.hBugun,bugun,"r-mercan"); K.yol=yan("Yolculuk",K.hYol,yolculuk,"r-tea"); K.bossIm=h("span",{class:"rs",style:{width:"46px",height:"46px"}}); K.bossCan=cubuk(1,"mercan"); K.boss=yan("Zorlu hasta",h("span",{class:"lb-boss"},K.bossIm,K.bossCan),bossSayfa,"r-mercan"); K.sezon=yan("Sezon",K.hSezon,sezon,"r-mor");
  K.balon=h("div",{class:"lb-balon",role:"status"}); K.sandik=h("div",{class:"lb-sandik",role:"group","aria-label":"Sandık yuvaları"});
  K.konu=h("button",{type:"button",class:"lb-sec","aria-label":"Konu seç",onclick:()=>{ titres("sec"); konuSec(); }}, ik("konu",24), h("b",null,"")); K.mod=h("button",{type:"button",class:"lb-sec","aria-label":"Oyun seç",onclick:()=>{ titres("sec"); modSec(); }}, h("span",{class:"lb-sec-ik"}), h("b",null,""));
  K.oynaAlt=h("small",null,""); K.oyna=h("button",{type:"button",class:"lb-oynab",onclick:()=>{ titres("orta"); basla(null,null,K.oyna); }}, h("span",null,"OYNA"), K.oynaAlt);
  K.alt=h("div",{class:"lb-alt"}, K.balon, K.sandik, h("div",{class:"lb-oyna"},K.konu,K.oyna,K.mod));
  K.kok=h("div",{class:"lobi"}, K.kap, h("div",{class:"lb-golge","aria-hidden":"true"}), h("div",{class:"lb-yan sol"},K.bugun,K.yol), h("div",{class:"lb-yan sag"},K.boss,K.sezon), K.kasa, K.alt, h("button",{type:"button",class:"gizli-yazi",onclick:()=>sev()},"Dişçik'i sev, yeni bilgi öğren"));
  A.screen(K.kok); L=K; K.gun=gun(); A.temizle(()=>{ if(D&&D.canli) D.gizle(); if(L===K) L=null; clearTimeout(ipT); });
  tazele(); sahneAc(); A.every(1000,tik);
  yenilik(); insFark(); A.idPetEvoCheck(); A.idWelcome(); ligSonuc(); sesSor();
}
/* bütün lobi parçalarını yerinde günceller */
function tazele(){
  if(!L||!L.kok.isConnected) return; const S=S_(), n=A.studyToday();
  L.hBugun.oran(oran(n,20)); L.hBugun.querySelector(".lb-hs").replaceChildren(n>=20?(()=>{ const i=ikR("alev",26); return i; })():String(n)); L.bugun.nokta(bugunAlinacak()); L.bugun.setAttribute("aria-label",`Bugün: ${n} soru çözdün`);
  L.yol.hidden=!acik("yol"); const C=A.careerState(); if(!C.done){ const O=A.CAREER[C.ch].obj; L.hYol.oran(O.reduce((a,o)=>a+oran(A.objVal(o),A.objGoal(o)),0)/O.length); } else L.hYol.oran(1); L.yol.nokta(yolculukAlinacak());
  L.boss.hidden=!acik("boss"); const B=A.idBossInfo(); resimKoy(L.bossIm,"boss:"+Math.max(0,A.ID_BOSSES.indexOf(B.D)),46,"canavar"); L.bossCan.oran(oran(B.left,B.hp)); L.boss.classList.toggle("yenildi",B.dead); L.boss.nokta(bossOdul()?1:0);
  L.sezon.hidden=!acik("sezon"); const sp=A.prog().season.sp, t=A.seasonTier(); L.hSezon.oran(t>=A.SEASON_TIERS?1:(sp%A.SP_TIER)/A.SP_TIER); L.hSezon.querySelector(".lb-hs").textContent=t; L.sezon.nokta(sezonAlinacak().length);
  const m=modSecili(); L.konu.querySelector("b").textContent=konuAdi(); L.mod.querySelector(".lb-sec-ik").replaceChildren(ik(m.ik,24)); L.mod.querySelector("b").textContent="Oyun seç"; L.oynaAlt.textContent=m.t; void S;
  sandiklar(); balon(); kasa(); esitle(); dene(()=>A.updateTabBar());
}
function balonYaz(a){
  const im=a.im? (typeof a.im==="function"? h("span",{class:"rs",style:{width:"50px",height:"50px"}},dene(a.im,null)) : Array.isArray(a.im)? resim(a.im[0],46,a.im[1]) : h("span",{class:"ikon-kare r-"+(a.ipucu?"sari":"mor"),style:{width:"44px",height:"44px"}}, UI.RENKLI[a.im]?ikR(a.im,28):ik(a.im,26))) : null;
  const d=a.t? tb({t:a.t,renk:"sari",boy:"k",tikla:(e,b)=>a.f(b)}) : null; L.balonM=a.m; L.oyna.classList.toggle("cagir",!!a.asagi); L.balon.classList.toggle("uzun",(a.m||"").length>90);
  L.balon.replaceChildren(...[im,h("p",null,a.ust?h("small",null,a.ust):null,a.m),d].filter(Boolean)); if(!az()&&L.balon.animate) L.balon.animate([{transform:"scale(.94) translateY(6px)",opacity:.4},{transform:"none",opacity:1}],{duration:240,easing:"cubic-bezier(.2,1.35,.4,1)"});
  if(D) D.yenile();
}
function balon(){ if(!L) return; clearTimeout(ipT); const a=adim(); if(a.m===L.balonM) return; balonYaz(a); if(a.asagi&&D&&D.gorunur&&!az()) setTimeout(()=>{ if(D&&D.gorunur&&L&&L.balonM===a.m) D.yap("isaretAsagi"); },2600); }

/* ---------- sandık yuvaları ---------- */
function sandiklar(){
  if(!L) return; L.sandik.hidden=!acik("sandik"); const Q=A.idChests(), imz=Q.map(c=>c.t+A.idChState(c)).join(); if(imz===L.sanImz) { sandikSaat(); return; } L.sanImz=imz;
  const kosan=!!A.idChRunning(), son=[]; for(let i=0;i<A.ID_CH_SLOTS;i++){ const c=Q[i]; if(!c){ son.push(h("button",{type:"button",class:"lb-yv bos","aria-label":"Boş sandık yuvası",onclick:()=>{ titres("sec"); yuvaBilgi(); }}, ik("arti",20))); continue; }
    const s=A.idChState(c), z=h("span",{class:"lb-yv-z"}, s==="ready"?"AÇ":s==="run"?A.idClock(c.end-Date.now()):A.idDur(A.ID_CH[c.t].min)); if(s==="run") z.dataset.son=c.end;
    son.push(h("button",{type:"button",class:`lb-yv t${c.t} ${s}`+(s==="wait"&&!kosan?" cagir":""),"aria-label":`${A.ID_CH[c.t].t}, ${s==="ready"?"açılmaya hazır":s==="run"?"açılıyor":"kapalı"}`,onclick:()=>{ titres("sec"); if(A.idChState(c)==="ready") sandikAc(c); else sandikSayfa(c); }}, resim("sandik:"+c.t,52,"sandik"), z)); }
  L.sandik.replaceChildren(...son);
}
function sandikSaat(){ if(!L) return; L.sandik.querySelectorAll("[data-son]").forEach(e=>{ e.textContent=A.idClock(+e.dataset.son-Date.now()); }); }
let tikN=0;
function tik(){ if(!L) return; tikN++; const Q=A.idChests(), imz=Q.map(c=>c.t+A.idChState(c)).join(); if(imz!==L.sanImz){ if(Q.some(c=>A.idChState(c)==="ready")){ titres("orta"); } tazele(); } else sandikSaat(); if(tikN%6===0) kasa(); if(L.gun!==gun()){ L.gun=gun(); tazele(); } if(tikN%60===0&&D&&D.canli&&Dz!==imza()&&!document.querySelector(".modal")) sahneAc(); }
function yuvaBilgi(){ kutu({im:resim("sandik:1",120,"sandik"),kapanir:true,baslik:"Sandık nasıl kazanılır?",metin:"Hızlı sınav, Bu alet ne? ve Deneme sınavını bitirince:",ic:h("div",{class:"lb-ks"}, [["%70 ve üzeri doğru","Bronz sandık",0],["%85 ve üzeri doğru","Gümüş sandık",1],["Hatasız, en az 8 soru","Altın sandık",2]].map(([a,b,t])=>h("div",{class:"satir"}, resim("sandik:"+t,44,"sandik"), h("div",{class:"orta"}, h("b",null,b), h("small",null,a))))),dugmeler:[{t:"Hızlı sınav oyna",renk:"sari",tikla:()=>basla(modBul("quiz"))}]}); }
function sandikSayfa(c){
  const C=A.ID_CH[c.t], s=sayfa({baslik:C.t,sinif:"lb-sandiks"}); let T=0;
  const ciz=()=>{ const st=A.idChState(c), kosan=A.idChRunning(), bas=ekle(h("div",{class:"lb-ssahne t"+c.t}),resim("sandik:"+c.t,150,"sandik"));
    const ic=h("div",{class:"izgara3 lb-icerik"}, [[["jeton","jeton"],`${C.coins[0]}–${C.coins[1]}`,"jeton"],[["kart","kart"],String(C.cards),"alet kartı"],["simsek",c.t===0?"%50":c.t===1?"1":"2","güçlendirici"]].map(([i,a,b])=>h("div",{class:"kart"}, Array.isArray(i)?resim(i[0],40,i[1]):h("span",{class:"ikon-kare r-mor",style:{width:"40px",height:"40px"}},ik(i,24)), h("b",null,a), h("small",null,b))));
    if(st==="ready"){ clearInterval(T); s.kapat(); sandikAc(c); return; }
    if(st==="run"){ const kal=c.end-Date.now(), hl=halka({boy:64,kalin:8,oran:1-kal/c.total,renk:"var(--t-mor)",ic:ik("saat",26)}), z=h("b",{class:"bas1"},A.idClock(kal));
      s.doldur(bas,h("div",{class:"kart satir"},hl,h("div",{class:"orta"},z,h("small",{class:"soluk"},"kaldı"))),ic); s.son(tb({t:"3 soruyla hızlandır",ik:"simsek",renk:"mor",gen:true,tikla:()=>{ s.kapat(); A.idChSpeed(c,()=>tazele()); }}),h("p",{class:"soluk minik lb-orta"},`Her doğru cevap süreyi ${A.idDur(C.min*.2)} kısaltır.`));
      clearInterval(T); T=setInterval(()=>{ if(!s.acik){ clearInterval(T); return; } const k=c.end-Date.now(); if(k<=0) ciz(); else { z.textContent=A.idClock(k); hl.oran(1-k/c.total); } },500);
    } else if(kosan){ s.doldur(bas,ic); s.son(h("p",{class:"soluk minik lb-orta"},`Aynı anda bir sandık açılır. Şimdi ${A.ID_CH[kosan.t].t.toLocaleLowerCase("tr")} açılıyor.`),tb({t:"Açılanı gör",renk:"beyaz",gen:true,tikla:()=>{ s.kapat(); sandikSayfa(kosan); }})); }
    else { s.doldur(bas,ic); s.son(tb({t:`Açmaya başla · ${A.idDur(C.min)}`,ik:"kilit",renk:"sari",gen:true,tikla:()=>{ A.idChStart(c); titres("odul"); ses("ok"); tazele(); ciz(); }})); }
  }; ciz();
}

/* ------------------------------------------------------------------ */
/* KUTLAMA SAHNELERİ: tam ekran, ortada 3B nesne                        */
/* ------------------------------------------------------------------ */
/* sahneKat({renk,ad,n3,ust,geri,kapaninca}) → {el,H,ust,alt,kapat(),konfeti()} */
function sahneKat(o){
  const kap=h("div",{class:"sk-kap mk-kap"}), ust=h("div",{class:"sk-ust"}), orta=h("div",{class:"sk-orta"}), alt=h("div",{class:"sk-alt"});
  const el=h("div",{class:"modal sahne-kat "+(o.renk||""),role:"dialog","aria-modal":"true","aria-label":o.ad||"Kutlama"}, h("div",{class:"sk-isin","aria-hidden":"true"}), kap, ust, orta, alt); document.body.append(el);
  let acik=true, sil=null; const H=M&&o.n3?dene(()=>M.yerles(kap,o.n3),null):null; if(!H){ el.classList.add("duz"); if(o.yedek) kap.append(h("div",{class:"sk-yedek"},ikR(o.yedek,150))); }
  const K={el,kap,ust,orta,alt,H,get acik(){ return acik; },
    kapat(){ if(!acik) return; acik=false; sil&&sil(); el.classList.add("git"); setTimeout(()=>{ if(H) H.birak(); el.remove(); },az()?0:230); dene(()=>o.kapaninca&&o.kapaninca()); },
    konfeti(n){ if(!H){ dene(()=>A.confetti(n||60)); return; } H.patlat("konfeti",{y:2.2,n:n||50}); }, pat(tur,p){ if(H) H.patlat(tur,p); } };
  const geriKur=()=>{ sil=UI.geri(()=>{ if(o.geri&&o.geri(K)===false){ geriKur(); return; } K.kapat(); }); }; geriKur(); return K;
}
const RESIM_AD={"🪙":"jeton","💡":"ampul","✂️":"yari","⏱️":"saat","🛡️":"kalkan","🎁":"hediye","💰":"jeton","🃏":"kart"};
function odulResmi(ic,px){ const a=RESIM_AD[ic]||RESIM_AD[String(ic).replace(/\uFE0F/g,"")]||"hediye"; return a==="jeton"||a==="hediye"||a==="kart"? resim(a,px,a) : UI.RENKLI[a]? h("span",{class:"rs",style:{width:px+"px",height:px+"px"}},ikR(a,Math.round(px*.84))) : h("span",{class:"rs",style:{width:px+"px",height:px+"px",color:"var(--t-mor)"}},ik(a,Math.round(px*.8))); }

function sandikAc(c){
  const Q=A.idChests(), i=Q.indexOf(c); if(i<0||A.idChState(c)!=="ready") return; const C=A.ID_CH[c.t];
  /* ödül önce yazılır, sonra gösterilir */
  Q.splice(i,1); const R=A.idChLoot(c.t); kaydet(); let durum=0, hizli=false;
  const K=sahneKat({ad:C.t,renk:"sk-sandik sk-t"+c.t,yedek:"sandik",n3:{tur:"sandik",t:c.t,orta:.90,boy:3.3,egim:.62},geri:()=>{ if(durum<2){ hizli=true; if(!durum) ac(); return false; } },kapaninca:()=>{ tazele(); }});
  const ip=h("p",{class:"sk-ipucu"},"Dokun ve aç"); ekle(K.ust,h("h2",null,C.t)); ekle(K.alt,ip);
  const ac=async()=>{ if(durum) return; durum=1; ip.remove(); titres("orta"); if(K.H){ K.H.nesne.salla(); await bekle(hizli?120:620); K.H.nesne.acil(); K.H.patlat("yildiz",{y:.9,n:44}); setTimeout(()=>K.konfeti(c.t===2?90:46),140); } K.el.classList.add("acik"); ses("up"); titres("buyuk"); await bekle(hizli?60:420);
    const G=h("div",{class:"sk-ganimet"}); K.orta.append(G); const E=R.loot.map(x=>({im:odulResmi(x.ic,54),t:x.tx})).concat(R.cards.map(x=>({kart:x}))); G.classList.toggle("cok",E.length>6); K.el.classList.toggle("cok",E.length>6); G.classList.toggle("dort",E.length===4);
    for(const x of E){ if(!K.acik) return; const p=x.kart; G.append(p? h("button",{type:"button",class:"sk-es kart r"+A.idRar(p),onclick:()=>A.idCardInfo(p),"aria-label":p.a}, h("span",{class:"sk-foto"},h("img",{src:p.src,alt:""})), h("b",null,p.a), h("small",null,"yeni kart")) : h("div",{class:"sk-es"}, x.im, h("b",null,x.t))); titres("hafif"); if(p&&window.TEPSI_SES&&A.sesAcik) dene(()=>TEPSI_SES.cal("yeniKart",{n:A.idRar(p)})); else ses("coin"); await bekle(hizli?70:p?380:300); }
    durum=2; ekle(K.alt,tb({t:"Topla",renk:"sari",boy:"b",gen:true,tikla:(e,b)=>{ const p=merkez(b); K.kapat(); jetonUc(p[0],p[1]-60,10); }})); };
  K.el.addEventListener("click",()=>{ if(!durum) ac(); else if(durum===1) hizli=true; });
  if(az()) hizli=true;
}

/* ---------- şans çarkı ---------- */
const CARK=[["40","jeton","#FFC531","#6B4300"],["İpucu","ampul","#2F9BFF","#fff"],["80","jeton","#FF9A3D","#5A2A00"],["Dekor","hediye","#FF7EB6","#6A0F3B"],["150","jeton","#12B5A0","#fff"],["+10 sn","saat","#7A5CFF","#fff"],["2×","yildiz","#FF6B57","#fff"],["300","kupa","#FFD95A","#6B4300"]];
const svgResim=ad=>new Promise(coz=>{ const s=ikR(ad,160), i=new Image(); s.setAttribute("xmlns","http://www.w3.org/2000/svg"); i.onload=()=>coz(i); i.onerror=()=>coz(null); i.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s.outerHTML); });
const uzerineResim=ad=>new Promise(coz=>{ const u=M&&dene(()=>M.resim(ad,160),null); if(!u){ svgResim(ad).then(coz); return; } const i=new Image(); i.onload=()=>coz(i); i.onerror=()=>coz(null); i.src=u; });
function carkCiz(x,b,D2,IM){ const n=D2.length,R=b/2,dil=TAU/n; x.translate(R,R); D2.forEach((d,k)=>{ const Q=CARK[k]||CARK[0], a=k*dil-Math.PI/2, yazi=/^\d+ jeton$/.test(d.t)?d.t.split(" ")[0]:Q[0]; x.beginPath(); x.moveTo(0,0); x.arc(0,0,R,a,a+dil); x.closePath(); const g=x.createRadialGradient(0,0,R*.1,0,0,R); g.addColorStop(0,"#ffffff"); g.addColorStop(.35,Q[2]); g.addColorStop(1,Q[2]); x.fillStyle=g; x.fill(); x.strokeStyle="rgba(255,255,255,.95)"; x.lineWidth=b*.009; x.stroke(); x.save(); x.rotate(a+dil/2+Math.PI/2); const im=IM[k]; if(im) x.drawImage(im,-b*.068,-R*.66,b*.136,b*.136); x.fillStyle=Q[3]; x.textAlign="center"; x.font=`700 ${Math.round(b*(yazi.length>4?.048:.066))}px Fredoka, "Baloo 2", sans-serif`; x.fillText(yazi,0,-R*.76); x.restore(); }); }
async function carkAc(sonra){
  const say2=()=>Math.max(0,10-A.studyToday()); if(durakDurum(10)!=="hazir"){ bildir(durakDurum(10)==="alindi"?"Çarkı bugün çevirdin, yarın yine gel":`Çark için ${say2()} soru daha çöz`,{im:"cark"}); return; }
  const IM=await Promise.all(CARK.map(q=>uzerineResim(q[1]))); let donuyor=false, bitti=false;
  const K=sahneKat({ad:"Şans çarkı",renk:"sk-cark",yedek:"cark",n3:{tur:"cark",dilim:A.SPIN,ciz:(x,b,d)=>carkCiz(x,b,d,IM),boy:3.75,orta:.12},geri:()=>donuyor?false:true,kapaninca:()=>{ tazele(); sonra&&sonra(); }});
  const bas=h("h2",null,"Şans çarkı"), d=tb({t:"Çevir",renk:"sari",boy:"b",gen:true,tikla:async()=>{ if(donuyor) return; if(bitti){ K.kapat(); return; } const r=carkDondur(); if(!r){ K.kapat(); return; } donuyor=true; d.style.visibility="hidden"; titres("orta"); let t0=0; if(K.H) await K.H.nesne.cevir(r.k,g=>{ const t=performance.now(); if(t-t0>38){ t0=t; tikSes(g); titres(4); } }); donuyor=false; bitti=true; K.el.classList.add("acik"); K.konfeti(80); K.pat("yildiz",{y:.2,n:40,z:.8}); ses("up"); titres("buyuk");
    bas.textContent="Kazandın!"; K.orta.replaceChildren(h("div",{class:"sk-kazanc"},r.t)); d.style.visibility=""; d.querySelector("span").textContent="Topla"; }}); ekle(K.ust,bas); ekle(K.alt,d,h("button",{type:"button",class:"tb duz sk-sonra",onclick:()=>{ if(!donuyor) K.kapat(); }},"Kapat"));
}
let tikAC=null; function tikSes(g){ if(!A.sesAcik) return; try{ tikAC=tikAC||(A.audioCtx&&A.audioCtx())||new (window.AudioContext||window.webkitAudioContext)(); const o=tikAC.createOscillator(), v=tikAC.createGain(), t=tikAC.currentTime; o.type="triangle"; o.frequency.value=520+g*520; v.gain.setValueAtTime(.05,t); v.gain.exponentialRampToValueAtTime(.0001,t+.045); o.connect(v); v.connect(tikAC.destination); o.start(t); o.stop(t+.05); }catch(e){} }

/* ---------- seviye, evrim, yıldız, lig ---------- */
function seviyeSahne(unvan,bitti){
  const n=seviye(), acil=[]; Object.keys(ACILIM).forEach(k=>{ const v=!!ui2().unl[k]; if(!v&&acik(k)) acil.push(k); }); YENI.splice(0);
  const K=sahneKat({ad:"Seviye atladın",renk:"sk-seviye",yedek:"tac",n3:{tur:"maskot",evre:evreNo(),ruh:"coskulu",boy:3.0,orta:.92},kapaninca:()=>{ bitti&&bitti(); tazele(); }});
  ekle(K.ust,h("p",{class:"sk-ufak"},"Seviye atladın"),h("div",{class:"sk-sayi"},String(n)),h("h2",null,unvan)); if(acil.length) ekle(K.orta,h("div",{class:"sk-acilan"}, acil.map(k=>h("div",null,resim(ACILIM[k].im,58,ACILIM[k].ik),h("b",null,ACILIM[k].t+" açıldı")))));
  ekle(K.alt,tb({t:"Devam",renk:"sari",boy:"b",gen:true,tikla:()=>K.kapat()})); ses("up"); titres("buyuk"); setTimeout(()=>{ if(!K.acik) return; if(K.H) K.H.yap("kutla"); K.konfeti(70); },260); setTimeout(()=>{ if(K.acik){ K.konfeti(50); if(K.H) K.H.yap("dans"); } },2500);
}
function evrimSahne(e,bitti){
  const E=A.ID_PET_ST[e]; const K=sahneKat({ad:"Dişçik büyüdü",renk:"sk-evrim",yedek:"kalp",n3:{tur:"maskot",evre:Math.max(0,e-1),ruh:"mutlu",boy:3.0,orta:.92},kapaninca:()=>{ bitti&&bitti(); tazele(); }}), bas=h("h2",null,"Dişçik'e bir şey oluyor…"); ekle(K.ust,bas);
  setTimeout(()=>{ if(!K.acik) return; ses("up"); titres("buyuk"); if(K.H) K.H.yap("evrim",{oncelik:true,zorla:true}); setTimeout(()=>{ if(!K.acik) return; K.el.classList.add("acik","parla"); if(K.H){ K.H.nesne.evre(e); K.H.nesne.gozTuru(1,2.4); K.H.patlat("yildiz",{y:1.1,n:60}); } K.konfeti(90); bas.textContent="Dişçik büyüdü!"; ekle(K.orta,h("div",{class:"sk-kazanc"},E.n),h("p",{class:"sk-not"},`${sayi(S_().correct||0)} doğru cevapla birlikte büyüdünüz.`)); ekle(K.alt,tb({t:"Yaşasın",renk:"sari",boy:"b",gen:true,tikla:()=>K.kapat()})); },K.H?1150:300); },700);
}
function yildizSahne(sc,T,kad,jeton,bitti){
  const K=sahneKat({ad:"Yeni ustalık yıldızı",renk:"sk-yildiz",yedek:"yildiz",n3:{tur:"esya",ad:"yildiz",boy:2.9,orta:.80},kapaninca:()=>{ bitti&&bitti(); tazele(); }});
  ekle(K.ust,h("p",{class:"sk-ufak"},T.t+" ustalık"),h("h2",null,sc.name)); ekle(K.orta,h("div",{class:"sk-yildizlar"},[1,2,3].map(k=>ikR(k<=kad?"yildiz":"yildizBos",42))),h("div",{class:"sk-kazanc"},resim("jeton",34,"jeton"),"+"+sayi(jeton)),h("p",{class:"sk-not"},"Klinik gelirin kalıcı olarak %1 arttı.")); ekle(K.alt,tb({t:"Harika",renk:"sari",boy:"b",gen:true,tikla:(e,b)=>{ const p=merkez(b); K.kapat(); jetonUc(p[0],p[1]-60,8); }})); ses("up"); titres("buyuk"); setTimeout(()=>{ K.konfeti(60); K.pat("yildiz",{y:.8,n:36}); },240);
}
function ligSonuc(){
  const G=dene(()=>A.leagueState(),null); if(!G||!G.lastResult||G.seenResult||!(G.lastResult.pts>0)) { if(G&&G.lastResult&&!G.seenResult&&!(G.lastResult.pts>0)){ G.seenResult=true; } return; }
  sirayaKoy("lig",bitti=>{ const L0=A.leagueState(), r=L0.lastResult; if(!r||L0.seenResult) return false; L0.seenResult=true; A.save(); const iyi=r.place<=3||r.to>r.from, a=A.LEAGUES[r.from], b=A.LEAGUES[r.to], K=sahneKat({ad:"Haftalık lig sonucu",renk:iyi?"sk-yildiz":"sk-seviye",yedek:"kupa",n3:iyi?{tur:"esya",ad:"kupa",boy:2.7,orta:.86}:{tur:"maskot",evre:evreNo(),ruh:"iyi",boy:3.0,orta:.92},kapaninca:()=>{ bitti(); tazele(); }});
    ekle(K.ust,h("p",{class:"sk-ufak"},"Haftalık lig bitti"),h("h2",null,`${r.place}. oldun`)); ekle(K.orta,r.reward?h("div",{class:"sk-kazanc"},resim("jeton",34,"jeton"),"+"+sayi(r.reward)):null,h("p",{class:"sk-not"},r.to>r.from?`${b.t} ligine yükseldin!`:r.to<r.from?`Bu hafta ${b.t} liginden devam ediyorsun.`:`${a.t} ligindesin.`+(r.to<A.LEAGUES.length-1?` İlk üçe giren ya da ${sayi(a.base)} puana ulaşan bir üst lige çıkar.`:""))); ekle(K.alt,tb({t:"Devam",renk:"sari",boy:"b",gen:true,tikla:()=>K.kapat()})); if(iyi){ ses("up"); titres("buyuk"); setTimeout(()=>K.konfeti(80),200); } else if(K.H) K.H.yap("selam"); },{onc:3,yer:"lobi"});
}
/* ses tercihi bir kez sorulur */
/* eski sürümden gelen oyuncuya bir kez: neyin nerede olduğu */
function yenilik(){ if(!ui2().yeni) return; sirayaKoy("yenilik",bitti=>{ const U=ui2(); if(!U.yeni) return false; delete U.yeni; A.save(); const st=(im,r,t,d)=>h("div",null,h("span",{class:"ikon-kare r-"+r},ik(im,26)),h("span",null,h("b",null,t),h("small",null,d)));
  kutu({baslik:"Tepsi yenilendi!",metin:"İlerlemen, jetonların ve kliniğin aynen duruyor.",sinif:"lb-yn-k",ic:h("div",{class:"lb-yn"},st("oyna","sari","Oyna ortada","Konu ve oyun türünü yanındaki düğmelerden seç"),st("bina","tea","Bölümler altta","Öğren, Klinik, Sınıf ve Şehir"),st("ayar","mor","Ayarlar profilinde","Sol üstte adına dokun: ses, titreşim, görüntü")),dugmeler:[{t:"Hadi başlayalım!",renk:"sari"}],kapaninca:()=>bitti()}); },{onc:0,yer:"lobi"}); }
/* inşaat ucuzladı: eskiden ödenen fark bir kez geri verilir. Hesabı olan oyuncuda önce buluttaki kayıt beklenir */
function insFark(tur){ const v=S_().insFark; if(!v||!v.bekle) return; const b=dene(()=>A.bulutDurum(),{}); if(b.istek&&b.ad&&!b.esit&&!b.hata&&(tur||0)<12){ setTimeout(()=>insFark((tur||0)+1),1000); return; }
  sirayaKoy("insFark",bitti=>{ const f=S_().insFark; if(!f||!f.bekle) return false; const n=f.n;
    kutu({im:resim("klinik:"+Math.max(1,katNo()),130,"hediye"),baslik:"Kliniğini büyütmek kolaylaştı",ic:h("div",{class:"lb-hg"}, h("p",null,"2-7. inşaat aşamaları artık yarı fiyatına. Eskiden ödediğin farkı geri veriyoruz."), h("div",{class:"lb-hg-j"},resim("jeton",40,"jeton"),h("b",null,"+"+sayi(n))), h("p",{class:"minik"},"Oyunlar, görevler ve hastalar da artık iki kat jeton kazandırıyor.")),
      dugmeler:[{t:"Jetonları al",renk:"sari"}],kapaninca:()=>{ A.insFarkAl(); tazele(); bitti(); }}); },{onc:1,yer:"lobi"}); }
function sesSor(){ if(oku("tepsi.sound",null)!=null||oku("tepsi.sesSoruldu",null)!=null||(!(S_().games>0)&&S_().firstShift!=="paid")) return; sirayaKoy("ses",bitti=>{ yaz("tepsi.sesSoruldu","1"); kutu({im:"ses",renk:"mavi",baslik:"Sesler açılsın mı?",metin:"İstediğin zaman profilindeki ayarlardan değiştirebilirsin.",dugmeler:[{t:"Sesi aç",renk:"sari",tikla:()=>A.setSound(true)},{t:"Sessiz oyna",renk:"beyaz",tikla:()=>yaz("tepsi.sound","0")}],kapaninca:()=>bitti()}); },{onc:9,yer:"lobi"}); }
/* tekrar hoş geldin */
let hgT=false;
function hosgeldin(){ if(hgT) return; hgT=true; if(!dene(()=>A.clinicHasBuilding(),false)||A.clinicElapsed()<.25||A.clinicPending()<=0||!acik("klinik")) return;
  sirayaKoy("hosgeldin",bitti=>{ const n=A.clinicPending(), el=A.clinicElapsed(), m=A.studyMult(); if(n<15) return false;   /* birkaç jeton için pencere açılmaz, kasa düğmesinde görünür */
    const dolu=el>=A.idCapH()-.01, tam=Math.min(A.clinicDailyLeft(),Math.floor(n/Math.max(.1,m))), kal=Math.max(0,20-A.studyToday()), iki=m<1&&tam-n>=80&&kal>0; let git=null;
    kutu({im:resim("klinik:"+Math.max(1,katNo()),150,"hediye"),baslik:"Tekrar hoş geldin!",ic:h("div",{class:"lb-hg"}, h("p",null,`${A.idDur(el*60)} boyunca kliniğin senin yerine çalıştı.`), h("div",{class:"lb-hg-j"},resim("jeton",40,"jeton"),h("b",null,sayi(n))), dolu?h("p",{class:"minik"},`Kasa doldu; en fazla ${A.idCapH()} saatlik gelir birikir.`):null, iki?h("p",{class:"minik"},`${kal} soru çözersen klinik tam verime çıkar ve kasada yaklaşık ${sayi(tam)} jeton olur.`):null),
      dugmeler:[{t:`${sayi(n)} jetonu al`,renk:iki?"beyaz":"sari",tikla:()=>{ git=()=>kasaAl(); }},iki?{t:`Önce ${kal} soru çöz`,renk:"sari",tikla:()=>{ yaz("tepsi.kasaGun",gun()); git=()=>basla(modBul("quiz")); }}:null].filter(Boolean).reverse(),kapaninca:()=>{ bitti(); setTimeout(()=>{ git&&git(); },60); } }); },{onc:4,yer:"lobi"}); }

/* ------------------------------------------------------------------ */
/* ALT SAYFA: BUGÜN                                                     */
/* ------------------------------------------------------------------ */
/* çalışma takviyesi: 5 sorudan 4'ünü bilince klinik geliri bir süre 2 kat. Bugün ve kasa sayfaları aynı kartı kullanır */
function takviye(once){
  if(!acik("takviye")||!dene(()=>A.clinicHasBuilding(),false)) return null; const kl=A.idBoostLeft(), mx=A.ID_BOOST_MAX, hak=Math.max(0,mx-A.idBoostUsed()), dk=A.idBoostMin();
  return h("div",{class:"kart renkli r-tea"}, kartBas("simsek","tea","Çalışma takviyesi",kl>0?`Klinik gelirin 2 kat, ${Math.max(1,Math.ceil(kl/60000))} dakika kaldı.`:hak?`5 sorudan 4'ünü bil, ${dk} dakika boyunca klinik gelirin 2 kat olsun.`:"Bugünkü haklarını kullandın. Yarın yine gel."), hak? tb({t:(kl>0?"Süre ekle":"5 soru çöz")+` · ${hak} hak`,ik:"simsek",renk:"beyaz",gen:true,tikla:()=>{ once&&once(); A.idBoostStart(); }}) : null);
}
function bugun(){
  const s=sayfa({baslik:"Bugün",im:"takvim",renk:"mercan",sinif:"lb-bugun"});
  const yenile=()=>{ if(s.acik) ciz(); tazele(); };
  const al=(k,b)=>{ const p=merkez(b), j=durakAl(k); if(j){ ses("coin"); titres("odul"); jetonUc(p[0],p[1],6); bildir(`+${j} jeton`,{im:"jeton"}); } yenile(); };
  function ciz(){
    const S=S_(), n=A.studyToday(), v=Math.round(A.studyMult()*100), seri=A.streakNow(), G=A.idLoginInfo(), Y=[];
    Y.push(h("div",{class:"kart satir"}, halka({boy:84,kalin:10,oran:oran(n,20),renk:"var(--t-mercan)",zemin:"#FFE3DE",ic:h("span",{class:"lb-bh"},h("b",null,String(n)),h("small",null,"/ 20"))}), h("div",{class:"orta"}, h("h3",{class:"bas2"},n>=40?"Bugün durdurulamıyorsun!":n>=20?"Günlük hedef tamam":n?`Hedefe ${20-n} soru kaldı`:"Bugün 20 soru çözelim"), h("p",{class:"soluk minik"},`Kliniğin %${v} verimle çalışıyor.`), h("div",{class:"lb-seri"+(seri?" on":"")},ikR("alev",20),seri?`${seri} günlük seri`:"Seri bugün başlayabilir"))));
    Y.push(h("div",{class:"kart"}, h("h3",{class:"bas2"},"Günlük hediye"), h("div",{class:"lb-takvim"}, A.ID_LOGIN.map((R,k)=>{ const st=G.claimed?(k<=G.idx?"alindi":""):(k<G.idx?"alindi":k===G.idx?"hazir":""); return h("div",{class:"lb-gun "+st+(k===6?" buyuk":"")}, h("small",null,(k+1)+". gün"), odulResmi(R.ic,k===6?40:30), h("b",null,k===6?`${300*A.EKO.giris} jeton + 3 kart`:R.t), st==="alindi"?h("i",null,ik("tik",14)):null); })), G.claimed? h("p",{class:"soluk minik lb-orta"},"Yarın yeni hediyen var. Bir gün atlarsan takvim başa döner.") : tb({t:"Hediyeyi al",ik:"hediye",renk:"sari",gen:true,tikla:(e,b)=>{ const p=merkez(b); A.idLoginClaim(); jetonUc(p[0],p[1],6); yenile(); }})));
    const D=[[5,`${durakJeton(5)} jeton`,"jeton"],[10,"Şans çarkı","cark"],[20,`${durakJeton(20)||75*A.EKO.gorev} jeton, seri ve tam verimli klinik`,"hediye"],[40,`${durakJeton(40)} jeton ve %110 verimli klinik`,"kupa"]];
    Y.push(h("div",{class:"kart"}, h("h3",{class:"bas2"},"Soru yolu"), h("p",{class:"soluk minik"},"Nerede çözersen çöz, her soru sayılır."), h("div",{class:"lb-yol"}, D.map(([k,t,im])=>{ const st=durakDurum(k); return h("div",{class:"lb-durak "+st}, h("span",{class:"lb-dn"},st==="alindi"?ik("tik",20):String(k)), h("div",{class:"orta"},h("b",null,k+" soru"),h("small",null,t)), st==="hazir"? tb({t:k===10?"Çevir":"Al",renk:"sari",boy:"k",tikla:(e,b)=>{ if(k===10) carkAc(yenile); else al(k,b); }}) : st==="alindi"? h("small",{class:"lb-ok"},"Alındı") : UI.RENKLI[im]?ikR(im,30):null); }))));
    const W=dene(()=>A.coachWeakMods(),[]), rx=!!S.daily.rxDone; Y.push(h("div",{class:"kart renkli r-mor"}, kartBas("recete","mor","Zayıf konuların",rx?"Bugünkü reçete tamam. İstersen bir tur daha çöz.":"Sana özel 5 soruluk tekrar"), W.length?h("div",{class:"lb-etiket"},W.map(w=>cip((A.SHORT[w.id]||w.name)+(w.acc!=null?" · %"+w.acc:"")))):null, tb({t:rx?"Ek tekrar":"Reçeteyi çöz",renk:rx?"beyaz":"mor",gen:true,tikla:()=>{ s.kapat(); recete(); }})));
    const tk=dene(()=>takviye(()=>s.kapat()),null); if(tk) Y.push(tk);
    const y=s.ic.scrollTop; s.doldur(Y); s.ic.scrollTop=y;
  } ciz(); return s;
}

/* ------------------------------------------------------------------ */
/* ALT SAYFA: YOLCULUK                                                  */
/* ------------------------------------------------------------------ */
const BOLUM_IK=["kitap","tasi","goz","insanlar","aletler","stetoskop","palet","bina"];
function yolculuk(){
  const s=sayfa({baslik:"Yolculuk",im:"yol",renk:"tea",sinif:"lb-yolculuk"}), yenile=()=>{ if(s.acik) ciz(); tazele(); };
  function ciz(){
    const S=S_(), Y=[], q=siradakiAdim(), bit=A.QUESTS.filter(x=>S.quest.c[x.id]).length;
    if(q){ const ok=q.ok(); Y.push(h("div",{class:"kart"+(ok?" renkli r-sari":"")}, kartBas("bayrak","sari",`Başlangıç yolu · ${bit}/${A.QUESTS.length}`,q.t,h("span",{class:"lb-odul"},resim("jeton",22,"jeton"),String(q.r))), h("div",{class:"lb-ara"}), cubuk(bit/A.QUESTS.length,"sari"), h("div",{class:"lb-ara"}), tb({t:ok?"Ödülü al":"Göster",renk:ok?"sari":"beyaz",gen:true,tikla:(e,b)=>{ if(ok){ const p=merkez(b), r=adimAl(); if(r){ ses("up"); titres("odul"); jetonUc(p[0],p[1],8); bildir(`+${r} jeton`,{im:"jeton"}); } yenile(); } else { s.kapat(); adimGit(q); } }}))); }
    const C=A.careerState(), no=C.done?A.CAREER.length:C.ch; Y.push(h("div",{class:"lb-harita","data-surukleme":"1"}, A.CAREER.map((c,k)=>h("div",{class:"lb-hd "+(k<no?"bitti":k===no?"simdi":"")}, h("span",null,k<no?ik("tik",22):ik(BOLUM_IK[k]||"kitap",24)), h("small",null,c.t)))));
    if(C.done) Y.push(h("div",{class:"kart renkli r-sari"}, kartBas("tac","sari","Klinik sahibi","Kariyerini tamamladın. Defne Hoca seninle gurur duyuyor!")));
    else { const B=A.CAREER[C.ch], hepsi=B.obj.every(A.objDone); Y.push(h("div",{class:"kart"}, h("p",{class:"soluk minik"},`Bölüm ${C.ch+1} · ${B.rank}`), h("h3",{class:"bas1"},B.t), h("div",{class:"lb-hoca"}, h("span",{class:"ikon-kare r-mor"},ik("hoca",28)), h("p",null,h("b",null,A.MENTOR.ad+": "),B.intro)),
        h("div",{class:"lb-gorev"}, B.obj.map(o=>{ const g=A.objGoal(o), v=Math.min(g,A.objVal(o)), d=v>=g; return h("div",{class:"lb-gr"+(d?" bitti":"")}, h("span",{class:"lb-gt"},d?ik("tik",16):null), h("div",{class:"orta"}, h("b",null,o.t), g>1&&!d?h("div",{class:"satir",style:{gap:"8px"}}, h("div",{class:"orta"},cubuk(v/g,"tea")), h("small",null,`${v}/${g}`)):null), d?null:tb({t:"Git",renk:"beyaz",boy:"k",tikla:()=>{ s.kapat(); if(o.k==="tot") UI.git("clinic"); else if(o.k==="tier") sezon(); else A.careerGo(o); }})); })),
        tb({t:hepsi?`Bölüm sınavına gir · ${B.exam.n} soru`:"Sınav, görevler bitince açılır",ik:hepsi?"sinav":"kilit",renk:hepsi?"sari":"beyaz",gen:true,kapali:!hepsi,tikla:()=>A.careerExam(yenile)}))); }
    const P=A.prog(); Y.push(h("div",{class:"kart"}, h("h3",{class:"bas2"},"Haftalık görevler"), h("div",{class:"lb-gorev"}, haftalikler().map(w=>{ const v=Math.min(w.goal,P.week.c[w.k]||0), al=!!P.week.claimed[w.k], d=v>=w.goal; return h("div",{class:"lb-gr"+(al?" bitti":"")}, h("span",{class:"lb-gt"},al?ik("tik",16):null), h("div",{class:"orta"}, h("b",null,w.t), al?null:h("div",{class:"satir",style:{gap:"8px"}}, h("div",{class:"orta"},cubuk(v/w.goal,"mor")), h("small",null,`${v}/${w.goal}`))), al?null:d? tb({t:"+"+w.coins,renk:"sari",boy:"k",tikla:(e,b)=>{ const p=merkez(b); if(A.weeklyClaim(w)){ titres("odul"); ses("up"); jetonUc(p[0],p[1],8); } yenile(); }}) : h("span",{class:"lb-odul"},resim("jeton",20,"jeton"),String(w.coins))); }))));
    const y=s.ic.scrollTop; s.doldur(Y); s.ic.scrollTop=y; const hr=s.ic.querySelector(".lb-harita"), si=hr&&hr.querySelector(".simdi"); if(si) hr.scrollLeft=si.offsetLeft-hr.clientWidth/2+si.offsetWidth/2;
  } ciz(); return s;
}

/* ------------------------------------------------------------------ */
/* ALT SAYFA: SEZON                                                     */
/* ------------------------------------------------------------------ */
function sezon(){
  const ay=new Date().getMonth()+1, SN=A.SEASON_NAMES[ay], s=sayfa({baslik:SN[1].replace(/^./,x=>x.toLocaleUpperCase("tr")),im:"madalya",renk:"mor",sinif:"lb-sezon"}); let ilk=true;
  const yenile=()=>{ if(s.acik) ciz(); tazele(); };
  function ciz(){
    const P=A.prog(), t=A.seasonTier(), sp=P.season.sp, AL=sezonAlinacak(), d=new Date(), kal=Math.ceil((new Date(d.getFullYear(),d.getMonth()+1,1)-d)/864e5), Y=[], ic=sp%A.SP_TIER, son=t>=A.SEASON_TIERS;
    Y.push(h("div",{class:"kart satir"}, h("div",{class:"lb-kd"},h("small",null,"Kademe"),h("b",null,String(t))), h("div",{class:"orta"}, h("div",{class:"satir",style:{justifyContent:"space-between"}},h("b",{class:"bas2"},son?"Sezonu tamamladın!":`${A.SP_TIER-ic} puan sonra ${t+1}. kademe`)), cubuk(son?1:ic/A.SP_TIER,"mor"), h("p",{class:"soluk minik"},`${kal} gün kaldı · doğru cevap 2 puan, mini oyun 15 puan`))));
    const yol=h("div",{class:"lb-kademe","data-surukleme":"1"}); for(let n=1;n<=A.SEASON_TIERS;n++){ const R=A.seasonReward(n), al=!!P.season.claimed[n], ac=n<=t, ad=R.k==="coins"||R.k==="xp"?sayi(R.v):R.k==="decor"?((A.DECOR[R.v]||{}).t||"Dekor").split(" ")[0]:R.v.split(" ")[0]; const im=R.k==="coins"?resim("jeton",38,"jeton"):R.k==="xp"?ikR("xp",34):R.k==="decor"?resim("hediye",40,"hediye"):ikR("tac",36);
      yol.append(h("button",{type:"button",class:"lb-kt "+(al?"alindi":ac?"hazir":"")+(n%5===0?" buyuk":""),disabled:al||!ac,"aria-label":`${n}. kademe: ${ad}`,onclick:e=>{ const p=merkez(e.currentTarget); if(A.seasonClaim(n)){ titres("odul"); if(R.k==="coins") jetonUc(p[0],p[1],7); yenile(); } }}, h("small",null,String(n)), im, h("b",null,ad), al?h("i",null,ik("tik",14)):null)); }
    Y.push(yol); if(AL.length>1) Y.push(tb({t:`${AL.length} ödülün hepsini al`,ik:"hediye",renk:"sari",gen:true,tikla:(e,b)=>{ const p=merkez(b); AL.forEach(n=>A.seasonClaim(n)); titres("odul"); jetonUc(p[0],p[1],10); yenile(); }}));
    const kz=Object.keys(P.ach).length; Y.push(h("div",{class:"kart"}, h("div",{class:"satir"},h("h3",{class:"bas2 orta"},"Başarımlar"),cip(`${kz}/${A.ACHS.length}`,"mor")), h("div",{class:"lb-basarim"}, A.ACHS.map(a=>{ const g=!!P.ach[a.id], v=Math.min(a.goal,P.tot[a.k]||0); return h("div",{class:"lb-bs"+(g?" var":"")}, h("span",null,ikR(g?"madalya":"yildizBos",30)), h("div",{class:"orta"}, h("b",null,a.t), g?h("small",null,"Kazanıldı"):cubuk(v/a.goal,"mor"))); }))));
    const y=s.ic.scrollTop, x=ilk?-1:(s.ic.querySelector(".lb-kademe")||{}).scrollLeft; s.doldur(Y); s.ic.scrollTop=y; yol.scrollLeft= x>=0?x:Math.max(0,((yol.children[Math.max(0,(AL[0]||t+1)-1)]||{}).offsetLeft||0)-90); ilk=false;
  } ciz(); return s;
}

/* ------------------------------------------------------------------ */
/* ALT SAYFA: ZORLU HASTA                                               */
/* ------------------------------------------------------------------ */
function bossSayfa(){
  const I=A.idBossInfo(), no=Math.max(0,A.ID_BOSSES.indexOf(I.D)); let H=null; const s=sayfa({baslik:I.D.n,sinif:"lb-bosss",kapaninca:()=>{ if(H){ const x=H; setTimeout(()=>x.birak(),220); } }}), kap=h("div",{class:"lb-bossk mk-kap"});
  const icerik=h("div",{class:"lb-bossi"}); s.doldur(kap,icerik); const ciz=()=>{ const i=A.idBossInfo(), B=i.B, kal=Math.max(1,Math.ceil((1-A.weekProgress())*7)), can=cubuk(oran(i.left,i.hp),"mercan"); can.classList.add("lb-can");
    ekle(ekle(icerik,[]),null); icerik.replaceChildren(...[ h("div",{class:"kart"}, h("div",{class:"satir",style:{justifyContent:"space-between"}}, h("b",null,i.dead?"İyileşti!":`${sayi(i.left)} can`), h("small",{class:"soluk"},i.dead?"Yeni hasta pazartesi gelir":`${kal} gün kaldı`)), can, h("p",{class:"minik"},i.D.d), h("div",{class:"lb-etiket"}, cip("Zayıf noktası","mercan","simsek"), i.D.mods.filter(m=>A.MOD[m]).map(m=>cip(A.SHORT[m]||A.MOD[m].name)))),
      i.top.length?h("div",{class:"kart"}, h("h3",{class:"bas2"},i.n>1?`${i.n} kişi birlikte tedavi ediyor`:"Tedavi ekibi"), h("div",{class:"lb-ekip"}, i.top.slice(0,4).map((r,k)=>h("div",{class:r.me?"ben":""}, h("i",null,String(k+1)), h("span",{class:"lb-av"},r.av==="🦷"?ik("dis",20):r.av), h("b",null,r.nick), h("small",null,sayi(r.dmg)))))):null,
      h("p",{class:"soluk minik lb-orta"},"Bütün oyunlardaki doğru cevapların da bu hastayı iyileştirir.") ].filter(Boolean));
    const alt= i.dead? (B.claimed? h("p",{class:"lb-orta soluk"},"Ödülünü aldın.") : B.dmg>=A.ID_BOSS_MIN? tb({t:"Ödülünü al · 300 jeton ve altın sandık",ik:"hediye",renk:"sari",gen:true,tikla:(e,b)=>{ const p=merkez(b); A.idBossClaim(); jetonUc(p[0],p[1],10); if(H) H.patlat("konfeti",{y:2,n:80}); ciz(); tazele(); }}) : h("p",{class:"lb-orta soluk minik"},`Ödül payı için bu hafta en az ${A.ID_BOSS_MIN} katkı gerekiyordu; sende ${sayi(B.dmg)} var.`))
      : [tb({t:"Tedavi et · 8 soru",ik:"stetoskop",renk:"mercan",gen:true,tikla:()=>{ s.kapat(); setTimeout(()=>A.idBossFight(),az()?0:230); }}), B.dmg<A.ID_BOSS_MIN? h("p",{class:"soluk minik lb-orta"},`Ödül payı için ${sayi(A.ID_BOSS_MIN-B.dmg)} katkı daha`) : h("p",{class:"minik lb-orta lb-ok"},"Ödül payın garanti")]; s.son(alt); };
  ciz(); if(M) H=dene(()=>M.yerles(kap,{tur:"boss",i:no,boy:2.7,orta:.98}),null); if(!H) kap.append(resim("boss:"+no,150,"canavar")); else { const d=A.idBossInfo().dead; setTimeout(()=>{ if(s.acik&&H.canli){ if(d) H.ruh("mutlu"); H.yap(d?"zipla":"gel"); } },200); kap.addEventListener("click",()=>{ titres("hafif"); H.yap(d?"gidik":Math.random()<.5?"gul":"saldir"); }); } return s;
}

/* ------------------------------------------------------------------ */
/* ALT SAYFA: OYUN VE KONU SEÇ                                          */
/* ------------------------------------------------------------------ */
function modSec(){
  const s=sayfa({baslik:"Oyun seç",im:"oyun",renk:"sari"}), se=modSecili(); s.doldur(MODLAR.map(m=>{ const uy=modUygun(m), en=m.k==="weak"?null:(S_().bests||{})[m.k], n=m.k==="weak"?dene(m.n,0):0;
    return h("button",{type:"button",class:"secim r-"+m.renk+(m===se?" on":""),disabled:!uy,onclick:()=>{ yaz("tepsi.mod",m.k); titres("orta"); tazele(); s.kapat(); }}, h("span",{class:"ikon-kare"},ik(m.ik,28)), h("span",{class:"orta"}, h("b",null,m.t), h("small",null,uy?m.d:m.k==="weak"?"En az 3 yanlışın birikince açılır":"Seçili konularda yeterli içerik yok")), en!=null?h("span",{class:"lb-eniyi"},h("small",null,"en iyi"),h("b",null,sayi(en))):n?cip(n+" soru","tea"):null); }).concat(UI.uygulama? [h("button",{type:"button",class:"secim r-yesil",onclick:()=>{ titres("orta"); s.kapat(); UI.uygulama.sayfa(); }}, h("span",{class:"ikon-kare"},ik("aletler",28)), h("span",{class:"orta"}, h("b",null,"Uygulama oyunları"), h("small",null,"Tepsi hazırla, atık ayır, ölçü karıştır")), ik("ileri",22))] : [])); return s;
}
function konuSec(){
  let cok=bolumler().length>1&&A.SEL.size<A.MODS.length; const s=sayfa({baslik:"Konu seç",im:"konu",renk:"tea"}); const all=dene(()=>A.idMtAll(),[]);
  const sec=(mods)=>{ A.SEL=new Set(mods); A.save(); titres("sec"); tazele(); };
  function ciz(){ const hepsi=A.SEL.size>=A.MODS.length, y=s.ic.scrollTop;
    s.doldur(h("button",{type:"button",class:"secim r-tea"+(hepsi?" on":""),onclick:()=>{ sec(A.MODS.map(m=>m.id)); if(!cok) s.kapat(); else ciz(); }}, h("span",{class:"ikon-kare"},ik("konu",28)), h("span",{class:"orta"},h("b",null,"Tüm konular"),h("small",null,"Karışık çalış"))),
      h("div",{class:"izgara2"}, A.SECTIONS.map((sc,i)=>{ const on=!hepsi&&sc.mods.every(id=>A.SEL.has(id)), T=all[i]||{tier:0,pct:0}; return h("button",{type:"button",class:"secim kare lb-konu"+(on?" on":""),style:{"--kr":sc.hc},"aria-pressed":String(on),onclick:()=>{
          if(!cok){ sec(sc.mods); s.kapat(); return; } const Z=hepsi?new Set():new Set(A.SEL); if(on) sc.mods.forEach(m=>Z.delete(m)); else sc.mods.forEach(m=>Z.add(m)); if(!Z.size){ bildir("En az bir konu seçili kalmalı"); return; } sec(Z); ciz(); }}, h("i",{class:"lb-sap"}), h("b",null,KISA[sc.id]||sc.name), h("span",{class:"lb-yz"},[1,2,3].map(k=>ikR(k<=T.tier?"yildiz":"yildizBos",16))), h("small",null,`%${Math.round(T.pct*100)} ustalık`)); })));
    s.son(h("label",{class:"lb-anahtar"}, h("span",null,"Birden çok konu seç"), h("input",{type:"checkbox",checked:cok||null,onchange:e=>{ cok=e.target.checked; ciz(); }}), h("i",null)), cok?tb({t:"Tamam",gen:true,tikla:()=>s.kapat()}):null); s.sonBos; s.ic.scrollTop=y; }
  ciz(); return s;
}

/* ------------------------------------------------------------------ */
/* ÖĞREN SEKMESİ                                                        */
/* ------------------------------------------------------------------ */
function ogren(){
  A.sekme="ogren"; const S=S_(), W=dene(()=>A.coachWeakMods(),[]), rx=!!(S.daily&&S.daily.rxDone), z=zayifN(), T=dene(()=>A.idMtAll(),[]), yl=dene(()=>A.idMtStars(),0);
  const karo=(im,yed,t,d,f,kapali)=>h("button",{type:"button",class:"secim kare og-karo",disabled:!!kapali,onclick:()=>{ titres("sec"); f(); }}, Array.isArray(im)?resim(im[0],58,yed):h("span",{class:"ikon-kare r-"+yed,style:{width:"58px",height:"58px",borderRadius:"20px"}},ik(im,32)), h("span",{class:"orta"},h("b",null,t),h("small",null,d)));
  const kok=h("div",{class:"wrap og sayfa-giris"}, h("h1",{class:"m-title"},"Öğren"),
    h("section",{class:"kart og-rx"+(rx?" tamam":"")}, h("div",{class:"satir"}, h("span",{class:"og-rx-im"},resim("maskot:"+evreNo()+":"+(rx?"mutlu":"dusunen"),92,"kalp")), h("div",{class:"orta"}, h("h2",{class:"bas1"},rx?"Bugünkü reçete tamam":"Bugünün reçetesi"), h("p",null,rx?"İstersen bir tur daha tekrar yap.":"Zorlandığın konulardan sana özel 5 soru"), W.length?h("div",{class:"lb-etiket"},W.map(w=>cip((A.SHORT[w.id]||w.name)+(w.acc!=null?" · %"+w.acc:"")))):null)), tb({t:rx?"Ek tekrar":"Reçeteyi çöz",ik:"oyna",renk:"sari",gen:true,tikla:()=>recete()})),
    h("div",{class:"izgara2"}, karo("galeri","mavi","Alet atlası",`${A.P.img.length} fotoğraf`,()=>{ A.havuz=A.MODS.map(m=>m.id); A.atlas(); }), karo(["kitap"],"kart","Bilgi kartları","Çevir, öğren, işaretle",()=>A.study()), karo(["kart"],"kart","Kart albümü",`${dene(()=>A.idCardsOwned(),0)}/${A.P.img.length} kart`,()=>A.idAlbum()), karo("hedef","mercan","Zayıf noktalar",z>=3?`${z} soru bekliyor`:"Yanlışların burada birikir",()=>basla(modBul("weak")),z<3)),
    UI.uygulama? dene(()=>UI.uygulama.bolum({serit:true}),null) : null,
    h("div",{class:"satir og-bas"}, h("h2",{class:"bas1 orta"},"Konular"), cip(`${yl}/${A.SECTIONS.length*3}`,"sari","yildiz")),
    h("div",{class:"og-liste"}, A.SECTIONS.map((sc,i)=>{ const t=T[i]||{tier:0,pct:0,need:0,next:null}; let a=0,c=0; sc.mods.forEach(id=>{ const x=(S.stats||{})[id]; if(x){ a+=x.a; c+=x.c; } });
      return h("button",{type:"button",class:"secim og-konu",style:{"--kr":sc.hc},onclick:()=>{ titres("sec"); konuSayfa(sc,t); }}, halka({boy:52,kalin:6,oran:t.pct,renk:"var(--t-sari)",ic:h("i",{class:"og-sap"})}), h("span",{class:"orta"}, h("b",null,sc.name), h("small",null,a?`%${Math.round(100*c/a)} doğru · ustalık %${Math.round(t.pct*100)}`:"Henüz çözmedin")), h("span",{class:"lb-yz"},[1,2,3].map(k=>ikR(k<=t.tier?"yildiz":"yildizBos",18)))); })));
  A.screen(kok);
}
function konuSayfa(sc,t){
  const S=S_(), g=A.P.img.filter(x=>sc.mods.includes(x.m)).length, q=A.P.mcq.filter(x=>sc.mods.includes(x.m)).length, s=sayfa({baslik:sc.name,sinif:"og-ks"});
  s.doldur(h("div",{class:"kart"}, h("div",{class:"satir"}, h("div",{class:"og-by"},[1,2,3].map(k=>ikR(k<=t.tier?"yildiz":"yildizBos",36))), h("div",{class:"orta"},h("b",{class:"bas2"},t.next?`${t.next.t} yıldız için ${sayi(t.need)} doğru`:"Tam ustalık!"),h("p",{class:"soluk minik"},`${sayi(t.ok)}/${sayi(t.total)} soru biliyorsun`))), h("div",{class:"og-cb"}, cubuk(t.pct,"sari"), A.ID_MT.map(m=>h("i",{style:{left:(m.p*100)+"%"}})))),
    sc.mods.length>1?h("div",{class:"kart"}, sc.mods.map(id=>{ const x=(S.stats||{})[id]; return h("div",{class:"satir og-alt"},h("b",{class:"orta"},A.MOD[id].name),h("small",{class:"soluk"},x&&x.a?`%${Math.round(100*x.c/x.a)} doğru`:"yeni")); })):null,
    h("div",{class:"izgara2"}, h("button",{type:"button",class:"secim kare",onclick:()=>{ s.kapat(); A.havuz=sc.mods; A.study(); }}, h("span",{class:"ikon-kare r-tea"},ik("kart",28)), h("span",{class:"orta"},h("b",null,"Kartlarla çalış"),h("small",null,"Soru ve cevap"))), h("button",{type:"button",class:"secim kare",disabled:!g,onclick:()=>{ s.kapat(); A.havuz=sc.mods; A.atlas(); }}, h("span",{class:"ikon-kare r-mavi"},ik("galeri",28)), h("span",{class:"orta"},h("b",null,"Fotoğraflar"),h("small",null,g?g+" alet":"Fotoğraf yok")))));
  s.son(tb({t:"Bu konudan oyna",ik:"oyna",renk:"sari",gen:true,kapali:q<4,tikla:()=>{ s.kapat(); basla(modBul("quiz"),{mods:sc.mods}); }})); return s;
}

/* ------------------------------------------------------------------ */
/* OYUNA BAĞLANMA                                                       */
/* ------------------------------------------------------------------ */
Object.assign(UI,{ resim, resimKoy, resimBitir, acik, takviye, bugun, yolculuk, sezon, boss:bossSayfa, modSec, konuSec, ogren, sahneKat, sandikAc, carkAc, jetonUc, daireGecis, odulResmi, kasaTopla, lobiTazele:()=>tazele(),
  lobiDurt(){ if(D&&D.gorunur){ titres("sec"); D.yap(["zipla","don","dans"][Math.floor(Math.random()*3)]); } },
  sayac(){ const n=dene(()=>bugunAlinacak()+(hazirSandik()?1:0)+(acik("boss")&&bossOdul()?1:0)+(acik("yol")?yolculukAlinacak():0)+(acik("sezon")&&sezonAlinacak().length?1:0),0); return n&&A.sekme!=="home"?{home:n}:{}; } });
Object.defineProperty(UI,"diyorama",{get:()=>D,configurable:true});
(window.TEPSI_EK=window.TEPSI_EK||[]).push(function(api){
  A=api; h=api.h; dene(ui2);
  A.sar("home",eski=>function(){ const S=A.S; if(!A.DEMO&&!S.firstShift&&!S.tutDone&&!S.games&&!S.xp&&S.clinic.landTier<0) return A.firstShift(); try{ return lobi(); }catch(e){ console.error("lobi",e); L=null; return eski(); } });
  A.idRefresh=()=>{ if(L&&A.sekme==="home") tazele(); else if(A.sekme==="ogren"&&!document.querySelector(".modal")) ogren(); };
  A.levelParty=t=>sirayaKoy("seviye",bitti=>seviyeSahne(t,bitti),{onc:2}); A.idMtPop=(sc,T,k,j)=>sirayaKoy("yildiz"+sc.id,bitti=>yildizSahne(sc,T,k,j,bitti),{onc:3});
  A.idWelcome=hosgeldin; A.idPetEvoCheck=()=>{ const I=A.idS(), e=evreNo(); if(I.petStage==null){ I.petStage=e; A.save(); return; } if(e>I.petStage) sirayaKoy("evrim",bitti=>{ const y=evreNo(), J=A.idS(); if(y<=J.petStage) return false; J.petStage=y; A.save(); evrimSahne(y,bitti); },{onc:2,yer:"lobi"}); };
  A.idFly=(x,y,k)=>jetonUc(x,y,k); A.coinFly=(x,y,n)=>jetonUc(x,y,Math.max(3,Math.ceil((n||4)/2))); A.tutorialRun=()=>{};
  A.olay.addEventListener("bitis",e=>{ sonBitis=e.detail; });
  /* zayıf cihazda klinik ve şehir açılırken lobi sahnesinin belleği bırakılır */
  A.olay.addEventListener("ekran",e=>{ const s=e.detail.sekme; if((s==="clinic"||s==="city")&&D&&M&&M.kademe()<1){ D.birak(); D=null; } });
  document.addEventListener("vitrin:yeniden",()=>{ D=null; Dz=""; if(L){ L.san=undefined; sahneAc(); } });
});
})();
