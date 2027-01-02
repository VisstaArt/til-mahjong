'use strict';
// Same microphone session and journal as dialogues. Repeating a visible model
// requires the actual words in order (bekle and bekleme are not interchangeable).
function mirrorMatch(reference,transcripts){
 const target=spokenWords(reference);
 let best=null;
 for(const text of transcripts){
  const heard=spokenWords(text);
  if(!heard.length)continue;
  const a=target.length,b=heard.length;
  // Align both lines so a single omission doesn't mark the entire suffix red.
  const len=Array.from({length:a+1},()=>new Uint16Array(b+1));
  for(let i=1;i<=a;i++)for(let j=1;j<=b;j++){
   len[i][j]=target[i-1]===heard[j-1]?len[i-1][j-1]+1:Math.max(len[i-1][j],len[i][j-1])
  }
  const words=heard.map(w=>({w,hit:false})),missing=[];
  let i=a,j=b;
  while(i||j){
   if(i&&j&&target[i-1]===heard[j-1]){words[--j].hit=true;i--}
   else if(i&&(!j||len[i-1][j]>=len[i][j-1]))missing.unshift(target[--i]);
   else j--
  }
  const score=2*len[a][b]/(a+b);
  if(!best||score>best.score)best={ok:score===1,text,words,missing,score}
 }
 return best
}

// Small UI adapter for the shared "Мои записи" dialog.
const modal=document.getElementById('modal');
const trip={prefs:{listen:true,speak:false}};
const icon=name=>name==='audio'?'▶ ':'';
function elem(parent,tag,cls='',html=''){
 const e=document.createElement(tag);e.className=cls;e.innerHTML=html;parent.append(e);return e
}
function btn(parent,cls,html,click){
 const b=elem(parent,'button',cls,html);b.onclick=click;return b
}
const stop=()=>{stopLibrary();stopAudio()};
function say(text,b){
 if(visit?.prefs?.listen===false)return;
 stop();
 try{
  const u=new SpeechSynthesisUtterance(text);u.lang=activeCourse.locale;u.rate=.84;
  u.onerror=e=>{if(e.error!=='interrupted'&&e.error!=='canceled')b.textContent='Голос недоступен'};
  speechSynthesis.speak(u)
 }catch{b.textContent='Голос недоступен'}
}
function diary(title){
 stop();delete modal.dataset.owner;modal.replaceChildren();
 const head=elem(modal,'header');
 elem(head,'h2').textContent=title;head.firstChild.id='modalTitle';
 btn(head,'bare','Закрыть',()=>modal.close());
 if(!modal.open)modal.showModal();
 modal.scrollTop=0
}
modal.onclose=()=>{stop();delete modal.dataset.owner;modal.replaceChildren()};
function journalLink(parent){
 const link=btn(parent,'bare libraryLink','Мои записи',showJournal);
 link.hidden=!voiceOnline();return link
}
let mirrorBusy=false,closeMirror=null;
function mirrorTask(){
 const box=$('task'),model=q[0],online=voiceOnline();
 const ref=[...mirrorLines].find(([,text])=>text===model)?.[0];
 const mic=btn(box,'primary','',begin);mic.id='record';
 const verdict=elem(box,'div','verdict');verdict.setAttribute('role','status');
 const review=elem(box,'div','mirrorReview');
 const help=elem(box,'small');
 const manual=btn(box,'bare','Заниматься без микрофона',()=>{
  if(mode===5){document.querySelector('.model').textContent=model;$('spoken').querySelector('button')?.remove()}
  stop();mic.hidden=manual.hidden=help.hidden=true;review.replaceChildren();
  verdict.textContent='Прочитай фразу вслух и проверь себя.';
  btn(review,'good','Я произнесла вслух',()=>complete())
 });
 const link=journalLink(document.querySelector('h2'));
 let alive=true;
 closeMirror=()=>{
  alive=false;mirrorBusy=false;cancelMic();discardRecording();
  review.replaceChildren();closeMirror=null
 };
 function begin(){
  if(mirrorBusy){recording?.finish();return}
  if(!voiceOnline()||solved)return;
  stop();discardRecording();review.replaceChildren();notice('');
  if(canRecord())startRecorder(render,saySupported()?model:null,mirrorMatch);
  else if(saySupported())attemptSpeech(model,render,null,mirrorMatch)
 }
 function render(state,result,clip){
  if(!alive||!box.isConnected)return;
  mirrorBusy=['waiting','starting','opening','listening','checking','capturing','switching'].includes(state);
  const hasMic=online&&(saySupported()||canRecord());
  const ok=state==='match',retry=state==='retry',manualClip=state==='recorded';
  const finish=['waiting','listening','capturing'].includes(state);
  link.disabled=$('play').disabled=$('slow').disabled=mirrorBusy;
  mic.hidden=ok||!hasMic;mic.disabled=mirrorBusy&&!finish;
  mic.classList.toggle('live',finish);
  mic.textContent=finish?'■ Готово':state==='checking'?'Проверяю фразу…':mirrorBusy?'Включаю микрофон…':
   state!=='idle'?'Произнести ещё раз':saySupported()?'Произнести и проверить':'Записать для самопроверки';
  manual.hidden=mirrorBusy||ok||!hasMic||manualClip;
  help.hidden=state!=='idle'||!hasMic;
  help.textContent=(saySupported()?'Речь распознаёт браузер. ':'Сравни свой голос с образцом. ')+
   (ref?'В кабинет попадёт только выбранная тобой запись.':'Для этой фразы сохранение в кабинет пока недоступно.');
  verdict.replaceChildren();review.replaceChildren();
  const msg=elem(verdict,'div',ok?'right':retry?'wrong':'');
  msg.textContent=(!online?'Без интернета доступны образец и самопроверка. Записи не сохраняются.':
   !hasMic?'Здесь доступна самопроверка без микрофона.':({
    waiting:'Начинаю проверку…',listening:'Слушаю. Произнеси фразу целиком.',capturing:'Идёт запись без автоматической проверки.',
    recorded:'Браузер не смог проверить речь. Сравни запись с образцом.',
    match:'✓ Фраза совпала с образцом',retry:'Пока не совпало. Попробуй ещё раз.',
    empty:'Не расслышала. Повтори фразу.',failed:'Не удалось проверить речь. '+(result||'Попробуй ещё раз.'),
    cancel:'Запись остановлена.',offline:'Нет сети. Запись не сохранена.'
   }[state]||''));
  if(retry&&mode===3&&result?.words?.length){
   Living.crack(true);
   msg.textContent='На стекле трещина. Повтори фразу, чтобы её затянуть.';
   $('scene')?.scrollIntoView({block:'nearest'})
  }
  if(ok||retry){
   const line=elem(verdict,'p','transcript');elem(line,'small','','Браузер услышал');
   for(const {w,hit} of result.words){
    const word=elem(line,'span',hit?'right':'wrong');word.lang=activeCourse.id;word.textContent=w+' '
   }
   if(result.missing.length)elem(verdict,'div','hint').textContent='Повтори «'+result.missing.join(' ')+'»';
   else if(retry)elem(verdict,'div','hint').textContent='Проверь порядок и лишние слова.'
  }
  if(clip&&voiceOnline()){
   if(visit?.prefs?.listen!==false)btn(review,'quiet','▶ Мой голос',()=>{
    stop();discardRecording();reviewAudio=new Audio(URL.createObjectURL(clip));
    reviewAudio.play().catch(()=>{if(alive)notice('Не получилось воспроизвести запись.',true)})
   });
   if(ref&&(ok||manualClip)){
    const addSave=()=>saveAttempt(review,ref,clip);
    if(ok)addSave();
    else btn(review,'quiet','Принимаю запись',e=>{
     mic.hidden=true;review.lastChild.remove();e.currentTarget.remove();addSave();msg.textContent='Принято по самопроверке.';
     complete(true)
    })
   }
  }
  if(ok)complete(true);
  else if(!hasMic||manualClip)btn(review,'good',manualClip?'Продолжить без сохранения':'Я произнесла вслух',()=>complete());
  if((retry&&mode!==3)||manualClip)verdict.scrollIntoView({block:'nearest'})
 }
 render('idle')
}
window.addEventListener('offline',()=>{
 if(modal.open)modal.close();
 if(mode>=3&&!location.hash.split('/')[0].endsWith('-demo')){
  stop();closeMirror?.();
  if(!solved&&!$('end'))show();
  else if($('task')){$('task').replaceChildren();notice('Без сети запись недоступна.')}
 }
 document.querySelectorAll('.libraryLink').forEach(b=>b.hidden=true)
});
window.addEventListener('online',()=>{
 if(mode>=3&&!location.hash.split('/')[0].endsWith('-demo')&&!solved&&!$('end'))show();
 document.querySelectorAll('.libraryLink').forEach(b=>b.hidden=false)
});
