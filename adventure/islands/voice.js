'use strict';
// Recognition and Turkish spelling rules come from the main course's speech.js.

function unavailable(){
 if(!voiceOnline())return 'Без интернета запись отключена.';
 if(!saySupported())return 'Этот браузер не поддерживает распознавание речи. Для автоматической проверки попробуй Chrome или Safari с диктовкой.';
 return ''
}

function voiceSettings(start=false){
 diary(start?'Как будем играть?':'Звук и голос');
 const prefs=trip.prefs?.day===sayDay()?trip.prefs:null;
 const savedVoice=location.search==='?test=1'?null:sayChoiceToday();
 const selection={listen:prefs?.listen??null,speak:prefs?.speak??savedVoice};
 const msg=elem(modal,'p','hint');
 const choices=elem(modal,'div','preferences');
 const help=elem(modal,'p','hint');
 const begin=primary(modal,start?(typeof dailyMode!=='undefined'&&dailyMode?'Начать занятие':'Начать разговор'):'Сохранить',()=>{
  trip.prefs={...selection,day:sayDay()};
  if(voiceOnline()&&location.search!=='?test=1')setSayChoice(selection.speak);
  modal.close();
  if(start)trip.scene='play';
  draw()
 });
 function update(){
  msg.textContent='Выбери отдельно, что сейчас удобно. Изменить выбор можно в меню «Голос».';
  help.textContent=!voiceOnline()?'Без сети играем без записи.':selection.speak?(unavailable()?'Здесь доступно чтение с самопроверкой. '+unavailable():'Микрофон включается по кнопке. Речь распознаёт браузер. '+(typeof storyPreview!=='undefined'&&storyPreview?'В новых главах запись доступна для прослушивания до смены задания.':'В кабинете остаются только попытки, которые ты сама сохранишь.')):'';
  begin.disabled=selection.listen==null||selection.speak==null
 }
 function option(key,title,info,yes,no){
  const group=elem(choices,'fieldset','');
  elem(group,'legend','',icon(key==='listen'?'audio':'mic')+title);
  elem(group,'p','hint',info);
  const row=elem(group,'div','modes');
  for(const [value,label] of [[true,yes],[false,no]]){
   const b=btn(row,'chip',label,()=>{
    selection[key]=value;
    for(const item of row.children)item.setAttribute('aria-pressed',item===b);
    update()
   });
   b.setAttribute('aria-pressed',selection[key]===value)
  }
 }
 option('listen','Можешь слушать?','Некоторые реплики собеседников сначала прозвучат без текста.','Да, со звуком','Нет, читаю');
 if(!voiceOnline())selection.speak=selection.speak??false;
 else option('speak','Можешь говорить вслух?','После выбора ответа произнеси каждую свою реплику. Только тогда шаг засчитается.','Да, говорю','Нет, без голоса');
 update()
}
function remainingSentences(tr,text){
 const parts=tr.split(/(?<=[.!?])\s+/);
 for(let n=parts.length-1;n>0;n--){
  if(matchSpoken(parts.slice(0,n).join(' '),text,{threshold:1}).ok)return parts.slice(n).join(' ')
 }
 return tr
}
function spokenTask(parent,pair,id,done,practice=false,actor='Ольга',archive=true){
 const [tr]=pair;
 const box=elem(parent,'div','model');
 if(practice){
  const text=elem(box,'p','words');text.lang=activeCourse.id;text.textContent=tr;
  const sample=btn(box,'quiet speaker',icon('audio')+'Образец',()=>say(tr,sample))
 }else phrase(box,pair,id,null,actor);
 const note=elem(parent,'div','hint');
 const heard=elem(parent,'div','heard');heard.lang=activeCourse.id;
 const status=elem(parent,'div','verdict');status.setAttribute('role','status');
 let pending=tr,completed='',clip=null;
 const review=elem(parent,'div','attemptActions');
 const next=btn(parent,'primary','Дальше '+icon('arrow'),()=>done(true));

 const mic=btn(parent,'primary mic',icon('mic')+'Сказать вслух',()=>{
  if(recording){recording.finish();return}
  stop();
  discardRecording();
  if(canRecord())startRecorder(render,useRecorder()?null:pending);else attemptSpeech(pending,render)
 });
 const useRecorder=()=>canRecord()&&(preferRecorder||!!unavailable());
 const replay=btn(review,'quiet',icon('audio')+'Послушать себя',()=>{
  if(!clip)return;
  stop();discardRecording();reviewAudio=new Audio(URL.createObjectURL(clip));
  reviewAudio.play().catch(()=>{status.textContent='Не удалось воспроизвести запись.'})
 });
 const manual=btn(parent,'noteLink','Я произнесла · самопроверка',()=>done(false));
 const change=btn(parent,'noteLink','',()=>{
  stop();discardRecording();preferRecorder=!useRecorder();render('idle')
 });
 function render(state,m,audio){
  const busy=['starting','listening','checking','switching','opening','capturing','waiting'].includes(state);
  for(const b of document.querySelectorAll('.speaker'))b.disabled=busy;
  const reason=unavailable(),local=useRecorder(),recorded=state==='recorded';
  const matched=state==='match';
  clip=audio||(recorded?m:null);
  review.replaceChildren(replay);
  review.hidden=!clip;
  if(archive&&clip&&pending===tr)saveAttempt(review,id,clip);
  if(clip&&pending!==tr){
   btn(review,'quiet','Повторить целиком',()=>{
    stop();discardRecording();pending=tr;completed='';
    box.querySelector('.words').textContent=tr;render('idle')
   })
  }
  next.hidden=!matched;
  note.textContent=local?'Запись до 30 секунд. Нажми «Готово», когда закончишь.':reason||'После ответа можно послушать себя. '+(archive?'Сохраняй в кабинете только те попытки, которые хочешь сравнить.':'В этой версии попытка доступна до смены задания.');
  note.hidden=busy||!!clip||state==='failed';
  mic.hidden=!!reason&&!local;
  replay.hidden=!clip||trip.prefs?.listen===false;
  manual.hidden=!(recorded||state==='failed'||mic.hidden);
  change.hidden=busy||matched||!canRecord()||!!reason;
  change.textContent=local?'Вернуть автоматическую проверку':'Записать себя без проверки';
  mic.disabled=busy&&!['listening','capturing','waiting'].includes(state);
  mic.classList.toggle('listening',busy);
  const label={waiting:'Идёт запись · Готово',match:'Произнести ещё раз',starting:'Включаю микрофон…',checking:'Проверяю…',listening:'Слушаю · Готово',opening:'Включаю запись…',capturing:'Идёт запись · Готово',recorded:'Записать ещё раз',retry:'Повторить',failed:'Попробовать ещё раз',empty:'Повторить'};
  mic.innerHTML=icon('mic')+(label[state]||(local?'Записать ответ':'Сказать вслух'));
  heard.replaceChildren();
  if(m?.words?.length){
   const label=elem(heard,'small','','Распознано');label.lang='ru';
   for(const word of m.words){
    const t=elem(heard,'span',word.hit?'hit':'miss');t.textContent=word.w+' '
   }
  }
  status.textContent=({empty:'Не расслышала. Попробуй ещё раз.',failed:'Не удалось проверить речь — '+m+'. Можно повторить или проверить себя.',retry:'Фраза пока не совпала. Попробуй ещё раз.'}[state]||'');
  if(matched&&!clip){done(true);return}
  if(matched)status.textContent='✓ Реплика распознана верно';
  if(state==='offline')status.textContent='Нет сети. Запись остановлена.';
  if(state==='capturing')status.textContent='Запись для самопроверки. Автоматическая проверка отключена.';
  if(recorded)status.textContent=trip.prefs.listen?'Сравни запись с образцом и подтверди ответ.':'Запись завершена. Проверь себя и подтверди ответ.';
  status.classList.toggle('success',matched||recorded||state==='capturing');
  if(clip||['retry','failed','empty'].includes(state))mic.scrollIntoView({block:'nearest'});
  // A pause between sentences may finish recognition. Keep the completed part.
  if(state==='retry'&&m){
   const remaining=remainingSentences(pending,m.text);
   if(remaining!==pending){
    completed+=pending.slice(0,pending.length-remaining.length);pending=remaining;
    const words=box.querySelector('.words');words.replaceChildren();
    elem(words,'span','hit').textContent=completed;
    words.append(pending);
    status.textContent='Начало принято. Договори оставшуюся часть.';
    mic.innerHTML=icon('mic')+'Договорить';
   }
  }
 }
 render('idle')
}
function listeningTask(parent,l,i,done,onMiss=()=>{}){
 const [question,correct,...others]=checks[l+'-'+i];
 const [name,tr]=[talks[l].name,talks[l].turns[i][1]];
 elem(parent,'p','task',question);
 const listen=btn(parent,'primary',icon('audio')+'Слушать · '+name,()=>{
  say(tr,listen,()=>{message.textContent='Озвучка недоступна. Прочитай фразу и ответь.';reveal()});
  row.hidden=false
 });
 const text=elem(parent,'p','listenText',tr);text.lang=activeCourse.id;text.hidden=true;
 const hint=btn(parent,'noteLink','Показать текст',reveal);
 const row=elem(parent,'div','hearing');row.id='choices';row.hidden=true;
 const message=elem(parent,'div','feedback');message.setAttribute('role','status');
 function reveal(){text.hidden=false;row.hidden=false;hint.hidden=true}
 for(const answer of shuffleChoices([correct,...others])){
  const b=btn(row,'',answer,()=>{
   if(answer===correct){done();return}
   onMiss();b.disabled=true;b.classList.add('bad');message.textContent='Пока неверно. Попробуй ещё раз.'
  })
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('pagehide',()=>{stop();discardRecording()});

window.addEventListener('offline',()=>{
 stop();discardRecording();
 if(modal.open)modal.close();
 draw()
});
window.addEventListener('online',()=>{
 if(!modal.open)draw()
});
