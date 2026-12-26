/* =====================================================================
   TEPSİ · GRAFİK MOTORU  (Three.js r128 üzerinde, indirme gerektirmez)
   ---------------------------------------------------------------------
   1) Kalite yöneticisi   cihazı tanır, kare hızına göre çözünürlüğü ayarlar
   2) Ortak malzeme       rüzgâr, bulut gölgesi, kar örtüsü, kenar ışığı
   3) Birleştirici        yüzlerce parçayı tek çizimde toplar (köşe verili)
   4) İşlem hattı         HDR + MSAA hedef, ortam örtme (SSAO), ışıma,
                          minyatür odak, ton eşleme, renk işleme, keskinleştirme
   5) Doğa                ada, su, çim, ağaç, kar/yaprak/ateşböceği, martı, yunus
   6) Kutlama             jeton, konfeti, yıldız ve kalp patlamaları (GPU'da)
   Oyunun kalanı bu dosya olmadan da çalışır: her çağrı window.TEPSI_GFX
   varlığını denetler, yoksa eski çizim yolu kullanılır.
   ===================================================================== */
(function(){
"use strict";
let T=null, hazir=false;
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,k)=>a+(b-a)*k;
const sstep=(a,b,x)=>{ x=clamp((x-a)/(b-a),0,1); return x*x*(3-2*x); };
const azHareket=()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } };
const lin=hex=>new T.Color(hex).convertSRGBToLinear();
function tohum(s){ let v=(s*2654435761)>>>0||1; return ()=>{ v^=v<<13; v>>>=0; v^=v>>>17; v^=v<<5; v>>>=0; return v/4294967296; }; }

/* ------------------------------------------------------------------ */
/* 1) KALİTE                                                           */
/* ------------------------------------------------------------------ */
const QKEY="tepsi.gfx";
let gpuAd=null;
function gpuName(){
  if(gpuAd!=null) return gpuAd;
  gpuAd="";
  try{
    const c=document.createElement("canvas"), g=c.getContext("webgl2")||c.getContext("webgl");
    if(g){ const e=g.getExtension("WEBGL_debug_renderer_info"); gpuAd=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)||"");
      const l=g.getExtension("WEBGL_lose_context"); if(l) l.loseContext(); }
  }catch(e){}
  return gpuAd;
}
/* 0 düşük · 1 orta · 2 yüksek · 3 ultra */
function tahminKademe(mob){
  const s=gpuName().toLowerCase(); let k=1;
  if(/swiftshader|llvmpipe|software|basic render/.test(s)) return 0;
  if(!mob){ k=/rtx|radeon rx [5-9]\d{3}|radeon pro|arc\(tm\) [ab]\d|apple m\d|gtx 1[06]\d\d|quadro/.test(s)? 3 : 2; }
  else {
    let m;
    if(/apple/.test(s)) k=2;
    else if((m=s.match(/adreno[^\d]*(\d{3})/))){ const n=+m[1]; k= n>=640?2 : n>=505?1 : 0; }
    else if((m=s.match(/mali-g(\d+)/))){ const n=+m[1]; k= (n>=76&&n<100)||n>=610? 2 : 1; }
    else if(/mali-t|mali-4|powervr sgx|powervr rogue g/.test(s)) k=0;
    else if(/xclipse|immortalis|maleoon/.test(s)) k=2;
    else if(/radeon|geforce|intel|nvidia/.test(s)) k=2;
  }
  try{ const gb=navigator.deviceMemory; if(gb&&gb<=2) k=Math.min(k,1); if(gb&&gb<=1) k=0; }catch(e){}
  return k;
}
function ayarOku(){ try{ const j=JSON.parse(localStorage.getItem(QKEY)||"null"); if(j&&typeof j==="object") return j; }catch(e){} return {}; }
function ayarYaz(o){ try{ localStorage.setItem(QKEY,JSON.stringify(Object.assign(ayarOku(),o))); }catch(e){} }
const kalite={
  /* seçim: "oto" | 0..3 */
  secim(){ const a=ayarOku(); return a.secim==null? "oto" : a.secim; },
  sec(v){ ayarYaz({secim:v,kademe:null,olcek:1}); },
  pil(){ return !!ayarOku().pil; },
  pilSec(v){ ayarYaz({pil:!!v}); },
  /* ekran kartı bağlamı düştüğünde bir kademe aşağıdan yeniden başlanır */
  dusur(k){ const y=clamp(k-1,0,3); ayarYaz(kalite.secim()==="oto"? {kademe:y,olcek:.72,gpu:gpuName()} : {secim:y}); return y; },
  baslangic(mob){ const a=ayarOku(), s=kalite.secim();
    if(s!=="oto") return {kademe:clamp(+s||0,0,3),olcek:1,oto:false};
    if(a.kademe!=null&&a.gpu===gpuName()) return {kademe:clamp(+a.kademe||0,0,3),olcek:clamp(+a.olcek||1,.6,1),oto:true};
    return {kademe:tahminKademe(mob),olcek:1,oto:true}; },
  ad:["Düşük","Orta","Yüksek","Ultra"]
};
/* Kare hızına göre önce çözünürlük ölçeğini, sonra kademeyi değiştirir.
   Ekran 30 kareye kilitliyse (pil tasarrufu) kaliteyi boş yere düşürmez. */
function yonetici(bas,uygula){
  const D={kademe:bas.kademe,olcek:bas.olcek,oto:bas.oto}, OLC=[1,.85,.72,.6];
  let top=0,n=0,yavas=0,hizli=0,fps=60,isin=0,once=0,kilit=false,geri=null,son=0;
  const yaz=()=>{ if(D.oto) ayarYaz({kademe:D.kademe,olcek:D.olcek,gpu:gpuName()}); uygula(D); };
  return { D, fps:()=>fps,
    tik(raw,now){
      if(!(raw>0)||raw>.35) return;
      isin+=raw; if(isin<1.6) return;           // ilk derleme sarsıntısını sayma
      top+=raw; n++; if(top<1.25) return;
      const ort=top/n; fps=1/ort; top=0; n=0;
      if(!D.oto||kilit) return;
      if(ort>1/43){ yavas++; hizli=0; } else if(ort<1/56){ hizli++; yavas=0; } else { yavas=0; hizli=0; }
      if(yavas>=2){
        yavas=0;
        if(geri&&once&&ort>once*.94){ // iki düşürme de işe yaramadı: sınır bizden kaynaklanmıyor
          geri.say++; if(geri.say>=2){ kilit=true; D.kademe=geri.kademe; D.olcek=geri.olcek; yaz(); return; }
        }
        if(!geri) geri={kademe:D.kademe,olcek:D.olcek,say:0};
        once=ort; const i=OLC.indexOf(D.olcek);
        if(i>=0&&i<OLC.length-1&&(D.kademe<=1||i<1)) D.olcek=OLC[i+1];
        else if(D.kademe>0){ D.kademe--; D.olcek=1; }
        else if(i<OLC.length-1) D.olcek=OLC[i+1]; else { kilit=true; return; }
        son=now; isin=.6; yaz();
      } else if(hizli>=10&&now-son>25000){
        hizli=0; const i=OLC.indexOf(D.olcek);
        if(i>0){ D.olcek=OLC[i-1]; son=now; geri=null; once=0; yaz(); }
      }
    } };
}

/* ------------------------------------------------------------------ */
/* 2) ORTAK DEĞİŞKENLER, GÜRÜLTÜ DOKUSU VE MALZEME YAMASI               */
/* ------------------------------------------------------------------ */
const U={ tpT:{value:0}, tpWind:{value:null}, tpCloud:{value:0}, tpSnow:{value:0}, tpRim:{value:null},
  tpNoise:{value:null}, tpSun:{value:null}, tpGece:{value:0} };
const LN={ zaman:0 };

/* Döşenebilir gürültü: R yumuşak bulut, G ince bulut, B hücresel (kostik/köpük), A ak gürültü */
function gurultuDokusu(){
  const N=128, d=new Uint8Array(N*N*4), r=tohum(91);
  const kafes=(p,s)=>{ const q=tohum(s), a=new Float32Array(p*p); for(let i=0;i<a.length;i++) a[i]=q();
    return (x,y)=>{ x*=p; y*=p; const xi=Math.floor(x), yi=Math.floor(y), fx=x-xi, fy=y-yi, u=fx*fx*(3-2*fx), v=fy*fy*(3-2*fy);
      const g=(i,j)=>a[((j%p+p)%p)*p+((i%p+p)%p)];
      return lerp(lerp(g(xi,yi),g(xi+1,yi),u),lerp(g(xi,yi+1),g(xi+1,yi+1),u),v); }; };
  const a4=kafes(4,3),a8=kafes(8,5),a16=kafes(16,7),b8=kafes(8,11),b16=kafes(16,13),b32=kafes(32,17);
  const HP=7, pts=[]; { const q=tohum(29); for(let j=0;j<HP;j++) for(let i=0;i<HP;i++) pts.push([(i+.15+.7*q())/HP,(j+.15+.7*q())/HP]); }
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){
    const u=x/N,v=y/N,k=(y*N+x)*4;
    d[k]=255*clamp(a4(u,v)*.55+a8(u,v)*.3+a16(u,v)*.15,0,1);
    d[k+1]=255*clamp(b8(u,v)*.5+b16(u,v)*.32+b32(u,v)*.18,0,1);
    let m1=9,m2=9; const ci=Math.floor(u*HP), cj=Math.floor(v*HP);
    for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){ const ii=ci+di,jj=cj+dj, p=pts[((jj+HP)%HP)*HP+((ii+HP)%HP)];
      const px=p[0]+Math.floor(ii/HP), py=p[1]+Math.floor(jj/HP), e=Math.hypot(u-px,v-py); if(e<m1){ m2=m1; m1=e; } else if(e<m2) m2=e; }
    d[k+2]=255*clamp(1-(m2-m1)*HP*1.55,0,1);
    d[k+3]=255*r();
  }
  const t=new T.DataTexture(d,N,N,T.RGBAFormat); t.wrapS=t.wrapT=T.RepeatWrapping; t.magFilter=T.LinearFilter; t.minFilter=T.LinearMipmapLinearFilter; t.generateMipmaps=true; t.needsUpdate=true;
  return t;
}
const GL_ORTAK=`
uniform float tpT; uniform sampler2D tpNoise;
float tpBulut(vec2 p){ vec2 q=p*.0125+vec2(tpT*.0062,tpT*.0031); float a=texture2D(tpNoise,q).r*.68+texture2D(tpNoise,q*2.7+.31).g*.32; return smoothstep(.47,.66,a); }
`;
const V_BAS=`
uniform float tpT; uniform vec3 tpWind; varying vec3 vTpW;
#ifdef TP_KOSE
attribute vec4 aCol; attribute vec4 aMat; attribute vec4 aEmi;
varying vec3 vTpC; varying vec4 vTpM; varying vec3 vTpE;
#endif
`;
const V_SALLAN=`
#ifdef TP_KOSE
 vTpC=aCol.rgb*aCol.rgb; vTpM=aMat; vTpE=aEmi.rgb*aEmi.rgb*aEmi.a*8.;
 if(aMat.z>.003){
  vec4 tpq=vec4(transformed,1.);
  #ifdef USE_INSTANCING
   tpq=instanceMatrix*tpq;
  #endif
  vec3 tpw=(modelMatrix*tpq).xyz;
  float tpf=dot(tpw.xz,vec2(.42,.31));
  float tpg=sin(tpT*1.15+tpf)*.55+sin(tpT*2.63+tpf*2.1)*.22+.28;
  float tpl=sin(tpT*5.7+tpf*7.+tpw.y*6.)*.12;
  float tpa=aMat.z*tpWind.z;
  transformed.x+=tpWind.x*(tpg+tpl)*tpa; transformed.z+=tpWind.y*(tpg-tpl)*tpa; transformed.y-=abs(tpg)*tpa*.1;
 }
#endif
`;
const V_DUNYA=`
{ vec4 tpq2=vec4(transformed,1.);
 #ifdef USE_INSTANCING
  tpq2=instanceMatrix*tpq2;
 #endif
 vTpW=(modelMatrix*tpq2).xyz; }
`;
const F_BAS=`
varying vec3 vTpW; uniform float tpCloud; uniform float tpSnow; uniform vec3 tpRim; uniform float tpGece;
#ifdef TP_KOSE
varying vec3 vTpC; varying vec4 vTpM; varying vec3 vTpE;
#endif
`+GL_ORTAK;
const F_KOSE=`
#ifdef TP_KOSE
 diffuseColor.rgb=vTpC; roughnessFactor=vTpM.x; metalnessFactor=vTpM.y; totalEmissiveRadiance=vTpE;
#endif
#ifdef TP_ZEMIN
 { vec2 zp=vTpW.xz; float z1=texture2D(tpNoise,zp*.021).r, z2=texture2D(tpNoise,zp*.11+.4).g, z3=texture2D(tpNoise,zp*.63).g;
   float zk=(z1-.5)*.55+(z2-.5)*.32+(z3-.5)*.22; diffuseColor.rgb*=1.+zk*TP_ZEMIN;
   #ifdef TP_PARILTI
    float zg=texture2D(tpNoise,zp*1.9).a*texture2D(tpNoise,zp*1.37+vViewPosition.xy*.004).a; diffuseColor.rgb+=vec3(.55,.75,1.)*smoothstep(.86,.97,zg)*.9;
   #endif
 }
#endif
`;
const F_KAR=`
 vec3 tpN=inverseTransformDirection(normal,viewMatrix);
#if defined( TP_KOSE )
 if(tpSnow>.001&&vTpM.w>.5){
  float ks=smoothstep(.38,.74,tpN.y+(texture2D(tpNoise,vTpW.xz*.31).g-.5)*.5)*tpSnow;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.89,.98),ks); roughnessFactor=mix(roughnessFactor,.62,ks); metalnessFactor*=1.-ks;
 }
#endif
`;
const F_ISIK=`
 {
  #ifndef TP_SADE
   float tpc=1.-tpCloud*tpBulut(vTpW.xz); reflectedLight.directDiffuse*=tpc; reflectedLight.directSpecular*=tpc;
  #endif
   float tpf=1.-saturate(dot(normal,normalize(vViewPosition))); tpf*=tpf*tpf;
   reflectedLight.indirectSpecular+=tpRim*tpf*(.35+.65*clamp(tpN.y*.6+.5,0.,1.))*(diffuseColor.rgb*.75+.12); }
`;
let sade=false; // düşük kademede bulut gölgesi gibi ek doku okumaları derlenmez
function malzemeYamasi(){
  const P=T.MeshStandardMaterial.prototype;
  P.onBeforeCompile=function(s){
    for(const k in U) s.uniforms[k]=U[k];
    if(sade) s.fragmentShader="#define TP_SADE 1\n"+s.fragmentShader;
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\n"+V_BAS)
      .replace("#include <begin_vertex>","#include <begin_vertex>\n"+V_SALLAN)
      .replace("#include <project_vertex>","#include <project_vertex>\n"+V_DUNYA);
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\n"+F_BAS)
      .replace("#include <metalnessmap_fragment>","#include <metalnessmap_fragment>\n"+F_KOSE)
      .replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\n"+F_KAR)
      .replace("#include <lights_fragment_end>","#include <lights_fragment_end>\n"+F_ISIK);
  };
  P.customProgramCacheKey=()=>sade?"tepsi-1s":"tepsi-1";
}
/* Yerinde duran düğümün matrisi her karede yeniden kurulmaz: konum, dönüş ve ölçek son hesaptakiyle aynıysa atlanır.
   Sahnelerdeki binlerce düğümün çoğu hiç kıpırdamaz; telefonda kare başına birkaç milisaniye kazandırır. Sonuç birebir aynıdır. */
function matrisYamasi(){
  const O=T.Object3D.prototype, ekle=O.add; if(O._tepsi) return; O._tepsi=true;
  O.updateMatrix=function(){ const p=this.position,q=this.quaternion,s=this.scale; let c=this._mt;
    if(c){ if(c.a===p.x&&c.b===p.y&&c.c===p.z&&c.d===q._x&&c.e===q._y&&c.f===q._z&&c.g===q._w&&c.h===s.x&&c.i===s.y&&c.j===s.z&&c.k===this.parent) return; }
    else c=this._mt={a:0,b:0,c:0,d:0,e:0,f:0,g:0,h:0,i:0,j:0,k:null};
    c.a=p.x; c.b=p.y; c.c=p.z; c.d=q._x; c.e=q._y; c.f=q._z; c.g=q._w; c.h=s.x; c.i=s.y; c.j=s.z; c.k=this.parent;
    this.matrix.compose(p,q,s); this.matrixWorldNeedsUpdate=true; this._oyn=(this._oyn|0)+1; };
  O.add=function(){ if(this._uyur) uyandir(this); for(let i=0;i<arguments.length;i++){ const o=arguments[i]; if(o&&o.isObject3D){ o.matrixWorldNeedsUpdate=true; o._uyur=false; } } return ekle.apply(this,arguments); };   // çıkarılıp geri takılan düğüm
}
function uyandir(o){ o._uyur=false; const p=o.parent; if(!p) return; if(p._uyur) uyandir(p); if(p.children.indexOf(o)<0) p.children.push(o); }
/* SEYRELTME: parçalar birleşince geriye çizilecek hiçbir şeyi kalmayan yüzlerce boş grup kalır; üç.js onları her karede dolaşır.
   Bir süre izlenir, kıpırdamayan boş dallar üst düğümün listesinden çıkarılır. Üst bağları durur (yerleri sorulabilir), içlerine
   sonradan bir şey eklenirse kendiliğinden geri bağlanırlar. */
function seyrelt(kok,ms,bitti){
  kok.traverse(o=>{ o._oyn=0; });
  setTimeout(()=>{ let n=0; const gez=(o,duran)=>{ if(o.isSkinnedMesh||o.isBone) return true;   /* iskeletlere dokunulmaz: şimdi bekleyen kişi birazdan yürüyebilir */
      duran=duran&&!o._oyn; let dolu=!!(o.isMesh||o.isLight||o.isSprite||o.isPoints||o.isLine||o.isCamera); for(let i=o.children.length-1;i>=0;i--){ const c=o.children[i]; if(gez(c,duran)) dolu=true; else { o.children.splice(i,1); c._uyur=true; n++; } } return dolu||!duran; }; for(let i=kok.children.length-1;i>=0;i--){ const c=kok.children[i]; if(!gez(c,true)){ kok.children.splice(i,1); c._uyur=true; n++; } } bitti&&bitti(n); },ms||2500);
}
function kur(three){
  if(hazir) return true; T=three||window.THREE; if(!T||!T.MeshStandardMaterial) return false;
  U.tpWind.value=new T.Vector3(.8,.6,1); U.tpRim.value=new T.Color(0,0,0); U.tpSun.value=new T.Vector3(.5,.8,.4).normalize();
  U.tpNoise.value=gurultuDokusu(); malzemeYamasi(); matrisYamasi(); hazir=true; return true;
}
/* Sahne kurulurken çağrılır: güneş yönü, rüzgâr, bulut gölgesi, kar ve kenar ışığı */
function ortam(o){
  o=o||{}; U.tpCloud.value=o.bulut==null?.0:o.bulut; U.tpSnow.value=o.kar||0; U.tpGece.value=o.gece?1:0;
  U.tpRim.value.copy(lin(o.kenar||"#000000")).multiplyScalar(o.kenarGuc==null?1:o.kenarGuc);
  if(o.gunes) U.tpSun.value.copy(o.gunes).normalize();
  const a=azHareket()?0:1; U.tpWind.value.set(o.ruzX==null?.8:o.ruzX,o.ruzZ==null?.6:o.ruzZ,a*(o.ruzgar==null?1:o.ruzgar));
}
function zaman(dt){ LN.zaman+=Math.min(dt,.1); U.tpT.value=LN.zaman%7200; }

/* ------------------------------------------------------------------ */
/* 3) BİRLEŞTİRİCİ                                                     */
/* ------------------------------------------------------------------ */
/* Köşe verili tek malzeme: aCol renk (gama 2), aMat [pürüz, metal, rüzgâr, kar], aEmi ışıma */
const KM=new Map();
/* Her sahne kendi malzeme örneğini kullanır: kapanan sahnenin çizicisi bellekte asılı kalmaz. */
function yeniSahne(){ KM.clear(); }
function sahneBitti(){ if(U.tpNoise.value) U.tpNoise.value.dispose(); }
function koseMalzeme(cift){
  const k=cift?1:0; let m=KM.get(k); if(!m){ m=new T.MeshStandardMaterial({color:0xffffff,roughness:.7,metalness:0,side:cift?T.DoubleSide:T.FrontSide}); m.defines.TP_KOSE=1; m.name="Tepsi köşe"; m.userData.ortak=true; KM.set(k,m); }
  return m;
}
const g2=v=>Math.round(255*Math.sqrt(clamp(v,0,1)));
class Yigin{
  constructor(){ this.p=[]; this.vc=0; this.ic=0; }
  ekle(geo,mat4,o){ // o:{r,g,b, pur,met, ruz(fn|sayı), kar, er,eg,eb, duz, col:attribute} · o.hazir: köşe verisi geometride hazır
    const n=geo.attributes.position.count, ix=geo.index?geo.index.count:n; this.p.push({geo,m:mat4,o}); const duz=o.duz; this.vc+=duz?ix:n; this.ic+=ix; }
  bitir(){
    const vc=this.vc, pos=new Float32Array(vc*3), nor=new Int8Array(vc*4), col=new Uint8Array(vc*4), mat=new Uint8Array(vc*4), emi=new Uint8Array(vc*4);
    const idx=vc>65535?new Uint32Array(this.ic):new Uint16Array(this.ic); let vo=0,io=0;
    const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3();
    for(const {geo,m,o} of this.p){
      const P=geo.attributes.position,N=geo.attributes.normal,I=geo.index?geo.index.array:null,C=o.col||null;
      const flip=m.determinant()<0; nm.getNormalMatrix(m);
      if(o.hazir){ const aC=geo.attributes.aCol.array,aM=geo.attributes.aMat.array,aE=geo.attributes.aEmi.array;
        for(let i=0;i<P.count;i++){ const k=vo+i; a.fromBufferAttribute(P,i).applyMatrix4(m); n.set(N.getX(i),N.getY(i),N.getZ(i)).applyMatrix3(nm).normalize(); pos[k*3]=a.x; pos[k*3+1]=a.y; pos[k*3+2]=a.z; nor[k*4]=Math.round(n.x*127); nor[k*4+1]=Math.round(n.y*127); nor[k*4+2]=Math.round(n.z*127);
          for(let j=0;j<4;j++){ col[k*4+j]=aC[i*4+j]; mat[k*4+j]=aM[i*4+j]; emi[k*4+j]=aE[i*4+j]; } }
        for(let t=0;t<I.length;t+=3){ idx[io+t]=I[t]+vo; idx[io+t+1]=I[t+(flip?2:1)]+vo; idx[io+t+2]=I[t+(flip?1:2)]+vo; } io+=I.length; vo+=P.count; continue; }
      const cr=g2(o.r),cg=g2(o.g),cb=g2(o.b), pu=Math.round(255*clamp(o.pur,0,1)), me=Math.round(255*clamp(o.met,0,1)), ka=o.kar?255:0;
      const em=Math.max(o.er||0,o.eg||0,o.eb||0), er=em?g2(o.er/em):0, eg=em?g2(o.eg/em):0, eb=em?g2(o.eb/em):0, ek=em?Math.round(255*clamp(em/8,0,1)):0;
      const yaz=(k,v,nx,ny,nz,src)=>{ pos[k*3]=v.x; pos[k*3+1]=v.y; pos[k*3+2]=v.z; nor[k*4]=Math.round(nx*127); nor[k*4+1]=Math.round(ny*127); nor[k*4+2]=Math.round(nz*127);
        if(C){ col[k*4]=g2(C.getX(src)*o.r); col[k*4+1]=g2(C.getY(src)*o.g); col[k*4+2]=g2(C.getZ(src)*o.b); } else { col[k*4]=cr; col[k*4+1]=cg; col[k*4+2]=cb; } col[k*4+3]=255;
        mat[k*4]=pu; mat[k*4+1]=me; mat[k*4+2]=o.ruz? Math.round(255*clamp(typeof o.ruz==="function"?o.ruz(v,src):o.ruz,0,1)) : 0; mat[k*4+3]=ka;
        emi[k*4]=er; emi[k*4+1]=eg; emi[k*4+2]=eb; emi[k*4+3]=ek; };
      if(o.duz){
        const ix=I?I.length:P.count;
        for(let t=0;t<ix;t+=3){ const i0=I?I[t]:t,i1=I?I[t+1]:t+1,i2=I?I[t+2]:t+2;
          a.fromBufferAttribute(P,i0).applyMatrix4(m); b.fromBufferAttribute(P,flip?i2:i1).applyMatrix4(m); c.fromBufferAttribute(P,flip?i1:i2).applyMatrix4(m);
          const ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z,vx=c.x-a.x,vy=c.y-a.y,vz=c.z-a.z; n.set(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx).normalize();
          yaz(vo,a,n.x,n.y,n.z,i0); yaz(vo+1,b,n.x,n.y,n.z,flip?i2:i1); yaz(vo+2,c,n.x,n.y,n.z,flip?i1:i2); idx[io]=vo; idx[io+1]=vo+1; idx[io+2]=vo+2; vo+=3; io+=3; }
      } else {
        for(let i=0;i<P.count;i++){ a.fromBufferAttribute(P,i).applyMatrix4(m); if(N) n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize(); else n.set(0,1,0); yaz(vo+i,a,n.x,n.y,n.z,i); }
        if(I){ if(flip) for(let t=0;t<I.length;t+=3){ idx[io+t]=I[t]+vo; idx[io+t+1]=I[t+2]+vo; idx[io+t+2]=I[t+1]+vo; } else for(let t=0;t<I.length;t++) idx[io+t]=I[t]+vo; io+=I.length; }
        else { for(let t=0;t<P.count;t++) idx[io+t]=vo+t; io+=P.count; }
        vo+=P.count;
      }
    }
    const g=new T.BufferGeometry(); g.setAttribute("position",new T.BufferAttribute(pos,3)); g.setAttribute("normal",new T.BufferAttribute(nor,4,true));
    g.setAttribute("aCol",new T.BufferAttribute(col,4,true)); g.setAttribute("aMat",new T.BufferAttribute(mat,4,true)); g.setAttribute("aEmi",new T.BufferAttribute(emi,4,true));
    g.setIndex(new T.BufferAttribute(idx,1)); g.computeBoundingSphere(); return g;
  }
}
/* mergeStatic3D'nin yerini alır. Aynı kurallar: dyn/keep/dokulu/iskeletli parçalar ayrı kalır. */
function birlestir(root,o){
  o=o||{}; root.updateMatrixWorld(true);
  /* kök dünya ekseninde değilse köşeler doğrudan kökün yerel eksenine yazılır (8 bitlik normaller sonradan döndürülemez) */
  const ters=(root.parent||root.position.lengthSq()||root.quaternion.w!==1||root.scale.x!==1||root.scale.y!==1||root.scale.z!==1)? root.matrixWorld.clone().invert() : null;
  const DM=q=>{ const m=q.matrixWorld.clone(); return ters? m.premultiply(ters) : m; };
  const kova=new Map(), oteki=new Map(), sil=[];
  root.traverse(q=>{
    if(!q.isMesh||!q.visible||q.isSkinnedMesh||q.isInstancedMesh||q.userData.keep||!q.material||Array.isArray(q.material)) return;
    for(let p=q;p&&p!==root;p=p.parent) if(p.userData&&p.userData.dyn) return;
    const m=q.material; if(m.map||m.isShaderMaterial||q.geometry.isInstancedBufferGeometry) return;
    const G=q.geometry, C=m.vertexColors? G.attributes.color : null;
    if(m.vertexColors&&!C) return;
    const kose=!!(m.defines&&m.defines.TP_KOSE);
    if(m.isMeshStandardMaterial&&!kose&&!m.transparent&&!m.alphaTest&&!m.wireframe&&m.side!==T.BackSide&&G.attributes.position){
      const k=(m.side===T.DoubleSide?2:0)|(q.castShadow?1:0); let b=kova.get(k); if(!b){ b=new Yigin(); kova.set(k,b); }
      const e=m.emissive,i=m.emissiveIntensity==null?1:m.emissiveIntensity;
      let kar=false; if(o.kar){ const w=q.matrixWorld.elements; kar=typeof o.kar==="function"? !!o.kar(w[12],w[13],w[14],q) : true; }
      b.ekle(G,DM(q),{r:m.color.r,g:m.color.g,b:m.color.b,pur:m.roughness,met:m.metalness,er:e.r*i,eg:e.g*i,eb:e.b*i,duz:!!m.flatShading,col:C,kar,ruz:m.userData.ruz||0});
      sil.push(q);
    } else if(kose&&G.index&&G.attributes.aCol&&!m.defines.TP_ZEMIN){
      const k=(m.side===T.DoubleSide?2:0)|(q.castShadow?1:0); let b=kova.get(k); if(!b){ b=new Yigin(); kova.set(k,b); } b.ekle(G,DM(q),{hazir:true}); sil.push(q);
    } else if(!C&&!kose){
      const k=m.uuid+"|"+(q.castShadow?1:0); if(!oteki.has(k)) oteki.set(k,{mat:m,cast:q.castShadow,parts:[]}); oteki.get(k).parts.push({g:G,m:DM(q)}); sil.push(q);
    }
  });
  sil.forEach(q=>q.parent&&q.parent.remove(q));
  const cik=[];
  kova.forEach((b,k)=>{ const me=new T.Mesh(b.bitir(),koseMalzeme(!!(k&2))); me.castShadow=!!(k&1); me.receiveShadow=true; me.name="birleşik"; root.add(me); cik.push(me); });
  const v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3();
  oteki.forEach(b=>{ let vc=0,ic=0; b.parts.forEach(p=>{ vc+=p.g.attributes.position.count; ic+=p.g.index?p.g.index.count:p.g.attributes.position.count; });
    const pos=new Float32Array(vc*3),nor=new Float32Array(vc*3),idx=vc>65000?new Uint32Array(ic):new Uint16Array(ic); let vo=0,io=0;
    b.parts.forEach(p=>{ const P=p.g.attributes.position,N=p.g.attributes.normal; nm.getNormalMatrix(p.m);
      for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P,i).applyMatrix4(p.m); const k=(vo+i)*3; pos[k]=v.x; pos[k+1]=v.y; pos[k+2]=v.z; if(N){ n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize(); nor[k]=n.x; nor[k+1]=n.y; nor[k+2]=n.z; } }
      if(p.g.index){ const I=p.g.index.array; for(let k=0;k<I.length;k++) idx[io+k]=I[k]+vo; io+=I.length; } else { for(let k=0;k<P.count;k++) idx[io+k]=vo+k; io+=P.count; }
      vo+=P.count; });
    const geo=new T.BufferGeometry(); geo.setAttribute("position",new T.BufferAttribute(pos,3)); geo.setAttribute("normal",new T.BufferAttribute(nor,3)); geo.setIndex(new T.BufferAttribute(idx,1)); geo.computeBoundingSphere();
    const me=new T.Mesh(geo,b.mat); me.castShadow=b.cast; me.receiveShadow=true; root.add(me); cik.push(me); });
  return cik;
}

/* ------------------------------------------------------------------ */
/* 4) İŞLEM HATTI                                                      */
/* ------------------------------------------------------------------ */
const FS_V="varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }";
const TM_GL=`
vec3 tpTon(vec3 c){ vec3 a=min(c,vec3(.62)); vec3 b=max(c-.62,0.); return a+.38*(1.-exp(-b/.40)); }
vec3 tpSrgb(vec3 c){ c=max(c,0.); return mix(c*12.92,1.055*pow(c,vec3(.41666))-.055,step(.0031308,c)); }
float tpIgn(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
`;
const HAVA={ // renk işleme önayarları
  gunduz:{poz:1.06,kont:1.10,doy:1.14,golge:"#5d6fb8",isik:"#fff3dc",gg:.10,ig:.10,parla:.34,esik:.98,vin:.13,ao:"#4a4f86"},
  kis:{poz:1.06,kont:1.10,doy:1.16,golge:"#4f74cf",isik:"#fff4ea",gg:.13,ig:.07,parla:.32,esik:1.0,vin:.10,ao:"#5068ad"},
  gunbatimi:{poz:1.06,kont:1.10,doy:1.16,golge:"#6a4f9e",isik:"#ffd2a0",gg:.16,ig:.18,parla:.52,esik:.86,vin:.26,ao:"#54387a"},
  gece:{poz:1.22,kont:1.06,doy:1.12,golge:"#2e4aa0",isik:"#ffdfae",gg:.18,ig:.12,parla:.85,esik:.58,vin:.32,ao:"#1c2656"}
};
function hat(renderer,o){
  o=o||{}; if(!GL_SOR) renderer.debug.checkShaderErrors=false; const gl=renderer.getContext(), w2=renderer.capabilities.isWebGL2;
  const ext=renderer.extensions; const tamF=w2&&ext.has("EXT_color_buffer_float"), yariF=w2&&(tamF||ext.has("EXT_color_buffer_half_float"));
  if(!w2||!yariF) return null;
  let D={kademe:o.kademe==null?2:o.kademe,olcek:o.olcek||1}, W=0,H=0,pr=1, hedef=null,r11=tamF,d1=null,d2=null,b=[],ao=null,ao2=null, bozuk=false;
  const fsS=new T.Scene(), fsC=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const tri=new T.BufferGeometry(); tri.setAttribute("position",new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)); tri.setAttribute("uv",new T.BufferAttribute(new Float32Array([0,0,2,0,0,2]),2));
  const fsM=new T.Mesh(tri,null); fsM.frustumCulled=false; fsS.add(fsM); fsS.autoUpdate=false; fsM.matrixAutoUpdate=false;
  const sm=(f,u,df)=>new T.ShaderMaterial({vertexShader:FS_V,fragmentShader:f,uniforms:u,defines:df||{},depthTest:false,depthWrite:false,toneMapped:false});
  const px=()=>({value:new T.Vector2()});
  const mAsagi=sm(`varying vec2 vUv; uniform sampler2D tS; uniform vec2 uPx; uniform float uEsik;
   vec3 s(vec2 o){ return min(texture2D(tS,vUv+o*uPx).rgb,vec3(12.)); }
   void main(){ vec3 c=s(vec2(0.))*4.+s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)); c*=.125;
    #ifdef ESIK
     float m=max(c.r,max(c.g,c.b)); float k=max(0.,m-uEsik); c*=(k*k/(k+.35))/max(m,1e-4); c=c/(1.+max(c.r,max(c.g,c.b))*.12);
    #endif
    gl_FragColor=vec4(c,1.); }`,{tS:{value:null},uPx:px(),uEsik:{value:1}});
  const mEsik=mAsagi.clone(); mEsik.defines={ESIK:1}; mEsik.uniforms={tS:{value:null},uPx:px(),uEsik:{value:1}};
  const mYukari=sm(`varying vec2 vUv; uniform sampler2D tS; uniform vec2 uPx; uniform float uK;
   vec3 s(vec2 o){ return texture2D(tS,vUv+o*uPx).rgb; }
   void main(){ vec3 c=s(vec2(-1.,0.))+s(vec2(1.,0.))+s(vec2(0.,-1.))+s(vec2(0.,1.))+2.*(s(vec2(-.5,-.5))+s(vec2(.5,-.5))+s(vec2(-.5,.5))+s(vec2(.5,.5)));
    gl_FragColor=vec4(c/12.*uK,1.); }`,{tS:{value:null},uPx:px(),uK:{value:1}});
  mYukari.blending=T.CustomBlending; mYukari.blendEquation=T.AddEquation; mYukari.blendSrc=T.OneFactor; mYukari.blendDst=T.OneFactor; mYukari.transparent=true;
  const mAO=sm(`varying vec2 vUv; uniform sampler2D tD; uniform vec2 uPx; uniform vec4 uPr; uniform vec2 uNF; uniform float uR; uniform float uG;
   float vz(vec2 u){ float d=texture2DLodEXT(tD,u,0.).x; return uNF.x*uNF.y/((uNF.y-uNF.x)*d-uNF.y); }
   vec3 vp(vec2 u){ float z=vz(u); return vec3((u*2.-1.+uPr.zw)*uPr.xy*-z,z); }
   float b2(vec2 a){ a=floor(a); return fract(a.x*.5+a.y*a.y*.75); }
   void main(){
    vec3 p=vp(vUv); if(-p.z>uNF.y*.8){ gl_FragColor=vec4(1.); return; }
    vec3 r=vp(vUv+vec2(uPx.x,0.))-p,l=p-vp(vUv-vec2(uPx.x,0.)),t=vp(vUv+vec2(0.,uPx.y))-p,q=p-vp(vUv-vec2(0.,uPx.y));
    vec3 dx=abs(r.z)<abs(l.z)?r:l, dy=abs(t.z)<abs(q.z)?t:q; vec3 n=normalize(cross(dx,dy));
    vec2 rad=uR/(-p.z*uPr.xy)*.5; rad=min(rad,vec2(.09)); float a=(b2(gl_FragCoord.xy*.5)*.25+b2(gl_FragCoord.xy))*6.2832, oc=0.;
    for(int i=0;i<ORNEK;i++){ float k=(float(i)+.6)/float(ORNEK); float th=a+float(i)*2.39996; vec2 o=vec2(cos(th),sin(th))*sqrt(k)*rad;
      vec3 v=vp(vUv+o)-p; float d2=dot(v,v), f=max(0.,1.-d2/(uR*uR)); oc+=f*f*max(0.,dot(v,n)-.012*uR-.0012*-p.z)/sqrt(d2+.0004); }
    float s=1.-clamp(oc*uG/float(ORNEK),0.,1.); gl_FragColor=vec4(vec3(s),1.); }`,
   {tD:{value:null},uPx:px(),uPr:{value:new T.Vector4()},uNF:{value:new T.Vector2()},uR:{value:1.9},uG:{value:7}},{ORNEK:9});
  const mAOb=sm(`varying vec2 vUv; uniform sampler2D tS; uniform vec2 uPx; void main(){ float c=texture2D(tS,vUv+uPx*vec2(-1.5,-1.5)).r+texture2D(tS,vUv+uPx*vec2(.5,-1.5)).r+texture2D(tS,vUv+uPx*vec2(-1.5,.5)).r+texture2D(tS,vUv+uPx*.5).r; gl_FragColor=vec4(vec3(c*.25),1.); }`,{tS:{value:null},uPx:px()});
  const mSon=sm(TM_GL+`varying vec2 vUv; uniform sampler2D tS,tB,tO,tD,tA; uniform vec2 uPx,uPb,uPo,uNF; uniform float uParla,uPoz,uKont,uDoy,uGG,uIG,uVin,uKes,uSol,uMin,uT; uniform vec3 uGolge,uIsik,uAoR,uSolR,uFok;
   vec3 S(vec2 u){ vec3 c=texture2D(tS,u).rgb; return c/(1.+max(c.r,max(c.g,c.b))); }
   vec3 G(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),.02); }
   float L(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
   vec3 cadir(sampler2D t,vec2 u,vec2 p){ return (texture2D(t,u+p*vec2(-.5,-.5)).rgb+texture2D(t,u+p*vec2(.5,-.5)).rgb+texture2D(t,u+p*vec2(-.5,.5)).rgb+texture2D(t,u+p*vec2(.5,.5)).rgb)*.25; }
   void main(){
    vec3 m=S(vUv);
    #ifdef YUMUSAT
     vec3 nw=S(vUv+uPx*vec2(-1.,-1.)),ne=S(vUv+uPx*vec2(1.,-1.)),sw=S(vUv+uPx*vec2(-1.,1.)),se=S(vUv+uPx);
     float lw=L(nw),le=L(ne),lsw=L(sw),lse=L(se),lm=L(m); float mn=min(lm,min(min(lw,le),min(lsw,lse))),mx=max(lm,max(max(lw,le),max(lsw,lse)));
     vec2 di=vec2(-((lw+le)-(lsw+lse)),((lw+lsw)-(le+lse))); float rd=max((lw+le+lsw+lse)*.03125,.0078); float rc=1./(min(abs(di.x),abs(di.y))+rd); di=clamp(di*rc,-6.,6.)*uPx;
     vec3 a1=.5*(S(vUv+di*(1./3.-.5))+S(vUv+di*(2./3.-.5))); vec3 a2=a1*.5+.25*(S(vUv-di*.5)+S(vUv+di*.5)); float lb=L(a2); vec3 r=(lb<mn||lb>mx)?a1:a2;
     m=mix(m,r,step(.018,mx-mn)); m=max(m+(m-(nw+ne+sw+se)*.25)*uKes,0.);
    #else
     vec3 o4=(S(vUv+uPx*vec2(-1.,0.))+S(vUv+uPx*vec2(1.,0.))+S(vUv+uPx*vec2(0.,-1.))+S(vUv+uPx*vec2(0.,1.)))*.25; m=max(m+(m-o4)*uKes,0.);
    #endif
    vec3 c=G(min(m,vec3(.97)));
    #ifdef ORTME
     float ao=texture2D(tA,vUv).r; c*=mix(uAoR,vec3(1.),ao);
    #endif
    #ifdef ODAK
     float bul=smoothstep(.30,.56,abs(vUv.y-uFok.z))*uMin;
     #ifdef DERIN
      float z=uNF.x*uNF.y/((uNF.y-uNF.x)*texture2D(tD,vUv).x-uNF.y); bul=max(bul,smoothstep(uFok.y,uFok.y*2.6,abs(-z-uFok.x))*uMin);
     #endif
     if(bul>.004) c=mix(c,cadir(tO,vUv,uPo),clamp(bul,0.,1.));
    #endif
    c+=cadir(tB,vUv,uPb*1.5)*uParla;
    c=tpTon(c*uPoz);
    float l=dot(c,vec3(.2126,.7152,.0722));
    c=mix(vec3(l),c,uDoy); c=max(c,0.);
    c=mix(c,c*uGolge*2.1+uGolge*.02,uGG*(1.-smoothstep(0.,.45,l))); c=mix(c,c*uIsik*1.04,uIG*smoothstep(.35,1.,l));
    vec3 g=tpSrgb(c); g=mix(g,g*g*(3.-2.*g),(uKont-1.)*1.6);
    vec2 q=vUv-.5; g*=1.-uVin*smoothstep(.18,.72,dot(q,q)*1.9);
    g=mix(g,uSolR,uSol); g+=(tpIgn(gl_FragCoord.xy)-.5)/255.;
    gl_FragColor=vec4(g,1.); }`,
   {tS:{value:null},tB:{value:null},tO:{value:null},tD:{value:null},tA:{value:null},uPx:px(),uPb:px(),uPo:px(),uNF:{value:new T.Vector2()},uParla:{value:.35},uPoz:{value:1},uKont:{value:1.08},uDoy:{value:1.1},uGG:{value:.1},uIG:{value:.1},uVin:{value:.2},uKes:{value:.25},uSol:{value:0},uMin:{value:.55},uT:{value:0},
    uGolge:{value:new T.Color()},uIsik:{value:new T.Color()},uAoR:{value:new T.Color()},uSolR:{value:new T.Color()},uFok:{value:new T.Vector3(40,16,.5)}});
  const ciz=(mat,rt,sil)=>{ fsM.material=mat; renderer.setRenderTarget(rt); const a=renderer.autoClear; renderer.autoClear=sil!==false; renderer.render(fsS,fsC); renderer.autoClear=a; };
  /* R11F_G11F_B10F: 16F'nin yarısı kadar bellek. three r128 bunu doğrudan bilmediği için kurulum anında biçimi değiştiririz. */
  function kurRT(rt,kucuk){
    const p1=gl.texImage2D,p2=gl.renderbufferStorageMultisample;
    if(kucuk){
      gl.texImage2D=function(t,l,i,w,h,bd,f,ty,dt){ if(arguments.length===9&&i===gl.RGBA16F) return p1.call(gl,t,l,gl.R11F_G11F_B10F,w,h,bd,gl.RGB,gl.HALF_FLOAT,dt); return p1.apply(gl,arguments); };
      gl.renderbufferStorageMultisample=function(t,s,i,w,h){ return p2.call(gl,t,s,i===gl.RGBA16F?gl.R11F_G11F_B10F:i,w,h); };
    }
    let ok=false; try{ renderer.setRenderTarget(rt); ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE; }catch(e){ ok=false; }
    finally{ if(kucuk){ delete gl.texImage2D; delete gl.renderbufferStorageMultisample; } renderer.setRenderTarget(null); }
    return ok;
  }
  const secen={format:null,type:null,minFilter:null,magFilter:null,depthBuffer:false,stencilBuffer:false,generateMipmaps:false};
  function yeniRT(w,h,extra){ const s=Object.assign({},secen,{format:T.RGBAFormat,type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter},extra||{}); w=Math.max(2,Math.round(w)); h=Math.max(2,Math.round(h));
    const ms=s.ms; delete s.ms; const rt=ms? new T.WebGLMultisampleRenderTarget(w,h,s) : new T.WebGLRenderTarget(w,h,s); if(ms) rt.samples=ms; return rt; }
  function birak(){ [hedef,d1,d2,ao,ao2].concat(b).forEach(r=>{ if(r){ if(r.depthTexture) r.depthTexture.dispose(); r.dispose(); } }); hedef=d1=d2=ao=ao2=null; b=[]; }
  function kurHepsi(){
    birak(); const k=D.kademe, w=W*pr*D.olcek,h=H*pr*D.olcek; if(w<4||h<4) return;
    const ms=k>=2? Math.min(4,renderer.capabilities.maxSamples||4) : 0, derin=k>=2;
    for(let deneme=0;deneme<3;deneme++){
      hedef=yeniRT(w,h,{depthBuffer:true,ms}); if(derin){ hedef.depthTexture=new T.DepthTexture(hedef.width,hedef.height); hedef.depthTexture.type=T.UnsignedIntType; hedef.depthTexture.format=T.DepthFormat; hedef.depthTexture.minFilter=hedef.depthTexture.magFilter=T.NearestFilter; }
      if(kurRT(hedef,r11)) break; hedef.dispose(); hedef=null; if(r11) r11=false; else { bozuk=true; return; }
    }
    const R=(a,c)=>{ const r=yeniRT(a,c); if(!kurRT(r,r11)) bozuk=true; return r; };
    d1=R(w/2,h/2); d2=R(w/4,h/4); const nb=k>=2?4:3; const b0=k>=2?4:8; for(let i=0;i<nb;i++) b.push(R(w/(b0<<i),h/(b0<<i)));
    if(k>=2){ const s8={type:T.UnsignedByteType}; ao=yeniRT(w/2,h/2,s8); ao2=yeniRT(w/2,h/2,s8); }
    mSon.defines={}; if(k<2) mSon.defines.YUMUSAT=1; if(k>=2) mSon.defines.ORTME=1; mSon.defines.ODAK=1; if(k>=2) mSon.defines.DERIN=1; mSon.needsUpdate=true;
    mAO.defines.ORNEK=k>=3?14:9; mAO.needsUpdate=true;
    mSon.uniforms.uKes.value= D.olcek<1? .42 : k>=2? .16 : .24;
  }
  const API={
    get bozuk(){ return bozuk; }, son:mSon, hava:null, istat:{cagri:0,ucgen:0},
    boyut(w,h,p){ if(w===W&&h===H&&p===pr&&hedef) return; W=w; H=h; pr=p; kurHepsi(); },
    kalite(k,s){ if(k===D.kademe&&s===D.olcek&&hedef) return; D={kademe:k,olcek:s}; kurHepsi(); },
    renk(ad,ek){ const a=Object.assign({},HAVA[ad]||HAVA.gunduz,ek||{}); API.hava=a; const u=mSon.uniforms; u.uPoz.value=a.poz; u.uKont.value=a.kont; u.uDoy.value=a.doy; u.uGolge.value.set(a.golge); u.uIsik.value.set(a.isik); u.uGG.value=a.gg; u.uIG.value=a.ig; u.uParla.value=a.parla; mEsik.uniforms.uEsik.value=a.esik; u.uVin.value=a.vin; u.uAoR.value.copy(lin(a.ao)); },
    odak(uzak,aralik,y,guc){ mSon.uniforms.uFok.value.set(uzak,aralik,y==null?.5:y); if(guc!=null) mSon.uniforms.uMin.value=guc; },
    karart(k,renk){ mSon.uniforms.uSol.value=clamp(k,0,1); if(renk) mSon.uniforms.uSolR.value.set(renk); },
    ciz(scene,cam){
      if(bozuk||!hedef){ renderer.setRenderTarget(null); renderer.render(scene,cam); return; }
      const k=D.kademe; renderer.setRenderTarget(hedef); renderer.render(scene,cam); API.istat.cagri=renderer.info.render.calls; API.istat.ucgen=renderer.info.render.triangles;
      const sh=renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate=false;
      const gec=(mat,src,dst,sil)=>{ mat.uniforms.tS.value=src.texture; mat.uniforms.uPx.value.set(1/src.width,1/src.height); ciz(mat,dst,sil); };
      gec(mAsagi,hedef,d1); gec(mAsagi,d1,d2);
      gec(mEsik,k>=2?d1:d2,b[0]); for(let i=1;i<b.length;i++) gec(mAsagi,b[i-1],b[i]);
      for(let i=b.length-1;i>0;i--){ mYukari.uniforms.uK.value=.85; gec(mYukari,b[i],b[i-1],false); }
      const u=mSon.uniforms;
      if(k>=2){
        const P=cam.projectionMatrix.elements; mAO.uniforms.tD.value=hedef.depthTexture; mAO.uniforms.uPx.value.set(1/hedef.width,1/hedef.height); mAO.uniforms.uPr.value.set(1/P[0],1/P[5],P[8],P[9]); mAO.uniforms.uNF.value.set(cam.near,cam.far);
        ciz(mAO,ao); gec(mAOb,ao,ao2); u.tA.value=ao2.texture; u.tD.value=hedef.depthTexture; u.uNF.value.set(cam.near,cam.far);
      }
      u.tS.value=hedef.texture; u.uPx.value.set(1/hedef.width,1/hedef.height); u.tB.value=b[0].texture; u.uPb.value.set(1/b[0].width,1/b[0].height); u.tO.value=d2.texture; u.uPo.value.set(1/d2.width,1/d2.height);
      ciz(mSon,null); renderer.shadowMap.autoUpdate=sh;
    },
    /* ısıtma listesi: sahne kendi hedefinde, tam ekran geçişleri kendi hedeflerinde derlenir */
    isitL(scene,cam){ if(bozuk||!hedef) return [{sahne:scene,kamera:cam,hedef:null}]; const T1=L=>{ const q=new T.Scene(); L.forEach(m=>q.add(new T.Mesh(tri,m))); return q; };
      return [{sahne:scene,kamera:cam,hedef},{sahne:T1([mAsagi,mEsik,mYukari].concat(D.kademe>=2?[mAO,mAOb]:[])),kamera:fsC,hedef:d1},{sahne:T1([mSon]),kamera:fsC,hedef:null}]; },
    aoAyar(r,g){ mAO.uniforms.uR.value=r; mAO.uniforms.uG.value=g; },
    birak(){ birak(); [mAsagi,mEsik,mYukari,mAO,mAOb,mSon].forEach(m=>m.dispose()); tri.dispose(); }
  };
  API.renk("gunduz");
  return API;
}

/* ISITMA: three r128 her programı sırayla derletip sonucunu bekler. Burada hepsi birden başlatılır, ekran kartı aynı anda derler;
   bitince üniformlar bağlanır. O sırada ana iş parçacığı boştur, perde takılmadan oynar. Beklerken bu sahneler çizilmemeli.
   isit(çizici,[{sahne,kamera,hedef}],enÇok) ya da isit(çizici,sahne,kamera,hatVar,enÇok); hatVar: sahne işlem hattının doğrusal hedefine çizilecek */
/* gölgelendirici hata sorgusu sürücüyü bekletir: yalnız adres satırında gl=1 varken açık */
const GL_SOR=/[?&]gl=1/.test(location.search), DERLEME={hata:0};   // hata: bu cihazda kurulamayan program sayısı
function isit(r,L,b,hatVar,enCok){
  let gec=null; if(Array.isArray(L)) enCok=b; else { gec=hatVar?new T.WebGLRenderTarget(4,4):null; L=[{sahne:L,kamera:b,hedef:gec}]; } const son=x=>{ if(gec) gec.dispose(); return x; };
  L.forEach(q=>{ let n=0; q.sahne.traverse(()=>n++); if(n>300&&!q.sahne._sey){ q.sahne._sey=true; setTimeout(()=>seyrelt(q.sahne),2000); } });   // büyük sahneler açıldıktan sonra seyreltilir
  if(!GL_SOR) r.debug.checkShaderErrors=false; const gl=r.getContext(), ek=gl.getExtension("KHR_parallel_shader_compile"); if(!ek||GL_SOR||gl.isContextLost()) return Promise.resolve(son(false));
  const sor=gl.getProgramParameter, yeni=new Set(), mal=new Set(), eski=r.getRenderTarget();
  gl.getProgramParameter=function(p,n){ if(n===gl.ACTIVE_UNIFORMS){ yeni.add(p); return 0; } return sor.call(gl,p,n); };
  try{ L.forEach(q=>{ r.setRenderTarget(q.hedef||null); r.compile(q.sahne,q.kamera); q.sahne.traverse(n=>{ if(n.material) [].concat(n.material).forEach(x=>mal.add(x)); }); }); }
  catch(e){ console.warn("ısıtma",e); } finally{ delete gl.getProgramParameter; r.setRenderTarget(eski); }
  const P=r.info.programs.filter(p=>yeni.has(p.program)), t0=performance.now();
  return new Promise(coz=>{
    const bagla=()=>{ P.forEach(p=>{ if(!p.program) return; if(sor.call(gl,p.program,gl.LINK_STATUS)===false){ DERLEME.hata++; console.warn("gölgelendirici kurulamadı",p.name,String(gl.getProgramInfoLog(p.program)).slice(0,300)); } const u=p.getUniforms(), y=new u.constructor(gl,p.program); u.seq=y.seq; u.map=y.map; }); mal.forEach(m=>{ const q=r.properties.get(m); q.currentProgram=undefined; q.lightsStateVersion=-1; q.__version=-1; });   /* __version: ışıksız malzemede de programı yeniden seçtirir */ coz(son(true)); };
    const bak=()=>{ if(gl.isContextLost()) return coz(son(false)); if(performance.now()-t0<(enCok||20000)&&P.some(p=>p.program&&!sor.call(gl,p.program,ek.COMPLETION_STATUS_KHR))) return void setTimeout(bak,16); bagla(); }; bak(); });
}

/* ------------------------------------------------------------------ */
/* 5) DOĞA                                                             */
/* ------------------------------------------------------------------ */
/* Kıyı çizgisi: yuvarlatılmış dikdörtgen + gürültü. Ada ağı ve su gölgelendiricisi aynı eğriyi kullanır. */
function kiyi(cx,cz,hx,hz,r,gen){
  const sapma=(x,z)=>gen*(Math.sin(x*.29+1.3)*.42+Math.sin(z*.33+.4)*.4+Math.sin((x+z)*.17+2.1)*.5+Math.sin((x-z)*.52)*.16);
  const kenar=[]; // [x,z,nx,nz] saat yönü
  const ekle=(x,z,nx,nz)=>kenar.push([x,z,nx,nz]);
  const duz=(x0,z0,x1,z1,nx,nz)=>{ const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.5)); for(let i=0;i<n;i++){ const t=i/n; ekle(x0+(x1-x0)*t,z0+(z1-z0)*t,nx,nz); } };
  const kose=(x,z,a0)=>{ const n=7; for(let i=0;i<n;i++){ const a=a0+Math.PI/2*i/n; ekle(x+Math.cos(a)*r,z+Math.sin(a)*r,Math.cos(a),Math.sin(a)); } };
  duz(cx+hx,cz-hz+r,cx+hx,cz+hz-r,1,0); kose(cx+hx-r,cz+hz-r,0);
  duz(cx+hx-r,cz+hz,cx-hx+r,cz+hz,0,1); kose(cx-hx+r,cz+hz-r,Math.PI/2);
  duz(cx-hx,cz+hz-r,cx-hx,cz-hz+r,-1,0); kose(cx-hx+r,cz-hz+r,Math.PI);
  duz(cx-hx+r,cz-hz,cx+hx-r,cz-hz,0,-1); kose(cx+hx-r,cz-hz+r,Math.PI*1.5);
  const sd=(x,z)=>{ const qx=Math.abs(x-cx)-(hx-r),qz=Math.abs(z-cz)-(hz-r); return Math.hypot(Math.max(qx,0),Math.max(qz,0))+Math.min(Math.max(qx,qz),0)-r; };
  return {cx,cz,hx,hz,r,gen,sapma,kenar,sd,ic:(x,z,pay)=>sd(x,z)<-(pay||0)};
}
/* Ada: çim düzlüğü, yumuşak kumsal, ıslak kum ve su altı eteği. Tek ağ, tek çizim. */
function ada(o){
  const K=o.kiyi, su=o.suY, gece=o.gece, RN=tohum(5);
  const c=h=>lin(h), cim=c(o.cim), cim2=c(o.cim2||o.cim), kum=c(o.kum||"#f4d49a"), islak=c(o.islak||"#c99a63"), dip=c(o.dip||"#6fc7bf"), toprak=c(o.toprak||"#9a7149");
  const kul=x=>x.clone().multiplyScalar(gece?.62:1);
  const prof=[ // [dışa mesafe, yükseklik, renk, pürüz]
    [-1.6,0,kul(cim),.95],[-.55,.0,kul(cim2),.95],[-.12,-.02,kul(cim2),.95],[.1,-.16,kul(toprak),.95],[.35,-.24,kul(kum),.95],
    [1.35,-.36,kul(kum),.96],[2.5,-.60,kul(kum),.9],[3.15,su+.05,kul(islak),.5],[3.7,su-.16,kul(islak),.4],[5.6,su-.75,kul(dip),.8],[9,su-1.7,kul(dip),.8]];
  const P=K.kenar,M=P.length,Np=prof.length, pos=[],col=[],mat=[],idx=[],nor=[];
  const it=(x,y,z,cc,pu,kar)=>{ pos.push(x,y,z); col.push(g2(cc.r),g2(cc.g),g2(cc.b),255); mat.push(Math.round(pu*255),0,0,kar?255:0); return pos.length/3-1; };
  const ring=[]; // su çizgisi noktaları (mesafe haritası için)
  for(let i=0;i<M;i++){ const [x,z,nx,nz]=P[i], s=K.sapma(x,z), gn=1+.16*Math.sin(i*.7)+.12*Math.sin(i*.31+2);
    let dar=1; if(o.dar) for(const [dx,dz,dr,dk] of o.dar){ const u=((x-dx)*(x-dx)+(z-dz)*(z-dz))/(dr*dr); dar-=(1-dk)*Math.exp(-u); }
    for(let j=0;j<Np;j++){ const [d,h,cc,pu]=prof[j]; const w=j<4? s*(j/8)*.35 : s*.55*dar+ (d-.1)*(gn*dar-1); const e=d+w, ton=1+(RN()-.5)*.05; const cx=cc.clone().multiplyScalar(ton); it(x+nx*e,h,z+nz*e,cx,pu,j<7); }
  }
  for(let i=0;i<M;i++){ const n=(i+1)%M; for(let j=0;j<Np-1;j++){ const a=i*Np+j,b=n*Np+j; idx.push(a,b,a+1,b,b+1,a+1); } }
  // iç düzlük: iç halkadan merkeze yelpaze (düz olduğu için yeterli)
  const mk=it(K.cx,0,K.cz,kul(cim),.95,true); for(let i=0;i<M;i++){ const n=(i+1)%M; idx.push(mk,n*Np,i*Np); }
  const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals();
  const N=g.attributes.normal; const terst=N.getY(mk)<0; if(terst){ for(let k=0;k<idx.length;k+=3){ const q=idx[k+1]; idx[k+1]=idx[k+2]; idx[k+2]=q; } g.setIndex(idx); g.computeVertexNormals(); }
  g.setAttribute("aCol",new T.BufferAttribute(new Uint8Array(col),4,true)); g.setAttribute("aMat",new T.BufferAttribute(new Uint8Array(mat),4,true)); g.setAttribute("aEmi",new T.BufferAttribute(new Uint8Array(col.length),4,true));
  const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.95}); m.defines.TP_KOSE=1; m.defines.TP_ZEMIN=(o.doku==null?.34:o.doku).toFixed(2); if(o.parilti) m.defines.TP_PARILTI=1;
  const me=new T.Mesh(g,m); me.receiveShadow=true; me.castShadow=false; me.userData.dyn=true; me.name="ada";
  // su hattı eğrisi: profilin su yüksekliğini kestiği uzaklık
  for(let i=0;i<M;i++){ const a=i*Np; for(let j=0;j<Np-1;j++){ const y0=pos[(a+j)*3+1],y1=pos[(a+j+1)*3+1]; if(y0>=su&&y1<su){ const t=(y0-su)/(y0-y1); ring.push([lerp(pos[(a+j)*3],pos[(a+j+1)*3],t),lerp(pos[(a+j)*3+2],pos[(a+j+1)*3+2],t)]); break; } } }
  return {mesh:me,ring};
}
/* Kıyıya uzaklık haritası (0..1, karekök kodlu). ek: [[x,z,r],...] daire biçimli kayalıklar */
function kiyiHaritasi(ring,o){
  const N=o.n||160, x0=o.x0,z0=o.z0,bx=o.bx,bz=o.bz, d=new Uint8Array(N*N*4), M=ring.length, ek=o.ek||[], on=o.on; // on(x,z): kaba uzaklık, açık denizi ve iç karayı hızla geçer
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){
    const x=x0+bx*(i+.5)/N, z=z0+bz*(j+.5)/N; let best=1e9, ic=false; const kaba=on?on(x,z):0;
    if(on&&kaba<-5){ best=9; ic=true; } else if(on&&kaba>25){ best=400; } else for(let k=0,q=M-1;k<M;q=k++){ const a=ring[k],b=ring[q]; const ex=b[0]-a[0],ez=b[1]-a[1],wx=x-a[0],wz=z-a[1]; let t=(wx*ex+wz*ez)/(ex*ex+ez*ez||1); t=t<0?0:t>1?1:t; const dx=wx-ex*t,dz=wz-ez*t,e=dx*dx+dz*dz; if(e<best) best=e;
      if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]) ic=!ic; }
    let u=Math.sqrt(best)*(ic?-1:1); for(const [ex,ez,er] of ek){ const e=Math.hypot(x-ex,z-ez)-er; if(e<u) u=e; }
    const v=u<0? .1*(1+Math.max(-1,u/3)) : .1+.9*Math.sqrt(Math.min(1,u/18)); const k=(j*N+i)*4; d[k]=Math.round(255*clamp(v,0,1)); d[k+1]=d[k+2]=0; d[k+3]=255;
  }
  const t=new T.DataTexture(d,N,N,T.RGBAFormat); t.minFilter=t.magFilter=T.LinearFilter; t.wrapS=t.wrapT=T.ClampToEdgeWrapping; t.needsUpdate=true; return t;
}
const SU={ // renkler: sığ, orta, derin, ufuk, tepe, köpük
  yaz:["#86f2dc","#2fcbd0","#1184bd","#d9f4ff","#6bb6ee","#ffffff"], bahar:["#8ff0de","#35c6cf","#1a86ba","#e2f3ff","#79bcec","#ffffff"], guz:["#93e2d2","#3fb0bd","#23709f","#e6e9ee","#8fb0cf","#fffaf2"],
  kis:["#a5ecef","#43b6d0","#1c6fa6","#e4f1fb","#8db9e4","#ffffff"], gunbatimi:["#f3c9a8","#7fb0bd","#3b5d96","#ffb98a","#7a6cc0","#fff0dc"], gece:["#2e7f95","#164f77","#0a2147","#27457c","#0b1638","#bfe0f2"]
};
function su(o){
  const p=(SU[o.renk]||SU.yaz).map(lin), sy=o.boy||520;
  const m=new T.ShaderMaterial({ fog:false, uniforms:Object.assign({ uK:{value:o.harita||null}, uKB:{value:new T.Vector4(o.x0||0,o.z0||0,1/(o.bx||1),1/(o.bz||1))}, uS:{value:p[0]},uO:{value:p[1]},uD:{value:p[2]},uU:{value:p[3]},uZ:{value:p[4]},uF:{value:p[5]}, uGK:{value:o.gunesGuc==null?1:o.gunesGuc}, uSis:{value:new T.Vector2(o.sis0||140,o.sis1||300)} },
      {tpT:U.tpT,tpNoise:U.tpNoise,tpSun:U.tpSun,tpGece:U.tpGece}),
    vertexShader:"varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",
    fragmentShader:GL_ORTAK+`varying vec3 vW; uniform sampler2D uK; uniform vec4 uKB; uniform vec3 uS,uO,uD,uU,uZ,uF,tpSun; uniform float uGK,tpGece; uniform vec2 uSis;
    float kiyi(vec2 p){ vec2 u=(p-uKB.xy)*uKB.zw; float v=texture2D(uK,clamp(u,.004,.996)).r; float d= v<.1? (v/.1-1.)*3. : pow((v-.1)/.9,2.)*18.; vec2 e=max(abs(u-.5)-.496,0.)/uKB.zw; return d+length(e); }
    void main(){
     vec2 p=vW.xz; float d=kiyi(p), t=tpT;
     vec4 n1=texture2D(tpNoise,p*.031+vec2(t*.0085,t*.0051)), n2=texture2D(tpNoise,p*.073-vec2(t*.0121,-t*.0073)), n3=texture2D(tpNoise,p*.0083+vec2(t*.002,0.));
     vec2 g=vec2(n1.r+n2.g-1.,n1.g+n2.r-1.); float dr=(n1.r-.5)+(n2.g-.5);
     vec3 V=normalize(cameraPosition-vW), N=normalize(vec3(g.x*.42,1.,g.y*.42));
     float dd=d+dr*2.2+(n3.r-.5)*5.;
     vec3 c=mix(uS,uO,smoothstep(-.2,4.6,dd)); c=mix(c,uD,smoothstep(4.,21.,dd));
     float ka=texture2D(tpNoise,p*.16+g*.10+vec2(t*.013,-t*.008)).b*texture2D(tpNoise,p*.117-g*.08-vec2(t*.010,t*.012)).b;
     c+=uF*smoothstep(.28,.72,ka)*exp(-max(d,0.)*.42)*.34*(1.-tpGece*.6);
     float ser=smoothstep(.60,.64,n2.r*.62+n1.g*.48)*smoothstep(2.5,9.,d); c=mix(c,c*1.09+uF*.035,ser*.75);
     float fr=.02+.98*pow(1.-max(dot(N,V),0.),5.); vec3 R=reflect(-V,N); vec3 gk=mix(uU,uZ,clamp(R.y*1.15,0.,1.)); c=mix(c,gk,clamp(fr*1.1+.10,0.,.75));
     vec4 n4=texture2D(tpNoise,p*.17+vec2(t*.019,-t*.013)), n5=texture2D(tpNoise,p*.26-vec2(t*.016,t*.021)); vec2 g2=vec2(n4.r+n5.g-1.,n4.g+n5.r-1.);
     vec3 H=normalize(V+tpSun); vec3 Nk=normalize(vec3(g.x*.45+g2.x*.95,1.,g.y*.45+g2.y*.95)); float sp=pow(max(dot(Nk,H),0.),mix(240.,420.,tpGece)); c+=mix(vec3(1.,.93,.78),vec3(.62,.78,1.),tpGece)*sp*uGK*mix(1.9,.75,tpGece);
     float pr=texture2D(tpNoise,p*.42+vec2(t*.02,-t*.017)).a*n1.r*n2.g; c+=uF*smoothstep(.30,.42,pr)*uGK*mix(.55,.22,tpGece)*smoothstep(1.,6.,d);
     float gol=1.-.22*tpBulut(p); c*=gol;
     float dal=n1.g*.9+n2.r*.6; float k1=d-.10-.16*sin(t*.9+p.x*.21+p.y*.17); float kop=1.-smoothstep(.0,.34,k1+ (dal-.75)*.55);
     float ph=d*.92-t*.34+dal*1.3; float hal=smoothstep(.80,.97,sin(ph*3.1416)*.5+.5)*smoothstep(5.2,.9,d)*smoothstep(.2,.8,d); hal*=smoothstep(.30,.62,texture2D(tpNoise,p*.21+t*.006).g+.12);
     c=mix(c,uF,clamp(max(kop,hal*.62),0.,1.)*mix(1.,.55,tpGece));
     float uz=length(cameraPosition-vW); c=mix(c,uU,smoothstep(uSis.x,uSis.y,uz));
     gl_FragColor=vec4(c,1.);
     #include <encodings_fragment>
    }` });
  const g=new T.PlaneGeometry(sy,sy); g.rotateX(-Math.PI/2);
  const me=new T.Mesh(g,m); me.position.set(o.cx||0,o.suY,o.cz||0); me.userData.dyn=true; me.name="deniz"; return me;
}
/* Gökyüzü kubbesi: güneş/ay, ufuk ışığı, akan bulutlar, yıldızlar */
const GOK={ yaz:["#4aa3ef","#a9dcff","#fdf6e6"], bahar:["#5aa9ee","#bfe3fb","#fff3ec"], guz:["#6f9fd6","#d5dfe8","#ffe9cf"], kis:["#6aa4e2","#cfe4f6","#fdf6f2"], gunbatimi:["#4a4aa8","#ff9d72","#ffd9a0"], gece:["#070d2a","#1a2b5e","#3b4f8e"] };
function gok(o){
  const p=(GOK[o.renk]||GOK.yaz).map(lin);
  const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{uA:{value:p[0]},uB:{value:p[1]},uC:{value:p[2]},tpT:U.tpT,tpNoise:U.tpNoise,tpSun:U.tpSun,tpGece:U.tpGece,uBl:{value:o.bulut==null?1:o.bulut},uDk:{value:o.dik||1}},
    vertexShader:"varying vec3 vD; void main(){ vD=normalize(position); vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=q.xyww; }",
    fragmentShader:`varying vec3 vD; uniform vec3 uA,uB,uC,tpSun; uniform float tpT,tpGece,uBl,uDk; uniform sampler2D tpNoise;
    void main(){ vec3 d=normalize(vD); float y=d.y; vec3 c=mix(uC,uB,smoothstep(-.04,.16,y*uDk)); c=mix(c,uA,smoothstep(.08,.75,y*uDk)); c=mix(c,uC*.9,smoothstep(0.,-.35,y));
     float s=max(dot(d,tpSun),0.); vec3 sr=mix(vec3(1.,.86,.62),vec3(.72,.82,1.),tpGece); c+=sr*(pow(s,8.)*.16+pow(s,64.)*.28); c+=sr*smoothstep(mix(.9988,.9991,tpGece),mix(.9994,.9995,tpGece),s)*mix(6.,2.4,tpGece);
     if(y>.02){ vec2 q=d.xz/(y+.16)*.16+vec2(tpT*.0016,tpT*.0005); float a=texture2D(tpNoise,q).r*.6+texture2D(tpNoise,q*2.3+.2).g*.28+texture2D(tpNoise,q*5.1).g*.12; float k=smoothstep(.50,.70,a)*smoothstep(.02,.22,y)*uBl; float g=texture2D(tpNoise,q+tpSun.xz*.02).r; vec3 bc=mix(uC,vec3(1.),.6)*mix(1.12,.86,smoothstep(.4,.8,g)); bc=mix(bc,uB*1.7,tpGece*.8); c=mix(c,bc,k*mix(.85,.35,tpGece)); }
     if(tpGece>.5&&y>0.){ vec2 q=vec2(atan(d.z,d.x)*3.,y*6.); float n=texture2D(tpNoise,q*1.7).a; float w=texture2D(tpNoise,q*1.7+vec2(.37,.11)).a; c+=vec3(.9,.95,1.)*smoothstep(.985,1.,n)*w*(.6+.4*sin(tpT*2.+w*40.))*1.6*smoothstep(0.,.25,y); }
     gl_FragColor=vec4(c,1.);
     #include <encodings_fragment>
    }`});
  const me=new T.Mesh(new T.SphereGeometry(300,32,20),m); me.frustumCulled=false; me.renderOrder=-1000; me.userData.dyn=true; me.name="gök"; return me;
}
/* Ortam yansıması: gökyüzünden PMREM (cam ve metal için) */
function ortamHaritasi(renderer,renk){ try{ const pm=new T.PMREMGenerator(renderer), s=new T.Scene(), k=gok({renk}); s.add(k); const yer=new T.Mesh(new T.CircleGeometry(200,24),new T.MeshBasicMaterial({color:lin(renk==="gece"?"#1a2440":"#8fb7b0"),side:T.DoubleSide})); yer.rotation.x=-Math.PI/2; yer.position.y=-6; s.add(yer); const rt=pm.fromScene(s,.03,.1,400); pm.dispose(); k.geometry.dispose(); k.material.dispose(); return rt.texture; }catch(e){ return null; } }

/* --- ağaçlar: tek geometri, köşe renkli, rüzgârda sallanır --- */
const AG=new Map();
function yaprakTopu(Y,x,y,z,r,c1,c2,seed,kar,taban){
  const g=new T.IcosahedronGeometry(1,2), P=g.attributes.position, C=new Float32Array(P.count*3), a=lin(c1),b=lin(c2),q=new T.Color(); const s=seed*7.3;
  for(let i=0;i<P.count;i++){ let px=P.getX(i),py=P.getY(i),pz=P.getZ(i); const k=1+.13*Math.sin(px*4.1+s)*Math.cos(pz*3.7+s*1.7)+.09*Math.sin(py*5.3+s*.6+px*2.2)+.05*Math.sin(pz*9.+px*8.+s);
    px*=k; py*=k*(py<0?.72:.96); pz*=k; P.setXYZ(i,px,py,pz); const t=clamp(py*.5+.5,0,1)*.85+.15*Math.sin(px*6+pz*5+s); q.copy(a).lerp(b,clamp(t,0,1)); C[i*3]=q.r; C[i*3+1]=q.g; C[i*3+2]=q.b; }
  g.computeVertexNormals(); const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(r,r*.94,r));
  Y.ekle(g,m,{r:1,g:1,b:1,pur:.92,met:0,col:new T.BufferAttribute(C,3),kar,ruz:v=>clamp((v.y-taban)*.055,0,.16)});
}
function govde(Y,h,r0,r1,c,egim){ const g=new T.CylinderGeometry(r1,r0,h,7,3); const P=g.attributes.position; for(let i=0;i<P.count;i++){ const t=(P.getY(i)+h/2)/h; P.setX(i,P.getX(i)+egim*t*t); if(t<.05){ P.setX(i,P.getX(i)*1.35); P.setZ(i,P.getZ(i)*1.35); } } g.computeVertexNormals(); const k=lin(c); Y.ekle(g,new T.Matrix4().makeTranslation(0,h/2,0),{r:k.r,g:k.g,b:k.b,pur:.92,met:0,ruz:v=>clamp(v.y*.02,0,.05)}); }
const AGAC={
  mese(Y,v,C,kar){ const r=tohum(v+3); govde(Y,.95,.13,.085,C.govde,.05*(v%3-1)); const n=5+v%2; yaprakTopu(Y,.03,1.38,0,.56,C.y1,C.y2,v,kar,.6);
    for(let i=0;i<n;i++){ const a=i/n*6.283+r()*.6,q=.34+r()*.12; yaprakTopu(Y,Math.cos(a)*q,1.12+r()*.34,Math.sin(a)*q,.30+r()*.12,C.y1,C.y2,v*5+i,kar,.6); } yaprakTopu(Y,-.05,1.78,.04,.34,C.y1,C.y2,v+40,kar,.6); },
  cam(Y,v,C,kar){ govde(Y,.55,.13,.1,C.govde,0); const kat=4; for(let i=0;i<kat;i++){ const rr=.78-.17*i,hh=.92-.08*i,y=.62+i*.50; const g=new T.ConeGeometry(1,1,11,2); const P=g.attributes.position,Co=new Float32Array(P.count*3),a=lin(C.c1),b=lin(C.c2),q=new T.Color();
      for(let k=0;k<P.count;k++){ const x=P.getX(k),y0=P.getY(k),z=P.getZ(k),an=Math.atan2(z,x),R=Math.hypot(x,z); const dis=1+.11*Math.sin(an*5.5+v+i)*sstep(.2,1,R); P.setXYZ(k,x*dis,y0-(R>.8?.10+.06*Math.sin(an*5.5+i):0),z*dis); q.copy(a).lerp(b,clamp(.15+R*.75+(y0<0?.12:0),0,1)); Co[k*3]=q.r; Co[k*3+1]=q.g; Co[k*3+2]=q.b; }
      g.computeVertexNormals(); Y.ekle(g,new T.Matrix4().compose(new T.Vector3(0,y+hh*.28,0),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),i*.9+v),new T.Vector3(rr,hh,rr)),{r:1,g:1,b:1,pur:.9,met:0,col:new T.BufferAttribute(Co,3),kar,ruz:w=>clamp((w.y-.4)*.03,0,.09)}); } },
  ciplak(Y,v,C,kar){ const r=tohum(v+9),k=lin(C.govde); govde(Y,1.0,.12,.07,C.govde,.04); const dal=(x,y,z,yaw,eg,L,rad)=>{ const g=new T.CylinderGeometry(rad*.45,rad,L,5); const q=new T.Quaternion().setFromEuler(new T.Euler(0,yaw,eg,"YXZ")); const d=new T.Vector3(0,L/2,0).applyQuaternion(q); Y.ekle(g,new T.Matrix4().compose(new T.Vector3(x+d.x,y+d.y,z+d.z),q,new T.Vector3(1,1,1)),{r:k.r,g:k.g,b:k.b,pur:.9,met:0,kar,ruz:w=>clamp(w.y*.03,0,.08)}); return [x+d.x*2,y+d.y*2,z+d.z*2]; };
    for(let i=0;i<6;i++){ const a=i*1.05+r()*.5, u=dal(.03,.62+i*.07,0,a,-.62-r()*.35,.55+r()*.2,.045); for(let j=0;j<2;j++) dal(u[0],u[1],u[2],a+(j?.8:-.8),-.35-r()*.4,.30,.022); } },
  palmiye(Y,v,C){ const n=7,k1=lin("#a87a45"),k2=lin("#8a6236"); let x=0,y=0; const eg=.045+.01*(v%3); for(let i=0;i<n;i++){ const g=new T.CylinderGeometry(.062-.002*i,.082-.003*i,.27,8); const m=new T.Matrix4().compose(new T.Vector3(x+eg*i*.25,y+.13,0),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-eg*i*.9),new T.Vector3(1,1,1)); const k=i%2?k1:k2; Y.ekle(g,m,{r:k.r,g:k.g,b:k.b,pur:.9,met:0,ruz:w=>clamp(w.y*.03,0,.09)}); x+=eg*i*.24; y+=.25; }
    const a1=lin(C.y1),a2=lin(C.y2); for(let i=0;i<9;i++){ const L=.98+.12*(i%3), g=new T.PlaneGeometry(1,1,7,2), P=g.attributes.position,Co=new Float32Array(P.count*3); for(let k=0;k<P.count;k++){ const u=P.getX(k)+.5,w=P.getY(k)*2; const gen=.16*Math.sin(Math.min(1,u*1.25+.12)*Math.PI*.94)+.015; P.setXYZ(k,u*L,.24*u-.86*u*u-Math.abs(w)*.07,w*gen); const q=a1.clone().lerp(a2,clamp(u*.8+.2*(1-Math.abs(w)),0,1)); Co[k*3]=q.r; Co[k*3+1]=q.g; Co[k*3+2]=q.b; } g.computeVertexNormals();
      const m=new T.Matrix4().compose(new T.Vector3(x,y,0),new T.Quaternion().setFromEuler(new T.Euler(0,i/9*6.283+(v%5)*.3,.12*(i%2))),new T.Vector3(1,1,1)); Y.ekle(g,m,{r:1,g:1,b:1,pur:.75,met:0,col:new T.BufferAttribute(Co,3),ruz:(w,s)=>clamp(.05+Math.hypot(w.x-x,w.z)*.22,0,.3)}); }
    const h=lin("#7a4a2c"); for(let i=0;i<3;i++) Y.ekle(new T.SphereGeometry(.075,8,6),new T.Matrix4().makeTranslation(x+Math.cos(i*2.1)*.09,y-.07,Math.sin(i*2.1)*.09),{r:h.r,g:h.g,b:h.b,pur:.8,met:0,ruz:.08}); }
};
const AGR={ mese:{govde:"#7d5538",y1:"#1f8a55",y2:"#7bd45e"}, kiraz:{govde:"#6d4636",y1:"#ee7fa6",y2:"#ffd9e6"}, guz1:{govde:"#74492d",y1:"#c9501f",y2:"#ffb03a"}, guz2:{govde:"#74492d",y1:"#b8372a",y2:"#f7793b"}, cam:{govde:"#6e4a2f",c1:"#0f5b46",c2:"#2f9a63"}, ciplak:{govde:"#7b5e4b"}, palmiye:{y1:"#178a4f",y2:"#78cf4f"} };
function agacGeo(tur,v,kar){ const k=tur+"|"+v+"|"+(kar?1:0); let g=AG.get(k); if(!g){ const Y=new Yigin(), f=tur==="kiraz"||tur==="guz1"||tur==="guz2"?"mese":tur; AGAC[f](Y,v,AGR[tur]||AGR.mese,!!kar); g=Y.bitir(); g.userData.ortak=true; AG.set(k,g); } return g; }
/* tek ağaç (dekor için) */
function agac(tur,v,kar){ const g=agacGeo(tur,v%3,kar), m=new T.Mesh(g,koseMalzeme(tur==="palmiye")); m.castShadow=true; m.receiveShadow=true; m.userData.dyn=true; return m; }
/* koru: aynı türden ağaçlar tek örneklenmiş çizim. liste:[{x,z,s,tur,v,a}] */
function koru(liste,kar){ const G=new T.Group(); G.userData.dyn=true; G.name="koru"; const g=new Map(); liste.forEach(q=>{ const k=q.tur+"|"+(q.v%3); if(!g.has(k)) g.set(k,[]); g.get(k).push(q); });
  const m=new T.Matrix4(),p=new T.Vector3(),r=new T.Quaternion(),s=new T.Vector3(),Yk=new T.Vector3(0,1,0),c=new T.Color();
  g.forEach((L,k)=>{ const [tur,v]=k.split("|"); const im=new T.InstancedMesh(agacGeo(tur,+v,kar),koseMalzeme(tur==="palmiye"),L.length); L.forEach((q,i)=>{ r.setFromAxisAngle(Yk,q.a||0); m.compose(p.set(q.x,q.y||0,q.z),r,s.set(q.s*(q.gx||1),q.s,q.s*(q.gx||1))); im.setMatrixAt(i,m); }); im.castShadow=true; im.receiveShadow=true; im.frustumCulled=false; im.userData.dyn=true; G.add(im); });
  return G; }

/* --- çim öbekleri ve kır çiçekleri --- */
function cim(o){ // o:{n,yer(rnd)->[x,z]|null, c1,c2, boy, kar}
  const r=tohum(o.seed||77), L=[]; let den=0; while(L.length<o.n&&den++<o.n*6){ const p=o.yer(r); if(p) L.push(p); } if(!L.length) return null;
  const pos=[],nor=[],col=[],mat=[]; const a=lin(o.c1),b=lin(o.c2);
  for(let i=0;i<5;i++){ const an=i/5*6.283,eg=.10+.05*(i%2),x=Math.cos(an)*.045,z=Math.sin(an)*.045,h=.17+.05*((i*3)%4)/3,w=.022; const dx=-Math.sin(an)*w,dz=Math.cos(an)*w;
    pos.push(x-dx,0,z-dz,x+dx,0,z+dz,x+Math.cos(an)*eg,h,z+Math.sin(an)*eg); for(let k=0;k<3;k++){ nor.push(0,127,0,0); const q=k===2?b:a; col.push(g2(q.r),g2(q.g),g2(q.b),255); mat.push(240,0,k===2?26:0,o.kar&&k===2?255:0); } }
  const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(pos,3)); g.setAttribute("normal",new T.BufferAttribute(new Int8Array(nor),4,true)); g.setAttribute("aCol",new T.BufferAttribute(new Uint8Array(col),4,true)); g.setAttribute("aMat",new T.BufferAttribute(new Uint8Array(mat),4,true)); g.setAttribute("aEmi",new T.BufferAttribute(new Uint8Array(col.length),4,true)); g.setIndex([...Array(15).keys()]);
  const im=new T.InstancedMesh(g,koseMalzeme(true),L.length), m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),Y=new T.Vector3(0,1,0);
  L.forEach((e,i)=>{ const k=(o.boy||1)*(.75+r()*.75); q.setFromAxisAngle(Y,r()*6.28); im.setMatrixAt(i,m.compose(p.set(e[0],e[2]||0,e[1]),q,s.set(k*1.15,k,k*1.15))); });
  im.receiveShadow=true; im.castShadow=false; im.frustumCulled=false; im.userData.dyn=true; im.name="çim"; return im; }
function cicek(o){ const r=tohum(o.seed||31),L=[]; let den=0; while(L.length<o.n&&den++<o.n*6){ const p=o.yer(r); if(p) L.push(p); } if(!L.length) return null;
  const Y=new Yigin(), sap=lin("#4d9a45"), mrk=lin("#ffd34d"); Y.ekle(new T.CylinderGeometry(.008,.01,.18,4),new T.Matrix4().makeTranslation(0,.09,0),{r:sap.r,g:sap.g,b:sap.b,pur:.9,met:0,ruz:.05});
  for(let i=0;i<5;i++){ const a=i/5*6.283; Y.ekle(new T.SphereGeometry(1,6,4),new T.Matrix4().compose(new T.Vector3(Math.cos(a)*.045,.195,Math.sin(a)*.045),new T.Quaternion().setFromEuler(new T.Euler(0,-a,.25)),new T.Vector3(.04,.013,.028)),{r:1,g:1,b:1,pur:.6,met:0,ruz:.07}); }
  Y.ekle(new T.SphereGeometry(.026,6,5),new T.Matrix4().makeTranslation(0,.205,0),{r:mrk.r,g:mrk.g,b:mrk.b,pur:.6,met:0,ruz:.07});
  const gr=Y.bitir(), RK=o.renkler||["#ff6f91","#ffffff","#ffd166","#b388ff","#ff8f5a"], G=new T.Group(); G.userData.dyn=true; const m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),Yk=new T.Vector3(0,1,0);
  RK.forEach((rk,ri)=>{ const A=L.filter((_,i)=>i%RK.length===ri); if(!A.length) return; const g=gr.clone(), C=g.attributes.aCol, c=lin(rk); for(let i=0;i<C.count;i++) if(C.getX(i)>=254&&C.getY(i)>=254&&C.getZ(i)>=254) C.setXYZ(i,g2(c.r),g2(c.g),g2(c.b));
    const im=new T.InstancedMesh(g,koseMalzeme(false),A.length); A.forEach((e,i)=>{ const k=(o.boy||1)*(.8+r()*.6); q.setFromAxisAngle(Yk,r()*6.28); im.setMatrixAt(i,m.compose(p.set(e[0],0,e[1]),q,s.set(k,k,k))); }); im.receiveShadow=true; im.frustumCulled=false; G.add(im); });
  return G; }

/* --- hava: kar, yağmur, yaprak, taç yaprağı, ateşböceği, polen. Hepsi köşe gölgelendiricisinde --- */
const HV={ kar:{n:900,boy:.16,hiz:[.35,-1.15,.2],sal:.55,c:["#ffffff","#e9f4ff"],sekil:0,al:.95}, yagmur:{n:900,boy:.34,hiz:[1.2,-15,.6],sal:0,c:["#cfe6ff","#a9cdf2"],sekil:1,al:.5}, yaprak:{n:110,boy:.30,hiz:[.9,-.75,.5],sal:1.1,c:["#f08a35","#d9482b","#f7c04a"],sekil:2,al:1},
  tac:{n:170,boy:.20,hiz:[.8,-.55,.45],sal:.9,c:["#ffc7dc","#ffe6ef","#ff9fc1"],sekil:2,al:1}, atesbocegi:{n:90,boy:.30,hiz:[.12,.04,.1],sal:1.4,c:["#fff29a","#c8ff8a"],sekil:3,al:1}, polen:{n:120,boy:.10,hiz:[.22,.05,.12],sal:.8,c:["#fffbe0","#ffffff"],sekil:3,al:.6} };
function hava(tur,o){
  const h=HV[tur]; if(!h) return null; o=o||{}; const n=Math.round(h.n*(o.yogun||1)), r=tohum(o.seed||13), s=new Float32Array(n*4), c=new Float32Array(n*3), pos=new Float32Array(n*3), rk=h.c.map(lin);
  for(let i=0;i<n;i++){ s[i*4]=r(); s[i*4+1]=r(); s[i*4+2]=r(); s[i*4+3]=r(); const q=rk[i%rk.length]; c[i*3]=q.r; c[i*3+1]=q.g; c[i*3+2]=q.b; }
  const g=new T.BufferGeometry(); g.setAttribute("position",new T.BufferAttribute(pos,3)); g.setAttribute("aS",new T.BufferAttribute(s,4)); g.setAttribute("aC",new T.BufferAttribute(c,3));
  const kut=o.kutu||[46,15,46], m=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:h.sekil===3?T.AdditiveBlending:T.NormalBlending,uniforms:{tpT:U.tpT,uM:{value:new T.Vector3()},uKt:{value:new T.Vector3(...kut)},uH:{value:new T.Vector3(...h.hiz)},uSl:{value:h.sal},uBy:{value:h.boy*(o.boy||1)},uPx:{value:900},uAl:{value:h.al}},defines:{SEKIL:h.sekil},
    vertexShader:`attribute vec4 aS; attribute vec3 aC; uniform float tpT,uSl,uBy,uPx; uniform vec3 uM,uKt,uH; varying vec3 vC; varying float vA; varying float vR;
    void main(){ vec3 b=aS.xyz*uKt+uH*(.75+.5*aS.w)*tpT; b.x+=sin(tpT*(.7+aS.w)+aS.x*40.)*uSl; b.z+=cos(tpT*(.6+aS.y)+aS.z*40.)*uSl;
      vec3 a=uM-vec3(uKt.x*.5,0.,uKt.z*.5); vec3 p; p.xz=mod(b.xz-a.xz,uKt.xz)+a.xz; p.y=mod(b.y,uKt.y);
      #if SEKIL==3
       p.y=.35+aS.y*3.2+sin(tpT*.8+aS.x*30.)*.35;
      #endif
      vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; vec2 e=abs(p.xz-uM.xz)/uKt.xz*2.; vA=(1.-smoothstep(.75,1.,max(e.x,e.y)))*smoothstep(0.,.6,p.y);
      #if SEKIL==3
       vA*=pow(.5+.5*sin(tpT*(1.4+aS.w*1.6)+aS.z*50.),3.);
      #endif
      vC=aC; vR=tpT*(1.+aS.w*2.)+aS.x*20.; gl_PointSize=clamp(uBy*(.6+.8*aS.w)*uPx/-mv.z,1.,64.); }`,
    fragmentShader:`varying vec3 vC; varying float vA; varying float vR; uniform float uAl; void main(){ vec2 q=gl_PointCoord*2.-1.; float a;
      #if SEKIL==0
       a=1.-smoothstep(.35,1.,length(q));
      #elif SEKIL==1
       a=(1.-smoothstep(.04,.14,abs(q.x+q.y*.10)))*(1.-smoothstep(.5,1.,abs(q.y)));
      #elif SEKIL==2
       float s=sin(vR),c=cos(vR); q=mat2(c,-s,s,c)*q; q.y/=max(.25,abs(cos(vR*.7))); a=1.-smoothstep(.82,.98,length(vec2(q.x*1.05,q.y*2.1+q.x*q.x*.4)));
      #else
       float d=length(q); a=exp(-d*d*5.)+.8*(1.-smoothstep(.1,.24,d));
      #endif
      a*=vA*uAl; if(a<.01) discard; gl_FragColor=vec4(vC*(SEKIL==3?1.7:1.),a);
      #include <encodings_fragment>
    }`});
  const p=new T.Points(g,m); p.frustumCulled=false; p.userData.dyn=true; p.renderOrder=5; p.name="hava:"+tur;
  p.userData.tik=(mx,mz,yuk)=>{ m.uniforms.uM.value.set(mx,0,mz); m.uniforms.uPx.value=yuk; };
  return p; }

/* --- martılar --- */
function martilar(o){
  const n=o.n||7, tri=[[0,0,.16, .02,.015,-.05, .55,.03,-.02],[.55,.03,-.02,.02,.015,-.05,.30,.02,-.12],[0,0,.16,-.55,.03,-.02,-.02,.015,-.05],[-.55,.03,-.02,-.30,.02,-.12,-.02,.015,-.05],[0,.03,.22,.05,0,0,-.05,0,0],[.05,0,0,0,.02,-.26,-.05,0,0]];
  const pos=new Float32Array(tri.flat()), g=new T.InstancedBufferGeometry(); g.setAttribute("position",new T.BufferAttribute(pos,3)); const r=tohum(o.seed||4), A=new Float32Array(n*4),B=new Float32Array(n*4);
  for(let i=0;i<n;i++){ A[i*4]=o.cx+(r()-.5)*o.yay; A[i*4+1]=o.cz+(r()-.5)*o.yay; A[i*4+2]=6+r()*o.yay*.34; A[i*4+3]=(o.y||9)+r()*4; B[i*4]=(.10+r()*.10)*(r()<.5?-1:1); B[i*4+1]=r()*6.28; B[i*4+2]=.8+r()*.5; B[i*4+3]=r()*6; }
  g.setAttribute("aA",new T.InstancedBufferAttribute(A,4)); g.setAttribute("aB",new T.InstancedBufferAttribute(B,4)); g.instanceCount=n;
  const m=new T.ShaderMaterial({side:T.DoubleSide,fog:false,uniforms:{tpT:U.tpT,uC:{value:lin(o.gece?"#7d8fb8":"#ffffff")}},
    vertexShader:`attribute vec4 aA,aB; uniform float tpT; varying float vK; void main(){ vec3 p=position*aB.z; float fl=sin(tpT*7.*aB.z+aB.w)*smoothstep(-.35,.5,sin(tpT*.5+aB.w)); float ka=abs(p.x); p.y+=ka*fl*.85+ka*ka*.25; p.x*=1.-abs(fl)*.18;
     float a=aB.y+tpT*aB.x; float s=sign(aB.x); float yw=-a+(s>0.?0.:3.14159); float bk=.32*s; p.xy=mat2(cos(bk),sin(bk),-sin(bk),cos(bk))*p.xy; float c=cos(yw),d=sin(yw); p.xz=vec2(c*p.x+d*p.z,-d*p.x+c*p.z);
     vec3 w=vec3(aA.x+cos(a)*aA.z,aA.w+sin(a*2.+aB.w)*.8,aA.y+sin(a)*aA.z)+p; vK=.72+.28*smoothstep(0.,.35,ka)+fl*.08; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader:`uniform vec3 uC; varying float vK; void main(){ gl_FragColor=vec4(uC*vK,1.);
      #include <encodings_fragment>
    }`});
  const me=new T.Mesh(g,m); me.frustumCulled=false; me.userData.dyn=true; me.name="martılar"; return me; }

/* --- gece ışık halesi: fener, pencere, deniz feneri. noktalar:[[x,y,z,r,renk],...] --- */
function haleler(L,o){ if(!L.length) return null; o=o||{}; const n=L.length,p=new Float32Array(n*3),c=new Float32Array(n*3),s=new Float32Array(n);
  L.forEach((q,i)=>{ p[i*3]=q[0]; p[i*3+1]=q[1]; p[i*3+2]=q[2]; s[i]=q[3]; const k=lin(q[4]||"#ffcf7a"); c[i*3]=k.r; c[i*3+1]=k.g; c[i*3+2]=k.b; });
  const g=new T.BufferGeometry(); g.setAttribute("position",new T.BufferAttribute(p,3)); g.setAttribute("aC",new T.BufferAttribute(c,3)); g.setAttribute("aR",new T.BufferAttribute(s,1));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,uniforms:{uPx:{value:900},uG:{value:o.guc||.55},uKi:{value:o.kirp||0},tpT:U.tpT},
    vertexShader:"attribute vec3 aC; attribute float aR; uniform float uPx,tpT,uKi; varying vec3 vC; void main(){ vC=aC*(.92+.08*sin(tpT*3.+position.x*5.)); float f=fract(position.x*3.7+position.z*2.9+position.y*1.3); vC*=mix(1.,.18+1.1*smoothstep(-.15,.5,sin(tpT*(1.6+f)+f*40.)),uKi); vec4 v=viewMatrix*modelMatrix*vec4(position,1.); v.z+=.25; gl_Position=projectionMatrix*v; gl_PointSize=clamp(aR*uPx/-v.z,2.,160.); }",
    fragmentShader:"varying vec3 vC; uniform float uG; void main(){ float d=length(gl_PointCoord*2.-1.); float a=pow(max(0.,1.-d),2.2)+.7*(1.-smoothstep(.12,.26,d)); if(a<.004) discard; gl_FragColor=vec4(vC*a*uG,a);\n#include <encodings_fragment>\n}"});
  const me=new T.Points(g,m); me.frustumCulled=false; me.userData.dyn=true; me.renderOrder=6; me.userData.tik=(a,b,yuk)=>{ m.uniforms.uPx.value=yuk; }; me.name="haleler"; return me; }
/* yere düşen ışık lekeleri (gece) */
function lekeler(L){ if(!L.length) return null; const g=new T.PlaneGeometry(2,2); g.rotateX(-Math.PI/2); const m=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:"varying vec2 q; varying vec3 vC; void main(){ q=position.xz; vC=instanceColor; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); }",fragmentShader:"varying vec2 q; varying vec3 vC; void main(){ float a=max(0.,1.-length(q)); a*=a; gl_FragColor=vec4(vC*a,a);\n#include <encodings_fragment>\n}"});
  const im=new T.InstancedMesh(g,m,L.length),M=new T.Matrix4(); L.forEach((q,i)=>{ M.makeScale(q[3],1,q[3]); M.setPosition(q[0],q[1],q[2]); im.setMatrixAt(i,M); im.setColorAt(i,lin(q[4]||"#ffc877").multiplyScalar(q[5]||.5)); }); im.frustumCulled=false; im.renderOrder=3; im.userData.dyn=true; im.name="ışık lekeleri"; return im; }

/* ------------------------------------------------------------------ */
/* 6) KUTLAMA PATLAMALARI                                              */
/* ------------------------------------------------------------------ */
/* Tek örneklenmiş ağ; her parçanın uçuşu gölgelendiricide hesaplanır. */
function patlatici(scene){
  const CAP=220, sekil={};
  { const j=new T.CylinderGeometry(.5,.5,.12,14); j.rotateX(Math.PI/2); sekil.jeton=j;
    sekil.konfeti=new T.BoxGeometry(.5,.28,.03);
    const st=new T.Shape(); for(let i=0;i<10;i++){ const a=i/10*6.283-1.571,r=i%2?.24:.55; i?st.lineTo(Math.cos(a)*r,Math.sin(a)*r):st.moveTo(Math.cos(a)*r,Math.sin(a)*r); } st.closePath(); sekil.yildiz=new T.ExtrudeGeometry(st,{depth:.14,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:1}); sekil.yildiz.translate(0,0,-.07);
    const h=new T.Shape(); h.moveTo(0,-.45); h.bezierCurveTo(-.7,.05,-.45,.55,0,.25); h.bezierCurveTo(.45,.55,.7,.05,0,-.45); sekil.kalp=new T.ExtrudeGeometry(h,{depth:.16,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:1}); sekil.kalp.translate(0,0,-.08);
    sekil.toz=new T.SphereGeometry(.5,6,5); }
  const mal=(met,pu)=>{ const m=new T.MeshStandardMaterial({color:0xffffff,roughness:pu,metalness:met}); return m; };
  const mats={jeton:mal(.08,.3),konfeti:mal(0,.6),yildiz:mal(.04,.35),kalp:mal(0,.4),toz:new T.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.8,depthWrite:false})};
  const A=[]; const M=new T.Matrix4(),P=new T.Vector3(),Q=new T.Quaternion(),S=new T.Vector3(),E=new T.Euler();
  const im={}; for(const k in sekil){ const q=new T.InstancedMesh(sekil[k],mats[k],CAP); q.setColorAt(0,new T.Color(1,1,1)); /* renk dizisi count sıfırlanmadan önce açılmalı */ q.count=0; q.visible=false; q.frustumCulled=false; q.castShadow=false; q.userData.dyn=true; im[k]=q; scene.add(q); }
  const RK={jeton:["#ffc21f","#ffd95a","#f7a90c"],konfeti:["#ff5a5f","#ffd166","#06d6a0","#118ab2","#b15dff","#ff8fab"],yildiz:["#ffd84a","#fff0a6"],kalp:["#ff5c7a","#ff9ab0"],toz:["#fff4df","#f2e4c8"]};
  return {
    at(tur,x,y,z,o){ o=o||{}; if(azHareket()) return; const n=Math.min(o.n||18,CAP), rk=(o.renk||RK[tur]||RK.konfeti).map(lin); for(let i=0;i<n;i++){ if(A.length>=CAP) A.shift(); const a=Math.random()*6.283,g=(o.guc||1)*(.6+Math.random()*.9),yk=(o.yuk||4.4)*(.75+Math.random()*.55);
        A.push({tur,x:x+(Math.random()-.5)*(o.yay||.3),y,z:z+(Math.random()-.5)*(o.yay||.3),vx:Math.cos(a)*g,vz:Math.sin(a)*g,vy:tur==="toz"? .5+Math.random()*.6 : yk,g:tur==="toz"?-.1:tur==="kalp"?1.2:tur==="konfeti"?4.4:9.4,t:-(o.gec||0)-Math.random()*(o.dag||.18),om:(o.omur||1.5)*(.8+Math.random()*.5),s:(o.boy||.22)*(.75+Math.random()*.6),rx:Math.random()*6,ry:Math.random()*6,w:3+Math.random()*7,c:rk[i%rk.length],taban:o.taban==null?0:o.taban}); } },
    tik(dt){ if(!A.length){ for(const k in im) if(im[k].visible){ im[k].visible=false; im[k].count=0; } return; } const say={}; dt=Math.min(dt,.05);
      for(let i=A.length-1;i>=0;i--){ const p=A[i]; p.t+=dt; if(p.t<0) continue; p.vy-=p.g*dt; const su=p.tur==="konfeti"?Math.exp(-1.6*dt):Math.exp(-.5*dt); p.vx*=su; p.vz*=su; if(p.tur==="konfeti"&&p.vy<-1.5) p.vy=-1.5; p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt;
        if(p.y<p.taban&&p.vy<0&&p.tur!=="toz"){ p.y=p.taban; p.vy*=-.42; p.vx*=.6; p.vz*=.6; } if(p.t>p.om){ A.splice(i,1); continue; } }
      for(const p of A){ if(p.t<0) continue; const q=im[p.tur], i=say[p.tur]||0; if(i>=CAP) continue; const k=p.t/p.om, s=p.s*Math.min(1,p.t*9)*(p.tur==="toz"? 1+k*2.2 : 1)*(1-sstep(.72,1,k)); E.set(p.rx+p.t*p.w*.7,p.ry+p.t*p.w,0); Q.setFromEuler(E); M.compose(P.set(p.x,p.y,p.z),Q,S.set(s,s,s)); q.setMatrixAt(i,M); q.setColorAt(i,p.c); say[p.tur]=i+1; }
      for(const k in im){ const n=say[k]||0,q=im[k]; q.count=n; q.visible=n>0; if(n){ q.instanceMatrix.needsUpdate=true; q.instanceColor.needsUpdate=true; } } },
    birak(){ for(const k in im){ scene.remove(im[k]); sekil[k].dispose(); mats[k].dispose(); im[k].dispose(); } } };
}

/* ------------------------------------------------------------------ */
/* 7) KALEM: küçük modelleri doğrudan tek ağa yazan çizici               */
/* ------------------------------------------------------------------ */
const yay=(k,dt)=>1-Math.exp(-k*dt);
const GG={}; const geo=(k,f)=>GG[k]||(GG[k]=f());
class Kalem{
  constructor(kar){ this.y=new Yigin(); this.kar=!!kar; this.k=new T.Matrix4(); }
  yer(x,y,z,a,s){ this.k.compose(new T.Vector3(x||0,y||0,z||0),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a||0),new T.Vector3(s||1,s||1,s||1)); return this; }
  ciz(g,c,p,s,r,o){ o=o||{}; const k=typeof c==="string"?lin(c):c, e=o.isi?lin(o.isi[0]).multiplyScalar(o.isi[1]):null;
    const m=new T.Matrix4().compose(new T.Vector3(p[0],p[1],p[2]),new T.Quaternion().setFromEuler(new T.Euler(r?r[0]:0,r?r[1]:0,r?r[2]:0)),new T.Vector3(s[0],s[1],s[2]));
    this.y.ekle(g,m.premultiply(this.k),{r:k.r,g:k.g,b:k.b,pur:o.pur==null?.7:o.pur,met:o.met||0,kar:o.kar==null?this.kar:o.kar,ruz:o.ruz||0,duz:!!o.duz,er:e?e.r:0,eg:e?e.g:0,eb:e?e.b:0}); return this; }
  kutu(c,w,h,d,x,y,z,r,o){ return this.ciz(geo("kutu",()=>new T.BoxGeometry(1,1,1)),c,[x,y+h/2,z],[w,h,d],r,o); }
  kure(c,rx,ry,rz,x,y,z,o){ return this.ciz(geo("kure",()=>new T.SphereGeometry(1,16,11)),c,[x,y,z],[rx,ry,rz],null,o); }
  minik(c,r,x,y,z,o){ return this.ciz(geo("minik",()=>new T.SphereGeometry(1,8,6)),c,[x,y,z],[r,r,r],null,o); }
  sil(c,r,h,x,y,z,rt,o){ return this.ciz(geo("sil",()=>new T.CylinderGeometry(1,1,1,16)),c,[x,y+h/2,z],[r,h,r],rt,o); }
  koni(c,r,h,x,y,z,rt,o){ return this.ciz(geo("koni",()=>new T.ConeGeometry(1,1,14)),c,[x,y+h/2,z],[r,h,r],rt,o); }
  halka(c,r,kal,x,y,z,rt,o){ return this.ciz(geo("halka"+(kal/r).toFixed(2),()=>new T.TorusGeometry(1,kal/r,7,24)),c,[x,y,z],[r,r,r],rt,o); }
  yumusak(c,w,h,d,x,y,z,r,o){ const q=o&&o.yari||Math.min(w,h,d)*.24, k=[w,h,d,q].map(v=>v.toFixed(3)).join(); return this.ciz(geo("yk"+k,()=>yumusakKutu(w,h,d,q)),c,[x,y+h/2,z],[1,1,1],r,o); }
  bitir(cift){ const m=new T.Mesh(this.y.bitir(),koseMalzeme(!!cift)); m.castShadow=m.receiveShadow=true; return m; }
}
/* kenarları yuvarlatılmış kutu (küre köşeli) */
function yumusakKutu(w,h,d,r){ r=Math.min(r,w/2,h/2,d/2); const g=new T.BoxGeometry(1,1,1,5,5,5), P=g.attributes.position,N=g.attributes.normal,v=new T.Vector3(),c=new T.Vector3();
  for(let i=0;i<P.count;i++){ v.set(P.getX(i),P.getY(i),P.getZ(i)); const e=[w/2,h/2,d/2]; const q=[v.x,v.y,v.z].map((t,j)=>{ const s=Math.sign(t),a=Math.abs(t)*10; return s*(a>=4.99? e[j] : a>=2.99? e[j]-r*.42 : a>=.99? (e[j]-r)*.98 : 0); }); v.set(q[0],q[1],q[2]); c.set(clamp(v.x,-w/2+r,w/2-r),clamp(v.y,-h/2+r,h/2-r),clamp(v.z,-d/2+r,d/2-r)); v.sub(c); if(v.lengthSq()<1e-9) v.set(N.getX(i),N.getY(i),N.getZ(i)); v.normalize(); N.setXYZ(i,v.x,v.y,v.z); P.setXYZ(i,c.x+v.x*r,c.y+v.y*r,c.z+v.z*r); }
  return g; }

/* ------------------------------------------------------------------ */
/* 8) MEVSİM SÜSLERİ                                                   */
/* ------------------------------------------------------------------ */
const yilbasiMi=()=>{ const d=new Date(),a=d.getMonth(),g=d.getDate(); try{ const o=localStorage.getItem("tepsi.yilbasi"); if(o) return o==="1"; }catch(e){} return (a===11&&g>=10)||(a===0&&g<=8); };
/* ışıklı yılbaşı ağacı: gövde ağı + göz kırpan ışıklar */
function yilbasiAgaci(o){ o=o||{}; const s=o.s||1, G=new T.Group(), K=new Kalem(true), r=tohum(17); G.userData.dyn=true;
  const kat=6, RK=["#ff4d5e","#ffd34d","#4dc9ff","#ff8ad8","#7dff9b"]; K.sil("#6e4a2f",.17,.6,0,0,0);
  const L=[]; for(let i=0;i<kat;i++){ const rr=1.32-.2*i,hh=1.05-.06*i,y=.5+i*.55; const g=new T.ConeGeometry(1,1,18,2),P=g.attributes.position; for(let k=0;k<P.count;k++){ const x=P.getX(k),z=P.getZ(k),R=Math.hypot(x,z),an=Math.atan2(z,x); if(R>.3){ const d=1+.09*Math.sin(an*9+i); P.setXYZ(k,x*d,P.getY(k)-(R>.8?.07+.05*Math.sin(an*9+i):0),z*d); } } g.computeVertexNormals();
    K.ciz(g,i%2?"#1d7a52":"#15694a",[0,y+hh*.36,0],[rr,hh,rr],[0,i*.7,0],{pur:.9,ruz:.02});
    const n=11-i; for(let k=0;k<n;k++){ const a=k/n*6.283+i*.5,q=rr*.93; const bx=Math.cos(a)*q,bz=Math.sin(a)*q,by=y-.09+hh*.03; if(k%2) K.minik(RK[(k+i)%5],.085,bx,by,bz,{pur:.22,met:.25,kar:false}); else L.push([bx*1.03*s,(by+.05)*s,bz*1.03*s,.34*s,RK[(k*3+i)%5]]); } }
  const yy=.5+kat*.55+.42; const st=new T.Shape(); for(let i=0;i<10;i++){ const a=i/10*6.283+1.571,q=i%2?.13:.31; i?st.lineTo(Math.cos(a)*q,Math.sin(a)*q):st.moveTo(Math.cos(a)*q,Math.sin(a)*q); } st.closePath(); K.ciz(new T.ExtrudeGeometry(st,{depth:.08,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1}),"#ffd84a",[0,yy,-.04],[1,1,1],[0,.56,0],{pur:.3,met:.2,kar:false,isi:["#ffc531",1.5]}); L.push([0,yy*s,0,1.25*s,"#ffd86b"]);
  [["#e63946","#ffe08a",.42,.95,.75,.3],["#2a9d8f","#ffffff",.34,-.85,.95,-.4],["#4361ee","#ffd166",.38,.15,1.35,.1],["#ff8fab","#ffffff",.27,-.4,1.35,.8],["#ffb703","#e63946",.3,1.35,.1,.2]].forEach(([c,k,b,x,z,a])=>{ K.yumusak(c,b,b*.85,b,x,0,z,[0,a,0],{pur:.5,yari:.03}); K.kutu(k,b*.2,b*.87,b*1.02,x,0,z,[0,a,0],{pur:.4,kar:false}); K.kutu(k,b*1.02,b*.87,b*.2,x,0,z,[0,a,0],{pur:.4,kar:false}); K.kure(k,b*.17,b*.12,b*.1,x-.05,b*.92,z,{kar:false}); K.kure(k,b*.17,b*.12,b*.1,x+.05,b*.92,z,{kar:false}); });
  const m=K.bitir(); m.scale.setScalar(s); G.add(m); const h=haleler(L,{guc:o.gece?1.0:.62,kirp:1}); if(h) G.add(h); return G; }
function kardanAdam(s){ const K=new Kalem(false), B="#f4faff"; K.kure(B,.42,.38,.42,0,.33,0,{pur:.85}); K.kure(B,.31,.29,.31,0,.86,0,{pur:.85}); K.kure(B,.22,.215,.22,0,1.25,0,{pur:.85});
  K.koni("#ff8a2b",.045,.26,0,1.13,.32,[Math.PI/2,0,0]); [-.08,.08].forEach(x=>K.minik("#22313f",.026,x,1.32,.19)); [0,1,2].forEach(i=>K.minik("#22313f",.03,0,.98-i*.13,.29+(i===2?.0:.0)));
  for(let i=0;i<5;i++){ const a=(i-2)*.32; K.minik("#22313f",.014,Math.sin(a)*.1,1.16-Math.cos(a)*.035,.2); }
  K.halka("#e63946",.215,.05,0,1.08,0,[Math.PI/2,0,0]); K.kutu("#e63946",.09,.3,.05,.13,.78,.24,[.1,0,-.12]); K.sil("#26323a",.26,.03,0,1.42,0); K.sil("#26323a",.165,.24,0,1.44,0); K.sil("#e63946",.17,.05,0,1.46,0);
  K.sil("#6e4a2f",.018,.5,.42,.86,0,[0,0,-1.0]); K.sil("#6e4a2f",.018,.5,-.42,.86,0,[0,0,1.0]); const m=K.bitir(); m.scale.setScalar(s||1); return m; }
/* kumsal: şemsiye, şezlong, top, kova, simit */
function kumsal(L){ const K=new Kalem(false), RK=[["#ff5d5d","#ffffff"],["#1fb5c9","#fff6d8"],["#ffb52e","#ffffff"],["#7b6cf0","#ffe1f0"]];
  L.forEach(([x,y,z,a,t],i)=>{ const [c1,c2]=RK[(t==null?i:t)%4]; K.yer(x,y,z,a); K.sil("#f3efe6",.035,1.75,0,-.1,0,[0,0,.09]);
    for(let k=0;k<10;k++){ const g=geo("dilim",()=>{ const q=new T.ConeGeometry(1,.42,3,1,true,0,Math.PI*2/10); return q; }); K.ciz(g,k%2?c1:c2,[-.16,1.78,0],[1.05,1,1.05],[0,k*Math.PI*2/10,0],{pur:.75}); } K.minik(c1,.05,-.18,2.01,0);
    [-.72,.72].forEach((dx,j)=>{ K.yumusak("#fff8ea",.56,.09,1.35,dx,.16,.32,null,{yari:.04}); K.yumusak(j?c1:"#fff8ea",.56,.08,.55,dx,.26,-.52,[-.62,0,0],{yari:.04}); [[-.22,.8],[.22,.8],[-.22,-.2],[.22,-.2]].forEach(([u,v])=>K.kutu("#d9a566",.05,.18,.05,dx+u,0,v)); K.yumusak(c2==="#ffffff"?c1:c2,.42,.02,.7,dx,.25,.45,null,{yari:.01}); });
    if(i%2===0){ K.kure("#ffffff",.17,.17,.17,1.35,.17,.9,{pur:.35}); K.halka("#ff5d5d",.165,.03,1.35,.17,.9,[.4,.3,0],{pur:.35}); } else { K.halka("#ffcf3f",.2,.08,1.4,.08,.8,[Math.PI/2,0,0],{pur:.4}); K.sil("#35b6d6",.1,.18,-1.35,0,.95); } });
  const m=K.bitir(true); return m; }
/* sıçrayan yunuslar */
function yunuslar(scene,o){ const K=new Kalem(false), g=new T.SphereGeometry(1,18,12), P=g.attributes.position;
  for(let i=0;i<P.count;i++){ let x=P.getX(i),y=P.getY(i),z=P.getZ(i); const t=x; const r=.30*Math.pow(Math.max(0,1-Math.pow(Math.abs(t+.12)/1.12,2.2)),.62)*(t>.72?.52:1); P.setXYZ(i,t*.95,y*r*1.08-t*t*.20+(t>.72?-.035:0),z*r); } g.computeVertexNormals();
  const C=new Float32Array(P.count*3),a=lin("#3f6f93"),b=lin("#e9f6fb"),q=new T.Color(); for(let i=0;i<P.count;i++){ q.copy(b).lerp(a,sstep(-.55,.1,g.attributes.normal.getY(i))); C[i*3]=q.r; C[i*3+1]=q.g; C[i*3+2]=q.b; } K.y.ekle(g,new T.Matrix4(),{r:1,g:1,b:1,pur:.28,met:.05,col:new T.BufferAttribute(C,3)});
  K.ciz(geo("koni",()=>new T.ConeGeometry(1,1,14)),"#38658a",[-.12,.36,0],[.17,.3,.035],[0,0,.55],{pur:.3}); [-1,1].forEach(s=>{ K.ciz(geo("kure",()=>new T.SphereGeometry(1,16,11)),"#38658a",[.25,-.18,s*.24],[.17,.03,.075],[.5*s,.7*s,-.3],{pur:.3}); K.ciz(geo("kure",()=>new T.SphereGeometry(1,16,11)),"#38658a",[-1.02,-.24,s*.15],[.13,.025,.19],[0,.5*s,.2],{pur:.3}); K.minik("#16232c",.026,.62,.02,s*.13,{pur:.2}); });
  const n=o.n||2, L=[]; const geoY=K.y.bitir(); for(let i=0;i<n;i++){ const m=new T.Mesh(geoY,koseMalzeme(false)); m.castShadow=false; m.visible=false; m.userData.dyn=true; m.scale.setScalar(.9+i*.12); scene.add(m); L.push({m,t:-(3+i*.35),yer:null}); }
  let grup=null; return { tik(dt){ if(azHareket()) return; for(let i=0;i<L.length;i++){ const y=L[i]; y.t+=dt; if(y.t<0) continue; if(!y.yer){ if(i===0||!grup) grup=o.yer(); const s=.55*i; y.yer={x:grup[0]-Math.sin(grup[2])*i*.9-Math.cos(grup[2])*s,z:grup[1]-Math.cos(grup[2])*i*.9,a:grup[2]}; y.m.visible=true; if(o.sicrat) o.sicrat(y.yer.x-Math.cos(y.yer.a)*1.5,o.suY,y.yer.z+Math.sin(y.yer.a)*1.5); }
      const k=y.t/1.25; if(k>=1){ if(o.sicrat) o.sicrat(y.yer.x+Math.cos(y.yer.a)*1.6,o.suY,y.yer.z-Math.sin(y.yer.a)*1.6); y.m.visible=false; y.yer=null; y.t=-(8+Math.random()*9)*(i===0?1:0)-(i?L[0].t<0?-L[0].t-.35*i:9:0); if(i) y.t=L[0].t-.35*i; continue; }
      const u=(k-.5)*3.2; y.m.position.set(y.yer.x+Math.cos(y.yer.a)*u,o.suY-.35+1.75*4*k*(1-k)*.62,y.yer.z-Math.sin(y.yer.a)*u); y.m.rotation.set(0,y.yer.a,Math.atan2(1.75*4*(1-2*k)*.62,3.2)*.95,"YZX"); } } }; }

window.TEPSI_GFX={ surum:1, kur, yeniSahne, sahneBitti, sadeSec:v=>{ sade=!!v; }, U, kalite, yonetici, tahminKademe, gpuName, ortam, zaman, birlestir, koseMalzeme, Yigin, hat, isit, DERLEME, seyrelt, HAVA, kiyi, ada, kiyiHaritasi, su, SU, gok, ortamHaritasi, agac, agacGeo, koru, cim, cicek, hava, martilar, haleler, lekeler, patlatici, Kalem, yumusakKutu, yilbasiMi, yilbasiAgaci, kardanAdam, kumsal, yunuslar, yay, lin, clamp, lerp, sstep, tohum, azHareket };
})();
