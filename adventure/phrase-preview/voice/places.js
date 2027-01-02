'use strict';
const views={garden:[
 {"code":"pamukkale","tr":"Pamukkale Travertenleri","ru":"Травертины Памуккале","city":"Denizli","author":"Antoine Taveneaux","license":"by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Pamukkale_30.jpg","y":0.5,"pool":[500,229,156,42],"sun":[234,86],"topic":"Осмотр достопримечательностей","topicId":"osmotr-dostoprimechatelnostey","src":"places/pamukkale.webp","ratio":1.8251},
 {"code":"koycegiz","tr":"Köyceğiz Gölü","ru":"Озеро Кёйджегиз","city":"Muğla","author":"Mustafa Orhon","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:MOLK01.jpg","y":0.5,"pool":[637,338,302,62],"sun":[334,191],"topic":"Общепринятые слова","topicId":"obscheprinyatye-slova","src":"places/koycegiz.webp","ratio":1.49766},
 {"code":"kursunlu","tr":"Kurşunlu Şelalesi","ru":"Водопад Куршунлу","city":"Antalya","author":"Nedim Ardoğa","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Kur%C5%9Funlu_waterfall.JPG","y":0.52,"topic":"Приветствие","topicId":"privetstvie","src":"places/kursunlu.webp","ratio":1.33333},
 {"code":"ayvalik","tr":"Ayvalık","ru":"Побережье Айвалыка","city":"Balıkesir","author":"Esther Lee","license":"by/2.0","url":"https://commons.wikimedia.org/wiki/File:Ayval%C4%B1k,_Turkey.jpg","y":0.5,"pool":[115,266,89,12],"sun":[710,99],"topic":"В городе","topicId":"v-gorode","src":"places/ayvalik.webp","ratio":2.07343},
 {"code":"egirdir","tr":"Eğirdir Gölü","ru":"Озеро Эгирдир","city":"Isparta","author":"Ingo Mehling","license":"by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Lake_Egirdir.jpg","y":0.5,"pool":[622,271,225,61],"sun":[335,90],"topic":"Мнения","topicId":"mneniya","src":"places/egirdir.webp","ratio":2.31884},
 {"code":"bafa","tr":"Bafa Gölü","ru":"Озеро Бафа","city":"Ege","author":"Mchtbayram","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Bafa_lake_1.jpg","y":0.5,"pool":[453,289,146,26],"sun":[703,79],"topic":"Ресторан","topicId":"restoran","src":"places/bafa.webp","ratio":1.77778},
 {"code":"saklikent","tr":"Saklıkent Kanyonu","ru":"Каньон Саклыкент","city":"Muğla","author":"Cobija","license":"zero/1.0","url":"https://commons.wikimedia.org/wiki/File:Sakl%C4%B1kent_Kanyonu_(2).jpg","y":0.5,"weather":"dry","sun":[578,76],"topic":"Вопросительные слова","topicId":"voprositelnye-slova","src":"places/saklikent.webp","ratio":1.33333},
 {"code":"karagol","tr":"Borçka Karagöl","ru":"Озеро Карагёль","city":"Artvin","author":"Laz","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Karagol_in_Borcka.jpg","y":0.5,"pool":[378,350,290,36],"sun":[392,125],"topic":"Здоровье","topicId":"zdorove","src":"places/karagol.webp","ratio":0.97959},
 {"code":"kelebek","tr":"Kelebekler Vadisi","ru":"Долина бабочек","city":"Fethiye","author":"Claus P. Heibel (faktor1komma5)","license":"by/2.0","url":"https://commons.wikimedia.org/wiki/File:Kelebekler_Vadisi_(1).jpg","y":0.5,"pool":[530,385,85,38],"sun":[854,43],"topic":"Развлечения, отдых","topicId":"razvlecheniya-otdyh","src":"places/kelebek.webp","ratio":1.72043},
 {"code":"iznik","tr":"İznik Gölü","ru":"Озеро Изник","city":"Bursa","author":"Arif miletli","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:%C4%B0znik%27e_panoramik_bir_bak%C4%B1%C5%9F.jpg","y":0.5,"pool":[652,268,226,41],"sun":[625,76],"topic":"Бизнес: бухгалтерия","topicId":"biznes-buhgalteriya","src":"places/iznik.webp","ratio":3.40426},
 {"code":"van","tr":"Van Gölü · Akdamar Adası","ru":"Остров Акдамар на озере Ван","city":"Van","author":"gozturk","license":"by/3.0","url":"https://commons.wikimedia.org/wiki/File:Akhtamar_Island_on_Lake_Van_with_the_Armenian_Cathedral_of_the_Holy_Cross.jpg","y":0.5,"pool":[186,254,116,81],"sun":[715,82],"topic":"Знакомство","topicId":"znakomstvo","src":"places/van.webp","ratio":1.493},
 {"code":"manavgat","tr":"Manavgat Şelalesi","ru":"Водопад Манавгат","city":"Antalya","author":"Spiritia","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Manavgat_River_5.jpg","y":1,"topic":"В банке · вопросы и проблемы","topicId":"bank-help","src":"places/manavgat.webp","ratio":1.77258},
 {"code":"kusadasi","tr":"Kuşadası","ru":"Бухта Кушадасы","city":"Aydın","author":"jpitha","license":"by-sa/2.0","url":"https://commons.wikimedia.org/wiki/File:Ku%C5%9Fadas%C4%B1_Overlook.jpg","y":0.5,"pool":[386,421,274,39],"sun":[351,119],"topic":"Бизнес: встречи и офис","topicId":"biznes-vstrechi-i-ofis","src":"places/kusadasi.webp","ratio":1.89349},
 {"code":"akyaka","tr":"Akyaka","ru":"Сады Акьяки","city":"Muğla","author":"AylinMurtezaoglu","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Akyaka_Houses.jpeg","y":0.5,"weather":"dry","sun":[218,84],"topic":"Как действовать в экстренной ситуации","topicId":"kak-deystvovat-v-ekstrennoy-situacii","src":"places/akyaka.webp","ratio":1.493},
 {"code":"tuz","tr":"Tuz Gölü","ru":"Солёное озеро Туз","city":"İç Anadolu","author":"Livin4wheel","license":"zero/1.0","url":"https://commons.wikimedia.org/wiki/File:Lake_Tuz,_Turkey_(Unsplash_O0uCm1WLnA0).jpg","y":0.5,"pool":[306,346,251,36],"sun":[367,119],"topic":"Как поменять деньги","topicId":"kak-pomenyat-dengi","src":"places/tuz.webp","ratio":1.33333},
 {"code":"kekova","tr":"Kekova Adası","ru":"Остров Кекова","city":"Antalya","author":"Alessandro57","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:KekovaFromWest.jpg","y":0.5,"pool":[558,357,344,68],"sun":[519,121],"topic":"На таможне","topicId":"na-tamozhne","src":"places/kekova.webp","ratio":1.33333},
 {"code":"belgrad","tr":"Belgrad Ormanı","ru":"Белградский лес","city":"İstanbul","author":"Mohsen Fayazi","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Marsh-Belgrad-Forest2.jpg","y":0.5,"pool":[518,317,93,42],"sun":[506,84],"topic":"Некоторые полезные надписи и вывески","topicId":"nekotorye-poleznye-nadpisi-i-vyveski","src":"places/belgrad.webp","ratio":1.33333},
 {"code":"uludag","tr":"Uludağ","ru":"Гора Улудаг","city":"Bursa","author":"Kartal Arikan","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Uluda%C4%9F_-_Olympos_Misios.jpg","y":0.5,"weather":"snow","sun":[315,120],"topic":"О погоде","topicId":"o-pogode","src":"places/uludag.webp","ratio":1.5},
 {"code":"datca","tr":"Eski Datça","ru":"Цветущие улочки Датчи","city":"Muğla","author":"Semih Ekinci","license":"by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Old_Datca_-_Eski_Dat%C3%A7a_-_panoramio.jpg","y":0.5,"weather":"dry","sun":[521,100],"topic":"Покупки, сервис","topicId":"pokupki-servis","src":"places/datca.webp","ratio":1.33333},
 {"code":"oludeniz","tr":"Ölüdeniz","ru":"Голубая лагуна Олюдениз","city":"Fethiye","author":"Andrzej Szkopiński","license":"by/3.0","url":"https://commons.wikimedia.org/wiki/File:Paragliding_view_oludeniz_-_panoramio_(2).jpg","y":0.5,"pool":[712,373,163,54],"sun":[614,63],"topic":"Путешествие","topicId":"puteshestvie","src":"places/oludeniz.webp","ratio":1.33333},
 {"code":"balikli","tr":"Balıklıgöl","ru":"Озеро Балыклыгёль","city":"Şanlıurfa","author":"Anadolu","license":"by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Bal%C4%B1kl%C4%B1g%C3%B6l_Urfa2.jpg","y":0.5,"pool":[359,362,179,45],"sun":[269,55],"topic":"Устойчивые выражения со словом «Allah»","topicId":"ustoychivye-vyrazheniya-so-slovom-allah","src":"places/balikli.webp","ratio":1.33333},
 {"code":"cirali","tr":"Çıralı Sahili","ru":"Пляж Чиралы","city":"Antalya","author":"Alinihatmataraci","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:%C3%87%C4%B1ral%C4%B1,_Kemer_cropped.jpg","y":0.5,"pool":[738,324,152,42],"sun":[788,45],"topic":"В отеле","topicId":"v-otele","src":"places/cirali.webp","ratio":1.44578},
 {"code":"uluabat","tr":"Uluabat Gölü","ru":"Закат на озере Улуабат","city":"Bursa","author":"Nozomiuk","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Uykuda.jpg","y":0.5,"pool":[744,405,149,38],"sun":[712,261],"topic":"Время","topicId":"vremya","src":"places/uluabat.webp","ratio":1.5},
 {"code":"ihlara","tr":"Ihlara Vadisi","ru":"Долина Ихлара","city":"Aksaray","author":"Tevfik Teker","license":"by/3.0","url":"https://commons.wikimedia.org/wiki/File:Ihlara_Valley_-_panoramio_(31).jpg","y":0.5,"weather":"dry","sun":[332,53],"topic":"Бизнес: переговоры","topicId":"biznes-peregovory","src":"places/ihlara.webp","ratio":1.5},
 {"code":"golcuk","tr":"Gölcük Gölü","ru":"Кратерное озеро Гёльджюк","city":"Isparta","author":"Ömer Burak Tercan","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Isparta_G%C3%B6lc%C3%BCk_G%C3%B6l%C3%BC.jpg","y":0.5,"pool":[498,410,284,44],"sun":[628,165],"topic":"Бизнес: инвестиции","topicId":"biznes-investicii","src":"places/golcuk.webp","ratio":1.50943},
 {"code":"goreme","tr":"Göreme","ru":"Скалы Гёреме","city":"Nevşehir","author":"MusikAnimal","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:G%C3%B6reme_town_and_valley_2015.JPG","y":0.5,"weather":"dry","sun":[711,103],"topic":"Бизнес: маркетинг","topicId":"biznes-marketing","src":"places/goreme.webp","ratio":1.5},
 {"code":"uzungol","tr":"Uzungöl","ru":"Долина Узунгёль","city":"Trabzon","author":"Ozbakanelwan","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Uzung%C3%B6l,_Trabzon.jpg","y":0.5,"weather":"dry","sun":[497,107],"topic":"Бизнес: стратегия и политика","topicId":"biznes-strategiya-i-politika","src":"places/uzungol.webp","ratio":1.33333},
 {"code":"abant","tr":"Abant Gölü","ru":"Озеро Абант","city":"Bolu","author":"Eyeintheair","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Bolu_Abant_Tabiat_Park%C4%B1_Havadan_G%C3%B6r%C3%BCn%C3%BCm_Sonbahar_-_T%C3%BCrkiye.jpg","y":0.68,"topic":"Бизнес: управление персоналом","topicId":"biznes-upravlenie-personalom","src":"places/abant.webp","ratio":1.43243},
 {"code":"hazar","tr":"Hazar Gölü","ru":"Озеро Хазар","city":"Elazığ","author":"Şenol zümrüt","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Hazar_G%C3%B6l%C3%BC_ve_%C3%A7am_a%C4%9Fa%C3%A7lar%C4%B1.jpg","y":0.5,"pool":[151,324,130,63],"sun":[715,90],"topic":"Бизнес: налоги","topicId":"biznes-nalogi","src":"places/hazar.webp","ratio":1.5},
 {"code":"marmaris","tr":"Marmaris Koyu","ru":"Бухта Мармариса","city":"Muğla","author":"Mstyslav Chernov","license":"by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Marmaris_harbor_(aerial_view),_Mu%C4%9Fla_Province,_southwest_Turkey,_Mediterranean.jpg","y":0.5,"pool":[628,366,171,54],"sun":[501,47],"topic":"Бизнес: юриспруденция","topicId":"biznes-yurisprudenciya","src":"places/marmaris.webp","ratio":2.30216},
 {"code":"patara","tr":"Patara Plajı","ru":"Пляж Патара","city":"Antalya","author":"Abdullah kıyga","license":"by/3.0","url":"https://commons.wikimedia.org/wiki/File:The_homeland_of_Caretta_caretta._Patara_beach,_Dalyan,_Antalya_%C2%A9Abdullah_Kiyga_-_panoramio.jpg","y":0.5,"pool":[208,329,131,59],"sun":[331,79],"topic":"Семья","topicId":"semya","src":"places/patara.webp","ratio":1.33333},
 {"code":"duden","tr":"Yukarı Düden Şelalesi","ru":"Верхний водопад Дюден","city":"Antalya","author":"Saffron Blaze","license":"by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Upper_Duden_Falls.jpg","y":0.63,"topic":"Мой день","topicId":"moy-den","src":"places/duden.webp","ratio":0.71408},
 {"code":"tortum","tr":"Tortum Şelalesi","ru":"Водопад Тортум","city":"Erzurum","author":"Turkyucel","license":"by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Tortum_selale_2.jpg","y":0.96,"weather":"falls","sun":[568,67],"topic":"Жалобы и проблемы","topicId":"zhaloby-problemy","src":"places/tortum.webp","ratio":1.33333},
 {"code":"gokceada","tr":"Gökçeada","ru":"Остров Гёкчеада","city":"Çanakkale","author":"SahinBasaran","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:G%C3%B6k%C3%A7eada_Manzaras%C4%B1.jpg","y":0.5,"pool":[590,106,181,21],"sun":[775,33],"topic":"Работа","topicId":"rabota","src":"places/gokceada.webp","ratio":1.33333},
 {"code":"cesme","tr":"Çeşme Kıyıları","ru":"Берег Чешме","city":"İzmir","author":"Nihat1988","license":"by/3.0","url":"https://commons.wikimedia.org/wiki/File:A_photo_from_%C3%87e%C5%9Fme,_Turkey.jpg","y":0.5,"pool":[694,250,223,86],"sun":[379,56],"topic":"Банкомат · снять и внести деньги","topicId":"bank-atm","src":"places/cesme.webp","ratio":1.33333},
 {"code":"iztuzu","tr":"İztuzu Plajı","ru":"Пляж Изтузу","city":"Dalyan","author":"FurkanYalcin3","license":"by/3.0","url":"https://commons.wikimedia.org/wiki/File:Iztuzu_beach.jpg","y":0.5,"pool":[208,306,143,38],"sun":[549,76],"topic":"Мобильный банк · счета и переводы","topicId":"bank-mobile","src":"places/iztuzu.webp","ratio":1.77449},
 {"code":"meke","tr":"Meke Gölü","ru":"Звёздное небо над озером Меке","city":"Konya","author":"Burak Demir","license":"by-sa/4.0","url":"https://commons.wikimedia.org/wiki/File:Meke_at_Night.jpg","y":0.95,"weather":"night","sun":[504,123],"topic":"SEO и продвижение · разговор с клиентом","topicId":"biznes-seo","src":"places/meke.webp","ratio":0.98563}
],mirror:[
 {"code":"galata","tr":"Galata Kulesi","ru":"Галатская башня","city":"İstanbul","src":"galata.webp","ratio":2},
 {"code":"dolma","tr":"Dolmabahçe Sarayı","ru":"Дворец Долмабахче","city":"İstanbul","src":"places/dolma.webp","author":"flowcomm","license":"by/2.0","url":"https://commons.wikimedia.org/wiki/File:Dolmabahce_Istanbul_Turkey.jpg","ratio":1.82965},
 {"code":"haydar","tr":"Haydarpaşa Garı","ru":"Вокзал Хайдарпаша","city":"İstanbul","src":"places/haydar.webp","author":"A.Cihan CÖMERTEL","license":"by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Rasimpa%C5%9Fa,_Haydarpa%C5%9Fa_%C4%B0skelesi,_Haydarpa%C5%9Fa_Gar_Binas%C4%B1_Yan%C4%B1,_34716_Kad%C4%B1k%C3%B6y-%C4%B0stanbul,_Turkey_-_panoramio.jpg","ratio":1.49292},
 {"code":"topkapi","tr":"Topkapı Sarayı","ru":"Дворец Топкапы","city":"İstanbul","src":"places/topkapi.webp","author":"Ninara","license":"by/2.0","url":"https://commons.wikimedia.org/wiki/File:Topkapi_Palace,_Istanbul_(52115692887).jpg","ratio":1.40556},
 {"code":"suleymaniye","tr":"Süleymaniye Camii","ru":"Мечеть Сулеймание","city":"İstanbul","src":"places/suleymaniye.webp","author":"Hunanuk","license":"zero/1.0","url":"https://commons.wikimedia.org/wiki/File:S%C3%BCleymaniyeMosqueIstanbul_(cropped).jpg","ratio":1.33705},
 {"code":"kiz","tr":"Kız Kulesi","ru":"Девичья башня","city":"İstanbul","src":"places/kiz.webp","author":"Jorge Franganillo","license":"by/2.0","url":"https://commons.wikimedia.org/wiki/File:Istanbul_K%C4%B1z_Kulesi_(54511155871)_(cropped).jpg","ratio":0.89094},
 {"code":"rumeli","tr":"Rumeli Hisarı","ru":"Крепость Румели","city":"İstanbul","src":"places/rumeli.webp","author":"İhsan Deniz Kılıçoğlu","license":"by-sa/3.0","url":"https://commons.wikimedia.org/wiki/File:Rumelihisar%C4%B1.JPG","ratio":1.5}
]};

// A run holds its view until the last line, including after a resumed session.
const Living=(()=>{
 const days=[0,1,5,2,0,1,4,3,5,6,4,2];
 const gardenDays=[16,27,2,10,19,11,21,8,22,7,34,15];
 let view,key,broken=false;
 function select(saved){
  broken=false;key=null;view=null;
  if(mode!==3&&mode!==4)return;
  const mirror=mode===3,bank=mirror?views.mirror:views.garden;
  const topic=visit?.material?.id||pathTopic?.id||'solo';
  let index=0;
  if(visit?.story)index=(mirror?days:gardenDays)[visit.material.day]||0;
  else if(!mirror&&bank.some(v=>v.topicId===topic))index=bank.findIndex(v=>v.topicId===topic);
  else if(topic!=='solo')index=[...topic].reduce((n,ch)=>(n*31+ch.codePointAt(0))%bank.length,0);
  else index=mirror?chapter:chapter?27:2;
  if(!(mirror&&(visit?.story||pathTopic))&&!visit?.sample){
   key=activeCourse.key('til.voice.views.'+mode+'.'+topic+'.'+chapter);
   try{index=(index+(mirror?1:13)*(Number(localStorage.getItem(key))||0))%bank.length}catch{}
  }
  view=bank.find(v=>v.code===saved)||bank[index]||bank[0]
 }
 function finish(){
  if(!key)return;
  try{localStorage.setItem(key,String((Number(localStorage.getItem(key))||0)+1))}catch{}
  key=null
 }
 function credit(v){
  if(!v.author)return '<span>Иллюстрация LingQuest</span>';
  const cc=v.license.startsWith('zero')?'publicdomain':'licenses';
  const label=cc==='publicdomain'?'CC0 1.0':'CC '+v.license.toUpperCase().replace('/',' ');
  return '<a target="_blank" rel="noopener noreferrer" href="'+v.url+'">'+v.author+' ↗</a> · <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/'+cc+'/'+v.license+'/">'+label+'</a> · Кадрирование, свет и анимация LingQuest. Адаптация по той же лицензии.'
 }
 function mount(scene,reveal=false){
  if(!view)return;
  const mirror=mode===3;
  scene.classList.add('placeView');
  scene.style.setProperty('--landscape','url("'+view.src+'")');
  scene.style.setProperty('--focus',(view.y||.5)*100+'%');
  scene.style.setProperty('--viewRatio',String(view.ratio));
  const img=new Image();
  img.onerror=()=>{
   if(!scene.isConnected)return;
   scene.classList.add('placeMissing');
   tag.textContent='Нет доступа к фото. Упражнение можно закончить.';
  };
  img.src=view.src;
  if(mirror){
   const pane=scene.querySelector('.portal');
   pane?.setAttribute('aria-label','Открыть проход');
   const vein=document.createElement('div');vein.className='glassVein';vein.setAttribute('aria-hidden','true');
   vein.innerHTML='<svg viewBox="0 0 200 284"><path pathLength="1" d="M31 33L47 70 44 84 69 110 62 126 93 157 90 161 107 181 M45 84L27 95 14 93 0 113 M69 110L93 106 111 81 120 79 M66 130L55 155 32 172 M45 72L67 49 64 28 M89 154L112 149 136 164"/></svg>';
   scene.append(vein)
  }
  const tag=document.createElement('div');tag.className='landmark';
  tag.innerHTML='<div><strong lang="tr">'+view.tr+'</strong><small>'+view.ru+' · '+view.city+'</small></div>';
  const info=document.createElement('details');info.innerHTML='<summary>Об изображении</summary><div>'+credit(view)+'</div>';
  tag.append(info);scene.after(tag);
  if(mirror&&!reveal)tag.hidden=true;
  if(mirror&&reveal)arrive(scene,false)
 }
 function arrive(scene,animate=true){
  scene.classList.add('arrived');
  if(animate)scene.classList.add('journey');
  const caption=scene.nextElementSibling;
  if(caption?.classList.contains('landmark'))caption.hidden=false;
  const pane=scene.querySelector('.portal');
  if(pane){pane.disabled=true;pane.setAttribute('aria-label',view.ru)}
 }
 function crack(value){
  if(mode!==3||!view||value===broken)return;
  broken=value;$('scene')?.classList.toggle('cracked',value)
 }
 function demo(mirror){
  const bank=mirror?views.mirror:views.garden;
  mode=mirror?3:4;chapter=0;solved=false;
  const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  let playing=motion;
  view=bank.find(v=>v.code===location.hash.split('/')[1])||bank[mirror?0:2];
  app.innerHTML='<div class="placeDemo"><header><a class="back" href="#speak">‹ Вслух</a><span class="tag">Просмотр без зачёта</span></header>'+
   '<h2>'+games[mode][1]+'</h2><select id="chooseView" aria-label="Место">'+(mirror?bank:[...bank].sort((a,b)=>a.topic.localeCompare(b.topic,'ru'))).map(v=>'<option value="'+v.code+'">'+(mirror?v.tr:v.topic)+' · '+v.ru+'</option>').join('')+'</select>'+
   '<div id="placeStage"></div><div class="stats"><div class="steps" id="steps"></div><span id="count"></span></div>'+
   '<p id="sceneNote" class="prompt" role="status"></p><div class="row" id="demoTools"></div><button class="primary" id="finale">Показать финал</button>'+
   '<a class="bare" href="'+(mirror?'#garden-demo':'#mirror-demo')+'">'+(mirror?'Пробуждение':'Магическое зеркало')+' →</a></div>';
  $('chooseView').value=view.code;
  $('chooseView').onchange=e=>{location.hash=(mirror?'mirror':'garden')+'-demo/'+e.target.value};
  function display(n){
   cancelAnimationFrame(frame);clearTimeout(advanceTimer);round=n;broken=false;
   const host=$('placeStage');
   host.innerHTML='<div id="scene" class="scene s'+mode+'"><div class="art s'+mode+'"></div><div class="shade"></div><canvas width="1000" height="500"></canvas></div>';
   const scene=$('scene');
   if(mirror)preparePassage(scene);
   mount(scene);progress(n);
   if(!mirror)startGarden(n);
   if(n===12){playing=false;if(mirror)arrive(scene)}
   $('sceneNote').textContent=mirror?(n===12?'Hoş geldin! Добро пожаловать!':n?'Туман рассеивается. За стеклом проступает город.':'Произнеси фразы, чтобы открыть путь в Стамбул.'):gardenTitle(n);
   animate();buttons();
   if(playing)advanceTimer=setTimeout(()=>display(n+1),n?mirror?1600:3350:1600)
  }
  function buttons(){
   const tools=$('demoTools');tools.replaceChildren();
   if(mirror&&round<12)control(tools,broken?'Повторить верно':'Ошибка',()=>{
    playing=false;clearTimeout(advanceTimer);
    if(broken){tools.replaceChildren();crack(false);$('sceneNote').textContent='Doğru! Трещина затягивается.';advanceTimer=setTimeout(()=>display(round+1),1000)}
    else{crack(true);$('sceneNote').textContent='Фраза не совпала. Повтори её, чтобы восстановить стекло.';buttons()}
   });
   if(!broken&&round<12)control(tools,playing?'Пауза':'Автопоказ',()=>{
    playing=!playing;clearTimeout(advanceTimer);if(playing)display(round+1);else buttons()
   });
   if(!broken)control(tools,round===12?'Сначала':'Дальше',()=>{playing=false;display((round+1)%13)});
   $('finale').hidden=round===12;
   $('finale').onclick=()=>{playing=false;display(12)}
  }
  display(0)
 }
 return {select,finish,mount,arrive,crack,demo,get view(){return view}}
})();
