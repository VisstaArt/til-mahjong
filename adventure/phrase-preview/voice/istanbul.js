'use strict';
// Standalone art test. Sample fillers for the open-ended travel phrases are
// local to this scene. No exercise IDs, account, recordings or awards.
(()=>{
const $=id=>document.getElementById(id);
const shots=[
 ['İskele nerede?', 'Где причал?', 'У воды зажигаются фонари','İSKELE'],
 ['Buradan Kadıköy’e vapur var mı?', 'Отсюда есть паром до Кадыкёя?', 'Слева появляется паром','KADIKÖY'],
 ['Vapurlar ne sıklıkta kalkıyor?', 'Как часто ходят паромы?', 'Паром подходит к причалу','VAPUR'],
 ['Bilet gişesi nerede?', 'Где билетная касса?', 'В павильоне загорается свет','GİŞE'],
 ['Kadıköy’e bir vapur bileti rica ediyorum.', 'Один билет на паром до Кадыкёя, пожалуйста.', 'Билет на руках','1 YOLCU'],
 ['Bir sonraki vapur ne zaman kalkıyor?', 'Когда отправляется следующий паром?', 'На борту вспыхивают огни','KALKIŞ'],
 ['Aktarma yapmam gerekir mi?', 'Мне нужно будет пересаживаться?', 'Паром отходит от причала','KARAKÖY → KADIKÖY'],
 ['Karşıya geçiş ne kadar zaman alır?', 'Сколько времени занимает переправа?', 'За кормой расходятся волны','YOLCULUK'],
 ['Martılara bak!', 'Посмотри на чаек!', 'Над водой пролетают чайки','MARTILAR'],
 ['Şehrin ışıkları ne kadar güzel!', 'Как красивы огни города!', 'На склоне загораются окна','İSTANBUL'],
 ['Şu kulenin adı ne?', 'Как называется вон та башня?', 'Последние лучи на каменных стенах','KULE'],
 ['Galata Kulesi nerede?', 'Где Галатская башня?', 'Найди башню и коснись её на панораме','GALATA']
];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const c=document.querySelector('canvas').getContext('2d'),ship=new Image();
ship.src='../vapur.webp';
let n=0,timer,auto=false,found=false,begin=0,last=-100,raf,started=false;
const {sin,cos,PI}=Math,clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
const ferry=istanbulFerry(c,ship),walk=galataWalk($('city'),reduced);
const options=new URLSearchParams(location.search);
let view=['water','ferry'].includes(options.get('view'))?options.get('view'):'foot';
if(options.get('from')==='pier'){
 const link=document.querySelector('header .back');link.href='./index.html#pier';link.textContent='‹ У причала'
}
let flockStart=0,previousFrame=0;
const current=()=>view==='foot'?walk.lines:shots;
function setView(next){
 const switchWalk=(next==='foot')!==(view==='foot');
 view=next;
 for(const id of ['foot','ferry','water'])$(id).setAttribute('aria-pressed',id===view);
 $('where').textContent=view==='foot'?'Каракёй · Путь к Галатской башне':'Золотой Рог · Набережная Каракёя';
 if(n&&switchWalk){pause();move(1)}
 else if(n&&!found){
  $('event').textContent=caption(n);
  if(reduced)draw(performance.now())
 }
}
function caption(k){
 const water={2:'Отблески заката на воде',3:'Огни вдоль набережной',6:'Вечер на причале',7:'Свет на гребнях волн',8:'Золотая дорожка на воде'};
 return (view==='water'&&water[k])||current()[k-1][2]
}
for(const id of ['foot','ferry','water'])$(id).onclick=()=>setView(id);
setView(view);
const steps=shots.map(()=>$('steps').appendChild(document.createElement('i')));
function pause(){
 clearTimeout(timer);auto=false;$('auto').textContent='Автопоказ'
}
function schedule(){
 clearTimeout(timer);
 if(auto&&n<12)timer=setTimeout(()=>move(n+1),3300);
 else pause()
}
function say(text){
 pause();
 const error=()=>{$('tip').textContent='Голос для турецкого языка недоступен на этом устройстве.'};
 try{
  speechSynthesis.cancel();
  const voices=speechSynthesis.getVoices(),voice=voices.find(activeCourse.matchesVoice);
  if(voices.length&&!voice)return error();
  const u=new SpeechSynthesisUtterance(text);u.lang=activeCourse.locale;u.rate=.82;
  if(voice)u.voice=voice;
  u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))error()};
  speechSynthesis.speak(u)
 }catch{error()}
}
function move(k){
 window.speechSynthesis?.cancel();
 const previous=n;n=k;begin=performance.now();found=false;
 ferry.cue(n,previous);
 walk.set(view==='foot',n,n===1||previous===0,()=>draw(performance.now()));
 const won=view==='foot'&&n===12;
 $('walk').classList.toggle('won',won);
 $('tower').setAttribute('aria-label',won?'Узнать историю Галатской башни':'Галатская башня');
 if(n===9)flockStart=begin;
 $('boarding').hidden=n<5||view==='foot';
 $('fact').hidden=true;$('script').hidden=false;
 const [tr,ru,,stamp]=current()[n-1];
 $('tr').textContent=tr;$('ru').textContent=ru;$('stamp').textContent=stamp;
 $('event').textContent=caption(n);$('count').textContent=n+' из 12';
 $('ticketBody').classList.remove('refresh');void $('ticketBody').offsetHeight;$('ticketBody').classList.add('refresh');
 steps.forEach((s,i)=>s.classList.toggle('on',i<n));
 $('back').disabled=n===1;$('auto').hidden=$('next').hidden=n===12;
 $('tower').hidden=n!==12;$('help').hidden=n!==12||won;
 $('story').hidden=$('replay').hidden=!won;
 $('tower').classList.remove('hint');$('city').classList.toggle('hunt',n===12&&!won);
 $('tip').textContent=n===12?(won?'':'Нажми на башню, чтобы открыть её историю.'):'Демо без микрофона. Повтори вслух или включи автопоказ.';
 schedule();cancelAnimationFrame(raf);last=-100;draw(begin)
}
function enter(){
 if(started)return;
 started=true;$('mirror').classList.add('crossing');
 setTimeout(()=>{
  $('gate').hidden=true;$('walk').hidden=false;
  const tour=options.get('tour');
  move(view!=='foot'?1:tour==='final'?11:tour==='street'?5:1);
  if(options.has('tour')&&!reduced){auto=true;$('auto').textContent='Пауза';schedule()}
 },reduced||options.get('from')==='pier'?0:1980)
}
$('go').onclick=document.querySelector('.portal').onclick=enter;
$('listen').onclick=()=>say(current()[n-1][0]);$('name').onclick=()=>say('Galata Kulesi');
$('back').onclick=()=>{pause();move(n-1)};
$('next').onclick=()=>{pause();move(n+1)};
$('auto').onclick=()=>{if(auto)return pause();auto=true;$('auto').textContent='Пауза';schedule()};
$('again').onclick=()=>{move(1)};
$('help').onclick=()=>{$('tower').classList.add('hint');$('tip').textContent='Ищи каменную башню с острой крышей правее центра.'};
$('replay').onclick=()=>{pause();move(12)};
$('story').onclick=()=>$('tower').click();
$('city').onclick=e=>{
 if(n!==12||found)return;
 if(e.target!==$('tower')){if(view!=='foot')$('tip').textContent='Чуть выше домов. Попробуй ещё раз.';return}
 found=true;if(view!=='foot')begin=performance.now();
 $('city').classList.remove('hunt');$('tower').hidden=true;$('script').hidden=true;$('fact').hidden=false;
 if(reduced)draw(begin)
};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();window.speechSynthesis?.cancel()}});
window.addEventListener('pagehide',()=>{pause();window.speechSynthesis?.cancel();cancelAnimationFrame(raf)});
window.addEventListener('pageshow',e=>{if(e.persisted&&n)draw(performance.now())});
ship.onload=()=>{if(reduced&&n)draw(performance.now())};
function halo(x,y,r,alpha,color='#ffb739'){
 if(alpha<=0)return;
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=clamp(alpha);
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(.35,color+'66');g.addColorStop(1,color+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
function gull(x,y,r,t){
 c.save();c.translate(x,y);c.scale(r,r);c.rotate(.09*sin(t));
 const flap=.42*sin(t*2)+.3;
 for(const d of [-1,1]){
  c.save();c.scale(d,1);c.beginPath();c.moveTo(-.08,.06);
  c.quadraticCurveTo(.5,-flap-.2,1,-flap*.77);c.quadraticCurveTo(.49,-flap,.08,.12);
  c.fillStyle=d===1?'#35404b':'#5e5853';c.fill();
  c.strokeStyle='#ffe4bd';c.lineWidth=.03;c.stroke();c.restore()
 }
 c.restore()
}
function draw(ms){
 if(!reduced)raf=requestAnimationFrame(draw);
 if(ms-last<15&&!reduced)return;last=ms;
 const dt=Math.max(0,Math.min(.08,(ms-previousFrame)/1000));previousFrame=ms;
 const t=reduced?3:ms/1000,age=reduced?5:(ms-begin)/1000;
 const step=k=>n>k?1:n<k?0:ease(age/1.65);
 c.clearRect(0,0,1200,600);
 const boat=ferry.pose(dt,reduced?n:0);
 c.save();
 if(view==='foot'){
  const {level,magnify}=walk.render(n,dt,auto,age)||{};
  if(!level){c.restore();return}
  c.translate(-686*(magnify-1),-8*(magnify-1));c.scale(magnify,magnify);
  c.globalAlpha=level
 }
 // Independently dim the quayside and hillside before their cues.
 const shade=c.createLinearGradient(0,0,0,600);
 shade.addColorStop(0,'rgba(2,12,47,.08)');shade.addColorStop(.46,'rgba(0,17,48,'+(.57-.5*step(10))+')');
 shade.addColorStop(.66,'rgba(1,19,44,'+(.44-.28*step(4))+')');shade.addColorStop(1,'rgba(5,21,38,.22)');
 c.fillStyle=shade;c.fillRect(0,0,1200,600);
 for(const [px,py] of [[97,351],[365,316],[420,306],[589,346],[692,349],[709,332],[851,357],[1131,331]]){
  halo(px,py,30,step(1)*.67);halo(px,py,6,step(1))
 }
 for(let i=0;i<8;i++)halo(284+i*31,375,39,step(4)*.47);
 for(const [px,py] of [[195,290],[388,249],[489,222],[507,292],[647,256],[820,271],[837,271],[927,286],[1011,185],[1111,338]]){
  halo(px,py,32,step(10)*.49)
 }
 halo(686,154,103,step(11)*.35);
 if(found)halo(686,130,155,.17+.46*Math.exp(-((age-.55)**2)/.18));
 // Reflections, each tied to a separate bright patch on the shoreline.
 for(let j=0;j<320;j++){
  const z=(j*.618)%1,phase=j*15.4;
  const xx=[55,148,260,471,589,699,830,948,1090][j%9]+(10+z*46)*sin(phase+.43*t);
  c.fillStyle='rgba(255,219,132,'+(.13+.12*cos(phase+3*t))+')';
  c.fillRect(xx,409+z*z*187+sin(phase+2*t)*z*4,3+z*24,1+2*z)
 }
 if(view==='ferry')ferry.render(boat,t,halo);
 c.restore();
 if(n>=9&&view!=='foot'){
  for(let i=0;i<5;i++){
   const flight=reduced?1:ease(((ms-flockStart)/1000+i*.28)/4);
   const xx=1320*(1-flight)+(232+120*sin(t*.32+i*.51)+i*43)*flight;
   gull(xx,85+32*sin(i*9+t*.62)+i*13,10+i*2.4,t*1.7+i)
  }
 }
}
if(options.has('tour'))enter();
})();
