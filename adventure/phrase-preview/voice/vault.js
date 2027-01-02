'use strict';
const rewards=['Лунный бриллиант','Золотой водопад'];
// All timing is relative to the twelfth phrase. The demo uses this same clock.
const vaultPlate=new Image(),sovereign=new Image();
vaultPlate.src='door.webp';sovereign.src='sovereign.webp';
const vaultEase=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
let vaultSound;
function silenceVault(){
 if(vaultSound){vaultSound.close().catch(()=>{});vaultSound=null}
}
function clickBolts(delay){
 if(visit?.prefs?.listen===false)return;
 silenceVault();
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC||!navigator.userActivation?.isActive)return;
 try{
  const ac=vaultSound=new AC();
  const now=ac.currentTime+delay;
  function knock(time,hz,volume,length,kind='triangle'){
   const osc=ac.createOscillator(),amp=ac.createGain(),at=now+time;
   osc.type=kind;osc.frequency.setValueAtTime(hz,at);
   osc.frequency.exponentialRampToValueAtTime(hz*.24,at+length);
   amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(volume,at+.004);
   amp.gain.exponentialRampToValueAtTime(.0001,at+length);
   osc.connect(amp).connect(ac.destination);osc.start(at);osc.stop(at+length)
  }
  for(let i=0;i<12;i++)knock(.055+i*.071,1300,.035,.042);
  for(const a of [1.44,1.615,1.98,3.61]){
   knock(a,1220,.053,.086);knock(a+.025,253,.135,.19);knock(a+.056,131,.082,.28,'sine')
  }
  setTimeout(()=>{if(vaultSound===ac)silenceVault()},5000)
 }catch{silenceVault()}
}
// Centres of the twelve brass studs in the 1000 × 500 scene, from noon.
const vaultStuds=[[499,109],[566,127],[611,172],[626,234],[611,297],[566,342],
 [499,358],[432,342],[388,297],[373,234],[388,172],[432,127]];
function vaultLights(c,n,t){
 c.save();c.globalCompositeOperation='source-over';c.shadowBlur=0;
 for(let i=0;i<n;i++){
  const age=t===undefined?2:t-i*.071;
  if(age<0)break;
  const [x,y]=vaultStuds[i],pulse=Math.exp(-((age-.09)**2)/.017);
  const r=25+17*pulse;
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#fff');g.addColorStop(6/r,'#e1fff8');
  g.addColorStop(9/r,'#30ffd6');g.addColorStop(11/r,'#1cdca290');g.addColorStop(1,'#00ffc800');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 c.restore()
}
// Four interlocking steel sectors. Draw the full face once, then move each
// machined edge with its own half of the housing, including the split dial.
function makeShutters(){
 const {PI}=Math;
 let face;
 const sectors=[];
 for(let i=0;i<4;i++){
  const points=[[500,233],[567,166],[589,166],[640,115],[640,94],[744,-10]];
  const corner=(side,base)=>points.map(([x,y])=>[500+side*(x-500),233+base*(233-y)*(base>0?277/243:1)]);
  const [left,right]=[
   [corner(-1,-1),corner(1,-1)],[corner(1,-1),corner(1,1)],
   [corner(1,1),corner(-1,1)],[corner(-1,1),corner(-1,-1)]
  ][i];
  const wall=new Path2D(),joint=new Path2D();
  const path=left.reverse().concat(right.slice(1));
  for(const [x,y] of path){wall.lineTo(x,y);joint.lineTo(x,y)}
  if(i===1){wall.lineTo(1010,520);wall.lineTo(1010,-10)}
  if(i===3){wall.lineTo(-10,-10);wall.lineTo(-10,520)}
  wall.closePath();sectors.push({wall,joint})
 }
 function metal(c,x,y,x1,y1){
  const g=c.createLinearGradient(x,y,x1,y1);
  ['#462005','#e9ac40','#ffefb4','#99601d','#58320d','#c08526','#ffdfa1','#512804'].forEach((s,i)=>g.addColorStop(i/7,s));
  return g
 }
 function plate(c){
  c.drawImage(vaultPlate,0,0,1000,500)
 }
 function compose(t){
  face??=document.createElement('canvas');if(face.width!==1000){face.width=1000;face.height=500}
  const c=face.getContext('2d'),turn=vaultEase(t/.875),catching=Math.max(0,1-Math.abs(t-.875)/.15);
  plate(c);
  c.save();c.translate(499.5,233.5);c.beginPath();c.arc(0,0,85,0,PI*2);c.clip();
  c.rotate((-5+65*turn+3*catching)*PI/180);c.translate(-499.5,-233.5);plate(c);c.restore();
  vaultLights(c,12,t);
  // Opposed pairs of latch pins retract into brass shoes.
  for(let i=0;i<4;i++){
   const pull=vaultEase((t-1.19-(i%2)*.175)/.25);
   c.save();c.globalAlpha=vaultEase((t-.86)/.24);c.translate(499.5,233.5);c.rotate(i*PI/2);
   c.translate(135,0);c.scale(.67,.67);c.translate(-104,0);
   c.shadowColor='#100804';c.shadowBlur=6;
   c.fillStyle='#1a140e';c.strokeStyle='#d0a359';c.lineWidth=2;
   c.beginPath();c.roundRect(104,-15,103,30,9);c.fill();c.stroke();c.shadowBlur=0;
   c.fillStyle=metal(c,0,-12,0,12);c.fillRect(107+pull*57,-12,90-57*pull,24);
   c.fillStyle=metal(c,0,-19,0,19);c.fillRect(107+pull*57,-18,10,36);
   c.fillStyle=metal(c,0,-21,0,21);c.fillRect(176,-21,31,42);
   c.fillStyle='#371806';c.fillRect(180,-20,2,40);c.fillRect(202,-20,2,40);
   c.restore()
  }
  return face
 }
 return function paint(c,elapsed){
  const t=elapsed-.6;
  if(t>3.25||!vaultPlate.naturalWidth)return;
  const img=compose(elapsed),spark=vaultEase((t-.85)/.48),gap=vaultEase((t-1.31)/.19);
  c.save();c.shadowBlur=0;c.globalCompositeOperation='source-over';
  if(!gap)c.drawImage(img,0,0);
  if(gap){c.fillStyle='rgba(0,7,12,'+(.64*(1-vaultEase((t-1.46)/1.3)))+')';c.fillRect(0,0,1000,500)}
  for(let i=0;i<4;i++){
   const {wall,joint}=sectors[i],side=i%2;
   const slide=vaultEase((t-1.65-side*.095)/(1.38+side*.11));
   const x=side?(i===1?1:-1)*(11*gap+520*slide):0;
   const y=side?0:(i===0?-1:1)*(10*gap+(i===0?254:290)*slide);
   c.save();c.translate(x,y);c.lineJoin='round';
   if(gap){
    c.shadowColor='#000e';c.shadowBlur=20;
    c.lineWidth=29;c.strokeStyle='#110e12';c.stroke(joint);c.shadowBlur=0;
    c.lineWidth=22;c.strokeStyle=metal(c,0,0,0,500);c.stroke(joint);
    c.lineWidth=17;c.strokeStyle='#1a212a';c.stroke(joint);
    c.lineWidth=15;c.strokeStyle='#776450';c.setLineDash([2,7]);c.stroke(joint);c.setLineDash([])
   }
   c.clip(wall);if(gap)c.drawImage(img,0,0);
   c.globalAlpha=vaultEase((t-.54)/.32);
   c.strokeStyle='#231509';c.lineWidth=11;c.stroke(joint);
   c.strokeStyle=metal(c,300,0,655,500);c.lineWidth=7;c.stroke(joint);
   c.strokeStyle='#130d0a';c.lineWidth=3;c.stroke(joint);
   const edge=c.createRadialGradient(500,233,0,500,233,430);
   edge.addColorStop(0,'#ffefa700');edge.addColorStop(.1+.63*spark,'#ffd878');
   edge.addColorStop(.16+.63*spark,'#fffdec');edge.addColorStop(.25+.63*spark,'#ffcb5400');
   c.globalAlpha=vaultEase((t-.78)/.25)*(1-slide);
   c.strokeStyle=edge;c.shadowBlur=13;c.shadowColor='#ffbf3a';c.lineWidth=8;c.stroke(joint);
   c.restore()
  }
  const bloom=Math.exp(-((t-1.53)**2)/.065);
  c.globalCompositeOperation='lighter';
  for(const [scale,r] of [[1,166],[.045,485]]){
   c.save();c.translate(500,233);c.scale(1,scale);
   const glow=c.createRadialGradient(0,0,0,0,0,r);glow.addColorStop(0,'#fffedf');glow.addColorStop(.2,'#ffc453bf');glow.addColorStop(1,'#f9951300');
   c.globalAlpha=bloom;c.fillStyle=glow;c.fillRect(-r,-r,r*2,r*2);c.restore()
  }
  c.restore()
 }
}
let shutters;

let vaultStart=-Infinity,vaultPrize=0;
function openVault(fresh,prize){
 const scene=$('scene');
 if(fresh){
  const delay=prize===undefined?0:.65;
  vaultStart=performance.now()+1000*delay;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)clickBolts(delay);
  if(prize===undefined){
   try{
    prize=1-Number(localStorage.getItem(activeCourse.key('til.vault.last'))||1);
    localStorage.setItem(activeCourse.key('til.vault.last'),String(prize));
    localStorage.setItem(activeCourse.key('til.vault.reward'),JSON.stringify([runId,prize]))
   }catch{prize=0}
  }
  vaultPrize=prize;
 }else{
  if(!Number.isFinite(vaultStart))vaultStart=performance.now()-9000;
  try{
   const saved=JSON.parse(localStorage.getItem(activeCourse.key('til.vault.reward')));
   if(saved?.[0]===runId)vaultPrize=saved[1]
  }catch{}
 }
 scene.classList.toggle('revealed',!fresh);
 scene.classList.add('open');
 if($('end'))document.querySelector('#end p').textContent=rewards[vaultPrize]+' · Все 12 фраз произнесены.'
}
function drawTreasure(c,elapsed,prize){
 if(elapsed<0)return;
 const t=Math.max(0,elapsed-1.9);
 if(elapsed>=1.88)drawPrize(c,t,prize);
 if(elapsed<3.86){
  if(!vaultPlate.naturalWidth)return;
  shutters??=makeShutters();
  shutters(c,elapsed)
 }
 if(!c.canvas.parentElement.classList.contains('unlocked'))c.canvas.parentElement.classList.add('unlocked')
}
function drawPrize(c,t,prize){
 const {PI,sin,cos,abs,pow}=Math,clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
 c.save();c.globalCompositeOperation='source-over';c.shadowBlur=0;
 function halo(x,y,r,color,k){
  if(k<.002)return;
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=k;
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function star(x,y,r){
  if(r<1)return;
  halo(x,y,2*r,'#ffe9b8',.55);
  c.beginPath();c.fillStyle='#fff';
  for(let j=0;j<8;j++){const a=j*PI/4,d=j%2?r*.08:r;c.lineTo(x+cos(a)*d,y+sin(a)*d*.8)}c.fill()
 }
 function diamond(){
  const born=ease((t-1.05)/1.75);
  if(!born)return;
  c.save();c.translate(500,340-158*born+sin(t*2)*6);c.scale(born,born);
  halo(0,0,242,'#3dbbff',.49);halo(0,146,67,'#9bffff',.36);
  c.rotate(.055*sin(t*1.35));
  const tilt=.22+.08*sin(t*1.46),phase=t*.54+1.35*(1-born);
  function ring(r,y,i){
   const a=i*PI/8+phase,z=r*sin(a);
   return [r*cos(a),y*cos(tilt)+z*sin(tilt),z*cos(tilt)-y*sin(tilt)]
  }
  const faces=[],tip=ring(0,139,0);
  const face=(index,...points)=>faces.push({index,points,z:points.reduce((v,p)=>v+p[2],0)/points.length});
  const table=[];
  for(let i=0;i<16;i++){
   const a=ring(154,0,i),b=ring(154,0,i+1),u=ring(i%2?125:92,i%2?-41:-65,i),v=ring(i%2?92:125,i%2?-65:-41,i+1);
   const m=ring(101,51,i+.5);
   face(i*8,a,b,u);face(i*8+1,u,v,b);face(i*8+2,a,b,m);face(i*8+3,m,b,tip);face(i*8+4,a,m,tip);
   if(!(i%2)){table.push(u);face(i*8+5,u,v,ring(92,-65,i+2))}
  }
  face(135,...table);
  for(const {points:p,index:i} of faces.sort((a,b)=>a.z-b.z)){
   const k=.5+.5*cos(i*45.37+phase*4),light=pow(k,4),h=179+44*(1+sin(32*i+t*.6));
   c.beginPath();for(const v of p)c.lineTo(v[0],v[1]);c.closePath();
   const g=c.createLinearGradient(p[0][0],p[0][1],p[1][0],p[1][1]);
   g.addColorStop(0,'hsl('+h+' 93% '+(26+light*71)+'%)');
   g.addColorStop(.44,'hsl('+(i%13?h+10:43)+' 93% '+(52+44*k)+'%)');
   g.addColorStop(1,'hsl('+h+' 91% '+(92-52*k)+'%)');
   c.fillStyle=g;c.globalAlpha=i===135?.46:.85;c.fill();
   c.strokeStyle='#d9ffffc7';c.lineWidth=1.4;c.stroke();
   if(p.length===3){
    c.beginPath();c.moveTo(p[0][0],p[0][1]);c.lineTo((p[1][0]+p[2][0])/2,(p[1][1]+p[2][1])/2);c.lineTo(...p[1].slice(0,2));c.fillStyle=i%3?'#f6ffff5a':'#041c5d88';c.fill()
   }
  }
  c.globalAlpha=1;
  for(let i=0;i<16;i++){
   const p=ring(154,0,i);star(p[0],p[1],43*pow(Math.max(0,cos(i*2.7+t*3)),27))
  }
  c.restore()
 }
 function coin(x,y,r,a,b,spin=0,polish=0){
  if(r<.2)return;
  const sy=Math.max(.036,abs(cos(b))),depth=r*.153*abs(sin(b));
  c.save();c.translate(x,y);c.rotate(a);
  const rim=c.createLinearGradient(-r,0,r,0);
  ['#72330a','#ffcb48','#ffeead','#a3580a','#6b3003','#d88813','#fff4a2','#793a06'].forEach((v,i)=>rim.addColorStop(i/7,v));
  const disc=(dy,color)=>{
   c.fillStyle=color;c.beginPath();c.ellipse(0,dy,r,r*sy,0,0,2*PI);c.fill()
  };
  disc(depth+1,'#421c05');disc(depth,rim);
  c.fillStyle=rim;c.fillRect(-r,0,2*r,depth);
  if(depth>1){
   c.fillStyle='#401c0573';
   for(let i=-16;i<=16;i++){
    const angle=i*.09;
    c.fillRect(r*sin(angle),r*sy*cos(angle),r*.023,depth)
   }
  }
  c.scale(1,sy);
  c.rotate(spin);
  if(sovereign.naturalWidth)c.drawImage(sovereign,-r,-r,2*r,2*r);
  else{c.fillStyle=rim;c.beginPath();c.arc(0,0,r,0,PI*2);c.fill()}
  if(polish){
   c.beginPath();c.arc(0,0,r,0,PI*2);c.clip();
   const u=1.38*r*sin(t*2+spin);
   const shine=c.createLinearGradient(u-r*.44,0,u+r*.44,r*.22);
   shine.addColorStop(0,'#fff9c800');shine.addColorStop(.5,'#fff7c89c');shine.addColorStop(1,'#fff9c800');
   c.globalCompositeOperation='screen';c.globalAlpha*=polish;
   c.fillStyle=shine;c.fillRect(-r,-r,2*r,2*r)
  }
  c.restore()
 }
 function gold(){
  halo(500,252,237,'#ff9828',.45*ease(t-1));
  // As the cascade settles, moving coins pass in front of previous layers.
  const flying=[];
  for(let i=0;i<106;i++){
   const age=t-1.02-i*.041;if(age<0)break;
   const seed=sin(i*52.1),h=126+146*(.5+.5*sin(i*78.67));
   const floor=i%4===0,slot=floor?Math.floor(i/4)%13-6:(i-Math.ceil(i/4))%9-4;
   const layer=floor?Math.floor(i/52):Math.floor((i-Math.ceil(i/4))/9);
   const goal=500+(floor?slot*46+seed*21:slot*39+seed*5);
   const end=floor?465-6*layer+9*seed:358+7*sin(slot*4)-layer*(4.7+1.7*sin(slot*19));
   const u=clamp(age/.99),v=clamp((age-.99)/.27),w=clamp((age-1.26)/.16);
   const y=321+(end-321)*u-4*h*u*(1-u)-148*v*(1-v)-47*w*(1-w);
   const x=500+(goal-500)*(.86*u+.11*v+.03*w)+seed*117*(1-u);
   const size=(floor?26:22)+3*cos(i*46)+9*sin(u*PI);
   const angle=seed*(floor?.14:.06)+sin(i+age*5)*(1-w);
   const pitch=1.28+seed*.064+(1-w)*(age*10+seed*2);
   if(w<1)flying.push([x,y,size,angle,pitch,seed+age*2,1]);
   else coin(x,y,size,angle,pitch,seed)
  }
  for(const item of flying){
   coin(...item);
   star(item[0]-7,item[1]-6,13*pow(abs(sin(item[5]*2)),16))
  }
  const size=ease((t-5.1)/1.35);
  if(size>0){
   const r=105*size,y=310-131*size+4*cos(t*1.8),lean=.48*sin(t*1.58);
   halo(500,y,155*size,'#f7a520',.49);
   coin(500,y,r,-.13,lean,.13+.08*sin(t*1.6)+2.9*(1-size),.73);
   for(let i=0;i<3;i++){
    const a=t*.73+i*PI*2/3;
    star(500+r*.96*cos(a),y+r*.96*sin(a)*cos(lean),size*(3+25*pow(.5+.5*sin(t*3+i*4),5)))
   }
  }
 }
 if(prize)gold();else diamond();
 halo(500,265,410,'#ffe3a0',.76*Math.exp(-((t-1.75)**2)/.16));
 for(let j=0;j<82;j++){
  const a=(t*.29+j*.618)%1,x=496+sin(j*83)*427,y=457-a*444;
  star(x,y,(2+j%8)*sin(a*PI)*Math.max(0,sin(t*3+j*99)))
 }
 for(const [x,y] of [[87,239],[170,369],[877,311],[741,398],[522,450],[948,381]])star(x,y,23*pow(abs(sin(t*1.3+x)),12))
 c.restore()
}
