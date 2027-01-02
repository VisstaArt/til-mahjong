'use strict';
// All coordinates refer to the original full image. The canvas never draws or
// transforms the painting. Only the separate lighting and foreground move.
const Museum=(()=>{
 const list=GalleryDeck.catalog;
 const src=i=>'paintings/'+list[i].code+'.webp';
 const miniature=i=>'<img class="oil" alt="'+list[i].ru+'" src="'+src(i)+'">';
 function animate(canvas,art){
  const c=canvas.getContext('2d'),{sin,cos,PI,exp,pow}=Math,TAU=2*PI;
  const ratio=art.width/art.height,W=canvas.width=Math.round(960*Math.min(1,ratio)),H=canvas.height=Math.round(W/ratio),U=Math.min(W,H)/500;
  const code=art.code,water=code==='kule'||code==='istanbul',forest=code==='orman'||code==='karaca';
  const rnd=i=>(sin(i*3141.23+84)*13333%1+1)%1;
  const dots=Array.from({length:130},(_,i)=>[rnd(4*i),rnd(4*i+1),rnd(4*i+2),rnd(4*i+3)]);
  let raf=0,last=0,start=performance.now(),hit=null,t=0;
  const gold='255,211,114',sun='255,244,187',white='255,255,246';
  function glow(x,y,r,a,col=gold){
   if(a<=0||r<=0)return;
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,'rgba('+col+','+Math.min(1,a)+')');g.addColorStop(.33,'rgba('+col+','+(a*.53)+')');g.addColorStop(1,'rgba('+col+',0)');
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  function sparkle(x,y,k,a){
   glow(x,y,14*k,a*.68);glow(x,y,3*k,a,white);
   c.save();c.translate(x,y);c.rotate(.27);c.fillStyle='rgba(255,254,222,'+a+')';
   for(const s of [1,.68]){
    c.beginPath();c.moveTo(-.92*k,0);c.lineTo(0,-10*k*s);c.lineTo(.92*k,0);c.lineTo(0,10*k*s);c.fill();c.rotate(PI/2)
   }c.restore()
  }
  function shaft(x,y,angle,len,w,k){
   c.save();c.translate(x*W,y*H);c.rotate(angle);
   for(let j=0;j<6;j++){
    c.save();c.rotate((j-2.5)*.072+.043*sin(.52*t+j*.6));
    const r=w*(j%2?.34:1),g=c.createLinearGradient(0,0,0,len);
    g.addColorStop(0,'rgba(255,238,175,'+k+')');g.addColorStop(1,'rgba(255,223,139,0)');
    c.fillStyle=g;c.beginPath();c.moveTo(-r*.1,0);c.lineTo(r*.1,0);c.lineTo(r,len);c.lineTo(-r,len);c.fill();c.restore()
   }c.restore()
  }
  function leaf(x,y,s,r,alpha,v){
   c.save();c.translate(x,y);c.rotate(r);c.scale(s*(.3+.7*Math.abs(cos(r))),s);
   c.globalAlpha=alpha;c.fillStyle=v<.4?'#b48736':v<.7?'#e8be5d':'#899745';
   c.beginPath();c.moveTo(0,-8);c.quadraticCurveTo(8,2,0,8);c.quadraticCurveTo(-7,0,0,-8);c.fill();
   c.strokeStyle='#ffe69e';c.lineWidth=.6;c.beginPath();c.moveTo(0,9);c.lineTo(0,-5);c.stroke();c.restore()
  }
  function gulls(){
   for(let i=0;i<4;i++){
    let x=(((t/16+i*.081+.09)%1)*1.4-.21)*W,y=H*(.19+.043*sin(1.1+t*.64+i*.52)+i*.038);
    const wing=sin(t*4.8+i)*5;
    c.save();c.translate(x,y);c.scale(U*(.9-i*.1),U*(.9-i*.1));c.fillStyle='#594c42';c.strokeStyle='#fff7dc';c.lineWidth=1.6;
    c.beginPath();c.moveTo(-14,wing);c.quadraticCurveTo(-6,wing-4,0,1);c.quadraticCurveTo(6,wing-4,14,wing);c.quadraticCurveTo(7,wing-1,0,4);c.quadraticCurveTo(-7,wing-1,-14,wing);c.fill();c.stroke();c.restore()
   }
  }
  function ripple(x,y,life,max){
   for(let j=0;j<3;j++){
    const f=life-j*.13;if(f<=0||f>=1)continue;
    c.strokeStyle='rgba(255,243,181,'+(.88*(1-f))+')';c.lineWidth=1.35*U;
    c.beginPath();c.ellipse(x,y,max*f,max*f*.23,0,0,TAU);c.stroke()
   }
  }
  function petals(){
   for(let i=0;i<14;i++){
    const [x,y,v,z]=dots[i],f=(t*(.085+.064*v)+y)%1;
    leaf(W*(.03+.92*x+.068*sin(t*2+z*8)+f*.08),H*(1.1*f-.06),U*(.45+v*.65),t*(1+v)+z*9,.89*sin(f*PI),v)
   }
  }
  function butterfly(x,y,s){
   c.save();c.translate(x,y);c.rotate(.3*sin(t*3)+.34);c.scale(s,s);
   for(const sign of [-1,1]){
    c.save();c.scale(sign*(.56+.43*sin(t*13)),1);c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(26,-32,29,-12,13,2);c.bezierCurveTo(17,17,5,17,0,1);
    c.fillStyle='#ffda82';c.fill();c.strokeStyle='#6b3b17';c.lineWidth=1.1;c.stroke();
    c.fillStyle='#a35027';c.beginPath();c.ellipse(12,-6,6,2,-.8,0,TAU);c.fill();c.restore()
   }
   c.strokeStyle='#4a2b17';c.lineWidth=2;c.beginPath();c.moveTo(0,-8);c.lineTo(0,8);c.stroke();c.restore()
  }
  function paint(now){
   raf=requestAnimationFrame(paint);
   if(now-last<32)return;
   last=now;t=(now-start)/1000;
   const age=hit?(now-hit.at)/1000:10,k=age<3?sin(PI*pow(age/3,.56)):0;
   c.clearRect(0,0,W,H);c.save();
   c.globalCompositeOperation='screen';
   if(water){
    const tower=code==='kule',left=tower?0:.44,sky=tower?.73:.704;
    glow(W*(tower?.21:.78),H*sky,W*.28,.21+.07*cos(t));
    for(const [a,b,v,z] of dots){
     const x=left+(1-left)*a+.012*sin(t*2+80*b),y=sky+b*(1-sky)*.93;
     if(tower&&x>.12&&x<.74&&y>.807&&y<.94||!tower&&x<.68&&y>.79)continue;
     const l=pow(.5+.5*sin(t*(1.7+z*3)+v*73),4);
     c.fillStyle='rgba(255,242,179,'+l*.9+')';c.beginPath();c.ellipse(W*x,H*y,(3+b*12)*U*l,(.6+b)*U,.018*sin(t+z),0,TAU);c.fill();
     if(z>.84)glow(W*x,H*y,10*U,l*.68,sun)
    }
    if(tower)glow(.595*W,.59*H,26*U,.53+.39*sin(t*2));
    ripple(W*(tower?.84:.78),H*(tower?.9:.844),(t*.32)%1,61*U);
   }else if(forest||code==='manzara'||code==='gezinti'){
    let deer=code==='karaca',walk=code==='gezinti';
    shaft(deer?.44:walk?.74:.55,deer?.2:0,.28,H*1.04,W*.17,.12+.041*sin(t));
    glow((.48+.1*sin(t*.6))*W,H*(deer?.55:.27),W*.34,.25+.08*cos(t));
    if(deer)ripple(.605*W,.885*H,(t*.42)%1,88*U)
   }else if(code==='kahve'||code==='kaplumbaga'||code==='emir'){
    const coffee=code==='kahve',candle=code==='emir',x=candle?.056:coffee?.16:.24,y=candle?.124:coffee?.33:.68;
    shaft(x,y,coffee?-1.04:candle?-1.07:-1.72,W*.93,W*.29,.12+k*.23);
    glow(x*W,y*H,W*.46,.31+.08*sin(t*1.4)+k*.38);
    if(candle){
     const X=x*W,Y=y*H;glow(X,Y,.145*W,.6+.17*sin(t*9)+.08*cos(t*16));
     c.fillStyle='#ffed96';c.beginPath();c.ellipse(X,Y,U*4,U*(12+sin(t*11)+k*8),.16*sin(7*t),0,TAU);c.fill();glow(X,Y,8*U,.98,white)
    }
    if(coffee)for(let j=0;j<3;j++)for(let i=0;i<26;i++){
     const f=i/26;glow(W*(.58+.022*sin(f*9-t*2+j*.77)*(1+f)),H*(.508-.175*f),U*(3+13*f),.13*sin(PI*f),white)
    }
   }else if(code==='muzik'){
    for(const [x,y,phase] of [[.25,.447,0],[.41,.78,1.8]]){
     const f=((t+phase)%3.6)/3.6;
     glow(W*x,H*y,W*.3,.46*pow(1-f,2));for(let j=0;j<3;j++){
      let q=f-.07*j;if(q<=0)continue;
      c.strokeStyle='rgba(255,225,153,'+(.67*(1-q)**2)+')';c.lineWidth=1.4*U;
      c.beginPath();c.arc(W*x,H*y,W*(.09+.47*q),0,TAU);c.stroke()
     }
    }
    const f=.5+.5*sin(2.6*t);sparkle(W*(.3+.49*f),H*(.42-.17*f),1.2*U,.95);
    for(let i=0;i<8;i++)glow(W*.938,H*(.045+.069*i),21*U,.62*pow(.5+.5*cos(i-t*3),4))
   }else{
    const mimosa=code==='mimoza',fruit=code==='meyve';
    const buds=mimosa?[[.68,.55],[.8,.66],[.68,.78],[.92,.69]]:fruit?[[.38,.45],[.52,.61],[.68,.62],[.28,.59]]:[[.32,.19],[.48,.36],[.32,.48],[.68,.45],[.5,.56]];
    for(const [i,[x,y]] of buds.entries()){
     const light=pow(.5+.5*cos(t*1.7-i*1.47),3);
     glow(W*x,H*y,U*(mimosa?62:127),.44*light+.04);
     sparkle(W*x+sin(t*.82+i)*11*U,H*y+cos(t+i)*7*U,1.36*U,light)
    }
    shaft(.22,0,-.56,H*.99,W*.17,.07)
   }
   if(!water){
    const fire=code==='karaca',mimosa=code==='mimoza';
    for(let i=0;i<(fire?74:38);i++){
     let [x,y,z,v]=dots[i];let f=(t*(.04+.073*v)+y)%1;
     let X=W*(x+.042*sin(z*37+t*1.28)),Y=H*(1-f);
     if(mimosa){X=W*(.59+.45*x-.14*f);Y=H*(.64+.21*z-.34*f)}
     const a=sin(f*PI)*pow(.5+.5*sin(t*2.7+62*v),2);
     glow(X,Y,U*(fire?16:8),a*(fire?.64:.42));glow(X,Y,(1.7+v*2)*U,a,sun)
    }
   }
   c.restore();
   if(water||code==='manzara')gulls();
   if(['manzara','orman','gezinti'].includes(code))petals();
   if(code==='cicek'||code==='orman')butterfly(W*(.49+.29*sin(t*.87)),H*(.38+.15*sin(t*1.52)+.041*cos(t*4)),U*.98);
   if(k){
    const {x,y}=hit;
    if(water)ripple(x,y,age/2.5,W*.37);
    else if(code==='cicek')butterfly(x+sin(age*4)*34*U,y-age*62*U,k*U*1.4);
    else if(code==='muzik'){
     for(let j=0;j<4;j++){let f=(age-j*.1)/1.8;if(f<0||f>1)continue;c.strokeStyle='rgba(255,224,147,'+(1-f)+')';c.lineWidth=U*2;c.beginPath();c.arc(x,y,W*.47*f,0,TAU);c.stroke()}
    }else if(['manzara','orman','gezinti'].includes(code)){
     for(const [a,b,v] of dots.slice(0,12))leaf(x+W*age*.22*(a-.25)+sin(age*3+v*5)*age*28*U,y+H*age*(.15*b+.07)-sin(age*1.65)*.13*H,U*(v+.65),age*3+v*7,k,a)
    }else{
     glow(x,y,W*.23,.41*k);
     for(const [a,b,v] of dots.slice(0,28)){
      const r=W*(1-exp(-age*1.45))*.35*v;
      sparkle(x+r*cos(a*TAU),y+r*sin(a*TAU)-age*24*U,(.2+b)*U,k*.92)
     }
    }
   }
  }
  function touch(e){
   const b=canvas.getBoundingClientRect();
   hit={x:e.clientX?(e.clientX-b.left)*W/b.width:W*.5,y:e.clientY?(e.clientY-b.top)*H/b.height:H*.52,at:performance.now()}
  }
  canvas.onclick=touch;canvas.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();touch(e)}};
  if(code==='meyve')canvas.onpointermove=touch;
  raf=requestAnimationFrame(paint);
  return ()=>{cancelAnimationFrame(raf);canvas.onpointermove=canvas.onclick=canvas.onkeydown=null;c.clearRect(0,0,W,H)}
 }
 function show(container,i){
  const a=list[i];
  container.className='salon';
  container.innerHTML='<div class="masterArt" style="--ratio:'+a.width/a.height+'">'+miniature(i)+
   '<canvas tabindex="0" role="button" aria-label="'+a.hint+'"></canvas></div>'+
   '<div class="plaque"><h2 lang="tr">'+a.tr+'</h2><p>'+a.ru+'</p><strong>'+a.name+' <b>·</b> '+a.year+'</strong></div>'+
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
   el('.artTip').textContent=on?a.hint:'Репродукция без эффектов';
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
