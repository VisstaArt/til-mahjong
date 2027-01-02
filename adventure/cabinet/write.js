'use strict';
const WriteQuest=(()=>{
 const subtitle={words:'Слова из кофейни',grammar:'Суффиксы и целые слова',phrases:'От пропуска до целой фразы',dialogues:'Ответы бариста'};
 const names={words:'Напиши слово',grammar:'Дополни форму',phrases:'Восстанови фразу',dialogues:'Ответь бариста'};
 const plan=DayKit.prepare(dayLessons[0],60);
 const deck={
  words:plan.words.map(([tr,ru])=>[ru,'Введи слово по-турецки.',tr]),
  grammar:plan.forms.map(([base,suffix,,,why,ru])=>[base+'…','«'+ru+'» · Введи суффикс или слово целиком.',base+suffix,[suffix,'-'+suffix],why]),
  phrases:[
   ['Bir ___, lütfen.','Один кофе, пожалуйста. Впиши слово.','kahve',['Bir kahve, lütfen.']],
   ['___ kahve var mı?','Есть кофе с молоком? Впиши слово.','Sütlü',['Sütlü kahve var mı?']],
   ['Büyük mü, ___ mü?','Большой или маленький? Впиши слово.','küçük',['Büyük mü küçük mü']],
   ['Burada mı, ___ mi?','Здесь или с собой? Впиши слово.','paket',['Burada mı paket mi']],
   ['С собой, пожалуйста.','Напиши фразу целиком.','Paket, lütfen.',['Paket olsun lütfen','Lütfen paket olsun','Paket yapar mısınız lütfen']],
   ['Сколько стоит?','Спроси о цене.','Ne kadar?',['Fiyatı ne kadar','Kaç lira','Bu ne kadar','Fiyatı nedir']],
   ['Я иду на работу.','Напиши короткую фразу.','İşe gidiyorum.',['Ben işe gidiyorum']],
   ['Я хочу заплатить картой.','Напиши фразу целиком.','Kartla ödemek istiyorum.',['Kart ile ödemek istiyorum','Kredi kartıyla ödemek istiyorum','Ben kartla ödemek istiyorum']]
  ],
  dialogues:[
   ['Ne alırsınız?','Попроси один кофе.','Bir kahve, lütfen.',['Bir kahve','Kahve lütfen','Bir kahve alabilir miyim','Bir kahve istiyorum','Bir kahve alayım','Bir kahve alabilir miyim lütfen']],
   ['Sütlü mü, sade mi?','Попроси с молоком.','Sütlü olsun.',['Sütlü','Sütlü lütfen','Sütlü olsun lütfen','Sütlü kahve lütfen']],
   ['Büyük mü, küçük mü?','Выбери большой.','Büyük, lütfen.',['Büyük','Büyük olsun','Büyük olsun lütfen','Büyük boy']],
   ['Şeker ister misiniz?','Попроси без сахара.','Şekersiz, lütfen.',['Hayır','Hayır teşekkürler','Şekersiz','Şekersiz olsun','Şekersiz olsun lütfen','Şeker istemiyorum','Hayır istemiyorum']],
   ['Burada mı, paket mi?','Возьми с собой.','Paket, lütfen.',['Paket','Paket olsun','Paket yapar mısınız','Paket olsun lütfen']],
   ['Nakit mi, kartla mı?','Ответь, что заплатишь картой.','Kartla ödeyeceğim.',['Kartla','Kartla lütfen','Kartla ödemek istiyorum','Kartla ödeyeyim','Kartla olsun','Kart ile']]
  ]
 };
 const normalize=s=>s.normalize('NFC').toLocaleLowerCase('tr-TR').replace(/[.,!?…’'“”"]/gu,' ').trim().replace(/\s+/gu,' ');
 const matches=(item,s)=>[item[2],...(item[3]||[])].some(a=>normalize(a)===normalize(s));
 const key=k=>activeCourse.key('lq.writing.v1.'+k);
 const memory={};
 function read(k){
  try{return JSON.parse(localStorage.getItem(key(k)))||memory[k]||{}}catch{return memory[k]||{}}
 }
 function save(k,data){
  memory[k]=data;try{localStorage.setItem(key(k),JSON.stringify(data))}catch{}
 }
 function stats(){
  let correct=0,total=0;
  for(const k in deck){const state=read(k);total+=deck[k].length;correct+=deck[k].filter((_,i)=>state[i]==='clear').length}
  return {correct,total}
 }
 function open(k,root){
  const list=deck[k],state=read(k);
  let order=list.map((_,i)=>i).filter(i=>state[i]!=='clear'),at=0;
  function show(){
   const i=order[at],item=list[i];
   const retry=list.map((_,j)=>j).filter(j=>state[j]==='retry');
   root.innerHTML='<small>Кофейня · А1</small><h1>'+names[k]+'</h1>';
   if(!item){
    root.innerHTML+='<div class="profile"><span class="art garden"></span><small>Итог</small><h2>'+(retry.length?'Осталось закрепить':'Всё получилось!')+'</h2><p>Без помощи · '+(list.length-retry.length)+' из '+list.length+'</p></div><div class="actions"><button class="gold">'+(retry.length?'Повторить трудное':'Ещё раз')+'</button><a class="soft" href="#writing">К письму</a></div>';
    root.querySelector('button').onclick=()=>{order=retry.length?retry:list.map((_,j)=>j);at=0;show()};return
   }
   const [text,task,target,,why]=item;
   root.innerHTML+='<div class="track">'+order.map((_,j)=>'<i class="'+(j<at?'past':j===at?'now':'')+'"></i>').join('')+'</div><form class="writing"><div class="question"><span class="art coffee"></span><small>'+(k==='dialogues'?'Бариста':'Задание')+' · '+(at+1)+' из '+order.length+'</small><h2>'+text+'</h2></div><label for="typed">'+task+'</label><input id="typed" lang="tr" placeholder="Твой ответ" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="150" enterkeyhint="done"><div class="keys"></div><div class="actions"><button class="gold" type="submit">Проверить</button><button class="soft" type="button">Образец</button></div><div class="reply" role="status"></div></form>';
   const $=s=>root.querySelector(s),input=$('input'),reply=$('.reply'),submit=$('button.gold'),hint=$('.soft');
   let helped=false,solved=false;
   for(const char of 'çğıöşü'){
    const b=document.createElement('button');b.type='button';b.textContent=char;
    b.onpointerdown=e=>e.preventDefault();
    b.onclick=()=>{input.setRangeText(char,input.selectionStart,input.selectionEnd,'end');input.focus()};
    $('.keys').append(b)
   }
   function help(){
    helped=true;state[i]='retry';save(k,state);
    reply.className='reply';
    reply.textContent='Образец — '+target+' '+(why||'Попробуй написать ещё раз.');
    input.focus()
   }
   hint.onclick=help;
   $('form').onsubmit=e=>{
    e.preventDefault();
    if(solved){at++;show();if($('input'))$('input').focus();return}
    if(!input.value.trim()){reply.textContent='Сначала введи ответ.';input.focus();return}
    if(!matches(item,input.value)){
     helped=true;state[i]='retry';save(k,state);reply.className='reply check';
     const flat=s=>normalize(s).normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i');
     const near=[target,...(item[3]||[])].some(v=>flat(v)===flat(input.value));
     reply.textContent=near?'Почти! Проверь турецкие буквы.':(k==='dialogues'||k==='phrases')?'Этого варианта нет в подборке. Сверься с образцом или попробуй иначе.':why||'Попробуй ещё раз или открой образец.';
     input.focus();return
    }
    solved=true;state[i]=helped?'retry':'clear';save(k,state);
    input.readOnly=true;$('.keys').hidden=hint.hidden=true;
    submit.textContent=at+1===order.length?'К итогу':'Дальше →';
    reply.className='reply good';reply.textContent='Верно! '+(k==='grammar'?target+'. ':'')+(helped?'Вернёмся к этому заданию в конце.':'');
    $('.track').children[at].className='past';submit.focus()
   }
  }
  show()
 }
 return {open,stats,subtitle,normalize,matches,deck}
})();
