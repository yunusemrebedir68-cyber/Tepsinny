/* =====================================================================
   TEPSİ · YAŞAM MOTORU
   ---------------------------------------------------------------------
   1) Canlı malzemesi   kemik satırları bir dokuda, kişi renkleri palette,
                        saç, şapka, eşya parçaları örnek başına maskede
   2) Modeller          insan (kadın, erkek; yakın, uzak), eşya, kedi,
                        martı, konuşma balonu
   3) Duruşlar          yürüme, oturma, telefon, fotoğraf, valiz, olta...
   4) Yol ağı           CENV.gezi; yoksa rıhtım, kaldırım, kampüs yolları
   5) Kalabalık         gruplar, duraklar, kaçınma; saate ve kademeye göre
   6) Klinik içi        boştaki personel, bekleyen hasta, küçük sevinç
   7) Gemi yolcusu, refakatçi, simitçi, balıkçı, kedi, martı, dokunma
   Bütün canlılar tek malzemeyle, birkaç örneklenmiş çizimde durur; kişi
   başına çizim çağrısı ve iskelet hesabı yoktur. motor.js üzerine
   kuruludur. Arayüz: calisma/tasarim/02-sozlesme-k55.md, 3.3
   ===================================================================== */
(function(){
"use strict";
let T=null, GX=null; const SONOD={};   /* son bahşiş zamanı: sahne yeniden kurulunca da sürer */
const PI=Math.PI, TAU=PI*2, clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,k)=>a+(b-a)*k, sst=(a,b,x)=>{ x=clamp((x-a)/(b-a),0,1); return x*x*(3-2*x); };
const sar=a=>{ a=(a+PI)%TAU; if(a<0) a+=TAU; return a-PI; }, yaklas=(k,dt)=>1-Math.exp(-k*dt), R=Math.random, sec=L=>L[Math.floor(R()*L.length)];
/* u boyunca anahtar kareler: [u0,v0,u1,v1,...] yumuşak geçişle, başa döner */
function ak(u,K){ const n=K.length; let i=n-2; while(i>=0&&K[i]>u) i-=2; if(i<0) i=n-2; const j=(i+2)%n, a=K[i], b=j>i?K[j]:K[j]+1, x=u<a?u+1:u; return lerp(K[i+1],K[j+1],sst(a,b,x)); }

/* ------------------------------------------------------------------ */
/* 1) CANLI MALZEMESİ                                                  */
/* ------------------------------------------------------------------ */
/* Köşe: aKem [kemik, renk yuvası, parça, göz]. Örnek: aKl [ilk satır, satır sayısı, evre, palet satırı], aKm [ikinci klip, karışım], aPr [parça maskesi, baş ölçeği, göz açıklığı].
   Satır sayısı eksi ise klip bir kez oynar, sonunda durur. Kapalı parçanın bütün köşeleri tek noktaya toplanır, çizilmez. */
const KEM=16, YUVA=16;
const VB=`
attribute vec4 aKem; attribute vec4 aKl; attribute vec4 aKm; attribute vec3 aPr; uniform highp sampler2D tKlip;
mat4 ysM;
mat4 ysSatir(vec3 k,int b){ float n=abs(k.y); bool tek=k.y<0.; float e=tek?clamp(k.z,0.,1.)*(n-1.):fract(k.z)*n, a=min(floor(e),n-1.), f=e-a; float c=a+1.; if(c>n-.5) c=tek?n-1.:0.; int r0=int(k.x+a+.5), r1=int(k.x+c+.5);
 vec4 x=mix(texelFetch(tKlip,ivec2(b,r0),0),texelFetch(tKlip,ivec2(b,r1),0),f), y=mix(texelFetch(tKlip,ivec2(b+1,r0),0),texelFetch(tKlip,ivec2(b+1,r1),0),f), z=mix(texelFetch(tKlip,ivec2(b+2,r0),0),texelFetch(tKlip,ivec2(b+2,r1),0),f);
 return mat4(x.x,y.x,z.x,0.,x.y,y.y,z.y,0.,x.z,y.z,z.z,0.,x.w,y.w,z.w,1.); }
void ysKur(){ int q=int(aKem.z+.5); if(q>0&&((int(aPr.x+.5)>>q)&1)==0){ ysM=mat4(0.); return; } int b=int(aKem.x+.5)*3; ysM=ysSatir(aKl.xyz,b); if(aKm.w>.002) ysM=ysM*(1.-aKm.w)+ysSatir(aKm.xyz,b)*aKm.w; }
vec3 ysYer(vec3 p,float k){ if(aKem.w>.5) p.y=mix(aKem.w*.01,p.y,k); if(aKem.x>1.5&&aKem.x<2.5) p*=aPr.y; return (ysM*vec4(p,1.)).xyz; }
`;
const VR=`
uniform sampler2D tPal; uniform float uKirp;
vec3 ysRenk(){ vec3 c=texelFetch(tPal,ivec2(int(aKem.y+.5),int(aKl.w+.5)),0).rgb; return c*c; }
float ysGoz(){ float t=fract(tpT*.21+aKl.w*.377), k=1.-uKirp*(1.-smoothstep(.0,.018,abs(t-.5))); return min(aPr.z,max(k,.08)); }
`;
/* Bir sahnenin canlı malzemesi: renk ve gölge derinliği aynı kemik kodunu okur */
function canliMal(klipDoku,palDoku,kirp){
  const u={tKlip:{value:klipDoku},tPal:{value:palDoku},uKirp:{value:kirp?1:0}}, P=T.MeshStandardMaterial.prototype;
  const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.72,metalness:0}); m.defines.TP_KOSE=1; m.name="canlı";
  m.onBeforeCompile=function(s){ P.onBeforeCompile.call(this,s); Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\n"+VB).replace("void main() {",VR+"void main() {")
      .replace("#include <beginnormal_vertex>","ysKur();\n#include <beginnormal_vertex>\n objectNormal=mat3(ysM)*objectNormal;")
      .replace("#include <begin_vertex>","#include <begin_vertex>\n transformed=ysYer(transformed,ysGoz());").replace("vTpC=aCol.rgb*aCol.rgb;","vTpC=aCol.rgb*aCol.rgb*ysRenk();"); };
  m.customProgramCacheKey=()=>P.customProgramCacheKey.call(m)+"|canlı";
  const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}); d.onBeforeCompile=s=>{ Object.assign(s.uniforms,u); s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\n"+VB).replace("#include <begin_vertex>","#include <begin_vertex>\n ysKur(); transformed=ysYer(transformed,1.);"); }; d.customProgramCacheKey=()=>"canlı-derinlik";
  return {m,d,u};
}

/* ------------------------------------------------------------------ */
/* 2) MODELLER                                                         */
/* ------------------------------------------------------------------ */
const kok=v=>Math.round(255*Math.sqrt(clamp(v,0,1)));
/* Tek ağa yazan küçük çizici. Köşeler kemiğin kendi ekseninde durur. o:{b kemik, r yuva ya da "#renk", q parça, p yer, s ölçek, d dönüş, g göz, isi, pur, k koyuluk(x,y,z)} */
class Ag{
  constructor(){ this.P=[]; this.N=[]; this.C=[]; this.K=[]; this.E=[]; this.M=[]; this.I=[]; this.n=0; }
  kose(x,y,z,nx,ny,nz,o,b,yv){ const L=Math.hypot(nx,ny,nz)||1; nx/=L; ny/=L; nz/=L; let r=1,g=1,bb=1, yuva=15; const rr=yv==null?o.r:yv; if(typeof rr==="string"){ const c=GX.lin(rr); r=c.r; g=c.g; bb=c.b; } else yuva=rr;
    const k=(.9+.1*ny)*(o.k?o.k(x,y,z,ny):1); this.P.push(x,y,z); this.N.push(Math.round(nx*127),Math.round(ny*127),Math.round(nz*127),0); this.C.push(kok(r*k),kok(g*k),kok(bb*k),255); this.K.push(b==null?o.b||0:b,yuva,o.q||0,o.g||0);
    if(o.isi){ const e=GX.lin(o.isi[0]), m=Math.max(e.r,e.g,e.b)||1; this.E.push(kok(e.r/m),kok(e.g/m),kok(e.b/m),Math.round(255*clamp(m*o.isi[1]/8,0,1))); } else this.E.push(0,0,0,0); this.M.push(Math.round(255*(o.pur==null?.72:o.pur)),Math.round(255*(o.met||0)),0,0); return this.n++; }
  geo(g,o){ const m=new T.Matrix4().compose(new T.Vector3().fromArray(o.p||[0,0,0]),new T.Quaternion().setFromEuler(new T.Euler().fromArray(o.d||[0,0,0])),new T.Vector3().fromArray(typeof o.s==="number"?[o.s,o.s,o.s]:o.s||[1,1,1])), nm=new T.Matrix3().getNormalMatrix(m), v=new T.Vector3(), w=new T.Vector3(), A=g.attributes.position, B=g.attributes.normal, n0=this.n;
    for(let i=0;i<A.count;i++){ v.fromBufferAttribute(A,i).applyMatrix4(m); w.fromBufferAttribute(B,i).applyMatrix3(nm); this.kose(v.x,v.y,v.z,w.x,w.y,w.z,o); } const I=g.index, ix=I?I.count:A.count, ters=m.determinant()<0; for(let i=0;i<ix;i+=3){ const a=I?I.getX(i):i,b=I?I.getX(i+1):i+1,c=I?I.getX(i+2):i+2; if(a===b||b===c||a===c) continue; if(ters) this.I.push(n0+a,n0+c,n0+b); else this.I.push(n0+a,n0+b,n0+c); } return this; }
  /* halkalardan boru. L: [{y ya da z, r|rx,rz, x, b kemik, yv yuva, e eğim, kes: önceki halkaya bağlanmaz}], w dilim. Varsayılan yön aşağı; o.yuk yukarı, o.ek "z" öne, o.ters arkaya. uc: [baş tepesi, son tepesi] */
  boru(L,w,o,uc){ const eks=o.ek==="z", don=(eks?o.ters:o.yuk)?-1:1; let on=-1;
    const yaz=(h,a)=>{ const c=Math.cos(a),s=Math.sin(a),rx=h.rx||h.r,rz=h.rz||h.r,e=(h.e||0)/Math.max(rx,rz); return eks? this.kose((h.x||0)+c*rx,(h.y||0)+s*rz,h.z,c/rx,s/rz,e,o,h.b,h.yv) : this.kose((h.x||0)+c*rx,h.y,(h.z||0)+s*rz,c/rx,e,s/rz,o,h.b,h.yv); };
    const tepe=(h,i0,ilk)=>{ const yn=(ilk?1:-1)*don, t=eks? this.kose(h.x||0,h.y||0,h.z,0,0,-yn,o,h.b,h.yv) : this.kose(h.x||0,h.y,h.z||0,0,yn,0,o,h.b,h.yv); for(let j=0;j<w;j++){ const a=i0+j,b=i0+(j+1)%w; if(yn>0) this.I.push(t,b,a); else this.I.push(t,a,b); } };
    L.forEach((h,i)=>{ const n0=this.n; for(let j=0;j<w;j++) yaz(h,j/w*TAU+(o.a0||0)); if(on>=0&&!h.kes) for(let j=0;j<w;j++){ const a=on+j,b=on+(j+1)%w,c=n0+j,d=n0+(j+1)%w; if(don>0) this.I.push(a,b,c,b,d,c); else this.I.push(a,c,b,b,c,d); } if(i===0&&uc&&uc[0]) tepe(uc[0],n0,true); if(i===L.length-1&&uc&&uc[1]) tepe(uc[1],n0,false); on=n0; }); return this; }
  /* öne bakan küçük yassı şekil: L köşeler [x,y], z derinlik, bom: ortası kabarık */
  yama(L,o,bom){ const n=L.length, q=o.p||[0,0,0], cx=L.reduce((a,p)=>a+p[0],0)/n, cy=L.reduce((a,p)=>a+p[1],0)/n, ya=o.ya||0, c=Math.cos(ya), s=Math.sin(ya), yz=(x,y,z,nx,ny)=>this.kose(q[0]+x*c+z*s,q[1]+y,q[2]-x*s+z*c,nx*c+s,ny,-nx*s+c,o); const m=yz(cx,cy,bom||0,0,0), i0=this.n; L.forEach(p=>yz(p[0],p[1],0,(p[0]-cx)*(o.yum||9),(p[1]-cy)*(o.yum||9))); for(let i=0;i<n;i++) this.I.push(m,i0+i,i0+(i+1)%n); return this; }
  bitir(){ const g=new T.BufferGeometry(), A=(a,d,n)=>new T.BufferAttribute(a,d,n); g.setAttribute("position",A(new Float32Array(this.P),3)); g.setAttribute("normal",A(new Int8Array(this.N),4,true)); g.setAttribute("aCol",A(new Uint8Array(this.C),4,true)); g.setAttribute("aMat",A(new Uint8Array(this.M),4,true)); g.setAttribute("aEmi",A(new Uint8Array(this.E),4,true)); g.setAttribute("aKem",A(new Uint8Array(this.K),4,false));
    g.setIndex(A(new Uint16Array(this.I),1)); g.boundingSphere=new T.Sphere(new T.Vector3(0,.7,0),1.6); return g; }
}
const G0={}; const gm=(k,f)=>G0[k]||(G0[k]=f());
const kureG=(w,h,t0,t1,f0,f1)=>gm(["k",w,h,t0,t1,f0,f1].join(),()=>new T.SphereGeometry(1,w,h,f0||0,f1==null?TAU:f1,(t0||0)*PI,((t1==null?1:t1)-(t0||0))*PI));
const halkaG=(k,a,b)=>gm(["h",k,a,b].join(),()=>new T.TorusGeometry(1,k,a,b)), daire=(n,rx,ry,a0)=>{ const L=[]; for(let i=0;i<n;i++){ const a=i/n*TAU+(a0||0); L.push([Math.cos(a)*rx,Math.sin(a)*ry]); } return L; };
const ayna=(L,s)=>s<0? L.map(p=>[-p[0],p[1]]).reverse() : L;

/* --- insan: ölçüler kliniğin kişileriyle (CK) aynı ailedendir. Parçalar (maske bitleri) ve renk yuvaları --- */
const PRC={sac:1,perc:2,uzun:3,topuz:4,kuyruk:5,kivir:6,kel:7,sakal:8,biyik:9,gozluk:10,gunes:11,goz:12,kubbe:13,siper:14,kenar:15,cizgi:16,on:17,kapus:18,desen:19,etek:20,atki:21};
const YV={ten:0,sac:1,ust:2,ust2:3,alt:4,kolU:5,kolA:6,bacA:7,pabuc:8,sap:9,sap2:10,esya:11,esya2:12};
const HS=[1.69,1.52,1.61];   // CK baş ölçüsü
function insanG(kadin,uzak){
  const A=new Ag(), w=kadin?.92:1.04, dp=.137*w+.023*(kadin?.22:.36), hp=(x,y,z)=>[x*HS[0],y*HS[1],z*HS[2]], Y=YV, Q=PRC, n=(a,b)=>uzak?b:a;
  const kul=(c,rx,ry,rz,x,y,z,g,d,q,ek)=>A.geo(g,Object.assign({b:2,r:c,q,p:hp(x,y,z),s:hp(rx,ry,rz),d},ek||{}));
  /* kalça ve gövde */
  A.boru(uzak?[{y:-.05,rx:.1*w,rz:dp*.6,e:-.5},{y:.04,rx:.164*w,rz:dp*.93}]:[{y:-.05,rx:.09*w,rz:dp*.58,e:-.8},{y:-.018,rx:.153*w,rz:dp*.87,e:-.3},{y:.045,rx:.164*w,rz:dp*.93}],n(8,6),{yuk:1,b:0,r:Y.alt,k:(x,y)=>.84+.16*sst(-.05,.05,y)},uzak?null:[{y:-.066},null]);
  const TG=[{y:.022,rx:.18*w,rz:dp*1.065,b:0},{y:.05,rx:.1725*w,rz:dp*1.015,b:1},{y:.17,rx:.172*w,rz:dp*1.02,b:1},{y:.245,rx:.166*w,rz:dp*.99,b:1,e:.35},{y:.296,rx:.116*w,rz:dp*.68,b:1,e:1.7},{y:.316,rx:.062*w,rz:dp*.42,b:1,e:4}];
  A.boru(uzak?[TG[0],TG[3],TG[5]]:[TG[0],TG[1],TG[2],TG[3],TG[4]],n(8,6),{yuk:1,b:1,r:Y.ust,k:(x,y)=>.86+.14*sst(.0,.2,y)});
  if(!uzak) A.boru([{y:.25,r:.07},{y:.35,r:.066}],5,{yuk:1,b:1,r:Y.ten,k:()=>.86});
  /* üst giysi ayrıntıları: çizgi, hırka önü, kapüşon, çiçek deseni, atkı, etek */
  A.boru([{y:.145,rx:.1765*w,rz:dp*1.05},{y:.178,rx:.1765*w,rz:dp*1.05}],n(8,6),{yuk:1,b:1,r:Y.ust2,q:Q.cizgi});
  A.yama([[-.036,-.02],[.036,-.02],[.03,.25],[-.03,.25]],{b:1,r:Y.ust2,q:Q.on,p:[0,.012,dp*1.045],yum:1},.012);
  if(!uzak){ [.1,.19].forEach(y=>A.yama(daire(4,.013,.013),{b:1,r:"#ffc543",q:Q.on,p:[.048,y,dp*1.035]},.008)); A.geo(kureG(6,2,.14,.86),{b:1,r:Y.ust,q:Q.kapus,p:[0,.232,-.1*w],s:[.158*w,.105,.092],k:()=>.88});
    [[-.09,.08],[.015,.12],[.088,.06],[-.045,.2]].forEach(([x,y],i)=>A.yama(daire(4,.034,.032,i),{b:1,r:i%2?"#fffdf4":Y.ust2,q:Q.desen,p:[x*w,y,dp*(1.035-Math.abs(x)*1.4)],ya:x*3.4},.006)); A.boru([{y:.262,r:.088,e:.5},{y:.31,r:.114},{y:.345,r:.092,e:-.4}],5,{yuk:1,b:1,r:Y.sap,q:Q.atki}); A.yama([[-.032,-.13],[.032,-.13],[.03,.03],[-.03,.03]],{b:1,r:Y.sap,q:Q.atki,p:[.06,.235,dp*1.04]},.014); }
  else A.boru([{y:.262,r:.1},{y:.34,r:.1}],5,{yuk:1,b:1,r:Y.sap,q:Q.atki});
  if(kadin) A.boru([{y:.05,rx:.168*w,rz:dp*1.0,e:.3},{y:-.175,rx:.232*w,rz:dp*1.5,e:.3}],n(8,6),{b:0,r:Y.alt,q:Q.etek,k:(x,y)=>.82+.18*sst(-.17,.02,y)});
  /* baş, kulak, yüz */
  A.geo(kureG(n(10,7),n(7,4)),{b:2,r:Y.ten,p:hp(0,.11,.005),s:hp(.15,.137,.128),k:(x,y)=>.93+.07*sst(.02,.14,y)});
  if(!uzak) [-1,1].forEach(s=>kul(Y.ten,.03,.037,.025,s*.144,.103,.01,kureG(4,3)));
  [-1,1].forEach(s=>{ const gy=.1642; A.yama(daire(n(7,5),n(.0285,.033),n(.038,.042)),{b:2,r:"#2d2033",q:Q.goz,g:Math.round(gy*100),p:[s*.092,gy,.2065],ya:s*.42,pur:.35},.009);
    if(!uzak){ A.yama(daire(3,.0125,.0135,PI/2),{b:2,r:"#ffffff",q:Q.goz,g:Math.round(gy*100),p:[s*.092-.008,gy+.0135,.2175],ya:s*.36,pur:.3},.002); A.yama([[-.04,-.006],[.04,-.006],[.036,.0095],[-.036,.0095]].map(([x,y])=>[x,y-s*x*.12]),{b:2,r:Y.sac,q:0,p:[s*.093,.2385,.1935],ya:s*.42},.005);
      A.yama(daire(5,.038,.02),{b:2,r:"#ff8478",p:[s*.146,.121,.1815],ya:s*.68},.003); } });
  if(!uzak){ A.yama(daire(5,.019,.0135,PI/2),{b:2,r:Y.ten,p:[0,.141,.211],k:()=>.86},.014); A.yama([[-.036,.0085],[-.018,-.0105],[0,-.0145],[.018,-.0105],[.036,.0085],[0,-.0045]],{b:2,r:"#793340",p:[0,.088,.2005]},.002); }
  /* saç: tepe örtüsü, perçem ve biçimler */
  kul(Y.sac,.163,.155,.136,0,.143,-.033,kureG(n(8,6),n(5,3),0,n(.72,.66)),null,Q.sac);
  kul(Y.sac,.15,.080,.099,0,.2195,.037,kureG(n(7,4),n(4,3),.12,.98,-.12*PI,1.24*PI),null,Q.perc);
  if(!uzak){ [-1,1].forEach(s=>kul(Y.sac,.028,.066,.037,s*.131,.163,.067,kureG(4,3),[0,0,s*.3],Q.sac)); kul(Y.sac,.093,.05,.053,-.055,.214,.095,kureG(5,3,.05,1),[0,0,.467],Q.perc,{k:()=>1.06}); }
  const band=(q,y,r,z,d)=>A.boru([{y:y-.013,r,z:z-(d||0)},{y:y+.013,r,z:z+(d||0)}],6,{yuk:1,b:2,r:"#ff7360",q});
  if(kadin){ kul(Y.sac,.166,.177,.089,0,.052,-.078,kureG(n(6,5),n(4,3),.18,.94),null,Q.uzun);
    kul(Y.sac,.093,.084,.091,-.01,.305,-.045,kureG(n(6,5),n(4,3)),null,Q.topuz); if(!uzak) band(Q.topuz,.405,.108,-.06);
    kul(Y.sac,.082,.128,.084,-.012,.165,-.176,kureG(n(6,5),n(4,3)),[.32,0,-.1],Q.kuyruk); if(!uzak) band(Q.kuyruk,.335,.078,-.262,.012); }
  if(!kadin||uzak) { const g=gm("kivir"+uzak,()=>{ const q=new T.SphereGeometry(1,uzak?6:10,uzak?3:5,0,TAU,0,PI*.62),P=q.attributes.position; for(let i=0;i<P.count;i++){ const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=Math.atan2(z,x),k=1.03+.095*Math.sin(a*5.5+1)*Math.sin(Math.acos(clamp(y,-1,1))*4.6); P.setXYZ(i,x*k,y*k,z*k); } q.computeVertexNormals(); return q; }); kul(Y.sac,.183,.152,.163,0,.182,-.022,g,null,Q.kivir); }
  if(!kadin){ kul(Y.sac,.153,.075,.08,0,.128,-.075,kureG(n(7,6),n(3,3),.1,.95),null,Q.kel); if(!uzak){ kul(Y.sac,.118,.056,.068,0,.012,.045,kureG(6,3,.35,1),null,Q.sakal); [-1,1].forEach(s=>{ kul(Y.sac,.04,.062,.05,s*.098,.045,.034,kureG(4,3),[0,0,-s*.73],Q.sakal); A.yama([[-.044,-.004],[-.012,-.013],[.03,-.011],[.044,.006],[.0,.013]].map(([x,y])=>s<0?[-x,y]:[x,y]).slice()[s<0?"reverse":"slice"](),{b:2,r:Y.sac,q:Q.biyik,p:[s*.037,.115,.205],ya:s*.2},.008); }); } else kul(Y.sac,.12,.07,.07,0,.018,.045,kureG(5,2,.35,1),null,Q.sakal); }
  /* gözlük (düz halka), güneş gözlüğü, şapkalar */
  if(!uzak){ [-1,1].forEach(s=>{ const kn=8, i0=A.n, o={b:2,r:"#273853",q:Q.gozluk,pur:.4}, c=Math.cos(s*.3), t=Math.sin(s*.3); for(let i=0;i<kn;i++){ const a=i/kn*TAU+.39; [[.057,.049],[.0735,.0645]].forEach(([rx,ry])=>{ const x=Math.cos(a)*rx,y=Math.sin(a)*ry; A.kose(s*.095+x*c,.1665+y,.2215-x*t,t,0,c,o); }); } for(let i=0;i<kn;i++){ const a=i0+i*2,b=i0+((i+1)%kn)*2; A.I.push(a,a+1,b,b,a+1,b+1); }
      A.yama(ayna([[-.006,-.0065],[.17,-.0065],[.17,.0065],[-.006,.0065]],s),{b:2,r:"#273853",q:Q.gozluk,p:[s*.158,.172,.2],ya:s*1.28},0); }); A.yama([[-.03,-.006],[.03,-.006],[.03,.006],[-.03,.006]],{b:2,r:"#273853",q:Q.gozluk,p:[0,.172,.2255]},0); }
  [-1,1].forEach(s=>{ A.yama(daire(n(7,4),n(.076,.084),n(.056,.062),n(PI/7,PI/4)),{b:2,r:"#1b2f4b",q:Q.gunes,p:[s*.088,.168,.212],ya:s*.36,pur:.18,yum:6},.02); if(!uzak) A.yama([[-.022,-.004],[.004,.016],[-.004,.022],[-.03,.004]],{b:2,r:"#7fa6cc",q:Q.gunes,p:[s*.088-.012,.176,.2345],ya:s*.3,pur:.2},.001); });
  if(!uzak) A.yama([[-.03,-.007],[.03,-.007],[.03,.008],[-.03,.008]],{b:2,r:"#1b2f4b",q:Q.gunes,p:[0,.178,.2275]},0);
  A.geo(kureG(n(8,6),n(3,2),0,.52),{b:2,r:Y.sap,q:Q.kubbe,p:[0,.285,-.016],s:[n(.304,.312),.222,n(.282,.288)]}); A.boru([{y:.276,rx:n(.324,.332),rz:n(.302,.31),z:-.016},{y:.322,rx:n(.302,.309),rz:n(.28,.286),z:-.016,e:.5}],n(8,6),{yuk:1,b:2,r:Y.sap2,q:Q.kubbe});
  { const kn=n(kadin?9:8,6), i0=A.n, o={b:2,r:Y.sap,q:Q.kenar}; for(let i=0;i<kn;i++){ const a=i/kn*TAU,c=Math.cos(a),s=Math.sin(a); A.kose(c*.3,.292,s*.28-.012,c*.2,1,s*.2,o); } for(let i=0;i<kn;i++){ const a=i/kn*TAU,c=Math.cos(a),s=Math.sin(a),d=.012*Math.sin(a*2+.6); A.kose(c*.465,.246+d,s*.43-.004,c*.5,1,s*.5,o); } for(let i=0;i<kn;i++){ const j=(i+1)%kn; A.I.push(i0+i,i0+j,i0+kn+i,i0+j,i0+kn+j,i0+kn+i,i0+i,i0+kn+i,i0+j,i0+j,i0+kn+i,i0+kn+j); } }
  { const sn=n(5,3), o={b:2,r:Y.sap2,q:Q.siper}, i0=A.n; for(let i=0;i<=sn;i++){ const a=PI*(.12+.76*i/sn),c=Math.cos(a),s=Math.sin(a); A.kose(c*.292,.292,s*.272-.016,c*.1,1,.1,o); A.kose(c*.272,.262-.012*s,s*.44-.04,c*.3,1,.5,o); } for(let i=0;i<sn;i++){ const a=i0+i*2; A.I.push(a,a+2,a+1,a+1,a+2,a+3,a,a+1,a+2,a+1,a+3,a+2); } }
  /* kollar: omuzdan bileğe tek boru, dirsekte iki kemik buluşur; kısa kolda giysi dirseğin üstünde biter */
  for(let i=0;i<2;i++){ const U=3+i, F=5+i, ic=kadin?(i?-.012:.012):0, s=i?1:-1, KA=Y.kolA;
    A.boru(uzak?[{y:.02,r:.062,b:U,x:ic,e:.5},{y:-.115,r:.074,b:U,x:ic},{y:-.105,r:.058,b:U,x:ic,yv:KA,kes:true},{y:-.165,r:.055,b:F,yv:KA},{y:-.17,r:.05,b:F,yv:Y.ten,kes:true},{y:-.235,r:.046,b:F,yv:Y.ten}]
      :[{y:.034,r:.05,b:U,x:ic,e:.9},{y:-.012,r:.0745,b:U,x:ic,e:.2},{y:-.118,r:.076,b:U,x:ic},{y:-.105,r:.0615,b:U,x:ic,yv:KA,kes:true},{y:-.188,r:.0625,b:U,x:ic*.5,yv:KA},{y:-.018,r:.0615,b:F,yv:KA},{y:-.172,r:.056,b:F,yv:KA}],n(6,4),{b:U,r:Y.kolU,k:(x,y)=>1},[{y:uzak?.055:.062,b:U,x:ic},uzak?{y:-.262,b:F,yv:Y.ten}:null]);
    if(!uzak){ A.geo(kureG(5,4),{b:F,r:Y.ten,p:[0,-.208,.006],s:[.053,.061,.051]}); A.geo(kureG(4,2),{b:F,r:Y.ten,p:[-s*.043,-.2,.036],s:[.021,.033,.02]}); } }
  /* bacaklar: şortta açık ten yuvası baldırdan başlar; ayak ayrı kemik, yere düz basar */
  for(let i=0;i<2;i++){ const U=9+i, F=11+i, Fo=13+i, kr=(x,y)=>.88+.12*sst(-.22,-.02,y), BC=Y.bacA;
    A.boru(uzak?[{y:.02,rx:.08,rz:.088,b:U},{y:-.16,rx:.086,rz:.091,b:U},{y:-.15,r:.069,b:U,yv:BC,kes:true},{y:-.185,r:.066,b:F,yv:BC}]
      :[{y:.02,rx:.079,rz:.088,b:U},{y:-.162,rx:.087,rz:.091,b:U},{y:-.15,rx:.071,rz:.073,b:U,yv:BC,kes:true},{y:-.216,r:.0735,b:U,yv:BC},{y:-.02,r:.0735,b:F,yv:BC},{y:-.192,r:.0695,b:F,yv:BC}],n(6,4),{b:U,r:Y.alt,k:kr});
    /* pabuç: yuvarlak burun ve açık taban. Ayak kemiği bilekte (yerden 0,058) */
    const pb=(L,q,r)=>A.boru(L,n(6,4),{yuk:1,b:Fo,r,a0:n(0,PI/4)},q); if(uzak) pb([{y:-.057,rx:.088,rz:.13,z:.041},{y:-.02,rx:.08,rz:.115,z:.036,e:.5}],[null,{y:.03,z:.01}],Y.pabuc); else { pb([{y:-.057,rx:.076,rz:.114,z:.041},{y:-.032,rx:.08,rz:.119,z:.041}],null,"#cfe0de"); pb([{y:-.033,rx:.0765,rz:.115,z:.041},{y:.0,rx:.073,rz:.102,z:.035,e:.5}],[null,{y:.05,z:0}],Y.pabuc); } }
  return A;
}

/* --- eşya: kişinin elinde, sırtında ya da yerde. Kişiyle aynı kemik satırını okur; serbest duranlar (misina, balık, buhar) kendi matrisiyle çizilir.
   İki ağ: "elde" gezenlerin taşıdıkları, "iş" balıkçı ile simitçinin aletleri --- */
const EP={valiz:1,sirt:2,torba:3,kamera:4,telefon:5,cay:6,kagit:7,simit:8,kitap:9,balon:10,dondurma:11,baston:12,bayrak:13,sise:14, olta:1,masa:2,demlik:3,balikEl:4,misina:5,mantar:6,balik:7,buhar:8};
const YER=15, ELS=7, ELL=8;   // yer, sağ el, sol el kemikleri (insan)
const eskiz=()=>{ const A=new Ag(), kt=(b,r,q,w,h,d,x,y,z,rt,ek)=>A.geo(gm("yk1",()=>{ const g=new T.BoxGeometry(2,2,2),P=g.attributes.position,N=g.attributes.normal,v=new T.Vector3(); for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P,i); const n=new T.Vector3().fromBufferAttribute(N,i).multiplyScalar(1.5).add(v).normalize(); N.setXYZ(i,n.x,n.y,n.z); P.setXYZ(i,v.x*.97,v.y*.97,v.z*.97); } return g; }),Object.assign({b,r,q,p:[x,y,z],s:[w/2,h/2,d/2],d:rt},ek||{})),
  cub=(b,r,q,ra,y0,y1,x,z,w,ek)=>A.boru([{y:y1,r:ra,x,z},{y:y0,r:ra,x,z}],w||4,Object.assign({b,r,q},ek||{})); return {A,kt,cub}; };
function eldeG(){
  const {A,kt,cub}=eskiz(), Y=YV, Q=EP;
  /* tekerlekli valiz: dönme noktası tekerlek dingili */
  kt(YER,Y.esya,Q.valiz,.27,.37,.16,0,.235,.045); kt(YER,Y.esya2,Q.valiz,.05,.375,.166,-.055,.235,.045); kt(YER,Y.esya2,Q.valiz,.276,.04,.166,0,.33,.045); [-.09,.09].forEach(x=>kt(YER,"#2c3440",Q.valiz,.035,.062,.062,x,.033,0));
  [-.06,.06].forEach(x=>cub(YER,"#5c6670",Q.valiz,.009,.4,.62,x,0,3)); kt(YER,"#2c3440",Q.valiz,.16,.03,.03,0,.625,0);
  /* sırt çantası */
  kt(1,Y.esya,Q.sirt,.27,.3,.14,0,.13,-.2); kt(1,Y.esya2,Q.sirt,.19,.13,.05,0,.075,-.275); [-1,1].forEach(s=>kt(1,Y.esya,Q.sirt,.034,.235,.05,s*.1,.158,.13,[-.06,0,0]));
  /* postacı çantası: çapraz askılı, arka kalçada durur (eli meşgul etmez) */
  kt(1,Y.esya,Q.torba,.25,.19,.1,.085,.015,-.19,[0,0,.07]); kt(1,Y.esya2,Q.torba,.256,.085,.108,.082,.075,-.191,[0,0,.07]); kt(1,"#f0b43a",Q.torba,.035,.035,.012,.085,.03,-.25); kt(1,Y.esya,Q.torba,.032,.37,.046,.018,.14,.129,[-.05,0,.80]); kt(1,Y.esya,Q.torba,.032,.24,.04,-.05,.195,-.118,[.05,0,.75]);
  /* fotoğraf makinesi, telefon */
  kt(ELS,"#2b313c",Q.kamera,.15,.095,.06,.065,.01,.02); A.boru([{z:.045,r:.034,x:.065,y:.008},{z:.1,r:.037,x:.065,y:.008}],6,{ek:"z",b:ELS,r:"#c8ced6",q:Q.kamera},[null,{z:.098,x:.065,y:.008}]); A.yama(daire(5,.024,.024),{b:ELS,r:"#7fc3ee",q:Q.kamera,p:[.065,.008,.104],pur:.15},.004);
  kt(ELS,"#26303d",Q.telefon,.062,.115,.012,.004,.035,.03,[.45,0,0]); A.yama([[-.026,-.048],[.026,-.048],[.026,.048],[-.026,.048]],{b:ELS,r:"#cfe9ff",q:Q.telefon,p:[.004,.0375,.021],ya:PI,isi:["#9fd0ff",.7]},0);
  /* ince belli çay, kâğıt bardak, dondurma, su */
  A.boru([{y:-.02,r:.027},{y:.012,r:.019},{y:.055,r:.029}],5,{yuk:1,b:ELS,r:"#c2541c",q:Q.cay,pur:.15},[null,{y:.05}]); A.boru([{y:-.03,r:.034},{y:-.021,r:.052,e:1}],6,{yuk:1,b:ELS,r:"#ffffff",q:Q.cay,pur:.3},[null,{y:-.022}]);
  A.boru([{y:-.04,r:.027},{y:.045,r:.035}],6,{yuk:1,b:ELS,r:Y.esya,q:Q.kagit}); A.boru([{y:.043,r:.038},{y:.058,r:.035}],6,{yuk:1,b:ELS,r:"#fffaf0",q:Q.kagit},[null,{y:.06}]);
  A.boru([{y:.05,r:.034},{y:-.06,r:.004}],5,{b:ELS,r:"#e2a65c",q:Q.dondurma}); A.geo(kureG(6,4),{b:ELS,r:Y.esya,q:Q.dondurma,p:[0,.07,0],s:.046}); A.geo(kureG(5,3),{b:ELS,r:Y.esya2,q:Q.dondurma,p:[.004,.118,0],s:.035});
  A.boru([{y:-.055,r:.027},{y:.045,r:.027},{y:.075,r:.014,e:1},{y:.09,r:.014}],5,{yuk:1,b:ELS,r:"#8fd6ee",q:Q.sise,pur:.15},[null,{y:.092,yv:Y.esya}]);
  /* simit, kitap ya da harita (iki elin ortasında) */
  A.geo(halkaG(.3,4,9),{b:ELS,r:"#c9772b",q:Q.simit,p:[0,.03,.04],s:[.074,.074,.08],k:(x,y,z)=>.86+.14*sst(.0,.1,z)}); [0,1,2,3].forEach(i=>{ const a=i*1.57+.5; A.yama(daire(3,.01,.01,i),{b:ELS,r:"#ffe3ad",q:Q.simit,p:[Math.cos(a)*.072,.03+Math.sin(a)*.072,.0645]},.003); });
  [-1,1].forEach(s=>kt(ELS,"#fffdf4",Q.kitap,.108,.012,.148,.095+s*.054,.012,.03,[.35,0,s*.2],{k:(x,y,z,ny)=>1})); kt(ELS,Y.esya,Q.kitap,.225,.006,.158,.095,-.004,.032,[.35,0,0]);
  /* çocuğun balonu (sol elde), baston, rehber bayrağı */
  A.geo(kureG(8,6),{b:ELL,r:Y.esya,q:Q.balon,p:[0,.82,0],s:[.15,.178,.15],pur:.32,k:(x,y)=>.86+.18*sst(.7,.98,y)}); A.yama(daire(5,.026,.04,.4),{b:ELL,r:"#ffffff",q:Q.balon,p:[-.055,.885,.132],ya:-.4,pur:.2},.004); cub(ELL,"#ffffff",Q.balon,.0045,-.01,.64,0,0,3);
  cub(ELS,"#8a5a34",Q.baston,.0125,-.47,.02,0,.03,4); A.geo(halkaG(.28,3,5),{b:ELS,r:"#8a5a34",q:Q.baston,p:[0,.018,.0],s:[.03,.034,.04],d:[0,PI/2,0]});
  cub(ELS,"#fffdf4",Q.bayrak,.009,-.08,.72,0,.02,3); { const i0=A.n, o={b:ELS,r:Y.esya,q:Q.bayrak}; for(let i=0;i<=3;i++){ const x=.02+i*.09, z=.02+.022*Math.sin(i*1.9); A.kose(x,.7,z,0,.2,1,o); A.kose(x,.5,z,0,.2,1,o); } for(let i=0;i<3;i++){ const a=i0+i*2; A.I.push(a,a+1,a+2,a+2,a+1,a+3,a,a+2,a+1,a+2,a+3,a+1); } }
  return A;
}
function isG(){
  const {A,kt,cub}=eskiz(), Q=EP;
  /* olta: gövde yerel +y boyunca; ucu 1,28 birimde. Makara sapın altında */
  A.boru([{y:-.2,r:.0205},{y:.06,r:.019},{y:.07,r:.0095,kes:true},{y:.7,r:.0065,z:-.006},{y:1.28,r:.0035,z:.012}],4,{yuk:1,b:ELS,r:"#7b4a2b",q:Q.olta}); A.geo(kureG(5,3),{b:ELS,r:"#ff6b57",q:Q.olta,p:[0,.06,.045],s:[.036,.028,.036]});
  /* maşada simit, demlik */
  A.geo(halkaG(.3,4,9),{b:ELS,r:"#c9772b",q:Q.masa,p:[0,-.02,.2],s:[.074,.074,.08],d:[1.35,0,0]}); [-1,1].forEach(s=>kt(ELS,"#b9c2cb",Q.masa,.012,.012,.2,s*.022,0,.09,[.1,-s*.08,0]));
  A.geo(kureG(7,4),{b:ELS,r:"#d94f43",q:Q.demlik,p:[0,.02,.1],s:[.075,.064,.075],pur:.35}); A.geo(kureG(5,2,0,.5),{b:ELS,r:"#ffd26a",q:Q.demlik,p:[0,.07,.1],s:[.042,.034,.042]}); A.boru([{z:.165,r:.02,y:.015},{z:.235,r:.011,y:.06}],4,{ek:"z",b:ELS,r:"#d94f43",q:Q.demlik,pur:.35}); A.geo(halkaG(.22,3,5),{b:ELS,r:"#3a2f2c",q:Q.demlik,p:[0,.03,.01],s:[.05,.05,.05],d:[0,PI/2,0]});
  const balik=(b,q,p,d)=>{ const m=new T.Matrix4().compose(new T.Vector3().fromArray(p),new T.Quaternion().setFromEuler(new T.Euler().fromArray(d)),new T.Vector3(1,1,1)), g=gm("balik",()=>{ const s=new T.SphereGeometry(1,6,4),P=s.attributes.position; for(let i=0;i<P.count;i++){ const z=P.getZ(i); P.setXYZ(i,P.getX(i)*.038*(1-.25*z*z),P.getY(i)*.064*(1-.35*z*z),z*.135); } s.computeVertexNormals(); return s; }), koy=(u,r,ek)=>{ u=u.clone(); u.applyMatrix4(m); A.geo(u,Object.assign({b,r,q},ek||{})); }; koy(g,"#7fb2cc",{pur:.3,met:.05,k:()=>1});
    const u=new T.ConeGeometry(.062,.095,4,1,true); u.scale(.25,1,1); u.rotateX(PI/2); u.translate(0,0,-.158); koy(u,"#ff9d5c"); [-1,1].forEach(s=>{ const e=new T.SphereGeometry(.013,3,2); e.translate(s*.026,.014,.087); koy(e,"#1d2530"); }); };
  balik(ELL,Q.balikEl,[0,-.13,.03],[-PI/2,0,0]); balik(YER,Q.balik,[0,0,0],[0,0,0]);
  /* misina (birim boy, aşağı doğru), mantar, buhar */
  A.boru([{y:0,r:.0055},{y:-1,r:.0055}],3,{b:YER,r:"#eef6fb",q:Q.misina}); A.geo(kureG(6,2,0,.52),{b:YER,r:"#ff5a4d",q:Q.mantar,p:[0,.012,0],s:[.055,.06,.055],pur:.35}); A.geo(kureG(6,2,.5,1),{b:YER,r:"#ffffff",q:Q.mantar,p:[0,.012,0],s:[.053,.05,.053],pur:.35}); cub(YER,"#ff5a4d",Q.mantar,.008,.05,.13,0,0,3);
  A.geo(kureG(6,4),{b:YER,r:"#ffffff",q:Q.buhar,s:1,isi:["#dfeaf5",.35],k:()=>1});
  return A;
}

/* --- kedi: 14 kemik. Kemikler: 0 arka, 1 ön, 2 baş, 3-6 ön bacaklar (üst sağ/sol, alt sağ/sol), 7-10 arka bacaklar, 11-13 kuyruk. Renk: 0 post, 1 beyaz, 2 desen, 3 ikinci leke, 4 göz, 5 tasma --- */
const KP={cizgi:1,leke:2,beyaz:3,tasma:4};
function kediG(){
  const A=new Ag(), Q=KP, el=(b,r,q,x,y,z,sx,sy,sz,g,d,ek)=>A.geo(g,Object.assign({b,r,q,p:[x,y,z],s:[sx,sy,sz],d},ek||{})), kr=(x,y)=>.86+.14*sst(-.1,.04,y);
  A.boru([{z:-.115,rx:.055,rz:.06,b:0},{z:-.055,rx:.09,rz:.098,b:0},{z:.05,rx:.092,rz:.1,b:0},{z:-.05,rx:.088,rz:.095,b:1},{z:.03,rx:.078,rz:.09,b:1},{z:.085,rx:.055,rz:.066,b:1}],8,{ek:"z",b:0,r:0,k:kr},[{z:-.135,b:0},{z:.11,b:1}]);
  el(1,1,Q.beyaz,0,-.03,.055,.056,.072,.058,kureG(6,4)); el(0,1,Q.beyaz,0,-.052,.03,.066,.06,.1,kureG(6,3));
  /* baş: geniş yanaklı, büyük gözlü */
  el(2,0,0,0,.05,.035,.142,.12,.118,kureG(10,7)); el(2,1,Q.beyaz,0,.018,.112,.066,.046,.052,kureG(7,4)); el(2,0,0,0,.02,.11,.06,.04,.046,kureG(5,3)); A.yama([[-.017,.008],[0,-.012],[.017,.008]],{b:2,r:"#ff8f9a",p:[0,.036,.162]},.008);
  A.yama([[-.03,.004],[-.02,-.009],[-.006,-.004],[0,.002],[.006,-.004],[.02,-.009],[.03,.004],[.018,-.002],[0,.008],[-.018,-.002]],{b:2,r:"#3b2a2c",p:[0,.014,.1625]},.001);
  [-1,1].forEach(s=>{ A.yama(daire(9,.031,.036),{b:2,r:4,g:6,p:[s*.06,.062,.138],ya:s*.46,pur:.2},.008); A.yama(daire(6,.0155,.0275),{b:2,r:"#1c1a22",g:6,p:[s*.0585,.062,.1475],ya:s*.42,pur:.2},.002); A.yama(daire(5,.0075,.0085),{b:2,r:"#ffffff",g:6,p:[s*.0585-.007,.074,.1525],ya:s*.4,pur:.2},.001);
    const ku=new T.ConeGeometry(.052,.1,5,1,true); A.geo(ku,{b:2,r:0,p:[s*.082,.158,.012],d:[-.05,0,-s*.26],s:[1,1,.72]}); A.yama(ayna([[-.026,-.034],[.026,-.034],[.004,.034]],s),{b:2,r:"#ffb3b0",p:[s*.081,.15,.05],ya:s*.12},.002);
    [.012,-.008].forEach((y,i)=>A.yama(ayna([[0,-.0022],[.1,-.002+y*.9],[.1,.0012+y*.9],[0,.0022]],s),{b:2,r:"#ffffff",p:[s*.052,.022+y*.6,.142],ya:s*.5},0)); });
  /* bacaklar ve patiler */
  for(let i=0;i<2;i++){ A.boru([{y:.03,r:.034,b:3+i},{y:-.07,r:.03,b:3+i},{y:-.02,r:.028,b:5+i},{y:-.075,r:.026,b:5+i}],5,{b:3+i,r:0}); el(5+i,1,Q.beyaz,0,-.078,.012,.037,.028,.046,kureG(5,3)); el(5+i,0,0,0,-.08,.01,.033,.025,.041,kureG(5,2));
    A.boru([{y:.045,rx:.038,rz:.052,b:7+i},{y:-.02,rx:.05,rz:.068,b:7+i},{y:-.07,rx:.035,rz:.042,b:7+i},{y:-.02,r:.029,b:9+i},{y:-.075,r:.026,b:9+i}],5,{b:7+i,r:0},[{y:.062,b:7+i},null]); el(9+i,1,Q.beyaz,0,-.078,.016,.038,.028,.052,kureG(5,3)); el(9+i,0,0,0,-.08,.014,.034,.025,.047,kureG(5,2)); }
  /* kuyruk (arkaya doğru üç kemik) */
  A.boru([{z:.02,r:.026,b:11},{z:-.05,r:.03,b:11},{z:0,r:.03,b:12},{z:-.05,r:.03,b:12},{z:0,r:.0295,b:13},{z:-.07,r:.027,b:13}],5,{ek:"z",ters:1,b:11,r:0},[null,{z:-.098,b:13}]); A.boru([{z:-.045,r:.031,b:13},{z:-.08,r:.0265,b:13}],6,{ek:"z",ters:1,b:13,r:1,q:Q.beyaz},[null,{z:-.102,b:13}]);
  /* tekir çizgileri: sırtı saran yaylar, kuyruk halkaları, alın */
  const yay=(b,z,rx,rz,en)=>{ const i0=A.n, o={b,r:2,q:Q.cizgi}; for(let i=0;i<=5;i++){ const a=.32+(PI-.64)*i/5,c=Math.cos(a),s=Math.sin(a),e=en*(.35+.65*s); A.kose(c*rx,s*rz,z-e,c/rx,s/rz,0,o); A.kose(c*rx,s*rz,z+e,c/rx,s/rz,0,o); } for(let i=0;i<5;i++){ const a=i0+i*2; A.I.push(a,a+2,a+1,a+1,a+2,a+3); } };
  yay(0,-.07,.09,.098,.014); yay(0,-.015,.0945,.1025,.015); yay(0,.042,.0945,.1025,.014); yay(1,.012,.083,.0945,.013); [[11,-.045],[12,-.03],[13,-.02]].forEach(([b,z])=>A.boru([{z:z+.012,r:.0318,b},{z:z-.012,r:.0316,b}],5,{ek:"z",ters:1,b,r:2,q:Q.cizgi}));
  [[0,.024],[-.034,.018],[.034,.018]].forEach(([x,h])=>A.yama([[-.007,-h],[.007,-h],[.009,h],[-.009,h]],{b:2,r:2,q:Q.cizgi,p:[x,.137,.113-Math.abs(x)*.35],ya:x*6},.002));
  /* üç renkli kedinin lekeleri */
  el(0,2,Q.leke,.036,.045,-.02,.066,.06,.075,kureG(6,4)); el(1,3,Q.leke,-.032,.04,-.005,.058,.055,.058,kureG(6,4)); el(2,2,Q.leke,.062,.1,.02,.082,.076,.085,kureG(6,4)); el(2,3,Q.leke,-.088,.105,.0,.055,.062,.07,kureG(5,3)); A.boru([{z:.0,r:.0315,b:12},{z:-.05,r:.0315,b:12}],6,{ek:"z",ters:1,b:12,r:3,q:Q.leke});
  A.geo(halkaG(.13,3,10),{b:1,r:5,q:Q.tasma,p:[0,.04,.094],s:[.066,.066,.06],d:[.55,0,0],pur:.4}); A.geo(kureG(5,3),{b:1,r:"#ffd24a",q:Q.tasma,p:[0,-.012,.128],s:.018,pur:.3});
  return A;
}

/* --- martı: 0 gövde, 2 baş, 3-4 iç kanat (sağ/sol), 5-6 dış kanat, 7 bacaklar, 8 kuyruk --- */
function martiG(){
  const A=new Ag(), ak1="#ffffff", gri="#b7c4d1", kara="#2c3440", sari="#ffb52e";
  A.boru([{z:-.135,rx:.03,rz:.028,y:.012},{z:-.07,rx:.064,rz:.064},{z:.02,rx:.078,rz:.08},{z:.09,rx:.062,rz:.066,y:.012},{z:.13,rx:.042,rz:.046,y:.03}],8,{ek:"z",b:0,r:ak1,k:(x,y)=>.86+.14*sst(-.07,.03,y)},[{z:-.15,y:.015},{z:.15,y:.04}]);
  A.geo(kureG(8,6),{b:2,r:ak1,p:[0,.045,.02],s:[.058,.06,.064]}); A.geo(kureG(5,3),{b:2,r:ak1,p:[0,.0,.0],s:[.042,.05,.042]}); { const g=new T.ConeGeometry(.019,.085,5); g.rotateX(PI/2); A.geo(g,{b:2,r:sari,p:[0,.036,.112]}); A.geo(kureG(4,3),{b:2,r:"#e2472f",p:[0,.026,.128],s:[.008,.008,.012]}); }
  [-1,1].forEach(s=>A.yama(daire(6,.0115,.0125),{b:2,r:"#20242c",p:[s*.044,.058,.056],ya:s*.95,pur:.25},.004));
  /* kanat: üstü gri, altı beyaz; içe ve dışa iki parça */
  [-1,1].forEach((s,i)=>{ const kan=(b,L,r)=>{ [1,-1].forEach(yz=>{ const i0=A.n, o={b,r:yz>0?r:ak1}; L.forEach(([x,z,y])=>A.kose(s*x,(y||0)+yz*.004,z,0,yz,0,o)); const ters=(s>0)===(yz>0); for(let k=0;k<L.length-2;k+=2){ const a=i0+k; if(ters) A.I.push(a,a+1,a+2,a+2,a+1,a+3); else A.I.push(a,a+2,a+1,a+2,a+3,a+1); } }); };
    kan(3+i,[[-.01,.075,0],[-.01,-.075,0],[.085,.085,.02],[.085,-.08,.012],[.17,.07,.022],[.17,-.075,.012]],gri); kan(5+i,[[0,.07,.022-.022],[0,-.075,-.01],[.1,.045,-.004],[.1,-.075,-.012]],gri); kan(5+i,[[.1,.045,-.004],[.1,-.075,-.012],[.2,-.035,-.02],[.205,-.085,-.022]],kara); });
  [-1,1].forEach(s=>{ A.boru([{y:.02,r:.0085,x:s*.026},{y:-.105,r:.007,x:s*.026}],4,{b:7,r:sari}); A.yama(ayna([[-.024,-.02],[.0,-.026],[.024,-.02],[.018,.03],[-.018,.03]],1),{b:7,r:sari,p:[s*.026,-.103,.014],ya:0},.004); });
  { const i0=A.n, o={b:8,r:ak1}; [[-.022,0,0],[.022,0,0],[-.05,0,-.095],[.05,0,-.095]].forEach(p=>A.kose(p[0],.004,p[2],0,1,0,o)); A.I.push(i0,i0+1,i0+2,i0+1,i0+3,i0+2,i0,i0+2,i0+1,i0+1,i0+2,i0+3); }
  return A;
}

/* --- konuşma balonu: kameraya dönük tombul levha, içinde kabartma simge (yazı yok) --- */
const BL={kalp:1,simit:2,cay:3,balik:4,kamera:5,nota:6,yildiz:7,gulen:8,zzz:9,pati:10,igne:11,dondurma:12,gunes:13,dis:14,unlem:15,gemi:16};
function balonG(){
  const A=new Ag(), Q=BL, IS=.42, pl=(L,r,q,z,o)=>A.yama(L,Object.assign({b:0,r,q,p:[0,0,z],yum:.4,isi:typeof r==="string"?[r,IS]:null,k:()=>.72},o||{}),(o&&o.bom)||0), tas=(L,x,y)=>L.map(p=>[p[0]+x,p[1]+y]), kay=(L,k,x,y)=>L.map(p=>[p[0]*k+(x||0),p[1]*k+(y||0)]);
  const lev=(w,h,r,ky)=>{ const L=[], K=[[w-r,-h+r,-PI/2],[w-r,h-r,0],[-w+r,h-r,PI/2],[-w+r,-h+r,PI]]; K.forEach(([x,y,a],i)=>{ if(i===3){ for(let j=0;j<=3;j++) L.push([x+Math.cos(a+j*PI/6)*r,y+Math.sin(a+j*PI/6)*r]); L.push([-.13,-h],[ky?-.05:-.04,ky?-h-.27:-h-.2],[.1,-h]); } else for(let j=0;j<=3;j++) L.push([x+Math.cos(a+j*PI/6)*r,y+Math.sin(a+j*PI/6)*r]); }); return L; };
  pl(lev(.56,.5,.27,1),"#1f4a5e",0,-.03); pl(lev(.5,.44,.22),"#fffdf6",0,0);
  const kalp=(k,x,y)=>{ const H=[]; for(let i=0;i<16;i++){ const t=PI-i/16*TAU, sx=Math.sin(t); H.push([.0175*k*16*sx*sx*sx,.0175*k*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))+.02*k]); } return kay(H,1,x,y); };
  pl(kalp(1,0,0),"#ff4d6d",Q.kalp,.03,{bom:.07}); pl(kay(daire(6,.05,.035,.4),1,-.13,.13),"#ffd3dc",Q.kalp,.09);
  const hal=(a,b,r,q,z)=>{ const i0=A.n, o={b:0,r,q,isi:[r,IS],k:()=>.72}, n=12; for(let i=0;i<n;i++){ const t=i/n*TAU,c=Math.cos(t),s=Math.sin(t); A.kose(c*a,s*a,z,-c*.5,-s*.5,1,o); A.kose(c*(a+b)/2,s*(a+b)/2,z+.05,0,0,1,o); A.kose(c*b,s*b,z,c*.5,s*.5,1,o); } for(let i=0;i<n;i++){ const u=i0+i*3,v=i0+((i+1)%n)*3; [0,1].forEach(k=>A.I.push(u+k,u+k+1,v+k,v+k,u+k+1,v+k+1)); } };
  hal(.13,.33,"#d9822b",Q.simit,.03); for(let i=0;i<7;i++){ const t=i/7*TAU+.2; pl(tas(daire(3,.03,.03,i),Math.cos(t)*.235,Math.sin(t)*.235),"#fff0c8",Q.simit,.085); }
  pl([[-.1,-.2],[.1,-.2],[.075,-.03],[.13,.14],[-.13,.14],[-.075,-.03]],"#d2601a",Q.cay,.03,{bom:.03}); pl([[-.13,.14],[.13,.14],[.137,.18],[-.137,.18]],"#ffd9ae",Q.cay,.035); pl(daire(10,.23,.05).map(p=>[p[0],p[1]-.24]),"#2f8fc9",Q.cay,.025); [-.05,.06].forEach((x,i)=>pl([[x-.017,.22],[x+.017,.22],[x+.035,.27],[x+.005,.33],[x-.03,.33],[x+.002,.27]],"#9fb4c0",Q.cay,.03));
  pl(daire(12,.22,.125).map(p=>[p[0]+.05,p[1]]),"#3f9fd6",Q.balik,.03,{bom:.05}); pl([[-.33,-.14],[-.12,0],[-.33,.14],[-.27,0]],"#ff9d3d",Q.balik,.03); pl(kay(daire(6,.027,.027),1,.16,.035),"#12303f",Q.balik,.085); pl([[.0,.1],[.09,.115],[.02,.2],[-.05,.18]],"#ff9d3d",Q.balik,.028);
  pl([[-.27,-.2],[.27,-.2],[.27,.13],[.12,.13],[.08,.2],[-.08,.2],[-.12,.13],[-.27,.13]],"#33475a",Q.kamera,.03); pl(daire(10,.125,.125).map(p=>[p[0],p[1]-.035]),"#e9f3fa",Q.kamera,.045); pl(daire(9,.085,.085).map(p=>[p[0],p[1]-.035]),"#2fa3dc",Q.kamera,.055,{bom:.03}); pl(kay(daire(5,.028,.028),1,.2,.07),"#ffcf3f",Q.kamera,.045);
  pl(daire(8,.085,.066,.3).map(p=>[p[0]-.12,p[1]-.17]),"#7a5cf0",Q.nota,.03,{bom:.02}); pl(daire(8,.085,.066,.3).map(p=>[p[0]+.13,p[1]-.12]),"#7a5cf0",Q.nota,.03,{bom:.02}); pl([[-.07,-.17],[-.03,-.17],[-.03,.2],[-.07,.2]],"#7a5cf0",Q.nota,.03); pl([[.18,-.12],[.22,-.12],[.22,.25],[.18,.25]],"#7a5cf0",Q.nota,.03); pl([[-.07,.12],[.22,.17],[.22,.26],[-.07,.21]],"#7a5cf0",Q.nota,.035);
  { const L=[]; for(let i=0;i<10;i++){ const t=i/10*TAU+PI/2,r=i%2?.15:.33; L.push([Math.cos(t)*r,Math.sin(t)*r-.01]); } pl(L,"#ffbf1f",Q.yildiz,.03,{bom:.08}); }
  pl(daire(14,.29,.29),"#ffcf3a",Q.gulen,.03,{bom:.04}); [-.1,.1].forEach(x=>pl(daire(6,.032,.05).map(p=>[p[0]+x,p[1]+.06]),"#4a2f1d",Q.gulen,.085)); pl([[-.15,-.04],[-.09,-.13],[0,-.165],[.09,-.13],[.15,-.04],[0,-.09]],"#a63a2b",Q.gulen,.08);
  [[-.17,-.17,.75],[.03,.0,1],[.24,.2,.6]].forEach(([x,y,k],i)=>{ const r="#5b7fd6"; [[[-.1,.07],[.1,.07],[.1,.11],[-.1,.11]],[[-.1,-.11],[.1,-.11],[.1,-.07],[-.1,-.07]],[[-.1,-.08],[-.045,-.08],[.1,.08],[.045,.08]]].forEach(L=>pl(kay(L,k,x,y),r,Q.zzz,.03)); });
  pl([[-.17,-.12],[-.08,-.2],[.08,-.2],[.17,-.12],[.1,.02],[0,.06],[-.1,.02]],"#8a5a3c",Q.pati,.03,{bom:.05}); [[-.2,.07],[-.08,.18],[.08,.18],[.2,.07]].forEach(([x,y])=>pl(kay(daire(7,.06,.075),1,x,y),"#8a5a3c",Q.pati,.03,{bom:.03}));
  pl([[0,-.32],[.17,-.02],[.21,.11],[.15,.25],[0,.31],[-.15,.25],[-.21,.11],[-.17,-.02]],"#ff5252",Q.igne,.03,{bom:.03}); pl(daire(8,.085,.085).map(p=>[p[0],p[1]+.12]),"#ffffff",Q.igne,.07);
  pl([[0,-.31],[.13,.02],[-.13,.02]],"#dea05a",Q.dondurma,.03); pl(daire(9,.16,.14).map(p=>[p[0],p[1]+.09]),"#ff8fb3",Q.dondurma,.035,{bom:.05}); pl(daire(8,.11,.1).map(p=>[p[0]+.01,p[1]+.24]),"#fff0c8",Q.dondurma,.04,{bom:.05});
  { const L=[]; for(let i=0;i<20;i++){ const t=i/20*TAU,r=i%2?.21:.33; L.push([Math.cos(t)*r,Math.sin(t)*r]); } pl(L,"#ff9f1c",Q.gunes,.03); pl(daire(11,.175,.175),"#ffd43a",Q.gunes,.045,{bom:.05}); }
  pl([[-.09,-.28],[-.02,-.08],[.02,-.08],[.09,-.28],[.17,-.18],[.2,.03],[.25,.17],[.17,.28],[.06,.26],[0,.23],[-.06,.26],[-.17,.28],[-.25,.17],[-.2,.03],[-.17,-.18]],"#5cc3ea",Q.dis,.03); pl([[-.08,-.22],[-.035,-.03],[.035,-.03],[.08,-.22],[.135,-.14],[.16,.04],[.2,.16],[.14,.235],[.05,.215],[0,.19],[-.05,.215],[-.14,.235],[-.2,.16],[-.16,.04],[-.135,-.14]],"#ffffff",Q.dis,.045,{bom:.03});
  pl([[-.035,-.08],[.035,-.08],[.07,.28],[-.07,.28]],"#ff6b2c",Q.unlem,.03); pl(daire(8,.05,.05).map(p=>[p[0],p[1]-.19]),"#ff6b2c",Q.unlem,.03);
  pl([[-.3,-.05],[-.2,-.22],[.2,-.22],[.3,-.05]],"#2f6fb3",Q.gemi,.03); pl([[-.18,-.05],[.18,-.05],[.18,.08],[-.18,.08]],"#ffffff",Q.gemi,.028,{r:"#dfeaf2"}); pl([[-.1,.08],[.12,.08],[.12,.17],[-.1,.17]],"#bcd3e3",Q.gemi,.03); pl([[.0,.17],[.09,.17],[.09,.3],[.0,.3]],"#ff6b57",Q.gemi,.03);
  return A;
}

/* ------------------------------------------------------------------ */
/* 3) DURUŞLAR                                                         */
/* ------------------------------------------------------------------ */
/* Klipler sayfa ömründe bir kez hesaplanır: her satır bütün kemiklerin yerini tutar, gölgelendirici iki satır arasını yumuşatır. */
const dugum=(u,x,y,z)=>{ const o=new T.Object3D(); o.position.set(x,y,z); if(u) u.add(o); return o; };
const BU=.235, BA=.205, KU=.205, KO=.214, BILEK=.058;   // bacak ve kol kemik boyları, bileğin yerden yüksekliği
function insanS(){ const K=new T.Object3D(), kalca=dugum(K,0,.488,0), govde=dugum(kalca,0,.13,0), bas=dugum(govde,0,.335,0), ust=[dugum(govde,-.193,.25,0),dugum(govde,.193,.25,0)], on=ust.map(u=>dugum(u,0,-KU,0)), el=on.map(u=>dugum(u,0,-.215,.02)), uy=[dugum(kalca,-.077,0,0),dugum(kalca,.077,0,0)], ba=uy.map(u=>dugum(u,0,-BU,0)), ay=ba.map(u=>dugum(u,0,-BA,0)), yer=dugum(K,0,0,0);
  const S={K,kalca,govde,bas,ust,on,el,uy,ba,ay,yer,B:[kalca,govde,bas,ust[0],ust[1],on[0],on[1],el[0],el[1],uy[0],uy[1],ba[0],ba[1],ay[0],ay[1],yer]};
  const v=new T.Vector3(),D=new T.Vector3(),P=new T.Vector3(),E=new T.Vector3(),C=new T.Vector3(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();
  /* kol açısı: ux öne(-) arkaya(+), dis dışa, fx dirsek */
  S.kol=(i,ux,dis,fx,uy2)=>{ ust[i].rotation.set(ux,uy2||0,(i?1:-1)*dis); on[i].rotation.set(fx,0,0); };
  /* eli kişinin ekseninde bir noktaya götürür; kd: dirseğin bakacağı yan (varsayılan aşağı ve dışa) */
  S.ele=(i,x,y,z,kd)=>{ K.updateMatrixWorld(true); govde.worldToLocal(v.set(x,y,z)); const O=ust[i].position; D.subVectors(v,O); let L=D.length()||1e-4; D.multiplyScalar(1/L); L=clamp(L,.03,KU+KO-.004); P.set(kd?kd[0]:(i?.55:-.55),kd?kd[1]:-.7,kd?kd[2]:-.25); P.addScaledVector(D,-P.dot(D)).normalize();
    const c=clamp((KU*KU+L*L-KO*KO)/(2*KU*L),-1,1), s=Math.sqrt(1-c*c); E.copy(O).addScaledVector(D,KU*c).addScaledVector(P,KU*s); C.copy(O).addScaledVector(D,L); Y.subVectors(O,E).normalize(); Z.subVectors(C,E); const F=X.copy(Z).normalize().clone(); Z.addScaledVector(Y,-Z.dot(Y)); if(Z.lengthSq()<1e-7) Z.copy(P).negate(); Z.normalize(); X.crossVectors(Y,Z).normalize(); M.makeBasis(X,Y,Z); ust[i].quaternion.setFromRotationMatrix(M); on[i].rotation.set(-Math.acos(clamp(-Y.dot(F),-1,1)),0,0); };
  /* bileği (öne z, yukarı y) noktasına koyar, taban eg açısıyla durur (+ topuk kalkık) */
  S.bas_=(i,z,y,eg,ac)=>{ const hp=kalca.position, dz=z-hp.z, dy=y-hp.y, d=clamp(Math.hypot(dz,dy),.06,BU+BA-.0008), al=Math.atan2(dz,-dy), a=Math.acos(clamp((BU*BU+d*d-BA*BA)/(2*BU*d),-1,1)), k=PI-Math.acos(clamp((BU*BU+BA*BA-d*d)/(2*BU*BA),-1,1)), yn=clamp(-hp.x/.43,-.4,.4); uy[i].rotation.set(-(al+a),(i?1:-1)*(ac==null?.13:ac),yn); ba[i].rotation.set(k,0,0); ay[i].rotation.set(al+a-k+(eg||0),0,-yn); };
  /* elde duran eşyanın dünyaya göre açısı */
  S.dik=(i,x,y,z)=>{ on[i].updateWorldMatrix(true,false); on[i].getWorldQuaternion(q); el[i].quaternion.copy(q.invert()).multiply(new T.Quaternion().setFromEuler(e.set(x||0,y||0,z||0))); };
  S.sifir=()=>{ S.B.forEach(b=>{ b.rotation.set(0,0,0); b.scale.set(1,1,1); }); kalca.position.set(0,.488,0); yer.position.set(0,0,0); S.kol(0,.04,.085,-.2); S.kol(1,.04,.085,-.2); S.bas_(0,0,BILEK); S.bas_(1,0,BILEK); };
  /* ayakta: soluk, ağırlık aktarma */
  S.ayakta=(u,g)=>{ const s=Math.sin(TAU*u); kalca.position.x=.016*s*(g==null?1:g); kalca.position.y=.486-.003*Math.abs(s); S.bas_(0,.0,BILEK); S.bas_(1,.02,BILEK); const n=Math.sin(TAU*u*2); govde.rotation.set(.025+.014*n,0,-.03*s*(g==null?1:g)); bas.rotation.set(.02-.01*n,0,.025*s); };
  /* oturur: kalça .435, ayaklar öne sarkar */
  S.oturur=(u,o)=>{ o=o||{}; const n=Math.sin(TAU*u*2); kalca.position.set(0,.435,0); govde.rotation.set((o.eg==null?.05:o.eg)+.012*n,0,0); const sl=o.sal||0; [0,1].forEach(i=>S.bas_(i,.262+sl*Math.sin(TAU*u*2+i*PI)*.09,.172+(sl?.02*Math.cos(TAU*u*2+i*PI):0),.1+sl*.2*Math.sin(TAU*u*2+i*PI),.1)); bas.rotation.set(.03-.01*n,0,0); };
  return S; }
/* yürüyüş: s oranında yere basan ayak gövdeye göre düz geri gider (kişi ileri giderken yerinde durur), sonra kalkıp öne geçer */
function yuruPoz(S,u,o){ const b=o.S, s=o.s||.58, A=o.kol==null?.44:o.kol, c=Math.cos(TAU*u); S.kalca.position.y=o.hy+(o.bob||.012)*Math.cos(2*TAU*(u-s/2)); const eg=o.eg==null?.05:o.eg;
  for(let i=0;i<2;i++){ const q=(u+(i?.5:0))%1; let z,y,e; if(q<s){ const t=q/s; z=b*s*(.5-t); e=t<.18?-.32*(1-t/.18):t>.7?.85*Math.pow((t-.7)/.3,1.5):0; y=e>0?.092*Math.sin(e):.05*Math.sin(-e); z+=e>0?.092*(1-Math.cos(e)):0; } else { const t=(q-s)/(1-s), k=t*t*(3-2*t); z=b*s*(k-.5)+.031*(1-k); e=lerp(.85,-.32,sst(0,.8,t)); y=lerp(.069,.0157,sst(0,.7,t))+(o.kal||.03)*Math.sin(PI*t); } S.bas_(i,z,BILEK+y,e,o.ac); }
  S.govde.rotation.set(eg+.015*Math.cos(2*TAU*u),-.10*c*(o.don==null?1:o.don),(o.yal||.035)*Math.sin(TAU*u)); S.bas.rotation.set(-eg*.7+.015*Math.cos(2*TAU*u+1),.075*c,-(o.yal||.035)*.8*Math.sin(TAU*u)); S.kol(0,A*c+.02,.085,-.24-.34*Math.max(0,-c)); S.kol(1,-A*c+.02,.085,-.24-.34*Math.max(0,c)); }
const Kn={};   // klip adı → [ilk satır, satır (eksi: bir kez), süre sn, adım boyu]
const OLU={};  // oltanın ucu: klip adı → kişinin ekseninde [x,y,z,...] (misina buradan başlar)
let KL=null;
function klipKur(){
  if(KL) return KL; const S=insanS(), SAT=[], m=new T.Matrix4(), e=S;
  const kaydet=(B)=>{ const r=new Float32Array(KEM*12); for(let b=0;b<KEM;b++){ const q=B[b]?B[b].matrixWorld:m, t=q.elements, k=b*12; r[k]=t[0]; r[k+1]=t[4]; r[k+2]=t[8]; r[k+3]=t[12]; r[k+4]=t[1]; r[k+5]=t[5]; r[k+6]=t[9]; r[k+7]=t[13]; r[k+8]=t[2]; r[k+9]=t[6]; r[k+10]=t[10]; r[k+11]=t[14]; } SAT.push(r); };
  const kl=(ad,n,sure,f,o)=>{ o=o||{}; const S2=o.S||S; Kn[ad]=[SAT.length,o.tek?-n:n,sure,o.adim||0]; for(let j=0;j<n;j++){ S2.sifir(); f(o.tek?j/(n-1):j/n); S2.K.updateMatrixWorld(true); kaydet(S2.B); if(o.uc){ const v=new T.Vector3(0,1.28,.012).applyMatrix4(S2.el[0].matrixWorld); (OLU[ad]=OLU[ad]||[]).push(v.x,v.y,v.z); } } };
  SAT.push((()=>{ const r=new Float32Array(KEM*12); for(let b=0;b<KEM;b++){ r[b*12]=r[b*12+5]=r[b*12+10]=1; } return r; })()); Kn.sabit=[0,1,1,0];
  const {kalca,govde,bas,yer}=S, sn=(u,k,f)=>Math.sin(TAU*(u*(k||1)+(f||0)));
  /* --- yürüyüşler --- */
  const YU={S:.76,hy:.459}; kl("yuru",24,0,u=>yuruPoz(S,u,YU),{adim:.76});
  kl("yuruCek",24,0,u=>{ yuruPoz(S,u,YU); S.ele(0,-.215,.475+.006*sn(u,2),-.165,[-.4,.3,-1]); yer.position.set(-.215,0,-.585); yer.rotation.set(.7+.012*sn(u,2),0,.014*sn(u)); },{adim:.76});
  kl("yuruTut",24,0,u=>{ yuruPoz(S,u,YU); S.ele(0,-.1,.755+.008*sn(u,2),.24); S.dik(0,.05,0,0); },{adim:.76});
  kl("yuruCocuk",20,0,u=>{ yuruPoz(S,u,{S:.72,hy:.455,bob:.024,kal:.052,kol:.8,eg:.04,yal:.06}); S.ele(1,.27,.86+.02*sn(u,2),.12,[.8,-.5,-.2]); S.dik(1,.10*sn(u),0,.10*sn(u,1,.2)); bas.rotation.z+=.05*sn(u); },{adim:.72});
  kl("yuruSek",20,0,u=>{ yuruPoz(S,u,{S:.72,hy:.455,bob:.026,kal:.055,kol:.72,eg:.04,yal:.06}); bas.rotation.z+=.05*sn(u); },{adim:.72});
  kl("kos",18,0,u=>{ yuruPoz(S,u,{S:1.22,s:.34,hy:.452,bob:-.026,kal:.075,kol:.72,eg:.15,yal:.03}); [0,1].forEach(i=>{ S.on[i].rotation.x=-1.25; }); },{adim:1.22});
  kl("yuruEle",24,0,u=>{ yuruPoz(S,u,{S:.74,hy:.459,don:.5}); S.ele(0,-.33,.515+.008*sn(u,2),.05+.03*sn(u),[-1,.1,-.4]); bas.rotation.set(.10,-.30+.05*sn(u),.05); },{adim:.74});
  kl("yuruKol",24,0,u=>{ yuruPoz(S,u,{S:.58,hy:.461,bob:.008,kal:.018,kol:.26,eg:.06,don:.4}); S.ele(0,-.095,.735+.005*sn(u,2),.205,[-1,-.25,-.15]); bas.rotation.set(.05,-.34+.05*sn(u),.04); },{adim:.58});
  kl("yuruYasli",24,0,u=>{ yuruPoz(S,u,{S:.52,hy:.462,bob:.007,kal:.014,kol:.1,eg:.17,yal:.05,don:.4}); S.ele(0,-.035,.575,-.175,[-1,.1,-.4]); S.ele(1,.045,.56,-.18,[1,.1,-.4]); bas.rotation.x=-.05; },{adim:.52});
  kl("yuruBaston",24,0,u=>{ yuruPoz(S,u,{S:.5,hy:.46,bob:.007,kal:.014,kol:.16,eg:.2,yal:.05,don:.4}); const z=.2+.09*Math.cos(TAU*(u-.5)); S.ele(0,-.235,.475+.022*Math.max(0,sn(u,1,.45)),z); S.dik(0,(z-.2)*-.9,0,0); S.kol(1,.12-.12*Math.cos(TAU*u),.1,-.35); bas.rotation.x=-.08; },{adim:.5});
  /* --- ayakta --- */
  const T2=(u)=>S.ayakta(u);
  kl("dur",16,4.4,u=>{ T2(u); bas.rotation.y=.12*sn(u,1,.1); });
  kl("bak",32,8,u=>{ T2(u); const y=ak(u,[.04,0,.14,-.62,.34,-.55,.46,.5,.68,.6,.8,0]); bas.rotation.y=y; govde.rotation.y=y*.25; bas.rotation.x=ak(u,[.0,.02,.2,-.06,.6,-.08,.9,.03]); });
  kl("elArka",16,5,u=>{ T2(u); S.ele(0,-.03,.58,-.165,[-1,.1,-.4]); S.ele(1,.045,.565,-.17,[1,.1,-.4]); bas.rotation.set(-.05,.22*sn(u),0); });
  kl("elBelde",24,5,u=>{ T2(u); S.ele(0,-.185,.60,.03,[-1,.1,-.25]); S.ele(1,.185,.60,.03,[1,.1,-.25]); bas.rotation.set(.02+.08*Math.max(0,sn(u,2)),.18*sn(u,1,.3),.04*sn(u)); });
  kl("konus",32,5.2,u=>{ T2(u); const a=.5+.5*sn(u,3), b=.5+.5*sn(u,2,.3); S.ele(0,-.15-.05*a,.74+.13*a,.24+.04*b); S.ele(1,.17+.04*b,.62+.12*b*ak(u,[0,0,.3,1,.6,1,.8,0]),.17); bas.rotation.set(.02+.07*sn(u,4),.10*sn(u,1),.05*sn(u,2)); govde.rotation.y=.07*sn(u); });
  kl("dinle",32,5.6,u=>{ T2(u); const g=ak(u,[.0,0,.5,0,.6,1,.78,1,.9,0]); S.ele(0,.09,.735,.155,[-.9,-.4,.3]); S.ele(1,-.075,.765,.17,[.9,-.4,.3]); bas.rotation.set(.03+.09*Math.max(0,sn(u,3))*(1-g)-.2*g,.06*sn(u),.05*sn(u,1,.2)); govde.rotation.x=.02-.08*g+.02*g*sn(u,9); });
  kl("telefon",32,7.5,u=>{ T2(u); const k=ak(u,[0,0,.66,0,.74,1,.88,1,.96,0]); S.ele(0,-.065,.835-.03*k,.255+.02*k); S.dik(0,.05,.12,0); bas.rotation.set(lerp(.42,.0,k),lerp(-.05,.35,k),0); S.kol(1,.02,.09,-.25); });
  kl("foto",40,7,u=>{ T2(u); const k=ak(u,[.0,0,.05,0,.16,1,.72,1,.84,0]), p=.22*Math.sin(TAU*clamp((u-.2)/.5,0,1)); S.ele(0,-.068,lerp(.80,1.085,k),lerp(.24,.30,k)); S.ele(1,.062,lerp(.80,1.085,k),lerp(.24,.30,k)); S.dik(0,lerp(.7,-.02,k),0,0); bas.rotation.set(lerp(.44,-.02,k),0,0); govde.rotation.y=p*k; kalca.rotation.y=p*.3*k; });
  kl("ozcekim",24,4.6,u=>{ T2(u); S.ele(0,-.245+.01*sn(u),1.09,.34,[-.8,-.6,0]); S.dik(0,-.25,-.45,0); S.ele(1,.24,1.03,.16,[.9,-.4,0]); bas.rotation.set(-.12,-.12+.08*sn(u),.2+.05*sn(u,2)); kalca.position.x=.02; govde.rotation.z=.05; });
  kl("el",16,.95,u=>{ T2(0); const h=.012*Math.abs(sn(u)); kalca.position.y=.482+h; S.bas_(0,0,BILEK); S.bas_(1,.02,BILEK); S.ele(0,-.405+.075*sn(u),1.17+.02*Math.cos(TAU*u),.07,[-1,-.35,-.2]); S.ele(1,.21,.60,.05,[1,.1,-.25]); bas.rotation.set(-.12,-.05,.09+.04*sn(u)); govde.rotation.z=.05; });
  kl("sevin",20,.8,u=>{ const h=Math.max(0,sn(u))*.11, c=Math.max(0,-sn(u)); kalca.position.y=.478+h-.05*c; [0,1].forEach(i=>S.bas_(i,.01,BILEK+h*.9,h*3.2)); S.ele(0,-.40+.02*sn(u),1.17+.05*sn(u),.05,[-1,-.35,-.1]); S.ele(1,.40-.02*sn(u),1.17+.05*sn(u),.05,[1,-.35,-.1]); bas.rotation.set(-.2,0,.06*sn(u)); govde.rotation.x=-.06; });
  kl("alkis",12,.44,u=>{ T2(0); const d=.02+.075*(.5+.5*sn(u)); S.ele(0,-d,.86,.27,[-.9,-.5,0]); S.ele(1,d,.86,.27,[.9,-.5,0]); bas.rotation.set(-.06,0,.05*sn(u)); });
  kl("alkis2",12,.44,u=>{ S.oturur(0,{eg:.02}); const d=.02+.075*(.5+.5*sn(u)); S.ele(0,-d,.83,.27,[-.9,-.5,0]); S.ele(1,d,.83,.27,[.9,-.5,0]); bas.rotation.set(-.1,0,.05*sn(u)); });
  kl("icec",32,6.4,u=>{ T2(u); const k=ak(u,[.0,0,.30,0,.42,1,.58,1,.70,0]); S.ele(0,lerp(-.12,-.045,k),lerp(.77,1.015,k),lerp(.235,.235,k)); S.dik(0,-.55*k,0,0); bas.rotation.set(lerp(.03,-.16,k),.14*sn(u)*(1-k),0); S.kol(1,.03,.09,-.22); });
  kl("tutDur",16,5,u=>{ T2(u); S.ele(0,-.12,.765,.235); S.dik(0,.04,0,0); bas.rotation.y=.35*sn(u,1,.1); S.kol(1,.03,.09,-.22); });
  kl("valizDur",16,5,u=>{ T2(u); yer.position.set(-.285,0,-.02); S.ele(0,-.275,.655,.02); bas.rotation.y=.4*sn(u,1,.1); S.kol(1,.03,.09,-.22); });
  kl("bastonDur",24,6,u=>{ T2(u); S.ele(0,-.215,.497,.17,[-1,.1,-.3]); S.dik(0,.04,0,0); S.ele(1,.06,.57,-.17,[1,.1,-.4]); govde.rotation.x=.12; bas.rotation.set(-.08,ak(u,[.05,0,.2,-.5,.42,-.45,.55,.4,.75,.5,.92,0]),0); });
  kl("sira",32,7,u=>{ T2(u); const k=ak(u,[0,0,.34,0,.42,1,.56,1,.64,0]); S.kol(0,.03,.09,-.22); S.ele(1,lerp(.22,.05,k),lerp(.5,.80,k),lerp(.06,.22,k)); bas.rotation.set(lerp(.0,.32,k),lerp(ak(u,[.0,0,.75,.0,.82,.5,.92,.5]),.16,k),0); });
  kl("uzan",28,1.7,u=>{ T2(0); const k=ak(u*.999,[0,0,.3,1,.52,1,.85,0,.999,0]); S.ele(0,lerp(-.12,-.06,k),lerp(.77,.84,k),lerp(.235,.40,k)); S.dik(0,0,0,0); govde.rotation.x=.03+.12*k; bas.rotation.x=.12; S.kol(1,.05,.09,-.25); },{tek:1});
  kl("comel",20,2.2,u=>{ kalca.position.set(0,.215,-.10); S.bas_(0,-.02,BILEK+.05,.55,.2); S.bas_(1,.11,BILEK,0,.24); govde.rotation.set(.52,0,0); bas.rotation.set(-.05,.05*sn(u),.06*sn(u)); S.ele(0,-.10,.27+.012*sn(u,1,.25),.40+.05*sn(u)); S.ele(1,.13,.33,.16); });
  /* --- oturan --- */
  const O2=(u,o)=>S.oturur(u,o), diz=(i,a)=>S.ele(i,(i?1:-1)*(.105+(a||0)),.505,.175,[(i?1:-1),.05,-.4]);
  kl("otur",32,8,u=>{ O2(u,{sal:.0}); diz(0); diz(1); const y=ak(u,[.05,0,.2,-.45,.4,-.4,.55,.4,.75,.5,.9,0]); bas.rotation.y=y; });
  kl("oturSallan",24,2.6,u=>{ O2(u,{sal:1}); S.ele(0,-.17,.46,.05,[-1,.2,-.5]); S.ele(1,.17,.46,.05,[1,.2,-.5]); bas.rotation.set(-.03,.25*sn(u),.06*sn(u,2)); });
  kl("oturKonus",32,5.4,u=>{ O2(u); const a=.5+.5*sn(u,3), g=ak(u,[0,1,.45,1,.58,0,.9,0]); S.ele(0,lerp(-.105,-.17-.03*a,g),lerp(.505,.72+.10*a,g),lerp(.175,.25,g)); diz(1); bas.rotation.set(.02+.06*sn(u,4)*g,.42+.08*sn(u),.04*sn(u,2)); govde.rotation.y=.16; });
  kl("oturDinle",32,5.4,u=>{ O2(u); diz(0); diz(1); const g=ak(u,[0,0,.5,0,.6,1,.76,1,.88,0]); bas.rotation.set(.04+.08*Math.max(0,sn(u,3))*(1-g)-.16*g,-.42+.05*sn(u),0); govde.rotation.set(.05-.05*g,-.14,0); });
  kl("oturIc",32,7.4,u=>{ O2(u); const k=ak(u,[0,0,.34,0,.46,1,.60,1,.72,0]); S.ele(0,lerp(-.12,-.04,k),lerp(.66,.965,k),lerp(.225,.235,k)); S.dik(0,-.5*k,0,0); diz(1); bas.rotation.set(lerp(.03,-.14,k),.3*sn(u,1,.1)*(1-k),0); });
  kl("oturTel",24,6.4,u=>{ O2(u,{eg:.1}); S.ele(0,-.06,.765,.235); S.dik(0,.1,.1,0); diz(1); bas.rotation.set(.42+.02*sn(u,2),-.04,0); });
  kl("oturOku",32,8,u=>{ O2(u,{eg:.08}); const k=ak(u,[0,0,.55,0,.62,1,.68,1,.76,0]); S.ele(0,-.095,.715,.22); S.ele(1,lerp(.095,.0,k),lerp(.715,.80,k),lerp(.22,.24,k)); S.dik(0,-.12,0,0); bas.rotation.set(.40,.12*Math.sin(TAU*u*3)*.6,0); });
  kl("oturBaston",24,7,u=>{ O2(u,{eg:.15}); S.ele(0,-.022,.535,.335,[-.8,-.5,.1]); S.dik(0,0,0,0); S.ele(1,.03,.56,.33,[.8,-.5,.1]); bas.rotation.set(-.06+.04*Math.max(0,sn(u,2)),ak(u,[.05,0,.2,.45,.4,.4,.56,-.4,.78,-.45,.92,0]),0); });
  kl("oturEl",16,.95,u=>{ O2(0,{eg:-.02}); S.ele(0,-.40+.075*sn(u),1.12+.02*Math.cos(TAU*u),.09,[-1,-.35,-.2]); diz(1); bas.rotation.set(-.14,-.05,.09+.04*sn(u)); govde.rotation.z=.05; });
  kl("oturYaslan",20,6,u=>{ O2(u,{eg:-.16}); S.ele(0,-.36,.80,-.10,[-.6,.2,-1]); S.ele(1,.36,.80,-.10,[.6,.2,-1]); bas.rotation.set(-.22,.16*sn(u),.05*sn(u,1,.2)); S.bas_(0,.31,.16,-.1); S.bas_(1,.29,.18,-.1); });
  /* --- simitçi --- */
  kl("satBekle",40,9,u=>{ T2(u); const c=ak(u,[0,0,.5,0,.56,1,.82,1,.9,0]); S.ele(1,lerp(.2,.13,c),lerp(.72,1.05,c),lerp(.26,.19,c)); S.ele(0,-.2+.05*sn(u,4)*(1-c),.70,.29); bas.rotation.set(lerp(.05,-.16,c)+.03*c*sn(u,7),lerp(.25*sn(u),.38*sn(u,2),c),0); govde.rotation.x=lerp(.08,-.04,c); });
  kl("satVer",36,2.6,u=>{ T2(0); const a=ak(u*.999,[0,0,.2,1,.38,1,.62,0,.999,0]), b=ak(u*.999,[0,0,.38,0,.6,1,.8,1,.96,0,.999,0]); S.ele(0,-.12-.14*a+.06*b,.76+.02*a+.10*b,.24-.04*a+.16*b); S.dik(0,.12*a,-.9*a,0); S.ele(1,.19,.72,.24); govde.rotation.set(.07+.10*b,-.35*a,0); bas.rotation.set(.12*a,-.3*a,0); },{tek:1});
  kl("satCay",36,3,u=>{ T2(0); const k=ak(u*.999,[0,0,.18,1,.72,1,.95,0,.999,0]); S.ele(0,-.15,.77+.16*k,.24); S.dik(0,.75*k,.35,0); S.ele(1,.05,.72,.3); govde.rotation.x=.09; bas.rotation.set(.26*k,-.06,0); },{tek:1});
  /* --- balıkçı: sağ elde sap, sol elde makara --- */
  const olta=(rx,ry,rz,lx,ly,lz,a,y)=>{ S.ele(0,rx,ry,rz); S.ele(1,lx,ly,lz); S.dik(0,a,y||0,0); };
  kl("oltaBekle",32,6.5,u=>{ T2(u); const k=ak(u,[0,0,.62,0,.7,1,.8,1,.9,0]); olta(-.085,.70+.03*k,.215,.03,.655+.03*k,.29,1.02-.12*k+.012*sn(u,3),.05); bas.rotation.set(.16,.10*sn(u),0); },{uc:1});
  kl("oltaAt",44,2.4,u=>{ const v=u*.999, g=ak(v,[0,0,.30,1,.42,1,.52,0,.999,0]), f=ak(v,[0,0,.42,0,.53,1,.66,1,.95,0,.999,0]); T2(0); govde.rotation.set(.03-.16*g+.2*f,.28*g,0); olta(-.085-.10*g+.03*f,.70+.34*g+.08*f,.215-.17*g+.12*f,.03-.05*g,.655+.27*g+.1*f,.29-.13*g+.06*f,1.02-1.95*g+.36*f,.05); bas.rotation.set(-.08*g+.1,-.2*g,0); S.bas_(0,-.05*g,BILEK); S.bas_(1,.02+.05*g,BILEK); },{tek:1,uc:1});
  kl("oltaCek",20,.8,u=>{ T2(0); govde.rotation.set(-.13+.03*sn(u),0,.02*sn(u)); olta(-.09,.74+.02*sn(u),.2,.045+.035*Math.cos(TAU*u),.70+.035*sn(u),.27,.36+.07*sn(u,1,.3),.04); bas.rotation.set(.1,0,0); kalca.position.z=-.03; S.bas_(0,-.08,BILEK); S.bas_(1,.1,BILEK); },{uc:1});
  kl("balikTut",32,3.2,u=>{ T2(u); const k=ak(u*.999,[0,0,.18,1,.85,1,.999,0]), z=.025*Math.abs(sn(u,4))*k; kalca.position.y+=z; S.bas_(0,0,BILEK+z); S.bas_(1,.02,BILEK+z); S.ele(0,-.235,.60,.12); S.dik(0,.06,0,0); S.ele(1,lerp(.12,.2,k),lerp(.72,1.12,k),lerp(.25,.27,k),[.9,-.4,0]); S.dik(1,0,0,.12*sn(u,6)); bas.rotation.set(-.12*k,.24*k,0); },{tek:1,uc:1});
  kediKlip(kl); martiKlip(kl);
  const W=KEM*3, H=SAT.length, d=new Float32Array(W*H*4); SAT.forEach((r,j)=>d.set(r,j*W*4)); return KL={d,W,H};
}
/* --- kedi iskeleti ve klipleri --- */
function kediS(){ const K=new T.Object3D(), arka=dugum(K,0,.205,-.1), on=dugum(arka,0,.004,.2), bas=dugum(on,0,.07,.105), ou=[dugum(on,-.05,-.03,.012),dugum(on,.05,-.03,.012)], oa=ou.map(b=>dugum(b,0,-.082,0)), au=[dugum(arka,-.056,-.02,-.02),dugum(arka,.056,-.02,-.02)], aa=au.map(b=>dugum(b,0,-.086,0)), k1=dugum(arka,0,.045,-.1), k2=dugum(k1,0,0,-.075), k3=dugum(k2,0,0,-.075);
  const S={K,arka,on,bas,ou,oa,au,aa,k:[k1,k2,k3],B:[arka,on,bas,ou[0],ou[1],oa[0],oa[1],au[0],au[1],aa[0],aa[1],k1,k2,k3]}, P0=S.B.map(b=>b.position.clone());
  S.sifir=()=>{ S.B.forEach((b,i)=>{ b.position.copy(P0[i]); b.rotation.set(0,0,0); }); };
  S.kuy=(a,b,c,y,y2)=>{ k1.rotation.set(a,y||0,0); k2.rotation.set(b,y2||0,0); k3.rotation.set(c,y2||0,0); }; return S; }
function kediKlip(kl){ const S=kediS(), {arka,on,bas,ou,oa,au,aa}=S, o={S}, sn=(u,k,f)=>Math.sin(TAU*(u*(k||1)+(f||0)));
  /* oturma: arka aşağı, göğüs dik, ön bacaklar düz */
  const oturur=(k)=>{ k=k==null?1:k; arka.position.set(0,lerp(.205,.115,k),lerp(-.1,-.07,k)); arka.rotation.x=-.86*k; on.rotation.x=.36*k; bas.rotation.x=.44*k; [0,1].forEach(i=>{ ou[i].rotation.x=.5*k; oa[i].rotation.x=.02*k; au[i].rotation.set(-.62*k,(i?1:-1)*.28*k,0); aa[i].rotation.x=1.42*k; }); S.kuy(1.02*k,.0,-.05*k,.7*k,.85*k); };
  kl("kOtur",40,9,u=>{ oturur(); const y=ak(u,[.05,0,.15,-.6,.32,-.5,.45,.45,.62,.55,.75,0]); bas.rotation.y=y; bas.rotation.z=.10*sn(u,1,.2); S.k[2].rotation.y=.85+.35*sn(u,5); on.rotation.x+=.015*sn(u,3); },o);
  kl("kBekle",32,5,u=>{ oturur(); bas.rotation.x=.44-.42; bas.rotation.y=.12*sn(u); on.rotation.x+=.02*sn(u,2); S.k[2].rotation.y=.85+.5*Math.max(0,sn(u,4))*ak(u,[0,0,.3,1,.7,1,.9,0]); S.k[1].rotation.y=.85+.12*sn(u,2); },o);
  kl("kYalan",32,2.6,u=>{ oturur(); const k=.5+.5*sn(u,2); ou[0].rotation.set(-1.1,0,.12); oa[0].rotation.x=-1.05-.18*k; bas.rotation.set(.72+.12*k,-.22,-.16); on.rotation.x+=.08; S.k[2].rotation.y=.85+.15*sn(u); },o);
  kl("kUyu",20,4,u=>{ const n=sn(u)*.5+.5; arka.position.set(0,.085,-.07); arka.rotation.set(.05,.55,.0); on.position.set(0,-.004,.185); on.rotation.set(.08,.62,0); bas.position.y=.02+.008*n; bas.rotation.set(.42,.55,.42); arka.scale&&arka.scale.set(1+.02*n,1+.05*n,1); on.scale.set(1+.015*n,1+.03*n,1); [0,1].forEach(i=>{ ou[i].rotation.set(-1.35,(i?.3:-.1),0); oa[i].rotation.x=-.2; au[i].rotation.set(-1.25,(i?.2:-.2),0); aa[i].rotation.x=2.0; }); S.k[0].position.y=.01; S.kuy(.12,0,0,-.85,-.95); },o);
  kl("kGerin",36,3.4,u=>{ const v=u*.999, k=ak(v,[0,0,.22,1,.62,1,.85,0,.999,0]), a=ak(v,[0,0,.6,0,.74,1,.88,1,.999,0]); arka.position.y=.205+.03*k; arka.rotation.x=.42*k-.12*a; on.rotation.x=.02*k; bas.rotation.x=-.62*k+.1*a; ou.forEach((b,i)=>{ b.rotation.x=-1.62*k; oa[i].rotation.x=.12*k; }); au.forEach((b,i)=>{ b.rotation.x=-.36*k; aa[i].rotation.x=-.02*k; }); S.kuy(-.25+1.0*k,.25*k,.35*k,.12*sn(v,3),0); },{S,tek:1});
  const adim=(u,A,h)=>{ const F=[0,.5,.25,.75]; [0,1].forEach(i=>{ const a=TAU*(u+F[i]), b=TAU*(u+F[2+i]); ou[i].rotation.x=-A*Math.cos(a); oa[i].rotation.x=-h*Math.max(0,Math.sin(a)); au[i].rotation.x=-A*Math.cos(b)-.12; aa[i].rotation.x=.12+h*Math.max(0,Math.sin(b)); }); };
  kl("kYuru",20,0,u=>{ adim(u,.52,.75); arka.position.y=.2+.006*sn(u,2); arka.rotation.set(.02*sn(u,2),.05*sn(u),0); on.rotation.y=-.08*sn(u); bas.rotation.set(-.02+.05*sn(u,2),.05*sn(u),0); S.kuy(-.75,.38,.42,.14*sn(u),.18*sn(u,1,.2)); },{S,adim:.36});
  kl("kKos",16,0,u=>{ const a=sn(u), b=sn(u,1,.18); ou.forEach((r,i)=>{ r.rotation.x=-.95*a-.1+i*.08; oa[i].rotation.x=-.6*Math.max(0,-b); }); au.forEach((r,i)=>{ r.rotation.x=.95*a-.1+i*.08; aa[i].rotation.x=.3+.7*Math.max(0,b); }); arka.position.y=.21+.03*sn(u,1,.3); arka.rotation.x=.16*sn(u,1,.1); on.rotation.x=-.24*sn(u,1,.05); bas.rotation.x=.08*sn(u); S.kuy(-.2,.1,.15,0,.12*sn(u)); },{S,adim:.78});
  /* mırıl: ayakta sürtünür, kuyruk dik */
  kl("kMiril",28,1.9,u=>{ [0,1].forEach(i=>{ ou[i].rotation.x=-.04; au[i].rotation.x=-.12; aa[i].rotation.x=.12; }); arka.rotation.set(-.05,.12*sn(u),.08*sn(u)); arka.position.x=.02*sn(u); on.rotation.set(0,.14*sn(u,1,.1),-.06*sn(u)); bas.rotation.set(-.28+.10*sn(u,2),.3*sn(u,1,.2),.42*sn(u,1,.1)); S.kuy(-1.45,.12,.3+.15*sn(u,2),.12*sn(u),.2*sn(u,2)); },o);
}
/* --- martı --- */
function martiS(){ const K=new T.Object3D(), gv=dugum(K,0,.175,0), bas=dugum(gv,0,.07,.115), ki=[dugum(gv,-.05,.03,.02),dugum(gv,.05,.03,.02)], kd=[dugum(ki[0],-.17,.022,0),dugum(ki[1],.17,.022,0)], by=dugum(gv,0,-.068,.0), ky=dugum(gv,0,.014,-.125), bos=new T.Object3D(); bos.updateMatrixWorld(true);
  const S={K,gv,bas,ki,kd,by,ky,B:[gv,bos,bas,ki[0],ki[1],kd[0],kd[1],by,ky]}, P0=S.B.map(b=>b.position.clone()); S.sifir=()=>{ S.B.forEach((b,i)=>{ b.position.copy(P0[i]); b.rotation.set(0,0,0); b.scale.set(1,1,1); }); };
  /* kapalı kanat: gövde boyunca arkaya yatar, uç kısalır */
  S.kapa=k=>{ [0,1].forEach(i=>{ const s=i?1:-1; ki[i].rotation.set(1.42*k,s*1.48*k,0,"YXZ"); ki[i].position.set(s*lerp(.05,.066,k),lerp(.03,.022,k),lerp(.02,.075,k)); ki[i].scale.set(1,1,lerp(1,.72,k)); kd[i].scale.set(lerp(1,.62,k),1,lerp(1,.8,k)); kd[i].rotation.set(0,0,s*-.12*k); }); }; return S; }
function martiKlip(kl){ const S=martiS(), {gv,bas,ki,kd,by}=S, sn=(u,k,f)=>Math.sin(TAU*(u*(k||1)+(f||0)));
  const kan=(a,b)=>[0,1].forEach(i=>{ const s=i?1:-1; ki[i].rotation.set(0,0,s*a); kd[i].rotation.set(0,0,s*b); });
  kl("mDur",40,9,u=>{ S.kapa(1); gv.rotation.x=-.18+.02*sn(u,2); by.rotation.x=.18-.02*sn(u,2); const t=ak(u,[0,0,.52,0,.58,1,.7,1,.76,0]); bas.rotation.set(.12+.55*t,ak(u,[.03,0,.08,-.8,.22,-.7,.27,.6,.44,.7,.5,0,.58,1.3,.7,1.35,.77,0]),0); bas.rotation.x+=t*.12*sn(u,14); },{S});
  kl("mUc",14,.5,u=>{ const a=sn(u); kan(.42*a+.12,.5*sn(u,1,-.16)); gv.position.y=.175-.02*a; gv.rotation.x=-.12; by.rotation.x=1.35; bas.rotation.x=.14; },{S});
  kl("mSuzul",12,3,u=>{ kan(.14+.03*sn(u),-.12+.03*sn(u,1,.2)); gv.rotation.x=-.04; by.rotation.x=1.4; bas.rotation.set(.08,.2*sn(u),0); },{S});
}

/* ------------------------------------------------------------------ */
/* 4) ÇİZİM                                                            */
/* ------------------------------------------------------------------ */
/* Her model bir örneklenmiş ağdır; karede yalnız görünenler sırayla yazılır. Palet: satır başına 16 renk yuvası (15 hep beyaz) */
const MODEL={}; const modelAg=(k,f)=>{ const q=MODEL[k]||(MODEL[k]=f()); return q.bitir(); };   // köşe dizileri sayfa ömründe bir kez hesaplanır
function cizimKur(scene,o){
  klipKur(); const kd=new T.DataTexture(KL.d,KL.W,KL.H,T.RGBAFormat,T.FloatType); kd.needsUpdate=true;
  const PH=o.palet||160, pd=new Uint8Array(YUVA*PH*4).fill(255), pt=new T.DataTexture(pd,YUVA,PH,T.RGBAFormat); pt.needsUpdate=true; const mal=canliMal(kd,pt,!o.durgun), M={}, bosta=[]; for(let i=PH-1;i>=0;i--) bosta.push(i);
  const D={M,mal,
    model(ad,ag,n,golge){ const g=ag, im=new T.InstancedMesh(g,mal.m,n), ek=(k,b)=>{ const a=new T.InstancedBufferAttribute(new Float32Array(n*b),b); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k,a); return a; }; const q=M[ad]={im,n:0,max:n,m:im.instanceMatrix,kl:ek("aKl",4),km:ek("aKm",4),pr:ek("aPr",3),uc:g.index.count/3}; q.m.setUsage(T.DynamicDrawUsage);
      im.frustumCulled=false; im.count=0; im.visible=false; im.castShadow=!!golge; im.receiveShadow=true; im.customDepthMaterial=mal.d; im.userData.dyn=true; im.userData.keep=true; im.name="yaşam:"+ad; scene.add(im); return q; },
    renk(sat,L){ for(let i=0;i<YUVA-1;i++){ const c=L[i]; if(c==null) continue; const q=GX.lin(c), k=(sat*YUVA+i)*4; pd[k]=kok(q.r); pd[k+1]=kok(q.g); pd[k+2]=kok(q.b); } pt.needsUpdate=true; },
    satir(){ return bosta.length?bosta.pop():0; }, geri(s){ if(s) bosta.push(s); },
    basla(){ for(const k in M) M[k].n=0; },
    /* k: {k1,e1,k2,e2,w,mas,bas,goz,sat}: klip adları, evreler, karışım, maske, baş ölçeği, göz, palet satırı */
    yaz(q,x,y,z,yon,sx,sy,sz,k){ const n=q.n; if(n>=q.max) return -1; const a=q.m.array,j=n*16,c=Math.cos(yon),s=Math.sin(yon); a[j]=c*sx; a[j+1]=0; a[j+2]=-s*sx; a[j+3]=0; a[j+4]=0; a[j+5]=sy; a[j+6]=0; a[j+7]=0; a[j+8]=s*sz; a[j+9]=0; a[j+10]=c*sz; a[j+11]=0; a[j+12]=x; a[j+13]=y; a[j+14]=z; a[j+15]=1; return D.klip(q,k); },
    yazM(q,E,k){ if(q.n>=q.max) return -1; q.m.array.set(E,q.n*16); return D.klip(q,k); },
    klip(q,k){ const n=q.n++, a=q.kl.array, b=q.km.array, p=q.pr.array, i=n*4, l=n*3, A=k.k1; a[i]=A[0]; a[i+1]=A[1]; a[i+2]=k.e1; a[i+3]=k.sat; if(k.w>.002){ const B=k.k2; b[i]=B[0]; b[i+1]=B[1]; b[i+2]=k.e2; b[i+3]=k.w; } else b[i+3]=0; p[l]=k.mas; p[l+1]=k.bas; p[l+2]=k.goz; return n; },
    bitir(){ for(const k in M){ const q=M[k], n=q.n; q.im.count=n; q.im.visible=n>0; if(!n) continue; q.m.updateRange.count=n*16; q.kl.updateRange.count=q.km.updateRange.count=n*4; q.pr.updateRange.count=n*3; q.m.needsUpdate=q.kl.needsUpdate=q.km.needsUpdate=q.pr.needsUpdate=true; } },
    golge(v){ for(const k in M) if(M[k].golge!==0) M[k].im.castShadow=!!v; },
    birak(){ for(const k in M){ const q=M[k]; if(q.im.parent) q.im.parent.remove(q.im); q.im.geometry.dispose(); q.im.dispose(); } kd.dispose(); pt.dispose(); mal.m.dispose(); mal.d.dispose(); } };
  return D; }

/* CK tarifinden (specFor) palet, maske ve gövde: aynı tohum aynı görünüşü verir */
function gorunus(sp,o){
  o=o||{}; const Q=PRC, kadin=(sp.sh||1)<.97, t=sp.top.t, kisa=t==="tank"||t==="tee"||t==="hawaii", st=sp.hair.st, L=[]; let m=0; const ac=k=>{ m|=1<<Q[k]; };
  const kis=o.kis, uz=kis||!kisa, sort=sp.shorts&&!kis, ust=sp.top.c, ust2=sp.top.c2||"#fffdf4";
  L[YV.ten]=sp.skin; L[YV.sac]=sp.hair.col; L[YV.ust]=ust; L[YV.ust2]=t==="cardigan"||t==="tee"||t==="hawaii"?ust2:t==="hoodie"?"#fffdf4":ust2; L[YV.alt]=sp.pants; L[YV.kolU]=t==="tank"&&!kis?sp.skin:ust; L[YV.kolA]=uz?ust:sp.skin; L[YV.bacA]=sort?sp.skin:sp.pants; L[YV.pabuc]=sp.shoes; L[YV.sap]="#ffffff"; L[YV.sap2]="#ffffff"; L[YV.esya]=o.esya||"#ff7360"; L[YV.esya2]=o.esya2||"#fffaf0";
  if(st!=="bald"){ ac("sac"); if(!sp.hat) ac("perc"); if(st==="curly") ac("kivir"); } else ac("kel");
  if(kadin){ if(st==="long") ac("uzun"); else if(st==="bun"&&!sp.hat) ac("topuz"); else if(st==="pony"||st==="bun") ac("kuyruk"); }
  if(!kadin&&sp.beard) ac("sakal"); if(!kadin&&sp.mus) ac("biyik"); if(sp.sunglasses&&!kis&&!o.gece) ac("gunes"); else { ac("goz"); if(sp.glasses) ac("gozluk"); }
  let h=sp.hat; if(kis&&!h&&o.r<.72) h={t:"bere",c:o.bere||"#e63946"}; if(kis&&h&&h.t!=="helmet") h=Object.assign({},h,{t:"bere"}); if(h){ m&=~(1<<Q.perc|1<<Q.kivir|1<<Q.topuz); if(st!=="bald") ac("sac"); ac("kubbe"); L[YV.sap]=h.c; L[YV.sap2]=h.c2||(h.t==="bere"?"#fffaf0":koyu(h.c,.8)); if(h.t==="sun") ac("kenar"); else if(h.t==="cap") ac("siper"); }
  if(kis){ if(o.r>.3){ ac("atki"); if(!h) L[YV.sap]=o.bere||"#e63946"; } ac("kapus"); } else if(t==="hoodie") ac("kapus");
  if(t==="tee"||t==="tank"&&o.r<.4) ac("cizgi"); if(t==="hawaii") ac("desen"); if(t==="cardigan"||t==="blouse"||t==="hoodie"&&!kis) ac("on"); if(o.etek&&kadin){ ac("etek"); L[YV.bacA]=kis?koyu(sp.pants,.55):sp.skin; }
  return {L,m,kadin,h:sp.h||1,en:.96+.1*(sp.belly||0)}; }
const koyu=(c,k)=>"#"+new T.Color(c).multiplyScalar(k).getHexString();

/* ------------------------------------------------------------------ */
/* 5) YOL AĞI                                                          */
/* ------------------------------------------------------------------ */
/* Çizgiler ([{yol,kapali,en,durak,uc}]) düğümlere bölünür, birbirine yakın geçen çizgiler bağlanır. Yol Dijkstra ile bulunur; aralıklar küçük olduğu için birkaç yüz düğümde kalır. */
function agKur(hatlar){
  const N=[], DK=[], UC=[]; const ekle=(x,z,y,en,h)=>{ N.push({x,z,y:y||0,en,h,k:[]}); return N.length-1; }, bag=(a,b)=>{ if(a===b||N[a].k.some(q=>q[0]===b)) return; const u=Math.hypot(N[a].x-N[b].x,N[a].z-N[b].z); N[a].k.push([b,u]); N[b].k.push([a,u]); };
  hatlar.forEach((h,hi)=>{ const L=h.yol; if(!L||L.length<2) return; const ilk=N.length, en=h.en==null?.55:h.en, son=h.kapali?L.concat([L[0]]):L; let on=-1;
    son.forEach((q,i)=>{ if(i){ const a=son[i-1], u=Math.hypot(q[0]-a[0],q[1]-a[1]), n=Math.max(1,Math.round(u/1.4)); for(let j=1;j<n;j++){ const t=j/n, d=ekle(lerp(a[0],q[0],t),lerp(a[1],q[1],t),lerp(a[2]||h.y||0,q[2]||h.y||0,t),en,hi); bag(on,d); on=d; } } if(h.kapali&&i===son.length-1){ bag(on,ilk); return; } const d=ekle(q[0],q[1],q[2]||h.y||0,en,hi); if(on>=0) bag(on,d); on=d; });
    if(!h.kapali){ const uc=h.uc||[false,false], a=L[0], b=L[1], c=L[L.length-1], e=L[L.length-2]; [[uc[0],a,b,ilk],[uc[1],c,e,on]].forEach(([v,u,w,d])=>{ if(!v) return; const l=Math.hypot(u[0]-w[0],u[1]-w[1])||1; UC.push({d,h:hi,x:u[0],z:u[1],y:N[d].y,dx:(u[0]-w[0])/l,dz:(u[1]-w[1])/l,kapi:v==="kapi"}); }); }
    (h.durak||[]).forEach(q=>DK.push(Object.assign({},q,{kim:null}))); });
  /* kesişen ya da yan yana geçen çizgiler */
  for(let a=0;a<N.length;a++){ let en=-1,eb=1.5*1.5; const O={}; for(let b=0;b<N.length;b++){ if(N[b].h===N[a].h) continue; const d=(N[a].x-N[b].x)**2+(N[a].z-N[b].z)**2; if(d<eb&&(!O[N[b].h]||d<O[N[b].h][1])) O[N[b].h]=[b,d]; } for(const h in O) bag(a,O[h][0]); }
  const yakin=(x,z,f)=>{ let en=-1,eb=1e9; for(let i=0;i<N.length;i++){ if(f&&!f(N[i])||!f&&N[i].ic) continue; const d=(N[i].x-x)**2+(N[i].z-z)**2; if(d<eb){ eb=d; en=i; } } return en; };
  const bagYakin=(i,r,f)=>{ const L=N.map((n,j)=>[j,Math.hypot(n.x-N[i].x,n.z-N[i].z)]).filter(q=>q[0]!==i&&f(N[q[0]])).sort((a,b)=>a[1]-b[1]); L.slice(0,4).forEach((q,k)=>{ if(!k||q[1]<r) bag(i,q[0]); }); };
  hatlar.forEach((h,hi)=>{ if(!h.bagla) return; const L=N.map((n,i)=>i).filter(i=>N[i].h===hi), u=L[L.length-1]; L.slice(0,-1).forEach(i=>{ N[i].ic=true; }); bagYakin(u,2.2,n=>n.h!==hi&&!n.ic); });
  DK.forEach((d,i)=>{ d.i=i; d.d=d.gir?yakin(d.gir[0],d.gir[1]):yakin(d.x,d.z); d.yaw=d.yaw||0; d.y=d.y==null?(N[d.d]?N[d.d].y:0):d.y; }); UC.forEach(u=>{ u.bag=true; });
  let uz=new Float32Array(0), on=null, bit=null;
  /* a→b düğüm dizisi. t: kişiye özgü tohum; aynı iki nokta arasında herkes aynı çizgiyi seçmesin diye kenarlar biraz oynatılır */
  const son=[]; const rota=(a,b,t)=>{ if(a<0||b<0) return null; const anah=a+"|"+b+"|"+(t||0), es=son.find(q=>q[0]===anah); if(es) return es[1]; const r=ara(a,b,t); son.unshift([anah,r]); if(son.length>8) son.pop(); return r; };
  const ara=(a,b,t)=>{ if(uz.length!==N.length){ uz=new Float32Array(N.length); on=new Int16Array(N.length); bit=new Uint8Array(N.length); } uz.fill(1e9); bit.fill(0); on.fill(-1); uz[a]=0; const Q=[a]; while(Q.length){ let k=0; for(let i=1;i<Q.length;i++) if(uz[Q[i]]<uz[Q[k]]) k=i; const n=Q[k]; Q[k]=Q[Q.length-1]; Q.pop(); if(bit[n]) continue; bit[n]=1; if(n===b) break; const K=N[n].k; for(let i=0;i<K.length;i++){ const m=K[i][0]; if(bit[m]) continue; const w=K[i][1]*(1+.35*Math.abs(Math.sin((N[m].h+1)*12.9+(t||0))))+(N[m].h!==N[n].h?.9:0), d=uz[n]+w; if(d<uz[m]){ uz[m]=d; on[m]=n; Q.push(m); } } }
    if(!bit[b]) return null; const L=[]; for(let n=b;n>=0;n=on[n]) L.push(n); return L.reverse(); };
  /* bağlı parçalar: birbirine yolu olmayan yerler ayrı numara alır */
  const kom=()=>{ N.forEach(n=>{ n.kom=-1; }); let c=0; for(let i=0;i<N.length;i++){ if(N[i].kom>=0) continue; const Q=[i]; N[i].kom=c; while(Q.length){ const n=Q.pop(); for(const [m] of N[n].k) if(N[m].kom<0){ N[m].kom=c; Q.push(m); } } c++; } return c; }; kom();
  return {N,DK,UC,yakin,rota,ekle,bag,bagYakin,kom}; }
/* köşeleri iki kez kırpılmış, uzunluğu hesaplanmış yol. Nokta: [x,z,y,en] (en: yolun yarı genişliği) */
const enOf=q=>q[3]==null?.5:q[3];
function yolYap(P){ for(let i=1;i<P.length-1;i++){ const a=P[i-1],b=P[i],c=P[i+1], ux=b[0]-a[0],uz=b[1]-a[1],vx=c[0]-b[0],vz=c[1]-b[1], l=Math.hypot(ux,uz)*Math.hypot(vx,vz); if(l<1e-6||(ux*vx+uz*vz)/l<-.72){ P.splice(i,1); i=Math.max(0,i-2); } }
  for(let k=0;k<2;k++){ if(P.length<3) break; const Q=[P[0]]; for(let i=0;i<P.length-1;i++){ const a=P[i],b=P[i+1],f=q=>[lerp(a[0],b[0],q),lerp(a[1],b[1],q),lerp(a[2]||0,b[2]||0,q),lerp(enOf(a),enOf(b),q)]; if(i) Q.push(f(.25)); if(i<P.length-2) Q.push(f(.75)); } Q.push(P[P.length-1]); P=Q; }
  const X=[P[0][0]],Z=[P[0][1]],Y=[P[0][2]||0],E=[enOf(P[0])],S=[0]; for(let i=1;i<P.length;i++){ const u=Math.hypot(P[i][0]-X[X.length-1],P[i][1]-Z[Z.length-1]); if(u<.02&&i<P.length-1) continue; X.push(P[i][0]); Z.push(P[i][1]); Y.push(P[i][2]||0); E.push(enOf(P[i])); S.push(S[S.length-1]+Math.max(u,1e-4)); } if(X.length<2){ X.push(X[0]+.001); Z.push(Z[0]); Y.push(Y[0]); E.push(E[0]); S.push(.001); } return {X,Z,Y,E,S,n:X.length,L:S[S.length-1]}; }

/* Cadde kaldırımı. Yola yakın şerit araçların durma cebidir: yürünen eksen D+2,05, yarı genişlik 0,25. Durak kulübesinin arkasından dolanılır, bankında minibüs beklenir. */
function caddeHat(C){ const {W,D}=C, z=D+2.05, u=C.trafik&&C.trafik.duraklar&&C.trafik.duraklar.minibus, uc=C.kiyi?true:"kapi", Y=[[-30.5,z]], dk=[];
  if(u){ Y.push([u.x-1.9,z],[u.x-1.2,D+1.34],[u.x+1.2,D+1.34],[u.x+1.9,z]); [-.34,.34].forEach(q=>dk.push({x:u.x+q,z:D+1.93,yaw:0,tur:"bank",hy:.435,gir:[u.x+(q>0?1.9:-1.9),z]})); }
  Y.push([W+30.5,z]); return {yol:Y,en:.25,y:.045,uc:[uc,uc],durak:dk}; }
/* L biçimli yolcu iskelesi: gövde boyunca başın ucuna */
const iskeleHat=P=>{ const px=P.px; return {yol:[[px,-5.6],[px,-15.8],[px-19.6,-15.8]],en:.8,y:.05,durak:[{x:px+1.2,z:-15.1,yaw:PI/2,tur:"manzara"},{x:px-7,z:-14.95,yaw:0,tur:"foto"},{x:px-14,z:-14.95,yaw:0,tur:"manzara"}]}; };
/* karşılama binası: doğudaki kemerden girilir, çatının altında gözden kaybolunur */
const salonHat=P=>{ const s=P.salon, k=s.x+s.w/2; return {yol:[[s.x+.2,s.z-.82,.14],[k-.1,s.z-.7,.14],[k+.75,s.z-.62],[k+1.5,s.z-.4]],en:.12,uc:["kapi",false],bagla:true,salon:true}; };
/* CENV.gezi yoksa: Liman'da plan'dan rıhtım boyu, iskele, salon; ikisinde de cadde kaldırımı */
function hatUret(C){ const P=C.CENV&&C.CENV.plan, L=[];
  if(P&&P.kordon){ const k=P.kordon, s=P.salon, px=P.px, x1=k.x1-.6; L.push({yol:[[k.x0-9,-5.6],[x1,-5.6]],en:.5,uc:[true,true],durak:[]}); L.push({yol:[[k.x0-9,-1.55],[x1,-1.55]],en:.5,uc:[true,true],durak:[]}); [k.x0+4,s.x-s.w/2-1.4,s.x+s.w/2+1.3,P.gx,x1-5].forEach(x=>L.push({yol:[[x,-5.6],[x,-1.55]],en:.4}));
    L.push(iskeleHat(P)); for(let x=k.x0+3;x<x1-1;x+=4.3){ if(Math.abs(x-px)<2.4||P.balikci.some(b=>Math.abs(b[0]-x)<1.5)) continue; L[0].durak.push({x,z:-6.3,yaw:PI,tur:L[0].durak.length%3===2?"foto":"manzara"}); } L.push(salonHat(P)); }
  if(C.CENV&&C.CENV.ana&&P&&P.yanas&&P.yanas.feribot){ const k=P.yanas.feribot.kara; L.push({yol:[[k[0],k[1]]].concat(C.CENV.yol||[[.4,-10.95],[2.7,-10.95],[3.2,-10.3],[3.4,-7.4],[3.5,-.7]]),en:.3,y:.06,uc:[false,false],vapur:true,durak:[]}); }
  L.push(caddeHat(C)); return L; }

/* ------------------------------------------------------------------ */
/* 6) KLİNİK İÇİ                                                       */
/* ------------------------------------------------------------------ */
/* Boştaki hekim, asistan ve sekreter ile bekleyen hastalar. Akışa dokunmaz: koltuk, sıra, süre ve ödeme oyun.js'indir; burada yalnız duruş ve gezinti var.
   Hasta çağrılınca gezen personel işini bırakıp hastadan önce yetişecek hızda döner. Odaların içi bir kez taranır (duvar ve eşyanın bel hizası), yollar bu haritadan bulunur.
   Rastgelelik kendi tohumundan gelir; oyunun Math.random dizisi değişmez. */
const IP={bardak:1,fincan:2,dosya:3,sulak:4,damla:5,kap:6,paket:7,ayi:8,araba:9,kup:10,film:11,acik:12}; let SONSEV=null;
function icG(){ const {A,kt}=eskiz(), Q=IP, si=(r,q,c0,c1,h,x,y,z,ek)=>A.boru([{y:y+h,r:c1,x,z},{y,r:c0,x,z}],7,Object.assign({b:YER,r,q},ek||{})), top=(r,q,x,y,z,s,ek)=>A.geo(kureG(6,4),Object.assign({b:YER,r,q,p:[x,y,z],s:typeof s==="number"?[s,s,s]:s},ek||{}));
  si("#eaf7ff",Q.bardak,.021,.028,.075,0,-.03,0,{pur:.2}); A.yama(daire(7,.025,.025),{b:YER,r:"#7cc7ee",q:Q.bardak,p:[0,-.012,.028],pur:.2},.004);
  si("#ff7a5c",Q.fincan,.027,.034,.07,0,-.035,0,{pur:.3}); A.geo(kureG(7,2,0,.5),{b:YER,r:"#5d3a26",q:Q.fincan,p:[0,.034,0],s:[.03,.006,.03]}); A.geo(halkaG(.24,3,7),{b:YER,r:"#ff7a5c",q:Q.fincan,p:[.043,0,0],s:.02});
  /* dosya: kapalı (kolda), açık (iki elde) */
  kt(YER,"#f2b43c",Q.dosya,.2,.27,.028,0,0,0); kt(YER,"#ffffff",Q.dosya,.18,.25,.018,.012,.008,0); kt(YER,"#e4684a",Q.dosya,.075,.045,.032,.03,.12,0);
  [-1,1].forEach(s=>{ kt(YER,"#f2b43c",Q.acik,.16,.014,.23,s*.082,0,0,[0,0,s*.16]); kt(YER,"#ffffff",Q.acik,.138,.012,.205,s*.08,.01,0,[0,0,s*.16]); [-.05,0,.05].forEach(z=>kt(YER,"#8fb6c9",Q.acik,.09,.004,.014,s*.08,.021,z,[0,0,s*.16])); });
  /* sulama kabı: tutamaktan asılı, ağzı öne */
  si("#3fb39d",Q.sulak,.08,.07,.13,0,-.17,.03,{pur:.4}); A.geo(kureG(7,2,0,.5),{b:YER,r:"#2f8f7e",q:Q.sulak,p:[0,-.045,.03],s:[.07,.012,.07]}); A.boru([{z:.09,r:.018,y:-.13},{z:.25,r:.013,y:.0}],5,{ek:"z",b:YER,r:"#3fb39d",q:Q.sulak}); A.boru([{z:.243,r:.014,y:-.004},{z:.278,r:.034,y:.022}],7,{ek:"z",b:YER,r:"#ffd166",q:Q.sulak}); A.geo(halkaG(.12,3,9),{b:YER,r:"#ffd166",q:Q.sulak,p:[0,-.055,.03],s:[.066,.066,.07],d:[0,PI/2,0]});
  top("#7fd0f5",Q.damla,0,0,0,[.012,.022,.012],{pur:.15,isi:["#8fd8ff",.25]});
  /* alet kabı: çelik küvet, içinde ayna, sonda, kirli bez; steril paket */
  kt(YER,"#cfdbe2",Q.kap,.3,.022,.2,0,0,0,null,{pur:.3,met:.3}); [-1,1].forEach(s=>{ kt(YER,"#e6eef2",Q.kap,.3,.045,.014,0,.018,s*.096,null,{pur:.3,met:.3}); kt(YER,"#e6eef2",Q.kap,.014,.045,.2,s*.146,.018,0,null,{pur:.3,met:.3}); }); [-.07,-.03,.01].forEach((x,i)=>kt(YER,["#8b9aa5","#5f7f92","#8b9aa5"][i],Q.kap,.012,.012,.15,x,.02,0,[0,.1*(i-1),0],{pur:.25,met:.4})); kt(YER,"#8ed0c2",Q.kap,.07,.02,.09,.085,.024,.01,[0,.3,0]);
  kt(YER,"#5f9fe0",Q.paket,.2,.05,.14,0,0,0); kt(YER,"#e9f4ff",Q.paket,.12,.052,.09,0,.003,0); kt(YER,"#ffffff",Q.paket,.022,.055,.145,-.078,0,0);
  /* oyuncaklar */
  top("#c98a52",Q.ayi,0,.075,0,[.062,.07,.052]); top("#c98a52",Q.ayi,0,.175,.005,.054); [-1,1].forEach(s=>{ top("#a86c3b",Q.ayi,s*.042,.217,0,.02); top("#c98a52",Q.ayi,s*.07,.095,.02,[.022,.04,.024]); top("#b87a45",Q.ayi,s*.04,.02,.045,[.026,.026,.045]); top("#2b2024",Q.ayi,s*.02,.185,.052,.008); }); top("#f3dcb8",Q.ayi,0,.162,.045,[.025,.02,.02]); kt(YER,"#e9505e",Q.ayi,.07,.022,.03,0,.128,.035);
  kt(YER,"#e9505e",Q.araba,.1,.05,.19,0,.045,0); kt(YER,"#ffffff",Q.araba,.086,.045,.095,0,.088,-.012); kt(YER,"#7cc7ee",Q.araba,.09,.03,.08,0,.088,-.012); [-1,1].forEach(s=>[-.055,.058].forEach(z=>A.geo(kureG(6,3),{b:YER,r:"#28323c",q:Q.araba,p:[s*.05,.024,z],s:[.014,.025,.025]})));
  kt(YER,YV.esya,Q.kup,.085,.085,.085,0,.0425,0); kt(YER,"#ffffff",Q.kup,.045,.045,.09,0,.0425,0);
  kt(YER,"#22344a",Q.film,.17,.12,.008,0,0,0); for(let i=0;i<4;i++) kt(YER,"#cfe9fb",Q.film,.026,.045,.011,-.055+i*.037,.012*(i%2?-1:1),0,null,{isi:["#bfe3ff",.5]});
  return A; }

function icKur(C,O){
  const I=C.ic, GEC=C.gecis, {T,AN,boneW,scene,W,D}=C; if(!I||!AN||O.RM) return null; let toh=20561, SAAT=0, bitti=false; const R=()=>{ toh=(toh*48271)%2147483647; return toh/2147483647; }, sec=L=>L[Math.floor(R()*L.length)], arasi=(a,b)=>a+(b-a)*R();
  const {CZ,ENG}=O, MI=CZ.model("ic",modelAg("ic",icG),30,true), KUPR=["#f2b632","#2f8fd0","#3fae74"].map(r=>{ const s=CZ.satir(); CZ.renk(s,[,,,,,,,,,,,r]); return s; });
  const V=new T.Vector3(), V2=new T.Vector3(), Q0=new T.Quaternion(), E0=new T.Euler(), WS=C.walkers||[], NW=[];

  /* --- oda haritası: 20 cm'lik gözler, belden aşağı duvar ve eşya --- */
  const H=.2, ODA={}, kapilar=r=>C.DOORS(r)||[]; C.rooms.forEach(r=>{ if(!r.ok||!C.DOORS(r).length) return; const nx=Math.round(r.w/H), nz=Math.round(r.d/H); ODA[r.id]={r,x:r.x,z:r.y,w:r.w,d:r.d,nx,nz,ham:new Uint8Array(nx*nz),h:new Uint8Array(nx*nz),hazir:false,kp:C.DOORS(r)}; });
  let TARA=null; const bekleyen=Object.keys(ODA);
  function* tara(ids){ const L=ids.map(i=>ODA[i]).filter(Boolean); if(!L.length) return; L.forEach(o=>{ o.yeni=new Uint8Array(o.nx*o.nz); }); const M=[], B=new T.Box3(), a=new T.Vector3(), b=new T.Vector3(), c=new T.Vector3(), m4=new T.Matrix4(), Y0=.42, Y1=1.3; let yuk=0;
    scene.traverse(m=>{ if(!m.isMesh||m.isSkinnedMesh||!m.geometry||!m.geometry.attributes.position||m.userData.keep||/^yaşam/.test(m.name)) return; const q=m.material; if(q&&!Array.isArray(q)&&q.transparent&&(q.opacity<.3||q.blending===T.AdditiveBlending)) return; for(let p=m;p;p=p.parent) if(p.userData.char||p.userData.ogr) return; M.push(m); });
    const yaz=(x,z)=>{ for(let i=0;i<L.length;i++){ const o=L[i], u=Math.floor((x-o.x)/H), v=Math.floor((z-o.z)/H); if(u>=0&&v>=0&&u<o.nx&&v<o.nz) o.yeni[v*o.nx+u]=1; } };
    for(let k=0;k<M.length;k++){ const m=M[k], g=m.geometry, P=g.attributes.position, ix=g.index, n=Math.floor((ix?ix.count:P.count)/3), N=m.isInstancedMesh?m.count:1; if(!g.boundingBox) g.computeBoundingBox(); m.updateWorldMatrix(true,false); yield;
      for(let w=0;w<N;w++){ if(m.isInstancedMesh){ m.getMatrixAt(w,m4); m4.premultiply(m.matrixWorld); } else m4.copy(m.matrixWorld); B.copy(g.boundingBox).applyMatrix4(m4); if(B.max.y<Y0||B.min.y>Y1||!L.some(o=>B.max.x>o.x&&B.min.x<o.x+o.w&&B.max.z>o.z&&B.min.z<o.z+o.d)) continue;
        for(let i=0;i<n;i++){ if(yuk>2600){ yuk=0; yield; } yuk+=9; const j=i*3; a.fromBufferAttribute(P,ix?ix.getX(j):j).applyMatrix4(m4); b.fromBufferAttribute(P,ix?ix.getX(j+1):j+1).applyMatrix4(m4); c.fromBufferAttribute(P,ix?ix.getX(j+2):j+2).applyMatrix4(m4); if(a.y<Y0&&b.y<Y0&&c.y<Y0||a.y>Y1&&b.y>Y1&&c.y>Y1) continue;
          const x0=Math.min(a.x,b.x,c.x),x1=Math.max(a.x,b.x,c.x),z0=Math.min(a.z,b.z,c.z),z1=Math.max(a.z,b.z,c.z); let ic=false; for(let q=0;q<L.length&&!ic;q++){ const o=L[q]; ic=x1>o.x&&x0<o.x+o.w&&z1>o.z&&z0<o.z+o.d; } if(!ic) continue;
          const u=Math.max(a.distanceTo(b),a.distanceTo(c),b.distanceTo(c)), S=Math.min(70,Math.ceil(u/.13)); yuk+=S*S/2; for(let p=0;p<=S;p++) for(let q=0;q<=S-p;q++){ const s=p/S,t=q/S,r=1-s-t, y=a.y*r+b.y*s+c.y*t; if(y>=Y0&&y<=Y1) yaz(a.x*r+b.x*s+c.x*t,a.z*r+b.z*s+c.z*t); } } } }
    for(const o of L){ yield; /* kapı ağzı açıktır: hastalar oradan geçer */ kapilar(o.r).forEach(k=>{ for(let t=0;t<=1;t+=.1){ const x=lerp(k.x,k.ox,t)+.5,z=lerp(k.y,k.oy,t)+.5; for(let v=0;v<o.nz;v++) for(let u=0;u<o.nx;u++) if(Math.hypot(o.x+(u+.5)*H-x,o.z+(v+.5)*H-z)<.26) o.yeni[v*o.nx+u]=0; } });
      o.ham=o.yeni; o.yeni=null; const h=o.h; for(let v=0;v<o.nz;v++) for(let u=0;u<o.nx;u++){ const f=(p,q)=>{ const a=u+p,b=v+q; return a<0||b<0||a>=o.nx||b>=o.nz?0:o.ham[b*o.nx+a]; }; h[v*o.nx+u]=f(0,0)?3:f(1,0)||f(-1,0)||f(0,1)||f(0,-1)?2:f(1,1)||f(-1,1)||f(1,-1)||f(-1,-1)?1:0; }
      kapilar(o.r).forEach(k=>{ for(let v=0;v<o.nz;v++) for(let u=0;u<o.nx;u++){ const x=o.x+(u+.5)*H, z=o.z+(v+.5)*H, i=v*o.nx+u, dx=k.ox-k.x, dz=k.oy-k.y, ile=(x-k.x-.5)*dx+(z-k.y-.5)*dz, yan=Math.abs((x-k.x-.5)*dz)+Math.abs((z-k.y-.5)*dx); if(ile>-.1&&yan<.15&&h[i]>1) h[i]=1; } }); o.hazir=true; } }
  function taraTik(){ if(!TARA){ if(!bekleyen.length) return; TARA=tara(bekleyen.splice(0)); } const t0=performance.now(); while(performance.now()-t0<1.2) if(TARA.next().done){ TARA=null; return; } }
  const goz=(o,x,z)=>{ const u=Math.floor((x-o.x)/H), v=Math.floor((z-o.z)/H); return u<0||v<0||u>=o.nx||v>=o.nz?-1:v*o.nx+u; };
  const odaOf=(x,z)=>{ const r=C.inRoom(Math.floor(x),Math.floor(z)); return r&&r.id!=="reception"?r.id:null; };
  const bosMu=(x,z)=>{ const id=odaOf(x,z); if(!id){ const r=C.inRoom(Math.floor(x),Math.floor(z)); if(!C.walk(Math.floor(x),Math.floor(z))) return false; if(!r) return true; const o=ODA.reception; return !o||!o.hazir||o.h[goz(o,x,z)]<2; } const o=ODA[id]; return !!o&&o.hazir&&o.h[goz(o,x,z)]<2; };
  /* odada duran öteki kişiler */
  const durKisi=(ben)=>{ const L=[]; I.LIVE.forEach(q=>{ if(q===ben||!q.g||q.kind==="desk") return; q.g.getWorldPosition(V); L.push([V.x,V.z]); }); (I.REC.steri||[]).forEach(a=>{ if(a.g.visible) L.push([a.g.position.x,a.g.position.z]); }); return L; };
  /* oda içi yol: en ucuz göz dizisi, sonra düz görüşle kısaltılır */
  function icYol(id,a,b,ben){ const o=ODA[id]; if(!o||!o.hazir) return null; const n=o.nx*o.nz, ia=goz(o,clamp(a[0],o.x+.01,o.x+o.w-.01),clamp(a[1],o.z+.01,o.z+o.d-.01)), ib=goz(o,clamp(b[0],o.x+.01,o.x+o.w-.01),clamp(b[1],o.z+.01,o.z+o.d-.01)); const K=durKisi(ben).filter(q=>q[0]>o.x-.4&&q[0]<o.x+o.w+.4&&q[1]>o.z-.4&&q[1]<o.z+o.d+.4), mal=new Float32Array(n);
    for(let i=0;i<n;i++){ const x=o.x+(i%o.nx+.5)*H, z=o.z+(Math.floor(i/o.nx)+.5)*H, h=o.h[i], da=Math.hypot(x-a[0],z-a[1]), db=Math.hypot(x-b[0],z-b[1]); let m=h===0?1:h===1?1.6:h===2?(da<.95||db<.95?4:-1):(da<.5||db<.5)?14:-1; if(m>0) for(const q of K) if(Math.hypot(q[0]-x,q[1]-z)<.36&&da>.3&&db>.3) m=m>2&&da>.5?-1:m+6; mal[i]=m; }
    const uz=new Float32Array(n).fill(1e9), on=new Int32Array(n).fill(-1), bit=new Uint8Array(n), Y=[]; uz[ia]=0; Y.push([0,ia]); const it=(d,i)=>{ let k=Y.length; Y.push([d,i]); while(k){ const p=(k-1)>>1; if(Y[p][0]<=Y[k][0]) break; const t=Y[p]; Y[p]=Y[k]; Y[k]=t; k=p; } }, al=()=>{ const r=Y[0], s=Y.pop(); if(Y.length){ Y[0]=s; let k=0; for(;;){ let c=k*2+1; if(c>=Y.length) break; if(c+1<Y.length&&Y[c+1][0]<Y[c][0]) c++; if(Y[c][0]>=Y[k][0]) break; const t=Y[c]; Y[c]=Y[k]; Y[k]=t; k=c; } } return r; };
    while(Y.length){ const i=al()[1]; if(bit[i]) continue; bit[i]=1; if(i===ib) break; const u=i%o.nx, v=(i-u)/o.nx; for(let p=-1;p<=1;p++) for(let q=-1;q<=1;q++){ if(!p&&!q) continue; const a2=u+p, b2=v+q; if(a2<0||b2<0||a2>=o.nx||b2>=o.nz) continue; const j=b2*o.nx+a2; if(mal[j]<0||bit[j]) continue; if(p&&q&&(mal[v*o.nx+a2]<0||mal[b2*o.nx+u]<0)) continue; const d=uz[i]+mal[j]*(p&&q?1.414:1); if(d<uz[j]){ uz[j]=d; on[j]=i; it(d,j); } } }
    if(ia!==ib&&on[ib]<0) return null; const L=[]; for(let i=ib;i>=0;i=on[i]) L.push([o.x+(i%o.nx+.5)*H,o.z+(Math.floor(i/o.nx)+.5)*H]); L.reverse(); L[0]=a.slice(); if(L.length===1) L.push(b.slice()); else L[L.length-1]=b.slice();
    const acik=(p,q)=>{ const u=Math.hypot(q[0]-p[0],q[1]-p[1]), m=Math.ceil(u/.08); for(let i=1;i<m;i++){ const k=goz(o,lerp(p[0],q[0],i/m),lerp(p[1],q[1],i/m)); if(k<0||mal[k]<0||mal[k]>1.7) return false; } return true; };
    const S=[L[0]]; let i=0; while(i<L.length-1){ let j=L.length-1; while(j>i+1&&!acik(L[i],L[j])) j--; S.push(L[j]); i=j; } return S; }
  /* dışarısı: hastaların yürüdüğü kutucuklar, onların sağından. Bank kutucuğundan geçilmez */
  const bankT=new Set((C.banklar||[]).map(b=>Math.floor(b.x)+","+Math.floor(b.z)));
  function disYol(a,b){ const uc=(x,y)=>x===a[0]&&y===a[1]||x===b[0]&&y===b[1], t=C.navPath(a,b,(x,y)=>uc(x,y)||C.walk(x,y)&&!bankT.has(x+","+y))||C.navPath(a,b,(x,y)=>uc(x,y)||C.walk(x,y)); if(!t) return null; if(GEC&&GEC.hazir&&t.length>1) return GEC.rota(t.map(q=>[q[0]+.5,q[1]+.5]),{r:.24,sag:.24,alan:(x,z)=>{ const r=C.inRoom(Math.floor(x),Math.floor(z)); return (!r||r.id==="reception")&&!C.BLOCK.has(Math.floor(x)+","+Math.floor(z)); }}).map(q=>[q[0],q[1],1]); return t.map((q,i)=>{ const p=t[Math.max(0,i-1)], s=t[Math.min(t.length-1,i+1)], dx=s[0]-p[0], dz=s[1]-p[1], l=Math.hypot(dx,dz)||1, k=.24*(dx&&dz?1.2:1); return [q[0]+.5-dz/l*k,q[1]+.5+dx/l*k,1]; }); }
  const kapiSec=(id,x,z)=>{ let e=null,u=1e9; kapilar(ODA[id].r).forEach(k=>{ const d=Math.hypot(k.ox+.5-x,k.oy+.5-z); if(d<u){ u=d; e=k; } }); return e; };
  function rota(a,b,ben){ const A=odaOf(a[0],a[1]), B=odaOf(b[0],b[1]); if(A&&A===B) return icYol(A,a,b,ben); let L=[a.slice()], p=[Math.floor(a[0]),Math.floor(a[1])], s=[Math.floor(b[0]),Math.floor(b[1])], ka=null, kb=null; if(A&&!ODA[A]||B&&!ODA[B]) return null;
    if(A){ ka=kapiSec(A,b[0],b[1]); const y=ka&&icYol(A,a,[ka.x+.5,ka.y+.5],ben); if(!y) return null; L=y; p=[ka.ox,ka.oy]; } if(B){ kb=kapiSec(B,p[0]+.5,p[1]+.5); if(!kb) return null; s=[kb.ox,kb.oy]; }
    const d=disYol(p,s); if(!d) return null; if(A) d[0]=[ka.ox+.5,ka.oy+.5,1]; else d.shift(); if(B&&(d.length||A)) d[Math.max(0,d.length-1)]=[kb.ox+.5,kb.oy+.5,1]; else if(!B) d.pop(); L=L.concat(d);
    if(B){ const y=icYol(B,[kb.x+.5,kb.y+.5],b,ben); if(!y) return null; L=L.concat(y); } else L.push([b[0],b[1],1]); return L; }
  /* köşeleri kısa pahlarla yumuşat; uzunluk tablosu */
  function yolKur(P){ const Q=[P[0]]; for(let i=1;i<P.length-1;i++){ const a=P[i-1],b=P[i],c=P[i+1], u=Math.hypot(b[0]-a[0],b[1]-a[1]), v=Math.hypot(c[0]-b[0],c[1]-b[1]); if(u<.02) continue; const k=Math.min(.2,u*.45), m=Math.min(.2,v*.45), d=b[2]||0; Q.push([lerp(b[0],a[0],k/u),lerp(b[1],a[1],k/u),d]); if(v>.02) Q.push([lerp(b[0],c[0],m/v),lerp(b[1],c[1],m/v),d]); } Q.push(P[P.length-1]); const S=[0]; for(let i=1;i<Q.length;i++) S.push(S[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1])); return {P:Q,S,L:S[S.length-1]}; }

  /* --- gezen personel --- */
  const EV=[], SNR=()=>[1,1,2,2][clamp(C.kad(),0,3)], say=()=>EV.reduce((n,e)=>n+(e.yerinde?0:1),0), ISTAT={};
  const eviOf=(p,o)=>{ const s=p.st; if(p.kind==="hekim"&&s.dent) o.copy(s.dent.home); else o.copy(p.ev0||p.g.position); s.g.updateWorldMatrix(true,false); return s.g.localToWorld(o); };
  const aletKapa=p=>{ const s=p.st, d=s.dent, a=s.asst; if(p.kind==="hekim"&&d){ if(d.hp) d.hp.visible=false; if(d.mr) d.mr.visible=false; } else if(a){ if(a.su) a.su.visible=false; if(a.sy) a.sy.visible=false; if(s.hose) s.hose.visible=false; } };
  function cik(p,ad,adim,ek){ const s=p.st; if(p.kind!=="hekim"){ p.ev0=p.home0?p.home0.clone():p.g.position.clone(); } p.evR=p.kind==="hekim"&&s.dent?s.dent.yaw:p.rot0!=null?p.rot0:p.g.rotation.y; const h=eviOf(p,V).clone(); const e=Object.assign({p,ad,adim,ev:[h.x,h.z],i:-1,t:0,v:0,ph:p.ph||0,it:0,bek:0,hz:0,yan:null,el:null,poz:"dur",boy:1,gor:true},ek||{});
    if(Math.hypot(adim[0].x-e.ev[0],adim[0].z-e.ev[1])>e.sinir) return false; const r=rota(e.ev,[adim[0].x,adim[0].z],p); if(!r) return false; const y=yolKur(r); if(y.L>e.sinir) return false; aletKapa(p); scene.attach(p.g); p.g.getWorldQuaternion(Q0); E0.setFromQuaternion(Q0,"YXZ"); p.g.rotation.set(0,E0.y,0); p.g.position.y=.12; e.x=p.g.position.x; e.z=p.g.position.z; e.y=.12; e.yon=E0.y; e.r=.24; e.vx=e.vz=0; ENG.push(e); p.ev=e; EV.push(e); ISTAT[ad]=(ISTAT[ad]||0)+1; sonraki(e); return true; }
  function yerinde(p,ad,sure,ek){ if(p.ev||p.brk||!p.st) return null; const e=Object.assign({p,ad,yerinde:true,adim:[],i:0,t:0,sure,poz:ad,el:null,boy:1,gor:true,y0:p.g.position.y,r0:p.kind==="hekim"&&p.st.dent?p.g.rotation.y:p.g.rotation.y},ek||{}); aletKapa(p); yerOku(e); p.ev=e; EV.push(e); ISTAT[ad]=(ISTAT[ad]||0)+1; return e; }
  const yerOku=e=>{ const g=e.p.g; g.updateWorldMatrix(true,false); V.setFromMatrixPosition(g.matrixWorld); e.x=V.x; e.y=V.y; e.z=V.z; g.getWorldQuaternion(Q0); E0.setFromQuaternion(Q0,"YXZ"); e.yon=E0.y; };
  const cikar=e=>{ let i=EV.indexOf(e); if(i>=0) EV.splice(i,1); i=ENG.indexOf(e); if(i>=0) ENG.splice(i,1); if(e.son) e.son(); e.son=null; e.gor=false; e.p.ev=null; e.p.evT=arasi(28,60); };
  function don(e){ const p=e.p, s=p.st; s.g.attach(p.g); if(p.kind==="hekim"&&s.dent) p.g.position.copy(s.dent.home); else p.g.position.copy(p.ev0); p.g.rotation.set(0,p.evR,0); cikar(e); }
  function yurSet(e,x,z){ const r=rota([e.x,e.z],[x,z],e.p); if(!r) return false; e.yol=yolKur(r); e.s=0; e.k=0; return true; }
  function sonraki(e){ e.i++; const a=e.adim[e.i]; e.t=0; e.is=null; e.yol=null; if(e.i&&e.adim[e.i-1].bit) e.adim[e.i-1].bit(e); if(!a){ evine(e); return; } if(a.x!=null){ if(a.el!==undefined) e.el=a.el; if(!yurSet(e,a.x,a.z)) evine(e); return; } e.is=a; e.poz=a.poz; if(a.el!==undefined) e.el=a.el; if(a.bas) a.bas(e); }
  /* koltuğunun başına döner; oturduğu yerden kalkarken önce ayak ucuna iner */
  function evine(e){ if(e.donus) return; e.donus=true; e.is=null; if(e.son&&!e.otur){ e.son(); e.son=null; } if(e.otur){ e.kalk={x:e.x,z:e.z,t:0}; return; } evYol(e); }
  function evYol(e){ if(!yurSet(e,e.ev[0],e.ev[1])){ /* olmaz: oda haritası değiştiyse eski izinden */ const L=[[e.x,e.z],[e.ev[0],e.ev[1]]]; e.yol=yolKur(L); e.s=0; ISTAT.duz=(ISTAT.duz||0)+1; } }

  /* hastaya yol verme: önündeki yürüyen hasta geçene kadar bekler, dışarıda biraz daha kenara açılır. Kapıya hasta giriyorsa kapı ağzında durur */
  let KUR=null; const kurye=()=>KUR||(KUR=(I.REC.kurye||[]).map(a=>({active:true,g:a.g,path:null,kur:true})));   /* arabalı kuryeler: onlara da yol verilir */
  function hastaBak(e,tx,tz){ let dur=false, kenar=0, arka=false; const K=kurye(); for(let i=0;i<WS.length+K.length;i++){ const w=i<WS.length?WS[i]:K[i-WS.length]; if(!w.active||!w.g.visible) continue; const q=w.g.position, dx=q.x-e.x, dz=q.z-e.z, u=Math.hypot(dx,dz); if(u>2.2) continue; const f=dx*tx+dz*tz, y=Math.abs(dx*tz-dz*tx); if(w.path||w.kur){ if(u<1.9) kenar=.2; if(f>-.1&&u<1.3&&y<.5) dur=true; else if(f<=-.1&&u<1.2&&y<.5) arka=true; } else if(f>.05&&f<.8&&y<.4&&!w.seat) kenar=.3; }
    /* gezen iki kişi iç içe yürümesin: sonradan yola çıkan bekler, önceki geçer */
    for(const q of EV){ if(q===e) break; if(q.yerinde||!q.yol) continue; const dx=q.x-e.x, dz=q.z-e.z, u=Math.hypot(dx,dz); if(u<.85&&dx*tx+dz*tz>-.15&&Math.abs(dx*tz-dz*tx)<.5) dur=true; } return {dur,kenar,arka}; }
  const kapida=(e)=>{ /* önümüzdeki 1,1 birimde kapı var mı ve hasta ondan geçmek üzere mi */ const Y=e.yol, id0=odaOf(e.x,e.z); let k=e.k; while(k<Y.P.length-1&&Y.S[k]<e.s+1.3) k++; const q=Y.P[k], id1=odaOf(q[0],q[1]); if(id0===id1) return false; const o=ODA[id0||id1]; if(!o) return false; const kp=kapiSec(id0||id1,e.x,e.z), kx=(kp.x+kp.ox+1)/2, kz=(kp.y+kp.oy+1)/2, ben=Math.hypot(kx-e.x,kz-e.z); if(ben<.42) return false; for(const w of WS){ if(!w.active||!w.path) continue; const g=w.g.position, u=Math.hypot(g.x-kx,g.z-kz); if(u<2.3&&(w.st&&w.st.room===(id0||id1)||odaOf(g.x,g.z)===(id0||id1)||u<.9)) return true; } return false; };
  /* beklerken kenara çekilme: hastalardan en uzak boş taraf */
  const yanSec=(e,tx,tz)=>{ let en=0, eb=-1; for(const s of [0,.26,-.26,.44,-.44]){ const k=s-e.it, x=e.x-tz*k, z=e.z+tx*k; if(s&&(!bosMu(x,z)||!bosMu(e.x-tz*k*.5,e.z+tx*k*.5))) continue; let d=1.2; for(const q of EV) if(q!==e&&!q.yerinde) d=Math.min(d,Math.hypot(q.x-x,q.z-z)); for(const w of WS){ if(!w.active||!w.g.visible) continue; const q=w.g.position; d=Math.min(d,Math.hypot(q.x-x,q.z-z)); if(w.path&&Math.hypot(q.x-x,q.z-z)<4.5){ const P=w.path.P; let l=0; for(let i=0;i<w.path.seg.length;i++){ const g=w.path.seg[i]; l+=g; if(l<w.p) continue; const a=P[i], b=P[i+1], f=g>1e-4?clamp(((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/(g*g),0,1):0; d=Math.min(d,Math.hypot(lerp(a[0],b[0],f)-x,lerp(a[1],b[1],f)-z)); } } } if(d>eb+.04){ eb=d; en=s; } } return en; };
  function yuru(e,dt){ const Y=e.yol, kal=Y.L-e.s, s=e.p.st, w=s.busy; let hd=e.donus?1.25:e.el==="kap"||e.el==="fincan"?.85:1; if(e.donus&&w){ const wp=w.path, eta=wp?Math.max(.6,(wp.L-w.p)/(2.3*((w.type&&w.type.speed)||1))-.4):.6; hd=clamp(kal/eta,1.3,3); }
    while(e.k<Y.P.length-2&&Y.S[e.k+1]<e.s) e.k++; const a=Y.P[e.k], b=Y.P[e.k+1]||a, l=Math.hypot(b[0]-a[0],b[1]-a[1])||1, tx=(b[0]-a[0])/l, tz=(b[1]-a[1])/l, H2=hastaBak(e,tx,tz); let it=0; if(H2.kenar&&b[2]&&a[2]){ const nx=e.x-tz*.45, nz=e.z+tx*.45; if(C.walk(Math.floor(nx),Math.floor(nz))&&!C.inRoom(Math.floor(nx),Math.floor(nz))) it=H2.kenar; }
    if((H2.dur||kapida(e))&&e.bek<(e.donus&&w?1.2:5)){ hd=0; e.bek+=dt; if(e.yan==null) e.yan=yanSec(e,tx,tz); it=e.yan; } else { e.bek=Math.max(0,e.bek-dt*.4); if(H2.arka&&kal>.6){ if(e.yan==null) e.yan=yanSec(e,tx,tz); it=e.yan; } else e.yan=null; } hd=Math.min(hd,Math.sqrt(4*Math.max(0,kal))+.12); if(GEC) hd*=GEC.hiz(e.p.g); e.v+=clamp(hd-e.v,-6*dt,3.2*dt); e.it+=clamp(it-e.it,-.9*dt,.9*dt); e.s=Math.min(Y.L,e.s+e.v*dt); while(e.k<Y.P.length-2&&Y.S[e.k+1]<e.s) e.k++; const c=Y.P[e.k], d=Y.P[e.k+1]||c, sg=Y.S[e.k+1]-Y.S[e.k]||1e-4, f=clamp((e.s-Y.S[e.k])/sg,0,1), x=lerp(c[0],d[0],f)-tz*e.it, z=lerp(c[1],d[1],f)+tx*e.it, ax=x-e.x, az=z-e.z, u=Math.hypot(ax,az); e.vx=ax/dt; e.vz=az/dt; e.hz+=(Math.min(2.4,u/dt)-e.hz)*yaklas(12,dt); e.x=x; e.z=z; e.ph+=u*7.3/(window.TEPSI_KBOY||1); if(u>dt*.08) e.yon+=sar(Math.atan2(ax,az)-e.yon)*yaklas(10,dt); return kal<.02; }
  function evTik(e,dt){ const p=e.p, s=p.st, g=p.g; e.t+=dt; if(e.yerinde){ if(e.t>=e.sure||s.busy&&!s.busy.path&&e.ad!=="sevin"){ g.position.y=e.y0; g.rotation.y=e.r0; cikar(e); } return; }
    if(s.busy&&!e.donus) evine(e);
    if(e.kalk){ const k=e.kalk; k.t+=dt; const f=sst(0,.55,k.t), q=e.otur; e.x=lerp(k.x,q.cx,f); e.z=lerp(k.z,q.cz,f); if(k.t>=.55){ e.kalk=null; e.otur=null; if(e.son){ e.son(); e.son=null; } evYol(e); } }
    else if(e.yol){ if(yuru(e,dt)){ e.yol=null; e.v=0; e.vx=e.vz=0; if(e.donus){ e.x=e.ev[0]; e.z=e.ev[1]; don(e); return; } sonraki(e); } }
    else if(e.is){ const a=e.is; if(a.otur){ const f=sst(0,.6,e.t), q=a.otur; if(!e.otur){ e.otur=Object.assign({cx:e.x,cz:e.z},q); } e.x=lerp(e.otur.cx,q.x,f); e.z=lerp(e.otur.cz,q.z,f); }
      const y=a.bak?Math.atan2(a.bak[0]-e.x,a.bak[1]-e.z):a.yon; if(y!=null) e.yon+=sar(y-e.yon)*yaklas(6,dt); if(a.iptal&&a.iptal(e)){ evine(e); } else if(e.t>=a.sure){ if(a.otur){ if(a.bit) a.bit(e); evine(e); } else sonraki(e); } }
    g.position.set(e.x,.12,e.z); g.rotation.y=e.yon; }

  /* --- işler. Her biri {ad, w, dene()→başladı mı} --- */
  const su=I.REC.water, SU={kim:null}, suBos=()=>su&&!SU.kim&&!WS.some(w=>w.active&&(w.errand==="water"||w.drinkT>0||Math.hypot(w.g.position.x-su.sx,w.g.position.z-su.sz)<.8));
  let BITKI=null; const bitkiler=()=>{ if(BITKI) return BITKI; BITKI=[]; I.BITKI.forEach(q=>{ V.set(q[0],q[1],q[2]); if(V.x>.2&&V.z>.2&&V.x<W-.2&&V.z<D-.2&&V.y<.98&&!BITKI.some(b=>Math.hypot(b.x-V.x,b.z-V.z)<.4)) BITKI.push({x:V.x,z:V.z,y:V.y,s:q[3],kim:null,son:-99}); }); return BITKI; };
  const cevre=(x,z,r,ben)=>{ let en=null,eb=1e9; for(let i=0;i<12;i++){ const a=i/12*TAU, u=x+Math.sin(a)*r, v=z+Math.cos(a)*r; if(!bosMu(u,v)||odaOf(u,v)!==odaOf(x,z)) continue; const d=Math.hypot(u-ben[0],v-ben[1]); if(d<eb){ eb=d; en=[u,v]; } } return en; };
  const tezOn=(id,k,ben)=>{ const t=I.TEZ[id]; if(!t) return null; const K=durKisi(ben), c=Math.cos(t.rot), s=Math.sin(t.rot); const S=t.len/2-.2, U=[k,-k,k*.5]; for(let u=-S;u<=S+.01;u+=.12) U.push(u); for(const u of U){ if(Math.abs(u)>t.len/2-.2) continue; const x=t.x+s*.68+c*u, z=t.z+c*.68-s*u; if(bosMu(x,z)&&!K.some(q=>Math.hypot(q[0]-x,q[1]-z)<.62)) return {x,z,yon:t.rot+PI}; } return null; };
  /* tezgâhı olmayan odada kapıdan bir iki adım içerisi */
  const ugrak=(id,ben)=>{ const o=ODA[id], K=durKisi(ben), L=[], kp=kapilar(o.r)[0]; if(!kp) return null; const kx=kp.x+.5, kz=kp.y+.5, mx=o.x+o.w/2, mz=o.z+o.d/2; for(let i=0;i<o.h.length;i++){ if(o.h[i]) continue; const x=o.x+(i%o.nx+.5)*H, z=o.z+(Math.floor(i/o.nx)+.5)*H, u=Math.hypot(x-kx,z-kz); if(u<.9||u>2||K.some(q=>Math.hypot(q[0]-x,q[1]-z)<.8)) continue; L.push({x,z,yon:Math.atan2(mx-x,mz-z)}); } return L.length?sec(L):null; };
  let OGR; const ogrenci=()=>{ if(OGR!==undefined) return OGR; OGR=null; scene.traverse(o=>{ if(!OGR&&o.userData&&o.userData.ogr&&o.children[0]){ const q=o.children[0]; q.updateWorldMatrix(true,false); V.setFromMatrixPosition(q.matrixWorld); q.getWorldQuaternion(Q0); E0.setFromQuaternion(Q0,"YXZ"); OGR={g:q,x:V.x,z:V.z,yon:E0.y,kim:null}; } }); return OGR; };
  const sinirOf=p=>p.kind==="hekim"?16:36;
  const ISLER={
    /* sebilden, o yoksa Ekip odasının mutfağından; ikisi de yoksa ya da uzaksa olduğu yerde bardağından */
    su(p){ const Z=I.rest(), K=Z&&Z.coffee, hs=()=>WS.some(w=>w.errand==="water"), iki=[]; if(suBos()) iki.push({x:su.sx,z:su.sz,yon:su.face,seb:true}); if(K&&!K.busy) iki.push({x:K.x,z:K.z,yon:K.face}); eviOf(p,V2); const x0=V2.x,z0=V2.z; iki.sort((a,b)=>Math.hypot(a.x-x0,a.z-z0)-Math.hypot(b.x-x0,b.z-z0));
      for(const q of iki){ const ok=cik(p,"su",[{x:q.x,z:q.z,el:null},{poz:"doldur",sure:1.3,yon:q.yon,el:"bardak",iptal:()=>q.seb&&hs()},{poz:"ic",sure:3.4,yon:q.yon+.9,iptal:()=>q.seb&&hs(),bit:e=>{ e.el=null; }}],{sinir:sinirOf(p)+4,son:()=>{ if(q.seb) SU.kim=null; else if(K.busy===p) K.busy=null; }}); if(ok){ if(q.seb) SU.kim=p; else K.busy=p; return true; } }
      return !!yerinde(p,"ic",arasi(3.5,5.2),{el:"bardak"}); },
    cicek(p){ const T0=bitkiler().filter(b=>!b.kim&&SAAT-b.son>50&&!(b.red&&b.red.get(p)>SAAT)); eviOf(p,V2); const x0=V2.x,z0=V2.z, L=T0.filter(b=>Math.hypot(b.x-x0,b.z-z0)<sinirOf(p)); if(!L.length) return false; L.sort((a,b)=>Math.hypot(a.x-x0,a.z-z0)-Math.hypot(b.x-x0,b.z-z0)); const b=L[Math.floor(R()*Math.min(3,L.length))], y=cevre(b.x,b.z,.52+.1*b.s,[x0,z0]); if(!y){ b.son=SAAT+400; return false; } const ok=cik(p,"cicek",[{x:y[0],z:y[1],el:"sulak"},{poz:"sula",sure:4.2,bak:[b.x,b.z],bitki:b}],{sinir:sinirOf(p),son:()=>{ b.kim=null; b.son=SAAT; }}); if(ok) b.kim=p; else (b.red||(b.red=new Map())).set(p,SAAT+240); /* bu kişiye uzak ya da yolu yok: bir süre sorulmaz */ return ok; },
    /* başka bir odaya dosya götürür, oradakiyle iki söz konuşur */
    dosya(p){ const L=Object.keys(ODA).filter(id=>id!==p.room&&id!=="rest"&&id!=="reception"&&ODA[id].hazir); if(!L.length) return false; const id=sec(L), tz=tezOn(id,arasi(-.8,.8),p), y=tz||ugrak(id,p); if(!y) return false; const q=I.LIVE.find(l=>l.room===id&&l.g&&!l.brk&&!l.ev&&!(l.st&&l.st.busy)); let bak=null; if(q){ q.g.getWorldPosition(V); bak=[V.x,V.z]; } return cik(p,"dosya",[{x:y.x,z:y.z,el:"dosya"},tz?{poz:"birak",sure:1.3,yon:y.yon,bit:e=>{ e.el=null; }}:{poz:"oku",sure:2.6,yon:y.yon,el:"acik",bit:e=>{ e.el=null; }},bak?{poz:"sohbet",sure:arasi(3.5,6),bak,bas:e=>{ if(q.st&&!q.ev&&!q.brk&&!q.st.busy) yerinde(q,"sohbet",e.is.sure,{hd:e}); }}:tz?{poz:"tezgah",sure:3.5,yon:y.yon}:{poz:"dur",sure:2.5,yon:y.yon}],{sinir:sinirOf(p)}); },
    /* tedaviden çıkan aletler sterilizasyona gider, steril paket alınıp dönülür */
    steril(p){ if(!I.TEZ.steri||p.room==="steri") return false; const y=tezOn("steri",Math.max(.3,I.TEZ.steri.len/2-.45),p); if(!y) return false; const ok=cik(p,"steril",[{x:y.x,z:y.z,el:"kap"},{poz:"birak",sure:1.5,yon:y.yon,bit:e=>{ e.el="paket"; }},{poz:"tut",sure:.8,yon:y.yon}],{sinir:36}); if(ok) KIR[p.room]=0; return ok; },
    dinlen(p){ const Z=I.rest(); if(!Z||p.room===Z.room) return false; const L=Z.spots.filter(s=>!s.busy); if(L.length<3||I.LIVE.some(q=>q.en!=null&&q.en<.36&&!q.brk)) return false; const s=sec(L), f=[s.x+Math.sin(s.rot)*.42,s.z+Math.cos(s.rot)*.42]; let y=bosMu(f[0],f[1])?f:null; for(let r=.5;!y&&r<.95;r+=.15) y=cevre(s.x,s.z,r,f); if(!y) return false; const ok=cik(p,"dinlen",[{x:y[0],z:y[1],el:"fincan"},{poz:"otur",sure:arasi(9,16),yon:s.rot,otur:{x:s.x,z:s.z,hy:s.hy||.42}}],{sinir:sinirOf(p)+4,son:()=>{ if(s.busy===p) s.busy=null; }}); if(ok) s.busy=p; return ok; },
    fantom(p){ const o=ogrenci(); if(!o||o.kim) return false; const ok=cik(p,"fantom",[{x:o.x,z:o.z,el:null,bit:()=>{}},{poz:"fantom",sure:arasi(9,15),yon:o.yon,bas:()=>{ o.g.visible=false; }}],{sinir:sinirOf(p)+4,son:()=>{ o.kim=null; o.g.visible=true; }}); if(ok) o.kim=p; return ok; },
    tezgah(p){ const t=I.TEZ[p.room]; if(!t) return false; const y=tezOn(p.room,arasi(.2,Math.max(.3,t.len/2-.5))*(R()<.5?-1:1),p); return y?cik(p,"tezgah",[{x:y.x,z:y.z},{poz:"tezgah",sure:arasi(4,7),yon:y.yon,el:"kap"}],{sinir:12}):false; },
    film(p){ return !!yerinde(p,"film",arasi(4.5,7)); }, oku(p){ return !!yerinde(p,"oku",arasi(5,9)); }, gerin(p){ return !!yerinde(p,"gerin",3); },
    soz(p){ const s=p.st, q=p.kind==="hekim"?s.asstP:s.dentP; if(!q||q.ev||q.brk) return false; const t=arasi(4,7), a=yerinde(p,"sohbet",t); if(!a) return false; const b=yerinde(q,"sohbet",t,{hd:a,dinle:true}); a.hd=b; return true; }
  };
  const KIR={};   /* odada bekleyen kirli alet kabı; o odanın boş asistanlarından yolu açık olanı götürür */
  const PAY={asistan:[["cicek",2.2],["dosya",2],["su",1.6],["dinlen",1.5],["fantom",1.3],["tezgah",1.6],["oku",.9],["gerin",.5],["soz",1]],hekim:[["oku",1.6],["film",1.6],["soz",1.4],["gerin",.7],["tezgah",1.3],["su",.8],["dinlen",.8],["fantom",.6]]};
  /* yeni iş ancak koltuk boşken, o odaya hasta beklemezken ve eşi yerindeyken verilir */
  const musait=p=>{ const s=p.st; if(!s||s.busy||p.brk||p.ev||p.en==null||p.en<.4) return false; const q=p.kind==="hekim"?s.asstP:s.dentP; if(q&&(q.brk||q.ev&&!q.ev.yerinde)) return false; return !WS.some(w=>w.active&&w.wait&&w.need==="chair"&&w.dept===p.room); };
  function basla(p){ const L=PAY[p.kind==="hekim"?"hekim":"asistan"], dolu=say()>=SNR(); if(KIR[p.room]>0&&p.kind!=="hekim"&&say()<=SNR()&&!(p.stT>SAAT)){ if(ISLER.steril(p)) return true; p.stT=SAAT+20; p.evT=.3; return false; } for(let i=0;i<3;i++){ let t=0; L.forEach(q=>{ t+=q[1]; }); let r=R()*t, ad=null; for(const q of L){ r-=q[1]; if(r<=0){ ad=q[0]; break; } } if(!ad||dolu&&!/^(oku|film|gerin|soz)$/.test(ad)||ad==="dosya"&&!ODA[p.room]) continue; if(ISLER[ad](p)) return true; if(!/^(oku|film|gerin|soz)$/.test(ad)){ p.evT=.6; return false; } /* yol araması karede bir kez */ } return false; }

  /* --- duruşlar: her kare gövde ve eller; W: kişinin kendi ekseninde dünya noktası (x sol, y yerden, z öne) --- */
  const N1=new T.Vector3(), N2=new T.Vector3(), nokta=(e,x,y,z,o)=>{ const s=Math.sin(e.yon), c=Math.cos(e.yon); return o.set(e.x+x*c+z*s,e.y+y,e.z-x*s+z*c); };
  const el=(e,c,i,x,y,z,k,dt)=>AN.ik(c,i,nokta(e,x,y,z,i?N2:N1),i?.65:-.65,-.55,-.2,k,dt), eg=(b,x,k,dt)=>{ b.rotation.x+=(x-b.rotation.x)*AN.fk(k,dt); };
  const POZ={
    dur(e,c,t,dt){ AN.stand(c,t,6,dt,.2*Math.sin(t*.6)); AN.relaxArms(c,6,dt,t); },
    doldur(e,c,t,dt){ AN.stand(c,t,6,dt,0); eg(c.head,.35,5,dt); eg(c.spine,.14,5,dt); el(e,c,0,-.08,.86,.42,7,dt); AN.arm(c,1,-.05,0,.08,-.2,5,dt); },
    ic(e,c,t,dt){ if(e.yerinde) govde(e,c,t,dt,0); else AN.stand(c,t,6,dt,0); const k=e.t%1.7<.95&&e.t>.4; if(k){ boneW(c.head,-.02,.03,.18,N1); AN.ik(c,0,N1,-.7,-.4,-.2,7,dt); eg(c.head,-.24,5,dt); } else el(e,c,0,-.13,e.oturan?.78:.82,.27,6,dt); e.eg=k?-.7:0; AN.arm(c,1,-.05,0,.08,-.2,5,dt); },
    sula(e,c,t,dt){ AN.stand(c,t,6,dt,0); eg(c.spine,.2,5,dt); eg(c.head,.3,5,dt); const a=Math.sin(e.t*2.1)*.1; el(e,c,0,-.06+a,Math.max(.86,(e.is&&e.is.bitki?e.is.bitki.y:0)+.42),.32,6,dt); AN.arm(c,1,.1,0,.16,-.35,5,dt); e.eg=sst(.35,.9,e.t)*sst(0,.5,e.is?e.is.sure-e.t:0)*.62; },
    birak(e,c,t,dt){ AN.stand(c,t,6,dt,0); const k=sst(.1,.7,e.t); eg(c.spine,.08+.2*k,6,dt); eg(c.head,.3,5,dt); el(e,c,0,-.12,.86-.06*k,.26+.12*k,7,dt); el(e,c,1,.12,.86-.06*k,.26+.12*k,7,dt); },
    tut(e,c,t,dt){ AN.stand(c,t,6,dt,0); el(e,c,0,-.1,.84,.25,7,dt); el(e,c,1,.1,.84,.25,7,dt); },
    tezgah(e,c,t,dt){ AN.stand(c,t,5,dt,.12*Math.sin(t*.5)); eg(c.spine,.24,5,dt); eg(c.head,.34,5,dt); const u=Math.sin(t*2.1), v=Math.cos(t*1.6); el(e,c,0,-.12+.05*u,.80+.05*Math.max(0,v),.38,6,dt); el(e,c,1,.12+.04*v,.80+.04*Math.max(0,u),.37,6,dt); },
    fantom(e,c,t,dt){ AN.stand(c,t,5,dt,.1*Math.sin(t*.4)); eg(c.spine,.28,5,dt); eg(c.head,.34,5,dt); const v=Math.sin(t*9)*.007; el(e,c,0,-.05+v,.97,.38,8,dt); el(e,c,1,.08,.98+v,.36,8,dt); },
    otur(e,c,t,dt){ const q=e.otur||e.is&&e.is.otur||{}, cy=(t+e.p.seed)%6.5, k=e.el==="fincan"&&cy>4.4&&cy<5.7; AN.sit(c,q.hy||.42,t,5,dt,k?-.16:.05,k?0:.45*Math.sin(t*.5)); if(k){ boneW(c.head,-.02,.03,.18,N1); AN.ik(c,0,N1,-.7,-.4,-.2,6,dt); } else AN.arm(c,0,-.55,0,-.16,-1.35,5,dt); e.eg=k?-.55:0; AN.arm(c,1,-.4,0,.18,-1.2,5,dt); },
    sohbet(e,c,t,dt){ const kon=e.dinle||e.p.kind==="hekim"&&e.yerinde?((e.t/2.2|0)%2===0):((e.t/2.2|0)%2===1); govde(e,c,t,dt,.06+(kon?.05*Math.sin(t*5):.09*Math.max(0,Math.sin(t*3.2)))); if(kon){ const g=Math.sin(t*4.2); AN.arm(c,0,-.62+g*.16,0,-.22,-1.25-g*.2,6,dt); AN.arm(c,1,-.42-g*.1,0,.2,-1.05+g*.16,6,dt); } else { AN.arm(c,0,-.35,0,-.05,-1.15,5,dt); AN.arm(c,1,-.35,0,.05,-1.15,5,dt); } },
    oku(e,c,t,dt){ govde(e,c,t,dt,.36); e.el="acik"; const s=e.oturan?.98:.95, c2=e.t%4.2>3.6; el(e,c,0,-.13,s-.12,.27,6,dt); el(e,c,1,c2?.03:.13,s-.12+(c2?.05:0),.27,6,dt); },
    film(e,c,t,dt){ govde(e,c,t,dt,-.16); e.el="film"; el(e,c,0,-.07,1.2+.015*Math.sin(t*1.3),.33,6,dt); if(e.t%3.4>2.2) el(e,c,1,.05,1.2,.30,6,dt); else AN.arm(c,1,-.45,0,.14,-1.2,5,dt); e.eg=-.12; },
    gerin(e,c,t,dt){ const k=sst(0,.8,e.t)*sst(0,.7,e.sure-e.t); govde(e,c,t,dt,-.3*k); eg(c.spine,-.14*k,6,dt); AN.arm(c,0,-2.75*k,0,-.28*k,-.35*k-.2,5,dt); AN.arm(c,1,-2.75*k,0,.28*k,-.35*k-.2,5,dt); },
    /* tedavi bitti ya da seviye atlandı: oturan ellerini kaldırır, ayaktaki küçük küçük zıplar */
    sevin(e,c,t,dt){ govde(e,c,t,dt,-.12); const a=e.tip, h=Math.abs(Math.sin(e.t*7)); if(a){ const d=.03+.07*h; el(e,c,0,-d,.95,.3,12,dt); el(e,c,1,d,.95,.3,12,dt); } else { AN.arm(c,0,-2.5-.25*h,0,-.35,-.35,9,dt); AN.arm(c,1,-2.5-.25*h,0,.35,-.35,9,dt); } if(!e.oturan) e.p.g.position.y=e.y0+(a?.0:.07)*h*sst(0,.3,e.sure-e.t); }
  };
  /* taburede oturan hekim oturur kalır, asistan ayaktadır; karşısındakine döner */
  function govde(e,c,t,dt,hx){ e.oturan=e.yerinde&&e.p.kind==="hekim"; if(e.oturan) AN.body(c,.47/(c.g.scale.x||1),.05+.012*Math.sin(t*1.5),0,0,hx,.1*Math.sin(t*.5),-1.42,-1.42,1.4,1.4,5,dt); else { AN.stand(c,t,6,dt,.1*Math.sin(t*.5)); eg(c.head,hx,6,dt); }
    if(e.yerinde){ const g=e.p.g, kal=e.sure-e.t; let y=e.r0; if(e.hd&&kal>.6) y=e.r0+clamp(sar(Math.atan2(e.hd.x-e.x,e.hd.z-e.z)-(e.yon-g.rotation.y)-e.r0),-1.35,1.35); g.rotation.y+=sar(y-g.rotation.y)*AN.fk(5,dt); yerOku(e); } }
  let sonAra=-1; function personel(p,c,t,dt){ if(bitti) return false; let e=p.ev; if(!e){ if(p.evT==null) p.evT=arasi(4,40); if(p.st&&!p.st.busy) p.evT-=dt; if(p.evT>0||!TAMAM) return false; p.evT=arasi(14,30); if(sonAra===SAAT||!musait(p)) return false; sonAra=SAAT; if(!basla(p)) return false; e=p.ev; if(!e) return false; }
    if(e.yol||e.kalk){ const h=e.kalk?0:Math.min(1,e.hz/.8); if(e.kalk) AN.stand(c,t,5,dt,0); else if(h>.05) AN.walk(c,e.ph,h*(e.hz>1.6?1.2:1),14,dt,!!e.el); else { AN.stand(c,t,7,dt,.15*Math.sin(t)); if(!e.el) AN.relaxArms(c,6,dt,t); }
      e.eg=0; if(e.el==="kap"||e.el==="paket"){ el(e,c,0,-.13,.84,.26,10,dt); el(e,c,1,.13,.84,.26,10,dt); } else if(e.el==="dosya"){ el(e,c,0,-.15,.80,.13,9,dt); AN.arm(c,1,Math.sin(e.ph)*-.35*h,0,.07,-.25,10,dt); } else if(e.el){ if(e.el==="sulak") AN.arm(c,0,-.16,0,-.14,-.5,9,dt); else el(e,c,0,-.13,.84,.23,9,dt); AN.arm(c,1,Math.sin(e.ph)*-.35*h,0,.07,-.25,10,dt); } return true; }
    (POZ[e.poz]||POZ.dur)(e,c,t,dt); return true; }

  /* --- sekreter: sıra yokken yazmaya ara verir --- */
  const BK=new Map(); function banko(p,c,t,dt,pat){ let b=BK.get(p); if(!b){ b={t:arasi(5,14),poz:null,s:0,e:{p,x:0,y:0,z:0,yon:0,el:null,boy:1,gor:true,t:0,sure:9}}; BK.set(p,b); } const e=b.e; b.t-=dt; const st=p.deskSt, gel=pat||st&&st.busy; if(SEV>0&&!pat&&b.poz!=="sevin"){ b.poz="sevin"; e.t=0; e.sure=b.t=2.2; e.tip=0; } if(!b.poz){ if(b.t>0||gel) return false; b.poz=sec(["ic","oku","gerin","ic"]); e.t=0; e.sure=b.t=b.poz==="gerin"?2.8:arasi(5,8); }
    if(b.t<=0||gel){ b.poz=null; b.t=arasi(9,22); e.el=null; if(e.y0!=null) p.g.position.y=e.y0; return false; } const g=p.g; if(e.y0==null) e.y0=g.position.y; e.t+=dt; yerOku(e); e.el=b.poz==="ic"?"fincan":b.poz==="oku"?"acik":null; e.gorT=SAAT; POZ[b.poz](e,c,t,dt); return true; }

  /* --- bekleyen hasta: duruşu arada bir değişir, uzun bekleyen uyuklar; çocuk oyuncakla oynar --- */
  const HS=new Map(), hsOf=w=>{ let h=HS.get(w); if(!h){ h={seat:null,t:0,top:0,iv:null,gorT:-9,E:[]}; HS.set(w,h); } return h; };
  function hasta(w,c,t,dt,showP){ if(bitti) return false; const h=hsOf(w), k=w.type&&w.type.k, g=w.g; if(h.seat!==w.seat||h.top>0&&SAAT-h.gorT>1){ h.seat=w.seat; h.t=arasi(6,14); h.top=0; h.iv=null; h.oyun=Math.floor(R()*3); } h.gorT=SAAT; h.top+=dt; h.t-=dt; h.E.length=0; const s=g.scale.x||1, e=h.e||(h.e={}); e.x=g.position.x; e.y=g.position.y; e.z=g.position.z; e.yon=g.rotation.y;
    if(w.seat.kid){ if(h.t<=0){ h.t=arasi(8,15); h.oyun=(h.oyun+1+Math.floor(R()*2))%3; } showP(w,[]); AN.body(c,.1,.32+.04*Math.sin(t*1.3),0,0,.45,.2*Math.sin(t*.7),-1.5,-1.5,.12,.12,5,dt); const u=t*1.6;
      if(h.oyun===0){ /* arabayı ileri geri sürer */ const z=.2+.13*Math.sin(u), x=-.31; el(e,c,0,x+.02,.12,z,8,dt); c.head.rotation.y+=(-.45-c.head.rotation.y)*AN.fk(4,dt); AN.arm(c,1,-.5,0,.2,-.7,5,dt); nokta(e,x,.02,z,N1); h.E.push({ad:"araba",x:N1.x,y:N1.y,z:N1.z,yon:e.yon,s:.95}); }
      else if(h.oyun===1){ /* küpleri üst üste koyar, sonuncusu düşünce baştan */ const n=(u*.42)%4, i=Math.floor(n), f=n-i; for(let j=0;j<Math.min(3,i+1);j++){ let y=.085*j, x=0, d=0; if(j===i){ y=lerp(.34,.085*j,sst(.35,.8,f)); x=.13*(1-sst(.1,.5,f)); } else if(i===3){ y=lerp(.085*j,0,sst(.2,.5,f)); x=[0,.1,-.12][j]*sst(.2,.5,f); d=j; } nokta(e,x-.32,y,.26,N1); h.E.push({ad:"kup",x:N1.x,y:N1.y,z:N1.z,yon:e.yon+.2*j+d,s:.95,sat:KUPR[j]}); } const yk=i<3?lerp(.38,.085*i+.05,sst(.35,.8,f)):.2; el(e,c,0,(i<3?.12*(1-sst(.1,.5,f)):0)-.30,yk,.25,8,dt); c.head.rotation.y+=(-.4-c.head.rotation.y)*AN.fk(4,dt); if(i<3) AN.arm(c,1,-.5,0,.2,-.7,5,dt); else { AN.arm(c,0,-1.9,0,-.4,-.5,7,dt); AN.arm(c,1,-1.9,0,.4,-.5,7,dt); } }
      else { /* ayıcığı hoplatır */ const y=.15+.1*Math.abs(Math.sin(u*1.7)); el(e,c,0,-.07,y+.09,.23,9,dt); el(e,c,1,.07,y+.09,.23,9,dt); nokta(e,0,y,.25,N1); h.E.push({ad:"ayi",x:N1.x,y:N1.y,z:N1.z,yon:e.yon+PI+.3*Math.sin(u),s:.95}); } return true; }
    if(h.t<=0){ h.t=arasi(9,18); if(k==="cocuk") h.iv=sec(["ayak","ayi","ayak",null]); else { const uy=h.top>16&&w.mood>.35&&k!=="acil"&&k!=="korku"; h.iv=uy&&R()<(k==="yasli"?.5:.28)?"uyku":null; if(!h.iv) w.iv=Math.floor(R()*4); else h.t+=5; } }
    if(h.iv==="uyku"){ showP(w,[]); const y=h.t%6.5, ir=y<.5?1:0; AN.sit(c,.42,t,ir?9:1.8,dt,ir?-.05:.62+.05*Math.sin(t*1.2),ir?0:.16); c.head.rotation.z+=((ir?0:.2)-c.head.rotation.z)*AN.fk(2,dt); AN.arm(c,0,-.36,0,.10,-1.0,4,dt); AN.arm(c,1,-.36,0,-.10,-1.0,4,dt); h.zz=(h.zz==null?1.5:h.zz)-dt; if(h.zz<=0){ h.zz=arasi(6,9); const d=O.WD.get(w); if(d) O.balon(d,"zzz",2.6,1.15*s); } return true; }
    if(h.iv==="ayak"){ showP(w,[]); AN.sit(c,.42,t,6,dt,-.02,.5*Math.sin(t*.6)); const a=Math.sin(t*4.2)*.45; c.shin[0].rotation.x=AN.dmp(c.shin[0].rotation.x,1.3+a,14,dt); c.shin[1].rotation.x=AN.dmp(c.shin[1].rotation.x,1.3-a,14,dt); AN.arm(c,0,.12,0,-.3,-.25,5,dt); AN.arm(c,1,.12,0,.3,-.25,5,dt); return true; }
    if(h.iv==="ayi"){ showP(w,[]); AN.sit(c,.42,t,6,dt,.3,.1*Math.sin(t)); const y=.62*s+.05*s*Math.abs(Math.sin(t*2.6)); el(e,c,0,-.07*s,y+.05,.25*s,8,dt); el(e,c,1,.07*s,y+.05,.25*s,8,dt); nokta(e,0,y-.04,.27*s,N1); h.E.push({ad:"ayi",x:N1.x,y:N1.y,z:N1.z,yon:e.yon+PI+.4*Math.sin(t*1.7),s:.9}); return true; }
    return false; }
  /* tedaviden ya da ödemeden sonra: ilk adımlarda el kaldırır, çocuk iki kolunu */
  function hastaYol(w,c,t,dt){ const h=HS.get(w); if(!h||!(h.sev>0)) return; h.sev-=dt; const y=w.type&&w.type.k==="cocuk", a=Math.sin(t*9)*.22; AN.arm(c,0,-2.55,0,-.3+a*.5,-.35-Math.abs(a),10,dt); if(y) AN.arm(c,1,-2.55,0,.3-a*.5,-.35-Math.abs(a),10,dt); }

  /* --- sevinç --- */
  let SEV=0; const sevin=(p,s,tip)=>{ if(!p||!p.st||p.brk||p.en<.34) return; if(p.ev){ if(!p.ev.yerinde||p.ev.ad==="sevin") return; p.g.position.y=p.ev.y0; p.g.rotation.y=p.ev.r0; cikar(p.ev); } yerinde(p,"sevin",s,{tip}); };
  function tedavi(w,st){ if(bitti) return; const n=ISTAT.tedavi=(ISTAT.tedavi||0)+1; sevin(st.dentP,1.5,n%2); sevin(st.asstP,1.7,(n+1)%2); KIR[st.room]=1; if(w.mood>.33) hsOf(w).sev=1.5; if(st.asstP&&!st.asstP.brk) st.asstP.evSon=true; }
  const odedi=w=>{ if(!bitti) hsOf(w).sev=1.7; };
  const kutla=id=>{ I.LIVE.forEach(p=>{ if(p.st&&(!id||p.room===id)&&!(p.st.busy&&!p.st.busy.path)) sevin(p,2.4,0); }); if(!id) SEV=2.4; };
  const odaYeni=id=>{ if(ODA[id]&&bekleyen.indexOf(id)<0) bekleyen.push(id); BITKI=null; kutla(id); };

  let sevT=2, TAMAM=false;
  function tik(dt){ SAAT+=dt; taraTik(); if(!TAMAM&&!TARA&&!bekleyen.length) TAMAM=true; if(SEV>0) SEV-=dt; for(let i=EV.length-1;i>=0;i--){ const e=EV[i]; if(!e) continue; const g=e.p.evSon&&e.ad==="sevin"&&e.t+dt>=e.sure; try{ evTik(e,dt); }catch(x){ if(!icKur.u){ icKur.u=1; console.warn("klinik içi",x); } if(!e.yerinde){ e.yerinde=false; try{ don(e); }catch(y){ cikar(e); } } else cikar(e); } if(g){ e.p.evSon=false; if(!e.p.ev&&R()<.75) e.p.evT=.4; } }
    if((sevT-=dt)<=0){ sevT=2; let n=0; try{ n=I.seviye()||0; }catch(e){} if(n){ if(SONSEV!=null&&n>SONSEV) kutla(null); SONSEV=n; } } }
  /* --- çizim: eşyaların hepsi tek örneklenmiş ağda --- */
  const KS={k1:Kn.sabit,e1:0,k2:Kn.sabit,e2:0,w:0,mas:0,bas:1,goz:1,sat:0}, M4=new T.Matrix4(), S3=new T.Vector3(), koy=(ad,x,y,z,yon,egim,s,sat)=>{ E0.set(egim||0,yon,0,"YXZ"); M4.compose(V.set(x,y,z),Q0.setFromEuler(E0),S3.set(s,s,s)); KS.mas=1<<IP[ad]; KS.sat=sat||0; CZ.yazM(MI,M4.elements,KS); KS.sat=0; }, cift={kap:1,paket:1,acik:1};
  function elde(e){ if(!e.el||!O.kadraj(e.x,e.y+.7,e.z,1)) return; const c=e.p.g.userData.char; boneW(c.fore[0],0,-.245,.03,N1); if(cift[e.el]){ boneW(c.fore[1],0,-.245,.03,N2); N1.lerp(N2,.5); } const ad=e.el, s=Math.sin(e.yon), k=Math.cos(e.yon), f=ad==="kap"?.05:ad==="acik"?.03:ad==="paket"?.03:0; if(ad==="kap"&&e.poz==="tezgah"&&!e.yol){ N1.y=.90; N1.x+=s*.08; N1.z+=k*.08; } let eg=e.eg||0; if(ad==="acik") eg=.62; if(ad==="sulak"&&e.yol) eg=.1*Math.sin(e.ph); const by=ad==="bardak"||ad==="fincan"; /* yumruğun içinde kaybolmasın */ koy(ad,N1.x+s*f,N1.y+(by?.045:0),N1.z+k*f,e.yon+(ad==="dosya"?1.35:0),eg,by?1.5:1);
    if(ad==="sulak"&&eg>.35&&e.is&&e.is.bitki){ const x0=N1.x+s*(.27*Math.cos(eg)+.02), y0=N1.y-.27*Math.sin(eg)+.03, z0=N1.z+k*(.27*Math.cos(eg)+.02); for(let i=0;i<5;i++){ const u=(SAAT*2.4+i/5)%1, y=y0-.55*u*u-.04*u; koy("damla",x0+s*.13*u+k*.014*Math.sin(i*2.4),y,z0+k*.13*u-s*.014*Math.sin(i*2.4),0,0,1); } } }
  function ciz(){ for(const e of EV) elde(e); BK.forEach(b=>{ if(b.poz&&SAAT-(b.e.gorT||-9)<.3) elde(b.e); }); HS.forEach((h,w)=>{ if(!h.E.length||SAAT-h.gorT>.3||!w.active) return; for(const q of h.E) if(O.kadraj(q.x,q.y,q.z,.5)) koy(q.ad,q.x,q.y,q.z,q.yon,0,q.s,q.sat); }); }
  const steriDolu=()=>EV.some(e=>!e.donus&&(e.ad==="steril"||e.ad==="dosya"));
  return {steriDolu,tik,ciz,personel,banko,hasta,hastaYol,tedavi,odedi,odaYeni,kutla,birak(){ bitti=true; EV.length=0; HS.clear(); BK.clear(); },_:{su,tara,ugrak,tezOn,TEZ:I.TEZ,dk:durKisi,EV,ODA,ISTAT,ISLER,HS,BK,rota,bosMu,bitkiler,ogrenci,musait,get TAMAM(){ return TAMAM; },SNR,cik,yerinde,POZ}};
}

/* ------------------------------------------------------------------ */
/* 7) SAHNE                                                            */
/* ------------------------------------------------------------------ */
const BOS_Y={birak(){},say(){ return {kisi:0,cizilen:0}; }};
function kur(C){
  T=C.T; GX=C.GX; if(!T||!GX||typeof WebGL2RenderingContext==="undefined") return BOS_Y;
  if(C.renderer&&C.renderer.capabilities&&!C.renderer.capabilities.isWebGL2) return BOS_Y;   // kemik dokusu WebGL2 ister
  const GEC=C.gecis; const {scene,cam,W,D,CENV,RM,RO,mob,stage,overlay}=C, kiyi=!!C.kiyi, PLN=(CENV&&CENV.plan&&CENV.plan.kordon&&CENV.plan)||null, gece=!!C.gece, aksam=!!C.aksam, kis=C.mevsim==="kis"&&!kiyi;
  let KAD=C.kad(), bitti=false, SAAT=0;   // SAAT: motorun kendi saati (sn)
  const TABAN=kiyi?[6,10,16,24]:[2,4,7,10];   /* K56e: az kişi, uzun duraklama */
  /* gün akışı: sabah ve akşamüstü dolu, gece seyrek */
  const gunK=()=>{ const h=new Date().getHours(); if(gece) return h>=7&&h<23?.6:.34; if(aksam) return 1; return (h>=8&&h<11)||(h>=16&&h<20)?1:h>=11&&h<16?.86:.72; };
  const CZ=cizimKur(scene,{palet:192,durgun:RM}), MD=CZ.M, EN=kiyi?[40,60,90,110]:[24,40,60,80];
  CZ.model("K",modelAg("K",()=>insanG(true,false)),EN[Math.max(1,KAD)],true); CZ.model("E",modelAg("E",()=>insanG(false,false)),EN[Math.max(1,KAD)],true); CZ.model("K2",modelAg("K2",()=>insanG(true,true)),110,true); CZ.model("E2",modelAg("E2",()=>insanG(false,true)),110,true);
  CZ.model("elde",modelAg("elde",eldeG),130,true); CZ.model("is",modelAg("is",isG),44,true); CZ.model("kedi",modelAg("kedi",kediG),6,true); CZ.model("marti",modelAg("marti",martiG),8,true); CZ.model("balon",modelAg("balon",balonG),8,false); MD.balon.golge=0; MD.balon.im.receiveShadow=false; MD.balon.im.renderOrder=7;

  /* --- kişiler --- */
  const KISI=[], GRUP=[], ESR=["#ef6a4a","#2f8fd0","#f2b632","#3fae74","#8f62d6","#e65a8a","#1fa39a","#7c5a45"], ES2=["#ffe6b3","#e2f1fb","#fffdf4","#ffd2c4"];
  const KLES={telefon:"telefon",oturTel:"telefon",ozcekim:"telefon",foto:"kamera",oturOku:"kitap"}, bit=k=>1<<EP[k];   // duruşun kendi eşyası
  function kisi(o){ o=o||{}; const turist=o.tur==="turist"; let sp=o.sp||null; for(let i=0;i<14&&!o.sp;i++){ sp=C.specFor(turist?"tourist":"patient",o.tohum==null?Math.floor(R()*420):o.tohum); const yas=!turist&&sp.hair.col==="#cfcfcf"; if(o.tohum!=null||(o.yas==="yasli")===yas) break; }
    const cocuk=o.yas==="cocuk"; if(cocuk&&!turist){ sp.glasses=false; sp.beard=sp.mus=false; } if(cocuk) sp.beard=false;
    const g=gorunus(sp,{r:o.sade?.9:R(),kis:kis&&!o.sade,gece:gece&&!o.sade,bere:sec(["#e63946","#2a9d8f","#f4a93a","#5b7fd6","#ffffff"]),esya:o.esya||sec(ESR),esya2:sec(ES2),etek:!turist&&!o.sp&&o.yas!=="yasli"&&R()<.28}), sat=CZ.satir(); CZ.renk(sat,g.L);
    const boy=(window.TEPSI_KBOY||1)*(o.boy||g.h*(cocuk?.66+R()*.1:1)), p={kadin:g.kadin,mas:g.m,sat,boy,en:g.en,bas:cocuk?1.17:1,yas:o.yas||"genc",tur:o.tur||"yerel",x:0,y:0,z:0,yon:0,v:0,vx:0,vz:0,hiz:cocuk?1.08:o.yas==="yasli"?.6+R()*.08:.84+R()*.16,s:0,yi:0,yol:null,tx:0,tz:1,lat:0,ev:0,en_:.45,dar:0,no:0,it:0,fr:1,sik:0,hay:0,goz:1,
      kl:Kn.dur,ad:"dur",es:R(),k0:Kn.dur,ad0:"dur",e0:0,gc:1,gs:.4,ey:R(),don:0,m:0,yuA:"yuru",pas:0,elde:null,is:[],grup:null,gor:true,hizK:1};
    if(o.duz){ KISI.push(p); return p; }
    if(cocuk){ const r=R(); p.yuA="yuruSek"; if(r<.42){ p.pas|=bit("balon"); p.balonlu=true; p.yuA="yuruCocuk"; } else if(r<.68&&!kis&&!gece) p.elde="dondurma"; }
    else if(o.yas==="yasli"){ p.baston=R()<.5; if(p.baston) p.pas|=bit("baston"); p.yuA=p.baston?"yuruBaston":"yuruYasli"; }
    else { const r=R(); if(r<.26) p.pas|=bit("sirt"); else if(r<.46) p.pas|=bit("torba"); if(R()<.16) p.elde=turist&&!kis&&!gece&&R()<.6?"dondurma":"kagit"; }
    KISI.push(p); return p; }
  function sil(p){ const i=KISI.indexOf(p); if(i>=0) KISI.splice(i,1); CZ.geri(p.sat); p.sat=0; p.silindi=true; }
  /* duruş değişimi: eskisinden yenisine sure boyunca karışır */
  function poz(p,ad,sure,evre){ if(p.ad===ad&&evre==null) return; const k=Kn[ad]; if(p.gc>=.5){ p.k0=p.kl; p.e0=p.es; p.ad0=p.ad; } p.kl=k; p.ad=ad; p.es=evre!=null?evre:k[1]<0?0:R(); p.gc=sure===0?1:0; p.gs=sure||.42; }
  const yuruAd=p=>p.valiz?"yuruCek":p.elde?"yuruTut":p.yuA, durAd=p=>p.valiz?"valizDur":p.baston?"bastonDur":p.elde?"tutDur":"dur";

  /* --- işler: kişi sıradaki işi bitirince sonrakine geçer. İş: {bas?(p), tik(p,dt)→bitti} --- */
  const IS={
    git:(noktalar,o)=>({bas(p){ const N=typeof noktalar==="function"?noktalar(p):noktalar; p.yol=yolYap([[p.x,p.z,p.y]].concat(N||[])); p.s=0; p.yi=0; p.lat=0; p.dur=!(o&&o.akar); p.en_=o&&o.en!=null?o.en:.45; p.ev=o&&o.ev!=null?o.ev:p.ev; p.uz=!!(o&&o.uz); p.yuruyor=true; if(!(o&&o.kalsin)) poz(p,durAd(p),.5); },
      tik(p,dt){ if(!p.yol) return true; const b=yurut(p,dt); if(b){ p.yuruyor=false; p.yol=null; } return b; }}),
    don:yon=>({tik(p,dt){ const y=typeof yon==="function"?yon(p):yon, d=sar(y-p.yon); p.don=Math.min(1,Math.abs(d)*1.6); p.yon+=clamp(d*5,-3.6,3.6)*dt; if(Math.abs(d)<.05){ p.don=0; return true; } return false; }}),
    poz:(ad,sure,gs)=>{ let t=0; return {bas(p){ poz(p,ad,gs); },tik(p,dt){ t+=dt; const s=typeof sure==="function"?sure():sure; if(Kn[ad][1]<0) return p.es>=1; return t>=s; }}; },
    /* L: [duruş,...] arasında gezinerek sure kadar kalır; her duruş 5-11 sn */
    oyalan:(L,sure)=>{ let t=0,b=0; return {oya:true,bas(p){ poz(p,sec(L),.6); b=5+R()*6; },tik(p,dt){ t+=dt; if(t>b&&L.length>1){ b=t+5+R()*6; let a=sec(L); if(a===p.ad) a=sec(L); poz(p,a,.6); } return t>=(typeof sure==="function"?sure(p):sure); }}; },
    bekle:f=>({tik:(p,dt)=>f(p,dt)}), yap:f=>({tik(p){ f(p); return true; }}),
    otur:(x,z,yon,L,yk)=>{ let t=0; return {bas(p){ t=0; p.ox=p.x; p.oz=p.z; p.oy=p.y; if(p.valiz) p.vyer=[p.x,p.y,p.z,p.yon]; poz(p,sec(L),.62); p.otur={x,z,yon,yk:yk||0}; },tik(p,dt){ t+=dt; const k=sst(0,.6,t); p.x=lerp(p.ox,x,k); p.z=lerp(p.oz,z,k); p.y=p.oy+(yk||0)*k; p.yon+=sar(yon-p.yon)*yaklas(8,dt); return t>=.62; }}; },
    kalk:()=>{ let t=0; return {bas(p){ t=0; const o=p.otur; p.ox=p.x; p.oz=p.z; if(o){ p.hx=o.x+Math.sin(o.yon)*.36; p.hz=o.z+Math.cos(o.yon)*.36; } else { p.hx=p.x; p.hz=p.z; } p.oy=p.y; poz(p,durAd(p),.6); },tik(p,dt){ if(!p.otur) return true; t+=dt; const k=sst(0,.6,t); p.x=lerp(p.ox,p.hx,k); p.z=lerp(p.oz,p.hz,k); p.y=p.oy-(p.otur.yk||0)*k; if(t>=.62){ p.otur=null; p.vyer=null; return true; } return false; }}; },
    /* tezgâhtan uzanıp alır */
    al:ad=>({bas(p){ poz(p,"uzan",.25); },tik(p){ if(p.es>.44&&!p.elde) p.elde=ad; if(p.es<1) return false; poz(p,durAd(p),.4); return true; }}) };

  /* yol boyunca ilerleme. Ayak evresi gerçekten alınan yola bağlıdır: hız ne olursa olsun basan ayak kaymaz */
  const geriOf=p=>(p.geri||0)+p.dar*p.no*.58, AGZ=[];   // AGZ: kaldırımı kesen araç ağızları {x,tur,dolu}
  const agizBek=p=>{ const y=p.tx>0?1:-1; for(let i=0;i<AGZ.length;i++){ const u=(AGZ[i].x-p.x)*y; if(AGZ[i].dolu&&u>.7&&u<1.35) return true; } return false; };
  function yurut(p,dt){ const Y=p.yol, kalan=Y.L-p.s; let hd=p.hiz*p.hizK*p.fr; const g=p.grup; if(g&&g.u.length>1&&g.birlikte){ let o=0,n=0; for(const q of g.u) if(q.yol){ o+=q.yol.L-q.s-geriOf(q); n++; } if(n>1) hd*=1+clamp((kalan-geriOf(p)-o/n)*.7,-.5,.35); hd=Math.min(hd,g.hiz*1.45); }
    if(g&&g.uzakta) hd*=2.6;
    if(AGZ.length&&p.z>D+1&&p.z<D+2.8&&agizBek(p)) hd=0;
    if(p.dur) hd=Math.min(hd,Math.sqrt(2.1*Math.max(0,kalan-.015))+.05); p.v=Math.max(0,p.v+clamp(hd-p.v,-3.2*dt,1.5*dt)); p.s=Math.min(Y.L,p.s+p.v*dt); while(p.yi<Y.n-2&&Y.S[p.yi+1]<p.s) p.yi++;
    const i=p.yi, sg=Y.S[i+1]-Y.S[i]||1e-4, t=clamp((p.s-Y.S[i])/sg,0,1), dx=(Y.X[i+1]-Y.X[i])/sg, dz=(Y.Z[i+1]-Y.Z[i])/sg, k=p.yi||p.s>.3?yaklas(9,dt):1; p.tx+=(dx-p.tx)*k; p.tz+=(dz-p.tz)*k; const l=Math.hypot(p.tx,p.tz)||1, nx=-p.tz/l, nz=p.tx/l, uc=sst(0,1.5,kalan)*sst(0,1.2,p.s);
    const en=Math.min(p.en_,lerp(Y.E[i],Y.E[i+1],t)); let e2=en; for(let j=i+1;j<Y.n&&Y.S[j]<p.s+1.5;j++) if(Y.E[j]<e2) e2=Y.E[j]; p.dar+=(1-sst(.34,.46,e2)-p.dar)*yaklas(5,dt); const ist=clamp(p.ev*(1-p.dar)+.12*p.dar+p.it,-en,en)*uc, mx=(.06+.62*p.v)*dt; p.lat+=clamp(ist-p.lat,-mx,mx); let x=lerp(Y.X[i],Y.X[i+1],t)+nx*p.lat, z=lerp(Y.Z[i],Y.Z[i+1],t)+nz*p.lat; if(GEC&&kalan>.5&&p.s>.5&&x>0&&z>0&&x<W&&z<D){ const q=GEC.disari(x,z,.19), k=yaklas(8,dt); p.dx=(p.dx||0)+(q[0]-x-(p.dx||0))*k; p.dz=(p.dz||0)+(q[1]-z-(p.dz||0))*k; } else { p.dx=(p.dx||0)*.86; p.dz=(p.dz||0)*.86; } x+=p.dx; z+=p.dz; const ax=x-p.x, az=z-p.z, u=Math.hypot(ax,az); p.x=x; p.z=z; p.y=lerp(Y.Y[i],Y.Y[i+1],t); p.vx=ax/dt; p.vz=az/dt; adimla(p,u); if(u>dt*.06){ const d=sar(Math.atan2(ax,az)-p.yon)*yaklas(p.v<.3?5:8,dt), en2=4.4*dt; p.yon+=clamp(d,-en2,en2); }
    return p.dur? (kalan<.03||kalan<.09&&p.v<.08) : kalan<.005; }
  const adimla=(p,u)=>{ p.ey+=u/((Kn[p.yk||"yuru"][3]||.76)*p.boy); if(p.ey>1e4) p.ey%=1; };

  /* basit kaçınma: önündekine göre yana açılır (karşıdan gelende herkes sağa), yer yoksa yavaşlar; uzun süre sıkışan bir an görmezden gelir */
  const ENG=[];   // kalabalık dışındaki engeller: {x,z,vx,vz,r}
  function kacin(dt){ const n=KISI.length; for(let i=0;i<n;i++){ const p=KISI[i]; if(!p.yuruyor||!p.yol){ p.it=0; p.fr=1; continue; } if(p.hay>0){ p.hay-=dt; p.it*=.9; p.fr=1; continue; } const l=Math.hypot(p.tx,p.tz)||1, tx=p.tx/l, tz=p.tz/l, nx=-tz, nz=tx; let it=0, fr=1;
      const bak=(q,r)=>{ const dx=q.x-p.x, dz=q.z-p.z, d2=dx*dx+dz*dz; if(d2>3.2) return; const f=dx*tx+dz*tz, y=dx*nx+dz*nz, a=Math.abs(y), g=.28+r; if(f<-.18) return; if(f>.02&&a<g+.1){ const kar=(q.vx||0)*tx+(q.vz||0)*tz, k=1-f/1.8, s=a>.1?(y>0?-1:1):kar<-.1?1:p.ev>=0?1:-1; it+=s*(g+.14-a)*k*1.7; if(f<.7&&a<g*.74){ const h=clamp((f-g*.8)/.34,0,1); fr=Math.min(fr,kar>.05?Math.max(h,clamp(kar/p.hiz,0,1)*.92):h); } } else if(d2<g*g) it+=(y>0?-1:1)*(g-Math.sqrt(d2))*1.3; };
      for(let j=0;j<n;j++){ if(j===i) continue; const q=KISI[j]; if(q.grup&&q.grup===p.grup){ const dx=q.x-p.x, dz=q.z-p.z, y=dx*nx+dz*nz, f=dx*tx+dz*tz; if(Math.abs(f)<.38&&Math.abs(y)<.46) it+=(Math.abs(y)<.04?(p.no>q.no?1:-1):y>0?-1:1)*(.46-Math.abs(y))*1.1; if(p.dar>.5&&f>.04&&f<.62&&Math.abs(y)<.3) fr=Math.min(fr,clamp((f-.3)/.26,0,1)); continue; } if(Math.abs(q.y-p.y)<.6) bak(q,.24); }
      for(let j=0;j<ENG.length;j++) if(ENG[j].v!==false) bak(ENG[j],ENG[j].r); if(GEC) for(let j=0;j<GEC.L.length;j++){ const q=GEC.L[j]; if(q.var_&&!q.gizli&&!(q.o.userData&&q.o.userData.hs)) bak(q,q.r); }
      p.it+=(clamp(it,-.9,.9)-p.it)*yaklas(6,dt); p.fr+=(fr-p.fr)*yaklas(9,dt); if(p.fr<.2&&p.v<.12){ p.sik+=dt; if(p.sik>2){ p.sik=0; p.hay=1.6; } } else p.sik=0; } }

  function kisiTik(p,dt){ const f=p.is[0]; p.don=0; if(f){ if(!f.b){ f.b=true; if(f.bas) f.bas(p); } if(f.tik(p,dt)&&p.is[0]===f) p.is.shift(); } if(p.silindi) return;
    if(!p.yuruyor){ p.v=Math.max(0,p.v-dt*3.4); p.vx=p.vz=0; if(p.don>.05) p.ey+=dt*.8*p.don; } durusTik(p,dt); }
  /* duruş saati. Geçiş yürüyüşün altında bekletilir, tam yürürken gizlice biter: kare atlamaz */
  const pozTik=(p,dt)=>{ p.es+=dt/(p.kl[2]||1); if(p.kl[1]>0){ if(p.es>1e3) p.es%=1; } else if(p.es>1) p.es=1; if(p.gc<1){ if(p.m>.93) p.gc=1; else if(!(p.m>.06)) p.gc=Math.min(1,p.gc+dt/p.gs); p.e0+=p.k0[1]>0?dt/(p.k0[2]||1):0; } };
  function durusTik(p,dt){ p.yk=yuruAd(p); const m=Math.max(sst(.02,.34,p.v),p.don*.42); p.m+=(m-p.m)*yaklas(14,dt); pozTik(p,dt); }

  /* --- kamera: görünürlük ve ayrıntı seçimi --- */
  const VP=new T.Matrix4(), KZ=new T.Vector3(), PL=[0,1,2,3].map(()=>[0,0,0,0]); let KDEG=0;
  function kamera(){ cam.updateMatrixWorld(); VP.multiplyMatrices(cam.projectionMatrix,KM_.copy(cam.matrixWorld).invert()); KZ.setFromMatrixPosition(cam.matrixWorld); const e=VP.elements; let h=0; for(let i=0;i<4;i++){ const s=i&1?-1:1, r=i>>1, q=PL[i]; q[0]=e[3]+s*e[r]; q[1]=e[7]+s*e[4+r]; q[2]=e[11]+s*e[8+r]; q[3]=e[15]+s*e[12+r]; const l=Math.hypot(q[0],q[1],q[2])||1; q[0]/=l; q[1]/=l; q[2]/=l; q[3]/=l; h+=q[0]*(i+1)+q[3]*(i+3)*.7; } const dg=h!==KDEG; KDEG=h; return dg; }
  const KM_=new T.Matrix4();
  const kadraj=(x,y,z,r)=>{ for(let i=0;i<4;i++){ const q=PL[i]; if(q[0]*x+q[1]*y+q[2]*z+q[3]<-r) return false; } return true; }, ekranda=(x,z,r)=>kadraj(x,.7,z,r==null?1:r);

  /* --- yol ağı --- */
  const hatlar=(()=>{ let L=null; const G=CENV&&CENV.gezi; if(G&&G.length){ L=G.map(h=>Object.assign({},h)); const ic=(x,z)=>PLN&&[PLN.iskele,PLN.bas].some(b=>b&&x>b.x0-.6&&x<b.x1+.6&&z>b.z0-.6&&z<b.z1-.2); L.forEach((h,i)=>{ if(h.uc||h.kapali||!h.yol) return; const uc=p=>!ic(p[0],p[1])&&!(PLN&&p[0]>PLN.X0+1&&p[0]<PLN.X1-1&&p[1]<D+10)&&!L.some((q,j)=>j!==i&&q.yol&&q.yol.some((a,k)=>{ if(!k) return Math.hypot(a[0]-p[0],a[1]-p[1])<1.6; const b=q.yol[k-1], ex=a[0]-b[0], ez=a[1]-b[1], t=clamp(((p[0]-b[0])*ex+(p[1]-b[1])*ez)/(ex*ex+ez*ez||1),0,1); return Math.hypot(b[0]+ex*t-p[0],b[1]+ez*t-p[1])<1.6; })); h.uc=[uc(h.yol[0]),uc(h.yol[h.yol.length-1])]; });
      const kal=L.filter(h=>h.yol.every(p=>p[1]>D+1.4&&p[1]<D+3.3)), cd=caddeHat(C); L=L.filter(h=>kal.indexOf(h)<0); kal.forEach(h=>{ (h.durak||[]).forEach(d=>cd.durak.push(d)); const y=h.yol, a=y[0][0]<y[y.length-1][0]?0:y.length-1, b=y.length-1-a; cd.yol[0][0]=y[a][0]; cd.yol[cd.yol.length-1][0]=y[b][0]; if(h.uc) cd.uc=[h.uc[a?1:0],h.uc[a?0:1]]; });   // kaldırım çizgisi hep trafiğe göre kurulur
      if(PLN&&PLN.bas&&!L.some(h=>h.yol.some(p=>p[1]<PLN.bas.z1+.6))) L.push(iskeleHat(PLN)); if(PLN&&PLN.salon) L.push(salonHat(PLN)); L.push(cd); } else L=hatUret(C); return L; })();
  const AG=agKur(hatlar), {N:DG,DK,UC}=AG, SALON=UC.find(u=>hatlar[u.h]&&hatlar[u.h].salon)||null, TRF=C.trafik||null; let SIM=null;
  if(TRF){ const q=TRF.acikliklar||[]; if(q.length>1) AGZ.push({x:q[1],tur:"g"},{x:q[0],tur:"c"}); AGZ.push({x:C.ent.x+.5,tur:"k"}); }
  /* kampüsün içi: hastaların yürüdüğü kutucuklar. Güneyde kaldırıma, Liman'da kuzey kapısından rıhtıma bağlanır */
  if(C.yol&&C.yol.size){ const no=new Map(), K=(x,y)=>x+","+y, yol=[...C.yol].map(k=>k.split(",").map(Number)); yol.forEach(([x,y])=>no.set(K(x,y),AG.ekle(x+.5,y+.5,.045,.3,90))); yol.forEach(([x,y])=>{ [[1,0],[0,1]].forEach(([a,b])=>{ const m=no.get(K(x+a,y+b)); if(m!=null) AG.bag(no.get(K(x,y)),m); }); });
    const kp=no.get(K(C.ent.x,D-1)); if(kp!=null){ const g=AG.ekle(C.ent.x+.5,D+.7,.045,.5,90); AG.bag(kp,g); AG.bagYakin(g,2.2,n=>n.h!==90); }
    if(PLN&&PLN.kapiYol&&C.kapi!=null){ const a=no.get(K(C.kapi,0)), b=no.get(K(C.kapi+1,0)); if(a!=null||b!=null){ const [[x2,z2],[x1,z1]]=PLN.kapiYol, u=AG.ekle(x1,z1,.02,.35,90), v=AG.ekle(x2,z2,.02,.4,90); if(a!=null) AG.bag(a,u); if(b!=null) AG.bag(b,u); AG.bag(u,v); AG.bagYakin(v,2.3,n=>n.h!==90&&!n.ic&&n.z<-1.8); } }
    { const vi=hatlar.findIndex(h=>h.vapur); if(vi>=0){ let u=-1; DG.forEach((n,i)=>{ if(n.h===vi) u=i; }); const gx=[3,2,4,1,5].find(x=>C.walk(x,0)), hd=gx==null?-1:AG.yakin(gx+.5,.5,n=>n.h===90&&n.z>0&&n.z<D); if(u>=0&&hd>=0){ let T_=null; try{ T_=C.tp([gx,0],[Math.floor(DG[hd].x),Math.floor(DG[hd].z)]); }catch(e){} (T_||[]).slice(0,-1).forEach(q=>{ const i=AG.ekle(q[0],q[1],.045,.25,90); AG.bag(u,i); u=i; }); AG.bag(u,hd); } } }
    /* boş bekleme sıraları (oyun.js dizer): gezenler oturur */
    /* bankın durduğu kutucuktan yürünmez; tek geçit orasıysa açık kalır */
    (C.banklar||[]).forEach(b=>{ DG.forEach((n,i)=>{ if(n.h!==90||n.ic||n.z<0||n.z>D||Math.abs(n.x-b.x)>.72||Math.abs(n.z-b.z)>.72) return; const e=n.k.slice(), c=AG.kom(); n.k=[]; e.forEach(([m])=>{ DG[m].k=DG[m].k.filter(q=>q[0]!==i); }); if(AG.kom()>c+1){ n.k=e; e.forEach(([m,u])=>DG[m].k.push([i,u])); } else n.ic=true; }); });
    (C.banklar||[]).forEach(b=>{ if(b.dolu) return; const c=Math.cos(b.rot), q=Math.sin(b.rot); [-.29,.29].forEach(u=>DK.push({x:b.x+u*c+.05*q,z:b.z-u*q+.05*c,yaw:b.rot,tur:"bank",hy:.535,kim:null,i:DK.length,y:.045,ic:true,d:AG.yakin(b.x+q*.8,b.z+c*.8,n=>n.h===90&&!n.ic&&n.z>0&&n.z<D)})); });
    if(!kiyi){ const kapi=new Set(); C.rooms.forEach(r=>C.DOORS(r).forEach(o=>{ for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++) kapi.add(K(o.ox+a,o.oy+b)); })); const L=[]; yol.forEach(([x,y])=>{ if(y>D-3&&Math.abs(x-C.ent.x)<4) return; [[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{ const u=x+a,v=y+b; if(u<1||v<1||u>W-2||v>D-2||C.yol.has(K(u,v))||kapi.has(K(u,v))||C.inRoom(u,v)||!C.walk(u,v)) return; L.push([u,v,Math.atan2(-a,-b),v*.6+u*.35+((u*7+v*13)%9)]); }); });
      L.sort((a,b)=>b[3]-a[3]); const S=[]; for(const q of L){ if(S.length>=(mob?7:10)) break; if(S.some(s=>Math.hypot(s[0]-q[0],s[1]-q[1])<4.4)) continue; S.push(q); } S.forEach(q=>DK.push({x:q[0]+.5,z:q[1]+.5,yaw:q[2],tur:"sohbet",kim:null,i:DK.length,y:.03,ic:true,d:AG.yakin(q[0]+.5,q[1]+.5,n=>n.h===90&&!n.ic)})); } AG.kom(); }

  /* --- gruplar --- */
  const yonSag=y=>[-Math.cos(y),Math.sin(y)], say=()=>KISI.reduce((a,p)=>a+(p.kadro?0:p.grup&&(p.grup.gemi||p.grup.gidiyor&&p.grup.uzakta)?0:1),0);   // gözden çıkıp gidenler sayılmaz

  function grup(L,o){ const g=Object.assign({u:L,plan:(PLN?2:1)+Math.floor(R()*2.6),birlikte:L.length>1,t0:R()*9,hiz:Math.min.apply(null,L.map(p=>p.hiz))},o||{}); L.forEach((p,i)=>{ p.grup=g; p.no=i; if(L.length>1) p.hiz=g.hiz*(p.yas==="cocuk"?1.02:1); const kay=.1+R()*.15; p.ev=L.length===1?R()*.34:L.length===2?(i?.29:-.27)+kay*.5:[-.46,.02,.46][i]||0; }); GRUP.push(g); return g; }
  /* kim gelsin: tek, çift, çocuklu aile */
  function yeniGrup(o){ o=o||{}; const r=R(), tur=()=>R()<(kiyi?(o.turist==null?.6:o.turist):.1)?"turist":"yerel", L=[]; const t=tur(); if(r<.40) L.push(kisi({tur:t,yas:t==="yerel"&&R()<.24?"yasli":null})); else if(r<.80){ L.push(kisi({tur:t,yas:t==="yerel"&&R()<.12?"yasli":null}),kisi({tur:t})); } else { L.push(kisi({tur:t}),kisi({tur:t,yas:"cocuk"})); if(R()<.55) L.push(kisi({tur:t})); }
    if(L.some(p=>p.yas==="yasli")) L.forEach(p=>{ if(p.yas!=="yasli") p.hiz=.76; }); return grup(L,o.grup); }
  const duzRota=(a,b,x,z,t)=>{ const r=AG.rota(a,b,t); if(!r) return null; let L=r.map(i=>[DG[i].x,DG[i].z,DG[i].y,DG[i].en]); if(L.length>1&&Math.hypot(L[1][0]-x,L[1][1]-z)<Math.hypot(L[1][0]-L[0][0],L[1][1]-L[0][1])+.25) L.shift(); return L; };
  const sonKirp=(L,x,z)=>{ if(L.length>1){ const a=L[L.length-1], b=L[L.length-2]; if(Math.hypot(b[0]-x,b[1]-z)<Math.hypot(b[0]-a[0],b[1]-a[1])+.25) L.pop(); } return L; };
  const DTUR={bank:1.25,kafe:1.35,manzara:.95,foto:.9,tezgah:.7,sohbet:1.1};
  const OTL={bank:["otur","oturTel","oturYaslan","oturOku"],kafe:["oturIc","otur","oturOku","oturTel"]}, AYL={manzara:["bak","dur","elArka","elBelde"],sohbet:["telefon","bak","dur","elArka"],foto:["foto"],tezgah:["sira"]};
  const oturak=d=>d.tur==="bank"||d.tur==="kafe";
  /* çitin iki yanı ayrı bölgedir: en yakın düğüm hep kendi tarafında aranır */
  const bolge=(x,z)=>x>-.3&&x<W+.3&&z>-.3&&z<D+.3?1:0; DG.forEach(n=>{ n.b=bolge(n.x,n.z); }); const yak=(x,z)=>{ const b=bolge(x,z), i=AG.yakin(x,z,n=>!n.ic&&n.b===b); return i<0?AG.yakin(x,z):i; }, komOf=(x,z)=>{ const i=yak(x,z); return i<0?-1:DG[i].kom; };
  /* yol düğümünden kampüs içindeki durağa: hastaların kullandığı kutucuk araması, durak başına bir kez */
  const kolOf=d=>{ if(!d.ic) return []; if(!d.kol){ const n=DG[d.d]; let L=null; try{ L=C.tp([Math.floor(n.x),Math.floor(n.z)],[Math.floor(d.x+Math.sin(d.yaw)*(oturak(d)?.8:0)),Math.floor(d.z+Math.cos(d.yaw)*(oturak(d)?.8:0))]); }catch(e){} d.kol=(L||[]).slice(1).map(q=>[q[0],q[1],.045,.2]); d.yok=!L||d.kol.slice(0,-1).some(q=>!C.walk(Math.floor(q[0]),Math.floor(q[1]))); } return d.kol; };
  function rotaP(p,h,t){ const d=p.yerD; if(!(d&&d.ic&&Math.hypot(p.x-d.x,p.z-d.z)<1.9)) return duzRota(yak(p.x,p.z),h,p.x,p.z,t); const n=DG[d.d], r=duzRota(d.d,h,n.x,n.z,t); return r&&kolOf(d).slice().reverse().concat([[n.x,n.z,n.y,n.en]],r); }
  /* Liman'ın vitrini: kordon, iskele, kafe ve kuzey kapısı. Açılışta görünen yer daha kalabalıktır */
  const vitrin=(x,z)=>PLN&&x>-5&&x<PLN.gx+10&&z>-18&&z<(x<0?1:x<18?15:7);
  /* gruba boş bir durak bulur: oturulan yerlerde yan yana boş koltuk aranır */
  function yerBul(g,tur){ for(let i=0;i<5;i++){ const L=yerAra(g,tur); if(!L||!L[0].ic) return L; kolOf(L[0]); if(!L[0].yok) return L; L[0].d=-1; } return null; }
  function yerAra(g,tur){ const p=g.u[0], n=g.u.length, km=komOf(p.x,p.z); let en=null, eb=-1; for(const d of DK){ if(d.tur==="bank"||d.kim||d.d<0||g.son===d||tur&&d.tur!==tur||DG[d.d].kom!==km) continue; const u=Math.hypot(d.x-p.x,d.z-p.z); const vt=vitrin(d.x,d.z); let w=(DTUR[d.tur]||.8)*(.35+R())/(1+Math.max(0,u-5)/(vt?45:16)); if(u<1.5) w*=.2; if(p.yas==="yasli"&&d.tur==="bank") w*=2; if(p.tur==="turist"&&(d.tur==="foto"||d.tur==="manzara")) w*=1.4; if(vt) w*=3.2; if(w<=eb) continue;
      let L=[d]; if(n>1&&oturak(d)){ const K=DK.filter(q=>q!==d&&!q.kim&&q.tur===d.tur&&Math.hypot(q.x-d.x,q.z-d.z)<1.25).sort((a,b)=>Math.hypot(a.x-d.x,a.z-d.z)-Math.hypot(b.x-d.x,b.z-d.z)); if(K.length<Math.min(n-1,1)) continue; L=L.concat(K.slice(0,n-1)); } else if(!oturak(d)&&DK.some(q=>q!==d&&q.kim&&Math.hypot(q.x-d.x,q.z-d.z)<.5+n*.5)) continue; en=L; eb=w; } return en; }
  const birak=g=>{ if(g.yer) g.yer.forEach(d=>{ if(d.kim===g) d.kim=null; }); g.yer=null; };
  /* duraktaki yerler: her kişi için {x,z,yaw,otur?,L,yk} */
  function yerler(g,L){ const n=g.u.length, d=L[0], sag=yonSag(d.yaw), fx=Math.sin(d.yaw), fz=Math.cos(d.yaw), cik=[];
    if(oturak(d)){ const S=L.slice().sort((a,b)=>(a.x*sag[0]+a.z*sag[1])-(b.x*sag[0]+b.z*sag[1])).reverse(); for(let i=0;i<n;i++){ const q=S[i]; if(q) cik.push({x:q.x,z:q.z,yaw:q.yaw,otur:true,yk:(q.hy==null?.42:q.hy)-.42*(window.TEPSI_KBOY||1),L:n>1&&S.length>1?(i===0?["oturKonus"]:i===1?["oturDinle"]:["oturSallan"]):OTL[d.tur]}); else { const a=S[0]; cik.push({x:a.x+Math.sin(a.yaw)*.95+sag[0]*(i-1)*.5,z:a.z+Math.cos(a.yaw)*.95+sag[1]*(i-1)*.5,yaw:a.yaw+PI,L:["konus","dur"]}); } } return cik; }
    if(d.tur==="foto"&&n>1){ /* biri poz verir, öteki geriden çeker */ for(let i=0;i<n;i++) cik.push(i===0?{x:d.x-fx*1.55,z:d.z-fz*1.55,yaw:d.yaw,L:["foto"]}:{x:d.x+sag[0]*(i-1.5+(n<3?.5:0))*.5,z:d.z+sag[1]*(i-1.5+(n<3?.5:0))*.5,yaw:d.yaw+PI,L:g.u[i].yas==="cocuk"?["sevin","el"]:["el","elBelde","sevin"]}); return cik; }
    if(n===1){ const p=g.u[0]; let T_=AYL[d.tur]||["bak","dur"]; if(d.tur==="foto"&&R()<.4) T_=["ozcekim"]; if(p.yas==="cocuk") T_=["dur","bak","el"]; if(p.valiz) T_=["valizDur"]; else if(p.elde) T_=["icec"]; else if(p.yas!=="yasli") T_=T_.filter(q=>q!=="elArka"); return [{x:d.x,z:d.z,yaw:d.yaw,L:T_}]; }
    const ar=n===2?.31:.5; for(let i=0;i<n;i++){ const k=n===2?(i?1:-1):i-1, c=g.u[i].yas==="cocuk"; cik.push({x:d.x+sag[0]*k*ar,z:d.z+sag[1]*k*ar,yaw:d.yaw+k*(d.tur==="sohbet"?1.05:.62),L:c?["bak","sevin","dur"]:k<0?["konus","dinle"]:k>0?["dinle","konus"]:["bak","dinle"]}); } return cik; }
  /* elindekine ve yaşına göre duruş: bastonlu, elinde dondurma olan, balonlu çocuk */
  const uygun=(p,q)=>{ const L=q.L; if(q.otur) return p.baston?["oturBaston"]:p.elde?["oturIc"]:p.yas==="cocuk"?["oturSallan"]:L; if(p.baston) return ["bastonDur"]; if(p.elde) return ["icec","tutDur"]; if(p.balonlu) return ["bak","dur"]; return p.valiz&&L.indexOf("bak")>=0?L.concat(["valizDur"]):L; };
  const ALIR=["kagit","kagit","simit","dondurma"];
  const sureOf=t=>t==="bank"||t==="kafe"?40+R()*40:t==="foto"?12+R()*8:26+R()*26;
  function durakla(g,L){ g.yer=L; g.son=L[0]; L.forEach(d=>d.kim=g); const Y=yerler(g,L), sure=sureOf(L[0].tur)*(g.gemi?.45:1), t=R()*6; g.u.forEach((p,i)=>{ const q=Y[i], sx=q.otur?q.x+Math.sin(q.yaw)*.36:q.x, sz=q.otur?q.z+Math.cos(q.yaw)*.36:q.z, y=L[0].y||0;
      p.is=[IS.git(()=>{ const r=rotaP(p,L[0].d,t)||[], k=kolOf(L[0]); p.yerD=null; return (k.length?r:sonKirp(r,sx,sz)).concat(k,[[sx,sz,y]]); }),IS.yap(r=>{ r.yerD=L[0]; }),IS.don(q.yaw)]; if(q.otur) p.is.push(IS.otur(q.x,q.z,q.yaw,uygun(p,q),q.yk)); const tz=L[0].tur==="tezgah"; p.is.push(tz?IS.oyalan(["sira"],3+R()*4):IS.oyalan(uygun(p,q),sure+R()*1.2)); if(tz&&!p.valiz&&!p.baston&&!p.elde&&!p.balonlu) p.is.push(IS.al(sec(kis?ALIR.slice(0,3):ALIR))); else if(!tz&&p.elde) p.is.push(IS.yap(r=>{ if(R()<.7) r.elde=null; })); if(q.otur) p.is.push(IS.kalk()); }); }
  /* çıkış: ekran dışındaki yol ucu, kapı ya da tünel. Uç o sırada ekrandaysa kimse kaybolmaz, geri dönülür */
  const ucAcik=u=>u.kapi||!ekranda(u.x+u.dx*1.2,u.z+u.dz*1.2,.6);
  function cikisSec(p){ let en=null, eb=-1; const km=komOf(p.x,p.z); for(const u of UC){ if(DG[u.d].kom!==km||!ucAcik(u)&&R()<.9) continue; const w=(.3+R())*(u===SALON?.3:1)/(1+Math.hypot(u.x-p.x,u.z-p.z)/38); if(w>eb){ eb=w; en=u; } } return en; }
  function cikis(g,u){ birak(g); u=u||cikisSec(g.u[0]); if(!u){ g.plan=1; g.bekle=SAAT+3; return; } g.gidiyor=true; const t=R()*6; g.u.forEach((p,i)=>{ if(p.silindi) return; const k=(i-(g.u.length-1)/2)*.3; p.is=[IS.git(()=>(rotaP(p,u.d,t)||[]).concat([[u.x+u.dx*1.3-u.dz*k,u.z+u.dz*1.3+u.dx*k,u.y]]),{akar:true}),IS.yap(()=>{ if(u.kapi||!ekranda(p.x,p.z,.6)) sil(p); else { g.plan=1; g.gidiyor=false; } })]; }); }
  function karar(g){ birak(g); g.gidiyor=false; if(g.gorev&&g.gorev(g)) return; if(g.gemi&&!g.ilk){ g.ilk=true; const r=R(), k=r<.6?yerBul(g,"kafe"):null; if(r<.3&&SALON&&g.u.length<4) return cikis(g,SALON); if(k) return durakla(g,k); } if(SIM&&g.plan>0&&simitGit(g)) return; if(g.plan>0){ g.plan--; const L=yerBul(g); if(L) return durakla(g,L); } cikis(g); }
  /* kimsenin görmediği yolda hızlı yürünür: uzak tünelden gelen, kordona çabuk ulaşır; kadraja yaklaşınca olağan hızına iner */
  const uzakMi=g=>!g.gemi&&!g.devir&&!g.kuy&&g.u.every(p=>!kadraj(p.x,p.y+.6,p.z,5.5));
  function grupTik(g){ g.uzakta=uzakMi(g); if(g.bekle>SAAT) return; let bos=true; for(let i=g.u.length-1;i>=0;i--) if(g.u[i].silindi) g.u.splice(i,1); if(!g.u.length){ birak(g); const i=GRUP.indexOf(g); if(i>=0) GRUP.splice(i,1); return; } for(const p of g.u) if(p.is.length) bos=false; if(bos) karar(g); }
  /* sahneye girenler: kapıdan sırayla, yol ucundan ekran dışında */
  function gir(g,u){ g.giris=u; g.u.forEach((p,i)=>{ const k=(i-(g.u.length-1)/2)*.3; p.x=u.x+u.dx*(u.kapi?.5:1.3)-u.dz*k; p.z=u.z+u.dz*(u.kapi?.5:1.3)+u.dx*k; p.y=u.y; p.yon=Math.atan2(-u.dx,-u.dz); if(u.kapi&&i){ p.gor=false; let t=0; p.is=[IS.bekle((q,dt)=>(t+=dt)>i*.9),IS.yap(q=>{ q.gor=true; })]; } }); return g; }
  /* nereden gelinir: yol uçları ve tüneller, arada salondan; caddenin karşı yakası seyrek */
  UC.forEach(u=>{ u.w=u===SALON?.55:u.z>D+8?.3:1; });
  function dogur(){ let en=null, eb=0; for(const u of UC){ if(!ucAcik(u)) continue; const w=u.w*R(); if(w>eb){ eb=w; en=u; } } return en?gir(yeniGrup(),en):null; }
  /* açılışta sahne boş başlamaz: çoğu duraklarda, kalanı yolda */
  function yerlestir(g,durakta){ const p0=g.u[0], on_=R()<.62; const DUG=kiyi&&R()<.86?DG.filter(n=>n.z<D&&!n.ic&&(!on_||vitrin(n.x,n.z))):DG.filter(n=>!n.ic); if(durakta){ const n=sec(DUG); p0.x=n.x; p0.z=n.z; const L=yerBul(g); if(L){ g.yer=L; g.son=L[0]; L.forEach(d=>d.kim=g); g.u.forEach(p=>{ p.yerD=L[0]; }); const Y=yerler(g,L), s=sureOf(L[0].tur)*(.25+R()*.75); g.u.forEach((p,i)=>{ const q=Y[i]; p.x=q.x; p.z=q.z; p.y=(L[0].y||0)+(q.otur?q.yk||0:0); p.yon=q.yaw; const L2=uygun(p,q), ad=sec(L2); poz(p,ad,0,R()); if(q.otur) p.otur={x:q.x,z:q.z,yon:q.yaw,yk:q.yk||0}; p.is=[IS.oyalan(L2,s+R())]; if(p.valiz) p.vyer=q.otur?[q.x+Math.sin(q.yaw)*.36,L[0].y||0,q.z+Math.cos(q.yaw)*.36,q.yaw]:null; if(q.otur) p.is.push(IS.kalk()); }); return true; } }
    const n=sec(DUG), u=R()*TAU; g.u.forEach((p,i)=>{ p.x=n.x+Math.sin(u)*i*.45; p.z=n.z+Math.cos(u)*i*.45; p.y=n.y; p.yon=u; p.v=p.hiz*.8; }); return false; }
  function hedefSay(){ return Math.round(TABAN[clamp(KAD,0,3)]*gunK()); }

  /* ---------------- balonlar ve küçük tepkiler ---------------- */
  const BAL=[], V3=new T.Vector3(), M4=new T.Matrix4(), Q4=new T.Quaternion(), S3=new T.Vector3(); let popN=0;
  /* nesnenin (x,y,z,boy) üstünde yazısız simge; aynı nesnede tek balon, ekranda en çok üç */
  function balon(n,ad,sure,yk){ if(!BL[ad]) return; let b=BAL.find(q=>q.n===n); if(!b){ if(BAL.length>=(mob?3:5)){ const i=BAL.findIndex(q=>!q.once); if(i<0) return; BAL.splice(i,1); } b={n}; BAL.push(b); } b.ad=ad; b.t=0; b.sure=sure||2.6; b.yk=yk; }
  const kalpler=(x,y,z,k)=>{ if(C.kutla) C.kutla("mutlu",x,y,z,k||1); };
  function yazi(x,y,z,n){ try{ if(popN>3) return; V3.set(x,y,z).project(cam); if(Math.abs(V3.x)>1||Math.abs(V3.y)>1) return; const el=document.createElement("div"); el.className="c3d-pop jet"; el.textContent="+"+n; overlay.append(el); el.style.left=((V3.x+1)/2*stage.clientWidth+38)+"px"; el.style.top=((1-V3.y)/2*stage.clientHeight-4)+"px"; popN++; setTimeout(()=>{ el.remove(); popN--; },1500); }catch(e){} }
  /* dokunma ödülü: aynı nesne 45 sn'de bir; günlük sınır dolduysa yalnız kalp ve yıldız */
  function odul(n,k,x,y,z){ const ki=KEDI.indexOf(n), od=n===SIM?"simit":ki>=0?"kedi"+ki:BALIK.indexOf(n)>=0?"balik"+n.no:"", ok=od&&(C.kiyi?"liman":"ana")+od; if((n.odT&&SAAT-n.odT<45)||(ok&&Date.now()-(SONOD[ok]||0)<45000)){ kalpler(x,y,z,.7); return 0; } let v=0; try{ v=RO?0:C.bahsis(k||1)||0; }catch(e){} if(v>0){ n.odT=SAAT; if(ok) SONOD[ok]=Date.now(); if(C.kutla) C.kutla("para",x,y,z,.8); yazi(x,y+.55,z,v); } else if(C.kutla) C.kutla("yildiz",x,y,z,.6); return v; }

  /* ---------------- gemi yolcuları ---------------- */
  const RMP={}, GMAX=[4,6,9,14], gemide=()=>KISI.reduce((a,p)=>a+(p.grup&&p.grup.gemi?1:0),0);
  /* yolun güverte ucu yüksek olandır; inişte oradan başlar, binişte orada biter */
  function yonlu(Y,inis){ if(!Y||Y.length<2) return null; const a=Y[0], b=Y[Y.length-1], ya=a[2]||0, yb=b[2]||0, bas=Math.abs(ya-yb)>.03?ya>yb:a[1]<b[1]; return bas===!!inis?Y:Y.slice().reverse(); }
  function yolcuGrup(n,gemi,o){ const L=[]; for(let i=0;i<n;i++) L.push(kisi({tur:"turist",yas:i&&n>1&&R()<.28?"cocuk":null})); L.forEach(p=>{ if(p.yas!=="cocuk"&&R()<.68){ p.valiz=true; p.pas=p.pas&~bit("torba")|bit("valiz"); } }); return grup(L,Object.assign({gemi:gemi||"gemi",plan:R()<.42?1:0},o||{})); }
  function indir(e){ if(bitti||RM||!e) return; const Y=yonlu(e.yol,true); if(!Y) return; let n=Math.min(e.n||4,GMAX[clamp(KAD,0,3)]-gemide()), t=Math.max(.3,(RMP[e.gemi]||0)-SAAT); const a=Y[0], b=Y[1], u=Math.hypot(a[0]-b[0],a[1]-b[1])||1, ix=a[0]+(a[0]-b[0])/u*.7, iz=a[1]+(a[1]-b[1])/u*.7, rehber=n>=4; let bas=true;
    while(n>0){ const ilk=rehber&&bas, k=ilk?Math.min(4,n):n>1&&R()<.42?2:1; n-=k; bas=false; const g=ilk?rehberGrup(k,e.gemi):yolcuGrup(k,e.gemi), son=Y[Y.length-1]; g.u.forEach(p=>{ p.x=son[0]; p.z=son[1]; }); karar(g); g.u.forEach(p=>{ const t0=SAAT+t; t+=.85+R()*.5; p.x=ix; p.z=iz; p.y=a[2]||0; p.gor=false; p.yon=Math.atan2(b[0]-a[0],b[1]-a[1]); p.is=[IS.bekle(()=>SAAT>=t0),IS.yap(q=>{ q.gor=true; }),IS.git(Y.map(q=>q.slice()),{akar:true,en:.12})].concat(p.is); }); } RMP[e.gemi]=SAAT+t; }
  /* rehber küçük bayrağıyla önde, turistler arkasında */
  function rehberGrup(n,gemi){ const r=kisi({tur:"yerel",sp:{h:1.02,sh:.9,belly:.1,skin:"#eda577",hair:{st:"pony",col:"#643731"},top:{t:"blouse",c:"#2f8fd0",c2:"#ffffff"},pants:"#f4ead8",shoes:"#ffffff"},esya:"#ff5a4d"}); r.elde="bayrak"; r.kadroR=true; const L=[r]; for(let i=1;i<n;i++){ const p=kisi({tur:"turist"}); if(R()<.6){ p.valiz=true; p.pas=p.pas&~bit("torba")|bit("valiz"); } L.push(p); } const g=grup(L,{gemi:gemi||"gemi",plan:1}); L.forEach((p,i)=>{ p.ev=i?[-.3,.3,0][i-1]||0:0; p.geri=i*.55; }); return g; }
  function bindir(e){ if(bitti||RM||!e) return; const Y=yonlu(e.yol,false); if(!Y) return; const son=SAAT+(e.sure||14)-.8; let n=Math.min(e.n||3,GMAX[clamp(KAD,0,3)]); const ra=(e.sure||14)*1.1;
    const A=GRUP.filter(g=>!g.sabit&&!g.binis&&g.u.length<=n&&g.u.every(p=>p.gor&&(p.tur==="turist"||g.gemi))).map(g=>[g,Math.hypot(g.u[0].x-Y[0][0],g.u[0].z-Y[0][1])*(g.gemi===e.gemi?.4:1)]).filter(q=>q[1]<ra).sort((a,b)=>a[1]-b[1]);
    for(const [g] of A){ if(n<=0) break; if(biner(g,Y,son)) n-=g.u.length; } const U=UC.filter(ucAcik).sort((a,b)=>Math.hypot(a.x-Y[0][0],a.z-Y[0][1])-Math.hypot(b.x-Y[0][0],b.z-Y[0][1])).slice(0,2); let den=0;
    while(n>0&&U.length&&den++<8&&gemide()<GMAX[clamp(KAD,0,3)]){ const g=gir(yolcuGrup(n>1&&R()<.5?2:1,e.gemi,{plan:0}),sec(U)); if(biner(g,Y,son)) n-=g.u.length; else { g.u.slice().forEach(sil); break; } } }
  function biner(g,Y,son){ const p=g.u[0], r=rotaP(p,AG.yakin(Y[0][0],Y[0][1]),0); if(!r) return false; let u=0, a=[p.x,p.z]; r.concat(Y).forEach(q=>{ u+=Math.hypot(q[0]-a[0],q[1]-a[1]); a=q; }); const k=u/Math.max(.1,g.hiz)/Math.max(.5,son-SAAT); if(k>1.4) return false; birak(g); g.binis=true; g.gemi=g.gemi||"gemi"; g.plan=0;
    g.u.forEach((q,i)=>{ const on=q.is.filter(f=>f.kapidan&&!f.b); q.hizK=clamp(k*1.12,1,1.45); q.is=q.gor?[]:q.is.slice(0,2); if(q.otur) q.is.push(IS.kalk()); q.is.push(IS.git(()=>sonKirp(rotaP(q,AG.yakin(Y[0][0],Y[0][1]),0)||[],Y[0][0],Y[0][1]).concat([Y[0]]),{akar:true}),IS.git(Y.slice(1),{akar:true,en:.1}),IS.yap(sil)); void on; }); return true; }
  const DNZ=CENV&&CENV.deniz; if(DNZ&&DNZ.on&&!RM){ DNZ.on("indi",e=>{ try{ indir(e); }catch(x){ console.warn("yolcu iniş",x); } }); DNZ.on("biniyor",e=>{ try{ bindir(e); }catch(x){ console.warn("yolcu biniş",x); } }); }

  /* ---------------- hastalar: yalnız okunur ---------------- */
  /* Kalabalık onları engel sayar; kaldırımda sahneden çıkan hastayı aynı görünüşte biri devralır, yol ucuna kadar yürür. */
  const WS=C.walkers||[], WD=new Map(), REF=[], refSinir=()=>mob?1:2;
  const icBos=(x,z)=>{ const a=Math.floor(x), b=Math.floor(z); return a<0||b<0||a>=W||b>=D||C.walk(a,b); }, ODA=(x,z)=>{ const r=C.inRoom(Math.floor(x),Math.floor(z)); return r&&r.id!=="reception"?r:null; }, yerY=(x,z)=>C.inRoom(Math.floor(x),Math.floor(z))?.135:.045;
  function hastaTik(dt){ for(let i=0;i<WS.length;i++){ const w=WS[i], q=w.g.position, a=w.active&&w.g.visible; let d=WD.get(w); if(!d){ d={a:false,x:0,z:0,y:0,yon:0,vx:0,vz:0,r:.24,v:false,arac:false}; WD.set(w,d); ENG.push(d); }
      if(a){ const ilk=!d.a, k=1/Math.max(dt,.001); d.vx=ilk?0:(q.x-d.x)*k; d.vz=ilk?0:(q.z-d.z)*k; d.x=q.x; d.z=q.z; d.y=q.y; d.yon=w.g.rotation.y; d.arac=!!w.arac; d.v=true; if(ilk&&!RM) hastaGeldi(w,d); } else if(d.a){ d.v=false; if(!RM) hastaGitti(w,d); } d.a=a; } }
  function hastaGeldi(w,d){ const k=w.type&&w.type.k; if(w.foreign||k!=="cocuk"&&k!=="yasli"||REF.length>=refSinir()||k==="yasli"&&R()<.25) return;
    const p=kisi({duz:true}); Object.assign(p,{kadro:true,ref:w,yasli:k==="yasli",yuA:k==="yasli"?"yuruKol":"yuru",hiz:1.6,rs:"",dr:0,kapi:null,kol:null,otK:0,pt:0}); if(R()<.4) p.pas|=bit("torba"); REF.push(p); const h=refHedef(p,w,d); p.x=h.x; p.z=h.z; p.y=yerY(p.x,p.z); p.yon=h.yaw; if(h.kol){ p.kol=h.kol; p.otK=1; poz(p,"otur",0); } }
  function hastaGitti(w,d){ const i=REF.findIndex(p=>p.ref===w), p=i>=0?REF[i]:null, kal=d.z>D+1.6&&d.z<D+3&&d.y<.3&&!d.arac, L=[];
    if(kal){ const sp=C.specFor(w.tour?"tourist":"patient",w.seed), h=kisi({sp,boy:(sp.h||1)*((w.type&&w.type.scale)||1),sade:true,duz:true}); h.x=d.x; h.y=d.y; h.z=d.z; h.yon=d.yon; h.v=1; h.m=1; h.hiz=1.4; L.push(h); }
    if(p){ REF.splice(i,1); p.ref=null; p.kadro=false; p.yol=null; p.yuruyor=false; if(kal||d.z<D&&d.z>0&&!d.arac&&p.z>D) L.push(p); else sil(p); } if(L.length) grup(L,{plan:0,devir:true}); }

  /* ---------------- refakatçi ---------------- */
  /* Çocuk hastanın yanında yetişkin, yaşlı hastanın kolunda biri. Beklerken yanında durur ya da boşsa yanındaki koltuğa oturur (koltuk ayırtılmaz, biri gelirse kalkar), tedavide kapının yanında bekler. */
  function kapiYeri(o){ const nx=o.ox-o.x, nz=o.oy-o.y, ox=o.ox+.5, oz=o.oy+.5; for(const [a,b] of [[.95,-.1],[-.95,-.1],[1.0,.6],[-1.0,.6],[1.7,0],[-1.7,0],[0,1.4]]){ const x=ox-nz*a+nx*b, z=oz+nx*a+nz*b; if(icBos(x,z)&&!C.inRoom(Math.floor(x),Math.floor(z))&&(!GEC||GEC.net(x,z)>=.24)&&!REF.some(r=>r.kapi&&Math.hypot(r.kapi.x-x,r.kapi.z-z)<.7)) return {x,z,yaw:Math.atan2(nx,nz)}; } return {x:ox+nx*.8,z:oz+nz*.8,yaw:Math.atan2(nx,nz)}; }
  const bosKoltuk=(p,w)=>{ const S=w.seat; let en=null, eb=1.35; for(const q of C.seats||[]){ if(q===S||q.busy||q.kid||p.kolYok===q||REF.some(r=>r!==p&&r.kol===q)) continue; const u=Math.hypot(q.x-S.x,q.z-S.z); if(u<eb){ eb=u; en=q; } } return en; };
  /* hastanın durumuna göre nerede durulacağı */
  function refHedef(p,w,d){ const st=w.st, dk=st&&st.door, oda=ODA(d.x,d.z), f=[Math.sin(d.yon),Math.cos(d.yon)], sol=[Math.cos(d.yon),-Math.sin(d.yon)]; let rs="izle";
    if(oda||dk&&w.path&&st.type!=="desk"&&Math.hypot(d.x-dk.ox-.5,d.z-dk.oy-.5)<1.3) rs="kapi"; else if(!w.path) rs=w.seat&&w.pz==="sit"?"otur":"yan";
    if(rs!==p.rs){ p.rs=rs; p.rt=0; p.yer=null; if(rs==="kapi") p.kapi=dk?kapiYeri(dk):oda&&C.DOORS(oda)[0]?kapiYeri(C.DOORS(oda)[0]):{x:p.x,z:p.z,yaw:p.yon}; else p.kapi=null; if(rs!=="otur") p.kol=null; }
    if(rs==="kapi") return p.kapi;
    if(rs==="otur"){ if(p.kol&&p.kol.busy){ p.kolYok=p.kol; p.kol=null; } if(!p.kol&&p.otK<=0) p.kol=bosKoltuk(p,w); if(p.kol){ const k=p.kol, y=k.rot||0; return {x:k.x+Math.sin(y)*.36,z:k.z+Math.cos(y)*.36,yaw:y,kol:k}; } }
    if(rs!=="izle"){ if(!p.yer){ const S=[[.52,-.02],[-.52,-.02],[.5,.45],[-.5,.45],[0,-.62],[.75,-.3],[-.75,-.3]].map(([a,b])=>({x:d.x+sol[0]*a+f[0]*b,z:d.z+sol[1]*a+f[1]*b,a})).find(q=>icBos(q.x,q.z)&&!ODA(q.x,q.z)&&(!GEC||GEC.net(q.x,q.z)>=.2&&GEC.bos(q.x,q.z,.44,[p,w.g]))&&!(C.seats||[]).some(s=>Math.hypot(s.x-q.x,s.z-q.z)<.4))||(()=>{ const y=GEC&&GEC.yer(d.x+f[0]*.7,d.z+f[1]*.7,{ben:p,ara:.5,r:.22,en:2.6,olur:(x,z)=>icBos(x,z)&&!ODA(x,z)}); return y?{x:y[0],z:y[1],a:0}:{x:d.x+f[0]*.7,z:d.z+f[1]*.7,a:0}; })(); p.yer={x:S.x,z:S.z,yaw:rs==="otur"?Math.atan2(d.x+f[0]*.3-S.x,d.z+f[1]*.3-S.z):d.yon-Math.sign(S.a||0)*.35}; } return p.yer; }
    const of=p.yasli?.35:.42, x=d.x+sol[0]*of, z=d.z+sol[1]*of; p.dr+=((icBos(x,z)&&!ODA(x,z)?0:1)-p.dr)*.12; const k=1-p.dr, g=.03+.5*p.dr; return {x:d.x+sol[0]*of*k-f[0]*g,z:d.z+sol[1]*of*k-f[1]*g,yaw:d.yon,akar:true}; }
  function refTik(p,dt){ const w=p.ref, d=WD.get(w); if(!d||!d.a) return; const h=refHedef(p,w,d), yak=(k,y)=>{ p.yon+=sar(y-p.yon)*yaklas(k,dt); }; p.pt-=dt;
    /* oturma ve kalkma */
    if(h.kol&&p.otK<1&&(p.otK>0||Math.hypot(h.x-p.x,h.z-p.z)<.14)&&!p.yol){ if(p.otK<=0){ p.ox=p.x; p.oz=p.z; poz(p,sec(["otur","oturTel","oturOku"]),.6); p.pt=7+R()*6; } p.otK=Math.min(1,p.otK+dt/.6); }
    if(!h.kol&&p.otK>0){ if(p.otK===1){ poz(p,"dur",.55); p.ox=p.sk.x+Math.sin(p.sk.rot||0)*.36; p.oz=p.sk.z+Math.cos(p.sk.rot||0)*.36; } p.otK=Math.max(0,p.otK-dt/.55); }
    if(p.otK>0){ const s=p.sk=h.kol||p.sk, k=sst(0,1,p.otK); p.x=lerp(p.ox==null?s.x:p.ox,s.x,k); p.z=lerp(p.oz==null?s.z:p.oz,s.z,k); p.y=yerY(s.x,s.z)-.01+.42*(1-(window.TEPSI_KBOY||1))*k; p.yuruyor=false; yak(9,s.rot||0); if(p.pt<=0&&p.otK===1){ p.pt=7+R()*7; poz(p,sec(["otur","oturTel","oturOku","oturKonus"]),.6); } return; }
    const u=Math.hypot(h.x-p.x,h.z-p.z);
    /* uzaktaysa yürünen kutucuklardan gider */
    if(p.yol&&(p.yolT-=dt)<=0&&Math.hypot(p.yolX-h.x,p.yolZ-h.z)>1.4) p.yol=null; if(p.yol&&u<.9&&h.akar) p.yol=null;
    if(!p.yol&&u>2.1){ const a=[clamp(Math.floor(p.x),0,W-1),clamp(Math.floor(p.z),0,D)], b=[clamp(Math.floor(h.x),0,W-1),clamp(Math.floor(h.z),0,D)]; let L=[]; if(p.z<D+.9&&h.z<D+.9){ try{ L=C.tp(a,b)||[]; if(GEC&&GEC.hazir) L=GEC.rota([[p.x,p.z]].concat(L.slice(1,-1),[[h.x,h.z]]),{r:.22}); }catch(e){} } p.yol=yolYap([[p.x,p.z,p.y]].concat(L.slice(1,-1).map(q=>[q[0],q[1],yerY(q[0],q[1]),.12]),[[h.x,h.z,yerY(h.x,h.z),.12]])); p.s=0; p.yi=0; p.lat=0; p.dur=true; p.en_=.12; p.ev=0; p.yolT=.9; p.yolX=h.x; p.yolZ=h.z; }
    p.hizK=u>1.6?1.5:1.15; if(p.yol){ p.yuruyor=true; p.yuA=u>3?"yuru":p.yuA; if(yurut(p,dt)) p.yol=null; return; }
    /* yanında: hastanın hızına uyar */
    const hv=h.akar?Math.hypot(d.vx,d.vz):0, dx=h.x-p.x, dz=h.z-p.z, hiz=u<.025&&hv<.05?0:Math.min(2.3,hv*.92+u*2.6); p.v+=clamp(hiz-p.v,-6*dt,4*dt); const k=Math.min(1,p.v*dt/Math.max(u,1e-4)), ax=dx*k, az=dz*k; p.x+=ax; p.z+=az; if(GEC){ const q=GEC.disari(p.x,p.z,.2); p.x=q[0]; p.z=q[1]; } p.y+=(yerY(p.x,p.z)-p.y)*yaklas(8,dt); const yr=Math.hypot(ax,az); p.vx=ax/dt; p.vz=az/dt; p.yuruyor=p.v>.12; p.yk=yuruAd(p); adimla(p,yr);
    p.yuA=p.v>1.22?"kos":p.yasli&&p.dr<.4&&u<.5?"yuruKol":"yuru"; if(p.yuruyor) yak(9,u<.5&&h.akar?h.yaw:Math.atan2(dx,dz)); else { yak(6,h.yaw); if(p.pt<=0){ p.pt=5+R()*7; poz(p,sec(p.rs==="kapi"?["bak","telefon","elBelde","dur"]:["dur","bak"]),.6); } } }

  /* ---------------- parçalar: simit arabası, kova, tabure ---------------- */
  const SB=new GX.Kalem(!!(C.CEV&&C.CEV.kis)&&!kiyi), glo=k=>gm(k,()=>null), KIR="#d8433a", KREM="#fff4dc", ALTIN="#f0b43a", AHS="#c98b52", KOYU="#2f3c49"; void glo; let sbDolu=false;
  /* üç tekerli camlı simit arabası: ön yüz yerel +z, satıcı +x ucunda durur */
  function arabaYap(x,z,a){ const K=SB, tor=(k,s,w)=>gm(["tor",k,s,w].join(),()=>new T.TorusGeometry(1,k,s,w)), kr=(c,r,x,y,z,o)=>K.ciz(kureG(8,6),c,[x,y,z],typeof r==="number"?[r,r,r]:r,null,o), si=(c,r,h,x,y,z,w,rt,o)=>K.ciz(gm("si"+w,()=>new T.CylinderGeometry(1,1,1,w)),c,[x,y+h/2,z],[r,h,r],rt,o); sbDolu=true; K.yer(x,.02,z,a); const kar0=K.kar; K.kar=false;
    /* tekerler: iki büyük arkada, bir küçük önde */
    [[-.42,.225,.39],[-.42,.225,-.39],[.66,.19,0]].forEach(([u,r,v])=>{ K.ciz(tor(.13,5,16),"#8a4a2a",[u,r+.015,v],[r,r,r*.8]); K.ciz(tor(.05,3,14),ALTIN,[u,r+.015,v],[r*.86,r*.86,r]); [0,1,2].forEach(i=>K.kutu("#a9633a",r*1.8,.026,.026,u,r+.002,v,[0,0,i*PI/3+.3])); kr(ALTIN,[.05,.05,.045],u,r+.015,v,{pur:.35,met:.3}); });
    /* gövde, altın kuşaklar, çiçek göbekler */
    K.yumusak(KIR,1.42,.48,.66,0,.34,0,null,{yari:.09,pur:.42}); K.yumusak(ALTIN,1.47,.045,.71,0,.345,0,null,{yari:.018,pur:.35,met:.25}); K.yumusak(ALTIN,1.47,.045,.71,0,.775,0,null,{yari:.018,pur:.35,met:.25}); K.yumusak(AHS,1.54,.06,.78,0,.815,0,null,{yari:.022}); K.yumusak(KREM,1.18,.285,.02,0,.435,.328,null,{yari:.008,pur:.6}); K.yumusak(KREM,1.18,.285,.02,0,.435,-.328,null,{yari:.008,pur:.6});
    /* SİMİT yazısı: kabartma harfler */
    const harf=(L,x0,c)=>L.forEach(([u,v,w,h,r])=>K.kutu(c,w,h,.022,x0+u,.475+v,.343,r?[0,0,r]:null,{pur:.5})), hr="#c23329", e=.034; harf([[0,.17,.125,e],[0,.085,.125,e],[0,0,.125,e],[-.046,.095,e,.09],[.046,.012,e,.09]],-.43,hr); harf([[0,0,e,.165],[0,.195,e,.034]],-.285,hr); harf([[-.068,0,e,.204],[.068,0,e,.204],[-.033,.085,.028,.125,.5],[.033,.085,.028,.125,-.5]],-.125,hr); harf([[0,0,e,.165],[0,.195,e,.034]],.045,hr); harf([[0,.17,.15,e],[0,0,e,.19]],.18,hr); K.ciz(tor(.33,5,12),"#c9772b",[.42,.577,.345],[.085,.085,.07]); [0,1,2,3,4].forEach(i=>K.kutu("#ffe3ad",.014,.014,.012,.42+Math.cos(i*1.256)*.085,.57+Math.sin(i*1.256)*.085,.368));
    /* camlı dolap: beyaz çerçeve, iki raf simit */
    [[-.70,.29],[.26,.29],[-.70,-.29],[.26,-.29]].forEach(([u,v])=>K.kutu("#ffffff",.036,.56,.036,u,.87,v,null,{pur:.4})); [[-.22,.29],[-.22,-.29]].forEach(([u,v])=>{ K.kutu("#ffffff",.99,.036,.036,u,1.40,v,null,{pur:.4}); K.kutu("#ffffff",.99,.03,.036,u,.87,v,null,{pur:.4}); }); [-.70,.26].forEach(u=>K.kutu("#ffffff",.036,.036,.6,u,1.40,0,null,{pur:.4})); K.kutu(AHS,.94,.022,.54,-.22,1.13,0); K.kutu("#dff0f6",.93,.5,.012,-.22,.89,-.275,null,{pur:.25});
    const smt=(u,y,v,d,k)=>{ K.ciz(tor(.36,5,11),k%3===0?"#d58a3c":k%3===1?"#c9772b":"#b9661f",[u,y,v],[.078,.078,.082],d); }; let n=0; for(let i=0;i<4;i++) for(let j=0;j<2;j++) for(let q=0;q<(i%2?3:2);q++) smt(-.57+i*.225,.915+q*.048,-.12+j*.24,[PI/2+.06*Math.sin(n*2.3),.05*Math.sin(n),0],n++); for(let i=0;i<6;i++) smt(-.60+i*.135,1.225,.05+.03*(i%2),[.25,1.1,0],n++); for(let i=0;i<4;i++) smt(-.52+i*.2,1.165,.2,[PI/2,0,0],n++);
    [[-.55,.16],[-.40,.08]].forEach(([u,w])=>K.kutu("#f4fbff",w*.22,.42,.008,u,.93,.312,[0,0,-.42],{pur:.15}));
    /* tente: kırmızı beyaz dilimler, dalgalı etek */
    K.kar=kar0; for(let i=0;i<8;i++){ const u=-.79+i*.2257, c=i%2?KREM:KIR; [[.27,.30],[-.27,-.30]].forEach(([v,r])=>K.kutu(c,.2257,.035,.6,u,1.705,v,[r,0,0],{pur:.6})); [.565,-.565].forEach(v=>K.ciz(kureG(6,4),c,[u,1.615,v],[.1128,.085,.022])); } K.kutu(ALTIN,1.84,.05,.09,0,1.80,0,null,{pur:.4}); [[-.70,.3],[-.70,-.3],[.68,.3],[.68,-.3]].forEach(([u,v])=>si(ALTIN,.017,.86,u,.86,v,6,null,{pur:.35,met:.25}));
    { K.kutu(ALTIN,.10,.16,.07,-.05,1.83,0,null,{pur:.4}); const by=2.17; K.ciz(tor(.34,8,18),"#c9772b",[-.05,by,0],[.225,.225,.235],null,{pur:.55}); for(let i=0;i<14;i++){ const q=i*.449, r=.225+.05*Math.sin(i*2.7), g=.072*Math.cos(i*2.7*.5); [1,-1].forEach(w=>K.kutu("#ffe9b8",.03,.018,.014,-.05+Math.cos(q)*r,by-.009+Math.sin(q)*r,w*(.072-Math.abs(g)*.12),[0,0,i],{pur:.5})); } }
    /* çay köşesi: ocak, çift demlik, ince belliler */
    K.kar=false;
    K.yumusak(KOYU,.30,.075,.34,.50,.875,-.03,null,{yari:.02}); si("#ff8a3c",.075,.012,.50,.95,-.03,8,null,{isi:["#ff7a2c",1.2]}); kr("#dfe6ea",[.118,.085,.118],.50,1.035,-.03,{pur:.25,met:.35}); K.ciz(gm("agiz",()=>new T.CylinderGeometry(.35,1,1,6)),"#dfe6ea",[.36,1.06,-.03],[.026,.12,.026],[0,0,.95],{pur:.25,met:.35}); kr(KIR,[.085,.066,.085],.50,1.165,-.03,{pur:.35}); si(ALTIN,.022,.028,.50,1.225,-.03,6); K.ciz(tor(.2,3,8),KOYU,[.625,1.06,-.03],[.05,.06,.05]); si("#cfd8de",.115,.012,.50,.876,.24,10,null,{pur:.3,met:.3}); [[-.045,.0],[.045,.02],[0,-.055]].forEach(([q,v])=>{ si("#c2541c",.021,.07,.50+q,.888,.24+v,6,null,{pur:.15}); si("#ffffff",.032,.006,.50+q,.886,.24+v,8); });
    /* itme kolu, nazar boncuğu, peçete, lamba */
    [-.26,.26].forEach(v=>si(ALTIN,.018,.36,-.88,.66,v,6,[0,0,PI/2-.18],{pur:.35,met:.25})); K.ciz(gm("si6",()=>new T.CylinderGeometry(1,1,1,6)),KOYU,[-1.055,.875,0],[.024,.62,.024],[PI/2,0,0]); [["#1f6fd0",.062,.012],["#ffffff",.042,.018],["#6cc3f0",.028,.023],["#17212b",.014,.028]].forEach(([c,r,q])=>K.ciz(gm("si10",()=>new T.CylinderGeometry(1,1,1,10)),c,[.70,1.40,.325],[r,q*2,r],[PI/2,0,0],{pur:.25})); K.yumusak("#ffffff",.16,.07,.12,-.62,.875,.20,null,{yari:.02}); [-.35,.35].forEach(u=>{ si(KOYU,.006,.10,u,1.555,0,4); kr("#fff0c4",.045,u,1.545,0,{isi:["#ffcf7a",gece?5:aksam?2.2:.5]}); }); K.yer(0,0,0,0); K.kar=kar0;
    if(gece||aksam){ const c=Math.cos(a), s=Math.sin(a), V=C.CEV; if(V&&V.hale) V.hale.push([x,1.5,z,1.5,"#ffcf7a"]); if(V&&V.leke) V.leke.push([x+s*.7,.055,z+c*.7,2.3,"#ffb84a",gece?.55:.2]); } }
  /* balıkçının yanı: kova (içinde balık), katlanır tabure, takım çantası */
  function kovaYap(x,z,i){ const K=SB, r=["#3f9bd0","#f0b43a","#e8604c"][i%3]; sbDolu=true; K.yer(x,.02,z,.5*i); K.ciz(gm("kova",()=>new T.CylinderGeometry(1,.78,1,12,1,true)),r,[0,.14,0],[.165,.28,.165],null,{pur:.45}); K.ciz(gm("kovaic",()=>{ const g=new T.CylinderGeometry(.95,.74,1,12,1,true); g.scale(-1,1,1); return g; }),r,[0,.145,0],[.16,.27,.16],null,{pur:.7}); K.ciz(gm("si12",()=>new T.CylinderGeometry(1,1,1,12)),"#8fd6ee",[0,.215,0],[.15,.01,.15],null,{pur:.12}); K.ciz(gm("ku",()=>new T.TorusGeometry(1,.07,4,14)),"#ffffff",[0,.28,0],[.166,.166,.2],[PI/2,0,0],{pur:.4}); K.ciz(gm("sap",()=>new T.TorusGeometry(1,.045,3,10,PI)),"#dfe6ea",[0,.28,0],[.165,.13,.2],[-.9,0,0],{pur:.3,met:.3});
    [[.05,.5],[-.06,-.4]].forEach(([u,q],j)=>{ K.ciz(gm("kbalik",()=>{ const g=new T.SphereGeometry(1,7,5); g.scale(.032,.11,.05); return g; }),j?"#7fb2cc":"#ff9d5c",[u,.265,.02*j],[1,1,1],[.35*q,q,q*.5],{pur:.3}); K.ciz(gm("kkuy",()=>{ const g=new T.ConeGeometry(.055,.075,4); g.scale(.3,1,1); return g; }),j?"#5d95b5":"#f07f3c",[u-q*.05,.38,.02*j],[1,1,1],[.35*q+PI,q,q*.5],{pur:.35}); }); K.yer(0,0,0,0); }
  function tabureYap(x,z,a,c){ const K=SB; K.yer(x,.02,z,a); [-.15,.15].forEach(u=>[.62,-.62].forEach(r=>K.kutu("#e9eef1",.024,.46,.024,u,.0,0,[r,0,0],{pur:.35,met:.2}))); [0,1,2,3].forEach(i=>K.yumusak(i%2?"#ffffff":c,.083,.03,.30,-.124+i*.083,.365,0,null,{yari:.012})); K.yer(0,0,0,0); }
  function cantaYap(x,z,a,c){ const K=SB; K.yer(x,.02,z,a); K.yumusak(c,.36,.17,.2,0,0,0,null,{yari:.03,pur:.45}); K.yumusak("#23303b",.37,.035,.21,0,.165,0,null,{yari:.012}); K.kutu("#f0b43a",.05,.06,.012,0,.13,.104); K.ciz(gm("sap2",()=>new T.TorusGeometry(1,.12,4,8,PI)),"#23303b",[0,.195,0],[.075,.05,.1]); K.yer(0,0,0,0); }

  /* ---------------- dokunma ---------------- */
  /* Görünmez kutular sahneye eklenmez: çizilmez, yalnız ışın sınamasına girer. Uzaktan bakılırken parmağa göre büyür. */
  const KMAL=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}), KGEO=new T.BoxGeometry(1,1,1), KUT=[];
  function kutu(w,h,d,f){ const m=new T.Mesh(KGEO,KMAL); m.matrixAutoUpdate=false; m.userData.keep=true; m.userData.courier=()=>{ if(!bitti) try{ f(); }catch(e){ console.warn("yaşam dokunma",e); } }; m.koy=(x,y,z)=>{ const u=Math.hypot(x-KZ.x,z-KZ.z,y-KZ.y), k=clamp(u/36,1,2.3); m.matrixWorld.makeScale(w*k,h*Math.min(k,1.5),d*k); m.matrixWorld.setPosition(x,y+h*Math.min(k,1.5)/2,z); }; m.sakla=()=>{ m.matrixWorld.makeScale(.01,.01,.01); m.matrixWorld.setPosition(0,-90,0); }; m.sakla(); C.pickable.push(m); KUT.push(m); return m; }
  const his=(tit,ses)=>{ const U=window.TEPSI_UI; if(!U) return; try{ if(tit&&U.titres) U.titres(tit); if(ses&&U.ses) U.ses(ses); }catch(e){} }, kamYon=p=>Math.atan2(KZ.x-p.x,KZ.z-p.z), PAT=()=>C.CEV&&C.CEV.pat;

  /* ---------------- simitçi ---------------- */
  /* Satıcı arabanın +x ucunda, önünde sıra. Müşteri kalabalıktan gelir: sıraya girer, simidini ya da çayını alır, yoluna gider. */
  function simitKur(){ let x, z, a=0; const ex=C.ent.x+.5; if(PLN&&PLN.satici&&PLN.satici.simit){ [x,z,a]=PLN.satici.simit; } else { z=D+.96; const dolu=[]; AGZ.forEach(q=>{ if(q.tur!=="k") dolu.push([q.x-1.9,q.x+1.9]); }); if(TRF&&TRF.duraklar&&TRF.duraklar.minibus) dolu.push([TRF.duraklar.minibus.x-2.4,TRF.duraklar.minibus.x+2.4]); x=[-5.0,-5.8,4.9,6.4,-8.2,8.4].map(u=>ex+u).find(u=>!dolu.some(q=>u+1.3>q[0]&&u-1.2<q[1]))||ex-5; }
    arabaYap(x,z,a); const c=Math.cos(a), s=Math.sin(a), yer=(u,v)=>[x+u*c+v*s,z-u*s+v*c], on=1, p=kisi({duz:true,sp:{h:1.0,sh:1.06,belly:.55,skin:"#e0a077",hair:{st:"short",col:"#4a3730"},mus:true,top:{t:"cardigan",c:"#d8433a",c2:"#ffffff"},pants:"#33475a",shoes:"#3e2f28",hat:{t:"cap",c:"#fff8e8",c2:"#d8433a"}}}), q=yer(1.12,-.04);
    Object.assign(p,{kadro:true,sabit:true,x:q[0],z:q[1],y:kiyi?.02:.045,yon:a,isEl:null}); poz(p,"satBekle",0,.1); SIM={p,x,z,a,yer,sira:[],t:2,st:"bekle",bal:5+R()*4,odT:0,dem:yer(.36,-.03),dar:!kiyi,yerler:kiyi?[yer(1.12,on),yer(.36,on+.42),yer(-.42,on+.5)]:[yer(1.14,.80),yer(.10,.82)],d:-1,kut:kutu(2.0,1.9,1.3,simitDokun)}; SIM.kut.koy(x,0,z); ENG.push({x,z,vx:0,vz:0,r:.62},{x:q[0],z:q[1],vx:0,vz:0,r:.24}); SIM.d=AG.yakin(SIM.yerler[1][0],SIM.yerler[1][1]); }
  /* gruptan bir kişi sıraya girer; ötekiler yanında bekler */
  const siraYer=(i,no)=>{ const q=SIM.yerler[i], c=Math.cos(SIM.a), s=Math.sin(SIM.a); if(!no) return [q[0],q[1],SIM.a+PI]; const u=SIM.dar?-.44:no===1?.46:-.40, v=SIM.dar?.04:.34; return [q[0]+u*c+v*s,q[1]-u*s+v*c,SIM.a+PI-(no===1?.45:-.45)]; };
  function simitGit(g,zor){ const n=SIM.sira.length; if(komOf(g.u[0].x,g.u[0].z)!==DG[SIM.d].kom||n>=(SIM.dar||mob&&KAD<1?2:3)||SIM.dar&&g.u.length>2||g.kuy||g.aldi&&SAAT-g.aldi<80||g.u.length>3||g.u.some(p=>p.elde||p.valiz||p.kadroR)) return false; const p0=g.u[0], u=Math.hypot(p0.x-SIM.x,p0.z-SIM.z); if(!zor&&(u>22||R()>(n?.22:.6)/(1+u/14))) return false; g.kuy=true; g.kuyI=-1; g.gorev=()=>true; SIM.sira.push(g); siraYuru(g,n); return true; }
  function siraYuru(g,i){ if(g.kuyI===i) return; const ilk=g.kuyI<0; g.kuyI=i; g.hazir=false; let say_=0; g.u.forEach((p,no)=>{ const t=R()*5; p.is=[]; if(p.otur) p.is.push(IS.kalk()); p.is.push(IS.git(()=>{ const q=siraYer(i,no), L=ilk?sonKirp(rotaP(p,SIM.d,t)||[],q[0],q[1]):[]; return L.concat([[q[0],q[1],SIM.p.y]]); }),IS.don(()=>siraYer(i,no)[2]),IS.yap(()=>{ if(++say_>=g.u.length) g.hazir=true; }),IS.oyalan(uygun(p,{L:no?["bak","dur","telefon"]:["sira"]}),1e4)); }); }
  function siraBirak(g,al){ const i=SIM.sira.indexOf(g); if(i>=0) SIM.sira.splice(i,1); g.kuy=false; g.gorev=null; g.aldi=SAAT||.01; g.u.forEach(p=>{ p.is=al?[IS.bekle(((t)=>(q,dt)=>(t+=dt)>.5+R()*.6)(0))]:[]; }); SIM.sira.forEach(siraYuru); }
  function simitTik(dt){ const S=SIM, p=S.p; S.t+=dt; S.sira.forEach((g,i)=>{ if(!g.u.length){ S.sira.splice(i,1); S.sira.forEach(siraYuru); } }); const g=S.sira[0], m=g&&g.u[0];
    if(S.st==="bekle"){ S.bal-=dt; if(S.bal<=0){ S.bal=13+R()*12; balon(p,R()<.6?"simit":"cay",2.8); } if(g&&g.hazir&&S.t>.6){ S.cay=m.yas!=="cocuk"&&R()<.35; S.st="ver"; S.t=0; S.verdi=false; poz(p,S.cay?"satCay":"satVer",.25); p.isEl=S.cay?"demlik":null; } }
    else if(S.st==="ver"){ const e=p.es; if(!S.cay) p.isEl=e>.26&&e<.72?"masa":null; const an=S.cay?.80:.60; if(!S.verdi&&m&&e>an-.12&&m.ad!=="uzan"){ m.is=[IS.al(S.cay?"cay":"simit")]; S.verdi=true; } if(e>=1){ p.isEl=null; poz(p,"satBekle",.4); if(g){ const r=g.u[1]; if(r&&R()<.6&&!r.elde&&!r.balonlu&&!r.baston) r.elde=r.yas==="cocuk"?"simit":S.cay?"simit":"cay"; siraBirak(g,true); } S.st="bekle"; S.t=0; } }
    else if(S.st==="selam"&&S.t>2.6){ S.st="bekle"; S.t=0; poz(p,"satBekle",.4); }
    /* sırayı boş bırakma: yakındaki bir grubu çağırır */
    if((S.ara=(S.ara||0)-dt)<=0){ S.ara=1.2+R()*1.6; const n=S.sira.length; if(n<(gece?1:2)&&(!n||R()<.4)){ const A=GRUP.filter(q=>!q.binis&&!q.kuy&&!q.devir&&!(q.aldi&&SAAT-q.aldi<80)&&q.u.length<4&&q.u.every(r=>r.gor&&!r.elde&&!r.valiz&&!r.kadroR&&!r.selam)&&komOf(q.u[0].x,q.u[0].z)===DG[S.d].kom).map(q=>[q,Math.hypot(q.u[0].x-S.x,q.u[0].z-S.z)*(q.u[0].yuruyor?1.3:1)]).filter(q=>q[1]<24).sort((a,b)=>a[1]-b[1])[0]; if(A){ birak(A[0]); simitGit(A[0],true); } } } }
  function simitDokun(){ const p=SIM.p; his("hafif","coin"); balon(p,sec(["simit","cay"]),2.4); if(!RM&&SIM.st==="bekle"&&!(SIM.sira[0]&&SIM.sira[0].hazir)){ SIM.st="selam"; SIM.t=0; poz(p,"el",.3); } odul(SIM,1,p.x,p.y+1.6,p.z); }

  /* ---------------- balıkçılar ---------------- */
  /* Kıyıya dik durur; misina oltanın ucundan mantara iner. At, bekle, çek; bazen balık çıkar, kovaya düşer. */
  const BALIK=[], SUY=(PLN&&PLN.suY!=null?PLN.suY:-.82)+.02;
  const TARIF=[{h:.99,sh:1.05,belly:.7,skin:"#d9966b",hair:{st:"short",col:"#d9d9d9"},mus:true,glasses:false,top:{t:"hoodie",c:"#2f6f9f",c2:"#ffd166"},pants:"#4a5a48",shoes:"#3a4a3c",hat:{t:"cap",c:"#3c5a46",c2:"#2c4535"}},{h:1.03,sh:1.0,belly:.3,skin:"#eab08a",hair:{st:"wavy",col:"#4a3426"},beard:true,top:{t:"tee",c:"#f0b43a",c2:"#ffffff"},pants:"#5a6f86",shoes:"#6d4c3a",hat:{t:"sun",c:"#f3e3b8",c2:"#2f8fd0"}},{h:.97,sh:.92,belly:.35,skin:"#c98f6b",hair:{st:"pony",col:"#2f2633"},top:{t:"blouse",c:"#3aa787",c2:"#ffffff"},pants:"#3d4b63",shoes:"#ff7360",hat:{t:"sun",c:"#fff6e0",c2:"#e8604c"}}];
  function balikciKur(){ if(!PLN||!PLN.balikci) return; const n=Math.min(PLN.balikci.length,[1,2,3,3][clamp(KAD,0,3)]); [1,2,0].filter(i=>PLN.balikci[i]).slice(0,n).forEach(i=>{ const q=PLN.balikci[i], x=q[0], z=q[1]; kovaYap(x+.56,z+.42,i); if(i!==1) tabureYap(x-.78,z+.62,.35-i*.2,["#2f8fd0","#e8604c","#3aa787"][i%3]); if(i!==2) cantaYap(x+.98,z+.86,-.4,["#3c7a5a","#d8433a"][i%2]);
      const p=kisi({duz:true,sp:TARIF[i%3]}); Object.assign(p,{kadro:true,sabit:true,x,y:.03,z:z-.02,yon:PI,isEl:"olta",isEl2:null}); poz(p,"oltaBekle",0,R()); const b={p,no:i,x,z,st:"bekle",t:R()*6,sure:6+R()*9,mx:x+(R()-.5)*.5,mz:z-2.3-R()*.5,my:SUY,ux:x,uy:1.6,uz:z-1.4,kova:[x+.56,.26,z+.42],odT:0,vur:0,bal:null,kut:null}; b.kut=kutu(1.1,1.7,1.1,()=>balikDokun(b)); b.kut.koy(x,0,z); BALIK.push(b); ENG.push({x,z,vx:0,vz:0,r:.26},{x:x+.56,z:z+.42,vx:0,vz:0,r:.16}); }); }
  /* oltanın ucu: klip satırlarından okunur, dünyaya çevrilir */
  function oltaUcu(b){ const p=b.p, L=OLU[p.ad]; if(!L) return; const n=L.length/3, tek=p.kl[1]<0, e=tek?clamp(p.es,0,1)*(n-1):(p.es%1)*n, i=Math.min(n-1,Math.floor(e)), j=tek?Math.min(n-1,i+1):(i+1)%n, f=e-i, gx=p.boy*p.en, x=lerp(L[i*3],L[j*3],f)*gx, y=lerp(L[i*3+1],L[j*3+1],f)*p.boy, z=lerp(L[i*3+2],L[j*3+2],f)*gx, c=Math.cos(p.yon), s=Math.sin(p.yon), k=p.gc<1?.25:1; b.ux+=(p.x+x*c+z*s-b.ux)*k; b.uy+=(p.y+y-b.uy)*k; b.uz+=(p.z-x*s+z*c-b.uz)*k; }
  const sicrat=(x,z,n)=>{ const q=PAT(); if(q) q.at("toz",x,SUY+.04,z,{n:(n||7)+3,renk:["#eafcff","#ffffff","#bfeefa"],boy:.055,guc:.62,omur:.42,yay:.16}); };
  function balikciTik(b,dt){ const p=b.p; b.t+=dt; oltaUcu(b); p.isEl2=b.st==="tut"&&p.es>.07&&p.es<.84?"balikEl":null; const sal=.02*Math.sin(SAAT*2.1+b.no*2);
    if(b.st==="bekle"){ if(b.vur>0){ b.vur-=dt; b.my=SUY-.10*Math.abs(Math.sin(b.vur*11)); if(b.vur<=0){ b.st="cek"; b.t=0; b.sure=1.7+R()*.9; b.x0=b.mx; b.z0=b.mz; poz(p,"oltaCek",.22); sicrat(b.mx,b.mz,9); } } else { b.my=SUY+sal; if(b.t>b.sure){ b.vur=.95; b.tut=b.zorla||R()<.62; b.zorla=false; balon(p,"unlem",1.3); sicrat(b.mx,b.mz,5); } } }
    else if(b.st==="cek"){ const k=clamp(b.t/b.sure,0,1), kk=k*k*(3-2*k); b.mx=lerp(b.x0,b.x+.1*Math.sin(b.t*7),kk*.8); b.mz=lerp(b.z0,b.z-1.15,kk); b.my=k<.8?SUY-.04-.05*Math.abs(Math.sin(b.t*9)):lerp(SUY,.62,(k-.8)/.2); if(k<.8&&R()<dt*5) sicrat(b.mx,b.mz,3); if(k>=1){ if(b.tut){ b.st="tut"; b.t=0; b.atti=false; poz(p,"balikTut",.25); if(C.kutla) C.kutla("yildiz",p.x,1.5,p.z-.1,.45); if(b.dokun){ b.dokun=false; kalpler(p.x,1.6,p.z,.7); } } else balikAt(b); } }
    else if(b.st==="tut"){ if(!b.atti&&p.es>.84){ b.atti=true; const c=Math.cos(p.yon), s=Math.sin(p.yon), x=.2*p.boy, z=.27*p.boy; b.bal={t:0,a:[p.x+x*c+z*s,1.0*p.boy,p.z-x*s+z*c]}; } if(p.es>=1) balikAt(b); }
    else if(b.st==="at"){ const e=p.es; if(e<.5){ b.mx+=(b.ux+.03*Math.sin(SAAT*5)-b.mx)*yaklas(16,dt); b.mz+=(b.uz-b.mz)*yaklas(16,dt); b.my=b.uy-.34; b.a0=null; } else { if(!b.a0) b.a0=[b.mx,b.my,b.mz]; const k=clamp((e-.5)/.24,0,1); b.mx=lerp(b.a0[0],b.hx,k); b.mz=lerp(b.a0[2],b.hz,k); b.my=lerp(b.a0[1],SUY,k)+.75*Math.sin(PI*k)*(1-k*.35); if(k>=1&&!b.dus){ b.dus=true; sicrat(b.mx,b.mz,8); } } if(e>=1){ b.st="bekle"; b.t=0; b.sure=9+R()*14; poz(p,"oltaBekle",.5); } }
    if(b.bal){ b.bal.t+=dt/.55; if(b.bal.t>=1){ b.bal=null; sicratKova(b); } } }
  const sicratKova=b=>{ const q=PAT(); if(q) q.at("toz",b.kova[0],b.kova[1]+.1,b.kova[2],{n:8,renk:["#cfeefa","#ffffff"],boy:.05,guc:.45,omur:.4,yay:.12}); KEDI.forEach(k=>{ if(Math.hypot(k.x-b.kova[0],k.z-b.kova[2])<2.2&&k.st!=="uyu") balon(k,"balik",2.4); }); };
  function balikAt(b){ b.st="at"; b.t=0; b.dus=false; b.hx=b.x+(R()-.5)*.8; b.hz=b.z-2.1-R()*.8; poz(b.p,"oltaAt",.35); }
  function balikDokun(b){ his("hafif",b.st==="bekle"&&!RM?"damla":null); balon(b.p,"balik",2.2); if(!RM&&b.st==="bekle"&&!(b.vur>0)){ b.zorla=true; b.dokun=true; b.t=1e3; } odul(b,1,b.x,1.7,b.z); }

  /* ---------------- kediler ---------------- */
  /* Uyur, gerinir, yalanır, balıkçının kovasını bekler, arada martı kovalar. Dokununca mırıldanıp sürtünür. */
  const KEDI=[], KEDT=[{L:["#f0994a","#fff6e8","#c9662a","#3b3539","#8ccf52","#3f8fd8"],m:1<<KP.cizgi|1<<KP.beyaz|1<<KP.tasma},{L:["#fff7ea","#ffffff","#ef9a45","#3b3539","#5fb8e8","#e4483f"],m:1<<KP.leke},{L:["#343a47","#ffffff","#20242e","#20242e","#f7c93f","#e4483f"],m:1<<KP.beyaz|1<<KP.tasma},{L:["#95a2b0","#f2f5f8","#6b7685","#6b7685","#f5b83a","#2fa39a"],m:1<<KP.cizgi|1<<KP.beyaz}];
  const KYER=[], kedKlip={uyu:"kUyu",otur:"kOtur",yalan:"kYalan",bekle:"kBekle"};
  function kediKur(){ const ek=(x,z,yon,tur)=>KYER.push({x,z,yon,tur,kim:null});
    if(PLN){ (PLN.kedi||[]).forEach((q,i)=>ek(q[0],q[1],[.9,-.5,.4][i%3],"uyku")); BALIK.forEach(b=>ek(b.kova[0]+.44,b.kova[2]+.28,Math.atan2(-.44,-.28),"balik")); }
    else { const L=DK.filter(d=>d.tur==="sohbet").slice(0,5); L.forEach((d,i)=>ek(d.x+Math.cos(d.yaw)*.75,d.z-Math.sin(d.yaw)*.75,d.yaw+.5*(i%2?1:-1),"uyku")); ek(C.ent.x+3.05,D+1.15,.5,"otur"); }
    if(SIM){ const q=SIM.yer(-1.5,.3); ek(q[0],q[1],SIM.a+.9,"simit"); }
    if(SIM) KYER.forEach(y=>{ SIM.yerler.forEach(q=>{ if(Math.hypot(y.x-q[0],y.z-q[1])<1.1){ const u=SIM.yer(2.35,.35); y.x=u[0]; y.z=u[1]; } }); });
    if(!KYER.length) return; const n=Math.min(KYER.length,kiyi?(KAD<1?2:KAD<2?3:4):2); for(let i=0;i<n;i++){ const t=KEDT[i%KEDT.length], sat=CZ.satir(); CZ.renk(sat,t.L); const y=KYER.filter(q=>!q.kim)[i===1&&BALIK.length?KYER.filter(q=>!q.kim).findIndex(q=>q.tur==="balik"):0]||KYER[0], k={sat,mas:t.m,x:y.x,y:.02,z:y.z,yon:y.yon,boy:1.22+.08*(i%2),kl:Kn.kOtur,ad:"kOtur",es:R(),k0:Kn.kOtur,ad0:"kOtur",e0:0,gc:1,gs:.4,m:0,ey:R(),v:0,vx:0,vz:0,r:.13,goz:1,st:"otur",t:3+R()*8,yer:y,yol:null,odT:0,kos:false,kut:null}; y.kim=k; k.kut=kutu(.75,.7,.75,()=>kediSev(k)); KEDI.push(k); ENG.push(k); kediHal(k,y.tur==="uyku"?"uyu":y.tur==="balik"?"bekle":"otur",0); } }
  function kediHal(k,st,gs){ k.st=st; k.t=st==="uyu"?22+R()*30:st==="yalan"?4+R()*5:st==="bekle"?10+R()*14:6+R()*9; poz(k,kedKlip[st]||"kOtur",gs==null?.7:gs); }
  function kediGit(k,x,z,kos){ const t=R()*6, u=Math.hypot(x-k.x,z-k.z), L=u<2.6?[]:sonKirp(duzRota(yak(k.x,k.z),yak(x,z),k.x,k.z,t)||[],x,z); k.yol=yolYap([[k.x,k.z,k.y]].concat(L.map(q=>[q[0]+(R()-.5)*.3,q[1]+(R()-.5)*.2,q[2]]),[[x,z,.02]])); k.s=0; k.yi=0; k.kos=!!kos; k.st="git"; poz(k,"kBekle",.3); }
  function kediSec(k){ const r=R(); if(k.st==="uyu"){ k.st="gerin"; k.t=9; poz(k,"kGerin",.5); return; } if(k.st==="gerin"||k.st==="miril"||k.st==="git"&&r<.4){ kediHal(k,r<.5?"yalan":"otur"); return; }
    if(k.st!=="git"&&r<.45){ const L=KYER.filter(q=>!q.kim); if(L.length){ const y=sec(L); if(k.yer) k.yer.kim=null; k.yer=y; y.kim=k; kediGit(k,y.x,y.z); return; } }
    if(k.yer&&k.yer.tur==="balik"&&r<.8){ kediHal(k,"bekle"); return; } kediHal(k,r<.62||gece?"uyu":r<.82?"yalan":"otur"); }
  function kediTik(k,dt){ k.t-=dt; k.goz=k.st==="uyu"&&k.gc>.5?.05:k.st==="miril"||k.st==="gerin"?.16:1;
    if(k.yol){ const Y=k.yol, kal=Y.L-k.s, hd=Math.min((k.kos?2.3:.46)*k.boy,Math.sqrt(3*Math.max(0,kal))+.05); k.v+=clamp(hd-k.v,-6*dt,(k.kos?5:1.6)*dt); k.s=Math.min(Y.L,k.s+k.v*dt); while(k.yi<Y.n-2&&Y.S[k.yi+1]<k.s) k.yi++; const i=k.yi, t=clamp((k.s-Y.S[i])/(Y.S[i+1]-Y.S[i]||1e-4),0,1), x=lerp(Y.X[i],Y.X[i+1],t), z=lerp(Y.Z[i],Y.Z[i+1],t), ax=x-k.x, az=z-k.z, u=Math.hypot(ax,az); k.x=x; k.z=z; k.y=lerp(Y.Y[i],Y.Y[i+1],t); k.vx=ax/dt; k.vz=az/dt; k.yk=k.kos?"kKos":"kYuru"; k.ey+=u/(Kn[k.yk][3]*k.boy); if(u>1e-4) k.yon+=sar(Math.atan2(ax,az)-k.yon)*yaklas(k.kos?11:7,dt);
      if(k.kovala&&(k.kovala.st!=="dur"||kal<1.1)){ k.kovala=null; k.yol=null; kediHal(k,"bekle",.35); k.t=5; } else if(kal<.02){ k.yol=null; const y=k.yer; if(y&&Math.hypot(y.x-k.x,y.z-k.z)<.4) k.donY=y.yon; kediHal(k,y&&y.tur==="balik"?"bekle":y&&y.tur==="uyku"&&R()<.5?"yalan":"otur",.45); } }
    else { k.v=Math.max(0,k.v-dt*3); k.vx=k.vz=0; if(k.donY!=null){ const d=sar(k.donY-k.yon); k.yon+=d*yaklas(4,dt); if(Math.abs(d)<.05) k.donY=null; } if(k.st==="gerin"&&k.es>=1) k.t=0; if(k.t<=0) kediSec(k); else if(k.st==="uyu"&&k.zz>0&&(k.zz-=dt)<=0){ balon(k,"zzz",3); k.zz=0; } else if(k.st==="uyu"&&!k.zz) k.zz=9+R()*16; }
    const m=sst(.02,k.kos?.6:.22,k.v); k.m+=(m-k.m)*yaklas(12,dt); pozTik(k,dt); k.kut.koy(k.x,k.y,k.z); }
  function kediSev(k){ his("hafif","kalpler"); balon(k,"kalp",2.6); kalpler(k.x,k.y+.62,k.z,1.1); if(!RM){ k.yol=null; k.kovala=null; k.v=0; k.st="miril"; k.t=4.6; k.donY=kamYon(k); poz(k,"kMiril",.35); } odul(k,.8,k.x,k.y+.75,k.z); }

  /* ---------------- martılar ---------------- */
  /* Rıhtım babalarında durur (CENV.baba: [[x,y,z],...]; yoksa bordür taşında). Biri yaklaşınca havalanır, denizin üstünde döner, boş bir babaya konar. */
  const MARTI=[], TUN=[]; const Me=new T.Euler(0,0,0,"YXZ"), Mv=new T.Vector3();
  function martiKur(){ if(!PLN) return; const L=CENV.baba&&CENV.baba.length?CENV.baba:null; if(L) L.forEach(q=>TUN.push({x:q[0],y:q[1],z:q[2],kim:null})); else for(let x=PLN.kordon.x0+2;x<PLN.kordon.x1-1;x+=2.9){ if(Math.abs(x-PLN.px)<2.3||Math.abs(x-PLN.yanas.feribot.x)<2.4) continue; TUN.push({x,y:.05,z:-6.86,kim:null}); }
    for(let i=TUN.length-1;i>=0;i--) if(BALIK.some(b=>Math.abs(b.x-TUN[i].x)<1.15)) TUN.splice(i,1); if(!TUN.length) return; const orta=PLN.gx-3, A=TUN.slice().sort((a,b)=>Math.abs(a.x-orta)-Math.abs(b.x-orta)), n=Math.min(TUN.length,gece?1:[2,3,4,6][clamp(KAD,0,3)]); for(let i=0;i<n;i++){ const t=A[(i*2)%A.length].kim?A.find(q=>!q.kim):A[(i*2)%A.length]; if(!t) break; const m={sat:0,mas:0,x:t.x,y:t.y,z:t.z,yon:PI+(R()-.5)*1.6,boy:1.15+.1*(i%2),kl:Kn.mDur,ad:"mDur",es:R(),k0:Kn.mDur,ad0:"mDur",e0:0,gc:1,gs:.3,st:"dur",t:14+R()*30,tu:t,egY:0,egP:0,sz:0,M:new T.Matrix4(),kut:null}; t.kim=m; m.kut=kutu(.7,.75,.7,()=>{ if(m.st==="dur"&&!RM){ his("hafif","savur"); martiKalk(m); } }); m.kut.koy(m.x,m.y,m.z); MARTI.push(m); martiYaz(m); } }
  const martiYaz=m=>{ Me.set(m.egP,m.yon,m.egY); Q4.setFromEuler(Me); m.M.compose(V3.set(m.x,m.y,m.z),Q4,S3.set(m.boy,m.boy,m.boy)); };
  function martiKalk(m,sx){ const L=TUN.filter(t=>!t.kim&&t!==m.tu&&!KISI.some(p=>Math.hypot(p.x-t.x,p.z-t.z)<1.4)), h=L.length?sec(L):m.tu, y=R()<.5?1:-1, cx=clamp(m.x+y*(3+R()*4),PLN.kordon.x0,PLN.kordon.x1), cz=-12.5-R()*3.5, r=2.4+R()*1.8, yk=3+R()*2, P=[new T.Vector3(m.x,m.y,m.z),new T.Vector3(m.x+y*.5,m.y+.75,m.z-1.0)], n=6+Math.floor(R()*5), a0=Math.atan2(m.z-cz,m.x-cx); for(let i=1;i<=n;i++){ const a=a0-y*i*.72; P.push(new T.Vector3(cx+Math.cos(a)*r*(1+.12*Math.sin(i*2)),m.y+lerp(1.4,yk,Math.min(1,i/3)),cz+Math.sin(a)*r)); } P.push(new T.Vector3(h.x+(h.x>cx?-1.2:1.2),h.y+1.35,h.z-2.3),new T.Vector3(h.x,h.y+.35,h.z-.7),new T.Vector3(h.x,h.y,h.z)); void sx;
    const c=new T.CatmullRomCurve3(P,false,"centripetal"); m.L=c.getLength(); m.N=Math.round(m.L*4); m.p=c.getSpacedPoints(m.N); m.s=0; m.v=1.2; if(m.tu) m.tu.kim=null; m.tu=h; h.kim=m; m.st="uc"; m.sz=0; poz(m,"mUc",.14); m.kut.sakla(); }
  function martiTik(m,dt){ if(m.st==="dur"){ m.t-=dt; let kork=m.t<=0; for(let i=0;!kork&&i<KISI.length;i++){ const p=KISI[i]; if(p.v>.2&&p.gor&&Math.abs(p.x-m.x)<1.15&&Math.abs(p.z-m.z)<1.15) kork=true; } if(kork){ m.t=20+R()*40; martiKalk(m); } else pozTik(m,dt); return; }
    const kal=m.L-m.s; m.v+=(clamp(Math.min(3.6,Math.sqrt(5*Math.max(0,kal))+.25),.3,3.6)-m.v)*yaklas(2.4,dt); m.s=Math.min(m.L,m.s+m.v*dt); const e=m.s/m.L*m.N, i=Math.min(m.N-1,Math.floor(e)), a=m.p[i], b=m.p[i+1]; Mv.lerpVectors(a,b,e-i); const dx=b.x-a.x, dy=b.y-a.y, dz=b.z-a.z, h=Math.hypot(dx,dz)||1e-4, y=Math.atan2(dx,dz), d=sar(y-m.yon); m.x=Mv.x; m.y=Mv.y; m.z=Mv.z; m.yon+=d*yaklas(6,dt); const in_=kal<2.2; m.egY+=(clamp(-d*1.6,-.7,.7)-m.egY)*yaklas(3,dt); m.egP+=((in_?-.5*(1-kal/2.2):clamp(-Math.atan2(dy,h)*.6,-.5,.4))-m.egP)*yaklas(5,dt);
    const suz=!in_&&dy/h<.12&&m.s>3.5; m.szT=(m.szT||0)+dt; if(suz!==(m.ad==="mSuzul")&&m.szT>.7){ m.szT=0; poz(m,suz?"mSuzul":"mUc",.45,suz?null:0); } pozTik(m,dt); martiYaz(m);
    if(kal<.02){ const t=m.tu; m.x=t.x; m.y=t.y; m.z=t.z; m.egY=m.egP=0; m.st="dur"; m.t=18+R()*45; poz(m,"mDur",.35); martiYaz(m); m.kut.koy(m.x,m.y,m.z); } }

  /* arada bir kedi en yakın martıya koşar; martı kaçar */
  let kovT=25+R()*30; function kovala(dt){ if((kovT-=dt)>0||!MARTI.length||gece) return; kovT=45+R()*50; const m=sec(MARTI.filter(q=>q.st==="dur")); if(!m) return; const k=KEDI.filter(q=>!q.yol&&q.st!=="uyu"&&q.st!=="miril").sort((a,b)=>Math.hypot(a.x-m.x,a.z-m.z)-Math.hypot(b.x-m.x,b.z-m.z))[0]; if(!k||Math.hypot(k.x-m.x,k.z-m.z)>13) return; if(k.yer) k.yer.kim=null; k.yer=null; balon(k,"unlem",1.2); kediGit(k,m.x+.2,m.z+.75,true); k.kovala=m; setKork(m,k); }
  const setKork=(m,k)=>{ m.kov=k; };
  function kovalaBak(){ for(const m of MARTI) if(m.kov){ const k=m.kov; if(m.st!=="dur"||!k.kovala){ m.kov=null; continue; } if(Math.hypot(k.x-m.x,k.z-m.z)<1.7){ m.kov=null; martiKalk(m); } } }

  /* ---------------- el sallayan ---------------- */
  /* Ayakta duran biri ara sıra kameraya el sallar; o sırada dokununca sevinir. */
  let EL=null, elT=5+R()*5, elK=null; function elTik(dt){ if(EL){ const p=EL.p; EL.t-=dt; if(p.silindi||EL.t<=0||p.yuruyor){ if(!p.silindi) p.selam=false; EL=null; elK.sakla(); elT=11+R()*13; } else elK.koy(p.x,p.y,p.z); return; } if((elT-=dt)>0) return; elT=3;
    let en=null, eb=0; for(const p of KISI){ if(p.sabit||p.ref||p.yuruyor||!p.gor||p.elde||p.baston||p.balonlu||!p.otur&&p.valiz||!p.is.length||!p.is[0].oya||p.grup&&(p.grup.kuy||p.grup.binis)||!ekranda(p.x,p.z,-1.5)) continue; const w=R()*(p.yas==="cocuk"?1.6:1); if(w>eb){ eb=w; en=p; } } if(!en) return;
    const p=en, y0=p.yon, a0=p.ad; p.selam=true; EL={p,t:7.5}; const bl=IS.yap(q=>balon(q,sec(["gulen","kalp","gunes","nota"]),4.2)); if(p.otur) p.is.unshift(bl,IS.poz("oturEl",4.6,.4),IS.poz(a0,.1,.5)); else p.is.unshift(IS.don(()=>kamYon(p)),bl,IS.poz("el",4.6,.35),IS.poz(a0,.1,.45),IS.don(y0)); }
  function elDokun(){ if(!EL) return; const p=EL.p; his("hafif","kalpler"); balon(p,"kalp",2.2); kalpler(p.x,p.y+1.5*p.boy,p.z,1); odul(p,1,p.x,p.y+1.6*p.boy,p.z); if(p.selam&&p.is[0]&&!p.is[0].oya){ const i=p.is.findIndex(f=>f.oya); p.is=[IS.poz(p.otur?"alkis2":"sevin",2.2,.25)].concat(p.is.slice(Math.max(0,i-(p.otur?1:2)))); EL.t=4.5; } }

  /* ---------------- nüfus ---------------- */
  let nT=1; function nufus(dt){ if((nT-=dt)>0) return; nT=.6+R()*1.2; const h=hedefSay(), n=say(); if(n<h) dogur(); else if(n>h+2){ const g=GRUP.find(q=>!q.gemi&&!q.kuy&&!q.binis&&q.plan>0); if(g) g.plan=0; } }
  /* otopark ağzında ya da kapıda araç var mı */
  function agizTik(){ if(!AGZ.length) return; const L=TRF.H.ARAC; for(const q of AGZ){ q.dolu=false; for(const a of L){ if(a.durum==="park"||a.durum==="cadde") continue; const u=Math.abs(a.x-q.x); if(a.z<D+3.3&&a.z>D-1.4&&u<1.15||a.durum==="geliyor"&&u<3.2&&a.z>D+3.2&&(q.tur==="g"&&a.yer||q.tur==="k"&&(a.siren||a.yer&&AGZ.length<2))){ q.dolu=true; break; } } } }

  /* ---------------- çizim ---------------- */
  let UZ=42, CIZ=0; const KY={k1:Kn.dur,e1:0,k2:Kn.dur,e2:0,w:0,mas:0,bas:1,goz:1,sat:0}, KS={k1:Kn.sabit,e1:0,k2:Kn.sabit,e2:0,w:0,mas:0,bas:1,goz:1,sat:0}, X3=new T.Vector3(), Y3=new T.Vector3(), Z3=new T.Vector3();
  /* yürüyüş duruşun üstüne, yeni duruş eskinin üstüne karışır */
  const durus=(p,c)=>{ if(p.m>.02){ const g=p.gc<1; c.k1=g?p.k0:p.kl; c.e1=g?p.e0:p.es; c.k2=Kn[p.yk]||Kn.yuru; c.e2=p.ey; c.w=p.m>.985?1:p.m; } else { c.k1=p.kl; c.e1=p.es; if(p.gc<1){ c.k2=p.k0; c.e2=p.e0; const g=p.gc; c.w=1-g*g*(3-2*g); } else c.w=0; } };
  const elYer=(k,e,b,o)=>{ const W4=KL.W*4, n=Math.abs(k[1]), u=k[1]<0?clamp(e,0,1)*(n-1):(e%1)*n, a=Math.min(n-1,Math.floor(u)), c=k[1]<0?Math.min(n-1,a+1):(a+1)%n, f=u-a, i=(k[0]+a)*W4+b*12, j=(k[0]+c)*W4+b*12; o[0]=lerp(KL.d[i+3],KL.d[j+3],f); o[1]=lerp(KL.d[i+7],KL.d[j+7],f); o[2]=lerp(KL.d[i+11],KL.d[j+11],f); return o; }, E1=[0,0,0], E2=[0,0,0];
  function cocukBalon(p,c,sx,sy){ elYer(c.k1,c.e1,ELL,E1); if(c.w>.002){ elYer(c.k2,c.e2,ELL,E2); for(let i=0;i<3;i++) E1[i]=lerp(E1[i],E2[i],c.w); } const cs=Math.cos(p.yon), sn=Math.sin(p.yon), lx=E1[0]*sx, lz=E1[2]*sx, x=p.x+lx*cs+lz*sn, y=p.y+E1[1]*sy, z=p.z-lx*sn+lz*cs, t=SAAT*1.7+p.sat; p.bx=(p.bx||0)+(-(p.vx||0)*.24-(p.bx||0))*.06; p.bz=(p.bz||0)+(-(p.vz||0)*.24-(p.bz||0))*.06; Y3.set(p.bx+.07*Math.sin(t),1,p.bz+.05*Math.cos(t*.8)).normalize(); X3.set(1,0,0).addScaledVector(Y3,-Y3.x).normalize(); Z3.crossVectors(X3,Y3); const b=.86; X3.multiplyScalar(b); Y3.multiplyScalar(b); Z3.multiplyScalar(b); M4.makeBasis(X3,Y3,Z3); M4.setPosition(x,y,z); KS.mas=bit("balon"); KS.sat=p.sat; CZ.yazM(MD.elde,M4.elements,KS); KS.sat=0; }
  function kisiCiz(p){ const kx=p.kx||0, kz=p.kz||0; if(!kx&&!kz) return kisiCiz0(p); p.x+=kx; p.z+=kz; kisiCiz0(p); p.x-=kx; p.z-=kz; }
  function kisiCiz0(p){ if(!p.gor||!kadraj(p.x,p.y+.65,p.z,1.15)) return; CIZ++; const u=Math.hypot(p.x-KZ.x,p.y-KZ.y,p.z-KZ.z), c=KY, sx=p.en*p.boy, sy=p.boy; p.uzak=u>UZ*(p.uzak?.95:1.05); durus(p,c); c.mas=p.mas; c.bas=p.bas; c.goz=p.goz; c.sat=p.sat; const ad=p.kadin?"K":"E"; if(p.uzak||CZ.yaz(MD[ad],p.x,p.y,p.z,p.yon,sx,sy,sx,c)<0) CZ.yaz(MD[ad+"2"],p.x,p.y,p.z,p.yon,sx,sy,sx,c);
    if(p.balonlu) cocukBalon(p,c,sx,sy); let e=p.pas&~(bit("valiz")|bit("balon")); if(p.elde) e|=bit(p.elde); else { const q=KLES[p.gc<.45?p.ad0:p.ad]; if(q) e|=bit(q); else if(p.ad==="oturIc") e|=bit("cay"); } c.bas=1; c.goz=1; if(e){ c.mas=e; CZ.yaz(MD.elde,p.x,p.y,p.z,p.yon,sx,sy,sx,c); } if(p.isEl){ c.mas=1<<EP[p.isEl]|(p.isEl2?1<<EP[p.isEl2]:0); CZ.yaz(MD.is,p.x,p.y,p.z,p.yon,sx,sy,sx,c); }
    /* valiz kendi duruşuyla: dururken yanında dik, yürürken arkada eğik, oturunca ayak ucunda kalır */
    if(p.valiz){ c.mas=bit("valiz"); if(p.vyer){ c.k1=Kn.valizDur; c.e1=0; c.w=0; CZ.yaz(MD.elde,p.vyer[0],p.vyer[1],p.vyer[2],p.vyer[3],sx,sy,sx,c); } else { c.k1=Kn.valizDur; c.e1=0; c.k2=Kn.yuruCek; c.e2=p.ey; c.w=p.m; CZ.yaz(MD.elde,p.x,p.y,p.z,p.yon,sx,sy,sx,c); } } }
  /* serbest eşya: misina a→b, mantar, uçan balık, buhar */
  function ipCiz(ax,ay,az,bx,by,bz){ if(!kadraj((ax+bx)/2,(ay+by)/2,(az+bz)/2,2)) return; const u=clamp(Math.hypot(ax-KZ.x,ay-KZ.y,az-KZ.z)/16,1,4); Y3.set(ax-bx,ay-by,az-bz); X3.set(Y3.z,0,-Y3.x); if(X3.lengthSq()<1e-6) X3.set(1,0,0); X3.normalize().multiplyScalar(u); Z3.crossVectors(X3,Y3).normalize().multiplyScalar(u); M4.makeBasis(X3,Y3,Z3); M4.setPosition(ax,ay,az); KS.mas=1<<EP.misina; CZ.yazM(MD.is,M4.elements,KS); }
  const tekCiz=(ad,x,y,z,s,yon)=>{ if(!kadraj(x,y,z,.6)) return; KS.mas=1<<EP[ad]; CZ.yaz(MD.is,x,y,z,yon||0,s,s,s,KS); };
  function balonCiz(dt){ for(let i=BAL.length-1;i>=0;i--){ const b=BAL[i], n=b.n; b.t+=dt; if(b.t>b.sure||n.silindi||n.gor===false){ BAL.splice(i,1); continue; } const y=n.y+(b.yk||(n.otur||n.otK>0?1.45:1.62)*(n.boy||1)), u=Math.hypot(n.x-KZ.x,y-KZ.y,n.z-KZ.z); if(!kadraj(n.x,y,n.z,.6)) continue; const g=b.t<.22?1-Math.pow(1-b.t/.22,3)*(1+0):1, a=b.t<.4?1+.16*Math.sin(Math.min(1,b.t/.4)*PI):1, k=Math.min(1,(b.sure-b.t)/.16), s=clamp(u/46,.62,1.75)*(RM?1:g*a*k); M4.compose(V3.set(n.x,y+s*.62+(RM?0:.03*Math.sin(SAAT*3+i)),n.z),cam.quaternion,S3.set(s*.8,s*.8,s*.8)); KS.mas=1<<BL[b.ad]; CZ.yazM(MD.balon,M4.elements,KS); } }
  function ciz(dt){ CIZ=0; CZ.basla(); for(let i=0;i<KISI.length;i++) kisiCiz(KISI[i]);
    for(const k of KEDI){ if(!kadraj(k.x,k.y+.3,k.z,.6)) continue; durus(k,KY); KY.mas=k.mas; KY.bas=1; KY.goz=k.goz; KY.sat=k.sat; CZ.yaz(MD.kedi,k.x,k.y,k.z,k.yon,k.boy,k.boy,k.boy,KY); }
    for(const m of MARTI){ if(!kadraj(m.x,m.y+.2,m.z,.7)) continue; KY.k1=m.kl; KY.e1=m.es; if(m.gc<1){ KY.k2=m.k0; KY.e2=m.e0; KY.w=1-m.gc; } else KY.w=0; KY.mas=0; KY.bas=1; KY.goz=1; KY.sat=0; CZ.yazM(MD.marti,m.M.elements,KY); }
    for(const b of BALIK){ if(b.st!=="tut"){ ipCiz(b.ux,b.uy,b.uz,b.mx,b.my+.1,b.mz); const u=Math.hypot(b.mx-KZ.x,KZ.y,b.mz-KZ.z); tekCiz("mantar",b.mx,b.my,b.mz,1.25*clamp(u/34,1,1.8)); if(b.st==="cek"&&b.tut&&b.t>b.sure*.74){ Me.set(-1.45+.35*Math.sin(b.t*31),b.p.yon+1.2*Math.sin(b.t*17),0); M4.compose(V3.set(b.mx,b.my-.24,b.mz),Q4.setFromEuler(Me),S3.set(1.05,1.05,1.05)); KS.mas=1<<EP.balik; CZ.yazM(MD.is,M4.elements,KS); } } if(b.bal){ const t=b.bal.t, a=b.bal.a, k=b.kova; Me.set(-1.2+t*2.6,b.p.yon+t*3,0); V3.set(lerp(a[0],k[0],t),lerp(a[1],k[1],t)+.55*Math.sin(PI*t),lerp(a[2],k[2],t)); M4.compose(V3,Q4.setFromEuler(Me),S3.set(1,1,1)); KS.mas=1<<EP.balik; CZ.yazM(MD.is,M4.elements,KS); } }
    if(SIM&&!RM) for(let i=0;i<3;i++){ const u=(SAAT*.36+i/3)%1, q=SIM.dem, s=.028+.075*Math.sin(PI*Math.min(1,u*1.15))*(1-u*.35); if(u<.87) tekCiz("buhar",q[0]+.05*Math.sin(u*7+i*2),1.26+u*.62,q[1]+.03*Math.cos(u*6+i),s); }
    if(IC) IC.ciz(); balonCiz(dt); CZ.bitir(); }

  /* bekleme sıralarında oturanlar: telefona bakar, okur, yanındakiyle konuşur. Eskiden donuk duruyorlardı */
  function siraKur(){ const L=(C.banklar||[]).filter(b=>b.dolu), n=Math.min(L.length,[9,18,26,34][clamp(KAD,0,3)]); L.slice(0,n).forEach((b,i)=>{ const c=Math.cos(b.rot), q=Math.sin(b.rot), cift=i%3===1, U=cift?[-.29,.29]:[i%2?.29:-.29]; U.forEach((u,j)=>{ const p=kisi({duz:true,tohum:40+i*11+j*5,yas:null}), P2=cift?(j?["oturKonus","otur"]:["oturDinle","oturDinle","oturTel"]):sec([["oturTel","otur"],["oturOku","otur"],["oturYaslan","otur"],["oturTel","oturYaslan"]]); Object.assign(p,{kadro:true,x:b.x+u*c+.05*q,z:b.z-u*q+.05*c,y:.16+.435*(1-(window.TEPSI_KBOY||1)),yon:b.rot,otur:{x:0,z:0,yon:b.rot,yk:0}}); poz(p,P2[0],0,R()); p.is=[IS.oyalan(P2,1e9)]; }); }); }

  /* ---------------- klinik içi ---------------- */
  let IC=null; try{ IC=icKur(C,{CZ,ENG,RM,WD,balon,kadraj}); }catch(e){ console.warn("klinik içi",e); }

  /* ---------------- açılış ---------------- */
  siraKur();
  simitKur(); balikciKur(); if(sbDolu){ const m=SB.bitir(); m.userData.dyn=true; m.name="yaşam eşyaları"; scene.add(m); SB.ag=m; } kediKur(); martiKur(); elK=kutu(1.0,1.6,1.0,elDokun);
  { const h=hedefSay(); let den=0; while(say()<h&&den++<90){ const g=yeniGrup(); if(!yerlestir(g,RM||R()<.72)&&RM) g.u.forEach((p,i)=>{ p.v=0; poz(p,uygun(p,{L:g.u.length>1?[i%2?"dinle":"konus"]:["bak"]})[0],0,R()); }); } if(RM){ BALIK.forEach(b=>{ oltaUcu(b); b.gcx=1; }); KEDI.forEach(k=>k.kut.koy(k.x,k.y,k.z)); } }
  if(!gece) for(let i=0;i<2&&i<GRUP.length&&SIM;i++){ const g=GRUP.find(q=>q.u.length<3&&!q.kuy&&q.u.every(p=>!p.elde&&!p.valiz)); if(!g) break; birak(g); if(!simitGit(g,true)) break; const n=SIM.sira.length-1; g.u.forEach((p,no)=>{ const q=siraYer(n,no); p.x=q[0]; p.z=q[1]; p.y=SIM.p.y; p.yon=q[2]; p.v=0; p.otur=null; p.vyer=null; const L=uygun(p,{L:no?["bak","dur"]:["sira"]}); poz(p,L[0],0,R()); p.is=[IS.oyalan(L,1e4)]; }); g.hazir=true; }

  /* ---------------- kare ---------------- */
  let kirli=3; const kademeOku=()=>{ const k=C.kad(); if(k===KAD&&kirli!==3) return; KAD=k; UZ=[27,44,64,95][clamp(k,0,3)]; CZ.golge(k>0); if(SB.ag) SB.ag.castShadow=k>0; };
  /* geçiş düzeni: ağ düğümleri eşyanın dışına alınır, herkes ortak kaçınmaya yazılır */
  const GK=new Set(); let GM=null, gT=0;
  function agTemizle(){ DG.forEach(n=>{ if(n.h!==90||n.ic||n.z<-.5||n.z>D+.6) return; if(n.x0==null){ n.x0=n.x; n.z0=n.z; } n.x=n.x0; n.z=n.z0; if(GEC.net(n.x,n.z)>=.36) return; let eb=0,en=null; for(let u=-.6;u<=.61;u+=.15) for(let v=-.6;v<=.61;v+=.15){ const s=Math.min(.42,GEC.net(n.x0+u,n.z0+v))-Math.hypot(u,v)*.12; if(s>eb+.01){ eb=s; en=[n.x0+u,n.z0+v]; } } if(en){ n.x=en[0]; n.z=en[1]; } });
    DG.forEach((n,i)=>{ if(n.h!==90||n.ic) return; n.k.slice().forEach(e=>{ const m=e[0], q=DG[m]; if(m<=i||q.h!==90||q.ic||GEC.acik(n.x,n.z,q.x,q.z,.2)) return; const a=n.k, b=q.k, c=AG.kom(); n.k=a.filter(k=>k[0]!==m); q.k=b.filter(k=>k[0]!==i); if(AG.kom()>c){ n.k=a; q.k=b; } }); }); AG.kom(); }
  function gecisTik(dt){ if(!GEC) return; if(GEC.hazir&&GM!==GEC.M){ GM=GEC.M; try{ agTemizle(); }catch(e){ console.warn("ağ",e); } } if((gT-=dt)>0) return; gT=.4; const S=new Set(KISI); GK.forEach(p=>{ if(!S.has(p)||p.silindi){ GK.delete(p); GEC.sil(p); p.kx=p.kz=0; } }); S.forEach(p=>{ if(GK.has(p)||p.silindi) return; GK.add(p); GEC.ekle({o:p,gizli:true,r:.21,enc:.42,konum:()=>p,var:()=>p.gor!==false&&!p.silindi&&p.y<.6&&p.x>-2&&p.z>-2&&p.x<W+2&&p.z<D+3.4,sabit:()=>!!(p.otur||p.otK>0||p.sabit)}); }); }
  let ONCE=0; function tik(dt){ if(bitti||document.hidden) return; dt=Math.min(dt,.1); kademeOku(); const kam=kamera();
    if(RM){ /* hareket azaltma: herkes yerinde ve duruşunda; yalnız kamera kıpırdayınca ya da balon varken yeniden yazılır */ if(kam||kirli>0||BAL.length){ if(kirli>0) kirli--; SAAT+=dt; ciz(dt); MARTI.concat(KEDI).forEach(k=>k.kut&&k.kut.koy(k.x,k.y,k.z)); SIM&&SIM.kut.koy(SIM.x,0,SIM.z); BALIK.forEach(b=>b.kut.koy(b.x,0,b.z)); } else SAAT+=dt; return; }
    kirli=0; const t0=performance.now(); SAAT+=dt; hastaTik(dt); if(IC) IC.tik(dt); agizTik(); gecisTik(dt); kacin(dt); for(let i=KISI.length-1;i>=0;i--){ const p=KISI[i]; if(!p) continue; if(p.ref){ refTik(p,dt); if(!p.silindi) durusTik(p,dt); } else kisiTik(p,dt); }
    for(let i=GRUP.length-1;i>=0;i--) if(GRUP[i]) grupTik(GRUP[i]); if(SIM) simitTik(dt); for(const b of BALIK) balikciTik(b,dt); for(const k of KEDI) kediTik(k,dt); for(const m of MARTI) martiTik(m,dt); kovala(dt); kovalaBak(); elTik(dt); nufus(dt); ciz(dt); if(kam){ SIM&&SIM.kut.koy(SIM.x,0,SIM.z); BALIK.forEach(b=>b.kut.koy(b.x,0,b.z)); } ONCE+=(performance.now()-t0-ONCE)*.05; }
  C.onTick(tik);
  return Object.assign({},IC&&{personel:IC.personel,banko:IC.banko,hasta:IC.hasta,hastaYol:IC.hastaYol,tedavi:IC.tedavi,odedi:IC.odedi,odaYeni:IC.odaYeni,steriDolu:IC.steriDolu},{tik,birak(){ if(bitti) return; bitti=true; if(IC) IC.birak(); const P=C.pickable; KUT.forEach(m=>{ const i=P.indexOf(m); if(i>=0) P.splice(i,1); }); KGEO.dispose(); KMAL.dispose(); if(SB.ag){ if(SB.ag.parent) SB.ag.parent.remove(SB.ag); SB.ag.geometry.dispose(); } CZ.birak(); BAL.length=0; KISI.length=0; GRUP.length=0; },
    say(){ return {kisi:say(),hepsi:KISI.length,cizilen:CIZ,hedef:hedefSay(),gemi:gemide(),refakat:REF.length,kedi:KEDI.length,marti:MARTI.length,sira:SIM?SIM.sira.length:0,balon:BAL.length,ms:+ONCE.toFixed(3)}; },
    _:{KISI,GRUP,KEDI,MARTI,BALIK,REF,WD,DK,UC,DG,AG,BAL,KYER,TUN,AGZ,hatlar,CZ,get SIM(){ return SIM; },indir,bindir,kedi:kediSev,martiKalk,balon,el:()=>{ elT=0; },get EL(){ return EL; },kovala:()=>{ kovT=0; },IC:IC&&IC._,icKutla:id=>IC&&IC.kutla(id)}});
}
/* deneme sayfası ve sınama için parçalar */
window.TEPSI_YASAM={surum:2,kur,_:{bag(t,g){ T=t; GX=g; },cizimKur,modelAg,insanG,eldeG,isG,kediG,martiG,balonG,gorunus,klipKur,Kn,OLU,EP,BL,KP,PRC,YV,MODEL}};
})();
