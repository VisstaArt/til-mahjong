// Mechanical sound effects only. Never route the learner's voice through this context.
function telegraph(scene,letters,errors){
 const canvas=scene.querySelector('canvas'),c=canvas.getContext('2d');
 canvas.width=1242;canvas.height=621;
 const low=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const {sin,cos,PI}=Math,clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>clamp(v)**2*(3-2*clamp(v));
 const code=['-.--','..','.-..','-..','..','--..'];
 let context,raf=0,start=0,event='',last=-100,active=false;
 const cursor=scene.querySelector('.code');
 function audio(correct){
  try{
   context??=new (window.AudioContext||window.webkitAudioContext)();
   context.resume().catch(()=>{});
   const begin=context.currentTime+.025;
   function tap(at,hz,seconds,volume,drop=1,kind='sine'){
    const source=context.createOscillator(),gain=context.createGain(),time=begin+at;
    source.type=kind;source.frequency.setValueAtTime(hz,time);
    source.frequency.exponentialRampToValueAtTime(hz*drop,time+seconds);
    gain.gain.setValueAtTime(.0001,time);gain.gain.exponentialRampToValueAtTime(volume,time+.006);
    gain.gain.exponentialRampToValueAtTime(.0001,time+seconds);
    source.connect(gain).connect(context.destination);source.start(time);source.stop(time+seconds+.005)
   }
   if(correct){
    for(let i=0;i<4;i++)tap(.135*i,895,.108,.083);
    tap(.58,690,.095,.13,.18,'triangle');tap(.62,235,.15,.1,.3);
    for(let i=0;i<11;i++)tap(.8+i*.048,590+i*21,.052,.047,.19,'triangle');
    tap(1.38,260,.13,.09,.26,'triangle')
   }else{
    for(let i=0;i<3;i++){
     tap(.045+i*.245,195,.15,.078,.42,'triangle');
     tap(.11+i*.245,536,.085,.063,.16,'triangle')
    }
    if(errors===3){
     tap(.76,265,.94,.15,.14,'triangle');
     for(let i=0;i<14;i++)tap(.83+i*i*.004,1900-i*65,.085,.023,.11,'sawtooth');
     tap(1.64,103,.45,.13,.36)
    }
   }
  }catch{}
 }
 function disk(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
 }
 function glow(x,y,r,rgb,alpha){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+','+alpha+')');g.addColorStop(1,'rgba('+rgb+',0)');
  disk(x,y,r,g)
 }
 function dial(value,off){
  c.save();c.translate(887,215);
  const g=c.createRadialGradient(0,-43,3,0,-34,155);
  g.addColorStop(0,'#fff7bb');g.addColorStop(1,'#e49a3f');
  c.beginPath();c.arc(0,0,169,PI+0.18,2*PI-.18);c.closePath();c.fillStyle=g;c.fill();
  for(let i=-14;i<=14;i++){
   c.save();c.rotate(i*.09);c.fillStyle=i< -9?'#a22d17':'#4b2b15';c.fillRect(-2,-149,4,i%3?12:24);c.restore()
  }
  c.save();c.rotate(-1.24+value*2.48);
  c.beginPath();c.moveTo(-8,0);c.lineTo(0,-154);c.lineTo(8,0);c.closePath();c.fillStyle='#5d2010';c.fill();
  disk(0,0,21,'#622f09');disk(0,0,15,'#ebae52');disk(-3,-4,6,'#fff8ab');
  c.restore();if(off)disk(0,-18,173,'#1c111c91');
  c.restore()
 }
 function lamp(x,on,power){
  c.save();c.beginPath();c.roundRect(x-34,162,68,106,34);c.clip();
  if(!on){
   c.fillStyle='#100f16eb';c.fillRect(x-36,159,76,115);
   glow(x-9,181,19,'210,224,219',.39);
   c.strokeStyle='#98836a';c.lineWidth=3;c.beginPath();c.moveTo(x-12,267);c.lineTo(x-10,219);c.lineTo(x-3,234);c.moveTo(x+10,265);c.lineTo(x+9,211);c.stroke()
  }
  c.restore();if(on)glow(x,231,94,'255,179,23',power)
 }
 function roller(x,phase){
  c.save();c.beginPath();c.rect(x-46,353,92,192);c.clip();
  for(let i=-3;i<=3;i++){
   const shift=((phase%1)+i)*35;
   c.fillStyle='#40140052';c.fillRect(x+shift,350,3,200);
   c.fillStyle='#fff5a46b';c.fillRect(x+shift+3,350,2,200)
  }
  c.restore()
 }
 // The tape is indexed one pitch per accepted message. A jam feeds the same
 // perforations back under the die without printing another character.
 function paper(feed,stamp,jitter,crush,t){
  c.save();c.beginPath();c.rect(177,357,1420,198);c.clip();
  // The left roller pulls the printed section clear as the right one seizes.
  const offset=185*(1-feed)+jitter-253*crush;
  const ink='#34241e';
  for(let i=-9;i<=3;i++){
   const x=1344+i*185+offset;
   for(let j=0;j<5;j++){
    const vx=x-74+j*37;
    for(const y of [374,538]){
     disk(vx,y+2,7,'#fff3cf');disk(vx,y,7,'#714928');disk(vx,y+2,5,'#312219')
    }
   }
   if(i>0||i<1-letters||(i===0&&!stamp))continue;
   const id=letters-1+i,morse=code[id];
   c.save();c.translate(x,458);c.rotate(.026*sin(id*23));
   c.font="bold 131px 'Courier New', monospace";c.textAlign='center';
   c.fillStyle=ink;c.fillText('YILDIZ'[id],0,33);
   let dx=-[...morse].reduce((s,a)=>s+(a==='.'?16:33),0)/2;
   for(const ch of morse){
    if(ch==='.')disk(dx+5,54,5,ink);
    else c.fillRect(dx,49,25,10);
    dx+=ch==='.'?16:33
   }
   c.restore()
  }
  if(!letters&&!crush){
   c.fillStyle='#a8875f';c.font="bold 69px 'Courier New',monospace";c.textAlign='center';
   c.fillText('· · · · · ·',840+offset,479)
  }
  if(crush>.001){
   const left=1480-302*crush+5*sin(t*61)*sin(PI*crush);
   c.save();c.translate(left,0);c.scale(crush,1);
   // Tear the web off the feed spool, exposing the shadowed tray beneath.
   c.beginPath();c.moveTo(480,350);c.lineTo(4,350);
   for(let j=0;j<=34;j++)c.lineTo(16*sin(j*47)+12*sin(j*72)+j,354+j*6);
   c.lineTo(490,570);c.fillStyle='#1d120df7';c.fill();
   for(let i=0;i<7;i++){
    const x=168+i*36;
    const f=c.createLinearGradient(x,0,x+38,2);f.addColorStop(0,'#503417');f.addColorStop(.5,'#d3a55e');f.addColorStop(1,'#4a2c1d');
    c.fillStyle=f;c.fillRect(x,362,37,190)
   }
   for(let j=0;j<8;j++){
    const x=90+j*37,y=356+15*cos(j*4),fold=22*sin(j*4.7+crush);
    c.beginPath();c.moveTo(x,y);c.lineTo(x+44,y-9);c.lineTo(x+44+fold,442+18*sin(j));c.lineTo(x+57,543+30*sin(j*2));c.lineTo(x+25,570);c.lineTo(x+fold-6,442+18*sin(j));c.closePath();
    const g=c.createLinearGradient(x,400,x+39,395);
    g.addColorStop(0,'#8c5f3c');g.addColorStop(.54,'#ffefca');g.addColorStop(.65,'#e3c190');g.addColorStop(1,'#624426');
    c.fillStyle=g;c.fill();
    c.beginPath();c.moveTo(x,y);c.lineTo(x+44+fold,442+18*sin(j));c.lineTo(x+fold-6,442+18*sin(j));c.closePath();
    c.fillStyle=j%2?'#fff6ce50':'#5a2e1244';c.fill()
   }
   c.restore()
  }
  c.restore()
 }
 function paint(sec){
  const good=event==='print',bad=event==='jam',crash=errors===3;
  const t=low?4:sec;
  const feed=good?ease((t-.76)/.62):1;
  const bump=bad&&t<.82?sin(t*26)*19:0;
  const crush=crash?(bad?ease((t-.65)/.85):1):0;
  const punch=good?ease((t-.44)/.16)*(1-ease((t-.67)/.13)):0;
  const pulse=good&&t<.54?Math.max(0,sin(t*46)):0;
  const off=crush>.85;
  c.setTransform(canvas.width/1774,0,0,canvas.height/887,0,0);
  c.clearRect(0,0,1774,887);
  const needle=crash&&!bad?0:clamp((.79-.235*(errors-(bad&&t<.65?1:0))+(active?.125*sin(t*32):0)+pulse*.19+bump*.009)*(1-crush));
  dial(needle,off);
  [544,641,1164].forEach((x,i)=>lamp(x,i<3-errors+(bad&&t<.7&&sin(t*45)>-.45?1:0),.1+.75*pulse+(active?.24:0)));
  const rotation=feed*5+bump*.031+crush*2;
  roller(128,rotation);roller(1647,rotation);
  paper(feed,!good||t>=.57,bump,crush,t);
  if(punch>0){
   c.save();c.translate(1529,355);c.scale(1,punch);
   const m=c.createLinearGradient(-65,0,65,0);m.addColorStop(0,'#694021');m.addColorStop(.35,'#ffda85');m.addColorStop(1,'#5a3111');
   c.fillStyle=m;c.fillRect(-55,0,110,140);c.fillStyle='#2a2020';c.fillRect(-65,132,130,18);c.restore()
  }
  if(bad&&t<1.8){
   glow(1612,483,202,'255,76,19',Math.abs(sin(t*18))*.62);
   if(crash&&t>.68){
    for(let i=0;i<38;i++){
     const age=t-.69-(i%7)*.075;
     if(age<0||age>.58)continue;
     const u=sin(i*13)*420-140,v=-720*Math.abs(cos(i*72));
     const x=1585+age*u,y=467+v*age+875*age*age;
     c.strokeStyle='#ffe68e';c.lineWidth=4;c.beginPath();c.moveTo(x,y);c.lineTo(x-u*.036,y-(v+1750*age)*.036);c.stroke();glow(x,y,16,'255,160,28',.95)
    }
   }
  }
  if(crash&&bad&&t>.84){
   for(let i=0;i<32;i++){
    const a=t-.86-i*.046;if(a<=0)continue;
    glow(1570+sin(i*.51+a*3)*49-a*68,413-a*147,28+a*45,'209,199,187',.135*clamp(2.3-a))
   }
  }
  if(off){c.fillStyle='#1019284d';c.fillRect(0,0,1774,887)}
  if(letters===6&&feed===1){glow(885,195,170,'255,191,61',.26);glow(1524,459,90,'41,215,137',.4)}
 }
 function refresh(now){
  const t=(now-start)/1000;
  if(now-last>30){last=now;paint(t)}
  if(!low&&(active||t<(event==='jam'&&errors===3?4.6:1.65)))raf=requestAnimationFrame(refresh)
 }
 function update(n,e,action=''){
  cancelAnimationFrame(raf);event=action;letters=n;errors=e;active=false;
  start=performance.now();last=-100;
  cursor.textContent='YILDIZ'.slice(0,n)||'Лента пуста';
  scene.dataset.loss=String(e);
  if(action)audio(action==='print');
  paint(0);if(action&&!low)raf=requestAnimationFrame(refresh)
 }
 update(letters,errors);
 return {update,listen(on){if(errors===3||event&&performance.now()-start<1600)return;
  active=on;cancelAnimationFrame(raf);event='';start=performance.now();refresh(start);if(!on)paint(0)},
  destroy(){cancelAnimationFrame(raf);context?.close().catch(()=>{})}}
}
