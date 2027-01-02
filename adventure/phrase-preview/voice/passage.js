'use strict';
let chapter=0,portalTimer;
const passageName=['Город над облаками','Янтарное озеро'];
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
 if(mode===3){
  const name=passageName[chapter];
  const go=()=>enterPassage(()=>location.hash=chapterTarget[chapter]);
  readyPassage($('scene'),go);
  if($('end')){
   document.querySelector('#end .result').textContent='Путь открыт';
   document.querySelector('#end p').textContent='Коснись зеркала, чтобы перейти в следующую главу.';
   $('finish').textContent='Войти · '+name;
   $('finish').onclick=go
  }else{
   $('next').textContent='Войти · '+name;
   $('next').onclick=go
  }
 }
 if(mode===4&&$('end')){
  if(chapter){
   document.querySelector('#end .result').textContent='Озеро проснулось';
   document.querySelector('#end p').textContent='Солнце озарило воду, а над лилиями закружились бабочки.'
  }else{
   document.querySelector('#end p').textContent='За лунным садом открылось Янтарное озеро.';
   $('finish').textContent='К Янтарному озеру ›';
   $('finish').onclick=()=>location.hash='#garden-autumn'
  }
 }
}
// Quick tour, entirely separate from the saved plays and coins.
function previewPassage(){
 mode=3;round=12;
 const sceneHTML='<div class="scene s3" id="scene"><div class="art s3"></div><div class="shade"></div><canvas width="1000" height="500"></canvas></div>';
 app.innerHTML='<div class="fire-demo"><header><a href="#speak" class="back">‹ Вслух</a><span class="tag">Просмотр перехода</span></header><h2>Магическое зеркало</h2>'+sceneHTML+'<div class="eyebrow">'+(chapter?'Глава 2 · Город над облаками':'Глава 1 · Лунный лес')+'</div><p class="prompt">Двенадцать фраз произнесены. Коснись зеркала.</p><button class="primary" id="enter"></button><a class="bare" href="#mirror">К заданию</a></div>';
 const scene=$('scene');
 preparePassage(scene);
 const go=()=>enterPassage(()=>{
  if(chapter){location.hash='#autumn-demo';return}
  cancelAnimationFrame(frame);chapter=1;previewPassage()
 });
 $('enter').textContent='Войти · '+passageName[chapter];$('enter').onclick=go;
 readyPassage(scene,go);animate()
}
