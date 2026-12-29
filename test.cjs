const assert=require('node:assert/strict'),fs=require('node:fs'),{PRESETS,validTemplate}=require('./templates.js');assert.equal(PRESETS.length,8);assert.ok(PRESETS.every(validTemplate));assert.equal(validTemplate({...PRESETS[0],accent:'url(javascript:bad)'}),false);assert.equal(validTemplate({...PRESETS[0],size:200}),false);
const index=fs.readFileSync('index.html','utf8'),app=fs.readFileSync('app.js','utf8'),studio=fs.readFileSync('studio.js','utf8'),design=fs.readFileSync('design-tools.js','utf8');
for(const feature of ['文章库','撤销','重做','导出长图','发布检查'])assert.ok(index.includes(feature),`missing UI feature: ${feature}`);
for(const feature of ['LIB=','function undo','function redo','longImage'])assert.ok(app.includes(feature),`missing app feature: ${feature}`);
for(const feature of ['articleTemplates','moduleNavigator','draggable=true','公式转 PNG'])assert.ok(studio.includes(feature),`missing studio feature: ${feature}`);
assert.ok(design.includes('sanitize'),'SVG sanitizer regression guard missing');
console.log('Template and feature regression tests passed');
