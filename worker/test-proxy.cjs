const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync(__dirname+'/authenticated-proxy.js')).toString('base64'));
let calls=0,forwarded;global.fetch=async(url,opts)=>{calls++;forwarded=JSON.parse(opts.body);return new Response('{"choices":[]}',{status:200})};
const env={ALLOWED_ORIGIN:'https://allowed.example',CLIENT_ACCESS_TOKEN:'test-only',AI_MODEL:'test-model',AI_API_KEY:'dummy',AI_BASE_URL:'https://upstream.invalid',ALLOW_PERSONAL_USE:'true'};
async function call({origin,auth,body}={}){const headers={'Content-Type':'application/json'};if(origin)headers.Origin=origin;if(auth)headers.Authorization='Bearer '+auth;return worker.fetch(new Request('https://worker.example/v1/chat/completions',{method:'POST',headers,body:body||JSON.stringify({messages:[{role:'user',content:'test'}]})}),env)}
assert.equal((await call()).status,401);assert.equal((await call({origin:'https://evil.example',auth:'test-only'})).status,403);assert.equal(calls,0);
assert.equal((await call({auth:'test-only',body:'{'})).status,400);
assert.equal((await call({auth:'test-only',body:JSON.stringify({model:'expensive',messages:[{role:'user',content:'test'}]})})).status,400);
assert.equal((await call({auth:'test-only',body:JSON.stringify({messages:[{role:'user',content:'汉'.repeat(50000)}]})})).status,413);
assert.equal((await call({auth:'test-only',body:JSON.stringify({messages:[{role:'user',content:'test'}],max_tokens:99999,stream:true})})).status,200);assert.equal(forwarded.max_tokens,1024);assert.equal(forwarded.stream,false);assert.equal(calls,1);
delete env.ALLOW_PERSONAL_USE;assert.equal((await call({auth:'test-only'})).status,503);
console.log('Proxy regression passed: auth, origin, bytes, model, token cap, fail closed');
})().catch(e=>{console.error(e);process.exitCode=1});
