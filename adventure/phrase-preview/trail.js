// The standalone preview has three topics. A museum phrase is the same stop
// whether it was assembled in the maze or in the diamond gallery.
window.PhraseTrail=(()=>{
 const [pier,museum]=[
  [
    ["İskele nerede?","Где пристань?","Где билетная касса?","Где вокзал?"],
    ["Bilet gişesi nerede?","Где билетная касса?","Где пристань?","Где остановка?"],
    ["Vapur ne zaman kalkıyor?","Когда отходит пароход?","Сколько стоит билет?","Когда мы вернёмся?"],
    ["Bir sonraki vapur saat kaçta?","Во сколько следующий пароход?","Сколько длится поездка?","Где следующий причал?"],
    ["Uzak mı?","Это далеко?","Уже поздно?","Здесь свободно?"],
    ["Oraya gitmek ne kadar zaman alır?","Как долго туда ехать?","Как туда добраться?","Сколько стоит проезд?"],
    ["Sağa dönün.","Поверните направо.","Поверните налево.","Идите прямо."],
    ["Düz gidin.","Идите прямо.","Поверните налево.","Вернитесь назад."],
    ["Çok uzak değil.","Не очень далеко.","Очень далеко.","Уже слишком поздно."],
    ["Buradan beş dakika.","Отсюда пять минут.","Подождите пять минут.","Уже прошло пять минут."]
  ],
  [
    ["Bugün açık mı?","Сегодня открыто?","kapalı","yarın"],
    ["Giriş ücreti ne kadar?","Сколько стоит входной билет?","zaman","nerede"],
    ["Saat kaçta kapanıyor?","Во сколько закрывается?","başlıyor","kaç"],
    ["Rehber olacak mı?","У нас будет гид?","bilet","var"],
    ["Tur saat kaçta başlıyor?","Во сколько начинается экскурсия?","kapanıyor","nerede"],
    ["Rehber Rusça biliyor mu?","Гид говорит по-русски?","mı","İngilizce"],
    ["Şu bina ne?","Что это за здание?","kim","tablo"],
    ["Bu ne zaman yapıldı?","Когда это было построено?","kadar","yaptı"],
    ["Şu tabloyu kim yaptı?","Кто написал эту картину?","ne","bina"],
    ["Fotoğraf çekebilir miyiz?","Можно фотографировать?","misiniz","çekmek"]
  ]
];
 const rows=id=>id==="pier"?pier:id==="museum"?museum:id==="letters"?letters:[];
 const themes=[
  {id:'pier',name:'У причала',modes:[0],voice:3,art:'s1'},
  {id:'museum',name:'В музее',modes:[1,3],voice:5,art:'diamond'},
  {id:'letters',name:'Тайная переписка',modes:[4],voice:4,art:'s2'}
 ];
 const threshold=5,key=activeCourse.key('til.phrase-trail.v1'),memory={};
 const read=id=>{
  try{return JSON.parse(localStorage.getItem(key+'.'+id))||memory[id]||[]}catch{return memory[id]||[]}
 };
 const get=mode=>themes.find(t=>t.modes.includes(mode));
 // Preview only. Record a single difficulty per question, even if the same
 // wrong word is tapped repeatedly. Never store a transcript or recording.
 function write(id,value){
  memory[id]=value;
  try{localStorage.setItem(key+'.'+id,JSON.stringify(value))}catch{}
 }
 function difficulty(id,index,attempt){
  if(!rows(id)[index]||!attempt)return;
  const slot=id+'.review',items=read(slot);
  const prev=items.find(r=>r.index===index);
  if(prev?.attempt===attempt)return;
  const saved=items.filter(r=>r.index!==index);
  saved.unshift({index,attempt,weight:Math.min(4,(prev?.weight||0)+1)});
  write(slot,saved)
 }
 function reviews(id,limit){
  const ranked=read(id+'.review').filter(r=>r.index<limit&&rows(id)[r.index])
   .sort((a,b)=>b.weight-a.weight).map(r=>r.index);
  const fallback=id==='pier'?[2,3]:[4,5];
  return [...new Set([...ranked,...fallback])].slice(0,2)
 }
 function reviewed(id,index){
  const slot=id+'.review',saved=read(slot);
  write(slot,saved.filter(r=>r.index!==index))
 }
 function rememberMode(i){
  const t=get(i);
  if(t?.modes.length>1)write(t.id+'.mode',i)
 }
 function preferred(t){
  const i=read(t.id+'.mode');
  return t.modes.includes(i)?i:t.modes[0]
 }
 function record(id,tr){
  const saved=read(id);
  if(saved.includes(tr))return false;
  write(id,[...saved,tr]);
  return memory[id].length===threshold
 }
 const count=t=>read(t.id).length;
 const unlocked=()=>themes.find(t=>count(t)>=threshold);
 const lock='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="10" width="14" height="12" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v4"/></svg>';
 return {themes,rows,get,read,count,record,unlocked,lock,threshold,difficulty,reviews,reviewed,rememberMode,preferred}
})();

// Shared across the local phrase previews. No changes to the account balance.
window.PhrasePurse=(()=>{
 const key=activeCourse.key('til.preview.phrase-purse.v1')+(window.location?.search==='?test=1'?'.test':'');
 const price=8,prize=12;
 let fallback={coins:0,claims:[],spent:[]};
 function read(){
  try{return JSON.parse(localStorage.getItem(key))||fallback}catch{return fallback}
 }
 function write(data){
  fallback=data;
  try{localStorage.setItem(key,JSON.stringify(data))}catch{}
 }
 // A completed dialogue may earn a fraction of the usual prize.
 function earn(run,amount=prize){
  if(!Number.isInteger(amount)||amount<0||amount>prize)return false;
  const data=read();
  if(!run||data.claims.includes(run))return false;
  data.claims=[run,...data.claims].slice(0,64);data.coins+=amount;write(data);return true
 }
 function spend(id){
  const data=read();
  if(data.spent.includes(id))return true;
  if(data.coins<price)return false;
  data.spent=[id,...data.spent].slice(0,64);data.coins-=price;write(data);return true
 }
 const stamp=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10);
 // Legacy games rendered by the standalone menu can repaint a finish
 // multiple times. Pay only for the first paint of that round.
 const receipts=new WeakMap();
 function finishGame(game){
  if(!receipts.has(game)){
   earn(stamp());
   receipts.set(game,'Harika!  +'+prize+' монет');
   const header=typeof document!=='undefined'&&document.querySelector?.('header .purse');
   if(header)header.innerHTML='<i></i>'+read().coins
  }
  return receipts.get(game)
 }
 return {finishGame,hasClaim:id=>read().claims.includes(id),earn,spend,price,prize,stamp,balance:()=>read().coins,used:id=>read().spent.includes(id)}
})();
