# 程序化模块与交付

Node 调用 `require('./module-api.js')`，浏览器调用 `window.CiweiAPI`。不开放跨域消息、服务端接口或自动发布权限。

```js
const { buildDraft } = require('./module-api.js');
const { PRESETS } = require('./templates.js');
const article = buildDraft({
  title: '本期阅读笔记', template: PRESETS[2],
  blocks: [
    { type: 'lead', content: '这期分享阅读与生活。' },
    { type: 'text', content: '## 阅读发现\n\n正文内容。' },
    { type: 'card', content: '值得记住的观点' },
    { type: 'native', label: '红包封面' }
  ]
});
// 将 JSON 保存后用“恢复草稿”导入工具；无需每期手写 HTML。
console.log(JSON.stringify(article));
```

已打开工具页面时，可用 `CiweiAPI.apply(article)`；`CiweiAPI.render(article)` 返回当前渲染器生成的内联 HTML；`await CiweiAPI.exportDelivery()` 返回 `{ html, png: Blob, manifest }`，由调用方保存。Node 只负责构建草稿，HTML 与图片渲染需要浏览器环境。

点击“导出整页交付”下载整页 PNG、HTML 和发布清单 JSON。整页 PNG 宽750px，内容高度上限14000 CSS像素；超过时明确失败，不截断。浏览器可能要求允许多个文件下载。

原生组件只生成明确占位和补插清单，不伪造平台 HTML。在微信后台插入真实红包封面、投票等组件，删除占位说明，手机预览核对后发布。普通复制、PNG 和 HTML 不能保证原生组件功能保留。
