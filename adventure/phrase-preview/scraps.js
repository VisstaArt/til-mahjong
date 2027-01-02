const letters=[
 ["Bu akşam seni bekliyorum.","Сегодня вечером я жду тебя.","yarın","arıyorum","sabah","beni","burada"],
 ["Anahtar masanın altında.","Ключ под столом.","üstünde","kapı","altına","masada","yanında"],
 ["Saat sekizde burada ol.","Будь здесь в восемь.","orada","yedide","kadar","gel"],
 ["Beni kapıda bekleme.","Не жди меня у двери.","bekle","burada","seni","kapıyı","gitme"],
 ["Sana bir mektup bıraktım.","Я оставила тебе письмо.","senden","aldım","kitap","iki"],
 ["Mavi kutuyu açma.","Не открывай синюю коробку.","aç","yeşil","kutuda","bırak","çanta"],
 ["Bu notu kim yazdı?","Кто написал эту записку?","yazdın","neden","mektubu","ne"],
 ["Bana adresini gönder.","Пришли мне свой адрес.","benden","gönderme","adresim","sana","telefonu"],
 ["Yarın nerede buluşalım?","Где встретимся завтра?","bugün","ne","gidelim","kimle","geldim"],
 ["Seni tekrar görmek istiyorum.","Я хочу снова тебя увидеть.","aramak","beni","görmekten","istiyorsun"]
];
// All cuts use the same 100 × 100 page coordinates. Generate the fibres once,
// and walk each cut in reverse on its neighbour to keep the torn edges matched.
function splitPage(words,seed){
  let state=seed+71;
  const rnd=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  function tear(a,b){
    const [x,y]=a,dx=b[0]-x,dy=b[1]-y;
    const length=Math.hypot(dx,dy),n=Math.ceil(length*1.5);
    const bends=Array.from({length:7},()=>rnd()*2-1);
    return Array.from({length:n+1},(_,i)=>{
      if(!i)return a;if(i===n)return b;
      const t=i/n,j=Math.floor(t*6),u=t*6-j;
      const noise=((1-u)*bends[j]+u*bends[j+1])*Math.min(3.4,length*.14)+(rnd()-.5)*1.55;
      const d=noise*Math.min(1,t*7,(1-t)*7)/length;
      return [x+dx*t-dy*d,y+dy*t+dx*d];
    });
  }
  const reverse=line=>line.slice().reverse();
  const count=words.length;
  const rows=count===1?[1]:count===2?[2]:count===3?[2,1]:count===4?[2,2]:count===5?[2,3]:count===6?[3,3]:count===7?[3,2,2]:[3,2,3];
  const seams=Array.from({length:rows.length+1},(_,r)=>{
    const y=100*r/rows.length;
    if(r===0||r===rows.length)return Array.from({length:101},(_,x)=>[x,y]);
    const shift=rnd()<.5?1:-1;
    const points=[0,21,39,53,77,100].map((x,i)=>[x,y+shift*[-6,-2,5,2,-5,6][i]*(rows.length===3?.58:1)]);
    const line=[];
    for(let i=1;i<points.length;i++)line.push(...tear(points[i-1],points[i]).slice(0,-1));
    return [...line,points.at(-1)];
  });
  const result=[];
  for(const [r,num] of rows.entries()){
    const top=seams[r],bottom=seams[r+1];
    const weights=words.slice(result.length,result.length+num).map(w=>Math.min(13,w.length)+6);
    const total=weights.reduce((a,b)=>a+b,0);
    const splits=[[0,0]];
    for(let k=1;k<num;k++){
      const f=weights.slice(0,k).reduce((a,b)=>a+b,0)/total;
      const lean=((r+k)%2?1:-1)*(num===2?9:5)*(rnd()*.5+.7);
      splits.push([Math.round((top.length-1)*(f+lean/100)),Math.round((bottom.length-1)*(f-lean/100))]);
    }
    splits.push([top.length-1,bottom.length-1]);
    const cuts=splits.map(([a,b],i)=>i===0||i===num?[top[a],bottom[b]]:tear(top[a],bottom[b]));
    for(let k=0;k<num;k++){
      const [a,b]=splits[k],[c,d]=splits[k+1];
      const polygon=[...top.slice(a,c+1),...cuts[k+1],...reverse(bottom.slice(b,d+1)),...reverse(cuts[k])];
      result.push(pagePiece(polygon,r===0&&rows.length>1?.62:r===rows.length-1&&rows.length>1?.39:.5));
    }
  }
  return result;
}
function pagePiece(points,baseline){
  const xx=points.map(p=>p[0]),yy=points.map(p=>p[1]);
  const x=Math.min(...xx),y=Math.min(...yy),w=Math.max(...xx)-x,h=Math.max(...yy)-y;
  const clip="polygon("+points.map(([a,b])=>((a-x)/w*100).toFixed(2)+"% "+((b-y)/h*100).toFixed(2)+"%").join(",")+")";
  // Fit the ink inside both sloping edges, avoiding the margins and stamp.
  function inkBox(center,half){
    let left=0,right=1;
    for(let step=-8;step<=8;step++){
      const iy=y+h*(center+half*step/8);
      let l=1,r=0;
      points.forEach(([ax,ay],j)=>{
        const [bx,by]=points[(j+1)%points.length];
        if((ay>iy)===(by>iy))return;
        const rel=(ax+(bx-ax)*(iy-ay)/(by-ay)-x)/w;
        l=Math.min(l,rel);r=Math.max(r,rel);
      });
      left=Math.max(left,l);right=Math.min(right,r);
    }
    return {center:100*(left+right)/2,span:100*(right-left)-7};
  }
  const short=inkBox(baseline,.14),long=inkBox(.5,.245);
  return {x,y,w,h,clip,baseline,short,long};
}
function paperStyle(b,part){
  const {x,y,w,h,clip,baseline}=part;
  const set=(name,v)=>b.style.setProperty("--"+name,v);
  set("cut",clip);set("baseline",baseline*100+"%");
  set("texture",10000/w+"% "+10000/h+"%");
  set("registration",(w>=100?0:100*x/(100-w))+"% "+(h>=100?0:100*y/(100-h))+"%");
  // The complete page occupies 87% of the desk width, at its natural 3:2 ratio.
  set("tx",6.5+x*.87+"%");set("ty",21+y*.58+"%");
  set("tw",w*.87+"%");set("th",h*.58+"%");
}
function spreadLetter(paper,n){
  const {words,deck}=paper;
  const matches=splitPage(words,n);
  const remainder=deck.length-words.length;
  const other=splitPage(Array.from({length:Math.max(4,remainder)},()=>"xxxx"),n+47);
  const used=new Set();
  paper.parts=deck.map(w=>{
    const k=words.findIndex((word,i)=>word===w&&!used.has(i));
    if(k!==-1){used.add(k);return matches[k]}
    const offcut=other.shift();
    return {...offcut,x:10+offcut.x*.8,y:11+offcut.y*.78,w:offcut.w*.8,h:offcut.h*.78};
  });
  // Bigger, longer words get the wide spaces, regardless of their role in the answer.
  const slots=deck.length===10?
    [[19,17,32,24,-13],[53,14,32,22,7],[84,20,28,25,-5],
     [29,41,41,23,6],[71,43,39,23,-10],
     [17,65,28,23,-9],[48,66,29,25,12],[81,66,31,22,-4],
     [31,86,36,20,7],[69,87,35,20,-7]]:
    [[21,18,36,24,-11],[57,15,33,24,9],[85,22,26,27,-6],
     [25,44,41,27,6],[69,45,43,26,-8],
     [16,69,28,26,-8],[47,68,30,23,13],[81,69,31,25,6],
     [51,88,46,21,-5]];
  const rank=shuffle(deck.map((_,i)=>i)).sort((a,b)=>Math.floor(deck[b].length/4)-Math.floor(deck[a].length/4));
  const spaces=shuffle(slots).sort((a,b)=>Math.floor(b[2]/8)-Math.floor(a[2]/8));
  paper.slots=[];
  rank.forEach((i,j)=>paper.slots[i]=spaces[j]);
}

// Use a shuffled deck. Separate identical pieces are interchangeable.
function makeLetter(q){
  const words=roadWords(q);
  const key=w=>w.toLocaleLowerCase("tr").replace(/[.,!?:;…]/gu,"");
  const seen=new Set(splitPhrase(q[0]).map(key));
  const extra=[];
  for(const t of [...q.slice(2),"henüz","değil","evde","yanına","sonra","artık","buraya","kadar","oldu"]){
    if(!key(t)||seen.has(key(t)))continue;
    extra.push(t);seen.add(key(t));if(extra.length>=Math.max(3,9-words.length))break;
  }
  const paper={words,deck:shuffle([...words,...extra]),picked:[]};
  spreadLetter(paper,s.n);
  return paper;
}
function scraps(q){
  $("task").textContent="Восстанови записку";
  $("phrase").textContent=q[1];
  const paper=s.paper??=makeLetter(q);
  const {words,deck,picked,parts,slots}=paper;
  const desk=$("desk");desk.replaceChildren();
  const buttons=deck.map((word,i)=>{
    const b=document.createElement("button"),slip=document.createElement("span");
    const [cx,cy,w,h,tilt]=slots[i];
    const slipText=document.createElement("em");
    slipText.textContent=word;slip.append(slipText);b.append(slip);b.lang="tr";
    paperStyle(b,parts[i]);
    b.style.setProperty("--tilt",tilt+"deg");
    const lines=word.length>Math.max(7,w*.27);
    const box=lines?parts[i].long:parts[i].short;
    const safe=Math.max(38,box.span);
    b.style.setProperty("--ink-x",box.center+"%");
    b.style.setProperty("--ink-w",safe+"%");
    if(lines)b.style.setProperty("--baseline","50%");
    const size=Math.min(6.2,1.8*w*safe/100/Math.max(1,word.length)*(lines?1.86:1),lines?h*.21:6.2);
    b.style.setProperty("--size",size+"cqw");
    b.style.setProperty("--cx",cx-w/2+"%");b.style.setProperty("--cy",cy-h/2+"%");
    b.style.setProperty("--width",w+"%");b.style.setProperty("--height",h+"%");
    b.onclick=()=>{
      if(s.done||busy||picked.includes(i))return;
      if(word!==words[picked.length]){
        s.fault=true;
        for(const button of buttons)button.classList.remove("misplaced");
        // Restart the feedback even when the same scrap is tapped twice.
        void slip.offsetWidth;
        b.classList.add("misplaced");
        note("«"+word+"» сюда не подходит. Попробуй другой фрагмент.","warn");
        reportMistake();
        return;
      }
      picked.push(i);
      fx("word");
      if(picked.length===words.length)solvePuzzle("Записка восстановлена. Повтори фразу вслух.");
      draw();
    };
    desk.append(b);return b;
  });
  const restored=document.createElement("div"),ink=document.createElement("div");
  restored.className="restored";restored.setAttribute("aria-hidden","true");
  ink.textContent=q[0];ink.lang="tr";restored.append(ink);
  restored.style.setProperty("--ink",Math.min(9,Math.max(3.2,41/Math.sqrt(q[0].length)))+"cqw");
  desk.append(restored);
  // Only undo the last word so the row always remains a correct prefix.
  function undoPick(){if(!s.done&&picked.length){picked.pop();draw()}}
  $("undo").onclick=undoPick;
  $("tip").onclick=()=>{
    if(s.done)return;
    flagReview();
    s.hint=true;
    draw();
    const i=deck.findIndex((word,i)=>word===words[picked.length]&&!picked.includes(i));
    if(i>=0)buttons[i].classList.add("suggest");
    note("Ищи фрагмент «"+words[picked.length]+"».");
  };
  function draw(){
    const row=$("assembly");row.replaceChildren();
    $("undo").disabled=s.done||!picked.length;
    buttons.forEach((b,i)=>{
      b.classList.remove("suggest","misplaced");b.disabled=s.done||picked.includes(i);
      b.classList.toggle("placed",!s.done&&picked.includes(i));
      b.classList.toggle("reunite",s.done&&picked.includes(i));
    });
    if(s.done){row.textContent=q[0];desk.classList.add("sealed");return}
    desk.classList.remove("sealed");
    words.forEach((_,k)=>{
      const last=k===picked.length-1;
      const piece=document.createElement(last?"button":k<picked.length?"span":"i");
      if(k<picked.length){
        piece.textContent=deck[picked[k]];
        if(last){
          piece.setAttribute("aria-label","Вернуть на стол "+piece.textContent);
          piece.onclick=undoPick;
        }
      }
      row.append(piece);
    });
    note(picked.length?"Верно! Собрано "+picked.length+" из "+words.length+".":"Выбери "+words.length+" из "+deck.length+" фрагментов по порядку. Остальные лишние.");
  }
  draw();
}
