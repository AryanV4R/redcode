// Vercel function: /resolve?u=<reddit share link>
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const OK = /^https:\/\/(?:www\.|old\.|m\.|np\.)?reddit\.com\/(?:(?:r|u|user)\/[^\/]+\/)?s\/[A-Za-z0-9]+/i;

module.exports = async (req, res) => {
  const u = new URL(req.url, 'http://localhost').searchParams.get('u') || '';
  res.setHeader('content-type', 'application/json');
  res.setHeader('access-control-allow-origin', '*');
  if (!OK.test(u)) { res.statusCode = 400; return res.end('{"url":""}'); }

  const status = [];
  for (const host of ['www.reddit.com', 'old.reddit.com']) {
    const x = new URL(u); x.hostname = host;
    try {
      const r = await fetch(x, { redirect: 'manual', headers: { 'User-Agent': UA, 'Accept': 'text/html' }, signal: AbortSignal.timeout(4000) });
      status.push(r.status);
      const loc = r.headers.get('location');
      if (loc && /\/comments\//.test(loc)) return res.end(JSON.stringify({ url: new URL(loc, 'https://www.reddit.com').href }));
    } catch (e) { status.push(e.name); }
  }
  res.end(JSON.stringify({ url: '', status }));
};
