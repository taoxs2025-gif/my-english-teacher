/* Provider-neutral client. Access code is only in this page's memory. */
(function(root){'use strict';
// Remember only the non-secret connection preference; the client always starts offline.
const PREFERENCES_KEY='english-teacher-ai-settings-rc4-preview-v1';
function validatePreference(url,model){
  const u=new URL(String(url).trim());
  if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.port||u.pathname!=='/'||!u.hostname.endsWith('.workers.dev'))
    throw Error('请输入自己的 HTTPS workers.dev 服务地址（不带路径或参数）');
  if(!['gemma','qwen'].includes(model))throw Error('请选择可用的云端模型');
  return {url:u.origin,model};
}
function loadPreference(storage){
  const raw=storage.getItem(PREFERENCES_KEY);
  if(!raw)return null;
  const value=JSON.parse(raw);
  if(value?.version!==1)throw Error('无法识别已保存的模型配置');
  return validatePreference(value.url,value.model);
}
function savePreference(storage,url,model){
  const preference=validatePreference(url,model);
  storage.setItem(PREFERENCES_KEY,JSON.stringify({version:1,...preference}));
  return preference;
}
function clearPreference(storage){storage.removeItem(PREFERENCES_KEY);}
function createClient({fetcher=globalThis.fetch,timeout=75000,onState=()=>{}}={}){let endpoint='',secret='',provider='offline',history=[],active=null,epoch=0;
const emit=(s)=>onState(s);function cancel(){epoch++;active?.abort();active=null;}
function configure(url,code,model){
  if(model==='offline'){cancel();provider='offline';endpoint='';secret='';history=[];emit('本地教材模式');return;}
  const preference=validatePreference(url,model);
  if(String(code).length<24)throw Error('请输入至少24位私人访问码');
  cancel();
  if(endpoint!==preference.url||provider!==model||secret!==String(code))history=[];
  endpoint=preference.url;secret=String(code);provider=model;emit('已设置 '+model+'，尚未验证连接');
}
async function ask(question,context=''){if(provider==='offline')throw Error('尚未连接AI模型');if(active)throw Error('上一问题尚未完成');const g=++epoch,ac=new AbortController();active=ac;let timedOut=false;const started=Date.now(),timer=setTimeout(()=>{timedOut=true;ac.abort()},timeout);emit('正在请求 '+provider+' 教师…');try{const r=await fetcher(endpoint+'/teach',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+secret},body:JSON.stringify({model:provider,question:String(question).slice(0,1500),context:String(context).slice(0,2000),history:history.slice(-4)}),signal:ac.signal,cache:'no-store',credentials:'omit',redirect:'error'});const data=await r.json();if(g!==epoch)throw Error('已取消');if(!r.ok)throw Error(data.error||'服务错误 '+r.status);if(typeof data.answer!=='string'||!data.answer.trim()||data.answer.length>6000)throw Error('模型未返回有效答案');const answer=data.answer.trim();history.push({role:'user',text:String(question).slice(0,1500)},{role:'assistant',text:answer.slice(0,1800)});history=history.slice(-4);emit('回答完成 · '+((Date.now()-started)/1000).toFixed(1)+'秒 · '+provider);return {answer,model:data.model||provider,usage:data.usage||null};}catch(e){const reason=timedOut?'AI请求超时（'+Math.round(timeout/1000)+'秒），请重试':(ac.signal.aborted||g!==epoch)?'AI请求已取消':e.message;if(g===epoch)emit('请求失败：'+reason);throw Error(reason);}finally{clearTimeout(timer);if(g===epoch)active=null;}}
return {configure,ask,cancel,mode:()=>provider};}
function cleanAnswer(text){return String(text).replace(/^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/gm,'').replace(/^\s*#{1,6}\s+/gm,'').replace(/\*\*([^*]+)\*\*/g,'$1').replace(/`([^`]+)`/g,'$1').replace(/^\s*\|(.+?)\|\s*$/gm,(_,row)=>row.split('|').map(s=>s.trim()).join('　｜　'));}
function speechParts(text){const plain=cleanAnswer(text).replace(/\/[^/\s]{1,40}\//g,'').replace(/^\s*[-*]\s+/gm,'').replace(/[|｜]/g,'，').replace(/[*#`]/g,'').trim();const parts=[];const regex=/[A-Za-z]+(?:[’'-][A-Za-z]+)*(?:[ \t]+[A-Za-z]+(?:[’'-][A-Za-z]+)*)*[.!?]?/g;let pos=0;for(const m of plain.matchAll(regex)){const zh=plain.slice(pos,m.index).trim();if(zh&&/[\p{L}\p{N}]/u.test(zh))parts.push({text:zh,lang:'zh-CN'});parts.push({text:m[0],lang:'en-US'});pos=m.index+m[0].length;}const tail=plain.slice(pos).trim();if(tail&&/[\p{L}\p{N}]/u.test(tail))parts.push({text:tail,lang:'zh-CN'});return parts.length?parts:[{text:plain||'请查看屏幕上的答案。',lang:'zh-CN'}];}
const api={createClient,cleanAnswer,speechParts,validatePreference,loadPreference,savePreference,clearPreference,PREFERENCES_KEY};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AITeacher=api;
})(typeof window==='undefined'?globalThis:window);
