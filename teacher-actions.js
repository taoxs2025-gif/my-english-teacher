/* Shared navigation/operation controller. UI and speech use the same validated actions.
   Adapter methods must resolve only after the operation succeeds. No network or billing. */
(function(root){
'use strict';
function createTeacherActions(adapter){
  const trail=[]; let pending=false;
  const reply=(ok,text,extra={})=>({ok,text,...extra});
  const available=(method)=>typeof adapter[method]==='function';
  const allowed=(loc)=>loc&&['lesson','module'].includes(loc.kind)&&typeof loc.id==='string'&&loc.id.length>0&&available(loc.kind==='lesson'?'hasLesson':'hasModule')&&adapter[loc.kind==='lesson'?'hasLesson':'hasModule'](loc.id);
  const snapshot=()=>{const x=adapter.getLocation?.();return allowed(x)?{kind:x.kind,id:x.id}:null;};
  const equal=(a,b)=>a&&b&&a.kind===b.kind&&a.id===b.id;
  async function invoke(method,...args){if(!available(method))throw new Error('此操作尚未接入');const result=await adapter[method](...args);if(result===false)throw new Error('操作未完成');return result;}
  async function open(loc,remember=true){if(!allowed(loc))return reply(false,'该课程尚未开放。');const before=snapshot();const method=loc.kind==='lesson'?'openLesson':'openModule';await invoke(method,loc.id);if(remember&&before&&!equal(before,loc)){trail.push(before);if(trail.length>100)trail.shift();}return reply(true,'已切换课程。',{location:loc});}
  async function execute(a){
    if(!a||typeof a.type!=='string')return reply(false,'无法识别操作。');
    if(pending)return reply(false,'上一项操作尚未完成。',{busy:true});
    pending=true;
    try{
      switch(a.type){
        case 'navigate':return await open({kind:a.overview?'module':'lesson',id:a.target});
        case 'next':{const n=adapter.nextLocation?.();return n?await open(n):reply(false,'本模块已经到最后一课。');}
        case 'first':{const n=adapter.firstLocation?.();return n?await open(n):reply(false,'请先选择课程模块。');}
        case 'progress':return reply(true,await invoke('progress'));
        case 'back':{const last=trail.at(-1);if(!last)return reply(false,'没有上一课程。');const r=await open(last,false);if(r.ok)trail.pop();return r;}
        case 'resume':{const n=adapter.resumeLocation?.();if(n)return await open(n);await invoke('resume');return reply(true,'已继续学习。');}
        case 'review-errors':await invoke('reviewErrors');return reply(true,'已打开错题复习。');
        case 'repeat':if(!Number.isInteger(a.count)||a.count<1||a.count>10)return reply(false,'重复次数应为1至10次。');{const parts=await invoke('repeat',a.count);return reply(true,'开始示范。',{parts});}
        case 'speed':if(!['slower','faster'].includes(a.direction))return reply(false,'无效速度指令。');await invoke('changeSpeed',a.direction);return reply(true,'已调整朗读速度。');
        case 'pause':await invoke('pause');return reply(true,'已暂停。');
        case 'end':await invoke('end');return reply(true,'已结束教学。');
        case 'clarify':return reply(false,'请明确要学习哪一项。',{choices:a.choices||[]});
        case 'unavailable':return reply(false,'该知识点尚未开放。');
        case 'deferred':return reply(false,a.reason||'目前模式不支持此操作。');
        case 'question':return reply(false,'这需要由智能教师回答。',{needsTeacher:true,question:a.text});
        default:return reply(false,'暂未识别此操作。');
      }
    }catch(e){return reply(false,'操作失败：'+(e?.message||'未知错误'));}finally{pending=false;}
  }
  return Object.freeze({execute});
}
if(typeof module!=='undefined'&&module.exports)module.exports={createTeacherActions};else root.TeacherActions={createTeacherActions};
})(typeof window==='undefined'?globalThis:window);
