'use strict';
// This preview has its own, initially empty, local word collection.
(()=>{
 const section=new URLSearchParams(location.search).get('section');
 const visit=window.frameElement?.hasAttribute('data-expedition')&&parent.LingQuestVisit;
 async function launch(){
  if(visit){
   // The preview deck is independent of catalog filters and the active account.
   dayDeckOverride=visit.material.words.map(w=>({...w}));
   groupRound={title:visit.material.title,words:getMahjongDeck()};
   dayBlockDone=block=>{
    if(block==='words'&&(section==='mahjong'||(wg?.id===section&&wg.lives!==0)))visit.win()
   };
   // Keep scores in this frame only, without writing any vocabulary history.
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
    if(visit.story){tileCountSlider.value='40';tileCountSlider.dispatchEvent(new Event('input'));layoutPlayBtn.click()}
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
