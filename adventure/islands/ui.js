'use strict';
const $=id=>document.getElementById(id),art=$('art'),paper=$('play'),nav=$('nav'),modal=$('modal');
const dailyMode=new URLSearchParams(location.search).has('day')||location.search==='?test=1'&&location.hash==='#day';
const storyPreview=dailyMode||new URLSearchParams(location.search).has('story')||location.search==='?test=1'&&location.hash==='#story';
const storeKey=activeCourse.key('til.islands.v1')+(location.search==='?test=1'?'.test':'');
let trip=newTrip(),speech,playing,money=[],openTranslations=new Set();
try{
 const s=JSON.parse(localStorage.getItem(storeKey));
 if(s&&Number.isInteger(s.step)&&s.step>=0&&s.step<=total&&Array.isArray(s.paid)&&['play','arrival','map'].includes(s.scene)
    &&(s.scene!=='arrival'||(s.step>0&&s.step%4===0))&&!(s.scene==='play'&&s.step===total))trip={...newTrip(),...s}
 }catch{}
if(trip.prefs?.day!==sayDay()&&trip.scene==='play')trip.scene='map';
const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>';
const elem=(p,tag,cls,html='')=>{
 const a=document.createElement(tag);a.className=cls;a.innerHTML=html;p.append(a);return a
};
const btn=(p,cls,text,fn)=>{const a=elem(p,'button',cls,text);a.onclick=fn;return a};
const cap=(p,h)=>elem(p,'div','caps',h);
function primary(p,h,fn){
 const b=btn(p,'primary',h+icon('arrow'),fn);
 if(!p.closest('dialog'))b.id='proceed';
 return b
}
function save(){
 if(dailyMode&&!Daily.talking)return Daily.save();
 if(storyPreview)return program.save();
 try{localStorage.setItem(storeKey,JSON.stringify(trip));$('saved').textContent='Путь сохранён на этом устройстве'}
 catch{$('saved').textContent='Прогресс доступен до закрытия страницы'}
}
function stop(){
 stopLibrary();
 cancelMic();
 if(playing)playing.classList.remove('playing');playing=null;speech=null;
 window.speechSynthesis?.cancel()
}
function say(text,b,onFail){
 if(recording||trip.prefs?.listen===false)return;
 const same=b===playing;stop();if(same)return;
 function fail(){stop();b.textContent='Нет голоса '+activeCourse.locale;onFail?.()}
 try{
  const u=speech=new SpeechSynthesisUtterance(text);
  u.lang=activeCourse.locale;u.rate=.85;
  const v=speechSynthesis.getVoices().find(activeCourse.matchesVoice);if(v)u.voice=v;
  playing=b;b.classList.add('playing');
  u.onend=()=>{if(speech===u){b.classList.remove('playing');playing=null;speech=null}};
  u.onerror=()=>{if(speech===u)fail()};speechSynthesis.speak(u)
 }catch{fail()}
}
function wallet(){
 document.querySelectorAll('.stars').forEach(e=>{
  e.innerHTML=storyPreview?DialogueAwards.balanceHTML():icon('star')+earned(trip)
 })
}
function phrase(p,pair,id,fn=null,who=''){
 const [tr,ru]=pair,wrap=elem(p,'div',fn?'option':'phrase');
 if(who)elem(wrap,'strong','person',who);
 const a=fn?btn(wrap,'words',tr,()=>fn(wrap)):elem(wrap,'p','words',tr);a.lang=activeCourse.id;
 const trans=elem(wrap,'div','translation',ru);trans.hidden=!openTranslations.has(id);
 const bar=elem(wrap,'div','bar');
 const speaker=btn(bar,'quiet speaker',icon('audio')+'Слушать',()=>say(tr,speaker));
 const t=btn(bar,'quiet','',()=>{
  if(!trans.hidden){openTranslations.delete(id);trans.hidden=true}
  else{
   if(!storyPreview&&!translate(trip,id)){t.textContent='Нет ★ · за шаг +1';return}
   openTranslations.add(id);trans.hidden=false;save();wallet()
  }
  sync()
 });
 function sync(){
  t.textContent=trans.hidden?(storyPreview||trip.paid.includes(id)?'Перевод':'Перевод · 1 ★'):'Скрыть';
  t.setAttribute('aria-expanded',!trans.hidden)
 }
 sync()
}
function line(p,l,i){
 const [role,...pair]=talks[l].turns[i];
 phrase(p,pair,l+'-'+i,null,role==='a'?'Ольга':talks[l].name)
}
function diary(title){
 stop();delete modal.dataset.owner;modal.replaceChildren();
 const head=elem(modal,'div','modalhead','<h2 id="modalTitle">'+title+'</h2><span class="stars"></span>');
 btn(head,'round',icon('close'),()=>modal.close()).setAttribute('aria-label','Закрыть');
 wallet();modal.showModal();modal.scrollTop=0
}
modal.onclose=()=>{
 stop();delete modal.dataset.owner;
 if(modal.querySelector('.practiceAgain'))discardRecording();
 modal.replaceChildren()
};
function notes(){
 diary('Блокнот Ольги');
 btn(modal,'journalLink',icon('mic')+'Мои записи'+icon('arrow'),()=>showJournal());
 if(!trip.step)elem(modal,'p','desc','Здесь появятся важные детали разговоров. К ним можно вернуться в пути.');
 for(const [step,l,i,title] of facts)if(trip.step>=step&&seen(trip,l)>i){
  const div=elem(modal,'div','memo');cap(div,title);line(div,l,i)
 }
 cap(modal,'Доступные разговоры');
 talks.forEach((t,l)=>{
  if(!seen(trip,l))return;
  const details=elem(modal,'details','record');
  elem(details,'summary','',levels[l].title+' · '+seen(trip,l)+'/'+t.turns.length);
  for(let i=0;i<seen(trip,l);i++)line(details,l,i)
 })
}
$('guide').onclick=()=>{
 diary('Как играть');
 elem(modal,'div','instructions','<p>Ты играешь за Ольгу. В этой главе 3 разговора и 12 шагов. Путь начинается со звонка Лейлы.</p><p>Нажимай на турецкую реплику, которую хочешь произнести. Кнопка «Слушать» читает её вслух и не выбирает ответ. Для озвучки нужен турецкий голос на устройстве.</p><p>В меню «Голос» можно отдельно включить слух и речь. На слух сначала послушай собеседника и выбери ответ. В режиме речи каждую реплику Ольги нужно произнести. Нажми «Сказать вслух» и дождись надписи «Слушаю». Если проверка недоступна, появится самопроверка.</p><p>За каждый законченный диалог начисляется до 12 монет. Ошибка в выборе ответа уменьшает награду за этот диалог на 2 монеты. За повторы речи штрафа нет. С нулём монет можно идти дальше.</p><p>Каждый пройденный шаг даёт звезду. Первый перевод реплики стоит одну звезду. Повторный просмотр и прослушивание бесплатны. Ошибки звёзд не отнимают.</p><p>Аудио можно сохранить в личном кабинете по кнопке «Сохранить в кабинете». Несохранённая запись доступна только до смены задания или новой попытки. Без интернета запись отключена.</p><p>В блокноте сохраняются разговоры и подсказки. Из карты можно продолжить с текущего шага. В конце тебя ждёт открытка с острова.</p>');
 primary(modal,'В путь',()=>modal.close())
};
function go(scene){
 if(scene==='play'&&trip.prefs?.day!==sayDay())return voiceSettings(true);
 trip.scene=scene;draw()
}
function shuffleChoices(list){
 for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 return list
}
function right(){
 if(stage(trip).kind!=='choose')return;
 trip.pending=true;money=[];draw()
}
function credit(){
 const id=talks[current(trip).level].id;
 if(!advance(trip))return;
 if(trip.scene==='arrival')DialogueAwards.finish(trip.scores,id);
 draw();
 if(trip.scene==='play')notice(speaking(trip)?'Реплика принята! +1 ★':'Верно! +1 ★')
}
function notice(text){
  const gain=elem(nav.querySelector('.stars'),'span','gain',text);
  gain.setAttribute('role','status');
  setTimeout(()=>gain.remove(),1700)
}
function head(l,subtitle){
 cap(paper,subtitle);elem(paper,'h2','',levels[l].title)
}
function progress(l){
 const row=elem(art,'div','journey');
 
 elem(row,'span','',trip.step+' из '+total+' шагов');
 const ticks=elem(row,'div','ticks');ticks.id='track';
 for(let i=0;i<total;i++)elem(ticks,'i',i<trip.step?'on':i===trip.step?'next':'');
 elem(row,'span','count',trip.step===total?'Финиш':'Уровень '+(l+1)+' из 3');
}
function photo(l){
 const box=elem(art,'div','photo p'+l);
 box.setAttribute('role','img');box.setAttribute('aria-label',l<3?levels[l].where+' · '+talks[l].name:'Прокат велосипедов на Бююкаде');
 if(l<3)elem(box,'span','where',icon(levels[l].icon)+levels[l].where);
 return box
}
const stops=[[14,21],[35,35],[58,49],[78,74]];
function pin(parent,x,y,content,action,state=''){
 const b=btn(parent,'pin '+state,content,action);b.style.left=x+'%';b.style.top=y+'%';return b
}
function map(level,mode){
 const b=elem(art,'div','map');
 const routes=['M14 21Q18 38 35 35','M35 35Q31 59 58 49','M58 49Q75 48 78 74'];
 const detour=trip.trouble==='island';
 if(detour)routes.push('M58 49Q41 59 18 79');
 const paths=routes.map((d,i)=>'<path d="'+d+'" class="'+(i<level?'sailed':i===3?'detour':'future')+'"/>').join('');
 elem(b,'div','track','<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+paths+'</svg>');
 if(mode==='islands'||detour){
  pin(b,18,79,'Heybeliada',()=>wrongRoute('island'),detour?'lost':'place').disabled=detour;
  pin(b,78,74,'Büyükada',right,'place').disabled=detour;
  const boat=pin(b,58,49,icon('boat'),null,'here');boat.disabled=true;boat.setAttribute('aria-label','Пароход');
 }else if(mode==='pier'){
  for(const [x,y,text,ok] of [[15,20,'Karaköy',false],[40,44,'Kadıköy',true],[73,18,'Üsküdar',false]]){
   pin(b,x,y,text,ok?chooseTime:()=>wrongRoute('pier'),'place')
  }
 }else{
  stops.forEach(([x,y],i)=>{
   const open=i===level,done=i<level;
   const badge=done?'check':i===3?'flag':levels[i].icon;
   const p=pin(b,x,y,icon(badge)+'<span>'+(i===3?'Büyükada':levels[i].label)+'</span>',
    ()=>open?go('play'):notes(),done?'past':open?'here':'later');
   p.disabled=i>level||i===3
  })
 }
 return b
}
function itinerary(){
 const {level,data}=current(trip);
 if(trip.step===total)return finish();
 map(level);progress(level);
 cap(paper,'Маршрут Ольги · 3 диалога');
 DialogueAwards.rule(paper);
 elem(paper,'h2','',trip.step?'Продолжим путь?':'Выходной у моря');
 elem(paper,'p','desc',trip.trouble?'Ты немного сбилась с пути. Давай уточним дорогу и продолжим.':data.start);
 const list=elem(paper,'div','list');
 levels.forEach((l,i)=>{
  const state=level===i?'active':i<level?'past':'later';
  const b=btn(list,'stop '+state,'<b>'+(i<level?icon('check'):'0'+(i+1))+'</b><span>'+l.title+'<small>'+l.where+'</small></span><em>'+Math.min(4,Math.max(0,trip.step-i*4))+' / 4</em>',()=>i===level?go('play'):notes());
  b.disabled=i>level;
 });
 primary(paper,trip.step%4||trip.trouble?'Продолжить с шага '+(trip.step+1):data.action,()=>go('play'))
}
function pilotMiss(){
 const score=trip.scores[talks[current(trip).level].id].active;
 DialogueAwards.miss(score);
 DialogueAwards.refresh(paper.querySelector('.awardMeter'),score);
 save()
}
function wrongRoute(place){
 pilotMiss();
 trip.trouble=place;draw()
}
function chooseTime(){
 feedback('');const block=$('answers');block.replaceChildren();
 elem(block,'p','task','Кадыкёй! На какое время поставить напоминание о встрече?');
 const times=elem(block,'div','coins');
 for(const t of ['09:00','09:30','10:30'])btn(times,'chip',t,()=>t==='09:30'?right():pilotError('Buçuk — половина следующего часа. Вспомни число перед этим словом.'));
 block.scrollIntoView({block:'nearest'})
}
function pilotError(text){pilotMiss();feedback(text)}
function feedback(text){const f=$('feedback');f.textContent=text;if(text)f.scrollIntoView({block:'nearest'})}
function lost(){
 const island=trip.trouble==='island';
 const i=island?2:0;
 map(i);progress(i);
 cap(paper,'Небольшой крюк');
 elem(paper,'h2','',island?'Ты вышла за Гюлер':'Другая пристань');
 elem(paper,'p','desc',island?'Это Хейбелиада. Лейла с Эфе остались на борту. У трапа матрос, спроси, успеешь ли вернуться.':'Лейлы здесь нет. Позвони ей и уточни, где вы встречаетесь.');
 const good=rescues[i];
 const bad=island?['Bisiklet kiralayabilir miyim?','Можно взять велосипед напрокат?']:['Bilet ne kadar?','Сколько стоит билет?'];
 if(trip.pending){
  paper.replaceChildren();DialogueAwards.meter(paper,trip.scores[talks[i].id].active);cap(paper,island?'Матрос':'Лейла');
  phrase(paper,island?['Tabii, hemen binin! Büyükada bir sonraki durak.','Конечно, скорее на борт! Бююкада — следующая остановка.']:['Kadıköy İskelesi’nde seni bekliyoruz.','Мы ждём тебя на пристани Кадыкёй.'],'rescue'+i);
  primary(paper,island?'Вернуться на борт':'Вернуться к карте',()=>{trip.trouble='';trip.pending=false;draw()});
  return
 }
 function pick(pair,yes){
  phrase(paper,pair,'lost-'+i+yes,()=>{
   if(!yes){pilotError(island?'Велосипед пригодится на следующем острове. Сначала вернись на пароход.':'Лейла расскажет про цену, а тебе нужно узнать причал.');return}
   trip.pending=true;draw()
  })
 }
 pick(island?good:bad,island);pick(island?bad:good,!island);
 elem(paper,'div','feedback').id='feedback'
}
function payment(target){
 const sum=money.reduce((a,b)=>a+b,0);
 elem(target,'div','sum','На прилавке <b>'+sum+' ₺</b>');
 const row=elem(target,'div','coins');
 for(const n of [10,20,50,100])btn(row,'chip',n+' ₺',()=>{if(sum<500)money.push(n);target.replaceChildren();payment(target);feedback('')});
 const actions=elem(target,'div','pay');
 btn(actions,'quiet','Сбросить',()=>{money=[];target.replaceChildren();payment(target);feedback('')});
 primary(actions,'Заплатить',()=>sum===120?right():pilotError(sum>120?'Кассир возвращает лишнее. Переслушай сумму и попробуй без сдачи.':'Пока не хватает. Переслушай, сколько просит кассир.')).disabled=!sum
}
function play(){
 const {level:l,index,turn,task,begin,choices}=current(trip);
 const {kind,i}=stage(trip);
 trip.scores??={};
 const score=DialogueAwards.start(trip.scores,talks[l].id);
 DialogueAwards.meter(paper,score);
 trip.cursor=i;
 if(kind==='lost'||kind==='rescued')return lost();
 const travel=index===3&&kind==='choose';
 const rescue=kind==='rescueVoice'||(kind==='offline'&&trip.trouble);
 if(travel&&l!==1)map(l,l===0?'pier':'islands');else photo(l);
 progress(l);
 if(begin<i&&!rescue){
  const chat=elem(art,'div','chat');
  for(let j=kind==='choose'?begin:i-1;j<i;j++)line(chat,l,j)
 }
 const label=kind==='listen'?'На слух':travel?'Решение':kind==='choose'?'Твоя реплика':'Скажи за Ольгу';
 head(l,'Шаг '+(trip.step+1)+' из 12 · '+label);
 if(kind==='offline'){
  elem(paper,'p','hint','Интернет отключён. Голосовая проверка приостановлена.');
  primary(paper,'Продолжить без записи',()=>{trip.pending=rescue?'rescued':'spoken';draw()});
  return
 }
 if(kind==='listen'){
  listeningTask(paper,l,i,()=>{trip.cursor=i+1;draw();notice('Верно!')},pilotMiss);
  return
 }
 if(kind!=='choose'){
  if(kind==='answerVoice'||kind==='rescueVoice')trip.pending='waiting';
  const extra=kind==='reply';
  elem(paper,'p','task',extra?'Продолжи разговор. Прочитай следующую реплику Ольги.':'Верно! Теперь произнеси реплику Ольги.');
  spokenTask(paper,rescue?rescues[l]:talks[l].turns[i].slice(1),rescue?'lost-'+l+'true':l+'-'+i,verified=>{
   if(extra)trip.cursor=i+1;
   else if(rescue)trip.pending='rescued';
   else trip.pending='spoken';
   draw();
   if(extra||rescue)notice(verified?'Реплика принята!':'Самопроверка')
  });
  return
 }
 elem(paper,'p','task',task);
 const answers=elem(paper,'div','answers');answers.id='answers';
 if(travel){
  if(l===1)payment(answers);
  else elem(answers,'div','mapHint',icon('map')+(l?'Выбери остров прямо на карте.':'Нажми на название пристани на карте, затем выбери время.'));

 }else{
  const [,tr,ru]=talks[l].turns[turn];
  const opts=[[tr,ru],...choices];
  const order=shuffleChoices([0,1,2]);
  for(const i of order)phrase(answers,opts[i],i?'extra'+trip.step+'-'+i:l+'-'+turn,wrap=>{
   if(!i){right();return}
   wrap.classList.add('wrong');wrap.querySelector('.words').disabled=true;pilotError(opts[i][2])
  })
 }
 const f=elem(paper,'div','feedback');f.id='feedback';f.setAttribute('role','status');
 if(l===1&&index===1)btn(paper,'noteLink',icon('book')+'Вспомнить звонок Лейлы',notes)
}
function arrival(){
 const l=trip.step/4-1,data=levels[l];
 if(l===2)photo(3);else map(l+1);
 progress(l);
 cap(paper,'Уровень '+(l+1)+' пройден · +1 ★');
 elem(paper,'h2','',['Встреча в Кадыкёе','Билеты в кармане','Бююкада!'][l]);
 for(let i=data.steps.at(-1)[0];i<talks[l].turns.length;i++)line(paper,l,i);
 DialogueAwards.receipt(paper,trip.scores?.[talks[l].id]?.last);
 elem(paper,'p','desc',data.result);
 primary(paper,l===2?'Открыть открытку':'Дальше · '+levels[l+1].title,()=>go('map'))
}
function finish(){
 photo(3);progress(2);cap(paper,'Путевая открытка · 01');
 elem(paper,'h2','','Büyükada');
 elem(paper,'p','desc','«Мы сделали это! Ещё утром я не знала, откуда плыть. А теперь еду по острову на велосипеде. Лейла везёт симиты для чаек».');
 const summaries=talks.map(t=>trip.scores?.[t.id]?.last).filter(Boolean);
 if(summaries.length)elem(paper,'div','awardMeter','За поездку +'+summaries.reduce((n,r)=>n+r.amount,0)+' из '+summaries.length*DialogueAwards.max+' · '+DialogueAwards.balanceHTML());
 elem(paper,'div','reward',icon('check')+'Глава пройдена · 3 диалога · 12 шагов');
 primary(paper,trip.prefs?.listen===false?'Прочитать диалоги':'Переслушать диалоги',notes);
 btn(paper,'noteLink','Пройти ещё раз',()=>{
  diary('Повторить поездку?');elem(modal,'p','desc','Начнёшь главу заново с четырьмя звёздами. Маршрут начнётся с первого шага. Аудиозаписи в личном кабинете сохранятся.');
  primary(modal,'Начать заново',()=>{trip=newTrip();openTranslations.clear();money=[];modal.close();draw()})
 })
}
function draw(){
 if(dailyMode&&!Daily.talking)return Daily.draw();
 if(storyPreview)return program.draw();
 stop();discardRecording();nav.replaceChildren();paper.replaceChildren();art.replaceChildren();
 const scene=trip.scene;
 if(scene==='play'&&stage(trip).kind==='confirmed')return credit();
 document.body.dataset.audio=trip.prefs?.listen===false?'off':'on';
 document.body.dataset.view=scene;
 const route=btn(nav,'pill',icon('map')+'Карта',()=>go('map'));
 route.setAttribute('aria-pressed',scene==='map');
 const mode=btn(nav,'pill',icon('mic')+'Голос',()=>voiceSettings(false));
 mode.setAttribute('aria-pressed',scene==='play'&&(speaking(trip)||trip.prefs?.listen));
 mode.classList.toggle('off',trip.prefs?.speak===false);
 btn(nav,'pill',icon('book')+'Блокнот',notes);
 elem(nav,'span','stars');wallet();
 if(scene==='play')play();else if(scene==='arrival')arrival();else itinerary();
 save();if(!voiceOnline())$('saved').textContent='Без сети · запись отключена';window.scrollTo(0,0)
}
if(dailyMode)Daily.init();
else if(storyPreview){
 const visit=window.frameElement?.hasAttribute('data-expedition')&&window.parent.LingQuestVisit;
 if(visit)trip={...newTrip(),prefs:{day:sayDay(),listen:!!visit.prefs?.listen,speak:!!visit.prefs?.speak}};
 program.init(visit?visit.material.id:null)
}
else {
 draw();
 const stories=btn(document.querySelector('footer'),'storiesLink','Все главы',()=>location.assign('?story=1'));
 stories.title='Открыть сюжетные диалоги';
}
if(!storyPreview)btn(document.querySelector('footer'),'storiesLink','Карта дня',()=>location.assign('?day=1'));
if(!storyPreview&&location.hash==='#recordings')showJournal();
if(location.origin==='http://127.0.0.1:8366'&&(!location.search||location.search==='?story=1'||location.search==='?day=1')&&'serviceWorker' in navigator){
 navigator.serviceWorker.register('./offline.js').catch(()=>{})
}
