'use strict';
// Separate preview. The pilot, study plan and published progress keep their own keys.
const program=(()=>{
 const visit=typeof window!=='undefined'&&window.frameElement?.hasAttribute('data-expedition')&&window.parent.LingQuestVisit;
 const pad=n=>String(n).padStart(2,'0');
 const stages=['Первые разговоры','В ритме Стамбула','Самостоятельная жизнь','В пути','Новые планы'];
 const season=n=>n<5?0:n<10?1:n<15?2:n<20?3:4;
 // Explicit artwork per episode. 10–13 use the original island illustrations.
 const images=[
  [10,2,14,12,8,6],[10,13],[11,2,10,12],[4,14],[6,2],[1,10],
  [3,11,0],[10,12,2,13],[13,8,7,6,9,3,14,10,12],[2,12,13,2,14,12],
  [10,1,3,2],[10,2,0,13,14,1],[0,3,1],[2,10,12],[6,8,2],
  [7,10,13],[0,4],[12,4,14,0,13,5,3,8],[7,12,0,10,14],[8,5,4],[4,13,14,5],[12,10,2]
 ];
 const flatten=r=>r.episodes.flatMap(e=>e.ids);
 const sceneOf=(r,id)=>r.episodes.find(e=>e.ids.includes(id));
 const key=()=>activeCourse.key(dailyId?'til.coffee.dialogue.v1.'+Daily.duration:'til.dialogue-path.v1')+(location.search==='?test=1'?'.test':'');
 let dailyId=null,styled=false;
 let routes=[],chapter,bank,ids,episode,dialogue,state,run=0,ready=false;
 const complete=id=>!!state.done[id];
 const countDone=route=>flatten(route).filter(complete).length;
 const due=ep=>ep.decision&&ep.ids.every(complete)&&!state.stamps[ep.ids.at(-1)];
 const pending=()=>due(episode)?episode:routeOf().episodes.find(due);
 const point=id=>state.at[id]||0;
 const lineId=i=>(visit?.story?'holiday-':'')+dialogue.id+'@'+i;
 const get=(url)=>fetch(url).then(r=>{if(!r.ok)throw Error('missing');return r.json()});
 const routeOf=()=>routes[chapter];
 function save(){
  if(!ready||visit)return;
  state.last=dialogue.id;state.prefs=trip.prefs;
  state.step=trip.step;state.paid=trip.paid;
  try{localStorage.setItem(key(),JSON.stringify(state));$('saved').textContent='Путь сохранён на этом устройстве'}
  catch{$('saved').textContent='Прогресс доступен до закрытия страницы'}
 }
 function retry(fn){
  paper.replaceChildren();elem(paper,'p','desc','Не удалось открыть главу. Проверь подключение и попробуй снова.');
  if(dailyId)btn(paper,'noteLink','К карте дня',visit?visit.leave:Daily.back);
  primary(paper,'Повторить',fn)
 }
 async function init(id=null){
  dailyId=id;ready=false;const prefs=trip.prefs;
  document.body.classList.add('storyMode');
  if(!styled){const sheet=elem(document.head,'link','');sheet.rel='stylesheet';sheet.href='program.css';styled=true}
  document.title='История Ольги · Диалоги LingQuest';
  $('guide').onclick=help;
  elem(paper,'p','desc','Открываю дневник Ольги…');
  state={at:{},done:{},finals:{},step:0,paid:[],prefs:null};
  try{
   const stored=visit?null:JSON.parse(localStorage.getItem(key()));
   if(stored?.at&&stored.done&&stored.finals&&Array.isArray(stored.paid))state=stored
  }catch{}
  state.stamps??={};state.scores??={};
  trip={...newTrip(),step:state.step,paid:state.paid,prefs:state.prefs?.day===sayDay()?state.prefs:null};
  try{routes=await get('routes.json')}catch{return retry(()=>init(id))}
  if(dailyId){trip.prefs=prefs;state.last=dailyId}
  const target=routes.findIndex(r=>flatten(r).includes(state.last));
  await select(Math.max(target,0),state.last)
 }
 async function select(n,target){
  const token=++run;
  if(modal.open)modal.close();
  stop();discardRecording();ready=false;
  art.replaceChildren();paper.replaceChildren();nav.replaceChildren();
  elem(paper,'p','desc','Открываю главу…');
  const r=routes[n];
  try{
   const data=activeCourse.topic(await get('../../'+activeCourse.asset('dialogues/'+r.id+'.json')));
   if(token!==run)return;
   const entries=new Map(data.dialogues.map(d=>[d.id,d]));
   if(visit?.adaptDialogue&&entries.has(target))entries.set(target,visit.adaptDialogue(entries.get(target)));
   const list=flatten(r);
   if(!list.every(id=>entries.has(id)))throw Error('route');
   bank=entries;ids=list;chapter=n;ready=true;
   openScene(ids.includes(target)?target:ids.find(id=>!complete(id))||ids.at(-1),!!dailyId)
  }catch(err){
   if(token!==run)return;
   ready=false;retry(()=>select(n,target));if(!dailyId)btn(paper,'noteLink','Все главы',catalog)
  }
 }
 function openScene(id,play=false){
  if(modal.open)modal.close();
  dialogue=bank.get(id);episode=sceneOf(routeOf(),id);
  trip.scene=play?'play':'map';trip.pending=false;
  if(play){
   if(point(id)>=dialogue.turns.length)state.at[id]=0;
   DialogueAwards.start(state.scores,id)
  }
  if(play&&trip.prefs?.day!==sayDay()){
   trip.scene='map';draw();voiceSettings(true)
  }else draw()
 }
 function catalog(){
  diary('Все главы');
  const n=routes.reduce((a,r)=>a+countDone(r),0),total=routes.reduce((a,r)=>a+flatten(r).length,0);
  elem(modal,'p','hint',n+' из '+total+' диалогов · Можно начать с любой главы');
  const list=elem(modal,'div','list');
  routes.forEach((r,i)=>{
   if(!i||season(i)!==season(i-1))cap(list,stages[season(i)]);
   const row=btn(list,'stop '+(chapter===i?'active':state.finals[r.id]?'past':''),'',()=>select(i));
   elem(row,'b','',state.finals[r.id]?icon('check'):pad(i+1));
   elem(row,'span','',r.title+'<small>'+r.topic+'</small>');
   elem(row,'em','',countDone(r)+' / '+flatten(r).length)
  });
  btn(modal,'noteLink','Открыть отдельную игру «На Принцевы острова»',()=>location.assign('./'))
 }
 function help(){
  diary('Как играть');
  elem(modal,'div','instructions','<p>«Главы» открывают всю историю. Внутри главы выбирай эпизод и разговор на карте. Золотая кнопка ведёт по порядку.</p><p>Узнай, что говорит собеседник. За своего персонажа подбери турецкую реплику. Слушать и говорить можно включать отдельно. С голосом ответ засчитывается после произнесения. Если распознавание недоступно, проверь себя по записи.</p><p>За полный разговор можно получить до 12 монет. Неверный выбор уменьшает награду на 2. Даже с нулём монет ты пройдёшь дальше. Переводы, прослушивание и повторы у микрофона бесплатны. За новый полный проход можно заработать монеты ещё раз. В конце каждого эпизода прими решение по последнему разговору. Можно вернуться к его репликам в блокноте.</p><p>В этой пробной версии прогресс хранится в браузере. Запись можно прослушать до перехода дальше. Сохранение в кабинете доступно в отдельной игре про острова.</p>');
  btn(modal,'noteLink','К островам и записям',()=>location.assign('./'))
 }
 function notebook(){
  diary('Блокнот');
  const available=ids.filter(id=>point(id)||complete(id));
  if(!available.length)elem(modal,'p','hint','Здесь останутся пройденные реплики. Их можно переслушать или открыть перевод.');
  for(const id of available){
   const d=bank.get(id),box=elem(modal,'details','record');
   elem(box,'summary','',d.title);box.open=id===(trip.scene==='final'?ids.at(-1):trip.scene==='decision'?episode.ids.at(-1):dialogue.id);
   d.turns.slice(0,complete(id)?d.turns.length:point(id)).forEach((t,i)=>phrase(box,[t.tr,t.ru],id+'@'+i,null,d.speakers[t.speaker]))
  }
  const item=modal.querySelector('details[open]');if(item)modal.scrollTop=item.offsetTop-70
 }
 function cover(){
  const route=routeOf(),index=route.episodes.indexOf(episode);
  const img=elem(art,'div','storyCover');
  const shot=images[chapter][index];
  if(shot===14)img.classList.add('skyline');
  else if(shot>=10){
   img.classList.add('islandArt');
   img.style.backgroundPosition=(shot%2?100:0)+'% '+(shot<12?8:94)+'%'
  }else img.style.backgroundPosition=(shot%2?99.4:0.6)+'% '+(.4+Math.floor(shot/2)*24.8)+'%';
  const label=elem(img,'div','coverLabel');
  if(dailyId){cap(label,visit?visit.material.title:'Стамбул · Кофейня');elem(label,'h2','',dialogue.title);return}
  cap(label,'Эпизод '+(index+1)+' из '+route.episodes.length);
  elem(label,'h2','',episode.name);
  const row=elem(art,'div','journey');
  elem(row,'span','',countDone(route)+' из '+ids.length+' диалогов');
  const meter=elem(row,'div','ticks');meter.id='track';
  for(const e of route.episodes)elem(meter,'i',e.ids.every(complete)&&!due(e)?'on':e===episode?'next':'');
  elem(row,'span','',state.finals[route.id]?'✓ Финал':'Глава '+pad(chapter+1))
 }
 function routeMap(){
  const route=routeOf(),id=dialogue.id;
  elem(art,'p','desc synopsis',route.lead);
  const strip=elem(art,'div','episodes');
  strip.setAttribute('aria-label','Эпизоды главы');
  route.episodes.forEach((ep,n)=>{
   const b=btn(strip,'stop '+(ep===episode?'active':ep.ids.every(complete)&&!due(ep)?'past':''),'',()=>openScene(ep.ids.find(d=>!complete(d))||ep.ids[0]));
   elem(b,'b','',ep.ids.every(complete)&&!due(ep)?icon('check'):pad(n+1));elem(b,'span','',ep.name);
   elem(b,'em','',ep.ids.filter(complete).length+' / '+ep.ids.length);
   b.setAttribute('aria-pressed',ep===episode)
  });
  cap(paper,route.topic);
  elem(paper,'h2','',episode.name);
  const group=elem(paper,'div','list');
  for(const x of episode.ids){
   const d=bank.get(x),b=btn(group,'stop '+(x===id?'active':complete(x)?'past':''),'',()=>openScene(x,true));
   elem(b,'b','',complete(x)?icon('check'):pad(ids.indexOf(x)+1));
   const result=state.scores[x]?.last;
   const score=result?' · +'+result.amount+' из '+DialogueAwards.max:'';
   elem(b,'span','',d.title+'<small>'+d.speakers.a+' · '+d.speakers.b+score+'</small>');
   elem(b,'em','',point(x)+' / '+d.turns.length)
  }
  DialogueAwards.rule(paper);
  const finished=ids.every(complete);
  if(due(episode)||finished&&pending())primary(paper,'Решение · '+pending().name,()=>openSceneDecision(pending()));
  else if(finished)primary(paper,state.finals[route.id]?'К итогу главы':'Финал главы',()=>go(state.finals[route.id]?'reward':'final'));
  else{
   const following=ids.slice(ids.indexOf(id)+1).find(x=>!complete(x));
   const next=complete(id)&&point(id)>=dialogue.turns.length?following||ids.find(x=>!complete(x)):id;
   primary(paper,point(next)?'Продолжить · реплика '+(point(next)+1):'Начать разговор '+pad(ids.indexOf(next)+1),()=>openScene(next,true))
  }
  if(episode.ids.includes(talks[0].id))btn(paper,'noteLink',icon('boat')+'Пройти отдельный квест на карте',()=>location.assign('./'));
  btn(paper,'noteLink',icon('book')+'Все главы · '+routes.length,catalog)
 }
 function renderHistory(i){
  const chat=elem(art,'div','chat');
  for(let j=Math.max(0,i-2);j<i;j++){
   const t=dialogue.turns[j];
   phrase(chat,[t.tr,t.ru],lineId(j),null,dialogue.speakers[t.speaker])
  }
  if(!i)chat.remove()
 }
 function resolve(s,turn,correct,spoken){
  if(!correct)return 'retry';
  if(turn.speaker==='a'&&speaking(s)&&!spoken)return 'speak';
  return 'advance'
 }
 function play(){
  const d=dialogue,i=point(d.id),t=d.turns[i],who=d.speakers[t.speaker];
  const mine=t.speaker==='a',audio=!mine&&trip.prefs?.listen;
  renderHistory(i);
  const score=DialogueAwards.start(state.scores,d.id);
  const status=DialogueAwards.meter(paper,score);
  cap(paper,'Реплика '+(i+1)+' из '+d.turns.length+' · '+(mine?'Ты играешь за '+({Ольга:'Ольгу',Дениз:'Дениза',Маркус:'Маркуса'}[who]||who):who));
  elem(paper,'h2','',d.title);
  function answer(ok,spoken=false){
   if(d!==dialogue||point(d.id)!==i||trip.scene!=='play')return;
   switch(resolve(trip,t,ok,spoken)){
    case 'retry':
     if(dailyId&&!visit)Daily.review([t.tr,t.ru]);
     DialogueAwards.miss(score);save();DialogueAwards.refresh(status,score);return false;
    case 'speak':trip.pending=true;draw();return true
   }
   trip.pending=false;state.at[d.id]=i+1;
   if(i+1===d.turns.length){
    DialogueAwards.finish(state.scores,d.id);state.done[d.id]=true;trip.scene='arrival';
    if(visit)visit.win(state.scores[d.id].last.amount);else if(dailyId===d.id)Daily.creditTalk(d.id,state.scores[d.id].last)
   }
   draw();notice('Верно!');return true
  }
  if(mine&&trip.pending&&speaking(trip)){
   elem(paper,'p','task','Верно! Теперь произнеси реплику.');
   spokenTask(paper,[t.tr,t.ru],lineId(i),()=>answer(true,true),false,who,false);return
  }
  if(mine&&trip.pending){
   elem(paper,'p','task','Голосовая проверка выключена.');
   primary(paper,'Продолжить без записи',()=>answer(true));return
  }
  const options=shuffleChoices([t,...t.distractors]);
  if(mine){
   elem(paper,'p','task',visit?.prefs&&!speaking(trip)?'Выбери ответ по-турецки':'Скажи по-турецки');
   elem(paper,'p','intent',t.ru);
   for(const choice of options){
    const k=t.distractors.indexOf(choice);
    phrase(paper,[choice.tr,choice.ru],lineId(i)+(k<0?'':'#'+k),wrap=>{
     if(answer(choice===t))return;
     wrap.classList.add('wrong');wrap.querySelector('.words').disabled=true;feedback('Это значит «'+choice.ru+'». Попробуй ещё раз.')
    })
   }
  }else{
   elem(paper,'p','task',audio?'Послушай и выбери смысл реплики.':'Что говорит собеседник?');
   const row=elem(paper,'div','hearing');row.id='choices';
   if(audio){
    const audioBox=elem(paper,'div','');paper.insertBefore(audioBox,row);
    const reveal=()=>{example.hidden=false;row.hidden=false;hint.hidden=true};
    const listen=btn(audioBox,'primary',icon('audio')+'Слушать · '+who,()=>{row.hidden=false;say(t.tr,listen,reveal)});
    const example=elem(audioBox,'p','listenText',t.tr);
    const hint=btn(audioBox,'noteLink','Показать текст',reveal);
    row.hidden=example.hidden=true
   }else{
    const example=elem(paper,'p','listenText',t.tr);paper.insertBefore(example,row)
   }
   for(const choice of options){
    const b=btn(row,'',choice.ru,()=>{
     if(!answer(choice===t)){b.disabled=true;b.classList.add('bad');feedback('Смысл другой. Попробуй ещё раз.')}
    })
   }
  }
  elem(paper,'div','feedback').id='feedback'
 }
 function openSceneDecision(ep){
  episode=ep;dialogue=bank.get(ep.ids.at(-1));go('decision')
 }
 function arrival(){
  const d=dialogue;
  renderHistory(d.turns.length);
  cap(paper,'Разговор завершён');
  elem(paper,'h2','',d.title);
  elem(paper,'div','reward',icon('check')+d.turns.length+' из '+d.turns.length+' реплик');
  DialogueAwards.receipt(paper,state.scores[d.id]?.last);
  if(visit){primary(paper,visit.free?'К теме':'К итогам прогулки',visit.leave);return}
  if(dailyId){
   primary(paper,'Последнее задание дня',Daily.back);
   btn(paper,'noteLink','Прочитать разговор',notebook);return
  }
  const remaining=ids.find(id=>!complete(id));
  const next=ids.slice(ids.indexOf(d.id)+1).find(id=>!complete(id))||remaining;
  if(due(episode)||!next&&pending()){
   const target=pending();
   primary(paper,'Решение · '+target.name,()=>openSceneDecision(target))
  }else if(next){
   const ep=sceneOf(routeOf(),next);
   if(ep!==episode)cap(paper,'Следующий эпизод · '+ep.name);
   elem(paper,'p','desc','Дальше — '+bank.get(next).title);
   primary(paper,'Продолжить',()=>openScene(next,true))
  }else primary(paper,'К финалу главы',()=>go('final'));
  btn(paper,'noteLink','Прочитать разговор',notebook);
  btn(paper,'noteLink','Пройти ещё раз',()=>openScene(d.id,true))
 }
 function finale(){
  const last=trip.scene==='final';
  const [question,correct,...wrong]=last?routeOf().final:episode.decision;
  cap(paper,last?'Финал главы':'Решение · '+episode.name);
  elem(paper,'h2','',question);
  const source=bank.get((last?ids:episode.ids).at(-1));
  elem(art,'p','desc synopsis','Вспомни разговор «'+source.title+'». Подсказка осталась в блокноте.');
  const row=elem(paper,'div','hearing');row.id='choices';
  for(const option of shuffleChoices([correct,...wrong])){
   const b=btn(row,'',option,()=>{
    if(option!==correct){b.classList.add('bad');feedback('Проверь последнюю беседу в блокноте и выбери ещё раз.');return}
    if(last){state.finals[routeOf().id]=true;go('reward');return}
    state.stamps[source.id]=true;go('stamp')
   })
  }
  elem(paper,'div','feedback').id='feedback';
  btn(paper,'noteLink',icon('book')+'Вспомнить разговор',notebook)
 }
 function stamp(){
  cap(paper,'Эпизод пройден');
  elem(paper,'h2','',episode.name);
  elem(paper,'div','reward',icon('check')+episode.decision[1]);
  const next=ids.slice(ids.indexOf(dialogue.id)+1).find(id=>!complete(id))||ids.find(id=>!complete(id));
  if(next){
   const ep=sceneOf(routeOf(),next);
   cap(paper,'Дальше · '+ep.name);
   elem(paper,'p','hint',bank.get(next).title);
   primary(paper,'Продолжить',()=>openScene(next,true))
  }else if(pending())primary(paper,'Решение · '+pending().name,()=>openSceneDecision(pending()));
  else primary(paper,'К финалу главы',()=>go('final'))
 }
 function reward(){
  const n=routes.filter(r=>state.finals[r.id]).length;
  cap(paper,'Пройдено глав · '+n+' из '+routes.length);
  elem(paper,'h2','',n===routes.length?'Вся история пройдена!':'Глава пройдена!');
  elem(paper,'div','reward',icon('check')+routeOf().title+' · '+ids.length+' из '+ids.length);
  const next=routes.findIndex((r,i)=>i>chapter&&!state.finals[r.id]);
  const index=next===-1?routes.findIndex(r=>!state.finals[r.id]):next;
  if(index>=0){
   elem(paper,'p','desc',routes[index].lead);
   primary(paper,routes[index].title,()=>select(index))
  }
  btn(paper,'noteLink','Все главы',catalog)
 }
 function draw(){
  if(!ready)return;
  stop();discardRecording();nav.replaceChildren();paper.replaceChildren();art.replaceChildren();
  document.querySelector('header .caps').textContent=visit?.free?'LingQuest · Диалог':visit?'Каникулы в Стамбуле · Диалог':dailyId?'LingQuest  /  Шаг 11 из 12  ·  Диалог':'LingQuest  /  Диалоги  ·  Глава '+pad(chapter+1);
  document.querySelector('h1').textContent=visit?visit.material.title:routeOf().title;
  document.body.dataset.audio=trip.prefs?.listen===false?'off':'on';
  document.body.dataset.view=trip.scene;
  if(dailyId)btn(nav,'pill',icon('map')+(visit?.free?'К теме':'К занятию'),visit?visit.leave:Daily.back);
  else btn(nav,'pill',icon('map')+'Главы',catalog);
  if(!dailyId)btn(nav,'pill','Карта',()=>go('map')).setAttribute('aria-pressed',trip.scene==='map');
  if(!visit?.prefs)btn(nav,'pill',icon('mic')+'Голос',()=>voiceSettings(false));
  btn(nav,'pill',icon('book')+'Блокнот',notebook);
  elem(nav,'span','stars');wallet();cover();
  ({map:routeMap,play,arrival,decision:finale,stamp,final:finale,reward})[trip.scene]();
  save();window.scrollTo(0,0);
  const strip=art.querySelector('.episodes'),active=strip?.querySelector('.active');
  if(active)strip.scrollLeft=active.offsetLeft-strip.offsetLeft
 }
 return {init,draw,save,resolve,flatten,sceneOf}
})();
