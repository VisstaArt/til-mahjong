'use strict';
// Capture and recognition can share one attempt. Playback always stops before capture.
let recording=null,preferRecorder=false,localCourseSpeech=false,reviewAudio=null;
if(typeof SpeechRecognitionApi?.available==='function'&&'processLocally' in SpeechRecognitionApi.prototype){
 try{
  SpeechRecognitionApi.available({langs:[activeCourse.locale],processLocally:true})
   .then(status=>{localCourseSpeech=status==='available'}).catch(()=>{})
 }catch{}
}
function canRecord(){
 return navigator.onLine!==false&&!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder)
}
function cancelMic(){
 recording?.cancel();
 reviewAudio?.pause()
}
function discardRecording(){
 if(!reviewAudio)return;
 reviewAudio.pause();
 URL.revokeObjectURL(reviewAudio.src);
 reviewAudio.removeAttribute('src');
 reviewAudio=null
}
function attemptSpeech(tr,report,owner=null,match=bestSpokenMatch){
 if(navigator.onLine===false){report('offline');return}
 if(!owner)cancelMic();
 const run={};
 if(owner)owner.check=run;else recording=run;
 const active=()=>owner?owner.check===run:recording===run;
 let halt,watchdog,restart,deadline=0,attempt=0,finishing=false,spoke=false;
 const localOnly=localCourseSpeech;
 function end(state,value){
  if(!active())return;
  if(owner)owner.check=null;else recording=null;
  clearTimeout(watchdog);clearTimeout(restart);
  halt?.();
  report(state,value)
 }
 run.cancel=()=>end('cancel');
 run.finish=()=>{
  if(!active()||finishing)return;
  finishing=true;
  clearTimeout(watchdog);clearTimeout(restart);
  if(!halt)return end('empty');
  report('checking');
  watchdog=setTimeout(()=>end('empty'),4000);
  halt.finish()
 };
 function empty(){
  if(!active())return;
  if(finishing||spoke||attempt>=3||Date.now()>=deadline-1000)return end('empty');
  // Some browsers end a listening session on the first short pause.
  const previous=halt;halt=null;attempt++;
  previous?.();
  report('starting');
  restart=setTimeout(listen,250)
 }
 function listen(){
  if(!active())return;
  const id=attempt;
  const current=()=>active()&&id===attempt;
  try{
   const stopSession=listenTurkish({
    ownTimer:true,localOnly,
    onStart(){
     if(!current()||finishing)return;
     if(!deadline){
      clearTimeout(watchdog);deadline=Date.now()+30000;
      watchdog=setTimeout(run.finish,30000)
     }
     report('listening')
    },
    onSpeechStart(){if(current())spoke=true},
    onNothing(){if(current())empty()},
    onFail(reason,code){
     if(!current())return;
     if(localOnly)localCourseSpeech=false;
     if(code==='network'&&!finishing&&!spoke&&canRecord()){
      preferRecorder=true;
      // Switch only during startup. Never reopen a mic long after the tap.
      if(!owner&&Date.now()-run.requested<4000){
       end('switching');
       startRecorder(report);
       return
      }
     }
     end('failed',reason)
    },
    onResult(texts){
     if(!current())return;
     const m=match(tr,texts.filter(t=>t.trim()),{threshold:1});
     if(!m)empty();
     else end(m.ok?'match':'retry',m)
    }
   });
   if(current())halt=stopSession;else stopSession()
  }catch{end('failed','не удалось запустить распознавание')}
 }
 run.requested=Date.now();
 report('starting');
 watchdog=setTimeout(()=>end('failed','микрофон не запустился'),45000);
 listen()
}
// The recorder owns the session. If the recognition service fails, keep the
// same stream open so the beginning of the student's answer isn't lost.
async function startRecorder(report,tr=null,match=bestSpokenMatch){
 if(navigator.onLine===false){report('offline');return}
 cancelMic();discardRecording();
 const run=recording={};
 let stream,rec,timer,finishing=false,clip=null,verdict=null;
 const chunks=[];
 function release(){
  stream?.getTracks().forEach(track=>track.stop());
  stream=null
 }
 function end(state,value){
  if(recording!==run)return;
  recording=null;
  clearTimeout(timer);
  run.check?.cancel();
  if(rec?.state==='recording')try{rec.stop()}catch{}
  release();
  report(state,value,clip)
 }
 function finalize(){
  if(recording!==run||!clip||run.check)return;
  if(verdict)end(verdict.state,verdict.value);
  else end('recorded',clip)
 }
 run.cancel=()=>end('cancel');
 run.finish=()=>{
  if(!rec||rec.state!=='recording'||finishing)return;
  finishing=true;clearTimeout(timer);
  timer=setTimeout(()=>end('failed','не удалось завершить запись'),5500);
  if(run.check){report('checking');run.check.finish()}
  try{rec.stop();release()}catch{end('failed','не удалось завершить запись')}
 };
 function recognitionEvent(state,value){
  if(recording!==run)return;
  if(state==='match'||state==='retry'){
   verdict={state,value};
   if(!finishing)run.finish();
  }else if(state==='failed'||state==='empty'){
   if(!finishing)report('capturing');
  }else if(!finishing&&state==='listening')report('listening');
  finalize()
 }
 report('opening');
 timer=setTimeout(()=>end('failed','нет ответа от микрофона'),45000);
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(recording!==run){release();return}
  if(navigator.onLine===false){end('offline');return}
  rec=new MediaRecorder(stream);
  rec.ondataavailable=e=>{if(recording===run&&e.data.size)chunks.push(e.data)};
  rec.onerror=()=>end('failed','запись прервалась');
  rec.onstop=()=>{
   if(recording!==run)return;
   release();
   if(!chunks.length)return end(verdict?.state||'empty',verdict?.value);
   clip=new Blob(chunks,{type:rec.mimeType||chunks[0].type});
   if(!finishing)run.check?.finish();
   finalize()
  };
  rec.onstart=()=>{
   if(recording!==run||finishing)return;
   clearTimeout(timer);timer=setTimeout(run.finish,30000);
   report(tr?'waiting':'capturing');
   if(tr)attemptSpeech(tr,recognitionEvent,run,match)
  };
  rec.start()
 }catch(e){
  if(recording!==run)return;
  if(tr&&e.name!=='NotAllowedError'&&e.name!=='NotFoundError'){
   clearTimeout(timer);release();recording=null;
   attemptSpeech(tr,report,null,match)
  }else end('failed',e.name==='NotAllowedError'?'браузер не дал доступ к микрофону':'не удалось включить запись на устройстве')
 }
}
