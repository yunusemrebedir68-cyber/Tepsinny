/* =====================================================================
   TEPSİ · BAŞLANGIÇ      window.TEPSI_BASLANGIC
   ---------------------------------------------------------------------
   Oyuncunun ilk dakikası: sınıf kodu, sınıf hesabı, Dişçik'in karşılaması,
   3B ilk tepsi (aletleri parmakla tepsiye taşı) ve ilk oda vakası.
   Ödül ve kayıt kuralları oyun.js'teki eski akışla birebir aynıdır.
   WebGL yoksa ya da bir hata olursa eski ekran açılır.
   ===================================================================== */
(function(){
"use strict";
const U=window.TEPSI_UI, M=window.TEPSI_MASKOT, GX=window.TEPSI_GFX, DY=window.TEPSI_DIYORAMA; if(!U) return;
let A=null, h=null, T=null; const TAU=Math.PI*2, PI=Math.PI;
const clamp=(x,a,b)=>x<a?a:x>b?b:x, dene=(f,y)=>{ try{ return f(); }catch(e){ return y; } }, az=()=>dene(()=>U.az(),false);
const mevsimler=()=>({m:dene(()=>A.campusSeason(),"yaz"),g:dene(()=>A.todIsNight(),false),a:dene(()=>A.todIsSunset(),false)});

/* ------------------------------------------------------------------ */
/* 1) ALET MODELLERİ                                                    */
/* ------------------------------------------------------------------ */
/* noktalar boyunca kıvrılan çelik çubuk; R(u) yarıçap, yas yassılık */
function cubukG(P,R,o){
  o=o||{}; const c=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(p[0],p[1],p[2])),false,"catmullrom",.5), n=o.n||P.length*9, m=o.m||12, yas=o.yas||1, pos=[], nor=[], ix=[], p=new T.Vector3(), t=new T.Vector3(), Y=new T.Vector3(0,1,0), y1=new T.Vector3(), u1=new T.Vector3();
  for(let i=0;i<=n;i++){ const u=i/n; c.getPointAt(u,p); c.getTangentAt(u,t); y1.crossVectors(Y,t).normalize(); u1.crossVectors(t,y1).normalize(); const uc=Math.min(1,Math.sqrt(Math.min(u,1-u)/.018)), r=Math.max(.0004,(typeof R==="function"?R(u):R)*uc);
    for(let j=0;j<=m;j++){ const a=j/m*TAU, ca=Math.cos(a), sa=Math.sin(a); pos.push(p.x+(y1.x*ca+u1.x*sa*yas)*r,p.y+(y1.y*ca+u1.y*sa*yas)*r,p.z+(y1.z*ca+u1.z*sa*yas)*r); const nx=y1.x*ca+u1.x*sa/yas,ny=y1.y*ca+u1.y*sa/yas,nz=y1.z*ca+u1.z*sa/yas,l=Math.hypot(nx,ny,nz)||1; nor.push(nx/l,ny/l,nz/l); } }
  for(let i=0;i<n;i++) for(let j=0;j<m;j++){ const k=i*(m+1)+j; ix.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1); }
  const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(pos,3)); g.setAttribute("normal",new T.Float32BufferAttribute(nor,3)); g.setIndex(ix); return g;
}
const CEL="#dfe6ea", CP={pur:.24,met:.88,cila:.35};
/* aynanın ve sondanın ortak sapı: tırtıklı tutma yeri ve renkli bant */
function sap(K,bant){
  K.ekle(cubukG([[0,0,.58],[0,0,.30],[0,0,.02],[0,0,-.16]],u=>u<.80?.043:.043-.022*(u-.80)/.20,{m:16,n:30}),CEL,null,1,null,CP);
  for(let i=0;i<8;i++) K.ekle(new T.TorusGeometry(.043,.0055,6,18),"#b9c4ca",[0,0,.02+i*.026],1,null,CP); for(let i=0;i<6;i++) K.ekle(new T.TorusGeometry(.043,.0055,6,18),"#b9c4ca",[0,0,.40+i*.026],1,null,CP);
  K.ekle(new T.CylinderGeometry(.049,.049,.075,20),bant,[0,0,.31],1,[PI/2,0,0],{pur:.45,cila:.8});
}
const MODEL={
  ayna(K){ sap(K,"#12b5a0"); K.ekle(cubukG([[0,0,-.13],[0,.004,-.26],[0,.03,-.36],[0,.055,-.42]],u=>.021-.004*u),CEL,null,1,null,CP); K.ekle(new T.CylinderGeometry(.172,.160,.036,40),CEL,[0,.075,-.57],1,[.20,0,0],CP).ekle(new T.TorusGeometry(.160,.017,10,44),"#eef3f5",[0,.093,-.566],1,[PI/2+.20,0,0],CP).ekle(new T.CircleGeometry(.152,40),"#cfeeff",[0,.0965,-.565],1,[-PI/2+.20,0,0],{pur:.03,met:.92,cila:1}); },
  sond(K){ sap(K,"#ffc531"); K.ekle(cubukG([[0,0,-.13],[0,.006,-.30],[.008,.010,-.44],[.070,.012,-.560],[.165,.012,-.585],[.225,.010,-.515],[.215,.008,-.430]],u=>.021*(1-u)+.0045,{n:56}),CEL,null,1,null,CP); },
  presel(K){ [-1,1].forEach(s=>{ K.ekle(cubukG([[s*.012,0,.60],[s*.050,.004,.44],[s*.088,.006,.12],[s*.060,.004,-.20],[s*.024,0,-.40],[s*.018+.055,0,-.505],[s*.010+.125,0,-.600]],u=>u<.62?.030+.018*Math.sin(u/.62*PI):.030-.021*(u-.62)/.38,{yas:.42,n:60}),CEL,null,1,null,CP); for(let i=0;i<6;i++) K.kutu("#b3bfc6",.058,.010,.010,s*.086,.026,.16-i*.030,Object.assign({r:.003},CP)); }); K.kutu(CEL,.075,.052,.13,0,.002,.575,Object.assign({r:.02},CP)); },
  davye(K){ [-1,1].forEach(s=>{ K.ekle(cubukG([[s*.135,0,.60],[s*.175,0,.44],[s*.150,0,.20],[s*.060,s*.006,.00],[-s*.030,s*.008,-.14],[-s*.085,0,-.28],[-s*.088,0,-.40],[-s*.022,0,-.56]],u=>u<.60?.050-.006*Math.cos(u*9):.046-.022*(u-.60)/.40,{n:64,yas:.86}),CEL,null,1,null,CP); for(let i=0;i<7;i++) K.ekle(new T.TorusGeometry(.049,.005,6,16),"#b3bfc6",[s*(.172-.0016*i*i),0,.46-i*.035],[1,.86,1],[0,s*(.02+i*.012),0],CP); }); K.ekle(new T.CylinderGeometry(.098,.098,.115,30),CEL,[0,0,-.075],1,null,CP).ekle(new T.CylinderGeometry(.050,.050,.130,24),"#aab6bd",[0,0,-.075],1,null,CP); },
  portegu(K){ const AL={pur:.28,met:.70,cila:.7}; [-1,1].forEach(s=>{ K.ekle(new T.TorusGeometry(.098,.024,12,32),"#f0b93a",[s*.118,0,.495],[1,1.12,1],[PI/2,0,0],AL); K.ekle(cubukG([[s*.088,0,.400],[s*.066,0,.24],[s*.022,s*.006,-.02],[-s*.004,s*.006,-.12],[-s*.026,0,-.26],[-s*.020,0,-.42],[-s*.012,0,-.58]],u=>u<.55?.030+.006*u:.036-.018*(u-.55)/.45,{n:54,yas:.9}),CEL,null,1,null,CP); }); K.kutu(CEL,.092,.085,.15,0,0,-.075,Object.assign({r:.03},CP)).ekle(new T.CylinderGeometry(.026,.026,.10,18),"#aab6bd",[0,0,-.075],1,null,CP); K.kutu("#b3bfc6",.060,.030,.030,0,.002,.33,Object.assign({r:.008},CP)); }
};
const ALET=[
  {k:"ayna",ad:"Ağız aynası",gerek:1,sor:"Önce ağız aynası. Ucundaki yuvarlak aynayla arka dişleri görürüz.",yok:"Bu ağız aynası, ucu yuvarlak."},
  {k:"sond",ad:"Muayene sondası",gerek:1,sor:"Şimdi muayene sondası. Ucu incecik ve kanca gibi kıvrık.",yok:"Bu muayene sondası, ucu ince bir kanca."},
  {k:"presel",ad:"Presel",gerek:1,sor:"Son olarak presel. Pamuğu tutan, ucu eğik cımbız.",yok:"Bu presel, ucu eğik bir cımbız."},
  {k:"davye",ad:"Davye",sor:"",yok:"Bu davye. Diş çekerken kullanılır, muayenede gerekmez."},
  {k:"portegu",ad:"Portegü",sor:"",yok:"Bu portegü. Dikiş atarken iğneyi tutar, muayenede gerekmez."}
];
const GEREK=ALET.filter(a=>a.gerek);
const GK=new Map(); const geo=(k,f)=>{ let g=GK.get(k); if(!g){ g=f(); GK.set(k,g); } return g; };
const aletG=k=>geo(k,()=>{ const K=new M.Montaj(); MODEL[k](K); return K.bitir(); });
/* küçük resim olarak da çizilebilsin: TEPSI_MASKOT.resim("alet:ayna",96) */
function resimKayit(){ if(M&&M.resimKur&&!M.resimKur.alet) M.resimKur.alet=k=>{ T=window.THREE; const m=new T.Mesh(aletG(MODEL[k]?k:"ayna"),M.kilMal({yansi:1.35})), g=new T.Group(); m.rotation.set(PI/2-.25,.0,-.62,"ZXY"); m.position.y=.62; g.add(m); return {kok:g,orta:.62,by:1.42,yaw:0,pit:.0,birak(){ m.material.dispose(); }}; }; }

/* ------------------------------------------------------------------ */
/* 2) TEPSİ SAHNESİ                                                     */
/* ------------------------------------------------------------------ */
/* yuvarlak köşeli çerçeve (tepsinin kenarı) */
function cerceveG(w,d,r,kal,yuk){ const yol=(W,D,R,S)=>{ const x=W/2,y=D/2; S.moveTo(-x+R,-y); S.lineTo(x-R,-y); S.absarc(x-R,-y+R,R,-PI/2,0,false); S.lineTo(x,y-R); S.absarc(x-R,y-R,R,0,PI/2,false); S.lineTo(-x+R,y); S.absarc(-x+R,y-R,R,PI/2,PI,false); S.lineTo(-x,-y+R); S.absarc(-x+R,-y+R,R,PI,PI*1.5,false); return S; };
  const s=yol(w,d,r,new T.Shape()); s.holes.push(yol(w-kal*2,d-kal*2,Math.max(.02,r-kal),new T.Path())); const g=new T.ExtrudeGeometry(s,{depth:yuk,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:3,curveSegments:10}); g.rotateX(-PI/2); return g; }
function tabanG(w,d,r,yuk){ const x=w/2,y=d/2,S=new T.Shape(); S.moveTo(-x+r,-y); S.lineTo(x-r,-y); S.absarc(x-r,-y+r,r,-PI/2,0,false); S.lineTo(x,y-r); S.absarc(x-r,y-r,r,0,PI/2,false); S.lineTo(-x+r,y); S.absarc(-x+r,y-r,r,PI/2,PI,false); S.lineTo(-x,-y+r); S.absarc(-x+r,-y+r,r,PI,PI*1.5,false); const g=new T.ExtrudeGeometry(S,{depth:yuk,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:10}); g.rotateX(-PI/2); return g; }
/* dalgalı steril örtü: iki kat aynı dalgayı izler, üst kat hep üstte kalır */
const DALGA=(x,z)=>.016*Math.sin(x*3.1+z*1.7)+.011*Math.sin(x*1.3-z*4.6);
function ortuG(w,d,W,DD,kalk){ const g=new T.PlaneGeometry(w,d,52,26); g.rotateX(-PI/2); const P=g.attributes.position; for(let i=0;i<P.count;i++){ const x=P.getX(i),z=P.getZ(i),k=clamp(Math.min(W/2-Math.abs(x),DD/2-Math.abs(z))/.22,0,1); P.setY(i,kalk+.022*k+DALGA(x,z)*k); P.setX(i,x+Math.sin(z*5)*.010); P.setZ(i,z+Math.sin(x*4)*.012); } g.computeVertexNormals(); return g; }
/* verilen noktaları ekrandaki boş alana sığdıran kamera: {d,eg,sx,sy} */
function sigdir(N,c,eg,fov,w,h,A){
  const tan=Math.tan(fov*PI/360), asp=w/h, s=Math.sin(eg), q=Math.cos(eg), L=N.map(p=>[p[0]-c[0],(p[1]-c[1])*q-(p[2]-c[2])*s,-(p[1]-c[1])*s-(p[2]-c[2])*q]), fw=A.sag-A.sol, fh=A.alt-A.ust;
  const olc=d=>{ let x0=9,x1=-9,y0=9,y1=-9; for(const p of L){ const z=(d+p[2])*tan, X=p[0]/z/asp*w/2, Y=p[1]/z*h/2; x0=Math.min(x0,X); x1=Math.max(x1,X); y0=Math.min(y0,Y); y1=Math.max(y1,Y); } return {x0,x1,y0,y1}; };
  let a=5,b=60; for(let i=0;i<30;i++){ const m=(a+b)/2, o=olc(m); if(o.x1-o.x0>fw||o.y1-o.y0>fh) a=m; else b=m; } const o=olc(b); return {d:b,eg,sx:(A.sol+A.sag)/2-w/2-(o.x0+o.x1)/2, sy:(A.ust+A.alt)/2-h/2+(o.y0+o.y1)/2};
}
const AB=1.2, YUVA=[-.90,0,.90], TZ=-.40, OZ=1.74, ARA=.735;   // alet boyu, yuvalar, tepsi ve örtü yeri
/* o:{sira:[k…],koyulan:Set,simdi(),ust,alt,…} → tutamak */
function tepsiSahne(kap,o){
  const r=M.cizici(); if(!r) return null; T=window.THREE; const kad=M.kademe(), sade=kad===0, sc=new T.Scene(), cam=new T.PerspectiveCamera(30,1,1,60), at=[];
  const gu=new T.DirectionalLight(0xfff0d8,.86); gu.position.set(-3.2,6.4,3.2); gu.target.position.set(0,0,.1); if(!sade){ gu.castShadow=true; gu.shadow.mapSize.set(kad>1?2048:1024,kad>1?2048:1024); const c=gu.shadow.camera; c.left=-3.4; c.right=3.4; c.top=3.6; c.bottom=-3.6; c.near=1; c.far=15; gu.shadow.bias=-.0006; gu.shadow.normalBias=.018; gu.shadow.radius=4; }
  const yan=new T.DirectionalLight(0x9fd8ff,.36); yan.position.set(3.6,2.6,-2.4); sc.add(gu,gu.target,yan,new T.HemisphereLight(0xeafcff,0xe0b894,.22));
  const mal=M.kilMal({sade,yansi:.40}), parlak=M.kilMal({sade,yansi:.70}), celik=M.kilMal({sade,yansi:1.05}), ag=(g,m,golge,alir)=>{ const q=new T.Mesh(g,m); q.castShadow=!!golge&&!sade; q.receiveShadow=!!alir; sc.add(q); at.push(g); return q; };
  { /* tezgâh ve fayans duvar */ const K=new M.Montaj(); K.ekle(geo("tezgah",()=>tabanG(27,7.7,.12,.34)),"#f3c795",[0,-.36,.72],1,null,{pur:.62,cila:.35}).ekle(geo("tezgah2",()=>tabanG(27.1,7.8,.12,.12)),"#fff3e0",[0,-.56,.74],1,null,{pur:.6,cila:.4});
    for(let i=-13;i<=13;i++) K.kutu("#e6b37c",.016,.004,7.6,i*.98+.49,.001,.72,{r:.001,pur:.8,cila:0}); K.kutu("#dff6f1",27,4.2,.10,0,1.9,-3.16,{r:.02,pur:.7,cila:.3});
    const rnd=GX.tohum(11), RK=["#6fcfc2","#7bd6c9","#66c6ba","#84dccf"]; for(let y=0;y<5;y++) for(let i=-15;i<=15;i++) K.ekle(geo("fayans",()=>new T.BoxGeometry(.80,.56,.05)),RK[Math.floor(rnd()*4)],[i*.86+(y%2?.43:0),.36+y*.62,-3.09],1,null,{pur:.28,cila:.9});
    K.kutu("#fff3e0",27,.10,.14,0,.05,-3.02,{r:.03,pur:.6}); ag(K.bitir(),mal,false,true); }
  { /* tezgâhtaki eşyalar: saksı, pamuk kavanozu, diş fırçaları */ const K=new M.Montaj(), sx=-1.62, sz=-2.30;
    K.ekle(new T.CylinderGeometry(.33,.24,.44,32),"#ff7d68",[sx,.22,sz],1,null,{pur:.5}).ekle(new T.CylinderGeometry(.355,.355,.10,32),"#ff9684",[sx,.44,sz],1,null,{pur:.5}).ekle(new T.CylinderGeometry(.31,.31,.04,24),"#6b4630",[sx,.475,sz],1,null,{pur:.95,cila:0}); for(let i=0;i<13;i++){ const a=i*2.4,q=.08+.018*i; K.ekle(geo("yaprak",()=>new T.SphereGeometry(.17,14,10)),i%3?"#46b968":"#6fd58c",[sx+Math.cos(a)*q,.62+(i%4)*.13,sz+Math.sin(a)*q],[.50,1.45,.30],[.62*Math.sin(a),a,-.62*Math.cos(a)],{pur:.62}); }
    const kx=1.66,kz=-2.34; K.ekle(new T.CylinderGeometry(.30,.30,.54,34),"#d4f0fb",[kx,.27,kz],1,null,{pur:.10,cila:1}).ekle(new T.CylinderGeometry(.325,.325,.11,34),"#ffc531",[kx,.585,kz],1,null,{pur:.35,cila:.9}).ekle(new T.SphereGeometry(.07,16,12),"#ffd66b",[kx,.68,kz],1,null,{pur:.3}); for(let i=0;i<7;i++) K.ekle(geo("pamuk",()=>new T.CylinderGeometry(.062,.062,.36,14)),"#ffffff",[kx-.18+(i%4)*.12,.24+(i%2)*.09,kz+.17-(i>3?.10:0)],1,[0,0,(i-3)*.13],{pur:.95,cila:0});
    ag(K.bitir(),parlak,true,true); }
  { const K=new M.Montaj(); K.ekle(geo("ortu1",()=>ortuG(4.04,2.00,4.04,2.00,.006)),"#ffffff",[0,0,OZ],1,null,{pur:.92,cila:0}).ekle(geo("ortu2",()=>ortuG(3.86,1.82,4.04,2.00,.026)),"#3f9fe0",[0,0,OZ],1,null,{pur:.92,cila:0}); ag(K.bitir(),mal,false,true); }
  { const K=new M.Montaj(); K.ekle(geo("tepsiT",()=>tabanG(3.02,1.84,.22,.032)),"#a9b8c0",[0,.022,TZ],1,null,{pur:.40,met:.72,cila:.2}).ekle(geo("tepsiC",()=>cerceveG(3.16,1.98,.27,.062,.13)),"#ccd7dd",[0,.022,TZ],1,null,{pur:.22,met:.86,cila:.5}); ag(K.bitir(),celik,true,true); }
  /* yuvalar: aletin gölgesi gibi duran izler */
  const iz=GEREK.map((a,i)=>{ const m=new T.Mesh(aletG(a.k),new T.MeshBasicMaterial({color:new T.Color("#083f4c").convertSRGBToLinear(),transparent:true,opacity:.22,depthWrite:false})); m.scale.set(AB,.015,AB); m.position.set(YUVA[i],.086,TZ); sc.add(m); return m; });
  const yeni=dene(()=>GX.yilbasiMi(),false), D=new M.Maskot({evre:o.evre||0,sade,yeni,kis:o.kis&&!yeni}); D.kok.position.set(0,0,-2.10); D.kok.scale.setScalar(1.62); sc.add(D.kok); if(!sade) D.kok.traverse(q=>{ if(q.isMesh) q.castShadow=true; });
  const pt=GX.patlatici(sc), V1=new T.Vector3(), isin=new T.Raycaster(), duz=new T.Plane(new T.Vector3(0,1,0),-.42), taban=new T.Plane(new T.Vector3(0,1,0),-.10), nk=new T.Vector2();
  const leke=()=>{ const m=M.golgeLekesi(); m.scale.set(.50,1,1.8); m.position.y=.06; sc.add(m); return m; };
  const E=o.sira.map((k,i)=>{ const a=ALET.find(q=>q.k===k), g=new T.Group(), m=new T.Mesh(aletG(k),celik); m.castShadow=!sade; m.scale.setScalar(AB); g.add(m); sc.add(g); const sira=GEREK.findIndex(q=>q.k===k), bx=(i-(o.sira.length-1)/2)*ARA, n={k,a,g,m,i,sira,bx,bz:OZ+.02,by:.105,bry:(((i*7)%5)-2)*.04,yer:"ortu",p:new T.Vector3(bx,3+i*.5,OZ),hp:new T.Vector3(),v:0,ry:0,hry:0,sars:0,gel:.12*i,lk:sade?leke():null}; if(o.koyulan.has(k)){ n.yer="tepsi"; n.p.set(YUVA[sira],.125,TZ); n.gel=-1; } return n; });
  let el=null, isaret=null, isT=0, giris=az()?0:1; const st={w:2,h:2,t:0,k:null,hk:null}, C0=[0,.4,.1];
  const hedef=n=>{ if(n.yer==="tepsi"){ n.hp.set(YUVA[n.sira],.125,TZ); n.hry=0; } else if(n.yer==="ortu"){ n.hp.set(n.bx,n.by,n.bz); n.hry=n.bry; } };
  const NOKTA=[[-1.94,.1,2.62],[1.94,.1,2.62],[-1.64,.1,-1.35],[1.64,.1,-1.35],[-.9,2.62,-2.10],[.9,2.62,-2.10]];
  function kamera(){ const k=st.k, g=giris, d=k.d*(1+g*.22), eg=k.eg-g*.16; cam.position.set(C0[0],C0[1]+Math.sin(eg)*d,C0[2]+Math.cos(eg)*d); cam.lookAt(C0[0],C0[1],C0[2]); cam.near=Math.max(1,d-7); cam.far=d+12; cam.setViewOffset(st.w,st.h,-k.sx,-k.sy,st.w,st.h); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
  const K={ kap,
    boyut(w,h){ st.w=w; st.h=h; cam.aspect=w/h; const yat=w/h>1.25, A={ust:yat?8:o.ust(),alt:h-(yat?8:o.alt()),sol:yat?w*.34:0,sag:w}, q=Math.max(.3,(A.alt-A.ust)/(A.sag-A.sol)); st.hk=sigdir(st.son?NOKTA.slice(2).concat([[-1.64,.1,.62],[1.64,.1,.62]]):NOKTA,C0,clamp(.50+.22*q,.60,.90),30,w,h,A); if(!st.k) st.k=Object.assign({},st.hk); kamera(); setTimeout(()=>{ if(!K.bitti&&o.yer) o.yer(); },0); },
    kare(dt){ st.t+=dt; M.omuz.value=1; GX.zaman(dt); if(giris){ giris*=Math.exp(-3.1*dt); if(giris<.002) giris=0; } if(st.k){ const e=1-Math.exp(-7*dt), a=st.k, b=st.hk; let f=0; for(const x in b){ f+=Math.abs(b[x]-a[x]); a[x]+=(b[x]-a[x])*e; } if(f>.4||giris||st.oy){ kamera(); if(f<=.4&&!giris){ st.oy=0; o.yer&&o.yer(); } else st.oy=1; } }
      for(const n of E){ if(n.gel>0){ n.gel-=dt; n.g.visible=n.gel<=0; continue; } n.g.visible=true; hedef(n); const q=n===el, hz=q?22:n.yer==="tepsi"?11:13; if(n.yer==="ortu"&&!q&&n.p.y>n.hp.y+.02&&n.gel>-1){ n.v-=26*dt; n.p.y+=n.v*dt; if(n.p.y<n.hp.y){ n.p.y=n.hp.y; if(n.v<-1.4) n.v=-n.v*.28; else { n.v=0; n.gel=-1; } if(!n.ses){ n.ses=1; o.dustu&&o.dustu(n.i); } } }
        else { const e=1-Math.exp(-hz*dt); n.p.x+=(n.hp.x-n.p.x)*e; n.p.z+=(n.hp.z-n.p.z)*e; const yk=n.hp.y+(n.yer==="tepsi"?clamp(Math.hypot(n.hp.x-n.p.x,n.hp.z-n.p.z)*.55,0,.6):0)+(isaret===n?Math.abs(Math.sin(st.t*5))*.18:0); n.p.y+=(yk-n.p.y)*(1-Math.exp(-(q?20:14)*dt)); }
        if(n.kon&&Math.abs(n.p.x-n.hp.x)+Math.abs(n.p.z-n.hp.z)<.05&&n.p.y<.18){ n.kon=false; o.kondu&&o.kondu(n.k); pt.at("yildiz",n.hp.x,.34,n.hp.z,{n:14,guc:.8,boy:.11,taban:.1}); }
        n.ry+=(n.hry-n.ry)*(1-Math.exp(-10*dt)); if(n.sars>0) n.sars=Math.max(0,n.sars-dt*1.9); n.g.position.set(n.p.x+Math.sin(st.t*52)*.05*n.sars,n.p.y,n.p.z); n.g.rotation.y=n.ry+Math.sin(st.t*40)*.10*n.sars; n.g.rotation.x=q?-.10:0; const s=q?AB*1.1:AB; n.m.scale.setScalar(n.m.scale.x+(s-n.m.scale.x)*(1-Math.exp(-14*dt))); if(n.lk){ n.lk.position.x=n.p.x; n.lk.position.z=n.p.z; } }
      const sm=o.simdi(); iz.forEach((m,i)=>{ m.visible=!E.some(n=>n.sira===i&&n.yer==="tepsi"); m.material.opacity=sm===GEREK[i].k?.34+.18*Math.sin(st.t*4.2):.13; });
      if(isT>0){ isT-=dt; if(isT<=0) isaret=null; } D.tik(dt); pt.tik(dt); r.setRenderTarget(null); r.render(sc,cam); },
    birak(){ if(K.bitti) return; K.bitti=true; M.katAl(K); D.birak&&D.birak(); pt.birak(); at.forEach(g=>g.dispose()); iz.forEach(m=>m.material.dispose()); E.forEach(n=>{ if(n.lk){ n.lk.geometry.dispose(); n.lk.material.dispose(); } }); [mal,parlak,celik].forEach(m=>m.dispose()); if(gu.shadow.map) gu.shadow.map.dispose(); } };
  const isinla=(x,y,p)=>{ nk.set(x/st.w*2-1,1-y/st.h*2); isin.setFromCamera(nk,cam); return isin.ray.intersectPlane(p,V1); }, px=(x,y,z)=>{ V1.set(x,y,z).project(cam); return {x:(V1.x*.5+.5)*st.w,y:(.5-V1.y*.5)*st.h}; };
  const tut=(x,y)=>{ const p=isinla(x,y,taban); if(!p) return null; let iy=null,en=.42; for(const n of E){ if(n.yer!=="ortu"||n.gel>0) continue; const q=Math.hypot(Math.abs(p.x-n.p.x),Math.max(0,Math.abs(p.z-n.p.z)-.76)); if(q<en){ en=q; iy=n; } } return iy; };
  const H={ maskot:D, sahne:sc, kamera:cam, get canli(){ return !K.bitti; }, birak:()=>K.birak(), yenile(){ K.w=0; },
    basla(x,y){ const n=tut(x,y); if(!n) return null; el=n; n.gel=-1; const p=isinla(x,y,duz); if(p){ n.dx=n.p.x-p.x; n.dz=n.p.z-p.z; } n.yer="el"; n.hp.set(n.p.x,.42,n.p.z); n.hry=0; return n.k; },
    tasi(x,y){ if(!el) return; const p=isinla(x,y,duz); if(!p) return; el.dx*=.86; el.dz=el.dz*.86-.14*.34; el.hp.set(clamp(p.x+el.dx,-1.9,1.9),.42,clamp(p.z+el.dz,-1.7,2.6)); D.bak(clamp(p.x/1.6,-1,1),-.45); },
    birakEl(dokundu){ const n=el; el=null; if(!n) return null; n.yer="ortu"; return dokundu||(n.hp.z<.92&&n.hp.z>-1.6)?n.k:null; },
    koy(k){ const n=E.find(q=>q.k===k); if(!n) return; isaret=null; n.yer="tepsi"; n.kon=true; }, red(k){ const n=E.find(q=>q.k===k); if(!n) return; n.yer="ortu"; n.sars=1; },
    goster(k){ isaret=E.find(q=>q.k===k&&q.yer==="ortu")||null; isT=2.2; },
    ad(k){ const i=GEREK.findIndex(a=>a.k===k); return px(YUVA[i],.05,TZ+.74); }, sap(k){ const n=E.find(q=>q.k===k); return px(n?n.bx:0,.12,OZ+.42); }, yuva(){ const i=Math.max(0,GEREK.findIndex(a=>a.k===o.simdi())); return px(YUVA[i],.12,TZ+.38); },
    kutla(){ st.son=true; K.w=0; D.yap("kutla"); pt.at("konfeti",-1.0,1.9,-1.2,{n:40,boy:.15}); pt.at("konfeti",1.0,1.9,-1.2,{n:40,boy:.15}); pt.at("yildiz",0,.7,TZ,{n:20,guc:1.1,boy:.13}); } };
  M.katKoy(K); if(M.isit) M.isit([{sahne:sc,kamera:cam,hedef:null}]); return H;   /* programlar topluca derlenir, aletler hazır olunca düşmeye başlar */
}

/* ------------------------------------------------------------------ */
/* DENİZ: ilk hasta (kil çocuk). kok ayak hizasında, boyu 1.5             */
/* ------------------------------------------------------------------ */
const TEN="#ffcfa6", SAC="#7a4526", TSH="#ffc531", PAN="#3f8fe0";
const cocukG=()=>geo("cocuk",()=>new M.Kil().elips(TEN,.37,.36,.34,0,1.10,0).kure(TEN,.085,-.365,1.07,0,{k:.03}).kure(TEN,.085,.365,1.07,0,{k:.03}).elips(SAC,.405,.30,.375,0,1.235,-.055,{k:.012}).kure(SAC,.13,-.20,1.36,.20,{k:.06}).kure(SAC,.14,.02,1.40,.22,{k:.06}).kure(SAC,.12,.22,1.34,.20,{k:.06}).kure(SAC,.10,.06,1.55,-.06,{k:.07}).kutu(TSH,.44,.42,.32,.15,0,.55,0,{k:.02}).kapsul(PAN,[-.115,.34,0],[-.125,.13,.0],.112,.095,{k:.03}).kapsul(PAN,[.115,.34,0],[.125,.13,.0],.112,.095,{k:.03}).elips("#ff6b57",.105,.075,.155,-.13,.065,.045,{k:.012}).elips("#ff6b57",.105,.075,.155,.13,.065,.045,{k:.012}).bitir(.026));
const kolG=()=>geo("cocukKol",()=>new M.Kil().kapsul(TSH,[0,0,0],[0,-.14,0],.095,.088).kapsul(TEN,[0,-.14,0],[0,-.27,.02],.062,.058,{k:.02}).kure(TEN,.078,0,-.32,.03,{k:.02}).bitir(.024));
const yuzG=()=>geo("cocukYuz",()=>{ const K=new M.Montaj(); [-1,1].forEach(s=>{ K.ekle(new T.SphereGeometry(.043,20,16),"#20323d",[s*.135,1.085,.318],[1,1.35,.45],[0,s*.35,0],{pur:.12,cila:1}).ekle(new T.SphereGeometry(.013,10,8),"#ffffff",[s*.135-.012,1.108,.340],1,null,{pur:.1,isi:.5}).ekle(new T.SphereGeometry(.052,16,12),"#ff9f8a",[s*.215,1.000,.272],[1,.62,.30],[0,s*.62,0],{pur:.7,cila:0}).ekle(new T.TorusGeometry(.040,.0095,8,16,PI*.8),"#5e331a",[s*.135,1.172,.326],1,[0,s*.35,PI*.1],{pur:.6,cila:0}); }); K.ekle(new T.TorusGeometry(.078,.014,10,24,PI*.86),"#b23b36",[0,1.015,.334],1,[.10,0,PI+PI*.07],{pur:.4}).ekle(new T.SphereGeometry(.030,14,10),"#ffbd92",[0,1.055,.352],1,null,{pur:.6}); return K.bitir(); });
function cocuk(o){ o=o||{}; T=window.THREE; const mal=M.kilMal({sade:!!o.sade}), kok=new T.Group(), g=new T.Group(), ag=x=>{ const m=new T.Mesh(x,mal); m.castShadow=!o.sade; return m; }; g.add(ag(cocukG()),ag(yuzG())); const L=ag(kolG()), R=ag(kolG()); L.position.set(-.235,.70,0); R.position.set(.235,.70,0); L.rotation.z=-.34; R.rotation.z=.34; g.add(L,R); kok.add(g); let t=Math.random()*9, sel=0;
  return { kok, selam(s){ sel=s||2.2; }, tik(dt){ t+=dt; const b=Math.sin(t*2.6); g.scale.set(1-.010*b,1+.014*b,1-.010*b); g.rotation.z=.022*Math.sin(t*1.3); let k=0; if(sel>0){ sel-=dt; k=Math.min(1,sel*3,1); } const hz=k*(2.55+.30*Math.sin(t*13)); R.rotation.z+=((.34+hz)-R.rotation.z)*(1-Math.exp(-14*dt)); L.rotation.x=.10*b; }, birak(){ mal.dispose(); } }; }
function cocukResim(){ if(M&&M.resimKur&&!M.resimKur.deniz) M.resimKur.deniz=()=>{ const c=cocuk({sade:false}); c.tik(.01); return {kok:c.kok,orta:1.10,by:1.12,yaw:-.22,pit:.04,birak(){ c.birak(); }}; }; }

/* ------------------------------------------------------------------ */
/* 3) KARŞILAMA                                                         */
/* ------------------------------------------------------------------ */
let AC=null;   // açık 3B tutamak
const topla=()=>{ if(AC){ const a=AC; AC=null; dene(()=>a.birak()); } };
/* tam ekran kök: menüsüz, kaydırmasız */
function kokKur(sinif,ic){ topla(); A.sekme=null; const kap=h("div",{class:"bs-tuval"}), kok=h("div",{class:"bs-kok "+sinif},kap,ic); A.screen(kok); A.temizle(topla); const s=document.getElementById("acilis"); if(s) s.remove(); return {kok,kap}; }
const evreNo=()=>dene(()=>A.idPetStage(),0);
function soz(metin,dugmeler,ek){ return h("div",{class:"bs-soz"}, h("p",{class:"bs-metin","aria-live":"polite"},metin), ek||null, h("div",{class:"bs-dg"},dugmeler)); }
function sonra(){ const S=A.S; if(!S.firstShift){ S.firstShift="later"; A.save(); } A.home(); }
/* 3B açılamayan telefonda çizim Dişçik ve Deniz */
function denizCizim(){ const d=h("span",{class:"bs-cz-deniz"}); d.innerHTML='<svg viewBox="0 0 120 150" aria-hidden="true"><path d="M20 150c0-32 16-50 40-50s40 18 40 50Z" fill="#FFC531"/><path d="M51 88h18v13c0 6-4 9-9 9s-9-3-9-9Z" fill="#EDB48C"/><circle cx="60" cy="56" r="37" fill="#F9CDA8"/><circle cx="24" cy="60" r="7" fill="#F2BC92"/><circle cx="96" cy="60" r="7" fill="#F2BC92"/><path d="M21 54C18 24 38 10 61 10c25 0 42 16 38 44-7-3-12-9-15-17-14 9-38 11-51 4-2 6-6 11-12 13Z" fill="#6A4330"/><circle cx="46" cy="60" r="4.600" fill="#10384A"/><circle cx="74" cy="60" r="4.600" fill="#10384A"/><circle cx="37" cy="72" r="6" fill="#FF9C8A" opacity=".65"/><circle cx="83" cy="72" r="6" fill="#FF9C8A" opacity=".65"/><path d="M47 73c3 9 23 9 26 0Z" fill="#B03A48"/></svg>'; return d; }
function cizimKur(kap){ const k=h("div",{class:"bs-cizim"},h("span",{class:"bs-cz-dis"},dene(()=>A.idPetSvg(evreNo(),"happy"),null))); kap.replaceChildren(k); return k; }
async function karsila(){
  const alt=h("div",{class:"bs-alt"}), K=kokKur("bs-karsila",[alt]), z=mevsimler(); let kapali=false, den=null, raf=0; A.temizle(()=>{ kapali=true; cancelAnimationFrame(raf); if(den) den.birak(); });
  await U.perdeyle("Dişçik hazırlanıyor",async()=>{ if(M&&M.sakHazir) await M.sakHazir(); if(DY&&dene(()=>DY.hazir(),false)&&!kapali){ AC=dene(()=>DY.kur({evre:evreNo(),kat:1,mevsim:z.m,gece:z.g,aksam:z.a,ust:()=>70,alt:()=>{ const r=alt.getBoundingClientRect(); return r.height?Math.max(150,innerHeight-r.top+8):innerHeight*.32; },her:dt=>{ if(den) den.tik(dt); }}),null); if(AC&&!kapali){ await AC.goster(K.kap); AC.giris&&AC.giris(); } else topla(); } },{ipucu:false,enCok:6000});
  if(kapali||!K.kok.isConnected) return; const cz=AC?null:cizimKur(K.kap); const yaz=(m,d)=>{ alt.replaceChildren(soz(m,d)); if(AC) AC.yenile(); };
  /* Dişçik yana kayar, Deniz zıplayarak yanına gelir */
  const denizGel=()=>{ if(cz&&cz.childElementCount<2) cz.append(denizCizim()); if(!AC||!AC.sahne||den) return; den=dene(()=>cocuk({sade:AC.kademe&&AC.kademe()<1}),null); if(!den) return; const m=AC.maskot.kok, x0=m.position.x, ty=.09, son=[.60,.42], ilk=[2.5,1.05], t0=performance.now(), sr=az()?1:950; den.kok.scale.setScalar(.98); den.kok.position.set(ilk[0],ty,ilk[1]); AC.sahne.add(den.kok); AC.uyan&&AC.uyan();
    const f=()=>{ if(kapali||!den) return; const k=clamp((performance.now()-t0)/sr,0,1), e=1-Math.pow(1-k,3); m.position.x=x0-.50*e; den.kok.position.set(ilk[0]+(son[0]-ilk[0])*e,ty+Math.abs(Math.sin(e*PI*3))*.26*(1-k*.6),ilk[1]+(son[1]-ilk[1])*e); den.kok.rotation.y=-.9*(1-e)-.12; if(k<1) raf=requestAnimationFrame(f); else { den.selam(2.4); AC&&AC.yap("mutlu")||0; } }; f(); };
  const iki=()=>{ if(AC) AC.yap("isaretYukari"); denizGel(); U.titres("sec"); yaz("İlk hastamız Deniz geldi. Muayene tepsisini birlikte hazırlayalım mı?",[U.tb({t:"Hazırlayalım",renk:"sari",boy:"b",gen:true,ik:"oyna",tikla:e=>{ A.S.firstShift="tray"; A.save(); const p=e&&e.clientX?[e.clientX,e.clientY]:[innerWidth/2,innerHeight*.85]; U.daireGecis?U.daireGecis(p[0],p[1],()=>ilkTepsi()):ilkTepsi(); }}),U.tb({t:"Sonra",renk:"duz",tikla:sonra})]); };
  yaz("Merhaba! Ben Dişçik. Birlikte öğrenip kendi kliniğimizi kuracağız.",[U.tb({t:"Merhaba!",renk:"sari",boy:"b",gen:true,tikla:iki})]); setTimeout(()=>{ if(AC&&!kapali) AC.yap("selam"); },500);
}

/* ------------------------------------------------------------------ */
/* 4) İLK TEPSİ                                                         */
/* ------------------------------------------------------------------ */
function ilkTepsi(eski){
  const S=A.S; if(!M||!GX||!dene(()=>M.hazirla(),false)||!M.cizici()){ if(eski) return eski(); return A._ilkTepsiEski&&A._ilkTepsiEski(); }
  const taslak=new Set((Array.isArray(S.trayDraft)?S.trayDraft:[])), koyulan=new Set(GEREK.filter(a=>taslak.has(a.ad)).map(a=>a.k)); let bitti=false, yanlis=0, bekT=0;
  const simdi=()=>{ const a=GEREK.find(q=>!koyulan.has(q.k)); return a?a.k:null; };
  const metin=h("p",{class:"bs-metin"}), nokta=h("div",{class:"bs-nokta","aria-hidden":"true"},GEREK.map(()=>h("i",null))), balon=h("div",{class:"bs-balon",role:"status","aria-live":"polite"},metin,nokta), ipucu=h("div",{class:"bs-ipucu"},U.ik("asagi",20),h("span",null,"Doğru aleti tepsiye taşı")), adlar=h("div",{class:"bs-adlar","aria-hidden":"true"}), alt=h("div",{class:"bs-alt2"},ipucu);
  /* ekran okuyucu ve klavye için aynı seçenekler düğme olarak da durur */
  const gizli=h("div",{class:"bs-gizli",role:"group","aria-label":"Aletler"}); const el=h("div",{class:"bs-el","aria-hidden":"true"}); el.innerHTML='<svg viewBox="0 0 48 48" width="54" height="54"><path d="M19 5.500a3.600 3.600 0 0 1 7.200 0V21l9.300 2.300c2.700.7 4.300 3.200 3.900 5.900l-1.700 9.600a7 7 0 0 1-6.900 5.700H22.400a7 7 0 0 1-5.500-2.700L8.600 31.300c-1.200-1.500-1-3.600.4-4.900 1.400-1.200 3.500-1.200 4.800.1l5.200 4.900V5.500Z" fill="#fff" stroke="#10384A" stroke-width="2.400" stroke-linejoin="round"/></svg>';
  const K=kokKur("bs-tepsi",[h("div",{class:"bs-ust"},h("span",{class:"bs-hasta"},U.resim?U.resim("deniz",40,"insanlar"):null,h("span",null,h("b",null,"Deniz"),h("small",null,"Diş muayenesi"))),U.tb({t:"Sonra",renk:"beyaz",boy:"k",tikla:()=>sonra()})),balon,adlar,alt,el,gizli]);
  let kapali=false, altEl=alt; A.temizle(()=>{ kapali=true; clearInterval(bekT); });
  const sira=ALET.map(a=>a.k), kar=[2,0,3,1,4]; const duzen=kar.map(i=>sira[i]);   // komşu iki alet aynı türden olmasın
  const H=AC=dene(()=>tepsiSahne(K.kap,{sira:duzen,koyulan,simdi,evre:evreNo(),ust:()=>{ const r=balon.getBoundingClientRect(); return (r.height?r.bottom:150)+4; },alt:()=>{ const r=altEl.getBoundingClientRect(); return Math.max(64,innerHeight-(r.height?r.top:innerHeight-72)); },kis:mevsimler().m==="kis",yer:adYaz,dustu:i=>{ if(!kapali) U.titres(5); },kondu:k=>{ A.sfx&&A.sfx("coin"); U.titres("dogru"); adYaz(); }}),null);
  if(!H){ topla(); return eski?eski():A._ilkTepsiEski&&A._ilkTepsiEski(); }
  function adYaz(){ if(kapali||!H) return; adlar.replaceChildren(...GEREK.filter(a=>koyulan.has(a.k)).map(a=>{ const p=H.ad(a.k); return h("span",{class:"bs-ad",style:{left:p.x+"px",top:p.y+"px"}},a.ad); })); if(!bitti) elGoster(); }
  let elVar=koyulan.size===0; function elGoster(){ if(!elVar||bitti){ el.hidden=true; return; } const a=H.sap(simdi()||"ayna"), b=H.yuva(); el.hidden=false; el.style.setProperty("--x",(a.x-25)+"px"); el.style.setProperty("--y",(a.y-7)+"px"); el.style.setProperty("--dx",(b.x-a.x)+"px"); el.style.setProperty("--dy",(b.y-a.y)+"px"); }
  const yazB=(m,cls)=>{ metin.textContent=m; balon.classList.remove("ok","no"); if(cls){ void balon.offsetWidth; balon.classList.add(cls); } [...nokta.children].forEach((n,i)=>n.classList.toggle("on",i<koyulan.size)); };
  const sor=()=>{ const k=simdi(); if(k) yazB(ALET.find(a=>a.k===k).sor); };
  let sonAn=performance.now(); bekT=setInterval(()=>{ if(!bitti&&!kapali&&performance.now()-sonAn>7000){ sonAn=performance.now(); H.goster(simdi()); H.maskot.yap("isaretAsagi"); } },1000);
  function dene2(k){ if(bitti||!k) return; sonAn=performance.now(); const hd=simdi(), a=ALET.find(q=>q.k===k);
    if(k===hd){ koyulan.add(k); elVar=false; el.hidden=true; H.koy(k); H.maskot.yap(koyulan.size===3?"kutla":"dogru"); S_().trayDraft=GEREK.filter(q=>koyulan.has(q.k)).map(q=>q.ad); A.save(); yanlis=0; ipucu.classList.add("git"); const b=[...gizli.children].find(x=>x.dataset.k===k); if(b) b.disabled=true;
      if(koyulan.size===3){ bitti=true; clearInterval(bekT); yazB("Harika! Tepsi tam oldu.","ok"); setTimeout(odul,1150); } else { yazB("Doğru, "+a.ad.toLocaleLowerCase("tr-TR")+"!","ok"); setTimeout(()=>{ if(!bitti&&!kapali) sor(); },1100); } }
    else { yanlis++; H.red(k); H.maskot.yap("yanlis"); U.ses("bad"); U.titres("yanlis"); const birazdan=a.gerek&&!koyulan.has(k)?" Birazdan ona da sıra gelecek.":""; yazB(a.yok+birazdan,"no"); clearTimeout(dene2.t); dene2.t=setTimeout(()=>{ if(!bitti&&!kapali){ sor(); if(yanlis>1) H.goster(simdi()); } },2900); } }
  const S_=()=>A.S;
  gizli.append(...duzen.map(k=>{ const a=ALET.find(q=>q.k===k); return h("button",{type:"button","data-k":k,disabled:koyulan.has(k),onclick:()=>dene2(k)},a.ad); }));
  /* parmak */
  let b=null; const yer=e=>{ const q=K.kap.getBoundingClientRect(); return [e.clientX-q.left,e.clientY-q.top]; };
  K.kap.addEventListener("pointerdown",e=>{ if(bitti||b) return; const p=yer(e), k=H.basla(p[0],p[1]); if(!k){ return; } b={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId}; sonAn=performance.now(); U.titres("sec"); el.hidden=true; elVar=false; try{ K.kap.setPointerCapture(e.pointerId); }catch(x){} e.preventDefault(); });
  K.kap.addEventListener("pointermove",e=>{ if(!b||e.pointerId!==b.id) return; const p=yer(e); H.tasi(p[0],p[1]); });
  const birak=e=>{ if(!b||e.pointerId!==b.id) return; const dok=Math.hypot(e.clientX-b.x,e.clientY-b.y)<12&&performance.now()-b.t<600; b=null; const k=H.birakEl(dok&&e.type!=="pointercancel"); if(e.type!=="pointercancel") dene2(k); };
  K.kap.addEventListener("pointerup",birak); K.kap.addEventListener("pointercancel",birak);
  /* ödül: eski akışla aynı tutarlar, tam bir kez */
  function odul(){ if(kapali) return; const s=S_(); if(s.firstShift!=="tray"){ A.home(); return; } const pack=s.tutDone?0:300; delete s.trayDraft; s.firstShift="paid"; s.tutDone=true; s.coins+=90+pack; A.noteClinicPayment("patient",90); s.xp+=70; A.save(); A.pushBoard();
    H.kutla(); A.sfx&&A.sfx("up"); U.titres("buyuk"); K.kok.classList.add("bitti"); balon.classList.add("git"); adlar.classList.add("git"); alt.classList.add("git");
    const satir=(im,yd,ad,son)=>{ const n=h("b",null,"0"); return {el:h("div",{class:"bs-od"},U.resim(im,46,yd),h("span",null,ad),n),n,son}; }, L=[satir("jeton","jeton","Hasta ödemesi",90),satir("yildiz","yildiz","Deneyim",70)]; if(pack) L.push(satir("hediye","hediye","Klinik kuruluş desteği",pack));
    const kart=h("div",{class:"bs-odul"}, h("div",{class:"bs-tesk"},U.resim?U.resim("deniz",76,"insanlar"):null,h("div",null,h("h2",null,"İlk hastan tamam!"),h("p",null,"“Hiç korkmadım, teşekkür ederim!”"))), h("div",{class:"bs-odl"},L.map(q=>q.el)), U.tb({t:"Devam",renk:"sari",boy:"b",gen:true,ik:"ileri",tikla:e=>{ const p=e&&e.clientX?[e.clientX,e.clientY]:[innerWidth/2,innerHeight*.85]; U.daireGecis?U.daireGecis(p[0],p[1],()=>A.home()):A.home(); }}));
    K.kok.append(kart); altEl=kart; L.forEach((q,i)=>setTimeout(()=>{ if(kapali) return; q.el.classList.add("gel"); U.say(q.n,0,q.son,520,v=>"+"+Math.round(v)); A.sfx&&A.sfx("coin"); U.titres("hafif"); },380+i*330)); setTimeout(()=>{ if(!kapali&&H.canli) H.yenile(); },30); }
  if(koyulan.size===3){ bitti=true; yazB("Harika! Tepsi tam oldu.","ok"); setTimeout(odul,900); } else sor();
}

/* ------------------------------------------------------------------ */
/* 5) İLK ODA VAKASI                                                    */
/* ------------------------------------------------------------------ */
function odaVaka(eski){
  const S=A.S; if(S.clinic.landTier<0||S.clinic.buildTier>=1||S.roomGrant) return A.shiftBuild(); const q=A.P.img.find(it=>it.a==="Muayene sondası"); if(!q) return A.start("gorsel");
  const eksik=()=>Math.max(0,A.CLINIC_BUILDS[0].price-A.S.coins-A.clinicPending()); let s=null;
  const L=["Muayene sondası","Ağız aynası","Presel"]; for(let i=L.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [L[i],L[j]]=[L[j],L[i]]; } const not=h("p",{class:"soluk",role:"status"},"");
  const C=U.cevaplar({s:L,d:L.indexOf("Muayene sondası"),sec:(i,ok)=>{ if(!ok){ C.ele(i); not.textContent="Uç biçimine bir daha bak."; U.ses("bad"); U.titres("yanlis"); return; }
    if(A.S.roomGrant) return; C.goster(i); const m=eksik(); A.S.roomGrant=true; A.S.coins+=m; A.save(); A.pushBoard(); U.ses("ok"); U.titres("odul"); not.remove();
    const G=U.geriBildirim({ok:true,baslik:"Bildin, muayene sondası!",metin:`İlk oda desteğin hazır: +${A.fmt(m)} jeton.`,dugme:"Odayı kuralım",tikla:()=>{ s.kapat(); A.shiftBuild(); }});
    s.doldur(foto,C.el,G.el); requestAnimationFrame(()=>{ if(G.dugme.isConnected) G.dugme.scrollIntoView({block:"nearest"}); }); }});
  const foto=h("div",{class:"bs-foto"},h("img",{src:q.src,alt:"Tepside kullandığın alet",draggable:"false"}));
  s=U.sayfa({baslik:"Bu alet hangisi?",im:"hediye",renk:"sari",ic:()=>[h("p",{class:"soluk"},`Bilirsen ilk odan için eksik ${A.fmt(eksik())} jeton tamamlanır.`),foto,C.el,not]});
}

/* ------------------------------------------------------------------ */
/* 6) SINIF KODU VE HESAP                                               */
/* ------------------------------------------------------------------ */
/* üstte 3B Dişçik, altta kart: iki giriş ekranı da bunu kullanır */
function girisEkrani(o){
  const msg=h("p",{class:"bs-hata",role:"alert"}), form=h("form",{class:"bs-form",novalidate:"",onsubmit:e=>{ e.preventDefault(); o.gonder(msg,dug); }}), dug=U.tb({t:o.dugme,renk:"sari",boy:"b",gen:true,tikla:e=>{ e&&e.preventDefault&&e.preventDefault(); o.gonder(msg,dug); }}); dug.type="submit"; dug.onclick=null;
  form.append(...[o.adim?h("div",{class:"bs-adim","aria-hidden":"true"},[1,2].map(i=>h("i",{class:i===o.adim?"on":""}))):null,h("h1",null,o.baslik),h("p",{class:"soluk"},o.metin),...o.alanlar,msg,dug,o.ek||null].filter(Boolean));
  const K=kokKur("bs-giris",[h("div",{class:"bs-kart"},form)]);
  setTimeout(()=>{ if(!K.kok.isConnected||!M) return; AC=dene(()=>M.yerles(K.kap,{tur:"maskot",evre:o.evre||0,ruh:"mutlu",boy:2.15,orta:.86,egim:.3}),null); if(AC) setTimeout(()=>{ if(AC) AC.yap("selam"); },350); },60);
  return {K,msg,dug,oynat:ad=>{ if(AC&&AC.yap) AC.yap(ad); }};
}
function sinifKodu(){
  const inp=h("input",{type:"text",id:"gatecode",class:"bs-kod",autocomplete:"off",autocapitalize:"characters",spellcheck:"false",enterkeyhint:"go",placeholder:"SINIF KODU","aria-label":"Sınıf kodu"});
  const G=girisEkrani({adim:A.bulut?1:0,baslik:"Tepsi'ye hoş geldin",metin:"Bu oyun sınıfımıza özel. Öğretmeninin verdiği kodu yaz.",dugme:"Giriş yap",alanlar:[inp],
    gonder:msg=>{ if(A.gateDene(inp.value)){ U.titres("dogru"); inp.blur(); if(A.bulut&&!A.accSaved()) hesap(); else A.home(); } else { msg.textContent=inp.value.trim()?"Kod yanlış. Öğretmeninden aldığın kodu kontrol et.":"Önce kodu yaz."; U.titres("yanlis"); G.oynat("yanlis"); inp.classList.remove("titre"); void inp.offsetWidth; inp.classList.add("titre"); inp.select(); } }});
  if(matchMedia("(hover:hover)").matches) setTimeout(()=>inp.focus({preventScroll:true}),400);
}
function hesap(){
  const S=A.S, eskiVar=(S.games||0)>0||(S.xp||0)>0;
  const ad=h("input",{type:"text",maxlength:"20",autocomplete:"off",spellcheck:"false",enterkeyhint:"next",placeholder:"Takma ad","aria-label":"Takma ad"}), pin=h("input",{type:"tel",class:"bs-pin",inputmode:"numeric",maxlength:"4",autocomplete:"off",enterkeyhint:"go",placeholder:"• • • •","aria-label":"4 haneli PIN"}); ad.value=S.nick||"";
  ad.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); pin.focus(); } }); pin.addEventListener("input",()=>{ pin.value=pin.value.replace(/\D/g,"").slice(0,4); });
  const atla=U.tb({t:eskiVar?"Geri dön":"Şimdilik bağlantısız oyna",renk:"duz",tikla:()=>A.home()}); atla.hidden=!eskiVar; atla.dataset.geri="1";   /* görünürse telefonun geri tuşu da bunu yapar */
  let mesgul=false; const G=girisEkrani({adim:eskiVar?0:2,evre:evreNo(),baslik:"Sınıf hesabın",metin:"Takma adın ve PIN'in ile her telefondan kaldığın yerden sürersin. Gerçek adını yazma.",dugme:"Devam",alanlar:[ad,h("label",{class:"bs-et"},h("span",null,"4 haneli PIN"),pin),h("p",{class:"minik soluk"},"PIN'ini bir yere not et; unutursan hesabın kurtarılamaz.")],ek:atla,
    gonder:async(msg,dug)=>{ if(mesgul) return; const n=ad.value.trim(), p=pin.value.trim(); if(n.length<3){ msg.textContent="Takma ad en az 3 harf olmalı."; ad.focus(); U.titres("yanlis"); return; } if(!/^\d{4}$/.test(p)){ msg.textContent="PIN 4 rakamdan oluşmalı."; pin.focus(); U.titres("yanlis"); return; }
      mesgul=true; dug.disabled=true; msg.textContent=""; dug.classList.add("bekle"); const et=dug.querySelector("span:last-child")||dug, eskiAd=et.textContent; et.textContent="Bağlanıyor…";
      try{ await A.fbLogin(n,p); U.titres("dogru"); A.home(); setTimeout(()=>U.bildir(`Hoş geldin ${A.S.nick}!`,{im:"bulutTik"}),700); }
      catch(e){ msg.textContent=(e&&e.message)||"Bağlanamadı."; G.oynat("yanlis"); U.titres("yanlis"); dug.disabled=false; et.textContent=eskiAd; if(A.FB&&A.FB.err) atla.hidden=false; } finally{ mesgul=false; dug.classList.remove("bekle"); } }});
}
/* takma ad değişikliği: PIN ile doğrulanır */
function adDegis(yeni){
  yeni=String(yeni||"").trim(); const pin=h("input",{type:"tel",class:"bs-pin",inputmode:"numeric",maxlength:"4",placeholder:"• • • •",autocomplete:"off","aria-label":"PIN"}), msg=h("p",{class:"bs-hata",role:"alert"}); let mesgul=false;
  const K=U.kutu({im:"duzenle",renk:"mavi",baslik:"Adın “"+yeni+"” olsun mu?",metin:"Hesabın senin olduğunu doğrulamak için PIN'ini yaz. İlerlemen aynen kalır.",ic:h("div",{class:"bs-form"},pin,msg),kapanir:true,
    dugmeler:[{t:"Adımı değiştir",renk:"sari",kal:true,tikla:async e=>{ if(mesgul) return; const p=pin.value.trim(); if(!/^\d{4}$/.test(p)){ msg.textContent="PIN 4 rakamdan oluşmalı."; return; } if(yeni.length<3){ msg.textContent="Takma ad en az 3 harf olmalı."; return; } mesgul=true; msg.textContent="Değiştiriliyor…";
      try{ await A.fbRename(yeni,p); K.kapat(); U.bildir(`Adın “${A.S.nick}” oldu`,{im:"tik"}); if(A.sekme==="home") A.home(); }catch(x){ msg.textContent=(x&&x.message)||"Değiştirilemedi."; } finally{ mesgul=false; } }},{t:"Vazgeç",renk:"duz"}]});
  setTimeout(()=>pin.focus(),220);
}

/* ------------------------------------------------------------------ */
(window.TEPSI_EK=window.TEPSI_EK||[]).push(function(api){
  A=api; h=api.h; T=window.THREE; dene(resimKayit); dene(cocukResim); A._ilkTepsiEski=api.firstTray; const guvenli=(ad,yeni)=>api.sar(ad,eski=>function(){ try{ return yeni.apply(this,[...arguments].concat(eski)); }catch(e){ console.warn("başlangıç",ad,e); topla(); return eski.apply(this,arguments); } });
  guvenli("firstShift",()=>{ const s=A.S.firstShift; if(s==="paid") return A.home(); if(s==="tray") return ilkTepsi(A._ilkTepsiEski); return karsila(); });
  guvenli("firstTray",()=>ilkTepsi(A._ilkTepsiEski)); guvenli("roomCase",()=>odaVaka()); if(api.gateDene) guvenli("gateScreen",()=>sinifKodu()); if(api.fbLogin) guvenli("accountScreen",()=>hesap()); if(api.fbRename) guvenli("renameAccount",yeni=>adDegis(yeni));
});
window.TEPSI_BASLANGIC={ surum:1, ALET, cocuk, karsila, ilkTepsi, odaVaka, sinifKodu, hesap, adDegis };
})();
