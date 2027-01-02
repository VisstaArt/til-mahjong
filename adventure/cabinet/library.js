'use strict';
// Independent sessions reuse the real dictionary. The story never advances here.
const TopicGames=(()=>{
 const groups={words:Visit.stops[0][1],study:Visit.stops[1][1],ears:Visit.stops[3][1],speak:Visit.stops[4][1]};
 const section=id=>Object.hasOwn(groups,id)?id:groups.words.split(' ').includes(id)?'words':null;
 function pack(rows,words){
  const seen=new Set(),rus=new Set();
  const list=[];
  for(const w of rows){
   const tr=w.tr?.trim(),ru=w.ru?.trim();
   if(!tr||!ru||seen.has(tr)||(!words&&rus.has(ru)))continue;
   seen.add(tr);rus.add(ru);
   list.push(words?w:[tr,ru])
  }
  return list
 }
 function open(root,code){
  const key=section(code),words=key==='words',dir=words?'words':'phrases',path='../../assets/'+dir+'/';
  const storeKey=activeCourse.key('lq.cabinet.topic.'+dir);
  let close,version=0;
  const abort=new AbortController();
  async function get(name){
   const response=await fetch(path+name+'.json',{signal:abort.signal});
   if(!response.ok)throw Error(name);
   return response.json()
  }
  root.innerHTML='<label for="chooseTopic">Тема тренировки</label><select id="chooseTopic" disabled></select><p role="status">Загружаю темы…</p><div class="gameShelf"></div>';
  const select=root.querySelector('select'),status=root.querySelector('p'),shelf=root.querySelector('.gameShelf');
  function error(){
   if(abort.signal.aborted)return;
   status.textContent='Не удалось открыть тему. Проверь подключение. ';
   const retry=document.createElement('button');retry.textContent='Повторить';retry.onclick=()=>select.value?choose():start();status.append(retry)
  }
  async function choose(){
   const turn=++version,slug=select.value,title=select.selectedOptions[0].text;
   shelf.replaceChildren();status.textContent='Готовлю подборку…';
   try{
    const source=await get(slug);
    if(turn!==version||abort.signal.aborted)return;
    const rows=pack(words?source:source.phrases,words);
    try{localStorage.setItem(storeKey,slug)}catch{}
    const history=TripMaterial.history(),now=Date.now();
    const due=words?rows.filter(w=>history[w.tr]?.due<=now):[];
    status.textContent=(words?'Слов в теме · ':'Фраз в теме · ')+rows.length+(due.length?'   /   Повторить · '+due.length:'');
    const ids=groups[key].split(' ');
    if(ids.includes(code))ids.unshift(...ids.splice(ids.indexOf(code),1));
    for(const id of ids){
     const [name,art,description]=Visit.games[id];
     const b=document.createElement('button');b.className='gameTile';
     const grid=id==='search'||id==='cross',limit=id==='search'?8:9;
     const usable=grid?rows.filter(w=>{const s=activeCourse.upper(w.tr);return s.length>=3&&s.length<=limit&&activeCourse.alphabet.test(s)}):rows;
     b.disabled=usable.length<(words?6:3);
     b.innerHTML='<i aria-hidden="true" class="art '+art+'"></i><span><strong>'+name+'</strong><span>'+(b.disabled?'В этой теме мало коротких слов':description)+'</span></span>';
     b.onclick=()=>{
      const pool=usable.slice();
      for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
      if(words)pool.sort((a,b)=>Number(history[b.tr]?.due<=now)-Number(history[a.tr]?.due<=now));
      const material={title,id:slug,words:words?pool:[],lines:words?[]:pool.slice(0,12)};
      close=Visit.launch(root,0,-1,id,false,()=>{close=null;choose()},material)
     };
     shelf.append(b)
    }
   }catch{if(turn===version)error()}
  }
  async function start(){
   try{
    const topics=await get('manifest');
    if(abort.signal.aborted)return;
    for(const t of topics)select.add(new Option(t.theme||t.title,t.slug||t.id));
    let saved;try{saved=localStorage.getItem(storeKey)}catch{}
    if(saved&&Array.from(select.options).some(o=>o.value===saved))select.value=saved;
    select.disabled=false;select.onchange=choose;choose()
   }catch{error()}
  }
  start();return ()=>{abort.abort();close?.()}
 }
 return {open,section,pack}
})();
