/* TEPSİ · oda içleri 2: sterilizasyon, protez laboratuvarı, periodontoloji.
   Hareketler odadaki ya da klinikteki gerçek tedavilere bağlıdır; dokunma yalnız görsel tepki verir, ödül yoktur. */
(function(){ "use strict";
const OD=window.TEPSI_ODA; if(!OD) return; const PI=Math.PI;
/* ---------- ortak küçük parçalar ---------- */
const hal=(A,id)=>{ const k=A.__oda2||(A.__oda2={}); return k[id]||(k[id]={yer:{}}); };
const kis=(a,b,v)=>Math.max(a,Math.min(b,v)), kay=(a,b,k,dt)=>dt? a+(b-a)*(1-Math.exp(-k*dt)) : b;
const yumus=k=>{ k=kis(0,1,k); return k*k*(3-2*k); };
const gr=(A,p,x,y,z,ry)=>{ const g=new A.T.Group(); g.position.set(x,y,z); if(ry) g.rotation.y=ry; p.add(g); return g; };
const cisim=(A,p,geo,renk,x,y,z,o)=>{ const m=new A.T.Mesh(geo,typeof renk==="string"?A.M(renk,o):renk); m.position.set(x,y,z); m.castShadow=m.receiveShadow=true; p.add(m); return m; };
/* az köşeli silindir: dik (y taban) ve yatık (orta nokta) */
const sg=(A,n)=>A.GK("o2s"+n,()=>new A.T.CylinderGeometry(1,1,1,n));
const si=(A,p,r,b,renk,x,y,z,n)=>{ const m=cisim(A,p,sg(A,n||10),renk,x,y+b/2,z); m.scale.set(r,b,r); return m; };
const yat=(A,p,r,b,renk,x,y,z,eksen,n)=>{ const m=cisim(A,p,sg(A,n||10),renk,x,y,z); m.scale.set(r,b,r); if(eksen==="x") m.rotation.z=PI/2; else m.rotation.x=PI/2; return m; };
const kure=(A,p,r,renk,x,y,z,sy)=>{ const m=cisim(A,p,r<.03?A.GK("o2kc",()=>new A.T.IcosahedronGeometry(1,0)):r<.062?A.GK("o2kk",()=>new A.T.SphereGeometry(1,7,5)):A.GK("o2k",()=>new A.T.SphereGeometry(1,10,7)),renk,x,y,z); m.scale.set(r,r*(sy||1),r); return m; };
const simit=(A,p,r,t,renk,x,y,z,n)=>cisim(A,p,A.GK("o2t|"+r+"|"+t+"|"+(n||20),()=>new A.T.TorusGeometry(r,t,6,n||20)),renk,x,y,z);
const cubuk=(A,p,a,b,r,renk)=>{ const u=new A.T.Vector3(...a), v=new A.T.Vector3(...b), d=v.clone().sub(u), m=cisim(A,p,sg(A,8),renk,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2); m.scale.set(r,d.length(),r); m.quaternion.setFromUnitVectors(new A.T.Vector3(0,1,0),d.normalize()); return m; };
/* yuvarlak köşeli kutu: ölçüler dıştan dışa, küçük parçada az köşe. y taban */
const kt=A=>A.__kt||(A.__kt=(p,w,h,d,r,renk,x,y,z)=>{ const b=Math.max(w,h,d), s=b>1?2:1; r=Math.min(r,w*.3,d*.3,h*.55); const ge=A.GK("o2b|"+[w,h,d,r].map(v=>v.toFixed(3)).join(), ()=>{ const T=A.T, bv=r*.7, W=w/2-bv, D=d/2-bv, q=Math.max(.001,r*.5), sh=new T.Shape(); sh.moveTo(-W+q,-D); sh.absarc(W-q,-D+q,q,-PI/2,0,false); sh.absarc(W-q,D-q,q,0,PI/2,false); sh.absarc(-W+q,D-q,q,PI/2,PI,false); sh.absarc(-W+q,-D+q,q,PI,PI*1.5,false);
    const g=new T.ExtrudeGeometry(sh,{depth:Math.max(.001,h-2*bv),bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:s,curveSegments:s}); g.rotateX(-PI/2); g.translate(0,bv,0); return g; }); return cisim(A,p,ge,renk,x,y,z); });
const golgesiz=g=>{ g.traverse(o=>{ if(o.isMesh) o.castShadow=false; }); return g; };
/* yazı ya da ekran düzlemi */
const pano=(A,p,w,h,tex,x,y,z)=>{ const m=new A.T.Mesh(new A.T.PlaneGeometry(w,h),new A.T.MeshBasicMaterial({map:tex,toneMapped:false})); m.position.set(x,y,z); m.userData.kendi=true; p.add(m); return m; };
const tuval=(A,w,h)=>{ const c=document.createElement("canvas"); c.width=w; c.height=h; const t=new A.T.CanvasTexture(c); t.encoding=A.T.sRGBEncoding; t.minFilter=A.T.LinearFilter; t.generateMipmaps=false; return {c,x:c.getContext("2d"),t}; };
const yuvar=(x,a,b,w,h,r)=>{ x.beginPath(); x.moveTo(a+r,b); x.arcTo(a+w,b,a+w,b+h,r); x.arcTo(a+w,b+h,a,b+h,r); x.arcTo(a,b+h,a,b,r); x.arcTo(a,b,a+w,b,r); x.closePath(); };
/* eşyanın sahnedeki yeri: hareketli parça oraya kurulur. Kart resminde null döner */
function sahnede(A,oda,id,g,lv){ let p=g; while(p.parent) p=p.parent; if(p!==A.scene) return null; g.updateWorldMatrix(true,false); const e=g.matrixWorld.elements, k=Math.floor(e[12])+","+Math.floor(e[14]), H=hal(A,oda); (H.yer[id]=H.yer[id]||{})[k]={x:e[12],z:e[14],rot:Math.atan2(e[8],e[10]),lv}; return H; }
const yerler=(A,oda,id)=>{ const L=hal(A,oda).yer[id]||{}; return Object.keys(L).map(k=>L[k]); };
/* oda.js ile aynı kural: tezgâh kuzeyde ya da batıda */
const arkaOf=r=>{ const d=r.door, e=d?({s:"n",n:"s",e:"w",w:"e"})[d.side]:"n"; if(e==="n"||e==="w") return e; const k=(r.doors&&r.doors.length?r.doors:d?[d]:[]).map(q=>q.side); return k.indexOf("n")<0?"n":k.indexOf("w")<0?"w":e; };
const varMi=(free,x,y)=>free.some(t=>t[0]===x&&t[1]===y);
const kutucuk=(X,x,y)=>X.al(t=>t[0]===x&&t[1]===y?9:-99);
/* klinikte o an süren tedavi sayısı (koltuk ya da röntgen) */
const suren=(A,suz)=>{ const L=A.istasyon(); let n=0,k=0; for(let i=0;i<L.length;i++){ const s=L[i]; if(s.type==="desk"||!s.busy||s.busy.path||s.dur==null) continue; if(suz&&!suz(s)) continue; n++; k=Math.max(k,Math.min(1,s.t/s.dur)); } return {n,k}; };
const bosalt=g=>{ while(g.children.length){ const c=g.children[0]; c.traverse(o=>{ if(o.isMesh&&o.name==="birleşik"&&o.geometry) o.geometry.dispose(); }); g.remove(c); } };
/* hareketli alt grup: kendi içinde toplanır */
const oynar=(A,p,f,golge)=>{ const g=new A.T.Group(); f(g); if(!golge) golgesiz(g); if(A.GX) A.GX.birlestir(g,{}); g.userData.dyn=true; p.add(g); return g; };
/* birkaç parça tek ağda, tek çizim: parça i kendi köşe aralığında kayar ve ölçeklenir. koy(i,x,y,z,öx,öy,öz). GX yoksa parçalar ayrı grup kalır */
const tekAg=g=>{ const L=[]; g.traverse(o=>{ if(o.isMesh) L.push(o); }); return L.length===1&&L[0].parent===g?L[0]:null; };
const parcali=(A,p,L)=>{ const H=[],N=[]; const g=new A.T.Group(); g.userData.dyn=true; p.add(g); L.forEach(f=>{ const h=new A.T.Group(); f(h); golgesiz(h); g.add(h); if(A.GX) A.GX.birlestir(h,{}); H.push(h); const q=tekAg(h); N.push(q?q.geometry.attributes.position.count:-1); });
  const son=L.map(()=>""); let m=null; if(A.GX&&N.every(n=>n>0)){ const esk=H.map(h=>tekAg(h).geometry); g.userData.dyn=false; A.GX.birlestir(g,{}); g.userData.dyn=true; H.forEach(h=>g.remove(h)); esk.forEach(q=>q.dispose()); m=tekAg(g); }
  const at=m&&m.geometry.attributes.position, ilk=at&&at.array.slice(), bas=[]; let v=0; N.forEach(n=>{ bas.push(v); v+=n; }); let a0=1e9,a1=0;
  g.userData.koy=(i,x,y,z,sx,sy,sz)=>{ if(sx==null) sx=sy=sz=1; const k=[x,y,z,sx,sy,sz].map(q=>q.toFixed(4)).join(); if(k===son[i]) return; son[i]=k; if(!m){ H[i].position.set(x,y,z); H[i].scale.set(sx||1e-4,sy||1e-4,sz||1e-4); return; }
    const P=at.array, b=bas[i]*3, e=b+N[i]*3; for(let j=b;j<e;j+=3){ P[j]=ilk[j]*sx+x; P[j+1]=ilk[j+1]*sy+y; P[j+2]=ilk[j+2]*sz+z; } a0=Math.min(a0,b); a1=Math.max(a1,e); at.updateRange={offset:a0,count:a1-a0}; at.needsUpdate=true; };
  return g; };
const ok=(c,x,y,a,b,renk,al)=>{ c.save(); c.translate(x,y); c.rotate(a); c.globalAlpha=al; c.strokeStyle=renk; c.lineWidth=b*.34; c.lineCap=c.lineJoin="round"; c.beginPath(); c.moveTo(-b*.38,-b*.5); c.lineTo(b*.3,0); c.lineTo(-b*.38,b*.5); c.stroke(); c.restore(); };

/* cihazın önündeki dokunma kutusu: cihaz sonradan gelirse kurulur, seviye değişince yerine oturur. Gövdeye dokununca yine cihaz kartı açılır */
const onKutu=(X,H,ad,e,en,boy,y,f)=>{ const K=H.kutu||(H.kutu={}); let m=K[ad]; const x=e.x-X.r.x+Math.sin(e.rot)*.5, z=e.z-X.r.y+Math.cos(e.rot)*.5; if(!m){ m=X.dokun(x,z,en,boy,.14,f); if(!m) return; K[ad]=m; } m.scale.set(en,boy,.14); m.position.set(X.r.x+x,.12+y,X.r.y+z); m.rotation.y=e.rot; m.updateMatrixWorld(true); };

/* ================================================================== */
/* STERİLİZASYON: kirli kabul > yıkama > paketleme > otoklav > depo     */
/* ================================================================== */
const TUR="#f58a3a", MAVI="#2f95dc", CELIK="#d5e0e6", KOYU="#2a4757", INCI="#f7fbfc";
const OTO={1:{w:.72,y:.62,h:.5,r:.17},2:{w:.8,y:.58,h:.58,r:.2},3:{w:.88,y:.04,h:1.34,r:.28,cy:.72},4:{w:.9,y:.04,h:1.5,r:.3,cy:.78},5:{w:.92,y:.04,h:1.66,r:.31,cy:.84}};
Object.keys(OTO).forEach(k=>{ const o=OTO[k]; if(!o.cy) o.cy=o.y+o.h*.5; o.z=.36; });
function otoKapak(A,p,lv){ const o=OTO[lv], r=o.r, g=new A.T.Group(); p.add(g); const KR=A.M(lv>=4?"#f2c14e":"#c3d3db",{metalness:.35,roughness:.3});
  /* menteşe solda: kapak +x yönünde uzanır */
  simit(A,g,r,.042,KR,r+.04,0,.03,24); const cam=yat(A,g,r*.92,.03,A.GLOW("#ffc56b",.62),r+.04,0,.03,"z",24);
  kt(A)(g,.05,.12,.05,.015,KR,.0,-.06,.02);
  const el=gr(A,g,r+.04,0,.085); simit(A,el,r*.66,.026,"#e2552d",0,0,.02,18); [0,1,2].forEach(k=>{ const s=A.B(el,.03,r*1.3,.03,"#e2552d",0,-r*.65,.02); s.position.y=0; s.rotation.z=k*PI/3; }); yat(A,el,.035,.05,INCI,0,0,0,"z",10);
  return g; }
function otoklav(A,g,lv,H){ const o=OTO[lv], B=A.B, RB=kt(A), W=A.M(INCI,{roughness:.28}), M2=A.M(MAVI,{roughness:.35}), z0=-.03, zf=o.z-.02;
  if(lv<=2){ /* masa üstü cihaz ve arabası */
    [[-.32,-.24],[.32,-.24],[-.32,.24],[.32,.24]].forEach(([x,z])=>{ si(A,g,.022,o.y-.06,CELIK,x,.05,z,8); kure(A,g,.045,KOYU,x,.045,z); });
    RB(g,.82,.05,.66,.05,CELIK,0,o.y-.05,0); RB(g,.76,.04,.6,.05,CELIK,0,.2,0); [-.2,.04].forEach((x,i)=>RB(g,.2,.13,.3,.03,i?"#bfe3f7":MAVI,x,.24,0)); RB(g,.12,.2,.12,.03,"#dff1fb",.27,.24,.05); }
  RB(g,o.w,o.h,.7,.09,W,0,o.y,z0);
  RB(g,o.w+.02,.07,.72,.09,M2,0,o.y+(lv<=2?.02:.03),z0);
  /* kazan ağzı ve içindeki paketler */
  simit(A,g,o.r+.012,.03,CELIK,0,o.cy,zf,24); yat(A,g,o.r,.02,A.M("#173440",{roughness:.5}),0,o.cy,zf+.004,"z",24);
  [-.36,.2].forEach((dy,j)=>{ B(g,o.r*1.5,.012,.02,CELIK,0,o.cy+dy*o.r-.012,zf+.02); for(let i=0;i<3;i++) RB(g,o.r*.36,o.r*.3,.02,.008,(i+j)%2?"#eaf6fd":"#6cc0f2",(i-1)*o.r*.46,o.cy+dy*o.r,zf+.022); });
  if(lv>=3){ /* ayaklı gövde: gösterge paneli, tartım kapağı */
    RB(g,o.w*.78,.22,.03,.02,KOYU,0,o.y+o.h-.3,zf-.005); B(g,.2,.12,.012,A.GLOW("#5fe0c8",.9),-.16,o.y+o.h-.25,zf+.02); [.06,.14,.22].forEach((x,i)=>yat(A,g,.028,.02,A.GLOW(["#ffd54f","#69f0ae","#ff8a65"][i],.9),x,o.y+o.h-.19,zf+.025,"z",10));
    RB(g,o.w*.8,.2,.03,.03,"#cfe4ef",0,.1,zf-.005); B(g,.26,.03,.03,KOYU,0,.2,zf+.02);
    /* üstte yatık buhar kazanı: çamaşır makinesinden ayıran siluet */
    const by=o.y+o.h+.03; yat(A,g,.27,.62,CELIK,0,by,-.05,"z",18); [-.26,-.05,.16].forEach(z=>simit(A,g,.275,.02,lv>=4?"#f2c14e":"#8fb4c6",0,by,z,18)); yat(A,g,.2,.03,"#eef5f8",0,by,.27,"z",16); yat(A,g,.09,.03,INCI,0,by+.03,.29,"z",14); const ib=B(g,.014,.07,.012,"#e2552d",.012,by+.02,.312); ib.rotation.z=-.6; si(A,g,.035,.12,"#e2552d",-.12,by+.24,-.05,8); cubuk(A,g,[.12,by+.2,-.12],[.12,by+.42,-.34],.035,CELIK); }
  else { RB(g,.16,.1,.02,.015,KOYU,o.w/2-.12,o.y+o.h-.14,zf); B(g,.11,.05,.01,A.GLOW("#5fe0c8",.9),o.w/2-.12,o.y+o.h-.115,zf+.018); }
  if(lv===2){ RB(g,.34,.2,.36,.05,A.M("#a9dcf5",{roughness:.2}),-.16,o.y+o.h-.01,-.08); si(A,g,.05,.04,MAVI,-.16,o.y+o.h+.19,-.08); RB(g,.2,.12,.2,.03,KOYU,.22,o.y+o.h-.01,-.05); B(g,.12,.09,.01,"#fffdf4",.22,o.y+o.h+.08,.045).rotation.x=-.5; }
  if(lv>=4){ /* yan yükleme rafı ve döngü ışığı kulesi */
    ["#69f0ae","#ffd54f","#ff7043"].forEach((c,i)=>si(A,g,.05,.07,A.GLOW(c,i?.45:1.3),o.w/2-.08,o.y+o.h-.01+i*.075,.18,12));
    [-1,1].forEach(s=>RB(g,.05,o.h*.9,.05,.02,A.M("#f2c14e",{metalness:.35,roughness:.3}),s*(o.w/2-.02),o.y+.06,zf-.01)); }
  if(lv>=5){ /* üst tank, buhar borusu, geniş ekran */
    [-1,1].forEach(q=>{ si(A,g,.07,.3,"#8fd0f4",q*.36,o.y+o.h-.01,-.22,12); kure(A,g,.07,"#8fd0f4",q*.36,o.y+o.h+.29,-.22); }); simit(A,g,o.r+.075,.016,A.GLOW("#5fd3ff",1.5),0,o.cy,zf+.01,28); }
  if(!H){ const k=otoKapak(A,g,lv); k.position.set(-o.r-.04,o.cy,zf+.02); k.rotation.y=-.55; } }
const simitX=(A,p,r,t,c,x,y,z)=>{ const m=simit(A,p,r,t,c,x,y,z,16); m.rotation.y=PI/2; return m; };
const poset=(A,g,x,y,z,ry,c)=>{ const p=gr(A,g,x,y,z,ry); kt(A)(p,.21,.03,.15,.012,"#f4fafd",0,0,0); kt(A)(p,.17,.035,.11,.012,c||"#62bdf2",0,.004,0); A.B(p,.03,.003,.1,"#5d4037",-.055,.04,0); return p; };
const sepet=(A,g,x,y,z)=>{ const p=gr(A,g,x,y,z); kt(A)(p,.26,.075,.24,.025,TUR,0,0,0); kt(A)(p,.21,.02,.19,.02,"#8a4a22",0,.066,0); [-.05,0,.055].forEach((dz,i)=>{ const s=yat(A,p,.011,.19,CELIK,0,.095,dz,"x",6); s.rotation.y=(i-1)*.22; kure(A,p,.018,"#c94f3d",.05*(i-1),.1,dz); }); return p; };
/* otoklavların kutucukları: tezgâh kuzeydeyse batı duvarı, batıdaysa güneye yakın bariyer sırası */
function otoYer(r,free,arka){ const L=[]; if(arka==="w"){ for(let x=r.x+r.w-1;x>r.x;x--) L.push([x,r.y+r.d-2,0]); } else for(let y=r.y+1;y<r.y+r.d-1;y++) L.push([r.x,y,PI/2]);
  const q=L.find(t=>varMi(free,t[0],t[1])); return q?{t:[q[0],q[1]],rot:q[2]}:null; }

OD.tanim("steri",{
  yer:(r,id,free,arka)=>{ if(id!=="steri") return null; return otoYer(r,free,arka||arkaOf(r)); },
  esya:{ steri:(g,lv,A)=>otoklav(A,g,lv,sahnede(A,"steri","steri",g,lv)) },
  zemin:(c,W,H,o)=>{ const n=arkaOf(o.r)==="n", al=o.secili?.3:1, gc=o.gece;
    const kirli=()=>{ c.beginPath(); if(n){ c.moveTo(W,1.7); c.lineTo(W-1.05,1.7); c.quadraticCurveTo(W-1.62,1.7,W-1.62,2.2); c.lineTo(W-1.62,H); c.lineTo(W,H); } else { c.moveTo(W,0); c.lineTo(W-1.62,0); c.lineTo(W-1.62,.5); c.quadraticCurveTo(W-1.25,.75,W-1.25,1.2); c.lineTo(W-1.25,H*.5); c.quadraticCurveTo(W-1.2,H*.56,W-.8,H*.56); c.lineTo(W,H*.56); } c.closePath(); };
    c.globalAlpha=o.secili?.16:.94; c.fillStyle=gc?"#8fbfe0":"#a9d9f5"; c.fillRect(0,0,W,H);
    c.globalAlpha=o.secili?.34:1; c.fillStyle="#ffb06b"; kirli(); c.fill();
    if(!o.secili){ c.save(); c.globalAlpha=.2; c.strokeStyle="#ffffff"; c.lineWidth=.035; for(let x=.5;x<W;x+=.5){ c.beginPath(); c.moveTo(x,0); c.lineTo(x,H); c.stroke(); } for(let y=.5;y<H;y+=.5){ c.beginPath(); c.moveTo(0,y); c.lineTo(W,y); c.stroke(); } c.restore(); }
    /* bariyer çizgisi */
    c.save(); kirli(); c.globalAlpha=al; c.strokeStyle="#ffffff"; c.lineWidth=.13; c.stroke(); c.setLineDash([.16,.14]); c.strokeStyle="#e2552d"; c.lineWidth=.06; c.stroke(); c.restore();
    /* tek yönlü oklar */
    const O=(x,y,a,cl)=>ok(c,x,y,a,.3,cl||"#ffffff",o.secili?.6:.95);
    if(n){ const y0=H-.62; for(let y=y0+.2;y>2.2;y-=.62) O(W-1.27,y,-PI/2);
      for(let y=1.75;y<H-.5;y+=.72) if(y>1.9) O(W-1.95,y,PI/2,"#1f7fc4"); O(W*.62,1.28,PI,"#1f7fc4"); }
    else { O(W-1.2,.32,0); O(W-1.06,1.0,PI/2); if(H>3.6) O(W-1.06,1.75,PI/2); for(let y=1.4;y<H-1.6;y+=.72) O(1.3,y,PI/2,"#1f7fc4"); O(W*.55,H-.45,PI,"#1f7fc4"); }
  },
  duvar:(v,A)=>{ const {g,n,yon}=v, B=A.B, x0=-n/2; B(g,n+.016,2.47,.112,"#eaf5fb",0,.12,-.042); kt(A)(g,n+.06,.12,.2,.03,MAVI,0,2.54,-.04);
    /* iri seramik kaplama ve kuşak */
    const k=Math.max(1,Math.round(n/.5)), w=n/k; for(let i=0;i<k;i++) for(let j=0;j<3;j++) A.B(g,w-.035,.4,.02,(i*3+j*5)%7===0?"#9fd6f3":(i+j)%2?"#cfeafa":"#c2e4f7",x0+w*(i+.5),.16+j*.44,.02);
    B(g,n,.09,.04,yon==="e"?TUR:MAVI,0,1.47,.03);
    /* buhar ve su boruları */
    yat(A,g,.045,n-.06,CELIK,0,2.32,.09,"x",10); yat(A,g,.032,n-.06,"#ff9d57",0,2.18,.08,"x",8); for(let i=0;i<k;i+=2) B(g,.05,.26,.05,KOYU,x0+w*(i+.5),2.1,.045);
    if(n>=2){ const mx=x0+n*(yon==="w"?.18:.8); si(A,g,.028,.42,CELIK,mx,1.86,.09,8); simit(A,g,.1,.02,"#e2552d",mx,1.98,.14,14); B(g,.2,.02,.02,"#e2552d",mx,1.97,.14); B(g,.02,.2,.02,"#e2552d",mx,1.88,.14);
      const px=x0+n*(yon==="w"?.42:.42); yat(A,g,.17,.05,INCI,px,1.84,.05,"z",20); simit(A,g,.17,.025,KOYU,px,1.84,.08,20); [-1,0,1].forEach(i=>{ const s=B(g,.018,.05,.01,i>0?"#e2552d":KOYU,px+Math.sin(i*.8)*.12,1.84+Math.cos(i*.8)*.12-.025,.08); s.rotation.z=-i*.8; }); const ib=B(g,.02,.13,.012,"#e2552d",px+.03,1.83,.085); ib.rotation.z=-.5; } },
  tezgah:{ ust:false,kit:false,govde:(g,len,A)=>{ const B=A.B,RB=kt(A), k=Math.max(1,Math.round(len/.75)), w=len/k;
    RB(g,len-.06,.12,.42,.03,KOYU,0,.02,-.02); RB(g,len-.02,.6,.48,.04,CELIK,0,.12,0); RB(g,len,.06,.54,.03,"#eef5f8",0,.71,0);
    for(let i=0;i<k;i++){ const x=-len/2+w*(i+.5); RB(g,w-.06,.46,.05,.03,"#8fd0f4",x,.18,.235); RB(g,.2,.035,.05,.015,INCI,x,.53,.27); }
    /* arka paket bandı: sağdan sola akar */
    RB(g,len-.1,.03,.2,.01,"#40596a",0,.762,-.12); [-.23,-.01].forEach(z=>B(g,len-.1,.045,.02,CELIK,0,.765,z)); for(let i=0;i<len*5;i++) B(g,.012,.006,.18,"#5d7a8c",-len/2+.12+i*.2,.79,-.12);
    /* kapatma makinesi (sağ) ve otoklav yükleme ağzı (sol) */
    RB(g,.34,.3,.34,.05,INCI,len/2-.22,.77,-.1); B(g,.02,.13,.2,KOYU,len/2-.4,.79,-.12); B(g,.14,.05,.01,A.GLOW("#69f0ae",.9),len/2-.22,.94,.075); RB(g,.3,.05,.3,.03,TUR,len/2-.22,1.06,-.1);
    RB(g,.3,.28,.32,.05,MAVI,-len/2+.2,.77,-.1); B(g,.02,.13,.2,KOYU,-len/2+.36,.79,-.12);
    /* poşet ruloları: duvardaki demirde */
    if(len>=2){ const y=1.24; yat(A,g,.018,Math.min(1.5,len-1),CELIK,0,y,-.13,"x",8); [-.42,-.02,.4].forEach((x,i)=>{ yat(A,g,[.1,.13,.09][i],[.22,.3,.18][i],["#bfe6fb","#f4fafd","#8fd0f4"][i],x,y,-.13,"x",14); yat(A,g,.04,[.24,.32,.2][i],"#b98a5a",x,y,-.13,"x",8); }); [-.64,.62].forEach(x=>B(g,.03,.14,.14,KOYU,x,y-.05,-.19)); B(g,.26,.2,.008,"#f4fafd",-.02,1.05,-.01); }
  } },
  ic:X=>{ const {A,r}=X, H=hal(A,"steri"), T=A.T, n=X.arka==="n", w=r.w, d=r.d, V={t:0,ac:0,son:0,bant:0,buhar:0,ind:0,ii:0};
    const bos=[]; for(let i=X.adet("steri");i<2;i++){ const q=otoYer(r,X.free.filter(t=>!bos.some(b=>b.t[0]===t[0]&&b.t[1]===t[1])),X.arka); if(q) bos.push(q); }
    if(bos.length){ const s=bos[bos.length-1]; if(bos.length===2||X.adet("steri")===1) kutucuk(X,s.t[0],s.t[1]); }
    /* kirli hat: doğu kenarı boyunca */
    const HAT=[]; if(w>=3){ if(n) { let y=1; while(y<d&&!varMi(X.free,r.x+w-1,r.y+y)) y++; for(;y<d&&HAT.length<4&&varMi(X.free,r.x+w-1,r.y+y);y++) HAT.unshift([r.x+w-1,r.y+y]); } else for(let y=Math.min(d-3,3);y>=0&&varMi(X.free,r.x+w-1,r.y+y);y--) HAT.unshift([r.x+w-1,r.y+y]); HAT.forEach(q=>kutucuk(X,q[0],q[1])); }
    const N=HAT.length, bas=N?X.yerel(HAT[0]):null, yon=n?PI/2:-PI/2, duvz=n?1:-1; /* yerel +x akış yönü */
    const YK=N>=4?2:N-1, sep=.5, bx=-.34, sx=YK-.36, sep_n=N?Math.max(1,Math.floor((sx-bx)/sep)):0;
    /* steril depo rafı */
    const DEP=[]; if(n){ for(let y=d-1;y>=1&&DEP.length<2;y--){ const q=[r.x,r.y+y]; if(varMi(X.free,q[0],q[1])&&!bos.some(b=>b.t[0]===q[0]&&b.t[1]===q[1])&&(!DEP.length||DEP[0][1]===q[1]+DEP.length)) DEP.push(q); else if(DEP.length) break; } DEP.forEach(q=>kutucuk(X,q[0],q[1])); }
    const depoCiz=(g,L,h,raf,lv)=>{ /* L boyu x, ön +z */
      const B=A.B; [-L/2+.04,L/2-.04].forEach(x=>B(g,.05,h,.36,INCI,x,0,0)); B(g,L-.06,h-.06,.02,"#bfe3f7",0,.03,-.17); for(let j=0;j<raf;j++){ const y=.1+j*(h-.16)/raf; B(g,L-.06,.035,.36,CELIK,0,y,0); const m=Math.floor((L-.16)/.24), dolu=Math.min(m,Math.ceil(m*(.35+.16*lv)-(j%2)*.8)); for(let i=0;i<dolu;i++){ const x=-L/2+.2+i*.24, ty=(i*7+j*3)%5, hh=.13+.03*(ty%3); if(ty===4) { B(g,.17,.1,.24,"#bfe3f7",x,y+.035,.01); } else { B(g,.2,hh,.26,["#2f95dc","#ffffff","#7cc9f5","#3bb6a5"][ty],x,y+.035,.01); B(g,.09,.05,.006,ty===1?"#2f95dc":"#ffffff",x,y+.06,.145); } } }
      kt(A)(g,L,.06,.4,.02,MAVI,0,h,0); };
    /* boş otoklav yerleri: cihaz ana katmana, ince parça ve araba detaya (ince) */
    const dolgu=(g,ince)=>{ const B=A.B, RB=kt(A); bos.forEach((b,i)=>{ const p=X.yerel(b.t), h=gr(A,g,p[0],0,p[1],b.rot), ad=X.adet("steri"), sira=2-bos.length+i; if(sira<ad){ if(!ince&&sira===1&&bos.length&&ad===2&&!yerler(A,"steri","steri").some(e=>Math.floor(e.x)===b.t[0]&&Math.floor(e.z)===b.t[1])) otoklav(A,h,X.seviye("steri"),null); return; }
        if(i===0&&ad===0){ /* kuru hava sterilizatörü */ if(!ince){ RB(h,.8,.62,.6,.05,"#8fd0f4",0,0,0); RB(h,.86,.05,.66,.04,INCI,0,.62,0); RB(h,.56,.46,.46,.06,INCI,-.06,.67,0); RB(h,.36,.28,.02,.03,A.GLOW("#ffb74d",.7),-.11,.76,.235); } else { [0,1,2].forEach(j=>B(h,.34,.012,.012,KOYU,-.11,.82+j*.07,.26)); yat(A,h,.035,.04,TUR,.15,1.02,.24,"z",12); yat(A,h,.035,.04,TUR,.15,.88,.24,"z",12); RB(h,.14,.2,.14,.03,MAVI,.33,.67,.08); } }
        else if(ince){ /* temiz set arabası */ [[-.3,-.2],[.3,-.2],[-.3,.2],[.3,.2]].forEach(([x,z])=>{ si(A,h,.02,.95,CELIK,x,.06,z,8); kure(A,h,.045,KOYU,x,.045,z); }); [.18,.52,.86].forEach((y,j)=>{ RB(h,.68,.035,.5,.03,INCI,0,y,0); [-.17,.17].forEach((x,k)=>{ if(j+k<3) RB(h,.28,.15+.03*k,.32,.03,(j+k)%2?"#eaf6fd":MAVI,x,y+.035,0); }); }); yat(A,h,.022,.62,TUR,0,1.0,.2,"x",8); } }); };
    /* ---- sabit ---- */
    X.katman("ana",g=>{ const lv=X.adet("steri")?X.seviye("steri"):1, B=A.B, RB=kt(A);
      if(N){ const h=gr(A,g,bas[0],0,bas[1],yon), U=N-1+.94, ox=(N-1)/2, ls=YK+.5;
        RB(h,ls+.44,.62,.6,.05,TUR,(ls-.5)/2-.02,.06,0); RB(h,U,.07,.7,.04,CELIK,ox,.68,0); B(h,U-.1,.05,.5,KOYU,ox,.02,0); RB(h,YK-.1,.02,.3,.01,"#40596a",YK/2-.2,.742,0);
        [-.17,.17].forEach(z=>B(h,YK-.1,.05,.025,INCI,YK/2-.2,.74,z));
        /* kabul kapağı */
        RB(h,.3,.4,.62,.06,TUR,-.32,.72,0); B(h,.02,.17,.27,KOYU,-.165,.76,0); RB(h,.34,.05,.66,.03,INCI,-.32,1.1,0); 
        /* yıkama makinesi: iki ağızlı tünel */
        const yh=lv>=5?1.0:lv>=3?.82:.58, yx=YK+.06; RB(h,.8,yh,.74,.08,INCI,yx,.7,0); [-1,1].forEach(s=>RB(h,.03,.36,.44,.02,KOYU,yx+s*.395,.74,0)); RB(h,.82,.06,.76,.05,A.M(TUR),yx,.7+yh*.62,0); RB(h,.4,.09,.4,.04,CELIK,yx,.68+yh,0);
        if(N>YK+1){ RB(h,.94,.62,.62,.05,"#8fd0f4",YK+1,.05,0); } }
      if(DEP.length){ const a=X.yerel(DEP[0]), L=DEP.length*.94; depoCiz(gr(A,g,.24,0,a[1]-(DEP.length-1)/2,PI/2),L,1.75,4,lv); }
      else if(X.tezgah&&X.tezgah.len>=4){ const t=X.tezgah, q=gr(A,g,t.x-r.x,.77,t.z-r.y,t.rot), L=t.len/2-.75; depoCiz(gr(A,q,-t.len/2+.42+L/2,.26,-.06),L,1.02,2,lv); [[-t.len/2+.46],[-t.len/2+.38+L]].forEach(([x])=>B(q,.04,.28,.3,CELIK,x,0,-.06)); }
      dolgu(g,false); });
    X.katman("detay",g=>{ const lv=X.adet("steri")?X.seviye("steri"):1, B=A.B, RB=kt(A);
      if(N){ const h=gr(A,g,bas[0],0,bas[1],yon), dz=duvz;
        for(let i=0;i<YK*7;i++) B(h,.012,.006,.26,"#5d7a8c",-.1+i*.14,.765,0);
        /* tıbbi atık ve kesici kutusu */
        RB(h,.2,.05,.34,.02,"#ffd54f",-.32,1.15,0); RB(h,.15,.15,.24,.02,"#ffd54f",-.32,1.15,0); RB(h,.16,.03,.25,.02,"#e53935",-.32,1.3,0);
        if(YK>=2){ /* ultrasonik banyo: su, dalga çizgileri, musluk */
          const ux=1.0; [-.29,.29].forEach(z=>RB(h,.74,.12,.1,.03,INCI,ux,.73,z)); [-.36,.36].forEach(x=>{ B(h,.05,.05,.5,INCI,ux+x,.735,0); }); B(h,.68,.03,.46,A.GLOW("#4cc9f0",.42),ux,.745,0); [-.2,0,.2].forEach((x,i)=>B(h,.03,.006,.34,A.GLOW("#d8f7ff",.8),ux+x,.775,0));
          si(A,h,.028,.34,CELIK,ux+.16,.8,dz*.3,8); cubuk(A,h,[ux+.16,1.12,dz*.3],[ux+.16,1.1,dz*.06],.022,CELIK); [-.1,-.2].forEach((x,i)=>si(A,h,.035,.06,i?"#e2552d":MAVI,ux+x,.85,dz*.3,8));
          si(A,h,.05,.17,"#ffd54f",ux-.32,.85,dz*.3,10); si(A,h,.022,.06,INCI,ux-.32,1.02,dz*.3,8); }
        const yx=YK+.06, yh=lv>=5?1.0:lv>=3?.82:.58; /* perde şeritleri, yıkama göstergesi, duman borusu */ [-1,1].forEach(s=>{ for(let i=0;i<5;i++) B(h,.02,.27,.066,s<0?"#ffc999":"#8fd0f4",yx+s*.41,.77,-.16+i*.08); });
        B(h,.3,.12,.012,KOYU,yx,.76+yh*.3,-dz*.375); B(h,.24,.07,.014,A.GLOW("#4cc9f0",1),yx,.785+yh*.3,-dz*.378); [-.24,-.31].forEach((x,i)=>yat(A,h,.025,.02,A.GLOW(i?"#69f0ae":"#ffd54f",1),yx+x*-1,.82+yh*.3,-dz*.378,"z",8));
        if(lv>=3){ si(A,h,.1,.3,CELIK,yx+.16,.74+yh,0,12); simitY(A,h,.1,.02,TUR,yx+.16,.95+yh,0); RB(h,.2,.12,.26,.04,MAVI,yx-.2,.74+yh,0); }
        if(N>YK+1){ const kx=YK+1; /* kontrol masası: büyüteçli lamba, kurulanan takım */
          sepetTemiz(A,h,kx-.2,.75,.02); sepetTemiz(A,h,kx+.14,.75,-.1); si(A,h,.05,.03,KOYU,kx+.3,.75,dz*.22); cubuk(A,h,[kx+.3,.77,dz*.22],[kx+.16,1.18,dz*.16],.016,INCI); cubuk(A,h,[kx+.16,1.18,dz*.16],[kx,1.1,0],.016,INCI); const b=simit(A,h,.1,.024,A.GLOW("#f4fdff",1.1),kx-.06,1.07,0,16); b.rotation.x=PI/2-.3; } }
      /* tezgâhın üstünde kayıt ve indikatör tahtası */
      const t=X.tezgah; if(t){ const q=gr(A,g,t.x-r.x,.77,t.z-r.y,t.rot); si(A,q,.05,.13,"#ffffff",t.len/2-.52,.0,.14,10); [["#ff7043",-.02],["#42a5f5",.02]].forEach(([c,x])=>{ const s=si(A,q,.009,.2,c,t.len/2-.52+x,.06,.14,6); s.rotation.z=-x*8; }); for(let i=0;i<3;i++) poset(A,q,-t.len/2+.52,i*.034,.15,i*.2-.15,i%2?"#8fd0f4":null); }
      dolgu(g,true); });
    /* ---- hareketli: kapaklar uzaktan da durur ---- */
    let kapG=null, KP=[], KI=null; const kapYaz=()=>{ if(!KI) return; KP.forEach((q,i)=>{ q.d0.updateMatrixWorld(true); KI.setMatrixAt(i,q.k.matrixWorld); }); KI.instanceMatrix.needsUpdate=true; };
    const kapaklar=()=>{ if(!kapG) return; if(KI){ KI.dispose(); KI=null; } bosalt(kapG); const lv=X.seviye("steri"), o=OTO[lv]; KP=yerler(A,"steri","steri").map(e=>{ const d0=new T.Group(), k=new T.Group(); d0.position.set(e.x-r.x,0,e.z-r.y); d0.rotation.y=e.rot; d0.add(k); k.position.set(-o.r-.04,o.cy,o.z); k.rotation.y=-.35; return {k,o,e,d0}; });
      if(KP.length){ /* bütün kapaklar tek çizim */ const a=oynar(A,kapG,q=>otoKapak(A,q,lv),true), m=tekAg(a); if(A.GX&&m){ kapG.remove(a); KI=new T.InstancedMesh(m.geometry,m.material,KP.length); KI.name="birleşik"; KI.castShadow=KI.receiveShadow=true; const bx=new T.Box3(); KP.forEach(q=>bx.expandByPoint(new T.Vector3(q.e.x-r.x,o.cy,q.e.z-r.y))); m.geometry.boundingSphere=bx.getBoundingSphere(new T.Sphere()); m.geometry.boundingSphere.radius+=1.3; kapG.add(KI); kapYaz(); }
        else { bosalt(kapG); KP.forEach(q=>{ kapG.add(q.d0); q.d0.userData.dyn=true; const g=oynar(A,q.k,h=>otoKapak(A,h,lv),true); g.position.set(0,0,0); }); } }
      KP.forEach((q,i)=>onKutu(X,H,"oto"+i,q.e,q.o.r*2,q.o.r*2,q.o.cy,()=>{ const p=KP[i]; if(!p) return; V.ac=2.6; V.sec=i; X.ses("door"); X.kutla("toz",p.e.x-r.x+Math.sin(p.e.rot)*.6,p.o.cy,p.e.z-r.y+Math.cos(p.e.rot)*.6,.8); })); };
    X.canli(g=>{ kapG=g; kapaklar(); return (dt,t)=>{ const s=suren(A); if(s.n<V.son) V.ac=2.6; V.son=s.n; V.ac=Math.max(0,V.ac-dt); const hed=V.ac>0?-1.5:s.n?0:-.35; let oy=0; KP.forEach(q=>{ const a=kay(q.k.rotation.y,hed,V.ac>0?5:3.5,dt); oy=Math.max(oy,Math.abs(a-q.k.rotation.y)); q.k.rotation.y=a; }); if(oy>1e-5) kapYaz(); }; },{hep:true});
    /* akış: kirli sepetler, temiz paketler, indikatör, buhar */
    X.canli(g=>{ let kr=null, tm=null, bh=null, bk=null; const t=X.tezgah, tl=t?t.len:0, adim=.42, tn=Math.max(0,Math.floor((tl-.75)/adim));
      if(N&&sep_n){ const h=gr(A,g,bas[0],0,bas[1],yon); h.userData.dyn=true; bk=YK>=2; const kb=A.GK("o2kc",()=>new T.IcosahedronGeometry(1,0)); /* sepetler ve köpük tek ağda */
        kr=parcali(A,h,[q=>{ for(let i=0;i<sep_n;i++) sepet(A,q,bx+i*sep,.775,0); }].concat(bk?[q=>{ for(let i=0;i<9;i++) cisim(A,q,kb,A.GLOW("#e9fbff",.8),.72+((i*37)%56)/100,.79,-.18+((i*23)%37)/100).scale.setScalar(.02+.012*(i%3)); }]:[])); }
      if(tn>0){ const h=gr(A,g,t.x-r.x,.77,t.z-r.y,t.rot); h.userData.dyn=true; tm=oynar(A,h,q=>{ for(let i=0;i<tn;i++) poset(A,q,tl/2-.3-i*adim,.028,-.12,PI/2,i%2?"#3bb6a5":null); }); }
      const mb=new T.MeshBasicMaterial({color:"#ffffff",transparent:true,opacity:0,depthWrite:false}); 
      bh=new T.Group(); bh.userData.dyn=true; g.add(bh); [[0,0,.11],[.13,.1,.09],[-.12,.13,.1],[.03,.24,.12],[-.05,.36,.08]].forEach(([x,y,s])=>{ const m=cisim(A,bh,A.GK("o2k",()=>new T.SphereGeometry(1,10,7)),mb,x,y,0); m.scale.setScalar(s); m.castShadow=false; }); if(A.GX) A.GX.birlestir(bh,{}); bh.visible=false;
      return (dt,z)=>{ const s=suren(A), hiz=s.n?.1+.07*Math.min(4,s.n):0; V.bant+=dt*hiz+(V.ac>0?dt*.16:0); if(!dt&&!V.bant) V.bant=.16;
        if(kr) kr.position.x=V.bant%sep; if(tm) tm.position.x=-(V.bant*.8%adim); if(bk) kr.userData.koy(1,(s.n?Math.sin(z*3)*.02:0)-kr.position.x,s.n||V.ac>0?Math.abs(Math.sin(z*7))*.018:-.02,0);
        const e=KP[V.sec||0]||KP[0]; V.buhar=V.ac>0?Math.min(1,V.buhar+dt*2.4):Math.max(0,V.buhar-dt*1.4); if(e&&V.buhar>0){ const f=(z*.55)%1; bh.visible=true; bh.position.set(e.e.x-r.x+Math.sin(e.e.rot)*.55,e.o.cy+.1+f*.5,e.e.z-r.y+Math.cos(e.e.rot)*.55); bh.scale.setScalar(.8+f*.9); mb.opacity=.5*V.buhar*(1-f); } else bh.visible=false; }; });
    /* seviye değişince kapaklar yenilenir */
    X.katman("ana",()=>{ kapaklar(); });
    if(N) X.dokun(bas[0],bas[1]+(n?-1:1)*(N-1)/2,.8,1.1,N*.9,()=>{ V.ac=2; V.sec=0; X.ses("ring"); });
  }
});
const simitY=(A,p,r,t,c,x,y,z)=>{ const m=simit(A,p,r,t,c,x,y,z,16); m.rotation.x=PI/2; return m; };
const sepetTemiz=(A,g,x,y,z)=>{ const p=gr(A,g,x,y,z); kt(A)(p,.26,.05,.22,.02,MAVI,0,0,0); kt(A)(p,.22,.012,.18,.01,"#dff1fb",0,.046,0); [-.05,0,.05].forEach(d=>yat(A,p,.011,.19,CELIK,0,.066,d,"x",6)); return p; };

/* ================================================================== */
/* PROTEZ LABORATUVARI: tuğla atölye, kor fırını, freze, tasarım masası */
/* ================================================================== */
const AHSAP="#c98a4b", KOYUA="#7a4a2a", GRAF="#3a4148", ALCI="#f6efe0", BAKIR="#d9824a", KOR="#ff7a1f", PEMBE="#f3919b";
/* diş arkı: kavisli kaide ve dişler */
const kavis=(A,p,x,y,z,s,ry,renk,dis,ters)=>{ const g=gr(A,p,x,y,z,ry); g.scale.setScalar(s); const m=cisim(A,g,A.GK("o2kav",()=>new A.T.TorusGeometry(.13,.05,5,9,PI)),renk||PEMBE,0,.04,0); m.rotation.x=-PI/2; for(let i=0;i<8;i++){ const a=PI*(i+.5)/8, t=A.B(g,.05,.065,.05,dis||"#fffdf4",Math.cos(a)*.13,ters?-.045:.07,-Math.sin(a)*.13); t.rotation.y=a; } return g; };
const kronGeo=A=>A.GK("o2kron",()=>{ const T=A.T, L=[]; for(let i=0;i<8;i++) L.push(new T.Vector2([.052,.07,.085,.09,.086,.07,.035,0][i],[0,.012,.04,.075,.11,.132,.126,.118][i])); return new T.LatheGeometry(L,10); });
const kron=(A,p,x,y,z,s,renk)=>{ const g=gr(A,p,x,y,z); g.scale.setScalar(s||1); cisim(A,g,kronGeo(A),renk||"#fffaf0",0,0,0); [0,1,2,3].forEach(k=>kure(A,g,.035,renk||"#fffaf0",Math.cos(k*PI/2+.78)*.045,.12,Math.sin(k*PI/2+.78)*.045)); return g; };
const FIR={1:{y:.6,r:.2,h:.3,k:.8},2:{y:.62,r:.22,h:.34,k:.9},3:{y:.66,r:.27,h:.4,k:1},4:{y:.68,r:.29,h:.44,k:1.05},5:{y:.7,r:.31,h:.48,k:1.1}};
function firinKubbe(A,p,lv){ const o=FIR[lv], g=new A.T.Group(); p.add(g); const W=A.M("#f4efe6",{roughness:.4});
  cisim(A,g,sg(A,18),W,0,o.h*.5+.03,0).scale.set(o.r,o.h,o.r); const t=kure(A,g,o.r,W,0,o.h+.03,0,.5); t.castShadow=true; const h=simit(A,g,o.r+.005,.026,BAKIR,0,.05,0,20); h.rotation.x=PI/2; const h2=simit(A,g,o.r+.003,.02,BAKIR,0,o.h+.02,0,20); h2.rotation.x=PI/2;
  /* kor yarıkları */
  for(let k=0;k<7;k++){ const a=-1.35+k*.45, s=kt(A)(g,.055,o.h*.52,.03,.012,A.GLOW(KOR,1.7),Math.sin(a)*(o.r-.002),.03+o.h*.2,Math.cos(a)*(o.r-.002)); s.rotation.y=a; }
  si(A,g,.05,.07,GRAF,0,o.h+.03+o.r*.45,0,10); B4(A,g,[0,o.h*.62,-o.r+.02],[0,o.h*.62,-.36],.05,GRAF); return g; }
const B4=(A,p,a,b,k,c)=>{ const z=(a[2]+b[2])/2; return A.B(p,k,k,Math.abs(a[2]-b[2]),c,a[0],a[1]-k/2,z); };
function firin(A,g,lv,H){ const o=FIR[lv], B=A.B, RB=kt(A);
  if(lv<=2){ [[-.3,-.26],[.3,-.26],[-.3,.26],[.3,.26]].forEach(([x,z])=>RB(g,.07,o.y-.1,.07,.02,KOYUA,x,0,z)); RB(g,.78,.07,.7,.04,AHSAP,0,.2,0); RB(g,.8,.08,.74,.05,AHSAP,0,o.y-.12,0); RB(g,.24,.16,.2,.03,BAKIR,-.18,.27,0); RB(g,.2,.12,.24,.03,ALCI,.14,.27,0); }
  else { RB(g,.86,o.y-.04,.8,.08,"#b5523b",0,0,0); for(let j=0;j<4;j++){ B(g,.88,.014,.82,"#e9c9a8",0,.13+j*.135,0); } RB(g,.92,.08,.86,.05,GRAF,0,o.y-.09,0);
    /* kor ağzı */ RB(g,.46,.34,.05,.1,GRAF,0,.1,.4); RB(g,.34,.25,.05,.09,A.GLOW(KOR,1.5),0,.13,.415); [-.1,0,.1].forEach(x=>B(g,.022,.26,.03,GRAF,x,.13,.44)); [[-.07,.15],[.05,.17],[.0,.14]].forEach(([x,y])=>kure(A,g,.05,A.GLOW("#ffd36b",1.5),x,y,.41)); }
  si(A,g,o.r+.07,.045,GRAF,0,o.y-.02,0,20); si(A,g,o.r-.02,.05,A.GLOW("#ffb347",1.3),0,o.y-.005,0,18); [-.09,.08].forEach((x,i)=>kron(A,g,x,o.y+.04,i*.05-.02,.75,"#ffe2b0"));
  /* asansör sütunu */ [-.12,.12].forEach(x=>si(A,g,.028,o.h+.62,CELIK,x,o.y-.05,-.35,8)); RB(g,.36,.07,.1,.02,GRAF,0,o.y+o.h+.55,-.35);
  if(lv>=2){ const p=gr(A,g,.3,o.y-.03,.24,.25); RB(p,.22,.17,.06,.02,GRAF,0,0,0); B(p,.17,.1,.01,A.GLOW("#ffb347",.9),0,.045,.032); }
  if(lv>=4){ /* bakır davlumbaz ve baca */ cisim(A,g,A.GK("o2dav",()=>new A.T.CylinderGeometry(.12,.3,.2,14)),BAKIR,0,o.y+o.h+.72,-.16); si(A,g,.1,.34,BAKIR,0,o.y+o.h+.8,-.16,14); const q=simit(A,g,.105,.02,"#f2c14e",0,o.y+o.h+.95,-.16,16); q.rotation.x=PI/2; }
  if(lv>=5){ /* soğutma çemberi: kronlar dizili */ const q=simit(A,g,o.r+.1,.018,A.GLOW("#ffb347",1.4),0,o.y+.03,0,24); q.rotation.x=PI/2; [-.36,.36].forEach(x=>{ RB(g,.12,.05,.3,.02,"#f2c14e",x,o.y+.02,-.02); [-.08,.06].forEach(z=>kron(A,g,x,o.y+.07,z,.6)); }); }
  if(!H) firinKubbe(A,g,lv).position.y=o.y+.09; }
const FRZ={1:{y:.5,h:.62,w:.74},2:{y:.5,h:.68,w:.8},3:{y:.04,h:1.3,w:.86},4:{y:.04,h:1.36,w:.88},5:{y:.04,h:1.42,w:.9}};
Object.keys(FRZ).forEach(k=>{ const o=FRZ[k]; o.cy=k<3?o.y+o.h*.52:.82; o.pw=o.w*.7; o.ph=k<3?.36:.46; });
function freze(A,g,lv,H){ const o=FRZ[lv], B=A.B, RB=kt(A), W="#f3f6f7", YE="#27b08b", c0=o.cy-o.ph/2, c1=o.cy+o.ph/2;
  if(lv<=2){ [[-.32,-.26],[.32,-.26],[-.32,.26],[.32,.26]].forEach(([x,z])=>{ si(A,g,.024,o.y-.06,GRAF,x,.05,z,8); kure(A,g,.045,GRAF,x,.045,z); }); RB(g,.84,.05,.7,.04,AHSAP,0,o.y-.05,0); RB(g,.74,.04,.6,.03,AHSAP,0,.16,0); RB(g,.24,.2,.3,.04,A.M("#9fe3f5",{roughness:.2}),-.16,.2,0); RB(g,.24,.12,.26,.03,YE,.16,.2,0); }
  RB(g,o.w,c0-o.y,.7,.05,W,0,o.y,0); RB(g,o.w,o.y+o.h-c1,.7,.06,W,0,c1,0); [-1,1].forEach(s=>B(g,(o.w-o.pw)/2-.012,o.ph+.06,.68,W,s*(o.w+o.pw)/4,c0-.03,0)); B(g,o.pw+.02,o.ph,.05,A.GLOW("#3f8f93",.35),0,c0,-.3); B(g,o.pw,.03,.62,A.GLOW("#79c9c1",.45),0,c0,0); B(g,o.pw*.8,.03,.04,A.GLOW("#d8fff4",1.8),0,c1-.04,.22);
  /* pencere çerçevesi ve sürgülü kapak */ [-1,1].forEach(s=>RB(g,.045,o.ph+.07,.05,.015,YE,s*(o.pw/2+.01),c0-.035,.335)); RB(g,o.pw+.09,.045,.05,.015,YE,0,c0-.045,.335); RB(g,o.pw+.09,.045,.05,.015,YE,0,c1,.335);
  RB(g,.14,.1,.2,.02,GRAF,-o.pw/2+.09,o.cy-.05,-.16); 
  RB(g,o.w+.01,.05,.72,.04,YE,0,o.y+.05,0);
  { const p=gr(A,g,o.w*.26,o.y+o.h-.13,.345); RB(p,.2,.11,.02,.01,GRAF,0,-.03,0); B(p,.16,.07,.01,A.GLOW("#7dffcf",.9),0,-.01,.012); }
  if(lv>=2) { si(A,g,.09,.2,A.M("#6fd3ee",{roughness:.2}),-o.w/2+.16,o.y+o.h-.01,-.2,12); si(A,g,.095,.03,GRAF,-o.w/2+.16,o.y+o.h+.18,-.2,12); }
  if(lv>=3){ RB(g,o.w*.8,.3,.03,.03,"#d8e7e6",0,.14,.35); B(g,.24,.03,.03,GRAF,0,.36,.37); }
  if(lv>=4){ /* disk haznesi */ const y=o.y+o.h+.12; [-.08,.02,.12,.22,.32].forEach((x,i)=>yat(A,g,.12,.045,["#fff6e2","#ffffff","#f4dcb4","#fff6e2","#d9c7f0"][i],x,y,.02,"x",16)); yat(A,g,.025,.56,GRAF,.12,y,.02,"x",8); [-.15,.4].forEach(x=>RB(g,.035,.2,.14,.01,YE,x,o.y+o.h-.02,.02)); }
  if(lv>=5){ [-1,1].forEach(s=>B(g,.02,o.h*.8,.02,A.GLOW("#4dffc0",1.4),s*(o.w/2-.012),o.y+.12,.352)); si(A,g,.03,.12,CELIK,-.1,o.y+o.h,.24,8); ["#69f0ae","#ffd54f","#ff7043"].forEach((c,i)=>si(A,g,.05,.07,A.GLOW(c,i?.4:1.3),-.1,o.y+o.h+.1+i*.075,.24,12)); }
  if(!H){ const m=frezeMil(A,g,lv); m.position.set(.04,o.cy+.02,.16); } }
const frezeMil=(A,p,lv)=>{ const g=new A.T.Group(); p.add(g); const y=FRZ[lv].ph/2; kt(A)(g,.17,.12,.16,.03,GRAF,0,y-.13,0); si(A,g,.055,.09,CELIK,0,y-.21,0,10); si(A,g,.02,.1,"#f2c14e",0,y-.3,0,6); return g; };
const cadTex=A=>A.mkTex("o2cad",(x,n)=>{ const u=n/256; x.scale(u,u); x.fillStyle="#1b2350"; x.fillRect(0,0,256,256); x.fillStyle="#263074"; x.fillRect(0,0,256,30); ["#ff8a65","#ffd54f","#69f0ae"].forEach((c,i)=>{ x.fillStyle=c; x.beginPath(); x.arc(18+i*18,15,6,0,7); x.fill(); }); x.strokeStyle="rgba(130,160,255,.25)"; x.lineWidth=2; for(let i=0;i<9;i++){ x.beginPath(); x.moveTo(i*32,30); x.lineTo(i*32,256); x.moveTo(0,40+i*28); x.lineTo(256,40+i*28); x.stroke(); }
  const T=()=>{ x.beginPath(); x.moveTo(62,196); x.bezierCurveTo(30,150,38,86,66,76); x.bezierCurveTo(84,70,94,96,112,92); x.bezierCurveTo(130,88,136,66,158,76); x.bezierCurveTo(190,90,186,150,160,196); x.bezierCurveTo(130,212,92,212,62,196); x.closePath(); }; x.fillStyle="#f4efff"; T(); x.fill(); x.save(); T(); x.clip(); x.strokeStyle="#8b78ff"; x.lineWidth=3; for(let i=0;i<9;i++){ x.beginPath(); x.moveTo(30+i*20,60); x.quadraticCurveTo(110+(i-4)*4,140,30+i*20,216); x.stroke(); x.beginPath(); x.moveTo(20,74+i*17); x.quadraticCurveTo(110,96+i*17,200,74+i*17); x.stroke(); } x.restore(); x.strokeStyle="#5dffb4"; x.lineWidth=7; x.beginPath(); x.moveTo(62,196); x.bezierCurveTo(92,212,130,212,160,196); x.stroke();
  [["#ffd54f",.7],["#5dffb4",.45],["#ff8a9b",.85]].forEach(([c,v],i)=>{ x.fillStyle="#36418c"; x.fillRect(206,60+i*34,40,10); x.fillStyle=c; x.fillRect(206,60+i*34,40*v,10); }); x.fillStyle="#ff8a65"; yuvar(x,204,200,44,26,8); x.fill(); },256);
/* aynı dokulu birkaç ekran tek ağda */
const ekranlar=(A,p,tex,L)=>{ const pos=[],uv=[],ix=[], v=new A.T.Vector3(), E=new A.T.Euler(), mt=new A.T.Matrix4(); L.forEach(([x,y,z,w,h,ry,rx],k)=>{ mt.makeRotationFromEuler(E.set(rx||0,ry||0,0,"YXZ")); mt.setPosition(x,y,z); [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>{ v.set(a*w/2,b*h/2,0).applyMatrix4(mt); pos.push(v.x,v.y,v.z); uv.push((a+1)/2,(b+1)/2); }); ix.push(k*4,k*4+1,k*4+2,k*4,k*4+2,k*4+3); });
  const g=new A.T.BufferGeometry(); g.setAttribute("position",new A.T.Float32BufferAttribute(pos,3)); g.setAttribute("uv",new A.T.Float32BufferAttribute(uv,2)); g.setIndex(ix); g.computeVertexNormals(); const m=new A.T.Mesh(g,new A.T.MeshBasicMaterial({map:tex,toneMapped:false})); m.userData.kendi=true; p.add(m); return m; };
function tasarim(A,g,lv,H){ const B=A.B, RB=kt(A), MOR="#7a63e0"; /* CAD masası: ekran ve tarayıcı; frezeden ayrı bir çalışma yeri */
  RB(g,.96,.06,.62,.04,"#f0d6ae",0,.7,-.04); [-.4,.4].forEach(x=>RB(g,.07,.7,.5,.02,"#fbfaf6",x,0,-.04)); RB(g,.26,.5,.46,.04,MOR,.26,.16,-.04); [0,1,2].forEach(j=>B(g,.1,.02,.02,"#ffffff",.26,.28+j*.15,.2)); B(g,.8,.34,.03,"#fbfaf6",0,.3,-.3);
  RB(g,.32,.02,.11,.01,"#ffffff",-.02,.76,.14); RB(g,.06,.022,.085,.02,MOR,.22,.76,.14);
  const E=[], mon=(x,y,z,w,h,ry)=>{ const m=gr(A,g,x,y,z,ry); RB(m,w+.04,h+.04,.045,.02,GRAF,0,-h/2-.02,-.025); si(A,m,.02,Math.max(.05,y-h/2-.75),CELIK,0,-(y-.76),-.05,8); si(A,m,.09,.018,GRAF,0,-(y-.76),-.05,14); const e=new A.T.Vector3(0,0,.004).applyAxisAngle(new A.T.Vector3(0,1,0),ry||0); E.push([x+e.x,y,z+e.z,w,h,ry||0]); };
  if(lv<=2) mon(.12,1.03,-.16,.4,.34,-.1); else if(lv<=4){ mon(-.1,1.09,-.2,.42,.38,.2); mon(.29,1.09,-.18,.32,.38,-.35); } else { mon(0,1.2,-.24,.62,.52,0); mon(-.38,1.12,-.13,.24,.4,.75); mon(.38,1.12,-.13,.24,.4,-.75); B(g,.7,.02,.02,A.GLOW("#b79bff",1.4),0,.92,-.2); }
  ekranlar(A,g,cadTex(A),E);
  if(lv>=2){ const x=lv>=5?-.3:-.34; /* masaüstü model tarayıcı */ RB(g,.22,.05,.24,.03,GRAF,x,.76,.1); si(A,g,.075,.02,A.GLOW("#b79bff",1),x,.81,.12,14); if(lv<5){ RB(g,.05,.24,.05,.015,GRAF,x,.8,.0); RB(g,.18,.06,.1,.02,"#ffffff",x,1.0,.03); } }
  if(lv>=4&&lv<5){ RB(g,.05,.34,.05,.02,MOR,.44,.76,.12); B(g,.02,.3,.052,A.GLOW("#b79bff",1.2),.44,.78,.12); }
  if(lv>=5){ RB(g,.24,.05,.22,.03,GRAF,.32,.76,.12); si(A,g,.08,.02,A.GLOW("#7dd8ff",1.3),.32,.81,.12,14); }
  if(!H&&lv>=2) kron(A,g,lv>=5?-.3:-.34,.83,.12,.8,"#fffaf0"); }
/* ortak ahşap çalışma masası */
const RY=al=>al?1.0:1.12, alcak=H=>!!(H&&H.arka==="w");
/* al: ön sırada duran masa (kapısı kuzeyde olan oda): rafı alçak, arkasındakini kapatmaz */
function tezgahM(A,g,lv,renk,al){ const B=A.B, RB=kt(A), y1=RY(al), y2=al?1.2:1.36; RB(g,.96,.09,.7,.04,AHSAP,0,.66,0); [[-.4,-.27],[.4,-.27],[-.4,.27],[.4,.27]].forEach(([x,z])=>RB(g,.08,.67,.08,.02,KOYUA,x,0,z)); RB(g,.86,.05,.58,.02,KOYUA,0,.16,0);
  if(lv>=2) { RB(g,.8,.2,.58,.03,renk,0,.46,0); [-.2,.2].forEach(x=>{ B(g,.35,.14,.02,"#fff3dc",x,.49,.29); kure(A,g,.024,KOYUA,x,.56,.31); }); }
  if(lv>=3){ [-.44,.44].forEach(x=>RB(g,.05,y1-.5,.12,.015,KOYUA,x,.74,-.28)); RB(g,.94,.04,.16,.015,AHSAP,0,y1,-.27); }
  if(lv>=4){ cubuk(A,g,[.4,1.16,-.26],[.34,1.5,-.1],.016,GRAF); cubuk(A,g,[.34,1.5,-.1],[.12,1.42,.06],.016,GRAF); const h=cisim(A,g,A.GK("o2aba",()=>new A.T.CylinderGeometry(.03,.11,.1,14)),renk,.1,1.38,.07); h.rotation.x=.2; kure(A,g,.05,A.GLOW("#ffd590",1.7),.1,1.33,.08); }
  if(lv>=5){ B(g,.9,.018,.02,A.GLOW("#ffd590",1.6),0,y1-.015,-.18); RB(g,.94,.04,.16,.015,AHSAP,0,y2,-.27); [-.44,.44].forEach(x=>RB(g,.05,y2-y1+.02,.12,.015,KOYUA,x,y1+.02,-.28)); [-.3,-.1,.1].forEach((x,i)=>kavis(A,g,x,y2+.04,-.24,.6,0,[ALCI,PEMBE,ALCI][i])); } }
function mumMasa(A,g,lv,H){ const B=A.B, RB=kt(A), al=alcak(H), yr=RY(al)+.04; tezgahM(A,g,lv,"#e8837a",al); const y=.75;
  RB(g,.3,.014,.24,.01,"#fff6e8",.02,y,.12); kavis(A,g,.02,y+.012,.17,1.0,0,PEMBE); /* mum pembe kaide, dişler diziliyor */
  si(A,g,.05,.09,BAKIR,-.33,y,.0,12); si(A,g,.02,.05,GRAF,-.33,y+.09,0,8); const alev=cisim(A,g,A.GEO.cone,A.GLOW("#59b8ff",1.5),-.33,y+.2,0); alev.scale.set(.028,.12,.028); 
  for(let i=0;i<4;i++) RB(g,.16,.022,.11,.006,i%2?"#ff9aa2":"#e85d6c",.33,y+i*.023,.12).rotation.y=i*.12; [0,1,2].forEach(i=>{ const s=si(A,g,.008,.2,i?CELIK:BAKIR,.3+i*.045,y,-.14,6); s.rotation.z=(i-1)*.18; }); si(A,g,.05,.1,GRAF,.345,y,-.14,10);
  if(lv>=3) [[-.32,"#ff9aa2"],[-.2,"#7cc9f5"],[-.08,"#ffd36b"],[.04,"#b79bff"],[.16,"#7ed9a5"]].forEach(([x,c])=>{ si(A,g,.045,.09,"#fffaf0",x,yr,-.27,10); si(A,g,.048,.025,c,x,yr+.09,-.27,10); }); }
function alciMasa(A,g,lv,H){ const B=A.B, RB=kt(A), al=alcak(H), yr=RY(al)+.04; tezgahM(A,g,lv,"#4fa3a0",al); const y=.75;
  /* titreşim tablası, karıştırma kabı, dökülmüş modeller */
  RB(g,.3,.12,.26,.04,"#4fa3a0",-.27,y,.06); RB(g,.32,.03,.28,.012,GRAF,-.27,y+.12,.06); kavis(A,g,-.27,y+.15,.11,.95,0,ALCI,ALCI);
  cisim(A,g,A.GK("o2kase",()=>new A.T.CylinderGeometry(.11,.06,.1,14)),"#4aa8e0",.06,y+.05,.14); si(A,g,.092,.012,ALCI,.06,y+.092,.14,14); cubuk(A,g,[.1,y+.08,.14],[.19,y+.26,.1],.014,KOYUA);
  kavis(A,g,.32,y,.17,.95,-.2,ALCI,ALCI); kavis(A,g,.3,y,-.08,.85,.2,"#f0c9a0","#fff"); 
  if(lv>=3) [-.32,-.1,.12].forEach((x,i)=>kavis(A,g,x,yr,-.25,.75,0,i%2?"#a9d9c9":ALCI,ALCI)); }
const artSkala=lv=>1+.12*lv;
const artCene=(A,p,s)=>{ const g=new A.T.Group(); p.add(g); g.scale.setScalar(s); /* menteşe arkada */ kt(A)(g,.3,.03,.26,.02,"#c8d4da",0,.0,.15); kt(A)(g,.14,.04,.14,.03,ALCI,0,-.035,.2); kavis(A,g,0,-.045,.27,.95,0,PEMBE,null,true); si(A,g,.02,.06,"#f2c14e",0,.02,.2,8); yat(A,g,.022,.34,"#c8d4da",0,.01,.02,"x",8); return g; };
function artMasa(A,g,lv,H){ const RB=kt(A), al=alcak(H); tezgahM(A,g,lv,"#e0a13a",al); const s=artSkala(lv), a=gr(A,g,-.12,.75,-.1); a.scale.setScalar(s); RB(a,.32,.035,.36,.02,"#c8d4da",0,0,.12); [-.14,.14].forEach(x=>{ RB(a,.035,.24,.05,.012,"#c8d4da",x,.02,-.0); kure(A,a,.032,"#f2c14e",x,.26,.0); }); RB(a,.16,.05,.16,.03,ALCI,0,.03,.18); kavis(A,a,0,.07,.25,.95,0,PEMBE);
  /* yüz arkı ve ölçü kaşığı */ RB(g,.2,.03,.16,.03,CELIK,.32,.75,.18); kavis(A,g,.32,.77,.2,.7,0,"#7cc9f5","#7cc9f5"); if(lv>=3) [.0,.2,.34].forEach((x,i)=>kron(A,g,x-.1,RY(al)+.04,-.25,.9,["#fffaf0","#ffe9c4","#fffaf0"][i]));
  if(!H){ const c=artCene(A,g,s); c.position.set(-.12,.75+.25*s,-.1); c.rotation.x=-.25; } }
/* yerleşim: benzer iş yan yana; döküm ve mum duvarda, sayısal hat karşıda */
function labPlan(r,arka){ const w=r.w,d=r.d,q=PI/2; return arka==="w"? /* doğu sırası kameranın önünde: hepsi yüzü öne dönük, yüksekten alçağa dizilir */ {furnace:[w-1,0,0],milling:[w-1,1,0],articulator:[w-1,2,0],cadcam:[w-1,3,0],waxbench:[w-1,d-1,0],lab:[w-2,d-1,0]} : {furnace:[0,1,q*.62],waxbench:[0,2,q],lab:[0,3,q],articulator:[0,4,q],milling:[w-1,1,0],cadcam:[w-1,3,0]}; }
function labYer(r,id,free,arka){ const P=labPlan(r,arka), p=P[id]; if(!p) return null; if(varMi(free,r.x+p[0],r.y+p[1])&&p[0]>=0&&p[1]<r.d) return {t:[r.x+p[0],r.y+p[1]],rot:p[2]};
  const dolu={}; Object.keys(P).forEach(k=>{ if(k!==id) dolu[P[k][0]+","+P[k][1]]=1; }); let en=null,es=-1e9; free.forEach(t=>{ const x=t[0]-r.x,y=t[1]-r.y; let s=0; if(dolu[x+","+y]) s-=6; if(x===0||x===r.w-1) s+=3; if(y===r.d-1) s+=1; if((r.doors||[]).some(o=>Math.abs(o.x-t[0])+Math.abs(o.y-t[1])<=1)) s-=8; if(s>es){ es=s; en=[x,y]; } }); if(!en||es<-6) return null; return {t:[r.x+en[0],r.y+en[1]],rot:id==="milling"||id==="cadcam"||id==="furnace"?0:en[0]===0?PI/2:0}; }
const cuval=(A,g,x,y,z,ry)=>{ const p=gr(A,g,x,y,z,ry); kt(A)(p,.42,.16,.28,.07,ALCI,0,0,0); A.B(p,.2,.012,.14,"#4fa3a0",0,.155,0); return p; };
const sandik=(A,g,x,y,z,w,h,ry)=>{ const p=gr(A,g,x,y,z,ry); kt(A)(p,w,h,w*.8,.03,"#d9a566",0,0,0); [-.3,.3].forEach(q=>A.B(p,.05,h+.01,w*.82,KOYUA,q*w,0,0)); return p; };

OD.tanim("lab",{
  yer:(r,id,free,arka,A)=>{ const a=arka||arkaOf(r); if(A) hal(A,"lab").arka=a; return labYer(r,id,free,a); },
  esya:{ furnace:(g,lv,A)=>firin(A,g,lv,sahnede(A,"lab","furnace",g,lv)), milling:(g,lv,A)=>freze(A,g,lv,sahnede(A,"lab","milling",g,lv)), cadcam:(g,lv,A)=>tasarim(A,g,lv,sahnede(A,"lab","cadcam",g,lv)),
    waxbench:(g,lv,A)=>mumMasa(A,g,lv,sahnede(A,"lab","waxbench",g,lv)), lab:(g,lv,A)=>alciMasa(A,g,lv,sahnede(A,"lab","lab",g,lv)), articulator:(g,lv,A)=>artMasa(A,g,lv,sahnede(A,"lab","articulator",g,lv)) },
  zemin:(c,W,H,o)=>{ const n=arkaOf(o.r)==="n", al=o.secili?.12:1; const R=["#b9794a","#c4854f","#ad6f43","#c98d58"]; const h=.3; if(!o.secili) for(let j=0,y=0;y<H;y+=h,j++) for(let i=-1,x=-(j%3)*.45;x<W;x+=1.35,i++){ c.fillStyle=R[(i*3+j*5+40)%4]; c.fillRect(x,y,1.35,h); c.fillStyle="rgba(70,35,15,.35)"; c.fillRect(x,y,.022,h); c.fillRect(x,y,1.35,.018); }
    /* kauçuk çalışma halısı ve kor ışığı */
    c.globalAlpha=o.secili?.3:.95; c.fillStyle="#3f6f73"; const mx=n?W*.5-.42:1.0, mw=n?.95:.8; yuvar(c,mx,n?1.35:1.3,mw,H-(n?2.3:2.5),.16); c.fill(); c.globalAlpha=o.secili?.4:.8; c.strokeStyle="#f3c675"; c.lineWidth=.05; yuvar(c,mx+.09,(n?1.35:1.3)+.09,mw-.18,H-(n?2.3:2.5)-.18,.1); c.stroke();
    const fx=n?1.0:W-1.2, fy=n?1.75:1.15, gr=c.createRadialGradient(fx,fy,.05,fx,fy,1.25); gr.addColorStop(0,"rgba(255,170,70,.75)"); gr.addColorStop(1,"rgba(255,140,40,0)"); c.globalAlpha=o.secili?.5:1; c.fillStyle=gr; c.fillRect(0,0,W,H);
    /* alçı tozu */ c.fillStyle="#fff7e6"; for(let i=0;i<26;i++){ c.globalAlpha=.25+.3*((i*7)%5)/5; c.beginPath(); c.arc(((i*61)%97)/97*W,((i*43)%89)/89*H,.012+.022*((i*5)%4)/4,0,7); c.fill(); } },
  duvar:(v,A)=>{ const {g,n,yon}=v, B=A.B, RB=kt(A), x0=-n/2; B(g,n+.016,2.47,.112,"#e2bd98",0,.12,-.05); RB(g,n+.06,.13,.2,.03,KOYUA,0,2.53,-.04);
    const RR=["#c2583f","#cf6a4b","#b54c37","#d87b58","#c96048"], hh=.185, ww=.44; for(let j=0;j<13;j++){ const y=.14+j*hh, s=(j%2)*ww/2; for(let x=-s;x<n-.02;x+=ww){ const a=Math.max(0,x)+.012, b=Math.min(n,x+ww)-.012; if(b-a<.05) continue; B(g,b-a,hh-.024,.03,RR[(j*3+Math.round(x/ww)*7+j*j)%5],x0+(a+b)/2,y,.014); } }
    B(g,n,.1,.07,KOYUA,0,.12,.03);
    if(n>=3){ const yan=yon==="w"||yon==="e"; 
      if(yan){ /* alet panosu */ const cx=x0+n*.36, cy=1.62, W2=1.7; RB(g,W2,.72,.05,.03,"#4fa3a0",cx,cy-.34,.055); RB(g,W2+.08,.05,.08,.015,AHSAP,cx,cy+.37,.06); const sap=(x,h,c,f)=>{ const q=gr(A,g,cx+x,cy-.2,.105); f(q); return q; };
        sap(-.7,0,0,q=>{ si(A,q,.02,.36,KOYUA,0,0,0,8); kt(A)(q,.17,.08,.07,.02,GRAF,0,.34,0); }); sap(-.45,0,0,q=>{ si(A,q,.018,.2,"#e8837a",0,.24,0,8); B(q,.07,.26,.015,CELIK,0,-.02,0); }); sap(-.24,0,0,q=>{ simit(A,q,.09,.018,"#f2c14e",0,.32,0,14); simit(A,q,.09,.018,"#f2c14e",0,.1,0,14); }); sap(.02,0,0,q=>{ si(A,q,.02,.17,"#7a63e0",0,.26,0,8); si(A,q,.009,.28,CELIK,0,0,0,6); }); sap(.2,0,0,q=>{ si(A,q,.02,.17,"#e0a13a",0,.26,0,8); kure(A,q,.035,CELIK,0,.04,0); si(A,q,.009,.24,CELIK,0,.04,0,6); }); sap(.46,0,0,q=>{ yat(A,q,.15,.02,CELIK,0,.22,0,"z",18); yat(A,q,.05,.03,"#e2552d",0,.22,.01,"z",12); }); sap(.72,0,0,q=>{ kavis(A,q,0,.1,.03,.8,0,ALCI,ALCI).rotation.x=PI/2; }); }
      else { /* ızgaralı atölye penceresi: sıcak ışık, manzara yok */ const cx=x0+n*.5; RB(g,1.5,.62,.05,.04,GRAF,cx,1.78,.045); B(g,1.38,.5,.03,A.GLOW(A.gece?"#7a8fd0":"#ffe2ae",A.gece?.5:.8),cx,1.84,.06); [-.46,0,.46].forEach(x=>B(g,.035,.52,.03,GRAF,cx+x*.75,1.83,.075)); B(g,1.4,.035,.03,GRAF,cx,2.07,.075); } }
    /* duvardan sarkan tungsten lambalar */
    for(let i=0,m=Math.max(1,Math.floor(n/1.7));i<m;i++){ const x=x0+n*(i+.5)/m+(n>=3?(yon==="n"||yon==="s"?0:.3):0); if(n<2&&i) break; cubuk(A,g,[x,2.36,.02],[x,2.4,.34],.018,GRAF); cisim(A,g,A.GK("o2lam",()=>new A.T.CylinderGeometry(.035,.13,.12,14)),"#2f6f6d",x,2.3,.34); kure(A,g,.058,A.GLOW("#ffc25e",2.1),x,2.23,.34); } },
  tezgah:{ ust:false,kit:false,govde:(g,len,A)=>{ const B=A.B,RB=kt(A), k=Math.max(1,Math.round(len/.95)), w=len/k;
    RB(g,len,.1,.54,.035,AHSAP,0,.67,0); RB(g,len-.06,.14,.44,.03,KOYUA,0,.02,-.02); for(let i=0;i<=k;i++) RB(g,.09,.66,.48,.02,KOYUA,kis(-len/2+.05,len/2-.05,-len/2+w*i),.02,0);
    for(let i=0;i<k;i++){ const x=-len/2+w*(i+.5); if(i%3===1){ cuval(A,g,x,.16,.02,.1); cuval(A,g,x+.03,.32,.01,-.12); } else { [0,1].forEach(j=>{ RB(g,w-.14,.22,.42,.03,["#e8b36a","#4fa3a0"][(i+j)%2],x,.17+j*.245,0); RB(g,.16,.035,.05,.015,"#f2c14e",x,.27+j*.245,.22); }); } }
    /* model rafı: alçı çeneler ve porselen tozu */
    RB(g,len-.1,.045,.24,.015,AHSAP,0,1.36,-.13); for(let i=0;i<=k;i++) B(g,.04,.2,.18,KOYUA,kis(-len/2+.12,len/2-.12,-len/2+w*i),1.17,-.16); const m=Math.floor((len-.3)/.3); for(let i=0;i<m;i++){ const x=-len/2+.28+i*(len-.56)/Math.max(1,m-1); if(i%3===2){ [["#ff9aa2",-.05],["#ffd36b",.06]].forEach(([c,q])=>{ si(A,g,.05,.12,"#fffaf0",x+q,1.405,-.13,10); si(A,g,.052,.03,c,x+q,1.52,-.13,10); }); } else kavis(A,g,x,1.405,-.09,.9,(i%2)*.2-.1,i%4===0?"#f0c9a0":ALCI,ALCI); }
  } },
  ic:X=>{ const {A,r}=X, T=A.T, n=X.arka==="n", w=r.w, d=r.d, P=labPlan(r,X.arka), V={kap:0,k:0,son:0,mil:0,kor:0}; const IDS=["furnace","milling","cadcam","waxbench","lab","articulator"];
    const yerel=id=>{ const e=yerler(A,"lab",id)[0]; return e?{x:e.x-r.x,z:e.z-r.y,rot:e.rot}:null; };
    /* henüz alınmamış cihazların yerinde atölye eşyası durur, cihaz gelince kalkar */
    const bosYer=IDS.map(id=>{ if(X.adet(id)) return null; const p=P[id]; return p&&varMi(X.free,r.x+p[0],r.y+p[1])?{id,x:p[0]+.5,z:p[1]+.5,rot:p[2],n:r.x+p[0]+","+(r.y+p[1])}:null; }).filter(Boolean);
    const uygun=(x,y)=>varMi(X.free,r.x+x,r.y+y)&&!bosYer.some(b=>b.n===(r.x+x)+","+(r.y+y));
    const ek=[]; [[w-1,2],[w-1,d-1],[1,d-1]].forEach(([x,y],i)=>{ if(ek.length<2&&w>=3&&X.free.length>IDS.length-IDS.filter(q=>X.adet(q)).length+2&&uygun(x,y)&&(x===w-1||!n)){ kutucuk(X,r.x+x,r.y+y); ek.push([x+.5,y+.5,i]); } });
    /* ağır parçalar (ocak, sandık, masa) uzaktan da durur; çuval ve küçük eşya detayda */
    const dolgu=(g,ince)=>{ const RB=kt(A);
      bosYer.forEach(b=>{ if(X.adet(b.id)||ince!==(b.id==="lab")&&b.id!=="waxbench"&&b.id!=="articulator") return; const h=gr(A,g,b.x,0,b.z,b.rot);
        if(b.id==="furnace"){ /* fırın gelene dek döküm ocağı */ si(A,h,.33,.5,GRAF,0,.12,0,14); [0,1,2].forEach(k=>{ const a=k*2.1+.5; cubuk(A,h,[Math.sin(a)*.24,.14,Math.cos(a)*.24],[Math.sin(a)*.34,0,Math.cos(a)*.34],.035,GRAF); }); RB(h,.3,.22,.06,.08,A.GLOW(KOR,1.6),0,.22,.31); si(A,h,.36,.05,BAKIR,0,.6,0,16); si(A,h,.14,.03,A.GLOW("#ffb347",1.4),0,.645,.04,12); si(A,h,.09,1.0,GRAF,0,.62,-.2,12); const q=cisim(A,h,A.GK("o2kase",()=>new T.CylinderGeometry(.11,.06,.1,14)),BAKIR,0,.72,.04); q.scale.setScalar(1.1); }
        else if(b.id==="waxbench"||b.id==="articulator"){ if(!ince){ RB(h,.9,.07,.6,.03,AHSAP,0,.6,0); [[-.36,-.22],[.36,-.22],[-.36,.22],[.36,.22]].forEach(([x,z])=>RB(h,.07,.6,.07,.02,KOYUA,x,0,z)); } else if(b.id==="waxbench"){ kavis(A,h,-.15,.67,.12,1.2,0,ALCI,ALCI); si(A,h,.07,.12,"#4aa8e0",.25,.67,0,12); } else { sandik(A,h,-.12,.67,0,.34,.2,.2); cuval(A,h,0,0,0,.3); } }
        else if(b.id==="lab"){ cuval(A,h,-.16,0,.1,.15); cuval(A,h,.2,0,-.08,-.2); cuval(A,h,0,.16,.0,.05); cuval(A,h,.02,.32,.02,-.25); }
        else if(b.id==="milling"){ sandik(A,h,0,0,0,.72,.52,.08); sandik(A,h,.06,.52,-.02,.46,.32,-.2); }
        else { sandik(A,h,-.1,0,0,.6,.42,.12); si(A,h,.05,.7,"#f3c675",.3,0,-.1,10); si(A,h,.05,.62,"#4fa3a0",.36,0,.06,10); } });
      if(ince) ek.forEach(([x,z,i])=>{ const h=gr(A,g,x,0,z); if(i===0){ cuval(A,h,.08,0,-.05,PI/2+.1); cuval(A,h,.14,.16,.02,PI/2-.15); si(A,h,.16,.34,"#4aa8e0",.12,0,.32,14); si(A,h,.145,.03,ALCI,.12,.325,.32,14); }
        else { /* döner tabure */ si(A,h,.2,.08,"#7a63e0",0,.42,-.08,16); si(A,h,.03,.4,GRAF,0,.04,-.08,8); [0,1,2,3,4].forEach(k=>{ const a=k*PI*.4; cubuk(A,h,[0,.06,-.08],[Math.sin(a)*.2,.035,-.08+Math.cos(a)*.2],.02,GRAF); }); } }); };
    X.katman("ana",g=>dolgu(g,false)); X.katman("detay",g=>dolgu(g,true));
    /* ---- fırın kubbesi ve freze mili (uzaktan da yerinde) ---- */
    let G1=null, K1=null, M1=null, BL=null; const kur1=()=>{ if(!G1) return; bosalt(G1); K1=M1=BL=null; const f=yerel("furnace"); if(f&&X.adet("furnace")){ const h=gr(A,G1,f.x,0,f.z,f.rot); h.userData.dyn=true; K1=oynar(A,h,q=>firinKubbe(A,q,X.seviye("furnace")),true); K1.userData.y=FIR[X.seviye("furnace")].y+.03; K1.position.y=K1.userData.y; }
      const m=yerel("milling"); if(m&&X.adet("milling")){ const lv=X.seviye("milling"), o=FRZ[lv], h=gr(A,G1,m.x,0,m.z,m.rot); h.userData.dyn=true; M1=oynar(A,h,q=>frezeMil(A,q,lv)); M1.userData.o=o; M1.position.set(.04,o.cy+.02,.16); BL=oynar(A,h,q=>{ yat(A,q,.022,.2,CELIK,-.12,0,0,"x",8); kt(A)(q,.1,.15,.13,.012,"#d9c7f0",-.02,-.075,0); const k=kron(A,q,.075,0,0,1.15,"#fffaf0"); k.rotation.z=-PI/2; }); BL.position.set(.0,o.cy-.1,.17); } };
    X.canli(g=>{ G1=g; kur1(); return (dt,t)=>{ const s=suren(A,q=>q.busy&&q.busy.cpl&&/Protez|Dolgu|mplant|Kron|Kaplama/i.test(q.busy.cpl.t||"")); if(s.n<V.son) V.kap=3; V.son=s.n; V.kap=Math.max(0,V.kap-dt); V.is=s.n>0;
        if(K1) K1.position.y=kay(K1.position.y,K1.userData.y+(V.kap>0?.34:s.n?0:.05),V.kap>0?4:2.5,dt);
        if(M1){ const o=M1.userData.o, cal=s.n||V.mil>0; V.mil=Math.max(0,V.mil-dt); M1.position.x=kay(M1.position.x,cal?.05+Math.sin(t*2.3)*.09:-.06,6,dt); M1.position.y=kay(M1.position.y,o.cy+(cal?.0+Math.sin(t*5.1)*.022:.05),6,dt); if(cal){ BL.rotation.x+=dt*2.2; M1.rotation.y+=dt*30; } } }; },{hep:true});
    /* ---- artikülatör, tasarımdaki kron ---- */
    let G2=null, C1=null, R1=null; const kur2=()=>{ if(!G2) return; bosalt(G2); C1=R1=null; const a=yerel("articulator"); if(a&&X.adet("articulator")){ const s=artSkala(X.seviye("articulator")), h=gr(A,G2,a.x,0,a.z,a.rot); h.userData.dyn=true; C1=oynar(A,h,q=>artCene(A,q,s),true); C1.position.set(-.12,.75+.25*s,-.1); C1.rotation.x=-.2; }
      const c=yerel("cadcam"); if(c&&X.adet("cadcam")){ const lv=X.seviye("cadcam"), h=gr(A,G2,c.x,0,c.z,c.rot); h.userData.dyn=true; if(lv>=2) R1=oynar(A,h,q=>{ kron(A,q,0,0,0,.85,"#fffaf0"); }); if(R1) R1.position.set(lv>=5?-.3:-.34,.83,.12); if(lv>=5){ const z=oynar(A,h,q=>{ const k=kron(A,q,0,0,0,1.5,A.GLOW("#8fe3ff",.9)); }); z.position.set(.32,.9,.12); R1.userData.es=z; } } };
    X.canli(g=>{ G2=g; kur2(); return (dt,t)=>{ if(C1){ const u=V.is?1:.35; C1.rotation.x=dt?-.14-.14*u*(1+Math.sin(t*(V.is?3.2:1.1))):-.24; } if(R1){ R1.rotation.y+=dt*(V.is?1.6:.5); if(R1.userData.es){ const z=R1.userData.es; z.rotation.y-=dt*.9; z.position.y=.9+Math.sin(t*1.7)*.02; } } }; },{hep:true});
    const H=hal(A,"lab"), kutular=()=>{ const f=yerler(A,"lab","furnace")[0], m=yerler(A,"lab","milling")[0];
      if(f&&X.adet("furnace")){ const o=FIR[X.seviye("furnace")]; onKutu(X,H,"firin",f,.5,.6,o.y+.2,()=>{ V.kap=3; X.ses("ring"); X.kutla("yildiz",f.x-r.x,o.y+.35,f.z-r.y,.7); }); }
      if(m&&X.adet("milling")){ const o=FRZ[X.seviye("milling")]; onKutu(X,H,"freze",m,o.pw,o.ph,o.cy,()=>{ V.mil=3; X.ses("drill"); X.kutla("toz",m.x-r.x+Math.sin(m.rot)*.4,o.cy,m.z-r.y+Math.cos(m.rot)*.4,.5); }); } };
    X.katman("ana",()=>{ kur1(); kur2(); kutular(); });
    /* ---- önlüklü teknisyen: dolu masanın başında ---- */
    const oneri=n?[["lab"],["waxbench"],["articulator"]]:[], TK=(()=>{ for(let i=0;i<oneri.length;i++){ const e=yerel(oneri[i][0]); if(e&&w>=3) return {x:e.x+Math.sin(e.rot)*.68,z:e.z+Math.cos(e.rot)*.68,rot:e.rot+PI,y:.86}; } const t=X.tezgah; if(!t) return null; const kx=n?-t.len*.12:0; return {x:t.x-r.x+Math.sin(t.rot)*.62+Math.cos(t.rot)*kx,z:t.z-r.y+Math.cos(t.rot)*.62-Math.sin(t.rot)*kx,rot:t.rot+PI,y:.88}; })();
    if(TK&&w>=3) X.canli(g=>{ const p=A.person(g,TK.x,TK.z,TK.rot,"tech",12), c=p.userData.char; if(!c) return null; const on=new T.Group(); c.spine.add(on); kt(A)(on,.27,.27,.03,.012,"#b0673a",0,.02,.135); kt(A)(on,.15,.1,.02,.01,"#8a4c28",0,.06,.152); [-.08,.08].forEach(x=>A.B(on,.025,.16,.02,"#8a4c28",x,.27,.12)); if(A.GX) A.GX.birlestir(on,{}); on.userData.dyn=true;
      const a=new T.Vector3(), b=new T.Vector3(), sx=Math.sin(TK.rot), cz=Math.cos(TK.rot), poz=(dt,t)=>{ A.AN.stand(c,t,5,dt,Math.sin(t*.4)*.12); const k=A.AN.fk(5,dt); c.spine.rotation.x+=(.22-c.spine.rotation.x)*k; c.head.rotation.x+=(.32-c.head.rotation.x)*k; const f=.36,q1=-.09+Math.sin(t*2.1)*.035,q2=.1+Math.cos(t*1.7)*.03; const X0=r.x+TK.x,Z0=r.y+TK.z; a.set(X0+sx*f+cz*q1,TK.y+.12+Math.max(0,Math.sin(t*2.6))*.03,Z0+cz*f-sx*q1); b.set(X0+sx*f+cz*q2,TK.y+.12,Z0+cz*f-sx*q2); A.AN.ik(c,0,a,-.75,-.5,-.2,6,dt); A.AN.ik(c,1,b,.75,-.5,-.2,6,dt); };
      for(let i=0;i<30;i++) poz(.15,0); return (dt,t)=>{ if(dt) poz(dt,V.is?t:t*.6); }; });
  }
});

/* ================================================================== */
/* PERİODONTOLOJİ: adaçayı duvar, bitkiler, dev diş ve diş eti maketi   */
/* ================================================================== */
const ADA="#a9c8a4", ADAK="#6f9f78", MESE="#e6bf8c", YAP=["#4fae6a","#7cc576","#2f8f5b","#a5d67a"];
const yaprakGeo=A=>A.GK("o2yap",()=>new A.T.IcosahedronGeometry(1,0));
const yaprak=(A,p,x,y,z,s,k,rz)=>{ const m=cisim(A,p,yaprakGeo(A),YAP[k%4],x,y,z); m.scale.set(s,s*.42,s*.62); m.rotation.set((k*1.3)%1-.5,k*1.7,rz==null?((k*.9)%1.2-.6):rz); return m; };
const caliM=(A,p,x,y,z,s,k)=>{ for(let i=0;i<7;i++){ const a=i*.9+k, q=i<4?1:.55; yaprak(A,p,x+Math.cos(a)*s*q*.8,y+s*(i<4?.5:1.15),z+Math.sin(a)*s*q*.8,s*.78,i+k,Math.cos(a)*.5); } };
const saksi=(A,p,x,y,z,s,k,renk)=>{ const m=cisim(A,p,A.GK("o2sak",()=>new A.T.CylinderGeometry(.13,.095,.2,12)),renk||"#fbf4e6",x,y+.1*s,z); m.scale.setScalar(s); caliM(A,p,x,y+.18*s,z,.16*s,k); };
/* 1-2. seviyede tek dev azı, sonra iki komşu diş ve arasında cep */
const DS=lv=>lv<=2?{x:[0],s:2.0}:{x:[-.235,.235],s:1.68}, YD=.84;
/* büyük diş: kökte kemik kaybı ve çekilmiş diş eti görünür */
function azi(A,p,x,y,s,altin){ const g=gr(A,p,x,y,0); g.scale.setScalar(s); const W=altin?A.M("#f2c14e",{metalness:.4,roughness:.25}):A.M("#fffdf6",{roughness:.22}); [-.055,.055].forEach(q=>{ const k=cisim(A,g,A.GK("o2kok",()=>new A.T.CylinderGeometry(.052,.022,.3,8)),"#f0dcae",q,-.1,0); k.rotation.z=-q*1.6; }); kt(A)(g,.24,.05,.2,.02,"#f3e3bd",0,.03,0); kt(A)(g,.27,.23,.25,.09,W,0,.055,0); [[-.07,-.06],[.07,-.06],[-.07,.065],[.07,.065]].forEach(([a,b])=>{ const m=cisim(A,g,A.GK("o2tum",()=>new A.T.SphereGeometry(1,9,4,0,PI*2,0,PI/2)),W,a*.9,.245,b*.93); m.scale.set(.078,.052,.078); }); [[.15,.02],[.02,.15]].forEach(([a,b])=>A.B(g,a,.012,b,"#d9c49a",0,.292,0)); return g; }
function maket(A,g,lv){ const B=A.B, RB=kt(A), D=DS(lv), s=D.s, w=.94, z=-.14; /* ön +z; öndeki eğik kürsüde cep çizelgesi durur */
  RB(g,w,.24,.86,.07,MESE,0,.04,0); RB(g,w-.1,.05,.76,.02,ADAK,0,0,0); RB(g,w+.02,.05,.88,.05,"#fff8ea",0,.27,0);
  /* kemik ve diş eti: önde kesit */
  RB(g,w-.12,.2,.44,.07,"#f4e2b8",0,.32,z); RB(g,w-.08,.5,.17,.08,PEMBE,0,.32,z-.17);
  const sag=s*.135, uc=D.x.length>1? [[-.43,.1],[0,.17],[.43,.1]] : [[-.36,.2],[.36,.2]]; uc.forEach(([x,q],i)=>RB(g,q,.34-(i===0?.09:0),.38,.05,PEMBE,x,.46,z));
  D.x.forEach((x,i)=>{ const a=azi(A,g,x,YD,s,lv>=5&&i===1); a.position.z=z; });
  /* çizelge kürsüsünün çerçevesi: yazısı hareketli grupta */ const tb=gr(A,g,0,.45,.33); tb.rotation.x=-.92; RB(tb,.91,.525,.05,.02,lv>=5?"#f2c14e":"#fff8ea",0,-.2625,-.032); }
const maketDetay=(A,g,lv)=>{ const B=A.B, w=.94;
  if(lv>=4){ /* büyüteç kolu ve tepe ışığı */ cubuk(A,g,[w/2-.05,.3,-.34],[w/2-.05,1.5,-.36],.02,CELIK); cubuk(A,g,[w/2-.05,1.5,-.36],[.12,1.62,-.1],.018,CELIK); cisim(A,g,A.GK("o2aba",()=>new A.T.CylinderGeometry(.03,.11,.1,14)),ADAK,.1,1.58,-.08); kure(A,g,.05,A.GLOW("#fff1b8",1.6),.1,1.53,-.08); }
  if(lv>=5){ [-1,1].forEach(q=>B(g,.014,.03,.7,A.GLOW("#ffe08a",1.2),q*(w/2+.002),.17,0)); B(g,.8,.03,.014,A.GLOW("#ffe08a",1.2),0,.17,.432); }
  for(let i=0;i<10;i++) kure(A,g,.017,"#d9bd86",-.34+i*.68/9,.38+((i*5)%4)*.03,.08); };
function cepCiz(U,k,lv){ const x=U.x,W=U.c.width,H=U.c.height, D0=[7,5,6,8,4,6], D1=[3,2,2,3,2,2]; x.fillStyle="#fffdf6"; yuvar(x,0,0,W,H,18); x.fill(); x.fillStyle="#5f9470"; yuvar(x,0,0,W,40,18); x.fill(); x.fillRect(0,20,W,20); x.fillStyle="#ffffff"; x.font="800 25px system-ui,sans-serif"; x.textAlign="left"; x.textBaseline="middle"; x.fillText("CEP DERİNLİĞİ",14,22); x.textAlign="right"; x.fillText("mm",W-14,22);
  const y0=62, yk=(H-y0-34)/9; x.strokeStyle="#dfe9da"; x.lineWidth=2; for(let i=0;i<=8;i+=2){ x.beginPath(); x.moveTo(10,y0+i*yk); x.lineTo(W-10,y0+i*yk); x.stroke(); }
  for(let i=0;i<6;i++){ const q=yumus(k*6.0-i*.9), v=D0[i]+(D1[i]-D0[i])*q, X=14+i*(W-28)/6, w=(W-28)/6-10; x.fillStyle=v>5.4?"#e8574f":v>3.4?"#f4b63f":"#4fb877"; yuvar(x,X+5,y0,w,Math.max(12,v*yk),9); x.fill(); x.fillStyle="#2c4a3a"; x.font="800 25px system-ui,sans-serif"; x.textAlign="center"; x.fillText(String(Math.round(v)),X+5+w/2,H-17); } U.t.needsUpdate=true; }
/* perio arabası: alınan her cihaz arabaya yeni bir parça ekler */
function kule(A,g,X){ const B=A.B, RB=kt(A), ad=id=>X.adet(id)?X.seviye(id):0, sc=ad("scaler"), af=ad("airflow"), lz=ad("periolaser"), pd=ad("photodynamic"), el=Math.max(ad("probe"),ad("gracey"),ad("rootplaning"),ad("periosurgery"));
  [[-.24,-.2],[.24,-.2],[-.24,.2],[.24,.2]].forEach(([x,z])=>{ kure(A,g,.045,GRAF,x,.045,z); si(A,g,.02,.7,CELIK,x,.06,z,8); }); RB(g,.6,.05,.5,.04,"#fff8ea",0,.14,0); RB(g,.62,.06,.52,.05,MESE,0,.7,0); RB(g,.54,.2,.42,.04,ADA,0,.44,0); B(g,.16,.02,.02,MESE,0,.56,.22);
  if(el){ /* küret seti: açık alet rulosu */ RB(g,.3,.02,.2,.01,ADAK,-.12,.76,.13); for(let i=0;i<3+Math.min(3,el);i++){ const x=-.24+i*.05; const m=yat(A,g,.009,.17,["#f2c14e","#e8574f","#6cc0f2"][i%3],x,.79,.13,"z",6); } }
  if(sc){ RB(g,.26,.15+sc*.01,.2,.04,"#ffffff",-.14,.76,-.12); B(g,.15,.05,.01,A.GLOW("#5fe0a8",1),-.14,.83,-.015); cubuk(A,g,[-.29,.86,-.1],[-.31,1.0,.02],.017,"#f2c14e"); cubuk(A,g,[-.31,1.0,.02],[-.27,1.05,.05],.007,CELIK); if(sc>=3) si(A,g,.045,.16,A.M("#9fe3f5",{roughness:.2}),-.2,.92,-.14,10); }
  if(af){ [.08,.2].forEach((x,i)=>{ if(i&&af<3) return; si(A,g,.055,.2,i?"#7cc9f5":"#ffd36b",x,.76,-.14,12); kure(A,g,.055,"#ffffff",x,.96,-.14,.7); }); RB(g,.3,.12,.3,.03,"#7cc9f5",.05,.19,0); }
  if(lz){ RB(g,.18,.13,.16,.03,GRAF,.2,.76,.1); B(g,.12,.05,.01,A.GLOW("#ff5a5a",1.4),.2,.81,.185); cubuk(A,g,[.27,.8,.05],[.27,1.28+lz*.03,-.05],.018,CELIK); cubuk(A,g,[.27,1.28+lz*.03,-.05],[.05,1.36+lz*.03,.08],.016,CELIK); kure(A,g,.035,A.GLOW("#ff5a5a",1.8),.05,1.35+lz*.03,.09); /* koruyucu gözlük */ [-.05,.05].forEach(q=>simit(A,g,.042,.012,"#ff9d57",.0+q-.05,.6,.225,12)); }
  if(pd){ cubuk(A,g,[-.27,.76,-.22],[-.27,1.45,-.22],.018,CELIK); RB(g,.24,.05,.14,.02,"#7a63e0",-.17,1.44,-.18); B(g,.2,.012,.1,A.GLOW("#b38bff",1.8),-.17,1.43,-.18); }
  if(!sc&&!af&&!lz&&!pd&&!el){ saksi(A,g,-.12,.76,-.05,.8,1); si(A,g,.05,.16,"#7cc9f5",.15,.76,.02,10); si(A,g,.06,.09,"#fff",.02,.76,.14,12); [["#e8574f",-.02],["#4fb877",.02]].forEach(([c,x])=>{ const q=si(A,g,.009,.2,c,.02+x,.78,.14,6); q.rotation.z=-x*9; }); } }

OD.tanim("perio",{
  zemin:(c,W,H,o)=>{ if(!o.secili){ const R=["#f0d09e","#e8c38c","#f4d9ac","#ebca96"], h=.25; for(let j=0,y=0;y<H;y+=h,j++) for(let x=-((j*.37)%1.1),i=0;x<W;x+=1.1,i++){ c.fillStyle=R[(i*3+j*7)%4]; c.fillRect(x,y,1.1,h); c.fillStyle="rgba(150,95,45,.3)"; c.fillRect(x,y,.018,h); c.fillRect(x,y,1.1,.015); } }
    c.globalAlpha=o.secili?.4:.9; c.strokeStyle=ADAK; c.lineWidth=.14; yuvar(c,.12,.12,W-.24,H-.24,.22); c.stroke(); c.globalAlpha=o.secili?.3:.8; c.strokeStyle="#fff8ea"; c.lineWidth=.04; yuvar(c,.25,.25,W-.5,H-.5,.16); c.stroke();
    /* yaprak desenli adaçayı halı */ const cx=W*.5, cy=arkaOf(o.r)==="n"?H*.36:H*.55, R0=Math.min(W*.42,1.35); c.globalAlpha=o.secili?.25:.92; c.fillStyle="#b9d6b2"; c.beginPath(); c.ellipse(cx,cy,R0,R0*1.12,0,0,7); c.fill(); c.strokeStyle=ADAK; c.lineWidth=.07; c.stroke(); c.fillStyle="#8dbb8f"; for(let i=0;i<14;i++){ const a=i/14*PI*2; c.save(); c.translate(cx+Math.cos(a)*R0*.78,cy+Math.sin(a)*R0*.87); c.rotate(a+PI/2+.5); c.beginPath(); c.ellipse(0,0,.16,.07,0,0,7); c.fill(); c.restore(); } },
  duvar:(v,A)=>{ const {g,n,yon}=v, B=A.B, RB=kt(A), x0=-n/2; B(g,n+.016,2.47,.112,"#b4d0ac",0,.12,-.042); RB(g,n+.06,.12,.2,.04,MESE,0,2.54,-.04); B(g,n,.86,.03,"#8fb58c",0,.12,.02);
    const m=Math.max(2,Math.round(n/.17)); for(let i=0;i<m;i++) kt(A)(g,.075,.84,.045,.015,i%2?MESE:"#dcb27c",x0+n*(i+.5)/m,.13,.05); RB(g,n,.05,.12,.015,"#fff8ea",0,.97,.05);
    if(n<2) return;
    const yan=yon==="w"||yon==="e";
    if(yan){ /* canlı bitki duvarı */ const W2=Math.min(2.3,n-.8), cx=x0+n*.42, y=1.2, h=1.1; RB(g,W2+.14,h+.12,.07,.05,MESE,cx,y-.06,.05); B(g,W2,h,.03,"#2f7a4d",cx,y,.085); const kx=Math.round(W2/.2), ky=5; for(let i=0;i<kx;i++) for(let j=0;j<ky;j++){ const k=i*7+j*11, s=.12+((k*13)%5)*.014; const q=cisim(A,g,yaprakGeo(A),YAP[(k*3+j)%4],cx-W2/2+(i+.5)*W2/kx+((k%3)-1)*.02,y+(j+.5)*h/ky,.13+((k%4)*.015)); q.scale.set(s,s*.8,s*.55); q.rotation.set(k,k*1.9,k*.7); } [[-.6,.75,"#fff6d8"],[.35,.3,"#ff9fb0"],[.75,.82,"#fff6d8"],[-.2,.42,"#ff9fb0"],[.05,.9,"#ffd36b"]].forEach(([a,b,c])=>{ if(Math.abs(a)<W2/2) kure(A,g,.055,c,cx+a,y+b,.22); });
      const p=cx+W2/2+.38; if(p<n/2-.2){ [1.3,1.75].forEach((yy,i)=>{ RB(g,.46,.04,.2,.015,MESE,p,yy,.13); saksi(A,g,p-.08,yy+.04,.14,.72,i*2+1,i?"#f3b38f":"#fbf4e6"); }); } }
    else { /* raf, sarkan bitkiler, yuvarlak ayna */ const p=x0+n*.3; RB(g,Math.min(1.3,n*.45),.045,.22,.015,MESE,p,1.95,.13); [-.4,0,.4].forEach((q,i)=>{ if(Math.abs(q)<n*.2) saksi(A,g,p+q,1.99,.14,.78,i+2,["#fbf4e6","#f3b38f","#8fb58c"][i]); for(let j=0;j<4;j++) if(Math.abs(q)<n*.2) yaprak(A,g,p+q+.1+(j%2)*.05,1.96-j*.11,.25,.05,i+j,0); }); const a=x0+n*.76; yat(A,g,.3,.03,"#dff1ee",a,1.85,.03,"z",26); simit(A,g,.31,.035,MESE,a,1.85,.05,28); } },
  tezgah:{ ust:false,kit:false,govde:(g,len,A)=>{ const B=A.B,RB=kt(A), k=Math.max(1,Math.round(len/.6)), w=len/k; RB(g,len-.08,.1,.42,.03,"#7a5a3a",0,.02,-.02); RB(g,len-.02,.6,.46,.05,MESE,0,.12,0); RB(g,len+.01,.07,.54,.035,"#fffaf0",0,.7,0);
    for(let i=0;i<k;i++){ const x=-len/2+w*(i+.5); RB(g,w-.07,.5,.045,.03,i%2?"#a9c8a4":"#bcd6b4",x,.16,.225); kure(A,g,.028,"#f2c14e",x+(i%2?-1:1)*(w*.5-.12),.42,.255); }
    /* bitkili arka siper ve havluluk */ RB(g,len-.06,.2,.035,.012,"#8fb58c",0,.77,-.235); for(let i=0;i<Math.floor(len/.5);i++) kure(A,g,.03,"#fff8ea",-len/2+.3+i*.5,.88,-.21); 
    const e=len/2-.2; [0,1,2].forEach(i=>yat(A,g,.05,.2,["#fff8ea","#a9c8a4","#fff8ea"][i],e+(i-1)*.0,.82+i*.0+(i===2?.085:0),i===2?-.13:-.18+i*.1,"x",10)); si(A,g,.04,.15,"#f3b38f",e-.24,.77,-.15,10); si(A,g,.015,.05,GRAF,e-.24,.92,-.15,6);
  } },
  ic:X=>{ const {A,r}=X, T=A.T, w=r.w, d=r.d, V={k:.35,dok:0,ciz:-1,son:0}, KL=X.koltuk;
    const IDS=["probe","scaler","gracey","airflow","rootplaning","periosurgery","periolaser","photodynamic"], sev=()=>{ let s=0,n=0; IDS.forEach(id=>{ if(X.adet(id)){ s+=X.seviye(id); n++; } }); return n?Math.max(1,Math.min(5,Math.round(s/n))):1; };
    /* koltuğun iki yanında hekim ve asistan çalışır: oraya eşya konmaz */
    const bos=t=>{ const [x,z]=X.yerel(t); return KL.every(k=>{ const dx=x-k.x, dz=z-k.z, cr=Math.cos(k.rot), sr=Math.sin(k.rot), lx=dx*cr-dz*sr, lz=dx*sr+dz*cr; return Math.abs(lx)>1.38||lz>1.32||lz<-1.75; }); };
    const kapiya=t=>Math.min(...X.kapilar.map(o=>Math.abs(o.x-t[0])+Math.abs(o.y-t[1])).concat([9]));
    /* maket: tezgâhın karşısındaki açık duvar dibi */
    const bat=X.arka==="n"; const mk=X.al(t=>{ const x=t[0]-r.x,y=t[1]-r.y; if(!bos(t)||kapiya(t)<1) return -99; return (x===0?(bat?5:-9):x===w-1?4:0)-Math.abs(y-(d-1)*.76)*1.1-(kapiya(t)<2?.6:0); });
    const kl=X.al(t=>{ if(!bos(t)||kapiya(t)<1) return -99; const x=t[0]-r.x; let s=(x===0||x===w-1?3:-2); if(mk&&t[0]===mk[0]&&t[1]===mk[1]+1) s-=5; if(KL[0]){ const q=X.yerel(t); s-=Math.hypot(q[0]-KL[0].x,q[1]-KL[0].z)*.7; } return s; });
    const sk=X.al(t=>bos(t)&&kapiya(t)>=1&&X.duvarYonu(t)!=null&&(!mk||t[0]!==mk[0]||t[1]<mk[1]||t[1]>mk[1]+1)?2+(t[0]===r.x?2:0)-(kapiya(t)<2?.5:0):-99);
const egt=[]; if(!KL.length&&w>=3) for(let i=0;i<2;i++){ const q=X.al(t=>kapiya(t)<2?-99:X.duvarYonu(t)===null&&!egt.length?4-Math.abs(X.yerel(t)[1]-d*.42):egt.length&&t[0]===egt[0][0]+1&&t[1]===egt[0][1]?6:-99); if(q) egt.push(q); }
    const mp=mk?X.yerel(mk):null, my=mp?(mp[0]>w/2?.12:.72):0, kq=kl?X.yerel(kl):null, kyon=kl?(X.duvarYonu(kl)===null?0:Math.abs(X.duvarYonu(kl))===PI?0:X.duvarYonu(kl)*(X.duvarYonu(kl)<0?.25:.7)):0;
    X.katman("ana",g=>{ if(mp) maket(A,gr(A,g,mp[0],0,mp[1],my),sev()); if(sk){ const q=X.yerel(sk), y=X.duvarYonu(sk), h=gr(A,g,q[0],0,q[1],y); kt(A)(h,.88,.34,.36,.06,MESE,0,0,-.24); kt(A)(h,.78,.03,.27,.01,"#5b3d28",0,.33,-.24); [-.3,0,.3].forEach((x,i)=>caliM(A,h,x,.34,-.24,.19+.03*(i%2),i*2)); } });
    if(egt.length) X.katman("detay",g=>{ const RB=kt(A), p=X.yerel(egt[0]), h=gr(A,g,p[0],0,p[1],.12); /* diş fırçalama eğitimi masası */
      si(A,h,.38,.06,"#fff8ea",0,.46,0,20); si(A,h,.36,.03,ADAK,0,.44,0,20); si(A,h,.06,.44,MESE,0,0,0,10); kavis(A,h,-.08,.52,.05,1.35,0,PEMBE); const f=gr(A,h,.16,.55,.08,.7); RB(f,.4,.03,.05,.012,"#3f9fe0",.05,0,0); RB(f,.12,.05,.045,.01,"#ffffff",-.17,.02,0);
      [[-.5,.12,"#f3b38f"],[.12,.55,"#7cc9f5"]].forEach(([x,z,c])=>{ si(A,h,.15,.07,c,x,.27,z,14); si(A,h,.12,.27,MESE,x,0,z,10); });
      if(egt[1]){ const b=gr(A,h,.86,0,-.05,-.3); RB(b,.36,.12,.62,.05,"#8fb58c",0,.26,0); RB(b,.1,.4,.62,.05,"#a9c8a4",.17,.3,0); [-.22,.22].forEach(z=>RB(b,.3,.27,.06,.02,MESE,0,0,z)); } });
    X.katman("detay",g=>{ if(mp) maketDetay(A,gr(A,g,mp[0],0,mp[1],my),sev()); if(kq) kule(A,gr(A,g,kq[0],0,kq[1],kyon),X); });
    /* ---- maketin canlı parçaları ---- */
    let G1=null,U=null,IL=null,TB=null; const kur1=()=>{ if(!G1||!mp) return; bosalt(G1); const lv=sev(), D=DS(lv), h=gr(A,G1,mp[0],0,mp[1],my); h.userData.dyn=true;
      const s=D.s, z0=-.14+s*.125; IL=parcali(A,h,[q=>D.x.forEach(x=>{ [-1,0,1].forEach(j=>kure(A,q,.062+(j?0:.014),A.M("#d93a47",{roughness:.3}),x+j*s*.1,YD+(j?.0:-.05),z0+.0,.95)); }),
        q=>D.x.forEach((x,i)=>[[-.1,.09],[-.045,.07],[.015,.075],[.065,.065],[.105,.09]].forEach(([a,b],j)=>{ const m=cisim(A,q,yaprakGeo(A),j%2?"#d2a24b":"#b7812f",x+a*s,YD+b*s*.85,z0+.012); m.scale.set(.052,.04,.036); m.rotation.set(j+i,j*2,i); }))]);
      const w2=.84, h2=.455; TB=gr(A,h,0,.45,.33); TB.rotation.x=-.92; TB.userData.dyn=true; pano(A,TB,w2,h2,U.t,0,0,.004); V.ciz=-1; };
    X.canli(g=>{ G1=g; U=tuval(A,384,208); kur1(); const uy=k=>{ if(!IL) return; const a=yumus(1-k); const e=.3+.7*a; const koy=IL.userData.koy, f=yumus((k-.12)/.5), v=f<.98?1:0; koy(0,0,YD*(1-e)-.03*(1-a),.05*(1-e)-.03*(1-a),1,e,e); koy(1,0,-f*.58,Math.sin(Math.min(1,f)*PI)*.06+f*.03,v,v,v); const c=Math.round(k*24); if(c!==V.ciz){ V.ciz=c; cepCiz(U,c/24); } }; uy(V.k);
      return (dt,t,is)=>{ const s=is.aktif?is.k:null; if(V.dok>0){ V.dok-=dt; V.k=1-Math.max(0,V.dok-.7)/2.3; } else { const h=s!=null?s:V.son; if(s!=null) V.son=s>.9?1:s; V.k=kay(V.k,h==null?.35:h||0,1.6,dt); } uy(kis(0,1,V.k)); }; },{hep:true});
    V.son=.35;
    /* ---- sonda ve ultrasonik su buğusu ---- */
    X.canli(g=>{ let S=null, h=null; if(mp){ h=gr(A,g,mp[0],0,mp[1],my); h.userData.dyn=true; S=oynar(A,h,q=>{ const o=gr(A,q,0,0,0); o.rotation.z=-.3; o.rotation.x=.22; si(A,o,.013,.17,"#e8f0f2",0,0,0,8); [0,1,2].forEach(i=>si(A,o,.0145,.022,GRAF,0,.03+i*.045,0,8)); cubuk(A,o,[0,.17,0],[.05,.27,.02],.016,"#e8f0f2"); si(A,o,.036,.34,"#f2c14e",.05,.27,.02,12); [.3,.36,.54].forEach(y=>si(A,o,.039,.02,ADAK,.05,y,.02,12)); }); }
      const bm=new T.MeshBasicMaterial({color:"#e8fbff",transparent:true,opacity:0,depthWrite:false}), K=KL[0]; let B0=null; if(K){ B0=new T.Group(); B0.userData.dyn=true; g.add(B0); for(let i=0;i<8;i++){ const a=i*2.4, q=.03+.012*i, m=cisim(A,B0,A.GK("o2k",()=>new T.SphereGeometry(1,10,7)),bm,Math.cos(a)*q,.02+i*.014,Math.sin(a)*q); m.scale.setScalar(.018+.006*(i%3)); m.castShadow=false; } if(A.GX) A.GX.birlestir(B0,{}); }
      return (dt,t,is)=>{ if(S){ const D=DS(sev()), L=D.x, n=L.length*2, q=V.dok>0?t*2.2:t*(is.aktif?.9:.28), i=Math.floor(q)%n, f=q%1, x=L[i>>1]+((i&1)?1:-1)*D.s*.075; S.position.x=kay(S.position.x,x,7,dt); S.position.y=kay(S.position.y,YD-.09+(f<.2||f>.8?.17:.0),9,dt); S.position.z=-.14+D.s*.135+.03; }
        if(B0){ const e=is.koltuk; if(is.aktif&&e){ const f=(t*1.7)%1, sr=Math.sin(e.rot), cr=Math.cos(e.rot); B0.visible=true; B0.position.set(e.x-r.x-sr*.52,.9+f*.09,e.z-r.y-cr*.52); B0.scale.setScalar(.7+f*.8); bm.opacity=.42*(1-f); } else B0.visible=false; } }; });
    X.katman("ana",()=>{ kur1(); });
    if(mp) X.dokun(mp[0],mp[1],.98,1.4,.9,()=>{ V.dok=3; X.ses("drill"); X.kutla("yildiz",mp[0],1.0,mp[1]+.2,.7); });
  }
});
})();
