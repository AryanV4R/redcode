// Reddit ID Extractor: local server (Node 18+, no npm install needed)
// Run: node server.js   then open http://localhost:3000
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 3000;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const OK = /^https:\/\/(?:www\.|old\.|m\.|np\.)?reddit\.com\/(?:(?:r|u|user)\/[^\/]+\/)?s\/[A-Za-z0-9]+/i;

async function resolve(u) {
  for (const host of ['www.reddit.com', 'old.reddit.com']) {
    const x = new URL(u); x.hostname = host;
    try {
      const r = await fetch(x, { redirect: 'manual', headers: { 'User-Agent': UA, 'Accept': 'text/html' } });
      const loc = r.headers.get('location');
      if (loc && /\/comments\//.test(loc)) return new URL(loc, 'https://www.reddit.com').href;
    } catch (e) { /* try next host */ }
  }
  return '';
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname.replace(/\/+$/, '');
  if (p === '/resolve' || (p === '' && url.searchParams.has('u'))) {
    const u = url.searchParams.get('u') || '';
    res.setHeader('content-type', 'application/json');
    res.setHeader('access-control-allow-origin', '*');
    if (!OK.test(u)) { res.statusCode = 400; return res.end('{"url":""}'); }
    return res.end(JSON.stringify({ url: await resolve(u) }));
  }
  fs.readFile(path.join(__dirname, 'index.html'), (e, d) => {
    if (e) { res.statusCode = 500; return res.end('index.html not found next to server.js'); }
    res.setHeader('content-type', 'text/html; charset=utf-8');
    res.end(d);
  });
}).listen(PORT, () => console.log('Open http://localhost:' + PORT));
