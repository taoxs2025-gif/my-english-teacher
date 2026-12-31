(function(root){
const DAY=86400000,KEY='english-teacher-learning-rc4-preview-v1';
function fresh(){return {version:1,progress:{},errors:{},notes:[],last:null,history:[]}}
function load(storage){let raw=storage.getItem(KEY);return raw?validate(JSON.parse(raw)):fresh()}
function validate(o){if(!o||o.version!==1||!o.progress||typeof o.progress!=='object'||Array.isArray(o.progress)||!o.errors||typeof o.errors!=='object'||Array.isArray(o.errors)||!Array.isArray(o.notes)||!Array.isArray(o.history))throw Error('不兼容的学习档案');return o}
function save(s,storage){storage.setItem(KEY,JSON.stringify(s))}
function visit(s,id,now=Date.now()){s.last=id;s.progress[id]??={status:'学习中',tries:0,correct:0};s.progress[id].last=now;return s}
function answer(s,id,ok,now=Date.now()){visit(s,id,now);let p=s.progress[id];p.tries++;p.correct+=Number(ok);let e=s.errors[id];if(!ok){p.status='待复习';s.errors[id]={count:(e?.count||0)+1,streak:0,due:now};}else if(e){e.streak++;e.due=now+DAY*[1,3,7,14,30][Math.min(e.streak-1,4)];p.status='待巩固';}else{p.status='已练习';}s.history.push({id,ok,at:now});return s}
function due(s,now=Date.now()){return Object.keys(s.errors).filter(k=>s.errors[k].due<=now).sort((a,b)=>s.errors[a].due-s.errors[b].due)}
root.StudyState={fresh,load,save,visit,answer,due,validate,KEY};if(typeof module!=='undefined')module.exports=root.StudyState;
})(typeof window==='undefined'?globalThis:window);
