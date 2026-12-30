// Короткие учебные сценарии. Все значения фиксированы, ввод и отправка данных не нужны.
const choices = {
  withdraw:['Para Çekme','Снять наличные'], deposit:['Para Yatırma','Внести наличные'],
  balance:['Bakiye Sorgulama','Проверить баланс'], pay:['Fatura Ödeme','Оплатить счёт'],
  own:['Kendi Hesabıma','На свой счёт'], other:['Başka Hesaba','На другой счёт'],
  debt:['Kredi Kartı Borcu','Долг по кредитке'], back:['Geri','Назад'],
  cancel:['İptal','Отмена'], next:['Devam','Продолжить'], edit:['Düzelt','Исправить'],
  more:['Diğer Tutar','Другая сумма'], add:['Para Ekle','Добавить купюры'],
  yes:['Evet','Да'], no:['Hayır','Нет'], confirm:['Onayla','Подтвердить'],
  accounts:['Hesaplarım','Мои счета'], cards:['Kartlarım','Мои карты'],
  payments:['Ödemeler','Платежи'], history:['Hesap Hareketleri','Операции по счёту'],
  details:['Hesap Bilgileri','Реквизиты счёта'], transfer:['Para Transferi','Перевод денег'],
  incoming:['Gelen Transferler','Входящие переводы'], outgoing:['Giden Transferler','Исходящие переводы'],
  bills:['Faturalar','Счета к оплате'], receipt:['Dekontu Görüntüle','Посмотреть подтверждение платежа'],
  repeat:['İşlemi Tekrarla','Повторить операцию'], save:['Dekontu İndir','Скачать подтверждение платежа'],
  share:['Paylaş','Поделиться'], close:['Kapat','Закрыть'], limit:['Limit Değişikliği','Изменить лимит'],
  block:['Kayıp veya Çalıntı Kart','Потерянная или украденная карта'], settings:['Kart Ayarları','Настройки карты'],
  lock:['Kartı Geçici Olarak Kapat','Временно заблокировать карту'], renew:['Kartı Yenile','Перевыпустить карту'],
  unlock:['Kartı Kullanıma Aç','Разблокировать карту'], reject:['Vazgeç','Отказаться'],
  retry:['Tekrar Dene','Повторить попытку'], take:['Paranızı alın.','Заберите деньги.'],
  put:['Banknotları para haznesine yerleştirin.','Положите купюры в лоток.'],
  card:['Kartınızı alın.','Заберите карту.'], slip:['Fişinizi alın.','Заберите чек.'],
  wait:['Lütfen bekleyin.','Пожалуйста, подождите.'],
  returned:['Kabul edilmeyen banknotları geri alın.','Заберите непринятые купюры.']
};
const menu=['İşlem seçin.','Выберите операцию.'];
// Русская цель шага, текст экрана и перевод, верный ответ первым до перемешивания.
const missions=[
  ['Снять 500 ₺ без чека','ATM',5,[
    ['Выбери снятие наличных.',...menu,'withdraw deposit balance pay'],
    ['На экране нет 500 ₺. Выбери другую сумму.','Tutar seçin.','Выберите сумму.','more back cancel'],
    ['Введено 500 ₺. Подтверди сумму.','500 ₺ · Tutar doğru mu?','500 ₺. Сумма верна?','confirm edit cancel'],
    ['Откажись от чека.','Bilgi fişi ister misiniz?','Хотите получить чек?','no yes'],
    ['Какая надпись означает, что пора забрать деньги?','İşlem tamamlandı.','Операция завершена.','take card slip']
  ]],
  ['Внести 800 ₺ на свой счёт','ATM',6,[
    ['Выбери внесение денег.',...menu,'deposit withdraw balance pay'],
    ['Положи деньги на свой счёт.','Nereye para yatırmak istiyorsunuz?','Куда вы хотите внести деньги?','own other debt'],
    ['Найди приглашение положить купюры в лоток.','Para yatırma','Внесение наличных','put take card'],
    ['Одну купюру не приняли. Найди просьбу забрать её.','Bir banknot kabul edilmedi.','Одна купюра не принята.','returned put wait'],
    ['Принято ровно 800 ₺. Подтверди внесение.','Yatırılan tutar · 800 ₺','Внесено 800 ₺.','confirm add cancel'],
    ['Заверши работу с банкоматом.','Başka bir işlem yapmak ister misiniz?','Хотите выполнить ещё одну операцию?','no yes']
  ]],
  ['Найти перевод и сохранить квитанцию','Mobil',28,[
    ['Открой свои счета.','Ana menü','Главное меню','accounts payments cards'],
    ['Найди список операций.','Vadesiz hesap','Текущий счёт','history details transfer'],
    ['Нужны деньги, которые прислали тебе.','İşlem türü','Вид операции','incoming outgoing bills'],
    ['Открой подтверждение перевода.','Gelen transfer · 500 ₺','Входящий перевод на 500 ₺.','receipt repeat close'],
    ['Сохрани квитанцию, никому её не отправляя.','Dekont','Подтверждение платежа','save share close']
  ]],
  ['Временно заблокировать карту','Mobil',33,[
    ['Открой раздел карт.','Ana menü','Главное меню','cards accounts payments'],
    ['Не можешь найти карту. Выбери подходящую причину.','Kart işlemleri','Операции с картой','block settings limit'],
    ['Выбери временную блокировку.','Banka kartı','Банковская карта','lock renew unlock'],
    ['Подтверди только временную блокировку.','Kartınız geçici olarak kapatılacak.','Карту временно заблокируют.','confirm reject back']
  ]]
];
export function startPractice(say) {
  const box=document.createElement('dialog');
  box.className='bank-study';
  box.setAttribute('aria-label','Банкомат и мобильный банк. Учебный режим');
  document.body.appendChild(box);
  const add=(tag,cls,label,parent=box)=>{
    const n=document.createElement(tag);n.className=cls;n.textContent=label;parent.appendChild(n);return n;
  };
  const button=(label,fn,cls='',parent=box)=>{
    const b=add('button',cls,label,parent);b.type='button';b.onclick=fn;return b;
  };
  add('style','',`
    dialog.bank-study{box-sizing:border-box;width:min(450px,94vw);padding:18px;margin:auto;max-height:90vh;max-height:90dvh;overflow:auto;overscroll-behavior:contain;border:1px solid #cba666;border-radius:23px;color:#fdf2d9;background:radial-gradient(ellipse at top left,#19555b,#062b35 68%);text-align:left;box-shadow:0 20px 72px #0008;font:16px/1.38 system-ui}
    dialog.bank-study::backdrop{background:#001319cf}
    .bank-study button{font:inherit;line-height:1.22;font-weight:630;padding:12px 14px;white-space:normal;border-radius:13px;min-height:44px;cursor:pointer;color:#fff9ea;background:#174e55;border:1px solid #92ccc343;box-shadow:none;overflow-wrap:anywhere}
    .bank-study button:focus-visible{outline:3px solid #ffda8a}
    .bank-study button:disabled{cursor:default;opacity:.88}
    .bank-study .bar,.bank-study .actions{display:flex;justify-content:space-between;align-items:center;gap:8px}
    .bank-study .bar{color:#f6cd81;font-size:13px;letter-spacing:.05em;font-weight:700}
    .bank-study .bar button{font-size:20px;padding:6px 12px}
    .bank-study .small{color:#bfe1dc;font-size:14px;margin:12px 0}
    .bank-study h2{color:#ffedc3;line-height:1.15;font:600 23px/1.2 Georgia,serif;margin:14px 0}
    .bank-study .screen-text{background:linear-gradient(130deg,#fffdf4,#f3e0bd);color:#113840;border-radius:15px;margin:12px 0;padding:14px;font-size:19px;font-weight:680}
    .bank-study .list{display:grid;gap:9px;margin:12px 0}
    .bank-study .list button{text-align:left;display:flex;gap:10px;align-items:center}
    .bank-study .pic{width:48px;height:48px;flex-shrink:0;background-size:500%;border-radius:10px}
    .bank-study button.right,.bank-study .next{color:#16353a;background:#ffdb8a}
    .bank-study button.wrong{border-color:#fa9d79;color:#ffd0b8}
    .bank-study .actions button{font-size:14px;padding:9px}
    .bank-study .feedback{color:#fce8c0;margin:10px 0;white-space:pre-line;line-height:1.5}
    .bank-study .meter{display:flex;gap:4px}
    .bank-study .meter i{height:4px;flex:1;background:#ffffff28;border-radius:5px}
    .bank-study .meter i.done{background:#f2c570}
  `);
  const bar=add('div','bar','УЧЕБНЫЙ РЕЖИМ');
  button('×',()=>box.close(),'',bar).setAttribute('aria-label','Закрыть');
  const panel=add('div','','');
  const part=(tag,cls,label)=>add(tag,cls,label,panel);
  const pick=(title,fn,cls='')=>button(title,fn,cls,panel);
  const completed=new Set();
  function reset(){panel.replaceChildren();box.scrollTop=0}
  function heading(title){
    const titleNode=part('h2','',title);titleNode.tabIndex=-1;titleNode.focus({preventScroll:true});
  }
  function home(){
    reset();heading('Банкомат и мобильный банк');
    part('p','small','Выбирай надписи по-турецки. Все суммы условные. Данные карты не нужны.');
    const list=part('div','list','');
    missions.forEach(([title,mode,n],i)=>{
      const b=button('',()=>run(i),'',list);
      const pic=add('span','pic','',b);
      pic.style.backgroundImage='url("assets/iznik/mini-'+(56+Math.floor(n/25))+'.webp")';
      pic.style.backgroundPosition=(n%5)*25+'% '+(Math.floor(n/5)%5)*25+'%';
      add('span','',(completed.has(i)?'✓ ':'')+mode+' · '+title,b);
    });
    part('p','small','Учебные примеры. Порядок действий и формулировки в разных банках могут отличаться.');
  }
  function run(i){
    const [title,mode,picture,steps]=missions[i];
    let step=0,errors=0,hints=0;
    function render(){
      reset();
      if(step===steps.length){
        completed.add(i);heading('Задание пройдено');
        part('div','screen-text',title+' ✓');
        part('p','small','Шагов '+step+' · ошибок '+errors+' · подсказок '+hints);
        const list=part('div','list','');
        button('Другие задания',home,'next',list);button('Ещё раз',()=>run(i),'',list);return;
      }
      const [task,tr,ru,keys]=steps[step],ids=keys.split(' '),correct=ids[0];
      part('p','small',mode+' · '+(step+1)+' / '+steps.length+' · '+title);
      const meter=part('div','meter','');
      steps.forEach((_,j)=>add('i',j<=step?'done':'','',meter));
      heading(task);
      const screen=part('div','screen-text','');
      screen.style.cssText='display:flex;align-items:center;gap:12px';
      const icon=add('span','pic','',screen);
      icon.setAttribute('aria-hidden','true');
      icon.style.backgroundImage='url("assets/iznik/mini-'+(56+Math.floor(picture/25))+'.webp")';
      icon.style.backgroundPosition=(picture%5)*25+'% '+(Math.floor(picture/5)%5)*25+'%';
      icon.style.mixBlendMode='multiply';
      add('span','',tr,screen).lang='tr';
      const actions=part('div','actions','');
      button('Слушать',()=>say(tr),'',actions);
      const hint=button('Перевод',()=>{
        hints++; hint.disabled=true;
        explanation.textContent=ru+'\n'+ids.map(id=>choices[id].join(' — ')).join('\n');
      },'',actions);
      button('К заданиям',home,'',actions);
      const explanation=part('div','feedback','');
      const list=part('div','list','');
      const feedback=part('div','feedback','');feedback.setAttribute('role','status');
      for(let j=ids.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[ids[j],ids[k]]=[ids[k],ids[j]]}
      ids.forEach(id=>{
        const [word,meaning]=choices[id];
        const b=button(word,()=>{
          say(word);b.disabled=true;
          if(id!==correct){
            b.classList.add('wrong');errors++;
            feedback.textContent=word+' — '+meaning+'\nПопробуй ещё раз.';return;
          }
          b.classList.add('right');hint.disabled=true;
          for(const opt of list.children)opt.disabled=true;
          feedback.textContent='Верно! '+word+' — '+meaning+'\n'+tr+' — '+ru;
          const next=pick(step+1===steps.length?'Завершить':'Дальше →',()=>{step++;render()},'next');
          next.focus();
        },'',list);
        b.lang='tr';
      });
    }
    render();
  }
  box.addEventListener('close',()=>box.remove(),{once:true});
  box.showModal();home();
}
