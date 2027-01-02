'use strict';
const autumnFalls=[[803,124,41,200],[876,153,49,230],[732,224,59,280],[838,238,49,282]];
const autumnFlowers=[[416,343,.39],[771,385,.49],[98,389,.64],[625,412,.59],[916,420,.56],[769,459,.95]];
const gardenTitles=['Сад спит под луной','По скалам побежала вода','На воде появилась лунная дорожка','Под ветвями зажглись светлячки','В глубине пруда раскрылась первая лилия','Проснулся второй цветок','Распустился третий бутон','Раскрылась четвёртая лилия','Пятый цветок потянулся к свету','Раскрылся большой лотос','Из лотоса выпорхнула бабочка','К ней подлетела вторая бабочка','Весь сад проснулся'];
const shores={
 // The pool, the light source and the individual streams in a 1000 × 500 crop.
 kursunlu:{pool:[695,256,146,40],sun:[300,50],falls:[[773,152,29,212]],flowers:[[616,359],[913,336],[137,385],[768,399],[319,433],[876,462]]},
 abant:{pool:[237,338,217,55],sun:[501,31],flowers:[[453,449],[961,349],[63,446],[621,445],[863,420],[744,480]]},
 manavgat:{pool:[419,385,114,36],sun:[590,60],falls:[[560,327,171,354]],flowers:[[209,444],[479,410],[835,462],[67,404],[634,452],[321,479]]},
 duden:{pool:[303,446,294,35],sun:[454,45],falls:[[222,-12,69,394],[370,-12,78,392],[511,-12,59,392]],flowers:[[874,355],[56,423],[697,414],[180,473],[942,421],[789,468]]}
};
// Alternate foreground and pacing by terrain. Positions are in scene space.
const banks=[
 [[665,370],[77,411],[918,437],[345,456],[565,477],[808,456]],
 [[102,382],[917,403],[592,446],[183,469],[786,438],[413,472]],
 [[756,405],[878,372],[223,433],[636,457],[83,423],[357,478]],
 [[303,401],[967,412],[567,441],[742,427],[400,474],[131,459]]
];
views.garden.forEach((v,i)=>{
 if(shores[v.code])return;
 const s=shores[v.code]={...v,flowers:banks[i%banks.length]};
 if(v.weather==='falls'){s.falls=[[394,-5,100,475],[564,0,62,392]];s.pool=[625,433,77,19]}
});
const skyTitles={
 night:['Над кратером проступил первый свет','На горизонте зажглась заря','Проявилась полоса Млечного Пути','Зажглась первая звезда','Звёзды соединились тонкой нитью','Третья звезда нашла своё место','Зажглась четвёртая звезда','Пятая звезда проявилась над кратером','Осталась одна звезда','Большой Ковш собран','По небу пролетела звезда','Ещё одна звезда оставила светлый след'],
 snow:['Вершину озарило солнце','Засверкал снег','Над склоном появились первые снежинки','Вырос первый кристалл','Рядом раскрылся второй кристалл','Кристаллов уже три','Четвёртая снежинка засияла','Пятый кристалл на склоне','Снежный узор почти готов','Кристаллы сложились в гирлянду','Ветер поднял снежную пыль','Над горой закружилась метель']
};
function openSky(c,s,n,t,step,glow,oval,star){
 const {sin,cos,PI}=Math,[x,y]=s.sun;
 const winter=s.weather==='snow',night=s.weather==='night';
 glow(x,y,235,night?'#92caff':'#ffe3a6',step(1)*(.61+.11*cos(t)));
 if(!winter&&!night){
  for(let i=0;i<45;i++){
   const phase=(t*.12+i*.513)%1;
   const u=503+384*sin(i*34)+20*sin(t+i),v=431-246*phase;
   glow(u,v,13,'#ffc25b',step(2)*sin(phase*PI)*.6);
   if(n>=2)star(u,v,step(2)*sin(phase*PI)*3.7);
  }
  if(n>=3){
   c.save();c.translate(x,y);
   for(let i=-3;i<=3;i++){
    c.save();c.rotate(i*.21+sin(.5*t)*.06);
    const g=c.createLinearGradient(0,0,0,460);g.addColorStop(0,'#ffe9b6');g.addColorStop(1,'#ffd58100');
    c.globalAlpha=.25*step(3);c.fillStyle=g;c.beginPath();c.moveTo(-6,0);c.lineTo(-36,460);c.lineTo(30,460);c.lineTo(6,0);c.fill();c.restore()
   }
   c.restore()
  }
  return
 }
 if(night){
  glow(356,294,240,'#ff9951',step(2)*.59);
  for(let i=0;i<98;i++){
   const v=(i*83%245);
   star(394+v*.67+97*sin(i*14),v,step(3)*(1.7+1.5*cos(i+t)))
  }
  const dots=[[98,123],[191,66],[304,72],[408,114],[655,91],[629,191],[451,212]];
  for(let j=0;j<dots.length;j++){
   const k=step(j+4,0,1.22),[u,v]=dots[j];if(!k)continue;
   const line=i=>{const [a,b]=dots[i];c.strokeStyle='#d7ecf6b8';c.lineWidth=2;c.beginPath();c.moveTo(a,b);c.lineTo(a+(u-a)*k,b+(v-b)*k);c.stroke()};
   if(j>0)line(j-1);if(j===6)line(3);
   glow(u,v,52*k,'#82ceff',k*(.78+.18*sin(t*2+j)));star(u,v,13*k)
  }
  for(let j=0;j<3;j++){
   const f=(t*.58+.32*j)%1,k=step(11+(j>0?1:0)),u=1000-465*f-200*j,v=201*f+13*j;
   if(!k)continue;
   const g=c.createLinearGradient(u,v,u+136,v-60);g.addColorStop(0,'#fffbdf');g.addColorStop(1,'#fff0c700');
   c.globalAlpha=k*sin(f*PI);c.strokeStyle=g;c.lineWidth=3;c.beginPath();c.moveTo(u,v);c.lineTo(u+136,v-60);c.stroke();star(u,v,6)
  }
  return
 }
 for(let i=0;i<50;i++)star(i*83%1000,320+i*37%173,step(2)*(.5+.5*sin(t*2+i))*6);
 for(let i=0;i<7;i++){
  const k=step(4+i,0,1.75);if(!k)continue;
  c.save();c.translate(89+137*i,117+53*sin(i*.82));c.rotate(k*PI/3+t*.085);c.scale(k,k);
  glow(0,0,68,'#7fdcff',.69);c.strokeStyle='#ffffff';c.lineWidth=3.7;
  for(let b=0;b<6;b++){
   c.rotate(PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-49);
   for(let h=17;h<=31;h+=14){c.moveTo(-12,-h-9);c.lineTo(0,-h);c.lineTo(12,-h-9)}
   c.stroke()
  }
  c.restore()
 }
 for(let i=0;i<180;i++){
  const k=step(i<34?3:i<96?11:12);
  if(!k)continue;
  const v=(i*63+t*(31+i%81))%520;
  oval((i*97+1090+sin(t*.81+i)*42+v*.23)%1000,v,1+i%4,1+i%4,'rgba(255,255,255,'+(.7*k)+')')
 }
}
function springWater(c,s,n,t,step,glow,oval){
 const [px,py,rx,ry]=s.pool,[x,y]=s.sun;
 const {sin,cos,PI}=Math;
 const water=step(1,0,1.8),beam=step(2,0,2),sun=step(3,0,2.2);
 if(!water)return;
 c.save();c.globalCompositeOperation='screen';
 for(const [left,top,w,end] of s.falls||[]){
  const head=step(1,0,1.15);
  for(let i=0;i<105;i++){
   const u=(t*(.68+.034*(i%8))+i*.618)%1;
   if(u>head)continue;
   const dx=left+w*(i*.389%1)-8*u,dy=top+(end-top)*u*u;
   c.strokeStyle='rgba(198,238,255,'+(.51*water*sin(PI*u))+')';c.lineWidth=1+i%3;
   c.beginPath();c.moveTo(dx,dy);c.lineTo(dx-2,dy+2+u*(end-top)*.096);c.stroke();
   const a=(i*.829+t*.91)%1;
   c.globalAlpha=water*.64*sin(PI*a);oval(dx+10*a,end-11*sin(PI*a)*(i%4),1.7,2,'#defaff');c.globalAlpha=1
  }
  glow(left+w/2,end,w*1.1,'#95eaff',water*.37)
 }
 for(let i=0;i<193;i++){
  const f=i/193,h=2*f-1,p=sin(i*26.3+t*.47),span=rx*Math.sqrt(1-h*h);
  const u=px+p*span*.92,v=py+ry*h+3*sin(t*2+i);
  const glint=(.5+.5*sin(t*2.4+i*13))**3;
  c.globalAlpha=water*(.12+.63*glint)*(1-h*h);
  oval(u,v,3+f*16,1+f,'#b6f4ff');
  c.globalAlpha=beam*(n===2?1:.42)*(.3+.7*glint)*(1-h*h);
  oval(px+span*p*(.18+.3*f),v,6+16*f,1+f,'#ffdf89')
 }
 c.globalAlpha=1;
 if(beam)glow(px,py,rx*.77,'#ffb442',(n===2?.47:.19)*beam);
 if(sun){
  glow(x,y,248,'#ffbc4d',sun*(.55+.09*sin(t)));
  for(let i=0;i<5;i++){
   c.save();c.translate(x,y);c.rotate(.54*sin(i*16)+.12*cos(t*.46+i));
   const g=c.createLinearGradient(0,0,0,406);g.addColorStop(0,'#fff2b4');g.addColorStop(1,'#ffdb8600');
   c.fillStyle=g;c.globalAlpha=sun*.19;c.beginPath();c.moveTo(-7,0);c.lineTo(-25,400);c.lineTo(44,400);c.lineTo(10,0);c.fill();c.restore()
  }
 }
 c.restore()
}

function gardenTitle(n){
 if(Living.view){
  const place=Living.view;
  if(n&&n<12&&skyTitles[place.weather])return skyTitles[place.weather][n-1];
  if(place.weather==='dry'&&n>0&&n<4)return ['Первые лучи коснулись земли','В воздухе заискрилась золотая пыль','Долину осветило солнце'][n-1];
  return [place.tr+' · Разбуди пейзаж своим голосом',shores[place.code].falls?'Побежали струи водопада':'По озеру разошлась рябь','На воде появилась золотая дорожка',place.code==='uluabat'?'Солнце озарило берег последними лучами':'Сквозь дымку пробился солнечный свет','Раскрылся первый бутон','Рядом распустился второй цветок','В лучах света раскрылся третий бутон','Четвёртый цветок потянулся к свету','Распустилось уже пять цветов','Раскрылся последний, самый крупный цветок','С цветка взлетела голубая бабочка','К ней присоединилась золотая бабочка','Harika! '+place.tr+' · '+place.ru][n]
 }
 if(chapter===1){
  if(!n)return 'Янтарное озеро ждёт пробуждения';
  if(n===2)return 'Солнце осветило озеро';
  if(n===3)return 'Над озером закружились листья'
 }
 return gardenTitles[n]
}
function drawGarden(c,n,t,age){
 const site=shores[Living.view?.code],autumn=site?["uluabat","abant","ihlara","bafa","patara","iztuzu","sile","goreme","van"].includes(Living.view.code):chapter===1;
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
  if(site){
   // Place the blooms on the near bank, with stems anchored below the frame.
   c.save();c.globalAlpha=grown;
   const sway=8*sin(x),base=500-y;
   c.translate(x,y);
   c.strokeStyle='#123e2d';c.lineWidth=6;c.beginPath();c.moveTo(sway,base+6);c.quadraticCurveTo(-9,base*.52,0,-4);c.stroke();
   c.lineWidth=1.7;c.strokeStyle='#bacc77';c.stroke();
   for(let i=0;i<6;i++){
    c.save();c.translate(sway*(i/6),base*(1-i*.134));c.scale(i%2?-1:1,1);
    c.rotate(.39*sin(i*36+x)+.045*sin(2*t+x+i));
    const leaf=c.createLinearGradient(0,0,67,-33);
    leaf.addColorStop(0,'#072c24');leaf.addColorStop(.47,'#226249');leaf.addColorStop(.85,'#729450');leaf.addColorStop(1,'#f6d483');
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(24,-48,69,-34);c.quadraticCurveTo(38,-26,0,0);
    c.fillStyle=leaf;c.fill();c.strokeStyle='#d2e49266';c.lineWidth=1.2;c.stroke();c.restore()
   }
   c.restore()
  }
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
 if(site&&!site.pool){
  openSky(c,site,n,t,step,glow,oval,star);
  if(site.weather!=='dry'){c.restore();return}
 }else if(site)springWater(c,site,n,t,step,glow,oval);
 else{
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
 }
 const locations=site?site.flowers.map(([x,y],i)=>[x,y,[.39,.43,.5,.55,.63,.78][i]]):autumn?autumnFlowers:[[786,321,.42],[66,351,.45],[890,350,.74],[310,391,.51],[399,421,.56],[155,427,1]];
 for(const [i,[x,y,s]] of locations.entries()){
  const stage=i+4;
  if(n===stage&&age<3.3){
   // First the glint lands, then rings spread and the bud unfolds.
   const drop=step(stage,0,.54),a=step(stage,.26,2.65);
   glow(x,y-108*(1-drop),66,'#ffc453',(.4+.6*drop)*(1-a));
   star(x,y-108*(1-drop),13*(1-a));
   if(!site)for(const delay of [0,.21]){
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
 if(!site&&fire)for(let i=0;i<(autumn?13:40);i++){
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
  tabs.innerHTML='<a href="#moon-demo">Лунный сад</a><a href="#autumn-demo">Янтарное озеро</a>';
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
