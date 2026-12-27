/* TEPSİ · oda içleri 3: muayene (op1), ekip odası (rest), kabul ve bekleme (reception).
   Sözleşme: calisma/tasarim/05-sozlesme-odalar.md. Yerel ölçüler kutucuktur; zemin y=0, duvar grubunda y dünya yüksekliğidir. */
(function(){ "use strict";
if(!window.TEPSI_ODA) return;
const PI=Math.PI, tanim=window.TEPSI_ODA.tanim;

/* ------------------------------ ortak küçük parçalar ------------------------------ */
/* yumuşak köşeli kutu, y ORTA nokta (108 üçgen) */
function yu(A,p,c,x,y,z,w,h,d,r){
  r=Math.min(r==null?.03:r,w*.49,h*.49,d*.49); const T=A.T, q=v=>Math.round(v*200)/200, W=q(w), H=q(h), D=q(d); r=Math.min(q(r)||.005,W*.49,H*.49,D*.49);
  const geo=A.GK(["o3yu",W,H,D,r].join("|"),()=>{ const s=3, b=new T.BoxGeometry(W,H,D,s,s,s), P=b.attributes.position, N=b.attributes.normal, v=new T.Vector3(), k=new T.Vector3();
    for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P,i); [["x",W],["y",H],["z",D]].forEach(e=>{ const a=Math.round(v[e[0]]/e[1]*s*2); k[e[0]]=Math.sign(a)*(e[1]/2-r); v[e[0]]=Math.sign(a)*(Math.abs(a)-1)/(s-1); });
      v.normalize(); N.setXYZ(i,v.x,v.y,v.z); v.multiplyScalar(r).add(k); P.setXYZ(i,v.x,v.y,v.z); } return b; });
  return A.mk(geo,typeof c==="string"?A.M(c):c,1,1,1,x,y,z,p); }
/* iki nokta arası çubuk */
function cub(A,p,c,a,b,r,n){ const T=A.T, v=new T.Vector3(a[0],a[1],a[2]), d=new T.Vector3(b[0],b[1],b[2]).sub(v), L=d.length(); v.addScaledVector(d,.5);
  const m=A.mk(A.GK("o3cub"+(n||8),()=>new T.CylinderGeometry(1,1,1,n||8)),typeof c==="string"?A.M(c):c,r,L,r,v.x,v.y,v.z,p); m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()); return m; }
/* az üçgenli küre */
function top3(A,p,c,x,y,z,r,sy,sz){ const s=r<.036?[5,4]:r<.09?[8,5]:r<.2?[10,6]:[14,9]; return A.mk(A.GK("o3top"+s[0],()=>new A.T.SphereGeometry(1,s[0],s[1])),typeof c==="string"?A.M(c):c,r,r*(sy||1),r*(sz||1),x,y,z,p); }
/* yuvarlak köşeli düz levha: x,y düzleminde, +z'ye doğru d kalınlığında; y ORTA */
function levha(A,p,c,x,y,z,w,h,d,r){ const T=A.T; r=Math.min(r,w/2-.001,h/2-.001); const f=v=>v.toFixed(3);
  const geo=A.GK(["o3lev",f(w),f(h),f(d),f(r)].join("|"),()=>{ const s=new T.Shape(), a=w/2-r, b=h/2-r; s.absarc(a,b,r,0,PI/2,false); s.absarc(-a,b,r,PI/2,PI,false); s.absarc(-a,-b,r,PI,PI*1.5,false); s.absarc(a,-b,r,PI*1.5,PI*2,false); s.closePath(); return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:r>.2?9:5}); });
  return A.mk(geo,typeof c==="string"?A.M(c):c,1,1,1,x,y,z,p); }
/* yuvarlak köşeli çerçeve (içi boş) */
function cerceve(A,p,c,x,y,z,w,h,d,r,k){ const T=A.T, f=v=>v.toFixed(3);
  const geo=A.GK(["o3cer",f(w),f(h),f(d),f(r),f(k)].join("|"),()=>{ const yol=(S,W,H,R)=>{ const a=W/2-R,b=H/2-R; S.absarc(a,b,R,0,PI/2,false); S.absarc(-a,b,R,PI/2,PI,false); S.absarc(-a,-b,R,PI,PI*1.5,false); S.absarc(a,-b,R,PI*1.5,PI*2,false); S.closePath(); return S; };
    const s=yol(new T.Shape(),w,h,Math.min(r,w/2-.001,h/2-.001)); s.holes.push(yol(new T.Path(),w-2*k,h-2*k,Math.max(.01,Math.min(r,w/2-.001,h/2-.001)-k))); return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:r>.2?9:5}); });
  return A.mk(geo,typeof c==="string"?A.M(c):c,1,1,1,x,y,z,p); }
/* yüzü +z'ye bakan daire */
function pul(A,p,c,x,y,z,r,d){ const m=A.mk(A.GK("o3pul",()=>{ const g=new A.T.CylinderGeometry(1,1,1,18); g.rotateX(PI/2); return g; }),typeof c==="string"?A.M(c):c,r,r,d||.02,x,y,z+(d||.02)/2,p); return m; }
function halka(A,p,c,x,y,z,r,k,yay,seg){ const m=A.mk(A.GK(["o3hal",r,k,yay||0,seg||0].join("|"),()=>new A.T.TorusGeometry(r,k,k<.02?4:6,seg||22,yay||PI*2)),typeof c==="string"?A.M(c):c,1,1,1,x,y,z,p); return m; }
/* 2B diş (azı) biçimi: logo ve pano için */
function disSekil(T,s){ const S=new T.Shape(), m=(f,a)=>S[f].apply(S,a.map(v=>v*s)); m("moveTo",[-.34,.18]); m("bezierCurveTo",[-.4,.5,-.12,.54,0,.4]); m("bezierCurveTo",[.12,.54,.4,.5,.34,.18]); m("bezierCurveTo",[.32,-.1,.27,-.44,.16,-.48]); m("bezierCurveTo",[.07,-.5,.07,-.2,0,-.19]); m("bezierCurveTo",[-.07,-.2,-.07,-.5,-.16,-.48]); m("bezierCurveTo",[-.27,-.44,-.32,-.1,-.34,.18]); return S; }
function disLevha(A,p,c,x,y,z,s,d){ return A.mk(A.GK("o3dis|"+s+"|"+d,()=>new A.T.ExtrudeGeometry(disSekil(A.T,s),{depth:d,bevelEnabled:true,bevelThickness:d*.3,bevelSize:s*.03,bevelSegments:1,curveSegments:7})),typeof c==="string"?A.M(c):c,1,1,1,x,y,z,p); }
/* üç boyutlu güler yüzlü azı dişi, y=0 kök ucu; boy yaklaşık 1,05*s. Yüz +z */
function dis3(A,p,s,renk){ const T=A.T, g=new T.Group(); g.scale.setScalar(s); p.add(g); const m=renk||A.M("#fffdf6",{roughness:.22});
  const pr=[[0,.3],[.24,.3],[.35,.36],[.415,.5],[.43,.66],[.405,.82],[.33,.92],[.2,.95],[0,.93]].map(q=>new T.Vector2(q[0],q[1]));
  const t=A.mk(A.GK("o3dis3",()=>new T.LatheGeometry(pr,14)),m,1,1,.84,0,0,0,g); t.castShadow=true;
  [[-.19,-.14],[.19,-.14],[-.19,.14],[.19,.14]].forEach(q=>top3(A,g,m,q[0],.89,q[1],.19,.42));
  [-1,1].forEach(k=>{ const r=A.mk(A.GK("o3kok",()=>new T.CylinderGeometry(.19,.085,.42,10)),m,1,1,1,k*.2,.2,0,g); r.rotation.z=k*.13; });
  const I=A.M("#1d3557",{roughness:.35}), bey=A.M("#ffffff",{roughness:.3}); [-1,1].forEach(k=>{ top3(A,g,I,k*.15,.7,.335,.062,1.35,.5); top3(A,g,bey,k*.15+.02,.735,.362,.021); top3(A,g,"#ff9fb0",k*.26,.575,.29,.05,.75,.45); });
  const b=halka(A,g,I,0,.6,.345,.085,.017,PI,7); b.rotation.z=PI; return g; }
/* tuval ve ekran ağı */
function ekran(A,w,h,px,py){ const T=A.T, c=document.createElement("canvas"); c.width=px; c.height=py; const tx=new T.CanvasTexture(c); tx.encoding=T.sRGBEncoding; tx.minFilter=T.LinearFilter; tx.generateMipmaps=false;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,toneMapped:false})); m.userData.kendi=true; return {m,x:c.getContext("2d"),W:px,H:py,yaz:()=>{ tx.needsUpdate=true; }}; }
const kapiVar=(r,yon,k)=>(r.doors&&r.doors.length?r.doors:r.door?[r.door]:[]).some(d=>d.side===yon&&d.k===k);
/* bir duvarın kapısız en uzun parçası: [başlangıç, uzunluk] (oda köşesinden) */
function bosDuvar(r,yon){ const L=(yon==="n"||yon==="s")?r.w:r.d; let e=[0,0]; for(let i=0;i<L;){ if(kapiVar(r,yon,i)){ i++; continue; } let j=i; while(j<L&&!kapiVar(r,yon,j)) j++; if(j-i>e[1]) e=[i,j-i]; i=j; } return e; }
/* oda içindeki bu kutucuğa güvenli uzaklık: kapılar */
const kapiUzak=(X,q)=>X.kapilar.reduce((a,d)=>Math.min(a,Math.abs(d.x-q[0])+Math.abs(d.y-q[1])),99);
const koltukUzak=(X,q)=>X.koltuk.reduce((a,k)=>Math.min(a,Math.hypot(k.x-(q[0]+.5-X.r.x),k.z-(q[1]+.5-X.r.y))),99);
const ortulu=(X,q)=>X.kapilar.some(d=>{ const s=d.side, x=(d.x+.5+(s==="e"?.5:s==="w"?-.5:0))-(q[0]+.5), z=(d.y+.5+(s==="s"?.5:s==="n"?-.5:0))-(q[1]+.5), u=x*.573+z*.82, v=Math.abs(x*.82-z*.573); return u>.2&&u<3&&v<.95; })?6:0;
/* odada o an duran eşyanın kutuları (oda yerelinde [x0,x1,z0,z1]); oyun.js'in koyduğu mobilya da sayılır */
function engelBul(A,r){ const T=A.T, L=[], k=new T.Box3(), kok=[]; A.scene.children.forEach(o=>{ if(o.isGroup&&!(o.name&&o.name.indexOf("oda:")===0)&&o.position.x>r.x&&o.position.x<r.x+r.w&&o.position.z>r.y&&o.position.z<r.y+r.d) kok.push(o); });
  kok.forEach(o=>{ o.updateMatrixWorld(true); o.traverse(m=>{ if(!m.isMesh||!m.geometry||m.material&&m.material.transparent&&m.material.opacity<.05) return; if(!m.geometry.boundingBox) m.geometry.computeBoundingBox(); k.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); if(k.max.y<.2||k.min.y>1.7) return; if(k.max.x-k.min.x>2.2&&k.max.z-k.min.z>2.2) return; L.push([k.min.x-r.x,k.max.x-r.x,k.min.z-r.y,k.max.z-r.y]); }); }); return L; }
/* x,z ortalı, rot dönüşlü yerel dikdörtgenin (a0..a1, b0..b1) eşyayla örtüştüğü alan */
function ortusme(L,x,z,rot,a0,a1,b0,b1){ const c=Math.cos(rot),s=Math.sin(rot), X=[],Z=[]; [[a0,b0],[a1,b0],[a0,b1],[a1,b1]].forEach(q=>{ X.push(x+q[0]*c+q[1]*s); Z.push(z-q[0]*s+q[1]*c); }); const x0=Math.min.apply(0,X),x1=Math.max.apply(0,X),z0=Math.min.apply(0,Z),z1=Math.max.apply(0,Z); let t=0; L.forEach(k=>{ const u=Math.min(x1,k[1])-Math.max(x0,k[0]), v=Math.min(z1,k[3])-Math.max(z0,k[2]); if(u>.015&&v>.015) t+=u*v; }); return t; }
const BAK=.61; /* varsayılan kamera yönü */
const kenar=(X,q)=>{ const x=q[0]-X.r.x,y=q[1]-X.r.y; return {n:y===0,w:x===0,s:y===X.r.d-1,e:x===X.r.w-1,x,y}; };
const yolCiz=(c,x,y,w,h,r)=>{ r=Math.min(r,w/2,h/2); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); };
const bulut=(A,g,x,y,z,s,c)=>{ [[-.2,0,.13],[0,.06,.19],[.21,.01,.14],[.05,-.05,.15]].forEach((q,i)=>pul(A,g,c||"#ffffff",x+q[0]*s,y+q[1]*s,z+i*.004,q[2]*s,.03)); };

/* ================================================================================== */
/* MUAYENE ODASI: açık nane, bulutlu çocuk köşesi, büyük ağız içi ekranı, dişli maskot */
/* ================================================================================== */
const NANE="#d9f5e8", NANE2="#8fdcc4", TEAL="#1fa58f", KREM="#fffaf0", GUNES="#ffc94d", MERCAN="#ff8a70", GOK="#8ed6f6";
/* kuzey duvarının paylaşımı: çocuk panosu sağda, ekran solda */
function op1Plan(r){ const b=bosDuvar(r,"n"), n=b[1], cocuk=n>=6?2.75:n>=4?1.72:n>=3?1.1:0; const sol=n-cocuk; return {i:b[0],n,cocuk,ekranX:b[0]+Math.min(sol/2+.05,1.45),sol}; }
/* birim seviyesine göre ekran: [en, boy, y orta] */
const EKR=[null,[.66,.46,1.8],[.86,.56,1.82],[1.14,.7,1.87],[1.14,.7,1.87],[1.3,.78,1.89]];
const BALON=[["#ff6b6b",0,1.92,0],["#5a9df0",-.15,1.78,.06],["#ffcf3f",.15,1.8,-.05]];
const opLv=X=>Math.max(X.adet("unit")?X.seviye("unit"):1,X.seviye("starter")||1);

tanim("op1",{
  duvar(v,A){ const g=v.g,n=v.n,B=A.B; B(g,n+.016,2.47,.112,NANE,0,.12,-.042); B(g,n+.05,.11,.17,KREM,0,2.55,-.04); B(g,n+.02,.035,.05,TEAL,0,2.5,.03);
    /* alt bant: iri beyaz karolar */
    B(g,n,.82,.02,"#a9dcca",0,.12,.014); const m=Math.max(1,Math.round(n/.5)), w=n/m; for(let i=0;i<m;i++) for(let k=0;k<3;k++) B(g,w-.03,.235,.02,(i+k)%5===2?NANE2:"#ffffff",-n/2+w*(i+.5),.16+k*.262,.026);
    yu(A,g,TEAL,0,.965,.04,n,.06,.1,.028);
    if(v.yon==="n"){ const p=op1Plan(v.r), sol=v.g.position.x-v.r.x-n/2; if(Math.abs(sol-p.i)<.01&&p.cocuk){ const cx=n/2-p.cocuk/2-.02, W=p.cocuk-.12, k=p.cocuk>2?1:p.cocuk>1.5?.74:.5;
        /* gökkuşağı duvarı */
        levha(A,g,GOK,cx,1.76,.014,W,1.42,.03,.2);
        for(let i=0;i<Math.ceil(W/.34);i++) pul(A,g,"#bdeafb",cx-W/2+.17+i*(W-.34)/Math.max(1,Math.ceil(W/.34)-1),1.12+(i%2)*.05,.03,.17,.02);
        [["#ff7b6b",.62],["#ffc34a",.53],["#6fcf7c",.44],["#5a9df0",.35]].forEach(e=>halka(A,g,e[0],cx-.06*k,1.28,.06,+(e[1]*k*1.12).toFixed(3),.05*k,PI,16));
        bulut(A,g,cx-.68*k,1.27,.075,1.05*k); bulut(A,g,cx+.6*k,1.25,.075,1.15*k);
        if(k>.6){ pul(A,g,GUNES,cx+W/2-.3*k-.05,2.18,.05,.17*k,.04); for(let a=0;a<10;a++) cub(A,g,"#ffd97a",[cx+W/2-.3*k-.05+Math.cos(a*PI/5)*.2*k,2.18+Math.sin(a*PI/5)*.2*k,.055],[cx+W/2-.3*k-.05+Math.cos(a*PI/5)*.27*k,2.18+Math.sin(a*PI/5)*.27*k,.055],.014,5); }
        if(k===1){ bulut(A,g,cx-.95,2.15,.05,.7); /* zürafa boy ölçer */ const zx=cx-W/2+.2, S="#ffcf5e", L="#c9803a"; cub(A,g,S,[zx,.98,.07],[zx,1.95,.07],.06,8); yu(A,g,S,zx+.08,2.04,.08,.26,.15,.1,.05); [-.03,.05].forEach(d=>{ cub(A,g,L,[zx+d,2.1,.08],[zx+d,2.2,.08],.012,5); top3(A,g,L,zx+d,2.21,.08,.022); }); top3(A,g,"#1d3557",zx+.1,2.07,.135,.016); for(let i=0;i<7;i++) B(g,i%2?.05:.09,.014,.012,L,zx+.0,1.06+i*.125,.125); } }
      else if(n>=2) op1Pencere(A,g,0,Math.min(1.5,n-.7));
      if(Math.abs(sol-p.i)<.01&&p.sol>3.6) op1Pencere(A,g,-n/2+p.sol-.72,.98); }
    else if(v.yon==="w"||v.yon==="s"||v.yon==="e"){ /* tezgâhın üstündeki duvar: gülüş panosu */
      const cx=0; if(n>=1.6&&n<3) op1Pencere(A,g,0,Math.min(1.2,n-.7)); if(n>=3){ levha(A,g,"#c3eedd",cx,2.13,.014,Math.min(2.5,n-.6),.56,.02,.28); const k=Math.min(2.5,n-.6)/2.5; ["M","","","",""].forEach((q,i)=>disLevha(A,g,i===2?A.M("#fffef8",{roughness:.3}):"#ffffff",cx+(i-2)*.44*k,2.13-Math.abs(i-2)*-.03,.036,i===2?.44:.34,.03));
        [[-.055,.045],[.055,.045]].forEach(q=>pul(A,g,"#1d3557",cx+q[0],2.19,.07,.018,.014)); const s=halka(A,g,"#1d3557",cx,2.16,.078,.045,.01,PI,8); s.rotation.z=PI; } }
  },
  zemin(c,W,H,o){ const s=o.secili, k=Math.min(W,H);
    if(!s){ c.fillStyle="#e9f7f1"; c.fillRect(0,0,W,H); /* iri yumuşak damalar */
      const nx=Math.round(W), ny=Math.round(H), a=W/nx, b=H/ny; for(let i=0;i<nx;i++) for(let j=0;j<ny;j++){ c.fillStyle=(i+j)%2?"#f8fdfa":"#d3efe4"; yolCiz(c,i*a+.025,j*b+.025,a-.05,b-.05,.13); c.fill(); }
      for(let i=1;i<nx;i++) for(let j=1;j<ny;j++) if((i+j)%2){ c.fillStyle="#9adcc9"; c.beginPath(); c.arc(i*a,j*b,.045,0,7); c.fill(); } }
    c.globalAlpha=s?.4:1; c.lineWidth=.13; c.strokeStyle="#5cc4ad"; yolCiz(c,.1,.1,W-.2,H-.2,.22); c.stroke(); c.lineWidth=.03; c.strokeStyle="#fffdf3"; yolCiz(c,.2,.2,W-.4,H-.4,.16); c.stroke();
    /* kapıdan içeri küçük adımlar */
    const r=o.r, d=(r.doors&&r.doors[0])||r.door; if(d){ let x=d.x-r.x+.5,y=d.y-r.y+.5; const hx=W/2-x,hy=H/2-y,L=Math.hypot(hx,hy)||1,ux=hx/L,uy=hy/L; c.fillStyle=TEAL; for(let i=0;i<Math.min(6,L/.3);i++){ const t=.18+i*.3, e=i%2?.1:-.1; c.globalAlpha=(s?.25:.5)-i*.03; c.save(); c.translate(x+ux*t-uy*e,y+uy*t+ux*e); c.rotate(Math.atan2(uy,ux)); c.beginPath(); c.ellipse(0,0,.085,.05,0,0,7); c.fill(); c.beginPath(); c.arc(-.1,0,.035,0,7); c.fill(); c.restore(); } } c.globalAlpha=1; },
  tezgah:{ust:false,kit:false,govde(g,len,A){ const B=A.B,Cy=A.Cy,n=Math.max(1,Math.round(len/.62)),w=len/n;
    B(g,len-.06,.1,.4,"#1b6f68",0,0,-.03); yu(A,g,"#ffffff",0,.39,-.02,len,.6,.44,.04); yu(A,g,"#f0c98d",0,.725,0,len+.02,.07,.51,.03);
    for(let i=0;i<n;i++){ const x=-len/2+w*(i+.5), c=[NANE2,"#ffffff","#ffd98a","#ffffff"][i%4], c2=["#ffffff",NANE2,"#ffffff","#ffb8a6"][i%4]; levha(A,g,i%2?"#d9f1e8":c,x,.53,.2,w-.05,.24,.03,.06); levha(A,g,c2==="#ffffff"?"#eaf6f1":c2,x,.25,.2,w-.05,.27,.03,.06); [.53,.25].forEach(y=>yu(A,g,"#f0b45e",x,y+.05,.245,.16,.035,.03,.014)); }
    /* evye ve musluk */
    const sx=len/2-.55; if(len>=2){ yu(A,g,"#cfe3e6",sx,.755,.02,.46,.03,.32,.014); yu(A,g,"#8fb6bd",sx,.765,.02,.36,.02,.22,.009); cub(A,g,"#dfe9ec",[sx,.76,-.17],[sx,1.0,-.17],.018); cub(A,g,"#dfe9ec",[sx,1.0,-.17],[sx,1.0,-.03],.018); top3(A,g,TEAL,sx+.09,.8,-.17,.03); Cy(g,.04,.13,MERCAN,sx+.32,.76,-.12); B(g,.02,.05,.02,"#ffffff",sx+.32,.89,-.12); }
    /* eldiven kutuları, diş modeli, dolgu renk anahtarı */
    [["#7cc4ff",0],["#c7a6ff",.15],["#ff9fc0",.3]].forEach(q=>{ yu(A,g,"#ffffff",-len/2+.26+q[1],.85,-.13,.135,.18,.11,.02); levha(A,g,q[0],-len/2+.26+q[1],.86,-.076,.1,.08,.006,.03); });
    yu(A,g,"#ffd53d",-len/2+.17,.835,.12,.13,.15,.12,.03); B(g,.1,.016,.09,"#e5484d",-len/2+.17,.91,.12);
    if(len>=3){ const x=0; [[0,"#f7a3a0"]].forEach(q=>{ yu(A,g,q[1],x,.79,.0,.34,.07,.22,.03); for(let i=0;i<5;i++) yu(A,g,"#fffdf4",x-.12+i*.06,.85,.05-Math.abs(i-2)*.02,.05,.07,.06,.02); });
      yu(A,g,"#4aa8c9",x+.42,.8,-.1,.2,.09,.16,.02); for(let i=0;i<5;i++) B(g,.024,.08,.012,["#fff8e6","#fbeccb","#f3dfb4","#ead09a","#dfc184"][i],x+.36+i*.03,.84,-.08); }
    /* üst raf: yuvarlak uçlu, kavanozlar ve oyuncaklar */
    const raf=(x,L,y)=>{ yu(A,g,"#f0c98d",x,y,-.14,L,.045,.24,.02); [-1,1].forEach(s=>B(g,.03,.1,.16,TEAL,x+s*(L/2-.18),y-.11,-.17)); }; const RL=len>=4?len*.42:len-.5, rx=len>=4?[-len/2+.3+RL/2,len/2-.3-RL/2]:[0];
    rx.forEach((x,ri)=>{ raf(x,RL,1.42); const N=Math.floor((RL-.1)/.19); for(let i=0;i<N;i++){ const xx=x-RL/2+.14+i*(RL-.28)/Math.max(1,N-1), t=(i+ri*2)%6; if(t===0){ Cy(g,.055,.14,"#bfe9f7",xx,1.445,-.13); Cy(g,.058,.025,MERCAN,xx,1.585,-.13); } else if(t===1) yu(A,g,TEAL,xx,1.54,-.14,.07,.19,.15,.012); else if(t===2) yu(A,g,GUNES,xx,1.52,-.14,.07,.15,.15,.012); else if(t===3){ dis3(A,g,.19).position.set(xx,1.40,-.12); } else if(t===4){ Cy(g,.05,.1,"#ffffff",xx,1.445,-.13); [0,1,2].forEach(k=>cub(A,g,["#5a9df0","#ff7b6b","#6fcf7c"][k],[xx+(k-1)*.015,1.5,-.13],[xx+(k-1)*.05,1.67,-.13],.01,5)); } else { top3(A,g,"#c98d5a",xx,1.51,-.13,.07); top3(A,g,"#c98d5a",xx,1.61,-.13,.055); [-1,1].forEach(s=>top3(A,g,"#a56d40",xx+s*.045,1.655,-.13,.022)); } } });
  }},
  ic(X){ const A=X.A, r=X.r, T=A.T, B=A.B, Cy=A.Cy, P=op1Plan(r), cocukN=()=>Math.min(X.koltuk.length,A.ISO_ITEM.unit2&&A.ISO_ITEM.unit2[0]==="op1"?X.adet("unit2"):0);
    const DISI=X.al(q=>{ const e=kenar(X,q); if(koltukUzak(X,q)<1.45||kapiUzak(X,q)<2) return -99; return (e.n?5:0)+(e.e?4:0)+(e.s?1:0)-ortulu(X,q)+e.x*.2; });
    const REF=X.al(q=>{ const e=kenar(X,q); if(koltukUzak(X,q)<1.42||kapiUzak(X,q)<2||e.w) return -99; return (e.s?5:0)+(e.e?3:0)+(e.n?2:0)+(e.s&&e.e?2:0)-ortulu(X,q)*.5; });
    const REF2=r.w*r.d>=28||X.koltuk.length<2?X.al(q=>{ const e=kenar(X,q); if(!REF||koltukUzak(X,q)<1.42||kapiUzak(X,q)<2||(e.w&&X.arka==="w")) return -99; const d=Math.abs(q[0]-REF[0])+Math.abs(q[1]-REF[1]); return d===1&&(e.s||e.e)?6:e.s?3-d*.1:-99; }):null;
    const ARABA=X.koltuk.length?X.al(q=>{ const d=koltukUzak(X,q); if(d<1.42||kapiUzak(X,q)<2) return -99; return 4-d-ortulu(X,q)-(DISI&&Math.abs(q[0]-DISI[0])+Math.abs(q[1]-DISI[1])<2?1:0); }):null;
    const dq=DISI&&X.yerel(DISI);
    /* yer yoksa küçük maskot tezgâhın üstünde durur */
    const tz=X.tezgah, MK=dq?{x:Math.min(dq[0],r.w-.8),z:Math.max(.62,Math.min(dq[1],r.d-.62)),y:0,s:1}:tz&&tz.len>=3?{x:tz.x-r.x-Math.cos(tz.rot)*tz.len*.2,z:tz.z-r.y+Math.sin(tz.rot)*tz.len*.2,y:.76,s:.5}:null; if(MK&&!dq){ /* hekim ya da asistan tezgâha yaslanıyorsa koyma */ const v=new T.Vector3(); A.scene.children.forEach(o=>{ if(!o.isGroup||o.position.x<r.x||o.position.x>r.x+r.w||o.position.z<r.y||o.position.z>r.y+r.d) return; o.children.forEach(k=>{ if(k.userData&&k.userData.char){ k.getWorldPosition(v); if(Math.hypot(v.x-r.x-MK.x,v.z-r.y-MK.z)<.56) MK.y=-1; } }); }); }
    /* balonun koltuk yerelindeki yeri: duvardan dışarı taşmaz */
    const balon=(k,q)=>{ const c=Math.cos(k.rot),s=Math.sin(k.rot), W=BALON.map(b=>[k.x+(.395+b[1])*c+(-.76+b[3])*s,k.z-(.395+b[1])*s+(-.76+b[3])*c]), it=(i,u)=>{ const L=W.map(w=>w[i]), a=Math.min.apply(0,L), b=Math.max.apply(0,L); return b>u-.19?u-.19-b:a<.19?.19-a:0; }, w=W[BALON.indexOf(q)], wx=w[0]+it(0,r.w)-k.x, wz=w[1]+it(1,r.d)-k.z; return [wx*c-wz*s,wx*s+wz*c]; };
    X.katman("ana",g=>{ const kn=cocukN(), N=X.koltuk.length;
      X.koltuk.forEach((k,i)=>{ const coc=i>=N-kn, h=A.G(k.x,k.z,k.rot,g), c=coc?["#ffb22e","#ff7f6a"][(N-1-i)%2]:TEAL; 
        if(coc){ /* çocuk koltuğu: ayıcık kulaklı başlık ve uçan balonlar */ [-1,1].forEach(s=>{ top3(A,h,c,s*.15,.77,-.79,.085,1,.6); });
          BALON.forEach(q=>{ const b=balon(k,q); top3(A,h,A.M(q[0],{roughness:.25}),b[0],q[2],b[1],.115,1.18); }); } });
      if(MK&&MK.y>=0) maskot(A,A.G(MK.x,MK.z,BAK,g),MK,opLv(X)); });
    X.katman("detay",g=>{ if(MK&&MK.y>=0) maskotSus(A,A.G(MK.x,MK.z,BAK,g),MK,opLv(X));
      { const kn=cocukN(), N=X.koltuk.length; X.koltuk.forEach((k,i)=>{ if(i<N-kn) return; const h=A.G(k.x,k.z,k.rot,g); BALON.forEach(q=>{ const b=balon(k,q); cub(A,h,"#ffffff",[b[0],q[2]-.13,b[1]],[.395,1.32,-.67],.005,4); }); }); }
      const lv=opLv(X), E=EKR[lv], altin=lv>=5?A.M("#f0bd4c",{metalness:.6,roughness:.28}):A.M("#1e5c66",{roughness:.4});
      if(P.n>=2){ const h=A.G(P.ekranX,.0,0,g), w=Math.min(E[0],P.sol-.3), e=E[1]*w/E[0], y=E[2]; yu(A,h,altin,0,y,.06,w+.1,e+.1,.07,.03); if(lv>=2) top3(A,h,A.GLOW("#7dffc4",1.4),w/2-.02,y-e/2-.025,.1,.014);
        if(lv>=3) B(h,w-.06,.025,.02,A.GLOW("#7ff0d0",A.gece?1.6:.9),0,y+e/2+.07,.05);
        if(lv>=4&&P.sol>=2.2){ const s=w/2+.3; [-1,1].forEach(k=>{ if(P.ekranX-P.i+k*s<.2) return; yu(A,h,altin,k*s,y,.06,.34,e+.02,.06,.03); levha(A,h,A.GLOW("#bfe6f2",.6),k*s,y,.092,.27,e-.06,.01,.03); for(let i=0;i<3;i++) disLevha(A,h,"#48707f",k*s,y+(i-1)*.17,.1,.15,.01); }); }
        if(lv>=5){ const t=halka(A,h,altin,0,y+e/2+.12,.07,.12,.02,PI,12); t.position.y=y+e/2+.05; disLevha(A,h,altin,0,y+e/2+.13,.06,.14,.02); } }
      /* refakatçi köşesi: yuvarlak puflar, küçük masa */
      const puf=(x,z,c)=>{ Cy(g,.2,.06,"#e9b979",x,0,z); yu(A,g,c,x,.19,z,.42,.27,.42,.1); yu(A,g,"#ffffff",x,.33,z,.09,.03,.09,.012); };
      const kose=(q,ik)=>{ const p=X.yerel(q); const h=A.G(p[0],p[1],0,g); const m=levha(A,h,ik?"#ffe1a6":"#bdeadb",0,.018,0,.96,.96,.012,.3); m.rotation.x=-PI/2; m.castShadow=false; };
      if(REF){ kose(REF); const p=X.yerel(REF); puf(p[0]-.18,p[1]+.18,MERCAN); puf(p[0]+.24,p[1]-.2,GUNES); }
      if(REF2){ kose(REF2,1); const p=X.yerel(REF2); Cy(g,.05,.32,"#e9b979",p[0],0,p[1]); Cy(g,.3,.04,"#ffffff",p[0],.32,p[1]); /* tahta küpler ve halka kulesi */ [["#5a9df0",-.12,.05,0],["#ff7b6b",-.02,.1,0],["#6fcf7c",-.07,.07,.1]].forEach(q=>yu(A,g,q[0],p[0]+q[1],.41+q[3],p[1]+q[2],.1,.1,.1,.02)); [[.075,"#ffc34a"],[.06,"#ff7b6b"],[.045,"#5a9df0"]].forEach((q,i)=>{ const t=halka(A,g,q[1],p[0]+.15,.38+i*.035,p[1]-.08,q[0],.02,PI*2,12); t.rotation.x=PI/2; }); Cy(g,.012,.14,"#e9b979",p[0]+.15,.36,p[1]-.08); puf(p[0]-.05,p[1]-.36,"#7cc4ff"); }
      if(ARABA){ /* tekerlekli dolgu arabası: ışıklı dolgu cihazı ve malzeme; seviyeyle kat ve kol kazanır */ const p=X.yerel(ARABA), h=A.G(p[0],p[1],X.rot,g), kat=lv>=4?3:lv>=2?2:1; [[-.2,-.14],[.2,-.14],[-.2,.14],[.2,.14]].forEach(q=>{ top3(A,h,"#24464f",q[0],.03,q[1],.03); cub(A,h,"#dfe9ec",[q[0],.03,q[1]],[q[0],.8,q[1]],.014,6); }); yu(A,h,"#ffffff",0,.79,0,.52,.05,.38,.02); yu(A,h,TEAL,0,.12,0,.48,.04,.34,.02);
        for(let i=0;i<kat;i++) yu(A,h,[NANE2,"#ffd98a","#ffb8a6"][i],0,.66-i*.17,.01,.44,.14,.32,.03);
        yu(A,h,"#24464f",-.13,.85,-.05,.14,.07,.12,.02); cub(A,h,"#ffffff",[-.13,.87,-.05],[-.13,1.03,.0],.02); top3(A,h,A.GLOW("#4f8dff",1.8),-.13,1.045,.005,.024); [["#ff8a70",.05],["#ffc94d",.12],["#5a9df0",.19]].forEach(q=>Cy(h,.024,.09,q[0],q[1],.815,-.07)); yu(A,h,"#cfe3e6",.11,.82,.08,.24,.018,.13,.008);
        if(lv>=3){ cub(A,h,"#dfe9ec",[.2,.8,-.15],[.2,1.28,-.15],.014); yu(A,h,"#24464f",.1,1.28,-.13,.34,.24,.04,.018); levha(A,h,A.GLOW("#8fe3ef",.8),.1,1.28,-.108,.29,.19,.005,.02); disLevha(A,h,"#ffffff",.1,1.285,-.1,.13,.006); }
        if(lv>=5){ yu(A,h,A.M("#f0bd4c",{metalness:.6,roughness:.28}),0,.815,.19,.52,.02,.02,.008); } }
    });
    /* 1) ağız içi kamera ekranı: koltuktaki tedavinin gerçek ilerlemesi */
    if(P.n>=2) X.canli(g=>{ const E=ekran(A,1,.6136,264,162); g.add(E.m); let son=-1, lvS=0, acik=0; return (dt,t,is)=>{ const lv=opLv(X); if(lv!==lvS){ lvS=lv; const e=EKR[lv], w=Math.min(e[0],P.sol-.3); E.m.scale.set(w,e[1]*w/e[0]/.6136,1); E.m.position.set(P.ekranX,e[2],.1); }
        acik+=dt; const kare=Math.floor(t*7); if(kare===son) return; son=kare; agizCiz(E,t,is); }; });
    /* 2) koltuktaki mavi dolgu ışığı */
    if(X.koltuk.length) X.canli(g=>{ const agiz=new T.Vector3(); const M1=new T.SpriteMaterial({map:A.mkTex("o3-isik",(c,n)=>{ const q=c.createRadialGradient(n/2,n/2,1,n/2,n/2,n/2); q.addColorStop(0,"#ffffff"); q.addColorStop(.16,"#b9d4ff"); q.addColorStop(.4,"rgba(70,125,255,.55)"); q.addColorStop(1,"rgba(40,90,255,0)"); c.clearRect(0,0,n,n); c.fillStyle=q; c.fillRect(0,0,n,n); },64),transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}), m=new T.Sprite(M1); g.add(m); m.visible=false;
      return (dt,t,is)=>{ const L=A.istasyon(); let s=null; for(let i=0;i<L.length&&!s;i++){ const q=L[i]; if(q.room==="op1"&&q.busy&&!q.busy.path&&q.dur!=null&&q.t>q.dur*.5&&q.t<q.dur*.8&&dolguMu(q)) s=q; } const on=!!s; m.visible=!!on; if(!on) return; const u=s.busy.stand||s.busy.g, c=u&&u.userData.char; if(c&&c.head){ c.head.updateWorldMatrix(true,false); agiz.set(0,.07,.17).applyMatrix4(c.head.matrixWorld); m.position.set(agiz.x-r.x,agiz.y-.1,agiz.z-r.y); } else m.position.set(s.x-r.x+Math.sin(s.rot)*-.62,.93,s.z-r.y+Math.cos(s.rot)*-.62); const n=Math.sin(t*16); M1.opacity=.85+.15*n; m.scale.setScalar(.42+.04*n); }; });
    /* 3) maskotun fırçası: tedavi sürerken ya da dokununca fırçalar */
    if(MK&&MK.y>=0){ let firca=0; const yon=BAK;
      X.canli(g=>{ const q=new T.Group(); q.position.set(MK.x,MK.y+.13*MK.s,MK.z); q.rotation.y=yon; q.scale.setScalar(MK.s); g.add(q); const f=new T.Group(); q.add(f); const C=new T.Group(); f.add(C); yu(A,C,MERCAN,0,-.12,0,.075,.62,.06,.028); yu(A,C,"#ffffff",0,.27,0,.09,.2,.07,.03); for(let i=0;i<3;i++) yu(A,C,["#8ed6f6","#ffffff","#8ed6f6"][i],-.075,.21+i*.06,0,.07,.05,.06,.012); A.MERGE(C,true); let u=0; f.position.set(.56,.62,.26); f.rotation.z=.12;
        return (dt,t,is)=>{ firca=Math.max(0,firca-dt); const h=firca>0?1:is.aktif?.35:0; u+=(h-u)*Math.min(1,dt*4); const a=t*(firca>0?11:5); f.position.set(.56-u*.16,.6+u*.06+Math.sin(a)*.09*u,.26+u*.16); f.rotation.z=.12+u*.35+Math.sin(a)*.08*u; f.rotation.y=Math.sin(t*.9)*.06; }; },{hep:true});
      X.dokun(MK.x,MK.z,.85*MK.s,MK.y+1.35*MK.s,.85*MK.s,()=>{ firca=2.4; X.ses("ring"); X.kutla("yildiz",MK.x,MK.y+1.25*MK.s,MK.z,.8); }); }
  }
});
function op1Pencere(A,g,x,w){ const y=1.78,h=.96; levha(A,g,KREM,x,y,.012,w+.16,h+.16,.05,.4); levha(A,g,A.gece?A.M("#2d4a86"):A.GLOW("#a9e4fb",.35),x,y,.063,w,h,.012,.34); [[-.2,.1],[-.06,.04]].forEach(q=>{ A.B(g,q[1],.5,.004,A.gece?"#4d6cab":"#dcf6ff",x+q[0]*w,y-.25,.076).rotation.z=-.5; }); A.B(g,.035,h,.02,KREM,x,y-h/2,.07); yu(A,g,"#f0c98d",x,y-h/2-.1,.1,w*.8,.05,.17,.02); }
/* güler yüzlü diş: 1 kaide, 2 papyon, 3 ışık çemberi, 4 yıldızlı arkalık, 5 altın taç */
function maskot(A,h,K,lv){ const B=A.B,Cy=A.Cy, al=A.M("#f3c04f",{metalness:.5,roughness:.28}), k=A.G(0,0,0,h); k.position.y=K.y; k.scale.setScalar(K.s); Cy(k,.42,.09,lv>=5?al:TEAL,0,0,0); Cy(k,.37,.05,GUNES,0,.09,0); const t=dis3(A,k,1.08); t.position.y=.12;
  const r=A.M(lv>=4?"#f3c04f":MERCAN); pul(A,k,r,0,.86,-.4,.6,.05); pul(A,k,"#fff1cf",0,.86,-.35,.51,.015); pul(A,k,TEAL,0,.86,-.335,.44,.012); [-1,1].forEach(s=>B(k,.07,.4,.05,r,s*.25,.02,-.375));
  if(lv>=2){ [-1,1].forEach(s=>{ const m=B(k,.13,.11,.05,"#e5484d",s*.085,.42,.36); m.rotation.z=s*.25; }); top3(A,k,"#ffd98a",0,.475,.385,.035); }
  if(lv>=5) Cy(k,.2,.07,al,0,1.18,0); }
/* maskotun yalnız yakında görünen süsleri */
function maskotSus(A,h,K,lv){ const al=A.M("#f3c04f",{metalness:.5,roughness:.28}), k=A.G(0,0,0,h); k.position.y=K.y; k.scale.setScalar(K.s);
  if(lv>=3) for(let i=0;i<9;i++){ const a=-.35+i*(PI+.7)/8; top3(A,k,A.GLOW("#fff0b0",A.gece?2.2:1.2),Math.cos(a)*.555,.86+Math.sin(a)*.555,-.335,.032); }
  if(lv>=5){ for(let i=0;i<5;i++){ const a=i*PI*.4+PI/2; A.mk(A.GK("o3koni",()=>new A.T.ConeGeometry(1,1,6)),al,.06,.15,.06,Math.cos(a)*.16,1.3,Math.sin(a)*.16,k); top3(A,k,i%2?"#e5484d":"#5a9df0",Math.cos(a)*.16,1.385,Math.sin(a)*.16,.028); } } }
const dolguMu=s=>{ const c=s.busy&&s.busy.cpl; return !c||/dolgu|kompozit|çürük|süt/i.test(c.t||"")||!/ölçü|kontrol/i.test(c.t||""); };
/* ağız içi görüntü: çürük → temiz oyuk → ışıklı dolgu → parlak diş; boştayken göz kırpan diş */
function agizCiz(E,t,is){ const x=E.x,W=E.W,H=E.H, k=is.aktif?is.k:0; const dis=(cx,cy,s,f)=>{ x.save(); x.translate(cx,cy); x.scale(s,s); x.beginPath(); x.moveTo(-34,-20); x.bezierCurveTo(-40,-50,-12,-52,0,-40); x.bezierCurveTo(12,-52,40,-50,34,-20); x.bezierCurveTo(34,10,30,34,26,40); x.lineTo(-26,40); x.bezierCurveTo(-30,34,-34,10,-34,-20); x.closePath(); x.fillStyle=f||"#fffdf2"; x.fill(); x.restore(); };
  if(!is.aktif){ const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,"#bff0e2"); g.addColorStop(1,"#6fd3bd"); x.fillStyle=g; x.fillRect(0,0,W,H); x.fillStyle="#ffffff55"; for(let i=0;i<5;i++){ x.beginPath(); x.arc((i*67+t*9)%(W+40)-20,30+(i*41)%90,9+i*3,0,7); x.fill(); }
    const cy=80+Math.sin(t*2)*3; dis(W/2,cy,1.15); const kp=(t%3.4)<.16; x.fillStyle="#1d3557"; [-14,14].forEach(d=>{ if(kp) x.fillRect(W/2+d-6,cy-16,12,3); else { x.beginPath(); x.ellipse(W/2+d,cy-15,5,7,0,0,7); x.fill(); } }); x.strokeStyle="#1d3557"; x.lineWidth=4; x.lineCap="round"; x.beginPath(); x.arc(W/2,cy-3,11,.25,PI-.25); x.stroke(); x.fillStyle="#ffb0bd"; [-27,27].forEach(d=>{ x.beginPath(); x.arc(W/2+d,cy-2,6,0,7); x.fill(); });
    E.yaz(); return; }
  x.fillStyle="#7c2f3b"; x.fillRect(0,0,W,H); x.fillStyle="#d9707a"; x.beginPath(); x.ellipse(W/2,H+8,W*.62,64,0,0,7); x.fill(); x.fillStyle="#ee9198"; x.beginPath(); x.ellipse(W/2,H+22,W*.58,60,0,0,7); x.fill();
  const y=88; dis(48,y+6,1.0,"#f1ead6"); dis(W-48,y+6,1.0,"#f1ead6"); dis(W/2,y,1.42); x.fillStyle="#e27f87"; x.beginPath(); x.ellipse(W/2,H-4,W*.6,22,0,0,7); x.fill();
  const cx=W/2,cy=y-38, dolgu=is.koltuk&&dolguMu(is.koltuk);
  if(dolgu){ if(k<.25){ x.fillStyle="#5b3a22"; x.beginPath(); x.ellipse(cx,cy,21-k*10,13,0,0,7); x.fill(); x.fillStyle="#2f1c10"; x.beginPath(); x.ellipse(cx+3,cy+2,10,6,0,0,7); x.fill(); }
    else if(k<.8){ x.fillStyle="#d8c7a0"; x.beginPath(); x.ellipse(cx,cy,24,15,0,0,7); x.fill(); const f=Math.max(0,Math.min(1,(k-.45)/.3)); if(k<.45){ x.fillStyle="#5b3a22"; x.globalAlpha=1-(k-.25)/.2; x.beginPath(); x.ellipse(cx,cy+2,14,8,0,0,7); x.fill(); x.globalAlpha=1; } x.fillStyle="#fffaf0"; x.beginPath(); x.ellipse(cx,cy+(1-f)*7,24*f,15*f,0,0,7); x.fill();
      if(k>.5){ const g=x.createRadialGradient(cx,cy,2,cx,cy,62); g.addColorStop(0,"rgba(120,170,255,"+(.75+.2*Math.sin(t*16))+")"); g.addColorStop(1,"rgba(60,110,255,0)"); x.fillStyle=g; x.fillRect(cx-70,0,140,H); } } }
  else { /* muayene: tarama çizgisi ve onay */ const a=(t*.7%1); x.strokeStyle="#7dffd0"; x.lineWidth=3; x.beginPath(); x.moveTo(30+a*(W-60),20); x.lineTo(30+a*(W-60),H-24); x.stroke(); }
  if(k>=.8||(!dolgu&&k>.7)){ x.fillStyle="#fff6b8"; [[cx+28,cy-14],[cx-32,cy+14]].forEach((p,i)=>{ const s=8+4*Math.sin(t*6+i*2); x.beginPath(); for(let j=0;j<8;j++){ const r=j%2?s*.35:s, a=j*PI/4; x.lineTo(p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r); } x.fill(); }); }
  x.fillStyle="#10343c"; yolCiz(x,16,H-22,W-32,11,5); x.fill(); x.fillStyle="#5af0c4"; yolCiz(x,16,H-22,Math.max(11,(W-32)*k),11,5); x.fill(); E.yaz(); }

/* ================================================================================== */
/* EKİP ODASI: terrakota, balıksırtı parke, köşe lambası, fantom baş çalışma köşesi      */
/* ================================================================================== */
const TER="#f2a57f", TER2="#d97a5a", KUM="#ffe9cf", CEV="#8a5536", MES="#e0a565", ZEY="#6f8f5f";
/* fantom baş ünitesi: 1 baş ve maket, 2 lamba, 3 ekran, 4 alet kolu ve model rafı, 5 dokunsal benzetim */
function fantom(g,lv,A){ const B=A.B,Cy=A.Cy, gov=lv>=5?"#24303f":"#ffffff", al=lv>=4?A.M("#f0bd4c",{metalness:.6,roughness:.28}):A.M("#b9cfd6",{metalness:.4,roughness:.3});
  yu(A,g,"#7a4a30",0,.05,-.12,.86,.1,.5,.03); yu(A,g,gov,0,.37,-.12,.9,.56,.56,.05); yu(A,g,MES,0,.68,-.1,.98,.07,.66,.03); [-.22,.22].forEach(x=>{ levha(A,g,lv>=5?"#33445a":"#ffe1c4",x,.38,.16,.38,.42,.02,.05); yu(A,g,al,x,.52,.19,.14,.03,.03,.012); });
  /* baş: çelik boyun, lastik yanak, açık ağız ve dişler */
  const b=A.G(-.14,-.02,0,g); b.position.y=.72; cub(A,b,al,[0,0,-.1],[0,.2,-.1],.04); yu(A,b,"#5aa9c9",0,.03,.02,.34,.09,.28,.04); const k=new A.T.Group(); k.position.set(0,.27,-.02); k.rotation.x=-.62; b.add(k); top3(A,k,"#f0b794",0,0,0,.175,1.08,1.05); top3(A,k,"#f0b794",0,-.03,.17,.032); [-.065,.065].forEach(x=>{ const e=top3(A,k,"#5f3f34",x,.045,.158,.026,.35,.5); e.rotation.z=x>0?-.15:.15; }); [-1,1].forEach(s=>top3(A,k,"#e09e7c",s*.175,0,0,.035,1.2,.6));
  top3(A,k,"#7b2632",0,-.105,.135,.075,.72,.6); for(let i=0;i<5;i++){ const a=(i-2)*.36; yu(A,k,"#fffdf2",Math.sin(a)*.062,-.07,.15+Math.cos(a)*.035,.022,.028,.02,.007); yu(A,k,"#fffdf2",Math.sin(a)*.055,-.145,.135+Math.cos(a)*.035,.022,.026,.02,.007); }
  /* kitap ve diş maketi */ yu(A,g,"#d85f4e",.3,.73,.08,.24,.03,.17,.01); yu(A,g,"#3f8f86",.31,.757,.075,.21,.026,.15,.01);
  if(lv<4) dis3(A,g,.17).position.set(.31,.75,.07);
  if(lv>=2){ cub(A,g,al,[-.44,.7,-.32],[-.44,1.28,-.32],.02); cub(A,g,al,[-.44,1.28,-.32],[-.16,1.42,-.08],.018); const h=A.G(-.15,-.06,0,g); h.position.y=1.38; h.rotation.x=.25; yu(A,h,gov,0,0,0,.26,.07,.17,.03); yu(A,h,A.GLOW("#fff2c0",A.gece?1.6:.9),0,-.036,0,.2,.012,.12,.005); }
  if(lv>=3){ const w=lv>=5?.52:.42; cub(A,g,al,[.27,.7,-.33],[.27,1.02,-.33],.022); yu(A,g,"#24303f",.25,1.19,-.31,w,w*.66,.05,.022); levha(A,g,A.GLOW(lv>=5?"#6a8dff":"#7fdcd2",.75),.25,1.19,-.284,w-.05,w*.66-.05,.006,.02); disLevha(A,g,"#ffffff",.2,1.19,-.277,.2,.008); [0,1,2].forEach(i=>B(g,.1-.02*i,.02,.006,"#ffffff",.38,1.24-i*.05,-.276)); }
  if(lv>=4){ yu(A,g,gov,.33,.77,.05,.24,.08,.3,.03); for(let i=0;i<4;i++) cub(A,g,i%2?"#5aa9c9":"#ffffff",[.25+i*.055,.8,.12],[.25+i*.055,.93,.05],.013,6); [-.2,.05].forEach((x,i)=>dis3(A,g,.13).position.set(.27+i*.13,.79,-.08)); }
  if(lv>=5){ /* dokunsal kol ve havada duran diş */ cub(A,g,al,[.0,.72,.12],[.06,.92,.16],.018); cub(A,g,al,[.06,.92,.16],[-.06,.98,.17],.014); top3(A,g,A.GLOW("#7fe9ff",1.4),.06,.92,.16,.028); const t=halka(A,g,A.GLOW("#7fe9ff",1.2),.25,1.48,-.3,.1,.008,PI*2,16); t.rotation.x=PI/2; disLevha(A,g,A.GLOW("#a8f1ff",.8),.25,1.6,-.31,.17,.02); yu(A,g,al,0,.725,.24,.98,.02,.02,.008); }
}
tanim("rest",{
  esya:{academy:fantom},
  /* fantom ünitesi: masa, sandalye ve dolaplarla çakışmayan, önünde çalışana yer kalan kutucuk */
  yer(r,id,free,arka,A){ if(id!=="academy"||!free.length) return null; const L=engelBul(A,r), K=r.doors&&r.doors.length?r.doors:r.door?[r.door]:[]; let e=null,es=-1e9;
    free.forEach(t=>{ const i=t[0]-r.x,j=t[1]-r.y,x=i+.5,z=j+.5, kd=K.reduce((a,d)=>Math.min(a,Math.abs(d.x-t[0])+Math.abs(d.y-t[1])),99);
      [[0,j===0?2:.6],[PI/2,i===0?2:.4],[-PI/2,i===r.w-1?1:-1.5],[PI,j===r.d-1?-.5:-3]].forEach(q=>{ const ro=q[0], ox=x+Math.sin(ro)*.75, oz=z+Math.cos(ro)*.75; let s=q[1]-ortusme(L,x,z,ro,-.5,.5,-.46,.3)*40-(kd<2?4:0); if(ox<.3||oz<.3||ox>r.w-.3||oz>r.d-.3) s-=6; else s-=Math.min(3,ortusme(L,x,z,ro,-.55,.45,.36,.85)*12); if(s>es){ es=s; e={t,rot:ro}; } }); });
    if(e) A.o3fr=e.rot; return e; },
  duvar(v,A){ const g=v.g,n=v.n,B=A.B; B(g,n+.016,2.47,.112,TER,0,.12,-.042); yu(A,g,CEV,0,2.605,-.03,n+.05,.12,.19,.04);
    /* alt bant: koyu sıva ve ince ahşap */ B(g,n,.86,.02,TER2,0,.12,.014); B(g,n,.12,.05,CEV,0,.12,.02); yu(A,g,MES,0,1.0,.04,n,.055,.09,.025);
    /* kilim bordürü: baklava dizisi */ const z=Math.max(2,Math.round(n/.32)), w=n/z; B(g,n,.3,.012,KUM,0,.42,.022); for(let i=0;i<z;i++){ const x=-n/2+w*(i+.5); [[.17,i%2?"#d9604e":"#2f8f88",.03],[.075,i%2?"#ffcf87":KUM,.037]].forEach(q=>{ const m=B(g,q[0],q[0],.014,q[1],x,.57-q[0]/2,q[2]); m.rotation.z=PI/4; }); }
    if(v.yon==="n"){ /* dolapların üstünde seramik tabaklar */ const N=Math.max(1,Math.floor(n/.62)); for(let i=0;i<N;i++){ const x=-n/2+n*(i+.5)/N, R=[.2,.16,.23][i%3], c=[["#fffaf0","#2f8f88","#ffc94d"],["#2f8f88","#fffaf0","#d9604e"],["#fffaf0","#d9604e","#2f8f88"]][i%3], y=2.08+(i%2)*.07; pul(A,g,c[0],x,y,.014,R,.03); pul(A,g,c[1],x,y,.044,R*.74,.006); pul(A,g,c[0],x,y,.05,R*.52,.006); for(let k=0;k<6;k++) top3(A,g,c[2],x+Math.cos(k*PI/3)*R*.34,y+Math.sin(k*PI/3)*R*.34,.056,R*.12,1,.2); } }
    else if(n>=2){ /* kemerli niş: raflarda kupalar ve kitaplar */ const nw=v.yon==="n"?Math.min(1.25,n*.4):Math.min(1.35,n*.42), sag=v.yon==="n"?n/2-nw/2-.32:-n/2+nw/2+.4; const S=(W,H,c,z2)=>{ levha(A,g,c,sag,1.12+H/2-.1,z2,W,H,.02,W/2-.001); B(g,W,H/2,.02,c,sag,1.02,z2+.01); }; S(nw+.14,1.36,KUM,.012); S(nw,1.27,"#b85a43",.03);
      [1.38,1.78].forEach((y,j)=>{ const W=j?nw*.86:nw*.96; yu(A,g,MES,sag,y,.11,W,.04,.16,.018); const N=Math.floor(W/.16); for(let i=0;i<N;i++){ const x=sag-W/2+.1+i*(W-.2)/Math.max(1,N-1), c=["#fff4e2","#ffc94d","#2f9f95","#ff9d85","#5b8fd0"][(i*2+j)%5]; if((i+j)%3===0){ A.Cy(g,.04,.085,c,x,y+.02,.12); halka(A,g,c,x+.045,y+.065,.12,.024,.007,PI*2,8); } else yu(A,g,c,x,y+.105,.11,.055,.17,.12,.01); } });
      /* duvar saati ve anı resimleri */ const sx=-Math.sign(sag)*(n/2-.62); pul(A,g,CEV,sx,2.1,.02,.23,.04); pul(A,g,"#fffaf0",sx,2.1,.06,.19,.01); for(let i=0;i<12;i+=3) pul(A,g,CEV,sx+Math.sin(i*PI/6)*.15,2.1+Math.cos(i*PI/6)*.15,.068,.014,.008); cub(A,g,CEV,[sx,2.1,.08],[sx+.06,2.15,.08],.01,5); cub(A,g,"#e0523f",[sx,2.1,.08],[sx-.02,2.22,.08],.008,5);
      if(n>=3){ const N=n>=4?3:2; for(let i=0;i<N;i++){ const x=(n>=4?-.38:-.2)*Math.sign(sag)+(i-(N-1)/2)*.36, y=1.5+(i%2)*.2; levha(A,g,[ "#fffaf0",MES,"#2f8f88"][i%3],x,y,.016,.29,.34,.03,.04); levha(A,g,["#8ed0e6","#ffd98a","#ffc2ae"][i%3],x,y,.047,.21,.26,.006,.02); pul(A,g,["#ffc94d","#e0755c","#ffffff"][i%3],x+.03,y+.03,.054,.05,.006); yu(A,g,["#5fa873","#8a5536","#d9604e"][i%3],x,y-.09,.056,.2,.07,.008,.003); } } }
    /* ışık dizisi */ const T=A.T, s=Math.max(2,Math.round(n/.36)); let on=null; for(let i=0;i<=s;i++){ const x=-n/2+.06+i*(n-.12)/s, y=2.46-Math.abs(Math.sin(i/s*PI*Math.max(1,Math.round(n/2))))*.13, p=[x,y,.1]; if(on) cub(A,g,"#5c3b2a",on,p,.007,4); on=p; if(i&&i<s) top3(A,g,A.GLOW(["#ffd77a","#ffb36b","#fff0b8"][i%3],A.gece?2.2:1.1),x,y-.045,.1,.032,1.25); } },
  zemin(c,W,H,o){ const s=o.secili; if(!s){ c.fillStyle="#a9683f"; c.fillRect(0,0,W,H); c.save(); c.beginPath(); c.rect(0,0,W,H); c.clip(); const p=.62,q=.155, R=["#d9975f","#cf8a53","#e3a56d","#c57f4a","#dda069"]; let n=0; c.translate(W/2,H/2); c.rotate(PI/4); const L=Math.ceil((W+H)/q); for(let i=-L;i<L;i++) for(let j=-3;j<=3;j++){ const x=i*q+j*0, y=i*q+j*p*2; c.fillStyle=R[Math.abs(n++*7+i)%5]; c.fillRect(x+.007,y+.007,p-.014,q-.014); c.fillStyle=R[Math.abs(n*3+i)%5]; c.fillRect(x+.007,y+q+.007,q-.014,p-.014); } c.restore(); }
    /* yuvarlak kilim: kahve halkası gibi */ const R=Math.min(W,H)*.33; c.save(); c.translate(W/2,H/2); c.globalAlpha=s?.35:.96; [[1,"#8d3f2f"],[.93,"#ffe5bf"],[.84,"#d9604e"],[.66,"#ffcf87"],[.6,"#2f8f88"],[.4,"#ffe5bf"]].forEach(e=>{ c.fillStyle=e[1]; c.beginPath(); c.arc(0,0,R*e[0],0,7); c.fill(); }); c.fillStyle="#fff3da"; for(let i=0;i<18;i++){ const a=i*PI/9; c.beginPath(); c.moveTo(Math.cos(a-.1)*R*.68,Math.sin(a-.1)*R*.68); c.lineTo(Math.cos(a)*R*.81,Math.sin(a)*R*.81); c.lineTo(Math.cos(a+.1)*R*.68,Math.sin(a+.1)*R*.68); c.fill(); }
    c.strokeStyle="#8d3f2f"; c.lineWidth=R*.05; c.lineCap="round"; const f=R*.013; c.scale(f,f); c.lineWidth=2.4; c.stroke(typeof Path2D==="function"?new Path2D("M-9 -4 H6 V3 Q5 9 -1.5 9 Q-8 9 -9 3 Z M6 -2 C13 -2 12 5 5.5 5 M-5 -8 Q-3 -11 -5 -14 M1 -8 Q3 -11 1 -14"):undefined); c.restore();
    c.globalAlpha=s?.35:.9; c.lineWidth=.1; c.strokeStyle="#7a4027"; c.strokeRect(.06,.06,W-.12,H-.12); c.lineWidth=.025; c.strokeStyle="#ffcf87"; c.strokeRect(.15,.15,W-.3,H-.3); c.globalAlpha=1; },
  ic(X){ const A=X.A, r=X.r, T=A.T, B=A.B, Cy=A.Cy;
    const FR=A.o3fr==null?X.rot:A.o3fr, egt=A.pickable.find(m=>m.userData&&m.userData.item==="academy"&&m.userData.room==="rest"), ek=egt?[egt.position.x-r.x,egt.position.z-r.y]:null;
    /* fantom başın önü çalışana ayrılır */ const ON=ek?[r.x+Math.floor(ek[0]+Math.sin(FR)*.9),r.y+Math.floor(ek[1]+Math.cos(FR)*.9)]:null, onBos=ON?X.al(q=>q[0]===ON[0]&&q[1]===ON[1]?9:-99):null;
    /* masa, sandalye ve dolaba değen kutucuk seçilmez; lambanın kolu fantomun üstünden geçmez */
    const ENG=engelBul(A,r), dolu=(q,a)=>{ const p=X.yerel(q); return ortusme(ENG,p[0],p[1],0,-a,a,-a,a)*60; }, ekUzak=q=>{ const p=X.yerel(q); return ek?Math.hypot(p[0]-ek[0],p[1]-ek[1]):99; };
    const LAMBA=X.al(q=>{ if(kapiUzak(X,q)<1) return -99; const e=kenar(X,q); return (e.w&&e.n?8:0)+(e.n?3:0)+(e.w?3:0)+(e.e?2:0)-(e.s&&!e.w?1:0)-(ekUzak(q)<1.3?6:0)-Math.min(6,dolu(q,.2)); });
    const PUF=X.al(q=>{ if(kapiUzak(X,q)<2) return -99; const e=kenar(X,q); return X.duvarYonu(q)==null?-99:(e.s&&e.e?6:0)+(e.s?3:0)+(e.e?3:0)-Math.min(60,dolu(q,.36)*8); });
    const KITAP=X.al(q=>{ if(kapiUzak(X,q)<2) return -99; const e=kenar(X,q); return X.duvarYonu(q)==null?-99:(e.s?2:0)+(e.e?2:0)+(e.w?1:0)-Math.min(60,dolu(q,.42)*4); });
    let isik=0, lq=LAMBA&&X.yerel(LAMBA);
    const hedef=()=>{ const dx=r.w/2-lq[0],dz=r.d/2-lq[1],L=Math.hypot(dx,dz)||1,u=Math.min(1.25,L); return [dx/L*u,dz/L*u]; };
    X.katman("ana",g=>{ if(lq){ /* kemerli köşe lambası: bakır fincan başlık */ const h=A.G(lq[0],lq[1],0,g), d=hedef(), ux=d[0],uz=d[1], bx=-ux*.22,bz=-uz*.22; Cy(h,.24,.07,"#5c3b2a",bx,0,bz); let on=[bx,.05,bz]; for(let i=1;i<=9;i++){ const a=i/9, p=[bx+(ux-bx)*(1-Math.cos(a*PI*.5))*1,.05+Math.sin(Math.min(1,a*1.12)*PI*.5)*1.98-(a>.89?(a-.89)*.9:0),bz+(uz-bz)*(1-Math.cos(a*PI*.5))]; cub(A,h,"#d98d4f",on,p,.022,7); on=p; }
        const F=A.G(on[0],on[2],Math.atan2(uz,ux)*-1,h); F.position.y=on[1]-.34; const bak=A.M("#e0763f",{metalness:.35,roughness:.35}); A.mk(A.GK("o3fincan",()=>new T.CylinderGeometry(.13,.27,.3,20,1,true)),A.M("#e0763f",{metalness:.35,roughness:.35,side:T.DoubleSide}),1,1,1,0,.15,0,F); Cy(F,.13,.02,bak,0,.3,0); halka(A,F,bak,.23,.17,0,.085,.022,PI*2,12); const t=halka(A,F,"#ffd9a0",0,.012,0,.268,.014,PI*2,20); t.rotation.x=PI/2; top3(A,F,A.GLOW("#ffe3a0",A.gece?2.6:1.5),0,.08,0,.1); }
      if(PUF){ const p=X.yerel(PUF); /* armut koltuk */ const h=A.G(p[0],p[1],Math.atan2(r.w/2-p[0],r.d/2-p[1]),g); top3(A,h,"#f0a63c",0,.2,.04,.38,.54,1); top3(A,h,"#f0a63c",0,.42,-.15,.31,.95,.66); top3(A,h,"#ffc262",0,.33,.1,.25,.36,.88); [-1,0,1].forEach(k=>cub(A,h,"#c97c22",[k*.11,.6,-.3],[k*.02,.74,-.17],.012,5)); top3(A,h,"#c97c22",0,.73,-.16,.05,.7); yu(A,h,"#2f8f88",.12,.44,.06,.2,.2,.08,.035).rotation.set(-.5,.3,.2); } });
    X.katman("detay",g=>{ if(KITAP){ const p=X.yerel(KITAP), h=A.G(p[0],p[1],X.duvarYonu(KITAP),g); /* alçak kitaplık, plak ve bitki */ yu(A,h,CEV,0,.36,-.3,.94,.7,.34,.03); [.2,.5].forEach((y,j)=>{ B(h,.86,.26,.02,"#5f3823",0,y-.1,-.135); for(let i=0;i<9;i++) if((i+j*2)%7!==4) yu(A,h,["#e0755c","#ffc94d","#2f9f95","#fff0d9","#5b8fd0"][(i+j*3)%5],-.37+i*.092,y+.005+((i*3)%4)*.008,-.13,.07,.2+((i*5)%3)*.02,.1,.01); }); yu(A,h,MES,0,.72,-.3,.98,.04,.38,.018); const s=A.G(.28,-.3,0,h); s.position.y=.74; A.plant(s,.62); yu(A,h,"#d9604e",-.22,.79,-.28,.34,.1,.26,.03); A.Cy(h,.1,.015,"#2b2b2b",-.25,.84,-.28); A.Cy(h,.03,.02,"#ffcf87",-.25,.85,-.28); }
      if(ek){ /* fantom köşesi halısı ve askıda önlük */ const h=A.G(ek[0],ek[1],FR,g); const m=levha(A,h,"#2f8f88",0,.018,.28,1.0,1.36,.01,.2); m.rotation.x=-PI/2; const m2=cerceve(A,h,"#ffe5bf",0,.026,.28,.9,1.26,.008,.16,.05); m2.rotation.x=-PI/2; } });
    /* 1) lambanın altındaki ışık havuzu ve buhar: çalışan var mı diye kahve tüter */
    if(lq) X.canli(g=>{ const d=hedef(), L=[]; const h=new T.Mesh(new T.ConeGeometry(.62,1.55,20,1,true),new T.MeshBasicMaterial({color:"#ffd48a",transparent:true,opacity:.1,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})); h.position.set(lq[0]+d[0],.88,lq[1]+d[1]); g.add(h); return (dt,t)=>{ isik=Math.max(0,isik-dt); const hedefO=(A.gece?.2:.09)+(isik>0?.22:0); h.material.opacity+=(hedefO+Math.sin(t*1.3)*.012-h.material.opacity)*Math.min(1,dt*5||1); }; });
    /* 2) eğitimdeki çalışan fantom başta çalışır */
    const kadro=(A.snap&&A.snap.staff)||[]; if(ek){ const yer=[-1,1].map(s=>{ const lx=-.14+s*.38, lz=.6, q=Math.cos(FR), n=Math.sin(FR), dx=(lx+.14)*q+lz*n, dz=-(lx+.14)*n+lz*q; return {s,x:ek[0]+lx*q+lz*n,z:ek[1]-lx*n+lz*q,u:Math.abs(dx*.82-dz*.573)}; }).filter(q=>q.x>.3&&q.z>.3&&q.x<r.w-.3&&q.z<r.d-.3).sort((a,b)=>b.u-a.u)[0], on=yer?[yer.x,yer.z]:[-1,-1], donus=FR+PI+(yer?-yer.s*.5:0), k=[r.x+Math.floor(on[0]),r.y+Math.floor(on[1])], ici=on[0]>.3&&on[1]>.3&&on[0]<r.w-.3&&on[1]<r.d-.3, dolu=!onBos&&A.OCC.has(k[0]+","+k[1])&&!(k[0]===r.x+Math.floor(ek[0])&&k[1]===r.y+Math.floor(ek[1]));
      let coskun=0; X.canli(g=>{ if(!ici||dolu||!kadro.length) return null; const p=A.person(g,on[0],on[1],donus,"assistant",11), c=p.userData.char; if(!c) return null; const D=new T.Vector3(); g.userData.ogr=true; p.userData.dyn=true;
        return (dt,t)=>{ coskun=Math.max(0,coskun-dt); const d=dt||.2; A.AN.stand(c,t,6,d,Math.sin(t*.4)*.1); c.spine.rotation.x+=(.28-c.spine.rotation.x)*Math.min(1,d*4); if(coskun>0){ A.AN.arm(c,0,-2.6,0,-.2,-.3,8,d); A.AN.arm(c,1,-2.6,0,.2,-.3,8,d); return; } const v=Math.sin(t*9)*.008, s=Math.sin(FR), q=Math.cos(FR), W=(x,y,z)=>D.set(r.x+ek[0]+x*q+z*s,.12+y,r.y+ek[1]-x*s+z*q); A.AN.ik(c,0,W(-.08+v,1.0,.2),-.6,-.5,-.2,9,d); A.AN.ik(c,1,W(-.2,1.0+v,.2),.6,-.5,-.2,9,d); }; });
      X.dokun(ek[0],ek[1],.95,1.5,.95,()=>{ coskun=1.3; X.ses("drill"); X.kutla("yildiz",ek[0],1.3,ek[1],.6); }); }
    if(lq) X.dokun(lq[0],lq[1],.8,1.6,.8,()=>{ isik=2.5; X.ses("ring"); X.kutla("mutlu",r.w/2,1.2,r.d/2,.8); });
  }
});

/* ================================================================================== */
/* KABUL: deniz penceresi, dalga zemin, bankonun arkasında ışıklı dişli karşılama kemeri */
/* ================================================================================== */
const MESE="#e6a96a", MESE2="#c27d47", TUR="#17a89f", TUR2="#0f7f84";
function koy(A){ return A.mkTex("o3-koy"+(A.gece?"g":A.aksam?"a":""),(c,N)=>{ const R=A.gece?["#1b2c66","#4a6ca6","#1f5f86","#145a78"]:A.aksam?["#e0838a","#ffd9a0","#5b98b8","#7ed8cd"]:["#5cc4fb","#eafaf6","#2fb3d4","#7fe8d8"]; const g=c.createLinearGradient(0,0,0,N); [0,.5,.501,1].forEach((s,i)=>g.addColorStop(s,R[i])); c.fillStyle=g; c.fillRect(0,0,N,N);
  const e=(x,y,a,b,k)=>{ c.fillStyle=k; c.beginPath(); c.ellipse(x,y,a,b,0,0,7); c.fill(); }; e(N*.72,N*.24,38,38,A.gece?"#fffbe0":"#fff2b4"); [[80,120],[300,70],[210,170]].forEach(q=>{ for(let j=-1;j<=1;j++) e(q[0]+j*28,q[1],34,j?12:22,A.gece?"#7389bd":"#ffffff"); });
  /* tepeler ve beyaz kasaba */ c.save(); c.beginPath(); c.rect(0,0,N,N*.5); c.clip(); e(90,262,190,74,A.gece?"#33507a":"#79bfa9"); e(330,264,150,46,A.gece?"#3d5c86":"#92cdb2"); e(500,262,120,84,A.gece?"#2c4870":"#68b49e"); c.fillStyle=A.gece?"#c7d3ee":"#fffaf0"; [[40,226,22,24],[66,218,20,34],[92,228,26,22],[122,222,18,32],[452,214,20,36],[476,222,26,28]].forEach(q=>c.fillRect(q[0],q[1],q[2],q[3])); c.fillStyle="#ff8f6d"; [[66,212,20,7],[122,216,18,7],[452,208,20,7]].forEach(q=>c.fillRect(q[0],q[1],q[2],q[3])); c.fillStyle="#fffaf0"; c.fillRect(395,176,14,60); c.fillStyle="#e4574c"; c.fillRect(395,190,14,12); c.fillRect(391,168,22,10); c.restore();
  for(let j=0;j<46;j++) e((j*157)%N,N*.54+(57*j)%220,8+j%20,1.9,"#ffffff66"); [[130,330,1],[390,392,1.35]].forEach(q=>{ c.save(); c.translate(q[0],q[1]); c.scale(q[2],q[2]); c.fillStyle="#ff7f66"; c.beginPath(); c.moveTo(-42,0); c.lineTo(42,0); c.lineTo(26,14); c.lineTo(-30,14); c.fill(); c.fillStyle="#fffef8"; c.beginPath(); c.moveTo(-4,-74); c.lineTo(-4,-5); c.lineTo(-36,-5); c.fill(); c.beginPath(); c.moveTo(3,-64); c.lineTo(3,-5); c.lineTo(36,-5); c.fill(); c.restore(); });
  c.lineWidth=14; c.strokeStyle="#ffffff55"; c.beginPath(); c.moveTo(20,270); c.lineTo(170,60); c.moveTo(60,280); c.lineTo(140,168); c.stroke(); },512); }
function denizPencere(A,g,x,w,kemer){ const T=A.T, y0=.98, h=1.36, k=.46; const geo=A.GK("o3pen"+w.toFixed(2),()=>{ const s=new T.Shape(); s.moveTo(-w/2,0); s.lineTo(w/2,0); s.lineTo(w/2,h-k); s.bezierCurveTo(w/2,h+k*.34,-w/2,h+k*.34,-w/2,h-k); s.closePath(); const G=new T.ShapeGeometry(s,14), u=G.attributes.uv, or=Math.min(1,w/h*.86); for(let j=0;j<u.count;j++) u.setXY(j,.5+u.getX(j)/w*or,.12+u.getY(j)/h*.86); return G; });
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:koy(A)})); m.position.set(x,y0,.05); g.add(m);
  const c=A.GK("o3penk"+w.toFixed(2),()=>new T.TubeGeometry(new T.CubicBezierCurve3(new T.Vector3(-w/2,h-k,0),new T.Vector3(-w/2,h+k*.34,0),new T.Vector3(w/2,h+k*.34,0),new T.Vector3(w/2,h-k,0)),16,.05,6,false)); A.mk(c,A.M("#fffaf0"),1,1,1,x,y0,.07,g);
  [-1,1].forEach(s=>A.B(g,.09,h-k,.09,"#fffaf0",x+s*w/2,y0,.07)); const N=w>1.5?2:1; for(let i=1;i<=N;i++) A.B(g,.035,h-.1,.04,"#fffaf0",x-w/2+w*i/(N+1),y0,.07); A.B(g,w,.035,.04,"#fffaf0",x,y0+.62,.07); yu(A,g,MESE,x,y0-.03,.13,w+.26,.075,.24,.03);
  /* çiçekli saksılar */ [-.32,0,.32].slice(0,w>1.3?3:2).forEach((d,i)=>{ const X=x+d*w+(w>1.3?0:.16*w); A.Cy(g,.055,.09,["#ff8f6d","#ffffff",TUR][i],X,y0+.01,.16); top3(A,g,"#4fae6b",X,y0+.14,.16,.075,.8); top3(A,g,["#ff6f8e","#ffc94d","#ff8f6d"][i],X+.03,y0+.18,.19,.032); top3(A,g,["#ff6f8e","#ffc94d","#ff8f6d"][i],X-.035,y0+.175,.2,.026); }); }
tanim("reception",{
  duvar(v,A){ const g=v.g,n=v.n,B=A.B; B(g,n+.016,2.47,.112,"#fff1dc",0,.12,-.042); yu(A,g,MESE2,0,2.605,-.03,n+.05,.12,.19,.04);
    /* turkuaz lambri, dalga pervaz */ B(g,n,.72,.025,TUR,0,.12,.014); B(g,n,.1,.05,TUR2,0,.12,.02); const m=Math.max(1,Math.round(n/.24)),w=n/m; for(let i=0;i<m;i++) B(g,w-.045,.5,.02,"#35c0b4",-n/2+w*(i+.5),.27,.03); yu(A,g,MESE,0,.87,.045,n,.07,.1,.03);
    if(n>=2){ const pw=Math.min(2.5,n-.9); denizPencere(A,g,0,pw); const yan=(n-pw)/2-.12; [-1,1].forEach(s=>{ const x=s*(n/2-yan/2-.02); const c=Math.max(1,Math.floor(yan/.1)); for(let i=0;i<c;i++) yu(A,g,i%2?MESE:"#efbd82",x-yan/2+(i+.5)*yan/c,1.72,.03,yan/c-.015,1.6,.05,.02);
        if(yan>.42){ /* gemici feneri */ yu(A,g,TUR2,x,2.0,.09,.05,.05,.12,.02); A.Cy(g,.07,.17,A.GLOW("#ffdf9a",A.gece?2.2:.9),x,1.76,.15); A.Cy(g,.085,.03,TUR2,x,1.93,.15); A.Cy(g,.085,.03,TUR2,x,1.74,.15); } });
      if(n>=4){ /* can simidi */ const x=n/2-.34; const h=halka(A,g,"#ffffff",x,1.3,.09,.16,.05,PI*2,20); for(let i=0;i<4;i++){ const t=halka(A,g,"#ff6f5b",x,1.3,.09,.16,.053,PI/4,6); t.rotation.z=i*PI/2+PI/8; } } } },
  zemin(c,W,H,o){ const s=o.secili, r=o.r; if(!s){ c.fillStyle="#a8662f"; c.fillRect(0,0,W,H); const R=["#e2a869","#d99a59","#ebb67a","#d3924f"]; const p=.25; for(let j=0;j*p<H;j++){ let x=-((j*.73)%1.3), i=0; while(x<W){ const L=1.1+((j*5+i*3)%4)*.16; c.fillStyle=R[(j*3+i*2)%4]; c.fillRect(x+.006,j*p+.006,L-.012,p-.012); c.globalAlpha=.16; c.fillStyle="#7a4319"; c.fillRect(x+.1,j*p+.09,L*.6,.012); c.fillRect(x+.3,j*p+.17,L*.5,.01); c.globalAlpha=1; x+=L; i++; } } }
    /* kıyı: köpüklü dalga kakması, odanın ön köşesini sarar */ c.save(); c.beginPath(); c.rect(0,0,W,H); c.clip(); const dalga=(k,renk,a)=>{ c.globalAlpha=(s?.35:1)*a; c.fillStyle=renk; c.beginPath(); c.moveTo(W+.1,H+.1); c.lineTo(W+.1,H*.38+k); const N=26; for(let i=0;i<=N;i++){ const u=i/N, x=W-u*W*.86, y=H*.4+k+Math.pow(u,1.5)*H*.68+Math.sin(u*13+k*4)*.07; c.lineTo(x,y); } c.lineTo(W*.1,H+.1); c.closePath(); c.fill(); }; dalga(-.02,"#c98a4c",.55); dalga(.02,"#ffe7b8",1); dalga(.5,"#fffaf0",.95); dalga(.56,"#8fe6d8",1); dalga(.78,"#fffaf0",.8); dalga(.83,"#4cc9bf",1); dalga(1.3,"#d6fbf3",.6); dalga(1.34,"#2bb0b0",1);
    /* kumda deniz yıldızı, midye ve çakıl */ c.globalAlpha=s?.5:1; for(let i=0;i<7;i++){ const u=.08+i*.135, x=W-u*W*.86, y=H*.4+.27+Math.pow(u,1.5)*H*.68+Math.sin(u*13+1)*.07; if(i%3===0){ c.fillStyle="#ff8a63"; c.beginPath(); for(let k=0;k<10;k++){ const a=k*PI/5+i,R2=k%2?.045:.1; c.lineTo(x+Math.cos(a)*R2,y+Math.sin(a)*R2); } c.fill(); } else if(i%3===1){ c.fillStyle="#fff"; c.beginPath(); c.arc(x,y,.07,PI,0); c.closePath(); c.fill(); c.strokeStyle="#f0b7a0"; c.lineWidth=.012; for(let k=1;k<4;k++){ c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.cos(PI+k*PI/4)*.065,y+Math.sin(PI+k*PI/4)*.065); c.stroke(); } } else { c.fillStyle="#d9b27a"; [[0,0,.03],[.08,.03,.02],[-.06,.04,.022]].forEach(q=>{ c.beginPath(); c.arc(x+q[0],y+q[1],q[2],0,7); c.fill(); }); } }
    c.globalAlpha=s?.3:.8; c.strokeStyle="#c9f5ec"; c.lineWidth=.03; c.lineCap="round"; for(let i=0;i<9;i++){ const x=W-.5-(i*.83)%(W*.5), y=H-.35-(i*.37)%(H*.3); c.beginPath(); c.arc(x,y,.1,PI*1.1,PI*1.9); c.arc(x+.19,y,.1,PI*1.1,PI*1.9); c.stroke(); } c.restore();
    c.globalAlpha=s?.4:.95; c.lineWidth=.1; c.strokeStyle="#0f7f84"; c.strokeRect(.06,.06,W-.12,H-.12); c.lineWidth=.028; c.strokeStyle="#ffd98f"; c.strokeRect(.15,.15,W-.3,H-.3); c.globalAlpha=1; },
  ic(X){ const A=X.A, r=X.r, T=A.T, B=A.B, Cy=A.Cy; const lvK=()=>{ const a=X.adet("digital")?X.seviye("digital"):0, b=X.adet("waiting")?X.seviye("waiting"):0; return Math.max(1,a,b); };
    /* banko oyun.js'te kurulur: sekreterli grubu bul */
    const bk=A.scene.children.find(o=>o.isGroup&&o.userData.dyn&&Math.abs(o.position.y-.12)<.001&&o.position.x>r.x&&o.position.x<r.x+r.w&&o.position.z>r.y&&o.position.z<r.y+r.d&&o.children.some(q=>q.userData&&q.userData.char)); if(!bk) return;
    const bx=bk.position.x-r.x, kx=Math.max(1.1,Math.min(r.w-1.1,bx)), bz=bk.position.z-r.y, geri=Math.min(1.36,bz-.14), kz=bz-geri; let par=0;
    X.katman("ana",g=>{ if(geri<.85) return; const lv=lvK(), h=A.G(kx,kz,0,g), al=lv>=4?A.M("#f3c04f",{metalness:.55,roughness:.28}):A.M(MESE); const W=1.0;
      /* karşılama kemeri: turkuaz sırt, çıtalar, ışıklı diş */
      levha(A,h,TUR2,0,1.16,-.06,W*2,2.3,.07,.62); B(h,W*2,.6,.07,TUR2,0,0,-.025); cerceve(A,h,al,0,1.16,-.07,W*2+.12,2.42,.13,.68,.09); B(h,.09,.62,.13,al,-W-.015,0,-.005); B(h,.09,.62,.13,al,W+.015,0,-.005);
      for(let i=-4;i<=4;i++) yu(A,h,i%2?"#1fb3aa":"#28c4b8",i*.2,.62,.03,.16,1.16,.05,.02);
      pul(A,h,"#ffffff",0,1.72,.012,.47,.02); pul(A,h,A.gece?A.GLOW("#ff9f4a",.42):A.GLOW("#ffb547",.12),0,1.72,.032,.42,.015); disLevha(A,h,A.GLOW("#fffdf4",A.gece?.55:.25),0,1.70,.06,.66,.06);
    });
    X.katman("detay",g=>{ const lv=lvK(); if(geri>=.85){ const h=A.G(kx,kz,0,g), al=lv>=4?A.M("#f3c04f",{metalness:.55,roughness:.28}):A.M(MESE);
      if(lv>=3) for(let i=0;i<9;i++){ const a=PI*(i/8); top3(A,h,A.GLOW("#ffe08a",A.gece?2.2:1.3),Math.cos(a)*.55,1.72+Math.sin(a)*.55,.03,.028); }
      if(lv>=5){ [-1,1].forEach(s=>{ yu(A,h,al,s*.72,1.32,.05,.05,.6,.06,.02); top3(A,h,al,s*.72,1.66,.05,.05); }); } }
      const h=A.G(bx,bz,0,g); /* bankonun üstü: çağrı zili, broşürler; seviyeyle ikinci ekran */
      Cy(h,.05,.014,"#0f5560",.02,.768,.17); top3(A,h,A.M("#f3c04f",{metalness:.6,roughness:.25}),.02,.785,.17,.042,.75); top3(A,h,"#0f5560",.02,.822,.17,.009);
      [["#ff8f6d",-.06],["#ffffff",0],["#ffc94d",.06]].forEach((q,i)=>{ const p=yu(A,h,q[0],-.53+q[1],.83,.18,.055,.12,.012,.004); p.rotation.x=-.25; }); yu(A,h,TUR,-.53,.782,.185,.22,.03,.06,.012);
      if(geri>=.85){ const z=-geri; [-1,1].forEach(s=>{ yu(A,h,MESE2,s*.62,.3,z+.14,.5,.58,.2,.03); for(let i=0;i<3;i++) yu(A,h,["#ffe1b0","#ffffff","#bdeee4"][i],s*.62,.14+i*.17,z+.245,.44,.14,.02,.008); }); for(let i=0;i<5;i++) yu(A,h,["#ff8f6d","#ffffff","#ffc94d","#8ed6f6","#ffffff"][i],-.78+i*.075,.7,z+.14,.055,.2+(i%2)*.03,.14,.01); Cy(h,.06,.1,"#ffffff",.62,.59,z+.14); top3(A,h,"#4fae6b",.62,.76,z+.14,.1); }
      if(lv>=3){ cub(A,h,"#cfe3e6",[.36,.76,-.16],[.36,.94,-.16],.02); const e=yu(A,h,"#15556a",.36,1.05,-.16,.42,.28,.04,.018); yu(A,h,"#ffffff",.36,1.05,-.135,.4,.26,.012,.005); disLevha(A,h,TUR,.36,1.05,-.128,.13,.008); } });
    /* 1) süzülen martılar: karşılama kemerinin önünde döner; kayıt sürerken hızlanır */
    if(geri>=.85) X.canli(g=>{ const m=new T.Group(); g.add(m); const b=A.M("#ffffff",{roughness:.5}); for(let i=0;i<3;i++){ const a=i*2.1, k=A.G(Math.cos(a)*(.62+i*.12),Math.sin(a)*(.62+i*.12),-a,m); k.position.y=(i-1)*.09; k.rotation.z=.12; top3(A,k,b,0,0,0,.052,.8,1.9); top3(A,k,b,0,.028,.085,.036); cub(A,k,"#ff9f45",[0,.022,.11],[0,.015,.15],.009,5); B(k,.05,.008,.06,"#8fb3c4",0,-.004,-.11); [-1,1].forEach(s=>{ yu(A,k,b,s*.09,.03,.01,.15,.014,.09,.006).rotation.z=s*.35; const u=yu(A,k,"#8fb3c4",s*.2,.045,-.01,.11,.012,.065,.005); u.rotation.set(0,s*.25,-s*.12); }); }
      A.MERGE(m,true); let hz=.35,a=0; return (dt,t)=>{ const q=masaIsi(A); par=Math.max(0,par-dt); hz+=((par>0?3.2:q>0?.75:.35)-hz)*Math.min(1,dt*2.5); a+=dt*hz; m.position.set(kx,2.3+Math.sin(t*1.1)*.035,kz+.62); m.scale.set(1,1,.55); m.rotation.y=0; g.userData.a=a; m.children.forEach(o=>{ o.rotation.y=-a; }); }; });
    /* 2) kayıt fişi: hastanın kaydı ilerledikçe bankodan çıkar */
    X.canli(g=>{ const f=new T.Group(); g.add(f); yu(A,f,"#ffffff",0,0,.09,.11,.006,.18,.002); [0,1,2].forEach(i=>B(f,.07-.02*(i%2),.003,.012,i?"#8fb3c4":"#17a89f",0,.003,.05+i*.045)); A.MERGE(f,true); f.position.set(bx-.18,.775,bz+.08); return dt=>{ const m=masaIsi(A); f.visible=m>0; f.scale.z=Math.max(.05,m); }; });
    X.dokun(bx,bz-.1,1.7,1.25,.9,()=>{ par=2; X.ses("call"); X.kutla("yildiz",bx,1.6,bz-.4,.8); });
  }
});
/* kabuldeki kaydın gerçek ilerlemesi 0..1 */
function masaIsi(A){ const L=A.istasyon(); for(let i=0;i<L.length;i++){ const s=L[i]; if(s.type==="desk"&&s.busy&&!s.busy.path&&s.dur!=null) return Math.max(.02,Math.min(1,s.t/s.dur)); } return 0; }
})();
