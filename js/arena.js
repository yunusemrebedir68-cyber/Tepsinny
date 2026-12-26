/* =====================================================================
   TEPSİ · ARENA                                   js/arena.js
   ---------------------------------------------------------------------
   Oyunun kalbi: soru ekranı (hızlı sınav, fotoğraf, deneme, zayıf
   sorular), sonuç akışı, zorlu hasta, Sırala, Doğru mu yanlış mı,
   Eşleştir. Puan, XP, jeton ve sandık hesapları oyun.js'te kalır;
   burada yalnız ekran, süre, dokunuş ve sahne var.
   Her ekran tek kabuk kullanır: üst şerit · 3B sahne · içerik · alt.
   Bir hata olursa eski ekran sürer (TEPSI_EK + try/catch).
   ===================================================================== */
(function(){
"use strict";
let A=null, h=null, U=null, M=null, ik=null, ikR=null;
const TAU=Math.PI*2, kis=(x,a,b)=>x<a?a:x>b?b:x;
const dene=(f,y)=>{ try{ return f(); }catch(e){ console.warn("arena",e); return y; } };
const az=()=>U.az(), simdi=()=>performance.now(), sayi=n=>A.fmt(Math.round(n)), bekle=ms=>new Promise(r=>setTimeout(r,ms));
const yatay=()=>innerWidth>innerHeight&&innerHeight<=560;                                                            // css'teki yatay düzenle aynı koşul
const merkez=el=>{ const r=el.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}; };
const oku=(o,v)=>o==null?v:o;

/* ------------------------------------------------------------------ */
/* 1) RENK: her konunun kendi gökyüzü                                   */
/* ------------------------------------------------------------------ */
/* konu renkleri diş aletlerinin halka renklerinden gelir; beyaz, gri ve siyah olanlara yakışan bir gökyüzü verilir */
const GOK={
  "#F2A7C3":["#F07BAE","#FAB6D2","#FFF0F6","#C83B7C"], "#9AA3A8":["#5F8CAB","#AECBDC","#EEF5F9","#34607E"], "#8E5BD6":["#8661E8","#C2ADF9","#F4F0FF","#6236C9"],
  "#FFFFFF":["#3DB3DE","#A0DDF3","#EDF9FE","#0F7FA8"], "#F4C430":["#FBAE24","#FFD982","#FFF8E4","#A86B00"], "#D63A2F":["#F4624F","#FFAE9F","#FFF0EC","#C2382A"],
  "#2E6FD8":["#3F83EE","#9EC4FA","#EEF5FF","#1F5BBE"], "#2E9E4F":["#30B06E","#9AE0B9","#ECFAF2","#177A47"], "#1C1C1C":["#3B4780","#8795CB","#EBEFFA","#2C3768"], "#F28C28":["#F8842B","#FFC48B","#FFF4E8","#B95606"]
};
const GOK_TEA=["#17B3A0","#93DED3","#E9F8F5","#0B8577"], GOK_SINAV=["#3A586C","#8CA7B5","#ECF2F5","#27465A"], GOK_GIZLI=["#4C7F96","#A5C9D6","#ECF5F8","#2D6078"];
function hsl(hex){ const n=parseInt(String(hex).replace("#",""),16), r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255, mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn; let H=0,s=0; if(d){ s=d/(1-Math.abs(2*l-1)); H=mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4; H*=60; } return [H,s,l]; }
function gokRenk(m){ const md=m&&A.MOD[m]; if(!md||!md.hc) return GOK_TEA; const k=String(md.hc).toUpperCase(); if(GOK[k]) return GOK[k]; const q=hsl(k); if(q[1]<.12) return GOK_TEA; const H=Math.round(q[0]); return [`hsl(${H},72%,58%)`,`hsl(${H},84%,79%)`,`hsl(${H},80%,96%)`,`hsl(${H},66%,36%)`]; }
const KISA={pato:"Patoloji",steril:"Sterilizasyon",restor:"Restoratif",gecici:"Kron-köprü",abut:"İmplant"};
const konuAd=m=>{ const md=A.MOD[m]; return KISA[m]||A.SHORT[m]||(md&&md.name)||""; };

/* ------------------------------------------------------------------ */
/* 2) SES VE KÜÇÜK HAREKETLER                                           */
/* ------------------------------------------------------------------ */
/* ton(frekans, süre, {tip, guc, bas, son}): kısa arayüz sesi; ses kapalıysa çalmaz */
function ton(f,s,o){ if(!A.sesAcik) return; o=o||{}; try{ const X=A.audioCtx(), t=X.currentTime+(o.bas||0), os=X.createOscillator(), v=X.createGain(); os.type=o.tip||"sine"; os.frequency.setValueAtTime(f,t); if(o.son) os.frequency.exponentialRampToValueAtTime(o.son,t+s); v.gain.setValueAtTime(.0001,t); v.gain.exponentialRampToValueAtTime(o.guc||.08,t+.012); v.gain.exponentialRampToValueAtTime(.0001,t+s); os.connect(v); v.connect(X.destination); os.start(t); os.stop(t+s+.03); }catch(e){} }
const SES={ tik:k=>ton(k?1180:880,.07,{tip:"square",guc:.022}), joker:()=>{ ton(620,.12,{guc:.06}); ton(930,.16,{guc:.05,bas:.07}); }, savur:()=>ton(420,.13,{tip:"triangle",guc:.05,son:980}), tut:()=>ton(360,.06,{tip:"triangle",guc:.05}), birak:()=>ton(250,.09,{tip:"triangle",guc:.06}),
  yildiz:k=>{ const f=[659,784,1047][k]||880; ton(f,.32,{guc:.09}); ton(f*1.5,.26,{guc:.05,bas:.05}); }, seri:n=>{ const f=520*Math.pow(1.06,Math.min(12,n)); ton(f,.09,{guc:.05}); ton(f*1.5,.14,{guc:.05,bas:.06}); }, vurus:()=>{ ton(170,.16,{tip:"triangle",guc:.14,son:70}); ton(900,.05,{tip:"square",guc:.02}); }, dus:()=>ton(140,.18,{tip:"triangle",guc:.13,son:60}) };
if(window.TEPSI_SES&&TEPSI_SES.yerine) TEPSI_SES.yerine(SES);   // tınılar ses.js'ten
/* animasyon: desteklenmiyorsa ya da hareket azaltmada hemen biter; oyun mantığı hiçbir zaman bunu beklemez */
function canlan(el,kare,o){ if(az()||!el.animate) return null; try{ return el.animate(kare,o); }catch(e){ return null; } }
const zipla=(el,b)=>canlan(el,[{transform:"scale(1)"},{transform:`scale(${b||1.18})`,offset:.35},{transform:"scale(.97)",offset:.7},{transform:"scale(1)"}],{duration:360,easing:"cubic-bezier(.2,.8,.2,1)"});
const salla=el=>canlan(el,[0,-9,8,-6,4,0].map(x=>({transform:`translateX(${x}px)`})),{duration:380,easing:"ease-in-out"});
/* bir öğenin üstündeki sayıyı sayarak değiştirir; yeni hedef gelirse eskisini bırakır */
function sayac(el,b,ms,bicim){ const f=bicim||sayi, a=el._deger==null?b:el._deger; el._deger=b; const kim=el._say=(el._say||0)+1; if(az()||a===b||!ms){ el.textContent=f(b); return; } const t0=simdi(), ad=t=>{ if(el._say!==kim) return; const k=kis((t-t0)/ms,0,1), e=1-Math.pow(1-k,3); el.textContent=f(a+(b-a)*e); if(k<1) requestAnimationFrame(ad); }; requestAnimationFrame(ad); setTimeout(()=>{ if(el._say===kim) el.textContent=f(b); },ms+120); }
/* bir yazıyı bir noktadan hedefe uçurur (kazanılan puan, harcanan bedel) */
function ucur(ic,a,b,sinif,o){ if(az()) return; o=o||{}; const el=h("div",{class:"ar-ucan "+(sinif||""),"aria-hidden":"true",style:{left:a.x+"px",top:a.y+"px"}},ic); document.body.append(el); const dx=b?b.x-a.x:0, dy=b?b.y-a.y:-70, s=o.sure||760;
  const an=canlan(el,[{transform:"translate(-50%,-50%) scale(.5)",opacity:0},{transform:"translate(-50%,-90%) scale(1.18)",opacity:1,offset:.22},{transform:"translate(-50%,-95%) scale(1)",opacity:1,offset:.5},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(${b?.55:.95})`,opacity:b?.85:0}],{duration:s,easing:"cubic-bezier(.4,.1,.3,1)"}); setTimeout(()=>el.remove(),an?s:0); }

/* konfeti: 3B sahne yoksa ya da başka ekranlarda ekranın üstünden dökülen kâğıtlar (tek tuval) */
let konfC=null;
function konfeti2B(n){
  if(az()) return; n=Math.min(140,n||70); if(konfC){ konfC.ekle(n); return; }
  const c=document.createElement("canvas"); c.className="ar-konfeti"; c.setAttribute("aria-hidden","true"); const pr=Math.min(2,window.devicePixelRatio||1), W=innerWidth, Hh=innerHeight; c.width=W*pr; c.height=Hh*pr; document.body.append(c); const x=c.getContext("2d"); if(!x){ c.remove(); return; } x.scale(pr,pr);
  const R=["#FFC531","#FF6B57","#12B5A0","#7A5CFF","#2F9BFF","#FF7EB6","#2FBF71"], L=[]; let son=simdi();
  const ekle=k=>{ for(let i=0;i<k;i++) L.push({x:Math.random()*W,y:-20-Math.random()*Hh*.35,vx:(Math.random()-.5)*60,vy:150+Math.random()*190,a:Math.random()*TAU,va:(Math.random()-.5)*9,t:Math.random()*TAU,b:6+Math.random()*7,r:R[i%R.length],y2:Math.random()<.3}); };
  const kare=t=>{ const dt=Math.min(.05,(t-son)/1000); son=t; x.clearRect(0,0,W,Hh); for(let i=L.length-1;i>=0;i--){ const p=L[i]; p.t+=dt*5; p.x+=(p.vx+Math.sin(p.t)*40)*dt; p.y+=p.vy*dt; p.a+=p.va*dt; if(p.y>Hh+30){ L.splice(i,1); continue; } x.save(); x.translate(p.x,p.y); x.rotate(p.a); x.scale(1,Math.cos(p.t)*.8+.2); x.fillStyle=p.r; if(p.y2){ x.beginPath(); x.arc(0,0,p.b*.45,0,TAU); x.fill(); } else x.fillRect(-p.b/2,-p.b*.32,p.b,p.b*.64); x.restore(); } if(L.length) requestAnimationFrame(kare); else { c.remove(); konfC=null; } };
  konfC={ekle}; ekle(n); requestAnimationFrame(kare);
}

/* ------------------------------------------------------------------ */
/* 3) 3B TEPSİ: Dişçik'in üstünde durduğu parlak tepsi                  */
/* ------------------------------------------------------------------ */
/* bir kez kurulan ağlar ve malzemeler: bırakılmaz, böylece her oyunda gölgelendirici yeniden derlenmez */
const DEPO=new Map(), depo=(ad,f)=>{ let x=DEPO.get(ad); if(!x){ x=f(); DEPO.set(ad,x); } return x; };
const kilMal=()=>depo("kil"+(M.kademe()===0?"s":""),()=>M.kilMal({sade:M.kademe()===0,yansi:1.15}));
const agKur=(ad,kur)=>depo("ag:"+ad,()=>{ const P=new M.Montaj(); kur(P); return P.bitir(); });
function lekeYap(gx,gz){ const a=depo("leke",()=>M.golgeLekesi()), l=new window.THREE.Mesh(a.geometry,a.material); l.scale.set(gx,1,gz); l.renderOrder=1; return l; }
function tepsiYap(o){
  o=o||{}; const T=window.THREE, r=o.r||1, renk=o.renk||"#dfe9ef", G=new T.Group(), lk=lekeYap(1.5*r,1.15*r);
  const g=agKur("tepsi"+r+renk,P=>{ const p=[[0,-.13],[.80,-.13],[.93,-.10],[1.03,-.01],[1.10,.045],[1.12,.075],[1.09,.095],[1.03,.075],[.95,.0],[.86,-.035],[0,-.035]].map(q=>new T.Vector2(q[0]*r,q[1]));
    P.ekle(new T.LatheGeometry(p,60),renk,[0,0,0],1,null,{pur:.20,met:.62,cila:1}).ekle(new T.TorusGeometry(.72*r,.012,8,60),"#b9ccd6",[0,-.03,0],1,[Math.PI/2,0,0],{pur:.3,met:.6,cila:1}); });
  const m=new T.Mesh(g,kilMal()); m.receiveShadow=true; lk.position.y=-.028; G.add(m,lk); if(o.x) G.position.x=o.x; return {kok:G,leke:lk,tik(){},birak(){}};
}
/* parçacıkların gölgelendiricisi: sahnede görünmeyen kalıcı bir örnek, ilk doğru cevapta derleme beklenmesin diye */
const parcaOrnek=()=>depo("parca",()=>{ const T=window.THREE, q=new T.InstancedMesh(new T.PlaneGeometry(.01,.01),new T.MeshStandardMaterial({color:0xffffff}),1); q.setColorAt(0,new T.Color(1,1,1)); q.setMatrixAt(0,new T.Matrix4().makeScale(.0001,.0001,.0001)); q.frustumCulled=false; return q; });

/* KONU EŞYALARI: tepside Dişçik'in yanında duran küçük model. Hepsi yaklaşık 1 birim boyunda, tabanı y=0. */
const V2=L=>L.map(q=>new window.THREE.Vector2(q[0],q[1])), METAL={pur:.24,met:.6,cila:1}, PARLAK={pur:.22,cila:1}, MAT={pur:.62,cila:.25};
/* at nalı biçimli parça (ölçü kaşığı, protez): ön dişler bize bakar. nal(n,..) yayın üstündeki noktalar, nalBoru aynı yayda dolu boru */
const nal=(n,rx,rz,f)=>{ for(let i=0;i<n;i++){ const a=Math.PI*(.04+.92*i/(n-1)); f(Math.cos(a)*rx,Math.sin(a)*rz-.30,a,i); } };
const nalBoru=(P,T,rx,rz,r,y,ys,renk,o)=>{ const L=[]; nal(15,rx,rz,(x,z)=>L.push(new T.Vector3(x,0,z))); P.ekle(new T.TubeGeometry(new T.CatmullRomCurve3(L),40,r,14),renk,[0,y,0],[1,ys,1],null,o); [L[0],L[14]].forEach(q=>P.ekle(new T.SphereGeometry(r,14,10),renk,[q.x,y,q.z],[1,ys,1],null,o)); };
const ESYA={
  endo(P,T){ P.ekle(new T.LatheGeometry(V2([[0,0],[.40,0],[.43,.06],[.40,.26],[.34,.32],[0,.32]]),36),"#27b7b0",[0,0,0],1,null,MAT); [["#ffd23f",-.16,.05,.16,.98],["#f04e5e",.17,-.03,-.20,.80],["#3f7be8",.0,-.17,.02,1.12]].forEach(([r,x,z,a,b])=>{ const c=Math.cos(a), k=-Math.sin(a), y=t=>[x+k*t,.26+c*t,z]; P.ekle(new T.CylinderGeometry(.030,.014,b*.5,10),"#d5dee3",y(b*.22),1,[0,0,a],METAL).ekle(new T.CylinderGeometry(.085,.085,.26,18),r,y(b*.60),1,[0,0,a],PARLAK); [-.07,0,.07].forEach(q=>P.ekle(new T.TorusGeometry(.086,.016,8,20),r,y(b*.60+q),1,[Math.PI/2,0,a],PARLAK)); P.ekle(new T.SphereGeometry(.085,16,10),r,y(b*.60+.13),[1,.45,1],[0,0,a],PARLAK); }); },
  perio(P){ P.kutu("#ff8f9f",1.02,.42,.56,0,.21,0,{r:.17,pur:.34,cila:.8}); [-.30,0,.30].forEach((x,i)=>{ P.kutu("#fffdf8",.27,.46,.30,x,.58,.02,{r:.115,pur:.2,cila:1}); P.kutu("#ff8f9f",.34,.20,.40,x,.40,.04,{r:.10,pur:.34,cila:.8}); }); },
  cer(P,T){ P.kutu("#f0483e",1.0,.66,.46,0,.36,0,{r:.13,pur:.3,cila:.9}).kutu("#ffffff",.38,.13,.05,0,.36,.225,{r:.03,pur:.35}).kutu("#ffffff",.13,.38,.05,0,.36,.225,{r:.03,pur:.35}).kutu("#c4352c",1.02,.05,.48,0,.50,0,{r:.02,pur:.4}).ekle(new T.TorusGeometry(.17,.045,10,24,Math.PI),"#ffffff",[0,.68,0],[1.15,.95,1],null,PARLAK); },
  olcu(P,T){ nalBoru(P,T,.43,.62,.17,.17,.74,"#cfdae0",METAL); nalBoru(P,T,.43,.62,.135,.29,.85,"#ff8fbb",MAT); P.kutu("#cfdae0",.24,.075,.46,0,.16,.62,{r:.03,don:[.10,0,0],pur:.24,met:.6,cila:1}); },
  tam(P,T){ const E={pur:.3,cila:.9}; nalBoru(P,T,.43,.62,.175,.18,.92,"#ff7f94",E); nal(13,.43,.62,(x,z,a)=>P.kutu("#fffaf0",.140,.26,.15,x,.42,z,{r:.058,don:[0,-a+Math.PI/2,0],pur:.2,cila:1})); },
  gecici(P,T){ const A={pur:.2,met:.42,cila:1,isi:.10}; P.kutu("#ffc02e",.76,.60,.70,0,.36,0,{r:.23,pur:.2,met:.42,cila:1}); [[-.19,-.16],[.19,-.16],[-.19,.17],[.19,.17]].forEach(([x,z])=>P.ekle(new T.SphereGeometry(.185,18,14),"#ffc94a",[x,.62,z],[1,.82,1],null,A)); P.ekle(new T.TorusGeometry(.30,.035,10,32),"#ffdf85",[0,.10,0],[1.08,1,1],[Math.PI/2,0,0],A); },
  abut(P,T){ P.ekle(new T.LatheGeometry(V2([[0,0],[.08,.01],[.13,.08],[.20,.46],[.215,.52],[0,.52]]),28),"#9fb4c4",[0,0,0],1,null,METAL); for(let i=0;i<6;i++) P.ekle(new T.TorusGeometry(.135+i*.013,.028,8,26),"#b9cad6",[0,.09+i*.07,0],1,[Math.PI/2+.12,0,0],METAL); P.ekle(new T.CylinderGeometry(.11,.17,.14,22),"#ffc94a",[0,.58,0],1,null,{pur:.22,met:.5,cila:1}).kutu("#fffdf8",.52,.40,.48,0,.80,0,{r:.17,pur:.2,cila:1}); [[-.12,-.10],[.12,-.10],[-.12,.10],[.12,.10]].forEach(([x,z])=>P.ekle(new T.SphereGeometry(.125,14,10),"#fffdf8",[x,.98,z],[1,.8,1],null,PARLAK)); },
  pedo(P,T){ const k="#c98a4e", a="#f1cf9f", g=(r,x,y,z,s,c,o)=>P.ekle(new T.SphereGeometry(r,r>.25?20:r>.1?14:10,r>.25?14:r>.1?10:7),c,[x,y,z],s||1,null,o||MAT); g(.33,0,.32,0,[1,1,.92],k); g(.21,0,.30,.15,[1,1.05,.85],a); g(.30,0,.78,.02,[1.06,.96,.94],k); g(.14,0,.72,.25,[1.1,.85,.85],a); [-1,1].forEach(q=>{ g(.115,q*.23,1.02,0,1,k); g(.065,q*.23,1.02,.075,1,a); g(.12,q*.33,.42,.10,[1,1.25,1],k); g(.15,q*.19,.10,.22,[1,.95,1.1],k); g(.075,q*.19,.10,.375,[1,1,.5],a); g(.038,q*.105,.83,.285,1,"#2b2320",PARLAK); }); g(.05,0,.775,.365,[1.2,.85,.8],"#2b2320",PARLAK); },
  steril(P,T){ P.ekle(new T.LatheGeometry(V2([[0,0],[.27,0],[.30,.04],[.30,.46],[.25,.58],[.12,.66],[.12,.74],[0,.74]]),36),"#5cc8f2",[0,0,0],1,null,{pur:.18,cila:1}).kutu("#ffffff",.40,.26,.06,0,.28,.275,{r:.05,pur:.4}).kutu("#2FBF71",.20,.065,.03,0,.28,.312,{r:.02}).kutu("#2FBF71",.065,.20,.03,0,.28,.312,{r:.02}).ekle(new T.CylinderGeometry(.14,.14,.10,22),"#ffffff",[0,.78,0],1,null,PARLAK).kutu("#ffffff",.44,.15,.19,.06,.90,0,{r:.06,pur:.3}).kutu("#f0483e",.10,.10,.12,.31,.90,0,{r:.035,pur:.3}).kutu("#e4eef1",.05,.22,.12,.20,.74,0,{r:.02,don:[0,0,.35],pur:.3}); },
  asistan(P,T){ const e=[-.20,0,0]; P.kutu("#c98a4e",.72,.96,.07,0,.50,0,{r:.06,don:e,pur:.5,cila:.5}).kutu("#ffffff",.60,.78,.03,0,.46,.055,{r:.02,don:e,pur:.6,cila:.1}).kutu("#93a9b4",.30,.12,.09,0,.95,-.045,{r:.035,don:e,pur:.24,met:.6,cila:1}); [["#12B5A0",.62,.30],["#c6d5da",.48,.42],["#c6d5da",.36,.42],["#c6d5da",.24,.30]].forEach(([r,y,w])=>P.kutu(r,w,.055,.02,-(.42-w)/2,y,.105-(y-.46)*.2,{r:.02,don:e,pur:.6})); },
  restor(P,T){ P.ekle(new T.CylinderGeometry(.115,.135,.56,22),"#f4f8fa",[-.10,.30,0],1,[0,0,.14],PARLAK).kutu("#f4f8fa",.52,.25,.27,.04,.68,0,{r:.11,don:[0,0,.10],pur:.22,cila:1}).kutu("#12B5A0",.08,.27,.285,-.10,.665,0,{r:.03,don:[0,0,.10],pur:.3}).kutu("#2b4a5c",.07,.12,.07,.09,.47,0,{r:.025,pur:.4}).ekle(new T.CylinderGeometry(.052,.062,.30,16),"#33424c",[.38,.72,0],1,[0,0,-Math.PI/2+.10],{pur:.3,cila:1}).ekle(new T.SphereGeometry(.085,18,12),"#5fd0ff",[.56,.735,0],1,null,{pur:.15,cila:1,isi:1.2}); },
  radyo(P,T){ const e=[-.16,0,0], s=new T.Shape(); s.moveTo(0,.20); s.bezierCurveTo(-.12,.32,-.36,.30,-.33,.02); s.bezierCurveTo(-.30,-.12,-.25,-.16,-.23,-.28); s.bezierCurveTo(-.21,-.42,-.08,-.42,-.07,-.24); s.bezierCurveTo(-.05,-.13,.05,-.13,.07,-.24); s.bezierCurveTo(.08,-.42,.21,-.42,.23,-.28); s.bezierCurveTo(.25,-.16,.30,-.12,.33,.02); s.bezierCurveTo(.36,.30,.12,.32,0,.20); P.kutu("#dfe8ec",.96,.86,.10,0,.52,0,{r:.10,don:e,pur:.35}).kutu("#152c46",.82,.72,.05,0,.52,.045,{r:.06,don:e,pur:.2,cila:1}).ekle(new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:2}),"#bfe6ff",[0,.545,.075],.80,e,{pur:.4,isi:.55}).kutu("#93a9b4",.62,.09,.34,0,.05,-.02,{r:.04,pur:.3,met:.5}); },
  pato(P,T){ const w={pur:.26,cila:1}, m="#2f4f8f"; P.kutu("#eef4f8",.62,.12,.66,0,.06,0,{r:.05,pur:.26,cila:1}).kutu(m,.17,.66,.17,0,.42,-.22,{r:.06,don:[.16,0,0],pur:.28,cila:.9}).kutu("#22324a",.44,.05,.40,0,.33,.06,{r:.02,pur:.4}).ekle(new T.CylinderGeometry(.115,.115,.40,22),"#eef4f8",[0,.80,.02],1,[-.42,0,0],w).ekle(new T.CylinderGeometry(.085,.085,.16,18),"#22324a",[0,1.02,-.08],1,[-.42,0,0],w).ekle(new T.CylinderGeometry(.062,.045,.18,16),"#c9d4da",[0,.545,.13],1,[-.42,0,0],METAL).ekle(new T.CylinderGeometry(.09,.09,.32,18),m,[0,.30,-.20],1,[0,0,Math.PI/2],w).ekle(new T.CylinderGeometry(.05,.05,.012,18),"#ff7eb6",[0,.362,.10],1,null,{pur:.3,isi:.3}); },
  orto(P,T){ P.kutu("#fffdf8",.74,.72,.56,0,.44,0,{r:.24,pur:.2,cila:1}); [[-.17,-.12],[.17,-.12],[-.17,.14],[.17,.14]].forEach(([x,z])=>P.ekle(new T.SphereGeometry(.17,16,12),"#fffdf8",[x,.74,z],[1,.7,1],null,PARLAK)); P.kutu("#c3d0d7",.27,.27,.10,0,.44,.30,{r:.045,pur:.22,met:.62,cila:1}).kutu("#c3d0d7",.30,.09,.08,0,.525,.345,{r:.03,pur:.22,met:.62,cila:1}).kutu("#c3d0d7",.30,.09,.08,0,.355,.345,{r:.03,pur:.22,met:.62,cila:1}).ekle(new T.CylinderGeometry(.026,.026,1.14,12),"#e3ebef",[0,.44,.375],1,[0,0,Math.PI/2],METAL).ekle(new T.TorusGeometry(.135,.030,10,26),"#7A5CFF",[0,.44,.37],1,null,PARLAK); }
};
const esyaAg=ad=>agKur("esya:"+ad,P=>ESYA[ad](P,window.THREE));
/* sıradaki soruların eşyaları boş anlarda kurulur, soru değişirken kare atlanmaz */
function esyaHazir(K,L){ if(!K.esya) return; const S=[...new Set(L)].filter(m=>ESYA[m]&&!DEPO.has("ag:esya:"+m)), bosta=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:1600}):setTimeout(f,160), bir=()=>{ const m=S.shift(); if(!m||!K.canli) return; dene(()=>esyaAg(m)); bosta(bir); }; setTimeout(()=>bosta(bir),900); }
/* K.esya("endo"): eski eşya söner, yenisi zıplayarak yerine oturur; null = boş tepsi */
function esyaYeri(K){
  const E=new window.THREE.Group(), A={t:Math.random()*9,k:0,hed:0,ad:null,sira:undefined,zip:9}; E.position.set(-.88,-.03,.12); E.visible=false; let ag=null;
  const tak=ad=>{ if(ag) E.remove(ag); ag=null; A.ad=ad; if(ad){ ag=new window.THREE.Mesh(esyaAg(ad),kilMal()); const l=lekeYap(1.5,1.2); l.position.y=.012; ag.add(l); E.add(ag); } };
  K.H.ekle({kok:E,birak(){},tik(dt){ A.t+=dt; A.zip+=dt; if(A.sira!==undefined){ A.k=Math.max(0,A.k-dt*8); if(!A.k){ tak(A.sira); A.sira=undefined; A.yas=0; } } else if(ag){ A.yas+=dt; const q=Math.min(1,A.yas/.42); A.k=az()?1:q<1?1-Math.pow(1-q,3)*Math.cos(q*7.4):1; } const h=A.zip<.42?Math.sin(A.zip/.42*Math.PI)*.20:0; E.visible=!!ag&&A.k>.01; { const c=K.H.kamera, x=Math.min(.88,Math.tan(c.fov*Math.PI/360)*c.position.z*c.aspect-.36); E.position.x=-x; E.position.z=.12+(.88-x)*1.2; } E.scale.setScalar(Math.max(.001,.48*A.k)); E.position.y=-.03+(az()?0:h); E.rotation.y=.34+(az()?0:Math.sin(A.t*.9)*.22+(A.zip<.42?A.zip/.42*TAU:0)); }});
  K.esya=ad=>{ ad=ESYA[ad]?ad:null; if(ad===(A.sira!==undefined?A.sira:A.ad)) return; A.sira=ad; }; K.esyaZip=()=>{ A.zip=0; };
}
/* 3B çizilemeyen cihazda: aynı tepkileri veren düz Dişçik */
const AGIZ={uzgun:"M9.900 14.200c1.300-1 2.900-1 4.200 0",saskin:"M11.200 13.400a.8.9 0 1 0 1.600 0a.8.9 0 1 0-1.600 0",dusunen:"M10.300 13.600h3.400"};
function yedekDis(K,kap){
  const s=ik("dis",118); s.setAttribute("class","ik"); s.innerHTML='<path fill="#fff" d="M12 5.200C10.500 3.800 8.900 3.200 7.300 3.400 4.300 3.700 2.900 6.300 3.400 9.400c.5 2.700 1.500 3.600 1.900 6.300.4 2.600.8 5.400 2.600 5.400 2 0 1.800-5.100 4.100-5.100s2.100 5.100 4.100 5.100c1.800 0 2.200-2.800 2.600-5.400.4-2.700 1.400-3.600 1.900-6.300.5-3.100-.9-5.700-3.900-6-1.600-.2-3.200.4-4.700 1.800Z"/><path d="M9.300 10v1.200M14.700 10v1.200" stroke="#10384A" stroke-width="1.600" stroke-linecap="round"/><path class="agiz" d="M9.900 13c1.300 1.100 2.900 1.100 4.200 0" stroke="#10384A" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
  const el=h("div",{class:"ar-yedek"},s), ag=s.querySelector(".agiz"), gul=ag.getAttribute("d"); kap.append(el); (K.yedekYer=()=>{ el.style.top=K.kam.uza+"px"; el.style.bottom=(K.kam.alt||0)+"px"; })(); K.ruh=r=>ag.setAttribute("d",AGIZ[r]||gul); K.yap=ad=>{ if(ad==="yanlis") salla(s); else if(/dogru|kutla|dans|zipla|selam|gidik/.test(ad)) zipla(s,1.16); };
}
/* K.kap içine Dişçik'i yerleştirir; K.yap, K.ruh, K.bak, K.patlat, K.konfeti ve K.oynat'ı kurar.
   S3: {n3, tepsi:false|{r,renk,x}, kur(H,K), her(dt,H,K), kam:{boy,taban,egim,en,x,uza}} */
function vitrinKur(K,S3){
  const kap=K.kap; K.kam=Object.assign({boy:2.04,taban:-.19,egim:.55,en:0,x:0,uza:UZA},S3.kam||{}); K.anim=[];
  /* tuval üst şeridin altına da uzanır: sıçrayan karakter ve patlayan yıldızlar kesilmez */
  /* uza: üstte, alt: altta örtülü pay (px); bölge enAz'dan darsa karakter küçülmez, ayakları altta kalan panelin arkasına iner */
  const kamera=H=>{ const k=K.kam, c=H.kamera, w=Math.max(2,kap.clientWidth), y=Math.max(2,kap.clientHeight), al=k.alt||0, bos=y-k.uza-al, s=Math.max(k.enAz||40,bos), top=k.boy*y/s, tan=Math.tan(c.fov*Math.PI/360), a=w/y, d=Math.max(top/2/tan,k.en?k.en/2/tan/a:0), gy=d*tan*2, u=y/gy, cy=s>bos?k.taban+k.boy+k.uza/u-gy/2:k.taban-(al+Math.max(0,s-k.boy*u)*.4)/u+gy/2; c.aspect=a; c.position.set(k.x,cy+k.egim*d*.22,d); c.lookAt(k.x,cy,0); c.updateProjectionMatrix(); };
  let sonBoy=0; const her=(dt,H)=>{ const b=kap.clientHeight*4096+kap.clientWidth; if(b!==sonBoy){ sonBoy=b; M.vitrin.sahip=null; } kamera(H); if(K.sr>.003){ H.kamera.position.x+=Math.sin(simdi()*.075)*K.sr; H.kamera.position.y+=Math.cos(simdi()*.061)*K.sr*.6; K.sr*=Math.exp(-8*dt); } for(let i=K.anim.length-1;i>=0;i--){ const a=K.anim[i]; a.t+=dt; const k=kis(a.t/a.s,0,1); if(k>=1) K.anim.splice(i,1); a.f(k,dt); if(k>=1&&a.bit) a.bit(); } if(S3.her) S3.her(dt,H,K); };
  K.yap=(ad,x)=>{ if(K.H&&K.H.canli) dene(()=>K.H.yap(ad,x)); }; K.ruh=r=>{ if(K.H&&K.H.canli) dene(()=>K.H.ruh(r)); }; K.bak=(x,y)=>{ if(K.H&&K.H.canli) dene(()=>K.H.bak(x,y)); }; K.patlat=(t,p)=>{ if(az()) return; if(K.H&&K.H.canli) dene(()=>K.H.patlat(t,p)); };
  K.konfeti=n=>{ if(K.H&&K.H.canli) K.patlat("konfeti",{y:1.9,n:Math.min(90,n||50)}); else konfeti2B(n); };
  K.sars=g=>{ if(!az()) K.sr=g||.05; };
  /* sahne içi kısa hareket: sn saniye boyunca f(0→1); hareket azaltmada ya da sahne yoksa hemen son hâli */
  K.oynat=(sn,f,bit)=>{ if(!K.H||az()){ dene(()=>f(1,0)); if(bit) bit(); return; } K.anim.push({t:0,s:sn,f,bit}); f(0,0); };
  K.H=M?dene(()=>M.yerles(kap,Object.assign({tur:"maskot",evre:dene(()=>A.idPetStage(),0),ruh:"iyi",boy:2.04,orta:.83,golge:false,her},S3.n3||{})),null):null;
  if(!K.H){ K.el.classList.add("duz3"); yedekDis(K,kap); return; }
  dene(()=>K.H.sahne.traverse(q=>{ if(q.isInstancedMesh) q.material.color.setRGB(1.9,1.9,1.9); }));                     // parçacıklar vitrin ışığında sönük kalmasın
  if(S3.tepsi!==false) K.tepsi=dene(()=>K.H.ekle(tepsiYap(S3.tepsi)),null); if(S3.kur) dene(()=>S3.kur(K.H,K)); if(S3.esya) dene(()=>esyaYeri(K));
  /* gölgelendiriciler ilk karede değil arka planda derlenir. Yalnız ilk sahnede: sonra hepsi hazırdır ve daha önce çizilmiş malzeme yeniden ısıtılamaz */
  dene(()=>{ K.H.sahne.add(parcaOrnek()); if(M.isit&&!isindi){ isindi=true; M.isit([{sahne:K.H.sahne,kamera:K.H.kamera,hedef:null}]); } });
}
let isindi=false;
/* ışınlar ve kabarcıklar: bütün arena ekranlarının fonu */
const isinlar=()=>h("div",{class:"ar-isin","aria-hidden":"true"},h("i"));
const kabarciklar=()=>h("div",{class:"ar-kabar","aria-hidden":"true"}, Array.from({length:9},(_,i)=>h("i",{style:{left:(4+i*11.4+Math.random()*5)+"%",width:(10+Math.random()*20)+"px",animationDuration:(7+Math.random()*7)+"s",animationDelay:(-Math.random()*12)+"s"}})));
const gokBoya=r=>`linear-gradient(180deg,${r[0]} 0,${r[1]} 34%,${r[2]} 74%)`;
/* bir noktadan saçılan kıvılcımlar (sahnenin dışındaki öğeler için) */
function kivilcim(p,n,renk){ if(az()) return; const R=renk||["#FFC531","#FFE28A","#FFFFFF"]; for(let i=0;i<(n||10);i++){ const a=TAU*i/(n||10)+Math.random()*.5, u=34+Math.random()*52, b=7+Math.random()*8, e=h("i",{class:"ar-kiv","aria-hidden":"true",style:{left:p.x+"px",top:p.y+"px",width:b+"px",height:b+"px",background:R[i%R.length]}}); document.body.append(e); const an=canlan(e,[{transform:"translate(-50%,-50%) scale(.3)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*u}px),calc(-50% + ${Math.sin(a)*u}px)) scale(1)`,opacity:1,offset:.6},{transform:`translate(calc(-50% + ${Math.cos(a)*u*1.15}px),calc(-50% + ${Math.sin(a)*u*1.15+18}px)) scale(0)`,opacity:.6}],{duration:560+Math.random()*180,easing:"cubic-bezier(.15,.8,.3,1)",fill:"both"}); setTimeout(()=>e.remove(),an?780:0); } }
/* seri kalkanı: eski bildirim yerine sahnede küçük levha */
function kalkan(K,g){ const t=A.toast; let v=false; A.toast=()=>{}; try{ v=A.shieldSave(g); }finally{ A.toast=t; } if(v) K.levha([h("span",{class:"ar-lik"},ikR("kalkan",38)),h("span",null,h("small",null,"Kalkan devrede"),h("b",null,"Serin bozulmadı"))]); return v; }

/* ------------------------------------------------------------------ */
/* 4) KABUK: bütün oyunların ortak ekranı                               */
/* ------------------------------------------------------------------ */
let AKTIF=null;                                       // ekrandaki kabuk
const UZA=62;                                         // tuvalin üst şeride uzanan payı (css .ar-kap ile aynı)
/* perde, pencere ya da arka plan: süre işlemez */
const durakMi=()=>document.hidden||!!document.querySelector(".modal:not(.kapaniyor),.tut-ov,.perde:not(.git),.lb-daire");

/* kabuk({g, baslik, n, sinif, sure:sn|0, alt, sahne:{...}, cik:{baslik,metin,bitir,ad}, bitir}) */
function kabuk(o){
  const g=o.g, K={g,canli:true,H:null,dugum:{}};
  const ilerle=h("div",{class:"ar-ilerle"}), puanB=h("b",null,sayi(Math.max(0,g.score||0))), puanH=h("div",{class:"ar-puan",role:"img","aria-label":"Puan"}, ikR("yildiz",24), puanB); puanB._deger=Math.max(0,g.score||0);
  const ust=h("div",{class:"ar-ust"}, U.yd("kapat","Oyundan çık",()=>K.cik(),{b:22}), ilerle, o.puanYok?null:puanH);
  const kap=h("div",{class:"ar-kap mk-kap","aria-hidden":"true"}), sol=h("div",{class:"ar-sol"}), sag=h("div",{class:"ar-sag"}), sahne=h("div",{class:"ar-sahne"}, kap, sol, sag);
  const isin=isinlar(), kabar=kabarciklar();
  const alan=h("div",{class:"ar-alan"}), alt=h("div",{class:"ar-alt"}), duyuru=h("p",{class:"ar-gizli","aria-live":"assertive"});
  const kok=h("div",{class:"oy-kok ar "+(o.sinif||""),"data-mod":g.mode||""}, h("div",{class:"ar-gok","aria-hidden":"true"}), h("div",{class:"ar-gok iki","aria-hidden":"true"}), isin, kabar, h("div",{class:"ar-kenar","aria-hidden":"true"}), ust, sahne, alan, alt, duyuru, h("i",{class:"qcard",hidden:true}));
  Object.assign(K,{el:kok,ust,sahne,kap,sol,sag,alan,alt,puanH});

  /* gökyüzü: iki katman arasında yumuşak geçiş */
  let gokNo=0; const gokler=kok.querySelectorAll(".ar-gok"); K.gok=r=>{ if(typeof r==="string"||r==null) r=gokRenk(r); if(K.renk===r) return; K.renk=r; gokNo=1-gokNo; const y=gokler[gokNo]; y.style.background=gokBoya(r); y.classList.add("on"); gokler[1-gokNo].classList.remove("on"); kok.style.setProperty("--ar-k",r[3]); kok.style.setProperty("--ar-r",r[0]); };

  /* ilerleme: 12'ye kadar tek tek haplar, fazlasında çubuk ve sayı */
  K.ilerle=()=>{ if(o.orta){ ilerle.setAttribute("role","img"); o.orta(ilerle); return; } const n=o.n(), bit=g.results.length, dg=g.results.filter(x=>x===true).length; ilerle.setAttribute("role","img"); ilerle.setAttribute("aria-label",`${n} sorudan ${bit} tamamlandı, ${dg} doğru`);
    if(n>12){ let c=ilerle.querySelector(".ar-cub"); if(!c){ ilerle.replaceChildren(h("div",{class:"ar-cub"},h("i")),h("b",{class:"ar-kac"})); c=ilerle.querySelector(".ar-cub"); } c.firstChild.style.width=Math.max(4,100*bit/n)+"%"; ilerle.querySelector(".ar-kac").textContent=`${Math.min(n,g.i+1)}/${n}`; return; }
    if(ilerle.children.length!==n) ilerle.replaceChildren(...Array.from({length:n},()=>h("i",{class:"ar-hap"})));
    [...ilerle.children].forEach((e,i)=>{ const r=g.results[i], s="ar-hap"+(r===true?" ok":r===false?(g.yari&&g.yari[i]?" ya":" no"):i===g.i?" sim":""); if(e.className!==s){ const yeni=r!=null&&!/ ok| no| ya/.test(e.className); e.className=s; if(yeni) zipla(e,1.5); } }); };

  /* puan hapı */
  g.bump=d=>{ const y=Math.max(0,Math.round(g.score)); sayac(puanB,y,520); puanH.setAttribute("aria-label",y+" puan"); if(d){ puanH.classList.remove("art","eks"); void puanH.offsetWidth; puanH.classList.add(d>0?"art":"eks"); } };
  K.puanUc=(d,kaynak)=>{ if(!d) return; const a=kaynak?merkez(kaynak):{x:innerWidth/2,y:innerHeight*.55}; ucur((d>0?"+":"−")+Math.abs(Math.round(d)),{x:a.x,y:a.y},merkez(puanH),d>0?"iyi":"kotu"); };

  /* 3B sahne */
  const S3=o.sahne||{}; const sahneKur=()=>vitrinKur(K,S3);
  sahne.insertBefore(h("button",{type:"button",class:"ar-dokun",tabindex:"-1","aria-hidden":"true",onclick:()=>{ if(K.canli&&K.H){ U.titres("hafif"); K.yap("gidik"); } }}),sol);

  /* seri alevi ve ateş modu (yalnız görsel) */
  const alev=h("div",{class:"ar-seri",role:"img","aria-label":"Seri yok"}, h("span",{class:"ar-alev"},ikR("alev",46)), h("b",null,"0"), h("small",null,"seri")); let seriOnce=0;
  if(o.seri!==false) sol.append(alev);
  K.seri=n=>{ const b=alev.querySelector("b"); if(n>=2){ b.textContent=n; alev.classList.add("on"); alev.classList.toggle("buyuk",n>=5); alev.setAttribute("aria-label",`${n} doğru üst üste`); if(n>seriOnce){ zipla(alev,1.3); SES.seri(n); } } else { alev.classList.remove("on","buyuk"); alev.setAttribute("aria-label","Seri yok"); } kok.classList.toggle("ates",n>=5&&!o.sade); seriOnce=n; };

  /* süre */
  if(o.sure){ const sn=h("b",null,String(o.sure)), hl=U.halka({boy:70,kalin:8,oran:1,renk:"#2FBF71",zemin:"#E3ECEA",ic:sn}), dol=hl.querySelector(".dol"); const el=h("div",{class:"ar-sure",role:"timer","aria-label":"Kalan süre"}, hl); sag.append(el);
    const R={kal:o.sure,top:o.sure,calis:false,bitti:false}; let son=simdi(), sonSn=-1; K.sure=R; K.sureEl=el;
    const ciz=()=>{ const k=kis(R.kal/R.top,0,1), s=Math.ceil(R.kal-.001); hl.oran(k); dol.style.stroke=k>.5?"#2FBF71":k>.22?"#FFB020":"#F2495C"; if(s!==sonSn){ sn.textContent=s; kok.querySelectorAll("[data-ar-sn]").forEach(e=>{ e.textContent=s; }); if(R.calis&&s<=5&&s>=1&&sonSn>s){ SES.tik(s===1); U.titres("sec"); zipla(sn,1.35); if(s===5) R.son5&&R.son5(); } sonSn=s; } const sonMu=R.calis&&R.kal<=5&&R.kal>0; if(kok.classList.contains("son5")!==sonMu) kok.classList.toggle("son5",sonMu); };
    R.kur=n=>{ R.kal=R.top=n; R.bitti=false; R.calis=false; sonSn=-1; ciz(); }; R.basla=()=>{ if(R.bitti) return; son=simdi(); R.calis=true; ciz(); }; R.dur=()=>{ R.calis=false; ciz(); };
    R.ekle=n=>{ R.kal+=n; R.top=Math.max(R.top,R.kal); sonSn=-1; ciz(); zipla(el,1.25); };
    /* gerçek zaman: arka planda, pencere açıkken ve perdede durur; donup kalan kareler süreden yemez */
    R.tik=()=>{ const t=simdi(), d=(t-son)/1000; son=t; const durak=durakMi(); if(kok.classList.contains("durdu")!==(durak&&R.calis)) kok.classList.toggle("durdu",durak&&R.calis); if(!R.calis||R.bitti||durak) return; R.kal=Math.max(0,R.kal-Math.min(d,.5)); if(R.kal<=0){ R.bitti=true; R.calis=false; ciz(); kok.classList.remove("son5"); R.doldu&&R.doldu(); } else ciz(); };
  }

  /* içerik değişimi: eski kart sola kayar, yenisi sağdan gelir */
  K.icerik=el=>{ if(K.fotoKapat) K.fotoKapat(); K.gb=null; const eski=alan.querySelector(".ar-govde:not(.git)"); el.classList.add("ar-govde"); alan.append(el); if(eski){ eski.setAttribute("inert",""); eski.setAttribute("aria-hidden","true"); if(az()){ eski.remove(); alan.classList.remove("ustte"); } else { eski.classList.add("git"); setTimeout(()=>{ eski.remove(); alan.classList.remove("ustte"); },200); el.classList.add("gel"); setTimeout(()=>el.classList.remove("gel"),330); } } K.govde=el; };

  /* ekrana sığdırma: önce sahne küçülür; kısa cevaplar ikişer ikişer dizilince sahne yeniden büyür; sonra yazı küçülür, en sonda içerik kayar */
  const SIK=[[0,0],[1,0],[2,0],[3,0],[4,0]], SIKK=[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[3,1],[4,1]];
  let sahneY=0; K.sigdir=kaydir=>{ const gv=K.govde; if(!gv||!K.canli) return; const eskiY=sahne.offsetHeight; kok.classList.add("olc"); sahne.style.height=""; const kt=gv.querySelector(".ar-kart"), sigar=(gv._kisa?SIKK:SIK).some(([k,iki])=>{ kok.setAttribute("data-sik",k); gv.classList.toggle("ikili",!!iki); return gv.scrollHeight<=gv.clientHeight+1&&(!kt||kt.scrollHeight<=kt.clientHeight+2); }); gv.classList.toggle("tasan",!sigar);
    sahneY=sahne.offsetHeight; kok.style.setProperty("--my",Math.round(sahne.offsetTop+sahneY*.52)+"px"); if(kaydir&&eskiY&&eskiY!==sahneY&&!az()){ sahne.style.height=eskiY+"px"; void sahne.offsetHeight; kok.classList.remove("olc"); sahne.style.height=sahneY+"px"; } else { sahne.style.height=sahneY+"px"; void sahne.offsetHeight; kok.classList.remove("olc"); } };
  let boyT=0; const boyDegis=()=>{ clearTimeout(boyT); boyT=setTimeout(()=>{ if(K.canli){ if(K.diz) K.diz(); else K.sigdir(false); } },120); }; addEventListener("resize",boyDegis);

  /* çıkış: her zaman sorar; süre bu arada durur */
  let geriSil=null, soruyor=false; const geriKur=()=>{ if(geriSil) geriSil(); geriSil=K.canli?U.geri(()=>{ geriSil=null; K.cik(); }):null; };
  K.cik=()=>{ if(!K.canli||soruyor) return; soruyor=true; const c=o.cik(); U.kutu({im:h("div",{class:"ar-ara"},ik("duraklat",40)),baslik:c.baslik||"Ara verdin",metin:c.metin,kapanir:true,sinif:"ar-kutu",dugmeler:[{t:"Oyuna dön",renk:"sari"},{t:c.ad,renk:"beyaz",tikla:()=>{ if(K.canli) c.bitir(); }}],kapaninca:()=>{ soruyor=false; geriKur(); }}); };
  K.duyur=t=>{ duyuru.textContent=""; setTimeout(()=>{ duyuru.textContent=t; },30); };
  K.kapat=()=>{ if(!K.canli) return; if(K.fotoKapat) K.fotoKapat(); K.canli=false; if(AKTIF===K) AKTIF=null; removeEventListener("resize",boyDegis); clearTimeout(boyT); if(geriSil){ geriSil(); geriSil=null; } kok.classList.add("bitti"); if(K.H){ const H=K.H; K.H=null; dene(()=>H.birak()); } };

  /* kart çıkması (albüm) ve seri kalkanı sahnenin üstünde küçük bir levha olarak görünür; soru kartı yukarı kayarsa altında kalmaz */
  K.levha=(ic,ms)=>{ const e=h("div",{class:"ar-levha",role:"status",style:{top:sahne.offsetTop+4+"px"}},ic); kok.querySelectorAll(".ar-levha").forEach(x=>x.remove()); kok.append(e); setTimeout(()=>{ e.classList.add("git"); setTimeout(()=>e.remove(),240); },ms||2100); };

  /* ekrana koy */
  K.ac=()=>{ AKTIF=K; A.sekme=null; A.bossOyun=0;                                    // sonuçta yalnız bu oyunun tedaviye katkısı görünsün
     A.gameHead(o.baslik,g,()=>{ const c=o.cik(); c.bitir(); }); g.bump=K_bump; A.screen(kok); A.temizle(()=>K.kapat()); sahneKur(); if(K.sure) A.every(100,K.sure.tik); geriKur(); K.ilerle(); };
  const K_bump=g.bump;
  return K;
}

/* ------------------------------------------------------------------ */
/* 5) FOTOĞRAF: yükleme, büyütme                                        */
/* ------------------------------------------------------------------ */
const FOTO=new Map();                                 // adres → Promise<bool>
function fotoYukle(src){ if(!src) return Promise.resolve(true); let p=FOTO.get(src); if(p) return p; p=new Promise(coz=>{ const i=new Image(); i.decoding="async"; i.onload=()=>{ if(i.decode) i.decode().then(()=>coz(true),()=>coz(true)); else coz(true); }; i.onerror=()=>{ FOTO.delete(src); coz(false); }; i.src=src; }); FOTO.set(src,p); return p; }
/* Beyaz kenarı geniş fotoğrafta alet küçük kalmasın: dolu bölge bir kez bulunur, görüntü kutuya sığacak kadar büyütülür.
   Köşeleri beyaz olmayan fotoğraflara (film, mikroskop) dokunulmaz. */
const KIRP=new Map();
function doluBolge(im){
  const W=im.naturalWidth, H=im.naturalHeight, k=96/Math.max(W,H), w=Math.max(8,Math.round(W*k)), y=Math.max(8,Math.round(H*k)), c=document.createElement("canvas"); c.width=w; c.height=y; const x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,w,y); x.drawImage(im,0,0,w,y);
  const D=x.getImageData(0,0,w,y).data, ak=(a,b,e)=>{ const o=(b*w+a)*4; return D[o]>e&&D[o+1]>e&&D[o+2]>e; }; if(![[0,0],[w-1,0],[0,y-1],[w-1,y-1]].every(q=>ak(q[0],q[1],238))) return null;
  let x0=w, y0=y, x1=-1, y1=-1; for(let b=0;b<y;b++) for(let a=0;a<w;a++) if(!ak(a,b,232)){ if(a<x0) x0=a; if(a>x1) x1=a; if(b<y0) y0=b; if(b>y1) y1=b; }
  return x1<0?null:{x:(x0+x1+1)/2/w-.5,y:(y0+y1+1)/2/y-.5,w:(x1-x0+1)/w,h:(y1-y0+1)/y};
}
function fotoKirp(im){
  const uygula=()=>{ const k=KIRP.get(im.src), W=im.naturalWidth, H=im.naturalHeight, bw=im.clientWidth, bh=im.clientHeight; if(!k||!bw||!bh){ im.style.transform=""; return; } const s=Math.min(bw/W,bh/H), g=Math.min(1.9,.98*Math.min(bw/(k.w*W*s),bh/(k.h*H*s))); im.style.transform=g>1.05?`scale(${g.toFixed(3)}) translate(${(-k.x*W*s).toFixed(1)}px,${(-k.y*H*s).toFixed(1)}px)`:""; };
  im.addEventListener("load",()=>{ if(!KIRP.has(im.src)) KIRP.set(im.src,dene(()=>doluBolge(im),null)); uygula(); if(KIRP.get(im.src)&&window.ResizeObserver) new ResizeObserver(uygula).observe(im); });
  return im;
}
/* "Ben kimim?" soruları ipuçlarını ayrı satırlarda gösterir; sıralı açıklamalar liste olur */
function soruMetni(q){ const L=/^Ben kimim\?/.test(q)?q.replace(/^Ben kimim\?\s*/,"").split(" · "):[]; if(L.length>1) return h("div",{class:"ar-soru ben",tabindex:"-1"},h("b",null,"Ben kimim?"),h("ul",null,L.map(x=>h("li",null,x)))); return h("p",{class:"ar-soru",tabindex:"-1",style:{"--b":q.length<=62?"22px":q.length<=118?"20px":"18px"}},q); }
function aciklama(e){ if(!e) return null; if(/^1\. .+ · 2\. /.test(e)) return h("ol",{class:"ar-adim"},e.split(" · ").map(x=>h("li",null,x.replace(/^\d+\. /,"")))); return e; }
const soruFoto=it=>it.oimg?Object.keys(it.oimg).map(k=>it.oimg[k]):it.img?[it.img]:[];
/* sıradaki soruların fotoğrafları önden, ikişer ikişer iner */
async function onYukle(qs,canli){ const L=[]; qs.forEach(q=>soruFoto(q).forEach(s=>L.push(s))); for(let i=0;i<L.length;i+=2){ if(!canli()) return; await Promise.all([fotoYukle(L[i]),fotoYukle(L[i+1])]); } if(FOTO.size>240) FOTO.clear(); }
/* tam ekran: dokununca yakınlaşır, sürükleyerek gezilir; süre işlemeyi sürdürür */
function fotoBuyut(K,src,ad){
  if(K.fotoKapat) return; let yakin=false, sil=null; const once=document.activeElement, im=h("img",{src,alt:ad||"Soru fotoğrafı",draggable:"false"}), cer=h("div",{class:"ar-bcer"},im);
  const kapat=()=>{ if(K.fotoKapat!==kapat) return; K.fotoKapat=null; if(sil){ sil(); sil=null; } e.classList.add("git"); setTimeout(()=>e.remove(),az()?0:180); dene(()=>once&&once.isConnected&&once.focus({preventScroll:true})); };
  im.addEventListener("click",ev=>{ ev.stopPropagation(); const r=im.getBoundingClientRect(), px=(ev.clientX-r.left)/r.width, py=(ev.clientY-r.top)/r.height; yakin=!yakin; e.classList.toggle("yakin",yakin); if(yakin){ cer.scrollLeft=im.offsetWidth*px-cer.clientWidth/2; cer.scrollTop=im.offsetHeight*py-cer.clientHeight/2; } });
  const x=U.yd("kapat","Fotoğrafı kapat",kapat,{b:22}), e=h("div",{class:"ar-buyut",role:"dialog","aria-label":"Büyütülmüş fotoğraf",onclick:ev=>{ if(ev.target===e||ev.target===cer) kapat(); }}, cer, x, K.sure&&K.sure.calis?h("div",{class:"ar-bsn"},ik("sure",20),h("b",{"data-ar-sn":"1"},String(Math.ceil(K.sure.kal)))):null, h("p",null,"Yakınlaştırmak için fotoğrafa dokun"));
  K.fotoKapat=kapat; if(K.gb) K.gb.bekle(); K.el.append(e); sil=U.geri(()=>{ sil=null; kapat(); }); U.titres("sec"); dene(()=>x.focus({preventScroll:true}));
}

/* bir sorunun kartı ve cevapları: soru oyunu ile zorlu hasta aynı kartı kullanır */
const ZOR=[null,["Kolay","yesil"],["Orta","sari"],["Zor","mercan"]];
function soruYap(K,it,sec){
  const opts=A.shuffle(it.o.map((t,j)=>({t,ok:j===0}))), dg=opts.findIndex(o=>o.ok), izgara=!!it.oimg, foto=!!it.img&&!izgara, gizli=!!it.hideMod, uz=Math.max(...it.o.map(t=>String(t).length)), uzS=Math.max(...it.o.map(t=>Math.max(...String(t).split(/[\s-]+/).map(k=>k.length))));
  const konu=h("span",{class:"ar-konu"}, h("span",{class:"ar-nokta"}), h("b",null,gizli?"Klinik dal sorusu":konuAd(it.m))), z=ZOR[it.d||2]||ZOR[2], zor=h("span",{class:"ar-zor "+z[1],"aria-label":z[0]+" soru"}, h("i"),h("i"),h("i"), z[0]);
  let fotoEl=null; if(foto){ fotoEl=h("button",{type:"button",class:"ar-foto yukle","aria-label":"Fotoğrafı büyüt",onclick:()=>{ if(!fotoEl.classList.contains("yukle")) fotoBuyut(K,it.img,"Soru fotoğrafı"); }}, fotoKirp(h("img",{alt:"Tanınacak alet ya da malzeme",draggable:"false"})), h("span",{class:"ar-mercek"},ik("ara",20))); }
  const soruEl=soruMetni(it.q), ipYer=h("div",{class:"ar-ipyer","aria-live":"polite"}), kart=h("div",{class:"ar-kart"+(foto?" fotolu":"")}, h("div",{class:"ar-etiket"},konu,zor), fotoEl, soruEl, ipYer);
  const C=U.cevaplar({iki:izgara,d:dg,s:opts.map((o,j)=>izgara?h("span",{class:"ar-sf"},fotoKirp(h("img",{src:it.oimg[o.t],alt:`${"ABCD"[j]} seçeneğinin fotoğrafı`,draggable:"false"})),h("span",{class:"ar-sad"},o.t)):o.t),sec});
  if(izgara) C.el.classList.add("foto"); if(uz>58) C.el.classList.add("uzun");
  const govde=h("div",{class:foto?"g-foto":izgara?"g-izgara":"g-metin"},kart,C.el); govde._kisa=!izgara&&uz<=30&&uzS<=12; K.el.classList.toggle("fotolu",foto||izgara);
  return {it,opts,dg,izgara,foto,gizli,konu,fotoEl,soruEl,ipYer,kart,C,govde,kF:0};
}
/* fotoğraf inene dek beklenir (en çok 4,5 sn); hiç gelmezse yok() */
function fotoBekle(q,gecerli,basla,yok){
  const F=soruFoto(q.it), ac=()=>{ if(!gecerli()) return; if(q.fotoEl){ q.fotoEl.querySelector("img").src=q.it.img; q.fotoEl.classList.remove("yukle"); } basla(); }; if(!F.length){ ac(); return; }
  let gec=setTimeout(()=>{ gec=0; ac(); },4500); Promise.all(F.map(fotoYukle)).then(r=>{ if(!gec) return; clearTimeout(gec); if(r.every(Boolean)||!gecerli()) ac(); else yok(); });
}
/* geri bildirim doğru cevabı örtüyorsa önce soru kartı kısalır, yetmezse kart sahnenin üstüne doğru kayar */
function gbKapla(K,q,gb,pay){ requestAnimationFrame(()=>{ if(!K.canli||!q.govde.isConnected||!gb.el.isConnected) return; const kart=q.kart; let f=q.C.dugmeler[q.dg].getBoundingClientRect().bottom+10-(innerHeight-gb.el.offsetHeight); if(f<pay) return;
  const h0=kart.offsetHeight; q.govde.classList.add("dar"); kart.style.transition="none"; kart.style.flex="none"; kart.style.height="auto"; const h1=Math.max(kart.offsetHeight,h0-f); kart.style.height=h0+"px"; void kart.offsetHeight; kart.style.transition=""; kart.style.height=h1+"px"; f-=h0-h1; if(f>4){ q.kF+=f; K.alan.classList.add("ustte"); q.govde.style.transform=`translateY(${-Math.round(q.kF)}px)`; } }); }

/* ------------------------------------------------------------------ */
/* 6) SORU OYUNU: hızlı sınav, bu alet ne, deneme, zayıf sorular        */
/* ------------------------------------------------------------------ */
const SURE=25, OVGU=["Doğru!","Aynen öyle!","Harika!","Çok iyi!","İşte bu!","Süper!"], OVGU5=["Durdurulamıyorsun!","Alev aldın!","Muhteşem seri!"], OLMADI=["Olmadı","Bu kez değil","Az kaldı"];
/* bazı türetilmiş soruların ipucu bir şey söylemez: boşuna puan istemesin */
const ipucuVar=it=>!!(it.h&&String(it.h).trim())&&!/^(En başta yapılan|Bir sonraki adım|Diğer üç ifade|Konu:)/.test(it.h);
let sonBas=null;                                      // en son start(mod, seçenek) çağrısı

function soruSec(kind,opt){
  const S=A.S, foto=x=>x.src?A.imgQuestion(x):x, P=A.P;
  if(kind==="weak"){ const kim=opt&&opt.ids&&opt.ids.length?opt.ids:Object.keys(S.weak); return A.shuffle(kim.map(id=>A.BYID[id]).filter(x=>x&&(x.o||x.src))).slice(0,opt&&opt.ids?25:10).map(foto); }
  if(kind==="gorsel") return A.pickBalanced(A.selected(P.img).concat(A.selected(P.mcq).filter(x=>x.img)),10).map(foto);
  return A.pickBalanced(A.selected(P.mcq),kind==="exam"?25:10);
}
function bosHavuz(kind){ const m={weak:"Zayıf noktan kalmadı, tebrikler!",gorsel:"Seçtiğin konularda fotoğraflı soru yok",sira:"Seçtiğin konularda sıralama sorusu yok",dy:"Seçtiğin konularda doğru yanlış sorusu yok",esle:"Seçtiğin konularda eşleştirme yok"}[kind]||"Seçtiğin konularda soru yok"; A.home(); U.bildir(m,{im:kind==="weak"?"madalya":"bilgi"}); }

function soruOyunu(kind){
  const bas=sonBas&&simdi()-sonBas.t<1500?sonBas:null, opt=bas&&bas.opt||null; sonBas=null;
  const qs=soruSec(kind,opt); if(!qs.length){ bosHavuz(kind); return; }
  const mode=kind==="weak"?"quiz":kind, tekrar=!!(opt&&opt.ids), sinav=kind==="exam", baslik=tekrar?"Yanlışlarım":kind==="weak"?"Zayıf noktalarım":A.MODES[kind].t;
  const g={mode,weak:kind==="weak",qs,i:0,score:0,streak:0,maxStreak:0,correct:0,results:[],log:[],opt};
  const bitir=yarim=>{ if(!K.canli) return; g.yarim=!!yarim&&g.results.length<g.qs.length; A.finish(g); };
  const K=kabuk({g,baslik,n:()=>g.qs.length,sure:SURE,sade:sinav,sinif:sinav?"sinav":"",sahne:{n3:sinav?{ruh:"dusunen"}:null,esya:!sinav},
    cik:()=>{ const n=g.results.length; return n?{metin:`Süre durdu. ${n} soru çözdün, ${sayi(Math.max(0,g.score))} puanın var.`,ad:"Bitir ve sonucu gör",bitir:()=>bitir(true)}:{metin:"Süre durdu. Henüz soru çözmedin.",ad:"Oyundan çık",bitir:()=>A.home()}; }});
  let tusla=null; let ilk=true;

  function soru(){
    const it=g.qs[g.i], no=g.i, q=soruYap(K,it,j=>cevapla(j)), {opts,dg,gizli,konu,fotoEl,soruEl,ipYer,C,govde}=q;
    let bitti=false, ok_=false, acilis=simdi(), ipucu=false, yari=false, ek=false, gb=null;
    K.gok(sinav?GOK_SINAV:gizli?GOK_GIZLI:it.m); if(K.esya) K.esya(gizli?null:it.m); K.ilerle(); jokerler(); K.icerik(govde); K.sigdir(!ilk);
    K.sure.kur(SURE); K.sure.doldu=()=>cevapla(-1); K.sure.son5=()=>{ K.ruh("saskin"); K.yap("sasir"); };
    if(!ilk) A.yay("soru",{g,sira:g.i,root:kok}); K.ruh(g.streak>=5?"coskulu":g.streak>=2?"mutlu":sinav?"dusunen":"iyi"); K.bak(0,-.75); setTimeout(()=>{ if(!bitti) K.bak(0,0); },1500); dene(()=>soruEl.focus({preventScroll:true}));
    if(ilk&&!az()) K.yap("selam"); ilk=false;

    /* fotoğraf gelmeden süre işlemez; gelmezse soru atlanır */
    fotoBekle(q,()=>K.canli&&!bitti&&g.i===no,()=>{ acilis=Math.max(acilis,simdi()-150); K.sure.basla(); },()=>fotoYok());
    function fotoYok(){ bitti=true; if(g.qs.length-g.results.length<=1){ if(g.results.length) bitir(false); else { A.home(); U.bildir("Fotoğraflar yüklenemedi, bağlantını kontrol et",{im:"uyari"}); } return; } g.qs.splice(g.i,1); U.bildir("Fotoğraf açılmadı, soru atlandı",{im:"foto"}); soru(); }

    /* jokerler */
    function jokerler(){
      const inv=A.S.inv||{}, J=[]; const jk=(ad,ikon,adet,bedel,kapali,f,k)=>{ const b=h("button",{type:"button",class:"ar-joker "+k+(kapali?" bitik":""),disabled:!!kapali,"aria-label":`${ad}, ${adet>0?adet+" adet var":bedel?bedel+" puan":"kalmadı"}`,onclick:()=>f(b)}, h("span",{class:"ar-jd"},ik(ikon,27),h("i",{class:adet>0?"var":bedel?"bedel":"yok"},adet>0?"×"+adet:bedel?"−"+bedel:"0")), h("span",{class:"ar-ja"},ad)); J.push(b); return b; };
      if(ipucuVar(it)) jk("İpucu","ampul",inv.hint||0,25,ipucu||bitti,b=>{ if(bitti||ipucu) return; ipucu=true; if(!A.useInv("hint")){ g.score-=25; g.bump(-25); K.puanUc(-25,b); } SES.joker(); U.titres("orta"); ipYer.replaceChildren(h("div",{class:"ar-ipucu"},ikR("ampul",24),h("span",null,it.h))); K.sigdir(true); K.yap("isaretAsagi"); jokerler(); },"ip");
      jk("Yarı yarıya","yari",inv.half||0,40,yari||bitti,b=>{ if(bitti||yari) return; yari=true; if(!A.useInv("half")){ g.score-=40; g.bump(-40); K.puanUc(-40,b); } SES.joker(); U.titres("orta"); let n=0; A.shuffle(opts.map((_,j)=>j)).forEach(j=>{ if(n<2&&!opts[j].ok){ C.ele(j); n++; } }); jokerler(); },"ya");
      jk("+10 saniye","sure",inv.time||0,0,ek||bitti,b=>{ if(bitti||ek) return; if(!A.useInv("time")){ salla(b); U.bildir("Bu joker sandıklardan ve şans çarkından çıkar",{im:"saat"}); return; } ek=true; SES.joker(); U.titres("orta"); K.sure.ekle(10); ucur("+10 sn",merkez(b),merkez(K.sureEl),"iyi"); jokerler(); },"za");
      K.alt.replaceChildren(h("div",{class:"ar-jokerler",role:"group","aria-label":"Jokerler"},J));
    }

    function cevapla(j){
      if(bitti||!K.canli) return; if(j>=0&&simdi()-acilis<250) return;           // yeni soru gelirken çift dokunuş saymaz
      bitti=true; if(K.fotoKapat) K.fotoKapat(); K.sure.dur(); const sol=K.sure.kal, ok=ok_=j>=0&&opts[j].ok; C.goster(j); let pts=0;
      if(ok){ g.streak++; g.maxStreak=Math.max(g.maxStreak,g.streak); g.correct++; if((it.d||2)===3) g.hardOK=(g.hardOK||0)+1; pts=A.DIFF_BASE[it.d||2]+Math.round(Math.min(sol,SURE)*2)+Math.min(50,(g.streak-1)*10); g.score+=pts; g.bump(pts); K.puanUc(pts,C.dugmeler[j]); }
      else { if(!kalkan(K,g)) g.streak=0; g.bump(0); }
      g.results[g.i]=ok; g.log.push({id:it.id,q:it.q,img:it.img||(it.oimg&&it.oimg[it.o[0]]),your:j>=0?opts[j].t:"Süre doldu",right:it.o[0],ok,e:it.e,m:it.m}); A.rec(A.BYID[it.id]||it,ok);
      K.ilerle(); K.seri(g.streak); jokerler(); if(gizli){ konu.querySelector("b").textContent=konuAd(it.m); if(!sinav) K.gok(it.m); if(K.esya) K.esya(it.m); }
      tepki(ok); const son=g.i+1>=g.qs.length;
      gb=U.geriBildirim({ok,sabit:true,baslik:ok?(g.streak>=5&&!sinav?OVGU5[g.streak%OVGU5.length]:OVGU[Math.floor(Math.random()*OVGU.length)]):j<0?"Süre doldu":OLMADI[g.i%OLMADI.length],puan:ok?"+"+pts:null,dogrusu:ok?null:it.o[0],metin:ok?null:aciklama(it.e),dugme:son?"Sonucu gör":"Devam",oto:ok?1300:0,tikla:sonraki,
        ek:ok&&it.e?h("button",{type:"button",class:"ar-neden",onclick:e=>{ gb.bekle(); const p=h("p",null,aciklama(it.e)); e.currentTarget.replaceWith(p); ok_=false; kapla(); }},ik("bilgi",18),"Açıklamayı oku"):null});
      K.gb=gb; gb.el.classList.add("ar-gb"); kok.append(gb.el); kapla(); tusla=()=>gb.dugme.click();
    }
    const kapla=()=>gbKapla(K,q,gb,ok_?26:4);
    function sonraki(){ if(!K.canli||!gb) return; const e=gb; gb=null; tusla=null; if(az()) e.kapat(); else { e.el.classList.add("git"); setTimeout(()=>e.kapat(),190); } g.i++; if(g.i<g.qs.length) soru(); else bitir(false); }
    K.tus=k=>{ if(K.fotoKapat) return false; if(!bitti&&/^[1-4]$/.test(k)){ const b=C.dugmeler[+k-1]; if(b&&!b.disabled) cevapla(+k-1); return true; } if(bitti&&k==="Enter"&&tusla){ tusla(); return true; } return false; };
  }
  const kok=K.el;
  function tepki(ok){
    if(ok){ const s=g.streak; if(K.esyaZip) K.esyaZip(); kok.classList.remove("parla"); void kok.offsetWidth; kok.classList.add("parla"); K.ruh(s>=5?"coskulu":"mutlu"); if(s&&s%5===0&&!sinav){ K.yap("dans"); K.konfeti(60); } else K.yap(s>=3?"kutla":"dogru"); K.patlat("yildiz",{y:1.15,n:sinav?8:Math.min(34,12+s*4)}); if(s===3&&!sinav) K.konfeti(26); }
    else { kok.classList.remove("sonuk"); void kok.offsetWidth; kok.classList.add("sonuk"); K.ruh("uzgun"); K.yap("yanlis"); }
  }
  K.ac(); A.onKey(e=>{ const kn=e.key==="Enter"&&document.activeElement&&document.activeElement.tagName==="BUTTON"; if(!kn&&K.tus&&K.tus(e.key)) e.preventDefault(); });
  onYukle(qs,()=>K.canli); esyaHazir(K,qs.map(q=>q.m)); soru();
}

/* ------------------------------------------------------------------ */
/* 7) SONUÇ: yıldızlar, sayılar, ödüller, tek hedef, üç düğme           */
/* ------------------------------------------------------------------ */
const GOK_SONUC=[["#7296B8","#B9CEE0","#F0F5FA","#3D5F82"],["#2F9BFF","#9ED0FF","#EDF6FF","#1766B5"],["#12B5A0","#8FE0D3","#E9F8F5","#0B8577"],["#7A5CFF","#BCABFF","#F5F1FF","#5238C9"]];
const UNVAN=[["Olsun, öğreniyoruz!","Isınma turu bitti!"],["Güzel deneme!","İyi gidiyorsun!"],["Harika!","Çok iyi!"],["Mükemmel!","Muhteşem!"]];
const secRast=L=>L[Math.floor(Math.random()*L.length)];
/* 3B jeton resimleri bir noktadan ötekine uçar; bit son jeton varınca */
function jetonUcur(a,b,n,bit){ if(az()){ if(bit) bit(); return; } n=kis(n||8,4,12); for(let i=0;i<n;i++){ const c=U.resim("jeton",30,"jeton","ar-jt"), y=Math.random()*TAU, q=20+Math.random()*40; c.style.left=a.x+"px"; c.style.top=a.y+"px"; document.body.append(c); const s=560+i*42; canlan(c,[{transform:"translate(-50%,-50%) scale(.3)",opacity:0},{transform:`translate(calc(-50% + ${Math.cos(y)*q}px),calc(-50% + ${Math.sin(y)*q-12}px)) scale(1.1)`,opacity:1,offset:.28,easing:"cubic-bezier(.5,0,.8,.4)"},{transform:`translate(calc(-50% + ${b.x-a.x}px),calc(-50% + ${b.y-a.y}px)) scale(.6)`,opacity:1}],{duration:s,easing:"cubic-bezier(.2,.8,.4,1)",fill:"both"}); setTimeout(()=>{ c.remove(); if(i%3===0) ton(1250+i*40,.06,{guc:.03}); if(i===n-1&&bit) bit(); },s); } }

/* sonucEkrani({g, baslik, yil:0-3|null, unvan, gok, sayi:[{b,ek,alt,vurgu}], xp:[önce,sonra]|null, cuzdan:[önce,sonra]|null,
   oduller:[{tur,im,b,say,alt,ad,tikla}], hedef:{oran,m,im}, dugmeler:[{t,ik,tikla}], ana:{t,tikla}, sahne:{...}, tepki(K), sandik:0-2|null, sakla:öğe}) */
function sonucEkrani(o){
  const K={g:o.g||null,canli:true,H:null}; let hizli=az(), atla=null, bitti=false, geriSil=null;
  /* akışın bekleyişi: ekrana dokununca hepsi birden biter */
  const ara=ms=>hizli||!K.canli?Promise.resolve():new Promise(coz=>{ const son=()=>{ clearTimeout(t); if(atla===son) atla=null; coz(); }, t=setTimeout(son,ms); atla=son; });
  const hizlan=()=>{ if(hizli||bitti) return; hizli=true; kok.classList.add("hizli"); if(atla) atla(); };
  const yil=o.yil==null?null:h("div",{class:"ar-snyil",role:"img","aria-label":`3 yıldızdan ${o.yil} tanesini aldın`},[0,1,2].map(i=>h("span",{class:"ar-sny y"+i},h("i",{class:"bos"},U.resim("yildiz",i===1?92:74,"yildizBos")),h("i",{class:"dolu"},U.resim("yildiz",i===1?92:74,"yildiz")))));
  const kap=h("div",{class:"ar-kap ar-snkap mk-kap","aria-hidden":"true"}), sahne=h("div",{class:"ar-snsah"}, yil);
  const cz=o.cuzdan?h("b",null,sayi(o.cuzdan[0])):null, czEl=cz?h("div",{class:"ar-puan ar-sncz",role:"img","aria-label":`Cüzdanında ${sayi(o.cuzdan[1])} jeton var`}, ikR("jeton",26), cz):null; if(cz) cz._deger=o.cuzdan[0];
  const S=(o.sayi||[]).map(x=>{ const b=h("b",null,"0"); b._deger=0; return Object.assign({el:h("div",{class:"ar-sns"+(x.vurgu?" vur":"")}, h("span",{class:"ar-snn"},b,x.ek?h("i",null,x.ek):null), h("small",null,x.alt), x.vurgu?h("em",null,x.vurgu):null),n:b},x); });
  /* deneyim çubuğu */
  let xp=null; if(o.xp){ const L=A.levelOf(o.xp[0]), rz=h("span",{class:"ar-snlv"},String(L.i+1)), ad=h("span",null,L.title), ar=h("b",null,"+"+sayi(0)+" XP"), cu=h("i"); ar._deger=0; const w=(x,l)=>l.to?100*kis((x-l.from)/(l.to-l.from),0,1):100; cu.style.width=w(o.xp[0],L)+"%"; xp={L,rz,ad,ar,cu,w,el:h("div",{class:"ar-snxp ar-sng"}, rz, h("div",{class:"ar-snxo"}, h("div",{class:"ar-snxu"},ad,ar), h("div",{class:"ar-sncub"},cu)))}; }
  /* ödül karoları */
  const T=(o.oduller||[]).map(r=>{ const b=h("b",null,r.say!=null?"+0":r.b); if(r.say!=null) b._deger=0; const ic=[h("span",{class:"ar-snim"},r.im,r.kilit?h("i",null,ik("kilit",13)):null), b, h("small",null,r.alt)]; const el=r.tikla?h("button",{type:"button",class:"ar-snk "+r.tur,"aria-label":r.ad,onclick:()=>{ if(!bitti) return; U.titres("sec"); r.tikla(); }},ic):h("div",{class:"ar-snk "+r.tur,role:"img","aria-label":r.ad},ic); return Object.assign({el,n:b},r); });
  const karolar=T.length?h("div",{class:"ar-snkar n"+Math.min(5,T.length)},T.map(t=>t.el)):null;
  const H_=o.hedef, hed=H_?h("div",{class:"ar-snhed ar-sng"}, U.halka({boy:46,kalin:6,oran:0,renk:"var(--ar-r)",zemin:"#DFEAE9",ic:H_.im}), h("p",null,h("small",null,H_.ust||"Sıradaki hedef"),h("b",null,H_.m))):null;
  const ana=U.tb({t:o.ana.t,renk:"sari",boy:"b",gen:true,tikla:()=>{ if(o.ana.once){ const f=o.ana.once; o.ana.once=null; f(K,ana); ana.querySelector("span").textContent="Devam"; return; } git(o.ana.tikla); }});
  const ek=(o.dugmeler||[]).filter(Boolean), dug=h("div",{class:"ar-sndg ar-sng",inert:""}, ana, ek.length?h("div",{class:"ar-sniki"+(ek.length===1?" tek":"")},ek.map(d=>U.tb({t:d.t,ik:d.ik,ib:20,renk:"beyaz",gen:true,tikla:()=>{ if(d.kal) d.tikla(); else git(d.tikla); }}))):null);
  const panel=h("div",{class:"ar-snp"}, h("div",{class:"ar-snser"},h("span",null,o.unvan)), h("div",{class:"ar-snic"}, S.length?h("div",{class:"ar-snsay"},S.map(s=>s.el)):null, o.metin?h("p",{class:"ar-snmet"},o.metin):null, xp&&xp.el, karolar, hed));
  const kok=K.el=h("div",{class:"oy-kok ar ar-sonuc bitti"+(o.sinif?" "+o.sinif:""),"data-yil":o.yil==null?"":String(o.yil),onclick:e=>{ if(!e.target.closest("button")) hizlan(); }}, h("div",{class:"ar-gok on","aria-hidden":"true",style:{background:gokBoya(o.gok)}}), isinlar(), kabarciklar(), kap,
    h("div",{class:"ar-snust"}, h("h1",null,o.baslik), czEl), sahne, panel, dug, h("p",{class:"ar-gizli","aria-live":"polite"},o.duyur||""), o.sakla?h("div",{hidden:true},o.sakla):null);
  kok.style.setProperty("--ar-r",o.gok[0]); kok.style.setProperty("--ar-k",o.gok[3]); Object.assign(K,{kap,sahne,levha(){},czEl,metin(t){ const m=panel.querySelector(".ar-snmet"); if(m) m.textContent=t; },cuzdan(n){ if(cz){ setTimeout(()=>{ sayac(cz,n,700); zipla(czEl,1.14); },az()?0:560); czEl.setAttribute("aria-label",`Cüzdanında ${sayi(n)} jeton var`); } }});
  let gidildi=false; const git=f=>{ if(gidildi) return; gidildi=true; hizlan(); f(); };
  K.kapat=()=>{ if(!K.canli) return; K.canli=false; if(AKTIF===K) AKTIF=null; if(atla) atla(); removeEventListener("resize",boyDegis); U.siraTut("sonuc",false); if(geriSil){ geriSil(); geriSil=null; } if(K.H){ const H=K.H; K.H=null; dene(()=>H.birak()); } };

  A.sekme=null; U.siraTut("sonuc",true); A.screen(kok); AKTIF=K; A.temizle(()=>K.kapat()); /* iki perde: önce yıldızlar ve kocaman Dişçik, sonra panel alttan gelir ve kamera uzaklaşır */
  const olc=()=>{ const R=kok.getBoundingClientRect(); return {uza:(yil?yil.getBoundingClientRect().bottom-R.top-8:sahne.offsetTop+10),alt:yatay()?16:R.height-panel.offsetTop+12}; };
  const S3=o.sahne||{}, k0=olc(); vitrinKur(K,Object.assign({},S3,{kam:Object.assign({boy:2.04,taban:-.19,egim:.42,en:yatay()?3.5:2.5,enAz:88},S3.kam||{},{uza:k0.uza,alt:hizli?k0.alt:yatay()?16:yil?34:Math.round(kok.clientHeight*.2)})}));
  if(!hizli){ kok.classList.add("bir"); panel.style.transform=dug.style.transform=`translateY(${Math.round(kok.clientHeight-panel.offsetTop+40)}px)`; }
  const panelAc=()=>{ kok.classList.remove("bir"); panel.style.transform=dug.style.transform=""; const a=K.kam.alt, b=olc().alt; if(hizli) K.kam.alt=b; else K.oynat(.52,k=>{ K.kam.alt=a+(b-a)*(1-Math.pow(1-k,3)); }); if(K.yedekYer) K.yedekYer(); };
  const boyDegis=()=>setTimeout(()=>{ if(K.canli&&!kok.classList.contains("bir")){ Object.assign(K.kam,olc()); if(K.yedekYer) K.yedekYer(); } },140); addEventListener("resize",boyDegis);
  geriSil=U.geri(()=>{ geriSil=null; if(o.ana.once){ const f=o.ana.once; o.ana.once=null; f(K,ana); } git(o.ana.tikla); });
  A.onKey(e=>{ if(document.querySelector(".modal")) return; const du=document.activeElement&&document.activeElement.tagName==="BUTTON"; if((e.key==="Enter"||e.key===" ")&&!du){ e.preventDefault(); if(bitti) ana.click(); else hizlan(); } });

  async function xpDoldur(){
    let L=xp.L; sayac(xp.ar,o.xp[1]-o.xp[0],hizli?0:900,n=>"+"+sayi(n)+" XP");
    for(let k=0;k<14&&K.canli;k++){ const atlar=L.to&&o.xp[1]>=L.to; xp.cu.style.width=(atlar?100:xp.w(o.xp[1],L))+"%"; if(!atlar) break; await ara(560);
      L=A.levelOf(L.to); xp.rz.textContent=L.i+1; xp.ad.textContent=L.title; xp.el.classList.add("atladi"); zipla(xp.rz,1.7); if(!hizli){ U.ses("up"); U.titres("odul"); kivilcim(merkez(xp.rz),14,["#7A5CFF","#BCABFF","#FFC531"]); } await ara(240);
      xp.cu.style.transition="none"; xp.cu.style.width="0%"; void xp.cu.offsetWidth; xp.cu.style.transition=""; }
  }
  async function akis(){
    await ara(320);
    if(yil){ const Y=yil.children; for(let i=0;i<o.yil;i++){ Y[i].classList.add("on"); if(!hizli){ SES.yildiz(i); U.titres("orta"); const m=merkez(Y[i]); setTimeout(()=>{ if(K.canli) kivilcim(m,i===1?14:10); },150); } await ara(340); } }
    dene(()=>o.tepki&&o.tepki(K)); await ara(1050); panelAc(); await ara(300); panel.classList.add("on"); await ara(160);
    S.forEach(s=>sayac(s.n,s.b,hizli?0:700)); if(!hizli) for(let i=0;i<5;i++) ton(700+i*70,.05,{guc:.03,bas:i*.12}); await ara(S.length?620:0); S.forEach(s=>{ if(s.vurgu) s.el.classList.add("vurdu"); });
    if(xp){ xp.el.classList.add("on"); await ara(140); await xpDoldur(); await ara(520); }
    for(const t of T){ if(!K.canli) return; t.el.classList.add("on"); if(!hizli){ U.titres("sec"); ton(520,.09,{guc:.05,tip:"triangle"}); }
      if(t.tur==="jeton"){ sayac(t.n,t.say,hizli?0:520,n=>"+"+sayi(n)); if(czEl){ const y=()=>{ sayac(cz,o.cuzdan[1],hizli?0:520); zipla(czEl,1.12); }; if(hizli) y(); else { await ara(180); jetonUcur(merkez(t.el),merkez(czEl.firstChild),7,null); U.ses("coin"); setTimeout(y,560); } } await ara(420); }
      else { if(t.gel&&!hizli) dene(()=>t.gel(K)); await ara(t.gel?460:280); } }
    if(hed){ hed.classList.add("on"); hed.firstChild.oran(H_.oran); await ara(220); }
    bitti=true; dug.removeAttribute("inert"); dug.classList.add("on"); U.siraTut("sonuc",false); if(!document.querySelector(".modal")) dene(()=>ana.focus({preventScroll:true}));
  }
  akis().catch(e=>{ console.warn("arena sonuç",e); bitti=true; hizli=true; kok.classList.add("hizli"); dene(panelAc); kok.querySelectorAll(".ar-sng,.ar-snk").forEach(x=>x.classList.add("on")); dug.removeAttribute("inert"); U.siraTut("sonuc",false); });
  return K;
}

/* sahneye yukarıdan düşen sandık */
function sandikDusur(K,t,x,z){ if(!K.H||!K.H.canli) return; const s=dene(()=>M.sandikYap(t,M.kademe()===0),null); if(!s) return; const T=window.THREE, G=new T.Group(), b=.74; if(x==null) x=yatay()?1.14:1.28; G.add(s.kok); G.position.set(x,2.8,z==null?-.12:z); G.rotation.y=-.42; G.scale.setScalar(b); K.H.ekle({kok:G,tik:dt=>s.tik(dt),birak:()=>s.birak()});
  K.oynat(.62,k=>{ const d=(k-.55)/.45, y=k<.55?1-Math.pow(k/.55,2):0, e=k>=.55?Math.sin(Math.min(1,d*2)*Math.PI)*.16:0; G.position.y=2.8*y+(k>=.55?.16*Math.sin(Math.PI*d):0); G.scale.set(b*(1+e),b*(1-e),b*(1+e)); }); setTimeout(()=>{ if(K.canli){ SES.dus(); U.titres("orta"); K.sars(.05); K.patlat("toz",{x,y:.05,z:(z||0)+.45,n:12,boy:.1,omur:.6,guc:1.5,yay:.7}); K.patlat("yildiz",{x,y:.6,z:.2,n:10}); } },350); }

/* en yakın tek hedef: tamamlanmaya en çok yaklaşmış olan */
function yakinHedef(g){
  const L=[], n=g.log.length, dg=g.log.filter(x=>x.ok).length, ek=(oran,m,im,ust)=>{ if(oran>0&&oran<1) L.push({oran,m,im,ust}); };
  if(g.chest&&g.chest.full) return {oran:1,ust:"Sandık yerlerin dolu",m:"Ana ekranda birini aç, yenisi sığsın",im:U.resim("sandik:"+g.chest.tier,30,"sandik")};
  if(!g.chest&&A.ID_CH_MODES.has(g.mode)&&n>=5&&U.acik("sandik")){ const gr=Math.ceil(.7*n)-dg; if(gr>0&&gr<=2) return {oran:dg/Math.ceil(.7*n),ust:"Az kaldı",m:`${gr} doğru daha yapsaydın sandık kazanırdın`,im:U.resim("sandik:0",30,"sandik")}; }
  dene(()=>{ const s=A.studyToday(), D=[[5,"Günün hediyesi","hediye"],[10,"Şans çarkı","cark"],[20,"Tam verimli klinik","bina"],[40,"Günün büyük ödülü","kupa"]].find(d=>s<d[0]); if(D&&!(D[0]===20&&!U.acik("klinik"))) ek(s/D[0],`${D[1]} için ${D[0]-s} soru daha`,ikR(D[2],24)); });
  dene(()=>{ const x=A.S.xp||0, l=A.levelOf(x); if(l.to) ek((x-l.from)/(l.to-l.from),`${l.i+2}. seviyeye ${sayi(l.to-x)} XP kaldı`,ikR("xp",24)); });
  dene(()=>{ if(!U.acik("boss")) return; const b=A.idBossInfo(); if(!b.dead) ek(b.total/b.hp,`Zorlu hastanın ${sayi(b.left)} canı kaldı`,U.resim("boss:"+Math.max(0,A.ID_BOSSES.indexOf(b.D)),30,"canavar")); });
  dene(()=>{ const m=new Set(g.log.map(x=>x.m)); A.SECTIONS.filter(sc=>sc.mods.some(k=>m.has(k))).forEach(sc=>{ const t=A.idMtOf(sc); if(!t.next) return; const p0=t.tier?A.ID_MT[t.tier-1].p:0; ek((t.pct-p0)/(t.next.p-p0),`${t.next.t} yıldıza ${t.need} doğru kaldı`,ikR("yildiz",24),sc.name); }); });
  L.sort((a,b)=>b.oran-a.oran); return L[0]||null;
}

/* yanlışlar: alttan sayfa, her soru bir kart */
function yanlislar(L){
  const dizi=x=>{ const a=/ → /.test(x)&&!/ · /.test(x)?x.split(" → "):null, b=/ → /.test(x)&&/ · /.test(x)?x.split(" · "):null; return a?h("ol",null,a.map(t=>h("li",null,t))):b?h("ul",null,b.map(t=>h("li",null,t))):h("span",null,x); };
  const ids=[]; L.forEach(x=>{ const q=A.BYID[x.id||x.kim]; if(q) A.cozulur(q).slice(0,2).forEach(id=>{ if(ids.indexOf(id)<0) ids.push(id); }); });   // Doğru/yanlış, Sırala ve Eşleştir yanlışları çoktan seçmeli eşleriyle
  const s=U.sayfa({baslik:L.length===1?"Yanlışım":"Yanlışlarım",im:"kitap",renk:"mercan",sinif:"ar-ysay",ic:()=>L.map(x=>h("article",{class:"kart ar-yk",style:{"--ar-r":gokRenk(x.m)[0],"--ar-k":gokRenk(x.m)[3]}}, h("span",{class:"ar-konu"},h("span",{class:"ar-nokta"}),h("b",null,konuAd(x.m))), x.img?h("img",{src:x.img,alt:"Sorunun fotoğrafı",loading:"lazy"}):null, soruMetni(x.q),
    h("div",{class:"ar-yc no"},ik("kapat",20),h("div",null,h("small",null,"Senin cevabın"),h("span",null,x.your))), h("div",{class:"ar-yc ok"},ik("tik",20),h("div",null,h("small",null,"Doğrusu"),dizi(x.right))), x.e?h("div",{class:"ar-yac"},aciklama(x.e)):null))});
  if(ids.length) s.son(U.tb({t:ids.length===1?"Yalnız bunu tekrar çöz":"Yalnız bunları tekrar çöz",ik:"yeniden",renk:"sari",gen:true,tikla:()=>{ s.kapat(); A.start("quiz",{weak:true,mods:null,ids}); }}));
}

/* finish(g): eski hesapların hepsi yapıldıktan sonra sonucu gösterir */
function sonucGoster(g){
  const r=g.res; if(!r) return; const S=A.S, tam=g.yarim&&g.qs?g.qs.length:r.total, oran=g.basari!=null?g.basari:g.mode==="dy"?r.okN/Math.max(10,r.total):tam?r.okN/tam:0, yil=oran>=.9?3:oran>=.7?2:oran>=.5?1:0;
  const kart=document.querySelector(".qcard.res"); if(kart) kart.querySelectorAll(".id-chbox svg").forEach(s=>s.remove());                                     // gizli kutudan kıvılcım çıkmasın
  const jt=r.coins+r.levelBonus+r.contestBonus, yn=g.log.filter(x=>!x.ok), kartlar=g.newCards||[], T=[], bi=dene(()=>A.idBossInfo(),null);
  if(jt) T.push({tur:"jeton",im:U.resim("jeton",46,"jeton"),say:jt,alt:r.doubled?"çift jeton":"jeton",ad:`${jt} jeton kazandın`,tikla:()=>jetonDokum(r)});
  if(g.chest){ const c=A.ID_CH[g.chest.tier], full=g.chest.full; T.push({tur:"sandik t"+g.chest.tier,im:U.resim("sandik:"+g.chest.tier,46,"sandik"),kilit:full,b:c.t.split(" ")[0],alt:full?"yer yok":"sandık",ad:`${c.t} kazandın`+(full?", ama yerlerin dolu":""),gel:full?null:K=>sandikDusur(K,g.chest.tier),tikla:()=>U.kutu({im:U.resim("sandik:"+g.chest.tier,120,"sandik"),kapanir:true,baslik:full?"Sandık yerlerin dolu":c.t,metin:full?"Bu sandığı koyacak yer kalmadı. Ana ekranda bir sandık aç; sonraki oyunda yenisini kazanırsın.":`Ana ekrandaki yerine kondu. Açılması ${A.idDur(c.min)} sürer, soru çözerek kısaltabilirsin.`,dugmeler:[{t:"Tamam",renk:"sari"}]})}); }
  if(kartlar.length) T.push({tur:"kart",im:h("span",{class:"ar-snky"},kartlar.slice(0,3).map(x=>h("img",{src:x.src,alt:""}))),b:"+"+kartlar.length,alt:"kart",ad:`${kartlar.length} yeni alet kartı`,tikla:()=>A.idShowCards(kartlar,"Yeni kartların")});
  if(g.bossDmg>0&&bi) T.push({tur:"hasar",im:U.resim("boss:"+Math.max(0,A.ID_BOSSES.indexOf(bi.D)),46,"canavar"),b:sayi(g.bossDmg),alt:"katkı",ad:`Zorlu hastanın tedavisine ${g.bossDmg} katkı`,tikla:()=>U.kutu({im:U.resim("boss:"+Math.max(0,A.ID_BOSSES.indexOf(bi.D)),120,"canavar"),kapanir:true,baslik:bi.D.n,ic:h("div",{class:"ar-snbc"},U.cubuk(bi.left/bi.hp,"mercan")),metin:bi.dead?"Zorlu hasta iyileşti! Ödülün ana ekranda seni bekliyor.":`Doğru cevapların tedaviye ${sayi(g.bossDmg)} katkı sağladı. Kalan can: ${sayi(bi.left)}.`,dugmeler:[{t:"Tamam",renk:"sari"}]})});
  if(r.badges.length) T.push({tur:"rozet",im:ikR("madalya",44),b:r.badges.length>1?String(r.badges.length):"Yeni",alt:"rozet",ad:"Yeni rozet: "+r.badges.map(b=>b.t).join(", "),tikla:()=>U.kutu({im:"madalya",kapanir:true,baslik:r.badges.length>1?"Yeni rozetlerin":r.badges[0].t,ic:r.badges.length>1?h("div",{class:"ar-snrz"},r.badges.map(b=>h("p",null,h("b",null,b.t),b.d))):null,metin:r.badges.length>1?null:r.badges[0].d,dugmeler:[{t:"Harika",renk:"sari"}]})});
  const ad=g.opt&&g.opt.ids?"Yanlışlarım":g.weak?"Zayıf noktalarım":A.MODES[g.mode]?A.MODES[g.mode].t:"Sonuç", sayE=g.mode==="sira"?"ilk denemede":g.mode==="esle"?"hatasız":"doğru";
  const unvan=secRast(UNVAN[yil]);
  sonucEkrani({g,baslik:ad,yil,unvan,gok:GOK_SONUC[yil],sakla:kart,cuzdan:[S.coins-jt,S.coins],xp:r.score?[S.xp-r.score,S.xp]:null,
    sayi:[{b:r.okN,ek:"/"+tam,alt:sayE},{b:r.score,alt:r.isBest?"puan":r.best?`en iyi ${sayi(r.best)}`:"puan",vurgu:r.isBest?"Yeni rekor":null}],
    oduller:T,hedef:dene(()=>yakinHedef(g),null),duyur:`${unvan} ${tam} sorudan ${r.okN} doğru, ${r.score} puan, ${jt} jeton.`,
    ana:{t:"Devam",tikla:()=>A.home()},
    dugmeler:[{t:"Tekrar oyna",ik:"yeniden",tikla:()=>A.start(g.mode,g.weak?{weak:true,ids:g.opt&&g.opt.ids}:undefined)}, yn.length?{t:`Yanlışlarım · ${yn.length}`,ik:"kitap",kal:true,tikla:()=>yanlislar(yn)}:null],
    sahne:{n3:{ruh:yil?"iyi":"dusunen"}},
    tepki:K=>{ if(yil===3){ K.ruh("coskulu"); K.yap("dans"); K.konfeti(80); K.patlat("yildiz",{y:1.3,n:24}); } else if(yil===2){ K.ruh("mutlu"); K.yap("kutla"); K.konfeti(34); } else if(yil===1){ K.ruh("mutlu"); K.yap("zipla"); } else { K.ruh("uzgun"); K.yap("yanlis"); setTimeout(()=>{ if(K.canli){ K.ruh("iyi"); if(yn.length) K.yap("isaretAsagi"); } },2600); } }});
}
function jetonDokum(r){ const L=[["Oyundan",r.coins,"oyun"],["Seviye ödülü",r.levelBonus,"xp"],["Günlük yarışma",r.contestBonus,"kupa"]].filter(x=>x[1]); U.kutu({im:U.resim("jeton",96,"jeton"),kapanir:true,baslik:`+${sayi(r.coins+r.levelBonus+r.contestBonus)} jeton`,metin:r.doubled?"Çift jeton hakkın bu oyunda kullanıldı.":null,ic:h("div",{class:"ar-sndok"},L.map(x=>h("p",null,h("span",null,x[0]),h("b",null,"+"+sayi(x[1]))))),dugmeler:[{t:"Tamam",renk:"sari"}]}); }

/* ------------------------------------------------------------------ */
/* 8) ZORLU HASTA: solda Dişçik, sağda hasta; doğru cevap tedavi eder   */
/* ------------------------------------------------------------------ */
const sade_=t=>String(t||"").replace(/\p{Extended_Pictographic}\uFE0F?/gu,"").trim();
/* iki kişilik geniş tepsi ve altlarındaki gölgeler */
function ikiliZemin(H){ const p=tepsiYap({r:2.06}); p.kok.scale.set(1,1,.6); p.leke.visible=false; [-1.12,1.12].forEach(x=>{ const l=lekeYap(1.5,1.7); l.position.set(x,-.026,0); p.kok.add(l); }); H.ekle(p); }
/* Dişçik'in attıkları: diş fırçası ve macun damlası */
function mermiler(H){
  const T=window.THREE, L=[P=>P.kutu("#2F9BFF",.86,.10,.13,-.14,0,0,{r:.045,pur:.28,cila:1}).kutu("#FFFFFF",.30,.07,.15,.42,0,0,{r:.03,pur:.3}).kutu("#EAF6FF",.27,.15,.12,.42,.10,0,{r:.03,pur:.6}).kutu("#12B5A0",.09,.155,.125,.42,.102,0,{r:.02,pur:.6}),
    P=>P.ekle(new T.SphereGeometry(.18,22,16),"#FFFFFF",[0,0,0],[1.2,.92,.92],null,{pur:.16,cila:1}).ekle(new T.ConeGeometry(.115,.30,20),"#FFFFFF",[-.27,.015,0],1,[0,0,Math.PI/2],{pur:.16,cila:1}).ekle(new T.TorusGeometry(.168,.035,10,28),"#12B5A0",[.03,0,0],[1,.92,.92],[0,Math.PI/2,0],{pur:.2,cila:1}).ekle(new T.TorusGeometry(.128,.032,10,26),"#FF6B57",[.135,0,0],[1,.92,.92],[0,Math.PI/2,0],{pur:.2,cila:1})];
  return L.map((kur,i)=>{ const G=new T.Group(); G.add(new T.Mesh(agKur("mermi"+i,kur),kilMal())); G.visible=false; H.ekle({kok:G,tik(){},birak(){}}); return G; });
}

function bossSavasi(){
  const D=A.idBossDef(), no=Math.max(0,A.ID_BOSSES.indexOf(D)), ilkHasar=A.idBoss().dmg; if(A.idBossInfo().dead){ U.bildir("Bu haftanın zorlu hastası zaten iyileşti",{im:"madalya"}); return; }
  let havuz=A.P.mcq.filter(q=>D.mods.includes(q.m)); if(havuz.length<8) havuz=A.selected(A.P.mcq); const qs=A.shuffle(havuz).slice(0,8); if(!qs.length){ bosHavuz("quiz"); return; }
  const g={mode:"boss",qs,i:0,score:0,streak:0,correct:0,results:[],log:[]}, katki=()=>A.idBoss().dmg-ilkHasar, SOZ=D.taunt.map(sade_);
  let boss=null, atis=null, tusla=null, kapandi=false;
  const bitir=()=>{ if(!K.canli||kapandi) return; kapandi=true; A.save(); dene(()=>A.pushBoard()); bossSonuc(D,no,g,katki()); };
  const K=kabuk({g,baslik:"Zorlu hasta",n:()=>qs.length,sinif:"savas",seri:false,puanYok:true,
    sahne:{n3:{ruh:"iyi",boy:2.2},tepsi:false,kam:{boy:2.16,taban:-.2,egim:.5,en:4.5,uza:UZA+50},kur(H,K){ ikiliZemin(H); const n=H.nesne; n.kok.position.x=-1.12; n.aci=.5; boss=new M.Boss(no,{sade:M.kademe()===0}); boss.kok.position.x=1.12; boss.aci=-.5; H.ekle(boss); boss.yap("gel"); setTimeout(()=>{ if(K.canli){ K.sars(.09); K.patlat("toz",{x:1.12,y:.05,z:.6,n:16,boy:.11,omur:.6,guc:1.6,yay:1}); SES.dus(); } },430); atis=mermiler(H); K.boss=boss; }},
    cik:()=>{ const n=g.results.length; return n?{metin:`${n} soru çözdün, tedaviye ${sayi(katki())} katkı verdin. Katkın kalır.`,ad:"Bitir ve sonucu gör",bitir}:{metin:"Henüz soru çözmedin.",ad:"Oyundan çık",bitir:()=>A.home()}; }});
  const kok=K.el; K.gok(["#8B5CE0","#C9AEF7","#F6F0FF","#5B2FA8"]);
  /* can çubuğu: vuruşta önce dolu kısım iner, arkasındaki iz sonra gelir */
  const canB=h("b",null,""), dolu=h("i"), iz=h("i",{class:"iz"}), can=h("div",{class:"ar-can",role:"img"}, h("div",{class:"ar-canu"},h("span",null,D.n),canB), h("div",{class:"ar-canc"},iz,dolu)), soz=h("div",{class:"ar-soz",role:"status"}); let sozT=0;
  K.sahne.append(can,soz); const canCiz=ms=>{ const i=A.idBossInfo(), w=100*kis(i.left/i.hp,0,1); dolu.style.width=iz.style.width=w+"%"; can.setAttribute("aria-label",`${D.n}: ${i.left} can kaldı, toplam ${i.hp}`); sayac(canB,i.left,ms||0,n=>sayi(n)+" can"); };
  const soyle=t=>{ clearTimeout(sozT); soz.textContent=t; soz.classList.remove("on"); void soz.offsetWidth; soz.classList.add("on"); sozT=setTimeout(()=>soz.classList.remove("on"),2300); };

  /* atış: fırça ya da macun yay çizerek uçar, varınca hasta sarsılır */
  function vur(hasar,kritik){
    const G=atis&&atis[g.i%2], bx=boss?boss.kok.position.x:1.12; K.yap("dogru"); SES.savur();
    const varinca=()=>{ if(G) G.visible=false; if(!K.canli) return; if(boss) dene(()=>boss.yap("vuruldu")); SES.vurus(); U.titres(kritik?"buyuk":"orta"); K.sars(kritik?.13:.07); K.patlat("yildiz",{x:bx-.25,y:.95,z:.5,n:kritik?26:14}); canCiz(500); can.classList.remove("sars"); void can.offsetWidth; can.classList.add("sars");
      const r=K.kap.getBoundingClientRect(), v=K.H&&dene(()=>new window.THREE.Vector3(bx,1.55,0).project(K.H.kamera),null), p=v?{x:r.left+(v.x+1)/2*r.width,y:r.top+(1-v.y)/2*r.height}:merkez(can); ucur([h("span",null,"−"+hasar),kritik?h("small",null,"zayıf nokta!"):null],p,null,"kotu can"+(kritik?" kritik":""),{sure:1000}); soyle(kritik?"Ahh! Zayıf noktam!":"Ay! Bu acıttı!"); };
    setTimeout(()=>{ if(!K.canli) return; if(!G||!K.H||az()){ varinca(); return; } G.visible=true; K.oynat(.34,k=>{ G.position.set(-.85+(bx+.6)*k,.95+Math.sin(k*Math.PI)*.62,.42); G.rotation.set(0,0,-k*TAU*1.5); },varinca); },180);
  }
  function saldir(){ soyle(SOZ[Math.floor(Math.random()*SOZ.length)]); K.yap("yanlis"); K.ruh("uzgun"); if(boss) dene(()=>boss.yap("saldir")); setTimeout(()=>{ if(!K.canli) return; K.sars(.09); SES.dus(); kok.classList.remove("darbe"); void kok.offsetWidth; kok.classList.add("darbe"); K.patlat("toz",{x:-.9,y:.4,z:.6,n:10,boy:.1,omur:.5,guc:1.5,yay:.7}); },420); }
  function yenildi(){ setTimeout(()=>{ if(!K.canli) return; if(boss) dene(()=>boss.yap("yenildi")); soyle("Oh, ağrım geçti!"); },900); setTimeout(()=>{ if(!K.canli) return; K.konfeti(80); K.patlat("yildiz",{x:1.1,y:.7,n:30}); K.ruh("coskulu"); K.yap("dans"); U.ses("up"); U.titres("buyuk"); },1900); }

  let ilk=true;
  /* kısa ekranda can çubuğu üst şeride çıkar, sahnenin tamamı karakterlere kalır (css: .savas[data-sik]) */
  const olcekle=kaydir=>{ K.sigdir(kaydir); K.kam.uza=UZA+(+kok.getAttribute("data-sik")>1?0:50); if(K.yedekYer) K.yedekYer(); }; K.diz=()=>olcekle(false);
  function soru(){
    const it=qs[g.i], no=g.i, q=soruYap(K,it,j=>cevapla(j)), {opts,C,govde}=q; let bitti=false, ok_=false, acilis=simdi(), gb=null;
    K.ilerle(); K.icerik(govde); olcekle(!ilk); if(!ilk) A.yay("soru",{g,sira:g.i,root:kok}); ilk=false; K.ruh("iyi"); K.bak(.7,0); dene(()=>q.soruEl.focus({preventScroll:true}));
    fotoBekle(q,()=>K.canli&&!bitti&&g.i===no,()=>{ acilis=Math.max(acilis,simdi()-150); },()=>{ bitti=true; if(qs.length-g.results.length<=1){ bitir(); return; } qs.splice(g.i,1); soru(); });
    function cevapla(j){
      if(bitti||!K.canli||simdi()-acilis<250) return; bitti=true; const ok=ok_=opts[j].ok, once=A.idBoss().dmg; C.goster(j);
      A.rec(A.BYID[it.id]||it,ok); const hasar=A.idBoss().dmg-once; A.bossOyun=Math.max(0,A.bossOyun-hasar);                       // hasar burada gösterildi; sonraki oyunun özetine yazılmaz
      g.results[g.i]=ok; if(ok) g.correct++; g.log.push({id:it.id,q:it.q,img:it.img,your:opts[j].t,right:it.o[0],ok,e:it.e,m:it.m}); K.ilerle(); const oldu=A.idBossInfo().dead, son=oldu||g.i+1>=qs.length;
      if(ok){ K.ruh("mutlu"); vur(hasar,hasar>=40); if(oldu) yenildi(); } else saldir();
      gb=U.geriBildirim({ok,sabit:true,baslik:oldu?"Hasta iyileşti!":ok?(hasar>=40?"Tam isabet!":"İsabet!"):OLMADI[g.i%OLMADI.length],puan:ok&&hasar?`+${hasar} katkı`:null,dogrusu:ok?null:it.o[0],metin:ok?null:aciklama(it.e),dugme:son?"Sonucu gör":"Devam",oto:ok?(oldu?4200:1750):0,tikla:sonraki,
        ek:ok&&it.e&&!oldu?h("button",{type:"button",class:"ar-neden",onclick:e=>{ gb.bekle(); e.currentTarget.replaceWith(h("p",null,aciklama(it.e))); ok_=false; gbKapla(K,q,gb,4); }},ik("bilgi",18),"Açıklamayı oku"):null});
      K.gb=gb; gb.el.classList.add("ar-gb"); kok.append(gb.el); gbKapla(K,q,gb,ok?26:4); tusla=()=>gb&&gb.dugme.click();
      function sonraki(){ if(!K.canli||!gb) return; const e=gb; gb=null; tusla=null; if(az()) e.kapat(); else { e.el.classList.add("git"); setTimeout(()=>e.kapat(),190); } if(son){ g.i++; bitir(); } else { g.i++; soru(); } }
    }
    K.tus=k=>{ if(K.fotoKapat) return false; if(!bitti&&/^[1-4]$/.test(k)){ if(C.dugmeler[+k-1]) cevapla(+k-1); return true; } if(bitti&&k==="Enter"&&tusla){ tusla(); return true; } return false; };
  }
  K.ac(); canCiz(0); if(!K.H) dene(()=>{ kok.classList.add("duzboss"); K.sag.append(h("div",{class:"ar-bossd"},A.idBossSvg(D,""))); });
  A.onKey(e=>{ const kn=e.key==="Enter"&&document.activeElement&&document.activeElement.tagName==="BUTTON"; if(!kn&&K.tus&&K.tus(e.key)) e.preventDefault(); });
  setTimeout(()=>{ if(K.canli&&!g.results.length) soyle(SOZ[0]); },1100); onYukle(qs,()=>K.canli); soru();
}

/* savaşın sonu: aynı ödül ekranı; hasta iyileştiyse yanında neşeyle durur */
function bossSonuc(D,no,g,katki){
  const i=A.idBossInfo(), S=A.S, dg=g.correct, n=g.results.length, yn=g.log.filter(x=>!x.ok), alinir=i.dead&&!i.B.claimed&&i.B.dmg>=A.ID_BOSS_MIN, c0=S.coins; let boss=null;
  const eksik=A.ID_BOSS_MIN-i.B.dmg;
  sonucEkrani({g,baslik:"Zorlu hasta",yil:null,sinif:"savasson",unvan:i.dead?`${D.n} iyileşti!`:katki?(dg===n&&n?"Kusursuz tedavi!":"İyi iş!"):"Bir daha deneyelim",gok:i.dead?GOK_SONUC[3]:katki?GOK_SONUC[2]:GOK_SONUC[0],cuzdan:alinir?[c0,c0]:null,
    sayi:[{b:dg,ek:"/"+n,alt:"doğru"},{b:katki,alt:"katkı"}],
    metin:i.dead?(alinir?"Tedavi tamam! Ödülün hazır.":i.B.claimed?"Tedavi tamam! Ödülünü almıştın.":`Ödül payı için bu hafta en az ${A.ID_BOSS_MIN} katkı gerekiyordu.`):eksik>0?`Ödül payın için ${sayi(eksik)} katkı daha gerekiyor.`:"Ödül payın garanti. Öbür oyunlardaki doğru cevapların da tedaviye katkı sağlar.",
    hedef:i.dead?null:{oran:i.total/i.hp,ust:D.n,m:`${sayi(i.left)} can kaldı`,im:U.resim("boss:"+no,32,"canavar")},duyur:`${n} sorudan ${dg} doğru, tedaviye ${katki} katkı.`,
    ana:alinir?{t:"Ödülünü al",tikla:()=>A.home(),once:(K,b)=>{ const p=merkez(b); A.idBossClaim(); const c1=A.S.coins; K.cuzdan(c1); jetonUcur(p,merkez(K.czEl.firstChild),10,null); const sandik=c1-c0<=300; if(sandik) sandikDusur(K,2,-.05,.62); K.metin(`Ödülün alındı: ${sayi(c1-c0)} jeton${sandik?" ve altın sandık. Sandığı ana ekranda açabilirsin.":"."}`); K.konfeti(90); if(boss) dene(()=>boss.yap("zipla")); K.yap("kutla"); }}:{t:"Devam",tikla:()=>A.home()},
    dugmeler:[i.dead?null:{t:"Tekrar tedavi et",ik:"yeniden",tikla:()=>A.idBossFight()}, yn.length?{t:`Yanlışlarım · ${yn.length}`,ik:"kitap",kal:true,tikla:()=>yanlislar(yn)}:null],
    sahne:{n3:{ruh:i.dead?"coskulu":"iyi"},tepsi:false,kam:{boy:2.16,taban:-.2,egim:.5,en:4.5},kur(H){ ikiliZemin(H); H.nesne.kok.position.x=-1.12; H.nesne.aci=.32; boss=new M.Boss(no,{sade:M.kademe()===0}); boss.kok.position.x=1.12; boss.aci=-.32; H.ekle(boss); if(i.dead) boss.ruh("coskulu"); }},
    tepki:K=>{ if(i.dead){ K.yap("dans"); if(boss) dene(()=>boss.yap("dans")); K.konfeti(90); K.patlat("yildiz",{y:1.4,n:30}); U.ses("up"); U.titres("odul"); } else { K.ruh(katki?"mutlu":"iyi"); K.yap(katki?"kutla":"dusun"); if(boss) dene(()=>boss.yap(dg>n/2?"vuruldu":"gul")); } }});
}

/* ------------------------------------------------------------------ */
/* 9) SIRALA: tek listede tut, sürükle, bırak                           */
/* ------------------------------------------------------------------ */
const SIRA_PUAN=[100,60,30];
/* sahnenin sağındaki küçük değer rozeti (kalan hak ya da hız bonusu) */
function degerRozeti(K,alt,nokta){ const b=h("b"), N=nokta?h("span",{class:"ar-dgn"},Array.from({length:nokta},()=>h("i"))):null, el=h("div",{class:"ar-dg",role:"img"},b,h("small",null,alt),N); K.sag.append(el);
  return {el,yaz(t,ad,giden){ t=String(t); if(b.textContent!==t) b.textContent=t; el.setAttribute("aria-label",ad); if(N) [...N.children].forEach((e,i)=>e.classList.toggle("git",i<giden)); }}; }
const kisaCik=(g,ne,bitir)=>()=>{ const n=g.results.length; return n?{metin:`${n} ${ne} bitirdin, ${sayi(Math.max(0,g.score))} puanın var.`,ad:"Bitir ve sonucu gör",bitir:()=>bitir(true)}:{metin:"Henüz puan toplamadın.",ad:"Oyundan çık",bitir:()=>A.home()}; };

function siraOyunu(){
  const sets=A.pickBalanced(A.selected(A.P.order),3); if(!sets.length){ bosHavuz("sira"); return; }
  const g={mode:"sira",sets,i:0,score:0,results:[],log:[],perfect:0,yari:[]};
  const bitir=yarim=>{ if(!K.canli) return; g.yarim=!!yarim&&g.results.length<sets.length; g.basari=g.score/(100*sets.length); A.finish(g); };
  const K=kabuk({g,baslik:"Sırala",n:()=>sets.length,seri:false,sinif:"sirala",sahne:{n3:{ruh:"dusunen"},esya:true},cik:kisaCik(g,"sıralama",bitir)}), hak=degerRozeti(K,"puan",3); let ilk=true, tusla=null;

  function set(){
    const it=sets[g.i], N=it.s.length; let BO=8, deneme=0, bitti=false, degisti=false, gb=null, sec=null, sur=null, HY=54, surSon=0, oto=0;
    let sira=A.shuffle(it.s.map((t,j)=>({t,j,kilit:false}))); if(sira.every((x,k)=>x.j===k)) sira.reverse();
    const liste=h("div",{class:"ar-liste",role:"group","aria-label":"Sıralanacak adımlar"}), kutuk=h("div",{class:"ar-kutuk"},liste), bilgi=h("p",{class:"ar-yon","aria-live":"polite"},"Tutup doğru yerine sürükle");
    const no=sira.map((_,k)=>h("i",{class:"ar-no","aria-hidden":"true"},String(k+1)));
    sira.forEach(x=>{ x.el=h("button",{type:"button",class:"ar-satir"},h("span",{class:"ar-st"},x.t),h("span",{class:"ar-tut","aria-hidden":"true"})); });
    liste.append(...no,...sira.map(x=>x.el));
    const govde=h("div",{class:"g-sira"},h("div",{class:"ar-kart"},h("div",{class:"ar-etiket"},h("span",{class:"ar-konu"},h("span",{class:"ar-nokta"}),h("b",null,konuAd(it.m)))),h("h2",{class:"ar-soru",tabindex:"-1",style:{"--b":it.t.length>52?"18px":"21px"}},it.t),bilgi),kutuk);
    const dugme=U.tb({t:"Kontrol et",ik:"tik",renk:"sari",boy:"b",gen:true,tikla:kontrol}); dugme.disabled=true;

    /* yerleşim: bütün satırlar aynı boyda; yuvaya oturmak yalnız bir kaydırma */
    const ust=k=>k*(HY+BO), yuva=x=>sira.indexOf(x);
    const konum=()=>sira.forEach((x,k)=>{ if(!sur||sur.x!==x) x.el.style.transform=`translateY(${ust(k)}px)`; x.el.setAttribute("aria-label",`${k+1}. sıra: ${x.t}`+(x.kilit?", yerinde":", taşımak için yukarı ya da aşağı ok")); }); let domT=0;
    const diz=()=>{ konum(); clearTimeout(domT); domT=setTimeout(()=>{ if(sur||!govde.isConnected||sira.every((x,k)=>liste.children[N+k]===x.el)) return; const f=document.activeElement; sira.forEach(x=>liste.append(x.el)); if(f&&f!==document.activeElement&&liste.contains(f)) f.focus({preventScroll:true}); },620); };
    const dogal=()=>{ liste.classList.add("olc"); const m=Math.max(48,...sira.map(x=>x.el.offsetHeight)); liste.classList.remove("olc"); return m; };
    const yerles=kaydir=>{ if(!K.canli||!govde.isConnected) return; let d=dogal(); kutuk.style.flex="none"; kutuk.style.height=N*d+(N-1)*BO+"px"; kutuk.classList.remove("tasan"); K.sigdir(kaydir); const sik=govde.classList.contains("tasan"); govde.classList.remove("tasan"); kutuk.style.flex=""; kutuk.style.height=""; BO=+K.el.getAttribute("data-sik")>2?6:8; d=dogal();
      const bekleyen=K.sahne.offsetHeight-parseFloat(K.sahne.style.height||K.sahne.offsetHeight), yer=kutuk.clientHeight+bekleyen; HY=Math.min(76,Math.max(d,Math.floor((yer-(N-1)*BO)/N))); const tas=sik||N*HY+(N-1)*BO>yer+1;
      if(tas) HY=Math.max(HY,Math.floor((yer-8)/Math.max(1.5,Math.floor((yer-8)/(HY+BO)-.5)+.5))-BO);      /* kayan listede son satır yarım görünür: devamı olduğu anlaşılsın */
      const top=N*HY+(N-1)*BO; kutuk.classList.toggle("tasan",tas); if(!deneme&&!bitti) bilgi.textContent=tas?"Basılı tutup doğru yerine sürükle":"Tutup doğru yerine sürükle"; liste.style.height=top+"px"; liste.style.setProperty("--hy",HY+"px"); no.forEach((e,k)=>{ e.style.transform=`translateY(${ust(k)+HY/2-17}px)`; }); diz(); };

    /* satırı hedef yuvaya götür: kilitli satırlar yerinden oynamaz */
    const tasi=(x,hedef)=>{ const Y=sira.map((_,k)=>k).filter(k=>!sira[k].kilit), F=Y.map(k=>sira[k]), a=F.indexOf(x), b=Y.indexOf(hedef); if(a<0||b<0||a===b) return false; F.splice(a,1); F.splice(b,0,x); Y.forEach((k,i)=>{ sira[k]=F[i]; }); degisti=true; dugme.disabled=false; return true; };
    const secili=x=>{ sec=x; sira.forEach(y=>{ y.el.classList.toggle("secili",y===x); if(x) y.el.setAttribute("aria-pressed",String(y===x)); else y.el.removeAttribute("aria-pressed"); }); liste.classList.toggle("bekler",!!x); };

    /* parmak */
    const kaydirici=()=>{ if(!sur||!sur.oynadi){ clearInterval(oto); oto=0; return; } const r=kutuk.getBoundingClientRect(), v=sur.py<r.top+46?-(r.top+46-sur.py):sur.py>r.bottom-46?sur.py-(r.bottom-46):0; if(v&&kutuk.classList.contains("tasan")){ const e=kutuk.scrollTop; kutuk.scrollTop+=kis(v*.22,-11,11); if(kutuk.scrollTop!==e) izle(); } };
    const izle=()=>{ const {x,el}=sur, enB=ust(N-1), y=kis(sur.t0+(sur.py-sur.y0)+(kutuk.scrollTop-sur.k0),-10,enB+10); el.style.transform=`translateY(${y}px) scale(1.035)`; let en=-1, f=1e9; sira.forEach((s,k)=>{ if(s.kilit) return; const m=Math.abs(ust(k)-y); if(m<f){ f=m; en=k; } }); if(en>=0&&sira[en]!==x&&tasi(x,en)){ diz(); U.titres("sec"); SES.tut(); } };
    const al=(x,el,id,y)=>{ sur={x,el,id,y0:y,py:y,t0:ust(yuva(x)),k0:kutuk.scrollTop,oynadi:false}; dene(()=>el.setPointerCapture(id)); };
    const kalk=()=>{ sur.oynadi=true; secili(null); sur.el.classList.add("tutulan"); SES.tut(); U.titres("sec"); K.bak(0,-.6); oto=setInterval(kaydirici,16); };
    /* kayan listede yazıdan tutunca: çekmek listeyi kaydırır, dokunmak seçer, basılı tutmak satırı kaldırır (tutamak hemen kaldırır).
       Kaydırmayı tarayıcı değil bu kod yapar: tarayıcı parmağı bir kez kaptı mı satır kaldırılamıyor. */
    let bas=null, kay=null, kayR=0; const basSil=()=>{ if(bas){ clearTimeout(bas.t); bas=null; } };
    const kayGit=e=>{ kutuk.scrollTop=kay.k0-(e.clientY-kay.y); const dt=Math.max(1,e.timeStamp-kay.t); kay.v=.6*kay.v+.4*(kay.s-e.clientY)/dt; kay.s=e.clientY; kay.t=e.timeStamp; };
    const kayBirak=()=>{ let v=kay.v*16; kay=null; surSon=simdi(); const adim=()=>{ if(Math.abs(v)<.5||sur||!kutuk.isConnected) return; const k=kutuk.scrollTop; kutuk.scrollTop=k+v; v*=.93; if(kutuk.scrollTop!==k) kayR=requestAnimationFrame(adim); }; if(!az()) adim(); };
    liste.addEventListener("pointerdown",e=>{ if(sur||e.button>0) return; const tas=kutuk.classList.contains("tasan"), el=e.target.closest(".ar-satir"), x=el&&sira.find(s=>s.el===el); basSil(); cancelAnimationFrame(kayR); if(!x) return;
      const oynar=!bitti&&!x.kilit; if(oynar&&(!tas||e.target.closest(".ar-tut"))){ al(x,el,e.pointerId,e.clientY); return; } if(!tas) return;
      bas={id:e.pointerId,x0:e.clientX,y:e.clientY,t:oynar?setTimeout(()=>{ const b=bas; bas=null; if(!b||bitti||sur||x.kilit||!K.canli||!el.isConnected) return; al(x,el,b.id,b.y); kalk(); izle(); },260):0}; });
    liste.addEventListener("pointermove",e=>{ if(bas&&e.pointerId===bas.id&&Math.hypot(e.clientX-bas.x0,e.clientY-bas.y)>8){ kay={id:bas.id,y:e.clientY,s:e.clientY,t:e.timeStamp,k0:kutuk.scrollTop,v:0}; basSil(); dene(()=>liste.setPointerCapture(e.pointerId)); } if(kay&&e.pointerId===kay.id){ kayGit(e); return; } if(!sur||e.pointerId!==sur.id) return; sur.py=e.clientY; if(!sur.oynadi){ if(Math.abs(e.clientY-sur.y0)<7) return; kalk(); } izle(); });
    const birak=e=>{ basSil(); if(kay&&e.pointerId===kay.id){ kayBirak(); return; } if(!sur||e.pointerId!==sur.id) return; const {el,oynadi}=sur; clearInterval(oto); oto=0; sur=null; if(!oynadi) return; surSon=simdi(); el.classList.remove("tutulan"); el.classList.add("oturdu"); setTimeout(()=>el.classList.remove("oturdu"),260); diz(); SES.birak(); U.titres("hafif"); K.bak(0,0); };
    liste.addEventListener("pointerup",birak); liste.addEventListener("pointercancel",birak);
    /* dokun, sonra yerine dokun (sürüklemek istemeyen için) ve klavye */
    liste.addEventListener("click",e=>{ const el=e.target.closest(".ar-satir"), x=el&&sira.find(s=>s.el===el); if(!x||bitti||x.kilit||simdi()-surSon<260) return; if(sec===x){ secili(null); return; } if(sec){ const s=sec; secili(null); if(tasi(s,yuva(x))){ diz(); SES.birak(); K.duyur(`${yuva(s)+1}. sıraya taşındı`); } return; } secili(x); SES.tut(); U.titres("sec"); K.duyur("Seçildi. Götüreceğin satıra dokun."); });
    liste.addEventListener("keydown",e=>{ if(e.key!=="ArrowUp"&&e.key!=="ArrowDown") return; const x=sira.find(s=>s.el===document.activeElement); if(!x) return; e.preventDefault(); e.stopPropagation(); if(bitti||x.kilit) return; const y=e.key==="ArrowUp"?-1:1; let k=yuva(x)+y; while(k>=0&&k<N&&sira[k].kilit) k+=y; if(k<0||k>=N) return; secili(null); if(tasi(x,k)){ diz(); SES.birak(); if(kutuk.classList.contains("tasan")) kutuk.scrollTop=ust(k)-kutuk.clientHeight/2+HY/2; K.duyur(`${k+1}. sıra`); } });

    function kontrol(){
      if(bitti||!degisti||sur) return; deneme++; secili(null); degisti=false; dugme.disabled=true; const yeni=sira.filter((x,k)=>x.j===k&&!x.kilit); yeni.forEach(x=>{ x.kilit=true; }); const kn=sira.filter(x=>x.kilit).length, hepsi=kn===N;
      sira.forEach((x,k)=>{ const e=x.el; if(x.kilit) setTimeout(()=>{ if(e.classList.contains("dogru")) return; e.classList.add("dogru"); no[k].classList.add("dogru"); if(!hepsi) ton(600+k*60,.09,{guc:.045}); },az()?0:55*k); else { e.classList.remove("hata"); void e.offsetWidth; e.classList.add("hata"); setTimeout(()=>e.classList.remove("hata"),560); } });
      if(hepsi){ const pts=SIRA_PUAN[deneme-1]||0; bitti=true; g.score+=pts; g.bump(pts); K.puanUc(pts,dugme); if(deneme===1) g.perfect++; g.results[g.i]=deneme===1; g.yari[g.i]=deneme>1; A.rec(it,deneme<=2); g.log.push({kim:it.id,q:it.t,your:`${deneme}. denemede`,right:it.s.join(" → "),ok:deneme===1,e:"",m:it.m}); bilgi.textContent="Hepsi yerinde"; K.ilerle(); setTimeout(()=>{ if(K.canli) son(true,pts); },az()?0:80*N+160); return; }
      hak.yaz(SIRA_PUAN[deneme]||0,`${3-deneme} hakkın kaldı`,deneme); zipla(hak.el,1.22); U.titres("yanlis"); K.el.classList.remove("sonuk"); void K.el.offsetWidth; K.el.classList.add("sonuk");
      if(deneme>=3){ bitti=true; g.results[g.i]=false; A.rec(it,false); g.log.push({kim:it.id,q:it.t,your:"3 denemede bulunamadı",right:it.s.join(" → "),ok:false,e:"",m:it.m}); bilgi.textContent="Üç hakkın da bitti"; K.ilerle(); setTimeout(()=>{ if(!K.canli) return; sira.sort((a,b)=>a.j-b.j); sira.forEach((x,k)=>{ if(!x.kilit){ x.el.classList.add("cozum"); no[k].classList.add("cozum"); } }); diz(); son(false,0); },az()?0:600); return; }
      U.ses("bad"); K.ruh("dusunen"); K.yap(yeni.length?"dusun":"yanlis"); bilgi.textContent=`${kn}/${N} adım yerinde. ${SIRA_PUAN[deneme]} puan için yeniden dene.`; bilgi.classList.add("vurgu"); zipla(bilgi,1.06); if(kutuk.classList.contains("tasan")){ const k=sira.findIndex(x=>!x.kilit); kutuk.scrollTo({top:ust(k)-20,behavior:az()?"auto":"smooth"}); } const ilkBos=sira.find(x=>!x.kilit); if(document.activeElement===dugme&&ilkBos) ilkBos.el.focus({preventScroll:true});
    }
    function son(ok,pts){
      liste.classList.add("bitti"); if(ok){ if(K.esyaZip) K.esyaZip(); K.ruh("coskulu"); K.yap(deneme===1?"kutla":"dogru"); K.patlat("yildiz",{y:1.15,n:deneme===1?34:18}); if(deneme===1) K.konfeti(46); K.el.classList.remove("parla"); void K.el.offsetWidth; K.el.classList.add("parla"); } else { K.ruh("uzgun"); K.yap("yanlis"); }
      const biter=g.i+1>=sets.length; gb=U.geriBildirim({ok,sabit:true,baslik:ok?["İlk denemede!","İkinci denemede buldun!","Sonunda oldu!"][deneme-1]:"Doğru sıra böyle",puan:ok?"+"+pts:null,dugme:biter?"Sonucu gör":"Sonraki",oto:ok?2100:0,tikla:sonraki}); gb.el.classList.add("ar-gb"); K.el.append(gb.el); tusla=()=>gb&&gb.dugme.click();
      if(!ok) requestAnimationFrame(()=>{ if(!gb) return; const f=gb.el.offsetHeight-K.alt.offsetHeight; if(f>0){ K.alan.style.marginBottom=f+"px"; yerles(true); } });
    }
    function sonraki(){ if(!K.canli||!gb) return; const e=gb; gb=null; tusla=null; if(az()) e.kapat(); else { e.el.classList.add("git"); setTimeout(()=>e.kapat(),190); } K.alan.style.marginBottom=""; g.i++; if(g.i<sets.length) set(); else bitir(false); }

    K.gok(it.m); if(K.esya) K.esya(it.m); hak.yaz(100,"3 hakkın var, 100 puan",0); K.ilerle(); K.alt.replaceChildren(dugme); K.icerik(govde); K.diz=()=>yerles(false); yerles(!ilk); if(!ilk) A.yay("soru",{g,sira:g.i,root:K.el}); K.ruh("iyi"); K.bak(0,-.75); setTimeout(()=>{ if(!bitti&&!sur) K.bak(0,0); },1500); dene(()=>govde.querySelector(".ar-soru").focus({preventScroll:true}));
    if(ilk&&!az()){ K.yap("selam"); setTimeout(()=>{ if(!K.canli||degisti||sur) return; const e=sira[0].el; e.classList.add("ornek"); setTimeout(()=>e.classList.remove("ornek"),1100); },900); } ilk=false;
  }
  K.ac(); A.onKey(e=>{ if(e.key==="Enter"&&tusla&&!(document.activeElement&&document.activeElement.tagName==="BUTTON")){ e.preventDefault(); tusla(); } }); esyaHazir(K,sets.map(x=>x.m)); set();
}

/* ------------------------------------------------------------------ */
/* 10) EŞLEŞTİR: soldan bir, sağdan eşi; doğru çift çizgiyle bağlanır   */
/* ------------------------------------------------------------------ */
const ESLE_RENK=["#17A893","#7A5AE0","#F07A2B","#D94C93","#2B86DA","#79A51F"];
/* veride bazı eşler küçük harfle başlıyor; yan yana duran kartlarda hepsi büyük harfle başlasın (pH, mm gibi kısaltmalara dokunmaz) */
const buyukBas=t=>/^[a-zçğıöşü]{3}/.test(t)?t.charAt(0).toLocaleUpperCase("tr")+t.slice(1):t;
function esleOyunu(){
  const sets=A.pickBalanced(A.selected(A.P.match),2); if(!sets.length){ bosHavuz("esle"); return; }
  const g={mode:"esle",sets,i:0,score:0,results:[],log:[],perfect:0,yari:[]}; let ciftN=0, hataN=0, saat=null, ilk=true, tusla=null;
  const bitir=yarim=>{ if(!K.canli) return; g.yarim=!!yarim&&g.results.length<sets.length; g.basari=ciftN?ciftN/(ciftN+hataN)*(g.yarim?g.results.length/sets.length:1):0; A.finish(g); };
  const K=kabuk({g,baslik:"Eşleştir",n:()=>sets.length,seri:false,sinif:"esles",sahne:{n3:{ruh:"iyi"},esya:true},cik:kisaCik(g,"eşleştirme",bitir)}), hiz=degerRozeti(K,"hız bonusu",0);

  function set(){
    const it=sets[g.i], cift=A.shuffle(it.p.map((p,j)=>({l:p[0],r:p[1],j}))).slice(0,6), N=cift.length, L=A.shuffle(cift), R=A.shuffle(cift); let hata=0, bulunan=0, bitti=false, sec=null, gb=null, iz=null, izSon=0; const S={sn:0};
    const NS="http://www.w3.org/2000/svg", svg=document.createElementNS(NS,"svg"); svg.setAttribute("class","ar-ipl"); svg.setAttribute("aria-hidden","true");
    const yap=(p,sag)=>{ const b=h("button",{type:"button",class:"ar-es"+(sag?" sag":" sol")},h("span",null,buyukBas(sag?p.r:p.l))); b._p=p; b._sag=sag; return b; }, LB=L.map(p=>yap(p,false)), RB=R.map(p=>yap(p,true)), enU=Math.max(...cift.map(p=>Math.max(p.l.length,p.r.length))), alan=h("div",{class:"ar-esl",style:{"--n":N,"--eb":N<5&&enU<=26?"1.12rem":N<6&&enU<=36?"1.02rem":".96rem"}},h("div",{class:"ar-sut"},LB),h("div",{class:"ar-sut"},RB),svg);
    const bilgi=h("p",{class:"ar-yon"},"Birine dokun, sonra eşine"), govde=h("div",{class:"g-esle"},h("div",{class:"ar-kart"},h("div",{class:"ar-etiket"},h("span",{class:"ar-konu"},h("span",{class:"ar-nokta"}),h("b",null,konuAd(it.m)))),h("h2",{class:"ar-soru",tabindex:"-1",style:{"--b":it.t.length>52?"18px":"21px"}},it.t),bilgi),alan);
    const bonus=()=>Math.max(0,Math.round(50-S.sn/2));

    const uc=b=>{ const a=alan.getBoundingClientRect(), r=b.getBoundingClientRect(); return {x:(b._sag?r.left:r.right)-a.left,y:r.top+r.height/2-a.top}; };
    const yol=(a,b)=>{ const c=Math.max(12,Math.abs(b.x-a.x)*.55), y=a.x<=b.x?1:-1; return `M${a.x} ${a.y}C${a.x+c*y} ${a.y} ${b.x-c*y} ${b.y} ${b.x} ${b.y}`; };
    const cizgi=(d,renk,sinif)=>{ const p=document.createElementNS(NS,"path"); p.setAttribute("d",d); p.setAttribute("class",sinif||""); p.setAttribute("pathLength","1"); p.style.stroke=renk; svg.append(p); return p; };
    const cizgiler=()=>svg.querySelectorAll("path.bag").forEach(p=>p.setAttribute("d",yol(uc(p._l),uc(p._r))));
    const temiz=()=>{ if(sec) sec.classList.remove("secili"); sec=null; alan.classList.remove("solsec","sagsec"); [...LB,...RB].forEach(b=>b.removeAttribute("aria-pressed")); };
    const sece=b=>{ temiz(); sec=b; b.classList.add("secili"); b.setAttribute("aria-pressed","true"); alan.classList.add(b._sag?"sagsec":"solsec"); };
    function dokun(b){ if(bitti||b.disabled) return; if(!sec||sec._sag===b._sag){ if(sec===b){ temiz(); return; } sece(b); SES.tut(); U.titres("sec"); return; } eslesme(sec,b); }
    function eslesme(a,b){ const l=a._sag?b:a, r=a._sag?a:b; temiz();
      if(l._p===r._p){ const renk=ESLE_RENK[l._p._no=bulunan]; bulunan++; ciftN++; [l,r].forEach(x=>{ x.disabled=true; x.style.setProperty("--er",renk); x.classList.add("eslesti"); zipla(x,1.05); }); const p=cizgi(yol(uc(l),uc(r)),renk,"bag"); p._l=l; p._r=r; SES.seri(bulunan+1); U.titres("dogru"); K.duyur("Doğru eş"); if(bulunan===N) tamam(); else { K.ruh("mutlu"); K.yap(bulunan%3===0?"kutla":"dogru"); } }
      else { hata++; hataN++; g.score-=10; g.bump(-10); K.puanUc(-10,r); [l,r].forEach(x=>{ x.classList.remove("hata"); void x.offsetWidth; x.classList.add("hata"); setTimeout(()=>x.classList.remove("hata"),520); }); const p=cizgi(yol(uc(l),uc(r)),"#F2495C","kopuk"); setTimeout(()=>p.remove(),480); U.ses("bad"); U.titres("yanlis"); K.ruh("dusunen"); K.yap("yanlis"); K.duyur("Eşi bu değil"); } }
    alan.addEventListener("click",e=>{ const b=e.target.closest(".ar-es"); if(b&&simdi()-izSon>250) dokun(b); });
    /* isteyen parmağını soldan sağa sürükleyerek de bağlar */
    alan.addEventListener("pointerdown",e=>{ const b=e.target.closest(".ar-es"); if(bitti||!b||b.disabled||e.button>0||iz) return; iz={b,id:e.pointerId,x:e.clientX,y:e.clientY,p:null}; });
    alan.addEventListener("pointermove",e=>{ if(!iz||e.pointerId!==iz.id) return; if(!iz.p){ if(Math.hypot(e.clientX-iz.x,e.clientY-iz.y)<14) return; sece(iz.b); SES.tut(); iz.p=cizgi("",getComputedStyle(K.el).getPropertyValue("--ar-r")||"#17A893","canli"); dene(()=>alan.setPointerCapture(iz.id)); } const a=alan.getBoundingClientRect(); iz.p.setAttribute("d",yol(uc(iz.b),{x:e.clientX-a.left,y:e.clientY-a.top})); });
    const izBit=e=>{ if(!iz||e.pointerId!==iz.id) return; const {b,p}=iz; iz=null; if(!p) return; p.remove(); izSon=simdi(); const t=document.elementFromPoint(e.clientX,e.clientY), d=t&&t.closest&&t.closest(".ar-es"); if(d&&!d.disabled&&d._sag!==b._sag&&alan.contains(d)) eslesme(b,d); else temiz(); };
    alan.addEventListener("pointerup",izBit); alan.addEventListener("pointercancel",e=>{ if(iz&&e.pointerId===iz.id){ if(iz.p) iz.p.remove(); iz=null; temiz(); } });

    function tamam(){
      bitti=true; saat=null; const bn=bonus(), pts=100+bn; g.score+=pts; g.bump(pts); if(!hata) g.perfect++; g.results[g.i]=hata===0; g.yari[g.i]=hata>0; A.rec(it,hata<=1); g.log.push({kim:it.id,q:it.t,your:`${hata} hata, ${Math.round(S.sn)} sn`,right:cift.map(p=>`${p.l} → ${p.r}`).join(" · "),ok:hata===0,e:"",m:it.m}); K.ilerle();
      K.ruh("coskulu"); K.yap("kutla"); K.patlat("yildiz",{y:1.15,n:hata?18:34}); if(!hata) K.konfeti(46); K.el.classList.remove("parla"); void K.el.offsetWidth; K.el.classList.add("parla");
      const biter=g.i+1>=sets.length; setTimeout(()=>{ if(!K.canli) return; K.puanUc(pts,alan); gb=U.geriBildirim({ok:true,sabit:true,baslik:hata?"Hepsi eşleşti!":"Hatasız eşleştirdin!",puan:"+"+pts,metin:`Tamamlama 100, hız bonusu ${bn}${hata?`, ${hata} hata −${hata*10}`:""}.`,dugme:biter?"Sonucu gör":"Sonraki",oto:2600,tikla:sonraki}); gb.el.classList.add("ar-gb"); K.el.append(gb.el); tusla=()=>gb&&gb.dugme.click(); },az()?0:420);
    }
    function sonraki(){ if(!K.canli||!gb) return; const e=gb; gb=null; tusla=null; if(az()) e.kapat(); else { e.el.classList.add("git"); setTimeout(()=>e.kapat(),190); } g.i++; if(g.i<sets.length) set(); else bitir(false); }

    K.gok(it.m); if(K.esya) K.esya(it.m); K.ilerle(); K.el.classList.toggle("az",N<=3); K.icerik(govde); K.diz=()=>{ K.sigdir(false); cizgiler(); }; K.sigdir(!ilk); saat=dt=>{ S.sn+=dt; const b=bonus(); hiz.yaz("+"+b,`Hız bonusu ${b}`); }; hiz.yaz("+50","Hız bonusu 50"); if(!ilk) A.yay("soru",{g,sira:g.i,root:K.el}); K.ruh("iyi"); K.bak(0,-.75); setTimeout(()=>{ if(!bitti) K.bak(0,0); },1500); dene(()=>govde.querySelector(".ar-soru").focus({preventScroll:true})); if(ilk&&!az()) K.yap("selam"); ilk=false;
  }
  let sonT=simdi(); K.ac(); A.every(100,()=>{ const t=simdi(), dt=Math.min(.5,(t-sonT)/1000), d=durakMi(); sonT=t; K.el.classList.toggle("durdu",d&&!!saat); if(saat&&!d) saat(dt); }); A.onKey(e=>{ if(e.key==="Enter"&&tusla&&!(document.activeElement&&document.activeElement.tagName==="BUTTON")){ e.preventDefault(); tusla(); } }); esyaHazir(K,sets.map(x=>x.m)); set();
}

/* ------------------------------------------------------------------ */
/* 11) DOĞRU MU, YANLIŞ MI: 60 saniye, kartı sağa (doğru) sola (yanlış) */
/* ------------------------------------------------------------------ */
function dyOyunu(){
  const havuz=A.shuffle(A.selected(A.P.tf)); if(!havuz.length){ bosHavuz("dy"); return; }
  const g={mode:"dy",score:0,i:0,n:0,correct:0,streak:0,maxStreak:0,results:[],log:[]}; let k=0, bitti=false, kilit=0, sur=null, ruhT=0; const kart=[];
  const bitir=yarim=>{ if(!K.canli) return; bitti=true; g.yarim=!!yarim; A.finish(g); }, okB=h("b",null,"0"), noB=h("b",null,"0");
  const K=kabuk({g,baslik:"Doğru mu, yanlış mı?",n:()=>0,sure:60,sinif:"dogruyanlis",sahne:{n3:{ruh:"iyi"},esya:true},orta:el=>{ if(!el.firstChild) el.append(h("span",{class:"ar-say ok"},ik("tik",20),okB),h("span",{class:"ar-say no"},ik("kapat",20),noB)); okB.textContent=g.correct; noB.textContent=g.n-g.correct; el.setAttribute("aria-label",`${g.correct} doğru, ${g.n-g.correct} yanlış`); },
    cik:()=>g.n?{metin:`Süre durdu. ${g.n} ifade yanıtladın, ${sayi(Math.max(0,g.score))} puanın var.`,ad:"Bitir ve sonucu gör",bitir:()=>bitir(true)}:{metin:"Süre durdu. Henüz yanıt vermedin.",ad:"Oyundan çık",bitir:()=>A.home()}});
  const deste=h("div",{class:"ar-deste"}), serit=h("div",{class:"ar-serit","aria-live":"polite"}), govde=h("div",{class:"g-dy"},deste); let seritT=0;
  const seritYaz=(t,ok)=>{ clearTimeout(seritT); serit.textContent=t; serit.className="ar-serit on "+(ok?"ok":"no"); seritT=setTimeout(()=>serit.classList.remove("on"),ok?900:1700); };

  const kartYap=it=>{ const z=ZOR[it.d||2]||ZOR[2], u=it.s.length, e=h("div",{class:"ar-dk"},h("span",{class:"ar-dkf","aria-hidden":"true"},ik("dis",150)),h("div",{class:"ar-etiket"},h("span",{class:"ar-konu"},h("span",{class:"ar-nokta"}),h("b",null,konuAd(it.m))),h("span",{class:"ar-zor "+z[1]},h("i"),h("i"),h("i"),z[0])),h("p",{class:"ar-ifade",style:{"--b":u>75?"22px":u>50?"24px":"27px"}},it.s),h("span",{class:"ar-damga d"},"DOĞRU"),h("span",{class:"ar-damga y"},"YANLIŞ")); const r=gokRenk(it.m); e.style.setProperty("--ar-r",r[0]); e.style.setProperty("--ar-k",r[3]); e._it=it; return e; };
  const doldur=()=>{ while(kart.length<3){ if(k>=havuz.length) k=0; const e=kartYap(havuz[k++]); kart.push(e); deste.prepend(e); } kart.forEach((e,i)=>{ e.className="ar-dk k"+i; e.setAttribute("aria-hidden",String(i>0)); }); };
  const cek=(e,dx,dy)=>{ e.style.transform=`translate(${dx}px,${dy*.25}px) rotate(${dx/22}deg)`; const o=kis(Math.abs(dx)/84,0,1); e.querySelector(".d").style.opacity=dx>0?o:0; e.querySelector(".y").style.opacity=dx<0?o:0; };

  function yanit(v){
    if(bitti||!K.canli||simdi()<kilit) return; kilit=simdi()+230; const e=kart.shift(), it=e._it, ok=v===it.a; let d; g.n++;
    if(ok){ g.streak++; g.maxStreak=Math.max(g.maxStreak,g.streak); g.correct++; d=A.DIFF_TF[it.d||2]+Math.min(25,Math.max(0,g.streak-2)*5); } else { if(!kalkan(K,g)) g.streak=0; d=-10; }
    g.score+=d; g.bump(d); A.rec(it,ok); g.log.push({kim:it.id,q:it.s,your:v?"Doğru":"Yanlış",right:it.a?"Doğru":"Yanlış",ok,e:it.e,m:it.m});
    e.classList.add(ok?"bildi":"bilemedi"); e.querySelector(v?".d":".y").style.opacity=1; e.querySelector(v?".y":".d").style.opacity=0; void e.offsetWidth; e.classList.add("uctu"); e.style.transform=az()?"":`translate(${v?125:-125}%,18px) rotate(${v?20:-20}deg)`; setTimeout(()=>e.remove(),az()?0:300);
    K.puanUc(d,v?dogruB:yanlisB); K.ilerle(); K.seri(g.streak); K.gok(havuzGok()); if(K.esya) K.esya(havuzGok()); doldur();
    if(ok){ K.ruh(g.streak>=5?"coskulu":"mutlu"); K.yap(g.streak&&g.streak%5===0?"dans":"dogru"); K.patlat("yildiz",{y:1.15,n:10}); if(g.streak&&g.streak%5===0){ K.konfeti(40); seritYaz(`${g.streak} doğru üst üste!`,true); } } else { K.ruh("uzgun"); K.yap("yanlis"); seritYaz(`Olmadı, öncekinin cevabı ${it.a?"Doğru":"Yanlış"}`,false); K.el.classList.remove("sonuk"); void K.el.offsetWidth; K.el.classList.add("sonuk"); }
    clearTimeout(ruhT); ruhT=setTimeout(()=>{ if(!bitti) K.ruh(g.streak>=5?"coskulu":g.streak>=2?"mutlu":"iyi"); },1300); K.duyur(kart[0]._it.s);
  }
  const havuzGok=()=>(kart[0]||{_it:havuz[0]})._it.m;

  /* savurma */
  deste.addEventListener("pointerdown",e=>{ if(bitti||sur||e.button>0||simdi()<kilit) return; const el=kart[0]; if(!el||!el.contains(e.target)) return; sur={el,id:e.pointerId,x:e.clientX,y:e.clientY,t:simdi(),dx:0}; el.classList.add("tutulan"); dene(()=>deste.setPointerCapture(e.pointerId)); });
  deste.addEventListener("pointermove",e=>{ if(!sur||e.pointerId!==sur.id) return; const o=Math.abs(sur.dx)>84; sur.dx=e.clientX-sur.x; cek(sur.el,sur.dx,e.clientY-sur.y); if(!o&&Math.abs(sur.dx)>84) U.titres("sec"); });
  const birak=e=>{ if(!sur||e.pointerId!==sur.id) return; const {el,dx,t}=sur, hz=Math.abs(dx)/Math.max(1,simdi()-t); sur=null; el.classList.remove("tutulan"); if(e.type==="pointerup"&&(Math.abs(dx)>84||(hz>.55&&Math.abs(dx)>34))){ SES.savur(); yanit(dx>0); } else { el.style.transform=""; el.querySelectorAll(".ar-damga").forEach(x=>{ x.style.opacity=0; }); } };
  deste.addEventListener("pointerup",birak); deste.addEventListener("pointercancel",birak);

  const yanlisB=h("button",{type:"button",class:"ar-dyb y",onclick:()=>{ SES.savur(); yanit(false); }},ik("geri",24),h("span",null,"Yanlış")), dogruB=h("button",{type:"button",class:"ar-dyb d",onclick:()=>{ SES.savur(); yanit(true); }},h("span",null,"Doğru"),ik("ileri",24));
  const zaman=()=>{ const n=(A.S.inv||{}).time||0, b=h("button",{type:"button",class:"ar-joker za",disabled:!n,"aria-label":`10 saniye ekle, ${n} adet var`,onclick:()=>{ if(bitti||!A.useInv("time")) return; SES.joker(); U.titres("orta"); K.sure.ekle(10); ucur("+10",merkez(b),merkez(K.sureEl),"iyi"); b.replaceWith(zaman()); }},h("span",{class:"ar-jd"},ik("sure",28),h("i",{class:n?"":"yok"},String(n))),h("span",{class:"ar-ja"},"+10 sn")); return b; };

  doldur(); K.ac(); esyaHazir(K,havuz.slice(0,60).map(x=>x.m)); K.gok(havuzGok()); if(K.esya) K.esya(havuzGok()); K.sahne.append(serit); K.alt.replaceChildren(h("div",{class:"ar-dyalt"},yanlisB,zaman(),dogruB)); K.icerik(govde); K.sigdir(false); seritYaz("Doğruysa sağa, yanlışsa sola savur",true); clearTimeout(seritT); seritT=setTimeout(()=>serit.classList.remove("on"),3200);
  K.sure.kur(60); K.sure.son5=()=>{ K.ruh("saskin"); K.yap("sasir"); }; K.sure.doldu=()=>{ bitti=true; if(sur){ sur.el.style.transform=""; sur=null; } K.duyur("Süre doldu"); K.el.classList.add("zamandoldu"); deste.append(h("div",{class:"ar-doldu"},ikR("saat",64),"Süre doldu!")); U.titres("orta"); SES.dus(); setTimeout(()=>bitir(false),az()?700:1250); };
  if(!az()) K.yap("selam"); setTimeout(()=>{ if(K.canli&&!bitti) K.sure.basla(); },700); K.duyur(kart[0]._it.s);
  A.onKey(e=>{ if(e.key==="ArrowRight"){ e.preventDefault(); SES.savur(); yanit(true); } else if(e.key==="ArrowLeft"){ e.preventDefault(); SES.savur(); yanit(false); } });
}

/* ------------------------------------------------------------------ */
/* KAYIT                                                               */
/* ------------------------------------------------------------------ */
(window.TEPSI_EK=window.TEPSI_EK||[]).push(function(api){
  A=api; h=api.h; U=window.TEPSI_UI; M=window.TEPSI_MASKOT||null; if(!U) return; ik=U.ik; ikR=U.ikR;
  /* "konu:endo" gibi 3B konu resimleri: U.resim("konu:"+m,48,"konu") her ekranda kullanılabilir */
  if(M&&M.resimKur) M.resimKur.konu=ad=>{ const G=new window.THREE.Group(); G.add(new window.THREE.Mesh(esyaAg(ad),kilMal())); return {kok:G,orta:.52,by:1.52,yaw:-.42,pit:.20}; };
  api.olay.addEventListener("baslat",e=>{ sonBas={mode:e.detail.mode,opt:e.detail.opt||null,t:simdi()}; });
  const yerine=(ad,yeni)=>api.sar(ad,eski=>function(){ const k=arguments; try{ return yeni.apply(null,k); }catch(e){ console.warn("arena",ad,e); if(AKTIF) dene(()=>AKTIF.kapat()); return eski.apply(this,k); } });
  yerine("askGame",soruOyunu); yerine("idBossFight",bossSavasi); yerine("sira",siraOyunu); yerine("esle",esleOyunu); yerine("dy",dyOyunu);
  /* sonuç: önce bütün eski hesaplar (puan, jeton, sandık, kart, boss, rozet), sonra yeni gösterim; hata olursa eski kart ekranda kalır */
  api.sar("finish",eski=>function(g){ eski.apply(this,arguments); try{ if(g&&g.res&&!g._gosterildi){ g._gosterildi=true; sonucGoster(g); } }catch(e){ console.warn("arena sonuç",e); U.siraTut("sonuc",false); } });
  /* konfeti: sahne varsa 3B, yoksa tek tuval; seri yazısı arenada alevle gösterilir */
  api.confetti=n=>{ if(AKTIF&&AKTIF.H) AKTIF.konfeti(n); else konfeti2B(n); };
  api.idComboPop=n=>{ if(AKTIF||az()) return; const e=h("div",{class:"ar-kombo","aria-hidden":"true"},ikR("alev",30),h("span",null,n>=10?`${n} doğru, durdurulamıyorsun!`:`${n} doğru üst üste!`)); document.body.append(e); setTimeout(()=>e.classList.add("git"),1300); setTimeout(()=>e.remove(),1600); };
  api.sar("idCardPop",eski=>it=>{ if(!it) return; if(AKTIF){ AKTIF.levha([h("img",{src:it.src,alt:""}),h("span",null,h("small",null,"Yeni kart"),h("b",null,it.a))]); return; } return eski(it); });
});
window.TEPSI_ARENA={ get aktif(){ return AKTIF; }, konfeti2B, ton };
})();
