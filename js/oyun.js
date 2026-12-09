
(function(){
"use strict";

/* ---------- modules ---------- */
const MODS = [
  {id:"steril", name:"Sterilizasyon ve enfeksiyon", iso:"06", hc:"#F2A7C3", hn:"#1b1b1b"},
  {id:"pedo",   name:"Pedodonti",            iso:"08", hc:"#9AA3A8", hn:"#1b1b1b"},
  {id:"orto",   name:"Ortodonti",            iso:"60", hc:"#F28C28", hn:"#1b1b1b"},
  {id:"abut",   name:"İmplant abutment",     iso:"10", hc:"#8E5BD6", hn:"#ffffff"},
  {id:"endo",   name:"Endodonti",            iso:"15", hc:"#FFFFFF", hn:"#1b1b1b"},
  {id:"perio",  name:"Periodontoloji",       iso:"20", hc:"#F4C430", hn:"#1b1b1b"},
  {id:"cer",    name:"Ağız-diş-çene cerrahisi", iso:"25", hc:"#D63A2F", hn:"#ffffff"},
  {id:"olcu",   name:"Ölçü maddeleri",       iso:"30", hc:"#2E6FD8", hn:"#ffffff"},
  {id:"gecici", name:"Kron-köprü ve geçici kron",          iso:"35", hc:"#2E9E4F", hn:"#ffffff"},
  {id:"tam",    name:"Tam protez",           iso:"40", hc:"#1C1C1C", hn:"#ffffff"},
  {id:"asistan", name:"Klinik asistanlık",    iso:"45", hc:"#FFFFFF", hn:"#1b1b1b"},
  {id:"restor", name:"Restoratif materyaller", iso:"50", hc:"#F4C430", hn:"#1b1b1b"},
  {id:"radyo",  name:"Dental radyoloji",     iso:"55", hc:"#D63A2F", hn:"#ffffff"},
  {id:"pato",   name:"Patolojiler ve çene radyolojisi", iso:"40", hc:"#1C1C1C", hn:"#ffffff"}
];
const MOD = Object.fromEntries(MODS.map(m=>[m.id,m]));
const SECTIONS = [
  {id:"s_steril", name:"Sterilizasyon ve enfeksiyon kontrolü", iso:"06", hc:"#F2A7C3", hn:"#1b1b1b", mods:["steril"]},
  {id:"s_asistan", name:"Klinik asistanlık ve radyoloji", iso:"08", hc:"#9AA3A8", hn:"#1b1b1b", mods:["asistan","radyo"]},
  {id:"s_pedo", name:"Pedodonti", iso:"10", hc:"#8E5BD6", hn:"#ffffff", mods:["pedo"]},
  {id:"s_endo", name:"Endodonti", iso:"15", hc:"#FFFFFF", hn:"#1b1b1b", mods:["endo"]},
  {id:"s_perio", name:"Periodontoloji", iso:"20", hc:"#F4C430", hn:"#1b1b1b", mods:["perio"]},
  {id:"s_cer", name:"Cerrahi ve implantoloji", iso:"25", hc:"#D63A2F", hn:"#ffffff", mods:["cer","abut"]},
  {id:"s_protez", name:"Protetik diş tedavisi", iso:"30", hc:"#2E6FD8", hn:"#ffffff", mods:["olcu","tam","gecici"]},
  {id:"s_restor", name:"Restoratif diş tedavisi", iso:"35", hc:"#2E9E4F", hn:"#ffffff", mods:["restor"]},
  {id:"s_pato", name:"Patolojiler", iso:"40", hc:"#1C1C1C", hn:"#ffffff", mods:["pato"]},
  {id:"s_orto", name:"Ortodonti", iso:"60", hc:"#F28C28", hn:"#1b1b1b", mods:["orto"]}
];
const SHORT={asistan:"Asistanlık",radyo:"Radyoloji",cer:"Cerrahi",abut:"İmplant abutment",olcu:"Ölçü maddeleri",tam:"Tam protez",gecici:"Kron-köprü/geçici kron"};
SECTIONS.forEach(sc=>sc.mods.forEach(id=>{ if(MOD[id]){ MOD[id].hc=sc.hc; MOD[id].hn=sc.hn; MOD[id].iso=sc.iso; } }));


/* ---------- pools ---------- */
const DIFF_BASE=[0,70,100,140], DIFF_TF=[0,12,15,20], DIFF_COIN=[0,.8,1,1.3], DIFF_LABEL=["","Kolay","Orta","Zor"];
function diffChip(d){ d=d||2; return h("span",{class:"diff d"+d,title:`${DIFF_LABEL[d]} soru: ${DIFF_BASE[d]} taban puan`}, "⭐".repeat(d)+" "+DIFF_LABEL[d]); }
const EASY_G=new Set(["muayene","tutucu","kesici","izolasyon","cila","kasik","sarf","alet","basliklar","kkd"]);
function imgDiff(it,kind){ let d = kind==="pick"?1 : kind==="name"? (EASY_G.has(it.g)?1:2) : 2; if(it.m==="pato") d=Math.min(3,d+1); if(it.m==="radyo" && kind!=="pick") d=Math.max(d,2); return d; }
const P = {mcq:[], tf:[], kim:[], match:[], order:[], img:[]};
for (const m of MODS){
  const d = M[m.id]; if(!d) continue;
  (d.mcq||[]).forEach((x,i)=>Q_DROP.has(m.id+"#q"+i)||P.mcq.push({id:m.id+"-q"+i, m:m.id, q:x[0], o:x[1], h:x[2], e:x[3], img:x[4]||null, d:x[5]||0}));
  (d.tf||[]).forEach((x,i)=>Q_DROP.has(m.id+"#t"+i)||P.tf.push({id:m.id+"-t"+i, m:m.id, s:x[0], a:x[1], e:x[2], d:x[3]||0}));
  (d.kim||[]).forEach((x,i)=>Q_DROP.has(m.id+"#k"+i)||P.kim.push({id:m.id+"-k"+i, m:m.id, a:x[0], c:x[1], d:x[2]}));
  (d.match||[]).forEach((x,i)=>P.match.push({id:m.id+"-e"+i, m:m.id, t:x[0], p:(x[1]||[]).filter(pr=>!MATCH_DROP.test(String(pr[0])+" "+String(pr[1])))}));
  (d.order||[]).forEach((x,i)=>P.order.push({id:m.id+"-s"+i, m:m.id, t:x[0], s:x[1]}));
}
IMGS.forEach((x,i)=>{ if(IMG_DROP.has(x.a)) return; const R=IMG_RENAME[x.a]||{}; P.img.push({id:x.m+"-g"+i, m:IMG_MOVE[x.a]||x.m, g:x.g, a:R.a||x.a, d:R.d||x.d, src:x.src, u:(typeof IMG_STEP!=="undefined" && IMG_STEP[x.a]) || null}); });
/* kaldırılan modların (Ben kimim, Doğru/yanlış, Eşleştir) içeriği ve sıralama setleri çoktan seçmeliye dönüştürülür */
(function deriveMCQ(){
  const pickN=(arr,n,seed)=>{ const r=rng(seed); const a=arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a.slice(0,n); };
  const add=(m,id,q,o,hh,e)=>{ if(o.length!==4 || new Set(o).size!==4) return; P.mcq.push({id, m, q, o, h:hh, e, img:null, d:0, derived:true}); };
  const steps=s=>s.map((t,k)=>`${k+1}. ${t}`).join(" · ");
  MODS.forEach(mm=>{ const m=mm.id;
    P.kim.filter(x=>x.m===m).forEach((x,i)=>{ const ds=pickN(x.d.filter(d=>d!==x.a),3,x.id); add(m,m+"-xk"+i,"Ben kimim? "+x.c.slice(1).join(" · "),[x.a].concat(ds),x.c[0],x.c.join(" ")); });
    const tr=P.tf.filter(x=>x.m===m&&x.a), fl=P.tf.filter(x=>x.m===m&&!x.a);
    P.tf.filter(x=>x.m===m).forEach((x,i)=>{ const other=x.a?fl:tr; if(other.length<3) return; const ds=pickN(other,3,x.id).map(y=>y.s);
      add(m,m+"-xt"+i, x.a?"Aşağıdakilerden hangisi doğrudur?":"Aşağıdakilerden hangisi yanlıştır?", [x.s].concat(ds), x.a?"Diğer üç ifadede bir hata var.":"Diğer üç ifade doğru.", x.e); });
    P.match.filter(x=>x.m===m).forEach((x,i)=>{ if(x.p.length<4) return; x.p.forEach((pr,j)=>{ const ds=pickN(x.p.filter(z=>z!==pr).map(z=>z[1]),3,x.id+"_"+j);
      add(m,m+"-xe"+i+"_"+j, `${x.t}: “${pr[0]}” hangisiyle eşleşir?`, [pr[1]].concat(ds), "Konu: "+x.t, `${pr[0]} → ${pr[1]}`); }); });
    P.order.filter(x=>x.m===m).forEach((x,i)=>{ const s=x.s, n=s.length; if(n<5) return;
      add(m,m+"-xs"+i+"a", `“${x.t}” sürecinde ilk basamak hangisidir?`, [s[0]].concat(pickN(s.slice(1),3,x.id+"a")), "En başta yapılan.", steps(s));
      add(m,m+"-xs"+i+"z", `“${x.t}” sürecinde son basamak hangisidir?`, [s[n-1]].concat(pickN(s.slice(0,n-1),3,x.id+"z")), "En sonda yapılan.", steps(s));
      const k=Math.floor(n/2)-1; add(m,m+"-xs"+i+"m", `“${x.t}” sürecinde “${s[k]}” basamağından hemen sonra hangisi gelir?`, [s[k+1]].concat(pickN(s.filter((t,j)=>j!==k&&j!==k+1),3,x.id+"m")), "Bir sonraki adım.", steps(s)); });
  });
})();

/* göreli zorluk: her konuda en sade %35 kolay, sonraki %40 orta, en karmaşık %25 zor */
(function assignDiff(){
  const cx=it=>{ const o=it.o; let s=it.q.length*0.6 + o.reduce((a,b)=>a+String(b).length,0)/o.length*1.2; if(/\d/.test(it.q+" "+o.join(" "))) s+=25; if(/değildir|yanlış|değil\?/i.test(it.q)) s+=20; if(it.img) s+=15; return s; };
  const cxT=it=>it.s.length + (/\d/.test(it.s)?30:0);
  MODS.forEach(m=>{
    const L=P.mcq.filter(x=>x.m===m.id && !x.d).sort((a,b)=>cx(a)-cx(b));
    L.forEach((x,i)=>{ const r=i/Math.max(1,L.length); x.d = m.id==="pato" ? (r<0.45?2:3) : (r<0.35?1:r<0.75?2:3); });
    const T=P.tf.filter(x=>x.m===m.id && !x.d).sort((a,b)=>cxT(a)-cxT(b));
    T.forEach((x,i)=>{ const r=i/Math.max(1,T.length); x.d = r<0.4?1:r<0.8?2:3; });
  });
})();
const BYID = {}; for (const k in P) for (const it of P[k]) BYID[it.id] = it;
const IMG_BY_LABEL = {}; P.img.forEach(x=>{ IMG_BY_LABEL[x.a]=x; });

/* ---------- levels, badges, shop ---------- */
const LEVELS = [[0,"Hazırlık"],[800,"1. sınıf"],[2000,"Klinik stajyeri"],[4000,"Asistan adayı"],[7000,"Klinik asistanı"],[11000,"Usta asistan"],[16000,"Klinik şefi"],[23000,"Eğitmen"],[32000,"Uzman eğitmen"],[45000,"Altın spatül"],[65000,"Elmas frez"],[90000,"Usta tekniker"],[125000,"Baş tekniker"],[170000,"Efsane"]];
function levelOf(xp){ let i=0; while(i+1<LEVELS.length && xp>=LEVELS[i+1][0]) i++; const cur=LEVELS[i], nxt=LEVELS[i+1]; return {i, title:cur[1], from:cur[0], to:nxt?nxt[0]:null, next:nxt?nxt[1]:null}; }
const BADGES = [
  {id:"first",  t:"İlk adım",          d:"İlk oyununu bitir"},
  {id:"eye",    t:"Keskin göz",        d:"Bu alet ne?’de 10/10"},
  {id:"apex",   t:"Tam isabet",        d:"Hızlı sınavda 10/10"},
  {id:"streak", t:"Kesintisiz seri",   d:"Bir oyunda 8 doğru üst üste"},
  {id:"hard5",  t:"Zor soru ustası",   d:"Bir oyunda 5 zor soruyu doğru bil"},
  {id:"exam80", t:"Sınava hazır",      d:"Deneme sınavında %80 ve üzeri"},
  {id:"proto",  t:"Protokol ustası",   d:"Sıralama turunu hatasız bitir"},
  {id:"case10", t:"Hasta dostu",       d:"Kliniğinde 10 hastayı tedavi et"},
  {id:"decor10", t:"İç mimar",         d:"Kliniğine 10 dekor yerleştir"},
  {id:"lv5", t:"Efsane donanım",       d:"Bir ekipmanı Efsane seviyeye geliştir"},
  {id:"fac7", t:"Kampüs kurucusu",   d:"Tesis bölgesindeki 7 tesisin hepsini kur"},
  {id:"tray",   t:"Tam tepsi",         d:"Tüm konuların her birinden en az 5 soru çöz"},
  {id:"shop",   t:"İlk alışveriş",     d:"Kliniğin için ilk ekipmanını al"},
  {id:"cards",  t:"Çalışkan",          d:"50 bilgi kartı çevir"},
  {id:"er", t:"Kliniğimin ilk hastası", d:"Kendi kliniğinde ilk hastanı tedavi et"},
  {id:"star5", t:"5 yıldızlı klinik", d:"İtibarını 90’a çıkar"},
  {id:"champ", t:"Haftanın kliniği", d:"Haftalık ligi 1. bitir"}
];
const SHOP = {
  power:[
    {id:"hint",  ic:"💡", t:"Bedava ipucu",       d:"Sınavda ve görsel modda bir ipucunu, Ben kimim’de yeni bir ipucunu puansız açar.", p:30},
    {id:"half",  ic:"✂️", t:"Bedava yarı yarıya", d:"İki yanlış şıkkı puan kaybetmeden siler.", p:45},
    {id:"time",  ic:"⏱️", t:"+10 saniye",         d:"Sorunun süresine ya da doğru/yanlış turuna 10 saniye ekler.", p:40},
    {id:"shield",ic:"🛡️", t:"Seri kalkanı",       d:"Bir sonraki yanlış cevabında serin bozulmaz. Otomatik çalışır.", p:60},
    {id:"double",ic:"🪙", t:"Çift jeton",         d:"Bir sonraki oyundan kazanacağın jeton ikiye katlanır. Otomatik çalışır.", p:120}
  ],
  avatar:[["🦷",0],["🪥",40],["😁",40],["🧽",50],["🦴",60],["🧑‍⚕️",80],["👩‍⚕️",80],["👨‍⚕️",80],["🔬",100],["🧪",100],["💉",120],["🩺",150],["🦄",300],["👑",500]],
  title:[["",0],["Asistan eli",100],["Spanç sayacı",150],["Aspiratör ustası",150],["Rubber-dam ustası",200],["Davye bilgesi",250],["Gracey gurmesi",300],["Altın spatül",500]],
  theme:[{id:"nane",t:"Nane",p:0,l:"#1C7562",d:"#52C2A1"},{id:"lavanta",t:"Lavanta",p:200,l:"#6A4BB5",d:"#B49BF2"},{id:"mercan",t:"Mercan",p:200,l:"#C2483A",d:"#F28C7E"},{id:"okyanus",t:"Okyanus",p:200,l:"#1D63B8",d:"#7DB4F5"},{id:"altin",t:"Altın",p:400,l:"#946500",d:"#E8B94A"}]
};

/* ---------- clinic economy ---------- */
// Gelir ve maliyetler oyun içi denge değerleridir; gerçek klinik finansını temsil etmez.
const CLINIC_ART = {
  land1:"gorseller/oyun/land1-35cd9077f3.webp",
  land2:"gorseller/oyun/land2-874e3973dd.webp",
  land3:"gorseller/oyun/land3-1f048fba3f.webp",
  land4:"gorseller/oyun/land4-59e854bfbf.webp",
  land5:"gorseller/oyun/land5-760c8c2060.webp",
  land6:"gorseller/oyun/land6-e034c4f6b8.webp",
  plot:"gorseller/oyun/plot-2ea175c76a.webp",
  building1:"gorseller/oyun/building1-ecbcccb512.webp",
  building2:"gorseller/oyun/building2-a40af2d33c.webp",
  building3:"gorseller/oyun/building3-3540b30a71.webp",
  unit:"gorseller/oyun/unit-15f7def0b7.webp",
  unit_plus:"gorseller/oyun/unit_plus-f79ce24653.webp",
  steri:"gorseller/oyun/steri-ac2e92acc7.webp",
  xray:"gorseller/oyun/xray-65c9cb0b69.webp",
  endo:"gorseller/oyun/endo-ec73d79825.webp",
  surgery:"gorseller/oyun/surgery-8634e72cf4.webp",
  cadcam:"gorseller/oyun/cadcam-d437e62310.webp",
  reception:"gorseller/oyun/reception-b180b9dcc0.webp",
  forcepsSet:"gorseller/oyun/forcepsSet-715172cd89.webp",
  elevatorSet:"gorseller/oyun/elevatorSet-35edb003d3.webp",
  luxatorSet:"gorseller/oyun/luxatorSet-95536a23b6.webp",
  sutureSet:"gorseller/oyun/sutureSet-0b0fc045f7.webp",
  perioSet:"gorseller/oyun/perioSet-1bf536bcad.webp",
  endoSet:"gorseller/oyun/endoSet-339449b19f.webp",
  implantSet:"gorseller/oyun/implantSet-bca470e2da.webp",
  prosthoSet:"gorseller/oyun/prosthoSet-cfa7812557.webp"
};
const CLINIC_LANDS = [
  {id:"neighborhood",t:"Sakin mahalle parseli",d:"Ara sokakta, konut yoğunluğu yüksek; öğrenci kliniği için düşük riskli başlangıç.",price:700,xp:0,rate:1.00,art:"land1",area:240,floors:2,road:"Ara sokak"},
  {id:"central",t:"Merkez ticari parsel",d:"Kafe ve mağazaların olduğu hareketli merkezde, görünürlüğü yüksek köşe parsel.",price:4200,xp:7000,rate:1.08,art:"land2",area:360,floors:3,road:"Caddeye yakın"},
  {id:"prestige",t:"Prestij bulvarı parseli",d:"Geniş kaldırımlı, vitrinli ve ana bulvara cepheli prestijli konum.",price:15000,xp:16000,rate:1.18,art:"land3",area:520,floors:4,road:"Ana bulvar"},
  {id:"campus",t:"Üniversite kampüsü yanı",d:"Öğrenci ve akademik çevrenin bulunduğu, eğitim kliniğine uygun parsel.",price:30000,xp:26000,rate:1.25,art:"land4",area:680,floors:4,road:"Kampüs yolu"},
  {id:"medical",t:"Sağlık kompleksi bölgesi",d:"Hastanelerin ve sağlık merkezlerinin bulunduğu profesyonel bölgede büyük parsel.",price:55000,xp:45000,rate:1.35,art:"land5",area:900,floors:5,road:"Sağlık aksı"},
  {id:"premium",t:"Şehir prestij bölgesi",d:"Geniş otoparklı, ana arter ve hastane bağlantısına sahip en üst düzey yatırım parseli.",price:95000,xp:70000,rate:1.50,art:"land6",area:1250,floors:6,road:"Ana arter"}
];
const CLINIC_BUILDS = [
  {t:"Temel klinik inşaatı",d:"İlk muayene odası, elektrik-su altyapısı ve temel kabul alanı.",price:1250,xp:0,rate:1.00,art:"building1",phase:"Ruhsat, temel plan ve şantiye kurulumu"},
  {t:"Zemin ve temel işleri",d:"Arsanın tesviyesi, temel kazısı, beton ve taşıyıcı altyapı.",price:2200,xp:1200,rate:1.02,art:"building1",phase:"Kazı · temel · taşıyıcı zemin"},
  {t:"Duvarlar ve çatı",d:"Dış duvarlar, bölme duvarları, çatı ve cephe kaba yapısı tamamlanır.",price:3800,xp:2500,rate:1.04,art:"building1",phase:"Duvar · çatı · dış cephe"},
  {t:"Elektrik ve su tesisatı",d:"Elektrik hatları, temiz/pis su, aspirasyon ve klinik altyapı hatları döşenir.",price:5200,xp:4000,rate:1.08,art:"building2",phase:"Elektrik · su · aspirasyon tesisatı"},
  {t:"Röntgen odası ve radyasyon koruması",d:"Röntgen odası ayrılır; duvar koruması, kapı ve altyapı hazırlığı yapılır.",price:6400,xp:6500,rate:1.12,art:"building2",phase:"Röntgen odası · koruyucu kaplama"},
  {t:"Oda bölmeleri ve klinik plan",d:"Muayene odaları, sterilizasyon alanı, depo ve hasta dolaşım alanları oluşturulur.",price:7200,xp:9000,rate:1.16,art:"building2",phase:"Oda bölmeleri · sterilizasyon · depo"},
  {t:"Zemin, tavan ve iç kaplama",d:"Kolay temizlenebilir zemin, tavan, aydınlatma ve iç yüzeyler tamamlanır.",price:8500,xp:12000,rate:1.20,art:"building2",phase:"Zemin · tavan · iç kaplamalar"},
  {t:"Mobilya ve sabit donanım",d:"Banko, dolaplar, bekleme alanı, lavabo ve sabit klinik mobilyaları kurulur.",price:10500,xp:16000,rate:1.28,art:"building3",phase:"Banko · dolap · bekleme alanı"},
  {t:"Klinik açılış ve son kontroller",d:"Altyapı kontrolleri, temizlik, yerleşim ve açılış hazırlığı tamamlanır.",price:14500,xp:21000,rate:1.35,art:"building3",phase:"Kontrol · temizlik · açılış"},
  {t:"İleri klinik ve ek kat",d:"Genişletilmiş yapı, yeni klinik alanı ve ileri merkez altyapısı.",price:28000,xp:30000,rate:1.45,art:"building3",phase:"Ek kat · gelişmiş klinik altyapı"},
  {t:"Ağız ve diş sağlığı merkezi",d:"En üst yapı seviyesi; kapsamlı merkez için ilave alan ve altyapı yatırımı.",price:48000,xp:45000,rate:1.55,art:"building3",phase:"Merkez seviyesinde genişleme"}
];
const CLINIC_ITEM_ART = {
  starter:"building1",unit:"unit",waiting:"reception",steri:"steri",endo:"endo",scaler:"unit_plus",xray:"xray",assistant:"reception",surgery:"surgery",lab:"cadcam",unit2:"unit_plus",digital:"cadcam",cbct:"xray",cadcam:"cadcam",academy:"building3",
  forceps:"forcepsSet",elevators:"elevatorSet",luxators:"luxatorSet",rootpicks:"elevatorSet",suture:"sutureSet",surgmotor:"surgery",piezo:"surgery",implantkit:"implantSet",bonegraft:"surgery",microkit:"surgery",omfs:"surgery",
  probe:"perioSet",gracey:"perioSet",airflow:"perioSet",rootplaning:"perioSet",periosurgery:"perioSet",periolaser:"perioSet",photodynamic:"perioSet",
  apex:"endoSet",rotary:"endoSet",obturation:"endoSet",endoactivation:"endoSet",endoheat:"endoSet",microscope:"endoSet",retreatment:"endoSet",
  tray:"prosthoSet",articulator:"prosthoSet",facebow:"prosthoSet",vacuumformer:"prosthoSet",waxbench:"prosthoSet",furnace:"prosthoSet",scanner:"prosthoSet",milling:"prosthoSet",
  implantplan:"implantSet",torque:"implantSet",implantmotor:"implantSet",guideprinter:"implantSet",guidedkit:"implantSet"
};
function clinicItemArt(item,count=1){
  if(item.id==="unit" && count>=2) return CLINIC_ART.unit_plus;
  if(item.id==="unit2" && count>=2) return CLINIC_ART.unit_plus;
  return CLINIC_ART[CLINIC_ITEM_ART[item.id]||"unit"];
}
const CLINIC_SKILLS = [
  {id:"surgery",t:"Cerrahi",modules:["cer"]},
  {id:"endo",t:"Endodonti",modules:["endo"]},
  {id:"perio",t:"Periodontoloji",modules:["perio"]},
  {id:"implant",t:"İmplantoloji",modules:["abut"]},
  {id:"prostho",t:"Protetik",modules:["olcu","gecici","tam"]}
];
/* denetim: fiyat dengesi — aktif öğrenci her şeyi ~1 dönemde tamamlar */
const PRICE_ROUND=v=>v>=1000? Math.round(v/50)*50 : Math.max(10,Math.round(v/10)*10);
const CLINIC_SKILL_BY_MODULE = {pato:"surgery",cer:"surgery",endo:"endo",perio:"perio",abut:"implant",olcu:"prostho",gecici:"prostho",tam:"prostho"};
const CLINIC_ITEMS = [
  {id:"starter",ic:"🦷",t:"Başlangıç odası",group:"Genel donanım",d:"Küçük öğrenci muayenehanesi. İlk günden açık.",price:0,xp:0,gross:5,upkeep:3,max:1},
  {id:"unit",ic:"🪑",t:"Dental ünit",group:"Genel donanım",d:"Ek hasta kapasitesi ve temel tedavi alanı.",price:350,xp:0,gross:15,upkeep:5,max:3},
  {id:"waiting",ic:"🛋️",t:"Bekleme alanı",group:"Genel donanım",d:"Daha düzenli hasta akışı sağlar.",price:550,xp:0,gross:10,upkeep:3,max:2},
  {id:"steri",ic:"♨️",t:"Sterilizasyon cihazı",group:"Genel donanım",d:"Alet döngüsünü hızlandırır; bakım gideri vardır.",price:1450,xp:800,gross:25,upkeep:7,max:2},
  {id:"assistant",ic:"🧑‍⚕️",t:"Klinik asistanı",group:"Genel donanım",d:"Günlük işleyişi destekler; düzenli personel gideri oluşturur.",price:6200,xp:4000,gross:60,upkeep:19,max:3},
  {id:"unit2",ic:"🪥",t:"İkinci tedavi odası",group:"Genel donanım",d:"Birden fazla hastaya hizmet verebilme kapasitesi.",price:18500,xp:11000,gross:190,upkeep:52,max:2},
  {id:"digital",ic:"💻",t:"Dijital hasta sistemi",group:"Genel donanım",d:"Randevu ve hasta kayıt süreçlerini iyileştirir.",price:24000,xp:16000,gross:220,upkeep:55,max:1},
  {id:"xray",ic:"🩻",t:"Dijital röntgen",group:"Görüntüleme",d:"Görüntüleme hizmetini kliniğe ekler.",price:4800,xp:4000,gross:56,upkeep:13,max:1},
  {id:"cbct",ic:"🖥️",t:"3B görüntüleme (CBCT)",group:"Görüntüleme",d:"İleri görüntüleme birimi; yüksek işletme gideri vardır.",price:44000,xp:23000,gross:380,upkeep:105,max:1},

  {id:"forceps",ic:"🗜️",t:"Ekstraksiyon davye seti",group:"Ağız-diş-çene cerrahisi",d:"Üst ve alt çene için temel davye çeşitlerini içeren başlangıç seti.",skill:"surgery",need:9,price:900,xp:0,gross:20,upkeep:5,max:2},
  {id:"elevators",ic:"🔧",t:"Elevatör seti",group:"Ağız-diş-çene cerrahisi",d:"Düz ve açılı elevatörlerle lüksasyon işlemleri için temel set.",skill:"surgery",need:18,price:1750,xp:0,gross:29,upkeep:7,max:2},
  {id:"luxators",ic:"🦷",t:"Lüksatör ve periotom seti",group:"Ağız-diş-çene cerrahisi",d:"Daha kontrollü periodontal ligament ayrımı için ince uçlu aletler.",skill:"surgery",need:30,price:2900,xp:0,gross:38,upkeep:9,max:1},
  {id:"rootpicks",ic:"🪝",t:"Kök ucu çıkarma seti",group:"Ağız-diş-çene cerrahisi",d:"Kırık kök parçaları için kök ucu elevatörleri ve ince uçlu aletler.",skill:"surgery",need:42,price:4300,xp:0,gross:48,upkeep:12,max:1},
  {id:"suture",ic:"🪡",t:"Sütür ve portegü seti",group:"Ağız-diş-çene cerrahisi",d:"Portegü, makas, pens ve sütür ekipmanları.",skill:"surgery",need:54,price:5900,xp:0,gross:60,upkeep:15,max:2},
  {id:"surgmotor",ic:"⚙️",t:"Cerrahi anguldruva ve motor",group:"Ağız-diş-çene cerrahisi",d:"Kemik ve sert doku işlemleri için cerrahi motor sistemi.",skill:"surgery",need:66,price:8200,xp:0,gross:76,upkeep:20,max:1},
  {id:"surgery",ic:"🦴",t:"Cerrahi oda",group:"Ağız-diş-çene cerrahisi",d:"Ağız, diş ve çene cerrahisi için ayrı alan.",skill:"surgery",need:78,price:11000,xp:0,gross:105,upkeep:28,max:1},
  {id:"piezo",ic:"〰️",t:"Piezo cerrahi cihazı",group:"Ağız-diş-çene cerrahisi",d:"Seçici kemik kesisi için ileri ultrasonik cerrahi sistemi.",skill:"surgery",need:90,price:16500,xp:0,gross:130,upkeep:35,max:1},
  {id:"implantkit",ic:"🦷",t:"İmplant cerrahi seti",group:"Ağız-diş-çene cerrahisi",d:"İmplant yatağı hazırlama ve cerrahi uygulama için set.",skill:"surgery",need:102,price:22000,xp:0,gross:165,upkeep:48,max:1},
  {id:"bonegraft",ic:"🧬",t:"Kemik greftleme seti",group:"Ağız-diş-çene cerrahisi",d:"Kemik augmentasyonu ve greft uygulamalarına yönelik donanım.",skill:"surgery",need:114,price:28500,xp:0,gross:205,upkeep:58,max:1},
  {id:"microkit",ic:"🔬",t:"Mikrocerrahi alet seti",group:"Ağız-diş-çene cerrahisi",d:"Hassas cerrahi işlemler için mikro aletler ve optik destek.",skill:"surgery",need:126,price:37000,xp:0,gross:255,upkeep:72,max:1},
  {id:"omfs",ic:"🏥",t:"İleri çene cerrahisi seti",group:"Ağız-diş-çene cerrahisi",d:"İleri düzey çene cerrahisi uygulamaları için kapsamlı ekipman.",skill:"surgery",need:138,price:49000,xp:0,gross:320,upkeep:95,max:1},

  {id:"probe",ic:"📏",t:"Periodontal sonda seti",group:"Periodontoloji",d:"Cep derinliği ölçümü ve periodontal değerlendirme için sonda seti.",skill:"perio",need:6,price:650,xp:0,gross:16,upkeep:4,max:2},
  {id:"scaler",ic:"〰️",t:"Ultrasonik diş taşı temizleyici",group:"Periodontoloji",d:"Periodontal işlemler için ultrasonik scaler.",skill:"perio",need:15,price:1900,xp:0,gross:28,upkeep:7,max:2},
  {id:"gracey",ic:"🪒",t:"Gracey küret seti",group:"Periodontoloji",d:"Bölgeye özel subgingival küretaj için Gracey küretleri.",skill:"perio",need:24,price:2800,xp:0,gross:37,upkeep:9,max:2},
  {id:"airflow",ic:"💨",t:"Air-flow polisaj cihazı",group:"Periodontoloji",d:"Biyofilm ve yüzey lekelerinin uzaklaştırılmasına yardımcı cihaz.",skill:"perio",need:36,price:4900,xp:0,gross:55,upkeep:14,max:1},
  {id:"rootplaning",ic:"🪥",t:"Kök yüzeyi düzleştirme seti",group:"Periodontoloji",d:"Periodontal bakım ve kök yüzeyi işlemleri için tamamlayıcı set.",skill:"perio",need:48,price:6900,xp:0,gross:72,upkeep:18,max:1},
  {id:"periosurgery",ic:"🦷",t:"Periodontal cerrahi seti",group:"Periodontoloji",d:"Flep ve periodontal cerrahi işlemleri için özel alet seti.",skill:"perio",need:60,price:10500,xp:0,gross:98,upkeep:27,max:1},
  {id:"periolaser",ic:"🔆",t:"Diyot lazer sistemi",group:"Periodontoloji",d:"Yumuşak doku uygulamalarına yönelik ileri lazer donanımı.",skill:"perio",need:78,price:18500,xp:0,gross:145,upkeep:42,max:1},
  {id:"photodynamic",ic:"✨",t:"Fotodinamik tedavi ünitesi",group:"Periodontoloji",d:"Periodontal uygulamalarda yardımcı ileri teknoloji ünitesi.",skill:"perio",need:102,price:26000,xp:0,gross:195,upkeep:58,max:1},

  {id:"apex",ic:"🎯",t:"Apeks bulucu",group:"Endodonti",d:"Çalışma uzunluğunun belirlenmesi için elektronik apeks bulucu.",skill:"endo",need:6,price:850,xp:0,gross:19,upkeep:5,max:2},
  {id:"endo",ic:"🌀",t:"Endodonti motoru",group:"Endodonti",d:"Endodonti odasının üretim kapasitesini artırır.",skill:"endo",need:15,price:2500,xp:0,gross:34,upkeep:8,max:2},
  {id:"rotary",ic:"🪛",t:"Döner eğe sistem seti",group:"Endodonti",d:"NiTi döner eğeler ve tork kontrollü kullanım ekipmanı.",skill:"endo",need:24,price:3600,xp:0,gross:45,upkeep:11,max:2},
  {id:"obturation",ic:"♨️",t:"Sıcak vertikal dolum cihazı",group:"Endodonti",d:"Kanal dolumu için ısı kontrollü obturasyon sistemi.",skill:"endo",need:36,price:5900,xp:0,gross:66,upkeep:17,max:1},
  {id:"endoheat",ic:"🔥",t:"Gutta-perka ısı kaynağı",group:"Endodonti",d:"Termoplastik dolum uygulamaları için ilave ısı sistemi.",skill:"endo",need:48,price:7600,xp:0,gross:82,upkeep:22,max:1},
  {id:"endoactivation",ic:"〰️",t:"İrrigasyon aktivasyon cihazı",group:"Endodonti",d:"Kanal irrigasyonunun aktivasyonu için ultrasonik sistem.",skill:"endo",need:60,price:9800,xp:0,gross:105,upkeep:28,max:1},
  {id:"retreatment",ic:"🧰",t:"Retreatment alet seti",group:"Endodonti",d:"Kanal yenileme ve söküm işlemleri için özel eğe ve uç seti.",skill:"endo",need:84,price:14500,xp:0,gross:138,upkeep:38,max:1},
  {id:"microscope",ic:"🔬",t:"Endodontik mikroskop",group:"Endodonti",d:"İleri endodontik işlemler için büyütme ve aydınlatma sistemi.",skill:"endo",need:120,price:26500,xp:0,gross:220,upkeep:65,max:1},

  {id:"implantplan",ic:"🗺️",t:"İmplant planlama seti",group:"İmplantoloji",d:"İmplant vakalarının planlanması için temel ölçüm ve planlama araçları.",skill:"implant",need:6,price:1600,xp:0,gross:25,upkeep:7,max:1},
  {id:"torque",ic:"🔩",t:"Tork anahtarı ve driver seti",group:"İmplantoloji",d:"İmplant komponentlerinin kontrollü sıkılması için set.",skill:"implant",need:12,price:3200,xp:0,gross:40,upkeep:10,max:2},
  {id:"implantmotor",ic:"⚙️",t:"İmplant motoru",group:"İmplantoloji",d:"İmplant cerrahisinde devir ve tork kontrollü motor sistemi.",skill:"implant",need:21,price:14500,xp:0,gross:120,upkeep:34,max:1},
  {id:"guideprinter",ic:"🖨️",t:"Cerrahi rehber yazıcısı",group:"İmplantoloji",d:"Dijital planlamaya dayalı cerrahi rehber üretimi için cihaz.",skill:"implant",need:27,price:23500,xp:0,gross:175,upkeep:52,max:1},
  {id:"guidedkit",ic:"🧭",t:"Guided surgery seti",group:"İmplantoloji",d:"Rehberli implant cerrahisi için kapsamlı frez ve kılavuz seti.",skill:"implant",need:33,price:32000,xp:0,gross:230,upkeep:70,max:1},

  {id:"tray",ic:"🥣",t:"Ölçü kaşığı seti",group:"Protetik ve restoratif",d:"Farklı çene ve ölçü tipleri için ölçü kaşığı koleksiyonu.",skill:"prostho",need:9,price:750,xp:0,gross:17,upkeep:4,max:2},
  {id:"articulator",ic:"⚖️",t:"Artikülatör",group:"Protetik ve restoratif",d:"Çene ilişkilerinin laboratuvar ortamında değerlendirilmesi için.",skill:"prostho",need:18,price:2300,xp:0,gross:33,upkeep:8,max:1},
  {id:"facebow",ic:"📐",t:"Yüz arkı seti",group:"Protetik ve restoratif",d:"Maksillanın uzaysal ilişkisinin artikülatöre aktarılması için.",skill:"prostho",need:30,price:3400,xp:0,gross:43,upkeep:11,max:1},
  {id:"vacuumformer",ic:"🧊",t:"Vakumlu plak şekillendirme cihazı",group:"Protetik ve restoratif",d:"Geçici plak ve yardımcı aparey üretimi için.",skill:"prostho",need:42,price:5100,xp:0,gross:58,upkeep:15,max:1},
  {id:"waxbench",ic:"🕯️",t:"Mum modelaj tezgâhı",group:"Protetik ve restoratif",d:"Protez modelajı ve laboratuvar hazırlıkları için.",skill:"prostho",need:54,price:7200,xp:0,gross:77,upkeep:21,max:1},
  {id:"furnace",ic:"🔥",t:"Porselen fırını",group:"Protetik ve restoratif",d:"Seramik restorasyonların laboratuvar işlemleri için.",skill:"prostho",need:72,price:13500,xp:0,gross:115,upkeep:34,max:1},
  {id:"lab",ic:"🧪",t:"Protez laboratuvarı",group:"Protetik ve restoratif",d:"Protetik çalışmalar için üretim alanı.",skill:"prostho",need:90,price:15500,xp:0,gross:145,upkeep:40,max:1},
  {id:"scanner",ic:"📡",t:"Ağız içi tarayıcı",group:"Protetik ve restoratif",d:"Dijital ölçü ve modelleme süreçlerini kliniğe taşır.",skill:"prostho",need:150,price:32000,xp:0,gross:235,upkeep:68,max:1},
  {id:"cadcam",ic:"⚙️",t:"CAD/CAM laboratuvarı",group:"Protetik ve restoratif",d:"Dijital tasarım ve üretim kapasitesini açar.",skill:"prostho",need:195,price:65000,xp:0,gross:500,upkeep:140,max:1},
  {id:"milling",ic:"💎",t:"Klinik içi freze ünitesi",group:"Protetik ve restoratif",d:"Klinik içi dijital restorasyon üretimi için üst düzey sistem.",skill:"prostho",need:240,price:82000,xp:0,gross:570,upkeep:170,max:1},

  {id:"academy",ic:"🎓",t:"Eğitim ve araştırma birimi",group:"Klinik yatırımları",d:"İleri teknoloji, eğitim ve araştırma için çok odalı merkez altyapısı.",price:85000,xp:32000,gross:620,upkeep:160,max:1}
];
CLINIC_ITEMS.forEach(t=>{ t.price=PRICE_ROUND(t.price*0.1); });
CLINIC_LANDS.forEach(t=>{ t.price=PRICE_ROUND(t.price*0.4); });
CLINIC_BUILDS.forEach(t=>{ t.price=PRICE_ROUND(t.price*0.4); });

const CLINIC_RANKS = [
  {t:"Öğrenci Muayenehanesi",xp:0,spent:0},
  {t:"Gelişen Klinik",xp:2000,spent:900},
  {t:"Uzman Klinik",xp:7000,spent:4800},
  {t:"Ağız ve Diş Sağlığı Merkezi",xp:16000,spent:18000},
  {t:"Eğitim ve Araştırma Merkezi",xp:32000,spent:51000}
];
const DAILY_TASKS = [
  {id:"games",t:"2 oyun tamamla",d:"Herhangi iki oyun modunu bitir.",need:2,reward:35},
  {id:"answers",t:"20 soruyu yanıtla",d:"Oyunlarda toplam 20 cevap ver.",need:20,reward:40},
  {id:"accuracy",t:"Bir oyunda %80 doğruluk",d:"En az %80 doğruyla bir oyun tamamla.",need:1,reward:30}
];
function freshClinic(){ return {res:{},rp:{},mgr:{},up:{},staff:[],owned:{},invested:0,lastCollect:Date.now(),totalClaimed:0,landTier:-1,buildTier:0,landInvested:0,skill:{surgery:0,endo:0,perio:0,implant:0,prostho:0},skillSeen:{}}; }
function localDayKey(){ const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; }
function freshDaily(){ return {day:localDayKey(),games:0,answers:0,accurate:0,claimed:{},contestScore:0,contestGames:0,contestCoins:0}; }

/* ---------- storage ---------- */
const DEMO = (location.hash==="#demo") || (()=>{ try{ return localStorage.getItem("tepsi.mode")==="demo"; }catch(e){ return false; } })();
const KEY = DEMO ? "tepsi.demo" : "tepsi.v2";
function freshProfile(){ return {nick:"", xp:0, coins:50, games:0, bests:{}, stats:{}, seen:{}, weak:{}, badges:{}, cards:0, onBoard:true, sel:MODS.map(m=>m.id), answered:0, correct:0,
  inv:{hint:0,half:0,time:0,shield:0,double:0}, doubleNext:false, owned:{avatar:["🦷"], title:[""], theme:["nane"]}, avatar:"🦷", title:"", theme:"nane", clinic:freshClinic(), daily:freshDaily()}; }
let S = freshProfile();
try{
  const raw = localStorage.getItem(KEY);
  if(raw){ S = Object.assign(freshProfile(), JSON.parse(raw)); }
  else { const old = localStorage.getItem("tepsi.v1"); if(old){ const o=JSON.parse(old); S.nick=o.nick||""; S.xp=o.xp||0; S.games=o.games||0; S.badges=o.badges||{}; S.coins = 50 + Math.round((o.xp||0)/10); S.onBoard=o.onBoard!==false; } }
}catch(e){}
S.inv = Object.assign({hint:0,half:0,time:0,shield:0,double:0}, S.inv||{});
S.owned = Object.assign({avatar:["🦷"], title:[""], theme:["nane"]}, S.owned||{});
const savedClinic = S.clinic && typeof S.clinic==="object" ? S.clinic : null;
const legacyClinic = !!(savedClinic && !Object.prototype.hasOwnProperty.call(savedClinic,"landTier") && Object.keys(savedClinic.owned||{}).length>0);
S.clinic = Object.assign(freshClinic(), savedClinic||{});
S.clinic.owned = Object.assign({}, S.clinic.owned||{});
S.clinic.skill = Object.assign({surgery:0,endo:0,perio:0,implant:0,prostho:0}, S.clinic.skill||{});
S.clinic.skillSeen = Object.assign({}, S.clinic.skillSeen||{});
// Önceki sürümde kliniği olan oyuncuların yatırımları korunur; eski klinikleri ücretsiz biçimde mevcut arazi/inşaat olarak tanımlanır.
if(legacyClinic){ S.clinic.landTier=0; S.clinic.buildTier=1; if(!S.clinic.owned.starter) S.clinic.owned.starter=1; }
if(!Number.isFinite(Number(S.clinic.landTier))) S.clinic.landTier=-1;
if(!Number.isFinite(Number(S.clinic.buildTier))) S.clinic.buildTier=0;
S.clinic.landInvested = Number(S.clinic.landInvested)||0;
S.daily = Object.assign(freshDaily(), S.daily||{});
S.daily.claimed = Object.assign({}, S.daily.claimed||{});
if(S.daily.day!==localDayKey()) S.daily=freshDaily();
function save(){ try{ S._savedAt=Date.now(); localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} try{ fbQueue(); }catch(e){} }
function clinicActivity(message, icon="🏗️"){
  S.activity=Array.isArray(S.activity)?S.activity:[];
  S.activity.unshift({message:String(message),icon,nick:S.nick||"Bir öğrenci",at:Date.now()});
  S.activity=S.activity.slice(0,12); S.lastClinicActivity={message:String(message).slice(0,140),icon,nick:(S.nick||"Bir öğrenci").slice(0,24),at:Date.now()}; save();
  if(!DEMO && NET.db && NET.uid && !NET.readOnly){try{NET.db.collection("clinic_activity").add({message:String(message).slice(0,140),icon,nick:(S.nick||"Bir öğrenci").slice(0,24),uid:NET.uid,at:Date.now()});}catch(e){}}
}
function dailyContestScore(){resetDaily();return Number(S.daily.contestScore||0);}

let SEL = new Set((S.sel||[]).filter(id=>MOD[id])); if(!SEL.size) MODS.forEach(m=>SEL.add(m.id));
if(DEMO && !S.demoInit){ Object.assign(S,{nick:"Demo", xp:45000, coins:150000, games:12, onBoard:false, demoInit:true}); S.clinic=Object.assign(freshClinic(),{landTier:2,buildTier:6,invested:60000,landInvested:15000,lastCollect:Date.now()-6*3600000,owned:{starter:1,unit:2,waiting:1,steri:1,xray:1,apex:1,endo:1,probe:1,scaler:1,forceps:1,elevators:1},skill:{surgery:300,endo:300,perio:300,implant:300,prostho:300}}); }
if(S.clinic && !S.clinic.decorGift){ S.clinic.decorInv=Object.assign({saksi:3,agac:1,balon:1,cicek:1},S.clinic.decorInv||{}); S.clinic.decorGift=true; }
if(!S.newMods5){ SEL.add("orto"); S.sel=[...SEL]; S.newMods5=true; }
if(!S.newMods4){ SEL.add("pato"); S.sel=[...SEL]; S.newMods4=true; }
if(!S.newMods3){ ["steril","asistan","restor","radyo"].forEach(id=>SEL.add(id)); S.sel=[...SEL]; S.newMods3=true; }

function rec(item, ok){
  try{ studyTick(ok); }catch(e){}
  try{ if(ok) progTrack("correct",1); }catch(e){}
  try{ if(ok){ const d0=(Number.isFinite(item.d)&&item.d>0)?item.d:(item.src?imgDiff(item,"name"):1); resGain(item.m, d0); } }catch(e){}
  try{ staffTick(ok); }catch(e){}
  try{ sfx(ok?"ok":"bad"); }catch(e){}
  const st = S.stats[item.m] || (S.stats[item.m]={a:0,c:0});
  st.a++; if(ok) st.c++;
  S.answered++; if(ok) S.correct++;
  S.seen[item.id] = (S.seen[item.id]||0)+1;
  if(ok) {
    if((S.weak[item.id]||0)>1) S.weak[item.id]--; else delete S.weak[item.id];
    const skillId=CLINIC_SKILL_BY_MODULE[item.m];
    if(skillId && !S.clinic.skillSeen[item.id]){
      S.clinic.skillSeen[item.id]=true;
      S.clinic.skill[skillId]=(S.clinic.skill[skillId]||0)+3;
    }
  } else S.weak[item.id]=2;
}

/* ---------- theme ---------- */
const darkMQ = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
function applyTheme(){
  const th = SHOP.theme.find(t=>t.id===S.theme) || SHOP.theme[0];
  const root = document.documentElement;
  if(th.id==="nane"){ root.style.removeProperty("--accent"); root.style.removeProperty("--accent-soft"); return; }
  let mob=false; try{ mob=IS_M(); }catch(e){}
  const dark = !mob && (root.dataset.theme==="dark" || (root.dataset.theme!=="light" && darkMQ && darkMQ.matches));
  const c = dark? th.d : th.l;
  root.style.setProperty("--accent", c);
  root.style.setProperty("--accent-soft", `color-mix(in srgb, ${c} 20%, var(--surface))`);
}
if(darkMQ && darkMQ.addEventListener) darkMQ.addEventListener("change", applyTheme);
applyTheme();

/* ---------- helpers ---------- */
const $app = document.getElementById("app");
/* boş (null/false) çocuklar sayfaya "null" yazısı olarak düşmesin */
(()=>{ const P=[Element.prototype, DocumentFragment.prototype]; ["append","prepend","replaceChildren","after","before"].forEach(fn=>P.forEach(pr=>{ const o=pr[fn]; if(typeof o!=="function"||o.__safe) return;
  const w=function(...a){ return o.apply(this, a.filter(x=>x!=null&&x!==false)); }; w.__safe=1; try{ Object.defineProperty(pr,fn,{value:w,writable:true,configurable:true}); }catch(e){} })); })();
function h(tag, attrs, ...kids){
  const el = document.createElement(tag);
  if(attrs!=null && (typeof attrs!=="object" || Array.isArray(attrs) || attrs.nodeType)){ kids.unshift(attrs); attrs=null; }
  if(attrs) for(const k in attrs){
    const v = attrs[k]; if(v==null || v===false) continue;
    if(k==="class") el.className=v;
    else if(k==="style" && typeof v==="object"){ for(const sk in v){ if(sk.startsWith("--")) el.style.setProperty(sk, v[sk]); else el.style[sk]=v[sk]; } }
    else if(k.startsWith("on")) el.addEventListener(k.slice(2),v);
    else el.setAttribute(k, v===true?"":v);
  }
  for(const c of kids.flat()){ if(c==null||c===false) continue; el.append(c.nodeType?c:document.createTextNode(String(c))); }
  return el;
}
function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; }
function fmt(n){ return Math.round(n).toLocaleString("tr-TR"); }
const CLINIC_CAP_H_0 = 4;
function clinicNetPerHour(){ const raw=clinicRawPerHour(); const e = raw<=30? raw : 30 + 5*Math.sqrt(raw-30); return Math.max(0, Math.floor(e*clinicRepMult()*(1+clinicAmbiance()/1000)*(1+facIncomeBonus()/100)*(1+clinicStars()/100)*(1+staffIncomeBonus()/100)*clinicCleanMult()*autoIncomeMult()*resIncomeMult()*prestigeIncomeMult()*studyMult()) - staffPayPerHour()); }
function clinicDailyCap(){ resetDaily(); return 400 + 2*(S.daily.gameCoins||0); }
function clinicDailyLeft(){ return Math.max(0, clinicDailyCap() - (S.daily.clinicClaimed||0)); }
const ITEM_LV_NAMES=["","Standart","Kaliteli","Profesyonel","Premium","Efsane"], ITEM_LV_COST=[0,0,.6,1.0,1.6,2.4], ITEM_LV_RANK=[0,0,0,1,2,3], ITEM_LV_MULT=[0,1,1.25,1.5,1.8,2.2];
function itemLv(id){ const v=(S.clinic && S.clinic.lv && S.clinic.lv[id])||1; return Math.max(1,Math.min(5,v)); }
function clinicUpgradeGain(it){ const lv=itemLv(it.id); if(lv>=5) return 0; const n=S.clinic.owned[it.id]||0; if(!n) return 0; const land=CLINIC_LANDS[Math.max(0,Math.min(S.clinic.landTier,CLINIC_LANDS.length-1))]; const build=CLINIC_BUILDS[Math.max(0,Math.min((S.clinic.buildTier||1)-1,CLINIC_BUILDS.length-1))]; const mult=(land?land.rate:1)*(build?build.rate:1); const raw=clinicRawPerHour(); const eff=r=>r<=30?r:30+5*Math.sqrt(r-30); const add=n*it.gross*(ITEM_LV_MULT[lv+1]-ITEM_LV_MULT[lv])*mult; return Math.max(1,Math.floor((eff(raw+add)-eff(raw))*clinicRepMult())); }
function clinicMarginal(it){ const land=CLINIC_LANDS[Math.max(0,Math.min(S.clinic.landTier,CLINIC_LANDS.length-1))]; const build=CLINIC_BUILDS[Math.max(0,Math.min((S.clinic.buildTier||1)-1,CLINIC_BUILDS.length-1))]; const mult=(land?land.rate:1)*(build?build.rate:1); const raw=clinicRawPerHour(); const eff=r=>r<=30?r:30+5*Math.sqrt(r-30); return Math.max(0,Math.floor(eff(raw+(it.gross*ITEM_LV_MULT[itemLv(it.id)]-it.upkeep)*mult)-eff(raw))); }
function clinicRawPerHour(){
  if(S.clinic.landTier<0 || S.clinic.buildTier<1) return 0;
  const base=CLINIC_ITEMS.reduce((sum,it)=>sum+Math.max(0,(S.clinic.owned[it.id]||0))*(it.gross*ITEM_LV_MULT[itemLv(it.id)]-it.upkeep),0);
  const land=CLINIC_LANDS[Math.max(0,Math.min(S.clinic.landTier,CLINIC_LANDS.length-1))];
  const build=CLINIC_BUILDS[Math.max(0,Math.min(S.clinic.buildTier-1,CLINIC_BUILDS.length-1))];
  return Math.floor(base*(land?land.rate:1)*(build?build.rate:1));
}
function clinicSpend(price){
  const due=Math.max(0,Math.floor(price));
  if(S.coins+clinicPending()<due) return false;
  collectClinicIncome();
  S.coins-=due;
  return true;
}
function clinicScene(){
  if(S.clinic.landTier<0) return {art:CLINIC_ART.plot,title:"Arsanı seç",caption:"Kendi kliniğini kurmak için önce bir arsa satın al."};
  if(S.clinic.buildTier<1) return {art:CLINIC_ART.plot,title:"Arsan hazır",caption:"Şimdi temel klinik inşaatını tamamla; ardından ekipman pazarının kilidi açılacak."};
  const hasAdvanced=(S.clinic.owned.surgery||0)>0 || (S.clinic.owned.lab||0)>0 || (S.clinic.owned.cadcam||0)>0 || (S.clinic.owned.cbct||0)>0 || (S.clinic.owned.microkit||0)>0 || (S.clinic.owned.piezo||0)>0 || (S.clinic.owned.implantmotor||0)>0 || (S.clinic.owned.scanner||0)>0;
  const hasMid=(S.clinic.owned.xray||0)>0 || (S.clinic.owned.unit2||0)>0 || (S.clinic.owned.unit||0)>=2 || (S.clinic.owned.steri||0)>0 || (S.clinic.owned.forceps||0)>0 || (S.clinic.owned.endo||0)>0 || (S.clinic.owned.scaler||0)>0 || (S.clinic.owned.rotary||0)>0 || (S.clinic.owned.articulator||0)>0;
  const tier=Math.min(3,Math.max(S.clinic.buildTier,S.clinic.landTier+1,hasAdvanced?3:hasMid?2:1));
  const art=tier===1?CLINIC_ART.building1:tier===2?CLINIC_ART.building2:CLINIC_ART.building3;
  const title=tier===1?"Öğrenci kliniğin":tier===2?"Genişleyen kliniğin":"Modern diş sağlığı merkezi";
  const caption=tier===1?"İlk odan hazır. Yeni ekipmanlar aldıkça klinik sahnesi de gelişecek.":tier===2?"Yeni tedavi alanları ve cihazlarla kliniğin büyüyor.":"İleri teknoloji ve yeni bölümler kliniğini üst seviyeye taşıdı.";
  return {art,title,caption};
}
function clinicAssetCount(){ return Object.values(S.clinic.owned||{}).reduce((a,b)=>a+(Number(b)||0),0); }
function clinicRank(){
  let i=0;
  for(let k=1;k<CLINIC_RANKS.length;k++) if(S.xp>=CLINIC_RANKS[k].xp && S.clinic.invested>=CLINIC_RANKS[k].spent) i=k;
  return {i,...CLINIC_RANKS[i],next:CLINIC_RANKS[i+1]||null};
}
function clinicElapsed(now=Date.now()){
  return Math.min(idCapH(),Math.max(0,now-(S.clinic.lastCollect||now))/3600000);
}
function clinicPending(now=Date.now()){
  const elapsed=clinicElapsed(now);
  return Math.min(clinicDailyLeft(), Math.floor(clinicNetPerHour()*elapsed));
}
function noteClinicPayment(kind,amount){
  resetDaily();
  const totals=S.daily.cashbook||(S.daily.cashbook={});
  totals[kind]=(totals[kind]||0)+amount;
}
function cashPanel(draw){
  const field=(key)=>h("b",{"data-cash":key});
  const row=(label,key)=>h("div",null,h("dt",null,label),h("dd",null,field(key)));
  const panel=h("section",{class:"cash-panel","aria-label":"Klinik kasası"},
    h("h2",null,"Klinik kasası"),h("div",{class:"cash-collect"},
      h("span",null,field("pending"),h("small",null,field("elapsed"))),
      h("button",{class:"btn sm","data-collect":"1",onclick:()=>{
        const n=collectClinicIncome(); if(!n)return;
        save();pushBoard();toast(fmt(n)+" jeton cüzdanına geçti.");draw();
      }},"Birikimi al")),
    h("h3",null,"Bugün cüzdanına giren"),h("dl",null,row("Hasta ödemeleri","patient"),row("Tahsil edilen saatlik gelir","manual"),row("Oda sorumlusunun topladığı","auto")),
    h("small",null,field("limit")));
  updateCashPanel(panel);return panel;
}
function updateCashPanel(panel){
  if(!panel)return;
  const pending=clinicPending(), mins=Math.floor(clinicElapsed()*60), t=S.daily.cashbook||{};
  const duration=mins>=60?Math.floor(mins/60)+" sa"+(mins%60?" "+mins%60+" dk":""):mins+" dk";
  const fields={pending:fmt(pending)+" jeton birikti",elapsed:duration+" · en fazla "+idCapH()+" saat",
    limit:clinicDailyLeft()>0?"Günlük tahsilat hakkı: "+fmt(clinicDailyLeft())+" jeton kaldı.":"Bugünkü tahsilat sınırına ulaştın. Ders oyunlarıyla sınırı artırabilirsin."};
  for(const key of ["patient","manual","auto"])fields[key]=fmt(t[key]||0)+" jeton";
  panel.querySelectorAll("[data-cash]").forEach(el=>{const val=fields[el.dataset.cash];if(el.textContent!==val)el.textContent=val;});
  panel.querySelector("[data-collect]").disabled=pending===0;
}
function collectClinicIncome(){
  const amount=clinicPending();
  if(amount>0){ S.coins+=amount; noteClinicPayment("manual",amount); S.clinic.totalClaimed=(S.clinic.totalClaimed||0)+amount; S.daily.clinicClaimed=(S.daily.clinicClaimed||0)+amount; }
  S.clinic.lastCollect=Date.now();
  return amount;
}
function resetDaily(){ if(S.daily.day!==localDayKey()) S.daily=freshDaily(); }
function addDailyProgress(g){
  resetDaily();
  const log=Array.isArray(g.log)?g.log:[];
  S.daily.games++;
  S.daily.answers+=log.length;
  if(log.length && log.filter(x=>x.ok).length/log.length>=.8) S.daily.accurate++;
}
let cleanups = [];
function cleanup(){ cleanups.forEach(f=>{try{f()}catch(e){}}); cleanups=[]; }
function screen(...kids){ cleanup(); $app.replaceChildren(...kids); window.scrollTo(0,0); updateTabBar(); }
function onKey(fn){ const f=e=>{ if(e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; if(document.querySelector(".modal")) return; fn(e); }; document.addEventListener("keydown",f); cleanups.push(()=>document.removeEventListener("keydown",f)); }
function every(ms, fn){ const t=setInterval(fn,ms); cleanups.push(()=>clearInterval(t)); return t; }
function modDot(mid){ const m=MOD[mid]; return h("span",{class:"dot",style:{"--hc":m.hc}}); }
function svg(path){ const s=document.createElementNS("http://www.w3.org/2000/svg","svg"); s.setAttribute("viewBox","0 0 24 24"); s.setAttribute("fill","none"); s.setAttribute("stroke","currentColor"); s.setAttribute("stroke-width","1.9"); s.setAttribute("stroke-linecap","round"); s.setAttribute("stroke-linejoin","round"); s.innerHTML=path; return s; }
const ICON = {
  gorsel:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/>',
  exam:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  quiz:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2"/><path d="M9 2h6"/>',
  kim:'<path d="M9.2 9a3 3 0 1 1 4.3 2.7c-.9.5-1.5 1.2-1.5 2.3"/><circle cx="12" cy="18" r=".6" fill="currentColor"/>',
  dy:'<path d="M4 12l3.5 3.5L13 9"/><path d="M15 9l5 5M20 9l-5 5"/>',
  esle:'<circle cx="6" cy="7" r="2.2"/><circle cx="6" cy="17" r="2.2"/><circle cx="18" cy="7" r="2.2"/><circle cx="18" cy="17" r="2.2"/><path d="M8.2 7.6l7.6 8.8M8.2 16.4l7.6-8.8"/>',
  sira:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 5.5l1.2-.8V8"/><path d="M3.8 12.6a1.2 1.2 0 1 1 2 .9L3.8 15.4h2.4"/>',
  kart:'<rect x="3" y="6" width="14" height="12" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v10"/>',
  atlas:'<path d="M4 5h6v14H4zM14 5h6v14h-6z"/><path d="M10 8h4M10 16h4"/>',
  weak:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>'
};
const MODES = {
  gorsel:{t:"Bu alet ne?", d:"Fotoğraftaki aleti tanı, ne işe yaradığını bil ya da doğru fotoğrafı seç. 10 soru, soru başı 25 sn. İpucu −25, yarı yarıya −40."},
  exam:{t:"Deneme sınavı", d:"Seçili bölümlerden karışık 25 soru: gerçek sınav provası. Zorluk puanları, süre ve jokerler hızlı sınavdakiyle aynı."},
  quiz:{t:"Hızlı sınav", d:"10 soru, soru başı 25 saniye. Zorluğa göre taban puan: kolay 70, orta 100, zor 140; hız ve seri bonusu eklenir. İpucu −25, yarı yarıya −40."},
  kim:{t:"Ben kimim?", d:"İpuçları tek tek açılır, sonunda aletin fotoğrafı çıkar. Kart 100 puanla başlar, her ipucu −20, her yanlış −25."},
  dy:{t:"Doğru mu, yanlış mı?", d:"60 saniye. Doğru +15 (seriyle daha fazla), yanlış −10."},
  esle:{t:"Eşleştir", d:"Aleti göreviyle eşle. İki set; her hata −10, hız bonusu var."},
  sira:{t:"Sırala", d:"Klinik adımları doğru sıraya diz. İlk denemede 100, ikincide 60, üçüncüde 30 puan."}
};

/* ---------- in-page confirm ---------- */
function keepScroll(fn){ const y=window.scrollY||document.documentElement.scrollTop||0; const sh=document.querySelector(".m-sheet:not([hidden]) .m-sheet-body"); const sy=sh?sh.scrollTop:0;
  fn(); requestAnimationFrame(()=>{ window.scrollTo(0,y); const s2=document.querySelector(".m-sheet:not([hidden]) .m-sheet-body"); if(s2) s2.scrollTop=sy; }); }
function ask(title, msg, yesLabel, onYes){
  const close = ()=>{ m.remove(); document.removeEventListener("keydown",esc); };
  const yes = h("button",{class:"btn",onclick:()=>{ close(); onYes(); }}, yesLabel);
  const m = h("div",{class:"modal",role:"dialog","aria-modal":"true","aria-labelledby":"askt",onclick:e=>{ if(e.target===m) close(); }},
    h("div",{class:"box"}, h("h3",{id:"askt"}, title), h("p",{class:"muted"}, msg),
      h("div",{class:"row",style:{justifyContent:"flex-end",marginTop:"18px"}}, h("button",{class:"btn ghost",onclick:close},"Vazgeç"), yes)));
  const esc = e=>{ if(e.key==="Escape") close(); };
  document.addEventListener("keydown",esc);
  document.body.append(m); yes.focus();
}
function toast(msg){ const t=h("div",{class:"toast",role:"status",onclick:e=>e.currentTarget.remove()},msg); document.body.append(t); setTimeout(()=>t.remove(),2200); }

/* ---------- picking ---------- */
function selected(pool){ return pool.filter(x=>SEL.has(x.m)); }
function pickBalanced(pool, n){
  const g = {};
  for(const it of shuffle(pool)){ (g[it.m]||(g[it.m]=[])).push(it); }
  for(const k in g) g[k].sort((a,b)=>(S.seen[a.id]||0)-(S.seen[b.id]||0));
  const keys = shuffle(Object.keys(g)); const out=[];
  while(out.length<n && keys.some(k=>g[k].length)){ for(const k of keys){ if(g[k].length && out.length<n) out.push(g[k].shift()); } }
  return shuffle(out);
}

/* ---------- class leaderboard ---------- */
const NET = {db:null, user:null, uid:null, canWrite:null, rows:null, activityRows:null, status:"loading", readOnly:false};
let activityEl=null;
async function initNet(){
  try{ if(FB.want){ NET.status="loading"; refreshBoard(); return; } }catch(e){}
  try{
    if(!window.claude || !window.claude.use){ NET.status="off"; refreshBoard(); return; }
    const [db,user] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
    NET.db=db; NET.user=user;
    if(!db){ NET.status="off"; refreshBoard(); return; }
    if(user){ try{ NET.uid = await user.id(); }catch(e){} try{ NET.canWrite = await user.can("data.write"); }catch(e){} }
    if(NET.canWrite===false) NET.readOnly=true;
    let timer = setTimeout(()=>{ if(NET.status==="loading"){ NET.status="slow"; refreshBoard(); } },10000);
    db.collection("leaderboard").orderBy("xp","desc").limit(50).onSnapshot(snap=>{
      if(!snap.metadata.fromCache) clearTimeout(timer);
      NET.rows = snap.docs.map(d=>({id:d.id, ...d.data()}));
      NET.status="ok"; refreshBoard();
    }, err=>{ clearTimeout(timer); NET.status="err"; refreshBoard(); });
    try{db.collection("clinic_activity").orderBy("at","desc").limit(12).onSnapshot(snap=>{NET.activityRows=snap.docs.map(d=>d.data()).filter(r=>r.uid!==NET.uid);refreshActivity();},()=>{});}catch(e){}
    pushBoard();
  }catch(e){ NET.status="off"; refreshBoard(); }
}
let pushing=false, pushAgain=false;
async function pushBoard(){
  if(DEMO) return;
  try{ if(FB.want){ fbQueue(); return; } }catch(e){}
  if(!NET.db || !NET.uid || NET.readOnly) return;
  if(!S.onBoard || !S.nick || S.games<1) return;
  if(pushing){ pushAgain=true; return; }
  pushing=true;
  try{
    await NET.db.doc("leaderboard/"+NET.uid).set({week:weekKey(), weekPts:leagueState().pts, tier:leagueState().tier, rep:clinicRep(), snap:clinicSnap(), nick:S.nick.slice(0,24), xp:S.xp, level:levelOf(S.xp).title, games:S.games, avatar:S.avatar||"🦷", title:S.title||"", acc:S.answered?Math.round(100*S.correct/S.answered):0, clinicRank:clinicRank().t, clinicValue:S.clinic.invested||0, clinicAssets:clinicAssetCount(), clinicBuilt:(S.clinic.buildTier||0)>0, clinicLand:(S.clinic.landTier||-1), dailyScore:Math.round(dailyContestScore()*1.25), dailyDay:localDayKey(), dailyGames:S.daily.contestGames||0, lastClinicActivity:S.lastClinicActivity||null, updatedAt:Date.now()});
  }catch(e){ if(e && e.code==="invalid_argument"){ NET.readOnly=true; refreshBoard(); } }
  pushing=false; if(pushAgain){ pushAgain=false; pushBoard(); }
}
async function removeFromBoard(){ if(!NET.db || !NET.uid || NET.readOnly) return; try{ await NET.db.doc("leaderboard/"+NET.uid).delete(); }catch(e){} }
let boardEl=null;
function refreshBoard(){ try{ socialScan(); }catch(e){} try{ if(CITY.on && CITY.sync) CITY.sync(); }catch(e){} if(boardEl && boardEl.isConnected){ const n=renderBoard(); boardEl.replaceWith(n); boardEl=n; } refreshActivity(); }
function renderBoard(){
  const box = h("section",{class:"panel","aria-labelledby":"bt"}, h("h3",{id:"bt"},"Sınıf tablosu"));
  if(NET.status==="off"){ box.append(h("p",{class:"note"},"Ortak sınıf tablosu bu ortamda çalışmıyor. Puanların bu cihazda saklanıyor; öğretmenine göndermek için Ayarlar → 📋 Skor kartım.")); return box; }
  if(NET.status==="loading"){ box.append(h("p",{class:"note"},"Tablo yükleniyor…")); return box; }
  if(NET.status==="err"){ box.append(h("p",{class:"note"},"Tablo şu an okunamıyor. Puanların bu cihazda kayıtlı.")); return box; }
  const rows = NET.rows||[];
  if(NET.status==="slow" && !rows.length) box.append(h("p",{class:"note"},"Tabloya henüz ulaşılamadı; bağlantı gelince kendiliğinden dolacak."));
  if(!rows.length && NET.status==="ok") box.append(h("p",{class:"note"},"Henüz kimse yok. Bir oyun bitir, ilk sıraya sen yerleş."));
  if(rows.length){
    const ul = h("ol",{class:"board"});
    rows.slice(0,15).forEach((r,i)=>{
      const nk = String(r.nick||"Adsız").slice(0,24);
      const av = String(r.avatar||"🦷").slice(0,8);
      const tt = String(r.title||"").slice(0,30);
      ul.append(h("li",{class: r.id===NET.uid?"me":""}, h("span",{class:"rk"},String(i+1)),
        h("span",{class:"nk"}, h("span",{class:"av","aria-hidden":"true"},av), nk, h("br"), h("span",{class:"lv"}, (tt? tt+" · ":"")+String(r.level||""))),
        h("span",{class:"xp"}, fmt(r.xp||0))));
    });
    box.append(ul);
  }
  if(NET.readOnly) box.append(h("p",{class:"note"},"Tabloyu görebiliyorsun ama puan gönderemiyorsun: sayfanın sahibinden sana “Contributor” (katkıda bulunan) erişimi vermesini iste."));
  else if(!S.nick) box.append(h("p",{class:"note"},"Tabloda görünmek için bir takma ad belirle."));
  else if(!S.onBoard) box.append(h("p",{class:"note"},"Tabloda görünmeyi kapattın; ayarlardan açabilirsin."));
  return box;
}

/* ---------- social clinic showcase + daily contest ---------- */
function renderClinicShowcase(){
 const rows=(NET.rows||[]).filter(r=>r.clinicBuilt).sort((a,b)=>(b.clinicValue||0)-(a.clinicValue||0)).slice(0,8);
 const box=h("section",{class:"panel"},h("h3",null,"🏥 Öğrenci klinikleri"),h("p",{class:"note"},"Arkadaşlarının klinik seviyesini, yatırımını ve gelişimini gör; ilham al ve yarış."));
 if(rows.length) box.append(h("div",{class:"social-grid"},...rows.map((r,i)=>h("div",{class:"social-card"},h("div",{class:"social-name"},h("span",null,["🥇","🥈","🥉"][i]||"🦷"),String(r.nick||"Adsız")),h("div",{class:"social-meta"},String(r.clinicRank||"Klinik")),h("div",{class:"social-meta"},`${fmt(r.clinicValue||0)} jeton yatırım · ${fmt(r.clinicAssets||0)} varlık`)))));
 else box.append(h("p",{class:"empty"},NET.status==="ok"?"Henüz klinik sahibi öğrenci görünmüyor; ilk kliniği sen kur!":"Bağlantı açıldığında arkadaşlarının klinikleri burada görünecek."));
 return box;
}
function renderDailyContest(){
 resetDaily();const rows=(NET.rows||[]).filter(r=>r.dailyDay===localDayKey()&&Number(r.dailyScore||0)>0).sort((a,b)=>(b.dailyScore||0)-(a.dailyScore||0)).slice(0,10);
 const box=h("section",{class:"panel"},h("h3",null,"⚡ Günlük yarışma"),h("p",{class:"note"},"Bugün tamamladığın oyun puanları günlük sıralamaya eklenir; normal jetona ek yarışma bonusu da kazanırsın."),h("div",{class:"social-card"},h("div",{class:"contest-score"},fmt(S.daily.contestScore||0)," günlük puan"),h("div",{class:"social-meta"},`${S.daily.contestGames||0} oyun · günlük bonus ${fmt(S.daily.contestCoins||0)} jeton`)));
 if(rows.length) box.append(h("ol",{class:"board"},...rows.map((r,i)=>h("li",{class:r.id===NET.uid?"me":""},h("span",{class:"rk"},String(i+1)),h("span",{class:"nk"},`${r.avatar||"🦷"} ${r.nick||"Adsız"}`,h("br"),h("span",{class:"lv"},`${r.dailyGames||0} oyun bugün`)),h("span",{class:"xp"},fmt(r.dailyScore||0))))));
 else box.append(h("p",{class:"empty"},"Bugün yarışma puanı olan ilk kişi sen ol!"));return box;
}
function renderActivityFeed(){
 const remote=[...(NET.activityRows||[]),...(NET.rows||[]).map(r=>r.lastClinicActivity).filter(Boolean)], local=(S.activity||[]).slice(0,6);
 const entries=[...remote,...local].sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,8);
 const box=h("section",{class:"panel"},h("h3",null,"📣 Klinik haberleri"),h("p",{class:"note"},"Öğrencilerin arsa, inşaat ve ekipman satın alımları."));
 if(entries.length) box.append(h("div",{class:"social-feed"},...entries.map(a=>h("div",{class:"social-feed-item"},`${a.icon||"🦷"} ${a.nick||"Bir öğrenci"}: ${a.message}`,h("small",null,new Date(a.at).toLocaleString("tr-TR"))))));
 else box.append(h("p",{class:"empty"},"Klinik satın alımları burada duyurulacak."));activityEl=box;return box;
}
function refreshActivity(){if(activityEl&&activityEl.isConnected){const next=renderActivityFeed();activityEl.replaceWith(next);activityEl=next;}}

/* ---------- home ---------- */
function playerChip(){
  const lv = levelOf(S.xp);
  const pct = lv.to ? Math.round(100*(S.xp-lv.from)/(lv.to-lv.from)) : 100;
  return h("div",{class:"player"},
    h("span",{class:"avatar","aria-hidden":"true"}, S.avatar||"🦷"),
    h("div",{class:"who"}, h("b",null, S.nick||"Takma adın yok"), h("span",null, (S.title? S.title+" · ":"")+`${lv.title} · ${fmt(S.xp)} XP`),
      h("div",{class:"xpbar",title: lv.to?`${lv.next} için ${fmt(lv.to-S.xp)} XP`:"En üst seviye","aria-hidden":"true"}, h("i",{style:{width:pct+"%"}}))),
    h("button",{class:"coinbtn",onclick:clinic,"aria-label":`${S.coins} jeton · kliniğe git`}, h("span",{"aria-hidden":"true"},"🪙 "), fmt(S.coins), h("small",null,"Klinik")),
    h("button",{class:"iconbtn view-tg",onclick:()=>setView(IS_M()?"web":"mobile"),title:IS_M()?"Web görünümüne geç":"Mobil görünüme geç","aria-label":"Görünümü değiştir"}, IS_M()?"🖥":"📱"), h("button",{class:"iconbtn",onclick:openSettings}, S.nick?"Ayarlar":"Ad belirle")
  );
}
function shiftBuild(){
  ISO_STATE.acc=Object.assign({},ISO_STATE.acc,{dev:true});
  ISO_STATE.msheet="insaat"; ISO_STATE.ctab="klinik"; clinic();
  const card=document.querySelector(".simple-dev"); if(card) card.scrollIntoView({block:"center"});
}
function shiftCard(){
  const c=S.clinic;
  if(S.firstShift==="paid" && c.buildTier>=1) return null;
  let title="Deniz’in eğitim tepsisini hazırla", label="Eğitim odasına gir", act=firstShift;
  if(S.firstShift==="paid"){
    const land=c.landTier<0, cost=land?CLINIC_LANDS[0].price:CLINIC_BUILDS[0].price;
    const missing=Math.max(0,cost-S.coins-clinicPending());
    title=land?"Kendi kliniğin için arsa al":"İlk muayene odanı aç";
    if(missing) title+=" · "+fmt(missing)+" jeton kaldı";
    act=missing?(land||S.roomGrant?()=>start("quiz"):roomCase):shiftBuild;
    label=missing?(land||S.roomGrant?"Hızlı sınava başla":"Oda desteği için vakayı çöz"):(land?"Arsa alımına git · "+fmt(cost)+" jeton":"İlk odayı açmaya git · "+fmt(cost)+" jeton");
  }
  return h("section",{class:"panel shift-card"},h("small",null,"Bugünkü vardiyam"),h("h2",null,title),h("button",{class:"btn",onclick:act},label));
}
function shiftPage(title,...content){
  CUR_TAB=null;
  screen(h("div",{class:"wrap narrow"},h("section",{class:"panel shift-page"},h("p",{class:"small muted"},"Defne Hoca · Eğitim kliniği"),h("h1",null,title),...content)));
}
function shiftHome(){ if(!S.firstShift){S.firstShift="later";save();}home(); }
function firstShift(){
  if(S.firstShift==="paid") return home();
  if(S.firstShift==="tray") return firstTray();
  shiftPage("İlk hastan geldi",h("img",{class:"shift-room",src:CLINIC_ART.building1,alt:"Eğitim kliniği"}),
    h("p",null,"Deniz ilk muayenesi için geldi. Ben Defne Hoca. Hastayı karşıla, sonra birlikte muayene tepsisini hazırlayalım."),
    h("button",{class:"btn",onclick:()=>{S.firstShift="tray";save();firstTray();}},"Deniz’i karşıla"),
    h("button",{class:"btn ghost",onclick:shiftHome},"Sonra devam et"));
}
function firstTray(){
  const need=["Ağız aynası","Muayene sondası","Presel"];
  const options=[...need,"Davye","Portegü"];
  const chosen=new Set((Array.isArray(S.trayDraft)?S.trayDraft:[]).filter(name=>options.includes(name)));
  const summary=()=>chosen.size?"Tepside: "+[...chosen].join(", "):"Tepsin boş.";
  const feedback=h("p",{role:"status"},summary());
  const picture=P.img.find(it=>it.a==="Muayene seti (ayna, sond, presel)");
  const grid=h("div",{class:"mini-grid"});
  for(const name of shuffle(options)){
    const btn=h("button",{class:"mini-item"+(chosen.has(name)?" on":""),"aria-pressed":String(chosen.has(name)),onclick:()=>{
      if(chosen.has(name)) chosen.delete(name); else chosen.add(name);
      btn.classList.toggle("on",chosen.has(name));btn.setAttribute("aria-pressed",String(chosen.has(name)));
      S.trayDraft=[...chosen];save();feedback.textContent=summary();
    }},name);grid.append(btn);
  }
  shiftPage("Deniz’in muayene tepsisi",picture?h("img",{class:"shift-photo",src:picture.src,alt:"Muayene setinin örnek fotoğrafı"}):null,
    h("p",null,"Örnek setteki üç parçayı seç: ağız aynası, muayene sondası ve presel. Seçtiğin parçaya tekrar dokunarak çıkarabilirsin."),
    grid,feedback,h("button",{class:"btn",onclick:()=>{
      if(chosen.size!==3||!need.every(n=>chosen.has(n))){feedback.textContent="Tepsiyi tekrar gözden geçir. "+[...chosen].filter(n=>!need.includes(n)).map(n=>n+" bu sette yer almıyor.").join(" ")+" Eksik: "+(need.filter(n=>!chosen.has(n)).join(", ")||"yok")+".";return;}
      if(S.firstShift!=="tray") return;
      const pack=S.tutDone?0:300;delete S.trayDraft;S.firstShift="paid";S.tutDone=true;S.coins+=90+pack;noteClinicPayment("patient",90);S.xp+=70;save();pushBoard();
      shiftPage("İlk vardiyan tamamlandı",h("p",null,"Deniz’in muayene tepsisini doğru hazırladın."),
        h("p",null,"Hasta ödemesi: 90 jeton · 70 XP"),pack?h("p",null,"Klinik kuruluş desteği: 300 jeton"):null,
        h("p",null,"Cüzdanın: "+fmt(S.coins)+" jeton"),shiftCard()||h("button",{class:"btn",onclick:clinic},"Kliniğime git"),h("button",{class:"btn ghost",onclick:home},"Ana sayfa"));
    }},"Tepsiyi teslim et"),h("button",{class:"btn ghost",onclick:shiftHome},"Ana sayfa"));
}
function roomCase(){
  if(S.clinic.landTier<0||S.clinic.buildTier>=1||S.roomGrant)return shiftBuild();
  const item=P.img.find(it=>it.a==="Muayene sondası");
  if(!item)return start("gorsel");
  const missing=()=>Math.max(0,CLINIC_BUILDS[0].price-S.coins-clinicPending());
  const feedback=h("p",{role:"status"},"");
  shiftPage("İlk oda için eğitim vakası",h("p",null,"Defne Hoca: Deniz’in tepsisinde kullandığın bu aleti tanı. Doğru seçim ilk oda için eksik "+fmt(missing())+" jetonu karşılar."),
    h("img",{class:"shift-photo",src:item.src,alt:"Tepside kullanılan alet"}),h("div",{class:"mini-grid"},shuffle(["Muayene sondası","Ağız aynası","Presel"]).map(n=>h("button",{class:"mini-item",onclick:()=>{
      if(n!==item.a){feedback.textContent="Uç biçimine tekrar bak ve yeniden seç.";return;}
      if(S.roomGrant)return;
      const amount=missing();S.roomGrant=true;S.coins+=amount;save();pushBoard();
      shiftPage("İlk oda desteğin hazır",h("p",null,"Muayene sondasını tanıdın. Cüzdanına "+fmt(amount)+" jeton kuruluş desteği eklendi."),h("button",{class:"btn",onclick:shiftBuild},"İlk odayı inşa etmeye git"));
    }},n))),feedback,h("button",{class:"btn ghost",onclick:shiftHome},"Ana sayfa"));
}
function home(){
  if(!DEMO && !S.firstShift && !S.tutDone && !S.games && !S.xp && S.clinic.landTier<0)return firstShift();
  CUR_TAB="home";
  const files = h("div",{class:"files",role:"group","aria-label":"Konular"});
  const modes = h("div",{class:"modes play3"}), studyModes = h("div",{class:"modes"});
  const allBtn = h("button",{onclick:()=>{ SEL = new Set(MODS.map(m=>m.id)); S.sel=[...SEL]; save(); renderFiles(); renderModes(); }}, "Hepsini seç");
  function renderFiles(){
    files.replaceChildren(...SECTIONS.map(sc=>{
      const on = sc.mods.every(id=>SEL.has(id));
      let a=0,c=0; sc.mods.forEach(id=>{ const st=S.stats[id]; if(st){ a+=st.a; c+=st.c; } });
      const pc = a? Math.round(100*c/a)+"% doğru" : "henüz yok";
      return h("button",{class:"file","aria-pressed":on?"true":"false",style:{"--hc":sc.hc,"--hn":sc.hn},title:`ISO ${sc.iso}`,onclick:()=>{ if(on){ if([...SEL].some(id=>!sc.mods.includes(id))) sc.mods.forEach(id=>SEL.delete(id)); } else sc.mods.forEach(id=>SEL.add(id)); S.sel=[...SEL]; save(); renderFiles(); renderModes(); }},
        h("span",{class:"handle"}, sc.iso), h("span",{class:"ferrule"}), h("span",{class:"shaft","aria-hidden":"true"}),
        h("span",{class:"nm"}, sc.name), sc.mods.length>1? h("span",{class:"sub"}, sc.mods.map(id=>SHORT[id]||MOD[id].name).join(" · ")) : null, h("span",{class:"pc"}, pc));
    }));
    const onN=SECTIONS.filter(sc=>sc.mods.every(id=>SEL.has(id))).length; const all = SEL.size===MODS.length; allBtn.disabled = all; allBtn.textContent = all? "Hepsi seçili" : `Hepsini seç (${onN}/${SECTIONS.length} bölüm seçili)`;
  }
  function modeRow(key, cls){
    const md = MODES[key];
    const n = {gorsel:selected(P.img).length+selected(P.mcq).filter(x=>x.img).length, quiz:selected(P.mcq).length, exam:selected(P.mcq).length, kim:selected(P.kim).length, dy:selected(P.tf).length, esle:selected(P.match).length, sira:selected(P.order).length}[key];
    const ok = n >= ({gorsel:4,quiz:4,exam:15,kim:2,dy:5,esle:1,sira:1}[key]);
    return h("button",{class:"mode"+(cls?" "+cls:""),disabled:!ok,onclick:()=>start(key)},
      h("span",{class:"ic"}, svg(ICON[key])),
      h("span",null, h("h3",null, md.t), h("p",null, ok? md.d : "Seçili konularda bu oyun için içerik yok; başka bir konu ekle.")),
      h("span",{class:"best"}, "En iyi", h("b",null, S.bests[key]!=null? fmt(S.bests[key]) : "—")));
  }
  function renderModes(){
    const weakN = Object.keys(S.weak).filter(id=>BYID[id] && (BYID[id].o || BYID[id].src)).length;
    modes.replaceChildren(
      modeRow("gorsel"), modeRow("exam"), modeRow("sira"));
    studyModes.replaceChildren(
      h("button",{class:"mode study",onclick:atlas},
        h("span",{class:"ic"}, svg(ICON.atlas)),
        h("span",null, h("h3",null,"Alet atlası"), h("p",null,`${selected(P.img).length} fotoğraf. İsimleri gizleyip kendini dene ya da açık hâliyle çalış.`)),
        h("span",{class:"best"},"Fotoğraf", h("b",null, String(selected(P.img).length)))),
      h("button",{class:"mode study",onclick:study},
        h("span",{class:"ic"}, svg(ICON.kart)),
        h("span",null, h("h3",null,"Bilgi kartları"), h("p",null,"Soruyu oku, kartı çevir, bilmediklerini işaretle. Her 5 kart 1 jeton.")),
        h("span",{class:"best"},"Çevrilen", h("b",null, fmt(S.cards)))),
      h("button",{class:"mode",disabled:weakN<3,onclick:()=>start("quiz",{weak:true})},
        h("span",{class:"ic"}, svg(ICON.weak)),
        h("span",null, h("h3",null,"Zayıf noktalarım"), h("p",null, weakN<3? "Yanlış yaptığın sorular burada birikir (2 kez doğru bilinince düşer). En az 3 soru olunca açılır." : "Yanlış yaptığın sorular 2 kez doğru bilinince listeden temizlenir.")),
        h("span",{class:"best"},"Bekleyen", h("b",null, String(weakN))))
    );
  }
  renderModes(); renderFiles();
  const total = P.mcq.length+P.order.length;
  boardEl = renderBoard();
  const badgeBox = h("section",{class:"panel"}, h("h3",null,"Rozetler"), h("p",{class:"note"}, `${Object.keys(S.badges).filter(k=>BADGES.some(b=>b.id===k)).length} / ${BADGES.length} açıldı`),
    h("div",{class:"badges"}, BADGES.map(b=>h("div",{class:"badge"+(S.badges[b.id]?" on":"")}, h("b",null,b.t), b.d))));
  const clinicRankNow=clinicRank();
  const clinicBox = h("section",{class:"panel shopteaser"}, h("h3",null,"🦷 Kliniğim"),
    h("p",{class:"note"}, `${clinicRankNow.t} · ${fmt(clinicNetPerHour())} jeton/saat net gelir.`),
    h("p",{class:"note"}, `${clinicAssetCount()} ekipman/alan · ${fmt(S.clinic.invested)} jeton yatırım.`),
    h("button",{class:"btn",style:{marginTop:"10px"},onclick:clinic},"Kliniğimi geliştir"));
  const shopBox = h("section",{class:"panel shopteaser"}, h("h3",null,"Mağaza"),
    h("p",{class:"note"}, `Oyunlarda her 20 puan için yaklaşık 1 jeton kazanırsın. ${fmt(S.coins)} jetonun var.`),
    h("p",{class:"note"},"Güçlendirici, avatar, unvan ve renk teması alabilirsin."),
    h("button",{class:"btn",style:{marginTop:"10px"},onclick:shop},"Mağazaya git"));

  screen(h("div",{class:"wrap"},
    h("header",{class:"top"},
      h("div",{class:"brand"}, h("span",{class:"mark","aria-hidden":"true"}, svg('<path d="M12 3v18" stroke="#fff"/><path d="M8 3h8" stroke="#fff"/>')), "Tepsi"),
      playerChip()),
    shiftCard(),
    h("section",{class:"hero"},
      h("h1",null,"Aleti tanı, malzemeyi bil, adımı sırala."),
      h("p",{class:"lede"}, `Ağız ve diş sağlığı teknikeri için ders sunumlarından ${P.img.length+P.mcq.filter(x=>x.img).length} fotoğraf ve radyograf (${P.img.length*3+P.mcq.filter(x=>x.img).length} görsel soru) ve ${total} soru. Konuları eğe saplarından seç, bir oyun aç, jeton topla.`),
      playBig(),
      h("div",{class:"endobox"},
        h("div",{class:"boxhead"}, h("b",null,"Konu kutusu"), allBtn),
        files,
        h("p",{class:"isonote"},"10 ana bölüm, sap renkleri gerçek ISO kanal eğesi renk koduyla: 06 pembe, 08 gri, 10 mor, 15 beyaz, 20 sarı, 25 kırmızı, 30 mavi, 35 yeşil, 40 siyah, 60 turuncu. Bir sapa dokununca o bölümün tüm alt konuları seçilir."))),
    h("div",{class:"cols"},
      h("section",null, h("h2",{class:"sect-t"},"Diğer oyunlar"), modes, h("div",{class:"study-sec"}, h("h2",{class:"sect-t",style:{marginTop:"18px"}},"Çalış"), studyModes)),
      h("aside",null, (setTimeout(()=>{ try{ tutorialRun(); }catch(e){} },900), null), (()=>{ try{ return coachCard(); }catch(e){ console.warn("reçete",e); return null; } })(), careerCard(), studyGoalCard(), questCard(), spinCard(), cityCard(), renderCompeteTeaser(), clinicBox, boardEl, renderDailyContest(), renderClinicShowcase(), renderActivityFeed(), badgeBox))
  ));
}

const BUILD_ID="sürüm 07.12-K39";
/* ---------- kuşbakışı izometrik klinik ---------- */
const ISO = {TW:56, TH:28, ZH:24, BX:3, BY:3, PW:27, PD:19};
const ISO_STATE = {zoom:1, px:0, py:0, sel:null, raf:0};
const SVGNS = "http://www.w3.org/2000/svg";
function isoP(x,y,z){ z=z||0; return [(x-y)*ISO.TW/2, (x+y)*ISO.TH/2 - z*ISO.ZH]; }
function ptsStr(a){ return a.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join(" "); }
function shade(hex,amt){
  const m=/^rgba?\(([^)]+)\)/.exec(String(hex).trim());
  if(m){ const p=m[1].split(/[\s,\/]+/).filter(Boolean).map(Number); const f=v=>Math.max(0,Math.min(255,Math.round(amt<0? v*(1+amt) : v+(255-v)*amt))); return `rgba(${f(p[0])},${f(p[1])},${f(p[2])},${p.length>3?p[3]:1})`; }
  let c=String(hex).replace("#",""); if(c.length===3) c=c.split("").map(x=>x+x).join("");
  const n=parseInt(c,16); const ch=[(n>>16)&255,(n>>8)&255,n&255];
  const f=v=>Math.max(0,Math.min(255,Math.round(amt<0? v*(1+amt) : v+(255-v)*amt)));
  return "#"+ch.map(v=>f(v).toString(16).padStart(2,"0")).join("");
}
function sv(tag,attrs,...kids){
  const el=document.createElementNS(SVGNS,tag);
  if(attrs) for(const k in attrs){ const v=attrs[k]; if(v==null||v===false) continue; if(k.startsWith("on")) el.addEventListener(k.slice(2),v); else el.setAttribute(k,v); }
  for(const c of kids.flat()){ if(c==null||c===false) continue; el.append(c.nodeType?c:document.createTextNode(String(c))); }
  return el;
}
const ISO_STYLE={modern:true};
function isoBox(x,y,z,w,d,hh,col,o){
  o=o||{};
  const top=[isoP(x,y,z+hh),isoP(x+w,y,z+hh),isoP(x+w,y+d,z+hh),isoP(x,y+d,z+hh)];
  const left=[isoP(x,y+d,z),isoP(x+w,y+d,z),isoP(x+w,y+d,z+hh),isoP(x,y+d,z+hh)];
  const right=[isoP(x+w,y,z),isoP(x+w,y+d,z),isoP(x+w,y+d,z+hh),isoP(x+w,y,z+hh)];
  if(!ISO_STYLE.modern){ const st=o.stroke||"rgba(20,30,35,.22)";
    return sv("g",{opacity:o.op}, sv("polygon",{points:ptsStr(left),fill:shade(col,-0.1),stroke:st,"stroke-width":.6}), sv("polygon",{points:ptsStr(right),fill:shade(col,-0.26),stroke:st,"stroke-width":.6}), sv("polygon",{points:ptsStr(top),fill:o.top||shade(col,0.1),stroke:st,"stroke-width":.6})); }
  const g=sv("g",{opacity:o.op});
  if(z<=0.001 && hh>0.12 && !o.noShadow){ const sw=Math.min(.35,hh*.22);
    g.append(sv("polygon",{points:ptsStr([isoP(x+.04,y+.04,.003),isoP(x+w+sw,y+.04,.003),isoP(x+w+sw,y+d+sw,.003),isoP(x+.04,y+d+sw,.003)]),fill:"rgba(25,45,50,.11)"})); }
  const st=o.stroke||"rgba(0,0,0,.05)";
  g.append(sv("polygon",{points:ptsStr(left),fill:shade(col,-0.05),stroke:st,"stroke-width":.4}),
    sv("polygon",{points:ptsStr(right),fill:shade(col,-0.17),stroke:st,"stroke-width":.4}),
    sv("polygon",{points:ptsStr(top),fill:o.top||shade(col,0.09),stroke:"rgba(255,255,255,.38)","stroke-width":.6}));
  return g;
}
function isoQuad(x,y,w,d,z,fill,attrs){ return sv("polygon",Object.assign({points:ptsStr([isoP(x,y,z),isoP(x+w,y,z),isoP(x+w,y+d,z),isoP(x,y+d,z)]),fill},attrs||{})); }
function faceY(x1,x2,yv,z1,z2,fill){ return sv("polygon",{points:ptsStr([isoP(x1,yv,z1),isoP(x2,yv,z1),isoP(x2,yv,z2),isoP(x1,yv,z2)]),fill}); }
function faceX(xv,y1,y2,z1,z2,fill){ return sv("polygon",{points:ptsStr([isoP(xv,y1,z1),isoP(xv,y2,z1),isoP(xv,y2,z2),isoP(xv,y1,z2)]),fill}); }
const SKIN=["#f1c9a5","#e0ac69","#c68642","#f6d7b8"];
const PANTS=["#2c3e50","#34495e","#5d4037","#1e3a5f"];
function pick(a,i){ return a[Math.abs(i)%a.length]; }
function humanBody(o){
  const g=sv("g",{class:"iso-human"});
  g.append(sv("ellipse",{cx:0,cy:0,rx:6.5,ry:3,fill:"rgba(0,0,0,.2)"}));
  const legL=sv("rect",{x:-3.4,y:-9.5,width:2.8,height:9.5,rx:1.2,fill:o.pants});
  const legR=sv("rect",{x:.6,y:-9.5,width:2.8,height:9.5,rx:1.2,fill:o.pants});
  const armL=sv("rect",{x:-6.4,y:-18.5,width:2.3,height:9,rx:1.1,fill:shade(o.shirt,-.15)});
  const armR=sv("rect",{x:4.1,y:-18.5,width:2.3,height:9,rx:1.1,fill:shade(o.shirt,-.15),class:"arm"});
  g.append(legL,legR,armL, sv("rect",{x:-4.6,y:-19.5,width:9.2,height:o.coat?14:11,rx:3,fill:o.shirt,stroke:"rgba(0,0,0,.22)","stroke-width":.5}), armR,
    sv("circle",{cx:0,cy:-23.6,r:4.3,fill:o.skin,stroke:"rgba(0,0,0,.2)","stroke-width":.5}));
  if(o.cap) g.append(sv("path",{d:"M-4.6,-24.4 Q0,-31.2 4.6,-24.4 Z",fill:o.cap}));
  else g.append(sv("path",{d:"M-4.4,-24 Q0,-30.6 4.4,-24 L4.4,-25.6 Q0,-29.6 -4.4,-25.6 Z",fill:o.hair}));
  if(o.mask) g.append(sv("rect",{x:-3.3,y:-23.3,width:6.6,height:3.3,rx:1.2,fill:"#9fd3f0"}));
  return {g,legL,legR,armL,armR};
}
function isoPerson(x,y,col,staff){
  const [sx,sy]=isoP(x,y,0);
  const b=humanBody(staff? {shirt:"#ffffff",pants:"#7fb7c9",skin:"#f1c9a5",cap:"#5fc2b0",mask:false,coat:true} : {shirt:col,pants:"#2c3e50",skin:"#f1c9a5",hair:"#3b2a20"});
  b.g.setAttribute("transform",`translate(${sx.toFixed(1)},${sy.toFixed(1)})`);
  if(staff) b.g.classList.add("staff");
  return b.g;
}
function slopeSlab(x1,z1,x2,z2,y1,y2,t,col){
  const st={stroke:"rgba(20,30,35,.22)","stroke-width":.6};
  return sv("g",null,
    sv("polygon",Object.assign({points:ptsStr([isoP(x1,y2,z1),isoP(x2,y2,z2),isoP(x2,y2,z2+t),isoP(x1,y2,z1+t)]),fill:shade(col,-.12)},st)),
    sv("polygon",Object.assign({points:ptsStr([isoP(x2,y1,z2),isoP(x2,y2,z2),isoP(x2,y2,z2+t),isoP(x2,y1,z2+t)]),fill:shade(col,-.28)},st)),
    sv("polygon",Object.assign({points:ptsStr([isoP(x1,y1,z1+t),isoP(x2,y1,z2+t),isoP(x2,y2,z2+t),isoP(x1,y2,z1+t)]),fill:shade(col,.1)},st)));
}
function dentalUnit(x,y,c,surg){
  const P=[]; const dark=shade(c,-.22), light=shade(c,.18);
  const [bx,by]=isoP(x+.55,y+.5,.004); P.push(sv("ellipse",{cx:bx,cy:by,rx:15,ry:7.5,fill:"rgba(30,50,55,.12)"}));
  P.push(isoBox(x+.38,y+.33,0,.34,.32,.05,"#dfe5e8",{noShadow:true}));
  P.push(isoBox(x+.16,y+.04,0,.17,.17,.5,"#eef2f4"));
  const [sx,sy]=isoP(x+.245,y+.125,.56);
  P.push(sv("ellipse",{cx:sx,cy:sy,rx:5.6,ry:2.9,fill:"#ffffff",stroke:"#9fb0b5","stroke-width":.6}), sv("ellipse",{cx:sx,cy:sy+.3,rx:3.4,ry:1.6,fill:"#7fc8f8"}), sv("ellipse",{cx:sx-1,cy:sy-.4,rx:1.2,ry:.5,fill:"#ffffff",opacity:.85}));
  const [hx,hy]=isoP(x+.3,y+.2,.46);
  P.push(sv("path",{d:`M${hx.toFixed(1)},${hy.toFixed(1)} q6,8 14,5`,stroke:"#546e7a","stroke-width":1.6,fill:"none","stroke-linecap":"round"}), sv("path",{d:`M${(hx+1).toFixed(1)},${(hy-2).toFixed(1)} q7,7 15,3`,stroke:"#90a4ae","stroke-width":1.3,fill:"none","stroke-linecap":"round"}));
  P.push(isoBox(x+.44,y+.4,.05,.22,.18,.16,"#8e999e"));
  P.push(isoBox(x+.36,y+.28,.2,.38,.44,.12,c,{top:light}));
  P.push(slopeSlab(x+.1,.62,x+.38,.31,y+.3,y+.7,.11,c));
  P.push(isoBox(x+.02,y+.36,.6,.11,.28,.11,dark,{top:shade(c,.05)}));
  P.push(slopeSlab(x+.74,.31,x+.99,.2,y+.32,y+.68,.1,c));
  P.push(isoBox(x+.42,y+.24,.31,.22,.05,.08,dark), isoBox(x+.42,y+.71,.31,.22,.05,.08,dark));
  P.push(isoBox(x+.88,y+.86,0,.05,.05,.78,"#cfd6d9"));
  P.push(isoBox(x+.58,y+.78,.78,.4,.22,.04,"#f4f6f7",{top:"#ffffff"}));
  ["#455a64","#90a4ae","#2c3e50","#cfd8dc"].forEach((col,k)=>P.push(isoBox(x+.62+k*.08,y+.83,.82,.03,.03,.15,col,{noShadow:true})));
  P.push(isoBox(x+.94,y+.6,.95,.04,.04,.35,"#b0bec5",{noShadow:true}), isoBox(x+.9,y+.48,1.25,.05,.34,.24,"#263238",{noShadow:true}));
  P.push(faceX(x+.95,y+.5,y+.8,1.28,1.46,"#4fc3f7"), faceX(x+.95,y+.56,y+.66,1.31,1.42,"#e1f5fe"));
  P.push(isoBox(x+.82,y+.15,0,.16,.12,.03,"#455a64",{noShadow:true}));
  P.push(isoBox(x+.73,y-.05,0,.04,.04,.24,"#90a4ae",{noShadow:true}), isoBox(x+.62,y-.16,.24,.26,.26,.06,"#37474f"));
  P.push(isoBox(x+.04,y+.08,0,.07,.07,1.48,"#cfd6d9"));
  P.push(isoBox(x+.07,y+.1,1.42,.38,.06,.05,"#cfd6d9",{noShadow:true}));
  P.push(isoBox(x+.28,y+.1,1.28,.22,.32,.13,"#f6f8f9",{noShadow:true}));
  const [lx,ly]=isoP(x+.39,y+.43,1.3);
  P.push(sv("ellipse",{cx:lx,cy:ly,rx:5.5,ry:2.6,fill:"#fff4c2",stroke:"#e0c766","stroke-width":.5}), sv("ellipse",{cx:lx,cy:ly,rx:2.4,ry:1.1,fill:"#ffffff"}));
  if(surg) P.push(isoBox(x+.55,y+.4,1.62,.42,.42,.1,"#ffffff",{top:"#fff6c8",noShadow:true}), isoBox(x+.74,y+.58,1.72,.04,.04,.6,"#cfd6d9",{noShadow:true}));
  return sv("g",null,P);
}
function autoclaveShape(x,y){
  const g=sv("g",null, isoBox(x+.08,y+.15,0,.84,.64,.08,"#b9c4c8"), isoBox(x+.1,y+.17,.08,.8,.6,.52,"#e3e8ea"));
  const circ=(r)=>{ const pts=[]; for(let k=0;k<18;k++){ const a=k/18*Math.PI*2; pts.push(isoP(x+.44+r*Math.cos(a), y+.77, .34+r*Math.sin(a))); } return ptsStr(pts); };
  g.append(sv("polygon",{points:circ(.18),fill:"#8a989d",stroke:"#5d686c","stroke-width":.8}), sv("polygon",{points:circ(.12),fill:"#c7d3d8"}));
  g.append(faceY(x+.7,x+.86,y+.77,.4,.5,"#2a3f55"), faceY(x+.72,x+.76,y+.77,.2,.24,"#2ecc71"));
  return g;
}

const ISO_SHAPES = {
  chair:(x,y,c)=>dentalUnit(x,y,c,false),
  surgchair:(x,y,c)=>dentalUnit(x,y,c,true),
  cabinet:(x,y,c)=>sv("g",null, isoBox(x+.05,y+.08,0,.9,.4,.62,c||"#eef2f3",{top:"#d9e2e5"}), isoQuad(x+.3,y+.14,.36,.26,.625,"#b8c7cc"), isoBox(x+.46,y+.1,.62,.04,.04,.16,"#9aa5a9"), faceY(x+.1,x+.48,y+.48,.08,.5,"#e3eaed"), faceY(x+.52,x+.9,y+.48,.08,.5,"#e3eaed")),
  device:(x,y,c)=>sv("g",null, isoBox(x+.24,y+.28,0,.04,.04,.42,"#8e999e"), isoBox(x+.72,y+.28,0,.04,.04,.42,"#8e999e"), isoBox(x+.24,y+.7,0,.04,.04,.42,"#8e999e"), isoBox(x+.72,y+.7,0,.04,.04,.42,"#8e999e"), isoBox(x+.2,y+.25,.42,.6,.5,.05,"#dfe6e9"), isoBox(x+.27,y+.3,.47,.45,.38,.3,c||"#dfe7ea"), isoBox(x+.32,y+.29,.77,.32,.05,.2,"#1f3550")),
  set:(x,y,c)=>sv("g",null, isoBox(x+.12,y+.18,0,.76,.58,.5,"#e3e9eb",{top:"#cdd8db"}),
    isoBox(x+.2,y+.26,.5,.58,.1,.035,c), isoBox(x+.2,y+.44,.5,.58,.1,.035,shade(c,.25)), isoBox(x+.2,y+.6,.5,.42,.08,.035,shade(c,-.2))),
  autoclave:(x,y)=>autoclaveShape(x,y),
  xray:(x,y)=>sv("g",null, isoBox(x+.42,y+.42,0,.14,.14,1.45,"#d8dee0"), isoBox(x+.18,y+.3,1.28,.5,.3,.24,"#f2f4f5"), isoBox(x+.2,y+.55,1.2,.16,.16,.16,"#8fa0a6")),
  cbct:(x,y)=>sv("g",null, isoBox(x+.05,y+.05,0,.9,.9,.1,"#9aa5a9"), isoBox(x+.1,y+.1,.1,.8,.22,1.35,"#f4f6f7"), isoBox(x+.15,y+.32,1.05,.7,.42,.24,"#f4f6f7"), faceY(x+.3,x+.7,y+.74,1.08,1.25,"#2a3f55")),
  sofa:(x,y,c)=>sv("g",null, isoBox(x+.05,y+.3,0,.9,.55,.22,c), isoBox(x+.05,y+.3,.22,.9,.14,.28,shade(c,-.1)), isoBox(x+.05,y+.44,.22,.1,.41,.12,shade(c,-.1)), isoBox(x+.85,y+.44,.22,.1,.41,.12,shade(c,-.1))),
  desk:(x,y)=>sv("g",null, isoBox(x+.05,y+.35,0,1.9,.5,.55,"#b98b5e",{top:"#d9b48a"}), isoBox(x+.05,y+.35,0,.45,.5,.58,"#a97c50",{top:"#d9b48a"}), isoBox(x+1.1,y+.4,.55,.4,.06,.32,"#22303a")),
  bench:(x,y,c)=>sv("g",null, isoBox(x+.05,y+.1,0,.9,.75,.5,"#e9e3d3",{top:"#f6f1e6"}), isoBox(x+.3,y+.3,.5,.3,.25,.18,c||"#b9c6cc")),
  furnace:(x,y)=>sv("g",null, isoBox(x+.15,y+.2,0,.7,.6,.7,"#5b6266"), faceY(x+.3,x+.7,y+.8,.2,.5,"#ff9a3c")),
  milling:(x,y)=>sv("g",null, isoBox(x+.08,y+.12,0,.84,.72,.9,"#e7ecef"), faceY(x+.2,x+.8,y+.84,.25,.75,"#3b5566"), faceY(x+.42,x+.58,y+.84,.35,.5,"#ffb347")),
  printer:(x,y)=>sv("g",null, isoBox(x+.2,y+.25,0,.6,.5,.75,"#2f3b40"), faceY(x+.28,x+.72,y+.75,.15,.6,"#8fd3ff")),
  microscope:(x,y)=>sv("g",null, isoBox(x+.3,y+.3,0,.36,.36,.08,"#6f7a7f"), isoBox(x+.43,y+.43,.08,.08,.08,1.1,"#9aa5a9"), isoBox(x+.18,y+.36,.98,.5,.12,.08,"#9aa5a9"), isoBox(x+.12,y+.3,.72,.2,.2,.26,"#eef1f2")),
  academy:(x,y)=>sv("g",null, isoBox(x+.1,y+.2,0,1.8,.5,.45,"#c8a274",{top:"#dfc39c"}), isoBox(x+.6,y+.25,.45,.5,.06,.3,"#22303a"), isoBox(x+1.2,y+.25,.45,.5,.06,.3,"#22303a")),
  plant:(x,y)=>{ const [sx,sy]=isoP(x+.5,y+.5,.62); return sv("g",null, isoBox(x+.38,y+.38,0,.24,.24,.24,"#b5653d"), sv("circle",{cx:sx,cy:sy,r:9,fill:"#3f9a5a"}), sv("circle",{cx:sx-4,cy:sy-4,r:6,fill:"#5cb878"})); },
  crate:(x,y)=>sv("g",null, isoBox(x+.15,y+.15,0,.7,.7,.45,"#c49a6c"), isoBox(x+.3,y+.25,.45,.45,.45,.3,"#d4ab7c"))
};
const ISO_ROOMS = [
  {id:"op1",t:"Muayene odası 1",x:0,y:0,w:4,d:5,tier:1,door:"s",floor:"#d9eef0",ic:"🪑"},
  {id:"steri",t:"Sterilizasyon",x:4,y:0,w:3,d:5,tier:4,door:"s",floor:"#e3ecf5",ic:"♨️"},
  {id:"xray",t:"Röntgen",x:7,y:0,w:3,d:5,tier:5,door:"s",floor:"#e8e4f2",ic:"🩻"},
  {id:"op2",t:"Muayene odası 2",x:10,y:0,w:3,d:5,tier:6,door:"s",floor:"#dcecf7",ic:"🪥"},
  {id:"lab",t:"Protez laboratuvarı",x:13,y:0,w:3,d:5,tier:8,door:"s",floor:"#f3ead8",ic:"🧪"},
  {id:"reception",t:"Kabul ve bekleme",x:0,y:7,w:5,d:5,tier:1,door:"n",floor:"#f4ead9",ic:"🛋️"},
  {id:"endo",t:"Endodonti",x:5,y:7,w:3,d:5,tier:6,door:"n",floor:"#e2eefa",ic:"🌀"},
  {id:"perio",t:"Periodontoloji",x:8,y:7,w:3,d:5,tier:6,door:"n",floor:"#f6efd6",ic:"🪒"},
  {id:"surgery",t:"Cerrahi",x:11,y:7,w:3,d:5,tier:7,door:"n",floor:"#f6e0dd",ic:"🦴"},
  {id:"implant",t:"İmplantoloji",x:14,y:7,w:2,d:5,tier:7,door:"n",floor:"#ece3f7",ic:"🔩"},
  {id:"academy",t:"Eğitim ve araştırma birimi",x:17,y:0,w:4,d:12,tier:10,door:"w",floor:"#e9f1e4",ic:"🎓"},
  {id:"rest",t:"Personel dinlenme odası",x:16,y:0,w:3,d:3,tier:3,door:"w",floor:"#efe3d3",ic:"☕"}
];
const ISO_ITEM = {
  starter:["op1","chair","#2aa58f"], unit:["op1","chair","#2aa58f"], unit2:["op2","chair","#3b82c4"],
  waiting:["reception","sofa","#7b6cc2"], assistant:["reception","staff"], digital:["reception","device","#cfe0ea"],
  steri:["steri","autoclave"], xray:["xray","xray"], cbct:["xray","cbct"],
  forceps:["surgery","set","#c0392b"], elevators:["surgery","set","#a93226"], luxators:["surgery","set","#cd6155"], rootpicks:["surgery","set","#922b21"],
  suture:["surgery","set","#5d6d7e"], surgmotor:["surgery","device","#f2d7d5"], surgery:["surgery","surgchair","#c0392b"], piezo:["surgery","device","#fae5d3"],
  implantkit:["implant","set","#8e5bd6"], bonegraft:["surgery","set","#d5a6bd"], microkit:["surgery","set","#7f8c8d"], omfs:["surgery","cabinet","#f2f3f4"],
  probe:["perio","set","#d4a017"], scaler:["perio","device","#fdebd0"], gracey:["perio","set","#b9770e"], airflow:["perio","device","#d6eaf8"],
  rootplaning:["perio","set","#f5b041"], periosurgery:["perio","set","#ca6f1e"], periolaser:["perio","device","#fadbd8"], photodynamic:["perio","device","#e8daef"],
  apex:["endo","device","#d6eaf8"], endo:["endo","device","#d1f2eb"], rotary:["endo","set","#2e86c1"], obturation:["endo","device","#fdebd0"],
  endoheat:["endo","device","#fadbd8"], endoactivation:["endo","device","#e8f8f5"], retreatment:["endo","set","#1b4f72"], microscope:["endo","microscope"],
  implantplan:["implant","set","#a569bd"], torque:["implant","set","#7d3c98"], implantmotor:["implant","device","#ebdef0"], guideprinter:["implant","printer"], guidedkit:["implant","set","#bb8fce"],
  tray:["lab","set","#2e6fd8"], articulator:["lab","bench","#c9b37e"], facebow:["lab","set","#5499c7"], vacuumformer:["lab","device","#d6eaf8"],
  waxbench:["lab","bench","#e59866"], furnace:["lab","furnace"], lab:["lab","bench","#aab7b8"], scanner:["lab","device","#d5f5e3"],
  cadcam:["lab","milling"], milling:["lab","milling"], academy:["academy","academy"]
};
const SPEC_ROOMS = new Set(["endo","perio","surgery","implant"]);
const ISO_CLINICAL = new Set(["endo","perio","surgery","implant"]);
/* 2B klinik görünümü kaldırıldı: 3B açılamazsa kısa bir bilgi kartı gösterilir, klinik panelleri çalışmaya devam eder */
function renderClinicIso(opts){ opts=opts||{}; return clinicNoGL(opts); }
function clinicNoGL(opts){ opts=opts||{};
  return h("div",{class:"iso-wrap c3d-wrap nogl"}, opts.toolbar||null, h("div",{class:"nogl-box"}, h("div",{class:"nogl-ic","aria-hidden":"true"},"🧊"),
    h("b",null,"3B klinik görünümü açılamadı"),
    h("p",{class:"small muted"},"Tarayıcın 3B grafiği şu an açamadı. Hastalar, kasa, ekipman, tesisler ve diğer bölümler aşağıda çalışmaya devam eder. Sayfayı yenilemeyi ya da Chrome veya Safari’nin güncel sürümünü dene."),
    opts.readOnly? null : h("button",{class:"btn",onclick:()=>{ ISO_STATE.mode3d=true; ISO_STATE.glLost=0; try{ WEBGL_OK=null; }catch(e){} if(opts.redraw) opts.redraw(); else location.reload(); }},"↻ Tekrar dene"))); }

function renderDemoTools(redraw){
  const c=S.clinic;
  const b=(label,fn)=>h("button",{class:"btn sm ghost",onclick:()=>{fn();save();redraw();}},label);
  return h("section",{class:"clinic-panel demo-tools"},
    h("h2",null,"🧪 Demo araçları"),
    h("p",{class:"small muted"},"Sadece demo modunda görünür. Kuşbakışı kliniğin her aşamasını hızlıca denemek için; gerçek ilerlemeni etkilemez."),
    h("div",{class:"demo-row"}, h("b",null,`Arsa: ${c.landTier<0?"yok":(c.landTier+1)+"/"+CLINIC_LANDS.length}`), b("◀ Arsa",()=>{c.landTier=Math.max(-1,c.landTier-1); if(c.landTier<0) c.buildTier=0;}), b("Arsa ▶",()=>{c.landTier=Math.min(CLINIC_LANDS.length-1,c.landTier+1);})),
    h("div",{class:"demo-row"}, h("b",null,`İnşaat: ${c.buildTier}/${CLINIC_BUILDS.length}`), b("◀ Aşama",()=>{c.buildTier=Math.max(0,c.buildTier-1);}), b("Aşama ▶",()=>{ if(c.landTier<0) c.landTier=0; c.buildTier=Math.min(CLINIC_BUILDS.length,c.buildTier+1); if(c.buildTier>=1) c.owned.starter=1; }), b("Hepsini bitir",()=>{ if(c.landTier<0) c.landTier=0; c.buildTier=CLINIC_BUILDS.length; c.owned.starter=1; })),
    h("div",{class:"demo-row"}, b("Tüm ekipmanı kur",()=>{ CLINIC_ITEMS.forEach(it=>{c.owned[it.id]=it.max;}); }), b("Ekipmanı boşalt",()=>{ c.owned={}; if(c.buildTier>=1) c.owned.starter=1; }), b("+50.000 jeton",()=>{S.coins+=50000;}), b("🏭 Tesisleri kur (Sv3)",()=>{ S.facExp=true; S.fac={}; FAC.forEach(F=>{ S.fac[F.id]={lv:3,last:Date.now()-5*3600000,maint:F.kind==="maint"?0:Date.now()}; }); S.fac.turizm.last=0; }), b("Tesisleri kaldır",()=>{ S.facExp=false; S.fac={}; }), b("✨ Ekipmanı Efsane yap",()=>{ c.lv={}; CLINIC_ITEMS.forEach(it=>{ c.lv[it.id]=5; }); }), b("Seviyeleri sıfırla",()=>{ c.lv={}; }), b("🎁 Her dekordan 2",()=>{ c.decorInv=c.decorInv||{}; Object.keys(DECOR).forEach(k=>{ c.decorInv[k]=(c.decorInv[k]||0)+2; }); }), b("🎲 Rastgele olay",()=>{ const E=evState(); E.cur=null; const ks=Object.keys(EVENTS).filter(k=>k!=="elektrik"||facLv("enerji")===0); evStart(ks[Math.floor(Math.random()*ks.length)]); }), b("6 saat gelir biriktir",()=>{c.lastCollect=Date.now()-6*3600000;}), b(ISO_STATE.night?"☀️ Gündüz":"🌙 Gece",()=>{ISO_STATE.night=!ISO_STATE.night;})));
}

function isoCar(x,y,col,along){
  return along? sv("g",null, isoBox(x,y,0,1.1,.55,.25,col), isoBox(x+.25,y+.05,.25,.55,.45,.18,shade(col,.25)))
              : sv("g",null, isoBox(x,y,0,.55,1.1,.25,col), isoBox(x+.05,y+.25,.25,.45,.55,.18,shade(col,.25)));
}

/* ---------- prestij süslemeleri ve ürün çizimleri ---------- */
const FLOWER_COLS=["#e74c3c","#f1c40f","#e84393","#9b59b6","#ff7f50","#ffffff"];
function isoFlowers(x,y,seed){ const g=sv("g"); for(let i=0;i<4;i++){ const [sx,sy]=isoP(x+(i%2)*.22+.06, y+Math.floor(i/2)*.22+.06, .14); g.append(sv("circle",{cx:sx,cy:sy+2.5,r:2,fill:"#3f9a5a"}), sv("circle",{cx:sx,cy:sy,r:2.3,fill:FLOWER_COLS[(seed+i)%FLOWER_COLS.length]}), sv("circle",{cx:sx,cy:sy,r:.8,fill:"#fff59d"})); } return g; }
function flowerBed(x,y,w,seed){ const g=sv("g",null, isoBox(x,y,0,w,.5,.12,"#8d6e63",{top:"#5d8a4a"})); for(let i=0;i<Math.floor(w/.5);i++) g.append(isoFlowers(x+i*.5,y+.02,seed+i)); return g; }
function isoFlag(x,y,col){ const g=sv("g",null, isoBox(x,y,0,.06,.06,2.2,"#cfd6d9")); g.append(faceY(x+.06,x+.8,y+.06,1.7,2.15,col)); return g; }
function toothStatue(x,y){
  const [sx,sy]=isoP(x+.5,y+.5,.6);
  return sv("g",null, isoBox(x,y,0,1,1,.6,"#b9c6cc",{top:"#dfe6e9"}),
    sv("path",{d:`M${sx-11},${sy-4} Q${sx-13},${sy-30} ${sx-4},${sy-30} Q${sx},${sy-26} ${sx+4},${sy-30} Q${sx+13},${sy-30} ${sx+11},${sy-4} L${sx+7},${sy+2} L${sx+3},${sy-8} L${sx-3},${sy-8} L${sx-7},${sy+2} Z`,fill:"#ffffff",stroke:"#9fb0b5","stroke-width":1}),
    sv("path",{d:`M${sx-7},${sy-24} Q${sx-4},${sy-27} ${sx-1},${sy-24}`,stroke:"#d6eef8","stroke-width":1.5,fill:"none"}));
}
function painting(x,yv,seed){ const cols=[["#f6c667","#2a9d8f"],["#e76f51","#264653"],["#8ecae6","#ffb703"],["#cdb4db","#ffafcc"]][seed%4];
  return sv("g",null, faceY(x,x+.62,yv,.72,1.2,"#6d4c41"), faceY(x+.05,x+.57,yv,.76,1.16,cols[0]), faceY(x+.12,x+.4,yv,.8,.98,cols[1])); }
function itemThumb(it){
  const m=ISO_ITEM[it.id]||["","device","#dfe7ea"]; const shape=m[1];
  const wide = shape==="desk"||shape==="academy" ? 2.1 : 1.1;
  const g = shape==="staff"? isoPerson(.5,.6,"#ffffff",true) : (ISO_SHAPES[shape]||ISO_SHAPES.device)(0,0,m[2]);
  const hz={chair:1.5,surgchair:1.8,xray:1.6,cbct:1.5,microscope:1.25,milling:.95,furnace:.75,printer:.8,staff:1.25,cabinet:.85,autoclave:.65,device:.85,set:.6,bench:.7,sofa:.55,desk:.9,academy:.8}[shape]||1;
  const pts=[isoP(0,0,0),isoP(wide-.1,0,0),isoP(wide-.1,1,0),isoP(0,1,0),isoP(0,0,hz),isoP(wide-.1,0,hz),isoP(0,1,hz)];
  const xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]);
  const vb=[Math.min(...xs)-3, Math.min(...ys)-3, Math.max(...xs)-Math.min(...xs)+6, Math.max(...ys)-Math.min(...ys)+6].map(v=>v.toFixed(1)).join(" ");
  return sv("svg",{viewBox:vb,role:"img","aria-label":it.t,preserveAspectRatio:"xMidYMid meet"}, isoQuad(0,0,wide-.1,1,0,"#e3f1ec",{stroke:"#c9dfd7"}), g);
}

/* ---------- oda detayları, zemin dokusu, canlı çevre ---------- */
function pl(a,b){ return {x1:a[0].toFixed(1),y1:a[1].toFixed(1),x2:b[0].toFixed(1),y2:b[1].toFixed(1)}; }
function titled(g,t){ g.append(sv("title",null,t)); return g; }
function waterCooler(x,y){ return titled(sv("g",null, isoBox(x,y,0,.3,.3,.65,"#ecf0f1"), isoBox(x+.05,y+.05,.65,.2,.2,.3,"#85c1e9",{op:.85})),"Su sebili"); }
function coffeeTable(x,y){ return titled(sv("g",null, isoBox(x,y,0,.7,.45,.22,"#a1683a",{top:"#c08552"}), isoBox(x+.1,y+.08,.22,.22,.16,.02,"#e74c3c"), isoBox(x+.38,y+.12,.22,.2,.14,.02,"#3498db")),"Dergi sehpası"); }

/* ---------- dekorasyon (Hay Day tarzı yerleştirme) ---------- */
function balloons(x,y){ const [bx,by]=isoP(x+.5,y+.5,.05); const cols=["#e74c3c","#f1c40f","#3498db","#e84393","#2ecc71"]; const g=sv("g",null, isoBox(x+.42,y+.42,0,.16,.16,.08,"#7f8c8d"));
  cols.forEach((c,i)=>{ const ox=(i-2)*6, oy=-40-((i*7)%13); g.append(sv("line",{x1:bx,y1:by,x2:bx+ox,y2:by+oy+7,stroke:"#7f8c8d","stroke-width":.6}), sv("ellipse",{cx:bx+ox,cy:by+oy,rx:5,ry:6.5,fill:c,stroke:"rgba(0,0,0,.2)","stroke-width":.5})); }); return g; }
function bookshelf(x,y){ const g=sv("g",null, isoBox(x+.1,y+.3,0,.8,.32,1.05,"#8d6e63",{top:"#a1887f"}));
  const cols=["#c0392b","#2980b9","#27ae60","#f39c12","#8e44ad","#16a085"]; for(let r=0;r<3;r++) for(let i=0;i<5;i++) g.append(faceY(x+.14+i*.15,x+.25+i*.15,y+.62,.08+r*.33,.32+r*.33,cols[(i+r*2)%6])); return g; }
function infoBoard(x,y){ return sv("g",null, isoBox(x+.15,y+.45,0,.05,.05,1.1,"#7f8c8d"), isoBox(x+.8,y+.45,0,.05,.05,1.1,"#7f8c8d"), faceY(x+.1,x+.9,y+.5,.55,1.15,"#ffffff"), faceY(x+.15,x+.5,y+.5,.62,1.08,"#aed6f1"), faceY(x+.55,x+.85,y+.5,.62,.85,"#f9e79f"), faceY(x+.55,x+.85,y+.5,.9,1.08,"#abebc6")); }
/* ---- yazlık / sahil dekorları (2B) ---- */
function d2Lounger(x,y,c){ return sv("g",null, isoBox(x+.12,y+.2,0,.76,.36,.12,"#eceff1"), isoBox(x+.15,y+.22,.12,.5,.32,.04,c||"#29b6f6"), isoBox(x+.6,y+.22,.12,.22,.32,.28,c||"#29b6f6")); }
function d2BeachSet(x,y){ const ap=isoP(x+.5,y+.5,1.7), c=[isoP(x+.5,y-.1,1.3),isoP(x+1.1,y+.5,1.3),isoP(x+.5,y+1.1,1.3),isoP(x-.1,y+.5,1.3)];
  const tri=(a,b,col)=>sv("polygon",{points:ptsStr([a,b,ap]),fill:col,stroke:"rgba(0,0,0,.15)","stroke-width":.5});
  return sv("g",null, d2Lounger(x,y+.3,"#ff7043"), isoBox(x+.48,y+.48,0,.04,.04,1.3,"#eceff1"), tri(c[0],c[1],"#fdd835"), tri(c[1],c[2],"#ffffff"), tri(c[2],c[3],"#fdd835"), tri(c[3],c[0],"#ffffff")); }
function d2Ring(x,y){ const [cx,cy]=isoP(x+.5,y+.5,.8); return sv("g",null, isoBox(x+.45,y+.4,0,.1,.1,1.1,"#8d6e63"), sv("circle",{cx,cy,r:7,fill:"none",stroke:"#e53935","stroke-width":3.5,"stroke-dasharray":"5 4"}), sv("circle",{cx,cy,r:7,fill:"none",stroke:"#ffffff","stroke-width":3.5,"stroke-dasharray":"4 5","stroke-dashoffset":"4"})); }
function d2Anchor(x,y){ const [cx,cy]=isoP(x+.5,y+.5,1.0); return sv("g",null, isoBox(x+.2,y+.2,0,.6,.6,.25,"#cfd2cd"), sv("text",{x:cx,y:cy+6,"text-anchor":"middle","font-size":"22",fill:"#37474f"},"⚓")); }
function d2Dolphin(x,y){ const [cx,cy]=isoP(x+.5,y+.5,1.1); return sv("g",null, isoBox(x+.12,y+.12,0,.76,.76,.22,"#cfd2cd"), isoQuad(x+.2,y+.2,.6,.6,.23,"#4fc3f7"), sv("text",{x:cx,y:cy+6,"text-anchor":"middle","font-size":"20"},"🐬")); }
function d2Light(x,y){ return sv("g",null, isoBox(x+.3,y+.3,0,.4,.4,.2,"#8d8f8a"), isoBox(x+.38,y+.38,.2,.24,.24,.35,"#d32f2f"), isoBox(x+.38,y+.38,.55,.24,.24,.35,"#ffffff"), isoBox(x+.38,y+.38,.9,.24,.24,.35,"#d32f2f"), isoBox(x+.36,y+.36,1.25,.28,.28,.18,"#fff59d")); }
function d2Surf(x,y){ return sv("g",null, isoBox(x+.15,y+.4,0,.12,.08,1.1,"#ff7043"), isoBox(x+.42,y+.4,0,.12,.08,1.2,"#29b6f6"), isoBox(x+.69,y+.4,0,.12,.08,1.0,"#fdd835"), isoBox(x+.1,y+.5,0,.8,.12,.15,"#8d6e63")); }
function d2Hammock(x,y){ return sv("g",null, isoBox(x+.05,y+.45,0,.08,.08,1.2,"#8d6e63"), isoBox(x+.87,y+.45,0,.08,.08,1.2,"#8d6e63"), isoBox(x+.12,y+.42,.55,.76,.16,.06,"#ffb74d")); }
function d2Ice(x,y){ return sv("g",null, isoBox(x+.15,y+.25,0,.7,.45,.6,"#ffffff",{top:"#81d4fa"}), isoBox(x+.15,y+.25,.6,.7,.45,.05,"#f48fb1"), isoBox(x+.45,y+.45,.65,.04,.04,.6,"#eceff1"), isoBox(x+.25,y+.3,1.2,.5,.35,.06,"#ff7043")); }
function umbrellaTable(x,y){ const ap=isoP(x+.5,y+.5,1.62), c=[isoP(x+.5,y-.05,1.25),isoP(x+1.05,y+.5,1.25),isoP(x+.5,y+1.05,1.25),isoP(x-.05,y+.5,1.25)];
  const tri=(a,b,col)=>sv("polygon",{points:ptsStr([a,b,ap]),fill:col,stroke:"rgba(0,0,0,.15)","stroke-width":.5});
  return sv("g",null, isoBox(x+.05,y+.4,0,.22,.22,.25,"#3498db"), isoBox(x+.72,y+.4,0,.22,.22,.25,"#3498db"), isoBox(x+.3,y+.3,0,.4,.4,.42,"#ecf0f1"), isoBox(x+.48,y+.48,.42,.04,.04,1.1,"#7f8c8d"),
    tri(c[0],c[1],"#e74c3c"), tri(c[1],c[2],"#ffffff"), tri(c[2],c[3],"#e74c3c"), tri(c[3],c[0],"#ffffff")); }
function aquariumShape(x,y){ const [fx,fy]=isoP(x+.5,y+.5,.7); return sv("g",null, isoBox(x+.1,y+.25,0,.8,.45,.45,"#6d4c41"), isoBox(x+.12,y+.27,.45,.76,.41,.45,"#7fc8f8",{op:.8}), sv("circle",{cx:fx-4,cy:fy,r:1.8,fill:"#ff7f50"}), sv("circle",{cx:fx+4,cy:fy-4,r:1.5,fill:"#f1c40f"}), sv("circle",{cx:fx+1,cy:fy+3,r:1.3,fill:"#e84393"})); }
function vending(x,y){ return sv("g",null, isoBox(x+.15,y+.2,0,.7,.55,1.2,"#27ae60",{top:"#2ecc71"}), faceY(x+.2,x+.62,y+.75,.35,1.08,"#d6f5e3"), faceY(x+.25,x+.35,y+.75,.85,.98,"#e74c3c"), faceY(x+.4,x+.5,y+.75,.85,.98,"#f1c40f"), faceY(x+.25,x+.35,y+.75,.6,.73,"#f39c12"), faceY(x+.4,x+.5,y+.75,.6,.73,"#3498db"), faceY(x+.66,x+.8,y+.75,.6,.9,"#1e8449")); }
function playground(x,y){ return sv("g",null, isoQuad(x,y,1,1,.022,"#f6d365"), isoBox(x+.1,y+.15,0,.3,.3,.75,"#e74c3c"), slopeSlab(x+.4,.72,x+.95,.05,y+.18,y+.42,.06,"#3498db"),
  ...[[.3,.75,"#e74c3c"],[.55,.8,"#f1c40f"],[.75,.7,"#2ecc71"],[.45,.6,"#9b59b6"]].map(([a,b,c])=>{ const [px,py]=isoP(x+a,y+b,.08); return sv("circle",{cx:px,cy:py,r:3,fill:c}); })); }
const DECOR={
 saksi:{t:"Saksı çiçeği",p:60,rk:0,a:2,draw:(x,y)=>flowerPot(x,y,3)},
 balon:{t:"Balon demeti",p:70,rk:0,a:2,draw:(x,y)=>balloons(x,y)},
 cit:{t:"Çalı çit",p:80,rk:0,a:2,draw:(x,y)=>hedge(x,y)},
 bitki:{t:"Büyük saksı bitkisi",p:90,rk:0,a:3,draw:(x,y)=>leafyPlant(x,y)},
 koltuk:{t:"Bekleme koltuğu",p:150,rk:0,a:3,wait:true,draw:(x,y)=>ISO_SHAPES.sofa(x,y,"#7b6cc2")},
 sandalye:{t:"Bekleme sandalye sırası",p:120,rk:0,a:2,wait:true,draw:chairRow},
 dergilik:{t:"Dergilik",p:90,rk:0,a:2,wait:true,draw:magazineRack},
 tv:{t:"TV ünitesi",p:300,rk:1,a:4,wait:true,draw:tvUnit},
 kahve:{t:"Kahve-çay köşesi",p:250,rk:1,a:4,wait:true,draw:coffeeCorner},
 cicek:{t:"Çiçek tarhı",p:120,rk:0,a:4,draw:(x,y)=>flowerBed(x,y+.25,1,(x*7+y)%6)},
 su:{t:"Su sebili",p:120,rk:0,a:2,draw:(x,y)=>waterCooler(x+.35,y+.35)},
 sehpa:{t:"Dergi sehpası",p:130,rk:0,a:2,draw:(x,y)=>coffeeTable(x+.15,y+.25)},
 agac:{t:"Ağaç",p:150,rk:0,a:4,draw:(x,y)=>isoTree(x+.5,y+.5,1)},
 bank:{t:"Bank",p:140,rk:1,a:3,draw:(x,y)=>isoBench(x-.05,y+.3)},
 lamba:{t:"Bahçe lambası",p:160,rk:1,a:3,draw:(x,y,n)=>isoLamp(x+.45,y+.45,n)},
 hali:{t:"Halı",p:160,rk:1,a:3,floor:true,draw:(x,y)=>sv("g",null,isoQuad(x+.05,y+.05,.9,.9,.024,"#8e44ad",{stroke:"#f1c40f","stroke-width":1}),isoQuad(x+.22,y+.22,.56,.56,.025,"#a569bd"))},
 tabela:{t:"Ağız sağlığı panosu",p:180,rk:1,a:3,draw:infoBoard},
 bayrak:{t:"Bayrak",p:200,rk:1,a:3,draw:(x,y)=>isoFlag(x+.4,y+.4,"#e30a17")},
 semsiye:{t:"Şemsiyeli masa",p:220,rk:1,a:5,draw:umbrellaTable},
 kitaplik:{t:"Kitaplık",p:260,rk:1,a:4,draw:bookshelf},
 otomat:{t:"Sağlıklı atıştırmalık otomatı",p:350,rk:2,a:5,draw:vending},
 akvaryum:{t:"Akvaryum",p:400,rk:2,a:7,draw:aquariumShape},
 oyun:{t:"Çocuk oyun köşesi",p:450,rk:2,a:7,draw:playground},
 fiskiye:{t:"Fıskiye",p:900,rk:3,a:12,draw:fountainShape},
 heykel:{t:"Dev diş heykeli",p:1500,rk:4,a:18,draw:(x,y)=>toothStatue(x,y)},
 kusevi:{t:"Kuş evi",p:110,rk:0,a:3,draw:birdHouse},
 tasyol:{t:"Taş yol",p:50,rk:0,a:1,floor:true,draw:steppingStones},
 cam:{t:"Çam ağacı",p:160,rk:0,a:4,draw:pineTree},
 kiraz:{t:"Kiraz ağacı",p:220,rk:0,a:5,draw:cherryTree},
 limon:{t:"Saksıda limon ağacı",p:180,rk:0,a:4,draw:lemonTree},
 palmiye:{t:"Palmiye",p:260,rk:1,a:5,draw:palmTree},
 piknik:{t:"Piknik masası",p:200,rk:1,a:4,draw:picnicTable},
 bisiklet:{t:"Bisiklet parkı",p:180,rk:1,a:3,draw:bikeRack},
 boyama:{t:"Çocuk boyama masası",p:240,rk:1,a:5,wait:true,draw:kidsTable},
 gulkemer:{t:"Gül kemeri",p:380,rk:1,a:7,draw:roseArch},
 golet:{t:"Nilüferli gölet",p:600,rk:2,a:9,draw:pond},
 vitrin:{t:"Ödül vitrini",p:520,rk:2,a:8,wait:true,draw:trophyCase},
 agizmaketi:{t:"Ağız maketi standı",p:420,rk:2,a:7,wait:true,draw:jawModel},
 discfircasi:{t:"Dev diş fırçası",p:700,rk:2,a:10,draw:giantBrush},
 cardak:{t:"Çardak",p:1100,rk:3,a:14,draw:gazebo},
 sezlong:{t:"Şezlong",p:160,rk:0,a:3,yaz:true,draw:(x,y)=>d2Lounger(x,y)},
 plajset:{t:"Plaj şemsiyesi ve şezlong",p:280,rk:1,a:5,yaz:true,draw:d2BeachSet},
 cansimidi:{t:"Can simidi direği",p:120,rk:0,a:2,yaz:true,draw:d2Ring},
 sorf:{t:"Sörf tahtaları",p:220,rk:1,a:4,yaz:true,draw:d2Surf},
 hamak:{t:"Hamak",p:360,rk:1,a:6,yaz:true,draw:d2Hammock},
 dondurma:{t:"Dondurma arabası",p:420,rk:2,a:7,yaz:true,draw:d2Ice},
 capa:{t:"Çapa heykeli",p:750,rk:2,a:10,yaz:true,draw:d2Anchor},
 fenermaket:{t:"Deniz feneri maketi",p:950,rk:3,a:12,yaz:true,draw:d2Light},
 yunus:{t:"Yunuslu çeşme heykeli",p:1400,rk:3,a:16,yaz:true,draw:d2Dolphin}
};
const ROOM_COLORS=[["Nane","#d9eef0"],["Gök","#dcecf7"],["Lavanta","#e8e4f2"],["Şeftali","#f6e0d3"],["Kum","#f3ead8"],["Limon","#f4f1c9"],["Gül","#f6dde5"],["Gri","#e5e8ea"]];
/* 🛋 bekleme salonu donanımı: eskiden haritaya tek tek konan bekleme eşyaları artık resepsiyonun yükseltmesi */
const REC_UP=[
  {k:"tv",ic:"📺",t:"Dev ekran ve sağlık yayını",d:"Bekleme TV'si büyür, ekranda ağız sağlığı yayını döner."},
  {k:"akvaryum",ic:"🐠",t:"Büyük akvaryum",d:"Akvaryum büyür; ışıklı ve daha kalabalık olur."},
  {k:"su",ic:"💧",t:"Sebil ve bardaklık",d:"Su sebiline bardaklık gelir; hastalar daha sık su içer."},
  {k:"dergilik",th:"kitaplik",ic:"📚",t:"Broşür ve kitap rafı",d:"Dergiliğin yanına ağız sağlığı broşürleri ve kitap rafı kurulur."},
  {k:"kahve",ic:"☕",t:"Kahve-çay köşesi",d:"Bekleme salonuna ikram tezgâhı kurulur."},
  {k:"boyama",ic:"🖍️",t:"Çocuk boyama masası",d:"Çocuk köşesinin yanına boyama masası gelir."},
  {k:"oyun",ic:"🛝",t:"Kaydıraklı oyun alanı",d:"Çocuk köşesi kaydıraklı oyun alanıyla büyür."}
].map(u=>Object.assign(u,{p:DECOR[u.k].p,a:DECOR[u.k].a,rk:DECOR[u.k].rk}));
const REC_BY={}; REC_UP.forEach(u=>{ REC_BY[u.k]=u; });
function recUpAmb(){ const ru=(S.clinic&&S.clinic.recUp)||{}; return REC_UP.reduce((a,u)=>a+(ru[u.k]?u.a:0),0); }
function recUpMigrate(){ const c=S.clinic; if(!c) return null; c.recUp=c.recUp||{}; let refund=0, moved=[];
  const keep=[]; (c.decor||[]).forEach(d=>{ if(REC_BY[d.t]){ if(!c.recUp[d.t]){ c.recUp[d.t]=1; moved.push(d.t); } else refund+=REC_BY[d.t].p; } else keep.push(d); });
  if(c.decor && keep.length!==c.decor.length) c.decor=keep;
  Object.keys(c.decorInv||{}).forEach(k=>{ if(!REC_BY[k]) return; const n=Math.max(0,c.decorInv[k]|0); delete c.decorInv[k]; if(!n) return; if(!c.recUp[k]){ c.recUp[k]=1; moved.push(k); refund+=REC_BY[k].p*(n-1); } else refund+=REC_BY[k].p*n; });
  if(!moved.length && !refund) return null; S.coins+=refund; save(); return {moved:[...new Set(moved)],refund}; }
function clinicAmbiance(){ return Math.min(100,(S.clinic.decor||[]).reduce((a,d)=>a+((DECOR[d.t]||{}).a||0),0)+recUpAmb()+(typeof themeAmb==="function"?themeAmb():0)); }
function decorTileOk(tx,ty,ignoreId){
  if(tx<0||ty<0||tx>=ISO.PW||ty>=ISO.PD-1) return false;
  if(S.facExp && ISO.PW0 && tx>=ISO.PW0) return false;
  if((S.clinic.decor||[]).some(d=>d.x===tx&&d.y===ty&&d.id!==ignoreId)) return false;
  const A=buildArea(), inFoot = tx>=ISO.BX && tx<ISO.BX+A.W && ty>=ISO.BY && ty<ISO.BY+A.D;
  if(inFoot && !(S.clinic.buildTier>=3)) return false;
  return true;
}
/* dekor küçük resmi: 3B sahne açıksa gerçek modelden (sırayla, takılmadan), değilse çizim */
const THUMBQ=[]; let THUMBQ_RUN=false;
function queueThumb(t,cb){ THUMBQ.push([t,cb]); if(THUMBQ_RUN) return; THUMBQ_RUN=true;
  const step=()=>{ const it=THUMBQ.shift(); if(!it){ THUMBQ_RUN=false; return; } let url=null; try{ const c3=window.__c3d; url=c3&&c3.thumb? c3.thumb(it[0]) : null; }catch(e){ url=null; } try{ it[1](url); }catch(e){} setTimeout(step,12); };
  setTimeout(step,40); }
function decorThumb(type){ const svg=decorThumb2D(type); const T=DECOR[type];
  const TC=window.__decorThumbs; if(TC && TC.has(type)) return h("img",{class:"decor-thumb d3",src:TC.get(type),alt:T.t,draggable:"false"});
  if(window.__c3d && window.__c3d.thumb) queueThumb(type,url=>{ if(url && svg.isConnected) svg.replaceWith(h("img",{class:"decor-thumb d3",src:url,alt:T.t,draggable:"false"})); });
  return svg; }
function decorThumb2D(type){
  const T=DECOR[type]; const g=T.draw(0,0,false);
  const HZ={sezlong:.5,plajset:1.8,cansimidi:1.2,sorf:1.3,hamak:1.3,dondurma:1.3,capa:1.2,fenermaket:1.6,yunus:1.3,kusevi:1.85,tasyol:.15,cam:2.1,kiraz:2.1,limon:1.6,palmiye:2.6,piknik:.7,bisiklet:.8,boyama:.5,gulkemer:2.2,golet:.3,vitrin:1.3,agizmaketi:.9,discfircasi:2.0,cardak:2.2,saksi:.7,cit:.7,cicek:.5,hali:.15,sehpa:.5,koltuk:.65,sandalye:.65,dergilik:.8,tv:.95,kahve:1.05,su:1.0,bitki:1.25,bank:.7,agac:2.2,balon:2.1,lamba:1.85,bayrak:2.2,semsiye:1.7,kitaplik:1.1,otomat:1.25,akvaryum:.95,oyun:.8,fiskiye:1.35,heykel:1.75,tabela:1.2}; const hz=HZ[type]||1.4;
  const pts=[isoP(0,0,0),isoP(1,0,0),isoP(1,1,0),isoP(0,1,0),isoP(0,0,hz),isoP(1,0,hz)];
  const xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]);
  const vb=[Math.min(...xs)-4, Math.min(...ys)-4, Math.max(...xs)-Math.min(...xs)+8, Math.max(...ys)-Math.min(...ys)+8].map(v=>v.toFixed(1)).join(" ");
  return sv("svg",{viewBox:vb,class:"decor-thumb",role:"img","aria-label":T.t}, isoQuad(0,0,1,1,0,"#cfe8c9",{stroke:"#b5d6ad"}), g);
}

/* ---------- oyuncunun oda düzeni ---------- */
const LAND_AREA=[[16,12],[17,12],[18,13],[20,13],[21,14],[23,14]];
function buildArea(){ const L=Math.max(0,Math.min(LAND_AREA.length-1,Number(S.clinic.landTier)||0)); const mr=cityMarina(S.clinic.city); return {W:LAND_AREA[L][0], D:LAND_AREA[L][1]+mr, marina:mr}; }
function cityMarina(id){ try{ return (id&&CITIES[id]&&CITIES[id].marina)||0; }catch(e){ return 0; } }
const ROOM_MIN={rest:[2,3],reception:[4,3],op1:[3,3],op2:[3,3],steri:[2,3],xray:[2,3],lab:[2,3],endo:[2,3],perio:[2,3],surgery:[2,3],implant:[2,3],academy:[3,4]};
const ROOM_MAX=8;
const ROOM_DEF={}; ISO_ROOMS.forEach(r=>{ ROOM_DEF[r.id]={t:r.t,ic:r.ic,floor:r.floor,tier:r.tier}; });
function defaultLayout(){
  const A=buildArea();
  const my=A.marina||0;
  const L=ISO_ROOMS.filter(r=>r.id!=="academy"&&r.id!=="rest").map(r=>({id:r.id,x:r.x,y:r.y+my,w:r.w,d:r.d}));
  if(A.W>=20) L.push({id:"academy",x:16,y:my,w:Math.min(ROOM_MAX,A.W-16),d:Math.min(7,A.D-my)});
  return L;
}
/* düzen kontrolü: her odanın kapısına girişten koridorla ulaşılabiliyor mu */
function layoutConnected(L,A){
  const rooms=L.filter(q=>ROOM_DEF[q.id]).map(q=>({id:q.id,x:q.x,y:q.y,w:q.w,d:q.d}));
  const ent=assignDoors(rooms,0,0,A.W,A.D), K=(x,y)=>x+","+y;
  const corr=(x,y)=>x>=0&&x<A.W&&y>=0&&y<A.D&&!rooms.some(q=>x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.d);
  /* hastalar kabul salonunun içinden de geçebilir: salon kutucukları yürünür, salona yalnız kapılarından girilir */
  const rec=rooms.find(r=>r.id==="reception"), inRec=(x,y)=>!!rec&&x>=rec.x&&x<rec.x+rec.w&&y>=rec.y&&y<rec.y+rec.d;
  const gate=new Set(); if(rec) rec.doors.forEach(o=>{ gate.add(K(o.x,o.y)+"|"+K(o.ox,o.oy)); gate.add(K(o.ox,o.oy)+"|"+K(o.x,o.y)); });
  const step=(x,y,nx,ny)=>{ const a=inRec(x,y), b=inRec(nx,ny); if(a&&b) return true; if(!a&&!b) return corr(nx,ny); return gate.has(K(x,y)+"|"+K(nx,ny)); };
  const s0= ent.rec&&rec? [ent.x,A.D-1] : [ent.x,A.D-1];
  if(!(corr(s0[0],s0[1])||inRec(s0[0],s0[1]))) return false;
  const seen=new Set([K(s0[0],s0[1])]), q=[s0];
  for(let h=0;h<q.length;h++){ const [x,y]=q[h]; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=x+dx, ny=y+dy; if(nx<0||ny<0||nx>=A.W||ny>=A.D||seen.has(K(nx,ny))) continue; if(!(corr(nx,ny)||inRec(nx,ny))||!step(x,y,nx,ny)) continue; seen.add(K(nx,ny)); q.push([nx,ny]); } }
  return rooms.every(r=>{ if(r.id==="reception"&&ent.rec) return r.doors.length>0; return r.doors.length>0 && seen.has(K(r.doors[0].ox,r.doors[0].oy)); });
}
/* kabul ve bekleme salonu: yer varsa büyür (önce cepheye kadar, sonra yanlara), koridorları kesmez */
function growReception(L,A,steps){ let n=0;
  for(let st=0;st<steps;st++){ const r=L.find(q=>q.id==="reception"); if(!r||r.w*r.d>=30) break; const C=[];
    { const rem=A.D-(r.y+r.d); if(rem>0) C.push(rem<=2? {c:{d:r.d+rem},f:3} : {c:{d:r.d+1},f:0}); }
    if(r.x+r.w<A.W) C.push({c:{w:r.w+1},f:1}); if(r.x>0) C.push({c:{x:r.x-1,w:r.w+1},f:1});
    C.sort((a,b)=>b.f-a.f); let ok=false;
    for(const o of C){ const cand=Object.assign({},r,o.c); if(cand.w>ROOM_MAX||cand.d>ROOM_MAX) continue; const L2=L.map(q=>q===r?cand:q);
      if(layoutError(L2,A,"reception")||!layoutConnected(L2,A)) continue; Object.assign(r,cand); ok=true; n++; break; }
    if(!ok) break; }
  return n; }
/* personel dinlenme odası için arka tarafta, dış duvara yaslı boş bir yer */
function placeRestRoom(L,A){ if(L.some(q=>q.id==="rest")) return false;
  const acad=(S.clinic.owned&&S.clinic.owned.academy&&!L.some(q=>q.id==="academy")&&A.W>=20)? {x:16,y:A.marina||0,w:Math.min(ROOM_MAX,A.W-16),d:Math.min(7,A.D-(A.marina||0))} : null;
  let best=null, bs=-1e9;
  for(const [w,d] of [[3,3],[3,2],[2,3]]) for(let y=0;y+d<=A.D;y++) for(let x=0;x+w<=A.W;x++){
    if(acad && x<acad.x+acad.w && acad.x<x+w && y<acad.y+acad.d && acad.y<y+d) continue;
    const sc=(x+w===A.W?2:0)+(x===0?1:0)+(y===(A.marina||0)?2:0)-(y+d===A.D?4:0)+(w*d>=9?1.5:0)-y*.05; if(sc<=bs) continue;
    const cand={id:"rest",x,y,w,d}, L2=L.concat([cand]); if(layoutError(L2,A,"rest")||!layoutConnected(L2,A)) continue; best=cand; bs=sc; }
  if(best){ L.push(best); return true; } return false; }
function layoutUpgrade(L){ const C=S.clinic; if(!C || !Array.isArray(L)) return;
  try{ const A=buildArea();
    if((C.layV||0)<2){ C.layV=2; if(layoutConnected(L,A)) growReception(L,A,2); }
    if(!C.restAuto && (Number(C.buildTier)||0)>=3){ C.restAuto=1; placeRestRoom(L,A); }
  }catch(e){ console.warn("düzen yükseltme",e); } }
function getLayout(){ if(!Array.isArray(S.clinic.layout)) S.clinic.layout=defaultLayout(); layoutUpgrade(S.clinic.layout); return S.clinic.layout; }
function layoutError(list, A, focus){
  for(const q of list){
    const mn=ROOM_MIN[q.id]||[2,2], nm=(ROOM_DEF[q.id]||{}).t||q.id;
    if(!((q.w>=mn[0]&&q.d>=mn[1])||(q.w>=mn[1]&&q.d>=mn[0]))) return `${nm} en az ${mn[0]}×${mn[1]} olmalı.`;
    if(q.w>ROOM_MAX||q.d>ROOM_MAX) return `${nm} en fazla ${ROOM_MAX}×${ROOM_MAX} olabilir.`;
    if(q.x<0||q.y<0||q.x+q.w>A.W||q.y+q.d>A.D) return `${nm} inşaat alanının (${A.W}×${A.D}) dışına taşıyor.`;
  }
  for(let i=0;i<list.length;i++) for(let j=i+1;j<list.length;j++){ const a=list[i], b=list[j];
    if(a.x<b.x+b.w && b.x<a.x+a.w && a.y<b.y+b.d && b.y<a.y+a.d){ const o = a.id===focus? b : a; return `${(ROOM_DEF[o.id]||{}).t||o.id} odasıyla çakışıyor.`; } }
  return null;
}
/* kapı: koridora en çok açılan kenarın ortasına */
function roomDoorWorld(r, rooms, BX, BY, W, D){
  const inArea=(x,y)=>x>=BX&&x<BX+W&&y>=BY&&y<BY+D;
  const open=(x,y)=>inArea(x,y) && !rooms.some(q=>x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.d);
  const sides=[["s",r.w,k=>[r.x+k,r.y+r.d-1,r.x+k,r.y+r.d,0,1]],["e",r.d,k=>[r.x+r.w-1,r.y+k,r.x+r.w,r.y+k,1,0]],["n",r.w,k=>[r.x+k,r.y,r.x+k,r.y-1,0,-1]],["w",r.d,k=>[r.x,r.y+k,r.x-1,r.y+k,-1,0]]];
  let best=null;
  sides.forEach(([side,len,f])=>{ const ks=[]; for(let k=0;k<len;k++){ const v=f(k); if(open(v[2],v[3])) ks.push(k); }
    if(ks.length && (!best || ks.length>best.ks.length)) best={side,ks,f}; });
  if(!best) return null;
  const mid=(best.side==="s"||best.side==="n"? r.w : r.d)/2-.5; const k=best.ks.slice().sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid))[0];
  const v=best.f(k); return {side:best.side,k,x:v[0],y:v[1],ox:v[2],oy:v[3],nx:v[4],ny:v[5]};
}
/* kapı adayları: her kenarın koridora açılan orta kutucuğu */
function roomDoorCands(r, rooms, BX, BY, W, D){
  const inArea=(x,y)=>x>=BX&&x<BX+W&&y>=BY&&y<BY+D;
  const open=(x,y)=>inArea(x,y) && !rooms.some(q=>x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.d);
  const sides=[["s",r.w,k=>[r.x+k,r.y+r.d-1,r.x+k,r.y+r.d,0,1]],["e",r.d,k=>[r.x+r.w-1,r.y+k,r.x+r.w,r.y+k,1,0]],["n",r.w,k=>[r.x+k,r.y,r.x+k,r.y-1,0,-1]],["w",r.d,k=>[r.x,r.y+k,r.x-1,r.y+k,-1,0]]];
  const out=[];
  sides.forEach(([side,len,f])=>{ const ks=[]; for(let k=0;k<len;k++){ const v=f(k); if(open(v[2],v[3])) ks.push(k); } if(!ks.length) return;
    const mid=len/2-.5, k=ks.slice().sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid))[0], v=f(k);
    out.push({side,k,x:v[0],y:v[1],ox:v[2],oy:v[3],nx:v[4],ny:v[5],n:ks.length}); });
  return out;
}
/* kapılar: kabul salonu koridora bakan en geniş iki kenardan açılır (girişe yakın olan önce);
   diğer odalar kabul kapısına koridordan en kısa yoldan ulaşılan kenara açılır */
function assignDoors(rooms,BX,BY,W,D){
  const inArea=(x,y)=>x>=BX&&x<BX+W&&y>=BY&&y<BY+D;
  const corr=(x,y)=>inArea(x,y)&&!rooms.some(q=>x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.d);
  const K=(x,y)=>x+","+y;
  const bfs=seeds=>{ const dist=new Map(), q=[]; seeds.forEach(s=>{ if(corr(s[0],s[1])&&!dist.has(K(s[0],s[1]))){ dist.set(K(s[0],s[1]),0); q.push(s); } });
    for(let h=0;h<q.length;h++){ const [x,y]=q[h], d0=dist.get(K(x,y)); for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=x+dx, ny=y+dy; if(!corr(nx,ny)||dist.has(K(nx,ny))) continue; dist.set(K(nx,ny),d0+1); q.push([nx,ny]); } }
    return dist; };
  rooms.forEach(r=>{ r.doors=[]; r.door=null; });
  const rec=rooms.find(r=>r.id==="reception"), ent=entranceOf(rooms,BX,BY,W,D);
  let seeds=[];
  if(rec){ let c=roomDoorCands(rec,rooms,BX,BY,W,D);
    if(!ent.rec){ const de=bfs([[ent.x,BY+D-1]]); c.forEach(o=>{ o.de=de.has(K(o.ox,o.oy))? de.get(K(o.ox,o.oy)) : 1e6; }); c.sort((a,b)=>a.de-b.de||b.n-a.n); const first=c.shift(); c.sort((a,b)=>b.n-a.n); c=first? [first].concat(c) : c; }
    else c.sort((a,b)=>b.n-a.n);
    rec.doors=c.filter((o,i)=>i===0||o.n>=2).slice(0,2); rec.door=rec.doors[0]||null; seeds=rec.doors.map(o=>[o.ox,o.oy]); }
  if(!seeds.length) seeds=[[ent.x,BY+D-1]];
  const dist=bfs(seeds);
  rooms.forEach(r=>{ if(r===rec) return; const c=roomDoorCands(r,rooms,BX,BY,W,D); if(!c.length) return;
    c.forEach(o=>{ o.dd=dist.has(K(o.ox,o.oy))? dist.get(K(o.ox,o.oy)) : 1e6; }); c.sort((a,b)=>a.dd-b.dd||b.n-a.n); r.door=c[0]; r.doors=[c[0]]; });
  return ent;
}
function entranceOf(rooms,BX,BY,W,D){
  const rec=rooms.find(r=>r.id==="reception");
  if(rec && rec.y+rec.d===BY+D) return {x:rec.x+Math.floor(rec.w/2), rec:true};
  for(let i=0;i<W;i++){ const x=BX+i, y=BY+D-1; if(!rooms.some(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.d)) return {x}; }
  return {x:BX+1};
}
function gridPath(start, goal, walk){
  const key=(x,y)=>x+","+y; const q=[start]; const prev=new Map([[key(start[0],start[1]),null]]); let head=0;
  while(head<q.length){ const [x,y]=q[head++]; if(x===goal[0]&&y===goal[1]) break;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=x+dx, ny=y+dy, k=key(nx,ny); if(prev.has(k)||!walk(nx,ny)) continue; prev.set(k,[x,y]); q.push([nx,ny]); } }
  if(!prev.has(key(goal[0],goal[1]))) return null;
  const out=[]; let c=goal; while(c){ out.push(c); c=prev.get(key(c[0],c[1])); } return out.reverse();
}

function isoTree(x,y,s){
  s=s||1; const [sx,sy]=isoP(x,y,0); const k=(Math.abs(Math.round(x*7+y*3))%3);
  const g1=["#2f7d46","#3a8f4f","#2d7a52"][k], g2=["#46a35e","#57b06a","#4aa86a"][k], g3=["#7cc98a","#8ed49a","#79c99a"][k];
  return sv("g",{transform:`translate(${sx.toFixed(1)},${sy.toFixed(1)})`},
    sv("ellipse",{cx:2*s,cy:1*s,rx:13*s,ry:5.5*s,fill:"rgba(0,0,0,.18)"}),
    sv("path",{d:`M${-2*s},0 L${-1.3*s},${-17*s} L${1.3*s},${-17*s} L${2*s},0 Z`,fill:"#7a5434"}), sv("path",{d:`M${.3*s},0 L${.6*s},${-17*s} L${1.3*s},${-17*s} L${2*s},0 Z`,fill:"#5e3f27"}),
    sv("circle",{cx:-6*s,cy:-22*s,r:8.5*s,fill:g1}), sv("circle",{cx:6*s,cy:-23*s,r:8.5*s,fill:g1}), sv("circle",{cx:0,cy:-30*s,r:10*s,fill:g2}),
    sv("circle",{cx:-4*s,cy:-25*s,r:7*s,fill:g2}), sv("circle",{cx:3*s,cy:-33*s,r:5*s,fill:g3}), sv("circle",{cx:-6*s,cy:-28*s,r:3*s,fill:g3,opacity:.8}));
}
function flowerPot(x,y,seed){ const [cx,cy]=isoP(x+.5,y+.5,.32); const cols=FLOWER_COLS;
  const g=sv("g",null, isoBox(x+.3,y+.3,0,.4,.4,.28,"#c0703f",{top:"#5a3b22"}), isoBox(x+.27,y+.27,.26,.46,.46,.06,"#d98250"));
  [[-6,-3],[5,-4],[0,-8],[-2,2],[7,1]].forEach(([dx,dy],i)=>{ g.append(sv("ellipse",{cx:cx+dx*.8,cy:cy+dy*.6+3,rx:3.2,ry:1.6,fill:i%2?"#3f9a5a":"#57b06a",transform:`rotate(${dx*6} ${cx+dx*.8} ${cy+dy*.6+3})`})); });
  [[-4,-6],[4,-7],[0,-11],[-6,-2],[6,-3]].forEach(([dx,dy],i)=>{ const c=cols[(seed+i)%cols.length]; g.append(sv("circle",{cx:cx+dx,cy:cy+dy,r:2.6,fill:c,stroke:shade(c,-.25),"stroke-width":.5}), sv("circle",{cx:cx+dx,cy:cy+dy,r:.9,fill:"#fff59d"})); });
  return g; }
function isoBench(x,y){ const g=sv("g",null, isoBox(x+.08,y+.05,0,.05,.3,.24,"#3d4b52"), isoBox(x+1.07,y+.05,0,.05,.3,.24,"#3d4b52"), isoBox(x+.08,y,.24,.05,.05,.32,"#3d4b52"), isoBox(x+1.07,y,.24,.05,.05,.32,"#3d4b52"));
  for(let k=0;k<3;k++) g.append(isoBox(x,y+.04+k*.11,.24,1.2,.09,.04,k%2?"#b07a45":"#c68a52",{top:k%2?"#c08a55":"#d79c64"}));
  for(let k=0;k<2;k++) g.append(isoBox(x,y,.34+k*.13,1.2,.04,.09,"#b07a45",{top:"#d79c64"}));
  return g; }
function isoLamp(x,y,night){ const [sx,sy]=isoP(x+.04,y+.04,1.62); return sv("g",null, isoBox(x-.06,y-.06,0,.2,.2,.08,"#2f3a40"), isoBox(x,y,.08,.08,.08,1.38,"#3d4b52"), isoBox(x-.1,y-.1,1.44,.28,.28,.03,"#2f3a40"),
  isoBox(x-.06,y-.06,1.47,.2,.2,.22,night?"#ffe9a8":"#eef7ff",{op:.95}), isoBox(x-.12,y-.12,1.69,.32,.32,.05,"#2f3a40"),
  night? sv("circle",{cx:sx,cy:sy,r:18,fill:"rgba(255,224,130,.28)"}) : null, sv("circle",{cx:sx,cy:sy,r:2.4,fill:night?"#ffd54f":"#fffbe6"})); }
function fountainShape(x,y){ const [cx,cy]=isoP(x+.5,y+.5,.95), [tx,ty]=isoP(x+.5,y+.5,1.25);
  return sv("g",null, isoBox(x+.02,y+.02,0,.96,.96,.22,"#b9c6cc",{top:"#dfe6e9"}), isoQuad(x+.1,y+.1,.8,.8,.225,"#6fc0f2"), isoQuad(x+.2,y+.2,.6,.6,.226,"#8fd3ff"),
    isoBox(x+.42,y+.42,.22,.16,.16,.45,"#dfe6e9"), isoBox(x+.3,y+.3,.67,.4,.4,.06,"#cfd8dc",{top:"#7fc8f8"}), isoBox(x+.46,y+.46,.73,.08,.08,.22,"#dfe6e9"),
    sv("path",{d:`M${tx},${ty} q-9,-6 -14,10 M${tx},${ty} q9,-6 14,10 M${tx},${ty} q-4,-8 -7,12 M${tx},${ty} q4,-8 7,12`,stroke:"rgba(127,200,248,.9)","stroke-width":1.4,fill:"none"}),
    sv("circle",{cx:tx,cy:ty-2,r:2.2,fill:"#bfe8ff"})); }
function hedge(x,y){ const g=sv("g",null, isoBox(x+.04,y+.28,0,.92,.44,.36,"#2f7d46",{top:"#3f9a5a"})); for(let k=0;k<4;k++){ const [hx,hy]=isoP(x+.15+k*.24,y+.5,.42); g.append(sv("circle",{cx:hx,cy:hy,r:5,fill:k%2?"#46a35e":"#57b06a"}), sv("circle",{cx:hx-1.5,cy:hy-2,r:2,fill:"#7cc98a"})); } return g; }
function leafyPlant(x,y){ const [cx,cy]=isoP(x+.5,y+.5,.32); const g=sv("g",null, isoBox(x+.33,y+.33,0,.34,.34,.32,"#eceff1",{top:"#4e342e"}), isoBox(x+.31,y+.31,.3,.38,.38,.04,"#cfd8dc"));
  [[-14,-28,"#2f7d46"],[12,-30,"#3a8f4f"],[-6,-36,"#46a35e"],[6,-38,"#57b06a"],[0,-30,"#3f9a5a"],[-12,-18,"#57b06a"],[12,-18,"#46a35e"]].forEach(([dx,dy,c])=>{ g.append(sv("path",{d:`M${cx},${cy} Q${cx+dx*.3},${cy+dy*.7} ${cx+dx},${cy+dy} Q${cx+dx*.6},${cy+dy*.3} ${cx},${cy}`,fill:c,stroke:shade(c,-.2),"stroke-width":.5})); }); return g; }
function chairRow(x,y){ const g=sv("g",null, isoBox(x+.05,y+.55,0,.9,.06,.22,"#7f8c8d")); for(let k=0;k<3;k++){ const cx=x+.06+k*.31; g.append(isoBox(cx,y+.35,.22,.26,.3,.06,"#3b82c4"), isoBox(cx,y+.32,.28,.26,.06,.3,"#2e6fd8")); } return g; }
function tvUnit(x,y){ return sv("g",null, isoBox(x+.05,y+.35,0,.9,.4,.32,"#6d4c41",{top:"#8d6e63"}), isoBox(x+.15,y+.5,.32,.7,.06,.46,"#1c2833"), faceY(x+.18,x+.82,y+.56,.36,.74,"#2e86c1"), faceY(x+.25,x+.5,y+.56,.42,.6,"#f7dc6f"), faceY(x+.55,x+.75,y+.56,.5,.68,"#abebc6")); }
function coffeeCorner(x,y){ const [cx,cy]=isoP(x+.35,y+.45,.75); return sv("g",null, isoBox(x+.05,y+.25,0,.9,.5,.55,"#efe7dc",{top:"#d7ccc8"}), isoBox(x+.15,y+.32,.55,.3,.3,.35,"#37474f"), isoBox(x+.2,y+.62,.62,.18,.04,.1,"#90a4ae"),
  isoBox(x+.6,y+.35,.55,.1,.1,.12,"#ffffff"), isoBox(x+.75,y+.38,.55,.1,.1,.12,"#ffffff"), sv("path",{d:`M${cx},${cy-4} q3,-5 0,-9 M${cx+4},${cy-4} q3,-5 0,-9`,stroke:"rgba(160,160,160,.6)","stroke-width":1,fill:"none"})); }
function magazineRack(x,y){ const g=sv("g",null, isoBox(x+.25,y+.35,0,.5,.3,.7,"#8d6e63")); ["#e74c3c","#3498db","#f1c40f","#2ecc71"].forEach((c,k)=>g.append(faceY(x+.28+k*.11,x+.37+k*.11,y+.65,.35,.62,c))); return g; }

/* ---------- yeni dekor çizimleri ---------- */
function palmTree(x,y){ const [bx,by]=isoP(x+.5,y+.5,0); const g=sv("g",null, sv("ellipse",{cx:bx+3,cy:by+1,rx:14,ry:5,fill:"rgba(0,0,0,.18)"}));
  const tp=[[0,0],[2,-10],[5,-20],[7,-30],[8,-40]]; for(let i=0;i<tp.length-1;i++){ g.append(sv("path",{d:`M${bx+tp[i][0]-2.4},${by+tp[i][1]} L${bx+tp[i+1][0]-2},${by+tp[i+1][1]} L${bx+tp[i+1][0]+2},${by+tp[i+1][1]} L${bx+tp[i][0]+2.4},${by+tp[i][1]} Z`,fill:i%2?"#a1783f":"#8d6630",stroke:"#6d4c22","stroke-width":.5})); }
  const hx=bx+8, hy=by-40; [[-24,6,"#2e7d32"],[22,8,"#388e3c"],[-16,-12,"#43a047"],[16,-12,"#2e7d32"],[-4,-18,"#4caf50"],[4,14,"#388e3c"],[-26,-2,"#43a047"],[26,-2,"#4caf50"]].forEach(([dx,dy,c])=>{ g.append(sv("path",{d:`M${hx},${hy} Q${hx+dx*.5},${hy+dy*.5-8} ${hx+dx},${hy+dy} Q${hx+dx*.55},${hy+dy*.5-2} ${hx},${hy}`,fill:c,stroke:shade(c,-.25),"stroke-width":.6})); g.append(sv("path",{d:`M${hx},${hy} Q${hx+dx*.5},${hy+dy*.5-6} ${hx+dx*.95},${hy+dy*.95}`,stroke:shade(c,.3),"stroke-width":.6,fill:"none"})); });
  g.append(sv("circle",{cx:hx-2,cy:hy+3,r:2.4,fill:"#6d4c22"}), sv("circle",{cx:hx+2.5,cy:hy+3.5,r:2.4,fill:"#5d4037"})); return g; }
function pineTree(x,y){ const [bx,by]=isoP(x+.5,y+.5,0); const g=sv("g",null, sv("ellipse",{cx:bx+2,cy:by+1,rx:11,ry:4.5,fill:"rgba(0,0,0,.18)"}), sv("rect",{x:bx-2,y:by-9,width:4,height:9,fill:"#6d4c41"}));
  [[-9,15,0],[-21,12,1],[-31,9,2]].forEach(([yy,hw,k])=>{ const ty=by+yy-15+k*2; g.append(sv("path",{d:`M${bx},${ty} L${bx-hw},${by+yy} L${bx},${by+yy+2} Z`,fill:["#1b5e20","#2e7d32","#388e3c"][k]}), sv("path",{d:`M${bx},${ty} L${bx+hw},${by+yy} L${bx},${by+yy+2} Z`,fill:["#2e7d32","#388e3c","#43a047"][k]})); }); return g; }
function cherryTree(x,y){ const [sx,sy]=isoP(x+.5,y+.5,0); const g=sv("g",{transform:`translate(${sx.toFixed(1)},${sy.toFixed(1)})`}, sv("ellipse",{cx:2,cy:1,rx:13,ry:5.5,fill:"rgba(0,0,0,.16)"}),
  sv("path",{d:"M-2,0 L-1.3,-15 L-5,-20 M-1.3,-15 L1,-19 L1.3,-15 L2,0 Z",fill:"#6d4c41",stroke:"#5d4037","stroke-width":1.2}));
  [[-7,-22,8,"#f48fb1"],[6,-23,8,"#f8bbd0"],[0,-30,10,"#f48fb1"],[-4,-26,6,"#fce4ec"],[4,-33,5,"#fce4ec"],[8,-28,4,"#f06292"]].forEach(([cx,cy,r,c])=>g.append(sv("circle",{cx,cy,r,fill:c})));
  [[-8,2],[5,3],[9,0],[-3,4]].forEach(([px,py])=>g.append(sv("ellipse",{cx:px,cy:py,rx:1.5,ry:.8,fill:"#f8bbd0"}))); return g; }
function roseArch(x,y){ const a=isoP(x+.1,y+.5,0), b=isoP(x+.9,y+.5,0), top=isoP(x+.5,y+.5,1.9); const g=sv("g",null, isoBox(x+.06,y+.44,0,.08,.12,1.3,"#5d4037"), isoBox(x+.86,y+.44,0,.08,.12,1.3,"#5d4037"));
  const p=`M${a[0]},${a[1]-31} Q${top[0]},${top[1]-16} ${b[0]},${b[1]-31}`; g.append(sv("path",{d:p,stroke:"#5d4037","stroke-width":2.4,fill:"none"}), sv("path",{d:p,stroke:"#388e3c","stroke-width":6,fill:"none","stroke-linecap":"round",opacity:.85}));
  for(let k=0;k<9;k++){ const t=k/8, px=(1-t)*(1-t)*a[0]+2*(1-t)*t*top[0]+t*t*b[0], py=(1-t)*(1-t)*(a[1]-31)+2*(1-t)*t*(top[1]-16)+t*t*(b[1]-31); g.append(sv("circle",{cx:px,cy:py-1,r:2.2,fill:k%3?"#e53935":"#f06292"}),sv("circle",{cx:px+.5,cy:py-1.5,r:.8,fill:"#ffcdd2"})); }
  [[a[0],a[1]-10],[a[0],a[1]-20],[b[0],b[1]-12],[b[0],b[1]-22]].forEach(([px,py],k)=>g.append(sv("circle",{cx:px,cy:py,r:3.2,fill:k%2?"#43a047":"#388e3c"}),sv("circle",{cx:px+1,cy:py-1,r:1.4,fill:"#e53935"})));
  return g; }
function gazebo(x,y){ const ap=isoP(x+.5,y+.5,2.05), c=[isoP(x-.08,y-.08,1.45),isoP(x+1.08,y-.08,1.45),isoP(x+1.08,y+1.08,1.45),isoP(x-.08,y+1.08,1.45)];
  const tri=(p,q,col)=>sv("polygon",{points:ptsStr([p,q,ap]),fill:col,stroke:"rgba(0,0,0,.2)","stroke-width":.6});
  return sv("g",null, isoBox(x,y,0,1,1,.1,"#a1887f",{top:"#bcaaa4"}), ...[[.04,.04],[.88,.04],[.04,.88],[.88,.88]].map(([dx,dy])=>isoBox(x+dx,y+dy,.1,.08,.08,1.35,"#f5f0e6")),
    isoBox(x+.15,y+.2,.1,.7,.18,.22,"#8d6e63"), tri(c[0],c[1],"#8d3b2f"), tri(c[3],c[0],"#a1453a"), tri(c[1],c[2],"#7a3127"), tri(c[2],c[3],"#a1453a"), sv("circle",{cx:ap[0],cy:ap[1]-2,r:2,fill:"#f1c40f"})); }
function pond(x,y){ const ring=(r,z)=>{ const pts=[]; for(let k=0;k<20;k++){ const a=k/20*Math.PI*2, rr=r*(1+.08*Math.sin(a*3)); pts.push(isoP(x+.5+rr*Math.cos(a),y+.5+rr*Math.sin(a),z)); } return ptsStr(pts); };
  const g=sv("g",null, sv("polygon",{points:ring(.5,.02),fill:"#8d9ba3"}), sv("polygon",{points:ring(.42,.025),fill:"#4fa3d9"}), sv("polygon",{points:ring(.3,.027),fill:"#6cc0f0",opacity:.8}));
  [[.32,.42],[.66,.58],[.5,.3]].forEach(([dx,dy],k)=>{ const [px,py]=isoP(x+dx,y+dy,.03); g.append(sv("ellipse",{cx:px,cy:py,rx:4,ry:2,fill:"#43a047"})); if(k!==1) g.append(sv("circle",{cx:px+1,cy:py-1,r:1.5,fill:"#f8bbd0"})); });
  for(let k=0;k<8;k++){ const a=k/8*Math.PI*2; const [px,py]=isoP(x+.5+.5*Math.cos(a),y+.5+.5*Math.sin(a),.05); g.append(sv("ellipse",{cx:px,cy:py,rx:3,ry:1.8,fill:k%2?"#9e9e9e":"#bdbdbd",stroke:"#757575","stroke-width":.4})); }
  return g; }
function steppingStones(x,y){ const g=sv("g",null); [[.25,.3],[.55,.5],[.3,.75],[.75,.8]].forEach(([dx,dy],k)=>{ const pts=[]; for(let i=0;i<10;i++){ const a=i/10*Math.PI*2; pts.push(isoP(x+dx+.13*Math.cos(a),y+dy+.1*Math.sin(a),.03)); } g.append(sv("polygon",{points:ptsStr(pts),fill:k%2?"#bcaaa4":"#d7ccc8",stroke:"#8d6e63","stroke-width":.6})); }); return g; }
function bikeRack(x,y){ const g=sv("g",null, isoBox(x+.1,y+.6,0,.8,.06,.06,"#90a4ae")); [.2,.5,.8].forEach(dx=>{ const a=isoP(x+dx,y+.62,.06), b=isoP(x+dx,y+.62,.45); g.append(sv("path",{d:`M${a[0]-3},${a[1]} L${b[0]-3},${b[1]} Q${b[0]},${b[1]-5} ${b[0]+3},${b[1]} L${a[0]+3},${a[1]}`,stroke:"#78909c","stroke-width":1.6,fill:"none"})); });
  const w1=isoP(x+.25,y+.45,.2), w2=isoP(x+.7,y+.45,.2); const col="#e53935";
  g.append(sv("ellipse",{cx:w1[0],cy:w1[1],rx:6,ry:7,fill:"none",stroke:"#263238","stroke-width":1.6}), sv("ellipse",{cx:w2[0],cy:w2[1],rx:6,ry:7,fill:"none",stroke:"#263238","stroke-width":1.6}),
    sv("path",{d:`M${w1[0]},${w1[1]} L${(w1[0]+w2[0])/2},${w1[1]-7} L${w2[0]},${w2[1]} M${(w1[0]+w2[0])/2},${w1[1]-7} L${w1[0]+3},${w1[1]-9} M${w2[0]},${w2[1]} L${w2[0]-1},${w2[1]-10}`,stroke:col,"stroke-width":1.8,fill:"none"}), sv("rect",{x:w1[0]+1,y:w1[1]-11,width:5,height:1.6,rx:.8,fill:"#263238"})); return g; }
function birdHouse(x,y){ const [hx,hy]=isoP(x+.5,y+.5,1.3); const g=sv("g",null, isoBox(x+.46,y+.46,0,.08,.08,1.2,"#6d4c41"), isoBox(x+.3,y+.32,1.15,.4,.36,.32,"#ffb74d",{top:"#ffcc80"}),
  sv("polygon",{points:ptsStr([isoP(x+.26,y+.3,1.47),isoP(x+.74,y+.3,1.47),isoP(x+.74,y+.5,1.68),isoP(x+.26,y+.5,1.68)]),fill:"#c62828"}), sv("polygon",{points:ptsStr([isoP(x+.26,y+.7,1.47),isoP(x+.74,y+.7,1.47),isoP(x+.74,y+.5,1.68),isoP(x+.26,y+.5,1.68)]),fill:"#e53935"}));
  const [dx,dy]=isoP(x+.5,y+.68,1.3); g.append(sv("circle",{cx:dx,cy:dy,r:2,fill:"#4e342e"}), sv("ellipse",{cx:hx+9,cy:hy-14,rx:3.5,ry:2.5,fill:"#42a5f5"}), sv("circle",{cx:hx+11.5,cy:hy-15.5,r:1.8,fill:"#42a5f5"}), sv("path",{d:`M${hx+13},${hy-15.5} l2,.5 l-2,.6`,fill:"#ff9800"})); return g; }
function picnicTable(x,y){ return sv("g",null, isoBox(x+.05,y+.1,0,.9,.2,.24,"#a1683a",{top:"#c08552"}), isoBox(x+.05,y+.7,0,.9,.2,.24,"#a1683a",{top:"#c08552"}),
  isoBox(x+.15,y+.4,0,.06,.06,.42,"#8d5a2b"), isoBox(x+.8,y+.4,0,.06,.06,.42,"#8d5a2b"), isoBox(x,y+.3,.42,1,.4,.06,"#c08552",{top:"#d9a066"}),
  isoBox(x+.3,y+.4,.48,.18,.14,.06,"#e53935",{top:"#ffffff"}), isoBox(x+.6,y+.45,.48,.1,.1,.12,"#ffeb3b")); }
function trophyCase(x,y){ const g=sv("g",null, isoBox(x+.1,y+.35,0,.8,.35,1.2,"#5d4037",{top:"#795548"}), faceY(x+.15,x+.85,y+.7,.1,1.12,"rgba(187,222,251,.55)"));
  [[.3,.25],[.55,.25],[.42,.68]].forEach(([dx,z],k)=>{ const [tx,ty]=isoP(x+dx,y+.6,z); g.append(sv("path",{d:`M${tx-3},${ty} h6 l-1,-2 h-4 Z M${tx-1},${ty-2} h2 v-3 h-2 Z M${tx-4},${ty-5} h8 q0,5 -4,6 q-4,-1 -4,-6 Z`,fill:k===2?"#cfd8dc":"#ffca28",stroke:"#b8860b","stroke-width":.5})); });
  g.append(faceY(x+.15,x+.85,y+.7,.6,.63,"#4e342e")); return g; }
function giantBrush(x,y){ const g=sv("g",null, isoBox(x+.3,y+.3,0,.4,.4,.12,"#90a4ae",{top:"#b0bec5"}), isoBox(x+.45,y+.45,.12,.1,.1,1.4,"#29b6f6",{top:"#4fc3f7"}), isoBox(x+.45,y+.45,.7,.1,.1,.3,"#ffffff"),
  isoBox(x+.38,y+.43,1.52,.24,.14,.22,"#29b6f6",{top:"#4fc3f7"}));
  for(let k=0;k<5;k++){ g.append(isoBox(x+.39+k*.045,y+.44,1.74,.035,.12,.16,k%2?"#ffffff":"#e3f2fd")); } return g; }
function jawModel(x,y){ const g=sv("g",null, isoBox(x+.15,y+.25,0,.7,.5,.5,"#eceff1",{top:"#cfd8dc"}), isoBox(x+.25,y+.35,.5,.5,.3,.05,"#b0bec5"));
  const pts=[]; for(let k=0;k<=10;k++){ const a=Math.PI*(k/10); pts.push(isoP(x+.5+.2*Math.cos(a),y+.5-.12*Math.sin(a),.58)); }
  g.append(sv("polyline",{points:ptsStr(pts),fill:"none",stroke:"#f48fb1","stroke-width":6,"stroke-linecap":"round"})); pts.forEach(([px,py],k)=>{ if(k%1===0) g.append(sv("rect",{x:px-1.4,y:py-4,width:2.8,height:3.6,rx:.8,fill:"#ffffff",stroke:"#cfd8dc","stroke-width":.4})); });
  return g; }
function kidsTable(x,y){ const g=sv("g",null, isoBox(x+.08,y+.08,0,.2,.2,.18,"#42a5f5"), isoBox(x+.72,y+.72,0,.2,.2,.18,"#ef5350"), isoBox(x+.72,y+.08,0,.2,.2,.18,"#66bb6a"),
  isoBox(x+.25,y+.25,0,.5,.5,.3,"#ffca28",{top:"#ffe082"}), isoQuad(x+.3,y+.3,.25,.2,.301,"#ffffff"), isoQuad(x+.45,y+.5,.2,.18,.302,"#e1f5fe"));
  ["#e53935","#43a047","#1e88e5"].forEach((c,k)=>g.append(isoBox(x+.58,y+.32+k*.05,.3,.12,.025,.025,c))); return g; }
function lemonTree(x,y){ const [cx,cy]=isoP(x+.5,y+.5,.35); const g=sv("g",null, isoBox(x+.3,y+.3,0,.4,.4,.35,"#8d6e63",{top:"#4e342e"}), isoBox(x+.28,y+.28,.33,.44,.44,.05,"#a1887f"),
  sv("rect",{x:cx-1.2,y:cy-18,width:2.4,height:16,fill:"#6d4c41"}), sv("circle",{cx:cx,cy:cy-24,r:10,fill:"#388e3c"}), sv("circle",{cx:cx-4,cy:cy-27,r:6,fill:"#43a047"}), sv("circle",{cx:cx+4,cy:cy-21,r:5,fill:"#2e7d32"}));
  [[-5,-22],[5,-27],[1,-19],[-1,-30],[6,-20]].forEach(([dx,dy])=>g.append(sv("ellipse",{cx:cx+dx,cy:cy+dy,rx:2,ry:1.6,fill:"#fdd835",stroke:"#f9a825","stroke-width":.4}))); return g; }
/* ---------- ekipman seviyesi işaretleri ---------- */
function lvMark(x,y,z,lv){ if(!(lv>=2)) return null; const [sx,sy]=isoP(x+.5,y+.5,z); const g=sv("g",{class:"lv-mark"+(lv>=5?" lv5":""),"pointer-events":"none"});
  const col=["","","#1e88e5","#7e57c2","#f9a825","#ff8f00"][lv];
  if(lv>=5){ const [fx,fy]=isoP(x+.5,y+.5,.01); g.append(sv("ellipse",{cx:fx,cy:fy,rx:17,ry:8.5,fill:"none",stroke:"#ffb300","stroke-width":1.3,opacity:.75})); }
  g.append(sv("rect",{x:sx-9,y:sy-6,width:18,height:12,rx:6,fill:col,stroke:"#ffffff","stroke-width":1}), sv("text",{x:sx,y:sy+3.2,"text-anchor":"middle","font-size":"8.5","font-weight":"800",fill:"#ffffff"},"★"+lv));
  return g; }

/* ---------- tesis bölgesi çizimleri ---------- */
function isoCyl(x,y,z,r,hh,col,topCol){
  const [cx,cy]=isoP(x,y,z), rx=r*ISO.TW*.71, ry=r*ISO.TH*.71, hp=hh*ISO.ZH;
  return sv("g",null, sv("ellipse",{cx,cy,rx,ry,fill:shade(col,-.3)}),
    sv("rect",{x:cx-rx,y:cy-hp,width:rx,height:hp,fill:shade(col,-.05)}), sv("rect",{x:cx,y:cy-hp,width:rx,height:hp,fill:shade(col,-.25)}),
    sv("ellipse",{cx,cy,rx,ry,fill:"none",stroke:"rgba(0,0,0,.15)","stroke-width":.6}),
    sv("ellipse",{cx,cy:cy-hp,rx,ry,fill:topCol||shade(col,.15),stroke:"rgba(0,0,0,.2)","stroke-width":.6}),
    sv("rect",{x:cx-rx*.6,y:cy-hp*.85,width:rx*.18,height:hp*.7,fill:"rgba(255,255,255,.25)"}));
}
function solarPanel(x,y,w){ const a=isoP(x,y,.3), b=isoP(x+w,y,.3), c=isoP(x+w,y+.7,.75), d=isoP(x,y+.7,.75);
  const g=sv("g",null, isoBox(x+.1,y+.35,0,.06,.06,.45,"#78909c"), isoBox(x+w-.16,y+.35,0,.06,.06,.45,"#78909c"),
    sv("polygon",{points:ptsStr([a,b,c,d]),fill:"#1a3a6b",stroke:"#b0bec5","stroke-width":.8}));
  for(let k=1;k<w*2;k++){ const p=isoP(x+k/2,y,.3), q=isoP(x+k/2,y+.7,.75); g.append(sv("line",{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:"#4a78b5","stroke-width":.5})); }
  const m1=isoP(x,y+.35,.52), m2=isoP(x+w,y+.35,.52); g.append(sv("line",{x1:m1[0],y1:m1[1],x2:m2[0],y2:m2[1],stroke:"#4a78b5","stroke-width":.5}));
  const s1=isoP(x+.2,y+.1,.38), s2=isoP(x+w*.5,y+.5,.62); g.append(sv("line",{x1:s1[0],y1:s1[1],x2:s2[0],y2:s2[1],stroke:"rgba(255,255,255,.35)","stroke-width":2}));
  return g; }
function windTurbine(x,y,reduce){ const [hx,hy]=isoP(x,y,3.4); const g=sv("g",null, isoBox(x-.07,y-.07,0,.14,.14,3.4,"#eceff1",{top:"#ffffff"}), isoBox(x-.12,y-.2,3.3,.24,.4,.2,"#cfd8dc"));
  const blades=sv("g",null); [0,120,240].forEach(a=>blades.append(sv("path",{d:`M${hx},${hy} L${hx-2},${hy-30} Q${hx},${hy-34} ${hx+2},${hy-30} Z`,fill:"#fafafa",stroke:"#b0bec5","stroke-width":.6,transform:`rotate(${a} ${hx} ${hy})`})));
  if(!reduce) blades.append(sv("animateTransform",{attributeName:"transform",type:"rotate",from:`0 ${hx} ${hy}`,to:`360 ${hx} ${hy}`,dur:"5s",repeatCount:"indefinite"}));
  g.append(blades, sv("circle",{cx:hx,cy:hy,r:2.6,fill:"#90a4ae"})); return g; }
const FAC_ART2D={
  iskele(g,x,y,lv){ g.append(isoQuad(x-.2,y-1.6,5.4,1.8,-.02,"#4fa3d1"), isoQuad(x+.2,y+.2,4.6,3.6,.02,"#b98a5a"));
    for(let k=0;k<3;k++) g.append(isoQuad(x+.5+k*1.6,y-1.5,.35,1.8,.03,"#a77b4f"));
    const boat=(bx,by,c)=>g.append(isoBox(bx,by,0,.9,.4,.3,c,{top:"#fafafa"}), isoBox(bx+.25,by+.08,.3,.4,.25,.2,"#ffffff",{top:"#e0f7fa"}));
    boat(x+.9,y-1.3,"#1e3a5f"); if(lv>=2) boat(x+2.5,y-1.3,"#00695c"); if(lv>=3) boat(x+4.1,y-1.3,"#b71c1c");
    g.append(facBuilding(x+3.2,y+2.4,1.4,1.1,.9,"#ffffff","#1e3a5f"), faceY(x+3.3,x+4.5,y+3.5,.5,.75,"#8fd0ea")); },
  ruzgar(g,x,y,lv,reduce){ g.append(isoQuad(x-.2,y-1.6,5.4,1.8,-.02,"#4fa3d1")); for(let k=0;k<Math.min(3,lv+1);k++) g.append(windTurbine(x+.8+k*1.6,y-.8+(k%2)*.4,reduce));
    g.append(facBuilding(x+.8,y+1.8,2.6,1.6,.9,"#eceff1","#b0bec5"), faceY(x+1.0,x+3.2,y+3.4,.55,.75,"#26a69a")); },
  desal(g,x,y,lv){ g.append(facBuilding(x+.3,y+1.9,3.0,1.6,1.0,"#ffffff","#e0e0e0"), faceY(x+.3,x+3.3,y+3.5,.55,.72,"#0288d1"));
    for(let k=0;k<1+lv;k++) g.append(isoCyl(x+.7+k*1.1,y+.9,0,.42,1.3,"#e3f2fd","#bbdefb"));
    g.append(isoBox(x+3.6,y+.6,.2,.12,2.6,.12,"#90a4ae")); },
  usg(g,x,y,lv){ const fl=lv>=2?2:1; g.append(facBuilding(x+.5,y+.6,3.6,2.4,fl*.95,"#ffffff","#e0f2f1"));
    for(let f=0;f<fl;f++) g.append(faceY(x+.7,x+3.9,y+3.0,.2+f*.95,.75+f*.95,"#8fd0ea"));
    g.append(faceY(x+.5,x+4.1,y+3.0,fl*.95-.15,fl*.95,"#26a69a"));
    const [sx,sy]=isoP(x+2.3,y+3.0,fl*.95+.35); g.append(sv("rect",{x:sx-16,y:sy-8,width:32,height:12,rx:3,fill:"#00897b"}), sv("text",{x:sx,y:sy+1.5,"text-anchor":"middle","font-size":"7.5","font-weight":"800",fill:"#fff"},"USG")); },
  cbctm(g,x,y,lv){ g.append(facBuilding(x+.4,y+.5,3.0,2.6,1.4+.3*lv,"#f5f7fb","#c5cae9"), isoCyl(x+3.9,y+1.8,0,.85,1.2+.3*lv,"#e8eaf6","#9fa8da"));
    g.append(faceY(x+.6,x+3.2,y+3.1,.25,1.1,"#8fd0ea"), faceY(x+.4,x+3.4,y+3.1,1.2+.3*lv,1.4+.3*lv,"#5c6bc0"));
    const [cx,cy]=isoP(x+1.9,y+3.1,.75); g.append(sv("ellipse",{cx,cy,rx:11,ry:12,fill:"none",stroke:"#3949ab","stroke-width":3.5}));
    const [sx,sy]=isoP(x+1.9,y+3.1,1.7+.3*lv); g.append(sv("rect",{x:sx-22,y:sy-8,width:44,height:12,rx:3,fill:"#3949ab"}), sv("text",{x:sx,y:sy+1.5,"text-anchor":"middle","font-size":"7.5","font-weight":"800",fill:"#fff"},"CBCT")); },
  mr(g,x,y,lv){ const hh=1.6+.35*lv; g.append(facBuilding(x+.3,y+.4,4.4,2.8,hh,"#fbfbfd","#cfd8dc"));
    g.append(faceY(x+.5,x+4.5,y+3.2,.25,.95,"#8fd0ea"), faceY(x+.3,x+4.7,y+3.2,hh-.2,hh,"#1565c0"));
    const [cx,cy]=isoP(x+2.5,y+3.2,1.05); g.append(sv("circle",{cx,cy,r:15,fill:"#eceff1",stroke:"#90a4ae","stroke-width":1}), sv("circle",{cx,cy,r:7,fill:"#0d47a1"}));
    g.append(isoCyl(x+4.2,y+.9,hh,.22,.7,"#b0bec5","#eceff1"));
    const [sx,sy]=isoP(x+2.5,y+3.2,hh+.35); g.append(sv("rect",{x:sx-14,y:sy-8,width:28,height:12,rx:3,fill:"#1565c0"}), sv("text",{x:sx,y:sy+1.5,"text-anchor":"middle","font-size":"7.5","font-weight":"800",fill:"#fff"},"MR")); },
  yatkulup(g,x,y,lv){ const fl=2+lv; g.append(facBuilding(x+.6,y+.4,2.8,2.2,fl*.75,"#ffffff","#1e3a5f"));
    for(let f=0;f<fl;f++){ g.append(faceY(x+.6,x+3.4,y+2.6,.15+f*.75,.2+f*.75,"#1e3a5f")); for(let k=0;k<4;k++) g.append(faceY(x+.75+k*.65,x+1.2+k*.65,y+2.6,.28+f*.75,.6+f*.75,"#8fd0ea")); }
    g.append(isoQuad(x+3.7,y+2.6,1.1,1.0,.04,"#29b6f6",{stroke:"#ffffff","stroke-width":1.5}));
    [["#e30a17",0],["#1e3a5f",.5],["#fdd835",1.0]].forEach(([c,o])=>g.append(isoFlag(x+.3+o*.5,y+3.2,c)));
    const [sx,sy]=isoP(x+2.0,y+2.6,fl*.75+.35); g.append(sv("rect",{x:sx-26,y:sy-8,width:52,height:12,rx:3,fill:"#1e3a5f"}), sv("text",{x:sx,y:sy+1.5,"text-anchor":"middle","font-size":"7","font-weight":"800",fill:"#fff"},"⚓ YAT KULÜBÜ")); },
  helipad(g,x,y,lv){ g.append(isoQuad(x+.3,y+.3,3.4,3.4,.02,"#78909c")); const [cx,cy]=isoP(x+2,y+2,.03);
    g.append(sv("ellipse",{cx,cy,rx:40,ry:20,fill:"none",stroke:"#fdd835","stroke-width":2.5}), sv("text",{x:cx,y:cy+6,"text-anchor":"middle","font-size":"18","font-weight":"900",fill:"#ffffff"},"H"));
    g.append(facBuilding(x+3.9,y+1.0,1.0,2.4,1.0,"#fafafa","#e0e0e0"), faceY(x+3.9,x+4.9,y+3.4,.6,.75,"#d32f2f"));
    if(lv>=1){ g.append(isoBox(x+1.5,y+1.6,.08,1.0,.6,.45,"#d32f2f",{top:"#ef5350"}), isoBox(x+2.5,y+1.8,.3,1.2,.14,.1,"#b71c1c")); const [rx,ry]=isoP(x+2,y+1.9,.62); g.append(sv("line",{x1:rx-28,y1:ry,x2:rx+28,y2:ry,stroke:"#37474f","stroke-width":2})); } }
};
function facBuilding(x,y,w,d,h,col,roof){ return isoBox(x,y,0,w,d,h,col,{top:roof||shade(col,-.15)}); }
function drawFacility(id,x,y,lv,reduce){
  const g=sv("g",{class:"fac fac-"+id}); const art=(FAC_BY[id]&&FAC_BY[id].art)||id;
  if(FAC_ART2D[art]){ FAC_ART2D[art](g,x,y,lv,reduce); if(lv>=1){ const lm=lvMark(x+1.6,y+1.4,art==="yatkulup"?(2+lv)*.75+1.1:2.2,lv+1); if(lm){ lm.querySelector("text").textContent="Sv"+lv; g.append(lm); } } return g; }
  if(id==="enerji"){
    const rows=1+lv; for(let r=0;r<rows;r++) g.append(solarPanel(x+.3,y+.2+r*.95,2.6));
    g.append(facBuilding(x+3.2,y+2.6,1.2,1,.8,"#eceff1"), faceY(x+3.4,x+3.9,y+3.6,.1,.6,"#ffd54f"));
    g.append(windTurbine(x+4.2,y+.8,reduce)); if(lv>=3) g.append(windTurbine(x+4.3,y+2.0,reduce));
  } else if(id==="kompresor"){
    g.append(facBuilding(x+.4,y+.6,2.6,2,1.3,"#b0bec5","#90a4ae"));
    for(let k=0;k<4;k++) g.append(faceY(x+.7+k*.13,x+.78+k*.13,y+2.6,.05,.95,"#78909c"));
    g.append(faceY(x+.65,x+1.4,y+2.6,.05,.95,"#cfd8dc"), faceY(x+1.8,x+2.7,y+2.6,.6,1.0,"#90caf9"));
    g.append(isoCyl(x+3.6,y+1.1,0,.38,1.5,"#4fc3f7"), isoCyl(x+3.6,y+2.3,0,.38,1.5,"#4fc3f7"));
    if(lv>=2) g.append(isoCyl(x+4.4,y+1.7,0,.3,1.2,"#29b6f6"));
    const [fx,fy]=isoP(x+1.7,y+1.6,1.32); const fan=sv("g",null, sv("ellipse",{cx:fx,cy:fy,rx:9,ry:4.5,fill:"#546e7a"}), sv("line",{x1:fx-7,y1:fy,x2:fx+7,y2:fy,stroke:"#cfd8dc","stroke-width":1.4}), sv("line",{x1:fx,y1:fy-3.5,x2:fx,y2:fy+3.5,stroke:"#cfd8dc","stroke-width":1.4}));
    g.append(fan, isoBox(x+3,y+1.6,.9,.6,.08,.08,"#78909c"), isoBox(x+3,y+2.0,.6,1.1,.08,.08,"#78909c"));
  } else if(id==="su"){
    g.append(isoCyl(x+1.2,y+1.2,0,.75,1.6,"#81d4fa","#b3e5fc"), isoCyl(x+3.0,y+1.2,0,.75,1.6,"#81d4fa","#b3e5fc"));
    if(lv>=2) g.append(isoCyl(x+2.1,y+2.9,0,.55,1.2,"#4fc3f7","#b3e5fc"));
    g.append(facBuilding(x+3.5,y+2.6,1.1,1,.8,"#eceff1"), isoBox(x+1.2,y+1.95,.5,1.8,.08,.08,"#78909c"));
    const [dx,dy]=isoP(x+1.2,y+1.2,1.0); g.append(sv("path",{d:`M${dx},${dy-7} q5,6 0,10 q-5,-4 0,-10 Z`,fill:"#0288d1"}));
  } else if(id==="atik"){
    g.append(facBuilding(x+.4,y+.5,2.8,1.8,1.1,"#eceff1","#cfd8dc"), faceY(x+.4,x+3.2,y+2.3,.75,.9,"#d32f2f"));
    const [sx,sy]=isoP(x+1.8,y+2.3,.45); g.append(sv("circle",{cx:sx,cy:sy,r:7,fill:"#ffeb3b",stroke:"#212121","stroke-width":.8}), sv("text",{x:sx,y:sy+3.5,"text-anchor":"middle","font-size":"10",fill:"#212121"},"☣"));
    [["#e53935",0],["#fdd835",.7],["#1e88e5",1.4]].forEach(([c,o])=>g.append(isoBox(x+.5+o,y+2.8,0,.55,.55,.55,c,{top:shade(c,-.2)})));
    g.append(sv("g",null, isoBox(x+3.4,y+2.4,0,1.2,.6,.6,"#2e7d32"), isoBox(x+3.4,y+2.4,.6,.4,.6,.35,"#43a047"), faceY(x+3.45,x+3.75,y+3.0,.65,.9,"#b3e5fc")));
  } else if(id==="otopark"){
    g.append(isoQuad(x+.2,y+.2,4.6,3.6,.015,"#546e7a"));
    for(let k=0;k<=5;k++) g.append(isoQuad(x+.3+k*.85,y+.3,.06,1.4,.02,"#fafafa"), isoQuad(x+.3+k*.85,y+2.3,.06,1.4,.02,"#fafafa"));
    const cols=["#e53935","#1e88e5","#fdd835","#ffffff","#43a047","#8e24aa","#fb8c00","#3949ab"]; const n=Math.min(10,3+2*lv);
    for(let k=0;k<n;k++){ const row=k%2, col=Math.floor(k/2); g.append(isoCar(x+.42+col*.85,y+(row?2.45:.45),cols[k%cols.length],false)); }
    g.append(isoBox(x+4.6,y+1.9,0,.1,.1,.6,"#455a64"), isoBox(x+3.6,y+1.95,.55,1.0,.05,.05,"#e53935"));
    const [px,py]=isoP(x+4.7,y+.4,1.6); g.append(isoBox(x+4.68,y+.38,0,.06,.06,1.4,"#455a64"), sv("rect",{x:px-7,y:py-8,width:14,height:14,rx:2,fill:"#1565c0"}), sv("text",{x:px,y:py+3,"text-anchor":"middle","font-size":"11","font-weight":"800",fill:"#fff"},"P"));
  } else if(id==="ambulans"){
    g.append(facBuilding(x+.4,y+.5,3.4,1.8,1.25,"#fafafa","#e0e0e0"), faceY(x+.4,x+3.8,y+2.3,1.0,1.12,"#d32f2f"));
    for(let k=0;k<2;k++) g.append(faceY(x+.7+k*1.5,x+1.9+k*1.5,y+2.3,.05,.9,"#cfd8dc"));
    const [cx,cy]=isoP(x+2.1,y+.5,1.6); g.append(sv("rect",{x:cx-3,y:cy-10,width:6,height:18,fill:"#d32f2f"}), sv("rect",{x:cx-9,y:cy-4,width:18,height:6,fill:"#d32f2f"}));
    const amb=(ax,ay)=>{ const [lx,ly]=isoP(ax+.3,ay+.3,.62); return sv("g",null, isoBox(ax,ay,0,.6,1.3,.55,"#ffffff",{top:"#f5f5f5"}), isoBox(ax,ay+.95,.0,.6,.35,.42,"#eeeeee"), faceX(ax+.6,ay+.1,ay+1.2,.22,.32,"#d32f2f"),
      sv("rect",{class:"amb-light",x:lx-4,y:ly-2.5,width:8,height:3,rx:1.2,fill:"#2196f3"})); };
    g.append(amb(x+.9,y+2.6)); if(lv>=2) g.append(amb(x+2.4,y+2.6)); if(lv>=3) g.append(amb(x+3.9,y+2.4));
  } else if(id==="turizm"){
    const fl=2+lv; g.append(facBuilding(x+.6,y+.4,2.6,2.2,fl*.75,"#90caf9","#64b5f6"));
    for(let f=0;f<fl;f++){ for(let k=0;k<4;k++) g.append(faceY(x+.75+k*.6,x+1.2+k*.6,y+2.6,.2+f*.75,.55+f*.75,"#e3f2fd")); for(let k=0;k<3;k++) g.append(faceX(x+3.2,y+.55+k*.65,y+1.0+k*.65,.2+f*.75,.55+f*.75,"#bbdefb")); }
    g.append(isoBox(x+1.3,y+2.6,0,1.2,.5,.08,"#90a4ae"), isoBox(x+1.3,y+2.6,.7,1.2,.6,.06,"#1565c0"));
    const [sx,sy]=isoP(x+1.9,y+2.6,fl*.75+.35); g.append(sv("rect",{x:sx-26,y:sy-8,width:52,height:12,rx:3,fill:"#1565c0"}), sv("text",{x:sx,y:sy+1.5,"text-anchor":"middle","font-size":"7.5","font-weight":"800",fill:"#fff"},"✈ SAĞLIK TURİZMİ"));
    [["#e30a17",0],["#1565c0",.5],["#fdd835",1.0]].forEach(([c,o])=>g.append(isoFlag(x+3.7+o*.6,y+2.9+o*.1,c)));
    g.append(isoCar(x+.3,y+3.1,"#fdd835",true));
  }
  if(lv>=1){ const lm=lvMark(x+1.6,y+1.4,id==="turizm"?(2+lv)*.75+1.1:id==="otopark"?.9:2.0,lv+1); if(lm){ lm.querySelector("text").textContent="Sv"+lv; g.append(lm); } }
  return g;
}

/* ---------- klinik Canvas köprüsü: sabit katmanlar Canvas'ta, etkileşim SVG'de ---------- */

/* ---------- detaylı ekipman çizimleri ---------- */
function eqCart(x,y,top){ // tekerlekli iki katlı tıbbi araba
  const g=sv("g",null);
  [[.2,.24],[.74,.24],[.2,.72],[.74,.72]].forEach(([dx,dy])=>{ g.append(isoBox(x+dx,y+dy,.03,.04,.04,.44,"#b0bec5",{noShadow:true})); const [wx,wy]=isoP(x+dx+.02,y+dy+.02,.02); g.append(sv("circle",{cx:wx,cy:wy,r:1.3,fill:"#37474f"})); });
  g.append(isoBox(x+.16,y+.2,.14,.64,.58,.03,"#cfd8dc",{noShadow:true}), isoBox(x+.16,y+.2,top||.44,.64,.58,.04,"#eceff1",{top:"#f5f7f8"}));
  return g; }
function eqScreen(x0,x1,yv,z0,z1,c){ return sv("g",null, faceY(x0,x1,yv,z0,z1,"#263238"), faceY(x0+.02,x1-.02,yv,z0+.02,z1-.02,c||"#4fc3f7"), faceY(x0+.04,x0+(x1-x0)*.55,yv,z1-.07,z1-.04,"rgba(255,255,255,.75)"), faceY(x0+.04,x0+(x1-x0)*.4,yv,z0+.05,z0+.08,"rgba(255,255,255,.55)")); }
function eqCable(x,y,z,dx,dy,col){ const [a,b]=isoP(x,y,z); return sv("path",{d:`M${a.toFixed(1)},${b.toFixed(1)} q${dx*.4},${dy*1.6} ${dx},${dy}`,stroke:col||"#78909c","stroke-width":1.2,fill:"none","stroke-linecap":"round"}); }
const EQ_KIND={endo:"motor",implantmotor:"motor",surgmotor:"motor",piezo:"motor",scaler:"scaler",airflow:"scaler",periolaser:"laser",photodynamic:"laser",
  obturation:"pen",endoheat:"pen",endoactivation:"pen",apex:"apex",scanner:"scanner",vacuumformer:"vacuum",digital:"pc"};
function eqDevice(x,y,c,id){
  const k=EQ_KIND[id]||"motor", col=c||"#dfe7ea", g=sv("g",null);
  if(k==="pc"){ g.append(isoBox(x+.2,y+.3,0,.6,.4,.7,"#eceff1",{top:"#f5f5f5"}), isoBox(x+.45,y+.42,.7,.06,.06,.12,"#90a4ae",{noShadow:true}), isoBox(x+.22,y+.4,.82,.56,.05,.36,"#263238",{noShadow:true}), eqScreen(x+.24,x+.76,y+.45,.84,1.16,"#81d4fa"), isoBox(x+.3,y+.55,.7,.4,.14,.02,"#cfd8dc",{noShadow:true})); return g; }
  if(k==="scanner"){ g.append(eqCart(x,y,.5)); g.append(isoBox(x+.46,y+.42,.54,.06,.06,.62,"#b0bec5",{noShadow:true}), isoBox(x+.24,y+.38,1.12,.56,.06,.38,"#263238",{noShadow:true}), eqScreen(x+.26,x+.78,y+.44,1.14,1.48,"#a5d6a7"),
      isoBox(x+.62,y+.62,.54,.06,.2,.06,"#eceff1",{noShadow:true}), eqCable(x+.65,y+.7,.56,10,6,"#90a4ae")); return g; }
  if(k==="laser"){ g.append(isoBox(x+.28,y+.3,0,.46,.42,1.05,col,{top:shade(col,.2)}), eqScreen(x+.32,x+.7,y+.72,.66,.94,"#ce93d8"), faceY(x+.36,x+.48,y+.72,.42,.5,"#ef5350"), faceY(x+.52,x+.64,y+.72,.42,.5,"#66bb6a"),
      isoBox(x+.5,y+.45,1.05,.04,.04,.35,"#90a4ae",{noShadow:true}), eqCable(x+.52,y+.47,1.38,14,-4,"#ffb74d"), isoBox(x+.3,y+.32,0,.42,.4,.06,"#78909c",{noShadow:true})); return g; }
  g.append(eqCart(x,y,.44));
  if(k==="motor"){ g.append(isoBox(x+.24,y+.28,.48,.46,.38,.22,col,{top:shade(col,.2)}), eqScreen(x+.28,x+.56,y+.66,.53,.66,"#4fc3f7"), faceY(x+.6,x+.66,y+.66,.56,.62,"#ef5350"),
      eqCable(x+.66,y+.5,.62,12,4,"#90a4ae"), isoBox(x+.7,y+.46,.68,.08,.16,.05,"#eceff1",{noShadow:true}), isoBox(x+.9,y+.9,0,.16,.12,.03,"#455a64",{noShadow:true}));
    if(id==="implantmotor"||id==="surgmotor"||id==="piezo"){ g.append(isoBox(x+.3,y+.3,.7,.03,.03,.55,"#b0bec5",{noShadow:true}), isoBox(x+.24,y+.26,1.12,.12,.08,.2,"rgba(178,235,242,.8)",{noShadow:true}), eqCable(x+.29,y+.3,1.12,4,14,"#e0f7fa")); }
    return g; }
  if(k==="scaler"){ g.append(isoBox(x+.26,y+.3,.48,.44,.36,.2,col,{top:shade(col,.2)}), faceY(x+.3,x+.52,y+.66,.53,.63,"#455a64"), faceY(x+.32,x+.42,y+.66,.55,.61,"#b2ebf2"),
      isoBox(x+.56,y+.36,.68,.12,.12,.24,"rgba(129,212,250,.75)",{noShadow:true}), isoBox(x+.56,y+.36,.92,.12,.12,.03,"#eceff1",{noShadow:true}), eqCable(x+.7,y+.5,.6,12,5,"#cfd8dc")); return g; }
  if(k==="pen"){ g.append(isoBox(x+.26,y+.34,.48,.48,.3,.16,col,{top:shade(col,.2)}), faceY(x+.3,x+.5,y+.64,.52,.6,"#263238"));
    [[.34,"#ef5350"],[.5,"#42a5f5"],[.66,"#ffca28"]].forEach(([dx,pc])=>g.append(isoBox(x+dx,y+.42,.64,.04,.04,.24,pc,{noShadow:true}))); return g; }
  if(k==="apex"){ g.append(isoBox(x+.32,y+.36,.48,.34,.26,.18,col,{top:shade(col,.25)}), eqScreen(x+.35,x+.62,y+.62,.52,.63,"#80cbc4"), eqCable(x+.62,y+.5,.56,10,6,"#78909c"), eqCable(x+.4,y+.5,.56,-8,7,"#ef5350")); return g; }
  if(k==="vacuum"){ g.append(isoBox(x+.22,y+.28,.48,.56,.46,.26,col,{top:"#90a4ae"}), isoBox(x+.28,y+.34,.74,.44,.34,.04,"#eceff1",{noShadow:true}), isoBox(x+.26,y+.3,1.0,.5,.42,.06,"#ffb74d",{noShadow:true}),
      isoBox(x+.26,y+.3,.78,.04,.04,.22,"#90a4ae",{noShadow:true}), isoBox(x+.72,y+.3,.78,.04,.04,.22,"#90a4ae",{noShadow:true}), faceY(x+.3,x+.5,y+.74,.55,.66,"#263238")); return g; }
  return g;
}
function eqSet(x,y,c){ const g=sv("g",null, isoBox(x+.12,y+.18,0,.76,.58,.5,"#e3e9eb",{top:"#d0dadd"}), faceY(x+.16,x+.48,y+.76,.08,.42,"#eef2f4"), faceY(x+.52,x+.84,y+.76,.08,.42,"#eef2f4"),
    isoBox(x+.28,y+.75,.24,.12,.02,.03,"#90a4ae",{noShadow:true}), isoBox(x+.64,y+.75,.24,.12,.02,.03,"#90a4ae",{noShadow:true}),
    isoBox(x+.18,y+.24,.5,.64,.46,.04,shade(c,.55),{noShadow:true}));
  for(let k=0;k<6;k++) g.append(isoBox(x+.24+k*.095,y+.29,.54,.035,.34,.02,k%2?shade(c,-.15):"#b0bec5",{noShadow:true}), isoBox(x+.24+k*.095,y+.29,.56,.035,.07,.03,c,{noShadow:true}));
  return g; }
function eqCabinet(x,y,c){ const col=c||"#eef2f3"; const g=sv("g",null, isoBox(x+.05,y+.08,0,.9,.42,.66,col,{top:"#d9e2e5"}), isoQuad(x+.32,y+.14,.36,.26,.665,"#b8c7cc"), isoBox(x+.47,y+.1,.66,.04,.04,.18,"#9aa5a9",{noShadow:true}), isoBox(x+.47,y+.1,.84,.04,.12,.03,"#9aa5a9",{noShadow:true}));
  for(let r=0;r<3;r++){ g.append(faceY(x+.1,x+.48,y+.5,.06+r*.2,.22+r*.2,"#f5f8f9"), faceY(x+.52,x+.9,y+.5,.06+r*.2,.22+r*.2,"#f5f8f9"), faceY(x+.24,x+.34,y+.5,.15+r*.2,.17+r*.2,"#90a4ae"), faceY(x+.66,x+.76,y+.5,.15+r*.2,.17+r*.2,"#90a4ae")); }
  return g; }
function eqAutoclave(x,y){
  const g=sv("g",null, isoBox(x+.06,y+.12,0,.88,.7,.42,"#cfd8dc",{top:"#e0e6e9"}), faceY(x+.1,x+.9,y+.82,.06,.36,"#eceff1"), isoBox(x+.1,y+.16,.42,.8,.6,.5,"#f5f7f8",{top:"#ffffff"}));
  const circ=(r,z)=>{ const pts=[]; for(let k=0;k<20;k++){ const a=k/20*Math.PI*2; pts.push(isoP(x+.42+r*Math.cos(a), y+.76, z+r*Math.sin(a))); } return ptsStr(pts); };
  g.append(sv("polygon",{points:circ(.2,.66),fill:"#90a4ae"}), sv("polygon",{points:circ(.16,.66),fill:"#cfd8dc"}), sv("polygon",{points:circ(.1,.66),fill:"rgba(129,212,250,.7)"}));
  g.append(eqScreen(x+.68,x+.86,y+.76,.72,.84,"#a5d6a7"), faceY(x+.7,x+.76,y+.76,.58,.63,"#66bb6a"), faceY(x+.78,x+.84,y+.76,.58,.63,"#ef5350"));
  g.append(isoBox(x+.16,y+.2,.92,.7,.5,.03,"#b0bec5",{noShadow:true}));
  for(let k=0;k<3;k++) g.append(isoBox(x+.2+k*.22,y+.26,.95,.18,.36,.06,["#90caf9","#a5d6a7","#ffe082"][k],{noShadow:true}));
  return g; }
function eqXray(x,y){ const g=sv("g",null, isoBox(x+.2,y+.2,0,.6,.6,.05,"#cfd8dc",{noShadow:true}), isoBox(x+.45,y+.45,.05,.1,.1,1.35,"#eceff1",{top:"#ffffff"}), faceX(x+.55,y+.48,y+.52,.4,1.3,"#b0bec5"),
    isoBox(x+.42,y+.42,1.38,.16,.16,.06,"#90a4ae",{noShadow:true}), isoBox(x+.5,y+.46,1.4,.55,.06,.06,"#eceff1",{noShadow:true}), isoBox(x+.98,y+.44,1.24,.08,.08,.24,"#cfd8dc",{noShadow:true}));
  g.append(isoCyl(x+1.0,y+.62,1.08,.13,.26,"#f5f5f5","#ffffff"), isoCyl(x+1.0,y+.8,1.12,.07,.14,"#b0bec5","#ffd54f"));
  g.append(isoBox(x+.12,y+.08,.8,.22,.08,.28,"#eceff1",{noShadow:true}), faceY(x+.14,x+.32,y+.16,.86,1.02,"#263238"), faceY(x+.16,x+.22,y+.16,.9,.98,"#ffca28"));
  return g; }
function eqCbct(x,y){ const g=sv("g",null, isoBox(x+.05,y+.05,0,.9,.9,.08,"#90a4ae",{top:"#b0bec5"}), isoBox(x+.12,y+.1,.08,.36,.3,1.5,"#f5f7f8",{top:"#ffffff"}), faceY(x+.16,x+.44,y+.4,.3,1.45,"#eceff1"),
    isoBox(x+.12,y+.12,1.46,.84,.22,.12,"#f5f7f8",{noShadow:true}), isoBox(x+.18,y+.3,1.0,.18,.5,.46,"#eceff1",{noShadow:true}), isoBox(x+.74,y+.3,1.0,.18,.5,.46,"#eceff1",{noShadow:true}),
    faceY(x+.2,x+.32,y+.8,1.1,1.36,"#1565c0"), isoBox(x+.46,y+.62,.9,.1,.1,.08,"#cfd8dc",{noShadow:true}), isoBox(x+.44,y+.6,.3,.06,.06,.6,"#b0bec5",{noShadow:true}),
    isoBox(x+.56,y+.12,.7,.32,.05,.22,"#263238",{noShadow:true}), eqScreen(x+.58,x+.86,y+.17,.72,.9,"#90caf9"));
  return g; }
function eqSofa(x,y,c){ const d=shade(c,-.12), l=shade(c,.15);
  return sv("g",null, isoBox(x+.05,y+.28,0,.9,.6,.08,"#5d4037",{noShadow:false}), isoBox(x+.08,y+.3,.08,.84,.56,.16,c,{top:l}),
    isoBox(x+.1,y+.32,.24,.38,.5,.07,l,{noShadow:true}), isoBox(x+.52,y+.32,.24,.38,.5,.07,l,{noShadow:true}),
    isoBox(x+.08,y+.3,.24,.84,.14,.34,d,{noShadow:true}), isoBox(x+.05,y+.3,.08,.1,.58,.32,d,{noShadow:true}), isoBox(x+.85,y+.3,.08,.1,.58,.32,d,{noShadow:true}),
    isoBox(x+.66,y+.38,.31,.18,.12,.16,"#ffcc80",{noShadow:true})); }
function eqDesk(x,y){ return sv("g",null, isoBox(x+.05,y+.35,0,1.9,.45,.58,"#f5f5f5",{top:"#c08552"}), faceY(x+.1,x+1.9,y+.8,.12,.42,"#1c7562"), faceY(x+.1,x+1.9,y+.8,.44,.5,"#ffffff"),
    isoBox(x+.05,y+.35,.58,1.9,.2,.06,"#d7a86e",{noShadow:true}), isoBox(x+.5,y+.42,.64,.05,.05,.1,"#90a4ae",{noShadow:true}), isoBox(x+.3,y+.4,.74,.45,.04,.28,"#263238",{noShadow:true}), eqScreen(x+.32,x+.73,y+.44,.76,1.0,"#81d4fa"),
    isoBox(x+1.3,y+.42,.64,.2,.14,.12,"#eceff1",{noShadow:true}), isoBox(x+1.6,y+.45,.64,.14,.14,.14,"#8d6e63",{noShadow:true}), isoBox(x+1.58,y+.43,.78,.18,.18,.12,"#43a047",{noShadow:true})); }
function eqBench(x,y,c){ const top=shade(c||"#c9b37e",.1); const g=sv("g",null, isoBox(x+.04,y+.2,0,.92,.6,.56,"#eceff1",{top}), isoBox(x+.04,y+.2,.56,.92,.6,.05,c||"#c9b37e",{top,noShadow:true}));
  for(let r=0;r<2;r++) g.append(faceY(x+.08,x+.46,y+.8,.08+r*.24,.28+r*.24,"#f7f9fa"), faceY(x+.5,x+.92,y+.8,.08+r*.24,.28+r*.24,"#f7f9fa"), faceY(x+.22,x+.32,y+.8,.17+r*.24,.19+r*.24,"#90a4ae"), faceY(x+.66,x+.76,y+.8,.17+r*.24,.19+r*.24,"#90a4ae"));
  g.append(isoBox(x+.14,y+.28,.61,.2,.14,.1,"#f5f0e6",{noShadow:true}), isoBox(x+.38,y+.3,.61,.18,.12,.08,"#f6d6c8",{noShadow:true}), isoBox(x+.66,y+.3,.61,.06,.06,.34,"#90a4ae",{noShadow:true}), isoBox(x+.58,y+.26,.95,.24,.16,.06,"#cfd8dc",{noShadow:true}));
  const [lx,ly]=isoP(x+.7,y+.34,.93); g.append(sv("ellipse",{cx:lx,cy:ly,rx:3,ry:1.4,fill:"#fff59d"}));
  return g; }
function eqFurnace(x,y){ const g=sv("g",null, eqCart(x,y,.46), isoBox(x+.22,y+.28,.5,.56,.48,.3,"#eceff1",{top:"#f5f5f5"}), eqScreen(x+.28,x+.52,y+.76,.56,.72,"#ffab91"));
  g.append(isoCyl(x+.53,y+.52,.8,.2,.28,"#cfd8dc","#eceff1"), isoCyl(x+.53,y+.52,1.08,.1,.05,"#b0bec5","#ff7043")); return g; }
function eqMilling(x,y){ return sv("g",null, isoBox(x+.1,y+.12,0,.8,.72,.95,"#eceff1",{top:"#f5f5f5"}), faceY(x+.18,x+.62,y+.84,.3,.82,"rgba(129,212,250,.45)"), faceY(x+.2,x+.6,y+.84,.3,.34,"#90a4ae"),
    isoBox(x+.34,y+.5,.5,.06,.06,.3,"#78909c",{noShadow:true}), isoBox(x+.28,y+.44,.38,.18,.18,.08,"#fff8e1",{noShadow:true}), eqScreen(x+.66,x+.84,y+.84,.62,.8,"#80cbc4"), faceY(x+.12,x+.88,y+.84,.04,.08,"#1c7562")); }
function eqPrinter(x,y){ return sv("g",null, eqCart(x,y,.44), isoBox(x+.26,y+.3,.48,.48,.42,.22,"#eceff1",{top:"#f5f5f5"}), isoBox(x+.3,y+.34,.7,.4,.34,.34,"rgba(255,152,0,.55)",{noShadow:true}),
    isoBox(x+.34,y+.4,.72,.32,.22,.03,"#90a4ae",{noShadow:true}), isoBox(x+.44,y+.46,.75,.12,.1,.08,"#ce93d8",{noShadow:true}), faceY(x+.3,x+.46,y+.72,.52,.62,"#263238")); }
function eqMicroscope(x,y){ return sv("g",null, isoBox(x+.25,y+.25,0,.5,.5,.06,"#90a4ae",{noShadow:false}), isoBox(x+.46,y+.46,.06,.08,.08,1.5,"#eceff1",{top:"#ffffff"}),
    isoBox(x+.48,y+.48,1.5,.5,.06,.06,"#cfd8dc",{noShadow:true}), isoBox(x+.94,y+.44,1.24,.06,.06,.3,"#cfd8dc",{noShadow:true}),
    isoBox(x+.86,y+.34,1.0,.22,.3,.24,"#f5f5f5",{noShadow:true}), isoCyl(x+.97,y+.68,.98,.06,.1,"#37474f","#90caf9"), isoBox(x+.86,y+.3,1.22,.08,.16,.1,"#37474f",{noShadow:true})); }
Object.assign(ISO_SHAPES,{
  device:(x,y,c,id)=>eqDevice(x,y,c,id), set:(x,y,c)=>eqSet(x,y,c||"#5d6d7e"), cabinet:(x,y,c)=>eqCabinet(x,y,c), autoclave:(x,y)=>eqAutoclave(x,y),
  xray:(x,y)=>eqXray(x,y), cbct:(x,y)=>eqCbct(x,y), sofa:(x,y,c)=>eqSofa(x,y,c||"#7b6cc2"), desk:(x,y)=>eqDesk(x,y), bench:(x,y,c)=>eqBench(x,y,c),
  furnace:(x,y)=>eqFurnace(x,y), milling:(x,y)=>eqMilling(x,y), printer:(x,y)=>eqPrinter(x,y), microscope:(x,y)=>eqMicroscope(x,y)
});

/* ---------- günün saati, dış cephe, komşu bina detayları ---------- */
function todMode(){ return ISO_STATE.tod||"auto"; }
function todIsNight(){ const m=todMode(); if(m==="night") return true; if(m==="day"||m==="sunset") return false; const hr=new Date().getHours(); return hr<7||hr>=20; }
function todIsSunset(){ const m=todMode(); if(m==="sunset") return true; if(m!=="auto") return false; const hr=new Date().getHours(); return hr>=18&&hr<20; }

/* =================== 🧊 3B KLİNİK — Three.js (r128) =================== */
const C3D={loading:null};
let WEBGL_OK=null;
function webglOK(){ if(WEBGL_OK!==null) return WEBGL_OK; try{ const c=document.createElement("canvas"); const gl=window.WebGLRenderingContext && (c.getContext("webgl")||c.getContext("experimental-webgl")); WEBGL_OK=!!gl;
  try{ const ext=gl&&gl.getExtension("WEBGL_lose_context"); if(ext) ext.loseContext(); }catch(e){} }catch(e){ WEBGL_OK=false; } return WEBGL_OK; }

/* ---------- 🔍 3B KLİNİK DENETİMİ, 🤚 KOLTUK BAŞI ASİSTANLIK VE 📘 CİHAZ REHBERİ ---------- */
const CLINIC_AUDITS=[
  {rooms:["steri","reception"],ic:"☣️",tag:"Sterilizasyon",mod:"steril",t:"Kesici-delici atık kutusu taşmak üzere!",
   desc:"Sterilizasyon alanında sarı kesici-delici atık kutusunun doluluk çizgisi aşılmış ve kapağı açık bırakılmış.",
   q:"Sarı kesici-delici tıbbi atık kutuları en fazla ne kadar dolduğunda kilitlenerek yenisiyle değiştirilmelidir?",
   o:["3/4 (%75) doluluk oranına ulaştığında, sıkıştırılmadan kapatılmalıdır","Tamamen (%100) dolana kadar eldivenle bastırılarak doldurulmalıdır","İçindeki iğneler otoklavlandıktan sonra boşaltılıp tekrar kullanılmalıdır","Yalnızca hafta sonu genel temizlikte kapatılmalıdır"],
   e:"Kesici-delici atık kutuları 3/4 (%75) doluluk çizgisini geçmeden kilitlenir; kesinlikle elle bastırılmaz ve boşaltılıp tekrar kullanılmaz."},
  {rooms:["steri"],ic:"♨️",tag:"Otoklav yükü",mod:"steril",t:"Otoklav poşetleri üst üste sıkıştırılmış!",
   desc:"Otoklav tepsisinde sterilizasyon poşetleri yatay ve sıkışık dizilmiş; buhar sirkülasyonu engelleniyor.",
   q:"Otoklavda poşetli aletlerin doğru yerleştirme kuralı aşağıdakilerden hangisidir?",
   o:["Kağıt yüz kağıda, film yüz filme bakacak şekilde dik/aralıklı dizilir ve haznenin %75'i aşılmaz","Daha çok alet alması için poşetler yatay olarak üst üste sıkıca istiflenir","Film yüzeyler ısıyı tutması için altta, metal tepsiye yapışık konur","Nemli çıkan poşetler hemen elle alınıp kapalı çekmeceye kaldırılır"],
   e:"Buharın nüfuz etmesi ve kurumanın tam olması için poşetler dikey tel raflara kağıt-kağıt / film-film bakacak biçimde aralıklı konur; nemli paketler soğuyup kuruyana dek ellenmez."},
  {rooms:["xray"],ic:"🩻",tag:"Radyasyon",mod:"radyo",t:"Röntgen odasında koruyucu önlük askıda kalmış!",
   desc:"Periapikal çekim hazırlığında kurşun önlük ve tiroid koruyucu hastaya giydirilmeden çekim düğmesine yönelinmiş.",
   q:"Dental radyoloji çekimlerinde radyasyon güvenliği (ALARA ilkesi) için hangisi doğrudur?",
   o:["Hastaya kurşun önlük ve tiroid koruyucu takılır; personel kurşun paravan arkasından veya en az 2 m uzaktan çekim yapar","Film kayarsa tekniker eldivenle filmi hastanın ağzında kendisi tutmalıdır","Dijital sensör kullanıldığında kurşun önlüğe ve kapalı kapıya hiç gerek yoktur","Işın tüpü hastanın yüzünden 30 cm uzakta tutulmalıdır"],
   e:"ALARA ilkesi gereği hastaya kurşun önlük/tiroid koruyucu takılır; personel asla filmi eliyle tutmaz ve kurşunlu bölme arkasından çekimi başlatır."},
  {rooms:["op1","op2","perio"],ic:"🪑",tag:"Ergonomi",mod:"asistan",t:"Dört elli çalışmada ergonomik saat pozisyonu hatası!",
   desc:"Muayene koltuğunda asistan taburesi hekimle aynı hizada alçakta kalmış ve alet transferi hastanın yüz hizasının üzerinden yapılıyor.",
   q:"Sağ elini kullanan bir diş hekimiyle dört elli çalışmada klinik asistanının doğru konum ve transfer kuralı nedir?",
   o:["Asistan saat 2–4 bölgesinde, hekimden 10–15 cm daha yüksekte oturur; transferi hastanın çene hizasındaki transfer bölgesinde yapar","Asistan saat 9–10 bölgesinde ayakta durur ve aletleri hastanın göz hizasından uzatır","Asistan hekimden 15 cm daha alçakta oturarak tepsiyi kucağında tutar","Yüksek vakumlu aspiratörü hekim, aeratörü ise asistan tutar"],
   e:"Sağlak hekim saat 9–12, asistan saat 2–4 aralığında konumlanır; görüş alanı için asistan taburesi hekimden 10–15 cm yüksek ayarlanır ve göz hizasından asla kesici alet geçirilmez."},
  {rooms:["endo"],ic:"🌀",tag:"Endodonti",mod:"endo",t:"Kanal yıkamasında izolasyon ve iğne kontrolü!",
   desc:"Endodonti tepsisinde sodyum hipoklorit (NaOCl) enjektörüne düz açık uçlu kalın iğne takılmış ve rubber-dam klempi hazır değil.",
   q:"Kök kanalı irrigasyonunda hipoklorit kazasını (apikalden taşmayı) önlemek için hangi önlem zorunludur?",
   o:["Rubber-dam takılmalı, yandan delikli irrigasyon iğnesi kanalda sıkıştırılmadan ve çalışma boyundan 1–2 mm kısa kullanılmalıdır","İğne apikal foramene tam sıkıştırılarak yüksek basınçla solüsyon verilmelidir","Rubber-dam yerine yalnızca pamuk rulo ile izolasyon yeterlidir","NaOCl yerine yalnızca basınçlı hava-su spreyi kullanılmalıdır"],
   e:"NaOCl dokulara taşarsa şiddetli nekroz yapar; rubber-dam izolasyonu şarttır ve yandan delikli iğne kanalda sıkışmadan ileri-geri hareketle uygulanır."},
  {rooms:["surgery","implant"],ic:"🦴",tag:"Asepsi",mod:"cer",t:"Cerrahi steril örtüye kontamine temas şüphesi!",
   desc:"Cerrahi hazırlık sırasında steril eldiven giyilmeden önce steril örtünün kenarına ve davye ucuna temas edilmiş.",
   q:"Steril cerrahi tepsiye steril olmayan bir el veya malzeme temas ettiğinde tekniker ne yapmalıdır?",
   o:["Steril zincir bozulduğu için kontamine olan alet/örtü derhal değiştirilmeli, işleme öyle başlanmalıdır","Temas edilen bölge kuru gazlı bezle silinip işleme devam edilmelidir","Alkol sıkılıp 5 saniye beklenmesi sterilite için yeterlidir","Yalnızca implant vakalarında değiştirilir, diş çekiminde gerekmez"],
   e:"Cerrahide asepsi mutlaktır: sterilitesi şüpheli her örtü veya alet kontamine kabul edilir ve yenisiyle değiştirilir."},
  {rooms:["lab"],ic:"🧪",tag:"Ölçü hijyeni",mod:"olcu",t:"Dezenfekte edilmemiş ölçü kaşığı alçı tezgâhında!",
   desc:"Hastanın ağzından çıkarılan aljinat ölçü, kan ve tükürük kalıntılarıyla doğrudan alçı döküm tezgâhına bırakılmış.",
   q:"Ağızdan çıkarılan aljinat ölçünün laboratuvara geçmeden önceki doğru dezenfeksiyon protokolü hangisidir?",
   o:["Önce akan su altında tükürük/kan yıkanır, uygun dezenfektan sprey sıkılıp nemli kapalı poşette önerilen süre bekletilir","Boyutsal değişim olmasın diye yıkanmadan doğrudan sert alçı dökülür","Otoklavda 121 °C'de 15 dakika steril edildikten sonra alçı dökülür","Saatlerce açık havada kurutulduktan sonra suya batırılır"],
   e:"Aljinat ölçüler çapraz enfeksiyonu önlemek için önce akan suda durulanır, sprey dezenfektanla kısa süre kapalı nemli ortamda bekletilir ve bekletilmeden alçı dökülür."},
  {rooms:["reception"],ic:"🛋️",tag:"İlk yardım",mod:"asistan",t:"Bekleme salonunda senkop (bayılma) hazırlık denetimi!",
   desc:"Anamnezinde iğne korkusu ve tansiyon düşüklüğü olan hasta koltuğa alınacak; acil müdahale adımları soruluyor.",
   q:"Dental koltukta vazovagal senkop (bayılma) gelişen hastada ilk yapılması gereken pozisyon ve uygulama nedir?",
   o:["Ağız içi aletler çıkarılır, koltuk sırtüstü yatırılıp bacaklar kalp seviyesinin biraz üzerine kaldırılır (Trendelenburg / supin) ve hava yolu açılır","Hasta hemen dik oturtulup başı öne doğru dizlerinin arasına bastırılır","Bilinci kapalı hastaya hemen ağızdan şekerli su içirilir","Hasta ayağa kaldırılıp koridorda yürütülür"],
   e:"Vazovagal senkopta beyin kanlanmasını artırmak için ağız içi temizlenir, hasta sırtüstü yatırılıp ayakları hafif yükseltilir ve solunum yolu kontrol edilir."}
];
const CHAIR_ASSISTS=[
  {rooms:["op1","op2"],mod:"restor",q:"Hekim mine-dentin asitlemesini bitirdi, yıkayıp hafif kuruttu. Şimdi kaviteye ne uzatırsın?",
   o:["Adeziv (bonding) ajan ve aplikatör fırça (microbrush)","Aljinat spatülü ve lastik kap","Gutta-perka ana konu","Sütür makası ve portegü"],
   e:"Asitleme ve yıkama sonrası dentin nemliliği korunarak adeziv (bonding) ajan microbrush ile uygulanır ve ışıkla polimerize edilir."},
  {rooms:["op1","op2"],mod:"restor",q:"Hekim kompozit tabakasını yerleştirdi ve şekillendirdi. Polimerizasyon için ne hazırlarsın?",
   o:["LED ışınlı dolgu cihazı ve turuncu koruyucu filtre/gözlük","Ultrasonik kavitron ucu","Apeks bulucu dudak klipsi","Oklüzal mum ısıtıcısı"],
   e:"Kompozit rezin mavi LED ışıkla polimerize edilirken hekim ve asistanın göz sağlığı için turuncu koruyucu filtre tutulur."},
  {rooms:["op1","op2","perio","surgery","endo","implant"],mod:"asistan",q:"Aeratörle su soğutmalı kesim başladı; ağız tabanında su ve aerosol birikiyor. Ne yaparsın?",
   o:["Yüksek vakumlu cerrahi aspiratör ucunu dişin çalışma yüzeyine yakın, hekimin görüşünü kapatmadan konumlandırırsın","Hastaya her 5 saniyede bir kalkıp tükürmesini söylersin","Aeratörün soğutma suyunu tamamen kapatırsın","Aspiratörü dilin tam ortasına bastırarak tutarsın"],
   e:"Yüksek vakumlu aspiratör ucu çalışılan dişe yakın ve aynayı/görüşü engellemeyecek açıyla tutularak aerosol ve sıvı anında uzaklaştırılır."},
  {rooms:["endo"],mod:"endo",q:"Hekim kök kanalı çalışma boyunu doğrulayacak. Hangi cihaz ve aparatı bağlarsın?",
   o:["Elektronik apeks bulucu: dudak klipsi hastanın dudağına, eğe tutucu kanal eğesine","LED ışık cihazı: fiber uç kuron tepesine","Kavitron cihazı: su ayarı maksimumda","Artikülasyon kağıdı ve Miller pensi"],
   e:"Apeks bulucu devresi dudak klipsi ve kanal içindeki metal eğeye takılan klips ile tamamlanarak apikal daralma tespit edilir."},
  {rooms:["endo"],mod:"endo",q:"Kanal şekillendirme ve yıkama bitti; dolum öncesi kanalları kurutmak için hekim ne ister?",
   o:["Son eğe numarasıyla uyumlu steril kağıt konlar (paper point) ve presel","Gümüş amalgam kapsülü ve fulvar","Karborundum separe diski","Kama ve Tofflemire matris tutucu"],
   e:"İrrigasyon sonrası kök kanalları, ana eğe çapına uygun steril kağıt konlarla (paper point) presel yardımıyla kurulanır."},
  {rooms:["perio"],mod:"perio",q:"Hekim supragingival diş taşlarını temizledi; şimdi kök yüzeyinde subgingival küretaj yapacak. Hangisini uzatırsın?",
   o:["Bölgeye uygun numaralı Gracey küret","Üst molar çekim davyesi","Mum spatülü ve bol","Kuron sökücü çekiç"],
   e:"Gracey küretler tek kesici kenarlı ve bölgeye özgü açılı oldukları için dişeti altı (subgingival) küretaj ve kök yüzeyi düzleştirmede kullanılır."},
  {rooms:["surgery"],mod:"cer",q:"Hekim diş çekimi öncesi dişeti ataşmanını ayırdı, şimdi dişi alveol soketinde gevşetecek (lüksasyon). İlk ne uzatırsın?",
   o:["Uygun uçlu düz veya açılı elevatör (bein elevatörü)","Polisaj lastiği ve profilaksi patı","Kanal patı ve lentülo","Ölçü kaşığı ve aljinat"],
   e:"Çekimde davyeden önce elevatör kullanılarak dişin periodontal lifleri gevşetilir ve lüksasyon sağlanır; böylece kök kırığı riski azalır."},
  {rooms:["surgery","implant"],mod:"cer",q:"Cerrahi işlem bitti, flep yerine adapte edildi ve dikiş atılacak. Hekime hangi üçlüyü uzatırsın?",
   o:["Portegü (iğne tutucu), atravmatik sütür ve dişli doku pensi / cerrahi makas","Bunsen beki, mum spatülü ve artikülatör","Rubber-dam zımbası, klemp pensi ve çerçeve","Apeks bulucu, spreader ve güta-perka"],
   e:"Sütür atılırken iğne portegü ile tutulur, flep kenarı doku pensi ile desteklenir ve düğüm sonrası cerrahi makasla kesilir."},
  {rooms:["implant"],mod:"abut",q:"Hekim implant üstü abutment vidasını üretici değerinde kontrollü sıkmak istiyor. Hangisini verirsin?",
   o:["Kalibreli tork anahtarı (raşet) ve uygun hex/torx tornavida ucu","Standart teknik pense","Kök ucu elevatörü","Amalgam tabancası"],
   e:"İmplant üst yapı vidalarının gevşememesi veya kırılmaması için üreticinin belirttiği Ncm değerinde tork anahtarı (raşet) kullanılır."}
];
const TECH_GUIDE={
  unit:{mods:["asistan","steril"],r:["Her hasta arasında reflektör kolu, tetiyer ve tabla yüzey dezenfektanıyla silinmelidir.","Gün başında ve hastalar arasında ünit su yolları ve aeratör hortumu 20–30 sn boşa çalıştırılmalıdır.","Gün sonunda aspiratör filtreleri temizlenmeli ve aspirasyon hattından özel dezenfektan solüsyon geçirilmelidir."]},
  unit2:{mods:["asistan","steril"],r:["İkinci tedavi odasında çapraz kontaminasyonu önlemek için tek kullanımlık bariyer filmler her hastada yenilenir.","Başlıklar (aeratör, anguldruva) her hasta sonrası sökülüp iç-dış yağlanarak otoklavlanmalıdır.","Ayak pedalı ve hekim/asistan tabure yüksekliği dört elli çalışma ergonomisine göre ayarlanır."]},
  steri:{mods:["steril"],r:["Poşetler kağıt yüz kağıda, film yüz filme bakacak şekilde dik dizilir; kazan hacminin %75'i aşılmaz.","Her döngüde kimyasal indikatör (Bowie-Dick / sınıf 5-6), düzenli aralıklarla biyolojik spor testi kontrol edilir.","Döngü bittiğinde nemli paketlere el sürülmez; tam kuruduktan sonra tarih kontrolüyle kapalı dolaba kaldırılır."]},
  xray:{mods:["radyo"],r:["Çekim öncesi hastanın metal takı/hareketli protezleri çıkarılır ve kurşun önlük + tiroid koruyucu giydirilir.","Dijital sensör veya fosfor plak her hastada tek kullanımlık hijyenik kılıfla ağız içine yerleştirilir.","Tekniker asla sensörü hastanın ağzında eliyle tutmaz; kurşun bölme arkasından veya ≥ 2 m uzaktan şutlama yapar."]},
  cbct:{mods:["radyo","cer"],r:["3B tomografi öncesi hareket artefaktını önlemek için çene desteği ve baş sabitleyici simetrik ayarlanır.","ALARA ilkesi gereği yalnızca ilgili bölgeyi kapsayan en küçük görüntüleme alanı (FOV) seçilir.","Gözlük, küpe, saç tokası ve metal protezler saçılma (metal artefaktı) yapmaması için mutlaka çıkartılır."]},
  apex:{mods:["endo"],r:["Dudak klipsi mukozaya temas edecek biçimde köşeye asılır; eğe klipsi metal şafta takılır.","Kanal içindeki aşırı NaOCl/kan taşması kısa devre yapıp hatalı ölçüm vereceğinden pulpa odası pamukla kurulanır.","Eğe klipsi ve dudak kancası her hasta sonrası otoklavda steril edilmelidir (ana kablo dezenfekte edilir)."]},
  endo:{mods:["endo"],r:["Kullanılacak NiTi döner eğe sisteminin üretici devir (RPM) ve tork (Ncm) değerleri motora doğru girilmelidir.","Kanal şekillendirme sırasında eğe zorlanmamalı, her eğe geçişinde NaOCl irrigasyonu yapılmalıdır.","Anguldruva başlığı her hastadan sonra yağlanıp poşetlenerek otoklavlanır."]},
  rotary:{mods:["endo"],r:["NiTi döner eğeler kullanılmadan önce yiv açılması veya bükülme (metal yorgunluğu) açısından gözle kontrol edilir.","Her eğenin kullanım sayısı endoblok/silikon stoper halkalarıyla takip edilerek kırılma riski önlenir.","Kullanım sonrası ultrasonik banyoda organik artıklar uzaklaştırılıp otoklavda steril edilir."]},
  obturation:{mods:["endo"],r:["Isı ucu çalışma boyundan 3–5 mm kısa olacak biçimde silikon stoperle işaretlenir.","Tek kullanımlık veya steril gutta-perka kartuşları cihaza takılırken ısı koruyucu kılıf kontrol edilir.","İşlem bitiminde uç soğumadan dokunulmaz; gutta kalıntıları uygun çözücüyle temizlenir."]},
  microscope:{mods:["endo"],r:["Mercek yüzeyleri çizilmemesi için yalnızca mikrofiber lens beziyle silinir; alkollü mendil sürülmez.","Tutma kollarına her hasta öncesi steril veya tek kullanımlık bariyer kılıf geçirilir.","Hasta koltuğu yatırıldıktan sonra önce hekimin pupiller mesafesi ve netlik ayarı sabitlenir."]},
  scaler:{mods:["perio"],r:["Ultrasonik uç diş yüzeyine dik değil, 0–15° paralel açıyla ve hafif temasla uygulanır (mineyi çizmemek için).","Isınmayı önlemek için su soğutma spreyi ince sis oluşturacak biçimde açık tutulur ve yüksek vakumla çekilir.","Kalp pili (eski tip) taşıyan hastalarda manyetostriktif cihazlar açısından anamnez mutlaka kontrol edilir."]},
  airflow:{mods:["perio"],r:["Toz haznesine yalnızca üreticinin belirttiği granül boyutundaki (glisin/eritritol/bikarbonat) kuru toz konur.","Nozul dişeti oluğuna dik tutulmaz; hastaya ve ekibe koruyucu gözlük takılır, güçlü aspirasyon yapılır.","Tıkanmayı önlemek için gün sonunda hava-su hattı kuru havayla üflenerek temizlenir."]},
  forceps:{mods:["cer"],r:["Üst çene davyelerinde uçlar sapla düz/hafif açılı, alt çene davyelerinde ise sapla ~90° dik açılıdır; tepsiye dişe göre seçilir.","Menteşe bölgesinde kan ve doku kalıntısı kalmaması için fırçalama/ultrasonik yıkama sonrası menteşe açık poşetlenir.","Otoklav öncesi cerrahi alet sütü (suda çözünür yağlayıcı) ile eklem hareketliliği korunur."]},
  elevators:{mods:["cer"],r:["Elevatör komşu sağlam dişe değil, alveol kemiğine destek alınarak kontrollü rotasyonla kullanılır.","Uç kenarlarında çentik veya körelme varsa cerrahi öncesi hekime bildirilir.","Kesici/sivri uçların poşeti delmemesi için otoklav poşetine uç koruyucu ile yerleştirilir."]},
  suture:{mods:["cer"],r:["Atravmatik sütür paketinin iğne kesiti (ters keskin/yuvarlak), kalınlığı (3/0, 4/0) ve son kullanma tarihi kontrol edilir.","Portegü ucunun kilit dişleri aşınmışsa iğne döneceğinden paketleme öncesi test edilir.","İşlem bitiminde sütür iğnesi elden ele verilmez; doğrudan portegüyle sarı kesici-delici atık kutusuna atılır."]},
  implantmotor:{mods:["abut","cer"],r:["Fizyodispenser serum fizyolojik irrigasyon hattı steril serum torbasına aseptik teknikle bağlanır.","Osteotomi sırasında kemiğin ısınmaması için dış/iç serum akışı çalışmadan önce pedal ile test edilir.","İmplant yerleştirme aşamasında devir düşürülüp (ör. 25–35 RPM) tork sınırı (Ncm) hekimin istediği değere alınır."]},
  torque:{mods:["abut"],r:["Tork anahtarı (raşet) yay mekanizmasının bozulmaması için otoklava yüksüz (sıfır/gevşek) konumda konur.","İmplant markasına uygun hex/torx driver ucu tam oturtulmadan kuvvet uygulanmaz.","Hasta ağzına düşme (aspirasyon) riskine karşı driver arkasına diş ipi bağlanması güvenlik sağlar."]},
  tray:{mods:["olcu"],r:["Kaşık boyutu diş arkını tüm yüzeylerden 3–4 mm boşluk bırakacak ve tüberleri/retromolar bölgeyi örtecek biçimde seçilir.","Aljinat veya elastomerik ölçü maddesinin kaşıktan ayrılmaması için delikli kaşık veya uygun kaşık adezivi kullanılır.","Metal kaşıklar alçı/ölçü artıklarından tamamen arındırıldıktan sonra otoklavda steril edilir."]},
  articulator:{mods:["tam","gecici"],r:["Modeller artikülatöre bağlanmadan önce insizal pin '0' çizgisine sabitlenir ve kondil kilitleri kapatılır.","Montaj alçısının genleşmesini azaltmak için düşük genleşmeli montaj alçısı doğru su/toz oranıyla karıştırılır.","İşlem sonrası alçı kalıntıları nemli bezle temizlenir; hareketli menteşeler kuru tutulur."]},
  furnace:{mods:["gecici"],r:["Porselen fırını her çalışma haftasında vakum pompası sızdırmazlığı ve sıcaklık kalibrasyonu açısından kontrol edilir.","Restorasyonlar pişirme tablasına (petek/pin) glazür yüzeyi tablaya değmeyecek şekilde yerleştirilir.","Soğuma aşamasında termal şok çatlağını önlemek için fırın kapağı ani açılmaz."]},
  scanner:{mods:["olcu","gecici"],r:["Tarama öncesi diş yüzeyleri ve dişeti oluğu hava spreyiyle kurutulur; kan ve tükürük optik sapma yaratır.","Tarayıcı kamera ucu (tip) her hasta sonrasında sökülerek üretici protokolüne göre otoklavlanır.","Ayna yüzeyinde buğulanma veya çizik varsa tarama kalitesi düşeceğinden kontrol edilir."]},
  cadcam:{mods:["gecici","restor"],r:["Tasarım aşamasında siman aralığı, marjinal uyum ve oklüzal temas noktaları dijital artikülatörde kontrol edilir.","Blok seçimi (lityum disilikat, zirkonya, kompozit) hastanın diş rengi (Vita skalası) ve endikasyona göre doğrulanır.","Freze öncesi blok tutucu vidası torkunda sıkılır ve frez uçlarının ömrü ekrandan kontrol edilir."]},
  milling:{mods:["gecici"],r:["Freze haznesindeki soğutma sıvısı seviyesi ve filtre temizliği aşındırma doğruluğu için günlük kontrol edilir.","Elmas/karbit frez uçları aşınma uyarısı verdiğinde kırık marjin oluşmaması için çift olarak yenilenir.","Islak kazıma sonrası restorasyon ultrasonik suda temizlenip sinterleme/kristalizasyon fırınına alınır."]}
};
function techGuideFor(it){
  if(TECH_GUIDE[it.id]) return TECH_GUIDE[it.id];
  const g=String(it.group||"");
  if(/cerrahi/i.test(g)) return {mods:["cer"],r:["İşlem öncesi paket bütünlüğü ve kimyasal sterilizasyon indikatörü kontrol edilerek steril örtüye açılır.","Kullanım sonrası organik artıklar kurumadan enzimatik solüsyonda ön temizliğe alınır.","Kesici/delici uçlar koruyucuyla poşetlenip 134 °C otoklav döngüsünde steril edilir."]};
  if(/perio/i.test(g)) return {mods:["perio"],r:["Dişeti dokusunu travmatize etmemek için çalışma uçları ve su soğutma hattı işlem öncesi kontrol edilir.","Aerosol kontrolü için yüksek vakumlu aspiratör ve kişisel koruyucu ekipman (maske, siperlik) kullanılır.","Her hasta sonrası el aletleri ve uçlar ultrasonik yıkama + otoklav protokolünden geçirilir."]};
  if(/endo/i.test(g)) return {mods:["endo"],r:["Endodontik işlemlerde aspirasyon ve kontaminasyonu önlemek için rubber-dam izolasyonu esastır.","Küçük kanal aletleri ve uçlar kullanım sayısı ve deformasyon açısından büyüteç altında kontrol edilir.","Sterilizasyon öncesi kan ve doku artıkları fırça + ultrasonik banyo ile tamamen uzaklaştırılır."]};
  if(/implant/i.test(g)) return {mods:["abut","cer"],r:["İmplant setindeki frez ve parçalar cerrahi sıra dizilimine göre kasetinde eksiksiz kontrol edilir.","Titanyum yüzeylere zarar vermemek için paslanmaz çelik aletlerle temas ve temizlik kurallarına uyulur.","Torklu parçalar yüksüz konumda temizlenip poşetlenerek otoklavlanır."]};
  if(/protetik/i.test(g)) return {mods:["olcu","tam","gecici"],r:["Klinik ile laboratuvar arasında giden her ölçü ve prova parçası çapraz enfeksiyona karşı dezenfekte edilir.","Malzeme karıştırma oranları (su/toz, baz/katalizör) boyutsal doğruluk için üretici ölçeğiyle hazırlanır.","Cihaz kalibrasyonu ve çalışma tablası temizliği her işlem sonunda yenilenir."]};
  if(/görüntü/i.test(g)) return {mods:["radyo"],r:["ALARA ilkesi doğrultusunda en düşük doz ve doğru açılandırma ile tekrar çekim önlenir.","Hastaya kurşun önlük ve tiroid koruyucu takılır; ağız içi alıcılar tek kullanımlık kılıfla kullanılır.","Çekim sırasında personel kurşun paravan arkasında güvenli mesafede bulunur."]};
  return {mods:["asistan","steril"],r:["Hasta kabulünden önce cihaz yüzeyleri ve temas noktaları orta düzey yüzey dezenfektanıyla silinir.","Sarf malzemeleri ve tek kullanımlık bariyerler her hasta değişiminde yenilenir.","Periyodik bakım ve kalibrasyon kayıtları klinik teknik defterinde takip edilir."]};
}
function itemGuideQuiz(it, guide){
  const mods=(guide&&guide.mods)||["asistan","steril"];
  const kw=String(it.t||"").split(/\s+/).filter(w=>w.length>=4).map(w=>w.toLowerCase());
  let all=P.mcq.filter(q=>mods.includes(q.m)); if(all.length<3) all=P.mcq.slice();
  const hit=all.filter(q=>kw.some(k=>(q.q+" "+q.o.join(" ")).toLowerCase().includes(k)));
  const qs=(hit.length>=3? shuffle(hit) : shuffle(hit).concat(shuffle(all.filter(q=>!hit.includes(q))))).slice(0,3);
  let i=0, ok=0; const body=h("div",{class:"mini-body"});
  const m=miniBox(`📘 ${it.t} · Kendini dene`,body);
  const show=()=>{
    if(i>=qs.length){
      resetDaily(); S.daily.devQ=S.daily.devQ||{}; const first=!S.daily.devQ[it.id];
      let coins=0, xp=0;
      if(ok>=2){ S.daily.devQ[it.id]=1; coins=first?25:8; xp=first?20:6; S.coins+=coins; S.xp+=xp; S.daily.gameCoins=(S.daily.gameCoins||0)+coins; try{ fxText(`+${coins} 🪙`,"#1c7562"); sfx("up"); liveCoins(); }catch(e){} }
      save(); try{ pushBoard(); }catch(e){}
      body.replaceChildren(h("div",{class:"mini-res"},
        h("div",{class:"mini-score "+(ok>=2?"good":"bad")},`${ok}/${qs.length}`),
        h("p",null, ok>=2? `Tebrikler! ${it.t} bilgin klinik düzeye hazır. 🪙 +${coins} · ⭐ +${xp} XP` : "En az 2 doğru gerekiyordu. Tekniker rehberini okuyup tekrar deneyebilirsin!"),
        h("button",{class:"btn",onclick:()=>m.remove()},"Tamam")));
      return;
    }
    const q=qs[i], opts=shuffle(q.o.map((t,j)=>({t,ok:j===0}))), fb=h("div",{class:"id-fb"});
    const btns=opts.map(o=>h("button",{class:"mini-item",onclick:()=>{
      btns.forEach(b=>b.disabled=true); const right=opts.find(x=>x.ok);
      btns.forEach((b,k)=>{ if(opts[k].ok) b.classList.add("id-right"); else if(opts[k]===o) b.classList.add("id-wrong"); });
      if(o.ok) ok++; try{ rec(q,o.ok); }catch(e){}
      fb.replaceChildren(h("p",{class:"small "+(o.ok?"id-ok":"id-no")}, o.ok?"✓ Doğru!":"✗ Doğrusu: "+right.t), q.e? h("p",{class:"small muted"},q.e):null,
        h("button",{class:"btn sm",onclick:()=>{ i++; show(); }}, i+1<qs.length?"Sonraki →":"Sonucu gör"));
    }},o.t));
    body.replaceChildren(q.img? h("img",{class:"id-qimg",src:q.img,alt:"Soru görseli"}) : null, h("p",{class:"mini-task"},`${i+1}/${qs.length} · ${q.q}`), h("div",{class:"ev-opts"},btns), fb);
  };
  show();
}
function openClinicAudit(sc, onDone){
  const opts=shuffle(sc.o.map((t,j)=>({t,ok:j===0}))), fb=h("div",{class:"id-fb"});
  let answered=false;
  const body=h("div",{class:"mini-body"});
  const m=miniBox(`🔍 Klinik Denetimi · ${sc.tag}`, body, ()=>{ if(!answered) onDone&&onDone(false); });
  const btns=opts.map(o=>h("button",{class:"mini-item",onclick:()=>{
    if(answered) return; answered=true;
    btns.forEach(b=>b.disabled=true); const right=opts.find(x=>x.ok);
    btns.forEach((b,k)=>{ if(opts[k].ok) b.classList.add("id-right"); else if(opts[k]===o) b.classList.add("id-wrong"); });
    resetDaily(); const used=S.daily.audits||0;
    try{ const sample=P.mcq.find(q=>q.m===sc.mod); if(sample) rec(sample,o.ok); }catch(e){}
    let msg="";
    if(o.ok){
      S.daily.audits=used+1; const coins=used<6?35:10, xp=used<6?25:8;
      S.coins+=coins; S.xp+=xp; S.daily.gameCoins=(S.daily.gameCoins||0)+coins;
      try{ dirtSet(Math.max(0,clinicDirt()-15)); bumpRep(3); confetti(35); fxText(`🔍 +${coins} 🪙`,"#d97706"); sfx("up"); liveCoins(); }catch(e){}
      msg=`✓ Denetim kusuru giderildi! 🪙 +${coins} · ⭐ +${xp} XP · Hijyen ve itibar arttı`;
    } else { try{ sfx("bad"); }catch(e){} msg=`✗ Yanlış müdahale. Doğrusu: ${right.t}`; }
    save(); try{ pushBoard(); }catch(e){}
    fb.replaceChildren(h("p",{class:"small "+(o.ok?"id-ok":"id-no")},msg), h("p",{class:"small muted"},sc.e),
      h("button",{class:"btn sm",onclick:()=>{ m.remove(); onDone&&onDone(o.ok); }},"Tamam"));
  }},o.t));
  body.replaceChildren(
    h("div",{class:"rest-note"}, h("b",null,`${sc.ic} ${sc.t}`), h("span",{class:"small"},sc.desc)),
    h("p",{class:"mini-task"},sc.q), h("div",{class:"ev-opts"},btns), fb);
}
function openChairAssist(roomId, trName, onDone){
  const pool=CHAIR_ASSISTS.filter(a=>a.rooms.includes(roomId));
  const sc=(pool.length?pool:CHAIR_ASSISTS)[Math.floor(Math.random()*(pool.length||CHAIR_ASSISTS.length))];
  const opts=shuffle(sc.o.map((t,j)=>({t,ok:j===0}))), fb=h("div",{class:"id-fb"});
  const LIM=9; let left=LIM, done=false, tm=null;
  const bar=h("i",{style:{width:"100%"}}), tw=h("div",{class:"mini-timer"},bar), body=h("div",{class:"mini-body"});
  const finishA=(ok,timeout)=>{
    if(done) return; done=true; clearInterval(tm);
    btns.forEach((b,k)=>{ b.disabled=true; if(opts[k].ok) b.classList.add("id-right"); });
    const right=opts.find(x=>x.ok);
    try{ const sample=P.mcq.find(q=>q.m===sc.mod); if(sample) rec(sample,ok); }catch(e){}
    let msg="";
    if(ok){
      resetDaily(); const used=S.daily.assists||0; S.daily.assists=used+1;
      const coins=used<8?30:10, xp=used<8?20:6;
      S.coins+=coins; S.xp+=xp; S.daily.gameCoins=(S.daily.gameCoins||0)+coins;
      try{ bumpRep(2); fxText(`🤚 +${coins} 🪙`,"#00897b"); sfx("coin"); liveCoins(); }catch(e){}
      msg=`✓ Tam zamanında uzattın! Hasta tedavisi hızla tamamlandı · 🪙 +${coins} · ⭐ +${xp} XP`;
    } else { try{ sfx("bad"); }catch(e){} msg=(timeout?"⏱ Süre doldu! ":"✗ Yanlış alet. ")+`Doğrusu: ${right.t}`; }
    save(); try{ pushBoard(); }catch(e){}
    fb.replaceChildren(h("p",{class:"small "+(ok?"id-ok":"id-no")},msg), h("p",{class:"small muted"},sc.e),
      h("button",{class:"btn sm",onclick:()=>{ m.remove(); onDone&&onDone(ok); }},"Klinik sahnesine dön"));
  };
  const btns=opts.map(o=>h("button",{class:"mini-item",onclick:()=>{ if(!o.ok) btns[opts.indexOf(o)].classList.add("id-wrong"); finishA(o.ok,false); }},o.t));
  const m=miniBox(`🤚 Hekim Çağırıyor · ${trName}`, body, ()=>{ clearInterval(tm); if(!done){ done=true; onDone&&onDone(false); } });
  body.replaceChildren(h("p",{class:"small muted"},`Dört elli çalışma: ${LIM} saniye içinde hekime doğru alet veya malzemeyi uzat!`), tw, h("p",{class:"mini-task"},sc.q), h("div",{class:"ev-opts"},btns), fb);
  tm=setInterval(()=>{ if(done) return; left=Math.max(0,left-.1); bar.style.width=(100*left/LIM)+"%"; if(left<=0) finishA(false,true); },100);
}
function loadThree(){ if(window.THREE) return Promise.resolve(window.THREE); if(C3D.loading) return C3D.loading;
  C3D.loading=new Promise((res,rej)=>{ const s=document.createElement("script"); s.src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    s.onload=()=>window.THREE? res(window.THREE) : rej(new Error("THREE bulunamadı")); s.onerror=()=>{ C3D.loading=null; rej(new Error("Three.js yüklenemedi")); }; document.head.append(s); });
  return C3D.loading; }
function use3D(opts){ return ISO_STATE.mode3d!==false && webglOK(); }
function renderClinic3D(opts, fallback){ 
  // görsel veriyi ŞİMDİ kopyala (ziyaretlerde S.clinic geçici değişir)
  const area=buildArea();
  const snap={ c:JSON.parse(JSON.stringify(S.clinic)), area, layout:JSON.parse(JSON.stringify(getLayout())), rk:(opts.rk!=null)?opts.rk:clinicRank().i,
    pending: opts.readOnly?0:clinicPending(), visitName: opts.visitName||"", certs: opts.readOnly?(S.clinic._visitMt||[]):((typeof idMtAll==="function")?idMtAll().filter(M=>M.tier>0).map(M=>[M.sc.iso,M.sc.hc,M.tier]):[]), champs: opts.readOnly?(S.clinic._visitCh||0):((S.league&&S.league.champ)||0), cases: opts.cases||0, BX:ISO.BX, BY:ISO.BY, edit:!!(opts.edit&&opts.edit.on), dist:(typeof prestigeDistrict==='function')?prestigeDistrict():null, pspd:(typeof prestigeSpeed==='function')?prestigeSpeed():1, ev:(typeof evCur==='function' && evCur())? S.clinic.ev.cur : null, cases:(()=>{ try{ return casesState().q.length; }catch(e){ return 0; } })(), floorStyle:JSON.parse(JSON.stringify(S.clinic.floorStyle||{})), look:(S.look?JSON.parse(JSON.stringify(S.look)):{top:0,hair:0,show:true}), nick:S.nick||'Sen', dirt:opts.readOnly?0:((typeof clinicDirt==='function')?clinicDirt():0), staff:(typeof staffList==='function')?JSON.parse(JSON.stringify(staffList())):[], deskMult:(typeof staffDeskMult==='function')?staffDeskMult():1, lanes:(typeof staffDeskLanes==='function')?staffDeskLanes():1, roomMult:(typeof staffRoomMult==='function')?(id=>staffRoomMult(id)*((typeof roomSpeedUp==='function')?roomSpeedUp(id):1)*((typeof resSpeed==='function')?resSpeed(id):1)):null, resPay:(typeof resPayMult==='function')?resPayMult():1, resVip:(typeof resVipBonus==='function')?resVipBonus():0, resCpl:(typeof resCpl==='function')?resCpl():[], mgr:(typeof hasMgr==='function')?AUTO_ROOMS.filter(r=>hasMgr(r[0])).map(r=>r[0]):[], layoutOn:!!opts.layoutOn, layoutSel:opts.layoutSel||null, ghost:(opts.edit&&opts.edit.ghost)||null,
    fac: (!opts.readOnly && typeof FAC!=="undefined")? { exp:!!S.facExp, PW0:Math.max(27,ISO.BX+area.W+6), PD:Math.max(19,ISO.BY+area.D+5,S.facExp?21:0), list:FAC.map(F=>({id:F.id,t:F.t,ic:F.ic,slot:F.slot||null,lv:facLv(F.id),st:facState(F.id)})), sign:facCityInfo().sign, tool:facCityInfo().tool } : null };
  const stage=h("div",{class:"iso-stage c3d-stage"}, h("div",{class:"c3d-loading"},"🧊 3B klinik hazırlanıyor…"));
  const tools=h("div",{class:"iso-tools c3d-tools"}), overlay=h("div",{class:"c3d-overlay"});
  stage.append(overlay, tools);
  const wrap=h("div",{class:"iso-wrap c3d-wrap"}, opts.toolbar||null, stage, h("p",{class:"iso-hint c3d-hint"},"Sürükle: gezin · tekerlek/iki parmak: yakınlaş · ⟲ ⟳ döndür · odaya dokun · 3B görünüm · "+BUILD_ID));
  loadThree().then(T=>{ const go=(n)=>{ if(!stage.isConnected||stage.clientWidth<20){ if(n<300) requestAnimationFrame(()=>go(n+1)); return; } const l=stage.querySelector(".c3d-loading"); if(l) l.remove();
      try{ scene3D(T,stage,tools,overlay,opts,snap); }catch(e){ console.warn("3B sahne kurulamadı",e); ISO_STATE.mode3d=false; try{ toast("3B görünüm bu cihazda açılamadı."); }catch(e){} if(wrap.isConnected) wrap.replaceWith(fallback(opts)); } }; go(0); })
   .catch(e=>{ console.warn(e); ISO_STATE.mode3d=false; try{ toast("3B motoru yüklenemedi; internet bağlantını kontrol et."); }catch(e2){} const sw=()=>{ if(wrap.isConnected) wrap.replaceWith(fallback(opts)); else setTimeout(sw,50); }; sw(); });
  return wrap;
}
function scene3D(T,stage,tools,overlay,opts,snap){
  const C=snap.c, build=Number(C.buildTier)||0, hasLand=Number(C.landTier)>=0, built=build>=1, W=snap.area.W, D=snap.area.D;
  const JB=(()=>{ const j=ISO_STATE.justBuilt; if(!j || snap.edit || opts.readOnly) return null; ISO_STATE.justBuilt=null; return (Date.now()-j.at<9000 && j.tier===build)? j : null; })(); const RISE=[];
  const night=(ISO_STATE.night!=null)?ISO_STATE.night:todIsNight(), sunset=!night && todIsSunset();
  const mob=IS_M()||window.innerWidth<700;
  const NB=[];
  const WX="clear";
  const MAR=snap.area.marina||0;
  const CITY=(C.city&&C.city!=="ana"&&window.TEPSI_SEHIR&&window.TEPSI_SEHIR[C.city]&&window.TEPSI_SEHIR[C.city].clinicEnv)? window.TEPSI_SEHIR[C.city] : null; const TICKS=[]; let CENV=null;
  /* --- çizici --- */
  let Q3=(()=>{ try{ const v=localStorage.getItem("tepsi.q3d"); return v!=null? +v : (mob?1:2); }catch(e){ return mob?1:2; } })();
  const prFor=q=>q>=2? Math.min(mob?1.6:2,window.devicePixelRatio||1) : q===1? Math.min(1.25,window.devicePixelRatio||1) : 1;
  const renderer=new T.WebGLRenderer({antialias:!mob&&Q3>=2,powerPreference:"high-performance"});
  renderer.setPixelRatio(prFor(Q3)); renderer.shadowMap.enabled=Q3>=1; renderer.shadowMap.type=Q3>=2? T.PCFSoftShadowMap : T.PCFShadowMap;
  renderer.outputEncoding=T.sRGBEncoding; renderer.toneMapping=T.NoToneMapping;
  renderer.domElement.className="c3d-canvas"; stage.prepend(renderer.domElement);
  renderer.domElement.addEventListener("webglcontextlost",ev=>{ if(!stage.isConnected) return; ev.preventDefault(); ISO_STATE.glLost=(ISO_STATE.glLost||0)+1; try{ localStorage.setItem("tepsi.q3d","0"); }catch(e){}
    if(ISO_STATE.glLost>=3) ISO_STATE.mode3d=false; try{ toast(ISO_STATE.glLost>=3? "3B görünüm bu cihazda durdu." : "3B görünüm yeniden yükleniyor (düşük kalite)…"); }catch(e){} setTimeout(()=>{ try{ if(opts.redraw) opts.redraw(); }catch(e){} },50); },false);
  const scene=new T.Scene(); const skyC=night?0x18233c:sunset?0xf3c49c:0xcde7f2; { const cv=document.createElement("canvas"); cv.width=4; cv.height=256; const x=cv.getContext("2d"); const g=x.createLinearGradient(0,0,0,256);
    const SK= night? ["#0a1428","#1c2b47","#2b3d5c"] : sunset? ["#5b6fb3","#f08a5d","#fbd7a8"] : ["#6fb1e8","#a9d3f2","#e6f3f8"]; g.addColorStop(0,SK[0]); g.addColorStop(.6,SK[1]); g.addColorStop(1,SK[2]); x.fillStyle=g; x.fillRect(0,0,4,256);
    const bt=new T.CanvasTexture(cv); bt.encoding=T.sRGBEncoding; scene.background=bt; } scene.fog=new T.Fog(skyC,70,170);
  const cam=new T.PerspectiveCamera(30,1,.1,600);
  let precip=null;
  if(WX==="rain"||WX==="snow"){ const N=mob? 700 : 1400; const pos=new Float32Array(N*3);
    for(let i=0;i<N;i++){ pos[i*3]=-10+Math.random()*(W+20); pos[i*3+1]=Math.random()*16; pos[i*3+2]=-8+Math.random()*(D+16); }
    const gg=new T.BufferGeometry(); gg.setAttribute("position",new T.BufferAttribute(pos,3));
    const pm=new T.PointsMaterial({color:WX==="snow"?0xffffff:0x9fc4e6,size:WX==="snow"?.12:.07,transparent:true,opacity:WX==="snow"?.95:.6,depthWrite:false});
    precip=new T.Points(gg,pm); precip.userData.dyn=true; scene.add(precip); }
  const POWER_OFF=snap.ev==="elektrik";
  let ENV=false; let PLN=0; const PLMAX=mob? (Q3>=2?3:1) : 4;
  if(Q3>=2){ try{ const pm=new T.PMREMGenerator(renderer); const es=new T.Scene();
      const cv=document.createElement("canvas"); cv.width=8; cv.height=128; const cx=cv.getContext("2d"); const gr=cx.createLinearGradient(0,0,0,128);
      if(night){ gr.addColorStop(0,"#1b2742"); gr.addColorStop(.5,"#2c3a58"); gr.addColorStop(.55,"#4a3a2c"); gr.addColorStop(1,"#20180f"); }
      else { gr.addColorStop(0,sunset?"#8a6a58":"#7f8e9a"); gr.addColorStop(.48,sunset?"#8a6a5a":"#76858f"); gr.addColorStop(.55,"#6b5c4a"); gr.addColorStop(1,"#4a3e30"); }
      cx.fillStyle=gr; cx.fillRect(0,0,8,128); const tx=new T.CanvasTexture(cv); tx.encoding=T.sRGBEncoding;
      es.add(new T.Mesh(new T.SphereGeometry(20,24,12),new T.MeshBasicMaterial({map:tx,side:T.BackSide})));
      const win=new T.Mesh(new T.PlaneGeometry(14,6),new T.MeshBasicMaterial({color:night?0x334466:0xd8dde2})); win.position.set(-12,8,-6); win.lookAt(0,0,0); es.add(win);
      const rt=pm.fromScene(es,.04); scene.environment=rt.texture; pm.dispose(); ENV=true; }catch(e){ ENV=false; } }
  scene.add(new T.HemisphereLight(night?0x7f93c8:0xf3f8ff, night?0x1c2a1c:0x7fa87f, (night?.38:.55)*(POWER_OFF?.55:1)*(ENV?.4:1)));
  if(ENV){ renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=night?1.05:1.15; }
  const sun=new T.DirectionalLight(night?0x9fb2ff:sunset?0xffb27a:0xfff4e2, night?.42:sunset?1.0:1.25);
  const S0=Math.max(W,D)+16; sun.position.set(W/2-26,42,D/2-18); sun.target.position.set(W/2,0,D/2); scene.add(sun,sun.target);
  sun.castShadow=true; sun.shadow.mapSize.set(Q3>=2?(mob?1536:2048):1024, Q3>=2?(mob?1536:2048):1024); Object.assign(sun.shadow.camera,{left:-S0,right:S0,top:S0,bottom:-S0,near:1,far:140}); sun.shadow.bias=-.0006; sun.shadow.normalBias=.02;
  /* --- malzeme ve geometri önbelleği --- */
  const MC=new Map(), GEO={box:new T.BoxGeometry(1,1,1), cyl:new T.CylinderGeometry(1,1,1,22), sph:new T.SphereGeometry(1,20,14), cone:new T.ConeGeometry(1,1,18), tor:new T.TorusGeometry(1,.12,10,40,Math.PI*1.25)};
  const M=(c,o)=>{ const k=c+"|"+JSON.stringify(o||{}); if(!MC.has(k)){ const p=Object.assign({color:new T.Color(c),roughness:.72,metalness:.04},o||{}); if(p.emissive) p.emissive=new T.Color(p.emissive); MC.set(k,new T.MeshStandardMaterial(p)); } return MC.get(k); };
  const GLOW=(c,i)=>M(c,{emissive:c,emissiveIntensity:i||1,roughness:.4});
  const TEX={}; const mkTex=(key,draw,n)=>{ if(TEX[key]) return TEX[key]; const c=document.createElement("canvas"); c.width=c.height=n||128; const x=c.getContext("2d"); draw(x,c.width); const t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; t.encoding=T.sRGBEncoding; t.anisotropy=4; TEX[key]=t; return t; };
  let rnd=7; const R=()=>{ rnd=(rnd*16807)%2147483647; return rnd/2147483647; };
  const texTile=()=>mkTex("tile",(x,n)=>{ x.fillStyle="#ffffff"; x.fillRect(0,0,n,n); for(let i=0;i<60;i++){ x.fillStyle=`rgba(0,0,0,${.02+R()*.03})`; x.fillRect(R()*n,R()*n,2,2); } x.strokeStyle="rgba(70,80,90,.32)"; x.lineWidth=4; x.strokeRect(0,0,n,n); x.fillStyle="rgba(255,255,255,.45)"; x.fillRect(8,8,n*.5,3); });
  const texWood=()=>mkTex("wood",(x,n)=>{ for(let r=0;r<4;r++){ const y=r*n/4; x.fillStyle=["#c9965f","#bd8a55","#d2a06a","#c18f5a"][r]; x.fillRect(0,y,n,n/4); x.strokeStyle="rgba(90,55,25,.18)"; for(let k=0;k<5;k++){ x.beginPath(); x.moveTo(0,y+4+k*6); x.bezierCurveTo(n*.3,y+2+k*6,n*.6,y+8+k*6,n,y+4+k*6); x.stroke(); } x.fillStyle="rgba(60,35,15,.35)"; x.fillRect(0,y,n,2); x.fillRect(((r*37)%n),y,2,n/4); } });
  const texTerr=()=>mkTex("terr",(x,n)=>{ x.fillStyle="#ece7dd"; x.fillRect(0,0,n,n); const C=["#b0a89a","#8fb3b1","#d4b79c","#9aa7b8","#ffffff"]; for(let i=0;i<420;i++){ x.fillStyle=C[i%5]; const r=1+R()*2.2; x.beginPath(); x.arc(R()*n,R()*n,r,0,7); x.fill(); } x.strokeStyle="rgba(120,110,95,.25)"; x.lineWidth=2; x.strokeRect(0,0,n,n); },256);
  const texGrass=()=>mkTex("grass",(x,n)=>{ x.fillStyle=night?"#2f5a3c":"#86c387"; x.fillRect(0,0,n,n); for(let i=0;i<900;i++){ x.fillStyle=night?`rgba(20,40,25,${R()*.35})`:(R()<.5?`rgba(60,130,60,${R()*.35})`:`rgba(170,215,150,${R()*.35})`); x.fillRect(R()*n,R()*n,2,3); } },256);
  const texAsph=()=>mkTex("asph",(x,n)=>{ x.fillStyle=night?"#38424a":"#6b767d"; x.fillRect(0,0,n,n); for(let i=0;i<1400;i++){ x.fillStyle=R()<.5?"rgba(0,0,0,.18)":"rgba(255,255,255,.10)"; x.fillRect(R()*n,R()*n,1.5,1.5); } },256);
  const texPave=()=>mkTex("pave",(x,n)=>{ x.fillStyle="#d9d3c7"; x.fillRect(0,0,n,n); x.strokeStyle="rgba(120,110,95,.45)"; x.lineWidth=2; const h=n/4; for(let r=0;r<4;r++){ x.beginPath(); x.moveTo(0,r*h); x.lineTo(n,r*h); x.stroke(); for(let k=0;k<3;k++){ const xx=(k*n/2)+(r%2?n/4:0); x.beginPath(); x.moveTo(xx,r*h); x.lineTo(xx,r*h+h); x.stroke(); } } });
  const texMarble=()=>mkTex("marble",(x,n)=>{ x.fillStyle="#f7f7f5"; x.fillRect(0,0,n,n); x.strokeStyle="rgba(140,140,150,.35)"; for(let k=0;k<9;k++){ x.lineWidth=.6+R()*1.6; x.beginPath(); let px=R()*n, py=0; x.moveTo(px,py); for(let s=0;s<6;s++){ px+=(R()-.5)*60; py+=n/6; x.lineTo(px,py); } x.stroke(); } x.strokeStyle="rgba(120,120,130,.25)"; x.lineWidth=2; x.strokeRect(0,0,n,n); },256);
  const texCarpet=()=>mkTex("carpet",(x,n)=>{ x.fillStyle="#ffffff"; x.fillRect(0,0,n,n); for(let i=0;i<1600;i++){ x.fillStyle=`rgba(0,0,0,${R()*.06})`; x.fillRect(R()*n,R()*n,1.2,1.2); } x.strokeStyle="rgba(0,0,0,.12)"; x.lineWidth=6; x.strokeRect(6,6,n-12,n-12); },128);
  const TM=(base,rx,rz,o)=>{ const t=base.clone(); t.needsUpdate=true; t.repeat.set(rx,rz); return new T.MeshStandardMaterial(Object.assign({map:t,color:0xffffff,roughness:.75,metalness:.02},o||{})); };
  const ACC={reception:"#2a9d8f",op1:"#26a69a",op2:"#3b82c4",steri:"#ef8354",xray:"#7e57c2",lab:"#a1887f",endo:"#4a90c2",perio:"#c9a227",surgery:"#c0392b",implant:"#8e5bd6",academy:"#d4a017",rest:"#b07d52"};
  const accOf=r=>ACC[r.id]||"#3c6e71";
  const clouds=[];
  if(!night){ for(let i=0;i<(WX==="clear"?7:12);i++){ const g=new T.Group(); g.userData.dyn=true; const cm=M(WX!=="clear"?"#b0bec5":(sunset?"#ffe3cc":"#ffffff"),{roughness:1,emissive:WX!=="clear"?"#90a4ae":(sunset?"#ffd2b0":"#ffffff"),emissiveIntensity:.25});
      for(let k=0;k<4;k++){ const sp=new T.Mesh(GEO.sph,cm); sp.scale.set(1.6+((i+k)%3)*.5,.9,1.3); sp.position.set(k*1.5-2.2,((k%2)*.4),((k*7)%3)*.5); g.add(sp); }
      g.position.set(-34+i*15,32+(i%3)*4,-46-(i%4)*10); scene.add(g); clouds.push(g); } }
  else { const N=300, pos=new Float32Array(N*3); for(let i=0;i<N;i++){ const a=Math.random()*Math.PI*2, e=.25+Math.random()*1.1, r=180; pos[i*3]=Math.cos(a)*Math.cos(e)*r; pos[i*3+1]=Math.sin(e)*r; pos[i*3+2]=Math.sin(a)*Math.cos(e)*r; }
    const gg=new T.BufferGeometry(); gg.setAttribute("position",new T.BufferAttribute(pos,3)); const stars=new T.Points(gg,new T.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,fog:false})); stars.userData.dyn=true; scene.add(stars); }
  const GLASS=M("#bfe6f4",{transparent:true,opacity:.28,roughness:.08,metalness:.1});
  const mk=(g,m,sx,sy,sz,x,y,z,par,cast)=>{ const o=new T.Mesh(g,m); o.scale.set(sx,sy,sz); o.position.set(x,y,z); o.castShadow=cast!==false; o.receiveShadow=true; (par||scene).add(o); return o; };
  const B=(p,w,hh,d,c,x,y,z,o)=>mk(GEO.box,typeof c==="string"?M(c,o):c,w,hh,d,x,y+hh/2,z,p);
  const Cy=(p,r,hh,c,x,y,z,o)=>mk(GEO.cyl,typeof c==="string"?M(c,o):c,r,hh,r,x,y+hh/2,z,p);
  const Sp=(p,r,c,x,y,z,o)=>mk(GEO.sph,typeof c==="string"?M(c,o):c,r,r,r,x,y,z,p);
  const Co=(p,r,hh,c,x,y,z)=>mk(GEO.cone,M(c),r,hh,r,x,y+hh/2,z,p);
  const G=(x,z,rot,par)=>{ const g=new T.Group(); g.position.set(x,0,z); if(rot) g.rotation.y=rot; (par||scene).add(g); return g; };
  function label(text,bg,fg){ const cv=document.createElement("canvas"); const ctx=cv.getContext("2d"); ctx.font="700 44px system-ui,sans-serif"; const w=Math.ceil(ctx.measureText(text).width)+40; cv.width=w; cv.height=70;
    ctx.fillStyle=bg||"#1c7562"; const r=16; ctx.beginPath(); ctx.moveTo(r,0); ctx.arcTo(w,0,w,70,r); ctx.arcTo(w,70,0,70,r); ctx.arcTo(0,70,0,0,r); ctx.arcTo(0,0,w,0,r); ctx.fill();
    ctx.fillStyle=fg||"#fff"; ctx.font="700 44px system-ui,sans-serif"; ctx.textBaseline="middle"; ctx.textAlign="center"; ctx.fillText(text,w/2,37);
    const tx=new T.CanvasTexture(cv); tx.encoding=T.sRGBEncoding; const sp=new T.Sprite(new T.SpriteMaterial({map:tx,depthWrite:false})); sp.scale.set(w/70*.55,.55,1); return sp; }
  /* --- modeller --- */
  const SKIN=["#f1c9a5","#e0ac69","#c68642","#f5d6c6","#8d5524"], HAIR=["#3b2a20","#1f1a17","#7a4b2a","#c9a46a","#555"];
  /* ---------- 👤 KARAKTER KİTİ: eklemli iskelet, parça başına tek geometri ---------- */
  const TOPS=["#e57373","#64b5f6","#ffb74d","#81c784","#ba68c8","#4db6ac","#f06292","#9575cd","#c68642","#90a4ae"], PANTS=["#37474f","#5d4037","#283593","#455a64","#6d4c41","#1a237e"];
  const CK=(()=>{
    const CMAT=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:0});
    const GL={};
    const sph=(w,h)=>{ w=Math.min(w||8,8); h=Math.min(h||6,6); return GL["s"+w+"_"+h]||(GL["s"+w+"_"+h]=new T.SphereGeometry(1,w,h)); };
    const cap=()=>GL.cap||(GL.cap=new T.SphereGeometry(1,10,6,0,Math.PI*2,0,Math.PI*.56));
    const cyl=()=>GL.cyl||(GL.cyl=new T.CylinderGeometry(1,1,1,8));
    const box=()=>GL.box||(GL.box=new T.BoxGeometry(1,1,1));
    const tor=()=>GL.tor||(GL.tor=new T.TorusGeometry(1,.18,6,14));
    const capsule=(r1,r2,len)=>{ const k="c"+r1+"_"+r2+"_"+len; if(GL[k]) return GL[k]; const pts=[], n=4;
      for(let i=0;i<=n;i++){ const a=-Math.PI/2+i/n*Math.PI/2; pts.push(new T.Vector2(Math.max(.0001,Math.cos(a)*r2), -len+r2+Math.sin(a)*r2)); }
      for(let i=1;i<=n;i++){ const a=i/n*Math.PI/2; pts.push(new T.Vector2(Math.max(.0001,Math.cos(a)*r1), -r1+Math.sin(a)*r1)); }
      return GL[k]=new T.LatheGeometry(pts,8); };
    const lathe=(prof,seg)=>new T.LatheGeometry(prof.map(p=>new T.Vector2(Math.max(.0001,p[0]),p[1])),Math.min(seg||10,10));
    const col=new T.Color();
    const P=(geo,color,x,y,z,sx,sy,sz,rx,ry,rz)=>{ const q=new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0));
      return {geo,color,m:new T.Matrix4().compose(new T.Vector3(x||0,y||0,z||0),q,new T.Vector3(sx==null?1:sx, sy==null?(sx==null?1:sx):sy, sz==null?(sx==null?1:sx):sz))}; };
    const merge=(parts)=>{ let n=0; const gs=parts.map(p=>{ const g=(p.geo.index? p.geo.toNonIndexed() : p.geo.clone()); g.applyMatrix4(p.m); n+=g.attributes.position.count; return [g,p.color]; });
      const pos=new Float32Array(n*3), nor=new Float32Array(n*3), cl=new Float32Array(n*3); let o=0;
      gs.forEach(([g,c])=>{ col.set(c); col.convertSRGBToLinear(); const cnt=g.attributes.position.count; pos.set(g.attributes.position.array,o*3); nor.set(g.attributes.normal.array,o*3);
        for(let i=0;i<cnt;i++){ cl[(o+i)*3]=col.r; cl[(o+i)*3+1]=col.g; cl[(o+i)*3+2]=col.b; } o+=cnt; g.dispose(); });
      const G2=new T.BufferGeometry(); G2.setAttribute("position",new T.BufferAttribute(pos,3)); G2.setAttribute("normal",new T.BufferAttribute(nor,3)); G2.setAttribute("color",new T.BufferAttribute(cl,3)); G2.computeBoundingSphere(); return G2; };
    const GCACHE={};
    const shade2=(c,f)=>{ const k=new T.Color(c); k.offsetHSL(0,0,f); return "#"+k.getHexString(); };
    // ---- parçalar ----
    function geos(sp){
      const key=JSON.stringify(sp); if(GCACHE[key]) return GCACHE[key];
      const sh=sp.sh||1, bl=sp.belly||0, sk=sp.skin, top=sp.top||{t:"tee",c:"#64b5f6"}, hc=(sp.hair||{}).col||"#3b2a20";
      const coat=top.t==="coat", sleeveC= top.t==="cardigan"? top.c : top.c, shortSleeve=top.t==="tee"||top.t==="hawaii", tank=top.t==="tank";
      const G={};
      // kalça (pelvis + kemer + önlük eteği)
      const hipP=[P(lathe([[0,-.03],[.105*sh,-.015],[.122*sh,.03],[.118*sh+bl*.02,.09],[.112*sh+bl*.03,.14]]),sp.pants,0,0,0,1,1,.8)];
      if(top.t!=="coat") hipP.push(P(cyl(),shade2(sp.pants,-.12),0,.125,0,.118*sh+bl*.03,.03,.096*sh+bl*.025));
      if(coat) hipP.push(P(lathe([[.135*sh+bl*.03,.16],[.15*sh+bl*.03,.02],[.17*sh,-.18],[.19*sh,-.36]],16),top.c,0,0,0,1,1,.86));
      if(top.t==="cardigan"||top.t==="hoodie") hipP.push(P(lathe([[.125*sh+bl*.035,.16],[.128*sh+bl*.03,.08],[.13*sh,.03]],14),top.c,0,0,0,1,1,.82));
      G.hip=merge(hipP);
      // gövde (göğüs + boyun + yaka)
      const cw=.165*sh, ch0=[[.112*sh+bl*.03,0],[.122*sh+bl*.05,.07],[.13*sh+bl*.035,.15],[cw,.235],[cw*.92,.275],[.07,.3],[.048,.31]];
      const chestP=[P(lathe(ch0),top.c,0,0,0,1,1,.8), P(cyl(),sk,0,.33,0,.042,.06,.042)];
      if(coat){ chestP.push(P(box(),top.c2||"#2c3e66",0,.24,.093,.07,.08,.01,-.12)); chestP.push(P(box(),"#e0e0e0",-.045,.22,.1,.025,.11,.012,-.12,0,.35)); chestP.push(P(box(),"#e0e0e0",.045,.22,.1,.025,.11,.012,-.12,0,-.35));
        chestP.push(P(box(),"#90a4ae",.07,.17,.104,.035,.04,.008,-.1)); }
      else if(top.t==="scrub"){ chestP.push(P(box(),top.c2||shade2(top.c,-.12),0,.25,.096,.06,.07,.01,-.14)); chestP.push(P(box(),shade2(top.c,-.06),-.06,.13,.1,.06,.05,.01,-.05)); }
      else if(top.t==="cardigan"){ chestP.push(P(box(),top.c2||"#e8dcc8",0,.17,.1,.05,.26,.012,-.06)); for(let k=0;k<3;k++) chestP.push(P(sph(6,5),"#5d4037",.032,.08+k*.07,.105,.008));
        chestP.push(P(box(),shade2(top.c,-.1),-.07,.09,.1,.06,.045,.012,-.04)); }
      else if(top.t==="hoodie"){ chestP.push(P(tor(),shade2(top.c,-.08),0,.29,-.04,.075,.075,.06,Math.PI/2-.4)); chestP.push(P(box(),shade2(top.c,-.08),0,.07,.1,.12,.06,.012,-.04)); }
      else if(top.t==="blouse"){ chestP.push(P(box(),"#ffffff",0,.27,.08,.07,.03,.03,-.3)); }
      else if(top.t==="hawaii"){ chestP.push(P(box(),shade2(top.c,-.12),0,.27,.085,.05,.05,.012,-.32)); [[-.07,.2],[.06,.23],[-.03,.12],[.08,.1],[0,.05],[-.09,.06],[.04,.17]].forEach(([x,y],k)=>chestP.push(P(sph(6,5),k%2?(top.c2||"#fff59d"):"#ffffff",x,y,.1,.022,.022,.008))); }
      else if(tank){ chestP.push(P(box(),sk,0,.27,.07,.07,.05,.03,-.3)); [-1,1].forEach(s3=>chestP.push(P(box(),top.c,s3*.07,.27,0,.025,.06,.11))); }
      else if(top.t==="vest"){ [.1,.19].forEach(y=>{ chestP.push(P(box(),top.c2||"#eceff1",0,y,.096,.125,.022,.014,-.06)); chestP.push(P(box(),top.c2||"#eceff1",0,y,-.096,.125,.022,.014,.06)); }); chestP.push(P(box(),shade2(top.c,-.15),0,.29,.06,.06,.012,.02,-.3)); }
      else { chestP.push(P(box(),shade2(top.c,-.15),0,.295,.06,.06,.012,.02,-.3)); }
      G.chest=merge(chestP);
      // baş (yüz + saç)
      const hd=[P(new T.SphereGeometry(1,10,8),sk,0,.105,0,.112,.122,.11), P(sph(6,5),sk,-.112,.1,0,.022,.032,.018), P(sph(6,5),sk,.112,.1,0,.022,.032,.018),
        P(sph(8,6),"#ffffff",-.042,.115,.096,.027,.03,.014), P(sph(8,6),"#ffffff",.042,.115,.096,.027,.03,.014),
        P(sph(7,6),"#3e2a1e",-.04,.113,.106,.016,.019,.008), P(sph(7,6),"#3e2a1e",.044,.113,.106,.016,.019,.008),
        P(sph(5,4),"#ffffff",-.035,.12,.112,.005), P(sph(5,4),"#ffffff",.049,.12,.112,.005),
        P(box(),hc,-.044,.153,.104,.042,.012,.012,0,0,.14), P(box(),hc,.044,.153,.104,.042,.012,.012,0,0,-.14),
        P(sph(7,6),shade2(sk,-.06),0,.093,.112,.019,.022,.02), P(sph(6,5),"#f4a6a0",-.065,.08,.088,.02,.012,.008), P(sph(6,5),"#f4a6a0",.065,.08,.088,.02,.012,.008)];
      if(!sp.mouthSep) hd.push(P(box(),"#8d4b44",0,.058,.106,.038,.008,.01));
      const hs=(sp.hair||{}).st||"short";
      if(hs!=="bald") hd.push(P(cap(),hc,0,.108,-.006,.12,.128,.118));
      if(hs==="short"||hs==="wavy") hd.push(P(sph(10,8),hc,0,.085,-.035,.112,.09,.09));
      if(hs==="wavy"){ [[-.06,.2,.05],[0,.215,.06],[.06,.2,.05],[-.09,.17,-.02],[.09,.17,-.02]].forEach(([x,y,z])=>hd.push(P(sph(7,6),hc,x,y,z,.04))); }
      if(hs==="curly"){ for(let k=0;k<9;k++){ const a=k/9*Math.PI*2; hd.push(P(sph(7,6),hc,Math.cos(a)*.09,.19+Math.sin(a*2)*.015,Math.sin(a)*.08-.01,.042)); } }
      if(hs==="bun"){ hd.push(P(sph(10,8),hc,0,.2,-.08,.055)); hd.push(P(sph(10,8),hc,0,.09,-.04,.112,.09,.09)); }
      if(hs==="pony"){ hd.push(P(capsule(.035,.025,.18),hc,0,.15,-.115)); hd.push(P(sph(10,8),hc,0,.09,-.04,.112,.09,.09)); }
      if(hs==="long"){ hd.push(P(sph(12,9),hc,0,.04,-.05,.125,.17,.09)); }
      if(hs==="bald"){ hd.push(P(tor(),hc,0,.085,-.01,.11,.11,.06,Math.PI/2)); }
      if(sp.beard) hd.push(P(sph(10,8),hc,0,.045,.055,.095,.07,.07));
      if(sp.mus) hd.push(P(sph(8,6),hc,0,.073,.108,.04,.013,.016));
      if(sp.sunglasses){ hd.push(P(sph(8,6),"#101418",-.043,.115,.112,.034,.026,.012)); hd.push(P(sph(8,6),"#101418",.043,.115,.112,.034,.026,.012)); hd.push(P(box(),"#101418",0,.12,.113,.03,.006,.006)); hd.push(P(box(),"#101418",-.1,.12,.06,.004,.006,.09)); hd.push(P(box(),"#101418",.1,.12,.06,.004,.006,.09)); }
      if(sp.hat && sp.hat.t==="sun"){ hd.push(P(cyl(),sp.hat.c,0,.165,-.005,.205,.014,.2)); hd.push(P(cyl(),shade2(sp.hat.c,-.1),0,.157,-.005,.19,.006,.185)); hd.push(P(cap(),sp.hat.c,0,.13,-.006,.128,.15,.125)); hd.push(P(cyl(),sp.hat.c2||"#5d4037",0,.18,-.006,.13,.022,.127)); }
      if(sp.hat && sp.hat.t==="cap"){ hd.push(P(cap(),sp.hat.c,0,.13,-.006,.124,.11,.122)); hd.push(P(box(),sp.hat.c,0,.17,.12,.09,.01,.08,-.12)); }
      if(sp.hat && sp.hat.t==="helmet"){ hd.push(P(cap(),sp.hat.c,0,.135,-.006,.136,.125,.134)); hd.push(P(cyl(),sp.hat.c,0,.142,.012,.152,.012,.158)); hd.push(P(box(),shade2(sp.hat.c,-.1),0,.2,-.004,.022,.05,.21)); }
      if(sp.glasses){ hd.push(P(tor(),"#37474f",-.042,.115,.112,.03,.03,.02)); hd.push(P(tor(),"#37474f",.042,.115,.112,.03,.03,.02)); hd.push(P(box(),"#37474f",0,.118,.114,.024,.006,.006)); }
      G.head=merge(hd);
      // kollar
      const up=tank? [P(sph(10,8),sk,0,0,0,.058), P(capsule(.052,.046,.22),sk,0,0,0)] : shortSleeve? [P(sph(10,8),sleeveC,0,0,0,.064), P(capsule(.062,.056,.11),sleeveC,0,0,0), P(capsule(.05,.045,.21),sk,0,-.01,0)] : [P(sph(10,8),sleeveC,0,0,0,.064), P(capsule(.06,.052,.22),sleeveC,0,0,0)];
      
      G.up=merge(up);
      const hand=sp.glove||sk;
      const fo=(shortSleeve||tank)? [P(capsule(.046,.04,.19),sk,0,0,0)] : [P(capsule(.052,.046,.175),sleeveC,0,0,0), P(cyl(),shade2(sleeveC,-.08),0,-.16,0,.047,.022,.047)];
      fo.push(P(sph(9,7),hand,0,-.21,.005,.042,.05,.034)); fo.push(P(capsule(.015,.013,.045),hand,.035,-.195,.018,1,1,1,0,0,-.5));
      G.fore=merge(fo);
      // bacaklar
      if(sp.shorts){ G.thigh=merge([P(sph(10,8),sp.pants,0,-.01,0,.082+bl*.01), P(capsule(.084+bl*.01,.078,.15),sp.pants,0,0,0), P(capsule(.064,.058,.24),sk,0,-.01,0)]);
        G.shin=merge([P(capsule(.058,.05,.215),sk,0,0,0)].concat(sp.sandals? [P(sph(10,8),sk,0,-.225,.035,.05,.035,.1), P(box(),sp.shoes,0,-.258,.04,.1,.016,.2), P(box(),sp.shoes,0,-.235,.06,.105,.012,.025)] : [P(sph(10,8),sp.shoes,0,-.225,.04,.062,.045,.115), P(box(),shade2(sp.shoes,-.25),0,-.258,.04,.11,.014,.2)])); }
      else {
      G.thigh=merge([P(sph(10,8),sp.pants,0,-.01,0,.08+bl*.01), P(capsule(.08+bl*.01,.072,.25),sp.pants,0,0,0)]);
      G.shin=merge([P(capsule(.07,.066,.215),sp.pants,0,0,0), P(cyl(),shade2(sp.pants,-.05),0,-.2,0,.068,.02,.068), P(sph(10,8),sp.shoes,0,-.225,.04,.062,.045,.115), P(box(),shade2(sp.shoes,-.25),0,-.258,.04,.11,.014,.2)]); }
      return GCACHE[key]=G;
    }
    const SKMAT=new T.MeshStandardMaterial({vertexColors:true,skinning:true,roughness:.8,metalness:0});
    const SKG={};
    function build(sp){
      const h=sp.h||1, sh=sp.sh||1, key=JSON.stringify(sp);
      const g=new T.Group(); g.scale.set(h,h,h);
      const hipH=.235+.215+.03; const NB=()=>new T.Bone();
      const hips=NB(); hips.position.y=hipH;
      const spine=NB(); spine.position.y=.13; hips.add(spine);
      const head=NB(); head.position.y=.335; head.scale.set(1.17,1.17,1.17); spine.add(head);
      const upper=[], fore=[], thigh=[], shin=[];
      [-1,1].forEach(s2=>{ const ua=NB(); ua.position.set(s2*(.165*sh+.03),.25,0); ua.rotation.z=s2*.06; spine.add(ua); upper.push(ua);
        const fa=NB(); fa.position.y=-.205; ua.add(fa); fore.push(fa);
        const th=NB(); th.position.set(s2*.066*sh,0,0); hips.add(th); thigh.push(th);
        const sn=NB(); sn.position.y=-.235; th.add(sn); shin.push(sn); });
      const bones=[hips,spine,head,upper[0],upper[1],fore[0],fore[1],thigh[0],thigh[1],shin[0],shin[1]];
      let geo=SKG[key];
      if(!geo){ const G=geos(sp); hips.updateMatrixWorld(true);
        const list=[[G.hip,0],[G.chest,1],[G.head,2],[G.up,3],[G.up,4],[G.fore,5],[G.fore,6],[G.thigh,7],[G.thigh,8],[G.shin,9],[G.shin,10]];
        let n=0; list.forEach(([gg])=>{ n+=gg.attributes.position.count; });
        const pos=new Float32Array(n*3), nor=new Float32Array(n*3), cl=new Float32Array(n*3), si=new Uint16Array(n*4), sw=new Float32Array(n*4); let o=0;
        list.forEach(([gg,bi])=>{ const c2=gg.clone(); c2.applyMatrix4(bones[bi].matrixWorld); const cnt=c2.attributes.position.count;
          pos.set(c2.attributes.position.array,o*3); nor.set(c2.attributes.normal.array,o*3); cl.set(gg.attributes.color.array,o*3);
          for(let k=0;k<cnt;k++){ si[(o+k)*4]=bi; sw[(o+k)*4]=1; } o+=cnt; c2.dispose(); });
        geo=new T.BufferGeometry(); geo.setAttribute("position",new T.BufferAttribute(pos,3)); geo.setAttribute("normal",new T.BufferAttribute(nor,3)); geo.setAttribute("color",new T.BufferAttribute(cl,3));
        geo.setAttribute("skinIndex",new T.Uint16BufferAttribute(si,4)); geo.setAttribute("skinWeight",new T.Float32BufferAttribute(sw,4)); geo.computeBoundingSphere(); SKG[key]=geo; }
      const mesh=new T.SkinnedMesh(geo,SKMAT); mesh.add(hips); mesh.updateMatrixWorld(true); mesh.bind(new T.Skeleton(bones)); mesh.castShadow=!mob; mesh.frustumCulled=false; g.add(mesh);
      let mouth=null; if(sp.mouthSep){ mouth=new T.Mesh(box(),new T.MeshStandardMaterial({color:"#7a3b36",roughness:.9})); mouth.scale.set(.038,.008,.01); mouth.position.set(0,.058,.107); head.add(mouth); }
      const c={g,hips,spine,head,upper,fore,thigh,shin,mouth,hipH,mesh,limbs:[thigh[0],thigh[1],upper[0],upper[1]]};
      g.userData.char=c; g.userData.limbs=c.limbs; return c;
    }
    const POSES={
      stand:{},
      sit:{hipY:.42,spine:.05,head:0,thigh:[-1.52,-1.52],shin:[1.5,1.5],up:[-.4,-.4],upZ:[.12,.12],fo:[-.75,-.75]},
      lie:{hipY:.51,spine:-1.08,head:.5,thigh:[-1.22,-1.22],shin:[.26,.26],up:[-.15,-.15],upZ:[.32,.32],fo:[-1.35,-1.35]},
      lean:{spine:.34,head:.28,up:[-1.0,-1.1],upZ:[.12,.12],fo:[-.55,-.65]},
      hand:{spine:.12,head:.1,up:[-.55,-1.2],upZ:[.18,.05],fo:[-1.05,-.15]}
    };
    function pose(c,name){ const p=POSES[name]||{};
      c.hips.position.y=p.hipY!=null? p.hipY : c.hipH; c.hips.rotation.set(0,0,0);
      c.spine.rotation.set(p.spine||0,0,0); c.head.rotation.set(p.head||0,0,0);
      [0,1].forEach(i=>{ c.thigh[i].rotation.set(p.thigh?p.thigh[i]:0,0,0); c.shin[i].rotation.set(p.shin?p.shin[i]:0,0,0);
        c.upper[i].rotation.set(p.up?p.up[i]:0,0,(i?1:-1)*(p.upZ?p.upZ[i]:.06)); c.fore[i].rotation.set(p.fo?p.fo[i]:0,0,0); });
      c.pose=name; }
    return {build,pose};
  })();
  function specFor(kind,seed){ const r=k=>(((seed+3)*9301+49297+k*7919)%233280)/233280; const sk=SKIN[seed%5], hc=HAIR[(seed>>1)%5];
    if(kind==="dentist") return {h:1.04+r(1)*.06, sh:1.04+r(2)*.1, belly:r(3)*.45, skin:sk, hair:{st:["wavy","short","bald","wavy"][seed%4], col:r(4)<.45?"#8d8d8d":hc}, beard:r(5)<.55, mus:r(6)<.3, glasses:r(7)<.5, top:{t:"coat",c:"#f5f7f8",c2:"#2c3e66"}, pants:"#2c3e66", shoes:"#eeeeee", glove:"#dcecf7"};
    if(kind==="assistant") return {h:.95+r(1)*.06, sh:.9+r(2)*.08, belly:.2+r(3)*.5, skin:sk, hair:{st:["bun","pony","bun","curly"][seed%4], col:hc}, top:{t:"scrub",c:"#2a8c85",c2:"#1f6f69"}, pants:"#2a8c85", shoes:"#eeeeee", glove:"#dcecf7"};
    if(kind==="cleaner") return {h:.96+r(1)*.06, sh:.92+r(2)*.1, belly:.2+r(3)*.5, skin:sk, hair:{st:["bun","short","pony","curly"][seed%4], col:hc}, top:{t:"scrub",c:"#7e9aa8",c2:"#546e7a"}, pants:"#546e7a", shoes:"#263238", glove:"#fdd835"};
    if(kind==="cay") return {h:.98+r(1)*.06, sh:1+r(2)*.1, belly:.3+r(3)*.5, skin:sk, hair:{st:["short","wavy","bald","short"][seed%4], col:hc}, mus:r(6)<.6, top:{t:"tee",c:"#fafafa",c2:"#8d6e63"}, pants:"#3e2723", shoes:"#3e2723"};
    if(kind==="tech") return {h:.98+r(1)*.06, sh:.92+r(2)*.1, belly:.15+r(3)*.4, skin:sk, hair:{st:["short","pony","bun","wavy"][seed%4], col:hc}, glasses:r(7)<.4, top:{t:"scrub",c:"#3949ab",c2:"#283593"}, pants:"#3949ab", shoes:"#eeeeee", glove:"#dcecf7"};
    if(kind==="desk") return {h:.97, sh:.94, belly:.2, skin:sk, hair:{st:seed%2?"short":"long", col:hc}, top:{t:"blouse",c:"#1c7562"}, pants:"#263238", shoes:"#3e2723"};
    if(kind==="worker") return {h:1+r(1)*.06, sh:1.02+r(2)*.1, belly:.2+r(3)*.5, skin:sk, hair:{st:"short", col:hc}, beard:r(5)<.4, mus:r(6)<.4, hat:{t:"helmet",c:seed%3===1?"#ffffff":"#fdd835"}, top:{t:"vest",c:"#ff8f00",c2:"#eceff1"}, pants:"#3e4a5c", shoes:"#5d4037", glove:"#a1887f"};
    if(kind==="tourist"){ const fem=r(8)<.5, SK=["#f5d0b5","#f1c7a4","#e0ac87","#c98f6b","#f7d9c4"];
      return {h:.98+r(1)*.08, sh:fem? .88+r(2)*.08 : 1+r(2)*.12, belly:r(3)*.6, skin:SK[seed%5],
        hair:{st: fem? ["long","pony","bun","long"][seed%4] : ["short","wavy","bald","short"][seed%4], col:["#e8c66a","#c9a46a","#7a4b2a","#3b2a20","#d84315"][(seed>>1)%5]},
        beard:!fem&&r(5)<.2, mus:false, glasses:false, sunglasses:r(7)<.75,
        hat: r(9)<.55? (r(10)<.5? {t:"sun",c:["#f3e5ab","#fff8e1","#d7ccc8"][seed%3],c2:["#5d4037","#1565c0","#c62828"][seed%3]} : {t:"cap",c:["#1565c0","#ffffff","#e53935","#00897b"][seed%4]}) : null,
        top:{t:["hawaii","tank","tee","hawaii","tee","tank"][seed%6], c:["#00acc1","#ff7043","#ffca28","#ec407a","#26a69a","#ffffff","#7e57c2"][seed%7], c2:["#fff59d","#f8bbd0","#b2ebf2"][seed%3]},
        pants:["#d7c49e","#5c85b8","#f5f5f5","#ff8a65","#8d9e6b"][seed%5], shorts:true, sandals:r(11)<.7, shoes:["#8d6e63","#fdd835","#263238"][seed%3]}; }
    const age=seed%3, fem=r(8)<.5, tt=["cardigan","tee","hoodie","blouse","cardigan","tee"][seed%6];
    return {h:(age===2?.93:1)+r(1)*.08, sh:fem? .88+r(2)*.08 : 1+r(2)*.12, belly:r(3)*(age===2?.9:.55), skin:sk,
      hair:{st: age===2? (fem?"bun":"bald") : fem? ["long","pony","bun","curly"][seed%4] : ["short","wavy","curly","short"][seed%4], col: age===2?"#cfcfcf":hc},
      beard:!fem&&age!==2&&r(5)<.25, mus:!fem&&age===2&&r(6)<.7, glasses:age===2||r(7)<.18,
      top:{t:tt,c:TOPS[seed%TOPS.length],c2:["#e8dcc8","#d7e3f0","#f3e5f5"][seed%3]}, pants:PANTS[seed%PANTS.length], shoes:["#4e342e","#263238","#eeeeee"][seed%3]};
  }
  function person(par,x,z,rot,kind,seed,sit){ const g=G(x,z,rot,par); const c=CK.build(specFor(kind,seed)); g.add(c.g); g.userData.limbs=c.limbs; g.userData.char=c; if(sit) CK.pose(c,"sit"); return g; }
  function lyingPatient(par,seed){ const c=CK.build(Object.assign(specFor("patient",seed),{mouthSep:true})); par.add(c.g); CK.pose(c,"lie"); c.g.userData.mouth={jaw:c.mouth,mouth:c.mouth,y0:c.mouth.position.y,sy0:c.mouth.scale.y}; return c.g; }
  /* ---------- 🎬 ANİMASYON ÇEKİRDEĞİ: kemiklere yumuşak geçiş, adım uzunluğuna bağlı yürüyüş, iki kemikli kol IK ---------- */
  const AN=(()=>{
    const UL=.205, FL=.214, EPS=1e-6;
    const vT=new T.Vector3(), vP=new T.Vector3(), vD=new T.Vector3(), vE=new T.Vector3(), vY=new T.Vector3(), vZ=new T.Vector3(), vX=new T.Vector3(), vF=new T.Vector3(), vC=new T.Vector3(), vQ=new T.Vector3();
    const MX=new T.Matrix4(), QT=new T.Quaternion();
    const fk=(k,dt)=>{ dt=dt>0? (dt<.2?dt:.2) : 0; return 1-Math.exp(-k*dt); };
    const dmp=(a,b,k,dt)=>a+(b-a)*fk(k,dt);
    const wrap=a=>{ a=(a+Math.PI)%(2*Math.PI); if(a<0) a+=2*Math.PI; return a-Math.PI; };
    const dang=(a,b,k,dt)=>a+wrap(b-a)*fk(k,dt);
    /* gövde: kalça yüksekliği, omurga (x,y,z), baş (x,y), uyluk ve diz */
    function body(c,hy,sx,sy,sz,hx,hyaw,t0,t1,s0,s1,k,dt){ const f=fk(k,dt);
      c.hips.position.y+=(hy-c.hips.position.y)*f; const hr=c.hips.rotation; hr.x+=(0-hr.x)*f; hr.y+=(0-hr.y)*f; hr.z+=(0-hr.z)*f;
      const s=c.spine.rotation; s.x+=(sx-s.x)*f; s.y+=(sy-s.y)*f; s.z+=(sz-s.z)*f;
      const h=c.head.rotation; h.x+=(hx-h.x)*f; h.y+=(hyaw-h.y)*f; h.z+=(0-h.z)*f;
      const a=c.thigh[0].rotation, b=c.thigh[1].rotation; a.x+=(t0-a.x)*f; b.x+=(t1-b.x)*f; a.y+=(0-a.y)*f; b.y+=(0-b.y)*f; a.z+=(0-a.z)*f; b.z+=(0-b.z)*f;
      const d=c.shin[0].rotation, e=c.shin[1].rotation; d.x+=(s0-d.x)*f; e.x+=(s1-e.x)*f; }
    /* kol: omuz (x,y,z) ve dirsek */
    function arm(c,i,ux,uy,uz,fx,k,dt){ const f=fk(k,dt); const u=c.upper[i].rotation; u.x+=(ux-u.x)*f; u.y+=(uy-u.y)*f; u.z+=(uz-u.z)*f; const o=c.fore[i].rotation; o.x+=(fx-o.x)*f; o.y+=(0-o.y)*f; o.z+=(0-o.z)*f; }
    /* iki kemikli IK: eli dünya koordinatındaki hedefe götürür; dirsek, omurga uzayındaki "kutup" yönüne bakar */
    function ik(c,i,tw,px,py,pz,k,dt){ const sp=c.spine; sp.updateWorldMatrix(true,false);
      const S=c.upper[i].position; vT.copy(tw); sp.worldToLocal(vT);
      vD.subVectors(vT,S); let L=vD.length(); if(L<EPS) return; vD.multiplyScalar(1/L);
      const Lc=Math.min(UL+FL-.004,Math.max(Math.abs(UL-FL)+.02,L));
      vP.set(px,py,pz); vP.addScaledVector(vD,-vP.dot(vD)); if(vP.lengthSq()<EPS){ vP.set(0,-1,0).addScaledVector(vD,vD.y); if(vP.lengthSq()<EPS) vP.set(0,0,-1); } vP.normalize();
      const cosA=Math.max(-1,Math.min(1,(UL*UL+Lc*Lc-FL*FL)/(2*UL*Lc))), sinA=Math.sqrt(1-cosA*cosA);
      vE.copy(S).addScaledVector(vD,UL*cosA).addScaledVector(vP,UL*sinA);
      vC.copy(S).addScaledVector(vD,Lc);
      vY.subVectors(S,vE).normalize();
      vZ.subVectors(vC,vE); vZ.addScaledVector(vY,-vZ.dot(vY)); if(vZ.lengthSq()<EPS) vZ.copy(vP).negate(); vZ.normalize();
      vX.crossVectors(vY,vZ).normalize();
      MX.makeBasis(vX,vY,vZ); QT.setFromRotationMatrix(MX);
      const f=fk(k,dt); c.upper[i].quaternion.slerp(QT,f);
      vF.subVectors(vC,vE).normalize(); const ang=Math.acos(Math.max(-1,Math.min(1,-vY.dot(vF))));
      const o=c.fore[i].rotation; o.x+=(-ang-o.x)*f; o.y+=(0-o.y)*f; o.z+=(0-o.z)*f; }
    /* yürüyüş: ph adım evresi (yol uzunluğuyla ilerler), amp 0..1 */
    function walk(c,ph,amp,k,dt,carry){ const s=Math.sin(ph), co=Math.cos(ph);
      const bob=Math.abs(co)*.024*amp;
      body(c,c.hipH-.016*amp+bob,.05*amp,s*.07*amp,0,-.03*amp,-s*.05*amp,-s*.5*amp,s*.5*amp,(.06+Math.max(0,co)*.7)*amp,(.06+Math.max(0,-co)*.7)*amp,k,dt);
      if(!carry){ arm(c,0,s*.42*amp,0,-.07,-.16-Math.max(0,s)*.32*amp,k,dt); arm(c,1,-s*.42*amp,0,.07,-.16-Math.max(0,-s)*.32*amp,k,dt); } }
    /* hazır duruşlar */
    function stand(c,t,k,dt,look){ const br=Math.sin(t*1.7)*.018; body(c,c.hipH-.004+br*.15,.02+br,Math.sin(t*.31)*.05,Math.sin(t*.47)*.015,.02+br*.6,(look||0),0,0,.04,.04,k,dt); }
    function sit(c,hy,t,k,dt,hx,hyaw){ const br=Math.sin(t*1.6)*.015; body(c,hy,.06+br,0,0,(hx||0)+br*.5,hyaw||0,-1.5,-1.5,1.48,1.48,k,dt); }
    function relaxArms(c,k,dt,t){ const sw=Math.sin((t||0)*1.1)*.03; arm(c,0,.03+sw,0,-.07,-.14,k,dt); arm(c,1,.03-sw,0,.07,-.14,k,dt); }
    return {fk,dmp,dang,wrap,body,arm,ik,walk,stand,sit,relaxArms};
  })();
  /* omurga uzayında ölçülen yerel nokta → dünya (kutup ve hedef hesapları için) */
  const _aw=new T.Vector3();
  function boneW(bone,x,y,z,out){ bone.updateWorldMatrix(true,false); return (out||_aw).set(x,y,z).applyMatrix4(bone.matrixWorld); }
  /* karakterin bakış yönü ve sağ yanı (dünya) */
  function fwdOf(g,out){ const y=g.rotation.y; return out.set(Math.sin(y),0,Math.cos(y)); }
  function sideOf(g,out){ const y=g.rotation.y; return out.set(Math.cos(y),0,-Math.sin(y)); }
  /* ---------- 🦷 DİŞ ÜNİTESİ: yuvarlak minderler, menteşeli lamba, sarkan hortumlar, seviyeye göre ---------- */
  const RBG={};
  function rbox(w,h,d,r){ const k=[w,h,d,r].join("_"); if(RBG[k]) return RBG[k];
    const sh=new T.Shape(), x=-w/2+r, y=-d/2+r, W=w-2*r, Dd=d-2*r;
    sh.moveTo(x,y-r+r); sh.absarc(x+W,y,r,-Math.PI/2,0,false); sh.absarc(x+W,y+Dd,r,0,Math.PI/2,false); sh.absarc(x,y+Dd,r,Math.PI/2,Math.PI,false); sh.absarc(x,y,r,Math.PI,Math.PI*1.5,false);
    const bev=Math.min(r*.8,h*.45);
    const g=new T.ExtrudeGeometry(sh,{depth:Math.max(.001,h-2*bev),bevelEnabled:true,bevelThickness:bev,bevelSize:bev*.9,bevelSegments:2,curveSegments:3});
    g.rotateX(-Math.PI/2); g.translate(0,bev,0); return RBG[k]=g; }
  const RB=(par,w,h,d,r,mat,x,y,z)=>{ const m=new T.Mesh(rbox(w,h,d,r),typeof mat==="string"?M(mat):mat); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; par.add(m); return m; };
  function hose(par,a,b,sag,mat){ const mid=new T.Vector3((a.x+b.x)/2,Math.min(a.y,b.y)-sag,(a.z+b.z)/2);
    const curve=new T.CatmullRomCurve3([a,new T.Vector3(a.x,a.y-sag*.5,a.z),mid,new T.Vector3(b.x,b.y-sag*.4,b.z),b]);
    const m=new T.Mesh(new T.TubeGeometry(curve,16,.012,5,false),mat); m.castShadow=true; par.add(m); return m; }
  /* ---------- 🛋 BEKLEME ALANI TAKIMI: meşe banko, adaçayı kanepe, sehpa, bitki, aplik ---------- */
  // Küçük, tekrarlanabilir yüzeyler; her malzeme sahnede bir kez üretilir.
  const finishes = {
    linen(ctx,n){
      ctx.fillStyle="#eee8da"; ctx.fillRect(0,0,n,n);
      for(let y=0;y<n;y+=8) for(let x=0;x<n;x+=8){
        const shift=((y/8)%2)*4;
        ctx.fillStyle="rgba(73,57,38,.24)"; ctx.fillRect(x,y+5,8,2);
        ctx.fillStyle="rgba(255,254,237,.85)"; ctx.fillRect(x+shift,y+1,3,5);
        ctx.fillStyle="rgba(92,79,58,.21)"; ctx.fillRect(x+shift+3,y,1,5);
      }
    },
    oak(ctx,n){
      ctx.fillStyle="#dab380"; ctx.fillRect(0,0,n,n);
      for(let j=0;j<90;j++){
        const y=R()*n, phase=R()*Math.PI*2, amp=1+3*R();
        ctx.strokeStyle=j%4?"rgba(101,57,28,.21)":"rgba(255,230,187,.65)";
        ctx.lineWidth=.45+R()*1.1;
        for(const offset of [-n,0,n]){
          ctx.beginPath();
          for(let x=0;x<=n;x+=4){
            const a=x/n*Math.PI*2;
            const v=y+offset+amp*Math.sin(a+phase)+1.5*Math.sin(2*a+phase);
            if(x)ctx.lineTo(x,v);else ctx.moveTo(x,v);
          }
          ctx.stroke();
        }
      }
    },
    aggregate(ctx,n){
      ctx.fillStyle="#eae2d4";ctx.fillRect(0,0,n,n);
      const tones=["#c3aaa0","#b0b7a8","#f9f4e6","#aaa29a","#dcc8ae"];
      for(let j=0;j<700;j++){
        const x=R()*n,y=R()*n,r=.4+R()**3*3.4;
        ctx.fillStyle=tones[j%tones.length];ctx.beginPath();ctx.moveTo(x-r,y);
        ctx.lineTo(x-r*.3,y-r*.8);ctx.lineTo(x+r*.9,y-r*.4);
        ctx.lineTo(x+r*.5,y+r);ctx.closePath();ctx.fill();
      }
    },
    grain(ctx,n){
      ctx.fillStyle="#f5f3ec";ctx.fillRect(0,0,n,n);
      for(let j=0;j<4800;j++){
        const x=R()*n,y=R()*n;
        ctx.fillStyle=j%4?"rgba(75,64,50,.13)":"rgba(255,255,255,.85)";
        ctx.fillRect(x,y,1+R()*1.3,.8+R());
      }
    }
  };
  function finish(name,tint,repeat,roughness){
    const key=["finish",name,tint,repeat,roughness].join("|");
    if(!MC.has(key)){
      const tex=mkTex("finish-"+name,finishes[name],128);
      const material=TM(tex,repeat,repeat,{color:new T.Color(tint),roughness});
      material.name="Tepsi "+name;
      MC.set(key,material);
    }
    return MC.get(key);
  }
  const OAK=()=>finish("oak","#fff4e3",1.35,.54), OAK2=()=>M("#b9844d",{roughness:.6}), SAGE=()=>finish("linen","#96b4a3",2.4,.97), SAGE2=()=>finish("linen","#748f84",2.4,.97),
    BRASS=()=>M("#c9a24a",{metalness:ENV?.9:.45,roughness:ENV?.25:.32}), CREAM=()=>M("#efe6d6",{roughness:.95}), CERAM=()=>finish("grain","#d09b79",1.75,.57);
  const terrMat=(w,d)=>finish("aggregate","#fff9ed",Math.max(1,Math.round(w+d)),.39);
  function sofa(par,c){ const g=new T.Group(); par.add(g);
    [[-.38,-.2],[.38,-.2],[-.38,.2],[.38,.2]].forEach(([x,z])=>{ const l=new T.Mesh(new T.CylinderGeometry(.025,.018,.1,8),OAK2()); l.position.set(x,.05,z); g.add(l); });
    RB(g,.92,.1,.56,.05,OAK(),0,.1,0);
    RB(g,.4,.17,.46,.07,SAGE(),-.2,.2,.04); RB(g,.4,.17,.46,.07,SAGE(),.2,.2,.04);
    RB(g,.82,.36,.16,.07,SAGE2(),0,.2,-.2);
    RB(g,.1,.3,.56,.05,SAGE2(),-.45,.2,0); RB(g,.1,.3,.56,.05,SAGE2(),.45,.2,0);
    const pil=(x,col1,col2,rz)=>{ const p=new T.Group(); p.position.set(x,.42,-.08); p.rotation.set(-.25,0,rz); g.add(p); RB(p,.2,.18,.07,.04,finish("linen",col1,2.4,.96),0,0,0);
      B(p,.12,.03,.075,col2,0,.075,0); B(p,.03,.1,.075,col2,0,.04,0); };
    pil(-.3,"#a8443a","#efe0c8",.12); pil(.3,"#e9dcc4","#a8443a",-.1);
    // Kolçağın üzerinden sarkan çizgili dokuma örtü.
    const weave=finish("linen","#dcaf80",2.8,.98), stripe=finish("linen","#834838",2.8,.98);
    RB(g,.13,.018,.29,.015,weave,.45,.502,.015);
    RB(g,.018,.2,.29,.008,weave,.506,.313,.015);
    for(const y of [.335,.356]) B(g,.005,.008,.286,stripe,.518,y,.015);
    for(let i=0;i<8;i++) B(g,.008,.028,.009,weave,.51,.289,-.11+i*.035);
    return g; }
  function deskR(par){ const g=new T.Group(); par.add(g);
    RB(g,1.78,.72,.48,.08,finish("oak","#f6dec1",1.3,.48),0,0,0);
    for(let k=0;k<26;k++){ const f=new T.Mesh(new T.CylinderGeometry(.022,.022,.66,5),OAK2()); f.position.set(-.84+k*.0672,.36,.245); g.add(f); }
    const top=new T.Mesh(rbox(1.88,.05,.6,.12),terrMat(1.9,.6)); top.position.set(0,.72,-.03); top.castShadow=true; top.receiveShadow=true; g.add(top);
    B(g,1.7,.015,.01,GLOW("#ffcf7a",night?2.2:1.1),0,.705,.27);
    // monitör, klavye, kalemlik, biblo, vazo
    const mon=new T.Group(); mon.position.set(-.35,.77,.02); mon.rotation.y=Math.PI; g.add(mon); Cy(mon,.06,.01,"#cfd8dc",0,0,0); Cy(mon,.012,.16,"#cfd8dc",0,0,0); RB(mon,.42,.27,.025,.02,M("#eceff1",{roughness:.4}),0,.14,0);
    const scr=new T.Mesh(new T.PlaneGeometry(.38,.23),GLOW("#b3e5fc",.8)); scr.position.set(0,.275,.014); mon.add(scr);

    Cy(g,.035,.1,OAK2(),.12,.77,.05); [["#e53935",-.01],["#1e88e5",.012],["#fdd835",0]].forEach(([c2,dx],i)=>{ const p=Cy(g,.005,.12,c2,.12+dx,.8,.05+(i-1)*.012); p.rotation.z=dx*8; });
    const tooth=new T.Group(); tooth.position.set(.42,.77,.06); g.add(tooth); Sp(tooth,.05,"#ffffff",0,.07,0).scale.y*=1.1; [-.025,.025].forEach(x=>{ const r2=new T.Mesh(new T.ConeGeometry(.02,.07,8),M("#ffffff")); r2.rotation.x=Math.PI; r2.position.set(x,.03,0); tooth.add(r2); });
    const vase=new T.Group(); vase.position.set(.72,.77,-.12); g.add(vase); Cy(vase,.045,.13,M("#a9cdbf",{roughness:.3}),0,0,0);
    for(let k=0;k<6;k++){ const a=k/6*Math.PI*2; Sp(vase,.045,k%2?"#f48fb1":"#f8bbd0",Math.cos(a)*.05,.2+(k%2)*.03,Math.sin(a)*.05); }
    // yan panel: raf + pirinç aplik
    const pn=new T.Group(); pn.position.set(.97,0,-.05); g.add(pn);
    RB(pn,.06,1.55,.46,.02,OAK(),0,0,0);
    RB(pn,.22,.03,.3,.015,OAK2(),-.12,1.05,0);
    [["#7b3f2a",.08],["#2f5d50",.11],["#c9a24a",.09]].forEach(([c2,h2],i)=>B(pn,.05,h2,.18,c2,-.12,1.08,-.08+i*.06));
    const sc=new T.Group(); sc.position.set(-.04,1.3,.12); pn.add(sc);
    B(sc,.02,.12,.05,BRASS(),0,-.06,0); const arm=new T.Mesh(new T.CylinderGeometry(.008,.008,.12,8),BRASS()); arm.rotation.z=Math.PI/2; arm.position.set(-.06,0,0); sc.add(arm);
    const shade1=new T.Mesh(new T.CylinderGeometry(.045,.07,.09,16,1,true),BRASS()); shade1.position.set(-.13,-.03,0); sc.add(shade1);
    const bulb=new T.Mesh(GEO.sph,GLOW("#ffd9a0",night?3:1.4)); bulb.scale.setScalar(.035); bulb.position.set(-.13,-.06,0); sc.add(bulb);
    return g; }
  function plant(par,s){ s=s||1; const g=new T.Group(); par.add(g);
    const pot=new T.Mesh(new T.LatheGeometry([[0,0],[.1,0],[.135,.04],[.15,.2],[.155,.3],[.14,.31]].map(p=>new T.Vector2(p[0]*s,p[1]*s)),18),CERAM()); pot.castShadow=true; pot.receiveShadow=true; g.add(pot);
    Cy(g,.135*s,.01,"#5d4037",0,.29*s,0);
    const stem=new T.Mesh(new T.CylinderGeometry(.014*s,.02*s,.75*s,6),M("#6d5233",{roughness:.8})); stem.position.y=.65*s; g.add(stem);
    const LG=[M("#3f7d4a",{roughness:.55}),M("#5a9a5f",{roughness:.55}),M("#2f6a3c",{roughness:.6})]; const LEAFG=RBG.leaf||(RBG.leaf=new T.SphereGeometry(1,7,4));
    const N=Math.round(13*Math.min(1.4,s));
    for(let k=0;k<N;k++){ const a=k*2.399, y=(.42+ (k/N)*.6)*s, r=(.05+.08*(1-k/N))*s;
      const lf=new T.Mesh(LEAFG,LG[k%3]); lf.scale.set(.12*s*(1-k/N*.35),.012*s,.065*s*(1-k/N*.3));
      lf.position.set(Math.cos(a)*r,y,Math.sin(a)*r); lf.rotation.set(0,-a,.35+(k%3)*.15); lf.castShadow=true; g.add(lf);
      const vein=new T.Mesh(GEO.box,M("#cde3c5")); vein.scale.set(.1*s*(1-k/N*.35),.003,.004); vein.position.copy(lf.position); vein.position.y+=.008*s; vein.rotation.copy(lf.rotation); g.add(vein); }
    return g; }
  function coffeeTable(par){ const g=new T.Group(); par.add(g);
    const base=new T.Mesh(new T.CylinderGeometry(.2,.22,.3,12),finish("oak","#fff0d9",1.6,.52)); base.position.y=.15; base.castShadow=true; g.add(base);
    for(let k=0;k<20;k++){ const a=k/20*Math.PI*2; const f=new T.Mesh(new T.CylinderGeometry(.018,.018,.3,5),OAK2()); f.position.set(Math.cos(a)*.215,.15,Math.sin(a)*.215); g.add(f); }
    const top=new T.Mesh(new T.CylinderGeometry(.33,.33,.045,12),terrMat(.66,.66)); top.position.y=.32; top.castShadow=true; top.receiveShadow=true; g.add(top);
    [["#7b3f2a",.0],["#2f5d50",.022],["#e0c9a6",.044]].forEach(([c2,y],i)=>{ const book=new T.Group(); book.position.set(-.1,.345+y,.02); book.rotation.y=i*.18; g.add(book);
      B(book,.2,.02,.14,c2,0,0,0); B(book,.193,.012,.004,"#f7ead4",.002,.004,.07);
      if(i===2){ B(book,.054,.002,.14,"#ad6349",-.057,.02,0); B(book,.072,.002,.012,"#355c54",.028,.02,-.031); } });
    const v=new T.Group(); v.position.set(.12,.345,-.06); g.add(v); Cy(v,.04,.1,"#ffffff",0,0,0);
    for(let k=0;k<7;k++){ const a=k/7*Math.PI*2; Sp(v,.035,"#fdfdf8",Math.cos(a)*.04,.14+(k%2)*.025,Math.sin(a)*.04); } Sp(v,.03,"#7cb342",0,.12,0);
    return g; }
  function pouf(par){ const g=new T.Group(); par.add(g); const b=new T.Mesh(new T.CylinderGeometry(.19,.2,.06,12),OAK2()); b.position.y=.04; g.add(b);
    const c=new T.Mesh(new T.CylinderGeometry(.2,.21,.24,12),CREAM()); c.position.y=.19; c.castShadow=true; g.add(c); const t=new T.Mesh(new T.CylinderGeometry(.19,.2,.03,12),M("#e3d8c4",{roughness:.95})); t.position.y=.32; g.add(t);
    [-1,1].forEach(s2=>{ const st=new T.Mesh(GEO.box,OAK()); st.scale.set(.02,.22,.04); st.position.set(s2*.2,.18,0); g.add(st); }); return g; }
  function rug(par,w,d){ w=w||.96; d=d||.96; const g=new T.Group(); par.add(g); const a=new T.Mesh(rbox(w,.012,d,.05),M("#c9b08f",{roughness:1})); a.receiveShadow=true; g.add(a);
    const b2=new T.Mesh(rbox(w*.84,.013,d*.84,.04),M("#dcc7a6",{roughness:1})); b2.receiveShadow=true; g.add(b2);
    for(let k=0;k<5;k++){ const st=new T.Mesh(GEO.box,M("#a8443a",{roughness:1})); st.scale.set(w*.7,.002,.012); st.position.set(0,.014,-d*.28+k*d*.14); g.add(st); } return g; }
  /* 🦷 klinik ayrıntıları: röntgen monitörü, eldiven kutuları, dezenfektan, atık kutuları, kapı tabelaları */
  let XRTEX=null; const xrTex=()=>{ if(XRTEX) return XRTEX; const S=CANV(256,128), x=S.ctx; x.fillStyle="#050807"; x.fillRect(0,0,256,128);
    const gr=x.createRadialGradient(128,70,10,128,70,120); gr.addColorStop(0,"rgba(120,140,140,.55)"); gr.addColorStop(1,"rgba(20,30,30,0)"); x.fillStyle=gr; x.fillRect(0,0,256,128);
    const arc=(cy,rx,ry,up)=>{ for(let k=0;k<14;k++){ const a=Math.PI*(.12+.76*k/13), px=128-Math.cos(a)*rx, py=cy+(up?-1:1)*Math.sin(a)*ry*.32; x.save(); x.translate(px,py); x.rotate((Math.PI/2-a)*.5*(up?1:-1));
        const g2=x.createLinearGradient(0,-12,0,12); g2.addColorStop(0,"#f2f6f4"); g2.addColorStop(1,"#9fb0aa"); x.fillStyle=g2; x.fillRect(-5,up?-14:2,10,12); x.fillStyle="rgba(200,215,210,.55)"; x.fillRect(-2,up?-30:14,4,16); if(k===4&&!up){ x.fillStyle="#ffffff"; x.fillRect(-3,4,6,5); } x.restore(); } };
    arc(64,96,60,true); arc(70,92,56,false); x.strokeStyle="rgba(160,175,170,.35)"; x.lineWidth=3; x.beginPath(); x.ellipse(128,72,108,48,0,.15*Math.PI,.85*Math.PI); x.stroke();
    x.fillStyle="#7fffd4"; x.font="600 10px system-ui"; x.fillText("PANORAMİK · R",8,14); S.tx.needsUpdate=true; XRTEX=S.tx; return XRTEX; };
  function clinicKit(g,len){
    B(g,len,.49,.015,"#f2f5f5",0,.76,-.232);
    const mon=new T.Group(); mon.position.set(len/2-.34,1.45,.1); g.add(mon); RB(mon,.46,.31,.03,.015,M("#1d2326",{roughness:.35}),0,-.155,0);
    const scr=new T.Mesh(new T.PlaneGeometry(.42,.27),new T.MeshBasicMaterial({map:xrTex(),toneMapped:false})); scr.position.z=.035; mon.add(scr); B(mon,.04,.04,.06,"#90a4ae",0,-.2,-.04);
    const gl=new T.Group(); gl.position.set(-len/2+.34,.98,-.17); g.add(gl); RB(gl,.42,.17,.1,.01,M("#eceff1",{roughness:.4}),0,0,0);
    [["#64b5f6",-.13],["#b39ddb",0],["#f48fb1",.13]].forEach(([c,dx])=>{ RB(gl,.12,.15,.08,.008,M("#ffffff",{roughness:.6}),dx,.01,.015); B(gl,.06,.012,.02,c,dx,.12,.05); });
    const sn=new T.Group(); sn.position.set(-len/2+.74,.98,-.19); g.add(sn); RB(sn,.09,.16,.07,.02,M("#fafafa",{roughness:.4}),0,0,0); B(sn,.03,.02,.04,"#26a69a",0,.02,.04); B(sn,.006,.03,.006,"#90a4ae",0,.0,.05);
    const sh=new T.Group(); sh.position.set(-len/2+.14,.76,.1); g.add(sh); RB(sh,.13,.16,.11,.015,M("#fdd835",{roughness:.5}),0,0,0); B(sh,.1,.012,.06,"#e53935",0,.16,0);
    const wb=new T.Group(); wb.position.set(-len/2+.2,0,.44); g.add(wb); const bin=new T.Mesh(new T.CylinderGeometry(.12,.1,.4,14),M("#e53935",{roughness:.5})); bin.position.y=.2; bin.castShadow=true; wb.add(bin);
    const lid=new T.Mesh(new T.CylinderGeometry(.125,.125,.03,14),M("#c62828",{roughness:.5})); lid.position.y=.41; wb.add(lid); B(wb,.1,.06,.004,"#ffffff",0,.24,.115);
  }
  const DOORL=[];
  const plaqueTex=(txt,col)=>{ const S=CANV(256,52), x=S.ctx; x.fillStyle="#fbfbf8"; x.fillRect(0,0,256,52); x.fillStyle=col; x.fillRect(0,0,14,52); x.fillStyle="#263238"; x.font="800 24px system-ui,sans-serif"; x.textAlign="left"; x.textBaseline="middle"; x.fillText(txt,26,28); S.tx.needsUpdate=true; return S.tx; };
  const PLQ={op1:"MUAYENE 1",op2:"MUAYENE 2",steri:"STERİLİZASYON",xray:"RÖNTGEN",lab:"LABORATUVAR",endo:"ENDODONTİ",perio:"PERİODONTOLOJİ",surgery:"CERRAHİ",implant:"İMPLANTOLOJİ",academy:"EĞİTİM",rest:"PERSONEL"};
  function doorPlaque(r,dr){ const txt=PLQ[r.id]; if(!txt) return; const g=new T.Group(); scene.add(g);
    const horiz=dr.side==="s"||dr.side==="n", cx= horiz? r.x+dr.k+.5 : (dr.side==="e"? r.x+r.w : r.x), cz= horiz? (dr.side==="s"? r.y+r.d : r.y) : r.y+dr.k+.5;
    g.position.set(cx+dr.nx*.07,1.1,cz+dr.ny*.07); g.rotation.y=Math.atan2(dr.nx,dr.ny);
    RB(g,.82,.17,.03,.012,M("#cfd8dc",{roughness:.4}),0,-.085,0); const pl=new T.Mesh(new T.PlaneGeometry(.78,.15),new T.MeshBasicMaterial({map:plaqueTex(txt,accOf(r)),toneMapped:false})); pl.position.z=.032; g.add(pl);
    const kind= r.id==="xray"? "xray" : ["op1","op2","endo","perio","surgery","implant"].includes(r.id)? "chair" : null;
    if(kind){ const lt=new T.Mesh(GEO.sph,GLOW("#43a047",1.2)); lt.scale.setScalar(.045); lt.position.set(.48,0,.03); lt.userData.dyn=true; g.add(lt); DOORL.push({room:r.id,kind,lt,on:null}); }
    if(r.id==="xray"){ const wr=new T.Group(); wr.position.set(-.58,0,.02); g.add(wr); const tri=new T.Mesh(new T.CircleGeometry(.07,3),M("#fdd835",{roughness:.5})); tri.rotation.z=Math.PI/2; wr.add(tri); Sp(wr,.014,"#212121",0,0,.004); }
  }
  /* ☕ personel dinlenme odası modelleri */
  function kitchenette(par){ const g=new T.Group(); par.add(g); const CAB=finish("oak","#f3e6d4",1.3,.55), TOP=terrMat(.9,.5), MET=M("#b0bec5",{metalness:.6,roughness:.3});
    RB(g,.94,.84,.5,.03,CAB,0,0,-.24); const top=new T.Mesh(rbox(.98,.04,.54,.03),TOP); top.position.set(0,.84,-.24); top.receiveShadow=true; g.add(top);
    B(g,.005,.6,.004,"#a1887f",-.01,.1,.015); [-.24,.22].forEach(dx=>B(g,.1,.012,.012,MET,dx,.7,.02));
    const sink=new T.Mesh(rbox(.26,.03,.22,.02),M("#cfd8dc",{metalness:.5,roughness:.25})); sink.position.set(.22,.865,-.22); g.add(sink); Cy(g,.012,.16,MET,.22,.88,-.4); const sp=B(g,.02,.02,.1,MET,.22,1.02,-.36); sp.userData.k=1;
    const cm=new T.Group(); cm.position.set(-.24,.88,-.3); g.add(cm); RB(cm,.24,.34,.26,.03,M("#263238",{roughness:.35,metalness:.3}),0,0,0); RB(cm,.2,.03,.14,.01,M("#90a4ae",{metalness:.6,roughness:.3}),0,.03,.08); B(cm,.06,.05,.05,"#37474f",0,.22,.1);
    const led=Sp(cm,.012,GLOW("#69f0ae",1.4),.07,.27,.13); led.userData.dyn=true; Cy(cm,.03,.06,M("#ffffff",{roughness:.6}),0,.05,.08);
    const mug=["#ef5350","#42a5f5","#ffca28"]; mug.forEach((c,i)=>Cy(g,.03,.07,M(c,{roughness:.5}),.0+i*.07,.88,-.08));
    RB(g,.94,.36,.3,.02,CAB,0,1.32,-.33); [-.24,.22].forEach(dx=>B(g,.1,.012,.012,MET,dx,1.36,-.17));
    const mw=new T.Group(); mw.position.set(.18,.88,-.36); g.add(mw); RB(mw,.36,.2,.24,.02,M("#eceff1",{roughness:.4}),0,0,0); B(mw,.2,.13,.01,M("#263238",{roughness:.2}),-.04,.035,.125); B(mw,.05,.13,.01,"#90a4ae",.12,.035,.125);
    const steam=[]; for(let k=0;k<5;k++){ const s2=new T.Mesh(GEO.sph,M("#ffffff",{transparent:true,opacity:.0,roughness:1,depthWrite:false})); s2.scale.setScalar(.02); s2.userData.dyn=true; g.add(s2); steam.push(s2); }
    return {g,steam,cup:[-.24,.88+.05,-.22]}; }
  function fridgeM(par){ const g=new T.Group(); par.add(g); RB(g,.56,1.62,.56,.04,M("#eef1f2",{roughness:.3,metalness:.15}),0,0,-.18);
    B(g,.54,.008,.01,"#b0bec5",0,1.05,.105); [.5,1.3].forEach(y=>B(g,.025,.22,.03,M("#90a4ae",{metalness:.6,roughness:.3}),.2,y,.12));
    ["#ffd54f","#81c784","#f48fb1"].forEach((c,i)=>{ const n=B(g,.08,.08,.004,c,-.12+i*.1,1.2+(i%2)*.1,.108); n.rotation.z=(i-1)*.15; }); return g; }
  function lockersM(par){ const g=new T.Group(); par.add(g); const LM=M("#7895a2",{roughness:.4,metalness:.45}), DK=M("#455a64",{metalness:.5,roughness:.4});
    for(let k=0;k<3;k++){ const x=-.3+k*.3; RB(g,.29,1.7,.44,.015,LM,x,0,-.24); for(let v=0;v<4;v++) B(g,.14,.008,.006,DK,x,1.45+v*.03,-.015); B(g,.02,.1,.02,DK,x+.1,.85,-.01); const nm=B(g,.1,.05,.004,M("#fafafa"),x,1.3,-.012); nm.userData.k=1; }
    return g; }
  function restTable(par){ const g=new T.Group(); par.add(g); const W2=finish("oak","#d9b48a",1.3,.5);
    Cy(g,.05,.68,M("#37474f",{metalness:.5,roughness:.35}),0,0,0); Cy(g,.18,.02,M("#37474f",{metalness:.5}),0,0,0); const tp=new T.Mesh(new T.CylinderGeometry(.3,.3,.035,20),W2); tp.position.y=.7; tp.castShadow=true; tp.receiveShadow=true; g.add(tp);
    const ch=(x,z,ry)=>{ const c=new T.Group(); c.position.set(x,0,z); c.rotation.y=ry; g.add(c); RB(c,.36,.05,.36,.03,finish("linen","#e9a23b",2,.9),0,.42,0); RB(c,.36,.36,.05,.02,finish("linen","#d4891f",2,.9),0,.47,-.16); [[-.15,-.15],[.15,-.15],[-.15,.15],[.15,.15]].forEach(([a,b])=>Cy(c,.015,.42,"#37474f",a,0,b)); };
    ch(0,-.48,0); ch(.48,0,-Math.PI/2);
    Cy(g,.035,.08,M("#ffffff",{roughness:.5}),-.08,.72,.06); Sp(g,.06,M("#a1887f",{roughness:.8}),.1,.76,-.06).scale.y*=.5;
    return g; }
  function corkBoard(par){ const g=new T.Group(); par.add(g); [-.36,.36].forEach(dx=>Cy(g,.02,1.0,"#5d4037",dx,0,-.3)); RB(g,.86,.6,.04,.02,M("#c49a6c",{roughness:1}),0,.95,-.3); RB(g,.9,.04,.06,.01,M("#6d4c41"),0,1.55,-.3);
    [["#fff59d",-.25,1.3,.1],["#81d4fa",.05,1.35,-.1],["#f8bbd0",.28,1.2,.2],["#ffffff",-.1,1.1,-.05],["#c5e1a5",.2,1.02,.05]].forEach(([c,x,y,rz])=>{ const n=B(g,.16,.13,.006,c,x,y-.06,-.275); n.rotation.z=rz; Sp(g,.012,"#e53935",x,y+.02,-.27); });
    return g; }
  /* 🛋️ bekleme salonu modelleri: sıra koltuk, TV duvarı, sıra fişi kioskı, sıra ekranı, akvaryum, çocuk köşesi, su sebili, dergilik, saat */
  const CANV=(w,h)=>{ const cv=document.createElement("canvas"); cv.width=w; cv.height=h; const tx=new T.CanvasTexture(cv); tx.encoding=T.sRGBEncoding; tx.minFilter=T.LinearFilter; tx.generateMipmaps=false; return {cv,ctx:cv.getContext("2d"),tx}; };
  function waitBench(par,col){ const g=new T.Group(); par.add(g); const c0=col||"#3aa69b", FR=M("#3b474d",{roughness:.38,metalness:.55}), SE=finish("linen",c0,2.2,.9), BK=finish("linen",shade(c0,-.14),2.2,.9);
    B(g,.94,.045,.07,FR,0,.27,-.01); [-.42,.42].forEach(dx=>{ B(g,.045,.27,.05,FR,dx,0,-.03); B(g,.05,.025,.36,FR,dx,0,-.03); B(g,.035,.2,.035,FR,dx,.31,.12); RB(g,.055,.03,.3,.012,FR,dx,.51,-.01); });
    [-.215,.215].forEach(dx=>{ RB(g,.4,.075,.38,.03,SE,dx,.325,.02); const bk=RB(g,.4,.34,.065,.03,BK,dx,.4,-.16); bk.rotation.x=-.12; });
    return g; }
  function tvWall(par,lowQ){ const g=new T.Group(); par.add(g); const SL=finish("oak","#d9b48a",1.4,.55), DK=M("#1d2326",{roughness:.35,metalness:.3});
    RB(g,.96,1.85,.08,.02,M("#eef2f0",{roughness:.8}),0,0,-.42);
    for(let k=0;k<9;k++) RB(g,.075,1.8,.05,.012,SL,-.42+k*.105,.02,-.37);
    RB(g,.92,.05,.22,.02,SL,0,.42,-.3); B(g,.9,.012,.012,GLOW("#ffd59a",night?2.2:1),0,.41,-.19);
    const tv=new T.Group(); tv.position.set(0,1.12,-.33); g.add(tv); RB(tv,.84,.5,.035,.02,DK,0,-.25,0);
    const S=CANV(256,152), scr=new T.Mesh(new T.PlaneGeometry(.8,.46),new T.MeshBasicMaterial({map:S.tx,toneMapped:false})); scr.position.set(0,0,.04); tv.add(scr);
    const ck=new T.Group(); ck.position.set(0,1.62,-.33); g.add(ck); const face=new T.Mesh(new T.CylinderGeometry(.09,.09,.02,24),M("#fafafa",{roughness:.4})); face.rotation.x=Math.PI/2; ck.add(face);
    const rim=new T.Mesh(new T.TorusGeometry(.09,.012,6,24),M("#37474f",{metalness:.5,roughness:.3})); ck.add(rim);
    for(let k=0;k<12;k++){ const m=B(ck,.006,k%3?.012:.022,.004,"#37474f",Math.sin(k/12*Math.PI*2)*.075,Math.cos(k/12*Math.PI*2)*.075-(k%3?.006:.011),.012); m.rotation.z=-k/12*Math.PI*2; }
    const hH=new T.Group(), mH=new T.Group(), sH=new T.Group(); [hH,mH,sH].forEach(o=>{ o.position.z=.014; ck.add(o); });
    B(hH,.012,.05,.004,"#263238",0,0,0); B(mH,.008,.072,.004,"#263238",0,0,.002); B(sH,.003,.078,.003,"#e53935",0,-.01,.004);
    [hH,mH,sH].forEach(o=>{ o.userData.dyn=true; });
    return {g,S,hands:[hH,mH,sH]}; }
  const TVTIP=["Günde 2 kez, en az 2 dakika fırçala","Diş ipi ara yüzleri temizler","Florürlü macun mineyi güçlendirir","Fırçanı 3 ayda bir yenile","Şekerli atıştırmalıkları azalt","6 ayda bir diş hekimine git"];
  const TVFACT=["Diş minesi vücudun en sert dokusudur.","Süt dişleri, kalıcı dişlere yer tutar.","Diş ipi fırçanın ulaşamadığı yüzeyleri temizler.","Çürük, bakterilerin şekerden ürettiği asitle başlar.","Diş eti kanaması bir uyarı işaretidir.","Diş taşı fırçayla değil, hekimde temizlenir."];
  function paintTV(S,t){ const x=S.ctx, W=256, H=152, sc=Math.floor(t/9)%3, u=t%9;
    if(sc===0){ const gr=x.createLinearGradient(0,0,0,H); gr.addColorStop(0,"#bfe9ff"); gr.addColorStop(1,"#7fd0f5"); x.fillStyle=gr; x.fillRect(0,0,W,H);
      x.fillStyle="#ffffff"; for(let k=0;k<5;k++){ const bx=(k*61+t*14)%(W+40)-20, by=22+((k*37)%40); x.beginPath(); x.arc(bx,by,7,0,7); x.arc(bx+9,by-3,9,0,7); x.arc(bx+19,by,7,0,7); x.fill(); }
      const cx=W/2-14, cy=78; x.fillStyle="#fffdf6"; x.strokeStyle="#9fb7c4"; x.lineWidth=3; x.beginPath(); x.moveTo(cx-34,cy-24); x.bezierCurveTo(cx-38,cy-48,cx-10,cy-50,cx,cy-38); x.bezierCurveTo(cx+10,cy-50,cx+38,cy-48,cx+34,cy-24);
      x.bezierCurveTo(cx+32,cy+4,cx+26,cy+34,cx+16,cy+38); x.bezierCurveTo(cx+8,cy+40,cx+6,cy+16,cx,cy+14); x.bezierCurveTo(cx-6,cy+16,cx-8,cy+40,cx-16,cy+38); x.bezierCurveTo(cx-26,cy+34,cx-32,cy+4,cx-34,cy-24); x.closePath(); x.fill(); x.stroke();
      const bl=(t%3.2)<.15; x.fillStyle="#263238"; if(bl){ x.fillRect(cx-16,cy-18,9,2); x.fillRect(cx+7,cy-18,9,2); } else { x.beginPath(); x.arc(cx-11,cy-17,4.5,0,7); x.arc(cx+11,cy-17,4.5,0,7); x.fill(); }
      x.strokeStyle="#263238"; x.lineWidth=2.5; x.beginPath(); x.arc(cx,cy-6,9,.2,Math.PI-.2); x.stroke(); x.fillStyle="#ffb3c1"; x.beginPath(); x.arc(cx-19,cy-6,4,0,7); x.arc(cx+19,cy-6,4,0,7); x.fill();
      const bxp=cx+40+Math.sin(t*9)*16; x.save(); x.translate(bxp,cy+2); x.rotate(-.5); x.fillStyle="#26a69a"; x.fillRect(-4,0,8,46); x.fillStyle="#ffffff"; x.fillRect(-6,-14,12,14); x.fillStyle="#4fc3f7"; for(let k=0;k<4;k++) x.fillRect(-6+k*3.2,-20,2,6); x.restore();
      x.fillStyle="rgba(255,255,255,.9)"; for(let k=0;k<7;k++){ const a=t*2+k, bx=cx+22+Math.sin(a*1.7)*16, by=cy-8-((t*24+k*13)%46); x.beginPath(); x.arc(bx,by,2+(k%3),0,7); x.fill(); }
      x.fillStyle="rgba(28,117,98,.92)"; x.fillRect(0,H-30,W,30); x.fillStyle="#fff"; x.font="700 15px system-ui,sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText(TVTIP[Math.floor(t/9)%TVTIP.length],W/2,H-15); }
    else if(sc===1){ x.fillStyle="#12302b"; x.fillRect(0,0,W,H); x.fillStyle="#ffd54f"; x.font="800 17px system-ui,sans-serif"; x.textAlign="left"; x.textBaseline="top"; x.fillText("💡 BİLİYOR MUYDUN?",14,12);
      const tx=TVFACT[Math.floor(t/27)%TVFACT.length], words=tx.split(" "); let line="", y=48; x.fillStyle="#ffffff"; x.font="600 17px system-ui,sans-serif"; const shown=Math.min(words.length, Math.floor(u*3)+1);
      for(let i=0;i<shown;i++){ const tst=line+words[i]+" "; if(x.measureText(tst).width>W-28){ x.fillText(line,14,y); y+=24; line=words[i]+" "; } else line=tst; } x.fillText(line,14,y);
      x.fillStyle="#26a69a"; x.fillRect(14,H-14,(W-28)*(u/9),4); }
    else { const gr=x.createRadialGradient(W/2,H/2,10,W/2,H/2,150); gr.addColorStop(0,"#2a9d8f"); gr.addColorStop(1,"#1c4f4a"); x.fillStyle=gr; x.fillRect(0,0,W,H);
      const pr=1+Math.sin(t*3)*.05; x.save(); x.translate(W/2,58); x.scale(pr,pr); x.fillStyle="#ffffff"; x.beginPath(); x.moveTo(-22,-14); x.bezierCurveTo(-24,-30,-6,-31,0,-23); x.bezierCurveTo(6,-31,24,-30,22,-14); x.bezierCurveTo(21,4,16,22,10,24); x.bezierCurveTo(5,25,4,10,0,9); x.bezierCurveTo(-4,10,-5,25,-10,24); x.bezierCurveTo(-16,22,-21,4,-22,-14); x.fill(); x.restore();
      x.fillStyle="#fff"; x.font="800 22px system-ui,sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText("TEPSİ KLİNİK",W/2,104); x.font="600 13px system-ui,sans-serif"; x.fillStyle="#b2dfdb"; x.fillText("Sağlıklı gülüşler için buradayız",W/2,126);
      const sp=(t*1.3)%1; x.fillStyle="rgba(255,255,255,"+(1-sp)+")"; x.beginPath(); x.arc(W/2+30,40,3+sp*6,0,7); x.fill(); }
    S.tx.needsUpdate=true; }
  function kioskM(par){ const g=new T.Group(); par.add(g); const BD=M("#eceff1",{roughness:.35}), AC2=M("#1c7562",{roughness:.4});
    RB(g,.34,.06,.3,.03,M("#90a4ae",{metalness:.4,roughness:.4}),0,0,0); RB(g,.2,.95,.16,.04,BD,0,.05,0); RB(g,.2,.12,.165,.03,AC2,0,.3,0);
    const hd=new T.Group(); hd.position.set(0,1.0,.02); hd.rotation.x=-.45; g.add(hd); RB(hd,.3,.24,.05,.02,BD,0,-.12,0);
    const S=CANV(128,96); const sx=S.ctx; sx.fillStyle="#0f3b35"; sx.fillRect(0,0,128,96); sx.fillStyle="#fff"; sx.font="800 22px system-ui,sans-serif"; sx.textAlign="center"; sx.fillText("SIRA AL",64,38); sx.fillStyle="#ffd54f"; sx.beginPath(); sx.arc(64,66,15,0,7); sx.fill(); sx.fillStyle="#0f3b35"; sx.font="800 16px system-ui"; sx.fillText("A",64,72); S.tx.needsUpdate=true;
    const scr=new T.Mesh(new T.PlaneGeometry(.25,.19),new T.MeshBasicMaterial({map:S.tx,toneMapped:false})); scr.position.set(0,0,.045); hd.add(scr);
    B(g,.1,.012,.03,"#263238",0,.84,.085); const tk=B(g,.07,.002,.05,"#ffffff",0,.836,.1); tk.userData.dyn=true; return {g,tk}; }
  function qBoard(par){ const g=new T.Group(); par.add(g); const DK=M("#263238",{roughness:.4,metalness:.4});
    Cy(g,.12,.03,DK,0,0,0); Cy(g,.025,1.5,DK,0,.03,0); const hd=new T.Group(); hd.position.set(0,1.72,0); g.add(hd); RB(hd,.78,.46,.05,.02,M("#111",{roughness:.3}),0,-.23,0);
    const S=CANV(256,150), scr=new T.Mesh(new T.PlaneGeometry(.73,.41),new T.MeshBasicMaterial({map:S.tx,toneMapped:false})); scr.position.set(0,0,.045); hd.add(scr); return {g,S}; }
  function paintQ(S,q,t){ const x=S.ctx, W=256, H=150; x.fillStyle="#0b1416"; x.fillRect(0,0,W,H); x.fillStyle="#1c7562"; x.fillRect(0,0,W,28); x.fillStyle="#fff"; x.font="800 16px system-ui,sans-serif"; x.textAlign="left"; x.textBaseline="middle"; x.fillText("SIRA",12,15);
    x.textAlign="right"; x.font="600 13px system-ui"; const d=new Date(); x.fillText(String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"),W-10,15);
    const cur=q.list[0]; const fl=q.flash>0 && Math.floor(q.flash*4)%2===0;
    if(cur){ x.textAlign="left"; x.fillStyle=fl? "#ffd54f" : "#ffffff"; x.font="800 44px system-ui,sans-serif"; x.fillText(cur[0],14,66); x.fillStyle="#ffd54f"; x.font="700 17px system-ui,sans-serif"; x.fillText("➜ "+cur[1],14,104); }
    else { x.textAlign="center"; x.fillStyle="#90a4ae"; x.font="600 16px system-ui"; x.fillText("Hoş geldiniz",W/2,80); }
    x.fillStyle="#78909c"; x.font="600 12px system-ui,sans-serif"; x.textAlign="left"; if(q.list[1]) x.fillText(q.list[1][0]+" ➜ "+q.list[1][1]+(q.list[2]?"   ·   "+q.list[2][0]+" ➜ "+q.list[2][1]:""),14,134);
    S.tx.needsUpdate=true; }
  function aquariumM(par){ const g=new T.Group(); par.add(g);
    RB(g,.94,.55,.42,.03,finish("oak","#8d6e4f",1.2,.6),0,0,-.2); const tank=new T.Mesh(rbox(.9,.5,.4,.02),M("#7fd3f7",{transparent:true,opacity:.28,roughness:.05,metalness:.1,depthWrite:false})); tank.position.set(0,.56,-.2); tank.renderOrder=3; g.add(tank);
    B(g,.86,.04,.36,"#e8d1a8",0,.57,-.2); B(g,.92,.04,.42,"#263238",0,1.06,-.2); B(g,.8,.012,.32,GLOW("#e1f5fe",night?1.4:.7),0,1.045,-.2);
    const P=[]; for(let k=0;k<6;k++){ const pl=new T.Mesh(GEO.cone,M(k%2?"#43a047":"#2e7d32",{roughness:.7})); pl.scale.set(.025,.16+(k%3)*.06,.025); pl.position.set(-.36+k*.14,.66+(k%3)*.03,-.3+(k%2)*.06); g.add(pl); }
    Sp(g,.05,M("#9e9e9e",{roughness:.9}),.26,.62,-.12); Sp(g,.035,M("#bcaaa4",{roughness:.9}),-.2,.61,-.08);
    const F=[]; [["#ff7043",1.1],["#fdd835",.8],["#42a5f5",1.3],["#ec407a",.9]].forEach(([c,sp],i)=>{ const f=new T.Group(); g.add(f); const bm=M(c,{emissive:c,emissiveIntensity:.25,roughness:.4});
      const bd=new T.Mesh(GEO.sph,bm); bd.scale.set(.045,.025,.016); f.add(bd); const tl=new T.Mesh(GEO.box,bm); tl.scale.set(.025,.024,.004); tl.position.x=-.05; f.add(tl); f.userData.dyn=true; F.push({f,tl,sp,ph:i*1.7}); });
    const Bb=[]; for(let k=0;k<4;k++){ const b=new T.Mesh(GEO.sph,M("#e1f5fe",{transparent:true,opacity:.7})); b.scale.setScalar(.008+(k%3)*.003); b.userData.dyn=true; g.add(b); Bb.push({b,ph:k/6}); }
    return {g,F,Bb,P}; }
  function stepAquarium(A,t,dt){ A.F.forEach((o,i)=>{ const a=t*.35*o.sp+o.ph, x=Math.sin(a)*.33, y=.78+Math.sin(a*1.7+i)*.1, z=-.2+Math.sin(a*.8+i*2)*.1, dx=Math.cos(a)*.33*.35*o.sp, dz=Math.cos(a*.8+i*2)*.1*.8*.35*o.sp;
      o.f.position.set(x,y,z); o.f.rotation.y=Math.atan2(-dz,dx); o.tl.rotation.y=Math.sin(t*9+i)*.5; });
    A.Bb.forEach(o=>{ const u=(t*.22+o.ph)%1; o.b.position.set(.3+Math.sin(u*9+o.ph*6)*.012,.6+u*.42,-.14); }); }
  function kidsCorner(par){ const g=new T.Group(); par.add(g);
    const rg=new T.Mesh(rbox(.96,.012,.96,.06),M("#ffe082",{roughness:1})); rg.receiveShadow=true; g.add(rg); [["#ef5350",-.3],["#42a5f5",0],["#66bb6a",.3]].forEach(([c,dz])=>B(g,.9,.003,.08,c,0,.012,dz));
    [["#e53935",-.32,.3,.11],["#1e88e5",-.2,.34,.09],["#fdd835",-.27,.3,.08]].forEach(([c,px,pz,s],i)=>RB(g,s,s,s,.02,M(c,{roughness:.6}),px,.012+(i===2?.11:0),pz));
    const tb=new T.Group(); tb.position.set(.18,0,-.2); g.add(tb); RB(tb,.42,.03,.32,.03,M("#fff59d",{roughness:.5}),0,.26,0); [[-.17,-.12],[.17,-.12],[-.17,.12],[.17,.12]].forEach(([x,z])=>Cy(tb,.015,.26,"#ab47bc",x,0,z));
    [["#ef5350",-.12],["#42a5f5",.0],["#66bb6a",.12]].forEach(([c,px],i)=>{ const cr=Cy(tb,.008,.07,c,px,.3,.04); cr.rotation.z=Math.PI/2; cr.rotation.y=i*.6; }); B(tb,.16,.003,.12,"#ffffff",-.08,.29,-.05);
    [[.18,-.43,0],[-.08,-.2,Math.PI/2]].forEach(([x,z,ry])=>{ const ch=new T.Group(); ch.position.set(x,0,z); ch.rotation.y=ry; g.add(ch); RB(ch,.16,.03,.16,.02,M("#4fc3f7"),0,.15,0); RB(ch,.16,.14,.025,.012,M("#4fc3f7"),0,.18,-.07); [[-.06,-.06],[.06,-.06],[-.06,.06],[.06,.06]].forEach(([a,b])=>Cy(ch,.01,.15,"#0288d1",a,0,b)); });
    const car=new T.Group(); car.position.set(.32,.012,.3); g.add(car); RB(car,.14,.05,.08,.02,M("#e53935"),0,.02,0); RB(car,.07,.035,.07,.015,M("#e53935"),-.01,.065,0); [[-.04,.04],[.04,.04],[-.04,-.04],[.04,-.04]].forEach(([a,b])=>{ const w=Cy(car,.018,.012,"#212121",a,.018,b); w.rotation.x=Math.PI/2; });
    return g; }
  function waterCooler(par){ const g=new T.Group(); par.add(g); RB(g,.3,.88,.3,.04,M("#f5f5f5",{roughness:.35}),0,0,-.25);
    const bt=new T.Mesh(new T.LatheGeometry([[0,0],[.06,0],[.13,.05],[.13,.3],[.06,.36],[.04,.4],[0,.4]].map(q=>new T.Vector2(q[0],q[1])),18),M("#81d4fa",{transparent:true,opacity:.55,roughness:.05})); bt.position.set(0,.88,-.25); g.add(bt);
    B(g,.22,.1,.02,"#b0bec5",0,.5,-.095); Sp(g,.02,"#1e88e5",-.05,.58,-.09); Sp(g,.02,"#e53935",.05,.58,-.09); B(g,.18,.012,.08,"#90a4ae",0,.44,-.12);
    const cups=new T.Group(); cups.position.set(.2,.55,-.25); g.add(cups); Cy(cups,.03,.22,M("#ffffff",{roughness:.6}),0,0,0); return g; }
  function magRack(par){ const g=new T.Group(); par.add(g); const W2=finish("oak","#e2b37d",1.4,.6);
    RB(g,.5,.85,.24,.03,W2,0,0,-.28); for(let k=0;k<3;k++){ const sh=B(g,.46,.02,.16,M("#8d5a2b",{roughness:.7}),0,.2+k*.24,-.2); sh.rotation.x=-.25;
      ["#e57373","#64b5f6","#ffd54f","#81c784"].forEach((c,i)=>{ const mg=B(g,.1,.15,.012,M(c,{roughness:.7}),-.16+i*.11,.24+k*.24,-.15); mg.rotation.x=-.3; }); }
    return g; }
  function dentalChair(par,c,surg,lv){ lv=lv||1; const g=new T.Group(); par.add(g);
    const prem=lv>=4, mid=lv>=2;
    const UP=finish("grain",c,2.1,.46), UP2=finish("grain",shade(c,prem?-.16:-.08),2.1,.52), CHR=M("#e3e9ec",{metalness:ENV?.85:.35,roughness:ENV?.2:.28}), WHT=M("#f4f6f7",{roughness:.38}), GRY=M("#9aa7ae",{roughness:.5,metalness:.3}),
      TRIM=prem? M("#e0b84a",{metalness:ENV?.9:.45,roughness:ENV?.22:.3}) : CHR, HOSE=M("#37474f",{roughness:.6}), HOSE2=M("#90a4ae",{roughness:.6});
    // taban ve hidrolik kolon
    const base=new T.Mesh(new T.CylinderGeometry(.27,.3,.05,12),CHR); base.position.set(0,.025,.05); base.receiveShadow=true; g.add(base);
    const col=new T.Mesh(new T.CylinderGeometry(.075,.09,.24,12),CHR); col.position.set(0,.17,.05); col.castShadow=true; g.add(col);
    RB(g,.3,.08,.34,.04,WHT,0,.25,.04);
    // oturak (dikişli), sırtlık (yatık), bacaklık
    const th=mid? .12 : .095;
    RB(g,.46,th,.44,.07,UP,0,.33,.05);
    if(mid) RB(g,.47,.012,.012,.006,UP2,0,.33+th*.55,.27);
    const back=new T.Group(); back.position.set(0,.36,-.17); back.rotation.x=Math.PI/2-1.08; g.add(back);
    RB(back,.44,th,.56,.08,UP,0,0,-.28);
    if(mid){ RB(back,.36,.01,.46,.06,UP2,0,th+.001,-.28); }
    // başlık: krom kol + ense yastığı
    const hr=new T.Group(); hr.position.set(0,0,-.56); back.add(hr);
    const bar=new T.Mesh(new T.CylinderGeometry(.018,.018,.16,10),CHR); bar.rotation.x=Math.PI/2; bar.position.set(0,.03,-.06); hr.add(bar);
    RB(hr,.26,.075,.17,.06,UP,0,.0,-.18);
    const neck=new T.Mesh(new T.CylinderGeometry(.045,.045,.22,12),UP2); neck.rotation.z=Math.PI/2; neck.position.set(0,.09,-.1); neck.castShadow=true; hr.add(neck);
    const leg=new T.Group(); leg.position.set(0,.37,.27); leg.rotation.x=.42; g.add(leg);
    RB(leg,.4,th*.9,.46,.07,UP,0,-.05,.2); RB(leg,.34,.05,.08,.03,UP2,0,-.06,.44);
    // kolçaklar
    [-1,1].forEach(s=>{ const ar=new T.Mesh(new T.CylinderGeometry(.03,.03,.32,12),UP2); ar.rotation.x=Math.PI/2; ar.position.set(s*.27,.5,.02); ar.castShadow=true; g.add(ar);
      const br=new T.Mesh(new T.CylinderGeometry(.012,.012,.14,8),TRIM); br.position.set(s*.27,.43,.06); g.add(br); });
    // hekim ünitesi (sol): kol, tabla, alet yuvaları, sarkan hortumlar
    const dpost=new T.Mesh(new T.CylinderGeometry(.03,.035,.74,12),CHR); dpost.position.set(-.44,.37,.24); g.add(dpost);
    const dhinge=new T.Mesh(GEO.sph,TRIM); dhinge.scale.setScalar(.04); dhinge.position.set(-.44,.75,.24); g.add(dhinge);
    RB(g,.38,.045,.24,.04,WHT,-.36,.72,.24);
    // Tepsinin arka bölümünde ayna ve presel, ön kenarında hortumlu el aletleri.
    const tray=new T.Group(); tray.position.set(-.36,.766,.197); g.add(tray);
    RB(tray,.32,.011,.125,.018,CHR,0,0,0);
    RB(tray,.29,.004,.098,.012,M("#75aaad",{roughness:.92}),0,.012,0);
    B(tray,.161,.009,.011,GRY,-.018,.017,-.023);
    const mirror=Cy(tray,.025,.008,CHR,.083,.017,-.023);
    Cy(tray,.021,.002,M("#c8e5ec",{metalness:.35,roughness:.18}),mirror.position.x,.025,-.023);
    for(const side of [-1,1]) {
      const jaw=B(tray,.17,.008,.008,CHR,-.014,.017,.024+side*.007);
      jaw.rotation.y=side*.078;
    }
    const nH=lv>=4?5:lv>=2?4:3; const hm=[HOSE,HOSE2,HOSE,HOSE2,HOSE];
    for(let k=0;k<nH;k++){ const x=-.5+k*.07; const hp=new T.Mesh(new T.CylinderGeometry(.013,.01,.14,8),k%2?WHT:GRY); hp.position.set(x,.83,.31); hp.rotation.x=-.25; g.add(hp);
      hose(g,new T.Vector3(x,.77,.34),new T.Vector3(x+.02,.74,.13),.26+k*.03,hm[k]); }
    // monitör kolu (orta ve üst seviyeler)
    if(mid){ const mp=new T.Mesh(new T.CylinderGeometry(.02,.02,.5,10),CHR); mp.position.set(-.48,1.0,-.28); g.add(mp);
      const mh=new T.Mesh(GEO.sph,TRIM); mh.scale.setScalar(.035); mh.position.set(-.48,1.25,-.28); g.add(mh);
      const sw=prem? .42 : .32, sh2=prem? .27 : .21;
      RB(g,.04,sh2,sw,.015,M("#263238",{roughness:.35}),-.48,1.15,-.28);
      const scr=new T.Mesh(new T.PlaneGeometry(sw*.88,sh2*.8),GLOW("#4fc3f7",night?1.1:.75)); scr.rotation.y=Math.PI/2; scr.position.set(-.457,1.15+sh2/2,-.28); g.add(scr); }
    // tükürük ünitesi (sağ)
    const cp=new T.Mesh(new T.CylinderGeometry(.05,.06,.5,12),WHT); cp.position.set(.4,.25,-.15); cp.castShadow=true; g.add(cp);
    const bowl=new T.Mesh(new T.SphereGeometry(.1,16,8,0,Math.PI*2,Math.PI/2,Math.PI/2),WHT); bowl.position.set(.4,.56,-.15); g.add(bowl);
    const water=new T.Mesh(new T.CircleGeometry(.075,16),M("#81d4fa",{roughness:.1,metalness:.1})); water.rotation.x=-Math.PI/2; water.position.set(.4,.55,-.15); g.add(water);
    const sp=new T.Mesh(new T.TorusGeometry(.05,.01,6,12,Math.PI),CHR); sp.position.set(.4,.6,-.2); sp.rotation.y=Math.PI/2; g.add(sp);
    const cup=new T.Mesh(new T.CylinderGeometry(.025,.02,.06,10),M("#e1f5fe",{roughness:.2})); cup.position.set(.47,.56,-.08); g.add(cup);
    // lamba: direk, iki eklemli kol, menteşeler, lamba başı
    const lp=new T.Mesh(new T.CylinderGeometry(.03,.035,1.45,12),CHR); lp.position.set(.42,.72,-.62); lp.castShadow=true; g.add(lp);
    const j1=new T.Vector3(.42,1.45,-.62), j2=new T.Vector3(.3,1.55,-.32), j3=new T.Vector3(.12,1.38,-.12);
    const seg=(a,b,r)=>{ const d=new T.Vector3().subVectors(b,a), L=d.length(); const m=new T.Mesh(new T.CylinderGeometry(r,r,L,10),CHR); m.position.copy(a).addScaledVector(d,.5); m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()); m.castShadow=true; g.add(m); };
    seg(j1,j2,.022); seg(j2,j3,.02);
    [j1,j2,j3].forEach(p=>{ const h=new T.Mesh(GEO.sph,TRIM); h.scale.setScalar(.038); h.position.copy(p); g.add(h); });
    const head=new T.Group(); head.position.copy(j3); head.position.y-=.07; head.rotation.x=.5; g.add(head);
    const hs=new T.Mesh(GEO.sph,WHT); hs.scale.set(.16,.06,.1); hs.castShadow=true; head.add(hs);
    const face=new T.Mesh(new T.CylinderGeometry(.12,.12,.01,12),GLOW("#fff4c2",night?1.2:.55)); face.scale.set(1,1,.62); face.position.y=-.05; head.add(face); head.userData.dyn=true; g.userData.lamp={head,face};
    if(surg){ const op=new T.Group(); op.position.set(0,1.75,0); g.add(op); const rod=new T.Mesh(new T.CylinderGeometry(.025,.025,.45,10),CHR); rod.position.y=.2; op.add(rod);
      [-1,1].forEach(s=>{ const dsh=new T.Mesh(new T.SphereGeometry(.2,20,8,0,Math.PI*2,0,Math.PI/2),WHT); dsh.position.set(s*.22,0,0); dsh.rotation.x=Math.PI; op.add(dsh);
        const dl=new T.Mesh(new T.CircleGeometry(.17,20),GLOW("#fffbe0",night?2:1.4)); dl.rotation.x=Math.PI/2; dl.position.set(s*.22,-.005,0); op.add(dl); }); }
    return g; }
  function counter(par,len,c){ const g=new T.Group(); par.add(g); B(g,len,.72,.48,"#eef2f3",0,0,0); B(g,len+.02,.04,.5,finish("aggregate",c||"#f5f4ef",1.35,.38),0,.72,0);
    B(g,len,.4,.3,"#f7f9fa",0,1.25,-.09); for(let i=-len/2+.25;i<len/2;i+=.5) B(g,.02,.5,.01,"#b0bec5",i+.23,.1,.245); return g; }
  /* önbellek: aynı şekil ve malzeme bir kez üretilir (performans) */
  const GKC=new Map(), BMCC=new Map();
  const GK=(k,fn)=>{ let g=GKC.get(k); if(!g){ g=fn(); GKC.set(k,g); } return g; };
  function haloGeo(rad){ const parts=[], mtx=new T.Matrix4(), q=new T.Quaternion(), one=new T.Vector3(1,1,1);
    const oc=new T.OctahedronGeometry(rad>.3?.065:.04); for(let k=0;k<6;k++){ const a=k/6*Math.PI*2; parts.push([oc,mtx.clone().compose(new T.Vector3(Math.cos(a)*rad*.8,0,Math.sin(a)*rad*.8),q,one)]); }
    const tr=new T.TorusGeometry(rad*.8,.012,5,28); parts.push([tr,new T.Matrix4().makeRotationX(Math.PI/2)]);
    let n=0; const gs=parts.map(([g,m])=>{ const c=(g.index?g.toNonIndexed():g.clone()); c.applyMatrix4(m); n+=c.attributes.position.count; return c; });
    const pos=new Float32Array(n*3), nor=new Float32Array(n*3); let o=0; gs.forEach(c=>{ pos.set(c.attributes.position.array,o*3); nor.set(c.attributes.normal.array,o*3); o+=c.attributes.position.count; c.dispose(); });
    const G2=new T.BufferGeometry(); G2.setAttribute("position",new T.BufferAttribute(pos,3)); G2.setAttribute("normal",new T.BufferAttribute(nor,3)); G2.computeBoundingSphere(); return G2; }
  const BMC=o=>{ const k=JSON.stringify(o); let m=BMCC.get(k); if(!m){ m=new T.MeshBasicMaterial(o); BMCC.set(k,m); } return m; };  /* ---------- ✨ SEVİYE EFEKTLERİ (2 mavi · 3 mor · 4 altın · 5 efsane) ---------- */
  const LVFXL=[], LVCOL={2:"#42a5f5",3:"#ab47bc",4:"#ffc107",5:"#ff4081"};
  const JUSTUP=(ISO_STATE.justUp && Date.now()-ISO_STATE.justUp.at<9000)? ISO_STATE.justUp : null;
  const eqTrim=lv=> lv>=4? M("#e0b84a",{metalness:ENV?.9:.5,roughness:ENV?.22:.3}) : M("#dfe6ea",{metalness:ENV?.85:.35,roughness:ENV?.2:.3});
  /* ---------- ✨ SEVİYE GÖRÜNÜMÜ: ekipmanın kendisi değişir (gövde, renk, malzeme, altın detay, boyut) ---------- */
  const LVBODY={1:["#d5d9dc",{roughness:.85}],2:["#f2f4f5",{roughness:.45}],3:["#f8fafb",{roughness:.22,metalness:.06}],4:["#f7eed8",{roughness:.2,metalness:.14}],5:["#2b3038",{roughness:.22,metalness:.35}]};
  const LVHSL={};
  function lvSkin(g,lv,id,chair){ if(!g) return; lv=Math.max(1,Math.min(5,lv||1)); const bc=LVBODY[lv];
    g.traverse(o=>{ if(!o.isMesh) return; const m=o.material; if(!m||!m.color||m.map||m.transparent||m.isMeshBasicMaterial||(m.metalness||0)>=.3) return; if(m.emissive && m.emissive.getHex()!==0) return;
      m.color.getHSL(LVHSL);
      if(LVHSL.l>.8 && LVHSL.s<.3){ o.material=M(bc[0],bc[1]); return; }
      if(LVHSL.s>.3 && LVHSL.l>.25){ const c=new T.Color(); if(lv===1) c.setHSL(LVHSL.h,LVHSL.s*.35,Math.min(.82,LVHSL.l+.06)); else if(lv>=5) c.setHSL(LVHSL.h,Math.min(1,LVHSL.s*1.05),LVHSL.l*.78); else c.setHSL(LVHSL.h,LVHSL.s,LVHSL.l);
        o.material=M("#"+c.getHexString(),{roughness:lv>=3?.28:.55,metalness:lv>=5?.15:.04}); } });
    if(chair) return;
    if(lv>=4){ const p=g.parent; if(p) p.remove(g); g.updateMatrixWorld(true); const bb=new T.Box3().setFromObject(g); if(p) p.add(g);
      if(isFinite(bb.min.x) && bb.max.x-bb.min.x<3){ const GD=eqTrim(5), w=bb.max.x-bb.min.x, d=bb.max.z-bb.min.z, cx=(bb.max.x+bb.min.x)/2, cz=(bb.max.z+bb.min.z)/2, y=bb.min.y+.004, th=.014, hb=lv>=5?.03:.02;
        B(g,w+.012,hb,th,GD,cx,y,bb.max.z); B(g,w+.012,hb,th,GD,cx,y,bb.min.z); B(g,th,hb,d,GD,bb.min.x,y,cz); B(g,th,hb,d,GD,bb.max.x,y,cz);
        if(lv>=5) B(g,Math.min(w*.5,.3),.016,th,GD,cx,bb.max.y-.03,bb.max.z+.002); } }
    g.scale.multiplyScalar(.95+.025*lv); }
  function lvFx(){ }
  function lvFxSmall(){ }
  /* ---------- 🔧 EKİPMAN MODELLERİ ---------- */
  const RBc=(p,w,hh,d,r,m,x,y,z)=>{ if(Math.max(w,d)<.14||hh<.02) return B(p,w,hh,d,m,x,y,z); const bev=Math.min(r*.8,hh*.45), q=v=>Math.max(.012,Math.round(v*50)/50); return RB(p,q(w-1.8*bev),q(hh),q(d-1.8*bev),Math.max(.01,Math.round(r*100)/100),m,x,y,z); };
  const EQW=()=>M("#f4f6f7",{roughness:.35}), EQD=()=>M("#263238",{roughness:.35});
  function eqScr(par,w,hh,x,y,z,c,lv,ry){ const g=new T.Group(); g.position.set(x,y,z+.004); if(ry) g.rotation.y=ry; par.add(g);
    const k=(lv>=3?1.35:1)*(night?1.3:1);
    g.add(new T.Mesh(GK("Plane|"+[w,hh].join(),()=>new T.PlaneGeometry(w,hh)),M("#0f2530",{roughness:.25,metalness:.2})));
    const a=new T.Mesh(GK("Plane|"+[w*.4,hh*.58].join(),()=>new T.PlaneGeometry(w*.4,hh*.58)),GLOW(c,.85*k)); a.position.set(-w*.25,hh*.08,.001); g.add(a);
    for(let i=0;i<3;i++){ const b=new T.Mesh(new T.PlaneGeometry(w*.36*(1-i*.22),hh*.09),GLOW(i?"#e0f7fa":c,i?.45*k:1.05*k)); b.position.set(w*.2-w*.04*i,hh*(.24-i*.2),.001); g.add(b); }
    const ft=new T.Mesh(GK("Plane|"+[w*.9,hh*.1].join(),()=>new T.PlaneGeometry(w*.9,hh*.1)),GLOW(lv>=4?"#ffd54f":c,.75*k)); ft.position.set(0,-hh*.38,.001); g.add(ft);
    return g; }
  function devMotor(g,c,lv){ const T1=eqTrim(lv);
    RBc(g,.34,.11,.26,.04,M(c||"#e3f2fd",{roughness:.4}),0,0,0); RBc(g,.35,.025,.27,.01,M(shade(c||"#b3e5fc",-.3),{roughness:.4}),0,.03,0);
    const pn=new T.Group(); pn.position.set(0,.12,.05); pn.rotation.x=-.55; g.add(pn); RBc(pn,.26,.1,.025,.012,EQD(),0,0,0); eqScr(pn,.22,.075,0,.05,.014,"#4fc3f7",lv);
    [-.11,.11].forEach(x=>Sp(g,.022,T1,x,.06,.13));
    Cy(g,.022,.17,T1,.19,0,-.06); Cy(g,.013,.12,M("#eceff1",{metalness:.5,roughness:.25}),.19,.17,-.06);
    hose(g,new T.Vector3(.16,.05,.1),new T.Vector3(.19,.17,-.06),.07,M("#90a4ae",{roughness:.6}));
    if(lv>=4) B(g,.34,.008,.005,GLOW("#ffd54f",1.5),0,.03,.131); }
  function devScaler(g,c,lv){ const T1=eqTrim(lv);
    RBc(g,.3,.14,.24,.05,M(c||"#e3f2fd",{roughness:.4}),0,0,0); RBc(g,.31,.025,.25,.01,M(shade(c||"#e3f2fd",-.3)),0,.03,0); RBc(g,.26,.02,.2,.02,EQW(),0,.14,0);
    eqScr(g,.12,.05,-.05,.09,.121,"#80deea",lv); Sp(g,.022,T1,.08,.08,.122);
    const bt=new T.Mesh(new T.LatheGeometry([[0,0],[.05,0],[.055,.12],[.035,.16],[.015,.18],[.015,.2]].map(p=>new T.Vector2(p[0],p[1])),14),M("#81d4fa",{transparent:true,opacity:.7,roughness:.1})); bt.position.set(-.08,.16,-.05); g.add(bt);
    Cy(g,.016,.14,T1,.12,.16,-.05); hose(g,new T.Vector3(.12,.16,.1),new T.Vector3(.12,.3,-.05),.06,M("#cfd8dc")); }
  function devLaser(g,c,lv){ RBc(g,.26,.46,.24,.05,M(c||"#ede7f6",{roughness:.35}),0,0,0); RBc(g,.27,.05,.25,.02,M(shade(c||"#ede7f6",-.3)),0,.02,0); B(g,.012,.3,.012,GLOW("#e040fb",1.2),-.11,.08,.125); RBc(g,.27,.03,.25,.02,eqTrim(lv),0,.46,0);
    const pn=new T.Group(); pn.position.set(0,.34,.12); pn.rotation.x=-.35; g.add(pn); RBc(pn,.2,.13,.02,.01,EQD(),0,0,0); eqScr(pn,.17,.1,0,.065,.012,"#ce93d8",lv);
    Sp(g,.03,GLOW("#ff1744",1.4),.08,.2,.122);
    hose(g,new T.Vector3(.08,.48,-.05),new T.Vector3(.3,.5,.12),-.25,M("#455a64"));
    Cy(g,.014,.12,M("#eceff1",{metalness:.6,roughness:.2}),.3,.42,.12); Sp(g,.02,GLOW("#e040fb",2.4),.3,.42,.12); }
  function devPen(g,c,lv){ RBc(g,.28,.07,.2,.035,M(c||"#ffe0b2",{roughness:.4}),0,0,0); RBc(g,.29,.015,.21,.01,M(shade(c||"#ffccbc",-.3)),0,.02,0); RBc(g,.28,.012,.2,.01,M(c||"#ffccbc"),0,.07,0); eqScr(g,.1,.04,-.06,.035,.101,"#ffab40",lv);
    [.04,.1].forEach((x,i)=>{ Cy(g,.025,.05,eqTrim(lv),x,.08,-.03); const p=new T.Group(); p.position.set(x,.1,-.03); p.rotation.z=-.35-i*.1; g.add(p); Cy(p,.013,.2,i?"#eceff1":"#90a4ae",0,0,0); Sp(p,.013,GLOW(i?"#ff6e40":"#ffd180",2),0,.2,0); });
    hose(g,new T.Vector3(.04,.05,-.1),new T.Vector3(.14,.05,-.1),.04,M("#cfd8dc")); }
  function devApex(g,c,lv){ RBc(g,.2,.05,.15,.03,M(shade(c||"#e3f2fd",-.25),{roughness:.4}),0,0,0); const pn=new T.Group(); pn.position.set(0,.05,-.02); pn.rotation.x=-.3; g.add(pn); RBc(pn,.18,.13,.03,.02,M(c||"#e3f2fd"),0,0,0); eqScr(pn,.14,.09,0,.068,.016,"#69f0ae",lv);
    ["#69f0ae","#b2ff59","#ffff00","#ffab40","#ff5252"].forEach((cc,k)=>B(pn,.018,.012+k*.008,.002,GLOW(cc,1.5),-.044+k*.022,.04,.019));
    hose(g,new T.Vector3(.09,.02,0),new T.Vector3(.18,.01,.1),.03,M("#37474f")); Sp(g,.016,eqTrim(lv),.18,.015,.1); }
  function devScanner(g,c,lv){ RBc(g,.3,.02,.2,.01,M("#eceff1"),0,0,0); const mon=new T.Group(); mon.position.set(-.03,.02,-.05); mon.rotation.x=-.12; g.add(mon); RBc(mon,.3,.2,.015,.01,EQD(),0,.02,0); eqScr(mon,.27,.17,0,.12,.009,"#a5d6a7",lv);
    Cy(g,.03,.05,eqTrim(lv),.15,.02,.06); const w=new T.Group(); w.position.set(.15,.07,.06); w.rotation.z=.25; g.add(w); RBc(w,.035,.18,.035,.015,M(c||"#e8f5e9"),0,0,0); Sp(w,.012,GLOW("#69f0ae",1.6),0,.18,.015); }
  function devVacuum(g,c,lv){ RBc(g,.34,.1,.28,.04,M(c||"#e3f2fd"),0,0,0); RBc(g,.35,.02,.29,.01,M(shade(c||"#e3f2fd",-.3)),0,.02,0); B(g,.24,.01,.2,"#90a4ae",0,.1,0); [-.15,.15].forEach(x=>Cy(g,.012,.3,eqTrim(lv),x,.1,-.1));
    const hd=new T.Mesh(GK("Sphere|"+[.15,16,8,0,Math.PI*2,0,Math.PI/2].join(),()=>new T.SphereGeometry(.15,16,8,0,Math.PI*2,0,Math.PI/2)),EQW()); hd.position.set(0,.36,0); hd.scale.y=.5; g.add(hd);
    const el=new T.Mesh(GK("Circle|"+[.12,20].join(),()=>new T.CircleGeometry(.12,20)),GLOW("#ff7043",night?2:1.3)); el.rotation.x=Math.PI/2; el.position.set(0,.355,0); g.add(el);
    eqScr(g,.1,.04,-.08,.05,.141,"#ffab40",lv); }
  function devPC(g,c,lv){ Cy(g,.07,.01,M("#cfd8dc"),0,0,-.04); Cy(g,.012,.14,M("#cfd8dc"),0,0,-.04); RBc(g,.4,.25,.02,.012,EQD(),0,.12,-.04); eqScr(g,.37,.22,0,.245,-.029,"#90caf9",lv);
    RBc(g,.3,.012,.1,.01,EQW(),0,0,.1); RBc(g,.05,.012,.07,.02,EQW(),.22,0,.1); }
  const EQPAL={motor:"#4db6ac",scaler:"#ffb74d",laser:"#9575cd",pen:"#ff8a65",apex:"#64b5f6",scanner:"#81c784",vacuum:"#90a4ae",pc:"#90a4ae"};
  function eqModel(par,id,c,lv){ const g=new T.Group(); par.add(g); const k=(EQ_KIND[id])||"motor"; c=EQPAL[k]||c;
    ({motor:devMotor,scaler:devScaler,laser:devLaser,pen:devPen,apex:devApex,scanner:devScanner,vacuum:devVacuum,pc:devPC}[k]||devMotor)(g,c,lv||1); lvSkin(g,lv||1); return g; }
  function instrTray(par,cols,lv){ const g=new T.Group(); par.add(g); RBc(g,.5,.018,.3,.02,eqTrim(lv),0,0,0); RBc(g,.46,.006,.26,.015,M("#80cbc4",{roughness:.9}),0,.018,0);
    const n=Math.min(7,3+cols.length*2); for(let k=0;k<n;k++){ const x=-.19+k*(.38/(n-1)); const col=cols[k%cols.length]||"#90a4ae";
      const sh=Cy(g,.009,.17,M(col,{roughness:.5}),x,0,0); sh.rotation.x=Math.PI/2; sh.position.set(x,.034,.03);
      const tp=Cy(g,.004,.07,M("#eceff1",{metalness:.8,roughness:.2}),x,0,0); tp.rotation.x=Math.PI/2; tp.position.set(x,.034,-.085); }
    cols.slice(0,3).forEach((col,i)=>RBc(g,.13,.045,.1,.015,M(col,{roughness:.45}),.33,i*.048,0)); lvSkin(g,lv); return g; }
  function devCart(par,list,lv){ const g=new T.Group(); par.add(g); const T1=eqTrim(lv);
    [[-.25,-.2],[.25,-.2],[-.25,.2],[.25,.2]].forEach(([x,z])=>{ Cy(g,.014,.7,T1,x,.06,z); Sp(g,.04,EQD(),x,.04,z); });
    RBc(g,.62,.03,.5,.02,M("#eceff1"),0,.25,0); RBc(g,.64,.04,.52,.02,M("#f5f7f8",{roughness:.3}),0,.72,0); RBc(g,.6,.008,.48,.01,M("#80cbc4"),0,.76,0);
    list.forEach((d,i)=>{ const o=new T.Group(); o.position.set(list.length>1? (i?.16:-.16):0,.768,0); g.add(o); if(list.length>1) o.scale.setScalar(.85); eqModel(o,d.id,d.col,d.lv); });
    return g; }
  function autoclave(par,lv){ lv=lv||1; const g=new T.Group(); par.add(g); const T1=eqTrim(lv);
    RBc(g,.88,.42,.6,.04,finish("oak","#f6dec1",1.2,.5),0,0,0); B(g,.84,.012,.01,"#b0bec5",0,.2,.302);
    RBc(g,.8,.5,.56,.08,M("#f5f7f8",{roughness:.3}),0,.42,0);
    const dr=new T.Group(); dr.position.set(-.12,.67,.285); g.add(dr); dr.add(new T.Mesh(GK("Torus|"+[.17,.025,10,28].join(),()=>new T.TorusGeometry(.17,.025,10,28)),T1));
    const gl=new T.Mesh(GK("Circle|"+[.15,28].join(),()=>new T.CircleGeometry(.15,28)),M("#37474f",{roughness:.15,metalness:.4})); gl.position.z=.005; dr.add(gl);
    const tr=new T.Mesh(GK("Circle|"+[.1,20].join(),()=>new T.CircleGeometry(.1,20)),GLOW("#ffcc80",lv>=3?1:.55)); tr.position.z=.009; tr.scale.y=.4; dr.add(tr);
    RBc(g,.24,.36,.02,.02,EQD(),.24,.48,.27); eqScr(g,.18,.09,.24,.74,.282,"#a5d6a7",lv);
    [.18,.24,.3].forEach((x,i)=>Sp(g,.018,i===0?GLOW("#66bb6a",1.4):M("#eceff1"),x,.6,.285));
    const tank=new T.Mesh(GK("Cylinder|"+[.06,.06,.22,14].join(),()=>new T.CylinderGeometry(.06,.06,.22,14)),M("#81d4fa",{transparent:true,opacity:.55,roughness:.1})); tank.position.set(.3,1.03,-.15); g.add(tank);
    return g; }
  function xrayUnit(par,lv){ lv=lv||1; const g=new T.Group(); par.add(g); const T1=eqTrim(lv), W1=M("#f5f7f8",{roughness:.35});
    Cy(g,.26,.04,T1,0,0,0); Cy(g,.05,1.5,W1,0,.04,0); Sp(g,.065,T1,0,1.56,0);
    const arm=new T.Group(); arm.position.set(0,1.53,0); arm.rotation.y=-.5; g.add(arm); RBc(arm,.62,.07,.09,.03,W1,.3,-.035,0); Sp(arm,.05,T1,.62,0,0);
    const head=new T.Group(); head.position.set(.62,-.06,0); arm.add(head); RBc(head,.2,.16,.26,.06,W1,0,-.12,0);
    const cone=new T.Mesh(GK("Cylinder|"+[.05,.07,.2,16].join(),()=>new T.CylinderGeometry(.05,.07,.2,16)),M("#fdd835",{roughness:.4})); cone.rotation.x=Math.PI/2; cone.position.set(0,-.05,.2); head.add(cone);
    RBc(g,.2,.3,.06,.03,W1,-.3,.95,.05); eqScr(g,.15,.12,-.3,1.14,.081,"#90caf9",lv); Sp(g,.03,GLOW("#ffb300",1.6),-.3,1.02,.085);
    return g; }
  function cbct(par,lv){ lv=lv||1; const g=new T.Group(); par.add(g); const W1=M("#f5f7f8",{roughness:.3}), T1=eqTrim(lv);
    RBc(g,.9,.08,.9,.05,M("#90a4ae"),0,0,0); RBc(g,.34,1.55,.3,.08,W1,-.22,.08,-.25);
    const ring=new T.Mesh(GK("Torus|"+[.36,.07,12,40].join(),()=>new T.TorusGeometry(.36,.07,12,40)),W1); ring.rotation.x=Math.PI/2; ring.position.set(.05,1.22,0); ring.castShadow=true; g.add(ring);
    const inner=new T.Mesh(GK("Torus|"+[.36,.022,6,40].join(),()=>new T.TorusGeometry(.36,.022,6,40)),GLOW("#4fc3f7",lv>=3?1.5:.8)); inner.rotation.x=Math.PI/2; inner.position.set(.05,1.14,0); g.add(inner);
    Cy(g,.02,.75,T1,.05,.08,.18); RBc(g,.14,.04,.08,.02,W1,.05,.83,.18);
    const pn=new T.Group(); pn.position.set(.35,.95,.38); pn.rotation.y=-.5; g.add(pn); RBc(pn,.32,.22,.03,.02,EQD(),0,0,0); eqScr(pn,.28,.18,0,.11,.017,"#90caf9",lv);
    return g; }
  function furnaceM(par,lv){ const g=new T.Group(); par.add(g); RBc(g,.7,.72,.5,.04,finish("oak","#f6dec1",1.2,.5),0,0,0); RBc(g,.72,.04,.52,.02,terrMat(.72,.52),0,.72,0);
    RBc(g,.42,.22,.38,.05,M("#eceff1",{roughness:.35}),0,.76,0);
    const mf=new T.Mesh(GK("Cylinder|"+[.15,.17,.24,20].join(),()=>new T.CylinderGeometry(.15,.17,.24,20)),M("#f5f7f8",{roughness:.3})); mf.position.set(0,1.1,0); mf.castShadow=true; g.add(mf);
    const dm=new T.Mesh(GK("Sphere|"+[.15,20,10,0,Math.PI*2,0,Math.PI/2].join(),()=>new T.SphereGeometry(.15,20,10,0,Math.PI*2,0,Math.PI/2)),M("#f5f7f8",{roughness:.3})); dm.position.set(0,1.22,0); g.add(dm); Sp(g,.03,eqTrim(lv),0,1.37,0);
    const wn=new T.Mesh(GK("Circle|"+[.06,16].join(),()=>new T.CircleGeometry(.06,16)),GLOW("#ff6e40",night?2.4:1.7)); wn.position.set(0,1.1,.162); g.add(wn);
    RBc(g,.2,.1,.02,.01,EQD(),0,.82,.19); eqScr(g,.16,.06,0,.87,.201,"#ffab40",lv); return g; }
  function millingM(par,lv){ const g=new T.Group(); par.add(g); RBc(g,.66,.95,.56,.06,M("#eceff1",{roughness:.3}),0,0,0); RBc(g,.67,.05,.57,.03,eqTrim(lv),0,.95,0);
    B(g,.5,.46,.008,EQD(),0,.38,.281); const pk=Cy(g,.11,.04,"#fafafa",0,0,0); pk.rotation.x=Math.PI/2; pk.position.set(0,.58,.305); Cy(g,.022,.16,eqTrim(lv),.13,.6,.3);
    B(g,.5,.46,.008,M("#b3e5fc",{transparent:true,opacity:.3,roughness:.05,metalness:.2}),0,.38,.33);
    B(g,.12,.05,.01,GLOW(lv>=3?"#69f0ae":"#4fc3f7",1.4),-.2,.87,.285); eqScr(g,.14,.08,.18,.88,.287,"#90caf9",lv); return g; }
  function printerM(par,lv){ const g=new T.Group(); par.add(g); RBc(g,.6,.7,.5,.04,finish("oak","#f6dec1",1.2,.5),0,0,0); RBc(g,.62,.04,.52,.02,terrMat(.62,.52),0,.7,0);
    RBc(g,.34,.12,.3,.03,M("#eceff1",{roughness:.35}),0,.74,0); const cov=new T.Mesh(rbox(.3,.34,.26,.04),M("#ff9800",{transparent:true,opacity:.5,roughness:.1})); cov.position.set(0,.86,0); g.add(cov);
    B(g,.18,.01,.14,"#b0bec5",0,1.05,0); Cy(g,.012,.3,eqTrim(lv),.1,.86,-.08); eqScr(g,.1,.05,-.08,.8,.151,"#ffab40",lv); return g; }
  function microscopeM(par,lv){ const g=new T.Group(); par.add(g); const W1=M("#f5f7f8",{roughness:.3}), T1=eqTrim(lv);
    for(let k=0;k<5;k++){ const a=k/5*Math.PI*2; const lg=B(g,.04,.03,.28,W1,Math.cos(a)*.14,0,Math.sin(a)*.14); lg.rotation.y=-a+Math.PI/2; Sp(g,.03,EQD(),Math.cos(a)*.27,.03,Math.sin(a)*.27); }
    Cy(g,.06,1.3,W1,0,.03,0); Sp(g,.07,T1,0,1.36,0);
    const a1=new T.Group(); a1.position.set(0,1.36,0); a1.rotation.y=.6; g.add(a1); RBc(a1,.5,.06,.08,.03,W1,.25,-.03,0); Sp(a1,.05,T1,.5,0,0);
    const hd=new T.Group(); hd.position.set(.5,-.05,0); a1.add(hd); RBc(hd,.14,.18,.16,.04,W1,0,-.2,0);
    [-.03,.03].forEach(x=>{ const e=Cy(hd,.018,.12,EQD(),x,0,0); e.rotation.x=-.8; e.position.set(x,-.04,.08); });
    Cy(hd,.03,.1,T1,0,-.3,0); Sp(hd,.022,GLOW("#fff9c4",1.8),0,-.3,0); return g; }
  function benchM(par,col,lv,kind){ const g=new T.Group(); par.add(g); RBc(g,.92,.72,.55,.04,M("#eceff1",{roughness:.4}),0,0,0); RBc(g,.95,.05,.58,.02,finish("oak",col||"#c9b37e",1.2,.5),0,.72,0);
    for(const x of [-.3,0,.3]) B(g,.24,.006,.01,"#b0bec5",x,.55,.276);
    if(kind==="articulator"){ const f=new T.Group(); f.position.set(-.1,.77,0); g.add(f); [-.08,.08].forEach(x=>Cy(f,.012,.22,eqTrim(lv),x,0,-.06)); RBc(f,.22,.03,.16,.015,eqTrim(lv),0,.22,0); RBc(f,.22,.03,.16,.015,eqTrim(lv),0,0,0); RBc(f,.16,.04,.1,.03,M("#f8bbd0"),0,.03,.02); RBc(f,.16,.04,.1,.03,M("#fff3e0"),0,.17,.02); Sp(g,.05,GLOW("#fff9c4",1.1),.28,1.15,-.1); Cy(g,.01,.38,eqTrim(lv),.3,.77,-.18); }
    else if(kind==="wax"){ Cy(g,.07,.08,"#8d6e63",-.2,.77,0); Cy(g,.06,.01,GLOW("#ffab91",.9),-.2,.85,0); for(let k=0;k<4;k++) Cy(g,.006,.14,"#90a4ae",.08+k*.03,.77,.12); Sp(g,.05,"#ff8a65",.25,.82,-.1); RBc(g,.16,.06,.1,.02,M("#fff3e0"),.05,.77,-.1); }
    else { RBc(g,.3,.12,.22,.03,M("#eceff1"),-.15,.77,0); Cy(g,.01,.38,eqTrim(lv),.3,.77,-.18); Sp(g,.05,GLOW("#fff9c4",1.2),.27,1.15,-.1); RBc(g,.16,.06,.1,.02,M("#fff3e0"),.12,.77,.08); RBc(g,.12,.05,.08,.02,M("#f8bbd0"),.12,.83,.08); }
    return g; }
  function cabinetM(par,lv){ const g=new T.Group(); par.add(g); RBc(g,.9,.8,.44,.03,M("#f5f7f8",{roughness:.35}),0,0,-.22); for(let k=0;k<3;k++){ B(g,.86,.006,.01,"#b0bec5",0,.25+k*.25,.001); B(g,.14,.02,.02,eqTrim(lv),0,.14+k*.25,.01); }
    RBc(g,.9,.7,.36,.03,M("#f5f7f8",{roughness:.35}),0,1.0,-.26); B(g,.84,.62,.01,GLASS,0,1.04,-.07);
    for(let k=0;k<2;k++) for(let i=0;i<4;i++) RBc(g,.16,.08,.12,.02,M(["#c0392b","#2e86c1","#27ae60","#f39c12"][i]),-.3+i*.2,1.08+k*.3,-.15); return g; }
  function academyM(par,lv){ const g=new T.Group(); par.add(g); RBc(g,.9,.76,.5,.04,finish("oak","#f6dec1",1.2,.5),0,0,0); RBc(g,.92,.04,.52,.02,terrMat(.92,.52),0,.76,0);
    const bd=new T.Group(); bd.position.set(0,.8,-.18); g.add(bd); Cy(bd,.012,.3,eqTrim(lv),0,0,0); RBc(bd,.8,.5,.03,.02,EQD(),0,.3,0); eqScr(bd,.74,.44,0,.55,.017,"#80cbc4",lv);
    [["#7b3f2a",0],["#2f5d50",.03],["#c9a24a",.06]].forEach(([c2,y])=>RBc(g,.22,.03,.16,.01,M(c2),.28,.8+y,.1)); Sp(g,.06,"#ffffff",-.25,.9,.1); return g; }
  /* ---------- 🌳 AĞAÇ, LAMBA, BANK (sokak + dekor) ---------- */
  const ICO1=new T.IcosahedronGeometry(1,1);
  const LEAFM=c=>M(c,{roughness:.85,flatShading:true});
  /* --- dekorlar (yeniden tasarım) --- */
  const DCW=()=>finish("oak","#e2b37d",1.4,.6), DCW2=()=>M("#8d5a2b",{roughness:.7}), DIRON=()=>M("#2f3b40",{roughness:.45,metalness:.4}), DSTONE=()=>M("#cfd2cd",{roughness:.85}), DWATER=()=>M("#4fc3f7",{transparent:true,opacity:.78,roughness:.05,metalness:.2});
  const dPot=(g,s)=>{ const p=new T.Mesh(new T.LatheGeometry([[0,0],[.12,0],[.15,.03],[.17,.24],[.19,.27],[.18,.29]].map(q=>new T.Vector2(q[0]*s,q[1]*s)),18),CERAM()); p.castShadow=true; p.receiveShadow=true; g.add(p); Cy(g,.165*s,.01,"#5d4037",0,.27*s,0); return .28*s; };
  const dFlower=(g,x,y,z,c,hh)=>{ Cy(g,.006,hh,"#558b2f",x,y,z); const b=Sp(g,.042,M(c,{roughness:.5}),x,y+hh+.02,z); b.scale.y*=.8; Sp(g,.016,"#fff59d",x,y+hh+.05,z); const lf=Sp(g,.03,"#7cb342",x+.02,y+hh*.45,z); lf.scale.multiply(new T.Vector3(1.2,.3,.6)); };
  const BOOKC=["#c62828","#1565c0","#2e7d32","#f9a825","#6a1b9a","#ef6c00","#00838f"];
  /* ✨ K36 yeni dekor modelleri: kilim, taş yol, dev diş, yunuslu çeşme, ağız maketi, dev fırça, oyun köşesi */
  const DX={};
  const kilimTex=()=>{ if(DX.kilim) return DX.kilim; const S=CANV(256,256), x=S.ctx; S.tx.generateMipmaps=true; S.tx.minFilter=T.LinearMipmapLinearFilter; S.tx.anisotropy=4;
    const R="#a8322d", N="#1f3a5f", CR="#f3e3c3", O="#e08a2c", G2="#2f6b4f";
    x.fillStyle=N; x.fillRect(0,0,256,256); x.fillStyle=CR; x.fillRect(10,10,236,236); x.fillStyle=R; x.fillRect(14,14,228,228);
    // kenar şeridi: küçük baklavalar
    x.fillStyle=N; x.fillRect(14,14,228,22); x.fillRect(14,220,228,22); x.fillRect(14,14,22,228); x.fillRect(220,14,22,228);
    const dia=(cx,cy,w,h,c)=>{ x.fillStyle=c; x.beginPath(); x.moveTo(cx,cy-h); x.lineTo(cx+w,cy); x.lineTo(cx,cy+h); x.lineTo(cx-w,cy); x.closePath(); x.fill(); };
    for(let k=0;k<11;k++){ const p=25+k*20.6; [[p,25],[p,231],[25,p],[231,p]].forEach(([a,b],i)=>dia(a,b,7,7,(k+i)%2?O:CR)); }
    x.fillStyle=CR; x.fillRect(38,38,180,3); x.fillRect(38,215,180,3); x.fillRect(38,38,3,180); x.fillRect(215,38,3,180);
    // orta madalyon: kancalı baklava
    dia(128,128,74,86,N); dia(128,128,64,76,CR); dia(128,128,54,64,O); dia(128,128,42,50,R); dia(128,128,28,34,CR); dia(128,128,16,20,N); dia(128,128,7,9,O);
    [[-1,0],[1,0]].forEach(([s])=>{ dia(128+s*70,128,9,9,CR); dia(128+s*70,128,4,4,N); });
    [[128,46],[128,210]].forEach(([a,b])=>{ dia(a,b,10,10,CR); dia(a,b,5,5,N); });
    // köşe motifleri
    [[64,64],[192,64],[64,192],[192,192]].forEach(([a,b])=>{ dia(a,b,15,15,G2); dia(a,b,9,9,CR); dia(a,b,4,4,R); });
    // dokuma dokusu
    x.globalAlpha=.08; for(let y=0;y<256;y+=2){ x.fillStyle=y%4?"#000":"#fff"; x.fillRect(0,y,256,1); } x.globalAlpha=1;
    S.tx.needsUpdate=true; DX.kilim=new T.MeshStandardMaterial({map:S.tx,roughness:1,metalness:0}); return DX.kilim; };
  function kilim(par,w,d){ w=w||.92; d=d||.92; const g=new T.Group(); par.add(g);
    B(g,w,.012,d,M("#1f3a5f",{roughness:1}),0,0,0).castShadow=false;
    const m=new T.Mesh(GK("Plane|kilim|"+w+"|"+d,()=>new T.PlaneGeometry(w-.006,d-.006)),kilimTex()); m.rotation.x=-Math.PI/2; m.position.y=.0125; m.receiveShadow=true; g.add(m);
    const FR=M("#efe2c6",{roughness:1}); [-1,1].forEach(s=>{ for(let k=0;k<12;k++){ const t=B(g,.016,.006,.07,FR,-w/2+.04+k*(w-.08)/11,0,s*(d/2+.03)); t.castShadow=false; } });
    return g; }
  const stoneGeo=v=>GK("Stone|"+v,()=>{ const g=new T.CylinderGeometry(1,1,1,10,1); const P=g.attributes.position; const rnd=k=>{ const s=Math.sin((k+1)*12.9898+v*78.233)*43758.5453; return s-Math.floor(s); };
      for(let i=0;i<P.count;i++){ const x=P.getX(i), z=P.getZ(i), y=P.getY(i); if(Math.hypot(x,z)<.01) continue; const a=Math.atan2(z,x), k=Math.round((a+Math.PI)/(Math.PI*2)*10)%10; const f=.78+rnd(k)*.3, tb=y>0? .9 : 1; P.setXYZ(i,Math.cos(a)*f*tb,y,Math.sin(a)*f*tb); }
      g.computeVertexNormals(); return g; });
  function stonePath(g){ const C=["#8f877b","#7f776c","#9c9384","#746d64","#a39886"];
    B(g,.94,.012,.94,M("#b9a47c",{roughness:1}),0,0,0).castShadow=false;
    [[-.22,-.2,.21,.2],[.21,-.23,.19,1.1],[-.2,.21,.2,2.3],[.22,.2,.2,.6],[0,0,.13,1.7],[-.02,-.41,.08,.4],[.42,.0,.07,2.8],[-.42,.02,.07,1.3],[.02,.42,.08,3.1]].forEach(([px,pz,r,ro],i)=>{
      const s=new T.Mesh(stoneGeo(i%4),M(C[i%5],{roughness:.92,flatShading:true})); s.scale.set(r,.045,r*(.85+(i%3)*.08)); s.rotation.y=ro; s.position.set(px,.026,pz); s.castShadow=false; s.receiveShadow=true; g.add(s); });
    const GR=LEAFM("#5d9c45"); [[-.02,-.2],[.0,.22],[-.23,.0],[.24,-.01],[.36,.33],[-.36,-.35]].forEach(([px,pz],i)=>{ for(let k=0;k<3;k++){ const bl=new T.Mesh(GEO.cone,GR); bl.scale.set(.018,.07+k*.012,.018); bl.position.set(px+(k-1)*.025,.045,pz+(k%2)*.02); bl.rotation.z=(k-1)*.35; bl.castShadow=false; g.add(bl); } });
    return g; }
  function toothMascot(par,s){ const th=new T.Group(); th.scale.setScalar(s||1); par.add(th); const EN=M("#fbfaf4",{roughness:.2,metalness:.02});
    const cr=new T.Mesh(GK("RB|crown2",()=>rbox(.6,.4,.5,.17)),EN); cr.position.y=.8; cr.castShadow=true; th.add(cr);
    const nk=new T.Mesh(GK("Cyl|tneck",()=>new T.CylinderGeometry(.27,.22,.14,20)),EN); nk.scale.z=.82; nk.position.y=.56; th.add(nk);
    [[-.14,.12],[.14,.12],[-.14,-.12],[.14,-.12]].forEach(([px,pz])=>{ const cu=new T.Mesh(GEO.sph,EN); cu.scale.set(.16,.1,.15); cu.position.set(px,.99,pz); cu.castShadow=true; th.add(cu); });
    [-1,1].forEach(sd=>{ const rt=new T.Mesh(GK("Root2",()=>new T.CylinderGeometry(.15,.075,.46,16)),EN); rt.scale.z=.85; rt.position.set(sd*.13,.3,0); rt.rotation.z=sd*.16; rt.castShadow=true; th.add(rt);
      const tp=new T.Mesh(GEO.sph,EN); tp.scale.set(.075,.06,.065); tp.position.set(sd*.17,.08,0); th.add(tp); });
    // sevimli yüz
    const BL=M("#263238",{roughness:.3}), WH=M("#ffffff",{roughness:.2});
    [-1,1].forEach(sd=>{ const e=new T.Mesh(GEO.sph,BL); e.scale.set(.055,.07,.03); e.position.set(sd*.12,.86,.245); th.add(e); const hl=new T.Mesh(GEO.sph,WH); hl.scale.setScalar(.018); hl.position.set(sd*.12+.018,.885,.272); th.add(hl);
      const ck=new T.Mesh(GEO.sph,M("#f48fb1",{roughness:.6})); ck.scale.set(.055,.032,.014); ck.position.set(sd*.21,.76,.248); th.add(ck); });
    const sm=new T.Mesh(GK("Smile",()=>new T.TorusGeometry(.075,.016,8,18,Math.PI)),BL); sm.rotation.z=Math.PI; sm.position.set(0,.77,.252); th.add(sm);
    return th; }
  function sparkle(par,x,y,z,sc,c){ const m=GLOW(c||"#fff59d",1.8); [0,Math.PI/2].forEach(r=>{ const a=new T.Mesh(GEO.cone,m); a.scale.set(.03*sc,.2*sc,.012*sc); a.position.set(x,y,z); a.rotation.z=r; par.add(a); const b2=a.clone(); b2.rotation.z=r+Math.PI; par.add(b2); }); }
  const DOLPH={};
  function dolphin(par){ const R=.95, L=1.0;
    const prof=[[0,.016],[.06,.026],[.16,.05],[.3,.088],[.45,.118],[.58,.13],[.68,.128],[.77,.118],[.84,.104],[.89,.084],[.925,.056],[.95,.04],[.985,.03],[1,.01]];
    const bend=(x,y,z)=>{ const th=y/R; return new T.Vector3(R-R*Math.cos(th)+x*Math.cos(th), R*Math.sin(th)-x*Math.sin(th), z); };
    const geo=GK("Dolphin|v3",()=>{ const g=new T.LatheGeometry(prof.map(([t,r])=>new T.Vector2(r,t*L)),18); const P=g.attributes.position, n=P.count, col=new Float32Array(n*3);
      const cB=new T.Color("#4f7f9e"), cW=new T.Color("#e7eef2"), cc=new T.Color();
      for(let i=0;i<n;i++){ const x=P.getX(i), y=P.getY(i), z=P.getZ(i)*.84, r=Math.hypot(x,z)||1; const k=Math.min(1,Math.max(0,(x/r+.15)/.75)); cc.copy(cB).lerp(cW,k*k*(3-2*k)); col[i*3]=cc.r; col[i*3+1]=cc.g; col[i*3+2]=cc.b; const v=bend(x,y,z); P.setXYZ(i,v.x,v.y,v.z); }
      g.setAttribute("color",new T.BufferAttribute(col,3)); g.computeVertexNormals(); return g; });
    const g=new T.Group(); par.add(g); const BM=M("#ffffff",{vertexColors:true,roughness:.28,metalness:.08}); const body=new T.Mesh(geo,BM); body.castShadow=true; g.add(body);
    const FM=M("#4f7f9e",{roughness:.3,metalness:.08});
    const rAt=t=>{ for(let i=1;i<prof.length;i++){ if(prof[i][0]>=t){ const a=prof[i-1], b=prof[i], k=(t-a[0])/(b[0]-a[0]); return a[1]+(b[1]-a[1])*k; } } return .01; };
    const frame=t=>{ const th=t*L/R; return {p:bend(0,t*L,0), tan:new T.Vector3(Math.sin(th),Math.cos(th),0), nin:new T.Vector3(Math.cos(th),-Math.sin(th),0)}; };
    // sırt yüzgeci (dış yüz)
    { const f=frame(.55), sh=new T.Shape(); sh.moveTo(-.1,0); sh.quadraticCurveTo(-.02,.06,.07,.15); sh.quadraticCurveTo(.03,.05,.1,0); sh.lineTo(-.1,0);
      const fg=GK("DFin",()=>new T.ExtrudeGeometry(sh,{depth:.018,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:1,curveSegments:6})); const fin=new T.Mesh(fg,FM); fin.castShadow=true;
      const o=f.p.clone().addScaledVector(f.nin,-rAt(.55)*.9); fin.position.copy(o); fin.position.z-=.009; const ang=Math.atan2(-f.nin.y,-f.nin.x); fin.rotation.z=ang-Math.PI/2; g.add(fin); }
    // göğüs yüzgeçleri
    [-1,1].forEach(sd=>{ const f=frame(.7), pf=new T.Mesh(GEO.sph,FM); pf.scale.set(.03,.1,.012); const o=f.p.clone().addScaledVector(f.nin,rAt(.7)*.45); o.z=sd*rAt(.7)*.75; pf.position.copy(o); pf.rotation.set(sd*.9,0,Math.atan2(f.tan.y,f.tan.x)+.6*sd*0-1.9); pf.castShadow=true; g.add(pf); });
    // kuyruk (yatay)
    [-1,1].forEach(sd=>{ const f=frame(.02), fl=new T.Mesh(GEO.sph,FM); fl.scale.set(.05,.016,.13); fl.position.copy(f.p); fl.position.z=sd*.1; fl.position.y-=.02; fl.rotation.y=sd*.5; fl.castShadow=true; g.add(fl); });
    // gözler
    [-1,1].forEach(sd=>{ const f=frame(.885), e=new T.Mesh(GEO.sph,M("#1b2329",{roughness:.2})); e.scale.setScalar(.016); const o=f.p.clone().addScaledVector(f.nin,rAt(.885)*.15); o.z=sd*rAt(.885)*.8; e.position.copy(o); g.add(e); });
    const tip=frame(1); DOLPH.mouth=tip.p.clone(); DOLPH.dir=tip.tan.clone(); return g; }
  function dolphinFountain(g){ const ST=M("#d9d4c7",{roughness:.8}), ST2=M("#bdb6a6",{roughness:.85});
    const bs=new T.Mesh(GK("Cyl|bas8",()=>new T.CylinderGeometry(.47,.5,.24,8)),ST); bs.position.y=.12; bs.castShadow=true; g.add(bs);
    const rim=new T.Mesh(GK("Cyl|rim8",()=>new T.CylinderGeometry(.5,.5,.05,8,1,true)),ST2); rim.position.y=.255; g.add(rim);
    const wt=new T.Mesh(GK("Circle|w8",()=>new T.CircleGeometry(.44,8)),DWATER()); wt.rotation.x=-Math.PI/2; wt.rotation.z=Math.PI/8; wt.position.y=.235; g.add(wt);
    // dalga kaidesi
    const FO=M("#e3f2fd",{roughness:.25}), WV=M("#81c3e8",{roughness:.2,metalness:.1});
    [[0,.3,0,.2,.12,.18,WV],[-.1,.36,.04,.13,.1,.12,FO],[.07,.38,-.05,.11,.09,.1,FO],[0,.43,0,.08,.08,.08,FO]].forEach(([px,py,pz,sx,sy,sz,m])=>{ const s=new T.Mesh(GEO.sph,m); s.scale.set(sx,sy,sz); s.position.set(px,py,pz); s.castShadow=true; g.add(s); });
    const d=new T.Group(); d.position.set(-.2,.36,0); d.rotation.z=-.12; d.scale.setScalar(.82); g.add(d); dolphin(d);
    // ağzından su
    d.updateMatrixWorld(true); const m0=DOLPH.mouth.clone().applyMatrix4(d.matrix), dir=DOLPH.dir.clone().transformDirection(d.matrix);
    const p2=new T.Vector3(Math.min(.34,m0.x+dir.x*.3),.25,m0.z*.5), p1=new T.Vector3((m0.x+p2.x)/2+dir.x*.08,Math.max(m0.y,p2.y)+.1,(m0.z+p2.z)/2);
    const jet=new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(m0,p1,p2),14,.014,6,false),M("#cdeeff",{transparent:true,opacity:.6,roughness:.05})); g.add(jet);
    const spl=new T.Mesh(GK("Tor|spl",()=>new T.TorusGeometry(.06,.012,6,18)),M("#ffffff",{transparent:true,opacity:.55})); spl.rotation.x=Math.PI/2; spl.position.set(p2.x,.245,p2.z); g.add(spl);
    for(let k=0;k<4;k++){ const dr=new T.Mesh(GEO.sph,M("#e1f5fe",{transparent:true,opacity:.7})); dr.scale.setScalar(.014); dr.position.set(p2.x+Math.cos(k*1.6)*.07,.28+k%2*.03,p2.z+Math.sin(k*1.6)*.07); g.add(dr); }
    return g; }
  function typodont(g){ // ağız maketi standı
    const WH=M("#f4f6f7",{roughness:.35}), TL=M("#1c7562",{roughness:.4}), GUM=M("#f08fa6",{roughness:.45}), TO=M("#fffdf6",{roughness:.22});
    RBc(g,.56,.62,.44,.05,WH,0,0,0); B(g,.57,.06,.45,TL,0,.46,0); RBc(g,.62,.05,.5,.02,M("#cfd8dc",{roughness:.3,metalness:.3}),0,.62,0);
    const pl=CANV(256,64); pl.ctx.fillStyle="#1c7562"; pl.ctx.fillRect(0,0,256,64); pl.ctx.fillStyle="#fff"; pl.ctx.font="800 30px system-ui,sans-serif"; pl.ctx.textAlign="center"; pl.ctx.textBaseline="middle"; pl.ctx.fillText("AĞIZ MAKETİ",128,34); pl.tx.needsUpdate=true;
    const sg=new T.Mesh(new T.PlaneGeometry(.4,.1),new T.MeshBasicMaterial({map:pl.tx,toneMapped:false})); sg.position.set(0,.3,.222); g.add(sg);
    const arch=GK("Arch",()=>{ const pts=[]; for(let k=0;k<=10;k++){ const a=Math.PI*.1+k/10*Math.PI*.8; pts.push(new T.Vector3(Math.cos(a)*.2,0,Math.sin(a)*.22-.08)); } return new T.CatmullRomCurve3(pts); });
    const jaw=(up)=>{ const j=new T.Group(); const gum=new T.Mesh(GK("ArchTube",()=>new T.TubeGeometry(arch,30,.052,10,false)),GUM); gum.scale.y=.85; gum.castShadow=true; j.add(gum);
      for(let k=0;k<14;k++){ const u=.04+k/13*.92, p=arch.getPointAt(u), tg=arch.getTangentAt(u); const fr=Math.abs(u-.5)*2; // 0=ön, 1=arka
        const w=.034+fr*.03, hgt=.075-fr*.01, dd=.03+fr*.03; const t=new T.Mesh(GK("Tooth|"+k%7,()=>rbox(1,1,1,.3)),TO); t.scale.set(w,hgt,dd); t.position.set(p.x,(up?-1:1)*.06,p.z); t.rotation.y=Math.atan2(tg.x,tg.z)+Math.PI/2; t.castShadow=true; j.add(t); }
      return j; };
    const low=jaw(false); low.position.set(0,.72,0); g.add(low);
    const hinge=new T.Group(); hinge.position.set(0,.76,-.2); hinge.rotation.x=-.5; g.add(hinge); const upj=jaw(true); upj.position.set(0,.1,.2); hinge.add(upj);
    [-.17,.17].forEach(px=>{ Cy(g,.018,.12,M("#90a4ae",{metalness:.6,roughness:.3}),px,.66,-.2); Sp(g,.024,M("#90a4ae",{metalness:.6,roughness:.3}),px,.78,-.2); });
    // dil
    const tg=new T.Mesh(GEO.sph,M("#e57373",{roughness:.5})); tg.scale.set(.1,.03,.13); tg.position.set(0,.735,.0); g.add(tg);
    return g; }
  function bigBrush(g){ const PD=M("#e8eef1",{roughness:.4}), BL=M("#1e88e5",{roughness:.3}), BL2=M("#90caf9",{roughness:.4}), WH=M("#ffffff",{roughness:.35}), RD=M("#e53935",{roughness:.4}), TE=M("#26a69a",{roughness:.4});
    const ped=new T.Mesh(GK("Cyl|ped",()=>new T.CylinderGeometry(.44,.47,.16,28)),PD); ped.position.y=.08; ped.castShadow=true; g.add(ped); Cy(g,.4,.02,TE,0,.16,0);
    // fırça
    const br=new T.Group(); br.position.set(-.08,.18,-.05); br.rotation.y=Math.PI/4; br.rotation.z=.14; g.add(br);
    const hd=new T.Mesh(GK("Cyl|hnd2",()=>new T.CylinderGeometry(.068,.088,1.0,18)),BL); hd.position.y=.5; hd.castShadow=true; br.add(hd);
    for(let k=0;k<4;k++){ const gr=new T.Mesh(GK("Cyl|grip2",()=>new T.CylinderGeometry(.092,.092,.045,18)),BL2); gr.position.y=.12+k*.08; gr.scale.setScalar(1-k*.03); br.add(gr); }
    const nk=new T.Mesh(GK("Cyl|neck",()=>new T.CylinderGeometry(.035,.052,.32,14)),BL); nk.position.y=1.16; br.add(nk);
    const head=new T.Mesh(GK("RB|bhead2",()=>rbox(.18,.38,.08,.05)),BL); head.position.set(0,1.46,0); head.castShadow=true; br.add(head);
    for(let i=0;i<3;i++) for(let j=0;j<6;j++){ const t=new T.Mesh(GEO.cyl,(i+j)%3?WH:M("#4fc3f7",{roughness:.4})); t.scale.set(.022,.075,.022); t.rotation.x=Math.PI/2; t.position.set(-.054+i*.054,1.32+j*.056,.08); br.add(t); }
    // çizgili diş macunu
    const sw=[]; for(let k=0;k<=24;k++){ const a=k/24*Math.PI*3.2, r=.055*(1-k/30); sw.push(new T.Vector3(Math.cos(a)*r,1.33+k/24*.27,.12+Math.sin(a)*r*.6+(k/24)*.03)); }
    const cv=new T.CatmullRomCurve3(sw); const pst=new T.Mesh(new T.TubeGeometry(cv,48,.03,8,false),WH); pst.castShadow=true; br.add(pst);
    [[RD,.012],[TE,-.012]].forEach(([m,o])=>{ const c2=new T.CatmullRomCurve3(sw.map(p=>new T.Vector3(p.x+o,p.y+.012,p.z+.016))); const s2=new T.Mesh(new T.TubeGeometry(c2,48,.011,6,false),m); br.add(s2); });
    // yatan dev macun tüpü
    const tb=new T.Group(); tb.position.set(.17,.17,.12); tb.rotation.y=-.55; g.add(tb);
    const body=new T.Mesh(GK("Cyl|tube",()=>{ const gg=new T.CylinderGeometry(.1,.1,.46,20,4); const P=gg.attributes.position; for(let i=0;i<P.count;i++){ const y=P.getY(i); const k=Math.max(0,(y+.05)/.28); P.setZ(i,P.getZ(i)*(1-.85*Math.min(1,k))); P.setX(i,P.getX(i)*(1+.25*Math.min(1,k))); } gg.computeVertexNormals(); return gg; }),WH);
    body.rotation.z=Math.PI/2; body.position.y=.1; body.castShadow=true; tb.add(body);
    const band=new T.Mesh(GK("Cyl|band",()=>new T.CylinderGeometry(.102,.102,.14,20,1,true)),TE); band.rotation.z=Math.PI/2; band.position.set(.07,.1,0); tb.add(band);
    B(tb,.04,.03,.3,M("#eceff1",{roughness:.4}),-.25,.085,0);
    const cap=new T.Mesh(GK("Cyl|cap",()=>new T.CylinderGeometry(.05,.05,.09,16)),RD); cap.rotation.z=Math.PI/2; cap.position.set(.28,.1,0); tb.add(cap);
    sparkle(g,-.35,1.55,.05,1,"#fff59d"); sparkle(g,.28,1.2,.1,.6,"#b3e5fc");
    return g; }
  function playCorner(g){ const COLS=["#ef5350","#42a5f5","#ffca28","#66bb6a"];
    [[-.235,-.235],[.235,-.235],[-.235,.235],[.235,.235]].forEach(([px,pz],i)=>{ RBc(g,.46,.035,.46,.012,M(COLS[i],{roughness:.9}),px,0,pz); });
    // kaydırak
    const sl=new T.Group(); sl.position.set(-.18,.035,-.12); g.add(sl); const PU=M("#8e5bd6",{roughness:.5}), YE=M("#ffca28",{roughness:.35}), RE=M("#ef5350",{roughness:.5});
    [[-.12,-.14],[.12,-.14],[-.12,.08],[.12,.08]].forEach(([px,pz])=>Cy(sl,.018,.42,RE,px,0,pz)); RBc(sl,.3,.04,.3,.02,PU,0,.4,-.03);
    for(let k=0;k<4;k++) B(sl,.24,.022,.03,YE,0,.08+k*.09,-.19);
    [-.12,.12].forEach(px=>B(sl,.025,.45,.03,RE,px,0,-.2));
    const ch=new T.Group(); ch.position.set(0,.42,.11); ch.rotation.x=.72; sl.add(ch); RBc(ch,.24,.02,.5,.01,YE,0,0,.25); [-.12,.12].forEach(px=>RBc(ch,.025,.06,.5,.01,YE,px,0,.25));
    // top havuzu
    const pit=new T.Group(); pit.position.set(.24,.035,.22); g.add(pit);
    const wall=new T.Mesh(GK("Tor|pit",()=>new T.TorusGeometry(.17,.045,10,24)),M("#4dd0e1",{roughness:.4})); wall.rotation.x=Math.PI/2; wall.position.y=.06; wall.castShadow=true; pit.add(wall);
    const BC=["#ef5350","#42a5f5","#ffca28","#66bb6a","#ab47bc","#ff7043"]; for(let k=0;k<16;k++){ const a=k*2.4, r=(k%4)*.04+.02; Sp(pit,.035,M(BC[k%6],{roughness:.3}),Math.cos(a)*r,.05+(k%3)*.03,Math.sin(a)*r); }
    // harf küpleri
    const cube=(px,py,pz,c,ry)=>{ const b=RBc(g,.12,.12,.12,.02,M(c,{roughness:.55}),px,py,pz); if(b) b.rotation.y=ry||0; };
    cube(.24,.035,-.25,"#ffca28",.3); cube(.34,.035,-.12,"#42a5f5",-.2); cube(.27,.155,-.2,"#ef5350",.5);
    // oyuncak ayı
    const tb=new T.Group(); tb.position.set(-.32,.035,.3); tb.rotation.y=.6; g.add(tb); const BR=M("#b07a4f",{roughness:.8});
    const bd=Sp(tb,.07,BR,0,.09,0); bd.scale.y*=1.1; Sp(tb,.055,BR,0,.2,0); [-1,1].forEach(s=>{ Sp(tb,.022,BR,s*.04,.25,0); Sp(tb,.03,BR,s*.06,.04,.03); Sp(tb,.026,BR,s*.075,.11,.02); }); Sp(tb,.022,M("#e0c3a5"),0,.19,.045); Sp(tb,.008,M("#222"),0,.2,.066);
    return g; }
  function tree(par,x,z,s,kind){ s=s||1; const g=G(x,z,0,par);
    const trunk=(hh,r)=>{ const t=new T.Mesh(GK("Cylinder|"+[r*.65,r,hh,8].join(),()=>new T.CylinderGeometry(r*.65,r,hh,8)),M("#7a5236",{roughness:.9})); t.position.y=hh/2; t.castShadow=true; g.add(t); return t; };
    const blob=(r,c,px,py,pz)=>{ const m=new T.Mesh(ICO1,LEAFM(c)); m.scale.set(r,r*.9,r); m.position.set(px,py,pz); m.rotation.y=px*3+pz; m.castShadow=true; m.receiveShadow=true; g.add(m); return m; };
    if(kind==="cam"){ trunk(.5*s,.09*s); [[.62,.75,.42],[.5,.65,.85],[.36,.55,1.22],[.2,.42,1.55]].forEach(([r,hh,y],i)=>{ const c=new T.Mesh(GK("Cone|"+[r*s,hh*s,9].join(),()=>new T.ConeGeometry(r*s,hh*s,9)),LEAFM(i%2?"#2e7d32":"#256d2b")); c.position.y=y*s; c.castShadow=true; g.add(c); }); }
    else if(kind==="palmiye"){ let px=0,py=0; for(let k=0;k<6;k++){ const seg=new T.Mesh(GK("Cylinder|"+[.06*s,.075*s,.28*s,8].join(),()=>new T.CylinderGeometry(.06*s,.075*s,.28*s,8)),M(k%2?"#8d6630":"#a07a40",{roughness:.9})); px+=.03*s; py+=.27*s; seg.position.set(px,py-.13*s,0); seg.rotation.z=-.1; seg.castShadow=true; g.add(seg); }
      for(let k=0;k<8;k++){ const a=k/8*Math.PI*2; const l=new T.Group(); l.position.set(px,py,0); l.rotation.y=a; g.add(l); const lf=new T.Mesh(GK("Sphere|"+[1,8,4].join(),()=>new T.SphereGeometry(1,8,4)),LEAFM(k%2?"#2e7d32":"#43a047")); lf.scale.set(.5*s,.04*s,.13*s); lf.position.set(.42*s,-.12*s,0); lf.rotation.z=-.45; lf.castShadow=true; l.add(lf); }
      [0,1,2].forEach(k=>Sp(g,.06*s,"#6d4c41",px+Math.cos(k*2)*.08*s,py-.06*s,Math.sin(k*2)*.08*s)); }
    else if(kind==="kiraz"){ trunk(.75*s,.09*s); [[.5,0,1.05,0],[.38,.28,1.2,.1],[.36,-.26,1.15,-.12],[.32,.05,1.42,.18],[.3,-.05,1.35,-.25]].forEach(([r,px,py,pz],i)=>blob(r*s,["#f8bbd0","#f48fb1","#fce4ec"][i%3],px*s,py*s,pz*s));
      for(let k=0;k<8;k++){ const a=k*.8; Sp(g,.03*s,"#ec407a",Math.cos(a)*.5*s,(.95+(k%3)*.15)*s,Math.sin(a)*.5*s); } }
    else if(kind==="limon"){ const pot=new T.Mesh(new T.LatheGeometry([[0,0],[.16,0],[.2,.05],[.22,.32],[.2,.34]].map(p=>new T.Vector2(p[0]*s,p[1]*s)),16),CERAM()); pot.castShadow=true; g.add(pot); Cy(g,.2*s,.02,"#5d4037",0,.32*s,0);
      const t=new T.Mesh(GK("Cylinder|"+[.025*s,.035*s,.5*s,6].join(),()=>new T.CylinderGeometry(.025*s,.035*s,.5*s,6)),M("#6d5233")); t.position.y=.56*s; g.add(t); blob(.36*s,"#43a047",0,1.0*s,0); blob(.25*s,"#388e3c",.15*s,1.15*s,.08*s);
      for(let k=0;k<7;k++){ const a=k*.9; const l=Sp(g,.05*s,M("#fdd835",{roughness:.4}),Math.cos(a)*.3*s,(.9+(k%3)*.12)*s,Math.sin(a)*.3*s); l.scale.y*=1.3; } }
    else { trunk(.8*s,.1*s); [[.55,0,1.15,0],[.4,.3,1.3,.12],[.38,-.28,1.22,-.15],[.34,.06,1.55,.2],[.3,-.1,1.45,-.25]].forEach(([r,px,py,pz],i)=>blob(r*s,["#2e7d32","#43a047","#388e3c"][i%3],px*s,py*s,pz*s)); }
    return g; }
  function lamp(par,x,z){ const g=G(x,z,0,par); const DK=M("#2f3b40",{roughness:.45,metalness:.4});
    Cy(g,.11,.08,DK,0,0,0); Cy(g,.045,.1,DK,0,.08,0); Cy(g,.03,1.75,DK,0,.18,0); Cy(g,.05,.05,DK,0,1.9,0);
    const lt=new T.Mesh(GK("Cylinder|"+[.09,.07,.24,6].join(),()=>new T.CylinderGeometry(.09,.07,.24,6)),night?GLOW("#ffe082",2.2):M("#fff8e1",{transparent:true,opacity:.8,roughness:.1,emissive:"#ffe082",emissiveIntensity:.25})); lt.position.y=2.07; g.add(lt);
    const cp=new T.Mesh(GK("Cone|"+[.13,.12,6].join(),()=>new T.ConeGeometry(.13,.12,6)),DK); cp.position.y=2.25; cp.castShadow=true; g.add(cp); Sp(g,.025,DK,0,2.32,0);
    if(night && Q3>=2 && PLN<PLMAX){ PLN++; const pl=new T.PointLight(0xffd27f,.9,6,2); pl.position.set(0,1.95,0); g.add(pl); } return g; }
  function bench(par,x,z,rot){ const g=G(x,z,rot,par); const WD=finish("oak","#d9a066",1.5,.6), IR=M("#2f3b40",{roughness:.45,metalness:.4});
    for(let k=0;k<4;k++) RB(g,1.1,.035,.08,.012,WD,0,.42,-.15+k*.1); for(let k=0;k<3;k++) RB(g,1.1,.08,.03,.012,WD,0,.55+k*.11,-.21);
    [-.46,.46].forEach(dx=>{ B(g,.05,.42,.06,IR,dx,0,.12); B(g,.05,.8,.06,IR,dx,0,-.2); B(g,.05,.05,.36,IR,dx,.38,-.04); B(g,.05,.04,.34,IR,dx,.62,-.04); }); return g; }
  function car(col,type){ type=type||0; const g=new T.Group(); const P={roughness:.35,metalness:.35}; const GL={roughness:.1,metalness:.6,transparent:true,opacity:.85};
    let L=1.05, hb=.3, cl=.6, ch=.26, cx=-.06, wz=.27;
    if(type===1){ L=.85; cl=.55; cx=-.1; } if(type===2){ L=1.25; hb=.42; cl=1.05; ch=.3; cx=-.08; }
    B(g,L,hb,.52,col,0,.13,0,P); B(g,cl,ch,.48,col,cx,.13+hb,0,P); B(g,cl+.02,ch*.75,.5,"#263238",cx,.13+hb+.03,0,GL);
    const wx=L/2-.2; [[wx,wz],[-wx,wz],[wx,-wz],[-wx,-wz]].forEach(([x,z])=>{ const w=Cy(g,.13,.09,"#1b1b1b",x,0,z,{roughness:.9}); w.rotation.x=Math.PI/2; w.position.set(x,.13,z); const hub=Cy(g,.06,.1,"#cfd8dc",x,0,z,{metalness:.6}); hub.rotation.x=Math.PI/2; hub.position.set(x,.13,z+Math.sign(z)*.005); });
    B(g,.02,.07,.12,GLOW("#fff7d1",night?3:1.2),L/2+.005,.25,.17); B(g,.02,.07,.12,GLOW("#fff7d1",night?3:1.2),L/2+.005,.25,-.17);
    B(g,.02,.06,.1,GLOW("#ff3d3d",night?2.2:1),-L/2-.005,.25,.17); B(g,.02,.06,.1,GLOW("#ff3d3d",night?2.2:1),-L/2-.005,.25,-.17);
    B(g,.06,.04,.46,"#9e9e9e",L/2,.12,0,{metalness:.5});
    if(type===3){ B(g,.2,.08,.12,GLOW("#fff59d",night?2:1),cx,.13+hb+ch,0); B(g,L+.01,.05,.53,"#212121",0,.3,0); }
    g.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); return g; }
  function sculpture(par,x,z){ const g=G(x,z,0,par); B(g,.9,.35,.9,"#cfd8dc",0,0,0,{roughness:.3}); const t=mk(GEO.tor,M("#d4af37",{metalness:.85,roughness:.25}),.42,.42,.42,0,.95,0,g); t.rotation.z=.6; t.rotation.y=.5;
    Sp(g,.16,M("#eceff1",{metalness:.6,roughness:.2}),0,1.4,0); return g; }
  /* --- zemin, yol, araçlar --- */
  const ground=CITY? null : mk(GEO.box,TM(texGrass(),(W+60)/4,(D+60)/4,{roughness:1,color:new T.Color(WX==="snow"?"#f4f7fb":WX==="rain"?"#cfd8cf":"#ffffff")}),W+60,.2,D+60,W/2,-.1,D/2,null,false); if(ground) ground.receiveShadow=true;
  mk(GEO.box,TM(texPave(),(W+60)/1.4,1,{roughness:.95}),W+60,.04,1.4,W/2,.02,D+2.4,null,false); mk(GEO.box,M("#b7b0a3"),W+60,.07,.12,W/2,.02,D+3.08,null,false);
  mk(GEO.box,TM(texAsph(),(W+60)/3.2,1,{roughness:.95}),W+60,.04,3.2,W/2,.02,D+4.7,null,false);
  for(let x=-28;x<W+28;x+=2.2) mk(GEO.box,M("#f2f2e6",{roughness:.8}),1.1,.045,.1,x,.025,D+4.7,null,false);
  const CAR_COLS=["#e53935","#1e88e5","#fdd835","#eceff1","#263238","#43a047","#8e24aa","#fb8c00"], cars=[];
  for(let i=0;i<(mob?5:8);i++){ const ty=i%4; const c=car(ty===3?"#fdd835":CAR_COLS[(i*3)%CAR_COLS.length],ty); const lane=i%2; c.position.set(-25+i*9.3,0,D+(lane?5.45:3.95)); if(lane) c.rotation.y=Math.PI; c.userData.dyn=true; scene.add(c); cars.push({o:c,v:(lane?-1:1)*(2.2+((i*.37)%1.3))}); }
  for(let x=-6;x<W+8;x+=4.5){ if(Math.abs(x-W/2)>2.5) tree(scene,x,D+1.6,.9,CITY?"palmiye":undefined); lamp(scene,x+2.2,D+3.2); }
  // komşu binalar
  (CITY?[]:[[-9,-8,5,5,6,"#d9c9b3"],[-2,-9,6,5,9,"#c9d6df"],[6,-9,5,5,7,"#e2cfc9"],[13,-9,6,5,11,"#d5dccf"],[W+4,-5,5,6,8,"#cfd9e3"],[W+5,4,5,6,6,"#e8dcc8"],[-10,3,5,6,5,"#d9d0e4"]]).forEach(([x,z,w,d,hh,c],i)=>{ if(snap.fac && x>W && (snap.fac.exp || built)) return;
    const g=G(x,z,0); NB.push({g,cx:x+w/2,cz:z+d/2}); B(g,w,hh,d,c,w/2,0,d/2,{roughness:.85}); B(g,w+.1,.25,d+.1,"#8d8d8d",w/2,hh,d/2);
    B(g,w+.04,.75,d+.04,shade(c,-.25),w/2,0,d/2); const aw=["#e53935","#1e88e5","#43a047","#fb8c00"][i%4];
    for(let k=.3;k<w-.6;k+=1.6){ B(g,1.2,.55,.02,M("#8ec9e6",{roughness:.08,metalness:.55}),k+.6,.08,d+.03); B(g,1.3,.06,.45,aw,k+.6,.72,d+.22); B(g,1.3,.12,.02,"#ffffff",k+.6,.66,d+.45); }
    for(let y=1.9;y<hh-.6;y+=2.2) for(let k=.4;k<w-.7;k+=2.2){ B(g,1.1,.05,.4,"#eceff1",k+.55,y-.1,d+.2); B(g,1.1,.28,.02,M("#cfd8dc",{transparent:true,opacity:.7}),k+.55,y-.05,d+.4); }
    B(g,.6,.4,.6,"#b0bec5",w*.3,hh+.25,d*.4); Cy(g,.3,.6,"#90a4ae",w*.72,hh+.25,d*.5);
    for(let y=.8;y<hh-.4;y+=1.1) for(let k=.6;k<w-.4;k+=1.1){ B(g,.55,.6,.02,(night&&((i+k+y)|0)%3)?GLOW("#ffd966",1.2):M("#a9d6f0",{roughness:.2,metalness:.3}),k,y,d+.01); }
    for(let y=.8;y<hh-.4;y+=1.1) for(let k=.6;k<d-.4;k+=1.1){ B(g,.02,.6,.55,(night&&((i+k*2+y)|0)%3)?GLOW("#ffd966",1.2):M("#8fc3de",{roughness:.2,metalness:.3}),w+.01,y,k); } });
  const FZONE=(snap.fac&&hasLand&&snap.fac.exp)? {x0:snap.fac.PW0+1-snap.BX, z0:-snap.BY, x1:snap.fac.PW0+1-snap.BX+17.5, z1:D+1.3} : null;
  if(CITY){ try{ CENV=CITY.clinicEnv({T,scene,W,D,marina:MAR,facZone:FZONE,person,lyingPatient,M,mk,GEO,G,B,Cy,Sp,tree,lamp,bench,car,GLOW,TM,texPave,texGrass,night,mob,Q3,NB,shade,label:(typeof label==="function"? (t,bg,fg)=>{ const o=label(t,bg,fg); return o&&o.isObject3D? o : null; } : null),onTick:f=>TICKS.push(f),
      addLight:(col,int,dist,x,y,z)=>{ if(PLN>=PLMAX) return null; PLN++; const pl=new T.PointLight(col,int,dist,2); pl.position.set(x,y,z); scene.add(pl); return pl; }}); }catch(e){ console.warn("Şehir çevresi kurulamadı",e); } }
  /* --- bina ve odalar --- */
  const rooms=snap.layout.filter(q=>ROOM_DEF[q.id]).map(q=>Object.assign({},ROOM_DEF[q.id],{id:q.id,x:q.x,y:q.y,w:q.w,d:q.d}));
  const inRoom=(x,y)=>rooms.find(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.d); const inArea=(x,y)=>x>=0&&x<W&&y>=0&&y<D;
  const ent=assignDoors(rooms,0,0,W,D); rooms.forEach(r=>{ r.ok=built&&build>=r.tier; });
  const DOORS=r=>r.doors&&r.doors.length? r.doors : (r.door?[r.door]:[]);
  let ambBeacon=null;
  if(hasLand && built && snap.cases>0){ const ag=new T.Group(); ag.position.set(ent.x+2.6,0,D+3.9); ag.rotation.y=-Math.PI/2; ag.userData.dyn=true; scene.add(ag);
    B(ag,1.3,.62,.62,"#ffffff",0,.14,0,{roughness:.4}); B(ag,.42,.34,.6,"#ffffff",.66,.14,0); B(ag,.4,.28,.58,"#263238",.67,.42,0,{roughness:.15,metalness:.5});
    B(ag,1.31,.1,.63,"#e53935",0,.48,0); B(ag,.2,.06,.02,"#e53935",-.1,.6,.32); B(ag,.06,.2,.02,"#e53935",-.1,.6,.32);
    [[.45,.27],[-.45,.27],[.45,-.27],[-.45,-.27]].forEach(([x,z])=>{ const w=Cy(ag,.13,.09,"#1b1b1b",x,0,z); w.rotation.x=Math.PI/2; w.position.set(x,.13,z); });
    ambBeacon=[B(ag,.12,.08,.1,GLOW("#2196f3",2),-.1,.8,.14),B(ag,.12,.08,.1,GLOW("#e53935",2),-.1,.8,-.14)]; }
  if(hasLand){ const cx=ent.x+.5; for(let z=D+3.35;z<D+6.2;z+=.62) mk(GEO.box,M("#f5f5f0",{roughness:.7}),1.6,.046,.32,cx,.025,z,null,false);
    const tl=G(cx+1.3,D+2.95); Cy(tl,.04,1.6,"#37474f",0,0,0); B(tl,.16,.42,.14,"#263238",0,1.55,0); [["#e53935",1.88],["#fdd835",1.76],["#43a047",1.64]].forEach(([c,y],i)=>Sp(tl,.045,i===2?GLOW(c,1.6):M(shade(c,-.45)),0,y,.075));
    const bs=G(cx-4.2,D+2.5); B(bs,1.6,.06,.7,"#90a4ae",0,1.4,0); B(bs,.05,1.4,.05,"#78909c",-.75,0,.3); B(bs,.05,1.4,.05,"#78909c",.75,0,.3); B(bs,1.5,1.0,.03,M("#b3e5fc",{transparent:true,opacity:.4}),0,.35,-.3); B(bs,1.2,.06,.3,"#c68a52",0,.42,-.12);
    B(bs,.04,1.6,.04,"#546e7a",1.0,0,.32); B(bs,.32,.32,.03,"#1565c0",1.0,1.55,.32); } const pickable=[]; const anchors={}; const facTags=[]; let WG=null;
  const BLOBS=[], POOLS=[];
  const blobAt=(g,sx,sz,a)=>{ g.updateMatrixWorld(true); const p=new T.Vector3(); g.getWorldPosition(p); const q=new T.Quaternion(); g.getWorldQuaternion(q); const e=new T.Euler().setFromQuaternion(q,"YXZ"); BLOBS.push({x:p.x,z:p.z,sx,sz,r:e.y,a:a||1}); };
  const poolAt=(x,z,rad,col)=>POOLS.push({x,z,rad,col}); let GATES_EXPORT=new Set(); const BLOCK=new Set(); const LIVE=[]; const REC={}; let REST=null, restTick=null; const USED_STAFF={}, COUNTERS={}; let STX=[], ANF=0, ANW=0; const OCC=new Set(); const ROOMBOX={};
  const RM=reduceMotion(); const RO=!!opts.readOnly; const ANIM=built && !snap.edit; const STREET=!snap.edit; const CH_SLOTS=[], SEATS=[]; let DESKP=null, XRP=null;
  const itemLv3=id=>Math.max(1,Math.min(5,(C.lv&&C.lv[id])||1));
  if(!hasLand){ mk(GEO.box,M("#b9a27c",{roughness:1}),W,.05,D,W/2,.02,D/2,null,false); const s=label("SATILIK ARSA","#e0a030"); s.position.set(W/2,1.6,D/2); scene.add(s); }
  else if(!built){ mk(GEO.box,M("#a1866a",{roughness:1}),W,.05,D,W/2,.02,D/2,null,false); for(let i=0;i<=W;i+=2){ B(scene,.08,.7,.08,"#e0a030",i,0,0); B(scene,.08,.7,.08,"#e0a030",i,0,D); }
    for(let j=0;j<=D;j+=2){ B(scene,.08,.7,.08,"#e0a030",0,0,j); B(scene,.08,.7,.08,"#e0a030",W,0,j); }
    B(scene,.3,6,.3,"#f9a825",2,0,2); B(scene,7,.3,.3,"#f9a825",4.5,6,2); B(scene,.6,.6,.6,"#455a64",7.5,4.5,2); const s=label("İNŞAAT ALANI","#e0a030"); s.position.set(W/2,1.6,D+.5); scene.add(s); }
  else {
    const LD=D-MAR;
    { const sl=mk(GEO.box,M(build>=2?"#c7cbcc":"#b58a5f",{roughness:.95}),W+.4,.1,LD+.2,W/2,.05,MAR+LD/2+.1,null,false); if(JB && build<=2){ sl.userData.keep=true; RISE.push({o:sl,kind:"pour"}); } }
    if(build>=3){ const tf=mk(GEO.box,TM(texTerr(),W/2,LD/2,{roughness:.45}),W,.02,LD,W/2,.11,MAR+LD/2,null,false); if(JB && build===3){ tf.userData.keep=true; RISE.push({o:tf,kind:"pour"}); } }
    if(MAR>0){ mk(GEO.box,TM(texWood(),W/1.2,MAR/1.2,{roughness:.7}),W+.4,.12,MAR+.2,W/2,.06,MAR/2-.1,null,false); }
    const COAST=!!(CITY&&CITY.coast);
    if(build>=3){ const wc=COAST?"#fbfaf6":build>=7?"#f7f3ec":"#e9e4da";
      WG={}; ["n","s","w","e"].forEach(k=>{ const a=new T.Group(), b=new T.Group(); a.userData.dyn=true; b.userData.dyn=true; scene.add(a,b); WG[k]=[a,b]; });
      const winM=night?GLOW("#ffe08a",.9):M(COAST?"#8fd0ea":"#a9d6f0",{roughness:.12,metalness:.35}), capC=COAST?"#1e3a5f":"#4f8a8b";
      // kuzey (z=0) ve batı (x=0)
      B(WG.n[0],W+.3,2.4,.25,wc,W/2,0,-.12); B(WG.n[0],W+.36,.08,.31,capC,W/2,2.4,-.12); for(let i=1.2;i<W-.6;i+=2.4) B(WG.n[0],COAST?1.9:1.2,COAST?1.5:.9,.02,winM,i,COAST?.6:.9,.02);
      B(WG.n[1],W+.3,.55,.25,wc,W/2,0,-.12); B(WG.n[1],W+.36,.07,.31,capC,W/2,.55,-.12);
      B(WG.w[0],.25,2.4,D,wc,-.12,0,D/2); B(WG.w[0],.31,.08,D+.06,capC,-.12,2.4,D/2); for(let j=1.2;j<D-.6;j+=2.4) B(WG.w[0],.02,.9,1.2,winM,.02,.9,j);
      B(WG.w[1],.25,.55,D,wc,-.12,0,D/2); B(WG.w[1],.31,.07,D+.06,capC,-.12,.55,D/2);
      // güney (z=D; girişte boşluk) ve doğu (x=W)
      const sx0=ent.x, sx1=ent.x+1;
      [[0,sx0],[sx1,W]].forEach(([a0,a1])=>{ if(a1-a0<=0) return; const cx=(a0+a1)/2, len=a1-a0;
        B(WG.s[0],len+(a0===0?.12:0)+(a1===W?.12:0),2.4,.25,wc,cx,0,D+.12); B(WG.s[0],len,.08,.31,capC,cx,2.4,D+.12);
        for(let i=a0+1.2;i<a1-.6;i+=2.4) B(WG.s[0],1.2,.9,.02,winM,i,.9,D-.005);
        B(WG.s[1],len,.55,.25,wc,cx,0,D+.12); B(WG.s[1],len,.07,.31,capC,cx,.55,D+.12); });
      B(WG.s[0],1,1.1,.25,wc,ent.x+.5,1.3,D+.12);
      /* otomatik kayar cam kapı: biri yaklaşınca açılır */
      { const GLD=M("#bfe6f4",{transparent:true,opacity:.42,roughness:.06,metalness:.2,depthWrite:false}), FRD=M("#90a4ae",{metalness:.6,roughness:.3});
        const mkLeaf=sx=>{ const lf=new T.Group(); lf.position.set(ent.x+.5+sx*.25,0,D-.02); WG.s[0].add(lf); B(lf,.5,1.22,.025,GLD,0,.13,0); B(lf,.5,.04,.035,FRD,0,.13,0); B(lf,.5,.04,.035,FRD,0,1.31,0); B(lf,.03,1.22,.035,FRD,sx*.235,.13,0); B(lf,.012,.3,.04,FRD,-sx*.2,.55,0); return lf; };
        const LL=mkLeaf(-1), RR=mkLeaf(1); B(WG.s[0],1,.06,.06,"#455a64",ent.x+.5,1.37,D-.02); const sens=B(WG.s[0],.06,.025,.03,GLOW("#69f0ae",1),ent.x+.5,1.32,D-.05); let op=0;
        TICKS.push((dt)=>{ let near=false; for(const w of walkers){ if(!w.active||!w.g.visible) continue; const dx=w.g.position.x-(ent.x+.5), dz=w.g.position.z-D; if(dx*dx+dz*dz<1.7){ near=true; break; } }
          op+=((near?1:0)-op)*Math.min(1,dt*(near?6:2.6)); LL.position.x=ent.x+.25-op*.47; RR.position.x=ent.x+.75+op*.47; sens.material=near? GLOW("#69f0ae",1.6) : GLOW("#ef5350",.8); }); }
      B(WG.e[0],.25,2.4,D+.25,wc,W+.12,0,D/2); B(WG.e[0],.31,.08,D+.3,capC,W+.12,2.4,D/2); for(let j=1.2;j<D-.6;j+=2.4) B(WG.e[0],.02,.9,1.2,winM,W-.005,.9,j);
      B(WG.e[1],.25,.55,D+.25,wc,W+.12,0,D/2); B(WG.e[1],.31,.07,D+.3,capC,W+.12,.55,D/2);
      if(JB && build===3) ["n","s","w","e"].forEach(k=>WG[k].forEach(g=>RISE.push({o:g,kind:"wall"})));
      const can=G(ent.x+.5,D+.6); B(can,1.9,.1,1.2,COAST?"#1e3a5f":"#1c7562",0,1.55,0); if(COAST){ for(let k=0;k<5;k++) B(can,.38,.04,1.22,k%2?"#ffffff":"#29b6f6",-.76+k*.38,1.61,0); } B(can,.06,1.55,.06,"#90a4ae",-.85,0,.5); B(can,.06,1.55,.06,"#90a4ae",.85,0,.5); B(can,1.3,1.3,.03,GLASS,0,.1,-.6);
      const sgTxt=snap.visitName? ("🏥 "+String(snap.visitName).slice(0,22)) : (COAST?"⚓ MAVİ LİMAN":"🦷 TEPSİ KLİNİK");
      const sg=label(sgTxt, COAST?"#1e3a5f":undefined); if(COAST||snap.visitName) sg.scale.multiplyScalar(.78); sg.position.set(ent.x+.5,2.05,D+.6); scene.add(sg); }
    rooms.forEach(r=>{ if(!r.ok && build<3) return; const c0=scene.children.length;
      const fc=(C.roomColors&&C.roomColors[r.id])||(COAST&&CITY.floors&&CITY.floors[r.id])||r.floor;
      const fst=(snap.floorStyle&&snap.floorStyle[r.id])||(r.id==="reception"||r.id==="rest"?"parke":"karo");
      const fl=mk(GEO.box, r.ok? (fst==="parke"? TM(texWood(),r.w/1.5,r.d/1.5,{roughness:.5}) : fst==="mermer"? TM(texMarble(),r.w/2,r.d/2,{color:new T.Color(shade(fc,.25)),roughness:.18,metalness:.05}) : fst==="hali"? TM(texCarpet(),r.w,r.d,{color:new T.Color(shade(fc,-.02)),roughness:1}) : TM(texTile(),r.w*1.5,r.d*1.5,{color:new T.Color(shade(fc,-.06)),roughness:.32})) : M("#c9cfd1",{roughness:.55}),r.w-.04,.03,r.d-.04,r.x+r.w/2,.125,r.y+r.d/2,null,false); fl.userData.room=r.id; fl.userData.keep=true; pickable.push(fl);
      const dr=r.door, hh=r.ok?.62:.25;
      const AC=accOf(r); const seg=(x,z,w,d)=>{ B(scene,w,.12,d,shade(AC,-.18),x,.12,z); if(r.ok){ mk(GEO.box,GLASS,w,.44,d,x,.24+.22,z,null,false); B(scene,w+(w>d?0:.04),.07,d+(d>w?0:.04),AC,x,.68,z,{roughness:.4}); } else B(scene,w,hh,d,"#cfd3d4",x,.12,z); };
      const DRS=DOORS(r), isDr=(side,k)=>DRS.some(o=>o.side===side&&o.k===k);
      for(let i=0;i<r.w;i++){
        if(!isDr("s",i) && !(r.id==="reception"&&r.y+r.d===D&&r.x+i===ent.x)) seg(r.x+i+.5,r.y+r.d-.03,1,.06);
        if(r.y>0 && !isDr("n",i)) seg(r.x+i+.5,r.y+.03,1,.06); }
      for(let j=0;j<r.d;j++){ if(!isDr("e",j)) seg(r.x+r.w-.03,r.y+j+.5,.06,1); if(r.x>0 && !isDr("w",j)) seg(r.x+.03,r.y+j+.5,.06,1); }
      if(r.ok && DRS[0] && r.id!=="reception") doorPlaque(r,DRS[0]);
      if(r.ok) DRS.forEach(dr=>{ const fcol=shade(accOf(r),-.12); if(dr.side==="s"||dr.side==="n"){ const z=dr.side==="s"? r.y+r.d-.03 : r.y+.03, x0=r.x+dr.k; B(scene,.07,.8,.1,fcol,x0+.04,.12,z); B(scene,.07,.8,.1,fcol,x0+.96,.12,z); B(scene,1,.07,.1,fcol,x0+.5,.86,z); }
        else { const x=dr.side==="e"? r.x+r.w-.03 : r.x+.03, z0=r.y+dr.k; B(scene,.1,.8,.07,fcol,x,.12,z0+.04); B(scene,.1,.8,.07,fcol,x,.12,z0+.96); B(scene,.1,.07,1,fcol,x,.86,z0+.5); } });
      anchors[r.id]=[r.x+r.w/2,1.2,r.y+r.d/2];
      if(r.ok && snap.mgr && snap.mgr.indexOf(r.id)>=0){ const sp=label("👔","#1c7562"); sp.position.set(r.x+r.w-.35,1.35,r.y+.35); sp.scale.multiplyScalar(.5); scene.add(sp); }
      if(r.ok) furnish(r);
      if(r.ok && snap.staff && snap.staff.length){ const usedS=USED_STAFF[r.id]||new Set(); const mine=snap.staff.filter(q=>q.dept===r.id && !usedS.has(q.id)); mine.slice(0,2).forEach((q,qi)=>{
        const ch=CH_SLOTS.filter(c=>c.room===r.id)[qi%Math.max(1,CH_SLOTS.filter(c=>c.room===r.id).length)];
        const px= ch? ch.x+(q.role==="hekim"?-.62:.62) : r.x+.5+((qi+r.x)%Math.max(1,r.w-1));
        const pz= ch? ch.z+(q.role==="hekim"?-.12:.14) : r.y+r.d-.6;
        const g=person(scene,Math.min(Math.max(px,r.x+.3),r.x+r.w-.3),Math.min(Math.max(pz,r.y+.3),r.y+r.d-.3), ch? (q.role==="hekim"?Math.PI/2:-Math.PI/2) : Math.PI, q.role==="hekim"?"dentist":"assistant",(q.name||"x").length*3+qi); g.position.y=.12; g.userData.dyn=true;
        LIVE.push({g,seed:(q.name||"x").length*3+qi,kind:q.role,lv:q.lv,st:ch||null,room:r.id,box:{x:r.x,y:r.y,w:r.w,d:r.d}});
        if(q.lv>=3){ const sp=label("★".repeat(Math.min(5,q.lv)),"#b8860b"); sp.position.set(Math.min(px,r.x+r.w-.5),1.55,pz); sp.scale.multiplyScalar(.45); scene.add(sp); } }); }
      if(JB && r.ok && (ROOM_DEF[r.id]||{}).tier===build) scene.children.slice(c0).forEach(o=>{ if(o.isLight||o.isSprite) return; o.userData.keep=true; if(!o.isMesh) o.userData.dyn=true; RISE.push({o,kind:"rise"}); });
    });
  }
  /* 🏗 ŞANTİYE: gelecek odaların kat planı (kesik çizgi + zemine yazı), sıradaki aşamanın iskelesi, malzemeler ve çalışan işçiler */
  const SITE={workers:[]};
  (function constructionSite(){
    if(!hasLand || snap.edit || RO) return;
    const lim=CLINIC_BUILDS.length, nextT=build+1;
    const locked=rooms.filter(r=>!r.ok);
    // zemin yüksekliği: arsa toprağı / şantiye döşemesi / kaba inşaat zemini
    const fy= !built? .05 : build<3? .105 : .14;
    const tierOf=r=>(ROOM_DEF[r.id]||{}).tier||1;
    // ---- kat planı: kesik çizgi ve zemine boyanmış oda adı
    const DK=night||sunset; const DASH=M(DK?"#ffffff":"#546e7a",{roughness:.8,transparent:true,opacity:DK?.78:.6}), DASH2=M(DK?"#ffd54f":"#ef6c00",{roughness:.8,transparent:true,opacity:.85});
    const planRooms= built? locked : rooms;
    planRooms.forEach(r=>{ const soon=tierOf(r)<=nextT, mat=soon? DASH2 : DASH, ins=.12;
      const x0=r.x+ins, x1=r.x+r.w-ins, z0=r.y+ins, z1=r.y+r.d-ins;
      const dashLine=(ax,az,bx,bz)=>{ const L=Math.hypot(bx-ax,bz-az), n=Math.max(1,Math.floor(L/.34)); for(let k=0;k<n;k++){ const t0=(k+.18)/n, t1=(k+.72)/n; const cx=ax+(bx-ax)*(t0+t1)/2, cz=az+(bz-az)*(t0+t1)/2, len=L*(t1-t0);
          const m=mk(GEO.box,mat,Math.abs(bx-ax)>.01?len:.05,.006,Math.abs(bz-az)>.01?len:.05,cx,fy+.004,cz,null,false); m.receiveShadow=false; } };
      dashLine(x0,z0,x1,z0); dashLine(x1,z0,x1,z1); dashLine(x1,z1,x0,z1); dashLine(x0,z1,x0,z0);
      // zemine yazı
      const nm=(ROOM_DEF[r.id]||{}).t||r.id, tr=tierOf(r);
      const cv=document.createElement("canvas"); cv.width=512; cv.height=200; const x=cv.getContext("2d");
      x.textAlign="center"; x.textBaseline="middle"; x.lineJoin="round";
      const ink=soon? (DK?"rgba(255,213,79,.96)":"rgba(230,81,0,.92)") : (DK?"rgba(255,255,255,.9)":"rgba(55,71,79,.82)"), halo=DK? "rgba(0,0,0,.35)" : "rgba(255,255,255,.55)";
      const txt=(t2,y)=>{ x.strokeStyle=halo; x.lineWidth=9; x.strokeText(t2,256,y); x.fillStyle=ink; x.fillText(t2,256,y); };
      let fs=58; x.font=`900 ${fs}px system-ui,sans-serif`; const up=nm.toLocaleUpperCase("tr-TR"); while(x.measureText(up).width>470 && fs>24){ fs-=4; x.font=`900 ${fs}px system-ui,sans-serif`; }
      txt(up,78); x.font="700 38px system-ui,sans-serif";
      txt(!built&&tr===1? "1. aşamada kurulur" : soon? `Sıradaki aşama · ${tr}. aşama` : `${tr}. aşamada açılır`,148);
      const tx=new T.CanvasTexture(cv); tx.encoding=T.sRGBEncoding; tx.anisotropy=4;
      const pw=Math.min(r.w-.35,3.2), ph=pw*200/512; if(pw>.6 && ph<r.d-.3){ const pl=new T.Mesh(new T.PlaneGeometry(pw,ph),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,toneMapped:false}));
        pl.rotation.x=-Math.PI/2; pl.position.set(r.x+r.w/2,fy+.008,r.y+r.d/2); pl.renderOrder=2; pl.userData.dyn=true; scene.add(pl); } });
    // ---- sıradaki aşamanın şantiyesi
    if(build>=lim) return;
    let target=rooms.filter(r=>tierOf(r)===nextT && !r.ok);
    if(!target.length) target=locked.slice().sort((a,b)=>tierOf(a)-tierOf(b)).slice(0,1);
    if(!target.length) return;
    const tr0=target[0];
    const SCF=M("#90a4ae",{metalness:.55,roughness:.35}), PLK=M("#c8a165",{roughness:.85}), NET=M("#43a047",{transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false});
    target.slice(0,2).forEach((r,ri)=>{ const x0=r.x+.08, x1=r.x+r.w-.08, z0=r.y+.08, z1=r.y+r.d-.08, H=1.45;
      const poles=[]; for(let x=x0;x<=x1+.001;x+=Math.max(.9,(x1-x0)/Math.ceil((x1-x0)/1.1))){ poles.push([x,z0],[x,z1]); }
      for(let z=z0+1;z<z1-.4;z+=1.1){ poles.push([x0,z],[x1,z]); }
      poles.forEach(([px,pz])=>Cy(scene,.022,H,SCF,px,fy,pz));
      [[x0,z0,x1,z0],[x0,z1,x1,z1]].forEach(([ax,az,bx,bz])=>{ [.62,H].forEach(hy=>{ B(scene,bx-ax,.035,.03,SCF,(ax+bx)/2,fy+hy,az); });
        B(scene,bx-ax,.035,.26,PLK,(ax+bx)/2,fy+.6,az+(az===z0?-.13:.13)); });
      [[x0,z0,x0,z1],[x1,z0,x1,z1]].forEach(([ax,az,bx,bz])=>{ [.62,H].forEach(hy=>{ B(scene,.03,.035,bz-az,SCF,ax,fy+hy,(az+bz)/2); }); });
      // çapraz destek ve güvenlik filesi
      for(let x=x0;x<x1-.5;x+=1.6){ const br=B(scene,.025,1.25,.025,SCF,x+.45,fy+.1,z1); br.rotation.z=.62; }
      const net=new T.Mesh(new T.PlaneGeometry(x1-x0,H),NET); net.position.set((x0+x1)/2,fy+H/2,z1+.02); net.userData.dyn=true; scene.add(net);
      // yükselen kaba duvar (tuğla), aşama aşama
      if(ri===0){ const BR=M("#c46a4a",{roughness:.9}), MOR=M("#d7ccc8",{roughness:1}); const wl=Math.min(x1-x0-.6,2.2), cx=(x0+x1)/2;
        for(let row=0;row<4;row++){ const n=Math.floor(wl/.24); for(let k=0;k<n-(row===3?3:0);k++) B(scene,.22,.1,.12,BR,cx-wl/2+.12+k*.24+(row%2?.12:0),fy+row*.115,z0+.55); }
        B(scene,wl+.1,.012,.13,MOR,cx,fy+.46,z0+.55); }
    });
    const cx=tr0.x+tr0.w/2, cz=tr0.y+tr0.d/2, pick=(dx,dz)=>[Math.min(Math.max(cx+dx,tr0.x+.35),tr0.x+tr0.w-.35), Math.min(Math.max(cz+dz,tr0.y+.35),tr0.y+tr0.d-.35)];
    const RX0=tr0.x+.08, RX1=tr0.x+tr0.w-.08, RZ0=tr0.y+.08, RZ1=tr0.y+tr0.d-.08, BIG=tr0.w*tr0.d>=10, WL=Math.min(RX1-RX0-.6,2.2);
    const at=(fx,fz)=>[RX0+(RX1-RX0)*fx, RZ0+(RZ1-RZ0)*fz];
    // malzemeler: tuğla paleti, kum yığını, çimento torbaları, beton karıştırıcı, dubalar
    { const [px,pz]=at(.2,.78), g=G(px,pz,.3); g.position.y=fy; B(g,.62,.08,.46,PLK,0,0,0); const BR=M("#c46a4a",{roughness:.9});
      for(let l=0;l<3;l++) for(let i=0;i<3;i++) for(let j=0;j<2;j++) B(g,.19,.1,.21,BR,-.2+i*.2,.08+l*.105,-.11+j*.22); blobAt(g,.8,.6,.8); }
    if(BIG){ const [px,pz]=at(.84,.8), g=G(px,pz,0); g.position.y=fy; const sand=new T.Mesh(GEO.cone,M("#d9b779",{roughness:1})); sand.scale.set(.42,.34,.36); sand.position.y=.17; g.add(sand);
      for(let k=0;k<3;k++){ const bg=RB(g,.32,.09,.2,.04,M("#eceff1",{roughness:.9}),-.55,.05+k*.095,-.15+k*.02); bg.rotation.y=k*.2; } blobAt(g,1,.7,.7); }
    const mixer=(()=>{ const [px,pz]=at(.86,BIG?.42:.72), g=G(px,pz,.6); g.position.y=fy; const OR=M("#f57c00",{roughness:.45}), DK=M("#37474f",{roughness:.5,metalness:.3});
      B(g,.5,.08,.3,DK,0,.12,0); [[-.2,.16],[.2,.16]].forEach(([x,z])=>{ const w=Cy(g,.1,.05,DK,x,.1,z); w.rotation.x=Math.PI/2; w.position.set(x,.1,z); });
      B(g,.05,.42,.05,DK,.22,.12,0); const drum=new T.Group(); drum.position.set(-.02,.5,0); drum.rotation.z=.55; g.add(drum);
      const d1=new T.Mesh(GEO.cyl,OR); d1.scale.set(.2,.24,.2); drum.add(d1); const d2=new T.Mesh(GEO.cone,OR); d2.scale.set(.2,.18,.2); d2.position.y=.21; drum.add(d2); const d3=new T.Mesh(GEO.cone,OR); d3.scale.set(.2,.14,.2); d3.position.y=-.19; d3.rotation.x=Math.PI; drum.add(d3);
      for(let k=0;k<4;k++){ const f=B(drum,.03,.36,.02,M("#e65100"),Math.cos(k*1.57)*.205,-.18,Math.sin(k*1.57)*.205); f.rotation.y=-k*1.57; }
      drum.userData.dyn=true; blobAt(g,.7,.5,.8); return drum; })();
    { const CN=M("#ff6d00",{roughness:.5}), WH=M("#ffffff",{roughness:.5}); [[RX0-.25,RZ1+.3],[RX1+.25,RZ1+.3]].forEach(([px,pz])=>{ const g=G(px,pz,0); g.position.y=fy; B(g,.2,.02,.2,M("#263238"),0,0,0); const c=new T.Mesh(GEO.cone,CN); c.scale.set(.08,.3,.08); c.position.y=.17; g.add(c); const s=new T.Mesh(GEO.cyl,WH); s.scale.set(.06,.04,.06); s.position.y=.2; g.add(s); }); }
    // şantiye tabelası
    { const px=Math.min(RX1-.5,RX0+.75), pz=RZ1+.32, g=G(px,pz,0); g.position.y=fy; [-.32,.32].forEach(dx=>Cy(g,.02,.9,"#5d4037",dx,0,0));
      const cv=document.createElement("canvas"); cv.width=256; cv.height=120; const x=cv.getContext("2d"); x.fillStyle="#fdd835"; x.fillRect(0,0,256,120); x.fillStyle="#212121";
      for(let k=0;k<9;k++){ x.beginPath(); x.moveTo(k*32,0); x.lineTo(k*32+16,0); x.lineTo(k*32-4,22); x.lineTo(k*32-20,22); x.fill(); }
      x.font="900 34px system-ui,sans-serif"; x.textAlign="center"; x.fillText("ŞANTİYE",128,58); x.font="700 21px system-ui,sans-serif"; x.fillText(`Aşama ${nextT}: ${CLINIC_BUILDS[build].t}`.slice(0,26),128,92);
      const tx=new T.CanvasTexture(cv); tx.encoding=T.sRGBEncoding; const pl=new T.Mesh(new T.PlaneGeometry(.78,.37),new T.MeshBasicMaterial({map:tx,toneMapped:false})); pl.position.set(0,.72,.012); g.add(pl); B(g,.8,.39,.02,"#424242",0,.535,0); }
    // gece: projektör direkleri
    if(night||sunset){ [[RX0-.2,RZ0-.2],[RX1+.2,RZ1+.2]].forEach(([px,pz])=>{ const g=G(px,pz,0); g.position.y=fy; Cy(g,.03,1.9,"#455a64",0,0,0); const hd=B(g,.24,.12,.1,"#37474f",0,1.86,0); B(g,.2,.09,.02,GLOW("#fff3c4",night?2.6:1.4),0,1.87,.06); poolAt(px,pz,1.9,"#ffe7a8"); }); }
    // ---- işçiler
    if(mob && Q3===0) return;
    const nW= mob? 2 : 3;
    const mkHammer=()=>{ const g=new T.Group(); const hd=new T.Mesh(GEO.cyl,M("#8d6e63",{roughness:.6})); hd.scale.set(.012,.17,.012); hd.rotation.x=Math.PI/2; hd.position.z=.05; g.add(hd); B(g,.03,.035,.075,M("#455a64",{metalness:.6,roughness:.35}),0,-.017,.135); g.position.set(0,-.25,.03); return g; };
    const mkBarrow=()=>{ const g=new T.Group(); const GR=M("#2e7d32",{roughness:.5}), DK=M("#263238",{roughness:.5});
      const tray=new T.Mesh(rbox(.36,.14,.44,.04),GR); tray.position.set(0,.3,.26); g.add(tray); B(g,.3,.02,.38,M("#9e9e9e",{roughness:1}),0,.37,.26);
      const wh=Cy(g,.08,.04,DK,0,0,0); wh.rotation.z=Math.PI/2; wh.position.set(0,.08,.52);
      [-.13,.13].forEach(x=>{ const hd=B(g,.025,.025,.62,DK,x,.33,.02); hd.rotation.x=.18; }); [-.13,.13].forEach(x=>B(g,.025,.18,.025,DK,x,.06,.12)); return {g,wheel:wh}; };
    for(let i=0;i<nW;i++){
      const kind= i===0? "hammer" : i===1? "barrow" : "brick";
      let px,pz,rot;
      const wz=RZ0+.55;
      if(kind==="hammer"){ px=cx-WL*.28; pz=Math.min(wz+.42,RZ1-.3); rot=Math.PI; }
      else if(kind==="barrow"){ px=RX0+.45; pz=Math.max(RZ1-.42,wz+1.1); rot=Math.PI/2; }
      else { px=cx+WL*.3; pz=Math.min(wz+.42,RZ1-.3); rot=Math.PI; }
      const p=person(scene,px,pz,rot,"worker",31+i*17); p.position.y=fy; p.userData.dyn=true; const c=p.userData.char;
      const W0={g:p,c,kind,t:Math.random()*3,seed:i};
      if(kind==="hammer"){ W0.tool=mkHammer(); c.fore[0].add(W0.tool); W0.wall=[px,pz-.55]; }
      if(kind==="barrow"){ const bw=mkBarrow(); p.add(bw.g); W0.bw=bw; W0.A=[RX0+.45,pz]; W0.B=[Math.max(RX0+.9,RX1-(BIG?1.15:.5)),pz]; W0.dir=1; W0.ph=0; }
      if(kind==="brick"){ const br=B(new T.Group(),.19,.09,.1,M("#c46a4a",{roughness:.9}),0,0,0); const bg=new T.Group(); bg.add(br); bg.position.set(0,-.27,.06); c.fore[1].add(bg); W0.brick=bg; }
      SITE.workers.push(W0);
    }
    const V1=new T.Vector3();
    TICKS.push((dt,now)=>{ const t=now/1000;
      if(mixer && !RM) mixer.rotation.y+=dt*2.4;
      SITE.workers.forEach(w=>{ const c=w.c; w.t+=dt;
        if(RM){ AN.stand(c,t,6,dt,0); return; }
        if(w.kind==="hammer"){ AN.stand(c,t,7,dt,0); const ph=(w.t*1.7)%1, up=ph<.62, k=up? ph/.62 : (ph-.62)/.38;
          const sx= up? -1.15-1.15*Math.sin(k*Math.PI/2) : -2.3+1.35*Math.sin(k*Math.PI/2), fx= up? -.35-1.25*k : -1.6+1.3*k;
          AN.arm(c,0,sx,0,-.12,fx,up?9:26,dt); AN.arm(c,1,-1.05,0,.25,-1.25,6,dt); c.spine.rotation.x+=(.2-c.spine.rotation.x)*AN.fk(5,dt); c.head.rotation.x+=(.35-c.head.rotation.x)*AN.fk(5,dt); }
        else if(w.kind==="brick"){ const ph=(w.t*.45)%1; AN.stand(c,t,6,dt,0); const bend= ph<.5? Math.sin(ph*2*Math.PI) : 0;
          c.spine.rotation.x+=((.15+bend*.6)-c.spine.rotation.x)*AN.fk(6,dt); AN.arm(c,1,-.9-bend*.5,0,.1,-.9+bend*.6,6,dt); AN.arm(c,0,-.7-bend*.5,0,-.1,-1+bend*.6,6,dt); w.brick.visible= ph<.75; }
        else if(w.kind==="barrow"){ const A=w.A, Bp=w.B, tg=w.dir>0? Bp : A, p=w.g.position, dx=tg[0]-p.x, dz=tg[1]-p.z, d=Math.hypot(dx,dz);
          if(w.pause>0){ w.pause-=dt; AN.stand(c,t,6,dt,0); AN.arm(c,0,-.55,0,-.12,-.25,6,dt); AN.arm(c,1,-.55,0,.12,-.25,6,dt); return; }
          if(d<.06){ w.dir*=-1; w.pause=1.2; return; }
          const sp=.55*Math.min(1,d*3), mv=Math.min(d,sp*dt); p.x+=dx/d*mv; p.z+=dz/d*mv; w.ph+=mv*7.3;
          w.g.rotation.y=AN.dang(w.g.rotation.y,Math.atan2(dx,dz),6,dt); AN.walk(c,w.ph,1,14,dt,true); AN.arm(c,0,-.55,0,-.12,-.25,8,dt); AN.arm(c,1,-.55,0,.12,-.25,8,dt);
          if(w.bw) w.bw.wheel.rotation.x+=mv/.08; } });
    });
  })();

  function furnish(r){
    const dr=r.door, used=new Set(); DOORS(r).forEach(o=>{ used.add(o.x+","+o.y); used.add((o.x-o.nx)+","+(o.y-o.ny)); });
    (C.decor||[]).forEach(dc=>{ const x=dc.x-snap.BX, y=dc.y-snap.BY; if(x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.d) used.add(x+","+y); });
    const content=[]; CLINIC_ITEMS.forEach(it=>{ const m=ISO_ITEM[it.id]; if(!m||m[0]!==r.id) return; const n=(C.owned&&C.owned[it.id])||0; const nn=(m[1]==="chair"||m[1]==="surgchair"||m[1]==="sofa"||m[1]==="staff")? n : Math.min(1,n); for(let k=0;k<nn;k++) content.push({it,shape:m[1],col:m[2]}); });
    let smalls=content.filter(c=>c.shape==="set"||c.shape==="device"), bigs=content.filter(c=>!(c.shape==="set"||c.shape==="device"));
    const rot= dr? ({s:0,n:Math.PI,e:Math.PI/2,w:-Math.PI/2})[dr.side] : 0;
    const back= dr? ({s:"n",n:"s",e:"w",w:"e"})[dr.side] : "n";
    if(["op1","op2","endo","perio","surgery","implant","lab","steri"].includes(r.id) && r.w>=2 && r.d>=2){
      const len=(back==="n"||back==="s")?r.w:r.d; const tiles=[]; for(let k=0;k<len;k++){ const t= back==="n"?[r.x+k,r.y]:back==="s"?[r.x+k,r.y+r.d-1]:back==="w"?[r.x,r.y+k]:[r.x+r.w-1,r.y+k]; if(!used.has(t.join(","))) tiles.push(t); }
      if(tiles.length){ const horiz=back==="n"||back==="s"; const xs=tiles.map(t=>t[0]), ys=tiles.map(t=>t[1]);
        const cx=horiz?(Math.min(...xs)+Math.max(...xs)+1)/2 : (back==="w"? r.x+.26 : r.x+r.w-.26), cz=horiz?(back==="n"? r.y+.26 : r.y+r.d-.26) : (Math.min(...ys)+Math.max(...ys)+1)/2;
        const cRot=back==="n"?0:back==="s"?Math.PI:back==="w"?Math.PI/2:-Math.PI/2; const g=G(cx,cz,cRot); g.position.y=.12; counter(g,tiles.length,"#d7dee1"); COUNTERS[r.id]={x:cx,z:cz,rot:cRot,len:tiles.length}; if(["op1","op2","endo","perio","surgery","implant"].includes(r.id) && tiles.length>=2) clinicKit(g,tiles.length);
        const sets=smalls.filter(c=>c.shape==="set"), devs=smalls.filter(c=>c.shape!=="set"); const slots=tiles.length*2; let si=0;
        const slotX=i=>-tiles.length/2+.25+i*.5;
        if(sets.length){ const lvS=Math.max(...sets.map(c=>itemLv3(c.it.id))); const tx=(slotX(0)+slotX(Math.min(1,slots-1)))/2; const o=new T.Group(); o.position.set(tx,.76,.02); g.add(o); instrTray(o,sets.map(c=>c.col||"#90a4ae"),lvS); si=Math.min(2,slots);
          sets.slice(0,Math.floor((tiles.length-.1)/.17)).forEach((c,i)=>B(g,.12,.09,.012,M(c.col||"#90a4ae",{roughness:.45}),-tiles.length/2+.16+i*.17,1.32,.064)); B(g,tiles.length-.04,.34,.008,GLASS,0,1.28,.075);
          const js=sets.map(c=>c.it.id).find(id=>JUSTUP&&JUSTUP.id===id); if(lvS>=2||js) lvFxSmall(g,lvS,tx,js||sets[0].it.id);
          if(sets[0]&&sets[0].it){ g.updateMatrixWorld(true); const wp=new T.Vector3(tx,.95,.02); g.localToWorld(wp); const pm=mk(GEO.box,M("#fff",{transparent:true,opacity:0}),.65,.5,.5,wp.x,wp.y,wp.z,null,false); pm.userData.item=sets[0].it.id; pm.userData.room=r.id; pm.userData.keep=true; pickable.push(pm); } }
        const onC=devs.slice(0,Math.max(0,slots-si)); onC.forEach((c,i)=>{ const sx0=slotX(si+i); const o=new T.Group(); o.position.set(sx0,.76,0); g.add(o); const lv=itemLv3(c.it.id); eqModel(o,c.it.id,c.col,lv); if(lv>=2||(JUSTUP&&JUSTUP.id===c.it.id)) lvFxSmall(g,lv,sx0,c.it.id);
          if(c.it&&c.it.id){ g.updateMatrixWorld(true); const wp=new T.Vector3(sx0,.98,0); g.localToWorld(wp); const pm=mk(GEO.box,M("#fff",{transparent:true,opacity:0}),.46,.52,.46,wp.x,wp.y,wp.z,null,false); pm.userData.item=c.it.id; pm.userData.room=r.id; pm.userData.keep=true; pickable.push(pm); } });
        smalls=devs.slice(onC.length); tiles.forEach(t=>used.add(t.join(","))); } }
    ROOMBOX[r.id]={x:r.x,y:r.y,w:r.w,d:r.d};
    const free=[]; for(let j=0;j<r.d;j++) for(let i=0;i<r.w;i++){ const t=[r.x+i,r.y+j]; if(!used.has(t.join(","))) free.push(t); }
    DOORS(r).forEach(o=>{ const di=free.findIndex(t=>t[0]===o.x&&t[1]===o.y); if(di>=0) free.splice(di,1); });
    const dx0=dr?dr.x:r.x, dy0=dr?dr.y:r.y; free.sort((a,b)=>(Math.abs(b[0]-dx0)+Math.abs(b[1]-dy0))-(Math.abs(a[0]-dx0)+Math.abs(a[1]-dy0)));
    const take=()=>{ const t=free.shift(); if(t) OCC.add(t[0]+","+t[1]); return t; }; let seed=r.x*7+r.y*3;
    const at=(t,ro)=>{ const g=G(t[0]+.5,t[1]+.5,ro==null?rot:ro); g.position.y=.12; return g; };
    const pick=(t,id)=>{ if(!id||!t) return; const m=mk(GEO.box,M("#fff",{transparent:true,opacity:0}),.98,1.5,.98,t[0]+.5,.75,t[1]+.5,null,false); m.userData.item=id; m.userData.room=r.id; m.userData.keep=true; pickable.push(m); };
    if(r.id==="reception"){ bigs=bigs.filter(c=>c.shape!=="sofa"&&c.shape!=="staff");
      const inRr=(x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.d, inR=inRr;
      const fH=(x,y)=>free.some(t=>t[0]===x&&t[1]===y);
      const RDR=DOORS(r), entInside=inRr(ent.x,D-1);
      let dk=null;
      const tryDesk=(strict)=>{ for(let i=0;i<free.length&&!dk;i++){ const a=free[i]; if(!fH(a[0]+1,a[1])) continue;
          if(strict && !(inRr(a[0],a[1]-1)&&inRr(a[0]+1,a[1]-1)&&inRr(a[0],a[1]+1)&&inRr(a[0]+1,a[1]+1))) continue;
          if(RDR.some(o=>Math.abs(a[1]-o.y)+Math.min(Math.abs(a[0]-o.x),Math.abs(a[0]+1-o.x))<=1)) continue;
          if(entInside && Math.abs(a[1]-(D-1))+Math.min(Math.abs(a[0]-ent.x),Math.abs(a[0]+1-ent.x))<=1) continue;
          dk=a; const j=free.findIndex(t=>t[0]===a[0]+1&&t[1]===a[1]); free.splice(Math.max(i,j),1); free.splice(Math.min(i,j),1); } };
      tryDesk(true); if(!dk) tryDesk(false);
      if(dk){ const g=G(dk[0]+1,dk[1]+.5,0); g.position.y=.12; deskR(g); blobAt(g,2.2,.8,.9); if(night||sunset){ poolAt(dk[0]+1.9,dk[1]+.6,1.3,"#ffc977"); poolAt(dk[0]+1,dk[1]+1.1,1.1,"#ffd89a"); }
        BLOCK.add(dk[0]+","+dk[1]); BLOCK.add((dk[0]+1)+","+dk[1]);
        const nsec=Math.max(1,(snap.staff||[]).filter(q=>q.role==="sekreter").length);
        for(let k=0;k<Math.min(3,nsec);k++){ const px=(k-(Math.min(3,nsec)-1)/2)*.62; const pr=person(g,px,-.62,0,"desk",3+k*7); pr.userData.dyn=true; g.userData.dyn=true; B(g,.34,.018,.11,"#eceff1",px,.77,-.24); B(g,.3,.004,.08,"#90a4ae",px,.79,-.24); LIVE.push({g:pr,seed:3+k*7,kind:"desk"}); }
        /* bankonun önünde kabul tabelası */
        { const S=CANV(256,48), x=S.ctx; x.fillStyle="#1c7562"; x.fillRect(0,0,256,48); x.fillStyle="#fff"; x.font="800 26px system-ui,sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText("KABUL · DANIŞMA",128,26); S.tx.needsUpdate=true;
          RB(g,.84,.17,.02,.01,M("#155e50",{roughness:.4}),0,.36,.252); const pl=new T.Mesh(new T.PlaneGeometry(.8,.15),new T.MeshBasicMaterial({map:S.tx,toneMapped:false})); pl.position.set(0,.445,.274); g.add(pl); }
        DESKP={x:dk[0]+1,z:dk[1]+.5,sx:dk[0]+1,sz:dk[1]+1.42,tile:[dk[0],dk[1]+1],row:dk[1]}; }
      const W0=(C.owned&&C.owned.waiting)||0, area=r.w*r.d;
      const nS=Math.max(2,Math.min(8,2+W0+(area>=28?1:0)+(area>=36?1:0)));
      // dolaşım yolu: giriş ↔ banko önü ↔ oda kapıları mobilyasız kalır
      const RES=new Set(); const front=dk? [[dk[0],dk[1]+1],[dk[0]+1,dk[1]+1]].filter(t=>inR(t[0],t[1])) : [];
      front.forEach(t=>RES.add(t.join(",")));
      if(dk){ [[dk[0],dk[1]-1],[dk[0]+1,dk[1]-1]].forEach(t=>{ if(inR(t[0],t[1])){ RES.add(t.join(",")); BLOCK.add(t.join(",")); } }); }
      const entIn=[ent.x,D-1];
      const keyPts=[entInside?entIn:null].concat(RDR.map(o=>[o.x,o.y]).filter(p=>inR(p[0],p[1])), [front[0]||null]).filter(Boolean);
      for(let i=0;i<keyPts.length;i++) for(let j=i+1;j<keyPts.length;j++){ const pth=gridPath(keyPts[i],keyPts[j],(x,y)=>inR(x,y)&&!BLOCK.has(x+","+y)&&!OCC.has(x+","+y)); if(pth) pth.forEach(t=>RES.add(t.join(","))); }
      if(entInside){ RES.add(ent.x+","+(D-2)); }
      for(let i=free.length-1;i>=0;i--) if(RES.has(free[i].join(","))) free.splice(i,1);
      const wallDir=t=>{ const [x,y]=t; if(!inR(x,y-1)) return 0; if(!inR(x,y+1)) return Math.PI; if(!inR(x-1,y)) return Math.PI/2; if(!inR(x+1,y)) return -Math.PI/2; return null; };
      const walls=t=>[[0,-1],[0,1],[-1,0],[1,0]].filter(([a,b])=>!inR(t[0]+a,t[1]+b)).length;
      const nearDoor=t=> RDR.some(o=>Math.abs(t[0]-o.x)+Math.abs(t[1]-o.y)<=1) || (entInside && Math.abs(t[0]-ent.x)+Math.abs(t[1]-(D-1))<=1);
      const N4=[[1,0],[-1,0],[0,1],[0,-1]];
      const reserveAccess=t=>{ if(N4.some(([a,b])=>RES.has((t[0]+a)+","+(t[1]+b)))) return true;
        for(const [a,b] of N4){ const n=[t[0]+a,t[1]+b]; if(!inR(n[0],n[1])||BLOCK.has(n.join(","))||OCC.has(n.join(","))) continue;
          const tgt=keyPts[0]||front[0]; if(!tgt) continue; const pth=gridPath(n,tgt,(x,y)=>inR(x,y)&&!BLOCK.has(x+","+y)&&!OCC.has(x+","+y)&&!(x===t[0]&&y===t[1]));
          if(pth){ pth.forEach(q=>{ RES.add(q.join(",")); const i=free.findIndex(f=>f[0]===q[0]&&f[1]===q[1]); if(i>=0) free.splice(i,1); }); return true; } }
        return false; };
      const okAllSeats=()=>SEATS.every(se=>{ const st=se.tile; return N4.some(([a,b])=>{ const n=[st[0]+a,st[1]+b]; return inR(n[0],n[1]) && !OCC.has(n.join(",")) && !BLOCK.has(n.join(",")); }); });
      /* koltuklar: duvar boyunca sıra koltuk; sıralar kesintisiz olsun diye duvar komşusu tercih edilir */
      const seatT=[];
      const takeSeat=()=>{ let bi=-1, bs=-1e9;
        for(let i=0;i<free.length;i++){ const t=free[i]; if(wallDir(t)==null||nearDoor(t)) continue; let sc=-i*.01;
          seatT.forEach(q=>{ const d=Math.abs(q[0]-t[0])+Math.abs(q[1]-t[1]); if(d===1&&wallDir(q)===wallDir(t)) sc+=3; });
          if(walls(t)>=2) sc-=1.5; if(sc>bs){ bs=sc; bi=i; } }
        if(bi<0) return null; const t=free.splice(bi,1)[0]; if(!reserveAccess(t)){ return null; } OCC.add(t.join(",")); seatT.push(t); return t; };
      const SEATCOL=["#3aa69b","#3aa69b","#e9a23b","#3aa69b","#5c8fd6"];
      for(let k=0;k<nS;k++){ const t=takeSeat(); if(!t) break; const rr=wallDir(t)==null? 0 : wallDir(t); const g=at(t,rr); waitBench(g,SEATCOL[k%SEATCOL.length]); blobAt(g,1.0,.6,.8);
        const off=(dx,dz)=>[t[0]+.5+dx*Math.cos(rr)+dz*Math.sin(rr), t[1]+.5-dx*Math.sin(rr)+dz*Math.cos(rr)];
        [-.215,.215].forEach((dx,si)=>{ const q=off(dx,.06); if(!ANIM && (k+si)%2===0) person(g,dx,.06,0,"patient",seed+k*2+si,true); else SEATS.push({x:q[0],z:q[1],tile:t,busy:false,rot:rr}); }); }
      const safeTake=(pref)=>{ const order=free.map((t,i)=>({t,i,s:pref?pref(t):0})).sort((a,b)=>b.s-a.s||a.i-b.i);
        for(const o of order){ const t=o.t; if(o.s<=-50) continue; const k2=t.join(","); OCC.add(k2); if(okAllSeats()){ free.splice(free.indexOf(t),1); return t; } OCC.delete(k2); } return null; };
      const sc0=seatT.length? [seatT.reduce((a,t)=>a+t[0],0)/seatT.length+.5, seatT.reduce((a,t)=>a+t[1],0)/seatT.length+.5] : [r.x+r.w/2,r.y+r.d/2];
      const faceScore=t=>{ const rr=wallDir(t); if(rr==null||nearDoor(t)) return -99; const fx=Math.sin(rr), fz=Math.cos(rr), vx=sc0[0]-(t[0]+.5), vz=sc0[1]-(t[1]+.5), L=Math.hypot(vx,vz)||1; return (fx*vx+fz*vz)/L*3+Math.min(3,L)*.6; };
      const wallOnly=t=>(wallDir(t)==null||nearDoor(t))? -99 : 0;
      /* TV duvarı: oturanların karşısına */
      const RU=C.recUp||{};
      const tvT=safeTake(faceScore); if(tvT){ const g=at(tvT,wallDir(tvT)); const tv=tvWall(g); if(RU.tv){ tv.g? tv.g.scale.setScalar(1.18) : g.scale.set(1.16,1.16,1.05); const sb=B(g,.62,.06,.08,M("#263238",{roughness:.4}),0,.62,-.3); sb.castShadow=false; [-.42,.42].forEach(dx=>{ RB(g,.12,.5,.12,.03,M("#37474f",{roughness:.45}),dx,.25,-.3); Sp(g,.035,M("#90a4ae",{metalness:.5,roughness:.3}),dx,.42,-.24); }); } blobAt(g,1,.5,.7); if(ANIM) REC.tv={S:tv.S,hands:tv.hands,pos:[tvT[0]+.5,tvT[1]+.5],t:0}; }
      /* sıra ekranı: bankonun yanında ayaklı dijital pano, oturanlara dönük */
      if(ANIM && dk){ const side=inR(dk[0]+2,dk[1])&&!BLOCK.has((dk[0]+2)+","+dk[1])? 1 : inR(dk[0]-1,dk[1])&&!BLOCK.has((dk[0]-1)+","+dk[1])? -1 : 0;
        if(side){ const bx=dk[0]+1+side*1.13, bz=dk[1]+.42, g=G(bx,bz,Math.atan2(sc0[0]-bx,sc0[1]-bz)); g.position.y=.12; const qb=qBoard(g); REC.q={S:qb.S,list:[],flash:0,dirty:true}; } }
      /* sıra fişi kioskı: girişin yanında */
      if(entInside && ANIM){ const cand=[[ent.x-1,D-1],[ent.x+1,D-1],[ent.x-1,D-2],[ent.x+1,D-2]].filter(p=>inR(p[0],p[1])&&fH(p[0],p[1]));
        for(const p of cand){ const k2=p.join(","); OCC.add(k2); if(okAllSeats()){ free.splice(free.findIndex(t=>t[0]===p[0]&&t[1]===p[1]),1);
            const ry=p[0]<ent.x? Math.PI/2 : -Math.PI/2, g=at(p,ry); const ki=kioskM(g); g.position.x+= (p[0]<ent.x? .22 : -.22);
            REC.kiosk={x:g.position.x+(p[0]<ent.x? .42 : -.42), z:p[1]+.5, face:ry+Math.PI, tk:ki.tk, kx:g.position.x, kz:p[1]+.5}; break; } OCC.delete(k2); } }
      /* çocuk köşesi: bankodan uzak köşe */
      const kidT=safeTake(t=>{ if(nearDoor(t)) return -99; const dd=dk? Math.abs(t[0]-dk[0])+Math.abs(t[1]-dk[1]) : 3; return walls(t)*2+dd*.4; });
      if(kidT){ const g=at(kidT,0); if((C.recUp||{}).oyun) playCorner(g); else kidsCorner(g); if(ANIM){ [[-.1,.12,-.75,0],[.2,.14,.55,1]].forEach(([dx,dz,ry,k])=>SEATS.push({x:kidT[0]+.5+dx,z:kidT[1]+.5+dz,tile:kidT,busy:false,rot:ry,kid:true,toy:k? [kidT[0]+.82,kidT[1]+.8] : [kidT[0]+.24,kidT[1]+.82]})); } }
      /* su sebili, akvaryum, dergilik, bitkiler */
      const wcT=safeTake(t=>wallOnly(t)>-50? 2-Math.min(4,Math.hypot(t[0]+.5-sc0[0],t[1]+.5-sc0[1])) : -99); if(wcT){ const rr=wallDir(wcT), g=at(wcT,rr); waterCooler(g); blobAt(g,.5,.5,.8); if(ANIM) REC.water={x:wcT[0]+.5+Math.sin(rr)*.12, z:wcT[1]+.5+Math.cos(rr)*.12, face:rr+Math.PI, tile:wcT, sx:wcT[0]+.5+Math.sin(rr)*.62, sz:wcT[1]+.5+Math.cos(rr)*.62}; }
      if(wcT && RU.su){ const rr=wallDir(wcT), g=at(wcT,rr); const cp=G(.3,-.32,0,g); RB(cp,.13,.34,.12,.03,M("#eceff1",{roughness:.35}),0,.62,0); for(let k=0;k<5;k++) Cy(cp,.04,.02,M("#ffffff",{roughness:.5}),0,.5+k*.022,.08); B(cp,.16,.03,.14,M("#90a4ae",{roughness:.4}),0,.46,0); if(REC.water) REC.water.fast=true; }
      const aqT=safeTake(wallOnly); if(aqT){ const g=at(aqT,wallDir(aqT)); const aq=aquariumM(g); if(RU.akvaryum){ g.scale.set(1.22,1.25,1.12); const lt=B(g,.9,.03,.32,GLOW("#b3e5fc",night?2.2:1.2),0,1.02,-.22); lt.castShadow=false; if(night) poolAt(aqT[0]+.5,aqT[1]+.5,1.4,"#9fd8ff"); } blobAt(g,1,.5,.8); if(ANIM) REC.aq=aq; }
      const mgT=safeTake(wallOnly); if(mgT){ if(RU.dergilik){ const g2=decorNew("kitaplik",mgT[0]+.5,mgT[1]+.5); g2.rotation.y=wallDir(mgT)||0; blobAt(g2,.9,.4,.8); } else { const g=at(mgT,wallDir(mgT)); magRack(g); blobAt(g,.6,.4,.8); } }
      /* 🛋 bekleme salonu yükseltmeleri: satın alınan donanım boş duvar/köşe kutucuklarına yerleşir */
      const recPut=(k,pref)=>{ const t2=safeTake(pref)||safeTake(t=>nearDoor(t)? -99 : 1-Math.min(3,Math.hypot(t[0]+.5-sc0[0],t[1]+.5-sc0[1]))*.1); if(!t2) return null; const rr=wallDir(t2);
        const g2=decorNew(k,t2[0]+.5,t2[1]+.5); g2.rotation.y=rr!=null? rr : Math.atan2(sc0[0]-(t2[0]+.5),sc0[1]-(t2[1]+.5)); blobAt(g2,.8,.6,.8); return g2; };
      const nearKid=t=>{ if(nearDoor(t)) return -99; return kidT? 4-Math.abs(t[0]-kidT[0])-Math.abs(t[1]-kidT[1]) : walls(t); };
      if(RU.kahve) recPut("kahve",wallOnly);
      if(RU.oyun && !kidT) recPut("oyun",nearKid);
      if(RU.boyama) recPut("boyama",nearKid);
      if(RU.dergilik && !mgT) recPut("kitaplik",wallOnly);
      for(let k=0;k<2;k++){ const tp2=safeTake(t=>walls(t)>=2&&!nearDoor(t)? 2 : -99); if(!tp2) break; const g3=at(tp2,0); plant(g3,1.5); blobAt(g3,.6,.6,1); }
      const tt=safeTake(t=>wallDir(t)==null? 1 : -99); if(tt){ const g2=at(tt,0); rug(g2); coffeeTable(g2); blobAt(g2,.8,.8,.8); }
    }
    if(r.id==="rest"){
      const inR=(x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.d, N4=[[1,0],[-1,0],[0,1],[0,-1]];
      const RDR=DOORS(r); const RES=new Set(RDR.map(o=>o.x+","+o.y));
      const ctr=[Math.floor(r.x+r.w/2-.01),Math.floor(r.y+r.d/2-.01)]; if(inR(ctr[0],ctr[1])) RES.add(ctr.join(","));
      RDR.forEach(o=>{ const p=gridPath([o.x,o.y],ctr,(x,y)=>inR(x,y)); if(p) p.forEach(q=>RES.add(q.join(","))); });
      for(let i=free.length-1;i>=0;i--) if(RES.has(free[i].join(","))) free.splice(i,1);
      const wallDir=t=>{ const [x,y]=t; if(!inR(x,y-1)) return 0; if(!inR(x,y+1)) return Math.PI; if(!inR(x-1,y)) return Math.PI/2; if(!inR(x+1,y)) return -Math.PI/2; return null; };
      const walls=t=>N4.filter(([a,b])=>!inR(t[0]+a,t[1]+b)).length;
      const nextRES=t=>N4.some(([a,b])=>RES.has((t[0]+a)+","+(t[1]+b)));
      const takeP=pref=>{ let bi=-1, bs=-1e9; free.forEach((t,i)=>{ const s0=pref(t); if(s0>bs){ bs=s0; bi=i; } }); if(bi<0||bs<=-50) return null; const t=free.splice(bi,1)[0]; OCC.add(t.join(",")); return t; };
      const spots=[], REST0={spots,room:r.id,box:{x:r.x,y:r.y,w:r.w,d:r.d}};
      const off=(t,rr,dx,dz)=>[t[0]+.5+dx*Math.cos(rr)+dz*Math.sin(rr), t[1]+.5-dx*Math.sin(rr)+dz*Math.cos(rr)];
      /* mutfak tezgâhı ve kahve makinesi */
      const kt=takeP(t=>wallDir(t)!=null&&nextRES(t)? 3-walls(t) : -99);
      if(kt){ const rr=wallDir(kt), g=at(kt,rr); const K=kitchenette(g); blobAt(g,1,.6,.8); const sp=off(kt,rr,-.24,.66); REST0.coffee={x:sp[0],z:sp[1],face:rr+Math.PI,busy:null,steam:K.steam,cupW:off(kt,rr,-.24,-.08),g}; }
      /* kanepe */
      const st=takeP(t=>wallDir(t)!=null&&nextRES(t)? 2-walls(t)*.5 : -99);
      if(st){ const rr=wallDir(st), g=at(st,rr); sofa(g,"#9c7b5a"); blobAt(g,1.1,.75,.9); [-.2,.22].forEach(dx=>{ const q=off(st,rr,dx,.05); spots.push({x:q[0],z:q[1],rot:rr,kind:"sofa",busy:null,tile:st}); }); }
      /* masa ve iki sandalye */
      const tt=takeP(t=>nextRES(t)? 1+(wallDir(t)==null?.5:0) : -99);
      if(tt){ const g=at(tt,0); restTable(g); blobAt(g,.9,.9,.8); [[0,-.48,0],[.48,0,-Math.PI/2]].forEach(([dx,dz,ry])=>spots.push({x:tt[0]+.5+dx,z:tt[1]+.5+dz,rot:ry,kind:"chair",busy:null,tile:tt,hy:.42})); }
      /* dolaplar, buzdolabı, pano, bitki köşelere */
      const lt=takeP(t=>wallDir(t)!=null? walls(t) : -99); if(lt){ const g=at(lt,wallDir(lt)); lockersM(g); blobAt(g,.95,.5,.8); }
      const ft=takeP(t=>wallDir(t)!=null? walls(t) : -99); if(ft){ const g=at(ft,wallDir(ft)); fridgeM(g); blobAt(g,.6,.6,.8); }
      const bt=takeP(t=>wallDir(t)!=null? 1 : -99); if(bt){ const g=at(bt,wallDir(bt)); corkBoard(g); }
      const pt=takeP(t=>walls(t)>=2? 1 : -99); if(pt){ const g=at(pt,0); plant(g,1.3); blobAt(g,.6,.6,1); }
      if(night||sunset) poolAt(r.x+r.w/2,r.y+r.d/2,1.2,"#ffd59a");
      if(spots.length) REST=REST0;
    }
    const chairCol={endo:"#4a90c2",perio:"#d4a017",surgery:"#c0392b",implant:"#8e5bd6",op1:"#2aa58f",op2:"#3b82c4"}[r.id];
    let chairs=bigs.filter(c=>c.shape==="chair"||c.shape==="surgchair"); bigs=bigs.filter(c=>!(c.shape==="chair"||c.shape==="surgchair"));
    if(["endo","perio","surgery","implant"].includes(r.id) && content.length && !chairs.length) chairs=[{shape:"chair",col:chairCol,it:{}}];
    const chT=[];
    const mineSt=(snap.staff||[]).filter(q=>q.dept===r.id), mineH=mineSt.filter(q=>q.role==="hekim"), mineA=mineSt.filter(q=>q.role==="asistan"), usedStaff=USED_STAFF[r.id]=new Set();
    /* koltuklar: üst üste binmesin, duvardan taşmasın, aralarında hekime yer kalsın */
    const cRr=Math.cos(rot), sRr=Math.sin(rot), uOf=(x,z)=>x*sRr+z*cRr, vOf=(x,z)=>x*cRr-z*sRr;
    const uLo=Math.min(uOf(r.x,r.y),uOf(r.x+r.w,r.y+r.d)), uHi=Math.max(uOf(r.x,r.y),uOf(r.x+r.w,r.y+r.d)), chosenC=[];
    const takeChair=()=>{ let bi=-1, bs=-1e9, bsh=0;
      for(let i=0;i<free.length;i++){ const t=free[i], u=uOf(t[0]+.5,t[1]+.5), v=vOf(t[0]+.5,t[1]+.5);
        const smin=uLo+.04-(u-.85), smax=uHi-.04-(u+.7), sh= smin<=smax? Math.max(smin,Math.min(smax,0)) : (smin+smax)/2; if(Math.abs(sh)>.45) continue;
        let sc=-i*.02-Math.abs(sh)*2, bad=false;
        for(const q of chosenC){ const du=Math.abs(u+sh-q.u), dv=Math.abs(v-q.v); if(du<1.6&&dv<.7){ bad=true; break; } if(du<1.6&&dv<1.62) sc-=6; }
        if(!bad && sc>bs){ bs=sc; bi=i; bsh=sh; } }
      let t; if(bi<0){ t=take(); bsh=0; } else { t=free.splice(bi,1)[0]; OCC.add(t[0]+","+t[1]); }
      if(t){ t.sh=[sRr*bsh,cRr*bsh]; chosenC.push({u:uOf(t[0]+.5,t[1]+.5)+bsh,v:vOf(t[0]+.5,t[1]+.5)}); } return t; };
    const chTiles=chairs.map(()=>takeChair()), chW=chTiles.filter(Boolean).map(tt=>({x:tt[0]+.5+tt.sh[0],z:tt[1]+.5+tt.sh[1]})), stPts=[];
    chairs.forEach((c,i)=>{ const t=chTiles[i]; if(!t) return; chT.push(t); const g=at(t); g.position.x+=t.sh[0]; g.position.z+=t.sh[1]; pick(t,(c.it&&c.it.id)||"unit"); let chg=null; { const clv=itemLv3((c.it&&c.it.id)||"unit"), cc0=c.col||chairCol||"#2aa58f", cc=clv<=1? shade(cc0,.4) : clv===4? shade(cc0,-.12) : clv>=5? shade(cc0,-.38) : cc0; chg=dentalChair(g,cc,c.shape==="surgchair"||r.id==="surgery",clv); lvSkin(g.children[g.children.length-1],clv,null,true); } blobAt(g,1.15,1.35,1); if(night||sunset) poolAt(t[0]+.5,t[1]+.4,.75,"#f4fbff");
      const live=ANIM && dr; if(live) CH_SLOTS.push({x:t[0]+.5+t.sh[0],z:t[1]+.5+t.sh[1],rot,door:dr,busy:false,room:r.id,lv:1,tile:[t[0],t[1]]});
      if(!live && (seed+i)%3!==2) lyingPatient(g,seed+i);
      const cl=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
      const cxw=t[0]+.5+t.sh[0], czw=t[1]+.5+t.sh[1], cR=Math.cos(rot), sR=Math.sin(rot);
      const L2W=(lx,lz)=>[cxw+lx*cR+lz*sR, czw-lx*sR+lz*cR];
      const inRm=(p,m)=>p[0]>=r.x+m&&p[0]<=r.x+r.w-m&&p[1]>=r.y+m&&p[1]<=r.y+r.d-m;
      /* hekim taburede 10-11 yönünde, asistan 2-3 yönünde; sığmazsa ayna ya da başın arkası; komşu koltuk ve personelle çakışmaz */
      const axD=(w,ch)=>{ const dx=w[0]-ch.x, dz=w[1]-ch.z, lz=dx*sR+dz*cR, lx=dx*cR-dz*sR; return Math.hypot(lx, lz-Math.max(-.85,Math.min(.7,lz))); };
      const okAt=lp=>{ const w=L2W(lp[0],lp[1]); if(!inRm(w,.2)) return false; if(!(Math.abs(lp[0])>.44 || lp[1]<-.98 || lp[1]>.95)) return false;
        if(chW.some(ch=>(ch.x!==cxw||ch.z!==czw) && axD(w,ch)<.52)) return false; return stPts.every(q=>Math.hypot(q[0]-w[0],q[1]-w[1])>.46); };
      const CAND=[[1,[-.6,-.6],[.64,.08]],[-1,[.68,-.44],[-.7,.04]],[1,[-.6,-.6],[.24,-1.02]],[-1,[.68,-.44],[-.26,-1.02]],[-1,[.26,-1.02],[-.7,.04]],[1,[-.24,-1.02],[.28,-1.02]],[1,[-.6,-.6],[-.62,.66]],[-1,[.68,-.44],[.66,.66]],[1,[-.6,-.6],[-.74,.28]],[-1,[.68,-.44],[.76,.3]],[1,[-.5,-.42],[-.72,.36]],[-1,[.52,-.38],[.74,.36]]];
      let sx=1, dL=null, aL=null;
      for(const [s0,d0,a0] of CAND){ if(okAt(d0)&&okAt(a0)&&Math.hypot(d0[0]-a0[0],d0[1]-a0[1])>.46){ sx=s0; dL=d0; aL=a0; break; } }
      if(!dL){ for(const d0 of [[-.6,-.6],[.68,-.44],[-.24,-1.02],[.26,-1.02]]){ if(okAt(d0)){ dL=d0; sx=d0[0]<0?1:-1; break; } } }
      /* sıkışık odada koltuk hekimsiz kalmasın: daha dar payla bir kez daha dene */
      if(!dL){ const okR=lp=>{ const w=L2W(lp[0],lp[1]); if(!inRm(w,.13)) return false; if(chW.some(ch=>(ch.x!==cxw||ch.z!==czw) && axD(w,ch)<.31)) return false; return stPts.every(q=>Math.hypot(q[0]-w[0],q[1]-w[1])>.36); };
        for(const d0 of [[-.58,-.62],[.62,-.5],[-.5,-.42],[.52,-.38],[0,-1.04],[-.32,-1.0],[.32,-1.0],[-.5,-.2],[.5,-.2]]){ if(okR(d0)){ dL=d0; sx=d0[0]<=0?1:-1; break; } } }
      if(dL) stPts.push(L2W(dL[0],dL[1])); if(aL) stPts.push(L2W(aL[0],aL[1]));
      const qH=dL? (mineH[i]||null) : null, qA=aL? (mineA[i]||null) : null; if(qH) usedStaff.add(qH.id); if(qA) usedStaff.add(qA.id);
      const sdH=qH? (qH.name||"x").length*3+i : seed+i, sdA=qA? (qA.name||"x").length*3+i+1 : seed+i+1;
      const hY=(lx,lz)=>Math.atan2(0-lx,-.45-lz);
      const tool=(par,parts)=>{ const o=new T.Group(); par.add(o); parts(o); o.traverse(m=>{ if(m.isMesh){ m.castShadow=false; } }); return o; };
      let dd=null, aa=null, C1=null, C2=null, HP=null, MR=null, SU=null, SY=null;
      let stl=null; if(dL){ stl=new T.Group(); stl.position.set(dL[0],0,dL[1]); g.add(stl); stl.userData.dyn=true;
        for(let k=0;k<5;k++){ const a=k/5*Math.PI*2; const lg=B(stl,.2,.02,.03,"#455a64",Math.cos(a)*.1,.03,Math.sin(a)*.1); lg.rotation.y=-a; Sp(stl,.022,"#263238",Math.cos(a)*.2,.022,Math.sin(a)*.2); }
        Cy(stl,.022,.36,"#b0bec5",0,.04,0); Cy(stl,.15,.06,chairCol||"#2aa58f",0,.38,0);
        dd=person(g,dL[0],dL[1],hY(dL[0],dL[1]),"dentist",sdH); dd.userData.dyn=true; C1=dd.userData.char; stl.userData.follow=dd;
        if(C1){ HP=tool(C1.fore[0],o=>{ o.position.set(0,-.24,.03); o.rotation.x=.55; Cy(o,.012,.13,"#eceff1",0,-.13,0); Cy(o,.016,.03,"#90a4ae",0,0,0); const hd=Cy(o,.012,.035,"#cfd8dc",0,-.15,.012); hd.rotation.x=Math.PI/2; });
          MR=tool(C1.fore[1],o=>{ o.position.set(0,-.24,.03); o.rotation.x=.6; Cy(o,.006,.12,"#cfd8dc",0,-.12,0); const ds=Cy(o,.017,.004,"#e1f5fe",0,-.125,.012); ds.rotation.x=Math.PI/2-.4; }); }
        if(qH && qH.lv>=3){ const sp=label("★".repeat(Math.min(5,qH.lv)),"#b8860b"); const p=L2W(dL[0],dL[1]); sp.position.set(p[0],1.45,p[1]); sp.scale.multiplyScalar(.42); scene.add(sp); } }
      if(aL){ aa=person(g,aL[0],aL[1],hY(aL[0],aL[1]),"assistant",sdA); aa.userData.dyn=true; C2=aa.userData.char;
        if(C2){ SU=tool(C2.fore[1],o=>{ o.position.set(0,-.24,.03); o.rotation.x=.45; Cy(o,.011,.12,"#fafafa",0,-.12,0); Cy(o,.013,.03,"#1e88e5",0,0,0); });
          SY=tool(C2.fore[0],o=>{ o.position.set(0,-.24,.03); o.rotation.x=.5; Cy(o,.008,.11,"#cfd8dc",0,-.11,0); Cy(o,.014,.04,"#78909c",0,0,0); }); }
        if(qA && qA.lv>=3){ const sp=label("★".repeat(Math.min(5,qA.lv)),"#b8860b"); const p=L2W(aL[0],aL[1]); sp.position.set(p[0],1.75,p[1]); sp.scale.multiplyScalar(.42); scene.add(sp); } }
      const slot=live? CH_SLOTS[CH_SLOTS.length-1] : null;
      if(slot){ slot.g=g; slot.side=sx; slot.lamp=chg&&chg.userData.lamp; slot.dent=dd&&C1? {g:dd,c:C1,hp:HP,mr:MR,stool:stl,home:new T.Vector3(dL[0],0,dL[1]),yaw:hY(dL[0],dL[1])} : null; slot.asst=aa&&C2? {g:aa,c:C2,su:SU,sy:SY} : null;
        if(slot.dent&&slot.asst){ const probe=new T.Group(); Cy(probe,.007,.13,"#d6e6ec",0,-.065,0); Cy(probe,.011,.04,"#276a73",0,-.02,0); probe.userData.dyn=true; probe.visible=false; scene.add(probe); slot.probe=probe; }
        if(slot.asst){ const hose=new T.Mesh(new T.CylinderGeometry(.007,.007,1,6,1,true),M("#b0bec5",{roughness:.6})); hose.userData.dyn=true; hose.visible=false; scene.add(hose); slot.hose=hose; }
        const beam=new T.Mesh(new T.ConeGeometry(.2,1,16,1,true),new T.MeshBasicMaterial({color:"#fff6d5",transparent:true,opacity:night?.16:.09,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})); beam.userData.dyn=true; beam.visible=false; scene.add(beam); slot.beam=beam;
        if(slot.dent && (!mob || Q3>0)){ const n=10, pg=new T.BufferGeometry(); pg.setAttribute("position",new T.BufferAttribute(new Float32Array(n*3),3)); const pts=new T.Points(pg,new T.PointsMaterial({color:"#e3f2fd",size:.022,transparent:true,opacity:.85,depthWrite:false})); pts.userData.dyn=true; pts.frustumCulled=false; pts.visible=false; scene.add(pts); slot.spray={pts,seed:Array.from({length:n},()=>Math.random())}; } }
      if(dd){ const P={g:dd,seed:sdH,kind:"hekim",lv:qH?qH.lv:1,st:slot,room:r.id,chair:true,box:{x:r.x,y:r.y,w:r.w,d:r.d},en:slot? .45+Math.random()*.55 : null}; LIVE.push(P); if(slot) slot.dentP=P; }
      if(aa){ const P={g:aa,seed:sdA,kind:"asistan",lv:qA?qA.lv:1,st:slot,room:r.id,chair:true,box:{x:r.x,y:r.y,w:r.w,d:r.d},en:slot? .45+Math.random()*.55 : null,home0:aa.position.clone(),rot0:aa.rotation.y}; LIVE.push(P); if(slot) slot.asstP=P; } });
    if(r.door && chT.length){ const inRm=(x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.d; const chK=new Set(chT.map(t=>t.join(",")));
      chT.forEach(t=>{ const pth=gridPath([r.door.x,r.door.y],t,(x,y)=>inRm(x,y)&&((x===t[0]&&y===t[1])||!chK.has(x+","+y))); if(pth) pth.forEach(q=>{ const fi=free.findIndex(f=>f[0]===q[0]&&f[1]===q[1]); if(fi>=0) free.splice(fi,1); }); }); }
    bigs.forEach((c,i)=>{ if(c.shape==="staff"){ const t=take(); if(t) person(at(t,0),0,0,0,"assistant",seed+i); return; } const t=take(); if(!t) return; const g=at(t); const id=c.it&&c.it.id; pick(t,id); const lv=itemLv3(id);
      const s=c.shape; let rad=.48, hh=1.9;
      if(s==="autoclave") autoclave(g,lv); else if(s==="xray"){ xrayUnit(g,lv); hh=2.05; if(!XRP && dr) XRP={x:t[0]+.5,z:t[1]+.5,sx:(t[0]+.5+dr.x+.5)/2,sz:(t[1]+.5+dr.y+.5)/2,door:dr,room:r.id}; } else if(s==="cbct"){ cbct(g,lv); hh=2.0; }
      else if(s==="sofa"){ sofa(g,c.col||"#7b6cc2"); rad=.55; hh=1.3; } else if(s==="desk"){ deskR(g); rad=0; } else if(s==="plant"){ plant(g); rad=0; }
      else if(s==="cabinet") cabinetM(g,lv); else if(s==="bench") benchM(g,c.col,lv,id==="articulator"?"articulator":id==="waxbench"?"wax":"lab");
      else if(s==="furnace") furnaceM(g,lv); else if(s==="milling") millingM(g,lv); else if(s==="printer") printerM(g,lv);
      else if(s==="microscope"){ microscopeM(g,lv); hh=2.0; } else if(s==="academy") academyM(g,lv);
      else devCart(g,[{id,col:c.col,lv}],lv);
      if(rad) lvSkin(g.children[g.children.length-1],lv,id); });
    for(let i=0;i<smalls.length;i+=2){ const pair=smalls.slice(i,i+2); const t=take(); if(!t) break; pick(t,pair[0].it&&pair[0].it.id); const lvs=pair.map(c=>itemLv3(c.it.id)); const g=at(t);
      devCart(g,pair.map((c,k)=>({id:c.it.id,col:c.col,lv:lvs[k]})),Math.max(...lvs)); }
    if(snap.rk>=1 && free.length>2){ const t=free.pop(); plant(at(t,0)); }
    const ids=content.map(c=>c.it&&c.it.id).filter(Boolean); const avg=ids.length? ids.reduce((a,id)=>a+itemLv3(id),0)/ids.length : 1; CH_SLOTS.forEach(c=>{ if(c.room===r.id) c.lv=avg; });
    if(avg>=4 || (r.id==="reception"&&snap.rk>=3)){ if(PLN<PLMAX && r.id!=="reception"){ PLN++; const pl=new T.PointLight(0xffcf8a, night?1.1:.55, Math.max(r.w,r.d)*1.6, 2); pl.position.set(r.x+r.w/2,2.1,r.y+r.d/2); scene.add(pl); } else if(night||sunset) poolAt(r.x+r.w/2,r.y+r.d/2,Math.max(r.w,r.d)*.55,"#ffe1b0");
      if(dr) B(scene,dr.nx?.12:1,.012,dr.ny?.12:1,M("#d4af37",{metalness:.8,roughness:.3}),dr.x+.5+(dr.nx||0)*.44,.14,dr.y+.5+(dr.ny||0)*.44); }
  }
  /* --- koridor bekleme köşeleri, tablolar, aplikler --- */
  if(built && build>=3){
    const isC=(x,y)=>inArea(x,y)&&!inRoom(x,y);
    const block=new Set(); rooms.forEach(r=>{ DOORS(r).forEach(o=>block.add(o.ox+","+o.oy)); }); for(let k=1;k<=3;k++) block.add(ent.x+","+(D-k));
    (C.decor||[]).forEach(dc=>block.add((dc.x-snap.BX)+","+(dc.y-snap.BY)));
    const ART=[["#264653","#2a9d8f","#e9c46a"],["#8ecae6","#219ebc","#ffb703"],["#f4a261","#e76f51","#2a9d8f"],["#a8dadc","#457b9d","#1d3557"],["#ffcad4","#f4acb7","#9d8189"],["#b7e4c7","#52b788","#1b4332"]];
    const painting=(x,y,z,rotY,k,par)=>{ const g=G(x,z,rotY,par); const pal=ART[k%ART.length]; B(g,.78,.58,.04,"#5d4037",0,y,0); B(g,.7,.5,.02,"#fdfaf3",0,y+.04,.025);
      if(k%3===0){ B(g,.7,.22,.021,pal[0],0,y+.32,.03); B(g,.7,.14,.021,pal[1],0,y+.18,.03); Sp(g,.07,pal[2],.18,y+.44,.04).scale.z*=.2; }
      else if(k%3===1){ [[-.2,pal[0]],[0,pal[1]],[.2,pal[2]]].forEach(([dx,c],i)=>B(g,.15,.18+i*.08,.021,c,dx,y+.1,.03)); }
      else { B(g,.6,.4,.021,"#e3f2fd",0,y+.09,.03); (m=>{ m.scale.x*=.8; m.scale.z*=.2; })(Sp(g,.12,"#ffffff",0,y+.32,.04)); B(g,.32,.04,.021,"#26a69a",0,y+.14,.035); }
      return g; };
    const sconce=(x,z,rotY,par)=>{ const g=G(x,z,rotY,par); B(g,.16,.12,.06,night?GLOW("#ffe0a3",1.6):M("#fff3d6",{emissive:"#ffe0a3",emissiveIntensity:.25}),0,1.85,.04); };
    // dış arka duvarlar boyunca ustalık sertifikaları panosu, tablolar ve aplikler
    const certList=Array.isArray(snap.certs)?snap.certs:[];
    const honorX=Math.max(2.0,Math.min(W-2.0,W*0.5));
    { const hg=G(honorX,.14,0,WG&&WG.n[0]);
      B(hg,2.45,.82,.045,"#4e342e",0,1.12,0); B(hg,2.33,.7,.02,"#f7f3e8",0,1.18,.026);
      B(hg,.95,.13,.03,M("#1c7562",{roughness:.4}),0,1.81,.03);
      const FM=[null,M("#cd7f32",{metalness:.55,roughness:.35}),M("#b0bec5",{metalness:.7,roughness:.28}),M("#ffd54f",{metalness:.85,roughness:.22})];
      for(let i=0;i<10;i++){ const col=i%5, row=Math.floor(i/5), fx=-.88+col*.44, fy=1.52-row*.31;
        const c=certList[i];
        if(c){ const tr=Math.max(1,Math.min(3,c[2]||1));
          B(hg,.36,.25,.025,FM[tr],fx,fy,.032); B(hg,.3,.19,.012,"#ffffff",fx,fy+.03,.046);
          B(hg,.3,.042,.014,c[1]||"#1c7562",fx,fy+.17,.05);
          Sp(hg,.026,FM[tr],fx+.09,fy+.08,.056).scale.z*=.35;
          B(hg,.16,.016,.012,"#546e7a",fx-.03,fy+.11,.052); B(hg,.12,.014,.012,"#90a4ae",fx-.05,fy+.07,.052);
        } else { B(hg,.34,.23,.012,"#e6dfd1",fx,fy+.01,.03); }
      }
      if(snap.champs>0){ const cg=G(honorX+1.45,.28,0,WG&&WG.n[0]); B(cg,.36,.08,.28,"#4e342e",0,1.15,0); Cy(cg,.07,.04,FM[3],0,1.23,0); Cy(cg,.02,.12,FM[3],0,1.27,0); Sp(cg,.085,FM[3],0,1.43,0); }
      if(!RO){ const hm=mk(GEO.box,M("#fff",{transparent:true,opacity:0}),2.5,.9,.35,honorX,1.52,.22,null,false); hm.userData.mastery=true; hm.userData.keep=true; pickable.push(hm); }
    }
    let pk=0;
    for(let x=0;x<W;x++){ if(Math.abs((x+.5)-honorX)<1.6) continue; if(isC(x,0) && x%3===1){ painting(x+.5,1.15,.14,0,pk++,WG&&WG.n[0]); sconce(x+.5+(x%2?.6:-.6),.14,0,WG&&WG.n[0]); } }
    for(let y=0;y<D;y++){ if(isC(0,y) && y%3===1){ painting(.14,1.15,y+.5,Math.PI/2,pk++,WG&&WG.w[0]); } }
    // oturma köşeleri: duvara (dış duvar veya oda duvarı) yaslanan, karşısı koridor olan karolar
    const seatRow=(x,z,rotY,col,occ)=>{ const g=G(x,z,rotY); g.position.y=.12; B(g,.9,.04,.36,"#90a4ae",0,.36,0); [-.4,.4].forEach(dx=>B(g,.05,.36,.3,"#78909c",dx,0,0));
      [-.29,0,.29].forEach((dx,i)=>{ B(g,.26,.06,.32,col,dx,.4,0,{roughness:.5}); B(g,.26,.3,.05,col,dx,.46,-.15,{roughness:.5}); }); if(occ) person(g,.29,.06,0,"patient",occ,true); };
    const nookItem=(x,z,rotY,k)=>{ const g=G(x,z,rotY); g.position.y=.12;
      if(k===0){ Cy(g,.2,.42,"#eceff1",0,0,0); Sp(g,.36,"#2e7d32",0,.75,0); Sp(g,.26,"#43a047",.12,1.0,.05); Sp(g,.2,"#66bb6a",-.12,.95,-.05); }
      else if(k===1){ B(g,.3,.9,.3,"#f5f5f5",0,0,0); Cy(g,.12,.36,M("#81d4fa",{transparent:true,opacity:.75,roughness:.1}),0,.9,0); B(g,.08,.06,.05,"#1e88e5",-.06,.55,.16); B(g,.08,.06,.05,"#e53935",.06,.55,.16); }
      else { Cy(g,.25,.03,"#c08552",0,.42,0); Cy(g,.03,.42,"#8d6e63",0,0,0); B(g,.2,.02,.14,"#e57373",-.06,.45,.02); B(g,.2,.02,.14,"#64b5f6",.05,.47,-.03); }
      return g; };
    const COLS=["#26a69a","#ef8354","#5c6bc0","#f2c14e"]; let nk=0;
    for(let y=0;y<D;y++) for(let x=0;x<W;x++){ if(!isC(x,y) || block.has(x+","+y)) continue;
      const wallN=(y===0||inRoom(x,y-1)) && isC(x,y+1), wallW=(x===0||inRoom(x-1,y)) && isC(x+1,y), wallS=(y===D-1||inRoom(x,y+1)) && isC(x,y-1), wallE=(x===W-1||inRoom(x+1,y)) && isC(x-1,y);
      if(!(wallN||wallW||wallS||wallE)) continue; if((x*7+y*3)%3!==0) continue;
      const [px,pz,ro]= wallN? [x+.5,y+.24,0] : wallW? [x+.24,y+.5,Math.PI/2] : wallS? [x+.5,y+.76,Math.PI] : [x+.76,y+.5,-Math.PI/2];
      { const opp= wallN? [x,y+1] : wallW? [x+1,y] : wallS? [x,y-1] : [x-1,y]; if(OCC.has(opp.join(","))) continue; }
      const kind=nk%4; OCC.add(x+","+y); if(kind===3) nookItem(px,pz,ro,Math.floor(nk/4)%3); else seatRow(px,pz,ro,COLS[nk%COLS.length], ANIM&&nk%3===1? nk*11+5 : 0);
      nk++; }
  }
  function decorNew(t,x,z){ const inB= built && x>=0 && x<W && z>=0 && z<D; const g=G(x,z); g.position.y= inB? .12 : 0;
    switch(t){
      case "saksi": { const top=dPot(g,1); const C=["#e53935","#fdd835","#ab47bc","#ff7043","#f06292"]; for(let k=0;k<7;k++){ const a=k*.9, r=k?.09:0; dFlower(g,Math.cos(a)*r,top,Math.sin(a)*r,C[k%5],.12+(k%3)*.05); } break; }
      case "bitki": plant(g,1.25); break;
      case "agac": case "kiraz": case "cam": case "palmiye": case "limon": tree(g,0,0,t==="limon"?.75:.95,t); break;
      case "cicek": { RBc(g,.92,.22,.62,.05,DCW(),0,0,0); B(g,.84,.02,.54,"#5d4037",0,.2,0); const C=["#e53935","#fdd835","#8e24aa","#f06292","#ff7043"]; for(let i=0;i<5;i++) for(let j=0;j<3;j++) dFlower(g,-.34+i*.17,.22,-.18+j*.18,C[(i+j)%5],.1+((i*j)%3)*.04); break; }
      case "bank": bench(g,0,0,0); break;
      case "lamba": lamp(g,0,0); break;
      case "fiskiye": { const bs=new T.Mesh(GK("Cylinder|"+[.48,.52,.22,24].join(),()=>new T.CylinderGeometry(.48,.52,.22,24)),DSTONE()); bs.position.y=.11; bs.castShadow=true; g.add(bs); const rim=new T.Mesh(GK("Torus|"+[.47,.05,8,28].join(),()=>new T.TorusGeometry(.47,.05,8,28)),DSTONE()); rim.rotation.x=Math.PI/2; rim.position.y=.22; g.add(rim);
        const wt=new T.Mesh(GK("Circle|"+[.44,24].join(),()=>new T.CircleGeometry(.44,24)),DWATER()); wt.rotation.x=-Math.PI/2; wt.position.y=.205; g.add(wt); Cy(g,.07,.55,DSTONE(),0,.2,0); const b2=new T.Mesh(GK("Cylinder|"+[.24,.12,.08,20].join(),()=>new T.CylinderGeometry(.24,.12,.08,20)),DSTONE()); b2.position.y=.79; g.add(b2);
        const w2=new T.Mesh(GK("Circle|"+[.21,20].join(),()=>new T.CircleGeometry(.21,20)),DWATER()); w2.rotation.x=-Math.PI/2; w2.position.y=.832; g.add(w2); Cy(g,.03,.2,DSTONE(),0,.82,0); Sp(g,.06,DSTONE(),0,1.05,0);
        const sp=new T.Mesh(GK("Cone|"+[.22,.35,16,1,true].join(),()=>new T.ConeGeometry(.22,.35,16,1,true)),M("#b3e5fc",{transparent:true,opacity:.35,roughness:.05,side:T.DoubleSide})); sp.position.y=.97; sp.rotation.x=Math.PI; g.add(sp);
        const sp2=new T.Mesh(GK("Cylinder|"+[.02,.05,.28,10,1,true].join(),()=>new T.CylinderGeometry(.02,.05,.28,10,1,true)),M("#e1f5fe",{transparent:true,opacity:.5})); sp2.position.y=1.2; g.add(sp2); break; }
      case "golet": { const pd=new T.Mesh(GK("Cylinder|"+[.46,.46,.04,24].join(),()=>new T.CylinderGeometry(.46,.46,.04,24)),DWATER()); pd.scale.z=.8; pd.position.y=.03; g.add(pd);
        for(let k=0;k<11;k++){ const a=k/11*Math.PI*2; const st=Sp(g,.07+(k%3)*.015,DSTONE(),Math.cos(a)*.48,.03,Math.sin(a)*.4); st.scale.y*=.55; }
        [[-.15,.1],[.18,-.05],[.02,-.2]].forEach(([px,pz],i)=>{ Cy(g,.1,.01,"#43a047",px,.05,pz); if(i<2){ const lo=Sp(g,.045,"#f48fb1",px+.02,.08,pz); lo.scale.y*=.7; Sp(g,.016,"#fff59d",px+.02,.11,pz); } }); break; }
      case "sezlong": case "plajset": { const cc= t==="plajset"? "#ff7043" : ["#29b6f6","#fdd835","#ef5350"][Math.abs(Math.round(x*3+z))%3];
        B(g,.36,.05,.8,M("#eceff1"),0,.18,0); [[-.14,-.32],[.14,-.32],[-.14,.32],[.14,.32]].forEach(([a,b])=>B(g,.03,.18,.03,M("#cfd8dc"),a,0,b));
        B(g,.32,.04,.55,M(cc,{roughness:.8}),0,.23,.1); const bk=B(g,.32,.04,.32,M(cc,{roughness:.8}),0,.36,-.34); bk.rotation.x=-.9;
        if(t==="plajset"){ Cy(g,.02,1.45,"#eceff1",.32,0,0); const um=new T.Mesh(GK("Cone|.62,.25,10",()=>new T.ConeGeometry(.62,.25,10)),M("#fdd835",{roughness:.6})); um.position.set(.32,1.5,0); um.castShadow=true; g.add(um);
          for(let k=0;k<5;k++){ const st=new T.Mesh(GK("Cone|.63,.252,10,1,true,"+k,()=>new T.ConeGeometry(.63,.252,10,1,true,k*Math.PI*2/5,Math.PI/5)),M("#ffffff",{roughness:.6,side:T.DoubleSide})); st.position.set(.32,1.5,0); g.add(st); }
          B(g,.26,.03,.18,M("#26c6da"),-.05,.26,.2); }
        break; }
      case "cansimidi": { Cy(g,.035,1.1,"#8d6e63",0,0,0); const rg=new T.Mesh(GK("Torus|.2,.06,8,16",()=>new T.TorusGeometry(.2,.06,8,16)),M("#e53935",{roughness:.5})); rg.position.set(0,.85,.06); rg.castShadow=true; g.add(rg);
        for(let k=0;k<4;k++){ const w=new T.Mesh(GK("Torus|.2,.062,8,4,.35",()=>new T.TorusGeometry(.2,.062,8,4,.35)),M("#ffffff")); w.position.set(0,.85,.06); w.rotation.z=k*Math.PI/2; g.add(w); } B(g,.3,.12,.03,M("#1e3a5f"),0,1.12,.04); break; }
      case "sorf": { B(g,.9,.12,.14,DCW2(),0,0,0); [["#ff7043",-.3,1.05],["#29b6f6",0,1.2],["#fdd835",.3,.95]].forEach(([c,px,hh])=>{ const b=new T.Mesh(GK("Sphere|1,12,8",()=>new T.SphereGeometry(1,12,8)),M(c,{roughness:.4})); b.scale.set(.12,hh/2,.03); b.position.set(px,hh/2+.08,-.02); b.rotation.z=(px)*.25; b.castShadow=true; g.add(b); B(g,.2,.04,.032,M("#ffffff"),px,hh*.7,-.02); }); break; }
      case "hamak": { [-.42,.42].forEach(px=>{ Cy(g,.05,1.15,"#8d6e63",px,0,0); Sp(g,.06,"#6d4c41",px,1.15,0); });
        const hm=new T.Mesh(GK("Cylinder|.12,.12,.84,10,1,true,0,3.14",()=>new T.CylinderGeometry(.12,.12,.84,10,1,true,0,Math.PI)),M("#ffb74d",{roughness:.8,side:T.DoubleSide})); hm.rotation.z=Math.PI/2; hm.rotation.x=Math.PI; hm.position.set(0,.62,0); hm.castShadow=true; g.add(hm);
        [[-.42,.95,-.21,.72],[.42,.95,.21,.72]].forEach(([a,b2,c2,d2])=>{ const r=B(g,.43,.015,.015,M("#5d4037"),(a+c2)/2,(b2+d2)/2,0); r.rotation.z=Math.atan2(d2-b2,c2-a); }); break; }
      case "dondurma": { RBc(g,.7,.5,.42,.05,M("#ffffff",{roughness:.4}),0,.12,0); B(g,.72,.06,.44,M("#f48fb1"),0,.62,0); [-.22,.22].forEach(px=>{ const w=new T.Mesh(GK("Cylinder|.12,.12,.06,14",()=>new T.CylinderGeometry(.12,.12,.06,14)),DIRON()); w.rotation.x=Math.PI/2; w.position.set(px,.12,.23); g.add(w); });
        Cy(g,.02,.75,"#eceff1",0,.62,0); const um=new T.Mesh(GK("Cone|.48,.2,10",()=>new T.ConeGeometry(.48,.2,10)),M("#ff7043",{roughness:.6})); um.position.set(0,1.45,0); g.add(um);
        ["#fff59d","#f8bbd0","#a5d6a7"].forEach((c,k)=>Sp(g,.05,M(c,{roughness:.6}),-.16+k*.16,.7,0)); break; }
      case "capa": { RBc(g,.62,.24,.62,.04,DSTONE(),0,0,0); const am=M("#37474f",{metalness:.6,roughness:.35});
        B(g,.07,.85,.07,am,0,.24,0); const rg=new T.Mesh(GK("Torus|.09,.025,8,14",()=>new T.TorusGeometry(.09,.025,8,14)),am); rg.position.set(0,1.18,0); g.add(rg); B(g,.42,.06,.06,am,0,.98,0);
        const arc=new T.Mesh(GK("Torus|.26,.035,8,16,3.14",()=>new T.TorusGeometry(.26,.035,8,16,Math.PI)),am); arc.rotation.z=Math.PI; arc.position.set(0,.5,0); arc.castShadow=true; g.add(arc);
        [-.26,.26].forEach(px=>{ const tip=new T.Mesh(GK("Cone|.06,.14,6",()=>new T.ConeGeometry(.06,.14,6)),am); tip.position.set(px,.55,0); g.add(tip); }); break; }
      case "fenermaket": { const rock=new T.Mesh(GK("Ico|.4,0",()=>new T.IcosahedronGeometry(.4,0)),M("#8d8f8a",{roughness:1,flatShading:true})); rock.scale.set(1,.45,1); rock.position.y=.12; g.add(rock);
        for(let k=0;k<4;k++){ const sgm=new T.Mesh(GK("Cyl|"+k,()=>new T.CylinderGeometry(.16-k*.015,.18-k*.015,.3,12)),M(k%2?"#ffffff":"#d32f2f",{roughness:.5})); sgm.position.y=.4+k*.3; sgm.castShadow=true; g.add(sgm); }
        const ln=new T.Mesh(GK("Cyl|lan",()=>new T.CylinderGeometry(.11,.11,.2,10)),night? GLOW("#fff59d",2.5) : M("#fffde7",{roughness:.1})); ln.position.y=1.65; g.add(ln);
        const cp=new T.Mesh(GK("Cone|.15,.18,10",()=>new T.ConeGeometry(.15,.18,10)),M("#d32f2f")); cp.position.y=1.84; g.add(cp); break; }
      case "yunus": dolphinFountain(g); break;
      case "heykel": { RBc(g,.8,.3,.8,.04,DSTONE(),0,0,0); RBc(g,.66,.12,.66,.03,M("#eceff1",{roughness:.3}),0,.3,0); B(g,.34,.11,.012,M("#c9a24a",{metalness:.8,roughness:.3}),0,.1,.405);
        const th=toothMascot(g,.95); th.position.y=.4; th.rotation.y=Math.PI/4; th.rotation.x=-.12; sparkle(g,.33,1.42,.2,1); sparkle(g,-.3,1.2,.25,.6,"#b3e5fc"); break; }
      case "koltuk": sofa(g,"#7b6cc2"); break;
      case "sandalye": { RBc(g,.95,.04,.1,.02,DIRON(),0,.34,-.05); [-.42,.42].forEach(dx=>B(g,.04,.34,.32,DIRON(),dx,0,-.02)); const C=["#26a69a","#ef8354","#5c6bc0"]; [-.3,0,.3].forEach((dx,i)=>{ RBc(g,.27,.06,.32,.04,M(C[i],{roughness:.6}),dx,.38,0); RBc(g,.27,.3,.05,.04,M(C[i],{roughness:.6}),dx,.42,-.15); }); break; }
      case "dergilik": { RBc(g,.5,.85,.26,.03,DCW(),0,0,-.05); for(let k=0;k<3;k++){ const sh=B(g,.46,.02,.18,DCW2(),0,.2+k*.24,.05); sh.rotation.x=-.25; ["#e57373","#64b5f6","#ffd54f","#81c784"].forEach((c,i)=>{ const mg=B(g,.1,.15,.012,M(c),-.16+i*.11,.24+k*.24,.12); mg.rotation.x=-.3; }); } break; }
      case "tv": { RBc(g,.95,.38,.34,.04,DCW(),0,0,0); B(g,.9,.01,.3,DCW2(),0,.18,.02); const tv=new T.Group(); tv.position.set(0,.38,-.05); g.add(tv); Cy(tv,.1,.02,DIRON(),0,0,0); Cy(tv,.02,.1,DIRON(),0,0,0); RBc(tv,.88,.52,.03,.02,M("#111111"),0,.1,0); eqScr(tv,.83,.47,0,.36,.017,night?"#64b5f6":"#90caf9",3); const ic=Sp(tv,.07,"#ffffff",0,.38,.03); ic.scale.z*=.3; break; }
      case "kahve": { RBc(g,.86,.74,.44,.03,M("#eceff1",{roughness:.4}),0,0,0); RBc(g,.88,.04,.46,.02,DCW(),0,.74,0); RBc(g,.26,.34,.24,.04,M("#37474f",{roughness:.35}),-.22,.78,-.05); Sp(g,.02,GLOW("#ef5350",1.4),-.15,1.02,.075); B(g,.1,.02,.08,eqTrim(4),-.22,.86,.06);
        ["#ffffff","#ffccbc","#b3e5fc"].forEach((cc,i)=>Cy(g,.035,.07,cc,.1+i*.1,.78,.1)); const jar=new T.Mesh(GK("Cylinder|"+[.06,.06,.14,12].join(),()=>new T.CylinderGeometry(.06,.06,.14,12)),M("#fff8e1",{transparent:true,opacity:.7})); jar.position.set(.28,.85,-.1); g.add(jar); Sp(g,.03,"#8d6e63",.28,.86,-.1); break; }
      case "su": { RBc(g,.34,.86,.34,.05,M("#f5f5f5",{roughness:.35}),0,0,0); const bt=new T.Mesh(new T.LatheGeometry([[0,0],[.06,0],[.15,.05],[.15,.33],[.06,.4],[.04,.44],[0,.44]].map(q=>new T.Vector2(q[0],q[1])),20),DWATER()); bt.position.y=.86; g.add(bt);
        B(g,.24,.12,.02,"#b0bec5",0,.48,.171); Sp(g,.025,"#1e88e5",-.06,.58,.18); Sp(g,.025,"#e53935",.06,.58,.18); B(g,.2,.015,.1,"#90a4ae",0,.44,.13); break; }
      case "sehpa": coffeeTable(g); break;
      case "hali": kilim(g,.92,.92); break;
      case "tabela": { [-.36,.36].forEach(dx=>Cy(g,.03,1.0,DIRON(),dx,0,0)); RBc(g,.86,.6,.05,.03,M("#1c7562"),0,.72,0); RBc(g,.76,.5,.02,.02,M("#ffffff"),0,.77,.025); const to=Sp(g,.08,"#ffffff",-.18,1.05,.05); to.scale.z*=.4; B(g,.3,.03,.01,"#26a69a",.12,1.1,.04); B(g,.3,.03,.01,"#90a4ae",.12,1.02,.04); B(g,.3,.03,.01,"#90a4ae",.12,.94,.04);
        const sp=label("🦷 Günde 2 kez fırçala","#1c7562"); sp.position.set(x,1.75+g.position.y,z); sp.scale.multiplyScalar(.42); scene.add(sp); break; }
      case "kitaplik": { B(g,.92,1.4,.04,DCW2(),0,0,-.15); [-.44,.44].forEach(dx=>B(g,.04,1.4,.34,DCW(),dx,0,0)); B(g,.92,.04,.34,DCW(),0,1.4,0); let n=0; for(let k=0;k<4;k++){ B(g,.84,.025,.3,DCW(),0,.04+k*.33,0); let px=-.4; while(px<.36){ const w=.045+(n%3)*.015, hh=.2+(n%4)*.025; const bk=B(g,w,hh,.22,M(BOOKC[(n+k)%7],{roughness:.6}),px+w/2,.065+k*.33,.02); if(n%7===3) bk.rotation.z=.12; px+=w+.008; n++; } } break; }
      case "otomat": { RBc(g,.64,1.4,.52,.05,M("#1565c0",{roughness:.35}),0,0,0); B(g,.42,.9,.02,M("#0d47a1"),-.06,.36,.262); for(let r=0;r<4;r++) for(let c2=0;c2<3;c2++) RBc(g,.09,.11,.06,.02,M(["#66bb6a","#ff7043","#ffca28","#ab47bc"][(r+c2)%4]),-.18+c2*.12,.42+r*.21,.24);
        B(g,.42,.9,.01,M("#b3e5fc",{transparent:true,opacity:.35,roughness:.05}),-.06,.36,.274); B(g,.1,.3,.02,GLOW("#4fc3f7",1.2),.22,.75,.262); B(g,.62,.06,.02,GLOW("#69f0ae",1),0,1.3,.262); B(g,.3,.1,.03,"#263238",-.06,.14,.262); break; }
      case "akvaryum": { RBc(g,.96,.6,.46,.03,DCW(),0,0,0); const tank=new T.Mesh(rbox(.92,.52,.42,.02),M("#4fc3f7",{transparent:true,opacity:.35,roughness:.05,metalness:.1})); tank.position.y=.6; g.add(tank); B(g,.88,.05,.38,"#ffe0b2",0,.61,0); B(g,.94,.05,.44,DIRON(),0,1.12,0);
        for(let k=0;k<5;k++){ const pl=new T.Mesh(GK("Cone|"+[.03,.2+k%2*.08,6].join(),()=>new T.ConeGeometry(.03,.2+k%2*.08,6)),M(k%2?"#43a047":"#2e7d32")); pl.position.set(-.35+k*.17,.75,-.1+(k%2)*.08); g.add(pl); } Sp(g,.06,DSTONE(),.25,.68,.05);
        [["#ff7043",-.2,.9,.05],["#fdd835",.12,.82,-.06],["#42a5f5",0,.98,.1],["#ec407a",.3,.88,-.02]].forEach(([c,px,py,pz])=>{ const f=Sp(g,.04,M(c,{emissive:c,emissiveIntensity:.3}),px,py,pz); f.scale.x*=1.7; const tl=new T.Mesh(GK("Cone|"+[.025,.05,6].join(),()=>new T.ConeGeometry(.025,.05,6)),M(c)); tl.rotation.z=Math.PI/2; tl.position.set(px-.08,py,pz); g.add(tl); });
        for(let k=0;k<4;k++) Sp(g,.012,M("#e1f5fe",{transparent:true,opacity:.7}),.3,.75+k*.08,.05); B(g,.8,.02,.36,GLOW("#e1f5fe",.6),0,1.1,0); break; }
      case "oyun": playCorner(g); break;
      case "kusevi": { Cy(g,.03,1.2,DCW2(),0,0,0); RBc(g,.3,.3,.28,.03,M("#ffb74d"),0,1.2,0); const rf=new T.Mesh(GK("Cone|"+[.28,.2,4].join(),()=>new T.ConeGeometry(.28,.2,4)),M("#c62828")); rf.rotation.y=Math.PI/4; rf.position.y=1.6; rf.castShadow=true; g.add(rf); const hl=new T.Mesh(GK("Circle|"+[.05,16].join(),()=>new T.CircleGeometry(.05,16)),M("#3e2723")); hl.position.set(0,1.36,.141); g.add(hl); Sp(g,.05,"#42a5f5",.1,1.53,.12); break; }
      case "tasyol": stonePath(g); break;
      case "piknik": { RBc(g,.95,.05,.5,.02,DCW(),0,.62,0); [-.36,.36].forEach(dz=>RBc(g,.95,.05,.2,.02,DCW(),0,.38,dz)); [-.38,.38].forEach(dx=>{ const a=B(g,.05,.66,.06,DCW2(),dx,0,.16); a.rotation.x=.35; const b2=B(g,.05,.66,.06,DCW2(),dx,0,-.16); b2.rotation.x=-.35; }); Cy(g,.07,.12,"#ef5350",.2,.67,0); Sp(g,.05,"#ffca28",-.15,.71,.05); break; }
      case "bisiklet": { B(g,.95,.05,.05,DIRON(),0,.45,-.25); for(let k=0;k<3;k++){ const rk=new T.Mesh(GK("Torus|"+[.18,.015,6,20,Math.PI].join(),()=>new T.TorusGeometry(.18,.015,6,20,Math.PI)),DIRON()); rk.position.set(-.32+k*.32,0,-.1); rk.rotation.y=Math.PI/2; g.add(rk); }
        [[-.16,"#e53935"],[.16,"#1e88e5"]].forEach(([px,c])=>{ const bk=new T.Group(); bk.position.set(px,0,.05); bk.rotation.y=Math.PI/2; g.add(bk); [-.22,.22].forEach(wz=>{ const w=new T.Mesh(GK("Torus|"+[.16,.018,6,20].join(),()=>new T.TorusGeometry(.16,.018,6,20)),M("#212121")); w.position.set(wz,.17,0); bk.add(w); }); B(bk,.42,.03,.03,M(c),0,.25,0); B(bk,.03,.2,.03,M(c),-.05,.25,0); RBc(bk,.1,.03,.05,.01,M("#263238"),-.05,.45,0); B(bk,.03,.03,.24,DIRON(),.2,.42,0); }); break; }
      case "boyama": { RBc(g,.72,.04,.52,.02,M("#fff59d"),0,.42,0); [-.3,.3].forEach(dx=>[-.2,.2].forEach(dz=>Cy(g,.025,.42,"#ef5350",dx,0,dz))); B(g,.32,.005,.22,"#ffffff",-.08,.46,0); [["#e53935",.18],["#1e88e5",.22],["#43a047",.26]].forEach(([c,dx])=>{ const p=Cy(g,.012,.12,c,dx,0,0); p.rotation.z=Math.PI/2; p.position.set(dx,.475,.1); });
        [-.45,.45].forEach((dx,i)=>{ RBc(g,.2,.03,.2,.02,M(i?"#66bb6a":"#42a5f5"),dx,.24,0); [-1,1].forEach(s=>[-1,1].forEach(t2=>Cy(g,.012,.24,"#90a4ae",dx+s*.08,0,t2*.08))); }); break; }
      case "gulkemer": { [-.42,.42].forEach(dx=>Cy(g,.035,1.3,M("#ffffff"),dx,0,0)); const arc=new T.Mesh(GK("Torus|"+[.42,.035,8,24,Math.PI].join(),()=>new T.TorusGeometry(.42,.035,8,24,Math.PI)),M("#ffffff")); arc.position.y=1.3; g.add(arc);
        for(let k=0;k<14;k++){ const an=k/13*Math.PI; const lf=Sp(g,.07,"#43a047",Math.cos(an)*.42,1.3+Math.sin(an)*.42,.03); lf.scale.multiply(new T.Vector3(1,.7,.7)); if(k%2) Sp(g,.06,k%4===1?"#e91e63":"#f48fb1",Math.cos(an)*.42,1.3+Math.sin(an)*.42,.08); }
        [-.42,.42].forEach(dx=>{ for(let y=.15;y<1.25;y+=.22){ Sp(g,.05,"#43a047",dx,y,.04); Sp(g,.045,"#e91e63",dx+.03,y+.08,.06); } }); break; }
      case "vitrin": { RBc(g,.72,.4,.42,.03,DCW(),0,0,0); const gl=new T.Mesh(rbox(.68,.9,.38,.02),M("#e1f5fe",{transparent:true,opacity:.25,roughness:.05})); gl.position.y=.4; g.add(gl); RBc(g,.72,.05,.42,.02,DCW(),0,1.3,0); B(g,.64,.02,.34,"#eceff1",0,.85,0);
        const GOLD=M("#ffd54f",{metalness:.85,roughness:.25}), SILV=M("#cfd8dc",{metalness:.85,roughness:.25});
        const cup=(px,py,m,s)=>{ Cy(g,.05*s,.03,m,px,py,0); Cy(g,.012*s,.08*s,m,px,py+.03,0); const c=new T.Mesh(new T.LatheGeometry([[0,0],[.03,0],[.07,.06],[.075,.12]].map(q=>new T.Vector2(q[0]*s,q[1]*s)),14),m); c.position.set(px,py+.03+.08*s,0); g.add(c); };
        cup(-.18,.42,GOLD,1.2); cup(.15,.42,SILV,1); cup(0,.87,GOLD,1); B(g,.1,.12,.012,M("#d4af37",{metalness:.8,roughness:.3}),.2,.88,-.1); Sp(g,.05,GOLD,-.2,.93,0); B(g,.6,.02,.3,GLOW("#fff8e1",.7),0,1.27,0); break; }
      case "agizmaketi": typodont(g); break;
      case "discfircasi": bigBrush(g); break;
      case "semsiye": { Cy(g,.3,.04,DCW(),0,.62,0); Cy(g,.025,.62,DIRON(),0,0,0); Cy(g,.02,1.05,M("#eceff1"),0,.66,0);
        for(let k=0;k<8;k++){ const pc=new T.Mesh(GK("Cone|"+[.7,.28,3,1,true,k/8*Math.PI*2,Math.PI*2/8].join(),()=>new T.ConeGeometry(.7,.28,3,1,true,k/8*Math.PI*2,Math.PI*2/8)),M(k%2?"#e53935":"#ffffff",{side:T.DoubleSide,roughness:.7})); pc.position.y=1.72; pc.castShadow=true; g.add(pc); }
        Sp(g,.04,M("#eceff1"),0,1.87,0); [[-.45,0],[.45,Math.PI]].forEach(([dx,ry])=>{ const ch=new T.Group(); ch.position.set(dx,0,0); ch.rotation.y=ry+Math.PI/2; g.add(ch); RBc(ch,.28,.04,.28,.02,DCW(),0,.38,0); RBc(ch,.28,.3,.04,.02,DCW(),0,.4,-.13); [-1,1].forEach(s=>[-1,1].forEach(t2=>Cy(ch,.012,.38,DIRON(),s*.11,0,t2*.11))); }); break; }
      case "cardak": { RBc(g,.98,.06,.98,.02,DCW(),0,0,0); for(let k=0;k<6;k++){ const a=k/6*Math.PI*2+Math.PI/6; Cy(g,.035,1.4,M("#ffffff"),Math.cos(a)*.44,.06,Math.sin(a)*.44); }
        const rf=new T.Mesh(GK("Cone|"+[.65,.45,6].join(),()=>new T.ConeGeometry(.65,.45,6)),M("#8d3b2f",{roughness:.7})); rf.position.y=1.68; rf.castShadow=true; g.add(rf); const rr=new T.Mesh(GK("Cylinder|"+[.6,.6,.06,6].join(),()=>new T.CylinderGeometry(.6,.6,.06,6)),M("#ffffff")); rr.position.y=1.46; g.add(rr); Sp(g,.05,M("#d4af37",{metalness:.8,roughness:.3}),0,1.93,0);
        RBc(g,.5,.05,.18,.02,DCW(),0,.38,-.2); Cy(g,.18,.04,DCW(),0,.55,.12); Cy(g,.03,.55,DIRON(),0,0,.12); break; }
      case "bayrak": { Cy(g,.12,.08,DSTONE(),0,0,0); Cy(g,.022,2.1,M("#eceff1",{metalness:.6,roughness:.3}),0,.08,0); Sp(g,.04,M("#d4af37",{metalness:.8,roughness:.3}),0,2.2,0);
        const fl=new T.PlaneGeometry(.62,.4,10,1)/*flag*/; const pa=fl.attributes.position; for(let i=0;i<pa.count;i++){ const px=pa.getX(i); pa.setZ(i,Math.sin((px+.31)*6)*.04); } fl.computeVertexNormals();
        const fm=new T.Mesh(fl,M("#e30a17",{side:T.DoubleSide,roughness:.7})); fm.position.set(.33,1.95,0); fm.castShadow=true; g.add(fm);
        [1,-1].forEach(sd=>{ const c1=new T.Mesh(GK("Circle|"+[.08,18].join(),()=>new T.CircleGeometry(.08,18)),M("#ffffff",{side:T.DoubleSide})); c1.position.set(.2,1.95,.04*sd+(sd>0?.003:-.003)); g.add(c1); const c2=new T.Mesh(GK("Circle|"+[.066,18].join(),()=>new T.CircleGeometry(.066,18)),M("#e30a17",{side:T.DoubleSide})); c2.position.set(.222,1.95,.04*sd+(sd>0?.006:-.006)); g.add(c2); }); break; }
      case "balon": { RBc(g,.2,.06,.2,.02,M("#eceff1"),0,0,0); ["#e53935","#fdd835","#42a5f5","#ab47bc","#66bb6a","#ff7043"].forEach((c,i)=>{ const a=i/6*Math.PI*2, r=.14+(i%2)*.06, hy=.95+i*.07; const tp=new T.Vector3(Math.cos(a)*r,hy,Math.sin(a)*r); hose(g,new T.Vector3(0,.06,0),tp,-.05,M("#b0bec5"));
          const b=Sp(g,.13,M(c,{roughness:.15,metalness:.1}),tp.x,hy+.13,tp.z); b.scale.y*=1.18; Sp(g,.03,M("#ffffff",{transparent:true,opacity:.5}),tp.x-.04,hy+.2,tp.z+.08); }); break; }
      case "cit": { RBc(g,.96,.16,.36,.03,M("#8d6e63"),0,0,0); const hb=new T.Mesh(rbox(.94,.4,.34,.12),LEAFM("#2e7d32")); hb.position.y=.14; hb.castShadow=true; g.add(hb); for(let k=0;k<7;k++){ const b=new T.Mesh(ICO1,LEAFM(k%2?"#388e3c":"#43a047")); b.scale.setScalar(.11); b.position.set(-.4+k*.135,.55,((k%2)-.5)*.1); b.castShadow=true; g.add(b); } break; }
      default: RBc(g,.5,.5,.5,.05,M("#cfd8dc"),0,0,0);
    }
    return g; }
  (C.decor||[]).forEach(dc=>{ decorNew(dc.t, dc.x-snap.BX+.5, dc.y-snap.BY+.5); });
  /* --- tesis bölgesi --- */
  const spinners=[], beacons=[];
  const glassM=M("#8ec9e6",{roughness:.08,metalness:.55}), litM=GLOW("#ffd966",1.2);
  const win=(g,x,y,z,w,h,face)=>{ const m=night&&Math.random()<.6? litM : glassM; if(face==="x") B(g,.02,h,w,m,x,y,z); else B(g,w,h,.02,m,x,y,z); };
  const sign=(g,text,bg,x,y,z,sc)=>{ const sp=label(text,bg); sp.position.set(g.position.x+x,y,g.position.z+z); sp.scale.multiplyScalar(sc||.7); scene.add(sp); };
  /* ---------- 🏭 TESİS BİNALARI (yeniden tasarım; parsel 5×4, ön yüz +z) ---------- */
  const FW=(g,x,y,z,w,hh,face)=>{ const m=(night&&Math.random()<.6)? litM : glassM;
    if(face==="x"){ B(g,.04,hh+.08,w+.08,"#eceff1",x,y-.04,z); B(g,.02,hh,w,m,x+.025,y,z); B(g,.1,.03,w+.1,"#cfd8dc",x+.04,y-.05,z); }
    else { B(g,w+.08,hh+.08,.04,"#eceff1",x,y-.04,z); B(g,w,hh,.02,m,x,y,z+.025); B(g,w+.1,.03,.1,"#cfd8dc",x,y-.05,z+.04); } };
  const PAD=(g,c)=>RBc(g,4.9,.05,3.9,.08,M(c||"#e0dcd2",{roughness:.95}),2.5,0,2);
  const LAWN=(g,x,z,w,d)=>B(g,w,.07,d,M(night?"#3d6e49":"#8bc34a",{roughness:1}),x,0,z);
  const HEDGE=(g,x,z,w,d)=>{ RBc(g,w,.32,d,.1,LEAFM("#2e7d32"),x,0,z); };
  const GOLDM=()=>M("#c9a227",{metalness:.6,roughness:.3});
  const FANCY={
    turizm:(g,lv)=>{ PAD(g,"#ebe4d6"); LAWN(g,4.15,.95,1.5,1.7);
      const fl=2+lv, T0=.85, H=T0+fl*.62+.1, cx=1.55, cz=1.55, bw=2.4, bd=1.8;
      RBc(g,bw+.5,T0,bd+.3,.06,M("#f6efe6",{roughness:.6}),cx,0,cz+.1);
      B(g,bw+.3,.62,.03,glassM,cx,.1,cz+1.27); for(let x=-1.2;x<=1.21;x+=.4) B(g,.04,.64,.05,GOLDM(),cx+x,.1,cz+1.29);
      B(g,1.6,.06,.9,GOLDM(),cx,.92,cz+1.62); [-.7,.7].forEach(dx=>Cy(g,.03,.92,GOLDM(),cx+dx,0,cz+2.0));
      B(g,.6,.012,1.0,"#b71c1c",cx,.005,cz+1.75); [-.42,.42].forEach(dx=>{ dPot(G(cx+dx,cz+1.45,0,g),.8); });
      RBc(g,bw,H-T0,bd,.08,M("#f3e9dc",{roughness:.5}),cx,T0,cz);
      for(let f=0;f<fl;f++){ const y=T0+.2+f*.62; B(g,bw+.14,.05,bd+.14,"#ffffff",cx,y-.1,cz);
        for(let x=-.9;x<=.91;x+=.45) FW(g,cx+x,y,cz+bd/2+.01,.3,.36);
        for(let z=-.6;z<=.61;z+=.4) FW(g,cx+bw/2+.01,y,cz+z,.26,.36,"x");
        [-.68,.68].forEach(x=>{ B(g,.42,.03,.22,"#eceff1",cx+x,y-.12,cz+bd/2+.11); B(g,.42,.14,.015,M("#b3e5fc",{transparent:true,opacity:.5}),cx+x,y-.09,cz+bd/2+.22); }); }
      RBc(g,bw+.12,.14,bd+.12,.04,GOLDM(),cx,H,cz); B(g,bw-.4,.28,bd-.5,"#eceff1",cx-.1,H+.14,cz-.1);
      if(lv>=3){ Cy(g,.5,.04,"#455a64",cx+.35,H+.42,cz); [.22,.48].forEach(dx=>B(g,.07,.005,.42,"#ffffff",cx+dx,H+.465,cz)); B(g,.2,.005,.07,"#ffffff",cx+.35,H+.465,cz); }
      for(let k=0;k<5;k++) Sp(g,.05,GLOW("#ffe082",night?2:1.1),cx-.8+k*.4,H+.2,cz+bd/2+.07);
      sign(g,"★ VIP HOTEL","#8d6e1f",cx,H+1.0,cz,.75);
      RBc(g,1.55,.08,1.05,.1,"#eceff1",4.05,0,2.95); B(g,1.35,.02,.85,M("#29b6f6",{roughness:.05,metalness:.3}),4.05,.07,2.95);
      [3.6,4.05,4.5].forEach(x=>{ const l=B(g,.22,.05,.42,"#ffffff",x,.09,3.75); l.rotation.x=-.12; });
      Cy(g,.02,.8,"#90a4ae",4.65,0,2.25); mk(GEO.cone,M("#ff7043"),.38,.18,.38,4.65,.88,2.25,g);
      tree(g,4.6,.55,.8,"palmiye"); tree(g,3.6,.45,.7,"palmiye");
      if(lv>=2){ const lim=car("#111111",2); lim.rotation.y=Math.PI/2; lim.position.set(cx+1.35,0,cz+2.0); g.add(lim); } },
    otopark:(g,lv)=>{ B(g,4.9,.05,3.9,M(night?"#3a434a":"#5f6b73",{roughness:.95}),2.5,0,2);
      for(let k=0;k<6;k++){ B(g,.05,.056,1.25,"#f5f5f5",.42+k*.85,0,.8); B(g,.05,.056,1.25,"#f5f5f5",.42+k*.85,0,3.2); }
      for(let x=.4;x<4;x+=.6) B(g,.3,.056,.06,"#fdd835",x,0,2);
      HEDGE(g,2.5,-.02,4.9,.18);
      RBc(g,.55,.75,.55,.06,M("#eceff1",{roughness:.5}),4.55,0,2); B(g,.6,.08,.6,"#1565c0",4.55,.75,2); FW(g,4.55,.4,2.28,.32,.26);
      Cy(g,.05,.5,"#455a64",4.1,0,1.65); B(g,1.2,.05,.05,"#e53935",3.5,.48,1.65); for(let k=0;k<3;k++) B(g,.12,.052,.052,"#ffffff",3.1+k*.35,.48,1.65);
      Cy(g,.045,1.7,"#90a4ae",.15,0,2); RBc(g,.55,.55,.07,.06,M("#1565c0"),.15,1.55,2); B(g,.12,.36,.02,"#ffffff",.08,1.64,2.04); B(g,.16,.18,.02,"#ffffff",.18,1.82,2.04);
      const n=Math.min(10,2+lv*3); for(let k=0;k<n;k++){ const row=k%2, i=Math.floor(k/2); if(i>4) break; const c=car(CAR_COLS[(k*3+1)%CAR_COLS.length],k%3); c.rotation.y=row? -Math.PI/2 : Math.PI/2; c.position.set(.85+i*.85,0,row?3.2:.8); g.add(c); }
      if(lv>=2){ for(let k=0;k<4;k++) Cy(g,.04,1.25,"#90a4ae",.45+k*1.25,0,.12); const pnl=B(g,4.3,.05,1.45,M("#1d3f74",{roughness:.2,metalness:.5}),2.3,1.25,.75); pnl.rotation.x=-.1; for(let k=1;k<6;k++) B(g,.015,.052,1.45,"#90a4ae",.15+k*.72,1.255,.75); }
      if(lv>=3){ for(let k=0;k<3;k++){ RBc(g,.16,.55,.12,.04,M("#eceff1"),.85+k*1.7,0,3.95); B(g,.08,.1,.01,GLOW("#69f0ae",1.4),.85+k*1.7,.38,4.02); } }
      sign(g,"🅿️ OTOPARK","#1565c0",2.5,1.95,2,.55); },
    ambulans:(g,lv)=>{ PAD(g,"#d7d2c8"); const RED=M("#c62828",{roughness:.5});
      RBc(g,3.3,1.5,1.85,.06,M("#f5f5f5",{roughness:.5}),1.85,0,1.05); B(g,3.32,.22,1.87,RED,1.85,1.12,1.05); RBc(g,3.4,.1,1.95,.04,M("#cfd8dc"),1.85,1.5,1.05);
      for(let k=0;k<3;k++){ const x=.75+k*1.1; B(g,.9,.95,.03,"#cfd8dc",x,0,1.99); for(let y=.08;y<.95;y+=.12) B(g,.9,.02,.035,"#b0bec5",x,y,2.0); B(g,.95,.07,.05,RED,x,.96,2.0); }
      for(let z=.45;z<1.7;z+=.55) FW(g,3.51,.6,z,.36,.35,"x");
      B(g,.46,.13,.03,RED,3.15,1.25,2.0); B(g,.13,.4,.03,RED,3.15,1.11,2.0); B(g,.5,.5,.02,"#ffffff",3.15,1.06,1.985);
      if(lv>=2){ Cy(g,.72,.04,"#455a64",1.6,1.6,1.05); [-.2,.2].forEach(dx=>B(g,.1,.005,.55,"#ffffff",1.6+dx,1.645,1.05)); B(g,.3,.005,.1,"#ffffff",1.6,1.645,1.05); [[-.6,0],[.6,0],[0,-.6],[0,.6]].forEach(([dx,dz])=>Sp(g,.04,GLOW("#69f0ae",1.4),1.6+dx,1.66,1.05+dz)); }
      for(let x=.4;x<4.6;x+=1.1) B(g,.06,.056,1.2,"#ffffff",x+.55,0,3.0);
      for(let k=0;k<Math.max(1,lv);k++){ const a=new T.Group(); a.position.set(.75+k*1.1,0,3.05); a.rotation.y=-Math.PI/2; g.add(a); RBc(a,1.05,.55,.55,.06,M("#ffffff",{roughness:.4}),0,.12,0); B(a,1.07,.1,.57,RED,0,.36,0); RBc(a,.36,.27,.53,.05,M("#ffffff",{roughness:.4}),.4,.67,0); B(a,.02,.18,.4,M("#263238",{roughness:.1,metalness:.5}),.59,.72,0);
        [[.33,.28],[-.33,.28],[.33,-.28],[-.33,-.28]].forEach(([x,z])=>{ const w=Cy(a,.12,.08,"#1b1b1b",x,0,z); w.rotation.x=Math.PI/2; w.position.set(x,.12,z); });
        const bc=B(a,.32,.07,.12,GLOW("#2979ff",1.5),0,.67,0); bc.userData.dyn=true; beacons.push(bc); }
      tree(g,4.55,.4,.7); HEDGE(g,4.6,1.6,.5,.7);
      sign(g,"🚑 112 ACİL","#c62828",1.85,2.1,1.05,.6); },
    kompresor:(g,lv)=>{ PAD(g,"#d9d9d9");
      RBc(g,2.6,1.35,1.8,.04,M("#cfd8dc",{roughness:.6}),1.5,0,2.6); for(let x=.28;x<2.74;x+=.18) B(g,.04,1.33,.02,"#b0bec5",x,0,3.51);
      for(let k=0;k<13;k++) B(g,.19,.14,.025,k%2?"#212121":"#fbc02d",.3+k*.2,0,3.52);
      B(g,2.7,.1,1.9,"#78909c",1.5,1.35,2.6); B(g,.6,.9,.03,"#607d8b",2.35,0,3.53); FW(g,.85,.75,3.53,.5,.35); FW(g,1.55,.75,3.53,.5,.35);
      [.9,1.9].forEach(x=>{ Cy(g,.24,.12,"#90a4ae",x,1.45,2.4); const fan=new T.Group(); fan.position.set(x,1.59,2.4); fan.rotation.x=Math.PI/2; fan.userData.dyn=true; g.add(fan); for(let k=0;k<3;k++){ const bl=new T.Group(); bl.rotation.z=k*Math.PI*2/3; fan.add(bl); B(bl,.05,.2,.012,"#37474f",0,0,0).position.set(0,.1,0); } spinners.push(fan); });
      for(let k=0;k<Math.max(1,lv);k++){ const z=.6+k*.95; const t=mk(GEO.cyl,M("#9fb3bd",{metalness:.55,roughness:.3}),.3,1.6,.3,3.95,.5,z,g); t.rotation.z=Math.PI/2; [3.45,4.45].forEach(x=>B(g,.1,.24,.42,"#607d8b",x,0,z));
        [3.15,4.75].forEach(ex=>{ const cap=Sp(g,.3,M("#9fb3bd",{metalness:.55,roughness:.3}),ex,.5,z); cap.scale.x*=.35; }); Cy(g,.06,.02,"#ffffff",3.95,.82,z+.18).rotation.x=Math.PI/2; Cy(g,.05,.22,"#e53935",3.95,.8,z); }
      Cy(g,.05,1.5,"#607d8b",3.1,.0,1.6).rotation.z=Math.PI/2; B(g,1.2,.08,.08,"#607d8b",3.1,.95,1.6);
      sign(g,"🌬️ KOMPRESÖR","#455a64",1.5,1.95,2.6,.5); },
    su:(g,lv)=>{ PAD(g,"#dfe6ea");
      for(let k=0;k<lv+1;k++){ const x=.7+k*1.1; Cy(g,.46,1.5,M("#b3e5fc",{roughness:.35,metalness:.25}),x,0,1.0); const dm=Sp(g,.46,M("#e1f5fe",{roughness:.3,metalness:.2}),x,1.5,1.0); dm.scale.y*=.35;
        [.3,.8,1.3].forEach(y=>{ const r=new T.Mesh(GK("Torus|.465,.02,6,24",()=>new T.TorusGeometry(.465,.02,6,24)),M("#4fc3f7",{metalness:.4,roughness:.3})); r.rotation.x=Math.PI/2; r.position.set(x,y,1.0); g.add(r); });
        [-.08,.08].forEach(dx=>Cy(g,.012,1.6,"#78909c",x+dx,0,1.48)); for(let y=.15;y<1.55;y+=.16) B(g,.17,.015,.015,"#78909c",x,y,1.48);
        B(g,.06,.06,.7,"#90a4ae",x,.35,1.75); }
      RBc(g,1.5,.18,1.0,.08,M("#cfd8dc"),3.85,0,1.0); B(g,1.36,.02,.86,M("#4fc3f7",{transparent:true,opacity:.85,roughness:.05}),3.85,.16,1.0);
      RBc(g,1.7,.95,1.2,.05,M("#f5f7f8",{roughness:.5}),3.6,0,3.1); B(g,1.8,.1,1.3,"#0288d1",3.6,.95,3.1); FW(g,3.2,.5,3.71,.4,.32); FW(g,3.95,.5,3.71,.4,.32); B(g,.36,.7,.03,"#90a4ae",2.95,0,3.71);
      B(g,lv*1.1+.9,.08,.08,"#90a4ae",.7+(lv+1)*.55-.55,.35,1.75); B(g,.08,.08,1.3,"#90a4ae",3.0,.35,2.4);
      sign(g,"💧 SU ARITMA","#0277bd",3.6,1.65,3.1,.5); },
    atik:(g,lv)=>{ PAD(g,"#d8d4cc");
      RBc(g,2.5,1.2,1.7,.05,M("#eceff1",{roughness:.5}),1.6,0,2.75); B(g,2.52,.16,1.72,"#2e7d32",1.6,.95,2.75); B(g,2.6,.08,1.8,"#90a4ae",1.6,1.2,2.75);
      B(g,.8,.85,.03,"#90a4ae",2.2,0,3.61); for(let y=.08;y<.85;y+=.12) B(g,.8,.02,.035,"#78909c",2.2,y,3.6); FW(g,.85,.55,3.61,.5,.3); FW(g,1.45,.55,3.61,.3,.3);
      RBc(g,.42,.42,.03,.06,M("#2e7d32"),1.15,.85,3.64);
      const CC=["#e53935","#fdd835","#1e88e5","#43a047","#ff7043","#8e24aa"]; CC.slice(0,2*lv).forEach((c,k)=>{ const x=3.45+(k%2)*.7, z=.65+Math.floor(k/2)*.65; RBc(g,.55,.5,.45,.05,M(c,{roughness:.5}),x,0,z); RBc(g,.58,.06,.48,.03,M(shade(c,-.25)),x,.5,z); B(g,.2,.12,.01,"#ffffff",x,.25,z+.23); });
      if(lv>=2){ Cy(g,.17,2.6,"#eceff1",.55,0,1.05); for(let y=.5;y<2.6;y+=.55) Cy(g,.175,.2,"#e53935",.55,y,1.05); Cy(g,.2,.08,"#616161",.55,2.6,1.05); [0,1,2].forEach(k=>{ const p=Sp(g,.14+k*.05,M("#cfd8dc",{transparent:true,opacity:.55,roughness:1}),.55+k*.12,2.85+k*.25,1.05); p.userData.keep=true; }); }
      if(lv>=3){ const bt=B(g,1.6,.06,.3,"#37474f",2.0,.55,.9); bt.rotation.z=.25; for(let k=0;k<4;k++) RBc(g,.16,.12,.16,.03,M(CC[k]),1.4+k*.35,.66+k*.09,.9); [1.3,2.7].forEach(x=>Cy(g,.03,.6,"#607d8b",x,0,.9)); }
      sign(g,"♻️ TIBBİ ATIK","#2e7d32",1.6,1.75,2.75,.5); },
    enerji:(g,lv)=>{ LAWN(g,2.5,2,4.9,3.9);
      for(let r=0;r<1+lv;r++){ const z=.6+r*.9; [.45,1.65,2.85].forEach(x=>{ Cy(g,.03,.55,"#90a4ae",x,0,z+.2); Cy(g,.03,.35,"#90a4ae",x,0,z-.15); });
        const p=new T.Group(); p.position.set(1.65,.5,z); p.rotation.x=-.5; g.add(p); B(p,2.7,.05,.8,"#cfd8dc",0,0,0); B(p,2.62,.02,.72,M("#1d3f74",{roughness:.18,metalness:.55}),0,.05,0);
        for(let k=1;k<6;k++) B(p,.01,.022,.72,"#90a4ae",-1.31+k*.437,.05,0); B(p,2.62,.022,.01,"#90a4ae",0,.05,0); }
      RBc(g,1.3,.95,1.0,.05,M("#eceff1",{roughness:.5}),4.0,0,3.25); B(g,1.32,.14,1.02,"#43a047",4.0,.8,3.25); B(g,.45,.7,.03,"#607d8b",3.75,0,3.76);
      for(let k=0;k<3;k++) Sp(g,.03,GLOW("#69f0ae",1.6),4.25+k*.1,.55,3.77); B(g,.35,.35,.02,"#fdd835",4.25,.15,3.77);
      const turb=(x,z,h)=>{ const tw=new T.Mesh(GK("Cylinder|.05,.11,"+h+",12",()=>new T.CylinderGeometry(.05,.11,h,12)),M("#f5f7f8",{roughness:.4})); tw.position.set(x,h/2,z); tw.castShadow=true; g.add(tw);
        RBc(g,.16,.16,.34,.06,M("#f5f7f8",{roughness:.4}),x,h-.02,z-.05); const hub=new T.Group(); hub.position.set(x,h+.06,z+.14); hub.userData.dyn=true; g.add(hub); Sp(hub,.06,"#ffffff",0,0,0);
        for(let k=0;k<3;k++){ const pv=new T.Group(); pv.rotation.z=k*Math.PI*2/3; hub.add(pv); const bl=RBc(pv,.1,1.0,.025,.02,M("#ffffff",{roughness:.4}),0,0,0); bl.position.set(0,.04,0); } spinners.push(hub); };
      if(lv>=2) turb(4.45,.7,2.6); if(lv>=3) turb(3.6,.45,2.2);
      sign(g,"⚡ ENERJİ","#f9a825",4.0,1.5,3.25,.5); }
  };
  function facModel(id,lx,lz,lv,st){ const g=G(lx,lz); if(CENV&&CENV.facModel){ try{ if(CENV.facModel(g,id,lv,st)) return g; }catch(e){ console.warn("tesis modeli",e); } } if(FANCY[id]){ FANCY[id](g,lv); return g; }
    if(id==="enerji"){ for(let r=0;r<1+lv;r++){ const p=B(g,2.7,.06,.85,M("#1d3f74",{roughness:.25,metalness:.45}),1.65,.5,.7+r*1.0); p.rotation.x=-.5; B(g,.06,.5,.06,"#90a4ae",.45,0,.75+r*1.0); B(g,.06,.5,.06,"#90a4ae",2.85,0,.75+r*1.0); }
      B(g,1.1,.85,.9,"#eceff1",4.0,0,3.3); B(g,.5,.35,.02,M("#ffd54f"),4.0,.25,3.76);
      if(lv>=2){ Cy(g,.07,2.8,"#eceff1",4.4,0,.9); B(g,.22,.2,.36,"#eceff1",4.4,2.75,.82); const hub=new T.Group(); hub.position.set(4.4,2.85,.6); hub.userData.dyn=true; g.add(hub); Sp(hub,.09,"#ffffff",0,0,0);
        for(let k=0;k<3;k++){ const pv=new T.Group(); pv.rotation.z=k*Math.PI*2/3; hub.add(pv); B(pv,.09,1.0,.03,"#ffffff",0,0,0).position.set(0,.52,0); } spinners.push(hub); } }
    else if(id==="kompresor"){ B(g,2.4,1.25,1.8,"#cfd8dc",1.5,0,2.4); B(g,2.5,.12,1.9,"#90a4ae",1.5,1.25,2.4); [.9,1.5,2.1].forEach(x=>B(g,.25,.25,.25,"#b0bec5",x,1.37,2.2));
      for(let k=0;k<Math.max(1,lv);k++){ const t=mk(GEO.cyl,M("#9fb3bd",{metalness:.5,roughness:.35}),.32,1.7,.32,3.9,.55,.8+k*.9,g); t.rotation.z=Math.PI/2; B(g,.06,.25,.06,"#607d8b",3.4,0,.8+k*.9); B(g,.06,.25,.06,"#607d8b",4.4,0,.8+k*.9); }
      B(g,1.4,.08,.08,"#607d8b",3.1,.95,1.6); }
    else if(id==="su"){ for(let k=0;k<lv+1;k++){ const x=.9+k*1.25; Cy(g,.5,1.5,M("#81d4fa",{roughness:.3,metalness:.2}),x,0,1.2); Sp(g,.5,M("#b3e5fc",{roughness:.3}),x,1.5,1.2).scale.set(.5,.22,.5); }
      B(g,1.6,.9,1.2,"#eceff1",3.6,0,2.9); B(g,1.7,.08,1.3,"#4fc3f7",3.6,.9,2.9); }
    else if(id==="atik"){ B(g,2.4,1.1,1.7,"#eceff1",1.6,0,2.6); B(g,2.42,.16,1.72,"#e53935",1.6,.8,2.6);
      ["#e53935","#fdd835","#1e88e5","#43a047","#e53935","#fdd835"].slice(0,2*lv).forEach((c,k)=>B(g,.5,.6,.45,c,3.6+(k%2)*.6,0,.8+Math.floor(k/2)*.6));
      if(lv>=2){ Cy(g,.16,2.6,"#9e9e9e",.7,0,1.1); Cy(g,.18,.1,"#616161",.7,2.6,1.1); } }
    else if(id==="otopark"){ B(g,4.6,.03,3.6,M("#5f6b73",{roughness:.95}),2.5,0,2); for(let k=0;k<5;k++) B(g,.06,.032,1.4,"#f5f5f5",.5+k*1.0,0,1.1);
      for(let k=0;k<2*lv;k++){ const c=car(CAR_COLS[(k+3)%CAR_COLS.length]); c.rotation.y=Math.PI/2; c.position.set(1+k%4*1.0,0,1.1+Math.floor(k/4)*1.9); g.add(c); } }
    else if(id==="ambulans"){ B(g,3,1.35,1.8,"#f5f5f5",1.7,0,2.9); B(g,3.02,.16,1.82,"#e53935",1.7,.85,2.9); B(g,1.2,1.0,.02,"#cfd8dc",1.7,0,1.99);
      for(let k=0;k<Math.max(1,lv);k++){ const a=new T.Group(); a.position.set(1+k*1.3,0,.8); a.rotation.y=Math.PI/2; g.add(a); B(a,1.0,.5,.52,"#ffffff",0,.12,0); B(a,1.02,.1,.54,"#e53935",0,.32,0); B(a,.35,.25,.5,"#ffffff",.38,.62,0);
        [[.32,.27],[-.32,.27],[.32,-.27],[-.32,-.27]].forEach(([x,z])=>{ const w=Cy(a,.12,.08,"#1b1b1b",x,0,z); w.rotation.x=Math.PI/2; w.position.set(x,.12,z); });
        const bc=B(a,.3,.06,.1,GLOW("#2979ff",1.5),0,.63,0); bc.userData.dyn=true; beacons.push(bc); } }
    else if(id==="turizm"){ const hh=1.2*(2+lv); B(g,2.3,hh,1.9,"#f3e5d8",1.4,0,1.4); B(g,2.4,.15,2.0,"#c08552",1.4,hh,1.4);
      for(let y=.5;y<hh-.3;y+=.6) for(let x=.5;x<2.4;x+=.45) B(g,.25,.3,.02,night&&((x*7+y*3)|0)%3?GLOW("#ffd966",1.1):M("#a9d6f0",{roughness:.15,metalness:.3}),x,y,2.36);
      B(g,1.8,.05,1.0,M("#4fc3f7",{roughness:.1,metalness:.2}),3.9,0,2.8); B(g,1.95,.08,1.15,"#eceff1",3.9,-.03,2.8);
      [3.2,4.5].forEach(x=>{ Cy(g,.02,.9,"#90a4ae",x,0,3.7); mk(GEO.cone,M("#ff7043"),.35,.2,.35,x,1.0,3.7,g); }); }
    return g; }
  if(snap.fac && hasLand){ const F=snap.fac, BXo=snap.BX, BYo=snap.BY;
    if(F.exp){ const x0=F.PW0+1-BXo, z0=-BYo, zEnd=D+1.3, ZD=zEnd-z0, RS=Math.min(4.6,(ZD-.6)/3);
      const OWNG=!!(CENV&&CENV.facGround);
      if(!OWNG){ mk(GEO.box,M(night?"#3d6e49":"#a5d6a7",{roughness:1}),17.5,.04,ZD,x0+8.75,.02,z0+ZD/2,null,false);
      [5.75,11.75].forEach(xx=>mk(GEO.box,M("#d8cfc0",{roughness:.95}),.7,.05,ZD,x0+xx,.03,z0+ZD/2,null,false));
      [1,2].forEach(r=>mk(GEO.box,M("#d8cfc0",{roughness:.95}),17.5,.05,.5,x0+8.75,.03,z0+.3+r*RS-.25,null,false)); }
      const SLOT={turizm:[2,0],enerji:[0,0],su:[1,0],kompresor:[0,1],atik:[2,1],otopark:[0,2],ambulans:[1,2]};
      (OWNG?[]:[[1,1],[2,2]]).forEach(([c,r])=>{ const px=x0+.5+c*6, pz=z0+.5+r*RS; tree(scene,px+1,pz+1,.9); tree(scene,px+4,pz+1.2,.8,"kiraz"); tree(scene,px+2.5,pz+3,.85,"cam"); bench(scene,px+2.5,pz+1.8,0); });
      F.list.forEach((f,i)=>{ const sl=f.slot||SLOT[f.id]||[i%3,Math.floor(i/3)]; const lx=x0+.5+sl[0]*6, lz=z0+.5+sl[1]*RS; if(lz+4>zEnd+.2) return;
        const pk=mk(GEO.box,M("#ffffff",{transparent:true,opacity:f.st.built?.0:.18}),5,.02,4,lx+2.5,.05,lz+2,null,false); pk.userData.fac=f.id; pk.userData.keep=true; pickable.push(pk);
        if(f.st.built) facModel(f.id,lx,lz,Math.max(1,f.lv),f.st);
        else { [[2.5,0,5,.05],[2.5,4,5,.05],[0,2,.05,4],[5,2,.05,4]].forEach(([x,z,w,d])=>B(scene,w,.06,d,"#ffffff",lx+x,.04,lz+z)); B(scene,.08,1.2,.08,"#8d6e63",lx+2.5,0,lz+2); B(scene,1.6,.6,.06,"#fff8e1",lx+2.5,.8,lz+2);
          const sg=label(`🏗 ${f.ic} ${f.t}`,"#8d6e63"); sg.position.set(lx+2.5,1.9,lz+2); sg.scale.multiplyScalar(.8); scene.add(sg); }
        if(f.st.ready && !snap.edit){ const txt=f.st.ready==="coin"? `🪙 +${fmt(f.st.amount)}` : f.st.ready==="maint"? "🔧 Bakım" : f.st.ready==="scan"? `📷 ${f.st.n} çekim`+(f.st.amount>=5?` · 🪙 ${fmt(f.st.amount)}`:"") : "✈️ VIP hasta"; facTags.push([f.id,txt,[lx+2.5,f.id==="turizm"?1.2*(2+f.lv)+.8:2.8,lz+2]]); } }); }
    else if(built){ const sx=F.PW0-1.4-BXo, sz=F.PD-4.2-BYo; B(scene,.1,1.6,.1,"#6d4c41",sx,0,sz); B(scene,2.3,.75,.08,"#fff3e0",sx,1.0,sz);
      const pk=mk(GEO.box,M("#ffffff",{transparent:true,opacity:0}),3,1.8,1,sx,.9,sz,null,false); pk.userData.expand=true; pk.userData.keep=true; pickable.push(pk);
      const sg=label(F.sign||"🗺 Genişleme arazisi","#6d4c41"); sg.position.set(sx,2.1,sz); scene.add(sg); } }
  /* --- IDLE HASTA DÖNGÜSÜ: kabul → (röntgen) → bölüm → ödeme → çıkış; istasyon halkaları --- */
  const walkers=[], passers=[];
  const strideG=(g,now,seed)=>{ const L=g.userData.limbs; if(!L) return; const a=Math.sin(now/170+seed); L[0].rotation.x=a*.55; L[1].rotation.x=-a*.55; L[2].rotation.x=-a*.45; L[3].rotation.x=a*.45; };
  if(STREET && !ANIM){
    for(let i=0;i<(mob?4:7);i++){ const g=person(scene,0,0,0,"patient",i*7+3); g.userData.dyn=true; g.position.y=.04; const dir=i%2?1:-1; passers.push({g,dir,x:-14+Math.random()*(W+28),z:D+(dir>0?1.95:2.85),v:.9+Math.random()*.5,seed:i}); }
    var stepWalkers=(dt,now)=>{ passers.forEach(q=>{ q.x+=q.dir*q.v*.6*dt; if(q.x>W+16) q.x=-16; if(q.x<-16) q.x=W+16; q.g.position.set(q.x,.04+(RM?0:Math.abs(Math.sin(now/170+q.seed))*.018),q.z); q.g.rotation.y=q.dir>0?Math.PI/2:-Math.PI/2; strideG(q.g,now,q.seed); }); };
  }
  if(ANIM){
    const walk=(x,y)=>{ if(x===ent.x&&y===D) return true; if(!inArea(x,y)) return false; if(BLOCK.has(x+","+y)||OCC.has(x+","+y)) return false; const r=inRoom(x,y); return !r||r.id==="reception"; };
    const zoneOf=(x,y)=>{ const r=inRoom(x,y); return r? r.id : (inArea(x,y)? "_hall" : "_out"); };
    const GATES=new Set(); const gate=(a,b)=>{ GATES.add(a+"|"+b); GATES.add(b+"|"+a); };
    rooms.forEach(r=>{ DOORS(r).forEach(o=>gate(o.x+","+o.y, o.ox+","+o.oy)); }); gate(ent.x+","+D, ent.x+","+(D-1));
    GATES_EXPORT=GATES;
    const edgeOk=(x1,y1,x2,y2)=> zoneOf(x1,y1)===zoneOf(x2,y2) || GATES.has(x1+","+y1+"|"+x2+","+y2);
    const navPath=(a,b,ok)=>{ const K=(x,y)=>x+","+y; const q=[a], prev=new Map([[K(a[0],a[1]),null]]); let hd=0;
      while(hd<q.length){ const [x,y]=q[hd++]; if(x===b[0]&&y===b[1]) break;
        for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=x+dx, ny=y+dy, k=K(nx,ny); if(prev.has(k)) continue; if(!ok(nx,ny)||!edgeOk(x,y,nx,ny)) continue; prev.set(k,[x,y]); q.push([nx,ny]); } }
      if(!prev.has(K(b[0],b[1]))) return null; const out=[]; let c=b; while(c){ out.push(c); c=prev.get(K(c[0],c[1])); } return out.reverse(); };
    const here=w=>{ const x=Math.floor(w.g.position.x), z=Math.floor(w.g.position.z); if((x>=0&&x<W&&z>=0&&z<D)||(x===ent.x&&z===D)) return [x,z]; return w.tile||[ent.x,D]; };
    const tp=(a,b)=>{ const ok=(x,y)=>((x===b[0]&&y===b[1])||(x===a[0]&&y===a[1])||walk(x,y)); let t=navPath(a,b,ok);
      const endOk=(x,y)=>(x===b[0]&&y===b[1])||(x===a[0]&&y===a[1])||(x===ent.x&&y===D);
      if(!t) t=navPath(a,b,(x,y)=>endOk(x,y)||(inArea(x,y)&&!BLOCK.has(x+","+y)&&!OCC.has(x+","+y)));
      if(!t) t=navPath(a,b,(x,y)=>endOk(x,y)||(inArea(x,y)&&!BLOCK.has(x+","+y)));
      return t? t.map(q=>[q[0]+.5,q[1]+.5]) : [[b[0]+.5,b[1]+.5]]; };
    const inPath=(room,a,b)=>{ const R=ROOMBOX[room]; if(!R) return [[b[0]+.5,b[1]+.5]];
      const ok=(x,y)=>{ if(x<R.x||x>=R.x+R.w||y<R.y||y>=R.y+R.d) return false; if(x===b[0]&&y===b[1]) return true; return !OCC.has(x+","+y); };
      const t=gridPath(a,b,ok); return t? t.map(q=>[q[0]+.5,q[1]+.5]) : [[b[0]+.5,b[1]+.5]]; };
    const pickR=a=>a[Math.floor(Math.random()*a.length)];
    const stride=(g,now,seed)=>{ const L=g.userData.limbs; if(!L) return; const a=Math.sin(now/170+seed); L[0].rotation.x=a*.55; L[1].rotation.x=-a*.55; L[2].rotation.x=-a*.45; L[3].rotation.x=a*.45; };
    const still=g=>{ const L=g.userData.limbs; if(L) L.forEach(l=>l.rotation.x=0); };
    const PT=[
      {k:"normal",ic:"🧑",w:46,pat:34,pay:1,speed:1,scale:1,dur:1},
      {k:"cocuk", ic:"🧒",w:16,pat:20,pay:.8,speed:1.25,scale:.74,dur:.8},
      {k:"yasli", ic:"🧓",w:14,pat:46,pay:1.05,speed:.7,scale:.95,dur:1.2},
      {k:"korku", ic:"😰",w:12,pat:26,pay:1.1,speed:.95,scale:1,dur:1.45},
      {k:"vip",   ic:"👔",w:8, pat:18,pay:2.2,speed:1.1,scale:1,dur:1,gold:true},
      {k:"acil",  ic:"🚑",w:4, pat:14,pay:1.8,speed:1.3,scale:1,dur:1.1,rush:true}];
    if(snap.resVip) PT.forEach(t=>{ if(t.k==="vip") t.w+=snap.resVip; });
    if(snap.dist){ PT.forEach(t=>{ if(t.k==="vip") t.w+=snap.dist.vip||0; if(t.k==="cocuk"||t.k==="yasli") t.w+=(snap.dist.kid||0)/2; if(t.k==="acil") t.w+=snap.dist.rush||0; }); }
    if(snap.ev==="okul") PT.forEach(t=>{ if(t.k==="cocuk") t.w+=120; });
    if(snap.ev==="grip") PT.forEach(t=>{ if(t.k==="normal") t.w+=30; });
    const PTW=PT.reduce((a,b)=>a+b.w,0);
    const pickType=()=>{ let r=Math.random()*PTW; for(const t of PT){ r-=t.w; if(r<=0) return t; } return PT[0]; };
    const CPL=[{t:"Kanal tedavisi",ic:"🌀",rooms:["endo"]},{t:"Diş çekimi",ic:"🦴",rooms:["surgery"]},{t:"Dolgu",ic:"🪥",rooms:["op1","op2"]},
      {t:"Diş taşı temizliği",ic:"🪒",rooms:["perio"]},{t:"Protez ölçüsü",ic:"🧪",rooms:["lab","op1","op2"]},{t:"İmplant",ic:"🔩",rooms:["implant"]},
      {t:"Kontrol",ic:"🩺",rooms:["op1","op2","endo","perio"]}].concat((snap.resCpl||[]).map(c=>({t:c[0],ic:c[1],rooms:c[2],res:true})));
    const RC=2*Math.PI*15;
    const ringEl=(icon)=>{ const el=document.createElement("div"); el.className="c3d-ring"; el.innerHTML=`<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" class="bg"/><circle cx="18" cy="18" r="15" class="fg" style="stroke-dasharray:${RC};stroke-dashoffset:${RC}"/></svg><span class="ri">${icon}</span>`; el.style.display="none"; overlay.append(el); return el; };
    const ST=[]; STX=ST;
    const deskSt= DESKP? Object.assign({type:"desk",icon:"📝",y:1.75},DESKP) : {type:"desk",icon:"📝",y:1.75,x:ent.x+.5,z:D-1.5,sx:ent.x+.5,sz:D-1.5,tile:[ent.x,D-2]};
    ST.push(deskSt);
    for(let L=1;L<(snap.lanes||1);L++){ const off=(L%2? 1:-1)*Math.ceil(L/2)*.78; ST.push(Object.assign({},deskSt,{x:deskSt.x+off,sx:deskSt.sx+off,z:deskSt.z,sz:deskSt.sz,tile:deskSt.tile})); }
    if(XRP) ST.push(Object.assign({type:"xray",icon:"🩻",y:1.9},XRP));
    CH_SLOTS.forEach(c=>ST.push(Object.assign(c,{type:"chair",icon:"🦷",y:1.65,sx:c.x,sz:c.z})));
    const RINGC={chair:"#26a69a",xray:"#7e57c2",desk:"#1e88e5"};
    ST.forEach(st=>{ st.busy=null; st.el=ringEl(st.icon); st.el.classList.add("flr"); st.fg=st.el.querySelector(".fg"); st.ic=st.el.querySelector(".ri");
      /* ilerleme: başın üstünde tahta yerine yerde ince bir halka */
      const big=st.type==="chair", r0=big?.6:.27, r1=big?.67:.33, gq=new T.RingGeometry(r0,r1,48,1,Math.PI/2,Math.PI*2);
      const mk2=(op,col,geo)=>{ const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false})); m.rotation.x=-Math.PI/2; m.position.set(big?st.x:st.sx,.137,big?st.z:st.sz); m.renderOrder=2; m.userData.dyn=true; m.visible=false; scene.add(m); return m; };
      st.ring={bg:mk2(.32,"#ffffff",gq), fg:mk2(.92,RINGC[st.type]||"#26a69a",gq.clone()), n:48, fl:0}; });
    const depts=[...new Set(CH_SLOTS.map(c=>c.room))];
    const rm=id=>{ try{ return snap.roomMult? snap.roomMult(id) : 1; }catch(e){ return 1; } };
    const treatDur=st=>(11+Math.random()*4)/((.8+.2*(st.lv||1))*rm(st.room)*(snap.pspd||1))*(snap.ev==="elektrik"?2.6:1);
    const chairsN=Math.max(1,CH_SLOTS.length), estC=chairsN*3600/(treatDur({lv:2})+14);
    let acc=0, clk=0, saveT=0;
    const badge=()=>{ const el=document.createElement("div"); el.className="c3d-badge"; el.style.display="none"; overlay.append(el); return el; };
    const mkW=(seed,kind)=>{ const g=new T.Group(); g.position.set(-30,.04,D+2.4); g.userData.dyn=true; g.visible=false; scene.add(g);
      const c=CK.build(Object.assign(specFor(kind||"patient",seed),{mouthSep:true})); const stand=new T.Group(); g.add(stand); stand.add(c.g); stand.userData.limbs=c.limbs; stand.userData.char=c;
      stand.userData.mouth={jaw:c.mouth,mouth:c.mouth,y0:c.mouth.position.y,sy0:c.mouth.scale.y}; const sit=stand, lie=stand; const props=mkProps(c);
      return {g,stand,sit,lie,seed,props,active:false,path:null,cb:null,p:0,tile:null,wait:false,need:null,phase:null,seat:null,st:null,since:0,el:badge(),type:PT[0],mood:1,pat:40,cpl:CPL[0]}; };
    /* 🎬 hasta canlılığı: elde telefon/dergi/çay, koltukta önlük, kanal tedavisinde lastik örtü */
    const PROPM={ph:M("#263238",{roughness:.4}), scr:GLOW("#90caf9",.9), mag:M("#fafafa",{roughness:.8}), mag2:M("#e57373",{roughness:.8}), tea:M("#b5521b",{roughness:.15}), glass:M("#fff8e1",{transparent:true,opacity:.55,roughness:.05}), card:M("#1565c0",{roughness:.4}), bib:M("#81d4fa",{roughness:.9}), dam:M("#43a047",{roughness:.7}), tick:M("#fffde7",{roughness:.8}), cup:M("#fafafa",{roughness:.6}), water:M("#81d4fa",{roughness:.1})};
    const mkProps=c=>{ const P={};
      P.phone=new T.Group(); B(P.phone,.05,.092,.009,PROPM.ph,0,-.046,0); B(P.phone,.042,.078,.002,PROPM.scr,0,-.04,.006); P.phone.position.set(.005,-.235,.035); P.phone.rotation.set(-.5,0,0); c.fore[0].add(P.phone);
      P.mag=new T.Group(); [-1,1].forEach(s=>{ const pg=B(P.mag,.12,.004,.16,s<0?PROPM.mag2:PROPM.mag,s*.06,0,0); pg.rotation.z=-s*.18; }); P.mag.position.set(-.03,-.25,.06); P.mag.rotation.set(.2,0,0); c.fore[1].add(P.mag);
      P.glass=new T.Group(); Cy(P.glass,.021,.066,PROPM.glass,0,0,0); Cy(P.glass,.018,.045,PROPM.tea,0,.004,0); P.glass.position.set(0,-.245,.04); c.fore[0].add(P.glass);
      P.card=new T.Group(); B(P.card,.054,.004,.086,PROPM.card,0,0,0); P.card.position.set(0,-.25,.035); c.fore[0].add(P.card);
      P.tick=new T.Group(); B(P.tick,.045,.002,.07,PROPM.tick,0,0,0); P.tick.position.set(0,-.25,.035); P.tick.rotation.set(.3,0,0); c.fore[0].add(P.tick);
      P.cup=new T.Group(); Cy(P.cup,.02,.055,PROPM.cup,0,-.02,0); Cy(P.cup,.017,.004,PROPM.water,0,.03,0); P.cup.position.set(0,-.245,.04); c.fore[0].add(P.cup);
      P.bib=new T.Group(); const bb=B(P.bib,.2,.004,.17,PROPM.bib,0,0,0); bb.rotation.x=Math.PI/2; P.bib.position.set(0,.19,.135); c.spine.add(P.bib);
      P.dam=new T.Group(); const dm=B(P.dam,.15,.004,.13,PROPM.dam,0,0,0); dm.rotation.x=Math.PI/2; P.dam.position.set(0,.055,.125); c.head.add(P.dam);
      Object.values(P).forEach(o=>{ o.visible=false; o.traverse(m=>{ if(m.isMesh){ m.castShadow=false; m.userData.dyn=true; } }); }); return P; };
    const QI=new T.Quaternion(), V3a=new T.Vector3(), V3b=new T.Vector3(), V3c=new T.Vector3();
    const upright=o=>{ o.parent.updateWorldMatrix(true,false); o.parent.getWorldQuaternion(QI); o.quaternion.copy(QI.invert()); };
    const showP=(w,k)=>{ const P=w.props; if(!P) return; for(const n in P){ const v=k.indexOf(n)>=0; if(P[n].visible!==v) P[n].visible=v; } };
    const mouthAt=(c,out)=>boneW(c.head,0,.06,.12,out);
    const LIE={hy:.51,sx:-1.08,hx:.5,t:-1.22,s:.26};
    const animW=(w,dt,now)=>{ const c=w.stand.userData.char; if(!c||!w.active||!w.g.visible) return; const t=now/1000+w.seed*1.37;
      if(w.fresh){ w.fresh=false; CK.pose(c, w.pz==="sit"?"sit":"stand"); if(w.yawT!=null) w.g.rotation.y=w.yawT; }
      if(w.yawT!=null) w.g.rotation.y=AN.dang(w.g.rotation.y,w.yawT,w.path?9:6,dt);
      // yürüyüş
      if(w.path){ showP(w,w.hasTea&&w.seat?["glass"]:w.tkHold?["tick"]:[]); AN.walk(c,w.ph||0,1,16,dt,!!w.tkHold); if(w.tkHold){ AN.arm(c,0,-.45,0,-.12,-1.1,6,dt); } return; }
      // sıra fişi kioskı
      if(w.kioskT>0 && REC.kiosk){ const K=REC.kiosk; AN.stand(c,t,7,dt,0); const u=1.5-w.kioskT; c.head.rotation.x+=(.35-c.head.rotation.x)*AN.fk(5,dt);
        if(u<.95){ showP(w,[]); V3a.set(K.kx,1.02,K.kz); AN.ik(c,0,V3a,-.6,-.5,-.2,8,dt); } else { showP(w,["tick"]); w.tkHold=true; V3a.set(K.kx+(K.x-K.kx)*.3,.95,K.kz); AN.ik(c,0,V3a,-.6,-.5,-.2,6,dt); if(K.tk) K.tk.visible=false; }
        AN.arm(c,1,-.05,0,.08,-.2,5,dt); return; }
      // su sebili
      if(w.drinkT>0 && REC.water){ const Wt=REC.water; AN.stand(c,t,7,dt,0); const u=3.2-w.drinkT;
        if(u<1.1){ showP(w,["cup"]); V3a.set(Wt.x,.66,Wt.z); AN.ik(c,0,V3a,-.6,-.5,-.2,8,dt); c.head.rotation.x+=(.4-c.head.rotation.x)*AN.fk(5,dt); }
        else { showP(w,["cup"]); const sip=u>1.6&&u<2.6; if(sip){ mouthAt(c,V3a); V3a.y-=.03; fwdOf(w.g,V3b); V3a.addScaledVector(V3b,.07); AN.ik(c,0,V3a,-.6,-.5,-.2,7,dt); c.head.rotation.x+=(-.25-c.head.rotation.x)*AN.fk(5,dt); } else AN.arm(c,0,-.45,0,-.12,-1.2,6,dt); }
        upright(w.props.cup); AN.arm(c,1,-.05,0,.08,-.2,5,dt); return; }
      // koltuktan kalkış
      if(w.rising>0){ w.rising-=dt; showP(w,[]); const u=w.rising; if(u>.45){ AN.body(c,.44,.04,0,0,0,0,-1.5,-1.5,1.46,1.46,4.5,dt); AN.arm(c,0,-.5,0,-.15,-.9,5,dt); AN.arm(c,1,-.5,0,.15,-.9,5,dt); }
        else { AN.stand(c,t,7,dt); AN.relaxArms(c,7,dt,t); }
        if(w.rising<=0){ w.rising=0; const f=w.afterRise; w.afterRise=null; f&&f(); } return; }
      const st=w.st;
      // tedavi koltuğunda
      if(st && st.type==="chair"){ const kk=st.dur==null? 4 : (st.t<1.1? 2.6 : 6);
        AN.body(c,LIE.hy,LIE.sx+Math.sin(t*1.5)*.012,0,0,LIE.hx,(w.look||0),LIE.t,LIE.t+.04,LIE.s,LIE.s+.06*Math.max(0,Math.sin(t*.7)),kk,dt);
        boneW(c.spine,-.07,.06+Math.max(0,Math.sin(t*.9))*.02,.16,V3a); AN.ik(c,0,V3a,-.9,-.25,-.1,kk,dt); boneW(c.spine,.06,.05,.16,V3b); AN.ik(c,1,V3b,.9,-.25,-.1,kk,dt);
        const o=w.mouthO||0; w.mo=AN.dmp(w.mo||0,o,10,dt); const mw=w.stand.userData.mouth; if(mw&&mw.mouth){ mw.mouth.position.y=mw.y0-w.mo*.009; mw.mouth.scale.y=mw.sy0*(1+w.mo*2.4); }
        showP(w, (st.dur!=null&&st.room==="endo"&&w.mo>.35)? ["bib","dam"] : ["bib"]); return; }
      if(w.stand.userData.mouth){ const mw=w.stand.userData.mouth; if(w.mo){ w.mo=AN.dmp(w.mo,0,8,dt); if(w.mo<.004) w.mo=0; mw.mouth.position.y=mw.y0-w.mo*.009; mw.mouth.scale.y=mw.sy0*(1+w.mo*2.4); } }
      // bankoda: kayıt (konuşur) / ödeme (kartı uzatır)
      if(st && st.type==="desk"){ AN.stand(c,t,6,dt,Math.sin(t*.8)*.08); const pay=w.phase==="pay"; const ss0=st.t/(st.dur||1); showP(w,pay?["card"]:(w.tkHold&&ss0<.4)?["tick"]:[]); if(!pay && ss0>=.4) w.tkHold=false;
        if(!pay && w.tkHold && st.payPt){ AN.ik(c,0,st.payPt,-.5,-.6,-.3,7,dt); AN.arm(c,1,.03,0,.07,-.15,6,dt); return; }
        if(pay && st.payPt){ const ss=st.t/(st.dur||1), reach=ss>.25&&ss<.8? 1 : 0; if(reach){ AN.ik(c,0,st.payPt,-.5,-.6,-.3,7,dt); } else AN.arm(c,0,-.35,0,-.1,-1.0,6,dt); AN.arm(c,1,.03,0,.07,-.15,6,dt); }
        else { const g2=Math.sin(t*2.3); AN.arm(c,0,-.25+g2*.08,0,-.12,-.7-g2*.15,5,dt); AN.arm(c,1,.04,0,.07,-.18,5,dt); c.head.rotation.x+=Math.sin(t*3.1)*.004; }
        return; }
      if(st && st.type==="xray"){ showP(w,[]); AN.stand(c,t,6,dt); AN.relaxArms(c,6,dt,t); return; }
      // bekleme koltuğunda
      if(w.seat && w.pz==="sit" && w.seat.kid){ showP(w,[]); const ty2=w.seat.toy, ph=(t*1.6+w.seed)%6;
        AN.body(c,.1,.32+Math.sin(t*1.3)*.04,0,0,.45,Math.sin(t*.7)*.25,-1.5,-1.5,.12,.12,5,dt);
        if(ty2){ fwdOf(w.g,V3b); sideOf(w.g,V3c); V3a.set(w.g.position.x,0,w.g.position.z).addScaledVector(V3b,.22).addScaledVector(V3c,-.06+Math.sin(ph)*.05); V3a.y=.2+Math.max(0,Math.sin(t*2.2))*.1; AN.ik(c,0,V3a,-.5,-.7,-.2,6,dt);
          V3a.set(w.g.position.x,0,w.g.position.z).addScaledVector(V3b,.24).addScaledVector(V3c,.07+Math.cos(ph)*.04); V3a.y=.18+Math.max(0,Math.cos(t*1.9))*.08; AN.ik(c,1,V3a,.5,-.7,-.2,6,dt); }
        return; }
      if(w.seat && w.pz==="sit"){ const iv=w.iv||0; const hy=.42;
        if(w.reachT>0 && w.reachPt){ w.reachT-=dt; showP(w,[]); AN.sit(c,hy,t,6,dt,.15,0); AN.ik(c,0,w.reachPt,-.6,-.5,-.2,8,dt); AN.arm(c,1,-.32,0,.12,-.72,5,dt); return; }
        if(w.hasTea){ showP(w,["glass"]); const cyc=(t+w.seed)%8.5, sip=cyc>6.6&&cyc<8.1;
          AN.sit(c,hy,t,6,dt,sip?-.05:.12,0);
          if(sip){ mouthAt(c,V3a); V3a.y-=.035; fwdOf(w.g,V3b); V3a.addScaledVector(V3b,.07); AN.ik(c,0,V3a,-.6,-.5,-.2,6,dt); }
          else AN.arm(c,0,-.48,0,-.14,-1.2,5,dt);
          AN.arm(c,1,-.32,0,.12,-.72,5,dt); upright(w.props.glass); return; }
        if(iv===0){ showP(w,["phone"]); AN.sit(c,hy,t,6,dt,.42,0); AN.arm(c,0,-.82,0,-.2,-1.72+Math.sin(t*3)*.02,5,dt); AN.arm(c,1,-.38,0,.14,-.78,5,dt); return; }
        if(iv===1){ showP(w,["mag"]); AN.sit(c,hy,t,6,dt,.36,Math.sin(t*.6)*.05); AN.arm(c,0,-.62,0,-.32,-1.3,5,dt); AN.arm(c,1,-.62,0,.32,-1.3,5,dt); return; }
        if(iv===2){ showP(w,[]); let hyw=Math.sin(t*.42)*.75; if(REC.tv){ const P2=REC.tv.pos, a=Math.atan2(P2[0]-w.g.position.x,P2[1]-w.g.position.z)-w.g.rotation.y; hyw=Math.max(-1.15,Math.min(1.15,AN.wrap(a)))+Math.sin(t*.3)*.06; }
          AN.sit(c,hy,t,5,dt,REC.tv?-.08:0,hyw); AN.arm(c,0,-.34,0,-.12,-.74,5,dt); AN.arm(c,1,-.34,0,.12,-.74,5,dt); return; }
        showP(w,[]); AN.sit(c,hy,t,5,dt,.08,Math.sin(t*.3)*.25); c.spine.rotation.x-=.08; AN.arm(c,0,-.42,0,-.5,-1.95,5,dt); AN.arm(c,1,-.36,0,.5,-1.95,5,dt); return; }
      // ayakta bekleme
      showP(w,[]); AN.stand(c,t,6,dt,Math.sin(t*.5)*.5); AN.relaxArms(c,6,dt,t); };
    const pose=(w,m)=>{ w.pz=m; w.stand.visible=true; if(m==="sit") w.iv=w.type&&w.type.k==="cocuk"? 2 : Math.floor(Math.random()*4); };
    const move=(w,pts,cb)=>{ const P=[[w.g.position.x,w.g.position.z]].concat(pts); const seg=[]; let L=0; for(let i=0;i<P.length-1;i++){ const l=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]); seg.push(l); L+=l; } w.path={P,seg,L}; w.p=0; w.cb=cb; pose(w,"stand"); };
    const goWait=(w,need,phase)=>{ w.need=need; w.phase=phase; w.wait=true; w.since=clk; if(w.type.rush&&need==="chair") w.since=clk-999;
      const kidW=w.type&&w.type.k==="cocuk"; let free=SEATS.filter(q=>!q.busy&&(kidW||!q.kid)); if(kidW){ const kf=free.filter(q=>q.kid); if(kf.length&&Math.random()<.85) free=kf; }
      if(free.length){ const seat=pickR(free); seat.busy=true; w.seat=seat; move(w,tp(here(w),seat.tile).concat([[seat.x,seat.z]]),()=>{ w.tile=seat.tile; if(w.wait){ pose(w,"sit"); w.yawT=seat.rot||0; } }); }
      else { const t=w.tile||deskSt.tile; move(w,[[t[0]+.5+(Math.random()-.5)*.6,t[1]+.5+(Math.random()-.5)*.6]],()=>{}); } };
    /* sıra numarası ekranı: çağrılan hasta ve gideceği yer, kısa bir gong */
    let TKN=100+Math.floor(Math.random()*60), chimeAt=-99;
    const qName=(w,st)=> st.type==="desk"? (w.phase==="pay"?"Ödeme · banko":"Kayıt · banko") : st.type==="xray"? "Röntgen" : ((rooms.find(r=>r.id===st.room)||{}).t||"Muayene");
    const qCall=(w,st)=>{ const Q=REC.q; if(!Q||!w.tk) return; Q.list.unshift([w.tk,qName(w,st)]); if(Q.list.length>3) Q.list.length=3; Q.flash=1.6; Q.dirty=true; if(clk-chimeAt>7){ chimeAt=clk; try{ if(!RO) amb("call"); }catch(e){} } };
    const kioskThen=(w,cb)=>{ const K=REC.kiosk; if(!K||RM){ cb(); return; } const kt=[Math.floor(K.x),Math.floor(K.z)];
      move(w,tp(here(w),kt).concat([[K.x,K.z]]),()=>{ w.kioskT=1.5; w.kioskCb=cb; w.yawT=K.face; pose(w,"stand"); if(K.tk) K.tk.visible=true; }); };
    const leaveRoom=(w,st)=>{ const d=st.door; const ins=(st.ins&&st.ins.length)? st.ins.slice().reverse() : [[st.sx,st.sz]]; return ins.concat([[d.x+.5,d.y+.5],[d.ox+.5,d.oy+.5]]); };
    const serve=(w,st)=>{ st.t=0; st.dur= st.type==="chair"? treatDur(st)*(w.type.dur||1)*(st.dentP&&st.dentP.en!=null? 1.2-.2*st.dentP.en : 1) : st.type==="xray"? 5.5/rm("xray") : (w.phase==="pay"? 3.6 : 4.2)/((snap.deskMult||1)*rm("reception"));
      if(st.ring){ st.ring.bg.visible=st.ring.fg.visible=true; st.ring.fg.geometry.setDrawRange(0,0); st.ring.fg.material.color.set(st.type==="desk"&&w.phase==="pay"?"#f9a825":(RINGC[st.type]||"#26a69a")); st.ring.fg.scale.set(1,1,1); st.ring.fg.material.opacity=.92; }
      st.el.style.display=""; st.fg.style.stroke= st.type==="chair"? "#26a69a" : st.type==="xray"? "#7e57c2" : (w.phase==="pay"? "#f9a825" : "#1e88e5"); st.ic.textContent= st.type==="desk"&&w.phase==="pay"? "💳" : st.icon;
      if(st.type==="chair"){ pose(w,"lie"); w.g.position.set(st.x,.12,st.z); w.g.rotation.y=st.rot; w.yawT=st.rot; w.mouthO=0; } else { pose(w,"stand"); w.yawT= st.type==="desk"? Math.PI : 0; if(st.type==="desk") st.payPt=new T.Vector3(st.sx-.08,.97,st.z+.36); } };
    const goTo=(w,st)=>{ st.busy=w; w.st=st; w.wait=false; w.hasTea=false; w.teaBy=null; w.drinkT=0; w.errand=null; w.kioskT=0; if(w.seat){ w.seat.busy=false; w.seat=null; } qCall(w,st);
      if(st.type==="desk") move(w,tp(here(w),st.tile).concat([[st.sx,st.sz]]),()=>{ w.tile=st.tile; serve(w,st); });
      else { const d=st.door; const ins=(st.type==="chair"&&st.tile)? inPath(st.room,[d.x,d.y],st.tile) : st.type==="xray"? inPath(st.room,[d.x,d.y],[Math.floor(st.sx),Math.floor(st.sz)]).concat([[st.sx,st.sz]]) : [[st.sx,st.sz]]; st.ins=ins; move(w,tp(here(w),[d.ox,d.oy]).concat([[d.x+.5,d.y+.5]],ins),()=>serve(w,st)); } };
    const popCoin=(txt)=>{ const el=document.createElement("div"); el.className="c3d-pop"; el.textContent=txt; overlay.append(el); V.set(deskSt.x,2.2,deskSt.z).project(cam); const px=(V.x+1)/2*stage.clientWidth, py=(1-V.y)/2*stage.clientHeight; el.style.left=px+"px"; el.style.top=py+"px"; setTimeout(()=>el.remove(),1300);
      const m=/\+(\d+)/.exec(txt); if(m && !RO){ try{ const r=stage.getBoundingClientRect(); coinFly(r.left+px,r.top+py,+m[1]); amb("cash"); }catch(e){} } };
    const touch=()=>{ if(!saveT){ saveT=setTimeout(()=>{ saveT=0; try{ save(); pushBoard(); }catch(e){} },3000); } };
    const payout=(w)=>{ if(RO){ popCoin('✔'); return; } try{ progTrack("patient",1); if(w&&w.foreign){ progTrack("foreign",1); S.clinic.foreignN=(S.clinic.foreignN||0)+1; } }catch(e){} if(w&&w.star){ try{ S.coins+=180; noteClinicPayment("patient",180); bumpRep(4); liveCoins(); }catch(e){} popCoin('🌟 +180 🪙'); touch(); } const mult=(snap.ev==="grip"?1.2:1)*(w?w.type.pay:1)*(w? (w.mood>.66?1.15:w.mood>.33?1:.75) :1)*(snap.resPay||1)*((w&&w.cpl&&w.cpl.res)?1.35:1); let left=0; try{ left=clinicDailyLeft(); }catch(e){} if(left<=0){ popCoin("🪙 kasa dolu"); return; }
      let net=0; try{ net=clinicNetPerHour(); }catch(e){} acc+=Math.max(1.2,net*.6/estC)*mult; const n=Math.min(left,Math.max(1,Math.floor(acc))); if(n<=0){ popCoin("✔"); return; } acc-=n;
      S.coins+=n; S.clinic.totalClaimed=(S.clinic.totalClaimed||0)+n; resetDaily(); S.daily.clinicClaimed=(S.daily.clinicClaimed||0)+n; noteClinicPayment("patient",n); save(); popCoin(`+${n} 🪙`); try{ liveCoins(); }catch(e){}
      if(!saveT){ saveT=setTimeout(()=>{ saveT=0; try{ save(); pushBoard(); }catch(e){} },3000); } };
    const finish=(w,st)=>{ st.busy=null; st.el.style.display="none"; w.st=null; if(st.ring){ st.ring.bg.visible=false; st.ring.fl=.45; }
      if(w.phase==="reg"){ if(!w.dept){ w.el.textContent="🚫"; w.mood=0; touch(); const side=ent.x+.5+(Math.random()<.5?-1:1)*(8+Math.random()*3); try{ bumpRep(-1); }catch(e){} move(w,leavePath(w,side),()=>{ w.active=false; w.g.visible=false; w.el.style.display="none"; }); return; } if(XRP && !w.type.rush && Math.random()<.4) goWait(w,"xray","xr"); else goWait(w,"chair","tr"); return; }
      if(w.phase==="xr"){ move(w,leaveRoom(w,st),()=>{ w.tile=[st.door.ox,st.door.oy]; goWait(w,"chair","tr"); }); return; }
      if(w.phase==="tr"){ if(st.dentP&&st.dentP.en!=null) st.dentP.en=Math.max(0,st.dentP.en-.085-Math.random()*.03); if(st.asstP&&st.asstP.en!=null) st.asstP.en=Math.max(0,st.asstP.en-.07-Math.random()*.03);
        w.mouthO=0; w.rising=RM? .01 : 1.05; w.afterRise=()=>move(w,leaveRoom(w,st),()=>{ w.tile=[st.door.ox,st.door.oy]; goWait(w,"desk","pay"); }); return; }
      if(w.phase==="pay"){ payout(w); if(w.mood>.66){ try{ bumpRep(1); }catch(e){} } touch(); const side=ent.x+.5+(Math.random()<.5?-1:1)*(8+Math.random()*3); move(w,leavePath(w,side),()=>{ w.active=false; w.g.visible=false; w.el.style.display="none"; }); } };
    const spawnF=(w)=>{ const A=CENV.arrive(); if(!A||!A.path||!A.path.length) return false;
      w.active=true; w.phase=null; w.need=null; w.g.visible=true; w.fresh=true; w.hasTea=false; w.rising=0; w.type=Object.assign({},FT,{ic:FLAGS[Math.floor(Math.random()*FLAGS.length)]}); w.foreign=true; w.mood=1; w.pat=w.type.pat; w.angry=false; w.star=false;
      const avail=CPL.filter(c=>c.rooms.some(r=>depts.includes(r))); w.cpl= avail.length? avail[Math.floor(Math.random()*avail.length)] : CPL[0]; w.dept=w.cpl.rooms.filter(r=>depts.includes(r))[0]||null;
      w.g.scale.set(1,1,1); w.el.textContent=w.type.ic; w.el.className="c3d-badge yab"; w.g.position.set(A.path[0][0],.04,A.path[0][1]); w.tile=[ent.x,D];
      w.tk="T-"+(++TKN); w.tkHold=false;
      move(w,A.path.slice(1).concat([[ent.x+.5,D+2.4],[ent.x+.5,D+.5]]),()=>{ w.tile=[ent.x,D]; try{ amb("door"); }catch(e){} kioskThen(w,()=>goWait(w,"desk","reg")); }); return true; };
    const leavePath=(w,side)=>{ const base=tp(here(w),[ent.x,D]).concat([[ent.x+.5,D+.5],[ent.x+.5,D+2.4]]); if(w.foreign&&CENV&&CENV.leave){ const L=CENV.leave(); if(L&&L.length) return base.concat(L); } return base.concat([[side,D+2.4]]); };
    const spawn=(w)=>{ w.foreign=false; w.phase=null; w.need=null; w.active=true; w.g.visible=true; w.fresh=true; w.hasTea=false; w.teaBy=null; w.rising=0; w.type=pickType(); w.mood=1; w.pat=w.type.pat; w.angry=false;
      const avail=CPL.filter(c=>c.rooms.some(r=>depts.includes(r)));
      w.cpl= avail.length&&Math.random()<.88? avail[Math.floor(Math.random()*avail.length)] : CPL[Math.floor(Math.random()*CPL.length)];
      w.dept= w.cpl.rooms.filter(r=>depts.includes(r))[0]||null;
      const sc=w.type.scale; w.g.scale.set(sc,sc,sc);
      w.star=false; if(snap.ev==="unlu" && !walkers.some(q=>q.active&&q.star)){ w.star=true; w.type=PT.find(t=>t.k==="vip")||w.type; }
      w.el.textContent=w.star?"🌟":w.type.ic; w.el.className="c3d-badge"+(w.type.gold||w.star?" vip":"")+(w.type.rush?" acil":"");
      const side=ent.x+.5+(Math.random()<.5?-1:1)*(2.5+Math.random()*2.5); w.g.position.set(side,.04,D+2.4); w.tile=[ent.x,D];
      w.tk=(w.type.rush?"E-":w.type.gold||w.star?"V-":"A-")+(++TKN); w.tkHold=false;
      move(w,[[ent.x+.5,D+2.4],[ent.x+.5,D+.5]],()=>{ w.tile=[ent.x,D]; try{ if(Math.random()<.5) amb("door"); }catch(e){} kioskThen(w,()=>goWait(w,"desk","reg")); }); };
    const N=mob? 7 : 11; for(let i=0;i<N;i++) walkers.push(mkW(i*5+2));
    /* yabancı hastalar (sahil şehri): yazlık kıyafetli, gemi/yatla iskeleye gelir, daha çok öder */
    const FLAGS=["🇩🇪","🇬🇧","🇳🇱","🇷🇺","🇫🇷","🇸🇪","🇺🇸","🇮🇹","🇳🇴","🇵🇱"];
    const FT={k:"yabanci",ic:"🌍",w:0,pat:38,pay:2.4,speed:1,scale:1,dur:1.1,foreign:true};
    const FRATE=CENV&&CENV.arrive? (CENV.cruise? .6 : .35) : 0;
    if(FRATE && CENV.cruise && !RO && !window.__tepsiCruiseToast){ window.__tepsiCruiseToast=1; setTimeout(()=>{ try{ toast("🛳️ Bugün Mavi Liman'da kruvaziyer günü: gemilerle çok yabancı hasta gelecek!"); }catch(e){} },1500); }
    if(FRATE){ for(let i=0;i<(mob?3:5);i++){ const w=mkW(i*11+5,"tourist"); w.tour=true; walkers.push(w); } }
    let me=null;
    if(!RO && snap.look && snap.look.show!==false){ const corr=[]; for(let y=0;y<D;y++) for(let x=0;x<W;x++){ if(!inRoom(x,y) && !BLOCK.has(x+","+y) && !OCC.has(x+","+y)) corr.push([x,y]); }
      if(corr.length){ const g=new T.Group(); g.userData.dyn=true; scene.add(g); const AT=["#1c7562","#e53935","#1e88e5","#8e24aa","#fb8c00","#43a047","#263238","#f06292"], AH=["#3b2a20","#1f1a17","#7a4b2a","#c9a46a","#9e9e9e","#e57373"];
        const pc=CK.build(Object.assign(specFor("patient",7),{top:{t:"hoodie",c:AT[snap.look.top||0]},hair:{st:"wavy",col:AH[snap.look.hair||0]},beard:false,mus:false,glasses:false})); const p=new T.Group(); g.add(p); p.add(pc.g); p.userData.limbs=pc.limbs; p.userData.char=pc;
        Cy(g,.16,.02,M("#ffd54f",{emissive:"#ffd54f",emissiveIntensity:.6}),0,.02,0);
        const nm=label("⭐ "+(snap.nick||"Sen"),"#b8860b"); nm.scale.multiplyScalar(.5); nm.position.set(0,1.55,0); g.add(nm);
        me={g,p,corr,i:Math.floor(Math.random()*corr.length),p2:0,wait:0}; } }
    const cleaners=[];
    /* 🧼 kir lekeleri, 🧹 temizlik görevlisi, 🫖 çaycı */
    const DIRT=Math.max(0,Math.min(100,Number(snap.dirt)||0)), stains=[];
    { const fl=[]; for(let y=0;y<D;y++) for(let x=0;x<W;x++){ if(!BLOCK.has(x+","+y) && !OCC.has(x+","+y) && y>=MAR) fl.push([x,y]); }
      let rs=17; const rnd=()=>{ rs=(rs*9301+49297)%233280; return rs/233280; };
      const n=Math.round(DIRT/100*(mob?10:18));
      for(let i=0;i<n && fl.length;i++){ const t=fl[Math.floor(rnd()*fl.length)], r0=.16+rnd()*.22;
        const m=new T.MeshBasicMaterial({color:["#5b4a36","#6b5840","#4e4030"][i%3],transparent:true,opacity:.55+rnd()*.15,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
        const sp=new T.Mesh(new T.CircleGeometry(r0,14),m); sp.rotation.x=-Math.PI/2; sp.position.set(t[0]+.2+rnd()*.6,.155,t[1]+.2+rnd()*.6); sp.scale.set(1,1.4+rnd()*.5,1); sp.renderOrder=1; sp.userData.dyn=true; scene.add(sp); stains.push(sp);
        if(DIRT>55 && rnd()<.45){ const tx=t[0]+.2+rnd()*.6, tz=t[1]+.2+rnd()*.6; const pp=rnd()<.5? Sp(scene,.06,"#fafafa",tx,.13,tz) : Cy(scene,.04,.09,["#e53935","#fafafa","#8d6e63"][i%3],tx,.12,tz); if(pp){ pp.rotation.z=1.4; pp.userData.dyn=true; stains.push(pp); pp.userData.trash=true; } } } }
    const sCorr=[]; for(let y=0;y<D;y++) for(let x=0;x<W;x++){ if(walk(x,y)) sCorr.push([x,y]); }
    const SV1=new T.Vector3(), SV2=new T.Vector3(), SV3=new T.Vector3(), SV4=new T.Vector3(), SF=new T.Vector3(), SS=new T.Vector3(), SQ=new T.Quaternion(), SUP=new T.Vector3(0,1,0);
    const tileOf=g=>[Math.floor(g.position.x),Math.floor(g.position.z)];
    /* yol takibi: yürüme evresi, yumuşak dönüş, varınca durur */
    const follow=(a,sp,dt)=>{ if(!a.path||a.k>=a.path.length-1) return true; const A=a.path[a.k], Bq=a.path[a.k+1]; const L=Math.hypot(Bq[0]-A[0],Bq[1]-A[1])||1e-3; a.p+=dt*sp/L; const f=Math.min(1,a.p);
      const ox=a.g.position.x, oz=a.g.position.z; a.g.position.set(A[0]+(Bq[0]-A[0])*f,.12,A[1]+(Bq[1]-A[1])*f); a.ph=(a.ph||0)+Math.hypot(a.g.position.x-ox,a.g.position.z-oz)*7.3;
      if(L>.02) a.yaw=Math.atan2(Bq[0]-A[0],Bq[1]-A[1]); if(a.p>=1){ a.p=0; a.k++; } return a.k>=a.path.length-1; };
    const goPath=(a,pts)=>{ a.path=[[a.g.position.x,a.g.position.z]].concat(pts); a.k=0; a.p=0; };
    const faceTo=(a,x,z)=>{ a.yaw=Math.atan2(x-a.g.position.x,z-a.g.position.z); };
    const yawStep=(a,dt,k)=>{ if(a.yaw!=null) a.g.rotation.y=AN.dang(a.g.rotation.y,a.yaw,k||7,dt); };
    /* ☕ yorulan hekim/asistan, koltuğu boşken dinlenme odasına gider: kahve yapar, oturur, toparlanınca döner; hasta gelirse çağrılır */
    const BRK={n:0}, _bq=new T.Quaternion(), _be=new T.Euler(), _bv=new T.Vector3();
    const tpS=(a,b,rs)=>{ const ok=(x,y)=>{ if((x===b[0]&&y===b[1])||(x===a[0]&&y===a[1])) return true; if(!inArea(x,y)||BLOCK.has(x+","+y)) return false; const r=inRoom(x,y), inRs=r&&rs.indexOf(r.id)>=0;
        if(r&&r.id!=="reception"&&!inRs) return false; if(OCC.has(x+","+y)&&!inRs) return false; return true; };
      const t=navPath(a,b,ok); return t? t.map(q=>[q[0]+.5,q[1]+.5]) : null; };
    const badgeOf=(p,txt,bg)=>{ if(!p.bdg){ p.bdg={}; } if(!p.bdg[txt]){ const sp=label(txt,bg); sp.scale.multiplyScalar(.36); sp.visible=false; sp.userData.dyn=true; scene.add(sp); p.bdg[txt]=sp; } return p.bdg[txt]; };
    const showBadge=(p,txt,bg)=>{ const keys=p.bdg? Object.keys(p.bdg) : []; keys.forEach(k=>{ if(k!==txt) p.bdg[k].visible=false; }); if(!txt) return; const sp=badgeOf(p,txt,bg); p.g.getWorldPosition(_bv); sp.position.set(_bv.x,_bv.y+1.62*(p.g.scale.x||1),_bv.z); sp.visible=true; };
    const cupOf=(p,c)=>{ if(!p.cupM){ const g=new T.Group(); Cy(g,.026,.065,M("#ffffff",{roughness:.5}),0,-.03,0); Cy(g,.022,.004,M("#6d4c41",{roughness:.3}),0,.034,0); const hd=new T.Mesh(new T.TorusGeometry(.016,.005,6,10),M("#ffffff",{roughness:.5})); hd.position.set(.03,0,0); g.add(hd); g.position.set(0,-.245,.04); c.fore[0].add(g); g.visible=false; p.cupM=g; } return p.cupM; };
    const homeOf=(p,out)=>{ const sl=p.st; if(p.kind==="hekim"&&sl.dent){ out.copy(sl.dent.home); } else out.copy(p.home0); return sl.g.localToWorld(out); };
    const goBackB=p=>{ const B0=p.brk, R=REST; if(B0.seat&&B0.seat.busy===p) B0.seat.busy=null; if(B0.coffee&&B0.coffee.busy===p) B0.coffee.busy=null;
      homeOf(p,_bv); const a=[Math.floor(p.g.position.x),Math.floor(p.g.position.z)], b=[Math.floor(_bv.x),Math.floor(_bv.z)];
      const path=tpS(a,b,[p.room,R.room]); goPath(p,(path||[]).concat([[_bv.x,_bv.z]])); B0.st="back"; B0.t=0; };
    const arriveB=p=>{ const sl=p.st; sl.g.attach(p.g); if(p.kind==="hekim"&&sl.dent){ p.g.position.copy(sl.dent.home); p.g.rotation.set(0,sl.dent.yaw,0); } else { p.g.position.copy(p.home0); p.g.rotation.set(0,p.rot0,0); }
      if(p.cupM) p.cupM.visible=false; p.brk=null; BRK.n=Math.max(0,BRK.n-1); p.cool=25+Math.random()*15; showBadge(p,null); };
    const startB=p=>{ const R=REST, sl=p.st; const seat=R.spots.filter(s=>!s.busy).sort(()=>Math.random()-.5)[0]; if(!seat) return false;
      const D=sl.dent, A=sl.asst; if(p.kind==="hekim"&&D){ if(D.hp) D.hp.visible=false; if(D.mr) D.mr.visible=false; } else if(A){ if(A.su) A.su.visible=false; if(A.sy) A.sy.visible=false; if(sl.hose) sl.hose.visible=false; }
      if(p.home0==null){ p.home0=p.g.position.clone(); p.rot0=p.g.rotation.y; }
      scene.attach(p.g); p.g.getWorldQuaternion(_bq); _be.setFromQuaternion(_bq,"YXZ"); p.g.rotation.set(0,_be.y,0); p.g.position.y=.12;
      seat.busy=p; const cof=R.coffee&&!R.coffee.busy&&Math.random()<.85? R.coffee : null; if(cof) cof.busy=p;
      p.brk={st:"go",seat,coffee:cof,t:0,recall:false,cup:false}; BRK.n++;
      const tg=cof||seat, a=[Math.floor(p.g.position.x),Math.floor(p.g.position.z)], path=tpS(a,[Math.floor(tg.x),Math.floor(tg.z)],[p.room,R.room]);
      goPath(p,(path||[]).concat([[tg.x,tg.z]])); return true; };
    const stepB=(p,c,t,dt)=>{ const B0=p.brk, R=REST; B0.t+=dt; if(p.st.busy && B0.st!=="back") goBackB(p);
      const walking=B0.st==="go"||B0.st==="toseat"||B0.st==="back";
      if(walking){ const done=follow(p,1.1,dt); yawStep(p,dt,9); AN.walk(c,p.ph||0,1,14,dt,!!B0.cup); if(B0.cup){ cupOf(p,c).visible=true; AN.arm(c,0,-.5,0,-.12,-1.25,6,dt); upright(p.cupM); }
        showBadge(p,B0.st==="back"? (p.st.busy?"🏃":null) : "☕","#6d4c41");
        if(done){ if(B0.st==="go"){ if(B0.coffee){ B0.st="coffee"; B0.t=0; } else { B0.st="sit"; B0.t=0; p.g.position.set(B0.seat.x,.12,B0.seat.z); } }
          else if(B0.st==="toseat"){ B0.st="sit"; B0.t=0; p.g.position.set(B0.seat.x,.12,B0.seat.z); }
          else arriveB(p); }
        return; }
      if(B0.st==="coffee"){ const K=B0.coffee; AN.stand(c,t,6,dt,0); p.g.rotation.y=AN.dang(p.g.rotation.y,K.face,7,dt); showBadge(p,"☕","#6d4c41");
        K.g.updateWorldMatrix(true,false); _bv.set(-.24,.98,-.24).applyMatrix4(K.g.matrixWorld); if(B0.t<1.2||B0.t>2.6) AN.ik(c,0,_bv,-.6,-.5,-.2,7,dt); else AN.arm(c,0,-.3,0,-.15,-.9,6,dt); AN.arm(c,1,-.05,0,.08,-.2,5,dt);
        K.steam.forEach((m,i)=>{ const u=((B0.t*.8+i/K.steam.length)%1); m.position.set(-.24+Math.sin(u*7+i)*.02,1.0+u*.28,-.2); m.material.opacity=B0.t>.8&&B0.t<3.0? .5*(1-u) : 0; m.scale.setScalar(.018+u*.03); });
        if(B0.t>3.2){ K.steam.forEach(m=>{ m.material.opacity=0; }); if(K.busy===p) K.busy=null; B0.cup=true; const a=[Math.floor(p.g.position.x),Math.floor(p.g.position.z)], path=tpS(a,[Math.floor(B0.seat.x),Math.floor(B0.seat.z)],[R.room]); goPath(p,(path||[]).concat([[B0.seat.x,B0.seat.z]])); B0.st="toseat"; B0.t=0; }
        return; }
      if(B0.st==="sit"){ const S0=B0.seat; p.g.rotation.y=AN.dang(p.g.rotation.y,S0.rot,6,dt); showBadge(p,"☕","#6d4c41");
        const mate=R.spots.find(s=>s!==S0&&s.busy&&s.busy.brk&&s.busy.brk.st==="sit"); let hyw=Math.sin(t*.37)*.4;
        if(mate){ const m=mate.busy.g.position; hyw=Math.max(-1,Math.min(1,AN.wrap(Math.atan2(m.x-p.g.position.x,m.z-p.g.position.z)-p.g.rotation.y))); }
        AN.sit(c,S0.hy||.42,t,5,dt,.05,hyw);
        if(B0.cup){ const cp=cupOf(p,c); cp.visible=true; const cyc=(t+p.seed)%6, sip=cyc>4.3&&cyc<5.6; if(sip){ boneW(c.head,0,.06,.12,_bv); _bv.y-=.03; _bv.x+=Math.sin(p.g.rotation.y)*.07; _bv.z+=Math.cos(p.g.rotation.y)*.07; AN.ik(c,0,_bv,-.6,-.5,-.2,6,dt); } else AN.arm(c,0,-.55,0,-.16,-1.35,5,dt); upright(cp); }
        else { const g2=mate? Math.sin(t*2.4)*.2 : 0; AN.arm(c,0,-.45+g2,0,-.2,-1.5,5,dt); }
        AN.arm(c,1,-.4,0,.18,-1.4,5,dt);
        p.en=Math.min(1,p.en+dt*.07); if(p.en>=.97&&B0.t>7) goBackB(p);
        return; } };
    restTick=(p,c,t,dt)=>{ const sl=p.st; if(p.en==null) return false;
      if(p.brk){ try{ stepB(p,c,t,dt); }catch(e){ console.warn("mola",e); try{ arriveB(p); }catch(e2){} } return true; }
      const working=sl.busy&&!sl.busy.path&&sl.dur!=null; if(working) p.en=Math.max(0,p.en-dt*.0035); else p.en=Math.min(1,p.en+dt*(REST?.004:.01));
      if(p.cool>0) p.cool-=dt;
      showBadge(p, p.en<.22? "😮‍💨" : null, "#5d4037");
      if(REST && p.en<.34 && !sl.busy && !(p.cool>0) && BRK.n<2 && !(sl.dentP&&sl.dentP.brk) && !(sl.asstP&&sl.asstP.brk)) startB(p);
      return false; };
    /* ♨️ sterilizasyon görevlisi: tezgâhta paketler, otoklava taşır */
    const steri=[]; { const R=ROOMBOX.steri, C=COUNTERS.steri; (snap.staff||[]).filter(q=>q.role==="steril").forEach((q,ci)=>{ let px,pz,yaw;
        if(C){ const fx=Math.sin(C.rot), fz=Math.cos(C.rot), lx=Math.cos(C.rot), lz=-Math.sin(C.rot), off=(ci-.5)*.62; px=C.x+fx*.62+lx*off; pz=C.z+fz*.62+lz*off; yaw=C.rot+Math.PI; }
        else if(sCorr.length){ const t=sCorr[(ci*7)%sCorr.length]; px=t[0]+.5; pz=t[1]+.5; yaw=0; } else return;
        const g=person(scene,px,pz,yaw,"assistant",ci*9+4); g.position.y=.12; g.userData.dyn=true; const c=g.userData.char;
        const pouch=new T.Group(); B(pouch,.16,.012,.1,"#e3f2fd",0,0,0); B(pouch,.13,.014,.07,"#90caf9",0,.002,0); pouch.userData.dyn=true; scene.add(pouch);
        steri.push({g,c,seed:ci*9+4,home:[px,pz],yaw0:yaw,yaw,side:0,t:0,pouch,C}); }); }
    /* 🧹 temizlik görevlisi: arabasını iter, lekeye gider, ıslak zemin levhası koyar, paspaslar */
    const mkCart=()=>{ const g=new T.Group(); g.userData.dyn=true; scene.add(g);
      B(g,.46,.04,.3,"#37474f",0,.08,0); B(g,.42,.03,.26,"#455a64",0,.42,0); Cy(g,.13,.22,"#fdd835",-.09,.12,0); Cy(g,.1,.18,"#1e88e5",.14,.12,0);
      [[-.21,-.13],[.21,-.13],[-.21,.13],[.21,.13]].forEach(([a,b])=>{ Cy(g,.012,.38,"#90a4ae",a,.08,b); Sp(g,.035,"#212121",a,.035,b); });
      Cy(g,.012,.5,"#b0bec5",-.2,.42,-.15); Cy(g,.012,.5,"#b0bec5",.2,.42,-.15); const gr=Cy(g,.016,.44,"#263238",0,.92,-.15); gr.rotation.z=Math.PI/2; return g; };
    const mkMop=()=>{ const g=new T.Group(); g.userData.dyn=true; scene.add(g); Cy(g,.016,1.0,"#cfd8dc",0,0,0); B(g,.3,.035,.1,"#90a4ae",0,0,0); for(let k=0;k<7;k++) B(g,.03,.05,.09,"#eceff1",-.12+k*.04,-.035,0); return g; };
    const mkSign=()=>{ const g=new T.Group(); g.userData.dyn=true; scene.add(g); [-1,1].forEach(s=>{ const p=B(g,.24,.4,.012,"#fdd835",0,0,s*.06); p.rotation.x=s*.25; const k=B(g,.05,.12,.004,"#212121",0,.17,s*.068); k.rotation.x=s*.25; }); g.visible=false; return g; };
    const mops=[]; if(sCorr.length) (snap.staff||[]).filter(q=>q.role==="temizlik").forEach((q,ci)=>{ const t0=sCorr[(ci*11+3)%sCorr.length];
      const g=person(scene,t0[0]+.5,t0[1]+.5,0,"cleaner",ci*11+5); g.position.y=.12; g.userData.dyn=true;
      mops.push({g,c:g.userData.char,seed:ci*11+5,pow:STAFF_LV_MULT[q.lv||1]||1,st:"seek",t:0,cart:mkCart(),mop:mkMop(),sign:mkSign(),inHand:0,tgt:null,yaw:0}); });
    /* 🫖 çaycı: tepsi iki elinde; bekleyen hastaya çay ikram eder, bitince semaverden doldurur */
    const teas=[]; { const inRec=t=>{ const r=inRoom(t[0],t[1]); return !!(r&&r.id==="reception"); };
      const near=sCorr.filter(t=>inRec(t) && SEATS.some(sq=>Math.hypot(sq.x-(t[0]+.5),sq.z-(t[1]+.5))<2.4)), near2=sCorr.filter(t=>SEATS.some(sq=>Math.hypot(sq.x-(t[0]+.5),sq.z-(t[1]+.5))<2.6));
      const tc=near.length? near : near2.length? near2 : sCorr; const GLM=M("#fff8e1",{transparent:true,opacity:.55,roughness:.05}), TEAM=M("#b5521b",{roughness:.15});
      if(tc.length) (snap.staff||[]).filter(q=>q.role==="cayci").forEach((q,ci)=>{ const base=tc[(ci*5)%tc.length];
        const g=person(scene,base[0]+.5,base[1]+.5,0,"cay",ci*13+8); g.position.y=.12; g.userData.dyn=true;
        const tray=new T.Group(); tray.userData.dyn=true; scene.add(tray); Cy(tray,.17,.014,"#cfd8dc",0,0,0); const rim=new T.Mesh(new T.TorusGeometry(.17,.008,6,24),M("#b0bec5")); rim.rotation.x=Math.PI/2; rim.position.y=.014; tray.add(rim);
        const gl=[[-.075,-.035],[.075,-.035],[0,.075]].map(([a,b])=>{ const o=new T.Group(); o.position.set(a,.014,b); tray.add(o); Cy(o,.034,.006,"#ffffff",0,0,0); Cy(o,.02,.062,GLM,0,.006,0); Cy(o,.017,.046,TEAM,0,.008,0); return o; });
        const tro=new T.Group(); tro.userData.dyn=true; scene.add(tro); const bx=base[0]+.5, bz=base[1]+.5;
        B(tro,.4,.025,.28,"#8d6e63",0,.36,0); B(tro,.4,.025,.28,"#8d6e63",0,.7,0); [[-.18,-.12],[.18,-.12],[-.18,.12],[.18,.12]].forEach(([a,b])=>{ Cy(tro,.012,.7,"#5d4037",a,0,b); Sp(tro,.025,"#212121",a,.02,b); });
        Cy(tro,.075,.24,M("#cfd8dc",{metalness:.7,roughness:.25}),-.06,.725,0); Sp(tro,.06,M("#b71c1c",{roughness:.3}),-.06,1.0,0); const tap=B(tro,.05,.02,.02,"#90a4ae",-.06,.8,.08); Cy(tro,.03,.08,M("#eceff1"),.1,.725,.04); Cy(tro,.03,.08,M("#eceff1"),.1,.725,-.06);
        let ox=.33, oz=.3; for(const [a,b] of [[.33,.3],[-.33,.3],[.33,-.3],[-.33,-.3]]){ const tx=Math.floor(bx+a), tz=Math.floor(bz+b); if(!walk(tx,tz)){ ox=a; oz=b; break; } }
        tro.position.set(bx+ox*.9,.12,bz+oz*.9); tro.rotation.y=Math.atan2(-ox,-oz);
        teas.push({g,c:g.userData.char,seed:ci*13+8,pow:STAFF_LV_MULT[q.lv||1]||1,base:[bx,bz],tro,tray,gl,n:3,st:"base",t:0,ext:0,yaw:0,tgt:null}); }); }
    window.__c3dStaff=()=>({mops:mops.map(c=>[c.g.position.x,c.g.position.z,c.st]),teas:teas.map(c=>[c.g.position.x,c.g.position.z,c.st,c.n]),steri:steri.map(c=>[c.g.position.x,c.g.position.z])});
    const CAYP=teas.reduce((s,t)=>s+t.pow*.15,0), PDRAIN=(1+Math.max(0,DIRT-60)/80)/(1+CAYP);
    const nearTile=(x,z)=>{ let best=null, bd=1e9; for(const t of sCorr){ const d=Math.hypot(t[0]+.5-x,t[1]+.5-z); if(d<bd){ bd=d; best=t; } } return best; };
    function steriStep(a,dt,now){ const c=a.c, t=now/1000+a.seed; a.t+=dt;
      if(a.C && a.t>9+a.seed%4){ a.t=0; a.side=a.side? 0 : (Math.random()<.5?-.38:.38); }
      if(a.C){ const lx=Math.cos(a.C.rot), lz=-Math.sin(a.C.rot); const tx=a.home[0]+lx*a.side, tz=a.home[1]+lz*a.side; const dx=tx-a.g.position.x, dz=tz-a.g.position.z, dd=Math.hypot(dx,dz);
        if(dd>.02){ const s=Math.min(dd,dt*.6); a.g.position.x+=dx/dd*s; a.g.position.z+=dz/dd*s; a.ph=(a.ph||0)+s*7.3; AN.walk(c,a.ph,.6,10,dt,true); }
        else AN.stand(c,t,5,dt,Math.sin(t*.4)*.15);
        a.g.rotation.y=AN.dang(a.g.rotation.y,a.yaw0,6,dt); const kf=AN.fk(4,dt); c.spine.rotation.x+=(.24-c.spine.rotation.x)*kf; c.head.rotation.x+=(.34-c.head.rotation.x)*kf;
        SF.set(Math.sin(a.g.rotation.y),0,Math.cos(a.g.rotation.y)); SS.set(Math.cos(a.g.rotation.y),0,-Math.sin(a.g.rotation.y));
        const w1=Math.sin(t*2.2), w2=Math.cos(t*1.9);
        SV1.copy(a.g.position).addScaledVector(SF,.36).addScaledVector(SS,-.1+w1*.04); SV1.y=.9+Math.max(0,w2)*.03; AN.ik(c,0,SV1,-.75,-.5,-.2,6,dt);
        SV2.copy(a.g.position).addScaledVector(SF,.34).addScaledVector(SS,.1-w2*.03); SV2.y=.9; AN.ik(c,1,SV2,.75,-.5,-.2,6,dt);
        a.pouch.position.copy(SV1).lerp(SV2,.5); a.pouch.position.y=.885; a.pouch.rotation.y=a.g.rotation.y; return; }
      AN.stand(c,t,5,dt,Math.sin(t*.5)*.3); AN.relaxArms(c,5,dt,t); a.pouch.visible=false; }
    function mopStep(a,dt,now){ const c=a.c, t=now/1000+a.seed; a.t+=dt; const g=a.g;
      SF.set(Math.sin(g.rotation.y),0,Math.cos(g.rotation.y)); SS.set(Math.cos(g.rotation.y),0,-Math.sin(g.rotation.y));
      const walking=a.st==="go"||a.st==="wander";
      if(a.st==="seek"){ let best=null, bd=1e9; for(const sp of stains){ if(!sp.visible||sp.userData.claim) continue; const d=Math.hypot(sp.position.x-g.position.x,sp.position.z-g.position.z); if(d<bd){ bd=d; best=sp; } }
        if(best){ best.userData.claim=a; a.tgt=best; const sx=best.position.x, sz=best.position.z; const tt=[Math.floor(sx),Math.floor(sz)];
          let pts=tp(tileOf(g),tt); const last=pts[pts.length-1]; const dx=sx-(last?last[0]:g.position.x), dz=sz-(last?last[1]:g.position.z); const dl=Math.hypot(dx,dz)||1;
          pts=pts.concat([[sx-dx/dl*.55,sz-dz/dl*.55]]); if(pts.length>1) pts=pts.slice(0,-2).concat(pts.slice(-1)); goPath(a,pts); a.st="go"; }
        else { const t2=sCorr[Math.floor(Math.random()*sCorr.length)]; goPath(a,tp(tileOf(g),t2)); a.st="wander"; a.t=0; } }
      if(walking){ const done=follow(a,a.st==="wander"?.5:.62,dt); yawStep(a,dt,6); AN.walk(c,a.ph||0,.85,12,dt,true);
        if(done){ if(a.st==="go"&&a.tgt&&a.tgt.visible){ a.st="prep"; a.t=0; faceTo(a,a.tgt.position.x,a.tgt.position.z); } else { a.st=a.st==="wander"? (Math.random()<.4?"idlemop":"seek") : "seek"; a.t=0; if(a.st==="idlemop"){ a.tgtP=g.position.clone().addScaledVector(SF,.55); } } } }
      else { yawStep(a,dt,5); AN.stand(c,t,5,dt,0); }
      // araba: yürürken önde itilir, dururken yerinde kalır
      if(walking){ a.cart.position.copy(g.position).addScaledVector(SF,.52); a.cart.position.y=.12; a.cart.rotation.y=g.rotation.y; }
      const mopping=a.st==="mop"||a.st==="idlemop"; const holdMop=a.st==="prep"||mopping||a.st==="stow";
      // eller: arabanın tutacağı ya da paspas sapı
      if(!holdMop){ SV1.set(-.12,.92,-.15); a.cart.localToWorld(SV1); SV2.set(.12,.92,-.15); a.cart.localToWorld(SV2); AN.ik(c,0,SV1,-.7,-.5,-.3,8,dt); AN.ik(c,1,SV2,.7,-.5,-.3,8,dt); }
      if(a.st==="prep"){ a.inHand=Math.min(1,a.inHand+dt*1.6); if(a.t>.3){ const sg=a.sign; if(!sg.visible&&a.tgt){ sg.visible=true; sg.position.copy(a.tgt.position).addScaledVector(SS,.5); sg.position.y=.12; sg.rotation.y=g.rotation.y; sg.scale.setScalar(.01); } }
        if(a.t>1.1){ a.st=a.tgt? "mop" : "seek"; a.t=0; if(a.tgt) a.tgtP=a.tgt.position.clone(); } }
      if(a.st==="mop" && a.tgt){ const sp=a.tgt; if(sp.userData.trash){ sp.visible=false; } else { sp.material.opacity-=dt*.16*a.pow; if(sp.material.opacity<=.04) sp.visible=false; }
        stains.forEach(o=>{ if(o!==sp&&o.visible&&Math.hypot(o.position.x-sp.position.x,o.position.z-sp.position.z)<.5){ if(o.userData.trash) o.visible=false; else o.material.opacity-=dt*.1*a.pow; } });
        if(!sp.visible || a.t>6){ sp.userData.claim=null; a.st="stow"; a.t=0; } }
      if(a.st==="idlemop" && a.t>3.2){ a.st="stow"; a.t=0; }
      if(a.st==="stow"){ a.inHand=Math.max(0,a.inHand-dt*1.8); const sg=a.sign; if(sg.visible){ sg.scale.multiplyScalar(Math.max(.01,1-dt*4)); if(sg.scale.x<.05) sg.visible=false; } if(a.t>.7){ a.st="seek"; a.t=0; a.tgt=null; } }
      if(a.sign.visible && a.st!=="stow"){ const s=Math.min(1,a.sign.scale.x+dt*4); a.sign.scale.setScalar(s); }
      // paspas yerleşimi: arabadaki kova ↔ elde, yerde süpürme
      SV3.set(-.09,.2,0); a.cart.localToWorld(SV3); SV4.copy(SV3); SV4.y+=1; SV4.addScaledVector(SF,-.08);
      if(a.inHand>0){ const P=a.tgtP||g.position; const sw=mopping? Math.sin(t*2.4) : 0, fw=mopping? Math.cos(t*4.8)*.05 : 0;
        SV1.copy(P).addScaledVector(SS,sw*.26).addScaledVector(SF,fw); SV1.y=.135;
        SV2.copy(g.position).addScaledVector(SF,.16).addScaledVector(SS,-.07); SV2.y=1.08;
        const e=a.inHand*a.inHand*(3-2*a.inHand); SV3.lerp(SV1,e); SV4.lerp(SV2,e);
        if(mopping){ const kf=AN.fk(5,dt); c.spine.rotation.x+=(.3-c.spine.rotation.x)*kf; c.spine.rotation.y+=(-sw*.22-c.spine.rotation.y)*kf; c.head.rotation.x+=(.35-c.head.rotation.x)*kf; c.shin[0].rotation.x+=(.18-c.shin[0].rotation.x)*kf; c.shin[1].rotation.x+=(.18-c.shin[1].rotation.x)*kf; } }
      SV2.subVectors(SV4,SV3); const L=SV2.length()||1; SV2.multiplyScalar(1/L); a.mop.position.copy(SV3); a.mop.quaternion.setFromUnitVectors(SUP,SV2);
      if(holdMop){ SV1.copy(SV3).addScaledVector(SV2,.95); SV4.copy(SV3).addScaledVector(SV2,.62); AN.ik(c,0,SV1,-.7,-.5,-.25,9,dt); AN.ik(c,1,SV4,.7,-.5,-.1,9,dt); } }
    function teaStep(a,dt,now){ const c=a.c, t=now/1000+a.seed; a.t+=dt; const g=a.g;
      SF.set(Math.sin(g.rotation.y),0,Math.cos(g.rotation.y)); SS.set(Math.cos(g.rotation.y),0,-Math.sin(g.rotation.y));
      const pickTgt=()=>{ let best=null, bd=1e9; walkers.forEach(w=>{ if(!w.active||!w.wait||w.path||!w.seat||w.angry||w.hasTea||w.st) return; if(w.teaBy&&w.teaBy!==a) return; const d=Math.hypot(w.g.position.x-g.position.x,w.g.position.z-g.position.z); if(d<bd){ bd=d; best=w; } }); return best; };
      const tgtOk=w=>w&&w.active&&w.wait&&!w.path&&w.seat&&!w.angry&&!w.hasTea&&!w.st;
      if(a.st==="base"||a.st==="refill"){ faceTo(a,a.tro.position.x,a.tro.position.z); yawStep(a,dt,5); AN.stand(c,t,5,dt,0);
        if(a.n<3){ a.st="refill"; if(a.t>.9){ a.t=0; a.n++; a.gl[a.n-1].visible=true; } }
        else { a.st="base"; const w=pickTgt(); if(w&&a.t>.6){ w.teaBy=a; a.tgt=w; const nt=nearTile(w.g.position.x,w.g.position.z); const pts=tp(tileOf(g),nt); const dx=w.g.position.x-(nt[0]+.5), dz=w.g.position.z-(nt[1]+.5), dl=Math.hypot(dx,dz)||1;
          pts.push([w.g.position.x-dx/dl*Math.min(dl,.62),w.g.position.z-dz/dl*Math.min(dl,.62)]); goPath(a,pts); a.st="go"; a.t=0; } } }
      else if(a.st==="go"||a.st==="back"){ if(a.st==="go"&&!tgtOk(a.tgt)){ if(a.tgt&&a.tgt.teaBy===a) a.tgt.teaBy=null; a.tgt=null; a.st="back"; goPath(a,tp(tileOf(g),[Math.floor(a.base[0]),Math.floor(a.base[1])]).concat([[a.base[0],a.base[1]]])); }
        const done=follow(a,.85,dt); yawStep(a,dt,7); AN.walk(c,a.ph||0,.8,12,dt,true);
        if(done){ if(a.st==="go"){ a.st="serve"; a.t=0; } else { a.st="refill"; a.t=0; } } }
      else if(a.st==="serve"){ const w=a.tgt; if(w) faceTo(a,w.g.position.x,w.g.position.z); yawStep(a,dt,7); AN.stand(c,t,6,dt,0);
        const kf=AN.fk(5,dt); c.spine.rotation.x+=((a.t>.3&&a.t<1.6?.22:.05)-c.spine.rotation.x)*kf;
        if(w && a.t>.5 && a.t<1.25 && a.n>0){ const gi=a.gl[a.n-1]; gi.updateWorldMatrix(true,false); SV1.setFromMatrixPosition(gi.matrixWorld); SV1.y+=.04; w.reachPt=SV1.clone(); w.reachT=.3; }
        if(w && a.t>1.1 && !a.gave){ a.gave=true; if(a.n>0){ a.n--; a.gl[a.n].visible=false; } if(tgtOk(w)){ w.hasTea=true; w.teaBy=null; const P0=w.type.pat||30; w.pat=Math.min(P0,w.pat+P0*.5*a.pow); const ic=w.el.textContent; w.el.textContent="☕"; setTimeout(()=>{ if(!w.angry && w.el.textContent==="☕") w.el.textContent=ic; },1800); } }
        if(a.t>1.7){ a.gave=false; a.tgt=null; const w2=a.n>0? pickTgt() : null;
          if(w2){ w2.teaBy=a; a.tgt=w2; const nt=nearTile(w2.g.position.x,w2.g.position.z); const pts=tp(tileOf(g),nt); const dx=w2.g.position.x-(nt[0]+.5), dz=w2.g.position.z-(nt[1]+.5), dl=Math.hypot(dx,dz)||1; pts.push([w2.g.position.x-dx/dl*Math.min(dl,.62),w2.g.position.z-dz/dl*Math.min(dl,.62)]); goPath(a,pts); a.st="go"; a.t=0; }
          else { goPath(a,tp(tileOf(g),[Math.floor(a.base[0]),Math.floor(a.base[1])]).concat([[a.base[0],a.base[1]]])); a.st="back"; a.t=0; } } }
      // tepsi göğüs hizasında, iki el kenarlarda; ikramda öne uzanır
      const ext=a.st==="serve"&&a.t>.25&&a.t<1.5? 1 : 0; a.ext=AN.dmp(a.ext,ext,6,dt);
      if(a.st==="refill"){ a.tro.updateWorldMatrix(true,false); SV1.set(-.06,.92,.1).applyMatrix4(a.tro.matrixWorld); AN.ik(c,0,SV1,-.7,-.5,-.25,4,dt); }
      a.tray.position.copy(g.position).addScaledVector(SF,.3+a.ext*.13); a.tray.position.y=.86+(a.st==="refill"?-.05:0)-a.ext*.04; a.tray.rotation.y=g.rotation.y;
      if(a.st!=="refill"){ SV1.copy(a.tray.position).addScaledVector(SS,-.16).addScaledVector(SF,-.02); SV1.y-=.005; AN.ik(c,0,SV1,-.7,-.55,-.3,10,dt); }
      SV2.copy(a.tray.position).addScaledVector(SS,.16).addScaledVector(SF,-.02); SV2.y-=.005; AN.ik(c,1,SV2,.7,-.55,-.3,10,dt); }
    for(let i=0;i<(mob?4:8);i++){ const g=person(scene,0,0,0,(CENV&&i%3!==2)?"tourist":"patient",i*7+3); g.userData.dyn=true; g.position.y=.04; const dir=i%2?1:-1; passers.push({g,dir,x:-14+Math.random()*(W+28),z:D+(dir>0?1.95:2.85),v:.9+Math.random()*.5,seed:i}); }
    let spawnT=0, burst=3;
    const seedStart=()=>{ const free=CH_SLOTS.filter(c=>!c.busy); let n=Math.min(free.length, mob?2:3);
      for(let i=0;i<n;i++){ const w=walkers.find(q=>!q.active&&!q.tour); if(!w) break; const st=ST.find(x=>x.type==="chair"&&!x.busy&&free.some(f=>f.x===x.x&&f.z===x.z)); if(!st) break;
        w.active=true; w.g.visible=true; w.fresh=true; w.type=pickType(); w.mood=1; w.pat=w.type.pat; w.angry=false; w.dept=st.room;
        w.cpl=CPL.find(c=>c.rooms.includes(st.room))||CPL[0]; const sc=w.type.scale; w.g.scale.set(sc,sc,sc);
        w.el.textContent=w.type.ic; w.el.className="c3d-badge"+(w.type.gold?" vip":""); w.phase="tr"; w.wait=false; w.tile=[st.door.ox,st.door.oy]; w.tk="A-"+(++TKN);
        st.busy=w; w.st=st; try{ st.ins=st.tile? inPath(st.room,[st.door.x,st.door.y],st.tile) : null; }catch(e){} serve(w,st); st.t=st.dur*Math.random()*.6; }
      const fs=SEATS.filter(q=>!q.busy&&!q.kid).slice(0,mob?1:2);
      fs.forEach(seat=>{ const w=walkers.find(q=>!q.active&&!q.tour); if(!w) return; w.active=true; w.g.visible=true; w.type=pickType(); w.mood=1; w.pat=w.type.pat; w.angry=false;
        const avail=CPL.filter(c=>c.rooms.some(r=>depts.includes(r))); w.cpl=avail.length?avail[Math.floor(Math.random()*avail.length)]:CPL[0]; w.dept=w.cpl.rooms.filter(r=>depts.includes(r))[0]||null;
        const sc=w.type.scale; w.g.scale.set(sc,sc,sc); w.el.textContent=w.type.ic; w.el.className="c3d-badge"+(w.type.gold?" vip":"");
        w.tk="A-"+(++TKN); seat.busy=true; w.seat=seat; w.tile=seat.tile; w.g.position.set(seat.x,.12,seat.z); w.g.rotation.y=seat.rot||0; w.yawT=seat.rot||0; pose(w,"sit"); w.fresh=true; w.wait=true; w.need=w.dept?"chair":"desk"; w.phase=w.dept?"tr":"pay"; w.since=clk; }); };
    setTimeout(()=>{ try{ seedStart(); }catch(e){} },0);
    let waterT=8;
    var stepWalkers=(dt,now)=>{ clk+=dt; ST.forEach(st=>{ const R=st.ring; if(R&&R.fl>0){ R.fl-=dt; const k=Math.min(1,1-R.fl/.45); R.fg.geometry.setDrawRange(0,R.n*6); R.fg.scale.setScalar(1+k*.3); R.fg.material.opacity=.92*(1-k); if(R.fl<=0){ R.fg.visible=false; R.fg.scale.setScalar(1); } } });
      passers.forEach(q=>{ q.x+=q.dir*q.v*dt; if(q.x>W+16) q.x=-16; if(q.x<-16) q.x=W+16; q.g.position.set(q.x,.04,q.z); q.g.rotation.y=q.dir>0?Math.PI/2:-Math.PI/2; q.ph=(q.ph||0)+q.v*dt*7.3; const qc=q.g.userData.char; if(qc) AN.walk(qc,q.ph,1,14,dt); });
      spawnT-=dt; if(spawnT<=0){ const idle=walkers.find(w=>!w.active&&!w.tour); const queued=walkers.filter(w=>w.active&&w.need==="desk"&&w.phase==="reg").length; if(idle && (burst>0||queued<4)){ const tw=(FRATE && burst<=0 && Math.random()<FRATE)? walkers.find(q=>!q.active&&q.tour) : null; if(!(tw && spawnF(tw))) spawn(idle); if(burst>0){ burst--; spawnT=.8; } else spawnT=(3+Math.random()*2.5)*(snap.ev==="grip"||snap.ev==="okul"?.45:1)/((snap.dist&&snap.dist.flow)||1); } else spawnT=1.2; }
      // dağıtıcı: boş istasyona sıradaki hasta
      ST.forEach(st=>{ if(st.busy) return; let best=null; const pri=w=>w.phase==="pay"?0:1; walkers.forEach(w=>{ if(!w.active||!w.wait||w.need!==st.type) return; if(st.type==="chair"&&w.dept!==st.room) return; if(!best||pri(w)<pri(best)||(pri(w)===pri(best)&&w.since<best.since)) best=w; }); if(best) goTo(best,st); });
      // istasyon ilerlemesi
      ST.forEach(st=>{ const w=st.busy; if(!w||w.path) return; if(st.dur==null) return; if(st.dentP&&st.dentP.brk) return; st.t+=dt;
        const f=Math.min(1,st.t/st.dur); st.fg.style.strokeDashoffset=(RC*(1-f)).toFixed(1); if(st.ring) st.ring.fg.geometry.setDrawRange(0,Math.round(f*st.ring.n)*6);
        if(st.type==="chair" && Math.random()<dt*.06){ try{ amb("drill"); }catch(e){} }
        if(f>=1){ st.dur=null; try{ st.el.classList.remove("done"); void st.el.offsetWidth; st.el.classList.add("done"); if(st.type==="chair") amb("ring"); }catch(e){} finish(w,st); } });
      // hareket
      if(me){ const mc=me.p.userData.char; if(me.wait>0){ me.wait-=dt; if(mc){ AN.stand(mc,now/1000,5,dt,Math.sin(now/2100)*.4); AN.relaxArms(mc,5,dt,now/1000); } } else { const a=me.corr[me.i], b2=me.corr[me.next==null? (me.next=Math.floor(Math.random()*me.corr.length)) : me.next];
          if(!me.path){ const t=gridPath(a,b2,(x,y)=>inArea(x,y)&&!inRoom(x,y)&&!BLOCK.has(x+","+y)&&!OCC.has(x+","+y)); me.path=t&&t.length>1? t : null; me.k=0; me.p2=0; if(!me.path){ me.next=null; me.wait=1; } }
          if(me.path){ const A=me.path[me.k], Bq=me.path[me.k+1]; me.p2+=dt*1.2; const f=Math.min(1,me.p2); const x=A[0]+.5+(Bq[0]-A[0])*f, z=A[1]+.5+(Bq[1]-A[1])*f;
            const mox=me.g.position.x, moz=me.g.position.z; me.g.position.set(x,.12,z); me.g.rotation.y=AN.dang(me.g.rotation.y,Math.atan2(Bq[0]-A[0],Bq[1]-A[1]),9,dt); me.ph=(me.ph||0)+Math.hypot(x-mox,z-moz)*7.3; if(mc) AN.walk(mc,me.ph,1,14,dt);
            if(me.p2>=1){ me.p2=0; me.k++; if(me.k>=me.path.length-1){ me.i=me.corr.indexOf(me.corr.find(c=>c[0]===Bq[0]&&c[1]===Bq[1])); if(me.i<0) me.i=0; me.path=null; me.next=null; me.wait=2+Math.random()*3; } } } } }
      steri.forEach(a=>{ try{ steriStep(a,dt,now); }catch(e){ if(!a.err){ a.err=1; console.warn("steril",e); } } });
      mops.forEach(a=>{ try{ mopStep(a,dt,now); }catch(e){ if(!a.err){ a.err=1; console.warn("temizlik",e); } } });
      teas.forEach(a=>{ try{ teaStep(a,dt,now); }catch(e){ if(!a.err){ a.err=1; console.warn("çaycı",e); } } });
      walkers.forEach(w=>{ if(!w.active) return;
        if(w.kioskT>0){ w.kioskT-=dt; if(w.kioskT<=0){ w.kioskT=0; const f=w.kioskCb; w.kioskCb=null; f&&f(); } }
        if(w.drinkT>0){ w.drinkT-=dt; if(w.drinkT<=0){ w.drinkT=0; const seat=w.seat; if(w.wait&&!w.st&&seat){ move(w,tp(here(w),seat.tile).concat([[seat.x,seat.z]]),()=>{ w.errand=null; if(w.wait&&w.seat===seat){ pose(w,"sit"); w.yawT=seat.rot||0; } }); } else w.errand=null; } } });
      if(REC.water){ waterT-=dt; if(waterT<=0){ waterT=REC.water.fast? 6+Math.random()*8 : 11+Math.random()*14; const cands=walkers.filter(w=>w.active&&w.wait&&w.seat&&!w.seat.kid&&!w.path&&!w.st&&!w.hasTea&&!w.teaBy&&!w.errand&&w.pz==="sit"&&!(w.type&&w.type.k==="cocuk"));
          if(cands.length){ const w=cands[Math.floor(Math.random()*cands.length)], Wt=REC.water; w.errand="water"; pose(w,"stand"); move(w,tp(here(w),[Math.floor(Wt.sx),Math.floor(Wt.sz)]).concat([[Wt.sx,Wt.sz]]),()=>{ if(w.errand==="water"&&w.wait&&!w.st){ w.drinkT=3.2; w.yawT=Wt.face; } else w.errand=null; }); } } }
      walkers.forEach(w=>{ if(!w.active||!w.path) return; const {P,seg,L}=w.path; const ox=w.g.position.x, oz=w.g.position.z; w.p+=dt*1.15*(w.type.speed||1); let dd=Math.min(w.p,L);
        for(let i=0;i<seg.length;i++){ if(dd<=seg[i]||i===seg.length-1){ const f=seg[i]?Math.min(1,dd/seg[i]):1; const x=P[i][0]+(P[i+1][0]-P[i][0])*f, z=P[i][1]+(P[i+1][1]-P[i][1])*f; const inB=x>=0&&x<=W&&z>=0&&z<=D;
            w.g.position.set(x,(inB?.12:.04),z); if(seg[i]>.01) w.yawT=Math.atan2(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]); break; } dd-=seg[i]; }
        w.ph=(w.ph||0)+Math.hypot(w.g.position.x-ox,w.g.position.z-oz)*7.3/((w.type.scale||1));
        if(w.p>=L){ const cb=w.cb; w.path=null; w.cb=null; cb&&cb(); } });
      { const fr=++ANW, half=mob&&Q3<2; walkers.forEach((w,i)=>{ if(half && !w.path && ((i+fr)&1)) return; try{ animW(w,(half&&!w.path)?dt*2:dt,now); }catch(e){} }); }
      // sabır ve ruh hâli
      walkers.forEach(w=>{ if(!w.active) return;
        if(w.wait && !w.st){ w.pat-=dt*PDRAIN; const f=Math.max(0,w.pat/(w.type.pat||30)); w.mood=f;
          if(w.pat<=0 && !w.angry){ w.angry=true; w.mood=0; w.el.textContent="😡"; w.el.classList.add("mad"); try{ bumpRep(-2); }catch(e){} touch(); w.wait=false; if(w.seat){ w.seat.busy=false; w.seat=null; }
            const side=ent.x+.5+(Math.random()<.5?-1:1)*(8+Math.random()*3); move(w,tp(here(w),[ent.x,D]).concat([[ent.x+.5,D+.5],[ent.x+.5,D+2.4],[side,D+2.4]]),()=>{ w.active=false; w.g.visible=false; w.el.style.display="none"; }); } }
        else if(!w.angry && w.st) w.el.textContent=w.type.ic;
        if(!w.angry && w.wait){ const f=w.mood; w.el.classList.toggle("warn",f<=.5&&f>.2); w.el.classList.toggle("bad",f<=.2); } });
      // rozetler
      { const cw2=stage.clientWidth, ch2=stage.clientHeight; walkers.forEach(w=>{ if(!w.active||!w.g.visible||(w.st&&w.st.type==="chair")){ w.el.style.display="none"; return; }
        V.set(w.g.position.x,w.g.position.y+1.45*(w.type.scale||1),w.g.position.z).project(cam); if(V.z>1){ w.el.style.display="none"; return; }
        w.el.style.display=""; w.el.style.transform=`translate(${((V.x+1)/2*cw2).toFixed(1)}px,${((1-V.y)/2*ch2).toFixed(1)}px) translate(-50%,-50%)`; }); }
      // halkaları ekrana yerleştir
      const cw=stage.clientWidth, chh=stage.clientHeight; ST.forEach(st=>{ if(st.el.style.display==="none") return; V.set(st.x,st.y,st.z).project(cam); if(V.z>1){ st.el.style.visibility="hidden"; return; } st.el.style.visibility=""; st.el.style.transform=`translate(${((V.x+1)/2*cw).toFixed(1)}px,${((1-V.y)/2*chh).toFixed(1)}px) translate(-50%,-50%)`; });
    };
  }
  NB.forEach(n=>{ mergeStatic3D(T,n.g); n.g.position.set(0,0,0); n.g.userData.dyn=true; });
  // temas gölgeleri: tek çizim
  if(BLOBS.length){ const cv=document.createElement("canvas"); cv.width=cv.height=64; const cx=cv.getContext("2d"); const gr=cx.createRadialGradient(32,32,2,32,32,31); gr.addColorStop(0,"rgba(0,0,0,.55)"); gr.addColorStop(.55,"rgba(0,0,0,.25)"); gr.addColorStop(1,"rgba(0,0,0,0)"); cx.fillStyle=gr; cx.fillRect(0,0,64,64);
    const tx=new T.CanvasTexture(cv); const n=BLOBS.length, pos=new Float32Array(n*12), uv=new Float32Array(n*8), idx=[];
    BLOBS.forEach((b,i)=>{ const c=Math.cos(b.r), sn=Math.sin(b.r); const pts=[[-1,-1],[1,-1],[1,1],[-1,1]];
      pts.forEach(([u,v],k)=>{ const lx=u*b.sx/2, lz=v*b.sz/2; pos[i*12+k*3]=b.x+lx*c+lz*sn; pos[i*12+k*3+1]=.132; pos[i*12+k*3+2]=b.z-lx*sn+lz*c; uv[i*8+k*2]=(u+1)/2; uv[i*8+k*2+1]=(v+1)/2; });
      idx.push(i*4,i*4+2,i*4+1,i*4,i*4+3,i*4+2); });
    const gg=new T.BufferGeometry(); gg.setAttribute("position",new T.BufferAttribute(pos,3)); gg.setAttribute("uv",new T.BufferAttribute(uv,2)); gg.setIndex(idx);
    const bm=new T.Mesh(gg,new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,opacity:night?.55:.75})); bm.renderOrder=1; bm.userData.keep=true; scene.add(bm); }
  // akşam ışık havuzları: tek çizim, toplamalı karışım
  if(POOLS.length){ const cv=document.createElement("canvas"); cv.width=cv.height=64; const cx=cv.getContext("2d"); const gr=cx.createRadialGradient(32,32,1,32,32,31); gr.addColorStop(0,"rgba(255,255,255,.9)"); gr.addColorStop(.5,"rgba(255,255,255,.35)"); gr.addColorStop(1,"rgba(255,255,255,0)"); cx.fillStyle=gr; cx.fillRect(0,0,64,64);
    const tx=new T.CanvasTexture(cv); const n=POOLS.length, pos=new Float32Array(n*12), uv=new Float32Array(n*8), col=new Float32Array(n*12), idx=[]; const cc=new T.Color();
    POOLS.forEach((p,i)=>{ cc.set(p.col); [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([u,v],k)=>{ pos[i*12+k*3]=p.x+u*p.rad; pos[i*12+k*3+1]=.135; pos[i*12+k*3+2]=p.z+v*p.rad; uv[i*8+k*2]=(u+1)/2; uv[i*8+k*2+1]=(v+1)/2; col[i*12+k*3]=cc.r; col[i*12+k*3+1]=cc.g; col[i*12+k*3+2]=cc.b; }); idx.push(i*4,i*4+2,i*4+1,i*4,i*4+3,i*4+2); });
    const gg=new T.BufferGeometry(); gg.setAttribute("position",new T.BufferAttribute(pos,3)); gg.setAttribute("uv",new T.BufferAttribute(uv,2)); gg.setAttribute("color",new T.BufferAttribute(col,3)); gg.setIndex(idx);
    const pmat=new T.MeshBasicMaterial({map:tx,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:night?.7:.35}); const pmh=new T.Mesh(gg,pmat); pmh.renderOrder=2; pmh.userData.keep=true; scene.add(pmh);
    if(Q3>=1){ const recR=rooms.find(r=>r.id==="reception"); if(recR){ PLN++; const pl=new T.PointLight(0xffc27a,night?1.1:.55,6.5,2); pl.position.set(recR.x+recR.w*.5,1.6,recR.y+recR.d*.5); scene.add(pl); } } }
  if(DOORL.length){ const G_ON=GLOW("#e53935",1.8), G_OFF=GLOW("#43a047",1.2), G_XR=GLOW("#ff1744",2.4), G_XO=GLOW("#5d4037",.4);
    TICKS.push((dt,now)=>{ DOORL.forEach(d=>{ let on=false; if(d.kind==="chair") on=CH_SLOTS.some(c=>c.room===d.room&&c.busy&&!c.busy.path&&c.dur!=null);
        else { const xs=STX.find(s=>s.type==="xray"); on=!!(xs&&xs.busy&&!xs.busy.path&&xs.dur!=null); }
        const blink= d.kind==="xray"&&on&&!RM? (Math.floor(now/300)%2===0) : on; const want= d.kind==="xray"? (blink?"x":"o") : (on?"r":"g");
        if(d.on!==want){ d.on=want; d.lt.material= want==="r"? G_ON : want==="g"? G_OFF : want==="x"? G_XR : G_XO; } }); }); }
  if(REC.tv||REC.aq||REC.q){ let tvAcc=9, qAcc=0, ckS=-1; const slow=mob&&Q3<2;
    TICKS.push((dt,now)=>{ const t=now/1000;
      if(REC.tv){ tvAcc+=dt; if(tvAcc>(slow?.34:.16)){ tvAcc=0; try{ paintTV(REC.tv.S,t); }catch(e){ if(!REC.tvErr){ REC.tvErr=String(e); console.warn("tv",e); } } }
        const d=new Date(), sec=d.getSeconds(); if(sec!==ckS){ ckS=sec; const H=REC.tv.hands, m=d.getMinutes(), hr=d.getHours()%12; H[0].rotation.z=-(hr+m/60)/12*Math.PI*2; H[1].rotation.z=-(m+sec/60)/60*Math.PI*2; H[2].rotation.z=-sec/60*Math.PI*2; } }
      if(REC.aq && !RM) stepAquarium(REC.aq,t,dt);
      if(REC.q){ const Q=REC.q; if(Q.flash>0){ Q.flash=Math.max(0,Q.flash-dt); qAcc+=dt; if(qAcc>.12){ qAcc=0; Q.dirty=true; } } if(Q.dirty){ Q.dirty=false; try{ paintQ(Q.S,Q,t); }catch(e){} } } }); }
  /* 🔍 3B klinik denetim işaretçisi (mergeStatic3D öncesi dyn olarak sahneye eklenir) */
  let auditG=null, auditRing=null, auditCone=null, auditHit=null;
  if(built && !RO && !snap.edit){
    auditG=new T.Group(); auditG.userData.dyn=true; auditG.visible=false; scene.add(auditG);
    auditRing=new T.Mesh(new T.TorusGeometry(.42,.045,8,24),GLOW("#f59e0b",1.5)); auditRing.rotation.x=Math.PI/2; auditRing.position.y=.04; auditG.add(auditRing);
    B(auditG,.34,.32,.28,"#fdd835",0,.04,0); B(auditG,.36,.05,.3,"#d32f2f",0,.36,0); B(auditG,.16,.14,.01,"#d32f2f",0,.13,.145);
    auditCone=new T.Mesh(GEO.cone,GLOW("#ef4444",1.6)); auditCone.scale.set(.12,.26,.12); auditCone.rotation.x=Math.PI; auditCone.position.y=.85; auditG.add(auditCone);
    Sp(auditG,.055,GLOW("#ef4444",1.6),0,.62,0);
    auditHit=mk(GEO.box,M("#fff",{transparent:true,opacity:0}),.95,1.3,.95,0,-50,0,null,false); auditHit.userData.audit=true; auditHit.userData.keep=true; pickable.push(auditHit);
  }
  mergeStatic3D(T,scene);
  /* --- kamera --- */
  const HOME={tx:W/2,tz:D/2+1,dist:Math.max(W,D)*(mob?2.25:1.6),yaw:Math.PI/4,pitch:.66};
  const st=ISO_STATE.cam3d && ISO_STATE.cam3d.W===W && ISO_STATE.cam3d.v===2 ? ISO_STATE.cam3d : (ISO_STATE.cam3d=Object.assign({W,v:2},HOME));
  let tween=null;
  const upd=()=>{ scene.fog.near=st.dist+35; scene.fog.far=st.dist+160;
    { const sy0=Math.sin(st.yaw), cy0=Math.cos(st.yaw); NB.forEach(n=>{ const dx=n.cx-W/2, dz=n.cz-D/2, L=Math.hypot(dx,dz)||1; n.g.visible=(sy0*dx+cy0*dz)/L < .35; }); }
    if(WG){ const sy=Math.sin(st.yaw), cy=Math.cos(st.yaw); const near=(nx,nz)=>sy*nx+cy*nz>.05; [["n",0,-1],["s",0,1],["w",-1,0],["e",1,0]].forEach(([k,nx,nz])=>{ const lo=near(nx,nz); WG[k][0].visible=!lo; WG[k][1].visible=lo; }); } const cp=Math.cos(st.pitch), ty=st.ty||0; cam.position.set(st.tx+Math.sin(st.yaw)*cp*st.dist, Math.sin(st.pitch)*st.dist+ty, st.tz+Math.cos(st.yaw)*cp*st.dist); cam.lookAt(st.tx,ty,st.tz); };
  let follow=null; const stopFollowRef={f:null};
  const flyTo=(o)=>{ if(follow&&stopFollowRef.f) stopFollowRef.f(); tween={t0:performance.now(),a:Object.assign({},st),b:Object.assign({},st,o)}; };
  // Hekim ve asistan, koltuğun iki yanında aynı karede kalsın.
  function roomView(room){
    const chair=CH_SLOTS.find(slot=>slot.room===room.id);
    if(!chair) return {tx:room.x+room.w/2,tz:room.y+room.d/2,dist:Math.max(9,Math.max(room.w,room.d)*2.6)};
    return {tx:chair.x,tz:chair.z,dist:Math.max(4.7,3.7/Math.max(.4,cam.aspect)),yaw:.15,pitch:.84};
  }
  function selectRoom(room){
    if(follow&&stopFollowRef.f) stopFollowRef.f();
    ISO_STATE.sel=room.id;
    if(!snap.edit) Object.assign(st,roomView(room));
    tween=null;
    upd();
    if(opts.onSelect) opts.onSelect(room.id);
  }
  const firstExam=rooms.find(room=>room.id==="op1" && CH_SLOTS.some(slot=>slot.room===room.id));
  const resize=()=>{ const w=stage.clientWidth, hh=stage.clientHeight; if(w<10||hh<10) return; renderer.setSize(w,hh,false); renderer.domElement.style.width=w+"px"; renderer.domElement.style.height=hh+"px"; cam.aspect=w/hh; cam.updateProjectionMatrix(); };
  resize(); upd();
  if(RO) overlay.append(h("div",{class:"c3d-build"},"ziyaret"));
  const tb=(t,lab,fn)=>h("button",{class:"iso-tool",title:lab,"aria-label":lab,onclick:fn},t);
  /* 🎬 takip kamerası: bir hastayı kliniğe girişinden ödemesine kadar yakından izler */
  const FCAP=h("div",{class:"c3d-follow",hidden:true}); overlay.append(FCAP);
  const fName=w=>w.star? "Ünlü hasta" : w.foreign? "Turist hasta" : ({cocuk:"Çocuk hasta",yasli:"Yaşlı hasta",korku:"Kaygılı hasta",vip:"VIP hasta",acil:"Acil hasta"})[w.type&&w.type.k]||"Hasta";
  const fWhat=w=>{ const S2=w.st, ph=w.phase;
    if(w.rising>0) return "Koltuktan kalkıyor";
    if(w.kioskT>0) return "Kiosktan sıra fişi alıyor ("+(w.tk||"")+")";
    if(w.drinkT>0) return "Sebilden su içiyor";
    if(w.errand==="water"&&w.path) return w.drinkT>0? "Su içiyor" : "Su almaya gidiyor";
    if(S2&&!w.path){ if(S2.type==="chair"){ const a=S2.act, ct=(w.cpl&&w.cpl.t)||"Tedavi"; return a==="prep"? "Önlük takılıyor, tedaviye hazırlanıyor" : a==="inspect"? "Ağız içi muayene ediliyor" : a==="end"? "Tedavi bitiyor" : a==="xchg"? "Asistan aleti uzatıyor" : ct+(/ölçü/i.test(ct)?" alınıyor":" yapılıyor"); }
      if(S2.type==="xray") return "Röntgen filmi çekiliyor"; if(S2.type==="desk") return ph==="pay"? "Kartla ödeme yapıyor" : "Bankoda kayıt yaptırıyor"; }
    if(w.path){ if(S2) return S2.type==="chair"? "Tedavi koltuğuna gidiyor" : S2.type==="xray"? "Röntgen odasına gidiyor" : ph==="pay"? "Ödeme için bankoya gidiyor" : "Bankoya gidiyor";
      if(w.wait) return "Bekleme salonuna geçiyor"; return ph==="pay"? "Klinikten ayrılıyor" : ph==="tr"? "Tedavi odasından çıkıyor" : ph==="xr"? "Röntgen odasından çıkıyor" : !ph? "Kliniğe geliyor" : "Yürüyor"; }
    if(w.wait){ if(w.teaBy) return "Çay ikram ediliyor"; if(w.hasTea) return "Çayını yudumluyor"; if(w.mood<.34) return "Sabırsızlanıyor";
      if(w.seat&&w.seat.kid&&w.pz==="sit") return "Çocuk köşesinde oynuyor"; if(w.pz==="sit"&&w.iv===2&&REC.tv) return "TV'de ağız sağlığı yayını izliyor"; return ph==="pay"? "Ödeme sırasını bekliyor" : ph==="xr"? "Röntgen sırasını bekliyor" : ph==="tr"? "Tedavi sırasını bekliyor" : "Kayıt sırasını bekliyor"; }
    return "Klinikte"; };
  const fIn=w=>{ const p=w.g.position; return p.x>-.4&&p.x<W+.4&&p.z>-.4&&p.z<D+.4; };
  const fPick=prev=>{ const L=walkers.filter(w=>w!==prev&&w.active&&w.g.visible&&!w.angry&&fIn(w)&&!(w.phase==="pay"&&!w.st&&!w.wait)); if(!L.length) return null;
    const pri=w=>(w.st&&w.st.type==="chair")? 0 : (w.phase==="tr"||w.need==="chair")? 1 : w.phase==="xr"? 2 : 3; L.sort((a,b)=>pri(a)-pri(b)||a.since-b.since); return L[0]; };
  let fBtn=null;
  const stopFollow=()=>{ follow=null; FCAP.hidden=true; ISO_STATE.follow=false; if(cam.near!==.1){ cam.near=.1; cam.updateProjectionMatrix(); } if(fBtn){ fBtn.classList.remove("on"); fBtn.setAttribute("aria-pressed","false"); } };
  stopFollowRef.f=stopFollow;
  const startFollow=()=>{ tween=null; follow={w:fPick(null),t:0,lost:0}; ISO_STATE.follow=true; FCAP.hidden=false; FCAP._t=""; if(fBtn){ fBtn.classList.add("on"); fBtn.setAttribute("aria-pressed","true"); } };
  const fStep=dt=>{ let w=follow.w;
    const gone=!w||!w.active||!w.g.visible||w.angry||(follow.t>1.5&&!fIn(w));
    if(gone){ follow.lost+=dt; if(!w||follow.lost>.6){ follow.lost=0; const nw=fPick(w); follow.w=w=nw; follow.t=0; } if(!w){ if(FCAP._t!=="-"){ FCAP._t="-"; FCAP.textContent="🎬 Yeni hasta bekleniyor…"; } return; } }
    else follow.lost=0;
    follow.t+=dt; const S2=w.st, inCh=S2&&S2.type==="chair"&&!w.path&&!(w.rising>0), asp=Math.min(1,Math.max(.42,cam.aspect)*1.2), aw=Math.max(.78,asp), tall=cam.aspect<.8;
    const p=w.g.position; let tx=p.x, tz=p.z, ty=.62, yaw, pitch, dist;
    if(inCh){ tx=S2.x; tz=S2.z; ty=.62;
      if(follow.ch!==S2){ follow.ch=S2; follow.cht=0; const a0=tall?.38:.8, A=S2.rot+(S2.side||1)*a0, Bw=S2.rot-(S2.side||1)*a0; follow.chy=Math.abs(AN.wrap(A-st.yaw))<=Math.abs(AN.wrap(Bw-st.yaw))+.5? A : Bw; }
      follow.cht+=dt; yaw=follow.chy+Math.sin(follow.cht*.13)*(tall?.2:.34); pitch=tall? .84 : .62; dist=tall? 5.0 : 2.9/asp; }
    else if(w.path){ yaw=w.g.rotation.y+Math.PI+.5; pitch=tall? .82 : .52; dist=tall? 4.7 : 3.5/aw; ty=.7; }
    else { yaw=w.g.rotation.y+.62+Math.sin(follow.t*.1)*.2; pitch=tall? .72 : .48; dist=tall? 4.4 : 3.1/aw; ty=w.pz==="sit"? .5 : .72; }
    const k=AN.fk(inCh? 1.6 : w.path? 5.5 : 2.6,dt);
    st.tx+=(tx-st.tx)*k; st.tz+=(tz-st.tz)*k; st.ty=(st.ty||0)+(ty-(st.ty||0))*k; st.dist+=(dist-st.dist)*AN.fk(1.3,dt); st.pitch+=(pitch-st.pitch)*AN.fk(1.3,dt);
    if(!inCh) follow.ch=null; st.yaw=AN.dang(st.yaw,yaw,inCh? (follow.cht<2.5?2:.8) : 1.1,dt); upd();
    /* kesit görünüm: kameraya yakın duvar ve dolaplar yakın düzlemle kırpılır, takip edilen kişi hep görünür */
    const nr=st.dist<9? Math.max(.1,st.dist-(inCh?1.5:1.2)) : .1; if(Math.abs(cam.near-nr)>.04){ cam.near=nr; cam.updateProjectionMatrix(); }
    const txt=(w.star?"🌟":(w.type&&w.type.ic)||"🧑")+" "+fName(w)+" · "+fWhat(w); if(FCAP._t!==txt){ FCAP._t=txt; FCAP.textContent=txt; } };
  tools.replaceChildren(...[firstExam && !snap.edit ? tb("🦷","Muayene koltuğuna yaklaş",()=>flyTo(roomView(firstExam))) : null,tb("+","Yakınlaştır",()=>flyTo({dist:Math.max(3.5,st.dist/1.3)})), tb("−","Uzaklaştır",()=>flyTo({dist:Math.min(110,st.dist*1.3)})),
    tb("⟲","Sola döndür",()=>flyTo({yaw:st.yaw+Math.PI/2})), tb("⟳","Sağa döndür",()=>flyTo({yaw:st.yaw-Math.PI/2})),
    tb("⌂","Ortala",()=>flyTo(Object.assign({},HOME))),
    tb("🎥",st.pitch>.8?"Yakın açı":"Kuş bakışı",()=>flyTo({pitch:st.pitch>.8?.66:.98})),
    (ANIM && !RO && walkers.length)? (fBtn=tb("🎬","Hastayı takip et (sinematik kamera)",()=>{ if(follow){ stopFollow(); flyTo({dist:Math.max(st.dist,mob?14:10),pitch:.7}); } else startFollow(); })) : null,
    (snap.fac&&snap.fac.exp)? tb("🏭",snap.fac.tool||"Tesis bölgesine git",()=>flyTo({tx:snap.fac.PW0+1-snap.BX+8.75,tz:(-snap.BY+D+1.3)/2,dist:mob?36:28})) : null,
    opts.redraw? tb({auto:"🕒",day:"☀️",sunset:"🌅",night:"🌙"}[todMode()],"Günün saati",()=>{ const o=["auto","day","sunset","night"]; ISO_STATE.tod=o[(o.indexOf(todMode())+1)%4]; ISO_STATE.night=null; opts.redraw(); }) : null,
    null].filter(Boolean));
  /* --- üst katman: balonlar ve oda etiketleri --- */
  const tags=[]; const addTag=(el,pos,hide)=>{ overlay.append(el); const o={el,pos,hide:!!hide}; tags.push(o); return o; };
  facTags.forEach(([id,txt,pos])=>addTag(h("button",{class:"c3d-bub coin",onclick:()=>opts.onFacilityAction&&opts.onFacilityAction(id)},txt),pos));
  if(built && (!snap.edit || snap.layoutOn)) rooms.filter(r=>r.ok || snap.layoutOn).forEach(r=>addTag(h("button",{class:"c3d-tag sm"+((snap.layoutOn?snap.layoutSel:ISO_STATE.sel)===r.id?" on":"")+(snap.edit?" passive":""),onclick:()=>selectRoom(r)},r.t),[r.x+r.w/2,.9,r.y+r.d/2]));
  const rec=rooms.find(r=>r.id==="reception"); const recP=rec?[rec.x+rec.w/2,2.2,rec.y+rec.d/2]:[ent.x+.5,2.2,D-1];
  if(built && !snap.edit && snap.pending>0 && opts.onCollect) addTag(h("button",{class:"c3d-bub coin",onclick:()=>opts.onCollect()},`🪙 +${fmt(snap.pending)} Topla`),recP);
  if(built && !snap.edit && snap.cases>0 && opts.onCase) addTag(h("button",{class:"c3d-bub case",onclick:()=>opts.onCase()},`🚑 ${snap.cases} hasta bekliyor`),[ent.x+.5,2.0,D+.4]);
  /* 🔍 3B Denetim & 🤚 Koltuk Başı Asistanlık döngüsü */
  const c3dLive={audit:null,assist:null};
  let trigAudit=null;
  if(auditG){
    let auditWait=5.5, curA=null;
    const aBtn=h("button",{class:"c3d-bub audit"},"🔍 Klinik denetimi");
    const aTag=addTag(aBtn,[W/2,1.6,D/2],true);
    const clearA=()=>{ curA=null; c3dLive.audit=null; auditG.visible=false; aTag.hide=true; auditHit.position.set(0,-50,0); };
    trigAudit=()=>{
      if(!curA||curA.open) return; curA.open=true;
      try{ flyTo(roomView(curA.room)); }catch(e){}
      openClinicAudit(curA.sc,()=>{ clearA(); auditWait=45+Math.random()*15; });
    };
    aBtn.onclick=()=>trigAudit();
    const pickSpot=rm=>{
      for(let j=0;j<rm.d;j++) for(let i=0;i<rm.w;i++){ const x=rm.x+i, y=rm.y+j; if(!OCC.has(x+","+y)&&!BLOCK.has(x+","+y)) return [x+.5,y+.5]; }
      return [rm.x+rm.w*.5, rm.y+rm.d*.5];
    };
    TICKS.push((dt,now)=>{
      if(curA){
        auditRing.scale.setScalar(.92+Math.sin(now/240)*.12);
        auditCone.position.y=.86+Math.sin(now/220)*.08;
        auditCone.rotation.y+=dt*2.4;
        return;
      }
      if(document.querySelector(".modal")) return;
      auditWait-=dt; if(auditWait>0) return;
      const openR=rooms.filter(r=>r.ok); if(!openR.length){ auditWait=10; return; }
      const cands=CLINIC_AUDITS.filter(a=>a.rooms.some(rid=>openR.some(r=>r.id===rid)));
      const sc=(cands.length?cands:CLINIC_AUDITS)[Math.floor(Math.random()*(cands.length||CLINIC_AUDITS.length))];
      const rm=openR.find(r=>sc.rooms.includes(r.id))||openR[0];
      const sp=pickSpot(rm);
      curA={sc,room:rm,pos:sp,open:false}; c3dLive.audit={tag:sc.tag,room:rm.id,pos:sp};
      auditG.position.set(sp[0],.12,sp[1]); auditG.visible=true;
      auditHit.position.set(sp[0],.75,sp[1]);
      aBtn.textContent=`🔍 Denetim: ${sc.tag}`; aTag.pos=[sp[0],1.45,sp[1]]; aTag.hide=false;
    });
  }
  if(built && !RO && !snap.edit && ANIM && CH_SLOTS.length){
    let asWait=7.5, curS=null;
    const sBtn=h("button",{class:"c3d-bub assist"},"🤚 Hekim çağırıyor!");
    const sTag=addTag(sBtn,[W/2,2.05,D/2],true);
    const clearS=()=>{ curS=null; c3dLive.assist=null; sTag.hide=true; };
    sBtn.onclick=()=>{
      if(!curS||curS.open) return; curS.open=true;
      const sl=curS.st, rm=rooms.find(r=>r.id===sl.room);
      if(rm){ try{ flyTo(roomView(rm)); }catch(e){} }
      const trN=(sl.busy&&sl.busy.cpl&&sl.busy.cpl.t)||(rm&&rm.t)||"Tedavi";
      openChairAssist(sl.room, trN, (ok)=>{
        if(ok && sl.busy && sl.dur!=null){ sl.t=Math.max(sl.t, sl.dur-.05); }
        clearS(); asWait=24+Math.random()*12;
      });
    };
    TICKS.push((dt)=>{
      if(curS){
        const sl=curS.st;
        if(curS.open){ if(sl.busy && sl.dur!=null) sl.t=Math.max(0,sl.t-dt); return; }
        curS.ttl-=dt;
        if(sl.busy && sl.dur!=null && sl.t>sl.dur*.72) sl.t=Math.max(0,sl.t-dt*.75);
        if(!sl.busy || sl.dur==null || curS.ttl<=0){ clearS(); asWait=20+Math.random()*10; }
        return;
      }
      if(document.querySelector(".modal")) return;
      asWait-=dt; if(asWait>0) return;
      const active0=CH_SLOTS.filter(s=>s.busy && !s.busy.path && s.dur!=null && s.t>.35 && s.t<s.dur*.88 && !(s.dentP&&s.dentP.brk));
      if(!active0.length){ asWait=1.0; return; }
      const diffR=(c3dLive.audit && c3dLive.audit.room)? active0.filter(s=>s.room!==c3dLive.audit.room) : [];
      const pool=diffR.length? diffR : active0;
      const sl=pool[Math.floor(Math.random()*pool.length)];
      curS={st:sl,ttl:16,open:false}; c3dLive.assist={room:sl.room,x:sl.x,z:sl.z};
      sTag.pos=[sl.x,2.05,sl.z]; sTag.hide=false;
    });
  }
  const V=new T.Vector3();
  const placeTags=()=>{ const w=stage.clientWidth, hh=stage.clientHeight; tags.forEach(t=>{ if(t.hide){ t.el.style.display="none"; return; } V.set(t.pos[0],t.pos[1],t.pos[2]).project(cam); const isBub=t.el.classList.contains("c3d-bub"); if((!snap.edit && st.dist<8 && t.el.classList.contains("c3d-tag"))||V.z>1||V.x<-1.2||V.x>1.2||V.y<-1.2||V.y>1.2){ t.el.style.display="none"; return; } t.el.style.display=""; let px=(V.x+1)/2*w, py=(1-V.y)/2*hh; if(isBub){ const topPad=mob?(DEMO?144:112):26, botPad=mob?86:26; px=Math.max(64,Math.min(Math.max(64,w-64),px)); py=Math.max(topPad,Math.min(Math.max(topPad,hh-botPad),py)); } t.el.style.transform=`translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-50%)`; }); };
  /* --- etkileşim --- */
  const cv=renderer.domElement, ptrs=new Map(); let drag=null, pinch=null, moved=false;
  const GPL=new T.Plane(new T.Vector3(0,1,0),-.12);
  const HOV_OK=M("#26a69a",{transparent:true,opacity:.42,emissive:"#26a69a",emissiveIntensity:.5,depthWrite:false}), HOV_BAD=M("#e53935",{transparent:true,opacity:.42,emissive:"#e53935",emissiveIntensity:.5,depthWrite:false});
  if(snap.layoutOn && snap.layoutSel){ const r=rooms.find(q=>q.id===snap.layoutSel);
    if(r){ const hb=mk(GEO.box,M("#ffb300",{transparent:true,opacity:.22,emissive:"#ffb300",emissiveIntensity:.4,depthWrite:false}),r.w,1.0,r.d,r.x+r.w/2,.62,r.y+r.d/2,null,false); hb.userData.keep=true;
      const eg=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(r.w,1.0,r.d)), new T.LineBasicMaterial({color:0xffb300})); eg.position.set(r.x+r.w/2,.62,r.y+r.d/2); eg.userData.dyn=true; scene.add(eg); } }
  let hover=null; if(snap.edit){ hover=mk(GEO.box,M("#26a69a",{transparent:true,opacity:.45,emissive:"#26a69a",emissiveIntensity:.4}),1,.04,1,0,.14,0,null,false); hover.userData.dyn=true; hover.visible=false;
    const gs=Math.max(W,D)+16; const grid=new T.GridHelper(gs, gs, 0xffffff, 0xffffff); grid.material.transparent=true; grid.material.opacity=.22; grid.position.set(gs/2-8, .13, gs/2-8); grid.userData.dyn=true; scene.add(grid); }
  const ray=new T.Raycaster(), NDC=new T.Vector2();
  cv.addEventListener("pointerdown",e=>{ cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY}); moved=false; tween=null;
    if(ptrs.size===1) drag={x:e.clientX,y:e.clientY,tx:st.tx,tz:st.tz}; if(ptrs.size===2){ const [a,b]=[...ptrs.values()]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y),dist:st.dist}; drag=null; } });
  cv.addEventListener("pointermove",e=>{ if(hover && !ptrs.size){ const r=cv.getBoundingClientRect(); NDC.set(((e.clientX-r.left)/r.width)*2-1, -((e.clientY-r.top)/r.height)*2+1); ray.setFromCamera(NDC,cam); const p=ray.ray.intersectPlane(GPL,new T.Vector3()); if(p){ hover.visible=true; const tx=Math.floor(p.x), tz=Math.floor(p.z); const GH=snap.ghost; const gw=GH?GH.w:1, gd=GH?GH.d:1;
        hover.scale.set(gw,GH?.9:.04,gd); hover.position.set(tx+gw/2,GH?.57:.14,tz+gd/2);
        const okT= GH? GH.valid(tx+snap.BX,tz+snap.BY) : (snap.layoutOn || typeof decorTileOk!=="function" || !ISO_STATE.hand)? true : decorTileOk(tx+snap.BX,tz+snap.BY,ISO_STATE.hand&&ISO_STATE.hand.move?ISO_STATE.hand.id:undefined);
        hover.material=okT? HOV_OK : HOV_BAD; } }
    if(!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&ptrs.size>=2){ if(follow) stopFollow(); const [a,b]=[...ptrs.values()]; st.dist=Math.max(6,Math.min(110,pinch.dist*pinch.d/Math.max(10,Math.hypot(a.x-b.x,a.y-b.y)))); moved=true; upd(); return; }
    if(drag){ const dx=e.clientX-drag.x, dy=e.clientY-drag.y; if(Math.abs(dx)+Math.abs(dy)>5){ moved=true; if(follow){ stopFollow(); drag.tx=st.tx; drag.tz=st.tz; drag.x=e.clientX; drag.y=e.clientY; return; } } const k=st.dist*.0021;
      st.tx=drag.tx-(dx*Math.cos(st.yaw)+dy*Math.sin(st.yaw)*1.25)*k; st.tz=drag.tz-(-dx*Math.sin(st.yaw)+dy*Math.cos(st.yaw)*1.25)*k; upd(); } });
  const up=e=>{ const tap=!moved&&ptrs.size===1; ptrs.delete(e.pointerId); if(ptrs.size<2) pinch=null; if(!ptrs.size) drag=null;
    if(tap){ const r=cv.getBoundingClientRect(); NDC.set(((e.clientX-r.left)/r.width)*2-1, -((e.clientY-r.top)/r.height)*2+1); ray.setFromCamera(NDC,cam);
      if(snap.edit && opts.edit && opts.edit.onTile){ const p=ray.ray.intersectPlane(GPL,new T.Vector3()); if(p) opts.edit.onTile(Math.floor(p.x)+snap.BX, Math.floor(p.z)+snap.BY); return; }
      const hit=ray.intersectObjects(pickable,false)[0];
      if(hit && hit.object.userData.audit){ if(trigAudit) trigAudit(); return; }
      if(hit && hit.object.userData.mastery){ if(!RO && typeof idMastery==="function"){ idMastery(); return; } }
      if(hit && hit.object.userData.item){ if(opts.onItem){ opts.onItem(hit.object.userData.item); return; } }
      if(hit && hit.object.userData.fac){ opts.onFacility&&opts.onFacility(hit.object.userData.fac); return; }
      if(hit && hit.object.userData.expand){ opts.onExpand&&opts.onExpand(); return; }
      if(hit && hit.object.userData.room){ const id=hit.object.userData.room; const rr=rooms.find(q=>q.id===id); if(rr) selectRoom(rr); } } };
  cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
  cv.addEventListener("wheel",e=>{ e.preventDefault(); tween=null; if(follow) stopFollow(); st.dist=Math.max(3.5,Math.min(110,st.dist*(e.deltaY>0?1.12:1/1.12))); upd(); },{passive:false});
  /* --- döngü --- */
  const perf={t:0,n:0,warm:0,last:0,told:false};
  let last=performance.now(), alive=true, idle=0; const ro=new ResizeObserver(()=>resize()); ro.observe(stage);
  /* ---------- 🎬 PERSONEL KOREOGRAFİSİ: tedavi koltuğu, banko, tezgah ---------- */
  const _m=new T.Vector3(), _d=new T.Vector3(), _l=new T.Vector3(), _a=new T.Vector3(), _x=new T.Vector3(), _y=new T.Vector3(), _hp=new T.Vector3(), _up=new T.Vector3(0,1,0);
  const mouthW=(c,out)=>boneW(c.head,0,.06,.12,out);
  const slotAct=sl=>{ const pat=sl.busy; if(!pat) return "idle"; if(pat.path||sl.dur==null||(sl.dentP&&sl.dentP.brk)) return "wait"; const T0=sl.t||0, f=T0/sl.dur; if(T0<1.3) return "prep"; if(f>.9) return "end"; const tc=(T0-1.3)%7; sl.xt=tc; return tc<2? "inspect" : tc<5.6? "treat" : "xchg"; };
  const xchgPt=(sl,pc,out)=>{ boneW(pc.spine,0,.22,.12,out); out.y+=.16; return out; };
  const LAMP_ON=GLOW("#fff4c2",night?2.8:1.7), LAMP_OFF=GLOW("#fff4c2",night?1.2:.55);
  const lampFx=(sl,on,pc)=>{ const L=sl.lamp; if(!L) return; if(L.on!==on){ L.on=on; L.face.material=on?LAMP_ON:LAMP_OFF; }
    const bm=sl.beam; if(!bm) return; bm.visible=!!(on&&pc&&(night||sunset)); if(!bm.visible) return; mouthW(pc,_m); L.head.updateWorldMatrix(true,false); _x.setFromMatrixPosition(L.head.matrixWorld); _x.y-=.06;
    _y.subVectors(_x,_m); const len=_y.length(); bm.position.copy(_m).addScaledVector(_y,.5); bm.quaternion.setFromUnitVectors(_up,_y.normalize()); bm.scale.set(.85,len,.85); };
  const tube=(mesh,a,b)=>{ _y.subVectors(b,a); const len=_y.length(); if(len<1e-4||len>.95){ mesh.visible=false; return; } mesh.position.copy(a).addScaledVector(_y,.5); mesh.quaternion.setFromUnitVectors(_up,_y.multiplyScalar(1/len)); mesh.scale.set(1,len,1); };
  const sprayFx=(sl,on,t)=>{ const S=sl.spray; if(!S) return; S.pts.visible=on; if(!on) return; const D=sl.dent; boneW(D.c.fore[0],0,-.37,-.04,_hp);
    const a=S.pts.geometry.attributes.position, arr=a.array; for(let k=0;k<S.seed.length;k++){ const s=S.seed[k], ph=(t*2.6+s)%1; arr[k*3]=_hp.x+Math.sin(s*40+t*3)*.03*ph; arr[k*3+1]=_hp.y-ph*.05+Math.cos(s*30)*.01; arr[k*3+2]=_hp.z+Math.cos(s*50+t*2)*.03*ph; } a.needsUpdate=true; };
  function slotFx(sl,t,dt){ const act=slotAct(sl); sl.act=act; const busy=act!=="idle"&&act!=="wait"&&act!=="end"; const pat=sl.busy, pc=pat&&!pat.path&&pat.stand.userData.char;
    if(pat){ if(busy){ pat.mouthO= act==="treat"? 1 : (act==="inspect"||act==="prep")? .75 : .45; pat.look=.22*sl.side; } else { pat.mouthO=0; pat.look=0; } }
    lampFx(sl, busy && (act!=="prep"||sl.t>.6), pc||null);
    if(sl.dent) sprayFx(sl, act==="treat" && !RM, t);
    const pr=sl.probe; if(pr){ const A=sl.asst, D=sl.dent, aw=(sl.asstP&&sl.asstP.brk)||(sl.dentP&&sl.dentP.brk); if(aw){ pr.visible=false; } else if(act==="xchg"){ const u=Math.min(1,Math.max(0,((sl.xt||0)-5.6-.45)/.45)), e=u*u*(3-2*u); boneW(A.c.fore[0],0,-.25,.03,_a); boneW(D.c.fore[0],0,-.25,.03,_y); pr.position.copy(_a).lerp(_y,e); (e<.5?A.c.fore[0]:D.c.fore[0]).getWorldQuaternion(pr.quaternion); pr.visible=true; }
      else if(act==="inspect"){ boneW(D.c.fore[0],0,-.25,.03,_a); pr.position.copy(_a); D.c.fore[0].getWorldQuaternion(pr.quaternion); pr.visible=true; } else pr.visible=false; } }
  function dentAnim(p,c,t,dt){ const sl=p.st, D=sl.dent; const act=sl.act||"idle"; const work=act!=="idle"&&act!=="wait", busy=work&&act!=="end";
    const h=c.g.scale.x||1, hy=.47/h;
    const back=work? 0 : .15; p.g.position.x=AN.dmp(p.g.position.x,D.home.x-Math.sin(D.yaw)*back,3,dt); p.g.position.z=AN.dmp(p.g.position.z,D.home.z-Math.cos(D.yaw)*back,3,dt);
    if(D.stool){ D.stool.position.x=p.g.position.x; D.stool.position.z=p.g.position.z; }
    p.g.rotation.y=AN.dang(p.g.rotation.y, D.yaw+(work?0:(.55+Math.sin(t*.22)*.35)*(-sl.side)), 2.5, dt);
    AN.body(c,hy,(busy?.5:.06)+Math.sin(t*1.5)*.012,busy?.08*sl.side:0,0,busy?.42:.06+Math.sin(t*.4)*.06,busy?0:Math.sin(t*.33)*.45,-1.42,-1.42,1.4,1.4,4,dt);
    const pat=sl.busy, pc=pat&&!pat.path&&pat.stand.userData.char;
    if(D.hp) D.hp.visible=act==="treat"; if(D.mr) D.mr.visible=busy;
    if(busy && pc){ mouthW(pc,_m);
      p.g.updateWorldMatrix(true,false); _d.setFromMatrixPosition(p.g.matrixWorld); _d.sub(_m); _d.y=0; _d.normalize(); _l.set(_d.z,0,-_d.x);
      const k=act==="prep"? 3 : 9;
      _x.copy(_m).addScaledVector(_d,.05).addScaledVector(_l,.035*sl.side); _x.y+=.05; AN.ik(c,1,_x,.75,-.55,-.2,k,dt);
      if(act==="xchg"){ xchgPt(sl,pc,_x); _x.addScaledVector(_d,.05); AN.ik(c,0,_x,-.75,-.55,-.15,5,dt); }
      else { _x.copy(_m).addScaledVector(_d,act==="treat"?.075:.06).addScaledVector(_l,-.03*sl.side); _x.y+=act==="treat"?.035:.03;
        if(act==="treat"){ if(!RM){ _x.x+=Math.sin(t*41)*.003; _x.y+=Math.cos(t*37)*.003; } } else if(!RM){ _x.addScaledVector(_l,Math.sin(t*4.5)*.014); _x.y+=Math.cos(t*6.3)*.009; }
        AN.ik(c,0,_x,-.75,-.55,-.15,k,dt); } }
    else { AN.arm(c,0,-.5,0,-.12,-1.2,3.5,dt); AN.arm(c,1,-.55,0,.12,-1.3,3.5,dt); } }
  function asstAnim(p,c,t,dt){ const sl=p.st, A=sl.asst; if(!A) return; const act=sl.act||"idle"; const work=act!=="idle"&&act!=="wait", busy=work&&act!=="end";
    const pat=sl.busy, pc=pat&&!pat.path&&pat.stand.userData.char;
    AN.stand(c,t,4,dt,0); const kf=AN.fk(4,dt); c.spine.rotation.x+=((busy?.3:.04)-c.spine.rotation.x)*kf; c.head.rotation.x+=((busy?.32:.04)-c.head.rotation.x)*kf;
    if(A.su) A.su.visible=busy; if(A.sy) A.sy.visible=busy;
    if(busy && pc){ mouthW(pc,_m); p.g.updateWorldMatrix(true,false); _a.setFromMatrixPosition(p.g.matrixWorld); _a.sub(_m); _a.y=0; _a.normalize(); _l.set(_a.z,0,-_a.x);
      if(act==="treat"){ _x.copy(_m).addScaledVector(_a,.05); _x.y+=.012; AN.ik(c,1,_x,.75,-.5,-.2,7,dt);
        _x.copy(_m).addScaledVector(_a,.12).addScaledVector(_l,.035*sl.side); _x.y+=.08; AN.ik(c,0,_x,-.75,-.5,-.2,5,dt); }
      else if(act==="xchg"){ xchgPt(sl,pc,_x); _x.addScaledVector(_a,.05); AN.ik(c,0,_x,-.75,-.5,-.15,6,dt); AN.arm(c,1,-.5,0,.18,-1.25,5,dt); }
      else { AN.arm(c,0,-.55,0,-.2,-1.3,4,dt); AN.arm(c,1,-.55,0,.2,-1.3,4,dt); } }
    else if(act==="idle"){ const cyc=(t+p.seed)%11;
      if(cyc<4.5){ sl.g.updateWorldMatrix(true,false); _x.set(Math.sin(t*2.6)*.08,.84+Math.cos(t*2.6)*.03,-.74).applyMatrix4(sl.g.matrixWorld); AN.ik(c,0,_x,-.75,-.5,-.2,3,dt); AN.arm(c,1,-.15,0,.12,-.55,3,dt); c.spine.rotation.x+=(.32-c.spine.rotation.x)*kf; }
      else { AN.relaxArms(c,3,dt,t); } }
    else { AN.arm(c,0,-.35,0,-.15,-1.0,4,dt); AN.arm(c,1,-.35,0,.15,-1.0,4,dt); }
    // aspiratör hortumu
    const hs=sl.hose; if(hs){ hs.visible=busy&&act==="treat"; if(hs.visible){ sl.g.updateWorldMatrix(true,false); _hp.set(sl.side>0?.36:-.44,.62,sl.side>0?-.06:.22).applyMatrix4(sl.g.matrixWorld); boneW(c.fore[1],0,-.3,.06,_y); tube(hs,_hp,_y); } } }
  /* banko: klavyede yazar, hasta gelince döner, ödemede kartı alır */
  function deskAnim(p,c,t,dt){ if(p.kb==null){ p.g.updateWorldMatrix(true,false); _x.setFromMatrixPosition(p.g.matrixWorld); let best=null, bd=9; STX.forEach(s=>{ if(s.type!=="desk") return; const d=Math.abs(s.x-_x.x); if(d<bd){ bd=d; best=s; } }); p.deskSt=best; p.kb=1; }
    const s=p.deskSt, pat=s&&s.busy&&!s.busy.path&&s.dur!=null? s.busy : null;
    AN.stand(c,t,4,dt,pat? Math.sin(t*.7)*.1 : Math.sin(t*.3)*.15); const kf=AN.fk(4,dt); c.spine.rotation.x+=((pat?.12:.26)-c.spine.rotation.x)*kf; c.head.rotation.x+=((pat?.02:.22)-c.head.rotation.x)*kf;
    const pay=pat&&pat.phase==="pay", ss=pat? s.t/(s.dur||1) : 0;
    if(pay && ss>.45 && ss<.85 && s.payPt){ _x.copy(s.payPt); _x.z-=.12; AN.ik(c,0,_x,-.75,-.5,-.2,6,dt); }
    else { p.g.updateWorldMatrix(true,false); _x.set(-.075,.78,.38).applyMatrix4(p.g.matrixWorld); if(!RM) _x.y+=Math.max(0,Math.sin(t*17))*.012; AN.ik(c,0,_x,-.75,-.5,-.25,8,dt); }
    p.g.updateWorldMatrix(true,false); _x.set(.075,.78,.38).applyMatrix4(p.g.matrixWorld); if(!RM) _x.y+=Math.max(0,Math.sin(t*17+Math.PI))*.012; AN.ik(c,1,_x,.75,-.5,-.25,8,dt); }
  /* tezgah başında çalışan (koltuğu olmayan) personel */
  function benchAnim(p,c,t,dt){ AN.stand(c,t,4,dt,Math.sin(t*.4)*.2); const kf=AN.fk(4,dt); c.spine.rotation.x+=(.22-c.spine.rotation.x)*kf; c.head.rotation.x+=(.3-c.head.rotation.x)*kf;
    p.g.updateWorldMatrix(true,false); _x.set(-.1+Math.sin(t*2.1)*.05,.72,.36).applyMatrix4(p.g.matrixWorld); AN.ik(c,0,_x,-.75,-.5,-.2,5,dt); _x.set(.1+Math.cos(t*1.7)*.04,.72,.34).applyMatrix4(p.g.matrixWorld); AN.ik(c,1,_x,.75,-.5,-.2,5,dt); }
  const frame=(now)=>{ if(!alive) return;
    if(!stage.isConnected){ idle++; if(idle>120){ alive=false; ro.disconnect(); scene.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material&&o.material.map) o.material.map.dispose(); }); renderer.dispose(); try{ renderer.forceContextLoss(); }catch(e){} MC.forEach(m=>m.dispose()); Object.values(GEO).forEach(g=>g.dispose()); return; } requestAnimationFrame(frame); return; } idle=0;
    const rawDt=(now-last)/1000; const dt=Math.min(.1,rawDt)*(window.__c3dSpeed||1); last=now;
    // otomatik grafik ayarı: kare hızı ölç, gerekirse kaliteyi düşür
    if(rawDt>0 && rawDt<1 && !window.__c3dSpeed){ perf.t+=rawDt; perf.n++; if(perf.t>=2.5){ const fps=perf.n/perf.t; perf.t=0; perf.n=0; perf.last=fps;
        if(mob && fps<36 && Q3>0 && (perf.warm++)>=1){ Q3--; try{ localStorage.setItem("tepsi.q3d",String(Q3)); }catch(e){}
          renderer.setPixelRatio(prFor(Q3));
          if(Q3===0){ renderer.shadowMap.enabled=false; scene.traverse(o=>{ if(o.material){ (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true); } }); try{ passers.forEach(q=>q.g.visible=false); }catch(e){} }
          resize(); try{ if(!perf.told){ perf.told=true; toast("⚙️ Akıcılık için grafik kalitesi otomatik düşürüldü."); } }catch(e){} } } }
    if(tween){ const k=Math.min(1,(now-tween.t0)/520), q=1-Math.pow(1-k,3); ["tx","tz","dist","yaw","pitch"].forEach(p=>{ st[p]=tween.a[p]+(tween.b[p]-tween.a[p])*q; }); upd(); if(k>=1) tween=null; }
    if(follow){ try{ fStep(dt); }catch(e){ if(!follow.err){ follow.err=1; console.warn("takip",e); } } } else if(st.ty){ st.ty*=1-AN.fk(3,dt); if(Math.abs(st.ty)<.004) st.ty=0; upd(); }
    clouds.forEach(c=>{ c.position.x+=dt*.6; if(c.position.x>W+40) c.position.x=-40; });
    if(precip){ const a=precip.geometry.attributes.position, arr=a.array, sp=WX==="snow"? 1.1 : 9;
      for(let i=0;i<arr.length;i+=3){ arr[i+1]-=dt*sp; if(WX==="snow") arr[i]+=Math.sin(now/700+i)*dt*.3; if(arr[i+1]<0){ arr[i+1]=14+Math.random()*2; } } a.needsUpdate=true; }
    window.__live=LIVE;
    CH_SLOTS.forEach(sl=>{ try{ slotFx(sl,now/1000,dt); }catch(e){ if(!sl.err){ sl.err=1; console.warn("koltuk",e); } } });
    const FRM=++ANF, HALF=mob&&Q3<2;
    LIVE.forEach((p,i)=>{ const c=p.g.userData.char; if(!c) return; const t=now/1000+i*1.7; if(HALF && ((i+FRM)&1)) return; const dt0=dt; { const dt=HALF? dt0*2 : dt0;
      try{ if(p.chair && p.st && restTick && restTick(p,c,t,dt)) return; if(p.chair && p.st){ if(p.kind==="hekim") dentAnim(p,c,t,dt); else asstAnim(p,c,t,dt); } else if(p.chair && p.kind==="hekim"){ AN.body(c,.47/(c.g.scale.x||1),.1,0,0,.1,Math.sin(t*.3)*.3,-1.42,-1.42,1.4,1.4,4,dt); AN.arm(c,0,-.5,0,-.12,-1.2,3,dt); AN.arm(c,1,-.5,0,.12,-1.2,3,dt); } else if(p.kind==="desk") deskAnim(p,c,t,dt); else benchAnim(p,c,t,dt); }catch(e){ if(!p.err){ p.err=1; console.warn("anim",e); } } } });
    if(ambBeacon){ const on=Math.floor(now/260)%2; ambBeacon[0].visible=!!on; ambBeacon[1].visible=!on; }
    spinners.forEach(hb=>{ hb.rotation.z-=dt*2.2; }); LVFXL.forEach(fx=>{ if(fx.kind==="halo"){ fx.o.rotation.y+=dt*1.4; fx.o.position.y=fx.y0+Math.sin(now/600)*.06; } else if(fx.kind==="burst" && fx.o.visible){ fx.t+=dt; const k=fx.t/2.4, s=1+k*1.8; fx.ring.scale.set(s,s,s); fx.ring.material.opacity=Math.max(0,.95-k); fx.beam.material.opacity=Math.max(0,.4*(1-k)); if(k>=1) fx.o.visible=false; } }); beacons.forEach((b,i)=>{ const on=Math.floor(now/350+i)%2===0; b.material=on? GLOW("#2979ff",2) : GLOW("#ff1744",2); });
    for(let k=0;k<TICKS.length;k++){ try{ TICKS[k](dt,now); }catch(e){} }
    cars.forEach(c=>{ c.o.position.x+=c.v*dt; if(c.o.position.x>W+30) c.o.position.x=-30; if(c.o.position.x<-30) c.o.position.x=W+30; });
    if(typeof stepWalkers==="function") stepWalkers(dt,now);
    renderer.render(scene,cam); placeTags(); requestAnimationFrame(frame); };
  /* 🏗 AŞAMA TAMAMLANDI: yeni odaların duvarları yerden yükselir, mobilyalar yerine oturur, toz kalkar, konfeti */
  if(JB){ (function buildFx(){
    const stg=CLINIC_BUILDS[build-1]||{t:""}, newRooms=rooms.filter(r=>r.ok && (ROOM_DEF[r.id]||{}).tier===build);
    const banner=()=>{ const el=h("div",{class:"c3d-buildfx",role:"status"}, h("b",null,`🏗 Aşama ${build} tamamlandı!`), h("span",null,stg.t),
        newRooms.length? h("small",null,"Yeni: "+newRooms.map(r=>(ROOM_DEF[r.id]||{}).t||r.id).join(" · ")) : null,
        build<CLINIC_BUILDS.length? h("small",{class:"nx"},`Sıradaki: ${CLINIC_BUILDS[build].t}`) : h("small",{class:"nx"},"🏆 Tüm inşaat aşamaları bitti!"));
      overlay.append(el); setTimeout(()=>{ el.classList.add("out"); setTimeout(()=>el.remove(),700); },5200); try{ confetti(70); }catch(e){} };
    if(RM){ setTimeout(banner,250); return; }
    // odak: yeni odalar ya da tüm bina
    let fx=W/2, fz=D/2; if(newRooms.length){ fx=newRooms.reduce((a,r)=>a+r.x+r.w/2,0)/newRooms.length; fz=newRooms.reduce((a,r)=>a+r.y+r.d/2,0)/newRooms.length; }
    try{ flyTo({tx:fx,tz:fz,dist: newRooms.length? (mob?13:11) : (mob?24:20), pitch: newRooms.length? .84 : .7, yaw:st.yaw+(newRooms.length? .3 : .8)}); }catch(e){}
    const BX3=new T.Box3(), items=RISE.map(it=>{ BX3.setFromObject(it.o); const c=new T.Vector3(); BX3.getCenter(c);
      const grp=it.o.isGroup, d=Math.hypot(c.x-fx,c.z-fz), tall=(BX3.max.y-BX3.min.y)>.3;
      const delay= it.kind==="pour"? 0 : it.kind==="wall"? .35+Math.min(.5,d*.05) : (grp? .95 : tall? .45 : .25)+Math.min(.55,d*.09);
      return Object.assign(it,{y0:it.o.position.y, base:BX3.min.y, s0:it.o.scale.clone(), c, delay, grp, started:false}); });
    const apply=(it,e)=>{ const o=it.o, s=Math.max(.001,e);
      if(it.kind==="pour"){ o.scale.x=it.s0.x*s; o.scale.z=it.s0.z*Math.max(.001,Math.min(1,e*1.4)); }
      else if(it.kind==="wall"){ o.scale.y=it.s0.y*s; }
      else if(it.grp){ o.scale.set(it.s0.x*s,it.s0.y*s,it.s0.z*s); }
      else { o.scale.y=it.s0.y*s; o.position.y=it.base+(it.y0-it.base)*s; } };
    items.forEach(it=>apply(it,0));
    const DUST=M("#f1e9dc",{roughness:1,transparent:true,opacity:.4,depthWrite:false}), GOLD=GLOW("#ffd54f",1.2);
    const puffs=[]; const puff=(x,y,z,gold)=>{ if(puffs.length>60) return; const m=new T.Mesh(GEO.sph,gold? GOLD.clone() : DUST.clone()); m.material.transparent=true; m.scale.setScalar(.05); m.position.set(x,y+.05,z); m.userData.dyn=true; scene.add(m);
      puffs.push({m,t:0,vx:(Math.random()-.5)*.6,vz:(Math.random()-.5)*.6,vy: gold? .5+Math.random()*.4 : .18+Math.random()*.2,gold}); };
    let t=-.35, done=false, bannerShown=false;
    TICKS.push(dt=>{ if(done && !puffs.length) return; t+=Math.min(dt,.05);
      items.forEach(it=>{ const dur= it.kind==="pour"? 1.1 : it.grp? .55 : .8, k=Math.min(1,Math.max(0,(t-it.delay)/dur));
        if(k>0 && !it.started){ it.started=true; if(it.kind!=="pour"){ for(let n=0;n<(it.grp?1:2);n++) puff(it.c.x+(Math.random()-.5)*.4,it.base,it.c.z+(Math.random()-.5)*.4,false); } }
        const e= it.grp? 1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2) : 1-Math.pow(1-k,3); apply(it, k>=1? 1 : e); });
      if(!items.length && t>0 && t<1.6 && Math.random()<.45) puff(fx+(Math.random()-.5)*Math.min(W,8),.15,fz+(Math.random()-.5)*Math.min(D,6),true);
      if(!bannerShown && t>(items.length? 1.7 : .9)){ bannerShown=true; banner(); for(let n=0;n<14;n++) puff(fx+(Math.random()-.5)*2.4,.3,fz+(Math.random()-.5)*2,true); }
      if(t>3.2) done=true;
      for(let i=puffs.length-1;i>=0;i--){ const p=puffs[i]; p.t+=dt; const k=p.t/(p.gold?1.5:1.2); p.m.position.x+=p.vx*dt; p.m.position.z+=p.vz*dt; p.m.position.y+=p.vy*dt; p.m.scale.setScalar(p.gold? .035 : .06+k*.28); p.m.material.opacity=(p.gold?.95:.4)*(1-k)*(1-k);
        if(k>=1){ scene.remove(p.m); p.m.material.dispose(); puffs.splice(i,1); } } });
    if(!mob){ try{ stage.scrollIntoView({behavior:"smooth",block:"center"}); }catch(e){} }
  })(); }
  if(ANIM && !RO && ISO_STATE.follow && walkers.length) startFollow();
  /* 🖼 mağaza küçük resimleri: dekorun gerçek 3B modeli, aynı WebGL bağlamında bir çizim hedefine çizilir */
  const thumbOf=(t)=>{ const TC=window.__decorThumbs||(window.__decorThumbs=new Map()); if(TC.has(t)) return TC.get(t); if(!DECOR[t]||!stage.isConnected) return null;
    const N=256, TS=new T.Scene(), envOn=!!scene.environment; if(envOn) TS.environment=scene.environment;
    TS.add(new T.HemisphereLight(0xf3f8ff,0x7fa87f,envOn? .3 : .7)); const dl=new T.DirectionalLight(0xfff4e2,envOn? 1.15 : 1.0); dl.position.set(-1.6,4,2.6); TS.add(dl); if(!envOn) TS.add(new T.AmbientLight(0xffffff,.15));
    const n0=scene.children.length; let g=null; try{ g=decorNew(t,0,0); }catch(e){ return null; } scene.children.slice(n0).forEach(o=>scene.remove(o)); g.position.set(0,0,0); TS.add(g);
    const box=new T.Box3().setFromObject(g); if(box.isEmpty()) return null; const c=box.getCenter(new T.Vector3()), sz=box.getSize(new T.Vector3()); const r=Math.max(.32,Math.hypot(sz.x,sz.y,sz.z)/2);
    const cm=new T.PerspectiveCamera(26,1,.02,40); const dir=new T.Vector3(.9,.78,1.25).normalize(); cm.position.copy(c).addScaledVector(dir,r/Math.sin(13*Math.PI/180)); cm.lookAt(c);
    const rt=new T.WebGLRenderTarget(N,N); rt.texture.encoding=T.sRGBEncoding; const pT=renderer.getRenderTarget(), pC=renderer.getClearColor(new T.Color()), pA=renderer.getClearAlpha(), pS=renderer.shadowMap.autoUpdate;
    let url=null; try{ renderer.shadowMap.autoUpdate=false; renderer.setRenderTarget(rt); renderer.setClearColor(0x000000,0); renderer.clear(); renderer.render(TS,cm);
      const buf=new Uint8Array(N*N*4); renderer.readRenderTargetPixels(rt,0,0,N,N,buf);
      const cv=document.createElement("canvas"); cv.width=cv.height=N; const cx=cv.getContext("2d"), id=cx.createImageData(N,N); for(let y=0;y<N;y++) id.data.set(buf.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4); cx.putImageData(id,0,0);
      const o=document.createElement("canvas"); o.width=o.height=160; const ox=o.getContext("2d"); ox.imageSmoothingQuality="high"; ox.drawImage(cv,0,0,160,160); url=o.toDataURL("image/png");
    }catch(e){ url=null; } finally { renderer.setRenderTarget(pT); renderer.setClearColor(pC,pA); renderer.shadowMap.autoUpdate=pS; rt.dispose(); TS.remove(g); }
    if(url) TC.set(t,url); return url; };
  window.__c3d={thumb:thumbOf,follow:()=>follow&&{on:true,who:follow.w?walkers.indexOf(follow.w):-1,cap:FCAP.textContent},startFollow,renderer,scene,cam,BX:snap.BX,BY:snap.BY,block:[...BLOCK],live:LIVE,dentalChair,pickable,c3dLive,nav:()=>({gates:[...GATES_EXPORT], rooms:rooms.map(r=>({id:r.id,x:r.x,y:r.y,w:r.w,d:r.d,doors:DOORS(r).map(o=>[o.side,o.x,o.y])})), W, D, ent}),perf:()=>({q:Q3,fps:perf.last}),CK,specFor,T,occ:[...OCC],cam3d:st,walkers:(typeof walkers!=="undefined")?walkers:[],chairs:CH_SLOTS,seats:SEATS};
  requestAnimationFrame(frame);
  cleanups.push(()=>{});
}

renderClinicIso=function(opts){ opts=opts||{}; if(!opts.readOnly){ try{ const mg=recUpMigrate(); if(mg) setTimeout(()=>toast(`🛋 Bekleme eşyaların resepsiyona taşındı${mg.moved.length?": "+mg.moved.map(k=>REC_BY[k].t).join(", "):""}${mg.refund?` · fazlalar için 🪙 ${fmt(mg.refund)} iade edildi`:""}.`),600); }catch(e){} } if(use3D(opts)) return renderClinic3D(opts,clinicNoGL); return clinicNoGL(opts); };

function mergeStatic3D(T,scene){
  scene.updateMatrixWorld(true);
  const buckets=new Map(), rm=[];
  scene.traverse(o=>{ if(!o.isMesh||o.isSkinnedMesh||o.userData.keep||(o.material&&(o.material.map||o.material.vertexColors))) return; for(let p=o;p;p=p.parent){ if(p.userData&&p.userData.dyn) return; }
    const key=o.material.uuid+"|"+(o.castShadow?1:0); if(!buckets.has(key)) buckets.set(key,{mat:o.material,cast:o.castShadow,parts:[]}); buckets.get(key).parts.push({g:o.geometry,m:o.matrixWorld.clone()}); rm.push(o); });
  rm.forEach(o=>o.parent&&o.parent.remove(o));
  const v=new T.Vector3(), n=new T.Vector3(), nm=new T.Matrix3();
  buckets.forEach(b=>{ let vc=0,ic=0; b.parts.forEach(p=>{ vc+=p.g.attributes.position.count; ic+=p.g.index?p.g.index.count:p.g.attributes.position.count; });
    const pos=new Float32Array(vc*3), nor=new Float32Array(vc*3), idx=(vc>65000? new Uint32Array(ic) : new Uint16Array(ic)); let vo=0, io=0;
    b.parts.forEach(p=>{ const P=p.g.attributes.position, N=p.g.attributes.normal; nm.getNormalMatrix(p.m);
      for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P,i).applyMatrix4(p.m); const k=(vo+i)*3; pos[k]=v.x; pos[k+1]=v.y; pos[k+2]=v.z; n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize(); nor[k]=n.x; nor[k+1]=n.y; nor[k+2]=n.z; }
      if(p.g.index){ const I=p.g.index.array; for(let k=0;k<I.length;k++) idx[io+k]=I[k]+vo; io+=I.length; } else { for(let k=0;k<P.count;k++) idx[io+k]=vo+k; io+=P.count; }
      vo+=P.count; });
    const geo=new T.BufferGeometry(); geo.setAttribute("position",new T.BufferAttribute(pos,3)); geo.setAttribute("normal",new T.BufferAttribute(nor,3)); geo.setIndex(new T.BufferAttribute(idx,1)); geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,b.mat); mesh.castShadow=b.cast; mesh.receiveShadow=true; scene.add(mesh); });
}

function liveCoins(){ try{ document.querySelectorAll(".ghead .wallet b, .g-coins b").forEach(b=>b.textContent=fmt(S.coins)); const c=document.querySelector(".m-hud .m-chip"); if(c) c.textContent="🪙 "+fmt(S.coins); }catch(e){} }

const PRODUCT_PHOTO={forceps:"Davye seti",elevators:"Bein (düz) elevatör",rootpicks:"Apexo (kök elevatörü)",suture:"Sütur (iğneli dikiş materyali)",implantkit:"İmplant cerrahi seti",bonegraft:"Kemik grefti",omfs:"Osteotom ve çekiç",probe:"Periodontal sonda",scaler:"Ultrasonik cihaz (kavitron)",gracey:"Gracey küret seti",airflow:"Air Flow",rootplaning:"Üniversal küret",periosurgery:"Gingivektomi bıçağı",apex:"Apeks bulucu",endo:"Endomotor",rotary:"Kanal eğeleri",obturation:"Sıcak dolum (obturasyon) cihazı",endoactivation:"Endodontik irrigasyon fırçaları",retreatment:"Masserann kit",tray:"Delikli metal hazır kaşık",articulator:"Artikülatör",waxbench:"Pembe mum ve mum spatülleri",scanner:"Ağız içi tarayıcı (dijital ölçü)",cadcam:"CAD/CAM kazıma cihazı"};
function productVisual(it, cls){
  const lab=PRODUCT_PHOTO[it.id]; const ph=lab && IMG_BY_LABEL[lab];
  if(ph) return h("img",{class:(cls||"")+" product-photo",src:ph.src,alt:it.t,title:it.t});
  const t=itemThumb(it); t.setAttribute("class",(cls||"")+" iso-thumb"); return t;
}
/* ---------- rekabet: acil hastalar, itibar, haftalık lig, klinik ziyareti ---------- */
function weekKey(d){ d=d?new Date(d):new Date(); const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())); const day=t.getUTCDay()||7; t.setUTCDate(t.getUTCDate()+4-day); const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1)); return t.getUTCFullYear()+"-H"+String(Math.ceil(((t-y0)/86400000+1)/7)).padStart(2,"0"); }
function weekProgress(){ const d=new Date(); const day=(d.getDay()+6)%7; return Math.min(1,(day*24+d.getHours()+d.getMinutes()/60)/168); }
function rng(seed){ let s=7; for(const ch of String(seed)) s=(s*31+ch.charCodeAt(0))>>>0; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
function shuffleSeeded(a,r){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function clinicRepBase_(){ return Math.max(0,Math.min(100, S.clinic.rep==null?50:S.clinic.rep)); }
function clinicRep(){ return Math.round(Math.max(0,Math.min(100, clinicRepBase_() + (typeof staffRepBonus==="function"? staffRepBonus():0) + (typeof resRepBonus==="function"? resRepBonus():0) - (typeof dirtRepPen==="function"? dirtRepPen():0) + (S.clinic.repAdj||0)))); }
function bumpRep(n){ S.clinic.repAdj=Math.max(-25,Math.min(25,(S.clinic.repAdj||0)+n*0.08)); }
function clinicRepMult(){ return 0.9 + clinicRep()/500; }
function repStars(r){ const n=Math.max(0,Math.min(5,Math.round((r==null?clinicRep():r)/20))); return "★".repeat(n)+"☆".repeat(5-n); }
const LEAGUES=[{t:"Bronz",ic:"🥉",base:300},{t:"Gümüş",ic:"🥈",base:700},{t:"Altın",ic:"🥇",base:1300},{t:"Elmas",ic:"💎",base:2200},{t:"Usta",ic:"👑",base:3500}];
const BOT_NAMES=["Dr. Gülüş Kliniği","Beyaz İnci Ağız Sağlığı","Mine Diş Polikliniği","Sedef Dental","Papilla Klinik","Apeks Diş Merkezi","Okluzyon Dental","Kron & Köprü Kliniği","Gingiva Ağız Bakım","Dentin Diş Kliniği","Pulpa Polikliniği","Fissür Dental","Kökten Diş","Parlak Gülüşler","Elmas Diş Kliniği"];
const BOT_AV=["🦷","😁","🪥","👩‍⚕️","🧑‍⚕️","👨‍⚕️","🦄","🔬","🩺","💉"];
function leagueBots(week,tier){ const r=rng(week+"|"+tier); const names=shuffleSeeded(BOT_NAMES.slice(),r).slice(0,9); const base=LEAGUES[tier].base;
  return names.map((n,i)=>({id:"bot"+i,bot:true,nick:n,av:BOT_AV[Math.floor(r()*BOT_AV.length)],target:Math.round(base*(.45+r()*1.1)),curve:.6+r()*.8,seed:week+n})); }
function botPts(b){ return Math.round(b.target*Math.pow(weekProgress(),b.curve)); }
function leagueState(){
  const wk=weekKey(); if(!S.league) S.league={week:wk,pts:0,tier:0,hist:[]};
  const L=S.league;
  if(L.week!==wk){
    const finals=leagueBots(L.week,L.tier).map(b=>b.target).concat([L.pts]).sort((a,b)=>b-a);
    const place=finals.indexOf(L.pts)+1; const reward = L.pts>0 ? (place===1?300:place===2?200:place===3?150:50) : 0;
    const from=L.tier;
    if(L.pts>0 && place<=3 && L.tier<LEAGUES.length-1) L.tier++; else if(place>=8 && L.tier>0) L.tier--;
    if(place===1 && L.pts>0) L.champ=(L.champ||0)+1;
    S.coins+=reward; L.lastResult={week:L.week,place,pts:L.pts,reward,from,to:L.tier}; L.hist=(L.hist||[]).concat([L.lastResult]).slice(-10);
    L.week=wk; L.pts=0; L.seenResult=false; save();
  }
  return L;
}
function leagueAdd(n){ const L=leagueState(); L.pts+=Math.max(0,Math.round(n)); }
const CASE_EVERY=20*60000;
const COMPLAINTS={endo:["Gece zonklayan ağrım var, sıcak içince artıyor.","Kanal tedavim yarım kaldı, dişim hassas.","Soğuk su içince dişim sızlıyor."],perio:["Diş fırçalarken dişetlerim kanıyor.","Ağzımda kötü koku var, dişim sallanıyor.","Diş taşı temizliği yaptırmak istiyorum."],cer:["Yirmi yaş dişim şişti, ağzımı açamıyorum.","Diş çekimi için randevum vardı.","Dişim kırıldı, çekilmesi gerekiyor mu?"],abut:["İmplantımın etrafı kızardı.","İmplant üstü kronum gevşedi."],olcu:["Yeni kron için ölçü alınacaktı.","Ölçü alınırken midem bulanıyor."],tam:["Protezim damağımı vuruyor.","Protezim konuşurken düşüyor."],gecici:["Geçici kronum düştü!","Geçici dişim çok hassas."],pedo:["Çocuğumun süt dişi erken çekildi.","Çocuğumun azı dişinde derin çürük var."],restor:["Dolgum düştü.","Ön dişimdeki dolgunun rengi değişti."],steril:["Sağlık müdürlüğü denetimi geldi!","Hasta, aletlerin steril olup olmadığını soruyor."],asistan:["Hasta koltukta fenalaştı!","Yeni hasta kaydı ve anamnez gerekiyor."],radyo:["Hamile hasta röntgen çekilmesini istiyor.","Panoramik film çekilecek."],pato:["Çenemde ağrısız bir şişlik var, röntgen çekildi.","Rutin röntgende çenede bir gölge görüldü."],orto:["Dişlerim çapraşık, tel taktırmak istiyorum.","Çocuğumun dişleri öne doğru çıkık."]};
/* 🗣 K36: hasta şikayeti sorunun konusuna göre seçilir; yaşa/cinsiyete uygun hasta, çocuklarda veli konuşur */
const CASE_TALK={
 endo:[
  {c:"Gece zonklayan ağrım var, sıcak içince artıyor.",k:/ağrı|pulpit|pulpa|vital|sıcak|tanı|perküsyon|palpasyon|inspeksiyon|anamnez|şikayet|apse|nekroz|test/i},
  {c:"Soğuk su içince dişim sızlıyor.",k:/soğuk|hassas|duyarlı|elektrikli pulpa|dentin/i},
  {c:"Kanal tedavim yarım kaldı, dişim hassas.",k:/kanal|eğe|güta|pat\b|patı|irrigasyon|NaOCl|hipoklorit|lentülo|spreader|plugger|kağıt kon|apeks|endomotor|giriş kavitesi|geçici dolgu|endoblok|endobox|kondens|şekillendir|kök ucu|EDTA/i},
  {c:"Kanal tedavim başlıyor; ağzıma lastik örtü takılacakmış.",k:/rubber|dam\b|klemp|lastik örtü|izolasyon|çerçeve|örtü/i}
 ],
 perio:[
  {c:"Diş fırçalarken dişetlerim kanıyor.",k:/kana|gingivit|dişeti|iltihap|fırça|diş ipi|ara yüz|arayüz|plak|ağız hijyeni|bass|interdental/i},
  {c:"Ağzımda kötü koku var, dişim sallanıyor.",k:/periodontit|cep|mobilite|sallan|kemik kayb|koku|sonda|ataşman|furkasyon|çekilme|resesyon/i,a:[38,75]},
  {c:"Diş taşı temizliği yaptırmak istiyorum.",k:/taş|kalkulus|küret|skaler|ultrasonik|kavitron|polisaj|cila|lastik kon|aerosol|detartraj|kök yüzeyi|frez|apex/i},
  {c:"Dişeti ameliyatı olacağım, nelere dikkat etmeliyim?",k:/cerrahi|gingivektomi|flep|periodontal pat|bıçak|dikiş|sütür|greft/i,a:[30,70]}
 ],
 cer:[
  {c:"Yirmi yaş dişim şişti, ağzımı açamıyorum.",k:/yirmi|20 yaş|gömülü|şiş|trismus|perikoronit|enfeksiyon|apse|antibiyotik|selülit/i,a:[18,32]},
  {c:"Çekimden önce iğne yapılacakmış, çok korkuyorum.",k:/anestez|karpül|enjektör|infiltrasyon|blok|iğne|lokal|vazokonstrik|adrenalin/i},
  {c:"Kan sulandırıcı kullanıyorum, dişim çekilebilir mi?",k:/kan sulandırıcı|antikoagülan|aspirin|tansiyon|diyabet|sistemik|anamnez|ilaç|kalp/i,a:[50,85]},
  {c:"Dişim çekildi ama kanama durmuyor.",k:/kanama|pıhtı|alveolit|kuru soket|çekim sonrası|tampon|buz|24 saat/i},
  {c:"İmplant ameliyatım bugün.",k:/implant|frezle|serum fizyolojik|osteotomi|cerrahi örtü/i,a:[35,75]},
  {c:"Diş çekimi için randevum vardı.",k:/çekim|elevatör|davye|kök|soket|alveol|spanç|bistüri|portegü|ekartör|aspiratör|kemik|frez|cerrahi|steril|alet|tepsi|sırasına/i}
 ],
 olcu:[
  {c:"Yeni kron için ölçü alınacaktı.",k:/silikon|polieter|kord|retraksiyon|hassas ölçü|kron|ilave|adisyon|kondansasyon|kartuş|karıştırma ucu|çift|sulkus|dijital|tarayıcı|ağız içi/i},
  {c:"Ölçü alınırken midem bulanıyor.",k:/aljinat|öğürme|bulantı|kaşık|anatomik|irreversibl|hidrokolloid|jelleş|sertleşme süresi|delikli/i},
  {c:"Ölçümden model hazırlanacakmış; ölçü nasıl korunuyor?",k:/model|alçı|day|tip|vibratör|dök|adeziv|dezenfek|sakla|boyut|nem/i}
 ],
 tam:[
  {c:"Protezim damağımı vuruyor.",k:/vur|yara|tahriş|aft|basınç|rölyef|uyum|rebaz|astar|düzelt|kenar|ülser/i,a:[58,88]},
  {c:"Protezim konuşurken düşüyor.",k:/tutuculuk|retansiyon|konuşma|fonasyon|kapanış|dikey boyut|mum duvar|artikülatör|diş dizimi|prova|oklüzyon|mum/i,a:[58,88]},
  {c:"Protezimi nasıl temizleyip saklamalıyım?",k:/temizle|sakla|su dolu|fırça|gece|bakım|kırıl|onar|kuru/i,a:[58,88]},
  {c:"İlk kez protez yaptıracağım, süreç nasıl işliyor?",k:/anatomik|bazplak|akrilik|teslim|hareketli|sabit|inley|onley|tam protez|bölümlü|ölçü|kaşık|model/i,a:[55,85]}
 ],
 gecici:[
  {c:"Geçici kronum düştü!",k:/simant|yapıştır|düş|geçici siman|tutucu|ayrıl/i},
  {c:"Geçici dişim çok hassas.",k:/hassas|pulpa|ısı|kenar|tahriş|dişeti|temizle|plak/i},
  {c:"Dişime kron yapılacak, geçici diş takılacakmış.",k:/geçici kron|polikarbonat|akrilik|bisakril|CAD|3D|yazıcı|hazır|kalıp|köprü|kron|zorunlu|blok|disk/i}
 ],
 abut:[
  {c:"İmplantımın etrafı kızardı.",k:/periimplant|mukozit|iltihap|kızar|kanama|plastik sonda|metal sonda|temizlik|hijyen|plak|sonda/i,a:[35,78]},
  {c:"İmplant üstü kronum gevşedi.",k:/vida|gevşe|tork|simante|vida tutuculu|bağlantı|anahtar|sık/i,a:[35,78]},
  {c:"İmplantlarıma kron takılacak.",k:/ölçü|transfer|analog|iyileşme başlığı|geçici abutment|çıkış profili|kron|protez|ambalaj|abutment|dişeti şekil/i,a:[35,78]}
 ],
 pedo:[
  {c:"Çocuğumun süt dişi erken çekildi, yeri boş kaldı.",k:/yer tutucu|erken kayıp|erken kayb|boşluk|sürme|sür|daimi diş|süt molar|süt kesici|ark|kayma/i,a:[5,10],par:1},
  {c:"Çocuğumun azı dişinde derin çürük var.",k:/çürük|pulpotomi|pulpektomi|kuafaj|amputasyon|formokrezol|pulpa|paslanmaz|dolgu|kompomer|flor|fissür|örtücü|koruyucu|vernik|kron/i,a:[5,11],par:1},
  {c:"Çocuğum dişçiden çok korkuyor.",k:/davranış|korku|anlat.?göster|iletişim|ödül|sedasyon|anksiyete|kaygı|ağla/i,a:[4,9],par:1},
  {c:"Çocuğum düştü, ön dişi kırıldı.",k:/travma|kırık|avülsiyon|lüksasyon|darbe|düş/i,a:[6,12],par:1},
  {c:"Çocuğumun protezi var, nasıl kullanmalı?",k:/protez|uyu|spor/i,a:[4,9],par:1},
  {c:"Çocuğumun dişleri kaç tane olmalı, düzgün mü sürüyor?",k:/süt dişlenme|süt diş|20 diş|karma dişlenme|sürme sırası|dişlenme/i,a:[3,8],par:1}
 ],
 steril:[
  {c:"Sağlık müdürlüğü denetimi geldi; sterilizasyon kayıtları soruluyor.",k:/kayıt|indikatör|biyolojik|kimyasal|test|denetim|validasyon|bowie|spor|kontrol/i,by:"Klinik sorumlusu",ic:"📋"},
  {c:"Aletleriniz steril mi? Paketi önümde açar mısınız?",k:/steril|paket|otoklav|poşet|sakla|son kullanma|tarih|kuru|dolap/i},
  {c:"Kirli aletler yıkama ünitesine geldi; doğru sırayla yapalım.",k:/yıka|ultrasonik|temizle|dezenfek|fırça|ön temizlik|kurula|yağla/i,by:"Sterilizasyon sorumlusu",ic:"🧽"},
  {c:"Kan bulaşından korkuyorum; eldiveni değiştirdiniz mi?",k:/hepatit|HIV|enfeksiyon|bulaş|çapraz|aşı|maske|gözlük|önlük|kişisel koruyucu|delici|kesici|atık|eldiven|el hijyen|antiseptik/i}
 ],
 asistan:[
  {c:"Hasta koltukta fenalaştı!",k:/acil|bayıl|senkop|şok|hipoglisemi|nefes|kalp|resüsitasyon|ilk yardım|alerji|anafilaksi|tansiyon|fenalaş|astım|nöbet/i,by:"Hekim",ic:"🧑‍⚕️"},
  {c:"İlk kez geliyorum; kaydımı yapar mısınız?",k:/anamnez|kayıt|form|onam|bilgi|gizli|randevu|dosya|hasta hakları|iletişim/i},
  {c:"Tedaviye başlıyoruz; aspiratörü alır mısın?",k:/dört el|aspira|alet|uzat|transfer|çalışma alan|pozisyon|saat|koltuk|reflektör|ışık/i,by:"Hekim",ic:"🧑‍⚕️"},
  {c:"Turbin su vermiyor; ünite kontrol edilmeli.",k:/turbin|anguldruva|piyasemen|ünit|kompresör|bakım|yağla|su soğutma|motor/i,by:"Hekim",ic:"🧑‍⚕️"}
 ],
 restor:[
  {c:"Dolgum düştü.",k:/amalgam|kompozit|cam iyonomer|bağla|adeziv|asit|bond|matris|kavite|sınıf|kondens|tutucu/i},
  {c:"Ön dişimdeki dolgunun rengi değişti.",k:/renk|estetik|polisaj|cila|ışık|polimeriz|sakla/i},
  {c:"Dolgudan sonra dişim hassaslaştı.",k:/hassas|kaide|liner|kalsiyum hidroksit|pulpa|derin|ısı/i}
 ],
 radyo:[
  {c:"Hamileyim; röntgen çekilmesi gerekiyor mu?",k:/hamile|gebe|kurşun|koruyucu|doz|ALARA|radyasyon|dozimetre|tiroid/i,a:[22,40],g:"f"},
  {c:"Panoramik röntgen çekilecekmiş, nelere dikkat etmeliyim?",k:/panoramik|takı|metal|pozisyon|ısır|frankfurt|hareket|dil|sefalometrik/i},
  {c:"Dişimin tek röntgeni çekilecek.",k:/periapikal|paralel|açıortay|bitewing|okluzal|film|sensör|fosfor|tutucu|ışın|kon/i},
  {c:"Röntgen görüntüm bulanık çıktı, tekrar mı çekilecek?",k:/banyo|developer|fixer|kararma|hata|artefakt|bulanık|yoğunluk|kontrast|kV|mA|görüntü kalite|silik/i},
  {c:"İmplant için üç boyutlu tomografi istendi.",k:/CBCT|tomografi|üç boyut|3B|konik/i,a:[30,75]}
 ],
 pato:[
  {c:"Çenemde ağrısız bir şişlik var, röntgen çekildi.",k:/kist|tümör|ameloblastom|keratokist|şişlik|ekspansiyon|odontojenik|odontom|miksom|sementoblastom/i},
  {c:"Rutin röntgende çenede bir gölge görüldü.",k:/radyolüsent|radyoopak|opasite|lezyon|görüntü|anatomik|fossa|kanal|foramen|sinüs|kemik|kalsifik/i},
  {c:"Ağzımda geçmeyen bir yara var.",k:/ülser|aft|lökoplaki|liken|kanser|karsinom|beyaz|kırmızı|mukoza|biyopsi/i,a:[30,80]}
 ],
 orto:[
  {c:"Dişlerim çapraşık, tel taktırmak istiyorum.",k:/braket|tel|ark|çapraşık|sabit|ligatür|bant|yapıştır|apareyl/i,a:[12,30]},
  {c:"Çocuğumun dişleri öne doğru çıkık.",k:/sınıf II|overjet|çıkık|alışkanlık|parmak emme|fonksiyonel|büyüme|çene gelişim/i,a:[8,12],par:1},
  {c:"Tellerim yanağımı yaralıyor.",k:/yara|mum|tahriş|acil|kop|kırıl|ağrı/i,a:[12,25]},
  {c:"Tel tedavim bitti, pekiştirme plağı verilecekmiş.",k:/pekiştir|retainer|nüks|hareketli plak|hawley|essix/i,a:[13,30]}
 ]
};
const CASE_GEN={endo:"Kanal tedavisi kontrolüne geldim.",perio:"Dişetlerimi kontrol ettirmek istiyorum.",cer:"Cerrahi işlem için randevum vardı.",olcu:"Ölçü randevum vardı.",tam:"Protez kontrolüne geldim.",gecici:"Kron-köprü tedavim devam ediyor.",abut:"İmplant kontrolüne geldim.",pedo:"Çocuğumun diş kontrolü için geldik.",steril:"Enfeksiyon kontrol listesi bugün doldurulacak.",asistan:"Klinikte yoğun bir gün başlıyor.",restor:"Dolgu randevum vardı.",radyo:"Röntgen çekimi için yönlendirildim.",pato:"Röntgen bulgum incelenecek.",orto:"Ortodonti kontrolüne geldim."};
const CASE_GEN_AGE={tam:[58,88],abut:[35,78],pedo:[4,10]};
const PNAMES_F=new Set(["Ayşe","Zeynep","Elif","Fatma","Selin","Büşra","Derya","Melek","Nur","Ece"]);
function caseQText(x){ return [x.q,(x.o&&x.o[0])||"",x.e||""].join(" "); }
function caseTalkFor(mod,q){ const cnt=(t,k)=>(String(t||"").match(new RegExp(k.source,"gi"))||[]).length; let best=[], bs=0;
  (CASE_TALK[mod]||[]).forEach(c=>{ const n=2*cnt(q.q,c.k)+1.5*cnt(q.o&&q.o[0],c.k)+cnt(q.e,c.k); if(n>bs){ bs=n; best=[c]; } else if(n>0 && n===bs) best.push(c); });
  if(best.length) return best[Math.floor(Math.random()*best.length)];
  const role={steril:["Klinik sorumlusu","📋"],asistan:["Hekim","🧑‍⚕️"]}[mod];
  return Object.assign({c:CASE_GEN[mod]||"Kontrol randevum vardı.",a:CASE_GEN_AGE[mod],par:mod==="pedo"?1:0}, role? {by:role[0],ic:role[1]} : {}); }
function caseIcon(cs){ if(cs.by && cs.byIc) return cs.byIc; const a=cs.age||30, f=cs.g==="f"||(!cs.g && PNAMES_F.has(cs.name)); return a<13? (f?"👧":"👦") : a<18? "🧑" : a>=60? (f?"👵":"👴") : (f?"👩":"👨"); }
const PNAMES=["Ayşe","Mehmet","Zeynep","Mustafa","Elif","Ahmet","Fatma","Emre","Selin","Hasan","Büşra","Can","Derya","Yusuf","Melek","Kerem","Nur","Ali","Ece","Ömer"];
function newCase(){
  const mods=MODS.map(m=>m.id).filter(id=>SEL.has(id) && COMPLAINTS[id] && P.mcq.some(x=>x.m===id));
  if(!mods.length) return null;
  const r=Math.random, mod=mods[Math.floor(r()*mods.length)];
  let pool=P.mcq.filter(x=>x.m===mod); if(mod==="pato"){ const im=pool.filter(x=>x.img); if(im.length && r()<.6) pool=im; }
  const q=pool[Math.floor(r()*pool.length)], tk=caseTalkFor(mod,q);
  const ar=tk.a||[18,78], age=ar[0]+Math.floor(r()*(ar[1]-ar[0]+1));
  const NF=PNAMES.filter(n=>PNAMES_F.has(n)), name= tk.g==="f"? NF[Math.floor(r()*NF.length)] : PNAMES[Math.floor(r()*PNAMES.length)];
  const cs={id:Date.now()+"-"+Math.floor(r()*1e6), mod, qid:q.id, name, age, complaint:tk.c, urgent:r()<(.25+.08*facLv("ambulans"))};
  if(tk.par) cs.par=r()<.5? "annesi" : "babası"; if(tk.g) cs.g=tk.g; if(tk.by){ cs.by=tk.by; cs.byIc=tk.ic||"🧑‍⚕️"; }
  return cs;
}
function casesState(){
  const now=Date.now(); if(!S.cases) S.cases={q:[],last:0,day:"",n:0,solved:0,failed:0,streak:0};
  const C=S.cases, dk=new Date().toDateString(); if(C.day!==dk){ C.day=dk; C.n=0; }
  if(!(S.clinic.buildTier>=1)) return C;
  let spawn = C.last? Math.floor((now-C.last)/CASE_EVERY) : 1;
  while(spawn>0 && C.q.length<caseMaxQ() && C.n<caseDay()){ const cs=newCase(); if(!cs) break; C.q.push(cs); C.n++; spawn--; C.last = C.last? C.last+CASE_EVERY : now; }
  if(C.q.length>=caseMaxQ() || C.n>=caseDay() || now-C.last>CASE_EVERY*3) C.last=Math.max(C.last, now-CASE_EVERY+60000);
  return C;
}
function openCase(cs, after){
  const it=BYID[cs.qid]; if(!it){ S.cases.q=S.cases.q.filter(c=>c.id!==cs.id); save(); after&&after(); return; }
  const opts=shuffle(it.o.map((t,j)=>({t,ok:j===0})));
  const LIM = cs.vip?30:cs.urgent?20:35; let left=LIM, done=false, timer=null;
  const bar=h("i",{style:{width:"100%"}}), tw=h("div",{class:"timer"},bar), fb=h("div",{"aria-live":"polite"});
  const btns=opts.map((o,j)=>h("button",{class:"opt",onclick:()=>answer(j)}, h("span",{class:"k"},"ABCD"[j]), h("span",null,o.t)));
  const close=()=>{ clearInterval(timer); m.remove(); after&&after(); };
  function answer(j){
    if(done) return; done=true; clearInterval(timer);
    const ok=j>=0 && opts[j].ok; btns.forEach((b,k)=>{ b.disabled=true; if(opts[k].ok) b.classList.add("right"); else if(k===j) b.classList.add("wrong"); });
    if(cs.clean){ rec(it,ok); let msg; if(ok){ const d=clinicDirt(); dirtSet(Math.max(0,d-75)); S.coins+=10; S.clinic.repAdj=Math.min(25,(S.clinic.repAdj||0)+.3); msg="Genel temizlik tamam! Klinik pırıl pırıl ✨ 🪙 +10"; try{ sfx("coin"); confetti(30); }catch(e){} }
      else msg=`Temizlik yarım kaldı; tekrar dene. Doğrusu: ${it.o[0]}`;
      save(); fb.replaceChildren(h("div",{class:"fb"+(ok?"":" no")}, h("b",null,msg), it.e), h("div",{class:"next"}, h("button",{class:"btn",onclick:close},"Tamam"))); return; }
    if(cs.scan){ rec(it,ok); const F=FAC_BY[cs.scan], f=S.fac&&S.fac[cs.scan]; let msg;
      if(ok&&F&&f){ const pay=Math.round(F.scan.pay[Math.max(0,f.lv-1)]*studyMult()), amt=Math.min(pay, clinicDailyLeft()); const ev=F.scan.every[Math.max(0,f.lv-1)]*60000;
        f.last=Math.max(Date.now()-(2+f.lv)*ev, f.last||0)+ev; f.scans=(f.scans||0)+1; S.coins+=amt; resetDaily(); S.daily.clinicClaimed=(S.daily.clinicClaimed||0)+amt; S.clinic.rep=Math.max(0,Math.min(100,clinicRep()+1));
        try{ fxText(`+${amt} 🪙`); sfx("coin"); }catch(e){} msg=`Çekim tamam! ${cs.name} görüntülerini aldı. 🪙 +${amt}`+(amt<pay?" (günlük sınır doldu)":"")+" · itibar +1"; }
      else msg=`Çekim tekrarlanmalı; hasta sırada bekliyor. Doğrusu: ${it.o[0]}`;
      save(); pushBoard(); fb.replaceChildren(h("div",{class:"fb"+(ok?"":" no")}, h("b",null,msg), it.e), h("div",{class:"next"}, h("button",{class:"btn",onclick:close},"Tamam"))); return; }
    if(cs.maint){ rec(it,ok); const F=S.fac&&S.fac[cs.maint]; let msg; if(ok&&F){ F.maint=Date.now(); S.coins+=15; msg=`Bakım tamam! ${cs.title} ${FAC_MAINT_H} saat tam verimle çalışacak. 🪙 +15`; } else { msg=`Bakım başarısız; biraz sonra tekrar dene. Doğrusu: ${it.o[0]}`; }
      save(); pushBoard(); fb.replaceChildren(h("div",{class:"fb"+(ok?"":" no")}, h("b",null,msg), it.e), h("div",{class:"next"}, h("button",{class:"btn",onclick:close},"Tamam"))); return; }
    const C=S.cases; C.q=C.q.filter(c=>c.id!==cs.id); rec(it,ok);
    let coins=0, rep=0;
    if(ok){ C.solved++; C.streak++; coins=Math.round(((cs.urgent?30:18)+Math.min(20,(C.streak-1)*4)+Math.round(left/2))*DIFF_COIN[it.d||2]*(cs.vip?2:1)*(cs.urgent?(1+.2*facLv("ambulans")):1)); rep=cs.urgent?4:3; S.coins+=coins; noteClinicPayment("patient",coins); try{ fxText(`+${coins} 🪙`); }catch(e){} resetDaily(); S.daily.gameCoins=(S.daily.gameCoins||0)+coins; leagueAdd(cs.vip?60:cs.urgent?40:25); }
    else { C.failed++; C.streak=0; rep=cs.urgent?-6:-4; }
    S.clinic.rep=Math.max(0,Math.min(100,clinicRep()+rep));
    if(ok && cs.urgent){ try{ clinicActivity("acil bir hastayı başarıyla tedavi etti.","🚑"); }catch(e){} }
    const nb=checkBadges({}); save(); pushBoard();
    fb.replaceChildren(h("div",{class:"fb"+(ok?"":" no")}, h("b",null, ok? `${cs.name} memnun ayrıldı! 🪙 +${coins} · itibar +${rep} · lig +${cs.vip?60:cs.urgent?40:25}` + (C.streak>1?` · seri ×${C.streak}`:"") : (j<0?"Süre doldu. ":"")+`${cs.name} memnun kalmadı (itibar ${rep}). Doğrusu: ${it.o[0]}`), it.e),
      nb.length? h("p",{class:"newb"},"Yeni rozet: "+nb.map(b=>b.t).join(", ")) : null,
      h("div",{class:"next"}, h("button",{class:"btn",onclick:close},"Tamam")));
  }
  const m=h("div",{class:"modal case-modal",role:"dialog","aria-modal":"true","aria-label":"Hasta muayenesi"},
    h("div",{class:"box case-box"},
      h("div",{class:"case-head"}, h("span",{class:"case-av"}, cs.clean?"🧽":cs.scan?"📷":cs.maint?"🔧":cs.vip?"🧳":cs.urgent?"🚑":caseIcon(cs)), h("div",null, h("b",null, `${cs.name}${cs.age?`, ${cs.age} yaş`:""}${cs.country?` · ${cs.country}`:""}`), h("p",{class:"small muted"}, MOD[cs.mod].name, " · ", diffChip(it.d))), cs.clean? h("span",{class:"case-urgent maint"},"HİJYEN") : cs.scan? h("span",{class:"case-urgent maint"},"ÇEKİM") : cs.vip? h("span",{class:"case-urgent vip"},"VIP") : cs.maint? h("span",{class:"case-urgent maint"},"BAKIM") : cs.urgent? h("span",{class:"case-urgent"},"ACİL") : null),
      h("p",{class:"case-complaint"}, "“"+cs.complaint+"”", cs.par? h("small",{class:"case-by"}," — "+cs.par) : cs.by? h("small",{class:"case-by"}," — "+cs.by) : null), tw,
      it.img? h("div",{class:"qimg small"}, h("img",{src:it.img,alt:"Hastanın radyografı"})) : null,
      h("p",{class:"qtext case-q"}, it.q), h("div",{class:"opts"}, btns), fb));
  document.body.append(m);
  timer=setInterval(()=>{ if(done) return; left=Math.max(0,left-.25); bar.style.width=(100*left/LIM)+"%"; tw.classList.toggle("low",left<6); if(left<=0) answer(-1); },250);
}
function clinicSnap(){ const sn=clinicSnap0(); try{ const ob=socialOutbox(); if(ob.length) sn.sent=ob; }catch(e){}
  try{ const c=S.clinic, T2=c.theme&&c.theme.cur? THEMES[c.theme.cur] : null; const rc=(c.roomColors||{}).reception;
    sn.fx={th:(c.theme&&c.theme.cur)||"", fs:((c.floorStyle||{}).reception)||"parke", ac: rc || (T2? ({modern:"#5c7c8a",cocuk:"#f28c28",luks:"#8d6e63",doga:"#43a047"})[c.theme.cur] : "#26a69a")}; }catch(e){}
  return sn; }
function clinicSnap0(){ const c=S.clinic, o={}; Object.keys(c.owned||{}).forEach(k=>{ if(c.owned[k]>0) o[k]=c.owned[k]; }); const mt=(typeof idMtAll==="function")?idMtAll().filter(M=>M.tier>0).map(M=>[M.sc.iso,M.sc.hc,M.tier]):[]; return {land:c.landTier, build:c.buildTier, owned:o, rk:clinicRank().i, rep:clinicRep(), decor:(c.decor||[]).slice(0,80).map(d=>({t:d.t,x:d.x,y:d.y,id:d.id})), colors:c.roomColors||{}, layout:Array.isArray(c.layout)?c.layout:null, lv:c.lv||{}, rec:Object.keys(c.recUp||{}).filter(k=>c.recUp[k]&&REC_BY[k]), mt, ch:(S.league&&S.league.champ)||0}; }
function botSnap(b){ const r=rng(b.seed+"snap"), tier=S.league?S.league.tier:0, owned={starter:1};
  CLINIC_ITEMS.forEach(it=>{ if(r()<.25+tier*.12) owned[it.id]=Math.min(it.max,1+Math.floor(r()*it.max)); });
  const dk=Object.keys(DECOR).filter(k=>!REC_BY[k]), decor=[]; const nd=3+Math.floor(r()*10); for(let i=0;i<nd;i++){ const x=Math.floor(r()*ISO.PW), y=ISO.BY+13+Math.floor(r()*3); if(!decor.some(d=>d.x===x&&d.y===y)) decor.push({t:dk[Math.floor(r()*Math.min(dk.length,8+tier*3))],x,y,id:"b"+i}); }
  return {decor, land:Math.min(5,Math.floor(r()*6)), build:Math.min(11,3+Math.floor(r()*9)), owned, rk:Math.min(4,Math.floor(r()*(tier+2))), rep:40+Math.floor(r()*60)}; }
const LIMAN_TOUR_CASES=[
  {id:"lt_baro",name:"Hans",age:38,country:"🇩🇪 Almanya",mod:"restor",t:"Barodontalji (Dalış Sonrası Basınç Ağrısı)",
   complaint:"Mavi Liman koyunda tüplü dalış yaparken 15 metre derinlikte eski dolgulu üst azı dişimde keskin bir basınç ağrısı başladı!",
   q:"Dalış veya uçuş sırasında basınç değişimiyle ortaya çıkan bu diş ağrısının (barodontalji) en sık klinik nedeni ve hazırlığı nedir?",
   o:["Sızdıran/sekonder çürüklü restorasyon veya pulpal patoloji altındaki sıkışmış hava boşluğu; periapikal radyograf ve restoratif/endodontik tepsi hazırlanır","Deniz suyunun mineyi eritmesi; yalnızca flor vernik sürülüp gönderilir","Tükürük taşının basınçla büyümesi; diş çekim davyesi hazırlanır","Normal fizyolojik durumdur; röntgen çekmeden ağrı kesici yazılıp tekrar dalışa gönderilir"],
   e:"Barodontalji çoğunlukla kenar sızıntılı eski dolgular, sekonder çürük veya akut/kronik pulpa lezyonlarındaki mikro hava boşluklarının basınçla genleşmesinden kaynaklanır."},
  {id:"lt_lam",name:"Giulia",age:29,country:"🇮🇹 İtalya",mod:"gecici",t:"Seramik Lamina (Veneer) Desimantasyonu",
   complaint:"Kruvaziyer gemisinde akşam yemeğinde üst ön yaprak porselenim (lamina) kırılmadan bütün halinde yerinden çıktı!",
   q:"Kırılmamış cam seramik (lityum disilikat/feldspatik) laminanın yeniden yapıştırılmasında iç yüzey hazırlığı için hangi sıra doğrudur?",
   o:["Seramik iç yüzeyine hidroflorik (HF) asit + yıkama/kurutma + silan uygulanır; diş yüzeyi temizlenip fosforik asit + bonding + adeziv rezin siman kullanılır","Doğrudan çinko oksit öjenollü geçici simanla kalıcı olarak yapıştırılır","Seramik iç yüzeyine hiçbir ajan sürmeden tükürükle ıslatıp polikarboksilat siman konur","Lamina otoklavda 134 °C'de steril edilip amalgamla sabitlenir"],
   e:"Cam seramik laminaların mikromekanik ve kimyasal bağlantısı için seramik iç yüzeyi HF asitle pürüzlendirilip silanlanır ve ışıkla/dual sertleşen rezin simanla yapıştırılır."},
  {id:"lt_imp",name:"Oliver",age:54,country:"🇬🇧 İngiltere",mod:"abut",t:"Yat Turunda İmplant Üstü Vida Gevşemesi",
   complaint:"Yatla limana yanaştık; implant üstü porselen kronum hafif sallanıyor, yarın sabah yelken açmadan sabitlenebilir mi?",
   q:"Vidalı implant üstü kronda vida gevşemesi müdahalesinde teknikerin hazırlaması gereken doğru ekipman hangisidir?",
   o:["Uyumlu implant tornavida ucu (hex/torx driver), kalibreli tork anahtarı (raşet), vida kanalını korumak için teflon bant ve kompozit","Kuron sökücü çekiç, bein elevatörü ve sütür seti","Aljinat kaşığı, alçı vibratörü ve mufla","Kanal eğesi, sodyum hipoklorit ve güta-perka"],
   e:"Abutment/oklüzal vida uygun driver ve tork anahtarıyla üretici Ncm değerinde sıkılır; vida başı teflon bantla örtülüp giriş kavitesi kompozitle kapatılır."},
  {id:"lt_surf",name:"Sanne",age:22,country:"🇳🇱 Hollanda",mod:"endo",t:"Su Sporu Travması — Komplike Kuron Kırığı",
   complaint:"Sörf tahtası üst ön dişime çarptı; dişimin köşesi kırıldı ve ortasında toplu iğne başı kadar kırmızı bir nokta soğukta çok sızlıyor!",
   q:"Yeni oluşmuş küçük vital pulpa açılımı olan bu komplike kuron kırığında vital pulpa tedavisi (direkt kuafaj / parsiyel pulpotomi) için ne hazırlanır?",
   o:["Rubber-dam izolasyonu, steril serum/klorheksidin, MTA veya kalsiyum hidroksit esaslı kuafaj materyali ve adeziv kompozit restorasyon seti","Formokrezol ve gümüş amalgam","Asit jelini doğrudan açık pulpanın üzerine sıkacak şırınga","Sıcak stenç mumu ve akrilik likidi"],
   e:"Travmatik genç/vital küçük pulpa açılımlarında kanama kontrolü sonrası biyouyumlu kuafaj materyali (MTA/biyoseramik/Ca(OH)2) uygulanır; asit asla açık pulpaya sürülmez."},
  {id:"lt_prov",name:"Camille",age:46,country:"🇫🇷 Fransa",mod:"gecici",t:"Sağlık Turizmi — Geçici Köprü Simantasyonu",
   complaint:"Zirkonya köprülerim yarın teslim edilecek ama geçici dişlerim otelde çıktı; yarın daimî yapıştırma rezin simanla yapılacakmış.",
   q:"Ertesi gün rezin simanla daimî simantasyon yapılacak dişlerde geçici köprüyü yapıştırmak için hangi geçici siman tercih edilmelidir?",
   o:["Öjenolsüz (non-eugenol) geçici yapıştırma simanı","Bol öjenollü çinko oksit öjenol (ZOE) patı","Siyanoakrilat (japon yapıştırıcısı)","Alçı ve vazelin karışımı"],
   e:"Serbest öjenol rezin esaslı simanların polimerizasyonunu bozduğu için, sonrasında rezin siman kullanılacak vakalarda mutlaka öjenolsüz geçici siman seçilir."}
];
function openLimanTourCase(tc, mult, after){
  const opts=shuffle(tc.o.map((t,j)=>({t,ok:j===0}))), fb=h("div",{class:"id-fb"});
  let done=false;
  const body=h("div",{class:"mini-body"});
  const m=miniBox(`⚓ Sağlık Turizmi · ${tc.t}`, body, ()=>{ after&&after(); });
  const btns=opts.map(o=>h("button",{class:"mini-item",onclick:()=>{
    if(done) return; done=true;
    btns.forEach(b=>b.disabled=true); const right=opts.find(x=>x.ok);
    btns.forEach((b,k)=>{ if(opts[k].ok) b.classList.add("id-right"); else if(opts[k]===o) b.classList.add("id-wrong"); });
    try{ const sample=P.mcq.find(q=>q.m===tc.mod); if(sample) rec(sample,o.ok); }catch(e){}
    resetDaily(); S.daily.limanTourN=(S.daily.limanTourN||0)+1;
    let msg="";
    if(o.ok){
      const coins=Math.round(55*mult), xp=Math.round(40*mult), lg=Math.round(50*mult);
      S.coins+=coins; S.xp+=xp; S.daily.gameCoins=(S.daily.gameCoins||0)+coins;
      S.clinic.foreignN=(S.clinic.foreignN||0)+1; noteClinicPayment("patient",coins); leagueAdd(lg);
      S.clinic.rep=Math.max(0,Math.min(100,clinicRep()+4));
      try{ confetti(45); fxText(`⚓ +${coins} 🪙`,"#0284c7"); sfx("up"); liveCoins(); }catch(e){}
      msg=`✓ ${tc.name} (${tc.country}) çok memnun ayrıldı! 🪙 +${coins} · ⭐ +${xp} XP · itibar +4 · lig +${lg}`;
    } else { try{ sfx("bad"); }catch(e){} msg=`✗ Doğru protokol: ${right.t}`; }
    save(); try{ pushBoard(); }catch(e){}
    fb.replaceChildren(h("p",{class:"small "+(o.ok?"id-ok":"id-no")},msg), h("p",{class:"small muted"},tc.e),
      h("button",{class:"btn sm",onclick:()=>{ m.remove(); after&&after(); }},"Tamam"));
  }},o.t));
  body.replaceChildren(
    h("p",{class:"small muted"},`${tc.country} · ${tc.name}, ${tc.age} yaş`+(mult>1?" · 🛳️ Kruvaziyer Günü ×1,5 ödül":"")),
    h("p",{class:"case-complaint",style:{margin:"4px 0 8px"}},"“"+tc.complaint+"”"),
    h("p",{class:"mini-task"},tc.q), h("div",{class:"ev-opts"},btns), fb);
}
function guestInternQuiz(name, snap, entry, onDone){
  const own=snap&&snap.owned||{};
  const pref=(own.endo||own.apex)?"endo":(own.surgery||own.forceps)?"cer":(own.scaler||own.probe)?"perio":(own.xray||own.cbct)?"radyo":(own.tray||own.furnace||own.lab)?"olcu":"steril";
  let pool=P.mcq.filter(q=>q.m===pref && !q.img); if(pool.length<3) pool=P.mcq.filter(q=>!q.img);
  const q=pool[Math.floor(Math.random()*pool.length)];
  const opts=shuffle(q.o.map((t,j)=>({t,ok:j===0}))), fb=h("div",{class:"id-fb"});
  let done=false; const body=h("div",{class:"mini-body"});
  const m=miniBox(`🤝 Misafir Stajyer · ${name}`, body);
  const btns=opts.map(o=>h("button",{class:"mini-item",onclick:()=>{
    if(done) return; done=true;
    btns.forEach(b=>b.disabled=true); const right=opts.find(x=>x.ok);
    btns.forEach((b,k)=>{ if(opts[k].ok) b.classList.add("id-right"); else if(opts[k]===o) b.classList.add("id-wrong"); });
    try{ rec(q,o.ok); }catch(e){}
    resetDaily(); S.daily.visitHelps=S.daily.visitHelps||{};
    const vKey=String((entry&&entry.id)||name).slice(0,28);
    let msg="";
    if(o.ok){
      S.daily.visitHelps[vKey]=1;
      const coins=35, xp=25; S.coins+=coins; S.xp+=xp; S.daily.gameCoins=(S.daily.gameCoins||0)+coins; leagueAdd(15);
      let sentNote="";
      if(entry && !entry.bot && !entry.me && !DEMO){ try{ if(socialSend(entry,"consult")) sentNote=" · arkadaşına +25 🪙 destek bildirimi gönderildi"; }catch(e){} }
      try{ confetti(35); fxText(`🤝 +${coins} 🪙`,"#1c7562"); sfx("up"); liveCoins(); }catch(e){}
      msg=`✓ Konsültasyon desteğin başarılı! 🪙 +${coins} · ⭐ +${xp} XP · lig +15${sentNote}`;
    } else { try{ sfx("bad"); }catch(e){} msg=`✗ Bu sefer olmadı. Doğrusu: ${right.t}`; }
    save(); try{ pushBoard(); }catch(e){}
    fb.replaceChildren(h("p",{class:"small "+(o.ok?"id-ok":"id-no")},msg), q.e? h("p",{class:"small muted"},q.e) : null,
      h("button",{class:"btn sm",onclick:()=>{ m.remove(); onDone&&onDone(o.ok); }},"Tamam"));
  }},o.t));
  body.replaceChildren(
    h("p",{class:"small muted"},`🏥 ${name} kliniğinde stajyer konsültasyonu (${MOD[q.m]?MOD[q.m].name:"Klinik"} birimi):`),
    h("p",{class:"mini-task"},q.q), h("div",{class:"ev-opts"},btns), fb);
}
function visitClinic(name, snap, back, entry){
  CUR_TAB=null;
  const saved=S.clinic, savedSel=ISO_STATE.sel; ISO_STATE.sel=null;
  S.clinic=Object.assign({}, saved, {landTier:snap.land, buildTier:snap.build, owned:snap.owned||{}, decor:snap.decor||[], roomColors:snap.colors||{}, layout:snap.layout||null, lv:snap.lv||{}, recUp:Object.fromEntries((Array.isArray(snap.rec)?snap.rec:[]).filter(k=>REC_BY[k]).map(k=>[k,1])), _visitMt:Array.isArray(snap.mt)?snap.mt:[], _visitCh:Number(snap.ch)||0, lastCollect:Date.now()});
  let el; try{ el=renderClinicIso({readOnly:true, rk:snap.rk, visitName:name, onSelect:()=>{}}); } finally { S.clinic=saved; ISO_STATE.sel=savedSel; }
  const helpBar=h("div",{class:"visit-help"});
  const drawHelp=()=>{
    resetDaily(); const vh=S.daily.visitHelps||{}; const vKey=String((entry&&entry.id)||name).slice(0,28);
    const cnt=Object.keys(vh).length, doneHere=!!vh[vKey], full=cnt>=3;
    helpBar.replaceChildren(
      h("div",null,
        h("b",null,`🤝 Misafir Stajyer Konsültasyonu (${Math.min(3,cnt)}/3 günlük ziyaret)`),
        h("p",{class:"small muted",style:{margin:"2px 0 0"}}, doneHere? `${name} kliniğinde bugünkü konsültasyon desteğini tamamladın.` : full? "Bugünkü 3 misafir konsültasyon hakkını tamamladın; yarın yine destek verebilirsin." : `Bu kliniğin uzmanlık biriminde 1 vaka sorusu çözerek staj ödülü kazan${entry&&!entry.bot&&!DEMO?" ve arkadaşına destek gönder":""}.`)),
      doneHere? h("span",{class:"clinic-tag"},"✓ Destek verildi")
        : h("button",{class:"btn sm",disabled:full,onclick:()=>guestInternQuiz(name,snap,entry,()=>drawHelp())}, full?"Günlük hak doldu":"🤝 Konsültasyon çöz (+35 🪙)"));
  };
  drawHelp();
  screen(h("div",{class:"wrap"}, h("div",{class:"ghead"}, h("button",{class:"btn ghost",onclick:back},"← Kliniğime dön"), h("span",{class:"t"},"🏥 "+name), h("span",{class:"small muted"}, repStars(snap.rep)+" · "+(CLINIC_RANKS[snap.rk]?CLINIC_RANKS[snap.rk].t:""))), helpBar, el));
}
function competeSection(redraw){
  const C=casesState(), L=leagueState(), wk=weekKey(), lg=LEAGUES[L.tier];
  const wait = Math.max(1,Math.ceil((CASE_EVERY-(Date.now()-C.last))/60000));
  const qList = C.q.length? C.q.map(cs=>h("div",{class:"case-row"+(cs.urgent?" urgent":"")}, h("span",{class:"case-av"}, cs.maint?"🔧":cs.vip?"🧳":cs.urgent?"🚑":caseIcon(cs)), h("div",null,h("b",null,`${cs.name}${cs.age?`, ${cs.age}`:""} · ${MOD[cs.mod].name}`), h("small",null,"“"+cs.complaint+"”"+(cs.par?` — ${cs.par}`:cs.by?` — ${cs.by}`:""))), h("button",{class:"btn sm",onclick:()=>openCase(cs,redraw)},"Muayene et")))
    : [h("p",{class:"small muted"}, !(S.clinic.buildTier>=1)? "Klinik inşa edilince hastalar gelmeye başlar." : C.n>=caseDay()? "Bugünkü hasta kontenjanı doldu; yarın yeni hastalar gelecek." : `Şu an bekleyen hasta yok. Sıradaki hasta yaklaşık ${wait} dk içinde gelir.`)];
  resetDaily(); const cUsed=S.daily.consultN||0;
  const cPick=CONSULT_CASES[(new Date().getDate()+cUsed)%CONSULT_CASES.length];
  const consultRow = (S.clinic.buildTier>=1 && cUsed<2 && cPick)? h("div",{class:"case-row consult"},
    h("span",{class:"case-av"},"🌟"),
    h("div",null, h("b",null,`${cPick.name}, ${cPick.age} · 3 Adımlı Konsültasyon (${2-cUsed} hak)`), h("small",null,"“"+cPick.complaint+"”")),
    h("button",{class:"btn sm",onclick:()=>openConsultCase(Object.assign({},cPick,{steps:cPick.steps.map(s=>Object.assign({},s))}),redraw)},"Konsültasyon")) : null;
  const isLimanC = typeof brCur==="function" && brCur()==="liman";
  const cruiseOn = isLimanC && typeof brCruiseDay==="function" && brCruiseDay();
  const cruiseLeft = isLimanC && !cruiseOn ? (3-(Math.floor(Date.now()/864e5)%3)) : 0;
  const limanMax = cruiseOn? 2 : 1, limanUsed = S.daily.limanTourN||0;
  const ltPick = LIMAN_TOUR_CASES[(new Date().getDate()+limanUsed)%LIMAN_TOUR_CASES.length];
  const cruiseBar = isLimanC? h("div",{class:"liman-cruise"}, cruiseOn? "🛳️ Bugün Kruvaziyer Günü! Limana yanaşan gemiden özel sağlık turizmi vakaları geliyor (×1,5 ödül)." : `⚓ Mavi Liman Sağlık Turizmi aktif · Sıradaki Kruvaziyer Günü'ne ${cruiseLeft} gün kaldı.`) : null;
  const limanRow = (isLimanC && S.clinic.buildTier>=1 && limanUsed<limanMax && ltPick)? h("div",{class:"case-row liman-tour"},
    h("span",{class:"case-av"},"🛳️"),
    h("div",null, h("b",null,`${ltPick.name} (${ltPick.country}) · ${ltPick.t}`), h("small",null,"“"+ltPick.complaint+"”")),
    h("button",{class:"btn sm",onclick:()=>openLimanTourCase(ltPick,cruiseOn?1.5:1,redraw)},"Turist vakası")) : null;
  const casesCard=h("section",{class:"clinic-panel compete-card"}, h("h2",null,"🚑 Bekleyen hastalar"),
    h("p",{class:"small muted"},`Doğru tedavi: jeton, itibar ve lig puanı. Acil hastanın süresi kısa, ödülü büyük. Bugün ${C.n}/${caseDay()} hasta · tedavi serisi ×${C.streak||0}.`), cruiseBar, limanRow, consultRow, ...qList,
    h("div",{class:"rep-line"}, h("span",{class:"stars"},repStars()), h("span",null,` İtibar ${clinicRep()}/100 · gelir çarpanı ×${clinicRepMult().toFixed(2)}`)));
  const rows=leagueBots(wk,L.tier).map(b=>({nick:b.nick,av:b.av,pts:botPts(b),b})).concat([{nick:(S.nick||"Sen")+" (sen)",av:S.avatar||"🦷",pts:L.pts,me:true}]).sort((a,b)=>b.pts-a.pts);
  let res=null; if(L.lastResult && !L.seenResult){ const R=L.lastResult; res=h("div",{class:"newb"}, `Geçen hafta ${R.place}. oldun (${fmt(R.pts)} puan) · ödül 🪙 ${R.reward}. ${R.to>R.from?"Üst lige çıktın! 🎉":R.to<R.from?"Bir alt lige düştün.":"Ligde kaldın."}`); L.seenResult=true; save(); }
  const leagueCard=h("section",{class:"clinic-panel compete-card"}, h("h2",null,`${lg.ic} Haftalık lig: ${lg.t}`),
    h("p",{class:"small muted"},`Oyun puanının onda biri ve tedavi ettiğin hastalar lig puanı kazandırır. Hafta sonunda ilk 3 üst lige çıkar (1.: 300, 2.: 200, 3.: 150 jeton), son 3 düşer. Kalan: ${Math.max(0,Math.ceil((1-weekProgress())*7))} gün.`), res,
    h("ol",{class:"league"}, rows.map((r,i)=>h("li",{class:(r.me?"me ":"")+(i<3?"up ":"")+(i>=7&&L.tier>0?"down":"")}, h("span",{class:"rk"},String(i+1)), h("span",{class:"av"},r.av), h("span",{class:"nk"},r.nick), h("span",{class:"pt"},fmt(r.pts)), r.b? h("button",{class:"linkbtn",onclick:()=>visitClinic(r.nick, botSnap(r.b), redraw, {id:r.b.id,nick:r.nick,bot:true})},"Ziyaret et") : h("span",null," ")))));
  const cls=(NET.rows||[]).filter(r=>r.week===wk && r.id!==NET.uid).sort((a,b)=>(b.weekPts||0)-(a.weekPts||0)).slice(0,10);
  const classCard=h("section",{class:"clinic-panel compete-card"}, h("h2",null,"🏥 Sınıf klinikleri"),
    cls.length? h("ol",{class:"league"}, cls.map((r,i)=>{ const nk=String(r.nick||"Adsız").slice(0,24); return h("li",null, h("span",{class:"rk"},String(i+1)), h("span",{class:"av"},String(r.avatar||"🦷").slice(0,8)), h("span",{class:"nk"},nk, h("small",null," "+repStars(r.rep))), h("span",{class:"pt"},fmt(r.weekPts||0)), (r.snap&&r.snap.owned)? h("button",{class:"linkbtn",onclick:()=>visitClinic(nk, r.snap, redraw, {id:r.id,nick:nk,bot:false})},"Ziyaret et") : h("span",null," ")); }))
      : h("p",{class:"small muted"}, NET.db? "Bu hafta lig puanı olan sınıf arkadaşın henüz yok. Onlar oynadıkça klinikleri burada görünür ve ziyaret edebilirsin." : "Ortak sınıf tablosu bu ortamda çalışmıyor; lig tablosundaki rakip klinikleri ziyaret edebilirsin."));
  return h("div",{class:"compete-grid"}, casesCard, leagueCard, classCard);
}
function renderCompeteTeaser(){
  const C=casesState(), L=leagueState(), lg=LEAGUES[L.tier];
  const place=leagueBots(L.week,L.tier).map(botPts).filter(p=>p>L.pts).length+1;
  return h("section",{class:"panel compete-teaser"}, h("h3",null,"🏆 Klinik ligi"),
    h("p",null, `${lg.ic} ${lg.t} ligi · ${place}. sıra · ${fmt(L.pts)} puan`),
    h("p",{class:C.q.length?"alert":""}, S.clinic.buildTier>=1? (C.q.length? `🚑 ${C.q.length} hasta seni bekliyor!` : "Şu an bekleyen hasta yok.") : "Klinik kurunca hastalar gelmeye başlar."),
    h("p",{class:"stars"}, repStars()+"  itibar"),
    h("button",{class:"btn",onclick:clinic},"Kliniğe git"));
}

/* ---------- tesis bölgesi (enerji, kompresör, su arıtma, atık, otopark, ambulans, sağlık turizmi) ---------- */
const FAC=[
 {id:"enerji",t:"Güneş enerji santrali",ic:"⚡",kind:"prod",rk:0,cost:[600,1200,2400],rate:[18,30,45],bonus:[3,6,9],d:"Güneş panelleri ve rüzgâr türbini kliniğe enerji sağlar: gelire kalıcı bonus verir, fazla enerjiyi satarak jeton biriktirir."},
 {id:"kompresor",t:"Kompresör binası",ic:"🌬️",kind:"maint",rk:0,cost:[500,1000,2000],bonus:[4,8,12],q:["asistan","steril"],d:"Ünitelere temiz ve kuru basınçlı hava verir. 6 saatte bir bakım ister; bakımlıyken gelir bonusu verir."},
 {id:"su",t:"Su arıtma ünitesi",ic:"💧",kind:"maint",rk:1,cost:[500,1000,2000],bonus:[3,6,9],q:["steril"],d:"Ünit su hatlarına arıtılmış su verir, biyofilmi azaltır. Bakımlıyken gelir bonusu verir."},
 {id:"atik",t:"Tıbbi atık tesisi",ic:"♻️",kind:"prod",rk:1,cost:[700,1400,2800],rate:[14,24,36],bonus:[0,0,0],d:"Tıbbi atıkları ayrıştırıp güvenle bertaraf eder; bertaraf hizmetinden jeton kazandırır."},
 {id:"otopark",t:"Otopark",ic:"🅿️",kind:"passive",rk:0,cost:[400,900,1800],d:"Daha çok hasta gelebilir: her seviye bekleyen hasta kuyruğunu +1, günlük hasta sınırını +2 artırır."},
 {id:"ambulans",t:"Ambulans istasyonu",ic:"🚑",kind:"passive",rk:2,cost:[900,1800,3600],d:"Acil hasta oranı her seviyede +%8 artar; acil vakalar her seviyede %20 daha çok jeton verir."},
 {id:"turizm",t:"Sağlık turizmi oteli",ic:"✈️",kind:"vip",rk:2,cost:[1500,3000,6000],every:[150,105,70],d:"Yurt dışından VIP hastalar gelir. Zor bir vakayı doğru tedavi edersen iki kat jeton ve 60 lig puanı kazanırsın."}
];
const FAC_BY=Object.fromEntries(FAC.map(f=>[f.id,f])), FAC_MAINT_H=6, FAC_PROD_CAP_H=4, EXPAND_COST=1500;
/* Mavi Liman'a özgü tesisler (kıyı dolgu arazisi). Kimlikleri aynı olanlar (otopark, enerji, su, turizm, ambulans) aynı oyun kuralını kullanır. */
const FAC_LIMAN=[
 {id:"otopark",art:"iskele",t:"Yat bağlama iskelesi",ic:"⛵",kind:"passive",rk:0,cost:[1200,2400,4800],slot:[0,0],d:"Dolgu alanının önüne yüzer iskele kurulur; yatlar kliniğinin yanına yanaşır. Her seviye bekleyen hasta kuyruğunu +1, günlük hasta sınırını +2 artırır."},
 {id:"enerji",art:"ruzgar",t:"Açık deniz rüzgâr santrali",ic:"🌬️",kind:"prod",rk:0,cost:[1500,3000,6000],rate:[30,48,70],bonus:[3,6,9],slot:[1,0],d:"Denizdeki rüzgâr türbinleri kliniği besler: gelire kalıcı bonus verir, fazla elektriği satarak jeton biriktirir. Elektrik kesilince klinik çalışmayı sürdürür."},
 {id:"su",art:"desal",t:"Deniz suyu arıtma tesisi",ic:"💧",kind:"maint",rk:0,cost:[1200,2400,4800],bonus:[4,8,12],q:["steril","asistan"],slot:[2,0],d:"Deniz suyunu ters ozmozla tatlı suya çevirip ünit su hatlarına verir. 6 saatte bir bakım ister; bakımlıyken gelir bonusu verir."},
 {id:"usg",t:"Ultrasonografi (USG) birimi",ic:"🔊",kind:"scan",rk:1,cost:[2500,5000,10000],rate:[36,56,84],bonus:[2,4,6],scan:{every:[20,15,10],pay:[45,70,100]},q:["radyo","pato","cer"],slot:[0,1],d:"Tükürük bezlerini, boyun lenf düğümlerini ve yumuşak doku şişliklerini radyasyonsuz görüntüler. İçeride ultrason cihazı ve tekniker çalışır; çekim isteyen hastalar gelir. Her çekim için soruyu doğru cevapla, ücreti al. Ayrıca gelir bonusu verir. Çekim olmasa da kendiliğinden saatlik jeton biriktirir."},
 {id:"cbctm",t:"Dental tomografi (CBCT) merkezi",ic:"🖥️",kind:"scan",rk:1,cost:[4000,8000,16000],rate:[50,80,120],bonus:[3,5,8],scan:{every:[25,18,12],pay:[70,100,140]},q:["radyo","cer","abut"],slot:[1,1],d:"Konik ışınlı bilgisayarlı tomografiyle implant planlaması, gömülü diş ve kist değerlendirmesi için 3B görüntü alınır. Cihazın kolu hastanın başı çevresinde döner, tekniker kumanda odasından izler. Çekim isteyen hastaları soruyu doğru cevaplayarak kabul et. Gelir bonusu verir. Çekim olmasa da kendiliğinden saatlik jeton biriktirir."},
 {id:"mr",t:"MR merkezi",ic:"🧲",kind:"scan",rk:2,cost:[6000,12000,24000],rate:[70,110,160],bonus:[5,8,12],scan:{every:[35,25,15],pay:[110,160,220]},q:["radyo","pato"],slot:[2,1],d:"Çene eklemi (TME) diski, yumuşak doku kitleleri ve tükürük bezi hastalıkları için manyetik rezonans. Hasta masası tünele girip çıkar, tekniker cam arkasındaki kumanda odasındadır. En yüksek çekim ücretini MR verir; her çekim için soruyu doğru cevapla. Gelir bonusu verir. Çekim olmasa da kendiliğinden saatlik jeton biriktirir."},
 {id:"turizm",art:"yatkulup",t:"Yat kulübü ve sağlık oteli",ic:"🛥️",kind:"vip",rk:2,cost:[3000,6000,12000],every:[120,85,55],slot:[0,2],d:"Yatla gelen VIP yabancı hastalar burada konaklar. Zor bir vakayı doğru tedavi edersen iki kat jeton ve 60 lig puanı kazanırsın."},
 {id:"ambulans",art:"helipad",t:"Helikopter pisti ve deniz ambulansı",ic:"🚁",kind:"passive",rk:2,cost:[2000,4000,8000],slot:[1,2],d:"Adalardan ve teknelerden acil hasta taşınır: acil hasta oranı her seviyede +%8 artar, acil vakalar her seviyede %20 daha çok jeton verir."}
];
const VIP_FROM=[["Almanya","Hans"],["Hollanda","Sanne"],["İngiltere","Oliver"],["Azerbaycan","Leyla"],["Katar","Yusuf"],["Fransa","Camille"],["Rusya","Anna"],["Kanada","Liam"],["Japonya","Haruto"],["İtalya","Giulia"]];
function facS(id){ S.fac=S.fac||{}; return S.fac[id]||null; }
function facLv(id){ const f=facS(id); return f? (f.lv||0) : 0; }
function facMaintOk(id){ const f=facS(id); return !!(f && f.maint && Date.now()-f.maint < FAC_MAINT_H*3600000); }
function facIncomeBonus(){ let b=0; FAC.forEach(F=>{ const l=facLv(F.id); if(!l||!F.bonus) return; if(F.kind==="maint" && !facMaintOk(F.id)) return; b+=F.bonus[l-1]||0; }); return b; }
function facProdAmount(id){ const f=facS(id), F=FAC_BY[id]; if(!f||!F.rate||(F.kind!=="prod"&&F.kind!=="scan")) return 0; const t0=F.kind==="scan"? (f.plast||f.last||Date.now()) : (f.last||Date.now()); const hh=Math.min(FAC_PROD_CAP_H,(Date.now()-t0)/3600000); return Math.floor(F.rate[f.lv-1]*hh*studyMult()); }
function facVipReady(){ const f=facS("turizm"); return !!f && Date.now()-(f.last||0) >= FAC_BY.turizm.every[f.lv-1]*60000; }
const SCAN_WHY={
  usg:["Sol çene altımda şişlik var; doktorum tükürük bezi ultrasonu istedi.","Boynumda ele gelen bir lenf düğümü var; ultrasonla bakılacak.","Yanağımda yumuşak bir şişlik var; içi sıvı mı katı mı görülecek.","Kulak önünde (parotis bölgesi) şişlik var; ultrason istendi."],
  cbctm:["İmplant planlaması için dental tomografi istendi.","Gömülü 20 yaş dişimin sinire yakınlığına bakılacak.","Çenemde kist şüphesi var; 3B görüntü gerekiyor.","Kanal tedavisi sonrası kök kırığı şüphesi var; CBCT istendi.","Sinüs tabanına yakın implant için kemik yüksekliği ölçülecek."],
  mr:["Çene eklemimde tıklama ve ağrı var; eklem diski için MR çekilecek.","Ağzımı tam açamıyorum; çene eklemi MR'ı istendi.","Dilimin altında büyüyen bir kitle var; yumuşak doku MR'ı istendi.","Tükürük bezimde kitle şüphesi var; MR ile değerlendirilecek."]};
const SCAN_NAMES=["Ayşe","Mehmet","Elif","Can","Zeynep","Burak","Hans","Sophie","Lars","Emma","Marco","Yuki","Olga","Ahmet","Deniz","Selin"];
function facScanN(id){ const f=facS(id), F=FAC_BY[id]; if(!f||!F||F.kind!=="scan") return 0; const ev=F.scan.every[Math.max(0,f.lv-1)]*60000; return Math.max(0,Math.min(2+f.lv, Math.floor((Date.now()-(f.last||Date.now()))/ev))); }
function facState(id){ const f=facS(id), F=FAC_BY[id]; if(!f) return {built:false};
  if(F.kind==="scan"){ const n=facScanN(id), a=facProdAmount(id); return {built:true, ready:n>0?"scan":(a>=5?"coin":null), n, amount:a}; }
  if(F.kind==="prod"){ const a=facProdAmount(id); return {built:true, ready:a>=5?"coin":null, amount:a}; }
  if(F.kind==="maint") return {built:true, ready:facMaintOk(id)?null:"maint"};
  if(F.kind==="vip") return {built:true, ready:facVipReady()?"vip":null};
  return {built:true, ready:null}; }
function caseMaxQ(){ return 3+facLv("otopark"); }
function caseDay(){ return 12+2*facLv("otopark"); }
function facNeedRk(F,lv){ return Math.min(CLINIC_RANKS.length-1, F.rk+Math.max(0,lv-1)); }
function facStatusText(id){ const F=FAC_BY[id], st=facState(id), l=facLv(id); if(!st.built) return "Henüz kurulmadı";
  if(F.kind==="prod") return st.amount>0? `Biriken: 🪙 ${fmt(st.amount)} (en fazla ${FAC_PROD_CAP_H} saat)` : "Üretim sürüyor…";
  if(F.kind==="maint") return facMaintOk(id)? `Bakımlı ✓ · gelir +%${F.bonus[l-1]} · ${Math.ceil((FAC_MAINT_H*3600000-(Date.now()-facS(id).maint))/3600000)} sa kaldı` : "🔧 Bakım gerekli (bonus kapalı)";
  if(F.kind==="scan"){ const n=facScanN(id), ev=F.scan.every[l-1]; const a=facProdAmount(id), bir=a>0?` · biriken 🪙 ${fmt(a)}`:""; if(n>0) return `📷 ${n} hasta çekim bekliyor · çekim başı 🪙 ${F.scan.pay[l-1]}${bir} · gelir +%${F.bonus[l-1]}`;
    return `Sıradaki çekim hastası: ~${Math.max(1,Math.ceil((ev*60000-(Date.now()-(facS(id).last||0)))/60000))} dk${bir} · gelir +%${F.bonus[l-1]}`; }
  if(F.kind==="vip") return facVipReady()? "✈️ VIP hasta kapıda!" : `Sıradaki VIP hasta: ~${Math.max(1,Math.ceil((F.every[l-1]*60000-(Date.now()-(facS(id).last||0)))/60000))} dk`;
  if(id==="otopark") return `Kuyruk ${caseMaxQ()} hasta · günlük ${caseDay()} hasta`;
  if(id==="ambulans") return `Acil oranı %${Math.round((.25+.08*l)*100)} · acil ödülü +%${20*l}`;
  return ""; }
function facThumb(id,lv){ const pts=[isoP(0,0,0),isoP(5,0,0),isoP(5,4,0),isoP(0,4,0),isoP(0,0,4.6),isoP(5,0,4.6)]; const xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]);
  return sv("svg",{viewBox:[Math.min(...xs)-6,Math.min(...ys)-6,Math.max(...xs)-Math.min(...xs)+12,Math.max(...ys)-Math.min(...ys)+12].map(v=>v.toFixed(1)).join(" "),class:"fac-thumb",role:"img","aria-label":FAC_BY[id].t}, isoQuad(0,0,5,4,0,"#c8e6c9",{stroke:"#a5d6a7"}), drawFacility(id,0,0,Math.max(1,lv),true)); }
function facilityAction(id, after, force){
  const F=FAC_BY[id], f=facS(id), st=Object.assign({},facState(id)); if(!st.built) return facilityModal(id,after); if(force==="coin") st.ready=st.amount>=5?"coin":null;
  if(st.ready==="coin"){ const amt=Math.min(st.amount, clinicDailyLeft()); if(amt<=0){ toast("Bugünkü klinik tahsilat tavanı doldu; ders oyunları tavanı artırır."); return; }
    S.coins+=amt; resetDaily(); S.daily.clinicClaimed=(S.daily.clinicClaimed||0)+amt; if(F.kind==="scan") f.plast=Date.now(); else f.last=Date.now(); fxText(`+${fmt(amt)} 🪙`); sfx("coin"); save(); pushBoard(); toast(`${F.ic} ${F.t}: +${fmt(amt)} jeton`); after&&after(); return; }
  if(st.ready==="maint"){ const pool=P.mcq.filter(x=>F.q.includes(x.m)); const q=pool[Math.floor(Math.random()*pool.length)]; if(!q) return;
    openCase({id:"m"+Date.now(), mod:q.m, qid:q.id, name:"Teknik servis", complaint:`${F.t} bakım zamanı! Bakımı tamamlamak için soruyu doğru cevapla.`, maint:id, title:F.t}, after); return; }
  if(st.ready==="scan"){ let pool=P.mcq.filter(x=>x.m==="radyo"); if(pool.length<4 || Math.random()<.35) pool=P.mcq.filter(x=>F.q.includes(x.m)); const wi=pool.filter(x=>x.img); if(wi.length>=4 && Math.random()<.6) pool=wi; const q=pool[Math.floor(Math.random()*pool.length)]; if(!q) return;
    const why=SCAN_WHY[id]||["Görüntüleme istendi."], nm=SCAN_NAMES[Math.floor(Math.random()*SCAN_NAMES.length)];
    openCase({id:"s"+Date.now(), mod:q.m, qid:q.id, name:nm, age:18+Math.floor(Math.random()*60), complaint:why[Math.floor(Math.random()*why.length)]+" Çekimi yapmak için soruyu doğru cevapla.", scan:id, title:F.t}, after); return; }
  if(st.ready==="vip"){ let pool=P.mcq.filter(x=>x.d===3 && SEL.has(x.m)); if(pool.length<5) pool=P.mcq.filter(x=>x.d>=2); const q=pool[Math.floor(Math.random()*pool.length)];
    const [country,nm]=VIP_FROM[Math.floor(Math.random()*VIP_FROM.length)]; f.last=Date.now(); save();
    openCase({id:"v"+Date.now(), mod:q.m, qid:q.id, name:nm, age:25+Math.floor(Math.random()*45), country, vip:true, complaint:`${country}’dan ${({endo:"kanal tedavisi",perio:"diş taşı temizliği ve dişeti tedavisi",cer:"diş çekimi",abut:"implant tedavisi",olcu:"yeni kron",tam:"protez",gecici:"kron",pedo:"çocuğumun diş tedavisi",restor:"estetik dolgu",orto:"ortodontik tedavi",pato:"çene radyografisi değerlendirmesi",radyo:"çene radyografisi değerlendirmesi",steril:"kapsamlı kontrol",asistan:"kapsamlı kontrol"})[q.m]||"diş tedavisi"} için kliniğini seçtim.`}, after); return; }
  facilityModal(id,after);
}
function facilityModal(id, after){
  const F=FAC_BY[id], l=facLv(id), next=l+1, max=next>3, cost=max?0:F.cost[next-1], needRk=facNeedRk(F,next), rkOk=clinicRank().i>=needRk;
  const close=()=>m.remove();
  const doBuild=()=>{ if(!S.facExp){ toast("Önce arazi genişletmesini satın al."); return; } if(!rkOk){ toast(`Klinik prestiji gerekli: ${CLINIC_RANKS[needRk].t}`); return; } if(!clinicSpend(cost)){ toast(`${fmt(cost)} jeton gerekli.`); return; }
    S.fac=S.fac||{}; if(!S.fac[id]) S.fac[id]={lv:0,last:Date.now(),maint:0}; S.fac[id].lv=next; if(F.kind==="vip" && next===1) S.fac[id].last=Date.now()-F.every[0]*60000+10*60000; if(F.kind==="maint" && next===1) S.fac[id].maint=Date.now(); if(F.kind==="scan" && next===1){ S.fac[id].last=Date.now()-F.scan.every[0]*60000; S.fac[id].plast=Date.now(); }
    S.clinic.invested=(S.clinic.invested||0)+cost; const nb=checkBadges({}); save(); pushBoard(); toast(`${F.ic} ${F.t} ${next===1?"kuruldu":"seviye "+next+" oldu"}!`+(nb.length?` · Yeni rozet: ${nb.map(b=>b.t).join(", ")}`:"")); close(); after&&after(); };
  const st=facState(id);
  const m=h("div",{class:"modal",role:"dialog","aria-modal":"true",onclick:e=>{ if(e.target===m) close(); }}, h("div",{class:"box decor-box fac-box"},
    h("div",{class:"decor-mhead"}, h("h3",null,`${F.ic} ${F.t}`+(l?` · Sv ${l}`:"")), h("button",{class:"btn sm ghost",onclick:close},"Kapat")),
    facThumb(id,max?3:Math.max(1,next)), h("p",null,F.d), h("p",{class:"small muted"}, l? facStatusText(id) : "Bu parsele kurulabilir."),
    F.bonus? h("p",{class:"small"}, "Gelir bonusu: "+F.bonus.map((b,i)=>`Sv${i+1}: +%${b}`).join(" · ")) : null,
    F.rate? h("p",{class:"small"}, "Üretim: "+F.rate.map((r,i)=>`Sv${i+1}: ${r} jeton/saat`).join(" · ")) : null,
    F.scan? h("p",{class:"small"}, "Çekim: "+F.scan.pay.map((r,i)=>`Sv${i+1}: 🪙 ${r} · ${F.scan.every[i]} dk'da bir hasta`).join(" · ")) : null,
    h("div",{class:"row",style:{gap:"8px",flexWrap:"wrap",marginTop:"8px"}},
      (F.kind==="scan" && st.ready==="scan" && st.amount>=5)? h("button",{class:"btn ghost",onclick:()=>{ close(); facilityAction(id,after,"coin"); }},`🪙 ${fmt(st.amount)} topla`) : null,
      st.ready? h("button",{class:"btn",onclick:()=>{ close(); facilityAction(id,after); }}, st.ready==="coin"?`🪙 ${fmt(st.amount)} topla`:st.ready==="maint"?"🔧 Bakım yap":st.ready==="scan"?`📷 Çekime başla (${st.n})`:"✈️ VIP hastayı kabul et") : null,
      max? h("span",{class:"lv-chip lv5"},"En üst seviye ✨") : h("button",{class:"btn"+(rkOk?"":" ghost"),onclick:doBuild}, rkOk? `${l?"⬆ Seviye "+next:"🏗 Kur"} · 🪙 ${fmt(cost)}` : `🔒 ${CLINIC_RANKS[needRk].t}`))));
  document.body.append(m);
}
function facCityInfo(){ let id="ana"; try{ id=brCur(); }catch(e){}
  if(id==="liman") return {cost:6000, t:"🌊 Kıyı dolgu arazisi", sign:"🌊 Dolgu arazisi", sec:"⚓ Liman tesisleri", tool:"Liman tesislerine git",
    d:"Kliniğinin doğusundaki sığ denizi taş dolguyla kazan: denizin üstünde yeni bir kıyı alanı açılır ve 8 liman tesisi kurabilirsin (yat iskelesi, açık deniz rüzgâr santrali, deniz suyu arıtma, ultrason, dental tomografi, MR merkezi, yat kulübü oteli, helikopter pisti).",
    pre:"Sığ denizi doldur, kıyı alanı kazan: yat iskelesi, rüzgâr santrali, deniz suyu arıtma, ultrason (USG), dental tomografi (CBCT) ve MR merkezi, yat kulübü oteli ve helikopter pisti kur. Görüntüleme merkezleri kendiliğinden jeton biriktirir; ayrıca tekniker gelen hastaların çekimini yapar, her çekimden ücret alırsın."};
  return {cost:EXPAND_COST, t:"🗺 Arazi genişletme", sign:"🗺 Genişleme arazisi", sec:"🏭 Tesis bölgesi", tool:"Tesis bölgesine git",
    d:"Kliniğinin doğusundaki boş araziyi satın al: haritan genişler ve 7 tesis kurabileceğin bir tesis bölgesi açılır (enerji santrali, kompresör, su arıtma, tıbbi atık, otopark, ambulans istasyonu, sağlık turizmi oteli).",
    pre:"Arazini genişlet: enerji santrali, kompresör binası, su arıtma, tıbbi atık tesisi, otopark, ambulans istasyonu ve sağlık turizmi oteli kur. Tesisler gelirini artırır, bakım ve VIP hasta görevleri getirir."}; }
function expandModal(after){
  const ok=(S.clinic.buildTier||0)>=3; const close=()=>m.remove(); const FCI=facCityInfo(), EXPAND_COST=FCI.cost;
  const m=h("div",{class:"modal",role:"dialog","aria-modal":"true",onclick:e=>{ if(e.target===m) close(); }}, h("div",{class:"box"},
    h("h3",null,FCI.t), h("p",null,FCI.d),
    h("p",{class:"small muted"}, ok? `Bedel: 🪙 ${fmt(EXPAND_COST)}` : "Önce inşaatta 3. aşamaya (duvar · çatı) ulaşmalısın."),
    h("div",{class:"row",style:{justifyContent:"flex-end",gap:"8px"}}, h("button",{class:"btn ghost",onclick:close},"Vazgeç"),
      h("button",{class:"btn",disabled:!ok,onclick:()=>{ if(!clinicSpend(EXPAND_COST)){ toast(`${fmt(EXPAND_COST)} jeton gerekli.`); return; } S.facExp=true; S.clinic.invested=(S.clinic.invested||0)+EXPAND_COST; save(); pushBoard(); toast(FCI.cost===EXPAND_COST&&brCur()==="liman"? "Dolgu tamam! Haritadaki 🏭 düğmesiyle liman tesislerine git." : "Arazi genişletildi! Haritadaki 🏭 düğmesiyle tesis bölgesine git."); close(); after&&after(); }},`Satın al · 🪙 ${fmt(EXPAND_COST)}`))));
  document.body.append(m);
}
function facilitySection(redraw){
  if(!(S.clinic.landTier>=0) || !(S.clinic.buildTier>=1)) return null; const FCI=facCityInfo();
  if(!S.facExp) return h("section",{class:"clinic-panel fac-sec"}, h("h2",null,FCI.sec), h("p",{class:"small muted"},FCI.pre),
    h("button",{class:"btn",onclick:()=>expandModal(redraw)},`${FCI.t} · 🪙 ${fmt(FCI.cost)}`));
  const bonus=facIncomeBonus();
  return h("section",{class:"clinic-panel fac-sec"}, h("h2",null,FCI.sec), h("p",{class:"small muted"},`Tesislerden gelen gelir bonusu: +%${bonus}. Hazır olan tesislerin üstünde haritada balon çıkar; dokunarak topla, bakım yap, çekim yap ya da VIP hastayı kabul et.`),
    h("div",{class:"fac-grid"}, FAC.map(F=>{ const l=facLv(F.id), st=facState(F.id);
      return h("div",{class:"fac-card"+(st.ready?" ready":"")+(l?"":" empty")}, facThumb(F.id,Math.max(1,l)), h("b",null,`${F.ic} ${F.t}`+(l?` · Sv${l}`:"")), h("small",null, l? facStatusText(F.id) : "Kurulmadı"),
        h("div",{class:"row",style:{gap:"6px",flexWrap:"wrap"}}, (F.kind==="scan" && st.ready==="scan" && st.amount>=5)? h("button",{class:"btn sm",onclick:()=>facilityAction(F.id,redraw,"coin")},`🪙 ${fmt(st.amount)}`) : null, st.ready? h("button",{class:"btn sm",onclick:()=>facilityAction(F.id,redraw)}, st.ready==="coin"?`🪙 ${fmt(st.amount)} topla`:st.ready==="maint"?"🔧 Bakım yap":st.ready==="scan"?`📷 Çekim (${st.n})`:"✈️ VIP hasta") : null,
          h("button",{class:"btn sm ghost",onclick:()=>facilityModal(F.id,redraw)}, l? (l>=3?"Ayrıntı":"⬆ Geliştir") : "🏗 Kur"))); })));
}

/* ---------- clinic management ---------- */
function clinic(){
  try{ return clinicMain.apply(this,arguments); }
  catch(e){ console.warn("Klinik açılamadı",e); try{ localStorage.setItem("tepsi.lastErr",String(e&&e.stack||e).slice(0,600)); }catch(e2){}
    if(ISO_STATE.mode3d!==false){ ISO_STATE.mode3d=false; try{ return clinicMain.apply(this,arguments); }catch(e3){ e=e3; } }
    CUR_TAB=null;
    screen(h("div",{class:"wrap narrow"},h("section",{class:"panel"},h("h2",null,"Klinik açılamadı"),
      h("p",null,"Kliniğin yüklenirken bir sorun oluştu. Aşağıdaki düğme klinik kaydını onarır; jetonların, XP’n ve soruların silinmez."),
      h("p",{class:"small muted"},"Hata: "+String(e&&e.message||e).slice(0,160)),
      h("button",{class:"btn",onclick:()=>{ clinicRepair(); clinic(); }},"Kliniği onar ve aç"),
      h("button",{class:"btn ghost",onclick:home},"Ana sayfa")))); }
}
function clinicRepair(){ const c=S.clinic&&typeof S.clinic==="object"? S.clinic : {}; const f=freshClinic();
  const keep={landTier:Number.isFinite(+c.landTier)?+c.landTier:-1, buildTier:Number.isFinite(+c.buildTier)?+c.buildTier:0, owned:Object.assign({},c.owned||{}), invested:+c.invested||0, landInvested:+c.landInvested||0, totalClaimed:+c.totalClaimed||0, skill:Object.assign(f.skill,c.skill||{}), staff:Array.isArray(c.staff)?c.staff:[], mgr:c.mgr&&typeof c.mgr==="object"?c.mgr:{}, up:c.up&&typeof c.up==="object"?c.up:{}, res:c.res&&typeof c.res==="object"?c.res:{}};
  S.clinic=Object.assign(f,keep); save(); toast("Klinik kaydı onarıldı."); }
function clinicMain(){
  CUR_TAB="clinic";
  const wrap=h("div",{class:"wrap clinic-shell"});
  function draw(){
    resetDaily();
    const rank=clinicRank(), next=rank.next;
    const net=clinicNetPerHour(), pending=clinicPending();
    const landTier=Number(S.clinic.landTier), buildTier=Number(S.clinic.buildTier)||0;
    const hasLand=landTier>=0, hasBuilding=buildTier>=1;
    const ownedCount=clinicAssetCount();
    const assetCount=ownedCount+(hasLand?1:0)+(hasBuilding?1:0);
    const xpNeed=next?Math.max(0,next.xp-S.xp):0;
    const spendNeed=next?Math.max(0,next.spent-S.clinic.invested):0;
    const currentRank=CLINIC_RANKS[rank.i];
    const spendSpan=next?Math.max(1,next.spent-currentRank.spent):1;
    const xpSpan=next?Math.max(1,next.xp-currentRank.xp):1;
    const xpPct=next?Math.min(100,100*(S.xp-currentRank.xp)/xpSpan):100;
    const spendPct=next?Math.min(100,100*(S.clinic.invested-currentRank.spent)/spendSpan):100;
    const scene=clinicScene();

    const installed=CLINIC_ITEMS.filter(it=>(S.clinic.owned[it.id]||0)>0).map(it=>{
      const count=S.clinic.owned[it.id]||0;
      const art=clinicItemArt(it,count);
      return h("div",{class:"clinic-room"},productVisual(it,"clinic-room-art"),h("b",null,it.t),h("small",null,`${count} adet · net +${fmt((it.gross-it.upkeep)*count)}/saat baz gelir`));
    });
    const showcase=CLINIC_ITEMS.filter(it=>(S.clinic.owned[it.id]||0)>0).slice(0,4).map(it=>{
      const count=S.clinic.owned[it.id]||0;
      return h("div",{class:"clinic-visual-item"},productVisual(it,"clinic-mini-art"),h("div",null,h("b",null,it.t),h("small",null,`${count} adet kurulu`)));
    });

    const isLiman = typeof brCur==="function" && brCur()==="liman";
    const LIMAN_LANDS = [
      {t:"Sahil koyu parseli",d:"İskeleye cepheli sakin kıyı parseli; yatlarla gelen ilk yabancı hastalar için ideal başlangıç.",road:"Kıyı sokak"},
      {t:"Marina kordonu parseli",d:"Yat limanı yürüyüş kordonunda, görünürlüğü yüksek köşe sahil parseli.",road:"Marina kordonu"},
      {t:"Palmiyeli sahil bulvarı",d:"Geniş sahil kaldırımlı, deniz manzaralı ve ana kordona cepheli prestijli konum.",road:"Sahil bulvarı"},
      {t:"Denizcilik kampüsü yanı",d:"Denizcilik fakültesi ve yat kulübü çevresinde, eğitim kliniğine uygun kıyı parseli.",road:"Liman yolu"},
      {t:"Kruvaziyer limanı bölgesi",d:"Kruvaziyer iskelesi ve sağlık turizmi otellerinin bulunduğu büyük sahil parseli.",road:"Kruvaziyer aksı"},
      {t:"Mavi Liman prestij burnu",d:"Özel yat yanaşma alanı ve helikopter bağlantısına sahip en üst düzey yarımada parseli.",road:"Prestij burnu"}
    ];
    const ACTIVE_LANDS=isLiman? CLINIC_LANDS.map((b,i)=>LIMAN_LANDS[i]?Object.assign({},b,LIMAN_LANDS[i]):b) : CLINIC_LANDS;
    const landCards=ACTIVE_LANDS.map((land,i)=>{
      const currentPrice=hasLand?ACTIVE_LANDS[Math.min(landTier,ACTIVE_LANDS.length-1)].price:0;
      const cost=hasLand?Math.max(0,land.price-currentPrice):land.price;
      const active=landTier===i;
      const owned=landTier>i;
      const locked=S.xp<land.xp;
      const affordable=S.coins+pending>=cost;
      const canBuy=!active&&!owned&&!locked&&affordable;
      const label=active?"✓ Seçili arsa":owned?"Önceki arsa":locked?`${fmt(land.xp)} XP gerekli`:canBuy?`🪙 ${fmt(cost)} · Satın al`:`🪙 ${fmt(cost)} · Eksik ${fmt(cost-S.coins-pending)}`;
      return h("article",{class:"clinic-step"+(active?" current":"")},
        h("img",{src:CLINIC_ART[land.art],alt:land.t}),
        h("b",null,land.t),h("p",null,land.d),
        h("span",{class:"small muted"},`${fmt(land.area)} m² · ${land.floors} kata kadar · ${land.road}`),
        h("span",{class:"small muted"},`Konum çarpanı · x${land.rate.toLocaleString("tr-TR")}`),
        h("span",{class:"price"},hasLand&&landTier<i?`Yükseltme farkı: ${fmt(cost)} jeton`:`Arsa bedeli: ${fmt(land.price)} jeton`),
        h("button",{class:"btn sm"+(active||owned?" ghost":""),disabled:!canBuy,onclick:()=>{
          if(S.xp<land.xp){toast(`Bu arsa için ${fmt(land.xp-S.xp)} XP daha gerekli.`);return;}
          const oldTier=Number(S.clinic.landTier);
          const oldPrice=oldTier>=0?CLINIC_LANDS[Math.min(oldTier,CLINIC_LANDS.length-1)].price:0;
          const due=land.price-oldPrice;
          if(!clinicSpend(due)){toast(`${fmt(Math.max(0,due-S.coins))} jeton daha gerekli.`);return;}
          S.clinic.landTier=i;S.clinic.landInvested=land.price;S.clinic.invested+=due;
          clinicActivity(`${land.t} arsasını satın aldı.`,"🏞️");
          save();pushBoard();toast(`${land.t} satın alındı.`);draw();
        }},label));
    });

    const nextBuild=CLINIC_BUILDS[buildTier]||null;
    const buildProgress=h("div",{class:"clinic-build-progress"},CLINIC_BUILDS.map((phase,i)=>
      h("div",{class:"clinic-build-phase "+(i<buildTier?"done":i===buildTier?"active":"locked")},
        h("span",{class:"phase-index"},i<buildTier?"✓":String(i+1)),
        h("div",null,h("b",null,phase.phase||phase.t),h("small",null,i<buildTier?"Tamamlandı":i===buildTier?"Sıradaki iş":"Henüz sıra gelmedi")))));
    let buildCard;
    if(!hasLand){
      buildCard=h("article",{class:"clinic-step"},h("img",{src:CLINIC_ART.building1,alt:"Klinik inşaatı"}),h("b",null,"Temel klinik inşaatı"),h("p",null,"İnşaata başlamadan önce bir arsa satın almalısın."),h("span",{class:"price"},"Maliyet: 1.250 jeton"),h("button",{class:"btn sm",disabled:true},"Önce arsa satın al"));
    }else if(!nextBuild){
      buildCard=h("article",{class:"clinic-step current"},h("img",{src:CLINIC_ART.building3,alt:"Tamamlanmış klinik"}),h("b",null,"İnşaat tamamlandı"),h("p",null,"En üst klinik yapı seviyesine ulaştın. Bundan sonra ekipmanlarını geliştirebilirsin."),h("span",{class:"price"},"Maksimum yapı seviyesi"),h("button",{class:"btn sm ghost",disabled:true},"Tamamlandı"));
    }else{
      const canBuild=S.xp>=nextBuild.xp&&S.coins+pending>=nextBuild.price;
      const buildLabel=S.xp<nextBuild.xp?`${fmt(nextBuild.xp)} XP gerekli`:canBuild?`🪙 ${fmt(nextBuild.price)} · İnşa et`:`🪙 ${fmt(nextBuild.price)} · Eksik ${fmt(nextBuild.price-S.coins-pending)}`;
      buildCard=h("article",{class:"clinic-step"},
        h("img",{src:CLINIC_ART[nextBuild.art],alt:nextBuild.t}),
        h("b",null,`Aşama ${buildTier+1} · ${nextBuild.t}`),h("p",null,nextBuild.d),
        h("span",{class:"small muted"},`Gereken eğitim: ${fmt(nextBuild.xp)} XP · Gelir çarpanı x${nextBuild.rate.toLocaleString("tr-TR")}`),
        h("span",{class:"price"},`İnşaat bedeli: ${fmt(nextBuild.price)} jeton`),
        h("button",{class:"btn sm",disabled:!canBuild,onclick:()=>{
          if(!hasLand){toast("Önce arsa satın almalısın.");return;}
          if(S.xp<nextBuild.xp){toast(`İnşaat için ${fmt(nextBuild.xp-S.xp)} XP daha gerekli.`);return;}
          if(!clinicSpend(nextBuild.price)){toast(`${fmt(Math.max(0,nextBuild.price-S.coins))} jeton daha gerekli.`);return;}
          S.clinic.buildTier++;
          S.clinic.invested+=nextBuild.price;
          clinicActivity(`${nextBuild.t} inşaat aşamasını tamamladı.`,"🏗️");
          if(S.clinic.buildTier===1) S.clinic.owned.starter=1;
          save();pushBoard();toast(`${nextBuild.t} tamamlandı!`);draw();
        }},buildLabel));
    }

    const ownedCards=installed.length?installed:[h("p",{class:"empty"},hasBuilding?"Henüz ek ekipman yok.":"Klinik inşaatı tamamlanınca ekipmanların burada görünecek.")];
    function itemState(it){
      const count=S.clinic.owned[it.id]||0;
      const xpLocked=S.xp<it.xp; const skill=S.clinic.skill[it.skill]||0; const skillLocked=!!it.skill&&skill<it.need;
      const skillInfo=it.skill?CLINIC_SKILLS.find(sk=>sk.id===it.skill):null;
      const full=count>=it.max; const available=S.coins+pending;
      const canBuy=hasBuilding&&!xpLocked&&!skillLocked&&!full&&available>=it.price;
      const text=!hasBuilding?"Önce kliniği kur":full?"Kapasite dolu":skillLocked?`${fmt(skill)} / ${fmt(it.need)} ${skillInfo.t} puanı`:xpLocked?`${fmt(it.xp)} XP gerekli`:canBuy?`🪙 ${fmt(it.price)} · Satın al`:`🪙 ${fmt(it.price)} · Eksik ${fmt(it.price-available)}`;
      return {canBuy,text};
    }
    function buyItem(it){
      const skillInfo=it.skill?CLINIC_SKILLS.find(sk=>sk.id===it.skill):null;
          if(!hasBuilding){toast("Önce arsa alıp klinik inşaatını tamamlamalısın.");return;}
          if(it.skill && (S.clinic.skill[it.skill]||0)<it.need){toast(`${skillInfo.t} alanında ${fmt(it.need-(S.clinic.skill[it.skill]||0))} puan daha kazanmalısın.`);return;}
          if(S.xp<it.xp){toast(`Bu ekipman için ${fmt(it.xp-S.xp)} XP daha gerekli.`);return;}
          if((S.clinic.owned[it.id]||0)>=it.max){toast("Bu ekipmanın kapasitesi dolu.");return;}
          if(!clinicSpend(it.price)){toast(`${fmt(Math.max(0,it.price-S.coins))} jeton daha gerekli.`);return;}
          S.clinic.owned[it.id]=(S.clinic.owned[it.id]||0)+1;
          S.clinic.invested+=it.price;
          clinicActivity(`${it.t} satın aldı ve kliniğine ekledi.`,it.ic||"🦷");
          if(!S.badges.shop){S.badges.shop=Date.now();toast("Yeni rozet: İlk alışveriş");}else toast(`${it.t} kliniğe eklendi.`);
          save();pushBoard();draw();
    }
    /* ---- dekorasyon: araç çubuğu, mağaza, yerleştirme ---- */
    S.clinic.decor=S.clinic.decor||[]; S.clinic.decorInv=S.clinic.decorInv||{}; S.clinic.roomColors=S.clinic.roomColors||{};
    const modal=(title,body)=>{ const close=()=>m.remove(); const m=h("div",{class:"modal",role:"dialog","aria-modal":"true",onclick:e=>{ if(e.target===m) close(); }}, h("div",{class:"box decor-box"}, h("div",{class:"decor-mhead"}, h("h3",null,title), h("button",{class:"btn sm ghost",onclick:close},"Kapat")), body(close))); document.body.append(m); return close; };
    function decorShop(){
      const rk=clinicRank().i;
      modal("🛒 Dekor mağazası", close=>{ const grid=h("div",{class:"decor-grid"});
        const fill=()=>{ grid.replaceChildren(...Object.entries(DECOR).filter(([k])=>!REC_BY[k]).map(([k,T])=>{ const locked=rk<T.rk, n=S.clinic.decorInv[k]||0, placed=S.clinic.decor.filter(d=>d.t===k).length;
          return h("div",{class:"decor-card"+(locked?" locked":"")}, decorThumb(k), h("b",null,T.t), h("small",null,`🌸 +${T.a} ambiyans · depoda ${n} · yerde ${placed}`),
            locked? h("small",{class:"lock"},`🔒 ${CLINIC_RANKS[T.rk].t} prestijinde açılır`) :
            h("div",{class:"row"}, h("button",{class:"btn sm",disabled:S.coins<T.p,onclick:()=>{ S.coins-=T.p; S.clinic.decorInv[k]=n+1; save(); toast(`${T.t} depoya eklendi.`); fill(); }},`🪙 ${fmt(T.p)} · Al`),
              h("button",{class:"btn sm ghost",disabled:S.coins<T.p,onclick:()=>{ S.coins-=T.p; S.clinic.decorInv[k]=n+1; ISO_STATE.editOn=true; ISO_STATE.hand={t:k}; save(); close(); draw(); toast("Yerleştirmek için haritada bir kutucuğa dokun."); }},"Al ve yerleştir"))); })); };
        const recNote=h("div",{class:"rec-note"}, h("span",null,"🛋 TV, akvaryum, su sebili, dergilik, kahve köşesi ve çocuk oyun eşyaları artık ", h("b",null,"Kabul ve bekleme"), " odasının donanımı; haritaya ayrıca konmaz."),
          h("button",{class:"btn sm",onclick:()=>{ close(); ISO_STATE.editOn=false; ISO_STATE.hand=null; ISO_STATE.sel="reception"; if(IS_M()){ ISO_STATE.msheet="oda"; ISO_STATE.mseg=Object.assign(ISO_STATE.mseg||{},{g_yapi:"oda"}); } draw(); }},"Bekleme salonuna git"));
        fill(); return h("div",null, h("p",{class:"small muted"},`Cüzdan: 🪙 ${fmt(S.coins)} · Dekorlar ambiyansı artırır; ambiyans klinik gelirine %10’a kadar ekler.`), recNote, grid); });
    }
    function decorMenu(d){ const T=DECOR[d.t];
      modal(T.t, close=>h("div",{class:"row",style:{gap:"8px",flexWrap:"wrap"}},
        h("button",{class:"btn",onclick:()=>{ ISO_STATE.hand={move:d.id,t:d.t}; close(); draw(); toast("Yeni yerine dokun."); }},"↔ Taşı"),
        h("button",{class:"btn ghost",onclick:()=>{ S.clinic.decor=S.clinic.decor.filter(z=>z.id!==d.id); S.clinic.decorInv[d.t]=(S.clinic.decorInv[d.t]||0)+1; save(); pushBoard(); close(); draw(); }},"📦 Depoya kaldır"))); }
    function roomColorMenu(r){
      modal(`🎨 ${r.t}: zemin rengi`, close=>h("div",null, h("p",{class:"small muted"},"Renk değiştirmek 50 jeton."), h("div",{class:"swatches"}, ROOM_COLORS.map(([n,hex])=>h("button",{class:"swatch-btn"+((S.clinic.roomColors[r.id]||r.floor)===hex?" on":""),style:{background:hex},title:n,onclick:()=>{ if(S.coins<50){ toast("50 jeton gerekli."); return; } S.coins-=50; S.clinic.roomColors[r.id]=hex; save(); pushBoard(); close(); draw(); }}, h("span",null,n)))),
        h("button",{class:"btn sm ghost",style:{marginTop:"10px"},onclick:()=>{ delete S.clinic.roomColors[r.id]; save(); close(); draw(); }},"Varsayılana dön"))); }
    function handleTile(tx,ty){
      const H=ISO_STATE.hand;
      if(H){
        if(!decorTileOk(tx,ty,H.move)){ toast("Buraya yerleştirilemez: kutucuk dolu ya da arsanın dışında."); return; }
        if(H.move){ const d=S.clinic.decor.find(z=>z.id===H.move); if(d){ d.x=tx; d.y=ty; } ISO_STATE.hand=null; }
        else { const n=S.clinic.decorInv[H.t]||0; if(n<1){ ISO_STATE.hand=null; draw(); return; } S.clinic.decorInv[H.t]=n-1; S.clinic.decor.push({id:Date.now().toString(36)+Math.floor(Math.random()*1e4),t:H.t,x:tx,y:ty}); if(n-1<1) ISO_STATE.hand=null; }
        const nb=checkBadges({}); if(nb.length) toast("Yeni rozet: "+nb.map(b=>b.t).join(", "));
        save(); pushBoard(); draw(); return;
      }
      const d=S.clinic.decor.find(z=>z.x===tx&&z.y===ty); if(d){ decorMenu(d); return; }
      const r=ISO_ROOMS.find(q=>{ const x=q.x+ISO.BX,y=q.y+ISO.BY; return tx>=x&&tx<x+q.w&&ty>=y&&ty<y+q.d; });
      if(r && hasBuilding && buildTier>=r.tier) roomColorMenu(r);
    }
    const decorToolbar=(()=>{
      if(!(S.clinic.landTier>=0)) return null;
      const on=!!ISO_STATE.editOn, amb=clinicAmbiance(), inv=Object.entries(S.clinic.decorInv).filter(([k,n])=>n>0&&DECOR[k]);
      const H=ISO_STATE.hand;
      return h("div",{class:"decor-bar"+(on?" on":"")},
        h("div",{class:"decor-head"},
          h("button",{class:"btn sm"+(on?"":" ghost"),onclick:()=>{ ISO_STATE.editOn=!on; ISO_STATE.layOn=false; ISO_STATE.hand=null; draw(); }}, on?"✓ Düzenlemeyi bitir":"🛠 Kliniği düzenle"),
          h("button",{class:"btn sm ghost",onclick:decorShop},"🛒 Dekor mağazası"),
          h("span",{class:"amb",title:"Ambiyans klinik gelirine %10’a kadar ekler"}, h("span",{class:"amb-bar"}, h("i",{style:{width:amb+"%"}})), ` 🌸 Ambiyans ${amb}/100 · gelir +%${(amb/10).toFixed(1)}`)),
        on? h("div",{class:"decor-inv"}, inv.length? inv.map(([k,n])=>h("button",{class:"inv-item"+(H&&!H.move&&H.t===k?" on":""),title:DECOR[k].t,onclick:()=>{ ISO_STATE.hand=(H&&H.t===k&&!H.move)?null:{t:k}; draw(); }}, decorThumb(k), h("span",{class:"cnt"},"×"+n))) : h("p",{class:"small muted"},"Deponda dekor yok. Dekor mağazasından satın alabilirsin.")) : null,
        on? h("p",{class:"small decor-hint"}, H? (H.move? "↔ Taşımak için yeni bir kutucuğa dokun (yeşil = uygun)." : `“${DECOR[H.t].t}” elinde: yerleştirmek için bir kutucuğa dokun. Tekrar dokununca bırakırsın.`) : "Depodan bir dekor seç ve haritada bir kutucuğa dokun. Yerleşmiş dekora dokun: taşı / depoya kaldır. Odaya dokun: zemin rengi.") : null);
    })();
    /* ---- oda düzeni editörü ---- */
    const AREA_=buildArea();
    const LS=ISO_STATE.lay||(ISO_STATE.lay={sel:null});
    function layoutTile(tx,ty){
      const rx=tx-ISO.BX, ry=ty-ISO.BY, L=getLayout();
      if(LS.place){ const cand={id:LS.place,x:rx,y:ry,w:LS.w,d:LS.d}; const err=layoutError(L.filter(q=>q.id!==LS.place).concat([cand]),AREA_,cand.id); if(err){ toast(err); return; }
        const ex=L.find(q=>q.id===LS.place); if(ex) Object.assign(ex,cand); else L.push(cand); ISO_STATE.lay={sel:cand.id}; save(); pushBoard(); draw(); return; }
      const hit=L.find(q=>rx>=q.x&&rx<q.x+q.w&&ry>=q.y&&ry<q.y+q.d); ISO_STATE.lay={sel:hit?hit.id:null}; draw();
    }
    const layoutGhost = LS.place? {w:LS.w,d:LS.d,valid:(tx,ty)=>{ const cand={id:LS.place,x:tx-ISO.BX,y:ty-ISO.BY,w:LS.w,d:LS.d}; return !layoutError(getLayout().filter(q=>q.id!==LS.place).concat([cand]),AREA_,cand.id); }} : null;
    function resizeSel(dw,dd,rot){ const L=getLayout(); const q=L.find(z=>z.id===LS.sel); if(!q) return; const cand=Object.assign({},q, rot?{w:q.d,d:q.w}:{w:q.w+dw,d:q.d+dd});
      const err=layoutError(L.filter(z=>z.id!==q.id).concat([cand]),AREA_,q.id); if(err){ toast(err); return; } Object.assign(q,cand); save(); pushBoard(); draw(); }
    const layoutToolbar=(()=>{
      if(!(S.clinic.landTier>=0) || !hasBuilding) return null;
      const on=!!ISO_STATE.layOn; const L=getLayout();
      const head=h("div",{class:"decor-head"}, h("button",{class:"btn sm"+(on?"":" ghost"),onclick:()=>{ ISO_STATE.layOn=!on; ISO_STATE.editOn=false; ISO_STATE.hand=null; ISO_STATE.lay={sel:null}; draw(); }}, on?"✓ Düzeni bitir":"🏗 Oda düzeni"),
        h("span",{class:"amb"}, (AREA_.marina? `İnşaat alanı ${AREA_.W}×${AREA_.D} · arkadaki ${AREA_.marina} sıra deniz üstü iskele (ahşap) · ${ACTIVE_LANDS[Math.max(0,S.clinic.landTier)].t}` : `İnşaat alanı ${AREA_.W}×${AREA_.D} kutucuk · ${ACTIVE_LANDS[Math.max(0,S.clinic.landTier)].t}`)));
      if(!on) return h("div",{class:"decor-bar"},head);
      const placed=new Set(L.map(q=>q.id));
      const addable=ISO_ROOMS.filter(r=>!placed.has(r.id) && buildTier>=r.tier);
      const sel=L.find(q=>q.id===LS.sel);
      const chips=h("div",{class:"lay-chips"}, L.filter(q=>ROOM_DEF[q.id]).map(q=>h("button",{class:"iso-chip"+(q.id===LS.sel?" on":""),onclick:()=>{ ISO_STATE.lay={sel:q.id}; draw(); }}, `${ROOM_DEF[q.id].ic} ${ROOM_DEF[q.id].t} · ${q.w}×${q.d}`)),
        addable.map(r=>h("button",{class:"iso-chip add",onclick:()=>{ const mn=ROOM_MIN[r.id]||[2,3]; ISO_STATE.lay={sel:r.id,place:r.id,w:mn[0],d:mn[1]}; draw(); toast("Odanın sol üst köşesinin geleceği kutucuğa dokun."); }}, `＋ ${r.ic} ${r.t}`)));
      const ctl = sel? h("div",{class:"lay-ctl"}, h("b",null,`${ROOM_DEF[sel.id].ic} ${ROOM_DEF[sel.id].t}: ${sel.w}×${sel.d}`),
        h("span",{class:"lay-grp"}, "Genişlik", h("button",{class:"btn sm ghost",onclick:()=>resizeSel(-1,0)},"−"), h("button",{class:"btn sm ghost",onclick:()=>resizeSel(1,0)},"+")),
        h("span",{class:"lay-grp"}, "Derinlik", h("button",{class:"btn sm ghost",onclick:()=>resizeSel(0,-1)},"−"), h("button",{class:"btn sm ghost",onclick:()=>resizeSel(0,1)},"+")),
        h("button",{class:"btn sm ghost",onclick:()=>resizeSel(0,0,true)},"⟳ Döndür"),
        h("button",{class:"btn sm"+(LS.place===sel.id?"":" ghost"),onclick:()=>{ ISO_STATE.lay={sel:sel.id,place:sel.id,w:sel.w,d:sel.d}; draw(); toast("Yeni yer: odanın sol üst köşesine dokun."); }},"✥ Taşı"),
        sel.id!=="reception"? h("button",{class:"btn sm ghost",onclick:()=>{ ask("Oda kaldırılsın mı?",`${ROOM_DEF[sel.id].t} düzenden kaldırılır; ekipmanları kaybolmaz, odayı yeniden ekleyince yerine döner.`,"Kaldır",()=>{ S.clinic.layout=getLayout().filter(z=>z.id!==sel.id); ISO_STATE.lay={sel:null}; save(); pushBoard(); draw(); }); }},"🗑 Kaldır") : null) : null;
      const hint = LS.place? `“${ROOM_DEF[LS.place].t}” (${LS.w}×${LS.d}) yerleştiriliyor: odanın sol üst köşesinin geleceği kutucuğa dokun. Yeşil = uygun, kırmızı = çakışma.` : "Bir odaya dokun ya da listeden seç; boyutunu değiştir, döndür veya taşı. Açılmış yeni odaları ＋ ile ekle. Kapılar koridora bakan duvara kendiliğinden açılır; büyük oda daha çok ekipman alır.";
      return h("div",{class:"decor-bar on lay"}, head, chips, ctl, h("p",{class:"small decor-hint"},hint),
        h("button",{class:"btn sm ghost",onclick:()=>ask("Varsayılan düzene dönülsün mü?","Tüm odalar başlangıçtaki yerleşime döner.","Varsayılana dön",()=>{ S.clinic.layout=defaultLayout(); ISO_STATE.lay={sel:null}; save(); draw(); })},"↺ Varsayılan düzen"));
    })();
    /* ---- ekipman seviyeleri ---- */
    function lvInfo(it){ const lv=itemLv(it.id), next=lv+1; if(next>5) return {lv,max:true}; const cost=Math.round(it.price*ITEM_LV_COST[next]); const needRk=ITEM_LV_RANK[next]; return {lv,next,cost,needRk,rkOk:clinicRank().i>=needRk}; }
    function upgradeItem(it){ const I=lvInfo(it); if(I.max) return;
      if(!I.rkOk){ toast(`${ITEM_LV_NAMES[I.next]} seviye için klinik prestiji gerekli: ${CLINIC_RANKS[I.needRk].t}`); return; }
      if(!clinicSpend(I.cost)){ toast(`${fmt(I.cost)} jeton gerekli.`); return; }
      S.clinic.lv=S.clinic.lv||{}; S.clinic.lv[it.id]=I.next; S.clinic.invested=(S.clinic.invested||0)+I.cost; ISO_STATE.justUp={id:it.id,lv:I.next,at:Date.now()}; try{ idLvUp(it,I.next); }catch(e){}
      fxText(`★${I.next} ${ITEM_LV_NAMES[I.next]}`,"#b8860b"); sfx("up"); const nb=checkBadges({}); save(); pushBoard(); toast(`${it.t} → ${ITEM_LV_NAMES[I.next]} (seviye ${I.next}) ✨`+(nb.length?` · Yeni rozet: ${nb.map(b=>b.t).join(", ")}`:"")); keepScroll(()=>draw()); }
    function itemSheet(it){
      const box=h("div",{class:"item-sheet-in"}); const close=()=>{ m.remove(); };
      const guide=techGuideFor(it);
      const fill=()=>{ const I=lvInfo(it), n=S.clinic.owned[it.id]||0;
        box.replaceChildren(
          h("div",{class:"is-head"}, h("b",null,`${it.ic||"🦷"} ${it.t}`), h("button",{class:"btn sm ghost",onclick:close},"✕")),
          productVisual(it,"clinic-item-art"),
          h("p",{class:"small muted"}, it.d||""),
          h("div",{class:"tech-guide"},
            h("b",null,"📘 Tekniker Rehberi (Kullanım & Bakım)"),
            h("ol",{class:"tech-rules"}, guide.r.map(r=>h("li",null,r))),
            h("button",{class:"btn sm",style:{width:"100%"},onclick:()=>{ close(); itemGuideQuiz(it,guide); }},"⚡ Bu cihazdan 3 soru çöz (+25 🪙)")),
          h("p",{class:"small"}, `Sende: ${n} adet · Seviye: ${"★".repeat(I.lv)} ${ITEM_LV_NAMES[I.lv]} (gelir ×${ITEM_LV_MULT[I.lv]})`),
          I.max? h("p",{class:"small ok"},"En üst seviye ✨")
            : h("div",null,
                h("p",{class:"small muted"},`Sonraki: ${ITEM_LV_NAMES[I.next]} · gelir ×${ITEM_LV_MULT[I.next]} · +${fmt(clinicUpgradeGain(it))}/saat`),
                h("button",{class:"btn"+(I.rkOk?"":" ghost"),style:{width:"100%"},onclick:()=>{ const before=itemLv(it.id); upgradeItem(it); if(itemLv(it.id)!==before) fill(); }},
                  I.rkOk? `⬆ ${ITEM_LV_NAMES[I.next]} · 🪙 ${fmt(I.cost)}` : `🔒 ${CLINIC_RANKS[I.needRk].t}`)));
      };
      fill();
      const m=h("div",{class:"modal item-sheet",role:"dialog","aria-modal":"true",onclick:e=>{ if(e.target===m) close(); }}, h("div",{class:"box"}, box));
      document.body.append(m); }
    function lvRow(it){ const I=lvInfo(it);
      return h("div",{class:"lv-row"}, h("span",{class:"lv-chip lv"+I.lv,title:`Gelir çarpanı ×${ITEM_LV_MULT[I.lv]}`}, "★".repeat(I.lv)+" "+ITEM_LV_NAMES[I.lv]),
        I.max? h("span",{class:"small"},"En üst seviye ✨") : h("button",{class:"btn sm"+(I.rkOk?"":" ghost"),onclick:()=>itemSheet(it),title:`Gelir çarpanı ×${ITEM_LV_MULT[I.lv]} → ×${ITEM_LV_MULT[I.next]}`}, I.rkOk? `⬆ ${ITEM_LV_NAMES[I.next]} · 🪙 ${fmt(I.cost)}` : `🔒 ${CLINIC_RANKS[I.needRk].t}`), I.max? null : h("span",{class:"small lv-gain"},`gelir +${fmt(clinicUpgradeGain(it))}/saat`)); }
    const selRoom = ISO_ROOMS.find(r=>r.id===ISO_STATE.sel);
    function recUpSection(){ const ru=S.clinic.recUp=S.clinic.recUp||{}, rk=clinicRank().i, own=REC_UP.filter(u=>ru[u.k]).length;
      return h("div",{class:"rec-up"}, h("div",{class:"rec-up-head"}, h("b",null,"🛋 Bekleme salonu donanımı"), h("small",null,`${own}/${REC_UP.length} · +${recUpAmb()} ambiyans`)),
        h("p",{class:"small muted"},"Bu donanımlar haritaya ayrıca konmaz: satın alınca bekleme salonunda kendi yerine kurulur ve ambiyansı artırır. Salon küçükse yeni tezgâhlar sığmayabilir; ambiyans yine eklenir, oda düzeninden resepsiyonu büyütebilirsin."),
        h("div",{class:"rec-up-grid"}, REC_UP.map(u=>{ const has=!!ru[u.k], locked=rk<u.rk;
          return h("div",{class:"rec-up-card"+(has?" own":"")+(locked?" locked":"")}, decorThumb(u.th||u.k),
            h("div",{class:"rec-up-tx"}, h("b",null,`${u.ic} ${u.t}`), h("small",null,u.d), h("small",{class:"amb"},`🌸 +${u.a} ambiyans`)),
            has? h("span",{class:"clinic-tag"},"✓ Kurulu") : locked? h("small",{class:"lock"},`🔒 ${CLINIC_RANKS[u.rk].t} prestijinde`) :
              h("button",{class:"btn sm",disabled:S.coins<u.p,onclick:()=>{ if(S.coins<u.p||ru[u.k]) return; S.coins-=u.p; ru[u.k]=1; save(); pushBoard(); try{ sfx("build"); }catch(e){} toast(`${u.ic} ${u.t} bekleme salonuna kuruldu.`); keepScroll(()=>draw()); }},`🪙 ${fmt(u.p)} · Kur`)); }))); }
    const roomPanel = (()=>{
      if(!selRoom) return h("div",{class:"iso-panel"},h("b",null,"🧭 Kliniğini gez"),
        h("p",{class:"small muted"},"Haritada bir odaya dokun: içindeki ekipmanları gör, o odaya ait yeni ekipmanı buradan satın al."),
        h("div",{class:"iso-legend"}, ISO_ROOMS.map(r=>{ const ok=hasBuilding&&buildTier>=r.tier; return h("button",{class:"iso-chip"+(ok?"":" locked"),onclick:()=>{ISO_STATE.sel=r.id;keepScroll(()=>draw());}}, `${r.ic} ${r.t}`, ok?null:h("small",null,` · ${r.tier}. aşama`)); })));
      const rOk = hasBuilding && buildTier>=selRoom.tier;
      const items = CLINIC_ITEMS.filter(it=>ISO_ITEM[it.id] && ISO_ITEM[it.id][0]===selRoom.id);
      return h("div",{class:"iso-panel"},
        h("div",{class:"iso-panel-head"}, h("b",null,`${selRoom.ic} ${selRoom.t}`), h("button",{class:"btn sm ghost",onclick:()=>{ISO_STATE.sel=null;keepScroll(()=>draw());}},"Tüm odalar")),
        h("p",{class:"small muted"}, selRoom.id==="rest"? (rOk? "☕ Personel burada mola verir: kahve yapar, kanepede ya da masada dinlenir, enerjisi dolunca koltuğuna döner. Hasta gelirse moladan hemen çağrılır." : `Bu oda ${selRoom.tier}. inşaat aşamasında açılır.`)
          : selRoom.id==="reception"? (rOk? "Kiosktan sıra fişi alınır, ekranda sıra numarası yanar; TV, çocuk köşesi, akvaryum ve su sebili standart. Bekleme koltuğu aldıkça sıra koltukları çoğalır; aşağıdaki donanımlarla salonu büyütebilirsin." : "")
          : rOk? "Bu odaya ait ekipmanlar. Aldığın her cihaz haritada odaya yerleşir." : `Bu oda ${selRoom.tier}. inşaat aşamasında açılır. Önceden aldığın ekipmanlar kutularda bekler.`),
        h("div",{class:"iso-items"}, items.length? items.map(it=>{ const st=itemState(it); const n=S.clinic.owned[it.id]||0;
          return h("div",{class:"iso-item"+(n?" own":"")}, productVisual(it,"iso-item-pic"), h("div",null,h("b",null,it.t),h("small",null,`${n}/${it.max} kurulu · ${"★".repeat(itemLv(it.id))} ${ITEM_LV_NAMES[itemLv(it.id)]} · katkı +${fmt(clinicMarginal(it))}/saat`)),
            h("div",{class:"iso-acts"},
              h("button",{class:"btn sm ghost",onclick:()=>itemSheet(it)},"📘 Rehber"),
              h("button",{class:"btn sm"+(st.canBuy?"":" ghost"),disabled:!st.canBuy,onclick:()=>buyItem(it)}, st.text)),
            n>0? lvRow(it) : null, (n>0 && it.id!=="starter")? h("button",{class:"btn sm ghost",onclick:()=>{ const refund=Math.floor(it.price*0.4); ask("Ekipman satılsın mı?",`${it.t} satılırsa fiyatının %40’ı olan ${fmt(refund)} jeton iade alırsın.`,"Sat",()=>{ S.clinic.owned[it.id]=n-1; S.coins+=refund; S.clinic.invested=Math.max(0,(S.clinic.invested||0)-refund); save(); pushBoard(); toast(`${it.t} satıldı: +${fmt(refund)} jeton`); draw(); }); }},"Sat (%40 iade)") : null); }) : h("p",{class:"small muted"},"Bu oda temel donanımla çalışır.")));
    })();
    if(roomPanel && selRoom && selRoom.id==="reception" && hasBuilding && buildTier>=selRoom.tier){ try{ roomPanel.append(recUpSection()); }catch(e){ console.warn("bekleme salonu",e); } }
    const marketCards=CLINIC_ITEMS.filter(it=>it.id!=="starter").map(it=>{
      const count=S.clinic.owned[it.id]||0;
      const xpLocked=S.xp<it.xp;
      const skill=S.clinic.skill[it.skill]||0;
      const skillLocked=!!it.skill && skill<it.need;
      const locked=xpLocked||skillLocked;
      const skillInfo=it.skill?CLINIC_SKILLS.find(sk=>sk.id===it.skill):null;
      const full=count>=it.max;
      const available=S.coins+pending;
      const canBuy=hasBuilding&&!locked&&!full&&available>=it.price;
      const buttonText=!hasBuilding?"Önce kliniği kur":full?"Kapasite dolu":skillLocked?`${fmt(skill)} / ${fmt(it.need)} ${skillInfo.t} puanı`:xpLocked?`${fmt(it.xp)} XP gerekli`:canBuy?`🪙 ${fmt(it.price)} · Satın al`:`🪙 ${fmt(it.price)} · Eksik ${fmt(it.price-available)}`;
      return h("article",{class:"clinic-item"+((locked||!hasBuilding)?" locked":"")},
        productVisual(it,"clinic-item-art"),
        h("span",{class:"clinic-tag"},it.group||"Klinik donanımı"),
        h("b",null,it.ic+" "+it.t),h("p",null,it.d),
        it.skill?h("span",{class:"clinic-tag"},`${skillInfo.t} puanı · ${fmt(skill)} / ${fmt(it.need)} ${skill>=it.need?"✓ Açıldı":"🔒 Kilitli"}`):null,
        it.xp?h("span",{class:"small"},`Eğitim şartı: ${fmt(it.xp)} XP`):null,
        h("span",{class:"clinic-tag"},`Sende: ${count}/${it.max}`), count>0? lvRow(it) : null,
        h("span",{class:"small"},`Yatırım bedeli: ${fmt(it.price)} jeton`),
        h("span",{class:"small"},`Gelirine katkısı: +${fmt(clinicMarginal(it))} jeton/saat (çok ekipmanda azalan verim)`),
        h("button",{class:"btn sm",disabled:!canBuy,onclick:()=>buyItem(it)},buttonText));
    });
    const specialtyCards=CLINIC_SKILLS.map(sk=>{
      const points=S.clinic.skill[sk.id]||0;
      const maxNeed=Math.max(1,...CLINIC_ITEMS.filter(it=>it.skill===sk.id).map(it=>it.need));
      const pct=Math.min(100,100*points/maxNeed);
      return h("div",{class:"clinic-skill-card"},
        h("div",{class:"clinic-skill-top"},h("b",null,sk.t),h("strong",null,`${fmt(points)} puan`)),
        h("div",{class:"clinic-meter"},h("i",{style:{width:pct+"%"}})),
        h("small",null,"Yeni ve daha önce doğru yanıtlanmamış sorulardan +3 puan"));
    });

    const taskRows=DAILY_TASKS.map(task=>{
      const progress=task.id==="games"?S.daily.games:task.id==="answers"?S.daily.answers:S.daily.accurate;
      const done=progress>=task.need, claimed=!!S.daily.claimed[task.id];
      return h("div",{class:"clinic-task"},
        h("div",null,h("b",null,task.t),h("small",null,`${task.d} · ${Math.min(progress,task.need)}/${task.need}`)),
        claimed?h("span",{class:"clinic-tag"},"✓ Alındı"):h("button",{class:"btn sm"+(done?"":" ghost"),disabled:!done,onclick:()=>{
          if(S.daily.claimed[task.id])return;
          S.daily.claimed[task.id]=true;S.coins+=task.reward;save();pushBoard();toast(`Günlük görev: +${task.reward} jeton`);draw();
        }},done?`+${task.reward} jeton al`:`+${task.reward} jeton`));
    });

    /* ---- sade inşaat kartı: sıradaki tek adım ---- */
    const simpleDev=(()=>{
      const LT=Number(S.clinic.landTier); const hasL=LT>=0; const nb=CLINIC_BUILDS[buildTier]||null;
      const curLand=hasL?ACTIVE_LANDS[Math.min(LT,ACTIVE_LANDS.length-1)]:null; const nextLand=ACTIVE_LANDS[hasL?LT+1:0]||null;
      const avail=S.coins+pending;
      const buyLandI=(i)=>{ const land=ACTIVE_LANDS[i]; if(S.xp<land.xp){ toast(`Bu arsa için ${fmt(land.xp-S.xp)} XP daha gerekli.`); return; }
        const due=land.price-(hasL?curLand.price:0); if(!clinicSpend(due)){ toast(`${fmt(Math.max(0,due-S.coins))} jeton daha gerekli.`); return; }
        S.clinic.landTier=i; S.clinic.landInvested=land.price; S.clinic.invested+=due; clinicActivity(`${land.t} arsasını satın aldı.`,"🏞️");
        save(); pushBoard(); try{ confetti(40); }catch(e){} fxText("📍 "+land.t,"#1c7562"); sfx("build"); toast(`📍 ${land.t} artık senin!`); draw(); };
      const buildNow=()=>{ if(S.xp<nb.xp){ toast(`İnşaat için ${fmt(nb.xp-S.xp)} XP daha gerekli.`); return; }
        if(!clinicSpend(nb.price)){ toast(`${fmt(Math.max(0,nb.price-S.coins))} jeton daha gerekli.`); return; }
        S.clinic.buildTier++; S.clinic.invested+=nb.price; clinicActivity(`${nb.t} inşaat aşamasını tamamladı.`,"🏗️"); if(S.clinic.buildTier===1) S.clinic.owned.starter=1;
        const cine=!reduceMotion() && use3D(); ISO_STATE.justBuilt=cine? {tier:S.clinic.buildTier, at:Date.now()} : null; if(cine) ISO_STATE.msheet=null;
        save(); pushBoard(); if(!cine){ try{ confetti(55); }catch(e){} fxText("🏗 "+nb.t,"#1c7562"); } sfx("build"); toast(`🏗 ${nb.t} tamamlandı!`); draw(); };
      let step=null;
      if(!hasL) step={obj:ACTIVE_LANDS[0],cost:ACTIVE_LANDS[0].price,title:"Kliniğin için arsanı satın al",act:()=>buyLandI(0),btn:"Arsayı satın al"};
      else if(nb) step={obj:nb,cost:nb.price,title:`Aşama ${buildTier+1}: ${nb.t}`,act:buildNow,btn:"İnşa et"};
      else if(nextLand) step={obj:nextLand,cost:nextLand.price-curLand.price,title:`Daha büyük arsaya taşın: ${nextLand.t}`,act:()=>buyLandI(LT+1),btn:"Taşın"};
      const dots=hasL? h("div",{class:"sd-dots","aria-label":`İnşaat ${buildTier}/${CLINIC_BUILDS.length}`}, CLINIC_BUILDS.map((b,i)=>h("i",{class:i<buildTier?"done":i===buildTier?"now":"",title:b.t}))) : null;
      const canMove=hasL && nb && nextLand && S.xp>=nextLand.xp;
      const landLine=hasL? h("p",{class:"small muted sd-land"}, `📍 Arsan: ${curLand.t}`, canMove? h("button",{class:"linkbtn",onclick:()=>buyLandI(LT+1)},` · Daha büyük arsaya taşın (${nextLand.t}, 🪙 ${fmt(nextLand.price-curLand.price)})`) : (nb&&nextLand? ` · Sonraki arsa ${fmt(nextLand.xp)} XP’de açılır` : "")) : null;
      const allSteps=h("details",{class:"sd-all"}, h("summary",null,"Tüm inşaat aşamaları"), h("ol",null, CLINIC_BUILDS.map((b,i)=>h("li",{class:i<buildTier?"done":i===buildTier?"now":""}, `${b.t} · 🪙 ${fmt(b.price)} · ${fmt(b.xp)} XP`))));
      if(!step) return h("section",{class:"clinic-development simple-dev"}, h("div",{class:"clinic-panel sd-card"}, h("h2",null,"🏆 İnşaat tamamlandı"), h("p",{class:"muted small"},"Kliniğin en büyük arsada, en üst aşamada. Artık ekipmanlarını geliştirerek, tesis kurarak ve dekorla kliniğini büyütebilirsin."), dots, allSteps));
      const xpOk=S.xp>=(step.obj.xp||0), coinOk=avail>=step.cost;
      const chips=h("div",{class:"sd-req"},
        h("span",{class:"sd-chip "+(coinOk?"ok":"no")}, `🪙 ${fmt(step.cost)} jeton `+(coinOk?"✓":`· ${fmt(step.cost-avail)} eksik`)),
        step.obj.xp? h("span",{class:"sd-chip "+(xpOk?"ok":"no")}, `⭐ ${fmt(step.obj.xp)} XP `+(xpOk?"✓":`· ${fmt(step.obj.xp-S.xp)} eksik`)) : null);
      const action= xpOk&&coinOk? h("button",{class:"btn sd-go",onclick:step.act},`🏗 ${step.btn}`)
        : hasL && !buildTier && xpOk && !coinOk && !S.roomGrant ? h("button",{class:"btn sd-go",onclick:roomCase},"Oda desteği için vakayı çöz") : h("button",{class:"btn ghost sd-go",onclick:()=>start("quiz")}, !xpOk? "⚡ XP kazan: hızlı sınav oyna" : "⚡ Jeton kazan: hızlı sınav oyna");
      return h("section",{class:"clinic-development simple-dev"}, h("div",{class:"clinic-panel sd-card"},
        h("div",{class:"sd-top"}, h("img",{src:CLINIC_ART[step.obj.art]||CLINIC_ART.building1,alt:step.obj.t}),
          h("div",{class:"sd-main"}, h("span",{class:"clinic-tag"}, hasL? `SIRADAKİ ADIM · İNŞAAT ${buildTier}/${CLINIC_BUILDS.length}` : "SIRADAKİ ADIM"), h("h2",null,step.title), step.obj.d? h("p",{class:"muted small"},step.obj.d) : null, chips, action)),
        dots, landLine, allSteps));
    })();
    wrap.replaceChildren(...[
      h("div",{class:"ghead"},h("button",{class:"btn ghost",onclick:home},"← Ana sayfa"),h("span",{class:"t"},"Kliniğim"),h("div",{class:"wallet"},"🪙 ",h("b",null,fmt(S.coins)),h("span",{class:"muted small"},"jeton"))),
      h("section",{class:"clinic-banner"},
        h("span",{class:"clinic-tag"},`KLİNİK SEVİYESİ ${rank.i+1} / ${CLINIC_RANKS.length}`),
        h("h1",null,hasBuilding?(rank.t+(clinicStars()?` ★${clinicStars()}`:"")):hasLand?"Arsan hazır, inşaat bekliyor":"Kendi kliniğini kur"),
        h("p",{class:"muted"},hasBuilding?(next?`Sonraki aşama: ${next.t}. Eğitim XP’si ve altyapı/ekipman yatırımı gerekir.`:`En üst klinik aşamasındasın: ★${clinicStars()} prestij yıldızı (gelir +%${clinicStars()}). Ekipman, geliştirme ve tesislere yapılan her 15.000 jetonluk yeni yatırım bir yıldız daha kazandırır.`):hasLand?"Arsanı satın aldın. İlk muayenehaneyi inşa ederek ekipman pazarını aç.":"Önce bir arsa satın al, ardından kliniğini inşa et. Ekipman ve gelir sistemi bundan sonra açılır."),
        h("div",{class:"clinic-stats"},
          h("div",{class:"clinic-stat"},h("b",null,`+${fmt(net)}`),h("span",null,"Net jeton / saat")),
          h("div",{class:"clinic-stat"},h("b",null,String(assetCount)),h("span",null,"Arsa, yapı ve ekipman")),
          h("div",{class:"clinic-stat"},h("b",null,fmt(S.clinic.invested)),h("span",null,"Toplam yatırım")),
          h("div",{class:"clinic-stat"},h("b",null,fmt(S.clinic.totalClaimed||0)),h("span",null,"Toplam tahsilat")))),
      h("section",{class:"iso-section"},
        (evLoop(draw), evTick(null)) || renderClinicIso({onItem:(id)=>{ const it=CLINIC_ITEMS.find(x=>x.id===id); if(it) itemSheet(it); else { ISO_STATE.sel=null; keepScroll(()=>draw()); } }, redraw:()=>draw(), onFacility:(id)=>facilityModal(id,draw), onFacilityAction:(id)=>facilityAction(id,draw), onExpand:()=>expandModal(draw), toolbar:h("div",null,layoutToolbar,decorToolbar), layoutOn:!!ISO_STATE.layOn, layoutSel:(ISO_STATE.layOn&&ISO_STATE.lay)?ISO_STATE.lay.sel:null, edit: ISO_STATE.layOn? {on:true,onTile:layoutTile,ghost:layoutGhost} : {on:!!ISO_STATE.editOn, onTile:handleTile}, cases:casesState().q.length, onCase:()=>{ const c=casesState(); if(c.q[0]) openCase(c.q[0], draw); }, onSelect:()=>{ if(!ISO_STATE.editOn) draw(); }, onCollect:()=>{ const amount=collectClinicIncome(); if(amount<=0){toast("Henüz tahsil edilecek gelir yok.");return;} save();pushBoard();toast(`Kliniğin +${fmt(amount)} jeton kazandırdı.`);draw(); }}),
        roomPanel),
      deskSection(draw),
      evBanner(draw),
      seasonSection(draw),
      miniSection(draw),
      prestigeSection(draw),
      themeSection(draw),
      resSection(draw),
      autoSection(draw),
      staffSection(draw), (Number(S.clinic.buildTier)>=1? hygienePanel(draw) : null),
      competeSection(draw),
      facilitySection(draw),
      DEMO? renderDemoTools(draw) : null,
      h("section",{class:"clinic-panel"},h("h2",null,"Uzmanlık puanların"),h("p",{class:"muted small"},"Uzmanlık sorularını doğru yanıtlayarak puan kazan. Puan ekipmanın kilidini açar; satın almak için ayrıca jeton gerekir. Aynı sorudan yalnızca ilk doğru yanıtında puan kazanırsın."),h("div",{class:"clinic-skill-grid"},specialtyCards)),
      simpleDev,
      h("div",{class:"clinic-columns"},
        h("section",null,
          h("div",{class:"clinic-panel"},h("h2",null,"Günlük klinik geliri"),h("p",{class:"muted small"},"Klinik inşa edildikten sonra ekipmanların net gelir üretir; bakım giderleri otomatik düşülür. Gelir en fazla 4 saat birikir. Günlük tahsilat sınırı 400 jeton + o gün ders oyunlarından kazandığın jetonun 2 katıdır; yani klinik, sen çalıştıkça büyür. Çok ekipman gelirini artırır ama azalan verimle."),
            h("div",{class:"clinic-income"},h("div",null,h("span",{class:"small"},"Şu an tahsil edilebilir"),h("br"),h("b",null,`🪙 ${fmt(pending)}`)),h("button",{class:"btn",disabled:pending<=0,onclick:()=>{const amount=collectClinicIncome();if(amount<=0){toast("Henüz tahsil edilecek gelir yok.");return;}save();pushBoard();toast(`Kliniğin +${fmt(amount)} jeton kazandırdı.`);draw();}},"Geliri tahsil et")),
            h("p",{class:"note"},`Saatlik gelir: ${fmt(net)} jeton · 4 saatlik azami birikim: ${fmt(net*4)} · Bugün tahsil edilen: ${fmt(S.daily.clinicClaimed||0)} / ${fmt(clinicDailyCap())} jeton`+((()=>{ try{ const I=brCapInfo(); return I.flat? ` · ⚓ Mavi Liman şuben sınırı +${fmt(I.flat)} ve ×${String(1+I.mult).replace(".",",")} yaptı`+(brCruiseDay()?" (kruvaziyer günü)":"") : ""; }catch(e){ return ""; } })()))),
          h("div",{class:"clinic-panel"},h("h2",null,"Klinik gelişim yolu"),
            next?h("p",{class:"muted small"},`Bir sonraki oyun seviyesine geçmek için ${fmt(xpNeed)} XP ve ${fmt(spendNeed)} jetonluk yatırım daha gerekiyor.`):h("p",{class:"muted small"},"Tüm klinik aşamalarını tamamladın."),
            h("div",{class:"small"},`Eğitim XP’si · ${fmt(S.xp)} / ${fmt(next?next.xp:CLINIC_RANKS[CLINIC_RANKS.length-1].xp)}`),h("div",{class:"clinic-meter"},h("i",{style:{width:xpPct+"%"}})),
            h("div",{class:"small"},`Toplam yatırım · ${fmt(S.clinic.invested)} / ${fmt(next?next.spent:CLINIC_RANKS[CLINIC_RANKS.length-1].spent)} jeton`),h("div",{class:"clinic-meter"},h("i",{style:{width:spendPct+"%"}}))),
          h("div",{class:"clinic-panel"},h("h2",null,"Kliniğindeki ekipmanlar"),h("p",{class:"muted small"},"Aldığın cihazların görselleri burada sergilenir. Aynı ekipmandan daha fazla aldığında kurulu kapasite de güncellenir."),
            ownedCards.length? h("div",{class:"clinic-assets"},ownedCards):h("p",{class:"empty"},"Henüz ekipman yok."))),
        h("aside",null,
          h("div",{class:"clinic-panel"},h("h2",null,"Günlük görevler"),h("p",{class:"muted small"},"Görevler her gün yerel saatle yenilenir."),taskRows),
          h("div",{class:"clinic-panel"},h("h2",null,"Ekonomi kuralları"),
            h("ul",{class:"small muted rules-list"}, ["Önce arsa, sonra klinik inşaatı gerekir.","Uzmanlık sorularının ilk doğru yanıtı +3 alan puanı kazandırır.","Alan puanı ekipmanın kilidini açar; satın almak için jeton gerekir.","Bazı ileri ekipmanlarda ek genel XP şartı vardır.","Ekipman gelirinden bakım giderleri düşülür.","Gelir en fazla 4 saat birikir.","Günlük tahsilat sınırını ders oyunları artırır (oyundan kazandığın jetonun 2 katı).","Çok ekipmanın getirisi azalan verimle artar."].map(t=>h("li",null,t))),
            h("p",{class:"note"},"Bütün fiyatlar ve gelirler oyun içi denge değerleridir; gerçek klinik maliyeti veya kazancı değildir.")))),
      h("section",{class:"clinic-panel"},h("h2",null,"Ekipman pazarı"),h("p",{class:"muted small"},hasBuilding?"Uzmanlık alanında yeterli puanı topla; ekipmanın kilidi açılınca jetonla satın al. Bazı ileri cihazlar ayrıca genel XP ister.":"Ekipman pazarı, arsa satın alıp temel kliniği inşa ettiğinde açılır."),h("div",{class:"clinic-market"},marketCards))
    ].filter(Boolean));
    simplifyClinic(wrap, hasBuilding);
  tabifyClinic(wrap);
    if(IS_M()) mobileClinic(wrap, draw, {pending, net, rank, hasBuilding});
    if(hasBuilding && !IS_M()){
      const panel=cashPanel(draw);
      const tab=wrap.querySelector(".iso-section");if(tab)tab.after(panel);else wrap.append(panel);
    }
    if(!IS_M()){ try{ const sec=wrap.querySelector(".iso-section"); if(sec && !sec.querySelector(".iso-side")){
        const side=h("div",{class:"iso-side"}), cp=wrap.querySelector(".cash-panel"), cc=[...wrap.querySelectorAll(".compete-card")].find(e=>/Bekleyen hastalar/.test(e.textContent)), ip=wrap.querySelector(".iso-panel");
        [ip&&ip.querySelector(".room-head,.iso-room,.iso-panel-head")? ip : null, cp, cc, ip&&!ip.querySelector(".room-head,.iso-room,.iso-panel-head")? ip : null].forEach(e=>{ if(e) side.append(e); });
        if(side.children.length){ sec.append(side); sec.classList.add("has-side"); } } }catch(e){ console.warn("yan sütun",e); } }
  }
  draw();
  screen(wrap);
  autoStart(draw);
  every(3000,()=>updateCashPanel(wrap.querySelector(".cash-panel")));
  /* dakikada bir: yalnızca görünen durum değiştiyse sahneyi yeniden kur (yoksa hastalar ve personel her dakika baştan başlıyordu) */
  let sig0=clinicSig(); every(60000,()=>{ const sg=clinicSig(); if(sg!==sig0){ sig0=sg; draw(); } else clinicSoftRefresh(); });
}
function clinicSig(){ try{ const f=(typeof FAC!=="undefined"&&S.facExp)? FAC.map(F=>{ const st=facState(F.id); return (st.ready||"-")+(st.n||""); }).join(",") : "";
  let q=0; try{ q=casesState().q.length; }catch(e){} let d=0; try{ d=Math.floor(clinicDirt()/20); }catch(e){} let ev=""; try{ ev=(evState().cur||""); }catch(e){}
  return [f,q,d,ev,Number(S.clinic.buildTier)||0].join("|"); }catch(e){ return String(Math.random()); } }

/* ---------- demo & skor kartı ---------- */
function exitDemo(){ try{ localStorage.removeItem("tepsi.mode"); }catch(e){} if(location.hash) location.hash=""; location.reload(); }
function scoreCard(){
  const lv=levelOf(S.xp); const d=new Date();
  const lines=[`Tepsi skor kartı – ${S.nick||"Adsız"}`, `Tarih: ${d.toLocaleDateString("tr-TR")} ${d.toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"})}`,
    `Seviye: ${lv.title} · ${fmt(S.xp)} XP`, `Doğruluk: %${S.answered?Math.round(100*S.correct/S.answered):0} (${fmt(S.correct)}/${fmt(S.answered)} cevap)`,
    `Oyun: ${fmt(S.games)} · Rozet: ${Object.keys(S.badges).filter(k=>BADGES.some(b=>b.id===k)).length}/${BADGES.length}`,
    `Klinik: ${clinicRank().t} · yapı aşaması ${S.clinic.buildTier||0}/${CLINIC_BUILDS.length}`, "Konular:"];
  MODS.forEach(m=>{ const st=S.stats[m.id]; if(st&&st.a) lines.push(`  ${m.name}: %${Math.round(100*st.c/st.a)} (${st.a} soru)`); });
  if(DEMO) lines.push("(DEMO MODU – gerçek skor değildir)");
  const text=lines.join("\n");
  const ta=h("textarea",{class:"scoretext",readonly:true,rows:String(Math.min(16,lines.length+1))}); ta.value=text;
  const close=()=>{ m.remove(); };
  const copyBtn=h("button",{class:"btn",onclick:async()=>{ try{ await navigator.clipboard.writeText(text); toast("Skor kartı kopyalandı."); }catch(e){ ta.focus(); ta.select(); toast("Metin seçildi; kopyala komutuyla kopyalayabilirsin."); } }},"Kopyala");
  const m=h("div",{class:"modal",role:"dialog","aria-modal":"true","aria-labelledby":"sct",onclick:e=>{ if(e.target===m) close(); }},
    h("div",{class:"box"}, h("h3",{id:"sct"},"📋 Skor kartım"), h("p",{class:"small muted"},"Bu metni kopyalayıp öğretmenine gönder (WhatsApp, e-posta, Classroom)."), ta,
      h("div",{class:"row",style:{justifyContent:"flex-end",marginTop:"12px"}}, h("button",{class:"btn ghost",onclick:close},"Kapat"), copyBtn)));
  document.body.append(m);
}
if(DEMO){ const bn=h("div",{class:"demo-banner",role:"status"}, h("b",null,"🧪 DEMO MODU"), h("span",null,"Bol jeton ve XP ile deneme. Gerçek ilerlemen etkilenmez, sınıf tablosuna yazılmaz."),
  h("button",{onclick:()=>{ try{ localStorage.removeItem("tepsi.demo"); }catch(e){} location.reload(); }},"Demoyu sıfırla"), h("button",{onclick:exitDemo},"Demodan çık")); document.body.prepend(bn); }

/* ---------- mobil / web görünümü ---------- */
const VIEW_KEY="tepsi.view";
let VIEW=(()=>{ try{ const v=localStorage.getItem(VIEW_KEY); if(v==="mobile"||v==="web") return v; }catch(e){} return (window.innerWidth<760)?"mobile":"web"; })();
let CUR_TAB=null, tabBarEl=null;
function IS_M(){ return VIEW==="mobile"; }
function applyViewMode(){ document.documentElement.classList.toggle("m-mode",IS_M()); try{ applyTheme(); }catch(e){} document.documentElement.classList.toggle("is-demo",!!DEMO); }
function setView(v){ VIEW=v; ISO_STATE.init=false; try{ localStorage.setItem(VIEW_KEY,v); }catch(e){} applyViewMode(); toast(IS_M()?"📱 Mobil görünüm açıldı":"🖥 Web görünümü açıldı"); home(); }
function updateTabBar(){
  try{ gameHud(); }catch(e){}
  if(!tabBarEl){ tabBarEl=h("nav",{class:"m-tabbar","aria-label":"Ana menü"}); document.body.append(tabBarEl); }
  const show=IS_M() && !!CUR_TAB; tabBarEl.hidden=!show;
  document.documentElement.classList.toggle("m-tabs",show); document.documentElement.classList.toggle("m-full",show && (CUR_TAB==="clinic"||CUR_TAB==="city"));
  if(!show) return;
  let C=0; try{ if(S.clinic && S.clinic.buildTier>=1) C=casesState().q.length; }catch(e){}
  const tabs=[["home","🎮","Oyunlar",home],["clinic","🏥","Klinik",clinic],["city","🏙","Şehir",cityScreen],["league","🏆","Lig",leagueScreen],["profile","👤","Profil",profileScreen]];
  tabBarEl.replaceChildren(...tabs.map(([id,ic,t,fn])=>h("button",{class:"m-tab"+(CUR_TAB===id?" on":""),"aria-current":CUR_TAB===id?"page":null,onclick:()=>{ ISO_STATE.msheet=null; fn(); }},
    h("span",{class:"ic","aria-hidden":"true"},ic), h("span",{class:"lb"},t), (id==="clinic"&&C)? h("span",{class:"dot"},String(C)) : null)));
}
function leagueScreen(){
  CUR_TAB="league"; try{ fbRowsRefresh("view"); }catch(e){} const cs=competeSection(()=>leagueScreen()); const kids=[...cs.children];
  boardEl=renderBoard();
  screen(h("div",{class:"wrap narrow m-page"}, h("h1",{class:"m-title"},"🏆 Lig ve sınıf"), kids[1]||null, kids[2]||null, boardEl));
}
function profileScreen(){
  CUR_TAB="profile"; const lv=levelOf(S.xp); const nb=Object.keys(S.badges).filter(k=>BADGES.some(b=>b.id===k)).length;
  const row=(t,fn)=>h("button",{class:"m-row",onclick:fn},t);
  screen(h("div",{class:"wrap narrow m-page"},
    h("div",{class:"m-pcard"}, h("span",{class:"avatar"},S.avatar||"🦷"), h("div",null, h("b",null,S.nick||"Takma adın yok"), h("p",{class:"small muted"},`${S.title?S.title+" · ":""}${lv.title} · ${fmt(S.xp)} XP · 🪙 ${fmt(S.coins)}`))),
    cloudStatusRow(), h("div",{class:"m-plist"},
      row("⚙️ Ayarlar ve takma ad",openSettings), row("👩‍🏫 Öğretmen paneli",teacherPanel), row(SND_ON?"🔇 Ses efektlerini kapat":"🔊 Ses efektlerini aç",()=>{ setSound(!SND_ON); profileScreen(); }), row(MUS_ON?"🎵 Müziği kapat":"🎵 Müziği aç",()=>{ setMusic(!MUS_ON); profileScreen(); }), row("📋 Skor kartım (öğretmene gönder)",scoreCard),
      row("📚 Alet atlası",atlas), row("🗂 Bilgi kartları",study),
      row("🖥 Web (bilgisayar) görünümüne geç",()=>setView("web")),
      DEMO? row("🧪 Demodan çık",exitDemo) : row("🧪 Demo modunu aç",()=>{ try{ localStorage.setItem("tepsi.mode","demo"); }catch(e){} location.reload(); })),
    h("section",{class:"panel"}, h("h3",null,`🏅 Rozetler · ${nb}/${BADGES.length}`), h("div",{class:"badges"}, BADGES.map(b=>h("div",{class:"badge"+(S.badges[b.id]?" on":"")}, h("b",null,b.t), b.d))))));
}
function mobileClinic(wrap, draw, info){
  const q=s=>wrap.querySelector(s);
  const isoWrap=q(".iso-wrap"), roomPanel=q(".iso-section .iso-panel"), compete=q(".compete-grid"), fac=q(".fac-sec"), demo=q(".demo-tools");
  const mi=q(".clinic-market"); const market=mi? mi.closest(".clinic-panel") : null;
  const dev=q(".clinic-development"), inc=q(".clinic-income"), incomePanel=inc? inc.closest(".clinic-panel") : null, banner=q(".clinic-banner");
  const cases=compete? compete.children[0] : null;
  const evCard=q(".ev-card"); if(evCard){ evCard.remove(); setTimeout(()=>{ const st=document.querySelector(".clinic-shell .iso-wrap, .iso-wrap"); if(st && !document.querySelector(".ev-float")){ evCard.classList.add("ev-float"); st.append(evCard); } },0); }
  const seasonS=q(".season-sec"); if(seasonS) seasonS.remove(); const prSec=q(".pr-sec"); if(prSec) prSec.remove();
  const miniS=q(".mini-sec"), ekipEls=[q(".auto-sec"),q(".res-sec"),q(".theme-sec")].filter(Boolean), persEls=[q(".staff-sec"),q(".hyg-sec"),q(".desk-sec")].filter(Boolean);
  [miniS].concat(ekipEls,persEls).forEach(e=>{ if(e) e.remove(); });
  const SH={kasa:{t:"Klinik kasası",els:info.hasBuilding?[cashPanel(draw)]:[]},sezon:{t:"🏅 Sezon ve görevler",els:[seasonS]}, mini:{t:"🧰 Prosedür eğitimi",els:[miniS]}, pers:{t:"👥 Personel",els:persEls}, ekip:{t:"📈 Gelişim",els:ekipEls}, hasta:{t:"🚑 Bekleyen hastalar",els:[cases]}, oda:{t:"🏥 Odalar ve ekipman",els:[roomPanel]}, pazar:{t:"🛒 Ekipman pazarı",els:[market]}, tesis:{t:"🏭 Tesisler",els:[fac]}, insaat:{t:"🏗 Arsa, inşaat ve gelir",els:[dev,prSec,incomePanel,banner]}, diger:{t:"⋯ Diğer",els:[]}};
  [cases,roomPanel,market,fac,banner,incomePanel,dev,demo].forEach(e=>{ if(e) e.remove(); });
  const skip=el=>el.classList.contains("ghead")||el.classList.contains("iso-section")||el.classList.contains("compete-grid");
  SH.diger.els=[demo].concat([...wrap.children].filter(el=>!skip(el)));
  const editing=!!(ISO_STATE.editOn||ISO_STATE.layOn);
  let C=0; try{ C=casesState().q.length; }catch(e){}
  const sheet=h("div",{class:"m-sheet",hidden:true});
  /* 12 düğme yerine 5 grup: her grup kendi alt sekmeleriyle açılır */
  const avail=k=> (k==="dekor"||k==="duzen")? info.hasBuilding : k==="tesis"? !!fac : k==="pazar"? !!market : k==="sezon"? !!seasonS : k==="mini"? !!miniS : k==="ekip"? ekipEls.length>0 : k==="pers"? persEls.length>0 : true;
  const GROUPS=[
    {k:"g_yapi", ic:"🏗", t:"Yapı", segs:[["insaat","🏗 İnşaat"],["oda","🏥 Odalar"],["tesis","🏭 Tesisler"]], acts:[["duzen","🧱 Oda düzenini aç"]]},
    {k:"g_don", ic:"🛠", t:"Donanım", segs:[["pazar","🛒 Ekipman"],["ekip","📈 Gelişim"]], acts:[["dekor","🎨 Dekor yerleştir"]]},
    {k:"g_etk", ic:"🎯", t:"Etkinlik", segs:[["sezon","🏅 Sezon"],["mini","🧰 Prosedür oyunları"],["diger","📋 Görevler"]], acts:[]}
  ].map(g=>Object.assign(g,{segs:g.segs.filter(([k])=>avail(k)), acts:g.acts.filter(([k])=>avail(k))})).filter(g=>g.segs.length||g.acts.length);
  const act=k=>{ if(k==="dekor"){ ISO_STATE.editOn=true; ISO_STATE.layOn=false; ISO_STATE.hand=null; ISO_STATE.msheet=null; draw(); return; }
    if(k==="duzen"){ ISO_STATE.layOn=true; ISO_STATE.editOn=false; ISO_STATE.hand=null; ISO_STATE.lay={sel:null}; ISO_STATE.msheet=null; draw(); return; } };
  let fab=null;
  const syncDock=()=>{ if(!fab) return; const cur=sheet.hidden? null : ISO_STATE.msheet;
    fab.querySelectorAll(".m-fab-btn").forEach(b=>{ const bk=b.dataset.k; const G=GROUPS.find(x=>x.k===bk);
      const on=!!cur && (cur===bk || !!(G && G.segs.some(sg=>sg[0]===cur))); b.classList.toggle("on",on); }); };
  function openSheet(k){ const g=GROUPS.find(G=>G.k===k||G.segs.some(sg=>sg[0]===k)); let key=k;
    ISO_STATE.mseg=ISO_STATE.mseg||{};
    if(g && k===g.k){ const last=ISO_STATE.mseg[g.k]; key= g.segs.some(sg=>sg[0]===last)? last : (g.segs[0]||[null])[0]; }
    if(g && key) ISO_STATE.mseg[g.k]=key;
    const d= key? SH[key] : null; if(!d && !(g&&g.acts.length)) return; ISO_STATE.msheet= key||k;
    const segBar= g&&g.segs.length>1? h("div",{class:"m-seg",role:"tablist"}, g.segs.map(([sk,st])=>h("button",{class:"m-seg-b"+(sk===key?" on":""),role:"tab","aria-selected":sk===key?"true":"false",onclick:()=>openSheet(sk)},st))) : null;
    const actBar= g&&g.acts.length? h("div",{class:"m-seg-acts"}, g.acts.map(([ak,at])=>h("button",{class:"btn sm",onclick:()=>act(ak)},at))) : null;
    sheet.replaceChildren(h("div",{class:"m-sheet-head"+(segBar?" has-seg":"")}, h("span",{class:"grab","aria-hidden":"true"}), h("b",null, g? g.ic+" "+g.t : d.t), h("button",{class:"btn sm ghost",onclick:()=>{ ISO_STATE.msheet=null; sheet.hidden=true; syncDock(); }},"✕"), segBar),
      h("div",{class:"m-sheet-body"}, actBar, ...(d? d.els.filter(Boolean) : [])));
    if(key==="kasa")updateCashPanel(sheet.querySelector(".cash-panel"));
    sheet.hidden=false; sheet.scrollTop=0; syncDock(); }
  const B=[["hasta","🚑","Hastalar"],["pers","👥","Personel"]].filter(([k])=>avail(k)).concat(GROUPS.map(g=>[g.k,g.ic,g.t]));
  fab = editing? null : h("div",{class:"m-fab m-dock"}, B.map(([k,ic,t])=>h("button",{class:"m-fab-btn"+(k==="hasta"&&C?" alert":""),"data-k":k,"aria-label":t+(k==="hasta"&&C?` (${C} hasta)`:""),onclick:()=>{
      const G=GROUPS.find(x=>x.k===k);
      const isCur=!sheet.hidden && (ISO_STATE.msheet===k || !!(G && G.segs.some(sg=>sg[0]===ISO_STATE.msheet)));
      if(isCur){ ISO_STATE.msheet=null; sheet.hidden=true; syncDock(); return; }
      if(G && !G.segs.length && G.acts.length===1){ act(G.acts[0][0]); return; } openSheet(k); }},
      h("span",{class:"ic","aria-hidden":"true"},ic), h("span",{class:"lb"},t), (k==="hasta"&&C)? h("span",{class:"bd"},String(C)) : null)));
  let DRT=0; try{ DRT=info.hasBuilding? clinicDirt() : 0; }catch(e){}
  const hud=h("div",{class:"m-hud"}, h("span",{class:"m-chip"},"🪙 "+fmt(S.coins)), DRT>=40? h("button",{class:"m-chip warn",onclick:()=>openSheet("pers")},`🧹 ${dirtLabel(DRT)} · temizle`) : null,
    info.hasBuilding? h("button",{class:"m-chip gold",onclick:()=>openSheet("kasa")},info.pending>0?"Kasa · "+fmt(info.pending)+" jeton":"Klinik kasası") : null);
  wrap.replaceChildren(h("div",{class:"m-map"}, isoWrap), hud, fab, sheet);
  if(!info.hasBuilding && !ISO_STATE._autoIns){ ISO_STATE._autoIns=true; ISO_STATE.msheet="insaat"; }
  if(ISO_STATE.sel && ISO_STATE.sel!==ISO_STATE._msel && !editing){ ISO_STATE.msheet="oda"; }
  ISO_STATE._msel=ISO_STATE.sel;
  if(!editing && ISO_STATE.msheet && SH[ISO_STATE.msheet]) openSheet(ISO_STATE.msheet);
}
applyViewMode();

/* ---------- eğlence: başlangıç yolu, günlük çark, konfeti, prestij yıldızları ---------- */
function reduceMotion(){ return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
function confetti(n){ if(reduceMotion()) return; n=n||70; const box=h("div",{class:"confetti","aria-hidden":"true"}); const cols=["#e74c3c","#f1c40f","#2ecc71","#3498db","#9b59b6","#ff7f50","#1abc9c"];
  for(let i=0;i<n;i++){ const s=document.createElement("i"); s.style.left=(Math.random()*100)+"%"; s.style.background=cols[i%cols.length]; s.style.animationDelay=(Math.random()*.35)+"s"; s.style.animationDuration=(1.3+Math.random()*1.1)+"s"; s.style.setProperty("--dx",(Math.random()*180-90)+"px"); s.style.setProperty("--rot",(Math.random()*720-360)+"deg"); box.append(s); }
  document.body.append(box); setTimeout(()=>box.remove(),2800); }
const QUESTS=[
 {id:"q1",t:"İlk oyununu bitir",r:60,ok:()=>S.games>=1,go:"quiz"},
 {id:"q2",t:"Kliniğin için bir arsa satın al",r:80,ok:()=>S.clinic.landTier>=0,go:"clinic"},
 {id:"q3",t:"Kliniğini inşa et (1. aşama)",r:100,ok:()=>S.clinic.buildTier>=1,go:"clinic"},
 {id:"q4",t:"Klinik gelirini topla",r:60,ok:()=>(S.clinic.totalClaimed||0)>0,go:"clinic"},
 {id:"q5",t:"Kendi kliniğinde ilk hasta vakasını tamamla",r:80,ok:()=>!!(S.cases&&S.cases.solved>=1),go:"clinic"},
 {id:"q6",t:"Bir ekipman satın al",r:80,ok:()=>Object.entries(S.clinic.owned||{}).some(([k,v])=>k!=="starter"&&v>0),go:"clinic"},
 {id:"q7",t:"Kliniğine bir dekor yerleştir",r:60,ok:()=>(S.clinic.decor||[]).length>=1,go:"clinic"},
 {id:"q8",t:"Bir ekipmanı geliştir",r:100,ok:()=>Object.values(S.clinic.lv||{}).some(v=>v>=2),go:"clinic"},
 {id:"q9",t:"Bir deneme sınavını bitir",r:120,ok:()=>!!(S.bests&&S.bests.exam!=null),go:"exam"},
 {id:"q10",t:"İnşaatta 2. aşamaya ulaş",r:150,ok:()=>S.clinic.buildTier>=2,go:"clinic"}
];
function questCard(){
  S.quest=S.quest||{c:{}}; const i=QUESTS.findIndex(q=>!S.quest.c[q.id]); if(i<0) return null; const q=QUESTS[i], done=q.ok();
  return h("section",{class:"panel quest-card"+(done?" done":"")},
    h("div",{class:"quest-top"}, h("b",null,"🧭 Başlangıç yolu"), h("span",{class:"small muted"},`${i}/${QUESTS.length} adım`)),
    h("div",{class:"quest-bar"}, h("i",{style:{width:(100*i/QUESTS.length)+"%"}})),
    h("p",{class:"quest-t"}, (done?"✅ ":"➡️ ")+q.t),
    h("div",{class:"row",style:{gap:"8px",alignItems:"center"}},
      done? h("button",{class:"btn",onclick:()=>{ S.quest.c[q.id]=Date.now(); S.coins+=q.r; save(); pushBoard(); confetti(); toast(`🎁 +${q.r} jeton!`+(i+1===QUESTS.length?" Başlangıç yolunu tamamladın! 🎉":"")); home(); }},`🎁 Ödülü al · +${q.r}`)
          : h("button",{class:"btn ghost",onclick:()=>{ q.go==="clinic"? clinic() : start(q.go); }}, q.go==="clinic"?"Kliniğe git":"Oyna"),
      h("span",{class:"small muted"},`Ödül: 🪙 ${q.r}`)));
}
const SPIN=[
 {t:"40 jeton",ic:"🪙",w:30,c:"#ffe082",f:()=>{ S.coins+=40; }},
 {t:"Bedava ipucu",ic:"💡",w:12,c:"#b3e5fc",f:()=>{ S.inv.hint=(S.inv.hint||0)+1; }},
 {t:"80 jeton",ic:"🪙",w:24,c:"#ffd54f",f:()=>{ S.coins+=80; }},
 {t:"Sürpriz dekor",ic:"🎁",w:10,c:"#f8bbd0",f:()=>{ const pool=Object.keys(DECOR).filter(k=>DECOR[k].rk<=clinicRank().i); const k=pool[Math.floor(Math.random()*pool.length)]; S.clinic.decorInv=S.clinic.decorInv||{}; S.clinic.decorInv[k]=(S.clinic.decorInv[k]||0)+1; return "Sürpriz dekor: "+DECOR[k].t; }},
 {t:"150 jeton",ic:"💰",w:10,c:"#ffca28",f:()=>{ S.coins+=150; }},
 {t:"+10 saniye",ic:"⏱️",w:8,c:"#c8e6c9",f:()=>{ S.inv.time=(S.inv.time||0)+1; }},
 {t:"Çift jeton (sonraki oyun)",ic:"✨",w:4,c:"#d1c4e9",f:()=>{ S.doubleNext=true; }},
 {t:"300 jeton",ic:"🏆",w:2,c:"#ff8a65",f:()=>{ S.coins+=300; }}
];
function spinCard(){
  const today=new Date().toDateString(); const studied=studyToday()>=10; const can=S.spinDay!==today && studied; const R=46, seg=360/SPIN.length;
  const wheel=sv("g",{class:"spin-wheel"});
  SPIN.forEach((p,i)=>{ const a0=(i*seg-90)*Math.PI/180, a1=((i+1)*seg-90)*Math.PI/180;
    wheel.append(sv("path",{d:`M50,50 L${(50+R*Math.cos(a0)).toFixed(2)},${(50+R*Math.sin(a0)).toFixed(2)} A${R},${R} 0 0 1 ${(50+R*Math.cos(a1)).toFixed(2)},${(50+R*Math.sin(a1)).toFixed(2)} Z`,fill:p.c,stroke:"#fff","stroke-width":1}));
    const am=((i+.5)*seg-90)*Math.PI/180; wheel.append(sv("text",{x:(50+R*.66*Math.cos(am)).toFixed(1),y:(50+R*.66*Math.sin(am)+3.5).toFixed(1),"text-anchor":"middle","font-size":"10"},p.ic)); });
  const svgW=sv("svg",{viewBox:"0 0 100 100",class:"spin-svg",role:"img","aria-label":"Şans çarkı"}, sv("circle",{cx:50,cy:50,r:49,fill:"#6d4c41"}), wheel, sv("circle",{cx:50,cy:50,r:8,fill:"#fff",stroke:"#bdbdbd"}), sv("polygon",{points:"50,1 44.5,12 55.5,12",fill:"#e53935",stroke:"#fff","stroke-width":1}));
  const res=h("p",{class:"small spin-res"}, can? "Bugünkü çevirme hakkın hazır!" : S.spinDay===today? "Bugün çevirdin; yarın yine gel. 🎡" : `Çarkı açmak için bugün 10 soru çöz (${studyToday()}/10).`);
  const btn=h("button",{class:"btn",disabled:!can,onclick:()=>{
    if(S.spinDay===today) return; btn.disabled=true;
    const tot=SPIN.reduce((a,p)=>a+p.w,0); let r=Math.random()*tot, k=0; while(r>SPIN[k].w){ r-=SPIN[k].w; k++; }
    S.spinDay=today; save();
    const target=360*5+(360-(k+.5)*seg); wheel.style.transformOrigin="50px 50px"; wheel.style.transition=reduceMotion()?"none":"transform 3s cubic-bezier(.17,.67,.2,1)";
    requestAnimationFrame(()=>{ wheel.style.transform=`rotate(${target}deg)`; });
    setTimeout(()=>{ const extra=SPIN[k].f(); save(); pushBoard(); const label=extra||SPIN[k].t; res.textContent=`Kazandın: ${SPIN[k].ic} ${label}!`; confetti(50); toast(`🎡 ${SPIN[k].ic} ${label}`); }, reduceMotion()?60:3150);
  }}, can?"🎡 Çevir": S.spinDay===today? "Yarın tekrar" : "🔒 10 soru çöz");
  return h("section",{class:"panel spin-card"}, h("div",{class:"spin-row"}, svgW, h("div",null, h("b",null,"🎡 Günlük şans çarkı"), res, btn)));
}
function clinicStars(){ const r=clinicRank(); if(r.i<CLINIC_RANKS.length-1) return 0; const last=CLINIC_RANKS[CLINIC_RANKS.length-1]; return Math.min(30, 1+Math.floor(Math.max(0,(S.clinic.invested||0)-last.spent)/15000)); }
function simplifyClinic(wrap, hasBuilding){
  const panels=[...wrap.querySelectorAll(".clinic-panel")];
  const byTitle=t=>panels.find(p=>{ const e=p.querySelector("h2"); return e && e.textContent.trim().startsWith(t); });
  ["Uzmanlık puanların","Klinik gelişim yolu","Kliniğindeki ekipmanlar"].forEach(t=>{ const p=byTitle(t); if(p) p.remove(); });
  if(IS_M()) return;
  const market=byTitle("Ekipman pazarı"), income=byTitle("Günlük klinik geliri"), tasks=byTitle("Günlük görevler"), rules=byTitle("Ekonomi kuralları"), dev=wrap.querySelector(".clinic-development");
  [market,income,tasks,rules,dev].forEach(e=>{ if(e) e.remove(); });
  wrap.querySelectorAll(".clinic-columns").forEach(c=>{ if(!c.querySelector(".clinic-panel")) c.remove(); });
  ISO_STATE.acc=ISO_STATE.acc||{};
  const acc=(key,title,el,def)=>{ if(!el) return null; const open = (key in ISO_STATE.acc)? ISO_STATE.acc[key] : !!def;
    const d=h("details",{class:"clinic-acc"}, h("summary",null,title), el); if(open) d.open=true; d.addEventListener("toggle",()=>{ ISO_STATE.acc[key]=d.open; }); return d; };
  const group=h("div",{class:"clinic-accs"}, acc("market","🛒 Ekipman pazarı",market,false), acc("tasks","📅 Günlük görevler",tasks,false), acc("income","💰 Gelir ayrıntıları",income,false), acc("rules","ℹ️ Nasıl çalışır?",rules,false));
  const isoS=wrap.querySelector(".iso-section"); if(isoS) isoS.before(studyChip());
  const anchor=wrap.querySelector(".fac-sec")||wrap.querySelector(".compete-grid")||wrap.querySelector(".iso-section");
  const isoSec=wrap.querySelector(".iso-section"); if(dev && isoSec){ const chip=wrap.querySelector(".study-chip"); isoSec.after(dev); }
  if(anchor) anchor.after(group); else wrap.append(group);
}
/* ---------- klinik sayfası sekmeleri ---------- */
function tabifyClinic(wrap){
  if(wrap.querySelector(".ctabs")) return;
  if(typeof IS_M==="function" && IS_M()) return;
  const pick=sel=>[...wrap.querySelectorAll(sel)];
  const G={
    klinik:{ic:"🏥",t:"Kliniğim",els:pick(".ev-card, .iso-section, .clinic-development, .iso-panel, .room-panel, .case-card, .case-sec, .cases, .mini-sec, .pr-sec, .fac-sec, .clinic-accs")},
    pers:{ic:"👥",t:"Personel",els:pick(".staff-sec, .hyg-sec, .desk-sec")},
    ekip:{ic:"📈",t:"Gelişim",els:pick(".auto-sec, .res-sec, .theme-sec, .quest-card, .spin-card")},
    yaris:{ic:"🏅",t:"Sezon ve yarış",els:pick(".season-sec, .compete-grid, .compete-sec, .league-card")}
  };
  const caseRow=wrap.querySelector(".case-row");
  if(caseRow){ const host=caseRow.closest("section,.panel,.clinic-panel")||caseRow.parentElement;
    if(host && !G.klinik.els.includes(host)) G.klinik.els.unshift(host); }
  const used=new Set(); Object.values(G).forEach(g=>g.els.forEach(e=>used.add(e)));
  const rest=[...wrap.children].filter(e=>!used.has(e) && !e.classList.contains("ghead") && !e.classList.contains("demo-tools") && e.tagName!=="H1");
  if(!G.klinik.els.length) return;
  G.klinik.els=G.klinik.els.concat(rest.filter(e=>e.classList.contains("clinic-columns")||e.classList.contains("clinic-panel")));
  const keys=Object.keys(G).filter(k=>G[k].els.length);
  if(keys.length<2) return;
  const panels={}; keys.forEach(k=>{ const box=h("div",{class:"ctab-panel",hidden:true}); G[k].els.forEach(e=>box.append(e)); panels[k]=box; });
  const cur=ISO_STATE.ctab && keys.includes(ISO_STATE.ctab)? ISO_STATE.ctab : keys[0];
  const bar=h("div",{class:"ctabs"}, keys.map(k=>h("button",{class:"ctab"+(k===cur?" on":""),onclick:()=>{
      ISO_STATE.ctab=k; bar.querySelectorAll(".ctab").forEach((b,i)=>b.classList.toggle("on",keys[i]===k));
      keys.forEach(x=>{ panels[x].hidden = x!==k; }); }},`${G[k].ic} ${G[k].t}`)));
  tidyKlinik(panels.klinik);
  panels[cur].hidden=false;
  const head=wrap.querySelector(".ghead");
  if(head) head.after(bar); else wrap.prepend(bar);
  keys.forEach(k=>bar.after(panels[k]));
  // doğru sırayla yerleştir
  let prev=bar; keys.forEach(k=>{ prev.after(panels[k]); prev=panels[k]; });
}

/* Kliniğim sekmesini sadeleştir: harita ve acil hastalar açık, gerisi başlık altında */
function tidyKlinik(panel){
  if(!panel) return;
  ISO_STATE.acc=ISO_STATE.acc||{};
  const q=sel=>panel.querySelector(sel);
  const iso=q(".iso-section"), roomP=q(".iso-panel")||q(".room-panel");
  const caseEl=(panel.querySelector(".case-row")||{}).closest? panel.querySelector(".case-row").closest("section,.clinic-panel") : null;
  const dev=q(".clinic-development"), fac=q(".fac-sec"), accs=q(".clinic-accs"), mini=q(".mini-sec"), evc=q(".ev-card"), prs=q(".pr-sec");
  const wrapAcc=(key,title,el,def)=>{ if(!el) return null; const open=(key in ISO_STATE.acc)? ISO_STATE.acc[key] : !!def;
    const d=h("details",{class:"clinic-acc"}, h("summary",null,title), el); d.open=open;
    d.addEventListener("toggle",()=>{ ISO_STATE.acc[key]=d.open; }); return d; };
  const inner=[];
  if(accs){ [...accs.children].forEach(d=>{ if(d.tagName==="DETAILS"){ const sum=d.querySelector("summary"); if(sum) inner.push(d); } }); accs.remove(); }
  const parts=[evc, iso, caseEl, mini, roomP,
    wrapAcc("dev","🏗 Arsa ve inşaat",dev,false),
    wrapAcc("fac",facCityInfo().sec,fac,false),
    wrapAcc("pr","🏢 Şubeler ve prestij",prs,false)].filter(Boolean).concat(inner);
  panel.replaceChildren(...parts);
}

/* ---------- eğitim önce: günlük çalışma hedefi, seri, klinik verimi ---------- */
const STUDY_GOAL=20;
function studyToday(){ try{ resetDaily(); }catch(e){} return (S.daily&&S.daily.q)||0; }
function studyMult(){ const n=studyToday(); return n>=40?1.1 : n>=STUDY_GOAL?1 : 0.5+0.5*(n/STUDY_GOAL); }
function studyTick(ok){
  resetDaily(); S.daily.q=(S.daily.q||0)+1; if(ok) S.daily.qc=(S.daily.qc||0)+1;
  if(S.daily.q===STUDY_GOAL && !S.daily.goalDone){
    S.daily.goalDone=true; const today=new Date().toDateString(), y=new Date(Date.now()-86400000).toDateString();
    S.streak=S.streak||{n:0,last:""}; S.streak.n = S.streak.last===y? S.streak.n+1 : (S.streak.last===today? S.streak.n : 1); S.streak.last=today;
    S.streak.best=Math.max(S.streak.best||0,S.streak.n);
    const reward=50+10*Math.min(10,S.streak.n); S.coins+=reward;
    setTimeout(()=>{ try{ confetti(); toast(`📚 Günlük hedef tamam! 🔥 ${S.streak.n} günlük seri · +${reward} jeton`); }catch(e){} },400);
  }
}
function streakNow(){ const s=S.streak; if(!s) return 0; const today=new Date().toDateString(), y=new Date(Date.now()-86400000).toDateString(); return (s.last===today||s.last===y)? s.n : 0; }
/* ---------- 🩺 DEFNE HOCA'NIN AKILLI TEKRAR REÇETESİ ---------- */
function coachWeakMods(){
  const practiced=MODS.map(m=>{ const st=S.stats&&S.stats[m.id]; return (st&&st.a>=2)? {id:m.id,name:m.name,acc:Math.round(100*st.c/st.a),a:st.a} : null; }).filter(Boolean).sort((a,b)=>a.acc-b.acc||b.a-a.a);
  if(practiced.length>=2) return practiced.slice(0,2);
  const unp=MODS.filter(m=>SEL.has(m.id)&&!practiced.some(p=>p.id===m.id)).slice(0,2-practiced.length).map(m=>({id:m.id,name:m.name,acc:null,a:0}));
  return practiced.concat(unp);
}
function openCoachRx(after){
  const wMods=coachWeakMods().map(x=>x.id);
  const weakItems=shuffle(Object.keys(S.weak||{}).map(id=>BYID[id]).filter(x=>x&&(x.o||x.src))).slice(0,3).map(x=>x.src?imgQuestion(x):x);
  const usedIds=new Set(weakItems.map(x=>x.id));
  let modPool=shuffle(P.mcq.filter(q=>wMods.includes(q.m)&&!usedIds.has(q.id)));
  if(modPool.length<5-weakItems.length) modPool=modPool.concat(shuffle(P.mcq.filter(q=>!usedIds.has(q.id))));
  const qs=weakItems.concat(modPool.slice(0,5-weakItems.length)).slice(0,5);
  if(!qs.length){ toast("Soru havuzu bulunamadı."); return; }
  let i=0, ok=0; const body=h("div",{class:"mini-body"});
  const m=miniBox("🩺 Defne Hoca'nın Tekrar Reçetesi",body,()=>{ after&&after(); });
  const show=()=>{
    if(i>=qs.length){
      resetDaily(); const first=!S.daily.rxDone; S.daily.rxDone=true;
      const xp=Math.round(ok*(first?22:8)), coins=ok*(first?10:3)+(first&&ok>=4?25:0);
      if(xp>0) S.xp+=xp; if(coins>0){ S.coins+=coins; S.daily.gameCoins=(S.daily.gameCoins||0)+coins; }
      try{ if(ok>=4){ confetti(55); sfx("up"); } else sfx("ok"); liveCoins(); }catch(e){}
      save(); try{ pushBoard(); }catch(e){}
      body.replaceChildren(h("div",{class:"mini-res"},
        h("div",{class:"mini-score "+(ok>=4?"good":ok>=3?"ok":"bad")},`${ok} / ${qs.length}`),
        h("div",{class:"cr-bubble"}, h("span",{class:"cr-av"},"👩‍🏫"), h("p",null, ok>=4? "Harika iş çıkardın! Zorlandığın konuları pekiştirerek kalıcı öğrenmeyi sağladın." : "Eksik noktaları görmek en büyük kazançtır; açıklamaları hatırlayıp yarın yine tekrar edelim.")),
        h("p",{class:"small"},`Ödül: ⭐ +${xp} XP${first?" (1,5× reçete bonusu)":""} · 🪙 +${coins} jeton`),
        h("button",{class:"btn",onclick:()=>{ m.remove(); after&&after(); if(CUR_TAB==="home") home(); }},"Tamam")));
      return;
    }
    const q=qs[i], opts=shuffle(q.o.map((t,j)=>({t,ok:j===0}))), fb=h("div",{class:"id-fb"});
    const wLeft=S.weak&&S.weak[q.id];
    const btns=opts.map((o)=>h("button",{class:"mini-item",onclick:()=>{
      btns.forEach(b=>b.disabled=true); const right=opts.find(x=>x.ok);
      btns.forEach((b,k)=>{ if(opts[k].ok) b.classList.add("id-right"); else if(opts[k]===o) b.classList.add("id-wrong"); });
      if(o.ok) ok++;
      try{ rec(BYID[q.id]||q,o.ok); }catch(e){}
      const rem=S.weak&&S.weak[q.id];
      fb.replaceChildren(
        h("p",{class:"small "+(o.ok?"id-ok":"id-no")}, o.ok? ("✓ Doğru!"+(wLeft? (rem? " (Pekiştirme 1/2 tamam — 1 doğru daha kaldı)" : " (2/2 pekiştirildi, zayıf listesinden temizlendi! ✨)") : "")) : "✗ Doğrusu: "+right.t),
        q.e? h("p",{class:"small muted"},q.e) : null,
        h("button",{class:"btn sm",onclick:()=>{ i++; show(); }}, i+1<qs.length?"Sonraki soru →":"Reçeteyi tamamla"));
    }},o.t));
    body.replaceChildren(
      h("p",{class:"small muted"},`Reçete ${i+1}/${qs.length} · ${MOD[q.m]?MOD[q.m].name:""}`+(wLeft?` · 🔁 Pekiştirme bekleyen soru`:"")),
      q.img? h("img",{class:"id-qimg",src:q.img,alt:"Soru görseli"}) : null,
      h("p",{class:"mini-task"},q.q),
      h("div",{class:"ev-opts"},btns), fb);
  };
  show();
}
function coachCard(){
  try{ resetDaily(); }catch(e){}
  const done=!!(S.daily&&S.daily.rxDone);
  const wm=coachWeakMods();
  const weakCnt=Object.keys(S.weak||{}).filter(id=>BYID[id]&&(BYID[id].o||BYID[id].src)).length;
  return h("section",{class:"panel rx-card"+(done?" done":"")},
    h("div",{class:"quest-top"}, h("b",null,"🩺 Defne Hoca'nın Tekrar Reçetesi"), h("span",{class:"small muted"}, done?"✅ Bugün tamam":"1,5× XP")),
    h("p",{class:"small muted",style:{margin:"6px 0"}}, weakCnt>0
      ? `Pekiştirme bekleyen ${weakCnt} yanlış sorun var (kalıcı ustalık için 2 kez doğru bilinmeli).`
      : "En çok zorlandığın veya az çalıştığın konulardan 5 soruluk akıllı günlük reçete."),
    wm.length? h("div",{class:"rx-tags"}, wm.map(m=>h("span",{class:"rx-tag"}, `${SHORT[m.id]||m.name}${m.acc!=null?` · %${m.acc}`:" · yeni"}`))) : null,
    h("button",{class:"btn"+(done?" ghost sm":""),onclick:()=>openCoachRx()}, done?"🩺 Ek tekrar çöz":"🩺 5 soruluk reçeteyi başlat (1,5× XP)"));
}
function studyGoalCard(){
  const n=studyToday(), pct=Math.min(100,100*n/STUDY_GOAL), m=studyMult(), st=streakNow();
  return h("section",{class:"panel study-card"+(n>=STUDY_GOAL?" done":"")},
    h("div",{class:"quest-top"}, h("b",null,"📚 Günlük çalışma hedefi"), h("span",{class:"streak"+(st?" on":"")}, st? `🔥 ${st} gün` : "🔥 seri yok")),
    h("div",{class:"quest-bar study"}, h("i",{style:{width:pct+"%"}})),
    h("p",{class:"quest-t"}, n>=STUDY_GOAL? `✅ ${n} soru çözdün. Kliniğin %${Math.round(m*100)} verimle çalışıyor!` : `${n}/${STUDY_GOAL} soru · Kliniğin şu an %${Math.round(m*100)} verimle çalışıyor`),
    h("p",{class:"small muted"}, n>=STUDY_GOAL? (n<40? "40 soruya ulaşırsan klinik %110 verimle çalışır." : "Bugün tam verimdesin. Yarın seriyi sürdürmeyi unutma!") : "Aşağıdaki OYNA ile soru çöz; hedefe ulaşınca seri ödülü kazanırsın, klinik geliri ve günlük çark da açılır."));
}
function studyChip(){ const n=studyToday(), m=studyMult();
  return h("button",{class:"study-chip"+(m<1?" low":""),onclick:()=>start("quiz"),title:"Soru çöz, kliniğin verimi artsın"}, `📚 Bugün ${n}/${STUDY_GOAL} soru · klinik verimi %${Math.round(m*100)}`+(m<1?" · çözmek için dokun":"")); }

/* ---------- sınıf kodu girişi ---------- */
const GATE_HASH="1e3392-7f3eacd5";
function gateHash(str){ let h1=0xdeadbeef^7, h2=0x41c6ce57^7; for(let i=0;i<str.length;i++){ const ch=str.charCodeAt(i); h1=Math.imul(h1^ch,2654435761); h2=Math.imul(h2^ch,1597334677); }
  h1=Math.imul(h1^(h1>>>16),2246822507); h1^=Math.imul(h2^(h2>>>13),3266489909); h2=Math.imul(h2^(h2>>>16),2246822507); h2^=Math.imul(h1^(h1>>>13),3266489909);
  return (2097151&h2).toString(16)+"-"+(h1>>>0).toString(16); }
function gateNorm(s){ return String(s||"").replace(/İ/g,"I").replace(/ı/g,"i").toUpperCase().replace(/\s+/g,""); }
function gateOk(){ try{ return localStorage.getItem("tepsi.gate")===GATE_HASH; }catch(e){ return false; } }
function gateScreen(){
  CUR_TAB=null;
  const inp=h("input",{type:"text",id:"gatecode",autocomplete:"off",autocapitalize:"characters",spellcheck:"false",placeholder:"Sınıf kodu","aria-label":"Sınıf kodu"});
  const msg=h("p",{class:"small gate-msg","aria-live":"polite"});
  const go=()=>{ if(gateHash(gateNorm(inp.value))===GATE_HASH){ try{ localStorage.setItem("tepsi.gate",GATE_HASH); localStorage.setItem("tepsi.ck",gateHash(gateNorm(inp.value)+"|fb")); }catch(e){} if(FB.want && !accSaved()) accountScreen(); else { home(); toast("Hoş geldin! 🦷"); } } else { msg.textContent="Kod yanlış. Kodu öğretmeninden alabilirsin."; inp.select(); } };
  inp.addEventListener("keydown",e=>{ if(e.key==="Enter") go(); });
  screen(h("div",{class:"wrap narrow gate"}, h("div",{class:"gate-box"},
    h("div",{class:"gate-logo","aria-hidden":"true"},"🦷"), h("h1",null,"Tepsi"),
    h("p",{class:"muted"},"Bu oyun yalnızca sınıfımızın öğrencilerine açıktır. Öğretmeninin verdiği sınıf kodunu gir."),
    inp, h("button",{class:"btn",onclick:go},"Giriş yap"), msg)));
  setTimeout(()=>inp.focus(),50);
}

/* ---------- Firebase: sınıf hesabı, bulut kaydı, sınıf tablosu, öğretmen paneli ---------- */
const FB_CONFIG={apiKey:"AIzaSyD-EbQfCanYPlRFjh12YipXVqPXchfLHQk",authDomain:"tepsi-1b2cb.firebaseapp.com",projectId:"tepsi-1b2cb",storageBucket:"tepsi-1b2cb.firebasestorage.app",messagingSenderId:"116373282940",appId:"1:116373282940:web:76a84a729ee55a0a9f69f9"};
const TEACHER_HASH="88418-193714d7";
const FB={want:false, ready:false, db:null, uid:null, acc:null, pub:null, ck:null, err:null, lastPush:0};
try{ FB.want = !DEMO && (/github\.io$/.test(location.hostname) || localStorage.getItem("tepsi.fbforce")==="1"); }catch(e){}
function accSaved(){ try{ return !!JSON.parse(localStorage.getItem("tepsi.acc")||"null"); }catch(e){ return false; } }
function fbLoadScripts(){ const base="https://www.gstatic.com/firebasejs/10.12.2/";
  return ["firebase-app-compat.js","firebase-auth-compat.js","firebase-firestore-compat.js"].reduce((p,f)=>p.then(()=>new Promise((res,rej)=>{ if(window.firebase && f!=="firebase-app-compat.js" && ((f.includes("auth")&&firebase.auth)||(f.includes("firestore")&&firebase.firestore))) return res(); const s=document.createElement("script"); s.src=base+f; s.onload=res; s.onerror=()=>rej(new Error("Bağlantı kurulamadı.")); document.head.append(s); })), Promise.resolve()); }
let fbInitP=null;
function fbInit(){ if(!FB.want) return Promise.resolve(false); if(FB.ready) return Promise.resolve(true); if(fbInitP) return fbInitP;
  fbInitP=(window.firebase && firebase.apps? Promise.resolve() : fbLoadScripts()).then(()=>{ if(!firebase.apps.length) firebase.initializeApp(FB_CONFIG); FB.db=firebase.firestore(); return firebase.auth().signInAnonymously(); })
    .then(cred=>{ FB.uid=(cred&&cred.user&&cred.user.uid)||((firebase.auth().currentUser||{}).uid)||null; FB.ready=true; FB.err=null; return true; })
    .catch(e=>{ FB.err=String((e&&e.message)||e); fbInitP=null; console.warn("Firebase",e); return false; });
  return fbInitP; }
function fbCls(){ return FB.db.collection("classes").doc(FB.ck); }
function fbKeys(nick,pin){ const ck=localStorage.getItem("tepsi.ck")||""; const n=gateNorm(nick);
  return {ck, acc:gateHash(ck+"|"+n+"|"+pin)+gateHash(n+"|"+pin+"|a"), pub:gateHash(ck+"|"+n+"|pub")}; }
function applyRestored(cloud){
  S=Object.assign(freshProfile(), cloud);
  try{ S.clinic=Object.assign(freshClinic(), (S.clinic&&typeof S.clinic==="object")?S.clinic:{}); S.clinic.owned=Object.assign({},S.clinic.owned||{});
    S.clinic.skill=Object.assign({surgery:0,endo:0,perio:0,implant:0,prostho:0},S.clinic.skill||{}); S.clinic.skillSeen=Object.assign({},S.clinic.skillSeen||{});
    if(!Number.isFinite(Number(S.clinic.landTier))) S.clinic.landTier=-1; if(!Number.isFinite(Number(S.clinic.buildTier))) S.clinic.buildTier=0;
    S.daily=Object.assign(freshDaily(),S.daily||{}); S.daily.claimed=Object.assign({},S.daily.claimed||{}); if(S.daily.day!==localDayKey()) S.daily=freshDaily(); }catch(e){}
  S.inv=Object.assign({hint:0,half:0,time:0,shield:0,double:0},S.inv||{});
  S.owned=Object.assign({avatar:["🦷"],title:[""],theme:["nane"]},S.owned||{});
  SEL=new Set((S.sel||[]).filter(id=>MOD[id])); if(!SEL.size) MODS.forEach(m=>SEL.add(m.id));
  try{ applyTheme(); }catch(e){} }
function fbSummary(){ const lv=levelOf(S.xp); const mods={}; Object.entries(S.stats||{}).forEach(([m,st])=>{ if(st&&st.a) mods[m]=[st.a,st.c]; });
  let L={pts:0,tier:0}; try{ L=leagueState(); }catch(e){}
  return {nick:String(S.nick||"Adsız").slice(0,24), xp:S.xp||0, level:lv.title, games:S.games||0, avatar:S.avatar||"🦷", title:S.title||"",
    acc:S.answered?Math.round(100*S.correct/S.answered):0, answered:S.answered||0, week:weekKey(), weekPts:L.pts||0, tier:L.tier||0,
    rep:clinicRep(), snap:clinicSnap(), streak:streakNow(), today:studyToday(), day:new Date().toDateString(), mods, updatedAt:Date.now()}; }
let fbTimer=null;
let fbFirstQ=0;
function fbQueue(){ if(!FB.want||DEMO||!FB.acc) return; const now=Date.now(); if(!fbFirstQ) fbFirstQ=now;
  clearTimeout(fbTimer); const wait=Math.max(0,Math.min(4000,fbFirstQ+12000-now)); fbTimer=setTimeout(()=>{ fbFirstQ=0; fbTimer=null; fbPushNow(); },wait); }
function fbFlush(){ if(!FB.acc||DEMO) return; clearTimeout(fbTimer); fbTimer=null; fbFirstQ=0; fbForce=true; fbPushNow(); }
try{ document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="hidden") fbFlush(); }); window.addEventListener("pagehide",fbFlush); }catch(e){}
function fbBytes(t){ try{ return new TextEncoder().encode(t).length; }catch(e){ return t.length*2; } }
function fbSaveStr(){ let str=JSON.stringify(S); if(str.length<300000 || fbBytes(str)<900000) return str;
  const c=JSON.parse(str); c.seen={}; c.activity=[]; str=JSON.stringify(c); if(fbBytes(str)<900000) return str;
  c.weak={}; c.clinic=Object.assign({},c.clinic,{decor:(c.clinic&&c.clinic.decor||[]).slice(0,40)}); return JSON.stringify(c); }
let fbBusy=false, fbAgain=false, fbLastSum="", fbLastSumAt=0, fbLastSave="", fbLastSaveAt=0, fbForce=false, fbLater=null;
async function fbPushNow(){ if(!FB.acc||DEMO) return; if(!FB.ready){ const ok=await fbInit(); if(!ok) return; }
  if(fbBusy){ fbAgain=true; return; } fbBusy=true; let err=null; const now=Date.now(); const force=fbForce; fbForce=false; let pending=false;
  try{ const sum=JSON.parse(JSON.stringify(fbSummary())); const cmp=Object.assign({},sum); delete cmp.updatedAt; const key=JSON.stringify(cmp);
    if(key!==fbLastSum){ if(force || now-fbLastSumAt>=60000){
        try{ await fbCls().collection("players").doc(FB.pub).set(sum); }
        catch(e1){ if(!/permission|insufficient/i.test(String(e1&&e1.message||e1))) throw e1;
          /* Firebase kuralları yeni alanları (ör. bossWk/bossDmg) henüz tanımıyorsa yalnızca izinli alanlarla yaz */
          const OK=['nick','xp','level','games','avatar','title','acc','answered','week','weekPts','tier','rep','snap','streak','today','day','mods','updatedAt'];
          const lite={}; OK.forEach(k=>{ if(sum[k]!==undefined) lite[k]=sum[k]; }); await fbCls().collection("players").doc(FB.pub).set(lite); FB.rulesOld=true; }
        fbLastSum=key; fbLastSumAt=Date.now(); } else pending=true; } }
  catch(e){ err=e; console.warn("Sınıf tablosu kaydı",e); }
  try{ const str=fbSaveStr(); if(str!==fbLastSave){ if(force || now-fbLastSaveAt>=180000){ await fbCls().collection("accounts").doc(FB.acc).set({nick:String(S.nick||""), save:str, v:Date.now()}); fbLastSave=str; fbLastSaveAt=Date.now(); } else pending=true; } }
  catch(e){ err=err||e; console.warn("Bulut kaydı",e); }
  if(err){ FB.err=String((err&&err.message)||err); if(/quota|exhausted|resource/i.test(FB.err)) FB.err="Firebase günlük ücretsiz kullanım sınırı doldu (gece 10:00'da sıfırlanır)."; }
  else { FB.lastPush=Date.now(); FB.err=null; }
  fbBusy=false;
  if(pending){ clearTimeout(fbLater); fbLater=setTimeout(()=>fbPushNow(),61000); }
  if(fbAgain){ fbAgain=false; fbQueue(); } }
let fbUnsub=null;
let fbRowsAt=0;
function fbListen(){ if(!FB.ready||!FB.ck||fbUnsub) return;
  fbUnsub=fbCls().collection("players").orderBy("xp","desc").limit(300).onSnapshot(snap=>{
    NET.rows=snap.docs.map(d=>Object.assign({id:d.id},d.data())).filter(r=>r.level!=="__moved"); NET.uid=FB.pub; NET.db={fb:true}; NET.readOnly=false; NET.status="ok"; fbRowsAt=Date.now(); refreshBoard();
    try{ if(CUR_TAB==="teacher" && !document.querySelector(".modal")) teacherScreen(true); }catch(e){}
  }, err=>{ console.warn(err); FB.err=String((err&&err.message)||err); NET.status="err"; fbUnsub=null; refreshBoard(); }); }
let fbRowsBusy=false;
async function fbRowsRefresh(force){ if(!FB.ready||!FB.ck||fbUnsub||fbRowsBusy) return; if(force!==true && Date.now()-fbRowsAt<(force==="view"?120000:600000)) return; fbRowsBusy=true;
  try{ const snap=await fbCls().collection("players").orderBy("xp","desc").limit(300).get();
    NET.rows=snap.docs.map(d=>Object.assign({id:d.id},d.data())).filter(r=>r.level!=="__moved"); NET.uid=FB.pub; NET.db={fb:true}; NET.readOnly=false; NET.status="ok"; fbRowsAt=Date.now(); refreshBoard(); }
  catch(e){ console.warn(e); FB.err=String((e&&e.message)||e); NET.status="err"; refreshBoard(); }
  fbRowsBusy=false; }
try{ setInterval(()=>{ if(document.visibilityState==="visible") fbRowsRefresh(["league","city"].includes(CUR_TAB)?"view":false); },60000);
  document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible") fbRowsRefresh(false); }); }catch(e){}
async function fbTeacherFetch(){ if(!FB.want) return false; FB.ck=FB.ck||localStorage.getItem("tepsi.ck"); const ok=await fbInit(); if(!ok||!FB.ck) return false;
  try{ const snap=await fbCls().collection("players").orderBy("xp","desc").limit(300).get({source:"server"});
    NET.rows=snap.docs.map(d=>Object.assign({id:d.id},d.data())).filter(r=>r.level!=="__moved"); fbRowsAt=Date.now(); NET.status="ok"; FB.err=null; fbListen(); return true; }
  catch(e){ FB.err=String((e&&e.message)||e); console.warn("Öğretmen tablosu",e); return false; } }
async function fbLogin(nick,pin){
  const ok=await fbInit(); if(!ok) throw new Error("Sunucuya bağlanılamadı. İnternetini kontrol edip tekrar dene.");
  const k=fbKeys(nick,pin); FB.ck=k.ck;
  const a=await fbCls().collection("accounts").doc(k.acc).get();
  let keepNick=null;
  if(a.exists){ let cloud=null; try{ cloud=JSON.parse(a.data().save||"null"); }catch(e){}
    if(cloud && cloud.movedTo) throw new Error(`Bu hesabın adı “${cloud.movedTo}” olarak değiştirildi. Yeni adınla ve aynı PIN ile gir.`);
    keepNick=(cloud&&cloud.nick)||a.data().nick||null;
    if(cloud && (cloud.xp||0) >= (S.xp||0)) applyRestored(cloud); }
  else { const p=await fbCls().collection("players").doc(k.pub).get();
    if(p.exists) throw new Error("Bu takma ad sınıfta kullanılıyor. PIN’in yanlışsa tekrar dene; yeni hesapsa başka bir ad seç."); }
  S.nick=String(keepNick||nick).trim().slice(0,24); S.onBoard=true;
  localStorage.setItem("tepsi.acc",JSON.stringify({nick:S.nick,acc:k.acc,pub:k.pub}));
  FB.acc=k.acc; FB.pub=k.pub; save(); fbForce=true; await fbPushNow(); fbRowsRefresh(true); }
async function fbBoot(){
  const ok=await fbInit(); if(!ok) return;
  let a=null; try{ a=JSON.parse(localStorage.getItem("tepsi.acc")||"null"); }catch(e){} if(!a) return;
  FB.acc=a.acc; FB.pub=a.pub; FB.ck=localStorage.getItem("tepsi.ck");
  try{ const d=await fbCls().collection("accounts").doc(FB.acc).get();
    let mv=null; try{ mv=d.exists && JSON.parse(d.data().save||"null"); }catch(e){}
    if(mv && mv.movedTo){ try{ localStorage.removeItem("tepsi.acc"); }catch(e){} FB.acc=null; toast(`Hesabın adı “${mv.movedTo}” olarak değiştirilmiş. Yeni adınla tekrar gir.`); accountScreen(); return; }
    if(d.exists && (d.data().v||0) > (S._savedAt||0)+3000){ const c=JSON.parse(d.data().save||"null");
      if(c){ applyRestored(c); try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} if(CUR_TAB==="home") home(); toast("☁️ İlerlemen buluttan yüklendi."); } } }catch(e){ console.warn(e); }
  fbRowsRefresh(true); fbQueue(); }
function fbLogout(){ ask("Hesaptan çıkılsın mı?","Bu cihazdaki ilerleme silinir; buluttaki kaydın durur. Aynı takma ad ve PIN ile istediğin zaman geri girebilirsin.","Çıkış yap",()=>{ try{ localStorage.removeItem("tepsi.acc"); localStorage.removeItem(KEY); }catch(e){} location.reload(); }); }
function accountScreen(){
  CUR_TAB=null;
  const nk=h("input",{type:"text",maxlength:"20",placeholder:"Takma ad (ör. DavyeKralı)",autocomplete:"off",spellcheck:"false","aria-label":"Takma ad"}); nk.value=S.nick||"";
  const pin=h("input",{type:"tel",inputmode:"numeric",maxlength:"4",placeholder:"4 haneli PIN",autocomplete:"off","aria-label":"PIN"});
  const msg=h("p",{class:"small gate-msg","aria-live":"polite"});
  const skip=h("button",{class:"btn ghost sm",hidden:true,onclick:()=>home()},"Şimdilik bağlantısız oyna");
  const btn=h("button",{class:"btn"},"Devam et");
  const go=async()=>{ const n=nk.value.trim(), p=pin.value.trim();
    if(n.length<3){ msg.textContent="Takma ad en az 3 harf olmalı."; return; } if(!/^\d{4}$/.test(p)){ msg.textContent="PIN 4 rakamdan oluşmalı."; return; }
    btn.disabled=true; msg.textContent="Bağlanıyor…";
    try{ await fbLogin(n,p); toast(`Hoş geldin ${S.nick}! İlerlemen buluta kaydediliyor ☁️`); home(); }
    catch(e){ msg.textContent=(e&&e.message)||"Bağlanamadı."; btn.disabled=false; if(FB.err) skip.hidden=false; } };
  btn.onclick=go; pin.addEventListener("keydown",e=>{ if(e.key==="Enter") go(); });
  screen(h("div",{class:"wrap narrow gate"}, h("div",{class:"gate-box"}, h("div",{class:"gate-logo","aria-hidden":"true"},"☁️"), h("h1",null,"Sınıf hesabın"),
    h("p",{class:"muted"},"Bir takma ad ve 4 haneli PIN belirle. Başka bir telefondan ya da bilgisayardan aynı ad ve PIN ile girersen ilerlemen kaldığı yerden devam eder. Gerçek adını yazma; PIN’ini kimseyle paylaşma."),
    nk, pin, btn, msg, skip)));
  setTimeout(()=>nk.focus(),50);
}
function renameAccount(newNick){
  const pin=h("input",{type:"tel",inputmode:"numeric",maxlength:"4",placeholder:"4 haneli PIN","aria-label":"PIN",autocomplete:"off"});
  const msg=h("p",{class:"small gate-msg","aria-live":"polite"});
  const close=()=>m.remove();
  const go=h("button",{class:"btn"},"Adımı değiştir");
  go.onclick=async()=>{ const p=pin.value.trim(); if(!/^\d{4}$/.test(p)){ msg.textContent="PIN 4 rakamdan oluşmalı."; return; }
    if(newNick.length<3){ msg.textContent="Takma ad en az 3 harf olmalı."; return; }
    go.disabled=true; msg.textContent="Değiştiriliyor…";
    try{ await fbRename(newNick,p); close(); toast(`Adın “${S.nick}” oldu. Başka cihazdan girerken yeni adını ve aynı PIN’i kullan.`); home(); }
    catch(e){ msg.textContent=(e&&e.message)||"Değiştirilemedi."; go.disabled=false; } };
  pin.addEventListener("keydown",e=>{ if(e.key==="Enter") go.onclick(); });
  const m=h("div",{class:"modal",role:"dialog","aria-modal":"true",onclick:e=>{ if(e.target===m) close(); }}, h("div",{class:"box"},
    h("h3",null,"✏️ Takma adı değiştir"), h("p",{class:"small muted"},`Yeni adın: “${newNick}”. Hesabın senin olduğunu doğrulamak için PIN’ini yaz. İlerlemen, jetonların ve kliniğin aynen kalır.`),
    pin, msg, h("div",{class:"row",style:{justifyContent:"flex-end",gap:"8px",marginTop:"10px"}}, h("button",{class:"btn ghost",onclick:close},"Vazgeç"), go)));
  document.body.append(m); setTimeout(()=>pin.focus(),50);
}
async function fbRename(newNick,pin){
  const ok=await fbInit(); if(!ok) throw new Error("Sunucuya bağlanılamadı. İnternetini kontrol et.");
  let a=null; try{ a=JSON.parse(localStorage.getItem("tepsi.acc")||"null"); }catch(e){} if(!a) throw new Error("Bu cihazda bulut hesabı yok.");
  FB.ck=FB.ck||localStorage.getItem("tepsi.ck");
  const names=[a.nick,S.nick].filter(Boolean); const k0=names.map(n=>fbKeys(n,pin)).find(k=>k.acc===a.acc);
  if(!k0) throw new Error("PIN yanlış.");
  const k1=fbKeys(newNick,pin);
  if(k1.acc===a.acc){ S.nick=newNick; a.nick=newNick; localStorage.setItem("tepsi.acc",JSON.stringify(a)); save(); await fbPushNow(); return; }
  const [p1,a1]=await Promise.all([fbCls().collection("players").doc(k1.pub).get(), fbCls().collection("accounts").doc(k1.acc).get()]);
  if(p1.exists && !((p1.data()||{}).level==="__moved")) throw new Error("Bu takma ad sınıfta kullanılıyor. Başka bir ad seç.");
  if(a1.exists){ let c=null; try{ c=JSON.parse(a1.data().save||"null"); }catch(e){} if(!(c&&c.movedTo)) throw new Error("Bu takma ad sınıfta kullanılıyor. Başka bir ad seç."); }
  const oldNick=S.nick; S.nick=newNick; FB.acc=k1.acc; FB.pub=k1.pub;
  localStorage.setItem("tepsi.acc",JSON.stringify({nick:newNick,acc:k1.acc,pub:k1.pub})); save();
  await fbCls().collection("players").doc(k1.pub).set(JSON.parse(JSON.stringify(fbSummary())));
  await fbCls().collection("accounts").doc(k1.acc).set({nick:newNick, save:fbSaveStr(), v:Date.now()});
  try{ await fbCls().collection("players").doc(a.pub).set({nick:String(oldNick||"").slice(0,24), xp:0, level:"__moved", updatedAt:Date.now()}); }catch(e){ console.warn(e); }
  try{ await fbCls().collection("accounts").doc(a.acc).set({nick:String(oldNick||""), save:JSON.stringify({movedTo:newNick}), v:Date.now()}); }catch(e){ console.warn(e); }
  FB.lastPush=Date.now(); FB.err=null;
}
function cloudStatusRow(){ if(!FB.want) return null; let a=null; try{ a=JSON.parse(localStorage.getItem("tepsi.acc")||"null"); }catch(e){}
  return h("div",{class:"cloud-row"}, h("span",null, a? (FB.err? `⚠️ Bulut: ${a.nick} · bağlantı sorunu, tekrar denenecek` : `☁️ Bulut: ${a.nick} olarak bağlı`+(FB.lastPush?` · son kayıt ${new Date(FB.lastPush).toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"})}`:"")) : "☁️ Bulut hesabı yok"),
    a? h("button",{class:"btn ghost sm",onclick:fbLogout},"Çıkış yap") : h("button",{class:"btn ghost sm",onclick:accountScreen},"Hesap aç / gir")); }
function teacherPanel(){
  const inp=h("input",{type:"password",placeholder:"Öğretmen kodu","aria-label":"Öğretmen kodu"}); const msg=h("p",{class:"small gate-msg"});
  const close=()=>m.remove();
  const open=()=>{ if(gateHash(gateNorm(inp.value))!==TEACHER_HASH){ msg.textContent="Kod yanlış."; return; } close(); teacherScreen(); };
  inp.addEventListener("keydown",e=>{ if(e.key==="Enter") open(); });
  const m=h("div",{class:"modal",role:"dialog","aria-modal":"true",onclick:e=>{ if(e.target===m) close(); }}, h("div",{class:"box"}, h("h3",null,"👩‍🏫 Öğretmen paneli"), inp, msg,
    h("div",{class:"row",style:{justifyContent:"flex-end",gap:"8px",marginTop:"10px"}}, h("button",{class:"btn ghost",onclick:close},"Vazgeç"), h("button",{class:"btn",onclick:open},"Aç"))));
  document.body.append(m); setTimeout(()=>inp.focus(),50);
}
function openTeacherBoardQ(modId){
  let pool=P.mcq.filter(q=>(!modId||q.m===modId)); if(!pool.length) pool=P.mcq.slice();
  const q=pool[Math.floor(Math.random()*pool.length)];
  const opts=shuffle(q.o.map((t,j)=>({t,ok:j===0}))), fb=h("div",{class:"id-fb"});
  const body=h("div",{class:"mini-body"});
  const m=miniBox(`📺 Tahtada Sınıf Sorusu · ${MOD[q.m]?MOD[q.m].name:""}`,body);
  const btns=opts.map((o,idx)=>h("button",{class:"mini-item",style:{fontSize:"1rem",padding:"12px"},onclick:()=>{
    btns.forEach(b=>b.disabled=true); const right=opts.find(x=>x.ok);
    btns.forEach((b,k)=>{ if(opts[k].ok) b.classList.add("id-right"); else if(opts[k]===o) b.classList.add("id-wrong"); });
    fb.replaceChildren(h("p",{class:"small "+(o.ok?"id-ok":"id-no"),style:{fontSize:".95rem"}}, o.ok?"✓ Doğru cevap!":"✗ Doğru cevap: "+right.t),
      q.e? h("p",{class:"small muted",style:{fontSize:".9rem"}},q.e) : null,
      h("div",{class:"row",style:{gap:"8px",marginTop:"8px"}},
        h("button",{class:"btn sm",onclick:()=>{ m.remove(); openTeacherBoardQ(modId); }},"🔄 Aynı konudan yeni soru"),
        h("button",{class:"btn sm ghost",onclick:()=>m.remove()},"Kapat")));
  }},`${"ABCD"[idx]}) ${o.t}`));
  body.replaceChildren(
    q.img? h("img",{class:"id-qimg",src:q.img,alt:"Soru görseli"}) : null,
    h("p",{class:"mini-task",style:{fontSize:"1.08rem"}},q.q),
    h("div",{class:"ev-opts"},btns), fb);
}
function teacherScreen(live){
  if(!live){ fbTeacherFetch().then(()=>{ if(CUR_TAB==="teacher") teacherScreen(true); }); }
  CUR_TAB="teacher"; const keepY=live? window.scrollY : 0;
  const TODAY=new Date().toDateString(); const tdy=r=>r.day===TODAY?(r.today||0):0;
  const rows=(NET.rows||[]).slice().sort((a,b)=>String(a.nick||"").localeCompare(String(b.nick||""),"tr"));
  const ago=t=>{ if(!t) return "—"; const mi=Math.round((Date.now()-t)/60000); return mi<60? `${mi} dk önce` : mi<1440? `${Math.round(mi/60)} sa önce` : `${Math.round(mi/1440)} gün önce`; };
  const weak=r=>{ const e=Object.entries(r.mods||{}).filter(([m,v])=>v[0]>=5&&MOD[m]).map(([m,v])=>[m,v[1]/v[0]]).sort((a,b)=>a[1]-b[1])[0]; return e? `${MOD[e[0]].name} (%${Math.round(e[1]*100)})` : "—"; };
  /* Sınıf konu ısı haritası (mevcut r.mods verisinden, yeni Firestore alanı gerekmez) */
  const agg={};
  const srcRows=rows.length? rows : (S.answered? [{mods:Object.fromEntries(Object.entries(S.stats||{}).map(([k,v])=>[k,[v.a||0,v.c||0]]))}] : []);
  srcRows.forEach(r=>{ Object.entries(r.mods||{}).forEach(([m,v])=>{ if(!MOD[m]||!Array.isArray(v)||!(v[0]>0)) return;
    if(!agg[m]) agg[m]={a:0,c:0}; agg[m].a+=Number(v[0])||0; agg[m].c+=Number(v[1])||0; }); });
  const heatList=Object.entries(agg).filter(([,v])=>v.a>=3).map(([m,v])=>({id:m,name:MOD[m].name,a:v.a,pct:Math.round(100*v.c/v.a)})).sort((a,b)=>a.pct-b.pct||b.a-a.a);
  const topWeak=heatList.slice(0,3);
  const heatPanel=h("section",{class:"panel t-heat"},
    h("div",{class:"t-heat-top"},
      h("div",null, h("b",null,"📊 Sınıf Konu Isı Haritası"+(rows.length?"":" (bu cihaz önizlemesi)")),
        h("p",{class:"small muted",style:{margin:"2px 0 0"}}, topWeak.length? "Derste tekrar önerilen en zayıf 3 konu: "+topWeak.map(x=>`${SHORT[x.id]||x.name} (%${x.pct})`).join(" · ") : "Öğrenciler soru çözdükçe sınıfın konu bazlı doğruluk dağılımı burada oluşur.")),
      h("button",{class:"btn sm",onclick:()=>openTeacherBoardQ(topWeak[0]&&topWeak[0].id)},"📺 Tahtada Sınıf Sorusu Aç")),
    heatList.length? h("div",{class:"t-heat-grid"}, heatList.map(x=>{
      const col=x.pct<55?"#e74c3c":x.pct<75?"#f39c12":"#2ecc71";
      return h("div",{class:"t-hbar"},
        h("div",{class:"t-hbar-hd"}, h("span",null,SHORT[x.id]||x.name), h("span",{style:{color:col}},`%${x.pct} (${fmt(x.a)})`)),
        h("div",{class:"t-hbar-tr"}, h("i",{style:{width:x.pct+"%",background:col}})),
        h("button",{class:"linkbtn",style:{padding:"2px 0",marginTop:"3px"},onclick:()=>openTeacherBoardQ(x.id)},"Tahtada bu konudan sor →"));
    })) : null);
  const csv=["Takma ad\tSeviye\tXP\tÇözülen soru\tDoğruluk %\tBugün\tSeri gün\tSon giriş\tEn zayıf bölüm"].concat(rows.map(r=>[r.nick,r.level,r.xp,r.answered,r.acc,tdy(r),r.streak,ago(r.updatedAt),weak(r)].join("\t"))).join("\n");
  screen(h("div",{class:"wrap teacher"},
    h("div",{class:"ghead"}, h("button",{class:"btn ghost",onclick:home},"← Ana sayfa"), h("span",{class:"t"},"👩‍🏫 Öğretmen paneli"), h("span",{class:"small muted"},`${rows.length} öğrenci`)),
    heatPanel,
    rows.length? null : h("p",{class:"muted"}, FB.want? "Henüz kayıtlı öğrenci yok ya da bağlantı kuruluyor. Birkaç saniye sonra ↻ Yenile’ye bas." : "Öğretmen paneli GitHub sitesinde, Firebase bağlantısıyla çalışır."),
    h("div",{class:"t-scroll"}, h("table",{class:"t-table"}, h("thead",null,h("tr",null,...["Takma ad","Seviye","XP","Soru","Doğruluk","Bugün","Seri","Son giriş","En zayıf bölüm"].map(t=>h("th",null,t)))),
      h("tbody",null, rows.map(r=>h("tr",{class:tdy(r)>=STUDY_GOAL?"ok":""}, h("td",null,String(r.nick||"")+((r.snap&&r.snap.br&&r.snap.br.liman)?" ⚓":"")), h("td",null,String(r.level||"")), h("td",null,fmt(r.xp||0)), h("td",null,fmt(r.answered||0)), h("td",null,`%${r.acc||0}`), h("td",null,`${tdy(r)}/${STUDY_GOAL}`), h("td",null,(r.streak?`🔥 ${r.streak}`:"—")), h("td",null,ago(r.updatedAt)), h("td",null,weak(r))))))),
    h("div",{class:"row",style:{gap:"8px",marginTop:"12px",flexWrap:"wrap"}}, h("button",{class:"btn",onclick:async()=>{ try{ await navigator.clipboard.writeText(csv); toast("Tablo kopyalandı; Excel’e yapıştırabilirsin."); }catch(e){ toast("Kopyalanamadı."); } }},"📋 Tabloyu kopyala (Excel)"), h("button",{class:"btn ghost",onclick:()=>teacherScreen()},"↻ Yenile")),
    h("p",{class:"small muted"},"Yeşil satırlar bugünkü çalışma hedefini tamamlayan öğrencilerdir."),
    h("p",{class:"small muted"}, FB.err? "⚠️ Sunucu bağlantı sorunu: "+FB.err : fbRowsAt? "Tablo canlı güncelleniyor · son veri "+new Date(fbRowsAt).toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit",second:"2-digit"}) : "Sunucudan veri bekleniyor…")));
  if(live) try{ window.scrollTo(0,keepY); }catch(e){}
}

/* =================== 🏙 SINIF ŞEHRİ — Canvas 2.5D motoru =================== */
const CITY={on:false, sync:null};
const CITY_MODELS=["Boş arsa","Muayenehane","İki katlı klinik","Diş hastanesi","Dental merkez","Şehrin simgesi"];
const CITY_ZONES={champ:{t:"Şampiyonlar meydanı",c:"rgba(255,213,79,.30)"},prestige:{t:"Prestij bölgesi",c:"rgba(206,147,216,.24)"},center:{t:"Merkez",c:"rgba(144,202,249,.20)"},uni:{t:"Üniversite bölgesi",c:"rgba(165,214,167,.22)"}};
function cityModelOf(snap){ if(!snap || !(snap.land>=0) || !(snap.build>=1)) return 0; const b=snap.build;
  if(b>=11 && (snap.rk||0)>=4) return 5; if(b>=10) return 4; if(b>=7) return 3; if(b>=4) return 2; return 1; }
function cityHue(id){ let h=0; for(const ch of String(id)) h=(h*31+ch.charCodeAt(0))>>>0; return ["#26a69a","#42a5f5","#7e57c2","#ef7d57","#66bb6a","#ec407a","#29b6f6","#ffa726"][h%8]; }
function cityEntries(){
  const wk=weekKey(), today=new Date().toDateString(), out=[], seen=new Set();
  const me={id:"me", nick:S.nick||"Sen", avatar:S.avatar||"🦷", xp:S.xp||0, level:levelOf(S.xp).title, weekPts:(()=>{ try{ return leagueState().pts; }catch(e){ return 0; } })(),
    streak:(()=>{ try{ return streakNow(); }catch(e){ return 0; } })(), done:(()=>{ try{ return studyToday()>=STUDY_GOAL; }catch(e){ return false; } })(), snap:clinicSnap(), me:true};
  out.push(me);
  (NET.rows||[]).forEach(r=>{ if(!r || r.id===NET.uid || !r.snap || seen.has(r.id)) return; seen.add(r.id);
    out.push({id:r.id, nick:String(r.nick||"Adsız").slice(0,24), avatar:String(r.avatar||"🦷").slice(0,8), xp:r.xp||0, level:r.level||"", weekPts:r.week===wk?(r.weekPts||0):0,
      streak:r.streak||0, done:r.day===today && (r.today||0)>=STUDY_GOAL, snap:r.snap}); });
  if(out.length<10){ let bots=[]; try{ const L=leagueState(); bots=leagueBots(wk,L.tier); }catch(e){}
    bots.slice(0,10-out.length).forEach(b=>{ const sn=botSnap(b); out.push({id:b.id, nick:b.nick, avatar:b.av, xp:Math.round(b.target*8), level:"Rakip klinik", weekPts:botPts(b), streak:0, done:false, snap:sn, bot:true}); }); }
  out.forEach(e=>{ e.model=cityModelOf(e.snap); e.hue=cityHue(e.id);
    if(e.snap && !e.snap.fx){ let h=0; String(e.id).split("").forEach(ch=>{ h=(h*31+ch.charCodeAt(0))>>>0; }); e.snap=Object.assign({},e.snap,{fx:{ac:["#26a69a","#e07a5f","#3d5a80","#8e5bd6","#c9a227","#2a9d8f"][h%6], th:["","luks","doga","cocuk","modern",""][(h>>3)%6], fs:["karo","parke","mermer","parke"][(h>>6)%4]}}); } });
  return out;
}
function cityEvents(list){
  let prev={}; try{ prev=JSON.parse(localStorage.getItem("tepsi.cityPrev")||"{}"); }catch(e){}
  const ev=[], next={};
  list.forEach(e=>{ if(e.bot) return; const cur={b:(e.snap&&e.snap.build)||0, m:e.model, d:!!e.done}; next[e.id]=cur; const p=prev[e.id]; if(!p) return;
    const who=e.me?"Sen":e.nick;
    if(cur.m>p.m) ev.push(`🏙️ ${who} → ${CITY_MODELS[cur.m]}!`);
    else if(cur.b>p.b) ev.push(`🏗️ ${who} ${cur.b}. inşaat aşamasına geçti`);
    if(cur.d && !p.d) ev.push(`🔥 ${who} bugünkü ${STUDY_GOAL} soruyu tamamladı`); });
  try{ localStorage.setItem("tepsi.cityPrev",JSON.stringify(next)); }catch(e){}
  return ev;
}
/* ---- yerleşim: meydandan dışa doğru halkalar ---- */
function cityLayout(list){
  const ranked=list.slice().sort((a,b)=>(b.xp-a.xp)); const byWeek=list.slice().sort((a,b)=>b.weekPts-a.weekPts);
  const champs=new Set(byWeek.filter(e=>e.weekPts>0).slice(0,3).map(e=>e.id));
  const G=Math.max(4, Math.ceil(Math.sqrt(list.length+4))+1), CELL=6, PLOT=4.4;
  const cells=[]; const mid=(G-1)/2;
  for(let i=0;i<G;i++) for(let j=0;j<G;j++){ if(Math.abs(i-mid)<.6 && Math.abs(j-mid)<.6) continue; if(G%2===0 && Math.abs(i-mid)<1 && Math.abs(j-mid)<1) continue; cells.push({i,j,dist:Math.hypot(i-mid,j-mid)+(i+j)*.001}); }
  cells.sort((a,b)=>a.dist-b.dist);
  const order=ranked.filter(e=>champs.has(e.id)).concat(ranked.filter(e=>!champs.has(e.id)));
  const n=order.length, pPrest=Math.ceil(n*.2), pCenter=Math.ceil(n*.6);
  order.forEach((e,k)=>{ const c=cells[k]; e.gx=1+c.i*CELL; e.gy=1+c.j*CELL; e.pw=PLOT; e.pd=PLOT;
    e.zone = champs.has(e.id)? "champ" : (k<pPrest+champs.size? "prestige" : k<pCenter+champs.size? "center" : "uni"); e.champ=champs.has(e.id)? [...champs].indexOf(e.id)+1 : 0; });
  const size=G*CELL+1, plaza={x:1+mid*CELL, y:1+mid*CELL, w:PLOT, d:PLOT};
  if(G%2===0){ plaza.x=1+(mid-.5)*CELL; plaza.y=1+(mid-.5)*CELL; plaza.w=CELL+PLOT; plaza.d=CELL+PLOT; }
  const parks=cells.slice(order.length).map((c,k)=>({x:1+c.i*CELL, y:1+c.j*CELL, w:PLOT, d:PLOT, k}));
  return {G,CELL,size,plaza,list:order,parks};
}
/* ---- çizim yardımcıları ---- */
function cityRenderer(canvas){
  const ctx=canvas.getContext("2d"); const TW=64, TH=32, ZH=34;
  const cam={x:0,y:0,z:1};
  const P=(x,y,z)=>[ (x-y)*TW/2*cam.z+cam.x, ((x+y)*TH/2 - (z||0)*ZH)*cam.z+cam.y ];
  const poly=(pts,fill,stroke,lw)=>{ ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]); ctx.closePath(); if(fill){ ctx.fillStyle=fill; ctx.fill(); } if(stroke){ ctx.strokeStyle=stroke; ctx.lineWidth=(lw||1)*cam.z; ctx.stroke(); } };
  const quad=(x,y,w,d,z,fill,stroke)=>poly([P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)],fill,stroke);
  const shade=(hex,a)=>{ const n=parseInt(hex.slice(1),16); let r=n>>16, g=(n>>8)&255, b=n&255; const f=a<0?0:255, t=Math.abs(a); r=Math.round(r+(f-r)*t); g=Math.round(g+(f-g)*t); b=Math.round(b+(f-b)*t); return `rgb(${r},${g},${b})`; };
  const vgrad=(pTop,pBot,c1,c2)=>{ const g=ctx.createLinearGradient(pTop[0],pTop[1],pBot[0],pBot[1]); g.addColorStop(0,c1); g.addColorStop(1,c2); return g; };
  function box(x,y,z,w,d,h,col,o){ o=o||{};
    const T=[P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)], L=[P(x,y+d,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x,y+d,z+h)], R=[P(x+w,y,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x+w,y,z+h)];
    if(!o.noShadow && z<=0.01){ const s=Math.min(1.4,h*.45); poly([P(x+.05,y+.05,0),P(x+w+s,y+.05,0),P(x+w+s,y+d+s*.6,0),P(x+.05,y+d+s*.6,0)],"rgba(20,40,45,.16)"); }
    poly(L, vgrad(P(x,y+d,z+h),P(x,y+d,z),shade(col,-.02),shade(col,-.14)));
    poly(R, vgrad(P(x+w,y,z+h),P(x+w,y,z),shade(col,-.16),shade(col,-.3)));
    poly(T, o.top||shade(col,.12), "rgba(255,255,255,.45)", .7);
  }
  function windowsL(x,y,z,w,d,h,rows,cols,night,seed,glass){ const fy=y+d; for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){ const x0=x+(c+.2)*w/cols, x1=x+(c+.8)*w/cols, z0=z+(r+.25)*h/rows, z1=z+(r+.78)*h/rows; const lit=night && ((seed*7+r*13+c*5)%5)<3;
      poly([P(x0,fy,z0),P(x1,fy,z0),P(x1,fy,z1),P(x0,fy,z1)], lit?"#ffe08a":(glass||"rgba(170,220,245,.95)")); } }
  function windowsR(x,y,z,w,d,h,rows,cols,night,seed,glass){ const fx=x+w; for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){ const y0=y+(c+.2)*d/cols, y1=y+(c+.8)*d/cols, z0=z+(r+.25)*h/rows, z1=z+(r+.78)*h/rows; const lit=night && ((seed*3+r*11+c*7)%5)<3;
      poly([P(fx,y0,z0),P(fx,y1,z0),P(fx,y1,z1),P(fx,y0,z1)], lit?"#ffd966":(glass||"rgba(120,180,215,.95)")); } }
  function tree(x,y,s){ s=s||1; const [bx,by]=P(x,y,0); ctx.fillStyle="rgba(20,40,30,.18)"; ctx.beginPath(); ctx.ellipse(bx+4*cam.z,by+2*cam.z,11*s*cam.z,5*s*cam.z,0,0,7); ctx.fill();
    ctx.fillStyle="#6d4c41"; ctx.fillRect(bx-1.6*cam.z,by-14*s*cam.z,3.2*cam.z,14*s*cam.z);
    [["#2e7d32",-5,-18,8],["#2e7d32",5,-19,8],["#43a047",0,-25,9.5],["#66bb6a",-2,-28,4.5]].forEach(([c,dx,dy,r])=>{ ctx.fillStyle=c; ctx.beginPath(); ctx.arc(bx+dx*s*cam.z,by+dy*s*cam.z,r*s*cam.z,0,7); ctx.fill(); }); }
  function lamp(x,y,night){ const [bx,by]=P(x,y,0); ctx.fillStyle="#37474f"; ctx.fillRect(bx-.8*cam.z,by-26*cam.z,1.6*cam.z,26*cam.z); ctx.fillStyle=night?"#ffe082":"#eceff1"; ctx.beginPath(); ctx.arc(bx,by-27*cam.z,2.6*cam.z,0,7); ctx.fill();
    if(night){ const g=ctx.createRadialGradient(bx,by-27*cam.z,0,bx,by-27*cam.z,22*cam.z); g.addColorStop(0,"rgba(255,224,130,.45)"); g.addColorStop(1,"rgba(255,224,130,0)"); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(bx,by-27*cam.z,22*cam.z,0,7); ctx.fill(); } }
  function sign(x,y,z,text,bg){ const [sx,sy]=P(x,y,z); ctx.font=`700 ${Math.max(7,9*cam.z)}px system-ui,sans-serif`; const w=ctx.measureText(text).width+10*cam.z; ctx.fillStyle=bg||"#1c7562"; roundRect(sx-w/2,sy-8*cam.z,w,13*cam.z,4*cam.z); ctx.fill(); ctx.fillStyle="#fff"; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(text,sx,sy-1.5*cam.z); }
  function roundRect(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
  function building(e,night){
    const x=e.gx, y=e.gy, W=e.pw, D=e.pd, acc=e.hue, m=e.model, seed=(e.id.length*7+e.nick.length*3)%11;
    quad(x-.3,y-.3,W+.6,D+.6,0.01,e.me?"rgba(255,193,7,.38)":CITY_ZONES[e.zone].c);
    quad(x,y,W,D,0.02,m? "#e7ece9" : "#b9a27c");
    if(m===0){ for(let k=0;k<=4;k++){ box(x+k*W/4-.04,y-.04,0,.08,.08,.5,"#e0a030",{noShadow:true}); box(x+k*W/4-.04,y+D-.04,0,.08,.08,.5,"#e0a030",{noShadow:true}); }
      box(x+W/2-.05,y+D/2-.05,0,.1,.1,1.0,"#8d6e63",{noShadow:true}); box(x+W/2-.7,y+D/2,0.9,1.4,.06,.55,"#fff8e1",{noShadow:true}); sign(x+W/2,y+D/2,1.35,e.snap&&e.snap.land>=0?"İNŞAAT":"SATILIK","#e0a030"); return [x+W/2,y+D/2,1.6]; }
    tree(x+.4,y+D-.3,.8); tree(x+W-.3,y+.4,.8);
    if(m===1){ box(x+.9,y+.9,0,2.6,2.3,.95,"#fafafa"); box(x+.9,y+.9,.95,2.6,2.3,.12,acc);
      windowsL(x+.9,y+.9,.1,2.6,2.3,.75,1,3,night,seed); windowsR(x+.9,y+.9,.1,2.6,2.3,.75,1,3,night,seed);
      box(x+1.9,y+3.15,0,.8,.25,.62,"#90caf9",{noShadow:true}); sign(x+2.2,y+2.05,1.35,"🦷 "+(e.me?"KLİNİĞİM":"KLİNİK"),acc); return [x+2.2,y+2,1.5]; }
    if(m===2){ box(x+.7,y+.7,0,3.0,2.6,1.75,"#f5f5f5"); box(x+.7,y+.7,.85,3.0,2.6,.08,acc,{noShadow:true});
      windowsL(x+.7,y+.7,.05,3,2.6,1.6,2,4,night,seed,"rgba(140,205,235,.95)"); windowsR(x+.7,y+.7,.05,3,2.6,1.6,2,3,night,seed);
      box(x+1.3,y+1.3,1.75,.6,.5,.3,"#b0bec5"); box(x+2.6,y+3.3,0,.9,.3,.7,"#90caf9",{noShadow:true}); sign(x+2.2,y+2.0,2.25,"🦷 "+e.nick.slice(0,12),acc); return [x+2.2,y+2,2.5]; }
    if(m===3){ box(x+.5,y+.6,0,3.4,2.0,2.6,"#fbfbfb"); box(x+.5,y+2.6,0,1.6,1.3,1.4,"#eef2f3");
      windowsL(x+.5,y+.6,.1,3.4,2.0,2.4,3,5,night,seed); windowsR(x+.5,y+.6,.1,3.4,2.0,2.4,3,3,night,seed); windowsL(x+.5,y+2.6,.1,1.6,1.3,1.2,2,2,night,seed+1);
      box(x+2.3,y+2.6,0,1.4,.9,.08,acc,{noShadow:true}); box(x+2.3,y+3.4,.55,1.4,.5,.06,acc,{noShadow:true});
      const [cx,cy]=P(x+3.9,y+1.6,2.0); ctx.fillStyle="#e53935"; ctx.fillRect(cx-2*cam.z,cy-7*cam.z,4*cam.z,14*cam.z); ctx.fillRect(cx-7*cam.z,cy-2*cam.z,14*cam.z,4*cam.z);
      box(x+3.1,y+3.3,0,1.0,.55,.45,"#ffffff"); box(x+3.1,y+3.3,.45,.35,.55,.06,"#e53935",{noShadow:true});
      sign(x+2.2,y+1.6,3.0,"🏥 "+e.nick.slice(0,12),acc); return [x+2.2,y+1.6,3.3]; }
    if(m===4){ box(x+.4,y+.4,0,3.6,3.4,1.0,"#eceff1"); box(x+1.1,y+1.0,1.0,2.2,2.0,2.9,acc,{top:shade(acc,.25)});
      windowsL(x+1.1,y+1.0,1.05,2.2,2.0,2.8,5,4,night,seed,"rgba(225,245,254,.55)"); windowsR(x+1.1,y+1.0,1.05,2.2,2.0,2.8,5,3,night,seed,"rgba(225,245,254,.45)");
      windowsL(x+.4,y+.4,.1,3.6,3.4,.8,1,6,night,seed);
      const [hx,hy]=P(x+2.2,y+2.0,3.92); ctx.strokeStyle="#fff"; ctx.lineWidth=1.4*cam.z; ctx.beginPath(); ctx.ellipse(hx,hy,12*cam.z,6*cam.z,0,0,7); ctx.stroke(); ctx.fillStyle="#fff"; ctx.font=`800 ${9*cam.z}px system-ui`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText("H",hx,hy);
      sign(x+2.2,y+2.0,4.5,"⭐ "+e.nick.slice(0,12),"#263238"); return [x+2.2,y+2,4.8]; }
    // m===5 simge kule
    box(x+.3,y+.3,0,3.8,3.8,1.1,"#f5f5f5"); box(x+1.0,y+1.0,1.1,2.4,2.4,3.6,"#e8f4f8",{top:"#ffffff"});
    windowsL(x+1.0,y+1.0,1.2,2.4,2.4,3.4,7,4,night,seed,"rgba(178,235,242,.6)"); windowsR(x+1.0,y+1.0,1.2,2.4,2.4,3.4,7,4,night,seed,"rgba(128,203,196,.55)");
    box(x+.95,y+.95,2.9,2.5,2.5,.08,"#ffd54f",{noShadow:true}); box(x+.95,y+.95,4.7,2.5,2.5,.1,"#ffd54f",{noShadow:true});
    const [tx,ty]=P(x+2.2,y+2.2,4.8); const s=cam.z; ctx.fillStyle="#ffffff"; ctx.strokeStyle="#cfd8dc"; ctx.lineWidth=1*s;
    ctx.beginPath(); ctx.moveTo(tx-13*s,ty); ctx.bezierCurveTo(tx-16*s,ty-26*s,tx-4*s,ty-26*s,tx,ty-20*s); ctx.bezierCurveTo(tx+4*s,ty-26*s,tx+16*s,ty-26*s,tx+13*s,ty); ctx.bezierCurveTo(tx+12*s,ty+8*s,tx+7*s,ty+14*s,tx+5*s,ty+6*s); ctx.lineTo(tx,ty); ctx.lineTo(tx-5*s,ty+6*s); ctx.bezierCurveTo(tx-7*s,ty+14*s,tx-12*s,ty+8*s,tx-13*s,ty); ctx.closePath(); ctx.fill(); ctx.stroke();
    if(night){ const g=ctx.createRadialGradient(tx,ty-10*s,0,tx,ty-10*s,40*s); g.addColorStop(0,"rgba(255,255,255,.35)"); g.addColorStop(1,"rgba(255,255,255,0)"); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(tx,ty-10*s,40*s,0,7); ctx.fill(); }
    sign(x+2.2,y+2.2,6.0,"👑 "+e.nick.slice(0,12),"#b8860b"); return [x+2.2,y+2.2,6.3];
  }
  return {ctx,cam,P,poly,quad,box,tree,lamp,building,roundRect,shade,TW,TH,ZH};
}
/* ---- şehir ekranı ---- */
function cityScreen(){
  CUR_TAB="city"; CITY.on=true; try{ fbRowsRefresh("view"); }catch(e){}
  let list=cityEntries(); let L=cityLayout(list); let events=cityEvents(list);
  const canvas=h("canvas",{class:"city-canvas","aria-label":"Sınıf şehri haritası. Binalara dokunarak sınıf arkadaşlarının kliniklerini görebilirsin."});
  const wrapC=h("div",{class:"city-stage"},canvas);
  const feed=h("div",{class:"city-feed","aria-live":"polite"});
  const card=h("div",{class:"city-card",hidden:true});
  const meIdx=()=>L.list.find(e=>e.me);
  const R=cityRenderer(canvas); const cam=R.cam;
  const reduce=reduceMotion();
  let W0=0,H0=0,dpr=1, sel=null, anim=null, raf=0, last=0, tween=null;
  const night=todIsNight(), sunsetC=!night && todIsSunset();
  // canlılar
  const roads=[]; for(let k=0;k<=L.G;k++){ roads.push({ax:"x",c:k*L.CELL+.0}); roads.push({ax:"y",c:k*L.CELL+.0}); }
  const walkers=[]; const nW=reduce?0:Math.min(40,10+list.length*2);
  for(let i=0;i<nW;i++){ const rd=roads[i%roads.length]; walkers.push({rd, t:Math.random()*L.size, v:(.4+Math.random()*.5)*(Math.random()<.5?-1:1), off:(i%2?.55:-.55)+.0, col:["#e53935","#1e88e5","#43a047","#fdd835","#8e24aa","#fb8c00","#00897b"][i%7], car:i%4===0}); }
  function fit(){ const r=wrapC.getBoundingClientRect(); dpr=Math.min(2,window.devicePixelRatio||1); W0=Math.max(200,r.width); H0=Math.max(200,r.height); canvas.width=W0*dpr; canvas.height=H0*dpr; canvas.style.width=W0+"px"; canvas.style.height=H0+"px"; }
  function center(wx,wy,z){ cam.z=z; const sx=(wx-wy)*R.TW/2*z, sy=(wx+wy)*R.TH/2*z; cam.x=W0/2-sx; cam.y=H0/2-sy; }
  function home0(){ const m=meIdx(); const z=Math.min(1.3,Math.max(.45, Math.min(W0,H0)/(L.size*R.TH*1.05))); if(IS_M()) center(L.size/2,L.size/2,Math.max(.55,z)); else center(L.size/2,L.size/2,z); }
  const hits=[];
  function draw(now){
    const ctx=R.ctx; ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,W0,H0);
    const sky=ctx.createLinearGradient(0,0,0,H0); sky.addColorStop(0,night?"#16223a":"#cfeaf7"); sky.addColorStop(1,night?"#24364f":"#e9f5ee"); ctx.fillStyle=sky; ctx.fillRect(0,0,W0,H0);
    R.quad(-2,-2,L.size+4,L.size+4,0,night?"#2f5a3c":"#8fcf95");
    // yollar
    for(let k=0;k<=L.G;k++){ const c=k*L.CELL; R.quad(c-.6,-1,1.2,L.size+2,.005,night?"#3b4750":"#7d8a92"); R.quad(-1,c-.6,L.size+2,1.2,.006,night?"#3b4750":"#7d8a92"); }
    for(let k=0;k<=L.G;k++){ const c=k*L.CELL; for(let t=0;t<L.size;t+=1.6){ R.quad(c-.04,t,.08,.7,.008,"rgba(255,255,255,.55)"); R.quad(t,c-.04,.7,.08,.009,"rgba(255,255,255,.55)"); } }
    // meydan
    const pz=L.plaza; R.quad(pz.x-.3,pz.y-.3,pz.w+.6,pz.d+.6,.01,"#e8dcc4"); R.quad(pz.x+.3,pz.y+.3,pz.w-.6,pz.d-.6,.012,"#f3ead8");
    const fx=pz.x+pz.w/2, fy=pz.y+pz.d/2; R.box(fx-.9,fy-.9,0,1.8,1.8,.25,"#cfd8dc"); R.quad(fx-.75,fy-.75,1.5,1.5,.26,"#6fc0f2"); R.box(fx-.12,fy-.12,.25,.24,.24,.7,"#eceff1");
    const [fsx,fsy]=R.P(fx,fy,1.05); const tt=(now||0)/400; ctx.fillStyle="rgba(180,225,255,.8)"; for(let k=0;k<6;k++){ const a=k/6*Math.PI*2+tt*.3; ctx.beginPath(); ctx.arc(fsx+Math.cos(a)*10*cam.z,fsy+Math.sin(a)*4*cam.z+((tt+k)%1)*6*cam.z,1.6*cam.z,0,7); ctx.fill(); }
    // parklar
    const objs=[];
    L.parks.forEach(pk=>{ R.quad(pk.x,pk.y,pk.w,pk.d,.012,night?"#3a6b47":"#a5d6a7"); R.quad(pk.x+pk.w/2-.25,pk.y,.5,pk.d,.014,night?"#5d6b63":"#e8dcc4");
      if(pk.k%2===0){ const cx=pk.x+pk.w*.25, cy=pk.y+pk.d*.5; R.quad(cx-.7,cy-.6,1.4,1.2,.016,"#64b5f6"); }
      else { [["#e53935",.4],["#fdd835",.9],["#8e24aa",1.4]].forEach(([c,o])=>R.quad(pk.x+.3,pk.y+o*pk.d/2,.9,.35,.018,c)); }
      [[.5,.4],[pk.w-.5,.5],[pk.w-.6,pk.d-.5],[.6,pk.d-.4],[pk.w*.75,pk.d*.5]].forEach(([dx,dy],i)=>objs.push({d:pk.x+dx+pk.y+dy,f:()=>R.tree(pk.x+dx,pk.y+dy,.85+((i+pk.k)%3)*.12)}));
      objs.push({d:pk.x+pk.y+pk.w*.6+pk.d*.3,f:()=>{ R.box(pk.x+pk.w*.6,pk.y+pk.d*.3,0,.8,.25,.18,"#a1683a"); R.box(pk.x+pk.w*.6,pk.y+pk.d*.3,.18,.8,.06,.18,"#8d5a2b",{noShadow:true}); }}); });
    // meydan süsleri
    [[pz.x+.4,pz.y+.4],[pz.x+pz.w-.4,pz.y+.4],[pz.x+.4,pz.y+pz.d-.4],[pz.x+pz.w-.4,pz.y+pz.d-.4]].forEach(([tx2,ty2])=>objs.push({d:tx2+ty2,f:()=>R.tree(tx2,ty2,1.1)}));
    [[fx-2.2,fy-.2],[fx+1.4,fy-.2],[fx-.4,fy-2.2],[fx-.4,fy+1.4]].forEach(([bx2,by2],i)=>{ R.quad(bx2,by2,.8,.4,.02,["#ef5350","#ffca28","#ab47bc","#66bb6a"][i]); });
    // nesneler: derinliğe göre
    L.list.forEach(e=>objs.push({d:e.gx+e.gy+e.pw, f:()=>{ const top=R.building(e,night); e._top=top; }, e}));
    for(let k=0;k<=L.G;k++) for(let j=0;j<L.G;j++){ const c=k*L.CELL, m=j*L.CELL+L.CELL/2; objs.push({d:c+m+.9,f:()=>R.lamp(c+.75,m,night)}); }
    walkers.forEach(w=>{ const p = w.rd.ax==="x"? [w.rd.c+w.off, w.t] : [w.t, w.rd.c+w.off]; objs.push({d:p[0]+p[1]+.5, f:()=>{ const [sx,sy]=R.P(p[0],p[1],0);
      if(w.car){ cityCar(R,ctx,cam,p[0],p[1],w.rd.ax==="x",w.v>0?1:-1,w.col,night); }
      else { const b=Math.sin((now||0)/120+w.t*3)*1.2*cam.z; ctx.fillStyle="rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(sx,sy,3*cam.z,1.4*cam.z,0,0,7); ctx.fill(); ctx.fillStyle=w.col; R.roundRect(sx-2.2*cam.z,sy-9*cam.z+b,4.4*cam.z,7*cam.z,1.5*cam.z); ctx.fill(); ctx.fillStyle="#f1c9a5"; ctx.beginPath(); ctx.arc(sx,sy-11*cam.z+b,2.3*cam.z,0,7); ctx.fill(); } }}); });
    objs.sort((a,b)=>a.d-b.d); objs.forEach(o=>o.f());
    // isim etiketleri ve vurgular
    hits.length=0;
    L.list.forEach(e=>{ const [bx0,by0]=R.P(e.gx,e.gy,0), [bx1,by1]=R.P(e.gx+e.pw,e.gy,0), [bx2,by2]=R.P(e.gx,e.gy+e.pd,0), [bx3,by3]=R.P(e.gx+e.pw,e.gy+e.pd,0), [tx,ty]=R.P(e._top[0],e._top[1],e._top[2]);
      hits.push({e, x0:Math.min(bx2,bx0)-4, x1:Math.max(bx1,bx3)+4, y0:Math.min(ty-14*cam.z,by0), y1:by3+4, d:e.gx+e.gy});
      if(e.champ){ ctx.font=`${Math.max(12,18*cam.z)}px system-ui`; ctx.textAlign="center"; ctx.fillText(["","🥇","🥈","🥉"][e.champ],tx,ty-16*cam.z); }
      if(e.me && !e.champ){ ctx.font=`${Math.max(12,16*cam.z)}px system-ui`; ctx.textAlign="center"; ctx.fillText("📍",tx,ty-15*cam.z); }
      if(e.done){ ctx.font=`${Math.max(10,12*cam.z)}px system-ui`; ctx.fillText("🔥",tx+22*cam.z,ty-6*cam.z); }
      if(sel===e){ ctx.strokeStyle="#ffb300"; ctx.lineWidth=3; R.poly([R.P(e.gx-.3,e.gy-.3,0.02),R.P(e.gx+e.pw+.3,e.gy-.3,.02),R.P(e.gx+e.pw+.3,e.gy+e.pd+.3,.02),R.P(e.gx-.3,e.gy+e.pd+.3,.02)],null,"#ffb300",2.5); } });
    if(night){ ctx.fillStyle="rgba(10,20,45,.18)"; ctx.fillRect(0,0,W0,H0); }
    if(sunsetC){ ctx.fillStyle="rgba(255,120,40,.13)"; ctx.fillRect(0,0,W0,H0); }
  }
  function tick(now){ if(!CITY.on||C3) return; const dt=Math.min(.05,(now-(last||now))/1000); last=now;
    walkers.forEach(w=>{ w.t+=w.v*dt*(w.car?3:1); if(w.t>L.size) w.t=0; if(w.t<0) w.t=L.size; });
    if(tween){ const k=Math.min(1,(now-tween.t0)/450), e=1-Math.pow(1-k,3); cam.x=tween.x0+(tween.x1-tween.x0)*e; cam.y=tween.y0+(tween.y1-tween.y0)*e; cam.z=tween.z0+(tween.z1-tween.z0)*e; if(k>=1) tween=null; }
    draw(now); raf=requestAnimationFrame(tick); }
  function flyTo(e){ const z=Math.max(cam.z,IS_M()?1.15:1.0); const wx=e.gx+e.pw/2, wy=e.gy+e.pd/2; const sx=(wx-wy)*R.TW/2*z, sy=((wx+wy)*R.TH/2-1.5*R.ZH)*z;
    tween={t0:performance.now(),x0:cam.x,y0:cam.y,z0:cam.z,x1:W0/2-sx,y1:(IS_M()?H0*.36:H0/2)-sy,z1:z}; if(reduce){ cam.x=tween.x1; cam.y=tween.y1; cam.z=z; tween=null; draw(performance.now()); } }
  function showCard(e){ sel=e;
    const zone=CITY_ZONES[e.zone].t;
    card.replaceChildren(h("button",{class:"city-x",onclick:()=>{ sel=null; card.hidden=true; if(reduce) draw(performance.now()); },"aria-label":"Kapat"},"✕"),
      h("div",{class:"city-ch"}, h("span",{class:"city-av"},e.avatar), h("div",null, h("b",null,(e.me?"Sen · ":"")+e.nick+(e.bot?" (rakip)":"")), h("p",{class:"small muted"},`${e.level||""} · ${fmt(e.xp)} XP`))),
      h("div",{class:"city-tags"}, h("span",null,"🏙 "+CITY_MODELS[e.model]), h("span",null,"📍 "+zone), e.champ? h("span",null,["","🥇","🥈","🥉"][e.champ]+" Haftanın "+e.champ+".si") : null, e.streak? h("span",null,`🔥 ${e.streak} gün seri`) : null, e.done? h("span",{class:"ok"},"✅ Bugünkü hedef tamam") : null, h("span",null,`🏆 Bu hafta ${fmt(e.weekPts)} lig puanı`)),
      h("div",{class:"row",style:{gap:"8px",flexWrap:"wrap"}},
        e.me? h("button",{class:"btn",onclick:()=>{ CITY.on=false; clinic(); }},"🏥 Kliniğime git") : (e.snap && e.model>0? h("button",{class:"btn",onclick:()=>{ CITY.on=false; visitClinic(e.nick, e.snap, cityScreen, e); }},"👀 Kliniğini ziyaret et") : null),
        e.me? h("button",{class:"btn ghost",onclick:()=>{ CITY.on=false; start("quiz"); }},"⚡ Binamı büyüt: soru çöz") : null,
        (!e.me && !e.bot)? h("button",{class:"btn ghost",onclick:()=>{ socialSend(e,"clap"); }},"👏 Tebrik et") : null,
        (!e.me && !e.bot)? h("button",{class:"btn ghost",onclick:()=>{ socialSend(e,"gift"); }},`🎁 Hediye (${GIFT_COST} 🪙)`) : null),
      ...((e.me && S.social && S.social.log && S.social.log.length)? [h("div",{class:"city-inbox"}, h("b",null,"📬 Gelenler"), ...S.social.log.slice(0,4).map(x=>h("p",{class:"small"},x.t)))] : []));
    card.hidden=false; if(!C3) flyTo(e); }
  // etkileşim: sürükle, kıstır, tekerlek, dokun
  const ptrs=new Map(); let drag=null, pinch=null, moved=false;
  canvas.addEventListener("pointerdown",ev=>{ canvas.setPointerCapture(ev.pointerId); ptrs.set(ev.pointerId,{x:ev.clientX,y:ev.clientY}); moved=false; tween=null;
    if(ptrs.size===1) drag={x:ev.clientX,y:ev.clientY,cx:cam.x,cy:cam.y};
    if(ptrs.size===2){ const [a,b]=[...ptrs.values()]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:cam.z,mx:(a.x+b.x)/2,my:(a.y+b.y)/2,cx:cam.x,cy:cam.y}; drag=null; } });
  canvas.addEventListener("pointermove",ev=>{ if(!ptrs.has(ev.pointerId)) return; ptrs.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
    if(pinch && ptrs.size>=2){ const [a,b]=[...ptrs.values()]; const r=canvas.getBoundingClientRect(); const nz=Math.max(.35,Math.min(2.6,pinch.z*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d)); const mx=pinch.mx-r.left, my=pinch.my-r.top;
      cam.x=mx-(mx-pinch.cx)*nz/pinch.z; cam.y=my-(my-pinch.cy)*nz/pinch.z; cam.z=nz; moved=true; if(reduce) draw(performance.now()); return; }
    if(drag){ const dx=ev.clientX-drag.x, dy=ev.clientY-drag.y; if(Math.abs(dx)+Math.abs(dy)>5) moved=true; cam.x=drag.cx+dx; cam.y=drag.cy+dy; if(reduce) draw(performance.now()); } });
  const up=ev=>{ const wasTap=!moved && ptrs.size===1; ptrs.delete(ev.pointerId); if(ptrs.size<2) pinch=null; if(ptrs.size===0) drag=null;
    if(wasTap){ const r=canvas.getBoundingClientRect(); const x=ev.clientX-r.left, y=ev.clientY-r.top; const hit=hits.filter(H=>x>=H.x0&&x<=H.x1&&y>=H.y0&&y<=H.y1).sort((a,b)=>b.d-a.d)[0]; if(hit) showCard(hit.e); } };
  canvas.addEventListener("pointerup",up); canvas.addEventListener("pointercancel",up);
  canvas.addEventListener("wheel",ev=>{ ev.preventDefault(); const r=canvas.getBoundingClientRect(); const mx=ev.clientX-r.left, my=ev.clientY-r.top; const nz=Math.max(.35,Math.min(2.6,cam.z*(ev.deltaY<0?1.12:1/1.12)));
    cam.x=mx-(mx-cam.x)*nz/cam.z; cam.y=my-(my-cam.y)*nz/cam.z; cam.z=nz; if(reduce) draw(performance.now()); },{passive:false});
  let C3=null;
  const zoomBy=f=>{ if(C3){ C3.zoom(f); return; } const nz=Math.max(.35,Math.min(2.6,cam.z*f)); cam.x=W0/2-(W0/2-cam.x)*nz/cam.z; cam.y=H0/2-(H0/2-cam.y)*nz/cam.z; cam.z=nz; if(reduce) draw(performance.now()); };
  const tools=h("div",{class:"city-tools"}, h("button",{onclick:()=>zoomBy(1.25),"aria-label":"Yakınlaştır"},"+"), h("button",{onclick:()=>zoomBy(1/1.25),"aria-label":"Uzaklaştır"},"−"), h("button",{onclick:()=>{ if(C3){ C3.home(); return; } home0(); if(reduce) draw(performance.now()); },"aria-label":"Şehri ortala"},"⟲"), h("button",{class:"c3-only",onclick:()=>{ if(C3) C3.rot(1); },"aria-label":"Döndür"},"⟳"), h("button",{onclick:()=>{ ISO_STATE.city3d=!(ISO_STATE.city3d!==false); cityScreen(); },"aria-label":"2B / 3B"}, ISO_STATE.city3d!==false? "🗺":"🧊"), h("button",{onclick:()=>{ const m=meIdx(); if(m) showCard(m); },"aria-label":"Benim kliniğim"},"📍"), h("button",{onclick:()=>{ const o=["auto","day","sunset","night"]; ISO_STATE.tod=o[(o.indexOf(todMode())+1)%4]; cityScreen(); },"aria-label":"Günün saatini değiştir",title:"Günün saati"},{auto:"🕒",day:"☀️",sunset:"🌅",night:"🌙"}[todMode()]));
  const real=list.filter(e=>!e.bot).length, bots=list.length-real;
  const myRank=L.list.slice().sort((a,b)=>b.xp-a.xp).findIndex(e=>e.me)+1;
  const head=h("div",{class:"city-head"}, h("div",null, h("b",null,"🏙 Sınıf Şehri"), h("p",{class:"small muted"}, `${real} klinik${bots?` · ${bots} rakip klinik`:""} · XP sıran: ${myRank}. · `+(FB.want? "canlı" : "bu cihazda"))),
    h("div",{class:"city-legend"}, ...["champ","prestige","center","uni"].map(k=>h("span",{class:"lg "+k},CITY_ZONES[k].t))));
  function pushFeed(msgs){ msgs.slice(0,4).forEach((t,i)=>{ const it=h("div",{class:"city-ev"},t); setTimeout(()=>{ feed.prepend(it); while(feed.children.length>4) feed.lastChild.remove(); setTimeout(()=>it.classList.add("old"),7000); },i*900); }); }
  const page=h("div",{class:"wrap city-shell"}, IS_M()? null : h("div",{class:"ghead"}, h("button",{class:"btn ghost",onclick:()=>{ CITY.on=false; home(); }},"← Ana sayfa"), h("span",{class:"t"},"🏙 Sınıf Şehri"), h("span",{class:"small muted"},"Binana dokun · sürükle · yakınlaştır")),
    head, h("div",{class:"city-box"}, wrapC, tools, feed, card),
    h("p",{class:"small muted city-note"}, "Binalar kliniğin inşaat aşamasına göre büyür: muayenehane → iki katlı klinik → diş hastanesi → dental merkez → şehrin simgesi. Çok XP toplayanlar merkeze, haftanın ilk 3’ü meydana taşınır."));
  screen(page);
  fit(); home0();
  let visited=false; try{ visited=!!localStorage.getItem('tepsi.cityVisited'); localStorage.setItem('tepsi.cityVisited','1'); }catch(e){}
  if(!events.length && !visited) events=[`🏙️ Şehre hoş geldin! Kendi binana gitmek için 📍 düğmesine dokun.`];
  pushFeed(events);
  const onResize=()=>{ fit(); draw(performance.now()); }; window.addEventListener("resize",onResize);
  if(ISO_STATE.city3d!==false && typeof loadThree==="function"){
    loadThree().then(()=>{ if(!CITY.on||!wrapC.isConnected) return; try{ C3=city3D(wrapC,L,{night,sunset:sunsetC,onPick:e=>showCard(e)}); canvas.style.display="none"; wrapC.classList.add("is3d"); cancelAnimationFrame(raf); }catch(e){ console.warn("3B şehir",e); C3=null; canvas.style.display=""; } })
      .catch(()=>{ ISO_STATE.city3d=false; });
  }
  if(reduce) draw(0); else raf=requestAnimationFrame(tick);
  CITY.sync=()=>{ if(!CITY.on) return; const keepSel=sel&&sel.id; list=cityEntries(); L=cityLayout(list); const ev=cityEvents(list); if(ev.length) pushFeed(ev); if(keepSel){ sel=L.list.find(e=>e.id===keepSel)||null; } if(reduce) draw(performance.now()); };
  cleanups.push(()=>{ CITY.on=false; cancelAnimationFrame(raf); window.removeEventListener("resize",onResize); if(C3){ C3.dispose(); C3=null; } });
}
function cityCard(){ return h("section",{class:"panel city-teaser"}, h("b",null,"🏙 Sınıf Şehri"), h("p",{class:"small muted"},"Sınıfın bütün klinikleri tek şehirde. Binan büyüdükçe merkeze taşınır."), h("button",{class:"btn",onclick:cityScreen},"Şehre git")); }

function cityCar(R,ctx,cam,px,py,alongY,dir,col,night){
  const L=.74, Wd=.4, hl=L/2, hw=Wd/2; const z=cam.z;
  const at=(a,b,zz)=>alongY? R.P(px+b,py+a,zz) : R.P(px+a,py+b,zz);
  R.poly([at(-hl,-hw,0),at(hl,-hw,0),at(hl+.08,hw+.08,0),at(-hl+.08,hw+.08,0)].map((q,i)=>q),"rgba(20,30,35,.22)");
  [[-hl*.6,-hw],[hl*.6,-hw],[-hl*.6,hw],[hl*.6,hw]].forEach(([a,b])=>{ const [wx,wy]=at(a,b,.07); ctx.fillStyle="#1b1b1b"; ctx.beginPath(); ctx.ellipse(wx,wy,2.6*z,2.2*z,0,0,7); ctx.fill(); ctx.fillStyle="#b0bec5"; ctx.beginPath(); ctx.ellipse(wx,wy,1.1*z,.95*z,0,0,7); ctx.fill(); });
  if(alongY){ R.box(px-hw,py-hl,.05,Wd,L,.17,col,{noShadow:true}); R.box(px-hw+.03,py-hl*.45,.22,Wd-.06,L*.5,.13,"#9fd3ec",{noShadow:true,top:col}); }
  else { R.box(px-hl,py-hw,.05,L,Wd,.17,col,{noShadow:true}); R.box(px-hl*.45,py-hw+.03,.22,L*.5,Wd-.06,.13,"#9fd3ec",{noShadow:true,top:col}); }
  const lamp=(a,b,c1,r,glow)=>{ const [lx,ly]=at(a,b,.15); if(glow){ const g=ctx.createRadialGradient(lx,ly,0,lx,ly,r*4*z); g.addColorStop(0,c1.replace("1)",".55)")); g.addColorStop(1,c1.replace("1)","0)")); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(lx,ly,r*4*z,0,7); ctx.fill(); } ctx.fillStyle=c1; ctx.beginPath(); ctx.arc(lx,ly,r*z,0,7); ctx.fill(); };
  [-hw*.6,hw*.6].forEach(b=>{ lamp(dir*hl,b,"rgba(255,246,200,1)",1.3,night); lamp(-dir*hl,b,"rgba(255,60,60,1)",1.1,night); });
  if(night){ const [fx,fy]=at(dir*(hl+.9),0,0); const [ox,oy]=at(dir*hl,0,.05); const g=ctx.createLinearGradient(ox,oy,fx,fy); g.addColorStop(0,"rgba(255,240,180,.35)"); g.addColorStop(1,"rgba(255,240,180,0)"); ctx.fillStyle=g; ctx.beginPath(); const s1=at(dir*hl,-hw,0), s2=at(dir*hl,hw,0), e1=at(dir*(hl+1.0),hw+.3,0), e2=at(dir*(hl+1.0),-hw-.3,0); ctx.moveTo(s1[0],s1[1]); ctx.lineTo(s2[0],s2[1]); ctx.lineTo(e1[0],e1[1]); ctx.lineTo(e2[0],e2[1]); ctx.closePath(); ctx.fill(); }
}

/* ---------- 🏙 3B SINIF ŞEHRİ ---------- */
function city3D(stage, L, opts){
  const T=window.THREE; const mob=IS_M()||window.innerWidth<700; const night=!!opts.night, sunset=!!opts.sunset;
  const renderer=new T.WebGLRenderer({antialias:!mob,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(mob?1.5:2,window.devicePixelRatio||1)); renderer.outputEncoding=T.sRGBEncoding; renderer.shadowMap.enabled=!mob; renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.domElement.className="city3d-canvas"; stage.append(renderer.domElement);
  const scene=new T.Scene(); const sky=night?"#0e1a2f":sunset?"#f3b38a":"#a9d3f2"; scene.background=new T.Color(sky); scene.fog=new T.Fog(sky,L.size*1.2,L.size*3.2);
  scene.add(new T.HemisphereLight(night?0x7f93c8:0xf3f8ff, night?0x1c2a1c:0x7fa87f, night?.45:.6));
  const sun=new T.DirectionalLight(night?0x9fb4ff:0xfff1d6, night?.35:1.0); sun.position.set(L.size*.7,L.size*1.1,L.size*.3); sun.castShadow=!mob;
  sun.shadow.mapSize.set(1024,1024); const sc=sun.shadow.camera; sc.left=-L.size; sc.right=L.size; sc.top=L.size; sc.bottom=-L.size; sc.far=L.size*4; sun.target.position.set(L.size/2,0,L.size/2); scene.add(sun,sun.target);
  const MC={}; const M=(c,o)=>{ const k=c+JSON.stringify(o||{}); return MC[k]||(MC[k]=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.7,metalness:.05},o||{}))); };
  const GLOW=(c,i)=>M(c,{emissive:c,emissiveIntensity:i||1});
  const shade=(c,f)=>{ const k=new T.Color(c); k.offsetHSL(0,0,f); return "#"+k.getHexString(); };
  const BOX=new T.BoxGeometry(1,1,1), CYL=new T.CylinderGeometry(1,1,1,16), SPH=new T.SphereGeometry(1,14,10), CONE=new T.ConeGeometry(1,1,16);
  const add=(geo,mat,w,h,d,x,y,z,par)=>{ const m=new T.Mesh(geo,typeof mat==="string"?M(mat):mat); m.scale.set(w,h,d); m.position.set(x,y+h/2,z); m.castShadow=!mob; m.receiveShadow=true; (par||scene).add(m); return m; };
  const B=(w,h,d,c,x,y,z,par)=>add(BOX,c,w,h,d,x,y,z,par), Cy=(r,h,c,x,y,z,par)=>add(CYL,c,r,h,r,x,y,z,par), Sp=(r,c,x,y,z,par)=>{ const m=add(SPH,c,r,r,r,x,y-r/2,z,par); m.position.y=y; return m; };
  const label=(text,bg)=>{ const cv=document.createElement("canvas"); const ctx=cv.getContext("2d"); ctx.font="700 30px system-ui,sans-serif"; const w=Math.ceil(ctx.measureText(text).width)+30; cv.width=w; cv.height=48;
    ctx.fillStyle=bg||"rgba(18,48,43,.88)"; const r=22; ctx.beginPath(); ctx.moveTo(r,0); ctx.arcTo(w,0,w,48,r); ctx.arcTo(w,48,0,48,r); ctx.arcTo(0,48,0,0,r); ctx.arcTo(0,0,w,0,r); ctx.fill();
    ctx.fillStyle="#fff"; ctx.font="700 30px system-ui,sans-serif"; ctx.textBaseline="middle"; ctx.fillText(text,15,25);
    const tx=new T.CanvasTexture(cv); tx.encoding=T.sRGBEncoding; const sp=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false})); sp.scale.set(w/48*.9,.9,1); sp.renderOrder=10; return sp; };
  // zemin, yollar
  B(L.size+40,.2,L.size+40,night?"#2c4f37":"#8fca8f",L.size/2,-.2,L.size/2);
  const asph=night?"#3a434a":"#6f7b82";
  for(let k=0;k<=L.G;k++){ const c=k*L.CELL; B(L.size+2,.06,1.25,asph,L.size/2,0,c); B(1.25,.061,L.size+2,asph,c,0,L.size/2);
    for(let t=1;t<L.size;t+=2.2){ B(.7,.07,.08,"#f5f5f0",t,0,c); B(.08,.071,.7,"#f5f5f0",c,0,t); } }
  // meydan
  const P2=L.plaza; B(P2.w,.1,P2.d,"#e6dfd2",P2.x+P2.w/2,0,P2.y+P2.d/2); Cy(1.1,.35,"#b0bec5",P2.x+P2.w/2,.1,P2.y+P2.d/2); Cy(.95,.06,M("#4fc3f7",{roughness:.1,transparent:true,opacity:.85}),P2.x+P2.w/2,.42,P2.y+P2.d/2);
  Cy(.12,.9,"#eceff1",P2.x+P2.w/2,.4,P2.y+P2.d/2); const fsp=label("🦷 Sınıf Meydanı","rgba(28,117,98,.9)"); fsp.position.set(P2.x+P2.w/2,2.1,P2.y+P2.d/2); scene.add(fsp);
  const tree=(x,z,s)=>{ s=s||1; Cy(.08*s,.7*s,"#6d4c41",x,0,z); Sp(.55*s,night?"#2e6b3f":"#43a047",x,.95*s,z); Sp(.38*s,night?"#3b7d4c":"#66bb6a",x+.2*s,1.25*s,z+.1*s); };
  (L.parks||[]).forEach(p=>{ B(p.w,.08,p.d,night?"#3c7a4a":"#9ccc65",p.x+p.w/2,0,p.y+p.d/2); for(let k=0;k<4;k++) tree(p.x+.9+(k%2)*(p.w-1.8),p.y+.9+Math.floor(k/2)*(p.d-1.8),.9); });
  for(let k=0;k<L.G;k++){ tree(k*L.CELL+L.CELL/2,-1.6,.8); tree(-1.6,k*L.CELL+L.CELL/2,.8); }
  // binalar
  const pick=[]; const anims=[];
  const winMat=night?GLOW("#ffe08a",.9):M("#a9d6f0",{roughness:.15,metalness:.4});
  const building=(e)=>{ const g=new T.Group(); g.position.set(e.gx+e.pw/2,0,e.gy+e.pd/2); scene.add(g);
    const fx=(e.snap&&e.snap.fx)||{}; const ac=fx.ac||e.hue||"#26a69a"; const th=fx.th||""; const fs=fx.fs||"karo";
    const m=e.model||0; const w=e.pw*.8, d=e.pd*.72, fz=d/2;
    const lux=th==="luks", kid=th==="cocuk", eco=th==="doga";
    const trim=lux? M("#d4af37",{metalness:.5,roughness:.3}) : M(shade(ac,-.15));
    const wall=M(lux?"#f3ece0": kid? "#fff4e0" : "#f3efe8",{roughness:.85});
    const glass=night? GLOW("#ffd98a",.9) : M("#9fd0ea",{roughness:.12,metalness:.35});
    const base= fs==="parke"? M("#c98f55",{roughness:.6}) : fs==="mermer"? M("#f4f2ee",{roughness:.25}) : M("#d9d2c6",{roughness:.8});
    const signTex=(text)=>{ const cv=document.createElement("canvas"); cv.width=256; cv.height=64; const cx=cv.getContext("2d");
      cx.fillStyle=lux?"#2b2b2b":ac; cx.fillRect(0,0,256,64); cx.fillStyle=lux?"#e8c766":"#ffffff"; cx.font="700 30px system-ui,sans-serif"; cx.textAlign="center"; cx.textBaseline="middle";
      cx.fillText(text.length>16? text.slice(0,15)+"…" : text,128,34); const t=new T.CanvasTexture(cv); t.encoding=T.sRGBEncoding; return t; };
    const sign=(wd,ht,y,z)=>{ const s=new T.Mesh(new T.PlaneGeometry(wd,ht),new T.MeshBasicMaterial({map:signTex((()=>{ const w2=String(e.nick||"Klinik").split(" ").filter(Boolean); const nm=/\.$/.test(w2[0]||"")&&w2[1]? w2[0]+" "+w2[1] : (w2[0]||"Klinik"); return /diş|klinik|poli/i.test(nm)? nm : nm+" Diş"; })())})); s.position.set(0,y,z); g.add(s); B(wd+.06,ht+.06,.04,lux?"#d4af37":shade(ac,-.25),0,y-ht/2-.03,z-.025,g); };
    const planters=(z)=>{ [-1,1].forEach(sx=>{ Cy(.16,.26,M(eco?"#8d6e63":"#eceff1"),sx*(w/2-.15),0,z); Sp(.2,eco?"#2e7d32":"#43a047",sx*(w/2-.15),.42,z); if(eco) Sp(.14,"#66bb6a",sx*(w/2-.15)+.08,.55,z+.05); }); };
    B(e.pw,.08,e.pd,e.me?"#ffe082":"#d7d4cc",0,0,0,g);
    let top=.5;
    if(m===0){ for(let k=0;k<4;k++) B(.06,.5,e.pd*.9,"#a1887f",(k<2?-1:1)*e.pw*.42,0,0,g); B(.9,.6,.06,"#ffffff",0,0,e.pd*.36,g); top=1; }
    else if(m===1){ // tenteli mahalle muayenehanesi
      const h=1.05; add(BOX,wall,w,h,d,0,0,0,g); add(BOX,base,w+.02,.32,d+.02,0,0,0,g);
      add(BOX,glass,w*.62,.5,.02,-w*.1,.32,fz+.012,g); add(BOX,trim,w*.64,.04,.05,-w*.1,.82,fz+.02,g);
      add(BOX,M("#5d4037",{roughness:.5}),.3,.68,.03,w*.32,.1,fz+.015,g); add(BOX,glass,.18,.34,.01,w*.32,.36,fz+.034,g);
      const N=7; for(let k=0;k<N;k++){ const s2=new T.Mesh(BOX,M(k%2? (kid?["#ffb74d","#64b5f6","#81c784"][k%3]:"#ffffff") : ac,{roughness:.9})); s2.scale.set(w/N+.005,.04,.5); s2.position.set(-w/2+w/N*(k+.5),.98,fz+.22); s2.rotation.x=.42; s2.castShadow=true; g.add(s2); }
      sign(w*.55,.22,1.2,fz+.04); planters(fz+.32); top=h+.35; }
    else if(m<=3){ // köşesi camlı klinik
      const fl=m===2?2:3, fh=.85, h=fl*fh; add(BOX,wall,w,h,d,0,0,0,g); add(BOX,base,w+.02,.36,d+.02,0,0,0,g);
      add(BOX,glass,.36,h-.2,.36,w/2-.17,.1,fz-.17,g);
      [[w/2-.01,fz-.01],[w/2-.36,fz-.01],[w/2-.01,fz-.36]].forEach(([x,z])=>add(BOX,trim,.04,h-.15,.04,x,.08,z,g));
      for(let f=0;f<fl;f++){ const y=.4+f*fh; for(let k=0;k<2;k++){ const x=-w/2+.32+k*.48; add(BOX,glass,.3,.44,.02,x,y,fz+.012,g); add(BOX,trim,.34,.04,.05,x,y-.03,fz+.02,g); } }
      add(BOX,M("#5d4037",{roughness:.5}),.32,.66,.03,-w/2+.55,0,fz+.015,g); add(BOX,trim,.5,.05,.3,-w/2+.55,.72,fz+.14,g);
      add(BOX,trim,w+.06,.08,d+.06,0,h,0,g); for(let k=0;k<6;k++) add(BOX,trim,.03,.18,.03,-w/2+k*w/5,h+.08,fz,g); add(BOX,trim,w,.03,.03,0,h+.25,fz,g);
      sign(w*.5,.2,h-.25,fz+.03); planters(fz+.25); top=h+.3; }
    else { // geri çekilmiş girişli diş merkezi
      const fl=m===4?5:8, fh=.75, h=fl*fh, inset=.35;
      add(BOX,wall,w,h,d,0,0,-.02,g);
      add(BOX,base,w+.02,.12,d+.3,0,0,.12,g);
      add(BOX,glass,w*.42,.95,.02,0,.12,fz-inset,g);
      add(BOX,M("#eceff1",{roughness:.3,metalness:.3}),w*.46,.06,inset+.1,0,1.1,fz-inset/2,g);
      [-1,1].forEach(sx=>add(CYL,lux?trim:M("#eceff1",{roughness:.4}),.05,1.1,.05,sx*w*.22,0,fz-.02,g));
      for(let f=1;f<fl;f++){ const y=.3+f*fh; add(BOX,glass,w*.86,fh*.55,.02,0,y,fz+.005,g); add(BOX,trim,w*.9,.05,.06,0,y-.06,fz+.02,g); }
      add(BOX,trim,.08,h,.08,-w/2,0,fz,g); add(BOX,trim,.08,h,.08,w/2,0,fz,g);
      add(BOX,trim,w+.1,.1,d+.1,0,h,0,g);
      sign(w*.6,.24,1.45,fz+.03);
      if(eco){ for(let k=0;k<4;k++) Sp(.16,"#43a047",-w/2+.2+k*(w-.4)/3,h+.15,fz-.1); }
      Cy(.35,.04,"#e53935",0,h+.1,0,g); B(.4,.08,.12,"#ffffff",0,h+.15,0,g); B(.12,.08,.4,"#ffffff",0,h+.15,0,g);
      top=h+.25;
      if(m===5){ const t=Sp(.55,M("#ffffff",{emissive:night?"#ffffff":"#000000",emissiveIntensity:night?.4:0}),0,top+.8,0,g); t.scale.set(.55,.75,.5); anims.push(t); top+=1.5; } }
    if(e.me){ const ring=new T.Mesh(new T.TorusGeometry(e.pw*.62,.05,8,40),GLOW("#ffd54f",1.4)); ring.rotation.x=Math.PI/2; ring.position.y=.12; g.add(ring); anims.push(ring); }
    if(e.champ){ const cr=label(["","🥇","🥈","🥉"][e.champ]+" Şampiyon","rgba(184,134,11,.92)"); cr.position.set(0,top+1.3,0); g.add(cr); }
    const lb=label((e.me?"⭐ ":"")+e.nick,e.me?"rgba(184,134,11,.92)":"rgba(18,48,43,.85)"); lb.position.set(0,top+.6,0); g.add(lb);
    const hit=new T.Mesh(BOX,M("#fff",{transparent:true,opacity:0})); hit.scale.set(e.pw,top+.6,e.pd); hit.position.y=(top+.6)/2; hit.userData.e=e; g.add(hit); pick.push(hit); };
  L.list.forEach(building);
  // arabalar
  const cars=[]; const CC=["#e53935","#1e88e5","#fdd835","#43a047","#8e24aa","#fb8c00"];
  for(let i=0;i<(mob?8:16);i++){ const g=new T.Group(); scene.add(g); B(.9,.32,.45,CC[i%CC.length],0,.08,0,g); B(.5,.24,.42,"#263238",-.05,.38,0,g);
    if(night){ B(.03,.06,.1,GLOW("#fff7d1",2.5),.46,.2,.12,g); B(.03,.06,.1,GLOW("#fff7d1",2.5),.46,.2,-.12,g); }
    const ax=i%2? "x":"z", lane=Math.floor(Math.random()*(L.G+1))*L.CELL, dir=Math.random()<.5?1:-1;
    cars.push({g,ax,lane,dir,t:Math.random()*L.size,v:1.6+Math.random()*1.4}); }
  // kamera
  const cam=new T.PerspectiveCamera(32,1,.1,L.size*8);
  const st={tx:L.size/2,tz:L.size/2,dist:L.size*1.25,yaw:Math.PI/4,pitch:.85};
  const meE=L.list.find(e=>e.me); if(meE){ st.tx=meE.gx+meE.pw/2; st.tz=meE.gy+meE.pd/2; st.dist=L.size*(mob?1.35:.8); }
  const upd=()=>{ const r=st.dist; cam.position.set(st.tx+Math.sin(st.yaw)*Math.cos(st.pitch)*r, Math.sin(st.pitch)*r, st.tz+Math.cos(st.yaw)*Math.cos(st.pitch)*r); cam.lookAt(st.tx,0,st.tz); };
  const fit=()=>{ const w=stage.clientWidth||300, h=stage.clientHeight||300; renderer.setSize(w,h,false); renderer.domElement.style.width=w+"px"; renderer.domElement.style.height=h+"px"; cam.aspect=w/h; cam.updateProjectionMatrix(); };
  fit(); upd();
  let tw=null; const fly=(to)=>{ tw={from:Object.assign({},st),to,t:0}; };
  // etkileşim
  const el=renderer.domElement, ptrs=new Map(); let drag=null, pinch=null, moved=false;
  el.addEventListener("pointerdown",ev=>{ el.setPointerCapture(ev.pointerId); ptrs.set(ev.pointerId,{x:ev.clientX,y:ev.clientY}); moved=false; tw=null;
    if(ptrs.size===1) drag={x:ev.clientX,y:ev.clientY,tx:st.tx,tz:st.tz}; if(ptrs.size===2){ const [a,b]=[...ptrs.values()]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y),dist:st.dist}; drag=null; } });
  el.addEventListener("pointermove",ev=>{ if(!ptrs.has(ev.pointerId)) return; ptrs.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
    if(pinch&&ptrs.size>=2){ const [a,b]=[...ptrs.values()]; st.dist=Math.max(8,Math.min(L.size*2.2,pinch.dist*pinch.d/Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)))); moved=true; upd(); return; }
    if(drag){ const dx=ev.clientX-drag.x, dy=ev.clientY-drag.y; if(Math.abs(dx)+Math.abs(dy)>5) moved=true; const k=st.dist/ (el.clientHeight||400) * 1.6;
      const cs=Math.cos(st.yaw), sn=Math.sin(st.yaw); st.tx=drag.tx-(dx*cs + dy*sn)*k; st.tz=drag.tz-(-dx*sn + dy*cs)*k; upd(); } });
  const ray=new T.Raycaster(), v2=new T.Vector2();
  const up=ev=>{ const tap=!moved&&ptrs.size===1; ptrs.delete(ev.pointerId); if(ptrs.size<2) pinch=null; if(!ptrs.size) drag=null;
    if(tap){ const r=el.getBoundingClientRect(); v2.set((ev.clientX-r.left)/r.width*2-1, -(ev.clientY-r.top)/r.height*2+1); ray.setFromCamera(v2,cam); const h=ray.intersectObjects(pick,false)[0];
      if(h){ const e=h.object.userData.e; fly({tx:e.gx+e.pw/2,tz:e.gy+e.pd/2,dist:Math.min(st.dist,L.size*.6),yaw:st.yaw,pitch:st.pitch}); opts.onPick&&opts.onPick(e); } } };
  el.addEventListener("pointerup",up); el.addEventListener("pointercancel",up);
  el.addEventListener("wheel",ev=>{ ev.preventDefault(); st.dist=Math.max(8,Math.min(L.size*2.2,st.dist*(ev.deltaY<0?.88:1.13))); upd(); },{passive:false});
  // döngü
  let raf=0, last=0, alive=true;
  const frame=(now)=>{ if(!alive) return; if(!stage.isConnected){ dispose(); return; } raf=requestAnimationFrame(frame); const dt=Math.min(.05,(now-(last||now))/1000); last=now;
    if(tw){ tw.t=Math.min(1,tw.t+dt*1.8); const e=tw.t<.5?2*tw.t*tw.t:1-Math.pow(-2*tw.t+2,2)/2; ["tx","tz","dist","yaw","pitch"].forEach(k=>{ if(tw.to[k]!=null) st[k]=tw.from[k]+(tw.to[k]-tw.from[k])*e; }); upd(); if(tw.t>=1) tw=null; }
    cars.forEach(c=>{ c.t+=c.dir*c.v*dt; if(c.t>L.size+2) c.t=-2; if(c.t<-2) c.t=L.size+2; const off=c.dir>0?.3:-.3;
      if(c.ax==="x"){ c.g.position.set(c.t,0,c.lane+off); c.g.rotation.y=c.dir>0?0:Math.PI; } else { c.g.position.set(c.lane+off,0,c.t); c.g.rotation.y=c.dir>0?-Math.PI/2:Math.PI/2; } });
    anims.forEach((a,i)=>{ if(a.geometry&&a.geometry.type==="TorusGeometry"){ const s=1+Math.sin(now/400)*.06; a.scale.set(s,s,s); } else a.rotation.y+=dt*.6; });
    renderer.render(scene,cam); };
  raf=requestAnimationFrame(frame);
  const ro=new ResizeObserver(()=>{ fit(); }); ro.observe(stage);
  function dispose(){ alive=false; cancelAnimationFrame(raf); try{ ro.disconnect(); }catch(e){} try{ renderer.dispose(); renderer.forceContextLoss(); }catch(e){} }
  window.__city3={st,upd,list:L.list};
  return {dispose, zoom:f=>{ st.dist=Math.max(8,Math.min(L.size*2.2,st.dist/f)); upd(); }, home:()=>fly(meE?{tx:meE.gx+meE.pw/2,tz:meE.gy+meE.pd/2,dist:L.size*(mob?1.35:.8),yaw:Math.PI/4,pitch:.85}:{tx:L.size/2,tz:L.size/2,dist:L.size*1.25,yaw:Math.PI/4,pitch:.85}),
    rot:d=>fly({yaw:st.yaw+d*Math.PI/2}), canvas:renderer.domElement};
}

/* ---------- efektler: uçan yazı, parçacık, ses ---------- */
let LASTPT=null; window.addEventListener("pointerdown",e=>{ LASTPT={x:e.clientX,y:e.clientY}; },true);
function fxText(t,col){ if(reduceMotion()) return; const p=LASTPT||{x:innerWidth/2,y:innerHeight/2};
  const el=h("div",{class:"fx-float","aria-hidden":"true",style:{left:p.x+"px",top:p.y+"px",color:col||"#f9a825"}},t); document.body.append(el); setTimeout(()=>el.remove(),1400);
  const b=h("div",{class:"fx-burst","aria-hidden":"true",style:{left:p.x+"px",top:p.y+"px"}});
  for(let i=0;i<12;i++){ const s=document.createElement("i"); const a=i/12*Math.PI*2, r=30+Math.random()*18; s.style.setProperty("--dx",(Math.cos(a)*r)+"px"); s.style.setProperty("--dy",(Math.sin(a)*r)+"px"); s.style.background=["#ffd54f","#4fc3f7","#81c784","#f48fb1"][i%4]; b.append(s); }
  document.body.append(b); setTimeout(()=>b.remove(),800); }
let SND_ON=(()=>{ try{ return localStorage.getItem("tepsi.sound")==="1"; }catch(e){ return false; } })(), ACX=null;
function sfx(kind){ if(!SND_ON) return; try{ ACX=ACX||new (window.AudioContext||window.webkitAudioContext)(); const t0=ACX.currentTime;
  const tone=(f,st,dur,type,vol)=>{ const o=ACX.createOscillator(), g=ACX.createGain(); o.type=type||"sine"; o.frequency.setValueAtTime(f,t0+st); g.gain.setValueAtTime(0.0001,t0+st); g.gain.exponentialRampToValueAtTime(vol||.12,t0+st+.015); g.gain.exponentialRampToValueAtTime(0.0001,t0+st+dur); o.connect(g); g.connect(ACX.destination); o.start(t0+st); o.stop(t0+st+dur+.03); };
  if(kind==="coin"){ tone(988,0,.09,"square",.04); tone(1319,.08,.18,"square",.04); }
  else if(kind==="ok"){ tone(660,0,.1); tone(880,.09,.18); }
  else if(kind==="bad"){ tone(300,0,.14,"triangle",.1); tone(220,.12,.22,"triangle",.1); }
  else if(kind==="build"){ tone(196,0,.14,"triangle",.14); tone(392,.1,.12); tone(523,.2,.22); }
  else if(kind==="up"){ [523,659,784,1047].forEach((f,i)=>tone(f,i*.07,.16)); }
 }catch(e){} }
function setSound(on){ SND_ON=on; try{ localStorage.setItem("tepsi.sound",on?"1":"0"); }catch(e){} toast(on?"🔊 Ses efektleri açık":"🔇 Ses efektleri kapalı"); if(on) sfx("ok"); }
(function(){ const orig=collectClinicIncome; collectClinicIncome=function(){ const a=orig.apply(this,arguments); if(a>0){ try{ fxText(`+${fmt(a)} 🪙`); sfx("coin"); }catch(e){} } return a; }; })();

/* ---------- 👥 PERSONEL SİSTEMİ ---------- */
const STAFF_ROLES={
  sekreter:{ic:"🧑‍💼",t:"Sekreter",d:"Kabul ve ödeme işlemlerini hızlandırır. İkinci sekreter bankoda ikinci sıra açar.",base:900,grow:2.2,max:3,pay:6,dept:null,mod:"desk"},
  hekim:{ic:"🦷",t:"Hekim",d:"Atandığı bölümde tedaviyi hızlandırır ve geliri artırır.",base:1500,grow:1.9,max:6,pay:14,dept:true,mod:"chair"},
  asistan:{ic:"🧑‍⚕️",t:"Klinik asistanı",d:"Atandığı bölümde hekime yardım eder; tedavi daha da hızlanır.",base:700,grow:1.8,max:6,pay:7,dept:true,mod:"chair"},
  steril:{ic:"♨️",t:"Sterilizasyon görevlisi",d:"Alet döngüsünü hızlandırır: bütün bölümlere küçük hız ve itibar katkısı.",base:1100,grow:2.0,max:2,pay:8,dept:null,mod:"all"},
  temizlik:{ic:"🧹",t:"Temizlik görevlisi",d:"Koridorları ve odaları paspaslar: klinik daha yavaş kirlenir, biriken kir zamanla temizlenir.",base:600,grow:1.9,max:3,pay:5,dept:null,mod:"all"},
  cayci:{ic:"🫖",t:"Çaycı",d:"Bekleyen hastalara çay ve kahve ikram eder: hastalar daha sabırlı bekler, itibar ve gelir artar.",base:800,grow:2.0,max:2,pay:5,dept:null,mod:"all"}
};
const STAFF_DEPTS=[["op1","🪑","Muayene odası 1"],["op2","🪥","Muayene odası 2"],["endo","🌀","Endodonti"],["perio","🪒","Periodontoloji"],["surgery","🦴","Cerrahi"],["implant","🔩","İmplantoloji"],["lab","🧪","Protez laboratuvarı"]];
const STAFF_DEPT_MOD={op1:["asistan","steril"],op2:["asistan","steril"],endo:"endo",perio:"perio",surgery:"cer",implant:"cer",lab:"tam"};
const STAFF_NAMES=["Elif","Mert","Zeynep","Burak","Ayşe","Can","Derya","Emre","Selin","Kerem","Nur","Yusuf","Ece","Ali","Melis","Onur","İrem","Deniz","Sude","Kaan"];
const STAFF_AV=["👩‍⚕️","👨‍⚕️","🧑‍⚕️","👩‍💼","👨‍💼","🧑‍💼"];
const STAFF_LV_NAMES=["","Yeni","Deneyimli","Uzman","Kıdemli","Başhekim yardımcısı"];
const STAFF_LV_MULT=[0,1,1.18,1.38,1.6,1.9];
const STAFF_TRAIN_Q=[0,0,8,12,18,26];
function staffList(){ if(!Array.isArray(S.clinic.staff)) S.clinic.staff=[]; return S.clinic.staff; }
function staffOf(role){ return staffList().filter(p=>p.role===role); }
function staffCost(role){ const R=STAFF_ROLES[role]; return Math.round(R.base*Math.pow(R.grow,staffOf(role).length)); }
function staffPayPerHour(){ return staffList().reduce((s,p)=>s+Math.round(STAFF_ROLES[p.role].pay*(1+(p.lv-1)*.45)),0); }
function staffDeskMult(){ const n=staffOf("sekreter"); if(!n.length) return 1; return 1+n.reduce((s,p)=>s+STAFF_LV_MULT[p.lv]*.35,0); }
function staffDeskLanes(){ return Math.min(3,1+Math.max(0,staffOf("sekreter").length-1)); }
function staffSterilMult(){ return 1+staffOf("steril").reduce((s,p)=>s+STAFF_LV_MULT[p.lv]*.08,0); }
function staffRoomMult(room){ let m=1;
  staffList().forEach(p=>{ if(p.dept!==room) return; if(p.role==="hekim") m+=STAFF_LV_MULT[p.lv]*.45; if(p.role==="asistan") m+=STAFF_LV_MULT[p.lv]*.25; });
  return m*staffSterilMult(); }
function staffIncomeBonus(){ let b=0; staffList().forEach(p=>{ if(p.role==="hekim") b+=STAFF_LV_MULT[p.lv]*4; if(p.role==="asistan") b+=STAFF_LV_MULT[p.lv]*2; if(p.role==="sekreter") b+=STAFF_LV_MULT[p.lv]*2; if(p.role==="steril") b+=STAFF_LV_MULT[p.lv]*2; if(p.role==="cayci") b+=STAFF_LV_MULT[p.lv]*2.5; if(p.role==="temizlik") b+=STAFF_LV_MULT[p.lv]*1; }); return Math.round(b); }
function staffRepBonus(){ return Math.min(15, staffOf("steril").reduce((s,p)=>s+p.lv,0)*2 + staffOf("cayci").reduce((s,p)=>s+p.lv,0) + staffList().filter(p=>p.lv>=3).length); }
/* ---------- 🧼 HİJYEN: klinik zamanla kirlenir; temizlik görevlisi ya da elle temizlik ---------- */
const DIRT_CAP_H=36;
function dirtGrowth(){ let n=0; try{ n=getLayout().length; }catch(e){} return 3+.3*n; }
function dirtCleanPow(){ return staffOf("temizlik").reduce((s,p)=>s+STAFF_LV_MULT[p.lv]*3.5,0); }
function dirtNet(){ return dirtGrowth()-dirtCleanPow(); }
function clinicDirt(){ const c=S.clinic; if(!c || !(Number(c.buildTier)>=1)) return 0; if(c.dirtAt==null){ c.dirt=0; c.dirtAt=Date.now(); }
  const hh=Math.min(DIRT_CAP_H,Math.max(0,(Date.now()-c.dirtAt)/3600000)); return Math.max(0,Math.min(100,(Number(c.dirt)||0)+dirtNet()*hh)); }
function dirtSet(v){ S.clinic.dirt=Math.max(0,Math.min(100,v)); S.clinic.dirtAt=Date.now(); }
function clinicCleanMult(){ const d=clinicDirt(); return d<=30? 1 : 1-Math.min(.3,(d-30)/70*.3); }
function dirtRepPen(){ const d=clinicDirt(); return d>50? Math.round((d-50)/10) : 0; }
function dirtLabel(d){ return d<20?"Pırıl pırıl":d<40?"Temiz":d<60?"Biraz kirli":d<80?"Kirli":"Çok kirli"; }
function dirtCleanQuiz(after){ const d=clinicDirt(); if(d<5){ toast("Klinik zaten pırıl pırıl ✨"); return; }
  const pool=P.mcq.filter(x=>x.m==="steril"); const q=pool[Math.floor(Math.random()*pool.length)]; if(!q){ dirtSet(0); save(); after&&after(); return; }
  openCase({id:"c"+Date.now(), mod:q.m, qid:q.id, name:"Hijyen denetimi", complaint:`Klinik ${dirtLabel(d).toLowerCase()} (%${Math.round(d)}). Genel temizliği başlatmak için enfeksiyon kontrolü sorusunu doğru cevapla.`, clean:true, title:"Genel temizlik"}, after); }
function hygienePanel(redraw){ const d=clinicDirt(), net=dirtNet(), cl=staffOf("temizlik").length;
  return h("section",{class:"panel hyg-sec"}, h("h3",null,"🧼 Hijyen"),
    h("div",{class:"hyg-bar"}, h("i",{style:{width:Math.round(100-d)+"%",background:d<40?"#43a047":d<70?"#f9a825":"#e53935"}})),
    h("p",{class:"small"}, `Temizlik: %${Math.round(100-d)} · ${dirtLabel(d)}`+(d>30?` · gelir −%${Math.round((1-clinicCleanMult())*100)}`:"")+(dirtRepPen()?` · itibar −${dirtRepPen()}`:"")),
    h("p",{class:"small muted"}, net>0? `Klinik saatte %${net.toFixed(1)} kirleniyor`+(cl?` (${cl} temizlik görevlisi yavaşlatıyor)`:" — temizlik görevlisi al ya da elle temizle.") : `Temizlik ekibin yetiyor: kir saatte %${(-net).toFixed(1)} azalıyor ✨`),
    h("button",{class:"btn sm",onclick:()=>dirtCleanQuiz(redraw)},"🧽 Genel temizlik yap (soru)")); }
function staffHire(role){
  const R=STAFF_ROLES[role]; if(staffOf(role).length>=R.max){ toast(`En fazla ${R.max} ${R.t.toLowerCase()} alabilirsin.`); return false; }
  const price=staffCost(role);
  if(!clinicSpend(price)){ toast(`${fmt(Math.max(0,price-S.coins))} jeton daha gerekli.`); return false; }
  const used=staffList().map(p=>p.name);
  const name=STAFF_NAMES.filter(n=>!used.includes(n))[0]||STAFF_NAMES[Math.floor(Math.random()*STAFF_NAMES.length)];
  const p={id:"s"+Date.now().toString(36)+Math.floor(Math.random()*99), role, name, av:STAFF_AV[Math.floor(Math.random()*STAFF_AV.length)], lv:1, dept:null, q:0};
  if(R.dept){ const free=STAFF_DEPTS.map(d=>d[0]).filter(d=>roomUnlockedId(d)); p.dept=free.find(d=>!staffList().some(x=>x.role===role&&x.dept===d))||free[0]||null; }
  staffList().push(p); S.clinic.invested+=price; try{ progTrack("hire",1); }catch(e){}
  try{ fxText(`${R.ic} ${name}`,"#1c7562"); sfx("build"); }catch(e){}
  clinicActivity(`${name} ekibe katıldı (${R.t}).`,R.ic); save(); pushBoard();
  toast(`${R.ic} ${name} işe alındı!`); return true;
}
function roomUnlockedId(id){ try{ const L=getLayout(); const q=L.find(x=>x.id===id); if(!q) return false; const D=ROOM_DEF[id]; return !D || Number(S.clinic.buildTier)>=D.tier; }catch(e){ return false; } }
function staffTrainNeed(p){ return STAFF_TRAIN_Q[Math.min(5,p.lv+1)]||0; }
function staffTrainMod(p){ const d=p.dept&&STAFF_DEPT_MOD[p.dept]; if(Array.isArray(d)) return d; if(d) return [d]; return (p.role==="steril"||p.role==="temizlik")? ["steril"] : p.role==="cayci"? ["asistan"] : ["asistan","steril"]; }
function staffTrain(p){
  if(p.lv>=5){ toast("Bu personel en üst seviyede."); return; }
  const need=staffTrainNeed(p), mods=staffTrainMod(p), left=need-(p.q||0);
  const names=mods.map(m=>(MODS.find(x=>x.id===m)||{}).name||m).join(" / ");
  ask(`${STAFF_ROLES[p.role].ic} ${p.name} · eğitim`,
    `Seviye ${p.lv} → ${p.lv+1} (${STAFF_LV_NAMES[p.lv+1]}). Konu: ${names}. ${left} doğru cevap kaldı.`,
    "📚 Eğitime başla", ()=>{ STAFF_TRAIN={id:p.id,mods,need}; staffQuiz(mods); });
}
function staffQuiz(mods){
  const have=mods.filter(m=>P.mcq.some(x=>x.m===m)||P.img.some(x=>x.m===m));
  if(!have.length){ toast("Bu bölümde yeterli soru yok."); return; }
  STAFF_TRAIN.prevSel=[...SEL];
  SEL.clear(); have.forEach(m=>SEL.add(m)); S.sel=[...SEL];
  start("quiz");
}
function staffRestoreSel(){ if(STAFF_TRAIN&&STAFF_TRAIN.prevSel){ SEL.clear(); STAFF_TRAIN.prevSel.forEach(m=>SEL.add(m)); S.sel=[...SEL]; save(); } }
let STAFF_TRAIN=null;
function staffTick(ok){
  if(!ok||!STAFF_TRAIN) return;
  const p=staffList().find(x=>x.id===STAFF_TRAIN.id); if(!p){ STAFF_TRAIN=null; return; }
  p.q=(p.q||0)+1;
  if(p.q>=staffTrainNeed(p)){ p.q=0; p.lv=Math.min(5,p.lv+1); staffRestoreSel(); STAFF_TRAIN=null;
    try{ fxText(`★${p.lv} ${p.name}`,"#b8860b"); sfx("up"); confetti(40); }catch(e){}
    clinicActivity(`${p.name} ${STAFF_LV_NAMES[p.lv]} seviyesine yükseldi.`,"⭐");
    toast(`⭐ ${p.name} → ${STAFF_LV_NAMES[p.lv]}`); }
  save();
}
function staffFire(p){
  ask("Personeli çıkar", `${p.name} ekipten çıkarılsın mı? Eğitim ilerlemesi silinir.`, "Çıkar", ()=>{
    S.clinic.staff=staffList().filter(x=>x.id!==p.id); save(); pushBoard(); toast(`${p.name} ekipten çıktı.`); try{ clinic(); }catch(e){} });
}
function staffCard(p,redraw){
  const R=STAFF_ROLES[p.role], need=staffTrainNeed(p), pct=need? Math.round((p.q||0)/need*100):100;
  const deptSel=R.dept? h("select",{class:"staff-sel",onchange:e=>{ p.dept=e.target.value||null; save(); redraw&&redraw(); }},
    h("option",{value:""},"Bölüm seç"),
    STAFF_DEPTS.filter(d=>roomUnlockedId(d[0])).map(d=>h("option",{value:d[0],selected:p.dept===d[0]},`${d[1]} ${d[2]}`))) : null;
  return h("div",{class:"staff-card"},
    h("div",{class:"staff-top"}, h("span",{class:"staff-av"},p.av),
      h("div",null, h("b",null,p.name), h("p",{class:"small muted"},`${R.ic} ${R.t} · ${"★".repeat(p.lv)} ${STAFF_LV_NAMES[p.lv]}`)),
      h("button",{class:"staff-x",title:"Ekipten çıkar",onclick:()=>staffFire(p)},"✕")),
    deptSel,
    p.lv<5? h("div",{class:"staff-tr"}, h("div",{class:"staff-bar"},h("i",{style:{width:pct+"%"}})),
      h("button",{class:"btn sm",onclick:()=>staffTrain(p)},`📚 Eğitim ${p.q||0}/${need}`)) : h("p",{class:"small ok"},"⭐ En üst seviye"),
    h("p",{class:"small muted"},`Maaş: 🪙 ${Math.round(R.pay*(1+(p.lv-1)*.45))}/saat`));
}
const STAFF_GROUPS=[["hekim","Hekimler","Bölümlere atanır; tedaviyi hızlandırır, geliri artırır."],["asistan","Klinik asistanları","Hekime yardım eder; atandığı bölüm hızlanır."],["sekreter","Sekreterler","Kabul bankosunda kayıt ve ödeme alır."],["steril","Sterilizasyon","Alet döngüsünü hızlandırır, itibar katar."],["temizlik","Temizlik","Kliniği temiz tutar, kirlenmeyi yavaşlatır."],["cayci","Çay ve kahve","Bekleyenlere ikram eder; hastalar daha sabırlı bekler."]];
function staffSection(redraw){
  const list=staffList(), pay=staffPayPerHour(); const open=ISO_STATE.staffOpen||(ISO_STATE.staffOpen={});
  const group=([k,title,info])=>{ const R=STAFF_ROLES[k]; if(!R) return null; const mine=staffOf(k), n=mine.length, full=n>=R.max, price=staffCost(k);
    const isOpen=!!open[k];
    const ar=h("span",{class:"stg-ar"},isOpen?"▾":"▸");
    const head=h("button",{class:"stg-head","aria-expanded":isOpen?"true":"false",onclick:()=>{ open[k]=!open[k]; body.hidden=!open[k]; box.classList.toggle("open",open[k]); ar.textContent=open[k]?"▾":"▸"; head.setAttribute("aria-expanded",open[k]?"true":"false"); }}, h("span",{class:"stg-ic"},R.ic), h("span",{class:"stg-t"}, h("b",null,title), h("small",null,info)), h("span",{class:"stg-n"+(n?" on":"")},`${n}/${R.max}`), ar);
    const body=h("div",{class:"stg-body",hidden:!isOpen},
      n? h("div",{class:"staff-grid"}, mine.map(p=>staffCard(p,redraw))) : h("p",{class:"small muted"},`Henüz ${R.t.toLowerCase()} yok.`),
      h("button",{class:"btn sm"+(full?" ghost":""),disabled:full,onclick:()=>{ if(staffHire(k)){ open[k]=true; redraw&&redraw(); } }}, full? "Kadro dolu" : `➕ ${R.t} işe al · 🪙 ${fmt(price)}`),
      h("p",{class:"small muted"},`${R.d} Maaş: 🪙 ${R.pay}/saat'ten başlar.`));
    const box=h("div",{class:"staff-group"+(isOpen?" open":"")}, head, body); return box; };
  return h("section",{class:"panel staff-sec"},
    h("h3",null,"👥 Personel"),
    h("p",{class:"small muted"},`${list.length} kişi · toplam maaş 🪙 ${fmt(pay)}/saat · gelir katkısı +%${staffIncomeBonus()}${staffRepBonus()?` · itibar +${staffRepBonus()}`:""}. Seviye atlatmak için personelin kendi konusundan soru çöz.`),
    (()=>{ const L=(()=>{ try{ return getLayout(); }catch(e){ return []; } })(), has=L.some(q=>q.id==="rest"), tierOk=Number(S.clinic.buildTier)>=((ROOM_DEF.rest||{}).tier||3);
      return h("div",{class:"rest-note"+(has?" ok":"")}, h("b",null, has? "☕ Dinlenme odası açık" : "☕ Dinlenme odası yok"),
        h("span",{class:"small"}, has? "Yorulan hekim ve asistanlar koltukları boşken molaya çıkar: kahve yapar, oturur, toparlanınca döner. Yorgun personel tedavileri biraz daha yavaş yapar; hasta gelirse moladan hemen döner."
          : tierOk? "Personel yoruldukça yavaşlar. Oda düzeni → “＋ ☕ Personel dinlenme odası” ile ekleyebilirsin." : "İnşaatın 3. aşamasında (duvar · çatı) açılır.")); })(),
    h("div",{class:"staff-groups"}, STAFF_GROUPS.map(group)));
}

/* ---------- 🤖 OTOMASYON: oda sorumluları ve kademeli yükseltmeler ---------- */
const AUTO_ROOMS=[["reception","🛋️","Kabul ve bekleme"],["op1","🪑","Muayene odası 1"],["op2","🪥","Muayene odası 2"],["endo","🌀","Endodonti"],["perio","🪒","Periodontoloji"],["surgery","🦴","Cerrahi"],["implant","🔩","İmplantoloji"],["lab","🧪","Protez laboratuvarı"],["steri","♨️","Sterilizasyon"],["xray","🩻","Röntgen"]];
const MGR_BASE=2600, MGR_GROW=1.55;
const UP_DEF={spd:{ic:"⚡",t:"Hız",d:"Bu odadaki işlem süresini kısaltır.",base:900,grow:1.7,max:5,step:.14},
              qual:{ic:"✨",t:"Kalite",d:"Bu odanın gelirini artırır.",base:1200,grow:1.75,max:5,step:.06}};
function autoState(){ const c=S.clinic; if(!c.mgr) c.mgr={}; if(!c.up) c.up={}; return c; }
function roomOpen(id){ try{ const L=getLayout(); if(!L.some(x=>x.id===id)) return false; const D=ROOM_DEF[id]; return !D || Number(S.clinic.buildTier)>=D.tier; }catch(e){ return false; } }
function openRooms(){ return AUTO_ROOMS.filter(r=>roomOpen(r[0])); }
/* yalnız güncel odaların sorumluları sayılır (eski sürümlerden kalan ekipman anahtarları fiyatı şişirmesin) */
function mgrCount(){ const c=autoState(); return AUTO_ROOMS.filter(r=>c.mgr[r[0]]).length; }
function mgrCost(){ return Math.round(MGR_BASE*Math.pow(MGR_GROW,mgrCount())); }
function hasMgr(id){ return !!autoState().mgr[id]; }
function upLv(id,k){ const c=autoState(); return (c.up[id]&&c.up[id][k])||0; }
function upCost(id,k){ const D=UP_DEF[k]; return Math.round(D.base*Math.pow(D.grow,upLv(id,k))); }
function roomSpeedUp(id){ return 1+upLv(id,"spd")*UP_DEF.spd.step; }
function autoQualBonus(){ let s=0; openRooms().forEach(r=>{ s+=upLv(r[0],"qual")*UP_DEF.qual.step; }); return s/Math.max(1,openRooms().length); }
function autoShare(){ const o=openRooms(); if(!o.length) return 0; return o.filter(r=>hasMgr(r[0])).length/o.length; }
function mgrHire(id){
  const price=mgrCost();
  if(!clinicSpend(price)){ toast(`${fmt(Math.max(0,price-S.coins))} jeton daha gerekli.`); return false; }
  autoState().mgr[id]=true; S.clinic.invested+=price;
  const nm=(AUTO_ROOMS.find(r=>r[0]===id)||[])[2]||id;
  try{ fxText("👔 "+nm,"#1c7562"); sfx("build"); }catch(e){}
  clinicActivity(`${nm} odasına sorumlu atandı.`,"👔"); save(); pushBoard(); toast(`👔 ${nm} artık kendi gelirini topluyor.`); return true;
}
function upBuy(id,k){
  const D=UP_DEF[k]; if(upLv(id,k)>=D.max){ toast("Bu yükseltme en üst seviyede."); return false; }
  const price=upCost(id,k);
  if(!clinicSpend(price)){ toast(`${fmt(Math.max(0,price-S.coins))} jeton daha gerekli.`); return false; }
  const c=autoState(); c.up[id]=c.up[id]||{}; c.up[id][k]=(c.up[id][k]||0)+1; S.clinic.invested+=price;
  try{ fxText(`${D.ic} ${D.t} ${c.up[id][k]}`,"#b8860b"); sfx("up"); }catch(e){}
  save(); pushBoard(); return true;
}
/* gelir/kazanç hesabına giren çarpanlar */
function autoIncomeMult(){ return 1+autoQualBonus(); }
/* otomatik tahsilat: klinik ekranı açıkken, sorumlu oranına göre */
let AUTO_T=null;
function autoCollectTick(draw){
  try{
    const sh=autoShare(); if(sh<=0) return;
    const pend=clinicPending(); if(pend<=0) return;
    const take=Math.floor(pend*sh); if(take<=0) return;
    const left=clinicDailyLeft(); const n=Math.min(take,left); if(n<=0) return;
    S.coins+=n; S.clinic.totalClaimed=(S.clinic.totalClaimed||0)+n; resetDaily(); S.daily.clinicClaimed=(S.daily.clinicClaimed||0)+n;
    noteClinicPayment("auto",n);
    S.clinic.lastCollect=Date.now()-Math.round((pend-take)/Math.max(1,clinicNetPerHour())*3600000);
    save(); try{ liveCoins(); }catch(e){} try{ fxText(`👔 +${fmt(n)} 🪙`,"#1c7562"); }catch(e){}
    clinicSoftRefresh();   /* 3B sahneyi baştan kurmadan sayıları tazele: hastalar ve personel yarıda kesilmesin */
  }catch(e){}
}
function clinicSoftRefresh(){ try{ liveCoins(); }catch(e){} try{ const p=document.querySelector(".cash-panel"); if(p) updateCashPanel(p); }catch(e){}
  try{ const ch=document.querySelector(".m-hud .m-chip.gold"); if(ch){ const pd=clinicPending(); ch.textContent= pd>0? "Kasa · "+fmt(pd)+" jeton" : "Klinik kasası"; } }catch(e){} }
function autoStart(draw){ if(AUTO_T) clearInterval(AUTO_T); AUTO_T=setInterval(()=>{ if(!document.querySelector(".clinic-wrap, .iso-wrap")){ clearInterval(AUTO_T); AUTO_T=null; return; } autoCollectTick(draw); },20000); cleanups.push(()=>{ if(AUTO_T){ clearInterval(AUTO_T); AUTO_T=null; } }); }
/* en iyi yükseltme önerisi */
function bestUpgrade(){
  let best=null;
  openRooms().forEach(([id,ic,nm])=>{
    Object.keys(UP_DEF).forEach(k=>{ const D=UP_DEF[k]; if(upLv(id,k)>=D.max) return;
      const cost=upCost(id,k); const gain=k==="qual"? D.step/Math.max(1,openRooms().length) : D.step*.5;
      const ratio=gain/cost; if(!best||ratio>best.ratio) best={id,k,ic,nm,cost,ratio}; }); });
  return best;
}
function deskSection(redraw){
  const R=STAFF_ROLES.sekreter, n=staffOf("sekreter"), lanes=staffDeskLanes(), mult=staffDeskMult();
  const spd=upLv("reception","spd"), D=UP_DEF.spd, full=spd>=D.max;
  const price=staffCost("sekreter"), can=n.length<R.max;
  return h("section",{class:"panel desk-sec"},
    h("h3",null,"🛋️ Kabul bankosu"),
    h("p",{class:"small muted"},`Bankoda ${lanes} sıra açık · kayıt ve ödeme hızı ×${mult.toFixed(2)}. Her sekreter hızı artırır; ikinciden itibaren bankoda yeni bir sıra açar (Personel listesindeki Sekreter kadrosuyla ortaktır).`),
    h("div",{class:"desk-row"},
      h("div",{class:"desk-cell"}, h("b",null,"👩‍💼 Banko görevlileri"), h("p",{class:"small muted"},`${n.length}/${R.max} kişi`),
        h("button",{class:"btn sm"+(can?"":" ghost"),disabled:!can,onclick:()=>{ if(staffHire("sekreter")) redraw&&redraw(); }}, can? `İşe al · 🪙 ${fmt(price)}` : "Kadro dolu")),
      h("div",{class:"desk-cell"}, h("b",null,"⚡ Banko hızı"), h("p",{class:"small muted"},"★".repeat(spd)+"☆".repeat(D.max-spd)+` · işlem süresi −%${spd*14}`),
        h("button",{class:"btn sm"+(full?" ghost":""),disabled:full,onclick:()=>{ if(upBuy("reception","spd")) redraw&&redraw(); }}, full? "En üst seviye" : `Hızlandır · 🪙 ${fmt(upCost("reception","spd"))}`))),
    n.length? h("div",{class:"desk-list"}, n.map(p=>h("span",{class:"desk-chip"},`${p.av} ${p.name} ${"★".repeat(p.lv)}`))) : h("p",{class:"small muted"},"Henüz banko görevlin yok; hastalar kuyrukta bekliyor."));
}
function autoSection(redraw){
  const rooms=openRooms();
  if(!rooms.length) return h("section",{class:"panel auto-sec"}, h("h3",null,"🤖 Otomasyon"), h("p",{class:"small muted"},"Önce kliniğini kurup odalarını aç; sonra odalara sorumlu atayabilir ve yükseltme yapabilirsin."));
  const mc=mgrCost(), sh=Math.round(autoShare()*100);
  const best=bestUpgrade();
  const card=([id,ic,nm])=>{
    const mg=hasMgr(id);
    const up=k=>{ const D=UP_DEF[k], lv=upLv(id,k), full=lv>=D.max;
      return h("button",{class:"up-btn"+(full?" off":""),disabled:full,title:D.d,onclick:()=>{ if(upBuy(id,k)) redraw&&redraw(); }},
        h("span",{class:"up-ic"},D.ic), h("b",null,D.t), h("span",{class:"up-lv"},"★".repeat(lv)+"☆".repeat(D.max-lv)),
        h("span",{class:"up-price"}, full? "Tam" : `🪙 ${fmt(upCost(id,k))}`)); };
    return h("div",{class:"auto-card"+(mg?" on":"")},
      h("div",{class:"auto-top"}, h("span",{class:"auto-ic"},ic), h("b",null,nm),
        mg? h("span",{class:"auto-badge"},"👔 Sorumlu") : h("button",{class:"btn sm",onclick:()=>{ if(mgrHire(id)) redraw&&redraw(); }},`👔 Sorumlu ata · 🪙 ${fmt(mc)}`)),
      h("div",{class:"up-row"}, up("spd"), up("qual")));
  };
  return h("section",{class:"panel auto-sec"},
    h("h3",null,"🤖 Otomasyon ve yükseltmeler"),
    h("p",{class:"small muted"},`Sorumlu atadığın odalar gelirlerini kendi topluyor. Şu an gelirinin %${sh}'i otomatik tahsil ediliyor.`),
    best? h("div",{class:"best-up"}, h("b",null,"💡 En iyi yükseltme"), h("span",null,`${best.ic} ${best.nm} · ${UP_DEF[best.k].t}`),
      h("button",{class:"btn sm",onclick:()=>{ if(upBuy(best.id,best.k)) redraw&&redraw(); }},`Al · 🪙 ${fmt(best.cost)}`)) : null,
    h("div",{class:"auto-grid"}, rooms.map(card)));
}

/* ---------- 🔬 ARAŞTIRMA AĞACI ---------- */
const RES_BRANCHES=[
 {id:"rad",  ic:"🩻", t:"Radyoloji",        mods:["radyo"],            col:"#7e57c2"},
 {id:"endo", ic:"🌀", t:"Endodonti",        mods:["endo"],             col:"#4a90c2"},
 {id:"perio",ic:"🪒", t:"Periodontoloji",   mods:["perio"],            col:"#c9a227"},
 {id:"cer",  ic:"🦴", t:"Cerrahi ve implant",mods:["cer"],             col:"#c0392b"},
 {id:"prot", ic:"🧪", t:"Protez",           mods:["tam","olcu","gecici","abut"], col:"#a1887f"},
 {id:"ster", ic:"♨️", t:"Sterilizasyon",    mods:["steril","asistan"], col:"#ef8354"}];
const RES_NODES={
 rad:[{t:"Dijital sensör",d:"Röntgen işlemleri %20 hızlanır.",rp:12,c:1800,e:{spd:{xray:.2}}},
      {t:"Fosfor plak sistemi",d:"Klinik geliri +%4.",rp:22,c:3200,e:{inc:.04}},
      {t:"Panoramik röntgen",d:"Hasta ödemeleri +%6.",rp:34,c:5200,e:{pay:.06}},
      {t:"CBCT (3B tomografi)",d:"Yeni tedavi: 3B planlama. Gelir +%6, itibar +3.",rp:50,c:8500,e:{inc:.06,rep:3,cpl:["3B planlama","🧠",["implant","surgery","op1"]]}}],
 endo:[{t:"Döner eğe sistemi",d:"Endodontide işlem %25 hızlanır.",rp:12,c:1800,e:{spd:{endo:.25}}},
      {t:"Apeks bulucu kalibrasyonu",d:"Hasta ödemeleri +%5.",rp:22,c:3200,e:{pay:.05}},
      {t:"Ultrasonik irrigasyon",d:"Gelir +%5.",rp:34,c:5200,e:{inc:.05}},
      {t:"Mikroskobik endodonti",d:"Yeni tedavi: retreatment. İtibar +4, gelir +%5.",rp:50,c:8500,e:{inc:.05,rep:4,cpl:["Kanal yenileme","🔬",["endo"]]}}],
 perio:[{t:"Ultrasonik kazıyıcı",d:"Periodontolojide işlem %25 hızlanır.",rp:12,c:1800,e:{spd:{perio:.25}}},
      {t:"Air-flow sistemi",d:"Gelir +%4.",rp:22,c:3200,e:{inc:.04}},
      {t:"Periodontal lazer",d:"Hasta ödemeleri +%6.",rp:34,c:5200,e:{pay:.06}},
      {t:"Rejeneratif tedavi",d:"Yeni tedavi: dişeti estetiği. İtibar +4.",rp:50,c:8500,e:{rep:4,cpl:["Dişeti estetiği","💎",["perio","op1","op2"]]}}],
 cer:[{t:"Piezo cerrahi",d:"Cerrahide işlem %22 hızlanır.",rp:14,c:2000,e:{spd:{surgery:.22}}},
      {t:"Fizyodispenser",d:"İmplantolojide işlem %22 hızlanır.",rp:24,c:3600,e:{spd:{implant:.22}}},
      {t:"Kemik grefti protokolü",d:"Hasta ödemeleri +%8.",rp:38,c:5800,e:{pay:.08}},
      {t:"Cerrahi rehber (guided)",d:"VIP hasta oranı artar, gelir +%6.",rp:55,c:9500,e:{inc:.06,vip:6}}],
 prot:[{t:"Dijital ölçü (tarayıcı)",d:"Protez laboratuvarı %25 hızlanır.",rp:12,c:1800,e:{spd:{lab:.25}}},
      {t:"CAD-CAM frezeleme",d:"Gelir +%5.",rp:24,c:3400,e:{inc:.05}},
      {t:"3B baskı",d:"Hasta ödemeleri +%6.",rp:36,c:5400,e:{pay:.06}},
      {t:"Tam ağız rehabilitasyon",d:"Yeni tedavi: tam ağız. VIP oranı artar.",rp:52,c:9000,e:{vip:5,cpl:["Tam ağız rehabilitasyonu","👑",["lab","implant","op1"]]}}],
 ster:[{t:"Ön temizlik protokolü",d:"Bütün odalarda işlem %8 hızlanır.",rp:10,c:1500,e:{spdAll:.08}},
      {t:"Ultrasonik yıkayıcı",d:"İtibar +4.",rp:20,c:3000,e:{rep:4}},
      {t:"Kapalı sistem otoklav",d:"Gelir +%5, sterilizasyon %20 hızlanır.",rp:32,c:5000,e:{inc:.05,spd:{steri:.2}}},
      {t:"Enfeksiyon kontrol sertifikası",d:"İtibar +6, hasta ödemeleri +%5.",rp:48,c:8000,e:{rep:6,pay:.05}}]};
function resState(){ const c=S.clinic; if(!c.res) c.res={}; if(!c.rp) c.rp={}; return c; }
function resRP(b){ return Math.floor((resState().rp[b]||0)); }
function resLv(b){ return (resState().res[b]||0); }
function resNext(b){ const n=RES_NODES[b]; const lv=resLv(b); return lv<n.length? n[lv] : null; }
function resModBranch(m){ return (RES_BRANCHES.find(b=>b.mods.includes(m))||{}).id||null; }
function resGain(mod,diff){
  const b=resModBranch(mod); if(!b) return 0;
  const g=diff>=3?3:diff===2?2:1; const st=resState(); st.rp[b]=(st.rp[b]||0)+g; return g;
}
function resEffects(){
  const out={inc:0,pay:0,rep:0,vip:0,spdAll:0,spd:{},cpl:[]};
  RES_BRANCHES.forEach(B=>{ const lv=resLv(B.id); for(let i=0;i<lv;i++){ const e=RES_NODES[B.id][i].e||{};
    if(e.inc) out.inc+=e.inc; if(e.pay) out.pay+=e.pay; if(e.rep) out.rep+=e.rep; if(e.vip) out.vip+=e.vip; if(e.spdAll) out.spdAll+=e.spdAll;
    if(e.spd) Object.entries(e.spd).forEach(([k,v])=>{ out.spd[k]=(out.spd[k]||0)+v; });
    if(e.cpl) out.cpl.push(e.cpl); } });
  return out;
}
function resIncomeMult(){ return 1+resEffects().inc; }
function resPayMult(){ return 1+resEffects().pay; }
function resRepBonus(){ return resEffects().rep; }
function resVipBonus(){ return resEffects().vip; }
function resSpeed(room){ const E=resEffects(); return 1+(E.spdAll||0)+((E.spd&&E.spd[room])||0); }
function resCpl(){ return resEffects().cpl; }
function resBuy(b){
  const n=resNext(b); if(!n){ toast("Bu dal tamamlandı."); return false; }
  if(resRP(b)<n.rp){ toast(`🔬 ${n.rp-resRP(b)} araştırma puanı daha gerekli. ${(RES_BRANCHES.find(x=>x.id===b)||{}).t} sorularını çöz.`); return false; }
  if(!clinicSpend(n.c)){ toast(`${fmt(Math.max(0,n.c-S.coins))} jeton daha gerekli.`); return false; }
  const st=resState(); st.rp[b]-=n.rp; st.res[b]=(st.res[b]||0)+1; S.clinic.invested+=n.c; try{ progTrack("research",1); }catch(e){}
  try{ fxText("🔬 "+n.t,"#7e57c2"); sfx("up"); confetti(45); }catch(e){}
  clinicActivity(`${n.t} araştırması tamamlandı.`,"🔬"); save(); pushBoard(); toast(`🔬 ${n.t} açıldı!`); return true;
}
function resSection(redraw){
  const E=resEffects();
  const sum=[]; if(E.inc) sum.push(`gelir +%${Math.round(E.inc*100)}`); if(E.pay) sum.push(`hasta ödemesi +%${Math.round(E.pay*100)}`);
  if(E.rep) sum.push(`itibar +${E.rep}`); if(E.vip) sum.push(`VIP +${E.vip}`); if(E.spdAll) sum.push(`tüm odalar +%${Math.round(E.spdAll*100)} hız`);
  const card=B=>{
    const lv=resLv(B.id), n=resNext(B.id), rp=resRP(B.id), total=RES_NODES[B.id].length;
    const ok=n&&rp>=n.rp, pct=n? Math.min(100,Math.round(rp/n.rp*100)) : 100;
    return h("div",{class:"res-card"+(n?"":" done"),style:{"--rc":B.col}},
      h("div",{class:"res-top"}, h("span",{class:"res-ic"},B.ic), h("div",null, h("b",null,B.t), h("p",{class:"small muted"},`${lv}/${total} araştırma · 🔬 ${rp} AP`))),
      h("div",{class:"res-dots"}, RES_NODES[B.id].map((x,i)=>h("i",{class:i<lv?"on":"",title:x.t}))),
      n? h("div",{class:"res-next"},
          h("b",null,n.t), h("p",{class:"small muted"},n.d),
          h("div",{class:"res-bar"},h("i",{style:{width:pct+"%"}})),
          h("button",{class:"btn sm"+(ok?"":" ghost"),onclick:()=>{ if(resBuy(B.id)) redraw&&redraw(); }}, ok? `🔬 Aç · 🪙 ${fmt(n.c)}` : `🔬 ${rp}/${n.rp} AP · 🪙 ${fmt(n.c)}`))
        : h("p",{class:"small ok"},"✔ Dal tamamlandı"));
  };
  return h("section",{class:"panel res-sec"},
    h("h3",null,"🔬 Araştırma"),
    h("p",{class:"small muted"},"Araştırma puanı yalnızca soru çözerek kazanılır: her doğru cevap 1, orta 2, zor sorular 3 puan. Puanlar ilgili dalda birikir."),
    sum.length? h("p",{class:"small res-sum"},"Aktif etkiler: "+sum.join(" · ")) : null,
    h("div",{class:"res-grid"}, RES_BRANCHES.map(card)));
}

/* ---------- 🧰 PROSEDÜR MİNİ OYUNLARI ---------- */
const CONSULT_CASES=[
  {id:"cc_endo",ic:"🌀",name:"Murat",age:34,mod:"endo",title:"Akut Apikal Periodontitis Konsültasyonu",
   complaint:"Sol alt büyük azı dişimde gece uyutmayan zonklayıcı ağrı ve üzerine basınca şiddetli hassasiyet var.",
   steps:[
     {t:"1. Muayene & Radyograf",q:"Periapikal radyografta #36 dişin kök ucunda radyolüsensi görülüyor ve perküsyon (+). Hekim işleme başlamadan önce izolasyon için ne hazırlamalısın?",
      o:["Rubber-dam örtüsü, molar klemp, klemp pensi ve çerçeve","Aljinat kaşığı ve mum kapanış","Davye ve kemik keskisi","Polisaj patı ve kıl fırça"],
      e:"Endodontik tedavide tükürük kontaminasyonunu ve kanal aleti/NaOCl aspirasyonunu önlemek için rubber-dam izolasyonu ilk adımdır."},
     {t:"2. Kanal Hazırlığı & İrrigasyon",q:"Giriş kavitesi açıldı ve apeks bulucu ile çalışma boyu belirlendi. Kök kanallarını yıkamak için hekime hangi solüsyon ve iğneyi hazırlarsın?",
      o:["Sodyum hipoklorit (NaOCl) solüsyonu ve yandan delikli irrigasyon enjektörü","Fosforik asit (%37) şırıngası","Alkol ve kalın uçlu anestezi iğnesi","Öjenol ve lentülo"],
      e:"NaOCl organik doku çözücü ve antibakteriyel ana irrigasyon solüsyonudur; apikalden taşmaması için yandan delikli iğneyle verilir."},
     {t:"3. Seans Sonu & Hasta Bilgilendirme",q:"Kanala kalsiyum hidroksit konup geçici dolgu yerleştirildi. Hastayı taburcu ederken hangi bilgiyi vermelisin?",
      o:["Anestezi geçene kadar bir şey yememesi, geçici dolgu sertleşene dek (ilk 1–2 saat) o tarafla çiğnememesi ve randevusuna zamanında gelmesi","Geçici dolguyu akşam kürdanla çıkarıp açık bırakması","Ağrısı geçerse ikinci seansa hiç gelmesine gerek olmadığı","Sıcak su torbasını yanağının dışından uygulaması"],
      e:"Geçici dolgunun aşınmaması ve dudak/yanak ısırma yaralanması olmaması için uyuşukluk geçene dek yemek yenmemeli ve tedavi mutlaka tamamlanmalıdır."}
   ]},
  {id:"cc_cer",ic:"🦴",name:"Selin",age:24,mod:"cer",title:"Alt Yirmi Yaş Cerrahi Çekim Konsültasyonu",
   complaint:"Sağ alt en arkadaki 20 yaş dişim yarı gömülü; etrafındaki dişeti şişti ve ağzımı açarken ağrı yapıyor.",
   steps:[
     {t:"1. Görüntüleme & Hazırlık",q:"Cerrahi çekim öncesi alt 20 yaş dişinin mandibular kanala (n. alveolaris inferior) komşuluğunu görmek için ilk hangi radyograf değerlendirilir?",
      o:["Panoramik radyograf (gerekirse ileri değerlendirmede CBCT)","Isırma (bite-wing) radyografı","Sefalometrik radyograf","El-bilek radyografı"],
      e:"Gömülü alt 3. molarların kök morfolojisi ve mandibular kanalla ilişkisi panoramik radyograf ve şüpheli vakalarda CBCT ile incelenir."},
     {t:"2. Cerrahi Tepsi Düzeni",q:"Flep kaldırılıp kemik retansiyonu kaldırılacak ve çekim sonrası dikiş atılacak. Cerrahi tepside hangi set eksiksiz olmalıdır?",
      o:["Bistüri (#15), periost elevatörü, serum soğutmalı cerrahi başlık, bein elevatörü, davye, küret ve portegü-sütür","Rubber-dam, spreader, kağıt kon ve güta-perka","Ölçü kaşığı, aljinat, bol ve spatül","Braket pensi, ark teli ve ligatür"],
      e:"Gömülü diş cerrahisinde insizyon, mukoperiostal flep, serum fizyolojik irrigasyonlu osteotomi, lüksasyon, soket küretajı ve sütür aletleri sırayla dizilir."},
     {t:"3. Post-op Kanama & Bakım Eğitimi",q:"Çekim ve sütür tamamlandı, steril gazlı tampon yerleştirildi. Hastaya işlem sonrası hangi talimat verilir?",
      o:["Tamponu 30 dk sıkıca ısırması, ilk 24 saat tükürmemesi/çalkalamaması, pipet ve sigara kullanmaması, dışarıdan aralıklı soğuk uygulaması","Eve gider gitmez sıcak tuzlu suyla kuvvetlice çalkalayıp pıhtıyı temizlemesi","Kanama durmazsa tamponu her 3 dakikada bir kuru pamukla değiştirmesi","Aynı akşam sıcak çorba içip o tarafla sert gıdalar çiğnemesi"],
      e:"İlk 24 saat pıhtının bozulmaması (alveolit gelişmemesi) için tükürme, gargara, sıcak gıda ve negatif basınç (pipet/sigara) yasaklanır; dışarıdan soğuk kompres ödemi azaltır."}
   ]},
  {id:"cc_abut",ic:"🔩",name:"Kemal",age:52,mod:"abut",title:"İmplant Üstü Vida Gevşemesi Konsültasyonu",
   complaint:"Bir yıl önce yapılan sağ üst implant üstü porselen dişim çiğnerken hafifçe oynuyor ama ağrım yok.",
   steps:[
     {t:"1. Klinik & Radyografik Kontrol",q:"Hekim mobilite kaynağının implantın kendisi mi yoksa üst yapı abutment vidası mı olduğunu ayırt etmek istiyor. Ne hazırlanır?",
      o:["Periapikal kontrol radyografı ve oklüzal vida giriş kavitesi muayene seti","Sıcak-soğuk vitalite testi ve elektrikli pulpa testi","Aljinat ile tam damak ölçüsü","Periodontal cep boyama solüsyonu"],
      e:"İmplantlar vital olmadığı için pulpa testi yapılmaz; periapikal radyografta kemik uyumu ve abutment-implant aralığı kontrol edilir."},
     {t:"2. İmplant Parça & Tork Hazırlığı",q:"Sorunun gevşeyen abutment vidası olduğu görüldü. Vidayı üretici torkunda sıkmak ve giriş kanalını kapatmak için ne hazırlarsın?",
      o:["Uygun implant tornavidası (hex/torx driver), kalibreli tork anahtarı (raşet), teflon bant ve kompozit dolgu","Kuron sökücü çekiç ve çinko oksit öjenol","Davye ve kök ucu elevatörü","Gutta-perka çözücü ve H-tipi eğe"],
      e:"Vidalı implant kronlarında vida tork anahtarıyla uygun Ncm değerinde sıkılır, vida başı teflon bantla korunup girişi kompozitle kapatılır."},
     {t:"3. Oklüzyon Kontrolü & Bakım",q:"Vida sıkıldı ve giriş dolgusu yapıldı. Tekrar gevşemeyi önlemek için son kontrol ve hasta önerisi ne olmalıdır?",
      o:["Artikülasyon kağıdıyla erken/yüksek temasların kontrol edilmesi ve hastaya arayüz fırçası/süperfloss ile bakım öğretilmesi","Hastaya o tarafla bir daha hiç yemek yememesinin söylenmesi","İmplant çevresini kürdanla temizlemesinin önerilmesi","Kontrol randevularına gerek olmadığının söylenmesi"],
      e:"Aşırı oklüzal yükler vida gevşemesinin başlıca nedenidir; artikülasyon kağıdıyla temaslar dengelenir ve peri-implant sağlık için arayüz hijyeni öğretilir."}
   ]},
  {id:"cc_pedo",ic:"🧒",name:"Efe",age:8,par:"annesi",mod:"pedo",title:"Çocuk Hastada Diş Travması (Avülsiyon)",
   complaint:"Oğlum okul bahçesinde düştü; üst ön daimî dişi yerinden tamamen fırladı, süt kutusunun içinde getirdik!",
   steps:[
     {t:"1. İlk Karşılama & Saklama Kontrolü",q:"Yerinden tamamen çıkan (avülse) daimî kesici dişi hekime teslim ederken tekniker olarak hangi kurala kesinlikle uymalısın?",
      o:["Dişi kök yüzeyine hiç dokunmadan kuron kısmından tutmak; kök yüzeyindeki periodontal lifleri asla fırçalamamak/kazımamak","Kök yüzeyini kuru gazlı bezle iyice ovalayıp alkolle silmek","Dişi kurutmak için hava spreyiyle 30 saniye kurutmak","Dişi otoklav poşetine koyup steril etmek"],
      e:"Avülse daimî dişin prognozu kök yüzeyindeki canlı periodontal ligament hücrelerine bağlıdır; diş yalnızca kuronundan tutulur ve serum fizyolojikle nazikçe yıkanır."},
     {t:"2. Replantasyon & Splint Tepsisi",q:"Hekim dişi soketine yerleştirdikten (replantasyon) sonra komşu dişlere sabitleyecek. Hangi malzemeleri hazırlarsın?",
      o:["Esnek (semi-rijit) splint teli/fiber şerit, asit jeli, bonding, akışkan kompozit ve radyograf hazırlığı","Sert döküm metal bar ve çinko fosfat siman","Süt dişi çekim davyesi","Tam protez mum duvarlı kaide plağı"],
      e:"Avülse diş replantasyonundan sonra fizyolojik diş hareketine izin veren esnek (semi-rijit) kompozit-tel splint ile yaklaşık 2 hafta sabitlenir."},
     {t:"3. Veli Bilgilendirme",q:"İşlem tamamlandı. Çocuğun velisine işlem sonrası bakım için hangisi vurgulanmalıdır?",
      o:["Tetanoz aşısı kontrolü, 2 hafta yumuşak diyet, yumuşak fırçayla nazik ağız hijyeni ve düzenli vitalite/kanal kontrol randevuları","Splint telini 2 gün sonra evde penseyle çıkarmaları","Çocuğun ön dişleriyle elma ısırarak dişi güçlendirmesi","Diş fırçalamayı 1 ay tamamen bırakması"],
      e:"Travma açık yaralanma olduğundan tetanoz profilaksisi sorgulanır, yumuşak diyet ve titiz ağız hijyeniyle iyileşme ve pulpa durumu takip edilir."}
   ]},
  {id:"cc_prot",ic:"🧪",name:"Ayten",age:67,mod:"olcu",title:"Tam Protez Ölçü ve Kapanış Konsültasyonu",
   complaint:"Eski tam protezim çok bollaştı, konuşurken düşüyor; yeni protez yaptırmak için geldim.",
   steps:[
     {t:"1. Anatomik (İlk) Ölçü Hazırlığı",q:"Dişsiz çenelerden ilk (anatomik) ölçü alınarak çalışma modeli elde edilecek. Hangi kaşık ve ölçü maddesini hazırlarsın?",
      o:["Dişsiz çeneye uygun kenarları yuvarlak standart kaşık ve aljinat (irreversibl hidrokolloid)","Dişli çene için dik kenarlı delikli kaşık ve mum","Bölümlü kron kaşığı ve geçici siman","Süt dişi flor kaşığı"],
      e:"Tam dişsiz hastalarda ilk (anatomik) ölçü, dişsiz kret formuna uygun sığ/yuvarlak kenarlı fabrikasyon kaşık ve aljinatla alınır."},
     {t:"2. Fonksiyonel (İkinci) Ölçü & Kenar Şekillendirme",q:"Laboratuvardan özel (kişisel) akrilik kaşık geldi. Hekim kenar şekillendirme (border molding) ve son ölçü için ne ister?",
      o:["Yeşil stenç (termoplastik kenar maddesi) / ağır kıvamlı elastomer ve çinko oksit öjenol veya akıcı silikon ölçü maddesi","Yalnızca pembe plak mumu","Kalsiyum hidroksit patı ve kağıt kon","Gümüş amalgam ve matris bandı"],
      e:"Kişisel kaşıkla önce fonksiyonel kas hareketleriyle kenar şekillendirme (yeşil stenç/elastomer) yapılır, ardından akıcı ölçü maddesiyle net ölçü alınır."},
     {t:"3. Laboratuvara Gönderim & Dezenfeksiyon",q:"Alınan son ölçü protez laboratuvarına gönderilmeden önce tekniker ne yapmalıdır?",
      o:["Akan su altında tükürükten arındırıp ölçü maddesine uygun dezenfektanla dezenfekte etmeli ve dezenfekte edildiğini etiketlemelidir","Hiç yıkamadan kuru peçeteye sarıp ertesi gün göndermelidir","Kaynar suda 15 dakika kaynatmalıdır","Doğrudan güneş ışığı alan pencere önünde bekletmelidir"],
      e:"Çapraz enfeksiyon kontrolü gereği tüm ölçüler klinikten çıkmadan önce yıkanıp uygun dezenfektanla işlemden geçirilir ve laboratuvar fişine not düşülür."}
   ]}
];
function openConsultCase(cc, after){
  let step=0, okN=0;
  const body=h("div",{class:"mini-body"});
  const m=miniBox(`🌟 Konsültasyon · ${cc.title}`, body, ()=>{ after&&after(); });
  const renderStep=()=>{
    const stBar=h("div",{class:"consult-steps"}, cc.steps.map((s,idx)=>h("div",{class:"consult-st"+(idx===step?" cur":idx<step?(s._ok?" ok":" no"):"")}, s.t)));
    if(step>=cc.steps.length){
      resetDaily(); S.daily.consultN=(S.daily.consultN||0)+1;
      if(cc._qid && S.cases && Array.isArray(S.cases.q)) S.cases.q=S.cases.q.filter(x=>x.id!==cc._qid);
      const coins=okN===3?85:okN===2?45:15, xp=okN===3?65:okN===2?35:12, rep=okN===3?5:okN===2?2:-2, lg=okN===3?75:okN===2?35:10;
      S.coins+=coins; S.xp+=xp; S.daily.gameCoins=(S.daily.gameCoins||0)+coins;
      noteClinicPayment("patient",coins); leagueAdd(lg);
      S.clinic.rep=Math.max(0,Math.min(100,clinicRep()+rep));
      if(okN>=2 && S.cases){ S.cases.solved=(S.cases.solved||0)+1; S.cases.streak=(S.cases.streak||0)+1; }
      try{ if(okN===3){ confetti(65); clinicActivity(`${cc.title} vakasını 3/3 başarıyla yönetti.`,"🌟"); } fxText(`🌟 +${coins} 🪙`,"#d97706"); sfx(okN>=2?"up":"bad"); liveCoins(); }catch(e){}
      save(); try{ pushBoard(); }catch(e){}
      body.replaceChildren(stBar, h("div",{class:"mini-res"},
        h("div",{class:"mini-score "+(okN===3?"good":okN===2?"ok":"bad")},`${okN} / 3`),
        h("p",null, okN===3? `Kusursuz konsültasyon! ${cc.name} tedavisinin her aşaması eksiksiz tamamlandı.` : okN===2? "İyi iş! Bir aşamayı gözden geçirerek tam ustalığa ulaşabilirsin." : "Vaka adımlarını tekrar çalışıp yeniden deneyebilirsin."),
        h("p",{class:"small"},`Kazanç: 🪙 +${coins} · ⭐ +${xp} XP · itibar ${rep>=0?"+"+rep:rep} · lig +${lg}`),
        h("button",{class:"btn",onclick:()=>{ m.remove(); after&&after(); }},"Tamam")));
      return;
    }
    const cur=cc.steps[step], opts=shuffle(cur.o.map((t,j)=>({t,ok:j===0}))), fb=h("div",{class:"id-fb"});
    const btns=opts.map(o=>h("button",{class:"mini-item",onclick:()=>{
      btns.forEach(b=>b.disabled=true); const right=opts.find(x=>x.ok);
      btns.forEach((b,k)=>{ if(opts[k].ok) b.classList.add("id-right"); else if(opts[k]===o) b.classList.add("id-wrong"); });
      cur._ok=o.ok; if(o.ok) okN++;
      try{ const sample=P.mcq.find(q=>q.m===cc.mod); if(sample) rec(sample,o.ok); }catch(e){}
      fb.replaceChildren(h("p",{class:"small "+(o.ok?"id-ok":"id-no")}, o.ok?"✓ Doğru klinik karar!":"✗ Doğrusu: "+right.t), h("p",{class:"small muted"},cur.e),
        h("button",{class:"btn sm",onclick:()=>{ step++; renderStep(); }}, step+1<cc.steps.length?"Sonraki aşama →":"Konsültasyon sonucu"));
    }},o.t));
    body.replaceChildren(
      stBar,
      step===0? h("p",{class:"case-complaint",style:{margin:"4px 0 8px"}},"“"+cc.complaint+"”", cc.par? h("small",{class:"case-by"}," — "+cc.par) : null) : null,
      h("p",{class:"mini-task"},cur.q), h("div",{class:"ev-opts"},btns), fb);
  };
  renderStep();
}
const MINI_TRAY={
  kanal:{t:"Kanal tedavisi",ic:"🌀",need:["Rubber-dam","Kanal eğesi","Kağıt kon","Güta perka","Kanal patı","Spreader"],
    wrong:["Davye","Elevatör","Aljinat","Kron makası","Mum spatülü","Artikülatör"]},
  cekim:{t:"Diş çekimi",ic:"🦴",need:["Enjektör","Elevatör","Davye","Küret","Steril tampon","Presel"],
    wrong:["Kanal eğesi","Güta perka","Aljinat","Fox düzlemi","Kağıt kon","Cila fırçası"]},
  dolgu:{t:"Kompozit dolgu",ic:"🪥",need:["Rubber-dam","Asit jeli","Bonding","Kompozit","Işık cihazı","Matris bandı"],
    wrong:["Davye","Güta perka","Aljinat","Alçı","Elevatör","Kanal patı"]},
  detertraj:{t:"Detertraj",ic:"🪒",need:["Ultrasonik kazıyıcı","Gracey küret","Lastik kon","Profilaksi patı","Ayna","Sond"],
    wrong:["Davye","Kanal eğesi","Güta perka","Mufla","Kağıt kon","Asit jeli"]},
  olcu:{t:"Ölçü alma",ic:"🧪",need:["Hazır kaşık","Aljinat","Su ölçeği","Spatül","Lastik kap","Kaşık adezivi"],
    wrong:["Davye","Kanal eğesi","Elevatör","Işık cihazı","Spreader","Küret"]}
};
const MINI_STER=[["Dezenfektan solüsyonda bekletme","🧴"],["Akar su altında fırçalama","🚿"],["Durulama ve kurutma","💨"],["Paketleme ve tarih yazma","📦"],["Otoklavda sterilizasyon","♨️"],["Kontrol ve kuru dolapta saklama","🗄️"]];
const MINI_HAND=[["Ayna","🪞"],["Sond","📏"],["Presel","🤏"],["Ekskavatör","⛏️"],["Aeratör","🦷"],["Aspiratör","🌀"],["Spatül","🥄"],["Enjektör","💉"],["Davye","🔧"],["Küret","🥄"]];
function miniState(){ const c=S.clinic; if(!c.mini) c.mini={done:{},best:{}}; return c.mini; }
function miniReward(key,score,max){
  const M=miniState(); const pct=Math.round(score/max*100);
  M.best[key]=Math.max(M.best[key]||0,pct);
  try{ progTrack("mini",1); if(pct>=80) progTrack("mini80",1); }catch(e){}
  const day=localDayKey(); M.done[key]=M.done[key]||{};
  const first=M.done[key].day!==day; M.done[key]={day};
  const coins=Math.round((first?90:25)*(pct/100)), xp=Math.round((first?70:20)*(pct/100));
  if(coins>0){ S.coins+=coins; } if(xp>0){ S.xp+=xp; }
  if(pct>=80){ try{ bumpRep(2); }catch(e){} }
  try{ if(pct>=80){ confetti(50); sfx("up"); } else sfx(pct>=50?"ok":"bad"); }catch(e){}
  save(); pushBoard();
  return {pct,coins,xp,first};
}
function miniBox(title,body,onClose){
  const m=h("div",{class:"modal mini-modal",role:"dialog","aria-modal":"true",onclick:e=>{ if(e.target===m){ m.remove(); onClose&&onClose(); } }},
    h("div",{class:"box mini-box"}, h("div",{class:"mini-head"}, h("b",null,title), h("button",{class:"btn sm ghost",onclick:()=>{ m.remove(); onClose&&onClose(); }},"✕")), body));
  document.body.append(m); return m;
}
function miniResult(m,key,score,max,extra){
  const R=miniReward(key,score,max);
  m.querySelector(".mini-body").replaceChildren(
    h("div",{class:"mini-res"},
      h("div",{class:"mini-score"+(R.pct>=80?" good":R.pct>=50?" ok":" bad")}, `%${R.pct}`),
      h("p",null, R.pct>=80? "Harika! Prosedürü doğru uyguladın." : R.pct>=50? "Fena değil, birkaç adımı gözden geçir." : "Tekrar denemelisin."),
      extra? h("p",{class:"small muted"},extra) : null,
      h("p",{class:"small"}, `Kazanç: 🪙 ${R.coins} · ⭐ ${R.xp} XP${R.first?" (günün ilk denemesi)":""}`),
      h("p",{class:"small muted"}, `En iyi derecen: %${miniState().best[key]||0}`)));
}
/* 1 · Alet tepsisi hazırlama */
function miniTray(redraw){
  const keys=Object.keys(MINI_TRAY), key=keys[Math.floor(Math.random()*keys.length)], D=MINI_TRAY[key];
  const pool=shuffle(D.need.map(t=>({t,ok:true})).concat(shuffle(D.wrong).slice(0,5).map(t=>({t,ok:false}))));
  const chosen=new Set();
  const body=h("div",{class:"mini-body"});
  const grid=h("div",{class:"mini-grid"});
  const tray=h("div",{class:"mini-tray"}, h("p",{class:"small muted"},"Tepsin boş. Doğru aletleri seç."));
  const refresh=()=>{ const list=[...chosen];
    tray.replaceChildren(list.length? h("div",{class:"mini-chips"}, list.map(t=>h("span",{class:"mini-chip"},t))) : h("p",{class:"small muted"},"Tepsin boş. Doğru aletleri seç.")); };
  pool.forEach(it=>{ const b=h("button",{class:"mini-item",onclick:()=>{ if(chosen.has(it.t)){ chosen.delete(it.t); b.classList.remove("on"); } else { chosen.add(it.t); b.classList.add("on"); } refresh(); }},it.t); grid.append(b); });
  body.replaceChildren(
    h("p",{class:"mini-task"},`${D.ic} ${D.t} için tepsiyi hazırla. ${D.need.length} alet seçmelisin.`),
    tray, grid,
    h("button",{class:"btn mini-go",onclick:()=>{
      let score=0; const yanlis=[];
      D.need.forEach(t=>{ if(chosen.has(t)) score++; else yanlis.push("eksik: "+t); });
      [...chosen].forEach(t=>{ if(!D.need.includes(t)){ score--; yanlis.push("fazla: "+t); } });
      miniResult(m,"tray",Math.max(0,score),D.need.length, yanlis.length? yanlis.slice(0,4).join(" · ") : "Tepsi eksiksiz!");
      redraw&&redraw(); }},"✔ Tepsiyi teslim et"));
  const m=miniBox("🧰 Alet tepsisi hazırlama",body);
  return m;
}
/* 2 · Sterilizasyon zinciri */
function miniSteril(redraw){
  const order=shuffle(MINI_STER.map((x,i)=>({t:x[0],ic:x[1],i})));
  const picked=[];
  const body=h("div",{class:"mini-body"});
  const line=h("div",{class:"mini-line"});
  const grid=h("div",{class:"mini-grid"});
  const draw=()=>{ line.replaceChildren(...picked.map((p,k)=>h("span",{class:"mini-step"},`${k+1}. ${p.ic} ${p.t}`)));
    [...grid.children].forEach(b=>{ b.disabled=picked.some(p=>p.t===b.dataset.t); }); };
  order.forEach(o=>{ const b=h("button",{class:"mini-item",onclick:()=>{ picked.push(o); draw(); if(picked.length===MINI_STER.length){
        let sc=0; picked.forEach((p,k)=>{ if(p.i===k) sc++; });
        miniResult(m,"steril",sc,MINI_STER.length, sc===MINI_STER.length? "Zincir eksiksiz." : "Doğru sıra: "+MINI_STER.map(x=>x[1]).join(" → "));
        redraw&&redraw(); } }},`${o.ic} ${o.t}`); b.dataset.t=o.t; grid.append(b); });
  body.replaceChildren(h("p",{class:"mini-task"},"Kirli aletler geldi. Sterilizasyon basamaklarını doğru sırayla seç."), line, grid);
  const m=miniBox("♨️ Sterilizasyon zinciri",body); draw(); return m;
}
/* 3 · Röntgen hizalama */
function miniXray(redraw){
  const target=5+Math.floor(Math.random()*36); // 5–40 derece
  const tol=4; let val=20, shots=0, hits=0;
  const body=h("div",{class:"mini-body"});
  const info=h("p",{class:"mini-task"});
  const bar=h("input",{type:"range",min:"0",max:"60",value:"20",class:"mini-range",oninput:e=>{ val=+e.target.value; upd(); }});
  const vis=h("div",{class:"xr-vis"}, h("div",{class:"xr-cone"}), h("div",{class:"xr-film"}));
  const cone=vis.querySelector(".xr-cone");
  const upd=()=>{ cone.style.transform=`rotate(${-val}deg)`; info.textContent=`Hedef dikey açı: ${target}° · şu an: ${val}° · kalan atış: ${3-shots}`; };
  body.replaceChildren(info, vis, bar,
    h("button",{class:"btn mini-go",onclick:()=>{ shots++; const d=Math.abs(val-target);
      if(d<=tol){ hits++; toast("📸 Net görüntü!"); } else toast(d>12? "Görüntü çok bozuk (uzama/kısalma)." : "Hafif bozuk, açıyı düzelt.");
      if(shots>=3 || hits>0){ miniResult(m,"xray",hits?Math.max(1,4-shots):0,3, hits? `Doğru açı ${target}° idi.` : `Doğru açı ${target}° olmalıydı.`); redraw&&redraw(); } else upd(); }},"📸 Çek"));
  const m=miniBox("🩻 Röntgen hizalama",body); upd(); return m;
}
/* 4 · Dört elli çalışma */
function miniHands(redraw){
  const rounds=8; let r=0, score=0, timer=null, left=0;
  const body=h("div",{class:"mini-body"});
  const ask=h("p",{class:"mini-task"});
  const bar=h("div",{class:"mini-timer"},h("i"));
  const grid=h("div",{class:"mini-grid"});
  const next=()=>{
    if(r>=rounds){ clearInterval(timer); miniResult(m,"hands",score,rounds, score===rounds? "Hiç şaşırmadın!" : "Hekimin istediği aleti hızlı uzatmaya çalış."); redraw&&redraw(); return; }
    r++; const opts=shuffle(MINI_HAND).slice(0,6); const want=opts[Math.floor(Math.random()*opts.length)];
    ask.textContent=`Hekim: “${want[0]} ver.” (${r}/${rounds})`;
    grid.replaceChildren(...opts.map(o=>h("button",{class:"mini-item",onclick:()=>{ if(o[0]===want[0]){ score++; try{ sfx("ok"); }catch(e){} } else try{ sfx("bad"); }catch(e){} next(); }},`${o[1]} ${o[0]}`)));
    left=100; clearInterval(timer); timer=setInterval(()=>{ left-=2.2; bar.firstChild.style.width=Math.max(0,left)+"%"; if(left<=0){ clearInterval(timer); next(); } },60);
  };
  body.replaceChildren(ask,bar,grid);
  const m=miniBox("🤝 Dört elli çalışma",body,()=>clearInterval(timer)); next(); return m;
}
/* 5 · FDI Diş şeması (odontogram) */
const FDI_NAMES_ADULT=["","santral (orta) kesici","lateral (yan) kesici","kanin (köpek dişi)","1. küçük azı (premolar)","2. küçük azı (premolar)","1. büyük azı (molar)","2. büyük azı (molar)","3. büyük azı (20 yaş)"];
const FDI_NAMES_KID=["","süt orta kesici","süt yan kesici","süt kanin","süt 1. azı","süt 2. azı"];
const FDI_QUAD={1:"Sağ üst daimî",2:"Sol üst daimî",3:"Sol alt daimî",4:"Sağ alt daimî",5:"Sağ üst",6:"Sol üst",7:"Sol alt",8:"Sağ alt"};
function miniFdi(redraw){
  const tasks=[];
  const used=new Set();
  while(tasks.length<5){
    const kid=tasks.length>=3;
    const q=kid? (5+Math.floor(Math.random()*4)) : (1+Math.floor(Math.random()*4));
    const n=kid? (1+Math.floor(Math.random()*5)) : (1+Math.floor(Math.random()*8));
    const code=q*10+n; if(used.has(code)) continue; used.add(code);
    const label=`${FDI_QUAD[q]} ${(kid?FDI_NAMES_KID:FDI_NAMES_ADULT)[n]}`;
    tasks.push({kid,q,n,code,label,askCode:tasks.length===2||tasks.length===4});
  }
  let idx=0, score=0, locked=false;
  const body=h("div",{class:"mini-body"});
  const m=miniBox("🦷 FDI Diş şeması (Odontogram)",body);
  const show=()=>{
    if(idx>=tasks.length){
      miniResult(m,"fdi",score,tasks.length, score===tasks.length? "Odontogram kaydın kusursuz!" : "İpucu: Ekranın solu hastanın sağıdır (Üst: 1/5 sağ, 2/6 sol · Alt: 4/8 sağ, 3/7 sol).");
      redraw&&redraw(); return;
    }
    locked=false; const T0=tasks[idx], maxN=T0.kid?5:8;
    const fb=h("p",{class:"small muted",style:{minHeight:"1.4em",margin:"4px 0"}}, "Klinik şema hastaya karşıdan bakış yönündedir (sol taraf = hastanın sağı). Orta hattan arkaya doğru sayarak dişe dokun.");
    const mkHalf=(q,rev,low)=>{
      const nums=[]; for(let k=1;k<=maxN;k++) nums.push(k); if(rev) nums.reverse();
      return h("div",{class:"fdi-half"}, nums.map(n=>{
        const code=q*10+n, isMolar=T0.kid?(n>=4):(n>=6);
        const btn=h("button",{class:"fdi-t"+(low?" low":"")+(isMolar?" molar":""),"data-c":String(code),"aria-label":`Diş ${code}`,onclick:()=>{
          if(locked) return; locked=true;
          const ok=code===T0.code;
          btn.textContent=String(code);
          if(ok){ score++; btn.classList.add("ok"); try{ sfx("ok"); }catch(e){} fb.className="small id-ok"; fb.textContent=`✓ Doğru! #${T0.code} — ${T0.label}`; }
          else { btn.classList.add("no"); try{ sfx("bad"); }catch(e){}
            const rBtn=body.querySelector(`.fdi-t[data-c="${T0.code}"]`); if(rBtn){ rBtn.classList.add("ok"); rBtn.textContent=String(T0.code); }
            fb.className="small id-no"; fb.textContent=`✗ Seçtiğin #${code}. Doğrusu: #${T0.code} (${T0.label})`; }
          setTimeout(()=>{ idx++; show(); },1150);
        }}, T0.askCode? "•" : String(n));
        return btn;
      }));
    };
    const qUR=T0.kid?5:1, qUL=T0.kid?6:2, qLR=T0.kid?8:4, qLL=T0.kid?7:3;
    const chart=h("div",{class:"fdi-wrap"},
      h("div",{class:"fdi-lbl"}, h("span",null,`← Hastanın Sağı (Bölge ${qUR}/${qLR})`), h("span",null,T0.kid?"SÜT DİŞLERİ":"DAİMÎ DİŞLER"), h("span",null,`Hastanın Solu (Bölge ${qUL}/${qLL}) →`)),
      h("div",{class:"fdi-jaw"}, mkHalf(qUR,true,false), h("div",{class:"fdi-mid"}), mkHalf(qUL,false,false)),
      h("div",{class:"fdi-sep"}),
      h("div",{class:"fdi-jaw"}, mkHalf(qLR,true,true), h("div",{class:"fdi-mid"}), mkHalf(qLL,false,true)));
    const prompt = T0.askCode
      ? `Hekim: “#${T0.code} numaralı dişe işlem kaydı aç.” (${idx+1}/${tasks.length})`
      : `Hekim: “${T0.label} dişini şemada işaretle (FDI kodu kaçtır?).” (${idx+1}/${tasks.length})`;
    body.replaceChildren(h("p",{class:"mini-task"},prompt), chart, fb);
  };
  show(); return m;
}
/* 6 · Ölçü & siman karıştırma */
const MINI_MIX=[
  {t:"Aljinat ölçü maddesi",ic:"🥣",
   eq:["Lastik bol + geniş ağızlı kıvrık aljinat spatülü","Soğutulmuş cam plak + ince siman spatülü","Metal gode + presel","Porselen godesi + fırça"],
   tech:["Ölçülü suya tozu ekleyip bol duvarına ezerek hızlı ve kabarcıksız karıştırma","Tozu 6 parçaya bölüp 2 dakika boyunca cam plakta yayma","Lateks eldivenle avuç içinde yuvarlayarak yoğurma"],
   zone:[36,68], hint:"Kremsi, pürüzsüz ve kaşıktan akmayan homojen kıvam (45 sn)"},
  {t:"Çinko fosfat yapıştırma simanı",ic:"🧪",
   eq:["Soğutulmuş kalın cam siman plağı + metal siman spatülü","Lastik alçı bolü + geniş aljinat spatülü","Plastik bardak + ahşap abeslang","Kağıt peçete + ekskavatör"],
   tech:["Ekzotermik ısıyı dağıtmak için tozu küçük porsiyonlar halinde geniş yüzeyde 60–90 sn karıştırma","Tozun tamamını tek seferde döküp 5 saniyede noktasal karıştırma","Sıcak su banyosu üzerinde ısıtarak karıştırma"],
   zone:[44,74], hint:"Spatülden 1,5–2 cm uzayarak kopan akıcı yapıştırma kıvamı"},
  {t:"Cam iyonomer yapıştırma simanı",ic:"💧",
   eq:["Karıştırma kağıdı / cam plak + plastik veya metal siman spatülü","Lastik bol + alçı spatülü","Amalgam kapsülü + vibratör","Bunsen beki + mum spatülü"],
   tech:["Tozu 2 eşit parçada likide katıp geniş yaymadan katlayarak 25–30 sn içinde parlak kıvamda bitirme","2 dakika boyunca geniş alana yayarak matlaşana dek ezme","Alkol ekleyerek seyreltme"],
   zone:[30,60], hint:"Yüzeyi parlak (nemli) görünümünü kaybetmeden uygulama kıvamı"},
  {t:"Kondansasyon silikonu (Putty yoğun kıvam)",ic:"🧤",
   eq:["Çıplak temiz el veya pudrasız nitril eldiven (lateks eldivensiz!)","Pudralı lateks muayene eldiveni","İnce siman spatülü ve gode","Pamuk rulo ve presel"],
   tech:["Baz ve katalizörü renk çizgileri tamamen kaybolup tek renk hamur olana dek 30–45 sn yoğurma","Üzerine su ekleyerek bol içinde çırpma","Bunsen alevinde eriterek karıştırma"],
   zone:[38,70], hint:"Çizgisiz, tek renk elastik hamur kıvamı (lateks kükürdü sertleşmeyi bozar!)"},
  {t:"Tip III sert model alçısı",ic:"🗿",
   eq:["Lastik alçı bolü + sert metal alçı spatülü + vibratör","Cam siman plağı + plastik spatül","Petri kabı + microbrush","Sterilizasyon poşeti + presel"],
   tech:["Önce suya tozu serperek ıslatma, kabarcıksız spatüle edip vibratörde ölçüye tek noktadan akıtma","Önce kuru tozun üstüne rastgele musluk suyu döküp çalkalama","Hava spreyiyle köpürterek dondurma"],
   zone:[40,72], hint:"Hava kabarcıksız, akıcı ama yayılmayan pürüzsüz alçı kıvamı"}
];
function miniMix(redraw){
  const items=shuffle(MINI_MIX).slice(0,2);
  let idx=0, sub=0, score=0, raf=0, pos=0, dir=1;
  const body=h("div",{class:"mini-body"});
  const m=miniBox("🥣 Malzeme ve kıvam hazırlama",body,()=>cancelAnimationFrame(raf));
  const show=()=>{
    cancelAnimationFrame(raf);
    if(idx>=items.length){
      miniResult(m,"mix",score,items.length*3, score>=5? "Klinik ve laboratuvar malzemelerinde tam kıvam!" : "Her malzemenin karıştırma ekipmanı ve çalışma süresi farklıdır.");
      redraw&&redraw(); return;
    }
    const M0=items[idx];
    if(sub===0){
      const opts=shuffle(M0.eq.map((t,j)=>({t,ok:j===0})));
      body.replaceChildren(
        h("p",{class:"small muted"},`Malzeme ${idx+1}/${items.length} · Adım 1/3: Doğru ekipman`),
        h("p",{class:"mini-task"},`${M0.ic} ${M0.t} hazırlanacak. Hangi karıştırma ekipmanını seçersin?`),
        h("div",{class:"ev-opts"}, opts.map(o=>h("button",{class:"mini-item",onclick:()=>{
          if(o.ok){ score++; try{ sfx("ok"); }catch(e){} toast("✓ Doğru ekipman!"); } else { try{ sfx("bad"); }catch(e){} toast("✗ Doğrusu: "+M0.eq[0]); }
          sub=1; show();
        }},o.t))));
      return;
    }
    if(sub===1){
      const opts=shuffle(M0.tech.map((t,j)=>({t,ok:j===0})));
      body.replaceChildren(
        h("p",{class:"small muted"},`Malzeme ${idx+1}/${items.length} · Adım 2/3: Karıştırma tekniği`),
        h("p",{class:"mini-task"},`${M0.ic} ${M0.t} için doğru karıştırma tekniği hangisidir?`),
        h("div",{class:"ev-opts"}, opts.map(o=>h("button",{class:"mini-item",onclick:()=>{
          if(o.ok){ score++; try{ sfx("ok"); }catch(e){} toast("✓ Doğru teknik!"); } else { try{ sfx("bad"); }catch(e){} toast("✗ Doğrusu: "+M0.tech[0]); }
          sub=2; show();
        }},o.t))));
      return;
    }
    pos=8; dir=1; let last=performance.now(), stopped=false;
    const needle=h("div",{class:"mix-needle",style:{left:"8%"}});
    const gauge=h("div",{class:"mix-gauge"}, h("div",{class:"mix-zone",style:{left:M0.zone[0]+"%",width:(M0.zone[1]-M0.zone[0])+"%"}}), needle);
    const step=(now)=>{ if(stopped) return; const dt=Math.min(.05,(now-last)/1000); last=now;
      pos+=dir*dt*105; if(pos>=96){ pos=96; dir=-1; } if(pos<=2){ pos=2; dir=1; }
      needle.style.left=pos.toFixed(1)+"%"; raf=requestAnimationFrame(step); };
    raf=requestAnimationFrame(step);
    body.replaceChildren(
      h("p",{class:"small muted"},`Malzeme ${idx+1}/${items.length} · Adım 3/3: Kıvam ve çalışma süresi`),
      h("p",{class:"mini-task"},`${M0.ic} ${M0.t} karıştırılıyor — ibre yeşil ideal kıvam aralığındayken durdur!`),
      h("p",{class:"small muted"},M0.hint),
      gauge,
      h("button",{class:"btn mini-go",onclick:()=>{
        if(stopped) return; stopped=true; cancelAnimationFrame(raf);
        const ok=pos>=M0.zone[0] && pos<=M0.zone[1];
        if(ok){ score++; try{ sfx("ok"); }catch(e){} toast("✨ Tam kıvamında!"); }
        else { try{ sfx("bad"); }catch(e){} toast(pos<M0.zone[0]?"Çok akıcı / az karıştı!":"Sertleşmeye başladı (geç kaldın)!"); }
        setTimeout(()=>{ idx++; sub=0; show(); },650);
      }},"🥄 Kıvam tamam — teslim et!"));
  };
  show(); return m;
}
/* 7 · Tıbbi atık ayrıştırma */
const MINI_WASTE=[
  {t:"Kullanılmış anestezi iğnesi (karpül ucu)",ic:"💉",b:"sari",e:"İğne uçları kapağı kapatılmadan doğrudan sarı kesici-delici kutuya atılır."},
  {t:"15 numara cerrahi bistüri ucu",ic:"🔪",b:"sari",e:"Bistüri uçları portegü/pens yardımıyla sarı kesici-delici kutuya bırakılır."},
  {t:"Kırık kanal eğesi / tirnerf",ic:"🪛",b:"sari",e:"Delici endodontik eğeler poşeti yırtacağından sarı kesici-delici kutuya atılır."},
  {t:"Atravmatik sütür iğnesi",ic:"🪡",b:"sari",e:"Dikiş iğneleri işlem bitiminde sarı kesici-delici atık kutusuna atılır."},
  {t:"Çatlamış boş lokal anestezik cam karpülü",ic:"🧪",b:"sari",e:"Kırık/çatlak ilaç ampul ve karpülleri sarı kesici-delici atık kutusuna atılır."},
  {t:"Kanlı gazlı bez (spanç) ve pamuk rulo",ic:"🩸",b:"kirmizi",e:"Kan ve tükürükle kontamine yumuşak sarflar kırmızı enfekte tıbbi atık torbasına atılır."},
  {t:"Çekilmiş enfekte yirmi yaş dişi",ic:"🦷",b:"kirmizi",e:"Çekilmiş dişler (amalgamsız doku atığı) kırmızı tıbbi atık torbasına ayrılır."},
  {t:"Kan/tükürük bulaşmış tek kullanımlık aspiratör ucu",ic:"🌀",b:"kirmizi",e:"Ağız içi sıvılarla temas etmiş tek kullanımlık plastik uçlar kırmızı tıbbi atığa gider."},
  {t:"Hasta muayenesinde kullanılmış kontamine eldiven",ic:"🧤",b:"kirmizi",e:"Hasta ağzıyla temas eden kontamine eldivenler kırmızı tıbbi atık torbasına atılır."},
  {t:"Hasta gelmeden önce açılmış temiz eldiven kutusu kartonu",ic:"📦",b:"mavi",e:"Kan veya vücut sıvısı bulaşmamış kağıt/karton ambalajlar mavi ambalaj/evsel atığa ayrılır."},
  {t:"Steril setin işlem öncesi açılan temiz dış kağıt ambalajı",ic:"📄",b:"mavi",e:"Kontamine olmamış dış ambalaj atıkları tıbbi atığa karıştırılmaz; evsel/geri dönüşüme atılır."},
  {t:"Sekreter bankosundaki temiz müsvedde kağıt",ic:"🗒️",b:"mavi",e:"Klinik dışı idari kağıt atıklar mavi geri dönüşüm / evsel atık kutusuna atılır."}
];
function miniWaste(redraw){
  const list=shuffle(MINI_WASTE).slice(0,9);
  let i=0, score=0;
  const body=h("div",{class:"mini-body"});
  const fb=h("p",{class:"small muted",style:{minHeight:"1.4em",margin:"6px 0 0"}},"İşlem bitti! Tepsideki her atığı doğru renkli kutuya ayrıştır.");
  const m=miniBox("☣️ Tıbbi atık ayrıştırma",body);
  const pick=bin=>{
    const cur=list[i]; if(!cur) return;
    const ok=cur.b===bin;
    if(ok){ score++; try{ sfx("ok"); }catch(e){} fb.className="small id-ok"; fb.textContent="✓ Doğru! "+cur.e; }
    else { try{ sfx("bad"); }catch(e){} fb.className="small id-no"; fb.textContent="✗ Yanlış kutu! "+cur.e; }
    i++;
    if(i>=list.length){ setTimeout(()=>{ miniResult(m,"waste",score,list.length, score===list.length? "Sıfır hata ile enfeksiyon kontrolü!" : "Sarı: kesici-delici · Kırmızı: kan/tükürük bulaşlı tıbbi atık · Mavi: temiz ambalaj."); redraw&&redraw(); },550); }
    else draw();
  };
  const draw=()=>{
    const cur=list[i];
    body.replaceChildren(
      h("p",{class:"small muted"},`Atık ${i+1} / ${list.length} · Doğru: ${score}`),
      h("div",{class:"waste-card"}, h("span",{style:{fontSize:"2.1rem"}},cur.ic), h("b",null,cur.t)),
      h("div",{class:"waste-bins"},
        h("button",{class:"w-bin sari",onclick:()=>pick("sari")}, h("span",{class:"wb-ic"},"🟨"), "Sarı Kutu", h("small",null,"Kesici-delici")),
        h("button",{class:"w-bin kirmizi",onclick:()=>pick("kirmizi")}, h("span",{class:"wb-ic"},"🟥"), "Kırmızı Torba", h("small",null,"Enfekte tıbbi")),
        h("button",{class:"w-bin mavi",onclick:()=>pick("mavi")}, h("span",{class:"wb-ic"},"🟦"), "Mavi / Evsel", h("small",null,"Temiz ambalaj"))),
      fb);
  };
  draw(); return m;
}
const MINI_GAMES=[
  {k:"tray",ic:"🧰",t:"Alet tepsisi hazırlama",d:"Tedaviye uygun aletleri tepsiye koy.",fn:miniTray},
  {k:"steril",ic:"♨️",t:"Sterilizasyon zinciri",d:"Basamakları doğru sıraya diz.",fn:miniSteril},
  {k:"xray",ic:"🩻",t:"Röntgen hizalama",d:"Doğru dikey açıyı bul, net görüntü al.",fn:miniXray},
  {k:"hands",ic:"🤝",t:"Dört elli çalışma",d:"İstenen aleti zamanında uzat.",fn:miniHands},
  {k:"fdi",ic:"🦷",t:"Diş şeması (FDI)",d:"Yetişkin ve süt dişlerini şemada doğru işaretle.",fn:miniFdi},
  {k:"mix",ic:"🥣",t:"Malzeme hazırlama",d:"Aljinat, siman ve alçıyı doğru ekipman ve kıvamla hazırla.",fn:miniMix},
  {k:"waste",ic:"☣️",t:"Tıbbi atık ayrıştırma",d:"Kesici-delici, tıbbi ve ambalaj atıklarını doğru kutuya ayır.",fn:miniWaste}];
function miniSection(redraw){
  const M=miniState(), day=localDayKey();
  return h("section",{class:"panel mini-sec"},
    h("h3",null,"🧰 Prosedür eğitimi"),
    h("p",{class:"small muted"},"Klinikte yaptığın işleri uygula. Günün ilk denemesi daha çok jeton ve XP kazandırır; %80 üstü itibarını artırır."),
    h("div",{class:"mini-cards"}, MINI_GAMES.map(g=>{
      const best=M.best[g.k]||0, today=(M.done[g.k]||{}).day===day;
      return h("button",{class:"mini-card",onclick:()=>g.fn(redraw)},
        h("span",{class:"mc-ic"},g.ic), h("b",null,g.t), h("span",{class:"small muted"},g.d),
        h("span",{class:"mc-foot"}, best? `En iyi %${best}` : "İlk deneme", today? " · bugün oynandı" : " · 🎁 bonus"));
    })));
}

/* ---------- 🎨 KİŞİSELLEŞTİRME: temalar, zemin, avatar ---------- */
const FLOOR_STYLES={karo:{ic:"⬜",t:"Seramik karo"},parke:{ic:"🟫",t:"Ahşap parke"},mermer:{ic:"🤍",t:"Mermer"},hali:{ic:"🟪",t:"Halı"}};
const THEMES={
  modern:{ic:"🏙",t:"Modern",d:"Açık griler, beyaz mermer ve turkuaz vurgular.",price:2400,amb:6,floor:"mermer",col:"#e8eef0"},
  cocuk:{ic:"🧸",t:"Çocuk kliniği",d:"Canlı renkler, halı zeminler; çocuk hastalar daha sabırlı.",price:3200,amb:8,floor:"hali",col:"#ffe0b2"},
  luks:{ic:"💎",t:"Lüks klinik",d:"Koyu ahşap parke ve altın tonlar; VIP hastalar daha çok gelir.",price:5200,amb:12,floor:"parke",col:"#d7ccc8"},
  doga:{ic:"🌿",t:"Doğa",d:"Yeşil tonlar ve parke; bekleyen hastaların sabrı artar.",price:3600,amb:9,floor:"parke",col:"#dcedc8"}
};
const AV_TOPS=["#1c7562","#e53935","#1e88e5","#8e24aa","#fb8c00","#43a047","#263238","#f06292"];
const AV_HAIR=["#3b2a20","#1f1a17","#7a4b2a","#c9a46a","#9e9e9e","#e57373"];
function themeState(){ const c=S.clinic; if(!c.theme) c.theme={owned:{},cur:null}; if(!c.floorStyle) c.floorStyle={}; return c; }
function themeAmb(){ const c=themeState(); const T=c.theme.cur&&THEMES[c.theme.cur]; return T? T.amb : 0; }
function themeBuy(k){
  const c=themeState(), T=THEMES[k];
  if(!c.theme.owned[k]){ if(!clinicSpend(T.price)){ toast(`${fmt(Math.max(0,T.price-S.coins))} jeton daha gerekli.`); return false; } c.theme.owned[k]=true; S.clinic.invested+=T.price; }
  c.theme.cur=k; c.roomColors=c.roomColors||{};
  try{ getLayout().forEach(q=>{ if(q.id!=="reception"||k!=="cocuk") c.floorStyle[q.id]=T.floor; c.roomColors[q.id]=T.col; }); }catch(e){}
  try{ fxText(`${T.ic} ${T.t}`,"#1c7562"); sfx("up"); }catch(e){}
  clinicActivity(`${T.t} temasını uyguladı.`,T.ic); save(); pushBoard(); toast(`${T.ic} ${T.t} teması uygulandı.`); return true;
}
function themeClear(){ const c=themeState(); c.theme.cur=null; c.floorStyle={}; c.roomColors={}; save(); toast("Tema kaldırıldı."); }
function avatarLook(){ if(!S.look) S.look={top:0,hair:0,show:true}; return S.look; }
function themeSection(redraw){
  const c=themeState(), L=avatarLook();
  const tcard=([k,T])=>{ const own=!!c.theme.owned[k], cur=c.theme.cur===k;
    return h("button",{class:"th-card"+(cur?" on":""),onclick:()=>{ if(cur) return; if(themeBuy(k)) redraw&&redraw(); }},
      h("span",{class:"th-ic"},T.ic), h("b",null,T.t), h("span",{class:"small muted"},T.d),
      h("span",{class:"th-foot"}, cur? "✔ Kullanılıyor" : own? "Uygula (ücretsiz)" : `🪙 ${fmt(T.price)} · ambiyans +${T.amb}`)); };
  const rooms=(()=>{ try{ return getLayout().filter(q=>ROOM_DEF[q.id] && Number(S.clinic.buildTier)>=ROOM_DEF[q.id].tier); }catch(e){ return []; } })();
  const floorRow=q=>h("div",{class:"fl-row"}, h("span",null,(ROOM_DEF[q.id]||{}).t||q.id),
    h("div",{class:"fl-opts"}, Object.entries(FLOOR_STYLES).map(([fk,F])=>h("button",{class:"fl-opt"+((c.floorStyle[q.id]||(q.id==="reception"||q.id==="rest"?"parke":"karo"))===fk?" on":""),title:F.t,onclick:()=>{ c.floorStyle[q.id]=fk; save(); redraw&&redraw(); }},F.ic))));
  return h("section",{class:"panel theme-sec"},
    h("h3",null,"🎨 Kişiselleştir"),
    h("p",{class:"small muted"},"Bir tema bütün odaların zeminini ve rengini tek seferde değiştirir; satın aldığın temalara istediğin zaman ücretsiz dönebilirsin."),
    h("div",{class:"th-grid"}, Object.entries(THEMES).map(tcard)),
    c.theme.cur? h("button",{class:"btn sm ghost",onclick:()=>{ themeClear(); redraw&&redraw(); }},"Temayı kaldır") : null,
    rooms.length? h("details",{class:"fl-acc"}, h("summary",null,"🧱 Oda oda zemin seç"), h("div",null, rooms.map(floorRow))) : null,
    h("div",{class:"av-box"},
      h("b",null,"🧑 Avatarın"), h("p",{class:"small muted"},"Kliniğinde senin adınla dolaşan karakter."),
      h("div",{class:"av-row"}, h("span",{class:"small"},"Kıyafet"), h("div",{class:"av-sw"}, AV_TOPS.map((col,i)=>h("button",{class:"av-c"+(L.top===i?" on":""),style:{background:col},title:"Renk",onclick:()=>{ L.top=i; save(); redraw&&redraw(); }})))),
      h("div",{class:"av-row"}, h("span",{class:"small"},"Saç"), h("div",{class:"av-sw"}, AV_HAIR.map((col,i)=>h("button",{class:"av-c"+(L.hair===i?" on":""),style:{background:col},onclick:()=>{ L.hair=i; save(); redraw&&redraw(); }})))),
      h("label",{class:"av-row small"}, h("input",{type:"checkbox",checked:L.show!==false,onchange:e=>{ L.show=e.target.checked; save(); redraw&&redraw(); }}), " Avatarım klinikte görünsün")));
}

/* ---------- 🌦 YAŞAYAN DÜNYA: rastgele olaylar ---------- */
const EVENTS={
  elektrik:{ic:"⚡",t:"Elektrik kesintisi",d:"Ünitelerin çoğu durdu; tedaviler çok yavaş. Jeneratörü çalıştırmak için 3 soruyu doğru cevapla.",dur:6,quiz:{mods:["steril","asistan"],n:3,need:2}},
  grip:{ic:"🤧",t:"Grip salgını",d:"Kliniğe her zamankinden çok hasta geliyor; ödemeler %20 daha yüksek.",dur:10},
  denetim:{ic:"📋",t:"Bakanlık denetimi",d:"Müfettiş sterilizasyon kurallarını soruyor. 5 sorudan en az 4'ünü doğru cevapla.",dur:8,quiz:{mods:["steril"],n:5,need:4}},
  unlu:{ic:"🌟",t:"Ünlü hasta",d:"Ünlü bir hasta randevu aldı! Tedavi edilirse büyük ödeme ve itibar getirir.",dur:8},
  okul:{ic:"🏫",t:"Okul tarama günü",d:"Yakındaki okuldan öğrenciler diş taramasına geldi; çocuk hastalar çoğunlukta.",dur:5}
};
function evState(){ const c=S.clinic; if(!c.ev) c.ev={cur:null,until:0,next:Date.now()+3*60000,log:[]}; return c.ev; }
function evCur(){ const E=evState(); if(E.cur && Date.now()>E.until){ evEnd(false); } return E.cur? E : null; }
function evStart(id){
  const E=evState(), D=EVENTS[id]; if(!D) return;
  if(id==="elektrik"){ try{ if(facLv("enerji")>0){ toast("⚡ Elektrik kesildi ama güneş santralin kliniği besledi!"); E.next=Date.now()+6*60000; save(); return; } }catch(e){} }
  E.bannerDismissed=false; E.cur=id; E.until=Date.now()+D.dur*60000; E.solved=false;
  try{ sfx("up"); }catch(e){}
  toast(`${D.ic} ${D.t}!`); save();
}
function evEnd(win){
  const E=evState(); if(!E.cur) return; const D=EVENTS[E.cur];
  if(E.cur==="denetim" && !E.solved && !win){ try{ bumpRep(-3); }catch(e){} toast("📋 Denetim tamamlanamadı; itibar düştü."); }
  E.log=[{id:E.cur,at:Date.now(),win:!!win}].concat(E.log||[]).slice(0,10);
  E.cur=null; E.until=0; E.next=Date.now()+(5+Math.random()*6)*60000; save();
}
function evTick(draw){
  const E=evState(); if(E.cur){ if(Date.now()>E.until){ evEnd(false); draw&&draw(); } return; }
  if(!clinicHasBuilding()) return;
  if(Date.now()<E.next) return;
  const keys=Object.keys(EVENTS); const id=keys[Math.floor(Math.random()*keys.length)];
  evStart(id); draw&&draw();
}
function clinicHasBuilding(){ return Number(S.clinic.buildTier)>=1 && Number(S.clinic.landTier)>=0; }
let EV_T=null;
function evLoop(draw){ if(EV_T) clearInterval(EV_T); EV_T=setInterval(()=>{ if(!document.querySelector(".iso-wrap")){ clearInterval(EV_T); EV_T=null; return; } evTick(draw); },30000); cleanups.push(()=>{ if(EV_T){ clearInterval(EV_T); EV_T=null; } }); }
function evQuiz(draw){
  const E=evState(), D=EVENTS[E.cur]; if(!D||!D.quiz) return;
  const pool=P.mcq.filter(q=>D.quiz.mods.includes(q.m)); const qs=shuffle(pool).slice(0,D.quiz.n);
  if(qs.length<D.quiz.n){ toast("Bu olay için yeterli soru yok."); return; }
  let i=0, ok=0; const body=h("div",{class:"mini-body"});
  const show=()=>{ if(i>=qs.length){
      const win=ok>=D.quiz.need; E.solved=win; if(win){ try{ progTrack("event",1); }catch(e){} }
      let msg="";
      if(E.cur==="elektrik"){ msg= win? "Jeneratör çalıştı, klinik normale döndü!" : "Jeneratör çalışmadı; kesinti sürüyor."; if(win) evEnd(true); }
      else if(E.cur==="denetim"){ if(win){ S.coins+=250; try{ bumpRep(5); }catch(e){} msg="Denetimden tam not! +250 🪙, itibar arttı."; } else { try{ bumpRep(-3); }catch(e){} msg="Eksikler bulundu; itibar düştü."; } evEnd(win); }
      save(); try{ win? (confetti(50),sfx("up")) : sfx("bad"); }catch(e){}
      body.replaceChildren(h("div",{class:"mini-res"}, h("div",{class:"mini-score"+(win?" good":" bad")},`${ok}/${qs.length}`), h("p",null,msg)));
      draw&&draw(); return; }
    const q=qs[i]; const opts=shuffle(q.o.map((t,j)=>({t,ok:j===0})));
    body.replaceChildren(h("p",{class:"mini-task"},`${i+1}/${qs.length} · ${q.q}`),
      h("div",{class:"ev-opts"}, opts.map(o=>h("button",{class:"mini-item",onclick:()=>{ if(o.ok){ ok++; try{ sfx("ok"); }catch(e){} } else try{ sfx("bad"); }catch(e){} try{ rec(q,o.ok); }catch(e){} i++; show(); }},o.t)))); };
  miniBox(`${D.ic} ${D.t}`,body); show();
}
function evBanner(draw){
  const E=evCur(); if(!E || E.bannerDismissed) return null;
  const id=E.cur, until=E.until, D=EVENTS[id];
  const left=Math.max(0,Math.round((until-Date.now())/60000));
  const info=h("span",{class:"ev-top"}, h("span",{class:"ev-ic"},D.ic),
    h("span",{class:"ev-copy"},h("b",null,D.t),h("span",{class:"small"},D.d)),
    h("span",{class:"ev-time"},`⏱ ${left} dk`));
  if(D.quiz) return h("section",{class:"panel ev-card ev-"+id}, info,
    !E.solved? h("button",{class:"btn",onclick:()=>evQuiz(draw)}, id==="elektrik"? "⚡ Jeneratörü çalıştır" : "📋 Denetime başla") : null);
  info.append(h("span",{"aria-hidden":"true",class:"ev-close"},"×"));
  return h("button",{type:"button",class:"panel ev-card ev-dismiss ev-"+id,
    "aria-label":D.t+". "+D.d+" Bildirimi kapat.",
    onclick:e=>{
      e.stopPropagation();
      e.currentTarget.remove();
      const current=evState();
      if(current.cur===id && current.until===until){ current.bannerDismissed=true; save(); }
    }},info);
}

/* ---------- 🏅 SEZON, HAFTALIK GÖREVLER, BAŞARIMLAR ---------- */
const SEASON_NAMES={1:["❄️","Kış sezonu"],2:["💙","Sevgi sezonu"],3:["🌱","Bahar sezonu"],4:["🌷","Çiçek sezonu"],5:["🌸","Diş Sağlığı Haftası sezonu"],6:["☀️","Yaz sezonu"],7:["🏖","Tatil sezonu"],8:["🌻","Ayçiçeği sezonu"],9:["🎒","Okula dönüş sezonu"],10:["🍂","Sonbahar sezonu"],11:["🦷","Ağız ve Diş Sağlığı Haftası"],12:["🎄","Yılbaşı sezonu"]};
const SP_GAIN={correct:2,patient:1,mini:15,mini80:10,event:25,research:30,hire:10,weekly:60};
const SP_TIER=100, SEASON_TIERS=30;
const TITLES=["Stajyer","Asistan adayı","Sterilizasyon ustası","Röntgen dostu","Dört el ustası","Klinik yıldızı","Hasta dostu","Kıdemli tekniker","Sezon şampiyonu"];
function seasonReward(n){
  if(n%10===0) return {k:"title",v:TITLES[Math.min(TITLES.length-1,Math.floor(n/10)+5)],ic:"🎖",t:"Unvan"};
  if(n%5===0){ const rare=["akvaryum","heykel","gulkemer","vitrin","golet","cardak"]; const d=rare[(n/5-1)%rare.length]; return {k:"decor",v:d,ic:"🎁",t:"Nadir dekor"}; }
  if(n%3===0) return {k:"xp",v:120+n*10,ic:"⭐",t:"XP"};
  return {k:"coins",v:150+n*25,ic:"🪙",t:"Jeton"};
}
function seasonId(){ const d=new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"); }
function weekIdP(){ const d=new Date(); const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())); const day=t.getUTCDay()||7; t.setUTCDate(t.getUTCDate()+4-day); const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1)); return t.getUTCFullYear()+"-H"+Math.ceil(((t-y0)/86400000+1)/7); }
const WEEKLY=[
  {k:"correct",ic:"✅",t:"150 doğru cevap ver",goal:150,coins:400},
  {k:"patient",ic:"🦷",t:"60 hasta tedavi et",goal:60,coins:350},
  {k:"mini",ic:"🧰",t:"6 mini oyun oyna",goal:6,coins:300},
  {k:"event",ic:"🎲",t:"2 olayı başarıyla çöz",goal:2,coins:300},
  {k:"research",ic:"🔬",t:"1 araştırma tamamla",goal:1,coins:250},
  {k:"foreign",ic:"🌍",t:"Mavi Liman'da 15 yabancı hasta tedavi et",goal:15,coins:500,req:"liman"}];
const ACHS=[
  {id:"p100",ic:"🦷",t:"İlk 100 hasta",k:"patient",goal:100},{id:"p500",ic:"🦷",t:"500 hasta",k:"patient",goal:500},{id:"p2000",ic:"👑",t:"2.000 hasta",k:"patient",goal:2000},
  {id:"c500",ic:"✅",t:"500 doğru cevap",k:"correct",goal:500},{id:"c2000",ic:"🧠",t:"2.000 doğru cevap",k:"correct",goal:2000},
  {id:"m20",ic:"🧰",t:"20 mini oyun",k:"mini",goal:20},{id:"m80",ic:"🎯",t:"10 kez %80 üstü",k:"mini80",goal:10},
  {id:"e5",ic:"🎲",t:"5 olay çöz",k:"event",goal:5},{id:"r6",ic:"🔬",t:"6 araştırma",k:"research",goal:6},{id:"r24",ic:"🏛",t:"Tüm araştırma ağacı",k:"research",goal:24},
  {id:"h5",ic:"👥",t:"5 personel al",k:"hire",goal:5},{id:"br1",ic:"⚓",t:"İlk şubeni aç",k:"branch",goal:1},{id:"f50",ic:"🌍",t:"50 yabancı hasta",k:"foreign",goal:50},{id:"f300",ic:"🛳️",t:"300 yabancı hasta",k:"foreign",goal:300},{id:"s10",ic:"🏅",t:"Sezonda 10. kademe",k:"tier",goal:10},{id:"s30",ic:"🏆",t:"Sezonu tamamla",k:"tier",goal:30}];
function prog(){ if(!S.prog) S.prog={tot:{},season:{id:seasonId(),sp:0,claimed:{}},week:{id:weekIdP(),c:{},claimed:{}},day:{id:"",pat:0},ach:{}};
  const P2=S.prog;
  if(P2.season.id!==seasonId()) P2.season={id:seasonId(),sp:0,claimed:{}};
  if(P2.week.id!==weekIdP()) P2.week={id:weekIdP(),c:{},claimed:{}};
  const dk=localDayKey(); if(P2.day.id!==dk) P2.day={id:dk,pat:0};
  return P2; }
function seasonTier(){ return Math.min(SEASON_TIERS,Math.floor(prog().season.sp/SP_TIER)); }
let PROG_SAVE_T=0;
function progTrack(k,n){ if(!n) return; const P2=prog();
  P2.tot[k]=(P2.tot[k]||0)+n; P2.week.c[k]=(P2.week.c[k]||0)+n;
  let sp=(SP_GAIN[k]||0)*n;
  if(k==="patient"){ const room=Math.max(0,120-P2.day.pat); sp=Math.min(sp,room); P2.day.pat+=sp; }
  const before=seasonTier(); P2.season.sp+=sp; const after=seasonTier();
  P2.tot.tier=Math.max(P2.tot.tier||0,after);
  if(after>before){ try{ toast(`🏅 Sezon kademesi ${after}! Ödülünü al.`); sfx("up"); }catch(e){} }
  achCheck();
  if(!PROG_SAVE_T){ PROG_SAVE_T=setTimeout(()=>{ PROG_SAVE_T=0; try{ save(); }catch(e){} },2500); }
}
function achCheck(){ const P2=prog(); ACHS.forEach(a=>{ if(P2.ach[a.id]) return; if((P2.tot[a.k]||0)>=a.goal){ P2.ach[a.id]=Date.now(); try{ toast(`🏆 Başarım: ${a.t}`); confetti(40); }catch(e){} } }); }
function seasonClaim(n){ const P2=prog(); if(P2.season.claimed[n]||seasonTier()<n) return false; const R=seasonReward(n);
  if(R.k==="coins") S.coins+=R.v; else if(R.k==="xp") S.xp+=R.v;
  else if(R.k==="decor"){ S.clinic.decorInv=S.clinic.decorInv||{}; S.clinic.decorInv[R.v]=(S.clinic.decorInv[R.v]||0)+1; }
  else if(R.k==="title"){ S.titles=S.titles||[]; if(!S.titles.includes(R.v)) S.titles.push(R.v); S.title=R.v; }
  P2.season.claimed[n]=true; try{ fxText(`${R.ic} ${R.k==="decor"?(DECOR[R.v]||{}).t||R.v:R.v}`,"#b8860b"); sfx("up"); }catch(e){} save(); pushBoard(); return true; }
function weeklyClaim(q){ const P2=prog(); if(P2.week.claimed[q.k]||(P2.week.c[q.k]||0)<q.goal) return false;
  P2.week.claimed[q.k]=true; S.coins+=q.coins; progTrack("weekly",1); try{ fxText(`📋 +${q.coins} 🪙`,"#1c7562"); }catch(e){} save(); return true; }
function seasonSection(redraw){
  const P2=prog(), tier=seasonTier(), sp=P2.season.sp, m=new Date().getMonth()+1, SN=SEASON_NAMES[m];
  const inTier=sp%SP_TIER, pct=tier>=SEASON_TIERS?100:Math.round(inTier/SP_TIER*100);
  const daysLeft=(()=>{ const d=new Date(); const e=new Date(d.getFullYear(),d.getMonth()+1,1); return Math.ceil((e-d)/86400000); })();
  const unclaimed=[]; for(let n=1;n<=tier;n++) if(!P2.season.claimed[n]) unclaimed.push(n);
  const track=h("div",{class:"ss-track"});
  for(let n=1;n<=SEASON_TIERS;n++){ const R=seasonReward(n), got=!!P2.season.claimed[n], open=n<=tier;
    track.append(h("button",{class:"ss-tier"+(got?" got":open?" open":"")+(n%5===0?" big":""),disabled:!open||got,title:`${n}. kademe: ${R.t}`,onclick:()=>{ if(seasonClaim(n)) redraw&&redraw(); }},
      h("span",{class:"ss-n"},n), h("span",{class:"ss-ic"},got?"✔":R.ic), h("span",{class:"ss-v"}, R.k==="coins"||R.k==="xp"? fmt(R.v) : R.k==="decor"? ((DECOR[R.v]||{}).t||R.v).split(" ")[0] : R.v.split(" ")[0]))); }
  const wk=WEEKLY.filter(q=>!q.req||(typeof brOpened==="function"&&brOpened(q.req))).map(q=>{ const v=Math.min(q.goal,P2.week.c[q.k]||0), done=v>=q.goal, got=!!P2.week.claimed[q.k];
    return h("div",{class:"wq"+(got?" got":"")}, h("span",{class:"wq-ic"},q.ic),
      h("div",{class:"wq-mid"}, h("b",null,q.t), h("div",{class:"wq-bar"},h("i",{style:{width:Math.round(v/q.goal*100)+"%"}})), h("span",{class:"small muted"},`${v}/${q.goal}`)),
      got? h("span",{class:"small ok"},"✔") : h("button",{class:"btn sm"+(done?"":" ghost"),disabled:!done,onclick:()=>{ if(weeklyClaim(q)) redraw&&redraw(); }},`🪙 ${q.coins}`)); });
  const ach=ACHS.map(a=>{ const got=!!P2.ach[a.id], v=Math.min(a.goal,P2.tot[a.k]||0);
    return h("div",{class:"ach"+(got?" got":""),title:a.t}, h("span",{class:"ach-ic"},got?a.ic:"🔒"), h("b",null,a.t), h("span",{class:"small muted"}, got? "Kazanıldı" : `${fmt(v)}/${fmt(a.goal)}`)); });
  return h("section",{class:"panel season-sec"},
    h("div",{class:"ss-head"}, h("span",{class:"ss-big"},SN[0]), h("div",null, h("h3",null,SN[1]), h("p",{class:"small muted"},`Kademe ${tier}/${SEASON_TIERS} · ${fmt(sp)} sezon puanı · ${daysLeft} gün kaldı`)),
      unclaimed.length? h("button",{class:"btn sm",onclick:()=>{ unclaimed.forEach(n=>seasonClaim(n)); redraw&&redraw(); }},`🎁 ${unclaimed.length} ödülü al`) : null),
    h("div",{class:"ss-prog"},h("i",{style:{width:pct+"%"}})),
    h("p",{class:"small muted"},"Sezon puanı: doğru cevap 2 · tedavi edilen hasta 1 (günde en çok 120) · mini oyun 15 (+10 %80 üstü) · çözülen olay 25 · araştırma 30 · personel 10 · haftalık görev 60."),
    track,
    S.title? h("p",{class:"small"},`🎖 Unvanın: ${S.title}`) : null,
    h("details",{class:"ss-acc",open:true}, h("summary",null,"📋 Haftalık görevler"), h("div",{class:"wq-list"},wk)),
    h("details",{class:"ss-acc"}, h("summary",null,`🏆 Başarımlar (${Object.keys(P2.ach).length}/${ACHS.length})`), h("div",{class:"ach-grid"},ach)));
}

/* ---------- 📖 KARİYER VE HİKÂYE MODU ---------- */
const MENTOR={ic:"👩‍🏫",ad:"Defne Hoca"};
const CAREER=[
 {rank:"Öğrenci",t:"İlk gün",ic:"🎒",
  intro:"Hoş geldin! Ben Defne Hoca, bu dönem senin klinik danışmanınım. İlk gün her şey biraz karışık gelir; önce temel bilgileri tazeleyelim, sonra aletleri tanıyalım.",
  outro:"Harika bir başlangıç! Artık stajyerimizsin. Yarın seni sterilizasyon ünitesine alıyorum.",
  obj:[{k:"mod",mods:null,n:10,t:"Herhangi bir konudan 10 doğru cevap"},{k:"mini",game:"tray",pct:50,t:"Alet tepsisi hazırlama oyununda en az %50"}],
  exam:{mods:["steril","asistan"],n:5}},
 {rank:"Stajyer",t:"Sterilizasyon zinciri",ic:"♨️",
  intro:"Kliniğin kalbi sterilizasyondur. Bir aletin yanlış sırayla işlenmesi bütün hastaları riske atar. Zinciri ezbere bilmeni istiyorum.",
  outro:"Otoklav artık sana emanet. Sırada görüntüleme var; röntgen odasında görüşelim.",
  obj:[{k:"mod",mods:["steril"],n:15,t:"Sterilizasyondan 15 doğru cevap"},{k:"mini",game:"steril",pct:80,t:"Sterilizasyon zincirinde %80"}],
  exam:{mods:["steril"],n:6}},
 {rank:"Stajyer",t:"Röntgen odası",ic:"🩻",
  intro:"İyi bir radyograf tanının yarısıdır. Açıyı yanlış verirsen diş uzar ya da kısalır; hasta tekrar ışın alır. Dikkatli ol.",
  outro:"Görüntülerin net, tebrikler! Artık asistanlığa geçme zamanı.",
  obj:[{k:"mod",mods:["radyo"],n:15,t:"Radyolojiden 15 doğru cevap"},{k:"mini",game:"xray",pct:80,t:"Röntgen hizalamada %80"}],
  exam:{mods:["radyo"],n:6}},
 {rank:"Asistan",t:"Dört el çalışma",ic:"🤝",
  intro:"Hekimle birlikte çalışırken ondan önce düşünmelisin. Hangi aleti isteyeceğini bilirsen tedavi yarı sürede biter. Bir de ekibini büyütmeye başla.",
  outro:"Hekimlerimiz seninle çalışmaktan çok memnun. Uzmanlık birimlerinde görev alma zamanı.",
  obj:[{k:"mod",mods:["asistan"],n:15,t:"Asistanlıktan 15 doğru cevap"},{k:"mini",game:"hands",pct:80,t:"Dört elli çalışmada %80"},{k:"tot",key:"hire",n:1,t:"Kliniğine 1 personel al"}],
  exam:{mods:["asistan"],n:6}},
 {rank:"Asistan",t:"Endodonti",ic:"🌀",
  intro:"Kanal tedavisi sabır ister. Eğeleri, irrigasyonu ve dolum malzemelerini iyi tanımalısın. Kliniğine yeni teknolojiler kazandırmayı da unutma.",
  outro:"Kanal tedavilerinde aranan asistan oldun. Şimdi cerrahi ekibe katılıyorsun.",
  obj:[{k:"mod",mods:["endo"],n:20,t:"Endodontiden 20 doğru cevap"},{k:"tot",key:"research",n:1,t:"1 araştırma tamamla"}],
  exam:{mods:["endo"],n:6}},
 {rank:"Kıdemli asistan",t:"Cerrahi ve implant",ic:"🦴",
  intro:"Cerrahide steril alan bozulursa her şey baştan başlar. Beklenmedik durumlara da hazırlıklı ol; klinikte her gün bir sürpriz çıkar.",
  outro:"Soğukkanlılığın etkileyici! Protez laboratuvarı seni bekliyor.",
  obj:[{k:"mod",mods:["cer"],n:20,t:"Cerrahiden 20 doğru cevap"},{k:"tot",key:"event",n:1,t:"1 klinik olayını başarıyla çöz"}],
  exam:{mods:["cer"],n:6}},
 {rank:"Kıdemli asistan",t:"Protez ve ölçü",ic:"🧪",
  intro:"Ölçü ne kadar iyiyse protez o kadar iyi oturur. Bu arada kliniğin büyüdü; hastalarına iyi bakmaya devam et.",
  outro:"Artık bir klinik yönetecek bilgiye sahipsin. Son bölüme hazır mısın?",
  obj:[{k:"mod",mods:["tam","olcu"],n:20,t:"Protez ve ölçüden 20 doğru cevap"},{k:"tot",key:"patient",n:50,t:"50 hasta tedavi et"}],
  exam:{mods:["tam","olcu"],n:6}},
 {rank:"Klinik şefi",t:"Kendi kliniğin",ic:"🏥",
  intro:"Bugün senin günün. Kliniğini yönetmek, ekibini yetiştirmek ve hastalarına en iyi hizmeti vermek artık senin elinde. Bütün konulardan son bir sınav seni bekliyor.",
  outro:"Tebrikler, artık bir klinik sahibisin! Seninle gurur duyuyorum. Kapım her zaman açık.",
  obj:[{k:"mod",mods:null,n:30,t:"Karışık konulardan 30 doğru cevap"},{k:"tier",n:3,t:"Sezonda 3. kademeye ulaş"},{k:"tot",key:"patient",n:150,t:"Toplam 150 hasta tedavi et"}],
  exam:{mods:null,n:8}}];
function careerState(){ if(!S.career) S.career={ch:0,base:null,done:false}; const C=S.career; if(!C.base) C.base=careerSnap(); return C; }
function careerSnap(){ const b={mods:{},tot:{}}; Object.keys(S.stats||{}).forEach(m=>{ b.mods[m]=(S.stats[m]||{}).c||0; }); try{ Object.assign(b.tot,prog().tot); }catch(e){} return b; }
function careerRank(){ const C=careerState(); return C.done? "Klinik sahibi" : CAREER[C.ch].rank; }
function objVal(o){ const C=careerState(), B=C.base;
  if(o.k==="mod"){ const ms=o.mods||Object.keys(S.stats||{}); let v=0; ms.forEach(m=>{ v+=((S.stats[m]||{}).c||0)-(B.mods[m]||0); }); return Math.max(0,v); }
  if(o.k==="mini"){ const b=((S.clinic.mini||{}).best||{})[o.game]||0; return b>=o.pct? 1 : 0; }
  if(o.k==="tot"){ let t=0; try{ t=(prog().tot[o.key]||0)-(B.tot[o.key]||0); }catch(e){} return Math.max(0,t); }
  if(o.k==="tier"){ try{ return seasonTier(); }catch(e){ return 0; } }
  return 0; }
function objGoal(o){ return o.k==="mini"? 1 : o.n; }
function objDone(o){ return objVal(o)>=objGoal(o); }
function careerGo(o){
  if(o.k==="mod"){ SEL.clear(); (o.mods||MODS.map(m=>m.id)).forEach(m=>SEL.add(m)); S.sel=[...SEL]; save(); document.querySelectorAll(".mini-modal").forEach(m=>m.remove()); start("quiz"); return; }
  if(o.k==="mini"){ const g=(MINI_GAMES.find(x=>x.k===o.game)||{}).fn; if(g){ document.querySelectorAll(".mini-modal").forEach(m=>m.remove()); g(); } return; }
  const hint={hire:"Klinik ekranındaki 👥 Personel bölümünden personel alabilirsin.",research:"Klinikteki 📈 Gelişim bölümünün Araştırma kısmından bir araştırma tamamla.",event:"Klinik ekranı açıkken rastgele olaylar çıkar; olay kartındaki soruları çöz.",patient:"Kliniğin açıkken hastalar kendiliğinden tedavi olur."};
  toast(o.k==="tier"? "Sezon puanı topla: soru çöz, mini oyun oyna." : (hint[o.key]||"Klinikte devam et."));
}
function careerExam(redraw){
  const C=careerState(), CH=CAREER[C.ch]; const ms=CH.exam.mods||MODS.map(m=>m.id);
  const qs=shuffle(P.mcq.filter(q=>ms.includes(q.m))).slice(0,CH.exam.n); if(qs.length<CH.exam.n){ toast("Yeterli soru yok."); return; }
  let i=0, ok=0; const body=h("div",{class:"mini-body"});
  const show=()=>{ if(i>=qs.length){ const pass=ok/qs.length>=.7;
      if(pass){ const coins=200+C.ch*100, xp=150+C.ch*80; S.coins+=coins; S.xp+=xp; const was=CH;
        if(C.ch<CAREER.length-1){ C.ch++; C.base=careerSnap(); } else C.done=true;
        save(); pushBoard(); try{ confetti(70); sfx("up"); }catch(e){}
        body.replaceChildren(h("div",{class:"mini-res"}, h("div",{class:"mini-score good"},`${ok}/${qs.length}`),
          h("div",{class:"cr-bubble"}, h("span",{class:"cr-av"},MENTOR.ic), h("p",null,was.outro)),
          h("p",{class:"small"},`🎖 Yeni unvan: ${careerRank()} · 🪙 ${coins} · ⭐ ${xp} XP`))); }
      else { body.replaceChildren(h("div",{class:"mini-res"}, h("div",{class:"mini-score bad"},`${ok}/${qs.length}`),
          h("div",{class:"cr-bubble"}, h("span",{class:"cr-av"},MENTOR.ic), h("p",null,"Bu sefer olmadı ama sorun değil. Eksik konulara bir göz at, sonra tekrar dene; geçme notu %70.")))); try{ sfx("bad"); }catch(e){} }
      redraw&&redraw(); return; }
    const q=qs[i]; const opts=shuffle(q.o.map((t,j)=>({t,ok:j===0})));
    body.replaceChildren(h("p",{class:"mini-task"},`Bölüm sınavı ${i+1}/${qs.length} · ${q.q}`),
      h("div",{class:"ev-opts"}, opts.map(o=>h("button",{class:"mini-item",onclick:()=>{ if(o.ok) ok++; try{ rec(q,o.ok); sfx(o.ok?"ok":"bad"); }catch(e){} i++; show(); }},o.t)))); };
  miniBox(`${CH.ic} ${CH.t} · bölüm sınavı`,body); show();
}
function careerOpen(){
  const C=careerState(); const body=h("div",{class:"mini-body"});
  const fill=()=>{
    const map=h("div",{class:"cr-map"}, CAREER.map((c,k)=>h("span",{class:"cr-dot"+(k<C.ch||C.done?" done":k===C.ch?" cur":""),title:c.t},k<C.ch||C.done?"✔":c.ic)));
    if(C.done){ body.replaceChildren(map, h("div",{class:"cr-bubble"}, h("span",{class:"cr-av"},MENTOR.ic), h("p",null,CAREER[CAREER.length-1].outro)), h("p",{class:"small ok"},"🏆 Kariyer tamamlandı: Klinik sahibi")); return; }
    const CH=CAREER[C.ch]; const all=CH.obj.every(objDone);
    body.replaceChildren(map,
      h("p",{class:"small muted"},`Bölüm ${C.ch+1}/${CAREER.length} · Unvanın: ${CH.rank}`),
      h("div",{class:"cr-bubble"}, h("span",{class:"cr-av"},MENTOR.ic), h("div",null, h("b",null,MENTOR.ad), h("p",null,CH.intro))),
      h("div",{class:"cr-objs"}, CH.obj.map(o=>{ const v=Math.min(objGoal(o),objVal(o)), g=objGoal(o), d=v>=g;
        return h("div",{class:"cr-obj"+(d?" done":"")}, h("span",{class:"cr-ck"},d?"✔":"○"),
          h("div",{class:"cr-mid"}, h("b",null,o.t), o.k==="mini"? null : h("div",{class:"wq-bar"},h("i",{style:{width:Math.round(v/g*100)+"%"}})), o.k==="mini"? null : h("span",{class:"small muted"},`${v}/${g}`)),
          d? null : h("button",{class:"btn sm ghost",onclick:()=>careerGo(o)},"Git")); })),
      h("button",{class:"btn mini-go"+(all?"":" ghost"),disabled:!all,onclick:()=>careerExam(()=>{ try{ refreshCareerCards(); }catch(e){} })}, all? `📝 Bölüm sınavına gir (${CH.exam.n} soru, geçme %70)` : "📝 Sınav için görevleri tamamla"));
  };
  fill(); miniBox(`📖 Kariyerim`,body);
}
function careerCard(){
  const C=careerState();
  if(C.done) return h("section",{class:"panel cr-card"}, h("div",{class:"cr-top"}, h("span",{class:"cr-big"},"🏆"), h("div",null, h("b",null,"Klinik sahibi"), h("p",{class:"small muted"},"Kariyerini tamamladın!"))), h("button",{class:"btn sm ghost",onclick:careerOpen},"Hikâyeyi gör"));
  const CH=CAREER[C.ch]; const d=CH.obj.filter(objDone).length;
  return h("section",{class:"panel cr-card"},
    h("div",{class:"cr-top"}, h("span",{class:"cr-big"},CH.ic), h("div",null, h("b",null,`📖 Kariyerim · ${CH.rank}`), h("p",{class:"small muted"},`Bölüm ${C.ch+1}/${CAREER.length}: ${CH.t} · görevler ${d}/${CH.obj.length}`))),
    h("div",{class:"cr-bubble sm"}, h("span",{class:"cr-av"},MENTOR.ic), h("p",null,CH.intro.split(". ")[0]+".")),
    h("button",{class:"btn",onclick:careerOpen}, d===CH.obj.length? "📝 Bölüm sınavına hazırsın!" : "📖 Devam et"));
}
function refreshCareerCards(){ document.querySelectorAll(".cr-card").forEach(el=>el.replaceWith(careerCard())); }

/* ---------- 🏢 ŞUBELER VE PRESTİJ ---------- */
const DISTRICTS={
  merkez:{ic:"🏙",t:"Şehir merkezi",d:"Yoğun iş merkezleri; VIP hastalar daha sık gelir.",vip:10,kid:0,rush:0,flow:1},
  sahil:{ic:"🏖",t:"Sahil",d:"Turistler ve tatilciler; acil ve VIP hasta artar.",vip:6,kid:0,rush:4,flow:1.05},
  kampus:{ic:"🎓",t:"Kampüs",d:"Genç hastalar, yoğun ve hızlı akış.",vip:0,kid:0,rush:0,flow:1.25},
  mahalle:{ic:"🏡",t:"Mahalle",d:"Aileler; çocuk ve yaşlı hastalar çoğunlukta, sabırlılar.",vip:0,kid:14,rush:0,flow:1}
};
function prestigeState(){ if(!S.prestige) S.prestige={stars:0,count:0,history:[],district:"mahalle"}; return S.prestige; }
function prestigeIncomeMult(){ return 1+prestigeState().stars*.10; }
function prestigeSpeed(){ return 1+prestigeState().stars*.05; }
function prestigeDistrict(){ return DISTRICTS[prestigeState().district]||DISTRICTS.mahalle; }
function prestigeReady(){ const c=S.clinic; return Number(c.buildTier)>=CLINIC_BUILDS.length && Number(c.landTier)>=1 && (c.invested||0)>=30000; }
function prestigeGain(){ return Math.max(1,Math.floor(Math.sqrt((S.clinic.invested||0)/8000))); }
function prestigeDo(district){
  if(!prestigeReady()){ toast("Önce kliniğini tamamla."); return; }
  const P2=prestigeState(), gain=prestigeGain(), old=S.clinic;
  const nm=(DISTRICTS[P2.district]||DISTRICTS.mahalle);
  P2.history=[{at:Date.now(),district:P2.district,invested:old.invested||0,stars:gain,patients:((S.prog||{}).tot||{}).patient||0}].concat(P2.history||[]).slice(0,12);
  P2.stars+=gain; P2.count++; P2.district=district;
  // kalıcı olanlar
  const keep={res:old.res,rp:old.rp,mini:old.mini,theme:old.theme?{owned:old.theme.owned||{},cur:null}:undefined,decorInv:old.decorInv,ev:undefined};
  const fresh=freshClinic(); Object.keys(keep).forEach(k=>{ if(keep[k]!==undefined) fresh[k]=keep[k]; });
  S.clinic=fresh;
  const bonus=1500*P2.stars; S.coins+=bonus;
  try{ confetti(90); sfx("up"); }catch(e){}
  clinicActivity(`${nm.t} kliniğini devretti, ${gain} prestij yıldızı kazandı.`,"⭐"); save(); pushBoard();
  toast(`⭐ +${gain} prestij yıldızı! ${DISTRICTS[district].ic} ${DISTRICTS[district].t} semtinde yeni kliniğin seni bekliyor. Başlangıç: 🪙 ${fmt(bonus)}`);
}
function prestigeAsk(redraw){
  const gain=prestigeGain(); let pick=prestigeState().district==="mahalle"?"merkez":"mahalle";
  const body=h("div",{class:"mini-body"});
  const fill=()=>body.replaceChildren(
    h("p",null,`Kliniğini devredip ${gain} ⭐ prestij yıldızı kazanacaksın. Yeni bir semtte sıfırdan başlayacaksın.`),
    h("div",{class:"pr-keep"}, h("b",null,"Korunanlar: "), "araştırmalar, temalar, dekor envanteri, mini oyun dereceleri, unvanlar, XP ve jetonların."),
    h("div",{class:"pr-lose"}, h("b",null,"Sıfırlananlar: "), "arsa, bina, ekipman, personel, sorumlular, oda yükseltmeleri ve tesisler."),
    h("p",{class:"small muted"},"Yeni şubenin semtini seç:"),
    h("div",{class:"pr-dist"}, Object.entries(DISTRICTS).map(([k,D])=>h("button",{class:"pr-d"+(pick===k?" on":""),onclick:()=>{ pick=k; fill(); }}, h("span",{class:"th-ic"},D.ic), h("b",null,D.t), h("span",{class:"small muted"},D.d)))),
    h("button",{class:"btn mini-go",onclick:()=>{ document.querySelectorAll(".mini-modal").forEach(m=>m.remove()); prestigeDo(pick); redraw&&redraw(); }},`⭐ Devret ve ${DISTRICTS[pick].t} semtinde yeniden başla`));
  fill(); miniBox("⭐ Kliniği devret",body);
}
function prestigeSection(redraw){
  const P2=prestigeState(), ready=prestigeReady(), isBranch=typeof brCur==="function" && brCur()!=="ana", BCity=(typeof brCity==="function")?brCity():null, D=prestigeDistrict(), c=S.clinic;
  const need=[];
  if(Number(c.buildTier)<CLINIC_BUILDS.length) need.push(`inşaat ${c.buildTier||0}/${CLINIC_BUILDS.length}`);
  if(Number(c.landTier)<1) need.push("en az 2. arsa");
  if((c.invested||0)<30000) need.push(`yatırım ${fmt(c.invested||0)}/30.000`);
  return h("section",{class:"panel pr-sec"},
    h("div",{class:"pr-top"}, h("span",{class:"pr-star"},"⭐".repeat(Math.min(5,P2.stars))||"☆"),
      h("div",null, h("b",null, isBranch && BCity ? `${BCity.ic} ${BCity.t} şubesi` : `${D.ic} ${D.t} kliniği`), h("p",{class:"small muted"},`${P2.stars} prestij yıldızı · gelir ×${prestigeIncomeMult().toFixed(2)} · hasta hızı ×${prestigeSpeed().toFixed(2)}`))),
    h("p",{class:"small muted"}, isBranch && BCity ? BCity.d : D.d),
    isBranch? h("p",{class:"small muted"},"Prestij yıldızı bonusları bu şubede de geçerlidir. Klinik devretme işlemi Ana Şehir kliniğinden yapılır.")
      : ready? h("button",{class:"btn",onclick:()=>prestigeAsk(redraw)},`⭐ Kliniği devret (+${prestigeGain()} yıldız)`)
      : h("p",{class:"small"},`Devretmek için: ${need.join(" · ")}`),
    (P2.history||[]).length? h("details",{class:"ss-acc"}, h("summary",null,`🏢 Şube geçmişi (${P2.history.length})`),
      h("div",{class:"pr-hist"}, P2.history.map(x=>{ const DD=DISTRICTS[x.district]||DISTRICTS.mahalle; return h("div",{class:"pr-h"}, h("span",null,DD.ic), h("b",null,DD.t), h("span",{class:"small muted"},`yatırım 🪙 ${fmt(x.invested)} · +${x.stars} ⭐ · ${new Date(x.at).toLocaleDateString("tr-TR")}`)); }))) : null);
}

/* ---------- 🤝 SOSYAL: tebrik ve hediye ---------- */
const GIFT_COST=50, GIFT_GET=60, GIFT_SEND_DAY=3, GIFT_GET_DAY=300;
function socialState(){ if(!S.social) S.social={sent:[],claimed:{},day:"",sentToday:0,gotToday:0,claps:0,log:[]}; const so=S.social; const dk=localDayKey(); if(so.day!==dk){ so.day=dk; so.sentToday=0; so.gotToday=0; } return so; }
function socialOutbox(){ const so=socialState(), wk=Date.now()-7*86400000; so.sent=(so.sent||[]).filter(x=>x.at>wk).slice(-15); return so.sent; }
function socialSend(e,kind){
  const so=socialState(); if(DEMO){ if(kind!=="consult") toast("Demoda gönderim yapılmaz; gerçek hesapta çalışır."); return false; }
  if(!e||e.bot||e.me){ return false; }
  const today=localDayKey();
  if(kind==="clap" && so.sent.some(x=>x.to===e.id&&x.k==="clap"&&x.d===today)){ toast("Bugün bu arkadaşını zaten tebrik ettin."); return false; }
  if(kind==="consult" && so.sent.some(x=>x.to===e.id&&x.k==="consult"&&x.d===today)) return false;
  if(kind==="gift"){ if(so.sentToday>=GIFT_SEND_DAY){ toast(`Günde en fazla ${GIFT_SEND_DAY} hediye gönderebilirsin.`); return false; } if(S.coins<GIFT_COST){ toast("Yeterli jetonun yok."); return false; } S.coins-=GIFT_COST; so.sentToday++; }
  so.sent.push({id:Date.now().toString(36)+Math.floor(Math.random()*999),to:e.id,k:kind,n:kind==="gift"?GIFT_GET:kind==="consult"?25:0,at:Date.now(),d:today,from:String(S.nick||"").slice(0,24)});
  socialOutbox(); save(); pushBoard();
  if(kind!=="consult"){
    try{ fxText(kind==="gift"?"🎁 Gönderildi":"👏 Tebrik edildi","#1c7562"); sfx("ok"); }catch(e2){}
    toast(kind==="gift"? `🎁 ${e.nick} için hediye gönderildi (${GIFT_GET} 🪙).` : `👏 ${e.nick} tebrik edildi!`);
  }
  return true;
}
function socialScan(){
  if(DEMO||!NET.rows||!NET.uid) return; const so=socialState(); const wk=Date.now()-7*86400000; const got=[];
  NET.rows.forEach(r=>{ const sent=(r.snap&&r.snap.sent)||[]; sent.forEach(x=>{ if(!x||x.to!==NET.uid||so.claimed[x.id]||x.at<wk) return;
    so.claimed[x.id]=Date.now();
    if(x.k==="gift"||x.k==="consult"){ const room=Math.max(0,GIFT_GET_DAY-so.gotToday); const n=Math.min(room,Number(x.n)||0); if(n>0){ S.coins+=n; so.gotToday+=n; }
      got.push(x.k==="consult"? `🤝 ${x.from||r.nick} kliniğinde misafir konsültasyon çözdü (+${n} jeton)` : `🎁 ${x.from||r.nick} sana ${n} jeton gönderdi`); }
    else { so.claps++; got.push(`👏 ${x.from||r.nick} seni tebrik etti`); } }); });
  const cut=Date.now()-14*86400000; Object.keys(so.claimed).forEach(k=>{ if(so.claimed[k]<cut) delete so.claimed[k]; });
  if(got.length){ so.log=got.map(t=>({t,at:Date.now()})).concat(so.log||[]).slice(0,20); save(); got.slice(0,3).forEach((t,i)=>setTimeout(()=>toast(t),i*1600)); try{ liveCoins(); }catch(e){} }
}

/* ---------- 🎵 MÜZİK, ORTAM SESLERİ, JUICE ---------- */
let MUS_ON=(()=>{ try{ return localStorage.getItem("tepsi.music")==="1"; }catch(e){ return false; } })();
let MUS_VOL=(()=>{ try{ return +(localStorage.getItem("tepsi.musvol")||"0.5"); }catch(e){ return .5; } })();
const MUS={timer:null,master:null,step:0,mood:"day"};
function audioCtx(){ ACX=ACX||new (window.AudioContext||window.webkitAudioContext)(); if(ACX.state==="suspended"){ try{ ACX.resume(); }catch(e){} } return ACX; }
function musicStart(){
  if(!MUS_ON||MUS.timer) return; try{
  const A=audioCtx(); MUS.master=A.createGain(); MUS.master.gain.value=.0001; MUS.master.connect(A.destination);
  MUS.master.gain.exponentialRampToValueAtTime(Math.max(.0002,.09*MUS_VOL),A.currentTime+2);
  const filt=A.createBiquadFilter(); filt.type="lowpass"; filt.frequency.value=2200; filt.connect(MUS.master); MUS.filt=filt;
  // akor dizileri: gündüz majör, gece yumuşak
  const PROG={day:[[261.6,329.6,392],[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7]],
              night:[[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7],[164.8,207.7,246.9]]};
  const MEL={day:[523.3,587.3,659.3,784,659.3,587.3,523.3,440],night:[440,493.9,523.3,587.3,523.3,493.9,440,392]};
  const beat=.42;
  const pad=(f,t,dur)=>{ const o=A.createOscillator(), g=A.createGain(); o.type="triangle"; o.frequency.value=f; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.07,t+.4); g.gain.exponentialRampToValueAtTime(.0001,t+dur); o.connect(g); g.connect(filt); o.start(t); o.stop(t+dur+.05); };
  const pluck=(f,t)=>{ const o=A.createOscillator(), g=A.createGain(); o.type="sine"; o.frequency.value=f; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.05,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+.5); o.connect(g); g.connect(filt); o.start(t); o.stop(t+.55); };
  const bass=(f,t)=>{ const o=A.createOscillator(), g=A.createGain(); o.type="sine"; o.frequency.value=f/2; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.08,t+.03); g.gain.exponentialRampToValueAtTime(.0001,t+beat*1.8); o.connect(g); g.connect(filt); o.start(t); o.stop(t+beat*2); };
  let next=A.currentTime+.1;
  const sched=()=>{ if(!MUS_ON){ musicStop(); return; } const mood=(()=>{ try{ return todIsNight()?"night":"day"; }catch(e){ return "day"; } })();
    while(next<A.currentTime+1.2){ const bar=Math.floor(MUS.step/8)%4, s=MUS.step%8; const ch=PROG[mood][bar];
      if(s===0) ch.forEach(f=>pad(f,next,beat*8));
      if(s%2===0) bass(ch[0],next);
      if((s+bar)%3!==1) pluck(MEL[mood][(s+bar*2)%8]*(mood==="night"?.5:1),next);
      next+=beat; MUS.step++; } };
  sched(); MUS.timer=setInterval(sched,400);
  }catch(e){} }
function musicStop(){ clearInterval(MUS.timer); MUS.timer=null; try{ if(MUS.master){ const A=audioCtx(); MUS.master.gain.exponentialRampToValueAtTime(.0001,A.currentTime+.6); const m=MUS.master; setTimeout(()=>{ try{ m.disconnect(); }catch(e){} },800); MUS.master=null; } }catch(e){} }
function setMusic(on){ MUS_ON=on; try{ localStorage.setItem("tepsi.music",on?"1":"0"); }catch(e){} if(on) musicStart(); else musicStop(); toast(on?"🎵 Müzik açık":"🎵 Müzik kapalı"); }
// ilk dokunuşta müziği başlat (tarayıcılar sesi kullanıcı etkileşimi olmadan başlatmaz)
document.addEventListener("pointerdown",()=>{ if(MUS_ON && !MUS.timer) musicStart(); },{passive:true});
/* ortam sesleri: klinikte */
function amb(kind){ if(!SND_ON) return; try{ const A=audioCtx(), t=A.currentTime;
  const tone=(f,st,dur,type,vol)=>{ const o=A.createOscillator(), g=A.createGain(); o.type=type||"sine"; o.frequency.setValueAtTime(f,t+st); g.gain.setValueAtTime(.0001,t+st); g.gain.exponentialRampToValueAtTime(vol||.05,t+st+.01); g.gain.exponentialRampToValueAtTime(.0001,t+st+dur); o.connect(g); g.connect(A.destination); o.start(t+st); o.stop(t+st+dur+.02); return o; };
  if(kind==="door"){ tone(1318,0,.35,"sine",.035); tone(1046,.18,.5,"sine",.035); }
  else if(kind==="cash"){ tone(1568,0,.06,"square",.025); tone(2093,.05,.12,"square",.025); tone(2637,.1,.2,"sine",.02); }
  else if(kind==="drill"){ const o=tone(1900,0,.55,"sawtooth",.008); try{ o.frequency.linearRampToValueAtTime(2300,t+.5); }catch(e){} }
  else if(kind==="ring"){ tone(880,0,.12,"sine",.03); tone(1175,.08,.18,"sine",.03); }
  else if(kind==="call"){ tone(1318,0,.32,"sine",.026); tone(1046,.26,.5,"sine",.026); }
 }catch(e){} }
/* juice: jetonun cüzdana uçuşu */
function coinFly(fromX,fromY,n){
  const tgt=document.querySelector(".g-hud:not([hidden]) .g-coins")||document.querySelector(".ghead .wallet")||document.querySelector(".m-hud .m-chip"); if(!tgt) return;
  const r=tgt.getBoundingClientRect(); const tx=r.left+r.width*.25, ty=r.top+r.height/2;
  const k=Math.min(6,Math.max(1,Math.ceil(n/2)));
  for(let i=0;i<k;i++){ const c=document.createElement("div"); c.className="coin-fly"; c.textContent="🪙";
    c.style.left=fromX+"px"; c.style.top=fromY+"px"; document.body.append(c);
    const dx=tx-fromX, dy=ty-fromY, mid=-60-Math.random()*40;
    c.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:`translate(${dx*.5}px,${dy*.5+mid}px) scale(1.2)`,opacity:1,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.6)`,opacity:.2}],{duration:700+i*70,easing:"cubic-bezier(.3,.7,.4,1)",delay:i*60}).onfinish=()=>c.remove();
  }
  setTimeout(()=>{ tgt.classList.remove("bump"); void tgt.offsetWidth; tgt.classList.add("bump"); },650);
}
/* seviye atlama kutlaması */
let LV_LAST=null;
function levelWatch(){ try{ const L=levelOf(S.xp||0); if(LV_LAST!=null && L.i>LV_LAST){ levelParty(L.title); } LV_LAST=L.i; }catch(e){} }
function levelParty(title){
  const ov=h("div",{class:"lv-party",onclick:()=>ov.remove()},
    h("div",{class:"lv-box"}, h("div",{class:"lv-burst"},"🎉"), h("b",null,"Seviye atladın!"), h("p",null,title), h("span",{class:"small"},"Devam etmek için dokun")));
  document.body.append(ov); try{ confetti(90); sfx("up"); }catch(e){} setTimeout(()=>{ if(ov.isConnected) ov.remove(); },4200);
}
setInterval(levelWatch,1500);

/* ---------- 🎮 MOBİL OYUN ARAYÜZÜ: HUD, OYNA, ÖĞRETİCİ ---------- */
(function(){ try{ if(!document.querySelector("link[data-gfont]")){ const l=document.createElement("link"); l.rel="stylesheet"; l.dataset.gfont="1"; l.href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&display=swap"; document.head.append(l); } }catch(e){} })();
let ghudEl=null;
function gameHud(){
  if(!ghudEl){ ghudEl=h("div",{class:"g-hud",role:"region","aria-label":"Oyuncu durumu"}); document.body.append(ghudEl); }
  const show=IS_M() && !!CUR_TAB; ghudEl.hidden=!show; document.documentElement.classList.toggle("g-hud-on",show); if(!show) return;
  const L=levelOf(S.xp||0); const pct=L.to? Math.round(((S.xp||0)-L.from)/(L.to-L.from)*100) : 100;
  let streak=0; try{ streak=streakNow(); }catch(e){}
  const C=2*Math.PI*19;
  ghudEl.replaceChildren(
    h("button",{class:"g-av",onclick:()=>{ ISO_STATE.msheet=null; profileScreen(); },"aria-label":"Profil"},
      (()=>{ const s=document.createElementNS("http://www.w3.org/2000/svg","svg"); s.setAttribute("viewBox","0 0 44 44"); s.innerHTML=`<circle cx="22" cy="22" r="19" class="g-ring-bg"/><circle cx="22" cy="22" r="19" class="g-ring" style="stroke-dasharray:${C};stroke-dashoffset:${C*(1-pct/100)}"/>`; return s; })(),
      h("span",{class:"g-face"},S.avatar||"🦷"), h("span",{class:"g-lv"},String(L.i+1))),
    h("div",{class:"g-name"}, h("b",null,S.nick||"Oyuncu"), h("span",null,(S.title? "🎖 "+S.title : L.title))),
    h("span",{class:"g-pill g-streak"+(streak?" on":""),title:"Günlük seri"},"🔥", h("b",null,String(streak))),
    h("button",{class:"g-pill g-coins",onclick:()=>{ ISO_STATE.msheet=null; clinic(); },"aria-label":"Jeton · kliniğe git"},"🪙", h("b",null,fmt(S.coins||0))));
}
function playBig(){ return h("button",{class:"play-big",onclick:()=>start("quiz")}, h("span",{class:"pb-ic"},"▶"), h("span",{class:"pb-t"},"OYNA"), h("small",null,"Hızlı sınav · seçili konular")); }
/* ---------- ilk açılış öğreticisi ---------- */
const TUT_STEPS=[
  {sel:".g-coins",t:"🪙 Jetonların",d:"Soru çözdükçe jeton kazanırsın. Jetonla kliniğini kurar, ekipman ve dekor alırsın."},
  {sel:".play-big, .modes .mode",t:"▶ Oyna",d:"Buradan hızlı sınava başla. Doğru cevaplar jeton, XP ve araştırma puanı getirir."},
  {sel:".m-tab:nth-child(2)",t:"🏥 Kliniğin",d:"Kendi diş kliniğini burada kurarsın. Hastalar gelir, tedavi olur, sana ödeme yapar."},
  {sel:".cr-card",t:"📖 Kariyerin",d:"Defne Hoca seni öğrencilikten klinik sahipliğine taşıyacak. Görevleri tamamla, bölüm sınavlarını geç."}];
function tutorialRun(force){
  if((DEMO||S.firstShift)&&!force) return; if(S.tutDone&&!force) return; if(document.querySelector(".tut-ov")) return;
  try{ if(navigator.webdriver && localStorage.getItem("tepsi.tut")!=="1" && !force) return; }catch(e){}
  if(!force && (S.games||0)>3){ S.tutDone=true; save(); return; }
  let k=0; const ov=h("div",{class:"tut-ov"}); const hole=h("div",{class:"tut-hole"}); const tip=h("div",{class:"tut-tip"}); ov.append(hole,tip); document.body.append(ov);
  const end=(reward)=>{ ov.remove(); S.tutDone=true; if(reward){ S.coins+=300; try{ confetti(70); sfx("up"); }catch(e){} toast("🎁 Başlangıç paketi: +300 🪙"); try{ gameHud(); }catch(e){} } save(); };
  const show=()=>{ const s=TUT_STEPS[k]; const el=[...document.querySelectorAll(s.sel)].find(e=>{ const r=e.getBoundingClientRect(); return r.width>0&&r.height>0; });
    if(!el){ k++; if(k>=TUT_STEPS.length) end(true); else show(); return; }
    el.scrollIntoView({block:"center",behavior:"instant"});
    requestAnimationFrame(()=>{ const r=el.getBoundingClientRect(), pad=8;
      Object.assign(hole.style,{left:(r.left-pad)+"px",top:(r.top-pad)+"px",width:(r.width+pad*2)+"px",height:(r.height+pad*2)+"px"});
      const below=r.top<window.innerHeight*.55;
      tip.replaceChildren(h("div",{class:"tut-step"},`${k+1}/${TUT_STEPS.length}`), h("b",null,s.t), h("p",null,s.d),
        h("div",{class:"tut-row"}, h("button",{class:"btn ghost sm",onclick:()=>end(false)},"Geç"),
          h("button",{class:"btn sm",onclick:()=>{ k++; if(k>=TUT_STEPS.length) end(true); else show(); }}, k===TUT_STEPS.length-1? "🎁 Bitir ve ödülü al" : "İleri ›")));
      tip.style.top= below? (r.bottom+16)+"px" : "auto"; tip.style.bottom= below? "auto" : (window.innerHeight-r.top+16)+"px"; });
  };
  show();
}

/* ---------- settings ---------- */
function openSettings(){
  const inp = h("input",{type:"text",maxlength:"24",value:S.nick,placeholder:"ör. DavyeKralı",id:"nk",autocomplete:"off"});
  const chk = h("input",{type:"checkbox",id:"ob"}); chk.checked = S.onBoard!==false;
  const close = ()=>{ m.remove(); document.removeEventListener("keydown",esc); };
  const m = h("div",{class:"modal",role:"dialog","aria-modal":"true","aria-labelledby":"st",onclick:e=>{ if(e.target===m) close(); }},
    h("div",{class:"box"},
      h("h3",{id:"st"},"Oyuncu ayarları"),
      h("div",{class:"field"}, h("label",{for:"nk"},"Takma ad (sınıf tablosunda görünür)"), inp),
      h("label",{class:"check"}, chk, h("span",null,"Sınıf tablosunda görün")), cloudStatusRow(),
      h("div",{class:"row",style:{marginTop:"10px"}},
        h("button",{class:"btn soft sm",onclick:()=>{ close(); scoreCard(); }},"📋 Skor kartım"),
        h("button",{class:"btn soft sm",onclick:()=>{ close(); setView(IS_M()?"web":"mobile"); }}, IS_M()?"🖥 Web görünümü":"📱 Mobil görünüm"),
        h("button",{class:"btn soft sm",onclick:()=>{ close(); teacherPanel(); }},"👩‍🏫 Öğretmen paneli"),
        h("button",{class:"btn soft sm",onclick:()=>{ close(); setSound(!SND_ON); }}, SND_ON?"🔇 Sesi kapat":"🔊 Ses efektlerini aç"), h("button",{class:"btn soft sm",onclick:()=>{ close(); setMusic(!MUS_ON); }}, MUS_ON?"🎵 Müziği kapat":"🎵 Müziği aç"),
        DEMO? h("button",{class:"btn soft sm",onclick:exitDemo},"Demodan çık") : h("button",{class:"btn soft sm",onclick:()=>{ try{localStorage.setItem("tepsi.mode","demo");}catch(e){} location.reload(); }},"🧪 Demo modunu aç")),

      h("div",{class:"row",style:{justifyContent:"space-between",marginTop:"16px"}},
        h("button",{class:"btn ghost",onclick:()=>{ close(); ask("İlerleme sıfırlansın mı?","Puan, jeton, satın alınanlar, rozetler ve tekrar listen bu cihazdan silinir; sınıf tablosundaki satırın da kaldırılır. Takma adın kalır.","Sıfırla",()=>{ const keepNick=S.nick; S=freshProfile(); S.nick=keepNick; SEL=new Set(S.sel); save(); applyTheme(); removeFromBoard(); home(); }); }},"İlerlemeyi sıfırla"),
        h("button",{class:"btn",onclick:()=>{ const was=S.onBoard; const nn=inp.value.trim().slice(0,24);
          if(FB.want && accSaved() && nn && nn!==S.nick){ S.onBoard=chk.checked; save(); close(); renameAccount(nn); return; }
          if(!(FB.want && accSaved())) S.nick=nn; S.onBoard=chk.checked; save(); if(was && !S.onBoard) removeFromBoard(); else pushBoard(); close(); home(); }},"Kaydet"))));
  const esc = e=>{ if(e.key==="Escape") close(); };
  document.addEventListener("keydown",esc);
  document.body.append(m); inp.focus();
}

/* ---------- shop ---------- */
function shop(){ return clinic(); }

/* ---------- game shell ---------- */
function gameHead(title, g, onExit){
  const sc = h("span",null, fmt(g.score));
  const dl = h("span",{"aria-live":"polite"});
  const head = h("div",{class:"ghead"},
    h("button",{class:"btn ghost",onclick:()=>{ if(g.score>0 || g.log.length){ ask("Oyun bitsin mi?","Şimdiye kadarki puanın kaydedilir ve sonuçlara geçersin.","Bitir ve sonuçları gör",onExit); } else home(); }},"← Bitir"),
    h("span",{class:"t"}, title),
    h("div",{class:"score"}, sc, dl, h("small",null,"puan")));
  g.bump = (d)=>{ sc.textContent = fmt(g.score); if(d){ dl.replaceChildren(h("span",{class:"delta "+(d>0?"p":"n")}, (d>0?"+":"−")+Math.abs(Math.round(d)))); } };
  return head;
}
function probe(g, n){
  const rod = h("div",{class:"rod",style:{gridTemplateColumns:`repeat(${n},1fr)`}});
  const marks = new Set([1,2,3,5,7,8,9,10]);
  for(let i=1;i<=n;i++){ const r = g.results[i-1]; rod.append(h("span",{class:"seg"+(marks.has(i)?" mk":"")+(r===true?" ok":r===false?" no":(i<=g.i?" done":""))})); }
  return h("div",{class:"probe",role:"img","aria-label":`${n} sorudan ${g.i} tamamlandı`,title:"Williams sondası: 4 ve 6 mm işaretleri yoktur"}, rod, h("span",{class:"tip"}));
}
function useInv(k){ if((S.inv[k]||0)>0){ S.inv[k]--; save(); return true; } return false; }
function shieldSave(g){ if((S.inv.shield||0)>0 && g.streak>0){ S.inv.shield--; save(); toast("Seri kalkanı serini korudu 🛡️"); return true; } return false; }

function start(mode, opt){
  CUR_TAB=null;
  if(mode==="quiz") return askGame(opt&&opt.weak ? "weak" : "quiz");
  if(mode==="gorsel") return askGame("gorsel");
  if(mode==="exam") return askGame("exam");
  if(mode==="kim") return kim();
  if(mode==="dy") return dy();
  if(mode==="esle") return esle();
  if(mode==="sira") return sira();
}

/* ---------- 1. quiz / görsel / zayıf ---------- */
function imgQuestion(it, forced){ const q0=imgQuestion0(it,forced); q0.d=imgDiff(it,q0.kind); return q0; }
function imgQuestion0(it, forced){
  const stepPool = it.u ? [...new Set(P.img.filter(x=>x.m===it.m && x.u && x.u!==it.u).map(x=>x.u))] : [];
  const variants = stepPool.length>=3 ? ["name","name","use","pick","step","step"] : ["name","name","use","pick"];
  const v = (typeof forced==="string")? forced : variants[Math.floor(Math.random()*variants.length)];
  if(v==="step" && stepPool.length>=3){ const wrong=shuffle(stepPool).slice(0,3); const ctxq=(typeof IMG_STEP_Q!=="undefined" && IMG_STEP_Q[it.m]) || "tedavinin";
    return {id:it.id, m:it.m, kind:"step", q:`Bu alet ya da malzeme ${ctxq} hangi aşamasında kullanılır?`, img:it.src, o:[it.u, ...wrong], h:`Adı: ${it.a}`, e:`${it.a}: ${it.d} → ${it.u}`}; }
  const pool = P.img.filter(x=>x.id!==it.id && x.a!==it.a && x.d!==it.d);
  const same = shuffle(pool.filter(x=>x.m===it.m && x.g===it.g));
  const mod = shuffle(pool.filter(x=>x.m===it.m && x.g!==it.g));
  const rest = shuffle(pool.filter(x=>x.m!==it.m));
  const cand=[]; const seenA=new Set([it.a]), seenD=new Set([it.d]);
  for(const x of same.slice(0,2).concat(mod.filter(x=>imgCat(x)===imgCat(it)), same.slice(2), rest.filter(x=>imgCat(x)===imgCat(it)), mod, rest)){ if(cand.length>=3) break; if(!seenA.has(x.a) && !seenD.has(x.d)){ seenA.add(x.a); seenD.add(x.d); cand.push(x); } }
  if(v==="use") return {id:it.id, m:it.m, kind:"use", q:imgQText(it,"use"), img:it.src, o:[it.d, ...cand.map(x=>x.d)], h:`Adı “${it.a.split(" ")[0]}” ile başlıyor.`, e:`${it.a}: ${it.d}`};
  if(v==="pick"){ const oimg={}; oimg[it.a]=it.src; cand.forEach(x=>{ oimg[x.a]=x.src; }); return {id:it.id, m:it.m, kind:"pick", q:`Hangisi “${it.a}”?`, o:[it.a, ...cand.map(x=>x.a)], oimg, h:it.d, e:it.d}; }
  return {id:it.id, m:it.m, kind:"name", q:imgQText(it,"name"), img:it.src, o:[it.a, ...cand.map(x=>x.a)], h:it.d, e:it.d};
}
function askGame(kind){
  let qs;
  if(kind==="weak"){
    qs = shuffle(Object.keys(S.weak).map(id=>BYID[id]).filter(x=>x && (x.o || x.src))).slice(0,10).map(x=>x.src? imgQuestion(x) : x);
  } else if(kind==="gorsel"){
    qs = pickBalanced(selected(P.img).concat(selected(P.mcq).filter(x=>x.img)),10).map(x=>x.src?imgQuestion(x):x);
  } else qs = pickBalanced(selected(P.mcq), kind==="exam"?25:10);
  const mode = kind==="weak" ? "quiz" : kind;
  const title = kind==="weak" ? "Zayıf noktalarım" : MODES[kind].t;
  const g = {mode, weak:kind==="weak", qs, i:0, score:0, streak:0, maxStreak:0, correct:0, results:[], log:[]};
  const LIM = 25;
  function q(){
    const it = g.qs[g.i];
    const opts = shuffle(it.o.map((t,j)=>({t, ok:j===0})));
    let left = LIM, lim = LIM, done=false, hintUsed=false, halfUsed=false, timeUsed=false;
    const tbar = h("i",{style:{width:"100%"}}); const tw = h("div",{class:"timer",role:"timer","aria-label":"Kalan süre"}, tbar);
    const fbBox = h("div",{"aria-live":"polite"});
    const hintBox = h("div");
    const btns = opts.map((o,j)=>h("button",{class:"opt"+(it.oimg?" imgopt":""),onclick:()=>answer(j)}, h("span",{class:"k"}, "ABCD"[j]), it.oimg? h("span",{class:"oim"}, h("img",{src:it.oimg[o.t],alt:`Seçenek ${"ABCD"[j]}`}), h("span",{class:"cap"},o.t)) : h("span",null,o.t)));
    const hintBtn = h("button",{class:"joker"});
    const halfBtn = h("button",{class:"joker"});
    const timeBtn = h("button",{class:"joker"});
    function labelJokers(){
      hintBtn.textContent = S.inv.hint>0 ? `💡 İpucu (bedava ×${S.inv.hint})` : "İpucu (−25)";
      halfBtn.textContent = S.inv.half>0 ? `✂️ Yarı yarıya (bedava ×${S.inv.half})` : "Yarı yarıya (−40)";
      timeBtn.textContent = `⏱️ +10 sn (×${S.inv.time||0})`;
      timeBtn.hidden = !(S.inv.time>0) && !timeUsed;
      if(timeUsed) timeBtn.disabled=true;
    }
    hintBtn.onclick=()=>{ if(done||hintUsed) return; hintUsed=true; hintBtn.disabled=true; if(!useInv("hint")){ g.score-=25; g.bump(-25); } labelJokers(); hintBtn.disabled=true; hintBox.replaceChildren(h("div",{class:"hintbox"}, "İpucu: ", it.h)); };
    halfBtn.onclick=()=>{ if(done||halfUsed) return; halfUsed=true; if(!useInv("half")){ g.score-=40; g.bump(-40); } labelJokers(); halfBtn.disabled=true; let rm=0; shuffle(opts.map((o,j)=>j)).forEach(j=>{ if(rm<2 && !opts[j].ok){ btns[j].disabled=true; btns[j].classList.add("gone"); rm++; } }); };
    timeBtn.onclick=()=>{ if(done||timeUsed) return; if(useInv("time")){ timeUsed=true; left+=10; lim+=10; labelJokers(); toast("+10 saniye"); } };
    labelJokers();
    function answer(j){
      if(done) return; done=true;
      const ok = j>=0 && opts[j].ok;
      btns.forEach((b,k)=>{ b.disabled=true; if(opts[k].ok) b.classList.add("right"); else if(k===j) b.classList.add("wrong"); });
      hintBtn.disabled=true; halfBtn.disabled=true; timeBtn.disabled=true;
      let pts=0;
      if(ok){ g.streak++; g.maxStreak=Math.max(g.maxStreak,g.streak); g.correct++; if((it.d||2)===3) g.hardOK=(g.hardOK||0)+1; pts = DIFF_BASE[it.d||2] + Math.round(Math.min(left,LIM)*2) + Math.min(50,(g.streak-1)*10); g.score+=pts; g.bump(pts); }
      else { if(!shieldSave(g)) g.streak=0; g.bump(0); }
      g.results[g.i]=ok; rec(BYID[it.id]||it, ok); pr.replaceWith(pr = probe(g,g.qs.length));
      if(it.hideMod){ try{ mDotEl.replaceWith(modDot(it.m)); mNameEl.textContent=MOD[it.m].name; }catch(e){} }
      card.classList.add("answered"); g.log.push({q:it.q, img:it.img||(it.oimg&&it.oimg[it.o[0]]), your: j>=0?opts[j].t:"Süre doldu", right: it.o[0], ok, e:it.e, m:it.m});
      fbBox.replaceChildren(h("div",{class:"fb"+(ok?"":" no")}, h("b",null, ok? `Doğru! +${pts}` + ((it.d||2)===3?" (zor soru)":"") + (g.streak>1?` (seri ×${g.streak})`:"") : (j<0?"Süre doldu.":"Yanlış.")+` Doğrusu: ${it.o[0]}`), it.e),
        h("div",{class:"next"}, h("button",{class:"btn",id:"nx",onclick:nextQ}, g.i+1<g.qs.length?"Sonraki":"Sonuçları gör")));
      document.getElementById("nx").focus();
    }
    function nextQ(){ g.i++; if(g.i<g.qs.length) q(); else finish(g); }
    let pr = probe(g,g.qs.length);
    const mDotEl = it.hideMod ? h("span",{class:"dot",style:{background:"var(--steel-3)"}}) : modDot(it.m);
    const mNameEl = h("span",null, it.hideMod ? "Klinik dal sorusu" : MOD[it.m].name);
    const card = h("div",{class:"qcard"},
      h("div",{class:"qmeta"}, mDotEl, mNameEl, ` · ${g.i+1}/${g.qs.length}`, diffChip(it.d)),
      it.img ? h("div",{class:"qimg"}, h("img",{src:it.img, alt:"Tanınacak alet ya da malzeme fotoğrafı"})) : null,
      h("p",{class:"qtext"}, it.q),
      h("div",{class:"opts"+(it.oimg?" imgopts":"")}, btns),
      h("div",{class:"jokers"}, hintBtn, halfBtn, timeBtn),
      hintBox, fbBox);
    screen(h("div",{class:"wrap narrow"}, gameHead(title, g, ()=>finish(g)), pr, tw, card));
    every(250,()=>{ if(done) return; left=Math.max(0,left-.25); tbar.style.width=(100*left/lim)+"%"; tw.classList.toggle("low",left<6); if(left<=0) answer(-1); });
    onKey(e=>{ if(!done && /^[1-4]$/.test(e.key)){ const j=+e.key-1; if(btns[j] && !btns[j].disabled) answer(j); } });
  }
  if(!qs.length){ home(); return; }
  q();
}

/* ---------- 2. ben kimim ---------- */
function kim(){
  const cards = pickBalanced(selected(P.kim), 6);
  const g = {mode:"kim", cards, i:0, score:0, results:[], log:[], firstClue:0, streak:0, maxStreak:0};
  function c(){
    const it = g.cards[g.i];
    let shown=1, worth=100, wrong=0, done=false;
    const opts = shuffle([it.a, ...shuffle(it.d).slice(0,5)]);
    const clueList = h("ol",{class:"clues"});
    const worthEl = h("b",null,"100");
    const fbBox = h("div",{"aria-live":"polite"});
    const btns = opts.map(o=>{ const b=h("button",{class:"opt"}, h("span",null,o)); b.onclick=()=>guess(o,b); return b; });
    const more = h("button",{class:"joker",onclick:()=>{ if(done||shown>=it.c.length) return; shown++; if(!useInv("hint")) worth=Math.max(20,worth-20); drawClues(); }});
    function drawClues(){
      clueList.replaceChildren(...it.c.map((t,k)=> k<shown ? h("li",{class:"clue"}, h("span",{class:"n"},String(k+1)), h("span",null,t)) : h("li",{class:"clue locked"}, h("span",{class:"n"},String(k+1)), h("span",null,"Kilitli ipucu"))));
      worthEl.textContent = String(worth); more.disabled = done || shown>=it.c.length;
      more.textContent = S.inv.hint>0 ? `💡 Yeni ipucu (bedava ×${S.inv.hint})` : "Yeni ipucu aç (−20)";
    }
    function end(ok){
      done=true; btns.forEach(b=>{ b.disabled=true; if(b.textContent===it.a) b.classList.add("right"); }); more.disabled=true;
      const pts = ok? worth : 0;
      if(ok){ g.score+=pts; g.bump(pts); if(shown===1) g.firstClue++; g.streak++; g.maxStreak=Math.max(g.maxStreak,g.streak); } else { if(!shieldSave(g)) g.streak=0; g.bump(0); }
      g.results[g.i]=ok; rec(it, ok); kpr.replaceWith(kpr = probe({i:g.i+1, results:g.results}, g.cards.length));
      const im = IMG_BY_LABEL[it.a];
      g.log.push({q:`İpuçları: ${it.c.slice(0,shown).join(" / ")}`, img: im? im.src : null, your: ok?it.a:"—", right: it.a, ok, e: it.c.join(" "), m:it.m});
      shown = it.c.length; drawClues();
      fbBox.replaceChildren(h("div",{class:"fb"+(ok?"":" no")}, h("b",null, ok?`Bildin! +${pts}`:`Cevap: ${it.a}`),
          im? h("div",{class:"qimg small"}, h("img",{src:im.src, alt:it.a})) : null, im? im.d : "Tüm ipuçları açıldı; bir kez daha göz at."),
        h("div",{class:"next"}, h("button",{class:"btn",id:"nx",onclick:()=>{ g.i++; if(g.i<g.cards.length) c(); else finish(g); }}, g.i+1<g.cards.length?"Sonraki kart":"Sonuçları gör")));
      document.getElementById("nx").focus();
    }
    function guess(o,b){
      if(done) return;
      if(o===it.a) return end(true);
      b.disabled=true; b.classList.add("wrong"); wrong++; worth=Math.max(0,worth-25); worthEl.textContent=String(worth);
      if(wrong>=2 || worth<=0) end(false);
    }
    drawClues();
    let kpr = probe({i:g.i, results:g.results}, g.cards.length);
    const pass = h("button",{class:"joker",onclick:()=>{ if(!done) end(false); }},"Pas geç");
    screen(h("div",{class:"wrap narrow"}, gameHead("Ben kimim?", g, ()=>finish(g)), kpr,
      h("div",{class:"qcard"},
        h("div",{class:"qmeta"}, modDot(it.m), MOD[it.m].name, ` · Kart ${g.i+1}/${g.cards.length}`),
        h("p",{class:"qtext"},"Ben kimim?"),
        clueList,
        h("div",{class:"worth"}, "Bu kartın değeri:", worthEl, h("span",{class:"muted small"},"puan")),
        h("div",{class:"jokers"}, more, pass),
        h("div",{class:"grid2"}, btns),
        h("p",{class:"note"},"İki yanlış tahminde kart kapanır."),
        fbBox)));
  }
  if(!cards.length){ home(); return; }
  c();
}

/* ---------- 3. doğru / yanlış ---------- */
function dy(){
  const pool = shuffle(selected(P.tf));
  const g = {mode:"dy", score:0, i:0, n:0, correct:0, streak:0, maxStreak:0, results:[], log:[]};
  let LIM = 60, left = LIM, over=false, k=0;
  const tbar = h("i",{style:{width:"100%"}}); const tw = h("div",{class:"timer"}, tbar);
  const timeTxt = h("span",null,"60");
  const card = h("div",{class:"qcard"});
  const fl = h("div",{"aria-live":"polite",class:"note"});
  const timeBtn = h("button",{class:"joker",hidden:!(S.inv.time>0),onclick:()=>{ if(useInv("time")){ left+=10; LIM+=10; toast("+10 saniye"); timeBtn.textContent=`⏱️ +10 sn (×${S.inv.time})`; if(!(S.inv.time>0)) timeBtn.disabled=true; } }}, `⏱️ +10 sn (×${S.inv.time||0})`);
  function show(){
    if(k>=pool.length) k=0;
    const it = pool[k];
    card.replaceChildren(
      h("div",{class:"qmeta"}, modDot(it.m), MOD[it.m].name, ` · ${g.n+1}. ifade`, diffChip(it.d)),
      h("p",{class:"qtext"}, it.s),
      h("div",{class:"tfbig"}, h("button",{class:"tfbtn t",onclick:()=>ans(true)},"Doğru"), h("button",{class:"tfbtn f",onclick:()=>ans(false)},"Yanlış")),
      h("p",{class:"note"},"Klavye: ← doğru, → yanlış"));
  }
  function ans(v){
    if(over) return;
    const it = pool[k]; const ok = v===it.a; g.n++;
    let d;
    if(ok){ g.streak++; g.maxStreak=Math.max(g.maxStreak,g.streak); g.correct++; d = DIFF_TF[it.d||2] + Math.min(25, Math.max(0,g.streak-2)*5); }
    else { if(!shieldSave(g)) g.streak=0; d=-10; }
    g.score+=d; g.bump(d); rec(it, ok);
    g.log.push({q:it.s, your: v?"Doğru":"Yanlış", right: it.a?"Doğru":"Yanlış", ok, e:it.e, m:it.m});
    card.classList.remove("flash-ok","flash-no"); void card.offsetWidth; card.classList.add(ok?"flash-ok":"flash-no");
    fl.textContent = ok? (g.streak>2?`Seri ×${g.streak}`:"Doğru") : "Yanlış — açıklaması sonuçlarda.";
    k++; show();
  }
  screen(h("div",{class:"wrap narrow"}, gameHead("Doğru mu, yanlış mı?", g, ()=>{ over=true; finish(g); }),
    h("div",{class:"row",style:{justifyContent:"space-between",marginBottom:"6px"}}, h("span",{class:"muted small"},"Kalan süre"), h("span",{class:"row"}, timeBtn, h("b",null,timeTxt," sn"))), tw, card, fl));
  show();
  every(250,()=>{ if(over) return; left=Math.max(0,left-.25); tbar.style.width=Math.min(100,100*left/LIM)+"%"; timeTxt.textContent=String(Math.ceil(left)); tw.classList.toggle("low",left<10); if(left<=0){ over=true; finish(g); } });
  onKey(e=>{ if(e.key==="ArrowLeft"){ e.preventDefault(); ans(true);} else if(e.key==="ArrowRight"){ e.preventDefault(); ans(false);} });
}

/* ---------- 4. eşleştir ---------- */
function esle(){
  const sets = pickBalanced(selected(P.match), 2);
  const g = {mode:"esle", sets, i:0, score:0, results:[], log:[], perfect:0};
  function s(){
    const it = g.sets[g.i];
    const pairs = shuffle(it.p.map((p,j)=>({l:p[0], r:p[1], j}))).slice(0,6);
    const L = shuffle(pairs), R = shuffle(pairs);
    let selL=null, matched=0, mistakes=0; const t0=Date.now();
    const lBtns = L.map(p=>h("button",{class:"mi",onclick:()=>pickL(p)}, p.l));
    const rBtns = R.map(p=>h("button",{class:"mi",onclick:()=>pickR(p)}, p.r));
    const fbBox = h("div",{"aria-live":"polite"});
    function pickL(p){ selL=p; lBtns.forEach((b,k)=>b.classList.toggle("sel", L[k]===p)); }
    function pickR(p){
      if(!selL){ const b=rBtns[R.indexOf(p)]; b.classList.remove("err"); void b.offsetWidth; b.classList.add("err"); return; }
      const lb = lBtns[L.indexOf(selL)], rb = rBtns[R.indexOf(p)];
      if(p===selL){ lb.classList.remove("sel"); lb.classList.add("done"); rb.classList.add("done"); lb.disabled=rb.disabled=true; matched++; selL=null; if(matched===pairs.length) done(); }
      else { mistakes++; g.score-=10; g.bump(-10); [lb,rb].forEach(b=>{ b.classList.remove("err"); void b.offsetWidth; b.classList.add("err"); }); }
    }
    function done(){
      const sec = (Date.now()-t0)/1000; const bonus = Math.max(0, Math.round(50 - sec/2));
      const pts = 100 + bonus; g.score += pts; g.bump(pts);
      if(mistakes===0) g.perfect++;
      g.results[g.i] = mistakes===0; rec(it, mistakes<=1);
      g.log.push({q:it.t, your:`${mistakes} hata, ${Math.round(sec)} sn`, right: pairs.map(p=>`${p.l} → ${p.r}`).join(" · "), ok: mistakes===0, e:"", m:it.m});
      fbBox.replaceChildren(h("div",{class:"fb"+(mistakes?" no":"")}, h("b",null, `Set tamam: +${pts}`), mistakes? `${mistakes} hata (−${mistakes*10}). Hız bonusu +${bonus}.` : `Hatasız! Hız bonusu +${bonus}.`),
        h("div",{class:"next"}, h("button",{class:"btn",id:"nx",onclick:()=>{ g.i++; if(g.i<g.sets.length) s(); else finish(g); }}, g.i+1<g.sets.length?"Sonraki set":"Sonuçları gör")));
      document.getElementById("nx").focus();
    }
    screen(h("div",{class:"wrap narrow"}, gameHead("Eşleştir", g, ()=>finish(g)),
      h("div",{class:"qcard"},
        h("div",{class:"qmeta"}, modDot(it.m), MOD[it.m].name, ` · Set ${g.i+1}/${g.sets.length}`),
        h("p",{class:"qtext"}, it.t),
        h("p",{class:"note"},"Önce soldan bir kart, sonra sağdan eşini seç."),
        h("div",{class:"mgrid"}, h("div",{class:"mcol"}, lBtns), h("div",{class:"mcol"}, rBtns)),
        fbBox)));
  }
  if(!sets.length){ home(); return; }
  s();
}

/* ---------- 5. sırala ---------- */
function sira(){
  const sets = pickBalanced(selected(P.order), 3);
  const g = {mode:"sira", sets, i:0, score:0, results:[], log:[], perfect:0};
  function s(){
    const it = g.sets[g.i];
    const N = it.s.length;
    let pool = shuffle(it.s.map((t,j)=>({t,j})));
    if(pool.every((x,k)=>x.j===k)) pool.reverse();
    let placed = []; const locked = new Set(); let attempt=0; let finished=false;
    const zoneA = h("ol",{class:"olist"}), zoneB = h("ul",{class:"olist"});
    const check = h("button",{class:"btn",onclick:doCheck,disabled:true},"Kontrol et");
    const fbBox = h("div",{"aria-live":"polite"});
    function draw(){
      zoneA.replaceChildren(...Array.from({length:N},(_,k)=>{
        const x = placed[k];
        if(!x) return h("li",null, h("div",{class:"oitem slot"}, h("span",{class:"n"},String(k+1)), h("span",null,"…")));
        const isLocked = locked.has(k);
        return h("li",null, h("button",{class:"oitem"+(isLocked?" ok":""), disabled:isLocked||finished, onclick:()=>{ placed[k]=null; pool.push(x); draw(); }}, h("span",{class:"n"},String(k+1)), h("span",null,x.t)));
      }));
      zoneB.replaceChildren(...pool.map(x=>h("li",null, h("button",{class:"oitem",disabled:finished,onclick:()=>{ const k = placed.findIndex((y,ix)=>!y && ix<N); const slot = k===-1? placed.length : k; if(slot>=N) return; placed[slot]=x; pool=pool.filter(y=>y!==x); draw(); }}, h("span",{class:"n"},"+"), h("span",null,x.t)))));
      if(!pool.length && !finished) zoneB.append(h("li",{class:"note"},"Hepsi yerleşti; sıranı kontrol edebilirsin."));
      check.disabled = finished || placed.filter(Boolean).length<N;
    }
    function doCheck(){
      attempt++;
      let allOk=true;
      for(let k=0;k<N;k++){ if(placed[k] && placed[k].j===k) locked.add(k); else allOk=false; }
      if(allOk){
        const pts=[100,60,30][attempt-1]||0; g.score+=pts; g.bump(pts); if(attempt===1) g.perfect++;
        g.results[g.i]=attempt===1; rec(it, attempt<=2); finished=true; draw();
        g.log.push({q:it.t, your:`${attempt}. denemede`, right: it.s.join(" → "), ok: attempt===1, e:"", m:it.m});
        return end(`Doğru sıra! +${pts}`, true);
      }
      for(let k=0;k<N;k++){ if(!locked.has(k) && placed[k]){ pool.push(placed[k]); placed[k]=null; } }
      if(attempt>=3){
        placed = it.s.map((t,j)=>({t,j})); pool=[]; for(let k=0;k<N;k++) locked.add(k); finished=true; draw();
        g.results[g.i]=false; rec(it,false);
        g.log.push({q:it.t, your:"3 denemede bulunamadı", right: it.s.join(" → "), ok:false, e:"", m:it.m});
        return end("Doğru sıra gösterildi. Bu set 0 puan.", false);
      }
      draw();
      fbBox.replaceChildren(h("div",{class:"fb no"}, h("b",null,`${locked.size}/${N} adım yerinde.`), `Yeşiller kilitlendi; kalanları yeniden diz. Bu sette alabileceğin puan: ${[100,60,30][attempt]}.`));
    }
    function end(msg, ok){
      fbBox.replaceChildren(h("div",{class:"fb"+(ok?"":" no")}, h("b",null,msg), it.s.map((t,k)=>`${k+1}. ${t}`).join("  ·  ")),
        h("div",{class:"next"}, h("button",{class:"btn",id:"nx",onclick:()=>{ g.i++; if(g.i<g.sets.length) s(); else finish(g); }}, g.i+1<g.sets.length?"Sonraki set":"Sonuçları gör")));
      document.getElementById("nx").focus();
    }
    screen(h("div",{class:"wrap narrow"}, gameHead("Sırala", g, ()=>finish(g)),
      h("div",{class:"qcard"},
        h("div",{class:"qmeta"}, modDot(it.m), MOD[it.m].name, ` · Set ${g.i+1}/${g.sets.length}`),
        h("p",{class:"qtext"}, it.t),
        h("p",{class:"note"},"Adımlara sırayla dokun. Yanlış koyduğuna dokunursan geri alınır."),
        h("div",{class:"ozones"}, h("div",null, h("h4",null,"Senin sıran"), zoneA), h("div",null, h("h4",null,"Adımlar"), zoneB)),
        h("div",{class:"row",style:{marginTop:"16px",justifyContent:"flex-end"}}, check),
        fbBox)));
    draw();
  }
  if(!sets.length){ home(); return; }
  s();
}

/* ---------- atlas ---------- */
function atlas(){
  CUR_TAB=null;
  let hide=false, filter="all";
  const items = selected(P.img);
  const revealed = new Set();
  const grid = h("div",{class:"atlas"});
  const mods = MODS.filter(m=>items.some(x=>x.m===m.id));
  const hideBtn = h("button",{class:"btn soft",onclick:()=>{ hide=!hide; revealed.clear(); draw(); }});
  const chips = h("div",{class:"chips"});
  function draw(){
    hideBtn.textContent = hide? "İsimleri göster" : "İsimleri gizle (kendini dene)";
    chips.replaceChildren(h("button",{class:"chip"+(filter==="all"?" on":""),onclick:()=>{filter="all";draw();}},"Hepsi"),
      ...mods.map(m=>h("button",{class:"chip"+(filter===m.id?" on":""),onclick:()=>{filter=m.id;draw();}}, modDot(m.id), m.name)));
    const list = items.filter(x=>filter==="all"||x.m===filter);
    grid.replaceChildren(...list.map(x=>{
      const show = !hide || revealed.has(x.id);
      return h("button",{class:"acard",onclick:()=>{ if(hide){ revealed.has(x.id)?revealed.delete(x.id):revealed.add(x.id); draw(); } },"aria-label": show? x.a : "İsmi gizli; göstermek için dokun"},
        h("span",{class:"aimg"}, h("img",{src:x.src, alt: show? x.a : "Gizli alet", loading:"lazy"})),
        show ? h("span",{class:"acap"}, h("b",null,x.a), h("span",{class:"small muted"}, x.d)) : h("span",{class:"acap"}, h("b",null,"?"), h("span",{class:"small muted"},"Dokun, cevabı gör")));
    }));
  }
  draw();
  screen(h("div",{class:"wrap"},
    h("div",{class:"ghead"}, h("button",{class:"btn ghost",onclick:home},"← Ana sayfa"), h("span",{class:"t"},"Alet atlası"), h("span",{class:"muted small"}, `${items.length} fotoğraf`)),
    h("div",{class:"row",style:{justifyContent:"space-between",marginBottom:"12px"}}, chips, hideBtn),
    grid,
    h("div",{class:"row",style:{justifyContent:"center",marginTop:"22px"}}, h("button",{class:"btn",onclick:()=>start("gorsel")},"Hazırım: Bu alet ne? oyununu aç"))));
}

/* ---------- study cards ---------- */
function study(){
  CUR_TAB=null;
  const mc = selected(P.mcq).filter(x=>!x.derived||x.id.includes("-xk")).map(x=>({id:x.id, m:x.m, front:x.q, ans:x.o[0], e:x.e, img:x.img}));
  const tf = [];
  const deck = shuffle(mc.concat(tf));
  deck.sort((a,b)=>(S.weak[b.id]?1:0)-(S.weak[a.id]?1:0));
  let i=0, flipped=false, known=0, again=0, coinsGot=0;
  function draw(){
    if(i>=deck.length) return endStudy();
    const c = deck[i];
    const face = flipped
      ? h("div",null, h("div",{class:"side"},"Cevap"), h("div",{class:"ans"}, c.ans), h("p",null,c.e))
      : h("div",null, h("div",{class:"side"},"Soru · çevirmek için dokun ya da boşluk tuşuna bas"), c.img? h("div",{class:"qimg small"}, h("img",{src:c.img,alt:""})) : null, h("p",{class:"qtext"}, c.front));
    const card = h("button",{class:"qcard fcard",onclick:()=>{ flipped=!flipped; draw(); }}, h("div",{class:"qmeta"}, modDot(c.m), MOD[c.m].name, S.weak[c.id]?" · tekrar listende":""), face);
    screen(h("div",{class:"wrap narrow"},
      h("div",{class:"ghead"}, h("button",{class:"btn ghost",onclick:endStudy},"← Bitir"), h("span",{class:"t"},"Bilgi kartları"), h("div",{class:"score"}, `${i+1}/${deck.length}`, h("small",null,"kart"))),
      card,
      h("div",{class:"row",style:{marginTop:"16px",justifyContent:"space-between"}},
        h("button",{class:"btn soft",disabled:!flipped,onclick:()=>{ S.weak[c.id]=1; again++; step(); }},"Tekrar sor"),
        h("button",{class:"btn",disabled:!flipped,onclick:()=>{ delete S.weak[c.id]; known++; step(); }},"Bildim")),
      h("p",{class:"note"},"“Tekrar sor” dediklerin Zayıf noktalarım sınavına eklenir. Her 5 kartta 1 jeton.")));
    onKey(e=>{ if(e.key===" "){ e.preventDefault(); flipped=!flipped; draw(); } });
  }
  function step(){ resetDaily(); const st=(S.daily.studyCards||0)+1; S.daily.studyCards=st; S.cards++; if(st<=60){ S.xp+=2; if(st%5===0){ S.coins++; coinsGot++; } } else if(st===61) toast("Bugünkü kart ödülü sınırına ulaştın; çalışmaya devam edebilirsin, ödül yarın yenilenir."); save(); i++; flipped=false; draw(); }
  function endStudy(){
    const nb = checkBadges({});
    save(); pushBoard();
    screen(h("div",{class:"wrap narrow"}, h("div",{class:"qcard res"},
      h("p",{class:"muted"},"Çalışma bitti"),
      h("div",{class:"big"}, String(known+again)),
      h("p",{class:"sub"},"kart çevrildi"),
      h("div",{class:"stats"}, h("div",{class:"stat"}, h("b",null,String(known)), h("span",null,"bildim")), h("div",{class:"stat"}, h("b",null,String(again)), h("span",null,"tekrar listesine")), h("div",{class:"stat"}, h("b",null,"+"+coinsGot), h("span",null,"jeton"))),
      nb.length? h("div",{class:"newb"}, h("b",null,"Yeni rozet: "), nb.map(b=>b.t).join(", ")) : null,
      h("div",{class:"row",style:{justifyContent:"center",marginTop:"18px"}}, h("button",{class:"btn",onclick:home},"Ana sayfa")))));
  }
  draw();
}

/* ---------- finish & badges ---------- */
function checkBadges(g){
  const nb=[];
  const give = id=>{ if(!S.badges[id]){ S.badges[id]=Date.now(); nb.push(BADGES.find(b=>b.id===id)); } };
  if(S.games>=1) give("first");
  if(g.mode==="quiz" && !g.weak && g.qs && g.correct===g.qs.length && g.qs.length>=10) give("apex");
  if(g.mode==="gorsel" && g.qs && g.correct===g.qs.length && g.qs.length>=10) give("eye");
  if((g.maxStreak||0)>=8) give("streak");
  if(g.mode==="kim" && g.firstClue>=3) give("clue1");
  if(g.mode==="dy" && g.correct>=20) give("fast");
  if(g.mode==="sira" && g.sets && g.perfect===g.sets.length && g.i>=g.sets.length) give("proto");
  if(g.mode==="esle" && g.perfect>=1) give("fit");
  if(MODS.every(m=>S.stats[m.id] && S.stats[m.id].a>=5)) give("tray");
  if(S.cards>=50) give("cards");
  if((S.clinic.decor||[]).length>=10) give("decor10");
  if(Object.values(S.clinic.lv||{}).some(v=>v>=5)) give("lv5");
  if(typeof FAC!=="undefined" && FAC.every(F=>facLv(F.id)>0)) give("fac7");
  if((g.hardOK||0)>=5) give("hard5");
  if(g.mode==="exam" && g.qs && g.qs.length>=20 && g.correct>=Math.ceil(g.qs.length*0.8)) give("exam80");
  if(S.cases && S.cases.solved>=10) give("case10");
  if(S.cases && S.cases.solved>=1) give("er");
  if(clinicRep()>=90) give("star5");
  if(S.league && S.league.champ) give("champ");
  return nb;
}
function finish(g){
  CUR_TAB=null;
  cleanup();
  const score = Math.max(0, Math.round(g.score));
  const before = levelOf(S.xp);
  let coins = score>0 ? Math.max(1, Math.round(score/20)) : 0; const doubled = S.doubleNext && coins>0;
  if(doubled){ coins*=2; S.doubleNext=false; }
  S.xp += score; S.games++; S.coins += coins; resetDaily(); S.daily.gameCoins=(S.daily.gameCoins||0)+coins; leagueAdd(score/10);
  const after = levelOf(S.xp);
  const lvUp = after.i>before.i;
  const levelBonus = lvUp ? 25 + after.i*5 : 0;
  if(levelBonus) S.coins += levelBonus;
  addDailyProgress(g);
  resetDaily();
  S.daily.contestScore=(S.daily.contestScore||0)+Math.round(score*1.25); S.daily.contestGames=(S.daily.contestGames||0)+1;
  const contestBonus=score>0?Math.max(0,Math.min(40,Math.round(score/40),150-(S.daily.contestCoins||0))):0;
  if(contestBonus){S.coins+=contestBonus;S.daily.contestCoins=(S.daily.contestCoins||0)+contestBonus;}
  const bkey = g.weak ? null : g.mode;
  const isBest = bkey && score>0 && (S.bests[bkey]==null || score>S.bests[bkey]);
  if(bkey && (isBest || S.bests[bkey]==null)) S.bests[bkey]=Math.max(score, S.bests[bkey]||0);
  const nb = checkBadges(g);
  save(); pushBoard();
  if(lvUp || nb.length || (g.qs && g.correct===g.qs.length && g.qs.length>=10)) setTimeout(()=>confetti(),250);
  const okN = g.log.filter(x=>x.ok).length;
  const title = g.weak ? "Zayıf noktalarım" : MODES[g.mode].t;
  const review = h("ul",{class:"review"}, g.log.map(x=>h("li",{class:x.ok?"":"no"},
    x.img ? h("img",{class:"rimg",src:x.img,alt:""}) : null,
    h("div",null,
      h("div",{class:"q"}, x.q),
      x.ok ? h("div",null, "✓ ", x.your) : h("div",null, "Senin cevabın: ", x.your, h("br"), "Doğrusu: ", h("b",null,x.right)),
      x.e && !x.ok ? h("div",{class:"muted small",style:{marginTop:"4px"}}, x.e) : null,
      x.e==="" && x.ok ? h("div",{class:"muted small",style:{marginTop:"4px"}}, x.right) : null))));
  screen(h("div",{class:"wrap narrow"},
    h("div",{class:"qcard res"},
      h("p",{class:"muted"}, title),
      h("div",{class:"big"}, fmt(score)),
      h("p",{class:"sub"}, isBest? "Yeni rekorun!" : (bkey && S.bests[bkey]? `En iyi skorun: ${fmt(S.bests[bkey])}` : "puan")),
      h("div",{class:"stats"},
        h("div",{class:"stat"}, h("b",null, `${okN}/${g.log.length}`), h("span",null, g.mode==="esle"||g.mode==="sira"?"hatasız set":"doğru")),
        h("div",{class:"stat"}, h("b",null, "🪙 +"+fmt(coins+levelBonus+contestBonus)), h("span",null, "jeton" + (contestBonus ? " · günlük yarışma +" + fmt(contestBonus) : "") + (doubled ? " (çift!)" : lvUp ? " (+" + fmt(levelBonus) + " seviye ödülü)" : ""))),
        h("div",{class:"stat"}, h("b",null, after.title), h("span",null, lvUp?"yeni seviye!":"seviye"))),
      nb.length? h("div",{class:"newb"}, h("b",null, nb.length>1?"Yeni rozetler: ":"Yeni rozet: "), nb.map(b=>b.t).join(", ")) : null,
      h("div",{class:"row",style:{justifyContent:"center",marginTop:"18px"}},
        h("button",{class:"btn",onclick:()=>start(g.mode,{weak:g.weak})},"Tekrar oyna"),
        h("button",{class:"btn ghost",onclick:clinic},"🏥 Kliniğe git (🪙 "+fmt(S.coins)+")"),
        h("button",{class:"btn ghost",onclick:home},"Ana sayfa"))),
    g.log.length? h("section",{style:{marginTop:"26px"}}, h("h2",{class:"sect-t"},"Gözden geçir"), review) : null));
}

/* ==================== IDLE+ · Aşama 1-4 ====================
   1 Sen yokken (çevrimdışı kazanç + 3 soruyla 2 kat)
   2 7 günlük giriş takvimi
   3 Çalışma takviyesi (5 soru → 30 dk 2 kat klinik geliri)
   4 Alet kartı albümü (koleksiyon → kalıcı gelir bonusu)
   ============================================================ */
(function idCss(){
  const css=`
.id-hub{display:flex;flex-direction:column;gap:12px;border:2px solid color-mix(in srgb,var(--accent) 35%,var(--line))}
.id-hub-h{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.id-hub-h b{font-size:1.05rem}
.id-row{display:flex;align-items:center;gap:10px;background:var(--surface-2);border-radius:var(--r-m);padding:10px 12px;flex-wrap:wrap}
.id-row .id-ic{font-size:1.6rem;line-height:1}
.id-row .id-tx{flex:1;min-width:150px;display:flex;flex-direction:column;gap:2px}
.id-row .id-tx small{color:var(--ink-2)}
.id-row.on{background:color-mix(in srgb,#f1c40f 22%,var(--surface))}
.id-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;width:100%}
.id-day{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;border-radius:10px;background:var(--surface);border:1px solid var(--line);font-size:.72rem;color:var(--ink-2);text-align:center}
.id-day b{font-size:1.15rem}.id-day span{white-space:nowrap}@media (max-width:480px){.id-cal{gap:4px}.id-day{font-size:.6rem;padding:5px 1px}}
.id-day.done{background:var(--good-soft);border-color:var(--good);color:var(--good)}
.id-day.ready{border:2px solid var(--accent);background:var(--accent-soft);color:var(--ink);animation:idPulse 1.4s ease-in-out infinite}
.id-day.big b{font-size:1.4rem}
@keyframes idPulse{50%{transform:scale(1.06)}}
.id-fb{margin-top:10px;display:flex;flex-direction:column;gap:6px}
.id-ok{color:var(--good);font-weight:700}.id-no{color:var(--bad);font-weight:700}
.mini-item.id-right{background:var(--good-soft)!important;border-color:var(--good)!important}
.mini-item.id-wrong{background:var(--bad-soft)!important;border-color:var(--bad)!important}
.id-wb-big{font-size:2.4rem;font-weight:800;text-align:center;margin:6px 0;color:var(--warn)}
.id-warn{color:var(--warn);font-weight:600}
.id-tabs{display:flex;gap:6px;overflow-x:auto;padding:4px 0 10px;-webkit-overflow-scrolling:touch}
.id-tab{flex:none;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:6px 12px;font-size:.85rem;white-space:nowrap;cursor:pointer}
.id-tab.on{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.id-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px}
.id-card{position:relative;display:flex;flex-direction:column;align-items:stretch;gap:4px;padding:6px;border-radius:12px;border:2px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer;font:inherit;text-align:center}
.id-card img{display:block;width:100%;aspect-ratio:1;object-fit:contain;padding:3px;border-radius:8px;background:#fff}
.id-card .id-q{display:grid;place-items:center;width:100%;aspect-ratio:1;border-radius:8px;background:repeating-linear-gradient(45deg,var(--surface-2) 0 8px,var(--surface) 8px 16px);font-size:2rem;color:var(--ink-2)}
.id-card .id-nm{font-size:.74rem;line-height:1.2;min-height:2.4em;overflow:hidden}
.id-card.r2{border-color:#3498db}.id-card.r3{border-color:#9b59b6;box-shadow:0 0 0 2px color-mix(in srgb,#9b59b6 30%,transparent)}
.id-card.lock{opacity:.75}
.id-big img{width:100%;max-height:52vh;object-fit:contain;border-radius:12px;background:#fff}
.id-rar{display:inline-block;padding:2px 10px;border-radius:999px;font-size:.78rem;font-weight:700;background:var(--surface-2)}
.id-rar.r2{background:#d6eaf8;color:#1b4f72}.id-rar.r3{background:#e8daef;color:#5b2c6f}
.id-new{display:flex;gap:8px;overflow-x:auto;margin-top:8px;justify-content:center;flex-wrap:wrap}
.id-new img{display:block;width:64px;height:64px;object-fit:contain;padding:3px;border-radius:10px;border:2px solid var(--accent);background:#fff}
.id-newbox{margin-top:14px;padding:12px;border-radius:var(--r-m);background:var(--accent-soft)}
`;
  const st=document.createElement("style"); st.textContent=css; document.head.append(st);
})();
function idS(){ const I=S.idle||(S.idle={}); I.cards=I.cards||{}; I.login=I.login||{n:0,last:""}; I.boost=I.boost||{from:0,until:0}; return I; }
function idDayStr(off){ const d=new Date(Date.now()+(off||0)*86400000); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; }
function idDur(min){ min=Math.max(0,Math.round(min)); return min>=60? Math.floor(min/60)+" sa"+(min%60?" "+min%60+" dk":"") : min+" dk"; }
function idClock(ms){ const s=Math.max(0,Math.ceil(ms/1000)), hh=Math.floor(s/3600), mm=Math.floor(s%3600/60), ss=String(s%60).padStart(2,"0"); return hh? `${hh}:${String(mm).padStart(2,"0")}:${ss}` : `${mm}:${ss}`; }
function idBuzz(p){ try{ const ua=navigator.userActivation; if(navigator.vibrate && !reduceMotion() && (!ua || ua.hasBeenActive)) navigator.vibrate(p); }catch(e){} }
function idRefresh(){ try{ if(CUR_TAB==="home" || document.querySelector(".id-hub")) home(); }catch(e){} }

/* hızlı soru turu: açıklamalı geri bildirim (öğretici) */
function idQuiz(title,n,need,done){
  let pool=selected(P.mcq).filter(q=>!q.img); if(pool.length<n) pool=P.mcq.filter(q=>!q.img);
  const qs=shuffle(pool).slice(0,n); let i=0, ok=0, fin=false;
  const body=h("div",{class:"mini-body"});
  const m=miniBox(title,body,()=>{ if(!fin){ fin=true; try{ done(ok,qs.length,false); }catch(e){} } });
  const show=()=>{
    if(i>=qs.length){ fin=true; const msg=done(ok,qs.length,true)||""; const win=ok>=need; save();
      body.replaceChildren(h("div",{class:"mini-res"}, h("div",{class:"mini-score "+(win?"good":"bad")},`${ok}/${qs.length}`), h("p",null,msg), h("button",{class:"btn",onclick:()=>m.remove()},"Tamam"))); return; }
    const q=qs[i]; const opts=shuffle(q.o.map((t,j)=>({t,ok:j===0}))); const fb=h("div",{class:"id-fb"});
    const btns=opts.map(o=>h("button",{class:"mini-item",onclick:()=>{
      btns.forEach(b=>b.disabled=true); const right=opts.find(x=>x.ok);
      btns.forEach((b,k)=>{ if(opts[k].ok) b.classList.add("id-right"); else if(opts[k]===o) b.classList.add("id-wrong"); });
      if(o.ok) ok++; try{ rec(q,o.ok); }catch(e){} idBuzz(o.ok?15:[30,40,30]);
      fb.replaceChildren(h("p",{class:"small "+(o.ok?"id-ok":"id-no")}, o.ok?"✓ Doğru!":"✗ Doğrusu: "+right.t), q.e? h("p",{class:"small muted"},q.e):null,
        h("button",{class:"btn sm",onclick:()=>{ i++; show(); }}, i+1<qs.length?"Sonraki →":"Sonucu gör"));
    }},o.t));
    body.replaceChildren(h("p",{class:"mini-task"},`${i+1}/${qs.length} · ${q.q}`), h("div",{class:"ev-opts"},btns), fb);
  };
  show(); return m;
}

/* ---------- Aşama 4 · alet kartı albümü ---------- */
const ID_RAR=["","Yaygın","Nadir","Efsane"];
function idRar(it){ return Math.max(1,Math.min(3,imgDiff(it,"name"))); }
function idCardsOwned(){ const C=idS().cards; return P.img.filter(x=>C[x.id]).length; }
function idAlbumPct(){ return Math.min(25,Math.floor(idCardsOwned()/10)); }
function idAlbumMult(){ return 1+idAlbumPct()/100; }
let idNewCards=[];
function idUnlock(it){ const I=idS(); if(!it || I.cards[it.id]) return false; I.cards[it.id]=Date.now(); idNewCards.push(it); return true; }
function idGiftCards(n){
  let pool=selected(P.img).filter(x=>!idS().cards[x.id]); if(pool.length<n) pool=P.img.filter(x=>!idS().cards[x.id]);
  const got=shuffle(pool).slice(0,n); got.forEach(idUnlock); idNewCards=idNewCards.filter(x=>!got.includes(x));
  if(got.length) setTimeout(()=>idShowCards(got,"🎁 Hediye alet kartları"),350);
  return got.length? ` + ${got.length} kart` : "";
}
function idCardInfo(x){
  const r=idRar(x), M=MOD[x.m];
  miniBox("🃏 "+x.a, h("div",{class:"mini-body id-big"}, h("img",{src:x.src,alt:x.a}),
    h("p",null, h("span",{class:"id-rar r"+r},ID_RAR[r]), " ", h("span",{class:"small muted"}, M? M.name : "")),
    h("p",null, x.d), x.u? h("p",{class:"small muted"},"Kullanım aşaması: "+x.u) : null));
}
function idShowCards(list,title){
  const body=h("div",{class:"mini-body"}, h("p",{class:"small muted"},"Kartlara dokun, alete yakından bak ve ne işe yaradığını oku."),
    h("div",{class:"id-grid"}, list.map(x=>h("button",{class:"id-card r"+idRar(x),onclick:()=>idCardInfo(x)}, h("img",{src:x.src,alt:x.a}), h("span",{class:"id-nm"},x.a)))),
    h("button",{class:"btn",style:{marginTop:"12px"},onclick:()=>{ document.querySelectorAll(".mini-modal").forEach(e=>e.remove()); idAlbum(list[0]&&list[0].m); }},"🃏 Albümü aç"));
  miniBox(title,body);
}
function idAlbum(modId){
  const mods=MODS.filter(m=>P.img.some(x=>x.m===m.id));
  let cur=(modId && mods.some(m=>m.id===modId))? modId : (mods.find(m=>SEL.has(m.id))||mods[0]).id;
  const tabs=h("div",{class:"id-tabs"}), grid=h("div",{class:"id-grid"});
  function draw(){
    const C=idS().cards;
    tabs.replaceChildren(...mods.map(m=>{ const all=P.img.filter(x=>x.m===m.id), have=all.filter(x=>C[x.id]).length;
      return h("button",{class:"id-tab"+(m.id===cur?" on":""),onclick:()=>{ cur=m.id; draw(); }}, `${SHORT[m.id]||m.name} · ${have}/${all.length}`+(have===all.length?" ✅":"")); }));
    grid.replaceChildren(...P.img.filter(x=>x.m===cur).map(x=>{ const own=!!C[x.id], r=idRar(x);
      return h("button",{class:"id-card r"+r+(own?"":" lock"),onclick:()=> own? idCardInfo(x) : toast("🔒 Bu kartı “Bu alet ne?” oyununda bu aleti doğru tanıyarak açarsın.")},
        own? h("img",{src:x.src,alt:x.a,loading:"lazy"}) : h("span",{class:"id-q"},"?"), h("span",{class:"id-nm"}, own? x.a : ID_RAR[r]+" kart")); }));
    setTimeout(()=>{ const on=tabs.querySelector(".on"); if(on) tabs.scrollLeft=on.offsetLeft-tabs.clientWidth/2+on.clientWidth/2; },0);
  }
  draw();
  const tot=P.img.length, own=idCardsOwned(), pct=idAlbumPct();
  screen(h("div",{class:"wrap narrow m-page"},
    h("div",{class:"row",style:{justifyContent:"space-between",alignItems:"center",gap:"8px",flexWrap:"wrap"}}, h("h1",{class:"m-title"},"🃏 Alet kartı albümü"), h("button",{class:"btn ghost sm",onclick:home},"← Ana sayfa")),
    h("section",{class:"panel"},
      h("p",null, h("b",null,`${fmt(own)} / ${fmt(tot)} kart`), ` · klinik geliri bonusu +%${pct}`),
      h("div",{class:"quest-bar"}, h("i",{style:{width:(100*own/Math.max(1,tot))+"%"}})),
      h("p",{class:"small muted"},"Her 10 kart klinik gelirine kalıcı +%1 ekler (en fazla +%25). Kartları “Bu alet ne?” oyununda aleti doğru tanıyarak açarsın; nadir ve efsane kartlar zor aletlerdir."),
      h("button",{class:"btn",style:{marginTop:"8px"},onclick:()=>start("gorsel")},"📷 Kart avına çık")),
    tabs, grid));
}

/* ---------- Aşama 3 · çalışma takviyesi ---------- */
const ID_BOOST_MIN_0=30, ID_BOOST_MAX=3, ID_BOOST_CAP=150;
function idBoostLeft(){ const b=idS().boost; return b.until>Date.now()? b.until-Date.now() : 0; }
function idBoostUsed(){ resetDaily(); return S.daily.idBoost||0; }
function idBoostStart(){
  if(!clinicHasBuilding()){ toast("Önce kliniğini kur: bir arsa al ve ilk inşaatı bitir."); return; }
  if(idBoostUsed()>=ID_BOOST_MAX){ toast("Bugünkü takviye hakların bitti; yarın yine gel."); return; }
  idQuiz("⚡ Çalışma takviyesi · 5 soru",5,4,(ok,t,fin)=>{
    if(!fin) return;
    if(ok>=4){
      collectClinicIncome(); resetDaily(); S.daily.idBoost=(S.daily.idBoost||0)+1; S.daily.idCap=(S.daily.idCap||0)+ID_BOOST_CAP;
      const B=idS().boost, now=Date.now(); if(B.until>now){ B.until+=idBoostMin()*60000; } else { B.from=now; B.until=now+idBoostMin()*60000; }
      save(); try{ pushBoard(); }catch(e){} try{ confetti(60); sfx("up"); }catch(e){} idBuzz([20,30,20]); setTimeout(idRefresh,60);
      return `Takviye açıldı! ${idBoostMin()} dakika boyunca klinik geliri 2 kat, bugünkü tahsilat sınırı +${ID_BOOST_CAP} jeton.`;
    }
    setTimeout(idRefresh,60);
    return "Takviye için en az 4 doğru gerekiyordu. Açıklamaları oku ve tekrar dene; hakkın gitmedi.";
  });
}
/* gelir motoruna bağla: albüm bonusu kalıcı, takviye süresi kadar ek gelir */
const _idNet=clinicNetPerHour;
clinicNetPerHour=function(){ const v=_idNet(); return v>0? Math.floor(v*idAlbumMult()) : v; };
const _idCap=clinicDailyCap;
clinicDailyCap=function(){ return _idCap()+((S.daily&&S.daily.idCap)||0); };
clinicPending=function(now=Date.now()){
  const el=clinicElapsed(now), r=clinicNetPerHour(); let extra=0;
  const B=idS().boost;
  if(r>0 && B.until){ const s=Math.max(now-el*3600000,B.from||0), e=Math.min(now,B.until); if(e>s) extra=(e-s)/3600000; }
  return Math.min(clinicDailyLeft(), Math.floor(r*(el+extra)));
};

/* kartları cevaplara bağla */
const _idRec=rec;
rec=function(item,ok){ _idRec(item,ok); try{ if(ok && item){ const base=BYID[item.id]; if(base && base.src) idUnlock(base); } }catch(e){} };
const _idFinish=finish;
finish=function(g){
  const got=idNewCards.slice(); idNewCards=[];
  _idFinish(g);
  if(!got.length) return;
  try{ save(); const card=document.querySelector(".qcard.res"); if(!card) return;
    card.append(h("div",{class:"id-newbox"}, h("b",null,`🃏 ${got.length} yeni alet kartı açıldı!`),
      h("div",{class:"id-new"}, got.slice(0,8).map(x=>h("img",{src:x.src,alt:x.a,title:x.a}))),
      h("button",{class:"btn sm",style:{marginTop:"8px"},onclick:()=>idShowCards(got,"🃏 Yeni kartların")},"Kartlara bak")));
    idBuzz([15,40,15]);
  }catch(e){}
};

/* ---------- Aşama 2 · 7 günlük giriş takvimi ---------- */
const ID_LOGIN=[
  {ic:"🪙",t:"50",f:()=>{ S.coins+=50; return "50 jeton"; }},
  {ic:"💡",t:"2 ipucu",f:()=>{ S.inv.hint=(S.inv.hint||0)+2; return "2 bedava ipucu"; }},
  {ic:"🪙",t:"100",f:()=>{ S.coins+=100; return "100 jeton"; }},
  {ic:"🃏",t:"2 kart",f:()=>{ S.coins+=40; return "40 jeton"+idGiftCards(2); }},
  {ic:"💰",t:"150",f:()=>{ S.coins+=150; return "150 jeton"; }},
  {ic:"🛡️",t:"Kalkan",f:()=>{ S.inv.shield=(S.inv.shield||0)+1; S.inv.half=(S.inv.half||0)+1; return "seri kalkanı + yarı yarıya"; }},
  {ic:"🎁",t:"Büyük",f:()=>{ S.coins+=300; return "300 jeton"+idGiftCards(3); }}
];
function idLoginInfo(){
  const L=idS().login, today=idDayStr(0), y=idDayStr(-1);
  const claimed=L.last===today, cont=claimed||L.last===y;
  const done=claimed? L.n : (cont? L.n : 0);          // bu seriye kadar alınan gün sayısı
  const idx=claimed? (done-1)%7 : done%7;              // bugünün kutusu
  return {claimed, idx, streak:done};
}
function idLoginClaim(){
  const L=idS().login, inf=idLoginInfo(); if(inf.claimed) return;
  L.n=inf.streak+1; L.last=idDayStr(0); L.best=Math.max(L.best||0,L.n);
  const R=ID_LOGIN[(L.n-1)%7]; const what=R.f();
  save(); try{ pushBoard(); }catch(e){} try{ confetti(L.n%7===0?90:40); sfx("up"); }catch(e){} idBuzz(25);
  toast(`📅 ${L.n}. gün ödülü: ${what}`); idRefresh();
}
function idLoginRow(){
  const inf=idLoginInfo();
  const cal=h("div",{class:"id-cal"}, ID_LOGIN.map((R,k)=>{
    const st= inf.claimed? (k<=inf.idx?"done":"") : (k<inf.idx?"done":k===inf.idx?"ready":"");
    return h("div",{class:"id-day "+st+(k===6?" big":"")}, h("span",null,(k+1)+". gün"), h("b",null, st==="done"?"✅":R.ic), h("span",null,R.t));
  }));
  return h("div",{class:"id-row"+(inf.claimed?"":" on")},
    h("div",{class:"id-tx",style:{flexBasis:"100%"}}, h("b",null,"📅 Giriş takvimi"+(inf.streak?` · 🔥 ${inf.streak} gün üst üste`:"")),
      h("small",null, inf.claimed? "Bugünün ödülünü aldın. Yarın gel, seri devam etsin; 7. gün büyük ödül!" : "Her gün uğra, ödülünü al. Bir gün kaçırırsan takvim başa döner.")),
    cal, inf.claimed? null : h("button",{class:"btn",onclick:idLoginClaim},"🎁 Bugünün ödülünü al"));
}

/* ---------- Aşama 1 · Sen yokken (yalnızca özet + toplama; bonus yok) ---------- */
let idWelcomeDone=false;
function idWelcome(){
  if(idWelcomeDone) return; idWelcomeDone=true;
  try{ if(!clinicHasBuilding()) return; }catch(e){ return; }
  const el=clinicElapsed(), amt=clinicPending(); if(el<0.25 || amt<=0) return;
  const full=el>=idCapH()-0.01;
  let m=null;
  const take=()=>{ const n=collectClinicIncome(); save(); try{ pushBoard(); sfx("up"); }catch(e){} idBuzz(20); toast(`🪙 +${fmt(n)} jeton cüzdanına geçti.`); m&&m.remove(); idRefresh(); try{ clinicSoftRefresh(); }catch(e){} };
  const body=h("div",{class:"mini-body"},
    h("div",{class:"id-wb-big"},"🪙 "+fmt(amt)),
    h("p",{style:{textAlign:"center"}},`${idDur(el*60)} boyunca kliniğin senin yerine çalıştı.`),
    full? h("p",{class:"small id-warn",style:{textAlign:"center"}},`Kasa doldu! En fazla ${idCapH()} saatlik gelir birikir; daha sık uğra.`) : null,
    h("p",{class:"small muted",style:{textAlign:"center"}},"Geliri artırmak için soru çöz: klinik verimi ve günlük tahsilat sınırı çalıştıkça yükselir."),
    h("div",{class:"row",style:{gap:"8px",justifyContent:"center",flexWrap:"wrap",margin:"8px 0 16px"}},
      h("button",{class:"btn",onclick:take},"🪙 Kasayı topla")));
  m=miniBox("👋 Tekrar hoş geldin!",body);
}

/* ---------- ana sayfa merkezi ---------- */
function idHub(){
  const hasB=clinicHasBuilding(), I=idS();
  const kasaTxt=h("small"), kasaBtn=h("button",{class:"btn sm",onclick:()=>{ const n=collectClinicIncome(); if(!n) return; save(); try{ pushBoard(); sfx("up"); }catch(e){} idBuzz(20); toast(`🪙 +${fmt(n)} jeton`); idRefresh(); }},"Topla");
  const kasaRow=h("div",{class:"id-row"}, h("span",{class:"id-ic"},"🏥"), h("div",{class:"id-tx"}, h("b",null,"Klinik kasası"), kasaTxt), hasB? kasaBtn : h("button",{class:"btn sm ghost",onclick:clinic},"Kliniği kur"));
  const boostTxt=h("small"), boostBtn=h("button",{class:"btn sm",onclick:idBoostStart},"⚡ 5 soru çöz");
  const boostRow=h("div",{class:"id-row"}, h("span",{class:"id-ic"},"⚡"), h("div",{class:"id-tx"}, h("b",null,"Çalışma takviyesi"), boostTxt), boostBtn);
  const own=idCardsOwned(), tot=P.img.length;
  const albumRow=h("div",{class:"id-row"}, h("span",{class:"id-ic"},"🃏"), h("div",{class:"id-tx"}, h("b",null,`Alet kartı albümü · ${fmt(own)}/${fmt(tot)}`), h("small",null,`Kalıcı gelir bonusu +%${idAlbumPct()} · her 10 kart +%1`)), h("button",{class:"btn sm ghost",onclick:()=>idAlbum()},"Albüm"));
  let idMounted=false;
  const upd=()=>{
    if(document.body.contains(kasaTxt)) idMounted=true; else if(idMounted) return false;
    if(hasB){ const p=clinicPending(), el=clinicElapsed(); kasaTxt.textContent=`🪙 ${fmt(p)} birikti · ${fmt(clinicNetPerHour())}/sa${el>=idCapH()-0.01?" · kasa dolu!":""}${clinicDailyLeft()<=0?" · günlük sınır doldu":""}`; kasaBtn.disabled=p<=0; }
    else kasaTxt.textContent="Arsa al, inşaatı bitir; kliniğin sen yokken de kazansın.";
    const left=idBoostLeft(), used=idBoostUsed();
    boostRow.classList.toggle("on",left>0);
    if(left>0){ boostTxt.textContent=`Aktif! Klinik geliri 2 kat · kalan ${idClock(left)}`; boostBtn.textContent="⚡ Süre ekle"; }
    else { boostTxt.textContent= used>=ID_BOOST_MAX? "Bugünkü 3 hakkını kullandın. Yarın yine gel!" : `5 sorudan 4'ünü bil → ${idBoostMin()} dk 2 kat gelir (${ID_BOOST_MAX-used}/${ID_BOOST_MAX} hak)`; boostBtn.textContent="⚡ 5 soru çöz"; }
    boostBtn.disabled=used>=ID_BOOST_MAX || !hasB;
    return true;
  };
  upd(); let idTicks=0; const T=setInterval(()=>{ idTicks++; if(!upd() || (!idMounted && idTicks>5)) clearInterval(T); },1000); cleanups.push(()=>clearInterval(T));
  return h("section",{class:"panel id-hub"},
    h("div",{class:"id-hub-h"}, h("b",null,"⚡ Günlük kazanç merkezi"), h("span",{class:"small muted"},`🪙 ${fmt(S.coins)}`)),
    idLoginRow(), kasaRow, boostRow, albumRow);
}
const _idHome=home;
home=function(){
  _idHome.apply(this,arguments);
  try{
    if(CUR_TAB!=="home") return;
    const top=$app.querySelector("header.top"); const hub=idHub();
    if(top) top.after(hub); else $app.querySelector(".wrap") && $app.querySelector(".wrap").prepend(hub);
    setTimeout(idWelcome,700);
  }catch(e){ console.warn("idle hub",e); }
};
const _idProfile=profileScreen;
profileScreen=function(){
  _idProfile.apply(this,arguments);
  try{ const l=$app.querySelector(".m-plist"); if(l) l.prepend(h("button",{class:"m-row",onclick:()=>idAlbum()},`🃏 Alet kartı albümüm (${idCardsOwned()}/${P.img.length})`)); }catch(e){}
};
/* ==================== /IDLE+ ==================== */

/* ==================== IDLE+ · lig, ekonomi, görsel soru tipleri ==================== */

/* ---------- Ekonomi: günlük tahsilat sınırı klinikle büyür (3 saatlik net gelir kadar) ---------- */
const ID_CAP_HOURS=3;
const _idCap2=clinicDailyCap;
clinicDailyCap=function(){ let extra=0; try{ if(clinicHasBuilding()) extra=Math.floor(ID_CAP_HOURS*Math.max(0,clinicNetPerHour())); }catch(e){} return _idCap2()+extra; };

/* ---------- Lig: gerçek sınıf arkadaşları + eksik yerleri botlar doldurur ---------- */
const ID_LG_SIZE=10;
function idLgCache(){
  const L=S.league; if(!L) return; const wk=weekKey();
  const rows=(NET.rows||[]).filter(r=>r.week===wk && r.id!==NET.uid && (Number(r.weekPts)||0)>0);
  if(!rows.length) return;
  L.cls=L.cls||{}; const c=L.cls[wk]||(L.cls[wk]={});
  rows.forEach(r=>{ const p=Number(r.weekPts)||0; const o=c[r.id]; if(!o || p>=o.p) c[r.id]={n:String(r.nick||"Adsız").slice(0,24),av:String(r.avatar||"🦷").slice(0,8),p}; });
  Object.keys(L.cls).forEach(k=>{ if(k!==wk && k!==L.week) delete L.cls[k]; });
}
function idRealRivals(week){
  const map={}, L=S.league||{}, c=(L.cls&&L.cls[week])||{};
  Object.entries(c).forEach(([id,v])=>{ map[id]={id,real:true,nick:"🎓 "+v.n,av:v.av,pts:v.p}; });
  if(week===weekKey()) (NET.rows||[]).forEach(r=>{ const p=Number(r.weekPts)||0;
    if(r.week===week && r.id!==NET.uid && p>0) map[r.id]={id:r.id,real:true,nick:"🎓 "+String(r.nick||"Adsız").slice(0,24),av:String(r.avatar||"🦷").slice(0,8),pts:Math.max(p,(map[r.id]&&map[r.id].pts)||0)}; });
  return Object.values(map).sort((a,b)=>b.pts-a.pts).slice(0,29);
}
const _idBots=leagueBots;
leagueBots=function(week,tier){
  const real=idRealRivals(week), bots=_idBots(week,tier);
  return real.concat(bots.slice(0,Math.max(0,ID_LG_SIZE-1-real.length)));
};
const _idBotPts=botPts;
botPts=function(b){ return b && b.real? b.pts : _idBotPts(b); };
const _idBotSnap=botSnap;
botSnap=function(b){ if(b && b.real){ const r=(NET.rows||[]).find(x=>x.id===b.id); if(r && r.snap) return r.snap; } return _idBotSnap(b); };
leagueState=function(){
  const wk=weekKey(); if(!S.league) S.league={week:wk,pts:0,tier:0,hist:[]};
  const L=S.league;
  if(L.week!==wk){
    const finals=leagueBots(L.week,L.tier).map(b=>b.real?b.pts:b.target).concat([L.pts]).sort((a,b)=>b-a);
    const total=finals.length, place=finals.indexOf(L.pts)+1;
    const reward = L.pts>0 ? (place===1?300:place===2?200:place===3?150:50) : 0;
    const from=L.tier;
    if(L.pts>0 && place<=3 && L.tier<LEAGUES.length-1) L.tier++; else if(place>=Math.max(4,total-2) && L.tier>0) L.tier--;
    if(place===1 && L.pts>0) L.champ=(L.champ||0)+1;
    S.coins+=reward; L.lastResult={week:L.week,place,pts:L.pts,reward,from,to:L.tier,total}; L.hist=(L.hist||[]).concat([L.lastResult]).slice(-10);
    if(L.cls) delete L.cls[L.week];
    L.week=wk; L.pts=0; L.seenResult=false; save();
  }
  idLgCache();
  return L;
};
const _idRefreshBoard=refreshBoard;
refreshBoard=function(){ try{ if(S.league) idLgCache(); }catch(e){} const r=_idRefreshBoard.apply(this,arguments); try{ const t=document.querySelector(".compete-teaser"); if(t) t.replaceWith(renderCompeteTeaser()); }catch(e){} return r; };
/* lig kartında gerçek öğrencileri belirt */
const _idCompete=competeSection;
competeSection=function(redraw){
  const el=_idCompete(redraw);
  try{ const n=idRealRivals(weekKey()).length; const card=el.children[1];
    if(card){ const p=h("p",{class:"small id-lg-note"}, n? `🎓 işaretliler gerçek sınıf arkadaşların (${n} kişi). ${n<ID_LG_SIZE-1?"Boş yerleri bot klinikler dolduruyor.":""}` : "Bu hafta lig puanı olan sınıf arkadaşın henüz yok; şimdilik bot kliniklerle yarışıyorsun. Arkadaşların oynadıkça buraya gelirler.");
      const ol=card.querySelector("ol.league"); if(ol) ol.before(p); else card.append(p); } }catch(e){}
  return el;
};

/* ---------- Görsellerden yeni soru tipleri ---------- */
const ID_BR_SKIP=new Set(["steril","asistan","radyo","pato"]);
function idSecOf(m){ return SECTIONS.find(sc=>sc.mods.includes(m)); }
function idImgCands(it,n){
  const pool=P.img.filter(x=>x.id!==it.id && x.a!==it.a && x.d!==it.d && x.m!=="pato" && x.m!=="radyo");
  const same=shuffle(pool.filter(x=>x.m===it.m)), rest=shuffle(pool.filter(x=>x.m!==it.m));
  const out=[], seenA=new Set([it.a]), seenD=new Set([it.d]);
  for(const x of same.concat(rest)){ if(out.length>=n) break; if(!seenA.has(x.a) && !seenD.has(x.d)){ seenA.add(x.a); seenD.add(x.d); out.push(x); } }
  return out;
}
/* tanımdan aleti bul (görselli şıklar) */
function idRevQ(it){
  if(!it.d || it.d.length<20 || it.m==="pato" || it.m==="radyo") return null;
  const c=idImgCands(it,3); if(c.length<3) return null;
  const oimg={}; oimg[it.a]=it.src; c.forEach(x=>{ oimg[x.a]=x.src; });
  return {id:it.id, m:it.m, kind:"pick", q:`“${it.d}” Bu tanım hangisine aittir?`, o:[it.a, ...c.map(x=>x.a)], oimg, h:`Adı “${it.a.split(" ")[0]}” ile başlıyor.`, e:`${it.a}: ${it.d}`};
}
/* bu alet hangi klinik dalda kullanılır? (yalnızca tek dala ait aletler) */
function idBranchQ(it){
  if(ID_BR_SKIP.has(it.m) || EASY_G.has(it.g)) return null;
  const sec=idSecOf(it.m); if(!sec) return null;
  if(P.img.some(x=>x.a===it.a && idSecOf(x.m)!==sec)) return null;
  const others=shuffle(SECTIONS.filter(sc=>sc!==sec && !sc.mods.every(m=>ID_BR_SKIP.has(m)))).slice(0,3);
  if(others.length<3) return null;
  return {id:it.id, m:it.m, kind:"name", hideMod:true, q:"Bu alet ya da malzeme hangi klinik dalın tedavilerinde kullanılır?", img:it.src,
    o:[sec.name, ...others.map(sc=>sc.name)], h:`Adı: ${it.a}`, e:`${it.a} → ${sec.name}. ${it.d}`};
}
const _idIQ0=imgQuestion0;
imgQuestion0=function(it,forced){
  if(typeof forced!=="string"){
    const r=Math.random();
    if(r<0.15){ const q=idRevQ(it); if(q) return q; }
    else if(r<0.27){ const q=idBranchQ(it); if(q) return q; }
  }
  return _idIQ0(it,forced);
};
(function(){ const st=document.createElement("style"); st.textContent=".id-lg-note{margin:6px 0;padding:6px 10px;border-radius:10px;background:var(--accent-soft);color:var(--ink)}"; document.head.append(st); })();
/* ==================== /IDLE+ lig-ekonomi-soru ==================== */

/* ==================== IDLE+ · Aşama 9: görsel cila ====================
   cevap efektleri, seri yazısı, jeton sayacı + uçuş, yeni kart bildirimi,
   kart çevirme/nadirlik parıltısı, ekran geçişi, dolan çubuklar, kasa nabzı
   ====================================================================== */
(function idFxCss(){
  const css=`
@media (prefers-reduced-motion: no-preference){
  .id-enter{animation:idFadeIn .25s ease-out}
  @keyframes idFadeIn{from{opacity:0}to{opacity:1}}
  @keyframes idIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
  .quest-bar i,.xpbar i,.id-hub .quest-bar i{animation:idGrow .9s cubic-bezier(.2,.8,.2,1) both;transform-origin:left center}
  @keyframes idGrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  .id-card{animation:idFlip .55s cubic-bezier(.2,.8,.3,1.2) both;animation-delay:calc(var(--i,0)*70ms)}
  @keyframes idFlip{from{transform:perspective(600px) rotateY(90deg) scale(.85);opacity:0}to{transform:perspective(600px) rotateY(0deg) scale(1);opacity:1}}
  .id-card.r3:not(.lock)::after,.id-card.r2:not(.lock)::after{content:"";position:absolute;inset:0;border-radius:10px;pointer-events:none;
    background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.55) 45%,transparent 60%);background-size:250% 100%;animation:idShine 3.2s ease-in-out infinite}
  .id-card.r2:not(.lock)::after{animation-duration:5s;opacity:.6}
  @keyframes idShine{0%,55%{background-position:120% 0}100%{background-position:-120% 0}}
  .id-card.r3:not(.lock){animation:idFlip .55s cubic-bezier(.2,.8,.3,1.2) both,idGlow 2.4s ease-in-out infinite;animation-delay:calc(var(--i,0)*70ms),0s}
  @keyframes idGlow{50%{box-shadow:0 0 0 3px color-mix(in srgb,#9b59b6 35%,transparent),0 0 18px color-mix(in srgb,#9b59b6 45%,transparent)}}
  .id-pulse{animation:idPulse2 1.3s ease-in-out infinite}
  @keyframes idPulse2{0%,100%{box-shadow:0 0 0 0 color-mix(in srgb,var(--warn) 60%,transparent)}50%{box-shadow:0 0 0 8px transparent;transform:scale(1.05)}}
  .id-row.on{background:linear-gradient(100deg,color-mix(in srgb,#f1c40f 28%,var(--surface)),color-mix(in srgb,#ff9800 18%,var(--surface)),color-mix(in srgb,#f1c40f 28%,var(--surface)));background-size:200% 100%;animation:idSlide 3s linear infinite}
  @keyframes idSlide{to{background-position:-200% 0}}
  .id-badflash{animation:idBad .45s ease}
  @keyframes idBad{0%,100%{transform:none}20%{transform:translateX(-7px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(3px)}}
  .id-num-up{animation:idNum .6s ease}
  @keyframes idNum{30%{transform:scale(1.15);color:var(--good)}}
  .id-num-down{animation:idNumD .5s ease}
  @keyframes idNumD{30%{color:var(--bad)}}
}
.id-hub{background:linear-gradient(160deg,color-mix(in srgb,var(--accent) 10%,var(--surface)),var(--surface) 55%)}
.id-hub .id-ic{display:grid;place-items:center;width:44px;height:44px;border-radius:14px;background:var(--surface);box-shadow:0 2px 6px rgba(0,0,0,.08);font-size:1.4rem}
.id-spark{position:fixed;z-index:950;pointer-events:none;font-size:22px;margin:-11px 0 0 -11px}
.id-combo{position:fixed;left:50%;top:38%;z-index:960;pointer-events:none;transform:translate(-50%,-50%);font:700 2rem/1.1 Fredoka,var(--f-display);color:#fff;
  padding:10px 22px;border-radius:999px;background:linear-gradient(135deg,#ff9800,#e53935);box-shadow:0 10px 30px -8px rgba(229,57,53,.6);white-space:nowrap}
.id-combo.big{background:linear-gradient(135deg,#8e24aa,#e53935,#ff9800);font-size:2.3rem}
.id-cardpop{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 70px);z-index:955;transform:translateX(-50%);display:flex;align-items:center;gap:10px;
  background:var(--surface);color:var(--ink);border:2px solid var(--accent);border-radius:16px;padding:6px 14px 6px 6px;box-shadow:var(--shadow);pointer-events:none;max-width:92vw}
.id-cardpop img{width:46px;height:46px;object-fit:cover;border-radius:10px;background:#fff}
.id-cardpop.r3{border-color:#9b59b6}.id-cardpop.r2{border-color:#3498db}
.id-cardpop small{display:block;color:var(--ink-2);font-size:.75rem}
`;
  const st=document.createElement("style"); st.textContent=css; document.head.append(st);
})();

/* parıltı patlaması */
function idSparks(x,y,n,chars){
  if(reduceMotion()) return; n=n||10; chars=chars||["✨","⭐","💫","🦷"];
  for(let i=0;i<n;i++){ const s=document.createElement("div"); s.className="id-spark"; s.textContent=chars[i%chars.length];
    s.style.left=x+"px"; s.style.top=y+"px"; document.body.append(s);
    const a=Math.random()*Math.PI*2, r=40+Math.random()*60;
    s.animate([{transform:"translate(0,0) scale(.4)",opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r-20}px) scale(1.1)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*r*1.2}px,${Math.sin(a)*r+30}px) scale(.6)`,opacity:0}],
      {duration:700+Math.random()*300,easing:"cubic-bezier(.2,.7,.4,1)"}).onfinish=()=>s.remove(); }
}
function idCenter(el){ const r=el.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; }
function idComboPop(n){
  if(reduceMotion()) return;
  const el=h("div",{class:"id-combo"+(n>=7?" big":""),"aria-hidden":"true"}, n>=10? `🔥🔥 ${n} doğru! Durdurulamazsın!` : `🔥 ${n} doğru üst üste!`);
  document.body.append(el);
  el.animate([{transform:"translate(-50%,-50%) scale(.3) rotate(-8deg)",opacity:0},{transform:"translate(-50%,-50%) scale(1.15) rotate(2deg)",opacity:1,offset:.25},{transform:"translate(-50%,-50%) scale(1)",opacity:1,offset:.8},{transform:"translate(-50%,-90%) scale(.9)",opacity:0}],{duration:2000,easing:"ease-out"}).onfinish=()=>el.remove();
}
function idCardPop(it){
  if(!it) return;
  const r=idRar(it);
  const el=h("div",{class:"id-cardpop r"+r,role:"status"}, h("img",{src:it.src,alt:""}), h("div",null, h("b",null,"🃏 Yeni kart!"), h("small",null,`${ID_RAR[r]} · ${it.a}`)));
  document.querySelectorAll(".id-cardpop").forEach(e=>e.remove());
  document.body.append(el);
  if(reduceMotion()){ setTimeout(()=>el.remove(),1800); return; }
  el.animate([{transform:"translate(-50%,-30px) scale(.8)",opacity:0},{transform:"translate(-50%,0) scale(1.05)",opacity:1,offset:.15},{transform:"translate(-50%,0) scale(1)",opacity:1,offset:.85},{transform:"translate(-50%,-20px)",opacity:0}],{duration:2200,easing:"ease-out"}).onfinish=()=>el.remove();
}

/* cevap anı efektleri: rec() her cevapta çağrılır */
let idCombo=0;
const _idRecFx=rec;
rec=function(item,ok){
  const before=Object.keys(idS().cards).length;
  _idRecFx(item,ok);
  try{
    const inGame=!!document.querySelector(".qcard, .mini-modal, .case-modal");
    if(!inGame) return;
    idCombo = ok? idCombo+1 : 0;
    idBuzz(ok?18:[40,50,40]);
    setTimeout(()=>{
      if(ok){
        const right=[...document.querySelectorAll(".opt.right, .mini-item.id-right")].pop();
        if(right){ const c=idCenter(right); idSparks(c.x,c.y,idCombo>=3?14:9); }
        if([3,5,7,10,15,20].includes(idCombo)) idComboPop(idCombo);
      } else if(!reduceMotion()){
        const card=document.querySelector(".qcard") || document.querySelector(".mini-modal .mini-box") || document.querySelector(".case-box");
        if(card){ card.classList.remove("id-badflash"); void card.offsetWidth; card.classList.add("id-badflash"); }
      }
      if(Object.keys(idS().cards).length>before && idNewCards.length) idCardPop(idNewCards[idNewCards.length-1]);
    },30);
  }catch(e){}
};
/* oyun bitince seri sıfırlanır */
const _idFinishFx=finish;
finish=function(g){ idCombo=0; _idFinishFx(g);
  try{ if(!reduceMotion()) document.querySelectorAll(".id-newbox .id-new img").forEach((im,i)=>{ im.style.animation=`idFlip .55s cubic-bezier(.2,.8,.3,1.2) ${300+i*90}ms both`; }); }catch(e){} };

/* jeton sayacı: değişince sayarak ilerler, artışta jetonlar cüzdana uçar */
let idCoinsShown=null, idCoinAnim=null;
function idCoinTargets(){
  const out=[];
  const g=document.querySelector(".g-hud:not([hidden]) .g-coins b"); if(g) out.push(g);
  document.querySelectorAll(".coinbtn").forEach(b=>{ const tn=[...b.childNodes].find(n=>n.nodeType===3 && /\d/.test(n.textContent)); if(tn) out.push(tn); });
  return out;
}
function idCoinTick(){
  const now=Math.round(S.coins||0);
  if(idCoinsShown==null){ idCoinsShown=now; return; }
  if(now===idCoinsShown) return;
  const from=idCoinsShown, delta=now-from; idCoinsShown=now;
  const tg=idCoinTargets(); if(!tg.length) return;
  if(delta>0 && !reduceMotion()){
    const p=LASTPT && Date.now()-(idLastPtAt||0)<2500 ? LASTPT : {x:innerWidth/2,y:innerHeight*.6};
    idFly(p.x,p.y,Math.min(10,Math.ceil(Math.log10(delta+1)*2.5)));
  }
  if(reduceMotion() || Math.abs(delta)<2){ tg.forEach(t=>t.textContent=fmt(now)); return; }
  if(idCoinAnim) cancelAnimationFrame(idCoinAnim);
  const t0=performance.now(), dur=Math.min(1200,400+Math.log10(Math.abs(delta)+1)*220);
  tg.forEach(t=>{ const host=t.nodeType===3? t.parentElement : t; if(host){ host.classList.remove("id-num-up","id-num-down"); void host.offsetWidth; host.classList.add(delta>0?"id-num-up":"id-num-down"); } });
  const step=ts=>{ const k=Math.min(1,(ts-t0)/dur), e=1-Math.pow(1-k,3), v=Math.round(from+delta*e);
    idCoinTargets().forEach(t=>{ t.textContent=fmt(v); }); if(k<1) idCoinAnim=requestAnimationFrame(step); else idCoinAnim=null; };
  idCoinAnim=requestAnimationFrame(step);
}
let idLastPtAt=0; window.addEventListener("pointerdown",()=>{ idLastPtAt=Date.now(); },true);
setInterval(idCoinTick,300);

/* ekran geçişi: yalnızca gerçekten başka bir ekrana geçince */
let idLastScreen="";
const _idScreen=screen;
screen=function(...kids){
  _idScreen(...kids);
  try{ const first=kids[0]; const sig=(CUR_TAB||"")+"|"+(first&&first.className||"")+"|"+(first&&first.querySelector&&((first.querySelector("h1,.t,.m-title")||{}).textContent||"")).slice(0,30);
    const full=CUR_TAB==="clinic" || CUR_TAB==="city" || (first && first.classList && (first.classList.contains("clinic-shell") || first.querySelector && first.querySelector(".iso-wrap, .m-map, canvas")));
    if(sig!==idLastScreen && first && first.classList && !full && !reduceMotion()){ first.classList.add("id-enter"); first.addEventListener("animationend",e=>{ if(e.target===first) first.classList.remove("id-enter"); },{once:true}); }
    idLastScreen=sig; }catch(e){}
};

/* hub: kasa dolunca toplama butonu nabız atar; kartlar sırayla döner */
const _idHubFx=idHub;
idHub=function(){
  const el=_idHubFx();
  try{ const btn=[...el.querySelectorAll(".id-row .btn.sm")].find(b=>b.textContent==="Topla");
    if(btn){ const T=setInterval(()=>{ if(!btn.isConnected){ clearInterval(T); return; } let full=false; try{ full=clinicHasBuilding() && clinicElapsed()>=idCapH()-0.01 && clinicPending()>0; }catch(e){} btn.classList.toggle("id-pulse",full); },1000); cleanups.push(()=>clearInterval(T)); }
  }catch(e){}
  return el;
};
/* kartlar sırayla dönerek gelir */
(function(){ let css=""; for(let i=0;i<15;i++) css+=`.id-grid>.id-card:nth-child(${i+1}){--i:${i}}`; css+=".id-grid>.id-card:nth-child(n+16){--i:15}";
  const st=document.createElement("style"); st.textContent=css; document.head.append(st); })();
/* jetonların cüzdana uçuşu (masaüstü ve mobil) */
function idFly(x,y,k){
  const tgt=[document.querySelector(".g-hud:not([hidden]) .g-coins"),...document.querySelectorAll(".coinbtn"),document.querySelector(".m-hud .m-chip")].find(e=>e && e.getBoundingClientRect().width>0);
  if(!tgt) return; const r=tgt.getBoundingClientRect(), tx=r.left+Math.min(24,r.width*.3), ty=r.top+r.height/2;
  for(let i=0;i<k;i++){ const c=document.createElement("div"); c.className="coin-fly"; c.textContent="🪙"; c.style.left=x+"px"; c.style.top=y+"px"; document.body.append(c);
    const dx=tx-x, dy=ty-y, mid=-50-Math.random()*50, sx=(Math.random()-.5)*60;
    c.animate([{transform:"translate(0,0) scale(.6)",opacity:0},{transform:`translate(${sx}px,${mid*.4}px) scale(1.1)`,opacity:1,offset:.2},{transform:`translate(${dx*.5+sx}px,${dy*.5+mid}px) scale(1.15)`,opacity:1,offset:.55},{transform:`translate(${dx}px,${dy}px) scale(.5)`,opacity:.3}],{duration:750+i*60,easing:"cubic-bezier(.3,.7,.4,1)",delay:i*55}).onfinish=()=>c.remove(); }
  setTimeout(()=>{ tgt.classList.remove("bump"); void tgt.offsetWidth; tgt.classList.add("bump"); },700);
}
/* ==================== /IDLE+ görsel cila ==================== */

/* ==================== IDLE+ · Aşama 5: süreli sandıklar ====================
   Kaynak: %70+ doğrulukla biten oyun (en az 5 cevap). 4 yuva, aynı anda 1 sandık açılır.
   Bronz 15 dk · Gümüş 1 sa · Altın 3 sa. Her doğru cevap kalan sürenin %20'sini (toplam süre üzerinden) kısaltır.
   ========================================================================== */
const ID_CH=[
  {t:"Bronz sandık",c:"#c98a4b",d:"#7a4a1c",min:15, coins:[40,80],  cards:1},
  {t:"Gümüş sandık",c:"#c9d3da",d:"#5f6f7a",min:60, coins:[100,180],cards:2},
  {t:"Altın sandık",c:"#f6c945",d:"#a87608",min:180,coins:[250,400],cards:3}
];
const ID_CH_SLOTS=4, ID_CH_MODES=new Set(["quiz","gorsel","exam"]);
(function(){ const css=`
.id-chests{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:100%}
.id-ch{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px 6px;border-radius:14px;border:2px dashed var(--line);background:var(--surface);color:var(--ink);font:inherit;font-size:.72rem;text-align:center;cursor:pointer;min-height:104px;justify-content:center}
.id-ch.full{border-style:solid}
.id-ch svg{width:54px;height:48px;filter:drop-shadow(0 3px 3px rgba(0,0,0,.18))}
.id-ch b{font-size:.74rem;line-height:1.15}
.id-ch .id-ch-tm{font-variant-numeric:tabular-nums;color:var(--ink-2)}
.id-ch.ready{border-color:var(--good);background:var(--good-soft)}
.id-ch.run{border-color:var(--accent)}
.id-ch.t0.full{border-color:#c98a4b}.id-ch.t1.full{border-color:#8d9ba5}.id-ch.t2.full{border-color:#e0a800}
.id-ch .id-ch-sp{position:absolute;right:4px;top:4px;font-size:.9rem}
@media (prefers-reduced-motion: no-preference){
  .id-ch.ready svg{animation:idWob 1.2s ease-in-out infinite}
  @keyframes idWob{0%,100%{transform:rotate(0)}20%{transform:rotate(-7deg) scale(1.05)}40%{transform:rotate(6deg) scale(1.05)}60%{transform:rotate(-3deg)}}
  .id-ch-big.shake svg{animation:idShake .5s ease-in-out infinite}
  @keyframes idShake{0%,100%{transform:none}25%{transform:rotate(-6deg) translateY(-2px)}75%{transform:rotate(6deg) translateY(-2px)}}
  .id-ch-big.open svg{animation:idPop .5s cubic-bezier(.2,.8,.3,1.4)}
  @keyframes idPop{from{transform:scale(.6)}to{transform:none}}
  .id-loot>*{animation:idIn .4s ease-out both}
}
.id-ch-big{display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;margin:6px 0 4px;background:none;border:0;color:inherit;font:inherit}
.id-ch-big svg{width:150px;height:132px;filter:drop-shadow(0 8px 10px rgba(0,0,0,.25))}
.id-loot{display:flex;flex-direction:column;gap:8px;margin:6px 0 14px}
.id-loot .id-li{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:12px;background:var(--surface-2);font-weight:600}
.id-loot .id-li span{font-size:1.4rem}.id-loot .id-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.id-loot .id-card .id-nm{font-size:.68rem}
.id-chbox{margin-top:14px;padding:12px;border-radius:var(--r-m);background:color-mix(in srgb,#f1c40f 18%,var(--surface));display:flex;align-items:center;gap:12px;text-align:left}
.id-chbox svg{width:58px;height:52px;flex:none}
`; const st=document.createElement("style"); st.textContent=css; document.head.append(st); })();

function idChestSvg(t,open){
  const C=ID_CH[t]||ID_CH[0];
  const lid=`<path d="M6 27 Q6 9 32 9 Q58 9 58 27 Z" fill="${C.c}" stroke="${C.d}" stroke-width="2"/><rect x="13" y="10" width="5" height="17" fill="${C.d}" opacity=".55"/><rect x="46" y="10" width="5" height="17" fill="${C.d}" opacity=".55"/>`;
  const rays= open? `<g opacity=".9">${[...Array(9)].map((_,i)=>{ const a=(-160+i*17.5)*Math.PI/180; return `<line x1="32" y1="27" x2="${(32+30*Math.cos(a)).toFixed(1)}" y2="${(27+30*Math.sin(a)).toFixed(1)}" stroke="#ffe082" stroke-width="3" stroke-linecap="round"/>`; }).join("")}</g><ellipse cx="32" cy="28" rx="20" ry="5" fill="#fff6c4"/>` : "";
  const body=`<rect x="6" y="26" width="52" height="26" rx="4" fill="${C.c}" stroke="${C.d}" stroke-width="2"/><rect x="6" y="26" width="52" height="5" fill="${C.d}" opacity=".35"/><rect x="13" y="26" width="5" height="26" fill="${C.d}" opacity=".55"/><rect x="46" y="26" width="5" height="26" fill="${C.d}" opacity=".55"/>`;
  const lock= open? "" : `<rect x="27" y="22" width="10" height="12" rx="2" fill="#fff3c4" stroke="${C.d}" stroke-width="1.5"/><circle cx="32" cy="27" r="1.8" fill="${C.d}"/>`;
  const shine=`<path d="M10 30 h8" stroke="#fff" stroke-width="2" opacity=".5" stroke-linecap="round"/>`;
  const lidG= open? `<g transform="translate(0,-15)">${lid}</g>` : lid;
  const wrap=document.createElement("span"); wrap.innerHTML=`<svg viewBox="${open?"0 -10 64 66":"0 0 64 56"}" aria-hidden="true">${rays}${body}${shine}${lidG}${lock}</svg>`;
  return wrap.firstChild;
}
function idChests(){ const I=idS(); I.chests=Array.isArray(I.chests)? I.chests.filter(c=>c && ID_CH[c.t]) : []; return I.chests; }
function idChRunning(){ return idChests().find(c=>c.end); }
function idChState(c,now=Date.now()){ if(!c.end) return "wait"; return c.end<=now? "ready" : "run"; }
function idChAward(t){
  const L=idChests(); if(L.length>=ID_CH_SLOTS) return false;
  L.push({t,at:Date.now(),end:0,total:ID_CH[t].min*60000}); save(); return true;
}
function idChStart(c){ const r=idChRunning(); if(r){ toast(idChState(r)==="ready"? "🎉 Önce hazır sandığını aç, sonra yenisi başlasın." : "Aynı anda tek sandık açılabilir. Açılan sandığı soru çözerek hızlandırabilirsin."); return; } c.end=Date.now()+c.total; save(); idBuzz(15); }
function idChSpeed(c,after){
  idQuiz("⚡ Sandığı hızlandır · 3 soru",3,0,(ok,t,fin)=>{
    if(!fin){ after&&after(); return ""; }
    const cut=Math.round(c.total*0.2*ok); c.end=Math.max(Date.now(),c.end-cut); save(); after&&setTimeout(after,60);
    if(!ok) return "Bu sefer süre kısalmadı. Açıklamaları oku, tekrar dene!";
    return c.end<=Date.now()? `${ok} doğru! Sandık hazır, hemen aç! 🎉` : `${ok} doğru! Süre ${idDur(cut/60000)} kısaldı. Kalan: ${idDur((c.end-Date.now())/60000)}.`;
  });
}
function idChCards(n,wantRare){
  let pool=selected(P.img).filter(x=>!idS().cards[x.id]); if(pool.length<n) pool=P.img.filter(x=>!idS().cards[x.id]);
  pool=shuffle(pool); const got=[];
  if(wantRare){ const r=pool.find(x=>idRar(x)>=2); if(r) got.push(r); }
  for(const x of pool){ if(got.length>=n) break; if(!got.includes(x)) got.push(x); }
  got.forEach(idUnlock); idNewCards=idNewCards.filter(x=>!got.includes(x));
  return got;
}
function idChLoot(t){
  const C=ID_CH[t], loot=[];
  const coins=C.coins[0]+Math.floor(Math.random()*(C.coins[1]-C.coins[0]+1)); S.coins+=coins; loot.push({ic:"🪙",tx:`${fmt(coins)} jeton`});
  const PW={hint:["💡","Bedava ipucu"],half:["✂️","Yarı yarıya"],time:["⏱️","+10 saniye"],shield:["🛡️","Seri kalkanı"]};
  const give=k=>{ S.inv[k]=(S.inv[k]||0)+1; loot.push({ic:PW[k][0],tx:PW[k][1]}); };
  if(t===0){ if(Math.random()<.5) give(Math.random()<.5?"hint":"time"); }
  else if(t===1){ give(["hint","half","shield"][Math.floor(Math.random()*3)]); }
  else { give("shield"); give(["hint","half","time"][Math.floor(Math.random()*3)]); }
  if(t===2 && Math.random()<.4){ try{ const pool=Object.keys(DECOR).filter(k=>DECOR[k].rk<=clinicRank().i); const k=pool[Math.floor(Math.random()*pool.length)];
    if(k){ S.clinic.decorInv=S.clinic.decorInv||{}; S.clinic.decorInv[k]=(S.clinic.decorInv[k]||0)+1; loot.push({ic:"🎁",tx:"Dekor: "+DECOR[k].t}); } }catch(e){} }
  const cards=idChCards(C.cards,t===2);
  return {loot,cards};
}
function idChOpen(c,after){
  const L=idChests(), i=L.indexOf(c); if(i<0 || idChState(c)!=="ready") return;
  L.splice(i,1); const R=idChLoot(c.t); save(); try{ pushBoard(); }catch(e){}
  const big=h("button",{class:"id-ch-big shake","aria-label":"Sandığı aç"}, idChestSvg(c.t,false), h("b",null,"Dokun ve aç!"));
  const lootBox=h("div",{class:"id-loot"});
  const body=h("div",{class:"mini-body",style:{alignItems:"center",textAlign:"center"}}, big, lootBox);
  let opened=false;
  const reveal=()=>{
    if(opened) return; opened=true;
    big.classList.remove("shake"); big.classList.add("open"); big.replaceChildren(idChestSvg(c.t,true), h("b",null,ID_CH[c.t].t+" açıldı!"));
    try{ const p=idCenter(big); idSparks(p.x,p.y-20,18,["✨","⭐","🪙","💫"]); confetti(c.t===2?90:50); sfx("up"); }catch(e){} idBuzz([20,40,30]);
    const items=R.loot.map((x,k)=>h("div",{class:"id-li",style:{animationDelay:(k*160)+"ms"}}, h("span",null,x.ic), x.tx));
    const cg=R.cards.length? h("div",{style:{animationDelay:(R.loot.length*160)+"ms"}}, h("p",{class:"small muted",style:{margin:"4px 0"}},"Yeni alet kartları · dokun, ne işe yaradığını oku:"),
      h("div",{class:"id-grid"}, R.cards.map(x=>h("button",{class:"id-card r"+idRar(x),onclick:()=>idCardInfo(x)}, h("img",{src:x.src,alt:x.a}), h("span",{class:"id-nm"},x.a))))) : h("p",{class:"small muted"},"Bu konulardaki tüm kartları zaten toplamışsın!");
    lootBox.replaceChildren(...items, cg, h("button",{class:"btn",style:{animationDelay:((R.loot.length+1)*160)+"ms"},onclick:()=>{ m.remove(); after&&after(); }},"Harika!"));
  };
  big.onclick=reveal;
  const m=miniBox("🎁 "+ID_CH[c.t].t,body,()=>{ if(!opened) reveal(); after&&after(); });
}
/* hub satırı */
function idChestRow(){
  const grid=h("div",{class:"id-chests"}), note=h("small");
  const rerender=()=>{ if(CUR_TAB==="home") idRefresh(); else draw(); };
  const draw=()=>{
    const L=idChests(), now=Date.now(), run=idChRunning();
    note.textContent = L.length? (run? (idChState(run,now)==="ready"? "🎉 Sandığın hazır! Dokun ve aç." : "Bir sandık açılıyor. Soru çözerek hızlandırabilirsin.") : "Bir sandığa dokun, açılmaya başlasın.") : "Bir oyunu %70 ve üzeri doğruyla bitir, sandık kazan!";
    const slots=[];
    for(let k=0;k<ID_CH_SLOTS;k++){
      const c=L[k];
      if(!c){ slots.push(h("div",{class:"id-ch"}, h("span",{style:{fontSize:"1.6rem",opacity:.35}},"🎁"), h("span",{class:"id-ch-tm"},"Boş yuva"))); continue; }
      const st=idChState(c,now), C=ID_CH[c.t];
      const tm=h("span",{class:"id-ch-tm","data-end":c.end||""}, st==="run"? idClock(c.end-now) : st==="ready"? "Hazır!" : idDur(C.min));
      const lbl= st==="ready"? "🎉 Aç!" : st==="run"? "⚡ Hızlandır" : (run? "Sırada" : "▶ Başlat");
      slots.push(h("button",{class:`id-ch full t${c.t} ${st}`,onclick:()=>{
          if(st==="ready") idChOpen(c,rerender);
          else if(st==="run") idChSpeed(c,rerender);
          else { idChStart(c); draw(); }
        }}, idChestSvg(c.t,false), h("b",null,C.t.replace(" sandık","")), tm, h("span",{class:"id-ch-tm",style:{fontWeight:700,color:"var(--accent)"}},lbl)));
    }
    grid.replaceChildren(...slots);
  };
  draw();
  let lastReady=idChests().filter(c=>idChState(c)==="ready").length, seen=false;
  const T=setInterval(()=>{
    if(!grid.isConnected){ if(seen) clearInterval(T); return; }
    seen=true;
    const ready=idChests().filter(c=>idChState(c)==="ready").length;
    if(ready!==lastReady){ lastReady=ready; draw(); if(ready) idBuzz(20); return; }
    grid.querySelectorAll("[data-end]").forEach(el=>{ const e=+el.dataset.end; if(e) el.textContent= e<=Date.now()? "Hazır!" : idClock(e-Date.now()); });
  },1000);
  cleanups.push(()=>clearInterval(T));
  return h("div",{class:"id-row"}, h("div",{class:"id-tx",style:{flexBasis:"100%"}}, h("b",null,`🎁 Sandıklar · ${idChests().length}/${ID_CH_SLOTS}`), note), grid);
}
const _idHubCh=idHub;
idHub=function(){ const el=_idHubCh(); try{ const rows=el.querySelectorAll(".id-row"); const at=rows[1]||null; const row=idChestRow(); if(at) at.before(row); else el.append(row); }catch(e){ console.warn(e); } return el; };
/* oyun sonu: sandık kazanma */
const _idFinishCh=finish;
finish=function(g){
  let tier=-1, full=false;
  try{
    const log=Array.isArray(g.log)? g.log : [], n=log.length, ok=log.filter(x=>x.ok).length, acc=n? ok/n : 0;
    if(ID_CH_MODES.has(g.mode) && n>=5 && acc>=.7){
      tier = (acc===1 && n>=8)? 2 : acc>=.85? 1 : 0;
      if(!idChAward(tier)) full=true;
    }
  }catch(e){}
  _idFinishCh(g);
  try{
    if(tier<0) return; const card=document.querySelector(".qcard.res"); if(!card) return;
    const C=ID_CH[tier];
    card.append(h("div",{class:"id-chbox"}, idChestSvg(tier,false), h("div",null,
      h("b",null, full? `🎁 ${C.t} kazandın ama yuvaların dolu!` : `🎁 ${C.t} kazandın!`),
      h("p",{class:"small muted",style:{margin:"2px 0 0"}}, full? "Ana sayfadan bir sandık açıp yer aç; sonraki oyunda yeni sandık kazanırsın." : `Ana sayfadaki sandık yuvana eklendi. Açılma süresi: ${idDur(C.min)} (soru çözerek kısalt).`))));
    if(!full) setTimeout(()=>{ try{ const p=idCenter(card.querySelector(".id-chbox svg")); idSparks(p.x,p.y,10,["✨","⭐"]); }catch(e){} },500);
  }catch(e){}
};
/* ==================== /IDLE+ sandıklar ==================== */

/* ==================== IDLE+ · Aşama 6: haftanın zorlu hastası (sınıf boss'u) ====================
   Her doğru cevap hasar verir (10 × zorluk), zayıf nokta konuları 2 kat. Sınıfın toplam hasarı
   Firebase oyuncu kaydındaki bossWk/bossDmg alanlarıyla toplanır. Can: 1500 + 1000 × (katılan − 1).
   ============================================================================================ */
const ID_BOSSES=[
  {id:"apse",  n:"Apse Ağa",        c:"#ffe0b2", s:"#c62828", mods:["endo","perio"],          d:"Yüzü şişmiş, gece zonklayan ağrıyla geldi. Kanal ve dişeti bilgin onu yenecek!", taunt:["Zonk zonk! 😈","Ağrım geçmez!","Şişliğim büyüyor!"]},
  {id:"kist",  n:"Kist Kontu",      c:"#e1bee7", s:"#6a1b9a", mods:["pato","radyo"],          d:"Radyografta sinsi bir gölge… Patoloji ve radyoloji bilgisiyle teşhis et!", taunt:["Beni göremezsin!","Gölgede saklanırım…","Teşhis koyamazsın!"]},
  {id:"capik", n:"Çarpık Çene",     c:"#ffccbc", s:"#d84315", mods:["orto","pedo"],           d:"Dişler birbirine girmiş, çene kaymış. Ortodonti ve pedodonti zamanı!", taunt:["Kapanışım bozuk!","Dişlerim karman çorman!","Tel bana işlemez!"]},
  {id:"tartar",n:"Tartar Titanı",   c:"#fff59d", s:"#827717", mods:["perio","steril"],        d:"Taş üstüne taş! Periodontoloji ve sterilizasyon bilgisiyle temizle!", taunt:["Fırçalamak mı? Hiç!","Taşlarım sert!","Kanamalı dişeti!"]},
  {id:"kron",  n:"Kırık Kron",      c:"#b3e5fc", s:"#01579b", mods:["gecici","tam","olcu","restor"], d:"Protezi kırık, kronu düşmüş. Protetik ve restoratif bilgin gerekli!", taunt:["Ölçüm hep yanlış!","Kronum düştü!","Protezim sallanıyor!"]},
  {id:"kanal", n:"Kanal Canavarı",  c:"#ffcdd2", s:"#b71c1c", mods:["endo","restor"],         d:"Kanalları kıvrım kıvrım, dolgusu sızdırıyor. Endodonti ustalığını göster!", taunt:["Apeksi bulamazsın!","Kanallarım kıvrık!","Sızıntı her yerde!"]},
  {id:"cerrah",n:"Gömülü Yirmilik", c:"#c8e6c9", s:"#1b5e20", mods:["cer","abut","asistan"], d:"Gömülü yirmilik diş inatçı! Cerrahi ve implant bilgisiyle çıkar!", taunt:["Çıkamam, gömülüyüm!","Davyen beni tutamaz!","Kökler kıvrık!"]}
];
const ID_BOSS_HP0=1500, ID_BOSS_HPN=1000, ID_BOSS_MIN=150;
BADGES.push({id:"boss",t:"Zorlu hasta avcısı",d:"Sınıfça haftanın zorlu hastasını yen, ödül payını al"});
function idBossDef(wk){ wk=wk||weekKey(); const n=parseInt(String(wk).split("H")[1]||"0",10)+parseInt(wk,10); return ID_BOSSES[n%ID_BOSSES.length]; }
function idBoss(){ const I=idS(), wk=weekKey(); if(!I.boss2 || I.boss2.wk!==wk) I.boss2={wk,dmg:0,claimed:false,best:0}; if(!Number.isFinite(I.boss2.dmg)) I.boss2.dmg=0; if(!Number.isFinite(I.boss2.best)) I.boss2.best=0; return I.boss2; }
function idBossClass(){
  const wk=weekKey(); return (NET.rows||[]).filter(r=>r.id!==NET.uid && r.bossWk===wk && (Number(r.bossDmg)||0)>0)
    .map(r=>({nick:String(r.nick||"Adsız").slice(0,24),av:String(r.avatar||"🦷").slice(0,8),dmg:Number(r.bossDmg)||0}));
}
function idBossInfo(){
  const B=idBoss(), cl=idBossClass(), n=1+cl.length, hp=ID_BOSS_HP0+ID_BOSS_HPN*(n-1);
  const total=B.dmg+cl.reduce((a,r)=>a+r.dmg,0), left=Math.max(0,hp-total);
  const top=cl.concat([{nick:(S.nick||"Sen")+" (sen)",av:S.avatar||"🦷",dmg:B.dmg,me:true}]).filter(r=>r.dmg>0).sort((a,b)=>b.dmg-a.dmg);
  return {B,D:idBossDef(),hp,total,left,dead:left<=0,n,top};
}
function idBossDmgOf(item){ if(!item) return 0; const D=idBossDef(); const raw=(Number.isFinite(item.d)&&item.d>0)?item.d:(item.src?imgDiff(item,"name"):2); const d=Math.max(1,Math.min(3,raw)); return 10*d*(D.mods.includes(item.m)?2:1); }
let idBossGame=0;
const _idRecBoss=rec;
rec=function(item,ok){
  _idRecBoss(item,ok);
  try{ if(ok){ const info=idBossInfo(); if(!info.dead){ const x=idBossDmgOf(item); info.B.dmg+=x; idBossGame+=x; } } }catch(e){}
};
/* sınıf senkronu: oyuncu özetine boss hasarı eklenir */
const _idFbSum=fbSummary;
fbSummary=function(){ const o=_idFbSum(); try{ const B=idBoss(); o.bossWk=B.wk; o.bossDmg=B.dmg; }catch(e){} return o; };

/* görünüm */
(function(){ const css=`
.id-boss{display:flex;flex-direction:column;gap:10px;border:2px solid color-mix(in srgb,var(--bad) 35%,var(--line));background:linear-gradient(160deg,color-mix(in srgb,var(--bad) 9%,var(--surface)),var(--surface) 60%)}
.id-boss-top{display:flex;gap:12px;align-items:center}
.id-boss-av{flex:none;width:92px;height:92px;display:grid;place-items:center;border-radius:20px;background:color-mix(in srgb,var(--bad) 10%,var(--surface-2))}
.id-boss-av svg{width:84px;height:84px;overflow:visible}
.id-boss-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.id-boss-tx h3{margin:0;font-size:1.1rem}
.id-hp{position:relative;height:16px;border-radius:999px;background:var(--surface-2);overflow:hidden;border:1px solid var(--line)}
.id-hp i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#e53935,#ff7043);border-radius:999px;transition:width .6s cubic-bezier(.2,.8,.2,1)}
.id-hp span{position:absolute;inset:0;display:grid;place-items:center;font-size:.7rem;font-weight:700;color:var(--ink)}
.id-weak{display:flex;flex-wrap:wrap;gap:4px}
.id-weak em{font-style:normal;font-size:.72rem;padding:2px 8px;border-radius:999px;background:var(--bad-soft);color:var(--bad);font-weight:600}
.id-boss-top3{display:flex;flex-direction:column;gap:3px;font-size:.82rem}
.id-boss-top3 div{display:flex;gap:6px;align-items:center}.id-boss-top3 b{margin-left:auto}
.id-boss-top3 .me{font-weight:700;color:var(--accent)}
.id-bf-head{display:flex;gap:10px;align-items:center;margin-bottom:8px}
.id-bf-head .id-boss-av{width:76px;height:76px}.id-bf-head .id-boss-av svg{width:70px;height:70px}
.id-bf-say{font-size:.82rem;color:var(--bad);font-weight:600;min-height:1.2em}
.id-dmgfx{position:fixed;z-index:970;pointer-events:none;font:800 1.6rem/1 Fredoka,var(--f-display);color:#e53935;text-shadow:0 2px 0 #fff,0 0 8px #fff}
.id-qimg{width:100%;max-height:200px;object-fit:contain;border-radius:10px;background:#fff;margin-bottom:8px}
@media (prefers-reduced-motion: no-preference){
  .id-boss-av svg{animation:idBob 2.4s ease-in-out infinite}
  @keyframes idBob{50%{transform:translateY(-4px) rotate(-2deg)}}
  .id-hit svg{animation:idHit .45s ease!important}
  @keyframes idHit{0%{transform:none;filter:none}20%{transform:translateX(-8px) rotate(-8deg) scale(.92);filter:brightness(1.6) saturate(2) hue-rotate(-20deg)}50%{transform:translateX(6px) rotate(5deg)}100%{transform:none;filter:none}}
  .id-laugh svg{animation:idLaugh .6s ease!important}
  @keyframes idLaugh{30%{transform:scale(1.15) rotate(4deg)}60%{transform:scale(1.1) rotate(-4deg)}}
}
`; const st=document.createElement("style"); st.textContent=css; document.head.append(st); })();
function idBossSvg(D,state){
  const dead=state==="dead", hurt=state==="hurt";
  const eyes= dead? `<path d="M34 28l7 7M41 28l-7 7M51 28l7 7M58 28l-7 7" stroke="#3e2723" stroke-width="3" stroke-linecap="round"/>`
    : `<path d="M31 24l11 4M61 24l-11 4" stroke="#3e2723" stroke-width="3.2" stroke-linecap="round"/><circle cx="38" cy="33" r="${hurt?2.5:4.2}" fill="#3e2723"/><circle cx="54" cy="33" r="${hurt?2.5:4.2}" fill="#3e2723"/><circle cx="39.3" cy="31.6" r="1.3" fill="#fff"/><circle cx="55.3" cy="31.6" r="1.3" fill="#fff"/>`;
  const mouth= dead? `<path d="M38 47 q8 -6 16 0" stroke="#3e2723" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : `<path d="M35 44 h22 l-3 6 -3 -4 -3 5 -3 -5 -3 4 -3 -6 z" fill="#3e2723"/><path d="M37 44 h18" stroke="#fff" stroke-width="2"/>`;
  const spots=`<circle cx="62" cy="50" r="3.2" fill="${D.s}" opacity=".55"/><circle cx="30" cy="52" r="2.4" fill="${D.s}" opacity=".45"/><path d="M58 12 l-3 7 4 3 -3 6" stroke="${D.s}" stroke-width="2" fill="none" opacity=".7"/>`;
  const sweat= hurt? `<path d="M68 22 q3 5 0 8 q-3 -3 0 -8z" fill="#4fc3f7"/>` : "";
  const w=document.createElement("span");
  w.innerHTML=`<svg viewBox="14 0 64 74" aria-hidden="true"><ellipse cx="46" cy="71" rx="20" ry="3" fill="#000" opacity=".12"/>
  <path d="M22 16 C22 6 33 3 40 7 C43 9 49 9 52 7 C59 3 70 6 70 16 C70 28 66 36 64 47 C62 60 59 68 55 68 C50 68 50 55 46 53 C42 55 42 68 37 68 C33 68 30 60 28 47 C26 36 22 28 22 16 Z" fill="${D.c}" stroke="${D.s}" stroke-width="2.5"/>
  <path d="M28 14 C29 9 34 8 37 10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>${spots}${eyes}${mouth}${sweat}</svg>`;
  return w.firstChild;
}
function idHpBar(info){ const pct=Math.max(0,100*info.left/info.hp); return h("div",{class:"id-hp",role:"progressbar","aria-valuemin":"0","aria-valuemax":String(info.hp),"aria-valuenow":String(info.left)}, h("i",{style:{width:pct+"%"}}), h("span",null, info.dead? "YENİLDİ! 🎉" : `${fmt(info.left)} / ${fmt(info.hp)} can`)); }
function idDmgFx(el,txt){ if(reduceMotion()||!el) return; const c=idCenter(el); const d=h("div",{class:"id-dmgfx","aria-hidden":"true",style:{left:(c.x-30+Math.random()*30)+"px",top:(c.y-30)+"px"}},txt); document.body.append(d);
  d.animate([{transform:"translateY(0) scale(.6)",opacity:0},{transform:"translateY(-18px) scale(1.25)",opacity:1,offset:.25},{transform:"translateY(-60px) scale(1)",opacity:0}],{duration:1000,easing:"ease-out"}).onfinish=()=>d.remove(); }

function idBossClaim(){
  const info=idBossInfo(), B=info.B; if(!info.dead || B.claimed || B.dmg<ID_BOSS_MIN) return;
  B.claimed=true; S.coins+=300; let extra="";
  if(idChAward(2)) extra=" + 🟨 altın sandık"; else { S.coins+=200; extra=" + 200 jeton (sandık yuvaların dolu)"; }
  const nb=!S.badges.boss; if(nb) S.badges.boss=Date.now();
  save(); try{ pushBoard(); confetti(120); sfx("up"); }catch(e){} idBuzz([30,60,30,60,60]);
  toast(`🏆 Zorlu hasta ödülü: 300 jeton${extra}${nb?" · yeni rozet!":""}`); idRefresh();
}
function idBossPanel(){
  const info=idBossInfo(), D=info.D, B=info.B;
  const daysLeft=Math.max(0,Math.ceil((1-weekProgress())*7));
  const av=h("div",{class:"id-boss-av"}, idBossSvg(D, info.dead?"dead":(info.left<info.hp*.35?"hurt":"")));
  let act;
  if(info.dead){
    act = B.claimed? h("p",{class:"small id-ok"},"✅ Ödülünü aldın. Yeni hasta pazartesi geliyor!")
      : B.dmg>=ID_BOSS_MIN? h("button",{class:"btn",onclick:idBossClaim},"🏆 Ödülünü al")
      : h("p",{class:"small muted"},`Sınıfın hastayı yendi! Ödül payı için bu hafta en az ${ID_BOSS_MIN} hasar vermiş olmalıydın (${fmt(B.dmg)}).`);
  } else act=h("div",{class:"row",style:{gap:"8px",flexWrap:"wrap",alignItems:"center"}},
    h("button",{class:"btn",onclick:idBossFight},"⚔️ Tedavi et (8 soru)"),
    h("span",{class:"small muted"}, B.dmg<ID_BOSS_MIN? `Ödül payı için ${fmt(ID_BOSS_MIN-B.dmg)} hasar daha` : "Ödül payını hak ettin ✅"));
  const top=info.top.slice(0,4);
  return h("section",{class:"panel id-boss"},
    h("div",{class:"id-boss-top"}, av, h("div",{class:"id-boss-tx"},
      h("span",{class:"small muted"},`👹 Haftanın zorlu hastası · ${daysLeft} gün kaldı`),
      h("h3",null,D.n), idHpBar(info),
      h("div",{class:"id-weak"}, h("span",{class:"small muted"},"Zayıf noktası (2× hasar):"), D.mods.filter(m=>MOD[m]).map(m=>h("em",null,SHORT[m]||MOD[m].name))))),
    h("p",{class:"small",style:{margin:0}}, D.d+" Oyunlardaki her doğru cevap da hasar verir."),
    top.length? h("div",{class:"id-boss-top3"}, top.map((r,i)=>h("div",{class:r.me?"me":""}, h("span",null,["🥇","🥈","🥉","4."][i]), h("span",null,r.av+" "+r.nick), h("b",null,fmt(r.dmg)+" hasar")))) : null,
    info.n>1? h("p",{class:"small muted",style:{margin:0}},`${info.n} kişi birlikte savaşıyor · sınıfın toplam hasarı ${fmt(info.total)}`) : h("p",{class:"small muted",style:{margin:0}},"Sınıf arkadaşların katıldıkça hasta güçlenir ama hep birlikte vurursunuz."),
    act);
}
/* savaş turu */
function idBossFight(){
  const D=idBossDef();
  let pool=P.mcq.filter(q=>D.mods.includes(q.m)); if(pool.length<8) pool=selected(P.mcq);
  const qs=shuffle(pool).slice(0,8); let i=0, hits=0, dmg0=idBoss().dmg, fin=false;
  const av=h("div",{class:"id-boss-av"}, idBossSvg(D,"")), say=h("div",{class:"id-bf-say"},"“"+D.taunt[0]+"”");
  const hpBox=h("div"); const updHp=()=>{ hpBox.replaceChildren(idHpBar(idBossInfo())); };
  const head=h("div",{class:"id-bf-head"}, av, h("div",{style:{flex:1,minWidth:0}}, h("b",null,D.n), hpBox, say));
  const body=h("div",{class:"mini-body"}, head, h("div",{class:"id-bf-q"}));
  const qBox=body.querySelector(".id-bf-q");
  const m=miniBox("⚔️ Zorlu hasta",body,()=>{ fin=true; idRefresh(); });
  const setAv=st=>{ av.replaceChildren(idBossSvg(D,st)); };
  const show=()=>{
    updHp(); const info=idBossInfo();
    if(i>=qs.length || info.dead){ fin=true; const dealt=idBoss().dmg-dmg0;
      setAv(info.dead?"dead":"hurt");
      if(info.dead){ try{ confetti(120); sfx("up"); }catch(e){} idBuzz([30,60,30,60,60]); }
      qBox.replaceChildren(h("div",{class:"mini-res"},
        h("div",{class:"mini-score good"},`💥 ${fmt(dealt)}`),
        h("p",null, info.dead? `${D.n} yenildi! Sınıfça başardınız! 🎉` : `${hits}/${i} isabet. ${D.n} hâlâ ayakta; yarın yine gel ya da oyun oynayarak vurmaya devam et.`),
        info.dead && !idBoss().claimed && idBoss().dmg>=ID_BOSS_MIN? h("button",{class:"btn",onclick:()=>{ m.remove(); idBossClaim(); }},"🏆 Ödülünü al") : h("button",{class:"btn",onclick:()=>{ m.remove(); idRefresh(); }},"Tamam")));
      save(); try{ pushBoard(); }catch(e){} return; }
    const q=qs[i], opts=shuffle(q.o.map((t,j)=>({t,ok:j===0}))), fb=h("div",{class:"id-fb"});
    const btns=opts.map(o=>h("button",{class:"mini-item",onclick:()=>{
      btns.forEach(b=>b.disabled=true); const right=opts.find(x=>x.ok);
      btns.forEach((b,k)=>{ if(opts[k].ok) b.classList.add("id-right"); else if(opts[k]===o) b.classList.add("id-wrong"); });
      const before=idBoss().dmg; try{ rec(q,o.ok); }catch(e){} const hit=idBoss().dmg-before; idBossGame=Math.max(0,idBossGame-hit);
      if(o.ok){ hits++; av.classList.remove("id-hit"); void av.offsetWidth; av.classList.add("id-hit"); setAv("hurt"); idDmgFx(av,`-${hit} 💥`); say.textContent= hit>=40? "“Ahh! Zayıf noktam!”" : "“Ay! Bu acıttı!”"; try{ sfx("ok"); }catch(e){} }
      else { av.classList.remove("id-laugh"); void av.offsetWidth; av.classList.add("id-laugh"); setAv(""); say.textContent="“"+D.taunt[Math.floor(Math.random()*D.taunt.length)]+"”"; }
      updHp();
      fb.replaceChildren(h("p",{class:"small "+(o.ok?"id-ok":"id-no")}, o.ok?`✓ Doğru! ${hit} hasar`:"✗ Doğrusu: "+right.t), q.e? h("p",{class:"small muted"},q.e):null,
        h("button",{class:"btn sm",onclick:()=>{ i++; show(); }}, i+1<qs.length && !idBossInfo().dead?"Sonraki vuruş →":"Sonucu gör"));
    }},o.t));
    qBox.replaceChildren(...[q.img? h("img",{class:"id-qimg",src:q.img,alt:"Soru görseli"}) : null, h("p",{class:"mini-task"},`${i+1}/${qs.length} · ${q.q}`), h("div",{class:"ev-opts"},btns), fb].filter(Boolean));
  };
  show();
}
/* ana sayfa: hub'ın altına boss paneli; oyun sonuna hasar özeti */
const _idHubBoss=idHub;
idHub=function(){ const hub=_idHubBoss(); let bp=null; try{ bp=idBossPanel(); }catch(e){ console.warn(e); } return h("div",{class:"id-hubwrap",style:{display:"flex",flexDirection:"column",gap:"16px",marginBottom:"16px"}}, hub, bp); };
const _idFinishBoss=finish;
finish=function(g){
  const dealt=idBossGame; idBossGame=0;
  _idFinishBoss(g);
  try{ if(dealt<=0) return; const card=document.querySelector(".qcard.res"); if(!card) return; const info=idBossInfo();
    card.append(h("div",{class:"id-chbox",style:{background:"color-mix(in srgb,var(--bad) 10%,var(--surface))"}}, idBossSvg(info.D,info.dead?"dead":"hurt"),
      h("div",null, h("b",null,`⚔️ Zorlu hastaya ${fmt(dealt)} hasar verdin!`), h("p",{class:"small muted",style:{margin:"2px 0 0"}}, info.dead? "Hasta yenildi! Ana sayfadan ödülünü al." : `Kalan can: ${fmt(info.left)} / ${fmt(info.hp)}`)))); }catch(e){}
};
const _idRbBoss=refreshBoard;
refreshBoard=function(){ const r=_idRbBoss.apply(this,arguments); try{ const el=document.querySelector(".id-boss"); if(el && !document.querySelector(".mini-modal")) el.replaceWith(idBossPanel()); }catch(e){} return r; };
/* ==================== /IDLE+ zorlu hasta ==================== */

/* ==================== IDLE+ · Aşama 7: konu ustalık yıldızları ====================
   Ölçü: bölümdeki soru + görsellerin en son doğru bilinen oranı (S.seen var ve S.weak yok).
   ★ %20 · ★★ %45 · ★★★ %75. Yıldız başına bir kerelik jeton + kalıcı +%1 klinik geliri.
   ================================================================================== */
const ID_MT=[{p:.20,t:"Bronz",c:"#c98a4b",r:100},{p:.45,t:"Gümüş",c:"#8d9ba5",r:250},{p:.75,t:"Altın",c:"#e0a800",r:600}];
BADGES.push({id:"master",t:"Konu ustası",d:"Bir bölümde altın ustalığa (%75) ulaş"});
const ID_MT_POOL={};
SECTIONS.forEach(sc=>{ const set=new Set(sc.mods); ID_MT_POOL[sc.id]=P.mcq.filter(x=>set.has(x.m)).map(x=>x.id).concat(P.img.filter(x=>set.has(x.m)).map(x=>x.id)); });
function idMtOf(sc){
  const pool=ID_MT_POOL[sc.id]||[], seen=S.seen||{}, weak=S.weak||{};
  let ok=0; for(const id of pool) if(seen[id] && !weak[id]) ok++;
  const pct=pool.length? ok/pool.length : 0; let tier=0; ID_MT.forEach((T,i)=>{ if(pct>=T.p) tier=i+1; });
  const next=ID_MT[tier]||null;
  return {sc,ok,total:pool.length,pct,tier,next,need: next? Math.max(0,Math.ceil(next.p*pool.length)-ok) : 0};
}
function idMtAll(){ return SECTIONS.map(idMtOf); }
function idMtStars(){ const A=idS().mtAw||{}; return SECTIONS.reduce((a,sc)=>a+Math.min(3,A[sc.id]||0),0); }
function idMtMult(){ return 1+Math.min(30,idMtStars())/100; }
function idStarStr(n){ return "★".repeat(n)+"☆".repeat(3-n); }
/* kalıcı gelir bonusu */
const _idNetMt=clinicNetPerHour;
clinicNetPerHour=function(){ const v=_idNetMt(); return v>0? Math.floor(v*idMtMult()) : v; };

(function(){ const css=`
.id-mst{display:block;font-size:.95rem;letter-spacing:1px;line-height:1;margin-top:2px;color:#e0a800;text-shadow:0 1px 0 rgba(0,0,0,.25)}
.id-mst i{font-style:normal;color:color-mix(in srgb,var(--ink-2) 55%,transparent);text-shadow:none}
.id-mt-list{display:flex;flex-direction:column;gap:10px}
.id-mt{display:grid;grid-template-columns:10px 1fr auto;gap:12px;align-items:center;padding:12px 14px;border-radius:var(--r-m);background:var(--surface);border:1px solid var(--line)}
.id-mt .sw{width:10px;align-self:stretch;border-radius:6px}
.id-mt h4{margin:0 0 2px;font-size:.98rem}
.id-mt .st{font-size:1.15rem;letter-spacing:2px;color:#e0a800}
.id-mt .st i{font-style:normal;color:var(--line)}
.id-mt .bar{position:relative;height:10px;border-radius:999px;background:var(--surface-2);margin:6px 0 4px;overflow:visible}
.id-mt .bar i{position:absolute;left:0;top:0;bottom:0;border-radius:999px;background:linear-gradient(90deg,var(--accent),#e0a800)}
.id-mt .bar b{position:absolute;top:-3px;width:2px;height:16px;background:var(--ink-2);opacity:.45}
.id-mt.t3{border-color:#e0a800;background:color-mix(in srgb,#f1c40f 10%,var(--surface))}
.id-mtpop{position:fixed;left:50%;top:30%;z-index:965;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:4px;padding:16px 26px;border-radius:22px;
  background:linear-gradient(160deg,#fff8e1,#ffe082);color:#5d4037;box-shadow:0 18px 40px -10px rgba(0,0,0,.45);pointer-events:none;text-align:center;max-width:90vw}
.id-mtpop .s{font-size:2.4rem;letter-spacing:4px;color:#e0a800;text-shadow:0 2px 0 #fff}
.id-mtpop b{font:700 1.2rem/1.2 Fredoka,var(--f-display)}
`; const st=document.createElement("style"); st.textContent=css; document.head.append(st); })();

/* yıldız kazanma: her cevaptan sonra kontrol */
function idMtPop(sc,T,tier,coins){
  const el=h("div",{class:"id-mtpop",role:"status"}, h("span",{class:"s"},idStarStr(tier)), h("b",null,`${sc.name}`), h("span",null,`${T.t} ustalık! +${coins} jeton · klinik geliri kalıcı +%1`));
  document.body.append(el);
  if(reduceMotion()){ setTimeout(()=>el.remove(),2600); return; }
  el.animate([{transform:"translate(-50%,-50%) scale(.4) rotate(-6deg)",opacity:0},{transform:"translate(-50%,-50%) scale(1.08)",opacity:1,offset:.15},{transform:"translate(-50%,-50%) scale(1)",opacity:1,offset:.85},{transform:"translate(-50%,-70%) scale(.95)",opacity:0}],{duration:3000,easing:"ease-out"}).onfinish=()=>el.remove();
}
function idMtCheck(silent){
  const I=idS(); I.mtAw=I.mtAw||{}; const ups=[];
  idMtAll().forEach(M=>{ const had=I.mtAw[M.sc.id]||0; if(M.tier>had){ let coins=0; for(let k=had;k<M.tier;k++) coins+=ID_MT[k].r; I.mtAw[M.sc.id]=M.tier; S.coins+=coins; ups.push({M,coins}); } });
  if(!ups.length) return;
  if(ups.some(u=>u.M.tier>=3) && !S.badges.master) S.badges.master=Date.now();
  save();
  if(silent){ const sum=ups.reduce((a,u)=>a+u.coins,0); setTimeout(()=>{ toast(`🎓 Ustalık yıldızların hesaplandı: ${ups.length} bölümde yeni yıldız · +${fmt(sum)} jeton`); },1200); return; }
  const u=ups[ups.length-1]; setTimeout(()=>{ idMtPop(u.M.sc,ID_MT[u.M.tier-1],u.M.tier,u.coins); try{ confetti(70); sfx("up"); }catch(e){} idBuzz([20,40,20,40]); },350);
}
const _idRecMt=rec;
rec=function(item,ok){ _idRecMt(item,ok); if(ok){ try{ idMtCheck(false); }catch(e){} } };

/* ustalık ekranı */
function idMtStudy(sc){ SEL=new Set(sc.mods); S.sel=[...SEL]; save(); toast(`📚 Konu kutusu: ${sc.name} seçildi`); start("quiz"); }
function idMastery(){
  const all=idMtAll(), stars=idMtStars();
  const row=M=>{ const sc=M.sc, pc=Math.round(M.pct*100);
    return h("div",{class:"id-mt t"+M.tier},
      h("span",{class:"sw",style:{background:sc.hc}}),
      h("div",{style:{minWidth:0}},
        h("h4",null, sc.name),
        h("div",{class:"bar"}, h("i",{style:{width:Math.min(100,pc)+"%"}}), ID_MT.map(T=>h("b",{style:{left:(T.p*100)+"%"}}))),
        h("span",{class:"small muted"}, `${fmt(M.ok)}/${fmt(M.total)} soru doğru (%${pc})` + (M.next? ` · ${M.next.t} için ${fmt(M.need)} doğru daha` : " · tam ustalık! 🏆"))),
      h("div",{style:{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:"6px"}},
        h("span",{class:"st"}, ...[0,1,2].map(k=> k<M.tier? "★" : h("i",null,"★"))),
        h("button",{class:"btn sm",onclick:()=>idMtStudy(sc)},"Çalış")));
  };
  screen(h("div",{class:"wrap narrow m-page"},
    h("div",{class:"row",style:{justifyContent:"space-between",alignItems:"center",gap:"8px",flexWrap:"wrap"}}, h("h1",{class:"m-title"},"🎓 Konu ustalığı"), h("button",{class:"btn ghost sm",onclick:home},"← Ana sayfa")),
    h("section",{class:"panel"},
      h("p",null, h("b",null,`★ ${stars} / ${SECTIONS.length*3} yıldız`), ` · klinik geliri kalıcı +%${Math.min(30,stars)}`),
      h("p",{class:"small muted"},"Bir bölümdeki soru ve görsellerin %20'sini doğru bilince ★ Bronz, %45'inde ★★ Gümüş, %75'inde ★★★ Altın ustalık kazanırsın. Her yıldız bir kerelik jeton ve kalıcı +%1 klinik geliri verir. Bir soruyu sonradan yanlış yaparsan o soru tekrar doğru bilinene kadar sayılmaz; yani ezber değil gerçek bilgi ölçülür.")),
    h("div",{class:"id-mt-list"}, all.sort((a,b)=>b.pct-a.pct).map(row))));
}
/* ana sayfa: eğe saplarına yıldız, hub'a satır */
const _idHomeMt=home;
home=function(){
  _idHomeMt.apply(this,arguments);
  try{ if(CUR_TAB!=="home") return;
    const put=()=>{ const files=[...$app.querySelectorAll(".files .file")]; files.forEach((f,i)=>{ const sc=SECTIONS[i]; if(!sc) return; f.querySelectorAll(".id-mst").forEach(e=>e.remove()); const M=idMtOf(sc);
        f.querySelector(".nm") && f.querySelector(".nm").after(h("span",{class:"id-mst",title:`Ustalık %${Math.round(M.pct*100)}`}, ...[0,1,2].map(k=>k<M.tier? "★" : h("i",null,"★")))); }); };
    put(); const fl=$app.querySelector(".files"); if(fl) new MutationObserver(()=>{ if(!fl.querySelector(".id-mst")) put(); }).observe(fl,{childList:true});
  }catch(e){ console.warn(e); }
};
const _idHubMt=idHub;
idHub=function(){
  const el=_idHubMt();
  try{ const hub=el.querySelector(".id-hub")||el; const stars=idMtStars(), best=idMtAll().filter(M=>M.next).sort((a,b)=>a.need-b.need)[0];
    hub.append(h("div",{class:"id-row"}, h("span",{class:"id-ic"},"🎓"),
      h("div",{class:"id-tx"}, h("b",null,`Konu ustalığı · ★ ${stars}/${SECTIONS.length*3}`), h("small",null, best? `En yakın: ${best.sc.name} → ${best.next.t} için ${fmt(best.need)} doğru · gelir +%${Math.min(30,stars)}` : "Tüm bölümlerde altın ustalık! 🏆")),
      h("button",{class:"btn sm ghost",onclick:idMastery},"Ustalık"))); }catch(e){}
  return el;
};
const _idProfMt=profileScreen;
profileScreen=function(){ _idProfMt.apply(this,arguments); try{ const l=$app.querySelector(".m-plist"); if(l) l.prepend(h("button",{class:"m-row",onclick:idMastery},`🎓 Konu ustalığı (★ ${idMtStars()}/${SECTIONS.length*3})`)); }catch(e){} };
/* mevcut oyuncular: geçmiş doğrularından yıldızlar bir kez hesaplanır */
setTimeout(()=>{ try{ idMtCheck(true); }catch(e){} },1500);
/* ==================== /IDLE+ ustalık ==================== */

/* ==================== IDLE+ · Aşama 8: maskot Dişçik ====================
   Ruh hali: bugünkü çalışma + seri. Evrim: toplam doğru (0 / 100 / 400 / 1000).
   Her gün: "Biliyor muydun?" bilgisi, sevme (+5 jeton), günün sorusu (+25 jeton).
   ======================================================================== */
const ID_PET_ST=[{n:"Bebek Dişçik",at:0},{n:"Öğrenci Dişçik",at:100},{n:"Asistan Dişçik",at:400},{n:"Usta Dişçik",at:1000}];
function idPet(){ const I=idS(); const P0=I.pet||(I.pet={}); const d=idDayStr(0); if(P0.day!==d){ P0.day=d; P0.petted=false; P0.dq=null; P0.tip=0; } return P0; }
function idPetStage(){ const c=S.correct||0; let i=0; ID_PET_ST.forEach((s,k)=>{ if(c>=s.at) i=k; }); return i; }
function idPetMood(){
  const n=studyToday(), st=streakNow();
  if(!n && S.streak && S.streak.n>1 && !st) return "sad";
  if(!n) return "sleepy";
  if(n>=40) return "wow";
  if(n>=STUDY_GOAL) return "happy";
  return "ok";
}
const ID_PET_SAY={
  sleepy:["Zzz… Bugün hiç soru çözmedik. Bir hızlı sınavla uyandır beni!","Esniyorum… 3 soru çözsek açılırım!","Klinik yarım verimle çalışıyor, hadi başlayalım!"],
  sad:["Serimiz bozuldu 😢 Bugün 20 soruyla yeniden başlayalım!","Seni özledim! Yeni bir seri başlatalım mı?"],
  ok:["İyi gidiyoruz! Günlük hedefe az kaldı.","Her doğru cevap kliniğe ve zorlu hastaya güç veriyor!","Yanlışlar dert değil, açıklamaları okursak öğreniriz."],
  happy:["Bugünkü hedef tamam! Klinik tam verimde 🎉","Harikasın! Biraz daha çözersen klinik %110 çalışır.","Seninle gurur duyuyorum!"],
  wow:["40 soru! Sen bir efsanesin! 🔥","Bugün durdurulamazsın!","Klinik süper verimde, zorlu hasta titriyor!"]
};
(function(){ const css=`
.id-pet{display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:var(--r-m);background:linear-gradient(120deg,color-mix(in srgb,#4fc3f7 16%,var(--surface)),color-mix(in srgb,#f8bbd0 18%,var(--surface)))}
.id-pet-av{flex:none;width:88px;height:92px;border:0;background:none;padding:0;cursor:pointer;position:relative}
.id-pet-av svg{width:88px;height:92px;overflow:visible}
.id-pet-r{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.id-pet-r .nm{font-size:.78rem;color:var(--ink-2);display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.id-pet-r .nm b{color:var(--ink)}
.id-bub{position:relative;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:8px 11px;font-size:.88rem;line-height:1.35;box-shadow:0 2px 8px rgba(0,0,0,.06)}
.id-bub::before{content:"";position:absolute;left:-7px;top:16px;width:12px;height:12px;background:var(--surface);border-left:1px solid var(--line);border-bottom:1px solid var(--line);transform:rotate(45deg)}
.id-bub.tip{border-color:color-mix(in srgb,#4fc3f7 60%,var(--line))}
.id-pet-btns{display:flex;gap:6px;flex-wrap:wrap}
.id-pet-bar{height:6px;border-radius:999px;background:var(--surface-2);overflow:hidden;width:90px}
.id-pet-bar i{display:block;height:100%;background:linear-gradient(90deg,#4fc3f7,#ab47bc)}
.id-heart{position:fixed;z-index:960;pointer-events:none;font-size:20px}
.id-petline{display:flex;gap:10px;align-items:center;margin-top:12px;text-align:left}
.id-petline svg{width:54px;height:56px;flex:none}
.id-evo{position:fixed;inset:0;z-index:980;display:grid;place-items:center;background:rgba(10,20,30,.55);cursor:pointer}
.id-evo>div{background:var(--surface);color:var(--ink);border-radius:24px;padding:22px 28px;text-align:center;box-shadow:var(--shadow);max-width:90vw}
.id-evo svg{width:150px;height:156px}
@media (prefers-reduced-motion: no-preference){
  .id-pet-av svg{animation:idPetBob 2.6s ease-in-out infinite;transform-origin:50% 100%}
  @keyframes idPetBob{0%,100%{transform:translateY(0) scaleY(1)}50%{transform:translateY(-4px) scaleY(1.02)}}
  .id-pet-av.sleepy svg{animation:idPetSleep 3.6s ease-in-out infinite}
  @keyframes idPetSleep{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg) translateY(2px)}}
  .id-pet-av.jump svg{animation:idPetJump .6s cubic-bezier(.3,1.6,.5,1)}
  @keyframes idPetJump{0%{transform:none}35%{transform:translateY(-18px) scale(1.08,0.94) rotate(-6deg)}70%{transform:translateY(0) scale(1.05,.92)}100%{transform:none}}
  .id-evo svg{animation:idEvo 1.2s ease}
  @keyframes idEvo{0%{transform:scale(.3) rotate(-30deg);filter:brightness(3)}60%{transform:scale(1.15) rotate(6deg);filter:brightness(1.5)}100%{transform:none;filter:none}}
}
`; const st=document.createElement("style"); st.textContent=css; document.head.append(st); })();

function idPetSvg(stage,mood){
  const eyesOpen=`<ellipse cx="38" cy="40" rx="5.2" ry="6.4" fill="#263238"/><ellipse cx="58" cy="40" rx="5.2" ry="6.4" fill="#263238"/><circle cx="40" cy="37.5" r="2" fill="#fff"/><circle cx="60" cy="37.5" r="2" fill="#fff"/><circle cx="36.5" cy="42.5" r="1" fill="#fff"/><circle cx="56.5" cy="42.5" r="1" fill="#fff"/>`;
  const eyes= mood==="sleepy"? `<path d="M32 41 q6 4 12 0M52 41 q6 4 12 0" stroke="#263238" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
    : mood==="happy"||mood==="wow"? `<path d="M32 42 q6 -7 12 0M52 42 q6 -7 12 0" stroke="#263238" stroke-width="2.8" fill="none" stroke-linecap="round"/>`
    : mood==="sad"? eyesOpen+`<path d="M31 31 l9 3M65 31 l-9 3" stroke="#263238" stroke-width="2" stroke-linecap="round"/><path d="M33 49 q-2 5 1 7 q3 -2 -1 -7z" fill="#4fc3f7"/>` : eyesOpen;
  const mouth= mood==="sleepy"? `<ellipse cx="48" cy="55" rx="3.2" ry="2.6" fill="#8d4f5f"/>`
    : mood==="sad"? `<path d="M41 57 q7 -5 14 0" stroke="#8d4f5f" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
    : mood==="wow"? `<path d="M39 51 q9 12 18 0 z" fill="#8d4f5f"/><path d="M43 56 q5 3 10 0" fill="#f48fb1"/>`
    : mood==="happy"? `<path d="M40 52 q8 8 16 0" stroke="#8d4f5f" stroke-width="2.8" fill="#f8bbd0" stroke-linecap="round"/>`
    : `<path d="M41 53 q7 5 14 0" stroke="#8d4f5f" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const zz= mood==="sleepy"? `<text x="70" y="18" font-size="10" fill="#5c6bc0" font-weight="700">z</text><text x="77" y="10" font-size="13" fill="#5c6bc0" font-weight="700">Z</text>` : "";
  const cap= stage===1||stage===2? `<path d="M30 15 L48 7 L66 15 L48 23 Z" fill="#263238"/><rect x="40" y="17" width="16" height="6" rx="2" fill="#263238"/><path d="M66 15 v10" stroke="#fbc02d" stroke-width="1.8"/><circle cx="66" cy="26" r="2" fill="#fbc02d"/>` : "";
  const crown= stage>=3? `<path d="M34 16 l4 -10 6 7 4 -9 4 9 6 -7 4 10 z" fill="#ffca28" stroke="#f57f17" stroke-width="1.5" stroke-linejoin="round"/><circle cx="48" cy="11" r="1.8" fill="#e53935"/><circle cx="39" cy="12" r="1.3" fill="#42a5f5"/><circle cx="57" cy="12" r="1.3" fill="#42a5f5"/>` : "";
  const steth= stage>=2? `<path d="M30 62 q-4 12 6 14 M66 62 q4 12 -6 14 M36 76 q12 6 24 0" stroke="#455a64" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="48" cy="80" r="4" fill="#90a4ae" stroke="#455a64" stroke-width="1.6"/>` : "";
  const spark= stage>=3? `<text x="8" y="30" font-size="12">✨</text><text x="80" y="58" font-size="11">✨</text>` : "";
  const bow= stage===0? `<path d="M60 14 l7 -5 v10 z M60 14 l-7 -5 v10 z" fill="#f06292"/><circle cx="60" cy="14" r="2.2" fill="#ec407a"/>` : "";
  const w=document.createElement("span");
  w.innerHTML=`<svg viewBox="0 0 96 100" aria-hidden="true"><ellipse cx="48" cy="96" rx="22" ry="3.5" fill="#000" opacity=".12"/>
  <path d="M22 26 C22 12 34 9 41 13 C45 15 51 15 55 13 C62 9 74 12 74 26 C74 40 70 50 68 62 C66 78 63 90 58 90 C52 90 53 74 48 72 C43 74 44 90 38 90 C33 90 30 78 28 62 C26 50 22 40 22 26 Z" fill="#ffffff" stroke="#90a4ae" stroke-width="2.2"/>
  <path d="M29 24 C30 18 35 16 39 18" stroke="#e3f2fd" stroke-width="4" fill="none" stroke-linecap="round"/>
  <ellipse cx="31" cy="50" rx="5" ry="3.2" fill="#f8bbd0" opacity=".9"/><ellipse cx="65" cy="50" rx="5" ry="3.2" fill="#f8bbd0" opacity=".9"/>
  ${eyes}${mouth}${steth}${cap}${crown}${bow}${zz}${spark}</svg>`;
  return w.firstChild;
}
function idPetTip(){
  const P0=idPet(); let pool=selected(P.mcq).filter(q=>q.e && q.e.length>30 && q.e.length<240 && !q.img); if(!pool.length) pool=P.mcq.filter(q=>q.e && q.e.length>30);
  const r=rng(idDayStr(0)+"|tip|"+(P0.tip||0)); return pool[Math.floor(r()*pool.length)];
}
function idHearts(el){ if(reduceMotion()||!el) return; const c=idCenter(el); for(let i=0;i<6;i++){ const s=document.createElement("div"); s.className="id-heart"; s.textContent=["💖","💙","✨"][i%3]; s.style.left=c.x+"px"; s.style.top=(c.y-20)+"px"; document.body.append(s);
  s.animate([{transform:"translate(0,0) scale(.4)",opacity:0},{transform:`translate(${(Math.random()-.5)*70}px,${-40-Math.random()*40}px) scale(1.1)`,opacity:1,offset:.4},{transform:`translate(${(Math.random()-.5)*90}px,${-90-Math.random()*30}px) scale(.8)`,opacity:0}],{duration:1100+i*80,easing:"ease-out"}).onfinish=()=>s.remove(); } }
function idDailyQ(after){
  const P0=idPet(); if(P0.dq && P0.dq.done){ toast("Günün sorusunu çözdün; yarın yenisi gelecek!"); return; }
  let pool=selected(P.mcq).filter(q=>!q.img); if(!pool.length) pool=P.mcq.filter(q=>!q.img);
  const r=rng(idDayStr(0)+"|dq|"+(S.nick||"")); const q=pool[Math.floor(r()*pool.length)];
  const opts=shuffle(q.o.map((t,j)=>({t,ok:j===0}))); const fb=h("div",{class:"id-fb"});
  const btns=opts.map(o=>h("button",{class:"mini-item",onclick:()=>{
    btns.forEach(b=>b.disabled=true); const right=opts.find(x=>x.ok);
    btns.forEach((b,k)=>{ if(opts[k].ok) b.classList.add("id-right"); else if(opts[k]===o) b.classList.add("id-wrong"); });
    try{ rec(q,o.ok); }catch(e){}
    P0.dq={done:true,ok:o.ok}; const coins=o.ok?25:5; S.coins+=coins; save(); try{ pushBoard(); }catch(e){}
    fb.replaceChildren(h("div",{class:"id-petline"}, idPetSvg(idPetStage(),o.ok?"happy":"sad"),
        h("div",null, h("b",{class:o.ok?"id-ok":"id-no"}, o.ok? `Doğru! +${coins} jeton` : `Olsun! Doğrusu: ${right.t} (+${coins} jeton denediğin için)`), q.e? h("p",{class:"small muted",style:{margin:"4px 0 0"}},q.e):null)),
      h("button",{class:"btn",style:{marginTop:"10px"},onclick:()=>{ m.remove(); after&&after(); }},"Tamam"));
  }},o.t));
  const m=miniBox("📅 Dişçik'in günün sorusu", h("div",{class:"mini-body"}, h("p",{class:"mini-task"},q.q), h("div",{class:"ev-opts"},btns), fb), ()=>{ after&&after(); });
}
function idPetRow(){
  const P0=idPet(), stage=idPetStage(), mood=idPetMood(), S0=ID_PET_ST[stage], nx=ID_PET_ST[stage+1];
  const lines=ID_PET_SAY[mood]; let say=lines[Math.floor(rng(idDayStr(0)+mood)()*lines.length)];
  const bub=h("div",{class:"id-bub"}, say);
  let petBtn=null; const av=h("button",{class:"id-pet-av "+mood,"aria-label":"Dişçik'i sev"}, idPetSvg(stage,mood));
  av.onclick=()=>{
    av.classList.remove("jump"); void av.offsetWidth; av.classList.add("jump"); idHearts(av); idBuzz(12);
    const tip=idPetTip(); P0.tip=(P0.tip||0)+1;
    bub.className="id-bub tip"; bub.replaceChildren(h("b",null,"💡 Biliyor muydun? "), tip? tip.e : "Her gün biraz çalışmak, bir gecede çok çalışmaktan daha kalıcıdır!");
    if(!P0.petted){ P0.petted=true; S.coins+=5; save(); toast("💖 Dişçik mutlu oldu! +5 jeton"); if(petBtn) petBtn.textContent="💡 Yeni bilgi"; }
    else save();
  };
  petBtn=h("button",{class:"btn sm ghost",onclick:()=>av.click()}, P0.petted? "💡 Yeni bilgi" : "💖 Sev (+5)");
  const pct=nx? Math.min(100,100*((S.correct||0)-S0.at)/(nx.at-S0.at)) : 100;
  const dqDone=P0.dq && P0.dq.done;
  return h("div",{class:"id-pet"}, av, h("div",{class:"id-pet-r"},
    h("div",{class:"nm"}, h("b",null,S0.n), nx? h("span",{class:"id-pet-bar",title:`${nx.n} için ${fmt(nx.at-(S.correct||0))} doğru`}, h("i",{style:{width:pct+"%"}})) : h("span",null,"👑 son aşama"), nx? h("span",null,`${nx.n}: ${fmt(Math.max(0,nx.at-(S.correct||0)))} doğru`) : null),
    bub,
    h("div",{class:"id-pet-btns"},
      h("button",{class:"btn sm"+(dqDone?" ghost":""),disabled:dqDone,onclick:()=>idDailyQ(idRefresh)}, dqDone? (P0.dq.ok?"✅ Günün sorusu":"☑️ Günün sorusu") : "📅 Günün sorusu (+25)"),
      petBtn)));
}
/* evrim kutlaması */
function idPetEvoCheck(){
  const I=idS(), st=idPetStage(); if(I.petStage==null){ I.petStage=st; save(); return; }
  if(st>I.petStage){ I.petStage=st; save();
    const ov=h("div",{class:"id-evo",role:"dialog","aria-label":"Dişçik büyüdü",onclick:()=>ov.remove()}, h("div",null, idPetSvg(st,"wow"), h("h3",null,"Dişçik büyüdü!"), h("p",null,`Artık ${ID_PET_ST[st].n}! ${fmt(S.correct||0)} doğru cevapla birlikte büyüdünüz.`), h("p",{class:"small muted"},"Devam etmek için dokun")));
    document.body.append(ov); try{ confetti(100); sfx("up"); }catch(e){} idBuzz([30,50,30,50,80]); }
}
const _idHubPet=idHub;
idHub=function(){ const el=_idHubPet(); try{ const hub=el.querySelector(".id-hub")||el; const head=hub.querySelector(".id-hub-h"); const row=idPetRow(); if(head) head.after(row); else hub.prepend(row); setTimeout(idPetEvoCheck,900); }catch(e){ console.warn(e); } return el; };
/* oyun sonu yorumu */
const _idFinishPet=finish;
finish=function(g){
  _idFinishPet(g);
  try{ const log=Array.isArray(g.log)?g.log:[]; if(!log.length) return; const acc=log.filter(x=>x.ok).length/log.length; const card=document.querySelector(".qcard.res"); if(!card) return;
    const mood= acc>=.9? "wow" : acc>=.7? "happy" : acc>=.4? "ok" : "sad";
    const msg= acc>=.9? "Muhteşem! Bu konuyu çok iyi biliyorsun! 🎉" : acc>=.7? "Çok iyi! Birkaç yanlışın açıklamasına aşağıdan bakalım." : acc>=.4? "Fena değil! Yanlışlar “Zayıf noktalarım”a eklendi, oradan tekrar edebiliriz." : "Olsun, böyle öğreniyoruz! Aşağıdaki açıklamaları birlikte okuyalım.";
    card.append(h("div",{class:"id-petline"}, idPetSvg(idPetStage(),mood), h("div",{class:"id-bub"},msg))); }catch(e){}
};
/* ==================== /IDLE+ Dişçik ==================== */

/* ==================== IDLE+ · ekipman seviye kutlaması ==================== */
const ID_LV_LOOK={2:{c:"#42a5f5",d:"Temiz beyaz gövde ve canlı renkler"},3:{c:"#26a69a",d:"Parlak gövde, krom detaylar ve daha parlak ekranlar"},4:{c:"#c9a227",d:"İnci rengi gövde, altın süsler ve altın taban çerçevesi"},5:{c:"#37474f",d:"Antrasit lüks gövde, altın detaylar ve daha büyük cihaz"}};
(function(){ const st=document.createElement("style"); st.textContent=`
.id-lvup{position:fixed;left:50%;top:22%;z-index:975;transform:translateX(-50%);min-width:240px;max-width:90vw;padding:16px 22px;border-radius:22px;background:var(--surface);color:var(--ink);box-shadow:0 20px 50px -12px rgba(0,0,0,.5);text-align:center;pointer-events:none;border:3px solid var(--lvc)}
.id-lvup .st{font-size:1.7rem;letter-spacing:3px;color:var(--lvc);text-shadow:0 0 12px color-mix(in srgb,var(--lvc) 60%,transparent)}
.id-lvup b{display:block;font:700 1.15rem/1.2 Fredoka,var(--f-display);margin:4px 0}
.id-lvup .lv{display:inline-block;padding:2px 12px;border-radius:999px;background:var(--lvc);color:#fff;font-weight:700;font-size:.85rem}
.id-lvup p{margin:8px 0 0;font-size:.85rem;color:var(--ink-2)}`; document.head.append(st); })();
function idLvUp(it,lv){
  const L=ID_LV_LOOK[lv]||ID_LV_LOOK[2];
  const el=h("div",{class:"id-lvup",role:"status",style:{"--lvc":L.c}}, h("div",{class:"st"},"★".repeat(lv)), h("b",null,`${it.ic||"🔧"} ${it.t}`), h("span",{class:"lv"},ITEM_LV_NAMES[lv]+" seviye"), h("p",null,"Klinikte yeni görünüm: "+L.d));
  document.querySelectorAll(".id-lvup").forEach(e=>e.remove()); document.body.append(el);
  try{ confetti(lv>=4?110:60); }catch(e){} idBuzz([20,40,20,40,60]);
  if(reduceMotion()){ setTimeout(()=>el.remove(),3200); return; }
  el.animate([{transform:"translateX(-50%) scale(.5)",opacity:0},{transform:"translateX(-50%) scale(1.08)",opacity:1,offset:.12},{transform:"translateX(-50%) scale(1)",opacity:1,offset:.85},{transform:"translateX(-50%) translateY(-20px)",opacity:0}],{duration:3600,easing:"ease-out"}).onfinish=()=>el.remove();
}
/* ==================== /IDLE+ seviye kutlaması ==================== */

/* ==================== IDLE+ · Aşama 10: prestij (klinik devri) ====================
   Koşul: 9/11 inşaat · 20.000 yatırım · bu şubede 150 doğru cevap.
   Kazanç: ⭐ yıldız (kalıcı gelir ×, yıldız başına +%10) + aynı sayıda harcanabilir prestij puanı.
   Prestij dükkanı: kalıcı geliştirmeler (klinik devirlerinde korunur).
   ============================================================================== */
const ID_PR_BUILD=9, ID_PR_INV=20000, ID_PR_Q=150;
const ID_PERKS=[
  {id:"loyal",ic:"💗",t:"Sadık hasta kitlesi",d:"Klinik geliri kalıcı +%5",max:10,cost:l=>l+1,fx:l=>`gelir +%${5*l}`},
  {id:"cap",ic:"🏦",t:"Büyük kasa",d:"Kasada +1 saat daha gelir birikir",max:4,cost:l=>2*(l+1),fx:l=>`${CLINIC_CAP_H_0+l} saat birikim`},
  {id:"disc",ic:"🤝",t:"Toptancı anlaşması",d:"Ekipman ve yükseltme fiyatları %5 ucuz",max:6,cost:l=>l+1,fx:l=>`%${5*l} indirim`},
  {id:"start",ic:"🏗️",t:"Hazır şube",d:"Yeni şube 2 inşaat aşaması hazır başlar",max:3,cost:l=>3*(l+1),fx:l=>`${2*l} aşama hazır`},
  {id:"boost",ic:"⚡",t:"Uzun takviye",d:"Çalışma takviyesi +10 dakika sürer",max:3,cost:l=>2*(l+1),fx:l=>`takviye ${ID_BOOST_MIN_0+10*l} dk`}
];
function idPerks(){ const P2=prestigeState(); P2.perks=Object.assign({loyal:0,cap:0,disc:0,start:0,boost:0},P2.perks||{}); if(P2.pts==null) P2.pts=P2.stars||0; if(P2.c0==null) P2.c0=0; return P2.perks; }
function idCapH(){ const p=(S&&S.prestige&&S.prestige.perks)||{}; return CLINIC_CAP_H_0+(p.cap||0); }
function idBoostMin(){ const p=(S&&S.prestige&&S.prestige.perks)||{}; return ID_BOOST_MIN_0+10*(p.boost||0); }
function idApplyDisc(){ const l=idPerks().disc||0; CLINIC_ITEMS.forEach(t=>{ if(t._p0==null) t._p0=t.price; t.price=t._p0? PRICE_ROUND(t._p0*(1-.05*l)) : 0; }); }
try{ idApplyDisc(); }catch(e){}
/* gelir çarpanı: yıldızlar × sadık hasta */
const _idPrMult=prestigeIncomeMult;
prestigeIncomeMult=function(){ return _idPrMult()*(1+.05*(idPerks().loyal||0)); };
/* koşullar ve kazanç */
function idPrQ(){ idPerks(); return Math.max(0,(S.correct||0)-(prestigeState().c0||0)); }
function idPrReqs(){ const c=S.clinic; return [
  {ic:"🏗️",t:"İnşaat aşaması",v:Number(c.buildTier)||0,need:ID_PR_BUILD},
  {ic:"🪙",t:"Bu şubedeki yatırım",v:c.invested||0,need:ID_PR_INV},
  {ic:"📚",t:"Bu klinikte doğru cevap",v:idPrQ(),need:ID_PR_Q}]; }
function idPrPct(){ const R=idPrReqs(); return R.reduce((a,r)=>a+Math.min(1,r.v/r.need),0)/R.length; }
prestigeReady=function(){ return idPrReqs().every(r=>r.v>=r.need) && Number(S.clinic.landTier)>=0; };
const _idPrGain=prestigeGain;
prestigeGain=function(){ return _idPrGain()+(Number(S.clinic.buildTier)>=CLINIC_BUILDS.length?1:0)+Math.floor(idPrQ()/300); };
/* devir: puan, yeni dönem sayacı, hazır klinik, kutlama */
const _idPrDo=prestigeDo;
prestigeDo=function(district){
  if(!prestigeReady()){ toast("Önce prestij koşullarını tamamla."); return; }
  idPerks(); const P2=prestigeState(), gain=prestigeGain(), m0=prestigeIncomeMult(), from=prestigeDistrict();
  _idPrDo(district);
  P2.pts=(P2.pts||0)+gain; P2.c0=S.correct||0;
  const st=P2.perks.start||0; if(st>0){ S.clinic.landTier=Math.max(S.clinic.landTier,0); S.clinic.buildTier=Math.max(S.clinic.buildTier,2*st); S.clinic.lastCollect=Date.now(); if(!S.clinic.owned.starter) S.clinic.owned.starter=1; }
  save(); try{ pushBoard(); }catch(e){}
  idPrCelebrate(gain,m0,prestigeIncomeMult(),from,DISTRICTS[district]||prestigeDistrict());
};
function idPerkBuy(id,after){
  const P=ID_PERKS.find(x=>x.id===id), pk=idPerks(), P2=prestigeState(), l=pk[id]||0; if(!P || l>=P.max) return;
  const cost=P.cost(l); if((P2.pts||0)<cost){ toast(`${cost} prestij puanı gerekli.`); return; }
  P2.pts-=cost; pk[id]=l+1; if(id==="disc") idApplyDisc(); save(); try{ pushBoard(); confetti(40); sfx("up"); }catch(e){} idBuzz([20,30,20]);
  toast(`${P.ic} ${P.t} → seviye ${l+1}: ${P.fx(l+1)}`); after&&after();
}
(function(){ const st=document.createElement("style"); st.textContent=`
.id-pr-hero{display:flex;gap:16px;align-items:center;padding:16px;border-radius:var(--r-l);color:#fff;background:radial-gradient(circle at 20% 20%,#7e57c2,#311b92 70%);box-shadow:var(--shadow);position:relative;overflow:hidden}
.id-pr-hero .bd{flex:none;width:92px;height:92px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,#ffe082,#ffb300 60%,#ff8f00);box-shadow:0 0 0 6px rgba(255,255,255,.15),0 0 30px rgba(255,213,79,.7);font:800 1.9rem/1 Fredoka,var(--f-display);color:#4e342e}
.id-pr-hero .bd small{display:block;font-size:.7rem;font-weight:700}
.id-pr-hero p{margin:2px 0;color:#ede7f6}
.id-pr-hero .mx{font:800 1.5rem/1.1 Fredoka,var(--f-display);color:#ffe082}
.id-pr-req{display:flex;flex-direction:column;gap:8px}
.id-pr-req .r{display:grid;grid-template-columns:28px 1fr auto;gap:8px;align-items:center}
.id-pr-req .bar{height:8px;border-radius:999px;background:var(--surface-2);overflow:hidden;margin-top:3px}.id-pr-req .bar i{display:block;height:100%;background:linear-gradient(90deg,#7e57c2,#ffb300)}
.id-pr-req .ok{color:var(--good);font-weight:700}
.id-perks{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}
.id-perk{display:flex;flex-direction:column;gap:6px;padding:12px;border-radius:var(--r-m);background:var(--surface);border:1px solid var(--line)}
.id-perk .hd{display:flex;gap:8px;align-items:center}.id-perk .hd span{font-size:1.5rem}
.id-perk .pips{display:flex;gap:3px}.id-perk .pips i{flex:1;height:6px;border-radius:3px;background:var(--surface-2)}.id-perk .pips i.on{background:linear-gradient(90deg,#7e57c2,#ffb300)}
.id-pr-prev{padding:12px;border-radius:var(--r-m);background:color-mix(in srgb,#7e57c2 12%,var(--surface));border:1px dashed #7e57c2}
.id-asc{position:fixed;inset:0;z-index:990;display:grid;place-items:center;background:radial-gradient(circle at 50% 40%,#4527a0,#120a2e 75%);color:#fff;overflow:hidden;cursor:pointer}
.id-asc .in{text-align:center;padding:20px;max-width:92vw;position:relative;z-index:2}
.id-asc .big{font:800 3rem/1 Fredoka,var(--f-display);color:#ffe082;text-shadow:0 0 24px rgba(255,213,79,.8)}
.id-asc .mx{font:700 1.4rem/1.3 Fredoka,var(--f-display);margin:10px 0}
.id-asc .mx b{color:#69f0ae}
.id-asc .st{position:absolute;font-size:22px;pointer-events:none}
@media (prefers-reduced-motion: no-preference){
  .id-pr-hero .bd{animation:idPrGlow 2.6s ease-in-out infinite}
  @keyframes idPrGlow{50%{box-shadow:0 0 0 10px rgba(255,255,255,.08),0 0 44px rgba(255,213,79,.95)}}
  .id-asc .in{animation:idAscIn 1s cubic-bezier(.2,.8,.3,1.3) both}
  @keyframes idAscIn{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}
}`; document.head.append(st); })();
function idPrCelebrate(gain,m0,m1,from,to){
  const ov=h("div",{class:"id-asc",role:"dialog","aria-label":"Prestij",onclick:()=>{ ov.remove(); try{ clinic(); }catch(e){} }},
    h("div",{class:"in"}, h("div",{class:"big"},`⭐ +${gain}`), h("div",{style:{fontSize:"1.1rem",marginTop:"6px"}},"Prestij yıldızı kazandın!"),
      h("div",{class:"mx"},"Kalıcı gelir çarpanı ", h("b",null,`×${m0.toFixed(2)} → ×${m1.toFixed(2)}`)),
      h("p",null,`${from.ic} ${from.t} şubeni devrettin. ${to.ic} ${to.t} şubesi seni bekliyor!`),
      h("p",{style:{color:"#ffe082"}},`+${gain} prestij puanı · prestij dükkanında kalıcı geliştirmelere harca`),
      h("p",{style:{opacity:.7,fontSize:".85rem",marginTop:"16px"}},"Yeni şubeye başlamak için dokun")));
  document.body.append(ov); try{ confetti(160); sfx("up"); }catch(e){} idBuzz([40,60,40,60,120]);
  if(!reduceMotion()) for(let i=0;i<26;i++){ const s=h("span",{class:"st"},["⭐","✨","🌟"][i%3]); s.style.left=(Math.random()*100)+"%"; s.style.top="105%"; ov.append(s);
    s.animate([{transform:"translateY(0) scale(.6)",opacity:0},{opacity:1,offset:.2},{transform:`translateY(-${70+Math.random()*50}vh) rotate(${Math.random()*360}deg) scale(1.2)`,opacity:0}],{duration:2200+Math.random()*1800,delay:Math.random()*900,easing:"ease-out",iterations:Infinity}); }
}
/* prestij ekranı */
function idPrestige(){
  idPerks(); const P2=prestigeState(), D=prestigeDistrict(), R=idPrReqs(), ready=prestigeReady(), gain=prestigeGain();
  const m0=prestigeIncomeMult(), m1=(1+(P2.stars+gain)*.10)*(1+.05*(P2.perks.loyal||0));
  const req=h("section",{class:"panel"}, h("h3",null, ready? "✅ Devretmeye hazırsın!" : `🎯 Prestij koşulları · %${Math.round(idPrPct()*100)}`),
    h("div",{class:"id-pr-req"}, R.map(r=>{ const ok=r.v>=r.need; return h("div",{class:"r"}, h("span",{style:{fontSize:"1.3rem"}},r.ic),
      h("div",null, h("div",{class:"small"}, r.t), h("div",{class:"bar"}, h("i",{style:{width:Math.min(100,100*r.v/r.need)+"%"}}))),
      h("span",{class:"small "+(ok?"ok":"")}, ok? "✓" : `${fmt(r.v)}/${fmt(r.need)}`)); })),
    h("div",{class:"id-pr-prev",style:{marginTop:"12px"}},
      h("b",null,`Şimdi devredersen: +${gain} ⭐ ve +${gain} prestij puanı`),
      h("p",{class:"small",style:{margin:"4px 0"}},`Kalıcı gelir çarpanı ×${m0.toFixed(2)} → ×${m1.toFixed(2)}`),
      h("p",{class:"small muted",style:{margin:0}},"Korunur: XP, jeton, araştırmalar, temalar, dekor envanteri, kartlar, ustalık, prestij geliştirmeleri. Sıfırlanır: arsa, bina, ekipman, personel, tesisler.")),
    h("button",{class:"btn",style:{marginTop:"10px"},disabled:!ready,onclick:()=>prestigeAsk(()=>{})}, ready? `⭐ Kliniği devret (+${gain})` : "🔒 Koşulları tamamla"),
    h("p",{class:"small muted"},"İpucu: bu klinikte ne kadar çok yatırım yapar ve soru çözersen devirde o kadar çok yıldız kazanırsın."));
  const perks=h("div",{class:"id-perks"}, ID_PERKS.map(P=>{ const l=P2.perks[P.id]||0, max=l>=P.max, cost=max?0:P.cost(l), can=!max && (P2.pts||0)>=cost;
    return h("div",{class:"id-perk"}, h("div",{class:"hd"}, h("span",null,P.ic), h("div",null, h("b",null,P.t), h("div",{class:"small muted"},P.d))),
      h("div",{class:"pips"}, ...Array.from({length:P.max},(_,k)=>h("i",{class:k<l?"on":""}))),
      h("div",{class:"small"}, l? `Şu an: ${P.fx(l)}` : "Henüz alınmadı"),
      h("button",{class:"btn sm"+(can?"":" ghost"),disabled:max,onclick:()=>idPerkBuy(P.id,idPrestige)}, max? "✨ En üst seviye" : `⭐ ${cost} puan · ${P.fx(l+1)}`)); }));
  screen(h("div",{class:"wrap narrow m-page"},
    h("div",{class:"row",style:{justifyContent:"space-between",alignItems:"center",gap:"8px",flexWrap:"wrap"}}, h("h1",{class:"m-title"},"⭐ Prestij"), h("button",{class:"btn ghost sm",onclick:home},"← Ana sayfa")),
    h("div",{class:"id-pr-hero"}, h("div",{class:"bd"}, h("div",null, String(P2.stars), h("small",null,"YILDIZ"))),
      h("div",null, h("p",null,`${D.ic} ${D.t} kliniği · ${P2.count||0}. devir`), h("div",{class:"mx"},`Gelir ×${m0.toFixed(2)}`), h("p",null,`Harcanabilir prestij puanı: ⭐ ${P2.pts||0}`), h("p",{class:"small"},`Hasta hızı ×${prestigeSpeed().toFixed(2)}`))),
    req,
    h("section",{class:"panel"}, h("h3",null,"🛍️ Prestij dükkanı"), h("p",{class:"small muted"},"Prestij puanlarını kalıcı geliştirmelere harca. Bunlar sonraki bütün kliniklerde de geçerli."), perks),
    (P2.history||[]).length? h("section",{class:"panel"}, h("h3",null,`🏢 Şube geçmişi (${P2.history.length})`), ...(P2.history||[]).map(x=>{ const DD=DISTRICTS[x.district]||DISTRICTS.mahalle; return h("p",{class:"small"},`${DD.ic} ${DD.t} · yatırım 🪙 ${fmt(x.invested)} · +${x.stars} ⭐ · ${new Date(x.at).toLocaleDateString("tr-TR")}`); })) : null));
}
/* klinik içindeki eski bölüm de yeni ekrana yönlendirsin */
const _idPrSec=prestigeSection;
prestigeSection=function(redraw){ const el=_idPrSec(redraw); try{ el.append(h("button",{class:"btn ghost sm",style:{marginTop:"8px"},onclick:idPrestige},"⭐ Prestij ekranı ve dükkan")); }catch(e){} return el; };
/* kazanç merkezi satırı */
const _idHubPr=idHub;
idHub=function(){ const el=_idHubPr(); try{ idPerks(); idApplyDisc(); const hub=el.querySelector(".id-hub")||el, P2=prestigeState(), pct=Math.round(idPrPct()*100), ready=prestigeReady();
    hub.append(h("div",{class:"id-row"+(ready?" on":"")}, h("span",{class:"id-ic"},"⭐"),
      h("div",{class:"id-tx"}, h("b",null,`Prestij · ${P2.stars} yıldız · gelir ×${prestigeIncomeMult().toFixed(2)}`), h("small",null, ready? `Devretmeye hazır! +${prestigeGain()} yıldız kazanırsın` : `Şube devrine %${pct} · puan ⭐ ${P2.pts||0}`)),
      h("button",{class:"btn sm"+(ready?"":" ghost"),onclick:idPrestige}, ready? "Devret" : "Prestij"))); }catch(e){} return el; };
const _idProfPr=profileScreen;
profileScreen=function(){ _idProfPr.apply(this,arguments); try{ const l=$app.querySelector(".m-plist"); if(l) l.prepend(h("button",{class:"m-row",onclick:idPrestige},`⭐ Prestij (${prestigeState().stars} yıldız)`)); }catch(e){} };
/* ==================== /IDLE+ prestij ==================== */

(function(){ let last=0;
  const show=(msg)=>{ msg=String(msg||""); if(!msg || /ResizeObserver loop|^Script error/i.test(msg)) return;
    try{ localStorage.setItem("tepsi.lastErr",new Date().toISOString()+" "+msg.slice(0,400)); }catch(e){}
    const now=Date.now(); if(now-last<6000) return; last=now;
    try{ toast("⚠️ Bir hata oldu: "+msg.slice(0,120)+" · "+BUILD_ID); }catch(e){} };
  window.addEventListener("error",e=>show(e&&(e.message||(e.error&&e.error.message))));
  window.addEventListener("unhandledrejection",e=>{ const r=e&&e.reason; if(r&&/firebase|firestore|network|offline|unavailable/i.test(String(r.message||r))) return; show(r&&(r.message||r)); });
})();
/* ==================== ŞUBELER · Aşama 2: altyapı ====================
   Her şehirde ayrı bir klinik. Etkin klinik her zaman S.clinic'tir; diğerleri S.br.store'da bekler.
   Jeton, XP, sezon, prestij ve araştırma ortaktır; eşya, personel, düzen ve dekor şubeye özeldir.
   Sınıf tablosu ve şehir haritası her zaman ANA kliniği gösterir; şubeler snap.br içinde özetlenir. */
const CITIES={
  ana:  {id:"ana",   t:"Ana şehir",  ic:"🏙️", d:"İlk kliniğinin bulunduğu şehir."},
  liman:{id:"liman", t:"Mavi Liman", ic:"⚓", d:"Deniz kenarında bir liman şehri. Gemi ve yatlarla gelen yabancı hastalar daha çok öder.",
         req:{lv:4, build:6, rep:70, coins:25000}, start:{landTier:0, buildTier:1}}
};
const BR_SHARED=["res","rp"];
const BR_CAP_BONUS=.35;   /* her açık şube günlük klinik kazanç sınırını %35 artırır */
CITIES.liman.file="js/sehir-liman.js"; CITIES.liman.marina=5; CITIES.liman.cap={flat:600, mult:1.0, cruise:.5};
CITIES.liman.perks=["🌍 Gemi ve yatlarla yabancı hastalar gelir; normal hastanın yaklaşık 2,4 katı öder","🛳️ Üç günde bir kruvaziyer günü: yabancı hasta akını","📈 Günlük klinik kazanç sınırı +600 jeton ve 2 katına çıkar; kruvaziyer günlerinde 2,5 katı","🏗️ Boş sahil arsası + denizin üstünde 5 sıralık iskele: düzeni sen kurarsın"];
function brLoad(id){ const C=CITIES[id]; if(!C||!C.file) return Promise.resolve(); if(window.TEPSI_SEHIR&&window.TEPSI_SEHIR[id]) return Promise.resolve();
  if(C._p) return C._p; const mt=document.querySelector('meta[name="tepsi-build"]'); const v=(mt&&mt.content)||"";
  C._p=new Promise((res,rej)=>{ const s=document.createElement("script"); s.src=C.file+"?v="+encodeURIComponent(v); s.onload=()=>res(); s.onerror=()=>{ C._p=null; rej(new Error("şehir dosyası yüklenemedi")); }; document.head.append(s); });
  return C._p; }          /* araştırma bütün şubelerde ortak */
function brState(){ if(!S.br||typeof S.br!=="object") S.br={}; const B=S.br;
  if(!B.cur||!CITIES[B.cur]) B.cur="ana"; if(!B.store||typeof B.store!=="object") B.store={}; if(!B.opened||typeof B.opened!=="object") B.opened={};
  B.opened.ana=B.opened.ana||1; return B; }
function brCur(){ return brState().cur; }
function brCity(){ return CITIES[brCur()]||CITIES.ana; }
function brOpened(id){ return id==="ana" || !!brState().opened[id]; }
function brClinicOf(id){ return id===brCur()? S.clinic : brState().store[id]; }
function brShare(){ const home=brClinicOf("ana"); if(!home) return; BR_SHARED.forEach(k=>{ if(!home[k]) home[k]={}; });
  [S.clinic].concat(Object.values(brState().store)).forEach(c=>{ if(c&&c!==home) BR_SHARED.forEach(k=>{ c[k]=home[k]; }); }); }
/* geçici olarak başka bir şubenin kliniğiyle çalıştır (ör. tabloya hep ana klinik gitsin) */
function brWith(id, fn){ if(id===brCur()) return fn(); const B=brState(), c=B.store[id]; if(!c) return fn(); const cur=S.clinic; S.clinic=c;
  try{ return fn(); } finally { S.clinic=cur; } }
/* tesisler (S.fac, S.facExp) her şubenin kendisine aittir: geçişte kliniğin içine saklanır */
const FAC_ANA=FAC.slice(), FAC_SETS={ana:FAC_ANA, liman:FAC_LIMAN};
function facApply(id){ const L=FAC_SETS[id]||FAC_ANA; if(FAC.length===L.length && FAC.every((f,i)=>f===L[i])) return; FAC.length=0; L.forEach(f=>FAC.push(f)); Object.keys(FAC_BY).forEach(k=>{ delete FAC_BY[k]; }); L.forEach(f=>{ FAC_BY[f.id]=f; }); }
function brSwitch(to){ const B=brState(); if(to===B.cur||!CITIES[to]||!brOpened(to)) return false;
  S.clinic._fac=S.fac||{}; S.clinic._facExp=!!S.facExp;
  B.store[B.cur]=S.clinic; S.clinic=Object.assign(freshClinic(), B.store[to]||{}, {city:to}); delete B.store[to]; B.cur=to;
  S.fac=S.clinic._fac||{}; S.facExp=!!S.clinic._facExp; delete S.clinic._fac; delete S.clinic._facExp; S.facCity=to; facApply(to); brShare();
  try{ ISO_STATE.sel=null; ISO_STATE.editOn=false; ISO_STATE.layOn=false; ISO_STATE.msheet=null; }catch(e){}
  save(); try{ pushBoard(); }catch(e){} return true; }
function brReqList(id){ const C=CITIES[id], R=C&&C.req; if(!R) return [];
  const lv=levelOf(S.xp||0), home=brClinicOf("ana")||S.clinic; const rep=brWith("ana",()=>clinicRep());
  return [
    {ic:"🎓", t:`Seviye: ${LEVELS[R.lv][1]}`, ok:lv.i>=R.lv, v:lv.title},
    {ic:"🏗️", t:`Ana klinik inşaatı en az ${R.build}/${CLINIC_BUILDS.length} aşama`, ok:Number(home.buildTier||0)>=R.build, v:`${Number(home.buildTier||0)}/${CLINIC_BUILDS.length}`},
    {ic:"⭐", t:`Ana klinik itibarı en az ${repStars(R.rep)}`, ok:rep>=R.rep, v:repStars(rep)},
    {ic:"🪙", t:`Şube açma bedeli ${fmt(R.coins)} jeton`, ok:(S.coins||0)>=R.coins, v:fmt(S.coins||0)} ]; }
function brCanOpen(id){ if(DEMO) return !!(CITIES[id]&&CITIES[id].req); const L=brReqList(id); return L.length>0 && L.every(x=>x.ok); }
function brOpen(id){ const C=CITIES[id]; if(!C||brOpened(id)) return false; if(!brCanOpen(id)){ toast("Şube açma koşulları henüz tamamlanmadı."); return false; }
  const B=brState(); if(!DEMO) S.coins-=C.req.coins; B.opened[id]=Date.now();
  const lt=Number((C.start||{}).landTier)||0, LA=LAND_AREA[Math.max(0,Math.min(LAND_AREA.length-1,lt))], W0=LA[0], D0=LA[1]+(C.marina||0);
  B.store[id]=Object.assign(freshClinic(), C.start||{}, {city:id, openedAt:Date.now(), lastCollect:Date.now(), layout:[{id:"reception",x:Math.floor(W0/2)-2,y:D0-4,w:5,d:4}], layHint:1}); brShare();
  try{ clinicActivity(`${C.ic} ${C.t} şubesini açtı!`,"🏢"); }catch(e){} try{ progTrack("branch",1); }catch(e){} try{ confetti(80); sfx("up"); }catch(e){}
  save(); try{ pushBoard(); }catch(e){} return true; }
function brSummary(){ const B=brState(), o={}; Object.keys(B.opened).forEach(id=>{ if(id==="ana"||!CITIES[id]) return; const c=brClinicOf(id); if(!c) return;
  o[id]={b:Number(c.buildTier)||0, l:Number(c.landTier)||0, at:Number(B.opened[id])||0}; }); return o; }

/* sınıf tablosu ve harita: her zaman ana klinik + şube özeti (yeni alan snap içinde: Firebase kuralı değişmez) */
const _brCap=clinicDailyCap;
/* şubeler günlük sınırı artırır; Mavi Liman yabancı hastalar yüzünden çok daha fazla artırır (sabit ek + kat), kruvaziyer gününde daha da fazla */
function brCruiseDay(){ return (Math.floor(Date.now()/864e5)%3)===0; }
function brCapInfo(){ let flat=0, mult=0; try{ Object.keys(brState().opened).forEach(id=>{ if(id==="ana"||!CITIES[id]) return; const c=CITIES[id].cap||{flat:0,mult:BR_CAP_BONUS};
    flat+=c.flat||0; mult+=(c.mult||0)+((c.cruise&&brCruiseDay())?c.cruise:0); }); }catch(e){} return {flat,mult}; }
clinicDailyCap=function(){ const b=_brCap.apply(this,arguments), I=brCapInfo(); return Math.round((b+I.flat)*(1+I.mult)); };
const _brFbSum=fbSummary;
fbSummary=function(){ const o=brWith("ana",()=>_brFbSum()); try{ const br=brSummary(); if(Object.keys(br).length&&o.snap) o.snap.br=br; }catch(e){} return o; };

/* prestij (devir) yalnızca ana şehirde: şube kliniğini sıfırlamasın */
const _brPrDo=prestigeDo;
prestigeDo=function(){ if(brCur()!=="ana"){ toast("Devir işlemi yalnızca ana şehirdeki kliniğinde yapılabilir."); return; } return _brPrDo.apply(this,arguments); };

/* şube seçme ekranı */
function brSheet(after){
  document.querySelectorAll(".br-modal").forEach(m=>m.remove());
  const close=()=>m.remove(), B=brState();
  const card=(C)=>{ const open=brOpened(C.id), here=C.id===B.cur; const c=open? brClinicOf(C.id) : null;
    const body=[h("div",{class:"br-top"}, h("span",{class:"br-ic"},C.ic), h("div",null, h("b",null,C.t), h("p",{class:"small muted"},C.d)))];
    if(open){ body.push(h("p",{class:"small"}, `Klinik: ${Number(c&&c.buildTier||0)}/${CLINIC_BUILDS.length} aşama`+(C.id!=="ana"? ` · ${fmt((c&&c.foreignN)||0)} yabancı hasta` : "")));
      body.push(here? h("span",{class:"br-here"},"📍 Şu an buradasın") : h("button",{class:"btn",onclick:()=>{ close(); if(brSwitch(C.id)){ toast(`${C.ic} ${C.t} şubesine geçtin.`); (after||clinic)(); } }},`${C.ic} ${C.t} şubesine geç`)); }
    else { const L=brReqList(C.id), ok=L.every(x=>x.ok);
      if(C.perks) body.push(h("ul",{class:"br-perks"}, C.perks.map(t=>h("li",null,t))));
      body.push(h("ul",{class:"br-req"}, L.map(x=>h("li",{class:x.ok?"ok":""}, h("span",null,x.ok?"✅":"⬜"), h("span",null,`${x.ic} ${x.t}`), h("small",{class:"muted"},x.v)))));
      const okD=ok||DEMO; if(DEMO) body.push(h("p",{class:"small",style:{color:"var(--accent)",fontWeight:"700"}},"Demo: koşullar ve ücret atlanır."));
      body.push(h("button",{class:"btn"+(okD?"":" ghost"),disabled:!okD,onclick:()=>{ if(brOpen(C.id)){ close(); brSwitch(C.id); toast(`🏢 ${C.t} şuben açıldı!`); (after||clinic)(); } }}, okD? (DEMO? "🏢 Şubeyi aç (demo, ücretsiz)" : `🏢 Şubeyi aç (🪙 ${fmt(C.req.coins)})`) : "Koşullar tamamlanınca açılır")); }
    return h("section",{class:"br-card"+(here?" here":"")}, ...body); };
  const m=h("div",{class:"modal br-modal",role:"dialog","aria-modal":"true",onclick:e=>{ if(e.target===m) close(); }},
    h("div",{class:"box"}, h("div",{class:"row",style:{justifyContent:"space-between",alignItems:"center"}}, h("h3",null,"🗺️ Şubelerim"), h("button",{class:"btn sm ghost",onclick:close},"✕")),
      h("p",{class:"small muted"},"Her şubenin kendi kliniği, eşyası ve personeli olur. Jeton, seviye ve araştırma bütün şubelerde ortaktır."),
      ...Object.values(CITIES).map(card)));
  document.body.append(m); }

/* klinik ekranına konum düğmesi */
function brChip(){ const C=brCity(); return h("button",{class:"br-chip",title:"Şubeler",onclick:()=>brSheet()}, `${C.ic} ${C.t} ▾`); }
try{ brState(); if(S.clinic && !S.clinic.city) S.clinic.city=brCur(); brShare(); }catch(e){}
function facSync(){ try{ const cur=brCur(); if(!S.facCity){ S.facCity="ana"; } if(S.facCity!==cur){ const old=brState().store[S.facCity]; if(old && !old._fac){ old._fac=S.fac||{}; old._facExp=!!S.facExp; } S.fac={}; S.facExp=false; S.facCity=cur; } facApply(cur); }catch(e){ console.warn(e); } }
facSync();

/* ---- Mavi Liman şehir haritası (Şehir sekmesinde geçiş) ---- */
function brCityEntries(){ const out=[]; const me=NET.uid; (NET.rows||[]).forEach(r=>{ if(r.id===me) return; const b=r.snap&&r.snap.br&&r.snap.br.liman; if(b) out.push({id:r.id,nick:String(r.nick||"Adsız").slice(0,18),b:Number(b.b)||0,av:r.avatar||"🦷"}); });
  out.sort((a,b)=>b.b-a.b); if(brOpened("liman")){ const c=brClinicOf("liman"); out.unshift({id:"me",me:true,nick:String(S.nick||"Ben").slice(0,18),b:Number(c&&c.buildTier)||0,av:S.avatar||"🦷"}); } return out; }
/* Şehir sekmesi: kliniğin hangi şehirde olacağını buradan seç (ana şehir / Mavi Liman) */
function brCitySwitch(cur){ const act=brCur();
  const item=(id)=>{ const C=CITIES[id], open=brOpened(id), here=act===id;
    return h("button",{class:"cp-item"+(cur===id?" on":"")+(here?" here":""),role:"tab","aria-selected":cur===id?"true":"false",onclick:()=>{
        if(open && !here){ if(brSwitch(id)) toast(`${C.ic} ${C.t}: kliniğin artık burada.`); }
        if(id==="ana") cityScreen(); else { brCityScreen(id); if(!open) setTimeout(()=>brSheet(()=>brCityScreen(id)),250); } }},
      h("span",{class:"cp-ic"},C.ic), h("span",{class:"cp-tx"}, h("b",null,id==="ana"?"Ana şehir":C.t), h("small",null, here?"📍 Kliniğin burada" : open?"Dokun: buraya geç" : "🔒 Şube aç")) ); };
  return h("div",{class:"city-pick"},
    h("div",{class:"cp-head"}, h("b",null,"🗺️ Şehrini seç"), h("small",{class:"muted"},"Dokunduğun şehirdeki kliniğine geçersin")),
    h("div",{class:"cp-row",role:"tablist"}, ...Object.keys(CITIES).map(item)),
    h("button",{class:"btn cp-go",onclick:()=>clinic()}, `🏥 ${CITIES[act].ic} ${act==="ana"?"Ana şehir":CITIES[act].t} kliniğime git`)); }
function brCityScreen(id){ CUR_TAB="city"; try{ CITY.on=false; }catch(e){} const C=CITIES[id];
  const stage=h("div",{class:"lm-stage"}), card=h("div",{class:"city-card lm-card",hidden:true});
  const tools=h("div",{class:"lm-tools"}); stage.append(tools,card);
  const list=brCityEntries();
  const page=h("div",{class:"wrap lm-shell"}, IS_M()? null : h("div",{class:"ghead"}, h("button",{class:"btn ghost",onclick:home},"← Ana sayfa"), h("span",{class:"t"},`${C.ic} ${C.t}`), h("span",{class:"small muted"},`${list.length} şube`)),
    brCitySwitch(id), stage,
    h("p",{class:"small muted lm-note"}, brOpened(id)? "Sahil bulvarında sınıfının Mavi Liman şubeleri sıralanır. Şubeni büyüttükçe binan katlanır." : "Mavi Liman'da şuben yok. Yukarıdaki “Mavi Liman” düğmesinden şube açabilirsin."));
  screen(page);
  brLoad(id).then(()=>{ if(!stage.isConnected) return; const T=window.THREE; if(!T||!webglOK()){ stage.append(h("p",{class:"lm-empty"},"Bu cihazda 3B harita açılamıyor.")); return; }
    const pick=e=>{ card.hidden=false; card.replaceChildren(h("b",null,`${e.av} ${e.nick}${e.me?" (sen)":""}`), h("p",{class:"small"},`Mavi Liman şubesi · ${e.b}/${CLINIC_BUILDS.length} inşaat aşaması`),
        e.me? h("button",{class:"btn sm",onclick:()=>{ if(brCur()!==id) brSwitch(id); clinic(); }},"Şubeme git") : null, h("button",{class:"btn sm ghost",onclick:()=>{ card.hidden=true; }},"Kapat")); };
    let M=null; try{ M=window.TEPSI_SEHIR[id].cityMap(T,stage,list,{night:todIsNight(),mob:IS_M(),onPick:pick}); }catch(e){ console.warn(e); stage.append(h("p",{class:"lm-empty"},"Harita açılamadı.")); return; }
    const tb=(t,tt,f)=>h("button",{class:"lm-tb",title:tt,"aria-label":tt,onclick:f},t);
    tools.append(tb("+","Yakınlaş",()=>M.zoom(1.2)), tb("−","Uzaklaş",()=>M.zoom(1/1.2)), tb("⟲","Döndür",()=>M.rot(1)), tb("⌂","Başa dön",()=>M.home()), brOpened(id)? tb("📍","Şubem",()=>M.focusMe()) : null);
  }).catch(()=>{ stage.append(h("p",{class:"lm-empty"},"Mavi Liman yüklenemedi; internet bağlantını kontrol et.")); }); }
const _brCity=cityScreen;
cityScreen=function(){ const r=_brCity.apply(this,arguments);
  try{ const sh=document.querySelector(".city-shell"); if(sh && !sh.querySelector(".city-pick")){ const gh=sh.querySelector(".ghead"); const sw=brCitySwitch("ana"); if(gh) gh.after(sw); else sh.prepend(sw);
      if(IS_M()){ const st=sh.querySelector(".city-head p"), go=sw.querySelector(".cp-go"); sw.append(h("div",{class:"cp-foot"}, h("span",{class:"cp-stats"}, st? st.textContent : ""), go)); if(go) go.textContent="🏥 Kliniğime git"; } } }catch(e){}
  return r; };
const _brClinic=clinic;
clinic=function(){ facSync(); const id=brCur(), C=CITIES[id];
  if(C && C.file && !(window.TEPSI_SEHIR&&window.TEPSI_SEHIR[id]) && !C._fail){
    CUR_TAB="clinic"; screen(h("div",{class:"wrap"}, h("section",{class:"panel",style:{textAlign:"center",padding:"40px 16px"}}, h("div",{style:{fontSize:"2.4rem"}},C.ic), h("p",null,`${C.t} yükleniyor…`))));
    brLoad(id).then(()=>clinic()).catch(()=>{ C._fail=true; toast(`${C.t} görünümü yüklenemedi; internet bağlantını kontrol et.`); clinic(); }); return; }
  const r=_brClinic.apply(this,arguments);
  try{ if(S.clinic && S.clinic.layHint===1){ S.clinic.layHint=2; save(); setTimeout(()=>{ try{ toast(`${C.ic} ${C.t} şuben boş: “🏗 Oda düzeni”ni açıp odalarını istediğin yere koy. Arkadaki ahşap bölüm denizin üstünde!`); }catch(e){} },900); } }catch(e){}
  return r; };

/* ---------- ana sayfa sekmeleri: Sınav · Eğitim · Kasalar · Boss · Sınıf ---------- */
const HTABS=[["sinav","📝","Sınav"],["egitim","📚","Eğitim"],["kasa","🎁","Kasalar"],["boss","👹","Boss"],["sinif","🏆","Sınıf"]];
function homeTabs(){
  const wrap=$app.querySelector(".wrap"); const hero=wrap&&wrap.querySelector("section.hero"); if(!wrap||!hero||wrap.querySelector(".htabs")) return;
  const vis=e=>!!e && getComputedStyle(e).display!=="none";
  const P={}; HTABS.forEach(([k])=>{ P[k]=h("div",{class:"hpanel hp-"+k,role:"tabpanel"}); });
  const q=s=>wrap.querySelector(s), qa=s=>[...wrap.querySelectorAll(s)];
  const mv=(k,el)=>{ if(el && vis(el)) P[k].append(el); };
  const byH3=t=>qa("section.panel").find(e=>{ const x=e.querySelector("h3"); return x && x.textContent.includes(t); });
  /* Sınav */
  mv("sinav",q(".study-card")); mv("sinav",q(".rx-card")); P.sinav.append(hero);
  const games=q(".cols>section"); const study=games&&games.querySelector(".study-sec"); if(games) P.sinav.append(games);
  /* Eğitim */
  mv("egitim",q(".cr-card")); mv("egitim",q(".quest-card")); if(study) P.egitim.append(study);
  const devRows=qa(".id-hub .id-row").filter(r=>/Albüm|Ustalık/.test((r.querySelector("button")||{}).textContent||""));
  if(devRows.length) P.egitim.append(h("section",{class:"panel id-hub"}, h("div",{class:"id-hub-h"}, h("b",null,"📈 Gelişim")), ...devRows));
  /* Boss */
  mv("boss",q(".id-boss"));
  /* Kasalar */
  mv("kasa",q(".id-hubwrap")); mv("kasa",q(".spin-card")); mv("kasa",byH3("Mağaza")); mv("kasa",byH3("Rozetler"));
  /* Sınıf */
  ["city-teaser","compete-teaser"].forEach(c=>mv("sinif",q("."+c))); ["Kliniğim","Sınıf tablosu","Günlük yarışma","Öğrenci klinikleri","Klinik haberleri"].forEach(t=>mv("sinif",byH3(t)));
  const aside=q(".cols>aside"); if(aside) [...aside.children].forEach(e=>mv("sinif",e));
  const cols=q(".cols"); if(cols && !vis(cols.querySelector("aside")||null) && !cols.querySelector("section")) cols.hidden=true;
  if(cols && cols.parentNode===wrap) P.sinif.append(cols);
  const tabs=HTABS.filter(([k])=>P[k].children.length);
  let cur=null; try{ cur=localStorage.getItem("tepsi.htab"); }catch(e){} if(!tabs.some(t=>t[0]===cur)) cur="sinav";
  let seen={}; try{ seen=JSON.parse(localStorage.getItem("tepsi.htseen")||"{}")||{}; }catch(e){} const today=new Date().toDateString();
  const dot=k=> k==="kasa"? !!P.kasa.querySelector(".id-pulse, .id-row.on")
    : k==="egitim"? [...P.egitim.querySelectorAll(".quest-card button")].some(b=>!b.disabled && /Ödülü al/.test(b.textContent))
    : k==="boss"? seen.boss!==today && [...P.boss.querySelectorAll("button")].some(b=>!b.disabled && /Tedavi et/.test(b.textContent)) : false;
  const bar=h("div",{class:"htabs",role:"tablist"});
  const show=k=>{ cur=k; try{ localStorage.setItem("tepsi.htab",k); }catch(e){}
    if(k==="boss" && seen.boss!==today){ seen.boss=today; try{ localStorage.setItem("tepsi.htseen",JSON.stringify(seen)); }catch(e){} }
    const db=bar.querySelector(`.htab[data-t="${k}"] .ht-dot`); if(db) db.remove();
    tabs.forEach(([t])=>{ P[t].hidden=t!==k; }); [...bar.children].forEach(b=>{ const on=b.dataset.t===k; b.classList.toggle("on",on); b.setAttribute("aria-selected",on?"true":"false"); }); };
  bar.append(...tabs.map(([k,ic,t])=>h("button",{class:"htab","data-t":k,role:"tab",onclick:()=>{ show(k); try{ const y=bar.getBoundingClientRect().top+window.scrollY-(IS_M()?70:8); if(window.scrollY>y) window.scrollTo({top:y}); }catch(e){} }},
    h("span",{class:"ht-ic"},ic), h("span",{class:"ht-t"},t), dot(k)? h("i",{class:"ht-dot"}) : null)));
  const anchor=q(".shift-card")||q("header.top");
  const box=h("div",{class:"htabs-box"}, bar, ...tabs.map(([k])=>P[k]));
  if(anchor && anchor.parentNode===wrap) anchor.after(box); else wrap.prepend(box);
  show(cur);
}
const _htHome=home;
home=function(){ const r=_htHome.apply(this,arguments); try{ if(CUR_TAB==="home") homeTabs(); }catch(e){ console.warn("ana sayfa sekmeleri",e); } return r; };

/* ---------- yeni sürüm denetimi (ana ekrana eklenen uygulama eski sürümde kalmasın) ---------- */
(function(){
  if(!/^https?:$/.test(location.protocol)) return;
  try{ if(DEMO || !/github\.io$|localhost|127\.0\.0\.1/.test(location.hostname)) return; }catch(e){}
  const base=location.origin+location.pathname;
  const t0=Date.now(); let lastCheck=0, shown=false;
  async function remoteBuild(){
    const r=await fetch(base+"?vc="+Date.now(),{cache:"no-store"}); if(!r.ok||!r.body) return null;
    const rd=r.body.getReader(), dec=new TextDecoder(); let txt="";
    while(txt.length<20000){ const {done,value}=await rd.read(); if(done) break; txt+=dec.decode(value,{stream:true});
      const m=txt.match(/<meta name="tepsi-build" content="([^"]+)"/); if(m){ try{ rd.cancel(); }catch(e){} return m[1]; } if(/<\/head>/i.test(txt)) break; }
    try{ rd.cancel(); }catch(e){} return null; }
  function go(){ try{ if(typeof fbFlush==="function") fbFlush(); }catch(e){} setTimeout(()=>location.replace(base+"?v="+Date.now()+location.hash),400); }
  function banner(v){ if(shown) return; shown=true;
    const b=h("div",{class:"upd-banner",role:"status"}, h("span",null,"🔄 Yeni sürüm hazır ("+v+")"), h("button",{class:"btn sm",onclick:go},"Güncelle"), h("button",{class:"upd-x","aria-label":"Kapat",onclick:()=>{ b.remove(); try{ sessionStorage.setItem("tepsi.updx",v); }catch(e){} }},"✕"));
    document.body.append(b); }
  async function check(){ const now=Date.now(); if(now-lastCheck<60000) return; lastCheck=now;
    let v=null; try{ v=await remoteBuild(); }catch(e){ return; }
    const mt=document.querySelector('meta[name="tepsi-build"]'); const nz=x=>String(x||"").replace(/^sürüm\s*/,"").replace(/[\s-]+/g,"").toLowerCase();
    const mine=(mt&&mt.content)||BUILD_ID; if(!v || nz(v)===nz(mine)) return;
    try{ if(sessionStorage.getItem("tepsi.updx")===v) return; }catch(e){}
    let tried=null; try{ tried=sessionStorage.getItem("tepsi.upd"); }catch(e){}
    if(tried===v) return;   /* bu sürüm için zaten yenilendi; döngüye girme */
    if(Date.now()-t0<20000){ try{ sessionStorage.setItem("tepsi.upd",v); }catch(e){} go(); return; }
    banner(v); }
  setTimeout(check,2500);
  document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible") check(); });
  setInterval(check,10*60000);
})();
/* ---------- boot ---------- */
let ckOk=true; try{ ckOk=!!localStorage.getItem("tepsi.ck"); }catch(e){}
if(!gateOk() || (FB.want && !ckOk)) gateScreen(); else if(FB.want && !accSaved()) accountScreen(); else home();
if(FB.want) fbBoot();
initNet();
})();

