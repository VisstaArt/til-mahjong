'use strict';
function galataWalk(city,reduced){
 const lines=[
  ['İskele nerede?','Где причал?','Зажигаются фонари у воды','İSKELE'],
  ['Şu kuleyi görüyor musun?','Видишь вон ту башню?','Башня по ту сторону залива','HALİÇ'],
  ['Karaköy’e yaklaşıyoruz.','Мы приближаемся к Каракёю.','Всё ближе к набережной','KARAKÖY'],
  ['Burada inelim.','Давай выйдем здесь.','Выходим у причала','KIYI'],
  ['Galata Kulesi’ne nasıl gidebilirim?','Как мне пройти к Галатской башне?','От набережной к старым улочкам','GALATA'],
  ['Bu sokaktan yukarı çıkın.','Поднимитесь по этой улице.','Вверх по брусчатке','SOKAK'],
  ['Solda bir çanta dükkânı var.','Слева магазин сумок.','Мимо освещённых витрин','SOLDA'],
  ['Sağdaki kafeyi geçin.','Пройдите мимо кафе справа.','Кафе остаётся позади','SAĞDA'],
  ['Kule çok yakın.','Башня совсем близко.','Над крышами уже виден шпиль','KULE'],
  ['Düz devam edelim.','Пойдём дальше прямо.','Последний подъём','SOKAK'],
  ['İleride bir meydan var.','Впереди площадь.','Ещё несколько шагов до площади','MEYDAN'],
  ['İşte Galata Kulesi!','Вот и Галатская башня!','Ты дошла до башни!','GALATA']
 ];
 const el=document.createElement('canvas');el.width=1200;el.height=600;el.className='lens';el.setAttribute('aria-hidden','true');
 city.prepend(el);
 const c=el.getContext('2d'),photos=['galata','lane','square'].map(name=>{
  const img=new Image();img.src=name+'.webp';return img
 });
 const clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>clamp(v)**2*(3-2*clamp(v));
 // A single field of view for the entire photograph keeps masonry and
 // window frames straight, including when moving between successive cues.
 c.imageSmoothingQuality='high';
 function show(img,scale,anchorX,anchorY,alpha=1){
  const w=el.width*scale,h=el.height*scale;
  c.globalAlpha=alpha;
  c.drawImage(img,(el.width-w)*anchorX,(el.height-h)*anchorY,w,h);
  c.globalAlpha=1
 }
 let progress=1,velocity=0,carry=0,active=false,redraw=()=>{},arrival=null;
 photos.forEach(img=>img.onload=()=>{if(reduced&&active)redraw()});
 function set(on,n,reset,paint){
  active=on;redraw=paint;carry=0;arrival=null;city.classList.toggle('walking',on);
  city.classList.toggle('street',on);

  if(reset||reduced){progress=n;velocity=0}
 }
 function render(n,dt,automatic,age){
  if(automatic&&n<11)carry=Math.max(carry,clamp(age/3.3));
  const target=n+carry;
  // Critically damped travel: a tap in mid-step never resets the camera.
  const freq=4.15,d=progress-target,b=velocity+freq*d,fall=Math.exp(-freq*dt);
  progress=reduced?n:target+(d+b*dt)*fall;
  velocity=(velocity-freq*b*dt)*fall;
  if(!active)return 0;
  const [quay,lane,tower]=photos;
  const street=lane.naturalWidth?smooth((progress-4.12)/.80):0;
  // The first unobstructed view belongs to the last phrase, even in autoplay.
  if(n===12&&tower.naturalWidth&&arrival===null)arrival=age;
  const time=arrival===null?0:reduced?8:age-arrival;
  const square=arrival===null?0:smooth(time/1.12);
  const a=clamp((progress-1)/3.85),magnify=1+.43*a*a;
  if(street<1&&square<1&&quay.naturalWidth)show(quay,magnify,686/1200,8/600);
  if(street>0&&square<1){
   const travel=clamp((progress-4.12)/7.88);
   show(lane,1+.61*travel,.50,.014,street)
  }
  if(square>0){
   show(tower,1,.5,.5,square);
   celebrate(time,square)
  }
  return {level:1-Math.max(street,square),magnify}
 }
 // Small pre-rendered light sprites keep the two fireworks inexpensive on phones.
 const light=document.createElement('canvas');
 light.width=light.height=96;
 const ink=light.getContext('2d'),glow=ink.createRadialGradient(48,48,0,48,48,48);
 for(const [stop,color] of [[0,'#fffce8'],[.10,'#ffdf88'],[.26,'#ffbc4a88'],[.6,'#ffad392a'],[1,'#ff8b2c00']])glow.addColorStop(stop,color);
 ink.fillStyle=glow;ink.fillRect(0,0,96,96);
 function shine(x,y,w,h,power){
  if(power<=0)return;
  c.globalAlpha=clamp(power);c.drawImage(light,x-w,y-h,w*2,h*2)
 }
 function star(x,y,r,power){
  shine(x,y,r,r,power*.65);
  shine(x,y,r*1.25,2,power);shine(x,y,2,r,power)
 }
 function firework(x,y,r,t,seed){
  if(t<-.62||t>2.4)return;
  if(t<0){
   const rise=1+t/.62;
   shine(x+13*t,y+145*t*t,6,21,rise);
   shine(x+13*t,y+145*t*t+13,2,21,rise*.6);
   return
  }
  const flash=Math.exp(-t*7);
  shine(x,y,r,r,flash*.88);star(x,y,46,flash);
  shine(x,577,125,17,flash*.48);
  // Perspective, air drag and gravity for the ember trails.
  const distance=1-Math.exp(-2.35*t),tail=1-Math.exp(-2.35*Math.max(0,t-.115));
  for(let i=0;i<69;i++){
   const a=i*2.39996+seed,spread=r*Math.sqrt(1-((i+.5)/34.5-1)**2)*(.9+.1*Math.sin(i*31));
   const u=Math.cos(a)*spread,v=Math.sin(a)*spread;
   const px=x+distance*u,py=y+distance*v+24*t*t;
   const fade=clamp((1.48+.76*Math.sin(i*7.3)-t)*1.7);
   if(!fade)continue;
   const p=fade*(.76+.24*Math.cos(t*18+i*11));
   c.globalAlpha=p*.8;c.strokeStyle=i%4?'#ffbd61':'#fffbeb';c.lineWidth=1.65;
   c.beginPath();c.moveTo(x+tail*u,y+tail*v+24*Math.max(0,t-.115)**2);c.lineTo(px,py);c.stroke();
   shine(px,py,6,6,p);
   if(i%8===0)star(px,py,10,p)
  }
 }
 function celebrate(t,alpha){
  c.save();
  // A wave of light runs from the cobbles through the balcony to the finial.
  const lift=smooth((t-.62)/1.62),front=580-540*lift;
  const dusk=alpha*(1-lift);
  c.fillStyle='rgba(3,14,45,'+.36*dusk+')';c.fillRect(0,0,1200,600);
  c.globalCompositeOperation='lighter';
  const pulse=(y)=>Math.exp(-(((front-y)/81)**2));
  for(const x of [360,285,165,45,826,891,964,1187]){
   const y=x<600?488-(360-x)*.25:484-(x-826)*.19;
   const power=smooth((t-.55-Math.abs(600-x)*.0009)/.38);
   shine(x,y,38,41,power*.51);
   shine(x,566,23,54,power*.22)
  }
  for(const x of [524,600,672]){
   shine(x,496,70,131,.48*pulse(496));shine(x,565,26,58,lift*.18+.42*pulse(520))
  }
  for(const y of [422,335,260,201,145,85]){
   const gap=Math.min(71,y*.35);
   for(const side of [-1,1])shine(600+side*gap,y,69,94,.47*pulse(y))
  }
  for(let i=0;i<11;i++){
   const a=(i-5)*.275;
   shine(600+Math.sin(a)*84,203-4*Math.cos(a),18,31,smooth((t-1.54-Math.abs(i-5)*.065)/.3)*.53)
  }
  const peak=Math.exp(-(((t-2.26)/.27)**2));
  star(600,43,34+57*peak,lift*(.74+.19*Math.sin(t*2))+peak);
  firework(404,131,94,t-2.54,2);
  firework(793,155,111,t-3.03,5);
  firework(318,211,61,t-3.85,9);
  firework(859,99,63,t-4.14,4);
  for(let i=0;i<46;i++){
   const life=((t+i*1.418)%4)/4,x=600+Math.sin(i*31.2)*(.32+life)*430;
   const y=596-life*(110+140*(1+Math.cos(i*12.28)));
   const intensity=lift*Math.sin(life*Math.PI)**2*(.48+.39*Math.cos(i+t*3));
   if(i%5)shine(x,y,5,6,intensity);
   else star(x,y,10,intensity)
  }
  c.restore()
 }
 return {lines,set,render}
}
