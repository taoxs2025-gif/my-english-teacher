(function(){

'use strict';
const $=id=>document.getElementById(id), R=window.SpeechRecognition||window.webkitSpeechRecognition, synth=window.speechSynthesis;
let running=false, generation=0, rec=null, utter=null, timer=null, watchdog=null, retries=0, startupRetries=0, playbackFailures=0, resumeOnVisible=false, n=0, spoken=0, hn=0, hs=0, lines=[];
const MAX_RECOVERIES=6, MAX_START_RETRIES=1, FINAL_RESULT_GRACE_MS=1500;
let wake=null,wakePending=false,wakeTicket=0,sessionAt=0,phaseAt=0,clockTimer=null,holdAt=0,holdTimer=null,holdPointer=null;
function wakeState(s,ok=''){ $('wakeStatus').textContent=s;$('wakeStatus').dataset.ok=ok;$('shieldWake').textContent=s;log(s); }
async function requestWake(g){if(!running||g!==generation||wake||wakePending||document.hidden)return;if(!navigator.wakeLock?.request){wakeState('浏览器不支持自动常亮，请手动设置永不锁屏。','no');return;}wakePending=true;const ticket=++wakeTicket;wakeState('正在申请屏幕常亮…');try{const w=await navigator.wakeLock.request('screen');if(ticket!==wakeTicket||!running||g!==generation){await w.release();return;}wake=w;w.addEventListener('release',()=>{if(wake!==w)return;wake=null;wakeState('常亮已被系统解除；请检查低电量模式或自动锁定。','no');});if(w.released){wake=null;wakeState('常亮未能保持，请手动设置永不锁屏。','no');}else wakeState('屏幕常亮已获准。','yes');}catch(e){if(ticket===wakeTicket&&running)wakeState('常亮申请失败：'+e.name+'。请手动设置永不锁屏。','no');}finally{if(ticket===wakeTicket)wakePending=false;}}
function releaseWake(){wakeTicket++;wakePending=false;const w=wake;wake=null;if(w&&!w.released)w.release().catch(()=>{});wakeState('已结束本轮常亮请求。');}
function fmt(ms){let s=Math.max(0,Math.floor(ms/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function updateClock(){let now=Date.now();if(!sessionAt)return;let t='本轮耗时：'+fmt(now-sessionAt)+' · 当前状态：'+fmt(now-phaseAt);$('elapsed').textContent=t;$('shieldTime').textContent=t;}
function closeShield(){cancelHold();$('shield').hidden=true;document.body.classList.remove('shielded');document.querySelector('main').inert=false;}
function openShield(){if(!running)return;document.querySelector('main').inert=true;document.body.classList.add('shielded');$('shield').hidden=false;$('hold').focus({preventScroll:true});log('黑色防误触界面开启');}
function cancelHold(){clearInterval(holdTimer);holdTimer=null;holdAt=0;holdPointer=null;$('holdFill').style.width='0%';}
function beginHold(e){if(holdTimer||!running||e.button!==0)return;e.preventDefault();holdPointer=e.pointerId;try{$('hold').setPointerCapture(e.pointerId)}catch(_){}holdAt=performance.now();holdTimer=setInterval(()=>{let v=(performance.now()-holdAt)/2000;$('holdFill').style.width=Math.min(100,v*100)+'%';if(v>=1){closeShield();log('长按退出防误触');$('dark').focus();}},50);}
$('dark').onclick=openShield;$('hold').addEventListener('pointerdown',beginHold);for(const event of ['pointerup','pointercancel','lostpointercapture'])$('hold').addEventListener(event,e=>{if(e.pointerId===holdPointer)cancelHold()});$('hold').addEventListener('contextmenu',e=>e.preventDefault());$('hold').addEventListener('keydown',e=>{if(e.key==='Escape'){closeShield();$('dark').focus();}});
function log(s){lines.push(new Date().toLocaleTimeString('zh-CN',{hour12:false})+' ['+(document.hidden?'隐藏':'前台')+'] '+s);if(lines.length>250)lines.shift();$('log').textContent=lines.join('\n');$('log').scrollTop=$('log').scrollHeight;}
function state(s,k=''){ $('status').textContent=s;$('status').dataset.state=k;$('shieldState').textContent=s;phaseAt=Date.now();updateClock(); }
function counts(){ $('counts').textContent=`识别 ${n} 次 · 回答完成 ${spoken} 次 · 隐藏时识别 ${hn} 次 · 隐藏时回答完成 ${hs} 次`; }
function buttons(){ $('dark').disabled=!running;$('start').disabled=running||!R||!synth||!window.SpeechSynthesisUtterance;$('stop').disabled=!running;$('lang').disabled=running; }
function end(s='已停止',k=''){running=false;resumeOnVisible=false;generation++;window.TeacherApp?.cancelAI();releaseWake();closeShield();clearInterval(clockTimer);clockTimer=null;clearTimeout(timer);clearTimeout(watchdog);const old=rec;rec=null;if(old)try{old.abort()}catch(e){};if(synth)synth.cancel();utter=null;buttons();state(s,k);log(s);}
function schedule(g,delay=650,message='等待自动恢复聆听…'){
  clearTimeout(timer);
  if(running&&g===generation){
    state(message,'wait');
    timer=setTimeout(()=>listen(g),delay);
  }
}

async function speak(g,text,initial=false){
  if(!running||g!==generation)return;
  if(!initial){
    $('reply').textContent='老师：正在处理本次问题…';
    state('正在理解指令或请求AI教师…','wait');log('开始处理本次问题');
  }
  const answerAt=Date.now();
  let result;
  try{
    result=initial?{text:'语音教学已开启。你可以说学习元音，或者继续上次课程。'}:await window.TeacherApp.voiceCommand(text);
  }catch(e){
    result={text:'本次处理失败，请再说一次。固定教材仍然可用。'};
    log('本次处理异常');
  }
  if(!running||g!==generation)return;
  if(!initial)log('本次处理耗时 '+((Date.now()-answerAt)/1000).toFixed(1)+' 秒');
  const parts=result.parts?.length?result.parts:[{text:result.text,lang:'zh-CN'}];
  $('reply').textContent='老师：'+result.text;state('老师正在回答…','speak');
  let ix=0;
  function playbackFailed(reason){
    // Do not repeat the AI request. Keep the written answer and attempt to listen again.
    log('本次朗读未完成：'+reason);
    if(result.end){end('教学已结束；最后的语音播放未完成。','error');return;}
    try{synth.cancel()}catch(_){}
    if(++playbackFailures>=2){
      end('连续两次朗读未完成，请检查媒体音量、耳机和系统语音，再重新开始。','error');
    }else{
      $('reply').textContent+='（朗读未完成；请查看文字）';
      schedule(g,1200,'朗读未完成，尝试恢复聆听…');
    }
  }
  function next(){
    if(!running||g!==generation)return;
    if(ix>=parts.length){
      playbackFailures=0;
      if(!initial){spoken++;if(document.hidden)hs++;counts();}
      if(result.end)end('语音指令已结束教学');else schedule(g);
      return;
    }
    const part=parts[ix++];
    let u;
    try{u=new SpeechSynthesisUtterance(part.text);}catch(e){playbackFailed('无法创建朗读');return;}
    utter=u;u.lang=part.lang||'zh-CN';u.rate=part.lang==='en-US'?window.TeacherApp.rate():0.92;
    let done=false;
    function finish(err){
      if(done||!running||g!==generation)return;
      done=true;clearTimeout(watchdog);utter=null;
      if(err){playbackFailed(err);return;}
      log('播放结束');next();
    }
    u.onstart=()=>{
      if(done||!running||g!==generation)return;
      log('播放开始');clearTimeout(watchdog);
      watchdog=setTimeout(()=>finish('播放超时'),Math.max(25000,part.text.length*650+10000));
    };
    u.onend=()=>finish('');
    u.onerror=e=>finish(e.error||'未知错误');
    watchdog=setTimeout(()=>finish('未收到播放开始事件'),10000);
    try{if(synth.paused)synth.resume();synth.speak(u)}catch(e){finish(e.message);}
  }
  next();
}

function listen(g){
  if(!running||g!==generation)return;
  resumeOnVisible=false;
  clearTimeout(watchdog);
  let r;
  try{r=new R()}catch(e){end('识别初始化失败：'+e.message,'error');return;}
  rec=r;r.lang=$('lang').value;r.continuous=false;r.interimResults=false;r.maxAlternatives=1;
  const finals=new Map();
  let finished=false;
  const valid=()=>running&&g===generation&&rec===r&&!finished;
  const transcript=()=>[...finals.entries()].sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join(' ').trim();
  function retire(abort=false){
    finished=true;rec=null;clearTimeout(watchdog);
    if(abort)try{r.abort()}catch(_){}
  }
  function submit(abort=false){
    if(!valid())return;
    const text=transcript();
    if(!text){retry('没有有效识别结果',abort);return;}
    retire(abort);retries=startupRetries=0;n++;
    if(document.hidden)hn++;
    counts();state('识别已结束，准备播放…','wait');
    timer=setTimeout(()=>speak(g,text),650);
  }
  function retry(reason,abort=true){
    if(!valid())return;
    if(transcript()){submit(abort);return;}
    retire(abort);
    if(++retries>MAX_RECOVERIES){end('多次未取得语音，请重新开始。最近原因：'+reason,'error');return;}
    log(reason+'；自动恢复 '+retries+'/'+MAX_RECOVERIES);
    schedule(g,Math.min(2500,850+retries*250),reason+'，尝试恢复聆听…');
  }
  function permissionFailure(reason){
    if(!valid())return;
    if(document.hidden){
      retire(true);
      resumeOnVisible=true;
      state('系统限制后台麦克风。回到本页后尝试恢复聆听（不是真正锁屏对话）。','wait');
      log('后台识别权限受限，等待返回前台');
      return;
    }
    retire(true);
    end('语音识别被系统拒绝（'+reason+'）。请检查麦克风与语音识别授权，或在 Safari 中重新开始。','error');
  }
  state('正在请求聆听…','wait');log('请求启动识别');
  r.onstart=()=>{
    if(!valid())return;
    startupRetries=0;
    clearTimeout(watchdog);
    watchdog=setTimeout(()=>retry('聆听60秒未取得结果'),60000);
    state('正在聆听，请说学习指令','listen');log('识别已启动');
  };
  r.onaudiostart=()=>{if(valid())log('音频采集开始');};
  r.onspeechstart=()=>{if(valid())log('检测到语音');};
  r.onresult=e=>{
    if(!valid())return;
    for(let i=e.resultIndex;i<e.results.length;i++){
      if(e.results[i].isFinal)finals.set(i,String(e.results[i][0].transcript).trim());
    }
    const text=transcript();
    if(text){
      $('last').textContent='你：'+text;log('识别结果：'+text);
      state('已识别，等待结束采集…','wait');
      // Some browser sessions provide a final result without an end event.
      clearTimeout(watchdog);
      watchdog=setTimeout(()=>{
        if(valid()){
          log('最终识别结果已收到，未等到结束事件；安全结束采集并继续');
          submit(true);
        }
      },FINAL_RESULT_GRACE_MS);
    }
  };
  r.onerror=e=>{
    if(!valid())return;
    const reason=e.error||'未知错误';log('识别错误：'+reason);
    if(['not-allowed','service-not-allowed'].includes(reason)){permissionFailure(reason);return;}
    if(['no-speech','aborted','network'].includes(reason)){retry(reason);return;}
    retire(true);end('语音识别失败：'+reason+'。请检查麦克风、网络和语言设置后重新开始。','error');
  };
  r.onend=()=>{
    if(!valid())return;
    log('识别结束');
    if(transcript())submit(false);else retry('没有有效识别结果',false);
  };
  watchdog=setTimeout(()=>{
    if(!valid())return;
    if(++startupRetries>MAX_START_RETRIES){
      retire(true);
      end('多次未启动聆听。请检查语音识别及麦克风授权，或改用 Safari。','error');
    }else retry('20秒未启动聆听');
  },20000);
  try{r.start();}catch(e){
    if(!valid())return;
    if(e.name==='NotAllowedError'||e.name==='SecurityError')permissionFailure(e.name);
    else if(e.name==='InvalidStateError')retry('识别暂时不可用');
    else{retire(true);end('无法启动识别：'+e.message,'error');}
  }
}
window.TeacherVoice={active:()=>running,stop:()=>end(),speakParts:(parts)=>{if(running)return false; if(!synth)return false; synth.cancel();for(const part of parts){let u=new SpeechSynthesisUtterance(part.text);u.lang=part.lang||'zh-CN';u.rate=part.lang==='en-US'?window.TeacherApp.rate():0.92;synth.speak(u);}return true;}};
$('start').onclick=()=>{if(running||!R||!synth)return;generation++;running=true;sessionAt=phaseAt=Date.now();clearInterval(clockTimer);clockTimer=setInterval(updateClock,250);updateClock();requestWake(generation);retries=startupRetries=playbackFailures=n=spoken=hn=hs=0;resumeOnVisible=false;lines=[];counts();$('last').textContent='尚无识别结果';$('reply').textContent='尚无回答';buttons();log('开始教学，语言 '+$('lang').value+'；通过本次点击直接启动朗读');speak(generation,'',true);};$('stop').onclick=()=>end();document.addEventListener('visibilitychange',()=>{log(document.hidden?'页面隐藏':'页面恢复可见');if(!document.hidden&&running){if(!wake)requestWake(generation);if(resumeOnVisible){resumeOnVisible=false;log('返回前台，尝试恢复语音识别');schedule(generation,850);}}});window.addEventListener('pagehide',()=>{if(running)end('离开页面，语音教学停止');});$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(lines.join('\n'));$('copy').textContent='已复制';}catch(e){$('copy').textContent='复制失败，可截图';}};$('cap').textContent='浏览器接口：识别 '+(R?'已发现':'不支持')+'；朗读 '+(synth&&window.SpeechSynthesisUtterance?'已发现':'不支持')+'（存在接口不代表能够运行）';buttons();if(!R||!synth||!window.SpeechSynthesisUtterance)state('当前浏览器不支持所需语音接口，请改用 Safari 测试。','error');log('语音控制已加载');

})();
