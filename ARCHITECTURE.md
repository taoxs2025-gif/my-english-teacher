# 技术架构
更新：2026-12-21。以下区分现有实现与目标设计。

## 现有实现（V0.3）
- 静态 PWA：GitHub Pages，main 根目录；index.html、app.js、curriculum.js、state.js、sw.js、manifest.webmanifest。原入口 https://taoxs2025-gif.github.io/my-english-teacher/ 。
- 课程稳定 ID 与状态分离。学习状态键 `english-teacher-learning-v1`，备份 JSON version 1。当前状态含 progress、errors、notes、last、history。
- speech.html 独立语音实验；lock-test.html、voice-test.html、voice-test3.html、voice-test4.html、handsfree-test.html 独立试验。

## 目标架构（未完成）
```text
触屏 UI ───────────┐
语音输入 → ASR → 意图解析 ─┤→ 统一动作层 → 课程导航 / 学习档案 / 练习 / 播放
                       └→ 自由问答 → AI 教师适配器 → 答复与教学建议
                                               ↓
                                         TTS 适配器
录音 → 发音评估适配器 → 可验证的反馈 → 学习档案
```
- `teacher-navigation.js` 和 `teacher-actions.js` 是待接入的规则解析及统一动作层。已有有限规则和模拟适配器测试，不代表全应用已经改造。
- 教材：稳定知识点 ID、模块总论与完整目录，课程内容及掌握记录分别管理。先建立 A0 主干，再增量扩展。
- AI 适配器：统一请求/响应与能力、网络、成本状态；本地/免费/付费分别注册，比较模式须明确双重消耗；传递最小必要教学上下文，不默认上传完整历史。模型切换不修改课程或学习记录。
- 音频：先复用已验证的前台轮流语音；单独管理识别、朗读、录音的状态，避免互锁。英文固定音频优先可缓存的高质量示范；发音评估独立验证。屏幕常亮请求与黑色遮罩是保底，不是真锁屏。
- 安全：静态网页不能保守服务器密钥；若接入付费 API，使用受鉴权后端、限额、日志脱敏。未选定服务与费用，未接入付费服务。
- 发布：先测试分支/预览；生产缓存版本更新，保持入口、数据键、ID；保留旧提交可回滚。无需重装图标为目标，仍需设备回归验证。

## V0.4 RC1 代码连接
index.html → curriculum.js + ipa-data.js + state.js → teacher-navigation.js + teacher-actions.js → app.js → voice-controller.js。模块/课程均通过统一操作层进入；IPA新增 stable ID `ipa-*`，旧ID保持不变。语音控制沿用已通过独立试验的前台浏览器识别、系统朗读与 wake lock/遮罩；正式集成需重新验收。智能教师适配器未实现，仅显示未连接状态。

RC2：ai-teacher.js 为可替换客户端，通过 HTTPS 访问独立 teacher-worker.mjs（Cloudflare Workers AI）；服务端绑定 AI，Secret ACCESS_CODE，限定两种模型。当前仅开放问题交给AI，规则导航仍走统一操作层；AI回答无权直接修改档案。未部署时默认本地教材模式。配置只存在内存，不将密钥写入仓库或存储。

## RC4 候选架构（2026-12-30（洛杉矶时间））
- `ai-teacher.js` 中新增独立、版本化配置键 `english-teacher-ai-settings-v1`，仅保存经校验的 HTTPS workers.dev origin 与模型枚举；访问码不保存，学习状态键及格式完全不变。`app.js` 恢复表单，但不会自动配置 AI 客户端；断开连接保留偏好，“清除记住的配置并断开”明确移除该偏好。
- `voice-controller.js` 按识别实例与会话 generation 隔离迟到回调；同一识别结果序号只保留一次。最终结果已到但结束事件缺失时，宽限 1.5 秒后中止采集并唯一提交。短暂网络/no-speech/aborted 有界恢复；启动超时只重试一次，前台权限错误明确停止。后台权限受限等待返回可见页面后尝试恢复，不代表真锁屏可用。
- 朗读启动/完成分别设置看门狗；首次朗读失败保留文字并恢复聆听，连续失败明确结束；不自动重发云端请求。显式停止取消 AI、释放常亮、隔离迟到回答。
- RC4 更新离线缓存版本标识，但未将缓存升级行为纳入真实 iPhone 实测。后端 Worker、API 提供商、音频引擎、学习数据均未修改。
