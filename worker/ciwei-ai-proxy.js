/**
 * 辞纬 AI 代理 · Cloudflare Worker
 *
 * Required Worker secrets/vars:
 *   AI_API_KEY       Secret: upstream provider key
 *   AI_BASE_URL      Var: https://api.deepseek.com/v1/chat/completions
 *   ALLOWED_ORIGIN   Var: https://alexru298.github.io
 *
 * The browser calls this Worker with an OpenAI-compatible request. The key
 * never reaches the browser and is never committed to GitHub.
 */
export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = env.ALLOWED_ORIGIN || '*';
    const cors = {
      'Access-Control-Allow-Origin': allowed === '*' ? '*' : origin === allowed ? origin : allowed,
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Vary': 'Origin'
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(request.url);
    if (url.pathname !== '/v1/chat/completions' || request.method !== 'POST') {
      return json({ error: { message: 'Use POST /v1/chat/completions' } }, 404, cors);
    }
    if (!env.AI_API_KEY || !env.AI_BASE_URL) {
      return json({ error: { message: 'Worker is missing AI_API_KEY or AI_BASE_URL' } }, 500, cors);
    }
    const length = Number(request.headers.get('Content-Length') || 0);
    if (length > 120000) return json({ error: { message: 'Request is too large; shorten the article' } }, 413, cors);
    try {
      const body = await request.json();
      if (!body || !Array.isArray(body.messages)) return json({ error: { message: 'messages is required' } }, 400, cors);
      if (JSON.stringify(body).length > 120000) return json({ error: { message: 'Request is too large; shorten the article' } }, 413, cors);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 30000);
      const upstream = await fetch(env.AI_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${env.AI_API_KEY}` },
        body: JSON.stringify({ ...body, model: body.model || env.AI_MODEL || 'gpt-4o-mini' }),
        signal: controller.signal
      });
      clearTimeout(timer);
      const text = await upstream.text();
      return new Response(text, { status: upstream.status, headers: { ...cors, 'Content-Type': upstream.headers.get('Content-Type') || 'application/json' } });
    } catch (error) {
      return json({ error: { message: error?.message || 'Proxy request failed' } }, 500, cors);
    }
  }
};

function json(value, status, headers) {
  return new Response(JSON.stringify(value), { status, headers: { ...headers, 'Content-Type': 'application/json' } });
}
