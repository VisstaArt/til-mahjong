'use strict';
// Independent sessions reuse the real dictionary. The story never advances here.
const TopicGames=(()=>{
 const groups={mix:'mahjong race radio message mirror safe',words:Visit.stops[0][1],study:Visit.stops[1][1],ears:Visit.stops[3][1],speak:Visit.stops[4][1]};
 const section=id=>id==='review'?'words':Object.hasOwn(groups,id)?id:groups.words.split(' ').includes(id)?'words':null;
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
 function workshop(root){
  let close,pack;
  const books=new Map(),passed=new Set();
  root.innerHTML='<div class="studioTabs"><button>В примерочной</button><button>Фрукты</button></div><div class="modelSample"></div><div class="gameShelf"></div><button class="talkScene"><small></small><b></b><span aria-hidden="true">→</span></button><details class="deckPreview"><summary>Посмотреть все 12 фраз</summary></details>';
  const tabs=[...root.querySelectorAll('.studioTabs button')],shelf=root.querySelector('.gameShelf'),list=root.querySelector('details');
  const lesson=root.querySelector('.modelSample');
  function render(){
   const h=TripMaterial.history();
   const first=pack.items.find(it=>h[it.focus]?.due<=Date.now())||pack.items[0];
   lesson.innerHTML='<small>'+((h[first.focus]?.due<=Date.now())?'Повтори в другой игре':'12 фраз · 6 игр')+'</small><h2 lang="tr">'+first.tr+'</h2><p>'+first.ru+'</p><span lang="tr">'+first.note.split(' · ')[0]+'</span>';
   const fruit=pack.id==='fruits';
   const talk=root.querySelector('.talkScene');
   talk.querySelector('small').textContent=(passed.has(pack.id+'talk')?'✓ ':'')+'Разговор · '+(fruit?'8 реплик':'12 реплик');
   talk.querySelector('b').textContent=fruit?'Узнай цену и купи яблоки':'Подбери платье к свадьбе подруги';
   talk.onclick=()=>play('talk');
   for(const b of shelf.children)b.classList.toggle('studioDone',passed.has(pack.id+b.dataset.game));
   list.querySelectorAll('div').forEach(el=>el.remove());
   for(const row of pack.items){
    const line=document.createElement('div'),word=document.createElement('b');
    word.lang='tr';word.textContent=row.tr;line.append(word,row.ru);list.append(line)
   }
  }
  function select(i){
   tabs.forEach((t,k)=>t.setAttribute('aria-pressed',i===k));
   if(!books.has(i))books.set(i,TripMaterial.workshop(i?'fruits':'clothing'));
   pack=books.get(i);root.dataset.type=pack.id;
   render()
  }
  tabs.forEach((b,i)=>b.onclick=()=>select(i));select(0);
  function play(id){
   const scene=id==='talk'?{...pack,id:pack.id==='fruits'?'pokupki-a1-pazar-elma':'pokupki-primerka'}:pack;
   close=Visit.launch(root,0,-1,id,false,(won)=>{if(won)passed.add(pack.id+id);close=null;render()},scene)
  }
  const tips=['Собери пары','Собери фразы по частям','Узнай перевод на слух','Запиши услышанное','Повтори за диктором','Вспомни пропущенное слово'];
  groups.mix.split(' ').forEach((id,i)=>{
   const b=document.createElement('button'),[name,art]=Visit.games[id];b.className='gameTile';
   b.innerHTML='<i aria-hidden="true" class="art '+art+'"></i><span><strong>'+name+'</strong><span>'+tips[i]+'</span></span>';
   b.dataset.game=id;b.onclick=()=>play(id);
   shelf.append(b)
  });
  render();
  return ()=>close?.()
 }
 function open(root,code){
  if(code==='mix')return workshop(root);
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
    const h=TripMaterial.history();
    const review=Object.entries(h).filter(([,w])=>w.ru).sort((a,b)=>a[1].due-b[1].due).slice(0,30).map(([tr,w])=>({tr,ru:w.ru}));
    const source=slug==='review'?review:await get(slug);
    if(turn!==version||abort.signal.aborted)return;
    const rows=pack(words?source:source.phrases,words);
    if(slug!=='review')try{localStorage.setItem(storeKey,slug)}catch{}
    const history=TripMaterial.history(),now=Date.now();
    const due=words?rows.filter(w=>history[w.tr]?.due<=now):[];
    status.textContent=(words?'Слов в теме · ':'Фраз в теме · ')+rows.length+(due.length?'   /   Повторить · '+due.length:'');
    if(slug==='review'&&rows.length<6){
     status.textContent='Для своей подборки сыграй хотя бы с шестью словами. Уже в подборке · '+rows.length+'. Выбери тему выше, чтобы продолжить.';
     return
    }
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
    if(words)select.add(new Option('Мои повторения','review'));
    if(code==='review')select.value='review';
    else if(saved&&Array.from(select.options).some(o=>o.value===saved))select.value=saved;
    select.disabled=false;select.onchange=choose;choose()
   }catch{error()}
  }
  start();return ()=>{abort.abort();close?.()}
 }
 return {open,section,pack}
})();
