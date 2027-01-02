'use strict';
// Cabinet preview, not the production scheduler. Only a game can close a stop.
// The map and free previews never award coins or change an account.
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
  garden:['Пробуждение','garden','Оживи спящий сад'],
  safe:['Голосовой сейф','safeArt','Открой замок и забери сокровище'],
  talk:['История Ольги','talk','Пройди разговор до конца'],
  chess:['Коты Галаты','chess','Переведи 12 фраз и сделай 12 ходов'],
  rubble:['Завал','rubble','Освободи Мехмета из цистерны'],
  gallery:['Картинная галерея','galleryArt','Открой картину по голосу']
 };
 const bonus={detective:2,gallery:4,rubble:5};
 const phrase=['sea','diamonds','detective','maze','scraps'];
 const grammar=['race','balloon','bridge'];
 const voices=['radio','message','mirror','garden','safe','gallery'];
 const size={mahjong:'40 костяшек',search:'до 6 слов',cross:'до 7 слов',listen:'15 слов',rain:'20 слов',maze:'10 фраз',scraps:'10 фраз',diamonds:'10 фраз',sea:'10 фраз',bridge:'12 досок',chess:'12 ходов',race:'12 фраз',balloon:'12 фраз',radio:'6 сообщений',message:'6 строк',mirror:'12 фраз',garden:'12 фраз',safe:'12 фраз',talk:'Диалог'};
 const key=sample=>activeCourse.key('lq.cabinet.games.v1.'+(sample?'example':'chapter'));
 const memory={};
 const storage=sample=>sample||typeof localStorage==='undefined'?sessionStorage:localStorage;
 function load(sample){
  const id=key(sample);
  if(memory[id])return memory[id];
  try{
   const data=JSON.parse(storage(sample).getItem(id));
   if(Number.isInteger(data?.done)&&data.done>=0&&data.done<=12&&data.days)return memory[id]=data
  }catch{}
  return memory[id]={done:sample?6:0,days:{}}
 }
 function snapshot(sample,d){
  const data=load(sample);
  const step=d<data.done?stops.length:data.days[d]?.length||0;
  return {data,step}
 }
 function credit(sample,d,index,id){
  const {data,step}=snapshot(sample,d);
  if(d!==data.done||step!==index||!stops[index]?.[1].split(' ').includes(id))return false;
  (data.days[d]??=[]).push(id);
  if(data.days[d].length===stops.length)data.done++;
  try{storage(sample).setItem(key(sample),JSON.stringify(data))}catch{}
  return true
 }
 const route=sample=>sample?'route':'atlas';
 const address=(sample,d)=>'#'+(sample?'visit':'outing')+'/'+(d+1);
 let arrival=false,shortcut=false;
 function options(sample){
  const data=load(sample);
  const arrived=arrival;arrival=false;
  return {arrival:arrived,journey:{done:data.done,step:data.days[data.done]?.length||0,
   open(i,choose){shortcut=choose;location.hash=address(sample,i)}
  }}
 }
 function launch(parent,d,index,id,sample,returnToDay,free=null){
  const material=free||TripMaterial.forDay(d,!sample),mode=phrase.indexOf(id),scene=grammar.indexOf(id);
  const frame=document.createElement('iframe'),panel=document.createElement('section');
  panel.className='viewer expedition';panel.setAttribute('role','dialog');
  panel.setAttribute('aria-label',games[id][0]);
  panel.innerHTML='<div><button class="gameExit">‹ К прогулке</button><b></b><button class="gameChange">Сменить игру</button></div>';
  panel.querySelector('b').textContent=games[id][0];
  const exit=panel.querySelector('.gameExit'),change=panel.querySelector('.gameChange');
  if(free)exit.textContent='‹ К теме';
  frame.title=games[id][0];frame.dataset.expedition='';
  let active=true,finished=false,advanced=false,n=0;
  const current=()=>active&&frame.isConnected&&panel.contains(frame);
  function dispose(){
   active=false;
   if(window.LingQuestVisit===session){delete window.LingQuestVisit;delete window.TilPhraseSession}
   window.speechSynthesis?.cancel();panel.remove();parent.hidden=false
  }
  function leave(choose=false){
   if(!current())return;
   dispose();returnToDay(free?finished:advanced,choose&&!finished)
  }
  function win(){
   if(!current()||finished)return;
   finished=true;
   advanced=!free&&credit(sample,d,index,id);
   if(advanced)panel.querySelector('b').textContent='Карта · '+(index+1)+' / 6';
   change.textContent=advanced?(index===5?'Открытка →':'Дальше →'):'К прогулке';
   change.classList.add('earned');exit.textContent=advanced?'✓ Пройдено':free?'‹ К теме':'‹ К прогулке';
   if(free)change.textContent='✓ К играм';
   change.onclick=()=>leave()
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
  const session={id,material,record,rateLine,history:()=>sample?{}:TripMaterial.history(),scene,win,free:!!free,story:!free,sender:CityStory.sender[d],adaptDialogue:original=>free?original:CityStory.dialogue(d,original),leave:()=>leave(),question:(k,words)=>TripMaterial.question(material,k,words)};
  window.LingQuestVisit=session;
  exit.onclick=session.leave;change.onclick=()=>leave(true);
  if(mode>=0){
   let pending=false;
   window.TilPhraseSession={
    course:activeCourse,mode,sailing:free?'':d===11?'Кадыкёй → Эминёню':'Почта Босфора',bonus:mode===2,title:mode===2?'Призовое дело':material.title,leave:session.leave,soundOff:false,
    retry(){if(current()&&!finished){n=0;pending=false;frame.contentWindow.location.reload()}},
    next(){pending=true;return session.question(n,mode===1||mode>=3)},
    miss(){if(pending)rateLine(material.lines[n%material.lines.length][0],false)},
    done(helped){if(!current()||!pending||finished)return '';pending=false;if(!helped)rateLine(material.lines[n%material.lines.length][0],true);n++;if(n===10)win();return n+' / 10'}
   };
   frame.src='../../adventure/phrase-preview/index.html'
  }else if(scene>=0)frame.src='../../adventure/regatta-grammar/Yor.html';
  else if(voices.includes(id))frame.src='../../adventure/phrase-preview/voice/index.html#'+id;
  else if(id==='talk')frame.src='../../adventure/islands/index.html?story=1';
  else if(id==='chess'||id==='rubble')frame.src='../../adventure/play/v1/'+(id==='chess'?'chess':'cistern')+'.html';
  else frame.src='../../practice.html?section='+id;
  parent.hidden=true;parent.after(panel);panel.append(frame);
  window.scrollTo(0,0);
  return dispose
 }
 function puzzle(day,count,move,large){
  const next=atlas.places[Math.min(day+1,11)],x=Math.max(0,Math.min(1046,next[0]-245)),y=Math.max(0,Math.min(694,next[2]-165));
  const order=[3,2,0,5,1,4];
  const cells=Array.from({length:6},(_,i)=>{
   const col=i%3,row=Math.floor(i/3),step=order.indexOf(i);
   return '<i class="'+(step<count?'revealed':'')+(move&&step===count-1?' justFound':'')+'" style="--x:'+(-100*(x+col*490/3)/(490/3))+'%;--y:'+(-100*(y+row*165)/165)+'%"></i>'
  }).join('');
  const tag=large&&!move?'button':'div';
  return '<'+tag+' class="puzzleView '+(large&&move?'complete':'')+'" aria-label="Карта, собрано '+count+' из 6"><span class="pieces">'+cells+'</span><span><small>'+(day===11?'Последняя открытка':'Карта следующего дня')+'</small><b>'+(count===6?next[3]:count+' из 6 фрагментов')+'</b></span></'+tag+'>'
 }
 function open(root,n,sample){
  const d=Number(n)-1;
  if(!Number.isInteger(d)||d<0||d>=12||d>load(sample).done){location.replace('#'+route(sample));return}
  let cleanup,selected=0;
  const isMarket=d>=4&&d<=7;
  const street={...(isMarket?market:{}),place:CityStory.topics[d],games:stops.map(s=>s[0])};
  const material=TripMaterial.forDay(d,!sample);
  const atlasLink='#'+route(sample);
  const subtitle=['Общий набор из '+material.words.length+' слов','10 фраз дня','12 фраз с окончаниями','6 фраз на слух','12 фраз для произношения','Диалог по теме дня'];
  function card(id){
   const [title,art,caption]=games[id];
   return '<button type="button" class="gameTile" data-game="'+id+'"><i aria-hidden="true" class="art '+art+'"></i><span><strong>'+title+'</strong><span>'+(id==='rubble'?(d===6?'У Айя-Софии затопило цистерну. Спаси Мехмета!':'Зов о помощи из цистерны') :caption)+'</span></span></button>'
  }
  function present(moved=false,choosing=false){
   cleanup=null;
   const {step,data}=snapshot(sample,d);
   const done=step===stops.length;
   const finish=done&&moved;
   if(!choosing||shortcut)selected=done?0:step;
   root.className='visitPage'+(isMarket?' marketDay':'')+(choosing?' choosing':'');
   const place=atlas.places[d][3];
   const rehearsal=selected!==step;
   const rec=CityStory.rec(d,selected),scene=CityStory.scenes[d];
   const stageText=[scene[0],'В записке из '+['кофейни','киоска','булочной','альбома','лавки','лавки','фруктового ряда','парка','такси','мастерской','кассы','каюты'][d]+' есть подсказка. '+scene[1],CityStory.line(d,rec),CityStory.sender[d]+' передаёт сообщение. '+CityStory.line(d,rec),CityStory.line(d,rec),scene[3]];
   const fragment=done?6:step;
   const last=data.days[d]?.at(-1);
   const display=finish?(d===11?'Каникулы завершены':'Карта собрана!'):done&&!choosing?'Прогулка завершена':choosing?stops[selected][0]:games[rec][0];
   const unlocked=Object.entries(bonus).filter(([,at])=>step>=at).map(([id])=>id);
   const prize=unlocked.find(id=>bonus[id]===step);
   const win=moved&&last&&!done?'<div class="visitSuccess" role="status">✓ '+games[last][0]+' · пройдено</div>'+
    (prize?'<button class="prizeInvite" data-game="'+prize+'">Открыта игра «'+games[prize][0]+'» →</button>':''):'';
   root.innerHTML='<div class="visitBar"><a href="'+atlasLink+'">‹ Карта Стамбула</a><span>'+(sample?'Пример · ':'')+'День '+(d+1)+' из 12</span></div>'+
    '<div class="tripTitle"><div><small>'+atlas.section(d)[2]+' · '+place+'</small><h1>'+material.title+'</h1></div><button type="button" class="viewStops">'+(choosing?'К улице':'Все остановки')+'</button></div>'+
    '<div class="visitSpread"><div class="streetWrap">'+Karakoy.art(step,moved,street)+'</div><section class="visitPaper">'+win+
    (finish?'':('<small>'+(rehearsal?(selected<step?'Повторение':'Просмотр без зачёта'):stops[selected][0]+' · '+(selected+1)+' из '+stops.length)+'</small>'))+
    '<h2>'+display+'</h2><div class="visitBody"></div></section></div>';
   const box=root.querySelector('.visitBody');
   function mapButton(){
    const back=document.createElement('button');back.className='gold';
    back.textContent=d===11?'Завершить каникулы':'На карту · '+atlas.places[d+1][3]+' →';
    back.onclick=()=>{arrival=data.done===d+1;location.replace(atlasLink)};
    box.append(back)
   }
   if(finish){
    box.innerHTML='<p>'+atlas.memories[d]+'</p>'+puzzle(d,6,true,true)+'<p>'+(d===11?'Из двенадцати открыток сложилась роза ветров. Лейла вручает Ольге отремонтированный компас. На обороте гравировка «Artık burası da senin evin» — «Теперь и здесь твой дом».':'Дальше — '+atlas.places[d+1][3]+'. '+CityStory.scenes[d+1][0])+'</p>';
    mapButton()
   }else if(choosing){
    box.innerHTML='<p>'+subtitle[selected]+(selected<5?' · Выбери одну игру':'')+'</p><div class="gameShelf">'+stops[selected][1].split(' ').map(card).join('')+'</div>'+
     (selected===0?'<details class="deckPreview"><summary>Слова дня</summary>'+material.words.map(w=>'<div><b lang="tr">'+w.tr+'</b>'+w.ru+'</div>').join('')+'</details>':'')+
     (rehearsal&&!done?'<button class="gold resumeStop">Вернуться к текущей остановке</button>':'')
   }else{
    box.innerHTML='<p class="chapterLine">'+(done?'Можно повторить любую игру или вернуться на карту.':stageText[selected])+'</p>'+
     (done?'':'<button class="gold chooseGame">'+(selected===5?'Начать разговор':'Играть · '+size[rec])+' →</button>')+
     (selected===5&&!done?'':'<button class="otherGames">'+(done?'Повторить игры':'Сменить игру')+'</button>')+
     (done?'':'<details class="deckPreview"><summary>Что пригодится в разговоре</summary>'+material.lines.slice(0,6).map(([tr,ru])=>'<div><b lang="tr">'+tr+'</b> '+ru+'</div>').join('')+'</details>')+
     puzzle(d,fragment,moved,done)+
     '<div class="stopRail">'+stops.map(([title],i)=>'<button data-pick="'+i+'" class="'+(i<step?'visited':i===step?'current':'ahead')+'"><i>'+(i<step?'✓':i+1)+'</i>'+title+'</button>').join('')+'</div>';
    if(done)mapButton();
    if(!done)box.querySelector('.chooseGame').onclick=()=>begin(rec);
    if(selected!==5||done)box.querySelector('.otherGames').onclick=()=>present(false,true);
    if(done)box.querySelector('.puzzleView').onclick=()=>present(true)
   }
   if(!finish){
    box.insertAdjacentHTML('beforeend',unlocked.length?'<div class="treats"><small>Призовые игры · по желанию</small><div class="gameShelf">'+unlocked.map(card).join('')+'</div></div>':'<div class="lockedCase"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></svg> «Детектив» откроется после фраз</div>')
   }
   function begin(id){
    if(cleanup||(!stops[selected][1].split(' ').includes(id)&&!unlocked.includes(id)))return;
    cleanup=launch(root,d,selected,id,sample,present)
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
   if(finish&&innerWidth<736)root.querySelector('.visitPaper').scrollIntoView({block:'start'})
  }
  present(false,shortcut);shortcut=false;
  return ()=>cleanup?.()
 }
 return {open,options,stops,games,credit,load,snapshot,launch}
})();
