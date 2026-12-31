// Shared module composer: browser and Node callers use the same public contract.
(function(root){
const types=['cover','lead','card','poem','columns','note','figure','ending','table','formula'];
function module(type,content){if(!types.includes(type))throw Error('Unknown module: '+type);if(typeof content!=='string'||content.includes('\n:::'))throw Error('Invalid module content');return type==='formula'?'$$\n'+content+'\n$$':':::'+type+'\n'+content+'\n:::'}
function buildDraft({title,blocks,template,images={},brand=''}){if(typeof title!=='string'||!Array.isArray(blocks)||blocks.length>300)throw Error('Invalid article');let native=0;const body=blocks.map(b=>{if(b.type==='text'){if(typeof b.content!=='string')throw Error('Invalid text');return b.content}if(b.type==='native'){const label=String(b.label||'微信原生组件').replace(/[\n\r\[\]｜]/g,' ').slice(0,80);return module('note','[微信原生组件待补插 #'+(++native)+'｜'+label+']\n请在公众号后台对应位置插入；此处不是可用的平台组件。')}return module(b.type,b.content)}).join('\n\n');return {title,body,template,images,brand,imageMeta:{}}}
function nativeTasks(body){return [...body.matchAll(/\[微信原生组件待补插 #(\d+)｜([^\]]+)\]/g)].map(m=>({number:Number(m[1]),label:m[2],action:'在微信后台插入真实组件，删除占位提示，并用手机预览确认'}))}
const api={version:1,types,module,buildDraft,nativeTasks};if(typeof module!=='undefined'&&module.exports){} // export below uses the CommonJS binding
root.CiweiModules=api;
})(typeof globalThis!=='undefined'?globalThis:window);
if(typeof exports!=='undefined')Object.assign(exports,globalThis.CiweiModules);
