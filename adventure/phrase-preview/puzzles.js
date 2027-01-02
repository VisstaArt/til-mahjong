// Only the road rotates. Each flagstone follows the same tangent as its borders.
function mosaicRoad(mask){
  const d=mask===1?'M50 50V0':mask===4?'M50 50V100':straight(mask)?'M50 0V100':'M50 0V10A40 40 0 0 0 90 50H100';
  const count=straight(mask)?8:mask===1||mask===4?4:7;
  const strand=(width,paint,extra='')=>'<path d="'+d+'" stroke-width="'+width+'" stroke="'+paint+'" '+extra+'/>';
  return '<svg viewBox="0 0 100 100" aria-hidden="true">'+
    strand(32,'#010f1b')+strand(29,'var(--rail)')+strand(25,'#493c28')+
    strand(22,'var(--rim)')+strand(19,'var(--joint)')+
    strand(18,'var(--stone)','pathLength="'+(count*10)+'" stroke-dasharray="9 1" stroke-dashoffset="-.5"')+
    strand(13,'var(--glaze)','pathLength="'+(count*10)+'" stroke-dasharray="7 3" stroke-dashoffset="-1.5"')+
    strand(4,'#fffbd6','class="glint" pathLength="100" stroke-dasharray="9 91"')+'</svg>';
}
// Sample the centres of the road segments, rounding each bend through its two ports.
function lightRoad(cells,path,spark){
  const start=cells[path[0]];
  const points=path.map(i=>[cells[i].offsetLeft-start.offsetLeft,cells[i].offsetTop-start.offsetTop]);
  const poses=[];
  const pose=(x,y)=>poses.push({transform:'translate('+x+'px,'+y+'px)'});
  const middle=(a,b)=>a.map((v,i)=>(v+b[i])/2);
  pose(0,0);
  for(let i=1;i<points.length-1;i++){
    const p=points[i],a=middle(points[i-1],p),b=middle(points[i+1],p);
    for(let j=0;j<6;j++){
      const t=j/6,u=1-t;
      pose(...p.map((v,k)=>a[k]*u*u+2*v*u*t+b[k]*t*t));
    }
  }
  pose(...middle(points.at(-2),points.at(-1)));pose(...points.at(-1));
  start.style.zIndex=10;
  return spark.animate(poses,{delay:300,duration:points.length*180,fill:'forwards',easing:'ease-in-out'});
}
function roadHint(){
  const h=nextHint(s.road);
  if(!h)return;
  flagReview();
  s.hint=true;
  const b=$("roads").children[h.node];
  b.classList.add("guide");
  note("Поверни подсвеченную плитку "+["","один раз","два раза","три раза"][h.turns]+".");
}
function roadWords(q){
  const all=splitPhrase(q[0]);
  const count=Math.min(7,all.length);
  return Array.from({length:count},(_,i)=>all.slice(Math.floor(i*all.length/count),Math.floor((i+1)*all.length/count)).join(" "));
}
function maze(q){
  $("task").textContent="Проложи путь к сокровищам";
  $("phrase").textContent=q[1];
  const words=roadWords(q);
  const other=shuffle([...new Set([...q.slice(2),"ev","güzel","yarın","için","şimdi","bir"])]).filter(w=>!words.includes(w)).slice(0,4);
  const m=s.road??=buildRoad(words,other,s.n);
  const board=$("roads");board.replaceChildren();
  const angles=m.tiles.map(v=>({1:0,4:0,5:0,10:90,3:0,6:90,12:180,9:270})[v]);
  const cells=m.tiles.map((mask,i)=>{
    const b=document.createElement("button"),word=m.words[i];
    const fixed=i===m.startNode||i===m.homeNode;
    b.innerHTML=mosaicRoad(mask);
    b.disabled=fixed||s.done;
    b.setAttribute("aria-label",fixed?(i===m.startNode?"Старт, компас":"Финиш, сундук"):"Повернуть "+(word||"плитку "+(i+1)));
    if(fixed){
      const badge=document.createElement("i");
      badge.className=i===m.startNode?"compass":"chest";b.append(badge);
    }else if(word){
      const label=document.createElement("span");
      label.textContent=word;label.lang="tr";b.title=word;b.append(label);
      if(word.length>7)label.classList.add("long");
      let hold,expanded;
      b.onpointerdown=()=>{expanded=false;hold=setTimeout(()=>{expanded=true;note(word,"win")},390)};
      b.onpointerup=b.onpointercancel=b.onpointerleave=()=>clearTimeout(hold);
      b.addEventListener("click",e=>{if(expanded&&e.detail){expanded=false;e.stopImmediatePropagation()}},true);
    }
    b.onclick=()=>{if(s.done||busy||fixed)return;rotateRoad(m,i);angles[i]+=90;fx("word");draw()};
    board.append(b);return b;
  });
  $("undo").onclick=()=>{
    if(s.done||!m.history.length)return;
    const i=undoRoad(m);angles[i]-=90;draw();
  };
  function draw(){
    const {path,picked,mismatch,complete,home,win}=inspectMaze(m,{words});
    // The entrance and exit of each segment determine the glint direction.
    const step=new Map(path.map((node,k)=>[node,k]));
    const bad=path.filter(i=>m.words[i])[mismatch];
    cells.forEach((b,i)=>{
      b.firstElementChild.style.transform="rotate("+angles[i]+"deg)";
      b.classList.remove("guide");
      const k=step.get(i);
      b.classList.toggle("lit",k!==undefined);
      if(k!==undefined){
        const prev=path[k-1],dir=prev===i-m.size?1:prev===i+1?2:prev===i+m.size?4:8;
        const port=[1,2,4,8][((angles[i]/90)%4+4)%4];
        b.style.setProperty("--travel",k>0&&i!==m.homeNode&&dir!==port?"100":"-100");
        b.style.setProperty("--arrival",k*218+"ms");
      }
      b.classList.toggle("misstep",i===bad);
      b.classList.toggle("edge",i===path.at(-1)&&!home);
      if(win)b.disabled=true;
    });
    $("assembly").textContent=complete?q[0]:[...picked,...Array(Math.max(0,words.length-picked.length)).fill("___")].join("  ");
    $("undo").disabled=!m.history.length||win;
    if(win){
      const chest=cells[m.homeNode].querySelector(".chest");
      const reveal=()=>{
        chest.classList.add("unsealed");
        cells[m.homeNode].setAttribute("aria-label","Сундук открыт");
        cells[m.homeNode].style.zIndex=11;
      };
      if(s.done){reveal();return}
      const spark=document.createElement("i");
      spark.className="spark";
      if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&spark.animate){
        cells[m.startNode].append(spark);
        lightRoad(cells,path,spark).onfinish=()=>{spark.remove();reveal()};
      }else reveal();
      solvePuzzle("Путь найден! Повтори фразу вслух.");return;
    }
    if(mismatch>=0)note("На пути лишнее слово «"+picked[mismatch]+"». Попробуй другой поворот.","warn");
    else if(complete)note("Фраза собрана. Доведи дорожку до сундука.");
    else if(home)note("Сундук уже рядом, но на пути не хватает слов.");
    else note(m.history.length?"Собрано "+picked.length+" из "+words.length+". Продолжи золотую дорожку.":"Нажимай на плитки. Проложи путь от компаса к сундуку через слова фразы по порядку.");
  }
  draw();
}
function puzzleScore(){
  const n=s.n+Number(s.done);
  $("meter").textContent=mode===2?"Пропавший сапфир":mode===3?"Поиск сокровищ":"Тайная переписка";
  $("track").innerHTML=Array.from({length:10},(_,i)=>'<i class="'+(i<n?"on":i===n?"next":"")+'"></i>').join("");
  $("count").textContent=n+" из 10";
  $("reward").textContent="★ "+(s.stars||0);
  $("tip").disabled=s.done;
  $("practice").hidden=!!host?.soundOff||mode<3||!s.done;
  $("skip").hidden=n===10;
  $("undo").hidden=mode<3||s.done;
  $("proceed").hidden=!s.done||n<10;
  $("proceed").textContent=host?(window.parent.LingQuestVisit?"К прогулке":"К выбору игр"):mode===2?"Вернуться к игре →":"На слух →";
}
function solvePuzzle(message){
  if(host?.noSpeech)message=message.replace(' Повтори фразу вслух.','');
  s.done=true;
  if(!s.hint&&!s.fault)s.stars=(s.stars||0)+1;
  if(mode===2)fx("good");
  puzzleScore();reportResult();
  const final=mode===2?message:mode===3?"Все десять сундуков открыты!":"Все десять записок восстановлены!";
  note(s.n===9?final+"  ★ "+(s.stars||0):message,"win");
  if(mode>=3)pronunciation();
  else if(s.n!==9)autoNext();
}
function renderPuzzle(q){
  $("assembly").replaceChildren();$("choices").replaceChildren();
  if(mode===2)detective(q);else if(mode===3)maze(q);else scraps(q);
  puzzleScore();
  if(s.done||s.notice)note(...(s.notice||["Готово!","win"]));
  if(s.done&&s.n<9&&!s.paused)autoNext();
}
