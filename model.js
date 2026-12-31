/* Hareketleri gösteren 3B model.
   Kişi +x yönüne bakar, y yukarı, z yana. Ölçüler metre.
   Bir hareket iki pozdur (A başlangıç, B bitiş):
   p: leğen [x,y]   t: gövde açısı (0 dik, + öne eğik, -90 sırtüstü, 90 yüzüstü)
   el:   h dünya [x,y,z] | hs omuza göre [x,y,dışa] | ht omuza göre gövde ekseninde | hp leğene göre gövde ekseninde
   ayak: a dünya bilek [x,y,z] | as kalçaya göre [x,y,dışa] | a2 öbür ayak    f / f2: ayak açısı
   e: dirseğin baktığı yön   k: dizin baktığı yön   yayK / yayB: kol / bacak yay çizer */
window.Model=(()=>{
const KAS={gogus:'Göğüs',omuz:'Omuz',arkakol:'Arka kol',onkol:'Ön kol (pazı)',kanat:'Kanat',sirt:'Üst sırt',bel:'Bel',karin:'Karın',kalca:'Kalça',onbacak:'Ön bacak',arkabacak:'Arka bacak',baldir:'Baldır'};
const AYAKTA={p:[0,.945],t:3,a:[0,.08,.13],k:[1,0,.15]}, OTUR={p:[0,.53],t:0,a:[.42,.08,.15],k:[.3,1,.1]};
const v=(o,x)=>({...o,...x});
const H={};
/* ---- itişler ---- */
const yatik={p:[0,.53],t:-90,a:[.42,.08,.22],k:[.3,1,.2],e:[.35,-1,1]};
H['bench press']={n:'Düz sehpada barla göğüs itişi',k:['gogus'],i:['arkakol','omuz'],c:['Barı yavaşça göğsüne indir','Yukarı it'],
 y:['Sehpaya uzan, ayaklarını yere sağlam bas, kürek kemiklerini birbirine yaklaştır.','Barı omuzdan biraz geniş tut, göğsünün ortasına kadar yavaşça indir.','Kolların düzleşene kadar yukarı it.'],x:'Barı göğsünden sektirme, belini aşırı kaldırma.',
 A:v(yatik,{hs:[.02,.57,.13]}),B:v(yatik,{hs:[.12,.18,.15]}),s:['sirt','oturak','direk'],d:['bar'],az:48};
H['dumbbell chest press']=v(H['bench press'],{n:'Düz sehpada dambılla göğüs itişi',c:['Dambılları göğüs hizasına indir','Yukarı it'],
 y:['Sehpaya uzan, dambılları göğsünün üstünde tut.','Dirseklerini hafif aşağı çekerek dambılları göğüs hizasına indir.','İkisini birlikte yukarı it, yukarıda çarpıştırma.'],x:'Dirseklerini omuz hizasında tam yana açma, omzunu zorlar.',s:['sirt','oturak'],d:['db:z']});
const egik={p:[0,.55],t:-55,a:[.45,.08,.2],k:[.3,1,.2],e:[.2,-1,.9]};
H['incline dumbbell press']={n:'Eğimli sehpada dambılla üst göğüs itişi',k:['gogus'],i:['omuz','arkakol'],c:['Üst göğsüne doğru indir','Yukarı it'],
 y:['Sehpayı yaklaşık 30 derece kaldır, sırtını tamamen yasla.','Dambılları üst göğsünün yanına yavaşça indir.','Tavana doğru it, kolların düzleşince dur.'],x:'Sehpayı çok dikleştirme, iş göğüsten omza geçer.',
 A:v(egik,{hs:[.03,.58,.02]}),B:v(egik,{hs:[.14,.13,.13]}),s:['sirt','oturak'],d:['db:z'],az:48};
const makG={p:[0,.55],t:-25,a:[.45,.08,.2],k:[.3,1,.2],e:[-.4,-1,.8]};
H['incline chest press']={n:'Makinede üst göğüs itişi',k:['gogus'],i:['omuz','arkakol'],c:['Kolları ileri ve yukarı it','Yavaşça geri getir'],
 y:['Koltuğu, tutacaklar üst göğsünün hizasına gelecek şekilde ayarla.','Sırtını yasla, tutacakları ileri ve yukarı it.','Göğsünde gerilme hissedene kadar yavaşça geri getir.'],x:'Omuzlarını öne çıkarma, sırtın hep yaslı kalsın.',
 A:v(makG,{hs:[.17,.06,.12]}),B:v(makG,{hs:[.5,.25,.02]}),s:['sirt','oturak'],d:['kol:-.55,1.5,.42','sap:z'],az:50};
const omz=v(OTUR,{t:-6,e:[.1,-1,.4]});
H['shoulder press']={n:'Makinede omuz itişi',k:['omuz'],i:['arkakol'],c:['Yukarı it','Kulak hizasına indir'],
 y:['Sırtını yasla, tutacakları omuz hizasında kavra.','Başının üstüne doğru it, dirseklerini kilitleme.','Kulak hizasına kadar yavaşça indir.'],x:'Belini koltuktan ayırıp geriye kıvrılma.',
 A:v(omz,{hs:[.08,.12,.16]}),B:v(omz,{hs:[.05,.58,.04]}),s:['sirt','oturak'],d:['kol:-.5,1.1,.42','sap:z'],az:52};
H['dumbbell shoulder press']=v(H['shoulder press'],{n:'Oturarak dambılla omuz itişi',d:['db:z'],y:['Sırt destekli sehpaya otur, dambılları kulak hizasında tut.','Başının üstüne doğru it, dirseklerini kilitleme.','Kulak hizasına kadar yavaşça indir.']});
const dip={k:[1,-.4,0],as:[-.3,-.66,0],f:-70,h:[0,1.05,.27],e:[-1,.2,.25]};
H['dips']={n:'Paralel barda göğüs ve arka kol',k:['arkakol','gogus'],i:['omuz'],c:['Dirseklerini bükerek alçal','Yukarı it'],
 y:['Barları tut, kolların düzken gövdeni taşı.','Hafif öne eğil, üst kolun yere paralel olana kadar alçal.','Avuçlarınla bastırarak yüksel.'],x:'Çok derine inme, omzunda ağrı olursa dur.',
 A:v(dip,{p:[-.06,1.19],t:8}),B:v(dip,{p:[-.1,.89],t:20}),s:['paralel'],d:[],az:42};
/* ---- çekişler ---- */
const bar={as:[-.28,-.7,0],k:[1,-.3,0],f:-70,e:[.1,-1,.5]};
H['pull-up']={n:'Barfiks',k:['kanat'],i:['onkol','sirt'],c:['Göğsünü bara doğru çek','Yavaşça aşağı in'],
 y:['Barı omuzdan geniş tut, avuçların karşıya baksın.','Dirseklerini aşağı çekerek çenen barı geçene kadar yüksel.','Kolların düzleşene kadar yavaşça in.'],x:'Sallanıp hız alma.',
 A:v(bar,{p:[0,1.12],t:0,h:[0,2.15,.38]}),B:v(bar,{p:[-.09,1.47],t:-12,h:[0,2.15,.38]}),s:['barfiks'],d:[],az:-42};
H['nötr barfiks']=v(H['pull-up'],{n:'Avuçlar birbirine bakarak barfiks',y:['Paralel tutacakları tut, avuçların birbirine baksın.','Dirseklerini aşağı çekerek göğsünü tutacaklara yaklaştır.','Kolların düzleşene kadar yavaşça in.'],
 A:v(bar,{p:[0,1.11],t:0,h:[0,2.15,.23]}),B:v(bar,{p:[-.12,1.45],t:-12,h:[0,2.15,.23],e:[.5,-1,.3]}),s:['notrbar']});
const dst={as:[-.4,-.43,0],k:[1,-1,0],f:-150};
H['destekli barfiks']=v(H['pull-up'],{n:'Makine destekli barfiks',y:['Destek ağırlığını seç, dizlerini pede koy.','Dirseklerini aşağı çekerek çenen barı geçene kadar yüksel.','Kolların düzleşene kadar yavaşça in.'],x:'Destek ağırlığı arttıkça hareket kolaylaşır, kaydederken karıştırma.',
 A:v(H['pull-up'].A,dst),B:v(H['pull-up'].B,dst),d:['dizped']});
const lat=v(OTUR,{e:[-.1,-1,.6]});
H['lat pulldown']={n:'Oturarak barı göğse çekme',k:['kanat'],i:['onkol','sirt'],c:['Barı üst göğsüne çek','Yavaşça yukarı bırak'],
 y:['Dizlerini pedin altına sabitle, barı omuzdan geniş tut.','Göğsünü kaldır, dirseklerini aşağı çekerek barı üst göğsüne getir.','Kolların uzayana kadar yavaşça bırak.'],x:'Geriye yatıp barı vücudunla çekme, enseye indirme.',
 A:v(lat,{t:-6,hs:[.12,.55,.2]}),B:v(lat,{t:-14,hs:[.21,-.02,.2]}),s:['oturak','uylukped','kule:.75'],d:['cubuk:.52','kab:.3,2.2,0'],az:-42};
const gr={p:[0,.75],t:42,a:[-.38,.1,.16],f:-20,k:[1,0,.2]};
H['chest supported row']={n:'Göğüs destekli çekiş',k:['sirt','kanat'],i:['onkol','omuz'],c:['Dirseklerini geriye çek','Kollarını yavaşça uzat'],
 y:['Göğsünü eğimli sehpaya yasla, kollarını aşağı sarkıt.','Dirseklerini geriye çek, kürek kemiklerini birbirine yaklaştır.','Kolların uzayana kadar yavaşça indir.'],x:'Göğsünü pedden kaldırma. Belin böylece dinlenir.',
 A:v(gr,{hs:[.04,-.59,.02],e:[-1,.1,.4]}),B:v(gr,{hs:[-.22,-.22,.1],e:[-1,.5,.4]}),s:['gogus','ayakped'],d:['db:x'],az:-40};
const rm=v(OTUR,{t:3,e:[-1,-.6,.35]});
H['row machine']={n:'Makinede oturarak çekiş',k:['sirt','kanat'],i:['onkol'],c:['Tutacakları karnına çek','Kollarını yavaşça uzat'],
 y:['Göğsünü pede yasla, tutacakları kavra.','Dirseklerini vücuduna yakın tutarak geriye çek.','Sırtında gerilme hissedene kadar kollarını uzat.'],x:'Omuzlarını kulaklarına doğru kaldırma.',
 A:v(rm,{hs:[.57,-.12,0]}),B:v(rm,{hs:[.16,-.24,.06]}),s:['oturak','gogus'],d:['kol:.85,.15,.35','sap:y'],az:-40};
const cr={p:[0,.47],a:[.74,.27,.1],f:75,k:[.1,1,.1],e:[-1,-.4,.15]};
H['cable row']={n:'Kabloyla oturarak çekiş',k:['sirt','kanat'],i:['onkol'],c:['Tutacağı karnına çek','Kollarını yavaşça uzat'],
 y:['Ayaklarını plakaya daya, dizlerini hafif bük, sırtını dik tut.','Tutacağı göbeğine doğru çek, kürek kemiklerini sık.','Sırtını yuvarlamadan kollarını uzat.'],x:'Gövdeni öne arkaya sallama, belini zorlar.',
 A:v(cr,{t:10,hs:[.55,-.2,-.15]}),B:v(cr,{t:-4,hs:[.24,-.3,-.14]}),s:['oturak','ayakplaka','kule:1.45'],d:['kab:1.4,.72,0','sap:y'],az:-40};
const br={p:[-.14,.84],t:58,a:[.04,.08,.13],k:[1,0,.1]};
H['barbell row']={n:'Öne eğilerek barla çekiş',k:['sirt','kanat'],i:['onkol','bel'],c:['Barı karnına çek','Yavaşça indir'],
 y:['Dizlerini hafif bük, sırtını düz tutarak öne eğil.','Barı göbeğine doğru çek.','Kolların uzayana kadar yavaşça indir.'],x:'Sırtını yuvarlama. Belin ağrıyorsa göğüs destekli çekişi seç.',
 A:v(br,{hs:[0,-.59,.06],e:[-1,.2,.4]}),B:v(br,{hs:[-.18,-.27,.08],e:[-1,.7,.5]}),s:[],d:['bar'],az:-38};
H['t-bar row']=v(H['barbell row'],{n:'T barla çekiş',A:v(br,{hs:[.02,-.59,-.13],e:[-1,.2,.4]}),B:v(br,{hs:[-.12,-.28,-.13],e:[-1,.7,.6]}),d:['tbar']});
const fp=v(AYAKTA,{t:-4});
H['face pull']={n:'Halatı yüze çekme',k:['omuz','sirt'],i:[],c:['Halatı yüzüne çek, dirsekler yanda','Yavaşça uzat'],
 y:['Kabloyu yüz hizasına ayarla, halatın uçlarını tut.','Dirseklerini yana açarak halatı alnına doğru çek.','Bir an bekle, sonra kollarını yavaşça uzat.'],x:'Ağır alıp geriye yatma. Hafif ve kontrollü çalış.',
 A:v(fp,{hs:[.55,.12,-.15],e:[-.3,-.2,1]}),B:v(fp,{hs:[.17,.17,.1],e:[-.5,-.05,1]}),s:['kule:1.4'],d:['halat','kab:1.35,1.6,0'],az:-38};
/* ---- açışlar ---- */
const pd=v(OTUR,{e:[-.6,-.25,.8]});
H['pec deck fly']={n:'Makinede göğüs kapatma',k:['gogus'],i:['omuz'],yayK:1,c:['Kollarını önünde birleştir','Yavaşça yana aç'],
 y:['Sırtını yasla, tutacaklar göğüs hizanda olsun.','Dirseklerin hafif büküktür, kollarını kucaklar gibi önde birleştir.','Göğsün gerilene kadar yavaşça aç.'],x:'Kollarını omuz çizgisinin çok gerisine kaçırma.',
 A:v(pd,{hs:[.12,-.03,.54]}),B:v(pd,{hs:[.53,-.03,-.15]}),s:['sirt','oturak'],d:['kol:0,1.85,.2','sap:y'],az:65};
H['reverse pec deck']={n:'Makinede arka omuz açma',k:['omuz','sirt'],i:[],yayK:1,c:['Kollarını yana doğru aç','Yavaşça öne getir'],
 y:['Makineye ters otur, göğsünü pede yasla.','Dirseklerin hafif bükük, kollarını yana ve geriye aç.','Ağırlığı bırakmadan yavaşça öne dön.'],x:'Omuzlarını yukarı kaldırma, boynun gevşek kalsın.',
 A:v(pd,{hs:[.56,-.03,-.1]}),B:v(pd,{hs:[-.02,-.03,.58]}),s:['gogus','oturak'],d:['kol:0,1.85,.2','sap:y'],az:-48};
const cf=v(AYAKTA,{t:10,e:[-.6,-.3,.8]});
H['cable chest fly']={n:'Kabloyla göğüs kapatma',k:['gogus'],i:['omuz'],yayK:1,c:['Kollarını önünde birleştir','Yavaşça yana aç'],
 y:['İki kablonun ortasında dur, bir adım öne çık.','Dirseklerin hafif bükük, ellerini göğsünün önünde birleştir.','Göğsün gerilene kadar yavaşça aç.'],x:'Dirseklerini açıp kapatarak itme, kolun açısı sabit kalsın.',
 A:v(cf,{hs:[.06,.02,.56]}),B:v(cf,{hs:[.53,-.08,-.15]}),s:['ikikule'],d:['kabtek:-.35,1.6,1.25','sap:y'],az:62};
const lr=v(AYAKTA,{e:[-1,0,.25]});
H['dumbbell lateral raise']={n:'Dambılı yana kaldırma',k:['omuz'],i:['sirt'],yayK:1,c:['Kollarını omuz hizasına kaldır','Yavaşça indir'],
 y:['Dambılları yanında tut, dirseklerin hafif bükük olsun.','Kollarını yana, omuz hizasına kadar kaldır.','Yavaşça indir, aşağıda bırakma.'],x:'Gövdeni sallayıp hız alma. Zorlanıyorsan kiloyu düşür.',
 A:v(lr,{hs:[.07,-.58,.05]}),B:v(lr,{hs:[.1,-.01,.58]}),s:[],d:['db:x'],az:68};
H['machine lateral raise']={n:'Makinede yana kaldırma',k:['omuz'],i:['sirt'],yayK:1,c:['Dirseklerinle pedleri yana kaldır','Yavaşça indir'],
 y:['Otur, kollarının dışını pedlere yasla.','Dirseklerinle iterek omuz hizasına kadar kaldır.','Yavaşça indir.'],x:'Ellerinle çekme, itiş dirsekten gelsin.',
 A:v(OTUR,{hs:[.31,-.28,.03],e:[-.3,-1,.1]}),B:v(OTUR,{hs:[.3,-.02,.29],e:[-.3,0,1]}),s:['oturak','sirt'],d:['dirsekped'],az:60};
H['upright row']={n:'Barı çeneye doğru çekme',k:['omuz'],i:['sirt','onkol'],c:['Dirseklerinle yukarı çek','Yavaşça indir'],
 y:['Barı omuz genişliğinde tut.','Dirseklerin önde gidecek şekilde barı göğüs hizasına çek.','Yavaşça indir.'],x:'Dirseklerini omuz hizasının üstüne çıkarma.',
 A:v(AYAKTA,{hs:[.15,-.56,.03],e:[-.3,.2,1]}),B:v(AYAKTA,{hs:[.19,-.16,.03],e:[0,.4,1]}),s:[],d:['bar'],az:60};
/* ---- kol ---- */
const pdn=v(AYAKTA,{t:8,e:[-.5,-1,0]});
H['cable arka kol']={n:'Kabloyu aşağı bastırma',k:['arkakol'],i:[],yayK:1,c:['Çubuğu aşağı bastır','Dirsek hizasına kadar bırak'],
 y:['Kablonun önünde dur, dirseklerini gövdene yapıştır.','Kolların düzleşene kadar aşağı bastır.','Ellerin göğüs altına gelene kadar yavaşça bırak.'],x:'Dirseklerin öne arkaya oynamasın, yalnız ön kolun hareket etsin.',
 A:v(pdn,{hs:[.25,-.1,-.04]}),B:v(pdn,{hs:[.12,-.58,-.04],e:[-1,-.2,0]}),s:['kule:.75'],d:['cubuk:.24','kab:.45,2.1,0'],az:-22};
H['rope pushdown']=v(H['cable arka kol'],{n:'Halatı aşağı bastırma',c:['Halatı aşağı bastır, uçları aç','Dirsek hizasına kadar bırak'],d:['halat','kab:.45,2.1,0']});
const oh=v(AYAKTA,{t:10});
H['overhead cable extension']={n:'Başın arkasından kabloyu uzatma',k:['arkakol'],i:[],yayK:1,c:['Kollarını yukarı doğru uzat','Başının arkasına yavaşça indir'],
 y:['Kabloya sırtını dön, halatı başının arkasında tut.','Dirseklerin kulaklarının yanında, kollarını yukarı uzat.','Arka kolun gerilene kadar yavaşça indir.'],x:'Dirseklerini yana açma, belini geriye kıvırma.',
 A:v(oh,{hs:[-.14,.17,-.05],e:[1,1.2,.15]}),B:v(oh,{hs:[.2,.56,-.07],e:[1,-.1,.15]}),s:['kule:-1.1'],d:['halat','kab:-1.05,.35,0'],az:35};
const cu=v(AYAKTA,{e:[-.4,-1,0]});
H['hammer curl']={n:'Çekiç tutuşla ön kol',k:['onkol'],i:[],yayK:1,c:['Dambılları omzuna kaldır','Yavaşça indir'],
 y:['Dambılları yanında tut, avuçların birbirine baksın.','Dirseklerin sabit, dambılları omzuna doğru kaldır.','Kolların düzleşene kadar yavaşça indir.'],x:'Gövdeni sallama, dirseklerini öne kaçırma.',
 A:v(cu,{hs:[.08,-.59,.04],e:[-1,-.2,0]}),B:v(cu,{hs:[.2,-.05,.04]}),s:[],d:['db:x'],az:48};
H['barbell curl']=v(H['hammer curl'],{n:'Barla ön kol',c:['Barı göğsüne kaldır','Yavaşça indir'],y:['Barı omuz genişliğinde, avuçların karşıya bakarak tut.','Dirseklerin sabit, barı göğsüne doğru kaldır.','Kolların düzleşene kadar yavaşça indir.'],d:['bar']});
H['dumbbell curl']=v(H['hammer curl'],{n:'Dambılla ön kol',y:['Dambılları tut, avuçların karşıya baksın.','Dirseklerin sabit, dambılları omzuna kaldır.','Yavaşça indir.'],d:['db:z']});
H['cable curl']=v(H['barbell curl'],{n:'Kabloyla ön kol',c:['Çubuğu göğsüne kaldır','Yavaşça indir'],y:['Kablonun önünde dur, çubuğu avuçların yukarı bakarak tut.','Dirseklerin sabit, çubuğu göğsüne doğru kaldır.','Kolların düzleşene kadar yavaşça indir.'],s:['kule:.85'],d:['cubuk:.3','kab:.6,.15,0']});
const ic={p:[0,.55],t:-38,a:[.45,.08,.18],k:[.3,1,.2],e:[-.4,-1,0]};
H['incline dumbbell curl']={n:'Eğimli sehpada ön kol',k:['onkol'],i:[],yayK:1,c:['Dambılları omzuna kaldır','Yavaşça indir'],
 y:['Sehpaya yaslan, kollarını aşağı sarkıt.','Üst kolun sabit, dambılları omzuna doğru kaldır.','Kolların tamamen uzayana kadar yavaşça indir.'],x:'Omzunu öne getirme, sırtın yaslı kalsın.',
 A:v(ic,{hs:[-.02,-.6,.07],e:[-1,-.1,0]}),B:v(ic,{hs:[.16,-.06,.07]}),s:['sirt','oturak'],d:['db:z'],az:48};
/* ---- bacak ---- */
const sq={a:[0,.08,.17],k:[1,.1,.35]};
H['squat']={n:'Sırtta barla çömelme',k:['onbacak','kalca'],i:['arkabacak','bel'],c:['Kalçanı geri iterek çömel','Topuklarınla kalk'],
 y:['Barı üst sırtına yerleştir, ayakların omuz genişliğinde olsun.','Kalçanı geriye iterek uylukların yere paralel olana kadar çömel.','Topuklarına basarak kalk.'],x:'Dizlerin içe kapanmasın, sırtını yuvarlama.',
 A:v(sq,{p:[0,.945],t:5,ht:[-.12,-.02,.2],e:[-.3,-1,.3]}),B:v(sq,{p:[-.24,.5],t:36,ht:[-.12,-.02,.2],e:[-.6,-1,.3]}),s:[],d:['omuzbar'],az:48};
H['goblet squat']={n:'Göğüste dambılla çömelme',k:['onbacak','kalca'],i:['karin'],c:['Kalçanı indirerek çömel','Topuklarınla kalk'],
 y:['Tek dambılı göğsünün önünde iki elinle tut.','Göğsün dik, dirseklerin dizlerinin arasına gelene kadar çömel.','Topuklarına basarak kalk.'],x:'Topukların yerden kalkmasın, sırtın yuvarlanmasın.',
 A:v(sq,{p:[0,.945],t:3,ht:[.2,-.13,-.15],e:[0,-1,.35]}),B:v(sq,{p:[-.22,.47],t:24,ht:[.2,-.13,-.15],e:[0,-1,.35]}),s:[],d:['gob'],az:50};
const hk={a:[.42,.28,.16],f:25,k:[1,.7,.25],ht:[.12,.0,.05],e:[0,-1,.4]};
H['hack squat']={n:'Makinede sırt destekli çömelme',k:['onbacak'],i:['kalca'],c:['Yavaşça çömel','Ayaklarınla iterek kalk'],
 y:['Sırtını ve omuzlarını pede yasla, ayaklarını platforma koy.','Uylukların platforma paralel olana kadar yavaşça in.','Tabanının tamamıyla iterek kalk.'],x:'Yukarıda dizlerini kilitleme, kalçanı pedden ayırma.',
 A:v(hk,{p:[-.1,.95],t:-30}),B:v(hk,{p:[.11,.586],t:-30}),s:['platform','ray'],d:['dsirt'],az:45};
H['pendulum squat']=v(H['hack squat'],{n:'Sarkaç makinesinde çömelme',B:v(hk,{p:[.06,.57],t:-14}),A:v(hk,{p:[-.1,.95],t:-28}),s:['platform','sarkac'],d:['dsirt','sarkackol']});
const lp={p:[0,.42],t:-48,k:[-.2,1,.3],f:133,hs:[.2,-.38,.1],e:[-1,0,.4]};
H['leg press']={n:'Ayaklar geniş, platformu itme',k:['onbacak','kalca'],i:['arkabacak'],c:['Dizlerini bükerek indir','Platformu it'],
 y:['Sırtını ve kalçanı pede yasla, ayaklarını platforma omuzdan biraz geniş koy.','Dizlerin göğsüne yaklaşana kadar yavaşça indir.','Topuklarınla it, dizlerini tam kilitleme.'],x:'İnerken kalçan pedden kalkarsa çok derine iniyorsun demektir.',
 A:v(lp,{a:[.57,1.02,.24]}),B:v(lp,{a:[.36,.79,.24]}),s:['sirt','oturak'],d:['plaka'],az:24};
H['leg press dar']=v(H['leg press'],{n:'Ayaklar dar ve aşağıda, platformu itme',k:['onbacak'],i:['kalca'],y:['Sırtını ve kalçanı pede yasla, ayaklarını platformun alt kısmına, birbirine yakın koy.','Dizlerin göğsüne yaklaşana kadar yavaşça indir.','Tabanınla it, dizlerini tam kilitleme.'],
 A:v(lp,{a:[.64,.95,.1],k:[-.2,1,.05]}),B:v(lp,{a:[.43,.72,.1],k:[-.2,1,.05]})});
const le={p:[0,.62],t:-10,k:[.15,1,0],hs:[.12,-.45,.1],e:[-1,0,.4]};
H['leg extension']={n:'Oturarak bacak açma',k:['onbacak'],i:[],yayB:1,c:['Bacaklarını düzleştir','Yavaşça indir'],
 y:['Sırtını yasla, ped ayak bileğinin hemen üstünde olsun.','Bacaklarını düzleşene kadar kaldır, bir an sık.','Yavaşça indir.'],x:'Ağırlığı savurma, kalçan koltuktan kalkmasın.',
 A:v(le,{a:[.36,.2,.11],f:15}),B:v(le,{a:[.85,.63,.11],f:75}),s:['sirt','oturak'],d:['incikped:1'],az:42};
H['seated leg curl']={n:'Oturarak bacak bükme',k:['arkabacak'],i:['baldir'],yayB:1,c:['Topuklarını altına çek','Yavaşça uzat'],
 y:['Sırtını yasla, alt ped ayak bileğinin arkasında olsun.','Topuklarını koltuğun altına doğru çek.','Bacakların uzayana kadar yavaşça bırak.'],x:'Kalçanı kaldırma, ağırlığın seni çekmesine izin verme.',
 A:v(le,{a:[.85,.55,.11],f:75}),B:v(le,{a:[.27,.24,.11],f:-10}),s:['sirt','oturak','uylukped'],d:['incikped:-1'],az:42};
const lc={p:[0,.66],t:90,k:[0,-1,0],hs:[.3,-.24,.05],e:[-.2,-1,.3]};
H['leg curl']={n:'Yüzüstü bacak bükme',k:['arkabacak'],i:['baldir'],yayB:1,c:['Topuklarını kalçana çek','Yavaşça indir'],
 y:['Yüzüstü uzan, ped ayak bileğinin arkasında olsun.','Topuklarını kalçana doğru çek.','Bacakların uzayana kadar yavaşça indir.'],x:'Kalçanı sehpadan kaldırma.',
 A:v(lc,{a:[-.85,.63,.11],f:-85}),B:v(lc,{a:[-.3,1.05,.11],f:-190}),s:['gogus','uylukalt'],d:['incikped:-1'],az:-38};
const cl={k:[1,0,0],ht:[.12,.05,.02],e:[0,-1,.5]};
H['standing calf raise']={n:'Ayakta topuk kaldırma',k:['baldir'],i:[],c:['Parmak ucunda yüksel','Topuklarını aşağı indir'],
 y:['Ayaklarının ön kısmını basamağa koy, topukların boşta kalsın.','Parmak uçlarında olabildiğince yüksel, bir an bekle.','Topuklarını basamağın altına kadar yavaşça indir.'],x:'Zıplar gibi yapma, dizlerin bükülmesin.',
 A:v(cl,{p:[0,.99],t:0,a:[0,.14,.11],f:20}),B:v(cl,{p:[.07,1.125],t:0,a:[.09,.275,.11],f:-35}),s:['basamak'],d:['omuzped'],az:-42};
const pl={p:[0,.27],t:80,h:[.76,.05,.16],e:[0,-1,0],a:[-.83,.15,.09],f:-88,k:[0,-1,0]};
H['plank']={n:'Dirsek üstünde düz durma',k:['karin'],i:['bel','omuz'],c:['Karnını sık, düz bir çizgi gibi dur','Nefes al, pozisyonu koru'],
 y:['Dirseklerini omuzlarının altına koy, parmak uçlarında dur.','Başından topuğuna kadar düz bir çizgi oluştur.','Karnını ve kalçanı sık, süre bitene kadar normal nefes al.'],x:'Belin çökmesin, kalçan havaya kalkmasın.',
 A:pl,B:v(pl,{p:[0,.282]}),s:['minder'],d:[],az:35};
const ht={a:[.5,.08,.17],k:[.1,1,.25],e:[0,.2,1]};
H['hip thrust']={n:'Barla kalça itişi',k:['kalca'],i:['arkabacak'],c:['Kalçanı yukarı it ve sık','Yavaşça indir'],
 y:['Kürek kemiklerini sehpaya yasla, pedli barı kalçana koy.','Topuklarınla iterek kalçanı gövdenle düz çizgi olana kadar kaldır, bir an sık.','Yavaşça indir.'],x:'Yukarıda belini kıvırma, çeneni göğsüne yakın tut.',
 A:v(ht,{p:[0,.25],t:-57,hp:[.17,-.02,.32]}),B:v(ht,{p:[.07,.52],t:-92,hp:[.17,-.02,.32]}),s:['altsehpa'],d:['kalcabar'],az:48};
const gb={a:[.38,.08,.15],k:[.1,1,.1],h:[-.02,.04,.36],e:[0,.1,1]};
H['glute bridge']={n:'Yerde kalça köprüsü',k:['kalca'],i:['arkabacak'],c:['Kalçanı yukarı it ve sık','Yavaşça indir'],
 y:['Sırtüstü uzan, dizlerini bük, tabanlarını yere bas.','Topuklarınla iterek kalçanı kaldır, yukarıda bir an sık.','Yavaşça indir.'],x:'Hareketi belinden değil kalçandan yap.',
 A:v(gb,{p:[0,.13],t:-90}),B:v(gb,{p:[-.06,.35],t:-119}),s:['minder'],d:[],az:42};
H['romanian deadlift']={n:'Bacaklar düze yakın, öne eğilme',k:['arkabacak','kalca'],i:['bel'],c:['Kalçanı geri iterek eğil','Kalçanı öne iterek doğrul'],
 y:['Barı uyluğunun önünde tut, dizlerini hafif bük.','Sırtın düz, kalçanı geriye iterek barı bacaklarına yakın indir.','Arka bacağın gerilince kalçanı öne iterek doğrul.'],x:'Sırtını yuvarlama, barı vücudundan uzaklaştırma. Belin ağrırsa dur.',
 A:v(AYAKTA,{hs:[.15,-.57,.05],e:[-1,0,.3]}),B:v(AYAKTA,{p:[-.26,.85],t:72,hs:[-.06,-.6,.05],e:[-1,0,.3]}),s:[],d:['bar'],az:-38};
H['dumbbell romanian deadlift']=v(H['romanian deadlift'],{n:'Dambılla öne eğilme',d:['db:z'],y:['Dambılları uyluğunun önünde tut, dizlerini hafif bük.','Sırtın düz, kalçanı geriye iterek dambılları bacaklarına yakın indir.','Arka bacağın gerilince kalçanı öne iterek doğrul.'],x:'Sırtını yuvarlama, dambılları vücudundan uzaklaştırma. Belin ağrırsa dur.'});
H['good morning']={n:'Sırtta barla öne eğilme',k:['arkabacak','kalca'],i:['bel'],c:['Kalçanı geri iterek eğil','Kalçanı öne iterek doğrul'],
 y:['Hafif bir barı üst sırtına yerleştir, dizlerini hafif bük.','Sırtın düz, kalçanı geriye iterek öne eğil.','Arka bacağın gerilince doğrul.'],x:'Belin hassassa bu hareketi seçme, hafif kiloyla başla.',
 A:v(AYAKTA,{ht:[-.12,-.02,.2],e:[-.3,-1,.3]}),B:v(AYAKTA,{p:[-.26,.85],t:68,ht:[-.12,-.02,.2],e:[-.8,-.6,.3]}),s:[],d:['omuzbar'],az:-38};
H['deadlift']={n:'Yerden bar kaldırma',k:['kalca','arkabacak','bel'],i:['onbacak','sirt'],c:['Yeri iterek doğrul','Barı kontrollü indir'],
 y:['Barı ayaklarının ortasına al, sırtını düz tutup kavra.','Bacaklarınla yeri iterek doğrul, bar vücuduna yakın kalsın.','Önce kalçanı geri iterek barı yere indir.'],x:'Sırtını yuvarlama. Belin ağrıyorsa bu hareketi yapma.',
 A:v(AYAKTA,{p:[-.3,.6],t:55,hs:[.05,-.6,.06],e:[-1,0,.3]}),B:v(AYAKTA,{hs:[.15,-.57,.06],e:[-1,0,.3]}),s:[],d:['bar'],az:45};
const ln={a:[.35,.08,.1],a2:[-.42,.15,.1],f:0,f2:-55,k:[1,0,0],hs:[0,-.59,.05],e:[-1,0,.2]};
H['lunge']={n:'Öne adım alıp çömelme',k:['onbacak','kalca'],i:['arkabacak'],c:['Arka dizini yere yaklaştır','Ön topuğunla kalk'],
 y:['Bir adım öne at, gövdeni dik tut.','Arka dizin yere yaklaşana kadar çömel.','Ön topuğuna basarak kalk, sonra öbür bacağa geç.'],x:'Ön dizin içe kapanmasın.',
 A:v(ln,{p:[0,.85],t:3}),B:v(ln,{p:[.0,.5],t:6}),s:[],d:['db:x'],az:42};
const bg={a:[.3,.08,.1],a2:[-.6,.55,.1],f:0,f2:-160,k:[1,-.4,0],hs:[0,-.59,.05],e:[-1,0,.2]};
H['bulgarian split squat']={n:'Arka ayak sehpada çömelme',k:['onbacak','kalca'],i:['arkabacak'],c:['Arka dizini yere yaklaştır','Ön topuğunla kalk'],
 y:['Arka ayağını sehpaya koy, öbür ayağınla bir adım önde dur.','Ön uyluğun yere paralel olana kadar çömel.','Ön topuğuna basarak kalk, sonra bacak değiştir.'],x:'Ağırlığını arka ayağına verme.',
 A:v(bg,{p:[0,.86],t:6}),B:v(bg,{p:[-.04,.52],t:14}),s:['arkasehpa'],d:['db:x'],az:42};

/* Kullanıcının yazabileceği adlar */
const ES=[[/leg press.*(dar|narrow|aşağ)/,'leg press dar'],[/leg press/,'leg press'],[/pendulum/,'pendulum squat'],[/hack/,'hack squat'],[/goblet/,'goblet squat'],[/bulgar|split squat/,'bulgarian split squat'],[/squat/,'squat'],[/lunge/,'lunge'],
[/(leg|bacak).*ext/,'leg extension'],[/seated leg curl/,'seated leg curl'],[/leg curl/,'leg curl'],[/cal+f|caff|baldır|baldir/,'standing calf raise'],[/plank/,'plank'],[/hip thrust/,'hip thrust'],[/bridge|köprü/,'glute bridge'],
[/(dumb|dambıl|dambil).*(romanian|rdl)/,'dumbbell romanian deadlift'],[/romanian|rdl/,'romanian deadlift'],[/good morning/,'good morning'],[/deadlift/,'deadlift'],
[/reverse|arka omuz|rear delt/,'reverse pec deck'],[/cable.*(fly|cross)/,'cable chest fly'],[/pec deck|butterfly|fly|kelebek/,'pec deck fly'],[/face ?pull/,'face pull'],
[/machine.*lateral/,'machine lateral raise'],[/lateral|yana açış/,'dumbbell lateral raise'],[/upright/,'upright row'],
[/(nötr|notr|neutral)/,'nötr barfiks'],[/(destekli|assisted).*(barfiks|pull)/,'destekli barfiks'],[/pull-? ?down/,'lat pulldown'],[/barfiks|pull-? ?up|chin/,'pull-up'],
[/t-? ?bar/,'t-bar row'],[/chest supported|göğüs destekli/,'chest supported row'],[/cable row|seated row/,'cable row'],[/(machine|makine).*row|row.*(machine|makine)/,'row machine'],[/row/,'barbell row'],
[/overhead.*(ext|tri)|french/,'overhead cable extension'],[/rope|halat/,'rope pushdown'],[/push-? ?down|arka kol|triceps/,'cable arka kol'],[/dips?$/,'dips'],
[/hammer/,'hammer curl'],[/incline.*curl/,'incline dumbbell curl'],[/cable.*(curl|ön kol)/,'cable curl'],[/barbell curl|bar.*curl/,'barbell curl'],[/curl|biceps|ön kol/,'dumbbell curl'],
[/(dumb|dambıl).*(shoulder|overhead|omuz)/,'dumbbell shoulder press'],[/shoulder press|overhead press|omuz/,'shoulder press'],
[/incline.*(dumb|dambıl)/,'incline dumbbell press'],[/incline/,'incline chest press'],[/dumb.*(press|bench)/,'dumbbell chest press'],[/bench|chest press|göğüs/,'bench press']];
const bul=n=>H[n]||H[ES.find(([r])=>r.test(n))?.[1]]||null;

/* ==================== çizim ==================== */
let T,ren,sah,kam,govde,alet,tuval,simdi,az=0,hedefAz=0,oyna=!matchMedia('(prefers-reduced-motion:reduce)').matches,gecen=0,son=0,yuk=null,kap=null,altyazi=null,alan={c:null,r:1},guncel=[],ihtiyac=true;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const yukle=()=>yuk??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=window.UC_BOYUT||'https://cdn.jsdelivr.net/npm/three@0.158.0/build/three.min.js';s.onload=ok;s.onerror=()=>{yuk=null;no()};document.head.append(s)}).then(async()=>{if(!ren)kur();try{await sporcuYukle()}catch(e){console.warn('Sporcu yüklenemedi, yalın model kullanılıyor.',e);S=null;OM=KL=null;if(govde)sah.remove(govde);govdeKur()}});
let M={},kasM={},kemik={};
function kur(){
  T=window.THREE;ren=new T.WebGLRenderer({antialias:true,alpha:true});ren.setPixelRatio(Math.min(2,devicePixelRatio||1));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
  tuval=ren.domElement;tuval.setAttribute('role','img');tuval.style.cssText='display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab';
  sah=new T.Scene();kam=new T.PerspectiveCamera(30,1,.1,30);
  ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=.98;sah.environment=ortam();sah.add(new T.HemisphereLight(0xffffff,0x8a7a6c,.15));const g=new T.DirectionalLight(0xfff1e0,2.7);g.position.set(3.4,3.6,1.7);g.castShadow=true;g.shadow.mapSize.set(1024,1024);Object.assign(g.shadow.camera,{left:-2,right:2,top:2.4,bottom:-1.5,near:.5,far:10});g.shadow.bias=-.0004;g.shadow.normalBias=.012;g.shadow.radius=3;sah.add(g);
  const a=new T.DirectionalLight(0xe4eeff,1.3);a.position.set(-3,2.6,-3);sah.add(a);
  const yer=new T.Mesh(new T.CircleGeometry(4,48),new T.ShadowMaterial({opacity:.28}));yer.rotation.x=-Math.PI/2;yer.receiveShadow=true;sah.add(yer);
  const m=(c,r=.7,me=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:me});
  M={ten:m(0xdda683),sac:m(0x3a2a20,.9),sort:m(0x2b3440,.9),ayk:m(0xf4f4f2,.6),taban:m(0x2a2a2a),ped:m(0x33383f,.55),celik:m(0xb9bec4,.35,.6),demir:m(0x3b3f45,.5,.3),plk:m(0x1f5fc9,.5),kablo:m(0x222222),minder:m(0x5c7fa8,.9)};
  for(const k in KAS)kasM[k]=m(0xdda683);
  let bas=null;tuval.addEventListener('pointerdown',e=>{bas=e.clientX;try{tuval.setPointerCapture(e.pointerId)}catch{}});
  tuval.addEventListener('pointermove',e=>{if(bas==null)return;hedefAz-=(e.clientX-bas)*.6;az=hedefAz;bas=e.clientX;if(simdi?.vit)simdi.vit.el=true;ihtiyac=true});
  for(const o of['pointerup','pointercancel'])tuval.addEventListener(o,()=>bas=null);
}
const elips=(p,mat,x,y,z,rx,ry,rz)=>{const o=new T.Mesh(kur.k??=new T.SphereGeometry(1,28,20),mat);o.position.set(x,y,z);o.scale.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
const koni=(p,mat,r1,r2,L,y0=0)=>{const o=new T.Mesh(new T.CylinderGeometry(r2,r1,L,22),mat);o.position.y=y0+L/2;o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
function govdeKur(){
  govde=new T.Group();sah.add(govde);const g=kemik.g=new T.Group();govde.add(g);const K=kasM;
  elips(g,M.sort,0,.0,0,.112,.115,.165);elips(g,M.ten,0,.16,0,.098,.15,.135);elips(g,M.ten,-.005,.34,0,.115,.19,.165);
  const kt=new T.Mesh(new T.CylinderGeometry(.139,.158,.05,28),M.sort);kt.scale.x=.74;kt.position.y=.085;g.add(kt);
  for(const s of[1,-1]){
    elips(g,K.gogus,.075,.385,s*.077,.05,.068,.084);
    for(let i=0;i<3;i++)elips(g,K.karin,.082-.002*i,.27-i*.057,s*.034,.026,.029,.034);
    elips(g,K.karin,.03,.2,s*.105,.055,.085,.035);
    elips(g,K.kanat,-.045,.305,s*.118,.062,.14,.062);elips(g,K.sirt,-.082,.4,s*.062,.045,.095,.066);elips(g,K.sirt,-.028,.485,s*.08,.045,.045,.085);
    elips(g,K.bel,-.076,.165,s*.036,.034,.12,.032);elips(g,K.kalca,-.066,-.025,s*.074,.085,.092,.08)}
  const b=koni(g,M.ten,.056,.05,.13,.49);b.position.x=.005;
  elips(g,M.ten,.018,.69,0,.088,.115,.076);elips(g,M.ten,.04,.645,0,.062,.066,.056);elips(g,M.ten,.105,.675,0,.017,.021,.013);
  elips(g,M.sac,-.004,.715,0,.095,.105,.083);
  for(const s of[1,-1]){elips(g,M.ten,.008,.68,s*.078,.02,.028,.01);elips(g,M.sac,.097,.703,s*.03,.007,.008,.011)}
  for(const s of[1,-1]){
    const u=kemik['u'+s]=new T.Group(),f=kemik['f'+s]=new T.Group(),t=kemik['t'+s]=new T.Group(),i=kemik['i'+s]=new T.Group(),a=kemik['a'+s]=new T.Group();govde.add(u,f,t,i,a);
    elips(u,K.omuz,0,.025,0,.068,.085,.066);koni(u,M.ten,.047,.039,.3);elips(u,K.onkol,.02,.165,0,.035,.088,.038);elips(u,K.arkakol,-.021,.15,0,.036,.105,.041);
    elips(f,M.ten,0,0,0,.04,.042,.04);koni(f,M.ten,.041,.027,.25);elips(f,M.ten,.004,.075,0,.042,.08,.043);elips(f,M.ten,0,.3,0,.036,.047,.043);
    elips(t,M.ten,0,.02,0,.08,.08,.082);koni(t,M.ten,.077,.051,.43);koni(t,M.sort,.092,.088,.13,.0);elips(t,K.onbacak,.026,.22,0,.058,.17,.066);elips(t,K.arkabacak,-.03,.225,0,.053,.16,.06);
    elips(i,M.ten,.006,0,0,.053,.055,.052);koni(i,M.ten,.049,.032,.43);elips(i,K.baldir,-.024,.13,0,.043,.115,.049);
    elips(a,M.ayk,.065,-.035,0,.14,.045,.047);elips(a,M.ayk,-.01,-.005,0,.056,.055,.044);const tb=new T.Mesh(new T.BoxGeometry(.25,.022,.082),M.taban);tb.position.set(.065,-.068,0);tb.castShadow=true;a.add(tb)}
}
const der=Math.PI/180;let L1=.3,L2=.3,B1=.43,B2=.43;

/* ---- sporcu: gerçekçi gövde, sporcu/ klasöründen gelir ---- */
let S=null;const SP='sporcu/',V3=a=>new T.Vector3(a[0],a[1],a[2]);
const kemikR=(y,x)=>{const X=x.clone().addScaledVector(y,-x.dot(y)).normalize(),Z=X.clone().cross(y);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,y,Z))};
async function sporcuYukle(){
  const al=async a=>{const r=await fetch(SP+a);if(!r.ok)throw Error(a);return r};
  const dk=(a,renk)=>new Promise((ok,no)=>new T.TextureLoader().load(SP+a,t=>{if(renk)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;ok(t)},undefined,no));
  const[I,B,ten,kab,goz,kir,ayk]=await Promise.all([al('sporcu.json').then(r=>r.json()),al('govde.json').then(r=>r.json()),dk('ten.webp',1),dk('kabartma.webp'),dk('goz.webp',1),dk('kirpik.webp',1),dk('ayakkabi.webp',1)]);
  const J0={};for(const k in I.eklem)J0[k]=V3(I.eklem[k]);const u=(a,b)=>J0[a].distanceTo(J0[b]);const k=(B1+B2)/(u('RightUpLeg','RightLeg')+u('RightLeg','RightFoot'));for(const q in J0)J0[q].multiplyScalar(k);
  S={I,J:J0,mesh:[],kem:I.kemik,ix:Object.fromEntries(I.kemik.map((a,i)=>[a,i]))};
  const cilt=o=>{o.onBeforeCompile=sh=>{
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 vur;varying vec2 vVur;').replace('#include <begin_vertex>','#include <begin_vertex>\nvVur=vur;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vVur;').replace('#include <map_fragment>',`#include <map_fragment>
      {float l=dot(diffuseColor.rgb,vec3(.3,.6,.1));float q=smoothstep(.06,.94,vVur.x),w=smoothstep(.06,.94,vVur.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.26,.06)*(.35+l*.85),w*(l<.08?.4:.6)*(1.-q));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.008,.014)*(.5+l*.8),q*(l<.08?.55:.86));}`);
    if(o.userData.deri)sh.fragmentShader=sh.fragmentShader.replace('#include <lights_physical_pars_fragment>',T.ShaderChunk.lights_physical_pars_fragment.replace(/vec3 irradiance = dotNL \* directLight\.color;/,'vec3 sar=vec3(.34,.13,.07);vec3 irradiance=clamp((vec3(dot(geometryNormal,directLight.direction))+sar)/(1.+sar),0.,1.)*directLight.color;'))};return o};
  const ms=(o)=>new T.MeshPhysicalMaterial(o);
  const mat={ten:cilt(Object.assign(ms({map:ten,normalMap:kab,normalScale:new T.Vector2(.85,.85),roughness:.56,specularIntensity:.55,sheen:.25,sheenRoughness:.5,sheenColor:new T.Color(0xffd9c4)}),{userData:{deri:1}})),
    goz:new T.MeshStandardMaterial({map:goz,roughness:.12,alphaTest:.5}),kirpik:new T.MeshStandardMaterial({map:kir,transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.9}),
    ayakkabi:new T.MeshStandardMaterial({map:ayk,roughness:.72}),sort:cilt(ms({color:0x262c35,roughness:.88,sheen:.5,sheenRoughness:.5,sheenColor:new T.Color(0x55606e),side:T.DoubleSide})),bant:cilt(ms({color:0x3a434f,roughness:.8,side:T.DoubleSide})),
    sac:new T.MeshStandardMaterial({color:0x2a1b12,roughness:.62,side:T.DoubleSide,alphaToCoverage:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor})};mat.paca0=mat.paca1=mat.sort;
  mat.sac.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 kat;varying vec2 vKat;varying vec2 vU;').replace('#include <begin_vertex>','#include <begin_vertex>\nvKat=kat;vU=uv;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vKat;varying vec2 vU;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}').replace('#include <map_fragment>',`vec2 g=vU*430.+vec2(vKat.x*1.6,0.);vec2 c=floor(g);float h=hs(c);float m=length(fract(g)-.5+(vec2(hs(c+7.),hs(c+13.))-.5)*.5);float fw=clamp(length(fwidth(g))*.45,.06,.5),ka=(1.-smoothstep(.62-.42*vKat.x-fw,.62-.42*vKat.x+fw,m))*smoothstep(.05+h*.35,.22+h*.35,vKat.y)*(1.-smoothstep(.12+.66*h,.3+.66*h,vKat.x));if(ka<.03)discard;diffuseColor.a=ka;diffuseColor.rgb*=(.45+.75*vKat.x)*(.8+.45*hs(c+3.));`).replace('#include <opaque_fragment>','gl_FragColor=vec4(outgoingLight,diffuseColor.a);')};
  S.kemM=I.kemik.map(()=>new T.Matrix4());const bones=I.kemik.map(()=>{const b=new T.Bone();b.matrixAutoUpdate=false;return b});S.bones=bones;const iskelet=new T.Skeleton(bones,bones.map(()=>new T.Matrix4()));
  govde=new T.Group();sah.add(govde);govde.add(...bones);
  for(const p of I.parca){
    const f=(k2,A)=>A.from(B[p.ad][k2]);let pos=new Float32Array(f('p',Float32Array,p.n*3)),nr=f('nr',Int8Array,p.n*4),uv=f('u',Float32Array,p.n*2),bi=f('bi',Uint8Array,p.n*4),bw=f('bw',Uint8Array,p.n*4),m=f('m',Uint8Array,p.n*I.kas.length),t=f('t',Uint16Array,p.uc);for(let i=0;i<pos.length;i++)pos[i]*=k;
    const g=new T.BufferGeometry();
    if(p.ad==='sac'){ /* üst üste ince katmanlar kısa saç gibi görünür */
      const K=14,n=p.n,a=new Float32Array(n*3*K),b=new Int8Array(n*4*K),c=new Float32Array(n*2*K),e=new Uint8Array(n*4*K),w=new Uint8Array(n*4*K),q=new Float32Array(n*2*K),ti=new Uint32Array(p.uc*K);let yk=-9;for(let i=0;i<n;i++)yk=Math.max(yk,pos[i*3+1]);
      for(let l=0;l<K;l++){const x=(l+1)/K;for(let i=0;i<n;i++){const mk=I.sacMaske[i],y=pos[i*3+1],ust=Math.min(1,Math.max(0,(y-yk+.085)/.06)),on=Math.min(1,Math.max(0,(pos[i*3]+.02)/.08)),L=(.0035+.0165*ust+.006*ust*on)*Math.min(1,mk*1.3);
        const N=[nr[i*4]/127,nr[i*4+1]/127,nr[i*4+2]/127];a[(l*n+i)*3]=pos[i*3]+(N[0]-.35*x*ust)*L*x;a[(l*n+i)*3+1]=pos[i*3+1]+(N[1]+(ust?.1:-.5*x))*L*x;a[(l*n+i)*3+2]=pos[i*3+2]+(N[2]+.35*x*ust)*L*x;q[(l*n+i)*2]=x;q[(l*n+i)*2+1]=mk}
        b.set(nr,l*n*4);c.set(uv,l*n*2);e.set(bi,l*n*4);w.set(bw,l*n*4);for(let i=0;i<p.uc;i++)ti[l*p.uc+i]=t[i]+l*n}
      pos=a;nr=b;uv=c;bi=e;bw=w;t=ti;g.setAttribute('kat',new T.BufferAttribute(q,2))}
    g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nr,4,true));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('skinIndex',new T.BufferAttribute(bi,4));g.setAttribute('skinWeight',new T.BufferAttribute(bw,4,true));g.setIndex(new T.BufferAttribute(t,1));
    const o=new T.SkinnedMesh(g,mat[p.ad]);o.frustumCulled=false;o.castShadow=!['kirpik','goz','sac'].includes(p.ad);o.receiveShadow=p.ad!=='goz'&&p.ad!=='kirpik';o.bind(iskelet,new T.Matrix4());o.normalizeSkinWeights=()=>{};govde.add(o);
    if(mat[p.ad].onBeforeCompile&&p.ad!=='sac'){o.userData.m=m;g.setAttribute('vur',new T.BufferAttribute(new Uint8Array(p.n*2),2,true));S.mesh.push(o)}
    if(p.ad==='ayakkabi'){let y=9;for(let i=1;i<pos.length;i+=3)y=Math.min(y,pos[i]);S.taban=y}}
  /* dinlenme duruşunun ölçüleri */
  const O=J0.RightUpLeg.clone().add(J0.LeftUpLeg).multiplyScalar(.5);O.y+=.02;O.z=0;S.O=O;L1=.278;L2=u('RightForeArm','RightHand')*k+.072;B1=J0.RightUpLeg.distanceTo(J0.RightLeg);B2=J0.RightLeg.distanceTo(J0.RightFoot);
  OM=J0.RightArm.clone().sub(O);KL=J0.RightUpLeg.clone().sub(O);S.d={};
  for(const s of[1,-1]){const a=s>0?'Right':'Left',j=n=>J0[a+n],q={},yn=(m,n)=>j(n).clone().sub(j(m)).normalize();
    q.u=yn('Arm','ForeArm');q.f=yn('ForeArm','Hand');q.nk=q.f.clone().addScaledVector(q.u,-q.f.dot(q.u)).normalize();q.t=yn('UpLeg','Leg');q.i=yn('Leg','Foot');q.nb=V(1,0,0);q.h=yn('Hand','HandMiddle1');q.bp=yn('HandPinky1','HandIndex1');q.bp.addScaledVector(q.h,-q.bp.dot(q.h)).normalize();
    q.pal=q.h.clone().cross(q.bp).normalize();const c=yn('HandMiddle2','HandMiddle3').sub(yn('HandMiddle1','HandMiddle2'));if(c.dot(q.pal)<0)q.pal.negate();q.cl=yn('Shoulder','Arm');
    q.Lu=j('Arm').distanceTo(j('ForeArm'));q.Lf=j('ForeArm').distanceTo(j('Hand'));q.Lc=j('Shoulder').distanceTo(j('Arm'));
    q.Ru=kemikR(q.u,q.nk).invert();q.Rf=kemikR(q.f,q.nk).invert();q.Rh=kemikR(q.h,q.bp).invert();q.Rt=kemikR(q.t,q.nb).invert();q.Ri=kemikR(q.i,q.nb).invert();S.d[s]=q}
}
let OM=null,KL=null;
/* el tutuşu: baş parmağın baktığı yön */
function tutus(h){
  const d=h.d.join(' ')+' '+h.s.join(' ');if(/minder/.test(d)&&!/bar|db/.test(h.d.join()))return'acik';
  if(/halat/.test(d))return'halat';if(/notrbar|paralel/.test(d))return'x';if(/db:x/.test(d))return'n';if(/sap:y/.test(d))return'y';if(/sap:x|gob|dirsekped|incikped|plaka|dsirt|omuzped/.test(d))return'n';
  if(h.k.includes('onkol'))return'sup';return'pro'}
const q1=()=>new T.Quaternion();
function burulma(tam,sal,ek){const q=tam.clone().multiply(sal.clone().invert());let a=2*Math.atan2(q.x*ek.x+q.y*ek.y+q.z*ek.z,q.w);if(a>Math.PI)a-=2*Math.PI;if(a<-Math.PI)a+=2*Math.PI;return a}
function sporcuGiydir(r){
  const J=S.J,ix=S.ix,B=S.bones,h=simdi,tz=V(0,0,1);
  const yaz=(ad,q,p0,p1,ek,st=1)=>{ /* p0 dinlenme noktası p1'e gelir; ek yönünde st kadar uzar */
    const m=B[ix[ad]].matrix;m.makeRotationFromQuaternion(q);if(st!==1){const e=ek,f=st-1,E=new T.Matrix4().set(1+f*e.x*e.x,f*e.x*e.y,f*e.x*e.z,0,f*e.y*e.x,1+f*e.y*e.y,f*e.y*e.z,0,f*e.z*e.x,f*e.z*e.y,1+f*e.z*e.z,0,0,0,0,1);m.multiply(E)}
    const o=p0.clone().applyMatrix4(m);m.setPosition(p1.x-o.x,p1.y-o.y,p1.z-o.z);return m};
  const QT=q1().setFromAxisAngle(tz,-r.P.t*der),nk=(p)=>p.clone().sub(S.O).applyQuaternion(QT).add(r.p);
  for(const a of['hips','sp0','sp1','sp2'])yaz(a,QT,S.O,r.p);
  const eg=r.P.t,bas=(eg>12&&eg<89?Math.min(34,(eg-12)*.55):eg<-70?0:eg<0?eg*.45:0)*der;
  const Qn=q1().setFromAxisAngle(tz,bas*.45).multiply(QT),Qb=q1().setFromAxisAngle(tz,bas).multiply(QT);const mN=yaz('neck',Qn,J.Neck,nk(J.Neck));yaz('head',Qb,J.Head,J.Head.clone().applyMatrix4(mN));
  const tu=h.tut??=tutus(h);
  for(const s of[1,-1]){const o=r[s],q=S.d[s],y=s>0?'+':'-',a=s>0?'Right':'Left',j=n=>J[a+n],n=o.kol.q.clone().negate();
    /* kürek ve omuz */
    const sp=nk(j('Shoulder')),cy=o.om.clone().sub(sp),cl=cy.length();cy.normalize();yaz('cl'+y,q1().setFromUnitVectors(q.cl.clone().applyQuaternion(QT),cy).multiply(QT),j('Shoulder'),sp,q.cl,cl/q.Lc);
    const Du=kemikR(o.kol.d1,n).multiply(q.Ru),sw=q1().setFromUnitVectors(q.u.clone().applyQuaternion(QT),o.kol.d1).multiply(QT),au=burulma(Du,sw,o.kol.d1),su=L1/q.Lu;
    yaz('u0'+y,q1().setFromAxisAngle(o.kol.d1,au*.35).multiply(sw),j('Arm'),o.om,q.u,su);yaz('u1'+y,Du,j('Arm'),o.om,q.u,su);
    const Df=kemikR(o.kol.d2,n).multiply(q.Rf),bl=o.di.clone().addScaledVector(o.kol.d2,q.Lf);
    let bp;if(tu==='halat'&&r.uc)bp=r.uc.clone().sub(o.el).multiplyScalar(/yüze/i.test(h.n)?-1:1);else if(tu==='x')bp=V(Math.sign(n.x)||1,0,0);else if(tu==='y')bp=V(0,1,0);else if(tu==='n')bp=n.clone();else bp=V(0,0,tu==='sup'?s:-s);
    const yh=o.kol.d2.clone();if(tu==='acik'&&r.p.y<.6){yh.y=0;yh.normalize()}
    bp.addScaledVector(yh,-bp.dot(yh));if(bp.lengthSq()<.02)bp=n.clone();bp.normalize();
    const Dh=kemikR(yh,bp).multiply(q.Rh),fs=q1().setFromUnitVectors(q.h.clone().applyQuaternion(Df),yh).multiply(Df),ab=burulma(Dh,fs,yh);
    for(const[i,c]of[[0,.08],[1,.5],[2,.92]])yaz('f'+i+y,q1().setFromAxisAngle(o.kol.d2,ab*c).multiply(Df),j('ForeArm'),o.di);
    const mh=yaz('h'+y,Dh,j('Hand'),bl);
    /* parmaklar */
    const ac=tu==='acik',ek=q.h.clone().cross(q.pal).normalize();
    ['Thumb','Index','Middle','Ring','Pinky'].forEach((p,i)=>{let m=mh.clone();const td=j('Hand'+p+'2').clone().sub(j('Hand'+p+'1')).normalize(),bs=i?ek:td.clone().cross(q.pal.clone().multiplyScalar(.75).addScaledVector(q.bp,-.8)).normalize(),A=ac?(i?[6,10,8]:[4,4,4]):i?[62,82,52]:[24,34,46];
      for(let k=0;k<3;k++){const c=j('Hand'+p+(k+1)),R=new T.Matrix4().makeRotationAxis(bs,A[k]*der);const w=c.clone().applyMatrix4(R);R.setPosition(c.x-w.x,c.y-w.y,c.z-w.z);m=m.clone().multiply(R);B[ix[`p${i}${k}${y}`]].matrix.copy(m)}});
    /* bacak */
    const Dt=kemikR(o.bac.d1,o.bac.q).multiply(q.Rt),st=q1().setFromUnitVectors(q.t.clone().applyQuaternion(QT),o.bac.d1).multiply(QT),at=burulma(Dt,st,o.bac.d1);
    yaz('t0'+y,q1().setFromAxisAngle(o.bac.d1,at*.5).multiply(st),j('UpLeg'),o.kl);yaz('t1'+y,Dt,j('UpLeg'),o.kl);yaz('i'+y,kemikR(o.bac.d2,o.bac.q).multiply(q.Ri),j('Leg'),o.dz);
    const fa=o.fa*der,dis=Math.abs(o.fa)<32&&o.bac.q.x>.2?Math.min(.42,Math.max(.06,Math.atan2(o.bac.q.z*s,o.bac.q.x)*.85)):0.04;
    const Qa=q1().setFromAxisAngle(tz,fa).multiply(q1().setFromAxisAngle(V(0,1,0),-s*dis)),bk=j('Foot').clone();bk.y=S.taban+.08;const ma=yaz('a'+y,Qa,bk,o.bi);
    const pk=j('ToeBase').clone().applyMatrix4(ma),yerde=pk.y<.075||(/basamak/.test(h.s.join())&&o.fa<0),tb=yerde&&o.fa<-6?Math.min(58,-o.fa*.92)*der:0,R=new T.Matrix4().makeRotationZ(tb),c=j('ToeBase'),w=c.clone().applyMatrix4(R);R.setPosition(c.x-w.x,c.y-w.y,c.z-w.z);B[ix['to'+y]].matrix.multiplyMatrices(ma,R)}
  for(const b of B)b.matrixWorldNeedsUpdate=true}
function sporcuBoya(h){const K=S.I.kas,n=K.length,a=h.k.map(x=>K.indexOf(x)),b=h.i.map(x=>K.indexOf(x));for(const o of S.mesh){const m=o.userData.m,v=o.geometry.attributes.vur,q=v.array;for(let i=0;i<v.count;i++){let x=0,y=0;for(const k of a)x=Math.max(x,m[i*n+k]);for(const k of b)y=Math.max(y,m[i*n+k]);q[i*2]=x;q[i*2+1]=y}v.needsUpdate=true}}
/* stüdyo ışığı: deride ve kumaşta yumuşak yansıma */
function ortam(){const s=new T.Scene(),k=(c,i,x,y,z,w,h,d)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));o.position.set(x,y,z);s.add(o)};s.add(new T.Mesh(new T.SphereGeometry(12,24,16),new T.MeshBasicMaterial({color:0x474c53,side:T.BackSide})));k(0xb5a798,.55,0,-6,0,20,.2,20);k(0xffffff,1.0,0,7,0,9,.2,6);k(0xfff2e2,7,5,4,6,3.2,4,.2);k(0xdce9ff,3.2,-7,3,-4,.2,5,3.5);k(0xdce9ff,2.6,3,3.5,-7,3,4,.2);const p=new T.PMREMGenerator(ren),t=p.fromScene(s,.03).texture;p.dispose();return t}
function ik(S,H,a,b,pole){
  const d=H.clone().sub(S);let l=d.length();const n=d.clone().normalize();l=Math.min(Math.max(l,Math.abs(a-b)+.02),a+b-.0005);
  const q=pole.clone().addScaledVector(n,-pole.dot(n)).normalize(),x=(a*a-b*b+l*l)/(2*l),h=Math.sqrt(Math.max(0,a*a-x*x));
  const m=n.clone().multiplyScalar(x).addScaledVector(q,h);return{d1:m.clone().normalize(),d2:n.clone().multiplyScalar(l).sub(m).normalize(),q}}
function coz(P){
  const u=V(Math.sin(P.t*der),Math.cos(P.t*der),0),f=V(Math.cos(P.t*der),-Math.sin(P.t*der),0),p=V(P.p[0],P.p[1],0),r={P,p,u,f};
  for(const s of[1,-1]){
    const yer=(o,y,z)=>o?p.clone().addScaledVector(f,o.x).addScaledVector(u,o.y).add(V(0,0,s*o.z)):p.clone().addScaledVector(u,y).add(V(0,0,s*z)),om=yer(OM,.455,.19),kl=yer(KL,-.02,.088);let h;
    if(P.h)h=V(P.h[0],P.h[1],s*P.h[2]);else if(P.hs)h=om.clone().add(V(P.hs[0],P.hs[1],s*P.hs[2]));else{const q=P.ht||P.hp;h=(P.ht?om.clone():p.clone()).addScaledVector(f,q[0]).addScaledVector(u,q[1]).add(V(0,0,s*q[2]))}
    if(OM){const y=h.clone().sub(om).normalize(),e=Math.min(1,Math.max(0,(y.dot(u)+.1)/1.1));om.addScaledVector(u,.05*e).addScaledVector(f,.018*y.dot(f)).add(V(0,0,-s*.012*e))}
    const A=s<0&&P.a2?P.a2:P.a,b=A?V(A[0],A[1],s*A[2]):kl.clone().add(V(P.as[0],P.as[1],s*P.as[2]));
    r[s]={om,kl,kol:ik(om,h,L1,L2,V(P.e[0],P.e[1],s*P.e[2])),bac:ik(kl,b,B1,B2,V(P.k[0],P.k[1],s*P.k[2])),fa:(s<0&&P.f2!=null?P.f2:P.f||0)}}
  return r}
const ara=(a,b,t)=>typeof a==='number'?a+(b-a)*t:Array.isArray(a)?a.map((x,i)=>ara(x,b[i],t)):a;
function slerp(a,b,t){const o=Math.acos(Math.min(1,Math.max(-1,a.dot(b))));if(o<.001)return a.clone();return a.clone().multiplyScalar(Math.sin((1-t)*o)).addScaledVector(b,Math.sin(t*o)).normalize()}
const mt=()=>kur.m??=new T.Matrix4();
function yonel(o,pos,y,on){const x=on.clone().addScaledVector(y,-on.dot(y)).normalize(),z=x.clone().cross(y);o.position.copy(pos);o.quaternion.setFromRotationMatrix(mt().makeBasis(x,y,z))}
function poz(h,t){
  const P={};for(const k of new Set([...Object.keys(h.A),...Object.keys(h.B)])){const d=k==='f'?0:undefined,a=h.A[k]??d,b=h.B[k]??d;P[k]=a!==undefined&&b!==undefined?ara(a,b,t):a??b}
  const r=coz(P),a=h.sA??=coz(h.A),b=h.sB??=coz(h.B);
  for(const s of[1,-1])for(const[y,k]of[['yayK','kol'],['yayB','bac']])if(h[y])for(const d of['d1','d2','q'])r[s][k][d]=slerp(a[s][k][d],b[s][k][d],t);
  for(const s of[1,-1]){const o=r[s];o.di=o.om.clone().addScaledVector(o.kol.d1,L1);o.el=o.di.clone().addScaledVector(o.kol.d2,L2);o.dz=o.kl.clone().addScaledVector(o.bac.d1,B1);o.bi=o.dz.clone().addScaledVector(o.bac.d2,B2)}
  return r}
function giydir(r){
  if(S)return sporcuGiydir(r);
  yonel(kemik.g,r.p,r.u,r.f);
  for(const s of[1,-1]){const o=r[s],n=o.kol.q.clone().negate();yonel(kemik['u'+s],o.om,o.kol.d1,n);yonel(kemik['f'+s],o.di,o.kol.d2,n);yonel(kemik['t'+s],o.kl,o.bac.d1,o.bac.q);yonel(kemik['i'+s],o.dz,o.bac.d2,o.bac.q);
    const a=kemik['a'+s];a.position.copy(o.bi);a.rotation.set(0,0,o.fa*der)}}
/* ---- aletler ---- */
const kutu=(mat,x,y,z,w,h,d,rot=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);o.rotation.z=rot;o.castShadow=o.receiveShadow=true;alet.add(o);return o};
const cub=(mat,r)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,1,16),mat);o.castShadow=true;alet.add(o);return o};
const uzat=(o,a,b)=>{const d=b.clone().sub(a),l=d.length()||.001;o.position.copy(a).addScaledVector(d,.5);o.scale.y=l;o.quaternion.setFromUnitVectors(V(0,1,0),d.multiplyScalar(1/l))};
const direk=(a,b,r=.022,m=M.demir)=>{const o=cub(m,r);uzat(o,V(...a),V(...b));return o};
const disk=(r,w,m)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,w,32),m);o.rotation.x=Math.PI/2;o.castShadow=true;return o};
function halter(buyuk=.19){const g=new T.Group(),c=new T.Mesh(new T.CylinderGeometry(.013,.013,1.75,14),M.celik);c.rotation.x=Math.PI/2;c.castShadow=true;g.add(c);for(const s of[1,-1]){const a=disk(buyuk,.035,M.plk);a.position.z=s*.68;const b=disk(buyuk*.72,.03,M.demir);b.position.z=s*.72;g.add(a,b)}alet.add(g);return g}
function dambil(){const g=new T.Group();const c=new T.Mesh(new T.CylinderGeometry(.014,.014,.17,12),M.celik);g.add(c);for(const s of[1,-1]){const a=new T.Mesh(new T.CylinderGeometry(.052,.052,.07,20),M.demir);a.position.y=s*.095;a.castShadow=true;g.add(a)}alet.add(g);return g}
const orta=(r,k)=>r[1][k].clone().add(r[-1][k]).multiplyScalar(.5);
const STA={
  sirt:(A,r)=>{const m=r.p.clone().addScaledVector(r.u,.3).addScaledVector(r.f,-.175);kutu(M.ped,m.x,m.y,0,.075,.82,.3,-A.t*der);const q=r.p.clone().addScaledVector(r.u,.42).addScaledVector(r.f,-.2);direk([q.x,q.y,0],[q.x-(A.t<-80?0:.12),.02,0]);direk([q.x-.12,.02,.24],[q.x-.12,.02,-.24])},
  oturak:A=>{const x=A.p[0]+(A.t<-80?.0:.1),y=A.p[1]-.145;kutu(M.ped,x,y,0,.42,.07,.32);direk([x,y-.03,0],[x,.02,0]);direk([x,.02,.22],[x,.02,-.22])},
  gogus:(A,r)=>{const u=A.t>80,m=r.p.clone().addScaledVector(r.u,u?.2:.34).addScaledVector(r.f,.175);kutu(M.ped,m.x,m.y,0,.07,u?.9:.42,.27,-A.t*der);if(u){direk([.35,m.y,0],[.35,.02,0]);direk([-.15,m.y,0],[-.15,.02,0])}else{const q=m.clone().addScaledVector(r.f,.03);direk([q.x,q.y,0],[q.x+.12,.02,0]);direk([q.x+.12,.02,.24],[q.x+.12,.02,-.24])}},
  direk:(A,r)=>{for(const s of[1,-1]){direk([-.62,0,s*.55],[-.62,1.12,s*.55],.025);direk([-.62,.02,s*.55],[-.2,.02,s*.55])}},
  barfiks:()=>{direk([0,2.15,-.62],[0,2.15,.62],.016,M.celik);for(const s of[1,-1])direk([0,0,s*.75],[0,2.2,s*.75],.03);direk([0,2.2,-.75],[0,2.2,.75],.03)},
  notrbar:()=>{for(const s of[1,-1]){direk([-.09,2.15,s*.23],[.09,2.15,s*.23],.016,M.celik);direk([-.09,2.15,s*.23],[-.09,2.28,s*.23],.014,M.celik);direk([.09,2.15,s*.23],[.09,2.28,s*.23],.014,M.celik);direk([0,0,s*.75],[0,2.3,s*.75],.03);direk([-.09,2.28,s*.23],[.09,2.28,s*.23],.014)}direk([0,2.3,-.75],[0,2.3,.75],.03)},
  paralel:()=>{for(const s of[1,-1]){direk([-.35,1.05,s*.27],[.35,1.05,s*.27],.018,M.celik);direk([-.3,0,s*.27],[-.3,1.05,s*.27]);direk([.3,0,s*.27],[.3,1.05,s*.27])}},
  uylukped:A=>{const y=A.p[1]+.12;for(const s of[1,-1]){const o=disk(.05,.2,M.ped);o.position.set(.3,y,s*.13);alet.add(o)}direk([.3,y,-.26],[.3,y,.26],.014,M.celik)},
  uylukalt:()=>{kutu(M.ped,-.33,.525,0,.24,.07,.36)},
  ayakped:()=>{kutu(M.demir,-.36,.01,0,.34,.03,.6)},
  ayakplaka:()=>{kutu(M.demir,.88,.27,0,.03,.34,.5,-.25)},
  kule:(A,r,x)=>{x=+x;const y=x<0?-1:1;direk([x+.12*y,0,0],[x+.12*y,2.25,0],.035);direk([x+.12*y,.02,-.28],[x+.12*y,.02,.28],.03);for(let i=0;i<7;i++)kutu(M.celik,x+.24*y,.12+i*.062,0,.11,.052,.24)},
  ikikule:()=>{for(const s of[1,-1]){direk([-.4,0,s*1.3],[-.4,2.2,s*1.3],.035);for(let i=0;i<6;i++)kutu(M.celik,-.5,.12+i*.062,s*1.3,.11,.052,.2)}},
  basamak:()=>{kutu(M.demir,.25,.06,0,.28,.12,.55);direk([.55,0,.4],[.55,1.75,.4],.03);direk([.55,0,-.4],[.55,1.75,-.4],.03)},
  platform:()=>{const f=25*der,x=.42+Math.sin(f)*.1+Math.cos(f)*.07,y=.28-Math.cos(f)*.1+Math.sin(f)*.07;kutu(M.demir,x,y,0,.5,.035,.62,f);direk([x+.1,y,.2],[x+.1,0,.2]);direk([x+.1,y,-.2],[x+.1,0,-.2])},
  ray:()=>{for(const s of[1,-1])direk([.12,.05,s*.24],[-.88,1.8,s*.24],.02,M.celik);direk([-.88,1.8,-.24],[-.88,1.8,.24]);direk([-.88,1.8,0],[-.95,0,0],.03)},
  sarkac:()=>{for(const s of[1,-1]){direk([-.95,0,s*.36],[-.75,1.95,s*.36],.03)}direk([-.75,1.95,-.36],[-.75,1.95,.36],.03);direk([-.95,.02,-.36],[-.95,.02,.36],.03)},
  altsehpa:()=>{kutu(M.ped,-.56,.36,0,.34,.09,.95);direk([-.56,.32,.36],[-.56,0,.36],.03);direk([-.56,.32,-.36],[-.56,0,-.36],.03)},
  arkasehpa:()=>{kutu(M.ped,-.66,.42,0,.34,.08,.6);direk([-.66,.4,.2],[-.66,0,.2],.03);direk([-.66,.4,-.2],[-.66,0,-.2],.03)},
  minder:()=>{kutu(M.minder,-.05,.004,0,2.1,.014,.8)}
};
const DIN={
  bar:()=>{const g=halter();return r=>g.position.copy(orta(r,'el'))},
  omuzbar:()=>{const g=halter();return r=>g.position.copy(r.p).addScaledVector(r.u,.44).addScaledVector(r.f,-.12)},
  kalcabar:()=>{const g=halter(),p=disk(.045,.36,M.ped);g.add(p);return r=>g.position.copy(r.p).addScaledVector(r.f,.165).addScaledVector(r.u,-.02)},
  db:(h,e)=>{const g=[dambil(),dambil()];return r=>[1,-1].forEach((s,i)=>{g[i].position.copy(r[s].el);
    /* sap, ön kola dik kalsın */
    const o=e==='x'?V(1,0,0):V(0,0,1),d=r[s].kol.d2,a=e==='x'?r[s].kol.q.clone().negate():o;a.addScaledVector(d,-a.dot(d)).normalize();g[i].quaternion.setFromUnitVectors(V(0,1,0),a)})},
  gob:()=>{const g=dambil();g.scale.setScalar(1.35);return r=>{g.position.copy(orta(r,'el'));g.position.y-=.03}},
  cubuk:(h,w)=>{const o=cub(M.celik,.014);w=+w;return r=>{const m=orta(r,'el');uzat(o,m.clone().setZ(-w),m.clone().setZ(w))}},
  sap:(h,e)=>{const g=[cub(M.taban,.018),cub(M.taban,.018)],d=e==='x'?V(.07,0,0):e==='y'?V(0,.075,0):V(0,0,.075);return r=>[1,-1].forEach((s,i)=>uzat(g[i],r[s].el.clone().sub(d),r[s].el.clone().add(d)))},
  halat:()=>{const g=[cub(M.minder,.013),cub(M.minder,.013)],t=[elips(alet,M.taban,0,0,0,.026,.026,.026),elips(alet,M.taban,0,0,0,.026,.026,.026)];return(r,o)=>{const m=orta(r,'el'),y=o.kab?o.kab.clone().sub(m).normalize():V(1,0,0),b=m.clone().addScaledVector(y,.13);[1,-1].forEach((s,i)=>{const u=r[s].el.clone().addScaledVector(r[s].el.clone().sub(b).normalize(),.06);uzat(g[i],b,u);t[i].position.copy(u)});o.uc=b}},
  kab:(h,x,y,z)=>{const c=cub(M.kablo,.006),a=V(+x,+y,+z),m=disk(.055,.03,M.celik);m.position.copy(a);alet.add(m);const w=h.d.some(q=>/^sap/.test(q))?cub(M.celik,.012):null;return(r,o)=>{const e=o.uc||orta(r,'el');if(w)uzat(w,r[1].el,r[-1].el);uzat(c,a,e)}},
  kabtek:(h,x,y,z)=>{const c=[cub(M.kablo,.006),cub(M.kablo,.006)];return r=>[1,-1].forEach((s,i)=>uzat(c[i],V(+x,+y,s*z),r[s].el))},
  kol:(h,x,y,z)=>{const c=[cub(M.demir,.02),cub(M.demir,.02)];for(const s of[1,-1]){const e=disk(.045,.07,M.celik);e.position.set(+x,+y,s*z);alet.add(e)}direk([+x,+y,-z],[+x,+y,+z],.022);direk([+x,+y,0],[+x-(x<0?.1:-.1),0,0],.03);return r=>[1,-1].forEach((s,i)=>uzat(c[i],V(+x,+y,s*z),r[s].el))},
  tbar:()=>{const c=cub(M.celik,.018),w=[disk(.17,.035,M.plk),disk(.17,.035,M.plk)],q=cub(M.taban,.016);w.forEach(o=>{o.rotation.set(0,0,Math.PI/2);alet.add(o)});return r=>{const m=orta(r,'el'),a=V(-1.15,.05,0),u=m.clone().addScaledVector(m.clone().sub(a).normalize(),.32);uzat(c,a,u);uzat(q,m.clone().setZ(-.13),m.clone().setZ(.13));w.forEach((o,i)=>{o.position.copy(u).addScaledVector(m.clone().sub(u).normalize(),.05+i*.045);o.quaternion.copy(c.quaternion)})}},
  dizped:()=>{const o=kutu(M.ped,0,0,0,.34,.07,.42),d=cub(M.demir,.028);return r=>{const m=orta(r,'dz');o.position.set(m.x-.1,m.y-.095,0);uzat(d,V(m.x-.1,0,0),o.position)}},
  dirsekped:()=>{const g=[kutu(M.ped,0,0,0,.09,.13,.045),kutu(M.ped,0,0,0,.09,.13,.045)],c=[cub(M.demir,.016),cub(M.demir,.016)];return r=>[1,-1].forEach((s,i)=>{const d=r[s].kol.d1,y=V(0,-d.z*s,d.y*s).normalize();const n=V(0,-d.z,d.y).normalize();if(n.z*s<0||(Math.abs(n.z)<.3&&n.y>0))n.negate();const m=r[s].om.clone().addScaledVector(d,.23).addScaledVector(V(0,-Math.abs(d.z),-d.y*s).normalize().multiplyScalar(-1).multiply(V(0,-1,1)),0);m.addScaledVector(V(0,d.z*s,-d.y*s).normalize(),.075);g[i].position.copy(m);g[i].quaternion.setFromUnitVectors(V(0,1,0),d);uzat(c[i],V(-.3,r[s].om.y,s*.19),m)})},
  incikped:(h,y)=>{y=+y;const o=disk(.05,.42,M.ped);alet.add(o);const c=cub(M.demir,.018);return r=>{const m=orta(r,'bi').addScaledVector(r[1].bac.d2,-.07).addScaledVector(r[1].bac.q,y*.09);o.position.copy(m);uzat(c,r[1].dz.clone().setZ(.24),m.clone().setZ(.24))}},
  plaka:()=>{const o=kutu(M.demir,0,0,0,.62,.04,.72),c=[cub(M.celik,.02),cub(M.celik,.02)];return(r,_,h)=>{const f=h.A.f*der,s=V(Math.sin(f),-Math.cos(f),0),m=V((r.P.a[0]),r.P.a[1],0);o.position.copy(m).addScaledVector(s,.1);o.rotation.z=f;[1,-1].forEach((q,i)=>{uzat(c[i],V(.28,.28,q*.42),V(1.25,1.25,q*.42))})}},
  dsirt:()=>{const o=kutu(M.ped,0,0,0,.075,.8,.32),g=[kutu(M.ped,0,0,0,.16,.06,.09),kutu(M.ped,0,0,0,.16,.06,.09)];return r=>{o.position.copy(r.p).addScaledVector(r.u,.3).addScaledVector(r.f,-.175);o.rotation.z=-r.P.t*der;[1,-1].forEach((s,i)=>{g[i].position.copy(r.p).addScaledVector(r.u,.565).addScaledVector(r.f,-.05).setZ(s*.135);g[i].rotation.z=-r.P.t*der})}},
  sarkackol:()=>{const c=[cub(M.demir,.022),cub(M.demir,.022)];return r=>[1,-1].forEach((s,i)=>uzat(c[i],V(-.75,1.95,s*.18),r.p.clone().addScaledVector(r.u,.1).addScaledVector(r.f,-.22).setZ(s*.18)))},
  omuzped:()=>{const g=[kutu(M.ped,0,0,0,.24,.06,.1),kutu(M.ped,0,0,0,.24,.06,.1)],c=[cub(M.demir,.022),cub(M.demir,.022)];return r=>[1,-1].forEach((s,i)=>{g[i].position.copy(r.p).addScaledVector(r.u,.565).add(V(.04,0,s*.14));uzat(c[i],g[i].position.clone().add(V(.1,0,0)),V(.55,g[i].position.y,s*.4))})}
};
function kurAlet(h){
  if(alet){sah.remove(alet);alet.traverse(o=>{if(o.geometry&&o.geometry!==kur.k)o.geometry.dispose()})}
  alet=new T.Group();sah.add(alet);guncel=[];const r=poz(h,0);
  for(const q of h.s){const[a,b]=q.split(':');STA[a](h.A,r,b)}
  for(const q of h.d){const[a,b='']=q.split(':');guncel.push(DIN[a](h,...b.split(',')))}
  /* kadraj: iki pozdaki bütün eklemler görünsün */
  const k=new T.Box3();for(const t of[0,.5,1]){const x=poz(h,t);k.expandByPoint(x.p.clone().addScaledVector(x.u,.82));for(const s of[1,-1])for(const n of['om','di','el','kl','dz','bi'])k.expandByPoint(x[s][n])}
  if(h.vit){alan={c:V(0,h.vit.y,0),r:1,h:h.vit.h,w:.36};return}
  k.min.y=Math.min(k.min.y,.02);k.expandByScalar(.06);const o=k.getBoundingSphere(new T.Sphere());alan={c:o.center,r:o.radius,h:(k.max.y-k.min.y)/2,w:Math.hypot(k.max.x-k.min.x,(k.max.z-k.min.z))/2}}
function boya(h){if(S)return sporcuBoya(h);for(const k in KAS)kasM[k].color.set(h.k.includes(k)?0xdf1f26:h.i.includes(k)?0xf0956b:k==='kalca'?0x2b3440:0xdda683)}
const SURE=[.5,1.5,.5,2];
function dongu(z){
  requestAnimationFrame(dongu);if(!simdi||!tuval.isConnected||document.hidden){son=z;return}
  const dt=Math.min(.1,(z-son)/1000);son=z;if(oyna)gecen+=dt;
  const vt=simdi.vit;if(vt&&oyna&&!vt.el&&(vt.z=(vt.z||0)+dt)>5.5){vt.z=0;hedefAz=hedefAz>0?-66:62}
  if(Math.abs(hedefAz-az)>.1){az+=(hedefAz-az)*Math.min(1,dt*(vt&&!vt.el?1.7:7));ihtiyac=true}
  const w=tuval.parentElement.clientWidth,h=tuval.parentElement.clientHeight;if(!w||!h)return;
  if(dongu.w!==w||dongu.h!==h){dongu.w=w;dongu.h=h;ren.setSize(w,h,false);kam.aspect=w/h;kam.updateProjectionMatrix();ihtiyac=true}
  if(!oyna&&!ihtiyac)return;ihtiyac=false;ciz()}
function ciz(){
  let q=gecen%(SURE[0]+SURE[1]+SURE[2]+SURE[3]),t,ev=0;const e=x=>x*x*(3-2*x);
  if(q<SURE[0])t=0;else if((q-=SURE[0])<SURE[1])t=e(q/SURE[1]);else if((q-=SURE[1])<SURE[2])t=1;else{t=1-e((q-SURE[2])/SURE[3]);ev=1}
  const r=poz(simdi,t);const o={};const kb=simdi.d.find(x=>/^kab:/.test(x));if(kb)o.kab=V(...kb.slice(4).split(',').map(Number));guncel.forEach(f=>f(r,o,simdi));r.uc=o.uc;giydir(r);
  const tan=Math.tan(15*der),d=Math.max(alan.h/tan,alan.w/(tan*kam.aspect))*1.1+.5,a=az*der,yk=.2;
  kam.position.set(alan.c.x+Math.sin(a)*Math.cos(yk)*d,alan.c.y+Math.sin(yk)*d,Math.cos(a)*Math.cos(yk)*d);kam.lookAt(alan.c.x,alan.c.y-.05,0);ren.render(sah,kam);
  if(altyazi&&altyazi.dataset.e!==String(ev)){altyazi.dataset.e=ev;altyazi.textContent=simdi.c[ev]}
}
async function goster(el,n){
  const h=typeof n==='string'?bul(n):n;kap=el;if(!h)return;altyazi=document.getElementById('altyazi');if(altyazi)altyazi.textContent=h.c[0];
  try{await yukle();if(!dongu.b){dongu.b=1;requestAnimationFrame(dongu)}}catch{if(kap===el)el.dataset.durum='Model yüklenemedi. Uygulamayı kapatıp yeniden aç.';return}
  if(kap!==el||!el.isConnected)return;el.dataset.durum='';el.prepend(tuval);tuval.setAttribute('aria-label',h.n+', hareketli gösterim');
  if(simdi!==h){simdi=h;gecen=0;if(altyazi)delete altyazi.dataset.e;az=hedefAz=h.az;boya(h);kurAlet(h)}ihtiyac=true}
/* Liste için küçük resim. Sahneyi geçici kullanır, sonra gösterim yeniden kurulur. */
async function resimYap(n,g=230,y=210,t=.55){
  const h=bul(n);if(!h)return'';await yukle();if(!resimYap.d){resimYap.d=1;if(!dongu.b){dongu.b=1;requestAnimationFrame(dongu)}}
  const e=[az,oyna,gecen,simdi,hedefAz];simdi=h;az=hedefAz=h.az;boya(h);kurAlet(h);ren.setPixelRatio(1);ren.setSize(g,y,false);kam.aspect=g/y;kam.updateProjectionMatrix();
  gecen=SURE[0]+SURE[1]*t;ciz();const u=tuval.toDataURL('image/png');[az,oyna,gecen,simdi,hedefAz]=e;ren.setPixelRatio(Math.min(2,devicePixelRatio||1));dongu.w=0;
  const o=simdi,k=tuval.parentElement;if(o&&k&&tuval.isConnected&&k.clientWidth){boya(o);kurAlet(o);const w=k.clientWidth,q=k.clientHeight;dongu.w=w;dongu.h=q;ren.setSize(w,q,false);kam.aspect=w/q;kam.updateProjectionMatrix();ciz()}else simdi=null;return u}
/* Giriş ekranı: ayakta duran sporcu, günün kasları boyalı, yavaşça önünü ve arkasını döner */
function vitrin(el,k,i,bacak){const s=v(AYAKTA,{hs:[.02,-.545,.12],e:[-1,.1,.35]});
  return goster(el,{n:'Bugün çalışacak kaslar',k,i,c:['',''],y:[],x:'',s:[],d:[],az:/kalca|arkabacak|kanat|sirt|bel|baldir/.test(k[0])?-66:62,A:s,B:v(s,{t:2,hs:[.025,-.54,.13]}),vit:bacak?{y:.8,h:.9}:{y:1.2,h:.455}})}
return{KAS,H,bul,resim:resimYap,goster,vitrin,oynat(){oyna=!oyna;ihtiyac=true;return oyna},oynuyor:()=>oyna,cevir(){hedefAz+=60;ihtiyac=true},
 /* deneme için */kare(t){oyna=false;gecen=t;ihtiyac=true;ciz()}}
})();
