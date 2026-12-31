const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'voice-controller.js'),'utf8');

// Synthetic clock and browser event doubles. No real microphone, speaker or network.
function harness(answer){
  let time=0,nextId=0;
  const scheduled=new Map(),recognitions=[],utterances=[],questions=[],events={};
  let cancels=0,aiCancels=0;
  function schedule(fn,ms,repeat=false){
    const id=++nextId;
    scheduled.set(id,{fn,at:time+ms,repeat:repeat?ms:0});return id;
  }
  function remove(id){scheduled.delete(id);}
  async function tick(ms){
    const until=time+ms;
    let steps=0;
    for(;;){
      const next=[...scheduled].filter(([,v])=>v.at<=until).sort((a,b)=>a[1].at-b[1].at)[0];
      if(!next)break;
      if(++steps>10000)throw Error('timer loop');
      const [id,v]=next;time=v.at;
      if(v.repeat)v.at+=v.repeat;else scheduled.delete(id);
      v.fn();await Promise.resolve();await Promise.resolve();
    }
    time=until;await Promise.resolve();await Promise.resolve();
  }
  const elements=new Map();
  function el(id){
    if(!elements.has(id))elements.set(id,{textContent:'',value:id==='lang'?'zh-CN':'',dataset:{},style:{},
      hidden:true,disabled:false,classList:{add(){},remove(){}},addEventListener(){},focus(){}});
    return elements.get(id);
  }
  class Recognition{
    constructor(){recognitions.push(this);this.aborts=0;}
    start(){this.started=true;}
    abort(){this.aborts++;this.onend?.();}
    begin(){this.onstart?.();}
    result(t){this.onresult?.({resultIndex:0,results:[Object.assign([{transcript:t}],{isFinal:true})]});}
    finish(){this.onend?.();}
    error(e){this.onerror?.({error:e});}
  }
  class Utterance{constructor(text){this.text=text;}}
  const document={hidden:false,getElementById:el,querySelector:()=>el('main'),body:el('body'),
    addEventListener(n,f){events[n]=f;}};
  const context={document,navigator:{},SpeechRecognition:Recognition,SpeechSynthesisUtterance:Utterance,
    speechSynthesis:{paused:false,speak:u=>utterances.push(u),resume(){},cancel(){cancels++;}},
    TeacherApp:{rate:()=>.9,cancelAI(){aiCancels++;},voiceCommand:(q)=>{
      questions.push(q);return answer?answer(q):Promise.resolve({text:'回答 '+q});
    }},
    setTimeout:schedule,clearTimeout:remove,setInterval:(fn,ms)=>schedule(fn,ms,true),clearInterval:remove,
    performance:{now:()=>time},addEventListener(n,f){events[n]=f;},console};
  context.window=context;
  vm.runInNewContext(source,context,{filename:'voice-controller.js'});
  const active=()=>context.TeacherVoice.active();
  const lastR=()=>recognitions.at(-1);
  const lastU=()=>utterances.at(-1);
  function finishSpeech(){const u=lastU();u.onstart?.();u.onend?.();}
  async function start(){el('start').onclick();finishSpeech();await tick(650);return lastR();}
  async function reply(t){const r=lastR();r.begin();r.result(t);r.finish();await tick(650);return lastU();}
  return {el,active,lastR,lastU,questions,recognitions,utterances,tick,start,reply,finishSpeech,events,document,
    get cancels(){return cancels;},get aiCancels(){return aiCancels;}};
}
test('one start enables multiple consecutive questions and counts each answer once',async()=>{
  const h=harness();
  await h.start();
  for(const t of ['学习元音','开始本课','下一课']){
    await h.reply(t);
    assert.equal(h.lastU().text,'回答 '+t);
    h.finishSpeech();await h.tick(650);
    assert(h.active());assert.equal(h.el('start').disabled,true);
  }
  assert.deepEqual(h.questions,['学习元音','开始本课','下一课']);
  assert.match(h.el('counts').textContent,/识别 3 次 · 回答完成 3 次/);
  h.el('stop').onclick();assert.equal(h.active(),false);
});
test('final recognition without an end event is submitted once, even with duplicate/late events',async()=>{
  const h=harness(),r=await h.start();
  r.begin();r.result('学习元音');r.result('学习元音');
  await h.tick(1499);assert.equal(h.questions.length,0);
  await h.tick(1);assert.equal(r.aborts,1);
  r.finish();r.result('重复的迟到回调');
  await h.tick(650);
  assert.deepEqual(h.questions,['学习元音']);assert.equal(h.lastU().text,'回答 学习元音');
  h.finishSpeech();await h.tick(650);assert.equal(h.recognitions.length,2);
});
test('temporary network error recovers without waiting for onend; no AI call is submitted',async()=>{
  const h=harness(),r=await h.start();
  r.begin();r.error('network');r.finish();
  await h.tick(1100);assert.equal(h.recognitions.length,2);assert.equal(h.questions.length,0);
  await h.reply('继续上次的课程');assert.deepEqual(h.questions,['继续上次的课程']);
});
test('recognizer startup watchdog retries once and stops clearly on repeated timeout',async()=>{
  const h=harness();await h.start();
  await h.tick(20000+1100);assert.equal(h.recognitions.length,2);assert(h.active());
  await h.tick(20000);assert.equal(h.active(),false);
  assert.match(h.el('status').textContent,/多次未启动聆听/);
});
test('background permission error pauses, foreground resumes once; visible denial stops',async()=>{
  const h=harness(),r=await h.start();
  r.begin();h.document.hidden=true;r.error('not-allowed');
  await h.tick(5000);assert(h.active());assert.equal(h.recognitions.length,1);
  assert.match(h.el('status').textContent,/系统限制后台麦克风/);
  h.document.hidden=false;h.events.visibilitychange();h.events.visibilitychange();
  await h.tick(850);assert.equal(h.recognitions.length,2);
  h.lastR().error('not-allowed');assert(!h.active());assert.match(h.el('status').textContent,/被系统拒绝/);
});
test('speech playback failure recovers listening without duplicate AI requests',async()=>{
  const h=harness();await h.start();
  await h.reply('一个问题');h.lastU().onerror({error:'interrupted'});
  assert.match(h.el('reply').textContent,/朗读未完成/);
  await h.tick(1200);assert(h.active());assert.equal(h.recognitions.length,2);
  await h.reply('第二个问题');h.lastU().onerror({error:'interrupted'});
  assert(!h.active());assert.deepEqual(h.questions,['一个问题','第二个问题']);
  assert.match(h.el('status').textContent,/连续两次朗读未完成/);
});
test('missing speech-start callback attempts to recover instead of hanging indefinitely',async()=>{
  const h=harness();
  h.el('start').onclick();await h.tick(10000+1200);
  assert.equal(h.recognitions.length,1);assert(h.active());
  await h.reply('继续学习');h.finishSpeech();await h.tick(650);
  assert.equal(h.recognitions.length,2);
});
test('stop while AI is pending ignores any late answer and prevents further listening',async()=>{
  let resolve;
  const h=harness(()=>new Promise(r=>{resolve=r;}));await h.start();
  const r=h.lastR();r.begin();r.result('问英语');r.finish();await h.tick(650);
  h.el('stop').onclick();assert(!h.active());assert.equal(h.aiCancels,1);
  resolve({text:'迟到答案'});await h.tick(5000);
  assert.equal(h.utterances.length,1);assert.equal(h.recognitions.length,1);
});
test('end command stops even when the final speech fails',async()=>{
  const h=harness(()=>Promise.resolve({text:'结束',end:true}));await h.start();
  await h.reply('结束教学');h.lastU().onerror({error:'interrupted'});
  assert(!h.active());assert.match(h.el('status').textContent,/教学已结束/);
});
