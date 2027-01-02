'use strict';
// Story map for the Istanbul chapter. An illustrated itinerary, not street directions.
// A preview is an in-memory cursor. Only the course can complete an actual day.
const IstanbulAtlas=(()=>{
 const sites=[[110,355],[307,408],[454,246],[939,180],[718,416],[975,507],
  [710,665],[989,782],[799,859],[946,1067],[685,1039],[207,1114]];
 const bends=[[204,445],[449,396],[706,19],[909,349],[867,355],[942,653],[779,820],[945,912],[939,836],[832,1169],[463,919]];
 const chapters=['Галата','Бешикташ','Ускюдар','Кадыкёй','Каракёй','Эминёню','Султанахмет','Гюльхане','Султанахмет','Беязыт','Сулеймание','Эминёню'];
 const parts=[
  [0,3,'В кафе','Заказать кофе и завтрак, уточнить состав и цену.'],
  [3,6,'В гостях и в лавке','Предложить угощение, узнать, что есть в продаже, и расплатиться.'],
  [6,8,'На рынке','Сравнить цены, попросить нужный вес и проверить сумму.'],
  [8,12,'К Босфору','Объяснить дорогу, купить билет и договориться о встрече на берегу.']
 ];
 const section=i=>parts.find(([start,end])=>i>=start&&i<end);
 const title=i=>({0:'Кофе с собой',1:'Завтрак для друзей',9:'Компас Ялчына'})[i]||dayLessons[i].title;
 const intro=i=>({
  0:'Закажи кофе с молоком без сахара и забери его с собой.',
  1:'Лейла ждёт тебя на набережной. Закажи к завтраку два чая и три симита.',
  9:'Забери компас у Ялчына и уточни время переправы в Каракёй.'
 })[i]||dayLessons[i].intro;
 const holidayLine=i=>i===9?'Vapurla gidiyorum.|Я еду на пароходе.':dayLessons[i].lines[0];
 function syllabus(done){
  return '<summary><span>Темы 12 занятий</span><b>Пройдено '+done+' из 12</b></summary><div>'+parts.map(([start,end,name,goal])=>
   '<section><h3>'+name+'</h3><p>'+goal+'</p>'+dayLessons.slice(start,end).map((_,k)=>{
    const j=start+k;
    return '<button type="button" class="'+state(j,done)+'" data-outline="'+j+'"><i>'+(j+1)+'</i>'+title(j)+'<b>'+(j<done?'✓':j===done?'Ты здесь':'›')+'</b></button>'
   }).join('')+'</section>').join('')+'</div>'
 }
 const memories=[
  'Ты заказала большой кофе с молоком без сахара и забрала его с собой.',
  'Ты заказала чай и симиты к завтраку. Бариста уже узнаёт тебя.',
  'Симитов не осталось, зато ты выбрала начинку и уточнила цену завтрака.',
  'Лейла заглянула на чай. Ты предложила ей напиток и накрыла на стол.',
  'Ты узнала, что есть в лавке Хамди-бея и за чем стоит вернуться.',
  'Ты купила воду и хлеб и уточнила, можно ли заплатить картой.',
  'Ты сравнила две цены на яблоки и проверила сумму покупки.',
  'Ты разобралась, сколько клубники и черешни взять для двоих.',
  'Ты объяснила водителю, к какой пристани ехать, и спросила о времени.',
  'Ты забрала компас у Ялчына и узнала, сколько длится переправа.',
  'Ты нашла кассу и узнала, когда следующий рейс в Эминёню.',
  'Ты заказала завтрак на двоих на палубе и договорилась об обеде на берегу.'
 ];
 const relic=i=>{
  if(i===0||i===11)return '<i aria-hidden="true" class="cityIcon enamel e'+(i===0?3:0)+'"></i>';
  if(i===9)return '<svg class="cityTalk" viewBox="0 0 48 48" aria-hidden="true"><path fill="#119999" d="M22 18H37Q44 18 44 25V32Q44 37 39 38L41 44 30 38H22Q16 38 16 32V24Q16 18 22 18Z"/><path fill="#fff5ca" d="M10 5H28Q35 5 35 13V21Q35 27 28 27H19L8 34 10 27Q3 27 3 21V12Q3 5 10 5Z"/><path d="M11 14h15m-15 5h9" stroke="#97631f" stroke-width="3"/></svg>';
  const j=i===10?8:i-1;
  return '<i aria-hidden="true" class="cityIcon citySprite" style="background-position:'+((j%3)*50)+'% '+Math.floor(j/3)*50+'%"></i>'
 };
 const arc=i=>'M'+sites[i].join(' ')+' Q'+bends[i].join(' ')+' '+sites[i+1].join(' ');
 const state=(i,done)=>i<done?'visited':i===done?'current':'ahead';
 const label={visited:'Пройдено',current:'Ты здесь',ahead:'Впереди'};
 const pos=([x,y])=>'left:'+x/11.22+'%;top:'+y/14.02+'%';
 function scene(done,moving){
  let tracks='',stops='';
  sites.forEach((pt,i)=>{
   if(i){
    const route=arc(i-1);
    tracks+='<path class="cityShadow" d="'+route+'"/><path '+(i<=done?'pathLength="1"':'')+' class="'+(i<=done?'cityGold':'cityFog')+(moving&&i===done?' newTrack':'')+'" d="'+route+'"/>';
    if(moving&&i===done)tracks+='<circle class="cityComet" r="15" fill="#fff6ad" stroke="#ffdc62"><animateMotion dur="1.15s" path="'+route+'" fill="freeze"/></circle>'
   }
   const type=state(i,done),spot=type==='current'||(done===12&&i===11);
   const badge=type==='visited'?'✓':type==='current'?'✦':'<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
   stops+='<button class="cityStop '+type+(spot?' focal':'')+'" type="button" style="'+pos(pt)+'" data-day="'+i+'" aria-label="День '+(i+1)+'. '+title(i)+'. '+label[type]+'" '+(spot?'aria-current="step"':'')+'><span class="cityJewel">'+relic(i)+'<b aria-hidden="true">'+badge+'</b></span>'+(spot?'<span class="hereSign">'+(done===12?'Финиш':'Ты здесь')+'</span>':'')+'</button>'
  });
  return '<div class="cityScene"><div class="cityShine"></div><svg viewBox="0 0 1122 1402" class="cityRoad" aria-hidden="true">'+tracks+'</svg>'+
   [['Karaköy',375,111],['Moda',796,285],['Kadıköy',510,784],['Eminönü',195,922]].map(([title,x,y])=>'<span class="district" lang="tr" style="'+pos([x,y])+'">'+title+'</span>').join('')+
   stops+'<div class="cityMeter"><span>'+(done===12?'Весь путь пройден':'Пройдено')+'</span><strong>'+done+' из 12</strong></div></div>'
 }
 // One cultural postcard per day. Coordinates belong to the illustration,
 // not to the address where the day's conversation takes place.
 const places=[
  [183,564,348,'Галатская башня','Galata Kulesi','Галата'],
  [207,145,91,'Дворец Долмабахче','Dolmabahçe Sarayı','Долмабахче'],
  [645,108,75,'Девичья башня','Kız Kulesi','Девичья башня'],
  [977,76,42,'Вокзал Хайдарпаша','Haydarpaşa Garı','Хайдарпаша'],
  [322,408,380,'Галатский мост','Galata Köprüsü','Мост'],
  [686,346,290,'Египетский базар','Mısır Çarşısı','Египетский базар'],
  [1050,459,330,'Айя-София','Ayasofya','Айя-София'],
  [1343,259,180,'Дворец Топкапы','Topkapı Sarayı','Топкапы'],
  [1345,852,703,'Голубая мечеть','Sultanahmet Camii','Голубая мечеть'],
  [932,853,720,'Гранд-базар','Kapalıçarşı','Гранд-базар'],
  [542,867,726,'Мечеть Сулеймание','Süleymaniye Camii','Сулеймание'],
  [551,519,461,'Пристань Эминёню','Eminönü İskelesi','Эминёню']
 ];
 // A continuous itinerary, in exactly the same coordinate system as the painting.
 const bendsInTown=[
  'C23 500 48 230','C324 188 470 60','C740 139 855 98',
  'C922 207 482 118','C460 408 578 309','C812 397 849 526',
  'C1234 452 1245 340','C1490 397 1510 710','C1210 921 1067 944',
  'C808 930 668 951','C416 795 409 585'
 ];
 function townPath(done,arrival=false){
  return bendsInTown.map((bend,i)=>{
   const path='M'+places[i].slice(0,2).join(' ')+bend+' '+places[i+1].slice(0,2).join(' ');
   const lit=arrival&&i===done-1;
   return '<g class="'+(lit?'traced ':'')+(i<done?'covered':i===done?'upNext':'remaining')+'"><path class="threadBase" d="'+path+'"/><path class="thread" '+(lit?'pathLength="1" ':'')+'d="'+path+'"/></g>'
  }).join('')
 }
 function panorama(stage,done,choose,arrival=false){
  let current=Math.min(11,done);
  stage.innerHTML='<div class="panFrame" aria-label="Карта Стамбула. Перемещай пальцем или стрелками." tabindex="0"><div class="townImage"></div><svg class="townThread" aria-hidden="true"><g>'+townPath(done,arrival)+'</g></svg><div class="townLabels">'+
   places.map((place,i)=>'<button type="button" class="monument '+state(i,done)+'" data-place="'+i+'" aria-label="'+place[3]+', день '+(i+1)+', '+label[state(i,done)]+'"><i aria-hidden="true">'+(i+1)+'</i><span>'+(i===done?'Ты здесь':place[5])+'</span></button>').join('')+
   '</div></div><div class="routeTools"><button class="seeAll" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4M7 14q1-6 5-2t5-2"/></svg>Весь маршрут</button><div class="routeScale"><button type="button" data-scale=".75757576" aria-label="Отдалить">−</button><button type="button" data-scale="1.32" aria-label="Приблизить">+</button></div><button type="button" class="locateMe"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/></svg>К себе</button></div>';
  const view=stage.querySelector('.panFrame'),world=stage.querySelector('.townImage');
  const thread=stage.querySelector('.townThread>g'),all=stage.querySelector('.seeAll');
  const labels=[...stage.querySelectorAll('[data-place]')],pointers=new Map();
  let origin,w,h,x=0,y=0,z,min,max,selected=current,moved=false,frame,stopAt=0,targetZoom;
  const clamp=(n,l,r)=>Math.max(l,Math.min(r,n));
  const bound=(a,space)=>space>=0?space/2:clamp(a,space,0);
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide=()=>z<=min*1.025;
  function paint(){
   x=bound(x,w-1536*z);y=bound(y,h-1024*z);
   world.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+z+')';
   thread.setAttribute('transform','translate('+x+' '+y+') scale('+z+')');
   view.classList.toggle('wholeCity',wide());
   view.classList.toggle('finePins',z<.32);
   all.setAttribute('aria-pressed',String(wide()));
   const rects=[];
   for(const i of new Set([selected,current,...places.keys()])){
    const pin=labels[i],p=places[i],u=x+z*p[0],v=y+z*p[1];
    const focus=i===selected,visible=u>=10&&u<=w-10&&v>=10&&v<=h-10;
    // Keep the circle centred on the street, even when its name extends sideways.
    const side=u>w/2?-1:1,available=side===1?w-u:u;
    const gap=focus?84:106;
    const name=visible&&!wide()&&z>.42&&available>gap+22&&v>18&&v<h-18&&(focus||i===current||z>=.70);
    const right=u+(side===1&&name?gap:18),left=u-(side===-1&&name?gap:18);
    const collision=rects.some(([l,r,t])=>Math.abs(v-t)<40&&left<r&&right>l);
    const show=name&&!collision;
    pin.style.opacity=visible?'1':'0';
    pin.style.pointerEvents=visible?'auto':'none';
    pin.classList.toggle('miniPin',!show);
    pin.classList.toggle('labelLeft',side<0);
    pin.classList.toggle('inspected',focus);
    pin.style.transform='translate3d('+u+'px,'+v+'px,0) translate(-50%,-50%)';
    if(visible)rects.push([show?left:u-18,show?right:u+18,v])
   }
  }
  function move(nx,ny,nz,smooth){
   cancelAnimationFrame(frame);
   const a=x,b=y,c=z,tx=bound(nx,w-1536*nz),ty=bound(ny,h-1024*nz);
   targetZoom=nz;
   if(!smooth||reduced()){x=tx;y=ty;z=nz;paint();return}
   const since=performance.now();
   function tick(t){
    const k=1-Math.pow(1-clamp((t-since)/570,0,1),3);
    x=a+(tx-a)*k;y=b+(ty-b)*k;z=c+(nz-c)*k;paint();
    if(k<1)frame=requestAnimationFrame(tick)
   }
   frame=requestAnimationFrame(tick)
  }
  function overview(smooth=true){move(0,0,min,smooth)}
  function focus(i,smooth=true,stayWide=false){
   selected=i;
   if(stayWide&&targetZoom===min){overview(false);return}
   const aim=places[i],s=clamp(Math.max(z,min*1.38,Math.min(h/542,.94)),min,max);
   move(w*.47-aim[0]*s,Math.min(h*.44-aim[2]*s,h-30-aim[1]*s),s,smooth)
  }
  function size(){
   const wasWide=!!min&&targetZoom===min;
   w=view.clientWidth;h=view.clientHeight;
   min=Math.min(w/1536,h/1024);max=Math.max(min*2.5,1.5);
   z=clamp(z||Math.min(h/535,1),min,max);
   if(wasWide)overview(false);else focus(selected,false)
  }
  function zoom(f){
   const s=clamp(targetZoom*f,min,max);
   if(s<=min*1.025)return overview();
   const [u,v]=places[selected];
   const cx=wide()?u*z+x:w/2,cy=wide()?v*z+y:h/2;
   move(w/2-(cx-x)*s/z,h/2-(cy-y)*s/z,s,true)
  }
  const resize=new ResizeObserver(()=>{if(w!==view.clientWidth||h!==view.clientHeight)size()});resize.observe(view);size();
  stage.querySelectorAll('[data-scale]').forEach(b=>b.onclick=()=>zoom(Number(b.dataset.scale)));
  stage.querySelector('.locateMe').onclick=()=>choose(current);
  all.onclick=()=>overview();
  labels.forEach((b,i)=>{
   b.onclick=()=>{if(performance.now()>=stopAt)choose(i)};
   b.onfocus=()=>{if(b.matches(':focus-visible')&&!pointers.size)focus(i)}
  });
  function position(){
   const [a,b]=pointers.values();
   if(!b)return {...a,d:0};
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(b.x-a.x,b.y-a.y)}
  }
  view.onpointerdown=e=>{
   if(e.button!==0)return;
   cancelAnimationFrame(frame);targetZoom=z;
   if(!pointers.size){moved=false;stopAt=0;origin=[e.clientX,e.clientY]}
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   e.target.setPointerCapture(e.pointerId)
  };
  view.onpointermove=e=>{
   if(!pointers.has(e.pointerId))return;
   if(!moved&&pointers.size===1&&Math.hypot(origin[0]-e.clientX,origin[1]-e.clientY)<4)return;
   const old=position();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   const p=position(),dx=p.x-old.x,dy=p.y-old.y;
   if(!dx&&!dy&&!p.d)return;
   moved=true;const box=view.getBoundingClientRect(),u=old.x-box.left,v=old.y-box.top;
   const s=clamp(old.d?z*p.d/old.d:z,min,max);
   x=u+dx-(u-x)*s/z;y=v+dy-(v-y)*s/z;z=targetZoom=s;paint()
  };
  view.onpointercancel=view.onpointerup=e=>{
   if(pointers.delete(e.pointerId)&&moved)stopAt=performance.now()+220
  };
  view.onkeydown=e=>{
   const d={ArrowLeft:[90,0],ArrowRight:[-90,0],ArrowUp:[0,90],ArrowDown:[0,-90]}[e.key];
   if(d){e.preventDefault();move(x+d[0],y+d[1],z,true)}
   if(e.key==='+'||e.key==='-'){e.preventDefault();zoom(e.key==='+'?1.25:.8)}
  };
  return {focus,overview,locate(i){current=Math.min(11,i);thread.innerHTML=townPath(i)},dispose(){resize.disconnect();cancelAnimationFrame(frame)}}
 }
 function mount(root,{sample=false,lesson=DayKit.summary(),openFirst,onToggle,initial='places',showAll=false,journey=null,arrival=false}={}){
  let done=journey?.done??(sample?6:Number(lesson.finished)),picked=Math.min(done,11),mode=initial,pan;
  const info=root.querySelector('.cityJournal'),stage=root.querySelector('.cityStage'),layout=root.querySelector('.cityLayout');
  const toggle=root.querySelector('.atlasSwitch');
  const outline=root.querySelector('.chapterOutline');
  function syncOutline(){
   if(!outline)return;
   outline.innerHTML=syllabus(done);
   for(const el of outline.querySelectorAll('[data-outline]'))el.onclick=()=>{
    outline.open=false;select(Number(el.dataset.outline));stage.scrollIntoView({block:'nearest'})
   }
  }
  syncOutline();
  if(toggle)toggle.onclick=()=>onToggle(mode);
  function select(i,smooth=true,stayWide=false){
   picked=i;
   if(pan)pan.focus(i,smooth,stayWide);
   for(const node of stage.querySelectorAll('[data-day],[data-place]'))node.setAttribute('aria-pressed',String(Number(node.dataset.day??node.dataset.place)===picked));
   const item=dayLessons[i],type=state(i,done),[tr,ru]=(journey?holidayLine(i):item.lines[0]).split('|');
   const returning=!sample&&i===0;
   const status=i>done&&journey?.preview?'Проба без зачёта':type==='visited'?'✓ Уже была':type==='current'?'Ты здесь':'Впереди';
   const note=!journey&&i===0&&!sample&&lesson.started&&!lesson.finished?' · '+lesson.completed+' из '+lesson.total+' шагов':'';
   const tip=type==='visited'?memories[i]:journey&&typeof CityStory!=='undefined'?CityStory.scenes[i][0]:journey?intro(i):item.intro;
   const canTry=journey?.preview&&i>done;
   const action=canTry?'Попробовать день '+(i+1):journey?(i>done?'К текущему дню':i<done?'Повторить день '+(i+1):journey.step?'Продолжить день '+(i+1)+' · шаг '+(journey.step+1):'Начать день '+(i+1)):sample?(i!==Math.min(done,11)?'К текущему дню':done===12?'Посмотреть с начала':'Следующий день'):
     returning?(lesson.finished?'Вернуться в Каракёй':lesson.started?'Продолжить прогулку':'Войти в Каракёй'):done===0?'К первому дню':'Вернуться в кофейню';
   const arrived=arrival&&i===Math.min(done,11);
   info.innerHTML=(arrived?'<div class="routeArrival" role="status">'+'✓ '+(done===12?'Каникулы завершены · 12 из 12':'День '+done+' пройден · открыт день '+(done+1))+'</div>':'')+'<div class="cityLocation"><div class="cityDay">'+section(i)[2]+' · '+(i+1)+' / 12'+note+'</div><h2>'+(pan?places[i][3]:title(i))+'</h2></div>'+
   '<div class="cityStatus '+type+'">'+status+'</div>'+
   (pan?'<div class="cityLocal" lang="tr">'+places[i][4]+'</div><p class="cityStory">'+chapters[i]+' · '+title(i)+'</p>':'<p class="cityStory">'+tip+'</p>')+
   '<button class="cityAction" type="button">'+action+'<span aria-hidden="true">→</span></button>'+
   (canTry?'<button class="watchVisit" type="button">Вернуться к текущему дню</button>':journey&&i<=done?'<button class="watchVisit" type="button">Выбрать игру дня</button>':'')+
   (pan&&i<11?'<button class="cityNext" data-delta="1">Дальше · '+places[i+1][3]+' →</button>':'')+
   '<div class="cityMemory">'+relic(i)+'<div><div lang="tr">'+tr+'</div><span>'+ru+'</span></div></div>'+
   (sample?'<div class="cityNote">Пробный маршрут · без изменений в профиле</div>':!journey&&i>0?'<div class="cityNote">Пока можно пройти первый день.</div>':'')+
   '<div class="cityBrowse"><button data-delta="-1" aria-label="Предыдущая остановка" '+(!i?'disabled':'')+'>‹</button><span>День '+(i+1)+' из 12</span><button data-delta="1" aria-label="Следующая остановка" '+(i===11?'disabled':'')+'>›</button></div>'+
   (pan?'<div class="cityNote">Золотая линия ведёт до текущего дня. Пунктир показывает, куда идти дальше. Нажми на номер, чтобы приблизить место.</div>':'');
   if(canTry)info.querySelector('.watchVisit').onclick=()=>select(done);
   if(journey&&i<=done)info.querySelector('.watchVisit').onclick=()=>journey.open(i,true);
   info.querySelector('.cityAction').onclick=()=>{
    if(canTry)return journey.preview(i);
    if(journey)return i>done?select(done):journey.open(i,false);
    if(!sample){openFirst();return}
    if(i!==Math.min(done,11)){select(Math.min(done,11));return}
    done=done===12?0:done+1;
    syncOutline();picked=Math.min(done,11);
    if(pan){
     labelsUpdate();select(picked,true,true);
    }else draw(done>0&&done<12);
   };
   for(const n of info.querySelectorAll('[data-delta]'))n.onclick=()=>select(i+Number(n.dataset.delta))
  }
  function labelsUpdate(){
   pan.locate(done);
   for(const pin of stage.querySelectorAll('[data-place]')){
    const i=Number(pin.dataset.place);
    pin.className='monument '+state(i,done);
    pin.querySelector('span').textContent=i===done?'Ты здесь':places[i][5];
    pin.setAttribute('aria-label',places[i][3]+', день '+(i+1)+', '+label[state(i,done)])
   }
  }
  function draw(moving=false){
   pan?.dispose();pan=null;
   layout.classList.toggle('largeTown',mode==='places');
   for(const b of root.querySelectorAll('[data-city-view]'))b.setAttribute('aria-pressed',String(b.dataset.cityView===mode));
   if(mode==='places')pan=panorama(stage,done,select,arrival);
   else{
    stage.innerHTML=scene(done,moving&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
    for(const node of stage.querySelectorAll('[data-day]'))node.onclick=()=>select(Number(node.dataset.day))
   }
   select(picked,false);
   if(pan&&showAll){pan.overview(false);showAll=false}
   arrival=false
  }
  for(const b of root.querySelectorAll('[data-city-view]'))b.onclick=()=>{
   if(mode===b.dataset.cityView)return;
   mode=b.dataset.cityView;draw()
  };
  draw();
  return ()=>pan?.dispose()
 }
 function body(sample,withToggle=true){
  return '<section class="cityAtlas"><div class="cityTop"><div><div class="cityDay">'+(sample?'Турецкий · A1 · Пример':'Турецкий · A1 · Глава I')+'</div><h1>Каникулы в Стамбуле</h1></div>'+
   (withToggle?'<button class="atlasSwitch" type="button">'+(sample?'Мой путь':'Пример пути')+'</button>':'')+'</div>'+
   '<div class="chapterIntro">Помоги Ольге разгадать секрет компаса. Шесть фрагментов карты откроют следующую остановку.</div><details class="chapterOutline"></details>'+
   '<div class="cityModes" role="group" aria-label="Вид карты"><button type="button" data-city-view="places">Места</button><button type="button" data-city-view="days">Дни</button></div>'+
   '<div class="cityLayout"><div class="cityStage" role="group" aria-label="Остановки путешествия"></div><div class="cityJournal" aria-live="polite"></div></div></section>'
 }
 return {mount,body,scene,state,section,title,places,memories,relic,intro,holidayLine}
})();
