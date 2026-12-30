// Представление колоды для маджонга. Не записывает ничего в IndexedDB.
const Iznik = (() => {
  const sheets = [
    'nar limon üzüm çilek armut lale ayçiçeği lavanta gül kaktüs kedi at tilki kelebek arı baykuş martı papağan flamingo kartal anahtar hediye elmas inci fener',
    'çay kahve ekmek bal peynir ev kitap saat şemsiye çanta bisiklet tren araba uçak tekne okumak yazmak koşmak uyumak yüzmek içmek yürümek gülmek ağlamak dans_etmek',
    'ananas avokado elma hindistan_cevizi karpuz kivi mandalina mango muz portakal vişne yaban_mersini şeftali ahududu böğürtlen erik feijoa incir kavun kayısı trabzon_hurması acı_biber balkabağı brokoli domates',
    'fasulye havuç mantar patates patlıcan salatalık sarımsak soğan şalgam bamya beyaz_lahana bezelye tatlı_biber dereotu enginar kabak karnabahar kereviz kuşkonmaz kırmızı_lahana marul pancar pırasa turp ıspanak',
    'diş_fırçalamak ütülemek bisiklet_sürmek şarkı_söylemek dinlemek doğramak rendelemek karıştırmak soymak sıkmak koklamak sarılmak beslemek yemek_yemek temizlemek oturmak itmek taşımak sıçramak sörf_yapmak çamaşır_asmak çizmek bağırmak uyanmak basketbol_oynamak',
    'fil aslan ayı köpek tavşan kaplan zebra zürafa panda maymun inek keçi koyun kurt domuz balina yunus balık ahtapot kaplumbağa kurbağa yılan ördek horoz güvercin'
  ];
  const pictures = new Map();
  sheets.forEach((line, sheet) => line.split(' ').forEach((key, cell) => {
    pictures.set(key.replace(/_/g,' '), {sheet, cell});
  }));
  const lower = s => s.trim().normalize('NFC').toLocaleLowerCase('tr-TR');
  // Проверенные формы. Не срезаем -lar и -ler у произвольных слов (например fular).
  const forms = new Map([
    ['guinea pig','kobay','морская свинка'],['filler','fil','слон'],['elbiseyi','elbise','платье'],['diş etleri','diş eti','десна'],
    ['çarpışan arabalar','çarpışan araba','машинка на автодроме'],
    ['botanik bahçeleri','botanik bahçesi','ботанический сад'],['madeni paralar','madeni para','монета'],
    ['el sanatları','el sanatı','ремесло'],['makyaj fırçaları','makyaj fırçası','кисть для макияжа'],
    ['cam silecekleri','cam sileceği','стеклоочиститель'],['deniz ürünleri','deniz ürünü','морепродукт'],
    ['haşlanmış yumurtalar','haşlanmış yumurta','варёное яйцо'],['rafadan yumurtalar','rafadan yumurta','яйцо всмятку'],
    ['tavada kızarmış yumurtalar','tavada yumurta','яичница'],['katı yumurtalar','katı yumurta','яйцо вкрутую'],
    ['dana pirzolalar','dana pirzola','телячья отбивная'],['böbrekler','böbrek','почка'],
    ['yeşil zeytinler','yeşil zeytin','зелёная оливка'],['öğrenciler','öğrenci','студент'],
    ['özürlüler','engelli','человек с инвалидностью'],['dövüş sporları','dövüş sporu','единоборство'],
    ['şakalar yapmak','şaka yapmak','шутить'],['ailem','aile','семья'],['arkadaşım','arkadaş','друг'],
    ['çocuklarım','çocuk','ребёнок'],['karım','karı','жена'],['kocam','koca','муж'],['eşim','eş','супруг или супруга'],
    ['kızım','kız','дочь, девочка'],['oğlum','oğul','сын'],['demiş','demek','сказать'],
    ['geçiyor','geçmek','проходить'],['ispanak','ıspanak','шпинат'],['pantalon','pantolon','брюки'],
    ['sarmısak','sarımsak','чеснок'],['kavun (meyve)','kavun','дыня'],['ev (yer)','ev','дом'],
  ].map(([from,tr,ru]) => [from,{tr,ru}]));
  // Фразы и устойчивые термины с внутренним множественным числом не упрощаем механически.
  const skip = new Set(['güzel sanatlar','deniz ürünleri kokteyli','lütfen zili çalınız','çekiniz','itiniz',
    'hoş bulduk','hoş geldin','yüzünde','ona','benim','karşısındaki',
    'üzümsü','persimmon','flat','giriş serbest (bedava)','köpek var','içilmez','yer yok','yalnızca yetkili personel girişi']);
  const corrections = new Map([['yemek','еда / есть'],['kavun','дыня'],['yiyecek','еда'],['tadım','дегустация'],
    ['kivi','киви'],['beyaz lahana','белокочанная капуста'],['çay','чай'],['saat','часы, час']]);
  function deck(source, all=source) {
    const known=new Map(all.map(w=>[lower(w.tr),w])), chosen=new Map();
    for(const w of source){
      const key=lower(w.tr);
      if(skip.has(key))continue;
      let base=forms.get(key);
      if(key==="domuz" && w.ru==="свинина") base={tr:"domuz eti",ru:"свинина"};
      if(!base && w.pos==='noun' && /(?:lar|ler)$/.test(key)){
        const one=known.get(key.slice(0,-3));
        if(one && one.pos==='noun')base=one;
      }
      const id=lower(base?base.tr:w.tr);
      if(chosen.has(id)&&base)continue;
      const canonical=known.get(id);
      const word=base ? {...w,...base,icon:canonical?.icon||null} : {...w};
      if(corrections.has(id)&&['едая','дыни','еду','пробовать','чай / речка','час, часы'].includes(word.ru))word.ru=corrections.get(id);
      if(id==='okumak')word.tr=id;
      // Статистика остаётся у записи, из которой игрок выбрал слово.
      word.progressKey=w.tr;
      chosen.set(id,word);
    }
    return [...chosen.values()];
  }
  const poses={
    'arasında':[[27,27],[[2,18,12,18],[40,18,12,18]]],
    'altında':[[27,37],[[5,14,44,8]]],
    'üstünde':[[27,15],[[5,23,44,9]]],
    'yanında':[[11,29],[[23,16,25,25]]],
    'içinde':[[27,27],[[6,6,42,42]]],
    'dışında':[[45,11],[[3,16,32,33]]]
  };
  const traces={
    hissetmek:'M1 12H13L16 7L21 17L26 2L31 22L35 12H53',
    düşünmek:'M5 19Q0 10 11 11Q10 1 20 5Q26 -1 32 5Q45 0 44 10Q56 14 46 19H13M13 22L10 23',
    hatırlamak:'M9 10Q14 1 25 2Q41 3 39 13Q39 22 26 22Q17 21 17 14Q18 7 26 9Q31 10 28 14M8 4L9 11L16 10',
    sevmek:'M27 22C-2 5 20 -5 27 7C34 -5 56 5 27 22Z',
    anlamak:'M15 12L24 21L40 3',
    güvenmek:'M27 2L40 6Q40 17 27 22Q14 17 14 6Z',
    özlemek:'M2 15Q10 2 18 15T34 15T50 15'
  };
  const jewel=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#cf3344" stroke="#8b3623" stroke-width="1"/><circle cx="'+(x-2)+'" cy="'+(y-2)+'" r="1.9" fill="#ffe3be"/>';
  function node(parent,cls){
    const el=document.createElement('span');el.className=cls;parent.appendChild(el);return el
  }
  const sheetsReady = new Map();
  function verifySheet(url){
    if(!sheetsReady.has(url)){
      sheetsReady.set(url,new Promise(resolve=>{
        const probe=new Image();
        probe.onload=()=>resolve(true);
        probe.onerror=()=>{sheetsReady.delete(url);resolve(false)};
        probe.src=url;
      }));
    }
    return sheetsReady.get(url);
  }
  function art(el,tile,large=false){
    const k=lower(tile.tr),pic=pictures.get(k);
    if(pic && !(k==='domuz' && !/свинья|порос/.test(tile.ru))){
      const {sheet,cell}=pic;
      const cut=[[0,251,497,735,982,1254],[0,251,504,738,989,1248],null,null,[0,262,520,762,1007,1254]][sheet]||[0,1,2,3,4,5];
      const row=Math.floor(cell/5),height=cut[row+1]-cut[row];
      const a=node(el,'iz-art');
      const url='assets/iznik/mini-'+sheet+'.webp';
      a.style.backgroundImage='url("'+url+'")';
      if(typeof Image!=="undefined") verifySheet(url).then(ok=>{
        if(ok || !a.isConnected) return;
        a.remove();
        if(large) el.style.display="none";
        else {label(el,tile.ru,'ru');fit(el)}
      });
      a.style.backgroundSize='500% '+100*cut[5]/height+'%';
      a.style.backgroundPosition=(cell%5)*25+'% '+100*cut[row]/(cut[5]-height)+'%';
      return true;
    }
    if(Object.prototype.hasOwnProperty.call(poses,k)){
      const [[x,y],rects]=poses[k];
      const frame=rects.map(([a,b,w,h])=>'<rect x="'+a+'" y="'+b+'" width="'+w+'" height="'+h+'" rx="3" fill="'+(k==='içinde'||k==='dışında'?'none':'#156569')+'" stroke="#bb872a" stroke-width="2.5"/>').join('');
      node(el,'iz-art').innerHTML='<svg viewBox="0 0 54 54">'+frame+jewel(x,y,7)+'</svg>';
      return true;
    }
    if(Object.prototype.hasOwnProperty.call(traces,k)){
      node(el,'iz-trace').innerHTML='<svg viewBox="0 0 54 24"><path d="'+traces[k]+'" stroke="#a93a35" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3" fill="none"/></svg>';
      if(!large)label(el,tile.ru,'ru');
      return true;
    }
    return false;
  }
  function label(el,word,lang){
    const span=node(el,'iz-label');
    span.textContent=word;span.lang=lang;
    span.style.fontSize=Math.max(9,Math.min(lang==='tr'?15:13,90/Math.max(...word.split(/\s+/).map(w=>w.length)),300/word.length))+'px';
  }
  function fit(el){
    const label=el.querySelector('.iz-label');
    if(!label)return;
    const max=el.querySelector('.iz-trace')?43:62;
    let size=parseFloat(label.style.fontSize);
    while(size>7.5&&(label.scrollHeight>max||label.scrollWidth>54)){
      size-=.5;label.style.fontSize=size+'px'
    }
  }
  let statusPort;
  function checkOffline(){
    const el=document.getElementById("iz-ready");
    if(!el) return;
    el.hidden=false;
    const sw=navigator.serviceWorker;
    if(!sw || typeof MessageChannel==="undefined"){
      el.textContent="В этом режиме нельзя проверить доступ без сети";
      return;
    }
    sw.addEventListener("controllerchange",checkOffline);
    el.textContent="Проверяю доступ без сети…";
    statusPort?.close();
    const channel=new MessageChannel();
    statusPort=channel.port1;
    const wait=setTimeout(()=>{
      if(statusPort===channel.port1) el.textContent="Открой игру с интернетом и дождись обновления";
    },8000);
    statusPort.onmessage=({data})=>{
      clearTimeout(wait);
      if(statusPort!==channel.port1) return;
      el.textContent=data===true ? "✓ Маджонг доступен без интернета" : "Для загрузки слов и картинок нужен интернет";
      channel.port1.close();
    };
    sw.controller?.postMessage("iznik-status",[channel.port2]);
  }
  return {deck,art,label,fit,checkOffline};
})();
