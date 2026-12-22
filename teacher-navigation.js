/* Voice navigation prototype. Pure intent routing; no microphone, network, or storage access. */
(function(root){
  'use strict';
  const targets=[
    {id:'vowels',module:'sound',aliases:/ship.*sheep|短元音对比/,name:'短元音对比'},
    {id:'ipa-vowels',module:'sound',aliases:/元音(?:音标)?|母音/,name:'元音音标',overview:true},
    {id:'ipa-consonants',module:'sound',aliases:/辅音(?:音标)?|子音/,name:'辅音音标',overview:true},
    {id:'letters',module:'sound',aliases:/字母|alphabet/i,name:'字母'},
    {id:'sound',module:'sound',aliases:/音标|发音/,name:'音标与发音',overview:true},
    {id:'cvc',module:'phonics',aliases:/自然拼读|拼读/,name:'自然拼读'},
    {id:'pronoun',module:'words',aliases:/人称代词|代词/,name:'人称代词'},
    {id:'noun',module:'words',aliases:/名词/,name:'名词'},
    {id:'words',module:'words',aliases:/词汇|词性|单词/,name:'词汇与词性',overview:true},
    {id:'be',module:'grammar',aliases:/be动词|be verb/i,name:'be 动词'},
    {id:'article',module:'grammar',aliases:/冠词/,name:'冠词'},
    {id:'grammar',module:'grammar',aliases:/语法/,name:'语法',overview:true},
    {id:'present',module:'tense',aliases:/一般现在时/,name:'一般现在时'},
    {id:'past',module:'tense',aliases:/一般过去时/,name:'一般过去时'},
    {id:'perfect-past',module:'tense',aliases:/过去完成时/,name:'过去完成时',planned:true},
    {id:'tense',module:'tense',aliases:/时态/,name:'时态',overview:true},
    {id:'sentence',module:'sentence',aliases:/句型|句子结构/,name:'句型结构',overview:true},
    {id:'coffee',module:'scene',aliases:/咖啡店|点咖啡/,name:'咖啡店点单'},
    {id:'scene',module:'scene',aliases:/生活场景|工作场景|场景对话|口语/,name:'生活与工作场景',overview:true},
    {id:'listening',module:'listening',aliases:/听力/,name:'听力',planned:true},
    {id:'reading',module:'reading',aliases:/阅读/,name:'阅读',planned:true}
  ];
  function normalize(text){return String(text??'').normalize('NFKC').toLowerCase().replace(/[\s，。！？、,.!?；;：:]/g,'');}
  function route(text,options={}){
    const t=normalize(text); if(!t)return {type:'unrecognized'};
    // A homophone is ambiguous: do not silently navigate on a guessed transcript.
    if(/^(?:嗯|啊|因|那|老师|我说|我|想|我们|再|先|要|请|能不能|可以|能)*(?:学(?:习)?|复习|练习)(?:一下子?|那个|这个)*(?:音标的?)?原因(?:音标)?(?:吧|呢|啊|吗)?$/.test(t))return {type:'confirm-vowels'};
    // Preserve direct questions for a teacher rather than changing lesson on keyword alone.
    if(/(?:今天|这次|本次)?(?:先)?(?:学到这里|到这里为止|结束学习|结束教学|停止学习|停止教学|结束测试)|^(?:停止|结束|停)$/.test(t))return {type:'end'};
    if(/^(?:请|老师)?(?:先)?(?:暂停|等一下|等会儿|停一下)(?:吧|子)?$/.test(t))return {type:'pause'};
    if(/^(?:嗯|啊|请|老师|我们|我想|那|就)*(?:继续|恢复学习|接着学|继续上次的?(?:学习|课程)|接着上次的?课程|继续刚才的?课程)(?:吧|啊|呢|吗)?$/.test(t))return {type:'resume'};
    if(options.mode==='passive')return {type:'deferred',reason:'听课模式仅执行暂停、继续及结束；其他教学操作请停车后处理。'};
    if(/(?:为什么|怎么区别|有什么区别|是什么意思|怎么发音|是什么|是不是|对不对|是否|如何|什么叫|怎么用|怎么读)/.test(t))return {type:'question',text:String(text)};
    if(/下一课|下一个知识点/.test(t))return {type:'next'};
    if(/开始(?:学|练)|开始本课/.test(t)&&!/(元音|辅音|语法|音标)/.test(t))return {type:'first'};
    if(/(?:查看|看看|告诉我|查询).*(?:学习进度|学到哪里)|^学习进度$/.test(t))return {type:'progress'};
    if(/(?:朗读|读一下|读一遍|示范)(?:例词|例句|单词|发音)?$/.test(t))return {type:'repeat',count:1};
    if(/回到(?:刚才|之前|上一个|上一课)|返回(?:刚才|上一课)|回去继续/.test(t))return {type:'back'};
    if(/(?:复习|看看|练习|重做).*(?:错题|读错|答错|薄弱|经常错)|^(?:错题|错题库)$/.test(t))return {type:'review-errors'};
    const repeat=t.match(/(?:再|重复|重新)(?:读|念|说|播放)(?:一下|一遍)?([一二两三四五六七八九十\d]+)?(?:遍|次)?/);
    if(repeat){const cn={'一':1,'二':2,'两':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10};return {type:'repeat',count:Math.max(1,Math.min(10,cn[repeat[1]]||Number(repeat[1])||1))};}
    if(/慢一点|慢一些|放慢|慢点/.test(t))return {type:'speed',direction:'slower'};
    if(/快一点|快一些|加快|快点/.test(t))return {type:'speed',direction:'faster'};
    if(/不要|不想|不学|不复习/.test(t))return {type:'question',text:String(text)};
    const wantsNavigation=/(?:学|复习|切换|进入|讲讲|讲一下|讲一讲|练习|回顾|看看|打开|来练|教我|总论|目录)/.test(t);
    let matches=targets.filter(x=>x.aliases.test(t));
    // A specific topic wins over its own parent, but distinct requested topics need confirmation.
    matches=matches.filter(x=>!(x.overview&&matches.some(y=>y!==x&&y.module===x.module&&(!y.overview || x.id==='sound'))));
    // "元音音标" does not trigger the sound overview after parent removal.
    if(matches.length&&(wantsNavigation||matches.some(x=>normalize(x.name)===t))){
      if(matches.length>1)return {type:'clarify',choices:matches.map(x=>({id:x.id,name:x.name}))};
      const x=matches[0];return {type:x.planned?'unavailable':'navigate',target:x.id,module:x.module,name:x.name,mode:/复习|回顾|再学|重新学/.test(t)?'review':'learn',overview:!!x.overview};
    }
    return {type:'question',text:String(text)};
  }
  const api=Object.freeze({route});if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TeacherNavigation=api;
})(typeof window==='undefined'?globalThis:window);
