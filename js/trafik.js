/* =====================================================================
   TEPSİ · TRAFİK
   ---------------------------------------------------------------------
   Cadde, otopark, taksi, minibüs ve ambulans. Araçlar tünelden çıkar,
   sağdan gider, öndekini izler, sinyal verip sapar, bariyerde bekler,
   park eder; hastası dönünce geri çıkıp caddeye katılır.
   Çekirdek (hesap) çizimden bağımsızdır: node ile de çalışır ve sınanır.
   Birim 1 kutucuk; +x doğu, +z güney; aracın burnu yerel +x yönündedir.
   ===================================================================== */
(function(){ "use strict";
const kis=(v,a,b)=>v<a?a:v>b?b:v, aci=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* düz ve kavisli parçalardan yol: P köşeler [x,z,r?] (r: köşe yuvarlatma yarıçapı) → sık noktalar ve toplam uzunluk */
function yolKur(P){ const N=[]; const ek=(x,z)=>{ const s=N[N.length-1]; if(!s||Math.hypot(s[0]-x,s[1]-z)>.02) N.push([x,z]); };
  P.forEach((p,i)=>{ const a=P[i-1], b=P[i+1], r=p[2]||0; if(!a||!b||!r){ ek(p[0],p[1]); return; }
    const u=[a[0]-p[0],a[1]-p[1]], v=[b[0]-p[0],b[1]-p[1]], lu=Math.hypot(u[0],u[1])||1, lv=Math.hypot(v[0],v[1])||1, q=Math.min(r,lu*.49,lv*.49), A=[p[0]+u[0]/lu*q,p[1]+u[1]/lu*q], B=[p[0]+v[0]/lv*q,p[1]+v[1]/lv*q], n=Math.max(4,Math.ceil(q*7));
    for(let k=0;k<=n;k++){ const t=k/n, s=1-t; ek(A[0]*s*s+p[0]*2*s*t+B[0]*t*t,A[1]*s*s+p[1]*2*s*t+B[1]*t*t); } });
  const L=[0]; for(let i=1;i<N.length;i++) L.push(L[i-1]+Math.hypot(N[i][0]-N[i-1][0],N[i][1]-N[i-1][1])); return {N,L,uz:L[L.length-1]}; }
function yolda(Y,s,o){ const L=Y.L, N=Y.N; s=kis(s,0,Y.uz); let i=Math.min(o.i||0,Math.max(0,L.length-2)); while(i<L.length-2&&L[i+1]<s) i++; while(i>0&&L[i]>s) i--; o.i=i; const u=(L[i+1]-L[i])||1, f=(s-L[i])/u, a=N[i], b=N[Math.min(N.length-1,i+1)]; o.x=a[0]+(b[0]-a[0])*f; o.z=a[1]+(b[1]-a[1])*f; o.y=Math.atan2(-(b[1]-a[1]),b[0]-a[0]); return o; }

/* boy, en, hız, ivme */
const TIP={ kucuk:{L:.98,W:.54,v:2.5}, sedan:{L:1.16,W:.54,v:2.7}, suv:{L:1.2,W:.58,v:2.5}, taksi:{L:1.14,W:.54,v:2.9}, minibus:{L:1.72,W:.64,v:2.1}, kamyonet:{L:1.5,W:.62,v:2.1}, ambulans:{L:1.38,W:.62,v:3.4} };
const IV=2.6, FREN=3.4;

/* H: {W,D,ex (güney kapısının ekseni),op:null|{x,y,sv},ic:null|{yol:[[x,z],...],yan:-1|1},uc (tünel ağzı uzaklığı),rast}
   op güney çitine yaslıysa doğrudan caddeden girilir (doğu ağzı giriş, batı ağzı çıkış, ikisi de bariyerli).
   Oyuncu otoparkı içeri taşıdıysa ic verilir: araç güney kapısından kampüs yoluyla gelir, o yolda aynı anda tek araç olur. */
function hesap(H){
  const R=H.rast||Math.random, D=H.D, ZB=D+3.95, ZD=D+5.45, X0=-(H.uc||33.5), X1=H.W+(H.uc||33.5), OP=H.op, ARAC=[], OLAY=[];
  const IC=OP&&H.ic||null, xG=OP?(IC?H.ex:OP.x+4.4):0, xC=OP?(IC?H.ex:OP.x+.6):0, zO=OP?OP.y+2:0;                       // tek yön: doğudan girilir (xG), batıdan çıkılır (xC); zO orta yol
  const YER=[]; if(OP){ const n=[0,4,6,8][kis(OP.sv||1,1,3)]; [[3.35,.8],[2.45,.8],[2.5,3.2],[1.55,.8],[3.4,3.2],[1.6,3.2],[.65,.8],[4.25,.8]].slice(0,n).forEach(([x,z])=>YER.push({x:OP.x+x,z:OP.y+z,ust:z<2,kim:null})); }
  const BAR={g:0,c:0}; let ORTA=null, no=0, saat=0;
  /* uzun bekleyene yol verilir: batı şeridinde x sınırından önce durulur */
  const RICA=[]; const rica=(a,x,sab)=>{ a.sab=(a.sab||0)+a.dt; if(a.sab>sab) RICA.push({x,a}); return false; };
  /* kavşağa giren araç işini bitirene kadar arkasından gelenler sınırın gerisinde bekler */
  const gir=(a,x,bitti)=>{ a.kes={x,bitti}; return true; };
  const cep=x=>({x,z:D+3.2});                                                       // kaldırıma oyulmuş durma cebi: cadde akmayı sürdürür
  /* durma cepleri: kapıya en yakın, otoparkın giriş ve çıkışına değmeyen yer */
  const cepBul=(uzak,dolu)=>{ let en=H.ex-uzak, eb=1e9; for(let x=H.ex-16;x<=H.ex+20;x+=.25){ const u=Math.abs(x-H.ex); if(u<2.4) continue; if(OP&&(x>xC-3.4&&x<xC+3.2||x>xG-3.4&&x<xG+4.2)) continue; if(dolu!=null&&Math.abs(x-dolu)<6.2) continue; const b=Math.abs(u-uzak); if(b<eb){ eb=b; en=x; } } return en; };
  const xT=cepBul(3,null), DUR={taksi:cep(xT),minibus:cep(cepBul(4.6,xT))}; let dolu={taksi:null,minibus:null};
  const kos=(a,P,o)=>{ o=o||{}; a.Y=yolKur(P); a.s=0; a._o={i:0}; a.geri=!!o.geri; a.kural=o.kural||[]; a.son=o.son||null; a.vm=o.v||null; };
  const oz=TIP, _p={i:0};
  function yeni(tip,o){ const a=Object.assign({no:++no,tip,L:oz[tip].L,W:oz[tip].W,x:0,z:0,y:0,v:0,sinyal:0,fren:false,siren:false,gorunur:true,durum:"cadde",yolcu:null,bek:0},o||{}); ARAC.push(a); return a; }
  const sil=a=>{ const i=ARAC.indexOf(a); if(i>=0) ARAC.splice(i,1); a.gorunur=false; a.bitti=true; };
  /* şerit boş mu: x0..x1 arasında o şeritte (z yakın) araç var mı */
  const serit=(z,x0,x1,ben)=>!ARAC.some(b=>b!==ben&&(Math.abs(b.z-z)<.55||z===ZB&&b.durum==="gidiyor")&&b.x+b.L/2>x0&&b.x-b.L/2<x1);
  const dogumBos=bati=>serit(bati?ZB:ZD,bati?X1-3.2:X0-1,bati?X1+1:X0+3.2,null);

  /* düz geçen araç */
  function gecen(tip){ const bati=R()<.5; if(!dogumBos(bati)) return null; const a=yeni(tip,{x:bati?X1:X0,z:bati?ZB:ZD,y:bati?Math.PI:0}); a.v=oz[tip].v*.8; a.k=.82+R()*.3; kos(a,bati?[[X1,ZB],[X0,ZB]]:[[X0,ZD],[X1,ZD]],{son:()=>sil(a)}); return a; }

  /* otoparka gelen araç: batı şeridinden sağa, doğu şeridinden karşıya bakarak sola döner */
  function otopark(tip,yolcu){ const y=YER.filter(q=>!q.kim); if(!OP||!y.length||ARAC.filter(b=>b.yer&&b.durum==="geliyor").length>=2) return null; if(IC&&(ORTA||ARAC.some(b=>b.yer&&b.durum!=="park"))) return null;   /* iç yol tek araçlık: caddede kuyruk olmasın */ const bati=R()<.6; if(!dogumBos(bati)) return null; const st=y[0], a=yeni(tip,{x:bati?X1:X0,z:bati?ZB:ZD,y:bati?Math.PI:0,yolcu,durum:"geliyor"}); st.kim=a; a.yer=st; a.v=oz[tip].v*.8; a.k=.9+R()*.15;
    const P=[bati?[X1,ZB]:[X0,ZD],[xG,bati?ZB:ZD,1.0]].concat(IC? [[xG,D-.4,.3]].concat(IC.yol.map(q=>[q[0],q[1],.45])) : [[xG,zO,.7]],[[st.x,zO,.62],[st.x,st.z]]);
    kos(a,P,{son:()=>{ a.durum="park"; a.v=0; if(ORTA===a) ORTA=null; OLAY.push({tur:"indi",a,x:st.x,z:st.z,ust:st.ust}); }}); const U=a.Y, sBar=sNokta(U,xG,D+.95), sDon=bati?sX(U,xG+2.4):sX(U,xG-2.2);
    a.kural=IC? [{s:sX(U,xG+(bati?3.7:-1.35)),yakin:.7,ok:()=>{ if(ORTA&&ORTA!==a) return false; ORTA=a; return true; }}] : [{s:sX(U,xG+(bati?1.9:-1.35)),ok:()=>girisBos(a)},{s:sBar,yakin:.45,ok:()=>{ if(ORTA&&ORTA!==a) return false; ORTA=a; a.barIs="g"; return BAR.g>.9; }}]; if(!bati) a.kural.splice(1,0,{s:sX(U,xG-1.35),ok:()=>serit(ZB,xG-1.6,xG+(a.sab>8?2.6:7),a)?gir(a,xG+2.8,()=>a.z<D+3.3):rica(a,xG+2.8,8)}); a.sinS=sDon; a.sin=bati?1:-1; a.yavas=[[sDon,1.15]]; return a; }
  /* giriş yolunda bir araçlık yer var mı: yoksa caddede beklenir, karşı şeridin ortasında kalınmaz */
  function girisBos(a){ const q=ARAC.filter(b=>b!==a&&b.yer&&b.durum==="geliyor"&&b.z<D+3.4&&b.z>D-.6); return !q.length||q.length===1&&q[0].z<D+1.3; }
  /* yol üzerinde, verilen x'e ilk varılan uzaklık */
  function sX(U,x){ for(let i=1;i<U.N.length;i++){ const a=U.N[i-1][0], b=U.N[i][0]; if((a<=x&&b>=x)||(a>=x&&b<=x)) return U.L[i-1]+Math.abs(x-a); } return U.uz; }
  function sNokta(U,x,z){ let en=0, e=1e9; U.N.forEach((q,i)=>{ const u=Math.hypot(q[0]-x,q[1]-z); if(u<e){ e=u; en=U.L[i]; } }); /* parça içinde daha yakın nokta */ for(let i=1;i<U.N.length;i++){ const a=U.N[i-1],b=U.N[i],ux=b[0]-a[0],uz=b[1]-a[1],l=ux*ux+uz*uz; if(!l) continue; const t=kis(((x-a[0])*ux+(z-a[1])*uz)/l,0,1), d=Math.hypot(a[0]+ux*t-x,a[1]+uz*t-z); if(d<e-1e-6){ e=d; en=U.L[i-1]+Math.sqrt(l)*t; } } return en; }

  /* park yerinden çıkış: önce geri, sonra orta yoldan bariyere, sağa dönüp caddeye */
  function cik(a){ if(a.durum!=="park") return; a.durum="cikacak"; }
  function cikBasla(a){ if(ORTA||IC&&ARAC.some(b=>b.yer&&b.durum==="geliyor")) return; ORTA=a; const st=a.yer; a.durum="geri"; const yn=IC?IC.yan:-1, xb=yn<0? Math.min(OP.x+4.42,st.x+.95) : Math.max(OP.x+.58,st.x-.95);
    kos(a,[[st.x,st.z],[st.x,zO,.5],[xb,zO]],{geri:true,v:.75,son:()=>{ st.kim=null; a.yer=null; a.durum="cikiyor"; const P=[[a.x,a.z]].concat(IC? IC.yol.slice().reverse().map(q=>[q[0],q[1],.45]).concat([[xC,D-.4,.3]]) : [[xC,zO,.62]],[[xC,ZB,.85],[X0,ZB]]); kos(a,P,{son:()=>sil(a)}); const U=a.Y; a.sin=1; a.sinS=0; a.sinB=sX(U,xC-1.6);
        a.yavas=[[0,1.1]]; a.hizli=sX(U,xC-1.2); a.kural=(IC?[]:[{s:sNokta(U,xC,OP.y+3.05),ok:()=>{ a.barIs="c"; return BAR.c>.9; }}]).concat([{s:sNokta(U,xC,D+2.35),ok:()=>{ if(ORTA===a&&!IC) ORTA=null; return serit(ZB,xC-1.5,xC+(a.sab>7?2.4:7),a)?gir(a,xC+2.6,()=>a.x<xC-1.1):rica(a,xC+2.6,7); }}]); a.icCik=!!IC; }}); }

  /* taksi ve minibüs: kaldırıma yanaşır, yolcu iner ya da biner, kalkar */
  function duran(tip,yolcu,sure){ const yer=tip==="minibus"?"minibus":"taksi"; if(dolu[yer]||!dogumBos(true)) return null; const q=DUR[yer], a=yeni(tip,{x:X1,z:ZB,y:Math.PI,yolcu,durum:"geliyor"}); dolu[yer]=a; a.v=oz[tip].v*.8; a.k=1;
    kos(a,[[X1,ZB],[q.x+2.6,ZB,.8],[q.x+.9,q.z,.6],[q.x,q.z]],{son:()=>{ a.durum="durdu"; a.v=0; a.bek=sure||4.5; OLAY.push({tur:"indi",a,x:q.x,z:q.z-.42}); }}); a.sinS=sX(a.Y,q.x+4); a.sin=1; a.yavas=[[sX(a.Y,q.x+3.4),1.3]]; return a; }
  function kalk(a){ const yer=a.tip==="minibus"?"minibus":"taksi", q=DUR[yer]; if(!serit(ZB,q.x-3.2,q.x+(a.sab>5?2.8:7),a)){ rica(a,q.x+3,5); return; } gir(a,q.x+3,()=>a.x<q.x-2.4); a.sab=0; dolu[yer]=null; a.durum="gidiyor"; kos(a,[[a.x,a.z],[q.x-.9,q.z,.6],[q.x-2.6,ZB,.8],[X0,ZB]],{son:()=>sil(a)}); a.sin=-1; a.sinS=0; a.sinB=2.4; }

  /* ambulans: caddeden gelir, kabul kapısına yakın durur, istasyona girer; gidişte tersi. H.ambYol: [[x,z],...] kampüs içi yol */
  function ambulans(ic,o){ if(!dogumBos(true)) return null; const a=yeni("ambulans",{x:X1,z:ZB,y:Math.PI,siren:true,durum:"geliyor"}); a.v=2.6; a.k=1; const xk=H.ex; kos(a,[[X1,ZB],[xk,ZB,1.0],[xk,D-.2]].concat(ic.map(p=>[p[0],p[1],.45])),{son:()=>{ a.durum="durdu"; a.v=0; a.bek=1e9; if(o&&o.vardi) o.vardi(a); }}); a.yavas=[[sX(a.Y,xk+2.2),1.5]]; return a; }

  function parkEt(tip,yolcu){ const y=YER.filter(q=>!q.kim); if(!y.length) return null; const st=y[0], a=yeni(tip,{x:st.x,z:st.z,y:st.ust?Math.PI/2:-Math.PI/2,yolcu,durum:"park"}); st.kim=a; a.yer=st; return a; }
  function ambCik(){ const a=yeni("ambulans",{x:H.ex,z:D+.4,y:-Math.PI/2,durum:"cikiyor"}); kos(a,[[H.ex,D+.4],[H.ex,ZB,1.0],[X0,ZB]],{son:()=>sil(a)}); a.sin=1; a.sinS=0; a.sinB=4; a.kural=[{s:sNokta(a.Y,H.ex,D+2.3),ok:()=>serit(ZB,H.ex-1.5,H.ex+(a.sab>4?2.4:7),a)?gir(a,H.ex+2.6,()=>a.x<H.ex-1.1):rica(a,H.ex+2.6,4)}]; return a; }
  function adim(dt){ saat+=dt; let g=0, c=0; const RC=RICA.splice(0); for(const a of ARAC) if(a.kes){ if(a.kes.bitti()) a.kes=null; else RC.push({x:a.kes.x,a}); }
    for(let n=0;n<ARAC.length;n++){ const a=ARAC[n]; a.dt=dt;
      if(a.durum==="park"){ a.fren=false; a.sinyal=0; continue; }
      if(a.durum==="cikacak"){ a.sinyal=0; cikBasla(a); continue; }
      if(a.durum==="durdu"){ a.bek-=dt; a.sinyal=2; if(a.bek<=0) kalk(a); if(a.durum==="durdu") continue; }
      const Y=a.Y; if(!Y) continue; let hd=(a.vm||oz[a.tip].v*(a.k||1));
      if(a.yavas) for(const [s,v] of a.yavas) if(a.s>s-1.6&&!(a.hizli!=null&&a.s>a.hizli)) hd=Math.min(hd,v+Math.max(0,s-a.s)*.9);
      const kal=Y.uz-a.s; let bos=1e9;                                              // önümde güvenle gidebileceğim uzaklık
      if(a.durum==="geliyor") bos=Math.min(bos,kal+.02);
      for(const k of a.kural){ if(k.gec||a.s>k.s+.05) continue; const u=k.s-a.s; if(u<(k.yakin||2.2)&&k.ok()){ if(u<.5){ k.gec=true; a.sab=0; } continue; } bos=Math.min(bos,u); break; }
      if(RC.length&&Math.abs(a.z-ZB)<.3&&Math.abs(Math.abs(a.y)-Math.PI)<.4) for(const r of RC) if(r.a!==a){ const u=a.x-a.L/2-r.x; if(u>-.05&&u<9) bos=Math.min(bos,Math.max(0,u)); }
      /* yol boyunca ileriye bak: gövdem hangi araca değerdi? */
      const bak=a.L/2+Math.max(1.5,a.v*a.v/4.2+.9); for(let u=a.L/2+.12;u<bak&&u-a.L/2-.24<bos;u+=.24){ if(a.s+u>Y.uz+a.L/2) break; const p=yolda(Y,a.s+u,_p); let ex=p.x, ez=p.z; if(a.s+u>Y.uz){ const f=a.s+u-Y.uz; ex+=Math.cos(p.y)*f; ez-=Math.sin(p.y)*f; } ez+=a.kacZ||0; let vur=false;
        for(let m=0;m<ARAC.length;m++){ const b=ARAC[m]; if(b===a||a===ORTA&&(b.durum==="park"||b.durum==="cikacak")) continue; const dx=ex-b.x, dz=ez-b.z; if(dx*dx+dz*dz>4) continue; const c=Math.cos(b.y), s=-Math.sin(b.y); if(Math.abs(dx*c+dz*s)<b.L/2+a.W*.42&&Math.abs(-dx*s+dz*c)<b.W/2+a.W/2+.05){ vur=true; break; } }
        if(vur){ bos=Math.min(bos,Math.max(0,u-a.L/2-.24)); break; } }
      const yon=a.geri?a.y+Math.PI:a.y; void yon;
      /* ambulansa yol ver: arkadan ya da karşıdan yaklaşırken sağa yanaşıp yavaşla */
      a.kac=0; if(!a.siren&&a.durum==="cadde") for(let m=0;m<ARAC.length;m++){ const b=ARAC[m]; if(b.siren&&b.z>D+2&&Math.abs(b.x-a.x)<7){ if(Math.cos(a.y)>0) hd=Math.min(hd,.9); a.kac=.2; } }
      const vh=Math.min(hd,Math.sqrt(Math.max(0,2*FREN*.62*Math.max(0,bos)))), eski=a.v; a.v= a.v<vh? Math.min(vh,a.v+IV*dt) : Math.max(vh,a.v-FREN*1.25*dt); if(bos<.02&&a.v<.25) a.v=0; a.fren=a.v<eski-.004||a.v<.04;
      a.s=Math.min(Y.uz,a.s+a.v*dt); const o=yolda(Y,a.s,a._o); a.x=o.x; const kz=a.kacZ=(a.kacZ||0)+((a.kac||0)*(a.y>1||a.y<-1?-1:1)-(a.kacZ||0))*Math.min(1,dt*2.5); a.z=o.z+kz; const hy=a.geri?o.y+Math.PI:o.y; a.y=aci(a.y+aci(hy-a.y)*Math.min(1,dt*(a.geri?6:11)));
      a.sinyal=a.sin&&a.s>=a.sinS&&(a.sinB==null||a.s<a.sinB)? a.sin : 0; if(a.barIs==="g"&&a.z>(OP?OP.y+2.7:0)) g=1; if(a.barIs==="c"&&a.z<D+1.5&&a.durum==="cikiyor") c=1; if(a.icCik&&ORTA===a&&a.z>D+3.6) ORTA=null;
      if(a.s>=Y.uz-1e-4&&a.son){ const f=a.son; a.son=null; f(); } }
    BAR.g=kis(BAR.g+(g?1:-1)*dt*1.5,0,1); BAR.c=kis(BAR.c+(c?1:-1)*dt*1.5,0,1); }
  return {ARAC,YER,BAR,OLAY,DUR,adim,gecen,otopark,parkEt,cik,duran,ambulans,ambCik,serit,sil,ZB,ZD,X0,X1,xG,xC,zO,get orta(){ return ORTA; },bosYer:()=>YER.filter(q=>!q.kim).length,saat:()=>saat};
}
/* ------------------------------------------------------------------ */
/* MODELLER: her araç tek ağ (Kalem); burun +x, taban y=0               */
/* ------------------------------------------------------------------ */
const RENK=["#e5484d","#2f80d8","#f3f5f6","#2fa37c","#8a63c9","#f2944a","#2b3b47","#4db6c9","#d9a441"], CAM="#26485a", LAST="#1d2429";
function tekerler(K,L,W,r,dx){ [[dx,1],[dx,-1],[-dx,1],[-dx,-1]].forEach(([x,s])=>{ K.sil(LAST,r,.1,x,r-.05,s*(W/2-.03),[Math.PI/2,0,0],{pur:.9}); K.sil("#d5dde2",r*.52,.112,x,r-.056,s*(W/2-.028),[Math.PI/2,0,0],{pur:.35,met:.4}); }); }
function isiklar(K,L,W,y,gece){ [-1,1].forEach(s=>{ K.kutu("#fff6d8",.045,.08,.13,L/2-.004,y,s*(W/2-.12),null,{isi:["#ffe9a8",gece?3.2:.5]}); K.kutu("#d7263d",.036,.07,.11,-L/2+.004,y+.01,s*(W/2-.1),null,{isi:["#ff2a3a",gece?1.6:.25]}); }); }
function arac(GX,tip,renk,gece){ const K=new GX.Kalem(false), Q=TIP[tip], L=Q.L, W=Q.W, cm={pur:.12,met:.35};
  if(tip==="minibus"){ K.yumusak("#fff6e0",L,.74,W,0,.13,0,null,{yari:.12,pur:.45}); K.yumusak(renk,L+.012,.2,W+.012,0,.15,0,null,{yari:.08,pur:.45}); K.yumusak(CAM,L*.8,.27,W+.02,-.06,.48,0,null,{yari:.05,pur:.12,met:.35}); K.yumusak(CAM,.1,.3,W*.86,L/2-.045,.46,0,[0,0,.12],{yari:.04,pur:.12,met:.35});
    for(let i=0;i<4;i++) K.kutu("#fff6e0",.045,.28,W+.03,-L*.32+i*L*.21,.475,0); K.yumusak("#ffffff",L*.7,.05,W*.7,-.05,.865,0,null,{yari:.02}); K.yumusak("#1f7fb8",.34,.11,.42,L*.26,.9,0,null,{yari:.03}); tekerler(K,L,W,.15,L/2-.34); isiklar(K,L,W,.26,gece); }
  else if(tip==="kamyonet"){ K.yumusak("#ffffff",L*.62,.66,W,-L*.18,.17,0,null,{yari:.05,pur:.5}); K.kutu(renk,L*.622,.1,W+.012,-L*.18,.3,0); K.yumusak(renk,L*.36,.5,W*.96,L*.31,.13,0,null,{yari:.1,pur:.4}); K.yumusak(CAM,L*.2,.22,W*.98,L*.335,.4,0,null,{yari:.05,pur:.12,met:.35}); K.yumusak(CAM,.07,.22,W*.8,L/2-.045,.4,0,[0,0,.22],{yari:.03,pur:.12,met:.35});
    [-1,1].forEach(s=>K.kure("#7fd0e6",.13,.13,.01,-L*.2,.6,s*(W/2+.004))); tekerler(K,L,W,.145,L/2-.3); isiklar(K,L,W,.24,gece); }
  else if(tip==="ambulans"){ K.yumusak("#fdfefe",L*.68,.64,W,-L*.14,.15,0,null,{yari:.07,pur:.4}); K.yumusak("#fdfefe",L*.42,.32,W*.97,L*.28,.14,0,null,{yari:.1,pur:.4}); K.kutu("#e0313f",L*.99,.09,W+.014,0,.34,0); K.yumusak(CAM,.1,.31,W*.84,L*.185,.44,0,[0,0,.34],{yari:.04,pur:.12,met:.35}); K.yumusak(CAM,L*.15,.19,W*1.004,L*.07,.5,0,null,{yari:.04,pur:.12,met:.35});
    [-1,1].forEach(s=>{ K.kutu("#e0313f",.22,.07,.012,-L*.18,.6,s*(W/2+.003)); K.kutu("#e0313f",.07,.22,.012,-L*.18,.525,s*(W/2+.003)); }); K.kutu("#eef2f4",.17,.05,W*.72,L*.05,.785,0); tekerler(K,L,W,.145,L/2-.3); isiklar(K,L,W,.24,gece); }
  else { const suv=tip==="suv", h=suv?.31:.25, tk=tip==="taksi", R=tk?"#ffc52e":renk, kb=tip==="kucuk"?.6:.54; K.yumusak(R,L,h,W,0,.12,0,null,{yari:.1,pur:.35,met:.12}); K.yumusak(R,L*.96,.1,W*1.012,0,.13,0,null,{yari:.045,pur:.5});
    K.yumusak(CAM,L*kb,.25,W*.9,-L*.05,.1+h,0,null,{yari:.09,pur:.1,met:.35}); K.yumusak(R,L*kb*.8,.07,W*.84,-L*.06,.1+h+.21,0,null,{yari:.03,pur:.35,met:.12}); [-1,1].forEach(s=>{ K.kutu(R,.035,.22,.03,-L*.05,.12+h,s*W*.44); K.kutu(R,.06,.05,.05,L*.2,.14+h,s*(W/2+.015)); });
    K.kutu("#e9edf0",.024,.07,.2,L/2+.002,.19,0); if(suv) [-1,1].forEach(s=>K.kutu("#c9d1d6",L*.42,.02,.02,-L*.06,.1+h+.29,s*W*.34)); if(tk){ K.yumusak("#fff7d9",.16,.09,.26,-L*.05,.1+h+.27,0,null,{yari:.025,isi:["#ffe27a",gece?2.4:.4]}); for(let i=0;i<6;i++) [-1,1].forEach(s=>K.kutu(i%2?"#1d2429":"#fff7d9",L*.12,.05,.012,-L*.31+i*L*.124,.24,s*(W/2+.004))); }
    tekerler(K,L,W,.13,L/2-.24); isiklar(K,L,W,.25,gece); }
  return K.y.bitir(); }
/* sinyal ve fren lambaları: bütün araçlar için tek örneklenmiş çizim */
function lambalar(T,GX,n){ const g=new T.BoxGeometry(.07,.07,.13), m=new T.MeshBasicMaterial({color:0xffffff}), I=new T.InstancedMesh(g,m,n); const c=new T.Color(1,1,1); for(let i=0;i<n;i++) I.setColorAt(i,c); I.count=0; I.frustumCulled=false; I.userData.dyn=true; I.castShadow=false; return I; }

/* ------------------------------------------------------------------ */
/* SAHNE                                                               */
/* C:{T,GX,CEV,scene,W,D,ent,op:null|{x,y,lv},ic,yaya:[tx,ty] (otoparktan kampüse çıkılan kutucuk),gece,mob,kad(),RM,onTick,saat,   */
/*    indir(w,{yol,giris,arac}), yazi(x,y,z,metin)}                     */
/* ------------------------------------------------------------------ */
function kur(C){
  const {T,GX,scene,W,D}=C, ex=C.ent.x+.5, gece=!!C.gece, OP=C.op, H=hesap({W,D,ex,op:OP?{x:OP.x,y:OP.y,sv:OP.lv}:null,ic:C.ic||null,uc:33.5}), R=Math.random;
  const MAL=GX.koseMalzeme(false), G=new Map(), BOS=new Map(), LAM=lambalar(T,GX,96), _m=new T.Matrix4(), _q=new T.Quaternion(), _e=new T.Euler(0,0,0,"YZX"), _p=new T.Vector3(), _s=new T.Vector3(1,1,1), KR=GX.lin("#ff2a2a"), TU=GX.lin("#ffa11f"), BY=GX.lin("#f4f8ff"), MV=GX.lin("#2f7bff"); LAM.userData.gez=true; scene.add(LAM);
  const geo=k=>{ let g=G.get(k); if(!g){ const [tip,r]=k.split("|"); g=arac(GX,tip,r,gece); G.set(k,g); } return g; };
  const renkSec=tip=>tip==="taksi"?"#ffc52e":tip==="minibus"?(R()<.5?"#2f80d8":"#2fa37c"):tip==="ambulans"?"#ffffff":RENK[Math.floor(R()*RENK.length)];
  /* ağ havuzu: aynı tip ve renkte boşta duran ağ yeniden kullanılır */
  const agVer=a=>{ if(a.ag) return a.ag; if(!a.renk) a.renk=renkSec(a.tip); const k=a.tip+"|"+a.renk, L=BOS.get(k); let m=L&&L.pop(); if(!m){ m=new T.Mesh(geo(k),MAL); m.userData.dyn=true; m.userData.gez=true; m.receiveShadow=true; m.rotation.order="YZX"; m.frustumCulled=true; scene.add(m); } m.castShadow=C.kad()>=2; m.visible=true; m.userData.k=k; a.ag=m; return m; };
  const agAl=a=>{ const m=a.ag; if(!m) return; a.ag=null; m.visible=false; const k=m.userData.k; if(!BOS.has(k)) BOS.set(k,[]); BOS.get(k).push(m); };
  /* gece farların yere vuran ışığı: tek örneklenmiş çizim */
  let FAR=null; if(gece){ const g=new T.PlaneGeometry(2.9,1.7); g.rotateX(-Math.PI/2); g.translate(1.45,0,0); FAR=new T.InstancedMesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,uniforms:{uC:{value:GX.lin("#ffdf9e")}},vertexShader:"varying vec2 q; void main(){ q=vec2(position.x/2.9,position.z/.85); gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }",
      fragmentShader:"varying vec2 q; uniform vec3 uC; void main(){ float g=.28+q.x*.72; float a=pow(max(0.,1.-q.x),1.5)*(1.-smoothstep(.2,1.,abs(q.y)/g))*smoothstep(0.,.06,q.x)*.5; gl_FragColor=vec4(uC*a,a);\n#include <encodings_fragment>\n}"}),24); FAR.count=0; FAR.frustumCulled=false; FAR.renderOrder=3; FAR.userData.dyn=true; scene.add(FAR); }

  /* --- durağan parçalar: cepler, otopark, bariyer ayakları --- */
  const K=new GX.Kalem(!!(C.CEV&&C.CEV.kis)), ASF=gece?"#3f4a52":"#66737c", CIZ="#f4f1e6", SARI="#ffc52e", o0={kar:false};
  Object.values(H.DUR).forEach((q,i)=>{ K.kutu(ASF,4.6,.058,.62,q.x,0,D+2.86,null,o0); [-2.3,2.3].forEach(u=>K.kutu("#d9d4c6",.12,.085,.66,q.x+u,0,D+2.84,null,o0)); K.kutu("#d9d4c6",4.6,.085,.1,q.x,0,D+2.5,null,o0); for(let k=0;k<6;k++) K.kutu(i?CIZ:SARI,.42,.06,.06,q.x-1.9+k*.76,0,D+3.12,null,o0); });
  const KOL=[]; let SAYI=null;
  if(OP){ const x=OP.x, y=OP.y, sv=OP.lv, ic=!!C.ic; K.kutu(ASF,4.96,.09,3.96,x+2.5,0,y+2,null,o0); H.YER.length;
    const yer=[[3.35,.8],[2.45,.8],[2.5,3.2],[1.55,.8],[3.4,3.2],[1.6,3.2],[.65,.8],[4.25,.8]], n=H.YER.length;
    yer.forEach(([u,v],i)=>{ const ust=v<2, acik=i<n; [-.43,.43].forEach(q=>K.kutu(acik?CIZ:"#8b979f",.045,.096,1.12,x+u+q,0,y+v,null,o0)); K.kutu(acik?CIZ:"#8b979f",.9,.096,.045,x+u,0,y+(ust?.25:3.75),null,o0); if(acik) K.yumusak("#e9edf0",.56,.09,.11,x+u,.08,y+(ust?.34:3.66),null,{yari:.03}); else K.koni("#f2944a",.1,.26,x+u,.09,y+v,null,o0); });
    [[3.9,-1],[2.5,-1],[1.1,-1]].forEach(([u,s])=>{ K.kutu(CIZ,.44,.096,.06,x+u,0,y+2,null,o0); [-1,1].forEach(w=>K.kutu(CIZ,.2,.096,.05,x+u-.16,0,y+2+w*.07,[0,w*.7,0],o0)); });
    // çit yerine alçak çiçekli bordür (kuzey)
    K.yumusak("#e7dcc4",4.96,.2,.16,x+2.5,.05,y+.02,null,{yari:.05}); for(let k=0;k<11;k++) K.kure(k%3?"#4fae6b":"#e76f8c",.16,.13,.1,x+.25+k*.45,.28,y+.02,{ruz:.1});
    if(!ic){ [H.xG,H.xC].forEach((q,i)=>{ K.kutu(ASF,.96,.062,D+3.2-(y+3.9),q,0,(D+3.2+y+3.9)/2,null,o0); [-.5,.5].forEach(u=>K.kutu("#d9d4c6",.07,.1,D+2.4-(y+3.98),q+u,0,(D+2.4+y+3.98)/2,null,o0)); K.kutu(CIZ,.8,.066,.09,q,0,i?D+2.95:D+2.6,null,o0);
        const px=q+(i?-.6:.6); K.yumusak("#f3f5f6",.2,.78,.2,px,.05,y+3.62,null,{yari:.04}); K.kutu(i?"#e5484d":"#2fa37c",.205,.12,.205,px,.66,y+3.62); KOL.push({px,z:y+3.62,yon:i?1:-1,k:i?"c":"g"}); });
      // görevli kulübesi ve P levhası
      K.yumusak("#fdf8ee",.8,.95,.62,x+2.5,.09,y+4.02,null,{yari:.06}); K.yumusak(gece?"#ffcf72":"#9fd4e6",.62,.36,.64,x+2.5,.5,y+4.02,null,{yari:.03,pur:.15,isi:gece?["#ffb84d",1.2]:null}); K.yumusak("#1f7fb8",.98,.1,.8,x+2.5,1.03,y+4.02,null,{yari:.035}); }
    K.sil("#8fa1ac",.045,2.0,x+4.86,.05,y+.3); K.yumusak("#1f7fb8",.62,.62,.09,x+4.86,1.7,y+.3,null,{yari:.05,isi:gece?["#2f9be0",.7]:null}); K.kutu("#ffffff",.09,.36,.02,x+4.76,1.82,y+.36); K.halka("#ffffff",.1,.034,x+4.87,2.07,y+.36);
    if(sv>=2){ [.2,2.45,4.7].forEach(u=>[.12,1.3].forEach(v=>K.sil("#c9d3d9",.035,1.18,x+u,.05,y+v))); K.kutu("#dfe6ea",4.75,.05,1.45,x+2.45,1.2,y+.72,[.09,0,0]); for(let i=0;i<5;i++) K.kutu("#1f4b86",.86,.03,1.3,x+.6+i*.93,1.245,y+.72,[.09,0,0],{pur:.15,met:.45}); }
    if(sv>=3) [1.6,2.5,3.4].forEach(u=>{ K.yumusak("#fdfefe",.16,.62,.12,x+u-.44,.05,y+3.78,null,{yari:.03}); K.kutu("#57e39a",.08,.1,.02,x+u-.44,.5,y+3.715,null,{isi:["#3dff9a",gece?2:.9]}); }); }
  const M=K.bitir(); M.userData.dyn=true; M.castShadow=false; M.receiveShadow=true; M.name="trafik zemini"; scene.add(M);
  /* bariyer kolları */
  if(KOL.length){ const Q=new GX.Kalem(false); Q.kutu("#ffffff",1.0,.055,.055,.5,-.027,0); for(let i=0;i<3;i++) Q.kutu("#e5484d",.15,.057,.057,.24+i*.29,-.0285,0); const g=Q.y.bitir(); KOL.forEach(k=>{ const m=new T.Mesh(g,MAL); m.position.set(k.px,.78,k.z); m.rotation.order="YZX"; m.rotation.y=k.yon>0?0:Math.PI; m.userData.dyn=true; m.userData.gez=true; scene.add(m); k.m=m; }); }

  /* --- akış --- */
  const N=()=>C.kad()<1? 5 : C.mob? 6 : 7; let tG=1+R()*2, tT=8; const TIPLER=["kucuk","sedan","suv","sedan","kucuk","kamyonet","taksi","suv"]; const gecSaat=()=>{ const s=C.saat?C.saat():new Date().getHours(); return s<7||s>=23? .65 : s>=8&&s<10||s>=17&&s<20? 1.25 : 1; };
  /* hasta araçla gelsin mi: oyun.js hasta doğuracağı an sorar; true ise hasta araçta, yanaşınca indir() çağrılır */
  function iste(w){ if(C.RM||!w) return false; const u=R(); let a=null; if(OP&&u<.56) a=H.otopark(["kucuk","sedan","suv"][Math.floor(R()*3)],w); if(!a&&u<.8) a=H.duran(R()<.62?"taksi":"minibus",w,3.6); if(!a) return false; w.yolda=true; w.arac=null; return true; }
  const kapiYan=a=>a.yer&&a.yer.x>OP.x+3.9? -.44 : .44;
  const yurume=a=>{ const E=C.yaya, u=a.yer.x+kapiYan(a), k=a.yer.ust?-.5:.5, zO=H.zO, bx=E[0]<OP.x?OP.x+.1:E[0]>=OP.x+5?OP.x+4.9:E[0]+.5; return E[1]>=OP.y&&E[1]<OP.y+4? [[u,a.yer.z],[u,zO+k],[bx,zO+k],[E[0]+.5,E[1]+.5]] : [[u,a.yer.z],[u,zO+k],[E[0]+.5,zO+k],[E[0]+.5,E[1]+.5]]; };
  function olay(o){ const a=o.a, w=a.yolcu; if(!w) return; if(a.yer){ w.yolda=false; w.arac=a; C.indir(w,{yol:yurume(a),giris:C.yaya,arac:a}); } else { a.yolcu=null; w.yolda=false; C.indir(w,{yol:[[a.x-.1,D+2.62],[a.x-.1,D+2.2],[ex,D+2.2],[ex,D+.5]],giris:[C.ent.x,D]}); } }
  /* arabasıyla gelen hasta işini bitirince: arabaya dönüş yolu */
  function donus(w){ const a=w.arac; if(!a||!a.yer||a.durum!=="park") return null; return {kapi:C.yaya,path:yurume(a).slice(0,-1).reverse(),bitti:()=>{ w.arac=null; a.yolcu=null; H.cik(a); }}; }
  function basla(L){ (L||[]).slice(0,Math.max(1,H.YER.length-2)).forEach(w=>{ const a=H.parkEt(["sedan","kucuk","suv"][Math.floor(R()*3)],w); if(a&&w) w.arac=a; }); const n=N(); for(let i=0;i<n-1;i++){ const a=H.gecen(TIPLER[Math.floor(R()*TIPLER.length)]); if(a){ a.s=(i+.5)/n*a.Y.uz*.94; const q=yolda(a.Y,a.s,a._o); a.x=q.x; a.z=q.z; } } }
  let nL=0; const lamba=(a,u,v,y,c,s)=>{ if(nL>=96) return; const cs=Math.cos(a.y), sn=Math.sin(a.y); _p.set(a.x+u*cs+v*sn,y,a.z-u*sn+v*cs); _e.set(0,a.y,0); _s.set(s||1,s||1,s||1); _m.compose(_p,_q.setFromEuler(_e),_s); LAM.setMatrixAt(nL,_m); LAM.setColorAt(nL,c); nL++; };
  let t=0; const kare=dt=>{ if(dt>.2) dt=.2; t+=dt;
    if(!C.RM){ tG-=dt; if(tG<=0){ tG=(2.4+R()*4)/gecSaat(); if(H.ARAC.filter(a=>a.durum==="cadde").length<N()*gecSaat()) H.gecen(TIPLER[Math.floor(R()*TIPLER.length)]); }
      tT-=dt; if(tT<=0){ tT=22+R()*26; if(R()<.7) H.duran(R()<.5?"minibus":"taksi",null,3.2); }
      H.ARAC.forEach(a=>{ if(a.durum==="park"&&a.yolcu){ const w=a.yolcu; if(!w.active&&!w.yolda||w.arac!==a){ a.sahipsiz=(a.sahipsiz||0)+dt; if(a.sahipsiz>5){ a.yolcu=null; H.cik(a); } } else a.sahipsiz=0; } });
      if(dt>.1){ H.adim(dt/2); H.adim(dt/2); } else H.adim(dt); while(H.OLAY.length) olay(H.OLAY.shift()); }
    nL=0; let nF=0; const yan=Math.floor(t*2.6)%2===0, sr=C.az?0:Math.floor(t*7)%2;
    for(const a of H.ARAC){ const m=agVer(a), iv=(a.v-(a._v||0))/Math.max(.001,dt); a._v=a.v; a.egim=(a.egim||0)+(kis(iv*.012,-.05,.05)-(a.egim||0))*Math.min(1,dt*7); a.yat=(a.yat||0)+(kis(aci(a.y-(a._y==null?a.y:a._y))/Math.max(.001,dt)*a.v*.028,-.06,.06)-(a.yat||0))*Math.min(1,dt*6); a._y=a.y;
      m.position.set(a.x,(a.z<D+3.05&&a.z>D-6?.06:.045)+(a.v>.1?Math.abs(Math.sin(t*13+a.no))*.006:0),a.z); m.rotation.set(-a.yat,a.y,a.egim);
      const L2=a.L/2+.012, W2=a.W/2-.1; if(a.durum!=="park"){ if(a.fren) [-1,1].forEach(s=>lamba(a,-L2,s*W2,.3,KR)); if(a.geri) [-1,1].forEach(s=>lamba(a,-L2,s*(W2-.1),.24,BY,.7)); if(a.sinyal&&yan) [-1,1].forEach(s=>{ if(a.sinyal===2||a.sinyal===s) [-L2,L2].forEach(u=>lamba(a,u,s*(a.W/2-.02),.24,TU,.8)); }); }
      if(a.siren) [-1,1].forEach((s,i)=>lamba(a,a.L*.05,s*.16,.9,(sr+i)%2?MV:KR,1.35)); if(FAR&&nF<24&&a.durum!=="park"&&a.durum!=="cikacak"){ _p.set(a.x+Math.cos(a.y)*a.L/2,.075,a.z-Math.sin(a.y)*a.L/2); _e.set(0,a.y,0); _s.set(1,1,1); FAR.setMatrixAt(nF++,_m.compose(_p,_q.setFromEuler(_e),_s)); } }
    LAM.count=nL; LAM.instanceMatrix.needsUpdate=true; if(LAM.instanceColor) LAM.instanceColor.needsUpdate=true; if(FAR){ FAR.count=nF; FAR.instanceMatrix.needsUpdate=true; }
    KOL.forEach(k=>{ k.m.rotation.z=1.32*H.BAR[k.k]*H.BAR[k.k]*(3-2*H.BAR[k.k]); }); };
  const sil0=H.sil; H.ARAC.forEach(()=>{}); const temiz=()=>{ scene.children.length; }; void sil0; void temiz;
  /* kaldırılan aracın ağı havuza döner */
  const once=H.ARAC.splice.bind(H.ARAC); H.ARAC.splice=function(i,n){ const c=once(i,n); c.forEach(agAl); return c; };
  C.onTick(kare);
  return {H,iste,donus,basla,kare,ambulans:H.ambulans,ambCik:H.ambCik,duraklar:H.DUR,acikliklar:OP&&!C.ic?[H.xC,H.xG]:[],say:()=>({arac:H.ARAC.length,park:H.YER.filter(q=>q.kim).length,yer:H.YER.length,durum:H.ARAC.map(a=>a.tip+":"+a.durum)})};
}

const DISA={surum:1,hesap,yolKur,yolda,TIP,arac,RENK,kur};
if(typeof window!=="undefined") window.TEPSI_TRAFIK=DISA; if(typeof module!=="undefined"&&module.exports) module.exports=DISA;
})();
