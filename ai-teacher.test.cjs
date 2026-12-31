const {test}=require('node:test'),assert=require('node:assert/strict');const {createClient}=require('./ai-teacher.js');const {route}=require('./teacher-navigation.js');
const url='https://example.workers.dev',code='test-only-not-a-real-secret-1234',origin='https://taoxs2025-gif.github.io';
test('offline makes no network requests',async()=>{let calls=0;const c=createClient({fetcher:()=>{calls++;}});await assert.rejects(c.ask('test'),/尚未连接/);assert.equal(calls,0)});
test('client sends bounded history and switches model',async()=>{const requests=[];const c=createClient({fetcher:async(u,o)=>{requests.push([u,JSON.parse(o.body),o.headers]);return new Response(JSON.stringify({answer:'模拟回答',model:'mock'}))}});c.configure(url,code,'gemma');await c.ask('A');await c.ask('B');assert.equal(requests[1][1].history.length,2);assert.equal(requests[1][2].Authorization,'Bearer '+code);c.configure(url,code,'qwen');await c.ask('C');assert.equal(requests[2][1].history.length,0);assert.equal(requests[2][1].model,'qwen');c.configure('','','offline');await assert.rejects(c.ask('D'));});
test('reject untrusted endpoint and short access code',()=>{const c=createClient();assert.throws(()=>c.configure('https://other.com',code,'gemma'));assert.throws(()=>c.configure(url,'123','gemma'));});
test('request timeout restores availability',async()=>{const c=createClient({timeout:10,fetcher:async(u,o)=>new Promise((resolve,reject)=>o.signal.addEventListener('abort',()=>reject(Error('abort'))))});c.configure(url,code,'gemma');await assert.rejects(c.ask('A'),/超时/);await assert.rejects(c.ask('B'),/超时/)});
test('homophone is confirmation, not automatic navigation',()=>{assert.equal(route('因学习原因').type,'confirm-vowels');assert.equal(route('学习原因').type,'confirm-vowels');assert.equal(route('为什么会有这个原因').type,'question');assert.equal(route('学习元音').target,'ipa-vowels');});
test('worker validates origin, code and model before paid compute',async()=>{const {default:w}=await import('./teacher-worker.mjs');let calls=0;const env={ACCESS_CODE:code,AI:{run:async(model,p)=>{calls++;return {choices:[{message:{content:'模拟答复'}}],usage:{total_tokens:10}}}}};const request=(token=code,model='qwen',o=origin)=>new Request(url+'/teach',{method:'POST',headers:{Origin:o,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({model,question:'hello',context:'',history:[]})});assert.equal((await w.fetch(request(code,'qwen','https://evil.example'),env)).status,403);assert.equal((await w.fetch(request('bad'),env)).status,401);assert.equal((await w.fetch(request(code,'arbitrary'),env)).status,400);assert.equal(calls,0);let r=await w.fetch(request(),env);assert.equal(r.status,200);assert.equal((await r.json()).answer,'模拟答复');assert.equal(calls,1);});

test('reported commands route locally',()=>{assert.equal(route('我说我们学习一下原因').type,'confirm-vowels');assert.equal(route('继续上次的课程吧').type,'resume');assert.equal(route('我们学习一下原因是什么').type,'question');assert.equal(route('学习元音').target,'ipa-vowels');});
test('speech removes formatting and assigns English language',()=>{const {cleanAnswer,speechParts}=require('./ai-teacher.js');assert.equal(cleanAnswer('**你好**'),'你好');const parts=speechParts('**单词 cat** /kæt/，意思是猫。');assert(parts.some(x=>x.lang==='en-US'&&x.text==='cat'));assert(!parts.some(x=>/[*]|kæt/.test(x.text)));});
test('cancellation differs from timeout',async()=>{const c=createClient({fetcher:async(u,o)=>new Promise((resolve,reject)=>o.signal.addEventListener('abort',()=>reject(Error('abort'))))});c.configure(url,code,'qwen');const pending=c.ask('A');c.cancel();await assert.rejects(pending,/已取消/);});

test('non-secret preference round trip restores only validated address and model',()=>{
  const {savePreference,loadPreference,clearPreference,PREFERENCES_KEY}=require('./ai-teacher.js');
  const map=new Map([['english-teacher-learning-v1','untouched']]);
  const storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
  let pref=savePreference(storage,url,'qwen');
  assert.deepEqual(pref,{url,model:'qwen'});
  assert.deepEqual(loadPreference(storage),pref);
  assert.deepEqual(JSON.parse(map.get(PREFERENCES_KEY)),{version:1,url,model:'qwen'});
  assert(!map.get(PREFERENCES_KEY).includes(code));
  clearPreference(storage);
  assert.equal(loadPreference(storage),null);
  assert.equal(map.get('english-teacher-learning-v1'),'untouched');
});
test('saved preference never starts AI or authorizes a request',async()=>{
  const {savePreference,loadPreference}=require('./ai-teacher.js');
  let raw=null,calls=0;
  const storage={getItem:()=>raw,setItem:(k,v)=>raw=v};
  savePreference(storage,url,'gemma');
  const pref=loadPreference(storage);
  assert.equal(pref.model,'gemma');
  const c=createClient({fetcher:async()=>{calls++;return new Response('{}')}});
  assert.equal(c.mode(),'offline');await assert.rejects(c.ask('question'),/尚未连接/);
  assert.equal(calls,0);
});
test('reject invalid saved config and reject URLs with path, credentials or nonstandard port',()=>{
  const {loadPreference,validatePreference}=require('./ai-teacher.js');
  for(const input of ['https://example.workers.dev/path','https://someone@example.workers.dev','https://example.workers.dev:444','http://example.workers.dev','https://example.org']){
    assert.throws(()=>validatePreference(input,'qwen'));
  }
  assert.throws(()=>loadPreference({getItem:()=>'{bad json'}));
  assert.throws(()=>loadPreference({getItem:()=>JSON.stringify({version:1,url:'https://example.org',model:'qwen'})}));
  assert.throws(()=>loadPreference({getItem:()=>JSON.stringify({version:1,url,model:'paid'})}));
});
