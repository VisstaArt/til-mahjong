'use strict';
(()=>{
// The day preview's own footer returns to /. Leave the frame when that happens.
if(window.parent!==window && location.pathname==='/' && window.parent.location.hash==='#go/day'){
 window.parent.location.hash='today';return
}
const app=document.getElementById('app');
let originPage='';
app.addEventListener('click',event=>{
 const link=event.target.closest('a[href^="#go/"],a[href^="#write/"]');
 if(link)originPage=location.hash.slice(1)||'welcome'
});
const icons={
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16.8 7.2l-3 6.6-6.6 3 3-6.6zM12 2v2m0 16v2M2 12h2m16 0h2',
 star:'M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z',
 home:'M3 11l9-8 9 8v10h-6v-7H9v7H3z',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
 book:'M12 6Q7 3 2 5v14q6-2 10 1 4-3 10-1V5q-5-2-10 1v14',
 arrow:'M3 12h18m-7-7 7 7-7 7',back:'M20 12H4m7 7-7-7 7-7',
 pen:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4M5 15l4 4',
 map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15',
 play:'M8 5l11 7-11 7z',chev:'M9 5l7 7-7 7',check:'M4 12l5 5L20 6',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 sound:'M4 9v6m4-10v14M12 2v20m4-16v12m4-9v6'
};
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[id]+'"/></svg>';
const album='../../adventure/phrase-preview/',voice=album+'voice/index.html',islands='../../adventure/islands/index.html';
const paths={words:'Слова',phrases:'Фразы',grammar:'Грамматика',dialogues:'Диалоги'};
const exhibits={
  words:[['catalog','Мой словарь','Темы, подгруппы и уровни','butterfly'],['mahjong','Маджонг','Выбери форму и число костяшек','tiles'],['search','Найди слова','По прямой и диагонали','search'],['cross','Кроссворд','Заполни пересечения','cross'],['rain','Слова падают','В своём темпе или на время','rain'],['listen','Слушай и найди','Узнай слово по звучанию','listen']],
  phrases:[['list','Разговорник','Темы и списки фраз','book'],['study','Изучение','Пароход, Бриллианты, Лабиринт, Записка','jewel'],['ears','На слух','Перехват, письмо и галерея','radio'],['speak','Вслух','Зеркало, Пробуждение и Сейф','mirror']],
  grammar:[['rules','Темы и памятки','Выбери ступень и потренируй форму','paper'],['scenes','Грамматика в игре','Мостик, Шар, Регата и Коты Галаты','bridgeArt'],['race','Кубок Измира','Глаголы настоящего времени','raceArt'],['chess','Коты Галаты','Существительные и глаголы','chess']],
  dialogues:[['shops','По магазинам','12 разговоров Ольги и игры с их репликами','shopWindow'],['talks','Все диалоги','Выбери тему, уровень и роль','talk'],['story','История Ольги','Разговоры в Стамбуле','street'],['island','На Принцевы острова','Разговорный квест','sea'],['rubble','Завал','Понимание ситуации и выбор реплики','rubble']]
};
const sample=id=>'../../practice.html?section='+id;
const links={study:voice+'#study',ears:voice+'#listen',speak:voice+'#speak',island:islands,story:islands+'?story=1',
 recording:islands+'#recordings',race:'../../adventure/regatta-grammar/Yor.html',chess:'../../adventure/play/v1/chess.html?v=74',rubble:'../../adventure/play/v1/cistern.html',
 placement:sample('placement'),list:sample('phrases'),rules:sample('grammar'),talks:sample('dialogues')};
const label={audio:'Аудирование и речь',placement:'Входной тест A1',recording:'Мои записи'};
for(const items of Object.values(exhibits))for(const [id,title] of items){links[id]??=sample(id);label[id]=title}
const key=s=>activeCourse.key('lq.cabinet.'+s);
function read(k,initial){try{return JSON.parse(localStorage.getItem(key(k)))??initial}catch{return initial}}
function write(k,v){try{localStorage.setItem(key(k),JSON.stringify(v))}catch{}}
const button=(to,title,kind='gold')=>'<a class="'+kind+'" href="#'+to+'">'+title+icon('arrow')+'</a>';
function art(cls){return '<span aria-hidden="true" class="art '+cls+'"></span>'}
function card(to,title,detail,pic,kicker=''){
 return '<a class="card" href="#'+to+'">'+art(pic)+'<div>'+(kicker?'<small>'+kicker+'</small>':'')+'<h3>'+title+'</h3><p>'+detail+'</p></div></a>'
}
function row(to,title,desc,mark){
 return '<a class="row" href="#'+to+'">'+icon(mark)+'<div><b>'+title+'</b><p>'+desc+'</p></div>'+icon('chev')+'</a>'
}
function header(){
 return '<header><a class="brand" href="#welcome">'+icon('compass')+'LingQuest</a><a class="purse" href="#profile" aria-label="Монеты и профиль"><i></i>'+PhrasePurse.balance()+'</a><a class="avatar" href="#profile" aria-label="Профиль">'+icon('user')+'</a></header>'
}
function nav(page){
 return '<nav aria-label="Моё обучение">'+[['atlas','По программе','map'],['free','Самостоятельно','compass'],['profile','Профиль','user']].map(([id,title,img])=>'<a href="#'+id+'" '+((id==='atlas'?'today':id)===page?'aria-current="page"':'')+'>'+icon(img)+title+'</a>').join('')+'</nav>'
}
const head=(title,tag='Турецкий язык')=>'<small>'+tag+'</small><h1>'+title+'</h1>';
function welcome(){
 const start=read('started',false)||Visit.load(false).done||Visit.load(false).days[0]?.length;
 return head('Как будем заниматься?','Турецкий язык')+
 '<div class="choices">'+card(start?'atlas':'entry','По программе',start?'Продолжить свой маршрут':'Определи свой уровень и получай план на каждый день.','street','01  /  Мой маршрут')+
 card('free','Самостоятельно','Выбирай тему, игру и темп занятия.','butterfly','02  /  Свободный выбор')+'</div>'+
 '<p class="note">Можно переключаться в любой момент.</p>'+
 row('go/mix','Одна фраза, разные слова','Примерочная и рынок · 6 игр и диалог','sound')+
 '<div class="smalltitle">Быстрый старт</div>'+'<div class="grid">'+card('go/mahjong','Маджонг','Выбрать тему','tiles')+card('go/chess','Коты Галаты','Шахматы с Лейлой','chess')+'</div>'
}
function entry(){
 return head('С чего начнём?','По программе')+
 '<div class="hero entry">'+art('galata')+'<div><h2>Уже учила турецкий?</h2><p>Тест подберёт стартовую тему внутри A1.</p>'+button('go/placement','Пройти тест')+'</div></div>'+
 row('start','Начинаю с нуля','Открыть первое занятие без теста','star')+row('free','Пока хочу просто поиграть','Выбрать игру самостоятельно','compass')
}

function free(){
 return head('Что потренируем?','Самостоятельно')+
 '<a class="audioEntry" href="#go/audio"><div><h3>Аудирование и речь</h3><p>6 игр с фразами</p></div><div class="audioArt" aria-hidden="true">'+art('radio')+art('mirror')+art('garden')+'</div>'+icon('chev')+'</a>'+
 '<div class="grid">'+[
 ['words','Слова','Словарь и игры','butterfly'],['phrases','Фразы','Изучение, слух и речь','jewel'],['grammar','Грамматика','Правила и практика','chess'],['dialogues','Диалоги','Ситуации и роли','talk']].map(a=>card(...a)).join('')+'</div>'+
 row('go/mix','Одна фраза, разные слова','Примерочная и рынок · 6 игр и диалог','sound')+
 '<div class="smalltitle">Быстрый старт</div>'+'<div class="grid">'+card('go/mahjong','Маджонг','Выбрать тему','tiles')+card('go/chess','Коты Галаты','Шахматы с Лейлой','chess')+'</div>'+row('writing','Письмо','Ввод с клавиатуры во всех четырёх разделах','pen')
}
function category(id){
 const items=exhibits[id];
 const show=([code,title,hint,pic])=>card('go/'+code,title,hint,pic);
 return head(paths[id],'Самостоятельно')+show(items[0])+(id==='grammar'||id==='phrases'?row('go/mix','Одна фраза, разные слова','В примерочной и на рынке · грамматика, слух и речь','sound'):'')+row('write/'+id,'Написать по памяти',WriteQuest.subtitle[id],'pen')+
 '<div class="smalltitle">Тренировки</div><div class="grid">'+items.slice(1).map(show).join('')+'</div>'
}
// Album membership follows completed course days. The preview never writes to the route.
function albumLink(done){
 const count=done?done+' из 12':'Собери первую открытку';
 const progress=done<12?Visit.snapshot(false,done).step:0;
 return '<a class="albumLink" href="#album"><span class="printStack" aria-hidden="true">'+
  [2,1,0].map(k=>'<i>'+Visit.printView(Math.max(0,done-1-k))+'</i>').join('')+
  '</span><span><h3>Альбом путешествий</h3><p>'+count+(progress?' · В сборке '+progress+'/6':'')+'</p></span>'+icon('chev')+'</a>'
}
function travelAlbum(example,detail){
 const path=example?'album-demo':'album',atlas=IstanbulAtlas;
 const done=example?3:Visit.load(false).done;
 const d=Number(detail)-1;
 const exampleNote=example?'<p class="previewLabel">Пример альбома · Без зачёта</p>':'';
 if(Number.isInteger(d)&&d>=0&&d<done){
  const place=Visit.destination(d),[tr,ru]=CityStory.scenes[d][5].split('|');
  const turn=(index,title,mark)=>index<0||index>=done?'<span></span>':'<a href="#'+path+'/'+(index+1)+'" aria-label="'+title+'">'+icon(mark)+'</a>';
  return back(path,'Альбом путешествий')+exampleNote+
   '<article class="postViewer"><div class="albumTurn">'+turn(d-1,'Предыдущая открытка','back')+
   '<small>Открытка '+(d+1)+' из '+done+'</small>'+turn(d+1,'Следующая открытка','arrow')+'</div>'+
   '<div class="postScene"><div class="postFront"><div class="postArt">'+Visit.printView(d)+'</div>'+
   '<h1 lang="tr">'+place[4]+'</h1><p>'+place[3]+'</p></div>'+
   '<div class="postReverse" aria-hidden="true"><div class="postHead"><span><small>İstanbul · '+(d+1)+'. gün</small>'+atlas.title(d)+'</span>'+
   '<span class="postMark" aria-hidden="true">'+Visit.printView(d)+icon('compass')+'</span></div>'+
   '<p class="postMemory">'+atlas.memories[d]+'</p><div class="postQuote"><strong lang="tr">'+tr+'</strong><p>'+ru+'</p></div></div></div>'+
   '<button type="button" class="turnPrint" aria-pressed="false">'+icon('book')+'<span>Перевернуть открытку</span></button>'+
   (example?back('album','Мой альбом'):button('outing/'+(d+1),'Вернуться в день '+(d+1)))+'</article>'
 }
 const progress=done<12&&!example?Visit.snapshot(false,done).step:0;
 const shelf=Array.from({length:done},(_,i)=>{
  const place=Visit.destination(i);
  return '<a class="albumPrint" href="#'+path+'/'+(i+1)+'"><div class="postArt">'+Visit.printView(i)+
   '<span>День '+(i+1)+'</span></div><b lang="tr">'+place[4]+'</b><p>'+place[3]+'</p></a>'
 }).join('');
 return back(example?'album':'profile',example?'Мой альбом':'Профиль')+exampleNote+head('Альбом путешествий','Каникулы в Стамбуле')+
  '<div class="albumCount"><span>Собрано '+done+' из 12</span><i aria-hidden="true">'+Array.from({length:12},(_,i)=>'<i class="'+(i<done?'earned':'')+'"></i>').join('')+'</i></div>'+
  (!example&&done<12?'<a class="inAssembly" href="#outing/'+(done+1)+'">'+Visit.puzzle(done,progress,false,false,'День '+(done+1)+' · '+atlas.title(done))+'<span>'+(progress?'Продолжить сборку':'Начать день')+icon('arrow')+'</span></a>':'')+
  (done?'<div class="albumShelf">'+shelf+'</div>':'<p class="albumInfo">Заверши шесть остановок дня, и собранная открытка останется здесь. На обороте тебя ждёт фраза из прогулки.</p>'+
  '<a class="exampleAlbum" href="#album-demo">Посмотреть пример альбома '+icon('chev')+'</a>')+
  (!example?'<p class="note">Открытки хранятся вместе с прогрессом в этом браузере.</p>':'')
}
function mountPrint(){
 const btn=app.querySelector('.turnPrint');
 if(!btn)return;
 btn.onclick=()=>{
  const reverse=app.querySelector('.postScene').classList.toggle('reversed');
  app.querySelector('.postFront').setAttribute('aria-hidden',String(reverse));
  app.querySelector('.postReverse').setAttribute('aria-hidden',String(!reverse));
  btn.setAttribute('aria-pressed',String(reverse));
  btn.querySelector('span').textContent=reverse?'Посмотреть открытку':'Перевернуть открытку'
 }
}
function profile(){
 const d=Visit.load(false),r=WriteQuest.stats();
 const vocab=Object.values(TripMaterial.history()),due=vocab.filter(w=>w.due<=Date.now()).length;
 return head('Мой маршрут','Мой профиль')+
 '<div class="profile">'+art('garden')+'<small>Турецкий · А1</small><h2>Каникулы в Стамбуле</h2><p>Пройдено дней · '+d.done+' из 12</p><p>Письмо · '+r.correct+' из '+r.total+'</p></div>'+
 albumLink(d.done)+row('go/review','Мои повторения','В тренировках · '+vocab.length+'  /  К повторению · '+due,'book')+
 row('atlas','Карта путешествия','Каникулы в Стамбуле · 12 занятий','map')+row('writing','Мои письменные задания','Повторить слова и выражения','pen')+
 row('go/recording','Мои записи','Для личного архива нужен вход в аккаунт','sound')+
 row('entry','Входной тест','Подобрать старт внутри A1','book')+row('welcome','Выбрать способ занятий','По программе или самостоятельно','compass')+
 '<p class="note">Пробный кабинет. Прогресс прогулки сохраняется в этом браузере отдельно от основной игры.</p>'
}
const back=(id,title)=>'<a class="back" href="#'+id+'">'+icon('back')+title+'</a>';
let releaseAtlas,atlasView='places';
function run(){
 releaseAtlas?.();releaseAtlas=null;

 window.speechSynthesis?.cancel();
 const [id,detail]=location.hash.slice(1).split('/');
 document.querySelector('.pinStory[open]')?.close();

 if(id==='go'&&TopicGames.section(detail)){
  const mix=detail==='mix',words=TopicGames.section(detail)==='words';
  const from=detail==='audio'?'free':detail==='review'?'profile':words?'words':detail==='scenes'||(mix&&originPage==='grammar')?'grammar':detail==='shops'?'dialogues':'phrases';
  document.title=(words?'Слова':mix?'Слова в деле':label[detail])+' · LingQuest';
  app.innerHTML=header()+'<main>'+back(from,from==='free'?'Самостоятельно':paths[from]||'Профиль')+head(words?'Игры со словами':mix?'Одна фраза, разные слова':label[detail],detail==='audio'?'Фразы · 6 игр':'Самостоятельно')+'<section class="topicShelf"></section></main>'+nav('free');
  releaseAtlas=TopicGames.open(app.querySelector('.topicShelf'),detail);window.scrollTo(0,0);return
 }
 if(id==='today'||id==='walk'||(id==='go'&&detail==='day')){
  location.replace('#outing/'+Math.min(12,Visit.load(false).done+1));return
 }
 if(id==='finish'&&detail==='chess'){
  document.title='Двенадцатый ход · LingQuest';
  app.innerHTML='<main id="visit"></main>';
  releaseAtlas=Visit.open(app.querySelector('#visit'),1,{finalPair:true,twelfth:true,done:0,days:{0:['mahjong','maze']}});
  return
 }
 if(id==='finish'&&detail==='postcard'){
  document.title='Первая открытка · LingQuest';
  app.innerHTML='<main id="visit"></main>';
  releaseAtlas=Visit.open(app.querySelector('#visit'),1,{finalPair:true,shown:true,postcard:true,done:1,days:{}});
  const card=app.querySelector('.puzzleView.complete');
  requestAnimationFrame(()=>{if(card?.isConnected&&innerWidth<736)card.scrollIntoView({block:'center'})});
  return
 }
 if(id==='finish'&&detail==='mahjong'){
  document.title='Последняя пара · LingQuest';
  app.innerHTML='<main id="visit"></main>';
  releaseAtlas=Visit.open(app.querySelector('#visit'),1,{finalPair:true,done:0,days:{}});
  return
 }
 if(id==='try'||id==='show'||id==='visit'||id==='outing'){
  if(id==='try'&&!/^(?:[1-9]|1[0-2])$/.test(detail)){location.replace('#atlas');return}
  document.title='Каникулы в Стамбуле · LingQuest';
  app.innerHTML='<main id="visit"></main>';
  releaseAtlas=Visit.day(app.querySelector('#visit'),detail,id==='try'?Number(detail):id!=='outing');return
 }
 if(id==='start'){write('started',true);location.replace('#atlas');return}
 if(id==='go'&&Object.hasOwn(links,detail)){
  const root=Object.keys(exhibits).find(k=>exhibits[k].some(e=>e[0]===detail));
  const shortcut=detail==='mahjong'&&['welcome','free'].includes(originPage);
  const dest=shortcut?originPage:detail==='placement'?'entry':root||'profile';
  const name=label[detail]||'Каракёй';

  document.title=name+' · LingQuest';
  app.innerHTML='<div class="viewer"><div>'+back(dest,paths[dest]||'Назад')+'<b>'+name+'</b></div><iframe title="'+name+'" src="'+links[detail]+'"></iframe></div>';
  return
 }
 if(id==='album'||id==='album-demo'){
  document.title='Альбом путешествий · LingQuest';
  app.innerHTML=header()+'<main class="travelAlbum">'+travelAlbum(id==='album-demo',detail)+'</main>'+nav('profile');
  mountPrint();window.scrollTo(0,0);return
 }
 const page=Object.hasOwn(paths,id)?id:'';
 const writing=id==='write'&&Object.hasOwn(paths,detail);
 const active=page||writing||id==='free'||id==='writing'?'free':id==='profile'?'profile':'today';
 const atlas=['atlas','atlas-demo','places','days','route'].includes(id);
 if(id==='places'||id==='days')atlasView=id;
 if(id==='route')atlasView='places';
 const sample=atlas&&id!=='atlas';
 const main=atlas?IstanbulAtlas.body(sample):writing?'':page?category(page):id==='writing'?head('Письмо','Самостоятельно')+Object.keys(paths).map(k=>row('write/'+k,paths[k],WriteQuest.subtitle[k],'pen')).join(''):id==='entry'?entry():id==='free'?free():id==='profile'?profile():welcome();
 const home=!id||id==='welcome';
 const up=page||id==='writing'?back('free','Самостоятельно'):writing?(originPage==='writing'?back('writing','Письмо'):back(detail,paths[detail])):id==='entry'?back('welcome','Выбор занятий'):'';
 app.innerHTML=header()+'<main>'+up+'<section id="screen">'+main+'</section></main>'+(home?'':nav(active));
 if(atlas){
  releaseAtlas=IstanbulAtlas.mount(app,{sample,initial:atlasView,showAll:id==='route'||id==='atlas',onToggle:mode=>{atlasView=mode;location.hash=sample?'atlas':'route'},...Visit.options(sample)});
 }
 if(writing)WriteQuest.open(detail,document.querySelector('#screen'));
 const h=document.querySelector('h1');
 document.title=(h?.textContent||'Турецкий')+' · LingQuest';
 window.scrollTo(0,0)
}
window.addEventListener('storage',e=>{
 if(e.key!==key('games.v1.chapter'))return;
 Visit.refresh();
 if(['#profile','#album'].includes(location.hash))run()
});
window.addEventListener('hashchange',run);
window.addEventListener('pageshow',e=>{if(e.persisted){Visit.refresh();run()}});
run()
})();
