// Coordinates refer to the letter at (3,365) in the original 1448 × 1086 atlas.
// Only this matte can change. The seal and the nib crossing the paper are holes.
const paperFire=(()=>{
 const W=718,H=356,steps=[-45,131,251,564];
 const wood=new Image();
 wood.src='walnut.webp';
 let map;
 const clamp=v=>Math.max(0,Math.min(1,v));
 function prepare(){
  if(map)return map;
  const temp=document.createElement('canvas');
  temp.width=W;temp.height=H;
  const c=temp.getContext('2d',{willReadFrequently:true});
  const paper=new Path2D('M131 124 Q186 126 224 113 Q284 99 323 109 Q352 91 388 86 L434 83 522 64 553 144 579 194 590 201 604 216 526 193 498 182 469 180 485 200 517 210 532 219 590 240 636 259 652 286 668 305 609 318 539 330 Q486 315 440 343 Q403 326 356 332 L310 342 289 341 232 356 179 356 169 265 158 246 Z');
  const seal=new Path2D('M371 269 Q374 264 382 262 Q384 254 399 254 Q409 245 423 251 Q437 249 443 262 Q467 267 454 283 Q458 299 438 302 L432 314 421 307 399 305 Q379 302 378 290 Q365 282 371 269Z');
  c.fill(paper);c.lineWidth=2.4;c.stroke(paper);c.globalCompositeOperation='destination-out';c.fill(seal);
  const alpha=c.getImageData(0,0,W,H).data;
  c.globalCompositeOperation='source-over';
  c.drawImage(wood,0,0,W,H);
  const desk=c.getImageData(0,0,W,H).data;
  let seed=40973;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const grid=Float32Array.from({length:65536},rand);
  function noise(x,y){
   const a=Math.floor(x),b=Math.floor(y),i=a&255,j=b&255,k=(a+1)&255,l=(b+1)&255;
   const dx=x-a,dy=y-b,u=dx*dx*(3-2*dx),v=dy*dy*(3-2*dy);
   return ((1-u)*grid[256*j+i]+u*grid[256*j+k])*(1-v)+((1-u)*grid[256*l+i]+u*grid[256*l+k])*v
  }
  // A single permanent ignition time per fibre keeps earlier damage in place.
  const arrival=new Float32Array(W*H),ash=new Uint8Array(W*H),pixels=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const i=x+y*W;
   if(!alpha[4*i+3])continue;
   const grain=rand();
   const coarse=noise(x/48,y/30),detail=noise(x/11,y/8),fine=noise(x/4,y/3);
   const d=Math.hypot(x-173,(y-332)*1.27);
   arrival[i]=d+60*(coarse-.5)+32*(noise(x/22,y/17)-.5)+23*(detail-.5)+11*(fine-.5)+6*(grain-.5);
   const dust=clamp((.6*detail+.4*fine-.46)*3.9);
   ash[i]=dust*(8+grain*29)+grain*5;
   if(x>470&&y>180&&y<219+(x-520)*.43&&y>196+(x-520)*.43){
    desk[i*4]*=.48;desk[i*4+1]*=.48;desk[i*4+2]*=.48;
   }
   pixels.push(i)
  }
  return map={alpha,desk,arrival,ash,pixels:new Uint32Array(pixels),noise}
 }
 function mount(scene,initial=0){
  const canvas=document.createElement('canvas');
  canvas.className='paper-burn';canvas.width=W;canvas.height=H;
  canvas.setAttribute('aria-hidden','true');scene.querySelector('.art').after(canvas);
  const ctx=canvas.getContext('2d'),frame=ctx.createImageData(W,H),out=frame.data;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf=0,serial=0,from=initial,position=initial,dest=initial,stopped=false;
  const at=n=>{
   const i=Math.min(2,Math.floor(n));return steps[i]+(steps[i+1]-steps[i])*(n-i)
  };
  function paint(radius,t,heat){
   const {alpha,desk,arrival,ash,pixels,noise}=prepare();
   out.fill(0);
   // The hot front leaves a ragged, cooling rim. Moisture varies across fibres.
   for(let k=0;k<pixels.length;k++){
    const i=pixels[k],p=i*4,depth=radius-arrival[i];
    if(depth< -92)continue;
    const y=Math.floor(i/W),x=i-y*W;
    let r=0,g=0,b=0,a=0;
    if(depth>0){
     const d=clamp(depth/17),soot=ash[i],m=.54+.4*d;
     r=desk[p]*m+soot*.95;g=desk[p+1]*m+soot*.84;b=desk[p+2]*m+soot*.75;a=1;
    }else if(depth> -29){
     const u=clamp(1+depth/29);
     r=113-94*u;g=44-32*u;b=13-4*u;a=clamp(u*1.8)
    }
    if(heat>0&&depth<42){
     const flick=noise(x/15+2.7*t,y/16+5*t);
     const front=clamp(1-Math.abs(depth+2)/10);
     const coal=heat*front*front*(.53+flick);
     // Rising tongues narrow with height. Two advected turbulence fields
     // bend them sideways without moving the parchment or its char line.
     const shear=noise(x/42,y/51+2.5*t);
     const flame=noise((x+32*shear)/17,y/34+4.6*t);
     const plume=clamp((flame*.64+flick*.22+shear*.14-.31)*2.1);
     const tip=clamp((plume+depth/76-.08)*3.2)*clamp(1-depth/16)*heat;
     const fire=clamp(tip+coal);
     const halo=heat*clamp(1-Math.abs(depth)/41)**2;
     if(fire>0||halo>0){
      const mix=clamp(fire+halo*.42);
      const weight=mix/(mix+a*(1-mix));
      const core=clamp(coal+.68*tip+halo*.12);
      r+=(255-r)*weight;
      g+=(52+197*core-g)*weight;
      b+=(8+175*core**3-b)*weight;
      a+=mix*(1-a)
     }
    }
    out[p]=r;out[p+1]=g;out[p+2]=b;out[p+3]=a*alpha[p+3]
   }
   ctx.putImageData(frame,0,0)
  }
  async function move(stage,instant=false){
   const token=++serial;
   cancelAnimationFrame(raf);from=position;dest=stage;
   if(!dest){position=0;ctx.clearRect(0,0,W,H);return}
   try{await wood.decode()}catch{return}
   if(stopped||serial!==token)return;
   if(instant||still||from===dest){position=dest;paint(at(dest),0,0);return}
   prepare();
   const duration=stage===3?3450:stage===2?1850:1550;
   const began=performance.now();
   let last=-100;
   function draw(now){
    if(stopped||serial!==token)return;
    const ms=now-began;
    if(ms-last>=32){
     last=ms;
     const u=clamp(ms/duration);
     position=from+(dest-from)*(u*(1.24-.24*u));
     const heat=clamp(ms/170)*clamp((duration+850-ms)/850);
     paint(at(position),ms/1000,heat)
    }
    if(ms<duration+850)raf=requestAnimationFrame(draw);
    else{position=dest;paint(at(position),0,0)}
   }
   raf=requestAnimationFrame(draw)
  }
  return {move,get position(){return position},stop(){stopped=true;serial++;cancelAnimationFrame(raf)}}
 }
 return mount
})();
