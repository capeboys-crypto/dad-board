// Cloudflare Worker (free): lets the board read stock prices and news, which block direct browser requests.
// Only forwards to the sites below, so it can't be abused as an open proxy.
const ALLOW = ['query1.finance.yahoo.com', 'news.google.com'];

export default {
  async fetch(req) {
    let target;
    try { target = new URL(new URL(req.url).searchParams.get('url')); } catch { return new Response('bad url', { status: 400 }); }
    if (target.protocol !== 'https:' || !ALLOW.includes(target.hostname)) return new Response('not allowed', { status: 403 });
    const r = await fetch(target, { headers: { 'User-Agent': 'Mozilla/5.0' }, cf: { cacheTtl: 120 } });
    return new Response(r.body, {
      status: r.status,
      headers: { 'Content-Type': r.headers.get('Content-Type') || 'text/plain', 'Access-Control-Allow-Origin': '*' },
    });
  },
};
