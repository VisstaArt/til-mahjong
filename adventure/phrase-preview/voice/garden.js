'use strict';
const autumnFalls=[[803,124,41,200],[876,153,49,230],[732,224,59,280],[838,238,49,282]];
const autumnFlowers=[[416,343,.39],[771,385,.49],[98,389,.64],[625,412,.59],[916,420,.56],[769,459,.95]];
const gardenTitles=['Сад спит под луной','По скалам побежала вода','На воде появилась лунная дорожка','Под ветвями зажглись светлячки','В глубине пруда раскрылась первая лилия','Проснулся второй цветок','Распустился третий бутон','Раскрылась четвёртая лилия','Пятый цветок потянулся к свету','Раскрылся большой лотос','Из лотоса выпорхнула бабочка','К ней подлетела вторая бабочка','Весь сад проснулся'];
function gardenTitle(n){
 if(chapter===1){
  if(!n)return 'Янтарное озеро ждёт пробуждения';
  if(n===2)return 'Солнце осветило озеро';
  if(n===3)return 'Над озером закружились листья'
 }
 return gardenTitles[n]
}
function drawGarden(c,n,t,age){
 const autumn=chapter===1;
 c.save();c.shadowBlur=0;c.globalCompositeOperation='source-over';
 const {sin,cos,PI}=Math,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
 const step=(k,delay=0,duration=2)=>n>k?1:n<k?0:ease((age-delay)/duration);
 function oval(x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()
 }
 function glow(x,y,r,color,power){
  if(power<=0)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=power;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function star(x,y,r){
  c.fillStyle='#fffad8';c.beginPath();
  for(let i=0;i<8;i++){const a=PI*i/4,d=i%2?r*.13:r;c.lineTo(x+d*cos(a),y+d*1.45*sin(a))}
  c.fill()
 }
 // Project each petal from a ring of hinges. The outer corolla opens first.
 function flower(x,y,s,k,delay,warm){
  const open=step(k,delay+.25,2.25),grown=step(k,delay,.85);
  if(!grown)return;
  c.save();c.translate(x,y+1.8*sin(t*1.4+x));c.scale(s*grown,s*grown);
  oval(0,2,42+80*open,11,'#04221bb0');
  glow(0,-32,146,'#ffaf37',.04+open*.22);
  for(let r=0;r<3;r++){
   const count=12-r*2,spread=step(k,delay+.28*r,1.65);
   for(let j=0;j<count;j++){
    const a=2*PI*j/count+r*.46+.12,front=sin(a),width=1-.36*Math.abs(cos(a));
    const len=(92+spread*(39-r*37))*(1+.045*cos(j*17+r));
    const dx=len*cos(a)*(.16+.84*spread),dy=-len*(.94-spread*(.78-r*.29))+(spread*.3+.04)*front*len;
    const bx=cos(a)*(10+spread*12),by=front*6-r*6;
    const w=(26+13*spread)*width,px=w*(1-.28*front),py=w*front*(.35+.35*spread);
    const p=new Path2D();p.moveTo(bx,by);
    p.bezierCurveTo(bx+dx*.23-px,by+dy*.16-py,bx+dx*.76-px,by+dy*.68-py,bx+dx,by+dy);
    p.bezierCurveTo(bx+dx*.78+px,by+dy*.57+py,bx+dx*.29+px,by+dy*.42+py,bx,by);
    const g=c.createLinearGradient(bx,by,bx+dx,by+dy);
    g.addColorStop(0,open>.2?'#ffad30':'#477373');
    g.addColorStop(.28,warm?'#e79f43':'#95c0c4');
    g.addColorStop(.57,warm?(j%2?'#f6daae':'#c5a592'):(j%2?'#d8ecec':'#9fb0c7'));
    g.addColorStop(.83,warm?'#fff3d9':'#effaff');g.addColorStop(1,'#fffbea');
    c.save();c.globalAlpha*=.62+.3*open;c.fillStyle=g;c.fill(p);c.lineWidth=1.25;c.strokeStyle='#fffbe5';c.stroke(p);
    c.clip(p);c.strokeStyle='#8251705c';c.lineWidth=.8;
    for(let u=-2;u<=2;u++){
     c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(bx+dx*.5+u*px*.32,by+dy*.46+u*py*.38,bx+dx,by+dy);c.stroke()
    }
    c.restore()
   }
  }
  if(open){
   c.globalAlpha*=open;glow(0,-28,61,'#ff9b15',.33);
   for(let j=0;j<38;j++){
    const u=cos(j*2.4)*34,v=-20-24*Math.abs(sin(j*6.21))-4*sin(t+j);
    c.lineWidth=1.5;c.strokeStyle='#ffb627';c.beginPath();c.moveTo(0,-8);c.quadraticCurveTo(u*.9,-13,u,v);c.stroke();
    oval(u,v,2,3,'#fff7ab')
   }
   glow(0,-28,33,'#ffd85b',.44);
   for(let i=0;i<6;i++)star(65*sin(8*i+x),-28-35*cos(3*i+x),1+4*(.5+.5*sin(3*t+i))**5)
  }
  c.restore()
 }
 // A darkened rock face lights up from the crest to the pool. After the
 // first response the spray recedes so it won't compete with later events.
 const fills=step(1,0,1.9),focus=n===1?1-step(1,1.55,1.4):0;
 const streams=autumn?autumnFalls:[[480,208,52,258],[596,148,67,258],[758,176,122,258],[789,85,59,153],[924,76,34,149]];
 for(const [x,y,w,end] of streams){
  c.save();
  if(fills<1){
   const g=c.createRadialGradient(x+w/2,y+(end-y)*.5,0,x+w/2,y+(end-y)*.5,Math.max(w,end-y));
   g.addColorStop(0,'#031b2aee');g.addColorStop(1,'#00162900');
   c.fillStyle=g;c.globalAlpha=1-fills;c.fillRect(x-145,y-145,w+290,end-y+290)
  }
  if(!n){c.restore();continue}
  const level=step(1,(y-60)/193,.98);
  c.globalCompositeOperation='lighter';
  glow(x+w*.5,end,w,'#80e9ff',level*(.13+.37*focus));
  for(let i=0;i<52;i++){
   const a=(t*(.83+i%6*.07)+i*.617)%1,X=x+(i*.382%1)*w+11*(1-a)**4,Y=y+(end-y)*a*a;
   c.globalAlpha=(.16+.53*focus)*ease((level-a)*5)*sin(PI*a);
   c.strokeStyle='#bdeeff';c.lineWidth=1.1+i%2;
   c.beginPath();c.moveTo(X,Y);c.lineTo(X-3*(1-a),Y+4+13*a);c.stroke();
   c.globalAlpha=level*(.14+.53*focus)*sin(a*PI);
   oval(x+w*((i*.618)%1)+13*sin(i*5+a*2),end-sin(a*PI)*(9+i%13),1.6,1.5,'#d0faff')
  }
  c.restore()
 }
 const moon=step(2,0,2.2),mx=autumn?260:627;
 if(moon){
  glow(mx,autumn?77:32,127,autumn?'#ffca6d':'#c4ecff',moon*.67);
  for(let i=0;i<135;i++){
   const v=i/135,x=mx+(19+79*v)*sin(i*36.2)+6*sin(t*1.5+i),y=(autumn?277:264)+v*236;
   c.globalAlpha=ease((moon-v)*9)*(.32+.23*sin(t*2+i))*(n===2?1:.44);
   oval(x,y,4+16*v,.64+v,autumn?'#ffedac':'#cafbff')
  }
  c.globalAlpha=1
 }
 for(let i=0;i<42;i++){
  c.globalAlpha=fills*(.1+.09*cos(2*t+i));
  oval(512+sin(i*243)*140+9*sin(t+i),271+i*4.6,7+i%10,.75,'#bdffff')
 }
 c.globalAlpha=1;
 const locations=autumn?autumnFlowers:[[786,321,.42],[66,351,.45],[890,350,.74],[310,391,.51],[399,421,.56],[155,427,1]];
 for(const [i,[x,y,s]] of locations.entries()){
  const stage=i+4;
  if(n===stage&&age<3.3){
   // First the glint lands, then rings spread and the bud unfolds.
   const drop=step(stage,0,.54),a=step(stage,.26,2.65);
   glow(x,y-108*(1-drop),66,'#ffc453',(.4+.6*drop)*(1-a));
   star(x,y-108*(1-drop),13*(1-a));
   for(const delay of [0,.21]){
    const r=Math.max(0,a-delay);
    c.globalAlpha=(1-a)*.78;c.strokeStyle='#ffe1a0';c.lineWidth=1.7;
    c.beginPath();c.ellipse(x,y,147*r,26*r,0,0,2*PI);c.stroke()
   }
   c.globalAlpha=1
  }
  flower(x,y,s,stage,.4,autumn?i%2===0:i%2!==0)
 }
 function butterfly(i,x0,y0,x,y,size,k,gold){
  const fly=step(k,i*.055,2.7);if(!fly)return;
  const a=t*.77+i*8;
  x=x0+(x+107*sin(a)-x0)*fly;
  y=y0+(y+47*sin(a*1.7)+13*cos(t*2.5)-y0)*fly-50*sin(PI*fly);
  glow(x,y,size*81,gold?'#ffac35':'#59eaff',.34);
  c.save();c.translate(x,y);c.rotate(.6*cos(a)-.24);c.scale(size*Math.min(1,fly*7),size*Math.min(1,fly*7));
  for(const side of [-1,1]){
   c.save();c.scale(side*(.18+.82*Math.abs(sin(7*t+i))),1);
   const gradient=c.createLinearGradient(1,5,50,-20);
   for(const [p,v] of [[0,'#fffbd6'],[.4,gold?'#ffb31b':'#1bdcea'],[.8,gold?'#c85414':'#0959bf'],[1,'#07182e']])gradient.addColorStop(p,v);
   const wing=new Path2D('M1 2 Q6 -28 52 -37 C56 -8 39 4 24 6 Q44 19 20 32 Q8 38 1 2Z');
   c.fillStyle=gradient;c.fill(wing);c.lineWidth=2;c.strokeStyle='#311e19';c.stroke(wing);c.clip(wing);
   for(let m=-4;m<=4;m++){
    c.strokeStyle='#192338a3';c.lineWidth=1;c.beginPath();c.moveTo(1,2);c.quadraticCurveTo(18,m*2,54,m*11);c.stroke()
   }
   for(let j=0;j<7;j++)oval(48-j*j*.47,-31+5.5*j,1.8,2.2,'#fff2af');
   c.strokeStyle='#ffdc88';c.lineWidth=1;c.stroke(wing);c.restore()
  }
  oval(0,3,2.5,15,'#281805');c.strokeStyle='#ffdb94';c.lineWidth=1;
  for(const d of [-1,1]){c.beginPath();c.moveTo(0,-9);c.quadraticCurveTo(4*d,-19,12*d,-21);c.stroke()}
  c.restore()
 }
 const home=locations[5],away=locations[2];
 butterfly(0,home[0],home[1]-33,autumn?655:343,185,1.16,10,false);
 butterfly(1,away[0],away[1]-24,autumn?273:719,161,1,11,true);
 const fire=step(3),final=step(12,0,2.7);
 const quiet=n===3?1-step(3,1.6,1.4):0;
 if(fire)for(let i=0;i<(autumn?13:40);i++){
  const x=171+sin(i*2.4+t*.23)*156,y=177+106*cos(t*.5+i*1.74);
  const p=fire*(.5+.5*cos(i+t*2))*(.26+quiet*.74);
  if(autumn){
   const f=(i*.618+t*.105)%1;
   c.save();c.translate(764+150*cos(i*9+f*2)-370*f,255*f);c.rotate(i+2*sin(f*7+i));
   c.globalAlpha=fire*sin(f*PI)*(.37+.63*quiet);
   oval(0,0,4+cos(i+t*2),10,i%2?'#ffcb31':'#e3630b');c.restore()
  }else if(p>.04){glow(x,y,16,'#ff9d15',p*.72);star(x,y,3.4*p)}
 }
 if(final){
  for(let i=0;i<174;i++){
   const u=(t*.16+i*.618)%1;
   const x=135+755*u,y=377-302*sin(u*PI)+sin(u*13+t*2+i)*17;
   if(u>final)continue;
   const p=.5+.5*sin(i*43+t*2);
   glow(x,y,9,'#ffb128',p*.47);star(x,y,4*p)
  }
  for(let i=0;i<5;i++)butterfly(i+2,158+i*218,376,148+i*176,118+i%2*120,.36+.06*i,12,i%2)
 }
 c.restore()
}

// Preview exercises use the gameplay renderer without writing to the learner's state.
function previewGarden(){
 chapter=location.hash==='#autumn-demo'?1:0;
 const vault=location.hash==='#safe-demo';
 let step=0,playing=!vault&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 app.innerHTML='<div class="fire-demo"><header><a class="back" href="#speak">‹ Вслух</a><span class="tag">Просмотр анимации</span></header><h2>'+games[vault?5:4][1]+'</h2><div id="previewStage"></div><div class="stats"><div class="steps" id="steps"></div><span id="count"></span></div><p id="previewLabel" class="prompt" role="status"></p><div class="row" id="actions"></div><a class="primary" href="#'+(vault?'safe':chapter&&unlockedChapter(4)?'garden-autumn':'garden')+'">К заданию</a></div>';
 const act=$('actions');
 if(!vault){
  const tabs=document.createElement('nav');tabs.className='seasons';
  tabs.innerHTML='<a href="#garden-demo">Лунный сад</a><a href="#autumn-demo">Янтарное озеро</a>';
  tabs.children[chapter].setAttribute('aria-current','page');
  $('previewStage').before(tabs)
 }
 function render(k){
  clearTimeout(advanceTimer);cancelAnimationFrame(frame);
  step=k;
  mode=vault?5:4;round=vault?12:k;
  $('previewStage').innerHTML='<div class="scene s'+mode+'" id="scene">'+(vault?vaultDoor:'<div class="art s4"></div>')+'<div class="shade"></div><canvas width="1000" height="500"></canvas></div>';
  $('scene').classList.toggle('autumn',chapter===1);
  $('previewLabel').textContent=vault?rewards[k]:gardenTitle(k);
  $('steps').innerHTML=Array.from({length:12},(_,i)=>'<i class="'+(i<round?'on':'')+'"></i>').join('');
  $('count').textContent=round+' из 12';
  if(vault){
   [...act.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===k));
   openVault(true,k)
  }else{
   startGarden(k);
   $('scene').style.setProperty('--sleep',.49*(1-k/12));
   act.children[0].disabled=!step;
   act.children[2].textContent=step===12?'Сначала':'Дальше';
   if(step===12)playing=false;
   act.children[1].textContent=playing?'Пауза':'Автопоказ';
   if(playing)advanceTimer=setTimeout(()=>render(step+1),step?3450:1100)
  }
  animate()
 }
 if(vault)rewards.forEach((s,i)=>control(act,s,()=>render(i)));
 else{
  control(act,'Назад',()=>{playing=false;render(step-1)});
  control(act,'Пауза',b=>{
   playing=!playing;clearTimeout(advanceTimer);
   if(playing)render((step+1)%13);else b.textContent='Автопоказ'
  });
  control(act,'Дальше',()=>{playing=false;render((step+1)%13)})
 }
 render(0)
}
