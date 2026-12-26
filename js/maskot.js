/* =====================================================================
   TEPSİ · DİŞÇİK VE VİTRİN SAHNELERİ      window.TEPSI_MASKOT
   ---------------------------------------------------------------------
   1) Kil        uzaklık alanıyla yoğrulan modeller: yumuşak birleşimler,
                 işlenmiş gölgeler, tek ağ (indirme ya da model dosyası yok)
   2) Malzeme    cilalı mine, bükülen kollar, gölgelendiricide çizilen yüz
   3) Dişçik     evreler, ruh hâlleri, yaylı hareketler
   4) Boss'lar   aynı kilden yedi karakter
   5) Eşyalar    sandık, çark, kupa, yıldız ...
   6) Vitrin     tek WebGL bağlamı: lobi, sonuç, boss, sandık, küçük resimler
   motor.js (TEPSI_GFX) gerekir. WebGL yoksa her çağrı sessizce null döner,
   arayüz resimsiz çalışmayı sürdürür.
   ===================================================================== */
(function(){
"use strict";
let T=null, GX=null;
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,k)=>a+(b-a)*k, TAU=Math.PI*2;
const az=()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } };
const lin=h=>new T.Color(h).convertSRGBToLinear();
function hazirla(){ if(T) return true; GX=window.TEPSI_GFX; if(!window.THREE||!GX||!GX.kur(window.THREE)) return false; T=window.THREE; return true; }

/* ------------------------------------------------------------------ */
/* 1) KİL: uzaklık alanı → ağ                                           */
/* ------------------------------------------------------------------ */
/* Seçenekler: k yumuşama · cik oyar · boya yalnız renk · don [x,y,z] · pur, met, cila, isi */
class Kil{
  constructor(){ this.L=[]; this.V={c:[1,1,1],pur:.4,met:0,cila:1,isi:0}; }
  _(tur,P,x,y,z,c,o){ o=o||{}; let R=null; if(o.don){ const e=new T.Matrix4().makeRotationFromEuler(new T.Euler(o.don[0],o.don[1],o.don[2])).elements; R=[e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10]]; }
    const q=lin(c||"#ffffff"); this.L.push({tur,P,x,y,z,R,k:o.k||0,cik:!!o.cik,boya:!!o.boya,o:[q.r,q.g,q.b,o.pur==null?.36:o.pur,o.met||0,o.cila==null?1:o.cila,o.isi||0]}); { const e=this.L[this.L.length-1], h=Math.hypot; e.hx=x; e.hy=y; e.hz=z; e.hr= tur===0?P[0]:tur===1?Math.max(P[0],P[1],P[2]):tur===2?h(P[0],P[1],P[2])/2+Math.max(P[3],P[4]):tur===3?h(P[0],P[1],P[2])+P[3]:tur===4?P[0]+P[1]:h(P[0],P[1])+P[2]; if(tur===2){ e.hx+=P[0]/2; e.hy+=P[1]/2; e.hz+=P[2]/2; } } return this; }
  kure(c,r,x,y,z,o){ return this._(0,[r],x,y,z,c,o); }
  elips(c,a,b,d,x,y,z,o){ return this._(1,[a,b,d],x,y,z,c,o); }
  kapsul(c,A,B,r1,r2,o){ const u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]]; return this._(2,[u[0],u[1],u[2],r1,r2==null?r1:r2,1/Math.max(1e-6,u[0]*u[0]+u[1]*u[1]+u[2]*u[2])],A[0],A[1],A[2],c,o); }
  kutu(c,w,h,d,r,x,y,z,o){ return this._(3,[w/2-r,h/2-r,d/2-r,r],x,y,z,c,o); }
  halka(c,R,r,x,y,z,o){ return this._(4,[R,r],x,y,z,c,o); }
  sil(c,R,h,r,x,y,z,o){ return this._(5,[R-r,h/2-r,r],x,y,z,c,o); }
  d(x,y,z,C){
    const L=this.L; let D=1e9; const mx=Math.max,mn=Math.min,ab=Math.abs,sq=Math.sqrt;
    for(let i=0;i<L.length;i++){ const q=L[i],P=q.P; if(D<1e8&&!q.cik){ const u=x-q.hx,v=y-q.hy,w=z-q.hz,e=(q.boya?(q.k||.012)*.5:D+q.k)+q.hr; if(e<=0||u*u+v*v+w*w>=e*e) continue; } let a=x-q.x,b=y-q.y,c=z-q.z,s=0;
      if(q.R){ const R=q.R,u=R[0]*a+R[1]*b+R[2]*c,v=R[3]*a+R[4]*b+R[5]*c; c=R[6]*a+R[7]*b+R[8]*c; a=u; b=v; }
      switch(q.tur){
        case 0: s=sq(a*a+b*b+c*c)-P[0]; break;
        case 1: { const e=a/P[0],f=b/P[1],g=c/P[2],k0=sq(e*e+f*f+g*g),e2=e/P[0],f2=f/P[1],g2=g/P[2],k1=sq(e2*e2+f2*f2+g2*g2); s=k1>1e-9?k0*(k0-1)/k1:-mn(P[0],P[1],P[2]); break; }
        case 2: { const h=clamp((a*P[0]+b*P[1]+c*P[2])*P[5],0,1); a-=P[0]*h; b-=P[1]*h; c-=P[2]*h; s=sq(a*a+b*b+c*c)-(P[3]+(P[4]-P[3])*h); break; }
        case 3: { const e=ab(a)-P[0],f=ab(b)-P[1],g=ab(c)-P[2],E=mx(e,0),F=mx(f,0),G=mx(g,0); s=sq(E*E+F*F+G*G)+mn(mx(e,mx(f,g)),0)-P[3]; break; }
        case 4: { const e=sq(a*a+c*c)-P[0]; s=sq(e*e+b*b)-P[1]; break; }
        case 5: { const e=sq(a*a+c*c)-P[0],f=ab(b)-P[1],E=mx(e,0),F=mx(f,0); s=sq(E*E+F*F)+mn(mx(e,f),0)-P[2]; break; }
      }
      if(q.boya){ if(C){ const w=clamp(.5-s/(q.k||.012),0,1); if(w>0) for(let j=0;j<7;j++) C[j]+=(q.o[j]-C[j])*w; } continue; }
      if(q.cik){ const k=q.k||1e-4,h=clamp(.5-.5*(D+s)/k,0,1); D=D+(-s-D)*h+k*h*(1-h); if(C&&h>0) for(let j=0;j<7;j++) C[j]+=(q.o[j]-C[j])*h; continue; }
      if(D>1e8){ D=s; if(C) for(let j=0;j<7;j++) C[j]=q.o[j]; continue; }
      const k=q.k; if(k>0){ const h=clamp(.5+.5*(s-D)/k,0,1); D=s+(D-s)*h-k*h*(1-h); if(C&&h<1){ const w=1-h; for(let j=0;j<7;j++) C[j]+=(q.o[j]-C[j])*w; } }
      else if(s<D){ D=s; if(C) for(let j=0;j<7;j++) C[j]=q.o[j]; }
    }
    return D;
  }
  sinir(){ let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9]; for(const q of this.L){ if(q.boya||q.cik) continue; const P=q.P; let r; if(q.tur===2){ const m=Math.max(P[3],P[4]); [0,1,2].forEach(i=>{ const o=[q.x,q.y,q.z][i]; a[i]=Math.min(a[i],o-m,o+P[i]-m); b[i]=Math.max(b[i],o+m,o+P[i]+m); }); continue; }
      r= q.tur===0?[P[0],P[0],P[0]] : q.tur===1?P : q.tur===3?[P[0]+P[3],P[1]+P[3],P[2]+P[3]] : q.tur===4?[P[0]+P[1],P[1],P[0]+P[1]] : [P[0]+P[2],P[1]+P[2],P[0]+P[2]]; if(q.R){ const m=Math.hypot(r[0],r[1],r[2]); r=[m,m,m]; }
      [q.x,q.y,q.z].forEach((o,i)=>{ a[i]=Math.min(a[i],o-r[i]); b[i]=Math.max(b[i],o+r[i]); }); } return [a,b]; }
  /* yüzey ağı (surface nets) + düzeltme + işlenmiş gölge */
  bitir(H,o){
    o=o||{}; H=H||.03; const [A,B]=this.sinir(), pay=H*2.2, X0=A[0]-pay,Y0=A[1]-pay,Z0=A[2]-pay, nx=Math.ceil((B[0]+pay-X0)/H)+1,ny=Math.ceil((B[1]+pay-Y0)/H)+1,nz=Math.ceil((B[2]+pay-Z0)/H)+1, nxy=nx*ny;
    const F=new Float32Array(nxy*nz), BL=4, RR=H*BL*.5*1.7321*1.45;
    for(let k=0;k<nz;k+=BL) for(let j=0;j<ny;j+=BL) for(let i=0;i<nx;i+=BL){
      const c=this.d(X0+(i+1.5)*H,Y0+(j+1.5)*H,Z0+(k+1.5)*H), K=Math.min(nz,k+BL),J=Math.min(ny,j+BL),I=Math.min(nx,i+BL);
      if(Math.abs(c)>RR){ for(let r=k;r<K;r++) for(let q=j;q<J;q++) for(let p=i;p<I;p++) F[r*nxy+q*nx+p]=c; }
      else for(let r=k;r<K;r++) for(let q=j;q<J;q++) for(let p=i;p<I;p++) F[r*nxy+q*nx+p]=this.d(X0+p*H,Y0+q*H,Z0+r*H); }
    const ID=new Int32Array(nxy*nz).fill(-1), pos=[], idx=[], G=new Float32Array(8);
    const KEN=[0,1,0,2,0,4,1,3,1,5,2,3,2,6,3,7,4,5,4,6,5,7,6,7];
    for(let k=0;k<nz-1;k++) for(let j=0;j<ny-1;j++) for(let i=0;i<nx-1;i++){
      const n0=k*nxy+j*nx+i; let m=0; for(let c=0;c<8;c++){ const v=G[c]=F[n0+(c&1)+((c>>1)&1)*nx+((c>>2)&1)*nxy]; if(v<0) m|=1<<c; } if(m===0||m===255) continue;
      let sx=0,sy=0,sz=0,n=0; for(let e=0;e<24;e+=2){ const a=KEN[e],b=KEN[e+1],va=G[a],vb=G[b]; if((va<0)===(vb<0)) continue; const t=va/(va-vb); sx+=(a&1)+((b&1)-(a&1))*t; sy+=((a>>1)&1)+(((b>>1)&1)-((a>>1)&1))*t; sz+=((a>>2)&1)+(((b>>2)&1)-((a>>2)&1))*t; n++; }
      ID[n0]=pos.length/3; pos.push(X0+(i+sx/n)*H,Y0+(j+sy/n)*H,Z0+(k+sz/n)*H); }
    const kare=(a,b,c,d,t)=>{ if(a<0||b<0||c<0||d<0) return; const P=q=>[pos[q*3],pos[q*3+1],pos[q*3+2]],u=P(a),v=P(b),w=P(c),z=P(d), d1=(u[0]-w[0])**2+(u[1]-w[1])**2+(u[2]-w[2])**2, d2=(v[0]-z[0])**2+(v[1]-z[1])**2+(v[2]-z[2])**2;
      if(d1<=d2){ t?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c); } else { t?idx.push(a,b,d,b,c,d):idx.push(a,d,b,b,d,c); } };
    for(let k=1;k<nz-1;k++) for(let j=1;j<ny-1;j++) for(let i=1;i<nx-1;i++){ const n=k*nxy+j*nx+i,s=F[n]<0;
      if(s!==(F[n+1]<0)) kare(ID[n-nx-nxy],ID[n-nxy],ID[n],ID[n-nx],s);
      if(s!==(F[n+nx]<0)) kare(ID[n-1-nxy],ID[n-1],ID[n],ID[n-nxy],s);
      if(s!==(F[n+nxy]<0)) kare(ID[n-1-nx],ID[n-nx],ID[n],ID[n-1],s); }
    const N=pos.length/3, Pz=new Float32Array(pos), Nr=new Float32Array(N*3), KR=new Uint8Array(N*4), KM=new Uint8Array(N*4), C=new Float32Array(7), e=H*.4, g=[0,0,0];
    const egim=(x,y,z)=>{ const a=this.d(x+e,y-e,z-e),b=this.d(x-e,y-e,z+e),c=this.d(x-e,y+e,z-e),d=this.d(x+e,y+e,z+e); let u=a-b-c+d,v=-a-b+c+d,w=-a+b-c+d; const l=Math.hypot(u,v,w)||1; g[0]=u/l; g[1]=v/l; g[2]=w/l; };
    const aoB=o.golge==null?.2:o.golge;
    for(let i=0;i<N;i++){ let x=Pz[i*3],y=Pz[i*3+1],z=Pz[i*3+2]; for(let t=0;t<2;t++){ egim(x,y,z); const d=clamp(this.d(x,y,z),-H,H); x-=g[0]*d; y-=g[1]*d; z-=g[2]*d; } egim(x,y,z); Pz[i*3]=x; Pz[i*3+1]=y; Pz[i*3+2]=z; Nr[i*3]=g[0]; Nr[i*3+1]=g[1]; Nr[i*3+2]=g[2];
      this.d(x,y,z,C); let ok=0,w=1; for(let t=1;t<=4;t++){ const u=aoB*t*.25; ok+=(u-this.d(x+g[0]*u,y+g[1]*u,z+g[2]*u))/u*w; w*=.8; } const ao=clamp(1-ok*.42,.0,1);
      KR[i*4]=255*Math.sqrt(clamp(C[0],0,1)); KR[i*4+1]=255*Math.sqrt(clamp(C[1],0,1)); KR[i*4+2]=255*Math.sqrt(clamp(C[2],0,1)); KR[i*4+3]=255*ao; KM[i*4]=255*clamp(C[3],0,1); KM[i*4+1]=255*clamp(C[4],0,1); KM[i*4+2]=255*clamp(C[5],0,1); KM[i*4+3]=255*clamp(C[6]/4,0,1); }
    const G2=new T.BufferGeometry(); G2.setAttribute("position",new T.BufferAttribute(Pz,3)); G2.setAttribute("normal",new T.BufferAttribute(Nr,3)); G2.setAttribute("aKR",new T.BufferAttribute(KR,4,true)); G2.setAttribute("aKM",new T.BufferAttribute(KM,4,true)); G2.setIndex(N>65535?new T.BufferAttribute(new Uint32Array(idx),1):new T.BufferAttribute(new Uint16Array(idx),1)); G2.computeBoundingSphere(); return G2;
  }
}
/* hazır geometrileri aynı köşe biçiminde tek ağda toplar (keskin kenarlı eşyalar için) */
class Montaj{
  constructor(){ this.p=[]; }
  ekle(geo,c,p,s,r,o){ o=o||{}; const q=lin(c), m=new T.Matrix4().compose(new T.Vector3(...(p||[0,0,0])),new T.Quaternion().setFromEuler(new T.Euler(...(r||[0,0,0]))),typeof s==="number"?new T.Vector3(s,s,s):new T.Vector3(...(s||[1,1,1]))); this.p.push({geo,m,k:[q.r,q.g,q.b,o.ao==null?1:o.ao],n:[o.pur==null?.4:o.pur,o.met||0,o.cila==null?.6:o.cila,(o.isi||0)/4],duz:o.duz}); return this; }
  kutu(c,w,h,d,x,y,z,o){ o=o||{}; return this.ekle(GX.yumusakKutu(w,h,d,o.r==null?Math.min(w,h,d)*.22:o.r),c,[x,y,z],1,o.don,o); }
  bitir(){ let vc=0,ic=0; const L=this.p.map(q=>{ let g=q.geo; if(q.duz&&g.index){ g=g.toNonIndexed(); g.computeVertexNormals(); } vc+=g.attributes.position.count; ic+=g.index?g.index.count:g.attributes.position.count; return Object.assign({},q,{geo:g}); });
    const P=new Float32Array(vc*3),N=new Float32Array(vc*3),R=new Uint8Array(vc*4),M=new Uint8Array(vc*4),I=vc>65535?new Uint32Array(ic):new Uint16Array(ic),v=new T.Vector3(),nm=new T.Matrix3(); let vo=0,io=0;
    for(const q of L){ const a=q.geo.attributes.position,b=q.geo.attributes.normal,x=q.geo.index?q.geo.index.array:null,ters=q.m.determinant()<0; nm.getNormalMatrix(q.m); for(let i=0;i<a.count;i++){ const k=vo+i; v.fromBufferAttribute(a,i).applyMatrix4(q.m); P[k*3]=v.x; P[k*3+1]=v.y; P[k*3+2]=v.z; v.fromBufferAttribute(b,i).applyMatrix3(nm).normalize(); N[k*3]=v.x; N[k*3+1]=v.y; N[k*3+2]=v.z; for(let j=0;j<4;j++){ R[k*4+j]=255*(j<3?Math.sqrt(clamp(q.k[j],0,1)):q.k[3]); M[k*4+j]=255*clamp(q.n[j],0,1); } }
      const n=x?x.length:a.count; for(let t=0;t<n;t+=3){ I[io+t]=vo+(x?x[t]:t); I[io+t+1]=vo+(x?x[t+(ters?2:1)]:t+(ters?2:1)); I[io+t+2]=vo+(x?x[t+(ters?1:2)]:t+(ters?1:2)); } io+=n; vo+=a.count; }
    const g=new T.BufferGeometry(); g.setAttribute("position",new T.BufferAttribute(P,3)); g.setAttribute("normal",new T.BufferAttribute(N,3)); g.setAttribute("aKR",new T.BufferAttribute(R,4,true)); g.setAttribute("aKM",new T.BufferAttribute(M,4,true)); g.setIndex(new T.BufferAttribute(I,1)); g.computeBoundingSphere(); return g; }
}

/* ------------------------------------------------------------------ */
/* 2) MALZEME                                                          */
/* ------------------------------------------------------------------ */
const YUZ_GL=`
uniform vec4 uYer,uGoz,uAgiz,uKas,uYnk,uGzt; uniform vec3 uGozR;
float yPx=.004; float yM(float d){ return clamp(.5-d/yPx,0.,1.); }
float yEl(vec2 p,vec2 r){ float a=length(p/r),b=length(p/(r*r)); return a*(a-1.)/max(b,1e-4); }
float yCz(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,e=b-a; return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.)); }
float yYay(vec2 p,float w,float c){ float x=clamp(p.x,-w,w),y=-c*x*x/(w*w),s=-2.*c*x/(w*w); return length(vec2(p.x-x,(p.y-y)/sqrt(1.+s*s))); }
float yYl(vec2 p,float r){ const vec2 k1=vec2(.809017,-.587785),k2=vec2(-.809017,-.587785); p.x=abs(p.x); p-=2.*max(dot(k1,p),0.)*k1; p-=2.*max(dot(k2,p),0.)*k2; p.x=abs(p.x); p.y-=r; vec2 b=.45*vec2(-k1.y,k1.x)-vec2(0.,1.); float h=clamp(dot(p,b)/dot(b,b),0.,r); return length(p-b*h)*sign(p.y*b.x-p.x*b.y); }
float yKp(vec2 p){ p.x=abs(p.x); if(p.y+p.x>1.) return length(p-vec2(.25,.75))-.35355; float m=.5*max(p.x+p.y,0.); return sqrt(min(dot(p-vec2(0.,1.),p-vec2(0.,1.)),dot(p-m,p-m)))*sign(p.x-p.y); }
float kp=1.;
void yYuz(vec2 f,float on,inout vec3 c,inout float pu,inout vec3 isi){ yPx=max(1e-5,.56*(length(dFdx(f))+length(dFdy(f))));
 vec2 y=vec2(abs(f.x)-uYer.x*1.92,f.y-uYer.y+.105*uYer.w)/(vec2(.082,.055)*uYer.w); c=mix(c,vec3(1.,.36,.40),exp(-dot(y,y)*1.2)*uYnk.x*.62*on);
 { float s=f.x<0.?-1.:1.; float ac=f.x<0.?uGoz.x:uGoz.y; vec2 q=f-vec2(s*uYer.x,uYer.y); vec2 r=vec2(.080,.112)*uYer.w; r*=1.+max(ac-1.,0.)*.55;
  float ka=uKas.y*s, lid=mix(-r.y*.62,r.y*1.18,clamp(ac,0.,1.))+uGzt.y*(q.x*s*.9+.006), ust=q.y-lid+q.x*q.x/(r.x*r.x)*r.y*.20;
  float acik=smoothstep(.04,.16,ac)*(1.-uKas.w)*on, dg=yEl(q,r), gm=yM(max(dg,ust))*acik; vec2 b=uGoz.zw*vec2(.020,.020)*uYer.w;
  vec3 gc=mix(vec3(.010,.016,.045),uGozR,smoothstep(.015,-r.y*1.05,q.y-b.y)*.92);
  if(uGzt.y>.01){ vec2 qp=q-b*2.1; gc=mix(mix(vec3(1.,.97,.86),vec3(1.,.80,.40),smoothstep(-.02,-r.y,q.y)),uGozR,yM(length(qp)-r.x*.52)); gc=mix(gc,vec3(.02,.01,.03),yM(length(qp)-r.x*.27)); }
  c=mix(c,gc,gm); pu=mix(pu,.62,gm); kp*=1.-.90*gm;
  float h1=yM(length(q-b*.5-vec2(-r.x*.30,r.y*.40))-r.x*(.37-.14*uGzt.y)),h2=yM(length(q-b*.5-vec2(r.x*.36,-r.y*.38))-r.x*.17)*(1.-uGzt.y); float ph=max(h1,h2*.8)*gm;
  if(uGzt.x>.5){ float st=uGzt.x<1.5? yYl(q,r.x*1.18) : yKp(vec2(q.x,q.y+r.y*.62)/(r.x*1.75))*r.x*1.75; float sm=yM(st)*(1.-uKas.w)*on; vec3 sc=uGzt.x<1.5?vec3(1.,.62,.04):vec3(1.,.09,.20); float cv=yM(st-.014)*(1.-uKas.w)*on; c=mix(c,vec3(.02,.03,.08),cv*(1.-gm)); c=mix(c,sc,sm); isi+=sc*sm*.32; ph*=.0; ph=max(ph,yM(length(q-vec2(-r.x*.34,r.y*.30))-r.x*.17)*sm); }
  c=mix(c,vec3(1.),ph); isi+=vec3(.7)*ph;
  float lk=yM(max(abs(ust)-.0125*uYer.w,abs(q.x)-r.x*1.0))*step(ac,.97)*(1.-uKas.w)*on; c=mix(c,vec3(.035,.05,.10),lk);
  float mt=yM(yYay(q-vec2(0.,r.y*.34),r.x*.95,r.y*.78)-.0170*uYer.w)*uKas.w*on; c=mix(c,vec3(.018,.028,.07),mt); pu=mix(pu,.2,mt);
  vec2 k=q-vec2(0.,r.y*1.50+uKas.x*uYer.w); float cs=cos(ka),sn=sin(ka); k=vec2(cs*k.x+sn*k.y,-sn*k.x+cs*k.y); float kd=yYay(k,.056*uYer.w,.010)-.0150*uYer.w; c=mix(c,vec3(.06,.10,.17),yM(kd)*uKas.z*on);
 }
 vec2 m=f-vec2(uAgiz.w,uYer.z); float mw=.092*uAgiz.z*uYer.w,t=clamp(m.x/mw,-1.,1.),e=1.-t*t,ma=uAgiz.y,A=uAgiz.x*.046*uYer.w,B=ma*.014*uYer.w,D=ma*.094*uYer.w,orta=A*(t*t-.45),u2=orta+B*e,a2=orta-D*e;
 float x0=m.x-t*mw,s1=2.*t*(A-B)/mw,s2=2.*t*(A+D)/mw; float cz=min(length(vec2(x0,(m.y-u2)/sqrt(1.+s1*s1))),length(vec2(x0,(m.y-a2)/sqrt(1.+s2*s2))))-.0135*uYer.w; float md=min(cz,max(max(m.y-u2,a2-m.y),abs(m.x)-mw)); md=mix(md,yEl(m,vec2(.036,.030+.026*ma)*uYer.w),uYnk.z); float mm=yM(md)*on;
 vec3 mc=mix(vec3(.030,.022,.060),vec3(.16,.015,.05),smoothstep(.1,.4,ma)); float ic=yM(max(max(m.y-u2,a2-m.y),abs(m.x)-mw)+.010*uYer.w)*smoothstep(.12,.4,ma); ic=mix(ic,yM(md+.010*uYer.w)*smoothstep(.12,.4,ma),uYnk.z);
 mc=mix(mc,vec3(.93,.16,.22),yM(yEl(m-vec2(0.,mix(a2,-.03,uYnk.z)+.004),vec2(.050,.036)*uYer.w))*ic);
 float ds=yM(max(m.y-u2,u2-.021*uYer.w-m.y))*ic*(1.-uYnk.z); mc=mix(mc,vec3(1.),ds);
 float az2=abs(abs(m.x)-.046*uYer.w); float fd=max(m.y-u2,(u2-m.y)-(.060*uYer.w-az2*2.7)); mc=mix(mc,vec3(1.,.98,.90),yM(fd)*uYnk.w);
 c=mix(c,mc,max(mm,yM(fd)*uYnk.w*on)); pu=mix(pu,.55,mm); kp*=1.-.85*mm;
}`;
const V1=`
attribute vec4 aKR; attribute vec4 aKM; varying vec4 vKR; varying vec4 vKM; varying vec3 vKP; varying vec3 vKN; varying vec3 vKW;
#ifndef YUZ
uniform float uBuk; float kBt=0.,kBk=0.;
#endif
`, V2=`
vKN=objectNormal;
#ifndef YUZ
 kBk=uBuk*2.75; if(kBk>1e-3){ float bs=max(-position.y,0.); kBt=kBk*bs; float s=sin(kBt),c=cos(kBt); objectNormal=vec3(objectNormal.x,objectNormal.y*c+objectNormal.z*s,-objectNormal.y*s+objectNormal.z*c); }
#endif
`, V3=`
vKR=vec4(aKR.rgb*aKR.rgb,aKR.a); vKM=aKM; vKP=position;
#ifndef YUZ
 if(kBk>1e-3&&position.y<0.){ float s=sin(kBt),c=cos(kBt); transformed=vec3(position.x,-s/kBk+position.z*s,(1.-c)/kBk+position.z*c); }
#endif
`, V4=`
vKW=(modelMatrix*vec4(transformed,1.)).xyz;
`;
/* STÜDYO IŞIĞI formülle: yumuşak gökyüzü + dört ışık kutusu. Eskiden 768 piksellik ortam dokusu kuruluyor ve piksel başına ~20 doku okunuyordu;
   bu formül aynı görüntüyü dokusuz verir (ölçüm: gerçek bulanık ortama göre ortalama fark %2-3), ilk açılışta derlemesi de çok daha kısa */
const STUDYO=`
uniform float uYan;
vec4 sE(vec4 x){ return sign(x)*sqrt(1.-exp(-1.2732*x*x)); }
float sK(vec3 d,vec3 C,vec3 X,vec3 Y,vec2 b,float q){ float t=dot(d,C),x=1.-t; vec2 p=vec2(dot(d,X),dot(d,Y))*(1.+x*(.3333+.2375*x)); vec4 e=sE(vec4(p+b,p-b)*q); return .25*(e.x-e.z)*(e.y-e.w)*step(0.,t); }
vec3 sYansi(vec3 d,float r){ float s=1.45*r*r/(1.+1.15*r*r)+.014,q=.7071/s,y=d.y,m=min(1.,sqrt(y*y+.3*s*s)*1.25);
 vec3 o=mix(mix(vec3(1.,.9216,.8228),vec3(.5841,.3968,.2705),m)*.42,mix(vec3(1.,.9216,.8228),vec3(.6240,.7913,1.),m)*.72,.5+.5*sE(vec4(y*q*.9)).x);
 o=mix(o,vec3(6.5),sK(d,vec3(-.5774,.5774,.5774),vec3(-.7071,0.,-.7071),vec3(.4082,.8165,-.4082),vec2(.2209,.2810),q));
 o=mix(o,vec3(1.919,2.266,2.6),sK(d,vec3(.8823,.2941,.3676),vec3(-.3846,0.,.9231),vec3(-.2715,.9558,-.1131),vec2(.1460,.3523),q));
 o=mix(o,vec3(3.),sK(d,vec3(0.,.9080,-.4191),vec3(1.,0.,0.),vec3(0.,.4191,.9080),vec2(.3968,.1044),q));
 o=mix(o,vec3(2.2,1.64,1.328),sK(d,vec3(-.8847,.1474,-.4423),vec3(.4472,0.,-.8944),vec3(.1319,.9891,.0659),vec2(.1101,.2525),q));
 return o*(1.+.17*s*s); }
vec3 sDagin(vec3 n){ vec4 e=exp(3.2*(vec4(dot(n,vec3(-.5774,.5774,.5774)),dot(n,vec3(.8823,.2941,.3676)),dot(n,vec3(0.,.9080,-.4191)),dot(n,vec3(-.8847,.1474,-.4423)))-1.));
 return vec3(.4712,.4573,.4501)+n.y*(vec3(.1468,.2286,.3108)+n.y*vec3(-.0713,-.0463,-.0063))+e.x*vec3(.7216,.7140,.7048)+e.y*vec3(.1172,.1508,.1834)+e.z*vec3(.1647,.1557,.1454)+e.w*vec3(.1014,.0714,.0558); }
`;
const F6=`
 { vec3 wN=inverseTransformDirection(geometry.normal,viewMatrix), wR=inverseTransformDirection(reflect(-geometry.viewDir,geometry.normal),viewMatrix); float kr=material.specularRoughness;
   iblIrradiance=PI*sDagin(wN)*uYan; radiance=sYansi(normalize(mix(wR,wN,kr*kr)),kr)*uYan;
#ifdef CLEARCOAT
   clearcoatRadiance=sYansi(wR,material.clearcoatRoughness)*uYan;
#endif
 }
`;
const F1=`
varying vec4 vKR; varying vec4 vKM; varying vec3 vKP; varying vec3 vKN; varying vec3 vKW; uniform vec3 uKenar; uniform vec4 uVur; uniform float uSu; uniform vec3 uTon;
`;
/* doğrudan (LDR) çizimde beyaz mine patlamasın: yumuşak omuz eğrisi */
const F5=`
 if(uSu>.5){ vec3 q=gl_FragColor.rgb; vec3 y=max(q-.52,0.)/.48; gl_FragColor.rgb=mix(q,.52+.48*(1.-exp(-y*1.05)),step(.52,q)); }
`;
const F2=`
diffuseColor.rgb=vKR.rgb*uTon; roughnessFactor=vKM.x; metalnessFactor=vKM.y; totalEmissiveRadiance=vKR.rgb*vKM.w*4.;
#ifdef YUZ
 yYuz(vKP.xy,smoothstep(.05,.35,vKN.z),diffuseColor.rgb,roughnessFactor,totalEmissiveRadiance);
#endif
 diffuseColor.rgb=mix(diffuseColor.rgb,uVur.rgb,uVur.a);
`;
const F3=`
 material.clearcoat*=vKM.z;
#ifdef YUZ
 material.clearcoat*=kp;
#endif
`;
const F4=`
 { float kf=1.-saturate(dot(normal,normalize(vViewPosition))); float ao=vKR.a; reflectedLight.indirectDiffuse*=mix(vec3(.30,.27,.36),vec3(1.),ao); reflectedLight.directDiffuse*=mix(.62,1.,ao); reflectedLight.indirectSpecular*=mix(.25,1.,ao);
   vec3 wn=inverseTransformDirection(normal,viewMatrix); reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.70,.52)*.10*(1.-metalnessFactor)*pow(kf,1.4); reflectedLight.indirectSpecular+=uKenar*kf*kf*kf*(.25+.75*saturate(wn.y*.6+.45))*ao; }
`;
const KEN={value:null}, SU={value:1}, SIFIR={value:0}, TON={value:null};
/* o: {yuz:{uniformlar}, buk:{value}, sade, cift} */
function kilMal(o){
  o=o||{}; const m=o.sade? new T.MeshStandardMaterial({color:0xffffff}) : new T.MeshPhysicalMaterial({color:0xffffff,clearcoat:1,clearcoatRoughness:.10}); if(o.cift) m.side=T.DoubleSide; m.envMapIntensity=o.yansi==null?.82:o.yansi; m.extensions={derivatives:true};
  const yan={get value(){ return m.envMapIntensity; }}, vur=m.userData.vur={value:new T.Vector4(1,.1,.1,0)}, kenar=o.kenar||KEN, ton=o.ton||TON; if(o.yuz) m.defines=Object.assign({},m.defines,{YUZ:1});
  m.onBeforeCompile=s=>{ s.uniforms.uYan=yan; s.uniforms.uKenar=kenar; s.uniforms.uVur=vur; s.uniforms.uSu=SU; s.uniforms.uTon=ton; if(o.yuz) Object.assign(s.uniforms,o.yuz); else s.uniforms.uBuk=o.buk||SIFIR;
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\n"+V1).replace("#include <beginnormal_vertex>","#include <beginnormal_vertex>\n"+V2).replace("#include <begin_vertex>","#include <begin_vertex>\n"+V3).replace("#include <project_vertex>","#include <project_vertex>\n"+V4);
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\n"+F1+STUDYO+(o.yuz?YUZ_GL:"")).replace("#include <lights_fragment_maps>",F6).replace("#include <metalnessmap_fragment>","#include <metalnessmap_fragment>\n"+F2).replace("#include <lights_physical_fragment>","#include <lights_physical_fragment>\n"+(o.sade?"":F3)).replace("#include <lights_fragment_end>","#include <lights_fragment_end>\n"+F4).replace("#include <tonemapping_fragment>",F5+"#include <tonemapping_fragment>"); };
  const an="kil4"+(o.yuz?"y":"")+(o.sade?"s":""); m.customProgramCacheKey=()=>an; return m;
}
/* ------------------------------------------------------------------ */
/* 3) DİŞÇİK                                                           */
/* ------------------------------------------------------------------ */
/* SAKLI ÜRETİM: açılışta hesaplanan ağlar ve küçük resimler telefonda (IndexedDB) saklanır, sonraki açılışlarda hazır gelir.
   Sürüm değişince boşalır. Yalnız açılışta gerekenler tutulur; yerel geliştirmede kapalıdır (tepsi.sakla="1" ile açılır). */
const SAK={db:null,g:new Map(),yeni:new Map(),kul:new Set(),surum:"",sor:null,tamam:false,bitti:false};
function sakHazir(){ if(SAK.sor) return SAK.sor; return SAK.sor=new Promise(coz=>{ const sn=setTimeout(()=>bit(false),900), bit=x=>{ clearTimeout(sn); SAK.tamam=true; coz(x); };
    try{ if(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)&&localStorage.getItem("tepsi.sakla")!=="1") return bit(false);
      const mt=document.querySelector('meta[name="tepsi-build"]'); SAK.surum=(mt&&mt.content)||"?"; const q=indexedDB.open("tepsi-onbellek",1); q.onupgradeneeded=()=>q.result.createObjectStore("k"); q.onerror=q.onblocked=()=>bit(false);
      q.onsuccess=()=>{ try{ const db=q.result, O=db.transaction("k","readonly").objectStore("k"), a=O.getAllKeys(), b=O.getAll(); SAK.db=db; b.onerror=()=>bit(false); b.onsuccess=()=>{ const K=a.result||[], D=b.result||[], i=K.indexOf("surum"); if(i<0||D[i]!==SAK.surum){ SAK.bos=true; return bit(false); } K.forEach((k,j)=>{ if(k.indexOf("g:")===0) SAK.g.set(k,D[j]); else if(k.indexOf("r:")===0&&!RES.has(k.slice(2))) RES.set(k.slice(2),D[j]); }); bit(true); }; }catch(e){ bit(false); } };
    }catch(e){ bit(false); } }); }
const sakK=k=>"g:"+INCE+":"+k;
function sakYaz(k,g){ if(!SAK.db||SAK.bitti||!g||!g.isBufferGeometry||g.groups.length) return; const a={}; for(const n in g.attributes){ const q=g.attributes[n]; if(q.isInterleavedBufferAttribute) return; a[n]=[q.array,q.itemSize,!!q.normalized]; } SAK.yeni.set(sakK(k),{a,i:g.index?g.index.array:null,o:!!g.userData.ortak}); }
function sakOku(k){ const n=sakK(k), q=SAK.g.get(n); if(!q) return null; SAK.g.delete(n); SAK.kul.add(n); const g=new T.BufferGeometry(); for(const ad in q.a){ const v=q.a[ad]; g.setAttribute(ad,new T.BufferAttribute(v[0],v[1],v[2])); } if(q.i) g.setIndex(new T.BufferAttribute(q.i,1)); if(q.o) g.userData.ortak=true; g.computeBoundingSphere(); return g; }
/* açılış bitince: yeni üretilenler yazılır, bu açılışta işe yaramayan eski ağlar silinir */
function sakBitir(){ if(SAK.bitti) return; if(!SAK.db){ SAK.bitti=true; return; } SAK.bitti=true; const at=[...SAK.g.keys()]; SAK.g.clear();
  try{ const t=SAK.db.transaction("k","readwrite"), O=t.objectStore("k"); if(SAK.bos) O.clear(); O.put(SAK.surum,"surum"); at.forEach(k=>O.delete(k)); SAK.yeni.forEach((v,k)=>O.put(v,k)); t.oncomplete=t.onabort=()=>{ SAK.yeni.clear(); try{ SAK.db.close(); }catch(e){} }; }catch(e){ SAK.yeni.clear(); } }
const GEO=new Map(); const geo=(k,f)=>{ let g=GEO.get(k); if(!g){ g=SAK.g.size?sakOku(k):null; if(!g){ g=f(); sakYaz(k,g); } GEO.set(k,g); } return g; };
const MINE="#ffffff", FIL="#fff1d9", ELDIVEN="#58c7ee", AYK="#ff6b57", AYKK="#ffb03a";
let INCE=1;                                                    // hücre boyu çarpanı (zayıf cihazda 1.35)
const H0=()=>.030*INCE;
const G_GOVDE=()=>geo("govde",()=>new Kil()
  .kutu(MINE,1.02,.78,.82,.35,0,.90,0).elips(MINE,.545,.36,.44,0,1.02,.0,{k:.12})
  .kure(MINE,.232,.262,1.215,.12,{k:.13}).kure(MINE,.232,-.262,1.215,.12,{k:.13}).kure(MINE,.215,.248,1.19,-.15,{k:.13}).kure(MINE,.215,-.248,1.19,-.15,{k:.13})
  .elips(FIL,.42,.30,.37,0,.62,.0,{k:.18}).kure(FIL,.215,.205,.47,.0,{k:.13}).kure(FIL,.215,-.205,.47,.0,{k:.13}).kure(FIL,.10,0,.25,.0,{cik:1,k:.13}).bitir(H0(),{golge:.24}));
const G_BACAK=()=>geo("bacak",()=>new Kil().kapsul(FIL,[0,.05,0],[0,-.24,0],.158,.128)
  .elips(AYK,.150,.120,.165,0,-.340,-.005,{k:.03,pur:.42}).elips(AYK,.158,.108,.150,0,-.358,.140,{k:.05,pur:.42}).elips("#fff4ec",.128,.066,.075,0,-.378,.240,{k:.018,pur:.45}).sil("#ffffff",.150,.070,.030,0,-.408,-.020,{k:.010,pur:.6,cila:.25}).sil("#ffffff",.166,.070,.030,0,-.408,.146,{k:.05,pur:.6,cila:.25}).halka("#ffffff",.126,.030,0,-.258,.0,{k:.018,pur:.7,cila:.15})
  .kapsul("#ffffff",[-.060,-.262,.128],[.060,-.262,.128],.017,.017,{k:.006,cila:.2}).kapsul("#ffffff",[-.062,-.274,.182],[.062,-.274,.182],.017,.017,{k:.006,cila:.2}).bitir(H0()*.72,{golge:.12}));
const G_KOL=s=>geo("kol"+s,()=>new Kil().kapsul(MINE,[0,.0,0],[0,-.23,0],.092,.076).halka(ELDIVEN,.076,.024,0,-.235,0,{k:.012,pur:.5,cila:.4}).elips(ELDIVEN,.112,.122,.096,0,-.345,0,{k:.035,pur:.45,cila:.5}).kapsul(ELDIVEN,[-s*.055,-.315,.03],[-s*.115,-.375,.065],.046,.040,{k:.03,pur:.45,cila:.5}).bitir(H0()*.72,{golge:.10}));
/* aksesuarlar gövdenin yerel ekseninde kurulur */
const AKS={
  fiyonk:()=>geo("fiyonk",()=>new Kil().elips("#ff7eb6",.135,.10,.062,.135,1.452,.06,{don:[0,-.18,.42],pur:.55,cila:.3}).elips("#ff7eb6",.135,.10,.062,-.135,1.452,.06,{don:[0,.18,-.42],k:.02,pur:.55,cila:.3}).kure("#ff4f98",.066,0,1.448,.085,{k:.015,pur:.5}).kapsul("#ff7eb6",[.03,1.43,.07],[.085,1.335,.105],.030,.036,{k:.02,pur:.55}).kapsul("#ff7eb6",[-.03,1.43,.07],[-.085,1.335,.105],.030,.036,{k:.02,pur:.55}).bitir(.022*INCE,{golge:.08})),
  kep:()=>geo("kep",()=>{ const M=new Montaj(), n="#2b3f73"; M.ekle(new T.CylinderGeometry(.300,.345,.18,32,1,true),n,[0,1.440,-.03],1,null,{pur:.75,cila:.1}).ekle(new T.CylinderGeometry(.351,.351,.042,32,1,true),"#ffc531",[0,1.368,-.03],1,null,{pur:.6,cila:.2}).kutu("#34498a",.80,.056,.80,0,1.548,-.03,{r:.024,don:[0,.785,0],pur:.66,cila:.2}).ekle(new T.SphereGeometry(.040,14,9),"#ffc531",[0,1.584,-.03],[1,.6,1],null,{pur:.3,met:.2});
    const e=new T.CatmullRomCurve3([[0,1.586,-.03],[.17,1.590,.14],[.300,1.578,.285],[.322,1.47,.312],[.326,1.36,.318]].map(p=>new T.Vector3(...p))); M.ekle(new T.TubeGeometry(e,24,.013,7),"#ffc531",[0,0,0],1,null,{pur:.5}); M.ekle(new T.ConeGeometry(.042,.15,12),"#ffc531",[.326,1.300,.318],1,null,{pur:.55}).ekle(new T.SphereGeometry(.034,12,9),"#ffab00",[.326,1.380,.318],1,null,{pur:.4}); return M.bitir(); }),
  stetoskop:()=>geo("steto",()=>{ const M=new Montaj(), P=(...a)=>new T.CatmullRomCurve3(a.map(p=>new T.Vector3(...p))), c="#2a7f9e"; M.ekle(new T.TubeGeometry(P([.40,.98,-.24],[.515,.93,.02],[.44,.80,.335],[.20,.60,.435],[.02,.520,.450]),40,.024,8),c,[0,0,0],1,null,{pur:.45,cila:.6}).ekle(new T.TubeGeometry(P([-.40,.98,-.24],[-.515,.93,.02],[-.44,.80,.335],[-.20,.60,.435],[.02,.520,.450]),40,.024,8),c,[0,0,0],1,null,{pur:.45,cila:.6}).ekle(new T.TubeGeometry(P([.02,.525,.450],[.06,.46,.445],[.16,.425,.425],[.235,.47,.402]),16,.024,8),c,[0,0,0],1,null,{pur:.45,cila:.6});
    M.ekle(new T.CylinderGeometry(.078,.086,.040,24),"#e9f1f4",[.255,.500,.398],1,[1.30,0,-.35],{pur:.22,met:.75,cila:.6}).ekle(new T.CylinderGeometry(.056,.056,.052,20),"#12b5a0",[.257,.502,.404],1,[1.30,0,-.35],{pur:.35}); return M.bitir(); }),
  tac:()=>geo("tac",()=>{ const M=new Montaj(), a="#ffc52e", n=5, R=.300; M.ekle(new T.CylinderGeometry(R,R*.955,.105,40,1,true),a,[0,1.455,-.01],1,null,{pur:.24,met:.55,cila:.8}).ekle(new T.CylinderGeometry(R*.93,R*.90,.10,40,1,true),"#a86a06",[0,1.455,-.01],[-1,1,1],null,{pur:.5,met:.3}).ekle(new T.TorusGeometry(R*.965,.021,8,40),a,[0,1.405,-.01],1,[Math.PI/2,0,0],{pur:.2,met:.6,cila:.8}).ekle(new T.TorusGeometry(R,.017,8,40),a,[0,1.506,-.01],1,[Math.PI/2,0,0],{pur:.2,met:.6,cila:.8});
    for(let i=0;i<n;i++){ const q=i/n*TAU+Math.PI/2, x=Math.cos(q)*R,z=Math.sin(q)*R-.01; M.ekle(new T.ConeGeometry(.092,.200,4),a,[x*.985,1.600,z*.985],[1,1,.34],[Math.sin(q)*-.10,-q+Math.PI/2,0],{pur:.24,met:.55,cila:.8,duz:1}).ekle(new T.SphereGeometry(.035,12,9),i%2?"#58c7ee":"#ff5d73",[x*1.0,1.712,z*1.0],1,null,{pur:.1,cila:1}).ekle(new T.SphereGeometry(.030,12,9),i%2?"#ff5d73":"#58c7ee",[Math.cos(q+.628)*R*1.01,1.455,Math.sin(q+.628)*R*1.01-.01],[1,1,1],null,{pur:.1,cila:1}); } return M.bitir(); }),
  noel:()=>geo("noel",()=>new Kil().kapsul("#e23b46",[0,1.36,-.02],[.05,1.62,-.05],.300,.185,{pur:.8,cila:.05}).kapsul("#e23b46",[.05,1.62,-.05],[.27,1.755,-.02],.170,.085,{k:.10,pur:.8,cila:.05}).kapsul("#e23b46",[.27,1.755,-.02],[.405,1.600,.05],.080,.045,{k:.07,pur:.8,cila:.05}).halka("#ffffff",.300,.078,0,1.352,-.01,{k:.02,pur:.95,cila:0}).kure("#ffffff",.090,.430,1.530,.065,{k:.02,pur:.95,cila:0}).bitir(.030*INCE,{golge:.12})),
  atki:()=>geo("atki",()=>new Kil().halka("#ff6b57",.445,.082,0,.640,0,{pur:.85,cila:0}).kapsul("#ff6b57",[.20,.62,.42],[.235,.40,.470],.072,.082,{k:.04,pur:.85,cila:0}).kutu("#ffd34d",.17,.045,.13,.02,.232,.405,.470,{boya:1,k:.01,pur:.85,cila:0}).kutu("#ffd34d",.20,.05,.2,.02,.20,.52,.45,{boya:1,k:.01,pur:.85,cila:0}).bitir(.030*INCE,{golge:.10}))
};
const EVRE_AKS=[["fiyonk"],["kep"],["kep","stetoskop"],["tac","stetoskop"]];

const POZ={ y:0,kx:0,esne:0,egX:0,egZ:0,bas:0, aO:.30,bO:.04,kO:.22,aS:.30,bS:.04,kS:.22, lO:0,lS:0,uO:0,uS:0, g:1,gx:0,gy:0,mg:0, ak:.62,aa:0,aw:1,ax:0,ao:0, kh:0,ka:0,kv:0,yn:.55 };
const RUH={
  iyi:{}, mutlu:{ak:.95,aa:.34,aw:1.12,yn:.85}, coskulu:{mg:1,ak:1,aa:.85,aw:1.15,yn:1}, uykulu:{g:.42,ak:.16,aw:.7,kv:.9,kh:-.012,ka:-.12,yn:.35,egX:.05,aO:.20,aS:.20}, uzgun:{g:.80,ak:-.75,aw:.82,kv:1,kh:.004,ka:-.46,yn:.18,egX:.10,aO:.12,aS:.12,kO:.34,kS:.34,gy:-.5},
  saskin:{g:1.18,ak:0,aa:.9,ao:1,kv:1,kh:.030,yn:.5}, dusunen:{g:.92,ak:.05,aw:.56,ax:.024,kv:1,kh:.016,ka:.10,gx:.55,gy:.75,yn:.4}, kizgin:{g:.74,ak:-.5,aw:.9,kv:1,kh:-.022,ka:.42,yn:.3}
};
/* hareketler: f(t,P,k) pozu değiştirir · don: tam tur dönüş (toplanır) */
const zip=(t,a,b,h)=>{ const k=(t-a)/(b-a); return k<=0||k>=1?0:4*h*k*(1-k); };        // atış eğrisi
const vur=(t,a,s)=>{ const k=(t-a)/s; return k<0||k>1?0:Math.sin(k*Math.PI); };
const YAP={
  selam:{s:1.9,f(t,P){ P.aS=2.55+Math.sin(t*11)*.24; P.bS=.12; P.kS=.10+Math.cos(t*11)*.14; P.egZ=-.07; P.ak=1; P.aa=.45; P.yn=.9; P.esne+=Math.sin(t*11)*.012; }},
  zipla:{s:.95,f(t,P){ const h=zip(t,.17,.63,.42); P.esne+=-.20*vur(t,0,.22)+.15*vur(t,.17,.26)-.17*vur(t,.62,.22); P.y=h; const u=h>0?1:0; P.aO=P.aS=lerp(.4,2.4,u); P.uO=P.uS=u*.05; P.mg=1; P.aa=.8; P.ak=1; P.yn=1; }},
  dogru:{s:.85,f(t,P){ const h=zip(t,.10,.46,.26); P.esne+=-.12*vur(t,0,.14)+.11*vur(t,.10,.2)-.11*vur(t,.45,.2); P.y=h; P.aS=2.65; P.kS=.05; P.bS=.1; P.aO=.7; P.egZ=-.09; P.mg=1; P.ak=1; P.aa=.75; P.yn=1; }},
  yanlis:{s:1.25,f(t,P){ P.bas=Math.sin(t*12)*.24*Math.max(0,1-t/.85); P.egX=.13; P.esne+=-.05; P.aO=P.aS=.10; P.kO=P.kS=.42; Object.assign(P,{ak:-.8,aa:0,kv:1,ka:-.50,kh:.010,yn:.15,g:.78,gy:-.6}); }},
  kutla:{s:2.3,don:[.25,.85],f(t,P){ const h=zip(t,.17,.90,.62)+zip(t,1.08,1.55,.34); P.y=h; P.esne+=-.20*vur(t,0,.24)+.15*vur(t,.17,.3)-.18*vur(t,.89,.22)+.1*vur(t,1.08,.24)-.14*vur(t,1.54,.22); P.aO=P.aS=2.6+Math.sin(t*16)*.16; P.kO=P.kS=.06; P.mg=1; P.ak=1; P.aa=1; P.aw=1.15; P.yn=1; }},
  dans:{s:3.2,f(t,P){ const b=t*7.4,s=Math.sin(b); P.egZ=s*.15; P.kx=s*.07; P.y=Math.abs(Math.cos(b))*.07; P.esne+=-Math.abs(s)*.05; P.aO=1.5+s*1.0; P.aS=1.5-s*1.0; P.kO=P.kS=.45; P.uO=Math.max(0,s)*.09; P.uS=Math.max(0,-s)*.09; P.bas=s*.14; P.mg=1; P.ak=1; P.aa=.6; P.yn=1; }},
  dusun:{s:2.4,f(t,P){ P.aS=.12; P.bS=1.95; P.kS=.72; P.egZ=.06; Object.assign(P,RUH.dusunen); P.gx=.5+Math.sin(t*1.7)*.25; }},
  sasir:{s:1.2,f(t,P){ P.esne+=.10*vur(t,0,.35); P.egX=-.12; P.aO=P.aS=1.25; P.kO=P.kS=.4; Object.assign(P,RUH.saskin); }},
  isaretYukari:{s:2.0,f(t,P){ P.aS=2.92; P.kS=.0; P.y=Math.abs(Math.sin(t*6))*.03; P.gy=.8; P.ak=1; P.aa=.4; P.yn=.8; }},
  isaretAsagi:{s:2.2,f(t,P){ P.aS=.38; P.bS=1.05+Math.sin(t*7)*.10; P.kS=.0; P.egX=.09; P.gy=-.7; P.ak=1; P.aa=.35; P.yn=.8; }},
  gidik:{s:1.15,f(t,P){ P.egZ=Math.sin(t*26)*.07; P.kx=Math.sin(t*26)*.018; P.esne+=Math.sin(t*30)*.022; P.aO=P.aS=.65+Math.sin(t*26)*.12; P.kO=P.kS=.85; P.mg=1; P.ak=1; P.aa=.95; P.yn=1; }},
  don:{s:.9,don:[.05,.75],f(t,P){ P.y=zip(t,.08,.7,.18); P.aO=P.aS=1.35; P.mg=1; P.ak=1; P.aa=.6; }},
  esne:{s:2.3,f(t,P){ const k=Math.sin(Math.min(1,t/2.3)*Math.PI); P.g=1-k*.95; P.aa=k; P.ao=k*.9; P.ak=0; P.aO=.3+k*2.2; P.aS=.3+k*2.0; P.egX=-.12*k; P.esne+=.06*k; }},
  evrim:{s:2.6,don:[.55,1.75],turlar:3,f(t,P){ const c=clamp(t/.5,0,1); P.esne+=-.20*c*(t<.55?1:0)+.16*vur(t,.55,.5)-.16*vur(t,1.75,.24); P.y=zip(t,.52,1.78,.55); P.aO=P.aS=t<.5?.2:2.6; P.mg=1; P.ak=1; P.aa=1; P.yn=1; }}
};
class Maskot{
  constructor(o){
    o=o||{}; this.o=o; this.kok=new T.Group(); this.don=new T.Group(); this.govde=new T.Group(); this.ust=new T.Group(); this.kok.add(this.don); this.don.add(this.govde); this.govde.position.y=.44;
    this.YU={uYer:{value:new T.Vector4(.186,.975,.812,1.16)},uGoz:{value:new T.Vector4(1,1,0,0)},uAgiz:{value:new T.Vector4(.6,0,1,0)},uKas:{value:new T.Vector4(0,0,0,0)},uYnk:{value:new T.Vector4(.5,0,0,0)},uGzt:{value:new T.Vector4(0,0,0,0)},uGozR:{value:lin("#1f7f93")}};
    this.kenar={value:(o.kenar||new T.Color(.30,.42,.55)).clone()}; const sade=!!o.sade, mk=x=>kilMal(Object.assign({sade,kenar:this.kenar,yansi:o.yansi,ton:o.ton},x));
    this.bO={value:.2}; this.bS={value:.2}; const mG=mk({yuz:this.YU}), mL=mk({}), mO=mk({buk:this.bO}), mS=mk({buk:this.bS}); this.mal=[mG,mL,mO,mS];
    const ag=(g,m)=>{ const q=new T.Mesh(g,m); q.castShadow=o.golge!==false; q.receiveShadow=false; return q; }; const ic=new T.Group(); ic.position.y=-.44; this.govde.add(ic); this.ic=ic; ic.add(ag(G_GOVDE(),mG));
    this.kO=ag(G_KOL(1),mO); this.kO.position.set(-.485,.865,.03); this.kS=ag(G_KOL(-1),mS); this.kS.position.set(.485,.865,.03); ic.add(this.kO,this.kS);
    this.lO=ag(G_BACAK(),mL); this.lS=ag(G_BACAK(),mL); this.lO.position.set(-.205,.445,0); this.lS.position.set(.205,.445,0); this.lO.rotation.y=-.13; this.lS.rotation.y=.13; this.don.add(this.lO,this.lS);
    this.aks=new T.Group(); ic.add(this.aks); this.mL=mL; this.mA=mk({cift:true}); this.mal.push(this.mA); this.ag=ag;
    this.P=Object.assign({},POZ); this.V={}; this.t=Math.random()*20; this.kirp=2; this.act=null; this.baz="iyi"; this.hx=0; this.hy=0; this.dy=0; this.aci=0; this.gt=0; this.boy=1; this.boyH=1; this.evre(o.evre||0,o);
  }
  evre(n,o){ o=o||{}; this.ev=n; this.aks.clear(); const L=(EVRE_AKS[n]||EVRE_AKS[0]).slice(); if(o.yeni&&L[0]!=="tac"){ L[0]="noel"; } else if(o.yeni){ const i=L.indexOf("stetoskop"); if(i>=0) L.splice(i,1); L.push("atki"); } if(o.kis&&L.indexOf("stetoskop")<0&&L.indexOf("atki")<0) L.push("atki"); L.forEach(k=>{ const g=AKS[k](), m=this.ag(g,k==="tac"||k==="kep"||k==="stetoskop"?this.mA:this.mL); m.name=k; this.aks.add(m); }); this.boyH=[.86,.94,1,1.05][n]||1; if(!this.ilk){ this.boy=this.boyH; this.ilk=true; } return this; }
  ruh(ad){ this.baz=RUH[ad]?ad:"iyi"; return this; }
  gozTuru(n,sure){ this.gt=n; this.gtS=sure||2; return this; }
  bak(x,y){ this.hx=clamp(x,-1,1); this.hy=clamp(y,-1,1); this.bakT=2.4; return this; }
  dur(){ if(this.act){ const c=this.act.coz; this.act=null; c&&c(); } }
  yap(ad,o){ const Y=YAP[ad]; if(!Y||(az()&&!(o&&o.zorla))) return Promise.resolve(); if(this.act){ if(this.act.oncelik&&!(o&&o.oncelik)) return Promise.resolve(); const c=this.act.coz; c&&c(); } return new Promise(coz=>{ this.act={Y,t:0,s:(o&&o.sure)||Y.s,coz,oncelik:!!(o&&o.oncelik)}; }); }
  tik(dt){
    dt=Math.min(dt,.05); this.t+=dt; const t=this.t, H=Object.assign({},POZ,RUH[this.baz]||{}), yv=az()?0:1;
    H.esne+=Math.sin(t*2.1)*.013*yv; H.aO+=Math.sin(t*2.1+.6)*.035*yv; H.aS+=Math.sin(t*2.1+.2)*.035*yv; H.egZ+=Math.sin(t*.9)*.014*yv; H.bas+=Math.sin(t*.55)*.05*yv;
    if(this.bakT>0){ this.bakT-=dt; H.gx+=this.hx; H.gy+=this.hy; H.bas+=this.hx*.22; H.egX+=-this.hy*.05; } else { H.gx+=Math.sin(t*.43)*.35*yv; H.gy+=Math.sin(t*.31+1)*.18*yv; }
    let don=0; const a=this.act; if(a){ a.t+=dt; const X=Object.assign({},H), w=Math.min(1,a.t/.11)*Math.min(1,Math.max(0,(a.s-a.t)/.2)); a.Y.f(a.t,X,a.t/a.s); for(const k in H) H[k]=lerp(H[k],X[k],w); H.y=X.y; H.esne=X.esne; if(a.Y.don){ const k=clamp((a.t-a.Y.don[0])/(a.Y.don[1]-a.Y.don[0]),0,1); don=(k*k*(3-2*k))*TAU*(a.Y.turlar||1); } if(a.t>=a.s){ this.act=null; a.coz&&a.coz(); } }
    /* yaylı izleme: kollar hafif sarkar, gövde anında */
    const P=this.P,V=this.V,yayli=(k,s,c)=>{ let v=V[k]||0; const n=dt>.02?2:1,h=dt/n; for(let i=0;i<n;i++){ v+=((H[k]-P[k])*s-v*c)*h; P[k]+=v*h; } V[k]=v; };
    ["aO","aS","bO","bS","kO","kS"].forEach(k=>yayli(k,190,17)); ["egX","egZ","bas","kx"].forEach(k=>yayli(k,150,17)); ["lO","lS","uO","uS"].forEach(k=>yayli(k,320,28)); const yk=1-Math.exp(-15*dt),yh=1-Math.exp(-26*dt); ["g","gx","gy","ak","aa","aw","ax","ao","kh","ka","kv","yn"].forEach(k=>{ P[k]+=(H[k]-P[k])*yk; }); P.mg+=(H.mg-P.mg)*yh; P.y=H.y; P.esne=H.esne;
    this.kirp-=dt; let kr=1; if(this.kirp<.15){ kr=Math.abs(this.kirp-.075)/.075; kr=clamp(kr,0,1); if(this.kirp<=0) this.kirp=Math.random()<.16?.32:2+Math.random()*3.4; }
    const U=this.YU; U.uGoz.value.set(P.g*Math.min(1,.02+kr),P.g*Math.min(1,.02+kr),P.gx,P.gy); U.uAgiz.value.set(P.ak,P.aa,P.aw,P.ax); U.uKas.value.set(P.kh,P.ka,P.kv,clamp(P.mg,0,1)); U.uYnk.value.set(P.yn,0,P.ao,0); if(this.gt){ this.gtS-=dt; if(this.gtS<=0) this.gt=0; } U.uGzt.value.x=this.gt;
    const sy=1+P.esne,sx=1/Math.sqrt(sy); this.boy+=(this.boyH-this.boy)*(1-Math.exp(-6*dt)); this.kok.scale.setScalar(this.boy); this.govde.position.set(P.kx,.44+P.y+(sy-1)*.10,0); this.govde.scale.set(sx,sy,sx); this.govde.rotation.set(P.egX,P.bas,P.egZ); this.don.rotation.y=this.aci+don;
    this.kO.rotation.set(-P.bO,0,-P.aO); this.kS.rotation.set(-P.bS,0,P.aS); this.bO.value=P.kO; this.bS.value=P.kS;
    this.lO.position.set(-.205+P.kx*.4,.445+P.y+P.uO,0); this.lS.position.set(.205+P.kx*.4,.445+P.y+P.uS,0); this.lO.rotation.x=P.lO-P.uO*2.2; this.lS.rotation.x=P.lS-P.uS*2.2; this.yuk=P.y*this.boy;
    /* şapka gövdeyi gecikmeyle izler */
    const vy=(P.y-(this.yOn||0))/Math.max(dt,.004); this.yOn=P.y; const hd=clamp(-vy*.016,-.05,.07); this.dy+=(hd-this.dy)*(1-Math.exp(-16*dt)); this.aks.children.forEach(c=>{ if(c.name==="kep"||c.name==="tac"||c.name==="noel"||c.name==="fiyonk"){ c.position.y=Math.max(0,this.dy); } });
  }
  birak(){ this.mal.forEach(m=>m.dispose()); if(this.kok.parent) this.kok.parent.remove(this.kok); }
}

/* ------------------------------------------------------------------ */
/* 4) BOSS'LAR (oyundaki sırayla: apse, kist, çarpık, tartar, kron,     */
/*    kanal, gömülü yirmilik)                                          */
/* ------------------------------------------------------------------ */
const BOSS=[
  {yer:[.180,1.02,.780,1.10],k:()=>{ const c="#ffd7a3",s="#d8402f"; return new Kil().kutu(c,1.06,.84,.86,.36,0,.92,0).kure(c,.25,.27,1.26,.08,{k:.13}).kure(c,.25,-.27,1.26,.08,{k:.13}).elips("#f0a267",.44,.30,.38,0,.60,0,{k:.18}).kure(c,.21,.22,.46,0,{k:.12}).kure(c,.21,-.22,.46,0,{k:.12}).kure(s,.30,.47,.80,.14,{k:.16,pur:.28}).kure("#ffe08a",.10,.66,.86,.24,{k:.06,pur:.2}).kure(s,.17,-.36,1.33,-.02,{k:.12,pur:.28}).kure(s,.12,-.50,.60,.18,{k:.10}).kapsul("#3b2620",[.0,.872,.440],[.185,.838,.415],.046,.050,{k:.02,pur:.7,cila:.1}).kapsul("#3b2620",[.185,.838,.415],[.300,.905,.360],.048,.014,{k:.02,pur:.7,cila:.1}).kapsul("#3b2620",[.0,.872,.440],[-.185,.838,.415],.046,.050,{k:.02,pur:.7,cila:.1}).kapsul("#3b2620",[-.185,.838,.415],[-.300,.905,.360],.048,.014,{k:.02,pur:.7,cila:.1}); },kol:"#ffd7a3",el:"#d8402f",ayk:"#7a2118",goz:"#c62828"},
  {yer:[.170,1.00,.780,1.06],k:()=>{ const c="#cda4e6",s="#5d1f8f"; return new Kil().elips(c,.56,.60,.50,0,.95,0).elips("#b07ad6",.44,.30,.40,0,.56,0,{k:.2}).kure(c,.14,.42,1.36,0,{k:.10}).kure(c,.11,-.46,1.28,.02,{k:.09}).elips("#2a1140",.40,.16,.36,0,1.50,-.06,{k:.03,pur:.35}).kapsul("#2a1140",[0,1.44,.34],[0,1.27,.455],.09,.020,{k:.05,pur:.35}).kure("#e9d2f7",.07,.36,.68,.34,{k:.05}).kure("#e9d2f7",.05,-.40,.76,.30,{k:.04}); },ek:()=>{ const M=new Montaj(), g=new T.CylinderGeometry(.47,.74,.98,28,6,true,Math.PI*.30,Math.PI*1.40), P=g.attributes.position; for(let i=0;i<P.count;i++){ const a=Math.atan2(P.getX(i),P.getZ(i)); P.setY(i,P.getY(i)+(P.getY(i)<-.4?.05*Math.sin(a*9):0)); } g.computeVertexNormals(); const y=new T.CylinderGeometry(.66,.40,.34,28,2,true,Math.PI*.26,Math.PI*1.48); M.ekle(g,"#3a1259",[0,.72,-.02],1,null,{pur:.75,cila:.15}).ekle(g,"#c62850",[0,.72,-.02],[.975,1,.975],null,{pur:.8,cila:.1}).ekle(y,"#3a1259",[0,1.26,-.04],1,null,{pur:.6,cila:.2}).ekle(new T.SphereGeometry(.07,14,10),"#ffc531",[0,.745,.50],1,null,{pur:.2,met:.4}); return M.bitir(); },kol:"#cda4e6",el:"#3a1259",ayk:"#2a1140",goz:"#7b1fa2",uc:1},
  {yer:[.180,1.10,.800,1.02],k:()=>{ const c="#ffb797",s="#d8582b",K=new Kil().kutu(c,.96,.74,.80,.32,-.03,1.04,0,{don:[0,0,.10]}).kure(c,.22,.25,1.38,.04,{k:.12}).kure(c,.19,-.29,1.30,.05,{k:.12}).kutu("#ff9d76",1.08,.44,.92,.20,.10,.58,.06,{k:.10,don:[0,0,-.13]}).kure(s,.10,-.42,1.22,.20,{k:.06}); [[-.30,.800,.440,.2],[-.13,.770,.500,-.25],[.05,.745,.520,.12],[.22,.725,.505,-.2],[.39,.700,.440,.3]].forEach(([x,y,z,a],i)=>K.kutu("#fff8e6",.120,.17,.09,.036,x,y,z,{don:[0,0,a],k:.012,pur:.25})); return K; },agizsiz:1,kol:"#ffb797",el:"#d8582b",ayk:"#8a2f10",goz:"#d84315"},
  {yer:[.180,1.02,.790,1.08],k:()=>{ const c="#f4e27a",s="#8f8420",K=new Kil().kutu(c,1.10,.86,.88,.34,0,.92,0,{pur:.7}).kure(c,.24,.27,1.26,.06,{k:.10,pur:.7}).kure(c,.24,-.27,1.26,.06,{k:.10,pur:.7}).elips("#d9c24d",.46,.28,.40,0,.56,0,{k:.16,pur:.75}); [[.52,1.22,.10,.17],[-.55,1.10,.12,.19],[.50,.66,.24,.15],[-.44,.62,.28,.17],[.12,1.45,-.02,.18],[-.18,1.44,.06,.14],[.57,.92,.02,.15],[0,.52,.40,.13],[-.58,.80,.02,.14]].forEach(([x,y,z,r],i)=>K.kutu(i%2?s:"#a89a2d",r*1.8,r*1.5,r*1.7,r*.32,x,y,z,{don:[i,i*1.7,i*.6],k:.03,pur:.85,cila:.1})); return K; },kol:"#a89a2d",el:"#8f8420",ayk:"#5a5314",goz:"#827717",iri:1.25},
  {yer:[.176,.98,.770,1.06],k:()=>{ const c="#a5defb",s="#0f6aa8",K=new Kil().kutu(c,1.02,.80,.82,.33,0,.88,0).kure(c,.23,.26,1.18,.10,{k:.12}).kure(c,.22,-.27,1.16,.10,{k:.12}).elips("#7cc4ea",.42,.30,.37,0,.58,0,{k:.18}).kure(c,.21,.21,.46,0,{k:.12}).kure(c,.21,-.21,.46,0,{k:.12}); [[.02,1.42,.30],[.20,1.36,-.35],[-.20,1.40,.55],[-.42,1.34,-.3],[.42,1.40,.2]].forEach(([x,y,a])=>K.kutu("#e8f8ff",.20,.26,1.2,.02,x,y,0,{don:[0,0,a],cik:1,k:.012,pur:.7,cila:.1})); K.kapsul(s,[.06,1.24,.40],[.16,1.08,.44],.013,.010,{boya:1,k:.012}).kapsul(s,[.16,1.08,.44],[.08,.98,.44],.012,.008,{boya:1,k:.012}).kapsul(s,[.16,1.08,.44],[.30,1.02,.42],.011,.006,{boya:1,k:.012}); return K; },ek:()=>AKS.tac(),ekYer:[.10,-.10,.02,-.28,.92],kol:"#a5defb",el:"#0f6aa8",ayk:"#0b3f66",goz:"#0277bd"},
  {yer:[.172,1.02,.790,1.08],k:()=>{ const c="#ff9c9f",s="#c4262e",K=new Kil().elips(c,.54,.50,.46,0,.98,0).kure(c,.22,.24,1.34,.03,{k:.14}).kure(c,.22,-.24,1.34,.03,{k:.14}).elips("#f0666c",.48,.30,.42,0,.58,0,{k:.18}); [[.24,1.42,0,.40,1.72,.06,.30,1.88,.10],[-.24,1.42,0,-.42,1.68,.08,-.34,1.86,.14],[0,1.40,-.04,.04,1.70,-.02,-.08,1.86,.04]].forEach(p=>{ K.kapsul(s,[p[0],p[1],p[2]],[p[3],p[4],p[5]],.090,.062,{k:.07}).kapsul(s,[p[3],p[4],p[5]],[p[6],p[7],p[8]],.062,.034,{k:.05}).kure("#ffd9a8",.052,p[6],p[7],p[8],{k:.03}); }); [[.36,.50,.16],[-.36,.50,.16],[.18,.44,.32],[-.18,.44,.32]].forEach(([x,y,z],i)=>K.kapsul(s,[x,y,z],[x*1.45,y-.30,z*1.4],.090,.050,{k:.07}).kapsul(s,[x*1.45,y-.30,z*1.4],[x*1.75,y-.34,z*1.7+.08],.050,.030,{k:.05})); return K; },kol:"#c4262e",el:"#ff9c9f",ayk:"#8d141b",goz:"#b71c1c",bacaksiz:1},
  {yer:[.176,1.04,.800,1.06],k:()=>{ const c="#bfe6bf",s="#2c7a3a",K=new Kil().kutu(c,1.02,.80,.84,.34,.03,.98,0,{don:[0,0,-.22]}).kure(c,.23,.32,1.27,.09,{k:.12}).kure(c,.23,-.18,1.36,.09,{k:.12}).kure(c,.21,.04,1.30,-.16,{k:.12}).kapsul("#e9f3cf",[.30,.70,-.05],[.56,.36,-.10],.17,.08,{k:.12}).elips("#ff8f9c",.86,.34,.66,0,.24,0,{k:.05,pur:.35}).kure("#ff8f9c",.24,.56,.46,.18,{k:.14,pur:.35}).kure("#ff8f9c",.26,-.54,.50,.16,{k:.14,pur:.35}).kure("#ff8f9c",.20,.0,.42,.44,{k:.14,pur:.35}).kure(s,.07,-.30,1.42,.18,{k:.05}).kure(s,.05,.42,1.12,.28,{k:.04}); return K; },kol:"#bfe6bf",el:"#2c7a3a",ayk:"#1b5e20",goz:"#1b5e20",bacaksiz:1}
];
const YAPB={
  vuruldu:{s:.55,f(t,P){ const k=Math.max(0,1-t/.55); P.egZ=Math.sin(t*44)*.17*k; P.kx=Math.sin(t*44)*.06*k; P.esne+=-.16*vur(t,0,.2)+.06*vur(t,.2,.2); P.aO=P.aS=1.7*k+.3; P.g=.25; P.ao=.9; P.aa=.9; }},
  saldir:{s:.95,f(t,P){ const k=vur(t,.24,.42); P.esne+=-.14*vur(t,0,.26)+.10*k; P.oz=k*.65; P.egX=k*.28; P.aO=P.aS=2.5-1.3*k; P.bO=P.bS=k*1.2; P.aa=1; P.g=1.05; }},
  gul:{s:1.5,f(t,P){ P.y=Math.abs(Math.sin(t*11))*.05; P.esne+=Math.sin(t*22)*.03; P.egX=-.12; P.aa=.95; P.ak=1; P.aO=P.aS=.75; P.kO=P.kS=.9; }},
  gel:{s:1.1,f(t,P){ P.y=Math.max(0,1.9*(1-t/.42))*(t<.42?1:0); P.esne+=t<.42?.12:-.24*vur(t,.42,.30)+.06*vur(t,.7,.2); P.aO=P.aS=t<.42?2.5:1.1; P.aa=.9; }},
  yenildi:{s:1.8,f(t,P){ const k=clamp(t/.9,0,1); P.egZ=k*.35+Math.sin(t*9)*.05; P.esne+=-.12*k; P.g=.02; P.ak=-.9; P.aa=.2; P.aO=P.aS=.1; P.kucul=clamp((t-1.05)/.6,0,1); }}
};
class Boss extends Maskot{
  constructor(i,o){ super(Object.assign({},o,{evre:0})); const D=BOSS[i]||BOSS[0]; this.D=D; this.aks.clear(); this.ic.children[0].geometry=geo("boss"+i,()=>D.k().bitir(H0()*1.05,{golge:.26})); this.YU.uYer.value.set(...D.yer); this.YU.uGozR.value.copy(lin(D.goz)); this.fang=D.uc||.9;
    const boya=(g,k,c2)=>geo("b"+i+k,()=>{ const n=g.clone(),C=n.attributes.aKR,M=n.attributes.aKM; const a=lin(D.kol),b=lin(c2); for(let v=0;v<C.count;v++){ const el=C.getZ(v)>C.getX(v)*1.15, w=el||k==="l"; const q=w?b:a; C.setXYZW(v,Math.round(255*Math.sqrt(q.r)),Math.round(255*Math.sqrt(q.g)),Math.round(255*Math.sqrt(q.b)),C.getW(v)); } C.array=C.array.slice?C.array:C.array; return n; });
    /* BufferAttribute normalized: ham 0..255 yazmak için dizi üzerinden boyanır */
    const boyaH=(g,k,ayak)=>geo("bh"+i+k,()=>{ const n=g.clone(), s=n.attributes.aKR.array=new Uint8Array(g.attributes.aKR.array), P=n.attributes.position, a=lin(D.kol), b=lin(D.el), c=lin(D.ayk); for(let v=0;v<P.count;v++){ const r=s[v*4],bl=s[v*4+2], yz=P.getY(v), q= ayak? (yz<-.24?c:a) : (bl>r+18?b:a); s[v*4]=255*Math.sqrt(q.r); s[v*4+1]=255*Math.sqrt(q.g); s[v*4+2]=255*Math.sqrt(q.b); } return n; });
    this.kO.geometry=boyaH(G_KOL(1),"o"); this.kS.geometry=boyaH(G_KOL(-1),"s"); const g=boyaH(G_BACAK(),"l",true); this.lO.geometry=g; this.lS.geometry=g; if(D.bacaksiz){ this.lO.visible=this.lS.visible=false; } if(D.iri){ this.kO.scale.setScalar(D.iri); this.kS.scale.setScalar(D.iri); }
    if(D.ek){ const m=this.ag(D.ek(),this.mA); if(D.ekYer){ const e=D.ekYer; m.position.set(e[0],e[1],e[2]); m.rotation.z=e[3]; m.scale.setScalar(e[4]); } this.aks.add(m); }
    this.boy=this.boyH=1.06; this.baz="kizgin"; this.vurK=0; this.oz=0; this.kucul=0; }
  yap(ad,o){ const Y=YAPB[ad]; if(!Y) return super.yap(ad,o); if(az()) return Promise.resolve(); if(this.act) this.act.coz&&this.act.coz(); if(ad==="vuruldu") this.vurK=1; return new Promise(coz=>{ this.act={Y,t:0,s:Y.s,coz}; if(ad==="yenildi") this.bitti=true; }); }
  tik(dt){ if(this.bitti&&!this.act){ this.kok.visible=false; return; } const a=this.act; super.tik(dt); const U=this.YU; U.uGzt.value.y=1; U.uYnk.value.w=this.D.agizsiz?0:this.fang; if(this.D.agizsiz){ U.uAgiz.value.set(0,0,.001,9); U.uYnk.value.x*=.6; }
    this.vurK=Math.max(0,this.vurK-dt*3.2); this.mal.forEach(m=>{ m.userData.vur.value.set(1,.16,.10,this.vurK*.62); }); let X=null; if(a){ X=Object.assign({oz:0,kucul:0},POZ); a.Y.f(a.t,X,a.t/a.s); } this.oz+=((X?X.oz||0:0)-this.oz)*(1-Math.exp(-18*dt)); this.don.position.z=this.oz; const k=X?X.kucul||0:0; if(k) this.kok.scale.setScalar(this.boy*(1-k*.92)); }
}

/* ------------------------------------------------------------------ */
/* 5) EŞYALAR                                                          */
/* ------------------------------------------------------------------ */
/* a gövde, b oluk, m kuşak, t taş, ic kadife, g gövde parlaklığı */
const SND=[ {a:"#b06a36",b:"#8a4b22",m:"#d9914b",t:"#ffd9a0",ic:"#7d2f1f",g:{pur:.5,cila:.5}}, {a:"#3f79c9",b:"#28549a",m:"#dfe8ef",t:"#8fe3ff",ic:"#1f3f7d",g:{pur:.5,cila:.5}}, {a:"#ffb01a",b:"#c97a00",m:"#7a35d6",t:"#ff3d74",ic:"#8f1244",g:{pur:.27,met:.42,cila:.9}} ];
function sandikYap(t,sade){
  const R=SND[t]||SND[0], G=new T.Group(), mal=kilMal({sade,yansi:1}), MM={pur:.24,met:.62,cila:.8}, W=1.30,D=.90,Y=.56;
  const g=geo("sandikG"+t,()=>{ const M=new Montaj(); M.kutu(R.a,W,Y-.09,D,0,(Y-.09)/2+.03,0,Object.assign({r:.07},R.g)); [1,2].forEach(i=>M.kutu(R.b,W*1.004,.022,D*1.004,0,.03+Y*(i/3),0,{r:.008,pur:.7,cila:.1})); [-1,1].forEach(k=>{ [-W/2+.10,W/2-.10].forEach(x=>M.kutu(R.m,.155,Y+.01,.085,x,(Y+.01)/2+.02,k*(D/2-.0175),Object.assign({r:.032},MM))); M.kutu(R.m,W+.05,.10,.10,0,Y-.0125,k*(D/2-.025),Object.assign({r:.032},MM)).kutu(R.m,.10,.10,D+.05,k*(W/2-.025),Y-.0125,0,Object.assign({r:.032},MM)); }); M.kutu(R.m,W+.05,.085,D+.05,0,.065,0,Object.assign({r:.03},MM)); M.kutu(R.m,.30,.32,.07,0,Y-.055,D/2+.025,Object.assign({r:.03},MM)).ekle(new T.CylinderGeometry(.052,.052,.05,18),"#3a2508",[0,Y-.03,D/2+.055],1,[Math.PI/2,0,0],{pur:.6}).kutu("#3a2508",.034,.10,.04,0,Y-.085,D/2+.055,{r:.012,pur:.6});
    M.kutu(R.ic,W-.10,.02,D-.10,0,Y-.055,0,{r:.005,pur:.95,cila:0}); [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>M.ekle(new T.SphereGeometry(.045,12,8),R.m,[a*(W/2-.10),Y-.01,b*(D/2+.022)],[1,1,.6],null,MM)); return M.bitir(); });
  const k=geo("sandikK"+t,()=>{ const M=new Montaj(), yr=(r,w)=>{ const q=new T.CylinderGeometry(r,r,w,28,1,false,0,Math.PI); q.rotateZ(Math.PI/2); q.rotateX(0); return q; }; const kap=(r,w,c,x,o)=>{ const n=20,P=[],N=[],I=[]; for(let i=0;i<=n;i++){ const a=i/n*Math.PI; for(const s of [-1,1]){ P.push(s*w/2,Math.sin(a)*r*.80,Math.cos(a)*r); N.push(0,Math.sin(a),Math.cos(a)); } } for(let i=0;i<n;i++){ const a=i*2; I.push(a,a+1,a+2,a+1,a+3,a+2); } for(const s of [-1,1]){ const o0=P.length/3; P.push(s*w/2,0,0); N.push(s,0,0); for(let i=0;i<=n;i++){ const a=i/n*Math.PI; P.push(s*w/2,Math.sin(a)*r*.80,Math.cos(a)*r); N.push(s,0,0); } for(let i=0;i<n;i++) s>0?I.push(o0,o0+2+i,o0+1+i):I.push(o0,o0+1+i,o0+2+i); } const q=new T.BufferGeometry(); q.setAttribute("position",new T.Float32BufferAttribute(P,3)); q.setAttribute("normal",new T.Float32BufferAttribute(N,3)); q.setIndex(I); M.ekle(q,c,[x,0,D/2],1,null,o); };
    kap(D/2,W,R.a,0,R.g); [-W/2+.10,W/2-.10].forEach(x=>kap(D/2+.028,.155,R.m,x,MM)); kap(D/2+.012,.030,R.b,-.20,{pur:.7}); kap(D/2+.012,.030,R.b,.20,{pur:.7}); M.kutu(R.m,W+.05,.075,D+.05,0,.035,D/2,Object.assign({r:.03},MM)); M.kutu(R.m,.20,.17,.075,0,.045,D+.030,Object.assign({r:.03},MM)); if(t===2) M.ekle(new T.OctahedronGeometry(.085,1),R.t,[0,.40,D-.05],[1,1,.7],[-.5,0,0],{pur:.08,cila:1,isi:.15,duz:1}); M.kutu(R.ic,W-.10,.02,D-.10,0,-.012,D/2,{r:.005,pur:.95,cila:0}); return M.bitir(); });
  /* hazine: tümsek + altın açıyla dizilen jetonlar + taşlar; kapak kapalıyken gizli */
  const y=geo("sandikY"+t,()=>{ const M=new Montaj(), n=t?34:26, JJ={pur:.22,met:.45,cila:1}; M.ekle(new T.SphereGeometry(1,24,9,0,TAU,0,Math.PI/2),"#c97c06",[0,0,0],[W*.43,.20,D*.41],null,{pur:.5,met:.3,cila:.4}); for(let i=0;i<n;i++){ const r=Math.sqrt((i+.5)/n), a=i*2.39996, x=Math.cos(a)*r*W*.385, z=Math.sin(a)*r*D*.35; M.ekle(new T.CylinderGeometry(.10,.10,.034,16),i%3?"#ffc12a":"#ffdc6a",[x,.20*Math.sqrt(Math.max(0,1-r*r))+.016,z],1,[Math.sin(i*1.9)*.40+z*.7,0,Math.cos(i*2.7)*.40-x*.7],JJ); } (t?[[-.29,.20,.13,"#ff4f74"],[.30,.18,.10,"#2fa4ff"],[.03,.27,.12,"#8a5cff"]].slice(0,t+1):[]).forEach(q=>M.ekle(new T.OctahedronGeometry(.095,0),q[3],[q[0],q[1],q[2]],[1,1.15,1],[.3,q[0]*3,.35],{pur:.06,cila:1,isi:.14,duz:1})); return M.bitir(); });
  const go=new T.Mesh(g,mal), ka=new T.Mesh(k,mal), men=new T.Group(); men.position.set(0,Y+.045,-D/2); men.add(ka); go.castShadow=ka.castShadow=true; G.add(go,men);
  const yi=new T.Mesh(y,mal); yi.visible=false; G.add(yi);
  /* ışık huzmesi: saydam tuvalin alfasına dokunmadan yalnız renk ekler */
  const isik=new T.Mesh(new T.CylinderGeometry(.98,.40,1.55,28,1,true),new T.ShaderMaterial({uniforms:{uK:{value:0}},vertexShader:"varying float vH;varying vec3 vN,vV;void main(){vH=position.y/1.55+.5;vN=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);vV=-m.xyz;gl_Position=projectionMatrix*m;}",fragmentShader:"uniform float uK;varying float vH;varying vec3 vN,vV;void main(){float f=abs(dot(normalize(vN),normalize(vV)));float a=f*f*f*pow(1.-vH,1.7)*uK;gl_FragColor=vec4(vec3(.36,.25,.07)*a,0.);}",transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})); isik.scale.z=.66; isik.position.y=Y+.80; isik.visible=false; isik.renderOrder=5; G.add(isik);
  const S={kok:G,t:0,ac:0,sl:0,acH:0,renk:R,ziplaT:-1, salla(){ S.sl=1; }, acil(){ S.acH=1; }, kapa(){ S.acH=0; S.ac=0; },
    tik(dt){ S.t+=dt; S.ac+=(S.acH-S.ac)*(1-Math.exp(-9*dt)); if(S.acH) S.sl=0; const tit=S.sl? Math.sin(S.t*46)*.05*S.sl : 0; G.rotation.z=tit; G.position.y=(S.sl?Math.abs(Math.sin(S.t*23))*.05*S.sl:0); men.rotation.x=-S.ac*1.95-(S.sl?Math.abs(Math.sin(S.t*31))*.07*S.sl:0); const v=S.ac>.04; yi.visible=isik.visible=v; if(v){ yi.scale.y=.25+.75*S.ac; yi.position.y=Y-.05-.07*(1-S.ac); isik.material.uniforms.uK.value=S.ac*(.88+.12*Math.sin(S.t*2.6)); } const n=Math.sin(S.t*1.7)*.012; G.scale.set(1-n,1+n,1-n); },
    birak(){ mal.dispose(); isik.geometry.dispose(); isik.material.dispose(); } };
  return S;
}
/* şans çarkı: dilim yüzü 2B tuvalde çizilir, gövde ve pimler 3B */
function carkYap(D,ciz,sade){
  const G=new T.Group(), d=new T.Group(), n=D.length, mal=kilMal({sade,yansi:1}), R=1.30, MM={pur:.25,met:.6,cila:.8};
  const cv=document.createElement("canvas"); cv.width=cv.height=1024; ciz(cv.getContext("2d"),1024,D); const dk=new T.CanvasTexture(cv); dk.encoding=T.sRGBEncoding; dk.anisotropy=8; const yuz=new T.Mesh(new T.CircleGeometry(R-.06,72),new T.MeshBasicMaterial({map:dk})); yuz.position.z=.085; d.add(yuz);
  const M=new Montaj(); M.ekle(new T.CylinderGeometry(R,R,.15,72),"#ffffff",[0,0,0],1,[Math.PI/2,0,0],{pur:.4}).ekle(new T.TorusGeometry(R,.095,14,72),"#ffc52e",[0,0,.03],1,null,MM); for(let i=0;i<n*2;i++){ const a=i/(n*2)*TAU; M.ekle(new T.SphereGeometry(i%2?.034:.048,12,9),i%2?"#fff3cf":"#ff6b57",[Math.cos(a)*R,Math.sin(a)*R,.13],1,null,{pur:.2,cila:1,isi:i%2?.25:0}); } M.ekle(new T.CylinderGeometry(.24,.28,.12,32),"#ffc52e",[0,0,.13],1,[Math.PI/2,0,0],MM).ekle(new T.SphereGeometry(.17,22,14),"#ff6b57",[0,0,.19],[1,1,.55],null,{pur:.2,cila:1}); const go=new T.Mesh(M.bitir(),mal); go.castShadow=true; d.add(go); G.add(d);
  const I=new Montaj(); I.ekle(new T.ConeGeometry(.15,.36,20),"#ff6b57",[0,-.14,0],[1,1,.55],[Math.PI,0,0],{pur:.25,cila:1}).ekle(new T.SphereGeometry(.105,18,12),"#ffc52e",[0,.05,.02],1,null,MM); const ib=new T.Group(), im=new T.Mesh(I.bitir(),mal); ib.add(im); ib.position.set(0,R+.18,.20); G.add(ib);
  const S={kok:G,disk:d,a:0,cev:null,ig:0,on:0,
    /* k numaralı dilimde durur; pim sesleri için tikla() çağrılır */
    cevir(k,tikla){ return new Promise(coz=>{ const dil=TAU/n, hed=(k+.5)*dil+(Math.random()-.5)*dil*.55, a0=S.a, tur=6, a1=a0+((hed-a0)%TAU+TAU)%TAU+tur*TAU; S.cev={t:0,s:4.4,a0,a1,coz,tikla}; }); },
    tik(dt){ const c=S.cev; if(c){ c.t+=dt; const k=Math.min(1,c.t/c.s), e=1-Math.pow(1-k,3.6), w=k<.06?-.10*Math.sin(k/.06*Math.PI):0, y=c.a0+(c.a1-c.a0)*e+w; const p=Math.floor(y/(TAU/n)); if(p!==S.on){ S.on=p; S.ig=Math.min(.55,.16+Math.abs(y-S.a)*4); c.tikla&&c.tikla(1-k); } S.a=y; if(k>=1){ S.cev=null; S.a%=TAU; c.coz(); } } else if(!az()) S.a+=dt*0; d.rotation.z=S.a; S.ig+=(0-S.ig)*(1-Math.exp(-14*dt)); ib.rotation.z=S.ig; },
    birak(){ mal.dispose(); dk.dispose(); yuz.geometry.dispose(); yuz.material.dispose(); go.geometry.dispose(); im.geometry.dispose(); } };
  return S;
}
const yildizGeo=()=>geo("yildiz",()=>{ const s=new T.Shape(); for(let i=0;i<10;i++){ const a=i/10*TAU+Math.PI/2,r=i%2?.215:.46; i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r); } s.closePath(); const g=new T.ExtrudeGeometry(s,{depth:.10,bevelEnabled:true,bevelSize:.075,bevelThickness:.085,bevelSegments:5,curveSegments:2}); g.translate(0,0,-.05); return g; });
const ESYA={
  yildiz:M=>M.ekle(yildizGeo(),"#ffbe12",[0,.62,0],1.35,null,{pur:.24,met:.06,cila:1,isi:.20}),
  jeton:M=>{ M.ekle(new T.CylinderGeometry(.60,.60,.15,48),"#f7a80c",[0,.62,0],1,[Math.PI/2,0,0],{pur:.26,met:.24,cila:.9,isi:.12}).ekle(new T.TorusGeometry(.55,.075,12,48),"#ffca38",[0,.62,.06],1,null,{pur:.22,met:.24,cila:1,isi:.12}); const s=new T.Shape(); s.moveTo(0,.20); s.bezierCurveTo(-.12,.32,-.36,.30,-.33,.02); s.bezierCurveTo(-.30,-.12,-.25,-.16,-.23,-.28); s.bezierCurveTo(-.21,-.42,-.08,-.42,-.07,-.24); s.bezierCurveTo(-.05,-.13,.05,-.13,.07,-.24); s.bezierCurveTo(.08,-.42,.21,-.42,.23,-.28); s.bezierCurveTo(.25,-.16,.30,-.12,.33,.02); s.bezierCurveTo(.36,.30,.12,.32,0,.20); M.ekle(new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelSize:.02,bevelThickness:.025,bevelSegments:3}),"#fff0bf",[0,.64,.075],.98,null,{pur:.3,met:.2,cila:1}); return M; },
  kupa:M=>{ const A={pur:.22,met:.22,cila:1,isi:.14}, p=[[.0,.52],[.10,.53],[.12,.62],[.26,.72],[.40,.90],[.44,1.10],[.46,1.24],[.42,1.24],[.40,1.12],[.0,1.02]].map(q=>new T.Vector2(q[0],q[1])); M.ekle(new T.LatheGeometry(p,40),"#ffc21a",[0,0,0],1,null,A).ekle(new T.TorusGeometry(.445,.034,10,40),"#ffd75e",[0,1.24,0],1,[Math.PI/2,0,0],A); [-1,1].forEach(s=>M.ekle(new T.TorusGeometry(.19,.042,10,24,Math.PI*1.2),"#ffc21a",[s*.45,1.02,0],1,[0,0,s>0?-1.9:Math.PI-1.25+.0],A)); M.ekle(new T.CylinderGeometry(.075,.13,.18,24),"#e79c0b",[0,.44,0],1,null,A).kutu("#6b3f1f",.56,.24,.56,0,.22,0,{r:.05,pur:.5,cila:.6}).ekle(yildizGeo(),"#fff3cf",[0,1.0,.40],[.34,.34,.34],[-.12,0,0],{pur:.25,cila:1}); return M; },
  hediye:M=>{ M.kutu("#ff6b57",.92,.66,.92,0,.36,0,{r:.08,pur:.45}).kutu("#ff8576",1.02,.22,1.02,0,.76,0,{r:.07,pur:.45}).kutu("#ffd34d",.20,.90,1.05,0,.44,0,{r:.03,pur:.35}).kutu("#ffd34d",1.05,.90,.20,0,.44,0,{r:.03,pur:.35}); [-1,1].forEach(s=>M.ekle(new T.TorusGeometry(.17,.065,10,22),"#ffd34d",[s*.17,1.02,0],[1,.8,1],[0,0,s*.55],{pur:.35})); M.ekle(new T.SphereGeometry(.10,14,10),"#ffbf1f",[0,.95,0],1,null,{pur:.35}); return M; },
  kart:M=>{ [["#7a5cff",-.16,.05,-.10,.16],["#12b5a0",.10,.02,.0,-.05],["#ffffff",.0,.0,.14,-.20]].forEach(([c,x,y,z,a])=>M.kutu(c,.80,1.08,.07,x,.68+y,z,{r:.032,don:[0,.12,a],pur:.35,cila:.8})); M.ekle(yildizGeo(),"#ffc21a",[.0,.68,.215],[.52,.52,.4],[0,.12,-.20],{pur:.25,cila:1}); return M; },
  kitap:M=>{ M.kutu("#12b5a0",1.02,.16,.80,0,.13,0,{r:.05,pur:.5}).kutu("#fff8ea",.95,.13,.73,.04,.13,.02,{r:.02,pur:.9,cila:0}).kutu("#ff6b57",.94,.16,.74,.04,.31,.02,{r:.05,don:[0,.22,0],pur:.5}).kutu("#fff8ea",.87,.13,.67,.075,.31,.04,{r:.02,don:[0,.22,0],pur:.9,cila:0}).kutu("#7a5cff",.88,.16,.70,-.02,.49,0,{r:.05,don:[0,-.12,0],pur:.5}).kutu("#fff8ea",.81,.13,.63,.02,.49,.025,{r:.02,don:[0,-.12,0],pur:.9,cila:0}); return M; },
  alev:null
};
function esyaYap(ad,sade){ const g=geo("esya:"+ad,()=>{ const M=new Montaj(); ESYA[ad](M); return M.bitir(); }), mal=kilMal({sade,yansi:1.05}), m=new T.Mesh(g,mal), G=new T.Group(); m.castShadow=true; G.add(m); let t=0; return {kok:G,ag:m,tik(dt){ t+=dt; if(!az()){ G.rotation.y=Math.sin(t*1.3)*.45; m.position.y=Math.sin(t*2)*.03; } },birak(){ mal.dispose(); }}; }
/* seramik diş, kristal vb. küçük model gereksinimleri için dışarı açılan araçlar */

/* ------------------------------------------------------------------ */
/* 6) VİTRİN: tek çizici, tek kare döngüsü                              */
/* ------------------------------------------------------------------ */
const V={r:null,c:null,yigin:[],raf:0,son:0,bozuk:false,kad:2,mob:true,bekle:0};
function cizici(){
  if(GX&&GX.DERLEME&&GX.DERLEME.hata) return null;   // bu cihaz gölgelendiricileri kuramıyor: her yerde çizim yedekleri kullanılır
  if(V.r) return V.r; if(V.bozuk||!hazirla()) return null;
  try{
    const c=document.createElement("canvas"); c.className="mk-tuval"; c.setAttribute("aria-hidden","true"); const r=new T.WebGLRenderer({canvas:c,alpha:true,antialias:true,powerPreference:"high-performance"}); r.outputEncoding=T.sRGBEncoding; r.debug.checkShaderErrors=/[?&]gl=1/.test(location.search); r.setClearColor(0x000000,0); r.shadowMap.enabled=true; r.shadowMap.type=T.PCFSoftShadowMap;
    V.mob=(()=>{ try{ return matchMedia("(pointer:coarse)").matches||innerWidth<760; }catch(e){ return true; } })(); V.kad=GX.kalite.baslangic(V.mob).kademe; INCE=V.kad>=2?1:V.kad===1?1.15:1.35; V.r=r; V.c=c; KEN.value=new T.Color(.30,.42,.55); TON.value=new T.Color(1,1,1);
    c.addEventListener("webglcontextlost",e=>{ e.preventDefault(); V.kayip=true; cancelAnimationFrame(V.raf); V.raf=0; });
    /* bağlam geri gelince eski katmanlar bırakılır; lobi kendini yeniden kurar */
    c.addEventListener("webglcontextrestored",()=>{ V.kayip=false; V.yigin.slice().reverse().forEach(k=>{ try{ k.birak(); }catch(e){} }); document.dispatchEvent(new CustomEvent("vitrin:yeniden")); });
    return r;
  }catch(e){ console.warn("vitrin",e); V.bozuk=true; return null; }
}
const tepe=()=>V.yigin[V.yigin.length-1]||null;
function boyutla(K){ const w=Math.max(2,K.kap.clientWidth), h=Math.max(2,K.kap.clientHeight); if(w===K.w&&h===K.h&&V.sahip===K) return; K.w=w; K.h=h; V.sahip=K; const pr=Math.min(window.devicePixelRatio||1,K.enPr||(V.kad>=2?2.2:V.kad===1?1.7:1.35)); K.pr=pr; V.r.setPixelRatio(pr); V.r.setSize(w,h,false); K.boyut&&K.boyut(w,h,pr); }
function dongu(){ if(V.raf||V.kayip) return; V.son=performance.now(); const f=t=>{ V.raf=0; const K=tepe(); if(!K||document.hidden||V.kayip){ return; } if(!K.kap.isConnected){ K.birak(); dongu(); return; } V.raf=requestAnimationFrame(f); if(V.bekle){ V.son=t; return; } const ham=(t-V.son)/1000; if(ham<((V.pil||(K.uyuk&&K.uyuk(t)))?.030:.0145)) return; V.son=t; if(V.sahip!==K||(V.say=(V.say||0)+1)%8===0) boyutla(K); K.kare(Math.min(.05,Math.max(.001,ham)),t,ham); }; V.raf=requestAnimationFrame(f); }
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) dongu(); });
/* sahne katmanını kabın içine yerleştirir; bırakılınca altındaki sürer */
function katKoy(K){ const alt=tepe(); if(alt&&alt.don) alt.don(); V.yigin.push(K); V.sahip=null; K.kap.prepend(V.c); boyutla(K); dongu(); }
function katAl(K){ const i=V.yigin.indexOf(K); if(i<0) return; const ust=i===V.yigin.length-1; V.yigin.splice(i,1); if(!ust) return; const n=tepe(); V.sahip=null; if(n){ if(n.kap.isConnected){ n.kap.prepend(V.c); n.coz&&n.coz(); } } else if(V.c.parentNode) V.c.remove(); dongu(); }

/* Programları perde arkasında topluca derletir. İlk çağrıda vitrin ve küçük resim malzemeleri de katılır;
   bu örnekler bırakılmaz, böylece programlar silinip yeniden derlenmez. Beklerken hiçbir kare çizilmez. */
let ORNEK=null;
function ornekler(){ if(ORNEK) return []; const sade=V.kad===0, sc=new T.Scene(), g=new T.PlaneGeometry(.1,.1), yuz={}; ["uYer","uGoz","uAgiz","uKas","uYnk","uGzt"].forEach(k=>yuz[k]={value:new T.Vector4()}); yuz.uGozR={value:new T.Color()}; isiklar(sc);
  [kilMal({sade,yuz}),kilMal({sade}),kilMal({sade,cift:true}),GX.koseMalzeme(false)].forEach(m=>sc.add(new T.Mesh(g,m))); ORNEK=sc; return [{sahne:sc,kamera:new T.PerspectiveCamera(),hedef:null}]; }
function isit(L){ const r=cizici(); if(!r) return Promise.resolve(false); V.bekle++; let p; try{ p=GX.isit(r,(L||[]).concat(ornekler())); }catch(e){ p=Promise.resolve(false); } return p.catch(()=>false).then(x=>{ V.bekle--; return x; }); }

/* saydam vitrin: karakter, boss, sandık, çark, eşya ... */
function golgeLekesi(){ const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uK:{value:.34}},vertexShader:"varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:"varying vec2 q; uniform float uK; void main(){ float a=exp(-dot(q,q)*3.2)*uK*smoothstep(1.,.55,length(q)); gl_FragColor=vec4(.03,.10,.16,a); }"}); const g=new T.PlaneGeometry(1,1); g.rotateX(-Math.PI/2); const me=new T.Mesh(g,m); me.renderOrder=-1; return me; }
function isiklar(sc){ const an=new T.DirectionalLight(0xfff0dc,.62); an.position.set(-2.8,3.8,3.9); const ark=new T.DirectionalLight(0x9fd4ff,.62); ark.position.set(3.4,2.4,-3.2); const ark2=new T.DirectionalLight(0xffa98f,.38); ark2.position.set(-3.8,1.2,-2.4); sc.add(an,ark,ark2,new T.HemisphereLight(0xdff0ff,0xe8b79a,.20)); }
/* yerles(kap,{tur:"maskot"|"boss"|"sandik"|"cark"|"esya", ...}) → vitrin tutamağı ya da null
   ortak: H.yap(ad) · H.patlat(tur,{x,y,z,n,...}) · H.birak() · H.nesne */
function yerles(kap,o){
  o=o||{}; const r=cizici(); if(!r||!kap) return null; const sade=V.kad===0, sc=new T.Scene(), cam=new T.PerspectiveCamera(o.fov||26,1,.1,60);
  isiklar(sc);
  const L=[], ekle=n=>{ sc.add(n.kok); L.push(n); return n; }; let N=null, orta=.80, boy=1.95, lk=null;
  if(o.tur==="boss"){ N=ekle(new Boss(o.i||0,{sade,kenar:new T.Color(.55,.32,.5)})); orta=.92; boy=2.35; }
  else if(o.tur==="sandik"){ N=ekle(sandikYap(o.t||0,sade)); orta=.62; boy=2.0; N.kok.rotation.y=-.42; const g=new T.Group(); sc.remove(N.kok); g.rotation.y=-.42; N.kok.rotation.y=0; g.add(N.kok); sc.add(g); }
  else if(o.tur==="cark"){ N=ekle(carkYap(o.dilim,o.ciz,sade)); orta=.04; boy=3.35; }
  else if(o.tur==="esya"){ N=ekle(esyaYap(o.ad||"yildiz",sade)); orta=.66; boy=1.75; }
  else { N=ekle(new Maskot({evre:o.evre||0,yeni:o.yeni,kis:o.kis,sade})); if(o.ruh) N.ruh(o.ruh); }
  if(o.orta!=null) orta=o.orta; if(o.boy!=null) boy=o.boy; if(o.tur!=="cark"&&o.golge!==false){ lk=golgeLekesi(); lk.scale.set(1.9,1,1.3); sc.add(lk); }
  const pt=GX.patlatici(sc), H0t={t:0};
  const K={kap,kare(dt,t){ SU.value=1; GX.zaman(dt); H0t.t+=dt; for(const n of L) n.tik(dt); pt.tik(dt); if(lk&&N.yuk!=null){ const k=clamp(1-N.yuk*1.1,.25,1); lk.scale.set(1.9*k,1,1.3*k); lk.material.uniforms.uK.value=.34*k; } o.her&&o.her(dt,K.H); r.setRenderTarget(null); r.render(sc,cam); },
    boyut(w,h){ const a=w/h, tan=Math.tan(cam.fov*Math.PI/360), en=o.en||boy*.90, d=Math.max(boy/2/tan,en/2/tan/a); cam.aspect=a; cam.position.set(0,orta+(o.egim==null?.42:o.egim)*d*.22,d); cam.lookAt(0,orta,0); cam.updateProjectionMatrix(); if(o.kay) cam.setViewOffset(w,h,-w*(o.kay[0]||0),-h*(o.kay[1]||0),w,h); },
    yeniden(){}, birak(){ if(K.bitti) return; K.bitti=true; katAl(K); L.forEach(n=>n.birak&&n.birak()); pt.birak(); if(lk){ lk.geometry.dispose(); lk.material.dispose(); } }, enPr:o.enPr };
  const H=K.H={nesne:N,sahne:sc,kamera:cam,ekle, yap:(ad,x)=>N.yap?N.yap(ad,x):Promise.resolve(), ruh:ad=>{ N.ruh&&N.ruh(ad); return H; }, bak:(x,y)=>{ N.bak&&N.bak(x,y); return H; }, patlat:(tur,p)=>{ p=p||{}; pt.at(tur,p.x||0,p.y==null?.9:p.y,p.z==null?.3:p.z,Object.assign({taban:-.2},p)); return H; }, birak:()=>K.birak(), get canli(){ return !K.bitti; } };
  katKoy(K); return H;
}
/* küçük resimler: 3B modelden bir kez çizilir, <img> olarak her yerde kullanılır */
const RES=new Map(), KUR={};   // KUR: başka dosyaların eklediği modeller  ad → (a,b) => {kok,orta,by,yaw,pit,birak}
function resim(ad,boy){
  boy=boy||128; const k=ad+"@"+boy; if(RES.has(k)) return RES.get(k); const r=cizici(); if(!r||V.kayip||V.bekle) return null;
  try{
    const [tur,a,b]=ad.split(":"), sade=V.kad===0, sc=new T.Scene(), cam=new T.PerspectiveCamera(24,1,.1,60), L=[]; let N,orta=.68,by=1.7,yaw=0,pit=.16; isiklar(sc);
    SU.value=1; if(KUR[tur]){ N=KUR[tur](a,b); orta=N.orta; by=N.by; yaw=N.yaw||0; pit=N.pit==null?pit:N.pit; }
    else if(tur==="maskot"){ N=new Maskot({evre:+a||0,sade}); N.ruh(b||"mutlu"); for(let i=0;i<26;i++) N.tik(.04); N.kirp=9; N.P.g=RUH[b]&&RUH[b].g||1; N.tik(.001); orta=.86; by=2.12; yaw=-.16; }
    else if(tur==="yuz"){ N=new Maskot({evre:+a||0,sade}); N.ruh(b||"mutlu"); for(let i=0;i<26;i++) N.tik(.04); N.kirp=9; N.tik(.001); orta=1.02; by=1.22; }
    else if(tur==="boss"){ N=new Boss(+a||0,{sade}); for(let i=0;i<20;i++) N.tik(.04); N.kirp=9; N.tik(.001); orta=.96; by=2.18; yaw=-.2; }
    else if(tur==="sandik"){ N=sandikYap(+a||0,sade); if(b==="acik"){ N.acil(); N.ac=1; } N.tik(.001); orta=b==="acik"?.70:.50; by=b==="acik"?2.15:1.86; yaw=-.5; pit=.34; }
    else if(ESYA[tur]){ N=esyaYap(tur,sade); orta=.62; by=1.62; yaw=tur==="kitap"||tur==="hediye"?-.6:-.35; pit=tur==="kitap"?.55:tur==="hediye"?.34:.12; if(tur==="kupa"){ orta=.70; by=1.62; } if(tur==="kitap"){ orta=.32; by=1.35; } }
    else return null;
    const g=new T.Group(); g.add(N.kok); g.rotation.y=yaw; sc.add(g); const d=by/2/Math.tan(cam.fov*Math.PI/360); cam.position.set(0,orta+Math.sin(pit)*d,Math.cos(pit)*d); cam.lookAt(0,orta,0);
    const S=boy*2, rt=new T.WebGLRenderTarget(S,S,{encoding:T.sRGBEncoding}); rt.texture.encoding=T.sRGBEncoding; const px=new Uint8Array(S*S*4), et=r.getRenderTarget(), sm=r.shadowMap.enabled; r.setRenderTarget(rt); r.clear(); r.render(sc,cam); r.readRenderTargetPixels(rt,0,0,S,S,px); r.setRenderTarget(et); rt.dispose();
    const c1=document.createElement("canvas"); c1.width=c1.height=S; const x1=c1.getContext("2d"), im=x1.createImageData(S,S); for(let y=0;y<S;y++) for(let x=0;x<S;x++){ const s=((S-1-y)*S+x)*4,t=(y*S+x)*4,q=px[s+3]; if(!q) continue; const u=255/q; im.data[t]=Math.min(255,px[s]*u); im.data[t+1]=Math.min(255,px[s+1]*u); im.data[t+2]=Math.min(255,px[s+2]*u); im.data[t+3]=q; } x1.putImageData(im,0,0);
    const c2=document.createElement("canvas"); c2.width=c2.height=boy; const x2=c2.getContext("2d"); x2.imageSmoothingQuality="high"; x2.drawImage(c1,0,0,boy,boy); const u=c2.toDataURL("image/png"); RES.set(k,u); if(SAK.db&&!SAK.bitti) SAK.yeni.set("r:"+k,u); N.birak&&N.birak(); return u;
  }catch(e){ console.warn("resim",ad,e); return null; }
}
/* küçük resim çizmeye uygun mu? İlk sorulduğunda programları arka planda derletmeye başlar */
function resimHazir(){ if(!SAK.tamam){ sakHazir(); return false; } if(V.bekle) return false; if(ORNEK||V.bozuk||!cizici()) return true; isit([]); return !V.bekle; }
const resBoy=b=>Math.min(256,Math.round((b||56)*Math.min(2,window.devicePixelRatio||1))), resimVar=(ad,b)=>RES.has(ad+"@"+resBoy(b));
/* resimE("sandik:2",56) → <img>; çizilemezse null */
function resimE(ad,b,alt){ const u=resim(ad,resBoy(b)); if(!u) return null; const i=new Image(); i.src=u; i.width=i.height=b||56; i.alt=alt||""; i.draggable=false; i.className="mk-resim"; return i; }

window.TEPSI_MASKOT={ surum:1, hazirla, Kil, Montaj, kilMal, Maskot, Boss, BOSS, RUH, YAP, yerles, resim, resimE, resimKur:KUR, omuz:SU, esyaYap, sandikYap, carkYap, golgeLekesi, vitrin:V, isit, sakHazir, sakBitir, resimHazir, resimVar, cizici, katKoy, katAl, tepe, kademe:()=>V.kad, geo, ENV:null, pilSec(v){ V.pil=!!v; } };
})();
