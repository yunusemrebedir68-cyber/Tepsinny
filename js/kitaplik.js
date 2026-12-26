/* =====================================================================
   TEPSİ · KİTAPLIK
   Öğren sekmesinden açılan ekranlar: alet atlası, bilgi kartları, kart
   albümü; ayrıca kart bakışı, yeni kart açılışı ve küçük kart bildirimi.
   ---------------------------------------------------------------------
   Önek: kt. Görünüm css/kitaplik.css içindedir. Ekranlar bir kez kurulur,
   sonra yerinde güncellenir. Bir şey ters giderse oyunun eski ekranı açılır.
   ===================================================================== */
(function(){
"use strict";
const U=window.TEPSI_UI; if(!U) return;
const ik=U.ik, ikR=U.ikR, az=()=>U.az(), titres=k=>U.titres(k), an=()=>performance.now();
const dene=(f,y)=>{ try{ return f(); }catch(e){ return y; } }, clamp=(x,a,b)=>x<a?a:x>b?b:x;
let A=null, h=null, ekran=null;                       // ekran: açık olan kitaplık ekranının adı
const SES_YEDEK={yeniKart:"up",seviye:"up",tamam:"ok",coin:"coin"};
const cal=(ad,o)=>{ try{ const T=window.TEPSI_SES; if(T) T.cal(ad,o); else if(SES_YEDEK[ad]) U.ses(SES_YEDEK[ad]); }catch(e){} };

/* ------------------------------------------------------------------ */
/* BÖLÜMLER VE ORTAK PARÇALAR                                           */
/* ------------------------------------------------------------------ */
const KISA={s_steril:"Sterilizasyon",s_asistan:"Asistanlık",s_pedo:"Pedodonti",s_endo:"Endodonti",s_perio:"Periodontoloji",s_cer:"Cerrahi",s_protez:"Protez",s_restor:"Restoratif",s_pato:"Patoloji",s_orto:"Ortodonti"};
/* her bölümün üç tonu: canlı, koyu, yumuşak (dişlerin alet halkası renklerinden) */
const RENK={s_steril:["#F07BAE","#B43C75","#FFEEF5"],s_asistan:["#6F96AC","#3E6379","#EAF2F6"],s_pedo:["#8E5BD6","#5C34A3","#F2EBFC"],s_endo:["#35AFDC","#0D7299","#E6F6FC"],s_perio:["#F2AE1B","#8A5E00","#FFF4D8"],s_cer:["#EE5A4A","#B1291C","#FFEAE7"],s_protez:["#3F83EE","#1D57B8","#E8F0FE"],s_restor:["#30B06E","#157044","#E4F8ED"],s_pato:["#55639C","#2E3A6B","#ECEFFA"],s_orto:["#F8842B","#AD5005","#FFF0E2"]};
const TEA=["#12B5A0","#0B7468","#DDF5F0"];
let BOL=[]; const MB={}, BB={};                       // bölümler · modül→bölüm · kimlik→bölüm
function bolumKur(){
  BOL=A.SECTIONS.map(sc=>({id:sc.id,ad:KISA[sc.id]||sc.name,uzun:sc.name,mods:sc.mods,hc:sc.hc,renk:RENK[sc.id]||TEA,foto:[].concat(...sc.mods.map(m=>A.P.img.filter(x=>x.m===m)))}));
  BOL.forEach(b=>{ BB[b.id]=b; b.mods.forEach(m=>{ MB[m]=b; }); });
}
const bolum=x=>MB[x.m]||{ad:"",hc:"#12B5A0",renk:TEA,foto:[],mods:[]};
const renkler=b=>({"--kr":b.hc,"--k0":b.renk[0],"--k1":b.renk[1],"--k2":b.renk[2]});
const temizAd=t=>String(t||"").replace(/\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*\s*/gu,"").trim();
/* konu halkası: aletlerin sapındaki renkli halka */
const sap=()=>h("i",{class:"kt-sap","aria-hidden":"true"});

/* fotoğrafın kenarına bakar: beyaz zeminli alet mi, dolu bir kare mi? (sonuç saklanır) */
const KENAR=new Map(); let KT=null;
function kenar(x,im){
  let r=KENAR.get(x.id); if(r) return r; r={beyaz:true,renk:"#fff",oran:(im.naturalWidth||1)/(im.naturalHeight||1)};
  try{ if(!KT){ const c=document.createElement("canvas"); c.width=c.height=24; KT=c.getContext("2d",{willReadFrequently:true}); }
    KT.fillStyle="#fff"; KT.fillRect(0,0,24,24); KT.drawImage(im,0,0,24,24); const d=KT.getImageData(0,0,24,24).data; let n=0,b=0,R=0,G=0,B=0;
    for(let i=0;i<576;i++){ const s=i%24, y=(i/24)|0; if(s>0&&s<23&&y>0&&y<23) continue; const k=i*4; n++; if(d[k]>228&&d[k+1]>228&&d[k+2]>228) b++; else { R+=d[k]; G+=d[k+1]; B+=d[k+2]; } }
    if(b/n<.7){ const m=Math.max(1,n-b); r.beyaz=false; r.renk=`rgb(${Math.round(R/m)},${Math.round(G/m)},${Math.round(B/m)})`; } }catch(e){}
  KENAR.set(x.id,r); return r;
}
/* fotoğraf kutusu: yüklenince belirir. {sinif, alt, oran: kutunun en/boy oranı, sonra: kaynağı sonradan atayacak işlev, hazir(img)} */
function foto(x,o){
  o=o||{}; const i=new Image(), kap=h("span",{class:"kt-fk "+(o.sinif||"")},i); i.className="kt-f"; i.alt=o.alt||""; i.decoding="async"; i.draggable=false; let ok=false;
  const yk=()=>{ if(ok) return; ok=true; const k=kenar(x,i); if(!k.beyaz){ kap.classList.add("dolu"); kap.style.setProperty("--kt-bg",k.renk); if(o.oran){ const f=k.oran/o.oran; if(f>.6&&f<1.62) kap.classList.add("kirp"); } } kap.classList.add("yk"); o.hazir&&o.hazir(i,k); };
  i.addEventListener("load",yk); i.addEventListener("error",()=>kap.classList.add("yok")); kap._im=i;
  if(o.sonra){ i.dataset.s=x.src; o.sonra(i); } else { i.src=x.src; if(i.complete&&i.naturalWidth) yk(); }
  return kap;
}
/* Türkçe harfleri sadeleştirir: "Kürdan" ile "kurdan" aynı sonucu verir */
const HARF={"ı":"i","İ":"i","ş":"s","Ş":"s","ğ":"g","Ğ":"g","ü":"u","Ü":"u","ö":"o","Ö":"o","ç":"c","Ç":"c","â":"a","Â":"a","î":"i","û":"u"};
const duz=t=>String(t||"").replace(/[ıİşŞğĞüÜöÖçÇâÂîû]/g,c=>HARF[c]).toLowerCase().replace(/[^a-z0-9]+/g," ").trim();

/* ekranı açar: sekme Öğren kalır, alt menü görünür */
function ac(ad,kok,sonra){ A.sekme="ogren"; A.screen(kok); ekran=ad; const s=sonra&&sonra(); A.temizle(()=>{ if(ekran===ad) ekran=null; if(typeof s==="function") s(); }); }
const geriDugme=(ad,f)=>{ const b=U.yd("geri",ad||"Geri",f||(()=>U.ogren())); b.setAttribute("data-geri",""); return b; };
/* baş parmağın altındaki tek sarı düğme: aşağı kaydırınca çekilir, yukarı kaydırınca döner */
function altTus(o){
  const d=U.tb(Object.assign({renk:"sari",boy:"b"},o)), el=h("div",{class:"kt-tus"},d); let y0=scrollY, g=false;
  const f=()=>{ const y=Math.max(0,scrollY), f0=y-y0; if(Math.abs(f0)<10) return; const alt=y+innerHeight>=document.documentElement.scrollHeight-90, v=f0>0&&y>60&&!alt; y0=y; if(v!==g){ g=v; el.classList.toggle("in",v); } };
  addEventListener("scroll",f,{passive:true}); return {el,d,birak:()=>removeEventListener("scroll",f)};
}
const oyna=(b,el)=>{ const r=el.getBoundingClientRect(), mods=(b?b.mods:[].concat(...BOL.map(x=>x.mods))); const f=()=>A.start("gorsel",{mods}); if(U.daireGecis) U.daireGecis(r.left+r.width/2,r.top+r.height/2,f); else f(); };

/* ------------------------------------------------------------------ */
/* PENCERELİ IZGARA: yalnız ekrandaki satırlar belgede durur            */
/* ------------------------------------------------------------------ */
/* izgara({sutun:w=>n, ara, yuk:hücreGenişliği=>yükseklik, basYuk, baslik:g=>öğe, hucre:(x,sonra)=>öğe, ad})
   koy([{…,liste:[…]}]) içeriği değiştirir · bul(id) ekrandaki hücre · git(id) satırı ortalar · birak() */
function izgara(o){
  const el=h("div",{class:"kt-izg"+(o.sinif?" "+o.sinif:""),role:"group","aria-label":o.ad||"Fotoğraflar"}), ara=o.ara==null?10:o.ara;
  let S=[], W=0, gr=[], acik=new Map(), canli=new Map(), is=0, sonY=scrollY, sonT=0, kuy=[], kT=0, bitti=false;
  const doldur=()=>{ kT=0; const K=kuy; kuy=[]; K.forEach(i=>{ if((i._kap||i).isConnected&&!i.src) i.src=i.dataset.s; }); };
  const satir=(k,hizli)=>{ const s=S[k], ids=[]; const r=s.g? o.baslik(s.g) : h("div",{class:"kt-sr"}, s.k.map(x=>{ const c=o.hucre(x,hizli?i=>kuy.push(i):null); canli.set(x.id,c); ids.push(x.id); return c; })); r.style.transform=`translateY(${s.y}px)`; r._k=k; acik.set(k,{r,ids}); return r; };
  function ciz(){
    is=0; if(bitti||!S.length) return; const t=an(), y=scrollY, hiz=Math.abs(y-sonY)/Math.max(8,t-sonT), hizli=t-sonT<200&&hiz>3; sonY=y; sonT=t;
    const bas=-el.getBoundingClientRect().top-280, bit=bas+innerHeight+560; let a=0,b=S.length; while(a<b){ const m=(a+b)>>1; if(S[m].y+S[m].b<bas) a=m+1; else b=m; } let son=a; while(son<S.length&&S[son].y<=bit) son++;
    acik.forEach((v,k)=>{ if(k<a||k>=son){ v.r.remove(); v.ids.forEach(id=>canli.delete(id)); acik.delete(k); } });
    for(let k=a;k<son;k++) if(!acik.has(k)){ const r=satir(k,hizli); let ref=el.firstChild; while(ref&&ref._k<k) ref=ref.nextSibling; el.insertBefore(r,ref); }
    if(kuy.length){ clearTimeout(kT); kT=setTimeout(doldur,hizli?110:0); }
  }
  function kur(){
    W=el.clientWidth; if(!W||bitti) return; const n=o.sutun(W), cw=(W-ara*(n-1))/n, ch=Math.round(o.yuk(cw)); let y=0; S=[];
    gr.forEach(g=>{ if(!g.liste.length) return; if(g.baslik){ S.push({y,b:o.basYuk,g}); y+=o.basYuk; } for(let i=0;i<g.liste.length;i+=n){ S.push({y,b:ch,k:g.liste.slice(i,i+n)}); y+=ch+ara; } y+=o.grupAra||0; });
    el.style.height=y+"px"; el.style.setProperty("--kt-w",cw+"px"); el.style.setProperty("--kt-h",ch+"px"); el.style.setProperty("--kt-ara",ara+"px"); el.replaceChildren(); acik.clear(); canli.clear(); kuy=[]; ciz();
  }
  const kaydi=()=>{ if(!is) is=requestAnimationFrame(ciz); }, boyut=()=>{ if(el.clientWidth!==W) kur(); else kaydi(); };
  addEventListener("scroll",kaydi,{passive:true}); addEventListener("resize",boyut);
  return { el, koy(g){ gr=g; kur(); }, yenile:kur, bul:id=>canli.get(id)||null, birak(){ bitti=true; cancelAnimationFrame(is); clearTimeout(kT); removeEventListener("scroll",kaydi); removeEventListener("resize",boyut); },
    git(id){ const s=S.find(x=>x.k&&x.k.some(z=>z.id===id)); if(!s) return; const r=el.getBoundingClientRect(), u=r.top+s.y, ust=170, alt=innerHeight-130; if(u<ust||u+s.b>alt){ scrollTo(0,Math.max(0,scrollY+u-(ust+alt-s.b)/2)); ciz(); } },
    get durum(){ return {satir:S.length,acik:acik.size,hucre:canli.size}; } };
}

/* ------------------------------------------------------------------ */
/* ALET ATLASI                                                          */
/* ------------------------------------------------------------------ */
const AT={bol:null,ara:"",gizli:false,acilan:new Set()}; let DIZIN=null;
/* arama: bütün sözcükler geçmeli; adın başında geçen öne gelir */
function araBul(L,q){
  if(!DIZIN){ DIZIN=new Map(); A.P.img.forEach(x=>{ const b=bolum(x); DIZIN.set(x.id,[duz(x.a),duz([x.a,x.d,x.u,b.ad,b.uzun,(A.MOD[x.m]||{}).name].join(" "))]); }); }
  const K=q.split(" "), R=[]; L.forEach((x,i)=>{ const z=DIZIN.get(x.id); if(!z||!K.every(k=>z[1].indexOf(k)>=0)) return; const a=z[0], p=a.indexOf(q)===0?0:(" "+a).indexOf(" "+q)>=0?1:K.every(k=>(" "+a).indexOf(" "+k)>=0)?2:K.every(k=>a.indexOf(k)>=0)?3:4; R.push([p,i,x]); });
  return R.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(r=>r[2]);
}
function atlas(){
  /* konu sayfasından gelindiyse o bölümle açılır (dar havuz screen() içinde sıfırlanır, önce okunur) */
  const hv=A.havuz, dar=hv&&hv.length<A.MODS.length? BOL.find(b=>b.foto.length&&hv.every(m=>b.mods.includes(m))) : null; AT.bol=dar?dar.id:null; AT.ara=""; AT.gizli=false; AT.acilan.clear();
  const bolL=BOL.filter(b=>b.foto.length), hepsi=[].concat(...bolL.map(b=>b.foto)); let liste=hepsi, G=null;

  const gir=h("input",{type:"search",class:"kt-ara-g",placeholder:`${hepsi.length} fotoğrafta ara`,"aria-label":"Alet ara",autocomplete:"off",autocapitalize:"off",spellcheck:"false",enterkeyhint:"search",maxlength:"40"});
  const sil=h("button",{type:"button",class:"kt-ara-x","aria-label":"Aramayı temizle",hidden:true,onclick:()=>{ gir.value=""; AT.ara=""; suz(); gir.focus(); }},ik("kapat",18));
  const goz=U.yd("goz","Adları gizle",()=>{ AT.gizli=!AT.gizli; AT.acilan.clear(); gizle(); U.bildir(AT.gizli?"Adlar gizlendi. Fotoğrafa dokun, adını gör.":"Adlar yine görünüyor.",{im:AT.gizli?"gizli":"goz"}); });
  const haplar=[null].concat(bolL).map(b=>{ const e=h("button",{type:"button",class:"kt-hap",style:b?renkler(b):null,onclick:()=>{ if(AT.bol===(b?b.id:null)) return; titres("sec"); AT.bol=b?b.id:null; suz(); }}, b?sap():ik("konu",20), h("span",null,b?b.ad:"Hepsi")); e._b=b?b.id:null; return e; });
  const sira=h("div",{class:"kt-haplar",role:"group","aria-label":"Konular"},haplar), ust=h("div",{class:"kt-yap"}, h("div",{class:"kt-bas"}, geriDugme("Öğren'e dön"), h("label",{class:"kt-ara"}, ik("ara",22), gir, sil), goz), sira);
  const bilgi=h("p",{class:"gizli-yazi",role:"status","aria-live":"polite"}), bos=h("div",{class:"kt-bos",hidden:true});
  const tus=altTus({t:"Kendini dene",ik:"oyna",ad:"Bu alet ne? oyununu aç",tikla:(e,d)=>oyna(AT.bol?BB[AT.bol]:null,d)});
  sira.addEventListener("wheel",e=>{ if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&sira.scrollWidth>sira.clientWidth){ sira.scrollLeft+=e.deltaY; e.preventDefault(); } },{passive:false});

  const kapali=x=>AT.gizli&&!AT.acilan.has(x.id), etiket=x=>kapali(x)?"Adı gizli alet. Dokun, adını gör":x.a;
  function hucre(x,sonra){
    const f=foto(x,{sinif:"kt-al-f",sonra,oran:1.25}), b=h("button",{type:"button",class:"kt-al"+(AT.acilan.has(x.id)?" acik":"")+(x.a.length>27?" uz":""),style:renkler(bolum(x)),"aria-label":etiket(x),"data-sessiz":""}, f, h("span",{class:"kt-al-y"}, h("b",null,x.a), h("span",{class:"kt-al-g"},ik("goz",20),"Adı ne?")));
    b.addEventListener("click",()=>{ if(kapali(x)){ AT.acilan.add(x.id); b.classList.add("acik"); b.setAttribute("aria-label",x.a); titres("sec"); cal("pop"); return; } titres("sec"); cal("tik"); goruntule(liste,liste.indexOf(x),{gizli:AT.gizli,acilan:AT.acilan,kaynak:id=>G.bul(id),git:id=>G.git(id),gizle:v=>{ AT.gizli=v; gizle(); }}); });
    return b;
  }
  G=izgara({ad:"Alet fotoğrafları",ara:10,sutun:w=>w>820?4:w>520?3:2,yuk:w=>w*.8+54,basYuk:46,grupAra:10,baslik:g=>h("h2",{class:"kt-gb",style:renkler(g.b)},sap(),h("span",null,g.baslik),h("small",null,g.liste.length+" fotoğraf")),hucre});
  const kok=h("div",{class:"wrap kt kt-atlas"}, h("h1",{class:"gizli-yazi"},"Alet atlası"), ust, bilgi, bos, G.el, tus.el);

  function gizle(){ kok.classList.toggle("gizli",AT.gizli); goz.classList.toggle("on",AT.gizli); goz.setAttribute("aria-pressed",String(AT.gizli)); goz.setAttribute("aria-label",AT.gizli?"Adları göster":"Adları gizle"); goz.title=AT.gizli?"Adları göster":"Adları gizle"; goz.replaceChildren(ik(AT.gizli?"gizli":"goz",24)); G.el.querySelectorAll(".kt-al").forEach(e=>e.classList.remove("acik")); liste.forEach(x=>{ const e=G.bul(x.id); if(e){ e.setAttribute("aria-label",etiket(x)); e.classList.toggle("acik",AT.acilan.has(x.id)); } }); }
  function suz(ilk){
    const q=duz(AT.ara), b=AT.bol?BB[AT.bol]:null, kay=b?b.foto:hepsi; let gr;
    if(q){ liste=araBul(kay,q); gr=[{liste}]; }
    else if(b){ const m=b.mods.filter(k=>b.foto.some(x=>x.m===k)); liste=b.foto; gr=m.length>1? m.map(k=>({b,baslik:A.SHORT[k]||A.MOD[k].name,liste:b.foto.filter(x=>x.m===k)})) : [{liste}]; }
    else { liste=hepsi; gr=bolL.map(z=>({b:z,baslik:z.ad,liste:z.foto})); }
    haplar.forEach(e=>{ const on=e._b===AT.bol; e.classList.toggle("on",on); e.setAttribute("aria-pressed",String(on)); if(on){ const s=e.offsetLeft-(sira.clientWidth-e.offsetWidth)/2; if(ilk||az()) sira.scrollLeft=s; else sira.scrollTo({left:s,behavior:"smooth"}); } });
    sil.hidden=!AT.ara; const yok=!liste.length; bos.hidden=!yok; G.el.hidden=yok; tus.el.hidden=yok;
    if(yok){ const n=b?araBul(hepsi,q).length:0; bos.replaceChildren(h("span",{class:"kt-bos-im"},ik("ara",44)), h("b",null,b&&n?`${b.ad} içinde yok`:"Bu adda alet yok"), h("p",null,b&&n?`Öbür konularda ${n} sonuç var.`:"Daha kısa bir sözcük yazmayı dene."), b&&n?U.tb({t:"Bütün konularda ara",renk:"beyaz",tikla:()=>{ AT.bol=null; suz(); }}):U.tb({t:"Aramayı temizle",renk:"beyaz",tikla:()=>{ gir.value=""; AT.ara=""; suz(); }})); }
    else G.koy(gr);
    if(!ilk){ bilgi.textContent=liste.length+" fotoğraf"; const t=(yok?bos:G.el).getBoundingClientRect().top+scrollY-ust.getBoundingClientRect().bottom; if(scrollY>t) scrollTo(0,Math.max(0,t)); }
  }
  let zT=0; gir.addEventListener("input",()=>{ AT.ara=gir.value; clearTimeout(zT); zT=setTimeout(suz,110); }); gir.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); gir.blur(); } else if(e.key==="Escape"&&gir.value){ e.preventDefault(); e.stopPropagation(); gir.value=""; AT.ara=""; suz(); } });
  ac("atlas",kok,()=>{ gizle(); suz(true); return ()=>{ clearTimeout(zT); G.birak(); tus.birak(); }; });
}

/* ------------------------------------------------------------------ */
/* TAM EKRAN GÖRÜNTÜLEYİCİ                                              */
/* ------------------------------------------------------------------ */
/* goruntule(liste, sıra, {gizli, acilan, kaynak(id), git(id), gizle(v)})
   Yatay kaydırma gezdirir, iki parmak ya da çift dokunuş yakınlaştırır, aşağı çekmek kapatır. */
function goruntule(L,bas,o){
  o=o||{}; let i=clamp(bas,0,L.length-1), acik=true, gizli=!!o.gizli, W=1, H=1, geriSil=null; const acilan=o.acilan||new Set(), yuva=new Map(), once=document.activeElement, Z={s:1,x:0,y:0};
  const kapaliMi=()=>gizli&&!acilan.has(L[i].id);
  const ray=h("div",{class:"kt-g-ray"}), alan=h("div",{class:"kt-g-alan"},ray), fon=h("div",{class:"kt-g-fon"}), say=h("span",{class:"kt-g-say"}), dol=h("i"), panel=h("div",{class:"kt-g-panel","aria-live":"polite"});
  const goz=U.yd("goz","Adları gizle",()=>{ gizli=!gizli; if(gizli) acilan.clear(); o.gizle&&o.gizle(gizli); yaz(true); });
  const sol=U.yd("geri","Önceki fotoğraf",()=>gec(-1),{b:28}), sag=U.yd("ileri","Sonraki fotoğraf",()=>gec(1),{b:28});
  const kat=h("div",{class:"modal kt-kat kt-gor",role:"dialog","aria-modal":"true","aria-label":"Alet fotoğrafı",tabindex:"-1"}, fon, h("div",{class:"kt-g-ust"}, U.yd("kapat","Kapat",()=>kapat(),{b:22}), say, goz), alan, h("div",{class:"kt-g-alt"}, panel, h("div",{class:"kt-g-gez"}, sol, h("span",{class:"kt-g-iz","aria-hidden":"true"},dol), sag)));

  const yuvaKur=k=>{ if(k<0||k>=L.length||yuva.has(k)) return; let e=null; const f=foto(L[k],{sinif:"kt-g-kart",hazir:()=>{ if(e) olc(e); }}); e=h("div",{class:"kt-g-yuva",style:{left:(k*100)+"%"}},f); e._im=f._im; e._x=L[k]; olc(e); yuva.set(k,e); ray.append(e); };
  /* dolu fotoğrafın çerçevesi fotoğrafın kendi oranını alır; beyaz zeminli alet bütün panoyu kullanır */
  const olc=e=>{ const k=KENAR.get(e._x.id), s=e._im.parentNode.style; if(!k||k.beyaz||W<60){ s.width=s.height=""; return; } const mw=Math.min(560,W-32), mh=H-22, w=Math.min(mw,mh*k.oran); s.width=Math.round(w)+"px"; s.height=Math.round(w/k.oran)+"px"; };
  const yuvalar=()=>{ [i,i+1,i-1].forEach(yuvaKur); yuva.forEach((e,k)=>{ if(Math.abs(k-i)>2){ e.remove(); yuva.delete(k); } }); };
  const koy=(dx,dy,sn)=>{ ray.style.transition=sn?`transform ${sn}ms cubic-bezier(.2,.85,.25,1)`:"none"; ray.style.transform=`translate3d(${-i*W+(dx||0)}px,${dy||0}px,0)`+(dy>0?` scale(${1-Math.min(.16,dy/1900)})`:""); ray.style.transformOrigin=`${(i+.5)*W}px 50%`; };
  const yakin=sn=>{ const im=yuva.get(i)&&yuva.get(i)._im; if(!im) return; im.style.transition=sn?`transform ${sn}ms cubic-bezier(.2,.85,.25,1)`:"none"; im.style.transform=Z.s===1&&!Z.x&&!Z.y?"":`translate3d(${Z.x}px,${Z.y}px,0) scale(${Z.s})`; kat.classList.toggle("yakin",Z.s>1.02); };
  /* yakınken fotoğraf kendi kenarından öteye çekilemez */
  const sinir=()=>{ const im=yuva.get(i)&&yuva.get(i)._im; if(!im) return; const d=im.parentNode.classList.contains("dolu"), kw=im.clientWidth, kh=im.clientHeight, r=(im.naturalWidth||1)/(im.naturalHeight||1), gw=Math.min(kw,kh*r), gh=gw/r, bw=d?W:kw, bh=d?H:kh, mx=Math.max(0,(gw*Z.s-bw)/2), my=Math.max(0,(gh*Z.s-bh)/2); Z.x=clamp(Z.x,-mx,mx); Z.y=clamp(Z.y,-my,my); };
  const sifirla=sn=>{ Z.s=1; Z.x=Z.y=0; yakin(sn); };
  function yaz(yalniz){
    const x=L[i], b=bolum(x), g=kapaliMi(); say.textContent=`${i+1} / ${L.length}`; dol.style.width=(100*(i+1)/L.length)+"%"; sol.disabled=i===0; sag.disabled=i===L.length-1; const R=renkler(b); for(const k in R) kat.style.setProperty(k,R[k]);
    goz.classList.toggle("on",gizli); goz.setAttribute("aria-pressed",String(gizli)); goz.setAttribute("aria-label",gizli?"Adları göster":"Adları gizle"); goz.replaceChildren(ik(gizli?"gizli":"goz",24));
    const im=yuva.get(i); if(im) im._im.alt=g?"Adı gizli alet":x.a;
    panel.classList.toggle("gizli",g); panel.replaceChildren(h("div",{class:"kt-g-kim"}, h("span",{class:"kt-g-bol"},sap(),A.SHORT[x.m]||(A.MOD[x.m]||{}).name||b.ad), x.u&&!g?h("span",{class:"kt-g-asama"},x.u):null), g? h("button",{type:"button",class:"kt-g-ac",onclick:goster},ik("goz",26),h("b",null,"Bu alet ne? Söyle, sonra dokun")) : h("div",{class:"kt-g-yz"+(yalniz?"":" gir")}, h("h2",null,x.a), h("p",null,x.d)));
  }
  function goster(){ if(!kapaliMi()) return; acilan.add(L[i].id); const e=o.kaynak&&o.kaynak(L[i].id); if(e){ e.classList.add("acik"); e.setAttribute("aria-label",L[i].a); } titres("hafif"); cal("pop"); yaz(); }
  function gec(y,hiz){ const n=clamp(i+y,0,L.length-1); if(n===i){ koy(0,0,240); return; } if(Z.s!==1) sifirla(); i=n; yuvalar(); koy(0,0,az()?0:hiz||260); yaz(); titres("sec"); cal("cevir",{guc:.5}); }

  /* parmaklar */
  const P=new Map(); let m=null, son=null;                       // m: süren hareket · son: çift dokunuş için
  const orta=()=>{ const r=alan.getBoundingClientRect(), a=[...P.values()]; return a.length>1? {x:(a[0].x+a[1].x)/2-r.left-W/2,y:(a[0].y+a[1].y)/2-r.top-H/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)} : {x:a[0].x-r.left-W/2,y:a[0].y-r.top-H/2,d:0}; };
  const yaklas=(s,p,sn)=>{ const s0=Z.s; Z.s=clamp(s,1,5); Z.x=p.x-(p.x-Z.x)*(Z.s/s0); Z.y=p.y-(p.y-Z.y)*(Z.s/s0); if(Z.s<=1.02){ Z.s=1; Z.x=Z.y=0; } sinir(); yakin(sn); };
  alan.addEventListener("pointerdown",e=>{ if(e.pointerType==="mouse"&&e.button) return; P.set(e.pointerId,{x:e.clientX,y:e.clientY}); try{ alan.setPointerCapture(e.pointerId); }catch(x){}
    const q=orta(); if(P.size===2) m={tur:"kistir",s:Z.s,x:Z.x,y:Z.y,q}; else if(P.size===1) m={tur:null,x0:e.clientX,y0:e.clientY,zx:Z.x,zy:Z.y,t:an(),iz:[[e.clientX,e.clientY,an()]],dx:0,dy:0}; });
  alan.addEventListener("pointermove",e=>{ const p=P.get(e.pointerId); if(!p||!m) return; p.x=e.clientX; p.y=e.clientY;
    if(m.tur==="kistir"){ if(P.size<2) return; const q=orta(), s=clamp(m.s*q.d/Math.max(20,m.q.d),.75,5.6), k=s/m.s; if(m.dy||m.dx){ koy(0,0,160); m.dx=m.dy=0; } Z.s=s; Z.x=q.x-(m.q.x-m.x)*k; Z.y=q.y-(m.q.y-m.y)*k; yakin(); return; }
    const dx=e.clientX-m.x0, dy=e.clientY-m.y0; m.dx=dx; m.dy=dy; m.iz.push([e.clientX,e.clientY,an()]); if(m.iz.length>6) m.iz.shift();
    if(!m.tur){ if(Math.hypot(dx,dy)<8) return; m.tur=Z.s>1?"gezdir":Math.abs(dx)>Math.abs(dy)?"yana":"asagi"; }
    if(m.tur==="gezdir"){ Z.x=m.zx+dx; Z.y=m.zy+dy; sinir(); yakin(); } else if(m.tur==="yana") koy((i===0&&dx>0)||(i===L.length-1&&dx<0)?dx*.32:dx,0); else { koy(0,dy>0?dy:dy*.12); fon.style.opacity=dy>0?String(1-Math.min(.55,dy/700)):""; } });
  const birak=e=>{ if(!P.delete(e.pointerId)||!m) return; if(m.tur==="kistir"){ if(P.size) { const r=[...P.values()][0]; m={tur:"bitti",x0:r.x,y0:r.y,iz:[]}; } if(Z.s<1.06) sifirla(220); else { if(Z.s>5) Z.s=5; sinir(); yakin(200); } if(!P.size) m=null; return; } if(P.size) return;
    const q=m; m=null; if(q.tur==="bitti") return; const n=q.iz.length, a=q.iz[0], b=q.iz[n-1], dt=n>1?Math.max(8,b[2]-a[2]):1, bekledi=an()-(b?b[2]:0)>90, vx=n>1&&!bekledi?(b[0]-a[0])/dt:0, vy=n>1&&!bekledi?(b[1]-a[1])/dt:0;
    if(q.tur==="yana"){ const y=(Math.abs(q.dx)>W*.24||Math.abs(vx)>.42&&vx*q.dx>0)?(q.dx<0?1:-1):0; gec(y,clamp(Math.round((W-Math.abs(q.dx))/Math.max(1.1,Math.abs(vx))),160,300)); return; }
    if(q.tur==="asagi"){ if(e.type!=="pointercancel"&&(q.dy>110||(q.dy>30&&vy>.55))) kapat(q.dy); else { koy(0,0,220); fon.style.opacity=""; } return; }
    if(q.tur==="gezdir"||e.type==="pointercancel") return;
    const t=an(), r=alan.getBoundingClientRect(), p={x:e.clientX-r.left-W/2,y:e.clientY-r.top-H/2}; if(son&&t-son.t<300&&Math.hypot(son.x-p.x,son.y-p.y)<36){ son=null; if(Z.s>1) sifirla(240); else yaklas(2.6,p,240); } else { son={t,x:p.x,y:p.y}; if(kapaliMi()) goster(); } };
  alan.addEventListener("pointerup",birak); alan.addEventListener("pointercancel",birak);
  kat.addEventListener("wheel",e=>{ e.preventDefault(); if(!alan.contains(e.target)) return; const r=alan.getBoundingClientRect(); yaklas(Z.s*Math.exp(-e.deltaY*.0022),{x:e.clientX-r.left-W/2,y:e.clientY-r.top-H/2}); },{passive:false});
  const tuslar=e=>{ if(e.altKey||e.ctrlKey||e.metaKey) return; const k=e.key; if(k==="ArrowRight"||k==="ArrowLeft"){ e.preventDefault(); gec(k==="ArrowRight"?1:-1); } else if((k===" "||k==="Enter")&&kapaliMi()&&!(e.target.closest&&e.target.closest("button"))){ e.preventDefault(); goster(); } else if(k==="Tab"){ const T=[...kat.querySelectorAll("button:not(:disabled)")], a=T.indexOf(document.activeElement); if(e.shiftKey&&a<=0){ e.preventDefault(); T[T.length-1].focus(); } else if(!e.shiftKey&&a===T.length-1){ e.preventDefault(); T[0].focus(); } } };
  const boyut=()=>{ W=alan.clientWidth||1; H=alan.clientHeight||1; yuva.forEach(olc); sifirla(); koy(0,0); };

  /* açılırken fotoğraf ızgaradaki yerinden büyür, kapanırken oraya döner */
  const kareden=()=>{ const e=o.kaynak&&o.kaynak(L[i].id), f=e&&e.querySelector(".kt-al-f"); if(!f) return null; const r=f.getBoundingClientRect(); return r.bottom>60&&r.top<innerHeight-60?r:null; };
  const uc=(r,k)=>{ const s=Math.min(r.width/k.width,r.height/k.height); return `translate(${r.left+r.width/2-k.left-k.width/2}px,${r.top+r.height/2-k.top-k.height/2}px) scale(${s})`; };
  function kapat(dy){
    if(!acik) return; acik=false; geriSil&&geriSil(); document.removeEventListener("keydown",tuslar,true); removeEventListener("resize",boyut); cal("kapa"); if(Z.s!==1) sifirla(); o.git&&o.git(L[i].id);
    const s=yuva.get(i), kart=s&&s.firstChild, r=kareden(); kat.classList.add("git"); if(kart&&r&&!az()&&kart.animate){ const k=kart.getBoundingClientRect(); kart.animate([{transform:"none"},{transform:uc(r,{left:k.left,top:k.top,width:k.width,height:k.height}),borderRadius:"24px"}],{duration:230,easing:"cubic-bezier(.3,.7,.3,1)",fill:"forwards"}); } else if(dy) koy(0,innerHeight,220);
    setTimeout(()=>kat.remove(),az()?0:230); const d=o.kaynak&&o.kaynak(L[i].id)||once; try{ d&&d.isConnected&&d.focus({preventScroll:true}); }catch(e){}
  }
  document.body.append(kat); yuvalar(); boyut(); yaz(true); cal("ac"); geriSil=U.geri(()=>kapat()); document.addEventListener("keydown",tuslar,true); addEventListener("resize",boyut); try{ kat.focus({preventScroll:true}); }catch(e){}
  { const r=kareden(), kart=yuva.get(i).firstChild; if(r&&!az()&&kart.animate){ const k=kart.getBoundingClientRect(); kart.animate([{transform:uc(r,k)},{transform:"none"}],{duration:300,easing:"cubic-bezier(.2,.9,.25,1)"}); } }
  return {kapat:()=>kapat(),el:kat,get sira(){ return i; }};
}

/* ------------------------------------------------------------------ */
/* BİLGİ KARTLARI                                                       */
/* ------------------------------------------------------------------ */
/* 20'lik paketler. Sağa savur: biliyorum · sola savur: tekrar sor · yukarı: atla.
   Ödül ve tekrar listesi kuralları oyunun kendi kurallarıdır: kart başına 2 XP, her 5 kartta 1 jeton, günde 60 kart. */
const PAKET=20, GUNLUK=60; let PK=null; const GORULEN=new Set();
const calisKart=mods=>{ const Z=new Set(mods); return A.P.mcq.filter(x=>Z.has(x.m)&&(!x.derived||x.id.indexOf("-xk")>=0)); };
/* zayıf listesinde yeri olmayan eski türler (sıralama, eşleştirme...) temizlenir */
function zayifTemizle(){ const W=A.S.weak||(A.S.weak={}); let n=0; Object.keys(W).forEach(id=>{ const x=A.BYID[id]; if(x&&!x.o&&!x.src){ delete W[id]; n++; } }); if(n) A.save(); }
function kapsamBilgi(mods){
  if(mods.length>=A.MODS.length) return {ad:"Karışık",b:null}; const b=BOL.find(z=>z.mods.length===mods.length&&z.mods.every(m=>mods.includes(m))); if(b) return {ad:b.ad,b};
  if(mods.length===1) return {ad:A.SHORT[mods[0]]||A.MOD[mods[0]].name,b:MB[mods[0]]}; const n=BOL.filter(z=>z.mods.every(m=>mods.includes(m))).length; return {ad:n?n+" konu":mods.length+" alt konu",b:null};
}
/* sıra: bu oturumda henüz sorulmamış zayıflar, yeni kartlar, sonra görülenler */
function paketKur(mods,L){
  const W=A.S.weak||{}, D=A.shuffle(L||calisKart(mods)), p=x=>W[x.id]&&!GORULEN.has(x.id)?0:!GORULEN.has(x.id)?1:W[x.id]?2:3;
  const K=L?D:D.map(x=>[p(x),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).slice(0,PAKET); return {mods,kartlar:K,i:0,sonuc:[],xp:0,jeton:0,an:Date.now(),tekrar:!!L};
}
/* metni kutusuna sığdırır */
function sigdir(kutu,yazi,bas,enAz){ let b=bas; yazi.style.fontSize=b+"px"; for(let k=0;k<14&&b>enAz&&kutu.scrollHeight>kutu.clientHeight+1;k++){ b=Math.max(enAz,b*.94); yazi.style.fontSize=b.toFixed(1)+"px"; } }

function calis(){
  const hv=A.havuz, mods=hv&&hv.length?hv:[...A.SEL]; zayifTemizle(); const anahtar=mods.slice().sort().join();
  if(!PK||PK.i>=PK.kartlar.length||PK.anahtar!==anahtar||Date.now()-PK.an>40*60000){ PK=paketKur(mods); PK.anahtar=anahtar; }
  let D=[], tut=null, kilit=false, islendi=0, G=null;                // D: ekrandaki kartlar, D[0] en üstteki

  const konuAd=h("b"), konuIm=h("span",{class:"kt-c-kim"}), konu=h("button",{type:"button",class:"kt-c-konu","aria-label":"Konu değiştir",onclick:konuSec},konuIm,konuAd,ik("asagi",18));
  const nT=h("b",null,"0"), nB=h("b",null,"0"), izler=h("div",{class:"kt-c-izler","aria-hidden":"true"}), sayT=h("span",{class:"kt-c-say t","aria-label":"Tekrar sorulacak"},ik("yeniden",17),nT), sayB=h("span",{class:"kt-c-say b","aria-label":"Bilinen"},nB,ik("tik",18));
  const sahne=h("div",{class:"kt-c-sahne"}), duyur=h("p",{class:"gizli-yazi",role:"status","aria-live":"polite"});
  const dg=(sinif,ikon,t,f)=>h("button",{type:"button",class:"kt-c-b "+sinif,"data-sessiz":"",onclick:()=>f()},ik(ikon,26),h("span",null,t));
  const bT=dg("t","yeniden","Tekrar sor",()=>at("t")), bC=dg("c","dondur","Çevir",()=>cevir()), bB=dg("b","tik","Biliyorum",()=>at("b"));
  const atla=U.tb({t:"Atla",ik:"atla",ib:18,boy:"k",renk:"beyaz",sinif:"kt-c-atla",tikla:()=>at("a")}), dugmeler=h("div",{class:"kt-c-dg"},bT,bC,bB), yol=h("div",{class:"kt-c-yol"},sayT,izler,sayB), govde=h("div",{class:"kt-c-govde"},yol,sahne,dugmeler);
  const kok=h("div",{class:"wrap kt kt-cal"}, h("h1",{class:"gizli-yazi"},"Bilgi kartları"), h("div",{class:"kt-c-ust"}, geriDugme("Öğren'e dön"), konu, atla), govde, duyur);

  function kartYap(x,sira){
    const b=bolum(x), zayif=!!(A.S.weak||{})[x.id], kose=s=>h("span",{class:"kt-c-kose "+s,"aria-hidden":"true"},sap(),h("i",null,String(sira+1)));
    const soru=h("p",{class:"kt-c-s"},x.q), on=h("div",{class:"kt-c-y kt-c-on"}, h("span",{class:"kt-c-cer","aria-hidden":"true"},ik("dis",230)), kose("a"), h("div",{class:"kt-c-ic2"}, h("span",{class:"kt-c-et"},A.SHORT[x.m]||A.MOD[x.m].name, zayif?h("em",null,"tekrar"):null), x.img?foto({id:"soru:"+x.img,src:x.img},{sinif:"kt-c-foto"}):null, soru), kose("z"));
    const cvp=h("b",{class:"kt-c-cv"},String(x.o[0])), ack=x.e?h("p",{class:"kt-c-ac"},x.e):null, arIc=h("div",{class:"kt-c-ic2"}, h("span",{class:"kt-c-et"},"Cevap"), cvp, ack), ar=h("div",{class:"kt-c-y kt-c-ar"}, h("span",{class:"kt-c-cer","aria-hidden":"true"},ik("dis",230)), kose("a"), arIc, kose("z"));
    const dm={b:h("span",{class:"kt-c-dm b"},"Biliyorum"),t:h("span",{class:"kt-c-dm t"},"Tekrar sor"),a:h("span",{class:"kt-c-dm a"},"Atla")};
    const el=h("div",{class:"kt-c-kart",style:renkler(b)}, h("div",{class:"kt-c-ic"},on,ar), h("div",{class:"kt-c-dmk","aria-hidden":"true"},dm.b,dm.t,dm.a));
    const K={x,el,dm,ters:false,sigdi:false,sigdir(){ if(K.sigdi||!el.clientHeight) return; K.sigdi=true; const n=x.q.length, k=clamp(el.clientHeight/430,.8,1.12), ic=soru.parentNode; sigdir(ic,soru,(n<50?29:n<90?25:n<150?21:18.5)*k,15); const c=String(x.o[0]).length; cvp.style.fontSize=((c<26?31:c<60?25:21)*k).toFixed(1)+"px"; if(ack) sigdir(arIc,ack,Math.max(15,17*k),14); }}; return K;
  }
  function diz(){                                                    // en üstteki üç kartı hazırlar
    while(D.length<3&&PK.i+D.length<PK.kartlar.length){ const k=PK.i+D.length, K=kartYap(PK.kartlar[k],k); sahne.prepend(K.el); D.push(K); }
    D.forEach((K,k)=>{ K.el.classList.remove("d0","d1","d2"); K.el.classList.add("d"+k); K.el.style.setProperty("--p",0); K.el.setAttribute("aria-hidden",k?"true":"false"); K.sigdir(); });
    sahne.dataset.kalan=Math.min(3,Math.max(0,PK.kartlar.length-PK.i-1));
  }
  function durum(){
    const n=PK.kartlar.length, t=PK.sonuc.filter(s=>s==="t").length, b=PK.sonuc.filter(s=>s==="b").length; if(nT.textContent!==String(t)) vur(sayT); if(nB.textContent!==String(b)) vur(sayB); nT.textContent=t; nB.textContent=b;
    while(izler.children.length>n) izler.lastChild.remove(); while(izler.children.length<n) izler.append(h("i")); [...izler.children].forEach((e,k)=>{ e.className=k<PK.i?PK.sonuc[k]:k===PK.i?"s":""; });
    const kb=kapsamBilgi(PK.mods); konuAd.textContent=PK.tekrar?"Tekrar paketi":kb.ad; konuIm.replaceChildren(kb.b?sap():ik("konu",20)); const R=kb.b?renkler(kb.b):{"--kr":"","--k0":"","--k1":"","--k2":""}; for(const k in R) kok.style.setProperty(k,R[k]);
  }
  const vur=e=>{ if(az()||!e.animate) return; e.animate([{transform:"scale(1)"},{transform:"scale(1.22)"},{transform:"scale(1)"}],{duration:260,easing:"cubic-bezier(.3,1.4,.5,1)"}); };
  function cevir(){ const K=D[0]; if(!K||kilit) return; K.ters=!K.ters; K.bakti=true; K.el.classList.toggle("ters",K.ters); bC.querySelector("span").textContent=K.ters?"Soruya dön":"Çevir"; titres("hafif"); cal("cevir"); duyur.textContent=K.ters?"Cevap: "+K.x.o[0]+". "+(K.x.e||""):K.x.q; }

  /* bir kart işlenir: ödül ve liste kuralları oyundakiyle aynı */
  function isle(x,s){
    const S=A.S; if(s==="a") return; if(s==="b") delete S.weak[x.id]; else S.weak[x.id]=2;
    A.resetDaily(); const g=(S.daily.studyCards||0)+1; S.daily.studyCards=g; S.cards=(S.cards||0)+1;
    if(g<=GUNLUK){ S.xp+=2; PK.xp+=2; if(g%5===0){ S.coins++; PK.jeton++; } } else if(g===GUNLUK+1) U.bildir("Bugünkü kart ödülü doldu. Çalışmaya devam edebilirsin, ödül yarın yenilenir.",{im:"saat",sure:4200});
    A.save(); islendi++; dene(()=>A.gameHud());
  }
  function esitle(){ if(!islendi) return []; islendi=0; const nb=dene(()=>A.checkBadges({}),null)||[]; A.save(); dene(()=>{ const r=A.pushBoard(); r&&r.catch&&r.catch(()=>{}); }); return nb; }

  /* cevaba bakılmadan "Biliyorum" ya da "Tekrar sor" sayılmaz: kart geri gelir ve çevrilir */
  function at(s,hz){
    const K=D[0]; if(!K||kilit) return; if(s!=="a"&&!K.bakti){ K.dx=K.dy=0; K.el.style.transition="transform .42s cubic-bezier(.2,1.5,.4,1)"; K.el.style.transform=""; for(const k in K.dm) K.dm[k].style.opacity=0; D.slice(1).forEach(z=>z.el.style.setProperty("--p",0)); cevir(); return; } const x=K.x, el=K.el, W=Math.max(420,innerWidth), sn=az()?0:clamp(Math.round(300-(hz?Math.min(120,Math.abs(s==="a"?hz.y:hz.x)*60):0)),170,300);
    D.shift(); GORULEN.add(x.id); PK.sonuc[PK.i]=s; PK.i++; PK.an=Date.now(); isle(x,s);
    for(const k in K.dm) K.dm[k].style.opacity=k===s?1:0; el.classList.add("ucan"); if(!el.style.transform) void el.offsetWidth; const y0=K.dy||0, donus=(K.kol||1)*(s==="b"?24:s==="t"?-24:0);
    el.style.transition=`transform ${sn}ms cubic-bezier(.35,.55,.6,1),opacity ${sn}ms ease-in`; el.style.transform=s==="a"?`translate3d(${(K.dx||0)*1.4}px,${-innerHeight*.85}px,0) rotate(${(K.dx||0)*.04}deg)`:`translate3d(${s==="b"?W:-W}px,${y0+(hz?clamp(hz.y*220,-260,260):-30)}px,0) rotate(${donus}deg)`; el.style.opacity=".25"; setTimeout(()=>el.remove(),sn+20);
    cal("savur"); if(s==="b") cal("tamam",{guc:.42,gec:.05}); else if(s==="t") cal("birak",{guc:.8,gec:.06}); titres(s==="a"?"sec":"orta"); bC.querySelector("span").textContent="Çevir";
    durum(); if(PK.i>=PK.kartlar.length){ kilit=true; G=setTimeout(ozet,az()?0:380); } else { diz(); duyur.textContent=PK.kartlar[PK.i].q; }
  }

  /* parmakla savurma */
  const EN=()=>Math.min(130,sahne.clientWidth*.3);
  sahne.addEventListener("pointerdown",e=>{ const K=D[0]; if(!K||kilit||tut||(e.pointerType==="mouse"&&e.button)||!K.el.contains(e.target)) return; const r=K.el.getBoundingClientRect(); K.kol=e.clientY>r.top+r.height*.62?-1:1; tut={id:e.pointerId,K,x:e.clientX,y:e.clientY,t:an(),iz:[[e.clientX,e.clientY,an()]],oynadi:false,esik:""}; try{ sahne.setPointerCapture(e.pointerId); }catch(x){} });
  sahne.addEventListener("pointermove",e=>{ if(!tut||e.pointerId!==tut.id) return; const dx=e.clientX-tut.x, dy=e.clientY-tut.y, K=tut.K; if(!tut.oynadi){ if(Math.hypot(dx,dy)<7) return; tut.oynadi=true; sahne.classList.add("tutuyor"); }
    tut.iz.push([e.clientX,e.clientY,an()]); if(tut.iz.length>6) tut.iz.shift(); K.dx=dx; K.dy=dy>0?dy*.35:dy; K.el.style.transition="none"; K.el.style.transform=`translate3d(${dx}px,${K.dy}px,0) rotate(${clamp(dx*.062,-18,18)*K.kol}deg)`;
    const yan=Math.abs(dx)>=-dy, en=EN(); K.dm.b.style.opacity=yan?clamp((dx-14)/(en*.72),0,1):0; K.dm.t.style.opacity=yan?clamp((-dx-14)/(en*.72),0,1):0; K.dm.a.style.opacity=yan?0:clamp((-dy-20)/90,0,1); if(D[1]) D[1].el.style.setProperty("--p",clamp(Math.hypot(dx,K.dy)/170,0,1).toFixed(3)); if(D[2]) D[2].el.style.setProperty("--p",clamp(Math.hypot(dx,K.dy)/170,0,1).toFixed(3));
    const es=yan?(dx>en?"b":dx<-en?"t":""):(dy<-110?"a":""); if(es!==tut.esik){ tut.esik=es; if(es) titres("sec"); } });
  const birak=e=>{ if(!tut||e.pointerId!==tut.id) return; const q=tut, K=q.K; tut=null; sahne.classList.remove("tutuyor"); if(!q.oynadi){ if(e.type==="pointerup") cevir(); return; }
    const a=q.iz[0], b=q.iz[q.iz.length-1], dt=Math.max(8,b[2]-a[2]), dur=an()-b[2]>90, vx=dur?0:(b[0]-a[0])/dt, vy=dur?0:(b[1]-a[1])/dt, dx=e.clientX-q.x, dy=e.clientY-q.y; let s=q.esik; if(!s&&e.type==="pointerup"){ if(Math.abs(vx)>.5&&Math.abs(dx)>30&&vx*dx>0&&Math.abs(dx)>-dy) s=vx>0?"b":"t"; else if(vy<-.55&&dy<-40) s="a"; }
    if(s&&e.type==="pointerup"){ at(s,{x:vx,y:vy}); return; }
    K.dx=K.dy=0; K.el.style.transition="transform .42s cubic-bezier(.2,1.5,.4,1)"; K.el.style.transform=""; for(const k in K.dm) K.dm[k].style.opacity=0; D.slice(1).forEach(z=>z.el.style.setProperty("--p",0)); };
  sahne.addEventListener("pointerup",birak); sahne.addEventListener("pointercancel",birak);

  /* paket sonu */
  function ozet(){
    G=null; const n=PK.kartlar.length, tl=PK.kartlar.filter((x,k)=>PK.sonuc[k]==="t"), b=PK.sonuc.filter(s=>s==="b").length, a=PK.sonuc.filter(s=>s==="a").length, soru=n-a, or=soru?b/soru:0, nb=esitle(), P=PK; U.siraTut("kartlar",false);
    const bas=!soru?"Kartları atladın":or===1?"Hepsini bildin!":or>=.7?"Çok iyi gidiyorsun!":or>=.4?"Güzel bir tur!":"Tekrar ettikçe oturacak", evre=dene(()=>A.idPetStage(),0), yeniP=()=>{ PK=paketKur(P.mods); PK.anahtar=P.anahtar; dagit(); };
    const bB=h("b",null,"0"), oz=h("div",{class:"kt-c-oz"}, h("div",{class:"kt-c-oz-im"},U.resim("maskot:"+evre+":"+(or>=.7?"coskulu":or>=.4?"mutlu":"dusunen"),172,"yildiz")), h("h2",null,bas), soru?h("p",{class:"kt-c-oz-s"},bB,h("span",null,` / ${soru} kartı bildin`)):null,
      h("div",{class:"kt-c-oz-c"}, P.xp?U.cip("+"+P.xp+" XP","mor","xp"):null, P.jeton?U.cip("+"+P.jeton+" jeton","sari","jeton"):null, a?U.cip(a+" atlandı",""):null, nb.map(z=>U.cip("Yeni rozet: "+z.t,"mercan","madalya"))),
      tl.length?h("p",{class:"kt-c-oz-n"},`${tl.length} kart zayıf noktalarına eklendi. Bir tur daha dönmek en iyi pekiştirme.`):null,
      h("div",{class:"kt-c-oz-d"}, tl.length?U.tb({t:`Bilmediklerini tekrar et · ${tl.length}`,ik:"yeniden",renk:"sari",boy:"b",gen:true,tikla:()=>{ PK=paketKur(P.mods,tl); PK.anahtar=P.anahtar; dagit(); }}):null, U.tb({t:"Yeni paket",ik:"kart",renk:tl.length?"beyaz":"sari",boy:tl.length?"":"b",gen:true,tikla:yeniP})));
    kok.classList.add("bitti"); govde.replaceChildren(oz); atla.hidden=true; duyur.textContent=`${bas} ${soru} karttan ${b} tanesini bildin.`; U.say(bB,0,b,700); cal("bitis",{n:or}); titres(or>=.7?"odul":"orta"); if(or>=.8&&soru>=5) dene(()=>A.confetti(70)); if(nb.length) cal("rozet",{gec:.8});
  }
  function dagit(ilk){                                               // yeni paketi dağıtır
    kilit=false; D=[]; sahne.replaceChildren(); kok.classList.remove("bitti"); govde.replaceChildren(yol,sahne,dugmeler); atla.hidden=false; U.siraTut("kartlar",true); durum(); diz(); if(PK.kartlar[PK.i]) duyur.textContent=PK.kartlar[PK.i].q;
    if(!az()&&!ilk) cal("kart"); if(!az()) D.forEach((K,k)=>{ if(K.el.animate) K.el.animate([{transform:`translate(0,${innerHeight*.5}px) rotate(${k%2?9:-9}deg)`,opacity:0},{opacity:1,offset:.5},{}],{duration:380,delay:(2-k)*70,easing:"cubic-bezier(.2,.9,.3,1)",fill:"backwards"}); });
  }
  function konuSec(){
    const W=A.S.weak||{}, s=U.sayfa({baslik:"Konu seç",im:"konu",renk:"tea"}), hep=[...A.SEL], sat=(im,ad,alt,m,on,st)=>h("button",{type:"button",class:"secim"+(on?" on":""),style:st||null,onclick:()=>{ s.kapat(); if(on) return; titres("orta"); esitle(); PK=paketKur(m); PK.anahtar=m.slice().sort().join(); dagit(); }}, im, h("span",{class:"orta"},h("b",null,ad),h("small",null,alt)));
    const ks=kapsamBilgi(PK.mods), hb=kapsamBilgi(hep); s.doldur(sat(h("span",{class:"ikon-kare r-tea"},ik("konu",26)),hb.b?"Seçili konu":"Karışık",hb.ad==="Karışık"?"Bütün konular bir arada":hb.ad,hep,PK.mods.length===hep.length&&hep.every(m=>PK.mods.includes(m))), BOL.map(b=>{ const K=calisKart(b.mods), z=K.filter(x=>W[x.id]).length; return K.length?sat(h("span",{class:"ikon-kare kt-c-sk"},sap()),b.ad,`${K.length} kart`+(z?` · ${z} tekrar bekliyor`:""),b.mods,ks.b===b,renkler(b)):null; }).filter(Boolean));
  }

  let H0=0; const boyut=()=>{ const H=sahne.clientHeight; if(H&&Math.abs(H-H0)>8){ H0=H; D.forEach(K=>{ K.sigdi=false; K.sigdir(); }); } };
  ac("kartlar",kok,()=>{
    dagit(true); if(PK.i) U.bildir("Kaldığın yerden devam ediyorsun.",{im:"kart"}); addEventListener("resize",boyut); H0=sahne.clientHeight;
    A.onKey(e=>{ if(e.altKey||e.ctrlKey||e.metaKey||kilit||!D.length) return; const k=e.key, bt=e.target&&e.target.closest&&e.target.closest("button"); if(k===" "||k==="Enter"&&!bt){ if(bt&&!dugmeler.contains(bt)) return; e.preventDefault(); if(!e.repeat) cevir(); } else if(k==="ArrowRight"||k==="ArrowLeft"||k==="ArrowUp"){ e.preventDefault(); if(!e.repeat) at(k==="ArrowRight"?"b":k==="ArrowLeft"?"t":"a"); } else if(k==="ArrowDown"){ e.preventDefault(); if(!e.repeat) cevir(); } });
    return ()=>{ clearTimeout(G); removeEventListener("resize",boyut); U.siraTut("kartlar",false); esitle(); };
  });
}

/* ------------------------------------------------------------------ */
/* ALET KARTI: tek parça, her boyda (--u kartın yüzde biri)             */
/* ------------------------------------------------------------------ */
const nadir=x=>dene(()=>A.idRar(x),1), sahip=()=>A.idS().cards, NADIR=n=>(A.ID_RAR||[])[n]||["","Yaygın","Nadir","Efsane"][n];
const kisaAd=x=>{ const k=x.a.indexOf(" ("); return x.a.length>24&&k>5?x.a.slice(0,k):x.a; };
/* hastalık ve bulgu fotoğraflarında "ne işe yarar" sorulmaz */
const soruAd=x=>x.m==="pato"?"Nasıl görünür?":"Ne işe yarar?";
const taslar=n=>h("span",{class:"kt-tas","aria-hidden":"true"},[1,2,3].slice(0,n).map(()=>h("i")));
/* {kapali: elde yok, tam: uzun ad, parlak: ışıltı katmanı, sonra} */
function kartEl(x,o){
  o=o||{}; const n=nadir(x), ad=o.kapali?NADIR(n):o.tam?x.a:kisaAd(x), el=h("span",{class:"kt-kt n"+n+(o.kapali?" yok":"")+(o.sinif?" "+o.sinif:""),style:renkler(bolum(x))},
    h("span",{class:"kt-kt-ic"}, o.kapali?siluet(x,o.sonra):foto(x,{sinif:"kt-kt-f",oran:.94,sonra:o.sonra}), h("span",{class:"kt-kt-ad"+(ad.length>18?" uz":"")+(ad.length>40?" cz":"")},h("b",null,ad))), sap(), taslar(n), o.parlak?h("span",{class:"kt-holo","aria-hidden":"true"},h("i"),h("b")):null); return el;
}
const kartSirt=s=>h("span",{class:"kt-kt sirt"+(s?" "+s:""),"aria-hidden":"true"},h("span",{class:"kt-kt-ic"},ik("dis",48)));
/* eldeki olmayan kartın gölgesi: beyaz zemin kenardan boşaltılır, kalan alet tek renge boyanır; dolu fotoğraf bulanık bir iz olur */
const GOLGE=new Map();
function golge(x,im){
  let c=GOLGE.get(x.id); if(c){ GOLGE.delete(x.id); GOLGE.set(x.id,c); return c; } const k=kenar(x,im), N=k.beyaz?84:11, m=k.beyaz?3:0; c=document.createElement("canvas"); c.width=c.height=N; const g=c.getContext("2d",{willReadFrequently:true}); if(!k.beyaz) c.className="iz";
  const r=k.oran, w=k.beyaz?(r>1?N-2*m:(N-2*m)*r):N, hh=k.beyaz?(r>1?(N-2*m)/r:N-2*m):N; g.fillStyle="#fff"; g.fillRect(0,0,N,N); g.drawImage(im,(N-w)/2,(N-hh)/2,w,hh); const I=g.getImageData(0,0,N,N), d=I.data, T=N*N;
  if(k.beyaz){ const zemin=new Uint8Array(T), Q=[]; const bak=i=>{ if(zemin[i]) return; const a=d[i*4],b=d[i*4+1],e=d[i*4+2], az_=Math.min(a,b,e), cok=Math.max(a,b,e); if(az_>206&&cok-az_<34){ zemin[i]=1; Q.push(i); } };
    for(let i=0;i<N;i++){ bak(i); bak(T-1-i); bak(i*N); bak(i*N+N-1); } while(Q.length){ const i=Q.pop(), sx=i%N; if(sx>0) bak(i-1); if(sx<N-1) bak(i+1); if(i>=N) bak(i-N); if(i<T-N) bak(i+N); }
    for(let i=0;i<T;i++){ const sx=i%N; let t=0,n=0; for(let y=-1;y<2;y++) for(let q=-1;q<2;q++){ const X=sx+q, j=i+y*N+q; if(X<0||X>=N||j<0||j>=T) continue; n++; t+=zemin[j]?0:1; } d[i*4]=16; d[i*4+1]=56; d[i*4+2]=74; d[i*4+3]=Math.round(255*t/n); } }
  else for(let i=0;i<T;i++){ const l=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255; d[i*4]=16; d[i*4+1]=56; d[i*4+2]=74; d[i*4+3]=Math.round(255*(1-l*.8)); }
  g.putImageData(I,0,0); GOLGE.set(x.id,c); if(GOLGE.size>90) GOLGE.delete(GOLGE.keys().next().value); return c;
}
function siluet(x,sonra){
  const kap=h("span",{class:"kt-kt-f kt-sil"}), im=new Image(); im.decoding="async"; const yk=()=>{ if(kap._ok) return; kap._ok=1; try{ const c=golge(x,im), y=document.createElement("canvas"); y.width=c.width; y.height=c.height; y.className=c.className; y.getContext("2d").drawImage(c,0,0); kap.append(y); if(c.className) kap.append(h("em",null,"?")); }catch(e){ kap.append(h("em",null,"?")); } };
  im.addEventListener("load",yk); im.addEventListener("error",()=>kap.append(h("em",null,"?"))); if(sonra){ im.dataset.s=x.src; im._kap=kap; sonra(im); } else { im.src=x.src; if(im.complete&&im.naturalWidth) yk(); } return kap;
}

/* ------------------------------------------------------------------ */
/* KART ALBÜMÜ                                                          */
/* ------------------------------------------------------------------ */
/* küçük görünüm notları S.ui2.kt içinde: g = bölümün son bakıldığı an, t = kutlanan bölümler */
const not2=()=>{ const S=A.S, U2=S.ui2||(S.ui2={}); return U2.kt||(U2.kt={}); };
const bolDurum=b=>{ const C=sahip(), g=(not2().g||{})[b.id]||0; let n=0,y=0; b.foto.forEach(x=>{ const t=C[x.id]; if(t){ n++; if(g&&t>g) y++; } }); return {n,top:b.foto.length,yeni:y,tam:n===b.foto.length}; };
let kapakY=0;
function album(mod){ const b=mod&&MB[mod]; if(b&&b.foto.length) albumBolum(b); else albumKapak(); }
function albumKapak(don){
  const C=sahip(), n=dene(()=>A.idCardsOwned(),0), top=A.P.img.length, yuzde=dene(()=>A.idAlbumPct(),0), kal=yuzde>=25?0:Math.max(1,(yuzde+1)*10-n), hep=n>=top;
  const kapak=b=>{ const d=bolDurum(b), L=b.foto.filter(x=>C[x.id]).sort((p,q)=>nadir(q)-nadir(p)||C[q.id]-C[p.id]).slice(0,3), Y=[1,0,2].map(k=>L[k]?kartEl(L[k]):kartSirt());
    return h("button",{type:"button",class:"kt-a-k"+(d.tam?" tam":""),style:renkler(b),"aria-label":`${b.uzun}: ${d.top} karttan ${d.n} tanesi sende`+(d.yeni?`, ${d.yeni} yeni`:""),onclick:()=>{ kapakY=scrollY; titres("sec"); albumBolum(b); }}, h("span",{class:"kt-a-yelpaze"},Y), h("span",{class:"kt-a-ad"},b.ad), h("span",{class:"kt-a-say"}, h("span",{class:"kt-a-cb"},h("i",{style:{width:(100*d.n/d.top)+"%"}})), d.tam?ik("tik",20):h("b",null,d.n+"/"+d.top)), d.yeni?h("span",{class:"nokta"},String(d.yeni)):null); };
  const tus=altTus({t:hep?"Aletleri tekrar et":"Kart avına çık",ik:"oyna",ad:"Bu alet ne? oyununu aç",tikla:(e,d)=>oyna(null,d)});
  const kok=h("div",{class:"wrap kt kt-alb"}, h("div",{class:"kt-bas"}, geriDugme("Öğren'e dön"), h("h1",{class:"kt-baslik"},"Kart albümü")),
    h("section",{class:"kt-a-oz"}, h("span",{class:"kt-a-oz-im"},U.resim("kart",92,"kart")), h("div",{class:"kt-a-oz-y"}, h("p",{class:"kt-a-top"},h("b",null,String(n)),h("span",null," / "+top+" kart")), U.cubuk(n/top,"mor"), h("p",{class:"kt-a-bon"},ikR("jeton",30),h("span",null,h("b",null,yuzde?"Klinik geliri +%"+yuzde:"Her 10 kart, gelire +%1"), h("small",null,kal&&!hep?`${kal} kart sonra +%${yuzde+1}`:"En yüksek bonus sende"))))),
    h("div",{class:"kt-a-iz"},BOL.filter(b=>b.foto.length).map(kapak)), tus.el);
  ac("album",kok,()=>{ if(don&&kapakY) scrollTo(0,kapakY); tamamBak(); return tus.birak; });
}
function albumBolum(b){
  const C=sahip(), d=bolDurum(b), g0=(not2().g||{})[b.id]||0, elde=b.foto.filter(x=>C[x.id]), m=b.mods.filter(k=>b.foto.some(x=>x.m===k)); let G=null;
  const hucre=(x,sonra)=>{ const var_=!!C[x.id], n=nadir(x), e=h("button",{type:"button",class:"kt-a-h",style:renkler(b),"aria-label":var_?`${x.a}, ${NADIR(n)} kart`:`Eksik ${NADIR(n).toLocaleLowerCase("tr")} kart`,onclick:()=>{ titres("sec"); if(var_) kartBak(elde,elde.indexOf(x),{git:id=>G.git(id)}); else kartBak([x],0,{eksik:true}); }}, kartEl(x,{kapali:!var_,sonra}), var_&&g0&&C[x.id]>g0?h("span",{class:"kt-a-yeni"},"Yeni"):null); return e; };
  G=izgara({ad:b.uzun+" kartları",sinif:"kt-a-izg",ara:9,sutun:w=>w>760?6:w>520?5:3,yuk:w=>w*1.4,basYuk:42,grupAra:12,baslik:q=>h("h2",{class:"kt-gb",style:renkler(b)},h("span",null,q.baslik),h("small",null,`${q.liste.filter(x=>C[x.id]).length}/${q.liste.length}`)),hucre});
  const tus=altTus({t:d.tam?"Aletleri tekrar et":"Yeni kart bul",ik:"oyna",ad:"Bu bölümden Bu alet ne? oyna",tikla:(e,t)=>oyna(b,t)});
  const kok=h("div",{class:"wrap kt kt-alb kt-alb-b",style:renkler(b)}, h("div",{class:"kt-yap"}, h("div",{class:"kt-bas"}, geriDugme("Albüme dön",()=>albumKapak(true)), h("div",{class:"kt-a-bas"}, h("h1",{class:"kt-baslik"},b.ad), h("span",{class:"kt-a-cb"},h("i",{style:{width:(100*d.n/d.top)+"%"}}))), h("span",{class:"kt-a-n"+(d.tam?" tam":"")},d.tam?ikR("madalya",26):null,h("b",null,d.n),"/"+d.top))),
    d.n?null:h("p",{class:"kt-a-ip"},ik("galeri",22),h("span",null,"Bir aleti doğru tanı, kartı senin olsun.")), G.el, tus.el);
  ac("album",kok,()=>{ G.koy(m.length>1? m.map(k=>({baslik:A.SHORT[k]||A.MOD[k].name,liste:b.foto.filter(x=>x.m===k)})) : [{liste:b.foto}]); const N=not2(); N.g=Object.assign({},N.g); N.g[b.id]=Date.now(); A.save(); tamamBak(b); return ()=>{ G.birak(); tus.birak(); }; });
}
/* bölümün bütün kartları toplanınca bir kez kutlanır (ek ödül yok; gelir bonusu kart sayısından gelir) */
function tamamBak(b){
  (b?[b]:BOL).forEach(z=>{ if(!z.foto.length||!bolDurum(z).tam||(not2().t||{})[z.id]) return;
    U.sirayaKoy("album-"+z.id,bitti=>{ const N=not2(); if((N.t||{})[z.id]) return false; N.t=Object.assign({},N.t); N.t[z.id]=1; A.save(); const K=U.sahneKat({ad:z.ad+" albümü tamamlandı",kapaninca:bitti}); [z.renk[0],z.renk[0],z.renk[1]].forEach((r,k)=>K.el.style.setProperty("--s"+(k+1),r)); K.kap.append(h("div",{class:"kt-tm"}, z.foto.slice().sort((p,q)=>nadir(q)-nadir(p)).slice(0,5).map(x=>kartEl(x,{parlak:true})))); K.ust.append(h("h2",null,z.ad+" albümü tamam!"),h("p",{class:"sk-ufak"},`${z.foto.length} kartın hepsi sende`)); K.alt.append(U.tb({t:"Harika!",renk:"sari",boy:"b",gen:true,tikla:()=>K.kapat()})); cal("seviye"); titres("buyuk"); K.konfeti(90); },{onc:4}); });
}

/* ------------------------------------------------------------------ */
/* KART BAKIŞI: parmakla eğilen, dokununca dönen büyük kart             */
/* ------------------------------------------------------------------ */
function kartBak(L,bas,o){
  o=o||{}; let i=clamp(bas||0,0,L.length-1), acik=true, ters=false, sil=null, K=null, tut=null; const once=document.activeElement;
  const sahne=h("div",{class:"kt-b-sahne"}), say=h("span",{class:"kt-g-say",hidden:L.length<2}), alt=h("div",{class:"kt-b-alt","aria-live":"polite"});
  const sol=U.yd("geri","Önceki kart",()=>gec(-1),{b:28}), sag=U.yd("ileri","Sonraki kart",()=>gec(1),{b:28}), don=o.eksik? U.tb({t:"Kart avına çık",ik:"oyna",renk:"sari",boy:"b",tikla:(e,d)=>{ const b=bolum(L[i]); kapat(); oyna(b,d); }}) : U.tb({t:"Çevir",ik:"dondur",renk:"sari",boy:"b",tikla:()=>cevir()});
  const kat=h("div",{class:"modal kt-kat kt-bak",role:"dialog","aria-modal":"true","aria-label":"Alet kartı",tabindex:"-1"}, h("div",{class:"kt-b-fon"},h("i",{class:"kt-isin"})), h("div",{class:"kt-g-ust"}, U.yd("kapat","Kapat",()=>kapat(),{b:22}), say, h("span",{class:"kt-b-bos"})), sahne, alt, h("div",{class:"kt-b-dg"+(L.length<2?" tek":"")}, sol, don, sag));
  function kur(yon){
    const x=L[i], b=bolum(x), n=nadir(x), R=renkler(b); for(const k in R) kat.style.setProperty(k,R[k]); kat.classList.remove("n1","n2","n3"); kat.classList.add("n"+n); ters=false; if(!o.eksik) don.querySelector("span").textContent="Çevir";
    const on=kartEl(x,{tam:true,parlak:!o.eksik,kapali:o.eksik,sinif:"on"}), ad=kisaAd(x), ar=h("div",{class:"kt-kt ar n"+n+(ad.length+x.d.length+(x.u||"").length>118?" sik":""),style:R}, h("div",{class:"kt-kt-ic"}, h("span",{class:"kt-b-cer","aria-hidden":"true"},ik("dis",120)), h("div",{class:"kt-b-kim"+(ad.length>22?" uz":"")}, foto(x,{sinif:"kt-b-kf",oran:1}), h("b",null,ad)), h("small",null,soruAd(x)), h("p",{class:"d"},x.d), x.u?h("small",null,"Ne zaman kullanılır?"):null, x.u?h("p",{class:"u"},x.u):null, h("b",{class:"kt-b-im"},sap(),A.SHORT[x.m]||(A.MOD[x.m]||{}).name||b.ad)));
    const don3=h("div",{class:"kt-b-don"},on,o.eksik?null:ar), eg=h("div",{class:"kt-b-eg"},don3), el=h("div",{class:"kt-b-kart"},eg), eski=K; K={el,eg,don:don3,x}; sahne.append(el);
    if(eski){ eski.el.classList.add("git"); if(!az()&&eski.el.animate) eski.el.animate([{},{transform:`translateX(${-yon*110}%) rotate(${-yon*7}deg)`,opacity:0}],{duration:220,easing:"ease-in",fill:"forwards"}); setTimeout(()=>eski.el.remove(),az()?0:210); if(!az()&&el.animate) el.animate([{transform:`translateX(${yon*110}%) rotate(${yon*7}deg)`,opacity:0},{transform:"none",opacity:1}],{duration:320,easing:"cubic-bezier(.2,1.1,.3,1)"}); }
    say.textContent=`${i+1} / ${L.length}`; sol.disabled=i===0; sag.disabled=i===L.length-1; const tar=sahip()[x.id];
    alt.replaceChildren(h("span",{class:"kt-b-nd"},taslar(n),NADIR(n)+" kart"), h("p",null,o.eksik?"Bu kart henüz sende yok. “Bu alet ne?” oyununda aleti doğru tanıyınca açılır.":tar&&tar>1e12?new Date(tar).toLocaleDateString("tr-TR",{day:"numeric",month:"long"})+" günü kazandın":b.uzun)); alt.classList.toggle("uzun",!!o.eksik);
  }
  function cevir(){ if(o.eksik||!K) return; ters=!ters; K.don.classList.toggle("ters",ters); don.querySelector("span").textContent=ters?"Fotoğraf":"Çevir"; titres("hafif"); cal("cevir"); }
  function gec(y){ const n=clamp(i+y,0,L.length-1); if(n===i) return; i=n; kur(y); titres("sec"); cal("kart"); }
  const eg=(rx,ry,mx,my,sn)=>{ const s=K.eg.style; s.transition=sn?`transform ${sn}ms cubic-bezier(.2,1.4,.4,1)`:"none"; s.transform=rx||ry?`rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`:""; s.setProperty("--mx",mx.toFixed(3)); s.setProperty("--my",my.toFixed(3)); };
  const egim=e=>{ const r=K.el.getBoundingClientRect(), px=clamp((e.clientX-r.left)/r.width,-.15,1.15), py=clamp((e.clientY-r.top)/r.height,-.15,1.15); eg((.5-py)*30,(px-.5)*34,ters?1-px:px,py); };
  sahne.addEventListener("pointerdown",e=>{ if(tut||(e.pointerType==="mouse"&&e.button)) return; const ic=K.el.contains(e.target); tut={id:e.pointerId,x:e.clientX,y:e.clientY,t:an(),ic,oynadi:false}; try{ sahne.setPointerCapture(e.pointerId); }catch(x){} if(ic&&!az()){ sahne.classList.add("tut"); egim(e); } });
  sahne.addEventListener("pointermove",e=>{ if(tut&&tut.id===e.pointerId){ if(Math.hypot(e.clientX-tut.x,e.clientY-tut.y)>9) tut.oynadi=true; if(tut.ic&&!az()) egim(e); } else if(!tut&&e.pointerType==="mouse"&&K&&K.el.contains(e.target)&&!az()){ sahne.classList.add("tut"); egim(e); } });
  sahne.addEventListener("pointerleave",()=>{ if(!tut&&K){ sahne.classList.remove("tut"); eg(0,0,.5,.5,480); } });
  const birak=e=>{ if(!tut||tut.id!==e.pointerId) return; const q=tut, dx=e.clientX-q.x, dy=e.clientY-q.y, dt=Math.max(1,an()-q.t); tut=null; sahne.classList.remove("tut"); eg(0,0,.5,.5,az()?0:480); if(e.type==="pointercancel") return; if(!q.oynadi){ if(q.ic) cevir(); else kapat(); return; } if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.4&&Math.abs(dx)/dt>.62) gec(dx<0?1:-1); else if(dy>120&&dy/dt>.6) kapat(); };
  sahne.addEventListener("pointerup",birak); sahne.addEventListener("pointercancel",birak); kat.addEventListener("wheel",e=>e.preventDefault(),{passive:false});
  const tus=e=>{ if(e.altKey||e.ctrlKey||e.metaKey) return; const k=e.key, bt=e.target.closest&&e.target.closest("button"); if(k==="ArrowRight"||k==="ArrowLeft"){ e.preventDefault(); gec(k==="ArrowRight"?1:-1); } else if((k===" "||k==="Enter")&&!bt){ e.preventDefault(); cevir(); } else if(k==="Tab") dolas(kat,e); };
  function kapat(){ if(!acik) return; acik=false; sil&&sil(); document.removeEventListener("keydown",tus,true); kat.classList.add("git"); cal("kapa"); setTimeout(()=>kat.remove(),az()?0:210); if(o.git) o.git(L[i].id); try{ once&&once.isConnected&&once.focus({preventScroll:true}); }catch(e){} o.kapaninca&&o.kapaninca(); }
  document.body.append(kat); kur(0); document.addEventListener("keydown",tus,true); sil=U.geri(kapat); try{ kat.focus({preventScroll:true}); }catch(e){} cal(o.eksik?"kilit":"kart"); if(!az()&&K.el.animate) K.el.animate([{transform:"translateY(60px) scale(.72) rotate(-5deg)",opacity:0},{transform:"none",opacity:1}],{duration:360,easing:"cubic-bezier(.2,1.35,.4,1)"});
  return {kapat,el:kat};
}
/* katman içinde sekme tuşu dolaşır */
function dolas(kat,e){ const T=[...kat.querySelectorAll("button:not(:disabled)")].filter(b=>b.offsetParent!==null); if(!T.length) return; const a=T.indexOf(document.activeElement); if(e.shiftKey&&a<=0){ e.preventDefault(); T[T.length-1].focus(); } else if(!e.shiftKey&&(a===T.length-1||a<0)){ e.preventDefault(); T[0].focus(); } }

/* ------------------------------------------------------------------ */
/* YENİ KARTLAR                                                         */
/* ------------------------------------------------------------------ */
/* küçük yıldız patlaması (resimsiz, 3B çizici açmaz) */
function parca(kap,n,renk){ if(az()||!kap.animate) return; for(let i=0;i<n;i++){ const e=h("i",{class:"kt-zerre"+(i%3===0?" y":""),style:{"--zr":renk[i%renk.length]}}), a=Math.PI*2*(i+Math.random()*.7)/n, r=130+Math.random()*130, b=.5+Math.random()*.9; kap.append(e); e.animate([{transform:"translate(-50%,-50%) scale(.2)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r}px)) scale(${b}) rotate(${a*140}deg)`,opacity:1,offset:.55},{transform:`translate(calc(-50% + ${Math.cos(a)*r*1.18}px),calc(-50% + ${Math.sin(a)*r*1.18+46}px)) scale(${b*.3}) rotate(${a*260}deg)`,opacity:0}],{duration:760+Math.random()*420,easing:"cubic-bezier(.15,.8,.4,1)",fill:"forwards"}); setTimeout(()=>e.remove(),1240); } }
const PATLA={1:["#fff","#BFE6DF","#5EE6D2"],2:["#fff","#8ED0FF","#2F9BFF"],3:["#fff","#FFE07A","#FFC531","#FF9FD0","#B79BFF"]};
function yeniKartlar(L,baslik){
  L=(L||[]).filter(Boolean).slice().sort((a,b)=>nadir(a)-nadir(b)); if(!L.length) return; const cok=L.length>3; let i=0, acildi=false, acik=true, sil=null, T=[], B=null;
  const ust=h("div",{class:"kt-n-ust"}, h("h2",null,temizAd(baslik)||"Yeni kartlar"), h("p",null)), orta=h("div",{class:"kt-n-orta"+(cok?" cok":"")}), alt=h("div",{class:"kt-n-alt"});
  const kat=h("div",{class:"modal kt-kat kt-yeni",role:"dialog","aria-modal":"true","aria-label":temizAd(baslik)||"Yeni kartlar",tabindex:"-1"}, h("div",{class:"kt-b-fon"},h("i",{class:"kt-isin"})), ust, orta, alt), yazi=ust.lastChild;
  const bitir=son=>{ if(!acik) return; acik=false; T.forEach(clearTimeout); sil&&sil(); document.removeEventListener("keydown",tus,true); kat.classList.add("git"); setTimeout(()=>kat.remove(),az()?0:210); if(son==="album") album(L[L.length-1].m); else setTimeout(()=>{ if(!document.querySelector(".kt-yeni")) tamamBak(); },400); };
  const sonDugmeler=()=>[U.tb({t:"Harika!",renk:"sari",boy:"b",gen:true,tikla:()=>bitir()}), U.tb({t:"Albümü aç",ik:"kart",renk:"duz",gen:true,sinif:"kt-ak",tikla:()=>bitir("album")})];
  const dondur=(el,x)=>{ const n=nadir(x); el.classList.add("acik"); cal("yeniKart",{n}); titres(n>1?"odul":"orta"); T.push(setTimeout(()=>parca(el,n===3?26:n===2?18:12,PATLA[n]),az()?0:210)); };
  const cift=(x,sinif)=>h("div",{class:"kt-n-cift n"+nadir(x)+" "+(sinif||"")}, h("div",{class:"kt-n-don"}, kartSirt("on"), kartEl(x,{tam:!cok,parlak:true,sinif:"ar"})));
  /* az kart: teker teker, büyük */
  function tek(){ const x=L[i]; acildi=false; kat.classList.remove("n1","n2","n3"); B=cift(x,"buyuk"); const btn=h("button",{type:"button",class:"kt-n-btn","aria-label":"Kartı aç","data-sessiz":"",onclick:ilerle},B); orta.replaceChildren(btn); yazi.textContent=L.length>1?`${i+1} / ${L.length}`:"Dokun, kartını gör"; alt.replaceChildren(U.tb({t:"Kartı aç",renk:"sari",boy:"b",gen:true,tikla:ilerle})); if(!az()&&B.animate) B.animate([{transform:"translateY(-70vh) rotate(-16deg)"},{transform:"none"}],{duration:480,easing:"cubic-bezier(.2,1.15,.35,1)"}); cal("kart"); }
  function ilerle(){ if(!acildi){ acildi=true; const x=L[i], n=nadir(x); kat.classList.add("n"+n); dondur(B,x); orta.firstChild.setAttribute("aria-label",x.a); yazi.textContent=`${NADIR(n)} kart · ${bolum(x).ad}`; T.push(setTimeout(()=>{ const son=i===L.length-1; alt.replaceChildren(h("p",{class:"kt-n-d"},x.d),...(son?sonDugmeler():[U.tb({t:"Sıradaki kart",ik:"ileri",renk:"sari",boy:"b",gen:true,tikla:ilerle})])); },az()?0:420)); }
    else if(i<L.length-1){ i++; tek(); } }
  /* çok kart: hepsi birden, sırayla döner */
  function hepsi(){ yazi.textContent=L.length+" yeni kart"; const E=L.map((x,k)=>{ const c=cift(x), b=h("button",{type:"button",class:"kt-n-btn","aria-label":x.a,onclick:()=>{ if(c.classList.contains("acik")) kartBak(L,k); }},c); return [b,c]; }); orta.append(h("div",{class:"kt-n-iz"},E.map(e=>e[0]))); /* sığmayan kartlarda sıra ilerledikçe sayfa da kayar */
    const izle=e=>{ const y=e.offsetTop+e.offsetHeight+34-orta.clientHeight; if(y>orta.scrollTop+4) try{ orta.scrollTo({top:y,behavior:az()?"auto":"smooth"}); }catch(x){ orta.scrollTop=y; } };
    E.forEach((e,k)=>T.push(setTimeout(()=>{ izle(e[0]); dondur(e[1],L[k]); },az()?0:380+k*(L.length>8?150:210)))); alt.replaceChildren(...sonDugmeler()); }
  const tus=e=>{ if(document.querySelector(".kt-bak")) return; const bt=e.target.closest&&e.target.closest("button"); if((e.key===" "||e.key==="Enter")&&!bt&&!cok){ e.preventDefault(); if(acildi&&i===L.length-1) bitir(); else ilerle(); } else if(e.key==="Tab") dolas(kat,e); };
  document.body.append(kat); cok?hepsi():tek(); document.addEventListener("keydown",tus,true); const kur=()=>{ sil=U.geri(()=>bitir()); }; kur(); try{ kat.focus({preventScroll:true}); }catch(e){} return kat;
}
/* açık bir pencerenin üstüne açılmaz, sırasını bekler */
function kartlariGoster(L,baslik){ if(!L||!L.length) return; if(document.querySelector(".modal")) U.sirayaKoy("yeni-kartlar-"+L[0].id,bitti=>{ const k=yeniKartlar(L,baslik); if(!k) return false; new MutationObserver((m,g)=>{ if(!k.isConnected){ g.disconnect(); bitti(); } }).observe(document.body,{childList:true}); },{onc:3}); else yeniKartlar(L,baslik); }

/* oyun sırasında kazanılan kart: üstte küçük bildirim */
let popT=0; function kartBildir(x){
  if(!x) return; document.querySelectorAll(".kt-pop").forEach(e=>e.remove()); clearTimeout(popT); const n=nadir(x), el=h("button",{type:"button",class:"kt-pop n"+n,"data-sessiz":"",onclick:()=>{ el.remove(); if(!U.oyunda()&&!document.querySelector(".modal")) kartBak([x],0); }}, h("span",{class:"kt-pop-k"},kartEl(x)), h("span",{class:"kt-pop-y"},h("small",null,n>1?`Yeni ${NADIR(n).toLocaleLowerCase("tr")} kart`:"Yeni kart"),h("b",null,x.a)));
  const kap=h("div",{class:"kt-pop-kap",role:"status"},el); document.body.append(kap); cal("yeniKart",{n,guc:.7}); popT=setTimeout(()=>{ el.classList.add("git"); setTimeout(()=>kap.remove(),az()?0:260); },n>1?3000:2400);
}

/* ------------------------------------------------------------------ */
/* OYUNA BAĞLANMA                                                       */
/* ------------------------------------------------------------------ */
(window.TEPSI_EK=window.TEPSI_EK||[]).push(function(api){
  A=api; h=api.h; bolumKur();
  /* yeni ekran hata verirse eskisi açılır */
  const yeni=(ad,f)=>api.sar(ad,eski=>function(){ try{ return f.apply(null,arguments); }catch(e){ console.warn("kitaplik."+ad,e); ekran=null; return eski.apply(this,arguments); } });
  yeni("atlas",atlas); yeni("study",calis); yeni("idAlbum",album); yeni("idCardInfo",x=>{ kartBak([x],0); }); yeni("idShowCards",kartlariGoster);
  /* oyun ekranı kendi levhasını gösterir (arena); onun dışında küçük bildirim çıkar */
  api.sar("idCardPop",eski=>function(it){ try{ if(document.querySelector(".oy-kok:not(.bitti)")) return eski.apply(this,arguments); kartBildir(it); }catch(e){ console.warn("kitaplik.idCardPop",e); eski.apply(this,arguments); } });
  yeni("idMastery",()=>U.ogren());
  /* arka planda "ekranı tazele" çağrıları açık olan kitaplık ekranını kapatmasın */
  api.sar("idRefresh",eski=>function(){ if(ekran&&A.sekme==="ogren") return; return eski&&eski.apply(this,arguments); });
});
window.TEPSI_KITAPLIK={ surum:1, atlas:()=>A.atlas(), kartlar:()=>A.study(), album:m=>A.idAlbum(m), kart:x=>kartBak([x],0), kartEl, kartSirt, yeniKartlar, kartBildir, get ekran(){ return ekran; } };
})();
