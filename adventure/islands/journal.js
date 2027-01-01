'use strict';
// Audio never enters the progress payload, browser storage or a background queue.
const voiceBucket='til-voice-v1';
let accountLoader,libraryPlayer=null,playRequest=0;
function needNetwork(){
 if(!voiceOnline())throw Error('offline')
}
function loadVoiceScript(src){
 return new Promise((ok,fail)=>{
  const tag=document.createElement('script');
  tag.src=src;tag.setAttribute('data-account-only','');
  tag.onload=ok;tag.onerror=()=>{tag.remove();fail(Error('network'))};
  document.head.append(tag)
 })
}
async function voiceClient(){
 needNetwork();
 if(!accountLoader)accountLoader=(async()=>{
  if(!window.supabase)await loadVoiceScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js');
  await loadVoiceScript(document.documentElement.dataset.voiceSync || '../../supabase-sync.js');
  if(!supabaseClient)throw Error('network');
  supabaseClient.auth.onAuthStateChange((type,session)=>{
   if(type==='SIGNED_OUT'||(modal.dataset.owner&&modal.dataset.owner!==session?.user.id)){
    stopLibrary();
    if(modal.dataset.owner)modal.close()
   }
  });
  return supabaseClient
 })().catch(e=>{accountLoader=null;throw e});
 return accountLoader
}
function stopLibrary(){
 playRequest++;
 if(libraryPlayer){
  libraryPlayer.pause();URL.revokeObjectURL(libraryPlayer.src);libraryPlayer=null
 }
}
function journalError(e){
 if(!voiceOnline()||e.message==='offline')return 'Для личного кабинета нужен интернет. На телефон запись не сохраняется.';
 if(e.message==='account')return 'Открой «Мои записи» и войди в свой аккаунт.';
 if(e.message==='size')return 'Запись слишком большая. Попробуй ещё раз покороче.';
 if(e.message==='format')return 'Этот формат аудио пока не поддерживается.';
 if(e.statusCode==='413'||e.status===413)return 'Запись больше 2 МБ. Попробуй короткую реплику.';
 if(e.status===401||e.statusCode==='401')return 'Нужно заново войти в аккаунт LingQuest.';
 if(e.status===403||e.statusCode==='403'||/row.level security/i.test(e.message))return 'Нет доступа к этой записи. Проверь, в какой аккаунт ты вошла.';
 if(e.message==='changed')return 'Аккаунт изменился. Открой записи заново.';
 if(/bucket not found/i.test(e.message))return 'Хранилище записей ещё не подключено.';
 return 'Не удалось связаться с хранилищем записей. Попробуй ещё раз.'
}
// Stable IDs for the first phrase deck. Never reuse an ID for different text.
const spokenDeck = [
 ["Bu akşam seni bekliyorum.", "Сегодня вечером я жду тебя."],
 ["Anahtar masanın altında.", "Ключ под столом."],
 ["Saat sekizde burada ol.", "Будь здесь в восемь."],
 ["Beni kapıda bekleme.", "Не жди меня у двери."],
 ["Sana bir mektup bıraktım.", "Я оставила тебе письмо."],
 ["Mavi kutuyu açma.", "Не открывай синюю коробку."],
 ["Bu notu kim yazdı?", "Кто написал эту записку?"],
 ["Bana adresini gönder.", "Пришли мне свой адрес."],
 ["Yarın nerede buluşalım?", "Где встретимся завтра?"],
 ["Seni tekrar görmek istiyorum.", "Я хочу снова тебя увидеть."],
 ["Bugün hava raporu nasıl?", "Какой прогноз на сегодня?"],
 ["Yarın güneşli olur mu?", "Завтра будет солнечно?"],
 ["Her sabah yedide kalkıyorum.", "Каждое утро я встаю в семь."],
 ["Bugün geç kalktım.", "Сегодня я встала поздно."],
 ["Önce bir kahve içiyorum.", "Сначала я пью кофе."],
 ["Kahvaltı yapıyor musun?", "Ты завтракаешь?"],
 ["Kahvaltıda peynir ve zeytin yiyorum.", "На завтрак я ем сыр и оливки."],
 ["Vapurla işe gidiyorum.", "Я езжу на работу на пароходе."],
 ["Toplantı ne zaman?", "Когда собрание?"],
 ["Toplantı nerede?", "Где будет собрание?"],
 ["Toplantı hangi odada?", "В какой комнате собрание?"],
 ["Toplantı ne kadar sürer?", "Сколько будет длиться собрание?"],
 ["Toplantının gündemi nedir?", "Какая повестка дня у собрания?"],
 ["Bir soru sorabilir miyim?", "Можно задать вопрос?"]
];
const mirrorLines=new Map(spokenDeck.map(([tr],i)=>['mirror-'+i,tr]));
function phraseFor(id){
 if(mirrorLines.has(id))return [mirrorLines.get(id)];
 if(id==='lost-0true'||id==='lost-2true')return rescues[Number(id[5])];
 if(!/^[0-2]-\d{1,2}$/.test(id))return null;
 const [l,i]=id.split('-'),line=talks[l].turns[i];
 return line?.[0]==='a'?line.slice(1):null
}
function voiceArchive(client,uid,mirror=false){
 const folder=uid+'/'+activeCourse.voiceFolder(mirror?'phrases-v1':'islands-v1'),bucket=client.storage.from(voiceBucket);
 const filename=mirror?/^(mirror-(?:[0-9]|1[0-9]|2[0-3]))-(\d{13})-[0-9a-f-]{36}\.(?:webm|mp4|ogg|wav|m4a)$/:/^([0-2]-\d{1,2}|lost-[02]true)-(\d{13})-[0-9a-f-]{36}\.(?:webm|mp4|ogg|wav|m4a)$/;
 async function guard(){
  needNetwork();
  const {data,error}=await client.auth.getSession();
  if(error||!uid||data?.session?.user?.id!==uid)throw Error('changed')
 }
 async function request(fn){
  await guard();
  const {data,error}=await fn();
  if(error)throw error;
  await guard();return data
 }
 function path(name){
  if(!filename.test(name))throw Error('invalid');
  return folder+'/'+name
 }
 return {
  async save(id,blob,date){
   if(!phraseFor(id))throw Error('invalid');
   const mime=blob.type.split(';')[0].trim().toLowerCase();
   const ext={'audio/mp4':'mp4','audio/webm':'webm','audio/ogg':'ogg','audio/wav':'wav','audio/x-m4a':'m4a'}[mime];
   if(!ext)throw Error('format');
   if(!blob.size||blob.size>2097152)throw Error('size');
   const key=path(id+'-'+date+'-'+crypto.randomUUID()+'.'+ext);
   return request(()=>bucket.upload(key,blob.slice(0,blob.size,mime),{contentType:mime,cacheControl:'0',upsert:false}))
  },
  async groups(){
   const groups=new Map();
   for(let offset=0;;offset+=100){
    const page=await request(()=>bucket.list(folder,{limit:100,offset,sortBy:{column:'name',order:'asc'}}));
    for(const {name,created_at} of page){
     const match=filename.exec(name);
     if(!match||!phraseFor(match[1]))continue;
     const [,id,stamp]=match;
     if(!groups.has(id))groups.set(id,[]);
     groups.get(id).push({name,time:Date.parse(created_at)||Number(stamp)})
    }
    if(page.length<100)break
   }
   for(const clips of groups.values())clips.sort((a,b)=>a.time-b.time);
   return Array.from(groups).sort((a,b)=>b[1].at(-1).time-a[1].at(-1).time)
  },
  fetch:name=>request(()=>bucket.download(path(name),{},{cache:'no-store'})),
  remove:name=>request(()=>bucket.remove([path(name)]))
 }
}
async function signedIn(){
 const client=await voiceClient();
 const {data,error}=await client.auth.getSession();
 if(error||!data?.session?.user?.id)throw Error('account');
 return data.session.user
}
function loginJournal(target){
 const local=location.hostname==='127.0.0.1'||location.hostname==='localhost';
 if(!local){
  const a=elem(target,'a','noteLink','Войти в LingQuest');
  const sync=new URL(document.documentElement.dataset.voiceSync || '../../supabase-sync.js',document.baseURI);
  a.href=new URL('index.html',sync).href;return
 }
 const form=elem(target,'form','voiceLogin');
 for(const [type,label,autocomplete] of [['email','Почта','username'],['password','Пароль','current-password']]){
  const input=elem(form,'input','');input.type=type;input.autocomplete=autocomplete;
  input.placeholder=label;input.required=true;input.setAttribute('aria-label',label)
 }
 const submit=elem(form,'button','primary','Войти в LingQuest');
 const msg=elem(form,'div','hint');msg.setAttribute('role','status');
 form.onsubmit=async e=>{
  e.preventDefault();submit.disabled=true;
  try{
   const client=await voiceClient();
   const {error}=await client.auth.signInWithPassword({email:form.elements[0].value.trim(),password:form.elements[1].value});
   form.reset();
   if(error)msg.textContent=error.status===429?'Слишком много попыток. Попробуй чуть позже.':
    (error.status===400||error.status===422)?'Проверь почту и пароль от игры.':'Сервис входа сейчас не отвечает. Попробуй ещё раз.';
   else if(form.isConnected&&modal.open)showJournal()
  }catch(err){msg.textContent=journalError(err)}
  finally{submit.disabled=false}
 }
}
async function showJournal(){
 diary('Мои записи');
 const content=elem(modal,'div','library');
 const intro=elem(content,'p','hint','Загружаю список из личного кабинета…');
 const live=()=>modal.open&&content.isConnected;
 try{
  const user=await signedIn();if(!live())return;
  modal.dataset.owner=user.id;
  const client=await voiceClient();
  const stores=[voiceArchive(client,user.id),voiceArchive(client,user.id,true)];
  const groups=(await Promise.all(stores.map(store=>store.groups()))).flat()
    .sort((a,b)=>b[1].at(-1).time-a[1].at(-1).time);
  if(!live())return;
  intro.textContent=groups.length?'Сравни первую и последнюю попытки. Аудио загружается только при прослушивании.':'Здесь появятся попытки, которые ты выберешь кнопкой «Сохранить в кабинете».';
  if(trip.prefs?.listen===false)elem(content,'p','hint','Для прослушивания включи звук в меню «Голос».');
  for(const [id,clips] of groups){
   const mirror=mirrorLines.has(id),store=stores[mirror?1:0];
   const pair=phraseFor(id);
   const group=elem(content,'article','voiceGroup');
   elem(group,'small','hint',mirror?'Фразы · Вслух':'Диалоги · На Принцевы острова');
   const text=elem(group,'p','words');text.textContent=pair[0];text.lang=activeCourse.id;
   const sample=btn(group,'quiet speaker',icon('audio')+'Образец',()=>say(pair[0],sample));
   const msg=elem(group,'div','hint');msg.setAttribute('role','status');
   function addClip(container,clip,title){
    const row=elem(container,'div','voiceRow');
    const date=new Date(clip.time).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'});
    const playClip=btn(row,'quiet',icon('audio')+'<span>'+title+'<small>'+date+'</small></span>',async()=>{
     stop();const token=playRequest;
     msg.textContent='Загружаю…';
     try{
      const audio=await store.fetch(clip.name);
      if(!live()||token!==playRequest)return;
      libraryPlayer=new Audio(URL.createObjectURL(audio));
      libraryPlayer.onended=()=>{if(token===playRequest){stopLibrary();msg.textContent=''}};
      await libraryPlayer.play()
     }catch(err){if(token===playRequest){stopLibrary();msg.textContent='Не удалось воспроизвести запись.'}}
     finally{if(msg.textContent==='Загружаю…')msg.textContent=''}
    });
    playClip.disabled=trip.prefs?.listen===false;
    const del=btn(row,'quiet','Удалить',()=>{
     stop();del.hidden=true;
     const confirm=elem(row,'div','confirmDelete');
     btn(confirm,'quiet','Отмена',()=>{confirm.remove();del.hidden=false});
     const yes=btn(confirm,'quiet','Удалить навсегда',async()=>{
      yes.disabled=true;
      try{await store.remove(clip.name);if(live())showJournal()}
      catch(e){yes.disabled=false;msg.textContent=journalError(e)}
     })
    })
   }
   addClip(group,clips[0],clips.length>1?'Первая':'Моя запись');
   if(clips.length>1)addClip(group,clips.at(-1),'Последняя');
   if(clips.length>2){
    const more=elem(group,'details','');elem(more,'summary','','Ещё '+(clips.length-2));
    for(const clip of clips.slice(1,-1).reverse())addClip(more,clip,'Попытка')
   }
   if(!mirror&&speaking(trip)&&canRecord())btn(group,'noteLink',icon('mic')+'Повторить фразу',()=>{
    diary('Ещё одна попытка');
    modal.dataset.owner=user.id;
    spokenTask(elem(modal,'div','practiceAgain'),pair,id,showJournal,true)
   })
  }
  if(location.hostname==='127.0.0.1' && location.search==='?check=voice'){
   const check=btn(content,'quiet','Проверить сохранение',async()=>{
    check.disabled=true;info.textContent='Проверяю оба раздела…';
    try{
     const {checkStorage}=await import('./check-storage.js');
     await checkStorage(client,user.id);
     info.textContent='Проверка прошла. Обе записи сохранились, загрузились и были удалены.';
    }catch(e){info.textContent=journalError(e)}
    finally{check.disabled=false}
   });
   const info=elem(content,'p','hint','Проверка создаст и удалит два коротких тестовых звука. Микрофон не нужен.');
   info.setAttribute('role','status')
  }
  if(location.hostname==='127.0.0.1')btn(content,'noteLink','Выйти из аккаунта',async()=>{
   stop();await (await voiceClient()).auth.signOut({scope:'local'});modal.close()
  })
 }catch(e){
  if(!live())return;
  intro.textContent=e.message==='account'?'Войди в свой аккаунт «LingQuest», чтобы сравнивать записи на разных устройствах.':journalError(e);
  if(e.message==='account')loginJournal(content);
  else btn(content,'noteLink','Повторить',showJournal)
 }
}
function saveAttempt(container,id,blob){
 const date=Date.now();
 const save=btn(container,'quiet','Сохранить в кабинете',async()=>{
  save.disabled=true;
  const msg=elem(container,'div','hint','Сохраняю…');msg.setAttribute('role','status');
  try{
   const user=await signedIn();
   if(!save.isConnected)return;
   needNetwork();
   await voiceArchive(await voiceClient(),user.id,mirrorLines.has(id)).save(id,blob,date);
   save.textContent='✓ В кабинете';msg.remove();
   if(save.isConnected)btn(container,'quiet','Мои записи',showJournal)
  }catch(e){
   save.disabled=false;
   if(e.message==='account'){
    msg.textContent='После входа вернись сюда и нажми «Сохранить» ещё раз. ';
    btn(msg,'quiet','Войти в LingQuest',showJournal);
   }else msg.textContent=journalError(e);
   save.addEventListener('click',()=>msg.remove(),{once:true})
  }
 });
 return save
}
