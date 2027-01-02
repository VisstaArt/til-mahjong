'use strict';
let chapter=0,portalTimer;
const passageName=['Ещё одна встреча в Стамбуле','Новый пейзаж'];
const chapterTarget=['#mirror-city','#garden-autumn'];
const chapterKey=(i,ch)=>ch?i+'.chapter2':i;
const badges=new Set();
function unlockChapter(i){
 badges.add(i);
 try{localStorage.setItem(activeCourse.key('til.voice.chapters.'+i),'open')}catch{}
}
function unlockedChapter(i){
 if(badges.has(i)||state(i,1)||state(i,0)?.round===12)return true;
 try{return localStorage.getItem(activeCourse.key('til.voice.chapters.'+i))==='open'}catch{return false}
}
function chapterLinks(){
 const links=[3,4].filter(unlockedChapter);
 if(!links.length)return '';
 return '<div class="eyebrow">Открытые главы</div><div class="group">'+links.map(i=>{
  const n=state(i,1)?.round||0;
  return '<a class="route" href="'+chapterTarget[i-3]+'"><div class="art '+(i===3?'skyView':'lakeView')+'"></div><div class="label"><strong>'+passageName[i-3]+'</strong><small>'+games[i][1]+'</small><small class="count">'+(n===12?'Пройдено ✓':n+' из 12')+'</small></div></a>'
 }).join('')+'</div>'
}
function preparePassage(scene){
 scene.classList.toggle('city',chapter===1);
 const frame=document.createElement('div');frame.className='lookingGlass';
 const glass=document.createElement('button');
 glass.className='portal '+(chapter?'lakeView':'skyView');
 glass.setAttribute('aria-label','Войти · '+passageName[chapter]);
 glass.disabled=true;
 scene.append(frame,glass)
}
function enterPassage(done){
 const scene=$('scene');
 if(!scene||scene.classList.contains('crossing'))return;
 scene.classList.add('crossing');
 clearTimeout(advanceTimer);clearTimeout(portalTimer);
 portalTimer=setTimeout(done,matchMedia('(prefers-reduced-motion: reduce)').matches?0:2100)
}
function readyPassage(scene,go){
 const glass=scene.querySelector('.portal');
 if(!glass)return;
 glass.disabled=false;glass.onclick=go;scene.classList.add('ready');
}
function chapterEnd(){
 if(mode===3||mode===4&&!chapter){
  const destination=mode===3?chapterTarget[chapter]:chapterTarget[1];
  $('finish').textContent=destination===chapterTarget[0]?'Следующее зеркало →':'Новый пейзаж →';
  $('finish').onclick=()=>location.hash=destination
 }
}
