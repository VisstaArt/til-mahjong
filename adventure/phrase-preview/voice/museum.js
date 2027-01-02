'use strict';
const Museum=(()=>{
 const list=GalleryDeck.catalog;
 const src=i=>'paintings/'+list[i].code+'.webp';
 const miniature=i=>'<img class="oil" alt="'+list[i].ru+'" src="'+src(i)+'">';
 // Soft masks in original painting coordinates. Never move people, boats,
 // architectural silhouettes or the frame along with the reflections.
 const skies={
  kule:[[0,0,1,.365]],aksam:[[.15,.06,.96,.434]],
  istanbul:[[.046,.03,.95,.302]],manzara:[[.18,0,.523,.245]],
  iskele:[[.02,.035,.52,.37]],firtina:[[.45,.02,.97,.46]],
  'manzara-istanbul':[[.24,.012,.745,.226]],ezan:[[.25,.015,.93,.24]],
  evler:[[.05,.02,.45,.29]],fistik:[[.53,.04,.954,.272]]
 };
 const reflections={
  kule:[[0,.789,.22,.841],[0,.833,.126,1],[.535,.788,.78,.838],[.765,.855,1,1],[0,.929,1,1]],
  aksam:[[0,.718,.53,1],[.43,.865,1,1],[.751,.71,1,.941]],
  istanbul:[[.439,.718,.742,.78],[.665,.778,.97,.919]],
  karaca:[[.08,.874,.62,.995]], iskele:[[0,.643,1,1],[0,.57,.36,.74]],
  firtina:[[0,.627,.342,1],[.481,.634,1,1],[.12,.74,.89,1]],
  fistik:[[.563,.714,.949,.76]],ezan:[[.377,.576,.689,.626]]
 };
 function animate(canvas,art){
  const image=canvas.previousElementSibling;
  const c=canvas.getContext('2d'),{sin,cos}=Math;
  if(!c)return ()=>{};
  const scale=Math.min(1,960/Math.max(art.width,art.height));
  const W=canvas.width=Math.round(art.width*scale),H=canvas.height=Math.round(art.height*scale);
  const [cx,cy]=art.light||[.5,.4];
  const sea=reflections[art.code]||art.water,sky=skies[art.code];
  const surface=()=>{
   const layer=document.createElement('canvas');
   layer.width=W;layer.height=H;return layer.getContext('2d')
  };
  // Build the feathered edges once. Only the selected painting has layers.
  function mask(regions){
   if(!regions)return;
   const m=surface();
   for(const [x,y,r,b] of regions){
    m.save();m.translate(W*(x+r)/2,H*(y+b)/2);m.scale(W*(r-x)/2,H*(b-y)/2);
    const g=m.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'white');g.addColorStop(.61,'white');g.addColorStop(1,'transparent');
    m.fillStyle=g;m.fillRect(-1,-1,2,2);m.restore()
   }
   return m.canvas
  }
  const skyMask=mask(sky),seaMask=mask(sea);
  const layer=surface(),base=surface();
  const waterStart=sea&&Math.floor(H*Math.min(...sea.map(box=>box[1])));
  const waterEnd=sea&&Math.ceil(H*Math.max(...sea.map(box=>box[3])));
  function composite(stencil){
   layer.globalCompositeOperation='destination-in';
   layer.drawImage(stencil,0,0);
   layer.globalCompositeOperation='source-over';
   c.drawImage(layer.canvas,0,0)
  }
  function clouds(t){
   layer.clearRect(0,0,W,H);
   const drift=W*.042*sin(.375*t),lift=H*.004*sin(t*.58);
   layer.drawImage(base.canvas,drift,lift);
   composite(skyMask)
  }
  // Split wave phases by axis so that a phone only computes trigonometry
  // per row and column. Sample the painted reflections, never the hulls.
  function waterSurface(){
   const top=Math.max(0,waterStart-12),height=Math.min(H,waterEnd+12)-top;
   const pixels=base.getImageData(0,top,W,height).data;
   const result=layer.createImageData(W,height),out=result.data;
   const maskPixels=seaMask.getContext('2d').getImageData(0,top,W,height).data;
   const rough=art.code==='firtina'?1.8:1;
   const sx=new Float32Array(W),cx=new Float32Array(W);
   const sy=new Float32Array(W),cy=new Float32Array(W);
   const sz=new Float32Array(W),cz=new Float32Array(W);
   for(let x=0;x<W;x++){
    const u=x/W;
    const a=19*u+1.2*sin(38*u),b=37*u+.65*sin(84*u),d=85*u+sin(59*u);
    sx[x]=sin(a);cx[x]=cos(a);sy[x]=sin(b);cy[x]=cos(b);sz[x]=sin(d);cz[x]=cos(d)
   }
   return t=>{
    for(let y=waterStart;y<waterEnd;y++){
     const z=y/H,depth=.48+.67*(y-waterStart)/(waterEnd-waterStart);
     const a=178*z-2.15*t,b=321*z+2.95*t,d=508*z-3.67*t;
     const sa=sin(a),ca=cos(a),sb=sin(b),cb=cos(b),sd=sin(d),cd=cos(d);
     for(let x=0,k=(y-top)*W*4;x<W;x++,k+=4){
      if(!maskPixels[k+3])continue;
      const p=sa*cx[x]+ca*sx[x],q=sb*cy[x]-cb*sy[x],r=sd*cz[x]+cd*sz[x];
      const u=Math.min(W-1,Math.max(0,Math.round(x+W*.004*depth*rough*(p+.52*q))));
      const v=Math.min(height-1.01,Math.max(0,y-top+H*.004*depth*rough*(p+.45*q+.22*r)));
      const j=((v|0)*W+u)*4,m=v-(v|0);
      const crest=Math.max(0,.54*p+.32*q+.26*r);
      const gleam=crest**4*76*depth;
      const shadow=1+.075*q+.055*r;
      for(let h=0;h<3;h++){
       const original=pixels[j+h]*(1-m)+pixels[j+h+W*4]*m;
       out[k+h]=original*shadow+gleam*(1-.10*h)
      }
      out[k+3]=maskPixels[k+3]
     }
    }
    layer.clearRect(0,0,W,H);layer.putImageData(result,0,top);
    c.drawImage(layer.canvas,0,0)
   }
  }
  let ripples;
  function daylight(t){
   // A pool of daylight and a soft passing shadow reveal existing pigment.
   // Use a copy of the artwork as the light source so blacks stay dark.
   const sweep=sin(.77*t);
   const x=W*((.5+.68*(cx-.5))+.307*sweep),y=H*(cy+.088*sin(1.16*t));
   layer.clearRect(0,0,W,H);
   layer.save();layer.translate(x,y);layer.rotate(.31);
   layer.scale(.36*W,.65*H);
   const g=layer.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,'rgba(255,255,255,.57)');
   g.addColorStop(.42,'rgba(255,255,255,.32)');
   g.addColorStop(1,'transparent');
   layer.fillStyle=g;layer.fillRect(-1,-1,2,2);layer.restore();
   layer.globalCompositeOperation='source-in';layer.drawImage(canvas,0,0);
   layer.globalCompositeOperation='source-over';
   c.globalCompositeOperation='screen';c.drawImage(layer.canvas,0,0);
   c.globalCompositeOperation='source-over';
   const shade=c.createLinearGradient(x-W*.78,y-H*.11,x+W*.78,y+H*.11);
   shade.addColorStop(0,'rgba(13,19,42,.155)');shade.addColorStop(.49,'transparent');
   shade.addColorStop(1,'rgba(13,19,42,.13)');
   c.fillStyle=shade;c.fillRect(0,0,W,H)
  }
  let last=-100,raf,start;
  function paint(now){
   if(!canvas.isConnected)return;
   raf=requestAnimationFrame(paint);
   if(now-last<32||!image.complete||!image.naturalWidth||document.hidden)return;
   if(start===undefined){start=now;base.drawImage(image,0,0,W,H)}
   last=now;
   const t=(now-start)/1000;
   c.drawImage(base.canvas,0,0);
   if(skyMask)clouds(t);
   if(seaMask){ripples??=waterSurface();ripples(t)}
   daylight(t)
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
   toggle.textContent=on?'Показать оригинал':'Оживить картину';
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
