from playwright.sync_api import sync_playwright
from pathlib import Path
import re
import threading,os,json
os.chdir(Path(__file__).resolve().parent)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+Path(m[1]).read_text()+'</script>',Path('index.html').read_text())
seed={"version":1,"progress":{"letters":{"status":"待复习","tries":1,"correct":0}},"errors":{"letters":{"count":1,"streak":0,"due":0}},"notes":[{"text":"旧档案","at":1}],"last":"letters","history":[{"id":"letters","ok":False,"at":1}]}
def content(seed):
 return '<script>const mockStore={"english-teacher-learning-v1":JSON.stringify('+json.dumps(seed,ensure_ascii=False)+')};Object.defineProperty(window,"localStorage",{value:{getItem:k=>mockStore[k]||null,setItem:(k,v)=>mockStore[k]=v}});</script>'+html
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(content(seed));page.wait_for_function('window.TeacherApp && window.TeacherVoice');assert '1 / 54' in page.locator('#summary').inner_text();print('PASS old learning data and 54 lessons')
 page.locator('#resume').click();assert '字母' in page.locator('#lessonTitle').inner_text();print('PASS resume old lesson')
 def voice(t):return page.evaluate('(t)=>TeacherApp.voiceCommand(t)',t)
 assert voice('我们再复习一下子那个音标，元音音标')['ok'];assert page.locator('.ipa-grid button').count()==17;print('PASS voice route 17 vowel tiles')
 assert voice('开始本课')['ok'];assert page.locator('#lessonTitle').inner_text()=='/i/ · see';assert voice('再读三遍')['parts'][0]['text']=='see';assert len(voice('再读三遍')['parts'])==9;print('PASS start lesson and 3 repeats')
 assert voice('下一课')['ok'];assert page.locator('#lessonTitle').inner_text()=='/ɪ/ · sit';assert voice('回到刚才')['ok'];assert page.locator('#lessonTitle').inner_text()=='/i/ · see';print('PASS next and back')
 page.locator('#options button').first.click();assert '答错了' in page.locator('#feedback').inner_text();s=page.evaluate("JSON.parse(localStorage.getItem('english-teacher-learning-v1'))");assert s['errors']['letters']['count']==1 and s['errors']['ipa-i']['count']==1 and s['notes'][0]['text']=='旧档案';print('PASS error record and old data retained')
 assert voice('学习辅音')['ok'];assert page.locator('.ipa-grid button').count()==24;print('PASS consonant overview')
 assert voice('打开音标总论')['ok'];assert page.locator('.ipa-grid button').count()==41;print('PASS full IPA overview')
 r=voice('元音是什么意思');assert not r['ok'] and r['needsTeacher'];print('PASS open question honestly unavailable')
 page2=b.new_page();page2.set_content(content(page.evaluate("JSON.parse(localStorage.getItem('english-teacher-learning-v1'))")));assert '2 / 54' in page2.locator('#summary').inner_text();print('PASS serialized state reopening (simulated storage)')
 assert voice('因学习原因')['text'].startswith('你是想');assert voice('是的')['ok'];assert page.locator('.ipa-grid button').count()==17;print('PASS homophone confirmation in browser');assert not errors,errors;print('PASS no browser JS exceptions');b.close()
