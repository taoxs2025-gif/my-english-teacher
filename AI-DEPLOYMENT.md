# V0.4 RC2 云端教师接入（尚未部署）
本次只增加两个云端候选模型，Gemma 4 26B 和 Qwen 3.8 27B；本地固定教材仍默认。真实推理、教学质量、iPhone 语音均未验收。后端可替换；本地生成模型及收费提供商待接入，不等同于已实现。

1. 登录 https://dash.cloudflare.com/ ，使用 Workers Free，不开通 Paid，不购买 AI Gateway 积分。核对当前 Workers AI 免费额度及模型可用性；免费额度不足时停止，不自动升级。
2. 创建一个 Worker，部署 teacher-worker.mjs 的内容。添加 Workers AI binding，变量名 AI。添加 Secret（不是普通明文变量）ACCESS_CODE，使用密码管理器生成至少32位随机码。绝不把码、API key 或用户学习档案放入 GitHub。关闭不必要的日志采集；开启平台速率限制（如可用）。后端 CORS 固定项目域名，仍需访问码鉴权。免费计划限额是费用保护，不是每人请求限额。
3. 部署成功后将 workers.dev HTTPS 地址填入应用的模型设置，选模型并输入该私人访问码（只保存在页面内存）。先文字测试，再语音测试。任何未连接、限额、超时均回退固定教材模式，由用户决定是否重试，不自动换收费模型。
4. 模型只能回答文字，不执行任意代码或修改档案。每次只传当前问题、当前教材上下文和最近两轮 AI 对话，不传完整学习档案或录音。语音识别仍由浏览器提供，可能向 Apple 等服务商发送音频。回答可能有误，不能代替真实音素评估。
5. 后续付费模型必须另行配置服务器密钥、明确费用和额度限制；此版本不支持付费连接。

官方文档：https://developers.cloudflare.com/workers-ai/platform/pricing/ ; https://developers.cloudflare.com/workers-ai/configuration/bindings/ ; https://developers.cloudflare.com/workers/configuration/secrets/ 。2026-12-21 查阅。Gemma/Qwen模型以平台实时可用性为准。

## RC4 候选补充
RC3 真机曾验证 Qwen 文字及部分语音问答，仍有偶发失败。RC4 不要求重新部署 Worker，不修改模型或费用策略。客户端仅记住服务地址和模型，保持访问码仅内存和手动连接；设置成功不等于云端可用。没有自动重发或付费服务。
