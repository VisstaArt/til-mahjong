'use strict';
// This preview has its own, initially empty, local word collection.
(()=>{
 const section=new URLSearchParams(location.search).get('section');
 const visit=window.frameElement?.hasAttribute('data-expedition')&&parent.LingQuestVisit;
 async function launch(){
  if(visit){
   if(visit.prefs?.listen===false){
    muted=true;
    unlockSpeech=()=>{};
    for(const id of ['mute-btn','replay-btn','wg-mute-btn']){
     const el=document.getElementById(id);
     if(el){el.disabled=true;el.style.setProperty('display','none','important')}
    }
   }
   // The preview deck is independent of catalog filters and the active account.
   dayDeckOverride=visit.material.words.map(w=>({...w}));
   groupRound={title:visit.material.title,words:getMahjongDeck()};
   dayBlockDone=block=>{
    if(block==='words'&&(section==='mahjong'||(wg?.id===section&&wg.lives!==0)))visit.win()
   };
   // Keep visit scores separate from the account. Ensure that the selected
   // review words survive the base game's shuffle and its cap on new words.
   const preferred=(deck,n)=>{
    const h=visit.history(),now=Date.now();
    const due=deck.filter(w=>h[w.tr]?.due<=now).sort((a,b)=>h[a.tr].due-h[b.tr].due);
    const focus=(visit.material.chosen||[]).map(([tr])=>deck.find(w=>w.tr===tr)).filter(Boolean);
    return [...new Set([...focus.slice(0,3),...due])].slice(0,Math.min(n,Math.max(3,Math.floor(n/3))))
   };
   const pick=wgPick;
   wgPick=(n,filter=()=>true)=>{
    const first=preferred(getMahjongDeck().filter(filter),n);
    return first.concat(pick(n,filter).filter(w=>!first.some(x=>x.tr===w.tr))).slice(0,n)
   };
   const weighted=buildWeightedDeck;
   buildWeightedDeck=(deck,n)=>{
    const first=preferred(deck,Math.min(n,10));
    if(!first.length)return weighted(deck,n);
    const pool=shuffle(deck.filter(w=>!first.includes(w))).slice(0,10-first.length);
    return shuffle(first.concat(weighted(first.concat(pool),n-first.length)))
   };
   bumpWordStreak=(tr,ok)=>visit.record(tr,ok);
   const best=new Map();
   wgBest=id=>best.get(id)||0;
   wgSaveBest=(id,score)=>{
    if(score<=wgBest(id))return false;
    best.set(id,score);return true
   };
   for(const b of [layoutBackBtn,backToSetupBtn,document.getElementById('wg-exit-btn'),document.getElementById('wg-back-btn')]){
    b?.addEventListener('click',e=>{e.stopImmediatePropagation();visit.leave()},true)
   }
   const back=visit.story?'К прогулке':'К теме';
   for(const id of ['wg-exit-btn','wg-back-btn'])document.getElementById(id).textContent=back;
   backToSetupBtn.textContent=back;backToSetupBtn.title='Вернуться к остановке';
   if(section==='mahjong'){
    setScreen('layout');layoutBackBtn.textContent='‹ '+back;
    // Only the isolated finish preview starts on the last pair. The regular
    // matching, win callback and return to the day run unchanged.
    if(visit.lastPair){
     const deck=getMahjongDeck(),word=deck.find(w=>w.tr==='kahve')||deck[0];
     groupRound.words=dayDeckOverride=[word];
     tileCountSlider.min='2';tileCountSlider.value='2';
     selectedShape='pyramid';
     restartBtn.hidden=true;
     layoutPlayBtn.click();
     return
    }
    if(visit.story){
     const board=visit.board||{shape:'pyramid',n:90};
     selectedShape=board.shape;
     const presets=document.createElement('div');
     presets.className='boardSizes';
     presets.setAttribute('role','group');presets.setAttribute('aria-label','Быстрый выбор количества костяшек');
     for(const n of [40,80,90,100]){
      const b=document.createElement('button');b.type='button';b.textContent=n;
      b.onclick=()=>{tileCountSlider.value=n;tileCountSlider.dispatchEvent(new Event('input'))};
      presets.append(b)
     }
     deckSummaryEl.before(presets);
     const setLabel=()=>{
      const n=Number(tileCountSlider.value);
      for(const b of presets.children)b.setAttribute('aria-pressed',String(Number(b.textContent)===n));
      layoutPlayBtn.textContent='Играть · '+nounCount(n/2,'пара','пары','пар')+' →'
     };
     tileCountSlider.addEventListener('input',setLabel);
     tileCountSlider.value=board.n;
     tileCountSlider.dispatchEvent(new Event('input'));
     layoutPlayBtn.addEventListener('click',()=>board.save?.(selectedShape,Number(tileCountSlider.value)),true)
    }
   }else startWordGame(section);
   return
  }
  if(section==='placement')return openPlacement();
  if(['grammar','phrases','dialogues'].includes(section)){
   document.getElementById('mode-'+section+'-btn').click();return
  }
  if(section==='catalog')return;
  if(getActiveDeck().length<6&&!getLoadedCategories().size){
   for(const theme of ['Фрукты','Овощи'])await loadCategoryWords(theme);
   customWords=await getAllCustomWords();renderCatalog()
  }
  if(getActiveDeck().length<6)return;
  if(section==='mahjong')document.getElementById('catalog-next-btn').click();
  else if(WORD_GAMES.some(g=>g.id===section))startWordGame(section)
 }
 const ready=new MutationObserver(()=>{
  if(document.body.dataset.screen!=='catalog')return;
  ready.disconnect();launch()
 });
 if(document.body.dataset.screen==='catalog')launch();
 else ready.observe(document.body,{attributes:true,attributeFilter:['data-screen']})
})();
