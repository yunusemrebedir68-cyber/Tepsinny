/* =====================================================================
   TEPSİ · LOBİ ADASI      window.TEPSI_DIYORAMA
   ---------------------------------------------------------------------
   Ana ekranın arkasındaki canlı sahne: Dişçik, büyüyen klinik maketi,
   deniz, fener, yelkenliler; mevsime ve saate göre değişen hava ve ışık.
   motor.js (çizim), sahne.js (tekne, fener, balon) ve maskot.js (Dişçik,
   ortak vitrin) üzerine kuruludur. Biri yoksa kur() null döner.
   ===================================================================== */
(function(){
"use strict";
let T,GX,M,SH; const TAU=Math.PI*2, PI=Math.PI, suY=-.82;
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,k)=>a+(b-a)*k;
function hazir(){ M=window.TEPSI_MASKOT; SH=window.TEPSI_SAHNE; GX=window.TEPSI_GFX; if(!M||!SH||!SH.modeller||!GX||!M.hazirla()) return false; T=window.THREE; return true; }
const geo=(k,f)=>M.geo("dy:"+k,f);   // ortak önbellek: sonraki açılışta hazır gelir

/* ------------------------------------------------------------------ */
/* KLİNİK MAKETİ: kat (-1 arsa … 10 merkez)                             */
/* ------------------------------------------------------------------ */
/* kırma çatı: taban 1×1, tepe y=1, s sırt uzunluğu oranı */
const cati=s=>geo("cati"+s,()=>{ const k=s/2,A=[-.5,0,.5],B=[.5,0,.5],C=[.5,0,-.5],D=[-.5,0,-.5],E=[-k,1,0],F=[k,1,0],P=[],u=(a,b,c)=>P.push(...a,...b,...c); u(A,B,F); u(A,F,E); u(C,D,E); u(C,E,F); u(B,C,F); u(D,A,E); u(A,C,B); u(A,D,C); const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(P,3)); g.computeVertexNormals(); return g; });
const disG=()=>geo("dis",()=>new M.Kil().kutu("#fff",.86,.56,.52,.24,0,.66,0).kure("#fff",.20,.22,.92,0,{k:.1}).kure("#fff",.20,-.22,.92,0,{k:.1}).kapsul("#fff",[.2,.5,0],[.25,.09,0],.19,.09,{k:.12}).kapsul("#fff",[-.2,.5,0],[-.25,.09,0],.19,.09,{k:.12}).bitir(.055));
function klinikModeli(kat,o){
  o=o||{}; const g=!!o.gece, kar=!!o.kar, K=new GX.Kalem(kar), HL=[], LK=[], R1=o.renk||"#14b8a3", R2="#ff6b57", B="#fff7ec", B2="#ffe6cb", AH="#b97a4a", AK="#ffffff"; let boy=2.2;
  const cam=(w,h,x,y,z,ry,k)=>{ ry=ry||0; const s=Math.sin(ry),c=Math.cos(ry), at=(d,W,H,D,R,ox,oy,u)=>K.yumusak(R,W,H,D,x+s*d+c*ox,y+oy,z+c*d-s*ox,[0,ry,0],u); at(0,w+.11,h+.11,.07,AK,0,-.055,{yari:.03,pur:.55}); at(.014,w,h,.07,g?"#ffd58a":"#3f9ecb",0,0,{yari:.02,pur:.08,kar:false,isi:g?["#ffb04a",k||1.35]:["#58c3ee",.10]}); if(!g) at(.052,w*.16,h*.86,.004,"#bfeaff",-w*.22,h*.07,{yari:.002,pur:.2,kar:false,isi:["#bfeaff",.25]}); at(.046,.026,h,.02,AK,0,0,{yari:.008}); if(g) HL.push([x+s*.2,y+h*.5,z+c*.2,Math.max(w,h)*1.5,"#ffb860"]); };
  const dis=(x,y,z,s,ry)=>K.ciz(disG(),"#ffffff",[x,y,z],[s,s,s*.8],[0,ry||0,0],{pur:.22,kar:false,isi:g?["#fff3dc",.55]:["#ffffff",.05]});
  const tabela=(x,y,z,r)=>{ K.sil(R1,r,.10,x,y-.05,z,[PI/2,0,0],{pur:.4,kar:false}); K.halka("#ffffff",r*.96,r*.09,x,y,z+.05,null,{pur:.4,kar:false}); dis(x,y-r*.60,z+.09,r*1.05); if(g) HL.push([x,y,z+.3,r*3,"#8ff2df"]); };
  const kapi=(x,z,w,h,c)=>{ K.yumusak(AK,w+.13,h+.09,.08,x,.12,z,null,{yari:.03}); K.yumusak(c||R2,w,h,.09,x,.12,z+.012,null,{yari:.03,pur:.5}); K.sil(g?"#ffd58a":"#8fd8f4",w*.24,.10,x,.12+h*.62,z+.018,[PI/2,0,0],{pur:.1,kar:false,isi:g?["#ffb04a",1.6]:null}); K.minik("#ffd34d",.03,x+w*.34,.12+h*.42,z+.07,{pur:.2,met:.4}); K.yumusak("#e9dcc6",w+.36,.08,.30,x,.0,z+.20,null,{yari:.03}); };
  const tente=(x,y,z,w,n,c)=>{ for(let i=0;i<n;i++) K.yumusak(i%2?"#ffffff":c||R2,w/n,.05,.44,x-w/2+w/n*(i+.5),y,z+.20,[.46,0,0],{yari:.018,pur:.65}); };
  const cicekKutu=(x,y,z,w)=>{ K.yumusak(AH,w,.12,.17,x,y,z,null,{yari:.03}); const n=Math.round(w/.12); for(let i=0;i<n;i++){ const u=x-w/2+w*(i+.5)/n; K.minik("#4aa651",.065,u,y+.13,z,{pur:.9}); K.minik(["#ff6f91","#ffd34d","#ffffff"][i%3],.045,u,y+.20,z+.02,{pur:.6}); } };
  const klima=(x,y,z)=>{ K.yumusak("#dfe8ea",.36,.24,.26,x,y,z,null,{yari:.03}); K.sil("#8fa3aa",.085,.02,x,y+.06,z+.13,[PI/2,0,0]); };
  if(kat<0){ // boş arsa: şantiye
    K.yumusak("#d9ba8c",2.9,.05,2.1,0,0,0,null,{yari:.024,kar:false}); [-1,1].forEach(s=>{ K.sil("#ffffff",.03,.62,s*.9-.32,0,1.02); K.sil("#ffffff",.03,.62,s*.9+.32,0,1.02); for(let i=0;i<5;i++) K.yumusak(i%2?"#ffffff":"#ff8a3d",.16,.17,.05,s*.9-.32+i*.16,.36,1.03,null,{yari:.015}); });
    [-.42,.42].forEach(x=>K.yumusak(AH,.08,1.25,.08,x,0,.35,null,{yari:.02})); K.yumusak("#ffffff",1.25,.78,.08,0,.66,.38,null,{yari:.05}); K.yumusak(R1,1.13,.66,.09,0,.72,.39,null,{yari:.04}); dis(0,.76,.45,.54);
    for(let i=0;i<9;i++) K.yumusak(i%2?"#e07a55":"#cf6845",.26,.13,.15,-1.05+(i%3)*.28,.05+Math.floor(i/3)*.135,-.25,null,{yari:.02}); K.yumusak("#ffc531",.17,2.7,.17,1.02,0,-.55,null,{yari:.03}); K.yumusak("#ffc531",2.15,.13,.13,.35,2.55,-.55,null,{yari:.03}); K.yumusak("#8d99a0",.34,.30,.26,1.22,2.38,-.55,null,{yari:.04}); K.yumusak(R2,.30,.34,.30,1.02,2.05,-.36,null,{yari:.05}); K.sil("#50646e",.012,1.0,-.45,1.55,-.55); K.yumusak(AH,.42,.10,.42,-.45,1.45,-.55,null,{yari:.02}); boy=2.7;
  } else if(kat<=1){ // sevimli kulübe
    K.yumusak("#e3d3bb",2.5,.13,1.95,0,0,0,null,{yari:.05}); K.yumusak(B,2.15,1.14,1.6,0,.11,0,null,{yari:.09}); K.yumusak(R1,2.18,.17,1.63,0,.11,0,null,{yari:.05}); K.yumusak(AK,2.44,.10,1.88,0,1.22,0,null,{yari:.04}); K.ciz(cati(.42),R1,[0,1.31,0],[2.44,.80,1.88],null,{pur:.6}); K.yumusak(AK,1.10,.08,.11,0,2.06,0,null,{yari:.03}); K.yumusak(R2,.23,.55,.23,.66,1.52,-.22,null,{yari:.04}); K.yumusak(AK,.30,.07,.30,.66,2.05,-.22,null,{yari:.02});
    kapi(-.50,.80,.48,.84); tente(-.50,1.05,.80,.80,5); cam(.74,.48,.46,.50,.80); cicekKutu(.46,.33,.92,.80); K.sil(AH,.04,1.2,-1.42,0,1.06); tabela(-1.42,1.42,1.10,.36); boy=2.25;
    if(kat>0){ cam(.42,.42,1.09,.52,.0,PI/2); cicekKutu(-1.05,.13,1.05,.4); }
  } else if(kat<=3){ // yan kanatlı klinik
    K.yumusak("#e3d3bb",3.3,.13,1.95,.10,0,0,null,{yari:.05}); K.yumusak(B,1.85,1.16,1.6,-.55,.11,0,null,{yari:.09}); K.yumusak(R1,1.88,.17,1.63,-.55,.11,0,null,{yari:.05}); K.yumusak(AK,2.12,.10,1.88,-.55,1.24,0,null,{yari:.04}); K.ciz(cati(.34),R1,[-.55,1.33,0],[2.12,.80,1.88],null,{pur:.6}); K.yumusak(AK,.80,.08,.11,-.55,2.08,0,null,{yari:.03});
    K.yumusak(B2,1.42,.98,1.46,1.02,.11,.04,null,{yari:.08}); K.yumusak(AK,1.56,.13,1.60,1.02,1.07,.04,null,{yari:.05}); K.yumusak(R1,1.45,.10,1.49,1.02,.98,.04,null,{yari:.03}); cam(.94,.56,1.04,.32,.77); klima(1.42,1.20,-.25); kapi(-.92,.80,.46,.84); tente(-.92,1.05,.80,.72,5); cam(.56,.46,-.20,.52,.80); cicekKutu(-.20,.35,.92,.62); cam(.40,.40,1.73,.40,.05,PI/2); K.sil("#9aa7ad",.03,.30,.80,1.20,.45); K.sil("#9aa7ad",.03,.30,1.20,1.20,.45); tabela(1.00,1.68,.42,.40); boy=2.4;
  } else if(kat<=6){ // iki katlı klinik
    K.yumusak("#e3d3bb",3.3,.13,2.15,0,0,0,null,{yari:.05}); K.yumusak(B2,2.95,1.06,1.84,0,.11,0,null,{yari:.08}); K.yumusak(R1,2.98,.15,1.87,0,.11,0,null,{yari:.04}); K.yumusak(AK,3.12,.12,2.02,0,1.15,.02,null,{yari:.05}); K.yumusak(B,2.35,.98,1.56,.22,1.26,-.08,null,{yari:.08}); K.yumusak(AK,2.54,.12,1.76,.22,2.22,-.08,null,{yari:.05}); K.yumusak(R1,.24,2.62,1.30,-1.12,.11,-.05,null,{yari:.05});
    K.yumusak(AK,.92,.98,.10,-.35,.12,.90,null,{yari:.03}); [-.21,.21].forEach(x=>K.yumusak(g?"#ffd58a":"#58b7dd",.36,.82,.10,-.35+x,.16,.915,null,{yari:.02,pur:.08,kar:false,isi:g?["#ffb04a",1.4]:["#58c3ee",.08]})); K.yumusak("#e9dcc6",1.2,.08,.36,-.35,0,1.10,null,{yari:.03}); K.yumusak(R2,1.24,.09,.56,-.35,1.12,1.10,null,{yari:.04}); cam(.86,.56,.84,.34,.90); cam(.48,.48,-.42,1.50,.67); cam(.48,.48,.28,1.50,.67); cam(.48,.48,.98,1.50,.67); cam(.6,.5,1.47,.36,.1,PI/2); cam(.6,.46,1.39,1.52,-.1,PI/2);
    for(let i=0;i<9;i++) K.sil(AK,.018,.26,-.80+i*.255,1.27,.92); K.yumusak(AK,2.12,.05,.05,.22,1.52,.92,null,{yari:.02}); klima(.95,2.33,-.35); cicekKutu(.84,.18,1.02,.9); [-.05,.45].forEach(x=>K.sil("#9aa7ad",.03,.34,x,2.33,.45)); tabela(.20,2.90,.42,.46); boy=3.2; if(g) HL.push([-.35,.7,1.3,1.8,"#ffb860"]);
  } else { // merkez: üç/dört katlı
    const u=kat>8, k=u?4:3, h=.86, w=u?2.15:2.35; K.yumusak("#e3d3bb",3.6,.13,2.35,0,0,0,null,{yari:.05}); K.yumusak(B2,3.25,.98,1.96,0,.11,0,null,{yari:.08}); K.yumusak(R1,3.28,.14,1.99,0,.11,0,null,{yari:.04}); K.yumusak(AK,3.42,.12,2.14,0,1.06,.02,null,{yari:.05});
    for(let i=1;i<k;i++){ const y=1.17+(i-1)*(h+.08); K.yumusak(i%2?B:B2,w,h,1.62,.28,y,-.10,null,{yari:.07}); K.yumusak(AK,w+.14,.10,1.76,.28,y+h-.01,-.10,null,{yari:.04}); for(let j=0;j<3;j++) cam(.46,.44,.28-w*.30+j*w*.30,y+.20,.70); cam(.62,.44,.28+w/2-.01,y+.20,-.1,PI/2); }
    const ty=1.17+(k-1)*(h+.08); K.sil(g?"#ffd58a":"#58b7dd",.40,ty+.12,-1.04,.10,.30,null,{pur:.08,kar:false,isi:g?["#ffb04a",.95]:["#58c3ee",.08]}); for(let i=0;i<8;i++){ const a=i/8*TAU; K.sil(AK,.022,ty+.12,-1.04+Math.cos(a)*.41,.10,.30+Math.sin(a)*.41); } for(let i=1;i<=k;i++) K.sil(AK,.435,.07,-1.04,.10+(ty+.10)*i/k-.06,.30); K.koni(R1,.52,.46,-1.04,ty+.22,.30); K.minik("#ffd34d",.06,-1.04,ty+.70,.30,{met:.3,pur:.25});
    K.yumusak(AK,1.0,.92,.10,-.02,.12,.97,null,{yari:.03}); [-.23,.23].forEach(x=>K.yumusak(g?"#ffd58a":"#58b7dd",.40,.78,.10,-.02+x,.16,.985,null,{yari:.02,pur:.08,kar:false,isi:g?["#ffb04a",1.4]:["#58c3ee",.08]})); K.yumusak(R2,1.5,.10,.72,-.02,1.02,1.22,null,{yari:.04}); [-.62,.62].forEach(x=>K.sil(AK,.035,.94,-.02+x,.10,1.50)); K.yumusak("#e9dcc6",1.5,.08,.5,-.02,0,1.24,null,{yari:.03}); cam(.72,.54,1.10,.32,.97); cicekKutu(1.10,.16,1.10,.8); cicekKutu(-1.35,.13,1.12,.42);
    klima(1.0,ty+.02,-.45); K.yumusak("#6fbf73",.9,.16,.36,.05,ty,-.55,null,{yari:.07,pur:.95}); if(u){ K.sil("#ffd34d",.50,.16,.42,ty+.02,.05,null,{pur:.3,met:.25}); dis(.42,ty+.16,.05,1.02); if(g) HL.push([.42,ty+.7,.3,3.2,"#9ff5e4"]); } else { [.08,.62].forEach(x=>K.sil("#9aa7ad",.03,.34,x,ty,.38)); tabela(.35,ty+.70,.36,.50); } boy=ty+(u?1.35:1.25); if(g) HL.push([-.02,.7,1.4,2,"#ffb860"]);
  }
  const m=K.bitir(); return {m,hale:HL,leke:LK,boy};
}
function sehirModeli(){ const K=new GX.Kalem(false); K.sil("#8fd673",1.02,.12,0,0,0); [["#ff8f70",.46,1.35,.46,-.42,-.15,"#fff3df"],["#3fb0c9",.50,1.85,.50,.12,-.30,"#fff3df"],["#ffc531",.44,.95,.44,.58,.12,"#ffffff"],["#7a5cff",.40,.70,.40,-.06,.38,"#ffffff"]].forEach(([c,w,h,d,x,z,r],i)=>{ K.yumusak(c,w,h,d,x,.10,z,null,{yari:.05}); K.yumusak(r,w+.07,.07,d+.07,x,.10+h-.02,z,null,{yari:.025}); const n=Math.floor(h/.30); for(let j=0;j<n;j++) [-1,1].forEach(s=>K.yumusak("#eaf8ff",w*.24,.14,.03,x+s*w*.22,.24+j*.29,z+d/2,null,{yari:.01,pur:.15,isi:["#dff5ff",.12]})); }); [[-.75,.35],[.35,.72],[.80,-.42]].forEach(([x,z])=>{ K.sil("#8b5a3c",.03,.2,x,.1,z); K.kure("#4aa651",.15,.17,.15,x,.40,z); }); return K.bitir(); }
function kayit(){ if(M.resimKur.klinik) return; M.resimKur.klinik=a=>{ const k=klinikModeli(+a,{}); const g=new T.Group(); g.add(k.m); const kucuk=+a>=0&&+a<=1; if(kucuk) k.m.position.x=.34; return {kok:g,orta:k.boy*.44,by:kucuk?3.75:Math.max(3.45,k.boy*1.42),yaw:-.55,pit:.30,birak(){ k.m.geometry.dispose(); }}; };
  M.resimKur.sehir=()=>{ const m=sehirModeli(), g=new T.Group(); g.add(m); return {kok:g,orta:.86,by:2.35,yaw:-.5,pit:.42,birak(){ m.geometry.dispose(); }}; }; }

/* ------------------------------------------------------------------ */
/* KİL AĞAÇLAR: yumuşak yaprak kümeleri, işlenmiş gölge, rüzgârda salınım */
/* ------------------------------------------------------------------ */
const AGR={ mese:["#7d5538","#1c8a50","#46b45a","#9be36a"], kiraz:["#6d4636","#e0679a","#f79cc0","#ffdcea"], guz1:["#74492d","#c4481c","#ec7a26","#ffbe46"], guz2:["#74492d","#a82f26","#dd4f33","#ff8d4a"], cam:["#6e4a2f","#0e5c46","#1d7d58","#4bb274"] };
function kilAgac(tur,v,kar){ return geo("kil:"+tur+v+(kar?"k":""),()=>{ const c=AGR[tur]||AGR.mese, r=GX.tohum(v*7+3+tur.length), K=new M.Kil(); let hs=1.9;
    if(tur==="cam"){ K.kapsul(c[0],[0,0,0],[0,.55,0],.13,.10); [[.42,.60,.98],[.86,.48,1.36],[1.26,.35,1.76]].forEach(([y,q,t],i)=>{ K.kapsul(i?c[2]:c[1],[0,y,0],[0,t,0],q,.07,{k:i?.05:.03}); const n=7-i; for(let j=0;j<n;j++){ const a=j/n*TAU+i*.6; K.kure(i>1?c[3]:c[2],q*.30,Math.cos(a)*q*.80,y-.10-q*.10,Math.sin(a)*q*.80,{k:.10}); } }); K.kure(c[3],.09,0,1.84,0,{k:.05}); hs=1.95; }
    else { K.kapsul(c[0],[0,0,0],[.04*(v%3-1),.95,0],.135,.10).kapsul(c[0],[.02,.62,0],[.26,1.0,.08],.06,.05,{k:.05}); const n=7; K.kure(c[1],.44,0,1.12,0,{k:.05}); for(let i=0;i<n;i++){ const a=i/n*TAU+r()*.5,q=.36+r()*.10; K.kure(i%2?c[1]:c[2],.27+r()*.09,Math.cos(a)*q,1.06+r()*.22,Math.sin(a)*q,{k:.09}); } for(let i=0;i<5;i++){ const a=i/5*TAU+.4+r()*.5,q=.24+r()*.08; K.kure(c[2],.27+r()*.07,Math.cos(a)*q,1.48+r()*.14,Math.sin(a)*q,{k:.09}); } K.kure(c[3],.30,.02,1.76,.02,{k:.12}); for(let i=0;i<9;i++){ const a=r()*TAU,q=.30+r()*.30; K.kure(c[3],.13+r()*.05,Math.cos(a)*q,1.40+r()*.40,Math.sin(a)*q,{k:.08}); } }
    const g=K.bitir(.062,{golge:.34}), R=g.attributes.aKR.array, P=g.attributes.position, n=P.count, C=new Uint8Array(n*4), D=new Uint8Array(n*4); for(let i=0;i<n;i++){ const ao=.52+.48*R[i*4+3]/255, s=Math.sqrt(ao), y=P.getY(i), yap=y>.72||tur==="cam"&&y>.30; C[i*4]=R[i*4]*s; C[i*4+1]=R[i*4+1]*s; C[i*4+2]=R[i*4+2]*s; C[i*4+3]=255; D[i*4]=235; D[i*4+2]=yap?Math.round(255*clamp((y-.6)*.05,0,.09)):0; D[i*4+3]=kar&&yap?255:0; }
    const q=new T.BufferGeometry(); q.setAttribute("position",P); q.setAttribute("normal",g.attributes.normal); q.setAttribute("aCol",new T.BufferAttribute(C,4,true)); q.setAttribute("aMat",new T.BufferAttribute(D,4,true)); q.setAttribute("aEmi",new T.BufferAttribute(new Uint8Array(n*4),4,true)); q.setIndex(g.index); q.userData.ortak=true; return q; }); }
function kilKoru(L,kar){ const G=new T.Group(), g=new Map(), m=new T.Matrix4(),p=new T.Vector3(),r=new T.Quaternion(),s=new T.Vector3(),Y=new T.Vector3(0,1,0); L.forEach(q=>{ const k=q.tur+"|"+(q.v%2); if(!g.has(k)) g.set(k,[]); g.get(k).push(q); });
  g.forEach((A,k)=>{ const [tur,v]=k.split("|"), im=new T.InstancedMesh(kilAgac(tur,+v,kar),GX.koseMalzeme(false),A.length); A.forEach((q,i)=>im.setMatrixAt(i,m.compose(p.set(q.x,q.y||0,q.z),r.setFromAxisAngle(Y,q.a||0),s.set(q.s,q.s,q.s)))); im.castShadow=im.receiveShadow=true; im.frustumCulled=false; G.add(im); }); return G; }

/* ------------------------------------------------------------------ */
/* ADA                                                                  */
/* ------------------------------------------------------------------ */
/* o:{evre,kat,mevsim,gece,aksam,ust:()=>px,alt:()=>px,uyku} */
function kur(o){
  if(!hazir()) return null; const r=M.cizici(); if(!r) return null; const V=M.vitrin, KB=GX.kalite.baslangic(V.mob); let kad=KB.kademe,olc=KB.olcek,PH=null;
  const mevsim=SH.PAL[o.mevsim]?o.mevsim:"yaz", kis=mevsim==="kis", gece=!!o.gece, aksam=!!o.aksam&&!gece, renk=gece?"gece":aksam?"gunbatimi":mevsim, P=SH.PAL[mevsim], yeni=GX.yilbasiMi(), sakin=GX.azHareket(), md=SH.modeller;
  GX.yeniSahne(); GX.sadeSec(kad<1); const sc=new T.Scene(), cam=new T.PerspectiveCamera(40,1,.2,420), V3=(x,y,z)=>new T.Vector3(x,y,z), TK=[], TIK=[], HL=[], LK=[], KORU=[];
  const ekle=q=>{ if(q){ sc.add(q); q.traverse(n=>{ if(n.userData&&n.userData.tik) TK.push(n); }); } return q; };

  /* ışık */
  const yon=(gece?V3(-.42,.80,.52):aksam?V3(-.72,.50,.62):V3(-.50,.86,.60)).normalize(), sun=new T.DirectionalLight(gece?0xa9c2ff:aksam?0xffa564:0xffe6bd,gece?.50:aksam?1.02:.98), hemi=new T.HemisphereLight(gece?0x5f82f2:aksam?0xbda0dc:0xaccbf7,gece?0x2c2654:kis?0x9a92c0:0x93986f,gece?.50:.44); sc.add(sun,sun.target,hemi);
  sun.target.position.set(.2,0,-1.8); sun.position.copy(sun.target.position).addScaledVector(yon,22); sun.castShadow=kad>0; sun.shadow.mapSize.setScalar(kad>=3?2048:kad===2?1536:1024); { const c=sun.shadow.camera; c.left=-5.4; c.right=5.4; c.top=5.4; c.bottom=-5.4; c.near=4; c.far=40; sun.shadow.bias=-.00035; sun.shadow.normalBias=.022; }
  if(gece){ const p=new T.PointLight(0xffb566,.52,7.5,1.6); p.position.set(-1.35,2.0,1.1); sc.add(p); }
  const gk=aksam?V3(-.22,.13,-.96):gece?V3(.20,.33,-.92):V3(-.52,.52,-.68);
  const ortam=()=>{ GX.ortam({gunes:gk,bulut:gece?.10:.22,kar:kis?1:0,kenar:gece?"#6f9dff":aksam?"#ffd0b0":"#d8ecff",kenarGuc:gece?.5:.35,gece,ruzgar:mevsim==="guz"?1.3:1}); GX.sadeSec(kad<1); }; ortam();
  const sisR=gece?"#24386e":aksam?"#ffb98a":P.sis; sc.fog=new T.Fog(0xffffff,26,150); const sis=b=>{ sc.fog.color.set(sisR); if(b) sc.fog.color.convertSRGBToLinear(); };
  ekle(GX.gok({renk,dik:gece?1.6:aksam?1.9:2.3}));

  /* ada ve deniz */
  const KY=GX.kiyi(0,-3.9,6.3,6.1,4.4,.45), A=GX.ada({kiyi:KY,suY,gece,cim:P.cim,cim2:P.cim2,kum:P.kum,islak:P.islak,parilti:kis,doku:P.doku}); sc.add(A.mesh);
  const FN=[[-4.6,-42,.92,.35],[17,-46,.9,-.5]], KA=[[3.9,-17.5,.85],[-9,-15,1.1]], R={x0:-34,z0:-64,bx:68,bz:80}; const harita=GX.kiyiHaritasi(A.ring,Object.assign({n:kad>=2?150:110,on:KY.sd,ek:FN.map(f=>[f[0],f[1],2.75*f[2]]).concat(KA)},R));
  const su=GX.su(Object.assign({renk,harita,cx:0,cz:-20,suY,gunesGuc:gece?.7:aksam?.8:.42},R)); su.material.uniforms.uSis.value.set(58,190); sc.add(su);
  const KL=new GX.Kalem(kis), mg=md.onbellek(), kaya=mg("kaya",()=>new T.IcosahedronGeometry(1,1)), rs=GX.tohum(23); FN.forEach(f=>md.fenerYaz(KL,T,mg,f[0],f[1],f[2],f[3],gece));
  KA.forEach(([x,z,b],i)=>{ KL.yer(x,suY,z,i*1.3,1); for(let j=0;j<5;j++){ const q=j*1.35+i,u=j?b*.62:0,h=b*(j?.42:.74); KL.ciz(kaya,j%2?"#a3a39b":"#c6b29c",[Math.cos(q)*u,h*.18,Math.sin(q)*u],[h*1.1,h,h],[j*.7,q,i],{duz:true}); } });
  KL.yer(0,0,0); [[-24,-92,17,5.2,"#7fb48f"],[7,-104,20,6.6,"#6fa58c"],[27,-90,13,4.0,"#86bb95"],[-50,-96,22,7,"#74aa8d"],[52,-98,20,6,"#74aa8d"]].forEach(([x,z,w,h,c])=>KL.kure(kis?"#cfe0ee":gece?"#22386a":aksam?"#b98a9c":c,w,h,8,x,suY-1.2,z,{pur:1}));
  if(gece||aksam) FN.forEach((f,i)=>{ HL.push([f[0],suY+6.44*f[2],f[1],4.2*f[2],"#ffcf7a"]); if(gece&&!i){ const hz=md.huzme(T,GX); hz.position.set(f[0],suY+6.44*f[2],f[1]); hz.scale.setScalar(f[2]); sc.add(hz); TIK.push(dt=>{ hz.rotation.y+=dt*.42; }); } });

  /* meydan: Dişçik'in durduğu yuvarlak zemin */
  const yz={kar:false}, dsk=(c,q,h,y,u)=>KL.ciz(mg("disk",()=>new T.CylinderGeometry(1,1,1,72)),c,[0,y+h/2,0],[q,h,q],null,u), hlk=(c,q,k,y,u)=>KL.ciz(mg("hlk"+q,()=>new T.TorusGeometry(q,k,8,84)),c,[0,y,0],[1,1,1],[PI/2,0,0],u); dsk("#c99a63",1.66,.10,-.04,yz); dsk("#fff1da",1.58,.12,-.02,{kar:false,pur:.62}); hlk("#14b8a3",1.34,.030,.092,{kar:false,pur:.4}); hlk("#ffffff",1.585,.045,.075,{kar:kis,pur:.6});
  { const n=12; for(let i=0;i<n;i++){ const a=i/n*TAU+.13; KL.yumusak(i%2?"#ffd9a3":"#ffe6bf",.20,.022,.13,Math.cos(a)*1.46,.090,Math.sin(a)*1.46,[0,-a+PI/2,0],{yari:.009,kar:false,pur:.7}); } dsk("#ffe9c6",.72,.012,.098,{kar:false,pur:.6}); }

  /* klinik */
  const kl=klinikModeli(o.kat==null?0:o.kat,{gece:gece||aksam,kar:kis}), olcu=b=>Math.min(.95,Math.max(.68,2.88/Math.max(1,b))), KX=.42, KZ=-6.0, KA0=-.24; let KS=olcu(kl.boy); kl.m.position.set(KX,0,KZ); kl.m.rotation.y=KA0; kl.m.scale.setScalar(KS); kl.m.name="klinik"; sc.add(kl.m); const kc=Math.cos(KA0),ks=Math.sin(KA0), kd=(x,y,z)=>[KX+(x*kc+z*ks)*KS,y*KS,KZ+(-x*ks+z*kc)*KS]; kl.hale.forEach(h=>{ const p=kd(h[0],h[1],h[2]); HL.push([p[0],p[1],p[2],h[3]*KS*(gece?1:.6),h[4]]); }); if(gece){ const p=kd(-.3,0,1.8); LK.push([p[0],.05,p[2],1.5,"#ffbf6e",.55]); }
  /* taş yol, çitler, fenerler */
  { const kp=kd(o.kat<0?0:o.kat<=1?-.5:o.kat<=3?-.92:-.3,0,1.45), a=[.05,-1.75], n=7; for(let i=0;i<=n;i++){ const t=i/n, x=lerp(a[0],kp[0],t)+Math.sin(t*PI)*-.30, z=lerp(a[1],kp[2],t); KL.yer(x,0,z,i*1.7,1); KL.kure(i%2?"#efdcbf":"#e5cda9",.21+.03*(i%3),.045,.17,0,.0,0,{pur:.85}); } }
  const lamba=(x,z)=>{ KL.yer(x,0,z,0,1); KL.sil("#27506a",.075,.09,0,0,0); KL.sil("#27506a",.028,1.12,0,.05,0); KL.sil("#27506a",.10,.035,0,1.15,0); KL.sil(gece||aksam?"#ffe2a0":"#fff6dc",.085,.20,0,1.18,0,null,{pur:.15,kar:false,isi:["#ffc65a",gece?3.2:aksam?1.8:.15]}); KL.koni("#27506a",.15,.12,0,1.38,0); if(gece||aksam){ HL.push([x,1.28,z,gece?1.7:1.0,"#ffcf7a"]); LK.push([x,.05,z,1.25,"#ffbf6e",gece?.7:.25]); } }; lamba(-1.42,-1.10); lamba(1.62,-1.62); lamba(-.62,-3.6);
  KL.yer(0,0,0); { const cit=(x,z,a,n)=>{ KL.yer(x,0,z,a,1); for(let i=0;i<n;i++) KL.yumusak("#ffffff",.085,.42,.045,i*.20,0,0,null,{yari:.018}); [.12,.28].forEach(y=>KL.yumusak("#ffffff",n*.20,.05,.03,(n-1)*.10,y,-.03,null,{yari:.012})); }; cit(-2.9,-2.5,.35,8); cit(2.15,-2.4,-.25,8); cit(-3.6,-5.9,0,9); }
  { KL.yer(-1.62,0,-2.15,.75,1); KL.yumusak("#c98b4e",.80,.06,.26,0,.26,0,null,{yari:.02}); KL.yumusak("#c98b4e",.80,.20,.05,0,.38,-.13,[-.18,0,0],{yari:.02}); [-.31,.31].forEach(x=>KL.yumusak("#27506a",.05,.27,.22,x,0,0,null,{yari:.015})); }
  /* mevsim süsleri */
  if(yeni){ const a=GX.yilbasiAgaci({s:.56,gece:gece||aksam}); a.position.set(-1.22,0,-3.15); ekle(a); LK.push([-1.22,.05,-3.15,1.5,"#ffcf8a",gece?.6:.12]); }
  if(kis){ const k=GX.kardanAdam(.62); k.position.set(1.52,0,-2.35); k.rotation.y=-.35; sc.add(k); }
  if(mevsim==="guz"){ KL.yer(1.42,0,-1.18,.4,.62); [[0,0,.34],[.52,.22,.25],[-.46,.3,.21]].forEach(([x,z,s])=>{ for(let j=0;j<7;j++){ const a=j/7*TAU; KL.kure(j%2?"#f08a2c":"#e67a1f",s*.46,s*.74,s*.46,x+Math.cos(a)*s*.5,s*.66,z+Math.sin(a)*s*.5,{pur:.55}); } KL.sil("#5f7a34",s*.09,s*.34,x,s*1.24,z,[0,0,.2]); }); }
  if(mevsim==="yaz"){ const k=GX.kumsal([[-2.2,-.30,2.4,.5,0]]); sc.add(k); }
  const km=KL.bitir(); km.name="düzen"; sc.add(km);

  /* bitki */
  const tur=(x,z,i)=>kis?(i%2?"cam":"ciplak"):mevsim==="guz"?(i%2?"guz1":"guz2"):mevsim==="bahar"?(i%3===0?"mese":"kiraz"):(i%4===1?"palmiye":"mese");
  [[-1.95,-5.0,.98],[3.1,-3.0,.95],[-3.1,-2.9,1.05],[-.95,-7.3,1.05],[3.2,-7.2,1.18],[-2.6,-7.0,1.1],[4.3,-1.2,1.1],[-4.4,-.6,1.15],[4.6,-4.9,1.2],[-4.9,-4.2,1.0],[.9,-7.6,.9]].forEach(([x,z,s],i)=>{ if(yeni&&i===0) x=-2.35; KORU.push({x,z,y:0,s:s*(tur(x,z,i)==="cam"?.78:1),tur:tur(x,z,i),v:i%3,a:i*2.1}); }); { const y=KORU.filter(q=>AGR[q.tur]), d=KORU.filter(q=>!AGR[q.tur]); if(y.length) sc.add(kilKoru(y,kis)); if(d.length) sc.add(GX.koru(d,kis)); }
  const dolu=(x,z)=>Math.hypot(x,z)<1.78||(Math.abs(x-KX)<1.95&&Math.abs(z-KZ)<1.5)||(z<-1.6&&z>-4.1&&Math.abs(x-.3)<.6)||(yeni&&Math.hypot(x+1.22,z+3.15)<.85), yer=q=>{ const x=(q()*2-1)*(q()<.65?2.6:5.6), z=-7.4+q()*(q()<.5?10.6:7); return KY.ic(x,z,.5)&&!dolu(x,z)?[x,z]:null; };
  const ot=kis?null:GX.cim({n:kad>=3?3400:kad===2?2300:kad===1?1100:350,yer,c1:mevsim==="guz"?"#a59c40":mevsim==="bahar"?"#5bb75a":"#50b052",c2:P.ot2,kar:kis,boy:.56}); if(ot) sc.add(ot);
  if(!kis){ const oz=[[-1.95,-.9],[1.95,-.55],[-1.5,1.55],[1.75,1.35],[-2.15,-3.0],[.0,-3.1],[2.0,-1.9]]; let k=0; const f=GX.cicek({n:oz.length*(kad>=2?12:6),yer:q=>{ const m=oz[k++%oz.length],a=q()*TAU,u=Math.sqrt(q())*.52,x=m[0]+Math.cos(a)*u,z=m[1]+Math.sin(a)*u; return dolu(x,z)?null:[x,z]; },boy:.86,renkler:mevsim==="guz"?["#ffb03a","#ff7a4d","#ffe08a"]:mevsim==="bahar"?["#ff6f91","#ffffff","#ffd166","#c59bff"]:null}); if(f) sc.add(f); if(!gece&&mevsim!=="guz"&&!sakin) ekle(md.kelebekler(T,GX,oz.slice(0,6).map(p=>[p[0],0,p[1]]))); }
  /* deniz ve gökyüzü hareketi */
  [["#ff8866",-1,-19,30,0],["#36b7c4",1,-27,44,.55]].forEach(([c,y,z,s,f],i)=>{ if(i&&kad<1) return; const G=new T.Group(), b=md.yelkenli(T,GX,mg,c,gece), iz=md.kopukIzi(T,GX,gece,3.4,.95); iz.position.set(-1.05,.03,0); b.scale.setScalar(1.05); G.add(b,iz); G.position.set(0,suY,z); G.rotation.y=y>0?0:PI; sc.add(G); let t=f*s; TIK.push(dt=>{ t+=dt; const k=(t/s)%1; G.position.x=y*lerp(-13,13,k); b.rotation.x=Math.sin(t*.9+i)*.05-.06; b.rotation.z=Math.sin(t*1.2+i)*.03; b.position.y=Math.sin(t*1.3+i*2)*.05; }); });
  if(!gece||mevsim==="yaz") ekle(GX.martilar({cx:0,cz:-20,yay:18,n:6,gece,y:5.4}));
  if(!gece&&!sakin){ const b=md.balonModeli(T,GX,mg), G=new T.Group(); b.scale.setScalar(.80); G.add(b); sc.add(G); let t=26; TIK.push(dt=>{ t+=dt; const k=(t/110)%1; G.position.set(lerp(-11,11,k),5.6+Math.sin(t*.35)*.35,-24); G.rotation.set(Math.sin(t*.4)*.04,t*.06,Math.sin(t*.33)*.04); }); }
  if(!sakin){ const h=GX.hava(kis?"kar":gece?"atesbocegi":mevsim==="guz"?"yaprak":mevsim==="bahar"?"tac":"polen",{yogun:(kad>=2?1:.55)*(kis?.75:gece?.8:.9),kutu:[17,8.5,17],boy:kis?.52:.55}); if(h){ h.userData.sabit=true; ekle(h); } }
  if(HL.length) ekle(GX.haleler(HL,{guc:gece?.62:.34})); if(LK.length) ekle(GX.lekeler(LK)); const pat=GX.patlatici(sc);

  /* Dişçik */
  const ton={value:new T.Color(gece?.88:.94,gece?.91:.94,gece?1.0:.95)}, mas=new M.Maskot({evre:o.evre||0,yeni,kis:kis&&!yeni,sade:kad===0,yansi:gece?.34:.42,kenar:gece?new T.Color(.16,.26,.62):aksam?new T.Color(.75,.36,.16):new T.Color(.22,.32,.42),ton}); mas.kok.position.set(0,.095,0); sc.add(mas.kok); let san=null, sanT=null;

  /* kamera */
  const st={d:7,ex:0,ey:0,hx:0,hy:0,w:0,h:0,don:0,donH:0,suru:0,son:performance.now(),idle:6,giris:1}; let gyro=null; const onG=e=>{ if(e.gamma==null) return; if(!gyro) gyro={g:e.gamma,b:e.beta}; gyro.g+=(e.gamma-gyro.g)*.01; gyro.b+=(e.beta-gyro.b)*.01; st.gx=clamp((e.gamma-gyro.g)/22,-1,1); st.gy=clamp((e.beta-gyro.b)/26,-1,1); }; if(V.mob&&!sakin&&!(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)) window.addEventListener("deviceorientation",onG);
  const hatKur=()=>{ PH=null; if(kad>0){ try{ PH=GX.hat(r,{kademe:kad,olcek:olc}); }catch(e){ PH=null; } } if(PH){ PH.renk(gece?"gece":aksam?"gunbatimi":kis?"kis":"gunduz",gece?{parla:.72}:{parla:.28,vin:.10}); PH.aoAyar(.85,6); } sis(!!PH); };
  hatKur(); const YON=GX.yonetici(KB,D=>{ kad=D.kademe; olc=D.olcek; sun.castShadow=kad>0; if(PH&&kad>0) PH.kalite(kad,olc); else if(PH){ PH.birak(); PH=null; sis(false); } });
  const kamera=()=>{ const e=.15+st.ey*.05, a=st.ex*.16+(st.giris?st.giris*.55:0), d=st.d*(1+(st.giris||0)*.35), kx=st.w<st.h?.15:0; cam.position.set(kx+Math.sin(a)*Math.cos(e)*d,.98+Math.sin(e)*d,Math.cos(a)*Math.cos(e)*d); cam.lookAt(kx,.98,0); };
  const RC=new T.Raycaster(), N2=new T.Vector2(), isin=(x,y)=>{ N2.set(x/st.w*2-1,1-y/st.h*2); RC.setFromCamera(N2,cam); return RC.ray; }, kure=(x,y,z,q)=>new T.Sphere(V3(x,y,z),q);
  const K={ kap:null,
    boyut(w,h,pr){ st.w=w; st.h=h; const ust=o.ust?o.ust():64, alt=o.alt?o.alt():h*.36, fh=Math.max(110,h-ust-alt), cy=ust+fh*.60, sag=o.sag?o.sag():0, tan=Math.tan(cam.fov*PI/360), gor=Math.max(2.70/(fh*.80/h),2.2/(Math.max(160,w-sag)/h)/.94); st.d=gor/2/tan; cam.aspect=w/h; cam.setViewOffset(w,h,Math.round(sag/2),Math.round(h/2-cy),w,h); cam.updateProjectionMatrix(); st.pr=pr; if(PH) PH.boyut(w,h,pr); kamera(); },
    kare(dt,t,ham){ M.omuz.value=PH?0:1; GX.zaman(dt); const yp=st.h*(st.pr||1)*(PH?olc:1)/(2*Math.tan(cam.fov*PI/360)); for(let i=0;i<TK.length;i++) TK[i].userData.tik(0,-1.6,yp); for(let i=0;i<TIK.length;i++) TIK[i](dt);
      const y=1-Math.exp(-5*dt); st.ex+=((st.hx+(st.gx||0))-st.ex)*y; st.ey+=((st.hy+(st.gy||0))-st.ey)*y; if(st.giris){ st.giris*=Math.exp(-2.6*dt); if(st.giris<.002) st.giris=0; } if(!st.suru){ st.donH*=Math.exp(-2.4*dt); st.hx*=Math.exp(-1.2*dt); st.hy*=Math.exp(-1.2*dt); } st.don+=(st.donH-st.don)*(1-Math.exp(-9*dt)); mas.aci=st.don; kamera();
      st.idle-=dt; if(st.idle<0&&!mas.act&&!sakin){ const L=o.uyku?["esne","selam","dusun"]:["selam","dans","don","zipla","dusun","selam"]; mas.yap(L[Math.floor(Math.random()*L.length)]); st.idle=8+Math.random()*9; }
      mas.tik(dt); if(san){ san.tik(dt); sanT-=dt; if(sanT<0){ san.salla(); if(sanT<-.55){ san.sl=0; sanT=2.2+Math.random()*2; } } } pat.tik(dt); if(YON) YON.tik(ham,t);
      if(PH&&!PH.bozuk){ PH.odak(st.d,Math.max(5,st.d*.9),.5,kad>=2?.42:0); PH.ciz(sc,cam); } else { r.setRenderTarget(null); r.render(sc,cam); } if(o.her) o.her(dt); },
    uyuk:t=>t-st.son>16000&&!mas.act&&!st.giris,
    /* üstüne başka vitrin açılınca son kare 2B tuvalde bekler */
    don(){ if(K.donuk||!K.kap||!V.c.isConnected||!st.w||V.bekle) return; try{ K.kare(.001,performance.now(),.016); const c=document.createElement("canvas"); c.width=V.c.width; c.height=V.c.height; c.className="mk-tuval mk-donuk"; c.getContext("2d").drawImage(V.c,0,0); K.kap.prepend(c); K.donuk=c; }catch(e){} },
    coz(){ ortam(); st.son=performance.now(); const c=K.donuk; K.donuk=null; if(c) requestAnimationFrame(()=>requestAnimationFrame(()=>c.remove())); },
    birak(){ H.birak(); } };
  /* klinik maketi: lobi açıkken büyürse sahne yeniden kurulmadan değiştirilir */
  let KL2=kl, klT=9; const V4=new T.Vector3(); const NOK={klinik:()=>[KX,KL2.boy*KS+.42,KZ],maskot:()=>[0,1.75,0],sandik:()=>[.98,.75,.62]};
  TIK.push(dt=>{ if(klT<1.2){ klT+=dt; const t=Math.min(1,klT/.9), s=1+Math.pow(2,-9*t)*Math.sin((t*9-.75)*TAU/3), q=KS*(1+(1-s)*.22); KL2.m.scale.set(q,KS*Math.max(.05,s),q); if(klT>=1.2) KL2.m.scale.setScalar(KS); } });
  const H={
    /* nokta("klinik"|"maskot"|"sandik") → {x,y} px (kabın sol üstüne göre) */
    nokta(ad){ const p=NOK[ad](); V4.set(p[0],p[1],p[2]).project(cam); return {x:(V4.x*.5+.5)*st.w,y:(.5-V4.y*.5)*st.h,on:V4.z<1}; },
    klinik(k,kutla){ const y=klinikModeli(k,{gece:gece||aksam,kar:kis}); KS=olcu(y.boy); y.m.position.copy(KL2.m.position); y.m.rotation.copy(KL2.m.rotation); y.m.scale.setScalar(KS); y.m.name="klinik"; sc.remove(KL2.m); KL2.m.geometry.dispose(); KL2=y; sc.add(y.m); if(kutla){ klT=0; pat.at("toz",KX,.3,KZ+1.4,{n:22,taban:0}); pat.at("konfeti",KX,y.boy*KS+.6,KZ+.4,{n:46,taban:.1}); } return H; },
    maskot:mas, sahne:sc, kamera:cam, kademe:()=>kad, get canli(){ return !H.bitti; }, get gorunur(){ return !!K.kap; },
    /* Promise döner: ilk gösterimde programlar topluca derlenene dek kare çizilmez */
    goster(kap){ if(H.bitti||K.kap===kap&&M.vitrin.yigin.indexOf(K)>=0) return Promise.resolve(); if(K.kap) H.gizle(); K.kap=kap; if(!PH&&kad>0) hatKur(); ortam(); st.son=performance.now(); K.w=0; M.katKoy(K); if(K.sicak) return Promise.resolve(); K.sicak=true; return M.isit(PH?PH.isitL(sc,cam):[{sahne:sc,kamera:cam,hedef:null}]).then(()=>{ st.son=performance.now(); }); },
    gizle(){ if(!K.kap) return; if(K.donuk){ K.donuk.remove(); K.donuk=null; } M.katAl(K); K.kap=null; if(PH){ PH.birak(); PH=null; } },
    yenile(){ K.w=0; }, uyan(){ st.son=performance.now(); }, yap(ad,x){ st.idle=7; return mas.yap(ad,x); }, ruh(ad){ mas.ruh(ad); return H; }, evre(n,x){ mas.evre(n,Object.assign({yeni,kis:kis&&!yeni},x||{})); return H; }, giris(){ st.giris=sakin?0:1; },
    /* parmak: basılıyken döndürür, gezinirken bakar */
    surukle(dx){ st.suru=1; st.donH=clamp(st.donH+dx*.012,-3.6,3.6); st.son=performance.now(); }, suruBirak(){ st.suru=0; }, bak(nx,ny){ mas.bak(nx,-ny); st.hx=nx*.55; st.hy=ny*.4; st.son=performance.now(); },
    dokun(x,y){ st.son=performance.now(); const q=isin(x,y), v=V3(0,0,0); if(san&&q.intersectSphere(kure(.98,.32,.62,.42),v)) return "sandik"; if(q.intersectSphere(kure(0,1.0,0,.86),v)) return "maskot"; if(q.intersectSphere(kure(KX,1.2,KZ,1.7),v)) return "klinik"; return null; },
    sandik(t){ if(san){ sc.remove(san.kok.parent); san.birak(); san=null; } if(t==null) return H; san=M.sandikYap(t,kad===0); const G=new T.Group(); G.position.set(.98,.09,.62); G.rotation.y=-.62; G.scale.setScalar(.44); G.add(san.kok); sc.add(G); sanT=1.2; return H; },
    patlat(tur,p){ p=p||{}; pat.at(tur,p.x||0,p.y==null?1.5:p.y,p.z==null?.4:p.z,Object.assign({taban:.1},p)); return H; },
    birak(){ if(H.bitti) return; H.bitti=true; H.gizle(); window.removeEventListener("deviceorientation",onG); pat.birak(); mas.birak(); if(san) san.birak(); sc.traverse(q=>{ if(q.geometry&&!q.geometry.userData.ortak) q.geometry.dispose(); }); harita.dispose(); if(sun.shadow.map) sun.shadow.map.dispose(); } };
  return H;
}
window.TEPSI_DIYORAMA={ surum:1, kur, klinikModeli, hazir(){ if(!hazir()) return false; kayit(); return true; } };
})();
