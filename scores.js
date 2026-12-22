'use strict';
// The score API: GET /api/scores (all time) and /api/scores/<seed> (today's or this
// week's course), GET /api/courses (the keys that build them), POST /api/run,
// POST /api/scores. Nothing the
// browser sends can be trusted, because the game runs on the player's machine,
// so a score is only accepted with a run token from the server and only if the
// distance is physically possible in the time since that token was issued.
// This stops absurd scores, not a patient cheater: someone who waits out the
// real time can still post a high one.
const crypto = require('crypto');
const net = require('net');

// Fastest possible run. In index.html speed starts at 290 px/s (reset), grows
// 7 px/s every second and stops at 1100 (update); the score is distance / 25.
// Change these together with the game: they are the same numbers.
const V0 = 290;
const ACCEL = 7;
const VMAX = 1100;
const PX_PER_POINT = 25;
const T_CAP = (VMAX - V0) / ACCEL; // about 116 s to reach top speed

function maxScore(seconds) {
  const t = Math.max(0, seconds);
  const d =
    t <= T_CAP
      ? V0 * t + (ACCEL * t * t) / 2
      : V0 * T_CAP + (ACCEL * T_CAP * T_CAP) / 2 + VMAX * (t - T_CAP);
  return Math.floor(d / PX_PER_POINT);
}

// A near miss is worth 5 points on top of the distance (NEAR in index.html), at most once
// per obstacle, and two obstacles are never less than 0.85 s apart (the gap in spawn()).
const BONUS = 5;
const MIN_GAP_S = 0.85;
const maxBonus = (seconds) => BONUS * Math.ceil(Math.max(0, seconds) / MIN_GAP_S);

// 2% plus 10 points of slack covers rounding and the round trip, nothing more.
const plausible = (score, seconds) => score <= Math.ceil(maxScore(seconds) * 1.02) + 10 + maxBonus(seconds);

// The daily course is named after the day in Portugal and the weekly one after its
// ISO week, exactly as index.html names them. The server's clock decides which are
// open. A run that crosses midnight still counts if posted soon after.
const GRACE_MS = 15 * 60 * 1000;
const lisbon = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit',
});
function courses(t) {
  const p = Object.fromEntries(lisbon.formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  const thursday = new Date(Date.UTC(+p.year, p.month - 1, +p.day)); // it decides the year of an ISO week
  thursday.setUTCDate(thursday.getUTCDate() + 4 - (thursday.getUTCDay() || 7));
  const year = thursday.getUTCFullYear();
  const week = Math.ceil(((thursday - Date.UTC(year, 0, 1)) / 86_400_000 + 1) / 7);
  return [`${p.year}-${p.month}-${p.day}`, `${year}-W${String(week).padStart(2, '0')}`];
}

// A day (2026-12-22) or week (2026-W52) that has begun. Names of one shape sort by
// time, so a later one is in the future.
function started(name, t) {
  const [day, week] = courses(t);
  if (/^\d{4}-\d\d-\d\d$/.test(name)) return name <= day;
  return /^\d{4}-W\d\d$/.test(name) && name <= week;
}

const TOKEN_TTL_MS = 2 * 60 * 60 * 1000; // longer than anyone plays one run

// A floor, not a guarantee: the game checks these too, for instant feedback.
// Spaces are dropped before comparing, so "P U T" and "PUT" are the same.
const BLOCKED = new Set([
  'CUS', 'PUT', 'FDP', 'PQP', 'CRL', 'FDX', 'FUK', 'FUC', 'KKK', 'NAZ',
  'CU', 'PAU', 'PIC', 'CUM', 'ASS', 'TIT', 'FAG', 'KYS', 'NIG',
]);
const goodInitials = (n) =>
  typeof n === 'string' && /^[A-Z ]{3}$/.test(n) && n.trim() !== '' && !BLOCKED.has(n.replace(/ /g, ''));

// Limits per client address, in memory. Behind Cloudflare the address is the
// CF-Connecting-IP header, which Cloudflare overwrites on every request.
const LIMITS = { read: [60, 60_000], run: [60, 600_000], post: [20, 600_000], course: [60, 60_000] };

function createApi({ db, secret, originKey, now = Date.now }) {
  const key = secret || crypto.randomBytes(32);
  const spent = new Map(); // token nonce -> expiry, so a token buys one score
  const hits = new Map(); // `${bucket}:${ip}` -> request times

  const sign = (text) => crypto.createHmac('sha256', key).update(text).digest('base64url');

  // What builds a course's obstacles. Without the secret nobody can work it out from
  // the name, so a course cannot be practised before it starts. It comes from the
  // secret alone: the same after a restart, different if the secret changes.
  const courseKey = (name) => sign(`course:${name}`).slice(0, 16);

  const limited = (bucket, ip) => {
    const [max, windowMs] = LIMITS[bucket];
    const k = bucket + ':' + ip;
    const t = now();
    const recent = (hits.get(k) || []).filter((x) => t - x < windowMs);
    recent.push(t);
    hits.set(k, recent);
    return recent.length > max;
  };

  const purge = setInterval(() => {
    const t = now();
    for (const [k, list] of hits) {
      const [, windowMs] = LIMITS[k.split(':')[0]];
      if (!list.some((x) => t - x < windowMs)) hits.delete(k);
    }
    for (const [n, expiry] of spent) if (expiry < t) spent.delete(n);
  }, 60_000);
  purge.unref();

  const send = (res, status, body) => {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify(body));
  };

  const readJson = (req) =>
    new Promise((resolve, reject) => {
      let size = 0;
      const chunks = [];
      req.on('data', (c) => {
        size += c.length;
        if (size > 2048) {
          reject(Object.assign(new Error('too large'), { status: 413 }));
          req.destroy();
        } else chunks.push(c);
      });
      req.on('end', () => {
        try {
          resolve(JSON.parse(Buffer.concat(chunks).toString() || '{}'));
        } catch {
          reject(Object.assign(new Error('bad json'), { status: 400 }));
        }
      });
      req.on('error', reject);
    });

  // The service also has a public address of its own, where anyone can send any
  // header. With ORIGIN_KEY set, only the Cloudflare Worker, which has the same
  // key, gets to the API, so what it says about the player can be believed
  // (SEMTR-42). Without it (local play) every request is let in.
  const fromWorker = (req) => {
    const given = Buffer.from(String(req.headers['x-origin-key'] || ''));
    const wanted = Buffer.from(originKey);
    return given.length === wanted.length && crypto.timingSafeEqual(given, wanted);
  };

  // The Worker sends its own headers: Cloudflare's are not sure to survive the
  // second hop, from the Worker to this service.
  const clientIp = (req) =>
    (originKey && req.headers['x-client-ip']) ||
    req.headers['cf-connecting-ip'] ||
    String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket.remoteAddress ||
    'unknown';

  // Cloudflare's guess from the address. XX is "unknown" and T1 is Tor: no country.
  const country = (req) => {
    const c = String((originKey && req.headers['x-client-country']) || req.headers['cf-ipcountry'] || '').toUpperCase();
    return /^[A-Z]{2}$/.test(c) && c !== 'XX' ? c : null;
  };

  // Returns true when it answered the request.
  return async function handle(req, res, path) {
    if (!path.startsWith('/api/')) return false;
    try {
      if (originKey && !fromWorker(req)) return send(res, 403, { error: 'forbidden' }), true;
      const ip = clientIp(req);

      // Needs no database. Today's and this week's keys, and that of the course in
      // a link if it has started.
      const asked = /^\/api\/courses(?:\/([\w-]{1,32}))?$/.exec(path);
      if (asked && req.method === 'GET') {
        if (limited('course', ip)) return send(res, 429, { error: 'slow down' }), true;
        const t = now();
        const names = courses(t);
        if (asked[1] && started(asked[1], t)) names.push(asked[1]);
        const keys = Object.fromEntries(names.map((n) => [n, courseKey(n)]));
        return send(res, 200, { now: t, keys }), true;
      }

      if (!db) return send(res, 503, { error: 'no database' }), true;

      const course = /^\/api\/scores(?:\/([\w-]{1,32}))?$/.exec(path);
      if (course && req.method === 'GET') {
        if (limited('read', ip)) return send(res, 429, { error: 'slow down' }), true;
        // In the path, not a query string: the Worker in front of this service was
        // seen dropping query strings on its redirect. Any other seed gets the
        // all-time table, and the answer says which one it is.
        const seed = courses(now()).includes(course[1]) ? course[1] : null;
        return send(res, 200, { seed, board: await db.top(seed) }), true;
      }

      if (path === '/api/run' && req.method === 'POST') {
        if (limited('run', ip)) return send(res, 429, { error: 'slow down' }), true;
        const { seed = '' } = await readJson(req);
        const iat = now();
        // a course that is not open (the player's clock is off) gets no token
        if (seed && !courses(iat).includes(seed)) return send(res, 200, { token: null, seed: null }), true;
        const nonce = crypto.randomBytes(9).toString('base64url');
        const body = `${iat}.${nonce}.${seed}`;
        return send(res, 200, { token: `${body}.${sign(body)}`, seed: seed || null }), true;
      }

      if (path === '/api/scores' && req.method === 'POST') {
        if (limited('post', ip)) return send(res, 429, { error: 'slow down' }), true;
        const { token, n, s } = await readJson(req);
        if (!goodInitials(n)) return send(res, 422, { error: 'initials' }), true;
        if (!Number.isInteger(s) || s < 1 || s > 1_000_000) {
          return send(res, 422, { error: 'score' }), true;
        }
        const [iat, nonce, seed, sig] = String(token).split('.');
        const given = Buffer.from(String(sig));
        const wanted = Buffer.from(sign(`${iat}.${nonce}.${seed}`));
        if (given.length !== wanted.length || !crypto.timingSafeEqual(given, wanted)) {
          return send(res, 403, { error: 'token' }), true;
        }
        const age = now() - Number(iat);
        if (!(age >= 0) || age > TOKEN_TTL_MS || spent.has(nonce)) {
          return send(res, 403, { error: 'token' }), true;
        }
        if (seed && !courses(now()).includes(seed) && !courses(now() - GRACE_MS).includes(seed)) {
          return send(res, 403, { error: 'course closed' }), true;
        }
        if (!plausible(s, age / 1000)) return send(res, 422, { error: 'score' }), true;
        // Spent only now, so a refused try (say blocked initials) can be corrected.
        // The set lives in memory: a restart forgets it, which is acceptable
        // for a few seconds of replay inside the two-hour window.
        spent.set(nonce, Number(iat) + TOKEN_TTL_MS);
        const about = { seed, country: country(req), ip: net.isIP(ip) ? ip : null, seconds: Math.round(age / 1000) };
        return send(res, 200, await db.submit(n, s, about)), true;
      }

      return send(res, 404, { error: 'not found' }), true;
    } catch (err) {
      if (err.status) return send(res, err.status, { error: err.message }), true;
      console.error('scores api:', err);
      return send(res, 500, { error: 'server' }), true;
    }
  };
}

module.exports = { createApi, courses, maxScore, plausible, goodInitials };
