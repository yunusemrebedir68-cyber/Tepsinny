/* Tepsi · geçiş düzeni: kimse eşyanın, duvarın ya da başkasının içinden geçmesin.
   1) harita()  sahnenin gerçek üçgenlerinden dolu yer haritası (12,5 cm kare) ve her karenin en yakın engele uzaklığı
   2) rota()    kutucuk yolunu bu haritada ince yola çevirir: köşeden döner, eşyanın çevresinden dolanır, sağdan yürür
   3) once()/sonra()  her karede yürüyenleri birbirinden ayırır, arkadakini yavaşlatır, karşıdan geleni kenara alır
   Sahne değişince tazele() yeniden dizer. Harita hazır değilken eski yol aynen kullanılır. */
(function(){
"use strict";
const H=.125, ALT=.24, UST=1.15, KEN=4, kis=(v,a,b)=>v<a?a:v>b?b:v;

/* --- 1) dolu yer haritası --- */
function harita(C){ const {T,scene,W,D}=C, Q=C.kutu||[-KEN,-KEN,W+KEN,D+KEN], X0=Q[0], Z0=Q[1], X1=Q[2], Z1=Q[3], NX=Math.round((X1-X0)/H), NZ=Math.round((Z1-Z0)/H), N=NX*NZ;
  let DOLU=new Uint8Array(N), UZ=null, ER=null; const _m=new T.Matrix4(); let TV=new Float32Array(3000);
  const isaret=(x,z)=>{ const i=Math.floor((x-X0)/H), j=Math.floor((z-Z0)/H); if(i>=0&&j>=0&&i<NX&&j<NZ) DOLU[j*NX+i]=1; };
  const kirp=(L,y,s)=>{ const O=[]; for(let i=0;i<L.length;i++){ const a=L[i], b=L[(i+1)%L.length], u=(a[1]-y)*s, v=(b[1]-y)*s; if(u>=0) O.push(a); if(u*v<0){ const k=u/(u-v); O.push([a[0]+(b[0]-a[0])*k,y,a[2]+(b[2]-a[2])*k]); } } return O; };
  const ucgen=(ax,ay,az,bx,by,bz,cx,cy,cz)=>{ if(ay<ALT&&by<ALT&&cy<ALT||ay>UST&&by>UST&&cy>UST) return; const x0=Math.min(ax,bx,cx), x1=Math.max(ax,bx,cx), z0=Math.min(az,bz,cz), z1=Math.max(az,bz,cz); if(x1<X0||z1<Z0||x0>X1||z0>Z1) return;
    if(x0===x1&&z0===z1&&ay===by&&by===cy) return;   // söndürülmüş parça
    if(x1-x0<H&&z1-z0<H){ isaret((x0+x1)/2,(z0+z1)/2); return; }
    let L=[[ax,ay,az],[bx,by,bz],[cx,cy,cz]]; if(Math.min(ay,by,cy)<ALT) L=kirp(L,ALT,1); if(Math.max(ay,by,cy)>UST) L=kirp(L,UST,-1); if(L.length<2) return;
    for(let i=0;i<L.length;i++){ const a=L[i], b=L[(i+1)%L.length], l=Math.hypot(b[0]-a[0],b[2]-a[2]), n=Math.min(900,Math.ceil(l/(H*.6))); for(let k=0;k<=n;k++) isaret(a[0]+(b[0]-a[0])*k/(n||1),a[2]+(b[2]-a[2])*k/(n||1)); }
    let al=0; for(let i=0;i<L.length;i++){ const a=L[i], b=L[(i+1)%L.length]; al+=a[0]*b[2]-b[0]*a[2]; } if(Math.abs(al)<H*H) return; const s=al>0?1:-1;
    let mx0=1e9,mx1=-1e9,mz0=1e9,mz1=-1e9; L.forEach(q=>{ mx0=Math.min(mx0,q[0]); mx1=Math.max(mx1,q[0]); mz0=Math.min(mz0,q[2]); mz1=Math.max(mz1,q[2]); });
    const i0=Math.max(0,Math.floor((mx0-X0)/H)), i1=Math.min(NX-1,Math.floor((mx1-X0)/H)), j0=Math.max(0,Math.floor((mz0-Z0)/H)), j1=Math.min(NZ-1,Math.floor((mz1-Z0)/H));
    for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++){ const x=X0+(i+.5)*H, z=Z0+(j+.5)*H; let ic=true; for(let k=0;k<L.length&&ic;k++){ const a=L[k], b=L[(k+1)%L.length]; if(((b[0]-a[0])*(z-a[2])-(b[2]-a[2])*(x-a[0]))*s<0) ic=false; } if(ic) DOLU[j*NX+i]=1; } };
  /* duran parçalar: kişiler, araçlar, elde taşınanlar, görünmez dokunma kutuları sayılmaz */
  const liste=()=>{ const L=[], gez=o=>{ const u=o.userData; if(u.char||u.gez||o.isSprite||o.isLight) return; if(o.isMesh&&!o.isSkinnedMesh&&o.geometry&&o.geometry.attributes.position){ const m=Array.isArray(o.material)?o.material[0]:o.material, ad=o.name||""; if(!(m&&m.transparent&&m.opacity<.12)&&!/^(yaşam:|gök|deniz|martı|çim|ışık|dz |su |ts-can|ts-oyn|ada$)/.test(ad)&&!(m&&m.isShaderMaterial)) L.push(o); } for(let i=0;i<o.children.length;i++) gez(o.children[i]); }; gez(scene); return L; };
  function *yap(){ scene.updateMatrixWorld(); const L=liste(); let say=0; for(const o of L){ if(!o.parent) continue; const g=o.geometry, p=g.attributes.position, ix=g.index, n=ix?ix.count:p.count, adet=o.isInstancedMesh?o.count:1; if(!g.boundingSphere) g.computeBoundingSphere();
      for(let q=0;q<adet;q++){ if(o.isInstancedMesh){ o.getMatrixAt(q,_m); _m.premultiply(o.matrixWorld); } else _m.copy(o.matrixWorld); const e=_m.elements, s=g.boundingSphere, r=s.radius*Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[4],e[5],e[6]),Math.hypot(e[8],e[9],e[10])), c=s.center, sx=e[0]*c.x+e[4]*c.y+e[8]*c.z+e[12], sy=e[1]*c.x+e[5]*c.y+e[9]*c.z+e[13], sz=e[2]*c.x+e[6]*c.y+e[10]*c.z+e[14]; if(sy+r<ALT||sy-r>UST||sx+r<X0||sx-r>X1||sz+r<Z0||sz-r>Z1) continue;
        const pn=p.count; if(TV.length<pn*3) TV=new Float32Array(pn*3+300); const V=TV, d=p.isInterleavedBufferAttribute?null:p.array; for(let v=0,t=0;v<pn;v++,t+=3){ const x=d?d[t]:p.getX(v), y=d?d[t+1]:p.getY(v), z=d?d[t+2]:p.getZ(v); V[t]=e[0]*x+e[4]*y+e[8]*z+e[12]; V[t+1]=e[1]*x+e[5]*y+e[9]*z+e[13]; V[t+2]=e[2]*x+e[6]*y+e[10]*z+e[14]; if(v%12000===11999) yield; } const I=ix?ix.array:null;
        for(let i=0;i<n;i+=3){ const a=(I?I[i]:i)*3, b=(I?I[i+1]:i+1)*3, w=(I?I[i+2]:i+2)*3; ucgen(V[a],V[a+1],V[a+2],V[b],V[b+1],V[b+2],V[w],V[w+1],V[w+2]); if(++say%1500===0) yield; } } }
    /* dışarıdan ulaşılamayan yerler (dolap içi, kapalı bina) de doludur */
    if(C.tohum){ const G=new Uint8Array(N), S=[]; C.tohum.forEach(t=>{ const i=Math.floor((t[0]-X0)/H), j=Math.floor((t[1]-Z0)/H); if(i>=0&&j>=0&&i<NX&&j<NZ&&!DOLU[j*NX+i]){ G[j*NX+i]=1; S.push(j*NX+i); } }); let a=0; if(S.length){ while(S.length){ const q=S.pop(), i=q%NX; if(i>0&&!DOLU[q-1]&&!G[q-1]){ G[q-1]=1; S.push(q-1); } if(i<NX-1&&!DOLU[q+1]&&!G[q+1]){ G[q+1]=1; S.push(q+1); } if(q>=NX&&!DOLU[q-NX]&&!G[q-NX]){ G[q-NX]=1; S.push(q-NX); } if(q<N-NX&&!DOLU[q+NX]&&!G[q+NX]){ G[q+NX]=1; S.push(q+NX); } if(++a%20000===0) yield; } for(let q=0;q<N;q++) if(!G[q]) DOLU[q]=1; } yield; }
    /* yalnız bilgi: verilen noktalardan yürünerek varılan kareler */
    if(C.ulas){ ER=new Uint8Array(N); const S=[], it=q=>{ if(!DOLU[q]&&!ER[q]){ ER[q]=1; S.push(q); } }; C.ulas.forEach(t=>{ const i=Math.floor((t[0]-X0)/H), j=Math.floor((t[1]-Z0)/H); if(i>=0&&j>=0&&i<NX&&j<NZ) it(j*NX+i); }); while(S.length){ const q=S.pop(), i=q%NX; if(i>0) it(q-1); if(i<NX-1) it(q+1); if(q>=NX) it(q-NX); if(q<N-NX) it(q+NX); } }
    /* uzaklık: iki geçişli yaklaşık dönüşüm, kare birimi */
    const U=new Float32Array(N), r2=Math.SQRT2; for(let q=0;q<N;q++) U[q]=DOLU[q]?0:99; yield;
    for(let j=0;j<NZ;j++){ for(let i=0;i<NX;i++){ const q=j*NX+i; let u=U[q]; if(!u) continue; if(i>0) u=Math.min(u,U[q-1]+1); if(j>0){ u=Math.min(u,U[q-NX]+1); if(i>0) u=Math.min(u,U[q-NX-1]+r2); if(i<NX-1) u=Math.min(u,U[q-NX+1]+r2); } U[q]=u; } if(j%60===59) yield; }
    for(let j=NZ-1;j>=0;j--){ for(let i=NX-1;i>=0;i--){ const q=j*NX+i; let u=U[q]; if(!u) continue; if(i<NX-1) u=Math.min(u,U[q+1]+1); if(j<NZ-1){ u=Math.min(u,U[q+NX]+1); if(i<NX-1) u=Math.min(u,U[q+NX+1]+r2); if(i>0) u=Math.min(u,U[q+NX-1]+r2); } U[q]=u; } if(j%60===59) yield; }
    UZ=U; }
  const M={X0,Z0,NX,NZ,H,yap,liste,get DOLU(){ return DOLU; },get UZ(){ return UZ; },
    erisir(x,z){ if(!ER) return true; const i=Math.floor((x-X0)/H), j=Math.floor((z-Z0)/H); return i>=0&&j>=0&&i<NX&&j<NZ&&!!ER[j*NX+i]; },
    /* en yakın engele uzaklık (m); harita dışı açık sayılır */
    net(x,z){ if(!UZ) return 9; const i=Math.floor((x-X0)/H), j=Math.floor((z-Z0)/H); return i<0||j<0||i>=NX||j>=NZ?9:UZ[j*NX+i]*H; } };
  return M; }

/* --- 2) ince yol --- */
function kur(C){ const {W,D}=C; let M=null, IS=null, sonraki=0, bitti=false;
  const tazele=ms=>{ sonraki=(C.simdi?C.simdi():performance.now())+(ms==null?600:ms); };
  const hemen=()=>{ const Y=harita(C); for(const _ of Y.yap()) void _; M=Y; IS=null; };
  const adimla=ms=>{ const t0=performance.now(); if(!IS&&sonraki&&t0>=sonraki){ sonraki=0; const Y=harita(C); IS={Y,g:Y.yap()}; } if(!IS) return; try{ while(performance.now()-t0<ms){ if(IS.g.next().done){ M=IS.Y; IS=null; break; } } }catch(e){ console.warn("geçiş haritası",e); IS=null; } };
  /* tek odanın haritası, beklemeden: personel yerleri sahne açılırken bununla seçilir */
  const oda=(k,ulas)=>{ const Y=harita(Object.assign({},C,{kutu:k,tohum:null,ulas})); for(const _ of Y.yap()) void _; return Y; };
  const net=(x,z)=>M?M.net(x,z):9;
  /* iki nokta arası düz yürünür mü */
  const acik=(ax,az,bx,bz,r)=>{ const l=Math.hypot(bx-ax,bz-az), n=Math.ceil(l/(H*.7)); for(let k=0;k<=n;k++){ const f=n?k/n:0; if(net(ax+(bx-ax)*f,az+(bz-az)*f)<r) return false; } return true; };
  let GS=null, ONC=null, ISR=null, tur=0;   // arama dizileri bir kez ayrılır
  /* koridor: yalnız verilen kutucukların bir kare çevresinde aranır; yoksa null */
  function ara(ax,az,bx,bz,r,izin){ const {X0,Z0,NX,NZ,UZ}=M, N=NX*NZ; if(!GS||GS.length!==N){ GS=new Float32Array(N); ONC=new Int32Array(N); ISR=new Int32Array(N); tur=0; } tur++;
    const kare=(x,z)=>{ const i=kis(Math.floor((x-X0)/H),0,NX-1), j=kis(Math.floor((z-Z0)/H),0,NZ-1); return j*NX+i; }, a=kare(ax,az), b=kare(bx,bz), bi=b%NX, bj=(b-bi)/NX, ai=a%NX, aj=(a-ai)/NX;
    const Q=[], sir=[]; const ust=(p,q)=>{ let i=Q.length; Q.push(q); sir.push(p); while(i>0){ const u=(i-1)>>1; if(sir[u]<=p) break; Q[i]=Q[u]; sir[i]=sir[u]; i=u; } Q[i]=q; sir[i]=p; };
    const al=()=>{ const s=Q[0], q=Q.pop(), p=sir.pop(), n=Q.length; if(n){ let i=0; for(;;){ let c=2*i+1; if(c>=n) break; if(c+1<n&&sir[c+1]<sir[c]) c++; if(sir[c]>=p) break; Q[i]=Q[c]; sir[i]=sir[c]; i=c; } Q[i]=q; sir[i]=p; } return s; };
    const h=(i,j)=>{ const u=Math.abs(i-bi), v=Math.abs(j-bj); return u>v?u+.414*v:v+.414*u; }, R0=r/H; GS[a]=0; ONC[a]=-1; ISR[a]=tur; ust(h(ai,aj),a); let say=0; const kapali=ISR; void kapali;
    while(Q.length){ const q=al(); if(q===b){ const L=[]; let c=b; while(c>=0){ const i=c%NX; L.push([X0+(i+.5)*H,Z0+((c-i)/NX+.5)*H]); c=ONC[c]; } L.reverse(); L[0]=[ax,az]; L[L.length-1]=[bx,bz]; return L; }
      if(++say>60000) return null; const i=q%NX, j=(q-i)/NX, g0=GS[q];
      for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){ if(!di&&!dj) continue; const i2=i+di, j2=j+dj; if(i2<0||j2<0||i2>=NX||j2>=NZ) continue; const k=j2*NX+i2, u=UZ[k];
        /* uçların yakınında (sandalye, tezgâh önü) darlığa izin vardır ama pahalıdır */
        const uc=Math.min(Math.hypot(i2-ai,j2-aj),Math.hypot(i2-bi,j2-bj))*H<.75; if(u<R0&&!uc) continue; if(izin&&!izin(X0+(i2+.5)*H,Z0+(j2+.5)*H)) continue;
        const pay=u<R0?(u<1?14:6):u<R0+2?(R0+2-u)*.45:0, g=g0+(di&&dj?1.414:1)*(1+pay); if(ISR[k]===tur&&GS[k]<=g) continue; GS[k]=g; ONC[k]=q; ISR[k]=tur; ust(g+h(i2,j2),k); } }
    return null; }
  const duzle=(L,r)=>{ const O=[L[0]]; let i=0; while(i<L.length-1){ let j=Math.min(L.length-1,i+70); while(j>i+1&&!acik(L[i][0],L[i][1],L[j][0],L[j][1],r)) j--; O.push(L[j]); i=j; } return O; };
  /* karşıdan gelenlere yer kalsın: açıklık varsa yolun sağından gidilir */
  const saga=(L,r,s)=>{ if(L.length<2) return L; const O=[]; for(let i=0;i<L.length-1;i++){ const a=L[i], b=L[i+1], l=Math.hypot(b[0]-a[0],b[1]-a[1]); const n=Math.max(1,Math.ceil(l/1.1)); for(let k=0;k<n;k++) O.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]); } O.push(L[L.length-1]);
    const Y=O.map((q,i)=>{ if(!i||i===O.length-1) return q; const a=O[i-1], b=O[i+1], l=Math.hypot(b[0]-a[0],b[1]-a[1])||1, sx=-(b[1]-a[1])/l, sz=(b[0]-a[0])/l; for(let k=s;k>.04;k-=.07){ const x=q[0]+sx*k, z=q[1]+sz*k; if(net(x,z)>=r+.02) return [x,z]; } return q; });
    for(let i=0;i<Y.length-1;i++) if(!acik(Y[i][0],Y[i][1],Y[i+1][0],Y[i+1][1],Math.max(.06,r-.07))){ if(i&&i<Y.length-1) Y[i]=O[i]; if(i+1<Y.length-1) Y[i+1]=O[i+1]; }
    return Y; };
  const icte=q=>q[2]==null&&q[0]>-1&&q[1]>-1&&q[0]<W+1&&q[1]<D+1.2;
  /* kutucuk yolu -> ince yol. P[0] başlangıçtır. Yüksekliği verilen (iskele, gemi) ve kampüs dışındaki parçalara dokunulmaz */
  function rota(P,o){ o=o||{}; if(!M||P.length<2) return P; const O=[P[0]]; let i=0; while(i<P.length-1){ if(!icte(P[i])||!icte(P[i+1])){ O.push(P[++i]); continue; } let j=i+1; while(j<P.length-1&&icte(P[j+1])) j++;
      const L=P.slice(i,j+1), a=L[0], b=L[L.length-1], kut=new Set(); for(let k=0;k<L.length-1;k++){ const n=Math.ceil(Math.hypot(L[k+1][0]-L[k][0],L[k+1][1]-L[k][1])/.4)||1; for(let s=0;s<=n;s++){ const x=Math.floor(L[k][0]+(L[k+1][0]-L[k][0])*s/n), z=Math.floor(L[k][1]+(L[k+1][1]-L[k][1])*s/n); for(let u=-1;u<=1;u++) for(let v=-1;v<=1;v++) kut.add((x+u+8)*256+z+v+8); } }
      const izin=(x,z)=>kut.has((Math.floor(x)+8)*256+Math.floor(z)+8); let Y=null, r=o.r||.24; for(const q of o.kati?[r]:[r,r*.75,.12]){ Y=ara(a[0],a[1],b[0],b[1],q,izin)||(o.serbest===false?null:ara(a[0],a[1],b[0],b[1],q,o.alan||null)); if(Y){ r=q; break; } }
      if(!Y){ if(o.kati) return null; for(let k=1;k<L.length;k++) O.push(L[k]); } else { Y=duzle(Y,Math.max(.06,r-.02)); if(o.sag!==0) Y=saga(Y,r,o.sag||.2); for(let k=1;k<Y.length;k++) O.push(Y[k]); }
      i=j; } return O; }
  /* ayakta bekleyecek boş yer: engelden ve herkesten uzak, en yakın */
  function yer(x,z,o){ o=o||{}; const r=o.r||.3, ara_=o.ara||.62; for(let u=0;u<(o.en||3.2);u+=.2){ const n=Math.max(1,Math.round(u*9)); const f0=(o.tohum||0)*2.4; for(let k=0;k<n;k++){ const f=f0+k/n*6.283, X=x+Math.sin(f)*u, Z=z+Math.cos(f)*u; if(net(X,Z)<r||o.olur&&!o.olur(X,Z)) continue; if(u>.3&&!acik(x,z,X,Z,.08)) continue; let bos=true; for(const q of L_){ if(q.o===o.ben||!q.var_) continue; const hd=q.hedefi&&q.hedefi(), hx=hd?hd[0]:q.x, hz=hd?hd[1]:q.z; if(Math.hypot(hx-X,hz-Z)<ara_+(q.r-.24)){ bos=false; break; } } if(bos) return [X,Z]; } } return null; }

  /* noktayı en yakın açıklığa iter */
  const disari=(x,z,r)=>{ for(let n=0;n<4;n++){ const u=net(x,z); if(u>=r||u>=8) return [x,z]; let eb=u, en=null; for(let k=0;k<8;k++){ const f=k*.7854, a=x+Math.sin(f)*.13, b=z+Math.cos(f)*.13, v=net(a,b); if(v>eb+.001){ eb=v; en=[a,b]; } } if(!en) return [x,z]; x=en[0]; z=en[1]; } return [x,z]; };
  const bos=(x,z,ara_,haric)=>{ for(const q of L_){ if(!q.var_||haric&&haric.indexOf(q.o)>=0) continue; if(Math.hypot(q.x-x,q.z-z)<ara_) return false; } return true; };

  /* --- 3) birbirinden kaçınma --- */
  /* kayıt: {o:nesne, konum:()=>THREE.Vector3|{x,z}, r, sabit:()=>bool (yerinden oynatılmaz), var:()=>bool, ek:[nesneler], ek2:()=>[[x,z,r]..] araba gibi ek daireler, sira:öncelik} */
  const L_=[], ESK=new Map(); let no=0;
  const ekle=q=>{ q.no=no++; q.ox=q.oz=0; q.f=1; q.bek=0; q.vx=q.vz=0; q.r=q.r||.24; q.sira=q.sira||0; L_.push(q); ESK.set(q.o,q); return q; };
  const sil=o=>{ const q=ESK.get(o); if(q){ ESK.delete(o); const i=L_.indexOf(q); if(i>=0) L_.splice(i,1); } };
  const hiz=o=>{ const q=ESK.get(o); return q?q.f:1; };
  function once(){ for(const q of L_){ if(q.gizli||!q.ox&&!q.oz) continue; const p=q.p; if(p&&p.x===q.sx&&p.z===q.sz){ p.x-=q.ox; p.z-=q.oz; if(q.ek) q.ek.forEach(e=>{ e.position.x-=q.ox; e.position.z-=q.oz; }); } else { q.ox=q.oz=0; } } }
  const KOVA=new Map(), an=(x,z)=>(Math.floor(x/1.5)+50)*1000+Math.floor(z/1.5)+50;
  function sonra(dt){ if(dt<=0) return; KOVA.clear(); const E=[]; for(const q of L_){ q.var_=!q.var||q.var(); if(!q.var_){ if(q.gizli&&(q.o.kx||q.o.kz)){ const s=Math.exp(-5*dt); q.o.kx*=s; q.o.kz*=s; if(Math.abs(q.o.kx)+Math.abs(q.o.kz)<.004) q.o.kx=q.o.kz=0; } q.ox=q.oz=0; q.bx=null; q.f=1; q.p=null; continue; } const p=q.p=q.konum(); const ilk=q.bx==null; const vx=ilk?0:(p.x-q.bx)/dt, vz=ilk?0:(p.z-q.bz)/dt, v=Math.hypot(vx,vz); if(v>6){ q.vx=q.vz=0; q.ox=q.oz=0; } else { const k=Math.min(1,dt*10); q.vx+=(vx-q.vx)*k; q.vz+=(vz-q.vz)*k; } q.bx=p.x; q.bz=p.z; q.x=p.x+q.ox; q.z=p.z+q.oz; q.sb=!!(q.sabit&&q.sabit()); q.v=Math.hypot(q.vx,q.vz); E.push(q); q.D=q.ek2?[[q.x,q.z,q.r]].concat(q.ek2(q)):[[q.x,q.z,q.r]]; q.hx=q.hz=0; q.hf=1;
      q.D.forEach(d=>{ const k=an(d[0],d[1]); if(!KOVA.has(k)) KOVA.set(k,[]); KOVA.get(k).push([q,d]); }); }
    for(const q of E){ if(q.sb) continue; const yur=q.v>.12, dx=yur?q.vx/q.v:0, dz=yur?q.vz/q.v:0; 
      const k0=Math.floor(q.x/1.5), k1=Math.floor(q.z/1.5); for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ const K=KOVA.get((k0+a+50)*1000+k1+b+50); if(!K) continue; for(let m=0;m<K.length;m++){ const w=K[m][0], d=K[m][1]; if(w===q||q.dost&&q.dost(w.o)||w.dost&&w.dost(q.o)) continue; const ux=d[0]-q.x, uz=d[1]-q.z, u=Math.hypot(ux,uz)||.001, R=q.r+d[2]; if(w.sira>=2&&u<R+.9) q.gen=.5;
          if(u<R){ /* iç içe: ikisi de oynayabiliyorsa yarı yarıya */ const pay=w.sb||w.sira>q.sira?1:.55, it=(R-u)*pay; let nx=-ux/u, nz=-uz/u; if(yur){ /* itme yana kaysın ki yürüyüş kesilmesin */ const s=nx*-dz+nz*dx>=0?1:-1; nx=nx*.45-dz*s*.75; nz=nz*.45+dx*s*.75; const l=Math.hypot(nx,nz)||1; nx/=l; nz/=l; } q.hx+=nx*it*1.6; q.hz+=nz*it*1.6; }
          if(yur){ const on=ux*dx+uz*dz, yan=ux*-dz+uz*dx; if(on>0&&on<(q.dur?2.2:1.5)&&Math.abs(yan)<R+.04){ const ay=(w.vx*dx+w.vz*dz)/Math.max(.2,q.v); const yk=Math.max(0,1-on/1.5);
              if(w.v>.12&&ay>.35){ /* aynı yöne giden: arkadaki yetişirse yavaşlar */ if(on<R+.45) q.hf=Math.min(q.hf,kis(ay*.95,.1,1)); }
              else if(w.v>.12&&Math.abs(ay)<=.35){ /* yolu kesen: biri bekler */ if(on<R+.55&&(w.sira>q.sira||w.sira===q.sira&&w.no<q.no)) q.hf=Math.min(q.hf,.12); }
              else { /* karşıdan gelen ya da duran: yana açıl */ let s=w.v>.12?1:yan>0?-1:1; if(w.v<=.12&&Math.abs(yan)<.1) s=net(q.x-dz*.4,q.z+dx*.4)>=net(q.x+dz*.4,q.z-dx*.4)?1:-1; const ger=(R+.05-Math.abs(yan))*(w.v>.12&&!w.sb?.6:1)*Math.min(1,yk*1.7); const isr=w.v>.12?1:s; q.hx+=-dz*isr*ger; q.hz+=dx*isr*ger; if(q.dur&&on<R+1.05) q.hf=Math.min(q.hf,.05); } } } } }
      }
    for(const q of E){ if(q.sb){ /* yerine yumuşakça döner */ const s=Math.exp(-7*dt); q.ox*=s; q.oz*=s; if(Math.abs(q.ox)+Math.abs(q.oz)<.004) q.ox=q.oz=0; q.f=1; yaz(q); continue; }
      /* bekleme sınırı: kilitlenme olmasın */ if(q.hf<.4){ q.bek+=dt; if(q.bek>(q.sab||2.2)) q.gec=1.6; } else q.bek=Math.max(0,q.bek-dt*2); if(q.gec>0){ q.gec-=dt; q.hf=1; if(q.gec<=0) q.bek=0; } q.f+=(q.hf-q.f)*Math.min(1,dt*7);
      if(q.gen>0) q.gen-=dt; const enc=q.gen>0&&!q.dur?.95:q.enc==null?.55:q.enc; let hx=q.hx, hz=q.hz, l=Math.hypot(hx,hz); if(q.v<=.12){ /* duran kişi: itildiği yerde kalır, yavaş döner */ hx+=q.ox*.97; hz+=q.oz*.97; l=Math.hypot(hx,hz); } else { hx+=q.ox*.55*(l>.01?1:0); hz+=q.oz*.55*(l>.01?1:0); l=Math.hypot(hx,hz); } if(l>enc){ hx*=enc/l; hz*=enc/l; }
      const k=Math.min(1,dt*(q.hx||q.hz?6:2.4)); let ox=q.ox+(hx-q.ox)*k, oz=q.oz+(hz-q.oz)*k; if(Math.abs(ox)<.002&&Math.abs(oz)<.002) ox=oz=0;
      /* kaçarken eşyaya girme */ const p=q.p, n0=net(p.x,p.z), esik=Math.min(q.r*.75,n0-.01); if((ox||oz)&&net(p.x+ox,p.z+oz)<esik){ let tut=false; for(const f of [.7,.4,.15]) if(net(p.x+ox*f,p.z+oz*f)>=esik){ ox*=f; oz*=f; tut=true; break; } if(!tut) ox=oz=0; const a=q.ox+(ox-q.ox)*Math.min(1,dt*12), b=q.oz+(oz-q.oz)*Math.min(1,dt*12); ox=a; oz=b; }
      q.ox=ox; q.oz=oz; yaz(q); } }
  const yaz=q=>{ const p=q.p, ox=q.ox, oz=q.oz; q.x=p.x+ox; q.z=p.z+oz; if(q.gizli){ p.kx=ox; p.kz=oz; return; } if(ox||oz){ p.x+=ox; p.z+=oz; if(q.ek) q.ek.forEach(e=>{ e.position.x+=ox; e.position.z+=oz; }); } q.sx=p.x; q.sz=p.z; };
  tazele(C.ilk==null?1200:C.ilk);
  return {tazele,hemen,oda,adimla,net,acik,rota,yer,disari,bos,ekle,sil,hiz,once,sonra,L:L_,get M(){ return M; },get hazir(){ return !!M; },birak(){ bitti=true; void bitti; L_.length=0; ESK.clear(); M=null; IS=null; }}; }

window.TEPSI_GECIS={surum:1,harita,kur,H};
})();
