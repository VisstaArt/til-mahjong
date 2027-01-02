'use strict';
// A view of the existing lesson. Progress and awards are owned by DayKit.
const Karakoy=(()=>{
 const badges=[
  [3,'Паром Каракёя','У пристани','Узнай слова из меню, найди пары и вспомни их без подсказки.','Sütlü kahve','Кофе с молоком'],
  [6,'Красный трамвай','Трамвайная остановка','Собери фразы, пойми их на слух или по тексту и ответь за Ольгу.','Bir kahve, lütfen.','Один кофе, пожалуйста.'],
  [10,'Сахарница','У лавки сладостей','Подбери окончания, напиши слова и отрепетируй заказ.','Şekersiz, lütfen.','Без сахара, пожалуйста.'],
  [12,'Чашка Каракёя','Кофейня Кузея','Поговори с бариста и проверь, что он понял твой заказ.','Paket, lütfen.','С собой, пожалуйста.']
 ];
 const action=['Загляни в меню','Найди пары','Вспомни слова','Собери заказ','Узнай фразу','Ответь за Ольгу','Подбери окончание','Выбери нужное слово','Напиши по памяти','Повтори заказ','Заговори с Кузеем','Проверь заказ'];
 const story=['Паром причалил. По пути в кофейню найди в меню слова для своего заказа.','Соедини слова с переводом, пока ждёшь у причала.','Как попросить кофе с молоком? Вспомни слова и забери первый сувенир.','У трамвая слышен звон чашек. Собери первую фразу для бариста.','Вокруг шумит город. Узнай, что говорят прохожие.','Трамвай уже у остановки. Попробуй сама попросить кофе.','У витрины со сладостями реши, как сказать «без сахара».','С сахаром или без? Даже одно окончание меняет заказ.','Вывеска скрылась за поворотом. Восстанови слова по памяти.','Вон и вывеска кофейни. Вспомни, как попросить большой кофе с молоком.','Кузей ждёт у стойки. Закажи большой кофе с молоком без сахара, с собой.','Кузей берёт чашку. Проверь, правильно ли он понял тебя.','Ты сама заказала кофе по-турецки. В следующий раз закажем ещё и для коллег.'];
 const wins=['Ты узнала слова из меню','Все пары собраны','Пристань позади!','Заказ складывается','Ты поняла реплики','Трамвай тронулся!','Окончания на месте','Заказ без сахара','Слова восстановлены','Ты добралась до кофейни!','Кузей принял заказ','Кофе с собой готов!'];
 // Pixel coordinates on the painted street. Each curve ends at one lesson boundary.
 const origin='365 1154';
 const legs=['Q476 1188 577 1180','Q718 1184 777 1145','Q856 1098 707 1038','Q611 1000 480 965','Q285 922 230 865','Q168 803 309 754','Q377 730 506 696','Q645 667 729 633','Q827 598 851 552','Q874 517 813 489','Q757 461 798 432','Q843 408 908 388'];
 const place=s=>Math.min(3,badges.filter(([at])=>s>=at).length);
 const token=i=>'<i class="enamel e'+i+'" aria-hidden="true"></i>';
 const name=s=>badges[place(s)][2];
 function art(s,move=false,street=null){
  const pointsOnRoad=street?.road;
  const start=pointsOnRoad?.[0]||origin,full=pointsOnRoad?.slice(1)||legs;
  // The last bends crowd together in perspective. Keep the touch targets apart.
  const ends=[2,4,5,7,8,12];
  const curves=street?.games?ends.map((end,i)=>full.slice(ends[i-1]||0,end).join('')):full;
  const total=curves.length;
  const at=i=>i?curves[i-1].replaceAll('Q',' Q').split(' ').slice(-2).join(' '):start;
  const segment=i=>'M'+at(i)+curves[i];
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anim=!!s&&move&&!reduced;
  const prize=badges.findIndex(([at])=>at===s);
  const path='M'+start+curves.join('');
  const milestones=badges.map(x=>x[0]);
  const points=curves.map((_,i)=>{
   const j=i+1,big=milestones.includes(j);
   if(street?.games)return "";
   return '<g transform="translate('+at(j)+')" class="streetStep '+(s>=j?'litStep':'')+(anim&&s===j?' arriving':'')+'">'+
    (j<=s?'<circle r="26" fill="#053d40" stroke="#ffdf93" stroke-width="5"/><path d="M-12 0l8 9 17-19" stroke="#acffdf" stroke-width="7"/>':
    '<path d="M0 -19L16 0 0 19 -16 0Z" fill="'+(big?'#ffd97e':'#0c4042')+'" stroke="'+(big?'#753914':'#fff0bb')+'" stroke-width="5" transform="scale('+(big?1.32:.77)+')"/>')+'</g>'
  }).join('');
  const lit=curves.slice(0,s).map((_,i)=>'<path d="'+segment(i)+'" pathLength="1" class="walkLine '+(anim&&i===s-1?'growing':'')+'"/>').join('');
  const flight=anim?'<animateMotion dur="1.38s" fill="freeze" calcMode="spline" keyTimes="0;1" keyPoints="0;1" keySplines=".33 0 .22 1" path="'+segment(s-1)+'"/>':'';
  const jewel='<g '+(anim?'':'transform="translate('+at(s)+')"')+'>'+flight+'<g class="walkMarker"><circle r="62" cy="-43" fill="#ffe184" opacity=".32" stroke="none" class="beacon"/><path d="M0 0Q-49 -32 -49 -63A49 49 0 1 1 49 -63Q49 -32 0 0" fill="#092e39" stroke="#ffe7a3" stroke-width="7"/><circle r="36" cy="-63" fill="#156264" stroke="#cf9041" stroke-width="4"/><path d="M0 -97 L7 -70 31 -63 7 -56 0 -30 -7 -56 -31 -63 -7 -70Z" transform="rotate(25 0 -63)" fill="#ffdf86" stroke="#fff2bf" stroke-width="3"/></g></g>';
  const lamps=[[113,787],[529,531],[707,852],[686,392],[475,1043],[1050,1139],[778,349],[319,990],[371,787],[709,561],[293,646],[95,1240],[480,1310],[239,1275],[574,300],[876,267]];
  const smoke='<path class="coffeeSteam" d="M874 269c-21 -27 27 -32 0 -67" stroke="#fffbe4" stroke-width="8"/>';
  return '<div class="paintedWalk '+(s===total?'homecoming':'')+'"><svg aria-hidden="true" viewBox="0 0 1122 1402" class="streetArt">'+
   '<path class="walkBase" d="'+path+'"/><path class="walkDots" d="'+path+'"/>'+lit+points+(street?'':smoke)+(street?.games&&!anim?'':jewel)+'</svg>'+
   (street?.lights||lamps).map(([x,y],i)=>'<i class="lantern" style="left:'+x/11.22+'%;top:'+y/14.02+'%;animation-delay:-'+i*.37+'s"></i>').join('')+
   (street?.games?curves.map((_,i)=>{
    const [x,y]=at(i+1).split(' ').map(Number);
    return '<button class="tripPin '+(i<s?'visited':i===s?'current':'ahead')+'" type="button" data-stop="'+i+'" style="left:'+x/11.22+'%;top:'+y/14.02+'%" aria-label="'+(i+1)+'. '+street.games[i]+(i<s?', пройдено':i===s?', сейчас':', впереди')+'"><i>'+(i+1)+'</i></button>'
   }).join(''):'')+
   '<span class="signWord">'+(street?.place||'Karaköy')+'</span><span class="walkCount">'+(s===total?'✓ Путь пройден':s+' из '+total)+'</span>'+
   (prize>=0&&anim&&!street?'<div class="foundPin" aria-hidden="true">'+token(prize)+'</div>':'')+
   (s===total?'<div class="sparkRain">'+Array.from({length:24},(_,i)=>'<i style="left:'+((i*37)%100)+'%;animation-delay:'+i*.11+'s"></i>').join('')+'</div>':'')+'</div>'
 }
 function collection(s){
  return '<div class="walkAlbum"><div class="walkLegend">Сувениры Стамбула <b>'+badges.filter(([at])=>at<=s).length+' / 4</b></div><div class="walkPins">'+badges.map(([at,title],i)=>{
   const won=s>=at,active=!won&&i===place(s);
   return '<button type="button" class="relic '+(won?'claimed':active?'hunting':'waiting')+'" data-relic="'+i+'" aria-label="'+title+' · '+(won?'в коллекции':'после '+at+' заданий')+'">'+token(i)+'<span>'+(won?'✓':active?'✦':'<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>')+'</span></button>'
  }).join('')+'</div></div>'
 }
 function bind(box,s){
  for(const b of box.querySelectorAll?.('[data-relic]')||[])b.onclick=()=>{
   const i=Number(b.dataset.relic),[at,title,where,task,tr,ru]=badges[i];
   const popup=document.createElement('dialog');
   popup.className='pinStory';popup.setAttribute('aria-label',title);
   popup.innerHTML='<button type="button" class="shutPin" aria-label="Закрыть">×</button><div class="walkLegend">'+(s>=at?'В твоей коллекции':'Сувенир · '+where)+'</div>'+token(i)+'<h2>'+title+'</h2>'+(s>=at?'<p lang="tr">'+tr+'</p><p>'+ru+'</p>':'<p>'+task+'</p><p>Откроется после '+at+' заданий из 12.</p>');
   document.body.append(popup);popup.onclose=()=>popup.remove();popup.querySelector('button').onclick=()=>popup.close();popup.showModal()
  }
 }
 function victory(s){
  const i=badges.findIndex(b=>b[0]===s);
  return '<div class="walkVictory" role="status">'+(i<0?'':token(i))+'<div><div class="walkLegend">'+(i<0?'✓ Шаг пройден':'В коллекцию · '+badges[i][1])+'</div><h2>'+wins[s-1]+'</h2></div></div>'
 }
 return {art,collection,bind,victory,action,story,name,badges,place,wins}
})();
