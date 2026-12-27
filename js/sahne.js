/* =====================================================================
   TEPSİ · KAMPÜS SAHNESİ
   ---------------------------------------------------------------------
   Kliniğin çevresini kurar: ışık ve yumuşak gölge, gökyüzü, ada, deniz,
   fenerler, yelkenliler, martılar, yunuslar, sıcak hava balonu, ağaçlar,
   çim, hava olayları ve mevsim süsleri. motor.js üzerine kuruludur;
   motor yoksa oyun eski çizim yolunu kullanır ve bu dosya çağrılmaz.
   ===================================================================== */
(function(){
"use strict";
const suY=-.82;
const PAL={
  kis:{cim:"#cfe3f1",cim2:"#e6f1f8",kum:"#ead9b8",islak:"#b99a74",doku:.10,ot1:"#a8c4d8",ot2:"#eef7ff",sis:"#dfeefa"},
  guz:{cim:"#a9b35a",cim2:"#c2a24e",kum:"#f3d29a",islak:"#c9985e",doku:.36,ot1:"#8f8f3a",ot2:"#e0c25c",sis:"#e6e6e6"},
  yaz:{cim:"#6cc46a",cim2:"#8ed86f",kum:"#f6d79a",islak:"#cf9f63",doku:.36,ot1:"#3f9f4a",ot2:"#a8e36a",sis:"#d3edfb"},
  bahar:{cim:"#79c96c",cim2:"#9fdc76",kum:"#f6d9a4",islak:"#cf9f63",doku:.36,ot1:"#4aa651",ot2:"#b6e874",sis:"#e2f1f9"}
};
/* sahne içi küçük geometri önbelleği (her sahne için yeniden kurulur) */
const onbellek=()=>{ const m=new Map(); return (k,f)=>{ let g=m.get(k); if(!g){ g=f(); m.set(k,g); } return g; }; };

/* ---------------------------- modeller ---------------------------- */
function fenerYaz(K,T,geo,x,z,s,a,gece,renk){ // K: Kalem; renk: kuşak rengi
  K.yer(x,suY,z,a,s);
  K.ciz(geo("kumtaban",()=>new T.CylinderGeometry(2.3,3.0,.8,26)),"#f0cd92",[0,.2,0],[1,1,1],null,{kar:false});
  K.ciz(geo("cimtaban",()=>new T.CylinderGeometry(1.95,2.28,.22,24)),"#7fc66a",[0,.68,0],[1,1,1]);
  const kaya=geo("kaya",()=>new T.IcosahedronGeometry(1,1));
  for(let j=0;j<13;j++){ const q=j*2.4,r=2.35+(j%3)*.28,b=.3+.13*(j%4); K.ciz(kaya,j%3===0?"#d2b29a":j%3===1?"#9aa3a6":"#b9b3a8",[Math.cos(q)*r,.22+.05*(j%2),Math.sin(q)*r],[b*1.15,b*.85,b],[j,q,0],{duz:true}); }
  for(let i=0;i<5;i++){ const r1=1.08-i*.1,r2=r1-.1; K.ciz(geo("kule"+i,()=>new T.CylinderGeometry(r2,r1,.94,20)),i%2?(renk||"#f2604f"):"#fffaf0",[0,1.24+i*.94,0],[1,1,1]);
    if(i%2===0) K.yumusak(gece?"#ffcf72":"#2c6f93",.28,.44,.12,0,1.06+i*.94,r1-.07,null,{yari:.05,isi:gece?["#ffb84d",1.4]:null}); }
  K.yumusak("#8b5a3c",.46,.82,.14,0,.74,1.02,null,{yari:.06}); K.minik("#ffd558",.04,.13,1.12,1.11);
  K.sil("#27506a",1.0,.12,0,5.88,0); K.halka("#fff6dd",.98,.03,0,6.3,0,[Math.PI/2,0,0]); for(let i=0;i<10;i++){ const q=i*.628; K.sil("#fff6dd",.022,.36,Math.cos(q)*.97,5.97,Math.sin(q)*.97); }
  K.sil("#ffe6a3",.52,.86,0,6.0,0,null,{pur:.25,kar:false,isi:["#ffc65a",gece?3.4:.55]}); for(let i=0;i<8;i++){ const q=i*.785; K.sil("#27506a",.035,.88,Math.cos(q)*.56,6.0,Math.sin(q)*.56); }
  K.koni("#f2604f",.86,.66,0,6.84,0); K.minik("#ffd558",.12,0,7.56,0,{met:.3,pur:.3});
  // bekçi kulübesi
  K.yumusak("#fff3df",1.0,.72,.82,-1.28,.74,.5,[0,.5,0],{yari:.08}); K.ciz(geo("dortgen",()=>new T.ConeGeometry(1,1,4)),"#1f8f9c",[-1.28,1.72,.5],[.84,.56,.76],[0,.5+Math.PI/4,0]); K.yumusak(gece?"#ffcf72":"#3a7fa0",.24,.26,.06,-1.1,.98,.94,[0,.5,0],{yari:.03,isi:gece?["#ffb84d",1.4]:null});
}
function tekneGeo(T,L,G,H){ const N=14,M=8,pos=[],idx=[]; for(let i=0;i<=N;i++){ const t=i/N,x=-L/2+L*t,w=G*Math.pow(Math.max(0,Math.sin(Math.PI*Math.min(1,.2+t*.8))),.62),y1=H*(.9+.42*t*t*t),d=H*(t>.72?1-Math.pow((t-.72)/.28,2)*.72:1); for(let j=0;j<=M;j++){ const a=Math.PI*j/M; pos.push(x,y1-Math.sin(a)*d,-Math.cos(a)*w); } }
  for(let i=0;i<N;i++) for(let j=0;j<M;j++){ const a=i*(M+1)+j,b=a+M+1; idx.push(a,a+1,b,b,a+1,b+1); }
  const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function guverteGeo(T,L,G,H){ const N=14,pos=[],idx=[]; for(let i=0;i<=N;i++){ const t=i/N,x=-L/2+L*t,w=G*.94*Math.pow(Math.max(0,Math.sin(Math.PI*Math.min(1,.2+t*.8))),.62),y=H*(.9+.42*t*t*t)-.05; pos.push(x,y,-w,x,y,w); } for(let i=0;i<N;i++){ const a=i*2; idx.push(a,a+1,a+2,a+2,a+1,a+3); }
  const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function yelkenGeo(T,a,b,c,bombe){ const n=7,pos=[],idx=[],ix={}; let k=0; for(let i=0;i<=n;i++) for(let j=0;j<=n-i;j++){ const u=i/n,v=j/n,w=1-u-v; pos.push(a[0]*w+b[0]*u+c[0]*v,a[1]*w+b[1]*u+c[1]*v,bombe*16*u*v*w+bombe*2.2*u*w); ix[i+","+j]=k++; }
  for(let i=0;i<n;i++) for(let j=0;j<n-i;j++){ idx.push(ix[i+","+j],ix[(i+1)+","+j],ix[i+","+(j+1)]); if(j<n-i-1) idx.push(ix[(i+1)+","+j],ix[(i+1)+","+(j+1)],ix[i+","+(j+1)]); }
  const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function yelkenli(T,GX,geo,renk,gece){ const K=new GX.Kalem(false);
  K.ciz(geo("tekne",()=>tekneGeo(T,3.0,.52,.56)),"#fff8ea",[0,-.12,0],[1,1,1],null,{pur:.35}); K.ciz(geo("tekne",()=>null),renk,[0,-.03,0],[1.012,.42,1.03],null,{pur:.35}); K.ciz(geo("guverte",()=>guverteGeo(T,3.0,.52,.56)),"#d99b5c",[0,-.12,0],[1,1,1],null,{pur:.7});
  K.yumusak("#fff8ea",.86,.24,.56,-.35,.34,0,null,{yari:.08}); K.yumusak(gece?"#ffcf72":"#2c6f93",.6,.11,.58,-.35,.42,0,null,{yari:.03,isi:gece?["#ffb84d",1.2]:null});
  K.sil("#a5673c",.035,3.1,.22,.3,0); K.sil("#a5673c",.026,1.55,-.56,.98,0,[0,0,Math.PI/2]);
  K.ciz(geo("ana",()=>yelkenGeo(T,[.17,.9],[-1.28,.9],[.19,3.28],.30)),"#ffffff",[0,.06,0],[1,1,1],null,{pur:.85}); K.ciz(geo("anaserit",()=>yelkenGeo(T,[.175,1.62],[-.84,1.62],[.185,2.28],.20)),renk,[0,.06,.012],[1,1,1],null,{pur:.85});
  K.ciz(geo("flok",()=>yelkenGeo(T,[.32,.86],[1.42,.62],[.24,2.86],.22)),renk,[0,.06,0],[1,1,1],null,{pur:.85}); K.ciz(geo("flama",()=>yelkenGeo(T,[.22,3.36],[-.34,3.28],[.22,3.18],.04)),"#ff5d5d",[0,.06,0],[1,1,1],null,{pur:.8});
  const m=K.bitir(true); m.castShadow=false; return m; }
function kopukIzi(T,GX,g,uzun,gen){ const p=new T.PlaneGeometry(1,2,10,4); p.rotateX(-Math.PI/2); p.translate(-.5,0,0);
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,side:T.DoubleSide,uniforms:{tpT:GX.U.tpT,tpNoise:GX.U.tpNoise,uG:{value:g?.45:.85}},
    vertexShader:"varying vec2 q; void main(){ q=vec2(-position.x,position.z); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader:"varying vec2 q; uniform float tpT,uG; uniform sampler2D tpNoise; void main(){ float v=abs(q.y),k=q.x*.78+.10; float kol=1.-smoothstep(0.,.15,abs(v-k)); float ic=1.-smoothstep(.3,1.,v/k); float n=texture2D(tpNoise,vec2(q.x*1.1-tpT*.22,q.y*.55)).g; float a=(kol*.85+ic*.55*smoothstep(.35,.7,n))*(1.-q.x)*smoothstep(0.,.07,q.x)*smoothstep(.2,.55,n+kol*.3); gl_FragColor=vec4(vec3(.93,1.,1.),a*uG);\n#include <encodings_fragment>\n}"});
  const me=new T.Mesh(p,m); me.scale.set(uzun,1,gen); me.renderOrder=2; return me; }
function balonModeli(T,GX,geo){ const K=new GX.Kalem(false), RK=["#ff5a5f","#fff4df","#ffb42e","#fff4df","#16a3a0","#fff4df","#6c63f0","#fff4df","#ff8a3d","#fff4df","#2f8fe0","#fff4df"], n=12;
  const pr=[[.22,-1.62],[.34,-1.45],[.72,-1.02],[1.18,-.42],[1.44,.18],[1.46,.62],[1.24,1.10],[.80,1.44],[.34,1.60],[0,1.64]].map(q=>new T.Vector2(q[0],q[1]));
  for(let i=0;i<n;i++) K.ciz(geo("dilim"+i,()=>new T.LatheGeometry(pr,3,i/n*Math.PI*2,Math.PI*2/n)),RK[i],[0,0,0],[1,1,1],null,{pur:.62});
  K.halka("#8b5a3c",.24,.03,0,-1.62,0,[Math.PI/2,0,0]); [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>K.sil("#6b4a34",.012,.86,a*.17,-2.42,b*.17,[b*.05,0,-a*.05]));
  K.yumusak("#c98b4e",.54,.40,.54,0,-2.80,0,null,{yari:.08}); K.halka("#8b5a3c",.30,.04,0,-2.42,0,[Math.PI/2,0,0]); K.kure("#ffb84d",.07,.13,.07,0,-1.86,0,{isi:["#ff9a2e",3]});
  [-.12,.12].forEach((x,i)=>{ K.kure(i?"#ffd2ae":"#e9ab82",.085,.09,.085,x,-2.24,0); K.kure(i?"#643731":"#31283d",.09,.06,.09,x,-2.18,-.01); K.kure(i?"#468ad1":"#fd7968",.1,.12,.08,x,-2.42,0); });
  const m=K.bitir(); m.receiveShadow=false; return m; }
/* kanatları gölgelendiricide çırpılan kelebekler. L:[[x,y,z],...] */
function kelebekler(T,GX,L){ if(!L.length) return null; const n=L.length, g=new T.InstancedBufferGeometry();
  const p=[0,0,.02, .10,0,.10, .12,0,.01, 0,0,.02, .12,0,.01, .08,0,-.08, 0,0,.02, -.12,0,.01, -.10,0,.10, 0,0,.02, -.08,0,-.08, -.12,0,.01]; g.setAttribute("position",new T.Float32BufferAttribute(p,3));
  const A=new Float32Array(n*4),R=new Float32Array(n*3),rk=["#ff9f43","#fff3b0","#ff7eb6","#7cc7ff","#ffffff"].map(GX.lin),r=GX.tohum(61); L.forEach((q,i)=>{ A[i*4]=q[0]; A[i*4+1]=q[1]; A[i*4+2]=q[2]; A[i*4+3]=r()*40; const c=rk[i%rk.length]; R[i*3]=c.r; R[i*3+1]=c.g; R[i*3+2]=c.b; });
  g.setAttribute("aA",new T.InstancedBufferAttribute(A,4)); g.setAttribute("aR",new T.InstancedBufferAttribute(R,3)); g.instanceCount=n;
  const m=new T.ShaderMaterial({side:T.DoubleSide,fog:false,uniforms:{tpT:GX.U.tpT},vertexShader:"attribute vec4 aA; attribute vec3 aR; uniform float tpT; varying vec3 vC; void main(){ float t=tpT+aA.w; float f=abs(sin(t*11.)); vec3 p=position*1.25; p.y+=abs(p.x)*f*1.5; p.x*=1.-f*.55; float yw=sin(t*.37)*3.1+t*.4; float c=cos(yw),s=sin(yw); p.xz=vec2(c*p.x+s*p.z,-s*p.x+c*p.z); vec3 w=aA.xyz+vec3(sin(t*.53)*1.3+sin(t*1.7)*.25,.35+sin(t*1.9)*.18+sin(t*.7)*.2,cos(t*.47)*1.3+cos(t*1.3)*.25); vC=aR*(.8+.35*step(.05,abs(position.x))); gl_Position=projectionMatrix*viewMatrix*vec4(w+p,1.); }",
    fragmentShader:"varying vec3 vC; void main(){ gl_FragColor=vec4(vC,1.);\n#include <encodings_fragment>\n}"});
  const me=new T.Mesh(g,m); me.frustumCulled=false; me.userData.dyn=true; me.name="kelebekler"; return me; }
/* deniz fenerinin dönen ışık huzmesi */
function huzme(T,GX){ const g=new T.ConeGeometry(1,1,20,1,true); g.translate(0,-.5,0); g.rotateZ(Math.PI/2); // tepe orijinde, +x yönünde açılır
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{uC:{value:GX.lin("#ffe2a0")}},vertexShader:"varying float u; varying vec3 vN; varying vec3 vV; void main(){ u=clamp(position.x,0.,1.); vec4 v=modelViewMatrix*vec4(position,1.); vV=normalize(-v.xyz); vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*v; }",
    fragmentShader:"varying float u; varying vec3 vN; varying vec3 vV; uniform vec3 uC; void main(){ float k=pow(abs(dot(normalize(vN),vV)),1.6); float a=pow(1.-u,1.8)*k*.42; gl_FragColor=vec4(uC*a,a);\n#include <encodings_fragment>\n}"});
  const G=new T.Group(); [0,Math.PI].forEach(y=>{ const me=new T.Mesh(g,m); me.scale.set(17,1.35,1.35); me.rotation.y=y; me.renderOrder=4; G.add(me); }); G.userData.dyn=true; return G; }

/* köprünün iki ucundaki yeşil tepe: cadde tünele girer, araçlar burada kaybolup yeniden belirir. Yerel +x adaya bakar. */
function tepe(K,T,geo,x,z,a,gece,kis){ K.yer(x,suY,z,a,1); const gr="#7cc765", tas="#dccaa9";
  K.ciz(geo("tepekum",()=>new T.CylinderGeometry(7.5,8.7,.55,34)),"#f0cd92",[0,.13,0],[1,1,1],null,{kar:false});
  K.ciz(geo("tepeot",()=>new T.SphereGeometry(1,30,16,0,Math.PI*2,0,Math.PI/2)),gr,[0,.2,0],[6.9,3.9,6.5]); K.ciz(geo("tepeot",()=>null),"#8fd673",[-3.2,.2,2.4],[4.3,2.6,4.2]); K.ciz(geo("tepeot",()=>null),"#8fd673",[-2.6,.2,-3.2],[4.0,2.2,3.7]);
  K.yumusak(tas,1.6,3.0,5.7,6.1,.42,0,null,{yari:.14}); K.yumusak("#fff3da",1.9,.34,6.1,6.1,3.36,0,null,{yari:.12});
  K.ciz(geo("tunel",()=>new T.CircleGeometry(1.98,22,0,Math.PI)),"#10182a",[6.92,1.02,0],[1,1,1],[0,Math.PI/2,0],{kar:false}); K.ciz(geo("kutu1",()=>new T.BoxGeometry(1,1,1)),"#10182a",[6.89,.74,0],[.06,.62,3.96],null,{kar:false});
  K.ciz(geo("kemer",()=>new T.TorusGeometry(2.06,.24,8,22,Math.PI)),"#fff3da",[6.94,1.02,0],[1,1,1],[0,Math.PI/2,0]); [-2.06,2.06].forEach(q=>K.yumusak("#fff3da",.5,.66,.5,6.9,.42,q,null,{yari:.08}));
  [-2.5,2.5].forEach(q=>K.kure("#ffe2a0",.15,.15,.15,7.05,2.5,q,{kar:false,isi:["#ffbe55",gece?3:.4]}));
  const kaya=geo("kaya",()=>null); for(let j=0;j<12;j++){ const q=1.0+j*.42,r=7.5+(j%3)*.35,b=.32+.14*(j%4); K.ciz(kaya,j%2?"#b9b3a8":"#d2b29a",[Math.cos(q)*r,.3,Math.sin(q)*r],[b*1.2,b*.9,b],[j,q,0],{duz:true}); }
  [[-1.2,2.6,.5,"#ff8f70"],[1.6,-3.6,-.4,"#3fb0c9"],[-4.6,-.6,1.3,"#ffb84d"]].forEach(([hx,hz,ha,c])=>{ const y=.2+3.9*Math.sqrt(Math.max(.05,1-(hx/6.9)**2-(hz/6.5)**2))-.25; K.yumusak("#fff6e6",1.1,1.0,.95,hx,y,hz,[0,ha,0],{yari:.08}); K.ciz(geo("dortgen",()=>new T.ConeGeometry(1,1,4)),c,[hx,y+1.36,hz],[.95,.76,.88],[0,ha+Math.PI/4,0]);
    K.yumusak(gece?"#ffcf72":"#3a7fa0",.26,.3,1.0,hx,y+.4,hz,[0,ha,0],{yari:.04,kar:false,isi:gece?["#ffb84d",1.5]:null}); });
}
/* ---------------------------- sahne ---------------------------- */
function kur(C){ // C:{T,GX,scene,W,D,gece,aksam,mevsim,mob,kampus,kesinti,kad:()=>kademe,dogu,golgeN}
  const {T,GX,scene,W,D,gece,aksam,mob}=C, mevsim=PAL[C.mevsim]?C.mevsim:"yaz", kis=mevsim==="kis", P=PAL[mevsim], renk=gece?"gece":aksam?"gunbatimi":mevsim, geo=onbellek(), sakin=GX.azHareket();
  const V=(x,y,z)=>new T.Vector3(x,y,z), clamp=GX.clamp, TK=[], TIK=[], KORU=[], hale=[], leke=[], dogu=C.dogu||W;
  const ekle=o=>{ if(o){ scene.add(o); o.traverse(q=>{ if(q.userData&&q.userData.tik) TK.push(q); }); } return o; };
  const B={renk,kis,mevsim,suY,KORU,hale,leke,kiyi:null,pat:null};

  /* --- ışık: sıcak güneş, mavi gölge, isteğe göre daralan gölge alanı --- */
  const guc=C.kesinti?.55:1, yon=(aksam?V(-26,21,25):V(23,42,19)).normalize();
  const sun=B.sun=new T.DirectionalLight(gece?0x9db8ff:aksam?0xff9a5e:0xffe2b8,(gece?.42:aksam?1.04:.98)*guc);
  const hemi=B.hemi=new T.HemisphereLight(gece?0x5a7cf0:aksam?0xb79bd8:0xa9c8f5,gece?0x2a2350:kis?0x8f86b8:0x8a8f6e,(gece?.44:.42)*guc);
  sun.castShadow=C.kad()>0; sun.shadow.mapSize.setScalar(C.golgeN||1536); sun.shadow.camera.near=1; scene.add(sun,sun.target,hemi);
  sun.target.position.set(dogu/2,0,D/2); sun.position.copy(sun.target.position).addScaledVector(yon,72);
  const S0=Math.max(dogu,D)*.64+3, ORTA=V(dogu/2,0,D/2), sag=V().crossVectors(V(0,1,0),yon).normalize(), yuk=V().crossVectors(yon,sag), hdf=V(); let gR=0,gx=1e9,gz=1e9;
  /* Gölge haritası yalnızca kameranın gördüğü alanı kaplar: yakında keskin, uzakta geniş. */
  B.golge=(tx,tz,dist,pitch)=>{ if(!sun.castShadow) return false;
    const need=clamp(dist*.268/Math.sin(clamp(pitch,.4,1.4))*1.2+2.5,6.5,S0); let r=S0; for(const k of [7.5,11,16,23]) if(need<=k&&k<S0){ r=k; break; } if(gR&&need<=gR&&gR<=r*1.5) r=gR;
    if(r===gR&&(r>=S0||Math.hypot(tx-gx,tz-gz)<r*.15)) return false;
    if(r>=S0) hdf.copy(ORTA); else hdf.set(tx,0,tz); const px=2*r/sun.shadow.mapSize.x*4, u=Math.round(hdf.dot(sag)/px)*px, v=Math.round(hdf.dot(yuk)/px)*px, w=hdf.dot(yon);
    hdf.set(0,0,0).addScaledVector(sag,u).addScaledVector(yuk,v).addScaledVector(yon,w); sun.target.position.copy(hdf); sun.position.copy(hdf).addScaledVector(yon,72); sun.updateMatrixWorld(); sun.target.updateMatrixWorld();
    const c=sun.shadow.camera; c.left=-r; c.right=r; c.top=r; c.bottom=-r; c.far=72+r*2.2+30; c.updateProjectionMatrix(); sun.shadow.bias=-.00010-.00026*r/S0; sun.shadow.normalBias=.008+.024*r/S0; gR=r; gx=tx; gz=tz; return true; };
  B.golge(dogu/2,D/2,1e3,.8);

  /* --- gökyüzü, sis, rüzgâr, bulut gölgesi --- */
  const gk=aksam?V(-.5,.22,-.75):gece?V(-.5,.42,-.75):V(23,42,19);
  /* ortak ışık değerleri: sahne yeniden kullanılırken başka bir 3B çizim onları değiştirmiş olabilir, klinik geri yükler */
  B.ortam=()=>GX.ortam({gunes:gk,bulut:gece?.15:.34,kar:kis&&C.kampus?1:0,kenar:gece?"#6f9dff":aksam?"#ffd0b0":"#d8ecff",kenarGuc:gece?.5:.35,gece,ruzgar:mevsim==="guz"?1.35:1}); B.ortam();
  const sisR=gece?"#1c2d5c":aksam?"#ffb98a":P.sis; scene.fog=new T.Fog(0xffffff,70,190); B.sis=boru=>{ scene.fog.color.set(sisR); if(boru) scene.fog.color.convertSRGBToLinear(); }; B.sis(true);
  ekle(GX.gok({renk}));

  /* --- ağaç --- */
  const turu=(kind,a)=>{ const q=Math.abs(Math.sin(a*12.9)*43758.5)%1; if(kind==="palmiye") return "palmiye"; if(kis) return kind==="kiraz"||kind==="mese"||!kind? (q<.55?"ciplak":"cam") : "cam"; if(kind==="cam") return "cam"; if(kind==="kiraz") return mevsim==="guz"?"guz2":"kiraz"; return mevsim==="guz"? (q<.55?"guz1":"guz2") : mevsim==="bahar"? (q<.45?"kiraz":"mese") : "mese"; };
  B.agac=(x,z,s,kind,y)=>{ const t=turu(kind,x*1.7+z), v=Math.floor(Math.abs(x*7.3+z*3.1))%3; KORU.push({x,z,y:y||0,s:s*(t==="cam"?.72:t==="palmiye"?.86:.92),tur:t,v,a:(x*3.1+z*1.7)%6.283}); };
  B.agacEkle=(par,x,z,s,kind)=>{ const t=turu(kind,x*1.7+z), m=GX.agac(t,Math.floor(Math.abs(x*7.3+z*3.1)),kis); m.userData.dyn=false; m.position.set(x,0,z); m.scale.setScalar(s*(t==="cam"?.66:.84)); m.rotation.y=x*3.1+z; par.add(m); return m; };

  /* gece hareket eden araçların önüne vuran far ışığı */
  let farM=null; const farG=()=>geo("far",()=>{ const g=new T.PlaneGeometry(2.7,1.7); g.rotateX(-Math.PI/2); g.translate(1.35,0,0); return g; });
  B.far=(g,x)=>{ if(!farM) farM=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,uniforms:{uC:{value:GX.lin("#ffdf9e")}},vertexShader:"varying vec2 q; void main(){ q=vec2(position.x/2.7,position.z/.85); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader:"varying vec2 q; uniform vec3 uC; void main(){ float g=.28+q.x*.72; float a=pow(max(0.,1.-q.x),1.5)*(1.-smoothstep(.2,1.,abs(q.y)/g))*smoothstep(0.,.06,q.x)*.55; gl_FragColor=vec4(uC*a,a);\n#include <encodings_fragment>\n}"});
    const m=new T.Mesh(farG(),farM); m.position.set(x,.075,0); m.renderOrder=3; m.userData.dyn=true; g.add(m); return m; };

  /* --- ada, deniz, fenerler, tekneler --- */
  B.ada=o=>{ o=o||{}; const cx=dogu/2, K=B.kiyi=GX.kiyi(cx,D/2,cx+7.9,D/2+7.9,6.5,.55);
    const A=GX.ada({kiyi:K,suY,gece,cim:P.cim,cim2:P.cim2,kum:P.kum,islak:P.islak,parilti:kis,doku:P.doku,dar:o.iskele?[[o.iskele[0],o.iskele[1],4.6,.36]]:null}); scene.add(A.mesh);
    const FN=[[-16.8,-10.8,1,.4],[dogu+17.4,-11.4,.86,-.5],[dogu*.72,D+18.6,.74,2.4]], KY=[[-13.8,D*.62,1.0],[dogu+13.6,D*.5,1.15],[dogu*.3,D+14.6,1.0],[dogu*.62,-14.4,1.05],[-12.6,D+10.6,.9]];
    const TP=[[-36.6,D+4.1,0],[W+36.6,D+4.1,Math.PI]], R={x0:-48,z0:-28,bx:Math.max(dogu,W)+96,bz:D+56};
    const H=GX.kiyiHaritasi(A.ring,Object.assign({n:mob?160:200,on:K.sd,ek:FN.map(f=>[f[0],f[1],2.75*f[2]]).concat(KY,TP.map(t=>[t[0],t[1],8.0]))},R));
    const su=B.su=GX.su(Object.assign({renk,harita:H,cx,cz:D/2,suY,gunesGuc:gece?.8:1},R)); scene.add(su);
    const KL=new GX.Kalem(kis); FN.forEach(f=>fenerYaz(KL,T,geo,f[0],f[1],f[2],f[3],gece)); const kaya=geo("kaya",()=>null), r=GX.tohum(23);
    KY.forEach(([x,z,b],i)=>{ KL.yer(x,suY,z,i*1.3,1); for(let j=0;j<5;j++){ const q=j*1.35+i,u=j?b*.62:0,h=b*(j?.42:.74); KL.ciz(kaya,j%2?"#a3a39b":"#c6b29c",[Math.cos(q)*u,h*.18,Math.sin(q)*u],[h*1.1,h,h],[j*.7,q,i],{duz:true}); } });
    for(let i=0;i<26;i++){ const e=K.kenar[Math.floor(r()*K.kenar.length)],u=1.6+r()*1.9,x=e[0]+e[2]*u,z=e[1]+e[3]*u; if(z>D+1&&z<D+7.4) continue; if(o.iskele&&Math.abs(x-o.iskele[0])<4&&z<0) continue; KL.yer(x,-.5-(u-1.6)*.14,z,r()*6,1); const h=.12+r()*.2; KL.ciz(kaya,i%2?"#c9b9a2":"#a9a79d",[0,h*.2,0],[h*1.3,h*.8,h],[r(),r()*6,0],{duz:true,kar:kis&&u<2.4}); }
    TP.forEach(([x,z,a],i)=>{ tepe(KL,T,geo,x,z,a,gece,kis); [[-3.4,3.6],[-5.2,1.2],[.6,4.3],[3.2,4.1],[2.9,-4.4],[-1.4,-4.6],[-4.4,-3.2],[-.6,.2]].forEach(([u,v],j)=>{ const c=Math.cos(a),y=suY+.05+3.9*Math.sqrt(Math.max(.04,1-(u/6.9)**2-(v/6.5)**2)); B.agac(x+u*c,z+v*c,.95+.18*((j+i)%3),j%3===0?"cam":"mese",y-.12); }); if(gece) hale.push([x+7.1*Math.cos(a),suY+2.5,z-2.5,1.5,"#ffcf7a"],[x+7.1*Math.cos(a),suY+2.5,z+2.5,1.5,"#ffcf7a"]); });
    const km=KL.bitir(); km.name="fenerler"; km.userData.dyn=true; scene.add(km);
    if(gece||aksam) FN.forEach((f,i)=>{ hale.push([f[0],suY+6.44*f[2],f[1],3.4*f[2],"#ffcf7a"]); if(gece&&i<2){ const hz=huzme(T,GX); hz.position.set(f[0],suY+6.44*f[2],f[1]); hz.scale.setScalar(f[2]); scene.add(hz); TIK.push(dt=>{ hz.rotation.y+=dt*.42*(i?-1:1); }); } });
    // yelkenliler: rüzgârla yatan, dalgada salınan, köpük bırakan tekneler
    [["#ff8866",-27,3,7,9,104,0],["#ffbd4d",15,-25,12,4,128,2.1],["#f97e67",dogu+29,5,7,10,112,4],["#36b7c4",13,D+27.5,14,5,140,1.2]].slice(0,mob&&C.kad()<2?3:4).forEach(([c,mx,mz,rx,rz,sure,ev],i)=>{ const G=new T.Group(), y=yelkenli(T,GX,geo,c,gece), iz=kopukIzi(T,GX,gece,3.4,.95); G.userData.dyn=true; iz.position.set(-1.05,.02,0); G.add(y,iz); scene.add(G); let t=ev/6.283*sure; const koy=()=>{ const a=t/sure*6.283,x=mx+Math.cos(a)*rx,z=mz+Math.sin(a)*rz; G.position.set(x,suY,z); G.rotation.y=Math.atan2(-Math.cos(a)*rz,-Math.sin(a)*rx); y.position.y=Math.sin(t*1.3+ev)*.035; y.rotation.set(.10+Math.sin(t*.9+ev)*.045,0,Math.sin(t*1.1+ev)*.03); }; koy(); if(!sakin) TIK.push(dt=>{ t+=dt; koy(); }); });
    if(!gece||mevsim==="yaz") ekle(GX.martilar({cx,cz:D/2,yay:40,n:mob?7:11,gece}));
    if(!gece){ const N=GX.yunuslar(scene,{suY,n:3,yer:()=>{ const q=Math.floor(Math.random()*3), a=Math.random()*.5-.25; return q===0?[8+Math.random()*(dogu-14),-16.5-Math.random()*4,a+Math.PI]:q===1?[8+Math.random()*(dogu-20),D+16.5+Math.random()*3,a]:[dogu+15.5+Math.random()*3,2+Math.random()*(D-8),a+Math.PI/2]; },sicrat:(x,y,z)=>{ if(B.pat) B.pat.at("toz",x,y,z,{n:14,renk:["#eafcff","#ffffff"],boy:.32,guc:1.3,omur:.9}); }}); TIK.push(dt=>N.tik(dt)); }
    if(!sakin&&!gece){ const b=balonModeli(T,GX,geo), G=new T.Group(); b.scale.setScalar(1.28); G.add(b); G.userData.dyn=true; scene.add(G); let t=36; const koy=()=>{ const a=t*.021; G.position.set(cx+Math.cos(a)*(dogu/2+12.5),9.6+Math.sin(t*.31)*.7,D/2+Math.sin(a)*(D/2+13.5)); G.rotation.set(Math.sin(t*.4)*.03,t*.05,Math.sin(t*.33)*.035); }; koy(); TIK.push(dt=>{ t+=dt; koy(); }); }
    if((mevsim==="yaz"||mevsim==="bahar")){ const L=[]; for(let i=0;i<5;i++) L.push([3+i*4.3,-.36,D+9.5+Math.sin(i)*.25,.2*Math.sin(i*3),i]); for(let i=0;i<4;i++) L.push([dogu+9.5,-.36,3+i*4.6,1.2+.2*i,i+1]); for(let i=0;i<3;i++) L.push([-9.5,-.36,5+i*5.4,-1.4+.2*i,i+2]); if(mevsim==="yaz") scene.add(GX.kumsal(L)); [[-8.9,2.4],[-9.1,16],[dogu+9.2,21.5],[dogu+8.9,.6],[dogu*.52,D+9.2],[dogu*.9,D+8.8],[9.6,-9.1],[dogu*.8,-9.3]].forEach(([x,z],i)=>B.agac(x,z,1.25+.18*(i%3),"palmiye",-.34)); }
    return K; };

  /* --- bitki örtüsü: yasak(x,z) dolu alanları bildirir --- */
  B.bitki=yasak=>{ const K=B.kiyi, kad=C.kad(); if(KORU.length) scene.add(GX.koru(KORU,kis)); if(!K) return;
    const bos=(x,z)=>K.ic(x,z,.5)&&!yasak(x,z), rast=q=>[K.cx+(q()*2-1)*(K.hx-.4),K.cz+(q()*2-1)*(K.hz-.4)];
    const n=kis? 380 : kad>=3? 4200 : kad===2? (mob?2600:3400) : kad===1? 1300 : 450;
    const c=GX.cim({n,yer:q=>{ const p=rast(q); return bos(p[0],p[1])?p:null; },c1:P.ot1,c2:P.ot2,kar:kis,boy:kis?.7:1}); if(c) scene.add(c);
    if(!kis&&mevsim!=="guz"||mevsim==="guz"&&kad>=2){ const r=GX.tohum(37), M=[]; let den=0; while(M.length<(mevsim==="bahar"?34:24)&&den++<400){ const p=rast(r); if(bos(p[0],p[1])&&bos(p[0]+.7,p[1])&&bos(p[0],p[1]+.7)) M.push(p); }
      if(M.length){ let k=0; const f=GX.cicek({n:M.length*(kad>=2?11:6),yer:q=>{ const m=M[k++%M.length],a=q()*6.283,u=Math.sqrt(q())*.85,x=m[0]+Math.cos(a)*u,z=m[1]+Math.sin(a)*u; return bos(x,z)?[x,z]:null; },renkler:mevsim==="guz"?["#ffb03a","#ff7a4d","#ffe08a"]:mevsim==="bahar"?["#ff6f91","#ffffff","#ffd166","#c59bff","#ff9ac0"]:null}); if(f) scene.add(f);
        if(!gece&&mevsim!=="guz"&&!sakin) ekle(kelebekler(T,GX,M.filter((_,i)=>i%2===0).slice(0,mob?9:14).map(p=>[p[0],0,p[1]]))); } } };

  /* --- hava --- */
  B.hava=()=>{ if(sakin) return; const tur=kis?"kar":gece?"atesbocegi":mevsim==="guz"?"yaprak":mevsim==="bahar"?"tac":"polen", kad=C.kad(); ekle(GX.hava(tur,{yogun:kad>=2?1:kad===1?.7:.45})); };

  /* --- mevsim süsleri: yer(gen,der) boş bir köşe döndürür --- */
  B.sus=o=>{ o=o||{}; const yeni=GX.yilbasiMi(); let p;
    if(yeni&&(p=o.yer(3,3))){ const a=GX.yilbasiAgaci({s:1.05,gece}); a.position.set(p[0],0,p[1]); ekle(a); leke.push([p[0],.05,p[1],2.6,"#ffcf8a",gece?.6:.12]); }
    if(kis&&(p=o.yer(2,2))){ const k=GX.kardanAdam(1.15); k.position.set(p[0],0,p[1]); k.rotation.y=.4; k.userData.dyn=true; scene.add(k); }
    if(mevsim==="guz"&&(p=o.yer(2,2))){ const K=new GX.Kalem(false); [[0,0,.34],[.52,.22,.25],[-.46,.3,.21],[.12,.56,.17]].forEach(([x,z,s],i)=>{ for(let j=0;j<7;j++){ const a=j/7*6.283; K.kure(j%2?"#f08a2c":"#e67a1f",s*.46,s*.74,s*.46,x+Math.cos(a)*s*.5,s*.66,z+Math.sin(a)*s*.5,{pur:.55}); } K.sil("#5f7a34",s*.09,s*.34,x,s*1.24,z,[.18*(i%2?1:-1),0,.12]); }); K.yumusak("#e2b65a",.95,.46,.6,-.1,0,-.62,[0,.2,0],{yari:.1}); const m=K.bitir(); m.position.set(p[0],0,p[1]); m.userData.dyn=true; scene.add(m); }
    if(yeni&&o.cit&&o.cit.length){ const RK=["#ff4d5e","#ffd34d","#4dc9ff","#ff8ad8","#7dff9b"], L=[]; let k=0; for(const [ax,az,bx,bz,y] of o.cit){ const u=Math.hypot(bx-ax,bz-az),n=Math.floor(u/.72); for(let i=0;i<=n;i++){ const t=i/Math.max(1,n),s=Math.abs(((t*u/1.5)%1)-.5)*2; L.push([ax+(bx-ax)*t,y-.07+.12*s,az+(bz-az)*t,.24,RK[k++%5]]); } } ekle(GX.haleler(L,{guc:gece?1:.6,kirp:1})); } };

  /* --- gece ışıkları: bütün haleler ve yer lekeleri tek çizimde --- */
  B.isiklar=()=>{ if(hale.length) ekle(GX.haleler(hale,{guc:gece?.6:.34})); if(leke.length) ekle(GX.lekeler(leke)); B.pat=GX.patlatici(scene); };

  /* --- kutlamalar --- */
  B.kutla=(tur,x,y,z,k)=>{ const p=B.pat; if(!p) return; k=k||1; const t=y-.05;
    if(tur==="para") p.at("jeton",x,y,z,{n:Math.round(7*k),guc:.75,yuk:3.1,boy:.2,omur:1.05,taban:0});
    else if(tur==="kasa"){ p.at("jeton",x,y,z,{n:Math.round(26*k),guc:1.5,yuk:5.2,boy:.3,omur:1.5,dag:.35}); p.at("yildiz",x,y,z,{n:8,guc:1.3,yuk:4.6,boy:.3,omur:1.3}); }
    else if(tur==="mutlu"){ p.at("kalp",x,y,z,{n:Math.round(4*k),guc:.35,yuk:1.5,boy:.2,omur:1.35,dag:.4}); }
    else if(tur==="yildiz"){ p.at("yildiz",x,y,z,{n:Math.round(9*k),guc:1.1,yuk:3.6,boy:.26,omur:1.25}); }
    else if(tur==="yeni"){ p.at("toz",x,t,z,{n:22,guc:2.0,boy:.5,omur:1.2,yay:1.6}); p.at("konfeti",x,y+.6,z,{n:70,guc:2.6,yuk:6.2,boy:.26,omur:2.8,dag:.3}); p.at("yildiz",x,y+.4,z,{n:12,guc:2.1,yuk:5.4,boy:.36,omur:1.6}); }
    else if(tur==="toz") p.at("toz",x,t,z,{n:Math.round(10*k),guc:.9,boy:.3,omur:.8}); };

  B.kare=(dt,st,yp)=>{ GX.zaman(dt); for(let i=0;i<TK.length;i++) TK[i].userData.tik(st.tx,st.tz,yp); for(let i=0;i<TIK.length;i++) TIK[i](dt); if(B.pat) B.pat.tik(dt); };
  B.uzaklik=d=>{ if(B.su) B.su.material.uniforms.uSis.value.set(d+70,d+230); };
  return B;
}
window.TEPSI_SAHNE={surum:1,kur,PAL,modeller:{onbellek,fenerYaz,yelkenli,kopukIzi,balonModeli,kelebekler,huzme}};
})();
