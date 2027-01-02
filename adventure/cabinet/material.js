'use strict';
// The six games share the lesson's vocabulary, models and final conversation.
// Extra words supply enough single tokens for the crossword and word search.
const TripMaterial=(()=>{
 const collections=[
  'fincan|чашка;poğaça|булочка;kahve|кофе;çay|чай;süt|молоко;şeker|сахар;peynir|сыр;simit|симит;taze|свежий;bardak|стакан;masa|стол;kahvaltı|завтрак;ekmek|хлеб;küçük|маленький;büyük|большой;sıcak|горячий',
  'su|вода;ekmek|хлеб;peynir|сыр;zeytin|оливка;domates|помидор;süt|молоко;çay|чай;yumurta|яйцо;şişe|бутылка;simit|симит;para|деньги;sepet|корзина;poşet|пакет;bardak|стакан;market|магазин',
  'elma|яблоко;çilek|клубника;kiraz|черешня;kilo|килограмм;pahalı|дорогой;ucuz|дешёвый;poşet|пакет;armut|груша;üzüm|виноград;limon|лимон;meyve|фрукт;pazaryeri|рынок;fiyat|цена;taze|свежий;yarım|половина;para|деньги',
  'iskele|пристань;vapur|пароход;saat|час;dakika|минута;bilet|билет;gişe|касса;kart|карта;martı|чайка;yol|путь;taksi|такси;deniz|море;çay|чай;simit|симит;sabah|утро;para|деньги'
 ];
 // Hyphens mark the actual joins on the board. They are absent in spoken text.
 const cafe=[
  'Kahve ist-iyor-um.|Я хочу кофе.','Çay iç-iyor-um.|Я пью чай.','Süt-lü kahve var mı?|Есть кофе с молоком?',
  'Bir çay al-ıyor-um.|Я беру один чай.','Simit-ler taze mi?|Симиты свежие?','Şeker-siz çay ist-iyor-um.|Я хочу чай без сахара.',
  'Çay-ım sıcak.|Мой чай горячий.','İki simit al-ıyor-uz.|Мы берём два симита.','Peynir-li poğaça var mı?|Есть булочка с сыром?',
  'Kahve iç-iyor mu-sun?|Ты пьёшь кофе?','Kart-la öd-üyor-um.|Я плачу картой.','Kahvaltı yap-ıyor-uz.|Мы завтракаем.'
 ];
 const shop=[
  'Çay ist-iyor mu-sun?|Ты хочешь чай?','Peynir al-ıyor-um.|Я покупаю сыр.','Ekmek var mı?|Есть хлеб?',
  'Süt al-ıyor-uz.|Мы покупаем молоко.','İki şişe su ist-iyor-um.|Я хочу две бутылки воды.','Yumurta-lar taze mi?|Яйца свежие?',
  'Çanta-m var.|У меня есть сумка.','Süt-lü kahve iç-iyor-um.|Я пью кофе с молоком.','Kart-la öd-üyor-um.|Я плачу картой.',
  'Market-e gid-iyor-uz.|Мы идём в магазин.','Poşet iste-mi-yor-um.|Я не хочу пакет.','Çay hazırl-ıyor-um.|Я готовлю чай.'
 ];
 const market=[
  'Elma-lar çok taze!|Яблоки очень свежие!','Kilo-su kaç lira?|Сколько лир за килограмм?','Bun-lar daha ucuz.|Эти дешевле.',
  'Çilek al-ıyor-um.|Я покупаю клубнику.','Bir kilo elma ist-iyor-um.|Я хочу килограмм яблок.','Kiraz pahalı mı?|Черешня дорогая?',
  'Pazar-a gid-iyor-uz.|Мы идём на рынок.','Yarım kilo al-ıyor-um.|Я беру полкило.','Armut-lar taze mi?|Груши свежие?',
  'İki kilo elma al-ıyor-um.|Я беру два килограмма яблок.','Poşet ist-iyor mu-sun?|Ты хочешь пакет?','Kart-la öd-üyor-um.|Я плачу картой.'
 ];
 const boat=[
  'İskele-ye gid-iyor-um.|Я еду на пристань.','Vapur saat kaç-ta kalk-ıyor?|Во сколько отходит пароход?','Bilet al-ıyor-um.|Я покупаю билет.',
  'Vapur-da çay iç-iyor-um.|Я пью чай на пароходе.','Gişe nerede?|Где касса?','Vapur-a bin-iyor-uz.|Мы садимся на пароход.',
  'Yol yirmi dakika sür-üyor.|Путь занимает двадцать минут.','Martı-lar nerede?|Где чайки?','Simit ist-iyor mu-sun?|Ты хочешь симит?',
  'Kart-ım var.|У меня есть карта.','Taksi-yle gid-iyor-um.|Я еду на такси.','Vapur-u bekl-iyor-uz.|Мы ждём пароход.'
 ];
 // Specific situations come before the shared review phrases.
 const daily=[
  ['Paket ist-iyor-um.|Я хочу с собой.','Kahve-m şeker-siz.|Мой кофе без сахара.','Süt-lü kahve al-ıyor-um.|Я беру кофе с молоком.'],
  ['İki çay ist-iyor-um.|Я хочу два чая.','Simit-ler bugün çok taze.|Симиты сегодня очень свежие.','Çay-ım şeker-li.|Мой чай с сахаром.'],
  ['Peynir-li poğaça var mı?|Есть булочка с сыром?','Zeytin-li poğaça var.|Есть булочка с оливками.','İki poğaça al-ıyor-um.|Я беру две булочки.'],
  ['Misafir-ler çay ist-iyor.|Гости хотят чаю.','Kahve yap-ıyor-um.|Я готовлю кофе.','Zeytin-ler çok güzel.|Оливки очень вкусные.'],
  ['Büyük şişe al-ıyor-um.|Я беру большую бутылку.','Yumurta da ist-iyor mu-sun?|Ты хочешь ещё и яйца?','Süt ne kadar?|Сколько стоит молоко?'],
  ['Kart geç-iyor mu?|Картой можно оплатить?','İki şişe su al-ıyor-um.|Я беру две бутылки воды.','Ekmek de ist-iyor-um.|Я хочу ещё и хлеб.'],
  market.slice(0,3),
  ['Yarım kilo al-ıyor-um.|Беру полкило.','Çilek-ler çok güzel.|Клубника очень хорошая.','Kiraz ist-iyor mu-sun?|Ты хочешь черешню?'],
  ['İskele-ye gid-iyor-um.|Я еду на пристань.','Taksi bekl-iyor-um.|Я жду такси.','Saat kaç-ta gid-iyor-uz?|Во сколько мы едем?'],
  ['Vapur-la gid-iyor-um.|Я еду на пароходе.','Yol yirmi dakika sür-üyor.|Путь занимает двадцать минут.','Vapur-da çay iç-iyor-um.|Я пью чай на пароходе.'],
  ['Bilet gişe-si nerede?|Где билетная касса?','Kart-ım-a para yüklemek ist-iyor-um.|Хочу пополнить карту.','Vapur ne zaman kalk-ıyor?|Когда отходит пароход?'],
  ['Vapur-da her zaman çay iç-iyor-um.|На пароходе я всегда пью чай.','Simit de ist-iyor mu-sun?|Хочешь ещё и симит?','Bak, martı-lar!|Смотри, чайки!']
 ];
 const kind=(s,i,parts)=>{
  if(!i)return /^(mı|mu|mü|mi)$/i.test(s)?'question':parts.some(v=>/yor$/.test(v))?'verb':parts.length===1?'word':'noun';
  if(/yor$/.test(s))return 'tense';
  if(/^(um|uz|sun)$/.test(s))return 'person';
  if(s==='mi')return 'neg';
  if(['su','si','ım','m'].includes(s))return 'poss';
  return 'case'
 };
 function grammar(line){
  const [pattern,ru]=line.split('|'),tr=pattern.replaceAll('-','');
  const units=pattern.slice(0,-1).split(' ').map(word=>{
   const bits=word.split('-');
   return {slot:bits.length>1,pieces:bits.map((text,i)=>({text,kind:kind(text,i,bits)}))}
  });
  const focus=units.find(u=>u.slot)||units.at(-1);focus.slot=true;
  const note=focus.pieces.map(p=>p.text).join(' + ')+' → '+focus.pieces.map(p=>p.text).join('');
  return {tr,ru,units,note}
 }
 // Explicit forms keep Turkish vowel harmony and Russian cases intact.
 const baskets=[
  'çay|чай;kahve|кофе;limonata|лимонад;ayran|айран;su|вода;süt|молоко;salep|салеп;meyve suyu|сок;kakao|какао',
  'peynir|сыр;zeytin|оливки;ekmek|хлеб;bal|мёд;reçel|варенье;yoğurt|йогурт;tereyağı|сливочное масло;yumurta|яйца;domates|помидоры;salatalık|огурцы',
  'portakal|апельсины;mandalina|мандарины;armut|груши;elma|яблоки;çilek|клубника;kiraz|черешня;şeftali|персики;kayısı|абрикосы;üzüm|виноград;erik|сливы;incir|инжир;nar|гранаты',
  'iskele|пристань;gişe|касса;durak|остановка;metro|метро;istasyon|станция;meydan|площадь;köprü|мост;çıkış|выход;giriş|вход;otopark|парковка;tramvay|трамвай;otobüs|автобус'
 ].map(s=>s.split(';').map(row=>row.split('|')));
 const historyKey=()=>activeCourse.key('lq.cabinet.vocabulary.v1');
 function history(){
  try{return JSON.parse(localStorage.getItem(historyKey()))||{}}catch{return {}}
 }
 function record(tr,ok,ru){
  if(!tr||typeof tr!=='string')return;
  const h=history(),prev=h[tr],now=Date.now();
  // Multiple matches in one game are one encounter, never instant mastery.
  if(ok&&prev&&now-prev.at<600000)return;
  const level=ok?Math.min(5,(prev?.level||0)+1):0;
  h[tr]={level,ru:ru||prev?.ru,at:now,due:now+[0,1,3,7,14,30][level]*86400000};
  try{localStorage.setItem(historyKey(),JSON.stringify(h))}catch{}
 }
 function rotate(pool,n){
  const i=n%pool.length;return pool.slice(i).concat(pool.slice(0,i))
 }
 function focus(d,k,track){
  const h=track?history():{},now=Date.now();
  const pool=rotate(baskets[k],(d-[0,3,6,8][k])*3);
  const due=pool.filter(([tr])=>h[tr]?.due<=now).sort(([a],[b])=>h[a].level-h[b].level||h[a].due-h[b].due);
  const key=activeCourse.key('lq.cabinet.focus.v1.'+d);
  if(track)try{
   const saved=JSON.parse(localStorage.getItem(key));
   if(Array.isArray(saved)&&saved.length===3&&saved.every(tr=>pool.some(w=>w[0]===tr)))return saved.map(tr=>pool.find(w=>w[0]===tr))
  }catch{}
  const order=[...new Set([...due.slice(0,1),...pool.filter(([tr])=>!h[tr]),...due,...pool])];
  const pick=order.slice(0,3);
  if(track)try{localStorage.setItem(key,JSON.stringify(pick.map(w=>w[0])))}catch{}
  return pick
 }
 function models(k,chosen){
  return chosen.map(([tr,ru],i)=>{
   const noun=tr.charAt(0).toLocaleUpperCase('tr')+tr.slice(1);
   if(k===3)return [noun+' nerede?|Где '+ru+'?',noun+' yakın mı?|Близко ли '+ru+'?',noun+' sağ-da mı?|'+ru[0].toUpperCase()+ru.slice(1)+' справа?'][i];
   return [noun+' var mı?|Есть '+ru+'?',noun+' ne kadar?|Сколько стоит '+ru+'?',noun+' da var mı?|А '+ru+' тоже есть?'][i].replace(' da var',' '+(/[eiöü][^aeıioöuü]*$/.test(tr)?'de':'da')+' var').replace('Сколько стоит ',/ы$|и$/.test(ru)?'Сколько стоят ':'Сколько стоит ')
  })
 }
 function forDay(d,track=false){
  const lesson=dayLessons[d],base=DayKit.prepare(lesson,30);
  const k=d<3?0:d<6?1:d<8?2:3;
  const words=new Map(base.words);
  if(d===9){words.delete('iş');words.set('pusula','компас')}
  for(const row of collections[k].split(';')){
   const [tr,ru]=row.split('|');if(!words.has(tr))words.set(tr,ru)
  }
  const chosen=focus(d,k,track),variants=models(k,chosen);
  for(const [tr,ru] of [...chosen,...rotate(baskets[k],d*3).slice(0,6)])if(!words.has(tr))words.set(tr,ru);
  if(d>=3){
   const old=baskets[k-1],h=track?history():{};
   const carry=rotate(old,d-3).sort(([a],[b])=>(h[a]?.due??Infinity)-(h[b]?.due??Infinity)).slice(0,2);
   for(const [tr,ru] of carry)if(!words.has(tr))words.set(tr,ru)
  }
  const review=[cafe,shop,market,boat][k],start=(d-[0,3,6,8][k])*3;
  const items=[];
  for(const row of [...daily[d],...variants,...review.slice(start),...review.slice(0,start)]){
   const item=grammar(row);
   if(!items.some(v=>v.tr===item.tr))items.push(item);
   if(items.length===12)break
  }
  const lines=new Map(),translations=new Set();
  for(const [tr,ru] of [IstanbulAtlas.holidayLine(d).split('|'),...base.lines.slice(1,3),...variants.map(v=>v.replaceAll('-','').split('|')),...base.lines.slice(3),...CityStory.scenes[d].slice(5).map(v=>v.split('|')),...items.map(v=>[v.tr,v.ru])]){
   if(!lines.has(tr)&&!translations.has(ru)){lines.set(tr,ru);translations.add(ru)}
  }
  const deck=[...lines].slice(0,12);
  return {day:d,chosen,id:base.dialogueId,title:IstanbulAtlas.title(d),words:[...words].map(([tr,ru])=>({tr,ru})),lines:deck,items}
 }
 function question(data,n,words){
  const rows=data.lines,[tr,ru]=rows[n%rows.length];
  const others=rows.filter(r=>r[0]!==tr&&r[1]!==ru);
  if(!words)return [tr,ru,others[(n+2)%others.length][1],others[(n+3)%others.length][1]];
  const parts=v=>v.replace(/[.!?,…]/g,'').toLocaleLowerCase('tr').split(/\s+/);
  const used=new Set(parts(tr));
  const pool=[...new Set(others.flatMap(row=>parts(row[0])))].filter(w=>w&&!used.has(w));
  return [tr,ru,...pool.slice(0,5)]
 }
 // Inflected forms are checked explicitly. They are never dictionary entries.
 const clothes=[
  'elbise|платье|Elbise-yi|платье','ceket|пиджак|Ceket-i|пиджак','mont|куртка|Mont-u|куртку','etek|юбка|Eteğ-i|юбку',
  'pantolon|брюки|Pantolon-u|брюки','gömlek|рубашка|Gömleğ-i|рубашку','bluz|блузка|Bluz-u|блузку','kazak|свитер|Kazağ-ı|свитер',
  'şapka|шляпа|Şapka-yı|шляпу','hırka|кардиган|Hırka-yı|кардиган','kaban|пальто|Kaban-ı|пальто','tişört|футболка|Tişört-ü|футболку'
 ].map(s=>s.split('|'));
 const fruitForms=['Portakal-ı|апельсин','Mandalina-yı|мандарин','Armud-u|грушу','Elma-yı|яблоко','Çileğ-i|клубнику','Kiraz-ı|черешню','Şeftali-yi|персик','Kayısı-yı|абрикос','Üzüm-ü|виноград','Eriğ-i|сливу','İncir-i|инжир','Nar-ı|гранат'];
 function workshop(slug){
  const store=history(),isFruit=slug==='fruits';
  const rows=isFruit?baskets[2].map(([tr],i)=>[tr,'',...fruitForms[i].split('|')]):clothes;
  const base=rotate(rows,Math.floor(Math.random()*rows.length)).sort(([a],[b])=>(store[a]?.due??Infinity)-(store[b]?.due??Infinity));
  const items=base.map(([tr,ru,form,obj],i)=>{
   const model=isFruit?[
    form+' al-ıyor-um.|Я покупаю '+obj+'.',form+' seç-iyor-um.|Я выбираю '+obj+'.',
    form+' ist-iyor-um.|Я хочу '+obj+'.',form+' al-ıyor mu-sun?|Ты берёшь '+obj+'?'
   ]:[
    form+' den-iyor-um.|Я примеряю '+obj+'.',form+' al-ıyor-um.|Я покупаю '+obj+'.',
    form+' beğen-iyor-um.|Мне нравится '+ru+'.',form+' den-iyor mu-sun?|Ты примеряешь '+obj+'?'
   ];
   const item=grammar(model[i%4].replace('нравится брюки','нравятся брюки'));
   item.focus=tr;item.note=tr+' → '+form.replace('-','')+' · '+(isFruit?'выбираем конкретный продукт':'говорим о конкретной вещи');
   return item
  });
  const words=base.map(([tr,ru,,obj])=>({tr,ru:isFruit?({armut:'груша',çilek:'клубника',kiraz:'черешня',erik:'слива'}[tr]||obj):ru}));
  return {title:isFruit?'У прилавка с фруктами':'В примерочной',id:slug,items,words,lines:items.map(t=>[t.tr,t.ru]),chosen:words.map(w=>[w.tr,w.ru])}
 }
 return {forDay,question,record,history,workshop}
})();
