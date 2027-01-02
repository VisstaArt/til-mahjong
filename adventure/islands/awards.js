'use strict';
// Keep one attempt across navigation. Only the final accepted turn pays out.
const DialogueAwards=(()=>{
 const preview=window.frameElement?.hasAttribute('data-expedition');
 const purse=window.PhrasePurse,max=purse.prize,penalty=2;
 const value=attempt=>Math.max(0,max-penalty*attempt.errors);
 const balanceHTML=()=>'<span class="coinTotal" aria-label="Монеты"><i aria-hidden="true"></i>'+purse.balance()+'</span>';
 function start(scores,id){
  const entry=scores[id]??={};
  return entry.active??={run:'dialogue:'+id+':'+purse.stamp(),errors:0}
 }
 function miss(attempt){attempt.errors++}
 function finish(scores,id){
  const entry=scores?.[id],attempt=entry?.active;
  if(!attempt)return entry?.last;
  const amount=value(attempt);
  if(!preview)purse.earn(attempt.run,amount);
  entry.last={amount,errors:attempt.errors};
  delete entry.active;
  return entry.last
 }
 function refresh(box,attempt){
  if(!box)return;
  box.innerHTML='<span>'+(preview?'Результат':'Награда')+' <b>'+value(attempt)+' / '+max+'</b></span><span>Ошибок '+attempt.errors+'</span>'+
   (storyPreview?'':balanceHTML());
 }
 function meter(parent,attempt){
  const box=elem(parent,'div','awardMeter');
  box.setAttribute('role','status');refresh(box,attempt);return box
 }
 function rule(parent){
  if(preview)return;
  elem(parent,'p','awardRule',balanceHTML()+'<span>До '+max+' монет за диалог · −'+penalty+' за ошибку</span>')
 }
 function receipt(parent,result){
  if(!result)return;
  const box=elem(parent,'div','receipt');
  box.setAttribute('role','status');
  if(preview){elem(box,'strong','','Результат '+result.amount+' из '+max);elem(box,'span','','Ошибок '+result.errors);return}
  elem(box,'strong','','+'+result.amount+' из '+max+' монет');
  elem(box,'span','',result.errors?'Ошибок '+result.errors+' · вычтено '+(max-result.amount):'Без ошибок!');
  elem(box,'span','','Всего '+balanceHTML());
  if(!result.amount)elem(box,'small','','Разговор пройден. Можно идти дальше или попробовать ещё раз.')
 }
 return {start,miss,value,finish,max,penalty,meter,refresh,receipt,rule,balanceHTML}
})();
