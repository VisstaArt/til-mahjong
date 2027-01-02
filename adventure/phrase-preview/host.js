// Same-origin bridge to the course. The independent demo has no access to progress.
const phraseGames = [
  ["Пароход","Выбери перевод","sea"],
  ["Бриллианты","Собери фразу","jewel"],
  ["Детектив","Пропавший сапфир","case"],
  ["Лабиринт","Проложи путь","road"],
  ["Записка","Собери фразу из обрывков","paper"]
];
function closePhraseGame() {
  const frame=document.getElementById("phrase-frame");
  if(!frame)return;
  delete window.TilPhraseSession;
  frame.remove();
  window.speechSynthesis?.cancel();
  ferry=null;
}
function phraseGameChooser() {
  closePhraseGame();
  const choices=phraseGames.map(([name,desc,style],i)=>
    '<button class="route-card '+style+'" type="button" data-mode="'+i+'"><span></span><b>'+name+'</b><small>'+desc+'</small></button>'
  ).join("");
  showFerryOverlay({
    emoji:"", title:"Как сыграем?",text:quizHeaderTitle(currentTopics)+" · 10 фраз",
    extra:'<div class="phrase-games">'+choices+'</div>',
    goLabel:"Обычная тренировка",onGo:showVoyageIntro
  });
  document.querySelectorAll(".route-card").forEach(btn=>btn.onclick=()=>openPhraseGame(Number(btn.dataset.mode)));
}
function openPhraseGame(mode) {
  closePhraseGame();
  const frame=document.createElement("iframe");
  frame.title=phraseGames[mode][0];
  frame.id="phrase-frame";
  const pool=collectItems(currentTopics).filter(p=>p.phrase.tr?.trim()&&p.phrase.ru?.trim());
  if(!pool.length){phraseGameChooser();return}
  const token=++ferryToken;
  ferry={token,asked:new Set()};
  let done=0,earned=0,pending=false,missed=false,sequence=0,best=0;
  const active=()=>ferry?.token===token&&frame.isConnected;
  window.TilPhraseSession={
    course:activeCourse,
    mode,title:frame.title+" · "+quizHeaderTitle(currentTopics),
    leave(){if(active())phraseGameChooser()},
    retry(){if(active())openPhraseGame(mode)},
    get soundOff(){return muted},
    get voiceURI(){return getSelectedVoice()?.voiceURI},
    next(){
      if(!active()||pending||done>=FERRY_ROUND)throw Error("Неверный шаг игры");
      const item=pickNextItem(pool);
      const {tr,ru}=item.phrase;
      currentItem={...item,fresh:!phraseProgress[item.id]};
      missed=false;pending=true;
      if(currentItem.fresh&&quizNewLeft!==null)quizNewLeft=Math.max(0,quizNewLeft-1);
      lastWasFresh=currentItem.fresh;
      ferry.asked.add(item.id);
      phraseLastAsked.set(item.id,++phraseAskSeq);
      const others=shuffle(pool.filter(p=>p.phrase.tr!==tr&&p.phrase.ru!==ru)).slice(0,16).map(p=>p.phrase);
      const nearby=[...others,...pickDistractors(currentTopics,item,12).filter(p=>p.tr!==tr&&p.ru!==ru)];
      if(mode===1||mode>=3){
        const words=new Set(tr.toLocaleLowerCase(activeCourse.locale).split(/\s+/));
        const alternatives=nearby.flatMap(p=>p.tr.split(/\s+/)).concat(activeCourse.distractors);
        const decoys=[...new Set(alternatives.map(w=>w.replace(/[.!?,;…]/g,"")).filter(w=>w&&w.length<=10&&!words.has(w.toLocaleLowerCase(activeCourse.locale))))];
        return [tr,ru,...decoys.slice(0,mode===1?2:mode===4?7:4)];
      }
      const options=[...new Set([...nearby.map(p=>p.ru),"Я не знаю.","Спасибо за помощь.","Где вокзал?"].filter(t=>t&&t!==ru))];
      return [tr,ru,...options.slice(0,2)];
    },
    miss(){
      if(!active()||!pending||missed)return;
      missed=true;
      bumpPhraseStreak(currentItem.id,false);
      updateQuizProgressLabel();
    },
    done(assisted){
      if(!active()||!pending)return "";
      pending=false;
      const credit=!assisted&&!missed;
      if(credit){bumpPhraseStreak(currentItem.id,true);earned++;sequence++;best=Math.max(sequence,best)}
      else sequence=0;
      done++;updateQuizProgressLabel();
      if(done===FERRY_ROUND){
        const meta=getFerryMeta();
        meta.voyages++;meta.stars+=Math.floor(earned*3/FERRY_ROUND);
        meta.bestCombo=Math.max(meta.bestCombo||0,best);
        saveFerryMeta(meta);
        if(typeof dayBlockDone==="function")dayBlockDone("phrases");
        if(window.PhrasePurse)return "Harika!"+roundPrize(window.PhrasePurse.stamp());
      }
      return credit?"✓ "+earned+" / "+done:"С помощью";
    }
  };
  frame.src="adventure/phrase-preview/index.html";
  document.getElementById("screen-quiz").append(frame);
  document.getElementById("ferry-overlay").classList.add("hidden");
}

