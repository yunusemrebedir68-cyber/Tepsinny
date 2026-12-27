/* =====================================================================
   TEPSİ · SES VE MÜZİK                                window.TEPSI_SES
   ---------------------------------------------------------------------
   Ses dosyası yoktur. Bütün tınılar (marimba, kalimba, cam zil, tahta,
   su, kâğıt, metal ...) ilk gerektiğinde hesaplanır, belleğe yazılır ve
   oradan çalınır; bu yüzden telefonda da hafiftir.

   Yol:   efekt ─┐
          ortam ─┼─> toplam ─> hafif doygunluk ─> sınırlayıcı ─> çıkış
          müzik ─┘      └────────── oda yankısı ──────┘

   TEPSI_SES.cal("coin",{perde,guc,gec,n})   perde: yarım ses, guc: 0-1.5, gec: saniye
   TEPSI_SES.sahne("lobi"|"oyun"|"klinik"|"sehir"|"sonuc"|null)
   TEPSI_SES.yogunluk(0..1)                  oyun müziğine katman ekler
   TEPSI_SES.sayac(kalanSaniye)              her karede çağrılabilir; son 5 saniyeyi kendi sayar
   TEPSI_SES.sustur(true|false)              her şeyi susturur / geri açar
   TEPSI_SES.kaz("efekt"|"muzik"|"ortam",x)  ses düzeyi (kalıcı)
   TEPSI_SES.yerine(TABLO)                   bir dosyanın kendi ses tablosundaki bilinen adları bu tınılara bağlar
   Ayar anahtarları: tepsi.sound, tepsi.music, tepsi.musvol (eskisi gibi).
   ===================================================================== */
(function(){
"use strict";
const TAU=Math.PI*2, SR=44100;
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
const hz=m=>440*Math.pow(2,(m-69)/12);
const NOTA={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const mid=s=>{ const m=/^([A-G])([#b]?)(\d)$/.exec(s); return NOTA[m[1]]+(m[2]==="#"?1:m[2]==="b"?-1:0)+12*(+m[3]+1); };
/* tohumlu rastgele: aynı tını her cihazda aynı çıkar */
function rasgele(t){ let s=(t*7919+13)%2147483647; return ()=>{ s=(s*16807)%2147483647; return s/2147483647; }; }

/* ------------------------------------------------------------------ */
/* HESAP ARAÇLARI: hepsi Float32Array'in üstüne ekler                   */
/* ------------------------------------------------------------------ */
/* sönümlenen sinüsler toplamı. P=[[oran,genlik,sönüm sn],...]; vurulan çubuk, zil, tahta hep budur */
function modlar(D,f,P,o){
  o=o||{}; const b=Math.floor((o.bas||0)*SR), v=o.v==null?1:o.v;
  for(const p of P){ const w=TAU*f*p[0]/SR; if(w>2.7||w<=0) continue; const r=Math.exp(-1/(p[2]*SR)), k=2*Math.cos(w)*r, q=r*r, n=Math.min(D.length,b+Math.ceil(p[2]*SR*9)); let a=0,c=p[1]*v*r*Math.sin(w); for(let i=b;i<n;i++){ D[i]+=a; const t=k*c-q*a; a=c; c=t; } }
}
/* frekansı kayan ses: pop, damla, gövde. f0→f1 (kay: kayma süresi), a atak, d sönüm, har: üst sesler */
function kayan(D,o){
  const b=Math.floor((o.bas||0)*SR), n=Math.min(D.length,b+Math.ceil(((o.a||.002)+o.d*8)*SR)), H=o.har||[1], v=o.v==null?1:o.v, a=(o.a||.002)*SR; let fz=0;
  for(let i=b;i<n;i++){ const t=(i-b)/SR, x=o.dogru?Math.min(1,t/o.kay):1-Math.exp(-t/o.kay), f=o.f0*Math.pow(o.f1/o.f0,x); fz+=TAU*f/SR; let s=0; for(let k=0;k<H.length;k++) if(H[k]) s+=H[k]*Math.sin(fz*(k+1)); const m=i-b; D[i]+=v*s*(m<a?.5-.5*Math.cos(Math.PI*m/a):1)*Math.exp(-Math.max(0,m-a)/SR/o.d); }
}
/* süzülmüş gürültü. f ve e: 0..1 → Hz ve genlik; tur: b bant, a alçak, y yüksek geçiren */
function gurultu(D,o){
  const b=Math.floor((o.bas||0)*SR), n=Math.min(D.length-b,Math.ceil(o.s*SR)), k=1/(o.q||.8), v=o.v==null?1:o.v, fs=typeof o.f==="function"?o.f:()=>o.f, ad=n<9000?6:48, m2=o.tur==="a"?0:o.tur==="y"?-k:k, m3=o.tur==="a"?1:o.tur==="y"?-1:0, m1=o.tur==="y"?1:0; let r=((o.t||1)*7919+13)%2147483647, g=0,a1=0,a2=0,a3=0,i1=0,i2=0,e=v*o.e(0),de=0;
  for(let i=0;i<n;i++){ if(i%ad===0){ g=Math.tan(Math.PI*clamp(fs(i/n),30,SR*.42)/SR); a1=1/(1+g*(g+k)); a2=g*a1; a3=g*a2; de=(v*o.e(Math.min(1,(i+ad)/n))-e)/ad; } r=(r*16807)%2147483647; const x=r/1073741823.5-1, v3=x-i2, v1=a1*i1+a2*v3, v2=i2+a2*i1+a3*v3; i1=2*v1-i1; i2=2*v2-i2; D[b+i]+=e*(m1*x+m2*v1+m3*v2); e+=de; }
}
const can=(t,p)=>Math.pow(Math.sin(Math.PI*clamp(t,0,1)),p||1);                       // çan biçimli zarf
const vurma=(a,d)=>x=>x<a?x/a:Math.exp(-(x-a)/d);                                    // hızlı atak, üstel sönüm
function bas1(D,hedef){ let m=0; for(let i=0;i<D.length;i++){ const x=Math.abs(D[i]); if(x>m) m=x; } if(m>0){ const k=(hedef||1)/m; for(let i=0;i<D.length;i++) D[i]*=k; } return D; }
/* baştaki ve sondaki tıkırtıyı önler */
function uclar(D,a,s){ const n=D.length, A=Math.max(2,Math.floor(a*SR)), S=Math.max(2,Math.floor(s*SR)); for(let i=0;i<A&&i<n;i++) D[i]*=.5-.5*Math.cos(Math.PI*i/A); for(let i=0;i<S&&i<n;i++) D[n-1-i]*=.5-.5*Math.cos(Math.PI*i/S); return D; }
/* doğru akımı ve duyulmayan derinliği alır */
function dcAl(D,f){ const r=1-TAU*(f||28)/SR; let x1=0,y1=0; for(let i=0;i<D.length;i++){ const x=D[i], y=x-x1+r*y1; x1=x; y1=y; D[i]=y; } return D; }
function yumusat(D,f){ const a=1-Math.exp(-TAU*f/SR); let y=0; for(let i=0;i<D.length;i++){ y+=a*(D[i]-y); D[i]=y; } return D; }

/* ------------------------------------------------------------------ */
/* ÇALGILAR: tını(f) → örnek. Her 4 yarım sesde bir hesaplanır,          */
/* aradaki notalar aynı örnekten hafifçe hızlandırılıp yavaşlatılır.     */
/* ------------------------------------------------------------------ */
const kok=(ref,f,ust)=>Math.pow(ref/f,ust);
const pes=f=>clamp((440-f)/260,0,1);                                                  // küçük hoparlör pes notayı duyurmaz: üst sesini aç
const uzun=(t,k)=>new Float32Array(Math.ceil(Math.min(t*k,2.7)*SR));
const CALGI={
  marimba(f){ const t=clamp(.34*kok(262,f,.5),.10,.62), D=uzun(t,5.2); modlar(D,f,[[1,1,t],[2,.04+.26*pes(f),t*.6],[3.93,.24+.14*pes(f),t*.26],[9.5,.075,t*.07]]); gurultu(D,{s:.012,f:clamp(f*5,900,5200),q:.7,e:vurma(.08,.25),v:.10,t:3}); return uclar(D,.0012,.03); },
  kalimba(f){ const t=clamp(.46*kok(523,f,.5),.18,.85), D=uzun(t,4.8); modlar(D,f,[[1,1,t],[2,.11+.24*pes(f),t*.5],[3,.035,t*.3],[5.7,.12,t*.12],[11.9,.03,.022]]); modlar(D,1,[[196,.10,.022],[342,.07,.016]]); gurultu(D,{s:.008,f:2600,q:.8,e:vurma(.1,.25),v:.05,t:5}); return uclar(D,.0018,.04); },
  cam(f){ const t=clamp(.56*kok(1046,f,.4),.30,1.05), D=uzun(t,4.2); modlar(D,f,[[1,1,t],[1.0021,.20,t*1.1],[2,.17,t*.5],[3.01,.12,t*.34],[4.18,.085,t*.2],[5.43,.05,t*.12]]); return uclar(D,.0035,.3); },
  jeton(f){ const D=new Float32Array(Math.ceil(.42*SR)); modlar(D,f,[[1,1,.085],[1.004,.35,.10],[2.74,.34,.05],[4.93,.17,.03],[7.4,.06,.014]]); return uclar(D,.0009,.05); },
  vibrafon(f){ const t=clamp(1.15*kok(523,f,.35),.6,1.7), D=uzun(t,3); modlar(D,f,[[1,1,t],[2,.02+.2*pes(f),t*.6],[4,.13,t*.3],[9.9,.03,t*.05]]); for(let i=0;i<D.length;i++) D[i]*=.84+.16*Math.sin(TAU*5.1*i/SR+1.2); return uclar(D,.004,.35); },
  naylon(f){ const t=clamp(.62*kok(262,f,.5),.24,1.0), P=[]; for(let k=1;k<=9;k++) P.push([k*(1+.00018*k*k),Math.abs(Math.sin(k*Math.PI*.21))/Math.pow(k,1.25),t/(1+.42*(k-1))]); const D=uzun(t,4.2); modlar(D,f,P); modlar(D,1,[[118,.10,.03],[226,.08,.024]]); gurultu(D,{s:.006,f:1900,q:.8,e:vurma(.12,.3),v:.07,t:9}); return uclar(D,.0022,.05); },
  bas(f){ const t=clamp(.42*kok(98,f,.35),.24,.6), D=new Float32Array(Math.ceil(t*4.4*SR)); modlar(D,f,[[1,1,t],[2,.62,t*.72],[3,.40,t*.5],[4,.20,t*.34],[5,.09,t*.24],[6.02,.05,t*.17]]); gurultu(D,{s:.01,f:700,q:.7,e:vurma(.15,.3),v:.08,t:11}); return uclar(D,.004,.06); },
  /* sürekli tınılar: 2 saniyelik dikişsiz döngü (bütün frekanslar 0,5 Hz'in katı) */
  yastik(f){ const n=SR*2, D=new Float32Array(n), q=x=>Math.round(x*2)/2, H=[1,.34,.15,.07,.03]; H.forEach((g,k)=>{ [[-.5,.0],[.5,1.7],[1,3.9]].forEach(([d,fz],j)=>{ const w=TAU*q(f*(k+1)+d*(k<2?1:2))/SR, v=g*(j?.55:.8), c=2*Math.cos(w); let a=v*Math.sin(fz+k*2.1), b=v*Math.sin(fz+k*2.1+w); for(let i=0;i<n;i++){ D[i]+=a; const t=c*b-a; a=b; b=t; } }); }); return D; },
  okarina(f){ const n=SR*2, D=new Float32Array(n), F=Math.round(f*2)/2, m=TAU*5/SR, ind=F*.0062/5; for(let i=0;i<n;i++){ const p=TAU*F*i/SR+ind*Math.sin(m*i), a=Math.sin(p), b=Math.cos(p); D[i]=a+.26*a*b+.085*a*(3-4*a*a); } const G=new Float32Array(n+6000); gurultu(G,{s:G.length/SR,f:clamp(F*2.02,300,6000),q:3,e:()=>1,v:.11,t:17}); for(let i=0;i<n;i++) D[i]+= i<6000? G[i]*Math.sqrt(i/6000)+G[n+i]*Math.sqrt(1-i/6000) : G[i]; return D; }
};
const DONGU={yastik:1,okarina:1};

/* ------------------------------------------------------------------ */
/* TEK VURUŞLAR: perdesi önemli olmayan sesler                          */
/* ------------------------------------------------------------------ */
const yer=s=>new Float32Array(Math.ceil(s*SR));
const TAHTA=[[1,1,.026],[1.52,.5,.019],[2.27,.34,.013],[3.4,.16,.008]];
const VURUS={
  tik(){ const D=yer(.075); modlar(D,1180,[[1,1,.0085],[1.61,.42,.0055],[.31,.62,.011]]); return uclar(D,.0008,.02); },
  tahta(){ const D=yer(.2); modlar(D,980,TAHTA); gurultu(D,{s:.004,f:3000,q:.7,e:vurma(.1,.3),v:.22,t:2}); return uclar(D,.0006,.03); },
  tok(){ const D=yer(.28); modlar(D,410,[[1,1,.04],[1.48,.6,.03],[2.3,.4,.02],[3.7,.2,.012],[.5,.35,.045]]); gurultu(D,{s:.006,f:2200,q:.7,e:vurma(.1,.3),v:.25,t:4}); return uclar(D,.0008,.04); },
  pop(){ const D=yer(.16); kayan(D,{f0:330,f1:1020,kay:.032,a:.003,d:.026,har:[1,.16]}); return uclar(D,.0008,.03); },
  damla(){ const D=yer(.42); gurultu(D,{s:.012,f:3600,q:1,e:vurma(.1,.25),v:.18,t:6}); kayan(D,{bas:.012,f0:560,f1:1720,kay:.10,a:.004,d:.036,har:[1,.07]}); kayan(D,{bas:.125,f0:880,f1:2300,kay:.075,a:.003,d:.022,har:[1],v:.42}); kayan(D,{bas:.215,f0:1180,f1:2650,kay:.06,a:.002,d:.015,har:[1],v:.2}); return uclar(D,.001,.05); },
  govde(){ const D=yer(.42); kayan(D,{f0:210,f1:62,kay:.036,a:.002,d:.075,har:[1,.45,.24,.1]}); for(let i=0;i<D.length;i++) D[i]=Math.tanh(1.9*D[i]); return uclar(D,.001,.06); },
  saplak(){ const D=yer(.16); gurultu(D,{s:.13,f:x=>2100-1100*x,q:.7,e:vurma(.012,.16),t:8}); modlar(D,620,[[1,.32,.02],[1.7,.2,.014]]); return uclar(D,.0008,.03); },
  savur(){ const D=yer(.24); gurultu(D,{s:.235,f:x=>480+2500*can(x,1.3),q:1.25,e:x=>can(Math.pow(x,.72),1.7),t:10}); return uclar(D,.004,.03); },
  gecis(){ const D=yer(.40); gurultu(D,{s:.39,f:x=>330+1500*Math.pow(x,1.2)*(1.55-x),q:.85,e:x=>can(Math.pow(x,.62),1.9),t:12}); return uclar(D,.006,.05); },
  kagit(){ const D=yer(.16); gurultu(D,{s:.03,f:4300,q:.8,e:vurma(.12,.26),v:.8,t:14}); gurultu(D,{bas:.046,s:.075,f:x=>3300-1500*x,q:.8,e:vurma(.06,.22),v:1,t:15}); modlar(D,235,[[1,.22,.018],[1.9,.14,.012]],{bas:.046}); return uclar(D,.0008,.03); },
  kagitKay(){ const D=yer(.26); const R=rasgele(4); let y=0; gurultu(D,{s:.25,f:x=>1500+2300*x,q:.75,e:x=>can(Math.pow(x,.6),1.5),t:16}); for(let i=0;i<D.length;i++){ if(i%90===0) y=.72+.28*R(); D[i]*=y; } return uclar(yumusat(D,5200),.003,.04); },
  /* çelik alet çelik tepsiye düşer: kısa kısa sekmeler, yumuşak uç */
  metal(){ const D=yer(.95), R=rasgele(21), TP=[430,702,1010,1392,1866,2405,3080,3810].map((f,i)=>[f,(.55+.45*R())/(1+i*.33),.20/(1+i*.42)]), AL=[[2780,.55,.13],[4310,.30,.075],[6050,.13,.04]]; [[0,1],[.088,.5],[.150,.28],[.193,.16],[.222,.08]].forEach(([b,v],k)=>{ modlar(D,1+k*.004,TP,{bas:b,v:v*.8}); modlar(D,1+k*.011,AL,{bas:b,v:v*.62}); gurultu(D,{bas:b,s:.006,f:3400,q:.6,e:vurma(.1,.3),v:v*.5,t:22+k}); }); return uclar(yumusat(dcAl(D,160),6400),.0008,.12); },
  /* sandık: tahta ve kilit tıkırtısı */
  tikirti(){ const D=yer(.62), R=rasgele(31); [0,.075,.13,.215,.27,.36,.415,.50].forEach((b,i)=>{ const v=.55+.45*R(); modlar(D,330+R()*150,[[1,1,.026],[1.5,.55,.02],[2.3,.35,.013],[3.6,.18,.008]],{bas:b,v}); if(i%2) modlar(D,1,[[2350+R()*500,.26,.03],[3900,.12,.018]],{bas:b+.008,v}); }); return uclar(yumusat(D,5200),.001,.05); },
  /* menteşe gıcırtısı: hızlanan küçük tıklar üç gövde sesini çınlatır */
  gicirti(){ const D=yer(.44); let t=0,i=0; while(t<.33){ const x=t/.33; modlar(D,1+.35*x,[[560,.8,.012],[1040,.6,.009],[1720,.38,.006]],{bas:t,v:.35+.65*can(x,1)}); t+=1/(38+66*x)*(1+.12*((i++*37%10)/10-.5)); } return uclar(yumusat(dcAl(D,120),3600),.004,.06); },
  /* havadaki ışıltı: tiz, yumuşak, yavaş dökülen parıltı */
  isilti(){ const D=yer(1.15), R=rasgele(41); for(let k=0;k<26;k++){ const x=k/26, b=.02+x*.78+R()*.03; modlar(D,[2093,2349,2637,3136,3520,4186][Math.floor(R()*6)]*(1+(R()-.5)*.006),[[1,.5*(1-x*.72)*(.5+R()*.5),.055+R()*.09],[2.01,.08*(1-x),.03]],{bas:b}); } gurultu(D,{s:1.1,f:x=>7600-1500*x,q:1.2,e:x=>.13*can(Math.pow(x,.5),1.4),t:43}); return uclar(D,.002,.16); },
  zil(){ const D=yer(1.5); gurultu(D,{s:1.45,tur:"y",f:x=>5200-900*x,q:.7,e:x=>x<.36?Math.pow(x/.36,2.2):Math.exp(-(x-.36)/.17),t:44}); gurultu(D,{s:1.45,f:7400,q:2.4,e:x=>x<.36?.5*Math.pow(x/.36,2):.5*Math.exp(-(x-.36)/.13),t:45}); return uclar(D,.01,.2); },
  /* ritim */
  salla(){ const D=yer(.10); gurultu(D,{s:.095,f:6900,q:.9,e:x=>x<.2?Math.pow(x/.2,1.5):Math.exp(-(x-.2)/.17),t:51}); return uclar(D,.002,.02); },
  kik(){ const D=yer(.32); kayan(D,{f0:158,f1:54,kay:.026,a:.0025,d:.075,har:[1,.34,.12]}); for(let i=0;i<D.length;i++) D[i]=Math.tanh(1.5*D[i]); return uclar(D,.001,.05); },
  cember(){ const D=yer(.09); modlar(D,1660,[[1,1,.011],[1.72,.6,.008],[2.61,.36,.005],[.42,.4,.012]]); return uclar(D,.0006,.02); },
  sik(){ const D=yer(.16); [0,.011,.023].forEach((b,i)=>gurultu(D,{bas:b,s:i===2?.12:.012,f:2300,q:1.5,e:vurma(.03,i===2?.2:.35),v:i===2?1:.55,t:55+i})); return uclar(D,.001,.03); },
  bongo(){ const D=yer(.36); kayan(D,{f0:352,f1:318,kay:.02,a:.0015,d:.075}); modlar(D,318,[[1.59,.42,.05],[2.14,.24,.034],[2.9,.12,.02]]); gurultu(D,{s:.006,f:2000,q:.7,e:vurma(.1,.3),v:.2,t:58}); return uclar(D,.001,.05); },
  /* ortam */
  turbin(){ const D=yer(.62); let p=0; for(let i=0;i<D.length;i++){ const x=i/D.length, f=1500+720*Math.min(1,x*2.4); p+=TAU*f/SR; D[i]=(.5*Math.sin(p)+.22*Math.sin(2*p+.7)+.1*Math.sin(3*p))*(.8+.2*Math.sin(TAU*31*x)); } gurultu(D,{s:.62,f:3300,q:1.6,e:()=>.5,t:61}); for(let i=0;i<D.length;i++) D[i]*=can(Math.pow(i/D.length,.62),.8); return uclar(D,.03,.08); },
  marti(){ const D=yer(1.05); [[0,.30,1],[.36,.24,.75],[.66,.30,.55]].forEach(([b,s,v])=>{ const a=Math.floor(b*SR), n=Math.floor(s*SR); let p=0; for(let i=0;i<n;i++){ const x=i/n, f=1240+720*Math.sin(Math.PI*Math.pow(x,.55))-260*x+34*Math.sin(TAU*24*x); p+=TAU*f/SR; D[a+i]+=v*can(Math.pow(x,.7),1.1)*(Math.sin(p)+.42*Math.sin(2*p)+.2*Math.sin(3*p)); } }); return uclar(yumusat(D,2600),.01,.06); },
  /* dalga: 9 saniyelik dikişsiz kıyı döngüsü. Yarı hızda (22 kHz) saklanır: burada frekanslar iki kat, süreler yarımdır */
  dalga(){ const n=Math.floor(4.5*SR), x=SR, u1=(n+x)/n, G=new Float32Array(n+x), kabar=u=>.20+.80*Math.pow(.5-.5*Math.cos(TAU*u*2),2.2)*(.72+.28*Math.cos(TAU*u)); gurultu(G,{s:(n+x)/SR,tur:"a",f:u=>600+1240*kabar(u*u1),q:.6,e:u=>.95*kabar(u*u1),t:71}); gurultu(G,{s:(n+x)/SR,f:u=>4600+3000*kabar(u*u1-.02),q:.6,e:u=>.30*Math.pow(kabar(u*u1-.03),2.4),t:72}); const D=new Float32Array(n); for(let i=0;i<n;i++) D[i]= i<x? G[i]*Math.sqrt(i/x)+G[n+i]*Math.sqrt(1-i/x) : G[i]; return dcAl(D,120); }
};
const BUYUK={dalga:2};

/* hesaplanan örneklerin belleği: {b:AudioBuffer, sure: kulağın duyduğu süre} */
const BEL=new Map();
function ornek(C,ad,kokM){
  const k=kokM==null?ad:ad+kokM, v=BEL.get(k); if(v) return v;
  let D=kokM==null?VURUS[ad]():CALGI[ad](hz(kokM)); if(!DONGU[ad]&&!BUYUK[ad]) dcAl(D,34); D=bas1(D,1); if(!DONGU[ad]&&!BUYUK[ad]) uclar(D,.0006,.01);
  let i=D.length-1; while(i>0&&Math.abs(D[i])<.011) i--; const sr=SR/(BUYUK[ad]||1), b=C.createBuffer(1,D.length,sr); if(b.copyToChannel) b.copyToChannel(D,0); else b.getChannelData(0).set(D);
  const o={b,sure:(i+1)/sr,don:!!DONGU[ad]||!!BUYUK[ad]}; BEL.set(k,o); return o;
}
/* ------------------------------------------------------------------ */
/* ANA YOL                                                             */
/* ------------------------------------------------------------------ */
const ZAYIF=(navigator.hardwareConcurrency||8)<=4&&(navigator.deviceMemory||8)<=3, EN_SES=ZAYIF?16:24;
/* oda yankısı: 1,1 saniyelik, tizleri çabuk sönen yumuşak bir oda */
function oda(C){
  const sr=C.sampleRate, n=Math.floor(sr*(ZAYIF?.65:1.1)), b=C.createBuffer(2,n,sr);
  for(let k=0;k<2;k++){ const D=b.getChannelData(k), R=rasgele(81+k*6); let y=0,z=0; for(let i=0;i<n;i++){ const t=i/sr, a=.05+.55*Math.exp(-t*4.2); y+=a*((R()*2-1)-y); z+=.022*(y-z); D[i]=t<.013?0:(y-z)*Math.exp(-(t-.013)*5.6)/Math.sqrt(a)*Math.min(1,(n-i)/(sr*.08)); }
    [[.0083,.62],[.0139,-.5],[.0217,.42],[.0306,-.32],[.0427,.24]].forEach(([t,g],j)=>{ D[Math.floor((t+(k?.0013*(j+1):0))*sr)]+=g; }); }
  return b;
}
function yolKur(C,hedef){
  const g=(v,...h)=>{ const x=C.createGain(); x.gain.value=v; h.forEach(q=>x.connect(q)); return x; };
  const cikis=g(1,hedef||C.destination), son=g(.76,cikis), sinir=C.createDynamicsCompressor(), doy=C.createWaveShaper(), top=g(.62,doy);
  [["threshold",-9],["knee",8],["ratio",10],["attack",.003],["release",.2]].forEach(([a,v])=>{ try{ sinir[a].value=v; }catch(e){} });
  const E=new Float32Array(1025); for(let i=0;i<1025;i++) E[i]=Math.tanh(1.3*(i/512-1))/1.3; doy.curve=E; doy.connect(sinir); sinir.connect(son);
  const yanki=C.createConvolver(); yanki.buffer=oda(C); yanki.connect(g(1.15,top));
  const suz=()=>{ const f=C.createBiquadFilter(); f.type="lowpass"; f.frequency.value=17000; f.Q.value=.4; return f; };
  /* her kategorinin kuru ve yankıya giden kolu vardır; ikisi birlikte açılıp kısılır */
  const B={C,top,cikis,yanki,ses:[],son:{},say:{},kol:{},serit:{},suz:suz()};
  B.kol.efekt=[g(1,top),g(1,yanki)]; B.kol.ortam=[g(1,top),g(1,yanki)]; B.kol.muzik=[g(1,top),g(1,yanki)]; B.kis=[g(1,B.kol.muzik[0]),g(1,B.kol.muzik[1])]; B.suz.connect(B.kis[0]);
  B.yer=(k,y)=>{ y=y>=.45?.6:y>=.2?.3:y>=.06?.13:0; const ad=k+y; if(!B.serit[ad]) B.serit[ad]=y?g(1,B.kol[k][0],g(y,B.kol[k][1])):g(1,B.kol[k][0]); return B.serit[ad]; }; B.g=g;
  return B;
}
/* aynı anda en çok EN_SES örnek: yer yoksa en önemsiz ve en çabuk bitecek olan yumuşakça susar */
function yerAc(B,t,onc){ let n=0,a=null; for(const x of B.ses) if(x.bas<=t+.015&&x.bit>t){ n++; if(x.onc<=onc&&(!a||x.onc<a.onc||x.onc===a.onc&&x.bit<a.bit)) a=x; } if(n<EN_SES) return true; if(!a) return false; sus1(a,t); return true; }
function sus1(x,t){ x.bit=t; try{ x.g.gain.cancelScheduledValues(t); x.g.gain.setTargetAtTime(0,t,.012); x.s.stop(t+.09); }catch(e){} }
/* bir örneği çalar: O=ornek(), o={k:hız, sure, a:atak, s:sönüş, onc, basla} */
function cal1(B,O,hedef,t,v,o){
  if(!(v>.0015)) return null; o=o||{}; const C=B.C, k=o.k||1, sn=o.s||.045, bit=O.don?t+o.sure+(o.s||.1)*3.2:t+Math.min(O.sure/k,o.sure?o.sure+sn*3:99); if(!yerAc(B,t,o.onc||0)) return null;
  const s=C.createBufferSource(), g=C.createGain(), G=g.gain; s.buffer=O.b; if(k!==1) s.playbackRate.value=k; s.connect(g); g.connect(hedef);
  if(O.don){ const a=o.a||.05; s.loop=true; G.setValueAtTime(0,t); G.linearRampToValueAtTime(v,t+a); G.setValueAtTime(v,t+Math.max(a,o.sure)); G.setTargetAtTime(0,t+Math.max(a,o.sure),o.s||.1); s.start(t,o.basla||0); s.stop(bit+.12); }
  else { G.setValueAtTime(v,t); s.start(t); if(o.sure&&o.sure+sn*3<O.sure/k){ G.setValueAtTime(v,t+o.sure); G.setTargetAtTime(0,t+o.sure,sn); s.stop(t+o.sure+sn*6.5); } }
  const V={s,g,bas:t,bit,onc:o.onc||0}; B.ses.push(V); s.onended=()=>{ const i=B.ses.indexOf(V); if(i>=0) B.ses.splice(i,1); try{ g.disconnect(); }catch(e){} }; return V;
}
/* çalgı notası: en yakın hesaplanmış kökten */
function nota(B,ad,m,hedef,t,v,o){ const r=Math.round(m/4)*4, O=ornek(B.C,ad,r); o=o||{}; o.k=Math.pow(2,(m-r+(o.ak||0))/12); return cal1(B,O,hedef,t,v,o); }

/* ------------------------------------------------------------------ */
/* EFEKTLER                                                            */
/* ------------------------------------------------------------------ */
/* Bütün perdeler Do majör beş sesinden (Do Re Mi Sol La): her sahnenin müziğiyle uyuşur. */
const BES=[72,74,76,79,81,84,86,88,91,93,96,98,100];
/* s.c(çalgı,nota,ne zaman,güç,yankı) · s.h(vuruş,ne zaman,güç,yankı,hız) · s.n: adım/basamak
   ara: aynı sesin en kısa aralığı · en: bir saniyede en çok · kis: müziği kısma oranı, ks: süresi · v: düzey */
const SES={
  /* dokunuş ve sayfalar */
  tik:   {ara:.035,en:14,v:1.52,f:s=>s.h("tik",0,1,0,[1,1.07,.94][s.say%3])},
  ac:    {ara:.09,v:.33,f:s=>{ s.h("gecis",0,.34,.1,1.55); s.c("kalimba",79,.02,.42,.3); s.c("kalimba",84,.075,.5,.3); }},
  kapa:  {ara:.09,v:.37,f:s=>{ s.h("gecis",0,.26,.1,1.3); s.c("kalimba",84,.01,.36,.3); s.c("kalimba",79,.06,.4,.3); }},
  kutu:  {ara:.12,v:.46,f:s=>{ s.h("pop",0,.7,.1); s.c("kalimba",76,.03,.4,.3); s.c("kalimba",84,.085,.42,.3); }},
  gecis: {ara:.18,v:.29,f:s=>s.h("gecis",0,1,.3,[1,1.08][s.say%2])},
  pop:   {ara:.04,en:12,v:1.04,f:s=>s.h("pop",0,1,.1,[1,1.12,.9][s.say%3])},
  bildirim:{ara:.35,v:.76,f:s=>{ s.h("pop",0,.6,.1,1.15); s.c("kalimba",88,.04,.32,.3); }},
  kilit: {ara:.2,v:1.05,f:s=>{ s.h("tok",0,.8,.1,.86); s.h("tok",.095,.62,.1,.78); }},
  /* cevaplar */
  dogru: {ara:.09,v:.72,kis:.55,ks:.55,onc:2,f:s=>{ const n=Math.max(0,s.n|0), i=n>8?7+n%2:n, a=BES[i], b=BES[i+2]; s.c("marimba",a,0,.62,.13); s.c("marimba",b,.078,.6,.3); s.c("cam",b+12,.082,.17+.012*i,.6); if(n>=2) s.c("cam",a+12,.15,.13,.6); if(n>=4) [0,2,4].forEach((k,j)=>s.c("cam",BES[Math.min(12,i+k)]+12,.17+j*.05,.085,.6)); if(n>=6) s.h("isilti",.12,.17,.6); }},
  yanlis:{ara:.15,v:.73,kis:.5,ks:.5,onc:2,f:s=>{ s.c("marimba",65,0,.52,.13); s.c("marimba",62,.125,.56,.3); s.h("tok",.125,.17,.1,.7); s.c("yastik",50,.125,.10,.3,{sure:.16,a:.02,s:.09}); }},
  tamam: {ara:.1,v:.71,kis:.7,ks:.35,f:s=>{ s.c("marimba",76,0,.55,.13); s.c("marimba",84,.085,.55,.3); s.c("cam",96,.09,.12,.6); }},
  /* ödüller */
  coin:  {ara:.042,en:12,v:1.09,kis:.8,ks:.25,f:s=>{ const k=[0,2,4,5,7,9,12][Math.min(6,s.zincir)]; s.c("jeton",83+k,0,.42,.13); s.c("jeton",88+k,.062,.5,.3); }},
  build: {ara:.2,v:.75,kis:.6,ks:.7,f:s=>{ s.h("tok",0,.72,.1,.82); s.h("tok",.115,.8,.1,.96); s.c("marimba",60,.21,.42,.13); s.c("marimba",67,.27,.42,.3); s.c("marimba",72,.33,.5,.3); s.c("cam",84,.39,.24,.6); }},
  up:    {ara:.3,v:.68,kis:.42,ks:1.0,onc:3,f:s=>{ const A=[[72,76,79,84],[67,72,76,84],[76,79,84,88]][s.say%3]; A.forEach((m,i)=>s.c("marimba",m,i*.068,.52+.03*i,.3)); s.c("cam",A[3]+12,.21,.2,.6); s.c("cam",A[2]+12,.27,.15,.6); s.c("kalimba",A[3],.27,.3,.6); s.h("isilti",.2,.14,.6); }},
  seviye:{ara:1.2,v:.88,kis:.2,ks:2.2,onc:4,f:s=>{ [60,64,67,72,76,79].forEach((m,i)=>s.c("marimba",m,i*.055,.36+.03*i,.3)); [[67,71,74,.36],[67,71,74,.50],[72,76,79,.64]].forEach(([a,b,c,t],i)=>{ const g=i===2?.5:.36; [a,b,c].forEach((m,j)=>s.c("marimba",m+(i===2?0:0),t+j*.006,g,.3)); s.h("kik",t,i===2?.62:.34,.1); }); [84,88,91,96].forEach((m,i)=>s.c("cam",m,.66+i*.06,.2,.6)); s.c("okarina",84,.64,.10,.6,{sure:.62,a:.05,s:.16}); s.h("zil",.12,.17,.6); s.h("isilti",.72,.24,.6); }},
  yildiz:{ara:.12,v:1.14,kis:.35,ks:.9,onc:4,f:s=>{ const n=clamp((s.n|0)||1,1,3), a=[79,84,88][n-1], w=[1,1.45,1.12][n-1]; s.c("marimba",a,0,.55*w,.3); s.c("cam",a+12,.004,.3*w,.6); s.c("cam",a,.01,.18*w,.6); s.h("isilti",.02,.13+.05*n,.6,.9+.1*n); if(n===3){ [84,91,96].forEach((m,i)=>s.c("cam",m,.09+i*.055,.2,.6)); s.c("marimba",79,.09,.34,.3); s.c("marimba",84,.15,.38,.3); s.h("kik",0,.5,.1); } }},
  /* sandık: tıkırtı, kapak, parıltı */
  tikirti:{ara:.35,v:.65,kis:.6,ks:.7,f:s=>s.h("tikirti",0,1,.1)},
  kapak: {ara:.6,v:.81,kis:.25,ks:1.7,onc:4,f:s=>{ s.h("gicirti",0,.36,.1); s.h("tok",.27,.8,.3,.72); s.h("savur",.24,.3,.3,.8); parla(s,.32); }},
  sandik:{ara:1.2,v:.79,kis:.25,ks:2.4,onc:4,f:s=>{ s.h("tikirti",0,.62,.1); s.h("gicirti",.60,.36,.1); s.h("tok",.87,.8,.3,.72); s.h("savur",.84,.3,.3,.8); parla(s,.92); }},
  /* süre */
  saat:  {ara:.2,v:1.07,f:s=>s.h("tahta",0,.7,.1,s.say%2?.84:1)},
  son:   {ara:.3,v:.86,kis:.8,ks:.3,onc:2,f:s=>{ const k=clamp((s.n|0)||1,1,5), m=[0,83,81,79,77,76][k]; s.h("tahta",0,.55,.1,1.06); s.c("kalimba",m,0,.46,.3); s.h("kik",.0,.34,0); s.h("kik",.17,.2,0); }},
  /* hareketler */
  savur: {ara:.07,v:.36,f:s=>s.h("savur",0,1,.1,[1,1.1,.92][s.say%3])},
  metal: {ara:.07,v:.74,f:s=>s.h("metal",0,1,.3,[1,1.05,.95][s.say%3])},
  birak: {ara:.06,v:1.54,f:s=>{ s.h("tok",0,.8,.1,1.1); s.h("pop",.01,.2,.1,.8); }},
  al:    {ara:.05,v:1.17,f:s=>s.h("pop",0,.8,.1,1.25)},
  damla: {ara:.08,v:.85,f:s=>s.h("damla",0,1,.6,[1,1.09,.93][s.say%3])},
  cevir: {ara:.08,v:.78,f:s=>s.h("kagit",0,1,.1,[1,1.06,.95][s.say%3])},
  kart:  {ara:.08,v:.35,f:s=>s.h("kagitKay",0,1,.1,[1,1.09,.94][s.say%3])},
  yeniKart:{ara:.3,v:.83,kis:.4,ks:1.0,onc:3,f:s=>{ const r=clamp((s.n|0)||1,1,3); s.h("kagit",0,.5,.1); [[79,84],[79,84,88],[79,84,88,91,96]][r-1].forEach((m,i)=>{ s.c("cam",m,.10+i*.062,.24,.6); s.c("marimba",m-12,.10+i*.062,.3,.3); }); if(r>1) s.h("isilti",.16,.12+.07*r,.6); if(r===3) s.h("zil",.0,.13,.6); }},
  /* zorlu hasta */
  vurus: {ara:.09,v:1.26,kis:.6,ks:.4,onc:2,f:s=>{ s.h("govde",0,.62,.1,[1,1.08,.94][s.say%3]); s.h("saplak",0,.72,.3); s.h("tok",.004,.62,.1,.72); s.c("marimba",62,.01,.3,.3); }},
  yenilgi:{ara:1.2,v:1.09,kis:.2,ks:2.1,onc:4,f:s=>{ s.h("govde",0,.9,.3,.86); s.h("saplak",0,.4,.3,.8); [76,72,67,64].forEach((m,i)=>s.c("marimba",m,.05+i*.075,.36,.3)); [0,.07,.13,.18].forEach((t,i)=>s.h("pop",.40+t,.38,.3,.8+i*.17)); [72,76,79,84].forEach((m,i)=>s.c("marimba",m,.66+i*.055,.46,.3)); [88,91,96].forEach((m,i)=>s.c("cam",m,.86+i*.06,.22,.6)); s.h("isilti",.82,.24,.6); }},
  /* oyun başı ve sonu */
  basla: {ara:.8,v:.67,kis:.6,ks:.6,onc:3,f:s=>{ s.h("gecis",0,.55,.3,1.1); [67,72,76,79].forEach((m,i)=>s.c("marimba",m,.05+i*.052,.42+.03*i,.3)); s.c("cam",91,.26,.17,.6); }},
  bitis: {ara:1.5,v:.87,kis:.25,ks:1.5,onc:3,f:s=>{ const iyi=s.n==null||s.n>=.7; if(iyi){ [[72,76],[74,79],[76,84]].forEach(([a,b],i)=>{ s.c("marimba",a,i*.125,.42,.3); s.c("marimba",b,i*.125+.008,.42,.3); }); [84,88,91].forEach((m,i)=>s.c("cam",m,.42+i*.055,.21,.6)); s.c("kalimba",72,.40,.32,.3); s.h("kik",.375,.42,.1); s.h("isilti",.42,.18,.6); } else { [[69,72],[67,72],[64,72]].forEach(([a,b],i)=>{ s.c("kalimba",a,i*.17,.29,.3); s.c("kalimba",b,i*.17+.012,.21,.3); }); s.c("cam",84,.42,.13,.6); } }},
  rozet: {ara:.6,v:.86,kis:.35,ks:1.1,onc:3,f:s=>{ [79,84,79,88].forEach((m,i)=>s.c("marimba",m,[0,.09,.18,.27][i],.46,.3)); s.c("cam",100,.28,.18,.6); s.c("cam",91,.33,.16,.6); s.h("isilti",.26,.18,.6); }},
  kalp:  {ara:.15,v:.53,f:s=>{ s.h("pop",0,.5,.1,1.1); s.c("kalimba",84,.02,.4,.3); s.c("kalimba",91,.1,.42,.6); }}
};
function parla(s,t){ [72,76,79,83,86,91].forEach((m,i)=>s.c("cam",m+(i>2?0:12),t+i*.052,.2+.01*i,.6)); [72,79,84].forEach((m,i)=>s.c("marimba",m,t+.01+i*.07,.4,.3)); s.h("isilti",t+.05,.34,.6); s.h("zil",Math.max(0,t-.28),.15,.6); }
/* klinikten gelen küçük olaylar: daha kısık, "ortam" kolundan */
const OLAY_SES={
  duduk:{ara:8,v:.26,f:s=>{ [50,57].forEach(m=>s.c("yastik",m,0,.55,.6,{sure:.8,a:.09,s:.22})); }},
  door:{ara:2.5,v:.31,f:s=>{ s.c("cam",88,0,.4,.6); s.c("cam",84,.2,.4,.6); }},
  cash:{ara:.5,v:.48,f:s=>{ s.h("salla",0,.35,.1,.8); s.c("jeton",91,.03,.4,.3); s.c("jeton",96,.09,.42,.3); }},
  drill:{ara:7,v:.081,f:s=>s.h("turbin",0,1,.3,[1,1.06,.95][s.say%3])},
  ring:{ara:.6,v:.31,f:s=>{ s.c("kalimba",81,0,.5,.3); s.c("kalimba",86,.085,.5,.6); }},
  call:{ara:3,v:.31,f:s=>{ s.c("vibrafon",86,0,.42,.6); s.c("vibrafon",81,.27,.42,.6); }}
};
/* başka dosyaların kullanabileceği öteki adlar */
const ES={ ok:"tamam", bad:"yanlis", jeton:"coin", odul:"up", tikla:"tik", dokun:"tik", dugme:"tik", acil:"ac", sayfa:"ac", kapat:"kapa", kapan:"kapa", pencere:"kutu", hisirti:"gecis", rozetler:"rozet", sayac:"saat", tiktak:"saat", son5:"son", sure:"son", su:"damla", balon:"pop", salla:"savur", firlat:"savur", tepsi:"metal", dusur:"metal", koy:"birak", tut:"al", kaldir:"al", cevirKart:"cevir", kartCevir:"cevir", kartKay:"kart", kartYeni:"yeniKart", boss:"vurus", darbe:"vurus", hasar:"vurus", zafer:"yenilgi", bossYenildi:"yenilgi", levelup:"seviye", seviyeAtla:"seviye", sandikAc:"kapak", sandikSalla:"tikirti", tikirdama:"tikirti", insa:"build", basladi:"basla", bitti:"bitis", evrim:"seviye", kalpler:"kalp" };
[1,2,3].forEach(n=>{ ES["yildiz"+n]="yildiz"; });

/* efekti B yolunda çalar; çalındıysa tanımını döndürür */
function efekt(B,ad,o,kol){
  o=o||{}; const m=/^yildiz([123])$/.exec(ad), T=kol==="ortam"?OLAY_SES:SES, X=T[ad]||T[ES[ad]]; if(!X) return null; ad=T[ad]?ad:ES[ad]; const gec=+o.gec||0, t=(o.t!=null?o.t:B.C.currentTime+.004)+(gec>20?gec/1000:gec);
  const L=B.son[ad]||(B.son[ad]=[]), enson=L.length?L[L.length-1]:-9; while(L.length&&L[0]<t-1) L.shift(); if(t-enson<(X.ara||.05)&&t>=enson||L.length>=(X.en||8)) return null; L.push(t);
  const say=B.say[ad]=(B.say[ad]||0)+1, z=B.zincir||(B.zincir={}); z[ad]=t-enson<.36?(z[ad]||0)+1:0;
  const pr=+o.perde||0, vv=(o.guc==null?1:clamp(+o.guc,0,1.5))*X.v*(1+(Math.random()-.5)*.09), ak=(Math.random()-.5)*.08, onc=5+(X.onc||0), k=kol||"efekt";
  X.f({ n:m?+m[1]:o.n, say, zincir:z[ad], c:(a,mm,dt,v,y,x)=>nota(B,a,mm+pr,B.yer(k,y),t+dt,v*vv,Object.assign({ak,onc,sure:a==="cam"?.55:.5,s:a==="cam"?.22:.14},x)), h:(a,dt,v,y,hiz)=>cal1(B,ornek(B.C,a),B.yer(k,y),t+dt,v*vv,{k:(hiz||1)*Math.pow(2,(pr*.6+ak*3)/12),onc}) });
  return X;
}

/* ------------------------------------------------------------------ */
/* MÜZİK: sahneler                                                      */
/* ------------------------------------------------------------------ */
/* akor: "bas  ses ses ses" · ezgi: nota, "." sus, "-" uzat · ölçüler "|" ile ayrılır, bölümler 8 ölçüdür */
const akorlar=s=>s.trim().split("|").map(o=>{ const p=o.trim().split(/\s+/).map(mid); return {b:p[0],k:p.slice(1)}; });
const ezgi=(s,N)=>s.trim().split("|").map(o=>{ const p=o.trim().split(/\s+/), L={}; p.forEach((x,i)=>{ if(x==="."||x==="-") return; let u=1; while(p[i+u]==="-") u++; L[i*N/p.length]={m:mid(x),u:u*N/p.length}; }); return L; });
/* kanal: c çalgı, v düzey, p yön, y yankı, a/s atak-sönüş, alt: bu notanın altında kalan sesler bir sekizli yukarı alınır, esik [başla,tam]: oyun yoğunluğu
   form satırı: b akor bölümü, e ezgi (yoksa eşlik; "*" doğaçlama), c ezgiyi çalan kanal, r ritim katmanı, f parıltı dolgusu, o ezgi sekizlisi */
const SAHNE={
  /* lobi: güneşli ve sakin. Fa majör, kalimba ezgisi, marimba eşliği */
  lobi:{ bpm:98, gece:84, vurus:4, sal:.12, olcek:[5,7,9,0,2],
    kanal:{ yas:{c:"yastik",v:.070,y:.35,a:.55,s:.30}, bas:{c:"bas",v:.30,y:.04}, esl:{c:"marimba",v:.155,p:-.35,y:.22,alt:60}, kal:{c:"kalimba",v:.36,p:.12,y:.3}, cam:{c:"cam",v:.125,p:.38,y:.5}, oka:{c:"okarina",v:.085,p:-.08,y:.4,a:.06,s:.09}, rit:{v:.10,p:.22,y:.08} },
    bolum:{ A:akorlar("F2 A3 C4 E4 G4 | D3 A3 C4 E4 F4 | G2 Bb3 D4 F4 A4 | C3 Bb3 C4 E4 G4 | A2 C4 E4 G4 A4 | D3 A3 C4 F4 | Bb2 A3 D4 F4 | C3 Bb3 D4 F4 G4"),
            B:akorlar("Bb2 A3 D4 F4 | C3 G3 C4 E4 | A2 G3 C4 E4 | D3 A3 C4 F4 | G2 Bb3 D4 F4 | C3 Bb3 E4 G4 | F2 A3 C4 E4 | C3 Bb3 D4 F4") },
    ezgi:{ A1:ezgi("A4 . C5 F5 . E5 . C5 | D5 . . A4 . C5 . . | Bb4 . D5 G5 . F5 . D5 | E5 . . G4 . C5 . . | C5 . E5 A5 . G5 . E5 | F5 . . D5 . A4 . . | D5 . C5 Bb4 . D5 . F5 | G5 . . D5 . C5 . .",16),
           A2:ezgi("F5 . E5 C5 . A4 . C5 | D5 . E5 F5 . A5 . . | G5 . F5 D5 . Bb4 . D5 | C5 . . E5 . G5 . . | A5 . G5 E5 . C5 . E5 | F5 . A5 . . D5 . . | D5 . F5 Bb5 . A5 . F5 | G5 . . D5 . . . .",16),
           B1:ezgi("F5 . D5 F5 . A5 . F5 | G5 . . E5 . C5 . . | A5 . G5 E5 . C5 . E5 | F5 . . D5 . . A4 . | Bb4 . D5 F5 . G5 . A5 | Bb5 . A5 G5 . E5 . C5 | A5 . . F5 . C5 . . | D5 . . . . . . .",16),
           B2:ezgi("F5 - - D5 - - A5 - | G5 - - - E5 - - . | E5 - - G5 - - A5 - | F5 - - - D5 - - . | D5 - - F5 - - G5 - | E5 - - - Bb5 - A5 - | A5 - - - - . G5 . | F5 - - - D5 - . .",16) },
    esl:["0..1..2.0..1..3.","..0..2..1...2.3."], esl2:["0.2.1.3.0.2.1.3.","0.2.1.3.2.1.0.2."], bas:["r.....f...r.f...","r.....f...f.r.n."],
    rit:[{h:"salla",r:1,p:["2.1.5.1.2.1.5.2.","2.1.5.1.2.1.5.1."]},{h:"kik",r:2,v:1.9,p:["5.........4.....","5.....3...4....."]},{h:"cember",r:2,v:.8,p:["....4.......4...","....4.....2.4..2"]}],
    form:[{b:"A",e:"A1",c:"kal",r:0},{b:"A",e:"A2",c:"kal",r:1,f:1},{b:"B",e:"B1",c:"cam",r:1,o:0},{b:"A",r:2,esl:2,f:1},{b:"B",e:"B2",c:"oka",r:2},{b:"A",e:"*",c:"kal",r:1,f:1},{b:"A",e:"A1",c:"cam",r:1,o:12},{b:"B",e:"B1",c:"kal",r:2,f:1}] },
  /* oyun: düşünmeyi bölmeyen hafif nabız. La minör / Do majör, yoğunlukla katman katman açılır */
  oyun:{ bpm:112, vurus:4, sal:.04, olcek:[0,2,4,7,9],
    kanal:{ yas:{c:"yastik",v:.060,y:.3,a:.4,s:.25}, esl:{c:"marimba",v:.205,p:-.22,y:.18,alt:64}, bas:{c:"bas",v:.30,y:.03,esik:[.08,.25]}, kal:{c:"kalimba",v:.27,p:.25,y:.32,esik:[.40,.60]}, cam:{c:"cam",v:.075,p:.42,y:.5,esik:[.72,.92]}, rit:{v:.10,p:.15,y:.06} },
    bolum:{ A:akorlar("A2 G3 C4 E4 | A2 G3 B3 E4 | F2 A3 C4 E4 | F2 G3 A3 C4 | C3 G3 B3 E4 | C3 G3 D4 E4 | G2 G3 B3 D4 | E3 G3 B3 D4"),
            B:akorlar("D3 F3 A3 C4 | D3 F3 A3 E4 | A2 G3 C4 E4 | A2 G3 B3 E4 | F2 A3 C4 E4 | G2 G3 B3 D4 | A2 G3 C4 E4 | G2 A3 C4 D4") },
    ezgi:{ R1:ezgi("E5 . G5 . . D5 . . | . . . . . . . . | C5 . E5 . . A4 . . | . . . . . . . . | E5 . G5 . . B5 . . | . . . . A5 . G5 . | D5 . . . B4 . . . | . . . . . . . .",16),
           R2:ezgi("A5 . F5 . . E5 . . | . . . . . . . . | C5 . E5 . . G5 . . | . . . . . . . . | A5 . G5 . . E5 . . | D5 . . . G5 . . . | E5 . . . C5 . . . | . . . . . . . .",16) },
    esl:["0.2.1.2.0.2.1.3.","0.2.1.2.3.2.1.2."], bas:["r.......r..r....","r.......r.....f."],
    rit:[{h:"salla",esik:[.22,.42],p:["1.3.1.3.1.3.1.3."]},{h:"salla",esik:[.7,.88],v:.8,p:[".1.2.1.2.1.2.1.2"]},{h:"cember",esik:[.36,.54],v:.9,p:["....4.......4...","....4.......4..2"]},{h:"kik",esik:[.42,.6],v:2.1,p:["5.......5.......","5.......5.....3."]},{h:"kik",esik:[.8,.95],v:1.7,p:["....4.......4..."]},{h:"sik",esik:[.76,.92],v:.75,p:["....5.......5..."]}],
    form:[{b:"A",e:"R1",c:"kal"},{b:"B",e:"R2",c:"kal",f:1},{b:"A",e:"*",c:"kal"},{b:"B",f:1,cam:1},{b:"A",e:"R1",c:"kal",cam:1}] },
  /* klinik: rahat bossa. Do majör, naylon gitar, vibrafon; tahta kasnak klave çalar */
  klinik:{ bpm:70, vurus:4, sal:.06, olcek:[0,2,4,7,9],
    kanal:{ yas:{c:"yastik",v:.036,y:.3,a:.7,s:.4}, bas:{c:"bas",v:.34,y:.04}, git:{c:"naylon",v:.120,p:-.3,y:.18}, vib:{c:"vibrafon",v:.20,p:.22,y:.35}, oka:{c:"okarina",v:.072,p:.05,y:.4,a:.06,s:.1}, cam:{c:"cam",v:.075,p:.42,y:.5}, rit:{v:.085,p:.18,y:.08} },
    bolum:{ A:akorlar("C3 B3 D4 E4 G4 | A2 G3 B3 C4 E4 | D3 F3 A3 C4 E4 | G2 F3 A3 B3 E4 | E3 G3 B3 D4 | A2 G3 Bb3 C#4 E4 | D3 F3 A3 C4 E4 | G2 F3 A3 C4 D4"),
            B:akorlar("F2 E3 A3 C4 G4 | F2 Ab3 C4 D4 F4 | E3 G3 B3 D4 | A2 G3 C#4 E4 | D3 F3 A3 C4 E4 | G2 F3 B3 E4 | C3 E3 A3 D4 G4 | G2 F3 A3 C4 D4") },
    ezgi:{ K1:ezgi(". . E5 . G5 . . B5 . . A5 . . . G5 . | E5 - - - . . G5 - - . E5 - - . . . | . . F5 . A5 . . C6 . . B5 . . . A5 . | E5 - - - . . B4 . D5 - - - . . . . | . . G5 . B5 . . D6 . . B5 . . . G5 . | Bb5 - - A5 . . G5 - - . E5 - - . . . | F5 - . E5 . . D5 - . . C5 . . . A4 . | D5 - - - - - . . . . . . . . . .",16),
           K2:ezgi(". . G5 . E5 . . G5 . . B5 . . . D6 . | C6 - - - . . B5 - . . G5 - - . . . | . . A5 . F5 . . A5 . . C6 . . . E6 . | D6 - - - . . B5 . A5 - - - . . . . | . . B5 . G5 . . B5 . . D6 . . . B5 . | E5 - - - . . G5 . A5 - . . G5 . . . | A5 - . . F5 - . . E5 - . . D5 . . . | C5 - - - - - . . . . . . . . . .",16),
           B1:ezgi("A5 - - - - . G5 . E5 - - - - . . . | Ab5 - - - - . F5 . D5 - - - - . . . | G5 - - - - . E5 . D5 - - . B4 - - . | C#5 - - . E5 - - . G5 - - . A5 - - . | A5 - - - - . F5 . E5 - - - - . . . | B5 - - - - . A5 . E5 - - - - . . . | G5 - - - - . D5 . E5 - - - - - - - | . . . . . . . . . . . . . . . .",16) },
    gitar:["x..x..x.....x...","..x...x..x..x..."], bas:["r.....f.f.....n."],
    rit:[{h:"cember",r:0,v:1.0,p:["5..5..5...5..5.."]},{h:"salla",r:1,v:.8,p:["3131213131312131"]},{h:"kik",r:1,v:1.5,p:["4.....3.4.....3."]},{h:"bongo",r:2,v:1.1,p:["..........3.4...","......3.....3.44"]}],
    form:[{b:"A",e:"K1",c:"vib",r:0},{b:"A",e:"K2",c:"vib",r:1},{b:"B",e:"B1",c:"oka",r:1,f:1},{b:"A",r:2},{b:"A",e:"*",c:"vib",r:1},{b:"B",e:"B1",c:"vib",r:2,f:1}] },
  /* şehir: üç dörtlük, iskelede sallanan tekne. Sol majör, okarina; altında dalga ve arada martı */
  sehir:{ bpm:106, vurus:3, sal:.05, olcek:[7,9,11,2,4], dalga:.23, marti:.075,
    kanal:{ yas:{c:"yastik",v:.058,y:.35,a:.45,s:.3}, bas:{c:"bas",v:.30,y:.05}, esl:{c:"marimba",v:.135,p:-.32,y:.24,alt:60}, oka:{c:"okarina",v:.105,p:.1,y:.42,a:.055,s:.09}, kal:{c:"kalimba",v:.30,p:.2,y:.34}, cam:{c:"cam",v:.105,p:.4,y:.5}, rit:{v:.085,p:-.2,y:.1} },
    bolum:{ A:akorlar("G2 B3 D4 G4 | F#2 A3 D4 F#4 | E3 B3 E4 G4 | C3 C4 E4 G4 | B2 B3 D4 G4 | A2 C4 E4 G4 | D3 A3 D4 G4 | D3 C4 D4 F#4"),
            B:akorlar("C3 C4 E4 G4 | B2 B3 D4 G4 | A2 C4 E4 G4 | G2 B3 D4 G4 | C3 C4 E4 G4 | D3 A3 D4 F#4 | E3 B3 E4 G4 | D3 C4 D4 F#4") },
    ezgi:{ S1:ezgi("B5 - A5 G5 - D5 | A5 - - F#5 - - | G5 - F#5 E5 - B4 | E5 - - G5 - - | D5 - G5 B5 - A5 | C6 - B5 A5 - E5 | G5 - - A5 - - | F#5 - - D5 - .",12),
           S2:ezgi("E5 - G5 C6 - B5 | B5 - - G5 - - | C6 - B5 A5 - G5 | B5 - - D5 - - | E5 - - G5 - E5 | F#5 - A5 D6 - - | B5 - - G5 - A5 | F#5 - - - . .",12),
           S3:ezgi("G5 . B5 D6 . B5 | A5 . . F#5 . . | E5 . G5 B5 . G5 | C6 . . G5 . . | D5 . G5 B5 . D6 | C6 . . A5 . . | B5 . A5 G5 . E5 | F#5 . . A5 . .",12) },
    esl:["....0.1.2.1.","....1.2.0.2."], bas:["r.......f...","r.......r..."],
    rit:[{h:"salla",r:1,p:["3...1.1.2.1.","3...1...2.1."]},{h:"cember",r:2,v:.6,p:["....3...3..."]},{h:"kik",r:2,v:1.8,p:["5..........."]}],
    form:[{b:"A",e:"S1",c:"oka",r:0},{b:"B",e:"S2",c:"oka",r:1,f:1},{b:"A",e:"S3",c:"kal",r:1},{b:"B",r:2,f:1},{b:"A",e:"S1",c:"kal",r:2},{b:"B",e:"S2",c:"oka",r:1,f:1}] },
  /* sonuç: kısa, sıcak bir nefes. Do majör */
  sonuc:{ bpm:92, vurus:4, sal:.10, olcek:[0,2,4,7,9],
    kanal:{ yas:{c:"yastik",v:.070,y:.35,a:.5,s:.3}, bas:{c:"bas",v:.28,y:.04}, esl:{c:"marimba",v:.135,p:-.3,y:.25,alt:60}, kal:{c:"kalimba",v:.34,p:.12,y:.32}, cam:{c:"cam",v:.11,p:.36,y:.5}, rit:{v:.09,p:.2,y:.08} },
    bolum:{ A:akorlar("C3 G3 C4 E4 | B2 G3 B3 D4 | A2 G3 C4 E4 | F2 A3 C4 E4 | E3 G3 C4 E4 | F2 A3 C4 E4 | G2 A3 C4 D4 | G2 G3 B3 D4") },
    ezgi:{ F1:ezgi("E5 . . G5 . . C6 . | B5 . . G5 . . D5 . | C5 . . E5 . . A5 . | G5 . . E5 . . C5 . | G5 . . C6 . . E6 . | C6 . . A5 . . E5 . | D5 . . G5 . . . . | D5 . . . . . . .",16) },
    esl:["0..1..2.0..1..2.","..0..1..2...1.2."], bas:["r.....f...r.....","r.....r...f....."],
    rit:[{h:"salla",r:1,p:["2.1.4.1.2.1.4.1."]}],
    form:[{b:"A",e:"F1",c:"kal",r:0,f:1},{b:"A",e:"*",c:"kal",r:1},{b:"A",e:"F1",c:"cam",r:1}] }
};
const yumus=(x,a,b)=>{ x=clamp((x-a)/(b-a),0,1); return x*x*(3-2*x); };

/* müzik motoru: notaları ileri tarihle yazar; B yolu canlı ya da çevrimdışı olabilir */
function muzikKur(B,tohum){
  const C=B.C, Z={T:null,ad:null,t:0,adim:0,olcu:0,olcuT:0,yog:.35,yogH:.35,kol:null,gece:false,yerler:{},sonra:undefined,gecisT:0}; let R=rasgele(tohum||1), sonM=76, kayit=null;
  const bpm=()=>Z.gece&&Z.T.gece||Z.T.bpm, adimS=()=>15/bpm(), N=()=>Z.T.vurus*4;
  function kolAc(t,giris){
    const d=B.g(0,B.suz), y=B.g(0,B.kis[1]), K={}; [d,y].forEach(x=>{ x.gain.setValueAtTime(0,t); x.gain.linearRampToValueAtTime(1,t+giris); });
    Object.keys(Z.T.kanal).forEach(k=>{ const q=Z.T.kanal[k], g=B.g(q.v); let c=g; if(q.p&&C.createStereoPanner){ c=C.createStereoPanner(); c.pan.value=q.p; g.connect(c); } c.connect(d); if(q.y) g.connect(B.g(q.y,y)); K[k]=g; });
    const kol={d,y,K}; if(Z.T.dalga&&!kayit){ const O=ornek(C,"dalga"), s=C.createBufferSource(), g=B.g(0,B.kol.ortam[0]); s.buffer=O.b; s.loop=true; s.connect(g); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(Z.T.dalga,t+2.2); s.start(t); kol.dalga={s,g}; } return kol;
  }
  function kolKapat(k,t){
    [k.d,k.y].forEach(x=>{ x.gain.cancelScheduledValues(t); x.gain.setTargetAtTime(0,t,.17); }); if(k.dalga){ k.dalga.g.gain.cancelScheduledValues(t); k.dalga.g.gain.setTargetAtTime(0,t,.4); try{ k.dalga.s.stop(t+2.4); }catch(e){} }
    B.ses.forEach(v=>{ if(v.kol===k&&v.bas>=t-.01){ try{ v.s.stop(t); }catch(e){} v.bit=t; } }); if(!C.length) setTimeout(()=>{ [k.d,k.y].forEach(x=>{ try{ x.disconnect(); }catch(e){} }); },2600+1000*Math.max(0,t-C.currentTime));
  }
  function gec(t){ const eski=Z.kol, ad=Z.sonra; Z.sonra=undefined; if(eski) kolKapat(eski,t); if(Z.ad) Z.yerler[Z.ad]=(Math.floor(Z.olcu/8)+1); Z.kol=null; Z.ad=ad; Z.T=ad?SAHNE[ad]:null; if(!Z.T) return; Z.adim=0; Z.olcu=(Z.yerler[ad]||0)*8; Z.t=Z.olcuT=t; Z.kol=kolAc(t,eski?.35:.9); }
  /* bir nota yazar */
  function yaz(k,m,t,v,u){ const q=Z.T.kanal[k]; if(q.esik) v*=yumus(Z.yog,q.esik[0],q.esik[1]); if(v<.03) return; if(q.alt) while(m<q.alt) m+=12; if(kayit){ kayit.push({c:q.c,m,t,v:v*q.v,u,k}); return; }
    const V=nota(B,q.c,m,Z.kol.K[k],t,v,DONGU[q.c]?{sure:Math.max(.08,u-(q.s||.1)),a:q.a,s:q.s,basla:R()*1.4,onc:1}:{sure:u,onc:k==="bas"?3:2}); if(V) V.kol=Z.kol; }
  function vur(h,t,v,hiz){ if(v<.02) return; if(kayit){ kayit.push({c:h,m:null,t,v:v*Z.T.kanal.rit.v,k:"rit"}); return; } const V=cal1(B,ornek(C,h),Z.kol.K.rit,t,v,{k:hiz,onc:1}); if(V) V.kol=Z.kol; }
  /* doğaçlama: ölçekten, akor seslerine yaslanan kısa cümleler; her turda başka */
  function doga(A,o,a,t,st,k){
    if(a%2) return; const i=a/2, n=N()/2, son=o%4===3, w=son?[.9,0,0,.5,0,0,0,0]:[.85,.12,.42,.7,.22,.5,.55,.2]; if(R()>(w[i%8]||.2)*(o%2?.8:1)) return;
    const S=Z.T.olcek, ak=A.k.map(m=>m%12), aday=[]; for(let m=69;m<=86;m++){ const p=m%12, akor=ak.indexOf(p)>=0; if(!akor&&(S.indexOf(p)<0||ak.indexOf((p+11)%12)>=0)) continue; const f=Math.abs(m-sonM); if(f>7||f===0&&R()<.7) continue; aday.push([m,(akor?(i%4===0?3:1.6):(i%4===0?.25:1))/(1+f*.34)*(1-Math.abs(m-77)*.045)]); }
    let top=0; aday.forEach(x=>top+=x[1]); let r=R()*top; for(const x of aday){ r-=x[1]; if(r<=0){ sonM=x[0]; break; } } yaz(k,sonM,t,.62+.3*R()+(i===0?.08:0),st*(n>6?4:3)*2);
  }
  function adim(){
    const T=Z.T, st=adimS(), n=N(), tur=Math.floor(Z.olcu/8), F=T.form[tur%T.form.length], L=T.bolum[F.b], o=Z.olcu%8, A=L[o], X=o<7?L[o+1]:T.bolum[T.form[(tur+1)%T.form.length].b][0], a=Z.adim, gece=Z.gece&&T.gece, t=Z.t+(a%2?T.sal*st:0), ins=()=>.93+.14*R(), oyn=()=>(R()-.5)*.009;
    if(a===0) A.k.forEach((m,i)=>yaz("yas",m,Z.t+i*.018,1,n*st+.05));
    const b=T.bas[o%T.bas.length][a]; if(b!=="."){ let m=b==="r"?A.b:b==="f"?A.b+7:X.b; while(m>54) m-=12; while(m<40) m+=12; const u=(()=>{ let k=1; const p=T.bas[o%T.bas.length]; while(a+k<n&&p[a+k]===".") k++; return k*st*.92; })(); yaz("bas",m,Math.max(0,t+oyn()*.5),(b==="r"?1:.76)*ins(),u); }
    if(T.gitar){ if(T.gitar[o%2][a]==="x") A.k.forEach((m,i)=>yaz("git",m,t+i*.012,(a===0?1:.84)*ins(),st*2.4)); }
    if(T.esl){ const P=F.esl===2&&T.esl2||T.esl, c=P[o%P.length][a]; if(c!==".") { const i=+c; yaz("esl",A.k[i%A.k.length]+12*Math.floor(i/A.k.length),t+oyn(),(a%8===0?1:.8)*ins()*(F.e?1:1.18),st*5); } }
    if(F.e==="*") doga(A,o,a,t,st,F.c); else if(F.e){ const q=T.ezgi[F.e][o][a]; if(q&&!(o!==0&&a!==0&&R()<.04)) yaz(gece&&F.c==="kal"?"cam":F.c,q.m+(F.o||0),t+oyn(),(.84+(a===0?.12:a%4===0?.06:0))*ins()*(gece&&F.c==="kal"?1.5:1),DONGU[T.kanal[F.c].c]?q.u*st*.96:Math.max(q.u*st,.5)); }
    if(F.f&&(o===3||o===7)&&a>=n/2&&a%2===0&&T.kanal.cam){ const i=(a-n/2)/2; yaz("cam",A.k[i%A.k.length]+12*Math.floor(i/A.k.length)+24,t,.52+.1*i,st*6); }
    if(F.cam&&a%2===0&&T.kanal.cam) yaz("cam",A.k[[0,1,2,1][a/2%4]%A.k.length]+24,t,.55+(a%4?0:.18),st*3);
    T.rit.forEach(q=>{ if(gece||q.r>(F.r||0)) return; const c=q.p[o%q.p.length][a]; if(c==="."||tur===0&&!q.esik&&o<(q.r===1?4:2)) return; vur(q.h,Z.t+(a%2?T.sal*st*.8:0)+oyn()*.5,+c/5*(q.v||1)*ins()*(q.esik?yumus(Z.yog,q.esik[0],q.esik[1]):1),1+(R()-.5)*.05); });
    if(T.marti&&!kayit&&a===0&&o%4===1&&R()<.20){ const V=cal1(B,ornek(C,"marti"),B.yer("ortam",.6),Z.t+R(),T.marti*(.5+.5*R()),{k:.86+R()*.3,onc:0}); if(V) V.kol=Z.kol; }
    if(Z.yog!==Z.yogH) Z.yog+=clamp(Z.yogH-Z.yog,-.02,.02);
  }
  const ilerle=()=>{ Z.t+=adimS(); if(++Z.adim>=N()){ Z.adim=0; Z.olcu++; Z.olcuT=Z.t; } };
  Z.tik=(simdi,ufuk)=>{
    if(!Z.T){ if(Z.sonra===undefined||Z.sonra===null) return; gec(simdi+.10); }
    if(Z.t<simdi){ let k=0; while(Z.t<simdi+.02&&k++<4000) ilerle(); }                 // ana iş takıldıysa kaçan adımlar atlanır, yetişmek için üst üste çalınmaz
    while(Z.t<simdi+ufuk){ if(Z.sonra!==undefined&&Z.t>=Z.gecisT-1e-4){ gec(Z.t); if(!Z.T) return; } adim(); ilerle(); }
  };
  /* sahne değişimi ölçü sonunda; ölçü sonu uzaksa ölçünün yarısında */
  Z.sahne=ad=>{
    if((Z.sonra!==undefined?Z.sonra:Z.ad)===ad) return; if(ad===Z.ad){ Z.sonra=undefined; return; } Z.sonra=ad; if(!Z.T) return;
    const simdi=C.currentTime+.06, bar=N()*adimS(), yar=Z.T.vurus===4?bar/2:bar; let g=Z.olcuT; while(g-yar>=simdi) g-=yar; while(g<simdi) g+=yar;
    const kalan=((Z.olcuT-g)%bar+bar)%bar; if(kalan>1e-3&&g+kalan-simdi<1.35) g+=kalan; Z.gecisT=g; if(g<=Z.t) gec(g);
  };
  /* sahnenin gerektirdiği örneklerin listesi: bir prova turu yapılır, ses çıkmaz */
  Z.gerek=ad=>{ const Y={T:Z.T,ad:Z.ad,t:Z.t,adim:Z.adim,olcu:Z.olcu,olcuT:Z.olcuT,yog:Z.yog,yogH:Z.yogH,kol:Z.kol,gece:Z.gece}, R0=R, L=new Set(); R=rasgele(5); kayit=[]; Object.assign(Z,{T:SAHNE[ad],ad,t:0,adim:0,olcu:0,yog:1,yogH:1}); try{ const n=SAHNE[ad].form.length*8*N(); for(let i=0;i<n;i++){ adim(); ilerle(); } kayit.forEach(x=>L.add(x.m==null?x.c:x.c+"|"+Math.round(x.m/4)*4)); if(Z.T.dalga){ L.add("dalga"); L.add("marti"); } } finally{ kayit=null; R=R0; Object.assign(Z,Y); } return [...L]; };
  Z.kaydet=(ad,s,yog)=>{ kayit=[]; Object.assign(Z,{T:SAHNE[ad],ad,t:0,adim:0,olcu:0,yog:yog==null?.35:yog,yogH:yog==null?.35:yog}); while(Z.t<s){ adim(); ilerle(); } const k=kayit; kayit=null; return k; };
  Z.dur=t=>{ if(Z.kol) kolKapat(Z.kol,t); if(Z.ad) Z.yerler[Z.ad]=Math.floor(Z.olcu/8)+1; Z.kol=null; Z.T=null; const ad=Z.sonra!==undefined?Z.sonra:Z.ad; Z.ad=null; Z.sonra=ad==null?undefined:ad; };
  return Z;
}

/* ------------------------------------------------------------------ */
/* CANLI KISIM: bağlam, düzeyler, uyku, ilk dokunuş                     */
/* ------------------------------------------------------------------ */
let A=null, B=null, Z=null, saat=0, susuk=false, dokunus=-1e9, sonIs=0, istenen="lobi", suzuk=false, mv=-1, otoY=true;
const oku=(k,v)=>{ try{ const x=localStorage.getItem(k); return x==null?v:x; }catch(e){ return v; } }, yazK=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} }, an=()=>performance.now();
const DZ={efekt:clamp(+oku("tepsi.sesvol","1")||0,0,1.2),ortam:clamp(+oku("tepsi.ortvol","1")||0,0,1.2)};
const sesVar=()=>!susuk&&!!(A&&A.sesAcik), muzVar=()=>!susuk&&!!(A&&A.muzikAcik);
const muzikDuzey=()=>{ const v=clamp(A?+A.muzikSes:.5,0,1); return 1.6*Math.pow(v,1.35); };
function baglam(){
  if(B) return B.C; const K=window.AudioContext||window.webkitAudioContext; if(!K) throw new Error("bu tarayıcıda ses yok"); let C; try{ C=new K({latencyHint:"interactive"}); }catch(e){ C=new K(); }
  try{ if(navigator.audioSession) navigator.audioSession.type="ambient"; }catch(e){}       // iOS: dinlenen müziği kesmez, sessiz tuşuna uyar
  B=yolKur(C); Z=muzikKur(B,(Date.now()%9973)+1); mv=-1; duzey(); isit(["tik","pop","gecis","kalimba|80","kalimba|84","marimba|72","marimba|76","marimba|80","marimba|84","cam|96","cam|88","marimba|64","jeton|84","jeton|88","isilti","tahta"]); return C;
}
function ayarla(p,v,s){ const t=B.C.currentTime; try{ p.cancelScheduledValues(t); p.setTargetAtTime(v,t,s||.05); }catch(e){ p.value=v; } }
function duzey(){ if(!B) return; B.kol.efekt.forEach(x=>ayarla(x.gain,DZ.efekt)); B.kol.ortam.forEach(x=>ayarla(x.gain,DZ.ortam)); const m=muzikDuzey(); if(m!==mv){ mv=m; B.kol.muzik.forEach(x=>ayarla(x.gain,m,.12)); } }
/* örnekler boş anlarda teker teker hesaplanır; oyun takılmaz */
const KUY=[]; let kT=0; function isit(L,bitti){ L.forEach(k=>KUY.push(k)); if(bitti) KUY.push(bitti); if(!kT) kT=setTimeout(isitTik,30); }
function isitTik(){ kT=0; const t0=an(); while(KUY.length&&an()-t0<7){ const k=KUY.shift(); if(typeof k==="function"){ k(); continue; } const p=k.split("|"); try{ ornek(B.C,p[0],p[1]?+p[1]:null); }catch(e){} } if(KUY.length) kT=setTimeout(isitTik,24); }
/* tarayıcı sesi yalnız dokunuşla açar; bağlam uyuduysa ya da kesildiyse yeniden uyandırılır */
function uyandir(){ if(!B||document.hidden) return; const C=B.C; if(C.state!=="running"&&C.state!=="closed"){ try{ const r=C.resume(); r&&r.catch&&r.catch(()=>{}); }catch(e){} } }
function dokundu(){
  dokunus=an(); if(!sesVar()&&!muzVar()) return; try{ const ilk=!B; baglam(); if(B.C.state!=="running"){ uyandir(); if(ilk||B.C.state==="interrupted"){ const s=B.C.createBufferSource(); s.buffer=B.C.createBuffer(1,1,22050); s.connect(B.C.destination); s.start(0); } } if(muzVar()) muzikBasla(); }catch(e){}
}
const etkin=()=>{ const u=navigator.userActivation; return an()-dokunus<600||(u?u.hasBeenActive:dokunus>0); };
function hazir(){ if(document.hidden) return false; if(!B){ if(!etkin()) return false; try{ baglam(); }catch(e){ return false; } } if(B.C.state==="running") return true; if(!etkin()) return false; uyandir(); return an()-dokunus<600; }
/* sesli efektte müzik kısılır */
function kisma(o,s){ const t=B.C.currentTime, son=t+s; if(B.kisS>t){ if(B.kisO<=o&&B.kisS>=son) return; o=Math.min(o,B.kisO); s=Math.max(son,B.kisS)-t; } B.kisO=o; B.kisS=t+s; B.kis.forEach(x=>{ const g=x.gain; g.cancelScheduledValues(t); g.setTargetAtTime(o,t,.022); g.setTargetAtTime(1,t+s,.30); }); }
function cal(ad,o){ if(!sesVar()||!hazir()) return false; let X=null; try{ X=efekt(B,ad,o); }catch(e){ console.warn("ses",ad,e); } if(!X) return false; sonIs=an(); if(X.kis&&Z.T) kisma(X.kis,X.ks||.4); return true; }
function ortamCal(ad){ if(!sesVar()||!hazir()) return; try{ if(efekt(B,ad,null,"ortam")) sonIs=an(); }catch(e){} }

/* müziğin saati */
const UFUK=1.0; let bekleyen=null;
function muzikTik(){
  if(!muzVar()){ muzikDur(); return; } if(document.hidden||B.C.state!=="running") return; if(muzikDuzey()!==mv) duzey();
  try{ Z.gece=!!(A.todIsNight&&A.todIsNight()); }catch(e){} Z.tik(B.C.currentTime,UFUK);
}
function muzikBasla(){ if(saat||!muzVar()) return; try{ baglam(); }catch(e){ return; } uyandir(); saat=setInterval(muzikTik,160); sahneyeGec(istenen); }
function muzikDur(){ clearInterval(saat); saat=0; bekleyen=null; if(B&&Z.T) Z.dur(B.C.currentTime+.01); }
function sahneyeGec(ad){ if(!saat) return; if(ad==null){ bekleyen=null; Z.sahne(null); return; } bekleyen=ad; const L=Z.gerek(ad).filter(k=>!BEL.has(k.replace("|",""))); const git=()=>{ if(bekleyen!==ad||!saat) return; bekleyen=null; Z.sahne(ad); muzikTik(); }; if(L.length) isit(L,git); else git(); }
function sahne(ad){ if(ad!=null&&!SAHNE[ad]) return; if(ad===istenen) return; istenen=ad; if(ad==="oyun") otoY=true; sahneyeGec(ad); }
function yogunluk(x,ic){ if(!ic) otoY=false; else if(!otoY) return; if(Z){ Z.yogH=clamp(+x||0,0,1); if(!Z.T) Z.yog=Z.yogH; } yogunluk.x=clamp(+x||0,0,1); }
yogunluk.x=.35;
function suz(v){ if(v===suzuk||!B) return; suzuk=v; const f=B.suz.frequency, t=B.C.currentTime; try{ f.cancelScheduledValues(t); f.setTargetAtTime(v?1500:17000,t,v?.10:.22); }catch(e){} }
function sustur(v){ susuk=v!==false; if(!B) return; ayarla(B.cikis.gain,susuk?0:1,.03); if(susuk) muzikDur(); else if(muzVar()) muzikBasla(); }
function kaz(k,x){ x=clamp(+x||0,0,1.2); if(k==="muzik"||k==="müzik"){ if(A) A.muzikSes=Math.min(1,x); } else if(k in DZ){ DZ[k]=x; yazK(k==="efekt"?"tepsi.sesvol":"tepsi.ortvol",String(x)); } else return; duzey(); }
/* kalan saniyeyi alır, son beş saniyede saniye başına bir kez çalar */
let sayS=99; function sayac(k){ const n=Math.ceil(k); if(n>5||n<1){ sayS=99; return; } if(n<sayS||n>sayS+1){ sayS=n; cal("son",{n}); } }
/* öteki dosyaların kendi küçük ses tablosu varsa aynı adları buradaki tınılara bağlar: TEPSI_SES.yerine(SES) */
let gsN=0, gsAn=-1e9; const YERINE={
  tik:s=>{ gsN=s===true?1:an()-gsAn>1700||gsN<=2?5:gsN-1; gsAn=an(); cal("son",{n:gsN}); }, saat:()=>cal("saat"), tut:()=>cal("al"), al:()=>cal("al"), birak:()=>cal("birak"), tok:()=>cal("birak"), dus:()=>cal("birak",{perde:-4,guc:1.3}),
  savur:()=>cal("savur"), metal:()=>cal("metal"), su:()=>cal("damla"), damla:()=>cal("damla"), pop:()=>cal("pop"), joker:()=>cal("tamam",{perde:3}), seri:()=>cal("pop",{guc:.7}), yildiz:i=>cal("yildiz",{n:(i|0)+1}),
  vurus:()=>cal("vurus"), yenilgi:()=>cal("yenilgi"), dogru:k=>cal("dogru",{n:k|0}), yanlis:()=>cal("yanlis"), sandik:()=>cal("sandik"), kart:()=>cal("kart"), cevir:()=>cal("cevir") };
function yerine(T){ if(T) Object.keys(T).forEach(k=>{ if(typeof T[k]==="function"&&YERINE[k]) T[k]=YERINE[k]; }); return T; }
/* boştayken bağlam uyutulur: pil */
setInterval(()=>{ if(B&&!saat&&B.C.state==="running"&&an()-sonIs>20000&&an()-dokunus>8000&&!B.ses.length){ try{ B.C.suspend(); }catch(e){} } },5000);
document.addEventListener("visibilitychange",()=>{ if(!B) return; try{ if(document.hidden){ ayarla(B.cikis.gain,0,.012); setTimeout(()=>{ if(document.hidden) B.C.suspend(); },70); } else { ayarla(B.cikis.gain,susuk?0:1,.12); if(saat||an()-sonIs<20000) uyandir(); } }catch(e){} });
["pointerup","touchend","click","keydown"].forEach(t=>document.addEventListener(t,dokundu,{capture:true,passive:true}));
document.addEventListener("pointerdown",()=>{ if(B&&B.C.state!=="running"&&(sesVar()||muzVar())) uyandir(); },{capture:true,passive:true});

/* ------------------------------------------------------------------ */
/* OYUNA BAĞLANMA                                                       */
/* ------------------------------------------------------------------ */
/* "up" bir kutlama sahnesinden geliyorsa sahnenin kendi sesi çalar */
function kutlamaSesi(){ const L=document.querySelectorAll(".sahne-kat:not(.git)"), k=L[L.length-1]; if(!k) return ["up"]; const c=k.classList; if(c.contains("sk-sandik")) return ["kapak"]; if(c.contains("sk-seviye")||c.contains("sk-evrim")) return ["seviye"]; if(c.contains("sk-yildiz")) return ["yildiz",{n:Math.max(1,[...k.querySelectorAll(".sk-yildizlar svg")].filter(s=>s.innerHTML.indexOf("FFC531")>=0).length||3)}]; return ["up"]; }
(window.TEPSI_EK=window.TEPSI_EK||[]).push(function(api){
  A=api; const O=api.olay; let bek=null, cevapAn=-1e9, sekme="";
  api.audioCtx=()=>{ const C=baglam(); uyandir(); return C; };
  /* doğru/yanlış sesi rec() içinden "ok"/"bad" olarak gelir; hemen ardından gelen olay kombo bilgisini taşır */
  api.sfx=ad=>{ if(!sesVar()) return; if(ad==="ok"||ad==="bad"){ if(an()-cevapAn<140) return; bek=ad; Promise.resolve().then(()=>{ if(bek===ad){ bek=null; cal(ad==="ok"?"tamam":"yanlis"); } }); return; } if(ad==="up"){ const k=kutlamaSesi(); cal(k[0],k[1]); return; } cal(ad); };
  api.amb=ortamCal; api.musicStart=()=>{ if(!saat&&muzVar()&&etkin()) muzikBasla(); }; api.musicStop=muzikDur;
  O.addEventListener("dogru",e=>{ bek=null; cevapAn=an(); const k=Math.max(0,(e.detail.kombo||1)-1); cal("dogru",{n:k}); yogunluk(yogunluk.x+.03+.02*Math.min(4,k),true); });
  O.addEventListener("yanlis",()=>{ bek=null; cevapAn=an(); cal("yanlis"); yogunluk(Math.max(.2,yogunluk.x-.16),true); });
  O.addEventListener("baslat",()=>{ sahne("oyun"); yogunluk(.22,true); cal("basla"); });
  O.addEventListener("soru",e=>{ const g=e.detail.g||{}, n=(g.qs||g.sets||[]).length||10, x=.24+.46*Math.min(1,(e.detail.sira||0)/Math.max(1,n-1)); if(x>yogunluk.x) yogunluk(x,true); });
  O.addEventListener("bitis",e=>{ const g=e.detail.g||{}, n=(g.log&&g.log.length)||(g.results&&g.results.length)||0; cal("bitis",{n:n?(g.correct||0)/n:e.detail.puan>0?.8:.2}); sahne("sonuc"); });
  O.addEventListener("ekran",e=>{ const d=e.detail, s=d.sekme||""; const y=s==="clinic"?"klinik":s==="city"?"sehir":s?"lobi":d.oyun?"oyun":null; if(y) sahne(y); if(s&&sekme&&s!==sekme) cal("gecis"); if(s||d.oyun) sekme=s; });
  /* düğme tıkı: cevap düğmeleri ve kendi sesi olan öğeler (data-sessiz) dışında */
  document.addEventListener("click",e=>{ if(!sesVar()) return; const b=e.target.closest&&e.target.closest("button,[role=button],a[href],label,summary"); if(!b||b.disabled||b.getAttribute("aria-label")==="Kapat"||b.closest("[data-sessiz],.cevap,.opt,.mini-item")) { const c=e.target.closest&&e.target.closest(".sk-sandik:not(.acik)"); if(c&&!c.dataset.tk){ c.dataset.tk=1; cal("tikirti"); } return; } cal("tik"); },true);
  /* alttan açılan sayfa, pencere ve bildirim sesleri */
  const kapanis=new MutationObserver(L=>L.forEach(m=>{ const n=m.target; if(n._kp) return; if(n.classList.contains("kapaniyor")||n.style.opacity==="0"){ n._kp=1; cal("kapa"); durum(); } })), bil=new MutationObserver(L=>{ if(L.some(m=>m.addedNodes.length)&&an()-sonIs>220) cal("bildirim"); });
  const durum=()=>suz(!![...document.querySelectorAll(".alt-kat,.kutu-kat")].some(n=>!n._kp&&n.isConnected));
  new MutationObserver(L=>{ let var_=false; for(const m of L){ for(const n of m.addedNodes){ const c=n.classList; if(!c) continue; if(c.contains("alt-kat")||c.contains("kutu-kat")){ cal(c.contains("alt-kat")?"ac":"kutu"); kapanis.observe(n,{attributes:true,attributeFilter:["class","style"]}); var_=true; } else if(c.contains("bildirimler")){ bil.observe(n,{childList:true}); if(an()-sonIs>220) cal("bildirim"); } } for(const n of m.removedNodes) if(n.classList&&(n.classList.contains("alt-kat")||n.classList.contains("kutu-kat"))){ if(!n._kp){ n._kp=1; cal("kapa"); } var_=true; } } if(var_) durum(); }).observe(document.body,{childList:true});
});

window.TEPSI_SES={ surum:1, cal, sahne, yogunluk:x=>yogunluk(x), sayac, sustur, kaz, yerine, get simdi(){ return istenen; }, adlar:()=>Object.keys(SES).concat(Object.keys(ES)),
  durum:()=>({baglam:B?B.C.state:"yok",ses:B?B.ses.filter(x=>x.bit>B.C.currentTime&&x.bas<=B.C.currentTime).length:0,yazili:B?B.ses.length:0,sahne:Z?Z.ad:null,istenen,yogunluk:Z?Z.yog:null,ornek:BEL.size,kuyruk:KUY.length}),
  _:{CALGI,VURUS,DONGU,SES,OLAY_SES,SAHNE,ES,ornek,hz,mid,SR,yolKur,efekt,muzikKur,BEL,get B(){ return B; },get Z(){ return Z; }} };
})();
