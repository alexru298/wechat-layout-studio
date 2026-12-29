// Authentication and bounded input; public deployments must bind RATE_LIMITER.
export default {
 async fetch(request,env){
  const allowed=env.ALLOWED_ORIGIN,origin=request.headers.get('Origin');
  const headers={'Content-Type':'application/json','Vary':'Origin'};
  const reply=(status,message)=>new Response(JSON.stringify({error:{message}}),{status,headers});
  if(!allowed||allowed==='*'||!env.CLIENT_ACCESS_TOKEN||!env.AI_MODEL||!env.AI_API_KEY||!env.AI_BASE_URL)return reply(503,'Proxy configuration incomplete');
  if(origin&&origin!==allowed)return reply(403,'Origin denied');
  headers['Access-Control-Allow-Origin']=allowed;
  headers['Access-Control-Allow-Headers']='Content-Type, Authorization';headers['Access-Control-Allow-Methods']='POST, OPTIONS';
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(new URL(request.url).pathname!=='/v1/chat/completions'||request.method!=='POST')return reply(404,'Use POST /v1/chat/completions');
  const hash=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
  const a=await hash(request.headers.get('Authorization')||''),b=await hash('Bearer '+env.CLIENT_ACCESS_TOKEN);let difference=0;for(let i=0;i<a.length;i++)difference|=a[i]^b[i];if(difference)return reply(401,'Authentication required');
  if(!env.RATE_LIMITER&&env.ALLOW_PERSONAL_USE!=='true')return reply(503,'Configure RATE_LIMITER or explicitly enable personal use');
  if(env.RATE_LIMITER){const limit=await env.RATE_LIMITER.limit({key:'ciwei-personal-account'});if(!limit.success)return reply(429,'Rate limit exceeded')}
  if(!request.body)return reply(400,'Body required');
  const reader=request.body.getReader();let bytes=0,chunks=[];
  try{while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>120000){await reader.cancel();return reply(413,'Request too large')}chunks.push(value)}}catch{return reply(400,'Cannot read request')}
  const all=new Uint8Array(bytes);let offset=0;for(const chunk of chunks){all.set(chunk,offset);offset+=chunk.byteLength}
  let body;try{body=JSON.parse(new TextDecoder().decode(all))}catch{return reply(400,'Invalid JSON')}
  if(!body||!Array.isArray(body.messages)||!body.messages.length||body.messages.length>30||body.messages.some(m=>!m||!['system','user','assistant'].includes(m.role)||typeof m.content!=='string'))return reply(400,'Invalid messages');
  if(body.model&&body.model!==env.AI_MODEL)return reply(400,'Model not allowed');
  const cap=Math.max(1,Math.min(4096,Number(env.MAX_OUTPUT_TOKENS)||1024));if(body.max_tokens!==undefined&&(!Number.isInteger(body.max_tokens)||body.max_tokens<1))return reply(400,'Invalid max_tokens');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
  try{const upstream=await fetch(env.AI_BASE_URL,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+env.AI_API_KEY},body:JSON.stringify({model:env.AI_MODEL,messages:body.messages,max_tokens:Math.min(body.max_tokens||cap,cap),stream:false}),signal:controller.signal});const text=await upstream.text();return new Response(text,{status:upstream.status,headers})}catch{return reply(502,'Upstream unavailable or timed out')}finally{clearTimeout(timer)}
 }
};
