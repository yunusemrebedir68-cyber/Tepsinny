/* Tepsi · Mavi Liman (sahil şehri) – yalnızca bu şehre girildiğinde yüklenir.
   clinicEnv(A): şube kliniğinin çevresi (deniz, rıhtım, iskele, yatlar, gemi, deniz feneri, palmiyeler)
   Mavi Liman haritası js/sehir.js içindedir: ana şehirle aynı motoru, kamerayı ve etiketleri kullanır. */
(function(){
"use strict";
const R = window.TEPSI_SEHIR = window.TEPSI_SEHIR || {};

/* K50 · Sahil çizimi. Ortak sığlık, renklendirme, yuvarlak geometri ve gruplama. */
function waterTex(T){
  const c=document.createElement("canvas"); c.width=c.height=512; const x=c.getContext("2d");
  x.fillStyle="#d0eef1"; x.fillRect(0,0,512,512);
  let seed=37; const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<148;i++){
    const a=rand()*512,b=rand()*512;
    x.fillStyle=i<90?"#ffffff40":"#75cfed24";
    x.beginPath(); x.ellipse(a,b,5+rand()*20,1+rand()*5,0,0,Math.PI*2); x.fill();
    if(i<76){ x.fillStyle="#fff"; x.beginPath(); x.ellipse(a,b+1,5+rand()*12,.9+rand()*1.4,0,0,Math.PI*2); x.fill(); }
  }
  const t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; t.encoding=T.sRGBEncoding; return t;
}
function bayWater(T,scene,night,x0,x1,z0,z1){
  const W=Math.max(420,x1-x0+240),cx=(x0+x1)/2;
  const tex=waterTex(T);tex.repeat.set(W/16,28);
  // Kıyıdaki iki metrelik renk geçişlerini koru. Açık deniz sabit renkte.
  const nx=Math.ceil((x1-x0+72)/2),nz=Math.ceil((z1-z0+72)/2);
  const geo=new T.PlaneGeometry(W,420,nx+2,nz+2);
  geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position, colors=new Float32Array(pos.count*3);
  const palette=(night?["#62e3db","#218aa0","#16557d","#153a63"]:["#dcffef","#77f5dc","#2ac6d5","#158bbf"]).map(c=>new T.Color(c).convertSRGBToLinear());
  const col=new T.Color();
  for(let i=0;i<pos.count;i++){
    const ix=i%(nx+3),iz=Math.floor(i/(nx+3));
    const x=ix===0?cx-W/2:ix===nx+2?cx+W/2:x0-36+(ix-1)*(x1-x0+72)/nx;
    const z=iz===0?-210:iz===nz+2?210:z0-36+(iz-1)*(z1-z0+72)/nz;
    pos.setXYZ(i,x-cx,0,z);geo.attributes.uv.setXY(i,.5+(x-cx)/W,.5-z/420);
    const d=Math.max(0,Math.hypot(Math.max(x0-x,0,x-x1),Math.max(z0-z,0,z-z1))+.55*Math.sin(x*.84+z*.57)+.32*Math.cos(z*1.4));
    const a=d<3?0:d<11?1:2; col.copy(palette[a]).lerp(palette[a+1],Math.min(1,(d-[0,3,11][a])/[3,8,23][a]));
    col.toArray(colors,i*3);
  }
  geo.setAttribute("color",new T.BufferAttribute(colors,3));
  const sea=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,vertexColors:true,toneMapped:false}));
  sea.position.set(cx,-.32,0);sea.userData.dyn=true;scene.add(sea);
  return tex;
}
function kit(T,M){
  const cache=new Map(), saved=(id,fn)=>{if(!cache.has(id))cache.set(id,fn()); return cache.get(id);};
  function mesh(g,m,x,y,z,geometry){
    const obj=new T.Mesh(geometry,typeof m==="string"?M(m):m);
    obj.position.set(x,y,z);obj.receiveShadow=obj.castShadow=true;g.add(obj);return obj;
  }
  function block(g,m,x,y,z,w,h,d,r=0){
    const geom=saved([w,h,d,r].join("/"),()=>{
      if(!r)return new T.BoxGeometry(w,h,d);
      const geo=new T.BoxGeometry(w,h,d,3,3,3),p=geo.attributes.position,n=geo.attributes.normal;
      const radius=Math.min(r,w*.49,h*.49,d*.49),v=new T.Vector3(),core=v.clone();
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i);
        for(let [k,a] of [["x",w],["y",h],["z",d]]){
          core[k]=Math.sign(v[k])*(a/2-radius);
          v[k]=Math.sign(v[k])*Math.round(Math.abs(v[k])/a*3-.5);
        }
        v.normalize();n.setXYZ(i,v.x,v.y,v.z);v.multiplyScalar(radius).add(core);p.setXYZ(i,v.x,v.y,v.z);
      }
      return geo;
    });
    return mesh(g,m,x,y,z,geom);
  }
  function ball(g,m,x,y,z,w,h=w,d=w){
    const a=mesh(g,m,x,y,z,saved("s",()=>new T.SphereGeometry(1,10,6)));a.scale.set(w,h,d);return a;
  }
  function disc(g,m,x,y,z,r,h,b=r,n=12){
    return mesh(g,m,x,y,z,saved("c"+[r,h,b,n],()=>new T.CylinderGeometry(r,b,h,n)));
  }
  function flowers(g,x,y,z,w){
    block(g,"#d98350",x,y,z,w,.27,.42,.06);
    for(let i=0;i<4;i++){
      const xx=x+(i-1.5)*w/4;
      ball(g,i%2?"#168669":"#50b962",xx,y+.19,z,.19,.17,.2);
      ball(g,i%2?"#ff6280":"#fff0a8",xx,y+.32,z,.085);
    }
  }
  function canopy(g,x,y,z,w,d,tone){
    for(let i=0;i<9;i++){
      const m=i%2?"#fff7d8":tone, xx=x+((i+.5)/9-.5)*w;
      block(g,m,xx,y,z,w/9+.002,.08,d).rotation.x=-.2;
      block(g,m,xx,y-d*.1-.08,z-d*.48,w/9,.22,.10,.048);
    }
  }
  function umbrella(g,x,z,c,size=1){
    disc(g,"#fceac2",x,.96,z,.04,1.9);
    const pad=new T.Group(); pad.position.set(x,1.93,z);pad.scale.setScalar(size); g.add(pad);
    for(let j=0;j<10;j++){
      const geo=saved("parasol",()=>new T.CylinderGeometry(.025,1,.38,2,1,true,0,Math.PI/5));
      mesh(pad,j%2?c:"#fffcd8",0,0,0,geo).rotation.y=j*Math.PI/5;
    }
    ball(pad,"#fff6db",0,.20,0,.085);
  }
  return {mesh,block,ball,disc,flowers,canopy,umbrella};
}
// Nesneleri kendi yerel uzayında birleştir. Her tekne tek grup olarak sallanır.
// Yazılar, ışıklı camlar, tıklama alanları ve saydam malzemeler bağımsız kalır.
function batch(T,root,linear=false){
  const parts=[];let vc=0,ic=0;
  root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert();
  root.traverse(o=>{
    const m=o.material;
    if(!o.isMesh||!m.visible||m.map||m.transparent||m.vertexColors||m.isMeshBasicMaterial||m.emissive?.getHex())return;
    const g=o.geometry;
    vc+=g.attributes.position.count;ic+=g.index?g.index.count:g.attributes.position.count;parts.push(o);
  });
  if(!vc)return root;
  const positions=new Float32Array(vc*3), normals=new Float32Array(vc*3),colors=new Float32Array(vc*3),indices=vc<65535?new Uint16Array(ic):new Uint32Array(ic);
  const v=new T.Vector3(),mat=new T.Matrix4(),normal=new T.Matrix3();
  let pi=0,j=0;
  for(const o of parts){
    const {position:p,normal:n}=o.geometry.attributes,idx=o.geometry.index;
    const c=o.material.color.clone();if(!linear)c.convertSRGBToLinear();
    mat.multiplyMatrices(inv,o.matrixWorld);normal.getNormalMatrix(mat);
    for(let i=0;i<p.count;i++){
      const u=3*(pi+i);
      v.fromBufferAttribute(p,i).applyMatrix4(mat).toArray(positions,u);
      v.fromBufferAttribute(n,i).applyMatrix3(normal).normalize().toArray(normals,u);
      c.toArray(colors,u);
    }
    for(let k=0;k<(idx?idx.count:p.count);k++)indices[j++]=pi+(idx?idx.getX(k):k);
    pi+=p.count;o.parent.remove(o);
  }
  const geo=new T.BufferGeometry();
  for(const [k,a] of [["position",positions],["normal",normals],["color",colors]])geo.setAttribute(k,new T.BufferAttribute(a,3));
  geo.setIndex(new T.BufferAttribute(indices,1));
  const merged=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.015,side:T.DoubleSide}));
  merged.castShadow=merged.receiveShadow=true;root.add(merged);
  return root;
}
/* ---------- tekneler ---------- */
function yacht(T,M,len,col){ const g=new T.Group(); len=len||4.2; const W=len*.34;
  const hull=new T.Shape(); hull.moveTo(-len/2,-W/2); hull.lineTo(len*.25,-W/2); hull.quadraticCurveTo(len/2+.3,0,len*.25,W/2); hull.lineTo(-len/2,W/2); hull.closePath();
  const hg=new T.ExtrudeGeometry(hull,{depth:.55,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:2}); hg.rotateX(-Math.PI/2);
  const h=new T.Mesh(hg,M("#ffffff",{roughness:.25})); h.position.y=-.15; h.castShadow=true; g.add(h);
  const st=new T.Mesh(new T.BoxGeometry(len*.98,.08,W*1.02),M(col||"#1e3a5f",{roughness:.3})); st.position.set(-.02,.08,0); g.add(st);
  const deck=new T.Mesh(new T.BoxGeometry(len*.7,.04,W*.86),M("#c8935a",{roughness:.7})); deck.position.set(-len*.08,.46,0); g.add(deck);
  const cab=new T.Mesh(new T.BoxGeometry(len*.36,.42,W*.7),M("#f5f7f8",{roughness:.3})); cab.position.set(-len*.04,.7,0); cab.castShadow=true; g.add(cab);
  const win=new T.Mesh(new T.BoxGeometry(len*.37,.16,W*.72),M("#1f3b4d",{roughness:.1,metalness:.5})); win.position.set(-len*.04,.76,0); g.add(win);
  const fly=new T.Mesh(new T.BoxGeometry(len*.2,.05,W*.6),M("#f5f7f8")); fly.position.set(-len*.1,.95,0); g.add(fly);
  const ant=new T.Mesh(new T.CylinderGeometry(.02,.02,.5,5),M("#cfd8dc",{metalness:.6})); ant.position.set(-len*.12,1.2,0); g.add(ant);
  return g; }
function sailboat(T,M,len,sc){
  const g=new T.Group(),{disc,block,mesh}=kit(T,M);len=len||3;
  g.add(hull(T,M,len,.33*len,.40,"#fff8df",.27));
  block(g,"#d58443",-.08*len,.31,0,len*.78,.08,len*.3,.04);
  block(g,"#18697d",-.08*len,.08,0,len*.83,.1,len*.37,.04);
  disc(g,"#a76b47",0,len*.6+.31,0,.025,len*1.2,.04,7);
  const flag=new T.Shape();flag.moveTo(0,.13);flag.lineTo(-.55,.03);flag.lineTo(0,-.095);
  mesh(g,M("#ff6847",{side:T.DoubleSide}),0,len*1.2+.18,0,new T.ShapeGeometry(flag));
  for(const s of [-1,1]){
    const w=s*len*(s<0?.4:.52),h=len*(s<0?.87:1.05);
    const sh=new T.Shape(); sh.moveTo(0,0);sh.quadraticCurveTo(w*.57,-.13,w,0);sh.quadraticCurveTo(w*.61,h*.60,0,h);sh.lineTo(0,0);
    mesh(g,M(s>0?sc||"#fff9dc":"#fffdf1",{side:T.DoubleSide}),s*.05,.5,0,new T.ExtrudeGeometry(sh,{depth:.035,bevelEnabled:false,curveSegments:6}));
  }
  return g;
}
function hullShape(T,len,W,bow){ const sh=new T.Shape(); sh.moveTo(-len/2,-W/2); sh.lineTo(len*(.5-bow),-W/2); sh.quadraticCurveTo(len/2+.15,0,len*(.5-bow),W/2); sh.lineTo(-len/2,W/2); sh.closePath(); return sh; }
function hull(T,M,len,W,h,col,bow){ const g=new T.ExtrudeGeometry(hullShape(T,len,W,bow||.25),{depth:h,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2}); g.rotateX(-Math.PI/2); const m=new T.Mesh(g,M(col,{roughness:.35})); m.position.y=-.15; m.castShadow=true; return m; }
/* ahşap gulet: iki direk, kıç kamarası, yelken bağlı */
function gulet(T,M,len){ len=len||5.6; const g=new T.Group(), W=len*.3; g.add(hull(T,M,len,W,.6,"#8d5a2b",.3));
  const st=new T.Mesh(new T.BoxGeometry(len*.98,.07,W*1.02),M("#f5f5f0")); st.position.y=.12; g.add(st);
  const dk=new T.Mesh(new T.BoxGeometry(len*.88,.05,W*.9),M("#d7a86e",{roughness:.7})); dk.position.y=.47; g.add(dk);
  const cab=new T.Mesh(new T.BoxGeometry(len*.3,.4,W*.72),M("#a0703f",{roughness:.6})); cab.position.set(-len*.22,.7,0); cab.castShadow=true; g.add(cab);
  const aw=new T.Mesh(new T.BoxGeometry(len*.34,.04,W*.95),M("#f5f5f0")); aw.position.set(-len*.22,1.15,0); g.add(aw);
  [[len*.12,1.9],[-len*.02,1.5]].forEach(([x,hm])=>{ const m=new T.Mesh(new T.CylinderGeometry(.04,.05,hm*1.2,6),M("#6d4c41")); m.position.set(x,.5+hm*.6,0); g.add(m);
    const furl=new T.Mesh(new T.CylinderGeometry(.06,.06,hm*.55,6),M("#f5f5f0")); furl.rotation.z=Math.PI/2; furl.position.set(x-hm*.25,.95,0); g.add(furl); });
  return g; }
/* sürat teknesi */
function speedboat(T,M,len,col){ len=len||3.4; const g=new T.Group(), W=len*.36; g.add(hull(T,M,len,W,.35,col||"#e53935",.4));
  const dk=new T.Mesh(new T.BoxGeometry(len*.55,.04,W*.8),M("#f5f5f0")); dk.position.set(-len*.12,.27,0); g.add(dk);
  const ws=new T.Mesh(new T.BoxGeometry(.06,.22,W*.7),M("#9fd3ea",{roughness:.1,metalness:.3,transparent:true,opacity:.7})); ws.position.set(len*.08,.4,0); ws.rotation.z=.5; g.add(ws);
  const seat=new T.Mesh(new T.BoxGeometry(.4,.2,W*.6),M("#263238")); seat.position.set(-len*.22,.38,0); g.add(seat);
  const mot=new T.Mesh(new T.BoxGeometry(.25,.4,.25),M("#212121")); mot.position.set(-len*.53,.25,0); g.add(mot); return g; }
/* balıkçı kayığı: mavi-beyaz, küçük kamara */
function fishing(T,M,len){ len=len||3.2; const g=new T.Group(), W=len*.38; g.add(hull(T,M,len,W,.45,"#f5f5f0",.3));
  const st=new T.Mesh(new T.BoxGeometry(len*.97,.12,W*1.02),M("#1e88e5")); st.position.y=.02; g.add(st);
  const cab=new T.Mesh(new T.BoxGeometry(.6,.55,W*.6),M("#f5f5f0")); cab.position.set(-len*.05,.6,0); cab.castShadow=true; g.add(cab);
  const rf=new T.Mesh(new T.BoxGeometry(.7,.06,W*.7),M("#c62828")); rf.position.set(-len*.05,.9,0); g.add(rf);
  const net=new T.Mesh(new T.SphereGeometry(.25,8,6),M("#ffb300",{roughness:.9})); net.scale.y=.5; net.position.set(-len*.32,.38,0); g.add(net); return g; }
/* katamaran: iki gövde, güverte, yelken */
function catamaran(T,M,len,col){ len=len||4.2; const g=new T.Group(), Wd=len*.5;
  [-1,1].forEach(sd=>{ const h=hull(T,M,len,len*.13,.35,"#ffffff",.35); h.position.z=sd*Wd*.38; g.add(h); });
  const dk=new T.Mesh(new T.BoxGeometry(len*.6,.12,Wd*.9),M("#f5f5f0")); dk.position.set(-len*.05,.35,0); dk.castShadow=true; g.add(dk);
  const cab=new T.Mesh(new T.BoxGeometry(len*.3,.35,Wd*.6),M("#eceff1")); cab.position.set(-len*.1,.58,0); g.add(cab);
  const wn=new T.Mesh(new T.BoxGeometry(len*.31,.12,Wd*.62),M("#263238",{roughness:.1,metalness:.4})); wn.position.set(-len*.1,.64,0); g.add(wn);
  const mast=new T.Mesh(new T.CylinderGeometry(.04,.04,len*1.1,6),M("#cfd8dc",{metalness:.5})); mast.position.set(0,.4+len*.55,0); g.add(mast);
  const sh=new T.Shape(); sh.moveTo(0,0); sh.lineTo(-len*.45,0); sh.lineTo(0,len*.95); sh.closePath(); const sail=new T.Mesh(new T.ShapeGeometry(sh),M(col||"#ffffff",{side:T.DoubleSide,roughness:.6})); sail.position.set(-.03,.6,0); g.add(sail); return g; }
function cruiseShip(T,M,glow){ const g=new T.Group(); const L=26, Wd=4.6;
  const hull=new T.Mesh(new T.BoxGeometry(L,2.2,Wd),M("#ffffff",{roughness:.35})); hull.position.y=.6; hull.castShadow=true; g.add(hull);
  const bow=new T.Mesh(new T.CylinderGeometry(Wd/2,Wd/2,2.2,3,1,false,0,Math.PI),M("#ffffff",{roughness:.35})); bow.rotation.y=Math.PI/2; bow.scale.set(1.6,1,1); bow.position.set(L/2,.6,0); g.add(bow);
  const belt=new T.Mesh(new T.BoxGeometry(L+.05,.4,Wd+.05),M("#1e3a5f")); belt.position.y=-.3; g.add(belt);
  for(let k=0;k<3;k++){ const dk=new T.Mesh(new T.BoxGeometry(L*(.82-k*.13),.85,Wd*(.92-k*.07)),M("#f7f9fa",{roughness:.3})); dk.position.set(-k*.8,2.1+k*.85,0); dk.castShadow=true; g.add(dk);
    const wn=new T.Mesh(new T.BoxGeometry(L*(.82-k*.13)+.02,.28,Wd*(.92-k*.07)+.02),glow? glow("#ffe9a8",1.4) : M("#25475e",{roughness:.15,metalness:.4})); wn.position.set(-k*.8,2.15+k*.85,0); g.add(wn); }
  const fun=new T.Mesh(new T.CylinderGeometry(.75,.9,2.2,14),M("#e53935",{roughness:.4})); fun.position.set(-6,5.6,0); g.add(fun);
  const top=new T.Mesh(new T.CylinderGeometry(.77,.77,.4,14),M("#1e3a5f")); top.position.set(-6,6.8,0); g.add(top);
  const pool=new T.Mesh(new T.BoxGeometry(3,.05,1.6),M("#4fc3f7",{roughness:.1})); pool.position.set(4,4.7,0); g.add(pool);
  for(let k=0;k<12;k++){ const lb=new T.Mesh(new T.BoxGeometry(.25,.35,.1),M(k%2?"#ff7043":"#ffffff")); lb.position.set(-L/2+2+k*1.9,1.2,Wd/2+.06); g.add(lb); }
  return g; }
function lighthouse(T,M,glow,night){
  const g=new T.Group(),{disc,mesh,ball,block}=kit(T,M);
  const navy="#205371",white="#fff6db",coral="#ff644d";
  disc(g,"#e3cb9f",0,.06,0,2.52,.95,3.16,18);
  disc(g,"#8ec95b",0,.51,0,2.4,.28,2.59,18);
  for(let k=0;k<16;k++){
    const a=k*Math.PI/8,r=2.8+Math.sin(a*7)*.34,p=Math.sin(a*3);
    ball(g,["#8f9d9f","#a3b9b9","#b9c9c0"][k%3],Math.cos(a)*r,.02+p*.23,Math.sin(a)*r,.66,.51,.78);
    if(k%2===0)ball(g,k%4?"#56a950":"#279579",Math.cos(a)*1.95,.87,Math.sin(a)*1.95,.52,.49+p*.22,.55);
  }
  for(let i=0;i<6;i++){
    const r=1.33-.12*i;
    disc(g,i%2?coral:white,0,1.12+i,0,r-.12,1,r,20);
    if(!(i%2))block(g,navy,0,1.21+i,-r+.04,.37,i?.5:1,.15,.06);
  }
  disc(g,navy,0,6.69,0,1.11,.28,.81,24);disc(g,white,0,6.88,0,1.16,.10,1.16,24);
  const rim=mesh(g,navy,0,7.41,0,new T.TorusGeometry(1.04,.047,5,24));rim.rotation.x=Math.PI/2;
  for(let i=0;i<12;i++){ const a=i*Math.PI/6;disc(g,navy,Math.cos(a)*1.04,7.16,Math.sin(a)*1.04,.029,.54,.029,5); }
  disc(g,navy,0,7.11,0,.66,.42,.66);
  disc(g,glow("#ffdc74",night?1.8:.5),0,7.82,0,.57,1,.57);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;disc(g,navy,Math.cos(a)*.59,7.82,Math.sin(a)*.59,.042,1.06,.042,6);}
  disc(g,navy,0,8.36,0,.82,.13,.82,18);disc(g,coral,0,8.74,0,.11,.68,.8,18);
  ball(g,"#ffbf51",0,9.07,0,.16);disc(g,navy,0,9.5,0,.026,.93);
  block(g,coral,.43,9.73,0,.86,.42,.055);
  return g;
}
function gull(T,M){ const g=new T.Group(); const wm=M("#ffffff",{side:T.DoubleSide,roughness:.6});
  const body=new T.Mesh(new T.SphereGeometry(.12,8,6),wm); body.scale.set(1.8,.8,.8); g.add(body);
  const wl=new T.Mesh(new T.PlaneGeometry(.5,.18),wm), wr=wl.clone(); wl.position.set(0,0,.25); wr.position.set(0,0,-.25); wl.rotation.x=-Math.PI/2; wr.rotation.x=-Math.PI/2; g.add(wl,wr);
  g.userData.w=[wl,wr]; return g; }
/* sahil evi: beyaz duvar, mavi panjur, kiremit çatı, balkon */
function coastHouse(T,M,w,d,h,opt={}){
  const g=new T.Group(),{block,flowers,canopy,disc}=kit(T,M);
  const sh=opt.shutter||"#13878f",cream=opt.wall||"#fff3d6",roof=opt.roof||"#ee8361";
  block(g,cream,w/2,h/2,d/2,w,h,d,.17);
  block(g,"#eee0bc",w/2,.20,d/2,w+.08,.4,d+.08,.11);
  block(g,"#fcb16e",w/2,h-.07,d/2,w+.24,.19,d+.24,.085);
  for(const side of [-1,1]){
    const tilt=Math.atan2(1.26,d/2+.3),half=Math.hypot(1.26,d/2+.3);
    block(g,roof,w/2,h+.63,d/2+side*(d/4+.15),w+.57,.24,half+.08,.09).rotation.x=side*tilt;
    for(let k=0;k<8;k++)block(g,"#f7905f",(w+.46)*k/7-.23,h+.735,d/2+side*(d/4+.15),.081,.06,half).rotation.x=side*tilt;
  }
  block(g,"#e1794d",w/2,h+1.31,d/2,w+.57,.21,.28,.09);
  block(g,"#ffe5bd",w*.79,h+1.01,d*.28,.56,1.38,.6);
  block(g,roof,w*.79,h+1.75,d*.28,.73,.14,.77);
  for(const side of [0,1]){
    const f=new T.Group();g.add(f);f.position.set(side?w:0,0,d);f.rotation.y=side?Math.PI/2:0;
    const n=side?d:w;
    for(let k=0;k<Math.floor(h/1.85);k++){
      const y=1.18+k*2;
      for(const x of [n*.26,n*.74]){
        block(f,sh,x,y,.035,1.16,1.37,.11,.045);
        block(f,opt.night?M("#ffbd58",{emissive:"#ffbc4b",emissiveIntensity:.65}):"#81cbe1",x,y,.11,.81,1.15,.071);
        block(f,cream,x,y,.17,.055,1.16,.048);
        block(f,cream,x,y+.24,.17,.86,.055,.048);
        if(k===1&&!side)flowers(f,x,y-.56,.29,1.38);
      }
    }
  }
  block(g,sh,w/2,.85,d+.08,.97,1.7,.15,.06);
  if(h>4) canopy(g,w/2,2,d+.35,w*.8,.83,sh);
  return g;
}
/* ==================== 1) şube kliniğinin çevresi ==================== */
R.liman = R.liman || {};
R.liman.title = "Mavi Liman";
R.liman.coast = true;
R.liman.floors = {reception:"#eef3f7",op1:"#e3f2f8",op2:"#e0f0f6",steri:"#f1f6f9",xray:"#e9eef7",lab:"#f6efe3",endo:"#e2eef8",perio:"#eef6f1",surgery:"#f7ece9",implant:"#ede9f6",academy:"#eef4ea"};
/* ==================== kıyı dolgu arazisi ve liman tesisleri ==================== */
function facilityKit(A,FZ,Z0){
  const {T,scene,M,mk,GEO,tree,lamp,bench,night,B,Cy,Sp}=A; const glow=A.GLOW, dyn=o=>{ o.userData.dyn=true; return o; };
  const x0=FZ.x0, x1=FZ.x1, z0=FZ.z0, z1=FZ.z1, ZD=z1-z0, RS=Math.min(4.6,(ZD-.6)/3), ZE=z0-1.6;   /* ZE: dolgunun denize bakan kenarı */
  /* dolgu platformu (denizin üstü) + taş kaplama zemin */
  const pave=A.TM(A.texPave(),(x1-x0+2)/1.4,(z1-ZE)/1.4,{roughness:.92,color:new T.Color(night?"#a9a398":"#e9e3d6")});
  if(Z0>ZE) mk(GEO.box,M("#cfc6b5",{roughness:.95}),x1-x0+2,.62,Z0-ZE,(x0+x1)/2,-.31,(ZE+Z0)/2,null,false);
  mk(GEO.box,pave,x1-x0+2,.05,z1-ZE,(x0+x1)/2,.02,(ZE+z1)/2,null,false);
  const path=M(night?"#c2b8a6":"#d7ccb8",{roughness:.95});
  [5.75,11.75].forEach(xx=>mk(GEO.box,path,.7,.06,z1-ZE,x0+xx,.03,(ZE+z1)/2,null,false));
  [1,2].forEach(r=>mk(GEO.box,path,x1-x0,.06,.5,(x0+x1)/2,.03,z0+.3+r*RS-.25,null,false));
  /* dalgakıran taşları (kenarlarda) */
  const rock=M("#9e9a92",{roughness:1}), rock2=M("#8a857c",{roughness:1}); let rs=7;
  const rnd=()=>{ rs=(rs*9301+49297)%233280; return rs/233280; };
  const riprap=(ax,az,bx,bz)=>{ const L=Math.hypot(bx-ax,bz-az), n=Math.ceil(L/.9); for(let k=0;k<=n;k++){ const t=k/n, s2=.45+rnd()*.35;
    const r=mk(GEO.box,rnd()<.5?rock:rock2,s2*1.3,s2,s2,ax+(bx-ax)*t+(rnd()-.5)*.3,-.25,az+(bz-az)*t+(rnd()-.5)*.3,null,false); r.rotation.set(rnd(),rnd()*3,rnd()); } };
  if(Z0>ZE){ riprap(x0-1.2,ZE-.3,x1+1.2,ZE-.3); riprap(x0-1.3,ZE,x0-1.3,Z0-.2); riprap(x1+1.3,ZE,x1+1.3,Z0-.2); }
  /* korkuluk ve fenerler */
  const rail=M("#ffffff",{roughness:.4});
  for(let x=x0-.8;x<=x1+.8;x+=1.6) mk(GEO.box,rail,.08,.8,.08,x,.4,ZE+.25);
  mk(GEO.box,rail,x1-x0+1.6,.06,.06,(x0+x1)/2,.82,ZE+.25);
  for(let x=x0+2;x<x1;x+=6) lamp(scene,x,ZE+.7);
  /* süs meydanı (boş köşe): çapa heykeli, fıskiye, palmiyeler */
  const PXc=x0+.5+2*6+2.5, PZc=z0+.5+2*RS+2;
  if(PZc+2<z1+.3){ mk(GEO.cyl,M("#e0d8c8"),1.5,.35,1.5,PXc,.17,PZc); mk(GEO.cyl,M("#4fc3f7",{roughness:.1,metalness:.2}),1.3,.06,1.3,PXc,.36,PZc);
    const an=new T.Group(); an.position.set(PXc,.4,PZc); scene.add(an); const st=M("#37474f",{metalness:.6,roughness:.35});
    mk(GEO.box,st,.16,1.9,.16,0,.95,0,an); mk(GEO.box,st,.8,.14,.14,0,1.65,0,an);
    const ring=new T.Mesh(new T.TorusGeometry(.2,.05,8,16),st); ring.position.set(0,2.0,0); an.add(ring);
    const arc=new T.Mesh(new T.TorusGeometry(.65,.08,8,20,Math.PI),st); arc.rotation.z=Math.PI; arc.position.set(0,.55,0); an.add(arc);
    [-1,1].forEach(sg=>{ const f=mk(GEO.cone,st,.18,.3,.18,sg*.65,.62,0,an); f.rotation.z=sg*.6; });
    tree(scene,PXc-2,PZc-1.5,.9,"palmiye"); tree(scene,PXc+2,PZc+1.3,.85,"palmiye"); if(bench){ bench(scene,PXc-2,PZc+1.4,0); bench(scene,PXc+2.1,PZc-1.4,Math.PI); } }
  const ticks=[]; A.onTick((dt,now)=>ticks.forEach(f=>f(dt,now)));
  /* görüntüleme binası: zemin, arka ve yan duvar, çatı, şeffaf cam ön cephe (içerisi görünür) */
  /* görüntüleme binası: kliniğin odaları gibi üstü açık (içerisi kuşbakışı görünür); arka ve yan duvar, alçak cam ön cephe */
  const room=(g,xa,xb,za,zb,hh,floorC,acc)=>{ const w=xb-xa, d=zb-za, cx=(xa+xb)/2, cz=(za+zb)/2, wh=1.25;
    B(g,w,.06,d,floorC,cx,0,cz); B(g,w,wh,.12,white,cx,0,za); B(g,.12,wh,d,white,xa,0,cz); B(g,.12,wh,d,white,xb,0,cz);
    B(g,w+.12,.12,.16,acc,cx,wh,za); B(g,.16,.12,d,acc,xa,wh,cz); B(g,.16,.12,d,acc,xb,wh,cz);
    const gl=M("#bfe9f7",{transparent:true,opacity:.22,roughness:.05,metalness:.1}); gl.depthWrite=false; B(g,w-.9,.55,.04,gl,cx+.45,0,zb); B(g,w-.9,.06,.08,"#cfd8dc",cx+.45,.55,zb);
    B(g,.06,.62,.06,"#cfd8dc",xa+.9,0,zb); B(g,.9,.04,.6,acc,xa+.45,0,zb+.4);
    if(night){ const lg=glow("#fff3c4",.5); B(g,w-.4,.03,.12,lg,cx,wh-.05,za+.12); } };
  const upper=(g,xa,xb,za,zb,hh,acc)=>{ for(let k=0;k<2;k++) B(g,.55,.4,.5,"#cfd8dc",xa+.6+k*.8,1.25,za-.05); Cy(g,.05,.5,"#90a4ae",xb-.5,1.25,za); };
  /* sırtüstü yatan hasta (masa/yatak üstünde düz) */
  const lieFlat=(par,x,y,z,dir,seed)=>{ if(!A.person) return; try{ const hd=new T.Group(); hd.position.set(x,y,z); hd.rotation.y=dir; par.add(hd); const p=A.person(hd,0,0,0,"patient",seed); p.rotation.x=-Math.PI/2; }catch(e){} };
  const tech=(g,x,z,rot,seed)=>{ if(!A.person) return; try{ const p=A.person(g,x,z,rot,"tech",seed); const c=p.userData.char; if(c) ticks.push((dt,now)=>{ c.g.rotation.y=Math.sin(now/1700+seed)*.25; }); }catch(e){} };
  const waiters=(g,st,xr)=>{ const n=Math.min(3,(st&&st.n)||0); if(!A.person) return; for(let i=0;i<n;i++){ try{ A.person(g,xr-.3-i*.55,3.7,Math.PI*.9,i%2?"tourist":"patient",50+i*7); }catch(e){} } };
  const lbl=(g,t,bg,x,y,z,sc)=>{ if(!A.label) return; try{ const sp=A.label(t,bg,"#ffffff"); if(sp){ sp.position.set(g.position.x+x,y,g.position.z+z); sp.scale.multiplyScalar(sc||.62); scene.add(sp); } }catch(e){} };
  const glass=M("#8fd0ea",{roughness:.08,metalness:.4}), white=M("#fbfbfd",{roughness:.6}), navy=M("#1e3a5f",{roughness:.6});
  const win=(g,w,h,x,y,z)=>B(g,w,h,.04,night? glow("#ffe9a8",.9) : glass,x,y,z);
  const turbine=(g,x,z,h)=>{ Cy(g,.42,.9,"#fdd835",x,-.7,z); Cy(g,.13,h,"#f5f7f8",x,.2,z); B(g,.34,.3,.7,"#f5f7f8",x,h+.1,z-.1);
    const hub=new T.Group(); hub.position.set(x,h+.25,z+.3); dyn(hub); g.add(hub); Sp(hub,.12,"#ffffff",0,0,0);
    for(let k=0;k<3;k++){ const pv=new T.Group(); pv.rotation.z=k*Math.PI*2/3; hub.add(pv); B(pv,.12,1.9,.04,"#ffffff",0,.05,0); }
    ticks.push(dt=>{ hub.rotation.z+=dt*1.6; }); };
  const boatAt=(g,obj,x,z,rot)=>{ obj.position.set(x,-.05,z); obj.rotation.y=rot||0; dyn(obj); g.add(obj); const p=Math.random()*6; ticks.push((dt,now)=>{ obj.position.y=-.05+Math.sin(now/900+p)*.05; obj.rotation.z=Math.sin(now/1100+p)*.03; }); };
  const M2={
    iskele(g,lv){ const plank=M("#a77b4f",{roughness:.8}), pile=M("#6d4c41",{roughness:.9});
      B(g,1.6,.12,10,plank,2.5,0,-1.2); for(let k=0;k<5;k++){ Cy(g,.12,1.3,pile,1.75,-.9,-6+k*2); Cy(g,.12,1.3,pile,3.25,-.9,-6+k*2); }
      [-3.6,-6.2].forEach(z=>{ B(g,4.6,.1,.9,plank,2.5,-.02,z); });
      const kinds=[(L)=>yacht(T,M,L,"#1e3a5f"),(L)=>sailboat(T,M,Math.min(3.4,L),"#ffffff"),(L)=>catamaran(T,M,Math.min(4.2,L),"#80deea"),(L)=>speedboat(T,M,Math.min(3.4,L),"#e53935")];
      [[.4,-5],[4.6,-5],[.4,-7.8],[4.6,-7.8]].slice(0,1+lv).forEach(([x,z],i)=>boatAt(g,kinds[i%kinds.length](3.6),x,z,Math.PI/2));
      B(g,1.6,1.1,1.2,white,4.1,0,2.9); B(g,1.8,.12,1.4,navy,4.1,1.1,2.9); win(g,1.2,.45,4.1,.45,3.52);
      lbl(g,"⛵ YAT İSKELESİ","#1e3a5f",2.5,2.2,3.0); },
    ruzgar(g,lv){ const n=Math.min(3,lv+1); for(let k=0;k<n;k++) turbine(g,.6+k*2.1,-6.5-(k%2)*2.4,4.6+k*.4);
      B(g,2.8,1.0,1.4,"#eceff1",2.2,0,2.6); B(g,2.9,.1,1.5,"#b0bec5",2.2,1.0,2.6); B(g,2.8,.18,.04,"#26a69a",2.2,.7,3.32);
      [3.9,4.5].forEach(x=>B(g,.45,.7,.6,"#90a4ae",x,0,1.2)); B(g,.12,.12,6,"#455a64",1.2,.02,-2.0);
      lbl(g,"🌬️ RÜZGÂR SANTRALİ","#00897b",2.2,2.0,2.8); },
    desal(g,lv){ B(g,3.8,1.3,1.6,white,2.0,0,2.9); B(g,3.9,.12,1.7,"#e0e0e0",2.0,1.3,2.9); B(g,3.8,.22,.04,"#0288d1",2.0,.95,3.72);
      for(let k=0;k<1+lv;k++){ const x=.7+k*1.25; Cy(g,.48,1.7,"#e3f2fd",x,0,.9); Sp(g,.48,"#bbdefb",x,1.7,.9).scale.multiply(new T.Vector3(1,.3,1)); }
      B(g,.14,.14,6.5,"#90a4ae",4.6,.05,-2.2); B(g,.6,.6,.6,"#78909c",4.6,0,.6);
      lbl(g,"💧 DENİZ SUYU ARITMA","#0277bd",2.0,2.1,3.0); },
    /* görüntüleme merkezleri: ön cephe cam, içeride cihaz, tekniker ve çekimdeki hasta görünür */
    usg(g,lv,st){ const hh=1.75; room(g,.3,4.4,.5,3.1,hh,"#e0f2f1","#26a69a");
      B(g,1.5,.42,.62,"#eceff1",1.45,0,1.6); B(g,1.5,.1,.62,"#4db6ac",1.45,.42,1.6);
      lieFlat(g,.9,.64,1.6,-Math.PI/2,11);
      B(g,.42,.75,.42,"#cfd8dc",2.55,0,1.25); const scr=B(g,.5,.36,.04,"#263238",2.55,.95,1.25); scr.rotation.x=-.25;
      const fan=new T.Mesh(new T.CircleGeometry(.15,16,Math.PI/2-.55,1.1),glow("#b0bec5",.9)); fan.position.set(2.55,1.0,1.28); fan.rotation.x=-.25; g.add(fan);
      ticks.push((dt,now)=>{ fan.scale.setScalar(.85+.15*Math.abs(Math.sin(now/300))); });
      tech(g,2.5,2.05,-2.3,21); waiters(g,st,4.4);
      if(lv>=2) upper(g,.3,4.4,.5,3.1,hh,"#26a69a"); if(lv>=3) B(g,1.1,1.3,1.4,white,4.6,0,1.3);
      lbl(g,"🔊 ULTRASON (USG)","#00897b",2.35,2.05,.5); },
    cbctm(g,lv,st){ const hh=1.85; room(g,.3,4.6,.5,3.1,hh,"#e8eaf6","#5c6bc0");
      Cy(g,.16,1.7,"#eceff1",1.5,0,.95); B(g,.5,.2,.5,"#eceff1",1.5,1.45,1.2);
      const arm=new T.Group(); arm.position.set(1.5,1.12,1.55); dyn(arm); g.add(arm); B(arm,.18,.42,.18,"#5c6bc0",-.36,-.1,0); B(arm,.22,.3,.22,"#eceff1",.36,-.05,0); B(arm,.8,.08,.12,"#eceff1",0,.18,0);
      ticks.push(dt=>{ arm.rotation.y+=dt*1.2; });
      if(A.person){ try{ A.person(g,1.5,1.55,Math.PI,"patient",31); }catch(e){} }
      B(g,.08,1.1,1.2,M("#90caf9",{transparent:true,opacity:.35,roughness:.1}),2.8,0,1.4); B(g,.08,1.1,.5,"#eceff1",2.8,0,.75);
      B(g,.9,.62,.5,"#b0bec5",3.6,0,1.0); const m1=B(g,.36,.26,.03,night?glow("#7986cb",1.1):M("#3949ab",{roughness:.3}),3.45,.75,1.27); const m2=B(g,.36,.26,.03,night?glow("#7986cb",1.1):M("#1e88e5",{roughness:.3}),3.85,.75,1.27);
      tech(g,3.65,1.75,Math.PI,22); waiters(g,st,4.6);
      
      if(lv>=2) upper(g,.3,4.6,.5,3.1,hh,"#5c6bc0"); if(lv>=3){ const ring=new T.Mesh(new T.TorusGeometry(.32,.08,10,26),M("#5c6bc0",{roughness:.3})); ring.position.set(4.95,1.0,3.3); g.add(ring); B(g,.1,.65,.1,"#90a4ae",4.95,0,3.3); }
      lbl(g,"🖥️ DENTAL TOMOGRAFİ (CBCT)","#3949ab",2.45,2.05,.5); },
    mr(g,lv,st){ const hh=2.0; room(g,.2,4.8,.4,3.2,hh,"#e3f2fd","#1565c0");
      const dn=new T.Mesh(new T.TorusGeometry(.5,.3,14,30),M("#f5f7fa",{roughness:.25})); dn.position.set(1.0,.95,1.5); dn.rotation.y=Math.PI/2; dn.castShadow=true; g.add(dn);
      B(g,.62,1.6,1.6,"#f5f7fa",.7,0,1.5); const bore=new T.Mesh(new T.CircleGeometry(.36,24),night?glow("#64b5f6",1.2):M("#0d47a1",{roughness:.3})); bore.position.set(1.02,.95,1.5); bore.rotation.y=Math.PI/2; g.add(bore);
      B(g,1.5,.5,.5,"#cfd8dc",2.0,0,1.5); const tb=new T.Group(); tb.position.set(2.0,.55,1.5); dyn(tb); g.add(tb); B(tb,1.5,.08,.42,"#e3f2fd",0,0,0);
      lieFlat(tb,.55,.2,0,Math.PI/2,41);
      ticks.push((dt,now)=>{ tb.position.x=2.0-(.5+.5*Math.sin(now/2600))*.75; });
      B(g,.08,1.25,2.7,"#eceff1",3.3,0,1.75); B(g,.06,.6,1.2,M("#90caf9",{transparent:true,opacity:.4,roughness:.1}),3.3,.9,1.5);
      B(g,.9,.62,.5,"#b0bec5",4.05,0,1.1); [3.85,4.25].forEach((x,i)=>B(g,.36,.26,.03,night?glow("#64b5f6",1.1):M(i?"#263238":"#1565c0",{roughness:.3}),x,.75,1.37));
      tech(g,4.1,1.9,Math.PI,23); waiters(g,st,4.8);
      Cy(g,.1,1.0,"#b0bec5",4.5,1.25,.45); Sp(g,.14,"#90a4ae",4.5,2.25,.45);
      B(g,.3,.3,.03,"#fdd835",3.22,.85,2.6);
      if(lv>=2) upper(g,.2,4.8,.4,3.2,hh,"#1565c0");
      lbl(g,"🧲 MR MERKEZİ","#1565c0",2.5,2.05,.4); },
    yatkulup(g,lv){ const hh=1.2*(2+lv); B(g,2.6,hh,2.0,white,1.5,0,1.4); B(g,2.8,.15,2.2,navy,1.5,hh,1.4);
      for(let y=.45;y<hh-.3;y+=1.2){ B(g,2.7,.08,.5,"#ffffff",1.5,y-.15,2.6); B(g,2.7,.05,.04,navy,1.5,y+.35,2.85); win(g,2.2,.6,1.5,y,2.42); }
      const sl=new T.Mesh(new T.ConeGeometry(.9,1.4,3),M("#ffffff",{roughness:.5})); sl.position.set(1.5,hh+.85,1.4); sl.scale.set(.25,1,1); g.add(sl);
      B(g,1.6,.05,1.4,M("#29b6f6",{roughness:.1,metalness:.2}),3.9,.05,2.6); B(g,1.8,.08,1.6,"#eceff1",3.9,0,2.6);
      [["#e30a17",3.3],["#1e3a5f",3.9],["#fdd835",4.5]].forEach(([c,x])=>{ Cy(g,.03,2.1,"#eceff1",x,0,1.1); B(g,.5,.32,.02,c,x+.27,1.7,1.1); });
      lbl(g,"⚓ YAT KULÜBÜ","#1e3a5f",1.5,hh+.4,2.6,.66); },
    helipad(g,lv){ Cy(g,1.75,.3,"#78909c",2.0,0,2.0); const ry=new T.Mesh(new T.TorusGeometry(1.35,.05,6,40),M("#fdd835")); ry.rotation.x=Math.PI/2; ry.position.set(2.0,.32,2.0); g.add(ry);
      B(g,.16,.02,1.0,"#ffffff",1.65,.3,2.0); B(g,.16,.02,1.0,"#ffffff",2.35,.3,2.0); B(g,.7,.02,.16,"#ffffff",2.0,.3,2.0);
      B(g,1.0,1.1,2.4,"#fafafa",4.4,0,2.0); B(g,1.02,.2,2.42,"#d32f2f",4.4,.75,2.0); B(g,.08,.4,.12,"#d32f2f",4.92,.4,1.6); B(g,.08,.12,.4,"#d32f2f",4.92,.54,1.6);
      if(lv>=1){ const h=new T.Group(); h.position.set(2.0,.34,2.0); g.add(h); const rd=M("#d32f2f",{roughness:.4});
        Sp(h,.3,rd,0,.42,0).scale.multiply(new T.Vector3(1,.8,1.5)); B(h,.07,.07,1.2,rd,0,.45,-.95); B(h,.04,.34,.22,rd,0,.45,-1.5); win(h,.34,.18,0,.42,.43);
        [-.32,.32].forEach(x=>B(h,.05,.05,1.1,"#37474f",x,.02,0)); const rot=new T.Group(); rot.position.set(0,.72,0); dyn(rot); h.add(rot);
        B(rot,2.2,.03,.1,"#263238",0,0,0); B(rot,.1,.03,2.2,"#263238",0,0,0); Cy(h,.04,.14,"#263238",0,.6,0); ticks.push(dt=>{ rot.rotation.y+=dt*(lv>=3?9:5); }); }
      if(lv>=2){ B(g,.7,.6,1.3,"#ffffff",.55,0,.9); B(g,.72,.12,1.32,"#d32f2f",.55,.35,.9); }
      if(lv>=3){ B(g,.7,.6,1.3,"#ffffff",.55,0,2.6); B(g,.72,.12,1.32,"#d32f2f",.55,.35,2.6); }
      lbl(g,"🚁 ACİL · HELİKOPTER","#c62828",2.0,2.4,2.2,.6); }
  };
  const ART={otopark:"iskele",enerji:"ruzgar",su:"desal",turizm:"yatkulup",ambulans:"helipad",usg:"usg",cbctm:"cbctm",mr:"mr"};
  return { model(g,id,lv,st){ const f=M2[ART[id]]; if(!f) return false; f(g,lv,st); return true; } };
}

R.liman.clinicEnv = function(A){
  const {T,scene,W,D,M,mk,GEO,tree,lamp,bench,night,mob,G}=A;
  const glow=A.GLOW, dyn=o=>{ o.userData.dyn=true; return o; };
  const MAR=A.marina||0, X0=-8, Z0=MAR>0? MAR : -7, X1=W+34, Z1=D+34;   /* kara: sol ve arka deniz; MAR>0 ise binanın arka bölümü deniz üstünde */
  const inPlot=x=>MAR>0 && x>-1.6 && x<W+1.6;
  const FZ=A.facZone||null, inZ=(x,pad)=>!!FZ && x>FZ.x0-(pad||1.5) && x<FZ.x1+(pad||1.5);   /* kıyı dolgu (tesis) alanı */
  /* deniz */
  const wt=bayWater(T,scene,night,X0,X1,Z0,Z1);
  A.onTick((dt)=>{ wt.offset.x+=dt*.012; wt.offset.y+=dt*.006; });
  /* kara: açık renk taş ve kum */
  const sand=A.TM(A.texPave(),(X1-X0)/1.6,(Z1-Z0)/1.6,{roughness:.95,color:new T.Color(night?"#b9ad97":"#f3e7cd")});
  const land=mk(GEO.box,sand,X1-X0,.4,Z1-Z0,(X0+X1)/2,-.2,(Z0+Z1)/2,null,false); land.receiveShadow=true;
  /* rıhtım yolu: caddenin sol ucu denize uzanan taş rıhtıma dönüşür */
  const QX0=-36, quay=A.TM(A.texPave(),(X0-QX0)/1.4,4,{roughness:.9,color:new T.Color(night?"#a9a69f":"#e2ddd2")});
  mk(GEO.box,quay,X0-QX0,.4,7.2,(QX0+X0)/2,-.2,D+4,null,false);
  /* rıhtım ve kıyı duvarı + korkuluk */
  const stone=M("#c9bfae",{roughness:.95}), rail=M("#ffffff",{roughness:.4}), post=M("#eceff1",{roughness:.4});
  const wall=(x,z,w,d)=>mk(GEO.box,stone,w,.7,d,x,-.32,z,null,false);
  wall(X0-.15,(Z0+D+.4)/2,.3,D+.4-Z0); wall(X0-.15,(D+7.6+Z1)/2,.3,Z1-D-7.6); wall((X0+X1)/2,Z0-.15,X1-X0,.3);
  wall((QX0+X0)/2,D+.25,X0-QX0,.3); wall((QX0+X0)/2,D+7.75,X0-QX0,.3); wall(QX0-.15,D+4,.3,7.2);
  const fence=(x0,z0,x1,z1)=>{ const L=Math.hypot(x1-x0,z1-z0), n=Math.max(1,Math.floor(L/1.6)); for(let k=0;k<=n;k++){ const t=k/n; mk(GEO.box,post,.08,.8,.08,x0+(x1-x0)*t,.4,z0+(z1-z0)*t); }
    const r=mk(GEO.box,rail,L,.06,.06,(x0+x1)/2,.82,(z0+z1)/2); r.rotation.y=-Math.atan2(z1-z0,x1-x0); };
  fence(X0+.1,Z0+.2,X0+.1,D-.2); if(MAR>0){ fence(X0+.2,Z0+.1,-1.8,Z0+.1); if(FZ){ fence(W+1.8,Z0+.1,FZ.x0-1.6,Z0+.1); fence(FZ.x1+1.6,Z0+.1,X1-4,Z0+.1); } else fence(W+1.8,Z0+.1,X1-4,Z0+.1); } else fence(X0+.2,Z0+.1,X1-4,Z0+.1);
  /* ahşap sahil yolu */
  const wood=M("#b98a5a",{roughness:.75});
  mk(GEO.box,wood,2.2,.06,D-Z0,X0+1.3,.03,(Z0+D)/2,null,false);
  if(MAR>0){ mk(GEO.box,wood,X0*-1-1.8,.06,2.2,(X0-1.8)/2,.03,Z0+1.3,null,false); const bwE=FZ? FZ.x0-1.6 : X1-6; mk(GEO.box,wood,bwE-(W+1.8),.06,2.2,(W+1.8+bwE)/2,.03,Z0+1.3,null,false); }
  else mk(GEO.box,wood,X1-X0-6,.06,2.2,(X0+X1-6)/2,.03,Z0+1.3,null,false);
  /* palmiye, lamba, bank */
  for(let z=Z0+3;z<D-1;z+=4.6) tree(scene,X0+2.9,z,.95,"palmiye");
  for(let x=X0+5;x<X1-6;x+=4.6){ if(!inPlot(x)&&!inZ(x)) tree(scene,x,Z0+2.9,.95,"palmiye"); }
  for(let z=Z0+5;z<D-1;z+=9.2){ lamp(scene,X0+.7,z); if(bench) bench(scene,X0+1.6,z+2.2,Math.PI/2); }
  for(let x=X0+7;x<X1-8;x+=9.2){ if(inPlot(x)||inPlot(x+2.2)||inZ(x)||inZ(x+2.2)) continue; lamp(scene,x,Z0+.7); if(bench) bench(scene,x+2.2,Z0+1.6,Math.PI); }
  /* iskele: arka sahil yolundan denize uzanır (yolcular buradan karaya çıkar) */
  const PX=Math.round(W*.55), PL=11; const plank=M("#a77b4f",{roughness:.8}), pile=M("#6d4c41",{roughness:.9}), dark=M("#37474f",{metalness:.4,roughness:.5});
  const PZ=MAR>0? -1.6 : Z0;
  if(MAR>0){ /* binanın arkasında ve sağında yürüyüş güvertesi (yolcular buradan geçer) */
    mk(GEO.box,plank,W+2.8,.1,1.5,W/2+.2,.05,-.9,null,false); mk(GEO.box,plank,1.5,.1,MAR+1.6,W+.95,.05,MAR/2-.8,null,false); }
  if(MAR>0){ /* deniz üstü bölümün kazıkları ve yat limanı parmakları */
    for(let x=-.4;x<=W+.4;x+=2) [-.6,MAR*.5,MAR].forEach(z=>{ if(z<MAR) mk(GEO.cyl,pile,.16,1.4,.16,x,-.7,z-.1,null); });
    const rl=M("#ffffff"); [[-1.2,PX-1.4],[PX+1.4,W+1.7]].forEach(([a,b])=>{ if(b-a<.5) return; mk(GEO.box,rl,b-a,.06,.06,(a+b)/2,.8,-1.62,null); for(let x=a;x<=b;x+=1.5) mk(GEO.box,rl,.06,.8,.06,x,.05,-1.62,null); });
    for(let fx=2;fx<W-1;fx+=5){ if(Math.abs(fx-PX)<2.5) continue; const fg=G(fx,-1.6,0); mk(GEO.box,plank,1.2,.12,5.5,0,.0,-2.75,fg); for(let k=0;k<3;k++) mk(GEO.cyl,pile,.12,1.3,.12,.55,-.65,-1-k*2,fg); } }
  const pier=G(PX,PZ,0); mk(GEO.box,plank,2.6,.14,PL,0,.05,-PL/2,pier);
  for(let k=0;k<6;k++){ [-1.2,1.2].forEach(x=>mk(GEO.cyl,pile,.14,1.5,.14,x,-.65,-.8-k*1.9,pier)); }
  for(let k=0;k<4;k++){ [-1.15,1.15].forEach(x=>mk(GEO.cyl,dark,.11,.3,.11,x,.25,-1.6-k*2.6,pier)); }
  mk(GEO.box,M("#ffffff"),.06,.9,PL,-1.25,.5,-PL/2,pier); mk(GEO.box,M("#ffffff"),.06,.9,PL,1.25,.5,-PL/2,pier);
  const sign=mk(GEO.box,M("#1e3a5f"),2.2,.5,.08,0,1.9,-.2,pier); mk(GEO.cyl,dark,.05,1.7,.05,-1,.85,-.2,pier); mk(GEO.cyl,dark,.05,1.7,.05,1,.85,-.2,pier);
  if(A.label){ try{ const lb=A.label("⚓ MAVİ LİMAN İSKELESİ","#1e3a5f","#ffffff"); if(lb){ lb.position.set(PX,2.6,PZ-.25); lb.scale.multiplyScalar(.8); scene.add(lb); } }catch(e){} }
  /* demirli tekneler: her biri kendi rıhtım yerinde, çakışma denetimiyle; tipler ve renkler karışık */
  const boats=[], taken=[];
  const fits=(x,z,lx,lz)=>{ const r={x0:x-lx/2-.3,x1:x+lx/2+.3,z0:z-lz/2-.3,z1:z+lz/2+.3}; if(taken.some(q=>r.x0<q.x1&&q.x0<r.x1&&r.z0<q.z1&&q.z0<r.z1)) return false; taken.push(r); return true; };
  const HC=["#1e3a5f","#0d47a1","#00695c","#b71c1c","#263238","#6a1b9a","#ef6c00"], SC=["#ffffff","#ffcc80","#80deea","#f48fb1","#c5e1a5"];
  const KINDS=[ (L,i)=>yacht(T,M,L,HC[i%HC.length]), (L)=>gulet(T,M,Math.max(4.4,L)), (L,i)=>speedboat(T,M,Math.min(3.6,L),["#e53935","#fdd835","#1e88e5","#212121"][i%4]),
               (L)=>fishing(T,M,Math.min(3.4,L)), (L,i)=>catamaran(T,M,Math.min(4.4,L),SC[i%SC.length]), (L,i)=>sailboat(T,M,Math.min(3.4,L),SC[(i+2)%SC.length]) ];
  let bi=0;
  /* x,z = merkez; along: "z" ise tekne z ekseni boyunca yatar */
  const moor=(x,z,L,along,kind)=>{ const lx= along==="z"? L*.45 : L, lz= along==="z"? L : L*.45; if(!fits(x,z,lx,lz)) return null;
    const o=(kind!=null? KINDS[kind] : KINDS[bi%KINDS.length])(L,bi); bi++; o.position.set(x,-.05,z); o.rotation.y= along==="z"? (bi%2?Math.PI/2:-Math.PI/2) : (bi%2?0:Math.PI);
    batch(T,o); dyn(o); scene.add(o); boats.push({o,y0:-.05,p:Math.random()*6,a:.04+Math.random()*.04}); return o; };
  fits(PX,PZ-PL/2,3,PL+1);                                     /* iskelenin kendisi */
  fits(PX,PZ-PL-2.6,1.8,6);                                     /* su taksisinin yanaşma yeri */
  [[PX-3.2,PZ-3.4],[PX+3.2,PZ-3.4],[PX-3.2,PZ-8.6],[PX+3.2,PZ-8.6]].forEach(([x,z],i)=>moor(x,z,4.4,"z",[0,1,4,5][i]));
  if(MAR>0){ for(let fx=2;fx<W-1;fx+=5){ if(fits(fx,-4.35,1.4,5.8)){ const fg=G(fx,-1.6,0); mk(GEO.box,plank,1.2,.12,5.5,0,.0,-2.75,fg); for(let k=0;k<3;k++) mk(GEO.cyl,pile,.12,1.3,.12,.55,-.65,-1-k*2,fg); moor(fx+2,-4.4,3.6,"z"); } } }
  moor(X0-4,D-1.8,4.4,"x",0); moor(X0-10.5,D-1.8,5.2,"x",1); moor(X0-16.5,D-1.8,3.4,"x",3); moor(X0-6,D+9.8,3.2,"x",2); moor(X0-13,D+9.8,4.2,"x",4);
  if(MAR===0){ moor(4,Z0-3,5,"x",0); moor(11,Z0-2.6,2.8,"x",5); }
  /* kruvaziyer gemisi: sol açıkta, su taksisinin yolundan uzakta */
  const cruise=(Math.floor(Date.now()/864e5)%3)===0;
  const ship=cruiseShip(T,M,(night||cruise)?glow:null); ship.position.set(X0-22,0,cruise?-11.5:-20); ship.rotation.y=.25; batch(T,ship); dyn(ship); scene.add(ship); boats.push({o:ship,y0:0,p:0,a:.05});
  if(cruise){
    /* Kruvaziyer gününde iskelede karşılama flamaları ve gemi etiketi */
    const fc=["#fdd835","#ef5350","#29b6f6","#ffffff","#66bb6a"];
    for(let k=0;k<8;k++){ const fl=mk(GEO.cone,M(fc[k%fc.length],{roughness:.5}),.16,.28,.06,-1.1+(k%2)*2.2,1.38,-1.2-Math.floor(k/2)*2.4,pier); fl.rotation.x=Math.PI; }
    if(A.label){ try{ const cb=A.label("🛳️ KRUVAZİYER GÜNÜ · TURİST AKINI","#0277bd","#ffffff"); if(cb){ cb.position.set(X0-22,8.6,-11.5); cb.scale.multiplyScalar(1.35); scene.add(cb); } }catch(e){} }
  }
  /* deniz feneri: sol-arka köşede kayalıkta */
  const lh=lighthouse(T,M,glow,night); lh.position.set(X0+2,0,-25); lh.scale.setScalar(.85); batch(T,lh); scene.add(lh);
  if(night && A.Q3>=2 && A.addLight){ A.addLight(0xfff3c0,1.2,18,X0+2,6.7,-25); }
  /* gezen yelkenliler */
  const sails=[]; [[-26,1.0,3.2],[-36,-.7,2.6],[-46,.6,3.6]].forEach(([z,v,len],i)=>{ const s=sailboat(T,M,len,["#ffffff","#ffcc80","#80deea"][i]); s.position.set(-110+i*25,0,z); if(v<0) s.rotation.y=Math.PI; batch(T,s); dyn(s); scene.add(s); sails.push({o:s,v,y0:0,p:i}); });
  /* martılar */
  const gulls=[]; for(let i=0;i<(mob?3:5);i++){ const gq=gull(T,M); dyn(gq); scene.add(gq); gulls.push({o:gq,r:5+i*1.5,h:6+i*.7,s:.35+i*.06,p:i*1.3,cx:PX-4+i*2,cz:-6+i}); }
  /* sağdaki komşular: sahil evleri */
  (FZ?[]:[[W+7,Z0+4,5,5,4.5,"#c8643b","#1565c0"],[W+14,Z0+4,5,5,6,"#b85a35","#00838f"],[W+21,Z0+5,5,5,5,"#a1887f","#1e88e5"]]).forEach(([x,z,w,d,h,rf,sh])=>{
    const g=coastHouse(T,M,w,d,h,{roof:rf,shutter:sh,night}); g.position.set(x,0,z); g.rotation.y=-Math.PI/2; g.position.x+=d; batch(T,g); scene.add(g); if(A.NB) A.NB.push({g,cx:x+d/2,cz:z+w/2}); });
  /* havuzlu yazlık villalar: caddenin karşısında ve sağ tarafta, kliniğe yakın değil */
  const VW=7, rows= mob? [D+12] : [D+12,D+22];
  const villa=(x,z,i)=>{ const g=new T.Group(); g.position.set(x,0,z); scene.add(g);
    const wall=M(["#fbfaf6","#fff3e0","#f1f8e9","#e3f2fd"][i%4],{roughness:.85}), glass=M("#8fd0ea",{roughness:.08,metalness:.4}), wood=M("#b98a5a",{roughness:.75});
    const fl=(i%3===2)?1:2;
    mk(GEO.box,M("#e8dcc4",{roughness:.95}),VW-.4,.06,8.4,VW/2,.03,4.2,g,false);                      /* parsel */
    mk(GEO.box,wall,4.6,fl*2.3,3.4,2.6,fl*1.15,6.2,g);                                               /* ev */
    mk(GEO.box,glass,4.0,1.3,.05,2.6,.95,4.47,g); if(fl>1){ mk(GEO.box,glass,4.0,1.1,.05,2.6,3.2,4.47,g); mk(GEO.box,M("#ffffff"),4.6,.1,1.0,2.6,2.3,4.0,g); mk(GEO.box,M("#ffffff"),4.6,.4,.05,2.6,2.55,3.52,g); }
    mk(GEO.box,M(["#1e3a5f","#c8643b","#00838f","#6d4c41"][i%4]),4.9,.16,3.7,2.6,fl*2.3+.08,6.2,g);    /* çatı kenarı */
    const pool=mk(GEO.box,M("#29b6f6",{roughness:.08,metalness:.2}),3.6,.05,2.0,2.8,.09,2.2,g,false); mk(GEO.box,M("#ffffff"),3.9,.1,2.3,2.8,.04,2.2,g,false);
    mk(GEO.box,wood,1.6,.07,2.3,.6,.05,2.2,g,false);
    for(let k=0;k<2;k++){ mk(GEO.box,M("#ffffff"),.4,.08,.9,4.95+k*.6,.2,2.2,g); mk(GEO.box,M(["#ff7043","#26c6da","#fdd835"][(i+k)%3]),.36,.05,.6,4.95+k*.6,.26,2.35,g); }
    const um=new T.Mesh(new T.ConeGeometry(.8,.35,8),M(["#ef5350","#fdd835","#29b6f6"][i%3],{roughness:.6})); um.position.set(5.6,1.7,1.3); um.castShadow=true; g.add(um); mk(GEO.cyl,M("#eceff1"),.03,1.6,.03,5.6,.8,1.3,g);
    tree(g,.4,.5,.9,"palmiye"); if(i%2) tree(g,6.5,7.4,.8,"palmiye");
    for(let k=0;k<4;k++) mk(GEO.box,M("#7cb342",{roughness:1}),VW/4-.15,.5,.35,.9+k*(VW/4),.25,.1,g);   /* çit */
  };
  let vi=0; rows.forEach(z=>{ for(let x=X0+2;x<X1-VW;x+=VW+1.2){ villa(x,z,vi++); } });
  /* kum plajı ve şemsiyeler (arka-sağ köşe) */
  const beach=M("#f2dfae",{roughness:1}); if(!FZ) mk(GEO.box,beach,14,.05,3.4,W+12,.02,Z0+1.8,null,false);
  for(let k=0;k<(FZ?0:4);k++){ const ux=W+6.5+k*3.3, uz=Z0+1.9; mk(GEO.cyl,M("#eceff1"),.04,1.6,.04,ux,.8,uz);
    const um=new T.Mesh(new T.ConeGeometry(1.0,.45,8),M(k%2?"#ef5350":"#29b6f6",{roughness:.6})); um.position.set(ux,1.75,uz); um.castShadow=true; scene.add(um);
    mk(GEO.box,M("#ffffff"),.5,.08,1.2,ux+.7,.08,uz+.3); }
  /* animasyon */
  A.onTick((dt,now)=>{ const t=now/1000;
    boats.forEach(b=>{ b.o.position.y=b.y0+Math.sin(t*1.1+b.p)*b.a; b.o.rotation.z=Math.sin(t*.9+b.p)*b.a*.6; });
    sails.forEach(s=>{ s.o.position.x+=s.v*dt*.9; const XL=X0-30; if(s.o.position.x>XL) s.o.position.x=-130; if(s.o.position.x<-130) s.o.position.x=XL; s.o.position.y=Math.sin(t+s.p)*.06; });
    gulls.forEach(gq=>{ const a=t*gq.s+gq.p; gq.o.position.set(gq.cx+Math.cos(a)*gq.r,gq.h+Math.sin(t*1.7+gq.p)*.4,gq.cz+Math.sin(a)*gq.r); gq.o.rotation.y=-a; const f=Math.sin(t*9+gq.p)*.5; gq.o.userData.w[0].rotation.x=-Math.PI/2+f; gq.o.userData.w[1].rotation.x=-Math.PI/2-f; }); });
  /* su taksisi: yabancı hasta gelince iskeleye yanaşır, bekler, açılır */
  const taxi=speedboat(T,M,3.6,"#ff7043"); const TX={from:[PX,-60], at:[PX,PZ-PL-2.4]}; taxi.position.set(TX.from[0],-.05,TX.from[1]); taxi.rotation.y=-Math.PI/2; batch(T,taxi); dyn(taxi); scene.add(taxi);
  let tState=null;
  A.onTick((dt,now)=>{ if(!tState) return; tState.t+=dt; const t=tState.t, k=x=>x*x*(3-2*x);
    let f= t<6? k(t/6) : t<13? 1 : t<19? 1-k((t-13)/6) : 0; if(t>=19){ tState=null; f=0; } taxi.rotation.y= t<13? -Math.PI/2 : Math.PI/2;
    taxi.position.x=TX.from[0]+(TX.at[0]-TX.from[0])*f; taxi.position.z=TX.from[1]+(TX.at[1]-TX.from[1])*f; taxi.position.y=-.05+Math.sin(now/600)*.05; });
  const route=[[PX,PZ-PL+1.2],[PX,MAR>0? -.9 : Z0+1],[W+.95,MAR>0? -.9 : Z0+1],[W+.95,D+1.7]];
  const FX=FZ? facilityKit(A,FZ,Z0) : null;
  return {sky: night? null : "#bfe4f7", cruise, facGround:!!FX, facModel:FX? FX.model : null,
    arrive(){ if(!tState) tState={t:0}; else if(tState.t>9) tState.t=5; return {path:route.map(p=>p.slice())}; },
    leave(){ return route.slice().reverse().map(p=>p.slice()); } };
};

R.liman.parts = {waterTex, yacht, sailboat, cruiseShip, lighthouse, gull, coastHouse};
})();
