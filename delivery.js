(()=>{
const wait=(promise,ms,message)=>{let timer;return Promise.race([promise,new Promise((_,reject)=>timer=setTimeout(()=>reject(Error(message)),ms))]).finally(()=>clearTimeout(timer))};
let busy=false;
async function delivery(){if(busy)throw Error('已有预览任务进行中');busy=true;const box=document.createElement('div');try{
 const source=await CiweiReliability.prepare(),tasks=CiweiModules.nativeTasks(draft.body);
 box.style.cssText='position:absolute;left:-10000px;top:0;width:375px;background:#fff';box.innerHTML=source;document.body.append(box);
 await wait(Promise.all([...box.querySelectorAll('img')].map(im=>im.decode())),15000,'图片加载超时，请检查图片');await wait(document.fonts.ready,5000,'字体加载超时');
 if(box.scrollHeight>14000)throw Error('整页预览超过 14000px，请分篇处理或使用分页方案');
 const canvas=await html2canvas(box,{scale:2,backgroundColor:'#ffffff',logging:false});const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('预览 PNG 生成失败');
 return {html:'<!doctype html><meta charset="utf-8">'+source,png:blob,manifest:{title:draft.title,width:canvas.width,height:canvas.height,nativeTasks:tasks,warnings:['图片与样式仍需在微信后台核对','原生组件占位不是实际组件，必须回后台补插']}};
 }finally{box.remove();busy=false}}
function saveBlob(name,blob){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
const button=document.createElement('button');button.id='deliveryExport';button.textContent='导出整页交付';document.querySelector('nav').append(button);button.onclick=async()=>{say('正在生成整页 PNG、HTML 与补插清单…');button.disabled=true;try{const d=await delivery();saveBlob('辞纬-整页预览.png',d.png);download('辞纬-交付.html',d.html,'text/html');download('辞纬-发布清单.json',JSON.stringify(d.manifest,null,2),'application/json');say('交付已生成：整页 PNG、HTML、发布清单。请允许浏览器多文件下载；原生组件仍需后台补插。')}catch(e){say('交付失败：'+e.message)}finally{button.disabled=false}};
const native=document.createElement('button');native.textContent='微信组件占位';document.querySelector('.module-bar>div').append(native);native.onclick=()=>{const label=prompt('组件名称，例如红包封面、投票、视频');if(!label)return;remember();draft.body+='\n\n'+CiweiModules.buildDraft({title:'',blocks:[{type:'native',label}],template:draft.template}).body.replace('#1｜','#'+(CiweiModules.nativeTasks(draft.body).length+1)+'｜');sync();say('已插入补插提示，不会模拟真实微信组件')};
const originalCheck=$('checkArticle').onclick;$('checkArticle').onclick=()=>{originalCheck();const tasks=CiweiModules.nativeTasks(draft.body);if(tasks.length)$('checklist').textContent+='；必须回微信后台补插：'+tasks.map(t=>t.label).join('、')};
window.CiweiAPI={...CiweiModules,validate:CiweiReliability.validate,render(value){const previous=draft;try{draft=CiweiReliability.validate(value);return html()}finally{draft=previous}},apply(value){const next=CiweiReliability.validate(value);remember();draft=next;sync()},exportDelivery:delivery};
})();
