
{
const $=s=>document.querySelector(s), kopya=o=>JSON.parse(JSON.stringify(o));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const norm=s=>String(s).trim().replace(/\s+/g,' ').replace(/İ/g,'I').toLowerCase().replace(/ı/g,'i');
const yid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
/* Misafir: kayıtlara izni olmayan kişi. Örnek programla dener, yazdıkları ayrı adla kendi telefonunda kalır */
let misafir=false;
const onek=()=>misafir?'ant.misafir.':'ant.';
const oku=(k,d)=>{try{return JSON.parse(localStorage.getItem(onek()+k))??d}catch{return d}};
/* window.yerli yalnızca iPhone uygulamasında vardır (Antrenman iPhone/kaynak/yerli.js) */
const yerli=window.yerli||null;
const yazL=(k,v)=>{try{localStorage.setItem(onek()+k,JSON.stringify(v))}catch{}if(yerli){yerli.yaz();if(k==='dinlen')yerli.dinlen(v)}};
if(yerli)yerli.hata=v=>{const m='Kayıt telefona yazılamadı. Telefonda biraz yer açıp uygulamayı açık tut.';if(v?hata!==m:hata===m){hata=v?m:'';uyar()}};
const sayi=s=>{const t=String(s).replace(',','.').trim();if(!t)return null;const n=parseFloat(t);return isFinite(n)&&n>=0?n:null};
const goster=n=>n==null?'':String(n).replace('.',',');
const tarih=t=>new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:new Date(t).getFullYear()===new Date().getFullYear()?undefined:'numeric'});
const TIK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" aria-hidden="true"><path d="M4 12.5l5.5 5.5L20 6.5"/></svg>';

/* ---- veri: sunucu kopyası (S) + henüz gitmemiş değişiklikler (out) ---- */
let S={program:{},antrenman:{},agri:{},plan:{},...oku('S',{})}, out=oku('out',{}), A=oku('aktif',{}), sure=oku('sure',90), bitisD=oku('dinlen',0);
let db=null, yerel=!window.claude, canli=yerel, yukleniyor=!yerel, hata='', mesgul=false;
let sekme='ant', gun=null, ekran='ana', hid=null, si=-1, duzen=false, gecTur='har', ara='', elle=false, pgun=null, psec=new Set(), pkop=false, pay0=0, F=null, E=null;

const hepsi=k=>{const r={...S[k]};for(const p in out){const[c,i]=p.split('/');if(c===k){if(out[p])r[i]=out[p];else delete r[i]}}return r};
const gunler=()=>Object.entries(hepsi('program')).map(([id,g])=>({...g,id})).sort((a,b)=>a.sira-b.sira);
const antlar=()=>Object.entries(hepsi('antrenman')).map(([id,a])=>({...a,id})).sort((a,b)=>b.t-a.t);
/* Güne göre plan: plan/<yıl-ay-gün>. Hazır gün seçildiyse hareketler programdan okunur, değiştirilince o güne kopyalanır */
const ymd=t=>{const d=new Date(t),i=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+i(d.getMonth()+1)+'-'+i(d.getDate())};
const gunT=y=>{const[a,b,c]=y.split('-').map(Number);return new Date(a,b-1,c)};
const BLG={gogus:'Göğüs',kanat:'Sırt',sirt:'Sırt',bel:'Sırt',omuz:'Omuz',arkakol:'Kol',onkol:'Kol',kalca:'Bacak',onbacak:'Bacak',arkabacak:'Bacak',baldir:'Bacak',karin:'Karın'};
const bolge=ad=>BLG[Model.bul(norm(ad))?.k[0]]||'Diğer';
function planAd(hs){const m={};let t=0;hs.forEach(h=>{const b=bolge(h.ad);m[b]=(m[b]||0)+h.set;t+=h.set});const e=Object.entries(m).sort((a,b)=>b[1]-a[1])[0];return e&&e[0]!=='Diğer'&&e[1]>t/2?e[0]+' günü':'Planım'}
function planGun(y){const p=hepsi('plan')[y];if(!p)return null;const k=p.kaynak&&gunler().find(x=>x.id===p.kaynak),hs=p.hareketler||k?.hareketler||[];if(!hs.length)return null;return{id:'plan-'+y,tarih:y,kaynak:p.kaynak||'',ad:k?.ad||p.ad||planAd(hs),odak:gunT(y).toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'})+' için planın',sira:0,hareketler:hs}}
const gunBul=id=>id?.startsWith('plan-')?planGun(id.slice(5)):gunler().find(x=>x.id===id)||null;
function koy(k,id,v){out[k+'/'+id]=v;yazL('out',out);gonder()}
let tekrarT=0;
async function gonder(){
  if(mesgul)return; if(!yerel&&!db)return;
  mesgul=true;
  try{
    for(let p;(p=Object.keys(out)[0]);){
      const v=out[p],[c,i]=p.split('/');
      if(!yerel){const d=db.doc(p);v?await d.set(v):await d.delete()}
      if(v)S[c][i]=v;else delete S[c][i];
      if(out[p]===v)delete out[p];
      yazL('S',S);yazL('out',out);
    }
    if(hata){hata='';uyar()}
  }catch(e){
    hata=e?.code==='quota_exceeded'?'Kayıt alanı dolu. Eski antrenmanlardan bazılarını silmen gerekiyor.':'Bağlantı yok. Kayıtların telefonda duruyor, bağlantı gelince gönderilecek.';
    uyar();clearTimeout(tekrarT);tekrarT=setTimeout(gonder,8000);
  }
  mesgul=false;
}
addEventListener('online',gonder);
function uyar(){const u=$('#uyari');u.hidden=!hata&&!misafir;u.firstElementChild.textContent=hata||'Deneme görünümü, örnek programla açıldı. Girdiklerin yalnızca bu telefonda kalır.'}
let misafirT=null;
function misafirOl(){if(misafir||Object.keys(S.program).length)return Promise.resolve(misafir);return misafirT??=fetch('ornek.json').then(x=>x.json()).then(p=>{if(Object.keys(S.program).length)return false;misafir=yerel=canli=true;yukleniyor=false;hata='';S={antrenman:{},agri:{},plan:{},program:p,...oku('S',{})};out=oku('out',{});A=oku('aktif',{});sure=oku('sure',90);bitisD=oku('dinlen',0);gun=null;uyar();ciz();gonder();return true}).catch(()=>{misafirT=null;return false})}
async function baglan(){
  if(yerel){ciz();return gonder()}
  const sureT=setTimeout(()=>{if(misafir)return;yukleniyor=false;hata='Kayıtlara henüz ulaşılamadı. Girdiğin setler telefonda saklanıyor.';uyar();ciz()},Object.keys(S.program).length?10000:5000);
  db=await claude.use('db');if(misafir)return;
  if(!db){clearTimeout(sureT);if(await misafirOl())return;yukleniyor=false;hata='Kayıtlara ulaşılamadı. Girdiğin setler şimdilik yalnızca bu telefonda.';uyar();return ciz()}
  const hazir={};
  const dinle=(k,q)=>q.onSnapshot(s=>{
    if(misafir)return;
    if(s.metadata.fromCache&&s.empty)return;
    const once=JSON.stringify(hepsi(k)),y={};s.docs.forEach(d=>y[d.id]=d.data());S[k]=y;yazL('S',S);
    if(!s.metadata.fromCache){hazir[k]=1;if(hazir.program&&hazir.antrenman&&!canli){clearTimeout(sureT);canli=true;yukleniyor=false;hata='';uyar();gonder();return ertele()}}
    if(JSON.stringify(hepsi(k))!==once)ertele();
  },async e=>{clearTimeout(sureT);if(misafir||/permission|denied|forbidden/i.test((e?.code||'')+' '+(e?.message||''))&&await misafirOl())return;yukleniyor=false;canli=false;hata='Kayıtlarla bağlantı koptu. Sayfayı yeniden aç.';uyar();ertele()});
  dinle('plan',db.collection('plan'));
  dinle('agri',db.collection('agri'));
  dinle('program',db.collection('program'));
  dinle('antrenman',db.collection('antrenman').orderBy('t','desc').limit(1000));
}
/* Yazarken ekranı yeniden kurma, klavye kapanmasın */
let bekle=false;
const yaziyor=()=>/^(INPUT|SELECT)$/.test(document.activeElement?.tagName)&&$('#ekran').contains(document.activeElement);
function ertele(){if(yaziyor())bekle=true;else ciz()}
document.addEventListener('focusout',()=>setTimeout(()=>{if(bekle&&!yaziyor()){bekle=false;ciz()}},250));

/* ---- geçmiş ---- */
const setYaz=(s,b)=>b==='sn'?(s.kg?goster(s.kg)+'×':'')+goster(s.tekrar)+' sn':(s.kg?goster(s.kg)+'×':'')+goster(s.tekrar);
function gecmis(ad,haric){const n=norm(ad),r=[];for(const a of antlar())if(a.id!==haric)for(const k of a.kayit)if(norm(k.ad)===n)r.push({t:a.t,gun:a.gunAd,...k});return r}
function tumHareketler(){const m=new Map(),e=a=>{if(a&&!m.has(norm(a)))m.set(norm(a),a)};gunler().forEach(g=>g.hareketler.forEach(h=>{e(h.ad);(h.alt||[]).forEach(e)}));antlar().forEach(a=>a.kayit.forEach(k=>e(k.ad)));return[...m.values()].sort((a,b)=>a.localeCompare(b,'tr'))}

/* ---- gelişim: seri, rekor, haftalık set ---- */
const haftaB=t=>{const b=new Date(t);return new Date(b.getFullYear(),b.getMonth(),b.getDate()-(b.getDay()+6)%7).getTime()};
const birHafta=(t,n)=>{const d=new Date(t);d.setDate(d.getDate()+7*n);return d.getTime()};
/* Haftada en çok bir gün kaçırmak seriyi bozmaz */
function seri(){const g=gunler().length,az=Math.max(1,g-1),m={};antlar().forEach(a=>{const h=haftaB(a.t);(m[h]??=new Set()).add(new Date(a.t).toDateString())});const bu=haftaB(Date.now()),n=m[bu]?.size||0;let k=n>=az?1:0;for(let h=birHafta(bu,-1);(m[h]?.size||0)>=az;h=birHafta(h,-1))k++;return{bu:n,hedef:g,az,k}}
/* Ağırlıkla tekrarı tek sayıda birleştirir (Epley) */
const guc=(s,b)=>b==='sn'||!s.kg?(s.kg?0:s.tekrar||0):s.kg*(1+Math.min(s.tekrar||0,20)/30);
function kupalar(){const m={},r=[];for(const a of antlar().reverse())for(const k of a.kayit){const n=norm(k.ad),kg=k.setler.some(s=>s.kg),x=kg?k.setler.filter(s=>s.kg):k.setler;if(!x.length)continue;const e=x.reduce((p,q)=>guc(q,k.birim)>guc(p,k.birim)?q:p),v=guc(e,k.birim),o=n+(kg?'|kg':'');if(m[o]!=null&&v>m[o]*1.0001)r.push({t:a.t,ad:k.ad,s:e,b:k.birim});m[o]=Math.max(m[o]||0,v)}return r.reverse()}
const temel=ad=>/press|squat|row|barfiks|pull-?up|pulldown|deadlift|thrust|dips|good morning/i.test(ad);
function kasSet(kayitlar){const r={};for(const[ad,n]of kayitlar){const m=Model.bul(norm(ad));if(!m)continue;m.k.forEach(k=>r[k]=(r[k]||0)+n);m.i.forEach(k=>r[k]=(r[k]||0)+n/2)}return r}
const yuv=(x,b=2.5)=>Math.max(b,Math.round(x/b)*b);

/* ---- etkin antrenman ---- */
function temizle(){let d=0;for(const g in A)if(Date.now()-(A[g].son||0)>12*36e5){delete A[g];d=1}if(d)yazL('aktif',A)}
function aktif(g){return A[g]??={id:yid(),t:0,son:Date.now(),secim:{},kayit:{}}}
const secili=(g,h)=>{const s=A[g]?.secim[h.id];return s&&(h.alt||[]).some(x=>norm(x)===norm(s))?s:h.ad};
function setler(g,h){const ad=secili(g,h),k=A[g]?.kayit[h.id+'|'+norm(ad)];return k?k.setler:Array.from({length:h.set},()=>({kg:null,tekrar:null,ok:false}))}
function yazSetler(g,h,s){const ad=secili(g,h),a=aktif(g);const k=h.id+'|'+norm(ad);a.kayit[k]={...a.kayit[k],ad,ana:h.ad,birim:h.birim||'',hs:h.set,tk:h.tekrar,setler:s};a.son=Date.now()}
function esitle(gid){
  const a=A[gid],g=gunBul(gid);if(!a||!g)return;
  const sira=k=>{const i=g.hareketler.findIndex(h=>h.id===k.split('|')[0]);return i<0?99:i};
  const kayit=Object.keys(a.kayit).sort((x,y)=>sira(x)-sira(y)).map(k=>{const v=a.kayit[k];const y={ad:v.ad,ana:v.ana,birim:v.birim,setler:v.setler.filter(s=>s.ok).map(s=>({kg:s.kg,tekrar:s.tekrar}))};for(const f of['pay','hs','tk'])if(v[f]!=null)y[f]=v[f];return y}).filter(k=>k.setler.length);
  if(kayit.length&&!a.t)a.t=Date.now();
  yazL('aktif',A);
  if(kayit.length)koy('antrenman',a.id,{gunId:gid,gunAd:g.ad,t:a.t,kayit,...(g.kaynak?{kaynak:g.kaynak}:{})});
  else if(hepsi('antrenman')[a.id])koy('antrenman',a.id,null);
}
function onerilen(){const g=gunler(),ac=Object.keys(A).find(k=>A[k].t&&gunBul(k));if(ac)return ac;const l=antlar(),b=planGun(ymd(Date.now()));if(b&&!l.some(a=>a.gunId===b.id))return b.id;if(!g.length)return null;const s=l.find(a=>g.some(x=>x.id===(a.kaynak||a.gunId)));if(!s)return g[0].id;const i=g.findIndex(x=>x.id===(s.kaynak||s.gunId));return g[(i+1)%g.length].id}

/* ---- öneri, zorluk ve ağrı (kurallar.js) ---- */
const agrilar=ad=>Object.entries(hepsi('agri')).map(([id,v])=>({...v,id})).filter(x=>norm(x.ad)===norm(ad));
const agriBugun=(g,ad)=>{const b=new Date();b.setHours(0,0,0,0);return agrilar(ad).filter(x=>x.t>=b.getTime()&&x.gunId===g)};
const atladi=(g,h)=>!!A[g]?.atla?.[h.id];
const adimKg=(g,ad)=>(bolge(ad)==='Diğer'?altMi(g):bolge(ad)==='Bacak')&&!/dumbbell|dambıl/i.test(ad)?5:2.5;
/* Ağrı bildirilen antrenmandan sonraki ilk antrenmanda ağırlık artmaz */
function oneri(g,h,ad,haric,simdi=Date.now()){const l=gecmis(ad,haric);return Kurallar.oner({ad,set:h.set,tekrar:h.tekrar,birim:h.birim||'',adim:adimKg(g,ad),agriSonrasi:!!l[0]&&agrilar(ad).some(x=>x.t>=l[0].t)},h.birim==='sn'?l.map(k=>({...k,pay:2})):l,simdi)}
const PAY=['Hiç yapamazdım','1 tekrar','2 tekrar','3 ve üstü'];

/* ---- çizim ---- */
const OK={sol:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',sag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'};
const altMi=g=>/lower|alt|bacak/i.test(g?.ad||'')||!!g?.tarih&&!g.kaynak&&g.hareketler.filter(h=>bolge(h.ad)==='Bacak').length*2>g.hareketler.length;
const hedef=h=>`${h.set} set, ${h.birim==='sn'?h.tekrar+' saniye':h.tekrar+' tekrar'}`;
const biten=(g,h)=>setler(g.id,h).filter(x=>x.ok).length, tamam=(g,h)=>atladi(g.id,h)||setler(g.id,h).every(x=>x.ok);
const altTekrar=h=>{const n=parseInt(h.tekrar,10);return n?String(n):''};
/* Kutuda görünecek öneri: önceki set, geçen antrenman, yoksa hedefin altı */
function yer(s,son,i,alan,h,on){if(alan==='kg'){for(let j=i-1;j>=0;j--)if(s[j].kg!=null)return goster(s[j].kg);if(on.loadG&&(on.action==='INCREASE'||on.action==='RESUME_LIGHTER'))return goster(on.loadG/1000)}else if(son)return goster(on.tekrarlar[Math.min(i,on.tekrarlar.length-1)]);const o=son?.setler[Math.min(i,(son?.setler.length||1)-1)];if(o&&o[alan]!=null)return goster(o[alan]);return alan==='tekrar'?altTekrar(h):''}
/* Süper set grubu: birbirine bağlı hareketlerin sıra numaraları */
function grup(hs,i){let a=i,b=i;while(a>0&&hs[a-1].ss)a--;while(b<hs.length-1&&hs[b].ss)b++;return[a,b]}
const res=ad=>`<div class="res" data-res="${esc(ad)}"></div>`;
const resim={};let resT=0;
function resimler(){clearTimeout(resT);const l=[...document.querySelectorAll('[data-res]:empty')];if(!l.length||ekran==='oyn')return;
  const el=l[0],ad=el.dataset.res,n=norm(ad);
  (n in resim?Promise.resolve():Model.resim(n).then(u=>resim[n]=u||'').catch(()=>resim[n]=null)).then(()=>{
    document.querySelectorAll('[data-res]:empty').forEach(e=>{if(norm(e.dataset.res)===n)e.innerHTML=resim[n]?`<img alt="" src="${resim[n]}">`:'<!--yok-->'});
    document.querySelectorAll('[data-res]:empty').forEach(e=>{if(norm(e.dataset.res)===n)e.removeAttribute('data-res')});
    if(resim[n]===null){delete resim[n];return}
    resT=setTimeout(resimler,10)})}
function ciz(){
  temizle();const gs=gunler();
  if(!gunBul(gun)){gun=onerilen();if(ekran==='oyn'||ekran==='gun')ekran='ana'}
  if(sekme==='ant'&&ekran==='ana'&&!elle)gun=onerilen();
  const g=gunBul(gun),oy=sekme==='ant'&&ekran==='oyn'&&g;
  document.body.className=(sekme==='ant'&&ekran==='ana'?'giris ':'')+(oy?'':'navli');
  say();$('nav').hidden=!!oy||sekme==='ant'&&ekran==='plsec';
  document.querySelectorAll('nav button').forEach(b=>b.dataset.v===sekme?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  if(sekme==='gec')return cizGecmis();
  if(ekran==='oyn'&&g)return cizOyn(g);
  if(ekran==='plan')cizPlan();else if(ekran==='plsec')cizPlSec();else if(ekran==='gun'&&g)cizGun(g);else cizAna(gs);
  resimler()}
const GUNK=g=>{const v={};g.hareketler.forEach(h=>{const m=Model.bul(norm(secili(g.id,h)));if(!m)return;m.k.forEach(k=>v[k]=(v[k]||0)+h.set);m.i.forEach(k=>v[k]=(v[k]||0)+h.set/2)});const e=Object.entries(v).sort((a,b)=>b[1]-a[1]),mx=e[0]?.[1]||0,k=e.filter(x=>x[1]>=Math.max(3,mx*.4)).map(x=>x[0]);return{k,i:e.map(x=>x[0]).filter(x=>!k.includes(x))}};
const dakika=g=>Math.max(5,Math.round(g.hareketler.reduce((t,h,i,l)=>t+h.set*(40+(h.ss?15:sure)),300)/300)*5);
const birles=l=>l.length>1?l.slice(0,-1).join(', ')+' ve '+l[l.length-1]:l[0]||'';
function cizAna(gs){
  const b=new Date(),pzt=haftaB(Date.now()),gn=t=>new Date(t).toDateString(),al=antlar(),yap=new Set(al.map(a=>gn(a.t))),buh=new Set(al.filter(a=>a.t>=pzt).map(a=>a.kaynak||a.gunId));
  const hf=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'].map((x,i)=>{const d=new Date(pzt);d.setDate(d.getDate()+i);const v=yap.has(d.toDateString());return`<div class="${v?'var ':''}${gn(b)===gn(d)?'bug':''}">${x}<b>${d.getDate()}</b>${v?TIK:'<i></i>'}</div>`}).join('');
  const o=onerilen(),g=gunBul(gun)||gunBul(o),pg=planGun(ymd(Date.now()))||(g?.tarih?g:null);
  if(!g&&yerli){$('#ekran').innerHTML=`<section class="vit"><h1 class="uz" style="font-size:min(19vw,104px)">Antrenman</h1><div id="vitrin" data-durum="bekle"><img alt="" src="sporcu/afis1.webp"></div><div class="valt"><div class="w"><b>Programını seçerek başla</b><p>Hazır program haftada 4 gün. Günleri ve hareketleri sonra değiştirebilirsin.</p><button class="btn" data-a="hazirpr">Hazır programla başla</button></div></div></section><div class="w"><button class="btn iki" data-a="gunekle">Kendi günümü oluşturayım</button><button class="btn iki" data-a="yukle" style="margin-top:10px">Yedekten yükle</button><p class="not">Uygulama sağlık tavsiyesi vermez. Bir rahatsızlığın varsa ya da uzun süredir spor yapmadıysan önce hekimine danış.</p></div>`;return}
  if(!g){$('#ekran').innerHTML=`<div class="w ust"><h1>Antrenman</h1><p class="bos">${yukleniyor?'Programın yükleniyor…':'Programda henüz gün yok.'}</p>${canli?'<button class="btn renk" data-a="gunekle">İlk günü ekle</button>':yukleniyor?'':'<button class="btn renk" data-a="misafir">Örnek programla dene</button>'}</div>`;return}
  const q=seri(),kp=kupalar(),ks=GUNK(g),hs=g.hareketler,st=hs.reduce((t,h)=>t+h.set,0),ac=!!A[g.id]?.t,ad=k=>Model.KAS[k].replace(/ \(.*/,'').toLocaleLowerCase('tr'),isim=birles(ks.k.slice(0,4).map(ad));
  const eski=$('#vitrin canvas');
  $('#ekran').innerHTML=`<section class="vit"><div class="w vust"><span>${b.toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'})}</span>${q.k?`<span>${q.k} haftalık seri</span>`:''}</div>
  <h1 class="${g.ad.length>8?'uz':''}">${esc(g.ad)}</h1><div id="vitrin" data-durum="${eski?'':'bekle'}"><img alt="" src="sporcu/afis${altMi(g)?2:1}.webp"></div>
  <div class="valt"><div class="w"><b>${esc(isim.charAt(0).toLocaleUpperCase('tr')+isim.slice(1))}</b><p>${hs.length} hareket, ${st} set, yaklaşık ${dakika(g)} dakika</p><div class="ikb"><button class="btn" data-a="${hs.length?'basla':'gun'}" data-v="${esc(g.id)}">${!hs.length?'Hareket ekle':ac?'Antrenmana devam et':'Antrenmana başla'}</button><button class="btn pln" data-a="ptak">Planla</button></div></div></div></section>
  <div class="w"><div class="gsec" role="group" aria-label="Antrenman günü">${pg?`<button data-a="gsec" data-v="${pg.id}" aria-pressed="${pg.id===g.id}">Bugün<small>${esc(al.some(a=>a.gunId===pg.id)?'yapıldı':pg.ad)}</small></button>`:''}${gs.map(x=>`<button data-a="gsec" data-v="${esc(x.id)}" aria-pressed="${x.id===g.id}">${esc(x.ad)}<small>${A[x.id]?.t?'sürüyor':x.id===o?'sırada':buh.has(x.id)?'yapıldı':x.hareketler.length+' hareket'}</small></button>`).join('')}</div>
  <div class="ab"><h2>Planım</h2><button data-a="ptak">Takvim</button></div><p class="not" style="margin-top:2px">Güne dokun, o gün ne yapacağını seç.</p>${planSerit()}
  <div class="ab"><h2>Hareketler</h2><button data-a="gun" data-v="${esc(g.id)}">Listele ve düzenle</button></div>
  <div class="kay2">${hs.map(h=>{const a=secili(g.id,h);return`<button data-a="ac" data-h="${esc(h.id)}">${res(a)}<b>${esc(a)}</b><small>${esc(h.set+' × '+h.tekrar+(h.birim==='sn'?' sn':''))}</small></button>`}).join('')}</div>
  <div class="ab"><h2>Bu hafta ${q.bu}/${q.hedef}</h2><button data-a="gelis">Gelişimim</button></div><div class="hafta" style="margin:10px 0 0">${hf}</div>
  ${kp[0]?`<div class="kupa" style="border:0;margin-top:10px">${KUPA}<div><b>Son rekorun: ${esc(kp[0].ad)}</b><span>${kp[0].s.kg?goster(kp[0].s.kg)+' kg ile '+goster(kp[0].s.tekrar)+' tekrar':goster(kp[0].s.tekrar)+(kp[0].b==='sn'?' saniye':' tekrar')}, ${tarih(kp[0].t)}</span></div></div>`:''}
  ${canli?'<button class="btn iki" data-a="gunekle">Yeni gün ekle</button>':''}</div>`;
  if(eski)$('#vitrin').prepend(eski);
  Model.vitrin($('#vitrin'),ks.k,[],altMi(g))}
const gunAdi=y=>{const f=Math.round((gunT(y)-gunT(ymd(Date.now())))/864e5);return f===0?'Bugün':f===1?'Yarın':gunT(y).toLocaleDateString('tr-TR',{weekday:'long'})};
function planSerit(){const b=new Date();return`<div class="pls">${Array.from({length:14},(_,i)=>{const y=ymd(new Date(b.getFullYear(),b.getMonth(),b.getDate()+i)),p=planGun(y);return`<button class="${p?'v':''}" data-a="plan" data-v="${y}" aria-label="${gunT(y).toLocaleDateString('tr-TR',{day:'numeric',month:'long'})}, ${p?esc(p.ad):'plan yok'}">${gunAdi(y)}<b>${gunT(y).getDate()}</b><em>${p?esc(p.ad):'+ Seç'}</em></button>`}).join('')}</div>`}
/* Bir günün planı: hazır gün seç ya da hareketleri tek tek kur */
function cizPlan(){
  const p=planGun(pgun),bug=pgun===ymd(Date.now()),gs=gunler().filter(g=>g.hareketler.length);
  $('#ekran').innerHTML=`<div class="w ust"><button class="geri" data-a="ana">‹ Günler</button><h1>${gunT(pgun).toLocaleDateString('tr-TR',{day:'numeric',month:'long'})}</h1><p class="not">${gunAdi(pgun)}${p?', '+esc(p.ad)+`, <span id="pltop">${planTop(p)}</span>`:''}</p>
  ${p?`${p.hareketler.map(h=>`<div class="plh" data-ph="${esc(h.id)}">${res(h.ad)}<b>${esc(h.ad)}</b><button data-a="plsil" aria-label="${esc(h.ad)} hareketini çıkar">✕</button><div class="plk2">${['set','tekrar'].map(f=>`<div><button data-a="pladim" data-f2="${f}" data-v="-1" aria-label="${f==='set'?'Set':'Tekrar'} azalt">−</button><span><b>${esc(h[f])}</b>${f==='set'?'set':h.birim==='sn'?'saniye':'tekrar'}</span><button data-a="pladim" data-f2="${f}" data-v="1" aria-label="${f==='set'?'Set':'Tekrar'} artır">+</button></div>`).join('')}</div></div>`).join('')}
  <button class="btn iki" data-a="plekle">+ Hareket ekle</button>${bug?`<button class="btn renk" data-a="plbasla">${A[p.id]?.t?'Antrenmana devam et':'Antrenmana başla'}</button>`:''}<div class="setd" style="margin-top:12px"><button data-a="plkop">Başka güne de koy</button><button data-a="plbos">Bu günü boşalt</button></div>`
  :`<button class="btn renk" data-a="plekle">Hareketleri kendim seçeyim</button>${gs.length?`<section class="blm"><h2>Hazır günlerinden seç</h2>${gs.map(g=>`<button class="sat" data-a="plhaz" data-v="${esc(g.id)}"><b>${esc(g.ad)}</b><span>${g.hareketler.length} hareket, ${esc(g.hareketler.slice(0,3).map(h=>h.ad).join(', '))}…</span></button>`).join('')}</section>`:''}`}</div>`}
const planTop=p=>`${p.hareketler.length} hareket, ${p.hareketler.reduce((t,h)=>t+h.set,0)} set`;
/* Seçilebilecek hareketler: programdakiler, kayıtlardakiler ve gösterimi olan diğerleri */
function kitaplik(){const l=tumHareketler(),v=new Set(l.map(a=>Model.bul(norm(a))));for(const n in Model.H)if(!v.has(Model.H[n]))l.push(n.replace(/(^|[\s-])(\S)/g,(_,a,b)=>a+b.toUpperCase()));return l}
function cizPlSec(){
  const var0=new Set((planGun(pgun)?.hareketler||[]).map(h=>norm(h.ad))),m={};kitaplik().filter(a=>!var0.has(norm(a))).forEach(a=>(m[bolge(a)]??=[]).push(a));
  $('#ekran').innerHTML=`<div class="w ust"><button class="geri" data-a="plan" data-v="${pgun}">‹ Geri</button><h1>Hareket seç</h1><p class="not">Yapacaklarına dokun. Set ve tekrarı sonra ayarlarsın.</p><input id="plara" type="search" placeholder="Hareket ya da bölge ara" aria-label="Hareket ara" autocomplete="off" style="margin-top:12px">
  ${['Göğüs','Sırt','Omuz','Kol','Bacak','Karın','Diğer'].filter(b=>m[b]).map(b=>`<section class="blm" data-blm><h2>${b}</h2>${m[b].map(a=>{const x=Model.bul(norm(a));return`<button class="hs" data-a="plisa" data-ad="${esc(a)}" data-s="${esc(norm(a+' '+b+' '+(x?.n||'')))}" aria-pressed="${psec.has(a)}">${res(a)}<div><b>${esc(a)}</b>${x?`<span>${esc(x.n)}</span>`:''}</div><i class="kt">${TIK}</i></button>`}).join('')}</section>`).join('')}
  <button class="btn iki" id="plyaz" data-a="plyaz" hidden></button></div><div class="sabit"><div class="w"><button class="btn renk" id="plson" data-a="plson"></button></div></div>`;plSay()}
function plSay(){const b=$('#plson');b.disabled=!psec.size;b.textContent=psec.size?psec.size+' hareketi ekle':'Hareket seç'}
function plSuz(v){const n=norm(v);let k=0;document.querySelectorAll('[data-blm]').forEach(b=>{let c=0;b.querySelectorAll('[data-s]').forEach(x=>{x.hidden=!x.dataset.s.includes(n);if(!x.hidden)c++});b.hidden=!c;k+=c});const y=$('#plyaz');y.hidden=!!k||!n;y.textContent=`Listede yok, “${v.trim()}” diye ekle`;y.dataset.ad=v.trim()}
/* Set ve tekrarın ilk hâli programdan gelir */
function planH(ad){const n=norm(ad);for(const g of gunler())for(const h of g.hareketler){const l=[h.ad,...(h.alt||[])];if(l.some(x=>norm(x)===n))return{id:yid(),ad,set:h.set,tekrar:h.tekrar,birim:h.birim||'',not:'',ss:false,alt:l.filter(x=>norm(x)!==n)}}const sn=/plank/.test(n);return{id:yid(),ad,set:3,tekrar:sn?'45-60':'10-12',birim:sn?'sn':'',not:'',ss:false,alt:[]}}
const planYaz=(y,kaynak,hs)=>koy('plan',y,hs.length?{ad:planAd(hs),kaynak:kaynak||'',hareketler:hs}:null);
function planTakvim(){const b=new Date(),i=new Date(b.getFullYear(),b.getMonth()+pay0,1),n=new Date(i.getFullYear(),i.getMonth()+1,0).getDate(),bg=ymd(b);
  ac(`<div class="dk"><h2>${pkop?'Hangi güne koyayım?':'Gün seç'}</h2>${kapatB}</div><div class="ab" style="margin-top:10px"><button data-a="pay0" data-v="-1" aria-label="Önceki ay" ${pay0<=0?'disabled':''}>‹ Önceki</button><b>${i.toLocaleDateString('tr-TR',{month:'long',year:'numeric'})}</b><button data-a="pay0" data-v="1" aria-label="Sonraki ay">Sonraki ›</button></div><div class="tak">${['Pt','Sa','Ça','Pe','Cu','Ct','Pz'].map(x=>`<span>${x}</span>`).join('')}${'<i></i>'.repeat((i.getDay()+6)%7)}${Array.from({length:n},(_,j)=>{const y=ymd(new Date(i.getFullYear(),i.getMonth(),j+1)),p=planGun(y);return`<button class="${p?'pl':'pv'} ${y===bg?'bug':''}" data-a="ptgun" data-v="${y}" ${y<bg||pkop&&y===pgun?'disabled':''} aria-label="${j+1}${p?', '+esc(p.ad):''}">${j+1}</button>`}).join('')}</div><p class="not">Mavi günlerde planın var.${pkop?' Onlara dokunursan plan değişir.':''}</p>`)}
function cizGun(g){
  const hs=g.hareketler,ac=hs.some(h=>biten(g,h));
  $('#ekran').innerHTML=`<div class="w ust"><button class="geri" data-a="ana">‹ Günler</button><div class="bas"><h1>${esc(g.ad)}</h1><button class="dz" ${g.tarih?`data-a="plan" data-v="${g.tarih}"`:'data-a="duzen"'}>${duzen?'Bitti':'Düzenle'}</button></div><p class="not">${esc(g.odak)}</p>
  ${hs.length&&!duzen&&!ac?'<p class="isin"><b>Önce ısın:</b> 5 dakika tempolu yürü ya da bisiklet çevir. Büyük hareketlerin ısınma setleri kendi ekranında yazıyor.</p>':''}${hs.map((h,i)=>{const[a,b]=grup(hs,i),ad=duzen?h.ad:secili(g.id,h),m=Model.bul(norm(ad)),n=biten(g,h),t=setler(g.id,h).length;return`${a!==b&&i===a?'<div class="ss">Süper set: bu '+(b-a+1)+' hareketi art arda yap</div>':''}<div data-h="${esc(h.id)}"><${duzen?'div':'button data-a="ac"'} class="hs">${res(ad)}<div><b>${esc(ad)}</b>${m?`<span>${esc(m.n)}</span>`:''}<span>${esc(hedef(h))}</span></div>${duzen?'':`<em>${atladi(g.id,h)?'atlandı':n===t?TIK:n?n+'/'+t:''}</em>`}</${duzen?'div':'button'}>
  ${duzen?`<div class="duz"><button data-a="tasi" data-v="-1" ${i?'':'disabled'} aria-label="Yukarı taşı">↑</button><button data-a="tasi" data-v="1" ${i<hs.length-1?'':'disabled'} aria-label="Aşağı taşı">↓</button><button data-a="hduz" style="flex:2">Değiştir</button><button data-a="hsil">Sil</button></div>`:''}</div>`}).join('')||'<p class="bos">Bu günde hareket yok. Düzenle ile ekleyebilirsin.</p>'}
  ${duzen?`<button class="btn" data-a="hekle">Hareket ekle</button><button class="btn iki" data-a="gunduz">Gün adını değiştir</button><button class="btn iki" data-a="gunsil">${esc(g.ad)} gününü sil</button>`:hs.length?`<div style="height:72px"></div><div class="sabit" style="bottom:calc(57px + env(safe-area-inset-bottom,0px));padding-bottom:10px"><div class="w"><button class="btn renk" data-a="basla">${ac?'Devam et':'Antrenmana başla'}</button>${ac?'<button class="btn iki" data-a="bitir">Bitir</button>':''}</div></div>`:''}</div>`}
function oynDurum(g){const hs=g.hareketler;let i=hs.findIndex(h=>h.id===hid);if(i<0){i=0;hid=hs[0].id;si=-1}const h=hs[i],s=setler(g.id,h);if(si<0||si>=s.length){si=s.findIndex(x=>!x.ok);if(si<0)si=s.length-1}return{hs,i,h,s}}
function cizOyn(g){
  if(!g.hareketler.length){ekran='gun';return cizGun(g)}
  const{hs,i,h}=oynDurum(g),ad=secili(g.id,h),m=Model.bul(norm(ad)),[a,b]=grup(hs,i),alt=h.alt||[];
  $('#ekran').innerHTML=`<div data-h="${esc(h.id)}"><div class="w" style="padding-top:env(safe-area-inset-top,0px)"><div class="par" id="par"></div><div class="oust"><button data-a="liste">‹ Liste</button><span>Hareket ${i+1} / ${hs.length}<small id="gecen"></small></span><button data-a="hgec" data-ad="${esc(ad)}">Geçmiş</button></div></div>
  ${m?`<div class="sahne" id="sahne" data-durum="Model yükleniyor…"><button data-a="cevir">Çevir</button><button data-a="oynat">${Model.oynuyor()?'Durdur':'Oynat'}</button></div><p id="altyazi">${esc(m.c[0])}</p>`:`<div class="sahne" style="height:90px;min-height:0" data-durum="Bu hareketin gösterimi henüz yok."></div>`}
  <div class="w"><div class="ad"><h1>${esc(ad)}</h1>${m?`<p>${esc(m.n)}</p>`:''}<p class="hdf">${esc(hedef(h))}${h.not?', '+esc(h.not):''}</p>${a!==b?`<p>Süper set: ${esc(hs.slice(a,b+1).filter(x=>x!==h).map(x=>secili(g.id,x)).join(' ve '))} ile art arda yap.</p>`:''}</div>
  <div id="panel"></div>
  ${m?`<section class="blm"><h2>Nasıl yapılır</h2><ol>${m.y.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p class="dik"><b>Dikkat:</b> ${esc(m.x)}</p><button class="btn iki" data-a="form" data-ad="${esc(ad)}">Formumu kontrol et</button></section>
  <section class="blm"><h2>Çalışan kaslar</h2><p class="kas">${m.k.map(k=>`<span><i></i>${Model.KAS[k]}</span>`).join('')}${m.i.map(k=>`<span class="y"><i></i>${Model.KAS[k]} (yardımcı)</span>`).join('')}</p></section>`:''}
  <section class="blm"><h2>Yerine başka hareket yap</h2><p class="not" style="margin:0 0 10px">Ana hareket programda kalır. Seçimin yalnızca bugün için geçerli. Hareket ağrı yapıyorsa zorlama, buradan başka birini seç. Ağrı geçmiyorsa doktora görün.</p><div class="sec">${[h.ad,...alt].map((x,j)=>`<button data-a="sec" data-ad="${esc(x)}" aria-pressed="${norm(x)===norm(ad)}">${esc(x)}${j?'':' (ana)'}</button>`).join('')}<button class="ek" data-a="altekle">+ Alternatif ekle</button></div></section></div>
  <div class="sabit"><div class="w"><button class="yan" data-a="git" data-v="-1" aria-label="Önceki hareket" ${i?'':'disabled'}>${OK.sol}</button><button class="btn renk" id="tikb" data-a="tik"></button><button class="yan" data-a="git" data-v="1" aria-label="Sonraki hareket" ${i<hs.length-1?'':'disabled'}>${OK.sag}</button></div></div></div>`;
  panel(g);if(m)Model.goster($('#sahne'),norm(ad))}
/* Yalnız set bölümünü yeniler, model ve kaydırma yerinde kalır */
function panel(g){
  const{hs,i,h,s}=oynDurum(g),x=s[si],ad=secili(g.id,h),son=gecmis(ad,A[g.id]?.id)[0],sn=h.birim==='sn';
  const on=oneri(g,h,ad,A[g.id]?.id),ab=agriBugun(g.id,ad),pay=A[g.id]?.kayit[h.id+'|'+norm(ad)]?.pay;
  $('#par').innerHTML=hs.map((y,j)=>`<i class="${tamam(g,y)?'t':j===i?'s':''}"></i>`).join('');
  const kgs=son?son.setler.filter(y=>y.kg).map(y=>y.kg):[],enk=kgs.length?Math.max(...kgs):0,tm=temel(ad)&&!sn;
  const isin=tm&&si===0&&!x.ok&&!s.some(y=>y.ok)?(/barfiks|pull-?up|dips/i.test(ad)?'<b>Isınma:</b> Asıl setten önce ağırlık takmadan ya da destekle birkaç kolay tekrar yap. Bunu kaydetme.':enk>=15?`<b>Isınma setleri:</b> ${goster(yuv(enk*.5))} kg ile 8 tekrar, ${goster(yuv(enk*.75))} kg ile 4 tekrar. Bunları kaydetme.`:'<b>Isınma:</b> Asıl setten önce hafif bir ağırlıkla 8-10 tekrar yap. Bunu kaydetme.'):'';
  const al=(f,j)=>`<input id="g${f}${j}" data-f="${f}" data-j="${j}" inputmode="${f==='kg'?'decimal':'numeric'}" autocomplete="off" aria-label="${j+1}. set ${f==='kg'?'ağırlık':sn?'saniye':'tekrar'}" value="${goster(s[j][f])}" placeholder="${yer(s,son,j,f,h,on)||'0'}">`,ar=sn?5:1;
  $('#panel').innerHTML=`<div class="tb"><div class="tr bs"><span>Set</span><span>Geçen sefer</span><span>kg</span><span>${sn?'saniye':'tekrar'}</span><span></span></div>${s.map((y,j)=>`<div class="tr ${y.ok?'ok ':''}${j===si?'akt':''}" data-sat="${j}"><b>${j+1}</b><span class="on">${son?.setler[j]?esc(setYaz(son.setler[j],son.birim)):'yok'}</span>${al('kg',j)}${al('tekrar',j)}<button class="tk" data-a="tikj" data-v="${j}" aria-pressed="${y.ok}" aria-label="${j+1}. seti ${y.ok?'geri al':'yaptım'}">${TIK}</button><div class="st"><button data-a="adim" data-f2="kg" data-v="-2.5" aria-label="Ağırlığı 2,5 azalt">−2,5 kg</button><button data-a="adim" data-f2="kg" data-v="2.5" aria-label="Ağırlığı 2,5 artır">+2,5 kg</button><button data-a="adim" data-f2="tekrar" data-v="-${ar}">−${ar}${sn?' sn':' tekrar'}</button><button data-a="adim" data-f2="tekrar" data-v="${ar}">+${ar}${sn?' sn':' tekrar'}</button></div></div>`).join('')}</div><div id="plaka"></div>
  ${son?'':'<p class="gecs">Bu hareketi ilk kez kaydediyorsun. Rahat bir ağırlıkla başla.</p>'}
  ${atladi(g.id,h)?'<p class="gecs">Bu hareketi bugün atladın.<button data-a="atlageri">Geri al</button></p>':''}
  ${ab.length?`<p class="ipucu">Bugün bu harekette ağrı bildirdin. Devam etme, aşağıdan başka bir hareket seç ya da atla.</p><p class="gecs" style="margin-top:4px">Yanlışlıkla mı bastın?<button data-a="agrigeri">Bildirimi sil</button></p>`:son?`<p class="ipucu">${esc(Kurallar.cumle(on,sn))}</p>`:''}
  ${!sn&&s.every(y=>y.ok)?`<p class="gecs">${pay==null?'Son setin zorluğunu yazmadın.':'Son sette kalan gücün: '+PAY[pay].toLocaleLowerCase('tr')+'.'}<button data-a="paysor">${pay==null?'Yaz':'Değiştir'}</button></p>`:''}
  ${isin?`<p class="isin">${isin}</p>`:sn?'':'<p class="gecs">Seti, 1-2 tekrar daha yapabilecekken bitir.</p>'}
  <div class="setd"><button data-a="setart">+ Set ekle</button>${s.length>1?'<button data-a="setaz">− Set çıkar</button>':''}<button data-a="agri">Ağrım var</button></div>`;
  plaka(ad);
  tikYaz(g)}
/* Barlı harekette her yana takılacak plakalar (20 kg bar) */
const PLK=[[25,'#d3202a',44],[20,'#1d57c9',44],[15,'#f1c40f',38],[10,'#1f9d4d',32],[5,'#e9ebee',24],[2.5,'#3a3f45',20],[1.25,'#9aa1a9',16]];
function plaka(ad){const e=$('#plaka'),m=Model.bul(norm(ad)),n=$('#gkg'+si);if(!e)return;const w=n&&sayi(n.value||n.placeholder);if(!m?.d.includes('bar')||!w||w<20){e.innerHTML='';return}
  let k=(w-20)/2;const l=[];for(const p of PLK)while(k>=p[0]-.001){l.push(p);k-=p[0]}
  e.innerHTML=`<div class="plk"><div aria-hidden="true"><u></u>${l.map(p=>`<i style="height:${p[2]}px;background:${p[1]}"></i>`).join('')}<u style="width:10px"></u></div><span>${l.length?`Her yana ${l.map(p=>goster(p[0])).join(' + ')} kg`:'Boş bar'}${k>.01?`, ${goster(Math.round(k*200)/100)} kg eksik kalır`:l.length?', bar 20 kg':''}</span></div>`}
function tikYaz(g){const{hs,s}=oynDurum(g),x=s[si],t=$('#tikb'),hepsiT=hs.every(y=>tamam(g,y));t.dataset.a=hepsiT?'bitir':x.ok?'tikgeri':'tik';t.textContent=hepsiT?'Antrenmanı bitir':x.ok?`${si+1}. setin işaretini kaldır`:`✓ ${si+1}. seti yaptım`}
/* Set bitince sıradaki yeri bul: süper sette öbür harekete, yoksa sonraki sete geç */
function ilerle(g){
  const{hs,i}=oynDurum(g),[a,b]=grup(hs,i),bos=j=>atladi(g.id,hs[j])?-1:setler(g.id,hs[j]).findIndex(x=>!x.ok);let e=null;
  for(let j=a;j<=b;j++){const k=bos(j);if(k>=0&&(!e||k<e[1]))e=[j,k]}
  if(!e)for(let n=1;n<=hs.length&&!e;n++){const j=(b+n)%hs.length,k=bos(j);if(k>=0){const[c,d]=grup(hs,j);e=[j,k];for(let q=c;q<=d;q++){const z=bos(q);if(z>=0&&z<e[1])e=[q,z]}}}
  const ayniTur=e&&e[0]>i&&e[0]<=b;
  if(!e){panel(g);return tost('Bütün hareketler tamam. Antrenmanı bitirebilirsin.')}
  if(!ayniTur)basla(hs.slice(a,b+1).some(x=>temel(secili(g.id,x)))?30:0);
  si=e[1];if(e[0]===i)return panel(g);
  hid=hs[e[0]].id;cizOyn(g);scrollTo(0,0);if(!(e[0]>=a&&e[0]<=b))tost('Sıradaki: '+secili(g.id,hs[e[0]]))}
function cizGecmis(){
  $('#ekran').innerHTML=`<div class="w ust"><div class="bas"><h1>Geçmiş</h1>${yerli?'<button class="dz" data-a="ayar">Ayarlar</button>':''}</div><div class="seg"><button data-a="tur" data-v="har" aria-pressed="${gecTur==='har'}">Hareketler</button><button data-a="tur" data-v="ant" aria-pressed="${gecTur==='ant'}">Antrenmanlar</button><button data-a="tur" data-v="gel" aria-pressed="${gecTur==='gel'}">Gelişim</button></div>${gecTur==='har'?`<input id="ara" type="search" placeholder="Hareket ara" aria-label="Hareket ara" value="${esc(ara)}">`:''}<div id="liste"></div></div>`;
  liste()}
const KUPA='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 3h10v2h4v3a5 5 0 0 1-4.6 5A5 5 0 0 1 13 15.9V18h3v3H8v-3h3v-2.1A5 5 0 0 1 7.6 13 5 5 0 0 1 3 8V5h4zm0 4H5v1a3 3 0 0 0 2 2.8zm10 0v3.8A3 3 0 0 0 19 8V7z"/></svg>';
const KAYNAK=[['Kas başına haftada 12-20 set çoğu kişi için yeterli görünüyor. Bu ekranda 10 set alt çizgidir.','https://pmc.ncbi.nlm.nih.gov/articles/PMC8884877','Haftalık set sayısı, sistematik derleme (2022)'],['Setler arasında 60 saniyeden uzun dinlenmek kas gelişimi için küçük bir üstünlük sağlıyor, 90 saniyeden sonrası pek fark ettirmiyor. Dinlenme sayacı bu yüzden 90 saniyeyle başlar, büyük hareketlerde güç kaybetme diye 30 saniye ekler.','https://pubmed.ncbi.nlm.nih.gov/39205815/','Dinlenme süresi, meta-analiz (2024)'],['Kas gelişimi, setler tükenmeye yakın bittiğinde artıyor. Güç için tükenmek gerekmiyor. Setleri 1-2 tekrar pay bırakarak bitirme önerisi buradan geliyor.','https://doi.org/10.1007/s40279-024-02069-2','Tükenmeye yakınlık, meta-regresyon (2024)'],['Ağırlığı artırmak da tekrarı artırmak da işe yarıyor. Uygulama önce tekrarı, sonra ağırlığı artırmanı ister.','https://pubmed.ncbi.nlm.nih.gov/36199287/','Ağırlık ya da tekrar artırma, deney (2022)'],['Isınmada o hareketin hafif setlerini yapmak yeterli olabilir.','https://pmc.ncbi.nlm.nih.gov/articles/PMC8449772','Kısa sürede verimli antrenman, derleme (2021)'],['Kas başına haftada 10-25 set ve 2-3 gün, setler arası 1-3 dakika dinlenme öneriyor. Kas haritası fikri de Ağırsağlam uygulamasından geldi.','https://www.agirsaglam.com/antrenman-rehberi/','Ağırsağlam antrenman rehberi'],['Hareketi doğru yapmak en zor kısım, düzenli kalmayı ise seri ve kupa kolaylaştırıyor. Form kontrolü, seri ve kupalar buradan geldi.','https://www.youtube.com/watch?v=bSAFYJfSroo','Barış Okan Belovacıklı, spor uygulamaları değerlendirmesi (Literat)']];
function gelisim(){
  const bas=haftaB(Date.now()),yap=kasSet(antlar().filter(a=>a.t>=bas).flatMap(a=>a.kayit.map(k=>[k.ad,k.setler.length]))),pl=kasSet(gunler().flatMap(g=>g.hareketler.map(h=>[h.ad,h.set]))),q=seri(),kp=kupalar(),y=n=>goster(Math.round(n*2)/2),mx=Math.max(24,...Object.values(pl),...Object.values(yap));
  return`<section class="blm" style="margin-top:4px"><h2>Haftalık seri: ${q.k}</h2><p class="not">Haftada en az ${q.az} gün antrenman yaparsan seri devam eder. Bu hafta ${q.bu} gün yaptın.</p></section>
  <section class="blm"><h2>Kas başına set, bu hafta</h2><p class="not">Koyu çubuk yaptığın, açık çubuk programındaki set. Dikey çizgi 10 seti gösterir. Yardımcı kaslar yarım set sayılır.</p>${Object.keys(Model.KAS).filter(k=>pl[k]||yap[k]).sort((a,b)=>(pl[b]||0)-(pl[a]||0)).map(k=>`<div class="kbar"><p><b>${Model.KAS[k]}</b><span>${y(yap[k]||0)} / ${y(pl[k]||0)} set</span></p><div><i style="width:${(pl[k]||0)/mx*100}%"></i><i style="width:${(yap[k]||0)/mx*100}%"></i><u style="left:${10/mx*100}%"></u></div></div>`).join('')}</section>
  <section class="blm"><h2>Rekor kupaları: ${kp.length}</h2>${kp.slice(0,30).map(k=>`<div class="kupa">${KUPA}<div><b>${esc(k.ad)}</b><span>${k.s.kg?goster(k.s.kg)+' kg ile '+goster(k.s.tekrar)+' tekrar':goster(k.s.tekrar)+(k.b==='sn'?' saniye':' tekrar')}, ${tarih(k.t)}</span></div></div>`).join('')||'<p class="not">Bir harekette önceki en iyi setini geçtiğinde burada kupa kazanırsın.</p>'}</section>
  <section class="blm"><h2>Bu öneriler neye dayanıyor</h2><ul class="kay">${KAYNAK.map(([a,u,b])=>`<li>${a}<br><a href="${u}" target="_blank" rel="noopener">${b}</a></li>`).join('')}</ul></section>`}
let ay=0;
function takvim(){const b=new Date(),i=new Date(b.getFullYear(),b.getMonth()+ay,1),n=new Date(i.getFullYear(),i.getMonth()+1,0).getDate(),bos=(i.getDay()+6)%7,m={};antlar().forEach(a=>m[new Date(a.t).toDateString()]=a);
  return`<div class="ab" style="margin-top:0"><button data-a="ayn" data-v="-1" aria-label="Önceki ay">‹ Önceki</button><h2>${i.toLocaleDateString('tr-TR',{month:'long',year:'numeric'})}</h2><button data-a="ayn" data-v="1" aria-label="Sonraki ay" ${ay>=0?'disabled':''}>Sonraki ›</button></div><div class="tak">${['Pt','Sa','Ça','Pe','Cu','Ct','Pz'].map(x=>`<span>${x}</span>`).join('')}${'<i></i>'.repeat(bos)}${Array.from({length:n},(_,j)=>{const t=new Date(i.getFullYear(),i.getMonth(),j+1).toDateString(),a=m[t],c=t===b.toDateString()?'bug':'';return a?`<button class="${c}" data-a="antac" data-v="${esc(a.id)}" aria-label="${j+1}, ${esc(a.gunAd)}">${j+1}</button>`:`<i class="${c}">${j+1}</i>`}).join('')}</div>`}
function liste(){
  if(gecTur==='gel'){$('#liste').innerHTML=gelisim();return}
  if(gecTur==='har'){
    const r=tumHareketler().filter(a=>norm(a).includes(norm(ara))).map(a=>({a,s:gecmis(a)[0]})).sort((x,y)=>(y.s?.t||0)-(x.s?.t||0));
    $('#liste').innerHTML=r.map(({a,s})=>`<button class="sat" data-a="hgec" data-ad="${esc(a)}"><b>${esc(a)}</b><span>${s?tarih(s.t)+': '+esc(s.setler.map(x=>setYaz(x,s.birim)).join(', ')):'Henüz kayıt yok'}</span></button>`).join('')||'<p class="bos">Bu adla hareket bulunamadı.</p>';
  }else $('#liste').innerHTML=takvim()+antlar().slice(0,200).map(a=>`<button class="sat" data-a="antac" data-v="${esc(a.id)}"><b>${esc(a.gunAd)}, ${tarih(a.t)}</b><span>${ozet(a)}</span></button>`).join('')||'<p class="bos">Henüz antrenman yok. İlk setini işaretlediğinde burada görünecek.</p>';
}
const ozet=a=>{const st=a.kayit.flatMap(k=>k.birim==='sn'?[]:k.setler),v=st.reduce((t,s)=>t+(s.kg||0)*(s.tekrar||0),0);return`${a.kayit.length} hareket, ${a.kayit.reduce((t,k)=>t+k.setler.length,0)} set${v?', toplam '+Math.round(v).toLocaleString('tr-TR')+' kg':''}`};

/* ---- pencereler ---- */
const dlg=$('#dlg'),kapatB='<button data-a="kapat">Kapat</button>';
function ac(h){const t=$('#tost');document.body.append(t);dlg.innerHTML=`<div class="d">${h}</div>`;if(!dlg.open)dlg.showModal();if(!t.hidden)dlg.append(t);dlg.scrollTop=0}
function hareketAc(ad){
  const r=gecmis(ad),kgli=r.some(x=>x.setler.some(s=>s.kg)),en=x=>Math.max(0,...x.setler.map(s=>(kgli?s.kg:s.tekrar)||0)),son=r.slice(0,8).reverse(),mx=Math.max(1,...son.map(en)),rek=Math.max(0,...r.map(en));
  ac(`<div class="dk"><h2>${esc(ad)}</h2>${kapatB}</div>${r.length?`<p class="not">En yüksek: ${goster(rek)} ${kgli?'kg':r[0].birim==='sn'?'saniye':'tekrar'}. Sütunlar her antrenmandaki en ${kgli?'ağır seti':'iyi seti'} gösterir.</p><div class="graf">${son.map(x=>`<div>${goster(en(x))}<i style="height:${en(x)/mx*110}px"></i>${new Date(x.t).getDate()}.${new Date(x.t).getMonth()+1}</div>`).join('')}</div>${r.slice(0,100).map(x=>`<div class="sat"><b>${esc(x.setler.map(s=>setYaz(s,x.birim)).join(', '))}</b><span>${tarih(x.t)}, ${esc(x.gun)}</span></div>`).join('')}`:'<p class="bos">Bu hareket için henüz kayıt yok.</p>'}`)}
function antAc(id){
  const a=hepsi('antrenman')[id];if(!a)return;E={id,a:kopya(a)};const d=new Date(a.t),iki=n=>String(n).padStart(2,'0');
  ac(`<div class="dk"><h2>${esc(a.gunAd)}</h2>${kapatB}</div><label>Tarih<input type="date" id="etarih" value="${d.getFullYear()}-${iki(d.getMonth()+1)}-${iki(d.getDate())}"></label>
  ${a.kayit.map((k,i)=>`<h3 style="font-size:22px;margin-top:22px">${esc(k.ad)}</h3>${k.setler.map((s,j)=>`<div class="set" style="grid-template-columns:18px 1fr 1fr" data-k="${i}" data-j="${j}"><b>${j+1}</b><input data-e="kg" inputmode="decimal" aria-label="Ağırlık" placeholder="kg" value="${goster(s.kg)}"><input data-e="tekrar" inputmode="numeric" aria-label="Tekrar" placeholder="${k.birim==='sn'?'saniye':'tekrar'}" value="${goster(s.tekrar)}"></div>`).join('')}`).join('')}
  <p class="not">Solda ağırlık, sağda tekrar. Tekrarı boş bırakılan set silinir.</p><button class="btn" data-a="antkaydet">Değişiklikleri kaydet</button><button class="btn iki" data-a="antsil">Antrenmanı sil</button>`)}
function payAc(h,ad){F={gid:gun,k:h.id+'|'+norm(ad)};ac(`<div class="dk"><h2>${esc(ad)} bitti</h2>${kapatB}</div><p style="font-size:18px;margin:10px 0 0">Son sette kaç tekrar daha yapabilirdin?</p><div class="pay">${['0','1','2','3+'].map((x,i)=>`<button data-a="pay" data-v="${i}" aria-label="${PAY[i]}">${x}</button>`).join('')}</div><p class="not">Bir dahaki ağırlığını buna göre öneriyorum.</p><button class="btn iki" data-a="kapat">Emin değilim</button>`)}
function agriAc(h){ac(`<div data-h="${esc(h.id)}"><div class="dk"><h2>Ne hissediyorsun?</h2>${kapatB}</div>${[['emergency','Göğüs ağrısı, baş dönmesi ya da nefes darlığı'],['sharp','Keskin ya da artan ağrı, uyuşma'],['joint','Eklemde ya da tek noktada ağrı'],['muscle','Kasım yandı ya da yoruldu']].map(([v,y])=>`<button class="btn iki" data-a="agritur" data-v="${v}" style="margin-top:10px">${y}</button>`).join('')}</div>`)}
function agriSonuc(g,h,v){const u=Kurallar.uyari[v],ad=secili(gun,h),d=[h.ad,...(h.alt||[])].filter(x=>norm(x)!==norm(ad)&&!agriBugun(gun,x).length);
  ac(`<div data-h="${esc(h.id)}"><div class="dk"><h2>${esc(u.title)}</h2>${kapatB}</div><p style="font-size:17px">${esc(u.text)}</p>${v==='joint'?d.map(x=>`<button class="btn iki" data-a="sec" data-ad="${esc(x)}" style="margin-top:10px">${esc(x)} yap</button>`).join('')+'<button class="btn" data-a="atla">Bu hareketi atla</button>':v==='muscle'?'<button class="btn" data-a="kapat">Tamam</button>':'<button class="btn" data-a="agribit">Antrenmanı bitir</button>'}</div>`)}
/* Biten antrenmanın hareketleri için bir sonraki sefer */
function sonraki(o){const g=gunBul(o.gunId)||{ad:o.gunAd};return o.kayit.map(k=>{const h={set:k.hs||k.setler.length,tekrar:k.tk||'10',birim:k.birim},d=oneri(g,h,k.ad,null,Math.max(Date.now(),o.t)+7*864e5);return`<div class="sonr"><b>${esc(k.ad)}</b><span>${d.reason==='AFTER_PAIN'?'ağrı vardı, artırma':esc(Kurallar.kisa(d,k.birim==='sn'))}</span></div>`}).join('')}
/* ---- ayarlar ve yedek (yalnız iPhone uygulaması) ---- */
function ayarAc(){ac(`<div class="dk"><h2>Ayarlar</h2>${kapatB}</div><p class="not">Kayıtların yalnızca bu telefonda. Telefon değiştirirken ya da uygulamayı silmeden önce yedek al.</p><button class="btn" data-a="yedek">Yedek al</button><button class="btn iki" data-a="yukle" style="margin-top:10px">Yedekten yükle</button>
  <button class="sat" data-a="gizli" style="margin-top:14px"><b>Gizlilik</b><span>Hangi bilgi nerede duruyor</span></button><button class="sat" data-a="saglik"><b>Sağlık uyarısı</b><span>Antrenmana başlamadan oku</span></button><button class="sat" data-a="silsor"><b>Bütün verileri sil</b><span>Program, planlar ve geçmiş</span></button>`)}
const GIZLI=['Antrenmanların, planların, ağırlıkların ve ağrı bildirimlerin yalnızca bu telefonda saklanır. Uygulama bunları bize ya da başkasına göndermez.','Uygulamada hesap, reklam ve izleme yok.','iPhone yedeğin açıksa kayıtların telefonunun yedeğine de girer. Bunu telefonunun ayarlarından yönetirsin.','“Yedek al” dediğinde kayıtların bir dosyaya yazılır. Dosyanın nereye gideceğini sen seçersin.','Bildirim izni yalnızca dinlenme süresinin bittiğini haber vermek için kullanılır.','Ayarlar’daki “Bütün verileri sil” düğmesi kayıtlarını telefondan kaldırır. Aldığın yedek dosyalarını kendin silersin.'];
const SAGLIK=['Bu uygulama antrenmanını yazman ve düzenlemen içindir. Hastalık teşhis etmez, tedavi önermez.','Ağırlık önerileri önceki kayıtlarından basit kurallarla hesaplanır. Kendini iyi hissetmiyorsan öneriye uyma, ağırlığı azalt.','Kalp ya da tansiyon rahatsızlığın, sakatlığın veya hamileliğin varsa başlamadan önce hekimine danış.','Göğüs ağrısı, bayılma ya da ciddi nefes darlığında antrenmanı bırak ve 112’yi ara.'];
const bilgiAc=(b,l)=>ac(`<div class="dk"><h2>${b}</h2>${kapatB}</div>${l.map(x=>`<p>${x}</p>`).join('')}<button class="btn iki" data-a="ayar">Geri</button>`);
function tamVeri(){return{program:hepsi('program'),antrenman:hepsi('antrenman'),agri:hepsi('agri'),plan:hepsi('plan')}}
function yedekCoz(m){let d;try{d=JSON.parse(m)}catch{return null}
  const v=d?.uygulama==='antrenman-defteri'&&d.veri;if(!v||d.surum>1)return null;
  const o=x=>x&&typeof x==='object'&&!Array.isArray(x),say0=x=>x==null||typeof x==='number'&&isFinite(x)&&x>=0,met=x=>typeof x==='string'&&x.length<300;
  const har=l=>Array.isArray(l)&&l.every(h=>o(h)&&met(h.id)&&met(h.ad)&&Number.isInteger(h.set)&&h.set>0&&h.set<=12&&met(String(h.tekrar))&&(h.alt==null||Array.isArray(h.alt)&&h.alt.every(met)));
  for(const k of['program','antrenman','agri','plan']){v[k]??={};if(!o(v[k])||!Object.values(v[k]).every(o))return null}
  if(!Object.values(v.program).every(g=>met(g.ad)&&har(g.hareketler)))return null;
  if(!Object.entries(v.plan).every(([k,p])=>/^\d{4}-\d\d-\d\d$/.test(k)&&(p.hareketler==null||har(p.hareketler))))return null;
  if(!Object.values(v.agri).every(x=>met(x.ad)&&typeof x.t==='number'))return null;
  if(!Object.values(v.antrenman).every(a=>typeof a.t==='number'&&met(a.gunAd)&&Array.isArray(a.kayit)&&a.kayit.every(k=>met(k.ad)&&Array.isArray(k.setler)&&k.setler.every(s=>o(s)&&say0(s.kg)&&say0(s.tekrar)))))return null;
  return{program:v.program,antrenman:v.antrenman,agri:v.agri,plan:v.plan}}
function veriKoy(v){S=v;out={};A={};yazL('S',S);yazL('out',out);yazL('aktif',A);bitisD=0;yazL('dinlen',0);gun=null;ekran='ana';sekme='ant';elle=false;duzen=false;dlg.close();ciz();say();scrollTo(0,0)}
function formBak(ad){const m=Model.bul(norm(ad)),on=/raise|fly|pec deck|upright|barfiks|pull-?up|pulldown|shoulder|omuz/i.test(m.n+ad+Object.keys(Model.H).find(k=>Model.H[k]===m));
  ac(`<div class="dk"><h2>Formumu kontrol et</h2>${kapatB}</div><p class="not">Telefonu ${on?'tam karşına':'yan tarafına'} koy, bir setini videoya çek. Sonra videoyu buradaki modelle karşılaştır ve gördüklerini işaretle. İnsan yaparken doğru sanır, videoda yanlışı görür.</p>${[...m.y,m.x].map(x=>`<label class="cek"><input type="checkbox" data-fk>${esc(x)}</label>`).join('')}<button class="btn" data-a="formbit">Sonucu gör</button><p id="fsonuc" class="ipucu" role="status" hidden></p>`)}
function form(){
  const h=F.h;ac(`<div class="dk"><h2>${F.yeni?'Hareket ekle':'Hareketi değiştir'}</h2>${kapatB}</div>
  <label>Ana hareket<input id="fad" value="${esc(h.ad)}" autocomplete="off"></label>
  <div class="ikili"><label>Set<input id="fset" inputmode="numeric" value="${h.set}"></label><label>Tekrar<input id="ftek" value="${esc(h.tekrar)}" placeholder="8-10"></label><label>Birim<select id="fbir"><option value="">tekrar</option><option value="sn" ${h.birim==='sn'?'selected':''}>saniye</option></select></label></div>
  <label>Not<input id="fnot" value="${esc(h.not)}" placeholder="Örneğin: ayaklar geniş"></label>
  <label class="cek"><input type="checkbox" id="fss" ${h.ss?'checked':''}>Sonraki hareketle süper set</label>
  <h3 style="font-size:22px;margin-top:18px">Alternatifler</h3>${h.alt.map((a,i)=>`<div class="alt"><span>${esc(a)}</span><button data-a="fana" data-v="${i}">Ana yap</button><button data-a="fsil" data-v="${i}">Sil</button></div>`).join('')}
  <div class="ekle"><input id="falt" placeholder="Alternatif hareket" aria-label="Alternatif hareket" autocomplete="off"><button data-a="fekle">Ekle</button></div>
  <button class="btn" data-a="fkaydet">Kaydet</button>${F.yeni?'':'<p class="not">Ana hareketin adını değiştirirsen eski ağırlıkların Geçmiş ekranında eski adla durur.</p>'}`)}
function formOku(){const h=F.h;h.ad=$('#fad').value.trim();h.set=Math.min(12,Math.max(1,Math.round(sayi($('#fset').value)||3)));h.tekrar=$('#ftek').value.trim()||'10';h.birim=$('#fbir').value;h.not=$('#fnot').value.trim();h.ss=$('#fss').checked;const y=$('#falt').value.trim();if(y&&![h.ad,...h.alt].some(x=>norm(x)===norm(y)))h.alt.push(y)}
function tekAlan(baslik,etiket,islem,deger='',ek=''){ac(`<div class="dk"><h2>${esc(baslik)}</h2>${kapatB}</div><label>${esc(etiket)}<input id="tek" value="${esc(deger)}" autocomplete="off"></label>${ek}<button class="btn" data-a="${islem}">Kaydet</button>`);$('#tek').focus()}
let tostT=0,geri=null;
function tost(m,g){const t=$('#tost');geri=g||null;t.innerHTML=`<span>${esc(m)}</span>${g?'<button data-a="geri">Geri al</button>':''}`;(dlg.open?dlg:document.body).append(t);t.hidden=false;clearTimeout(tostT);tostT=setTimeout(()=>t.hidden=true,g?7000:3500)}
dlg.addEventListener('close',()=>document.body.append($('#tost')));

/* ---- dinlenme ---- */
function basla(ek=0){bitisD=Date.now()+(sure+ek)*1000;yazL('dinlen',bitisD);say()}
let sayK=0;
function say(){const ge=$('#gecen'),at=A[gun]?.t;if(ge)ge.textContent=at&&Date.now()-at>6e4?Math.floor((Date.now()-at)/6e4)+' dakikadır sürüyor':'';const k=Math.ceil((bitisD-Date.now())/1000),d=$('#dinlen');if(k<=0&&sayK>0&&bitisD)yerli?.titre('bitti');sayK=bitisD?k:0;d.hidden=!bitisD||k<-60;document.body.classList.toggle('dinl',!d.hidden);if(d.hidden)return;$('#sayac').textContent=k>0?Math.floor(k/60)+':'+String(k%60).padStart(2,'0'):'Sıradaki set'}
setInterval(say,500);

/* ---- olaylar ---- */
const gunKoy=g=>{if(g.tarih){planYaz(g.tarih,g.kaynak,g.hareketler);return ciz()}const{id,...v}=g;koy('program',id,v);ciz()};
const izin=()=>canli||(tost('Programı değiştirmek için bağlantı gerekiyor. Biraz sonra dene.'),false);
const PROG=new Set(['duzen','altekle','altkaydet','tasi','hduz','hsil','hekle','fkaydet','gunduz','gunekle','gunadkaydet','gunsil']);
const gitE=e=>{ekran=e;ciz();scrollTo(0,0)};
document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-a]');if(!b){if(ev.target===dlg)dlg.close();return}
  if(document.activeElement?.dataset?.f)document.activeElement.blur();
  const a=b.dataset.a,v=b.dataset.v;if(PROG.has(a)&&!izin())return;
  const g=kopya(gunBul(gun)),bh=b.closest('[data-h]')?.dataset.h,hi=g?g.hareketler.findIndex(h=>h.id===bh):-1,h=g?.hareketler[hi];
  const eskiG=g&&kopya(g);
  switch(a){
  case'sekme':sekme=v;duzen=false;if(v==='ant'){ekran='ana';elle=false;gun=onerilen()}ciz();scrollTo(0,0);break;
  case'ana':duzen=false;gitE('ana');break;
  case'gun':gun=v;duzen=false;gitE('gun');break;
  case'liste':gitE('gun');break;
  case'ac':hid=bh;si=-1;gitE('oyn');break;
  case'basla':{const i=g.hareketler.findIndex(x=>!tamam(g,x));hid=g.hareketler[Math.max(0,i)].id;si=-1;gitE('oyn');break}
  case'git':hid=g.hareketler[hi+ +v]?.id||hid;si=-1;gitE('oyn');break;
  case'gsec':gun=v;elle=true;ciz();break;
  case'gelis':sekme='gec';gecTur='gel';ciz();scrollTo(0,0);break;
  case'tikj':si=+v;{const x=setler(gun,h)[si];$('#tikb').dataset.a=x.ok?'tikgeri':'tik';$('#tikb').click()}break;
  case'ayn':ay+=+v;liste();break;
  case'cevir':Model.cevir();break;
  case'oynat':b.textContent=Model.oynat()?'Durdur':'Oynat';break;
  case'duzen':duzen=!duzen;ciz();break;
  case'sec':dlg.close();if(A[gun]?.atla)delete A[gun].atla[h.id];aktif(gun).secim[h.id]=b.dataset.ad;aktif(gun).son=Date.now();yazL('aktif',A);si=-1;ciz();scrollTo(0,0);break;
  case'hgec':hareketAc(b.dataset.ad);break;
  case'form':formBak(b.dataset.ad);break;
  case'formbit':{const k=[...dlg.querySelectorAll('[data-fk]')],n=k.filter(x=>!x.checked).length,p=$('#fsonuc');p.hidden=false;p.textContent=n?`İşaretlemediğin ${n} madde var. Ağırlığı biraz düşür, sonraki sette yalnızca ilk eksiğe odaklan ve yeniden çek.`:'Hepsi tamam. Bu ağırlıkla devam edebilirsin.';p.scrollIntoView({block:'nearest'});break}
  case'adim':{const f=b.dataset.f2,s=kopya(setler(gun,h)),n=$('#g'+f+si),y=Math.max(0,(sayi(n.value||n.placeholder)||0)+ +v);s[si][f]=Math.round(y*100)/100;if(f==='tekrar'&&!y)s[si].ok=false;yazSetler(gun,h,s);esitle(gun);panel(g);break}
  case'tik':{const s=kopya(setler(gun,h)),x=s[si];
    for(const f of['kg','tekrar']){const n=$('#g'+f+si);x[f]=sayi(n.value||n.placeholder)}
    if(!x.kg)x.kg=null;
    if(!x.tekrar)return tost(h.birim==='sn'?'Önce süreyi yaz.':'Önce tekrar sayısını yaz.');
    const ks=kupalar().length;x.ok=true;yerli?.titre('set');if(A[gun]?.atla)delete A[gun].atla[h.id];yazSetler(gun,h,s);esitle(gun);if(h.birim!=='sn'&&s.every(y=>y.ok))payAc(h,secili(gun,h));ilerle(g);if(kupalar().length>ks)tost(`Yeni rekor! ${secili(gun,h)}: ${x.kg?goster(x.kg)+' kg ile ':''}${goster(x.tekrar)} ${h.birim==='sn'?'saniye':'tekrar'}`);break}
  case'tikgeri':{const s=kopya(setler(gun,h));s[si].ok=false;yazSetler(gun,h,s);esitle(gun);panel(g);break}
  case'setart':case'setaz':{const s=kopya(setler(gun,h));if(a==='setart'){s.push({kg:null,tekrar:null,ok:false});si=s.length-1}else{const o=s.pop(),k=h.id;si=-1;if(o.ok)tost('Son set silindi.',()=>{const z=kopya(setler(gun,h));z.push(o);yazSetler(gun,h,z);esitle(gun);if(hid===k)ciz()})}yazSetler(gun,h,s);esitle(gun);panel(g);break}
  case'pay':{const k=A[F.gid]?.kayit[F.k];if(k){k.pay=+v;esitle(F.gid)}dlg.close();if(ekran==='oyn')panel(g);break}
  case'paysor':payAc(h,secili(gun,h));break;
  case'agri':agriAc(h);break;
  case'agritur':if(v!=='muscle'){koy('agri',yid(),{t:Date.now(),ad:secili(gun,h),tur:v,gunId:gun});panel(g)}agriSonuc(g,h,v);break;
  case'agrigeri':agriBugun(gun,secili(gun,h)).forEach(x=>koy('agri',x.id,null));panel(g);break;
  case'atla':{const x=aktif(gun);(x.atla??={})[h.id]=1;x.son=Date.now();yazL('aktif',A);dlg.close();const n=g.hareketler.findIndex((y,i)=>i>hi&&!tamam(g,y)),m=n<0?g.hareketler.findIndex(y=>!tamam(g,y)):n;if(m<0){panel(g);tost('Kalan hareket yok. Antrenmanı bitirebilirsin.')}else{hid=g.hareketler[m].id;si=-1;ciz();scrollTo(0,0);tost(secili(gun,h)+' atlandı.')}break}
  case'atlageri':delete A[gun].atla[h.id];yazL('aktif',A);panel(g);break;
  case'agribit':if(!(A[gun]&&hepsi('antrenman')[A[gun].id])){delete A[gun];yazL('aktif',A);bitisD=0;yazL('dinlen',0);dlg.close();elle=false;gitE('ana');break}
  case'bitir':{const o=A[gun]&&hepsi('antrenman')[A[gun].id];if(!o)return tost('Henüz kaydedilmiş set yok.');delete A[gun];yazL('aktif',A);bitisD=0;yazL('dinlen',0);say();ekran='ana';elle=false;gun=onerilen();ciz();scrollTo(0,0);
    const kn=kupalar().filter(k=>k.t===o.t),st=o.kayit.flatMap(k=>k.setler.map(x=>({...x,b:k.birim}))),tn=Math.round(st.reduce((t,x)=>t+(x.b==='sn'?0:(x.kg||0)*(x.tekrar||0)),0)),dk=Math.round((Date.now()-o.t)/6e4);
    ac(`<div class="dk"><h2>${esc(o.gunAd)} tamam</h2>${kapatB}</div><div class="oz"><div><b>${Math.max(1,dk)}</b>dakika</div><div><b>${st.length}</b>set</div><div><b>${tn.toLocaleString('tr-TR')}</b>kg toplam</div></div>${kn.map(k=>`<div class="kupa">${KUPA}<div><b>${esc(k.ad)}</b><span>Yeni rekor: ${k.s.kg?goster(k.s.kg)+' kg ile ':''}${goster(k.s.tekrar)} ${k.b==='sn'?'saniye':'tekrar'}</span></div></div>`).join('')}<h3 style="font-size:22px;margin-top:18px">Sonraki sefer</h3>${sonraki(o)}<p class="not">${hata||!navigator.onLine?'Kayıtların telefonda, bağlantı gelince gönderilecek.':'Bütün setlerin kaydedildi.'} Bu hafta ${seri().bu}/${seri().hedef} gün.</p><button class="btn renk" data-a="kapat">Tamam</button>`);break}
  case'altekle':F={hid:bh};tekAlan('Alternatif ekle',h.ad+' yerine yapılabilecek hareket','altkaydet','','<p class="not">Ana hareket programda kalır, bunu istediğin gün seçersin.</p>');break;
  case'altkaydet':{const y=$('#tek').value.trim(),q=g.hareketler.find(x=>x.id===F.hid);if(!y||!q)return;q.alt=q.alt||[];if([q.ad,...q.alt].some(x=>norm(x)===norm(y)))return tost('Bu hareket zaten listede.');q.alt.push(y);dlg.close();aktif(gun).secim[q.id]=y;aktif(gun).son=Date.now();yazL('aktif',A);si=-1;gunKoy(g);scrollTo(0,0);break}
  case'tasi':g.hareketler.splice(hi+ +v,0,g.hareketler.splice(hi,1)[0]);gunKoy(g);break;
  case'hsil':g.hareketler.splice(hi,1);gunKoy(g);tost(h.ad+' silindi.',()=>gunKoy(eskiG));break;
  case'hduz':F={h:{not:'',birim:'',ss:false,...kopya(h),alt:h.alt||[]}};form();break;
  case'hekle':F={yeni:true,h:{id:yid(),ad:'',set:3,tekrar:'10-12',birim:'',not:'',ss:false,alt:[]}};form();break;
  case'fekle':formOku();form();$('#falt').scrollIntoView({block:'center'});break;
  case'fsil':formOku();F.h.alt.splice(v,1);form();break;
  case'fana':{formOku();const y=F.h.alt[v];if(F.h.ad)F.h.alt[v]=F.h.ad;else F.h.alt.splice(v,1);F.h.ad=y;form();break}
  case'fkaydet':{formOku();if(!F.h.ad)return tost('Hareketin adını yaz.');F.h.alt=F.h.alt.filter(x=>norm(x)!==norm(F.h.ad));const i=g.hareketler.findIndex(x=>x.id===F.h.id);if(i<0)g.hareketler.push(F.h);else g.hareketler[i]=F.h;dlg.close();gunKoy(g);break}
  case'gunduz':F={gid:gun};tekAlan('Günü değiştir','Gün adı','gunadkaydet',g.ad,`<label>Açıklama<input id="tek2" value="${esc(g.odak)}"></label>`);break;
  case'gunekle':F={};tekAlan('Yeni gün','Gün adı','gunadkaydet','','<label>Açıklama<input id="tek2" placeholder="Örneğin: Perşembe, omuz"></label>');break;
  case'gunadkaydet':{const ad=$('#tek').value.trim(),odak=$('#tek2').value.trim();if(!ad)return tost('Gün adını yaz.');dlg.close();if(F.gid)gunKoy({...g,ad,odak});else{gun=yid();duzen=true;ekran='gun';gunKoy({id:gun,ad,odak,sira:Math.max(0,...gunler().map(x=>x.sira))+1,hareketler:[]});scrollTo(0,0)}break}
  case'gunsil':koy('program',gun,null);duzen=false;gitE('ana');tost(g.ad+' silindi. Geçmişi duruyor.',()=>gunKoy(eskiG));break;
  case'plan':pgun=v;psec.clear();gitE('plan');break;
  case'ptak':pkop=false;pay0=0;planTakvim();break;
  case'plkop':pkop=true;pay0=0;planTakvim();break;
  case'pay0':pay0+=+v;planTakvim();break;
  case'ptgun':dlg.close();if(pkop){const p=planGun(pgun),e=hepsi('plan')[v]||null;if(A['plan-'+v]?.t)return tost('O günün antrenmanı başladı, planı değiştirmedim.');koy('plan',v,kopya(hepsi('plan')[pgun]));tost(gunT(v).toLocaleDateString('tr-TR',{day:'numeric',month:'long'})+': '+p.ad+' eklendi.',()=>{koy('plan',v,e);if(ekran==='plan')ciz()})}else{pgun=v;psec.clear();gitE('plan')}break;
  case'plhaz':koy('plan',pgun,{ad:'',kaynak:v});gitE('plan');break;
  case'plekle':psec.clear();gitE('plsec');break;
  case'plisa':{const x=b.dataset.ad;psec.has(x)?psec.delete(x):psec.add(x);b.setAttribute('aria-pressed',psec.has(x));plSay();break}
  case'plyaz':psec.add(b.dataset.ad);
  case'plson':{const p=planGun(pgun);planYaz(pgun,p?.kaynak,[...(p?kopya(p.hareketler):[]),...[...psec].map(planH)]);psec.clear();gitE('plan');break}
  case'pladim':{const p=planGun(pgun),hs=kopya(p.hareketler),x=hs.find(q=>q.id===b.closest('[data-ph]').dataset.ph),d=+v;if(b.dataset.f2==='set')x.set=Math.min(12,Math.max(1,x.set+d));else{const k=x.birim==='sn'?5:1,n=(String(x.tekrar).match(/\d+/g)||['10']).map(Number);if(n[0]+d*k<1)return;x.tekrar=n.map(q=>q+d*k).join('-')}planYaz(pgun,p.kaynak,hs);b.parentNode.querySelector('b').textContent=x[b.dataset.f2];$('#pltop').textContent=planTop({hareketler:hs});break}
  case'plsil':{const p=planGun(pgun),e=hepsi('plan')[pgun],y=pgun,i=b.closest('[data-ph]').dataset.ph;if(p.hareketler.length===1&&A[p.id]?.t)return tost('Bu antrenman başladı. Son hareketi çıkaramazsın.');planYaz(y,p.kaynak,p.hareketler.map((q,j,l)=>l[j+1]?.id===i?{...q,ss:false}:q).filter(q=>q.id!==i));ciz();tost('Hareket çıkarıldı.',()=>{koy('plan',y,e);ciz()});break}
  case'plbos':{const e=hepsi('plan')[pgun],y=pgun;if(A['plan-'+y]?.t)return tost('Bu antrenman başladı. Önce onu bitir.');koy('plan',y,null);ciz();tost('Gün boşaltıldı.',()=>{koy('plan',y,e);ciz()});break}
  case'plbasla':{gun='plan-'+pgun;elle=false;const q=gunBul(gun),i=q.hareketler.findIndex(x=>!tamam(q,x));hid=q.hareketler[Math.max(0,i)].id;si=-1;gitE('oyn');break}
  case'hazirpr':fetch('ornek.json').then(x=>x.json()).then(p=>veriKoy({...tamVeri(),program:p})).catch(()=>tost('Program açılamadı. Uygulamayı kapatıp yeniden aç.'));break;
  case'ayar':ayarAc();break;
  case'gizli':bilgiAc('Gizlilik',GIZLI);break;
  case'saglik':bilgiAc('Sağlık uyarısı',SAGLIK);break;
  case'yedek':yerli.yedekle(JSON.stringify({uygulama:'antrenman-defteri',surum:1,t:Date.now(),veri:tamVeri()}),'antrenman-yedek-'+ymd(Date.now())+'.json').catch(()=>tost('Yedek dosyası hazırlanamadı. Yeniden dene.'));break;
  case'yukle':{const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.id='yfile';f.hidden=true;$('#yfile')?.remove();document.body.append(f);f.onchange=async()=>{const m=await f.files[0]?.text();f.remove();if(m==null)return;const y=yedekCoz(m);if(!y)return tost('Bu dosya Antrenman yedeği değil ya da bozuk. Kayıtların değişmedi.');F={y};const n=x=>Object.keys(x).length;ac(`<div class="dk"><h2>Yedek yüklensin mi?</h2>${kapatB}</div><p>Yedekte ${n(y.program)} gün ve ${n(y.antrenman)} antrenman var.${n(hepsi('program'))||n(hepsi('antrenman'))?` Telefondaki ${n(hepsi('antrenman'))} antrenman, program ve planların yerine bunlar gelir.`:''}</p><button class="btn" data-a="yuklet">Yedeği yükle</button><button class="btn iki" data-a="kapat" style="margin-top:10px">Vazgeç</button>`)};f.click();break}
  case'yuklet':veriKoy(F.y);tost('Yedek yüklendi.');break;
  case'silsor':ac(`<div class="dk"><h2>Bütün veriler silinsin mi?</h2>${kapatB}</div><p>Programın, planların ve ${antlar().length} antrenman kaydın telefondan silinir. Yedeğin yoksa geri getirilemez.</p><button class="btn" data-a="silhepsi">Hepsini sil</button><button class="btn iki" data-a="ayar" style="margin-top:10px">Vazgeç</button>`);break;
  case'silhepsi':veriKoy({program:{},antrenman:{},agri:{},plan:{}});yerli.yazHemen().then(()=>{yerli.yaz()});tost('Bütün veriler silindi.');break;
  case'misafir':misafirOl().then(x=>x||tost('Örnek program açılamadı. Bağlantını kontrol et.'));break;
  case'tur':gecTur=v;ciz();break;
  case'antac':antAc(v);break;
  case'antkaydet':{const n=E.a;dlg.querySelectorAll('[data-k]').forEach(r=>{const s=n.kayit[r.dataset.k].setler[r.dataset.j];s.kg=sayi(r.querySelector('[data-e=kg]').value);s.tekrar=sayi(r.querySelector('[data-e=tekrar]').value)});n.kayit.forEach(k=>k.setler=k.setler.filter(s=>s.tekrar));n.kayit=n.kayit.filter(k=>k.setler.length);
    const[y,m,d]=$('#etarih').value.split('-').map(Number);if(y){const t=new Date(n.t);t.setFullYear(y,m-1,d);n.t=t.getTime()}
    if(!n.kayit.length)return tost('Bütün setler boş. Silmek için alttaki düğmeyi kullan.');birak(E.id);koy('antrenman',E.id,n);dlg.close();ciz();tost('Değişiklikler kaydedildi.');break}
  case'antsil':{const{id,a:o}=E;birak(id);koy('antrenman',id,null);dlg.close();ciz();tost('Antrenman silindi.',()=>{koy('antrenman',id,o);ciz()});break}
  case'din':sure=Math.min(600,Math.max(15,sure+ +v));yazL('sure',sure);bitisD=Math.max(Date.now(),bitisD)+v*1000;yazL('dinlen',bitisD);say();break;
  case'dinkapat':bitisD=0;yazL('dinlen',0);say();break;
  case'geri':$('#tost').hidden=true;geri?.();break;
  case'kapat':dlg.close();break;
  }
});
/* Geçmişten düzenlenen antrenman artık açık taslak değildir */
function birak(id){for(const g in A)if(A[g].id===id)delete A[g];yazL('aktif',A)}
document.addEventListener('change',ev=>{
  const f=ev.target.dataset.f;if(!f)return;
  const g=gunBul(gun),h=g?.hareketler.find(x=>x.id===hid);if(!h)return;
  const j=+ev.target.dataset.j,s=kopya(setler(gun,h));s[j][f]=sayi(ev.target.value);if(f==='tekrar'&&!s[j].tekrar)s[j].ok=false;
  yazSetler(gun,h,s);esitle(gun);
  /* alttaki boş satırların önerisi de değişsin */
  if(f==='kg'&&s[j].kg!=null)for(let q=j+1;q<s.length&&s[q].kg==null;q++)$('#gkg'+q).placeholder=goster(s[j].kg);
});
document.addEventListener('focusin',ev=>{const j=ev.target.dataset?.j;if(j==null||!ev.target.dataset.f)return;si=+j;ev.target.select();document.querySelectorAll('[data-sat]').forEach(r=>r.classList.toggle('akt',r.dataset.sat===j));const g=gunBul(gun);tikYaz(g);plaka(secili(gun,g.hareketler.find(x=>x.id===hid)))});
document.addEventListener('input',ev=>{if(ev.target.dataset.f==='kg'){const g=gunBul(gun);plaka(secili(gun,g.hareketler.find(x=>x.id===hid)))}if(ev.target.id==='plara')plSuz(ev.target.value);if(ev.target.id==='ara'){ara=ev.target.value;liste()}});
document.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target.matches('input')){if(ev.target.id==='tek')dlg.querySelector('.btn').click();else if(ev.target.id==='falt')dlg.querySelector('[data-a=fekle]').click();else ev.target.blur()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){say();gonder()}});
ciz();baglan();say();
}
