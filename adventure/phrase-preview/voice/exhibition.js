'use strict';
function galleryPage(host){
 const tour=GalleryDeck.create(host.material,host.story,host.sample);
 const {questions,work}=tour;
 let at=0,misses=0,conserve=null;
 const sheet=(n,full=false)=>{
  if(full&&n===12)return 'background:url(../coast.webp) center / cover';
  const f=full?'collection'+Math.floor(n/6):'room'+Math.floor(n/16);
  const x=full?n%2:n%4,y=full?Math.floor(n%6/2):Math.floor(n%16/4);
  const w=full?2:4,h=full?3:4;
  // Bleed the picture into its brass frame so a neighbouring panel never shows.
  return 'background-image:url(paintings/'+f+'.webp);background-size:'+w*106+'% '+h*106+'%;background-position:'+100*(x*106+3)/(w*106-100)+'% '+100*(y*106+3)/(h*106-100)+'%'
 };
 const frameArt=i=>'<i class="oil" style="'+sheet(i,true)+'"></i>';
 const label=n=>Number.isInteger(n)?GalleryDeck.captions[n]:n;
 const title=(i=work)=>'<h2 lang="tr">'+GalleryDeck.works[i][0]+'</h2><p>'+GalleryDeck.works[i][1]+'</p>';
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
     release=illuminate(stage,i,sheet);
     control(modal,'‹ Все картины',list).className='bare'
    });
    b.innerHTML='<span>'+frameArt(i)+'</span>'+GalleryDeck.works[i][1]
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
  const screens=body().querySelector('.screens');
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
  body().innerHTML='<div class="tag">Tebrikler! · Зал пройден</div>'+title()+'<div id="masterpiece"></div>'+
   '<p class="artTip">Коснись картины, чтобы оживить её.</p><p class="artMeta"></p><button class="primary" id="finish">К награде →</button>';
  body().querySelector('.artMeta').textContent='С первого раза · '+(questions.length-misses)+' из '+questions.length+(host.sample?' · Пробная игра':' · Сохранено в «Мои картины»');
  conserve=illuminate($('masterpiece'),work,sheet);
  host.win();$('finish').onclick=()=>host.leave()
 }
 mount()
}
// Original paintings with a separate, interactive layer of light, steam, rain or petals.
function illuminate(target,index,sheet){
 if(index===12)return livingPicture(target);
 target.className='masterArt';target.style.cssText=sheet(index,true);
 target.innerHTML='<canvas tabindex="0" role="button" aria-label="Оживить картину" width="810" height="360"></canvas>';
 const canvas=target.firstChild,c=canvas.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const {sin,cos,PI,random}=Math;
 const seeds=Array.from({length:86},()=>[random(),random(),random(),random()]);
 let raf=0,start=performance.now(),last=-100,hit=null,dead=false;
 function glow(x,y,r,a){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#fffce4');g.addColorStop(.21,'#ffdd87a8');g.addColorStop(1,'#ffbe4400');
  c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function paint(t){
  if(dead)return;
  if(t-last<32&&!reduced){raf=requestAnimationFrame(paint);return}
  last=t;const s=(t-start)/1000;
  c.clearRect(0,0,810,360);c.save();c.globalCompositeOperation='lighter';
  for(let k=0;k<seeds.length;k++){
   const [x,y,u,v]=seeds[k],wave=.5+.5*sin(s*(1+u*2)+y*62);
   if(index===6){
    const px=(x*950+950-(s*96)%950)%950-35,py=(y*440+s*(250+u*140))%440-45;
    c.globalAlpha=.13+v*.36;c.strokeStyle='#baeaff';c.lineWidth=.6+u;c.beginPath();c.moveTo(px,py);c.lineTo(px-4,py+16);c.stroke();
    if(k<12)glow(x*800,300+y*54,9+wave*10,wave*.36)
   }else if(index===2&&k<19||index===11&&k<33){
    const l=(v+s*.24)%1;
    glow((index===2?318+30*x:x*810)+sin(9*l+u*4+s)*18,(index===2?137:348)-l*143,10+l*30,.12*sin(PI*l))
   }else if((index===1||index===10)&&k<15){
    c.save();c.globalCompositeOperation='source-over';c.globalAlpha=.8;
    c.fillStyle=index===1?'#cb3732':'#d4aeff';c.translate(x*780+34*sin(u*3+s*1.6),(v*400+s*(20+u*20))%400-20);c.rotate(v*10+s);
    c.beginPath();c.ellipse(0,0,3+3*u,1.7+u,0,0,PI*2);c.fill();c.restore()
   }else if(index===7||index===11||index===2){
    const py=280+y*70;c.globalAlpha=wave*.50;c.fillStyle='#ffe9b9';c.fillRect(810*x+sin(u*10+s)*6,py,2+u*15,1.2)
   }else if(index===4){
    const a=s*.28+u*6.28,r=24+v*296;
    glow(415+1.43*r*cos(a),218+r*sin(a),2+wave*5,.55*wave)
   }else if(index===3||index===8||index===5||index===1||index===10){
    glow(810*x,360*((y+1-(s*.04)%1)%1),2+u*6,wave*.6)
   }else if(k<37)glow(x*810,(index===9?145:205)+v*107,3+u*11,.58*wave)
  }
  if(index===5)for(const [x,y] of [[85,64],[236,36],[402,95],[632,62]])glow(x,y,43,.32+sin(s*2+x)*.15);
  if(index===0)glow(299,133,40,.43+.24*sin(s*2));
  if(index===3)glow(560,136,100,.19+sin(s*.8)*.13);
  if(hit){
   const age=(t-hit.t)/1000;
   if(age>2)hit=null;
   else for(const [x,y,u] of seeds){
    const a=2*PI*x,r=(1-Math.exp(-2*age))*(20+y*145);
    glow(hit.x+r*cos(a),hit.y+r*sin(a)+33*age*age,3+u*8,(1-age*.5)*.82)
   }
  }
  c.restore();
  if(!reduced)raf=requestAnimationFrame(paint)
 }
 function touch(e){
  const box=canvas.getBoundingClientRect();
  hit={x:e.clientX?(e.clientX-box.left)*810/box.width:405,y:e.clientY?(e.clientY-box.top)*360/box.height:180,t:performance.now()};
  if(reduced){paint(hit.t+300)}
 }
 canvas.onclick=touch;canvas.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();touch(e)}};
 paint(start);
 return ()=>{dead=true;cancelAnimationFrame(raf)}
}
