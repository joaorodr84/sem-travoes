# Sem Travões

A minimalist endless runner ("No Brakes"), in the style of Chrome's offline
dinosaur game, with Deficientezinho in a wheelchair. One plain
HTML/CSS/JavaScript file: no framework, no build step, no dependencies. Open
[index.html](index.html) in a browser to play. See [README.md](README.md) for
the rules of the game.

## Branch before you work

Create the branch before the first edit, not after. When a request will change
files here (code, `TODO.md`, docs), the first action is `git checkout -b <name>`
off `develop`, checking out and pulling `develop` first if `HEAD` isn't already
there.

- `<name>` is a plain `kebab-case-summary` prefixed with the task ID:
  `semtr-2-remove-test-level`.
- Already on a branch other than `develop` or `main`: stay on it.
- Skip branching for read-only work.
- Don't ask permission: this rule *is* the standing authorization.

`develop` and `main` are the two long-lived branches. `develop` is where
everything in progress lands; `main` only moves on a deliberate release. The
`commit` agent ([.claude/agents/commit.md](.claude/agents/commit.md)) picks up
from a feature branch: commit, land on `develop`, delete the branch.

## Releases

`main` does not exist yet: it is created by the first release. A release is a
fast-forward of `main` to `develop` and a push, and only happens when the owner
asks for it ("release", "ship", "publish"). If `main` can't fast-forward, stop
and ask. The game is hosted on Railway (see "Hosting" below); a release is also what
deploys it.

The version number is `VERSION` in `index.html`, shown at the bottom of the options
panel. Set it in the commit that dates the changelog, so it matches the tag.

## Hotfixes

An urgent fix to something already published: branch `hotfix-<name>` off `main`
and land it on both `main` and `develop`.

## Task completion workflow

1. Make the change and commit it, with the task ID in the subject.
2. In the same commit, move the task to Done in `TASKS.md` and delete its
   `TODO.md` entry.
3. Then give the summary.

## Task IDs

Every task carries an ID `SEMTR-<n>`, registered in [TASKS.md](TASKS.md), which
holds the next free number. Claim the ID when the task is written down. Never
renumber or reuse one.

## Commit messages

[Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/):
`<type>[optional scope][!]: <description> (SEMTR-<n>)`. The body says what was
wrong or missing, why this approach, what was rejected and how it was verified.

## Versions

`package.json` exists only so Railway knows how to start `server.js`: it has no
dependencies and no version. Git history is the record.

## Hosting

Railway runs `server.js`, which serves `index.html` and the score API. The
service deploys from `main`, so only a release publishes. Address:
https://jogar.deficientezinho.pt/sem-travoes. A Cloudflare Worker named `jogar`
(not in this repo, it serves all the games) owns jogar.deficientezinho.pt and
forwards each `/<game>` path to that game's Railway service, taking the prefix
off. Railway cannot split one domain by path, which is why the Worker exists. The
service therefore uses its generated `*.up.railway.app` domain, not a custom
domain, and a new game is one more line in the Worker's `GAMES` list. The Worker redirects `/sem-travoes` to `/sem-travoes/` and drops the query
string, so a link with `?seed=` needs the final slash. Links in
the page must stay relative (the API too: `api/scores`, never `/api/scores`),
and every `localStorage` key keeps the `wheelrun-` prefix,
because all the games share one browser origin. Playing the game
locally still needs no server: open `index.html`. To check the server, run
`PORT=4123 node server.js` and open `localhost:4123`.

## High scores

The shared top 10 lives in Postgres, in the `sem_travoes` schema (table
`scores`: initials, score, date, seed, country,
IP address, run time in seconds). Every game on the same Postgres gets its own
schema. The database is one Railway service, `games-db`, in the same Railway
project as this service and the website. Settings, all in Railway and never in
git:

- `DATABASE_URL`: a reference to the `DATABASE_URL` of `games-db`, so it follows
  the password. Without it the API answers 503 and the game keeps its local table.
- `SCORES_SECRET`: any long random string, signs the run tokens and makes the
  daily and weekly course keys. Without it, or if it changes, tokens die and the
  day's and week's courses change (without it, at every restart).
- `ORIGIN_KEY`: the same long random string as the `SEMTR_ORIGIN_KEY` secret of
  the `jogar` Worker. When set, `/api/` answers 403 to any request without it in
  `x-origin-key`, and takes the player's address and country from the Worker's
  `x-client-ip` and `x-client-country`. Set it in the Worker first: a key the
  Worker does not send stops all scores. Unset, every request is let in.

`db.js` creates the schema and table on start (`IF NOT EXISTS`), so there is
nothing to run by hand. `seed` is empty for the all-time table and holds the
course for a daily (`2026-12-22`) or weekly (`2026-W52`) score; those are deleted
after 14 days. The server names the courses exactly as `index.html` does
(`courses()` in `scores.js`, `dates()` in the page): change them together. Only the
top 10 of each table is stored: a score that does not make it
is never written. `scores.js` holds the rules, and its speed numbers (290, +7
per second, 1100, 25 px per point, 5 per near miss, 0.85 s between obstacles) are
copies of the ones in `index.html`: change them together. A score needs a run token (`POST api/run` when the run starts)
and must be possible in the time since: this stops invented scores, not someone
who plays or waits out the real time. The country is
Cloudflare's `CF-IPCountry` header and the IP address is personal data: `purge()`
in `db.js` erases it after 30 days, no API answer or log may contain it, and the
notice on the initials screen (`privacy` in `TEXT`) says so. Change the notice with the fields. To remove a score by hand, run
`DELETE FROM sem_travoes.scores WHERE id = <n>` in Railway's Data tab.

In the page, `score()` is the distance, which decides the night, the double hop and
the car, and `total()` adds the near-miss bonus. Whatever is shown, saved or
compared is `total()`.

## Tests

No automated suite. Open `index.html` and play the change: start, hop, crash,
enter initials. The daily and
weekly courses need `node server.js`; from the file they are free runs. A change
to the score API needs a database: `pg-mem` (an in-memory
Postgres, install it outside this repo) was how SEMTR-4 was checked, and its
strict mode has to be off for the `CHECK` constraint. There is no test level (SEMTR-2 removed it, so players cannot fake
a score): to reach a late stage, temporarily raise the starting `dist` and `speed`
in `reset()` and put them back before committing. A change to
jumps, speed or obstacle sizes must leave every obstacle passable at the top
speed (1100) and at the speed where it first appears.

## The course

The seed alone decides the obstacles: same seed, same course, on any machine,
frame rate or screen width. For a day or week the generator is fed a key, not the
name: the server makes it with `SCORES_SECRET` and only gives out keys of courses
that have started (`GET api/courses`). Names (`2026-12-22`) stay the handle for
tables, storage and links. Never derive a course from its name in the page. In `spawn()` use only `rnd()` and values worked out
from `at` (never `dist`, `speed`, `score()` or `W`), and take the same number of
values from `rnd()` for every obstacle. Anything cosmetic uses `Math.random()`.
A change to `KINDS`, `spawn()` or `pigeon()` changes every course, today's
included, so release it knowing that the day's scores were made on another one.

The weekly twist (`TWISTS`) may change the pool or the light, never the speed or
the points, and every obstacle in a pool must be passable from 290 px/s.

## Themes

`THEMES` in `index.html` dresses the game by date (Lisbon time). Cosmetic only:
never the collision boxes, the score or the course. `?theme=natal` forces one and
`?theme=none` turns them off.

## Sound

No sound files: `index.html` synthesizes every sound with the Web Audio API (`tone()`
and the `snd` table), so the game stays one file. The context is created in
`press()` because browsers refuse audio before a gesture. The master gain is
0.18 on purpose: people play at work. Mute is saved under `wheelrun-muted`.

## Screens and buttons

Everything that moves is drawn on the canvas. Everything that is pressed is an
HTML button: the row under the game, the options `<dialog>`, and one invisible
button over each icon in the corner. That gives keyboard, focus and screen readers
for free, so a new control is a button too. New texts go in `TEXT`, in both
languages. A new sound needs a caption (`PLACE` and `heard`), and anything new that
moves must stand still when `opt.calm` is on.

Two copies of the rules exist on purpose: an assisted run (`easy`) never talks to
the server, because `scores.js` assumes the normal speeds.

## Sideways

`layout()` turns the page with a CSS rotation when the browser stays upright. So size
things with `--vw`, `--vh` and the classes `narrow`, `tiny` and `short`, never `vw`,
`vh` or width and height media queries, and read a finger's place through `within()`.

## Comments

Comments record *why* and the numbers behind a decision, not a restatement of
the line below.

## Where decisions live

Commit bodies and code comments. `TODO.md`, `TASKS.md`, `CHANGELOG.md` and
`HISTORY.md` are the exceptions.
