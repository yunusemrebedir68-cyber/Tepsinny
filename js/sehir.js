/* =====================================================================
   TEPSİ · ŞEHİR
   ---------------------------------------------------------------------
   Sınıfın kliniklerinden oluşan ada şehri ve Mavi Liman. Aynı şehir
   motoru iki yerleşimi de çizer: ışık, gölge, deniz, gökyüzü, mevsim,
   günün saati, araçlar, yayalar, tekneler, dokunmatik kamera, etiketler.
   Veri js/oyun.js'ten gelir (cityEntries, brCityEntries); bu dosya
   yalnız çizer ve o dosyadaki işlevleri çağırır.
   Bölümler: 1 kalem · 2 binalar · 3 yerleşim · 4 dünya · 5 kamera ·
   6 etiketler · 7 ekran ve kartlar · 8 şubeler · 9 ziyaret · 10 köprü
   ===================================================================== */
(function(){
"use strict";
const U=window.TEPSI_UI, GX=window.TEPSI_GFX, M=window.TEPSI_MASKOT||null, SH=window.TEPSI_SAHNE;
if(!U||!GX||!SH||!SH.modeller) return;
const {clamp,lerp,sstep,tohum,lin}=GX, PI=Math.PI, TAU=PI*2, suY=-.82;
let A=null,h=null,T=null;
const az=()=>U.az();
const dene=(f,y)=>{ try{ return f(); }catch(e){ console.warn("şehir",e); return y; } };
/* küçük tınılar js/ses.js'ten; dosya yoksa sessiz geçilir */
const tini=ad=>{ try{ const Q=window.TEPSI_SES; if(Q&&Q.cal) Q.cal(ad); }catch(e){} };

/* ------------------------------------------------------------------ */
/* 1) KALEM: GX.Kalem'e ucuz yumuşak kutu, çatı ve iç içe konum ekler    */
/* ------------------------------------------------------------------ */
/* 24 köşe, 44 üçgen. Köşe normali yüz normalidir; pah gölgelemede yuvarlak görünür. */
const PG=new Map();
function pahGeo(w,hh,d,r){
  r=Math.min(r,w*.49,hh*.49,d*.49); const k=w.toFixed(3)+","+hh.toFixed(3)+","+d.toFixed(3)+","+r.toFixed(3); let g=PG.get(k); if(g) return g;
  const P=[],N=[],I=[],X=w/2,Y=hh/2,Z=d/2, id=(x,y,z,e)=>((x>0?1:0)|(y>0?2:0)|(z>0?4:0))*3+e;
  for(let c=0;c<8;c++){ const x=c&1?1:-1,y=c&2?1:-1,z=c&4?1:-1; P.push(x*X,y*(Y-r),z*(Z-r), x*(X-r),y*Y,z*(Z-r), x*(X-r),y*(Y-r),z*Z); N.push(x,0,0,0,y,0,0,0,z); }
  const uc=(a,b,c)=>{ const q=i=>[P[i*3],P[i*3+1],P[i*3+2]],A1=q(a),B1=q(b),C1=q(c), u=[B1[0]-A1[0],B1[1]-A1[1],B1[2]-A1[2]],v=[C1[0]-A1[0],C1[1]-A1[1],C1[2]-A1[2]];
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]], m=n[0]*(A1[0]+B1[0]+C1[0])+n[1]*(A1[1]+B1[1]+C1[1])+n[2]*(A1[2]+B1[2]+C1[2]); m<0? I.push(a,c,b) : I.push(a,b,c); };
  const dort=(a,b,c,e)=>{ uc(a,b,c); uc(a,c,e); };
  [-1,1].forEach(s=>{ dort(id(s,-1,-1,0),id(s,1,-1,0),id(s,1,1,0),id(s,-1,1,0)); dort(id(-1,s,-1,1),id(1,s,-1,1),id(1,s,1,1),id(-1,s,1,1)); dort(id(-1,-1,s,2),id(1,-1,s,2),id(1,1,s,2),id(-1,1,s,2));
    [-1,1].forEach(t=>{ dort(id(-1,s,t,1),id(1,s,t,1),id(1,s,t,2),id(-1,s,t,2)); dort(id(s,-1,t,0),id(s,1,t,0),id(s,1,t,2),id(s,-1,t,2)); dort(id(s,t,-1,0),id(s,t,1,0),id(s,t,1,1),id(s,t,-1,1)); [-1,1].forEach(v=>uc(id(s,t,v,0),id(s,t,v,1),id(s,t,v,2))); }); });
  g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(P,3)); g.setAttribute("normal",new T.Float32BufferAttribute(N,3)); g.setIndex(I); PG.set(k,g); return g;
}
/* üçgen listesinden düz gölgeli geometri */
function ucgenler(L){ const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(L,3)); g.computeVertexNormals(); return g; }
const GO=new Map(), geo=(k,f)=>{ let g=GO.get(k); if(!g){ g=f(); GO.set(k,g); } return g; };
/* kırma çatı: w×d taban, üstte s oranında mahya (1×1×1 birimde kurulur) */
const kirmaGeo=s=>geo("kirma"+s,()=>{ const k=s/2,a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],d=[-.5,0,-.5],e=[-k,1,0],f=[k,1,0],L=[]; [[a,b,f],[a,f,e],[c,d,e],[c,e,f],[b,c,f],[d,a,e]].forEach(u=>u.forEach(v=>L.push(v[0],v[1],v[2]))); return ucgenler(L); });
/* beşik çatının iki ucundaki duvar üçgeni */
const alinGeo=()=>geo("alin",()=>{ const a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],d=[-.5,0,-.5],e=[-.5,1,0],f=[.5,1,0],L=[]; [[a,b,f],[a,f,e],[c,d,e],[c,e,f],[b,c,f],[d,a,e]].forEach(u=>u.forEach(v=>L.push(v[0],v[1],v[2]))); return ucgenler(L); });
/* tabelalardaki diş: yassı, yumuşak kenarlı */
const disSekil=()=>{ const s=new T.Shape(); s.moveTo(0,.34); s.bezierCurveTo(-.16,.50,-.47,.46,-.46,.12); s.bezierCurveTo(-.45,-.08,-.36,-.16,-.33,-.34); s.bezierCurveTo(-.30,-.56,-.13,-.56,-.10,-.32); s.bezierCurveTo(-.08,-.16,.08,-.16,.10,-.32); s.bezierCurveTo(.13,-.56,.30,-.56,.33,-.34); s.bezierCurveTo(.36,-.16,.45,-.08,.46,.12); s.bezierCurveTo(.47,.46,.16,.50,0,.34); return s; };
const disGeo=()=>geo("dis",()=>{ const g=new T.ExtrudeGeometry(disSekil(),{depth:.10,bevelEnabled:true,bevelSize:.05,bevelThickness:.06,bevelSegments:1,curveSegments:3}); g.translate(0,0,-.05); return g; });
/* anıtlardaki dolgun diş */
const disKure=uz=>geo("diskure"+(uz?1:0),()=>{ const g=new T.SphereGeometry(1,uz?10:22,uz?8:16), P=g.attributes.position; for(let i=0;i<P.count;i++){ let x=P.getX(i),y=P.getY(i),z=P.getZ(i); const kx=Math.sign(x)*Math.pow(Math.abs(x),.72), kz=Math.sign(z)*Math.pow(Math.abs(z),.78); let py=y>0? Math.pow(y,.62)*.62 : -Math.pow(-y,.8)*1.05; const cukur=Math.exp(-(x*x*7+z*z*5)); if(y>0) py-=cukur*.17; else py+=Math.exp(-x*x*16)*.62*(-y); const in_=y<0? 1-.30*(-y) : 1; P.setXYZ(i,kx*.80*in_,py,kz*.62*in_); } g.computeVertexNormals(); return g; });
/* yuvarlak parçalar boylarına göre köşe sayısı alır: uzaktan bakılan şehirde küçükler az üçgenle yazılır */
let INCE=1;
const silGeo=(n,acik)=>geo("si"+n+(acik?"a":""),()=>new T.CylinderGeometry(1,1,1,n,1,!!acik));
const topGeo=k=>geo("tp"+k,()=>{ const g=k===.5?new T.OctahedronGeometry(1,1):new T.IcosahedronGeometry(1,k); g.setAttribute("normal",g.attributes.position.clone()); return g; });
/* yalnız önü görünen parçalar: pencere camı (2 üçgen), çerçeve ve levha (8 üçgen) */
const yuzGeo=()=>geo("yuz",()=>new T.PlaneGeometry(1,1));
const plakaGeo=()=>geo("plaka",()=>{ const g=new T.BoxGeometry(1,1,1), I=g.index.array, L=[]; [0,1,2,4].forEach(f=>{ for(let i=0;i<6;i++) L.push(I[f*6+i]); }); g.setIndex(L); return g; });
/* başka dosyaların modelleri de (fener, yelkenli, balon) bu kalemle yazılır */
const HAFIF={ Kalem:function(kar){ return kalem(kar); } };
/* uz: uzaktan bakış sürümü. Aynı çizim kodu çalışır, kalem kenar yuvarlamalarını ve ince ayrıntıları atar (bina başına ~700, uz=2'de ~350 üçgen). */
const kut5=()=>geo("kut5",()=>{ const g=new T.BoxGeometry(1,1,1), I=g.index.array, L=[]; [0,1,2,4,5].forEach(f=>{ for(let i=0;i<6;i++) L.push(I[f*6+i]); }); g.setIndex(L); return g; });
const oktGeo=()=>geo("okt",()=>{ const g=new T.OctahedronGeometry(1,0); g.setAttribute("normal",g.attributes.position.clone()); return g; });
function uzakKalem(K,uz){
  const cok=uz>1, ince=(a,b,c)=>{ const m=Math.max(a,b,c), o=a+b+c-m-Math.min(a,b,c); return cok? m<.36||o<.11&&m<2 : m<.14||o<.055&&m<.6; };
  K.sil=(c,r,hh,x,y,z,rt,o)=>ince(r*2,hh,r*2)?K:K.ciz(r<.06?silGeo(4,1):silGeo(r<.2?5:r<.5?(cok?6:8):r<1?(cok?8:11):16),c,[x,y+hh/2,z],[r,hh,r],rt,o);
  K.koni=(c,r,hh,x,y,z,rt,o)=>{ if(r<.09) return K; const n=r<.3?5:r<.8?8:11; return K.ciz(geo("kn"+n,()=>new T.ConeGeometry(1,1,n)),c,[x,y+hh/2,z],[r,hh,r],rt,o); };
  K.minik=(c,r,x,y,z,o)=>r<(cok?.13:.055)?K:K.ciz(oktGeo(),c,[x,y,z],[r,r,r],null,o);
  K.kure=(c,a,b,d,x,y,z,o)=>{ const r=Math.max(a,b,d); return r<.07?K:K.ciz(r<.35?topGeo(0):geo("krU",()=>new T.SphereGeometry(1,9,6)),c,[x,y,z],[a,b,d],null,o); };
  K.halka=(c,r,kal,x,y,z,rt,o)=>r<(cok?.5:.2)?K:K.ciz(geo("hkU"+(kal/r).toFixed(1),()=>new T.TorusGeometry(1,kal/r,3,r<.9?9:18)),c,[x,y,z],[r,r,r],rt,o);
  K.kutu=K.pah=(c,w,hh,d,x,y,z,r,o)=>ince(w,hh,d)?K:K.ciz(kut5(),c,[x,y+hh/2,z],[w,hh,d],r,o);
  K.plaka=(c,w,hh,d,x,y,z,r,o)=>cok?K:K.ciz(yuzGeo(),c,[x,y+hh/2,z+d/2],[w,hh,1],r,o); const yuz=K.yuz; K.yuz=(c,w,hh,x,y,z,r,o)=>Math.min(w,hh)<.08?K:yuz(c,w,hh,x,y,z,r,o);
  K.dis=(c,x,y,z,s,a,o)=>s<(cok?.42:.24)?K:K.ciz(geo("disU",()=>{ const g=new T.ShapeGeometry(disSekil(),2); g.translate(0,0,.09); return g; }),c,[x,y,z],[s,s,s],[0,a||0,0],Object.assign({pur:.25,kar:false},o||{}));
}
function kalem(kar,uz){
  const K=new GX.Kalem(kar), n_=(r,a)=>Math.round(a*(INCE>1?1.5:1));
  K.sil=(c,r,hh,x,y,z,rt,o)=>K.ciz(r<.05?silGeo(6,1):silGeo(n_(r,r<.13?8:r<.45?12:r<1?18:30)),c,[x,y+hh/2,z],[r,hh,r],rt,o);
  K.koni=(c,r,hh,x,y,z,rt,o)=>{ const n=n_(r,r<.2?8:r<.6?12:16); return K.ciz(geo("kn"+n,()=>new T.ConeGeometry(1,1,n)),c,[x,y+hh/2,z],[r,hh,r],rt,o); };
  K.minik=(c,r,x,y,z,o)=>K.ciz(topGeo(INCE>1?1:r<.055?0:r<.13?.5:1),c,[x,y,z],[r,r,r],null,o);
  K.kure=(c,a,b,d,x,y,z,o)=>{ const r=Math.max(a,b,d); return K.ciz(r<.07?topGeo(0):r<.32?topGeo(1):geo("kr"+(r<.9?0:1)+INCE,()=>r<.9?new T.SphereGeometry(1,n_(r,12),n_(r,8)):new T.SphereGeometry(1,n_(r,20),n_(r,13))),c,[x,y,z],[a,b,d],null,o); };
  K.halka=(c,r,kal,x,y,z,rt,o)=>{ const n=n_(r,r<.25?12:r<.9?18:36), m=r<.25?5:6; return K.ciz(geo("hk"+n+(kal/r).toFixed(2),()=>new T.TorusGeometry(1,kal/r,m,n)),c,[x,y,z],[r,r,r],rt,o); };
  K.pah=(c,w,hh,d,x,y,z,r,o)=>{ const q=o&&o.yari||Math.min(.07,Math.min(w,hh,d)*.28); return q<.027? K.kutu(c,w,hh,d,x,y,z,r,o) : K.ciz(pahGeo(w,hh,d,q),c,[x,y+hh/2,z],[1,1,1],r,o); };
  K.yumusak=(c,w,hh,d,x,y,z,r,o)=>K.pah(c,w,hh,d,x,y,z,r,o&&o.yari?Object.assign({},o,{yari:Math.min(o.yari,.12)}):o);
  K.plaka=(c,w,hh,d,x,y,z,r,o)=>K.ciz(plakaGeo(),c,[x,y+hh/2,z],[w,hh,d],r,o);
  K.yuz=(c,w,hh,x,y,z,r,o)=>K.ciz(yuzGeo(),c,[x,y+hh/2,z],[w,hh,1],r,o);
  /* yerde yatan ince şerit (2 üçgen) */
  K.serit=(c,w,d,x,y,z,a,o)=>K.ciz(geo("serit",()=>{ const g=new T.PlaneGeometry(1,1); g.rotateX(-PI/2); return g; }),c,[x,y,z],[w,1,d],[0,a||0,0],o);
  K.daire=(c,r,x,y,z,o)=>K.ciz(geo("daire",()=>{ const g=new T.CircleGeometry(1,30); g.rotateX(-PI/2); return g; }),c,[x,y,z],[r,1,r],null,o);
  K.grup=(x,y,z,a,f)=>{ const e=K.k.clone(); K.k.multiply(new T.Matrix4().makeRotationY(a||0).setPosition(x,y,z)); f(); K.k.copy(e); return K; };
  const KB="#f7fbff", lev=(c,w,hh,d,q,p,r,o)=>K.ciz(uz?kut5():pahGeo(w,hh,d,q),c,p,uz?[w,hh,d]:[1,1,1],r,o);
  /* beşik çatı: mahya x boyunca. Karda üst yarısı kalın kar örtüsü alır, saçaklar renkli kalır. */
  K.besik=(c,duvar,w,hh,d,x,y,z,a,o)=>K.grup(x,y,z,a||0,()=>{ o=o||{}; const t=.09,s=.17,e=Math.atan2(hh,d/2),L=Math.hypot(hh,d/2)+s,W=w+(o.tas==null?.30:o.tas);
    K.ciz(alinGeo(),duvar,[0,0,0],[w-.02,hh-.02,d-.02],null,{kar:false});
    [1,-1].forEach(k=>{ const u=L/2, n=t/2; lev(c,W,t,L,.035,[0,hh-u*Math.sin(e)+n*Math.cos(e),k*(u*Math.cos(e)+n*Math.sin(e))],[k*e,0,0],{pur:.62,kar:false});
      if(!uz) for(let i=1;i<3;i++){ const v=L*i/3; K.ciz(geo("kutu1",()=>new T.BoxGeometry(1,1,1)),o.kenar||"#ffffff",[0,hh-v*Math.sin(e)+(t+.008)*Math.cos(e),k*(v*Math.cos(e)+(t+.008)*Math.sin(e))],[W+.02,.035,.05],[k*e,0,0],{pur:.6,kar:false}); }
      if(kar){ const l=L*.62,q=l/2+.02,m=t+.035; lev(KB,W-.10,.085,l,.04,[0,hh-q*Math.sin(e)+m*Math.cos(e),k*(q*Math.cos(e)+m*Math.sin(e))],[k*e,0,0],{pur:.7,kar:false}); } });
    K.pah(kar?KB:(o.kenar||"#ffffff"),W+.03,.10,.16,0,hh+.02,0,null,{yari:.045,kar:false}); });
  /* kırma çatı */
  K.kirma=(c,w,hh,d,x,y,z,s,a)=>K.grup(x,y,z,a||0,()=>{ K.ciz(kirmaGeo(s||.4),c,[0,.02,0],[w+.30,hh,d+.30],null,{pur:.62,kar:false}); if(kar){ K.ciz(kirmaGeo(s||.4),KB,[0,.02+hh*.26,0],[(w+.30)*.80,hh*.82,(d+.30)*.80],null,{pur:.7,kar:false}); } else K.pah("#ffffff",(w+.3)*(s||.4)+.06,.07,.10,0,hh-.02,0,null,{yari:.03}); });
  /* koni çatı */
  K.kule=(c,r,hh,x,y,z,o)=>{ K.koni(c,r,hh,x,y,z,null,{pur:.55,kar:false}); if(kar) K.koni(KB,r*.66,hh*.72,x,y+hh*.36,z,null,{pur:.7,kar:false}); K.minik("#ffd34d",.055,x,y+hh+.04,z,Object.assign({met:.35,pur:.25,kar:false},o||{})); };
  K.dis=(c,x,y,z,s,a,o)=>K.ciz(disGeo(),c,[x,y,z],[s,s,s],[0,a||0,0],Object.assign({pur:.25,kar:false},o||{}));
  if(uz) uzakKalem(K,uz); return K;
}

/* ------------------------------------------------------------------ */
/* 2) BİNALAR: 11 yapım kademesi, her biri uzaktan başka bir siluet      */
/* ------------------------------------------------------------------ */
/* kademe 0: arsa alınmış, inşaat başlamamış · -1: arsa bile yok        */
const KADEME=["Boş arsa","Muayenehane","Kanatlı muayenehane","Geniş klinik","İki katlı klinik","Röntgenli klinik","Balkonlu klinik","Üç katlı klinik","Kuleli klinik","Diş hastanesi","Dental merkez","Şehrin simgesi"];
/* sahibinin rengi çatıda, kuşakta ve tabelada kullanılır: çok soluk ya da koyu renkler canlandırılır */
function canli(hex){ T=T||window.THREE; if(!T) return hex||"#26a69a"; const c=new T.Color(hex||"#26a69a"), q={h:0,s:0,l:0}; c.getHSL(q); return "#"+c.setHSL(q.h,clamp(q.s,.52,.86),clamp(q.l,.43,.60)).getHexString(); }
function palet(renk,tema){
  const C1=canli(renk), q={h:0,s:0,l:0}; new T.Color(C1).getHSL(q); const sicak=q.h<.13||q.h>.90;
  const P={C1,C2:sicak?"#2bb3a3":"#ff6b57",D1:"#fff7ec",D2:"#ffe3c4",AK:"#ffffff",AH:"#b97a4a",TAS:"#e7d9c3"};
  if(tema==="luks"){ P.D1="#fdf4e2"; P.D2="#efdcb8"; P.AK="#f6d27a"; P.C2="#8a3b52"; }
  else if(tema==="doga"){ P.D1="#f6f0dc"; P.D2="#d9bf93"; P.AK="#fffdf4"; P.C2="#5da85a"; P.AH="#8e6338"; }
  else if(tema==="cocuk"){ P.D1="#fff4fa"; P.D2="#d8f1ff"; P.C2=sicak?"#5b8def":"#ff7eb6"; }
  else if(tema==="modern"){ P.D1="#f5f9fc"; P.D2="#cfdce5"; P.AK="#ffffff"; P.C2="#ffb52e"; P.AH="#7c8b97"; }
  return P;
}
/* → {m: ağ, boy, tepe:[x,y,z] bayrak yeri, on:[x,y,z] giriş, hale, leke, agac:[{x,z,s}], tac: y} */
function binaYap(kat,o){
  o=o||{}; const g=!!o.gece, kar=!!o.kar, r=tohum((o.tohum||1)*13+kat*7+3), uz=o.uzak||0, K=kalem(kar,uz), HL=[], LK=[], AG=[], P=palet(o.renk,o.tema), {C1,C2,D1,D2,AK,AH,TAS}=P, KB="#f7fbff", z0=-.5;
  let boy=2.2, tepe=[0,2,0], kx=0, kz=.32, genis=1.4;
  K.tomur=(c,b,x,y,z,q)=>uz&&b<(uz>1?.14:.07)?K:K.ciz(uz?oktGeo():geo("tomur",()=>new T.IcosahedronGeometry(1,0)),c,[x,y,z],[b,b,b],[x*9,z*7,0],Object.assign({pur:.8},q||{}));
  /* pencere: çerçeve, cam, kayıtlar. a: baktığı yön (0 = ön, +z) */
  const cam=(w,hh,x,y,z,a,sade)=>K.grup(x,y,z,a||0,()=>{ const yan=g&&r()<.80, s=r(); K.plaka(o.tema==="cocuk"&&!sade?[C2,"#ffc531","#5cc9e8"][Math.floor(r()*3)]:AK,w+.11,hh+.11,.07,0,-.055,0,null,{pur:.6});
    K.yuz(g?(yan?"#ffd58a":"#24365f"):"#4fb0d8",w,hh,0,0,.038,null,{pur:.10,kar:false,isi:g?(yan?[s<.72?"#ffae48":s<.9?"#ffd08a":"#8fd8ff",1.05+s*.55]:["#2b4685",.25]):["#58c3ee",.10]});
    if(!g&&!sade) K.yuz("#c9efff",w*.17,hh*.82,-w*.24,hh*.09,.042,null,{pur:.2,kar:false,isi:["#bfeaff",.2]});
    if(!sade){ K.yuz(AK,.028,hh,0,0,.047,null,{kar:false}); if(hh>.4) K.yuz(AK,w,.026,0,hh*.58,.047,null,{kar:false}); } });
  const sira=(n,gen,f)=>{ for(let i=0;i<n;i++) f(n===1?0:-gen/2+gen*i/(n-1),i); };
  const govde=(c,w,hh,d,x,y,z)=>K.pah(c,w,hh,d,x,y,z,null,{yari:.06,pur:.8});
  /* gövde + dört yüzünde pencere sırası (on: ön yüz sayısı, yan: yan yüz sayısı) */
  const kutle=(c,w,hh,d,x,y,z,on,yan,cw,ch,arka)=>{ govde(c,w,hh,d,x,y,z); const py=y+(hh-ch)*.54; cw=cw||.40; if(on) sira(on,w-cw-.40,u=>cam(cw,ch,x+u,py,z+d/2,0)); const na=arka==null?Math.max(on,2):arka; if(na) sira(na,w-cw-.40,u=>cam(cw,ch,x+u,py,z-d/2,PI,1)); if(yan) sira(yan,d-cw-.36,u=>{ cam(cw,ch,x+w/2,py,z+u,PI/2,1); cam(cw,ch,x-w/2,py,z+u,-PI/2,1); }); };
  const taban=(w,d,x,z)=>K.pah(TAS,w,.13,d,x,0,z,null,{yari:.05});
  const kusak=(w,d,x,y,z)=>K.pah(C1,w+.035,.16,d+.035,x,y,z,null,{yari:.03,kar:false});
  const korn=(w,d,x,y,z)=>K.pah(AK,w+.17,.10,d+.17,x,y,z,null,{yari:.035});
  /* düz çatı: beyaz korkuluk, içi sahibinin renginde; karda ortası beyaz */
  const teras=(w,d,x,y,z,c)=>{ K.pah(AK,w+.17,.15,d+.17,x,y,z,null,{yari:.045,kar:false}); K.pah(c||C1,w-.02,.05,d-.02,x,y+.12,z,null,{yari:.02,kar:false,pur:.75}); if(kar) K.pah(KB,(w-.02)*.80,.07,(d-.02)*.74,x+.03,y+.14,z-.03,null,{yari:.03,kar:false,pur:.7}); };
  const dis=(c,x,y,z,s,a,q)=>K.dis(c,x,y,z,s,a,q);
  const tabela=(x,y,z,b,a)=>K.grup(x,y,z,a||0,()=>{ const tr=o.tabela||0;
    if(tr%3===1) K.pah(AK,b*2.1,b*2.1,.09,0,-b*1.05,0,null,{yari:.04}); else K.sil(AK,b*1.10,.09,0,-.045,0,[PI/2,0,0],{kar:false}); if(tr%3===1) K.pah(C1,b*1.86,b*1.86,.10,0,-b*.93,.012,null,{yari:.04,kar:false}); else if(tr%3===2){ K.sil(C1,b*.98,.11,0,-.055,.012,[PI/2,0,0],{kar:false}); K.sil(C2,b*.84,.115,0,-.0575,.016,[PI/2,0,0],{kar:false}); } else K.sil(C1,b*.98,.11,0,-.055,.012,[PI/2,0,0],{kar:false});
    dis("#ffffff",0,b*.04,.085,b*1.22,0,{isi:g?["#fff3dc",.75]:["#ffffff",.06]}); if(g) HL.push([x,y,z+.3,b*3.4,"#aef3e4"]); });
  const kapi=(x,z,w,hh)=>{ kx=x; kz=z; K.pah(AK,w+.15,hh+.10,.08,x,.12,z,null,{yari:.03}); K.pah(C2,w,hh,.09,x,.12,z+.012,null,{yari:.03,pur:.5,kar:false}); K.kutu(g?"#ffd58a":"#9fdcf4",w*.52,hh*.36,.02,x,.12+hh*.50,z+.055,null,{pur:.1,kar:false,isi:g?["#ffb04a",1.7]:["#bfeaff",.12]}); K.tomur("#ffd34d",.032,x+w*.34,.12+hh*.40,z+.08,{pur:.2,met:.4,kar:false}); K.pah("#f1e6d2",w+.34,.08,.30,x,.02,z+.18,null,{yari:.03}); if(g){ HL.push([x,.95,z+.35,1.5,"#ffbf6b"]); LK.push([x,.17,z+.75,1.25,"#ffb45c",.55]); } };
  const camKapi=(x,z,w,hh)=>{ kx=x; kz=z; K.pah(AK,w+.16,hh+.10,.09,x,.12,z,null,{yari:.03}); [-1,1].forEach(s=>K.kutu(g?"#ffd58a":"#5fc0e4",w*.46,hh,.03,x+s*w*.25,.12,z+.05,null,{pur:.08,kar:false,isi:g?["#ffb04a",1.6]:["#58c3ee",.12]})); [-.04,.04].forEach(s=>K.kutu("#ffd34d",.022,.24,.03,x+s*1.6,.42,z+.075,null,{met:.4,pur:.25,kar:false})); K.pah("#f1e6d2",w+.5,.08,.36,x,.02,z+.2,null,{yari:.03}); if(g){ HL.push([x,.9,z+.4,1.9,"#ffbf6b"]); LK.push([x,.17,z+.8,1.5,"#ffb45c",.6]); } };
  const tente=(x,y,z,w,n,c)=>{ for(let i=0;i<n;i++) K.kutu(i%2?"#ffffff":c||C2,w/n+.002,.05,.44,x-w/2+w/n*(i+.5),y,z+.19,[.46,0,0],{pur:.7,kar:false}); if(kar) K.pah(KB,w*.92,.05,.24,x,y+.095,z+.10,[.46,0,0],{yari:.02,kar:false}); };
  const cicek=(x,y,z,w,a)=>K.grup(x,y,z,a||0,()=>{ K.pah(AH,w,.12,.17,0,0,.06,null,{yari:.03}); const n=Math.max(3,Math.round(w/.15)); for(let i=0;i<n;i++){ const u=-w/2+w*(i+.5)/n; K.tomur(kar?"#cfe0ea":i%2?"#4aa651":"#6cc163",.082,u,.14,.06); if(!kar) K.tomur(["#ff6f91","#ffd34d","#ffffff","#b388ff"][i%4],.052,u+.02,.215,.08); } });
  const klima=(x,y,z,a)=>K.grup(x,y,z,a||0,()=>{ K.pah("#dfe8ea",.36,.24,.26,0,0,0,null,{yari:.03}); K.sil("#8fa3aa",.085,.02,0,.11,.13,[PI/2,0,0],{kar:false}); });
  const panel=(x,y,z,e,n)=>K.grup(x,y,z,0,()=>{ for(let i=0;i<n;i++) K.kutu("#1f4a86",.36,.03,.44,(i-(n-1)/2)*.41,0,0,[e,0,0],{pur:.12,met:.35,kar:false}); });
  const kolon=(x,z,y,hh,b)=>{ K.sil(AK,b||.055,hh,x,y,z); K.pah(AK,(b||.055)*3,.07,(b||.055)*3,x,y+hh-.06,z,null,{yari:.02}); };
  const korkuluk=(w,x,y,z)=>{ const n=Math.round(w/.17); for(let i=0;i<=n;i++) K.kutu(AK,.03,.22,.03,x-w/2+w*i/n,y,z,null,{kar:false}); K.pah(AK,w+.06,.05,.06,x,y+.21,z,null,{yari:.02}); };
  const saksi=(x,y,z,b)=>{ K.sil(C2,b*.55,b*.7,x,y,z,null,{kar:false}); K.tomur(kar?"#dbe9f0":"#4aa651",b*.85,x,y+b*1.25,z); K.tomur(kar?"#eef6fb":"#79cf63",b*.6,x+b*.2,y+b*1.85,z); };

  if(kat<=0){ /* arsa: çitli zemin, tabela, malzeme */
    K.pah(kar?"#dfeaf2":"#dcbf92",3.0,.06,2.6,0,0,-.35,null,{yari:.025}); boy=1.35; kz=.2; genis=1.0;
    [-.44,.44].forEach(x=>K.pah(AH,.09,1.02,.09,x,0,.55,null,{yari:.02})); K.pah(AK,1.36,.74,.09,0,.52,.58,null,{yari:.04}); K.pah(C1,1.22,.60,.10,0,.59,.59,null,{yari:.035,kar:false}); dis("#ffffff",0,.90,.655,.40);
    if(kat===0){ for(let i=0;i<9;i++) K.pah(i%2?"#e07a55":"#cf6845",.27,.13,.16,-1.05+(i%3)*.29,.06+Math.floor(i/3)*.135,-.75,null,{yari:.02}); [0,1,2].forEach(i=>K.pah("#d9a566",1.15,.07,.15,.75,.06+i*.075,-.95+i*.02,[0,.12*i,0],{yari:.02})); K.koni("#ff8a3d",.13,.34,1.2,.05,.35,null,{kar:false}); K.koni("#ff8a3d",.13,.34,-1.25,.05,.30,null,{kar:false});
      [[-1.42,.88],[1.42,.88],[-1.42,-1.58],[1.42,-1.58]].forEach(([x,z])=>K.pah(AH,.07,.42,.07,x,0,z,null,{yari:.02})); K.kutu("#ffc531",2.84,.03,.03,0,.32,-1.58,null,{kar:false}); K.kutu("#ffc531",.03,.03,2.46,-1.42,.32,-.35,null,{kar:false}); K.kutu("#ffc531",.03,.03,2.46,1.42,.32,-.35,null,{kar:false}); }
    tepe=[1.0,.1,-.9];
  } else if(kat===1){ /* tek odalı sevimli muayenehane */
    taban(2.8,2.2,0,z0); kutle(D1,2.2,1.14,1.6,0,.1,z0,0,1,.42,.46,2); kusak(2.2,1.6,0,.1,z0); K.besik(C1,D1,2.2,.86,1.6,0,1.22,z0); K.pah(C2,.25,.60,.25,.62,1.62,z0-.34,null,{yari:.04,kar:false}); K.pah(AK,.33,.08,.33,.62,2.2,z0-.34,null,{yari:.03});
    kapi(-.50,z0+.80,.46,.80); tente(-.50,1.02,z0+.80,.84,5); cam(.74,.50,.48,.46,z0+.80,0); cicek(.48,.29,z0+.80,.88); K.pah(AH,.08,1.18,.08,-1.52,0,.98,null,{yari:.02}); tabela(-1.52,1.38,1.02,.31); boy=2.3; tepe=[-.9,1.95,z0]; genis=1.35;
  } else if(kat===2){ /* yan kanat eklenir */
    taban(3.5,2.25,.05,z0); kutle(D1,1.9,1.14,1.65,-.68,.1,z0,0,1,.42,.46,2); kusak(1.9,1.65,-.68,.1,z0); K.besik(C1,D1,1.9,.86,1.65,-.68,1.22,z0);
    kutle(D2,1.42,.96,1.42,1.02,.1,z0+.05,0,1,.40,.42,1); kusak(1.42,1.42,1.02,.1,z0+.05); teras(1.42,1.42,1.02,1.05,z0+.05,C2); cam(.92,.52,1.02,.34,z0+.76,0); klima(1.34,1.2,z0-.25,.4);
    kapi(-1.10,z0+.825,.46,.80); tente(-1.10,1.02,z0+.825,.78,5); cam(.60,.48,-.28,.48,z0+.825,0); cicek(-.28,.31,z0+.825,.74); [-.16,.16].forEach(x=>K.sil("#9aa7ad",.03,.26,.92+x,1.18,z0+.45,null,{kar:false})); tabela(.92,1.72,z0+.47,.33); boy=2.35; tepe=[-1.45,1.9,z0]; genis=1.7;
  } else if(kat===3){ /* uzun çatı, öne bakan üçgen alınlık ve çatı pencereleri */
    taban(3.75,2.5,0,z0); kutle(D1,3.2,1.16,1.75,0,.1,z0-.05,0,2,.40,.46,4); kusak(3.2,1.75,0,.1,z0-.05); K.besik(C1,D1,3.2,1.00,1.75,0,1.24,z0-.05);
    govde(D2,1.24,1.16,.55,-.72,.1,z0+1.03); kusak(1.24,.55,-.72,.1,z0+1.03); K.besik(C1,D2,1.15,.76,1.24,-.72,1.24,z0+.80,PI/2,{tas:.18}); tabela(-.72,1.55,z0+1.40,.25);
    kapi(-.72,z0+1.305,.48,.82); K.pah(C2,1.0,.08,.42,-.72,1.04,z0+1.50,null,{yari:.03,kar:false}); [-.40,.40].forEach(x=>kolon(-.72+x,z0+1.64,.08,.96,.04)); cam(.58,.50,.42,.46,z0+.825,0); cam(.58,.50,1.16,.46,z0+.825,0); cicek(.79,.28,z0+.825,1.5);
    [.50,1.20].forEach(x=>{ K.pah(D1,.46,.40,.42,x,1.52,z0+.48,null,{yari:.03,kar:false}); K.besik(C1,D1,.42,.22,.46,x,1.90,z0+.48,PI/2,{tas:.1}); cam(.26,.26,x,1.58,z0+.69,0,1); }); K.pah(C2,.26,.60,.26,-.2,1.95,z0-.52,null,{yari:.04,kar:false}); boy=2.6; tepe=[1.55,2.1,z0-.05]; genis=1.75;
  } else if(kat===4){ /* ikinci kat, kırma çatı, su kulesi ve güneş paneli */
    const x=-.30; taban(3.8,2.4,0,z0); kutle(D2,2.8,1.0,1.8,x,.1,z0,0,2,.40,.46,3); kusak(2.8,1.8,x,.1,z0); korn(2.8,1.8,x,1.08,z0); kutle(D1,2.5,.94,1.62,x,1.18,z0,3,2,.42,.46,3); korn(2.5,1.62,x,2.10,z0); K.kirma(C1,2.5,.82,1.62,x,2.18,z0,.42);
    kapi(x,z0+.90,.48,.80); tente(x,1.0,z0+.90,.86,5); cam(.62,.46,x-.92,.40,z0+.90,0); cam(.62,.46,x+.92,.40,z0+.90,0); cicek(x-.92,.22,z0+.90,.76); cicek(x+.92,.22,z0+.90,.76); if(!kar) panel(x,2.62,z0+.64,.70,3);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>K.sil("#8d99a0",.035,1.70,1.52+a*.24,.05,z0-.35+b*.24,null,{kar:false})); K.sil(C2,.40,.62,1.52,1.72,z0-.35,null,{kar:false}); K.sil(AK,.415,.07,1.52,1.98,z0-.35,null,{kar:false}); K.koni(kar?KB:C1,.47,.26,1.52,2.34,z0-.35); tabela(x,1.62,z0+.84,.24); boy=3.15; tepe=[x-1.0,2.45,z0]; genis=1.8;
  } else if(kat===5){ /* yanında kubbeli röntgen birimi */
    const x=-.62; taban(3.9,2.45,0,z0); kutle(D2,2.45,1.0,1.8,x,.1,z0,0,2,.40,.46,3); kusak(2.45,1.8,x,.1,z0); korn(2.45,1.8,x,1.08,z0); kutle(D1,2.2,.94,1.62,x,1.18,z0,3,2,.40,.46,3); korn(2.2,1.62,x,2.10,z0); K.kirma(C1,2.2,.82,1.62,x,2.18,z0,.40);
    kapi(x-.02,z0+.90,.48,.80); tente(x,1.0,z0+.90,.86,5); cam(.52,.46,x-.80,.40,z0+.90,0); cam(.52,.46,x+.80,.40,z0+.90,0); tabela(x,1.62,z0+.84,.24);
    const d=1.22,dz=z0+.12; K.sil("#eef3f6",.80,1.12,d,.1,dz); K.sil(C1,.815,.16,d,.1,dz,null,{kar:false}); K.sil("#ffc531",.815,.14,d,.78,dz,null,{kar:false}); K.sil(AK,.87,.09,d,1.18,dz); K.kure(C1,.78,.60,.78,d,1.24,dz,{kar:false,pur:.45}); if(kar) K.kure(KB,.64,.30,.64,d,1.60,dz,{kar:false}); K.minik("#ffd34d",.07,d,1.88,dz,{met:.35,pur:.25,kar:false});
    K.sil("#ffc531",.24,.05,d,.40,dz+.79,[PI/2,0,0],{kar:false}); for(let i=0;i<3;i++){ const a=i/3*TAU+PI/2; K.tomur("#2b2f36",.062,d+Math.cos(a)*.125,.425+Math.sin(a)*.125,dz+.825,{kar:false}); } K.tomur("#2b2f36",.035,d,.425,dz+.83,{kar:false}); boy=3.15; tepe=[x-.9,2.45,z0]; genis=1.85;
  } else if(kat===6){ /* L biçimi: öne çıkan kanat ve balkon */
    taban(3.95,3.0,0,z0+.2); kutle(D2,2.45,1.0,1.65,.68,.1,z0-.15,0,1,.40,.46,3); kusak(2.45,1.65,.68,.1,z0-.15); korn(2.45,1.65,.68,1.08,z0-.15); kutle(D1,2.35,.94,1.55,.68,1.18,z0-.15,0,1,.40,.46,3); korn(2.35,1.55,.68,2.10,z0-.15); K.kirma(C1,2.35,.80,1.55,.68,2.18,z0-.15,.45);
    kutle(D1,1.42,1.0,2.45,-1.18,.1,z0+.20,0,3,.40,.46,1); kusak(1.42,2.45,-1.18,.1,z0+.20); korn(1.42,2.45,-1.18,1.08,z0+.20); kutle(D2,1.36,.94,2.35,-1.18,1.18,z0+.20,0,3,.40,.46,1); K.besik(C1,D2,2.35,.76,1.36,-1.18,2.14,z0+.20,PI/2); cam(.74,.50,-1.18,.38,z0+1.425,0); cam(.62,.48,-1.18,1.42,z0+1.375,0); tabela(-1.18,2.42,z0+1.42,.21); cicek(-1.18,.2,z0+1.43,.9);
    K.pah(AK,2.05,.10,.62,.62,1.10,z0+.95,null,{yari:.035}); korkuluk(1.95,.62,1.18,z0+1.20); [-.86,.86].forEach(x=>kolon(.62+x,z0+1.16,.08,1.04,.05)); [-.55,.10,.75].forEach(x=>cam(.40,.62,.68+x,1.26,z0+.625,0)); kapi(.55,z0+.675,.50,.80); cam(.46,.46,1.42,.40,z0+.675,0); saksi(1.45,1.2,z0+.95,.12); saksi(-.18,1.2,z0+.95,.12); boy=3.2; tepe=[1.55,2.45,z0-.15]; kz=z0+1.2; genis=1.9;
  } else if(kat===7){ /* üç kat, yeşil çatı terası, dikey tabela duvarı */
    taban(3.95,2.65,0,z0); kutle(D2,3.5,1.0,2.1,0,.1,z0,0,2,.42,.46,4); kusak(3.5,2.1,0,.1,z0); teras(3.5,2.1,0,1.08,z0); kutle(D1,2.7,.92,1.75,.34,1.24,z0-.08,3,2,.42,.46,3); korn(2.7,1.75,.34,2.14,z0-.08); kutle(D1,2.7,.92,1.75,.34,2.24,z0-.08,3,2,.42,.46,3); teras(2.7,1.75,.34,3.14,z0-.08,kar?C1:"#7cc765");
    K.pah(C1,.24,3.10,1.15,-1.12,.1,z0+.05,null,{yari:.05,kar:false}); tabela(-1.12,3.42,z0+.35,.36); K.pah(C1,.24,.5,.5,-1.12,3.0,z0+.30,null,{yari:.05,kar:false});
    camKapi(-.30,z0+1.05,.80,.82); K.pah(C2,1.3,.09,.60,-.30,1.02,z0+1.28,null,{yari:.03,kar:false}); cam(.80,.52,.98,.36,z0+1.05,0); cam(.42,.50,-1.36,.36,z0+1.05,0); cicek(.98,.16,z0+1.06,1.0);
    [[-.55,-.45],[.55,-.45],[-.55,.35],[.55,.35]].forEach(([a,b])=>K.kutu(AH,.06,.62,.06,.65+a,3.3,z0-.05+b,null,{kar:false})); for(let i=0;i<6;i++) K.kutu(AH,1.34,.045,.07,.65,3.90,z0-.56+i*.19,null,{kar:true}); saksi(-.62,3.28,z0+.45,.15); saksi(-.62,3.28,z0-.55,.15); saksi(1.42,1.22,z0+.92,.12); boy=4.05; tepe=[1.5,3.3,z0-.75]; genis=1.95;
  } else if(kat===8){ /* cam merdiven kulesi */
    taban(4.0,2.7,0,z0); kutle(D2,3.1,1.0,2.1,.35,.1,z0,0,2,.42,.46,4); kusak(3.1,2.1,.35,.1,z0); korn(3.1,2.1,.35,1.08,z0); [1.18,2.18].forEach((y,i)=>{ kutle(i?D1:D1,2.9,.92,1.9,.40,y,z0-.04,3,2,.44,.46,4); i?teras(2.9,1.9,.40,y+.92,z0-.04):korn(2.9,1.9,.40,y+.90,z0-.04); });
    const kxx=-1.32,kzz=z0+.42; K.sil(g?"#ffd58a":"#63c3e6",.52,3.55,kxx,.10,kzz,null,{pur:.08,kar:false,isi:g?["#ffb04a",.9]:["#58c3ee",.12]}); for(let i=0;i<10;i++){ const a=i/10*TAU; K.kutu(AK,.035,3.55,.035,kxx+Math.cos(a)*.525,.10,kzz+Math.sin(a)*.525,null,{kar:false}); } for(let i=0;i<5;i++) K.sil(i%2?C1:AK,.565,.09,kxx,.10+i*.87,kzz,null,{kar:false}); K.kule(C1,.70,.86,kxx,3.66,kzz); if(g) HL.push([kxx,2.4,kzz+.6,3.2,"#ffc06a"]);
    camKapi(.10,z0+1.05,.84,.82); K.pah(C2,1.5,.09,.64,.10,1.02,z0+1.30,null,{yari:.03,kar:false}); [-.62,.62].forEach(x=>kolon(.10+x,z0+1.52,.08,.95,.035)); cam(.74,.52,1.34,.36,z0+1.05,0); cicek(1.34,.16,z0+1.06,.9); klima(1.2,3.24,z0-.45,.2); klima(.75,3.24,z0-.5,0); if(!kar) panel(.35,3.42,z0+.35,.35,3); tabela(.40,2.62,z0+.93,.27); boy=4.6; tepe=[1.6,3.25,z0+.6]; genis=2.0;
  } else if(kat===9){ /* simetrik diş hastanesi: sütunlu giriş, iki kanat, çatı tabelası */
    taban(4.15,2.8,0,z0); [-1,1].forEach(s=>{ kutle(D2,1.15,1.0,1.95,s*1.42,.1,z0,1,2,.46,.48,1); kusak(1.15,1.95,s*1.42,.1,z0); korn(1.15,1.95,s*1.42,1.08,z0); kutle(D1,1.10,.92,1.85,s*1.42,1.18,z0,1,2,.46,.48,1); teras(1.10,1.85,s*1.42,2.10,z0); saksi(s*1.42,2.26,z0+.55,.17); });
    kutle(D1,1.9,3.02,2.0,0,.1,z0+.06,0,0,.4,.46,0); kusak(1.9,2.0,0,.1,z0+.06); [1.10,2.10].forEach(y=>{ korn(1.9,2.0,0,y,z0+.06); [-.58,0,.58].forEach(x=>{ cam(.36,.52,x,y+.28,z0+1.06,0); cam(.36,.52,x,y+.28,z0-.94,PI,1); }); }); teras(1.9,2.0,0,3.12,z0+.06);
    camKapi(0,z0+1.06,.86,.80); [-.72,-.40,.40,.72].forEach(x=>kolon(x,z0+1.56,.08,1.02,.055)); K.pah(AK,1.85,.12,.72,0,1.08,z0+1.32,null,{yari:.04}); K.besik(C1,D1,.70,.44,1.75,0,1.20,z0+1.32,PI/2,{tas:.10}); [0,1,2].forEach(i=>K.pah("#f1e6d2",1.9+i*.2,.06,.24,0,.10-i*.035,z0+1.80+i*.15,null,{yari:.02}));
    [-.52,.52].forEach(x=>K.sil("#8d99a0",.035,.50,x,3.26,z0+.55,null,{kar:false})); K.pah(AK,1.72,.62,.12,0,3.62,z0+.56,null,{yari:.05}); K.pah(C1,1.58,.48,.13,0,3.69,z0+.57,null,{yari:.04,kar:false}); dis("#ffffff",-.52,3.94,z0+.65,.36,0,{isi:g?["#fff3dc",.9]:null}); [0,1,2].forEach(i=>K.kutu("#ffffff",.62-i*.12,.055,.02,.22-(i*.06),4.03-i*.11,z0+.65,null,{kar:false,isi:g?["#fff3dc",.9]:null})); if(g) HL.push([0,3.9,z0+.9,3.4,"#bff5e8"]); boy=4.5; tepe=[0,3.3,z0-.6]; genis=2.05;
  } else if(kat===10){ /* dental merkez: dört kat, cam blok, helikopter pisti */
    taban(4.2,2.9,0,z0); kutle(D2,4.0,1.0,2.4,0,.1,z0,0,2,.44,.48,5); kusak(4.0,2.4,0,.1,z0); teras(4.0,2.4,0,1.08,z0); [1.24,2.20,3.16].forEach((y,i)=>{ kutle(i===1?D2:D1,2.45,.88,1.85,.70,y,z0-.18,3,2,.42,.46,3); i===2?teras(2.45,1.85,.70,y+.88,z0-.18):korn(2.45,1.85,.70,y+.86,z0-.18); });
    const cx=-1.10,cz=z0+.10; K.pah(g?"#ffcf80":"#4aaed8",1.05,4.35,1.30,cx,.1,cz,null,{yari:.05,pur:.07,kar:false,isi:g?["#ffa93f",.62]:["#58c3ee",.12]}); for(let i=0;i<=9;i++) K.kutu(AK,1.10,.045,1.35,cx,.55+i*.42,cz,null,{kar:false}); [-.27,.27].forEach(x=>{ K.kutu(AK,.035,4.3,1.35,cx+x,.12,cz,null,{kar:false}); }); K.kutu(AK,1.10,4.3,.035,cx,.12,cz,null,{kar:false}); K.pah(C1,1.22,.16,1.46,cx,4.42,cz,null,{yari:.05,kar:false}); if(kar) K.pah(KB,.95,.07,1.15,cx,4.56,cz,null,{yari:.03,kar:false}); tabela(cx,4.98,cz+.2,.40); [-.18,.18].forEach(x=>K.sil("#8d99a0",.03,.2,cx+x,4.55,cz+.2,null,{kar:false})); if(g) HL.push([cx,2.6,cz+.9,4.0,"#ffbe66"]);
    K.sil(AK,.66,.08,1.05,4.18,z0-.25); K.daire("#4b5a68",.58,1.05,4.265,z0-.25,{kar:false}); K.halka("#ffffff",.47,.03,1.05,4.27,z0-.25,[PI/2,0,0],{kar:false}); K.serit("#ffc531",.09,.46,.92,4.275,z0-.25,0,{kar:false}); K.serit("#ffc531",.09,.46,1.18,4.275,z0-.25,0,{kar:false}); K.serit("#ffc531",.26,.09,1.05,4.275,z0-.25,0,{kar:false});
    camKapi(.55,z0+1.20,1.0,.84); K.pah(C2,1.8,.10,.70,.55,1.02,z0+1.48,null,{yari:.04,kar:false}); [-.76,.76].forEach(x=>kolon(.55+x,z0+1.74,.08,.95,.04)); cam(.50,.54,1.62,.34,z0+1.20,0); cam(.60,.54,-.62,.34,z0+1.20,0); saksi(-1.72,1.22,z0+.95,.14); saksi(1.82,1.22,z0+.95,.14); saksi(.0,1.22,z0+1.0,.12); boy=5.4; tepe=[1.75,4.2,z0+.5]; genis=2.05;
  } else { /* şehrin simgesi: basamaklı kule, köşe kuleleri, altın diş */
    taban(4.3,3.1,0,z0); kutle(D2,4.0,1.0,2.7,0,.1,z0,0,3,.42,.50,6); kusak(4.0,2.7,0,.1,z0); teras(4.0,2.7,0,1.08,z0); [[3.0,2.1,1.24,3],[2.45,1.75,2.20,3],[1.95,1.42,3.16,3]].forEach(([w,d,y,n],i)=>{ kutle(i%2?D2:D1,w,.88,d,0,y,z0-.08,n,2,.40,.48,n); teras(w,d,0,y+.86,z0-.08,i===1?C2:C1); [-1,1].forEach(s=>K.pah(C1,.12,.92,.12,s*(w/2-.02),y-.02,z0-.08+d/2,null,{yari:.03,kar:false})); });
    K.sil(D1,.62,.55,0,4.14,z0-.08); for(let i=0;i<8;i++){ const a=i/8*TAU; kolon(Math.cos(a)*.66,z0-.08+Math.sin(a)*.66,4.14,.56,.035); } K.sil(AK,.78,.10,0,4.68,z0-.08); K.sil("#ffd34d",.62,.10,0,4.76,z0-.08,null,{met:.35,pur:.28,kar:false}); K.ciz(disKure(uz),"#ffd04a",[0,5.62,z0-.08],[.82,.82,.82],null,{pur:.22,met:.30,kar:false,isi:["#ffb52e",g?.85:.14]}); if(g){ HL.push([0,5.6,z0+.3,5.2,"#ffd36b"]); }
    [[-1.72,1.12],[1.72,1.12],[-1.72,-1.12],[1.72,-1.12]].forEach(([x,z])=>{ K.sil(D1,.30,1.75,x,.1,z0+z); K.sil(C2,.315,.12,x,1.18,z0+z,null,{kar:false}); K.kule(C1,.42,.62,x,1.82,z0+z); if(z>0) cam(.18,.30,x,1.38,z0+z+.27,0,1); });
    camKapi(0,z0+1.35,1.1,.84); [-.92,-.50,.50,.92].forEach(x=>kolon(x,z0+1.84,.08,1.0,.055)); K.pah(AK,2.2,.12,.72,0,1.06,z0+1.62,null,{yari:.04}); K.besik(C1,D1,.70,.46,2.05,0,1.18,z0+1.62,PI/2,{tas:.10}); [0,1,2].forEach(i=>K.pah("#f1e6d2",2.3+i*.22,.06,.22,0,.10-i*.035,z0+2.06+i*.14,null,{yari:.02})); K.kutu("#e5484d",.62,.012,.95,0,.135,z0+2.22,null,{kar:false}); cam(.46,.52,-1.15,.34,z0+1.35,0); cam(.46,.52,1.15,.34,z0+1.35,0); [-1,1].forEach(s=>saksi(s*1.25,1.22,z0+1.05,.14)); boy=6.75; tepe=[1.05,4.1,z0+.4]; genis=2.1;
  }

  /* bahçe: arsa büyüdükçe zenginleşir */
  const ar=o.arsa==null?1:o.arsa, oz=2.12;
  if(kat>0){
    const y=.115, u0=kz+.36, yol=kar?"#dfe6ea":"#f3e3c6"; for(let z=u0;z<oz;z+=.27) K.pah(yol,Math.min(.72,genis*.5),.03,.22,kx+(r()-.5)*.03,y-.012,z+.08,null,{yari:.012,kar:false});
    const cit=(x0,x1)=>{ const w=x1-x0; if(w>.3) K.pah(kar?"#9fc0b8":"#4f9d58",w,.24,.20,(x0+x1)/2,.08,oz-.12,null,{yari:.07,pur:.95}); }; cit(-2.02,kx-.55); cit(kx+.55,2.02);
    [-1,1].forEach(s=>{ const x=kx+s*.50; K.pah(AK,.14,.42,.14,x,.06,oz-.12,null,{yari:.03}); K.tomur(g?"#ffe2a0":"#fff3cf",.085,x,.55,oz-.12,{kar:false,isi:g?["#ffbe5c",2.4]:null}); if(g) HL.push([x,.56,oz-.12,.85,"#ffc56b"]); });
    const bos=[[-1.75,1.55],[1.75,1.55],[-1.80,-1.92],[1.80,-1.92],[1.15,1.75],[-1.15,1.75]].filter(([x])=>Math.abs(x-kx)>.75), n=Math.min(bos.length,1+Math.min(4,ar));
    for(let i=0;i<n;i++){ const [x,z]=bos[i]; if(kat>=9&&z<0) continue; if(kat===6&&x<-1&&z>0&&z<1.6) continue; AG.push({x,z,s:.42+r()*.14}); }
    if(!kar) for(let i=0;i<5+ar*2;i++){ const s=i%2?1:-1, x=kx+s*(.62+r()*.9), z=oz-.38-r()*.25; if(Math.abs(x)<1.95) K.tomur(["#ff6f91","#ffd34d","#ffffff","#b388ff","#ff8f5a"][i%5],.055,x,.17,z); }
    if(ar>=2&&kat<10){ const s=kx>0?-1:1, x=s*1.55, z=1.42; K.grup(x,.09,z,PI/2,()=>{ K.pah("#ffffff",.72,.24,.36,0,.07,0,null,{yari:.05,pur:.4}); K.pah("#ffffff",.42,.20,.33,-.12,.28,0,null,{yari:.05,pur:.4}); K.kutu("#2f5f86",.30,.13,.335,-.10,.31,0,null,{pur:.1,kar:false}); K.kutu("#e5484d",.73,.05,.365,0,.16,0,null,{kar:false}); K.tomur("#ff4d4d",.05,-.12,.50,0,{kar:false,isi:g?["#ff3b3b",2]:null}); [[-.22,.17],[.22,.17],[-.22,-.17],[.22,-.17]].forEach(([a,b])=>K.ciz(silGeo(8),"#2b2f36",[a,.075,b],[.075,.06,.075],[PI/2,0,0],{kar:false})); }); }
    if(ar>=3){ const x=kx>.4?-.95:kx<-.4?.95:-1.2; K.grup(x,.09,1.55,0,()=>{ K.sil("#e9dcc6",.30,.12,0,0,0); K.sil(kar?"#cfe6f3":"#58c3ee",.24,.02,0,.115,0,null,{pur:.08,kar:false}); K.sil("#e9dcc6",.05,.28,0,.1,0); K.sil("#e9dcc6",.13,.05,0,.36,0); }); }
  }
  const m=K.bitir(); m.name="bina"+kat; return {m,boy,tepe,on:[kx,0,oz],hale:HL,leke:LK,agac:AG,tac:boy};
}
/* taç ve madalyalar: haftanın ilk üçü */
function odulYap(sira){
  const K=kalem(false), G=[["#ffc62e","#ff5d73"],["#dfe7ee","#5b8def"],["#e59a5b","#2bb3a3"]][sira-1], q={met:.42,pur:.24,kar:false,isi:[G[0],.16]};
  if(sira===1){ K.ciz(geo("tacb",()=>new T.CylinderGeometry(.50,.42,.24,24,1,true)),G[0],[0,.12,0],[1,1,1],null,q); K.halka(G[0],.43,.05,0,.02,0,[PI/2,0,0],q); K.halka(G[0],.50,.035,0,.24,0,[PI/2,0,0],q); for(let i=0;i<6;i++){ const a=i/6*TAU; K.ciz(geo("tacu",()=>{ const g=new T.ConeGeometry(.17,.42,4); g.translate(0,.21,0); return g; }),G[0],[Math.cos(a)*.485,.20,Math.sin(a)*.485],[1,1,.42],[0,-a+PI/2,0],q); K.minik(i%2?G[1]:"#4dc9ff",.062,Math.cos(a)*.485,.66,Math.sin(a)*.485,{pur:.18,kar:false}); K.minik(G[1],.045,Math.cos(a+TAU/12)*.485,.12,Math.sin(a+TAU/12)*.485,{pur:.18,kar:false}); } K.sil("#d83a56",.40,.18,0,.06,0,null,{pur:.8,kar:false}); }
  else { [-1,1].forEach(s=>K.kutu(G[1],.17,.52,.05,s*.13,.42,0,[0,0,s*.30],{pur:.7,kar:false})); K.sil(G[0],.40,.13,0,.10,0,[PI/2,0,0],q); K.halka(G[0],.39,.055,0,.165,.05,null,q); if(sira===2) K.ciz(geo("madn2",()=>{ const s=new T.Shape(); for(let i=0;i<10;i++){ const a=i/10*TAU+PI/2,b=i%2?.42:1; i?s.lineTo(Math.cos(a)*b,Math.sin(a)*b):s.moveTo(b*Math.cos(a),b*Math.sin(a)); } s.closePath(); return new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false}); }),"#ffffff",[0,.165,.04],[.21,.21,.21],null,{pur:.3,kar:false}); else K.dis("#ffffff",0,.17,.09,.40,0,{pur:.3}); }
  const m=K.bitir(true); m.castShadow=false; return m;
}
/* direk + rüzgârda dalgalanan bayrak */
function bayrakYap(renk,boy){
  const K=kalem(false), g=new T.PlaneGeometry(.95,.58,9,4); g.translate(.475,0,0); K.sil("#ffffff",.035,boy,0,0,0,null,{pur:.35}); K.minik("#ffd34d",.075,0,boy+.03,0,{met:.35,pur:.25});
  K.ciz(g,renk,[.02,boy-.36,0],[1,1,1],null,{pur:.75,ruz:v=>clamp(v.x*.42,0,.42)}); K.ciz(geo("bdis",()=>{ const q=disGeo().clone(); q.scale(1,1,.2); return q; }),"#ffffff",[.44,boy-.36,.02],[.36,.36,.36],null,{pur:.5,ruz:.17}); K.ciz(geo("bdis",()=>null),"#ffffff",[.44,boy-.36,-.02],[.36,.36,.36],null,{pur:.5,ruz:.17});
  const m=K.bitir(true); return m;
}

/* ------------------------------------------------------------------ */
/* 3) YERLEŞİM: ana şehir                                              */
/* ------------------------------------------------------------------ */
const HC=6, KD=4.66;                       // hücre aralığı, kaldırım karesi
/* yuvarlak köşeli yatay levha (altı yazılmaz); ic=[en,boy,yarıçap] verilirse ortası boş halka olur */
const yuvNok=(w,d,r,n)=>{ const L=[],X=w/2-r,Z=d/2-r; [[X,Z],[-X,Z],[-X,-Z],[X,-Z]].forEach(([x,z],q)=>{ for(let i=0;i<=n;i++){ const a=(q+i/n)*PI/2,c=Math.cos(a),s=Math.sin(a); L.push([x+c*r,z+s*r,c,s]); } }); return L; };
const levha=(w,d,r,hh,ic)=>geo("lv"+[w,d,r,hh,ic||""].join(),()=>{ r=Math.min(r,w/2,d/2); const n=r<.5?3:r<1.4?5:8, A1=yuvNok(w,d,r,n), B1=ic?yuvNok(ic[0],ic[1],ic[2],n):null, m=A1.length, P=[],N=[],I=[], v=(p,y,k)=>{ P.push(p[0],y,p[1]); k? N.push(p[2]*k,0,p[3]*k) : N.push(0,1,0); return P.length/3-1; };
  const u=A1.map(p=>v(p,hh,0)); if(B1){ const q=B1.map(p=>v(p,hh,0)); for(let i=0;i<m;i++){ const j=(i+1)%m; I.push(u[i],q[i],u[j],u[j],q[i],q[j]); } } else for(let i=1;i<m-1;i++) I.push(u[0],u[i+1],u[i]);
  const yan=(L,k)=>{ const a=L.map(p=>v(p,0,k)), b=L.map(p=>v(p,hh,k)); for(let i=0;i<m;i++){ const j=(i+1)%m; k>0? I.push(a[i],b[i],a[j],a[j],b[i],b[j]) : I.push(a[i],a[j],b[i],a[j],b[j],b[i]); } }; yan(A1,1); if(B1) yan(B1,-1);
  const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(P,3)); g.setAttribute("normal",new T.Float32BufferAttribute(N,3)); g.setIndex(I); return g; });
/* yuvarlak köşeli dikdörtgen çevresinde yürüyen/süren yol. s=1: üst kenarda +x'e doğru */
function dongu(hx,hz,r,s,cx,cz){
  cx=cx||0; cz=cz||0; r=Math.min(r,hx-.01,hz-.01); const a=2*(hx-r),b=2*(hz-r),k=PI/2*r,L=2*(a+b)+4*k, X=hx-r,Z=hz-r;
  return {L, at(u,o){ u=((u%L)+L)%L; if(s<0) u=L-u; let x,z,y;
    const kose=(q,ux,uz,y0)=>{ const t=q/r; x=ux+Math.cos(y0+t)*r; z=uz+Math.sin(y0+t)*r; y=y0+t+PI/2; };
    if(u<a){ x=-X+u; z=-hz; y=0; } else if((u-=a)<k) kose(u,X,-Z,-PI/2); else if((u-=k)<b){ x=hx; z=-Z+u; y=PI/2; } else if((u-=b)<k) kose(u,X,Z,0);
    else if((u-=k)<a){ x=X-u; z=hz; y=PI; } else if((u-=a)<k) kose(u,-X,Z,PI/2); else if((u-=k)<b){ x=-hx; z=Z-u; y=PI*1.5; } else kose(u-b,-X,-Z,PI);
    o.x=cx+x; o.z=cz+z; o.a=-(s<0?y+PI:y); return o; }};
}
const IZGARA=[[4,4],[5,4],[5,5],[6,5],[6,6],[7,6],[7,7],[8,7],[8,8],[9,8],[9,9],[10,9],[10,10],[11,11],[12,12]];
const orta=n=>n%2?3:6;                     // meydanın yarı eni (yol ekseninde)
function izgaraSec(n){ for(const [a,b] of IZGARA){ if(a*b-(a%2?1:2)*(b%2?1:2)>=n+2) return [a,b]; } return [12,12]; }
const karma=s=>{ let q=7; s=String(s); for(let i=0;i<s.length;i++) q=(q*31+s.charCodeAt(i))>>>0; return q; };
/* bir öğrencinin binasının görünüşü: kademe, renk, tema, arsa */
function gorunus(e){ const s=e.snap||{}, fx=s.fx||{}, ar=Number(s.land); return {kat: !(ar>=0)? -1 : clamp(Math.round(Number(s.build)||0),0,11), renk:fx.ac||e.hue||"#26a69a", tema:fx.th||"", arsa:ar>=0?ar:0, tohum:karma(e.id)%997, tabela:karma(e.id+"t")%3}; }
/* haftanın ilk üçü meydanın çevresine, sonra XP sırası; kalan yerler boş arsa */
function anaSehir(list){
  { const var_=new Set(); list=list.slice().sort((a,b)=>(a.bot?1:0)-(b.bot?1:0)).filter(e=>e&&!var_.has(e.id)&&var_.add(e.id)); }   // aynı kişi iki kez gelirse gerçek kayıt kalır
  const hafta=list.filter(e=>e.weekPts>0).sort((a,b)=>b.weekPts-a.weekPts).slice(0,3); list.forEach(e=>{ e.sira=0; }); hafta.forEach((e,i)=>{ e.sira=i+1; });
  const xp=list.slice().sort((a,b)=>b.xp-a.xp); xp.forEach((e,i)=>{ e.xpSira=i+1; });
  const [gx,gz]=izgaraSec(list.length), pX=orta(gx), pZ=orta(gz), X=gx*3, Z=gz*3, hucre=[];
  for(let i=0;i<gx;i++) for(let j=0;j<gz;j++){ const x=(i-(gx-1)/2)*HC, z=(j-(gz-1)/2)*HC; if(Math.abs(x)<pX&&Math.abs(z)<pZ) continue; const dx=Math.max(0,Math.abs(x)-pX), dz=Math.max(0,Math.abs(z)-pZ); hucre.push({x,z,u:Math.hypot(x,z)+Math.hypot(dx,dz)*.6+(x+z)*.012}); }
  hucre.sort((a,b)=>a.u-b.u);
  const sirali=hafta.concat(xp.filter(e=>!e.sira)), bi=sirali.findIndex(e=>e.me); if(bi>=hucre.length) sirali.splice(hucre.length-1,0,sirali.splice(bi,1)[0]);
  const arsalar=hucre.map((c,k)=>{ const e=sirali[k]||null, yan=Math.abs(c.z)<pZ&&Math.abs(c.x)>pX, a=yan?PI/2:0;
    return Object.assign({id:e?e.id:"bos"+k,tur:e?"bina":"bos",e,x:c.x,z:c.z,a,k,sira:e?e.sira:0,ben:!!(e&&e.me)}, e?gorunus(e):{kat:-2}); });
  const hx=X+4.6, hz=Z+4.6, iz=-Z*.42, S={ id:"ana", gx,gz,pX,pZ,X,Z, arsalar, kiyi:[0,0,hx,hz,6.4,.75], sinir:[X+5.5,Z+4.5], cap:Math.hypot(X,Z), b:pX>4&&pZ>4?1:.60,
    iskele:[hx+1.2,iz], dolap:[hx+3.7,iz-4.9], fener:[-hx-5.4,-hz+3.2,.86,.7], gemi:[hx+6.6,iz+1.62], yaw:.62 };
  S.ek=[[S.fener[0],S.fener[1],2.75*S.fener[2]],[-hx-4.4,Z*.55,1.0],[X*.35,hz+6.2,.95],[hx+7.8,Z*.62,1.1],[-X*.5,-hz-6.4,1.0]];
  S.noktalar=[ {id:"meydan",x:0,z:0,y:S.b>.9?3.55:2.45,kutu:[0,0,pX-1.1,pZ-1.1,2.4]}, {id:"iskele",x:S.gemi[0],z:S.gemi[1],y:2.35,kutu:[hx+4.6,iz+.6,4.6,2.3,1.9]}, {id:"dolap",x:S.dolap[0],z:S.dolap[1],y:6.3,kutu:[S.dolap[0],S.dolap[1],2.7,2.7,5.8]} ];
  S.dolu=(x,z)=>Math.abs(x)<X+2.15&&Math.abs(z)<Z+2.15||x>X&&Math.abs(z-iz)<1.3;
  S.kur=C=>{ yerYap(C,S); meydanYap(C,S); iskeleYap(C,S); parkYap(C,S); kiyiSus(C,S); };
  S.trafik=C=>{ const kos=(x,z,r)=>({a:[x-.30,z-.30,r,1],b:[x+.30,z+.30,r+.3,-1]}), L=[]; const i1=kos(pX,pZ,.75), d1=kos(X,Z,1.55), n=C.kad>=1?1:0; const ekle=(q,adet,hiz)=>{ for(let i=0;i<adet;i++) L.push({y:q,f:i/adet,hiz}); };
    ekle(i1.a,2+n,1.35); ekle(i1.b,2,1.25); ekle(d1.a,Math.round((X+Z)/9)+n,1.75); ekle(d1.b,Math.round((X+Z)/10)+n,1.6); return L; };
  S.yayalar=C=>{ const L=[], q=C.kad>=2?1:.6; const ekle=(y,n,v)=>{ for(let i=0;i<n;i++) L.push({y,f:(i+.35*((L.length*7)%3))/n,hiz:v*(.8+((L.length*37)%10)*.045)}); }; ekle([pX-.98,pZ-.98,.9,1],Math.round(5*q),.42); ekle([pX-1.25,pZ-1.25,.9,-1],Math.round(4*q),.38); ekle([X+1.35,Z+1.35,2.3,1],Math.min(14,Math.round((X+Z)*.34*q)),.45); ekle([X+1.75,Z+1.75,2.6,-1],Math.min(11,Math.round((X+Z)*.26*q)),.40); const ad=Math.max(2,Math.ceil(arsalar.length/14)); arsalar.forEach((p,i)=>{ if(i%ad===0) ekle([2.24,2.24,.4,i%4?1:-1,p.x,p.z],1,.36); }); return L; };
  return S;
}
/* yollar, kaldırımlar, sahil yolu, sokak lambaları */
function yerYap(C,S){
  const {Y,K,kis,gece}=C,{gx,gz,pX,pZ,X,Z}=S, asf=kis?"#8b98a6":gece?"#4c5a70":"#76838f", kal=kis?"#e6ebf0":"#efe3cd", cizgi="#fffaf0", N={kar:false,pur:.92};
  Y.ciz(levha(2*X+1.36,2*Z+1.36,2.0,.05),asf,[0,-.03,0],[1,1,1],null,N);
  Y.ciz(levha(2*X+3.96,2*Z+3.96,3.1,.09,[2*X+1.36,2*Z+1.36,2.0]),kis?"#ecdfc9":"#f2d9b0",[0,0,0],[1,1,1],null,N); Y.ciz(levha(2*X+1.60,2*Z+1.60,2.1,.105,[2*X+1.36,2*Z+1.36,2.0]),"#fffaf0",[0,0,0],[1,1,1],null,N); Y.ciz(levha(2*X+4.10,2*Z+4.10,3.15,.12,[2*X+3.84,2*Z+3.84,3.05]),"#fff4dc",[0,0,0],[1,1,1],null,N);
  for(let i=0,n=Math.round((X+Z)*1.9);i<n;i++){ const o={}; dongu(X+1.34,Z+1.34,2.4,1).at(i/n*dongu(X+1.34,Z+1.34,2.4,1).L,o); Y.serit(kis?"#d9c8ad":"#e3c391",.035,1.05,o.x,.094,o.z,o.a,N); }
  S.arsalar.forEach(p=>{ const Y=C.par(p.x,p.z).Y; Y.ciz(levha(KD,KD,.5,.10),kal,[p.x,0,p.z],[1,1,1],null,N); Y.ciz(levha(KD+.10,KD+.10,.54,.07),"#fffaf0",[p.x,0,p.z],[1,1,1],null,N); Y.ciz(levha(4.14,4.14,.34,.115),C.P.cim2,[p.x,0,p.z],[1,1,1],null,{kar:kis,pur:.95}); });
  /* şeritler ve yaya geçitleri */
  const parca=(x,z,dik)=>{ const Y=C.par(x,z).Y; for(let k=0;k<4;k++){ const u=-1.62+k*1.08; dik? Y.serit(cizgi,.075,.54,x,.0235,z+u,0,N) : Y.serit(cizgi,.54,.075,x+u,.0235,z,0,N); } };
  const gecit=(x,z,dik)=>{ const Y=C.par(x,z).Y; for(let k=0;k<5;k++){ const u=-.46+k*.23; dik? Y.serit(cizgi,.13,.50,x+u,.0245,z,0,N) : Y.serit(cizgi,.50,.13,x,.0245,z+u,0,N); } };
  for(let i=0;i<=gx;i++) for(let j=0;j<gz;j++){ const x=(i-gx/2)*HC,z=(j-(gz-1)/2)*HC; if(Math.abs(x)<pX-.1&&Math.abs(z)<pZ) continue; parca(x,z,true); if((i*5+j*3)%4===0||Math.abs(x)===pX&&Math.abs(z)<pZ) gecit(x,z+(z<0?-2.02:2.02),true); }
  for(let j=0;j<=gz;j++) for(let i=0;i<gx;i++){ const x=(i-(gx-1)/2)*HC,z=(j-gz/2)*HC; if(Math.abs(z)<pZ-.1&&Math.abs(x)<pX) continue; parca(x,z,false); if((i*3+j*5)%4===1||Math.abs(z)===pZ&&Math.abs(x)<pX) gecit(x+(x<0?-2.02:2.02),z,false); }
  /* lambalar: her karenin iki köşesinde ve sahil yolunda */
  S.arsalar.forEach((p,i)=>{ C.lamba(p.x+(i%2?2.14:-2.14),p.z+2.14); if(C.kad>0&&i%2===0) C.lamba(p.x+2.14,p.z-2.14); });
  const n=Math.round((X+Z)/4.4), q=dongu(X+2.02,Z+2.02,2.7,1); for(let i=0;i<n;i++){ const o={}; q.at((i+.5)/n*q.L,o); C.lamba(o.x,o.z); if(i%2) C.bank(o.x+Math.cos(o.a)*.9,o.z-Math.sin(o.a)*.9,o.a); }
}
/* meydan: diş anıtı, fıskiye (kışın buz pisti), lig kürsüsü, mevsim süsleri */
function meydanYap(C,S){
  const {Y,K}=C.par(0,0), {kis,gece}=C,{pX,pZ,b}=S,w=2*pX-1.34,d=2*pZ-1.34,N={kar:false,pur:.9},r=Math.min(w,d)/2;
  Y.ciz(levha(w,d,.9*b+.3,.10),kis?"#edf1f5":"#f6ead2",[0,0,0],[1,1,1],null,N); Y.ciz(levha(w+.10,d+.10,.95*b+.3,.07),"#fffaf0",[0,0,0],[1,1,1],null,N);
  Y.daire(kis?"#dbe4ec":"#ecd6ae",r*.90,0,.104,0,N); Y.daire(kis?"#f1f5f8":"#faf0dc",r*.82,0,.107,0,N); for(let i=0;i<12;i++){ const a=i/12*TAU; Y.serit(kis?"#d3dee8":"#e8cfa2",r*.36,.09*b+.03,Math.cos(a)*r*.62,.109,Math.sin(a)*r*.62,-a,N); }
  /* havuz ve anıt */
  const R=2.05*b,T0="#e9dcc8"; K.sil(T0,R,.36*b+.08,0,.08,0); K.halka("#fffaf0",R-.06,.10*b+.02,0,.36*b+.16,0,[PI/2,0,0]); K.sil(T0,.66*b,.95*b,0,.1,0); K.sil("#fffaf0",.80*b,.12*b,0,1.02*b+.05,0); K.sil(C.R1,.70*b,.10*b,0,1.12*b+.05,0,null,{kar:false});
  K.ciz(disKure(),"#ffffff",[0,(1.14+.98)*b+.06,0],[.92*b,.92*b,.92*b],[0,.55,0],{pur:.18,kar:false,isi:["#ffffff",gece?.34:.05]}); if(gece){ C.hale(0,2.1*b,.6,4.6*b,"#cfe9ff"); [0,1,2,3].forEach(i=>{ const a=i*PI/2+.4; C.hale(Math.cos(a)*R*.72,.55*b,Math.sin(a)*R*.72,1.5*b,"#7fe3ff"); }); C.leke(0,.13,0,R*1.9,"#8fe0ff",.35); }
  if(kis){ K.sil("#cdeaf8",R-.10,.05,0,.36*b+.155,0,null,{pur:.08,kar:false}); C.paten={r:R-.55*b,y:.36*b+.21,n:b>.9?5:3}; }
  else { K.sil(gece?"#2f86c9":"#3fbfe6",R-.10,.05,0,.36*b+.155,0,null,{pur:.06,kar:false,isi:[gece?"#2a7fd0":"#4cc4e8",gece?.35:.12]}); C.fiskiye={r:R*.62,y:.36*b+.21,h:1.15*b,n:b>.9?8:6}; }
  /* lig kürsüsü */
  const kz=b>.9?r*.70:r*.74, kb=b>.9?1:.66; S.kursu=[0,kz*.72]; K.grup(0,.10,kz,0,()=>{ [[0,.78,"#ffc62e"],[-.86,.52,"#cfd9e2"],[.86,.38,"#e59a5b"]].forEach(([x,hh,c],i)=>{ K.pah("#fff8ea",.82*kb,hh*kb,.74*kb,x*kb,0,0,null,{yari:.05}); K.pah(c,.84*kb,.10*kb,.76*kb,x*kb,hh*kb-.08*kb,0,null,{yari:.03,kar:false,met:.2,pur:.35}); K.pah(C.R1,.40*kb,.26*kb,.03,x*kb,hh*kb*.30,.375*kb,null,{yari:.02,kar:false}); for(let k=0;k<=(i===0?0:i);k++) K.kutu("#ffffff",.045*kb,.15*kb,.02,(x+(k-(i===0?0:i)/2)*.09)*kb,hh*kb*.30+.055*kb,.395*kb,null,{kar:false}); }); });
  C.kupa={x:0,y:.10+.80*kb,z:kz,s:kb}; if(gece){ C.hale(0,1.4*kb,kz,2.4*kb,"#ffd36b"); C.leke(0,.13,kz+.5,1.8*kb,"#ffcf7a",.5); }
  /* çimli köşeler */
  if(b>.9) [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([i,j],k)=>{ const x=i*(pX-1.95),z=j*(pZ-1.95); Y.ciz(levha(1.9,1.9,.8,.14),C.P.cim2,[x,0,z],[1,1,1],null,{kar:kis,pur:.95}); if(!(C.yeni&&k===0)){ C.agac(x-i*.12,z-j*.12,.78,k%2?"mese":"kiraz",.12); } C.lamba(x-i*1.2,z+j*.2); C.bank(x-i*1.25,z-j*.95,k*PI/2+.78); if(!kis) for(let q=0;q<9;q++){ const a=q/9*TAU; K.minik(["#ff6f91","#ffd34d","#ffffff"][q%3],.055,x+Math.cos(a)*.72,.19,z+Math.sin(a)*.72); } });
  if(C.yeni){ const t=yilAgaci(b>.9?.98:.60,gece,kis), x=b>.9?-(pX-1.95):-1.55, z=b>.9?-(pZ-1.95):-1.55; t.position.set(x,.13,z); C.ekle(t); C.leke(x,.15,z,b>.9?2.6:1.6,"#ffcf8a",gece?.6:.10); }
  if(kis){ const k=kardanAdam(b>.9?.72:.5); k.position.set(b>.9?pX-1.95:1.6,.13,b>.9?-(pZ-1.55):-1.5); k.rotation.y=.5; k.userData.dyn=true; C.ekle(k); }
}
/* kışın iskele de çalışır: ahşap iskele, gezinti güvertesi, dönme dolabın ayağı, büfe */
function iskeleYap(C,S){
  const {kis,gece}=C,[x0,z0]=S.iskele,{K}=C.par(x0+4,z0),[dx,dz]=S.dolap,AH=["#c98b52","#bb7c45","#d59a60"],kat=C.iskeleKat||0, son=x0+8.4, bas=S.kiyi[2]-.9;
  const kazik=(x,z)=>{ K.sil("#8a5a34",.11,2.2,x,-2.05,z,null,{kar:false}); K.sil("#6e4527",.125,.10,x,.02,z,null,{kar:false}); };
  let k=0; for(let x=bas;x<son;x+=.36) K.kutu(AH[k++%3],.33,.09,2.0,x,-.02,z0,null,{pur:.85,kar:kis}); for(let x=bas+2.4;x<son+.2;x+=2.0) [-.92,.92].forEach(s=>kazik(x,z0+s));
  for(let z=z0-1.9;z<=z0+1.95;z+=.36) K.kutu(AH[k++%3],3.0,.09,.33,son+1.2,-.02,z,null,{pur:.85,kar:kis}); [[son-.1,-1.8],[son+2.5,-1.8],[son+2.5,1.9],[son-.1,1.9]].forEach(([x,s])=>kazik(x,z0+s));
  /* korkuluk: gemi tarafı açık */
  const kork=(xa,za,xb,zb)=>{ const u=Math.hypot(xb-xa,zb-za),n=Math.max(1,Math.round(u/.95)); for(let i=0;i<=n;i++) K.kutu("#fffaf0",.07,.42,.07,xa+(xb-xa)*i/n,.05,za+(zb-za)*i/n,null,{}); K.ciz(geo("kutu1",()=>new T.BoxGeometry(1,1,1)),"#fffaf0",[(xa+xb)/2,.45,(za+zb)/2],[Math.abs(xb-xa)+.08,.05,Math.abs(zb-za)+.08],null,{}); };
  kork(bas+3.0,z0+.95,x0+2.2,z0+.95); kork(son+2.6,z0-1.95,son+2.6,z0+2.0); kork(son-.2,z0-1.95,son+2.6,z0-1.95); kork(dx+3.0,z0-.95,son-.3,z0-.95);
  /* dönme dolap güvertesi */
  K.sil("#a96c3a",3.3,.10,dx,-.05,dz,null,{pur:.85,kar:kis}); K.sil("#d59a60",3.12,.10,dx,-.03,dz,null,{pur:.85,kar:kis}); for(let i=0;i<9;i++){ const a=i/9*TAU; kazik(dx+Math.cos(a)*2.9,dz+Math.sin(a)*2.9); } for(let z=dz+2.6;z<z0-.9;z+=.36) K.kutu(AH[k++%3],2.0,.09,.33,dx-.6,-.02,z,null,{pur:.85,kar:kis});
  for(let i=0;i<22;i++){ const a=i/22*TAU, x=dx+Math.cos(a)*3.1, z=dz+Math.sin(a)*3.1; if(Math.abs(x-dx+.6)<1.05&&z>dz) continue; K.kutu("#fffaf0",.06,.40,.06,x,.05,z,null,{}); }
  C.lamba(son+2.2,z0-1.55,.05); C.lamba(son+2.2,z0+1.6,.05); C.lamba(x0+1.6,z0-.72,.05); C.lamba(dx+2.6,dz+1.2,.05); C.bank(son+1.2,z0-1.55,0,.05);
  /* bilet kulübesi ve can simidi */
  K.grup(x0+.1,.06,z0-1.9,.2,()=>{ K.pah("#fff8ea",.86,.86,.72,0,0,0,null,{yari:.06}); K.pah(C.R1,.90,.16,.76,0,0,0,null,{yari:.03,kar:false}); K.kirma("#ff6b57",.80,.42,.66,0,.86,0,.3); K.pah("#ffffff",.50,.34,.05,0,.40,.36,null,{yari:.02}); K.kutu(gece?"#ffd58a":"#4fb0d8",.42,.26,.02,0,.44,.39,null,{pur:.1,kar:false,isi:gece?["#ffae48",1.5]:null}); K.halka("#ff5d5d",.13,.05,.36,.42,.40,null,{kar:false}); });
  if(gece) C.hale(x0+.1,.7,z0-1.4,1.8,"#ffc06a");
  /* 14 hasta: ışıklı sahil · 120: şekerci büfesi · 500: altın yıldızlı dolap ve bayraklar */
  if(kat>=1){ const RK=["#ffd34d","#ff6f91","#7de3ff","#b6ff8a"], uc=[[bas+2.6,z0+.95],[bas+5.0,z0+.95],[son-.3,z0+1.02]]; let q=0; const zin=(xa,za,xb,zb,ya)=>{ const u=Math.hypot(xb-xa,zb-za),n=Math.max(6,Math.round(u/.34)); for(let i=0;i<=n;i++){ const t=i/n, y=ya-.42*4*t*(1-t), x=xa+(xb-xa)*t,z=za+(zb-za)*t, c=RK[q++%4]; K.ciz(geo("ampul",()=>new T.IcosahedronGeometry(1,0)),c,[x,y,z],[.045,.045,.045],null,{kar:false,pur:.3,isi:[c,gece?2.4:.5]}); if(gece||C.aksam) C.kirp(x,y,z,.42,c); } };
    const dir=[[x0+1.2,z0-.92],[x0+4.4,z0-.92],[son-.1,z0-.92],[son+2.5,z0-1.9]]; dir.forEach(([x,z])=>{ K.sil("#fffaf0",.035,1.75,x,.05,z,null,{}); K.minik("#ffd34d",.06,x,1.83,z,{met:.3,pur:.3,kar:false}); }); for(let i=0;i<dir.length-1;i++) zin(dir[i][0],dir[i][1],dir[i+1][0],dir[i+1][1],1.76); }
  if(kat>=2) K.grup(dx+1.55,.07,dz+1.95,.5,()=>{ K.pah("#fff1f6",1.05,.62,.70,0,0,0,null,{yari:.06}); K.pah("#ff7eb6",1.12,.12,.78,0,.60,0,null,{yari:.04,kar:false}); [-.46,.46].forEach(x=>K.kutu("#ffffff",.05,.75,.05,x,.68,.30,null,{})); for(let i=0;i<7;i++) K.kutu(i%2?"#ffffff":"#ff7eb6",.18,.05,.86,-.54+i*.18,1.42-Math.abs(i-3)*.02,.06,[.18,0,0],{kar:false}); [["#ff6f91",-.28],["#7de3ff",0],["#ffd34d",.28]].forEach(([c,x])=>{ K.kutu("#ffffff",.02,.20,.02,x,.72,.18,null,{kar:false}); K.minik(c,.10,x,.98,.18,{pur:.3,kar:false}); }); });
  if(kat>=3) for(let i=0;i<5;i++) C.flama(son+2.5,.05,z0-1.8+i*.9,["#ff5d5d","#ffc531","#16a3a0","#7a5cff","#ff8a3d"][i]);
}
/* ışıklı yılbaşı ağacı */
function yilAgaci(s,gece,kis){
  const K=kalem(true), G=new T.Group(), RK=["#ff4d5e","#ffd34d","#4dc9ff","#ff8ad8","#7dff9b"], L=[]; K.sil("#6e4a2f",.17,.6,0,0,0,null,{kar:false});
  for(let i=0;i<6;i++){ const rr=1.32-.2*i,hh=1.05-.06*i,y=.5+i*.55, n=11-i; K.ciz(geo("yilk"+i,()=>{ const g=new T.ConeGeometry(1,1,15,1,true),P=g.attributes.position; for(let k=0;k<P.count;k++){ const x=P.getX(k),z=P.getZ(k),an=Math.atan2(z,x); if(Math.hypot(x,z)>.4){ const d=1+.09*Math.sin(an*7+i); P.setXYZ(k,x*d,P.getY(k)-.08-.05*Math.sin(an*7+i),z*d); } } g.computeVertexNormals(); return g; }),i%2?"#1d7a52":"#15694a",[0,y+hh*.36,0],[rr,hh,rr],[0,i*.7,0],{pur:.9,ruz:.02,kar:false}); if(kis) K.ciz(geo("yilk"+i,()=>null),"#f1f7ff",[0,y+hh*.61+.03,0],[rr*.56,hh*.5,rr*.56],[0,i*.7+.3,0],{pur:.8,ruz:.02,kar:false});
    for(let k=0;k<n;k++){ const a=k/n*TAU+i*.5,q=rr*.93,x=Math.cos(a)*q,z=Math.sin(a)*q,h1=y-.09+hh*.03; if(k%2) K.ciz(topGeo(0),RK[(k+i)%5],[x,h1,z],[.09,.09,.09],null,{pur:.22,met:.25,kar:false}); else L.push([x*1.03*s,(h1+.05)*s,z*1.03*s,.34*s,RK[(k*3+i)%5]]); } }
  const yy=.5+6*.55+.42; K.ciz(geo("yily",()=>{ const q=new T.Shape(); for(let i=0;i<10;i++){ const a=i/10*TAU+PI/2,b=i%2?.13:.31; i?q.lineTo(Math.cos(a)*b,Math.sin(a)*b):q.moveTo(Math.cos(a)*b,Math.sin(a)*b); } q.closePath(); return new T.ExtrudeGeometry(q,{depth:.08,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1}); }),"#ffd84a",[0,yy,-.04],[1,1,1],[0,.56,0],{pur:.3,met:.2,kar:false,isi:["#ffc531",1.5]}); L.push([0,yy*s,0,1.25*s,"#ffd86b"]);
  [["#e63946","#ffe08a",.42,.95,.75,.3],["#2a9d8f","#ffffff",.34,-.85,.95,-.4],["#4361ee","#ffd166",.38,.15,1.35,.1],["#ff8fab","#ffffff",.27,-.4,1.35,.8],["#ffb703","#e63946",.3,1.35,.1,.2]].forEach(([c,k,b,x,z,a])=>K.grup(x,0,z,a,()=>{ K.pah(c,b,b*.85,b,0,0,0,null,{pur:.5,yari:.03}); K.kutu(k,b*.2,b*.87,b*1.02,0,0,0,null,{pur:.4,kar:false}); K.kutu(k,b*1.02,b*.87,b*.2,0,0,0,null,{pur:.4,kar:false}); [-.06,.06].forEach(q=>K.kure(k,b*.17,b*.12,b*.1,q,b*.93,0,{kar:false})); }));
  const m=K.bitir(); m.scale.setScalar(s); G.add(m); const hl=GX.haleler(L,{guc:gece?1:.62,kirp:1}); if(hl) G.add(hl); return G;
}
function kardanAdam(s){ const K=kalem(false), B="#f4faff", q={kar:false}; K.kure(B,.42,.38,.42,0,.33,0,{pur:.85}); K.kure(B,.33,.30,.33,0,.86,0,{pur:.85}); K.kure(B,.24,.23,.24,0,1.25,0,{pur:.85}); K.koni("#ff8a2b",.045,.26,0,1.13,.34,[PI/2,0,0]); [-.08,.08].forEach(x=>K.minik("#22313f",.028,x,1.32,.215)); [0,1,2].forEach(i=>K.minik("#22313f",.032,0,.98-i*.13,.32));
  K.halka("#e63946",.215,.05,0,1.08,0,[PI/2,0,0]); K.kutu("#e63946",.09,.3,.05,.13,.78,.27,[.1,0,-.12]); K.sil("#26323a",.26,.03,0,1.42,0,null,q); K.sil("#26323a",.165,.24,0,1.44,0,null,q); K.sil("#e63946",.17,.05,0,1.46,0,null,q); [-1,1].forEach(k=>K.sil("#6e4a2f",.018,.5,k*.42,.86,0,[0,0,-k])); const m=K.bitir(); m.scale.setScalar(s||1); return m; }
/* kumsalda şemsiye, iki şezlong, top ya da simit */
function plaj(K,x,y,z,a,t){ const s=.62, [c1,c2]=[["#ff5d5d","#ffffff"],["#1fb5c9","#fff6d8"],["#ffb52e","#ffffff"],["#7b6cf0","#ffe1f0"]][t%4], once=K.k.clone(); K.yer(x,y,z,a,s); K.sil("#f3efe6",.045,1.75,0,-.1,0,[0,0,.09],{kar:false}); for(let k=0;k<10;k++) K.ciz(geo("smdilim",()=>new T.ConeGeometry(1,.42,2,1,true,0,TAU/10)),k%2?c1:c2,[-.16,1.78,0],[1.05,1,1.05],[0,k*TAU/10,0],{pur:.75,kar:false}); K.minik(c1,.05,-.18,2.01,0,{kar:false});
  [-.72,.72].forEach((dx,j)=>{ K.pah("#fff8ea",.56,.09,1.35,dx,.16,.32,null,{yari:.04,kar:false}); K.pah(j?c1:"#fff8ea",.56,.08,.55,dx,.26,-.52,[-.62,0,0],{yari:.04,kar:false}); [[-.22,.8],[.22,.8],[-.22,-.2],[.22,-.2]].forEach(([u,v])=>K.kutu("#d9a566",.05,.18,.05,dx+u,0,v,null,{kar:false})); K.kutu(c2==="#ffffff"?c1:c2,.42,.02,.7,dx,.25,.45,null,{kar:false}); });
  if(t%2===0){ K.kure("#ffffff",.17,.17,.17,1.35,.17,.9,{pur:.35,kar:false}); K.halka("#ff5d5d",.165,.03,1.35,.17,.9,[.4,.3,0],{pur:.35,kar:false}); } else { K.halka("#ffcf3f",.2,.08,1.4,.08,.8,[PI/2,0,0],{pur:.4,kar:false}); K.sil("#35b6d6",.1,.18,-1.35,0,.95,null,{kar:false}); } K.k.copy(once); }
/* boş arsalar: sade; çim, birkaç ağaç, küçük "arsa" tabelası */
function parkYap(C,S){
  const {kis}=C; S.arsalar.filter(p=>p.tur==="bos").forEach((p,i)=>{ const {Y,K}=C.par(p.x,p.z), t=i%4, x=p.x, z=p.z, yol=kis?"#dfe6ea":"#f3e3c6"; p.tip=t; const r=tohum(p.k*11+5);
    if(t===0||t===2){ for(let k=0;k<15;k++){ const u=k/14, a=(t?-1:1), px=x-1.95+3.9*u, pz=z+Math.sin(u*PI*1.6)*.62*a, e=Math.atan(.62*a*PI*1.6*Math.cos(u*PI*1.6)/3.9); Y.serit(yol,.36/Math.cos(e),.34,px,.122+(k%2)*.002,pz,-e,{kar:false,pur:.9}); } C.bank(x+.5,z-.95,.15); C.agac(x-1.25,z-1.1,.82,"mese",.1); C.agac(x+1.4,z+1.25,.72,"kiraz",.1); C.agac(x+1.45,z-1.45,.62,"cam",.1); if(t===2) C.agac(x-1.35,z+1.35,.66,"mese",.1); }
    else if(t===1){ /* gölet */ K.ciz(levha(2.3,1.7,.8,.05),"#efe0c2",[x,.10,z],[1,1,1],[0,.3,0]); K.ciz(levha(2.0,1.4,.68,.03),kis?"#dff2fb":"#4cc4e8",[x,.13,z],[1,1,1],[0,.3,0],{pur:.06,kar:false,isi:kis?null:["#4cc4e8",.10]}); C.agac(x-1.5,z-1.35,.80,"mese",.1); C.agac(x+1.55,z-1.2,.66,"cam",.1); C.bank(x+.1,z+1.35,PI); }
    else { /* küçük oyun alanı */ Y.ciz(levha(3.0,2.4,.6,.02),kis?"#e8e2d4":"#f6d9a0",[x,.105,z+.1],[1,1,1],null,{kar:false}); K.grup(x-.5,.11,z-.1,.4,()=>{ [[-.3,-.2],[.3,-.2],[-.3,.2],[.3,.2]].forEach(([a,c])=>K.sil("#ffffff",.03,.85,a,0,c)); K.pah("#ffc531",.70,.06,.50,0,.80,0,null,{yari:.02,kar:false}); K.ciz(pahGeo(.36,.05,1.15,.02),"#ff6b57",[0,.42,.72],[1,1,1],[.72,0,0],{kar:false}); K.besik("#16a3a0","#ffffff",.6,.28,.5,0,1.25,0,0,{tas:.1}); }); K.grup(x+.95,.11,z+.4,-.3,()=>{ K.ciz(pahGeo(1.2,.06,.18,.02),"#5b8def",[0,.24,0],[1,1,1],[0,0,.2],{kar:false}); K.sil("#8d99a0",.06,.22,0,0,0); }); C.agac(x+1.5,z-1.4,.74,"mese",.1); C.agac(x-1.55,z+1.45,.6,"kiraz",.1); }
    /* tabela */
    K.grup(x-1.0+(t===1?0:.2),.1,z+1.72,.12,()=>{ K.pah("#b97a4a",.06,.44,.06,0,0,0,null,{yari:.015}); K.pah("#fffaf0",.66,.32,.06,0,.34,.02,null,{yari:.04}); K.pah(C.R1,.10,.18,.07,0,.41,.025,null,{yari:.01,kar:false}); K.pah(C.R1,.26,.06,.07,0,.47,.025,null,{yari:.01,kar:false}); });
  });
}
/* kıyı: deniz feneri, kayalar, sahil ağaçları, kumsal, mevsim ayrıntıları */
function kiyiSus(C,S){
  const {kis,gece,mevsim}=C,{X,Z}=S,[cx,cz,hx,hz]=S.kiyi,r=tohum(41), kaya=geo("kaya",()=>new T.IcosahedronGeometry(1,1)), tas=geo("tas",()=>new T.IcosahedronGeometry(1,0));
  if(S.fener){ const [x,z,s,a]=S.fener, {K}=C.par(x,z); SH.modeller.fenerYaz(K,T,geo,x,z,s,a,gece); K.yer(0,0,0,0,1); C.fener.push([x,suY+6.44*s,z,s]); }
  S.ek.slice(S.fener?1:0).forEach(([x,z,b],i)=>{ const {K}=C.par(x,z); for(let j=0;j<5;j++){ const q=j*1.35+i,u=j?b*.62:0,hh=b*(j?.42:.74); K.ciz(j?tas:kaya,j%2?"#a3a39b":"#c6b29c",[x+Math.cos(q)*u,suY+hh*.18,z+Math.sin(q)*u],[hh*1.1,hh,hh],[j*.7,q,i],{duz:true}); } });
  for(let i=0;i<30;i++){ const e=C.kiyi.kenar[Math.floor(r()*C.kiyi.kenar.length)],u=1.8+r()*1.9,x=e[0]+e[2]*u,z=e[1]+e[3]*u; if(S.iskele&&Math.abs(z-S.iskele[1])<2.2&&x>0) continue; if(S.dolap&&Math.abs(z-S.dolap[1])<4&&x>0) continue; const b=.10+r()*.18; C.par(x,z).K.ciz(tas,i%2?"#c9b9a2":"#a9a79d",[x,-.5-(u-1.6)*.14+b*.2,z],[b*1.3,b*.8,b],[r(),r()*6,0],{duz:true,kar:kis&&u<2.4}); }
  /* sahil yolu ile kumsal arasındaki ağaçlar */
  const q=dongu(X+3.15,Z+3.15,3.6,1), n=Math.round((X+Z)*.95); for(let i=0;i<n;i++){ const o={}; q.at((i+r()*.5)/n*q.L,o); if(S.iskele&&o.x>0&&Math.abs(o.z-S.iskele[1])<1.9) continue; if(i%5===3) continue; C.agac(o.x+(r()-.5)*.5,o.z+(r()-.5)*.5,(i%3===1?.78:.94)+r()*.16,i%3===1&&!kis?"palmiye":i%4===0?"kiraz":i%4===2?"cam":"mese"); }
  if(!kis){ for(let i=0;i<Math.round(X*.55);i++) C.agac(-X+i*3.6+r(),hz+1.0+r()*.3,.95+r()*.2,"palmiye",-.36); for(let i=0;i<3;i++) C.agac(-hx-1.0-r()*.3,-Z*.2+i*3.4,.95+r()*.2,"palmiye",-.36); }
  if(mevsim==="yaz"||mevsim==="bahar"){ const L=[]; for(let i=0;i<Math.round(X*.45);i++) L.push([-X+1.6+i*3.9,-.40,hz+1.85+Math.sin(i)*.25,.2*Math.sin(i*3),i]); L.forEach(([a,b,c,d,e])=>plaj(C.par(a,c).K,a,b,c,d,e)); }
  if(mevsim==="guz") [[-X-1.6,Z+1.9],[X*.4,Z+2.2]].forEach(([x,z])=>{ const {K}=C.par(x,z); K.grup(x,0,z,.4,()=>{ [[0,0,.34],[.52,.22,.25],[-.46,.3,.21]].forEach(([a,c,s],i)=>{ for(let j=0;j<7;j++){ const t=j/7*TAU; K.minik(j%2?"#f08a2c":"#e67a1f",s*.62,a+Math.cos(t)*s*.42,s*.62,c+Math.sin(t)*s*.42,{pur:.55}); } K.sil("#5f7a34",s*.09,s*.34,a,s*1.14,c,[.18*(i%2?1:-1),0,.12]); }); }); });
}

/* ------------------------------------------------------------------ */
/* 4) DÜNYA: tek çizici, tek döngü. Yerleşimi (S) alır, canlı şehri kurar */
/* ------------------------------------------------------------------ */
/* hafif ağaçlar: tek ağaç 100-340 üçgen; en üst kademede motorun ayrıntılı ağaçları kullanılır */
const YR={ mese:["#1f8a55","#7bd45e"], kiraz:["#ee7fa6","#ffd9e6"], guz1:["#c9501f","#ffb03a"], guz2:["#b8372a","#f7793b"] };
function hafifAgac(tur,v,kar,uz){ if(uz&&tur!=="palmiye") v=0; return geo("ha"+[tur,v,kar?1:0,uz?1:0].join(),()=>{
  const Yg=new GX.Yigin(), r=tohum(v*5+9), q=new T.Color(), mt=new T.Matrix4(), VV=(x,y,z)=>new T.Vector3(x,y,z), RZ=(c,g,m,o)=>{ const k=lin(c); Yg.ekle(g,m,Object.assign({r:k.r,g:k.g,b:k.b,pur:.92,met:0},o||{})); };
  const top=(x,y,z,b,c1,c2,s)=>{ const g=new T.IcosahedronGeometry(1,uz?0:1),P=g.attributes.position,C=new Float32Array(P.count*3),N=g.attributes.normal,a=lin(c1),d=lin(c2); for(let i=0;i<P.count;i++){ const k=1+.12*Math.sin(P.getX(i)*4+s)*Math.cos(P.getZ(i)*3.6+s); P.setXYZ(i,P.getX(i)*k,P.getY(i)*k*(P.getY(i)<0?.74:.96),P.getZ(i)*k); q.copy(a).lerp(d,clamp(P.getY(i)*.45+.5,0,1)); C[i*3]=q.r; C[i*3+1]=q.g; C[i*3+2]=q.b; const l=Math.hypot(P.getX(i),P.getY(i),P.getZ(i))||1; N.setXYZ(i,P.getX(i)/l,P.getY(i)/l,P.getZ(i)/l); }
    Yg.ekle(g,new T.Matrix4().compose(VV(x,y,z),new T.Quaternion(),VV(b,b,b)),{r:1,g:1,b:1,pur:.92,met:0,col:new T.BufferAttribute(C,3),kar:!!kar,ruz:p=>clamp((p.y-.6)*.055,0,.16)}); };
  if(tur==="cam"){ RZ("#6e4a2f",new T.CylinderGeometry(.08,.13,.95,uz?3:5,1,true),mt.clone().makeTranslation(0,.47,0)); for(let i=0;i<4;i++){ const g=new T.ConeGeometry(1,1,uz?6:9,1,true),P=g.attributes.position; for(let k=0;k<P.count;k++){ const R=Math.hypot(P.getX(k),P.getZ(k)); if(R>.5){ const an=Math.atan2(P.getZ(k),P.getX(k)); P.setY(k,P.getY(k)-.05-.05*Math.sin(an*4.5+i)); } } g.computeVertexNormals(); RZ(["#0f5b46","#176f50","#208058","#319c64"][i],g,mt.clone().compose(VV(0,.88+i*.47,0),new T.Quaternion().setFromAxisAngle(VV(0,1,0),i*.8+v),VV(.80-.17*i,.95-.09*i,.80-.17*i)),{pur:.9,kar:!!kar,ruz:p=>clamp((p.y-.4)*.03,0,.09)}); } }
  else if(tur==="palmiye"){ let x=0,y=0; for(let i=0;i<4;i++){ RZ(i%2?"#a87a45":"#8a6236",new T.CylinderGeometry(.068-.004*i,.092-.006*i,.46,uz?3:6,1,true),mt.clone().compose(VV(x+.018*i,y+.22,0),new T.Quaternion().setFromAxisAngle(VV(0,0,1),-.10*i),VV(1,1,1)),{ruz:w=>clamp(w.y*.03,0,.09)}); x+=.036*i+.012; y+=.43; }
    const a1=lin("#178a4f"),a2=lin("#78cf4f"); for(let i=0;i<9;i++){ if(uz&&i%4===3) continue; const L=.96+.12*(i%3), g=new T.PlaneGeometry(1,1,uz?2:4,uz?1:2), P=g.attributes.position,Co=new Float32Array(P.count*3); for(let k=0;k<P.count;k++){ const u=P.getX(k)+.5,w=P.getY(k)*2,gen=.17*Math.sin(Math.min(1,u*1.2+.14)*PI*.93)+.012; P.setXYZ(k,u*L,.24*u-.86*u*u-Math.abs(w)*.08,w*gen); q.copy(a1).lerp(a2,clamp(u*.8+.2*(1-Math.abs(w)),0,1)); Co[k*3]=q.r; Co[k*3+1]=q.g; Co[k*3+2]=q.b; } g.computeVertexNormals();
      Yg.ekle(g,mt.clone().compose(VV(x,y,0),new T.Quaternion().setFromEuler(new T.Euler(0,i/9*TAU+v*.3,.12*(i%2))),VV(1,1,1)),{r:1,g:1,b:1,pur:.75,met:0,col:new T.BufferAttribute(Co,3),ruz:w=>clamp(.05+Math.hypot(w.x-x,w.z)*.22,0,.3)}); } if(!uz) for(let i=0;i<3;i++) RZ("#7a4a2c",topGeo(0),mt.clone().compose(VV(x+Math.cos(i*2.1)*.09,y-.07,Math.sin(i*2.1)*.09),new T.Quaternion(),VV(.08,.08,.08)),{pur:.8,ruz:.08}); }
  else if(tur==="ciplak"){ const c="#7b5e4b", cub=(a,b,r0,r1)=>{ const d=b.clone().sub(a),L=d.length(); RZ(c,new T.CylinderGeometry(r1,r0,L,uz?3:4,1,true),mt.clone().compose(a.clone().add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(VV(0,1,0),d.normalize()),VV(1,1,1)),{kar:!!kar,ruz:w=>clamp(w.y*.03,0,.08)}); }; cub(VV(0,0,0),VV(.04,1.0,0),.12,.07); for(let i=0;i<6;i++){ const t=i*1.05+r()*.5, u0=VV(.03,.60+i*.07,0), l=.55+r()*.2, e=.62+r()*.35, u1=VV(.03+Math.cos(t)*Math.sin(e)*l,.60+i*.07+Math.cos(e)*l,Math.sin(t)*Math.sin(e)*l); cub(u0,u1,.05,.028); (uz?[]:[-.7,.7]).forEach(s=>{ const t2=t+s, e2=.40+r()*.35, k=.34; cub(u1,VV(u1.x+Math.cos(t2)*Math.sin(e2)*k,u1.y+Math.cos(e2)*k,u1.z+Math.sin(t2)*Math.sin(e2)*k),.030,.012); }); } }
  else { const [a,b]=YR[tur]||YR.mese; RZ("#7d5538",new T.CylinderGeometry(.075,.14,.95,uz?3:6,1,true),mt.clone().makeTranslation(0,.47,0)); top(.02,1.46,0,.60,a,b,v); for(let i=0;i<3;i++){ const t=i/3*TAU+v*1.1+r()*.5; top(Math.cos(t)*.40,1.14+r()*.22,Math.sin(t)*.40,.40+r()*.08,a,b,v*5+i); } }
  const g=Yg.bitir(); g.userData.ortak=true; return g; }); }
/* aynı türden ağaçlar tek çizimde; userData.lod: [{im, y: yakın, u: uzak, tum: bütün yerler}] */
function koruKur(L,kis,kad,cok){ if(!L.length) return null; if(kad>=3) return GX.koru(L,kis); const G=new T.Group(), g=new Map(), lod=G.userData.lod=[]; L.forEach(q=>{ const k=q.tur+"|"+(q.tur==="cam"||q.tur==="palmiye"?0:q.v%2); if(!g.has(k)) g.set(k,[]); g.get(k).push(q); }); const m=new T.Matrix4(),p=new T.Vector3(),r=new T.Quaternion(),s=new T.Vector3(),Yk=new T.Vector3(0,1,0);
  g.forEach((l,k)=>{ const [tur,v]=k.split("|"), y=hafifAgac(tur,+v,kis), im=new T.InstancedMesh(y,GX.koseMalzeme(tur==="palmiye"),l.length); l.forEach((q,i)=>{ r.setFromAxisAngle(Yk,q.a||0); im.setMatrixAt(i,m.compose(p.set(q.x,q.y||0,q.z),r,s.set(q.s,q.s,q.s))); }); im.castShadow=im.receiveShadow=true; im.frustumCulled=false; lod.push(ikile({im,y,u:hafifAgac(tur,+v,kis,1)},cok,G)); G.add(im); }); return G; }
/* kalabalık adada kopyalar iki ağa bölünür: yakındakiler ayrıntılı, uzaktakiler hafif; ekranda olmayan hiç çizilmez */
function ikile(q,cok,G){ if(!cok) return q; q.tum=q.im.instanceMatrix.array.slice(); const b=q.im2=new T.InstancedMesh(q.u,q.im.material,q.tum.length/16); b.castShadow=false; b.receiveShadow=true; b.frustumCulled=false; b.count=0; G.add(b); return q; }

/* aynı parçanın çok kopyası tek çizim: L=[[x,y,z,açı],...] */
function kopyala(L,y,u,cift){ const im=new T.InstancedMesh(y,GX.koseMalzeme(!!cift),L.length), m=new T.Matrix4(); L.forEach(([x,yy,z,a],i)=>{ m.makeRotationY(a||0); m.setPosition(x,yy,z); im.setMatrixAt(i,m); }); im.castShadow=im.receiveShadow=true; im.frustumCulled=false; return {im,y,u}; }
/* sokak lambası ve bank: yakın ve uzak sürümleri */
function lambaGeo(isik,uz){ const K=kalem(false,uz); K.sil("#2f4a58",.065,.09,0,0,0,null,{kar:false}); K.ciz(silGeo(uz?3:6,1),"#2f4a58",[0,.62,0],[uz?.032:.026,1.2,uz?.032:.026],null,{kar:false,pur:.5}); K.ciz(uz?oktGeo():topGeo(.5),isik?"#ffe2a0":"#fff6df",[0,1.30,0],[.115,.115,.115],null,{kar:false,pur:.3,isi:isik?["#ffbe5c",isik>1?2.6:1.2]:null}); K.ciz(silGeo(uz?5:8),"#2f4a58",[0,1.418,0],[.129,.035,.129],null,{kar:false}); return K.bitir().geometry; }
function bankGeo(kis,uz){ const K=kalem(kis); if(uz){ K.kutu("#c98b52",.62,.035,.21,0,.17,.03,null,{pur:.85}); K.kutu("#c98b52",.62,.09,.03,0,.25,-.10,[-.2,0,0],{pur:.85}); return K.bitir().geometry; } [-.03,.09].forEach(q=>K.kutu("#c98b52",.62,.035,.09,0,.17,q,null,{pur:.85})); K.kutu("#c98b52",.62,.09,.03,0,.25,-.10,[-.2,0,0],{pur:.85}); [-.24,.24].forEach(q=>K.kutu("#2f4a58",.04,.18,.22,q,0,.02,null,{kar:false})); return K.bitir().geometry; }
/* kır çiçekleri: beş yapraklı düz çiçek, ortası sarı (18 üçgen) */
function cicekler(L,renkler){ const RK=renkler||["#ff6f91","#ffffff","#ffd166","#b388ff","#ff8f5a"], G=new T.Group(), g=geo("cck",()=>{ const P=[0,.02,0],I=[]; for(let i=0;i<10;i++){ const a=i/10*TAU,r=i%2?.045:.10; P.push(Math.cos(a)*r,i%2?.01:.028,Math.sin(a)*r); I.push(0,1+(i+1)%10,1+i); } const q=new T.BufferGeometry(); q.setAttribute("position",new T.Float32BufferAttribute(P,3)); q.setIndex(I); q.computeVertexNormals(); return q; }), m=new T.Matrix4(), r=tohum(31);
  RK.forEach((c,ri)=>{ const l=L.filter((_,i)=>i%RK.length===ri); if(!l.length) return; const K=kalem(false); K.ciz(g,c,[0,.15,0],[1,1,1],null,{pur:.7,ruz:.06}); K.ciz(oktGeo(),c==="#ffd166"?"#ff9f43":"#ffd34d",[0,.175,0],[.034,.026,.034],null,{pur:.6,ruz:.06}); const im=new T.InstancedMesh(K.bitir().geometry,GX.koseMalzeme(false),l.length); l.forEach(([x,z],i)=>{ const k=.75+r()*.5; m.makeRotationY(r()*TAU); m.scale(new T.Vector3(k,k,k)); m.setPosition(x,0,z); im.setMatrixAt(i,m); }); im.receiveShadow=true; im.castShadow=false; im.frustumCulled=false; im.name="çiçek"; G.add(im); }); return G; }

/* küçük canlı modeller */
function aracGeo(tip,gece){ const K=kalem(false), c=["#ff6b57","#ffc531","#18b3a4","#5b8def","#ffffff"][tip], q={kar:false}, uz=tip===4?.94:.76; K.pah(c,uz,.19,.40,0,.07,0,null,{yari:.06,pur:.32,kar:false}); if(tip===4){ K.pah("#ffffff",.66,.30,.38,-.12,.22,0,null,{yari:.06,pur:.4,kar:false}); K.kutu("#e5484d",.95,.05,.41,0,.17,0,null,q); K.kutu("#e5484d",.05,.18,.385,-.12,.30,0,null,q); K.kutu("#e5484d",.17,.06,.385,-.12,.36,0,null,q); } else { K.pah(c,.42,.17,.34,-.05,.24,0,null,{yari:.05,pur:.32,kar:false}); if(tip===1) K.pah("#2b2f36",.12,.05,.16,-.05,.41,0,null,{yari:.015,kar:false}); }
  const cx=tip===4?.29:-.05; K.kutu("#274a66",tip===4?.12:.435,.11,.36,cx,.27,0,null,{pur:.12,kar:false}); if(tip!==4){ K.kutu("#274a66",.02,.12,.28,.165,.26,0,null,{pur:.12,kar:false}); }
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{ K.ciz(silGeo(8),"#2b2f36",[a*uz*.31,.08,b*.17],[.085,.08,.085],[PI/2,0,0],{kar:false}); K.ciz(silGeo(8),"#dfe5ea",[a*uz*.31,.08,b*.178],[.042,.075,.042],[PI/2,0,0],{kar:false}); });
  [-.12,.12].forEach(z=>{ K.minik("#fff2c4",.034,uz/2-.01,.16,z,{kar:false,isi:["#ffe6a0",gece?5:.3]}); K.minik("#ff4a4a",.028,-uz/2+.01,.17,z,{kar:false,isi:["#ff3030",gece?3:.2]}); }); return K.bitir().geometry; }
function insanGeo(tip,kis,uz){ const K=kalem(false), G=["#ff6b57","#18b3a4","#7a5cff","#ffb52e","#5b8def"][tip], P=["#34495e","#6b4a34","#2f5f86","#4a4a68","#7a3b4b"][tip], T1=["#ffd2ae","#e2a57c","#ffe0c4","#c98a62","#f1c09a"][tip], S1=["#5b3a29","#2b2430","#b8743a","#1f2733","#8a4b2a"][tip], t=(c,x,y,z,a,b,d)=>uz&&Math.max(a,b,d)<.064?K:K.ciz(uz?oktGeo():topGeo(Math.max(a,b,d)>.069||INCE>1?1:0),c,[x,y,z],[a,b,d],null,{kar:false,pur:.8});
  [-.034,.034].forEach(z=>K.kutu(P,.05,.12,.045,0,0,z,null,{kar:false})); t(G,0,.18,0,.075,.095,.082); t(T1,0,.325,0,.068,.070,.068); t(S1,-.012,.352,0,.072,.058,.074); [-.085,.085].forEach(z=>t(G,.01,.185,z,.026,.062,.026)); if(kis){ t(["#ffffff","#ffd34d","#ff8fab","#e5484d","#ffffff"][tip],0,.385,0,.070,.045,.070); if(!uz) K.halka(["#e5484d","#ffffff","#ffd34d","#18b3a4","#ff8a3d"][tip],.062,.020,0,.258,0,[PI/2,0,0],{kar:false}); } return K.bitir().geometry; }
/* gezici klinik teknesi */
function gemiYap(gece){ const K=kalem(false), g=k=>geo(k,()=>null); if(!GO.get("tekne")) SH.modeller.yelkenli(T,HAFIF,geo,"#ff8866",gece).geometry.dispose(); const q={kar:false};
  K.ciz(g("tekne"),"#ffffff",[0,-.14,0],[1.22,1.25,1.42],null,{pur:.35,kar:false}); K.ciz(g("tekne"),"#16a394",[0,-.05,0],[1.235,.62,1.46],null,{pur:.35,kar:false}); K.ciz(g("guverte"),"#d99b5c",[0,-.13,0],[1.22,1.25,1.42],null,{pur:.75,kar:false});
  K.pah("#ffffff",1.75,.60,.88,-.35,.40,0,null,{yari:.07,kar:false}); K.pah("#16a394",1.80,.09,.93,-.35,.98,0,null,{yari:.03,kar:false}); K.pah("#ffffff",.80,.40,.70,-.05,1.06,0,null,{yari:.06,kar:false}); K.pah("#ff6b57",.90,.08,.80,-.05,1.44,0,null,{yari:.03,kar:false}); K.sil("#ff6b57",.12,.52,-.85,1.02,0,null,q); K.sil("#ffffff",.125,.12,-.85,1.34,0,null,q);
  const ck=(w,hh,x,y,z,a)=>K.kutu(gece?"#ffd58a":"#4fb0d8",w,hh,.02,x,y,z,[0,a||0,0],{pur:.1,kar:false,isi:gece?["#ffae48",1.5]:["#58c3ee",.1]}); [1,-1].forEach(s=>{ ck(.24,.20,-.95,.60,s*.445); ck(.24,.20,.25,.60,s*.445); ck(.5,.18,-.05,1.16,s*.355); K.kutu("#e5484d",.34,.10,.02,-.35,.66,s*.45,null,q); K.kutu("#e5484d",.10,.34,.02,-.35,.54,s*.45,null,q); K.halka("#ff5d5d",.095,.035,.72,.62,s*.42,null,q); }); K.kutu(gece?"#ffd58a":"#4fb0d8",.02,.18,.5,.36,1.16,0,null,{pur:.1,kar:false,isi:gece?["#ffae48",1.5]:null});
  K.sil("#ffffff",.022,1.0,1.05,.36,0,null,q); K.ciz(geo("gbay",()=>{ const p=new T.PlaneGeometry(.5,.3,5,2); p.translate(-.25,0,0); return p; }),"#16a394",[1.04,1.18,0],[1,1,1],null,{pur:.8,kar:false,ruz:v=>clamp((1.05-v.x)*.45,0,.2)}); K.dis("#ffffff",.80,1.18,.012,.20,0,{ruz:.08}); const m=K.bitir(true); m.castShadow=false; return m; }
function kupaYap(){ const K=kalem(false), q={met:.4,pur:.24,kar:false,isi:["#ffb52e",.14]}; K.ciz(geo("kupag",()=>new T.LatheGeometry([[0,.30],[.05,.31],[.06,.38],[.17,.45],[.27,.58],[.31,.76],[.33,.90],[.29,.90],[.27,.78],[0,.70]].map(p=>new T.Vector2(p[0],p[1])),22)),"#ffc62e",[0,0,0],[1,1,1],null,q); K.halka("#ffd75e",.31,.03,0,.90,0,[PI/2,0,0],q); [-1,1].forEach(s=>K.halka("#ffc62e",.13,.032,s*.34,.72,0,null,q)); K.sil("#e79c0b",.09,.14,0,.18,0,null,q); K.pah("#8a4b2a",.42,.18,.42,0,0,0,null,{yari:.04,kar:false}); const m=K.bitir(); m.castShadow=false; return m; }
/* dönme dolap: ayaklar durağan, çark ve kabinler döner */
function dolapYap(C,x,z,a,kat){
  const {K,gece}=C, R=2.35, YO=3.05, G=new T.Group(), D=new T.Group(), N=10, B=kalem(false), RK=["#ff6b57","#18b3a4","#ffc531","#7a5cff","#5b8def"], q={kar:false,pur:.45};
  K.grup(x,.06,z,a,()=>{ [-.52,.52].forEach(s=>{ [-1,1].forEach(k=>{ const L=Math.hypot(1.25,YO); K.ciz(silGeo(6,1),"#ffffff",[k*.625,YO/2,s],[.075,L,.075],[0,0,k*Math.atan2(1.25,YO)],{kar:false,pur:.4}); }); K.pah("#ff6b57",1.9,.10,.12,0,.92,s,null,{yari:.03,kar:false}); }); K.pah("#ffffff",3.0,.16,1.5,0,0,0,null,{yari:.05}); K.pah("#ff6b57",3.04,.06,1.54,0,.02,0,null,{yari:.02,kar:false}); });
  [-.30,.30].forEach(s=>{ B.halka("#ffffff",R,.05,0,0,s,null,q); B.halka("#ff6b57",R*.80,.035,0,0,s,null,q); for(let i=0;i<N;i++){ const t=i/N*TAU; B.ciz(silGeo(6,1),i%2?"#ffffff":"#ffd9a0",[Math.cos(t)*R/2,Math.sin(t)*R/2,s],[.028,R,.028],[0,0,t-PI/2],q); } }); B.sil("#ff6b57",.26,1.0,0,-.5,0,[PI/2,0,0],q); B.sil("#ffd34d",.17,1.08,0,-.54,0,[PI/2,0,0],{kar:false,met:.3,pur:.3}); for(let i=0;i<N;i++){ const t=i/N*TAU; B.ciz(silGeo(6,1),"#c9d5de",[Math.cos(t)*R,Math.sin(t)*R,0],[.03,.62,.03],[PI/2,0,0],q); }
  if(kat>=3){ const s=new T.Shape(); for(let i=0;i<10;i++){ const t=i/10*TAU+PI/2,b=i%2?.30:.68; i?s.lineTo(Math.cos(t)*b,Math.sin(t)*b):s.moveTo(Math.cos(t)*b,Math.sin(t)*b); } s.closePath(); B.ciz(new T.ExtrudeGeometry(s,{depth:.10,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:1}),"#ffd04a",[0,0,.50],[1,1,1],null,{met:.35,pur:.25,kar:false,isi:["#ffb52e",gece?1.2:.18]}); }
  const cark=B.bitir(true); cark.castShadow=false; D.add(cark); if(gece||C.aksam||kat>=1){ const L=[]; for(let i=0;i<N*3;i++){ const t=i/(N*3)*TAU; L.push([Math.cos(t)*R,Math.sin(t)*R,.36,gece?.72:.40,["#ffd34d","#ff6f91","#7de3ff"][i%3]]); } const hl=GX.haleler(L,{guc:gece?.95:.5,kirp:.6}); D.add(hl); C.tikler.push(hl); }
  D.position.set(0,YO+.06,0); G.add(D); const m4=new T.Matrix4(), kab=[0,1].map(t=>{ const Q=kalem(false), c=RK[t?1:0], c2=RK[t?2:4]; Q.pah(c,.46,.30,.42,0,-.52,0,null,{yari:.07,pur:.4,kar:false}); Q.pah("#ffffff",.48,.05,.44,0,-.36,0,null,{yari:.02,kar:false}); [[-.19,-.17],[.19,-.17],[-.19,.17],[.19,.17]].forEach(([u,v])=>Q.kutu("#ffffff",.03,.24,.03,u,-.33,v,null,{kar:false})); Q.koni(c2,.34,.20,0,-.10,0,null,{kar:false}); Q.kutu("#c9d5de",.03,.12,.03,0,.0,0,null,{kar:false}); const im=new T.InstancedMesh(Q.bitir().geometry,GX.koseMalzeme(false),N/2); im.frustumCulled=false; im.receiveShadow=false; D.add(im); return im; });
  G.position.set(x,0,z); G.rotation.y=a; C.sc.add(G); let ac=.3; const koy=()=>{ D.rotation.z=ac; for(let i=0;i<N;i++){ const t=i/N*TAU; m4.makeRotationZ(-ac+Math.sin(ac*3+i)*.05); m4.setPosition(Math.cos(t)*R,Math.sin(t)*R,0); kab[i%2].setMatrixAt(i>>1,m4); } kab.forEach(k=>{ k.instanceMatrix.needsUpdate=true; }); }; koy(); if(!C.sakin) C.tik(dt=>{ ac+=dt*.20; koy(); });
}
/* yerdeki ışıklı çerçeve: kendi binanda altın, seçilende turkuaz */
function cerceveYap(renk,sutun){
  const u={tpT:GX.U.tpT,uC:{value:lin(renk)},uG:{value:1}}, G=new T.Group(), g=new T.PlaneGeometry(6.4,6.4); g.rotateX(-PI/2);
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:u,vertexShader:"varying vec2 q; void main(){ q=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader:"varying vec2 q; uniform float tpT,uG; uniform vec3 uC; float rr(vec2 p,float b,float r){ vec2 d=abs(p)-b+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; } void main(){ float d=rr(q,2.46,.62); float a=atan(q.y,q.x); float dal=.70+.30*sin(a*2.-tpT*2.4); float c=1.-smoothstep(.045,.085,abs(d)); float hl=exp(-abs(d)*4.6)*.55; float k=clamp(c+hl*dal,0.,1.)*uG; gl_FragColor=vec4(mix(uC,vec3(1.,.98,.88),c*.35*dal),k);\n#include <encodings_fragment>\n}"});
  const me=new T.Mesh(g,m); me.renderOrder=2; G.add(me);
  if(sutun){ const p=[],w=2.46,ix=[]; [[-w,w],[w,w],[w,-w],[-w,-w],[-w,w]].forEach(([x,z],i)=>{ p.push(x,0,z,x,1,z); if(i<4){ const a=i*2; ix.push(a,a+1,a+2,a+2,a+1,a+3); } }); const s=new T.BufferGeometry(); s.setAttribute("position",new T.Float32BufferAttribute(p,3)); s.setIndex(ix); const sm=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:u,vertexShader:"varying vec3 q; void main(){ q=position; vec3 p=position; p.y*=1.15; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }",fragmentShader:"varying vec3 q; uniform vec3 uC; uniform float tpT,uG; void main(){ float a=pow(1.-q.y,2.4)*(.30+.12*sin(tpT*1.8+q.x*1.5+q.z*1.5))*uG; gl_FragColor=vec4(uC*a,a);\n#include <encodings_fragment>\n}"}); const sme=new T.Mesh(s,sm); sme.renderOrder=4; G.add(sme); }
  G.userData.u=u; return G;
}
const golgeMal=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{uK:{value:.40}},vertexShader:"varying vec2 q; void main(){ q=position.xz; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); }",fragmentShader:"varying vec2 q; uniform float uK; void main(){ float d=dot(q,q); float a=exp(-d*2.6)*smoothstep(1.,.6,d)*uK; gl_FragColor=vec4(.05,.09,.18,a); }"});
const farMal=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:{uC:{value:lin("#ffdf9e")}},vertexShader:"varying vec2 q; void main(){ q=position.xz; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position.x+.5,position.y,position.z*.5,1.); }",fragmentShader:"varying vec2 q; uniform vec3 uC; void main(){ float x=q.x*.5+.5,g=.25+x*.75; float a=pow(1.-x,1.4)*(1.-smoothstep(.2,1.,abs(q.y)/g))*smoothstep(0.,.08,x)*.55; gl_FragColor=vec4(uC*a,a);\n#include <encodings_fragment>\n}"});

function dunyaKur(kap,S,OL){
  T=window.THREE; if(!T||!GX.kur(T)) throw new Error("çizim motoru yok");
  const mob=(()=>{ try{ return matchMedia("(pointer:coarse)").matches||innerWidth<760; }catch(e){ return true; } })(), KB=GX.kalite.baslangic(mob); let kad=KB.kademe, olc=KB.olcek, canli=true, PH=null;
  const OLC=[], im=(a)=>{ OLC.push([a,Math.round(performance.now()-OLC.t0)]); }; OLC.t0=performance.now();
  const mevsim=S.id==="liman"&&A.campusSeason()==="kis"?"yaz":A.campusSeason() /* Mavi Liman'da kar yağmaz */, kis=mevsim==="kis", gece=!!A.todIsNight(), aksam=!gece&&!!A.todIsSunset(), sakin=az(), renk=gece?"gece":aksam?"gunbatimi":mevsim, P=SH.PAL[mevsim]||SH.PAL.yaz;
  GX.yeniSahne(); GX.sadeSec(kad<1);
  const r=new T.WebGLRenderer({antialias:kad<1,powerPreference:"high-performance",stencil:false}), cv=r.domElement; cv.className="sh-tuval"; cv.setAttribute("aria-hidden","true");
  r.outputEncoding=T.sRGBEncoding; r.toneMapping=T.NoToneMapping; r.debug.checkShaderErrors=/[?&]gl=1/.test(location.search); r.shadowMap.enabled=true; r.shadowMap.type=T.PCFSoftShadowMap; r.shadowMap.autoUpdate=false; kap.prepend(cv);
  const sc=new T.Scene(), cam=new T.PerspectiveCamera(32,1,1,430), V=(x,y,z)=>new T.Vector3(x,y,z), FOV=Math.tan(16*PI/180);
  im("çizici");
  /* --- ışık --- */
  const yon=(aksam?V(-26,21,25):V(23,42,19)).normalize(), sun=new T.DirectionalLight(gece?0x9db8ff:aksam?0xff9a5e:0xffe2b8,gece?.46:aksam?1.04:kis?.90:.98), hemi=new T.HemisphereLight(gece?0x5a7cf0:aksam?0xb79bd8:0xa9c8f5,gece?0x2a2350:kis?0x8f86b8:0x8a8f6e,gece?.40:.36);
  sun.castShadow=kad>0; sun.position.copy(yon).multiplyScalar(90); sc.add(sun,sun.target,hemi);
  { const sag=V(0,1,0).cross(yon).normalize(), yuk=yon.clone().cross(sag), q=V(0,0,0), X=S.kiyi[2]+(S.golgeEk||1), Z=S.kiyi[3]+(S.golgeEk||1); let a=0,b=0,c=1e9,d=-1e9; [-X,X].forEach(x=>[-Z,Z].forEach(z=>[0,7].forEach(y=>{ q.set(x+S.kiyi[0],y,z+S.kiyi[1]); a=Math.max(a,Math.abs(q.dot(sag))); b=Math.max(b,Math.abs(q.dot(yuk))); c=Math.min(c,q.dot(yon)); d=Math.max(d,q.dot(yon)); }))); const s=sun.shadow.camera; s.left=-a; s.right=a; s.top=b; s.bottom=-b; s.near=Math.max(1,90-d-12); s.far=90-c+12; const n=kad>=3?3072:kad===2?2048:1536; sun.shadow.mapSize.setScalar(n); const px=2*Math.max(a,b)/n; sun.shadow.bias=-.00022; sun.shadow.normalBias=px*1.15; s.updateProjectionMatrix(); }
  /* --- hava, gök, sis --- */
  GX.ortam({gunes:aksam?V(-.5,.22,-.75):gece?V(-.5,.42,-.75):V(23,42,19),bulut:gece?.15:.34,kar:kis?1:0,kenar:gece?"#6f9dff":aksam?"#ffd0b0":"#d8ecff",kenarGuc:gece?.5:.35,gece,ruzgar:mevsim==="guz"?1.35:1});
  const sisR=gece?"#1c2d5c":aksam?"#ffb98a":P.sis, dmax=clamp(S.uzak||S.cap*4.3,48,118); sc.fog=new T.Fog(0xffffff,dmax+20,dmax+220); const sis=boru=>{ sc.fog.color.set(sisR); if(boru) sc.fog.color.convertSRGBToLinear(); };
  const hatKur=()=>{ PH=null; if(kad>0){ try{ PH=GX.hat(r,{kademe:kad,olcek:olc}); }catch(e){ console.warn("işlem hattı",e); PH=null; } } if(PH){ PH.renk(gece?"gece":aksam?"gunbatimi":kis?"kis":"gunduz",gece?{parla:.70}:{parla:.26,vin:.12}); PH.aoAyar(1.15,6.5); } sis(!!PH); };
  hatKur(); sc.add(GX.gok({renk}));
  /* gökyüzü yansıması yalnız üst kademelerde: telefonda görünür farkı yok, derlemesi ve piksel başına okuması pahalı */
  if(kad>=2){ const e=GX.ortamHaritasi(r,renk); if(e) sc.environment=e; } if(!sc.environment) hemi.intensity+=gece?.24:aksam?.27:.29; [false,true].forEach(c=>{ GX.koseMalzeme(c).envMapIntensity=gece?.55:.42; });

  im("hat+gök+ortam");
  /* --- yapı bağlamı: yerleşim dosyaları bununla çizer --- */
  const TK=[], TIK=[], korS=[], halS=[], lekS=[], krpS=[], lamS=[], bnkS=[];
  const turu=(kind,a)=>{ const q=Math.abs(Math.sin(a*12.9)*43758.5)%1; if(kind==="palmiye") return "palmiye"; if(kis) return kind==="cam"||q>.55?"cam":"ciplak"; if(kind==="cam") return "cam"; if(kind==="kiraz") return mevsim==="guz"?"guz2":mevsim==="bahar"||q<.35?"kiraz":"mese"; return mevsim==="guz"?(q<.55?"guz1":"guz2"):mevsim==="bahar"?(q<.35?"kiraz":"mese"):"mese"; };
  const agacKayit=(x,z,s,kind,y)=>{ const t=turu(kind,x*1.7+z); return {x,z,y:y||0,s:s*(t==="cam"?.74:t==="palmiye"?.86:.90),tur:t,v:Math.floor(Math.abs(x*7.3+z*3.1))%(kad>=2?3:2),a:(x*3.1+z*1.7)%6.283}; };
  /* büyük adada yer süsleri 18 birimlik karelere bölünür: ekranda olmayan kare çizilmez */
  const PK=new Map(), BOL=S.arsalar.length>30;
  const C={ par(x,z){ if(!BOL) return C; const k=Math.floor(x/18+50)+"|"+Math.floor(z/18+50); let q=PK.get(k); if(!q) PK.set(k,q={K:kalem(kis),Y:kalem(kis)}); return q; },
    T,GX,sc,geo,kalem,levha,gece,aksam,kis,mevsim,mob,kad,sakin,P,R1:S.renk||"#18b3a4",yeni:GX.yilbasiMi(),K:kalem(kis),Y:kalem(kis),tikler:TK,fener:[],iskeleKat:dene(()=>A.k52SeaStatus().tier,0)||0,
    agac:(x,z,s,kind,y)=>korS.push(agacKayit(x,z,s,kind,y)), hale:(x,y,z,b,c)=>halS.push([x,y,z,b,c]), leke:(x,y,z,b,c,g)=>lekS.push([x,y,z,b,c,g]), kirp:(x,y,z,b,c)=>krpS.push([x,y,z,b,c]), ekle:o=>{ sc.add(o); (o.userData.tik?[o]:[]).concat(o.children.filter(k=>k.userData.tik)).forEach(k=>TK.push(k)); return o; }, tik:f=>TIK.push(f),
    lamba(x,z,y){ y=y==null?.09:y; lamS.push([x,y,z,0]); if(gece){ halS.push([x,y+1.30,z,1.75,"#ffc56b"]); lekS.push([x,y+.03,z,1.45,"#ffb45c",.55]); } else if(aksam) halS.push([x,y+1.30,z,.9,"#ffc56b"]); },
    bank(x,z,a,y){ bnkS.push([x,y==null?.09:y,z,a||0]); },
    flama(x,y,z,c){ const K=C.K; K.ciz(silGeo(6,1),"#ffffff",[x,y+.95,z],[.025,1.9,.025],null,{kar:false}); K.ciz(geo("flm",()=>{ const g=new T.PlaneGeometry(.55,.34,5,2); g.translate(.275,0,0); return g; }),c,[x,y+1.70,z],[1,1,1],null,{pur:.8,kar:false,ruz:v=>clamp((v.x-x)*.4,0,.2)}); } };
  C.kiyi=GX.kiyi(...S.kiyi);
  im("kiyi");
  /* --- ada ve deniz --- */
  { const B=S.kiyi, ad=GX.ada({kiyi:C.kiyi,suY,gece,cim:P.cim,cim2:P.cim2,kum:P.kum,islak:P.islak,parilti:kis,doku:P.doku,dar:S.dar||null}); ad.mesh.material.envMapIntensity=.30; sc.add(ad.mesh); const pay=30, Rk={x0:B[0]-B[2]-pay,z0:B[1]-B[3]-pay,bx:2*(B[2]+pay),bz:2*(B[3]+pay)}; const su=GX.su(Object.assign({renk,harita:GX.kiyiHaritasi(ad.ring,Object.assign({n:mob?160:200,on:C.kiyi.sd,ek:S.ek||[]},Rk)),cx:B[0],cz:B[1],suY,gunesGuc:gece?.8:1,boy:900},Rk)); sc.add(su); C.su=su; }
  im("ada+su");
  S.kur(C); if(S.dolap) dolapYap(C,S.dolap[0],S.dolap[1],S.yaw,C.iskeleKat);
  im("S.kur");
  /* deniz feneri huzmesi */
  C.fener.forEach(([x,y,z,s],i)=>{ if(gece||aksam) halS.push([x,y,z,3.4*s,"#ffcf7a"]); if(gece){ const hz=SH.modeller.huzme(T,GX); hz.position.set(x,y,z); hz.scale.setScalar(s); sc.add(hz); if(!sakin) TIK.push(dt=>{ hz.rotation.y+=dt*.42*(i%2?-1:1); }); } });
  const yer=C.Y.bitir(); yer.castShadow=false; yer.name="yer"; sc.add(yer); if(C.K.y.vc){ const sus=C.K.bitir(true); sus.name="süsler"; sc.add(sus); } PK.forEach(q=>{ if(q.Y.y.vc){ const m=q.Y.bitir(); m.castShadow=false; m.name="yer"; sc.add(m); } if(q.K.y.vc){ const m=q.K.bitir(true); m.name="süsler"; sc.add(m); } }); PK.clear(); C.K=C.Y=null;
  /* ayrıntı kademesi: kamera uzaklaşınca ağaç, insan ve binalar hafif sürümlerine geçer */
  const LOD=[], ESIK=kad>=3?200:BOL?46:52, YAKIN=kad>=3?300:BOL?(kad>1?50:43):64; let uzak=null, uzM=null, golgeKir=false, suzHep=true; const lodEk=G=>{ if(!G||!G.userData.lod) return; G.userData.lod.forEach(q=>{ LOD.push(q); if(uzak&&!q.tum) q.im.geometry=q.u; }); }, lodSil=G=>{ G&&G.userData.lod&&G.userData.lod.forEach(q=>{ const i=LOD.indexOf(q); if(i>=0) LOD.splice(i,1); }); };
  { const k=koruKur(korS,kis,kad,BOL); if(k){ sc.add(k); lodEk(k); } const ek=(L,f)=>{ if(!L.length) return; const q=kopyala(L,f(0),f(1)); sc.add(q.im); LOD.push(ikile(q,BOL&&kad<3,sc)); }; ek(lamS,uz=>lambaGeo(gece?2:aksam?1:0,uz)); ek(bnkS,uz=>bankGeo(kis,uz)); }

  im("bitir+koru");
  /* --- binalar --- */
  const bin=new Map(); let halB=null, lekB=null, korB=null, tacG=new T.Group(), benCer=null, benBay=null; sc.add(tacG);
  const anahtar=p=>[p.id,p.kat,p.renk,p.tema,p.arsa,p.tabela,p.x,p.z,p.a].join("|");
  /* her binanın uzak sürümü hemen, ayrıntılı sürümü kamera yaklaşınca kurulur */
  const binaKoy=p=>{ const o={renk:p.renk,tema:p.tema,gece,kar:kis,tohum:p.tohum,arsa:p.arsa,tabela:p.tabela}, B=binaYap(p.kat,Object.assign({uzak:BOL?2:1},o)), m=B.m; m.position.set(p.x,.10,p.z); m.rotation.y=p.a; m.visible=!uzak; sc.add(m); m.updateMatrixWorld(); return {p,B,m,o,u:m.geometry,a:BOL?null:m.geometry,y:null,k:anahtar(p)}; };
  const yakinYap=b=>{ if(!b.y) b.y=binaYap(b.p.kat,b.o).m.geometry; b.m.geometry=b.y; }, araYap=b=>{ if(!b.a) b.a=binaYap(b.p.kat,Object.assign({uzak:1},b.o)).m.geometry; b.m.geometry=b.a; }, binaSil=b=>{ sc.remove(b.m); b.u.dispose(); b.a&&b.a.dispose(); b.y&&b.y.dispose(); };
  const don=(p,x,z)=>{ const c=Math.cos(p.a),s=Math.sin(p.a); return [p.x+x*c+z*s,p.z-x*s+z*c]; };
  const binaEk=()=>{ lodSil(korB); [halB,lekB,korB].forEach(o=>{ if(o){ sc.remove(o); birakN(o); const i=TK.indexOf(o); if(i>=0) TK.splice(i,1); } }); while(tacG.children.length){ const c=tacG.children[0]; tacG.remove(c); birakN(c); } if(benCer){ sc.remove(benCer); birakN(benCer); benCer=null; } if(benBay){ sc.remove(benBay); birakN(benBay); benBay=null; }
    const H=[],L=[],G=[]; bin.forEach(({p,B})=>{ B.hale.forEach(q=>{ const [x,z]=don(p,q[0],q[2]); H.push([x,q[1]+.1,z,q[3],q[4]]); }); B.leke.forEach(q=>{ const [x,z]=don(p,q[0],q[2]); L.push([x,q[1]+.1,z,q[3],q[4],q[5]]); }); B.agac.forEach(q=>{ const [x,z]=don(p,q.x,q.z); G.push(agacKayit(x,z,q.s*1.25,p.tema==="doga"?"cam":"mese",.1)); });
      if(p.sira){ const o=odulYap(p.sira), b=p.kat>=10?.92:p.kat>=7?.86:.80; o.scale.setScalar(b*(p.sira===1?1.12:.98)); o.position.set(p.x,B.boy+.62,p.z); o.userData={y:B.boy+(p.kat===11?.85:.62),f:p.sira*1.7}; tacG.add(o); }
      if(p.ben){ benCer=cerceveYap("#ffb91f",true); benCer.position.set(p.x,.135,p.z); sc.add(benCer); const [x,z]=don(p,B.tepe[0],B.tepe[2]); benBay=bayrakYap("#ffb91f",1.35+p.kat*.03); benBay.position.set(x,B.tepe[1]+.1,z); benBay.rotation.y=S.yaw-.35; sc.add(benBay); } });
    if(H.length&&(gece||aksam)){ halB=GX.haleler(H,{guc:.55}); sc.add(halB); TK.push(halB); } else halB=null; if(L.length&&gece){ lekB=GX.lekeler(L); sc.add(lekB); } else lekB=null; korB=koruKur(G,kis,kad,BOL); if(korB){ sc.add(korB); lodEk(korB); }
    /* uzaktan bakışta bütün binalar tek ağ, tek çizim */
    if(uzM){ sc.remove(uzM); uzM.geometry.dispose(); uzM=null; } if(bin.size){ const Yg=new GX.Yigin(); bin.forEach(b=>Yg.ekle(b.u,b.m.matrixWorld,{hazir:true})); uzM=new T.Mesh(Yg.bitir(),GX.koseMalzeme(false)); uzM.castShadow=uzM.receiveShadow=true; uzM.name="uzak binalar"; uzM.visible=!!uzak; sc.add(uzM); } golgeKir=true; };
  const birakN=o=>o.traverse(q=>{ if(q.geometry&&!q.geometry.userData.ortak) q.geometry.dispose(); if(q.material&&!q.material.userData.ortak){ const m=q.material; m.map&&m.map.dispose(); m.dispose(); } });
  S.arsalar.forEach(p=>{ if(p.tur==="bina") bin.set(p.id,binaKoy(p)); }); binaEk();
  /* açılışta kendi binanın çevresi hazır olsun, kalanlar gezdikçe */
  { const q=S.ilk||S.arsalar.find(p=>p.ben)||{x:0,z:0}; [...bin.values()].sort((a,b)=>(a.p.sira?-9:0)-(b.p.sira?-9:0)+Math.hypot(a.p.x-q.x,a.p.z-q.z)-Math.hypot(b.p.x-q.x,b.p.z-q.z)).slice(0,14).forEach(yakinYap); }

  im("binalar");
  /* --- bitki --- */
  { const D=S.arsalar.map(p=>[p.x,p.z,p.tur==="bos"?1:.55,p]), n=kis?160:kad>=3?2400:kad===2?1500:kad===1?800:260, cx=S.kiyi[0],cz=S.kiyi[1]; const dolu=(p,x,z)=>p.tip===1? x*x/1.7+z*z/1.05<1 : p.tip===3? Math.abs(x)<1.55&&Math.abs(z-.1)<1.25 : false; const yerSec=q=>{ if(q()<.42&&D.length){ const d=D[Math.floor(q()*D.length)]; if(q()>d[2]) return null; const x=(q()*2-1)*1.98,z=(q()*2-1)*1.98; if(d[3].tur==="bina"){ if(Math.abs(x)<1.86&&z<1.35) return null; if(Math.abs(x)<.5) return null; } else if(dolu(d[3],x,z)) return null; return [d[0]+x,d[1]+z,.115]; } const x=cx+(q()*2-1)*S.kiyi[2],z=cz+(q()*2-1)*S.kiyi[3]; if(!C.kiyi.ic(x,z,.35)||S.dolu(x,z)) return null; return [x,z,0]; };
    const g=GX.cim({n,yer:yerSec,c1:P.ot1,c2:P.ot2,kar:kis,boy:kis?.6:.82}); if(g) sc.add(g);
    if(!kis&&kad>=1){ const bos=D.filter(d=>d[3].tur==="bos"); let k=0; if(bos.length){ const q=tohum(31), L=[]; for(let i=0,n=Math.min(420,bos.length*(kad>=2?30:18));i<n;i++){ const d=bos[k++%bos.length], a=q()*TAU, u=.5+q()*1.35, x=Math.cos(a)*u, z=Math.sin(a)*u; if(!dolu(d[3],x,z)) L.push([d[0]+x,d[1]+z]); } const f=cicekler(L,mevsim==="guz"?["#ffb03a","#ff7a4d","#ffe08a"]:null); f.position.y=.115; sc.add(f); } if(!gece&&mevsim!=="guz"&&!sakin&&bos.length){ const kb=SH.modeller.kelebekler(T,GX,bos.slice(0,6).map(d=>[d[0],.15,d[1]])); if(kb) sc.add(kb); } } }

  im("bitki");
  /* --- araçlar, yayalar, patenciler: örneklenmiş, gölgeleri leke --- */
  const m4=new T.Matrix4(), qu=new T.Quaternion(), Yk=V(0,1,0), v1=V(0,0,0), v2=V(1,1,1), gz=[];
  const surü=(L,gf,nt,mal)=>{ const G=[]; for(let t=0;t<nt;t++){ const l=L.filter((_,i)=>i%nt===t); if(!l.length) continue; const im=new T.InstancedMesh(gf(t),GX.koseMalzeme(false),l.length); im.frustumCulled=false; im.receiveShadow=true; im.castShadow=false; sc.add(im); G.push({im,l}); } return G; };
  const ar=(S.trafik?S.trafik(C):[]).map(q=>({yol:dongu(q.y[0],q.y[1],q.y[2],q.y[3],q.y[4],q.y[5]),f:q.f,hiz:q.hiz,o:{}})); ar.forEach(q=>{ q.u=q.f*q.yol.L; });
  const yy=(S.yayalar?S.yayalar(C):[]).map(q=>({yol:dongu(q.y[0],q.y[1],q.y[2],q.y[3],q.y[4],q.y[5]),f:q.f,hiz:q.hiz,h0:q.h,o:{}})); yy.forEach(q=>{ q.u=q.f*q.yol.L; });
  const AR=surü(ar,t=>aracGeo(t,gece),Math.min(5,ar.length)), YA=surü(yy,t=>insanGeo(t,kis),Math.min(kad>=1?5:3,yy.length)); if(kad<3) YA.forEach(({im},t)=>LOD.push({im,y:im.geometry,u:insanGeo(t,kis,1)}));
  const pat=C.paten? Array.from({length:C.paten.n},(_,i)=>({a:i/C.paten.n*TAU,r:C.paten.r*(.62+.38*((i*.37)%1)),h:.55+.2*((i*.61)%1)})) : [], PT=surü(pat,t=>insanGeo((t+1)%5,true),Math.min(3,pat.length));
  const ng=ar.length+yy.length+pat.length; let gI=null, fI=null; if(ng){ const g=new T.PlaneGeometry(2,2); g.rotateX(-PI/2); gI=new T.InstancedMesh(g,golgeMal(),ng); gI.frustumCulled=false; gI.renderOrder=1; sc.add(gI); if(gece&&ar.length){ fI=new T.InstancedMesh(g,farMal(),ar.length); fI.frustumCulled=false; fI.renderOrder=3; sc.add(fI); } }
  const YY=S.yolY==null?.022:S.yolY, KY=S.kalY==null?.10:S.kalY;
  const canlilar=dt=>{ let k=0; ar.forEach(q=>{ q.u+=dt*q.hiz; q.yol.at(q.u,q.o); }); AR.forEach(({im,l})=>{ l.forEach((q,i)=>{ qu.setFromAxisAngle(Yk,q.o.a); im.setMatrixAt(i,m4.compose(v1.set(q.o.x,YY,q.o.z),qu,v2.set(1,1,1))); }); im.instanceMatrix.needsUpdate=true; });
    ar.forEach((q,i)=>{ qu.setFromAxisAngle(Yk,q.o.a); gI.setMatrixAt(k++,m4.compose(v1.set(q.o.x,YY+.012,q.o.z),qu,v2.set(.56,1,.34))); if(fI) fI.setMatrixAt(i,m4.compose(v1.set(q.o.x+Math.cos(q.o.a)*1.35,YY+.016,q.o.z-Math.sin(q.o.a)*1.35),qu,v2.set(1.0,1,.95))); }); if(fI) fI.instanceMatrix.needsUpdate=true;
    yy.forEach(q=>{ q.u+=dt*q.hiz; q.yol.at(q.u,q.o); }); YA.forEach(({im,l})=>{ l.forEach((q,i)=>{ const w=q.u*15; qu.setFromAxisAngle(Yk,q.o.a+Math.sin(w)*.09); im.setMatrixAt(i,m4.compose(v1.set(q.o.x,(q.h0==null?KY:q.h0)+Math.abs(Math.sin(w))*.022,q.o.z),qu,v2.set(1.12,1.12,1.12))); }); im.instanceMatrix.needsUpdate=true; }); yy.forEach(q=>{ qu.set(0,0,0,1); gI.setMatrixAt(k++,m4.compose(v1.set(q.o.x,(q.h0==null?KY:q.h0)+.012,q.o.z),qu,v2.set(.15,1,.15))); });
    pat.forEach(q=>{ q.a+=dt*q.h; q.o={x:Math.cos(q.a)*q.r,z:Math.sin(q.a)*q.r,a:-(q.a+PI/2)}; }); PT.forEach(({im,l})=>{ l.forEach((q,i)=>{ qu.setFromAxisAngle(Yk,q.o.a); im.setMatrixAt(i,m4.compose(v1.set(q.o.x,C.paten.y,q.o.z),qu,v2.set(1.1,1.1,1.1))); }); im.instanceMatrix.needsUpdate=true; }); pat.forEach(q=>{ qu.set(0,0,0,1); gI.setMatrixAt(k++,m4.compose(v1.set(q.o.x,C.paten.y+.006,q.o.z),qu,v2.set(.15,1,.15))); }); if(gI) gI.instanceMatrix.needsUpdate=true; };
  if(ng) canlilar(0);
  im("araç+yaya");
  /* fıskiye: damlalar köşe gölgelendiricisinde */
  if(C.fiskiye){ const f=C.fiskiye, D=11, n=f.n*D, a=new Float32Array(n*3); for(let i=0;i<n;i++){ a[i*3]=(i%f.n)/f.n*TAU; a[i*3+1]=Math.floor(i/f.n)/D; a[i*3+2]=((i*37)%11)/11; } const g=new T.BufferGeometry(); g.setAttribute("position",new T.BufferAttribute(a,3)); const m=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{tpT:GX.U.tpT,uR:{value:f.r},uH:{value:f.h},uY:{value:f.y},uPx:{value:900},uC:{value:lin(gece?"#9fe6ff":"#eafbff")}},vertexShader:"uniform float tpT,uR,uH,uY,uPx; varying float vA; void main(){ float t=fract(position.y+tpT*.62+position.z*.03); float q=uR*(.35+t*1.05); vec3 p=vec3(cos(position.x)*q,uY+uH*(.55+2.2*t)*(1.-t)*1.05,sin(position.x)*q); vA=smoothstep(0.,.08,t)*(1.-smoothstep(.88,1.,t)); vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; gl_PointSize=clamp(.16*(.7+t*.6)*uPx/-v.z,1.5,26.); }",fragmentShader:"varying float vA; uniform vec3 uC; void main(){ float d=length(gl_PointCoord*2.-1.); float a=(1.-smoothstep(.35,1.,d))*vA*.85; if(a<.01) discard; gl_FragColor=vec4(uC,a);\n#include <encodings_fragment>\n}"}); const p=new T.Points(g,m); p.frustumCulled=false; p.renderOrder=3; p.userData.tik=(x,z,y)=>{ m.uniforms.uPx.value=y; }; sc.add(p); TK.push(p); }
  const kupa=C.kupa?kupaYap():null; if(kupa){ kupa.position.set(C.kupa.x,C.kupa.y,C.kupa.z); kupa.scale.setScalar(C.kupa.s*1.05); sc.add(kupa); }

  im("fıskiye+kupa");
  /* --- deniz canlıları --- */
  const [kx,kzz,khx,khz]=S.kiyi;
  [["#ff8866",-1,.2,7,10,104,0],["#ffbd4d",.1,-1,13,4,128,2.1],["#36b7c4",.35,1,15,5,140,1.2]].slice(0,kad<1?1:kad<2?2:3).forEach(([c,ux,uz,rx,rz,sure,ev],i)=>{ if(S.yelkenYok&&S.yelkenYok.indexOf(i)>=0) return; const mx=kx+ux*(khx+13), mz=kzz+uz*(khz+12), G=new T.Group(), y=SH.modeller.yelkenli(T,HAFIF,geo,c,gece), iz=SH.modeller.kopukIzi(T,GX,gece,3.4,.95); iz.position.set(-1.05,.02,0); G.add(y,iz); G.scale.setScalar(.92); sc.add(G); let t=ev/TAU*sure; const koy=()=>{ const a=t/sure*TAU; G.position.set(mx+Math.cos(a)*rx,suY,mz+Math.sin(a)*rz); G.rotation.y=Math.atan2(-Math.cos(a)*rz,-Math.sin(a)*rx); y.position.y=Math.sin(t*1.3+ev)*.035; y.rotation.set(.10+Math.sin(t*.9+ev)*.045,0,Math.sin(t*1.1+ev)*.03); }; koy(); if(!sakin) TIK.push(dt=>{ t+=dt; koy(); }); });
  const pt=GX.patlatici(sc);
  if(!gece){ const mt=GX.martilar({cx:kx,cz:kzz,yay:Math.max(khx,khz)*2.2,n:mob?6:10,y:9,gece}); sc.add(mt); if(!sakin){ const N=GX.yunuslar(sc,{suY,n:3,yer:()=>{ const s=Math.random()<.5?-1:1; return [kx+(Math.random()-.5)*khx,kzz+(khz+8+Math.random()*4)*(s>0?1:-1),s>0?0:PI]; },sicrat:(x,y,z)=>pt.at("toz",x,y,z,{n:12,renk:["#eafcff","#ffffff"],boy:.30,guc:1.3,omur:.9})}); TIK.push(dt=>N.tik(dt)); const b=SH.modeller.balonModeli(T,HAFIF,geo), G=new T.Group(); b.scale.setScalar(1.15); G.add(b); sc.add(G); let t=30; const koy=()=>{ const a=t*.019; G.position.set(kx+Math.cos(a)*(khx+4),12.5+Math.sin(t*.31)*.7,kzz+Math.sin(a)*(khz+4)); G.rotation.set(Math.sin(t*.4)*.03,t*.05,Math.sin(t*.33)*.035); }; koy(); TIK.push(dt=>{ t+=dt; koy(); }); } }
  im("deniz canlı");
  /* gezici klinik teknesi: iskelede bekler, seferde adanın çevresini dolaşır */
  let GM=null; if(S.gemi){ const G=new T.Group(), m=gemiYap(gece), iz=SH.modeller.kopukIzi(T,GX,gece,4.2,1.25); iz.position.set(-1.35,.02,0); m.scale.setScalar(1.12); G.add(m,iz); sc.add(G); GM={G,m,iz,t:0,k:0,faz:"idle"}; const yol=dongu(khx+9.5,khz+9.5,9,1,kx,kzz), o={}; const u0=(()=>{ let e=1e9,b=0; for(let i=0;i<240;i++){ yol.at(yol.L*i/240,o); const d=Math.hypot(o.x-S.gemi[0]-3,o.z-S.gemi[1]); if(d<e){ e=d; b=yol.L*i/240; } } return b; })(); let u=u0; if(!sakin||1) TIK.push(dt=>{ GM.t+=dt; const git=GM.faz==="sailing"; GM.k+=((git?1:0)-GM.k)*(1-Math.exp(-dt*.55)); if(git&&GM.k>.3&&!sakin) u+=dt*1.5; else if(!git&&GM.k<.05) u=u0; yol.at(u,o); const k=sstep(0,1,GM.k); G.position.set(lerp(S.gemi[0],o.x,k),suY,lerp(S.gemi[1],o.z,k)); G.rotation.y=lerp(S.gemi[2]||0,o.a,k); m.position.y=Math.sin(GM.t*1.2)*.04; m.rotation.set(Math.sin(GM.t*.9)*.03,0,Math.sin(GM.t*.7)*.018); iz.visible=GM.k>.06; iz.material.uniforms.uG.value=(gece?.45:.85)*k; }); }
  if(krpS.length){ const o=GX.haleler(krpS,{guc:gece?.9:.5,kirp:1}); sc.add(o); TK.push(o); }
  if(halS.length){ const o=GX.haleler(halS,{guc:gece?.60:.34}); sc.add(o); TK.push(o); } if(lekS.length&&gece) sc.add(GX.lekeler(lekS));
  if(!sakin){ const tur=kis?"kar":gece?"atesbocegi":mevsim==="guz"?"yaprak":mevsim==="bahar"?"tac":"polen", o=GX.hava(tur,{yogun:kad>=2?1.15:kad===1?.8:.45,kutu:[58,20,58],boy:kis?1.15:1}); if(o){ sc.add(o); TK.push(o); } }
  im("gemi+hale+hava");
  let secCer=cerceveYap("#25e0c8",false); secCer.visible=false; sc.add(secCer);

  /* ---------------------------------------------------------------- */
  /* 5) KAMERA: ataletli, parmak altında, yaylı sınırlar               */
  /* ---------------------------------------------------------------- */
  const MY=.6, DMIN=13, DMAX=dmax, PMIN=.26, PMAX=1.24, SX=S.sinir[0], SZ=S.sinir[1], MX=S.kiyi[0], MZ=S.kiyi[1];
  const K={x:MX,y:MY,z:MZ,yaw:S.yaw,pit:.84,d:Math.min(DMAX,44)}, H={x:0,z:0,yaw:0,pit:0,tek:0}; let ekX=0, ekZ=0, ofs=0, ofsH=0, ofx=0, ofxH=0, W=2, Hh=2, pr=1, tw=null, dok=performance.now();
  const ptr=new Map(); let mod=null, G=null, karar=null, cevir=false, onc=null, son2=0, ilk=null, tapT=0, tapX=0, tapY=0, tasindi=false, cokParmak=false, TP=null;
  const R1=new T.Vector3(), R2=new T.Vector3();
  const kamKur=()=>{ const c=Math.cos(K.pit),s=Math.sin(K.pit); cam.position.set(K.x+K.d*Math.sin(K.yaw)*c,K.y+K.d*s,K.z+K.d*Math.cos(K.yaw)*c); cam.lookAt(K.x,K.y,K.z);
    /* yakın düzlem kamera yükseldikçe uzaklaşır: 16 bit derinlikte pencere ve yol çizgileri titremez */
    const yn=clamp((cam.position.y-15.5)*s*.9,1.1,60), dg=Math.abs(yn-cam.near)>cam.near*.08; if(dg) cam.near=yn; if(Math.abs(ofs)>.5||Math.abs(ofx)>.5) cam.setViewOffset(W,Hh,ofx,ofs,W,Hh); else if(cam.view) cam.clearViewOffset(); else if(dg) cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
  /* ekran noktasının yerdeki karşılığı */
  const yere=(px,py,y0)=>{ R1.set(px/W*2-1,1-py/Hh*2,.5).unproject(cam).sub(cam.position).normalize(); const y=y0==null?.1:y0, eg=Math.min(R1.y,-.045); const t=Math.min((y-cam.position.y)/eg,K.d*3.2); return {x:cam.position.x+R1.x*t,z:cam.position.z+R1.z*t}; };
  const kenarda=(v,l)=>Math.abs(v)>l?Math.sign(v)*(Math.abs(v)-l):0;
  /* sınır dışına çekerken direnç */
  const it=(dx,dz)=>{ const ox=kenarda(K.x-MX,SX+ekX), oz=kenarda(K.z-MZ,SZ+ekZ); if(ox*dx>0) dx*=Math.max(0,.42-Math.abs(ox)*.075); if(oz*dz>0) dz*=Math.max(0,.42-Math.abs(oz)*.075); K.x+=dx; K.z+=dz; return [dx,dz]; };
  /* yakınlaşma sınırında da direnç: en çok %20 aşar, bırakınca yaylanıp döner */
  const mesafe=f=>{ let l=Math.log(K.d), u=Math.log(f); const a=Math.log(DMIN), b=Math.log(DMAX); if(u<0&&l+u<a){ if(l>a){ u+=l-a; l=a; } l=a-(.20-(.20-(a-l))*Math.exp(u*2.2)); } else if(u>0&&l+u>b){ if(l<b){ u-=b-l; l=b; } l=b+(.16-(.16-(l-b))*Math.exp(-u*2.2)); } else l+=u; K.d=Math.exp(l); };
  const iki=()=>{ const [a,b]=[...ptr.values()]; return {mx:(a.x+b.x)/2,my:(a.y+b.y)/2,d:Math.max(20,Math.hypot(b.x-a.x,b.y-a.y)),a:Math.atan2(b.y-a.y,b.x-a.x),ay:a.y,by:b.y}; };
  const fark=a=>{ a=(a+PI)%TAU; if(a<0) a+=TAU; return a-PI; };
  const basla=()=>{ H.x=H.z=H.yaw=H.pit=H.tek=0; kamKur(); if(ptr.size===1){ const p=[...ptr.values()][0]; mod=p.don?"don":"kay"; G=yere(p.x,p.y); onc={x:p.x,y:p.y}; } else if(ptr.size>=2){ mod="iki"; karar=null; onc=ilk=iki(); G=yere(onc.mx,onc.my); } else mod=null; };
  const yerel=e=>{ const k=cv.getBoundingClientRect(); return [e.clientX-k.left,e.clientY-k.top]; };
  const bas=e=>{ if(e.pointerType==="mouse"&&e.button>2) return; if(ptr.size>=2) return; dok=performance.now(); tw=null; ekX=ekZ=0; const [x,y]=yerel(e); if(!ptr.size){ tasindi=false; cokParmak=false; tapT=dok; } else cokParmak=true; ptr.set(e.pointerId,{x,y,x0:x,y0:y,don:e.pointerType==="mouse"&&(e.button===2||e.ctrlKey||e.shiftKey)}); try{ cv.setPointerCapture(e.pointerId); }catch(q){} basla(); OL.tut&&OL.tut(); };
  const surukle=e=>{ const p=ptr.get(e.pointerId); if(!p) return; const [x,y]=yerel(e); p.x=x; p.y=y; dok=performance.now(); if(Math.hypot(x-p.x0,y-p.y0)>9) tasindi=true; };
  const birakP=e=>{ const p=ptr.get(e.pointerId); if(!p) return; hareketIsle(.016); ptr.delete(e.pointerId); const t=dok=performance.now(); if(ptr.size){ const hx=H.x,hz=H.z; basla(); H.x=hx*.3; H.z=hz*.3; return; } if(e.type==="pointercancel"){ mod=null; return; } if(!tasindi&&!cokParmak&&t-tapT<420){ mod=null; H.x=H.z=0; dokun(p.x,p.y,t); return; } if(t-son2>90){ H.x=H.z=H.yaw=H.pit=0; } mod=null; };
  const teker=e=>{ e.preventDefault(); dok=performance.now(); tw=null; const [x,y]=yerel(e); if(e.ctrlKey&&Math.abs(e.deltaY)<30){ TP={x,y}; H.tek+=e.deltaY*.010; } else { TP={x,y}; H.tek+=clamp(e.deltaY,-120,120)*.0016; } };
  const tus=e=>{ const a={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]; dok=performance.now(); if(a){ const s=K.d*.055*3.4,c=Math.cos(K.yaw),n=Math.sin(K.yaw); H.x+=(a[0]*c+a[1]*n)*s; H.z+=(-a[0]*n+a[1]*c)*s; e.preventDefault(); } else if(e.key==="+"||e.key==="="){ TP=null; H.tek-=.22; } else if(e.key==="-"){ TP=null; H.tek+=.22; } else if(e.key==="q"||e.key==="e") H.yaw+=e.key==="q"?-1.1:1.1; };
  cv.addEventListener("pointerdown",bas); cv.addEventListener("pointermove",surukle); cv.addEventListener("pointerup",birakP); cv.addEventListener("pointercancel",birakP); cv.addEventListener("wheel",teker,{passive:false}); kap.addEventListener("keydown",tus); const menuYok=e=>e.preventDefault(); cv.addEventListener("contextmenu",menuYok);
  /* parmak hareketi karede bir işlenir: titreme ve boşa hesap olmaz */
  const hareketIsle=dt=>{
    if(mod==="kay"&&tasindi){ const p=[...ptr.values()][0]; if(!p) return; if(p.x===onc.x&&p.y===onc.y){ H.x*=.7; H.z*=.7; return; } kamKur(); const C1=yere(p.x,p.y), [dx,dz]=it(G.x-C1.x,G.z-C1.z); kamKur(); G=yere(p.x,p.y); onc={x:p.x,y:p.y}; son2=performance.now(); H.x=lerp(H.x,clamp(dx/dt,-90,90),.42); H.z=lerp(H.z,clamp(dz/dt,-90,90),.42); K.y=lerp(K.y,MY,.08); }
    else if(mod==="don"){ const p=[...ptr.values()][0]; if(!p) return; const dx=p.x-onc.x,dy=p.y-onc.y; if(dx||dy){ K.yaw-=dx*.0062; K.pit=clamp(K.pit+dy*.0050,PMIN-.06,PMAX+.06); H.yaw=lerp(H.yaw,-dx*.0062/dt,.4); son2=performance.now(); } onc={x:p.x,y:p.y}; }
    else if(mod==="iki"&&ptr.size>=2){ const n=iki(); if(!karar){ const o=n.d/ilk.d, a=Math.abs(fark(n.a-ilk.a)), dy=n.my-ilk.my; if(Math.abs(o-1)>.05||a>.13||Math.abs(n.mx-ilk.mx)>20){ karar="olcek"; tasindi=true; cevir=a>.13; } else if(Math.abs(dy)>15&&Math.sign(n.ay-ilk.ay)===Math.sign(n.by-ilk.by)){ karar="egim"; tasindi=true; } if(!karar) return; onc=n; kamKur(); G=yere(n.mx,n.my); H.a0=n.a; H.don=cevir; return; }
      if(karar==="egim"){ const dy=n.my-onc.my; let p2=K.pit+dy*.0058; if(p2<PMIN||p2>PMAX) p2=K.pit+dy*.0014; K.pit=clamp(p2,PMIN-.09,PMAX+.09); K.yaw-=(n.mx-onc.mx)*.0030; }
      else { mesafe(onc.d/n.d); if(!H.don&&Math.abs(fark(n.a-H.a0))>.14) { H.don=true; onc.a=n.a; } if(H.don) K.yaw+=fark(n.a-onc.a); kamKur(); const C1=yere(n.mx,n.my), [dx,dz]=it(G.x-C1.x,G.z-C1.z); kamKur(); G=yere(n.mx,n.my); H.x=lerp(H.x,clamp(dx/dt,-60,60),.3); H.z=lerp(H.z,clamp(dz/dt,-60,60),.3); }
      onc=n; son2=performance.now(); }
  };
  const yumus=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2, cikis=k=>1-Math.pow(1-k,3);
  /* yumuşak geçiş: {x,z,y,yaw,pit,d} · sure 0 ya da az hareket: doğrudan */
  const git=(h,sure,o)=>{ o=o||{}; H.x=H.z=H.yaw=H.pit=H.tek=0; const s={}; ["x","y","z","yaw","pit","d"].forEach(k=>{ s[k]=h[k]==null?K[k]:h[k]; }); ekX=Math.max(0,Math.abs(s.x-MX)-SX); ekZ=Math.max(0,Math.abs(s.z-MZ)-SZ); if(sakin||!sure){ Object.assign(K,s); K.yaw=fark(K.yaw); tw=null; o.bitti&&o.bitti(); return; } const b=Object.assign({},K); s.yaw=b.yaw+fark(s.yaw-b.yaw); if(o.tur) s.yaw=b.yaw+o.tur; tw={b,s,t:0,m:sure/1000,e:o.e||yumus,bitti:o.bitti}; dok=performance.now(); };
  const kamTik=dt=>{ let oyn=false;
    if(tw){ tw.t+=dt; const k=clamp(tw.t/tw.m,0,1),e=tw.e(k); ["x","y","z","yaw","pit"].forEach(q=>{ K[q]=lerp(tw.b[q],tw.s[q],e); }); K.d=Math.exp(lerp(Math.log(tw.b.d),Math.log(tw.s.d),e)); oyn=true; if(k>=1){ const f=tw.bitti; tw=null; K.yaw=fark(K.yaw); f&&f(); } }
    else if(ptr.size){ hareketIsle(dt); oyn=true; }
    else { const u=Math.exp(-dt*4.4); if(Math.abs(H.x)+Math.abs(H.z)>.04){ it(H.x*dt,H.z*dt); H.x*=u; H.z*=u; oyn=true; } if(Math.abs(H.yaw)>.01){ K.yaw+=H.yaw*dt; H.yaw*=u; oyn=true; }
      if(Math.abs(H.tek)>.0015){ const f=H.tek*(1-Math.exp(-dt*13)); H.tek-=f; const q=TP||{x:W/2-ofx,y:Hh/2-ofs}; kamKur(); const a=yere(q.x,q.y); mesafe(Math.exp(f)); kamKur(); const b=yere(q.x,q.y); it(a.x-b.x,a.z-b.z); oyn=true; }
      const y=1-Math.exp(-dt*8.5), ox=kenarda(K.x-MX,SX+ekX),oz=kenarda(K.z-MZ,SZ+ekZ); if(ox||oz){ K.x-=ox*y; K.z-=oz*y; if(ox*H.x>0) H.x*=.8; if(oz*H.z>0) H.z*=.8; if(Math.abs(ox)+Math.abs(oz)>.004) oyn=true; } const od=clamp(K.d,DMIN,DMAX); if(od!==K.d){ K.d+=(od-K.d)*y; if(Math.abs(K.d-od)>.01) oyn=true; } const op=clamp(K.pit,PMIN,PMAX); if(op!==K.pit){ K.pit+=(op-K.pit)*y; oyn=true; } if(!oyn&&Math.abs(K.yaw)>PI) K.yaw=fark(K.yaw); }
    if(Math.abs(ofsH-ofs)>.4||Math.abs(ofxH-ofx)>.4){ const k=sakin?1:1-Math.exp(-dt*7.5); ofs+=(ofsH-ofs)*k; ofx+=(ofxH-ofx)*k; oyn=true; } else { ofs=ofsH; ofx=ofxH; } return oyn; };

  /* --- dokunma: bina kutuları, işaretler, sonra yer --- */
  const kutuCarp=(x,z,hx,hz,y1)=>{ const o=cam.position,d=R2; let a=0,b=1e9; const q=(p,v,l,u)=>{ if(Math.abs(v)<1e-6) return p>=l&&p<=u; let t1=(l-p)/v,t2=(u-p)/v; if(t1>t2){ const t=t1; t1=t2; t2=t; } a=Math.max(a,t1); b=Math.min(b,t2); return a<=b; }; return q(o.x,d.x,x-hx,x+hx)&&q(o.z,d.z,z-hz,z+hz)&&q(o.y,d.y,0,y1)?a:null; };
  const dokun=(px,py,t)=>{ kamKur(); if(t-(dokun.t||0)<320&&Math.hypot(px-dokun.x,py-dokun.y)<34){ dokun.t=0; yaklas(px,py); return; } dokun.t=t; dokun.x=px; dokun.y=py;
    if(OL.etiketDokun&&OL.etiketDokun(px,py)) return; R2.set(px/W*2-1,1-py/Hh*2,.5).unproject(cam).sub(cam.position).normalize(); let en=1e9,sec=null; S.arsalar.forEach(p=>{ const b=bin.get(p.id), t=kutuCarp(p.x,p.z,p.tur==="bina"?1.95:2.2,p.tur==="bina"?1.95:2.2,b?b.B.boy*.94:.25); if(t!=null&&t<en){ en=t; sec={arsa:p}; } }); (S.noktalar||[]).forEach(n=>{ const k=n.kutu,t=kutuCarp(k[0],k[1],k[2],k[3],k[4]); if(t!=null&&t<en){ en=t; sec={nokta:n}; } }); OL.dokun&&OL.dokun(sec); };
  const yaklas=(px,py)=>{ const g=yere(px,py), d2=K.d<DMIN*1.35?Math.min(DMAX,36):Math.max(DMIN,K.d*.52), f=d2/K.d; git({x:clamp(g.x+(K.x-g.x)*f,MX-SX,MX+SX),z:clamp(g.z+(K.z-g.z)*f,MZ-SZ,MZ+SZ),y:MY,d:d2},380,{e:cikis}); OL.yaklasti&&OL.yaklasti(); };

  /* ---------------- boyut, kalite, döngü ---------------- */
  const prSec=()=>Math.min(window.devicePixelRatio||1,kad>=3?2:kad===2?(mob?1.7:2):kad===1?1.5:1.1); let bT=0;
  const boyutla=hemen=>{ const w=Math.max(2,kap.clientWidth), hh=Math.max(2,kap.clientHeight), p=prSec(); if(w===W&&hh===Hh&&p===pr&&!hemen) return; W=w; Hh=hh; pr=p; cam.aspect=W/Hh; cam.fov=W>Hh?28:32; cam.updateProjectionMatrix(); r.setPixelRatio(pr*(PH?1:olc)); r.setSize(W,Hh,false); if(PH) PH.boyut(W,Hh,pr); };
  const ro=window.ResizeObserver?new ResizeObserver(()=>{ clearTimeout(bT); bT=setTimeout(()=>{ if(canli) boyutla(); },120); }):null; if(ro) ro.observe(kap); const pencere=()=>{ clearTimeout(bT); bT=setTimeout(()=>{ if(canli) boyutla(); },160); }; if(!ro) addEventListener("resize",pencere);
  const YON=GX.yonetici(KB,D=>{ kad=D.kademe; olc=D.olcek; const g=sun.castShadow; sun.castShadow=kad>0; if(PH&&kad>0) PH.kalite(kad,olc); else if(PH){ PH.birak(); PH=null; sis(false); } pr=0; boyutla(true); if(g!==sun.castShadow||g) golgeKir=true; });
  /* ayrıntı seçimi: çok uzaktan binalar tek ağ; yakında her bina kendi uzaklığına göre üç sürümden birini alır */
  const lodSec=()=>{ const u=uzak===null?K.d>ESIK:uzak?K.d>ESIK-3:K.d>ESIK+2; if(u!==uzak){ if(uzak) golgeKir=true; uzak=u; LOD.forEach(q=>{ if(!q.tum) q.im.geometry=u?q.u:q.y; }); if(uzM) uzM.visible=u; bin.forEach(b=>{ b.m.visible=!u; }); } };
  const FR=new T.Frustum(), FM=new T.Matrix4(), KU=new T.Sphere(new T.Vector3(),2.3), SUZ=()=>LOD.some(q=>q.tum);
  const suz=hepsi=>{ FR.setFromProjectionMatrix(FM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)); const p=cam.position, Y2=(YAKIN-4)*(YAKIN-4); LOD.forEach(q=>{ const a=q.tum; if(!a) return; const A1=q.im.instanceMatrix.array, B1=q.im2.instanceMatrix.array; let k=0,j=0; for(let o=0;o<a.length;o+=16){ const x=a[o+12],y=a[o+13],z=a[o+14]; let D1=A1,n=k; if(!hepsi){ KU.center.set(x,y+1,z); if(!FR.intersectsSphere(KU)) continue; if(uzak||(x-p.x)*(x-p.x)+(y-p.y)*(y-p.y)+(z-p.z)*(z-p.z)>Y2){ D1=B1; n=j++; } else k++; } else k++; n*=16; for(let i=0;i<16;i++) D1[n+i]=a[o+i]; } q.im.count=k; q.im2.count=j; q.im.instanceMatrix.needsUpdate=q.im2.instanceMatrix.needsUpdate=true; }); };
  let lodN=0; const lodTik=bosta=>{ lodSec();
    if(!uzak){ const c=cam.position, yap=lodN++%2===0; let en=null, ed=1e9, tur=0; bin.forEach(b=>{ const d=Math.hypot(b.p.x-c.x,b.B.boy*.5-c.y,b.p.z-c.z), y=d<YAKIN+(b.m.geometry===b.y?3:0); if(y){ if(b.y) b.m.geometry=b.y; else if(d<ed){ ed=d; en=b; tur=1; } } else if(b.a) b.m.geometry=b.a; else if(d<YAKIN+26&&d<ed){ ed=d; en=b; tur=2; } }); if(en&&yap){ tur===1?yakinYap(en):araYap(en); if(tur===1) golgeKir=true; } }
    if(golgeKir&&(bosta||!hazir)){ golgeKir=false; if(SUZ()) suz(true); r.shadowMap.needsUpdate=true; suzHep=true; return; } if((!bosta||suzHep)&&SUZ()){ suzHep=false; suz(false); } };
  let raf=0, son=performance.now(), T0=0, bos=false, bekleyen=null, sayac=0, ortu=false, pil=!!(GX.kalite.pil&&GX.kalite.pil());
  const ciz=()=>{ if(PH&&!PH.bozuk){ PH.odak(K.d,Math.max(5,K.d*(K.pit<.5?.62:.40)),.5+ofs/Hh,kad>=2?.62:.42); PH.ciz(sc,cam); } else { r.setRenderTarget(null); r.render(sc,cam); } };
  const isle=(dt,t,ham)=>{
    GX.zaman(dt); const oyn=kamTik(tw&&ham?clamp(ham,dt,.12):dt); kamKur(); if(oyn) dok=Math.max(dok,t-1800); lodTik(!oyn); const su=C.su.material.uniforms.uSis.value; su.set(K.d+80,K.d+250); sc.fog.near=K.d+55; sc.fog.far=K.d+250;
    for(let i=0;i<TIK.length;i++) TIK[i](dt); if(ng&&!sakin) canlilar(dt); pt.tik(dt); const yp=Hh*pr*(PH?olc:olc)/(2*FOV); for(let i=0;i<TK.length;i++) TK[i].userData.tik(K.x,K.z,yp);
    if(kupa&&!sakin) kupa.rotation.y=T0*.8; tacG.children.forEach(q=>{ const k=q.userData; q.rotation.y=sakin?S.yaw:Math.sin(T0*.9+k.f)*.75+S.yaw; q.position.y=k.y+(sakin?0:Math.sin(T0*1.7+k.f)*.07); }); if(secCer.visible){ const s=1+(sakin?0:Math.sin(T0*3.2)*.012); secCer.scale.set(s,1,s); }
    if(bekleyen&&!ptr.size&&!tw){ const f=bekleyen; bekleyen=null; dene(f); } };
  const kare=t=>{ if(!canli) return; raf=requestAnimationFrame(kare); if(document.hidden||kayip) return; const ham=(t-son)/1000; if(!cv.isConnected){ if(ham>2){ son=t; OL.koptu&&OL.koptu("ekran"); } return; } if(++sayac%20===0){ ortu=!!document.querySelector("dialog[open],.modal:not(.alt-kat)"); pil=!!(GX.kalite.pil&&GX.kalite.pil()); } const dur=t-dok>2600&&!tw&&!ptr.size; if(ham<(ortu?.095:dur||pil?.0305:.0072)) return; son=t; const dt=clamp(ham,.001,.05); T0+=dt; if(!dur&&!bos&&!ortu&&!pil&&T0>1.5) YON.tik(ham,t); bos=dur||ortu;
    isle(dt,t,ham); ciz(); OL.kare&&OL.kare(dt,t); };
  let kayip=false; const kaybi=e=>{ if(!canli) return; e.preventDefault(); kayip=true; dene(()=>GX.kalite.dusur(kad)); setTimeout(()=>{ if(canli) OL.koptu&&OL.koptu("baglam"); },350); }; cv.addEventListener("webglcontextlost",kaybi);

  /* --- canlı veri: yalnız değişen arsalar yeniden kurulur --- */
  const guncelle=S2=>{ if(!canli) return true; if(S2.gx!==S.gx||S2.gz!==S.gz||S2.id!==S.id) return false; const yap=()=>{ let deg=false; const yeni=new Map(S2.arsalar.filter(p=>p.tur==="bina").map(p=>[p.id,p])); [...bin.keys()].forEach(id=>{ const b=bin.get(id),p=yeni.get(id); if(!p||anahtar(p)!==b.k){ binaSil(b); bin.delete(id); deg=true; } }); yeni.forEach((p,id)=>{ const b=bin.get(id); if(b){ if(b.p.sira!==p.sira||b.p.ben!==p.ben) deg=true; b.p=p; } else { const once=S.arsalar.find(q=>q.id===id), nb=binaKoy(p); bin.set(id,nb); yakinYap(nb); deg=true; if(once&&once.kat>=0&&p.kat>once.kat&&!sakin){ tini("build"); pt.at("konfeti",p.x,2,p.z,{n:60,guc:2.4,yuk:6,boy:.24,omur:2.6}); pt.at("toz",p.x,.2,p.z,{n:20,guc:1.8,boy:.5,omur:1.2}); } } }); S.arsalar=S2.arsalar; if(deg) binaEk(); }; if(ptr.size||tw) bekleyen=yap; else yap(); return true; };

  im("kamera"); boyutla(true); kamKur(); im("boyut");
  /* ilk kare: gölgelendiriciler perde kapalıyken, çizilecek hedefe göre bir kez derlenir */
  let hazir=false; const derle=()=>{ const rt=PH?new T.WebGLRenderTarget(4,4):null; if(rt) r.setRenderTarget(rt); try{ r.compile(sc,cam); } finally{ r.setRenderTarget(null); rt&&rt.dispose(); } };
  const hazirla=async()=>{ if(hazir) return true; let ok=false; try{ ok=!!GX.isit&&await (PH&&PH.isitL?GX.isit(r,PH.isitL(sc,cam)):GX.isit(r,sc,cam,!!PH)); }catch(e){ console.warn("ısıtma",e); } if(!canli) return false; if(!ok) dene(derle); im("derle"); kamKur(); lodTik(true); ciz(); im("ilk çizim"); hazir=true; son=dok=performance.now(); raf=requestAnimationFrame(kare); return true; };
  const D={ S,K,kap,cv,OLC,cizer:r,sc,cam, get canli(){ return canli; }, get hazir(){ return hazir; }, hazirla, get w(){ return W; }, get h(){ return Hh; }, get kad(){ return kad; }, istat:()=>({kad,olc,cagri:PH?PH.istat.cagri:r.info.render.calls,ucgen:PH?PH.istat.ucgen:r.info.render.triangles,geo:r.info.memory.geometries,doku:r.info.memory.textures,prog:r.info.programs.length}),
    adim(dt,c){ T0+=dt; isle(dt,performance.now()); if(c) ciz(); },
    ilerlet(sn){ const n=Math.max(1,Math.round(sn*30)),t=performance.now(); for(let i=0;i<n;i++){ T0+=1/30; isle(1/30,t); } ciz(); OL.kare&&OL.kare(1/30,t); }, git, guncelle, dmax:DMAX, dmin:DMIN, isin:()=>{ dok=performance.now(); }, bina:id=>bin.get(id)||null,
    /* sahnenin o anki görüntüsü (2B tuval): yeniden kurulum sürerken ekranda kalır */
    foto(){ if(!canli||kayip||!hazir||r.getContext().isContextLost()) return null; const c=document.createElement("canvas"); c.width=cv.width; c.height=cv.height; c.className="sh-foto"; ciz(); c.getContext("2d").drawImage(cv,0,0); return c; },
    ekran(x,y,z,o){ R1.set(x,y,z).project(cam); o.x=(R1.x*.5+.5)*W; o.y=(.5-R1.y*.5)*Hh; o.on=R1.z<1&&R1.z>-1; return o; },
    bosluk(ust,alt,sol){ ofsH=(alt-ust)/2; ofxH=-(sol||0)/2; dok=performance.now(); },
    /* seçilen yapı: üst ve alt örtünün arasında kalan boşluğa sığacak uzaklık */
    odak(x,z,boy,ust,alt,ms,o){ o=o||{}; ust+=o.pay==null?40:o.pay; const sol=o.sol||0, bh=Math.max(150,Hh-ust-alt), pit=o.pit||clamp(K.pit,.52,.92), dik=boy*Math.cos(pit)+5.0*Math.sin(pit)+1.1, tan=Math.tan(cam.fov*PI/360), d=clamp(Math.max(dik/(2*tan)*Hh/bh,6.0/(2*tan*cam.aspect)*W/Math.max(120,W-sol),o.enAz||17),DMIN,DMAX); ofsH=(alt-ust)/2; ofxH=-sol/2; git({x,z,y:Math.min(2.2,boy*.40),d:o.d||d,pit,yaw:o.yaw==null?K.yaw:o.yaw},ms==null?760:ms,o); },
    secili(x,z,renk,buyuk){ if(x==null){ secCer.visible=false; return; } secCer.visible=true; secCer.position.set(x,.14,z); if(renk) secCer.userData.u.uC.value.copy(lin(renk)); },
    gemi(faz){ if(GM) GM.faz=faz; }, patlat:(tur,x,y,z,o)=>pt.at(tur,x,y,z,o||{}),
    birak(){ if(!canli) return; canli=false; cancelAnimationFrame(raf); clearTimeout(bT); if(ro) ro.disconnect(); removeEventListener("resize",pencere); kap.removeEventListener("keydown",tus); cv.removeEventListener("webglcontextlost",kaybi); dene(()=>pt.birak());
      /* ortak geometriler de bırakılır: verisi durur, ama kapanan çiziciyi bellekte tutan bağ kopar */
      dene(()=>{ LOD.forEach(q=>{ q.y.dispose(); q.u.dispose(); q.im.dispose&&q.im.dispose(); q.im2&&q.im2.dispose(); }); bin.forEach(binaSil); sc.traverse(q=>{ q.geometry&&q.geometry.dispose(); }); birakN(sc); }); dene(()=>{ if(sc.environment) sc.environment.dispose(); }); dene(()=>PH&&PH.birak()); dene(()=>GX.sahneBitti()); PG.clear(); dene(()=>{ r.dispose(); r.forceContextLoss(); }); cv.remove(); bin.clear(); TK.length=TIK.length=0; } };
  return D;
}

/* ------------------------------------------------------------------ */
/* 6) ETİKETLER: binaların adları ve dokunulabilir yer işaretleri       */
/* ------------------------------------------------------------------ */
/* Etiketler DOM'dadır ama dokunuşu tuval alır: üstünden de sürüklenebilir. Çakışan etiketlerden önemsiz olan gizlenir. */
const CZ={ shGemi:'<path d="M3.500 14.500h17l-2.200 4.700H5.700z"/><path d="M6.500 14.500V9.500h11v5M9.500 9.500V6h5v3.500M9.500 12h.01M14.500 12h.01"/><path d="M3 21.500c1.500-.9 3-.9 4.500 0s3 .9 4.500 0 3-.9 4.500 0 3 .9 4.500 0"/>',
  shAlkis:'<path d="M8.200 12.200 5.600 9.600a1.300 1.300 0 0 1 1.900-1.900l4.200 4.200M9.800 9.700 7.400 7.300a1.300 1.300 0 0 1 1.900-1.900l4.600 4.600M12.100 8 10.900 6.800a1.300 1.300 0 0 1 1.900-1.900l4.800 4.800c2.500 2.500 2.700 6.200.4 8.500s-6 2.100-8.500-.4l-4-4a1.300 1.300 0 0 1 1.900-1.900"/><path d="M16.500 3.500v2M20 5l-1.400 1.400M20.800 8.500h-2"/>',
  shEv:'<path d="M4 11.200 12 4.500l8 6.700V19a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19z"/><path d="M12 10.500v5M9.500 13h5"/>', shLiman:'<circle cx="12" cy="5.200" r="2.100"/><path d="M12 7.300V20.500M8.500 10.500h7M4.500 13.500c.4 4 3.300 7 7.500 7s7.100-3 7.500-7M4.500 13.500 3 15.500M4.500 13.500l2.200 1.200M19.500 13.500l1.500 2M19.500 13.500l-2.200 1.200"/>',
  shParmak:'<path d="M9 11.500V5.300a1.600 1.600 0 0 1 3.200 0v5.200l4.700 1a2.300 2.300 0 0 1 1.800 2.700l-.7 3.600a3.600 3.600 0 0 1-3.500 2.900h-2.700a3.600 3.600 0 0 1-2.900-1.500l-3.100-4.400a1.500 1.500 0 0 1 2.300-1.900z"/>' };
Object.keys(CZ).forEach(k=>{ if(U.CIZGI&&!U.CIZGI[k]) U.CIZGI[k]=CZ[k]; });

function etiketKur(kap,D,o){
  const kat=h("div",{class:"sh-etk","aria-hidden":"true"}), L=new Map(), nk={x:0,y:0,on:false}; kap.append(kat);
  let secId=null, sayac=0, gizli=true, yakinDi=null, S=null;
  const yap=(id,tur)=>{ const el=h("div",{class:"sh-et"}); kat.append(el); const q={id,tur,el,w:0,h:0,x:0,y:0,z:0,ax:-999,sx:-999,sy:-999,kd:0,gor:false,imza:"",on:0}; L.set(id,q); return q; };
  const olc=q=>{ q.w=q.el.offsetWidth; q.h=q.el.offsetHeight; };
  const renkli=(el,c)=>{ el.style.setProperty("--r",c); };
  /* bina etiketi: madalya, ad */
  const binaEt=(p,b)=>{ const q=L.get(p.id)||yap(p.id,"bina"), ad=p.ben?(o.benAd||"Kliniğin"):kisalt(p.e&&p.e.nick,16), im=[ad,p.sira,p.ben,p.renk,secId===p.id].join("|"); q.p=p; q.x=p.x; q.z=p.z; q.y=(b?b.B.boy:2)+(p.sira?1.38:p.ben?.72:.50);
    if(q.imza!==im){ q.imza=im; q.el.className="sh-et"+(p.ben?" ben":"")+(p.sira?" s"+p.sira:"")+(secId===p.id?" sec":"")+(q.gor?" gor":""); renkli(q.el,p.renk||"#26a69a"); q.el.replaceChildren(p.sira?h("i",{class:"no"},String(p.sira)):p.ben?h("i",{class:"no"},U.ik("yildiz",13)):h("i",{class:"nk"}), h("span",null,ad)); q.w=0; } return q; };
  /* yer işareti: yuvarlak düğme görünümü, yakında adıyla; hazırsa dikkat çeker */
  const noktaEt=n=>{ const q=L.get(n.id)||yap(n.id,"nokta"), d=o.nokta(n)||{}; q.n=n; q.x=n.x; q.y=n.y; q.z=n.z; q.d=d; const im=[d.ik,d.ad,d.hazir,!!yakinDi,d.renk].join("|");
    if(q.imza!==im){ q.imza=im; q.el.className="sh-et yer"+(d.hazir?" hazir":"")+(yakinDi||d.hazir||d.acik?" acik":"")+(q.gor?" gor":""); renkli(q.el,d.renk||"#0fa293"); q.halka=d.oran==null?null:U.halka({boy:44,kalin:4,oran:d.oran,renk:d.renk||"#0fa293",ic:U.ik(d.ik,22)}); q.el.replaceChildren(h("i",{class:"im"},q.halka?q.halka.el||q.halka:U.ik(d.ik,24)), h("span",null,d.hazir||d.ad)); q.w=0; }
    else if(q.halka&&q.halka.oran&&d.oran!=null) q.halka.oran(d.oran); return q; };
  const esitle=S2=>{ S=S2||S; if(!S) return; const var_=new Set(); S.arsalar.forEach(p=>{ if(p.tur!=="bina") return; var_.add(p.id); binaEt(p,D.bina(p.id)); }); (S.noktalar||[]).forEach(n=>{ if(!o.nokta(n)) return; var_.add(n.id); noktaEt(n); }); L.forEach((q,id)=>{ if(!var_.has(id)){ q.el.remove(); L.delete(id); } }); L.forEach(q=>{ if(!q.w) olc(q); }); sayac=0; };
  const kisalt=(s,n)=>{ s=String(s||"Adsız").trim(); return s.length>n?s.slice(0,n-1).trim()+"…":s; };
  const goster=(q,v)=>{ if(q.gor===v) return; q.gor=v; q.el.classList.toggle("gor",v); };
  /* hangi etiketler görünür: önem sırasıyla yerleştir, çakışanı at */
  const sec=()=>{ const birim=D.h/(2*D.K.d*.2867), yakin=birim>34, W=D.w, H=D.h, B=o.alan(), eng=o.engel&&o.engel(), dolu=eng?[eng]:[], sira=[]; if(yakin!==yakinDi){ yakinDi=yakin; (S.noktalar||[]).forEach(n=>{ if(L.has(n.id)) noktaEt(n); }); L.forEach(q=>{ if(!q.w) olc(q); }); }
    L.forEach(q=>{ if(!q.gz){ goster(q,false); return; } let k; if(q.tur==="nokta") k=q.d.hazir?860:420; else if(q.id===secId) k=1000; else if(q.p.ben) k=900; else if(q.p.sira) k=700-q.p.sira*10; else { if(!yakin) { goster(q,false); return; } k=300-Math.hypot(q.sx-W/2,(q.sy-(B.ust+H-B.alt)/2))*.25; } if(q.gor) k+=45; q.on=k; sira.push(q); });
    sira.sort((a,b)=>b.on-a.on); let n=0; sira.forEach(q=>{ const x0=q.sx-q.w/2-3,x1=q.sx+q.w/2+3,y0=q.sy-q.h-4,y1=q.sy+4; let ok=!gizli&&x0>2&&x1<W-2&&q.ax>12&&q.ax<W-12&&y0>B.ust-4&&y1<H-B.alt+6; if(ok&&q.kd&&q.tur!=="nokta"&&q.on<650) ok=false; if(ok&&q.on<400&&n>=(o.enCok||14)) ok=false; if(ok) for(const d of dolu){ if(x0<d[1]&&x1>d[0]&&y0<d[3]&&y1>d[2]){ ok=false; break; } } if(ok){ dolu.push([x0,x1,y0,y1]); n++; } goster(q,ok); }); };
  /* ekran kenarına gelen etiket içeri kayar, oku binayı göstermeyi sürdürür: yarım kalan yazı olmaz */
  const kare=()=>{ L.forEach(q=>{ D.ekran(q.x,q.y,q.z,nk); q.gz=nk.on; if(!nk.on) return; const y2=q.w/2+8, en=Math.max(0,q.w/2-20), kd=nk.x<y2?Math.min(en,y2-nk.x):nk.x>D.w-y2?-Math.min(en,nk.x-D.w+y2):0; if(Math.abs(nk.x-q.ax)>.2||Math.abs(nk.y-q.sy)>.2||kd!==q.kd){ q.ax=nk.x; q.sx=nk.x+kd; q.sy=nk.y; if(kd!==q.kd){ q.kd=kd; q.el.style.setProperty("--ok",(-kd).toFixed(1)+"px"); } q.kay=true; } });
    if(sayac++%6===0) sec();
    L.forEach(q=>{ if(q.gor&&(q.kay||q.ilk!==q.w)){ q.kay=false; q.ilk=q.w; q.el.style.transform="translate3d("+(q.sx-q.w/2).toFixed(1)+"px,"+(q.sy-q.h).toFixed(1)+"px,0)"; } }); };
  return { el:kat, esitle, kare, secili(id){ if(secId===id) return; secId=id; esitle(); }, gizle(v){ gizli=v; sayac=0; }, tazele(){ sayac=0; },
    vur(px,py){ let en=null; L.forEach(q=>{ if(!q.gor) return; const p=Math.max(5,(46-q.h)/2); if(px>q.sx-q.w/2-5&&px<q.sx+q.w/2+5&&py>q.sy-q.h-p&&py<q.sy+p&&(!en||q.on>en.on)) en=q; }); return en; },
    birak(){ kat.remove(); L.clear(); } };
}

/* ------------------------------------------------------------------ */
/* 7) EKRAN: sahne, üstte şehir seçici, sağda "Kliniğim", altta kart    */
/* ------------------------------------------------------------------ */
const KONUM={}, GORDU={}, YEDEK={}; let BAK="ana", E=null;      // KONUM: her şehirde kamera son kaldığı yerde durur
const ligCip=n=>{ const c=U.cip("Bu hafta "+n+".","sari","madalya"); c.setAttribute("aria-label","Haftalık ligde "+n+". sırada"); return c; };
const kademeAdi=k=>k<0?"Henüz arsası yok":k===0?"İnşaata hazırlanıyor":KADEME[k];
const kademeCubuk=(k,renk)=>{ const e=h("span",{class:"sh-kdm",role:"img","aria-label":Math.max(0,k)+" / 11 kademe"}); e.style.setProperty("--r",renk||"#12B5A0"); for(let i=1;i<=11;i++) e.append(h("i",{class:i<=k?"on":""})); return e; };
/* binanın kendisinden çizilmiş küçük resim: haritadakiyle aynı renk, aynı kademe */
const binaResmi=(p,px)=>{ const kod=[canli(p.renk).slice(1),p.tema||"",p.tabela||0,Math.max(0,p.arsa||0),(p.tohum||1)%97].join("."), el=h("span",{class:"sh-im",style:{width:px+"px",height:px+"px"},"aria-hidden":"true"}); el.style.setProperty("--r",canli(p.renk)); U.resimKoy(el,"shbina:"+Math.max(0,p.kat)+":"+kod,px,"bina"); return el; };
const resimKayit=()=>{ if(!M||!M.resimKur||M.resimKur.shbina) return; M.resimKur.shbina=(a,b)=>{ T=T||window.THREE; GX.kur(T); const [renk,tema,tab,arsa,toh]=String(b||"").split("."), B=binaYap(+a||0,{renk:"#"+(renk||"26a69a"),tema,tabela:+tab||0,arsa:+arsa||0,tohum:+toh||1}), g=new T.Group(); g.add(B.m); return {kok:g,orta:B.boy*.45,by:Math.max(4.0,B.boy*1.34),yaw:-.52,pit:.36,birak(){ B.m.geometry.dispose(); }}; };
  M.resimKur.shgemi=()=>{ T=T||window.THREE; GX.kur(T); const mk=window.TEPSI_DENIZ&&window.TEPSI_DENIZ.maket, m=mk&&mk("gemi",{T,GX})||kruvazYap(false), g=new T.Group(); if(m.userData.olcu) m.scale.setScalar(.42); g.add(m); return {kok:g,orta:m.userData.olcu?1.75:1.2,by:12.2,yaw:-.72,pit:.36,birak(){ m.geometry.dispose(); }}; }; };
const ikTus=(ik,t,fn,o)=>U.tb(Object.assign({ik,ib:24,t,renk:"beyaz",sinif:"sh-ik",tikla:fn},o||{}));

let MESGUL=false; const gecisle=async(baslik,is)=>{ if(MESGUL||U.gecisVar()) return; MESGUL=true; try{ await U.perdeyle(baslik,is); } finally{ MESGUL=false; } };
/* --- alttan gelen, haritayı kapatmayan, aşağı çekilince kapanan kart --- */
function kartKur(kapaninca){
  const ic=h("div",{class:"sh-k-ic"}), x=U.yd("kapat","Kapat",()=>K.kapat(),{b:18,sinif:"sh-x"}), el=h("section",{class:"sh-kart",hidden:true}, h("i",{class:"sh-tut","aria-hidden":"true"}), x, ic);
  let acik=false, geriSil=null, y0=0,t0=0,dy=0,tut=null, zt=0;
  const K={ el, get acik(){ return acik; },
    ac(ad,parca,kucuk){ clearTimeout(zt); ic.replaceChildren(...parca.filter(Boolean)); el.setAttribute("aria-label",ad); el.classList.toggle("kucuk",!!kucuk); if(!acik){ acik=true; el.hidden=false; el.style.transform=""; void el.offsetWidth; el.classList.add("acik"); geriSil=U.geri(()=>{ geriSil=null; K.kapat(); }); } else if(!az()){ ic.classList.remove("yeni"); void ic.offsetWidth; ic.classList.add("yeni"); } },
    kapat(sessiz){ if(!acik) return; acik=false; geriSil&&geriSil(); geriSil=null; el.style.transform=""; el.classList.remove("acik"); zt=setTimeout(()=>{ el.hidden=true; ic.replaceChildren(); },az()?0:240); if(!sessiz){ tini("kapa"); kapaninca&&kapaninca(); } },
    ust(){ return acik? el.offsetTop : null; } };
  el.addEventListener("pointerdown",e=>{ if(e.target.closest("button")) return; tut=e.pointerId; y0=e.clientY; t0=performance.now(); dy=0; try{ el.setPointerCapture(tut); }catch(q){} });
  el.addEventListener("pointermove",e=>{ if(tut!==e.pointerId) return; dy=e.clientY-y0; el.style.transition="none"; el.style.transform="translateY("+(dy>0?dy:dy*.12).toFixed(1)+"px)"; });
  const birak=e=>{ if(tut!==e.pointerId) return; tut=null; el.style.transition=""; const hiz=dy/Math.max(1,performance.now()-t0); if(dy>70||(dy>22&&hiz>.45)) K.kapat(); else el.style.transform=""; }; el.addEventListener("pointerup",birak); el.addEventListener("pointercancel",birak);
  return K;
}
/* --- küçük haberler: sınıfta kim ne yaptı; dokununca o binaya gider --- */
function haberKur(git){
  const el=h("div",{class:"sh-haber",role:"status","aria-live":"polite"}), Q=[]; let t=0, var_=null;
  const sonraki=()=>{ clearTimeout(t); if(var_){ const o=var_; var_=null; o.classList.add("git"); setTimeout(()=>o.remove(),220); } const n=Q.shift(); if(!n) return; const b=h("button",{type:"button",class:"sh-hb",onclick:()=>{ U.titres("sec"); if(n.id) git(n.id); sonraki(); }}, h("span",{class:"im"},U.ikR(n.ik,20)), h("span",null,n.t)); var_=b; el.append(b); t=setTimeout(sonraki,n.sure||4200); };
  return { el, ekle(L){ if(!L.length) return; L.slice(0,4).forEach(n=>Q.push(n)); if(!var_) sonraki(); }, birak(){ clearTimeout(t); Q.length=0; } };
}
/* oyun.js'teki cityEvents ile aynı kayıt (tepsi.cityPrev), emojisiz metin ve bina kimliğiyle */
function haberler(list){
  let once={}; try{ once=JSON.parse(localStorage.getItem("tepsi.cityPrev")||"{}")||{}; }catch(e){} const L=[], yeni={};
  list.forEach(e=>{ if(e.bot) return; const c={b:(e.snap&&e.snap.build)||0,m:e.model,d:!!e.done}; yeni[e.id]=c; const p=once[e.id]; if(!p) return; const kim=e.me?"Kliniğin":e.nick;
    if(c.b>p.b) L.push({id:e.id,ik:"bina",t:e.me?"Kliniğin büyüdü: "+KADEME[clamp(c.b,0,11)]:kim+" kliniğini büyüttü: "+KADEME[clamp(c.b,0,11)]}); else if(c.d&&!p.d&&!e.me) L.push({id:e.id,ik:"alev",t:kim+" bugünkü hedefini tamamladı"}); });
  try{ localStorage.setItem("tepsi.cityPrev",JSON.stringify(yeni)); }catch(e){} return L;
}

/* --- kart içerikleri --- */
function binaKart(X,p){
  const e=p.e||{}, ziy=!!(e.snap&&p.kat>=1&&e.snap.owned), gercek=!e.bot&&!p.ben, bugun=A.localDayKey(), S=A.S, alkisli=!!(S.social&&(S.social.sent||[]).some(q=>q.to===e.id&&q.k==="clap"&&q.d===bugun));
  const C=[], sube=X.id==="liman", burasi=!sube||!!(e.lm&&p.kat>=1); if(p.sira) C.push(ligCip(p.sira)); if(sube&&e.sahil) C.push(U.cip("Sahilde "+e.sahil+". sırada","mavi",U.ik("shLiman",16))); if(e.bot) C.push(U.cip("Rakip klinik")); else C.push(U.cip((A.levelOf(e.xp||0).i+1)+". seviye","mor","xp")); if(e.streak>1) C.push(U.cip(e.streak+" günlük seri","mercan","alev")); if(e.done&&C.length<2) C.push(U.cip("Hedefi tamam","yesil",U.ik("tik",16)));
  const alk=gercek?ikTus("kalp",alkisli?"Edildi":"Tebrik et",(v,b)=>{ if(A.socialSend(e,"clap")){ b.disabled=true; b.querySelector("span").textContent="Edildi"; X.sevinc(p,"kalp"); } },{kapali:alkisli,ad:e.nick+" için tebrik gönder"}):null;
  return [ h("div",{class:"sh-k-bas"}, binaResmi(p,96), h("div",{class:"orta"}, h("h2",null,e.nick||"Adsız"), h("p",null,(sube?"Şubesi: ":"")+kademeAdi(p.kat)), kademeCubuk(p.kat,canli(p.renk)), h("div",{class:"sh-cp"},C.slice(0,2)))),
    ziy||gercek? h("div",{class:"sh-k-dg"}, ziy||(sube&&burasi)?U.tb({t:burasi?"Ziyaret et":"Ana kliniğini gez",renk:"sari",ik:burasi?"goz":null,gen:true,tikla:()=>X.ziyaret(p)}):null, alk, gercek?ikTus("hediye","Hediye",()=>hediye(X,p),{ad:e.nick+" için hediye gönder"}):null) : h("p",{class:"sh-not"},"Kliniğini kurunca ziyaret edebilirsin.") ];
}
function hediye(X,p){
  const e=p.e, G=A.GIFT, so=A.socialState(), kalan=G.gunde-(so.sentToday||0); if(kalan<=0){ U.bildir("Bugünkü "+G.gunde+" hediye hakkını kullandın",{im:"hediye"}); return; }
  U.kutu({im:"hediye",baslik:"Hediye gönder",metin:e.nick+" "+G.giden+" jeton alır, senden "+G.bedel+" jeton düşer. Bugün "+kalan+" hakkın var.",kapanir:true,dugmeler:[{t:"Gönder · "+G.bedel,ikR:"jeton",renk:"sari",kapali:(A.S.coins||0)<G.bedel,tikla:()=>{ if(A.socialSend(e,"gift")){ X.sevinc(p,"yildiz"); dene(()=>A.liveCoins()); } }},{t:"Vazgeç",renk:"duz"}]});
}
/* kendi binan */
function benKart(X,p){
  const e=p.e||{}, S=A.S, burada=A.brCur()===X.id, log=(S.social&&S.social.log)||[], C=[];
  if(X.id==="ana"){ if(p.sira) C.push(ligCip(p.sira)); C.push(U.cip("Şehirde "+(e.xpSira||1)+". sırada","mor","kupa")); if(e.streak>1&&C.length<2) C.push(U.cip(e.streak+" günlük seri","mercan","alev")); } else { const c=A.brClinicOf("liman")||{}; if(c.foreignN>0) C.push(U.cip(say0(c.foreignN)+" yabancı hasta","mavi",U.ik("insanlar",16))); if(A.brCruiseDay()) C.push(U.cip("Gemi limanda","sari",U.ik("shGemi",17))); }
  const gir=()=>{ X.sy&&X.sy.kapat(); U.git("clinic"); }, ana=p.kat<1&&burada? U.tb({t:"Kliniği kur",renk:"sari",ik:"shEv",gen:true,tikla:()=>gir()}) : burada? U.tb({t:"Kliniğe gir",renk:"sari",ik:"shEv",gen:true,tikla:()=>gir()}) : U.tb({t:"Bu şubeye geç",renk:"sari",ik:"shEv",gen:true,tikla:()=>subeyeGec(X.id,()=>{ X.sy&&X.sy.kapat(); U.git("clinic"); })});
  return [ h("div",{class:"sh-k-bas"}, binaResmi(p,96), h("div",{class:"orta"}, h("h2",null,X.id==="ana"?"Kliniğin":"Mavi Liman şuben"), h("p",null,p.kat<1?"İlk binanı kurunca burada yükselecek":kademeAdi(p.kat)), kademeCubuk(p.kat,canli(p.renk)), h("div",{class:"sh-cp"},C.slice(0,2)))),
    h("div",{class:"sh-k-dg"}, ana, log.length&&X.id==="ana"?ikTus("kalp","Gelenler",()=>gelenler()):null) ];
}
const say0=n=>A.fmt(Math.max(0,Math.round(n||0)));
const once_=t=>{ const d=Math.max(0,Date.now()-(t||0))/6e4; return d<2?"az önce":d<60?Math.round(d)+" dk önce":d<1440?Math.round(d/60)+" saat önce":Math.round(d/1440)+" gün önce"; };
/* sana gelen tebrik, hediye ve destekler */
function gelenler(){
  const L=((A.S.social&&A.S.social.log)||[]).slice(0,12); U.sayfa({baslik:"Gelenler",im:"kalp",renk:"mercan",ic:()=>[ h("div",{class:"sh-gelen"}, L.map(q=>{ const t=String(q.t||""), hed=/🎁/.test(t), des=/🤝/.test(t); return h("div",{class:"satir"}, h("span",{class:"ikon-kare r-"+(hed?"sari":des?"tea":"mercan")},hed?U.ikR("hediye",26):des?U.ik("insanlar",24):U.ikR("kalp",26)), h("div",{class:"orta"}, h("b",null,t.replace(/^[^\p{L}\p{N}]+/u,"")), h("small",null,once_(q.at)))); })) ]});
}
/* meydandaki kürsü: haftalık lig */
function ligKart(X){
  const L=X.S.arsalar.filter(p=>p.sira).sort((a,b)=>a.sira-b.sira), ben=X.S.arsalar.find(p=>p.ben), sir=X.S.arsalar.filter(p=>p.e).map(p=>p.e).sort((a,b)=>(b.weekPts||0)-(a.weekPts||0)), yer=ben?sir.indexOf(ben.e)+1:0, uc=sir[2], fark=uc&&ben&&yer>3?Math.max(1,(uc.weekPts||0)-(ben.e.weekPts||0)+1):0;
  const alt=!ben?"":yer===1&&ben.e.weekPts>0?"Zirvedesin, böyle devam!":yer<=3&&ben.e.weekPts>0?"Kürsüdesin: "+yer+". sıra":fark?"Kürsüye "+say0(fark)+" puan kaldı":"Soru çözdükçe lig puanı kazanırsın";
  return [ h("div",{class:"sh-k-bas"}, U.resim("kupa",72,"kupa","sh-kupa"), h("div",{class:"orta"}, h("h2",null,"Haftalık lig"), h("p",null,alt))),
    L.length?h("div",{class:"sh-lig"}, L.map(p=>h("button",{type:"button",class:"sh-lg"+(p.ben?" ben":""),onclick:()=>{ U.titres("sec"); X.sec(p); }}, h("i",{class:"no s"+p.sira},String(p.sira)), h("b",null,p.ben?"Sen":p.e.nick), h("span",null,say0(p.e.weekPts))))):null,
    h("div",{class:"sh-k-dg"}, U.tb({t:"Ligi aç",renk:"sari",ik:"kupa",gen:true,tikla:()=>U.git("league")})) ];
}
const bosKart=X=>[ h("div",{class:"sh-k-bas"}, binaResmi({kat:0,renk:"#18b3a4",tabela:0,arsa:0,tohum:3},84), h("div",{class:"orta"}, h("h2",null,"Boş arsa"), h("p",null,X.id==="ana"?"Sınıftan biri daha katılınca kliniği burada yükselecek.":"Arkadaşların şube açtıkça sahil dolacak."))) ];

/* üstteki ikili seçim: yalnız bakılan şehri değiştirir */
let CIZER=()=>true; const ekranAc=(id,o)=>CIZER()?sehirAc(id,o):listeAc(id);
function seciciKur(id){
  const el=h("div",{class:"sh-secici",role:"tablist","aria-label":"Şehir seç"}), sekme=(k,ik,t)=>{ const on=k===id, acik=k==="ana"||A.brOpened("liman"); return h("button",{type:"button",role:"tab",class:"sh-sc"+(on?" on":""),"aria-selected":on?"true":"false",onclick:()=>{ if(on) return; U.titres("sec"); gecisle(k==="ana"?"Ana şehre gidiliyor":"Mavi Liman'a gidiliyor",()=>ekranAc(k)); }}, U.ik(ik,20), h("span",null,t), acik?null:h("i",{class:"kl"},U.ik("kilit",13))); };
  const taze=()=>el.replaceChildren(sekme("ana","sehir","Ana şehir"), sekme("liman","shLiman","Mavi Liman")); taze(); return {el,taze};
}
/* 3B çizemeyen cihazda aynı kartlar sade bir listeyle açılır */
function listeAc(id){
  BAK=id; if(E) E.kapat(); A.sekme="city"; const S=id==="liman"?limanSehri(A.brCityEntries()):anaSehir(A.cityEntries()), X={id,S,canli:true,sevinc(){ U.titres("odul"); },ziyaret(p){ const e=p.ziyaretEt||p.e, don=()=>listeAc(id); don.sehir=true; X.sy&&X.sy.kapat(); A.visitClinic(e.nick,e.snap,don,e); },sec(p){ X.sy=U.sayfa({baslik:p.ben?(id==="ana"?"Kliniğin":"Mavi Liman şuben"):p.e.nick||"Klinik",im:"bina",ic:()=>[h("div",{class:"sh-lkart"},(p.ben?benKart(X,p):binaKart(X,p)).filter(Boolean))]}); }};
  const L=S.arsalar.filter(p=>p.e).sort((a,b)=>(b.ben?1:0)-(a.ben?1:0)||(a.sira||9)-(b.sira||9)||b.kat-a.kat), kok=h("div",{class:"wrap sh-lk"}, seciciKur(id).el, h("div",{class:"sh-lr"}, L.map(p=>h("button",{type:"button",class:"secim",onclick:()=>{ U.titres("sec"); X.sec(p); }}, binaResmi(p,56), h("span",{class:"orta"}, h("b",null,p.ben?(id==="ana"?"Kliniğin":"Şuben"):p.e.nick||"Adsız"), h("small",null,kademeAdi(p.kat))), p.sira?ligCip(p.sira):null, U.ik("ileri",20)))),
    id==="liman"&&!A.brOpened("liman")? U.tb({t:"Şube aç",renk:"sari",ik:"shLiman",gen:true,tikla:()=>subeAc(()=>listeAc("liman"))}) : null, id==="ana"? U.tb({t:"Gezici klinik",renk:"beyaz",ik:"shGemi",gen:true,tikla:()=>A.k52Hub({},()=>{})}) : null);
  A.screen(kok); return X;
}

/* sahne kurulamazsa liste, o da olmazsa oyunun eski ekranı */
function yedekAc(id){ try{ listeAc(id); }catch(e){ console.warn("şehir listesi",e); dene(()=>YEDEK[id]()); } }

/* --- şehir ekranı --- */
function sehirAc(id,o){
  o=o||{}; BAK=id; const once=E; if(once) once.kapat(); A.sekme="city";
  const sahne=h("div",{class:"sh-sahne",tabindex:"0",role:"application","aria-label":(id==="ana"?"Sınıf şehri":"Mavi Liman")+". Sürükleyerek gez, bir kliniğe dokun."});
  const SC=seciciKur(id), secici=SC.el;
  const X=E={ id, S:null, D:null, et:null, secili:null, canli:true };
  const kart=X.kart=kartKur(()=>birakSec()), haber=haberKur(q=>{ const p=X.S&&X.S.arsalar.find(w=>w.id===q); if(p) X.sec(p); });
  const benIm=h("span",{class:"im"}), benT=h("span",null,"Kliniğim"), benB=h("button",{type:"button",class:"sh-benim",onclick:()=>{ U.titres("sec"); kendim(); }}, benIm, benT);
  const kok=h("div",{class:"wrap sh-kok sh-"+id}, sahne, h("div",{class:"sh-ust"}, secici, haber.el), benB, kart.el);
  A.screen(kok); A.CITY.on=true;
  const veri=()=>id==="liman"? limanSehri(A.brCityEntries()) : anaSehir(A.cityEntries());
  let kopma=0, kopmaT=0, ipu=null, olcu={ust:120,alt:80,sol:0}, sonFaz="", bekleyenAc=0;

  /* ekranın üst ve alt örtüleri arasında kalan boşluk */
  const olc=()=>{ const s=secici.getBoundingClientRect(), hud=document.querySelector(".g-hud:not([hidden])"), menu=document.querySelector(".m-tabbar:not([hidden])"), H=innerHeight, m=menu?menu.getBoundingClientRect().top:H, yan=innerHeight<540&&innerWidth>innerHeight; olcu={ust:kart.acik&&yan? (hud?hud.getBoundingClientRect().bottom:60) : s.bottom+6, alt:kart.acik&&!yan? H-kart.ust()+8 : H-m+8, sol:kart.acik&&yan? kart.el.offsetWidth+20 : 0}; return olcu; };
  const boyOf=p=>{ const b=X.D.bina(p.id); return b?b.B.boy+(p.sira?1.2:p.ben?.9:.3):1.4; };
  const birakSec=()=>{ X.secili=null; if(!X.D) return; X.D.secili(null); X.et.secili(null); olc(); X.D.bosluk(olcu.ust,olcu.alt,olcu.sol); kok.classList.remove("kartli"); };
  const kartAc=(ad,parca,kucuk)=>{ kart.ac(ad,parca,kucuk); kok.classList.add("kartli"); olc(); ipucuKapat(); };
  X.kartAc=kartAc; X.olcu=()=>olcu;
  const icerik=p=>p.tur==="bos"?bosKart(X):p.ben?benKart(X,p):binaKart(X,p);
  X.sec=p=>{ if(!X.D) return; if(p.davet&&X.S.davet){ X.S.davet(X); return; } X.secili=p.id; X.kartTur=null; kartAc(p.e?p.e.nick||"Klinik":"Boş arsa",icerik(p),p.tur==="bos"); X.D.secili(p.x,p.z,p.ben?"#ffb91f":"#25e0c8"); X.et.secili(p.id); X.D.odak(p.x,p.z,boyOf(p),olcu.ust,olcu.alt,720,{sol:olcu.sol,enAz:p.tur==="bos"?20:16}); tini("pop"); };
  X.nokta=n=>{ const D=X.D; if(n.id==="meydan"){ X.secili=null; X.kartTur="lig"; D.secili(null); X.et.secili(null); kartAc("Haftalık lig",ligKart(X)); { const k=X.S.kursu||[n.x,n.z]; D.odak(k[0],k[1],2.6,olcu.ust,olcu.alt,720,{sol:olcu.sol,enAz:20}); } }
    else if(n.id==="iskele"){ kart.kapat(); olc(); D.odak(n.x-1.2,n.z,2.4,olcu.ust,olcu.alt,700,{enAz:22}); A.k52Hub({sync:()=>X.yeniden(),wheel:()=>dolaba(),dock:()=>iskeleye()},()=>{ if(X.canli) sefer(true); }); }
    else if(n.id==="dolap"){ kart.kapat(); dolaba(); } else if(X.S.dokun) X.S.dokun(X,n,{kartAc,olcu:()=>olcu,kart}); };
  const nk=ad=>(X.S.noktalar||[]).find(n=>n.id===ad), dolaba=()=>{ const n=nk("dolap"); if(!n||!X.D) return; olc(); X.D.odak(n.x,n.z,6.4,olcu.ust,olcu.alt,1200,{pit:.42,enAz:24}); setTimeout(()=>{ if(X.canli&&X.D) X.D.patlat("konfeti",n.x,5.2,n.z,{n:40,guc:2.6,yuk:4,boy:.22,omur:2.4}); },900); }, iskeleye=()=>{ const n=nk("iskele"); if(!n||!X.D) return; olc(); X.D.odak(n.x-1,n.z,3,olcu.ust,olcu.alt,900,{pit:.52,enAz:22}); };
  const ben=()=>X.S&&X.S.arsalar.find(p=>p.ben);
  const kendim=()=>{ const p=ben(); if(p) X.sec(p); else if(X.S&&X.S.davet) X.S.davet(X); };
  X.sevinc=(p,tur)=>{ const D=X.D,b=boyOf(p); D.patlat(tur,p.x,b*.8,p.z,{n:tur==="kalp"?22:30,guc:1.7,yuk:3.4,boy:.34,omur:2.2}); U.titres("odul"); tini(tur==="kalp"?"kalp":"yildiz"); };
  X.ziyaret=async p=>{ const e=p.ziyaretEt||p.e, lm=id==="liman"&&e&&e.lm&&p.kat>=1?Object.assign({city:"liman"},e.lm):null; if(!e||!(lm||e.snap)) return; if(lm){ try{ await A.brLoad("liman"); }catch(x){ U.bildir("Mavi Liman yüklenemedi, bağlantını denetle",{im:"uyari"}); return; } } const don=()=>gecisle("Şehre dönülüyor",()=>sehirAc(id,{don:true})); don.sehir=true; await gecisle("Kliniğe gidiliyor",()=>A.visitClinic(e.nick,lm||e.snap,don,e)); };
  /* gezici klinik: işaret ve tekne durumu */
  const sefer=zorla=>{ if(!X.D||id!=="ana") return; const s=dene(()=>A.k52SeaStatus(),null); if(!s) return; X.deniz=s; const im=s.phase+Math.round((s.fraction||0)*40); if(im!==sonFaz||zorla){ sonFaz=im; X.D.gemi(s.phase); X.et.esitle(); } };
  const nokta=n=>{ if(n.id==="iskele"){ const s=X.deniz||{phase:"idle"}; return {ik:"shGemi",ad:"Gezici klinik",renk:"#12a594",hazir:s.phase==="ready"?"Gemi döndü":null,oran:s.phase==="sailing"?s.fraction:null}; } if(n.id==="meydan") return {ik:"kupa",ad:"Haftalık lig",renk:"#e39a00"}; return n.et||null; };
  /* ilk gelişte kısa el hareketi ipucu */
  const ipucuKapat=()=>{ if(!ipu) return; const e=ipu; ipu=null; e.classList.add("git"); setTimeout(()=>e.remove(),260); };
  const ipucuAc=()=>{ if(ipu||!X.canli) return; ipu=h("div",{class:"sh-ipucu",role:"status"}, h("span",{class:"im"},U.ik("shParmak",26)), h("span",null,"Sürükleyerek gez, iki parmakla yakınlaş ve döndür. Bir kliniğe dokun.")); kok.append(ipu); setTimeout(ipucuKapat,9000); };

  const kur=()=>{ X.S=veri(); X.D=dunyaKur(sahne,X.S,{ tut:()=>{ ipucuKapat(); }, yaklasti:()=>{ if(kart.acik) kart.kapat(); }, kare:()=>X.et&&X.et.kare(), etiketDokun:(px,py)=>{ const q=X.et.vur(px,py); if(!q) return false; q.tur==="nokta"?X.nokta(q.n):X.sec(q.p); return true; },
      dokun:q=>{ if(!q){ if(kart.acik) kart.kapat(); return; } if(q.nokta) X.nokta(q.nokta); else if(q.arsa) X.sec(q.arsa); },
      koptu:neden=>{ if(neden==="ekran"){ X.kapat(); return; } const t=performance.now(); if(t-kopmaT>6e4) kopma=0; kopmaT=t; if(++kopma>3){ X.kapat(); yedekAc(id); return; } X.yeniden(); } });
    X.et=etiketKur(sahne,X.D,{alan:()=>olcu,nokta,engel:()=>kart.acik||benB.hidden?null:[innerWidth-94,innerWidth,innerHeight-olcu.alt-92,innerHeight],benAd:id==="ana"?"Kliniğin":"Şuben",enCok:innerWidth>800?26:13}); X.et.esitle(X.S); benTaze(); sefer(true); olc(); X.D.bosluk(olcu.ust,olcu.alt,0); };
  const okur=h("div",{class:"sh-okur","aria-label":"Şehirdeki klinikler"}); kok.append(okur);
  const okurTaze=()=>{ okur.replaceChildren(...X.S.arsalar.filter(p=>p.e).map(p=>h("button",{type:"button",onclick:()=>X.sec(p)},(p.ben?"Kliniğin":p.e.nick||"Adsız")+", "+kademeAdi(p.kat)))); };
  const benTaze=()=>{ okurTaze(); if(secici.querySelector(".kl")&&A.brOpened("liman")) SC.taze(); const p=ben(); benB.hidden=!p&&!X.S.davet; if(p){ benT.textContent=id==="ana"?"Kliniğim":"Şubem"; const y=binaResmi(p,46); if(benIm.dataset.k!==p.kat+p.renk+p.tema){ benIm.dataset.k=p.kat+p.renk+p.tema; benIm.replaceChildren(y); } benB.classList.remove("ac"); } else { benT.textContent="Şube aç"; benIm.replaceChildren(U.ik("arti",28)); benB.classList.add("ac"); } };
  /* çizim bağlamı koparsa ya da ızgara değişirse: kamera yerinde kalır */
  X.yeniden=()=>{ if(!X.canli) return; const k=X.D?Object.assign({},X.D.K):null, ft=X.D?dene(()=>X.D.foto(),null):null; if(X.et) X.et.birak(); if(X.D) X.D.birak(); X.D=X.et=null; sahne.querySelectorAll("canvas").forEach(c=>c.remove()); if(ft) sahne.append(ft); try{ kur(); }catch(e){ console.warn("şehir",e); X.kapat(); yedekAc(id); return; } if(k) X.D.git(k,0); X.D.hazirla().then(()=>{ if(ft){ ft.classList.add("git"); setTimeout(()=>ft.remove(),320); } }); X.et.gizle(false); if(X.secili){ const p=X.S.arsalar.find(q=>q.id===X.secili); if(p) X.D.secili(p.x,p.z,p.ben?"#ffb91f":"#25e0c8"); X.et.secili(X.secili); } };
  /* sınıf verisi değişti: yalnız değişen binalar yenilenir */
  X.esitle=()=>{ if(!X.canli||!X.D) return; const S2=veri(); if(!X.D.guncelle(S2)){ X.yeniden(); return; } X.S.arsalar=S2.arsalar; if(S2.ozet) X.S.ozet=S2.ozet; X.et.esitle(X.S); benTaze(); if(id==="ana") haber.ekle(haberler(S2.arsalar.filter(p=>p.e).map(p=>p.e))); if(kart.acik){ if(X.kartTur==="lig") kart.ac("Haftalık lig",ligKart(X)); else if(X.secili){ const p=S2.arsalar.find(q=>q.id===X.secili); if(p) kart.ac(p.e?p.e.nick||"Klinik":"Boş arsa",icerik(p),p.tur==="bos"); else kart.kapat(); } olc(); } };
  /* açılış: adanın üstünden kendi binana süzülür. Daha önce gelindiyse kamera kaldığı yerde durur. */
  const acilis=()=>{ const D=X.D, k=KONUM[id], p=ben(), son=()=>{ if(!X.canli) return; X.et.gizle(false); kok.classList.add("hazir"); if(o.bitti) o.bitti(X); };
    if(A.iskeleyeGit&&id==="ana"){ A.iskeleyeGit=false; const n=nk("dolap"); D.git({x:n.x*.6,z:n.z*.6,y:.6,d:44,pit:.7},0); son(); perdeAcilinca(dolaba); return; }
    if(k&&(o.don||GORDU[id])){ D.git(Object.assign({},k,{d:Math.min(D.dmax,k.d*1.10)}),0); son(); perdeAcilinca(()=>D.git({d:k.d},700)); return; }
    GORDU[id]=1; const h0=X.S.ilk||(p?{x:p.x,z:p.z}:{x:0,z:0}); D.git({x:-h0.x*.25,z:-h0.z*.25,y:.6,d:D.dmax,pit:1.02,yaw:X.S.yaw-.75},0); X.et.gizle(true);
    perdeAcilinca(()=>{ olc(); D.odak(h0.x,h0.z,p?boyOf(p):3,olcu.ust,olcu.alt,2300,{pit:.72,yaw:X.S.yaw,enAz:32,bitti:()=>{ son(); if(!localStorage.getItem("tepsi.cityVisited")){ dene(()=>localStorage.setItem("tepsi.cityVisited","1")); ipucuAc(); } if(!p&&X.S.davet&&!GORDU.davet){ GORDU.davet=1; X.S.davet(X); } }}); setTimeout(()=>{ if(X.canli&&X.et) X.et.gizle(false); },sakin()?0:1500); }); };
  const sakin=()=>az();
  const perdeAcilinca=f=>{ const b0=performance.now(), bak=()=>{ if(!X.canli) return; if(!X.D||!X.D.hazir||document.querySelector(".perde:not(.git)")&&performance.now()-b0<15000){ bekleyenAc=setTimeout(bak,60); return; } f(); }; bak(); };
  X.kapat=()=>{ if(!X.canli) return; X.canli=false; clearTimeout(bekleyenAc); if(X.D){ const K=X.D.K; KONUM[id]={x:K.x,z:K.z,y:.6,yaw:K.yaw,pit:K.pit,d:clamp(K.d,X.D.dmin,X.D.dmax)}; } kart.kapat(true); haber.birak(); if(X.et) X.et.birak(); if(X.D) X.D.birak(); X.D=X.et=null; removeEventListener("resize",boyut); if(E===X) E=null; if(A.CITY.sync===X.esitle) A.CITY.sync=null; A.CITY.on=false; };
  let bZ=0; const boyut=()=>{ clearTimeout(bZ); bZ=setTimeout(()=>{ if(!X.canli||!X.D) return; olc(); X.D.bosluk(olcu.ust,olcu.alt,olcu.sol); X.et.tazele(); },240); }; addEventListener("resize",boyut);
  A.temizle(()=>X.kapat());
  /* kurulum bitince söz çözülür: geçiş perdesi ilk kare hazır olana dek kapalı kalır */
  const bekle=h("p",{class:"sh-bekle"},"Şehir hazırlanıyor");
  const basla=async()=>{ if(!X.canli) return X; resimKayit(); try{ kur(); }catch(e){ console.warn("şehir kurulamadı",e); X.kapat(); yedekAc(id); return X; } acilis(); sahne.append(bekle); await X.D.hazirla(); bekle.remove(); if(!X.canli) return X;
    A.CITY.sync=X.esitle; A.every(1000,()=>{ if(X.canli) sefer(); }); if(id==="ana") setTimeout(()=>{ if(X.canli) haber.ekle(haberler(X.S.arsalar.filter(p=>p.e).map(p=>p.e))); },3200); dene(()=>A.fbRowsRefresh("view")); return X; };
  if(window.THREE) return basla(); sahne.append(bekle); return A.loadThree().then(basla).catch(e=>{ console.warn("şehir",e); X.kapat(); yedekAc(id); return X; });
}

/* ------------------------------------------------------------------ */
/* 8) MAVİ LİMAN: rıhtım, yat iskeleleri, kruvaziyer, yamaç evleri      */
/* ------------------------------------------------------------------ */
const LMAVI="#2f8fe0", EGE=["#fffaf0","#ffe2c4","#fffaf0","#fbd3bd","#fffaf0","#ffeab8","#fffaf0","#d3ebf6"], KUBBE="#2f7fd0", BEGON=["#e8418c","#f06aa8","#d92f7e"];
/* kordon mozaiği: rıhtım boyunca kalınlığı değişen dalgalı bant */
const dalga=(w,en,gen,per,faz)=>geo("dalga"+[w,en,gen,per,faz].join(),()=>{ const n=Math.round(w*5), P=[],N=[],I=[]; for(let i=0;i<=n;i++){ const x=-w/2+w*i/n, u=x/per*TAU+faz, m=Math.sin(u)*gen, e=en*(.66+.34*Math.cos(u*.5)); P.push(x,0,m-e/2,x,0,m+e/2); N.push(0,1,0,0,1,0); if(i<n){ const k=i*2; I.push(k,k+1,k+2,k+1,k+3,k+2); } }
  const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(P,3)); g.setAttribute("normal",new T.Float32BufferAttribute(N,3)); g.setAttribute("uv",new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2)); g.setIndex(I); return g; });
const yarimKure=()=>geo("yarimKure",()=>new T.SphereGeometry(1,22,10,0,TAU,0,PI/2));
/* mavi kubbe: beyaz kasnak, altın alem */
function kubbeYaz(K,x,y,z,r){ K.sil("#fffdf7",r*1.06,r*.34,x,y,z,null,{kar:false}); K.ciz(yarimKure(),KUBBE,[x,y+r*.34,z],[r,r*.88,r],null,{pur:.36,kar:false}); K.sil("#ffd558",r*.05,r*.34,x,y+r*1.2,z,null,{kar:false,met:.3}); K.minik("#ffd558",r*.09,x,y+r*1.6,z,{kar:false,met:.3}); }
/* küçük Ege evi: badanalı gövde, mavi kepenk, begonvil; tur 0 kiremit çatı, 1 düz dam, 2 mavi kubbe */
function evYaz(C,x,y,z,a,w,hh,d,renk,cati,tur){
  const {K,gece}=C, q0={kar:false}, s0=Math.abs(Math.round(x*7+z*3)), KP=["#2f7fc4","#2f8fe0","#2c9aa6"][s0%3]; K.grup(x,y,z,a,()=>{ K.pah(renk,w,hh,d,0,0,0,null,{yari:.05,pur:.85,kar:false}); K.kutu("#e6d8bd",w+.03,.09,d+.03,0,0,0,null,q0);
    if(tur===1){ K.pah("#fffdf7",w+.09,.13,d+.09,0,hh-.03,0,null,{yari:.04,kar:false}); K.kutu("#e9cfa2",w-.12,.02,d-.12,0,hh+.085,0,null,q0); if(s0%2){ K.sil("#fffdf7",.016,.40,-w*.18,hh+.09,0,null,q0); K.koni(["#ff7a66","#2f8fe0","#ffc531"][s0%3],.27,.15,-w*.18,hh+.45,0,null,q0); } else { [-1,1].forEach(q=>K.kutu("#8a94a0",.02,.30,.02,q*w*.32,hh+.09,0,null,q0)); [["#ffffff",-.22],["#7cc4e8",0],["#ff9f8f",.2]].forEach(([c,u])=>K.kutu(c,.14,.17,.015,u*w,hh+.20,0,null,q0)); } }
    else if(tur===2){ K.pah("#fffdf7",w+.07,.10,d+.07,0,hh-.02,0,null,{yari:.04,kar:false}); kubbeYaz(K,0,hh+.06,0,Math.min(w,d)*.40); }
    else { K.kirma(cati,w,.42,d,0,hh,0,.35); K.kutu("#fff3df",.13,.30,.13,w*.24,hh+.08,-d*.10,null,q0); K.kutu(cati,.17,.04,.17,w*.24,hh+.38,-d*.10,null,q0); }
    const n=Math.max(1,Math.round(w/.62)), kt=Math.max(1,Math.round(hh/.78)); for(let k=0;k<kt;k++) for(let i=0;i<n;i++){ const px=(i-(n-1)/2)*.6; if(!k&&i===(n>>1)){ K.kutu("#fffdf7",.29,.46,.02,px,0,d/2+.006,null,q0); K.kutu(KP,.22,.42,.03,px,0,d/2+.012,null,q0); continue; } const acik=gece&&((i*3+k*5+s0)%5)<3; K.kutu("#ffffff",.25,.33,.03,px,.24+k*.76,d/2+.004,null,q0); K.kutu(acik?"#ffd58a":"#3f8fb0",.18,.26,.03,px,.275+k*.76,d/2+.012,null,{pur:.12,kar:false,isi:acik?["#ffae48",1.5]:null}); [-1,1].forEach(q=>K.kutu(KP,.075,.31,.03,px+q*.165,.25+k*.76,d/2+.016,null,q0)); if((i+k+s0)%3===0){ K.kutu("#cf6643",.27,.05,.07,px,.19+k*.76,d/2+.04,null,q0); [-.08,0,.08].forEach((u,j)=>K.minik(["#ff5d73","#ffd34d","#ffffff"][j],.045,px+u,.265+k*.76,d/2+.05,q0)); } }
    if(s0%3===0) [[-.02,.16,.10],[.03,.34,.12],[-.03,.52,.13],[.06,.70,.12],[.20,.80,.10]].forEach(([u,v,r],j)=>K.minik(BEGON[j%3],r,-w/2+.05+u,v*Math.min(1,hh/.9),d/2+.05,q0)); }); }
/* yat: gövde, güverte, köşk; örneklenip suda salınır */
function yatGeo(tip,gece){ const K=kalem(false), q={kar:false}, g=k=>geo(k,()=>null), c=["#ffffff","#24527a","#fff4e0"][tip], s=["#2f8fe0","#ffffff","#ff7a66"][tip]; if(!GO.get("tekne")) SH.modeller.yelkenli(T,HAFIF,geo,"#ff8866",gece).geometry.dispose();
  K.ciz(g("tekne"),c,[0,-.10,0],[.86,.92,.92],null,{pur:.3,kar:false}); K.ciz(g("tekne"),s,[0,-.04,0],[.87,.40,.945],null,{pur:.35,kar:false}); K.ciz(g("guverte"),"#d99b5c",[0,-.09,0],[.86,.92,.92],null,{pur:.75,kar:false});
  K.pah("#ffffff",1.05,.32,.52,-.22,.28,0,null,{yari:.09,pur:.3,kar:false}); K.kutu(gece?"#ffd58a":"#27506e",1.07,.12,.535,-.22,.40,0,null,{pur:.1,kar:false,isi:gece?["#ffae48",1.3]:null}); K.pah(tip===1?"#ffffff":s,.62,.06,.50,-.32,.60,0,null,{yari:.02,kar:false}); if(tip!==2){ K.pah("#ffffff",.46,.20,.40,-.32,.64,0,null,{yari:.06,pur:.3,kar:false}); K.sil("#dfe7ec",.016,.62,-.30,.82,0,null,q); } else { K.sil("#ffffff",.020,1.5,.18,.5,0,null,q); K.ciz(geo("yatyel",()=>ucgenler([0,0,0,-.95,0,0,0,1.25,0, 0,0,0,0,1.25,0,-.95,0,0])),"#fff6e6",[.15,.72,0],[1,1,1],null,{pur:.9,kar:false}); }
  return K.bitir().geometry; }
/* yolcu gemisi: yalnız kruvaziyer günü limandadır */
function kruvazYap(gece){ const K=kalem(false), q={kar:false}, L=13, W=2.7, sekil=(l,w,b)=>{ const s=new T.Shape(); s.moveTo(-l/2,-w/2); s.lineTo(l/2-b,-w/2); s.quadraticCurveTo(l/2-.3,-w*.34,l/2,0); s.quadraticCurveTo(l/2-.3,w*.34,l/2-b,w/2); s.lineTo(-l/2,w/2); s.closePath(); return s; }, lev=(c,l,w,b,y,hh,x,o)=>{ const g=new T.ExtrudeGeometry(sekil(l,w,b),{depth:hh,bevelEnabled:false,curveSegments:5}); g.rotateX(-PI/2); K.ciz(g,c,[x||0,y,0],[1,1,1],null,Object.assign({pur:.4,kar:false},o||{})); g.dispose(); };
  lev("#1f5f96",L,W,3.2,-.55,.62,0); lev("#ff6b57",L+.02,W+.03,3.2,.02,.12,0); lev("#ffffff",L+.1,W+.06,3.2,.14,.72,0); [[10.4,2.5,2.2,.86,-.7],[9.6,2.35,1.9,1.36,-.8],[8.4,2.15,1.6,1.86,-1.0],[5.6,1.9,1.2,2.36,-1.1]].forEach(([l,w,b,y,x],i)=>{ lev(i===3?"#eaf4fb":"#ffffff",l,w,b,y,.46,x); lev(i%2?"#2f8fe0":"#ff6b57",l+.08,w+.08,b,y+.44,.05,x);
    for(let k=0,n=Math.floor((l-b)/.52);k<n;k++) [1,-1].forEach(s=>{ const isik=gece&&(k*7+i*3)%4>0; K.kutu(isik?"#ffd58a":"#3f8fb8",.30,.20,.02,x-l/2+.45+k*.52,y+.13,s*(w/2+.006),null,{pur:.1,kar:false,isi:isik?["#ffae48",1.7]:null}); }); });
  for(let k=0;k<13;k++) [1,-1].forEach(s=>K.minik(gece?"#ffd58a":"#24527a",.075,-5.6+k*.72,.46,s*(W/2+.02),{kar:false,isi:gece?["#ffae48",1.6]:null})); for(let k=0;k<4;k++) [1,-1].forEach(s=>K.pah("#ff8a3d",.62,.16,.22,-3.4+k*1.15,1.00,s*1.42,null,{yari:.06,kar:false}));
  K.sil("#ff6b57",.42,.86,-2.4,2.80,0,null,q); K.sil("#ffffff",.43,.16,-2.4,3.26,0,null,q); K.sil("#24527a",.40,.05,-2.4,3.66,0,null,q); K.ciz(levha(1.7,.9,.3,.05),"#4cc4e8",[.4,2.83,0],[1,1,1],null,{pur:.06,kar:false,isi:["#4cc4e8",.2]}); K.dis("#ffffff",-2.4,3.10,.44,.34,0); const m=K.bitir(true); m.castShadow=true; return m; }

function limanSehri(list){
  const n=list.length, sutun=Math.max(4,Math.ceil((n+2)/(n>14?3:2))), sira=n>14?3:2, gx=sutun, gz=sira, X=gx*3, Z=gz*3, hucre=[], acik=A.brOpened("liman");
  for(let j=0;j<gz;j++) for(let i=0;i<gx;i++) hucre.push({x:(i-(gx-1)/2)*HC,z:(j-(gz-1)/2)*HC,u:Math.abs(i-(gx-1)/2+.12)+(gz-1-j)*(gx>5?1.6:1.05)}); hucre.sort((a,b)=>a.u-b.u);
  const ana=new Map(A.cityEntries().map(e=>[e.id,e])), sirali=list.filter(e=>e.me).concat(list.filter(e=>!e.me).sort((a,b)=>b.b-a.b)); list.slice().sort((a,b)=>b.b-a.b).forEach((e,i)=>{ e.sahil=i+1; });
  const arsalar=hucre.map((c,k)=>{ const e0=acik?sirali[k]:(k===0?null:sirali[k-1]), m=e0?ana.get(e0.id):null, e=e0?Object.assign({},m||{},{id:e0.id,nick:e0.nick,avatar:e0.av,me:!!e0.me,lm:e0.lm||null,sahil:e0.sahil,kat:e0.b,snap:m?m.snap:null,anaVar:!!m}):null; let g={kat:-2};
    if(e){ let fx={}; if(e.me) fx=dene(()=>A.brWith("liman",()=>A.clinicSnap()).fx,{})||{}; else fx=(m&&m.snap&&m.snap.fx)||{}; g={kat:clamp(e0.b,0,11),renk:fx.ac||A.cityHue(e.id+"l"),tema:fx.th||"",arsa:0,tohum:karma(e.id+"l")%997,tabela:karma(e.id+"l")%3}; }
    return Object.assign({id:e?e.id:!acik&&k===0?"davet":"bos"+k,tur:e?"bina":"bos",davet:!acik&&k===0,e,x:c.x,z:c.z,a:0,k:k*4+(k%2?0:2),sira:0,ben:!!(e&&e.me)},g); });
  const hx=X+4.9, hz=Z+6.1, cz=-2.7, RZ=Z+4.05, UC=RZ+1.7, S={ id:"liman", gx,gz,pX:0,pZ:0,X,Z, arsalar, kiyi:[0,cz,hx,hz,5.2,.55], sinir:[X+4.5,Z+6], cap:Math.hypot(X,Z+3)+2, b:1, yaw:.34, renk:LMAVI, golgeEk:3, yelkenYok:[0], rihtim:RZ, uc:UC, gemiGun:!!A.brCruiseDay() };
  S.fener=[hx+3.4,UC+4.6,.92,-.5]; S.terminal=[-X+.4,UC]; S.iskeleler=[]; for(let x=-X+6.4;x<=X-1.2;x+=4.9) S.iskeleler.push(x);
  S.ek=[[S.fener[0],S.fener[1],2.6],[hx+1.6,UC+2.2,1.2],[-hx-2.2,-Z*.7,1.05],[X*.5,cz-hz-2.4,1.1]].concat(S.iskeleler.map(x=>[x,UC+2.8,.5]));
  S.noktalar=[{id:"gemi",x:S.terminal[0]+1.0,z:UC+2.6,y:S.gemiGun?4.6:1.5,kutu:[S.terminal[0]-1.0,UC+3.6,3.4,3.6,S.gemiGun?3.2:.9],et:{ik:"shGemi",ad:"Yolcu iskelesi",renk:LMAVI,hazir:S.gemiGun?"Gemi limanda":null}}];
  { const p=arsalar.find(q=>q.davet); if(p) S.noktalar.push({id:"davet",x:p.x,z:p.z,y:1.5,kutu:[p.x,p.z,2.2,2.2,.5],et:{ik:"arti",ad:"Buraya şube aç",renk:"#d98f00",acik:1}}); }
  S.dolu=(x,z)=>Math.abs(x)<X+2.15&&Math.abs(z)<Z+2.15||z>Z+1.7||z<-Z-3.1;
  S.kur=C=>{ yerYap(C,S); parkYap(C,S); rihtimYap(C,S); yamacYap(C,S); }; S.dokun=(X2,k,o)=>k.id==="davet"?davetKart(X2):gemiKart(X2,k,o); if(!acik) S.davet=davetKart; { const p=arsalar.find(q=>q.ben)||arsalar.find(q=>q.davet); if(p) S.ilk={x:p.x,z:p.z}; }
  S.trafik=C=>{ const L=[], k=C.kad>=1?1:0, y=[[X-.30,Z-.30,1.55,1],[X+.30,Z+.30,1.85,-1]]; for(let i=0;i<Math.round((X+Z)/9)+k;i++) L.push({y:y[0],f:i/(Math.round((X+Z)/9)+k),hiz:1.55}); for(let i=0;i<Math.round((X+Z)/11)+k;i++) L.push({y:y[1],f:i/(Math.round((X+Z)/11)+k),hiz:1.4}); return L; };
  S.yayalar=C=>{ const L=[], q=C.kad>=2?1:.6, ek=(y,a,v,hh)=>{ for(let i=0;i<a;i++) L.push({y,f:(i+.33*((L.length*7)%3))/a,hiz:v*(.8+((L.length*37)%10)*.045),h:hh}); }; ek([X+1.6,.62,.5,1,0,RZ-.35],Math.min(14,Math.round((X+4)*.8*q)),.42,.13); ek([X+.4,.34,.3,-1,0,RZ+.55],Math.min(10,Math.round(X*.7*q)),.38,.13); ek([X+1.45,Z+1.45,2.3,1],Math.min(10,Math.round((X+Z)*.28*q)),.44); const ad=Math.max(2,Math.ceil(arsalar.length/12)); arsalar.forEach((p,i)=>{ if(i%ad===0) ek([2.24,2.24,.4,i%4?1:-1,p.x,p.z],1,.36); }); return L; };
  return S;
}
/* taş rıhtım, palmiyeler, yat iskeleleri, terminal, mendirek ve fener */
function rihtimYap(C,S){
  const {K,Y,kis,gece}=C,{X,Z,rihtim:RZ,uc:UC}=S, N={kar:false,pur:.9}, AH=["#c98b52","#bb7c45","#d59a60"], w=2*X+6.6, kaya=geo("kaya",()=>new T.IcosahedronGeometry(1,1)); let k=0;
  Y.ciz(levha(w,3.4,.9,1.6),kis?"#d9d2c6":"#e7d6b8",[0,-1.49,RZ],[1,1,1],null,N); Y.ciz(levha(w+.10,3.5,.95,.16),"#fff8ea",[0,-.10,RZ],[1,1,1],null,N); Y.ciz(levha(w-.5,2.9,.7,.03),kis?"#eceff2":"#f6e6c6",[0,.10,RZ],[1,1,1],null,N);
  for(let x=-X-2.4;x<=X+2.5;x+=1.2) Y.serit(kis?"#d8dfe6":"#e6cfa4",.035,2.8,x,.134,RZ,0,N); Y.ciz(dalga(w-1.2,.24,.13,2.6,0),"#6d8fa8",[0,.1365,RZ-.30],[1,1,1],null,N); Y.ciz(dalga(w-1.2,.12,.13,2.6,0),"#a9c3d1",[0,.1365,RZ-.02],[1,1,1],null,N);
  for(let x=-X-2.6;x<=X+2.7;x+=1.7){ K.sil("#2f4a58",.085,.16,x,.12,UC-.22,null,{kar:false}); K.sil("#ff6b57",.10,.05,x,.26,UC-.22,null,{kar:false}); }
  for(let x=-X-1.4,i=0;x<=X+1.6;x+=2.9,i++){ if(i%2) C.lamba(x,RZ-.95,.12); else { K.sil("#ffffff",.34,.16,x,.12,RZ-.95,null,{kar:false}); K.sil("#7a5638",.29,.02,x,.27,RZ-.95,null,{kar:false}); C.agac(x,RZ-.95,.92,"palmiye",.26); } if(i%2===0) C.bank(x+1.2,RZ-1.0,0,.12); }
  /* kahve şemsiyeleri */
  if(!kis) for(let i=0;i<Math.round(X*.42);i++){ const x=-X+3.1+i*4.6, c=["#2f8fe0","#ff7a66","#ffc531","#18b3a4"][i%4]; K.sil("#ffffff",.022,.92,x,.12,RZ+.45,null,{kar:false}); K.koni(c,.52,.26,x,.98,RZ+.45,null,{kar:false}); K.koni("#ffffff",.30,.16,x,1.10,RZ+.45,null,{kar:false}); K.sil("#ffffff",.20,.03,x,.40,RZ+.45,null,{kar:false}); [-.34,.34].forEach(s=>K.sil(c,.09,.22,x+s,.12,RZ+.55,null,{kar:false})); }
  /* yat iskeleleri */
  const boy=5.6, yer=[]; S.iskeleler.forEach((x,j)=>{ for(let z=UC-.1;z<UC+boy;z+=.34) K.kutu(AH[k++%3],1.05,.08,.31,x,-.06,z,null,{pur:.85,kar:kis}); for(let z=UC+.9;z<UC+boy+.1;z+=1.5) [-.56,.56].forEach(s=>{ K.sil("#8a5a34",.075,1.5,x+s,-1.35,z,null,{kar:false}); K.sil("#fffaf0",.085,.07,x+s,.15,z,null,{kar:false}); }); C.lamba(x,UC+boy-.25,.02);
    [[-1,1.5,0],[1,1.9,1],[-1,3.9,2],[1,4.4,0]].forEach(([s,z,t],i)=>{ if((i*3+j*5)%7===6) return; yer.push({x:x+s*1.18,z:UC+z,a:s>0?0:PI,t:(t+j)%3,f:i*1.7+j}); }); });
  const Gs=[0,1,2].map(t=>yer.filter(q=>q.t===t)), m4=new T.Matrix4(),qu=new T.Quaternion(),e=new T.Euler(),v1=new T.Vector3(),v2=new T.Vector3(.86,.86,.86), IM=Gs.map((l,t)=>{ if(!l.length) return null; const im=new T.InstancedMesh(yatGeo(t,gece),GX.koseMalzeme(true),l.length); im.frustumCulled=false; im.receiveShadow=true; C.sc.add(im); return im; }); let s=0; const koy=()=>IM.forEach((im,t)=>{ if(!im) return; Gs[t].forEach((q,i)=>{ e.set(Math.sin(s*1.1+q.f)*.035,q.a,Math.sin(s*.8+q.f*2)*.025); im.setMatrixAt(i,m4.compose(v1.set(q.x,suY+.02+Math.sin(s*1.25+q.f)*.03,q.z),qu.setFromEuler(e),v2)); }); im.instanceMatrix.needsUpdate=true; }); koy(); if(!C.sakin) C.tik(dt=>{ s+=dt; koy(); });
  /* yolcu iskelesi: geniş beton yanaşma yeri; kruvaziyer günü gemi buradadır */
  const [tx]=S.terminal; Y.ciz(levha(3.0,6.6,.4,1.5),"#e7d6b8",[tx,-1.42,UC+3.0],[1,1,1],null,N); Y.ciz(levha(3.08,6.68,.42,.10),"#fff8ea",[tx,-.02,UC+3.0],[1,1,1],null,N);
  /* yolcu salonu: kemerli beyaz cephe, mavi kubbe, saat, bayrak */
  K.grup(tx-.28,.08,UC+.92,0,()=>{ const q={kar:false}; K.pah("#fffaf0",2.16,.80,1.14,0,0,0,null,{yari:.05,kar:false}); K.pah("#fffdf7",2.28,.11,1.26,0,.78,0,null,{yari:.04,kar:false}); K.kutu(LMAVI,2.17,.10,1.15,0,.66,0,null,q); kubbeYaz(K,0,.88,0,.46);
    [-.68,0,.68].forEach((x,i)=>{ const c=gece?"#ffd58a":i===1?"#24527a":"#4fb0d8", o={pur:.14,kar:false,isi:gece?["#ffae48",1.4]:null}; K.kutu("#fffdf7",.50,.40,.03,x,.02,.575,null,q); K.sil("#fffdf7",.25,.03,x,.405,.575,[PI/2,0,0],q); K.kutu(c,.38,.40,.03,x,.02,.585,null,o); K.sil(c,.19,.03,x,.405,.585,[PI/2,0,0],o); });
    K.sil("#fffdf7",.15,.05,0,.955,.56,[PI/2,0,0],q); K.sil("#24527a",.115,.052,0,.955,.565,[PI/2,0,0],q); K.sil("#fffdf7",.095,.054,0,.955,.57,[PI/2,0,0],q); K.kutu("#24527a",.014,.07,.01,0,.98,.60,null,q); K.kutu("#24527a",.05,.014,.01,.022,.973,.60,null,q);
    K.sil("#eef2f4",.022,1.05,.98,.88,.44,null,q); K.kutu("#e30a17",.46,.29,.02,1.22,1.60,.44,null,q); K.sil("#ffffff",.082,.026,1.18,1.732,.44,[PI/2,0,0],q); K.sil("#e30a17",.065,.028,1.203,1.732,.44,[PI/2,0,0],q); K.minik("#ffffff",.026,1.285,1.745,.452,q);
    [[-1.0,.62],[.98,.62]].forEach(([x,z])=>{ K.sil("#cf6643",.10,.14,x,0,z,null,q); [[0,.20,.11],[.05,.32,.10],[-.05,.42,.09]].forEach(([u,v,r],j)=>K.minik(BEGON[j],r,x+u,v,z,q)); }); });
  /* ahşap güverte, babalar, usturmaçalar, çizgili gölgelik */
  for(let z=UC+1.80,i=0;z<UC+6.2;z+=.32,i++) K.kutu(AH[i%3],2.92,.05,.29,tx,.085,z,null,{pur:.85,kar:false}); for(let z=UC+.4;z<UC+6.4;z+=1.45) [-1.5,1.5].forEach(s2=>{ K.sil("#8a5a34",.085,1.75,tx+s2,-1.35,z,null,{kar:false}); K.sil("#fffaf0",.095,.08,tx+s2,.40,z,null,{kar:false}); K.minik("#ff8a3d",.10,tx+s2*1.05,-.12,z+.7,{kar:false}); });
  K.grup(tx-.2,.13,UC+5.35,0,()=>{ [[-.8,-.42],[.8,-.42],[-.8,.42],[.8,.42]].forEach(([x,z])=>K.sil("#fffdf7",.03,.82,x,0,z,null,{kar:false})); for(let i=0;i<8;i++) K.kutu(i%2?"#fffdf7":LMAVI,.23,.03,1.12,-.805+i*.23,.82,0,[.10,0,0],{kar:false}); K.kutu("#c98b52",1.2,.06,.22,0,.20,-.2,null,{kar:false}); [-.5,.5].forEach(x=>K.kutu("#7a5638",.06,.20,.18,x,0,-.2,null,{kar:false})); });
  for(let i=0;i<4;i++) C.flama(tx+1.25,.08,UC+.5+i*1.7,["#ff6b57","#ffc531","#18b3a4","#7a5cff"][i]); C.lamba(tx-1.25,UC+5.9,.12); if(gece) C.hale(tx-.28,.6,UC+1.7,2.4,"#ffc06a");
  C.bank(tx+.95,UC+2.5,-PI/2,.13); C.bank(tx+.95,UC+3.9,-PI/2,.13); [["#ff6b57",0],["#18b3a4",.24],["#7a5cff",.47]].forEach(([c,z])=>{ K.pah(c,.13,.24,.19,tx-.4,.13,UC+3.0+z,null,{yari:.03,kar:false}); K.kutu("#2f4a58",.02,.10,.08,tx-.4,.36,UC+3.0+z,null,{kar:false}); }); [UC+5.6,UC+.15].forEach(z=>{ K.sil("#ffffff",.20,.20,tx+.9,.08,z,null,{kar:false}); if(!kis) for(let q=0;q<6;q++) K.minik(["#ff6f91","#ffd34d","#ffffff"][q%3],.075,tx+.9+Math.cos(q)*.11,.32,z+Math.sin(q)*.11,{kar:false}); });
  if(S.gemiGun){ const mk=window.TEPSI_DENIZ&&window.TEPSI_DENIZ.maket, g=mk&&mk("gemi",{T,GX,gece})||kruvazYap(gece), G=new T.Group(); g.scale.setScalar(g.userData.olcu?.40:.92); G.add(g); G.position.set(tx-3.55,suY+.02,UC+6.6); G.rotation.y=-PI/2; C.sc.add(G); if(!C.sakin){ let t=0; C.tik(dt=>{ t+=dt; g.position.y=Math.sin(t*.7)*.035; g.rotation.x=Math.sin(t*.55)*.008; }); } if(gece) [-4,-1,2,5].forEach(z=>C.hale(tx-3.4,1.7,UC+6.6-z*.9,2.2,"#ffcf8a")); }
  /* çıpa anıtı */
  K.grup(X*.5+.3,.12,RZ+.35,.35,()=>{ K.pah("#fffaf0",.95,.24,.95,0,0,0,null,{yari:.06}); K.sil(LMAVI,.075,1.05,0,.30,0,null,{kar:false,met:.2,pur:.35}); K.kutu(LMAVI,.62,.10,.10,0,1.08,0,null,{kar:false}); K.halka(LMAVI,.13,.045,0,1.42,0,null,{kar:false}); for(let i=0;i<9;i++){ const a=PI+i/8*PI; K.minik(LMAVI,.10,Math.cos(a)*.48,.80+Math.sin(a)*.42,0,{kar:false}); } [-1,1].forEach(s2=>K.koni(LMAVI,.13,.24,s2*.50,.78,0,null,{kar:false})); });
  /* mendirek ve deniz feneri */
  const [fx,fz,fs,fa]=S.fener, bx=X+3.2, bz=RZ+.6; for(let i=0;i<15;i++){ const u=i/14, x=lerp(bx,fx,u)+Math.sin(i*2.7)*.22, z=lerp(bz,fz,Math.pow(u,1.25))+Math.cos(i*3.1)*.2, b=.62+((i*37)%10)*.028; K.ciz(kaya,i%3?"#b9ab98":"#9fa09b",[x,suY+.30,z],[b*1.15,b*.86,b],[i*.7,i*1.9,i],{duz:true,kar:kis}); if(i%2) K.ciz(geo("tas",()=>new T.IcosahedronGeometry(1,0)),"#cdbda4",[x+.5,suY+.12,z-.4],[b*.6,b*.5,b*.6],[i,i*2.3,0],{duz:true,kar:kis}); }
  SH.modeller.fenerYaz(K,T,geo,fx,fz,fs,fa,gece,LMAVI); K.yer(0,0,0,0,1); C.fener.push([fx,suY+6.44*fs,fz,fs]);
}
/* arkadaki teraslar ve pastel sahil evleri */
function yamacYap(C,S){
  const {K,Y,kis,gece}=C,{X,Z}=S, z0=-Z-5.0, r=tohum(77), tas=kis?"#d5d3d0":"#dcc9a8", N={pur:.92,kar:false}, CT=kis?["#c96a4a","#b85c40"]:["#e2774f","#cf6643","#f08a5d"]; const kat=[[2*X+5.4,4.9,.72,0,z0],[2*X-1.6,2.9,1.42,.3,z0-.75]];
  kat.forEach(([w,d,y,x,z])=>{ Y.ciz(levha(w,d,1.25,y),tas,[x,0,z],[1,1,1],null,N); Y.ciz(levha(w-.14,d-.14,1.18,.03),C.P.cim2,[x,y,z],[1,1,1],null,{pur:.95,kar:kis}); Y.ciz(levha(w+.06,d+.06,1.28,.05,[w-.16,d-.16,1.17]),"#fffaf0",[x,y-.01,z],[1,1,1],null,N); });
  let i=0; for(let x=-X-1.1;x<=X+1.2;x+=1.95+r()*.35,i++){ if(i%6===4){ C.agac(x,z0+1.35,.86,"palmiye",.72); continue; } evYaz(C,x,.74,z0+1.18+(r()-.5)*.25,(r()-.5)*.12,1.15+r()*.4,.92+Math.round(r())*.76,1.1,EGE[i%8],CT[i%CT.length],i%7===3?2:i%3===1?1:0); if(gece&&i%2) C.hale(x,1.3,z0+1.9,1.5,"#ffbe6a"); }
  for(let x=-X+1.1;x<=X-.6;x+=2.15+r()*.4,i++){ if(i%5===3){ C.agac(x,z0-.6,.84,"cam",1.44); continue; } evYaz(C,x,1.45,z0-.55+(r()-.5)*.2,(r()-.5)*.14,1.1+r()*.35,.92+Math.round(r()*1.2)*.76,1.0,EGE[(i+1)%8],CT[(i+1)%CT.length],i%8===2?2:i%3===0?1:0); if(gece&&i%2) C.hale(x,2.0,z0+.2,1.5,"#ffbe6a"); }
  /* merdivenler ve yanlardaki ağaçlar */
  [-X*.42,X*.55].forEach(x=>{ for(let k=0;k<5;k++) K.kutu("#fffaf0",.95,.72-k*.144,.26,x,0,z0+2.55+k*.25,null,{pur:.9}); });
  for(let k=0;k<6;k++){ C.agac(-X-3.6+(k%2)*.7,-Z+k*(2*Z/5.4),.92+r()*.14,k%3===1?"cam":"palmiye"); C.agac(X+3.5-(k%2)*.7,-Z+k*(2*Z/5.4),.92+r()*.14,k%3===2?"cam":"palmiye"); }
}

/* --- Mavi Liman kartları --- */
const gemiKalan=()=>(3-Math.floor(Date.now()/864e5)%3)%3;
function gemiKart(X,n,o){ const g=gemiKalan(), acik=A.brOpened("liman"); X.kart.kapat(true); X.secili=null; X.kartTur="gemi"; X.D.secili(null); X.et.secili(null);
  o.kartAc("Yolcu iskelesi",[ h("div",{class:"sh-k-bas"}, (()=>{ const e=h("span",{class:"sh-im sh-buyuk","aria-hidden":"true"}); e.style.setProperty("--r",LMAVI); U.resimKoy(e,"shgemi",96,"shGemi"); return e; })(), h("div",{class:"orta"}, h("h2",null,g?"Yolcu iskelesi":"Kruvaziyer günü"), h("p",null,g?"Sonraki yolcu gemisi "+(g===1?"yarın":g+" gün sonra")+" yanaşacak.":"Gemi bugün limanda. "+(acik?"Şubene çok sayıda yabancı hasta geliyor.":"Sahildeki şubelere yabancı hasta akıyor.")), h("div",{class:"sh-cp"}, U.cip("Üç günde bir","mavi"), U.cip("Yabancı hasta","yesil",U.ik("insanlar",16))))) ]);
  const k=o.olcu(); X.S.gemiGun? X.D.odak(n.x-3.6,n.z+2.6,3.4,k.ust,k.alt,860,{sol:k.sol,enAz:47,pit:.62}) : X.D.odak(n.x-1.0,n.z+1.2,2.4,k.ust,k.alt,760,{sol:k.sol,enAz:30}); }
const kosulMetni=(x,i)=>{ const R=A.CITIES.liman.req; const ys=Math.round(R.rep/20); return i===1?"İnşaat "+Math.min(R.build,parseInt(x.v,10)||0)+"/"+R.build:i===2?"İtibar "+(x.ok?ys:Math.min(ys-1,(String(x.v).match(/★/g)||[]).length))+"/"+ys+" yıldız":i===3?A.fmt(R.coins)+" jeton":(R.lv+1)+". seviye"; };
const kosullar=()=>h("div",{class:"sh-ks",role:"list"}, A.brReqList("liman").map((x,i)=>h("div",{class:"sh-k1"+(x.ok?" ok":""),role:"listitem","aria-label":kosulMetni(x,i)+(x.ok?", tamam":", eksik")}, h("i",null,U.ik(x.ok?"tik":"kilit",15)), h("span",null,kosulMetni(x,i)))));
const demoMu=()=>!!A.DEMO;
/* şubesi olmayan oyuncuya ayrılmış arsa */
function davetKart(X){
  const p=X.S.arsalar.find(q=>q.davet); if(!p||!X.D) return; const C=A.CITIES.liman, olur=A.brCanOpen("liman"), demo=demoMu(); X.secili=null; X.kartTur="davet"; X.et.secili(null);
  X.kartAc("Mavi Liman'da şube aç",[ h("div",{class:"sh-k-bas"}, binaResmi({kat:3,renk:LMAVI,tabela:1,arsa:0,tohum:11},88), h("div",{class:"orta"}, h("h2",null,"Buraya şube aç"), h("p",null,"Gemiyle gelen yabancı hastalar yaklaşık 2,4 kat öder; günlük klinik kazancın da artar."))), kosullar(),
    h("div",{class:"sh-k-dg"}, U.tb({t:olur?"Şubeyi aç · "+(demo?"ücretsiz":A.fmt(C.req.coins)):"Koşullar tamamlanınca açılır",ikR:olur&&!demo?"jeton":null,ik:olur&&demo?"shEv":null,renk:olur?"sari":"beyaz",gen:true,kapali:!olur,tikla:()=>subeAc(()=>{ if(E&&E.canli&&E.id==="liman"){ E.kart.kapat(true); E.yeniden(); const b=E.S.arsalar.find(q=>q.ben); if(b){ E.sec(b); E.D.patlat("konfeti",b.x,2,b.z,{n:70,guc:2.8,yuk:6,boy:.26,omur:2.8}); } } else U.git("clinic"); })})) ]);
  X.D.secili(p.x,p.z,"#ffc531"); const k=X.olcu(); X.D.odak(p.x,p.z,2.2,k.ust,k.alt,720,{sol:k.sol,enAz:24});
}
/* satın alma onayı: jeton yalnız burada düşer */
function subeAc(bitti){ const C=A.CITIES.liman, demo=demoMu(); if(!A.brCanOpen("liman")){ U.bildir("Şube açma koşulları henüz tamamlanmadı",{im:"kilit"}); return; }
  U.kutu({im:"bina",baslik:"Mavi Liman şubesini aç",metin:demo?"Demoda ücretsiz. Şubenin kendi arsası, eşyası ve personeli olur.":A.fmt(C.req.coins)+" jeton harcanır. Şubenin kendi arsası, eşyası ve personeli olur; seviye ve jeton ortaktır.",kapanir:true,dugmeler:[{t:demo?"Şubeyi aç":"Aç · "+A.fmt(C.req.coins),ikR:demo?null:"jeton",renk:"sari",tikla:()=>{ if(A.brOpen("liman")){ dene(()=>A.liveCoins()); bitti&&bitti(); } }},{t:"Vazgeç",renk:"duz"}]}); }
/* etkin kliniği değiştirir; bakmak değiştirmez */
function subeyeGec(id,sonra){ const ad=id==="ana"?"Ana şehir kliniğine":"Mavi Liman şubene"; U.kutu({im:"bina",baslik:ad+" geç",metin:"Klinik sekmesinde artık "+(id==="ana"?"ana kliniğini":"bu şubeni")+" yönetirsin. Buradan istediğin zaman geri dönebilirsin.",kapanir:true,dugmeler:[{t:"Geç",renk:"sari",tikla:()=>{ if(A.brCur()===id||A.brSwitch(id)){ U.titres("orta"); sonra&&sonra(); } }},{t:"Vazgeç",renk:"duz"}]}); }
/* şubelerim: klinik ekranındaki konum düğmesi buraya gelir */
function subeSayfasi(sonra){
  const kart=(id)=>{ const acik=A.brOpened(id), burada=A.brCur()===id, c=acik?A.brClinicOf(id):null, kat=acik?clamp(Number(c&&c.buildTier)||0,0,11):3, fx=acik?(dene(()=>A.brWith(id,()=>A.clinicSnap()).fx,{})||{}):{};
    return h("div",{class:"kart sh-sube"+(burada?" burada":"")}, h("div",{class:"sh-k-bas"}, binaResmi({kat,renk:fx.ac||(id==="ana"?"#18b3a4":LMAVI),tema:fx.th||"",tabela:1,arsa:0,tohum:7},84), h("div",{class:"orta"}, h("h2",null,id==="ana"?"Ana şehir":"Mavi Liman"), h("p",null,acik?kademeAdi(kat):"Henüz şuben yok"), acik?kademeCubuk(kat,canli(fx.ac||"#18b3a4")):null)), burada?h("div",{class:"sh-burada"},U.ik("tik",18),"Şu an buradasın") : h("div",{class:"sh-k-dg"}, acik?U.tb({t:"Bu şubeye geç",renk:"sari",gen:true,tikla:()=>subeyeGec(id,()=>{ s.kapat(); (sonra||A.clinic)(); })}):U.tb({t:"Şube aç",renk:"sari",ik:"shLiman",gen:true,tikla:()=>{ s.kapat(); A.brCityScreen(id); }}))); };
  const s=U.sayfa({baslik:"Şubelerim",im:"bina",renk:"mavi",ic:()=>[ h("div",{class:"sh-subeler"}, kart("ana"), kart("liman")), h("p",{class:"sh-not"},"Her şubenin eşyası ve personeli ayrıdır; jeton, seviye ve araştırma ortaktır.") ]}); return s;
}

/* ------------------------------------------------------------------ */
/* 9) ZİYARET: arkadaşının kliniği tam ekran, üstte ince şerit          */
/* ------------------------------------------------------------------ */
const GERI='<path d="M14.5 5.500 8 12l6.500 6.500"/>'; if(U.CIZGI&&!U.CIZGI.shGeri) U.CIZGI.shGeri=GERI;
let NERDEN=null;                          // ziyarete hangi sekmeden gidildi: dönüş düğmesi doğru yeri söyler
function ziyaretEkran(z){
  const {name,snap,back,entry,el}=z, e=entry||null, gercek=!!(e&&!e.bot&&!e.me&&e.id), kat=clamp(Number(snap&&snap.build)||0,0,11), yildiz=clamp(Math.round((Number(snap&&snap.rep)||0)/20),0,5);
  const don=back&&back.sehir?"Şehre dön":NERDEN==="city"?"Şehre dön":NERDEN==="league"?"Sınıfa dön":NERDEN==="clinic"?"Kliniğe dön":"Geri dön", alt=h("div",{class:"sh-z-alt"}), soruYer=h("div",{class:"sh-z-soru"});
  /* günde üç klinik, her klinikte bir ödül. Hak dokunma anında yeniden denetlenir: soru penceresi "Tamam" dışında kapatılırsa haber vermez. */
  const hak=()=>{ dene(()=>A.resetDaily()); const vh=(A.S.daily&&A.S.daily.visitHelps)||{}; return {bitti:!!vh[String((e&&e.id)||name).slice(0,28)],n:Math.min(3,Object.keys(vh).length)}; }; let hakSon="";
  const soru=()=>{ const {bitti,n}=hak(); hakSon=bitti+"|"+n; soruYer.replaceChildren(bitti? h("div",{class:"sh-z-tamam",role:"status"},U.ik("tik",20),h("span",null,"Bugünkü desteğini verdin")) : n>=3? h("div",{class:"sh-z-tamam"},U.ik("saat",20),h("span",null,"Yarın 3 yeni vaka sorusu")) : U.tb({t:"Vaka sorusu · +"+35*A.EKO.vaka,ikR:"jeton",renk:"sari",gen:true,ad:"Bu klinikte bir vaka sorusu çöz, "+35*A.EKO.vaka+" jeton kazan. Bugün "+n+" / 3",tikla:()=>{ const q=hak(); if(q.bitti||q.n>=3){ soru(); return; } A.guestInternQuiz(name,snap,entry,()=>{ if(kok.isConnected) soru(); }); }})); };
  const bugun=A.localDayKey(), S=A.S, alkisli=gercek&&!!(S.social&&(S.social.sent||[]).some(q=>q.to===e.id&&q.k==="clap"&&q.d===bugun));
  const alk=gercek?U.tb({t:alkisli?"Edildi":"Tebrik et",ik:"kalp",renk:"beyaz",sinif:"sh-z-alk",kapali:alkisli,ad:name+" için tebrik gönder",tikla:(v,b)=>{ if(A.socialSend(e,"clap")){ b.disabled=true; b.querySelector("span").textContent="Edildi"; U.titres("odul"); } }}):null;
  const kok=h("div",{class:"wrap sh-ziyaret"}, h("div",{class:"sh-z-sahne"},el), h("header",{class:"sh-z-ust"}, h("button",{type:"button",class:"sh-z-geri","data-geri":"1",onclick:()=>{ U.titres("sec"); back(); }}, U.ik("shGeri",22), h("span",null,don)), h("div",{class:"sh-z-ad"}, h("b",null,name), h("small",null,KADEME[kat]+(yildiz?" · ":""), yildiz?h("span",{class:"yl","aria-label":"İtibar "+yildiz+" / 5"},U.ikR("yildiz",15),yildiz+"/5"):null))), alt);
  alt.append(...[soruYer,alk].filter(Boolean)); soru(); A.screen(kok); A.every(600,()=>{ const q=hak(); if(q.bitti+"|"+q.n!==hakSon) soru(); });
  /* sahne ekranı doldurunca çizici yeni boyutu görsün */
  requestAnimationFrame(()=>{ try{ dispatchEvent(new Event("resize")); }catch(q){} });
}

/* ------------------------------------------------------------------ */
/* 10) KÖPRÜ: oyun.js'teki ekranların yerine geçer, hata olursa eskisi   */
/* ------------------------------------------------------------------ */
(window.TEPSI_EK=window.TEPSI_EK||[]).push(function(api){
  A=api; h=api.h; CIZER=()=>{ try{ return api.webglOK(); }catch(e){ return false; } };
  dene(()=>{ if(M&&M.resimKur) resimKayit(); });
  api.sar("cityScreen",eski=>{ YEDEK.ana=()=>eski(); return function(){ try{ return ekranAc(api.iskeleyeGit?"ana":BAK); }catch(e){ console.warn("şehir",e); return eski.apply(this,arguments); } }; });
  api.sar("brCityScreen",eski=>{ YEDEK.liman=()=>eski("liman"); return function(id){ try{ return ekranAc(id==="ana"?"ana":"liman"); }catch(e){ console.warn("Mavi Liman",e); return eski.apply(this,arguments); } }; });
  api.sar("brSheet",eski=>function(after){ try{ return subeSayfasi(after); }catch(e){ console.warn("şubeler",e); return eski.apply(this,arguments); } });
  api.sar("visitClinic",eski=>function(){ NERDEN=api.sekme; return eski.apply(this,arguments); });
  api.sar("visitEkran",eski=>function(z){ try{ return ziyaretEkran(z); }catch(e){ console.warn("ziyaret",e); return eski.apply(this,arguments); } });
  window.TEPSI_SEHIRIM={surum:1,ac:id=>ekranAc(id==="liman"?"liman":"ana"),acik:()=>E,kademeAdi,resim:binaResmi,gorunus};
});
})();
