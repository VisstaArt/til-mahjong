'use strict';
function galleryPage(host){
 const tour=GalleryDeck.create(host.material,host.story,host.sample);
 const {questions,work}=tour;
 let at=0,misses=0,conserve=null;
 const sheet=n=>{
  const x=n%4,y=Math.floor(n%16/4);
  return 'background-image:url(paintings/room'+Math.floor(n/16)+'.webp);background-size:424% 424%;background-position:'+100*(x*106+3)/324+'% '+100*(y*106+3)/324+'%'
 };
 const frameArt=Museum.miniature;
 const label=n=>Number.isInteger(n)?GalleryDeck.captions[n]:n;
 function mount(){
  app.className='pinakothek';
  app.innerHTML='<header><small class="tag">Зал '+(work+1)+' / '+GalleryDeck.works.length+'</small><button class="bare" id="myArt">Мои картины · '+GalleryDeck.owned().length+'</button></header><div class="museumBody"></div>';
  $('myArt').onclick=album;
  closeExhibit=()=>{conserve?.();app.classList.remove('pinakothek')};
  draw()
 }
 const body=()=>app.querySelector('.museumBody');
 function album(){
  stopAudio();clearTimeout(advanceTimer);
  const modal=$('modal'),collected=GalleryDeck.owned();
  modal.className='artArchive';
  let release;
  const bye=()=>{release?.();release=null};
  const head=text=>{modal.innerHTML='<header><strong>'+text+'</strong><button class="bare">Закрыть</button></header>';modal.querySelector('button').onclick=()=>modal.close()};
  function list(){
   bye();head('Мои картины · '+collected.length+' / '+GalleryDeck.works.length);
   const grid=document.createElement('div');grid.className='miniArchive';modal.append(grid);
   if(!collected.length)grid.innerHTML='<p>Пройди первый зал, чтобы сохранить картину в этом браузере.</p>';
   for(const i of collected){
    const b=control(grid,'',()=>{
     head(GalleryDeck.works[i][1]);
     const stage=document.createElement('div');modal.append(stage);
     release=Museum.show(stage,i);
     control(modal,'‹ Все картины',list).className='bare'
    });
    b.setAttribute('aria-label',GalleryDeck.works[i][1]+' · '+GalleryDeck.catalog[i].topic);b.innerHTML='<span>'+frameArt(i)+'</span>'+GalleryDeck.works[i][1]+'<small>'+GalleryDeck.catalog[i].topic+'</small>';b.querySelector('img').loading='lazy'
   }
  }
  modal.onclose=()=>{bye();modal.className=''};list();modal.showModal()
 }
 function draw(){
  stopAudio();window.scrollTo(0,0);
  const item=questions[at];q=item.line;heard=false;solved=false;
  const visual=item.kind==='image',sign=typeof item.target==='string';
  body().innerHTML='<div class="artLead"><div><h2></h2></div><span id="artCount"></span></div>'+
   '<div class="artProgress">'+frameArt(work)+'<div class="screens"></div></div>'+
   '<p class="prompt">'+(visual?(sign?'Послушай и выбери ответ.':'Какая картина подходит к фразе?'):'Выбери подпись по смыслу фразы.')+'</p>'+
   '<div class="row"><button class="primary" id="play">▶ Послушать</button><button id="slow">Медленно</button></div>'+
   '<div id="artTask"></div><div id="artAnswer" hidden><strong lang="tr"></strong><p></p></div>'+
   '<p role="status" id="feedback"></p><button class="bare" id="revealTR">Показать фразу</button><button class="primary" id="next" hidden></button>';
  body().querySelector('h2').textContent=host.material.title;
  const count=()=>{$('artCount').textContent=at+' / '+questions.length};count();
  const art=GalleryDeck.catalog[work],ratio=art.width/art.height;
  const frame=body().querySelector('.artProgress'),screens=frame.querySelector('.screens');
  frame.style.setProperty('--ratio',ratio);
  frame.style.setProperty('--cols',questions.length===6?(ratio>1?3:2):questions.length===4?2:questions.length);
  for(let i=0;i<questions.length;i++){
   const strip=document.createElement('i');
   if(i<at)strip.className='lifted';
   screens.append(strip)
  }
  const task=$('artTask');task.className=visual?'sceneChoices':'captionChoices';
  if(!visual){
   const v=document.createElement('i');v.className='vignette';v.style.cssText=sheet(item.scene);v.setAttribute('aria-hidden','true');task.append(v)
  }
  const panel=$('artAnswer');
  panel.querySelector('strong').textContent=q[0];
  $('play').onclick=()=>play(.85);$('slow').onclick=()=>play(.58);
  $('revealTR').onclick=()=>{
   heard=true;panel.hidden=false;$('revealTR').hidden=true;notice('');
   if(visual)task.classList.add('withHints')
  };
  let slipped=false;
  for(const value of item.choices){
   const b=control(task,'',btn=>{
    if(!ready())return;
    if(item.target!==value){
     if(!slipped){slipped=true;misses++;host.rateLine(q[0],false)}
     btn.disabled=true;btn.classList.add('missed');
     notice((visual?'Здесь — '+label(value)+'. ':'')+'Послушай ещё раз или открой фразу.',true);
     return
    }
    solved=true;stopAudio();if(!slipped)host.rateLine(q[0],true);
    btn.classList.add('matched');for(const el of task.querySelectorAll('button'))el.disabled=true;
    screens.children[at].className='lifted';at++;count();
    panel.hidden=false;panel.querySelector('p').textContent=q[1];
    $('revealTR').hidden=true;notice(at===questions.length?'Harika! Картина открыта.':'Doğru! Открыт фрагмент '+at+' из '+questions.length);
    $('next').hidden=false;$('next').textContent=at===questions.length?'Оживить картину →':'Дальше →';
    $('next').onclick=()=>{clearTimeout(advanceTimer);if(at===questions.length)finish();else draw()};
    // Replaying the model or opening the archive cancels the timed advance.
    advanceTimer=setTimeout($('next').onclick,Math.max(2900,q[0].length*74));
    const bottom=$('next').getBoundingClientRect().bottom;
    if(bottom>innerHeight)$('next').scrollIntoView({block:'nearest'})
   });
   if(!visual)b.textContent=value;
   else if(Number.isInteger(value)){
    b.innerHTML='<i style="'+sheet(value)+'"></i><span>'+label(value)+'</span>';
    b.setAttribute('aria-label',label(value))
   }else if(value.includes(':')){
    const [h,m]=value.split(':').map(Number);
    b.className='clockChoice';b.setAttribute('aria-label',value);
    b.innerHTML='<i><u style="transform:rotate('+(h*30+m/2)+'deg)"></u><u style="transform:rotate('+(m*6)+'deg)"></u></i><span>'+value+'</span>'
   }else {b.className='currency';b.textContent=value}
  }
  if(auto)play(.85)
 }
 function finish(){
  clearTimeout(advanceTimer);stopAudio();window.scrollTo(0,0);tour.finish();
  $('myArt').textContent='Мои картины · '+GalleryDeck.owned().length;
  body().innerHTML='<div class="tag">Tebrikler! · Зал пройден</div><div id="masterpiece"></div>'+
   '<p class="artMeta"></p><button class="primary" id="finish">К награде →</button>';
  body().querySelector('.artMeta').textContent='С первого раза · '+(questions.length-misses)+' из '+questions.length+(host.sample?' · Пробная игра':' · Сохранено в «Мои картины»');
  conserve=Museum.show($('masterpiece'),work);
  host.win();$('finish').onclick=()=>host.leave()
 }
 mount()
}
