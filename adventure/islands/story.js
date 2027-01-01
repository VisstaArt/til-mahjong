'use strict';
// Each level is a conversation with a decision on the map or at the counter.
const levels=[
 {title:'Звонок Лейлы',where:'Стамбул',icon:'phone',label:'Дома',action:'Ответить Лейле',
  start:'Лейла зовёт тебя и своего племянника Эфе на Бююкаду. Договорись о встрече и найди дорогу на остров.',
  steps:[
    [1,'Согласись и узнай, есть ли пароход до острова.',
     ["Çok isterim! Oraya otobüsle gidebilir miyiz?",'Очень хочу! Туда можно доехать на автобусе?','Otobüs — автобус. Для поездки по воде ищи слово vapur.'],
     ["Bugün olmaz. Pazartesi gidelim mi?",'Сегодня не получится. Поедем в понедельник?','Лейла предлагает воскресенье. Ольга хочет согласиться.']],
    [5,'Скажи, что встанешь рано, и спроси, сколько плыть.',
     ['Tabii! Bilet ne kadar?','Конечно! Сколько стоит билет?','Bilet ne kadar? — вопрос о цене. Тебе нужна длительность поездки.'],
     ['Tabii! Vapur nereden kalkıyor?','Конечно! Откуда отправляется пароход?','Лейла уже назвала Кадыкёй. Уточни, сколько времени вы будете в пути.']],
    [9,'Ответь Лейле и договорись о месте встречи.',
     ['Çok severim! Efe hangi okula gidiyor?','Очень люблю! В какую школу ходит Эфе?','Вы узнаете больше про Эфе, но так и не встретитесь. Спроси, где увидеться.'],
     ['Çok severim! Adada ne yiyelim?','Очень люблю! Что поедим на острове?','Сначала нужно встретиться. Подумай, как спросить «где?».']],
    [11,'Где и во сколько тебя ждёт Лейла?']
  ],next:'К пристани',result:'На пристани уже машет Эфе. У окошка кассы собралась очередь. Успеем на ближайший пароход?'},
 {title:'Билеты на пароход',where:'Кадыкёй',icon:'ticket',label:'Касса',action:'Подойти к кассе',
  start:'Лейла и Эфе ждут у трапа. Закажи билеты на всех и расплатись в кассе. Помнишь, сколько лет Эфе?',
  steps:[
    [0,'Попроси билеты на Бююкаду для вас с Лейлой и Эфе.',
     ["Günaydın. Heybeliada'ya iki yetişkin, bir çocuk bileti lütfen.",'Доброе утро. Два взрослых и один детский до Хейбелиады.','Это соседний остров. Проверь название места в блокноте.'],
     ["Günaydın. Büyükada'ya iki yetişkin bileti lütfen.",'Доброе утро. Два взрослых билета до Бююкады.','У вас два взрослых билета. А как же Эфе?']],
    [2,'Вспомни возраст Эфе и узнай про детский тариф.',
     ['Sekiz. Çocuk bileti ne kadar?','Восемь. Сколько стоит детский билет?','Sekiz — восемь. Переслушай, что Лейла ответила на вопрос об Эфе.'],
     ['Altı. Çocuklar için indirim var mı?','Шесть. Для детей есть скидка?','Altı — шесть. Вспомни ответ Лейлы или открой блокнот.']],
    [4,'Узнай время отправления ближайшего парохода.',
     ['Güzel. Son vapur ne zaman kalkıyor?','Хорошо. Когда отправляется последний пароход?','Son — последний. Вы хотите уехать ближайшим рейсом.'],
     ['Güzel. Vapur ne zaman varıyor?','Хорошо. Когда пароход прибывает?','Varıyor означает «прибывает». Тебе нужно узнать время отправления.']],
    [8,'Собери точную сумму, которую назвал кассир.']
  ],next:'На пароход',result:'У тебя два взрослых билета и один детский за полцены. Вы успели! Пора найти свободное место на палубе.'},
 {title:'Разговор на палубе',where:'Мраморное море',icon:'boat',label:'Пароход',action:'Выйти на палубу',
  start:'Лейла пошла с Эфе за чаем. Рядом с пассажиркой пустует место у окна. Узнай, где вам выходить.',
  steps:[
    [0,'Спроси у пассажирки, свободно ли место рядом с ней.',
     ['Affedersiniz, burası neresi?','Извините, где мы?','Ты спрашиваешь, где вы находитесь. Уточни, свободно ли место.'],
     ['Affedersiniz, bu çanta sizin mi?','Извините, это ваша сумка?','Çanta — сумка. Тебе нужно место, по-турецки yer.']],
    [2,'Уточни, делает ли пароход остановку на Бююкаде.',
     ["Teşekkürler. Vapur Kadıköy'e dönüyor mu?",'Спасибо. Пароход возвращается в Кадыкёй?','Кадыкёй уже позади. Проверь, где вам сходить.'],
     ["Teşekkürler. Büyükada'da otel var mı?",'Спасибо. На Бююкаде есть отель?','Про отель узнаем позже. Durmak значит «останавливаться».']],
    [6,'Скажи, что ты из России и уже год живёшь в Стамбуле.',
     ["Rusum. Bir haftadır İstanbul'dayım.",'Я русская. Я в Стамбуле неделю.','Hafta — неделя. Ольга живёт здесь уже год.'],
     ["İstanbul'da doğdum. Bir yıldır Moskova'da yaşıyorum.",'Я родилась в Стамбуле. Уже год живу в Москве.','Всё наоборот. Ольга из России, а живёт в Стамбуле.']],
    [10,'Гюлер встаёт и просит пропустить её. На каком острове выйдешь ты?']
  ],next:'На остров',result:'Ветер пахнет сосной и морем. У причала — прокат велосипедов, как и говорила Гюлер. А Эфе уже выбрал красный!'}
];
const facts=[
 [1,0,2,'Откуда плывём'],[2,0,6,'Время в пути'],[2,0,8,'Возраст Эфе'],[3,0,10,'Встреча'],
 [6,1,3,'Детский билет'],[7,1,5,'До отправления'],[7,1,7,'К оплате'],[10,2,3,'Конечная остановка'],
 [11,2,7,'Совет Гюлер']
];

const total=levels.reduce((n,l)=>n+l.steps.length,0);
const newTrip=()=>({step:0,paid:[],trouble:'',scene:'map',cursor:0,pending:false,prefs:null});
const earned=s=>4+s.step-s.paid.length;
function translate(s,id){
 if(s.paid.includes(id))return true;
 if(earned(s)<1)return false;
 s.paid.push(id);return true
}
function current(s){
 const n=Math.min(s.step,total-1),level=Math.floor(n/4),index=n%4;
 const data=levels[level],steps=data.steps;
 return {level,index,data,turn:steps[index][0],task:steps[index][1],choices:steps[index].slice(2),
         begin:index?steps[index-1][0]+1:0}
}
// Comprehension checks replace the written prompt until it is understood.
const checks={
 '0-0':['На какой день Лейла предлагает поездку?', 'В воскресенье','В пятницу','В субботу'],
 '0-6':['Сколько времени займёт дорога?', 'Полтора часа','Полчаса','Два часа'],
 '1-1':['Что хочет узнать кассир?', 'Сколько лет ребёнку','Сколько нужно билетов','Куда вы едете'],
 '1-5':['Когда отправляется пароход?', 'Через десять минут','Через полчаса','В десять часов'],
 '2-3':['Что пассажирка говорит о Бююкаде?', 'Это конечная остановка','Следующая остановка','Там нужно пересесть'],
 '2-9':['Что сейчас сделает Гюлер?', 'Выйдет на Хейбелиаде','Пересядет к окну','Выйдет на Бююкаде']
};
const rescues=[
 ['Hangi iskelede buluşuyoruz?','На какой пристани встречаемся?'],
 null,['Vapura geri dönebilir miyim?','Можно мне вернуться на пароход?']
];
// A selected reply is provisional until the last spoken line of this step is accepted.
function voiceOnline(){return typeof navigator==='undefined'||navigator.onLine!==false}
function speaking(s){return !!s.prefs?.speak&&voiceOnline()}
function stage(s){
 if(s.step>=total)return {kind:'end'};
 const {level:l,begin,turn}=current(s);
 if(s.pending==='waiting'&&s.prefs?.speak&&!voiceOnline())return {kind:'offline',i:turn};
 if(s.trouble){
  if(!s.pending)return {kind:'lost',i:turn};
  return {kind:speaking(s)&&s.pending!=='rescued'?'rescueVoice':'rescued',i:turn}
 }
 if(s.pending)return {kind:speaking(s)&&s.pending!=='spoken'?'answerVoice':'confirmed',i:turn};
 for(let i=Math.max(begin,s.cursor||0);i<turn;i++){
  const role=talks[l].turns[i][0];
  if(role==='a'&&speaking(s))return {kind:'reply',i};
  if(role==='b'&&s.prefs?.listen&&checks[l+'-'+i])return {kind:'listen',i}
 }
 return {kind:'choose',i:turn}
}
function advance(s){
 if(s.step>=total||s.scene!=='play'||s.trouble||stage(s).kind!=='confirmed')return false;
 s.pending=false;s.cursor=0;s.step++;if(s.step%4===0)s.scene='arrival';
 return true
}
function seen(s,l){
 const {level}=current(s);
 if(!s.step&&s.scene==='map'&&!s.pending&&!s.cursor)return 0;
 if(s.step===total||l<level)return talks[l].turns.length;
 if(l>level)return 0;
 return stage(s).i
}
