# Cloudflare Worker AI 代理

部署 `ciwei-ai-proxy.js` 和同目录的 `authenticated-proxy.js`，或在 Dashboard 直接粘贴 authenticated-proxy.js 内容。

必填变量：AI_BASE_URL（完整聊天接口地址）、AI_MODEL（固定允许模型）、ALLOWED_ORIGIN（实际前端源，禁止 *）。
必填 Secret：AI_API_KEY（上游密钥）、CLIENT_ACCESS_TOKEN（独立随机访问密钥，建议至少32个随机字节）。
前端填写 Worker 的 /v1/chat/completions 地址、相同 AI_MODEL，并将 CLIENT_ACCESS_TOKEN 填入会话 API Key 输入框。不要把上游密钥写入前端。

公共部署必须配置 Cloudflare RATE_LIMITER 绑定及账户预算告警。仅个人使用可显式设置 ALLOW_PERSONAL_USE=true；这不提供分布式限流或硬性账单预算。访问密钥不要公开给访客。

代理拒绝错误来源和未认证调用，按实际 UTF-8 字节限制120KB请求；固定模型、禁止流式和任意上游参数，MAX_OUTPUT_TOKENS默认1024、最高4096；30秒超时覆盖上游响应读取。

运行 node worker/test-proxy.cjs，测试仅使用模拟上游，不消耗模型费用。
