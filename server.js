// Serves the game and its high-score API. index.html is the whole game, so the
// page itself needs no framework; the only dependency is the Postgres driver.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { createApi } = require('./scores');

const PAGE = fs.readFileSync(path.join(__dirname, 'index.html'));

function createServer({ db, secret, originKey, now } = {}) {
  const api = createApi({ db, secret, originKey, now });
  return http.createServer(async (req, res) => {
    const url = req.url.split('?')[0];
    if (await api(req, res, url)) return;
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
  });
}

module.exports = { createServer };

if (require.main === module) {
  let db = null;
  if (process.env.DATABASE_URL) {
    const { Pool } = require('pg');
    const { openDb } = require('./db');
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 4 });
    // A pool error (say Postgres restarting) must not kill the game.
    pool.on('error', (err) => console.error('postgres:', err.message));
    const real = openDb(pool);
    let ready = false;
    // Railway may start this service before Postgres is up: keep trying, and
    // answer 503 (the game falls back to local scores) until the table exists.
    const start = () =>
      real.init().then(
        () => {
          ready = true;
          console.log('scores table ready');
          const purge = () => real.purge().catch((err) => console.error('purge:', err.message));
          purge();
          setInterval(purge, 6 * 60 * 60 * 1000).unref();
        },
        (err) => {
          console.error('database not ready, retrying in 10 s:', err.message);
          setTimeout(start, 10_000).unref();
        }
      );
    start();
    db = {
      top: (seed) => (ready ? real.top(seed) : Promise.reject(Object.assign(new Error('starting'), { status: 503 }))),
      submit: (...args) =>
        ready ? real.submit(...args) : Promise.reject(Object.assign(new Error('starting'), { status: 503 })),
    };
  } else {
    console.warn('DATABASE_URL is not set: the score API answers 503 and the game keeps local scores.');
  }
  if (!process.env.SCORES_SECRET) {
    console.warn('SCORES_SECRET is not set: the daily and weekly courses change at every restart.');
  }
  if (!process.env.ORIGIN_KEY) {
    console.warn('ORIGIN_KEY is not set: the score API also answers requests that skip the Worker.');
  }
  createServer({ db, secret: process.env.SCORES_SECRET, originKey: process.env.ORIGIN_KEY }).listen(process.env.PORT || 3000);
}
