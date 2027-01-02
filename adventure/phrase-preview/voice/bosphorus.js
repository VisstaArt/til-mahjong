// The photo is revealed one strip at a time. The finished exhibit has its own
// simulation, and doesn't need illustrations for any of the learner's answers.
function livingPicture(container){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
 canvas.width=1000;canvas.height=724;canvas.tabIndex=0;
 canvas.setAttribute('aria-label','Вечер на Босфоре. Нажми, чтобы запустить салют.');
 container.replaceChildren(canvas);container.className='exhibit';
 const coast=new Image(),ship=new Image();
 coast.src='../coast.webp';ship.src='../vapur.webp';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const {sin,cos,PI,random,exp}=Math;
 let raf=0,disposed=false,time=0,start,last=-100,scheduled=0;
 const colors=['#ffc360','#ffede0','#60f6ef','#ffa760'];
 const bursts=[],ripples=Array.from({length:410},()=>[random()*1000,random(),random()*6,random()]);
 const lights=Array.from({length:110},()=>[random()*1000,random()*182,random()*6]);
 const bloom=document.createElement('canvas');bloom.width=bloom.height=80;
 const brush=bloom.getContext('2d'),glow=brush.createRadialGradient(40,40,0,40,40,40);
 glow.addColorStop(0,'#ffffe1');glow.addColorStop(.12,'#ffe6a2bb');glow.addColorStop(.45,'#ffac552e');glow.addColorStop(1,'#ff922000');
 brush.fillStyle=glow;brush.fillRect(0,0,80,80);
 const halo=(x,y,r)=>c.drawImage(bloom,x-r,y-r,r*2,r*2);
 function launch(x,y,delay=0){
  if(bursts.length>8)return;
  const rays=Array.from({length:86},(_,i)=>{
   const a=PI*2*i/86,speed=(100+random()*86)*(i%3===0?.57:1);
   return [cos(a)*speed,sin(a)*speed,1.25+random()*.95]
  });
  bursts.push({x,y,t:time+delay,rays,color:colors[Math.floor(random()*colors.length)]})
 }
 function sparks(){
  for(let i=bursts.length-1;i>=0;i--){
   const {x,y,t,rays,color}=bursts[i],age=time-t;
   if(age>2.4){bursts.splice(i,1);continue}
   if(age<-.57)continue;
   if(age<0){
    for(let j=0;j<12;j++)halo(x+sin(12*age-j*.12)*2,y-(314-y)*age/.57+j*3,8-j*.57);
    continue
   }
   halo(x,y,Math.max(0,58-100*age));
   c.strokeStyle=color;c.lineWidth=2.3;
   const dist=(1-exp(-1.45*age))*.8,trail=dist-.036*exp(-age*.58);
   for(const [u,v,max] of rays){
    if(age>=max)continue;
    const a=x+dist*u,b=y+dist*v+38*age*age;
    c.globalAlpha=Math.min(1,(max-age)*1.35);
    c.beginPath();c.moveTo(x+u*trail,y+v*trail+38*(age-.05)**2);c.lineTo(a,b);c.stroke();
    if(u>0||v<0)halo(a,b,5+2*sin(time*19+u))
   }
   c.fillStyle=color;
   for(let k=0;k<32;k++){
    c.globalAlpha=Math.max(0,.4-age*.2)*(.6+.4*sin(k*314+time*6));
    c.fillRect(x+sin(k*2.2+time*1.8)*(15+k*1.6),352+10*k,12+k,1+k*.1)
   }
   c.globalAlpha=1
  }
 }
 function draw(ms){
  if(disposed)return;
  if(!reduced)raf=requestAnimationFrame(draw);
  if(ms-last<33)return;last=ms;start??=ms;
  time=reduced?5:(ms-start)/1000;
  const t=time;
  c.drawImage(coast,1160,0,1000,724,0,0,1000,724);
  c.save();c.globalCompositeOperation='lighter';
  for(const [x,y,phase] of lights){
   const f=.5+.5*sin(phase*9+t*1.6);
   c.globalAlpha=f*.83;halo(x,y,phase*1.35)
  }
  c.globalAlpha=.48+.1*sin(t);halo(711,64,98);
  c.restore();
  // Tide, reflected city lights and glints have distinct speeds by depth.
  for(const [x,z,p,tint] of ripples){
   const v=4*z+2;
   c.globalAlpha=(.08+.22*(1+sin(t*v+p*35))*.5)*(.5+.5*cos(p+t));
   c.fillStyle=tint>.73?'#ffc269':'#93f2fb';
   c.fillRect(x+sin(t*1.5+p)*z*30,352+z*z*370+sin(t*v+p)*z*4,3+z*32,.9+z*1.6)
  }
  c.globalAlpha=1;
  if(!reduced&&time>=scheduled){
   launch(160+random()*360,112+random()*65,.65);
   launch(510+random()*160,85+random()*115,1.35);
   scheduled=time+5+random()*2
  }
  c.save();c.globalCompositeOperation='lighter';sparks();c.restore();
  const x=(t*72+264)%1620-510,y=519+sin(1.85*t)*3;
  c.save();c.translate(x,y);c.rotate(sin(t*1.6)*.007);
  c.globalAlpha=.23;c.save();c.scale(1,-.4);c.drawImage(ship,0,-153,468,156);c.restore();
  c.globalAlpha=1;
  for(let i=0;i<39;i++){
   const age=(t*.42+i/39)%1;
   c.globalAlpha=.24*(1-age);
   halo(207-128*age,-134-84*age+sin(i)*5,7+age*27)
  }
  c.globalAlpha=1;c.drawImage(ship,0,-153,468,156);
  c.globalCompositeOperation='lighter';halo(224,-111,24);halo(410,-64,17);
  for(let i=0;i<145;i++){
   const age=(t*.42+i/145)%1;
   c.globalAlpha=.8*(1-age);c.fillStyle=i%3?'#8ee9f2':'#ffe7b9';
   c.fillRect(431-age*605,1+sin(i*6.41+t*3)*5+age*age*37,4+i%23,1.5)
  }
  c.restore();
  for(let i=0;i<5;i++){
   const a=1020-(t*47+92*i)%1220,b=60+i*13+10*sin(t+i),h=9*sin(t*4+i);
   c.strokeStyle='#ffefc6';c.lineWidth=2;c.beginPath();c.moveTo(a-14,b+h);c.quadraticCurveTo(a-4,b-3,a,b+4);c.quadraticCurveTo(a+6,b-3,a+14,b+h);c.stroke()
  }
 }
 function fire(x,y){launch(x,y);if(reduced){bursts.at(-1).t=time-.65;last=-100;draw(0)}}
 canvas.onclick=e=>{
  const r=canvas.getBoundingClientRect();
  fire((e.clientX-r.left)*1000/r.width,Math.max(80,Math.min(220,(e.clientY-r.top)*724/r.height)))
 };
 canvas.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fire(230+random()*530,135)}};
 Promise.all([coast.decode(),ship.decode()]).then(()=>draw(performance.now())).catch(()=>{canvas.hidden=true});
 return ()=>{disposed=true;cancelAnimationFrame(raf)}
}
