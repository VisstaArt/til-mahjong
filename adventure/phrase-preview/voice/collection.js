'use strict';
// Each row of a sheet has four paintings, numbered from the top left.
// For concepts that cannot be identified visually, we ask for the caption.
const GalleryDeck=(()=>{
 const rooms={
  'kak-deystvovat-v-ekstrennoy-situacii':[64,65,66,67,2,0],
  'kak-pomenyat-dengi':[33,34,32,36,40,35],
  'na-tamozhne':[4,5,6,14,76,77],
  'nekotorye-poleznye-nadpisi-i-vyveski':[104,105,11,60],
  'o-pogode':[48,49,50,51,59,52],
  'obscheprinyatye-slova':[25,63,77,104,78,105],
  'osmotr-dostoprimechatelnostey':[52,53,54,55,61,11],
  'pokupki-servis':[16,17,18,19,80,81,82,83,84,85,86],
  privetstvie:[25,24,78,26,63,87,79],
  puteshestvie:[76,6,72,10,9,4,7,5,73,74],
  'razvlecheniya-otdyh':[56,57,58,59,95,53],
  restoran:[20,21,22,23,88,89,90,91,92,93,94],
  'ustoychivye-vyrazheniya-so-slovom-allah':[61,62,24,48,52,26,96,98],
  'v-gorode':[8,7,11,75,72,9,108,109,105],
  'v-otele':[12,13,14,15,23,110,111],
  'voprositelnye-slova':[11,105,60,55,67,77],vremya:[60,77,28,79],
  zdorove:[2,3,1,68,69,70,71,0],
  znakomstvo:[78,25,27,24,26,87,59,100],
  'biznes-vstrechi-i-ofis':[38,36,37,101,44,47],
  'biznes-peregovory':[37,38,36,43],
  'biznes-investicii':[41,43,38,37,40],
  'biznes-marketing':[46,45,43,38,101],
  'biznes-strategiya-i-politika':[38,41,43,47],
  'biznes-upravlenie-personalom':[39,47,38,101],
  'biznes-nalogi':[40,42,36,34], 'biznes-buhgalteriya':[40,43,36,101],
  'biznes-yurisprudenciya':[42,36,37,38],
  semya:[26,96,97,98,99,27], 'moy-den':[28,23,29,30,102,100,101,79],
  'zhaloby-problemy':[31,111,110,87,44,30],rabota:[38,101,39,44,47,36],
  mneniya:[78,63,87,38,101,25],
  'bank-atm':[32,33,106,40],'bank-mobile':[35,106,43,40,44],
  'bank-help':[34,44,32,35,106], 'biznes-seo':[45,43,101,46,38]
 };
 const daily=[
  [90,117,118,119,20,22],[23,117,116,90,118,93],[116,117,93,84,23,118],[117,90,122,121,123,136],
  [119,120,121,84,23,93],[126,93,124,125,84,33],[112,115,19,84,33,124],[113,114,112,115,19,33],
  [7,9,77,108,60,109],[9,127,60,11,52,77],[76,9,77,11,7,60],[9,23,117,116,90,127]
 ];
 const captions=[
 'Скорая помощь|Болит голова|Осмотр врача|Аптека|Паспорт|Чемодан|Самолёт|Такси|Трамвай|Паром|Поезд|Карта города|Стойка отеля|Номер|Носильщик|Лифт',
 'Платье|Обувь|Парикмахер|Фрукты|Официант|Кебаб|Вода|Завтрак|Объятия|Приветствие|Семья|День рождения|Пробуждение|Готовит еду|Уборка|Сантехник',
 'Банкомат|Наличные|В банке|Мобильный банк|Подписание|Договорённость|Совещание|Собеседование|Расчёты|Инвестиции|Право|Аналитика|Поддержка|Поиск|Реклама|Команда',
 'Солнце|Дождь|Снег|Гроза|Галатская башня|Музей|Фотоаппарат|Гид|Концерт|Кино|Бассейн|Пляж|Часы|Мечеть|Молитва|Одобрение',
 'Полиция|Пожар|Кража|Заблудился|Стоматолог|Болит живот|Температура|Перелом|Автобус|Прокат машин|Бензин|Метро|Билеты|Ожидание|Беседа подруг|Сон',
 'Украшения|Книги|Духи|Цветы|Покупка|Глажка|Ателье|Телефон|Меню|Вино|Кофе|Торт|Приборы|Хлеб|Рыба|Стадион',
 'Мать и дочь|Отец и сын|Бабушка и дедушка|Свадьба|Учёба|Работа за компьютером|Бег|Газета|Вывеска|Указатель|Безопасность|Письмо|Пробка|Вызов такси|Душ|Розетка',
 'Яблоко|Клубника|Черешня|Весы|Симит|Чай|Сахар|Молоко|Яйца|Сыр|Оливки|Помидоры|Оплата картой|Чек|Вода в бутылках|Компас',
 'Приветствие|Благодарность|Слёзы|Не знаю|Прощание|Тишина|Плохо слышно|Недовольство|Встреча за чаем|Подарок|В гости|Ужин|Прогулка|Кашель|Горло|Сон'
 ].join('|').split('|');
 // Avoid treating a word in a multiple-choice/slash translation as a unique scene.
 const keys=[
 [0,/скорую помощь|машин[ау] скорой/],[1,/болит голова|головн.{1,5}бол/],[68,/стоматолог|зубн.{1,5}врач|болит зуб/],[69,/болит живот|болит желудок|в животе/],[70,/температур|градусник/],[71,/перелом|сломал.{0,5}рук/],[2,/(?<!зубного )врач|доктор/],[3,/аптек|лекарств|таблет/],
 [64,/полиц/],[65,/пожар/],[66,/украли|краж|держите вора/],[67,/заблудил/],
 [4,/паспорт/],[5,/чемодан|багаж/],[6,/самол[её]т|аэропорт|авиарейс/],[7,/такси(?!м)/],[8,/трамва/],[9,/паром|пароход|пристан|теплоход/],[10,/поезд[аеуоы]?($|[^а-я])|вагон|железнодорож/],[11,/на карте|карт[уа] город|план город/],[12,/регистратур|ресеп[шц]|стойк.{1,5}регистрац/],[13,/кроват|постельн.{1,4}бель/],[14,/носильщик/],[15,/лифт/],
 [16,/плать[ея]|одежд/],[17,/ботин|туфл|обув/],[18,/парикмах|стрижк|пострич|стриг|волос/],[19,/фрукт(?!ов[ыо])|апельсин|мандарины/],[20,/официант/],[21,/кебаб|шашлык/],[23,/завтрак/],[22,/(^| )вод[ауы]( |$|[?.,!])/],
 [27,/день рождени|дн[яеё]м? рождени/],[28,/просып|проснул/],[29,/готовить ед|готовлю|приготовить ужин/],[30,/пылесос|уборк/],[31,/водопровод|сантехник|протекает кран/],
 [32,/банкомат|вставьте карту/],[33,/наличн|банкнот|снять деньг/],[34,/отделени.{1,5}банк|ближайший банк/],[35,/мобильн.{1,5}банк/],[36,/распишит|подпис(ать|ыва|ан|ал)/],[38,/совещани|собрани/],[39,/собеседован/],[40,/калькулятор|квитанци/],[42,/судебн|в суд|адвокат/],[44,/оператор|служб.{1,5}поддержк/],[45,/поисков|в поиске/],[46,/реклам/],
 [48,/солнечно|будет хорошая погода/],[49,/(^| )дожд/],[50,/снег/],[51,/гроз[ау]/],[52,/галатск/],[53,/музе|галере/],[54,/фотограф|снимок|фотоаппарат/],[55,/гид[аыу]?($|[^а-я])|экскурс/],[56,/концерт|скрип/],[57,/кино|фильм/],[58,/бассейн/],[59,/пляж/],[61,/мечет/],
 [72,/автобус/],[73,/прокат|аренд.{1,6}(машин|автомобил)/],[74,/бензин|заправ/],[75,/(^| )метро($|[ ?,.!])/],[76,/билет(?!н)/],[77,/опаздыва|спешу/],[79,/хочу спать|ложусь спать/],
 [80,/украшени|ювелир|серьг/],[81,/кни[гж]/],[82,/парфюм|духи|косметик/],[83,/цветочн|цветы/],[85,/поглад|утюг/],[86,/портн[оы]|ателье/],[87,/позвон|телефон/],[88,/(^| )меню($|[ ?,.!])/],[89,/(^| )вин[аоу]( |$|[?.,!])/],[90,/кофе/],[91,/торт|пирожн/],[92,/вилк|ложк|столов.{1,5}прибор/],[93,/хлеб/],[94,/ рыбу на гриле|рыбное блюдо/],[95,/стадион|футбол/],
 [98,/бабушк|дедушк/],[99,/свадьб|поженил/],[100,/студент|университет/],[101,/компьютер/],[102,/бегаю|пробежк/],[103,/газет/],[106,/пароль|пин-код/],[107,/почтов.{1,5}ящик|конверт/],[108,/пробк/],[110,/(^| )душ(евая|а|е)?($|[^а-я])/],[111,/розетк/]
 ];
 const times={'saat beş':'05:00','altıyı on geçiyor':'06:10','yediye beş var':'06:55','sekiz buçuk':'08:30','ikiye çeyrek var':'01:45','onu çeyrek geçiyor':'10:15'};
 const coins=['$','€','£'];
 function subject([tr,ru]){
  const t=tr.toLocaleLowerCase('tr').replace(/[!?.,]+$/,'');
  if(Object.hasOwn(times,t))return times[t];
  if(/доллар/i.test(ru))return '$';
  if(/евро(?!п)/i.test(ru))return '€';
  if(/стерлинг/i.test(ru))return '£';
  if(/(багаж.{1,18}такси|билет.{1,25}на самол|автобус.{1,22}аэропорт|душев|раковин|постельный режим|главное меню|меню денеж|я не хочу|я не студент|порыбачить|вы не могли бы меня подождать|отменю|горячей воды|вода слишком|счёт за воду|автобус.{0,5}трамва)/i.test(ru))return;
  if(/дождь.снег|хорошая.ужасная|холодно.жарко/i.test(ru))return;
  const hits=keys.filter(([,re])=>re.test(ru.toLowerCase())).map(([i])=>i);
  if(hits.includes(126)&&hits.every(i=>i===126||i===22))return 126;
  if(hits.length===1)return hits[0]
 }
 const catalog=[
  {"code":"kule","tr":"Kız Kulesi","ru":"Девичья башня","name":"Hoca Ali Rıza","dates":"1858–1930","year":1894,"width":659,"height":500,"story":"Kule küçük bir adada. Önünden bir kayık geçiyor.","trans":"Башня стоит на маленьком острове. Перед ней проплывает лодка.","url":"https://commons.wikimedia.org/wiki/File:Hoca_ali_r%C4%B1za_k%C4%B1zkulesi_1894.jpg","topicId":"osmotr-dostoprimechatelnostey","topic":"Осмотр достопримечательностей","light":[0.52,0.65],"water":[[0.025,0.768,0.27,0.823],[0.75,0.792,0.982,0.974],[0.11,0.947,0.7,0.985]]},
  {"code":"cicek","tr":"Çiçekli Natürmort","ru":"Натюрморт с цветами","name":"Şeker Ahmed Paşa","dates":"1841–1907","year":1903,"width":1004,"height":728,"story":"Çiçekler koyu bir vazoda. Masanın sağında da küçük bir dal var.","trans":"Цветы стоят в тёмной вазе. Справа на столе лежит маленькая веточка.","url":"https://commons.wikimedia.org/wiki/File:Ahmed-Flowers.jpg","topicId":"obscheprinyatye-slova","topic":"Общепринятые слова","light":[0.45,0.39]},
  {"code":"kahve","tr":"Kahve Ocağı","ru":"Кофейня","name":"Osman Hamdi Bey","dates":"1842–1910","year":1879,"width":960,"height":1348,"story":"Pencereden içeri ışık giriyor. Bir adam oturuyor, diğeri ayakta.","trans":"В окно льётся свет. Один мужчина сидит, другой стоит.","url":"https://commons.wikimedia.org/wiki/File:Osman_Hamdi_Bey_-_Kahve_Oca%C4%9F%C4%B1_(2B_low_resolution).jpg","topicId":"privetstvie","topic":"Приветствие","light":[0.27,0.418]},
  {"code":"istanbul","tr":"İstanbul","ru":"Стамбул","name":"Hoca Ali Rıza","dates":"1858–1930","year":1919,"width":1360,"height":961,"story":"Ağaçların altında bir ev var. Sağda denizi ve küçük bir tekneyi görüyoruz.","trans":"Под деревьями стоит дом. Справа мы видим море и маленькую лодку.","url":"https://commons.wikimedia.org/wiki/File:Hoca_Ali_R%C4%B1za_-_Istanbul%2C_Istanbul_-_Google_Art_Project.jpg","topicId":"v-gorode","topic":"В городе","light":[0.63,0.46],"water":[[0.499,0.72,0.704,0.766],[0.72,0.788,0.945,0.909]]},
  {"code":"kaplumbaga","tr":"Kaplumbağa Terbiyecisi","ru":"Дрессировщик черепах","name":"Osman Hamdi Bey","dates":"1842–1910","year":1906,"width":836,"height":1550,"story":"Adamın elinde bir ney var. Kaplumbağalar yerdeki yaprakları yiyor.","trans":"В руках у мужчины ней — продольная флейта. Черепахи едят листья на полу.","url":"https://commons.wikimedia.org/wiki/File:Osman_Hamdi_Bey_-_The_Tortoise_Trainer.jpg","topicId":"mneniya","topic":"Мнения","light":[0.33,0.663]},
  {"code":"meyve","tr":"Meyveli Natürmort","ru":"Натюрморт с фруктами","name":"Şeker Ahmed Paşa","dates":"1841–1907","year":1900,"width":939,"height":644,"story":"Masanın üstünde sarı meyveler var. Soldan gelen ışık kabuklarını aydınlatıyor.","trans":"На столе лежат жёлтые плоды. Свет слева освещает их кожицу.","url":"https://commons.wikimedia.org/wiki/File:Ahmed-Fruit.jpg","topicId":"restoran","topic":"Ресторан","light":[0.4,0.53]},
  {"code":"manzara","tr":"Manzara","ru":"Пейзаж","name":"Hoca Ali Rıza","dates":"1858–1930","year":1898,"width":960,"height":672,"story":"İki ağacın arasından bir yol geçiyor. Yol uzakta kayboluyor.","trans":"Между двумя деревьями проходит тропинка. Вдали она теряется из виду.","url":"https://commons.wikimedia.org/wiki/File:Hoca_ali_r%C4%B1za_manzara_1898.jpg","topicId":"voprositelnye-slova","topic":"Вопросительные слова","light":[0.47,0.38]},
  {"code":"karaca","tr":"Ormanda Karaca","ru":"Косуля в лесу","name":"Şeker Ahmed Paşa","dates":"1841–1907","year":1891,"width":596,"height":756,"story":"Sağdaki karacayı görüyor musun? Su içmek için başını eğiyor.","trans":"Видишь косулю справа? Она наклоняет голову, чтобы попить.","url":"https://commons.wikimedia.org/wiki/File:Ahmed-Roe.jpg","topicId":"zdorove","topic":"Здоровье","light":[0.47,0.51],"water":[[0.09,0.88,0.58,0.98]]},
  {"code":"muzik","tr":"İki Müzisyen Kız","ru":"Две музыкантки","name":"Osman Hamdi Bey","dates":"1842–1910","year":1880,"width":960,"height":1400,"story":"Biri ayakta, diğeri yerde oturuyor. Ellerindeki müzik aletleri farklı.","trans":"Одна девушка стоит, другая сидит на полу. В руках у них разные музыкальные инструменты.","url":"https://commons.wikimedia.org/wiki/File:Osman_Hamdi_Bey_-_Two_Musician_Girls_-_Google_Art_Project.jpg","topicId":"razvlecheniya-otdyh","topic":"Развлечения, отдых","light":[0.85,0.31]},
  {"code":"emir","tr":"Okuyan Genç Emir","ru":"Юный эмир за чтением","name":"Osman Hamdi Bey","dates":"1842–1910","year":1905,"width":960,"height":534,"story":"Genç emir uzanmış, kitap okuyor. Duvardaki küçük rafta başka kitaplar da var.","trans":"Юный эмир читает лёжа. На маленькой полке в стене есть и другие книги.","url":"https://commons.wikimedia.org/wiki/File:Osman_Hamdi_(1842-1910)_-_A_Young_Emir_Studying_-_WAG_2953_-_Walker_Art_Gallery.jpg","topicId":"biznes-buhgalteriya","topic":"Бизнес: бухгалтерия","light":[0.31,0.56]},
  {"code":"mimoza","tr":"Mimozalı Kadın","ru":"Женщина с мимозой","name":"Osman Hamdi Bey","dates":"1842–1910","year":1906,"width":440,"height":600,"story":"Ressam bu tabloda eşi Naile Hanım’ı resmetti. Elinde sarı mimozalar var.","trans":"Здесь художник изобразил свою жену Наиле-ханым. В руках у неё жёлтая мимоза.","url":"https://commons.wikimedia.org/wiki/File:Osman_Hamdi_Bey_-_Mimozal%C4%B1_Kad%C4%B1n.jpg","topicId":"znakomstvo","topic":"Знакомство","light":[0.735,0.66]},
  {"code":"orman","tr":"Orman","ru":"Лес","name":"Şeker Ahmed Paşa","dates":"1841–1907","year":1894,"width":537,"height":755,"story":"Ağaçların arasında bir patika var. Güneş ışığı yaprakların arasından geçiyor.","trans":"Между деревьями видна тропинка. Сквозь листву пробивается солнечный свет.","url":"https://commons.wikimedia.org/wiki/File:Ahmed-Forest.jpg","topicId":"bank-help","topic":"В банке · вопросы и проблемы","light":[0.45,0.49]},
  {"code":"gezinti","tr":"Gezintide Kadınlar","ru":"Женщины на прогулке","name":"Osman Hamdi Bey","dates":"1842–1910","year":1887,"width":527,"height":330,"story":"Kadınlar duvarın önünde yürüyor. Bazıları güneşten korunmak için şemsiye taşıyor.","trans":"Женщины идут вдоль стены. Некоторые несут зонтики, чтобы укрыться от солнца.","url":"https://commons.wikimedia.org/wiki/File:Osman_Hamdi_Bey_002.jpg","topicId":"biznes-vstrechi-i-ofis","topic":"Бизнес: встречи и офис","light":[0.59,0.39]},
  {"code":"firtina","topicId":"kak-deystvovat-v-ekstrennoy-situacii","topic":"Как действовать в экстренной ситуации","tr":"Fırtınada Deniz","ru":"Море в шторм","name":"Hoca Ali Rıza","dates":"1858–1930","year":null,"width":900,"height":570,"story":"Yelkenli büyük dalgaların arasında. Gökyüzü koyu bulutlarla kaplı.","trans":"Парусник среди больших волн. Небо затянуто тёмными тучами.","url":"https://commons.wikimedia.org/wiki/File:Hoca_Ali_R%C4%B1za_firtinada-deniz.jpg","light":[0.3,0.32],"water":[[0.03,0.64,0.35,0.97],[0.59,0.65,0.98,0.96]]},
  {"code":"pazar","topicId":"kak-pomenyat-dengi","topic":"Как поменять деньги","tr":"Anadolu Çarşısı","ru":"Анатолийский базар","name":"Hüseyin Avni Lifij","dates":"1886–1927","year":"до 1927","width":900,"height":557,"story":"Çarşıda dar bir sokak görüyoruz. Soldaki iki kişinin kıyafetleri kırmızı.","trans":"На базаре видна узкая улочка. Двое слева одеты в красное.","url":"https://commons.wikimedia.org/wiki/File:Lifij-Bazaar.jpg","light":[0.49,0.68]},
  {"code":"iskele","topicId":"na-tamozhne","topic":"На таможне","tr":"Çengelköy Vapur İskelesi","ru":"Паромный причал Ченгелькёй","name":"Halil Paşa","dates":"1857–1939","year":1890,"width":900,"height":518,"story":"Vapur iskeleye yakın. Sudan yükselen kıyıda evler ve ağaçlar var.","trans":"Паром рядом с пристанью. На склоне у воды стоят дома и растут деревья.","url":"https://commons.wikimedia.org/wiki/File:Halil_Pa%C5%9Fa_-_%C3%87engelk%C3%B6y_Vapur_%C4%B0skelesi_%2C_Cengelk%C3%B6y_Ferry_Quay_-_Google_Art_Project.jpg","light":[0.57,0.48],"water":[[0.02,0.66,0.97,0.96]]},
  {"code":"minare","topicId":"nekotorye-poleznye-nadpisi-i-vyveski","topic":"Некоторые полезные надписи и вывески","tr":"Ağaç ve Minare","ru":"Дерево и минарет","name":"Hoca Ali Rıza","dates":"1858–1930","year":null,"width":900,"height":745,"story":"Solda büyük bir ağaç var. Sağda evin arkasından bir minare görünüyor.","trans":"Слева большое дерево. Справа из-за дома виден минарет.","url":"https://commons.wikimedia.org/wiki/File:Hoca_Ali_R%C4%B1za_peyzaj.jpg","light":[0.66,0.57]},
  {"code":"kar","topicId":"o-pogode","topic":"О погоде","tr":"Karda Üsküdar","ru":"Ускюдар под снегом","name":"Hoca Ali Rıza","dates":"1858–1930","year":null,"width":900,"height":596,"story":"Çatılar karla kaplı. Uzakta denizin öteki kıyısı görünüyor.","trans":"Крыши покрыты снегом. Вдали виден другой берег.","url":"https://commons.wikimedia.org/wiki/File:Hoca_Ali_R%C4%B1za_karda-sk-dar.jpg","light":[0.6,0.63]},
  {"code":"hali","topicId":"pokupki-servis","topic":"Покупки, сервис","tr":"Halı Satıcısı","ru":"Продавец ковров","name":"Osman Hamdi Bey","dates":"1842–1910","year":1888,"width":900,"height":417,"story":"Satıcı halıyı gösteriyor. Sağdaki kırmızı halının desenine bak.","trans":"Продавец показывает ковёр. Посмотри на узор красного ковра справа.","url":"https://commons.wikimedia.org/wiki/File:1888_Bey_Persischer_Teppichh%C3%A4ndler_auf_der_Stra%C3%9Fe_anagoria.JPG","light":[0.79,0.54]},
  {"code":"manzara-istanbul","topicId":"puteshestvie","topic":"Путешествие","tr":"İstanbul Manzarası","ru":"Вид Стамбула","name":"Halil Paşa","dates":"1857–1939","year":"рубеж XIX и XX веков","width":646,"height":1140,"story":"İki kişi ağaçların arasında yürüyor. Uzakta bir cami görünüyor.","trans":"Двое идут между деревьями. Вдалеке видна мечеть.","url":"https://commons.wikimedia.org/wiki/File:Halil_Pa%C5%9Fa_Ansicht_von_Istanbul_1.jpg","light":[0.47,0.51]},
  {"code":"ezan","topicId":"ustoychivye-vyrazheniya-so-slovom-allah","topic":"Устойчивые выражения со словом «Allah»","tr":"Ezan","ru":"Призыв к молитве","name":"Halil Paşa","dates":"1857–1939","year":"до 1930","width":688,"height":1140,"story":"Müezzin minarenin şerefesinde duruyor. Arkasında deniz var.","trans":"Муэдзин стоит на балконе минарета. За ним видно море.","url":"https://commons.wikimedia.org/wiki/File:Halil_Pasha_call_of_the_muezzin.jpg","light":[0.44,0.53],"water":[[0.38,0.572,0.71,0.63]]},
  {"code":"ev","topicId":"v-otele","topic":"В отеле","tr":"Bahçeli Ev","ru":"Дом с садом","name":"Hoca Ali Rıza","dates":"1858–1930","year":null,"width":900,"height":606,"story":"Beyaz ev ağaçların arasında. Bahçenin bir kısmı gölgede.","trans":"Белый дом стоит среди деревьев. Часть сада в тени.","url":"https://commons.wikimedia.org/wiki/File:Hoca_Ali_R%C4%B1za_sanat-detay.jpg","light":[0.4,0.45]},
  {"code":"aksam","topicId":"vremya","topic":"Время","tr":"Kız Kulesi","ru":"Девичья башня на закате","name":"Hoca Ali Rıza","dates":"1858–1930","year":null,"width":900,"height":584,"story":"Güneş batıyor. Turuncu gökyüzünün rengi suya yansıyor.","trans":"Солнце садится. Оранжевое небо отражается в воде.","url":"https://commons.wikimedia.org/wiki/File:Hoca_ali_r%C4%B1za_k%C4%B1zkulesi_1.jpg","light":[0.45,0.49],"water":[[0.18,0.775,0.52,0.96],[0.62,0.9,0.96,0.98]]},
  {"code":"tacir","topicId":"biznes-peregovory","topic":"Бизнес: переговоры","tr":"Silah Taciri","ru":"Торговец оружием","name":"Osman Hamdi Bey","dates":"1842–1910","year":1908,"width":837,"height":1140,"story":"Bir adam oturuyor, diğeri ayakta. İkisi de birbirine bakıyor.","trans":"Один мужчина сидит, другой стоит. Они смотрят друг на друга.","url":"https://commons.wikimedia.org/wiki/File:Osman_hamdi_bey_silah_taciri.jpg","light":[0.59,0.52]},
  {"code":"ayva","topicId":"biznes-investicii","topic":"Бизнес: инвестиции","tr":"Ayvalı Natürmort","ru":"Натюрморт с айвой","name":"Şeker Ahmed Paşa","dates":"1841–1907","year":null,"width":783,"height":1140,"story":"Sarı ayvalar koyu yaprakların arasında. Aşağıda başka meyveler de var.","trans":"Среди тёмных листьев видны жёлтые плоды айвы. Внизу есть и другие фрукты.","url":"https://commons.wikimedia.org/wiki/File:Seker_ahmet_pasa_ayvali_naturmort.JPG","light":[0.48,0.48]},
  {"code":"hanimefendi","topicId":"biznes-marketing","topic":"Бизнес: маркетинг","tr":"İstanbul Hanımefendisi","ru":"Стамбульская дама","name":"Osman Hamdi Bey","dates":"1842–1910","year":1881,"width":669,"height":1140,"story":"Kadının elbisesi siyah, başörtüsü beyaz. Arkasındaki kumaş altın renginde.","trans":"На женщине чёрное платье и белый платок. За ней золотистая ткань.","url":"https://commons.wikimedia.org/wiki/File:A_Lady_of_Constantinople_-_Osman_Hamdi_Bey.jpg","light":[0.21,0.37]},
  {"code":"biat","topicId":"biznes-strategiya-i-politika","topic":"Бизнес: стратегия и политика","tr":"Biat Töreni","ru":"Церемония присяги","name":"Hüseyin Avni Lifij","dates":"1886–1927","year":"до 1927","width":900,"height":687,"story":"Solda bir taht var. Sağda insanlar tören için toplanmış.","trans":"Слева виден трон. Справа на церемонию собрались люди.","url":"https://commons.wikimedia.org/wiki/File:Lifij-Ceremony.jpg","light":[0.51,0.47]},
  {"code":"harika","topicId":"biznes-upravlenie-personalom","topic":"Бизнес: управление персоналом","tr":"Harika Lifij Portresi","ru":"Портрет Харики Лифиж","name":"Hüseyin Avni Lifij","dates":"1886–1927","year":"до 1927","width":900,"height":1116,"story":"Ressamın eşi Harika Hanım başını hafifçe yana eğmiş. Saçları kısa ve dalgalı.","trans":"Жена художника Харика-ханым слегка склонила голову набок. У неё короткие волнистые волосы.","url":"https://commons.wikimedia.org/wiki/File:Harika_Lifij_Portresi.jpg","light":[0.54,0.38]},
  {"code":"evler","topicId":"biznes-nalogi","topic":"Бизнес: налоги","tr":"Minareli Evler","ru":"Дома и минарет","name":"Hüseyin Avni Lifij","dates":"1886–1927","year":"до 1927","width":900,"height":523,"story":"Evlerin çatıları kırmızı. Minare çatıların üzerinde yükseliyor.","trans":"У домов красные крыши. Над ними возвышается минарет.","url":"https://commons.wikimedia.org/wiki/File:Lifij-Houses.jpg","light":[0.6,0.39]},
  {"code":"kitap","topicId":"biznes-yurisprudenciya","topic":"Бизнес: юриспруденция","tr":"Otoportre","ru":"Автопортрет с книгой","name":"Hüseyin Avni Lifij","dates":"1886–1927","year":"до 1927","width":839,"height":1140,"story":"Ressam kendini siyah bir şapkayla çizmiş. Elinde kırmızı bir kitap tutuyor.","trans":"Художник изобразил себя в чёрной шляпе. В руке он держит красную книгу.","url":"https://commons.wikimedia.org/wiki/File:Lifij-Selfportrait.jpg","light":[0.51,0.73]},
  {"code":"turbe","topicId":"semya","topic":"Семья","tr":"Türbe Ziyaretinde İki Genç Kız","ru":"Две девушки в усыпальнице","name":"Osman Hamdi Bey","dates":"1842–1910","year":null,"width":900,"height":625,"story":"İki genç kız türbeyi ziyaret ediyor. Duvarlarda mavi çiniler var.","trans":"Две девушки пришли в усыпальницу. Стены украшены синими изразцами.","url":"https://commons.wikimedia.org/wiki/File:OsmanHamdiBeyTwoYoungGirlsVisitingAShrine.jpg","light":[0.74,0.49]},
  {"code":"leylak","topicId":"moy-den","topic":"Мой день","tr":"Leylak Toplayan Kız","ru":"Девушка, собирающая сирень","name":"Osman Hamdi Bey","dates":"1842–1910","year":1881,"width":646,"height":1140,"story":"Genç kız bir dala uzanıyor. Diğer elinde bir demet leylak var.","trans":"Девушка тянется к ветке. В другой руке у неё букет сирени.","url":"https://commons.wikimedia.org/wiki/File:Osman_Hamdi_Bey_-_Leylak_Toplayan_K%C4%B1z.jpg","light":[0.5,0.2]},
  {"code":"sezlong","topicId":"zhaloby-problemy","topic":"Жалобы и проблемы","tr":"Şezlongda Pembeli Kadın","ru":"Женщина в розовом на шезлонге","name":"Nazmi Ziya Güran","dates":"1881–1937","year":1904,"width":900,"height":660,"story":"Bir kadın ağacın gölgesinde dinleniyor. Dalların arasından ışık süzülüyor.","trans":"Женщина отдыхает в тени дерева. Свет пробивается сквозь ветви.","url":"https://commons.wikimedia.org/wiki/File:Nazmi_Ziya_G%C3%BCran_-_%C5%9Eezlongda_Pembeli_Kad%C4%B1n_%2C_Lady_in_Pink_on_a_Chaise_Longue_-_Google_Art_Project.jpg","light":[0.58,0.28]},
  {"code":"ressam","topicId":"rabota","topic":"Работа","tr":"Otoportre","ru":"Автопортрет художника","name":"Şeker Ahmed Paşa","dates":"1841–1907","year":"до 1907","width":791,"height":1140,"story":"Ressamın elinde fırçalar ve palet var. Başında kırmızı bir fes görüyoruz.","trans":"В руках художника кисти и палитра. На голове у него красная феска.","url":"https://commons.wikimedia.org/wiki/File:Ahmed-Selfportrait.jpg","light":[0.59,0.81]},
  {"code":"narcis","topicId":"bank-atm","topic":"Банкомат · снять и внести деньги","tr":"Natürmort","ru":"Натюрморт с белыми цветами","name":"Süleyman Seyyid","dates":"1842–1913","year":"до 1913","width":796,"height":1140,"story":"Cam vazoda beyaz çiçekler var. Masada sarı bir limon görüyoruz.","trans":"В стеклянной вазе белые цветы. На столе виден жёлтый лимон.","url":"https://commons.wikimedia.org/wiki/File:Seyyid-Still3.jpg","light":[0.6,0.43]},
  {"code":"fistik","topicId":"bank-mobile","topic":"Мобильный банк · счета и переводы","tr":"Fıstık Ağaçları","ru":"Деревья у моря","name":"Hoca Ali Rıza","dates":"1858–1930","year":null,"width":900,"height":666,"story":"İki ağacın dalları geniş bir şemsiye gibi. Arkalarında deniz uzanıyor.","trans":"Кроны двух деревьев похожи на широкие зонты. За ними простирается море.","url":"https://commons.wikimedia.org/wiki/File:Hoca_Ali_R%C4%B1za_pistachio-trees.jpg","light":[0.71,0.34],"water":[[0.58,0.71,0.92,0.76]]},
  {"code":"sakayik","topicId":"biznes-seo","topic":"SEO и продвижение · разговор с клиентом","tr":"Şakayıklı Kadın","ru":"Женщина с пионами","name":"Halil Paşa","dates":"1857–1939","year":1898,"width":716,"height":1140,"story":"Pembe elbiseli kadın çiçeklerin yanında duruyor. Arkada su görünüyor.","trans":"Женщина в розовом платье стоит у цветов. На заднем плане видна вода.","url":"https://commons.wikimedia.org/wiki/File:Halil_Pa%C5%9Fa_Woman_with_Peonies_1898.jpg","light":[0.76,0.612]}
 ];
 const works=catalog.map(a=>[a.tr,a.ru]);
 // Slot numbers are persisted. Never sort the catalogue or renumber the original 13.
 const byTopic=new Map(catalog.map((art,i)=>[art.topicId,i]));
 const byCode=new Map(catalog.map((art,i)=>[art.code,i]));
 const dayArt=['kahve','cicek','meyve','gezinti','hali','pazar','ayva','narcis','iskele','kule','istanbul','aksam'];
 const overlaps=[[4,76],[5,14],[7,109],[6,76],[19,112,113,114,115],[22,126],[25,128,132],[32,124],[33,124],[42,36],[56,57],[79,143],[23,117,121,122,123],[2,3,68],[27,91],[10,75],[77,60],[28,143],[26,96,97,98],[35,106],[101,43,45]];
 function supports([,ru],pool,fallback){
  const prefer=[
   [/тариф|банк|карт[ауые]|операци|перевод|плат.ж|комисси|пин.код|денег|деньг/, [32,35,34,33,106,40,44,124]],
   [/документ|контракт|подпи|договор/,[36,42,37,38]], [/встреч|обсуди|говор|общен|приглаш/,[78,38,37,26,25]],
   [/поиск|сайт|маркетинг|ключев|аналитик|показател|отч.т/,[45,43,101,46]], [/инвест|доход|актив|затрат|сумм/,[41,40,43,34]],
   [/мам|матер|доч/,[96,26]],[/отец|пап|сын/,[97,26]],[/муж|жен[уыа]|замуж/,[99,26]],
   [/кофе|чай|сахар/,[90,117,23,118,78]],[/заказ|платить|сч.т|столик|ресторан/,[20,88,84]],
   [/помощь|забол|лекар|больниц/,[2,0,3]],[/номер|этаж|отель|гостиниц/,[13,12,15]],[/путешеств|поездк|вокзал/,[76,6,10,5]],
   [/буду|жд|время|час/,[60,77]],[/здесь|куда|туда|где |направ/,[11,105,55]],
   [/погода|прогноз/,[48,49,50,51]]
  ];
  for(const [re,list] of prefer)if(re.test(ru.toLowerCase())){
   const hit=list.find(i=>pool.includes(i));if(hit!=null)return hit
  }
  return fallback
 }
 const hash=text=>Array.from(text).reduce((h,c)=>(h*31+c.codePointAt(0))>>>0,7);
 const read=(id,fallback)=>{try{return JSON.parse(localStorage.getItem(activeCourse.key('lq.art.'+id)))??fallback}catch{return fallback}};
 const write=(id,data)=>{try{localStorage.setItem(activeCourse.key('lq.art.'+id),JSON.stringify(data))}catch{}};
 const owned=()=>{const ids=read('album',[]);return works.map((_,i)=>i).filter(i=>Array.isArray(ids)&&ids.includes(i))};
 function create(material,story=false,sample=false){
  const lines=material.lines,id=(story?'day.':'topic.')+material.id;
  const current=sample?{}:read(id,{});
  const offset=Number.isSafeInteger(current.at)&&current.at>=0?current.at:0;
  const round=Number.isSafeInteger(current.round)?current.round:0;
  const work=(story?byCode.get(dayArt[material.day]):undefined)??byTopic.get(material.id)??0;
  // A stable shuffle per topic makes a complete tour before repeating any phrase.
  const scored=lines.map((line,i)=>({line,i,h:hash(id+'|'+line[0]),pic:subject(line)}));
  const sorted=scored.slice().sort((a,b)=>a.h-b.h);
  const visual=sorted.filter(a=>a.pic!=null),verbal=sorted.filter(a=>a.pic==null),deck=[];
  const imageCount=visual.length;
  while(visual.length||verbal.length){
   if(visual.length&&!verbal.length||visual.length&&imageCount*deck.length>=(imageCount-visual.length)*sorted.length)deck.push(visual.pop());
   else deck.push(verbal.pop())
  }
  const pool=story&&daily[material.day]||rooms[material.id]||[52,25,78,11,54,24];
  const count=Math.min(6,deck.length);
  const questions=Array.from({length:count},(_,n)=>{
   const a=deck[(offset+n)%deck.length],others=shuffle(scored.filter(b=>b.line[0]!==a.line[0]&&b.line[1]!==a.line[1]));
   const pictures=[...new Set([...pool,...others.map(b=>b.pic).filter(Number.isInteger)])];
   let choices,kind='caption',target=a.line[1];
   if(a.pic!=null){
    kind='image';target=a.pic;
    const set=Number.isInteger(target)?pictures:coins.includes(target)?coins:Object.values(times);
    const reject=p=>p===target||overlaps.some(row=>row.includes(target)&&row.includes(p));
    const wrong=shuffle(set.filter(p=>!reject(p)));
    if(wrong.length<2)for(const p of [83,102,6,70,57])if(!reject(p)&&!wrong.includes(p))wrong.push(p);
    choices=[target,...wrong.slice(0,2)]
   }else{
    const alternatives=[...new Set(others.map(b=>b.line[1]))];
    choices=[target,...alternatives.slice(0,2)]
   }
   return {line:a.line,kind,target,choices:shuffle(choices),scene:supports(a.line,pool,pool[(offset+n)%pool.length])}
  });
  let done=false;
  return {questions,work,finish(){
   if(done||sample)return;
   done=true;write(id,{at:(offset+count)%deck.length,round:round+1});write('album',[...new Set([...owned(),work])])
  }}
 }
 return {create,rooms,catalog,works,captions,subject,owned}
})();
