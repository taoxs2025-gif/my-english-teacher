'use strict';
const $=id=>document.getElementById(id),S=window.StudyState,C=window.COURSES,all=C.flatMap(m=>m.lessons.map(l=>({...l,module:m.name,moduleId:m.id})));let aiPendingVowels=false; const ai=window.AITeacher.createClient({onState:t=>{$('aiState').textContent=t}});let state,current=null,group=null,blocked=false,locationNow=null,rate=.9,paused=false;
try{state=S.load(localStorage)}catch(e){state=S.fresh();blocked=true;$('notice').textContent='读取学习记录失败。本次不会覆盖原记录，请先恢复有效备份。'}
function save(){if(blocked)return;try{S.save(state,localStorage)}catch(e){$('notice').textContent='保存失败，请导出备份以免丢失。'}}
function el(tag,text){let x=document.createElement(tag);x.textContent=text;return x}
function btn(text,fn,cls='item'){let b=el('button',text);b.className=cls;b.onclick=fn;return b}
function find(id){return all.find(x=>x.id===id)}
function moduleFor(id){return C.find(x=>x.id===id)}
function progress(){let n=all.filter(l=>state.progress[l.id]?.tries>0).length,du=S.due(state).filter(find);return (find(state.last)?'上次学习：'+find(state.last).name:'还没有开始课程')+'。已做练习 '+n+' / '+all.length+'；待复习 '+du.length+' 项。'}
function refresh(){ $('summary').textContent=progress();$('resume').textContent=state.last&&find(state.last)?'继续上次课程':'开始第一课';$('stats').textContent='已进入 '+all.filter(l=>state.progress[l.id]).length+' 个知识点；练习 '+state.history.length+' 次；错题知识点 '+Object.keys(state.errors).filter(find).length+' 个。完成一道题不代表掌握。';$('modules').replaceChildren(...C.map(m=>{let b=btn(m.name,()=>manual({type:'navigate',target:m.id,overview:true}),'');let count=m.lessons.filter(l=>state.progress[l.id]?.tries>0).length;b.append(el('small','已练习 '+count+'/'+m.lessons.length));return b}));if(group)renderModule(group);$('notes').replaceChildren(...state.notes.map(n=>el('p',typeof n==='string'?n:n.text)));}
const intro='国际音标（IPA）用于记录实际语音，不是英式口音。这里以通用美式英语为主要参考，列出17个元音教学条目（含弱读和卷舌音）与24个辅音。传统国内48音标表以英式教学为基础，不能与此表直接等同。美式 /ɑ/ 和 /ɔ/ 在许多地区合并；/ɝ/、/ɚ/ 分别表示重读和非重读卷舌元音。英式常见 /ɒ/、/ɜː/、/əʊ/ 等将在对照课程补充。美式闪音 [ɾ] 属于发音变体，不另计辅音音位。';
function renderModule(m){let nodes=[el('h3',m.name+' · 总论与目录')];if(m.id==='sound')nodes.push(el('p',intro),btn('开始元音课程',()=>manual({type:'navigate',target:'ipa-vowels',overview:true})),btn('开始辅音课程',()=>manual({type:'navigate',target:'ipa-consonants',overview:true})));else if(m.overview)nodes.push(el('p',m.overview),btn('从第一个音开始',()=>manual({type:'first'})));else nodes.push(el('p','本模块为初步课程目录，后续将扩充完整总论与知识体系。'));
if(['sound','ipa-vowels','ipa-consonants'].includes(m.id)){for(const g of window.IPA_GROUPS){let ids=g.ids.filter(id=>m.id==='sound'||m.lessons.some(l=>l.id===id));if(!ids.length)continue;nodes.push(el('h3',g.name));let grid=el('div','');grid.className='ipa-grid';for(const id of ids){let l=find(id),b=btn('/'+l.ipa+'/',()=>manual({type:'navigate',target:id}),'');b.append(el('small',l.examples[0]),el('small',state.progress[id]?.status||'未学习'));grid.append(b)}nodes.push(grid)}}
if(!m.overview)nodes.push(...m.lessons.map(l=>btn(l.name+' · '+(state.progress[l.id]?.status||'未学习'),()=>manual({type:'navigate',target:l.id}))));$('lessons').replaceChildren(...nodes);}
function showModule(id){let m=moduleFor(id);if(!m)return false;group=m;current=null;locationNow={kind:'module',id};$('lesson').hidden=true;renderModule(m);$('lessons').scrollIntoView({block:'start'});return true;}
function openLesson(id){const l=find(id);if(!l)return false;current=l;group=moduleFor(l.moduleId);locationNow={kind:'lesson',id};S.visit(state,id);save();$('lesson').hidden=false;$('moduleName').textContent=l.module;$('lessonTitle').textContent=l.name;$('explain').textContent=l.body;$('examples').replaceChildren(...l.examples.map(t=>{let p=el('p',t);p.className='en';return p}));$('question').textContent=l.q;renderOptions();refresh();$('lesson').scrollIntoView({block:'start'});return true;}
function renderOptions(){if(!current)return;$('feedback').textContent='';$('options').replaceChildren(...current.opts.map((t,i)=>btn(t,()=>{let l=current;let ok=i===l.correct;S.answer(state,l.id,ok);save();$('feedback').textContent=(ok?'答对了。':'这题答错了，已记录。')+l.why;Array.from($('options').children).forEach(b=>b.disabled=true);refresh();})));}
function reviewErrors(){const ids=S.due(state).filter(find);$('reviewList').replaceChildren(...(ids.length?ids.map(id=>btn(find(id).name+' · 错 '+state.errors[id].count+' 次',()=>manual({type:'navigate',target:id}))):[el('p','目前没有到期错题。')]));return ids.length;}
function partsForCurrent(count=1){if(!current)throw Error('请先打开一个具体知识点');let parts=[];for(let n=0;n<count;n++)for(const word of current.examples)parts.push({text:word,lang:'en-US'});return parts;}
function firstLocation(){return group?.lessons[0]?{kind:'lesson',id:group.lessons[0].id}:null;}
function nextLocation(){if(!current)return firstLocation();let m=moduleFor(current.moduleId),i=m.lessons.findIndex(x=>x.id===current.id);return m.lessons[i+1]?{kind:'lesson',id:m.lessons[i+1].id}:null;}
const actions=window.TeacherActions.createTeacherActions({getLocation:()=>locationNow,hasLesson:id=>!!find(id),hasModule:id=>!!moduleFor(id),openLesson,openModule:showModule,resumeLocation:()=>paused&&locationNow?locationNow:{kind:'lesson',id:find(state.last)?.id||all[0].id},firstLocation,nextLocation,progress,reviewErrors,repeat:partsForCurrent,changeSpeed:d=>{rate=Math.max(.55,Math.min(1.25,rate+(d==='slower'?-.1:.1)));},pause:()=>{paused=true;},end:()=>{paused=false;}});
async function run(a){let wasPaused=paused,r=await actions.execute(a);if(r.ok){if(a.type==='pause')r.text='教学已暂停。你可以说继续。';else if(a.type==='resume'||a.type==='navigate'||a.type==='back'||a.type==='next'||a.type==='first'){paused=false;if(current){r.text='现在学习 '+current.name+'。'+current.body;r.parts=[{text:r.text,lang:'zh-CN'},...partsForCurrent()];}else if(group){r.text='已打开 '+group.name+' 总论。'+(group.overview||(group.id==='sound'?intro:'本模块有 '+group.lessons.length+' 个知识点。'))+' 你可以说开始本课。';}}else if(a.type==='review-errors'){let n=S.due(state).filter(find).length;r.text=n?'已打开错题复习，有 '+n+' 个到期知识点。请在屏幕选择。':'目前没有到期错题。';}else if(a.type==='end'){r.text='今天的学习已结束。学习档案已按当前保存状态保留。';r.end=true;}}else if(r.needsTeacher){if(ai.mode()==='offline'){r.text='我没能匹配学习指令。你可以说学习元音、开始本课，或者连接智能教师。';}else{try{const ctx=current?current.name+'：'+current.body:group?group.name+'：'+(group.overview||''):'尚未选择课程';const ans=await ai.ask(r.question,ctx);r.text=window.AITeacher.cleanAnswer(ans.answer);r.parts=window.AITeacher.speechParts(ans.answer);r.model=ans.model;}catch(e){r.text='智能教师暂不可用：'+e.message+'。固定教材仍然可用。';}}}else if(r.choices?.length){r.text+=' 可选：'+r.choices.map(x=>x.name).join('、');}return r;}
async function manual(a){let r=await run(a);$('notice').textContent=r.text;if(a.type==='repeat'&&r.ok){if(!window.TeacherVoice?.speakParts(r.parts))$('notice').textContent='正在语音教学，请说再读一遍，或先结束连续对话。';}if(a.type==='end'&&r.ok)window.TeacherVoice?.stop();return r;}
window.TeacherApp={voiceCommand:async text=>{try{const t=String(text).replace(/[\s，。！？]/g,'');if(aiPendingVowels){aiPendingVowels=false;if(/^(是|对|对的|是的|没错|学习元音|元音|就是元音|是元音|对是元音)(吧|啊)?$/.test(t))return await run({type:'navigate',target:'ipa-vowels',overview:true});if(/^(不|不是|不要|取消|不对)$/.test(t))return {text:'好，不切换课程。'};}const a=window.TeacherNavigation.route(text);if(a.type==='confirm-vowels'){aiPendingVowels=true;return {text:'你是想学习元音音标吗？请说是，或者不是。'};}return await run(a);}catch(e){return {text:'操作失败：'+e.message}}},cancelAI:()=>{ai.cancel();aiPendingVowels=false;},rate:()=>rate,manual,location:()=>locationNow};
$('again').onclick=renderOptions;$('resume').onclick=()=>manual({type:'resume'});$('review').onclick=()=>manual({type:'review-errors'});$('back').onclick=()=>manual({type:'back'});$('next').onclick=()=>manual({type:'next'});$('read').onclick=()=>manual({type:'repeat',count:1});
$('addnote').onclick=()=>{let t=$('note').value.trim();if(!t)return;state.notes.push({text:t,at:Date.now()});save();$('note').value='';refresh()};
$('export').onclick=()=>{let blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='english-learning-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('import').onclick=()=>$('file').click();$('file').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let next=S.validate(JSON.parse(await f.text()));if(confirm('恢复备份将替换当前学习档案，继续吗？')){state=next;blocked=false;current=null;group=null;locationNow=null;$('lesson').hidden=true;$('lessons').replaceChildren();save();refresh();$('notice').textContent='备份已恢复。'}}catch(err){$('notice').textContent='恢复失败：'+err.message}finally{e.target.value=''}};
// Model and server URL are convenient non-secret preferences. Access code stays in RAM.
function preferenceStatus(message){$('aiPreference').textContent=message;}
try{
  const preference=window.AITeacher.loadPreference(localStorage);
  if(preference){
    $('aiUrl').value=preference.url;$('aiModel').value=preference.model;
    preferenceStatus('已恢复上次服务地址和模型。输入私人访问码后，点击连接。云端尚未连接。');
  }
}catch(e){preferenceStatus('无法恢复上次配置，请手动填写；学习档案不受影响。');}
$('aiConnect').onclick=()=>{
  const url=$('aiUrl').value.trim(),model=$('aiModel').value;
  try{
    ai.configure(url,$('aiCode').value,model);
    $('aiCode').value='';
    if(model==='offline')return;
    try{
      const preference=window.AITeacher.savePreference(localStorage,url,model);
      $('aiUrl').value=preference.url;
      preferenceStatus('服务地址和模型已保存在本机。访问码未保存；下次仅需输入访问码。');
    }catch(e){preferenceStatus('本次配置有效，但无法记住地址和模型；下次可能需要重新填写。');}
  }catch(e){$('aiState').textContent=e.message;}
};
$('aiDisconnect').onclick=()=>{
  ai.configure('','','offline');$('aiCode').value='';
  preferenceStatus('已断开云端教师。保留已记住的配置，重新连接需要访问码。');
};
$('aiForget').onclick=()=>{
  ai.configure('','','offline');$('aiCode').value='';$('aiUrl').value='';$('aiModel').value='offline';
  try{window.AITeacher.clearPreference(localStorage);preferenceStatus('已清除记住的服务地址和模型，学习档案未改变。');}
  catch(e){preferenceStatus('无法清除之前保存的配置，请检查浏览器存储权限。');}
};
$('askAI').onclick=async()=>{if(window.TeacherVoice?.active()){ $('aiState').textContent='请先结束语音教学再进行文字提问。';return;}const q=$('note').value.trim();if(!q)return;$('askAI').disabled=true;try{const r=await run({type:'question',text:q});$('aiAnswer').textContent=r.text;}finally{$('askAI').disabled=false;}};
refresh();if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(e=>{$('notice').textContent='离线缓存更新失败：'+e.message});
