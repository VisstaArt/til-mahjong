'use strict';
// Cabinet preview, not the production scheduler. Only a game can close a stop.
// Only real rounds pay out. Trial days and the isolated last pair never touch the purse.
const Visit=(()=>{
 const atlas=IstanbulAtlas;
 const market={place:'Kadıköy',road:['364 1150','Q496 1180 630 1173','Q800 1160 790 1095','Q790 1030 617 1000','Q461 968 333 920','Q150 856 208 790','Q250 743 394 713','Q552 688 652 664','Q798 636 850 571','Q884 543 818 503','Q751 465 769 444','Q786 426 816 414','Q836 405 864 395'],lights:[[64,799],[372,790],[706,859],[1040,1142],[321,989],[469,1029],[848,276],[992,371],[1064,350],[691,397],[112,719],[701,567]]};
 const stops=[
  ['Слова','mahjong search cross rain listen'],
  ['Фразы','maze scraps diamonds sea'],
  ['Грамматика','chess bridge race balloon'],
  ['На слух','radio message'],
  ['Вслух','mirror garden safe'],
  ['Разговор','talk']
 ];
 const games={
  mahjong:['Маджонг','tiles','Выбери форму и число костяшек'],
  search:['Найди слова','search','По прямой и по диагонали'],
  cross:['Кроссворд','cross','Впиши слова по подсказкам'],
  rain:['Слова падают','rain','Поймай слово в своём темпе'],
  listen:['Слушай и найди','listen','Узнай слово по звучанию'],
  maze:['Лабиринт','mazeArt','Поверни плитки и открой путь'],
  scraps:['Записка','scrapsArt','Восстанови разорванное письмо'],
  diamonds:['Бриллианты','jewel','Отключи лучи в зале сокровищ'],
  sea:['Пароход','seaArt','Проведи теплоход между рифами'],
  detective:['Детектив','detectArt','Раскрой дело о пропавшем сапфире'],
  race:['Регата','raceArt','Обгони соперниц под парусом'],
  bridge:['Мостик','bridgeArt','Почини настил у причала'],
  balloon:['Шар с Памук','flyArt','Открытка из Каппадокии'],
  radio:['Тайный перехват','radio','Расшифруй сигнал телеграфа'],
  message:['Восстанови сообщение','paper','Спаси письмо от огня'],
  mirror:['Магическое зеркало','mirror','Открой проход за стеклом'],
  garden:['Пробуждение','garden','Разбуди пейзаж Турции'],
  safe:['Голосовой сейф','safeArt','Открой замок и забери сокровище'],
  talk:['История Ольги','talk','Пройди разговор до конца'],
  chess:['Коты Галаты','chess','12 ходов для этапа. Можно доиграть до конца'],
  rubble:['Завал','rubble','Освободи Мехмета из цистерны'],
  gallery:['Картинная галерея','galleryArt','Открой картину по голосу']
 };
 const bonus={detective:2,gallery:4,rubble:5};
 const phrase=['sea','diamonds','detective','maze','scraps'];
 const grammar=['race','balloon','bridge'];
 const voices=['radio','message','mirror','garden','safe','gallery'];
 const praise=[
  ['Harika!','Отлично!'],['Aferin!','Молодец!'],['Çok iyi!','Очень хорошо!'],
  ['Bravo!','Браво!'],['Mükemmel!','Великолепно!'],['Tebrikler!','Поздравляю!']
 ];
 function board(){
  const key=activeCourse.key('lq.mahjong.layout.v1');
  let data;
  try{data=JSON.parse(localStorage.getItem(key))}catch{}
  const valid=(shape,n)=>['pyramid','turtle','fortress'].includes(shape)&&Number.isInteger(n)&&n%2===0&&n>=20&&n<=144;
  return {...(valid(data?.shape,data?.n)?data:{shape:'pyramid',n:90}),save(shape,n){
   if(valid(shape,n))try{localStorage.setItem(key,JSON.stringify({shape,n}))}catch{}
  }}
 }
 const size={search:'до 6 слов',cross:'до 7 слов',listen:'15 слов',rain:'20 слов',maze:'10 фраз',scraps:'10 фраз',diamonds:'10 фраз',sea:'10 фраз',bridge:'12 досок',chess:'12 ходов',race:'12 фраз',balloon:'12 фраз',radio:'6 сообщений',message:'6 строк',mirror:'12 фраз',garden:'12 фраз',safe:'12 фраз',talk:'Диалог'};
 const trial=sample=>typeof sample==='number'&&sample>0&&sample<=12;
 const key=sample=>activeCourse.key('lq.cabinet.games.v1.'+(trial(sample)?'try.'+sample:sample?'example':'chapter'));
 const memory={};
 const storage=sample=>sample||typeof localStorage==='undefined'?sessionStorage:localStorage;
 function load(sample){
  if(sample?.finalPair)return sample;
  const id=key(sample);
  if(memory[id])return memory[id];
  try{
   const data=JSON.parse(storage(sample).getItem(id));
   if(Number.isInteger(data?.done)&&data.done>=0&&data.done<=12&&data.days)return memory[id]=data
  }catch{}
  return memory[id]={done:trial(sample)?sample-1:sample?6:0,days:{}}
 }
 function snapshot(sample,d){
  const data=load(sample);
  const step=d<data.done?stops.length:data.days[d]?.length||0;
  return {data,step}
 }
 // Adapt the two skill stops without changing their positions in the postcard.
 function itinerary(d,prefs,played=[]){
  const path=stops.slice(),read=prefs?.listen===false,type=prefs?.speak===false;
  if(read){
   path[0]=['Слова','mahjong search cross rain'];
   path[3]=['Чтение','sea diamonds']
  }
  if(type)path[4]=['Сборка фраз','scraps maze'];
  const pick=i=>{
   const choices=path[i][1].split(' '),usual=CityStory.rec(d,i);
   if(choices.includes(usual))return usual;
   if(i===0)return 'mahjong';
   if(d%2)choices.reverse();
   return choices.find(id=>id!==(played[1]||CityStory.rec(d,1)))||choices[0]
  };
  return {path,pick}
 }
 const modeKey=sample=>key(sample)+'.activity';
 function readMode(sample,d){
  try{
   const saved=JSON.parse(storage(sample).getItem(modeKey(sample)));
   if(saved?.date===new Date().toDateString()&&saved.d===d&&typeof saved.listen==='boolean'&&typeof saved.speak==='boolean')return saved
  }catch{}
  return null
 }
 function day(root,n,sample){
  const d=Number(n)-1;
  if(!Number.isInteger(d)||d<0||d>=12||d>load(sample).done)return open(root,n,sample);
  let prefs=readMode(sample,d),close,modal;
  function display(){
   close=open(root,n,sample,prefs,configure)
  }
  function configure(){
   const initial=!prefs,selection={listen:prefs?.listen,speak:prefs?.speak};
   const progress=snapshot(sample,d).step;
   modal=document.createElement('dialog');
   modal.className='daySetup';
   modal.setAttribute('aria-labelledby','modeTitle');
   const question=(name,label,yes,no)=>'<fieldset><legend>'+label+'</legend><div>'+
    [yes,no].map((s,i)=>'<label><input required type="radio" name="'+name+'" value="'+(i?'no':'yes')+'" '+(selection[name]===(i===0)?'checked':'')+'><span>'+s+'</span></label>').join('')+'</div></fieldset>';
   modal.innerHTML='<form><div class="modeScene"><small>День '+n+' · '+atlas.places[d][3]+'</small><h2 id="modeTitle">Как удобно заниматься сегодня?</h2></div>'+
    question('listen','Удобно слушать?','Да, со звуком','Нет, читаю')+
    question('speak','Удобно говорить вслух?','Да, говорю','Без микрофона')+
    '<p role="status"></p><button class="gold" type="submit">'+(initial?(progress?'Продолжить день':'Начать день'):'Применить')+' →</button>'+
    '<button type="button" class="modeCancel">'+(initial?'К карте Стамбула':'Отмена')+'</button></form>';
   const form=modal.querySelector('form');
   const update=()=>{
    const {listen,speak}=selection;
    form.querySelector('.gold').disabled=listen==null||speak==null;
    form.querySelector('p').textContent=listen==null||speak==null?'Выбор можно изменить на карте дня. Все шесть фрагментов и награды сохранятся.':
     (!listen&&!speak?'Вместо аудирования и речи — чтение и сборка фраз. В диалоге выбирай реплики по тексту.':
     !listen?'Читай вместо аудирования. Для произношения увидишь турецкую фразу. Звук выключен.':
     !speak?'Слушай собеседника и выбирай ответ. Вместо произношения — сборка фраз.':
     'Слушай турецкую речь и отвечай вслух. Микрофон понадобится только в заданиях на речь.')
   };
   form.onchange=e=>{selection[e.target.name]=e.target.value==='yes';update()};
   function dismiss(){modal.close();modal.remove();modal=null}
   function cancel(){dismiss();if(initial){shortcut=false;location.replace('#'+route(sample))}}
   modal.oncancel=e=>{e.preventDefault();cancel()};
   form.querySelector('.modeCancel').onclick=cancel;
   form.onsubmit=e=>{
    e.preventDefault();
    if(selection.listen==null||selection.speak==null)return;
    prefs={...selection,d,date:new Date().toDateString()};
    try{storage(sample).setItem(modeKey(sample),JSON.stringify(prefs))}catch{}
    dismiss();close?.();display()
   };
   update();document.body.append(modal);modal.showModal()
  }
  if(prefs||d<load(sample).done)display();
  else{
   root.className='visitPage';
   root.innerHTML='<div class="modeBackdrop" aria-hidden="true"></div>';
   window.scrollTo(0,0);configure()
  }
  return ()=>{modal?.remove();close?.()}
 }
 function credit(sample,d,index,id,prefs){
  const {data,step}=snapshot(sample,d);
  if(d!==data.done||step!==index||!itinerary(d,prefs).path[index]?.[1].split(' ').includes(id))return false;
  (data.days[d]??=[]).push(id);
  if(data.days[d].length===stops.length)data.done++;
  if(!sample?.finalPair)try{storage(sample).setItem(key(sample),JSON.stringify(data))}catch{}
  return true
 }
 const route=sample=>sample&&!trial(sample)&&!sample.finalPair?'route':'atlas';
 const address=(sample,d)=>'#'+(sample?'visit':'outing')+'/'+(d+1);
 let arrival=false,shortcut=false;
 function options(sample){
  const data=load(sample);
  const arrived=arrival;arrival=false;
  return {arrival:arrived,journey:{done:data.done,step:data.days[data.done]?.length||0,
   preview(i){shortcut=false;location.hash='#try/'+(i+1)},
   open(i,choose){shortcut=choose;location.hash=address(sample,i)}
  }}
 }
 function launch(parent,d,index,id,sample,returnToDay,free=null,prefs=null){
  let close,played=false;
  function start(level=false){
   close=play(parent,d,index,id,sample,(won,choose,last,action)=>{
    played=played||won;
    if(action==='again'||action==='hard'){start(action==='hard');return}
    returnToDay(played,choose,last,action)
   },free,level,prefs)
  }
  start();return ()=>close()
 }
 function play(parent,d,index,id,sample,returnToDay,free,chessLevel,prefs){
  const material=free||TripMaterial.forDay(d,!sample),mode=phrase.indexOf(id),scene=grammar.indexOf(id);
  const frame=document.createElement('iframe'),panel=document.createElement('section');
  panel.className='viewer expedition';panel.setAttribute('role','dialog');
  panel.setAttribute('aria-label',games[id][0]);
  panel.innerHTML='<div><button class="gameExit">‹ К прогулке</button><b></b><button class="gameChange">Сменить игру</button></div>';
  panel.querySelector('b').textContent=games[id][0];
  const exit=panel.querySelector('.gameExit'),change=panel.querySelector('.gameChange');
  if(free)exit.textContent='‹ К теме';
  frame.title=games[id][0];frame.dataset.expedition='';
  let active=true,finished=false,advanced=false,n=0,rewardTimer;
  const current=()=>active&&frame.isConnected&&panel.contains(frame);
  function dispose(){
   active=false;
   if(rewardTimer!=null)clearTimeout(rewardTimer);
   if(window.LingQuestVisit===session){delete window.LingQuestVisit;delete window.TilPhraseSession}
   window.speechSynthesis?.cancel();panel.remove();parent.hidden=false
  }
  function leave(choose=false,action='map'){
   if(!current())return;
   if(finished&&!presented){found();return}
   dispose();returnToDay(free?finished:advanced,choose&&!finished,finished?id:null,action)
  }
  let presented=false,amount=0,total=0,chessTurn=null;
  const purse=window.PhrasePurse,run=purse?.stamp();
  function found(){
   if(!current()||presented)return;
   presented=true;
   if(rewardTimer!=null)clearTimeout(rewardTimer);
   const count=free?0:snapshot(sample,d).step,complete=count===stops.length;
   const resumeChess=chessTurn&&!chessTurn.over;
   const [tr,ru]=resumeChess?['Harika! 12 hamle yaptın!','Отлично! 12 ходов сделано.']:
    id==='mahjong'?['Harika! Tüm çiftleri buldun!','Отлично! Все пары найдены!']:
    advanced&&complete?['Tebrikler! Haritayı tamamladın!','Поздравляю! Карта собрана!']:
    praise[index>=0?index:Object.keys(games).indexOf(id)%praise.length];
   const next=free?'К играм':complete?'Открыть открытку':'Продолжить путь';
   const destination=!free&&!complete?games[itinerary(d,prefs,load(sample).days[d]).pick(count)][0]:'';
   const coinText=n=>n%100>=11&&n%100<=14?'монет':n%10===1?'монета':[2,3,4].includes(n%10)?'монеты':'монет';
   frame.inert=true;
   panel.querySelector('div').inert=true;
   const reward='<div class="winCoins"><i aria-hidden="true">✦</i><strong>+'+amount+' '+coinText(amount)+'</strong><span>'+
    (sample?'Без зачёта':'Баланс · '+total)+'</span></div>';
   const progress=free?'':puzzle(d,count,advanced,false,advanced?'Новый фрагмент':bonus[id]?'Призовая игра':index<count?'Повторение':'Вне очереди');
   panel.insertAdjacentHTML('beforeend','<dialog class="mapPrize" aria-labelledby="prizeTitle"><section>'+
    '<div class="prizeLine">'+games[id][0]+'</div>'+
    '<h2 id="prizeTitle" lang="tr">'+tr+'</h2><p>'+ru+'</p>'+progress+reward+
    '<button class="gold onward">'+next+(destination?' · '+destination:'')+'&nbsp;→</button>'+
    '<button class="playMore">'+(resumeChess?'Доиграть партию':id==='mahjong'?'Ещё в маджонг':'Сыграть ещё раз')+'</button>'+
    (chessTurn&&prefs?.listen!==false?'<button class="repeatTurn"><span lang="tr">'+chessTurn.phrase+'</span> · Повторить</button>':'')+
    (free?'':'<button class="toWalk">К карте дня</button>')+'</section></dialog>');
   const dialog=panel.querySelector('.mapPrize');
   const go=action=>{if(!current())return;dialog.close();leave(false,action)};
   dialog.querySelector('.onward').onclick=()=>go(free?'map':'next');
   if(chessTurn&&prefs?.listen!==false)dialog.querySelector('.repeatTurn').onclick=chessTurn.repeat;
   dialog.querySelector('.playMore').onclick=()=>{
    if(!resumeChess){go('again');return}
    if(!current())return;
    dialog.close();dialog.remove();
    frame.inert=false;panel.querySelector('div').inert=false;
    panel.querySelector('b').textContent='Этап пройден ✓';
    change.textContent=free?'К играм':'Дальше →';
    change.onclick=()=>leave(false,free?'map':'next');
    frame.focus()
   };
   if(!free)dialog.querySelector('.toWalk').onclick=()=>go('map');
   dialog.oncancel=e=>{e.preventDefault();go('map')};
   dialog.showModal();
  }
  function win(score){
   if(!current()||finished)return;
   finished=true;
   advanced=!free&&credit(sample,d,index,id,prefs);
   const max=purse?.prize??12;
   amount=id==='talk'&&Number.isInteger(score)?Math.max(0,Math.min(max,score)):max;
   if(!sample&&purse){
    if(!purse.earn(run,amount))amount=0;
    total=purse.balance();
    const header=document.querySelector?.('header .purse');
    if(header)header.innerHTML='<i></i>'+total
   }
   // Word games finish on the last match. Other scenes first play their finale.
   const delay=stops[0][1].split(' ').includes(id)?0:phrase.includes(id)?4800:2000;
   if(!delay){found();return}
   change.textContent='Награда →';change.classList.add('earned');
   change.onclick=found;
   if(!['gallery','mirror','garden'].includes(id))rewardTimer=setTimeout(found,delay)
  }
  function record(tr,ok){
   if(!current()||sample)return;
   const word=material.words.find(w=>w.tr===tr);
   if(word)TripMaterial.record(word.tr,ok,word.ru)
  }
  function rateLine(line,ok){
   const item=material.items?.find(it=>it.tr===line);
   if(item?.focus)return record(item.focus,ok);
   const start=line?.toLocaleLowerCase('tr')+' ';
   const word=material.chosen?.find(([tr])=>start.startsWith(tr+' '));
   if(word)record(word[0],ok)
  }
  const session={id,material,prefs,sample:!!sample,record,rateLine,history:()=>sample?{}:TripMaterial.history(),scene,win,free:!!free,story:!free,sender:CityStory.sender[d],adaptDialogue:original=>free?original:CityStory.dialogue(d,original),leave:()=>leave(),question:(k,words)=>TripMaterial.question(material,k,words)};
  if(id==='chess'){
   session.chessLevel=chessLevel;
   if(sample?.twelfth&&!sample.shown){sample.shown=true;session.previewChess=true}
   session.chessCheckpoint=turn=>{
    if(!current()||finished)return;
    chessTurn=turn;
    frame.inert=true;
    win()
   };
   session.restartChess=level=>leave(false,level?'hard':'again')
  }
  window.LingQuestVisit=session;
  if(id==='mahjong'&&!free){
   session.board=board();
   if(sample?.finalPair&&!sample.shown){
    sample.shown=true;session.lastPair=true;
    panel.querySelector('b').textContent='Последняя пара'
   }
  }
  exit.onclick=session.leave;change.onclick=()=>leave(true);
  if(mode>=0){
   let pending=false;
   const phraseIndex=()=>!free&&index===3?n+2:!free&&index===4?11-n:n;
   window.TilPhraseSession={
    course:activeCourse,mode,sailing:free?'':d===11?'Кадыкёй → Эминёню':'Почта Босфора',bonus:mode===2,title:mode===2?'Призовое дело':material.title,leave:session.leave,soundOff:prefs?.listen===false,noSpeech:prefs?.speak===false,
    retry(){if(current()&&!finished){n=0;pending=false;frame.contentWindow.location.reload()}},
    next(){pending=true;return session.question(phraseIndex(),mode===1||mode>=3)},
    miss(){if(pending)rateLine(material.lines[phraseIndex()%material.lines.length][0],false)},
    done(helped){if(!current()||!pending||finished)return '';pending=false;if(!helped)rateLine(material.lines[phraseIndex()%material.lines.length][0],true);n++;if(n===10)win();return n+' / 10'}
   };
   frame.src='../../adventure/phrase-preview/index.html?v=75'
  }else if(scene>=0)frame.src='../../adventure/regatta-grammar/Yor.html?v=75';
  else if(voices.includes(id))frame.src='../../adventure/phrase-preview/voice/index.html?v=81#'+id;
  else if(id==='talk')frame.src='../../adventure/islands/index.html?story=1&v=75';
  else if(id==='chess'||id==='rubble')frame.src='../../adventure/play/v1/'+(id==='chess'?'chess.html?v=75':'cistern.html?v=75');
  else frame.src='../../practice.html?section='+id+'&v=75';
  parent.hidden=true;parent.after(panel);panel.append(frame);
  window.scrollTo(0,0);
  return dispose
 }
 // Two neighbouring cells trace the same seam in opposite directions.
 let print=0;
 function contour(i){
  const col=i%3,row=Math.floor(i/3),w=490/3,h=165;
  const x=w*col,y=h*row;
  const edge=(a,b,u,v,sign)=>{
   const p=(t,k=0)=>[a+t*u-k*v*sign,b+t*v+k*u*sign].map(n=>+n.toFixed(3)).join(' ');
   if(!sign)return 'L'+p(1);
   return 'L'+p(.36)+' C'+p(.48,0)+' '+p(.29,.205)+' '+p(.5,.205)+
    ' C'+p(.71,.205)+' '+p(.52,0)+' '+p(.64)+' L'+p(1)
  };
  const vertical=(r,c)=>(r+c)%2?1:-1,across=[1,-1,1][col];
  return 'M'+x+' '+y+edge(x,y,w,0,row?across:0)+
   edge(x+w,y,0,h,col<2?vertical(row,col):0)+edge(x+w,y+h,-w,0,row?0:-across)+
   edge(x,y+h,0,-h,col?-vertical(row,col-1):0)+'Z'
 }
 // The final postcard closes the circle at Galata, where the trip began.
 const destination=day=>atlas.places[(day+1)%atlas.places.length];
 // Compose each print around the landmark. Use the same window on all six pieces.
 const views=[[0,0,1],[518,0,1.9],[863,0,2],[232,238,1.32],[500,183,1.5],
  [811,149,1],[1130,19,1.21],[1046,485,1],[680,539,1],[285,499,1],[338,331,1.42],[0,153,.76]];
 function printImage(day){
  const [x,y,zoom]=views[day];
  return '<image href="../islands/old-town.webp" x="'+(-x*zoom)+'" y="'+(-y*zoom)+'" width="'+(1536*zoom)+'" height="'+(1024*zoom)+'"/>'
 }
 function printView(day){
  return '<svg aria-hidden="true" viewBox="0 0 490 330">'+printImage(day)+'</svg>'
 }
 function puzzle(day,count,move,large,label){
  const next=destination(day);
  const order=[3,2,0,5,1,4],ink='mapInk'+(++print);
  const cells=order.map((i,step)=>{
   const filled=step<count,latest=move&&step===count-1;
   return '<path class="'+(filled?'revealed':'waiting')+(latest?' justFound':'')+'" d="'+contour(i)+'" fill="'+(filled?'url(#'+ink+')':'#0a3138')+'"/>'
  }).reverse().join('');
  const tag=large&&!move?'button':'div';
  const title=label||(day===11?'Последняя открытка':'Открытка следующего дня');
  return '<'+tag+' class="puzzleView '+(large&&move?'complete':'')+'" aria-label="Карта, собрано '+count+' из 6">'+
   '<svg aria-hidden="true" class="pieces" viewBox="0 0 490 330"><defs><pattern id="'+ink+'" patternUnits="userSpaceOnUse" width="490" height="330">'+
   printImage(day)+'</pattern></defs>'+cells+'</svg>'+
   '<span><small>'+title+'</small><b>'+(count===6?(large&&move?'<span lang="tr">'+next[4]+'</span><span class="cardTranslation">'+next[3]+'</span>':next[3]):count+' из 6 фрагментов')+'</b></span></'+tag+'>'
 }
 function open(root,n,sample,prefs=null,configure=null){
  const d=Number(n)-1;
  if(!Number.isInteger(d)||d<0||d>=12||d>load(sample).done){location.replace('#'+route(sample));return}
  let cleanup,selected=0;
  const {path}=itinerary(d,prefs);
  const pick=i=>itinerary(d,prefs,load(sample).days[d]).pick(i);
  const quiet=prefs?.listen===false,silent=prefs?.speak===false;
  const isMarket=d>=4&&d<=7;
  const street={...(isMarket?market:{}),place:CityStory.topics[d],games:path.map(s=>s[0])};
  const material=TripMaterial.forDay(d,!sample);
  const atlasLink='#'+route(sample);
  const subtitle=['Общий набор из '+material.words.length+' слов','10 фраз дня','12 фраз с окончаниями',quiet?'Прочитай 10 фраз дня':'6 фраз на слух',silent?'Собери 10 фраз дня':'12 фраз для произношения',silent?'Выбирай реплики по тексту':'Диалог по теме дня'];
  function card(id){
   const [title,art,caption]=games[id];
   return '<button type="button" class="gameTile" data-game="'+id+'"><i aria-hidden="true" class="art '+art+'"></i><span><strong>'+title+'</strong><span>'+(id==='rubble'?(d===6?'У Айя-Софии затопило цистерну. Спаси Мехмета!':'Зов о помощи из цистерны') :caption)+'</span></span></button>'
  }
  function present(moved=false,choosing=false,finishedId=null,action='map'){
   cleanup=null;
   const {step,data}=snapshot(sample,d);
   // Keep the names of completed stops truthful when the mode changes.
   street.games=path.map(([label],i)=>{
    const past=data.days[d]?.[i];
    if(!past||i<3||i>4)return label;
    return stops[i][1].split(' ').includes(past)?stops[i][0]:i===3?'Чтение':'Сборка фраз'
   });
   const done=step===stops.length;
   const finish=done&&(moved||action==='next');
   if(!choosing||shortcut)selected=done?0:step;
   root.className='visitPage'+(isMarket?' marketDay':'')+(choosing?' choosing':'');
   const place=atlas.places[d][3];
   const rehearsal=selected!==step;
   const rec=pick(selected),scene=CityStory.scenes[d];
   const stageText=[scene[0],'В записке из '+['кофейни','киоска','булочной','альбома','лавки','лавки','фруктового ряда','парка','такси','мастерской','кассы','каюты'][d]+' есть подсказка. '+scene[1],CityStory.line(d,rec),CityStory.sender[d]+' передаёт сообщение. '+CityStory.line(d,rec),CityStory.line(d,rec),scene[3]];
   if(quiet&&selected===3)stageText[3]='Прочитай фразы из сообщения. '+CityStory.line(d,rec);
   if(silent&&selected===4)stageText[4]='Собери ответы из слов. '+CityStory.line(d,rec);
   if(silent&&selected===5)stageText[5]+=' Выбирай реплики на экране.';
   const fragment=done?6:step;
   const last=data.days[d]?.at(-1);
   const replay=!choosing&&!done&&step===1&&last==='mahjong';
   const display=finish?(d===11?'Каникулы завершены':'Открытка собрана!'):done&&!choosing?'Прогулка завершена':choosing?path[selected][0]:games[rec][0];
   const unlocked=Object.entries(bonus).filter(([name,at])=>step>=at&&!(quiet&&name==='gallery')).map(([id])=>id);
   const prize=unlocked.find(id=>bonus[id]===step);
   const win=last&&!done&&!choosing?'<div class="visitSuccess" role="status">✓ '+games[last][0]+' · Фрагмент '+step+' из 6 получен</div>':'';
   root.innerHTML='<div class="visitBar"><a href="'+atlasLink+'">‹ Карта Стамбула</a><span>'+(trial(sample)?'Без зачёта · ':sample?'Пример · ':'')+'День '+(d+1)+' из 12</span></div>'+
    '<div class="tripTitle"><div><small>'+atlas.section(d)[2]+' · '+place+'</small><h1>'+material.title+'</h1></div><button type="button" class="viewStops">'+(choosing?'К улице':'Все остановки')+'</button></div>'+
    '<div class="visitSpread"><div class="streetWrap">'+Karakoy.art(step,moved,street)+'</div><section class="visitPaper">'+win+(replay?puzzle(d,fragment,moved,false):'')+
    (finish||done&&!choosing?'':('<small>'+(rehearsal?(selected<step?'Повторение':'Просмотр без зачёта'):(step&&!choosing?'Дальше · ':'')+path[selected][0]+' · '+(selected+1)+' из '+stops.length)+'</small>'))+
    '<h2>'+display+'</h2><div class="visitBody"></div></section></div>';
   if(configure){
    const mode=document.createElement('button');mode.className='editMode';
    mode.textContent=(prefs?(quiet?'Без звука':'Со звуком')+' · '+(silent?'Без микрофона':'Вслух'):'Звук и речь')+'  ·  Изменить';
    mode.onclick=configure;
    root.querySelector('.tripTitle').after(mode)
   }
   const box=root.querySelector('.visitBody');
   function mapButton(){
    const back=document.createElement('button');back.className='gold';
    back.textContent=trial(sample)?'Вернуться к своему маршруту':d===11?'Завершить каникулы':'На карту · '+atlas.places[d+1][3]+' →';
    back.onclick=()=>{arrival=!sample?.finalPair&&!trial(sample)&&data.done===d+1;location.replace(atlasLink)};
    box.append(back)
    if(!sample)box.insertAdjacentHTML('beforeend','<a class="toAlbum" href="#album/'+(d+1)+'">Посмотреть в альбоме →</a>')
   }
   if(finish){
    box.innerHTML='<p>'+atlas.memories[d]+'</p>'+puzzle(d,6,true,true)+'<p>'+(d===11?'Из двенадцати открыток сложилась роза ветров. Лейла вручает Ольге отремонтированный компас. На обороте гравировка «Artık burası da senin evin» — «Теперь и здесь твой дом».':CityStory.scenes[d+1][0])+'</p>';
    mapButton()
   }else if(choosing){
    box.innerHTML='<p>'+subtitle[selected]+(selected<5?' · Выбери одну игру':'')+'</p><div class="gameShelf">'+path[selected][1].split(' ').map(card).join('')+'</div>'+
     (selected===0?'<details class="deckPreview"><summary>Слова дня</summary>'+material.words.map(w=>'<div><b lang="tr">'+w.tr+'</b>'+w.ru+'</div>').join('')+'</details>':'')+
     (rehearsal&&!done?'<button class="gold resumeStop">Вернуться к текущей остановке</button>':'')
   }else{
    box.innerHTML='<p class="chapterLine">'+(done?'Можно повторить любую игру или вернуться на карту.':stageText[selected])+'</p>'+
     (done?'':'<button class="gold chooseGame">'+(replay?'Продолжить · '+games[rec][0]:selected===5?'Начать разговор':rec==='mahjong'?'Выбрать расклад · '+board().n:(step?games[rec][0]:'Играть')+' · '+size[rec])+' →</button>')+
     (replay?'<button class="replayBoard">Ещё в маджонг</button>':'')+
     (selected===5&&!done?'':'<button class="otherGames">'+(done?'Повторить игры':'Сменить игру')+'</button>')+
     (done?'':'<details class="deckPreview"><summary>Что пригодится в разговоре</summary>'+material.lines.slice(0,6).map(([tr,ru])=>'<div><b lang="tr">'+tr+'</b> '+ru+'</div>').join('')+'</details>')+
     (replay?'':puzzle(d,fragment,moved,done))+
     (moved&&prize?'<button class="prizeInvite" data-game="'+prize+'">Открыта игра «'+games[prize][0]+'» →</button>':'')+
     '<div class="stopRail">'+street.games.map((title,i)=>'<button data-pick="'+i+'" class="'+(i<step?'visited':i===step?'current':'ahead')+'"><i>'+(i<step?'✓':i+1)+'</i>'+title+'</button>').join('')+'</div>';
    if(done)mapButton();
    if(!done)box.querySelector('.chooseGame').onclick=()=>begin(rec);
    if(replay)box.querySelector('.replayBoard').onclick=()=>{
     selected=0;begin('mahjong')
    };
    if(selected!==5||done)box.querySelector('.otherGames').onclick=()=>present(false,true);
    if(done)box.querySelector('.puzzleView').onclick=()=>present(true)
   }
   if(!finish){
    box.insertAdjacentHTML('beforeend',unlocked.length?'<div class="treats"><small>Призовые игры · по желанию</small><div class="gameShelf">'+unlocked.map(card).join('')+'</div></div>':'<div class="lockedCase"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></svg> «Детектив» откроется после фраз</div>')
   }
   function begin(id){
    if(cleanup||(!path[selected][1].split(' ').includes(id)&&!unlocked.includes(id)))return;
    cleanup=launch(root,d,selected,id,sample,present,null,prefs)
   }
   root.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>begin(b.dataset.game));
   root.querySelectorAll('[data-stop],[data-pick]').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.stop??b.dataset.pick);present(false,true)});
   const resume=box.querySelector('.resumeStop');
   if(resume)resume.onclick=()=>{selected=step;present()};
   root.querySelector('.viewStops').onclick=()=>{
    if(choosing||finish){selected=Math.min(step,5);present();return}
    root.querySelector('.stopRail').scrollIntoView({block:'center'});root.querySelector('.stopRail .current, .stopRail button').focus({preventScroll:true})
   };
   window.scrollTo(0,0);
   if((moved||finishedId)&&innerWidth<736)root.querySelector('.visitPaper').scrollIntoView({block:'start'});
   if(moved||finishedId)box.querySelector(finish?'.gold':'.chooseGame')?.focus({preventScroll:true});
   if(action==='next'&&!done)begin(rec);
   else if(sample?.finalPair&&!sample.shown)begin(sample.twelfth?'chess':'mahjong')
  }
  present(!!sample?.postcard,shortcut);shortcut=false;
  return ()=>cleanup?.()
 }
 function refresh(){delete memory[key(false)]}
 return {day,itinerary,open,options,stops,games,credit,load,snapshot,launch,refresh,printView,destination,puzzle}
})();
