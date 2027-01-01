'use strict';
// Museum and UNESCO links belong to the entry, independent of the language level.
const heritage={
 'tr-istanbul-galata-tower':{
  title:'Галатская башня',kind:'Стамбул · Архитектура',image:'square',
  source:'Музеи Турции',url:'https://muze.gov.tr/en/museums/galata-tower-museum',
  A1:['Burası İstanbul. Bu, Galata Kulesi. Kule çok yüksek.','Это Стамбул. Это Галатская башня. Башня очень высокая.'],
  A2:['Galata Kulesi İstanbul’da. Eskiden insanlar kuleden şehre bakıyor ve yangınları erken fark ediyorlardı.','Галатская башня находится в Стамбуле. Раньше люди следили с неё за городом и вовремя замечали пожары.'],
  B1:['Cenevizliler Galata Kulesi’ni 14. yüzyılda şehir surlarının bir parçası olarak inşa ettiler. Daha sonra kule, yangınları gözetlemek için de kullanıldı.','Генуэзцы построили Галатскую башню в XIV веке как часть городских укреплений. Позднее с неё также следили за пожарами.'],
  B2:['Galata Kulesi’nin işlevi yüzyıllar içinde değişti. Cenevizlilerin savunma amacıyla inşa ettiği yapı, Osmanlı döneminde bir süre zindan olarak kullanıldı. Daha sonra yangınların erken fark edilmesini sağlayan bir gözetleme noktasına dönüştü.','Назначение Галатской башни менялось веками. Сооружение, которое генуэзцы построили для обороны, в османский период некоторое время служило темницей. Позже оно стало наблюдательным пунктом, откуда можно было вовремя заметить пожар.']
 },
 'tr-coffee':{
  title:'Вода к кофе',kind:'Турция · Традиции',
  source:'ЮНЕСКО · Нематериальное наследие',url:'https://ich.unesco.org/en/rl/turkish-coffee-culture-and-tradition-00645',
  A1:['Bu Türk kahvesi. Fincan küçük. Yanında bir bardak su var.','Это кофе по-турецки. Чашка маленькая. Рядом стоит стакан воды.'],
  A2:['Olga bugün sütlü kahve aldı. Peki ya Türk kahvesi? Onu genellikle küçük bir fincanda, bir bardak suyla birlikte sunarlar.','Сегодня Ольга взяла кофе с молоком. А как подают кофе по-турецки? Обычно в маленькой чашке со стаканом воды.'],
  B1:['Türk kahvesi hazırlanırken ince çekilmiş kahve suyla karıştırılır ve kısık ateşte pişirilir. Küçük fincanın yanında genellikle bir bardak su da gelir.','Для кофе по-турецки мелко смолотый кофе смешивают с водой и варят на слабом огне. Вместе с маленькой чашкой обычно приносят стакан воды.'],
  B2:['Bir fincan Türk kahvesi ikram etmek, misafirperverliğin bir ifadesidir. Kahvenin ağır ağır pişirilmesinden küçük fincanlarda su eşliğinde sunulmasına kadar her ayrıntı, sohbete zaman ayırma geleneğini yansıtır.','Угостить чашечкой кофе по-турецки значит проявить гостеприимство. От неторопливого приготовления до подачи в маленьких чашках со стаканом воды — каждая деталь отражает традицию уделять время беседе.']
 },
 'tr-pamukkale':{
  title:'Террасы Памуккале',kind:'Денизли · Природа',
  source:'ЮНЕСКО · Всемирное наследие',url:'https://whc.unesco.org/en/list/485/',
  A1:['Burası Pamukkale. Burası bembeyaz. Burada sıcak su var.','Это Памуккале. Здесь всё белым-бело. Здесь есть горячая вода.'],
  A2:['Pamukkale’de beyaz teraslar var. Yakında Hierapolis adlı eski bir şehir de var.','В Памуккале есть белые террасы. Рядом находится древний город Иераполис.'],
  B1:['Pamukkale’nin beyaz terasları, sıcak kaynak sularındaki mineraller sayesinde oluştu. Yakındaki Hierapolis’te eski hamamların kalıntılarını görebilirsin.','Белые террасы Памуккале появились благодаря минералам в воде горячих источников. В соседнем Иераполисе можно увидеть руины древних бань.'],
  B2:['Pamukkale’de yamaçtan akan suların taşıdığı kalsit zamanla birikerek basamaklı havuzlar oluşturdu. Bergama krallarının yakınlarda kurduğu Hierapolis ise bu kaynakların antik çağda da önem taşıdığını gösteriyor.','В Памуккале кальцит, который несла стекавшая по склону вода, постепенно оседал, образуя ступенчатые бассейны. Основанный поблизости царями Пергама Иераполис свидетельствует о том, что эти источники ценились ещё в древности.']
 },
 'tr-pera-tortoises':{
  title:'Дрессировщик черепах',kind:'Галерея · Осман Хамди-бей, 1906',
  source:'Музей Пера · Открыть каталог',url:'https://www.peramuseum.org/Images/pdf/digital-publications/potraits-from-the-empire.pdf#page=81',
  A1:['Resimde bir adam var. Yerde kaplumbağalar var.','На картине изображён мужчина. На полу черепахи.'],
  A2:['Adam kırmızı bir kıyafet giyiyor. Yerdeki kaplumbağalara bakıyor. Sence ne düşünüyor?','Мужчина в красной одежде. Он смотрит на черепах на полу. Как думаешь, о чём он размышляет?'],
  B1:['Osman Hamdi Bey bu resmi 1906 yılında yaptı. Kırmızı giysili adam ellerini arkasında birleştirmiş. Elindeki neyi görebiliyor musun?','Осман Хамди-бей написал эту картину в 1906 году. Мужчина в красном сложил руки за спиной. Видишь у него в руках флейту ней?'],
  B2:['Osman Hamdi Bey, Kaplumbağa Terbiyecisi adlı eserinde kendisini model olarak kullandı. Figürün duruşuna ve yerdeki kaplumbağalara dikkat et. Sence bu sahne sabrı mı, yoksa çaresizliği mi anlatıyor?','На картине «Дрессировщик черепах» Осман Хамди-бей изобразил самого себя. Обрати внимание на позу героя и черепах на полу. Как тебе кажется, эта сцена говорит о терпении или о бессилии?']
 }
};
function cultureStory(id,level='A1'){
 const card=heritage[id];
 diary(card.title);
 cap(modal,card.kind);
 if(card.image){
  const img=elem(modal,'img','dayPhoto');
  img.alt='Галатская башня на закате';img.src='../phrase-preview/voice/'+card.image+'.webp';
  elem(modal,'small','hint','Игровая иллюстрация по мотивам реального места')
 }
 const levels=elem(modal,'div','modes');
 for(const code of ['A1','A2','B1','B2'])
  btn(levels,'chip',code,()=>cultureStory(id,code)).setAttribute('aria-pressed',level===code);
 phrase(modal,card[level],id+level);
 const link=elem(modal,'a','noteLink',card.source+' ↗');
 link.href=card.url;link.target='_blank';link.rel='noopener noreferrer';
 btn(modal,'noteLink',icon('book')+'Все истории',cultureShelf)
}
function cultureShelf(){
 diary('Открывая Турцию');
 const list=elem(modal,'div','list');
 for(const [id,card] of Object.entries(heritage))
  btn(list,'stop','<span>'+card.title+'<small>'+card.kind+'</small></span><em>'+icon('arrow')+'</em>',()=>cultureStory(id))
}
