/* =====================================================================
   TEPSİ · DENİZ TRAFİĞİ
   ---------------------------------------------------------------------
   1) Yol ve tarife   her tekne saatin saf işlevidir: aynı saatte bakan
                      herkes aynı seferi görür, sahne ortadan açılınca
                      tekneler olması gereken yerdedir
   2) Çizim parçaları tekne gövdesi, pencere, korkuluk, mini insan
   3) Modeller        gemi, feribot, taksi, yatlar, yelkenli, kayık,
                      deniz ambulansı, yük gemisi (K: GX.Kalem)
   4) Su üstü izleri  köpük, gölge, yansıma, duman, fener halesi, yazı:
                      hepsi tek saydam ağ
   5) Filo            bütün tekneler tek iskeletli ağ (katı parça = kemik)
   6) kur(C)          sahneye bağlar; arayüz: tasarim/02-sozlesme-k55.md 3.2
   ===================================================================== */
(function(){
"use strict";
const PI=Math.PI, TAU=PI*2;
const kis=(x,a,b)=>x<a?a:x>b?b:x, ara=(a,b,k)=>a+(b-a)*k, yum=(a,b,x)=>{ x=kis((x-a)/(b-a),0,1); return x*x*(3-2*x); };
const mod=(a,b)=>((a%b)+b)%b;
/* tam sayıdan 0..1: her cihazda aynı sonucu verir (Math.sin vermez) */
const zar=(k,s)=>{ let h=Math.imul((k|0)^Math.imul((s|0)+1,0x9E3779B1),0x85EBCA6B); h^=h>>>13; h=Math.imul(h,0xC2B2AE35); h^=h>>>16; return (h>>>0)/4294967296; };

/* ------------------------------------------------------------------ */
/* 1) YOL VE TARİFE                                                    */
/* ------------------------------------------------------------------ */
/* Merkezcil Catmull-Rom eğrisi, eşit aralıklı örneklenir: yer sorgusu tek adım. Açı: 0=+x, artan=saat yönünün tersi (rotation.y) */
function yolKur(N,kapali){
  const n=N.length, al=i=>kapali? N[mod(i,n)] : N[kis(i,0,n-1)], X=[],Z=[]; const son=kapali?n:n-1;
  for(let i=0;i<son;i++){ let a=al(i-1),b=al(i),c=al(i+1),d=al(i+2);
    if(!kapali&&i===0) a=[2*b[0]-c[0],2*b[1]-c[1]]; if(!kapali&&i===n-2) d=[2*c[0]-b[0],2*c[1]-b[1]];
    const u=(p,q)=>Math.max(1e-3,Math.sqrt(Math.hypot(q[0]-p[0],q[1]-p[1]))), t1=u(a,b),t2=t1+u(b,c),t3=t2+u(c,d), m=Math.max(6,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/.35));
    for(let j=0;j<m;j++){ const t=t1+(t2-t1)*j/m, L=(p,q,x,y)=>[(p[0]*(y-t)+q[0]*(t-x))/(y-x),(p[1]*(y-t)+q[1]*(t-x))/(y-x)];
      const A1=L(a,b,0,t1),A2=L(b,c,t1,t2),A3=L(c,d,t2,t3),B1=L(A1,A2,0,t2),B2=L(A2,A3,t1,t3),C=L(B1,B2,t1,t2); X.push(C[0]); Z.push(C[1]); } }
  const e=kapali?N[0]:N[n-1]; X.push(e[0]); Z.push(e[1]);
  const S=[0]; for(let i=1;i<X.length;i++) S.push(S[i-1]+Math.hypot(X[i]-X[i-1],Z[i]-Z[i-1]));
  const L=S[S.length-1], k=Math.max(2,Math.round(L/.3)), h=L/k, ox=new Float32Array(k+1),oz=new Float32Array(k+1),oa=new Float32Array(k+1);
  for(let i=0,j=0;i<=k;i++){ const s=i*h; while(j<S.length-2&&S[j+1]<s) j++; const q=(s-S[j])/Math.max(1e-6,S[j+1]-S[j]); ox[i]=ara(X[j],X[j+1],q); oz[i]=ara(Z[j],Z[j+1],q); }
  for(let i=0;i<=k;i++){ const p=kapali?mod(i-1,k):Math.max(0,i-1), q=kapali?mod(i+1,k):Math.min(k,i+1); oa[i]=Math.atan2(-(oz[q]-oz[p]),ox[q]-ox[p]); if(i){ const f=oa[i]-oa[i-1]; oa[i]-=Math.round(f/TAU)*TAU; } }
  return {L,k,h,X:ox,Z:oz,A:oa,kapali:!!kapali};
}
/* s uzaklığındaki yer: o.x o.z ve teğet açısı o.a */
function yolda(Y,s,o){ let f=(Y.kapali?mod(s,Y.L):kis(s,0,Y.L))/Y.h, i=Math.floor(f); if(i>=Y.k) i=Y.k-1; f-=i; o.x=Y.X[i]+(Y.X[i+1]-Y.X[i])*f; o.z=Y.Z[i]+(Y.Z[i+1]-Y.Z[i])*f; o.a=Y.A[i]+(Y.A[i+1]-Y.A[i])*f; if(Y.kapali&&s>=Y.L) o.a+=Math.round((Y.A[Y.k]-Y.A[0])/TAU)*TAU*Math.floor(s/Y.L); return o; }
/* sabit hızdan yumuşak duruşa: t sn kala kalan yol ve hız (kalkışta tersi) */
const kalan=(v0,Td,p,t)=>t<Td? v0*Td/p*Math.pow(Math.max(0,t)/Td,p) : v0*Td/p+v0*(t-Td), hizi=(v0,Td,p,t)=>t<=0?0:t<Td? v0*Math.pow(t/Td,p-1) : v0;
const yakin=(a,h)=>a+Math.round((h-a)/TAU)*TAU;   // a açısının h'ye en yakın eşi

/* Yanaşma: {yol,yon,v,td,p,d1,d2,sure}. Burun d1..d2 arasında yolun yönünden yanaşma yönüne döner; yolun sonunda tekne yana kayar.
   cev ±1: tam geri döner (kıçtan yanaşma), yönü seçer. kalk: {td,p} yolun başında duruştan kalkar.
   Kalkış: önce {geri:{yol,sure,don}} (isteğe bağlı), sonra {yol,v,td,p,sure}. var: {td,p} yolun sonunda durur. */
const sureHes=(o,k)=>{ k.p=k.p||2; k.T=o.Y.L/o.v+o.td*(1-1/o.p)+k.td*(1-1/k.p); return k; };
function gelis(o){ o.Y=yolKur(o.yol); o.p=o.p||2; o.d1=o.d1||8; o.d2=o.d2||2; o.sure=o.sure||45; const e=o.Y.A[o.Y.k]; o.son=yakin(o.yon,o.cev?e+o.cev*3:o.donus!=null?o.donus:e); if(o.kalk){ sureHes(o,o.kalk); o.sure=o.kalk.T; } return o; }
function gidis(o){ o.p=o.p||2; o.sure=o.sure||45; o.Y=yolKur(o.yol); if(o.geri){ o.geri.Y=yolKur(o.geri.yol); o.gs=o.geri.sure; o.gb=o.geri.bekle||0; } else o.gs=o.gb=0; const a0=o.geri?o.yon+o.geri.don:o.yon; o.a0=a0; o.kay=yakin(o.Y.A[0],a0)-o.Y.A[0]; if(o.var){ sureHes(o,o.var); o.sure=o.var.T; } return o; }
const _y={x:0,z:0,a:0};
function gelisYeri(o,kala,q){ let r=kalan(o.v,o.td,o.p,kala), v=hizi(o.v,o.td,o.p,kala); const K=o.kalk; if(K&&kala>K.T-K.td){ r=o.Y.L-kalan(o.v,K.td,K.p,K.T-kala); v=hizi(o.v,K.td,K.p,K.T-kala); }
  const s=o.Y.L-r; q.gor=s>=-.01; yolda(o.Y,s,_y); const k=yum(o.d1,o.d2,r); q.x=_y.x; q.z=_y.z; q.a=ara(_y.a,o.son,k); const f=_y.a-q.a; q.v=v; q.ileri=v*Math.cos(f); q.yan=v*Math.sin(f); return q; }
function gidisYeri(o,gec,q){
  if(gec<o.gs+o.gb){ const g=o.geri, t=kis(gec/o.gs,0,1), k=t*t*t*(t*(t*6-15)+10); yolda(g.Y,k*g.Y.L,_y); q.gor=true; q.x=_y.x; q.z=_y.z; q.a=o.yon+g.don*yum(.12,1,k); const v=30*t*t*(1-t)*(1-t)*g.Y.L/o.gs, f=_y.a-q.a; q.v=v; q.ileri=v*Math.cos(f); q.yan=v*Math.sin(f); return q; }
  const t=gec-o.gs-o.gb, B=o.var, son=B&&t>B.T-B.td, s=son?o.Y.L-kalan(o.v,B.td,B.p,B.T-t):kalan(o.v,o.td,o.p,t), v=son?hizi(o.v,B.td,B.p,B.T-t):hizi(o.v,o.td,o.p,t); q.gor=s<=o.Y.L; yolda(o.Y,s,_y); q.x=_y.x; q.z=_y.z; q.a=ara(o.a0,_y.a+o.kay,yum(0,o.d||5,s)); const f=_y.a+o.kay-q.a; q.v=v; q.ileri=v*Math.cos(f); q.yan=v*Math.sin(f); return q; }

/* Tekne oyuncusu: per sn'de bir döngü, faz anında yanaşır, dur sn bağlı kalır. t: 1970'ten beri saniye.
   q.faz: "dur" bağlı · "git" ayrılıyor · "gel" geliyor · "ada" karşı kıyıda bekliyor · "yok" ufkun ötesinde · "gez" sürekli dolaşıyor
   q.bel: belirme (uzak uçta 5 sn'de belirir ya da silinir) */
function oyuncu(o){ const g=o.git, k=o.gel, y=o.yer, Tg=g?(o.ada?g.sure:Math.min(g.sure+g.gs+g.gb,(o.per-o.dur)*.5)):0, son=k&&o.ada?k.Y.A[0]:0;
  o.yeri=(t,q)=>{ q=q||{}; const u=mod(t-o.faz,o.per); q.u=u; q.gor=true; q.bel=1; q.v=q.ileri=q.yan=0;
    if(o.tur==="gez"){ const s=o.v*u; yolda(o.Y,s,q); q.faz="gez"; q.v=q.ileri=o.v; return q; }
    if(o.hep||u<o.dur){ q.faz="dur"; q.x=y.x; q.z=y.z; q.a=y.yon; return q; }
    if(u-o.dur<Tg){ q.faz="git"; gidisYeri(g,u-o.dur,q); if(!o.ada) q.bel=1-yum(Tg-5,Tg-.4,u-o.dur); if(q.gor) return q; }
    else if(o.per-u<k.sure){ q.faz="gel"; gelisYeri(k,o.per-u,q); if(!o.ada) q.bel=yum(k.sure-.2,k.sure-5,o.per-u); if(q.gor) return q; }
    else if(o.ada){ q.faz="ada"; q.x=o.ada.x; q.z=o.ada.z; q.a=son; return q; }
    q.faz="yok"; q.gor=false; q.bel=0; q.x=y.x; q.z=-400; q.a=0; return q; };
  return o; }

/* ---- liman çevresi: rotalar yer planından türetilir (px iskelenin ekseni). Açık denizde dört ada, batıda dalgakıran ve fener var:
        iki geçit (batı -15, doğu +18) ve doğuya açılan kıyı şeridi kullanılır. kr: kruvaziyer günü (gemi iskele başında) ---- */
/* TARİFE ZAMANLARI (sn): per döngü, faz yanaşma anı, dur bağlı kalınan süre. Hem 3B yollar hem sahnesiz tarife buradan okur */
const ZAMAN={feribot:{per:150,faz:0,dur:60},taksi:{per:75,faz:24,dur:22},yat:{per:450,faz:[217,337,412],dur:[300,225,300]}};
function limanYol(P,O){ const px=P.px, F=P.yanas.feribot, X=P.yanas.taksi, S=P.yanas.gemi, kr=!!O.kruvaziyer, L=[], k=(a,b)=>[px+a,b];   /* k: iskele eksenine göre nokta */
  /* feribot: batı geçidinden iner; gemi günü kıçını dolaşır, öteki günler boş gemi yerinden geçer */
  const boga=[k(-48,-215),k(-33,-160),k(-24,-116),k(-26,-85),k(-25.4,-67)], cikis=[k(9.6,-62),k(9.6,-73.5),k(4.4,-85),k(0,-98),k(3,-112),k(15,-121),k(40,-127),k(90,-133)];
  L.push(oyuncu({ad:"feribot",boy:F.boy,en:F.en,per:ZAMAN.feribot.per,faz:ZAMAN.feribot.faz,dur:ZAMAN.feribot.dur,yer:F,
    gel:gelis({yon:F.yon,v:5.2,td:24,p:2.2,d1:17,d2:2.3,sure:45,yol:boga.concat(kr? [k(-17,-54),k(-5,-46),k(6.5,-34.5),k(11.4,-26.5),k(12.7,-20.5),k(12.6,-15.8)] : [k(-20,-54),k(-14,-46.4),k(-4,-32.8),k(3,-23.9),k(7.2,-18.7),k(9.3,-15.3)]).concat([kr?k(10.3,-12.9):k(9.5,-12.8),[F.x+.6,F.z-2.3],[F.x,F.z]])}),
    git:gidis({yon:F.yon,v:5,td:13,p:2,d:6,sure:45,geri:{yol:kr? [[F.x,F.z],[F.x+.5,F.z-1.3],[F.x+2.3,F.z-3.5],[F.x+3.4,F.z-5]] : [[F.x,F.z],[F.x+.3,F.z-1.4],[F.x+1.3,F.z-3.6],[F.x+1.8,F.z-5.1]],sure:9,bekle:.4,don:kr?-1.45:-.74},
      yol:(kr? [[F.x+3.4,F.z-5],[F.x+3.1,F.z-8],[F.x+2.6,F.z-14],k(10.4,-34),k(9.2,-48)] : [[F.x+1.8,F.z-5.1],[F.x-.2,F.z-7.6],[F.x-3.6,F.z-12.6],[F.x-7.4,F.z-21],k(-1,-41),k(3.6,-52)]).concat(cikis)})}));
  /* su taksisi: karşı adayla iskele arasında mekik; hiç gözden kaybolmaz. İskelede kendi çevresinde döner, geri geri yanaşır. 75 sn'de bir: feribotla karşılaşmaz */
  const ada=O.ada||[3.4,-60.6];
  L.push(oyuncu({ad:"taksi",boy:X.boy,en:X.en,per:ZAMAN.taksi.per,faz:ZAMAN.taksi.faz,dur:ZAMAN.taksi.dur,yer:X,ada:{x:ada[0],z:ada[1]},
    gel:gelis({yon:X.yon,donus:PI*.5,v:6.4,td:13,p:2.1,d1:kr?10:12,d2:kr?1.8:2.4,kalk:{td:4.5},yol:[ada,[ada[0]-3.6,ada[1]+.2],[ada[0]-7.4,ada[1]+3],[ada[0]-9,ada[1]+8.2]].concat(kr? [k(-11.6,-45),k(-3.4,-38.6),k(5.8,-31),k(9,-22.4),k(8.2,-17.1)] : [k(-12.4,-44),k(-7.6,-35.6),k(-2.6,-27.8),k(2.8,-20.8),k(5.2,-17)]).concat([k(5.3,-14.9),[X.x+.75,X.z-1.75],[X.x,X.z]])}),
    git:gidis({yon:X.yon,v:6.4,td:7,p:2,d:4.6,var:{td:5},yol:(kr? [[X.x,X.z],[X.x+.8,X.z-1.1],[X.x+2.3,X.z-2.4],[X.x+4.8,X.z-4],[X.x+7,X.z-7],[X.x+7.8,X.z-12],k(9.4,-35),k(5.4,-45)] : [[X.x,X.z],[X.x+.45,X.z-2.4],[X.x+.5,X.z-6],[X.x-.4,X.z-12],[X.x-2,X.z-20],[X.x-2.3,X.z-30]]).concat([[ada[0]+6.7,ada[1]+9.4],[ada[0]+6.5,ada[1]+5.2],[ada[0]+5,ada[1]+1.5],[ada[0]+2.7,ada[1]-.1],ada])})}));
  /* Marina: kıçtan yanaşır, burnu denize bakar. faz: yanaşma anı, dur: bağlı kaldığı süre (450 sn'lik ortak döngü, yaklaşık 37 sn'de bir tekne kıpırdar) */
  (O.yatYeri||yatYerleri(P)).slice(0,3).forEach((b,i)=>{ const c=b.x, z=b.z;
    L.push(oyuncu({ad:"yat"+i,boy:b.boy,en:b.en,per:ZAMAN.yat.per,faz:ZAMAN.yat.faz[i],dur:ZAMAN.yat.dur[i],yer:{x:c,z,yon:PI/2},
      gel:gelis({yon:PI/2,cev:-1,v:4.6,td:20,p:2,d1:25,d2:7.6,sure:72,yol:[[290,-112],[230,-92],[170,-72],[124,-57.5],[98,-48],[82,-42.5],[c+22,-37.5],[c+10,-30.5],[c+4,-24.8],[c+.9,-21.8],[c,-18.6],[c,z-4],[c,z]]}),
      git:gidis({yon:PI/2,v:4.6,td:14,p:2,d:4,sure:70,yol:[[c,z],[c,z-4.5],[c+.8,-19.5],[c+4.6,-26],[c+13,-31.5],[c+27,-34.5],[86,-38.5],[102,-43],[124,-50.5],[170,-64],[230,-82],[290,-100]]})})); });
  /* balıkçı koyu ve deniz ambulansı: iskele başının batısından çıkar, dalgakıranla iskele arasından doğuya açılır; dönüşte doğu geçidinden iner */
  const cik=[k(-17.5,-10.7),k(-21.4,-11.6),k(-24.8,-14.4),k(-26.9,-19.6),k(-24.4,-25.6),k(-15,-27.7),k(-8.5,-27.8),k(0,-30),k(11,-33.6),k(36,-38.6),k(61,-41),k(87,-46.8),k(113,-56),k(161,-72),k(221,-92),k(281,-112)],
    gir=[k(-3,-230),k(-4,-150),k(-5,-118),k(-1,-98),k(6,-85.5),k(8.4,-74),k(5.6,-61),k(-1,-46),k(-5.8,-35.6),k(-12.4,-30.6),k(-22.4,-29),k(-28.4,-23.6),k(-27.8,-16.4),k(-23.4,-11.6),k(-19.4,-10.7),k(-16,-10.9)];
  [[-8.3,-13.25,165],[-13.9,-13.25,243]].forEach(([a,z,faz],i)=>{ const c=px+a;
    L.push(oyuncu({ad:"kayik"+i,boy:3.3,en:1.2,per:450,faz,dur:300,yer:{x:c,z,yon:0},
      gel:gelis({yon:0,v:3.4,td:13,p:2,d1:3,d2:.8,sure:75,yol:gir.slice(0,i?14:16).concat([[c-5.2,-11.1],[c-3.2,-11.7],[c-1.6,-12.6],[c,z]])}),
      git:gidis({yon:0,v:3.4,td:17,p:2,d:1.6,sure:75,yol:[[c,z],[c+1.2,z+.1],[c+2.3,z+.8],[c+2.5,z+1.9],[c+1.3,z+2.75],[c-.8,z+2.8],[c-3.8,-10.5]].concat(cik.slice(i?1:0))})})); });
  { const c=px-3.3,z=-10.5; L.push(oyuncu({ad:"ambulans",boy:4.2,en:1.5,per:450,faz:385,dur:357,yer:{x:c,z,yon:PI/2},
      gel:gelis({yon:PI/2,v:5,td:12,p:2,d1:3.6,d2:.4,sure:42,yol:gir.concat([[c-8,-10.7],[c-4,-10.9],[c-1.6,-11],[c,z]])}),
      git:gidis({yon:PI/2,v:5.4,td:15,p:2,d:3.4,sure:46,yol:[[c,z],[c-.4,z-.85],[c-1.5,z-1.35],[c-3.4,z-.9],[c-6.6,-10.5]].concat(cik)})})); }
  /* yelkenliler: sürekli dolaşır. Biri boş gemi yerinde (gemi günü açıkta), öteki doğuda */
  (kr? [[18.8,-44.5,4.6,4,.6,0],[30,-57,9,5,.76,.45]] : [[-12.2,-22.5,6,2.7,.55,0],[22,-51,8,5,.76,.45]]).forEach(([a,z,rx,rz,v,f],i)=>{ const N=[]; for(let j=0;j<10;j++){ const q=(i?1:-1)*j/10*TAU; N.push(k(a+Math.cos(q)*rx*(1+.12*Math.sin(q*2)),z+Math.sin(q)*rz)); }
    const Y=yolKur(N,true); L.push(oyuncu({ad:"yelken"+i,tur:"gez",boy:3.6,en:1.2,per:450,faz:f*450,Y,v:Math.max(1,Math.round(450*v/Y.L))*Y.L/450})); });
  /* ufuk: adaların ardından geçen yük gemisi ve (gemi günü değilse) Ege İncisi'nin uzak silueti */
  [["yuk",-138,900,0,1],kr?null:["siluet",-164,900,.5,-1]].forEach(q=>{ if(!q) return; const Y=yolKur(q[4]>0?[[px-300,q[1]-16],[px-90,q[1]],[px+90,q[1]-3],[px+300,q[1]-20]]:[[px+300,q[1]-20],[px+90,q[1]-3],[px-90,q[1]],[px-300,q[1]-16]]); L.push(oyuncu({ad:q[0],tur:"gez",uzak:true,boy:q[4]>0?26:30,en:q[4]>0?4.4:6,per:q[2],faz:q[3]*q[2],Y,v:Y.L/q[2]})); });
  if(kr) L.push(oyuncu({ad:"gemi",hep:true,boy:S.boy,en:S.en,per:900,faz:0,dur:900,yer:S}));
  return L; }
/* geliş gösterisi: gemi doğudan süzülür, rıhtıma paralel yavaşlar, yana kayarak yanaşır */
const gemiGelis=S=>gelis({yon:S.yon,v:9.6,td:13,p:2.1,d1:14,d2:3,sure:16,yol:[[S.x+112,S.z-30],[S.x+90,S.z-23],[S.x+66,S.z-16],[S.x+38,S.z-8.4],[S.x+18,S.z-4.6],[S.x+6.5,S.z-3.1],[S.x+1.6,S.z-1.9],[S.x,S.z]]});
/* yat yerleri: sahne plan.marina.yer verirse ondan, yoksa sahnedeki üç parmağın (x0+1,5 · 6,5 · 11,5; yarı en 0,96) arasına ve batısına */
function yatYerleri(P){ const m=P.marina; if(m.yer&&m.yer.length) return m.yer.map(q=>Array.isArray(q)?{x:q[0],z:q[1],boy:5.4,en:1.9}:{x:q.x,z:q.z,boy:q.boy||5.4,en:q.en||1.9}); return [4,9,-1].map((a,i)=>({x:m.x0+a,z:[-10.6,-10.9,-10.4][i],boy:[5.4,6,4.8][i],en:[1.84,1.95,2.4][i]})); }

/* ana ada: tek küçük hasta vapuru. acik: açık deniz noktaları (yakından uzağa ya da tersi) */
function anaYol(P){ const F=P.yanas.feribot, kapi=F.kapi||[F.x,F.z], kara=F.kara||[F.x,F.z+3]; let dx=kapi[0]-kara[0],dz=kapi[1]-kara[1]; const u=Math.hypot(dx,dz)||1; dx/=u; dz/=u;
  const d=q=>Math.hypot(q[0]-F.x,q[1]-F.z); let A=(P.acik||[]).map(q=>[q[0],q[1]]).filter(q=>d(q)>7); if(A.length>1&&d(A[0])>d(A[A.length-1])) A.reverse(); if(!A.length) A=[[F.x+dx*11,F.z+dz*11],[F.x+dx*30,F.z+dz*30]];
  const s=A[A.length-1], o=A.length>1?A[A.length-2]:[F.x,F.z]; let ex=s[0]-o[0],ez=s[1]-o[1]; const e=Math.hypot(ex,ez)||1; ex/=e; ez/=e; A.push([s[0]+ex*60,s[1]+ez*60],[s[0]+ex*170,s[1]+ez*170]);
  const y1=[F.x+dx*2.2,F.z+dz*2.2], y2=[F.x+dx*5,F.z+dz*5], b=F.boy||9, k=b/9;
  return [oyuncu({ad:"feribot",boy:b,en:F.en||3.4,per:210,faz:0,dur:45,yer:F,
    gel:gelis({yon:F.yon,v:4.4,td:18,p:2,d1:11*k,d2:2.4*k,sure:60,yol:A.slice().reverse().concat([y2,y1,[F.x,F.z]])}),
    git:gidis({yon:F.yon,v:4.4,td:13,p:2,d:6,sure:60,geri:{yol:[[F.x,F.z],y1,[F.x+dx*4-Math.cos(F.yon)*1.6*k,F.z+dz*4+Math.sin(F.yon)*1.6*k]],sure:8,bekle:.4,don:kis(Math.atan2(Math.sin(Math.atan2(-dz,dx)-F.yon),Math.cos(Math.atan2(-dz,dx)-F.yon)),-.7,.7)},yol:[[F.x+dx*4-Math.cos(F.yon)*1.6*k,F.z+dz*4+Math.sin(F.yon)*1.6*k]].concat(A)})})]; }

/*PARCALAR:bas*/
/* ------------------------------------------------------------------ */
/* 2) ÇİZİM PARÇALARI                                                  */
/*    Bütün modellerde su çizgisi y=0, burun +x, sancak +z, iskele -z   */
/* ------------------------------------------------------------------ */
let T=null, GX=null; const GM=new Map(), RK=new Map();
const ac=()=>{ T=window.THREE; GX=window.TEPSI_GFX; return !!(T&&GX); };
const geo=(k,f)=>{ let g=GM.get(k); if(!g) GM.set(k,g=f()); return g; };
const renk=h=>{ if(typeof h!=="string") return h; let c=RK.get(h); if(!c) RK.set(h,c=GX.lin(h)); return c; };
/* köşe köşe ağ kuran küçük tezgâh */
class Orgu{ constructor(){ this.p=[]; this.n=[]; this.c=[]; this.i=[]; }
  nok(x,y,z,a,b,c,r){ this.p.push(x,y,z); this.n.push(a,b,c); if(r) this.c.push(r.r,r.g,r.b); return this.p.length/3-1; }
  uc(a,b,c){ this.i.push(a,b,c); } dort(a,b,c,d){ this.i.push(a,b,c,a,c,d); }
  /* köşe normallerine bakıp yönü kendi bulan yüz */
  yuz(L){ const p=this.p,n=this.n,[a,b,c]=L, q=(i,k)=>p[i*3+k]; const ux=q(b,0)-q(a,0),uy=q(b,1)-q(a,1),uz=q(b,2)-q(a,2),vx=q(c,0)-q(a,0),vy=q(c,1)-q(a,1),vz=q(c,2)-q(a,2); let s=0; L.forEach(i=>{ s+=(uy*vz-uz*vy)*n[i*3]+(uz*vx-ux*vz)*n[i*3+1]+(ux*vy-uy*vx)*n[i*3+2]; }); const M=s<0?L.slice().reverse():L; for(let i=1;i<M.length-1;i++) this.uc(M[0],M[i],M[i+1]); }
  bitir(){ const g=new T.BufferGeometry(); g.setAttribute("position",new T.BufferAttribute(new Float32Array(this.p),3)); g.setAttribute("normal",new T.BufferAttribute(new Float32Array(this.n),3)); g.setIndex(this.i); if(this.c.length) g.userData.col=new T.BufferAttribute(new Float32Array(this.c),3); return g; } }
/* ağı kaleme yazar. o: pur met isi:[renk,güç] ruz duz · alt: alttan üste renk geçişi */
const BIR=[1,1,1], SIF=[0,0,0]; let PUS=null;   // PUS:{c,k}: uzak siluetler pus rengine karışır
const pusla=c=>PUS?{r:ara(c.r,PUS.c.r,PUS.k),g:ara(c.g,PUS.c.g,PUS.k),b:ara(c.b,PUS.c.b,PUS.k)}:c;
function koy(K,g,c,p,s,r,o){ o=o||{}; let col=g.userData.col||null; p=p||SIF; s=s||BIR;
  if(o.alt){ const A=g.attributes.position,a=renk(c),b=renk(o.alt),n=A.count,C=new Float32Array(n*3); let y0=1e9,y1=-1e9; for(let i=0;i<n;i++){ const y=A.getY(i); if(y<y0) y0=y; if(y>y1) y1=y; } for(let i=0;i<n;i++){ const k=(A.getY(i)-y0)/Math.max(1e-6,y1-y0); C[i*3]=ara(b.r,a.r,k); C[i*3+1]=ara(b.g,a.g,k); C[i*3+2]=ara(b.b,a.b,k); } col=new T.BufferAttribute(C,3); }
  if(PUS&&col){ const C=new Float32Array(col.count*3); for(let i=0;i<col.count;i++){ const q=pusla({r:col.getX(i),g:col.getY(i),b:col.getZ(i)}); C[i*3]=q.r; C[i*3+1]=q.g; C[i*3+2]=q.b; } col=new T.BufferAttribute(C,3); }
  const m=new T.Matrix4().compose(new T.Vector3(p[0],p[1],p[2]),new T.Quaternion().setFromEuler(new T.Euler(r?r[0]:0,r?r[1]:0,r?r[2]:0)),new T.Vector3(s[0],s[1],s[2])).premultiply(K.k);
  const k=pusla(renk(c)), e=o.isi?renk(o.isi[0]):null, q=o.isi?o.isi[1]:0; K.y.ekle(g,m,{r:col?1:k.r,g:col?1:k.g,b:col?1:k.b,pur:o.pur==null?.55:o.pur,met:o.met||0,kar:false,ruz:o.ruz||0,duz:!!o.duz,er:e?e.r*q:0,eg:e?e.g*q:0,eb:e?e.b*q:0,col}); return K; }
/* yerel eksen kaydırma: parça(K,x,y,z,a,s,f) içindeki çizimler o noktaya göredir */
function yerel(K,x,y,z,a,s,f){ const e=K.k.clone(); K.k.multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,a||0,0)),new T.Vector3(s||1,s||1,s||1))); f(); K.k.copy(e); }
/* pahlı kutu: 30 üçgenle yuvarlak görünür (taban yok; o.dip ile 44) */
function pahGeo(w,h,d,r,dip){ r=Math.min(r,w*.49,h*.49,d*.49); const O=new Orgu(),V={}; const S=[-1,1];
  S.forEach(a=>S.forEach(b=>S.forEach(c=>{ V[a+","+b+","+c]=[O.nok(a*w/2,b*(h/2-r),c*(d/2-r),a,0,0),O.nok(a*(w/2-r),b*h/2,c*(d/2-r),0,b,0),O.nok(a*(w/2-r),b*(h/2-r),c*d/2,0,0,c)]; })));
  const v=(a,b,c,i)=>V[a+","+b+","+c][i];
  S.forEach(a=>{ O.yuz([v(a,-1,-1,0),v(a,1,-1,0),v(a,1,1,0),v(a,-1,1,0)]); O.yuz([v(-1,-1,a,2),v(1,-1,a,2),v(1,1,a,2),v(-1,1,a,2)]); if(a>0||dip) O.yuz([v(-1,a,-1,1),v(1,a,-1,1),v(1,a,1,1),v(-1,a,1,1)]);
    S.forEach(b=>{ O.yuz([v(a,-1,b,0),v(a,1,b,0),v(a,1,b,2),v(a,-1,b,2)]); if(b>0||dip){ O.yuz([v(a,b,-1,0),v(a,b,1,0),v(a,b,1,1),v(a,b,-1,1)]); O.yuz([v(-1,b,a,1),v(1,b,a,1),v(1,b,a,2),v(-1,b,a,2)]); S.forEach(c=>O.yuz([v(a,b,c,0),v(a,b,c,1),v(a,b,c,2)])); } }); });
  return O.bitir(); }
function pah(K,c,w,h,d,x,y,z,r,o){ o=o||{}; const q=o.yari==null?Math.min(w,h,d)*.22:o.yari; return koy(K,geo("p"+[w,h,d,q].map(v=>v.toFixed(3)).join()+(o.dip?"d":""),()=>pahGeo(w,h,d,q,o.dip)),c,[x,y+h/2,z],null,r,o); }
const kutu=(K,c,w,h,d,x,y,z,r,o)=>koy(K,geo("kutu",()=>new T.BoxGeometry(1,1,1)),c,[x,y+h/2,z],[w,h,d],r,o);
const cub=(K,c,r,h,x,y,z,rt,o)=>koy(K,geo("cub"+(o&&o.n||8)+(o&&o.ust!=null?"u"+o.ust:""),()=>new T.CylinderGeometry(o&&o.ust!=null?o.ust:1,1,1,o&&o.n||8)),c,[x,y+h/2,z],[r,h,r],rt,o);
const top=(K,c,a,b,d,x,y,z,o)=>koy(K,geo("top"+(o&&o.n||8),()=>new T.SphereGeometry(1,o&&o.n||8,Math.round((o&&o.n||8)*.7))),c,[x,y,z],[a,b,d],o&&o.r,o);
const halka=(K,c,r,k,x,y,z,rt,o)=>koy(K,geo("hal"+(k/r).toFixed(2)+(o&&o.n||12),()=>new T.TorusGeometry(1,k/r,5,o&&o.n||12)),c,[x,y,z],[r,r,r],rt,o);
/* plan çizgisi: [x,z,nx,nz] listesi, köşeleri yuvarlak dikdörtgen (önde ve arkada ayrı yarıçap) */
function plan(x0,x1,d,rOn,rAr,n){ n=n||4; rAr=rAr==null?rOn:rAr; const P=[], q=d/2, kose=(cx,cz,r,a)=>{ for(let i=0;i<=n;i++){ const f=a+PI/2*i/n,c=Math.cos(f),s=-Math.sin(f); P.push([cx+r*c,cz+r*s,c,s]); } };
  rOn=Math.max(.001,Math.min(rOn,q)); rAr=Math.max(.001,Math.min(rAr,q)); kose(x1-rOn,-(q-rOn),rOn,0); kose(x0+rAr,-(q-rAr),rAr,PI/2); kose(x0+rAr,q-rAr,rAr,PI); kose(x1-rOn,q-rOn,rOn,PI*1.5); return P; }
const icer=(P,m)=>P.map(q=>[q[0]-q[2]*m,q[1]-q[3]*m,q[2],q[3]]);
/* plan boyunca duvar. o: dis (dışa pay) egik (üst kenarın içe çekilmesi) acik (halka kapanmaz) sec(i) (hangi dilimler) */
function duvar(K,c,P,y0,y1,o){ o=o||{}; const O=new Orgu(),n=P.length,d0=o.dis||0,e=o.egik||0,d1=d0-e,u=Math.hypot(y1-y0,e)||1,kh=(y1-y0)/u,ky=e/u;
  P.forEach(q=>{ O.nok(q[0]+q[2]*d0,y0,q[1]+q[3]*d0,q[2]*kh,ky,q[3]*kh); O.nok(q[0]+q[2]*d1,y1,q[1]+q[3]*d1,q[2]*kh,ky,q[3]*kh); });
  for(let i=0;i<n-(o.acik?1:0);i++){ const j=(i+1)%n; if(o.sec&&!o.sec(i,P[i],P[j])) continue; if(Math.abs(P[i][0]-P[j][0])+Math.abs(P[i][1]-P[j][1])<1e-4) continue; O.dort(i*2,j*2,j*2+1,i*2+1); } return koy(K,O.bitir(),c,null,null,null,o); }
/* düz kapak (yelpaze) */
function kapak(K,c,P,y,o){ const O=new Orgu(); let mx=0,mz=0; P.forEach(q=>{ mx+=q[0]; mz+=q[1]; }); const m=O.nok(mx/P.length,y,mz/P.length,0,1,0); P.forEach(q=>O.nok(q[0],y,q[1],0,1,0)); for(let i=0;i<P.length;i++) O.uc(m,i+1,(i+1)%P.length+1); return koy(K,O.bitir(),c,null,null,null,o); }
/* kenarı pahlı döşeme; o.ust: üst yüzün ayrı rengi */
function levha(K,c,P,y,h,o){ o=o||{}; const O=new Orgu(),n=P.length,ch=o.pah==null?Math.min(.06,h*.45):o.pah; P.forEach(q=>{ O.nok(q[0],y,q[1],q[2],0,q[3]); O.nok(q[0],y+h-ch,q[1],q[2],0,q[3]); O.nok(q[0]-q[2]*ch,y+h,q[1]-q[3]*ch,0,1,0); });
  for(let i=0;i<n;i++){ const j=(i+1)%n; O.dort(i*3,j*3,j*3+1,i*3+1); O.dort(i*3+1,j*3+1,j*3+2,i*3+2); } const I=icer(P,ch); koy(K,O.bitir(),c,null,null,null,o); return kapak(K,o.ust||c,I,y+h,{pur:o.pur}); }
/* güverte tahtaları: dışbükey planı boydan boya şeritlere böler */
function tahta(K,P,y,o){ o=o||{}; const R=(o.renk||["#d9a466","#cf9655","#e0ae72"]).map(renk), en=o.en||.24, O=new Orgu(); let z0=1e9,z1=-1e9; P.forEach(q=>{ z0=Math.min(z0,q[1]); z1=Math.max(z1,q[1]); });
  const x=z=>{ let a=1e9,b=-1e9; for(let i=0;i<P.length;i++){ const p=P[i],q=P[(i+1)%P.length]; if((p[1]-z)*(q[1]-z)>0) continue; const d=q[1]-p[1]; [Math.abs(d)<1e-6?p[0]:p[0]+(q[0]-p[0])*(z-p[1])/d,Math.abs(d)<1e-6?q[0]:p[0]+(q[0]-p[0])*(z-p[1])/d].forEach(v=>{ a=Math.min(a,v); b=Math.max(b,v); }); } return a>b?null:[a,b]; };
  const n=Math.max(2,Math.round((z1-z0)/en)), h=(z1-z0)/n; for(let i=0;i<n;i++){ const a=x(z0+h*i+1e-4),b=x(z0+h*(i+1)-1e-4); if(!a||!b) continue; const c=R[(i*2+(i>>2))%R.length], A=O.nok(a[0],y,z0+h*i,0,1,0,c),B=O.nok(a[1],y,z0+h*i,0,1,0,c),C=O.nok(b[1],y,z0+h*(i+1),0,1,0,c),D=O.nok(b[0],y,z0+h*(i+1),0,1,0,c); O.dort(A,D,C,B); } return koy(K,O.bitir(),"#ffffff",null,null,null,{pur:.72}); }
/* çizgi boyunca boru: N=[[x,y,z],...]; r sayı ya da (i)=>yarıçap */
function boru(K,c,N,r,o){ o=o||{}; const n=o.n||5,m=N.length,O=new Orgu(),R=typeof r==="function"?r:()=>r; const V=(a)=>new T.Vector3(a[0],a[1],a[2]), t=V(SIF),s=V(SIF),u=V(SIF),yk=new T.Vector3(0,1,0),xk=new T.Vector3(1,0,0);
  for(let i=0;i<m;i++){ const a=o.kapali?N[mod(i-1,m)]:N[Math.max(0,i-1)],b=o.kapali?N[(i+1)%m]:N[Math.min(m-1,i+1)]; t.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(); s.crossVectors(t,Math.abs(t.y)>.92?xk:yk).normalize(); u.crossVectors(s,t);
    for(let j=0;j<n;j++){ const f=j/n*TAU+(n===4?PI/4:0),x=Math.cos(f),y=Math.sin(f),nx=s.x*x+u.x*y,ny=s.y*x+u.y*y,nz=s.z*x+u.z*y,k=R(i); O.nok(N[i][0]+nx*k,N[i][1]+ny*k,N[i][2]+nz*k,nx,ny,nz); } }
  for(let i=0;i<m-(o.kapali?0:1);i++){ const q=(i+1)%m; for(let j=0;j<n;j++){ const w=(j+1)%n; O.dort(i*n+j,i*n+w,q*n+w,q*n+j); } }
  if(o.uc) [0,m-1].forEach(i=>{ const L=[]; for(let j=0;j<n;j++) L.push(i*n+j); if(i) L.reverse(); for(let j=1;j<n-1;j++) O.uc(L[0],L[j],L[j+1]); }); return koy(K,O.bitir(),c,null,null,null,o); }
/* korkuluk: çizgi [x,z] noktaları; dikmeler, üst küpeşte, ince ara tel */
function korkuluk(K,P,y,h,o){ o=o||{}; const kap=o.kapali!==false, c=o.renk||"#ffffff", ust=o.ust||c, Y=typeof y==="function"?y:()=>y, L=[0]; const N=kap?P.concat([P[0]]):P; for(let i=1;i<N.length;i++) L.push(L[i-1]+Math.hypot(N[i][0]-N[i-1][0],N[i][1]-N[i-1][1]));
  boru(K,ust,P.map(q=>[q[0],Y(q[0])+h,q[1]]),o.kal||.032,{n:4,kapali:kap,pur:.4}); if(!o.sade) boru(K,c,P.map(q=>[q[0],Y(q[0])+h*.52,q[1]]),.014,{n:3,kapali:kap,pur:.5});
  const top=L[L.length-1], n=Math.max(1,Math.round(top/(o.ara||.62))); for(let i=0,j=0;i<n+(kap?0:1);i++){ const s=top*i/n; while(j<L.length-2&&L[j+1]<s) j++; const f=(s-L[j])/Math.max(1e-6,L[j+1]-L[j]),x=ara(N[j][0],N[j+1][0],f),z=ara(N[j][1],N[j+1][1],f); koy(K,geo("dikme",()=>new T.CylinderGeometry(1,1,1,4,1,true)),c,[x,Y(x)+h/2,z],[.022,h,.022],null,{pur:.5}); } }
/* pencere: çerçeve ve parlayan cam (üstü açık, altı koyu; gece içeriden ışık) */
function camSekli(w,h,r,n){ const P=[]; r=Math.min(r,w/2,h/2); [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]].forEach(([a,b,k])=>{ for(let i=0;i<=n;i++){ const f=k*PI/2+PI/2*i/n; P.push([a*(w/2-r)+r*Math.cos(f),b*(h/2-r)+r*Math.sin(f)]); } }); return P; }
function pencere(K,w,h,x,y,z,ry,o){ o=o||{}; const r=o.yari==null?Math.min(w,h)*.3:o.yari, n=o.n||2, cr=o.cer==null?.045:o.cer, k=[w,h,r,cr,n].map(v=>v.toFixed(3)).join();
  const cam=geo("cam"+k,()=>{ const O=new Orgu(),P=camSekli(w,h,r,n); P.forEach(q=>O.nok(q[0],q[1],0,0,0,1)); for(let i=1;i<P.length-1;i++) O.uc(0,i,i+1); return O.bitir(); });
  const cer=cr>0&&geo("cer"+k,()=>{ const O=new Orgu(),A=camSekli(w,h,r,n),B=camSekli(w+cr*2,h+cr*2,r+cr,n),m=A.length; for(let i=0;i<m;i++){ O.nok(A[i][0],A[i][1],.018,0,0,1); O.nok(B[i][0],B[i][1],.006,0,0,1); } for(let i=0;i<m;i++){ const j=(i+1)%m; O.dort(i*2,i*2+1,j*2+1,j*2); } return O.bitir(); });
  const R=[0,ry||0,0], u=[x+Math.sin(ry||0)*.006,y,z+Math.cos(ry||0)*.006]; koy(K,cam,o.cam||(o.gece?"#ffd98a":"#8fd0ea"),u,null,R,{alt:o.gece?"#ffb950":(o.koyu||"#1f5d86"),pur:.16,isi:o.gece&&!o.sonuk?[o.isik||"#ffb84d",o.guc||1.25]:null}); if(cer) koy(K,cer,o.renk||"#ffffff",u,null,R,{pur:.45}); return K; }
/* yuvarlak gemi penceresi: 8 kenarlı cam ve halka */
function lomboz(K,r,x,y,z,ry,o){ o=o||{}; const cr=(o.cer==null?r*.34:o.cer)/r, R=[0,ry||0,0], u=[x+Math.sin(ry||0)*.006,y,z+Math.cos(ry||0)*.006], s=[r,r,1], n=8, C=i=>Math.cos((i+.5)*TAU/n), S=i=>Math.sin((i+.5)*TAU/n);
  const cam=geo("lom",()=>{ const O=new Orgu(); for(let i=0;i<n;i++) O.nok(C(i),S(i),0,0,0,1); for(let i=1;i<n-1;i++) O.uc(0,i,i+1); return O.bitir(); }), cer=geo("lom"+cr.toFixed(2),()=>{ const O=new Orgu(); for(let i=0;i<n;i++){ O.nok(C(i),S(i),.018,0,0,1); O.nok(C(i)*(1+cr),S(i)*(1+cr),.006,0,0,1); } for(let i=0;i<n;i++){ const j=(i+1)%n; O.dort(i*2,i*2+1,j*2+1,j*2); } return O.bitir(); });
  koy(K,cam,o.gece?"#ffd98a":"#8fd0ea",u,s,R,{alt:o.gece?"#ffb950":"#1f5d86",pur:.16,isi:o.gece&&!o.sonuk?[o.isik||"#ffb84d",o.guc||1.25]:null}); return koy(K,cer,o.renk||"#f3c25a",u,s,R,{pur:.45}); }
/* cam kuşak: plan çizgisini saran pencere şeridi, dikmeleriyle */
function kusak(K,P,y0,y1,o){ o=o||{}; const N=!!o.gece; duvar(K,N?"#ffdf9a":"#9fdcf2",P,y0,y1,{dis:o.dis==null?.012:o.dis,egik:o.egik,acik:o.acik,sec:o.sec,alt:N?"#ffb54a":(o.koyu||"#1d5a83"),pur:.14,isi:N?["#ffb84d",o.guc||1.1]:null});
  if(!o.bol) return; const L=[0],n=P.length,m=o.acik?n:n+1; for(let i=1;i<m;i++) L.push(L[i-1]+Math.hypot(P[i%n][0]-P[i-1][0],P[i%n][1]-P[i-1][1])); const t=L[m-1],q=Math.max(1,Math.round(t/o.bol)); for(let i=0,j=0;i<q;i++){ const s=t*(i+(o.acik?.0:.5))/q; while(j<m-2&&L[j+1]<s) j++; if(o.sec&&!o.sec(j,P[j],P[(j+1)%n])) continue; const A=P[j],B=P[(j+1)%n],f=(s-L[j])/Math.max(1e-6,L[j+1]-L[j]),nx=ara(A[2],B[2],f),nz=ara(A[3],B[3],f),e=(o.egik||0)/2; kutu(K,o.renk||"#ffffff",.05,Math.hypot(y1-y0,o.egik||0),.03,ara(A[0],B[0],f)+nx*(.016-e),y0,ara(A[1],B[1],f)+nz*(.016-e),[-(Math.atan2(o.egik||0,y1-y0)),Math.atan2(nx,nz),0].map((v,i)=>i===0?0:v),{pur:.45}); } }

/* ---- tekne gövdesi ----
   o:{L,B, y: güverte yüksekliği, kalk/kk: burun ve kıç yükselişi, egim: burun sarkması, dol: burun dolgunluğu (1.6 sivri .. 2.8 tombul), bas: burnun başladığı yer (0..1),
      kic: kıç eni oranı, rk: kıç köşe yarıçapı, dar: su hattı darlığı, bant:[[y0,y1,renk],...] y sayı ya da (x)=>y} */
function gNokta(o,u,f){ let ay=1; if(u<0){ u=-u; ay=-1; } if(u>1){ u=2-u; ay=-1; } const L=o.L,w=o.B/2*ara(o.dar==null?.82:o.dar,1,Math.pow(kis(f,0,1.2),.75)),ws=w*(o.kic==null?.86:o.kic),rk=Math.min(o.rk==null?.4:o.rk,ws*.98),xk=-L/2+(o.kegim||0)*(1-f),xm=-L/2+L*(o.bas==null?.52:o.bas),xb=L/2-(o.egim==null?.5:o.egim)*Math.pow(Math.max(0,1-f),1.15); let x,z;
  if(u<.06){ x=xk; z=(ws-rk)*u/.06; } else if(u<.2){ const q=(u-.06)/.14*PI/2; x=xk+rk-rk*Math.cos(q); z=ws-rk+rk*Math.sin(q); } else if(u<.48){ const q=(u-.2)/.28; x=ara(xk+rk,xm,q); z=ara(ws,w,Math.sin(q*PI/2)); } else { const q=(u-.48)/.52,s=Math.sin(q*PI/2); x=ara(xm,xb,s); z=w*Math.pow(Math.max(0,1-Math.pow(s,o.dol||2.2)),(o.siv||.62)+(1-f)*.22); }
  return [x,z*ay]; }
const gYuk=(o,x)=>x>0? (o.kalk||0)*Math.pow(x/(o.L/2),2.4) : (o.kk||0)*Math.pow(-x/(o.L/2),2);
const G_U=[0,.06,.095,.13,.165,.2,.3,.4,.48,.56,.63,.7,.76,.82,.87,.915,.955,.985,1];
function gYer(o,u,f){ const q=gNokta(o,u,f), y0=-.3; return [q[0],ara(y0,o.y+gYuk(o,q[0]),f),q[1]]; }
function govde(K,o){ const O=new Orgu(), y0=-.3, S=[], F=(y,x)=>((typeof y==="function"?y(x):y)-y0)/(o.y-y0), U=o.uz||o.sade?o.uz||G_U.filter((_,i)=>i%2===0):G_U, m=U.length;
  o.bant.forEach(b=>{ const c=renk(b[2]), k=(typeof b[1]==="number"&&typeof b[0]==="number"&&(b[1]-b[0])/(o.y-y0)>.34)?2:1; for(let i=0;i<=k;i++) S.push([b,i/k,c,i>0]); });
  const e=.012; const ek=(yan)=>{ S.forEach(([b,k,c,bag],r)=>{ U.forEach(u=>{ const xx=gNokta(o,u,.5)[0], f=ara(F(b[0],xx),F(b[1],xx),k), p=gYer(o,u,f), a=gYer(o,u-e,f),d=gYer(o,u+e,f),g=gYer(o,u,f-.03),h=gYer(o,u,f+.03); const ux=d[0]-a[0],uy=d[1]-a[1],uz=d[2]-a[2],vx=h[0]-g[0],vy=h[1]-g[1],vz=h[2]-g[2]; let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx; const l=Math.hypot(nx,ny,nz)||1; nx/=l; ny/=l; nz/=l; O.nok(p[0],p[1],p[2]*yan,nx,ny,nz*yan,c); }); }); };
  ek(1); ek(-1); const n=S.length*m; [0,n].forEach((t,y)=>{ S.forEach((s,r)=>{ if(!s[3]) return; for(let i=0;i<m-1;i++){ const a=t+(r-1)*m+i,b=a+1,c=t+r*m+i+1,d=t+r*m+i; if(y) O.dort(a,d,c,b); else O.dort(a,b,c,d); } }); });
  return koy(K,O.bitir(),"#ffffff",null,null,null,{pur:o.pur==null?.32:o.pur,met:.02}); }
/* gövdenin f yüksekliğindeki çevresi (plan çizgisi biçiminde): güverte, küpeşte, su hattı bununla kurulur */
function cevre(o,f,pay,sik){ const P=[],U=sik||G_U,e=.01; const ek=(u,y)=>{ const p=gNokta(o,u,f),a=gNokta(o,u-e,f),b=gNokta(o,u+e,f); let nx=(b[1]-a[1]),nz=-(b[0]-a[0]); const l=Math.hypot(nx,nz)||1; nx/=l; nz/=l; P.push([p[0]-nx*(pay||0),(p[1]-nz*(pay||0))*y,nx,nz*y]); };
  for(let i=U.length-1;i>=0;i--) ek(U[i],-1); for(let i=1;i<U.length-1;i++) ek(U[i],1); return P.map(q=>[q[0],q[1],q[2],q[3]]); }
/* y yüksekliğindeki güverte çizgisi: burun kalktıkça gövde kesiti daralır, döşeme dışarı taşmaz */
function kesit(o,y,pay,sik){ const P=[],U=sik||G_U,e=.01, F=u=>{ let f=1; for(let i=0;i<4;i++) f=Math.min(1,(y+.3)/(o.y+gYuk(o,gNokta(o,u,f)[0])+.3)); return f; }; const ek=(u,s)=>{ const p=gNokta(o,u,F(u)),a=gNokta(o,u-e,F(u-e)),b=gNokta(o,u+e,F(u+e)); let nx=b[1]-a[1],nz=-(b[0]-a[0]); const l=Math.hypot(nx,nz)||1; nx/=l; nz/=l; P.push([p[0]-nx*(pay||0),(p[1]-nz*(pay||0))*s,nx,nz*s]); };
  for(let i=U.length-1;i>=0;i--) ek(U[i],-1); for(let i=1;i<U.length-1;i++) ek(U[i],1); return P; }
/* gövde kenarını izleyen küpeşte borusu */
const kupeste=(K,o,c,r,f,g)=>boru(K,c,cevre(o,f==null?1:f,g&&g.pay||0).map(q=>[q[0],ara(-.3,o.y+gYuk(o,q[0]),f==null?1:f)+(g&&g.y||0),q[1]]),r,Object.assign({n:6,kapali:true,pur:.4},g));

/* ---- küçük eşya ---- */
const TEN=["#ffc49c","#eda577","#c9825d","#ffd6b4","#a45d42"], SAC=["#643731","#31283d","#994f30","#dba359","#454058","#c9c4bd"], UST=["#fd7968","#468ad1","#ffb43c","#93c962","#af78ca","#31bbad","#ee6187","#fff3dd","#5384a6"], ALT=["#315068","#6c4451","#304486","#43709c","#895943","#f0e2c4"];
/* mini insan: 1,3 boy, yüzü +z. o: {otur, kol:"yukari"|"dumen", ust, sapka, az (uzak görünüm)} */
function insan(K,x,y,z,a,s,o){ o=o||{}; const R=i=>zar(s*7+i,31), ten=TEN[Math.floor(R(1)*5)], sac=SAC[Math.floor(R(2)*6)], ust=o.ust||UST[Math.floor(R(3)*9)], alt=o.alt||ALT[Math.floor(R(4)*6)], k=(o.boy||1)*(window.TEPSI_KBOY||1);
  yerel(K,x,y,z,a,k,()=>{ if(o.az){ cub(K,ust,.17,.6,0,o.otur?-.1:.08,0,null,{n:6,ust:.62,pur:.75}); top(K,ten,.21,.21,.2,0,o.otur?.68:.86,.01,{n:6,pur:.7}); top(K,sac,.225,.17,.215,0,o.otur?.77:.95,-.03,{n:6,pur:.8}); return; }
    const h=o.otur?.02:.3; if(o.otur) [-.085,.085].forEach(u=>{ kutu(K,alt,.13,.12,.34,u,-.03,.15,null,{pur:.8}); kutu(K,alt,.11,.24,.12,u,-.24,.29,null,{pur:.8}); }); else [-.08,.08].forEach(u=>{ kutu(K,alt,.13,.28,.14,u,.05,0,null,{pur:.8}); kutu(K,"#3b3430",.13,.07,.2,u,0,.03,null,{pur:.7}); });
    cub(K,ust,.185,.36,0,h,0,null,{n:8,ust:.74,pur:.75}); const kol=o.kol; [-1,1].forEach(u=>{ if(kol==="yukari"&&u>0){ cub(K,ust,.055,.3,u*.24,h+.3,0,[0,0,-.5],{n:5,pur:.75}); elma(K,ten,u*.33,h+.62,0); } else if(kol==="dumen"){ cub(K,ust,.055,.27,u*.17,h+.09,.13,[1.15,0,u*.1],{n:5,pur:.75}); elma(K,ten,u*.15,h+.28,.27); } else { cub(K,ust,.055,.28,u*.2,h+.04,0,[0,0,u*.2],{n:5,pur:.75}); elma(K,ten,u*.235,h+.03,0); } });
    const b=h+.57; top(K,ten,.235,.225,.215,0,b,0,{n:8,pur:.65}); if(o.sapka){ koy(K,sacG(),o.sapka,[0,b+.05,-.005],[.255,.22,.245],null,{pur:.7}); cub(K,o.sapka==="#ffffff"?"#1c3d5c":o.sapka,.275,.035,0,b+.045,.03,null,{n:8,pur:.6}); } else koy(K,sacG(),sac,[0,b-.01,-.03],[.255,.27,.24],[-.32,0,0],{pur:.8});
    [-.085,.085].forEach(u=>koy(K,geo("goz",()=>{ const O=new Orgu(); for(let i=0;i<6;i++) O.nok(Math.cos(i*PI/3),Math.sin(i*PI/3),0,0,0,1); for(let i=1;i<5;i++) O.uc(0,i,i+1); return O.bitir(); }),"#2b2431",[u,b,.222],[.024,.034,1],[0,u*2.2,0],{pur:.3})); }); }
const elma=(K,c,x,y,z)=>koy(K,geo("elma",()=>new T.IcosahedronGeometry(1,0)),c,[x,y,z],[.062,.062,.062],null,{pur:.7}), sacG=()=>geo("sac",()=>new T.SphereGeometry(1,8,4,0,TAU,0,PI*.56));
const YUZ=(K,x,y,z,a,f)=>yerel(K,x,y,z,a,1,f);
/* can simidi (yüzü +z) */
function simit(K,x,y,z,a,r){ YUZ(K,x,y,z,a,()=>{ halka(K,"#ff6a3d",r,r*.3,0,0,0,null,{pur:.55}); for(let i=0;i<4;i++){ const f=i*PI/2+.4; pah(K,"#ffffff",r*.62,r*.34,r*.66,Math.cos(f)*r,Math.sin(f)*r-r*.17,0,[0,0,f],{pur:.55,dip:true}); } }); }
/* usturmaça: ipte asılı tampon */
const usturmaca=(K,x,y,z,b,c)=>{ cub(K,c||"#ffffff",.105*b,.46*b,x,y,z,null,{n:7,pur:.45}); top(K,"#1f3f63",.105*b,.09*b,.105*b,x,y+.46*b,z,{n:7}); top(K,"#1f3f63",.105*b,.09*b,.105*b,x,y,z,{n:7}); cub(K,"#f3e6c8",.014,.42*b,x,y+.5*b,z,null,{n:4}); };
/* diş amblemi (yüzü +z, eni yaklaşık 1) */
const disG=()=>geo("dis",()=>{ const s=new T.Shape(); s.moveTo(0,.36); s.bezierCurveTo(-.14,.52,-.47,.5,-.5,.16); s.bezierCurveTo(-.52,-.06,-.37,-.14,-.33,-.34); s.bezierCurveTo(-.3,-.56,-.18,-.6,-.13,-.4); s.bezierCurveTo(-.1,-.26,-.07,-.17,0,-.17); s.bezierCurveTo(.07,-.17,.1,-.26,.13,-.4); s.bezierCurveTo(.18,-.6,.3,-.56,.33,-.34); s.bezierCurveTo(.37,-.14,.52,-.06,.5,.16); s.bezierCurveTo(.47,.5,.14,.52,0,.36); return new T.ShapeGeometry(s,5); });
const amblem=(K,b,x,y,z,a,o)=>{ koy(K,disG(),o&&o.renk||"#ffffff",[x+Math.sin(a)*.012,y,z+Math.cos(a)*.012],[b,b,b],[0,a,0],Object.assign({pur:.4},o)); };
/* rüzgârda dalgalanan bayrak: direk ucundan ry yönüne. tur: "tr" Türk bayrağı, ya da [renk1,renk2] flama */
function bayrak(K,x,y,z,ry,w,h,tur){ const nx=6, G2=(O,s)=>{ for(let i=0;i<=nx;i++) for(let j=0;j<2;j++) O.nok(w*i/nx,(j-.5)*h,0,0,0,s); for(let i=0;i<nx;i++){ const a=i*2,b=a+1,c=a+2,d=a+3; if(s>0) O.dort(a,c,d,b); else O.dort(a,b,d,c); } };
  const yaz=(g,c,dz,s)=>{ const A=g.attributes.position; koy(K,g,c,[x+Math.sin(ry)*dz*s,y,z+Math.cos(ry)*dz*s],null,[0,ry,0],{pur:.8,ruz:(v,i)=>kis(A.getX(i)/w*.34,0,.4)}); };
  if(tur==="tr"){ const O=new Orgu(); G2(O,1); G2(O,-1); yaz(O.bitir(),"#e30a17",0,1); [1,-1].forEach(s=>{ const Q=new Orgu(),cx=w*.36,r=h*.26,q=h*.208,dx=h*.065,n=14; const P=[]; const f0=Math.acos(kis((r*r-q*q+dx*dx)/(2*dx*r),-1,1)); for(let i=0;i<=n;i++){ const f=f0+(TAU-2*f0)*i/n; const a=[cx+r*Math.cos(f),r*Math.sin(f)]; const g=Math.atan2(a[1],a[0]-cx-dx), l=Math.hypot(a[0]-cx-dx,a[1]); const b=[cx+dx+Math.min(q,l)*Math.cos(g),Math.min(q,l)*Math.sin(g)]; P.push([a,b]); } P.forEach(([a,b])=>{ Q.nok(a[0],a[1],0,0,0,s); Q.nok(b[0],b[1],0,0,0,s); }); for(let i=0;i<n;i++) Q.yuz([i*2,i*2+1,i*2+3,i*2+2]);
      const sx=cx+h*.36, m=Q.nok(sx,0,0,0,0,s); for(let i=0;i<10;i++){ const f=PI+i*PI/5,l=i%2?h*.052:h*.13; Q.nok(sx+Math.cos(f)*l,Math.sin(f)*l,0,0,0,s); } for(let i=0;i<10;i++) Q.yuz([m,m+1+i,m+1+(i+1)%10]); yaz(Q.bitir(),"#ffffff",.012,s); }); }
  else { const O=new Orgu(),c1=renk(tur[0]),c2=renk(tur[1]||tur[0]); [1,-1].forEach(s=>{ const b=O.p.length/3; for(let i=0;i<=nx;i++){ const k=1-i/nx*.86; for(let j=0;j<2;j++) O.nok(w*i/nx,(j-.5)*h*k,0,0,0,s,j?c1:c2); } for(let i=0;i<nx;i++){ const a=b+i*2; if(s>0) O.dort(a,a+2,a+3,a+1); else O.dort(a,a+1,a+3,a+2); } }); yaz(O.bitir(),"#ffffff",0,1); } }
/* direk ucunda flama ya da bayrak */
const gonder=(K,x,y,z,h,ry,w,b,tur)=>{ cub(K,"#f4f1ea",.022,h,x,y,z,null,{n:5}); top(K,"#ffc23d",.04,.04,.04,x,y+h+.02,z,{n:6}); bayrak(K,x+Math.cos(ry)*.02,y+h-b*.56,z-Math.sin(ry)*.02,ry,w,b,tur); };
/* çizgili tente: üst yüzü bombeli, uzunluğu x boyunca */
function tente(K,x0,x1,d,y,b,c1,c2,o){ o=o||{}; const n=o.n||Math.max(4,Math.round((x1-x0)/.3)), m=5, a=renk(c1), e=renk(c2||"#fffaf0"), O=new Orgu(); for(let i=0;i<n;i++){ const c=i%2?e:a, xa=ara(x0,x1,i/n), xb=ara(x0,x1,(i+1)/n); let p=null; for(let j=0;j<=m;j++){ const q=j/m*2-1, z=q*d/2, yy=y+b*(1-q*q), nz=q*b*4/d, l=Math.hypot(1,nz); const u=O.nok(xa,yy,z,0,1/l,nz/l,c), v=O.nok(xb,yy,z,0,1/l,nz/l,c); if(p) O.dort(p[0],u,v,p[1]); p=[u,v]; } [-1,1].forEach(s=>{ const A=O.nok(xa,y,s*d/2,0,.1,s,c),B=O.nok(xb,y,s*d/2,0,.1,s,c),C=O.nok(xb,y-.13,s*d/2,0,.1,s,c),D=O.nok(xa,y-.13,s*d/2,0,.1,s,c); if(s>0) O.dort(D,C,B,A); else O.dort(C,D,A,B); }); } return koy(K,O.bitir(),"#ffffff",null,null,null,{pur:.8}); }
/* oturma sırası: x boyunca, yüzü a yönüne */
function sira(K,c,x,y,z,a,w){ YUZ(K,x,y,z,a,()=>{ pah(K,c,w,.08,.36,0,.26,0,null,{pur:.6}); pah(K,c,w,.34,.07,0,.3,-.2,[-.14,0,0],{pur:.6,dip:true}); [-w/2+.12,w/2-.12].forEach(u=>kutu(K,"#ffffff",.05,.27,.3,u,0,-.02)); }); }
/*PARCALAR:son*/

/*MODELLER:bas*/
/* ------------------------------------------------------------------ */
/* 3) MODELLER  (K: GX.Kalem, renk, o)                                 */
/*    o: {gece, sade (düşük kademe), kemik(ad,[x,y,z],çiz), yazi(satır,...)} */
/* ------------------------------------------------------------------ */
const SU_KIRMIZI="#c4483a", AK="#fffaf0", KREM="#fff3df", TIK="#d9a466", LACI="#1c3d5c", ALTIN="#ffc23d", MERCAN="#ff7a59";
/* oynayan parça: filo kendi kemiğine yazar; filo dışında durağan duruşuyla yerinde çizilir */
function parca(K,o,ad,x,y,z,r,f){ if(o&&o.haric===ad) return; if(o&&o.kemik) return o.kemik(ad,[x,y,z],f); const e=K.k.clone(); K.k.multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(r[0],r[1],r[2])),new T.Vector3(1,1,1))); f(); K.k.copy(e); }
/* yazı levhası: merkez, yön, en, boy, renk, e: gövdenin dışa açılmasına uyan eğim */
const yazi=(o,id,x,y,z,a,w,h,c,e)=>{ if(o&&o.yazi) o.yazi(id,x,y,z,a,w,h,c,e||0); };
const isik=(o,x,y,z,c,r)=>{ if(o&&o.isik) o.isik(x,y,z,c,r); };
/* gövde kenarının x'teki z değeri ve kenar boyunca nokta dizisi */
function kenarZ(g,x,f){ let a=.2,b=1; for(let i=0;i<22;i++){ const m=(a+b)/2; if(gNokta(g,m,f==null?1:f)[0]<x) a=m; else b=m; } return gNokta(g,(a+b)/2,f==null?1:f)[1]; }
const kenar=(g,x0,x1,n,yan,pay,f)=>{ const P=[]; for(let i=0;i<=n;i++){ const x=ara(x0,x1,i/n); P.push([x,(kenarZ(g,x,f)-(pay||0))*yan]); } return P; };
/* gövde kenarından yükselen dolu parapet (baş taraf): fn(x) doğruysa çizilir */
function parapet(K,g,c,h,fn,o){ o=o||{}; const P=cevre(g,1,.0),O=new Orgu(),n=P.length,k=.05,Y=x=>g.y+gYuk(g,x); P.forEach(q=>{ const y=Y(q[0]),H=typeof h==="function"?h(q[0]):h; O.nok(q[0],y-.02,q[1],q[2],0,q[3]); O.nok(q[0]+q[2]*.04,y+H,q[1]+q[3]*.04,q[2],0,q[3]); O.nok(q[0]-q[2]*k,y+H,q[1]-q[3]*k,-q[2],0,-q[3]); O.nok(q[0]-q[2]*k,y-.02,q[1]-q[3]*k,-q[2],0,-q[3]); });
  for(let i=0;i<n;i++){ const j=(i+1)%n; if(!fn(P[i][0],P[i][1])||!fn(P[j][0],P[j][1])) continue; const a=i*4,b=j*4; O.dort(a,b,b+1,a+1); O.dort(a+1,b+1,b+2,a+2); O.dort(a+2,b+2,b+3,a+3); } koy(K,O.bitir(),c,null,null,null,{pur:.35,alt:o.alt});
  const L=[]; let son=null; for(let i=0;i<=n;i++){ const q=P[i%n]; if(fn(q[0],q[1])){ if(!son) L.push(son=[]); son.push([q[0]+q[2]*.0,Y(q[0])+(typeof h==="function"?h(q[0]):h)+.01,q[1]]); } else son=null; } if(L.length>1&&fn(P[0][0],P[0][1])){ const a=L.pop(); L[0]=a.slice(0,-1).concat(L[0]); } L.forEach(q=>{ if(q.length>1) boru(K,o.ust||"#c98a55",q,.055,{n:6,pur:.45,uc:true}); }); }

/* YOLCU FERİBOTU · 9 x 3,4 · güverte 1,32 (dünyada 0,50) · rampa iskele yanında ortada */
const FG={L:9,B:3.4,y:1.32,kalk:.55,kk:.05,egim:.8,dol:2.25,bas:.5,kic:.92,rk:.6,dar:.8};
function feribot(K,ana,o){ o=o||{}; ana=ana||"#1f78c8"; const iki=o.ikinci||ALTIN, N=!!o.gece, g=Object.assign({bant:[[-.3,.12,SU_KIRMIZI],[.12,.22,"#ffffff"],[.22,.95,ana],[.95,1.32,AK]]},FG);
  govde(K,g); icGovde(K,g,"#efe2c8",1.28,.03); tahta(K,kesit(g,1.3,.03),1.3,{en:.23}); kupeste(K,g,iki,.06,(.95+.3)/(1.32+.3),{pay:-.01,n:5}); 
  parapet(K,g,AK,.42,x=>x>1.55,{ust:"#c98a55"});
  /* yan korkuluklar; iskele yanında rampa ağzı açık */
  korkuluk(K,kenar(g,-4.05,1.5,5,1,.07),1.32,.5,{kapali:false}); korkuluk(K,kenar(g,-4.05,-.78,3,-1,.07),1.32,.5,{kapali:false}); korkuluk(K,kenar(g,.78,1.5,1,-1,.07),1.32,.5,{kapali:false}); korkuluk(K,[[-4.4,-1.05],[-4.43,0],[-4.4,1.05]],1.32,.5,{kapali:false});
  /* salon */
  const S=plan(-3.0,2.45,2.6,1.15,.5,5); duvar(K,AK,S,1.3,2.8,{alt:"#ecdcc2",pur:.6}); duvar(K,ana,S,1.3,1.56,{dis:.014,pur:.45}); duvar(K,iki,S,1.56,1.61,{dis:.018,pur:.45});
  kusak(K,S,1.86,2.46,{gece:N,sec:(i,p,q)=>Math.min(p[0],q[0])>1.2,bol:.62});
  [-2.45,-1.6,1.0].forEach(x=>pencere(K,.6,.56,x,2.16,-1.3,PI,{gece:N,sonuk:x<-2&&N})); [-2.45,-1.6,-.75,.1,.95].forEach((x,i)=>pencere(K,.6,.56,x,2.16,1.3,0,{gece:N,sonuk:N&&i===3}));
  /* kapı: karanlık boşluk, iki yana açılan sürgülü kanatlar */
  pencere(K,1.02,1.3,0,1.98,-1.305,PI,{yari:.18,cam:N?"#ffdf9a":"#3f6d86",koyu:N?"#ffae3f":"#132b3e",gece:N,cer:.06,renk:iki}); [-.62,.62].forEach(x=>{ pah(K,"#f4f8fa",.26,1.22,.05,x,1.36,-1.335,null,{pur:.4}); });
  /* üst güverte */
  const U=plan(-3.85,2.85,3.12,1.4,.6,5); levha(K,"#ffffff",U,2.78,.14,{ust:"#efe2c8",pur:.5}); duvar(K,ana,U,2.81,2.87,{dis:.008,pur:.4}); [[-3.6,-1.3],[-3.6,1.3]].forEach(([x,z])=>cub(K,"#ffffff",.05,1.48,x,1.3,z,null,{n:6}));
  korkuluk(K,icer(U,.09),2.92,.5,{ara:.7});
  /* merdiven (kıçta) */
  for(let i=0;i<6;i++) pah(K,i%2?"#ffffff":"#e6edf1",.2,.07,.72,-4.18+i*.2,1.45+i*.23,.0,null,{pur:.5}); [-.38,.38].forEach(z=>boru(K,"#ffffff",[[-4.25,1.95,z],[-3.1,3.35,z]],.022,{n:4}));
  /* oturma sıraları ve tente */
  [-3.05,-2.35,-1.65].forEach((x,i)=>[-.68,.68].forEach(z=>sira(K,i%2?iki:MERCAN,x,2.92,z,PI/2,1.0))); 
  tente(K,-3.6,-1.15,2.7,4.28,.2,ana,AK,{n:8}); [[-3.5,-1.25],[-3.5,1.25],[-1.25,-1.25],[-1.25,1.25]].forEach(([x,z])=>cub(K,"#ffffff",.035,1.38,x,2.92,z,null,{n:5}));
  /* baca */
  const B=plan(-.82,.12,.66,.3,.3,4); duvar(K,ana,B,2.9,4.05,{egik:.05,pur:.4}); duvar(K,"#ffffff",icer(B,.012),3.2,3.82,{dis:.02,egik:.02,pur:.4}); [0,PI].forEach(a=>amblem(K,.42,-.35,3.52,a?-.335:.335,a,{renk:ana})); levha(K,LACI,icer(B,.02),4.05,.1,{ust:"#16293a"}); [-.52,-.2].forEach(x=>cub(K,"#8d9aa5",.085,.2,x,4.1,0,null,{n:7}));
  /* kaptan köşkü */
  const Kp=plan(.5,2.35,1.95,.85,.25,5); duvar(K,AK,Kp,2.9,3.32,{alt:"#ecdcc2"}); kusak(K,Kp,3.32,3.84,{gece:N,egik:-.07,bol:.5,guc:.8}); const C=plan(.36,2.62,2.26,1.05,.35,5); levha(K,ana,C,3.84,.13,{ust:"#ffffff",pah:.05});
  pencere(K,.4,.42,.8,3.56,-1.0,PI,{gece:N}); pencere(K,.4,.42,.8,3.56,1.0,0,{gece:N});
  cub(K,"#ffffff",.05,1.15,.75,3.95,0,null,{n:6}); cub(K,"#ffffff",.022,.62,.75,4.72,0,[PI/2,0,0],{n:5}); koy(K,geo("korna",()=>new T.ConeGeometry(1,1,8,1,true)),ALTIN,[1.9,4.07,.28],[.09,.3,.09],[0,0,PI/2],{pur:.25,met:.4}); koy(K,geo("korna",()=>null),ALTIN,[1.95,4.07,.06],[.075,.24,.075],[0,0,PI/2],{pur:.25,met:.4}); pah(K,"#ffffff",.16,.16,.2,2.1,3.97,-.35); top(K,N?"#fff2c0":"#e7f6ff",.09,.09,.09,2.18,4.08,-.35,{isi:N?["#fff0b8",2.4]:null});
  parca(K,o,"radar",1.25,4.3,0,[0,.5,0],()=>{ pah(K,"#ffffff",.12,.09,.78,0,.0,0,null,{dip:true}); pah(K,ana,.13,.03,.5,0,.03,0); }); cub(K,"#ffffff",.06,.34,1.25,3.96,0,null,{n:6});
  /* seyir fenerleri: iskele kırmızı, sancak yeşil, pruva ve pupa beyaz */
  [[-1,"#ff3b3b"],[1,"#21d07a"]].forEach(([s,c])=>{ pah(K,LACI,.24,.18,.1,1.55,3.98,s*1.06); top(K,c,.07,.07,.07,1.6,4.08,s*1.12,{isi:[c,N?5:.5]}); isik(o,1.6,4.08,s*1.14,c,.9); }); top(K,"#ffffff",.06,.06,.06,.75,5.14,0,{isi:["#fff6d8",N?5:.4]}); isik(o,.75,5.14,0,"#fff3cf",1.0);
  /* can simitleri, can salı fıçıları, usturmaçalar, babalar */
  [[-2.6,-1.5,PI],[-.4,-1.5,PI],[-2.6,1.5,0],[-.4,1.5,0]].forEach(([x,z,a])=>simit(K,x,3.2,z,a,.15)); [[2.75,.55],[2.75,-.55]].forEach(([x,z])=>cub(K,"#ffffff",.15,.42,x-.0,1.32,z,null,{n:9,pur:.4}));
  [-3.3,-1.75,1.45,2.6].forEach(x=>usturmaca(K,x,.42,-(kenarZ(g,x,.8)+.1),1)); [-3,-.6,1.8].forEach(x=>usturmaca(K,x,.42,kenarZ(g,x,.8)+.1,1));
  [[3.35,.35],[3.35,-.35],[-3.95,1.15],[-3.95,-1.15]].forEach(([x,z])=>{ cub(K,LACI,.07,.2,x,1.3,z,null,{n:7}); cub(K,LACI,.1,.04,x,1.47,z,null,{n:7}); }); pah(K,iki,.34,.2,.3,3.05,1.3,0); 
  /* isim tabelası, bayrak, baş flaması */
  [-1,1].forEach(s=>{ pah(K,ana,1.92,.36,.05,-1.55,3.04,s*1.53,null,{pur:.4}); yazi(o,"ad",-1.55,3.22,s*1.562,s>0?0:PI,1.8,.34,"#ffffff"); const x=s>0?-1.8:-.15; yazi(o,"ad",x,.58,s*(kenarZ(g,x,.55)+.025),s>0?0:PI,2.1,.4,"#ffffff",.18); });
  gonder(K,-4.34,1.34,0,1.15,PI,.78,.5,"tr"); gonder(K,3.98,1.95,0,.75,PI,.5,.26,[iki,"#ffffff"]);
  /* mürettebat */
  if(!o.sade){ insan(K,2.75,1.32,.05,PI*.9,3,{ust:"#ffffff",alt:LACI,sapka:"#ffffff"}); }
  /* yan rampa */
  parca(K,o,"rampa",0,1.3,-1.72,[1.53,0,0],()=>{ pah(K,"#ffffff",1.22,.07,1.36,0,-.07,-.68,null,{pur:.45,dip:true}); [-.49,.49].forEach(x=>kutu(K,ana,.1,.012,1.2,x,-.082,-.68)); [-.13,-1.23].forEach(z=>kutu(K,ana,1.08,.012,.1,0,-.082,z)); koy(K,disG(),ana,[0,-.08,-.68],[.5,.5,.5],[PI/2,0,PI],{pur:.4}); kutu(K,"#54636f",1.02,.012,1.24,0,0,-.68,null,{pur:.9}); for(let i=0;i<5;i++) kutu(K,"#8795a1",1.0,.02,.05,0,.004,-.2-i*.24); [-.58,.58].forEach(x=>pah(K,iki,.07,.09,1.34,x,-.02,-.68,null,{pur:.45,dip:true})); });
  /* güvertede bekleyen yolcular */
  if(o.yolcu) FY.slice(0,o.yolcu).forEach((q,i)=>parca(K,o,"yolcu"+i,q[0],q[1],q[2],[0,0,0],()=>insan(K,0,0,0,q[3],11+i,{kol:i===1?"yukari":null})));
  return K; }
/* HASTA VAPURU · 5,6 x 2,2 · güverte 1,19 (dünyada 0,37) · biniş kıç güvertesinden (x=-1,85), iskele yanında; o.ayna sancak yanı için */
const VG={L:5.6,B:2.2,y:1.19,kalk:.52,kk:.05,egim:.66,dol:2.35,bas:.48,kic:.93,rk:.42,dar:.8}, V_KX=-1.85;
function vapur(K,ana,o){ o=o||{}; ana=ana||"#17938c"; const iki=o.ikinci||MERCAN, N=!!o.gece, g=Object.assign({bant:[[-.3,.11,SU_KIRMIZI],[.11,.2,"#ffffff"],[.2,.84,ana],[.84,1.19,AK]]},VG), kz=o.ayna?["#21d07a","#ff3b3b"]:["#ff3b3b","#21d07a"], x0=V_KX;
  govde(K,g); icGovde(K,g,"#efe2c8",1.15,.03); tahta(K,kesit(g,1.17,.03),1.17,{en:.2}); kupeste(K,g,iki,.05,(.84+.3)/(1.19+.3),{pay:-.01,n:5}); parapet(K,g,AK,.36,x=>x>1.35,{ust:"#c98a55"});
  korkuluk(K,kenar(g,-2.5,1.3,5,1,.07),1.19,.46,{kapali:false}); korkuluk(K,kenar(g,-2.5,x0-.5,1,-1,.07),1.19,.46,{kapali:false}); korkuluk(K,kenar(g,x0+.5,1.3,3,-1,.07),1.19,.46,{kapali:false}); korkuluk(K,[[-2.72,-.6],[-2.74,0],[-2.72,.6]],1.19,.46,{kapali:false});
  /* kamara: yuvarlak burunlu, önü panoramik cam, yanlarda pencereler, arkada kapı */
  const S=plan(-1.0,1.52,1.62,.74,.26,5); duvar(K,AK,S,1.17,2.5,{alt:"#ecdcc2",pur:.6}); duvar(K,ana,S,1.17,1.4,{dis:.014,pur:.45}); duvar(K,iki,S,1.4,1.45,{dis:.018,pur:.45}); kusak(K,S,1.7,2.2,{gece:N,sec:(i,p,q)=>Math.min(p[0],q[0])>.7,bol:.5});
  [-1,1].forEach(s=>[-.62,.02].forEach((x,i)=>pencere(K,.44,.44,x,1.95,s*.81,s>0?0:PI,{gece:N,sonuk:N&&i>0&&s<0}))); pencere(K,.62,1.02,-1.0,1.72,0,-PI/2,{yari:.16,gece:N,cam:N?"#ffdf9a":"#3f6d86",koyu:N?"#ffae3f":"#132b3e",cer:.05,renk:iki});
  /* çatı, kaptan köşkü, baca */
  const U=plan(-1.16,1.72,1.94,.86,.34,5); levha(K,"#ffffff",U,2.5,.12,{ust:ana,pah:.045}); duvar(K,iki,U,2.53,2.58,{dis:.008});
  const Kp=plan(.22,1.36,1.24,.52,.2,4); duvar(K,AK,Kp,2.62,2.94,{alt:"#ecdcc2"}); kusak(K,Kp,2.94,3.32,{gece:N,egik:-.05,bol:.42,guc:.8}); levha(K,iki,plan(.1,1.56,1.44,.62,.26,4),3.32,.11,{ust:"#ffffff",pah:.045}); [-1,1].forEach(s=>amblem(K,.27,.72,2.795,s*.624,s>0?0:PI,{renk:ana}));
  const B=plan(-.72,-.08,.5,.24,.24,4); duvar(K,"#ffffff",B,2.62,3.42,{egik:.03,pur:.4}); duvar(K,iki,B,2.98,3.16,{dis:-.008,pur:.4}); levha(K,LACI,icer(B,.02),3.42,.08,{ust:"#16293a"}); cub(K,"#8d9aa5",.075,.15,-.4,3.48,0,null,{n:7});
  cub(K,"#ffffff",.035,.95,.42,3.42,0,null,{n:6}); top(K,"#ffffff",.05,.05,.05,.42,4.4,0,{n:6,isi:["#fff6d8",N?5:.4]}); isik(o,.42,4.4,0,"#fff3cf",.9); koy(K,geo("korna",()=>new T.ConeGeometry(1,1,8,1,true)),ALTIN,[1.2,3.5,.2],[.07,.24,.07],[0,0,PI/2],{pur:.25,met:.4}); parca(K,o,"radar",.86,3.62,0,[0,.5,0],()=>pah(K,"#ffffff",.09,.07,.5,0,0,0,null,{dip:true})); cub(K,"#ffffff",.045,.2,.86,3.42,0,null,{n:6});
  /* kıç güvertesi: çizgili gölgelik, oturma yeri */
  tente(K,-2.62,-1.06,1.86,2.62,.15,iki,AK,{n:6}); [[-2.52,-.84],[-2.52,.84]].forEach(([x,z])=>cub(K,"#ffffff",.03,1.44,x,1.19,z,null,{n:5})); sira(K,ana,-2.1,1.19,.72,PI,.95); sira(K,ana,-2.46,1.19,-.0,PI/2,.8);
  /* tabelalar, can simitleri, fenerler, usturmaçalar */
  [-1,1].forEach(s=>{ pah(K,ana,1.32,.28,.045,.02,2.24,s*.985,null,{pur:.4}); yazi(o,"ad",.02,2.38,s*1.012,s>0?0:PI,1.24,.25,"#ffffff"); yazi(o,"ad",.7,.54,s*(kenarZ(g,.42,.55)+.02),s>0?0:PI,1.05,.2,"#ffffff",.16); nazar(K,.11,1.82,.86,s*(kenarZ(g,1.82,.78)+.03),s>0?.5:PI-.5); });
  [[.52,1],[-.3,1],[.52,-1]].forEach(([x,s])=>simit(K,x,1.62,s*.85,s>0?0:PI,.13)); [[-1,kz[0]],[1,kz[1]]].forEach(([s,c])=>{ pah(K,LACI,.18,.14,.08,1.02,3.4,s*.7); top(K,c,.055,.055,.055,1.06,3.48,s*.75,{n:6,isi:[c,N?5:.5]}); isik(o,1.06,3.48,s*.77,c,.7); });
  [-2.35,-1.2,.1,1.3].forEach(x=>usturmaca(K,x,.36,-(kenarZ(g,x,.8)+.09),.85)); [-1.9,0,1.3].forEach(x=>usturmaca(K,x,.36,kenarZ(g,x,.8)+.09,.85)); [[2.0,.28],[2.0,-.28],[-2.5,.74],[-2.5,-.74]].forEach(([x,z])=>{ cub(K,LACI,.055,.17,x,1.17,z,null,{n:7}); cub(K,LACI,.08,.035,x,1.31,z,null,{n:7}); });
  gonder(K,-2.68,1.2,0,.95,PI,.62,.4,"tr"); gonder(K,2.4,1.72,0,.55,PI,.4,.22,[iki,"#ffffff"]); if(!o.sade) insan(K,1.75,1.19,.1,PI*.5,3,{ust:"#ffffff",alt:LACI,sapka:"#ffffff"});
  /* biniş rampası */
  parca(K,o,"rampa",x0,1.17,-1.08,[1.5,0,0],()=>{ pah(K,"#ffffff",.9,.06,1.0,0,-.06,-.5,null,{pur:.45,dip:true}); kutu(K,"#54636f",.76,.012,.92,0,0,-.5,null,{pur:.9}); for(let i=0;i<4;i++) kutu(K,"#8795a1",.74,.02,.045,0,.004,-.14-i*.23); [-.43,.43].forEach(x=>pah(K,iki,.055,.08,.98,x,-.02,-.5,null,{pur:.45,dip:true})); koy(K,disG(),ana,[0,-.07,-.5],[.42,.42,.42],[PI/2,0,PI],{pur:.4}); });
  if(o.yolcu) VY.slice(0,o.yolcu).forEach((q,i)=>parca(K,o,"yolcu"+i,q[0],q[1],q[2],[0,0,0],()=>insan(K,0,0,0,q[3],171+i,{otur:!!q[4],kol:i===1?"yukari":null}))); return K; }
/* hasta vapurunda yolcu yerleri: ilk ikisi inecekler, sonraki oturan */
const VY=[[-1.55,1.19,-.62,PI],[-2.2,1.19,-.45,PI*1.05],[-2.1,1.5,.66,PI,1]];
/* gövdenin iç yüzü: güverte kenarından tabana, dış kabuğun içinde kalır */
function icGovde(K,g,c,yAlt,pay,o){ const A=kesit(g,yAlt,pay+.02), B=cevre(g,1,pay), O=new Orgu(), n=A.length; for(let i=0;i<n;i++){ const a=A[i],b=B[i]; O.nok(a[0],yAlt,a[1],-b[2],.15,-b[3]); O.nok(b[0],g.y+gYuk(g,b[0])+.01,b[1],-b[2],.15,-b[3]); } for(let i=0;i<n;i++){ const j=(i+1)%n; if(o&&o.sec&&!o.sec(B[i],B[j])) continue; O.dort(j*2,i*2,i*2+1,j*2+1); } return koy(K,O.bitir(),c,null,null,null,Object.assign({pur:.75},o)); }
const icDuvar=(K,c,P,y0,y1,o)=>duvar(K,c,P.slice().reverse().map(q=>[q[0],q[1],-q[2],-q[3]]),y0,y1,o);
/* taksi daması: gövde kenarı boyunca iki sıra kare */
function dama(K,g,x0,x1,y,h,n,yan){  const O=new Orgu(),a=renk("#23262d"),b=renk("#ffffff"); for(let r=0;r<2;r++) for(let i=0;i<n;i++){ const xa=ara(x0,x1,i/n),xb=ara(x0,x1,(i+1)/n),f=(y+h*r+.3)/(g.y+.3),za=(kenarZ(g,xa,f)+.014)*yan,zb=(kenarZ(g,xb,f)+.014)*yan,c=(i+r)%2?a:b; const L=[O.nok(xa,y+h*r,za,0,0,yan,c),O.nok(xb,y+h*r,zb,0,0,yan,c),O.nok(xb,y+h*(r+1),zb,0,0,yan,c),O.nok(xa,y+h*(r+1),za,0,0,yan,c)]; O.yuz(L); } koy(K,O.bitir(),"#ffffff",null,null,null,{pur:.4}); }
/* kıçtan takma motor (ucu -x yönünde) */
function motorT(K,c,x,y,z,s){ yerel(K,x,y,z,0,s,()=>{ pah(K,c,.34,.36,.28,-.12,.18,0,null,{pur:.3,yari:.1}); kutu(K,"#ffffff",.3,.03,.285,-.12,.27,0,null,{pur:.4}); pah(K,"#39424d",.16,.62,.12,-.14,-.42,0,null,{pur:.5}); pah(K,"#2a323b",.26,.05,.22,-.17,-.14,0,null,{pur:.5}); pah(K,"#39424d",.14,.2,.24,.06,.02,0,null,{pur:.5}); }); }
/* nazar boncuğu (gövde yanında) */
function nazar(K,r,x,y,z,a){ [["#1f4fae",1,.004],["#ffffff",.68,.008],["#7ccdf0",.48,.012],["#15233a",.24,.016]].forEach(([c,k,d])=>koy(K,geo("pul",()=>new T.CircleGeometry(1,10)),c,[x+Math.sin(a)*d,y,z+Math.cos(a)*d],[r*k,r*k,1],[0,a,0],{pur:.25})); }

/* SU TAKSİSİ · 3,6 x 1,3 · küpeşte 0,95 */
const TG={L:3.6,B:1.28,y:.9,kalk:.26,kk:.02,egim:.5,dol:2.5,bas:.5,kic:.94,rk:.3,dar:.82};
function taksi(K,ana,o){ o=o||{}; ana=ana||ALTIN; const N=!!o.gece, g=Object.assign({bant:[[-.3,.08,SU_KIRMIZI],[.08,.15,"#ffffff"],[.15,.52,ana],[.52,.9,AK]]},TG);
  govde(K,g); [-1,1].forEach(s=>dama(K,g,-1.62,.95,.56,.13,14,s)); icGovde(K,g,"#e9d9bd",.42,.07); tahta(K,cevre(g,.6,.05).filter(q=>q[0]<1.2),.43,{en:.17}); kupeste(K,g,"#2b2f36",.06,1);
  /* baş güverte, cam ve sürücü yeri */
  const on=cevre(g,1,.08).filter(q=>q[0]>.62); const O=new Orgu(); { const L=on.map(q=>O.nok(q[0],.92+gYuk(g,q[0]),q[1],0,1,0)); for(let i=1;i<L.length-1;i++) O.yuz([L[0],L[i],L[i+1]]); } koy(K,O.bitir(),AK,null,null,null,{pur:.5}); kutu(K,"#d9ccb2",.05,.5,1.0,.64,.42,0); pah(K,ana,.5,.05,.34,1.1,.99,0,null,{pur:.5});
  const Cm=plan(-.2,.78,1.06,.42,.1,4).filter((q,i,A)=>q[0]>.2); duvar(K,"#d7f3fb",Cm.slice().sort((a,b)=>Math.atan2(-a[1],a[0]-.2)-Math.atan2(-b[1],b[0]-.2)),.94,1.42,{egik:.16,acik:true,alt:"#5fb4d6",pur:.12});
  pah(K,"#2b2f36",.16,.34,.96,.52,.6,0,null,{pur:.5}); halka(K,"#ffffff",.14,.025,.36,1.02,.26,[0,PI/2,0],{n:10}); if(!o.bos) insan(K,.12,.42,.26,PI/2,21,{ust:"#ffffff",alt:LACI,sapka:ana,kol:"dumen"});
  /* oturma yerleri */
  [-1,1].forEach(s=>{ pah(K,"#ffffff",1.15,.24,.26,-.78,.43,s*.4,null,{pur:.6}); pah(K,"#ff6f61",1.12,.09,.28,-.78,.66,s*.39,null,{pur:.7}); });
  /* tente ve taksi tabelası */
  const U=plan(-1.42,.62,1.24,.42,.2,4); levha(K,"#ffffff",U,2.18,.1,{ust:ana,pah:.045,pur:.5}); [[-1.3,-.5],[-1.3,.5],[.42,-.46],[.42,.46]].forEach(([x,z])=>cub(K,"#ffffff",.028,1.32,x,.88,z,null,{n:5}));
  pah(K,N?"#ffe9a8":"#ffd84a",.92,.28,.3,-.4,2.28,0,null,{pur:.35,yari:.07,isi:N?["#ffc33a",1.5]:null}); [-1,1].forEach(s=>yazi(o,"taksi",-.4,2.42,s*.158,s>0?0:PI,.8,.22,"#23262d")); [-.93,.13].forEach(x=>dama2(K,x,2.3,0)); isik(o,-.4,2.5,0,"#ffcf57",1.3);
  if(o.kemik) parca(K,o,"motor",-1.82,.62,0,[0,0,0],()=>motorT(K,"#2b2f36",0,0,0,1)); else motorT(K,"#2b2f36",-1.82,.62,0,1);
  [[-1,"#ff3b3b"],[1,"#21d07a"]].forEach(([s,c])=>{ top(K,c,.05,.05,.05,1.05,1.08,s*.4,{n:6,isi:[c,N?5:.5]}); isik(o,1.05,1.08,s*.42,c,.6); });
  [-1.15,.55].forEach(x=>usturmaca(K,x,.26,-(kenarZ(g,x,.8)+.07),.72)); usturmaca(K,-.6,.26,kenarZ(g,-.6,.8)+.07,.72); simit(K,-1.36,1.35,-.52,PI,.13); gonder(K,-1.62,.94,.4,.72,PI,.42,.24,[ana,"#ffffff"]);
  /* biniş basamağı: iskele yanına uzanır */
  parca(K,o,"rampa",-.05,.96,-.6,[1.45,0,0],()=>{ pah(K,"#c98a55",.52,.05,.56,0,-.03,-.27,null,{pur:.7,dip:true}); kutu(K,ana,.5,.012,.06,0,.02,-.5); });
  if(o.yolcu) TY.slice(0,o.yolcu).forEach((q,i)=>parca(K,o,"yolcu"+i,q[0],q[1],q[2],[0,0,0],()=>insan(K,0,0,0,q[3],41+i,{otur:true})));
  return K; }
const TY=[[-.45,.77,-.4,0],[-.95,.77,.4,PI],[-.4,.77,.4,PI]];
const dama2=(K,x,y,z)=>{ for(let i=0;i<4;i++) for(let j=0;j<2;j++) kutu(K,(i+j)%2?"#23262d":"#ffffff",.06,.1,.075,x,y+j*.1,z-.1125+i*.075,null,{pur:.5}); };

/* YATLAR · tip 0 motor yat, 1 gulet, 2 katamaran. renk: gövde şeridi ve tente */
function yat(K,ana,o){ o=o||{}; const t=o.tip==null?0:o.tip; return (t===1?gulet:t===2?katamaran:motoryat)(K,ana||["#1c5f9e","#2f9e93","#ff7a59"][t],o); }
const YG={L:5.4,B:1.84,y:.96,kalk:.42,kk:.02,egim:1.05,dol:1.95,bas:.5,kic:.95,rk:.34,dar:.8};
function motoryat(K,ana,o){ const N=!!o.gece, g=Object.assign({bant:[[-.3,.09,LACI],[.09,.14,ALTIN],[.14,.62,"#ffffff"],[.62,.74,ana],[.74,.96,"#ffffff"]]},YG); govde(K,g); icGovde(K,g,"#f6ead4",.91,.045); tahta(K,kesit(g,.93,.05),.93,{en:.16}); kupeste(K,g,"#ffffff",.045,1,{n:5});
  /* yüzme platformu ve kıç merdiveni */
  levha(K,"#ffffff",plan(-3.18,-2.55,1.5,.18,.22,3),.2,.12,{ust:TIK}); [0,1,2].forEach(i=>pah(K,"#ffffff",.16,.08,.42,-2.72+i*.13,.36+i*.2,.52)); 
  [-1,1].forEach(s=>{ [[-1.6,.5],[-.7,.62],[.25,.5]].forEach(([x,w])=>pencere(K,w,.17,x,.43,s*(kenarZ(g,x,.55)+.012),s>0?0:PI,{gece:N,cer:.02,yari:.08})); });
  /* salon: arkaya yatık cam kuşak */
  const S=plan(-1.35,1.5,1.36,.68,.2,5); duvar(K,AK,S,.94,1.22,{egik:.03}); kusak(K,icer(S,.03),1.22,1.66,{egik:.2,gece:N,bol:.7}); const C=plan(-2.15,1.18,1.3,.6,.25,5); levha(K,"#ffffff",C,1.66,.09,{pah:.04}); duvar(K,ana,C,1.68,1.71,{dis:.006}); [-.5,.5].forEach(z=>cub(K,"#ffffff",.03,.74,-1.98,.94,z,null,{n:5}));
  /* kıç havuzluğu */
  pah(K,"#f6ead4",.34,.34,1.2,-2.28,.94,0,null,{pur:.75}); pah(K,ana,.1,.26,1.18,-2.42,1.2,0,[0,0,.16],{pur:.75,dip:true}); pah(K,TIK,.4,.05,.62,-1.78,1.26,0); cub(K,"#ffffff",.04,.32,-1.78,.94,0,null,{n:6});
  /* üst köşk */
  const F=plan(-1.5,.62,1.1,.42,.18,4); duvar(K,"#ffffff",F,1.72,1.98,{egik:-.02}); icDuvar(K,"#efe4d0",icer(F,.07),1.75,1.98); kapak(K,TIK,icer(F,.08),1.77); duvar(K,"#cfeefa",icer(F,.02),1.98,2.18,{egik:.1,sec:(i,p,q)=>Math.min(p[0],q[0])>.2,alt:"#4f9fc4",pur:.12}); pah(K,ana,.3,.2,.8,-1.2,1.78,0,null,{pur:.75}); pah(K,ana,.28,.2,.3,.02,1.78,.2,null,{pur:.75}); 
  boru(K,"#ffffff",[[-.75,1.74,-.6],[-.95,2.3,-.52],[-1.02,2.62,-.3],[-1.02,2.62,.3],[-.95,2.3,.52],[-.75,1.74,.6]],.05,{n:6}); tente(K,-1.0,.25,1.12,2.56,.1,ana,AK,{n:5}); [-.5,.5].forEach(z=>cub(K,"#ffffff",.018,.62,.2,1.96,z,null,{n:4})); parca(K,o,"radar",-1.02,2.72,0,[0,.7,0],()=>pah(K,"#ffffff",.1,.07,.46,0,0,0,null,{dip:true})); cub(K,"#ffffff",.012,.7,-1.02,2.66,.24,null,{n:4});
  /* baş güverte: güneşlenme minderi, korkuluk, ırgat */
  pah(K,"#ffffff",.82,.1,.92,1.62,1.06,0,null,{pur:.7}); [-.22,.22].forEach(z=>pah(K,ana,.72,.07,.4,1.62,1.15,z,null,{pur:.8})); korkuluk(K,kenar(g,.3,2.45,4,1,.07).concat(kenar(g,.3,2.45,4,-1,.07).reverse()),x=>.96+gYuk(g,x),.34,{kapali:false,kal:.022,ara:.5}); cub(K,"#c9d3da",.06,.12,2.2,1.24,0,null,{n:7});
  [-1.8,-.4,.9].forEach(x=>[-1,1].forEach(s=>usturmaca(K,x,.2,s*(kenarZ(g,x,.7)+.08),.72,x<0?ana:"#ffffff"))); gonder(K,-2.62,.98,-.6,.7,PI,.5,.32,"tr"); [[-1,"#ff3b3b"],[1,"#21d07a"]].forEach(([s,c])=>{ top(K,c,.045,.045,.045,.95,1.8,s*.6,{n:6,isi:[c,N?5:.4]}); isik(o,.95,1.8,s*.6,c,.55); }); isik(o,-1.02,2.8,0,"#fff3cf",.7);
  [-1,1].forEach(s=>yazi(o,o.ad||"yat0",-1.1,.50,s*(kenarZ(g,-1.1,.63)+.03),s>0?0:PI,.8,.19,"#1c5f9e",.14));
  if(!o.sade&&!o.bos){ insan(K,.02,1.86,.2,PI/2,31,{otur:true,ust:"#ffffff",sapka:"#ffffff",kol:"dumen"}); insan(K,-2.2,1.3,-.2,PI/2,37,{otur:true}); }
  return K; }

const UG={L:6,B:1.95,y:1.0,kalk:.72,kk:.3,egim:1.25,dol:1.8,bas:.5,kic:.78,rk:.5,dar:.78};
function gulet(K,ana,o){ const N=!!o.gece, ah="#9c5a2e", ah2="#c07a42", g=Object.assign({bant:[[-.3,.1,ana],[.1,.17,"#ffffff"],[.17,.7,ah],[.7,.78,ALTIN],[.78,1.0,ah2]]},UG); govde(K,g); icGovde(K,g,ah2,.95,.05); tahta(K,kesit(g,.97,.05),.97,{en:.17}); parapet(K,g,ah2,x=>x>0?.16:.14,()=>true,{ust:"#7d4522"});
  /* cıvadra */
  boru(K,ah,[[2.7,1.68,0],[3.35,1.9,0],[3.95,2.12,0]],i=>[.07,.06,.04][i],{n:6,uc:true}); boru(K,"#efe6d6",[[3.92,2.12,0],[2.2,1.2,0]],.012,{n:3});
  /* kıç kamarası ve orta kamara */
  const S=plan(-2.2,-.55,1.34,.22,.22,3); duvar(K,AK,S,.97,1.5,{alt:"#ead9bd"}); levha(K,ah2,plan(-2.32,-.42,1.5,.25,.25,3),1.5,.08,{ust:"#d9a466"}); [-1.85,-1.38,-.91].forEach((x,i)=>[-1,1].forEach(s=>pencere(K,.3,.26,x,1.26,s*.67,s>0?0:PI,{gece:N,renk:ah,sonuk:N&&i===1}))); const S2=plan(.35,1.35,1.05,.3,.2,3); duvar(K,AK,S2,.97,1.3,{alt:"#ead9bd"}); levha(K,ah2,plan(.27,1.45,1.18,.33,.22,3),1.3,.07,{ust:"#d9a466"}); [-1,1].forEach(s=>pencere(K,.34,.17,.82,1.15,s*.525,s>0?0:PI,{gece:N,renk:ah}));
  /* direkler, bumba üstünde sarılı yelkenler, halat takımı */
  [[.05,4.3],[-1.55,3.5]].forEach(([x,h],i)=>{ boru(K,"#a8683a",[[x,.97,0],[x-.03,.97+h*.6,0],[x-.06,.97+h,0]],k=>[.07,.055,.03][k],{n:6}); top(K,ALTIN,.05,.05,.05,x-.06,1.0+h,0,{n:6}); boru(K,"#a8683a",[[x,1.92-i*.02,0],[x-(i?.95:1.35),1.98,0]],.035,{n:5,uc:true}); boru(K,"#fffaf0",[[x-.08,2.03,0],[x-(i?.45:.65),2.07,0],[x-(i?.9:1.28),2.04,0]],k=>[.1,.12,.07][k],{n:7,uc:true}); [.35,.65].forEach(q=>halka(K,ana,.125,.022,x-(i?.9:1.28)*q,2.06,0,[0,PI/2,0],{n:8})); [-1,1].forEach(s=>boru(K,"#efe6d6",[[x-.05,.97+h*.9,0],[x-.1,1.1,s*.82]],.012,{n:3})); }); boru(K,"#efe6d6",[[0,5.1,0],[3.9,2.14,0]],.012,{n:3}); boru(K,"#efe6d6",[[0,5.0,0],[-1.6,4.35,0],[-2.75,1.3,0]],.012,{n:3}); boru(K,"#fffaf0",[[.35,4.5,0],[1.9,3.3,0],[3.5,2.05,0]],i=>[.04,.075,.05][i],{n:6});
  /* kıç gölgeliği, minderler */
  tente(K,-2.75,-.9,1.7,2.55,.14,ana,AK,{n:7}); [[-2.65,-.72],[-2.65,.72],[-1.0,-.72],[-1.0,.72]].forEach(([x,z])=>cub(K,"#efe6d6",.022,1.45,x,1.1,z,null,{n:4})); [-.4,.02,.44].forEach(z=>pah(K,z?AK:ana,.62,.08,.38,1.98,1.24,z,[0,0,.12],{pur:.85})); pah(K,ana,.22,.3,1.15,-2.62,1.05,0,null,{pur:.8});
  [-1.9,-.5,.8].forEach(x=>[-1,1].forEach(s=>usturmaca(K,x,.22,s*(kenarZ(g,x,.7)+.08),.75))); gonder(K,-2.92,1.42,0,.8,PI,.6,.38,"tr"); cub(K,"#efe6d6",.05,.1,2.35,1.38,.2,null,{n:7}); simit(K,-1.38,1.75,-.78,PI,.14);
  [[-1,"#ff3b3b"],[1,"#21d07a"]].forEach(([s,c])=>{ top(K,c,.05,.05,.05,.1,1.9,s*.78,{n:6,isi:[c,N?5:.4]}); isik(o,.1,1.9,s*.78,c,.55); }); isik(o,-.01,5.3,0,"#fff3cf",.8); if(N){ top(K,"#ffdf9a",.06,.08,.06,-1.8,2.42,0,{n:6,isi:["#ffb84d",3]}); isik(o,-1.8,2.42,0,"#ffc670",1.1); }
  [-1,1].forEach(s=>yazi(o,o.ad||"yat1",-1.2,.45,s*(kenarZ(g,-1.2,.57)+.03),s>0?0:PI,1.1,.29,"#ffe9b8",.15)); if(!o.sade&&!o.bos){ insan(K,-2.15,.98,.35,PI/2,51,{kol:"dumen",sapka:"#ffffff"}); insan(K,1.98,1.33,-.02,PI*.3,54,{otur:true}); } return K; }

function katamaran(K,ana,o){ const N=!!o.gece, g=Object.assign({bant:[[-.3,.08,LACI],[.08,.5,"#ffffff"],[.5,.6,ana],[.6,.92,"#ffffff"]]},{L:4.8,B:.62,y:.92,kalk:.24,kk:.0,egim:.5,dol:1.7,bas:.45,kic:.92,rk:.2,dar:.8}); [-1,1].forEach(s=>yerel(K,0,0,s*.88,0,1,()=>{ govde(K,g); kapak(K,AK,kesit(g,.905,.03),.905); [-1.4,-.6,.2,.9].forEach(x=>pencere(K,.4,.14,x,.72,(kenarZ(g,x,.8)+.012)*s,s>0?0:PI,{gece:N,cer:.02,yari:.07})); [0,1].forEach(i=>pah(K,"#ffffff",.2,.1,.4,-2.35+i*.18,.42+i*.2,0)); }));
  levha(K,"#ffffff",plan(-1.95,1.15,1.6,.1,.1,2),.66,.27,{ust:TIK}); boru(K,"#c9d3da",[[1.95,.98,-.88],[1.95,1.02,.88]],.05,{n:6}); { const O=new Orgu(); for(let i=0;i<7;i++) for(let j=0;j<4;j++){ const x=1.18+j*.19,z=-.66+i*.19; const L=[O.nok(x,.9,z,0,1,0),O.nok(x+.16,.9,z,0,1,0),O.nok(x+.16,.9,z+.16,0,1,0),O.nok(x,.9,z+.16,0,1,0)]; O.yuz(L); } koy(K,O.bitir(),"#e8eef2",null,null,null,{pur:.9}); }
  const S=plan(-1.0,1.12,1.72,.8,.3,5); duvar(K,"#ffffff",S,.93,1.14,{egik:.02}); kusak(K,icer(S,.02),1.14,1.52,{egik:.16,gece:N,bol:.6}); const C=plan(-1.95,.98,1.7,.75,.25,5); levha(K,"#ffffff",C,1.52,.1,{pah:.045}); duvar(K,ana,C,1.55,1.58,{dis:.006}); [-.68,.68].forEach(z=>cub(K,"#ffffff",.03,.6,-1.8,.93,z,null,{n:5})); pah(K,ana,.3,.3,1.3,-1.66,.94,0,null,{pur:.8}); pah(K,TIK,.42,.05,.7,-1.25,1.22,0); cub(K,"#ffffff",.04,.28,-1.25,.94,0,null,{n:6});
  boru(K,"#eef2f4",[[.45,1.6,0],[.42,5.6,0]],i=>[.06,.035][i],{n:7,uc:true}); boru(K,"#eef2f4",[[.42,2.12,0],[-1.7,2.2,0]],.045,{n:6,uc:true}); boru(K,ana,[[.3,2.26,0],[-.7,2.32,0],[-1.6,2.28,0]],i=>[.13,.15,.09][i],{n:7,uc:true}); boru(K,"#fffaf0",[[.5,5.2,0],[2.1,1.1,0]],.045,{n:5}); [-1,1].forEach(s=>boru(K,"#cfd8dd",[[.42,5.0,0],[.1,.98,s*1.05]],.012,{n:3}));
  [-1.2,.3].forEach(x=>[-1,1].forEach(s=>usturmaca(K,x,.18,s*(.88+kenarZ(g,x,.7)+.08),.7,ana))); [[-1,"#ff3b3b"],[1,"#21d07a"]].forEach(([s,c])=>{ top(K,c,.045,.045,.045,1.9,1.12,s*.9,{n:6,isi:[c,N?5:.4]}); isik(o,1.9,1.12,s*.9,c,.55); }); isik(o,.42,5.7,0,"#fff3cf",.8); gonder(K,-2.2,.98,.88,.7,PI,.46,.3,"tr");
  [-1,1].forEach(s=>yazi(o,o.ad||"yat2",-.9,.3,s*(.88+kenarZ(g,-.9,.5)+.03),s>0?0:PI,1.0,.26,ana)); if(!o.sade&&!o.bos){ insan(K,-1.62,1.3,.3,PI/2,61,{otur:true}); insan(K,1.5,.92,-.2,PI*.4,66,{otur:true}); } return K; }

/* YELKENLİ · 3,6 x 1,2 · yelkenleri açık, rüzgârla dolu */
function bezG(a,b,c,q){ const n=7,O=new Orgu(),F=(u,v)=>{ const w=1-u-v; return [a[0]*w+b[0]*u+c[0]*v,a[1]*w+b[1]*u+c[1]*v,q*(14*u*v*w+2.4*u*w+1.2*v*u)]; }, e=.02; [1,-1].forEach(s=>{ const I={}; for(let i=0;i<=n;i++) for(let j=0;j<=n-i;j++){ const u=i/n,v=j/n,p=F(u,v),d=F(u+e,v),h=F(u,v+e); const ax=d[0]-p[0],ay=d[1]-p[1],az=d[2]-p[2],bx=h[0]-p[0],by=h[1]-p[1],bz=h[2]-p[2]; let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx; const l=(Math.hypot(nx,ny,nz)||1)*(nz<0?-1:1)*s; I[i+","+j]=O.nok(p[0],p[1],p[2]+s*.006,nx/l,ny/l,nz/l); } for(let i=0;i<n;i++) for(let j=0;j<n-i;j++){ O.yuz([I[i+","+j],I[(i+1)+","+j],I[i+","+(j+1)]]); if(j<n-i-1) O.yuz([I[(i+1)+","+j],I[(i+1)+","+(j+1)],I[i+","+(j+1)]]); } }); return O.bitir(); }
function yelkenli(K,ana,o){ o=o||{}; ana=ana||MERCAN; const N=!!o.gece, g=Object.assign({bant:[[-.3,.08,ana],[.08,.44,"#ffffff"],[.44,.54,ana],[.54,.7,"#ffffff"]]},{L:3.6,B:1.16,y:.7,kalk:.2,kk:.05,egim:.6,dol:1.9,bas:.48,kic:.72,rk:.3,dar:.76}); govde(K,g); icGovde(K,g,"#f3e8d2",.66,.03); tahta(K,kesit(g,.68,.04),.68,{en:.13}); kupeste(K,g,"#c98a55",.04,1,{n:5});
  const S=plan(-.55,.75,.62,.3,.16,3); duvar(K,AK,S,.68,.96,{alt:"#ead9bd"}); levha(K,"#ffffff",S,.94,.06); [-1,1].forEach(s=>[-.2,.25].forEach(x=>lomboz(K,.065,x,.83,s*.312,s>0?0:PI,{gece:N}))); icDuvar(K,"#e9d9bd",plan(-1.5,-.68,.66,.1,.16,2),.52,.71); 
  boru(K,"#b9713d",[[.32,.7,0],[.3,4.75,0]],i=>[.05,.028][i],{n:6}); boru(K,"#b9713d",[[.3,1.34,0],[-1.28,1.4,0]],.03,{n:5,uc:true}); const y=o.ters?-1:1;
  koy(K,bezG([.26,1.44],[-1.22,1.48],[.27,4.6],.34*y),"#ffffff",null,null,null,{pur:.85}); koy(K,bezG([.262,2.42],[-.74,2.44],[.268,3.32],.245*y),ana,[0,0,.012*y],null,null,{pur:.85}); koy(K,bezG([.27,2.42],[-.74,2.44],[.268,3.32],.245*y),ana,[0,0,-.012],null,null,{pur:.85}); koy(K,bezG([.42,1.2],[1.66,.98],[.33,4.15],.26*y),ana,null,null,null,{pur:.85});
  [-1,1].forEach(s=>boru(K,"#e8ddc8",[[.3,4.3,0],[.22,.74,s*.5]],.01,{n:3})); bayrak(K,.28,4.68,0,PI,.42,.2,[ALTIN,"#ffffff"]); if(!o.bos){ insan(K,-1.0,.56,.2,PI/2,71,{otur:true,sapka:ana,kol:"dumen",boy:.86}); if(!o.sade) insan(K,-.75,.6,-.3,PI*.35,75,{otur:true,boy:.86}); }
  [[-1,"#ff3b3b"],[1,"#21d07a"]].forEach(([s,c])=>{ top(K,c,.04,.04,.04,1.35,.86,s*.2,{n:6,isi:[c,N?5:.4]}); isik(o,1.35,.86,s*.22,c,.5); }); isik(o,.3,4.85,0,"#fff3cf",.8); return K; }

/* BALIKÇI KAYIĞI · 3,3 x 1,2 · tip 0 açık, tip 1 kamaralı */
function kayik(K,ana,o){ o=o||{}; ana=ana||"#20a4b8"; const N=!!o.gece, t=o.tip||0, iki=o.ikinci||(t?"#ff7a59":ALTIN), g=Object.assign({bant:[[-.3,.09,SU_KIRMIZI],[.09,.15,"#ffffff"],[.15,.5,ana],[.5,.6,iki],[.6,.76,"#ffffff"]]},{L:3.3,B:1.2,y:.76,kalk:.46,kk:.3,egim:.42,dol:2.1,bas:.5,kic:.5,rk:.55,dar:.76}); govde(K,g); const I=cevre(g,1,.08); icGovde(K,g,"#d8b07c",.36,.06); tahta(K,cevre(g,.62,.05),.37,{en:.15,renk:["#c48f55","#b98349","#cf9a60"]}); kupeste(K,g,iki,.055,1,{n:6}); 
  /* baş altı, oturak, nazar boncuğu */
  const B=I.filter(q=>q[0]>.78),O=new Orgu(); { const L=B.map(q=>O.nok(q[0],.74+gYuk(g,q[0]),q[1],-.2,1,0)); for(let i=1;i<L.length-1;i++) O.yuz([L[0],L[i],L[i+1]]); koy(K,O.bitir(),"#d9a466",null,null,null,{pur:.7}); } kutu(K,"#b98349",.05,.42,.86,.8,.36,0); pah(K,"#d9a466",.24,.06,1.0,-.42,.62,0,null,{pur:.7}); [-1,1].forEach(s=>{ nazar(K,.09,1.12,.52,s*(kenarZ(g,1.12,.76)+.03),s>0?.42:PI-.42); yazi(o,o.ad||"kayik"+t,-.1,.33,s*(kenarZ(g,-.1,.6)+.03),s>0?0:PI,1.15,.24,"#ffffff",.16); });
  if(t){ const S=plan(-1.05,-.25,.74,.16,.14,3); duvar(K,AK,S,.36,1.62,{alt:"#ead9bd"}); duvar(K,iki,S,1.02,1.08,{dis:.01}); pencere(K,.4,.32,-.25,1.34,0,PI/2,{gece:N,renk:ana}); [-1,1].forEach(s=>pencere(K,.32,.3,-.66,1.34,s*.372,s>0?0:PI,{gece:N,renk:ana})); levha(K,ana,plan(-1.16,-.1,.92,.2,.16,3),1.62,.08,{ust:"#ffffff"}); cub(K,"#b9713d",.03,.95,-.85,1.7,0,null,{n:5}); fener(K,-.85,2.72,0,N,o); boru(K,"#efe6d6",[[-.85,2.6,0],[1.5,1.26,0]],.01,{n:3}); }
  else { boru(K,"#b9713d",[[.42,.4,0],[.4,2.5,0]],i=>[.045,.03][i],{n:6}); fener(K,.4,2.56,0,N,o); boru(K,"#efe6d6",[[.4,2.45,0],[1.52,1.24,0]],.01,{n:3}); boru(K,"#efe6d6",[[.4,2.45,0],[-1.5,1.08,0]],.01,{n:3}); boru(K,"#fff3df",[[.3,1.5,.08],[-.5,1.56,.1],[-1.3,1.42,.08]],i=>[.06,.085,.04][i],{n:6,uc:true}); }
  /* ağ yığını: mantar şamandıralı */
  yerel(K,t?.28:-1.02,.4,t?0:-.12,0,1,()=>{ [["#2f9e93",.34,.2,0,0],["#3fb6a6",.26,.17,.2,.14],["#268577",.24,.15,-.18,.16]].forEach(([c,r,h,x,z])=>top(K,c,r,h,r*.92,x,h*.6,z,{n:8,pur:.95,duz:true})); for(let i=0;i<7;i++){ const f=i*.93,r=.27+.05*(i%2); cub(K,i%2?"#ff8a3d":"#ffd34d",.045,.08,Math.cos(f)*r,.16+.05*(i%3),Math.sin(f)*r*.9,[.6*(i%2?1:-1),f,.5],{n:6}); } });
  /* balık kasası, ustur ve balıkçı */
  yerel(K,t?.62:.02,.38,t?-.0:.3,.2,1,()=>{ pah(K,"#5aa9d6",.42,.16,.3,0,0,0,null,{pur:.6}); for(let i=0;i<5;i++) koy(K,geo("balik",()=>{ const q=new T.SphereGeometry(1,6,4); return q; }),i%2?"#dfe9f0":"#b9cfdd",[-.12+.06*i,.17,-.06+.05*(i%3)],[.09,.025,.03],[0,.5+i*.4,0],{pur:.2,met:.2}); });
  if(!o.bos) insan(K,t?.05:-.42,t?.38:.7,t?.28:.12,t?PI*.4:PI*.1,t?83:87,{otur:!t,sapka:t?"#1c3d5c":"#f2d9a0",ust:t?"#ffffff":"#3b82c4"}); [-.7,.5].forEach(x=>halka(K,"#2b2f36",.13,.045,x,.42,kenarZ(g,x,.7)+.08,null,{n:9,pur:.9})); return K; }
/* asılı gemici feneri */
function fener(K,x,y,z,N,o){ cub(K,"#2b2f36",.07,.03,x,y-.1,z,null,{n:6}); cub(K,"#ffe3a0",.055,.13,x,y-.07,z,null,{n:6,isi:["#ffb84d",N?4.5:.5]}); koy(K,geo("fkoni",()=>new T.ConeGeometry(1,1,6)),"#2b2f36",[x,y+.1,z],[.085,.09,.085]); isik(o,x,y,z,"#ffc670",1.5); }

/* DENİZ AMBULANSI · 4,2 x 1,5 */
function ambulans(K,ana,o){ o=o||{}; ana=ana||"#e8413c"; const N=!!o.gece, g=Object.assign({bant:[[-.3,.09,LACI],[.09,.42,"#ffffff"],[.42,.64,ana],[.64,.86,"#ffffff"]]},{L:4.2,B:1.5,y:.86,kalk:.32,kk:.0,egim:.75,dol:2.2,bas:.48,kic:.94,rk:.3,dar:.8}); govde(K,g); [-1,1].forEach(s=>{ const O=new Orgu(); for(let i=0;i<9;i++){ const xa=-1.95+i*.3,xb=xa+.17,q=.1; const L=[[xa,.44],[xb,.44],[xb+q,.62],[xa+q,.62]].map(([x,y])=>O.nok(x,y,(kenarZ(g,x,.8)+.02)*s,0,0,s)); O.yuz(L); } koy(K,O.bitir(),"#ffe14d",null,null,null,{pur:.4}); });
  icGovde(K,g,"#eef2f4",.82,.045); tahta(K,kesit(g,.84,.05),.84,{en:.2,renk:["#e7ecef","#dde4e8"]}); kupeste(K,g,"#ff8a3d",.08,1,{n:6});
  const S=plan(-.85,1.05,1.12,.5,.18,4); duvar(K,"#ffffff",S,.84,1.36,{alt:"#e3e9ec"}); duvar(K,ana,S,1.02,1.16,{dis:.01}); kusak(K,S,1.36,1.78,{egik:.12,gece:N,bol:.55}); const C=plan(-1.0,.95,1.12,.45,.2,4); levha(K,"#ffffff",C,1.78,.1,{ust:"#f2f6f8",pah:.04});
  /* çatı: artı işareti, tepe lambaları, radar */
  kutu(K,ana,.5,.02,.16,-.35,1.88,0); kutu(K,ana,.16,.02,.5,-.35,1.88,0); pah(K,"#ffffff",.16,.06,.9,.42,1.88,0); [-.3,.3].forEach((z,i)=>{ pah(K,"#2a6bff",.15,.12,.24,.42,1.93,z,null,{pur:.2,isi:["#2f6bff",N?1.2:.35]}); parca(K,o,"mavi"+i,.42,1.99,z,[0,0,0],()=>pah(K,"#8fb6ff",.17,.14,.26,0,-.07,0,null,{pur:.2,isi:["#4b83ff",6]})); }); cub(K,"#ffffff",.025,.6,-.8,1.88,0,null,{n:5}); parca(K,o,"radar",-.8,2.5,0,[0,.4,0],()=>pah(K,"#ffffff",.08,.06,.42,0,0,0,null,{dip:true}));
  /* sedye ve görevli */
  pah(K,"#ffffff",1.0,.1,.42,-1.5,1.08,.2,null,{pur:.7}); pah(K,"#ff8a3d",.6,.06,.4,-1.6,1.17,.2,null,{pur:.8}); pah(K,"#ffffff",.24,.09,.34,-1.14,1.17,.2,null,{pur:.8}); [-1.85,-1.15].forEach(x=>kutu(K,"#8d9aa5",.04,.24,.38,x,.85,.2)); if(!o.bos) insan(K,-1.35,.85,-.35,PI*.55,91,{ust:ana,alt:"#24405c"});
  pencere(K,.42,.6,-.853,1.2,0,-PI/2,{gece:N,yari:.08}); [-1,1].forEach(s=>{ yazi(o,"ambulans",.02,1.25,s*.575,s>0?0:PI,1.35,.17,ana); yazi(o,"112",1.2,.53,s*(kenarZ(g,1.2,.72)+.04),s>0?.28:PI-.28,.52,.24,"#ffffff",.2); }); [-1.4,.3].forEach(x=>[-1,1].forEach(s=>usturmaca(K,x,.18,s*(kenarZ(g,x,.7)+.12),.7,"#ff8a3d")));
  [-.32,.32].forEach(z=>motorT(K,"#ffffff",-2.12,.58,z,.92)); korkuluk(K,kenar(g,.95,1.85,3,1,.08).concat(kenar(g,.95,1.85,3,-1,.08).reverse()),x=>.86+gYuk(g,x),.3,{kapali:false,kal:.022,ara:.45}); [[-1,"#ff3b3b"],[1,"#21d07a"]].forEach(([s,c])=>{ top(K,c,.045,.045,.045,.95,1.7,s*.5,{n:6,isi:[c,N?5:.4]}); isik(o,.95,1.7,s*.52,c,.5); }); return K; }

/* "EGE İNCİSİ" YOLCU GEMİSİ · 30 x 6 · kapı iskele yanında x=-5, eşik 1,92 (dünyada 1,10) */
const GG_={L:30,B:6,y:3.3,kalk:1.15,kk:.18,egim:3.0,dol:1.9,bas:.6,kic:.9,rk:1.5,dar:.86,siv:.66,uz:(()=>{ const L=[0,.03,.06,.09,.12,.15,.175]; for(let i=0;i<=20;i++) L.push(.2+.28*i/20); [.52,.56,.6,.65,.7,.75,.8,.845,.885,.92,.95,.975,.99,1].forEach(v=>L.push(v)); return L; })()};
/* iki plan arasında yükselen kule (nokta sayıları eşit) */
function kule(K,c,A,B,y0,y1,o){ const O=new Orgu(),n=A.length; for(let i=0;i<n;i++){ const a=A[i],b=B[i],e=(b[0]-a[0])*a[2]+(b[1]-a[1])*a[3],h=y1-y0,l=Math.hypot(h,e); O.nok(a[0],y0,a[1],a[2]*h/l,-e/l,a[3]*h/l); O.nok(b[0],y1,b[1],b[2]*h/l,-e/l,b[3]*h/l); } for(let i=0;i<n;i++){ const j=(i+1)%n; O.dort(i*2,j*2,j*2+1,i*2+1); } return koy(K,O.bitir(),c,null,null,null,o); }
const kay=(P,d,k)=>P.map(q=>[q[0]*(k||1)+d,q[1]*(k||1),q[2],q[3]]);
/* flama donanması: noktalar arasında sarkan ip, renkli üçgenler; gece ampuller */
function donanma(K,N,o){ const R=["#ff5d5d",ALTIN,"#ffffff","#2fb5c4","#ff8fb1","#5bbf72"].map(renk), O=new Orgu(); let k=0; const nok=[]; for(let i=0;i<N.length-1;i++){ const a=N[i],b=N[i+1],u=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(2,Math.round(u/(o.ara||.6))), sk=o.sark==null?u*.045:o.sark, F=t=>[ara(a[0],b[0],t),ara(a[1],b[1],t)-sk*4*t*(1-t),ara(a[2],b[2],t)]; const L=[]; for(let j=0;j<=n;j++){ const p=F(j/n); L.push(p); if(j<n){ const q=F((j+.72)/n),m=[(p[0]+q[0])/2,Math.min(p[1],q[1])-(o.boy||.36),(p[2]+q[2])/2],c=R[k++%6]; [1,-1].forEach(s=>{ const A=O.nok(p[0],p[1],p[2],0,0,s,c),B=O.nok(q[0],q[1],q[2],0,0,s,c),C=O.nok(m[0],m[1],m[2],0,0,s,c); if(s>0) O.uc(A,C,B); else O.uc(A,B,C); }); nok.push(m); } } boru(K,"#f4f1ea",L,.014,{n:3}); }
  koy(K,O.bitir(),"#ffffff",null,null,null,{pur:.85,ruz:.05}); if(o.gece) nok.forEach((p,i)=>{ if(i%2===0) koy(K,geo("ampul",()=>new T.OctahedronGeometry(1,0)),"#ffe9b0",[p[0],p[1]+(o.boy||.36),p[2]],[.06,.06,.06],null,{isi:["#ffcf70",5]}); }); }
/* filika: turuncu gövde, beyaz örtü, iki matafora */
function filika(K,x,y,z,s){ yerel(K,x,y,z,0,1,()=>{ koy(K,geo("fil",()=>new T.SphereGeometry(1,9,3,0,TAU,PI*.5,PI*.42)),"#ff7a2f",[0,0,0],[.98,.42,.33],null,{pur:.4}); koy(K,geo("fil2",()=>new T.SphereGeometry(1,9,3,0,TAU,0,PI*.5)),"#fff6ea",[0,0,0],[.98,.3,.33],null,{pur:.5}); kutu(K,"#2f5f7d",1.0,.09,.6,0,.1,0,null,{pur:.2}); [-.62,.62].forEach(u=>boru(K,"#ffffff",[[u,-.5,-s*.42],[u,.42,-s*.4],[u,.6,-s*.12],[u,.44,s*.02]],.035,{n:4})); }); }
function sezlong(K,c,x,y,z,a){ yerel(K,x,y,z,a,1,()=>{ kutu(K,"#ffffff",.2,.05,.5,0,.1,.06); kutu(K,c,.18,.03,.48,0,.15,.06); kutu(K,c,.18,.04,.26,0,.2,-.27,[.75,0,0]); }); }
const semsiye=(K,c1,c2,x,y,z,r,h)=>{ cub(K,"#ffffff",.022,h,x,y,z,null,{n:4}); const O=new Orgu(),a=renk(c1),b=renk(c2),n=8; for(let i=0;i<n;i++){ const f=i/n*TAU,g=(i+1)/n*TAU,c=i%2?a:b,A=O.nok(0,r*.42,0,0,1,0,c),B=O.nok(Math.cos(f)*r,0,-Math.sin(f)*r,Math.cos(f)*.5,.8,-Math.sin(f)*.5,c),C=O.nok(Math.cos(g)*r,0,-Math.sin(g)*r,Math.cos(g)*.5,.8,-Math.sin(g)*.5,c); O.yuz([A,B,C]); } koy(K,O.bitir(),"#ffffff",[x,y+h-r*.34,z],null,null,{pur:.8}); };
function gemi(K,ana,o){ o=o||{}; ana=ana||"#1fa3b8"; const N=!!o.gece, sd=!!o.sade, g=Object.assign({pur:.28,bant:[[-.3,.34,"#14486e"],[.34,.5,ALTIN],[.5,x=>1.22+.34*Math.sin(x*.36+.6)+.5*yum(6,15,x),ana],[x=>1.22+.34*Math.sin(x*.36+.6)+.5*yum(6,15,x),x=>1.34+.34*Math.sin(x*.36+.6)+.5*yum(6,15,x),"#bfeef2"],[x=>1.34+.34*Math.sin(x*.36+.6)+.5*yum(6,15,x),3.3,"#ffffff"]]},GG_);
  const yz=(x,y)=>kenarZ(g,x,(y+.3)/3.6), cam=(w,h,x,y,z,a,i,q)=>pencere(K,w,h,x,y,z,a,Object.assign({gece:N,sonuk:N&&zar(i,77)<.28,cer:0,n:1,isik:zar(i,78)<.5?"#ffb84d":"#ffd58a",guc:1.0+zar(i,79)*.7},q)); let ci=0;
  govde(K,g); icGovde(K,g,"#e9eef0",3.24,.05); tahta(K,kesit(g,3.27,.06),3.27,{en:.42}); kupeste(K,g,"#ffffff",.07,1,{n:5}); parapet(K,g,"#ffffff",.42,x=>x>8.6,{ust:"#ffffff"}); kupeste(K,g,ALTIN,.045,(2.98+.3)/3.6,{n:4,pay:-.005});
  /* lombozlar, borda kapısı, çapa, pervane işareti */
  for(let i=0;i<(sd?12:21);i++){ const x=-12.3+i*(sd?1.8:1.05); [-1,1].forEach(s=>{ if(s<0&&Math.abs(x+5)<1.15) return; lomboz(K,.14,x,2.42,s*(yz(x,2.42)+.012),s>0?0:PI,{gece:N,sonuk:N&&zar(ci++,3)<.35,n:1,cer:.045,renk:"#d8e4ea"}); if(!sd&&i%2) lomboz(K,.12,x+.5,1.78,s*(yz(x+.5,1.78)+.012),s>0?0:PI,{gece:N,sonuk:N&&zar(ci++,3)<.5,n:1,cer:.04,renk:"#d8e4ea"}); }); }
  { const z=-(yz(-5,2.5)+.015); pencere(K,1.06,1.42,-5,2.64,z,PI,{yari:.14,gece:N,cam:N?"#ffe3a6":"#4a7a94",koyu:N?"#ffb84d":"#16324a",cer:.09,renk:ALTIN}); [-.72,.72].forEach(u=>pah(K,ana,.3,1.3,.07,-5+u,1.98,z-.05,null,{pur:.4})); tente(K,-5.62,-4.38,.75,3.42,.0,ana,AK,{n:5}); }
  [-1,1].forEach(s=>{ const z=s*(yz(11.6,2.5)+.03); pah(K,"#3b4650",.1,.56,.08,11.6,2.2,z,null,{pur:.5}); pah(K,"#3b4650",.44,.12,.1,11.6,2.16,z,null,{pur:.5}); yazi(o,"gemi",7.2,2.62,s*(yz(7.2,2.62)+.07),s>0?.09:PI-.09,3.7,.68,"#14486e",.1); });
  /* gezinti güvertesi: içeride duvar, önünde filikalar */
  const A=plan(-11.9,8.4,4.7,2.3,1.1,5); duvar(K,"#f3efe6",A,3.28,4.36,{alt:"#d5dde2"}); for(let i=0;i<16;i++) [-1,1].forEach(s=>cam(.72,.5,-10.6+i*1.18,3.86,s*2.36,s>0?0:PI,ci++)); [-9.7,-6.5,-3.3,-.1,3.1].forEach(x=>[-1,1].forEach(s=>filika(K,x+.6,3.86,s*2.72,s))); korkuluk(K,kenar(g,-13.2,8.4,6,1,.1),3.3,.42,{kapali:false,ara:1.1,kal:.03}); korkuluk(K,kenar(g,-13.2,8.4,6,-1,.1),3.3,.42,{kapali:false,ara:1.1,kal:.03});
  /* balkonlu üç kat: önde yuvarlak panorama, arkada basamaklı teraslar */
  const kat=[[-12.6,9.0,2.75],[-11.7,8.0,2.6],[-10.8,7.0,2.45]]; kat.forEach(([x0,x1,r],k)=>{ const y=4.34+k*.98, D=plan(x0,x1,5.94,r,1.1,6), W=plan(x0+.5,x1-.42,4.98,r-.4,.8,6); levha(K,"#ffffff",D,y,.13,{ust:"#e9dcc3"}); duvar(K,"#f7f3ea",W,y+.1,y+1.0,{alt:"#cfdbe2"}); kusak(K,W,y+.3,y+.84,{gece:N,dis:.02,sec:(i,p,q)=>Math.min(p[0],q[0])>x1-r-.2,bol:.8});
    duvar(K,"#c9f3f5",icer(D,.03),y+.12,y+.46,{alt:"#69c4d2",pur:.15}); boru(K,"#ffffff",icer(D,.03).map(q=>[q[0],y+.48,q[1]]),.03,{n:4,kapali:true}); const n=Math.floor((x1-r-.5-(x0+1.3))/1.0); for(let i=0;i<=n;i++){ const x=x0+1.35+i; [-1,1].forEach(s=>{ kutu(K,"#ffffff",.05,.84,.46,x,y+.1,s*2.71); if(i<n) cam(.66,.62,x+.5,y+.5,s*2.495,s>0?0:PI,ci++); }); } [-1.3,0,1.3].forEach(z=>cam(.9,.6,x0+.495,y+.52,z,-PI/2,ci++)); });
  /* güneşlenme güvertesi */
  const y=7.28, D=plan(-10.0,6.6,5.94,2.2,1.1,6); levha(K,"#ffffff",D,y,.14,{pah:.06}); tahta(K,icer(D,.1),y+.15,{en:.36}); duvar(K,"#d5f6f8",icer(D,.05),y+.14,y+.62,{alt:"#7fcfdb",pur:.14}); boru(K,"#ffffff",icer(D,.05).map(q=>[q[0],y+.64,q[1]]),.032,{n:4,kapali:true}); duvar(K,ana,D,y+.03,y+.09,{dis:.008}); const u=y+.15;
  /* kaptan köşkü ve direk */
  const P1=plan(3.3,6.5,5.0,2.0,.3,6); duvar(K,"#ffffff",P1,u,u+.42,{alt:"#dde5e9"}); kusak(K,P1,u+.42,u+.92,{egik:-.06,gece:N,bol:.62,guc:.7}); levha(K,"#ffffff",plan(3.1,6.85,5.4,2.25,.3,6),u+.92,.13,{pah:.05}); duvar(K,ana,plan(3.1,6.85,5.4,2.25,.3,6),u+.95,u+1.0,{dis:.008}); [-1,1].forEach(s=>{ pah(K,"#ffffff",1.0,.46,1.0,5.0,u-.06,s*2.86,null,{pur:.5}); pencere(K,.8,.3,5.0,u+.55,s*3.37,s>0?0:PI,{gece:N,cer:.03}); pah(K,"#ffffff",1.1,.5,.06,5.0,u+.3,s*3.32,null,{pur:.5}); pah(K,"#ffffff",1.16,.1,1.1,5.0,u+.82,s*2.86); top(K,s<0?"#ff3b3b":"#21d07a",.1,.1,.1,5.3,u+.98,s*3.3,{n:6,isi:[s<0?"#ff3b3b":"#21d07a",N?5:.5]}); isik(o,5.3,u+.98,s*3.34,s<0?"#ff3b3b":"#21d07a",1.3); });
  boru(K,"#ffffff",[[4.5,u+1.0,0],[4.2,u+2.4,0],[4.05,u+3.5,0]],i=>[.24,.15,.07][i],{n:7,uc:true}); [[2.0,.95],[2.75,.6]].forEach(([h,w])=>pah(K,"#ffffff",.12,.08,w*2,4.2-(h-2)*.15,u+h,0,null,{dip:true})); [-1,1].forEach(s=>{ top(K,"#ffffff",.3,.32,.3,5.4,u+1.32,s*1.25,{n:9,pur:.3}); cub(K,"#e3eaee",.16,.14,5.4,u+1.04,s*1.25,null,{n:8}); }); parca(K,o,"radar",4.16,u+2.95,0,[0,.5,0],()=>{ pah(K,"#ffffff",.12,.12,1.5,0,0,0,null,{dip:true}); pah(K,ana,.13,.04,.9,0,.04,0,null,{dip:true}); }); top(K,"#ffffff",.08,.08,.08,4.05,u+3.6,0,{n:6,isi:["#fff6d8",N?5:.4]}); isik(o,4.05,u+3.62,0,"#fff3cf",1.6); [-.2,.2].forEach(z=>koy(K,geo("korna",()=>new T.ConeGeometry(1,1,8,1,true)),ALTIN,[4.72,u+1.5,z],[.13,.46,.13],[0,0,PI/2],{pur:.25,met:.4}));
  /* büyük havuz, jakuziler, şezlonglar, şemsiyeler */
  const H=plan(-.9,2.1,2.3,.75,.75,5); levha(K,"#ffffff",H,u,.16,{pah:.07}); kapak(K,"#38cfe0",icer(H,.2),u+.165,{pur:.08,isi:["#1fb8d0",N?1.3:.16]}); duvar(K,ana,icer(H,.2),u+.15,u+.168,{}); [-1,1].forEach(s=>{ cub(K,"#ffffff",.42,.24,2.72,u,s*1.55,null,{n:12}); cub(K,"#5fe0ea",.33,.02,2.72,u+.235,s*1.55,null,{n:12,isi:["#35c9dc",N?1.6:.2],pur:.1}); });
  for(let i=0;i<8;i++) [-1,1].forEach(s=>sezlong(K,[MERCAN,ALTIN,"#ffffff",ana][(i+(s>0?1:0))%4],-1.1+i*.44,u,s*2.05,s>0?PI:0)); [-.35,.95,2.2].forEach((x,i)=>[-1,1].forEach(s=>semsiye(K,[ana,MERCAN,ALTIN][i],"#ffffff",x,u,s*2.42,.5,.95)));
  /* su kaydırağı: kule, döne döne inen boru, küçük havuz */
  { const cx=-2.35,L=[]; for(let i=0;i<=34;i++){ const t=i/34,f=-PI*.5+t*TAU*1.85; L.push([cx+Math.cos(f)*(.82+.28*t),u+2.75-2.25*Math.pow(t,.92),Math.sin(f)*(.82+.28*t)*1.05]); } L.push([cx+.62,u+.36,1.35],[cx+1.0,u+.3,1.25]); boru(K,"#ff6f61",L,.2,{n:7,pur:.3}); for(let i=2;i<34;i+=4) koy(K,geo("bilezik",()=>new T.TorusGeometry(1,.12,4,8)),"#ffe08a",L[i],[.215,.215,.215],[0,Math.atan2(L[i+1][0]-L[i][0],L[i+1][2]-L[i][2]),0],{pur:.4}); cub(K,"#ffffff",.13,2.7,cx,u,0,null,{n:8}); cub(K,ana,.62,.1,cx,u+2.66,-.4,null,{n:10}); korkuluk(K,plan(cx-.56,cx+.56,1.1,.5,.5,3).map(q=>[q[0],q[1]-.4]),u+2.76,.36,{ara:.5,kal:.025}); semsiye(K,ALTIN,"#ffffff",cx,u+2.7,-.4,.62,1.15); for(let i=0;i<9;i++) kutu(K,"#ffffff",.34,.05,.2,cx-.95+i*.06,u+.25+i*.28,-1.45+i*.07); boru(K,"#ffffff",[[cx-1.12,u,-1.5],[cx-.45,u+2.7,-.85]],.03,{n:4}); }
  /* baca: geriye yatık, iki yanında diş amblemi */
  const b0=plan(-1.25,1.25,1.75,.85,.5,5), Q=[[0,1,0],[1.5,.9,-.32],[1.72,.885,-.37],[2.55,.82,-.55]]; const kt=(i,e)=>kay(b0,-5.5+Q[i][2],Q[i][1]+(e||0)); kule(K,ana,kt(0),kt(1),u,u+Q[1][0],{pur:.32}); kule(K,ALTIN,kt(1,.012),kt(2,.012),u+Q[1][0],u+Q[2][0],{pur:.35}); kule(K,"#ffffff",kt(2),kt(3),u+Q[2][0],u+Q[3][0],{pur:.4}); levha(K,"#14486e",kay(b0,-6.08,.86),u+2.55,.16,{ust:"#0f2c44"}); [-.5,0,.5].forEach(x=>cub(K,"#7d8b94",.13,.34,-6.1+x,u+2.66,0,[0,0,.2],{n:7})); [-1,1].forEach(s=>{ amblem(K,1.2,-5.62,u+.82,s*.862,s>0?0:PI,{pur:.35,isi:N?["#ffffff",.8]:null}); }); if(!sd) [-1,1].forEach(s=>pah(K,ana,1.7,.12,.5,-6.3,u+1.9,s*1.05,[0,0,.1],{pur:.35}));
  /* kıç terası: küçük havuz, masalar */
  cub(K,"#ffffff",.72,.18,-8.35,u,0,null,{n:14}); cub(K,"#38cfe0",.58,.02,-8.35,u+.175,0,null,{n:14,isi:["#1fb8d0",N?1.3:.16],pur:.08}); [[-9.3,-1.5],[-9.3,1.5],[-7.7,-1.95],[-7.7,1.95]].forEach(([x,z],i)=>semsiye(K,i%2?MERCAN:ana,"#ffffff",x,u,z,.5,.95)); kat.forEach(([x0],k)=>{ if(k<2) [-1.2,1.2].forEach(z=>semsiye(K,k?ALTIN:"#ff8fb1","#ffffff",x0+.02+.42,4.47+k*.98,z*.9,.34,.72)); }); [[-13.6,-1.2],[-13.6,1.2]].forEach(([x,z])=>semsiye(K,ana,"#ffffff",x,3.3,z,.62,1.0));
  /* yolcular */
  if(!o.bos){ const Y=[[-.6,1.75],[.7,-1.75],[1.6,1.7],[3.0,-.1],[-7.2,.9],[-8.9,-.6],[-9.4,.5],[-4.1,2.5],[-4.4,-2.55],[-3.3,-2.6],[1.2,-2.7],[-1.8,-2.65],[2.5,-2.62]]; Y.slice(0,sd?6:13).forEach(([x,z],i)=>insan(K,x,u,z,z<-2?PI:i*1.7,101+i,{az:true,boy:.66})); if(!sd){ [[-13.9,-.4],[-13.4,.5],[-12.9,-2.1],[10.4,.6]].forEach(([x,z],i)=>insan(K,x,3.3,z,i*2.1+PI,131+i,{az:true,boy:.66})); kat.forEach(([x0],k)=>[2,5,9,12,15].forEach((q,i)=>{ const x=x0+1.85+q-(k*1); if(x<x0+17-k*2) insan(K,x,4.45+k*.98,-2.74,PI,151+k*7+i,{az:true,boy:.58}); })); } }
  /* baş güverte: pist dairesi, ırgatlar; kıçta bayrak; donanma */
  cub(K,"#2f9e93",1.05,.03,10.2,3.29,0,null,{n:18}); halka(K,"#ffffff",.84,.05,10.2,3.33,0,[PI/2,0,0],{n:18}); [[-.24,0,.09,.8],[.24,0,.09,.8],[0,0,.5,.1]].forEach(([x,z,w,d])=>kutu(K,"#ffffff",d,.012,w===.5?.5:.09,10.2,3.325,w===.5?0:x)); [[12.4,.5],[12.4,-.5]].forEach(([x,z])=>cub(K,"#5c6b77",.16,.3,x,3.4+gYuk(g,x),z,null,{n:8})); gonder(K,-14.55,3.5,0,1.7,PI,1.5,1.0,"tr"); gonder(K,14.35,4.75,0,.8,PI,.6,.34,[ana,"#ffffff"]);
  donanma(K,[[14.35,5.5,0],[4.05,u+3.55,0],[-6.2,u+3.0,0],[-14.5,5.1,0]],{gece:N,ara:sd?1.1:.62});
  /* yolcu iskelesi: kapıdan rıhtıma inen basamaklar */
  parca(K,o,"rampa",-5,1.93,-3.02,[-.55,0,0],()=>{ pah(K,"#eef3f5",1.0,.08,1.98,0,-.1,-.97,null,{pur:.5,dip:true}); for(let i=0;i<8;i++) kutu(K,i%2?"#c9a06a":"#b98d58",.84,.05,.2,0,-.03,-.14-i*.235,[.55,0,0]); [-.48,.48].forEach(x=>{ boru(K,"#ffffff",[[x,.52,-.05],[x,.52,-1.9]],.03,{n:4}); boru(K,"#ffffff",[[x,.28,-.05],[x,.28,-1.9]],.016,{n:3}); [-.06,-.68,-1.3,-1.9].forEach(z=>cub(K,"#ffffff",.022,.54,x,-.02,z,null,{n:4})); pah(K,ana,.05,.1,1.98,x,-.1,-.97,null,{dip:true}); }); });
  return K; }

/* UFUKTAKİ GEMİLER · uzaktan görünür, pus rengine karışır */
function yukgemisi(K,ana,o){ o=o||{}; const N=!!o.gece; PUS=o.pus==null&&!o.uzak?null:{c:renk(o.pusRenk||"#bcd8e8"),k:o.pus||.35}; const g={L:26,B:4.4,y:2.2,kalk:1.0,kk:.3,egim:1.8,dol:2.2,bas:.56,kic:.9,rk:.7,dar:.86,sade:true,bant:[[-.3,.5,"#8e3b36"],[.5,.62,"#ffffff"],[.62,2.2,ana||"#27506a"]]}; govde(K,g); kapak(K,"#7d8b94",kesit(g,2.15,.1),2.15); const R=["#e07a5f","#3d8fb0","#e9b44c","#5aa27f","#c8553d","#e8ddc8","#7a6fb0"]; for(let i=0;i<11;i++){ const x=-6.2+i*1.42; for(let j=0;j<3;j++){ const h=1+Math.floor(zar(i*3+j,5)*3.2); for(let y=0;y<h;y++) kutu(K,R[Math.floor(zar(i*31+j*7+y,9)*7)],1.32,.72,1.16,x,2.2+y*.74,(j-1)*1.24,null,{pur:.8}); } }
  pah(K,"#f4efe4",2.6,4.4,3.8,-9.6,2.2,0,null,{pur:.6}); pah(K,"#ffffff",2.0,.3,4.8,-9.3,6.0,0); kutu(K,N?"#ffd98a":"#2f5f7d",2.65,.42,3.5,-9.6,5.4,0,null,{isi:N?["#ffb84d",1.6]:null}); for(let i=0;i<3;i++) kutu(K,N?"#ffd98a":"#5d8aa3",2.65,.26,3.0,-9.6,2.8+i*.8,0,null,{isi:N?["#ffb84d",1.0]:null}); pah(K,ana||"#27506a",1.4,1.9,1.6,-11.4,4.2,0); cub(K,"#ffffff",.1,2.0,-9,6.3,0,null,{n:5}); cub(K,"#ffffff",.1,2.6,10.6,3.0,0,null,{n:5}); isik(o,-9,8.4,0,"#fff3cf",2.2); isik(o,10.6,5.7,0,"#fff3cf",1.8); PUS=null; return K; }
/* yolcuların güvertedeki yerleri: önce inecekler kapıya yakın */
const FY=[[.92,1.32,-1.45,PI],[-.95,1.32,-1.45,PI],[1.3,1.32,-1.42,PI*1.1],[-1.0,2.92,-1.2,PI],[-.45,2.92,-1.22,PI*.9],[-2.1,2.92,-1.24,PI],[.2,2.92,-1.2,PI*1.1]];
/*MODELLER:son*/

/*IZLER:bas*/
/* ------------------------------------------------------------------ */
/* 4) SU ÜSTÜ İZLERİ                                                   */
/*    Temas gölgesi, köpük, dümen suyu, pervane suyu, yansıma, ışık,    */
/*    yazı ve duman: hepsi tek saydam ağ, tek çizim. Karışım önceden    */
/*    çarpılmıştır (a=0 olan parça ekler, a>0 olan örter).              */
/*    uV: 32x32 kayan noktalı doku. Başta kemikler (4 nokta), uIz'den   */
/*    sonra tekne başına bir satır: [x, z, açı, hız+16*güç], örnek i    */
/*    i*uDt sn öncesidir. Köpük bu yüzden teknenin gerçek izini sürer.  */
/* ------------------------------------------------------------------ */
const VN=32, IZ_N=32, IZ_DT=.3;
const TUR={temas:0,iz:1,pervane:2,yansi:3,izIsik:4,yazi:5,duman:6,hale:7};
const IZ_V=`
attribute vec4 aT; attribute vec4 aU; attribute vec4 aC; uniform sampler2D uV; uniform float uIz,uDt,uSu,tpT; uniform vec2 uSis,uAd; uniform vec3 uGun;
varying vec4 vT; varying vec4 vA; varying vec4 vB; varying vec4 vC; varying vec4 vN;
vec4 oku(float i){ return texture2D(uV,(vec2(mod(i,32.),floor(i/32.+.0001))+.5)/32.); }
vec4 iz(float r,float i){ return oku(uIz+r*32.+clamp(i,0.,31.)); }
vec2 bur(float a){ return vec2(cos(a),-sin(a)); }
void main(){
 float t=aT.x, b=aT.z*4.; mat4 M=mat4(oku(b),oku(b+1.),oku(b+2.),oku(b+3.)); float bel=M[0].w; M[0].w=0.; M[1].w=0.; M[2].w=0.; M[3].w=1.;
 vec2 yon=normalize(M[0].xz+vec2(1e-5,0.)), yan=vec2(-yon.y,yon.x), mz=M[3].xz; vec3 w=vec3(mz.x,uSu+.014,mz.y); vec2 q=position.xy; vec4 mv; bool ekran=false;
 vT=vec4(t,aT.w,0.,0.); vA=vec4(q,0.,0.); vB=aU; vC=aC; vec4 s0=iz(aT.y,0.); float hz=mod(s0.w,16.), gc=floor(s0.w/16.)/15.;
 if(t<.5){ vec2 h=aU.xy, g=-uGun.xz/max(uGun.y,.2)*aU.w; vA.xy=q*(h+vec2(1.7+aU.w*.45)); w.xz=mz+yon*(vA.x-aC.z)+yan*vA.y; vA.zw=h; vC.xy=vec2(dot(g,yon),dot(g,yan)); vT.z=hz; vT.w=aU.z; }
 else if(t<1.5){ float i=position.x, y=i*uDt; vec4 s=iz(aT.y,i), e=iz(aT.y,i-1.), n=iz(aT.y,i+1.); float v=mod(s.w,16.); vec2 p=s.xy+bur(s.z)*aU.x*.84, d=(e.xy+bur(e.z)*aU.x*.84)-(n.xy+bur(n.z)*aU.x*.84); d=dot(d,d)<1e-3? bur(s.z) : normalize(d);
  float Wm=aU.y*aU.z, W=aU.y*.55+Wm*(1.-exp(-.27*v*y/Wm)); w.xz=p+vec2(-d.y,d.x)*q.y*W; w.y+=.004; vA=vec4(q.y*W,W,y,v); vT.z=v*y; vT.w=floor(s.w/16.)/15.; }
 else if(t<2.5){ vA.xy=vec2(-aU.x-1.1+q.x*1.9,q.y*(aU.y*1.05+.35)); w.xz=mz+yon*vA.x+yan*vA.y; w.y+=.002; vT.z=hz; vT.w=gc; }
 else if(t<3.5){ vec2 d=cameraPosition.xz-mz; float D=length(d); d/=D; float H=cameraPosition.y-uSu, L=aU.w*D/(H+aU.w)*1.05; vec2 s=vec2(-d.y,d.x); float a=abs(dot(s,yon)), c=abs(dot(d,yon)); float g=a*aU.x*.93+c*aU.y*.9, o=c*aU.x*.55+a*aU.y*.62; w.xz=mz+s*q.x*g+d*mix(o*.35,o+L,q.y); w.y+=.001; vA=vec4(q,L,g); }
 else if(t<4.5){ vec4 c=M*vec4(aU.xyz,1.); vec2 d=cameraPosition.xz-c.xz; float D=length(d); d/=D; float h=max(.1,c.y-uSu), m=h*D/(cameraPosition.y-uSu+h); w.xz=c.xz+d*mix(m*.45,m*1.55+1.5,q.y)+vec2(-d.y,d.x)*q.x*(aU.w*.42+.10); w.y+=.006; vA=vec4(q,m,0.); }
 else if(t<5.5){ w=(M*vec4(position,1.)).xyz; vA.xy=aU.xy+uAd*aU.z; vec3 n=normalize(M[2].xyz)*aU.w; vT.z=.70+.34*max(0.,dot(n,uGun)); }
 else if(t<6.5){ float k=fract(tpT/aT.w+aU.w), y=k*aT.w, i=y/uDt, f=fract(i); vec4 s=iz(aT.y,floor(i)), e=iz(aT.y,floor(i)+1.); float g=mix(floor(s.w/16.),floor(e.w/16.),f)/15.; vec2 p=mix(s.xy,e.xy,f), d=bur(mix(s.z,e.z,f)); g=mix(aC.w,1.,g);
  w=vec3(p.x,uSu,p.y); w.xz+=d*aU.x+vec2(-d.y,d.x)*aU.z; w.y+=aU.y+y*(.95-.07*y); w.xz+=vec2(.30,.22)*y*y/(1.+y)*1.5; w.x+=sin(y*2.1+aU.w*40.)*.09*y; ekran=true; mv=viewMatrix*vec4(w,1.); mv.xy+=q*(.16+.24*y)*(.7+.5*g)*aC.x; vT.z=k; vT.w=g*smoothstep(0.,.06,k)*(1.-smoothstep(.35,1.,k)); vA=vec4(q,aU.w*7.,y); }
 else { ekran=true; w=(M*vec4(aU.xyz,1.)).xyz; mv=viewMatrix*vec4(w,1.); mv.xy+=q*aU.w; mv.z+=.3; }
 if(!ekran) mv=viewMatrix*vec4(w,1.); float u=length(cameraPosition-w); vB.w=t<4.5||t>5.5? bel*(1.-smoothstep(uSis.x,uSis.y,u)) : bel; if(t>.5&&t<1.5) vB.w=1.-smoothstep(uSis.x,uSis.y,u);
 vN=vec4(w.xz*.19+vec2(tpT*.011,-tpT*.008),w.xz*.125-vec2(tpT*.006,-tpT*.009)); gl_Position=projectionMatrix*mv; }`;
const IZ_F=`
varying vec4 vT; varying vec4 vA; varying vec4 vB; varying vec4 vC; varying vec4 vN; uniform sampler2D tpNoise,uAt; uniform float tpT,uGe,uDt; uniform vec3 uKo,uSg,uIs;
float govde(vec2 p,vec2 h,float k){ float R=vC.w, x=clamp(p.x/h.x,-1.,1.), s=clamp((-p.x-h.x+R)/R,0.,1.), w=h.y*(x<0.? mix(1.,k,x*x) : pow(max(0.,1.-pow(x,2.2)),.72))-R*(1.-sqrt(1.-s*s)), dx=abs(p.x)-h.x, dz=abs(p.y)-w; return dx>0.? length(vec2(dx,max(dz,0.))) : dz*mix(.96,.52,smoothstep(.25,1.,x)); }
void main(){ float t=vT.x; vec4 n1=texture2D(tpNoise,vN.xy), n2=texture2D(tpNoise,vN.zw); vec4 o=vec4(0.);
 if(t<.5){ vec2 p=vA.xy, h=vA.zw; float d=govde(p,h,vT.w), v=clamp(vT.z/5.,0.,1.), s=vT.y; float e=min(govde(p-vC.xy*.35,h,vT.w),min(govde(p-vC.xy*.7,h*.96,vT.w),govde(p-vC.xy,h*.88,vT.w)));
  float g=max(.52*(1.-smoothstep(-.1,1.05,d)),mix(.36,.14,uGe)*(1.-smoothstep(-.15,.8,e))); o=vec4(vec3(.002,.040,.075)*g,g);
  float on=smoothstep(-.35,1.,p.x/h.x), kal=.055+.035*sin(tpT*1.6+s+p.x*.7)+v*(.07+.46*on*on), k=(1.-smoothstep(kal*.6,kal+.10,d+(n1.g-.5)*(.10+.5*v)))*smoothstep(mix(.24,.10,v),mix(.46,.34,v),n1.g*.75+n2.b*.4);
  float f=fract(tpT*.17+s*.31), r=(1.-smoothstep(0.,.075,abs(d-.12-f*.95)))*(1.-f)*(1.-v)*.42*smoothstep(.36,.60,n1.g); k=max(k*.95,r)*mix(1.,.5,uGe); o=vec4(uKo*k,k)+o*(1.-k); }
 else if(t<1.5){ float y=vA.z, v=vA.w, u=clamp(y/9.3,0.,1.), W=vA.y, e=W-abs(vA.x)+(n1.r-.5)*mix(.10,1.1,u), hz=smoothstep(.55,2.8,v), om=1.-smoothstep(.55,1.,u), r=texture2D(tpNoise,vN.xy*2.6).g;
  float kal=mix(.40,.15,u)*(.40+.60*hz), kol=smoothstep(0.,.10,e)*(1.-smoothstep(kal*.35,kal*2.1,e))*smoothstep(mix(.14,.62,u),mix(.36,.82,u),n1.g*.62+r*.42)*(1.-smoothstep(.45,.9,u));
  /* kolların iç yanındaki kısa dalga sırtları teknenin düzeninde durur */
  float k2=smoothstep(.70,.96,sin(vT.z*1.55-abs(vA.x)*1.7)*.5+.5)*smoothstep(.05,.35,e)*(1.-smoothstep(.45,2.1,e))*.50*smoothstep(.36,.60,n1.g*.7+r*.3)*(1.-smoothstep(.1,.75,u));
  float ger=smoothstep(vB.x*1.62,vB.x*1.95,vT.z), bw=vB.y*(.62+.055*y), ic=(1.-smoothstep(bw*.5,bw,abs(vA.x)+(n1.r-.5)*.7))*ger, ag=smoothstep(mix(.28,.66,u),mix(.44,.82,u),n2.b*.56+r*.32+n1.g*.20);
  float a=max(max(kol,k2),ic*ag*(.72+.28*vT.w))*om*hz*mix(1.,.42,uGe), tn=(ic*.46*(1.-u)+smoothstep(0.,.5,e)*.09*om)*hz; o=vec4(uSg*tn,tn); o=vec4(uKo*a,a)+o*(1.-a); }
 else if(t<2.5){ vec2 q=vec2((vA.x+vB.x+1.1)/1.9,vA.y/(vB.y*1.05+.35)); float r=length(q), g=vT.w; vec4 c=texture2D(tpNoise,vA.xy*.30+vec2(tpT*.34,vT.y)); float a=g*(1.-smoothstep(.35,1.,r+(n1.g-.5)*.5)); float k=a*smoothstep(.40,.60,c.b*.62+c.g*.42); float tn=a*.5; o=vec4(uSg*tn,tn); k*=mix(1.,.5,uGe); o=vec4(uKo*k,k)+o*(1.-k); }
 else if(t<3.5){ float y=vA.y, l=y*vA.z, z=texture2D(tpNoise,vec2(vA.x*vA.w*.035+vT.y,l*.30-tpT*.045)).g, x=vA.x/(1.-.42*y)+(z-.5)*mix(.25,1.1,y); float a=(1.-smoothstep(.45,1.,abs(x)))*smoothstep(0.,.16,y)*(1.-smoothstep(.15,.95,y))*smoothstep(mix(.26,.50,y),mix(.52,.74,y),z*.8+n1.g*.3);
  if(uGe>.5){ float p=smoothstep(.35,.8,sin(x*vA.w*3.1+vT.y*9.)*.5+.5)*vC.w; o=vec4(uIs*a*(.08+.50*p)*(1.-.75*smoothstep(4.,13.,l)),0.); } else { vec3 c=mix(vC.rgb,vec3(.90,.96,1.),smoothstep(.18,.40,y)); a*=.30; o=vec4(c*a,a); } }
 else if(t<4.5){ float x=vA.x, y=vA.y, k=smoothstep(.36,.60,texture2D(tpNoise,vec2(x*.10+vT.y,y*(vA.z*1.1+1.5)*.20-tpT*.12)).g+.10*(1.-y)); float a=exp(-x*x*4.2)*smoothstep(0.,.16,y)*(1.-y)*k*1.25; o=vec4(vC.rgb*a*vC.w,0.); }
 else if(t<5.5){ float m=texture2D(uAt,vA.xy).r; o=vec4(vC.rgb*vT.z*mix(1.,.62,uGe)*m,m); }
 else if(t<6.5){ float r=length(vA.xy), z=texture2D(tpNoise,vA.xy*.16+vec2(vA.z,vA.z*.7+vA.w*.03)).g; float a=(1.-smoothstep(.42,.92,r+(z-.5)*.75))*vT.w*vC.y; float s=.74+.30*clamp(vA.y*.6-vA.x*.2+(z-.5)*1.2+.35,0.,1.); vec3 c=mix(vec3(.93,.95,.97)*s,vec3(.42,.45,.50)*s,vC.z*(1.-vT.z)); c*=mix(1.,.30,uGe); o=vec4(c*a,a); }
 else { float r=length(vA.xy); float a=pow(max(0.,1.-r),2.2)*.62+.55*(1.-smoothstep(.10,.24,r)); o=vec4(vC.rgb*a*vC.w,0.); }
 /* kademe 0 doğrudan ekrana çizer: renk alfayla çarpılmadan önce ekran uzayına çevrilir, yoksa duman ışık topuna döner */
 vec3 c1=o.a>.002? linearToOutputTexel(vec4(min(o.rgb/o.a,vec3(1.)),1.)).rgb*o.a : o.rgb*linearToOutputTexel(vec4(.25,.25,.25,1.)).r*4.; gl_FragColor=vec4(c1,o.a)*vB.w;
}`;
/* dörtgen toplayıcı: her parça türü kendi köşe bilgisini yazar */
class Izler{ constructor(){ this.L=[]; }
  dort(tur,r,b,o){ this.L.push({n:4,p:o.p||[[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]],T:[tur,r,b,o.s||0],u:o.u,c:o.c||[1,1,1,1],i:[0,1,2,0,2,3],s:o.sira||0}); }
  serit(r,b,u,s){ const p=[],i=[]; for(let k=0;k<IZ_N;k++){ p.push([k,-1,0],[k,1,0]); if(k){ const a=k*2; i.push(a-2,a,a+1,a-2,a+1,a-1); } } this.L.push({n:p.length,p,T:[TUR.iz,r,b,s],u,c:[1,1,1,1],i,s:0}); }
  bitir(){ let n=0,m=0; this.L.sort((a,b)=>a.T[0]-b.T[0]); this.L.forEach(q=>{ n+=q.n; m+=q.i.length; }); const P=new Float32Array(n*3),A=new Float32Array(n*4),U=new Float32Array(n*4),C=new Float32Array(n*4),I=new Uint16Array(m); let v=0,k=0;
    this.L.forEach(q=>{ q.p.forEach((p,j)=>{ const w=v+j; P.set(p,w*3); A.set(q.T,w*4); U.set(Array.isArray(q.u[0])?q.u[j]:q.u,w*4); C.set(q.c,w*4); }); q.i.forEach(j=>{ I[k++]=v+j; }); v+=q.n; });
    const g=new T.BufferGeometry(); g.setAttribute("position",new T.BufferAttribute(P,3)); g.setAttribute("aT",new T.BufferAttribute(A,4)); g.setAttribute("aU",new T.BufferAttribute(U,4)); g.setAttribute("aC",new T.BufferAttribute(C,4)); g.setIndex(new T.BufferAttribute(I,1)); g.boundingSphere=new T.Sphere(new T.Vector3(),1e4); return g; } }
/* ad tabelaları tek dokuda: beyaz yazı, kırmızı kanal maskedir. yer(metin,oran) → [u0,v0,u1,v1] */
const YAZI_TIPI='Fredoka,"Baloo 2","Trebuchet MS",system-ui,sans-serif';
function yaziAtlasi(){ const N=512,H=40,cv=document.createElement("canvas"); cv.width=cv.height=N; const x=cv.getContext("2d"),L=[]; let sx=0,sy=0; const m=new Map();
  const ciz=()=>{ x.fillStyle="#000"; x.fillRect(0,0,N,N); x.fillStyle="#fff"; x.textAlign="center"; x.textBaseline="middle"; L.forEach(q=>{ let b=34; do{ x.font="700 "+b+"px "+YAZI_TIPI; b--; }while(x.measureText(q.t).width>q.w-8&&b>9); x.fillText(q.t,q.x+q.w/2,q.y+H/2+2); }); };
  return {yer(t,oran){ const w=Math.min(N,Math.round(H*oran)), k=t+w; let q=m.get(k); if(!q){ if(sx+w>N){ sx=0; sy+=H; } q={t,x:sx,y:sy,w}; sx+=w; L.push(q); m.set(k,q); } return [(q.x+1)/N,1-(q.y+H-1)/N,(q.x+q.w-1)/N,1-(q.y+1)/N]; },
    bitir(){ ciz(); const t=new T.CanvasTexture(cv); t.anisotropy=4; try{ const f=document.fonts; if(f&&f.load&&!f.check("700 20px Fredoka")) f.load("700 20px Fredoka").then(()=>{ ciz(); t.needsUpdate=true; }).catch(()=>{}); }catch(e){} return t; }}; }
function izMalzemesi(gece){ return new T.ShaderMaterial({vertexShader:IZ_V,fragmentShader:IZ_F,transparent:true,depthWrite:false,fog:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  uniforms:{uV:{value:null},uAt:{value:null},uIz:{value:0},uDt:{value:IZ_DT},uSu:{value:-.82},uGe:{value:gece?1:0},uSis:{value:new T.Vector2(160,320)},uAd:{value:new T.Vector2()},uGun:{value:new T.Vector3(.45,.82,.37)},uKo:{value:GX.lin("#ffffff")},uSg:{value:GX.lin(gece?"#1c5f7c":"#5fe3dc")},uIs:{value:GX.lin("#ffbe5e")},tpT:GX.U.tpT,tpNoise:GX.U.tpNoise}}); }
/*IZLER:son*/

/*FILO:bas*/
/* ------------------------------------------------------------------ */
/* 5) FİLO: bütün tekneler tek iskelette                               */
/*    Her katı parça (gövde, rampa, radar, yolcu, halat ucu) bir        */
/*    kemiktir; tekneler bakılan yere göre 4 ağa ayrılır, kemik dokusu  */
/*    ortaktır. Kemik matrisinin boş alt satırında teknenin belirme     */
/*    oranı durur.                                                      */
/* ------------------------------------------------------------------ */
/* ortak köşe malzemesi + tek kemikli ucuz iskelet + ıslak su kuşağı, gövdede sudan yansıyan ışık, uzakta noktalı belirme */
function tekneMal(suY){ const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.7,metalness:0,skinning:true}); m.defines.TP_KOSE=1; m.name="Tepsi tekne"; const P=T.MeshStandardMaterial.prototype, ob=P.onBeforeCompile, ak=P.customProgramCacheKey, y0=(-suY).toFixed(3);
  m.onBeforeCompile=function(s,r){ ob.call(this,s,r);
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying float vDz;")
      .replace("#include <skinbase_vertex>","mat4 dzX=getBoneMatrix(skinIndex.x), dzY=dzX; if(skinWeight.y>.002) dzY=getBoneMatrix(skinIndex.y); vDz=dzX[0].w;")
      .replace("#include <skinnormal_vertex>","objectNormal=(dzX*vec4(objectNormal,0.)).xyz;")
      .replace("#include <skinning_vertex>","vec4 dzV=vec4(transformed,1.); transformed=skinWeight.y>.002? (dzX*dzV).xyz*skinWeight.x+(dzY*dzV).xyz*skinWeight.y : (dzX*dzV).xyz;");
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying float vDz;")
      .replace("#include <clipping_planes_fragment>","#include <clipping_planes_fragment>\n if(vDz<.99&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=vDz) discard;")
      .replace("#include <lights_physical_fragment>",`{ float dh=vTpW.y+${y0}, dl=.05+.03*sin(vTpW.x*1.9+vTpW.z*1.5+tpT*1.8), di=1.-smoothstep(dl,dl+.14,dh); diffuseColor.rgb*=1.-.42*di; roughnessFactor=mix(roughnessFactor,.12,di*.8);
 #ifndef TP_SADE
  if(dh<1.9&&dh>.0){ vec2 dq=vec2(vTpW.x*.8+vTpW.z*.8,vTpW.y*1.35+(vTpW.x-vTpW.z)*.15); float dk=texture2D(tpNoise,dq*.17+vec2(tpT*.014,tpT*.021)).b*texture2D(tpNoise,dq*.125-vec2(tpT*.011,-tpT*.016)).b; totalEmissiveRadiance+=vec3(.55,.92,1.)*smoothstep(.26,.66,dk)*(1.-smoothstep(.25,1.9,dh))*(1.-abs(tpN.y))*(diffuseColor.rgb*.8+.1)*mix(.55,.12,tpGece); }
 #endif
}
#include <lights_physical_fragment>`); };
  m.customProgramCacheKey=function(){ return ak.call(this)+"-tekne"; }; return m; }

/* kemik matrisleri (sütun sırası): y ekseninde a, sonra z'de b (baş kıç), x'te c (yalpa) */
function mKur(M,o,x,y,z,a,b,c,s,w){ const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cc=Math.cos(c),sc=Math.sin(c); if(s==null) s=1;
  M[o]=ca*cb*s; M[o+1]=sb*s; M[o+2]=-sa*cb*s; M[o+3]=w==null?1:w; M[o+4]=(-ca*sb*cc+sa*sc)*s; M[o+5]=cb*cc*s; M[o+6]=(sa*sb*cc+ca*sc)*s; M[o+7]=0; M[o+8]=(ca*sb*sc+sa*cc)*s; M[o+9]=-cb*sc*s; M[o+10]=(-sa*sb*sc+ca*cc)*s; M[o+11]=0; M[o+12]=x; M[o+13]=y; M[o+14]=z; M[o+15]=1; }
const _m=new Float32Array(16), _n=new Float32Array(16);
/* C = A * B (A, B aynı dizide olabilir; belirme oranı A'dan) */
function mCarp(M,o,a,B,b){ const A=M; for(let i=0;i<4;i++) for(let j=0;j<3;j++) _n[i*4+j]=A[a+j]*B[b+i*4]+A[a+4+j]*B[b+i*4+1]+A[a+8+j]*B[b+i*4+2]+(i===3?A[a+12+j]:0); for(let i=0;i<4;i++) for(let j=0;j<3;j++) M[o+i*4+j]=_n[i*4+j]; M[o+3]=A[a+3]; M[o+7]=M[o+11]=0; M[o+15]=1; }
const mSifir=(M,o)=>{ for(let i=0;i<15;i++) M[o+i]=0; M[o+15]=1; };
const parcaSay=p=>p.o.duz&&p.geo.index? p.geo.index.count : p.geo.attributes.position.count;

/* L:[{ad,grup,ciz(K,o),halat:[[tekne noktası],[kıyı noktası],...]}] → gruplar, kemikler, ışık ve yazı kancaları */
function filoKur(L,o){ const G=new Map(), kemik=[]; 
  L.forEach(b=>{ let q=G.get(b.grup); if(!q) G.set(b.grup,q={ad:b.grup,K:new GX.Kalem(false),pk:[],L:[]}); q.L.push(b); const K=q.K, isle=()=>{ while(q.pk.length<K.y.p.length) q.pk.push(ak); }; let ak=b.no=kemik.length; kemik.push(b.ad); b.kemik={}; b.pivot={}; b.yazi=[]; b.isik=[]; const p0=K.y.p.length;
    const e=Object.assign({},o,b.o||{},{kemik(ad,p,f){ isle(); const eski=K.k.clone(), once=ak; ak=b.kemik[ad]=kemik.length; b.pivot[ad]=p; kemik.push(b.ad+":"+ad); K.k.makeScale(1,1,b.ayna?-1:1); f(); isle(); ak=once; K.k.copy(eski); },yazi(...a){ b.yazi.push(a); },isik(...a){ b.isik.push(a); }});
    K.k.makeScale(1,1,b.ayna?-1:1); b.ciz(K,e); K.k.identity(); isle(); b.parca=[p0,K.y.p.length];
    /* halat: bir ucu tekneyle, öteki ucu kıyıyla (ya da havadaki kement ucuyla) gider */
    if(b.halat&&b.halat.length){ const hT=kemik.length, hU=hT+1; kemik.push(b.ad+":halat",b.ad+":kement"); b.hT=hT; b.hU=hU; const y=b.yer,ca=Math.cos(y.yon),sa=Math.sin(y.yon); b.halat.forEach(([t,k])=>{ const A=[y.x+ca*t[0]+sa*t[2],o.suY+t[1],y.z-sa*t[0]+ca*t[2]], N=[], m=9, u=Math.hypot(k[0]-A[0],k[2]-A[2]); for(let i=0;i<m;i++){ const s=i/(m-1); N.push([ara(A[0],k[0],s),ara(A[1],k[1],s)-u*.11*4*s*(1-s),ara(A[2],k[2],s)]); } boru(K,"#efdfb8",N,.038,{n:5,pur:.95}); q.pk.push({a:hT,b:hU,n:5,m}); halka(K,"#e4cf9c",.15,.045,k[0],k[1]-.03,k[2],[PI/2,0,0],{n:9,pur:.95}); q.pk.push(hU); b.kement=[A[0]-k[0],A[1]-k[1],A[2]-k[2]]; }); } });
  G.forEach(q=>{ const K=q.K, g=K.y.bitir(), n=g.attributes.position.count, si=new Uint8Array(n*4), sw=new Uint8Array(n*4); let v=0; K.y.p.forEach((p,i)=>{ const k=q.pk[i], c=parcaSay(p); for(let j=0;j<c;j++,v++){ if(typeof k==="number"){ si[v*4]=k; sw[v*4]=255; } else { const s=Math.floor(j/k.n)/(k.m-1), w=Math.round(255*s*s*(3-2*s)); si[v*4]=k.a; si[v*4+1]=k.b; sw[v*4]=255-w; sw[v*4+1]=w; } } });
    let t=0; const bas=[]; K.y.p.forEach(p=>{ bas.push(t); t+=parcaSay(p); }); bas.push(t); q.L.forEach(b=>{ b.kose=[bas[b.parca[0]],bas[b.parca[1]]]; });
    g.setAttribute("skinIndex",new T.BufferAttribute(si,4)); g.setAttribute("skinWeight",new T.BufferAttribute(sw,4,true)); q.g=g; q.K=null; q.pk=null; });
  return {G,kemik}; }
/* boya: bir teknenin iki ana rengini taşıyan köşeler bulunur, yeni seferde yerinde değişir */
function boyaBul(g,b,c1,c2){ const C=g.attributes.aCol, A=C.array, k=h=>{ const c=renk(h); return [c.r,c.g,c.b].map(v=>Math.round(255*Math.sqrt(kis(v,0,1)))); }, a=k(c1), e=k(c2), L=[[],[]]; for(let i=b.kose[0];i<b.kose[1];i++){ const j=i*4; if(A[j]===a[0]&&A[j+1]===a[1]&&A[j+2]===a[2]) L[0].push(j); else if(A[j]===e[0]&&A[j+1]===e[1]&&A[j+2]===e[2]) L[1].push(j); }
  return (n1,n2)=>{ [n1,n2].forEach((h,i)=>{ const r=k(h); L[i].forEach(j=>{ A[j]=r[0]; A[j+1]=r[1]; A[j+2]=r[2]; }); }); C.updateRange.offset=b.kose[0]*4; C.updateRange.count=(b.kose[1]-b.kose[0])*4; C.needsUpdate=true; }; }
/*FILO:son*/

/*KUR:bas*/
/* ------------------------------------------------------------------ */
/* 6) TARİFE VE KURULUM                                                */
/* ------------------------------------------------------------------ */
/* feribotlar: ad, kalkış limanı, gövde ve şerit rengi. Her seferde sıradaki gelir */
const FERI=[["Ege Martısı","Rodos","#1f78c8","#ffc23d"],["İmbat","Kos","#12959b","#ffe08a"],["Sakız Çiçeği","Sakız","#dc5548","#ffd98a"],["Halikarnas","Bodrum","#2d4f9e","#ff9a6b"],["Zeytin Dalı","Midilli","#4c8a55","#ffd25a"],["Yakamoz","Marmaris","#ef8733","#8fd8e6"],["Mavi Yunus","Simi","#2b9fd6","#fff0c2"],["Gün Batımı","Kuşadası","#8a62bd","#ffcf5c"]];
const VAPURLAR=[["Şifa","Mavi Liman","#17938c","#ff7a59"],["Umut","Kos","#2a7fc4","#ffc23d"],["Neşe","Rodos","#dc5548","#ffe08a"],["Derman","Bodrum","#4c8a55","#ffd25a"]];
const YATLAR=[["Lodos","Göcek"],["Mavi Düş","Datça"],["Meltem","Meis"]], GEMI_YER=["Pire","Napoli","Dubrovnik","Venedik","Barselona"];
const feri=(k,L)=>L[mod(k*5+Math.floor(k/L.length),L.length)];
/* tarifede görünen tekneler: yan = yanaşma manevrasının süresi, rp = rampanın inişi ve kalkışa kalan süre, in/bin = yolcu iniş ve biniş anı */
const SEFER={
  feribot:{tur:"feribot",yan:22,rp:[1.1,2.7,4.3,2.5],in:2.9,bin:24,bs:20,ad:k=>feri(k,FERI)[0],yer:k=>feri(k,FERI)[1],yolcu:k=>3+Math.floor(zar(k,11)*5)},
  vapur:{tur:"feribot",yan:18,rp:[1,2.4,4,2.4],in:2.7,bin:20,bs:16,ad:k=>feri(k,VAPURLAR)[0],yer:k=>feri(k,VAPURLAR)[1],yolcu:k=>1+Math.floor(zar(k,13)*3)},
  taksi:{tur:"taksi",yan:11,rp:[.5,1.2,1.7,1],in:1.4,bin:11.5,bs:9.5,ad:()=>"Su taksisi",yer:()=>"Martı Adası",yolcu:k=>1+Math.floor(zar(k,12)*3)},
  yat:{tur:"yat",yan:24,ad:(k,i)=>YATLAR[i][0]+" yatı",yer:(k,i)=>YATLAR[i][1],yolcu:(k,i)=>2+Math.floor(zar(k,14+i)*3)}};
const KRUVAZ={ad:"Ege İncisi",yer:g=>GEMI_YER[mod(g,GEMI_YER.length)],yolcu:g=>420+Math.floor(zar(g,15)*18)*10};
/* gövde ölçüsü ve denizde duruş: [yükseklik gölge için, kıç eni, sallanma: dikey, yalpa, baş kıç, dönem sn, dönüşte yatma, hızda burun kalkması, su hattındaki en oranı, su hattında burnun geri çekilmesi, kıç köşe yarıçapı] */
const HUY={feribot:[3.0,.92,.026,.010,.005,4.1,.10,.012,.856,.63,.62],vapur:[2.4,.93,.030,.018,.009,3.4,.10,.02,.86,.51,.42],taksi:[1.7,.94,.034,.034,.018,2.5,-.13,.07,.884,.36],yat0:[2.3,.95,.028,.018,.010,3.1,.07,.035,.868,.77],yat1:[3.0,.78,.028,.020,.010,3.7,.08,.012,.853,.92],yat2:[2.4,.95,.026,.010,.010,3.3,.03,.02,.95,.36],kayik0:[1.1,.5,.034,.050,.026,2.3,.12,.02,.853,.29],kayik1:[1.4,.5,.034,.046,.024,2.5,.12,.02,.853,.29],ambulans:[1.7,.94,.030,.026,.014,2.6,-.10,.06,.873,.53],yelken0:[2.6,.72,.034,.022,.016,2.9,.1,0,.857,.4],yelken1:[2.6,.72,.034,.022,.016,3.2,.1,0,.857,.4],gemi:[7.4,.9,.016,.0026,.0012,7.5,.02,0,.882,2.7,1.6],yuk:[4,.9,.03,.004,.002,8,0,0,.89,1.55],siluet:[6,.9,.03,.003,.002,8,0,0,.882,2.7,1.6]};
/* uzaktan geçen Ege İncisi: birkaç yüz üçgenlik sade gövde */
function uzakGemi(K,o){ const N=!!o.gece,g=Object.assign({sade:true,bant:[[-.3,.5,"#14486e"],[.5,1.5,"#1fa3b8"],[1.5,3.3,"#ffffff"]]},GG_,{uz:null}); govde(K,g); kapak(K,"#e0bb86",kesit(g,3.27,.1),3.27); [[-12.4,9,3.3],[-11.6,8,4.3],[-10.6,7,5.3],[-9.6,6.2,6.3]].forEach(([a,b,y],i)=>{ const P=plan(a,b,5.5-i*.12,2.2,1,2); duvar(K,"#ffffff",P,y,y+1.0); duvar(K,N?"#ffd98a":"#4f8fb0",P,y+.3,y+.75,{dis:.03,isi:N?["#ffb84d",1.3]:null}); kapak(K,"#f6f1e6",P,y+1.0); });
  const b0=plan(-1.25,1.25,1.75,.85,.5,2); kule(K,"#1fa3b8",kay(b0,-5.5),kay(b0,-6,.84),7.3,9.9); kapak(K,LACI,kay(b0,-6,.84),9.9); pah(K,"#ffffff",3,1.1,4.6,4.6,7.3,0); cub(K,"#ffffff",.12,3,4.2,8.3,0,null,{n:5}); isik(o,4.2,11.4,0,"#fff3cf",2.6); return K; }
/* karşı kıyıdaki küçük taksi iskelesi (x,z: taksinin durduğu yer, tekne batıya bakar) */
function adaIskele(K,x,z,y0){ yerel(K,x,-y0,z,0,1,()=>{ for(let i=0;i<9;i++) pah(K,i%2?"#d9a466":"#cf9655",1.5,.09,.4,.2,-.12,-1.1-i*.43,null,{pur:.8}); [[-.5,-1],[.9,-1],[-.5,-2.7],[.9,-2.7]].forEach(([a,b])=>{ cub(K,"#8d5f3f",.09,1.5,a,-1.1,b,null,{n:6}); cub(K,"#ffffff",.1,.08,a,.38,b,null,{n:6}); }); cub(K,"#ffffff",.04,1.5,.9,-.05,-4.4,null,{n:5}); pah(K,ALTIN,.9,.36,.07,.62,1.2,-4.4,null,{dip:true}); dama2(K,.32,1.27,-4.36); }); }

/* SEFER HESABI: üç boyuttan bağımsız, saatin saf işlevi. Sahne de sahnesiz tarife de bunu kullanır.
   o: {L:[{ad,per,faz,dur,sf:SEFER kaydı,ix}], ana, gun, saat():sn, gercek(sn):ms, gemi():bugün kruvaziyer var mı, gosT():gösteri yanaşma anı|null} */
function seferHesabi(o){ const {L,ana,gun,gercek}=o;
  /* k. sefer: varış anı k*per+faz */
  const seferNo=(b,t)=>Math.floor((t-b.faz)/b.per), sefer=(b,k,t)=>{ const f=b.sf, v=k*b.per+b.faz, s={id:(ana?"vapur":b.ad)+"-"+k,tur:f.tur,ad:f.ad(k,b.ix),nereden:f.yer(k,b.ix),varis:gercek(v),kalkis:gercek(v+b.dur),yolcu:f.yolcu(k,b.ix)}; s.durum=t<v-f.yan?"yolda":t<v?"yanasiyor":t<v+b.dur?"iskelede":"ayriliyor"; return s; };
  const gemiSefer=t=>{ const v=gun*86400, gosT=o.gosT(); return {id:"gemi-"+gun,tur:"gemi",ad:KRUVAZ.ad,nereden:KRUVAZ.yer(gun),varis:gosT?gercek(gosT):v*1000,kalkis:(v+86400)*1000,yolcu:KRUVAZ.yolcu(gun),durum:gosT&&t<gosT?"yanasiyor":"iskelede"}; };
  function seferler(n){ const t=o.saat(), S=[]; if(o.gemi()) S.push(gemiSefer(t)); L.forEach(b=>{ if(!b.sf) return; let k=seferNo(b,t); if(t-(k*b.per+b.faz)>b.dur+20) k++; for(let i=0;i<9;i++) S.push(sefer(b,k+i,t)); }); return S.sort((a,b)=>a.varis-b.varis).slice(0,n||8); }
  return {seferNo,sefer,gemiSefer,seferler}; }
/* 3B AÇILAMAYAN CİHAZ: aynı tarife, sahnesiz. o:{kruvaziyer} → {surum, sahnesiz:true, seferler(n), iskelede(), on(ad,f), yokla()}
   Zamanlayıcısı yoktur: çağıran saniyede bir yokla() der, o arada yanaşanlar için "yanasti" olayı yayılır */
function tarife(o){ const saat=()=>Date.now()/1000, gercek=t=>Math.round(t*1000), Z=ZAMAN, L=[Object.assign({ad:"feribot",sf:SEFER.feribot,ix:0},Z.feribot),Object.assign({ad:"taksi",sf:SEFER.taksi,ix:0},Z.taksi)].concat(Z.yat.faz.map((f,i)=>({ad:"yat"+i,sf:SEFER.yat,ix:i,per:Z.yat.per,faz:f,dur:Z.yat.dur[i]})));
  const kr=!!(o&&o.kruvaziyer), H=()=>seferHesabi({L,ana:false,gun:Math.floor(Date.now()/864e5),saat,gercek,gemi:()=>kr,gosT:()=>null}), DN={}; let son=saat();
  const seferler=n=>H().seferler(n);
  return {surum:3,sahnesiz:true,seferler,iskelede:()=>seferler(40).filter(s=>s.durum==="iskelede"),on(ad,f){ (DN[ad]=DN[ad]||[]).push(f); return ()=>{ DN[ad]=(DN[ad]||[]).filter(x=>x!==f); }; },
    yokla(){ const t=saat(), t0=son; son=t; if(t<=t0||t-t0>30) return; const h=H(); L.forEach(b=>{ const k=h.seferNo(b,t); if(k!==h.seferNo(b,t0)) (DN.yanasti||[]).slice().forEach(f=>{ try{ f({gemi:b.ad,id:b.ad+"-"+k,tur:b.sf.tur,sefer:h.sefer(b,k,t)}); }catch(e){ console.warn("tarife",e); } }); }); }}; }

const GEO_BEL=[];   // aynı ölçüdeki filo sahne yeniden kurulunca baştan çizilmez
function kur(C){ if(!ac()) return null; const {scene,P}=C, ana=C.sehir==="ana", kr=!!C.kruvaziyer&&!ana, gece=!!C.gece, aksam=!!C.aksam, kad=()=>{ try{ return C.kad?C.kad():2; }catch(e){ return 2; } }, k0=kad(), RM=!!C.RM, suY=P.suY==null?-.82:P.suY, gun=Math.floor(Date.now()/864e5), sade=k0<1;
  if(typeof WebGL2RenderingContext==="undefined"||C.renderer&&!C.renderer.capabilities.isWebGL2) return null;   /* kemikler ve izler float dokudan okunur */
  /* --- saat --- */
  let kayma=0, d0=Date.now(), p0=performance.now(); const saat=()=>{ const p=performance.now(), d=Date.now(); let ms=d0+p-p0; if(Math.abs(ms-d)>1500){ d0=d; p0=p; ms=d; } return ms/1000+kayma; }, gercek=t=>Math.round((t-kayma)*1000);
  /* --- tekneler --- */
  let F=null, Y; if(ana){ const f=P.yanas.feribot, kp=f.kapi||[f.x,f.z], u=[Math.cos(f.yon),-Math.sin(f.yon)]; F=Object.assign({},f,{x:f.x*Math.abs(u[1])+(kp[0]-u[0]*V_KX)*Math.abs(u[0]),z:f.z*Math.abs(u[0])+(kp[1]-u[1]*V_KX)*Math.abs(u[1])}); Y=anaYol({yanas:{feribot:F},acik:P.acik}); }   /* biniş kapısı kıçta: tekne kapıya göre yer alır */
  else Y=limanYol(P,{kruvaziyer:kr,yatYeri:null});
  if(k0<1) Y=Y.filter(b=>["yat2","yelken1","kayik1"].indexOf(b.ad)<0);
  const px=P.px, m0=P.marina&&P.marina.x0, FE=P.yanas.feribot, pd=y=>({x:y.x,z:y.z});
  const BIC={ feribot:ana?["iskele",(K,o)=>vapur(K,null,o)]:["iskele",(K,o)=>feribot(K,null,o)], taksi:["iskele",(K,o)=>taksi(K,null,o)], yat0:["marina",(K,o)=>yat(K,null,Object.assign(o,{tip:0,ad:"yat0"}))], yat1:["marina",(K,o)=>yat(K,null,Object.assign(o,{tip:1,ad:"yat1"}))], yat2:["marina",(K,o)=>yat(K,null,Object.assign(o,{tip:2,ad:"yat2"}))],
    kayik0:["koy",(K,o)=>kayik(K,"#20a4b8",Object.assign(o,{tip:0,ad:"kayik0"}))], kayik1:["koy",(K,o)=>kayik(K,"#2f6fd0",Object.assign(o,{tip:1,ad:"kayik1"}))], ambulans:["koy",(K,o)=>ambulans(K,null,o)], yelken0:["acik",(K,o)=>yelkenli(K,MERCAN,o)], yelken1:["acik",(K,o)=>yelkenli(K,"#2fa7c4",Object.assign(o,{ters:true}))], yuk:["acik",(K,o)=>yukgemisi(K,null,o)], siluet:["acik",(K,o)=>uzakGemi(K,o)], gemi:["gemi",(K,o)=>gemi(K,null,o)] };
  const IP=ana? {feribot:[[[2.0,1.36,-.28],[.14,.36,-12.37]],[[-2.5,1.36,-.74],[.14,.36,-10.82]]]} : {feribot:[[[3.35,1.5,-.35],[FE.x-3.1,.42,-6.72]],[[-3.95,1.5,-1.15],[FE.x+3.1,.42,-6.72]]],taksi:[[[1.3,1.12,-.3],[px+1.72,.50,-14.7]],[[-1.55,.96,-.5],[px+1.72,.50,-10.35]]],
    yat0:[[[2.2,1.4,.2],[m0+2.36,.36,-13.8]],[[2.2,1.4,-.2],[m0+5.64,.36,-13.8]],[[-2.5,1.02,-.8],[m0+5.64,.36,-8.6]]],yat1:[[[2.35,1.6,.2],[m0+7.36,.36,-13.8]],[[2.35,1.6,-.2],[m0+10.64,.36,-13.8]],[[-2.7,1.35,.7],[m0+7.36,.36,-8.6]]],yat2:[[[1.95,1.1,-.9],[m0+.64,.36,-13.8]],[[-2.2,1.0,-.95],[m0+.64,.36,-8.6]]],
    kayik0:[[[1.35,1.12,-.1],[px-6.6,.52,-14.46]],[[-1.45,1.02,-.2],[px-11.3,.52,-14.46]]],kayik1:[[[1.35,1.12,-.1],[px-11.3,.52,-14.46]],[[-1.45,1.02,-.2],[px-16,.52,-14.46]]],ambulans:[[[1.65,1.12,.3],[px-1.72,.52,-12.4]],[[-1.9,.9,.6],[px-1.72,.52,-8.3]]],
    gemi:[[[12.4,3.75,-1.5],[px-20.2,.34,-16.72]],[[9.6,3.5,-2.6],[px-15.4,.34,-16.72]],[[-9.6,3.45,-2.9],[px-2.6,.34,-16.72]],[[-13.2,3.5,-2.2],[px+.9,.34,-16.72]]]};
  const L=Y.map(b=>{ const q=BIC[b.ad]; return Object.assign(b,{grup:q[0],ciz:q[1],halat:b.yer&&IP[b.ad]&&k0>0?IP[b.ad]:null,o:b.ad==="feribot"||b.ad==="taksi"?{yolcu:ana?3:b.ad==="taksi"?3:7}:null,ayna:false}); });
  if(ana){ const f=P.yanas.feribot,kp=f.kapi||[f.x+1,f.z]; if((kp[0]-F.x)*Math.sin(F.yon)+(kp[1]-F.z)*Math.cos(F.yon)>0) L[0].ayna=true; }
  /* kıyıya ait duran parçalar: gemi babaları, karşı adanın küçük iskelesi */
  if(!ana) L.push({ad:"sabit",sabit:true,grup:kr?"gemi":"iskele",ciz(K){ if(kr) IP.gemi.forEach(([,k])=>{ cub(K,ALTIN,.17,.05,k[0],.0,k[2],null,{n:9}); cub(K,ALTIN,.11,.34,k[0],.02,k[2],null,{n:9,pur:.4}); top(K,ALTIN,.18,.075,.18,k[0],.38,k[2],{n:9,pur:.4}); }); const t=L.find(b=>b.ad==="taksi"); if(t&&!kr) adaIskele(K,t.ada.x,t.ada.z,0); },boy:kr?26:7,h:[2],q:kr?{x:px-9,z:-16.7,gor:true,v:0}:{x:L.find(b=>b.ad==="taksi").ada.x,z:L.find(b=>b.ad==="taksi").ada.z-2,gor:true,v:0}});
  if(kr) L.push({ad:"ada",sabit:true,grup:"iskele",ciz(K){ const t=L.find(b=>b.ad==="taksi"); adaIskele(K,t.ada.x,t.ada.z,0); },boy:7,h:[2],q:{x:L.find(b=>b.ad==="taksi").ada.x,z:L.find(b=>b.ad==="taksi").ada.z-2,gor:true,v:0}});
  /* --- ağlar --- */
  const anahtar=[ana,kr,gece,sade,k0>0,JSON.stringify(IP),L.map(b=>b.ad).join()].join("|"); let bel=GEO_BEL.find(q=>q.k===anahtar), FL;
  if(bel){ FL=bel.F; const E=bel.L; L.forEach((b,i)=>["no","kemik","pivot","yazi","isik","parca","kose","hT","hU","kement"].forEach(k=>{ b[k]=E[i][k]; })); FL.G.forEach(q=>{ q.L=L.filter(b=>b.grup===q.ad); }); }
  else { FL=filoKur(L,{gece,sade,suY}); GEO_BEL.push({k:anahtar,F:FL,L}); if(GEO_BEL.length>2) GEO_BEL.shift(); }
  const B=FL.kemik.length, veri=new Float32Array(VN*VN*4), dok=new T.DataTexture(veri,VN,VN,T.RGBAFormat,T.FloatType), izB=Math.ceil(B*4/VN)*VN; dok.minFilter=dok.magFilter=T.NearestFilter; dok.generateMipmaps=false; dok.needsUpdate=true;
  const isk=new T.Skeleton([],[]); isk.bones=new Array(B); isk.boneMatrices=veri.subarray(0,B*16); isk.boneTexture=dok; isk.boneTextureSize=VN; isk.update=()=>{};
  const mal=tekneMal(suY), AG=[], hepsi=[]; const ekle=(m,ad)=>{ m.name=ad; m.frustumCulled=false; m.matrixAutoUpdate=false; m.userData.dyn=true; m.raycast=()=>{}; scene.add(m); hepsi.push(m); return m; };
  FL.G.forEach(q=>{ const m=new T.SkinnedMesh(q.g,mal); m.bindMode="detached"; m.bind(isk,new T.Matrix4()); m.castShadow=k0>1; m.receiveShadow=true; ekle(m,"dz "+q.ad); AG.push({m,L:q.L}); });
  /* --- su üstü izleri --- */
  const IZ=new Izler(), AT=yaziAtlasi(), YZ={}; let satir=0; const renkli=(h,g)=>{ const c=renk(h); return [c.r,c.g,c.b,g]; };
  const ADLAR=ana?VAPURLAR:FERI, adUv=ADLAR.map(q=>AT.yer(q[0].toLocaleUpperCase("tr"),5.3));
  const METIN={taksi:["TAKSİ",3.6],yat0:["LODOS",4.2],yat1:["MAVİ DÜŞ",3.8],yat2:["MELTEM",3.8],kayik0:["NAZAR",4.8],kayik1:["DENİZ KIZI",4.8],ambulans:["DENİZ AMBULANSI",7.9],"112":["112",2.2],gemi:["EGE İNCİSİ",5.4]};
  const GR={feribot:["#1f78c8",.9],taksi:[ALTIN,.4],yat0:["#dfe9ef",.8],yat1:["#9c5a2e",.7],yat2:["#eef3f6",.7],kayik0:["#20a4b8",.25],kayik1:["#2f6fd0",.35],ambulans:["#e8413c",.6],yelken0:[MERCAN,.2],yelken1:["#2fa7c4",.2],gemi:["#1fa3b8",.7],yuk:["#27506a",.5],siluet:["#1fa3b8",1.2]};
  L.forEach(b=>{ if(b.sabit) return; const h=HUY[ana?"vapur":b.ad], e=[b.boy/2,b.en/2], r=b.sat=satir++, n=b.no, s=zar(n,5)*6; b.h=h; IZ.dort(TUR.temas,r,n,{s,u:[e[0]-h[9]/2,e[1]*h[8],h[1],h[0]],c:[0,0,h[9]/2,h[10]||.32]}); if(!b.uzak){ IZ.serit(r,n,[e[0],e[1],b.ad==="gemi"?1.5:b.en<1.4?3.4:2.5,0],s); if(b.ad.indexOf("yelken")<0) IZ.dort(TUR.pervane,r,n,{s,u:[e[0],e[1],0,0]}); }
    IZ.dort(TUR.yansi,r,n,{s,u:[e[0],e[1],0,h[0]*1.25],c:renkli(ana?"#17938c":GR[b.ad][0],GR[b.ad][1])});
    const ay=b.ayna?-1:1; b.isik.forEach(([x,y,z,c,g],i)=>{ if(gece||aksam) IZ.dort(TUR.hale,r,n,{s,u:[x,y,z*ay,g],c:renkli(c,gece?.85:.45)}); if(gece&&!b.uzak) IZ.dort(TUR.izIsik,r,n,{s:s+i*1.7,u:[x,y,z*ay,g],c:renkli(c,.9)}); });
    b.yazi.forEach(([id,x,y,z,a,w,y2,c,eg])=>{ const din=id==="ad", q=din?adUv[0]:METIN[id]&&AT.yer(METIN[id][0],METIN[id][1]); if(!q) return; if(b.ayna){ z=-z; a=PI-a; } const cx=Math.cos(a)*w/2, cz=-Math.sin(a)*w/2, f=din?1:0, yn=Math.cos(a)>0?1:-1, k=eg*y2/2*yn; IZ.dort(TUR.yazi,r,n,{p:[[x-cx,y-y2/2,z-cz-k],[x+cx,y-y2/2,z+cz-k],[x+cx,y+y2/2,z+cz+k],[x-cx,y+y2/2,z-cz+k]],u:[[q[0],q[1],f,yn],[q[2],q[1],f,yn],[q[2],q[3],f,yn],[q[0],q[3],f,yn]],c:renkli(c,1)}); });
    if(!RM){ const D=ana?[9,4.2,-.4,3.7,0,.85,.7,.35,.10]:{feribot:[10,4.6,-.36,4.35,0,1.05,.72,.35,.10],gemi:[12,6.0,-6.1,10.4,0,1.45,.42,.30,.30],kayik0:[5,2.1,-1.55,.75,.22,.42,.6,.55,0],kayik1:[5,2.1,-.9,1.75,.2,.42,.6,.55,0]}[b.ad]; if(D) for(let i=0;i<D[0];i++) IZ.dort(TUR.duman,r,n,{s:D[1],u:[D[2],D[3],D[4],(i+.37*zar(i,3))/D[0]],c:[D[5]*(.85+.3*zar(i,4)),D[6],D[7],D[8]]}); } });
  const izM=izMalzemesi(gece), izU=izM.uniforms, izA=ekle(new T.Mesh(IZ.bitir(),izM),"dz izler"); izA.renderOrder=2; izU.uV.value=dok; izU.uIz.value=izB; izU.uSu.value=suY; izU.uAt.value=AT.bitir(); izU.uGun.value.copy(aksam?new T.Vector3(-26,21,25):new T.Vector3(23,42,19)).normalize(); if(aksam){ izU.uKo.value=GX.lin("#fff0dc"); izU.uSg.value=GX.lin("#9fc3c0"); }
  if(kr&&gece&&C.leke) C.leke.push([px-4,.06,-15.9,2.4,"#ffcf8a",.5]);
  /* --- kamera: yalnız görünen gruplar çizilir --- */
  let KAM=null; const gorus=new T.Frustum(), _pm=new T.Matrix4(), kure=new T.Sphere(); izA.onBeforeRender=(r,s,c)=>{ if(!KAM&&c.isPerspectiveCamera) KAM=c; };
  const kamera=()=>{ const K=window.__c3d; if(K&&K.scene===scene&&K.cam) KAM=K.cam; return KAM; };
  /* --- olaylar --- */
  const DN={}, yay=(ad,e)=>(DN[ad]||[]).slice().forEach(f=>{ try{ f(e); }catch(x){ console.warn("deniz",ad,x); } });
  const bul=ad=>L.find(b=>b.ad===ad), sfOf=b=>b.sabit||b.uzak||b.tur==="gez"?null:ana?SEFER.vapur:b.ad==="feribot"?SEFER.feribot:b.ad==="taksi"?SEFER.taksi:b.ad.slice(0,3)==="yat"?SEFER.yat:null;
  L.forEach(b=>{ b.sf=sfOf(b); b.ix=b.sf===SEFER.yat?+b.ad.slice(3):0; });
  /* tarife hesabı sahneden ayrıdır (seferHesabi); burada sahnenin tekneleri, saati ve geliş gösterisi verilir */
  const SH=seferHesabi({L,ana,gun,saat,gercek,gemi:()=>!!bul("gemi"),gosT:()=>gosT}), {seferNo,sefer,gemiSefer,seferler}=SH;
  const gemiB=bul("gemi"), gosteri=gemiB?gemiGelis(gemiB.yer):null; let gosT=null;   /* gosT: geliş gösterisinin yanaşma anı (saat) */
  const yolu=b=>{ const y=P.yanas[b.ad], kp=y.kapi, kr2=y.kara; let e; if(ana) e=[[kp[0]+(kr2[0]-kp[0])*.18,kp[1],kp[2]],[kp[0]+(kr2[0]-kp[0])*.88,kr2[1],kr2[2]+.03]]; else if(b===gemiB) e=[[kp[0],-17.86,1.1],[kp[0],-16.2,.10]]; else if(b.ad==="taksi") e=[[px+2.02,kp[1],.16],[px+1.5,kr2[1],.08]]; else e=[[kp[0],-7.6,.5],[kp[0],-6.34,.09]]; return [kp.slice()].concat(e,[kr2.slice()]); };
  /* iskele başından rıhtıma: gemi ve taksi yolcusu tahta iskeleyi yürür */
  const rihtim=b=>ana||b.ad==="feribot"?[]:b===gemiB?[[px-1,-15.7,.05],[px-.1,-14.4,.05],[px+.2,-7.6,.05],[px+1.4,-5.4,.05]]:[[px+.4,-11.2,.05],[px+.3,-7.6,.05],[px+1.4,-5.4,.05]];
  const VER={id:"",n:0,t:-9}, YB=()=>L.filter(b=>b.ad==="feribot"||b.ad==="taksi"||b===gemiB);
  /* bağlı mı: rampa inikken ve kalkışa en az pay sn varken */
  const acikMi=(b,t,pay)=>{ if(b===gemiB) return !gosT||t>gosT+3.4; const u=mod(t-b.faz,b.per); return u<b.dur&&u>b.sf.rp[1]&&u<b.dur-b.sf.rp[2]-(pay||0); };
  /* rampada önce kalabalık iner (kalabalikSon), gerçek hastalar arkasından */
  const kalabalik=(b,k)=>Math.max(b.ad==="taksi"?1:2,b.sf.yolcu(k,0)-(b.ad==="taksi"||ana?0:1)), kalabalikSon=(b,t)=>b===gemiB||RM?0:b.sf.in+.6+1.15*kalabalik(b,seferNo(b,t));
  function yolcuAl(){ const t=saat(); if(t-VER.t<1.2&&t>=VER.t) return null; const A=YB().filter(b=>acikMi(b,t,3)&&(b===gemiB||mod(t-b.faz,b.per)>kalabalikSon(b,t))); for(const b of [gemiB&&A.indexOf(gemiB)>=0&&zar(Math.floor(t/7),8)<.5?gemiB:null].concat(A)){ if(!b) continue; const s=b===gemiB?gemiSefer(t):sefer(b,seferNo(b,t),t); b.ver=b.ver&&b.ver.id===s.id?b.ver:{id:s.id,n:0}; if(b.ver.n>=s.yolcu) continue; b.ver.n++; VER.t=t; return {path:yolu(b).concat(rihtim(b)),gemi:b===gemiB?"gemi":b.ad}; } return null; }
  /* binilecek yol: gemisi (ya da ona en yakın iş gören tekne) yürüyüş süresi kadar daha bağlıysa */
  function yolcuBin(g){ const t=saat(), ad=typeof g==="string"?g:g&&g.tur||"", A=YB(), S=[A.find(b=>b.ad===ad)].concat(ad==="gemi"?[]:[bul("feribot"),gemiB]); for(const b of S){ if(b&&acikMi(b,t,b===gemiB?0:ana?12:20)) return rihtim(b).reverse().concat(yolu(b).reverse()); } return null; }
  /* --- kare --- */
  const Z={t:saat(),an:0,son:0,ilk:true}, q0={}, q1={}, TR=[]; for(let i=0;i<IZ_N;i++) TR.push({x:0,z:0,a:0,v:0});
  const yeri=(b,t,q)=>{ if(RM){ q.gor=true; q.bel=1; q.faz="dur"; q.u=20; q.v=q.ileri=q.yan=0; if(b.yer){ q.x=b.yer.x; q.z=b.yer.z; q.a=b.yer.yon; } else { b.yeri(1e6,q); q.v=q.ileri=0; q.faz="gez"; } return q; }
    if(b===gemiB&&gosT){ const kl=gosT-t; q.gor=true; q.bel=yum(16,13.5,kl); q.v=q.ileri=q.yan=0; q.u=0; if(kl>0){ gelisYeri(gosteri,Math.min(kl,16),q); q.gor=kl<16; q.faz="gel"; if(kl>=16) q.v=q.ileri=0; return q; } }
    return b.yeri(t,q); };
  /* iz örnekleri: teknenin son 9,3 sn'lik gerçek izi */
  function izYaz(b,t){ const o=(izB+b.sat*VN)*4; let p=null; for(let i=0;i<IZ_N;i++){ const s=TR[i]; yeri(b,t-i*IZ_DT,q1); if(!q1.gor||(p&&Math.hypot(q1.x-p.x,q1.z-p.z)>12*IZ_DT)){ if(p){ s.x=p.x; s.z=p.z; s.a=p.a; } else { s.x=q0.x; s.z=q0.z; s.a=q0.a; } s.v=0; s.g=0; } else { s.x=q1.x; s.z=q1.z; s.a=p?q1.a+Math.round((p.a-q1.a)/TAU)*TAU:q1.a; s.v=Math.max(0,q1.ileri)*q1.bel; s.g=Math.abs(q1.yan)*.35+Math.max(0,-q1.ileri)*.6+Math.abs(q1.ileri)*.07; s.i=q1.ileri; } p=s; }
    for(let i=0;i<IZ_N;i++){ const s=TR[i], e=TR[Math.min(IZ_N-1,i+1)]; const iv=Math.abs((s.i||0)-(e.i||0))/IZ_DT; veri[o+i*4]=s.x; veri[o+i*4+1]=s.z; veri[o+i*4+2]=s.a; veri[o+i*4+3]=Math.min(15.9,s.v)+16*Math.round(15*kis((s.g||0)+iv*1.5,0,1)); } }
  const parcaKoy=(b,ad,ry,rz,rx,x,y,z,s)=>{ const k=b.kemik[ad]; if(k==null) return; const p=b.pivot[ad], ay=b.ayna?-1:1; mKur(_m,0,x==null?p[0]:x,y==null?p[1]:y,(z==null?p[2]:z)*ay,(ry||0)*ay,rz||0,(rx||0)*ay,s==null?1:s,1); if(s===0) mSifir(veri,k*16); else { mCarp(veri,k*16,b.no*16,_m,0); veri[k*16+3]=q0.bel; } };
  /* yolcu: güvertedeki yeri ile kapı arasında yürür. k: 0 yerinde, 1 kapıda ve görünmez */
  const yolcuKoy=(b,i,H,E,k,var2)=>{ const h=H[i]; if(!h) return; if(!var2||k>=1){ parcaKoy(b,"yolcu"+i,0,0,0,0,0,0,0); return; } const s=yum(0,1,k), y=k>0?Math.abs(Math.sin(k*9))*.05:(RM?0:Math.sin(Z.an*1.7+i*2)*.006); parcaKoy(b,"yolcu"+i,k>0?Math.atan2(E[0]-h[0],E[2]-h[2])-h[3]:RM?0:Math.sin(Z.an*.5+i*1.9)*.18,0,0,ara(h[0],E[0],s),ara(h[1],E[1],s)+y,ara(h[2],E[2],s),k>.9?Math.max(.01,(1-k)*10):1); };
  function tekneYaz(b,t,i){ const n=b.no*16, V=veri; if(b.sabit){ mKur(V,n,0,0,0,0,0,0,1,1); return; } yeri(b,t,q0); b.q={x:q0.x,z:q0.z,a:q0.a,faz:q0.faz,u:q0.u,v:q0.v,gor:q0.gor,ileri:q0.ileri};
    const parcalar=Object.keys(b.kemik); if(!q0.gor||q0.bel<=.002){ mSifir(V,n); parcalar.forEach(k=>mSifir(V,b.kemik[k]*16)); if(b.hT){ mSifir(V,b.hT*16); mSifir(V,b.hU*16); } return; }
    const hareketli=q0.faz!=="dur"&&q0.faz!=="ada"; if(hareketli) b.sonH=t; if(!b.izT||hareketli||t-(b.sonH||-99)<IZ_N*IZ_DT+.5||Math.abs(t-b.izT)>20){ izYaz(b,t); b.izT=t; }
    const h=b.h, w=TAU/h[5], f=i*1.7, A=Z.an, o=(izB+b.sat*VN)*4, da=(V[o+2]-V[o+10])/(2*IZ_DT), v=Math.max(0,q0.ileri), iv=(TR[0].i||0)-(TR[2].i||0), yel=b.ad.indexOf("yelken")===0;
    let y=suY, rz=0, rx=0; if(!RM){ y+=h[2]*(Math.sin(A*w+f)*.7+Math.sin(A*w*1.63+f*2.1)*.3); rx=h[3]*(Math.sin(A*w*.83+f*1.3)*.75+Math.sin(A*w*1.9+f)*.25)+kis(da*v*h[6]*.35,-.16,.16); rz=h[4]*(Math.sin(A*w*.71+f*.7)*.7+Math.sin(A*w*1.37+f)*.3)+h[7]*yum(.5,5,v)+(hareketli?kis(iv*.018,-.03,.03):0); if(yel) rx+=.11+.03*Math.sin(A*.5+f); }
    mKur(V,n,q0.x,y,q0.z,q0.a,rz,rx,1,q0.bel);
    const u=q0.u, bagli=q0.faz==="dur", sn=b.sf?seferNo(b,t):0;
    if(b.kemik.radar!=null) parcaKoy(b,"radar",RM?.5:A*(b===gemiB?.9:1.6),0,0); if(b.kemik.motor!=null) parcaKoy(b,"motor",kis(-da*.7,-.6,.6),RM?0:Math.sin(A*38)*.012*(v>.2?1:.3),0);
    if(b.kemik.mavi0!=null){ const c=hareketli?Math.floor(A*5)%2:2; parcaKoy(b,"mavi0",0,0,0,null,null,null,c===0?1:0); parcaKoy(b,"mavi1",0,0,0,null,null,null,c===1?1:0); }
    /* rampa: ucu her an kıyıya değer */
    if(b.kemik.rampa!=null){ const p=b.pivot.rampa, boy=b===gemiB?1.98:ana?1.0:b.ad==="taksi"?.56:1.36, ay=b.ayna?-1:1, hy=V[n+1]*p[0]+V[n+5]*p[1]+V[n+9]*p[2]*ay+V[n+13], kY=b===gemiB?.07:ana?.10:.07, alt=Math.asin(kis((kY-hy)/boy,-.9,.9))-rx*ay, ust=b===gemiB?1.35:b.ad==="taksi"?1.45:1.53; let k=0; if(b===gemiB) k=gosT?yum(gosT+1.4,gosT+3.2,t):1; else if(bagli){ const R=b.sf.rp; k=yum(R[0],R[1],u)*(1-yum(b.dur-R[2],b.dur-R[3],u)); } const zp=k>=1&&bagli?Math.exp(-(b===gemiB?9:u-b.sf.rp[1])*5)*Math.abs(Math.sin((u-(b.sf?b.sf.rp[1]:0))*16))*.05:0; parcaKoy(b,"rampa",0,0,ara(ust,alt,k)+zp); b.rampa=k; }
    /* yolcular */
    if(b.ad==="feribot"||b.ad==="taksi"){ const S=b.sf, tk=b.ad==="taksi", H=ana?VY:tk?TY:FY, E=ana?[V_KX,1.19,-.95]:tk?[-.05,.98,-.62]:[0,1.32,-1.58], gel=q0.faz==="gel"||q0.faz==="ada", k=gel?sn+1:sn, gelen=Math.min(3,S.yolcu(gel?sn+1:sn,0)), giden=Math.min(3,1+Math.floor(zar(sn,33)*3)); for(let j=0;j<3;j++){ let kk=0, var2=j<(gel?gelen:giden); if(bagli){ const i0=S.in+j*1.05, b0=b.dur-S.bin+S.bs*(.35+.24*j); if(u<i0+1.2){ var2=j<gelen; kk=yum(i0,i0+1,u)>0?kis((u-i0)/1,0,1):0; } else if(u<b0) var2=false; else { var2=j<giden; kk=1-kis((u-b0)/1,0,1); } } yolcuKoy(b,j,H,E,kk,var2); } for(let j=3;j<H.length;j++) yolcuKoy(b,j,H,E,0,j-3<1+Math.floor(zar(k,21)*4)); }
    /* halat: yanaşınca kıyıya atılır, kalkarken toplanır */
    if(b.hT){ let k=bagli?1:0, at=1; if(!RM&&b!==gemiB){ if(bagli){ k=yum(.25,1.1,u); const c=yum(b.dur-1.9,b.dur-.8,u); if(c>0){ k=1-c; at=-.45; } } } else if(b===gemiB&&gosT) k=yum(gosT+.2,gosT+1.4,t); if(k<=.001){ mSifir(V,b.hT*16); mSifir(V,b.hU*16); } else { const y0=b.yer, c=Math.cos(-y0.yon), s=Math.sin(-y0.yon); mKur(_m,0,-(c*y0.x+s*y0.z),-suY,-(-s*y0.x+c*y0.z),-y0.yon,0,0,1,1); mCarp(V,b.hT*16,n,_m,0); const d=b.kement, z=1-k; mKur(V,b.hU*16,d[0]*z,d[1]*z+Math.sin(PI*k)*1.15*at,d[2]*z,0,0,0,1,1); } } }
  /* feribotun yeni seferi: ufkun ötesindeyken boyası ve adı değişir */
  const FB=bul("feribot"), fG=AG.find(q=>q.L.indexOf(FB)>=0), boya=FB? (GEO_BEL.find(q=>q.F===FL).boya||(GEO_BEL.find(q=>q.F===FL).boya=boyaBul(fG.m.geometry,FB,ana?"#17938c":"#1f78c8",ana?MERCAN:ALTIN))) : null; let boyaK=null;
  function boyaYaz(t){ if(!FB) return; const u=mod(t-FB.faz,FB.per), k=seferNo(FB,t)+(u>FB.dur+(FB.per-FB.dur)*.5?1:0); if(k===boyaK) return; boyaK=k; const i=ADLAR.indexOf(feri(k,ADLAR)); boya(ADLAR[i][2],ADLAR[i][3]); izU.uAd.value.set(adUv[i][0]-adUv[0][0],adUv[i][1]-adUv[0][1]); }
  /* olaylar: iki kare arasında geçilen anlar; uzun boşluktan (uyku, saat ayarı) sonra eskiler atlanır */
  function olaylar(t0,t1){ const gec=t1-t0; if(gec<=0||gec>4) return; const dus=(b,T0)=>{ const u=mod(t1-b.faz,b.per); let g=u-T0; if(g<0) g+=b.per; return g<gec; };
    L.forEach(b=>{ const S=b.sf; if(!S) return; const k=seferNo(b,t1), ad=b.ad, s=()=>sefer(b,k,t1), e=(x)=>Object.assign({gemi:ad,id:(ana?"vapur":ad)+"-"+k,tur:S.tur},x); if(dus(b,b.per-S.yan)){ const q=sefer(b,k+1,t1); yay("yaklasiyor",{gemi:ad,id:q.id,tur:S.tur,sefer:q}); } if(dus(b,0)) yay("yanasti",e({sefer:s()})); if(dus(b,b.dur-2.6)){ yay("kalkiyor",e({sefer:s()})); if(C.ses&&S.tur==="feribot") try{ C.ses("duduk"); }catch(x){} } if(dus(b,b.dur+2.5)) yay("kalkti",e({sefer:s()}));
      if(S.in&&!RM){ if(dus(b,S.in)) yay("indi",e({n:kalabalik(b,k),yol:yolu(b)})); if(dus(b,b.dur-S.bin)) yay("biniyor",e({n:S.tur==="taksi"?1+Math.floor(zar(k,41)*2):ana?1:2+Math.floor(zar(k,42)*4),yol:rihtim(b).reverse().concat(yolu(b).reverse()),sure:S.bs})); } });
    if(gemiB&&!RM&&acikMi(gemiB,t1)){ const D=44, a=Math.floor((t0+9)/D), c=Math.floor((t1+9)/D), e={gemi:"gemi",id:"gemi-"+gun,tur:"gemi"}; if(c>a) yay("indi",Object.assign({n:4+Math.floor(zar(c,51)*5),yol:yolu(gemiB)},e)); if(Math.floor((t1+31)/D)>Math.floor((t0+31)/D)) yay("biniyor",Object.assign({n:3+Math.floor(zar(c,52)*4),yol:rihtim(gemiB).reverse().concat(yolu(gemiB).reverse()),sure:18},e)); }
    if(gosT){ if(t0<gosT-14&&t1>=gosT-14) yay("yaklasiyor",{gemi:"gemi",id:"gemi-"+gun,tur:"gemi",sefer:gemiSefer(t1)}); if(t0<gosT&&t1>=gosT) yay("yanasti",{gemi:"gemi",id:"gemi-"+gun,tur:"gemi",sefer:gemiSefer(t1)}); if(t0<gosT+3.6&&t1>=gosT+3.6&&!RM) yay("indi",{gemi:"gemi",id:"gemi-"+gun,tur:"gemi",n:8,yol:yolu(gemiB)}); } }
  let bitti=false; const gorGrup=()=>{ const c=kamera(); if(!c){ AG.forEach(q=>{ q.m.visible=true; }); return; } _pm.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse); gorus.setFromProjectionMatrix(_pm); let bir=false; AG.forEach(q=>{ let g=false; for(const b of q.L){ if(!b.q||!b.q.gor) continue; kure.center.set(b.q.x,suY+b.h[0]*.6,b.q.z); kure.radius=b.boy*.5+b.h[0]*.7+1.5; if(gorus.intersectsSphere(kure)){ g=true; break; } kure.radius+=Math.min(30,b.q.v*6); if(gorus.intersectsSphere(kure)) bir=true; } q.m.visible=g; bir=bir||g; const gl=kad()>1; if(q.m.castShadow!==gl) q.m.castShadow=gl; }); izA.visible=bir; };
  function kare(dt){ if(bitti) return; const t=saat(), gc=t-Z.t; if(!RM) Z.an+=Math.min(.1,Math.max(0,dt||0)); boyaYaz(t); L.forEach((b,i)=>tekneYaz(b,t,i)); dok.needsUpdate=true; if(scene.fog&&scene.fog.near!=null) izU.uSis.value.set(scene.fog.near,scene.fog.far); gorGrup();
    if(Z.ilk){ Z.ilk=false; } else olaylar(Z.t,t); Z.t=t;
    /* sahne yanaşmış bir teknenin üstüne açıldıysa yolcunun kalanı iner */
    if(Z.bas==null&&(Z.sy=(Z.sy||0)+1)>4){ Z.bas=1; if(!RM) YB().forEach(b=>{ if(!acikMi(b,t)) return; if(b===gemiB) yay("indi",{gemi:"gemi",id:"gemi-"+gun,tur:"gemi",n:5,yol:yolu(b)}); else { const u=mod(t-b.faz,b.per), k=seferNo(b,t), n=Math.round(kalabalik(b,k)*(1-(u-b.sf.in)/14)); if(u>b.sf.in&&n>0) yay("indi",{gemi:b.ad,id:(ana?"vapur":b.ad)+"-"+k,tur:b.sf.tur,n,yol:yolu(b)}); } }); } }
  /* geliş gösterisi: tarife, feribot ve taksinin bağlı olduğu ana kaydırılır; gemi 16 sn'de yanaşır */
  function goster(){ if(!gemiB||RM) return false; const u=mod(saat(),450); kayma+=mod(174-u,450); L.forEach(b=>{ b.izT=0; }); gosT=saat()+16.5; Z.t=saat(); return true; }
  if(C.gemiGoster) goster();
  kare(0); if(C.onTick) C.onTick(kare);
  const D={surum:3, seferler, iskelede:()=>{ const t=saat(); return seferler(40).filter(s=>s.durum==="iskelede"&&s.varis<=gercek(t)); }, yolcuAl, yolcuBin,
    /* tekneye bakan kamera: yakındaysa kendisine, uzaktaysa yanaşacağı yere */
    izle(id){ const ad=String(id||"feribot").split("-")[0], b=bul(ad==="vapur"?"feribot":ad)||FB; if(!b) return null; const y=b.yer, q=b.q, yk=q&&q.gor&&Math.hypot(q.x-y.x,q.z-y.z)<16?q:y; return b===gemiB?{tx:y.x+5,tz:-14,dist:62,yaw:.56,pitch:.5}:{tx:yk.x-1,tz:Math.max(-24,yk.z+1.5),dist:ana?26:b.ad==="taksi"?24:34,yaw:.56,pitch:.5}; },
    on(ad,f){ (DN[ad]=DN[ad]||[]).push(f); return ()=>{ DN[ad]=(DN[ad]||[]).filter(x=>x!==f); }; }, goster, modeller:M2, tekneler:()=>L.filter(b=>b.q).map(b=>Object.assign({ad:b.ad,boy:b.boy,en:b.en},b.q)),
    birak(){ if(bitti) return; bitti=true; hepsi.forEach(m=>{ scene.remove(m); }); izA.geometry.dispose(); AG.forEach(q=>q.m.geometry.dispose()); izM.dispose(); mal.dispose(); dok.dispose(); izU.uAt.value.dispose(); Object.keys(DN).forEach(k=>{ delete DN[k]; }); }};
  if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)){ D.saat=saat; D.zaman=ms=>{ kayma+=(ms||0)/1000; Z.t=saat(); L.forEach(b=>{ b.izT=0; }); return saat(); }; D.dz={L,veri,AG,izA,FL,tam:saat,son:()=>Z.t,kare,yurut:ms=>{ kayma+=ms/1000; kare(.05); }}; }
  return D; }
/*KUR:son*/

const HESAP={yolKur,yolda,limanYol,anaYol,gemiGelis,yatYerleri,zar,mod,gelisYeri,gidisYeri};
const MODEL={gemi,feribot,vapur,taksi,yat,yelkenli,kayik,ambulans,yukgemisi};
const M2={}; Object.keys(MODEL).forEach(k=>{ M2[k]=function(K,renk,o){ if(!ac()) return K; return MODEL[k](K,renk,o); }; });
/* Şehir haritası için durağan maket: tek ağ (THREE.Mesh), su çizgisi y=0, burun +x, sancak +z. Boyu gerçek ölçüdedir (gemi 30x6, feribot 9x3,4);
   küçültmek çağırana kalır (m.scale). Geometri her çağrıda yenidir: haritayla birlikte silinebilir. userData.olcu={boy,en,yuk}.
   Geminin inik rampası çizilmez (haritada boşlukta sallanırdı); rıhtıma tam yanaşık kullanılacaksa rampa:true. Feribotunki kapalı durur */
function maket(tur,o){ o=o||{}; if(o.T&&o.GX){ T=o.T; GX=o.GX; } else if(!ac()) return null; if(tur!=="gemi"&&tur!=="feribot") return null;
  const K=new GX.Kalem(false); MODEL[tur](K,o.renk||null,{gece:!!o.gece,sade:true,haric:tur==="gemi"&&!o.rampa?"rampa":null}); const m=K.bitir(false), g=m.geometry; g.computeBoundingBox(); const k=g.boundingBox;
  m.name="dz maket "+tur; m.userData.dyn=true; m.userData.olcu={boy:k.max.x-k.min.x,en:k.max.z-k.min.z,yuk:k.max.y}; return m; }
window.TEPSI_DENIZ={surum:3,hesap:HESAP,modeller:M2,maket,kur,tarife};
})();
