'use strict';
const Daily=(()=>{
 const lesson=()=>dayLessons[0];
 const points=[[10,22],[25,12],[42,24],[29,40],[13,56],[27,76],[44,64],[58,48],[65,26],[84,18],[89,46],[78,76]];
 const groups=[[0,3,'Слова и пары'],[3,6,'Фразы, слух и речь'],[6,10,'Грамматика и заказ'],[10,12,'Диалог и решение']];
 const key=DayKit.storageKey;
 let data={minutes:30,paths:{},review:[]},plan,p,talking=false;
 function init(){
  try{const stored=JSON.parse(localStorage.getItem(key()));if(stored?.paths&&[30,60].includes(stored.minutes))data=stored}catch{}
  const css=elem(document.head,'link','');css.rel='stylesheet';css.href='daily.css';
  trip={...newTrip(),prefs:data.prefs?.day===sayDay()?data.prefs:null};
  const params=new URLSearchParams(location.search);
  const duration=Number(params.get('minutes'));
  if(window.self===window.top&&location.pathname?.includes('/adventure/islands/')){
   const cabinet=params.get('from')==='cabinet';
   const exit=btn(document.querySelector('footer'),'storiesLink',cabinet?'В кабинет':'К основной игре',()=>{
    stop();discardRecording();
    const home=new URL('../../',location.href);
    if(!cabinet&&document.referrer){
     const prev=new URL(document.referrer);
     if(prev.origin===home.origin&&[home.pathname,home.pathname+'index.html'].includes(prev.pathname)&&history.length>1){
      history.back();return
     }
    }
    location.assign(cabinet?new URL('#today',home):home)
   });
   exit.setAttribute('aria-label',exit.textContent)
  }
  select([30,60].includes(duration)?duration:data.minutes)
 }
 function select(minutes,restart=false){
  if(modal.open)modal.close();
  data.minutes=minutes;
  if(new URLSearchParams(location.search).has('minutes')){
   const url=new URL(location.href);url.searchParams.set('minutes',minutes);history.replaceState(null,'',url)
  }
  if(restart)delete data.paths[minutes];
  p=data.paths[minutes]??={step:0,index:0,errors:0,earned:0,phrases:[],run:window.PhrasePurse.stamp(),
   recall:data.review.slice(0,5),won:false};
  plan=DayKit.prepare(lesson(),minutes,p.recall);
  trip.scene='map';draw()
 }
 function save(){
  data.prefs=trip.prefs;
  try{localStorage.setItem(key(),JSON.stringify(data));$('saved').textContent='Прогресс сохранён в этом браузере'}
  catch{$('saved').textContent='Прогресс доступен до закрытия страницы'}
 }
 function review(pair){
  if(!pair)return;
  data.review=[pair,...data.review.filter(([tr])=>tr!==pair[0])];save()
 }
 function report(result){
  const event=DayKit.accept(plan,p,result);
  if(!event)return;
  if(result.status==='miss')review(result.review);
  if(event.coins)window.PhrasePurse.earn('lesson:'+result.runId,event.coins);
  save();wallet();return event
 }
 function creditTalk(id,receipt){
  if(id!==plan.dialogueId||p.step!==10||!talking)return;
  p.receipt=receipt;
  report({runId:DayKit.request(plan,p).runId,status:'done'})
 }
 function back(){
  talking=false;document.body.classList.remove('storyMode');
  trip={...newTrip(),prefs:trip.prefs,scene:p.step===11?'play':'map'};
  draw()
 }
 function start(){
  if(modal.open)modal.close();
  if(trip.prefs?.day!==sayDay())return voiceSettings(true);
  trip.scene='play';draw()
 }
 function help(){
  diary('Занятие в кофейне');
  elem(modal,'div','instructions','<p>У тебя одна цель — заказать кофе по-турецки. Время примерное, таймера нет. У каждого варианта своя точка продолжения. Завершённые раунды сохраняются.</p><p>За первые десять этапов получишь по монете. За весь диалог — до 12, каждая ошибка выбора уменьшает приз на 2, минимум 0. За последнюю проверку заказа — ещё 2. Ошибки не прерывают разговор.</p><p>Собери пять разных фраз, чтобы открыть призовую игру. За её первую победу получишь ещё 3 монеты. Чтение историй и повторы бесплатны.</p><p>Ошибки попадут в «Повторить». Ответь правильно без подсказки, чтобы убрать карточку. До пяти карточек попадут и в следующий новый маршрут.</p>');
  btn(modal,'noteLink','Все главы диалогов',()=>location.assign('?story=1'))
 }
 function reviewRound(){
  diary('Повторить');
  if(!data.review.length){elem(modal,'p','desc','Всё повторено. Здесь появятся слова и фразы, в которых ты ошиблась.');return}
  const [tr,ru]=data.review[0];
  cap(modal,'Осталось · '+data.review.length);
  elem(modal,'h2','',ru);
  let clean=true;
  const choices=[tr,...shuffleChoices([...new Set([...data.review,...plan.words,...plan.lines].map(x=>x[0]))].filter(t=>t!==tr)).slice(0,3)];
  const box=elem(modal,'div','list');
  for(const answer of shuffleChoices(choices)){
   const b=btn(box,'stop',answer,()=>{
    if(answer!==tr){b.disabled=true;b.classList.add('incorrect');clean=false;return}
    if(clean)data.review.shift();else data.review.push(data.review.shift());
    save();draw();reviewRound()
   })
  }
 }
 function itinerary(){
  diary('Путь по Стамбулу');
  elem(modal,'p','hint','В пилоте можно пройти первый день. Дальше — план следующих ситуаций.');
  const list=elem(modal,'div','list');
  dayLessons.forEach((d,i)=>{
   if(i%4===0)cap(list,['В кофейне и дома','Покупки','У пристани'][i/4]);
   const b=btn(list,'stop '+(i?'later':'active'),'<b>'+(i+1)+'</b><span>'+d.title+'<small>'+d.place+'</small></span>',()=>{
    diary(d.title);elem(modal,'p','desc',d.intro);
    elem(modal,'p','task',d.words.split(';').map(x=>x.split('|')[0]).join(' · '));
    if(i)elem(modal,'p','hint','В плане · день '+(i+1));
    else primary(modal,'К карте дня',()=>{modal.close();go('map')});
    btn(modal,'noteLink','Все дни',itinerary)
   });
   b.title=d.intro
  })
 }
 function info(i){
  const step=plan.steps[i];
  diary('Шаг '+(i+1)+' · '+step.title);
  cap(modal,step.minutes+' мин · '+(i<p.step?'Пройдено':i===p.step?'Сейчас':'Впереди'));
  elem(modal,'p','hint',[
   'Открой каждое слово, посмотри перевод и послушай пример.','Соедини турецкие плитки с русскими.','Вспомни слова по переводу. Сначала повторим прошлые ошибки.',
   'Восстанови порядок слов в репликах.','Узнай смысл по звуку или прочитай.','Произнеси реплики Ольги или выбери их по смыслу.',
   'Подбери окончание к основе.','Выбери форму слова по значению.','Восстанови турецкое слово из букв.',
   'Вспомни турецкие реплики перед разговором.','Кузей и Ольга · все 10 реплик. Награда до 12 монет.','Вспомни, о чём договорились с бариста.'
  ][i]);
  if(i===p.step)primary(modal,'Начать шаг',start);
  else if(i>p.step)primary(modal,'К текущему шагу',start)
 }
 function map(){
  if(trip.scene==='play'){
   const cafe=elem(art,'div','dayCafe');
   cap(cafe,'Каракёй · Кофейня');
   elem(cafe,'h2','',p.step===12?'Заказ готов':p.step>=6?'Мой заказ':'Кофе с собой');
   elem(cafe,'p','desc','Большой кофе с молоком без сахара');
   const meter=elem(art,'div','dayMeter');
   points.forEach((_,i)=>{
    const b=btn(meter,i<p.step?'done':i===p.step?'now':'',i<p.step?'✓':String(i+1),()=>info(i));
    b.setAttribute('aria-label',plan.steps[i].title)
   })
  }else{
  const box=elem(art,'div','map dayMap');
  const path=pts=>'M'+pts.map(a=>a.join(',')).join(' L');
  elem(box,'div','track','<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="future" d="'+path(points)+'"/><path class="sailed" d="'+path(points.slice(0,p.step+1))+'"/></svg>');
  points.forEach(([x,y],i)=>{
   const b=btn(box,'pin '+(i<p.step?'past':i===p.step?'here':''),i<p.step?icon('check'):String(i+1),()=>info(i));
   b.style.left=x+'%';b.style.top=y+'%';
   b.title=(i+1)+' · '+plan.steps[i].title;b.setAttribute('aria-label',b.title)
  });
  elem(box,'div','where',icon('map')+'Каракёй · '+p.step+' из 12 шагов');
  }
  const bar=elem(art,'div','dayLinks');
  btn(bar,'noteLink',icon('book')+'Повторить · '+data.review.length,reviewRound);
  btn(bar,'noteLink',icon('star')+(p.phrases.length>=5?'Золотая чашка':'Приз · '+p.phrases.length+'/5 фраз'),bonus)
 }
 function overview(){
  cap(paper,'Стамбул · День 1 из 12');
  elem(paper,'h2','',p.step===12?'Кофе с собой готов!':'Сегодня в кофейне');
  const modes=elem(paper,'div','modes');
  for(const min of [30,60])btn(modes,'chip',min+' минут',()=>select(min)).setAttribute('aria-pressed',data.minutes===min);
  if(p.step===12){
   elem(paper,'p','desc','Ты заказала большой кофе с молоком без сахара и попросила его с собой.');
   elem(paper,'p','task','За маршрут · '+(p.earned+p.receipt.amount)+' из 24 монет<br>За диалог · '+p.receipt.amount+' из 12 · ошибок '+p.receipt.errors+'<br>На повторение · '+data.review.length);
   if(plan.cultureId)primary(paper,'История · '+heritage[plan.cultureId].title,()=>cultureStory(plan.cultureId,plan.level));
   btn(paper,'noteLink','Сыграть в «Золотую чашку»',bonus);
   btn(paper,'noteLink','Пройти заново',()=>select(plan.minutes,true));return
  }
  elem(paper,'p','desc',lesson().intro);
  elem(paper,'div','dayMeta',plan.words.length+' слов · '+plan.lines.length+' фраз · 10 реплик в диалоге');
  for(const [a,b,title] of groups){
   const row=btn(paper,'dayGroup '+(p.step>=b?'done':p.step>=a?'now':''),'',()=>info(p.step>=a&&p.step<b?p.step:a));
   elem(row,'b','',p.step>=b?'✓':(a+1)+'–'+b);
   elem(row,'span','',title);
   elem(row,'small','',plan.steps.slice(a,b).reduce((n,x)=>n+x.minutes,0)+' мин')
  }
  primary(paper,p.step||p.index?'Продолжить · шаг '+(p.step+1):'Начать занятие',start);
  elem(paper,'small','hint','Без таймера · до 24 монет за маршрут')
 }
 function bonus(){
  diary('Золотая чашка');
  if(p.phrases.length<5){elem(modal,'p','desc','Собери ещё '+(5-p.phrases.length)+' из пяти разных фраз на шаге 4. Игра откроется бесплатно.');return}
  elem(modal,'p','hint','Найди пять пар по памяти. Открывай слово и его перевод.'+(p.won?' Приз уже получен.':' Награда за первую победу · 3 монеты.'));
  const grid=elem(modal,'div','dayTiles memory');
  let prev,lock=false,n=0;
  const run=p.run;
  for(const [id,label] of shuffleChoices(plan.words.slice(0,5).flatMap(([tr,ru])=>[[tr,tr],[tr,ru]]))){
   const b=btn(grid,'tile','✦',()=>{
    if(lock||b.disabled||prev?.b===b||p.run!==run)return;
    b.innerHTML=label;b.classList.add('picked');
    if(!prev){prev={b,id};return}
    if(id===prev.id){
     b.disabled=prev.b.disabled=true;prev=null;
     if(++n===5){
      const fresh=!p.won;
      if(fresh){window.PhrasePurse.earn('cup:'+run,3);p.won=true;wallet();save()}
      elem(modal,'p','task',fresh?'Все пары собраны! +3 монеты':'Все пары собраны!');
      if(plan.cultureId)primary(modal,'Открыть историю о кофе',()=>cultureStory(plan.cultureId,plan.level))
     }
    }else{
     lock=true;setTimeout(()=>{for(const el of [prev.b,b]){el.innerHTML='✦';el.classList.remove('picked')}prev=null;lock=false},950)
    }
   })
  }
 }
 function play(){
  const q=DayKit.request(plan,p,{...trip.prefs,speak:speaking(trip)});
  const item=q.items[q.index],step=plan.steps[p.step];
  const [tr,ru]=item;
  const pair=q.game==='decision'?[item[1],'С собой, пожалуйста.']:['suffix','meaning'].includes(q.game)?[tr+ru,item[5]]:[tr,ru];
  let missed=false;
  cap(paper,'Шаг '+(p.step+1)+' из 12 · '+(q.index+1)+' / '+q.items.length);
  elem(paper,'h2','',!q.speak&&q.game==='speak'?'Выбери реплику':step.title);
  const content=elem(paper,'div','dayTask');
  const feedback=elem(paper,'div','hint');feedback.setAttribute('role','status');
  const prompt=msg=>elem(content,'p','task',msg);
  function miss(what=pair,hint='Попробуй ещё раз. Это задание попадёт в повторение.'){
   missed=true;report({status:'miss',runId:q.runId,review:what});
   feedback.textContent=hint
  }
  function done(msg){
   if(!report({status:'done',runId:q.runId}))return;
   if(q.game==='recall'&&q.index<p.recall.length&&!missed){
    data.review=data.review.filter(([word])=>word!==tr);save()
   }
   if(!msg&&p.index!==0&&!(q.game==='build'&&p.phrases.length===5))return draw();
   stop();discardRecording();paper.replaceChildren();art.replaceChildren();map();
   cap(paper,p.index?'Верно':'Шаг '+p.step+' пройден · +'+(p.step===12?2:1)+' '+(p.step===12?'монеты':'монета'));
   elem(paper,'h2','',p.step===12?'Заказ принят!':msg||step.title);
   if(q.game==='decision')elem(paper,'p','desc',item[4]);
   if(q.game!=='tiles')phrase(paper,pair,'result-'+q.runId);
   if(q.game==='build'&&p.phrases.length===5)
    btn(paper,'noteLink',icon('star')+'Открыта «Золотая чашка»',bonus);
   primary(paper,p.step===12?'Итоги дня':p.index?'Дальше':'Далее · '+plan.steps[p.step].title,draw)
  }
  function options(right,others,msg,hint){
   const group=elem(content,'div','list');
   for(const a of shuffleChoices([right,...shuffleChoices([...new Set(others)].filter(x=>x!==right)).slice(0,3)])){
    const b=btn(group,'stop',a||'Без окончания',()=>{
     if(a===right)return done(msg);
     b.disabled=true;b.classList.add('incorrect');miss(pair,hint)
    })
   }
   return group
  }
  function puzzle(units,separator){
   const out=elem(content,'div','dayAnswer','…');
   const area=elem(content,'div','dayLetters');
   let i=0;
   const shuffled=shuffleChoices([...units]);
   if(shuffled.join(separator)===tr)shuffled.push(shuffled.shift());
   for(const token of shuffled){
    const b=btn(area,'tile',token,()=>{
     if(token!==units[i]){miss();b.classList.add('incorrect');return}
     b.disabled=true;b.classList.remove('incorrect');i++;
     for(const other of area.children)other.classList.remove('incorrect');
     out.textContent=units.slice(0,i).join(separator);
     feedback.textContent='';
     if(i===units.length)done()
    })
   }
  }
  switch(q.game){
   case 'meet':{
    elem(content,'div','dayWord',tr);
    const a=btn(content,'quiet speaker',icon('audio')+'Слушать',()=>say(tr,a));
    const flip=primary(content,'Открыть перевод',()=>{
     flip.remove();prompt(ru);primary(content,'Запомнила',()=>done())
    });break
   }
   case 'tiles':{
    prompt('Нажми на турецкое слово, затем на его перевод.');
    const area=elem(content,'div','dayTiles');
    let selected,n=0;
    const right=shuffleChoices([...item]);
    for(let i=0;i<item.length;i++){
     const word=item[i],match=right[i];
     const a=btn(area,'tile',word[0],()=>{
      selected?.a.classList.remove('picked');selected={word,a};a.classList.add('picked')
     });
     const b=btn(area,'tile',match[1],()=>{
      if(!selected){feedback.textContent='Сначала выбери слово слева.';return}
      if(selected.word!==match)return miss(selected.word);
      selected.a.disabled=b.disabled=true;selected=null;
      feedback.textContent=match.join(' · ');
      if(++n===item.length)done()
     })
    }break
   }
   case 'recall':prompt(ru);options(tr,plan.words.map(x=>x[0]));break;
   case 'build':prompt(ru);puzzle(tr.split(' '),' ');break;
   case 'listen':{
    const sample=elem(content,'p','task',tr);
    if(q.listen){
     sample.hidden=true;
     const reveal=()=>{sample.hidden=false;choices.hidden=false};
     const a=btn(content,'quiet speaker',icon('audio')+'Слушать фразу',()=>{choices.hidden=false;say(tr,a,reveal)});
     btn(content,'noteLink','Показать текст',reveal)
    }
    const choices=options(ru,plan.lines.map(x=>x[1]));choices.hidden=!!sample.hidden;break
   }
   case 'speak':
    if(q.speak)spokenTask(content,item,'practice-'+q.runId,()=>done('Реплика принята'),false,'Ольга',false);
    else {prompt(ru);options(tr,plan.lines.map(x=>x[0]))}
    break;
   case 'suffix':
    prompt(item[5]);elem(content,'div','dayWord',tr+' …');
    options(ru,item.slice(2,4),item[4],item[4]);break;
   case 'meaning':
    prompt(item[5]);options(tr+ru,item.slice(2,4).map(s=>tr+s),item[4],item[4]);break;
   case 'spell':prompt(ru);puzzle([...tr],'');break;
   case 'order':prompt(ru);options(tr,plan.lines.map(x=>x[0]));break;
   case 'talk':
    prompt('Сделай заказ у Кузея. В разговоре 10 реплик. За ошибку снимается 2 из 12 монет. Дойти до конца можно с любым результатом.');
    primary(content,'Войти в кофейню',()=>{
     if(talking)return;
     save();talking=true;document.body.classList.remove('daily');program.init(plan.dialogueId)
    });break;
   case 'decision':prompt(tr);options(ru,item.slice(2,4),item[4],'Вспомни, что Ольга ответила на вопрос «Burada mı, paket mi?»');break
  }
 }
 function draw(){
  stop();discardRecording();nav.replaceChildren();paper.replaceChildren();art.replaceChildren();
  if(p.step===12)trip.scene='map';
  document.body.classList.add('daily');
  document.body.dataset.view=trip.scene;
  document.body.dataset.audio=trip.prefs?.listen===false?'off':'on';
  document.title='LingQuest · Занятие дня';
  $('guide').onclick=help;
  document.querySelector('header .caps').textContent='LingQuest  /  Турецкий · A1  /  '+plan.minutes+' мин';
  document.querySelector('h1').textContent=lesson().title;
  btn(nav,'pill',icon('map')+(trip.scene==='map'?'Дни':'Карта'),()=>trip.scene==='map'?itinerary():go('map'));
  btn(nav,'pill',icon('mic')+'Голос',()=>voiceSettings(false));
  btn(nav,'pill',icon('book')+'Турция',cultureShelf);
  elem(nav,'span','stars');wallet();map();
  if(trip.scene==='map')overview();else play();
  save();window.scrollTo(0,0)
 }
 return {init,draw,save,back,creditTalk,review,get duration(){return plan.minutes},get talking(){return talking}}
})();
