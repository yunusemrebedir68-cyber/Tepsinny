/* TEPSİ · oda içleri: ortak iskelet.
   Her oda kendi duvarını, zeminini, tezgâhını, cihaz modellerini ve hareketli işini TEPSI_ODA.tanim(id,{...}) ile verir.
   Tanımı olmayan ya da hata veren oda eski çizimle açılır. Sahne: js/oyun.js scene3D. Ayrıntı: calisma/tasarim/05-sozlesme-odalar.md */
(function(){ "use strict";
const TANIM={};
const uyar=(id,e)=>{ if(!uyar[id]){ uyar[id]=1; console.warn("oda",id,e); } };
function kur(A){
  const T=A.T, D={}, ODALAR={};
  const dene=(id,f,yedek)=>{ if(ODALAR[id]&&ODALAR[id].bozuk) return yedek; try{ return f(); }catch(e){ uyar(id,e); return yedek; } };
  const tan=id=>TANIM[id]||null;
  function bosalt(g){ while(g.children.length) g.remove(g.children[0]); g.traverse(()=>{}); }
  function at(g){ g.traverse(o=>{ if(o.isMesh&&(o.name==="birleşik"||o.userData.kendi)&&o.geometry) o.geometry.dispose(); }); if(g.parent) g.parent.remove(g); }
  /* sabit katman: kurulur, tek ağa toplanır. Eşya ya da seviye değişince yeniden kurulur */
  function katmanKur(O,K){
    if(K.g) at(K.g); const g=K.g=new T.Group(); g.name="oda:"+O.id+":"+K.ad; g.userData.dyn=true; g.userData.oda=O.id; g.position.set(O.r.x,.12,O.r.y); A.scene.add(g);
    try{ K.f(g); }catch(e){ uyar(O.id,e); }
    A.MERGE(g,true); g.visible=K.ad==="ana"?true:A.acik()===O.id; }
  const api={
    var:id=>!!tan(id),
    tezgah:id=>{ const t=tan(id); return t&&t.tezgah||null; },
    tezgahYap:(id,g,len)=>{ const t=tan(id); return !!(t&&t.tezgah&&t.tezgah.govde)&&dene(id,()=>{ t.tezgah.govde(g,len,A); return true; },false); },
    /* tezgâh kameranın önüne düşmesin: arka duvar kuzey ya da batı seçilir */
    arka:(r,eski)=>{ const t=tan(r.id); if(!t) return eski; if(t.arka){ const q=dene(r.id,()=>t.arka(r,eski),eski); if(q) return q; }
      if(eski!=="s"&&eski!=="e") return eski; const kapi=(r.doors&&r.doors.length?r.doors:r.door?[r.door]:[]).map(d=>d.side); return kapi.indexOf("n")<0?"n":kapi.indexOf("w")<0?"w":eski; },
    zemin:(r,c,W,H,secili)=>{ const t=tan(r.id); return !!(t&&t.zemin)&&dene(r.id,()=>{ c.save(); try{ t.zemin(c,W,H,{r,secili,shade:A.shade,gece:A.gece}); } finally{ c.restore(); c.globalAlpha=1; } return true; },false); },
    /* v: {g: duvarın yerel grubu (x duvar boyunca -n/2..n/2, y 0,12..2,6, +z odanın içine), n: uzunluk, yon:"n|s|e|w", r} */
    duvar:(r,v)=>{ const t=tan(r.id); return !!(t&&t.duvar)&&dene(r.id,()=>t.duvar(Object.assign(v,{r}),A)!==false,false); },
    /* cihazın kendi modeli: g 1x1 kutucuğun ortası, ön yüz +z. true dönerse eski model çizilmez */
    esya:(id,g,lv)=>{ const m=A.ISO_ITEM[id], t=m&&tan(m[0]), f=t&&t.esya&&t.esya[id]; if(!f) return false; const n0=g.children.length;
      return dene(m[0],()=>f(g,lv,A)!==false,false)||(g.children.slice(n0).forEach(o=>g.remove(o)),false); },
    /* büyük eşyanın yeri: tanim.yer(r,id,free,arka,A) {t:[x,y],rot} döndürür; null ise sıradaki kutucuk */
    yer:(r,id,free,arka)=>{ const t=tan(r.id); if(!t||!t.yer||!id) return null; const q=dene(r.id,()=>t.yer(r,id,free,arka,A),null); if(!q||!q.t) return null; const i=free.findIndex(f=>f[0]===q.t[0]&&f[1]===q.t[1]); if(i<0) return null;
      const k=free.splice(i,1)[0]; A.OCC.add(k[0]+","+k[1]); return {t:k,rot:q.rot==null?null:q.rot}; },
    ic:(r,v)=>{ const t=tan(r.id); if(!t||!t.ic) return; const O=ODALAR[r.id]={id:r.id,r,K:[],C:[],t0:0};
      const cx=Object.assign({},v,{ r, A,
        adet:id=>A.adet(id), seviye:id=>A.seviye(id), kapilar:r.doors||(r.door?[r.door]:[]),
        /* boş kutucuk al: tercih(t) puanı en yüksek olan; -50 ve altı istenmez. Dönen [x,y] dünya kutucuğu */
        al:f=>{ let bi=-1,bs=-1e9; v.free.forEach((q,i)=>{ const s=f?f(q,i):-i*.01; if(s>bs){ bs=s; bi=i; } }); if(bi<0||bs<=-50) return null; const q=v.free.splice(bi,1)[0]; A.OCC.add(q[0]+","+q[1]); return q; },
        yerel:q=>[q[0]+.5-r.x,q[1]+.5-r.y],
        duvarYonu:q=>{ const x=q[0]-r.x,y=q[1]-r.y; return y===0?0:x===0?Math.PI/2:y===r.d-1?Math.PI:x===r.w-1?-Math.PI/2:null; },
        katman:(ad,f)=>{ const K={ad,f,g:null}; O.K.push(K); katmanKur(O,K); return K; },
        /* hareketli parça: f(g) kare işlevi döndürür: (dt,t,is)=>{}. is={aktif,k,koltuk}. hep:true ise uzaktan da görünür (işlemez) */
        canli:(f,o)=>{ const g=new T.Group(); g.name="oda:"+r.id+":canli"; g.userData.dyn=true; g.userData.oda=r.id; g.position.set(r.x,.12,r.y); A.scene.add(g); let tik=null; try{ tik=f(g); }catch(e){ uyar(r.id,e); } g.visible=!!(o&&o.hep); const C={g,tik:typeof tik==="function"?tik:null,hep:!!(o&&o.hep)}; O.C.push(C); return g; },
        /* dokunma kutusu (yerel orta nokta). Oda kapalıysa dokunuş odayı açar */
        dokun:(x,z,w,h,d,fn)=>{ if(A.RO) return null; const m=new T.Mesh(A.GEO.box,A.saydam()); m.scale.set(w,h,d); m.position.set(r.x+x,.12+h/2,r.y+z); m.userData.keep=true; m.userData.oda=r.id; m.updateMatrixWorld(true); m.userData.courier=()=>{ if(A.acik()!==r.id){ A.odaSec(r.id); return; } try{ fn(); }catch(e){ uyar(r.id,e); } }; A.scene.add(m); A.pickable.push(m); return m; },
        kutla:(tur,x,y,z,k)=>A.kutla(tur,r.x+x,.12+y,r.y+z,k||1), ses:ad=>A.ses(ad) });
      dene(r.id,()=>t.ic(cx),null); },
    /* eşya ya da seviye sahne açıkken değişti */
    yenile:id=>{ const O=ODALAR[id]; if(O) O.K.forEach(K=>katmanKur(O,K)); },
    gruplar:id=>{ const O=ODALAR[id]; return O?O.K.map(K=>K.g).concat(O.C.map(C=>C.g)):[]; },
    ODALAR
  };
  /* odadaki işin durumu: koltukta tedavi ya da röntgende çekim */
  const IS={aktif:false,k:0,koltuk:null};
  const durum=id=>{ IS.aktif=false; IS.k=0; IS.koltuk=null; const L=A.istasyon(); for(let i=0;i<L.length;i++){ const s=L[i]; if(s.room!==id||!s.busy||s.busy.path||s.dur==null) continue; IS.aktif=true; IS.k=Math.min(1,s.t/s.dur); IS.koltuk=s; break; } return IS; };
  let golge=null;
  A.onTick((dt,now)=>{ if(dt>.1) dt=.1; const a=A.acik(), t=now/1000;
    for(const id in ODALAR){ const O=ODALAR[id], gor=A.icGorunur(id), yakin=a===id;
      for(let i=0;i<O.K.length;i++){ const K=O.K[i]; if(K.g) K.g.visible=gor&&(K.ad==="ana"||yakin); }
      for(let i=0;i<O.C.length;i++){ const C=O.C[i]; C.g.visible=gor&&(C.hep||yakin); if(!yakin||!C.tik) continue; if(A.RM&&C.bir) continue; C.bir=1; try{ C.tik(A.RM?0:dt,A.RM?0:t,durum(id)); }catch(e){ C.tik=null; uyar(id,e); } } }
    /* uzak kamerada oda içleri gölge çizmez (yerdeki yumuşak lekeler kalır) */
    const g=!(A.uzaklik()>34&&A.kad()<=1); if(g!==golge){ golge=g; A.icAglar().forEach(m=>{ if(m.userData.g0==null) m.userData.g0=m.castShadow; m.castShadow=g&&m.userData.g0; }); A.golge(); } });
  return api;
}
window.TEPSI_ODA={tanim:(id,o)=>{ TANIM[id]=o; },kur,TANIM};
})();
