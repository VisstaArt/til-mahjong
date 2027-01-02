// The ferry follows a single course parallel to the quay. The only stop is
// at the landing. Distance is the integral of the cruising speed envelope.
function istanbulFerry(c,ship){
 const dock=201,w=298,h=w/3,left=-w-8,arrival=6.55,brake=3.5;
 const cruise=(dock-left)/(arrival-brake/2),accel=4.2;
 const integral=u=>u*u*u*(1-u/2);
 let phase='away',clock=0,depart=false,lamps=0;
 function cue(n,previous){
  lamps=n>=6?1:0;
  depart=n>=7;
  if(n===1){phase='away';clock=0}
  else if(phase==='away'||n===2&&previous>2){phase='arriving';clock=0}
  else if(!depart&&phase==='sailing'){phase='moored';clock=0}
 }
 function pose(dt,still){
  if(still)return {x:still===1?left:still===2?-60:dock+Math.max(0,still-6)*152,speed:0};
  clock+=dt;
  if(phase==='away')return {x:left,speed:0};
  if(phase==='arriving'){
   const remaining=arrival-clock;
   if(remaining>=brake)return {x:left+cruise*clock,speed:cruise};
   if(remaining>0){
    const u=remaining/brake;
    return {x:dock-cruise*brake*integral(u),speed:cruise*u*u*(3-2*u)}
   }
   phase='moored';clock=0
  }
  if(phase==='moored'){
   if(depart){phase='sailing';clock=0}
   return {x:dock,speed:0}
  }
  const u=Math.min(1,clock/accel);
  return {x:dock+56*(accel*integral(u)+Math.max(0,clock-accel)),speed:56*u*u*(3-2*u)}
 }
 function render(pos,t,light){
  const {x,speed}=pos;
  if(!ship.naturalWidth||x<-w||x>1400)return;
  const v=Math.min(1,speed/73),y=444+1.15*Math.sin(1.45*t)+.5*Math.sin(2.04*t);
  c.save();c.translate(x+w/2,y);c.rotate(.0027*Math.sin(t*1.32));c.translate(-w/2,0);
  // The dark contact line, broken gold reflections, and a V-shaped wake
  // are drawn at the hull's waterline. No spray while tied up.
  c.save();c.globalAlpha=.38;c.fillStyle='#07171c';
  c.beginPath();c.ellipse(w*.48,-3,w*.482,5,0,0,Math.PI*2);c.fill();c.restore();
  const sw=ship.naturalWidth,sh=ship.naturalHeight;
  for(let j=0;j<31;j++){
   c.globalAlpha=.36*(1-j/31);
   c.drawImage(ship,0,sh*(.926-.029*j),sw,sh*.029,Math.sin(t*2+j*1.62)*(.8+j*.4),j*1.53-2,w,1.6)
  }
  if(v>.001){
   c.fillStyle='#c4efed';
   for(let j=0;j<135;j++){
    const u=(j*.618+t*.36)%1,p=(1-u)*v;
    c.globalAlpha=p*(.18+.32*Math.sin(j*28)**2);
    c.fillRect(19-(148*v+43)*u, -4+(j%2?1:-1)*u*(18+Math.sin(j*41)*8)+Math.sin(j*15)*2,3+9*p,1.35)
   }
   for(let j=0;j<45;j++){
    const u=(j*.618+t*.84)%1;
    c.globalAlpha=.62*v*(1-u);
    c.fillRect(w*.943-u*66,-5+Math.sin(j*33)*2+u*7,2+u*7,1.45)
   }
  }
  c.globalAlpha=1;
  c.drawImage(ship,0,-h,w,h);
  if(lamps)for(let j=0;j<8;j++)light(w*(.102+j*.074),-h*.415,13,.45);
  c.restore()
 }
 return {cue,pose,render}
}
