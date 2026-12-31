"""Browser regression of the actual index.html with local test assets and synthetic speech.

All HTTP is intercepted in the test context. No real Worker, mic, speaker, or API
request. Real Chromium DOM and same-origin localStorage; service worker disabled.
Set CHROMIUM_PATH to an installed Chromium binary if Playwright's is unavailable.
"""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json,mimetypes

ROOT=Path(__file__).resolve().parent
ORIGIN='https://english-teacher.test/'
seed={"version":1,"progress":{"letters":{"status":"待复习","tries":1,"correct":0}},"errors":{"letters":{"count":1,"streak":0,"due":0}},"notes":[{"text":"旧档案","at":1}],"last":"letters","history":[{"id":"letters","ok":False,"at":1}]}
LEARNING_KEY='english-teacher-learning-v1'
PREF_KEY='english-teacher-ai-settings-v1'
CODE='browser-test-only-not-a-real-secret'
MOCK_SPEECH="""
(() => {
  const mock={recognitions:[],utterances:[]};
  class R {
    start(){mock.recognitions.push(this);setTimeout(()=>this.onstart?.(),10);}
    abort(){this.onend?.();}
    send(text,finish=true){
      this.onresult?.({resultIndex:0,results:[Object.assign([{transcript:text}],{isFinal:true})]});
      if(finish)this.onend?.();
    }
  }
  class U{constructor(text){this.text=text;}}
  const synth={paused:false,resume(){},cancel(){},speak(u){
    mock.utterances.push(u.text);setTimeout(()=>{u.onstart?.();u.onend?.();},20);
  }};
  Object.defineProperty(window,'SpeechRecognition',{value:R,configurable:true});
  Object.defineProperty(window,'SpeechSynthesisUtterance',{value:U,configurable:true});
  Object.defineProperty(window,'speechSynthesis',{value:synth,configurable:true});
  window.testSpeech=mock;
})();
"""
with sync_playwright() as p:
    path=os.environ.get('CHROMIUM_PATH') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None)
    launch={"args":["--no-sandbox","--disable-dev-shm-usage"]}
    if path: launch["executable_path"]=path
    b=p.chromium.launch(**launch)
    context=b.new_context(viewport={'width':390,'height':844},service_workers='block')
    unexpected=[]
    def route(r):
        url=r.request.url
        if not url.startswith(ORIGIN):
            unexpected.append(url)
            r.abort()
            return
        relative=url[len(ORIGIN):].split('?',1)[0] or 'index.html'
        target=(ROOT/relative).resolve()
        if target.parent!=ROOT or not target.is_file():
            r.fulfill(status=404,body='not found')
            return
        r.fulfill(status=200,body=target.read_bytes(),content_type=mimetypes.guess_type(target.name)[0] or 'application/octet-stream')
    context.route('**/*',route)
    context.add_init_script(script='if(location.origin==="https://english-teacher.test"&&!localStorage.getItem('+json.dumps(LEARNING_KEY)+'))localStorage.setItem('+json.dumps(LEARNING_KEY)+','+json.dumps(json.dumps(seed,ensure_ascii=False))+');'+MOCK_SPEECH)
    page=context.new_page();errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    def ready():
        page.wait_for_function('window.TeacherApp && window.TeacherVoice')
    def voice(t):return page.evaluate('(t)=>TeacherApp.voiceCommand(t)',t)
    def stored(key):return page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)
    page.goto(ORIGIN);ready()
    assert '1 / 54' in page.locator('#summary').inner_text()
    assert 'V0.4 RC4' in page.locator('main > small').first.inner_text()
    print('PASS old learning data and 54 lessons on actual index')
    page.locator('#resume').click()
    assert '字母' in page.locator('#lessonTitle').inner_text()
    print('PASS resume old lesson')
    assert voice('我们再复习一下子那个音标，元音音标')['ok']
    assert page.locator('.ipa-grid button').count()==17
    print('PASS voice route 17 vowel tiles')
    assert voice('开始本课')['ok']
    assert page.locator('#lessonTitle').inner_text()=='/i/ · see'
    assert voice('再读三遍')['parts'][0]['text']=='see'
    assert len(voice('再读三遍')['parts'])==9
    print('PASS start lesson and 3 repeats')
    assert voice('下一课')['ok']
    assert page.locator('#lessonTitle').inner_text()=='/ɪ/ · sit'
    assert voice('回到刚才')['ok']
    assert page.locator('#lessonTitle').inner_text()=='/i/ · see'
    print('PASS next and back')
    page.locator('#options button').first.click()
    assert '答错了' in page.locator('#feedback').inner_text()
    s=stored(LEARNING_KEY)
    assert s['errors']['letters']['count']==1 and s['errors']['ipa-i']['count']==1 and s['notes'][0]['text']=='旧档案'
    print('PASS error record and old data retained')
    assert voice('学习辅音')['ok']
    assert page.locator('.ipa-grid button').count()==24
    print('PASS consonant overview')
    assert voice('打开音标总论')['ok']
    assert page.locator('.ipa-grid button').count()==41
    print('PASS full IPA overview')
    r=voice('元音是什么意思')
    assert not r['ok'] and r['needsTeacher']
    print('PASS open question honestly unavailable')
    page.reload();ready()
    assert '2 / 54' in page.locator('#summary').inner_text()
    assert stored(LEARNING_KEY)==s
    print('PASS reopening preserves actual browser localStorage')
    assert voice('因学习原因')['text'].startswith('你是想')
    assert voice('是的')['ok']
    assert page.locator('.ipa-grid button').count()==17
    print('PASS homophone confirmation in browser')

    # Connect syntax only. Never make a real request, and never save the code.
    saved_learning=stored(LEARNING_KEY)
    page.locator('#aiUrl').fill('https://example.workers.dev/')
    page.locator('#aiModel').select_option('qwen')
    page.locator('#aiCode').fill(CODE)
    page.locator('#aiConnect').click()
    assert '尚未验证连接' in page.locator('#aiState').inner_text()
    assert page.locator('#aiCode').input_value()==''
    assert stored(PREF_KEY)=={'version':1,'url':'https://example.workers.dev','model':'qwen'}
    assert not page.evaluate('(c)=>JSON.stringify(localStorage).includes(c)',CODE)
    page.locator('#aiDisconnect').click()
    assert '本地教材模式' in page.locator('#aiState').inner_text() and stored(PREF_KEY)['model']=='qwen'
    print('PASS save address and model only; disconnect remains offline')
    page.reload();ready()
    assert page.locator('#aiUrl').input_value()=='https://example.workers.dev'
    assert page.locator('#aiModel').input_value()=='qwen'
    assert page.locator('#aiCode').input_value()==''
    r=voice('元音是什么意思')
    assert r['needsTeacher'] and '连接智能教师' in r['text']
    assert not unexpected,unexpected
    print('PASS restore preference on reload without auto-connecting')
    page.locator('#aiUrl').fill('https://example.org')
    page.locator('#aiCode').fill(CODE)
    page.locator('#aiConnect').click()
    assert 'workers.dev' in page.locator('#aiState').inner_text()
    assert stored(PREF_KEY)['url']=='https://example.workers.dev'
    assert not unexpected,unexpected
    print('PASS invalid address does not overwrite valid preference')
    page.locator('#aiForget').click()
    assert stored(PREF_KEY) is None
    assert page.locator('#aiUrl').input_value()=='' and page.locator('#aiCode').input_value()==''
    assert stored(LEARNING_KEY)==saved_learning
    print('PASS forget setting does not change learning archive')

    # Actual continuous-voice button and shared curriculum, with browser speech event doubles.
    page.locator('#start').click()
    page.wait_for_function("document.querySelector('#status').dataset.state==='listen'")
    page.evaluate("testSpeech.recognitions.at(-1).send('学习元音')")
    page.wait_for_function("document.querySelector('#counts').textContent.includes('回答完成 1 次') && document.querySelector('#status').dataset.state==='listen'")
    assert page.locator('.ipa-grid button').count()==17
    assert page.locator('#start').is_disabled()
    # Simulate the browser returning a final result but no end event.
    page.evaluate("testSpeech.recognitions.at(-1).send('开始本课',false)")
    page.wait_for_function("document.querySelector('#counts').textContent.includes('回答完成 2 次') && document.querySelector('#status').dataset.state==='listen'")
    assert page.locator('#lessonTitle').inner_text()=='/i/ · see'
    page.evaluate("testSpeech.recognitions.at(-1).send('结束教学')")
    page.wait_for_function("!TeacherVoice.active()")
    assert '已结束教学' in page.locator('#status').inner_text()
    print('PASS continuous start, two spoken commands, missing end event, and hands-free stop')
    assert not unexpected,unexpected
    assert not errors,errors
    print('PASS no unexpected external requests or browser JS exceptions')
    b.close()
