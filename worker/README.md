# Cloudflare Worker AI 代理

这个 Worker 用于让 GitHub Pages 安全调用 OpenAI 兼容的大模型接口。API Key 只保存于 Cloudflare Worker，不写入前端或 GitHub。

## 部署

1. 在 Cloudflare Dashboard 创建 Worker，复制 `ciwei-ai-proxy.js` 内容并部署。
2. 设置变量：
   - `AI_BASE_URL`：例如 `https://api.deepseek.com/v1/chat/completions`
   - `AI_MODEL`：可选默认模型，例如 `deepseek-chat`
   - `ALLOWED_ORIGIN`：`https://alexru298.github.io`
3. 设置 Secret：
   - `AI_API_KEY`：你的上游模型 API Key
4. 在辞纬的“云端 AI 设置与辅助”中填写 Worker 地址：
   `https://你的-worker.workers.dev/v1/chat/completions`

## 安全说明

- 不要把 `AI_API_KEY` 写进 `app.js`、HTML、README 或 GitHub Actions 日志。
- 生产环境将 `ALLOWED_ORIGIN` 限定为实际 GitHub Pages 域名，不要使用 `*`。
- Worker 只是代理，不会把文章保存到 KV、D1 或日志；上游模型服务仍会按其隐私政策处理请求。
- Worker 会拒绝超过约 120 KB 的请求，并在 30 秒后中止上游请求，适合个人轻量使用。
- 前端 API Key 输入仅用于当前浏览器会话，并不会写入草稿或 localStorage；生产使用优先走 Worker。
