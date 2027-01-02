"use strict";
// Общие правила с диалогами и проверки — ../../../tools/courses/VOICE.md
const app=document.getElementById('app');
const visit=typeof window!=='undefined'&&window.frameElement?.hasAttribute('data-expedition')&&window.parent.LingQuestVisit;
const games=[
 ['radio','Тайный перехват','Расшифруй сигнал'],
 ['gallery','Картинная галерея','Найди действие'],
 ['message','Восстанови сообщение','Собери фразу на слух'],
 ['mirror','Магическое зеркало','Повтори за голосом'],
 ['garden','Пробуждение','Читай в своём темпе'],
 ['safe','Голосовой сейф','Вспомни пропуск']
];
const art=[
 ['Kadın kahve içiyor.','Женщина пьёт кофе.'],
 ['Kadın mektup yazıyor.','Женщина пишет письмо.'],
 ['Kadın telefonla konuşuyor.','Женщина говорит по телефону.'],
 ['Kadın kitap okuyor.','Женщина читает книгу.'],
 ['Kadın anahtarı masaya koyuyor.','Женщина кладёт ключ на стол.'],
 ['Kadın fotoğraf çekiyor.','Женщина фотографирует.']
];
// Each interception has nearby meanings, so a single familiar noun isn't enough.
const near=[
 ['Завтра вечером я жду тебя.','Сегодня вечером я ищу тебя.'],
 ['Ключ на столе.','Ключ под стулом.'],
 ['Будь здесь в семь.','Будь там в восемь.'],
 ['Подожди меня у двери.','Не жди меня у окна.'],
 ['Я отправила тебе письмо.','Ты оставила мне письмо.'],
 ['Открой синюю коробку.','Не открывай зелёную коробку.']
];
const objectives=[
 'Выбери перевод. Собери пароль за шесть фраз. Три ошибки оборвут связь.',
 'Что делает Ольга? Найди сцену на слух, чтобы проявить её фотографию.',
 'Собери фразу на слух. После трёх ошибок письмо сгорит.',
 'Повтори фразу за голосом, чтобы рассеять туман в зеркале.',
 'Прочитай фразу вслух в своём темпе. Разбуди сад своим голосом.',
 'Вспомни скрытое слово и произнеси всю фразу, чтобы повернуть замок.'
];
const endings=[
 ['Пароль принят','YILDIZ по-турецки значит «звезда». Сигнал расшифрован.'],
 ['Tebrikler!','Ты открыла картину.'],
 ['Переписка восстановлена','Все шесть сообщений снова можно прочитать.'],
 ['Туман рассеялся','В зеркале открылся город над облаками.'],
 ['Сад проснулся','Водопад сияет, над лилиями снова порхают бабочки.'],
 ['Сейф открыт','Все двенадцать фраз произнесены.']
];
const $=id=>document.getElementById(id);
const shuffle=items=>{
 const out=items.slice();
 for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
 return out
};
let mode=-1,round=0,order=[],q,answerId,solved=false,heard=false,auto=false;
let frame=0,advanceTimer,playingModel=false,voiceSeq=0,voiceTimeout;
// Themed runs have their own save slots. The ordinary games and their voice
// archive keep the original IDs and the original sequence of chapters.
let pathTopic=null,reviewIds=[];
const stages=t=>[0,2,t.voice];
const stageHash=(t,i)=>'#'+t.id+'/'+games[i][0];
const stageKey=(t,i)=>'path.'+t.id+'.'+games[i][0];
const selectionKey=(i,ch)=>pathTopic?stageKey(pathTopic,i):chapterKey(i,ch);
const pathRows=t=>{
 const rows=window.PhraseTrail.rows(t.id);
 // First six for recognition, last four plus two familiar lines for assembly.
 const repeat=reviewIds.length===2?reviewIds:(t.id==='pier'?[2,3]:[4,5]);
 return [...rows,...repeat.map(j=>rows[j])]
};
function pathQuestion(t,i,j){
 const rows=pathRows(t),[tr,ru,...extra]=rows[j];
 if(i>=3)return [tr,ru];
 if(i===0){
  if(t.id==='letters')return [tr,ru,...near[j]];
  if(t.id==='pier')return [tr,ru,...extra];
  const others=[[2,4],[4,0],[4,0],[5,1],[2,3],[3,0]][j];
  return [tr,ru,...others.map(k=>rows[k][1])]
 }
 if(t.id!=='pier')return [tr,ru,...extra];
 const parts=s=>s.replace(/[.?!]$/,'').toLocaleLowerCase(activeCourse.locale).split(' ');
 const used=new Set(parts(tr));
 const pool=[...new Set(rows.slice(0,10).flatMap(row=>parts(row[0])))];
 return [tr,ru,...shuffle(pool.filter(w=>!used.has(w))).slice(0,3)]
}
const rounds=i=>i>=3?12:6;
const firstDeck=i=>i<3?[0,1,2,3,4,5]:[0,1,2,3,4,5,...Array.from({length:6},(_,n)=>6*(i-2)+n)];
const deck=i=>{
 if(visit)return Array.from({length:rounds(i)},(_,j)=>j);
 if(pathTopic)return Array.from({length:rounds(i)},(_,j)=>i===2?j+6:j);
 const first=firstDeck(i);
 return chapter===1&&(i===3||i===4)?spokenDeck.map((_,j)=>j).filter(j=>!first.includes(j)):first
};
let gardenStep=0,gardenStart=-Infinity;
function startGarden(n){
 gardenStep=n;gardenStart=performance.now();
}

const purse=window.PhrasePurse;
const coins=()=>'<span class="purse" aria-label="Золотые монеты"><i aria-hidden="true"></i>'+purse.balance()+'</span>';
let faults=0,runId='',misses=[];
function challenge(){return mode===0||mode===2}
function flagListening(){
 if(pathTopic)window.PhraseTrail.difficulty(pathTopic.id,answerId<10?answerId:reviewIds[answerId-10],runId+':'+round)
}
function startAttempt(){
 Living.select();round=0;order=visit?.story&&mode<3&&mode!==1?deck(mode):shuffle(deck(mode));
 // Freeze both review slots until the run ends, including across reloads.
 reviewIds=pathTopic?window.PhraseTrail.reviews(pathTopic.id,mode===2?6:10):[];
 if(pathTopic&&mode>=3){
  // Keep the two reviews well separated from their first occurrence.
  const rows=pathRows(pathTopic),recent=rows.slice(10);
  const originals=order.filter(j=>j<10);
  order=[...originals.filter(j=>recent.includes(rows[j])),...originals.filter(j=>!recent.includes(rows[j])),10,11]
 }
 auto=false;runId=purse.stamp();
 faults=0;misses=[];save()
}
function signal(){
 const scene=$('scene');
 scene.dataset.loss=String(faults);
 $('charge').innerHTML=(mode===0?'Связь':'Бумага')+' '+[0,1,2].map(i=>'<i class="'+(i>=3-faults?'out':'')+'"></i>').join('');
 $('charge').setAttribute('aria-label','Осталось попыток '+(3-faults)+' из 3');
}
function accident(){
 if(mode===0||mode===2)visit?.rateLine?.(q[0],false);
 flagListening();
 faults=Math.min(3,faults+1);save();signal();
 if(mode===0)stopAudio();
 if(faults===3){show(letterFire?.position,true);return}
 if(mode===2)letterFire?.move(faults);
 const tip=mode===0?(faults===1?'Лента заела. Буква не прошла.':'Ролики буксуют. Сигнал слабеет.'):(faults===1?'Край письма обгорел.':'Огонь подобрался к тексту.');
 notice(tip+(faults===1?' Осталось две попытки.':' Осталась одна попытка.'),true);
 if(mode===0)receiver.update(round,faults,'jam')
}
function paidHint(){
 const id=runId+'-'+round;
 const dock=document.createElement('div');dock.id='helpDock';
 $('task').after(dock);
 function reveal(){
  if(mode===0){dock.textContent=q[0];dock.lang=activeCourse.id}
  else{
   const nextPart=q[0].replace(/[.?!]$/,'').toLocaleLowerCase(activeCourse.locale).split(' ')[$('words').querySelectorAll(':disabled').length];
   const b=[...$('words').children].find(el=>!el.disabled&&el.textContent===nextPart);
   if(b)b.classList.add('good');
   dock.textContent='Подсказка использована'
  }
 }
 if(purse.used(id)){if(mode===0)reveal();else dock.textContent='Подсказка использована';return}
 const b=control(dock,(mode===0?'Показать текст':'Подсветить слово')+' · '+purse.price+' монет',()=>{
  if(!ready())return;
  if(!purse.spend(id)){notice('За прохождение любой игры начисляется 12 монет.',true);return}
  flagListening();$('balance').innerHTML=coins();reveal()
 });
 b.className='bare';b.disabled=purse.balance()<purse.price;
}
const memory={};
function save(){
 if(visit)return;
 const data={round,order,faults,runId,misses};
 if((mode===3||mode===4)&&Living.view)data.view=Living.view.code;
 if(pathTopic){
  data.cleared=round===rounds(mode)||!!state(mode)?.cleared;
  data.reviewIds=reviewIds
 }
 const id=selectionKey(mode,chapter);memory[id]=data;
 try{localStorage.setItem(activeCourse.key('til.voice.v1.'+id),JSON.stringify(data))}catch{}
}
function state(i,ch=0){
 if(visit)return null;
 i=selectionKey(i,ch);
 try{return JSON.parse(localStorage.getItem(activeCourse.key('til.voice.v1.'+i)))||memory[i]}catch{return memory[i]}
}
function stopAudio(){
 if(mode===5)silenceVault();
 receiver?.listen(false);
 voiceSeq++;clearTimeout(voiceTimeout);playingModel=false;
 window.speechSynthesis?.cancel();
 document.querySelectorAll('.lit').forEach(el=>el.classList.remove('lit'));
}
let closeExhibit,letterFire,receiver;
function clean(){
 clearTimeout(portalTimer);
 if(typeof closeMirror==='function')closeMirror();
 if(typeof modal!=='undefined'&&modal.open)modal.close();
 receiver?.destroy();receiver=null;
 closeExhibit?.();closeExhibit=null;
 letterFire?.stop();letterFire=null;
 clearTimeout(advanceTimer);cancelAnimationFrame(frame);stopAudio()
}
const study=[
 ['sea','Пароход','Выбери перевод','s1'],
 ['diamonds','Бриллианты','Собери фразу','diamond'],
 ['detective','Детектив','Раскрой кражу сапфира','detective'],
 ['maze','Лабиринт','Проложи путь из слов','labyrinth'],
 ['scraps','Записка','Соедини обрывки письма','s2']
];
const sections=['study','listen','speak'];
function pathPanel(t,n){
 const parts=stages(t);
 const cleared=i=>state(i)?.cleared||state(i)?.round===rounds(i);
 const entries=parts.map((i,k)=>{
  const saved=state(i),progress=saved?.round||0;
  const text=saved?.faults===3?'Повторить попытку':progress===rounds(i)?'Пройдено ✓':progress+' из '+rounds(i);
  return '<a class="route" href="'+stageHash(t,i)+'"><div class="art s'+i+'"></div><div class="label"><strong>'+games[i][1]+'</strong><small>'+['Узнай перевод','Собери на слух','Произнеси фразы'][k]+'</small><small class="count">'+text+'</small></div></a>'
 });
 const next=parts.find(i=>!cleared(i));
 const done=n>=10&&next===undefined;
 const hash=n<10?'../index.html#'+study[window.PhraseTrail.preferred(t)][0]:done?'#study':stageHash(t,next);
 const title=n<10?(n?'Продолжить изучение':'Начать изучение'):done?'Выбрать другую тему':'Дальше · '+games[next][1];
 const action='<a class="primary resumePath" href="'+hash+'">'+title+' ›</a>';
 const studyGames=t.modes.map(i=>{
  const [hash,title,desc,cls]=study[i];
  return '<a class="route" href="../index.html#'+hash+'"><div class="art '+cls+'"></div><div class="label"><strong>'+title+'</strong><small>'+desc+'</small></div></a>'
 }).join('');
 const walk=t.id==='pier'&&cleared(3)?'<a class="route" href="istanbul.html?tour=1&amp;from=pier"><div class="art panorama"></div><div class="label"><strong>Стамбул на закате</strong><small>Прогулка к башне</small></div></a>':'';
 return (done?'<p class="pathDone">Тема пройдена ✓</p>':'')+action+
 '<div class="eyebrow">01 · Изучение'+(t.modes.length>1?' · на выбор':'')+'</div><div class="group">'+studyGames+'</div>'+
 '<div class="eyebrow">02 · На слух</div><div class="group">'+entries[0]+entries[1]+'</div>'+
 '<div class="eyebrow">03 · Вслух</div><div class="group">'+entries[2]+walk+'</div>'
}
function studyPanel(){
 const trail=window.PhraseTrail;
 const topic=pathTopic;
 const open=trail.unlocked();
 const best=topic||trail.themes.slice().sort((a,b)=>trail.count(b)-trail.count(a))[0];
 const bonus=open?
  '<a href="../index.html#detective" class="route"><div class="art detective"></div><div class="label"><strong>Детектив</strong><small>Пропавший сапфир</small><small class="count">Призовая игра · по желанию</small></div></a>':
  '<div class="bonus-lock">'+trail.lock+'<div><b>Детектив · Пропавший сапфир</b><small>Пройди 5 разных фраз '+(topic?'в этой теме':'в одной теме')+'. '+trail.count(best)+' из 5</small></div></div>';
 if(!topic)return '<div class="eyebrow">Пройти тему целиком</div><div class="topics" aria-label="Пути по темам">'+trail.themes.map(t=>'<a href="#'+t.id+'">'+t.name+' ›</a>').join('')+'</div><div class="eyebrow">Отдельные игры</div><div class="group">'+trail.themes.flatMap(t=>t.modes.map(i=>{
  const [hash,title,desc,cls]=study[i];
  return '<a class="route" href="../index.html#'+hash+'"><div class="art '+cls+'"></div><div class="label"><strong>'+title+'</strong><small>'+desc+'</small><small class="count">'+t.name+' · '+trail.count(t)+' из 10</small></div></a>'
 })).join('')+'</div><div class="eyebrow">Призовая игра</div>'+bonus;
 const n=trail.count(topic);
 const dots=Array.from({length:10},(_,i)=>'<i class="'+(i<n?'passed':'')+'">'+(i<n?'✓':i+1)+'</i>'+(i===4?'<em>'+(open?'◆':trail.lock)+'</em>':'')).join('');
 return '<h2 class="theme-title">'+topic.name+'<small>'+n+' из 10</small></h2><div class="trail">'+dots+'</div>'+pathPanel(topic,n)+'<div class="eyebrow">После пятой фразы</div>'+bonus+'<p class="foot">Расследование можно отложить. Оно останется открытым, пока ты продолжаешь тему.</p>'
}
function menu(){
 const page=Math.max(0,sections.indexOf(location.hash.slice(1)));
 const sectionNames=['Изучение','На слух','Вслух'];
 const help=['Выбери игру, чтобы познакомиться с фразами.','Слушай турецкую речь и узнавай знакомые фразы.','Произноси фразы и сравнивай свой голос с образцом.'];
 const nav=sections.map((hash,i)=>'<a href="#'+hash+'" '+(page===i?'aria-current="page"':'')+'>'+sectionNames[i]+' <small>'+(i?3:4)+'</small></a>').join('');
 const header='<div class="hub"><div class="eyebrow">LingQuest · 10 игр и 1 приз</div><h1>Фразы '+coins()+'</h1><nav aria-label="Как тренироваться">'+nav+'</nav>';
 if(pathTopic){app.innerHTML='<div class="hub"><header><a class="back" href="#study">‹ Фразы</a>'+coins()+'</header>'+studyPanel()+'</div>';return}
 if(!page){app.innerHTML=header+studyPanel()+'</div>';return}
 const list=games.slice((page-1)*3,page*3);
 const rows=list.map(([hash,title,desc,artwork],j)=>{
  const i=(page-1)*3+j,n=state(i)?.round||0,failed=state(i)?.faults===3;
  return '<a class="route" href="'+(page?'':'../index.html')+'#'+hash+'"><div class="art '+(artwork||(i===1?'portraits':'s'+i))+'"></div><div class="label"><strong>'+title+'</strong><small>'+desc+'</small>'+(failed?'<small class="count">Повторить попытку</small>':n?'<small class="count">'+(n===rounds(i)?(i===1?'Открыть живую картину ›':'Пройдено ✓'):n+' из '+rounds(i))+'</small>':'')+'</div></a>'
 });
 const cards=page===1?rows[0]+rows[2]+'<div class="eyebrow">Отдельная история · по желанию</div>'+rows[1]:rows.join('');
 app.innerHTML=header+'<p class="intro">'+help[page]+'</p><div class="group">'+cards+'</div>'+(page===2?chapterLinks():'')+'<p class="foot">'+(page===2?'В каждой главе 12 фраз. Пройди «Магическое зеркало» или «Пробуждение», чтобы открыть следующую главу.':'В каждой игре по шесть фраз. В галерее своя подборка.')+'</p></div>';
 if(page===2)journalLink(app.querySelector('.hub'))
}
function previewRadio(){
 app.innerHTML='<div class="fire-demo"><header><a class="back" href="#listen">‹ На слух</a><span class="tag">Просмотр анимации</span></header><h2>Тайный перехват</h2><div id="scene" class="scene s0"><div class="art s0"></div><canvas></canvas><div class="code"></div></div><div class="stats"><div class="steps" id="steps"></div><span id="count"></span></div><div class="row" id="actions"></div><p class="prompt" role="status" id="status"></p><a class="primary" href="#radio">К заданию</a></div>';
 let count=0,loss=0;
 receiver=telegraph($('scene'),0,0);
 function reset(){count=loss=0;draw('')}
 function draw(action){
  clearTimeout(advanceTimer);receiver.update(count,loss,action);
  const finished=count===6||loss===3;
  $('count').textContent=count+' из 6';
  $('steps').innerHTML=Array.from({length:6},(_,i)=>'<i class="'+(i<count?'on':'')+'"></i>').join('');
  $('status').textContent=loss===3?'Ленту зажевало. Передача сорвана.':count===6?'Пароль YILDIZ принят. Сообщение доставлено.':
   action==='print'?'Буква напечатана. Уровень связи '+(3-loss)+' из 3.':
   action==='jam'?'Буква не прошла. Уровень связи '+(3-loss)+' из 3.':'Попробуй оба ответа. Шесть букв составят пароль, три ошибки сломают аппарат. На игру и монеты просмотр не влияет.';
  yes.disabled=no.disabled=!!action||finished;
  if(action&&!finished)advanceTimer=setTimeout(()=>{yes.disabled=no.disabled=false},action==='print'?1500:960)
 }
 const yes=control($('actions'),'Верно',()=>{count++;draw('print')});yes.className='good';
 const no=control($('actions'),'Ошибка',()=>{loss++;draw('jam')});no.className='miss';
 control($('actions'),'Заново',reset);reset()
}
function previewPaper(){
 app.innerHTML='<div class="fire-demo"><header><a class="back" href="#listen">‹ На слух</a><span class="tag">Просмотр анимации</span></header><h2>Тайная переписка</h2><div id="scene" class="scene s2"><div class="art s2"></div><div class="shade"></div></div><div class="row" id="stages"></div><p class="prompt">Посмотри, как меняется письмо после каждой ошибки. Прогресс и монеты сохранятся.</p><a class="primary" href="#message">К заданию</a></div>';
 letterFire=paperFire($('scene'));
 const stage=n=>{
  clearTimeout(advanceTimer);
  [...$('stages').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
  if(!n){letterFire.move(0);advanceTimer=setTimeout(()=>stage(1),650);return}
  if(letterFire.position>n-1)letterFire.move(0);
  letterFire.move(n);
  if(n<3)advanceTimer=setTimeout(()=>stage(n+1),n===1?2950:3250)
 };
 ['Сначала','1 ошибка','2 ошибки','3 ошибки'].forEach((text,i)=>control($('stages'),text,()=>stage(i)));
 stage(0)
}
function route(){
 clean();auto=false;window.scrollTo(0,0);
 const [hash,game]=location.hash.slice(1).split('/');
 pathTopic=window.PhraseTrail.themes.find(t=>t.id===hash)||null;
 mode=games.findIndex(g=>g[0]===(pathTopic?game:hash));
 if(pathTopic&&!stages(pathTopic).includes(mode))mode=-1;
 chapter=0;
 if(hash==='mirror-demo'||hash==='garden-demo'){Living.demo(hash==='mirror-demo');return}
 if(chapterTarget.includes(location.hash)){
  mode=chapterTarget.indexOf(location.hash)+3;
  if(unlockedChapter(mode))chapter=1;
  else{location.hash=games[mode][0];return}
 }
 if(['#autumn-demo','#safe-demo','#moon-demo'].includes(location.hash)){Living.select();previewGarden();return}
 if(location.hash==='#radio-demo'){previewRadio();return}
 if(location.hash==='#paper-demo'){previewPaper();return}
 if(mode===-1){menu();return}
 if(mode===1&&visit?.material?.lines?.length>=3)return galleryPage(visit);
 const old=state(mode,chapter);
 reviewIds=[];
 if(pathTopic){
  const limit=mode===2?6:10;
  const valid=Array.isArray(old?.reviewIds)&&old.reviewIds.length===2&&new Set(old.reviewIds).size===2&&old.reviewIds.every(i=>Number.isInteger(i)&&i>=0&&i<limit);
  if(valid)reviewIds=old.reviewIds;
  else if(old)reviewIds=pathTopic.id==='pier'?[2,3]:[4,5]
 }
 if(mode===1&&old?.round===6&&!old.runId){old.runId=purse.stamp();purse.earn(old.runId)}
 // Expand a previous six-step run in place. Its original award stays claimed.
 const ids=deck(mode);
 if(!pathTopic&&mode>=3&&Array.isArray(old?.order)&&old.order.length===6&&old.round>=0&&old.round<=6)
  old.order.push(...shuffle(ids.slice(6)));
 if(Array.isArray(old?.order)&&old.order.length===ids.length&&new Set(old.order).size===ids.length&&old.order.every(i=>ids.includes(i))&&Number.isInteger(old.round)&&old.round>=0&&old.round<=ids.length){round=old.round;order=old.order;faults=old.faults||0;runId=old.runId||purse.stamp();misses=old.misses||[];Living.select(old.view);save()}
 else startAttempt()
 show()
}
function notice(text,error=false){
 $('feedback').textContent=text;$('feedback').className=error?'error':''
}
function control(parent,label,action){
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>action(b);parent.append(b);return b
}
function picture(i){
 return '--cx:'+([.5,50,99.5][i%3])+'%;--cy:'+(i<3?1:99)+'%'
}
const vaultDoor='<div class="inside"></div><div class="door art s5"><div class="dial art s5"></div></div>';
function show(burnStart,broken=false){
 clean();window.scrollTo(0,0);
 solved=false;heard=false;
 const failed=challenge()&&faults===3,end=round===rounds(mode)||failed;
 const image=mode===5?vaultDoor:'<div class="art s'+mode+'"></div>';
 app.innerHTML='<header><a href="#'+(mode<3?'listen':'speak')+'" class="back">‹ Фразы</a><span id="balance">'+coins()+'</span><button class="bare" id="reset">Сначала</button></header><h2>'+games[mode][1]+'</h2>'+
 (mode===1?'<div class="collection" id="album"></div>':'<div id="scene" class="scene s'+mode+'">'+image+'<div class="shade"></div><canvas width="1000" height="500"></canvas>'+(challenge()?'<div id="charge"></div>':'')+(mode===0?'<div class="code" id="code"></div>':'')+'</div>')+
 '<div class="stats"><div class="steps" id="steps"></div><span id="count"></span></div>'+
 (end?'<div id="end"><div class="result">'+endings[mode][0]+'</div><p>'+endings[mode][1]+'</p><button class="primary" id="finish">К другим играм</button><button class="bare" id="retry">Сыграть ещё раз</button></div>':
 '<p class="prompt">'+objectives[mode]+'</p><div id="spoken"></div><div class="row"><button class="primary" id="play">▶ Послушать</button><button id="slow">Медленно</button></div><div id="task"></div><p role="status" aria-live="polite" id="feedback"></p><button class="primary" id="next" hidden></button>');
 $('reset').onclick=()=>{startAttempt();show()};
 if(visit){
  const back=app.querySelector('header .back');back.textContent=visit.free?'‹ К теме':'‹ К прогулке';
  back.onclick=e=>{e.preventDefault();visit.leave()};
  $('balance').textContent=mode===1&&!visit.free?'Призовая игра':visit.story&&mode<3?'Отправитель · '+visit.sender:visit.material.title
 }
 if(pathTopic){
  const link=app.querySelector('header .back');
  link.href='#'+pathTopic.id;link.textContent='‹ '+pathTopic.name;
 }
 if(mode===3){
  preparePassage($('scene'));
  if(pathTopic){
   const portal=$('scene').querySelector('.portal');
   portal.classList.add('panorama');portal.setAttribute('aria-label','Прогулка к Галатской башне')
  }
 }
 if(mode===4)$('scene').classList.toggle('autumn',chapter===1);
 if(mode===3||mode===4)Living.mount($('scene'),end);
 if(chapter)document.querySelector('h2').firstChild.textContent=passageName[mode-3];
 if(mode===3&&!end)document.querySelector('.prompt').textContent='Повтори 12 фраз, чтобы пройти сквозь зеркало.';
 if(mode===4&&!end)document.querySelector('.prompt').textContent=round?'Прочитай фразу вслух.':'Разбуди пейзаж своим голосом.';
 if(end&&(mode===3||mode===4)){
  document.querySelector('#end .result').textContent=mode===3?'Hoş geldin!':'Harika!';
  document.querySelector('#end p').textContent=(mode===3?'Добро пожаловать! ':'Отлично! ')+Living.view.ru+' · 12 из 12';
 }
 progress(round);
 if(!visit&&mode>=3&&end)journalLink(document.querySelector('h2'));
 if(mode===0){
  receiver=telegraph($('scene'),round,faults);
  if(broken)receiver.update(round,faults,'jam')
 }else animate();
 if(challenge())signal();
 if(mode===2){
  letterFire=paperFire($('scene'),burnStart??faults);
  letterFire.move(faults,burnStart===undefined)
 }
 if(end){
  if(failed){
   document.querySelector('.result').textContent=mode===0?'Связь потеряна':'Письмо сгорело';
   document.querySelector('#end p').textContent=(mode===0?'Аппарат зажевал ленту. Пароль не дошёл до связного.':'Огонь уничтожил послание.')+' Три ошибки. Начни заново, твои монеты сохранены.';
   $('finish').textContent='Попробовать заново';$('finish').onclick=$('reset').onclick;
   if(visit){$('retry').textContent=visit.free?'К теме':'К прогулке';$('retry').onclick=visit.leave;return}
   $('retry').textContent=pathTopic?'К теме':'К другим играм';$('retry').onclick=()=>location.hash=pathTopic?.id||'listen';return
  }
  if(visit){
   visit.win();$('finish').textContent=(mode===3||mode===4)?'Посмотреть награду':visit.free?'К теме':mode===1?'К прогулке':'Дальше по улице →';$('finish').onclick=visit.leave;$('retry').hidden=true;return
  }
  if(purse.hasClaim(runId)){
   const award=document.createElement('div');award.className='prize';
   award.textContent=(challenge()?'★'.repeat(3-faults)+' · ':'')+'Награда +12 монет';
   $('end').prepend(award)
  }
 }
 if(end&&pathTopic){
  const t=pathTopic;
  $('retry').onclick=$('reset').onclick;
  $('finish').textContent=mode===0?'Собрать на слух ›':mode===2?'Вслух · '+games[t.voice][1]+' ›':'К теме ›';
  $('finish').onclick=()=>location.hash=mode===0?stageHash(t,2):mode===2?stageHash(t,t.voice):t.id;
  if(mode===3){
   document.querySelector('#end .result').textContent='Путь к башне открыт';
   document.querySelector('#end p').textContent='Тебя ждёт прогулка по вечернему Стамбулу.';
   $('finish').textContent='К Галатской башне ›';$('finish').onclick=enterGalata;
   readyPassage($('scene'),enterGalata)
  }
  return
 }
 if(end){$('finish').onclick=()=>location.hash=mode<3?'listen':'speak';$('retry').onclick=$('reset').onclick;chapterEnd();return}
 answerId=order[round];q=visit&&mode!==1?visit.question(answerId,mode===2):pathTopic?pathQuestion(pathTopic,mode,answerId):(mode===1?art:mode>=3?spokenDeck:letters)[answerId];
 if(pathTopic&&answerId>=10)document.querySelector('.prompt').textContent=mode===2?'Повторение · Собери знакомую фразу на слух.':'Повторение · Произнеси знакомую фразу целиком.';
 if(visit?.prefs?.listen===false){
  $('play').parentElement.style.display='none';
  document.querySelector('.prompt').textContent='Прочитай фразу вслух, опираясь на текст.';
 }
 $('play').onclick=()=>play(.86);$('slow').onclick=()=>play(.58);
 $('next').onclick=next;
 if(mode<2)options();
 else if(mode===2)pieces();
 else speech();
 if(challenge()){
  if(!visit)paidHint();
  else control($('task').parentElement,'Показать фразу',b=>{
   heard=true;b.textContent=q[0];b.disabled=true
  }).className='bare';
  if(mode===0)for(const b of $('task').children)if(misses.includes(b.textContent)){b.disabled=true;b.classList.add('bad')}
 }
 if(auto&&mode<3)play(.86)
}
function progress(n){
 $('steps').innerHTML=Array.from({length:rounds(mode)},(_,i)=>'<i class="'+(n>i?'on':'')+'"></i>').join('');
 $('count').textContent=n+' из '+rounds(mode);
 if(mode===0)$('code').textContent='YILDIZ'.slice(0,n)+'·'.repeat(6-n);
 if(mode===1){
  if(n===6&&$('end'))closeExhibit=Museum.show($('album'),0);
  else{
   $('album').className='developing';
   $('album').style.background='center / contain no-repeat url('+Museum.src(0)+') #05171a';
   $('album').innerHTML=order.map((id,i)=>'<i class="'+(i<n?'exposed':'')+'"></i>').join('');
  }
 }
 if(mode===3)document.querySelector('.shade').style.opacity=String(1-n/rounds(mode));
 if(mode===4){
  if(solved)startGarden(n);
  if(gardenStep!==n){gardenStep=n;gardenStart=-Infinity}
  $('scene').style.setProperty('--color',String(.43+.52*Math.min(1,n/3)+n*.012));
  $('scene').style.setProperty('--light',String(.58+.38*Math.min(1,n/3)+.005*n));
  $('scene').style.setProperty('--sleep',.49*(1-n/12));
  $('scene').setAttribute('aria-label',gardenTitle(n))
 }
 if(mode===5){
  document.querySelector('.dial').style.transform='rotate('+(n*65)+'deg)';
  if(n===rounds(mode))openVault(solved)
 }
}
function play(rate){
 if(visit?.prefs?.listen===false)return;
 if(mirrorBusy)return;
 if(mode>=3)discardRecording();
 stopAudio();const seq=voiceSeq;
 if(solved)clearTimeout(advanceTimer);
 const fail=()=>{if(seq!==voiceSeq)return;stopAudio();notice('Не удалось включить турецкую озвучку. Проверь голос Türkçe в настройках устройства и повтори.',true)};
 try{
  const synth=window.speechSynthesis,u=new SpeechSynthesisUtterance(q[0]);
  const voices=synth.getVoices(),tr=voices.filter(activeCourse.matchesVoice);
  if(voices.length&&!tr.length)return fail();
  u.lang=activeCourse.locale;u.rate=rate;
  if(tr.length)u.voice=tr.find(v=>v.localService)||tr[0];
  u.onstart=()=>{
   if(seq!==voiceSeq)return;
   playingModel=true;heard=true;receiver?.listen(true);
   $('play').textContent='↻ Повторить';
   if(!solved&&$('feedback').className==='error')notice('');
   if(mode<3)auto=true;

  };
  u.onboundary=e=>{
   if(seq!==voiceSeq||mode!==4)return;
   document.querySelectorAll('.model span').forEach(b=>b.classList.toggle('lit',+b.dataset.offset===e.charIndex))
  };
  u.onend=()=>{
   if(seq!==voiceSeq)return;
   clearTimeout(voiceTimeout);playingModel=false;receiver?.listen(false);
   if(!heard)return fail();
   document.querySelectorAll('.lit').forEach(b=>b.classList.remove('lit'))
  };
  u.onerror=fail;voiceTimeout=setTimeout(fail,16000);synth.speak(u)
 }catch{fail()}
}
function ready(){
 if(solved)return false;
 if(!heard){notice('Сначала послушай фразу.',true);return false}
 return true
}
function options(){
 const pics=mode===1,task=$('task');
 task.className='answers'+(pics?' pictures':'');
 const opts=pics?shuffle([0,1,2,3,4,5]):shuffle([q[1],...(pathTopic||visit?q.slice(2):near[answerId])]);
 opts.forEach((value,index)=>{
  const b=control(task,pics?'':value,btn=>{
   if(!ready())return;
   const ok=pics?value===answerId:value===q[1];
   btn.classList.add(ok?'good':'bad');btn.disabled=true;
   if(ok)complete();
   else if(mode===0){misses.push(value);accident()}
   else notice('Попробуй ещё раз. Можно послушать медленнее.',true)
  });
  if(pics){b.style.cssText=picture(value);b.setAttribute('aria-label','Картина '+(index+1))}
 })
}
function pieces(){
 $('task').innerHTML='<div class="sentence" id="phrase"></div><div class="words" id="words"></div>';
 const parts=q[0].replace(/[.?!]$/,'').toLocaleLowerCase(activeCourse.locale).split(' ');
 let taken=0;
 function line(){$('phrase').textContent=parts.slice(0,taken).join(' ');for(let i=taken;i<parts.length;i++)$('phrase').append(document.createElement('i'))}
 line();
 shuffle([...parts,...q.slice(2)]).forEach((w,i)=>{
  const b=control($('words'),w,btn=>{
   if(!ready())return;
   if(w!==parts[taken]){
    if(btn.classList.contains('bad'))return;
    accident();
    btn.classList.add('bad');setTimeout(()=>btn.classList.remove('bad'),650);return
   }
   taken++;btn.disabled=true;line();notice('');
   if(taken===parts.length)complete()
  });b.style.setProperty('--tilt',((i%3-1)*3)+'deg')
 })
}
function complete(keepReview=false){
 if(solved)return;
 if(pathTopic&&mode>=3&&answerId>=10)window.PhraseTrail.reviewed(pathTopic.id,reviewIds[answerId-10]);
 if(mode===0||mode===2)visit?.rateLine?.(q[0],true);
 solved=true;stopAudio();round++;misses=[];
 if(mode===0)receiver.update(round,faults,'print');
 if(!visit&&!pathTopic&&round===12&&(mode===3||mode===4)&&(!chapter||mode===3))unlockChapter(chapter?4:mode);
 if(!visit&&round===rounds(mode)){purse.earn(runId);$('balance').innerHTML=coins()}
 $('helpDock')?.remove();save();progress(round);
 if(mode===3)Living.crack(false);
 const arrival=(mode===3||mode===4)&&round===rounds(mode);
 if(arrival){
  Living.finish();
  if(mode===3)Living.arrive($('scene'));
  if(visit){visit.win();$('reset').hidden=true}
 }
 if(mode>=3)$('spoken').querySelector('button')?.remove();
 if(mode<3||keepReview!==true)app.querySelectorAll('#task button').forEach(b=>b.disabled=true);
 if(mode===5)document.querySelector('.model').textContent=q[0];
 if(mode<3){
  $('spoken').innerHTML='<div class="model" lang="tr"></div><p class="trans"></p>';
  document.querySelector('.model').textContent=q[0];document.querySelector('.trans').textContent=q[1];
  if(mode!==1)$('task').hidden=true
 }else if(keepReview!==true)$('task').hidden=true;
 notice(['Сигнал принят','Снимок проявляется','Сообщение собрано','Зеркало прояснилось',mode===4?gardenTitle(round):'','Замок повернулся'][mode]);
 if(mode>=3){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)animate();
  $('scene').scrollIntoView({block:'nearest',behavior:'instant'})
 }
 $('next').hidden=false;$('next').textContent=round===rounds(mode)?'Посмотреть итог':'Следующая фраза ›';
 if(arrival){
  document.querySelector('.prompt').hidden=true;
  notice(mode===3?'Hoş geldin! Добро пожаловать!':gardenTitle(round));
  if(visit){$('next').textContent='Посмотреть награду →';$('next').onclick=visit.leave}
  else if(mode===3&&pathTopic){$('next').textContent='К Галатской башне →';$('next').onclick=enterGalata}
  return
 }
 if(mode>=3&&keepReview===true){
  notice(mode===4?gardenTitle(round):mode===5&&round===12?rewards[vaultPrize]:'');
  return
 }
 if(mode===1&&round===6)advanceTimer=setTimeout(next,1550);
 else if(round!==rounds(mode)||mode!==5)advanceTimer=setTimeout(next,mode===4?3800:round===rounds(mode)?2900:mode<3?3100:2200);
 else advanceTimer=setTimeout(next,10000)
}
function enterGalata(){enterPassage(()=>location.href='istanbul.html?tour=1&from=pier')}
function next(){if(solved)show()}
function speech(){
 $('spoken').innerHTML='<div class="model" lang="tr"></div><p class="trans"></p>';
 const model=document.querySelector('.model');
 let offset=0;
 const parts=q[0].split(' ');
 parts.forEach((w,i)=>{
  const word=document.createElement('span');word.dataset.offset=offset;offset+=w.length+1;
  word.textContent=mode===5&&visit?.prefs?.listen!==false&&i===parts.length-1?'_____':w;
  model.append(word,' ')
 });
 document.querySelector('.trans').textContent=q[1];
 if(mode===5&&visit?.prefs?.listen!==false)control($('spoken'),'Показать фразу',b=>{model.textContent=q[0];b.remove()}).className='bare';
 $('task').className='controls';
 mirrorTask()
}
function animate(){
 const canvas=app.querySelector('canvas');if(!canvas)return;
 const ctx=canvas.getContext('2d'),motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const sparks=Array.from({length:140},()=>[Math.random()*1000,Math.random()*500,Math.random()*6,Math.random()*2+1]);
 let last=-100;
 function draw(ms){
  if(motion)frame=requestAnimationFrame(draw);
  if(ms-last<33)return;last=ms;
  const t=ms/1000;
  ctx.clearRect(0,0,1000,500);
  ctx.save();ctx.globalCompositeOperation='lighter';
  ctx.shadowColor='#ffd783';ctx.shadowBlur=10;
  const glow=(x,y,r,a)=>{
   ctx.fillStyle='rgba(255,219,131,'+a+')';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
  };
  for(const [x,y,seed,r] of sparks.slice(0,mode===4||mode===5&&round===12?0:22+round*9)){
   const wave=Math.sin(t*1.6+seed);
   glow(x+Math.sin(t*.7+seed)*18,(y+500-t*r*4%500)%500,r*(.95+.25*wave),.5+.4*wave)
  }
  if(mode===4)drawGarden(ctx,round,motion?ms/1000:0,motion?(ms-gardenStart)/1000:10);
  if(mode===3&&round<rounds(mode)){
   ctx.save();if(chapter)ctx.translate(270,12);ctx.beginPath();ctx.ellipse(500,219,104,152,0,0,7);ctx.clip();
   for(let i=0;i<8;i++){
    const x=500+80*Math.cos(t*.63+i),y=212+110*Math.sin(t*.44+i*2);
    const fog=ctx.createRadialGradient(x,y,0,x,y,82);
    fog.addColorStop(0,'rgba(190,214,228,'+(.35*(1-round/rounds(mode)))+')');fog.addColorStop(1,'transparent');
    ctx.fillStyle=fog;ctx.fillRect(x-82,y-82,164,164)
   }
   ctx.restore()
  }
  if(mode===5&&round===12){
   drawTreasure(ctx,motion?(ms-vaultStart)/1000:9,vaultPrize)
  }else if(mode===5){
   vaultLights(ctx,round)
  }
  if(playingModel||mirrorBusy){
   const v=.8;
   for(let i=-24;i<=24;i++){
    const h=4+Math.abs(Math.sin(i*.57+t*9)*Math.cos(i*.16-t*3))*v*(1-Math.abs(i)/27)*46;
    ctx.fillStyle='#fff2bd';ctx.fillRect(498+i*9,mode===0?306-h:407-h,4,2*h)
   }
  }
  ctx.restore()
 }
 draw(performance.now())
}
window.addEventListener('hashchange',route);
window.addEventListener('pagehide',clean);
window.addEventListener('pageshow',e=>{if(e.persisted)route()});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)return;
 if(mode>=3){cancelMic();discardRecording();stopLibrary()}

 stopAudio();clearTimeout(advanceTimer)
});
window.speechSynthesis?.getVoices();
route();
