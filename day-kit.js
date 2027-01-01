'use strict';
// One selected situation inside a portion of today.js. No stage selection or wallet here.
const DayKit=(()=>{
 const pair=s=>s.split('|');
 function prepare(lesson,minutes,review=[]){
  const long=minutes===60;
  const words=lesson.words.split(';').map(pair);
  const lines=lesson.lines.map(pair);
  const forms=lesson.forms.map(pair);
  const extra=lesson.practice;
  if(extra){
   lines.push(...extra.core.map(pair));
   if(long){
    words.push(...extra.words.map(pair));
    lines.push(...extra.lines.map(pair));
    forms.push(...extra.forms.map(pair))
   }
  }
  const rounds=[
   ['meet','Слова на витрине',words],
   ['tiles','Собери пары',Array.from({length:Math.ceil(words.length/5)},(_,i)=>words.slice(i*5,i*5+5))],
   ['recall','Вспомни слово',[...review,...words]],
   ['build','Собери фразу',lines],
   ['listen','Узнай фразу',lines.slice().reverse()],
   ['speak','Скажи по-турецки',lines.filter((_,i)=>i!==3&&i!==5&&i!==9)],
   ['suffix','Мастерская окончаний',forms],
   ['meaning','Что изменилось?',forms.slice().reverse()],
   ['spell','Письмо по памяти',words.filter(([tr])=>tr.length>2)],
   ['order','Репетиция заказа',lines.slice().reverse()],
   ['talk','Разговор с бариста',[[lesson.id]]],
   ['decision','Проверь заказ',[lesson.final]]
  ];
  const times=long?[4,4,4,6,6,6,5,4,4,5,10,2]:[2,2,2,3,2,3,2,1,2,2,8,1];
  const steps=rounds.map(([game,title,items],index)=>({game,title,items,minutes:times[index]}));
  return {language:'tr',level:'A1',topicId:lesson.id,dialogueId:lesson.id,minutes,words,lines,forms,steps,cultureId:lesson.cultureId}
 }
 function request(plan,progress,settings){
  const step=plan.steps[progress.step];
  if(!step)return null;
  const {language,level,topicId,dialogueId,minutes,words,lines,forms,cultureId}=plan;
  return {version:1,language,level,topicId,dialogueId,minutes,words,lines,forms,
   cultureId:step.cultureId||cultureId||null,listen:!!settings?.listen,speak:!!settings?.speak,
   game:step.game,items:step.items,index:progress.index,runId:progress.run+':'+progress.step+':'+progress.index}
 }
 // Games return one result per unit. Only the coordinator may advance/pay.
 function accept(plan,p,result){
  const q=request(plan,p);
  if(!q||result.runId!==q.runId||!['miss','done'].includes(result.status))return null;
  if(result.status==='miss'){p.errors++;return {advance:false,coins:0}}
  if(q.game==='build'&&!p.phrases.includes(q.items[q.index][0]))p.phrases.push(q.items[q.index][0]);
  p.index++;
  if(p.index<q.items.length)return {advance:true,coins:0};
  p.index=0;p.step++;
  const coins=q.game==='talk'?0:q.game==='decision'?2:1;
  p.earned+=coins;
  return {advance:true,coins}
 }
 // Read-only bridge for the cabinet on the same origin. No microphone or user data.
 const storageKey=()=>activeCourse.key('til.coffee.v1')+(location.search==='?test=1'?'.test':'');
 function summary(minutes){
  let state;
  try{state=JSON.parse(localStorage.getItem(storageKey()))}catch{}
  if(![30,60].includes(minutes))minutes=state?.minutes===60?60:30;
  const path=state?.paths?.[minutes],completed=path?.step||0;
  return {version:1,minutes,completed,total:12,round:path?.index||0,finished:completed===12,
   started:!!(completed||path?.index),reviewCount:state?.review?.length||0,
   earned:(path?.earned||0)+(path?.receipt?.amount||0),bonusUnlocked:path?.phrases?.length>=5,
   bonusWon:!!path?.won}
 }
 function url(minutes){
  const path=location.pathname||'/';
  const prefix=path.includes('/adventure/')?path.split('/adventure/')[0]+'/':path.slice(0,path.lastIndexOf('/')+1);
  return prefix+'adventure/islands/index.html?day=1&minutes='+summary(minutes).minutes+'&from=cabinet'
 }
 return {prepare,request,accept,summary,url,storageKey}
})();
