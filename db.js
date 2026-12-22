'use strict';
// The only file that knows SQL. The game owns the `sem_travoes` schema: other
// games on the same Postgres get their own schema, so a later per-game role
// can be limited to it. Only the top 10 is ever stored (see submit), for
// all time and for each daily or weekly course, and purge() drops old courses, so
// the table cannot grow however many scores are posted.
const SCHEMA = 'sem_travoes';
const TOP = 10;
// An IP address is personal data. It is only there to look into a fake score,
// which shows within days, so it goes after a month and the score stays.
const IP_DAYS = 30;
const COURSE_DAYS = 14; // a daily or weekly table nobody can open any more
const DAY_MS = 24 * 60 * 60 * 1000;

function openDb(pool, now = Date.now) {
  // One submission at a time: the check, insert and prune below are separate
  // statements, and Railway runs a single instance of this service.
  let queue = Promise.resolve();
  const serial = (fn) => {
    const run = queue.then(fn, fn);
    queue = run.catch(() => {});
    return run;
  };

  // seed null is the all-time table; a daily or weekly course has its own.
  const ranked = async (limit, seed) => {
    const { rows } = await pool.query(
      `SELECT id, initials, score, created_at FROM ${SCHEMA}.scores
       WHERE ${seed ? 'seed = $1' : 'seed IS NULL'}
       ORDER BY score DESC, created_at ASC, id ASC LIMIT ${limit}`,
      seed ? [seed] : []
    );
    return rows;
  };
  // {n, s, d} is the shape index.html keeps in localStorage, so the table
  // drawing code takes either source.
  const shape = (r) => ({ n: r.initials, s: r.score, d: new Date(r.created_at).getTime() });

  return {
    async init() {
      await pool.query(`CREATE SCHEMA IF NOT EXISTS ${SCHEMA}`);
      await pool.query(
        `CREATE TABLE IF NOT EXISTS ${SCHEMA}.scores (
           id serial PRIMARY KEY,
           initials text NOT NULL,
           score integer NOT NULL CHECK (score BETWEEN 1 AND 1000000),
           created_at timestamptz NOT NULL DEFAULT now()
         )`
      );
      // Added after the first scores were stored (SEMTR-39, SEMTR-21), so all may be empty.
      for (const column of ['seed text', 'country text', 'ip text', 'duration_s integer']) {
        await pool.query(`ALTER TABLE ${SCHEMA}.scores ADD COLUMN IF NOT EXISTS ${column}`);
      }
      await pool.query(
        `CREATE INDEX IF NOT EXISTS scores_rank ON ${SCHEMA}.scores (score DESC, created_at ASC)`
      );
    },

    async purge() {
      await pool.query(
        `UPDATE ${SCHEMA}.scores SET ip = NULL WHERE ip IS NOT NULL AND created_at < $1`,
        [new Date(now() - IP_DAYS * DAY_MS)]
      );
      await pool.query(`DELETE FROM ${SCHEMA}.scores WHERE seed IS NOT NULL AND created_at < $1`, [
        new Date(now() - COURSE_DAYS * DAY_MS),
      ]);
    },

    async top(seed = null) {
      return (await ranked(TOP, seed)).map(shape);
    },

    // Returns the new top 10 of the score's course (about.seed, or all time) and the 1-based rank of this score in it, or
    // rank null when it did not make the table (nothing is stored then).
    // `about` is what the server knows of the request; shape() leaves it out of
    // every answer, so it is only visible in the database.
    submit(initials, score, about = {}) {
      const seed = about.seed || null;
      return serial(async () => {
        const before = await ranked(TOP, seed);
        // An equal score does not displace an earlier one, like the local table.
        if (before.length >= TOP && score <= before[TOP - 1].score) {
          return { board: before.map(shape), rank: null };
        }
        const { rows } = await pool.query(
          `INSERT INTO ${SCHEMA}.scores (initials, score, seed, country, ip, duration_s)
           VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
          [initials, score, seed, about.country || null, about.ip || null, about.seconds ?? null]
        );
        const id = rows[0].id;
        const after = await ranked(TOP + 1, seed);
        if (after.length > TOP) {
          await pool.query(`DELETE FROM ${SCHEMA}.scores WHERE id = $1`, [after[TOP].id]);
          after.length = TOP;
        }
        const at = after.findIndex((r) => r.id === id);
        return { board: after.map(shape), rank: at < 0 ? null : at + 1 };
      });
    },
  };
}

module.exports = { openDb };
