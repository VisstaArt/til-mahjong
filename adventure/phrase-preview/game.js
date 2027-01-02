const $=id=>document.getElementById(id);
const lists=[window.PhraseTrail.rows("pier"),window.PhraseTrail.rows("museum")];
lists.push(casebook.map(c=>[c[3],c[4]]),lists[1].slice(),letters);
const host=window.parent===window?null:window.parent.TilPhraseSession;
const splitPhrase=tr=>tr.trim().replace(/[.!?…]+$/u,"").split(/\s+/u).filter(Boolean);
const tabs=["sea","vault","detective","maze","scraps"];
const trail=host?null:window.PhraseTrail;
let caseSource=0;
function trailHeader(){
  if(!trail)return;
  const open=trail.unlocked();
  $("detective").hidden=!open;
  const topic=mode===2?open:trail.get(mode);
  $("phrase-hub").href="voice/index.html#"+(topic?.id||"study");
  $("phrase-hub").innerHTML='‹ Фразы <span class="trail-gold">◉ '+window.PhrasePurse.balance()+'</span><span>'+(mode===2?"Призовая игра":topic.name+" · "+trail.count(topic)+" из 10"+(open?"":" · Дело после 5"))+"</span>";
}
function progressInTopic(){
  if(!trail)return;
  if(s.n===9&&window.PhrasePurse.earn(s.runId)){
    s.coins=true;trailHeader();
    $("phrase-hub").querySelector(".trail-gold").textContent="＋12 монет";
  }
  if(mode===2)return;
  const topic=trail.get(mode);
  const first=!trail.unlocked();
  const reached=trail.record(topic.id,lists[mode][s.n][0]);
  trailHeader();
  if(first&&reached)s.offer=true;
  if(s.coins)$("phrase-hub").querySelector(".trail-gold").textContent="＋12 монет";
}
function offerCase(){
  if(!s.offer||!trail)return false;
  s.offer=false;
  const dialog=$("caseOffer"),source=mode;
  stopVoice();cancelTransition();
  const resumeTheme=take=>{
    dialog.close();
    if(s.n<9)nextRound();
    if(take){caseSource=source;switchMode(2)}
  };
  $("takeCase").onclick=()=>resumeTheme(true);
  $("deferCase").onclick=()=>resumeTheme(false);
  dialog.oncancel=e=>{e.preventDefault();resumeTheme(false)};
  dialog.showModal();
  return true
}
function restoreTrail(){
  if(!trail)return;
  for(const topic of trail.themes){
    const done=trail.read(topic.id);
    for(const i of topic.modes){
      const next=lists[i].findIndex(row=>!done.includes(row[0]));
      if(next>0)runs[i].n=next;
    }
  }
}
function canPlay(next){return next!==2||!trail||!!trail.unlocked()}
function flagReview(){
  if(trail&&mode!==2)trail.difficulty(trail.get(mode).id,s.n,s.runId+":"+s.n)
}
function reportMistake(){
  if(host&&!s.hint)host.miss();
  flagReview()
}
function reportResult(){
  if(!host)return progressInTopic();
  const result=host.done(s.fault||s.hint);
  $("credited").textContent=result;
}
function shuffle(a){
  for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
}
const fresh=()=>({runId:window.PhrasePurse?.stamp(),n:0,hits:0,streak:0,done:false,used:[],wrong:[],fault:false,hint:false});
const runs=tabs.map(fresh);
const hashes=["#sea","#diamonds","#detective","#maze","#scraps"];
restoreTrail();
const demoMode=()=>{
  const requested=Math.max(0,hashes.indexOf(location.hash));
  if(canPlay(requested))return requested;
  location.replace("voice/index.html#study");return 0
};
let mode=host?.mode??demoMode(),s=runs[mode],audio;
if(host){
  document.querySelector("nav").hidden=true;
  $("context").hidden=false;
  $("topic").textContent=host.title;
  $("leave").onclick=host.leave;
  if(window.parent.LingQuestVisit)$("leave").textContent=window.parent.LingQuestVisit.free?"‹ К теме":"‹ К прогулке";
  lists[mode]=[];
}

const speak=()=>listen(lists[mode][s.n][0]);
let voiceSeq=0;
function stopVoice(){
  voiceSeq++;window.speechSynthesis?.cancel();
}
function listen(text,rate=.82,onEnd){
  stopVoice();
  const seq=voiceSeq,run=s,synth=window.speechSynthesis;
  let ended=false;
  function finish(error){
    if(seq!==voiceSeq||run!==s||ended)return;
    ended=true;
    if(error)note(error,"warn");
    onEnd?.();
  }
  if(host?.soundOff)return finish();
  if(!synth||typeof SpeechSynthesisUtterance==="undefined")return finish("В этом браузере озвучка недоступна.");
  if(!text||/[а-яё]/i.test(text))return finish("Нет турецкой фразы для озвучки.");
  const voices=synth.getVoices().filter(host?.course?.matchesVoice || (v=>/^tr(?:[-_]|$)/i.test(v.lang)));
  const voice=voices.find(v=>v.voiceURI===host?.voiceURI)||voices[0];
  if(!voice&&synth.getVoices().length)return finish("Турецкий голос недоступен на этом устройстве.");
  const u=new SpeechSynthesisUtterance(text);
  u.lang=host?.course?.locale || "tr-TR";u.rate=rate;
  if(voice)u.voice=voice;
  u.onend=()=>finish();
  u.onerror=()=>finish("Не удалось воспроизвести фразу. Попробуй ещё раз.");
  try{synth.speak(u)}catch{finish("Не удалось включить озвучку.")}
}
function fx(event,finalScene=false){
  if(host?.soundOff)return;
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    audio.resume();
    function tone(from,to,dur,delay,vol,type){
      const o=audio.createOscillator(),a=audio.createGain(),t=audio.currentTime+delay;
      o.type=type||"sine";o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+dur);
      a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(vol,t+.015);a.gain.exponentialRampToValueAtTime(.0001,t+dur);
      o.connect(a).connect(audio.destination);o.start(t);o.stop(t+dur+.01);
    }
    if(event==="word")tone(1050,1560,.13,0,.035);
    if(event==="good"&&mode){tone(1920,470,.29,0,.065);tone(2680,2680,.75,.12,.05)}
    if(event==="bad"&&mode)for(let i=0;i<(finalScene||s.hits===3?3:1);i++)tone(450,920,.41,i*.42,.07,"triangle");
    if(finalScene&&mode){
      if(event==="good"){tone(450,2200,1.9,.82,.07);tone(2250,2248,1.3,2.2,.04)}
      else{tone(155,47,.63,2.15,.19,"triangle");tone(900,80,.39,2.9,.12)}
    }
    if(!mode){
      if(event==="bad"){tone(185,29,.83,.59,.38,"triangle");tone(238,42,.64,.76,.24,"triangle");if(finalScene)tone(185,53,3.7,1.35,.23,"triangle")}
      if(event==="good"){tone(195,190,.95,0,.13);tone(294,285,.85,0,.07)}
      const buf=audio.createBuffer(1,audio.sampleRate*1.4,audio.sampleRate),data=buf.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*Math.sin(Math.PI*i/data.length)**2;
      const src=audio.createBufferSource(),f=audio.createBiquadFilter(),vol=audio.createGain();
      vol.gain.value=event==="bad"?.36:.15;f.frequency.value=event==="bad"?1050:620;
      src.buffer=buf;src.connect(f).connect(vol).connect(audio.destination);src.start();
    }
  }catch{}
}
function note(text,kind=""){$("message").className=kind;$("message").textContent=text}
// One active transition, cancelled on restart or tab change. Preview never edits the run.
let timer=0, preview=false, busy=false;
const duration=()=>[3320,1900,4250,8000,8000][mode];
function cancelTransition(){
  clearTimeout(timer);busy=false;
  if(audio){audio.close().catch(()=>{});audio=null}
  $("banner").textContent="";
  $("banner").className="";
}
function banner(text,style=""){
  $("banner").className=style;
  $("banner").textContent=text;
}
function freeze(value){
  busy=value;
  [...$("choices").children].forEach((b,i)=>{
    b.disabled=value||s.done||s.hits===3||s.used.includes(i)||s.wrong.includes(i);
  });
  $("tip").disabled=value||s.done||s.hits===3||s.hint;
}
function nextRound(){
  if(!s.done||preview||offerCase()||s.n>=9)return;
  stopVoice();
  s=runs[mode]={...fresh(),runId:s.runId,n:s.n+1,hits:s.hits,streak:s.streak,stars:s.stars};
  render();
}
function autoNext(){
  clearTimeout(timer);freeze(true);
  const run=s;
  timer=setTimeout(()=>{if(s===run)nextRound()},s.offer?Math.min(duration(),3100):duration());
}
function pronunciation(replay=false,rate=.82){
  if(!s.done||mode<3)return;
  clearTimeout(timer);
  if(replay){
    s.paused=true;
    if(host?.noSpeech)note("Нажми «Дальше», когда будешь готова.");
    else note(s.n===9?"Повтори последнюю фразу вслух.":"Повтори вслух. Нажми «Дальше», когда будешь готова.");
  }
  listen(lists[mode][s.n][0],rate,()=>{
    if(!s.paused&&s.n<9)autoNext();
  });
}
function ending(win){
  const title=win?(mode?"«Лунная звезда» твоя!":host?.sailing?"Письмо доставлено!":"Добро пожаловать в Каракёй!"):(mode?"Камень под замком":"Теплоход затонул");
  banner(win?(mode?"Последний луч погас":"Впереди причал"):(mode?"Тревога · охрана в зале":"Третья пробоина"),win?"":"alert");
  timer=setTimeout(()=>banner(title,"final"+(win?"":" alert")),win?3000:mode?3150:6200);
}
function showEnding(win){
  cancelTransition();preview=true;window.speechSynthesis?.cancel();
  $("view").classList.add("preview");
  $("play").hidden=true;$("health").hidden=true;
  $("place").textContent="Просмотр финала";
  $("again").textContent="← К игре";$("reward").textContent=win?"Победа":"Поражение";
  $("tip").hidden=true;
  document.querySelector(".journey").hidden=true;
  if(!mode&&!win){
    scene(0,6,3,"wreck");
    const runHit=i=>{
      banner(["Первая пробоина","Вторая пробоина","Третья пробоина"][i],"alert");
      fx("bad",i===2);
      timer=setTimeout(()=>{
        if(i<2)runHit(i+1);
        else banner("Теплоход затонул","final alert");
      },i===2?6190:3150);
    };
    runHit(0);
    return;
  }
  scene(mode,win?10:6,win?0:3,win?"good":"bad");
  fx(win?"good":"bad",true);
  ending(win);
}
function resume(){
  preview=false;
  $("view").classList.remove("preview");
  $("play").hidden=$("health").hidden=$("tip").hidden=false;
  document.querySelector(".journey").hidden=false;
  $("again").textContent="↻ Заново";
}


function stats(action=""){
  const done=s.n+Number(s.done);
  if(s.done||s.hits===3)for(const b of $("choices").children)b.disabled=true;
  $("health").innerHTML=(mode?"Защита":s.hits?"Пробоин "+s.hits:"Корпус")+"<i></i>".repeat(3-s.hits)+'<i class="lost"></i>'.repeat(s.hits);
  $("health").setAttribute("aria-label","Осталось попыток "+(3-s.hits));
  $("meter").textContent=mode?"Осталось лучей":"Маршрут";
  $("track").innerHTML=Array.from({length:10},(_,i)=>'<i class="'+(i<done?"on":i===done?"next":"")+'"></i>').join("");
  $("count").textContent=mode?(10-done)+" из 10":done+" из 10";
  $("place").textContent=mode?"Музей · Лунная звезда":host?.sailing||"Кадыкёй → Каракёй";
  $("reward").textContent=mode?(done===10?"◆ Камень твой":"◆ "+done+" погашено"):"Серия "+s.streak+" / 5";
  $("tip").disabled=s.done||s.hits===3||s.hint;
  $("proceed").hidden=!(s.done&&s.n===9)&&s.hits<3;
  $("proceed").textContent=s.hits===3?"Попробовать ещё раз":host?(window.parent.LingQuestVisit?.story?"К прогулке":"К выбору игр"):"На слух →";
  scene(mode,done,s.hits,action);
}
const tokens=()=>splitPhrase(lists[mode][s.n][0]);
function assemble(){
  $("assembly").replaceChildren();
  if(!mode)return;
  if(s.used.length===tokens().length){$("assembly").textContent=lists[mode][s.n][0];return}
  tokens().forEach((word,i)=>{
    const el=document.createElement(i<s.used.length?"span":"i");
    if(i<s.used.length)el.textContent=word;
    $("assembly").append(el);
  });
}
function correct(){
  s.done=true;reportResult();
  let m=mode?"Луч отключён":"Путь свободен";
  if(!s.fault&&!s.hint)s.streak++;else s.streak=0;
  if(!mode&&s.streak===5){if(s.hits){s.hits--;m="Пробоина заделана"}s.streak=0}
  if(s.n===9)m=mode?"Витрина открыта! «Лунная звезда» твоя.":host?.sailing?"Письмо доставлено на причал!":"Приплыли! Впереди огни Каракёя.";
  note(m+" · "+lists[mode][s.n][mode?0:1],"win");
  cancelTransition();fx("good",s.n===9);stats("good");
  if(s.n===9)ending(true);else autoNext();
}
function pick(i){
  if(preview||busy||s.done||s.hits===3||s.used.includes(i)||s.wrong.includes(i))return;
  const b=$("choices").children[i];
  const right=mode?s.pool[i]===tokens()[s.used.length]:i===s.answer;
  if(!right){
    reportMistake();s.hits++;s.streak=0;s.fault=true;s.wrong.push(i);
    b.classList.add("bad");b.disabled=true;
    if(s.hits===3){
      note((mode?"Охрана заблокировала витрину. ":"Пароход затонул. ")+lists[mode][s.n].slice(0,2).join(" — "),"warn");
      if(!mode)$("choices").children[s.answer].classList.add("good");
    }else note((mode?"Тревога! Дальше нужно «"+tokens()[s.used.length]+"».":"Пробоина в борту! Попробуй ещё раз.")+" Осталось "+(3-s.hits)+(s.hits===2?" попытка.":" попытки."),"warn");
    cancelTransition();fx("bad",s.hits===3);stats("bad");
    if(s.hits===3)ending(false);
    else {
      freeze(true);
      banner(mode?"Сработала сигнализация":"Пробоина "+s.hits+" из 3","alert");
      timer=setTimeout(()=>{freeze(false);banner("")},mode?870:2980);
    }
    return;
  }
  s.used.push(i);
  if(mode){
    s.wrong=[];s.hint=false; // Убираем подсветку после перехода к следующему слову.
    [...$("choices").children].forEach((x,j)=>{x.classList.remove("bad","hint");x.disabled=s.used.includes(j)});
    b.classList.add("used");assemble();
    if(s.used.length<tokens().length){fx("word");note("Верно. Найди следующее слово.");$("tip").disabled=false;return}
  }else b.classList.add("good");
  correct();
}
function render(){
  if(trail)trail.rememberMode(mode);
  trailHeader();
  cancelTransition();resume();
  if(host&&!lists[mode][s.n])lists[mode][s.n]=host.next();
  if(host?.bonus&&mode===2)lists[mode][s.n]=casebook[s.n].slice(3,5);
  const q=lists[mode][s.n];
  document.body.dataset.kind=String(mode);
  tabs.forEach((id,i)=>$(id).setAttribute("aria-pressed",i===mode));
  $("view").hidden=mode>=2;
  $("screening").hidden=!!host||mode>=2;
  $("again").hidden=!!host;
  $("undo").hidden=mode<3;
  $("tip").onclick=hint;
  $("shot").hidden=mode!==2;
  $("desk").hidden=mode!==4;
  $("voice").hidden=mode>=3||!!host?.soundOff;
  $("voice").onclick=mode===2?()=>listen(casebook[s.n][3]):speak;
  $("phrase").lang=mode===0||mode===2?(host?.course?.id || "tr"):"ru";
  $("practice").hidden=true;
  $("evidence").hidden=$("caseBoard").hidden=mode!==2;
  $("roads").hidden=mode!==3;
  $("choices").hidden=mode>=2;
  $("tip").textContent=mode===2?"Перевод фразы":"Подсказка";
  if(mode>=2){renderPuzzle(q);return}


  $("phrase").textContent=q[mode];
  $("task").textContent=mode?"Собери фразу по-турецки":"Выбери перевод";
  $("choices").className=mode?"words":"";
  $("choices").replaceChildren();
  if(!s.pool){
    s.pool=shuffle(mode?[...tokens(),...q.slice(2)]:q.slice(1));
    s.answer=s.pool.indexOf(q[1]);
  }
  s.pool.forEach((word,i)=>{
    const b=document.createElement("button");
    if(!mode)b.innerHTML="<b>"+"ABC"[i]+"</b>";
    b.append(word);b.style.setProperty("--tilt",[-2,1,2,-1,1,-2][i%6]+"deg");
    if(s.used.includes(i))b.className=mode?"used":"good";
    if(s.wrong.includes(i))b.className="bad";
    if(!mode&&s.hits===3&&i===s.answer)b.className="good";
    b.disabled=s.used.includes(i)||s.wrong.includes(i);
    b.onclick=()=>pick(i);$("choices").append(b);
  });
  assemble();stats();
  note(mode?"Одна фраза гасит один луч. Три ошибки закроют зал.":"Три пробоины — и пароход затонет. Пять верных подряд чинят корпус.");
  if(s.notice)note(...s.notice);
  if(s.hint&&!s.done&&s.hits<3)hint();
  if(s.done&&s.n<9)autoNext();
}
function hint(){
  if(s.hits===3||s.done)return;
  if(mode===3)return roadHint();
  if(mode===2)return caseTranslation();
  flagReview();
  s.hint=true;s.fault=true;$("tip").disabled=true;
  const idx=mode?s.pool.findIndex((w,i)=>!s.used.includes(i)&&w===tokens()[s.used.length]):s.answer;
  $("choices").children[idx].classList.add("hint");
  note(mode?"Следующее слово выделено.":"Правильный перевод подсвечен.");
}
function switchMode(next){
  if(host||!canPlay(next))return;
  if(trail){
    if($("caseOffer").open)$("caseOffer").close();
    if(next===2&&mode!==2)caseSource=mode
  }
  if(next===mode){if(preview)render();return;}
  stopVoice();
  if(!preview)s.notice=[$("message").textContent,$("message").className];
  // The two museum games have different boards but the same study cursor.
  // Change boards without replaying an already solved line or its coin award.
  const topic=trail?.get(next);
  if(topic?.modes.length>1){
    const peer=runs[topic.modes.find(i=>i!==next)];
    const cursor=peer.n+Number(peer.done);
    const target=runs[next];
    if(cursor<10&&cursor>target.n){
      runs[next]={...fresh(),n:cursor,runId:peer.runId}
    }
  }
  mode=next;s=runs[mode];render();
  window.history?.replaceState(null,"",hashes[mode]);
}
function restart(){stopVoice();s=runs[mode]=fresh();render()}
$("again").onclick=()=>preview?render():restart();
$("win").onclick=()=>showEnding(true);
$("loss").onclick=()=>showEnding(false);
if(!host)window.addEventListener?.("hashchange",()=>switchMode(demoMode()));
tabs.forEach((id,i)=>$(id).onclick=()=>switchMode(i));
$("tip").onclick=hint;
$("voice").onclick=speak;
$("replay").onclick=()=>pronunciation(true);
$("slower").onclick=()=>pronunciation(true,.58);
$("skip").onclick=nextRound;
$("proceed").onclick=()=>{
  if(host){if(s.hits===3)return host.retry();return host.leave()}
  if(s.hits===3)return restart();
  if(!s.done)return;
  if(s.n===9){if(trail&&mode!==2){location.href="voice/index.html#"+trail.get(mode).id+"/radio";return}switchMode(mode===2?caseSource:mode===4?2:mode===3?4:mode^1);if(s.done&&s.n===9)restart()}
};
render();
