// Serves the game and nothing else. It exists only because Railway needs a
// process to run: index.html is the whole game, so no framework and no
// dependencies. SEMTR-4 will add the high-score API here.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PAGE = fs.readFileSync(path.join(__dirname, 'index.html'));

http
  .createServer((req, res) => {
    const url = req.url.split('?')[0];
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' });
      return res.end();
    }
    if (url === '/healthz') {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      return res.end('ok');
    }
    if (url !== '/' && url !== '/index.html') {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not found');
    }
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      // no-cache, not no-store: the browser revalidates, so a redeploy shows up
      // at once without downloading the page again when nothing changed.
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(req.method === 'HEAD' ? undefined : PAGE);
  })
  .listen(process.env.PORT || 3000);
