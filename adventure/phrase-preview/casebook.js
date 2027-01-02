// Each stop describes a moment outside the still. Only the Turkish evidence
// distinguishes the three plausible leads. Index 0 is the correct deduction.
const casebook=[
  ["18:40","У причала","Из отеля пропало сапфировое ожерелье. Куда отправилась его хозяйка Лейла?",
    "İskelede taksiden indim. Köprüye yürüdüm.",
    "Я вышла из такси у причала. К мосту пошла пешком.",
    ["От причала пешком к мосту","От моста пешком к причалу","На такси от причала к мосту"],
    "Камера на мосту заметила красный зонт."],
  ["18:52","Галатский мост","Мужчина под зонтом видел, как Лейла вошла в кафе. Какое именно?",
    "Soldaki kafe kapalıydı. Sağdakine girdi.",
    "Кафе слева было закрыто. Она вошла в то, что справа.",
    ["Справа от моста","Слева от моста","Оба кафе были закрыты"],
    "В кафе справа остался конверт."],
  ["19:05","Кафе у воды","Официантка нашла записку. Кому Лейла просила её передать?",
    "Zarfı garsona değil, motosikletli adama verin.",
    "Передайте конверт мужчине на мотоцикле, а не официанту.",
    ["Мотоциклисту","Официанту","Обоим по очереди"],
    "Курьер забрал конверт и уехал."],
  ["19:12","За трамваем","Курьер везёт записку. На каком участке искать его след?",
    "Tramvayı geçtim. İkinci sokaktan sola döndüm.",
    "Я обогнал трамвай. На второй улице повернул налево.",
    ["Вторая улица налево","Первая улица налево","Вторая улица направо"],
    "За поворотом оказалась паромная касса."],
  ["20:00","Билетная касса","Два билета на один рейс. По словам кассира, на какой паром сели Лейла и курьер?",
    "Vapur sekizde kalktı. Biletleri yarım saat önce aldılar.",
    "Паром отошёл в восемь. Они купили билеты за полчаса до этого.",
    ["Покупка в 19:30, рейс в 20:00","Покупка в 20:00, рейс в 20:30","Покупка в 19:00, рейс в 20:00"],
    "На палубе их заметила пассажирка."],
  ["20:16","Огни маяка","Пассажирка запомнила их разговор. Где они договорились встретиться?",
    "Deniz fenerinin karşısındaki kitapçıda buluşalım.",
    "Давай встретимся в книжном магазине напротив маяка.",
    ["В книжном напротив маяка","В книжном за маяком","У маяка рядом с книжным"],
    "Книготорговец ждёт нас у дальней полки."],
  ["20:45","Букинист","Лейла оставила в книге адрес. Книготорговец помнит страницу.",
    "Not on ikinci sayfada değil, bir sonraki sayfada.",
    "Записка не на двенадцатой странице, а на следующей.",
    ["На странице 13","На странице 11","На странице 12"],
    "В записке адрес антикварной лавки."],
  ["21:10","Золотой ключ","Хозяйка лавки узнала ключ от футляра. У кого сейчас ключ?",
    "Anahtarı dün Leyla’ya verdim. Bu sabah geri getirdi.",
    "Вчера я отдала ключ Лейле. Сегодня утром она его вернула.",
    ["У хозяйки лавки","У Лейлы со вчерашнего дня","Лейла вернёт его только завтра"],
    "На ключе выгравирована Галатская башня."],
  ["21:40","Снимок башни","Фотограф поймала в кадр Лейлу с футляром. В какое здание она вошла?",
    "Kuleden çıktı. Otelin yanındaki eve girdi.",
    "Она вышла из башни. Зашла в дом рядом с отелем.",
    ["В дом рядом с отелем","В отель рядом с башней","В башню рядом с отелем"],
    "В доме живёт сестра Лейлы. Она ждёт нас к рассвету."],
  ["06:25","Сапфир","Сестра открыла футляр. Почему ожерелье исчезло из отеля?",
    "Kolyeyi kimse çalmadı. Leyla onu bana düğünüm için getirdi.",
    "Ожерелье никто не крал. Лейла привезла его мне на свадьбу.",
    ["Лейла привезла его сестре на свадьбу","Сестра подарила его Лейле","Курьер украл его перед свадьбой"],
    "Дело закрыто. Ожерелье у невесты!"]
];
function detective(q){
  const [time,place,question,tr,ru,answers,solution]=casebook[s.n];
  // A prize has its own story. Only a combined lesson adds a scheduled phrase.
  const combined=host&&!host.bonus;
  const file=s.file??={order:shuffle(combined?[0,1,2,3]:[0,1,2]),alt:Math.random()<.5?1:2};
  const frame=$("shot");
  frame.style.setProperty("--cx",s.n%2?"99.4%":"0.6%");
  frame.style.setProperty("--cy",(0.4+Math.floor(s.n/2)*24.8)+"%");
  $("stamp").textContent=time+"   ·   "+place;
  $("task").textContent=question;
  if(frame.animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches)
    frame.animate([{opacity:.25},{opacity:1}],{duration:550,easing:"ease-out"});
  $("phrase").textContent=tr;
  $("detail").hidden=!combined;
  $("detail").textContent=q[0];
  $("detail").onclick=()=>listen(q[0]);
  $("translate").onclick=caseTranslation;
  $("translate").textContent="Перевод";
  $("translate").hidden=!combined;
  $("evidence").hidden=!combined;
  const board=$("caseBoard");board.replaceChildren();
  file.order.forEach((id,i)=>{
    const b=document.createElement("button"),lead=document.createElement("span"),letter=document.createElement("b");
    letter.textContent="ABCD"[i];lead.textContent=answers[combined?(id<2?0:file.alt):id];
    b.append(letter,lead);
    if(combined){
      const quote=document.createElement("small");quote.textContent="«"+q[id%2?2:1]+"»";lead.append(quote);
    }
    board.append(b);
    b.classList.toggle("excluded",s.wrong.includes(id));
    b.disabled=s.wrong.includes(id)||s.done;
    if(s.done&&!id)b.classList.add("found");
    b.onclick=()=>{
      if(s.done||busy||s.wrong.includes(id))return;
      if(id){
        s.wrong.push(id);s.fault=true;b.classList.add("excluded");b.disabled=true;
        note(combined&&id===1?"Улика подходит. Проверь перевод второй реплики.":"Версия расходится с показаниями. "+ru,"warn");
        fx("word");reportMistake();return;
      }
      b.classList.add("found");for(const card of board.children)card.disabled=true;
      solvePuzzle(solution);
    };
  });
  note(combined?"Сопоставь улику и перевод второй реплики.":"Какая версия совпадает с показаниями?");
}
function caseTranslation(){
  if(s.done)return;
  s.hint=true;
  note(casebook[s.n][4]+(host&&!host.bonus?" · "+lists[mode][s.n][1]:""));
}
