'use strict';
const Museum=(()=>{
 const list=GalleryDeck.catalog;
 const src=i=>'paintings/'+list[i].code+'.webp';
 const miniature=i=>'<img class="oil" alt="'+list[i].ru+'" src="'+src(i)+'">';
 // Only relight existing brushstrokes. The canvas is a masked copy of the
 // unmodified image, blended with screen. No foreground objects or hit effects.
 function animate(canvas,art){
  const image=canvas.previousElementSibling;
  const c=canvas.getContext('2d'),{sin,cos}=Math;
  if(!c)return ()=>{};
  const scale=Math.min(1,840/Math.max(art.width,art.height));
  const W=canvas.width=Math.round(art.width*scale),H=canvas.height=Math.round(art.height*scale);
  const [cx=.5,cy=.4]=art.light||[];
  let last=-100,raf,start=performance.now();
  function paint(now){
   raf=requestAnimationFrame(paint);
   if(now-last<50||!image.complete||!image.naturalWidth||!canvas.isConnected)return;
   last=now;
   const t=(now-start)/1000;
   c.clearRect(0,0,W,H);
   // A broad change in natural light, with soft edges throughout.
   const x=W*(cx+.18*sin(t*.45)),y=H*(cy+.055*cos(t*.57));
   const g=c.createRadialGradient(x,y,0,x,y,.58*Math.min(W,H));
   const strength=.061+.043*sin(t*.86);
   g.addColorStop(0,'rgba(255,255,255,'+strength+')');
   g.addColorStop(.54,'rgba(255,255,255,'+strength*.63+')');
   g.addColorStop(1,'transparent');
   c.fillStyle=g;c.fillRect(0,0,W,H);
   // Narrow bands of reflected light confined to the water in each work.
   for(const [left,top,right,bottom] of art.water||[]){
    const size=(right-left)*W,depth=(bottom-top)*H;
    for(let i=0;i<21;i++){
     const fy=(i+.5)/21;
     const fx=.50+.33*sin(i*4.5+.52*t)+.06*sin(i*7.2-t*.46);
     const weight=.5+.5*sin(t*(1.5+.51*cos(i*8))+i*11);
     const spread=.09+.055*cos(4*i+t*.75);
     c.save();c.translate((left*W)+size*fx,top*H+depth*(fy+.012*sin(i+t*1.5)));
     c.scale(size*spread,Math.max(1,depth*.024));
     const band=c.createRadialGradient(0,0,0,0,0,1);
     band.addColorStop(0,'rgba(255,255,255,'+.40*weight+')');band.addColorStop(1,'transparent');
     c.fillStyle=band;c.fillRect(-1,-1,2,2);c.restore()
    }
   }
   c.globalCompositeOperation='source-in';
   c.drawImage(image,0,0,W,H);
   c.globalCompositeOperation='source-over'
  }
  raf=requestAnimationFrame(paint);
  return ()=>{cancelAnimationFrame(raf);c.clearRect(0,0,W,H)}
 }
 function show(container,i){
  const a=list[i];
  container.className='salon';
  container.innerHTML='<div class="masterArt" style="--ratio:'+a.width/a.height+'">'+miniature(i)+
   '<canvas aria-hidden="true"></canvas></div>'+
   '<div class="plaque"><div class="workTopic">'+a.topic+'</div><h2 lang="tr">'+a.tr+'</h2><p>'+a.ru+'</p><strong>'+a.name+(a.year?' <b>·</b> '+a.year:'')+'</strong></div>'+
   '<div class="viewTools"><button class="toggleArt"></button><button class="bare storyToggle" aria-expanded="false">О картине</button></div>'+
   '<p class="artTip"></p><div class="museumText" hidden><p lang="tr">'+a.story+'</p>'+
   '<button class="readArt">▷ Слушать</button> <button class="translateArt" aria-expanded="false">Перевод</button>'+
   '<p class="ru" hidden>'+a.trans+'</p><p class="artStatus" role="status"></p>'+
   '<p class="credit">'+a.name+' ('+a.dates+'). <a target="_blank" rel="noopener noreferrer" href="'+a.url+'">Wikimedia Commons ↗</a> · Общественное достояние. Анимация LingQuest.</p></div>';
  const el=n=>container.querySelector(n),canvas=el('canvas'),toggle=el('.toggleArt'),text=el('.museumText'),status=el('.artStatus');
  let stop=null,voice=null;
  function set(on){
   stop?.();stop=null;canvas.hidden=!on;
   if(on)stop=animate(canvas,a);
   toggle.textContent=on?'Без анимации':'Оживить картину';
   el('.artTip').textContent=on?'':'Репродукция без эффектов';
  }
  const cancel=()=>{if(voice){voice.onend=voice.onerror=null;voice=null;window.speechSynthesis?.cancel()}};
  toggle.onclick=()=>set(!stop);
  el('.storyToggle').onclick=e=>{
   text.hidden=!text.hidden;e.currentTarget.setAttribute('aria-expanded',String(!text.hidden));
   if(!text.hidden)text.scrollIntoView({block:'nearest'});else cancel()
  };
  el('.translateArt').onclick=e=>{
   const r=el('.ru');r.hidden=!r.hidden;e.currentTarget.setAttribute('aria-expanded',String(!r.hidden));
   if(!r.hidden)r.scrollIntoView({block:'nearest'})
  };
  el('.readArt').onclick=()=>{
   cancel();status.textContent='';
   const fail=()=>{status.textContent='Турецкая озвучка недоступна на этом устройстве.'};
   try{
    const synth=window.speechSynthesis,voices=synth.getVoices(),tr=voices.filter(v=>v.lang.toLowerCase().startsWith('tr'));
    if(voices.length&&!tr.length)return fail();
    voice=new SpeechSynthesisUtterance(a.tr+'. '+a.story);voice.lang='tr-TR';voice.rate=.84;
    if(tr.length)voice.voice=tr.find(v=>v.localService)||tr[0];
    voice.onerror=fail;voice.onend=()=>{voice=null};synth.speak(voice)
   }catch{fail()}
  };
  el('img').onerror=()=>{set(false);toggle.disabled=true;el('.artTip').textContent='Не удалось загрузить картину. Проверь подключение.'};
  set(!matchMedia('(prefers-reduced-motion: reduce)').matches);
  return ()=>{stop?.();cancel()}
 }
 return {show,miniature,src}
})();
