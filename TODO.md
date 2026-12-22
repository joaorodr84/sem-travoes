# sem-travoes TODO

The active backlog. Every item carries a `SEMTR-<n>` ID registered in
[TASKS.md](TASKS.md), and leaves this file in the commit that closes it.
Priorities run from `[P1]` (do next) to `[P4]` (parked).


## [P3] SEMTR-17: Promote the other games on the game-over screen

Instead of third-party ads (rejected: GDPR consent banner, a third-party script
that can stutter a run, ad content next to the character that we do not
control), cross-promote our own games.

- On the game-over screen, show one random game from a short hardcoded list in
  `index.html`: name plus a one-line pitch, translated like the rest (PT/EN).
  Never during a run.
- Links stay relative (`../<game>`, never `/<game>`), because the Worker strips
  the prefix. The paths must match the Worker's `GAMES` list.
- Minimalist look, and it must work in high contrast mode.
- Needs from the owner: which games to list, and their public paths (freecell-plus
  and sphinx are candidates, not confirmed).
- Not in scope: a shared `games.json`; revisit if the list grows past a few games.

## [P2] SEMTR-18: Make the course come from a seed

The base of the daily course, of shareable links and of the ghost. Today every
random choice uses `Math.random()`, so no two runs are alike.

- Add a small seeded generator (mulberry32 is 6 lines) and give each run a seed
  (a string, hashed to a number). A free run gets a random seed, so any run can
  be replayed or shared later.
- Only the *course* uses it: in `spawn()` the pick from the pool and the gap, and
  in `pigeon()` the height and the drop. The cosmetics (`specks`, `clouds`, noise
  in the sounds, the game-over phrase) stay on `Math.random()`, so they cannot
  push the course out of step.
- Frame rate must not change the course. `spawn()` runs when `gap` drops to 0,
  and `score()` (which picks the pool) can cross a threshold one frame earlier or
  later on another machine. So every spawn draws the same fixed number of values,
  whatever the pool, and picks from them afterwards.
- Check: the same seed gives the same first 200 obstacles, run at 30, 60 and 144
  fps (steps of `update()` stubbed). A temporary check, removed before commit.
- No visible change for the player yet.

## [P2] SEMTR-19: Daily course

Everybody gets the same course on the same day.

- Seed = the date in Portugal (`Europe/Lisbon`), as `YYYY-MM-DD`: the day turns
  at midnight where most players live. The client uses its own clock; the server
  (SEMTR-21) is the judge of which day it is.
- Start screen: a way to choose between "Daily" and "Free run" (keyboard and
  touch, PT/EN, fits the high contrast mode). Decide which one is the default.
- The game-over screen says which course it was.
- Local best per seed: `wheelrun-best-<seed>`. Old seeds are pruned (keep the
  last 7 days) so `localStorage` does not grow forever.
- Needs SEMTR-18.

## [P2] SEMTR-20: Seed in the URL

So a course can be sent to someone: `.../sem-travoes?seed=abc`.

- `?seed=<text>` starts that course (a "challenge"). `?seed=2026-12-22` is just
  that day's course. Without it, the normal start screen.
- A seed from the URL never posts to the daily board; only today's daily does
  (SEMTR-21). Arbitrary seeds get no shared table: it would be one table per
  anything anyone types. The score is compared in the share text (SEMTR-23).
- Sanitize it: at most 32 characters, letters, digits and `-`, anything else is
  dropped. It is only ever hashed, never put into the page as HTML.
- Links in the page stay relative. Check that the Cloudflare Worker keeps the
  query string when it forwards and strips `/sem-travoes`; if not, the Worker
  (not in this repo) needs a fix first. Check in production, not only locally.
- Needs SEMTR-18; works better with SEMTR-19.

## [P2] SEMTR-21: Daily top 10 in the database

- `db.js`: add a `seed` column to `sem_travoes.scores`
  (`ADD COLUMN IF NOT EXISTS`, `NULL` for the existing all-time table), and keep
  the top 10 per seed, not one global top 10.
- `POST api/run` takes the seed and puts it in the signed token; `POST api/scores`
  takes the seed from the token, never from the body. A daily score is accepted
  only if the seed is today's date in `Europe/Lisbon` on the server. Yesterday's
  course stays playable but no longer scores.
- `GET api/scores?seed=` for the daily table. Any other seed answers with the
  all-time table, so nobody can fill the table with seeds.
- Old daily rows are deleted after some days; only the top 10 of each day is
  stored anyway (see "High scores" in `CLAUDE.md`, which must be updated).
- Same plausibility rules as now (`scores.js`).
- Check with `pg-mem`, as in SEMTR-4: the `CHECK` constraint, a stale seed, a
  token for another seed, rows pruned.
- Needs SEMTR-19.

## [P2] SEMTR-22: Show the daily top 10

- On the game-over/table screen, a way to switch between the daily table and the
  all-time one; the daily one shows the date and the time left until the next
  course.
- The initials flow (`enter` state) saves into whichever table the run belongs to.
  A free run or a URL seed goes to the all-time table, as today.
- Falls back to the local table when the API is down, as today.
- PT/EN texts, high contrast, touch.
- Needs SEMTR-21.

## [P2] SEMTR-23: Share button

- A button on the game-over screen that shares the result:
  "Fiz 1234 pontos em Sem Travões. Consegues bater-me?" (PT/EN) plus the link.
- Use the Web Share API where it exists (phones), else copy to the clipboard and
  say so on screen ("Copiado!"). The sound and the contrast toggles are drawn
  on the canvas; this one can be too, for consistency, or a real `<button>` for
  accessibility: decide when building.
- The link carries the seed of the run (SEMTR-20), so the friend plays the same
  course, daily or not. Every run has a seed since SEMTR-18, so the button works
  after any run.
- No tracking, no third-party script: it is the browser's own share sheet.
- Needs SEMTR-20 for the seed. Without it the link is just the game's address.

## [P2] SEMTR-24: Check the touch controls and the pause

A testing task first, with fixes where it finds gaps. Do it on a real phone and
in the browser's device emulation.

- Hop, hold for a higher hop, the double hop after 1000 points with two taps, and
  letting go: `pointerup` and `pointercancel` must always release.
- Two fingers, a finger that slides off the canvas, a long press (no context
  menu, no text selection), pinch zoom and double-tap zoom (none while playing),
  pull-to-refresh and scrolling.
- The speaker and contrast icons must not also hop; they must be big enough to
  hit with a thumb (about 44 px on screen, not on the 800 px canvas).
- Portrait and landscape, rotating in the middle of a run.
- Entering initials by touch (`tapEntry`).
- **Known gap:** pause exists only on the `P` key, on losing focus and on a
  hidden tab, so on a phone a run cannot be paused on purpose. Add a pause
  control (an icon next to the speaker) and a clear way to resume, with a short
  count-in so that the resume tap does not become a hop into an obstacle.
- Report what was checked and what was fixed in the commit body.

## [P3] SEMTR-25: Assist mode: a slower game

For people who find 1100 px/s too fast.

- An option to cap the top speed (and perhaps slow the climb to it), saved under
  `wheelrun-assist`. Obstacles must stay passable at the capped speed, which is
  easier than at 1100, but the car's width is derived from `speed` (see `spawn()`).
- Its scores are **local only**: the server's plausibility rules assume the
  normal speeds (`scores.js`, copies of the numbers in `index.html`), and a slow
  run must not share a table with normal ones. The game-over screen says so.
- No daily or shared board for assisted runs.

## [P3] SEMTR-26: Reduced motion

- Follow `prefers-reduced-motion: reduce`, with a toggle like the contrast one
  (default from the system, saved under `wheelrun-motion`).
- First list what moves: the day/night fade, the clouds, the screen flashes, the
  double-hop notice. Then decide what stops or gets calmer. The run itself (the
  obstacles coming at you) is the game and does not change.

## [P3] SEMTR-27: Screen reader and keyboard

- The canvas only has an `aria-label`. Add an `aria-live` region (visually
  hidden) that says the state: ready, paused, game over with the score, new high
  score, double hop unlocked. Not every point: it would talk over everything.
- Every control reachable and usable by keyboard (speaker, contrast, language,
  and the new buttons), with a visible focus ring that works in high contrast.
- The game itself needs sight and timing; say honestly in the help what is not
  possible, instead of promising it.

## [P3] SEMTR-28: Jump input options

- Hold-for-higher-hop is a hard thing to do for some hands: an option for a
  fixed hop height, so a tap is enough (the double hop stays).
- Remappable keys: choose the hop key and the pause key, saved with the
  `wheelrun-` prefix. `Space`, `↑` and `Enter` keep working by default.
- A way to open these options on touch too, not only on the keyboard.
- Same rule as SEMTR-25 for scores: if a fixed hop height makes the game easier
  in a way the server cannot know, decide whether those runs may use the shared
  tables.

## [P3] SEMTR-29: Ghost of your best run

Only on the same course: a ghost of a run on a different seed would be running
past obstacles that are not there. So it appears on the daily course, and on a
seed replayed from a link or from "play again" (SEMTR-18 gives every run a seed).
On a new random course there is no ghost.

- While playing, record a sample every 1/30 s: time, distance and height `y`
  (not the button presses: the step of `update()` depends on the frame rate, so a
  replay of the inputs would drift). About 30 samples per second, a few KB.
- Keep the best run per seed in `localStorage` (`wheelrun-ghost-<seed>`), and
  prune old seeds like SEMTR-19, since the storage is small and shared with the
  other games.
- Draw it faint, at `x = PX + (its distance - your distance)`: ahead of you, or
  behind. It disappears where it crashed. Visible in high contrast, and off in
  reduced motion if that turns out to matter.
- A ghost is your own best run on that seed, only on your device. Other people's
  ghosts would need the server and are out of scope.
- Needs SEMTR-18 and SEMTR-19 or SEMTR-20.

## [P3] SEMTR-30: Stats screen

- Count, per device, in `localStorage` (`wheelrun-stats`): runs, total distance,
  best score, and what ended each run, by obstacle kind ("killed by pigeon: 12").
  `hit()` only answers yes or no today; it has to say which obstacle.
- A screen to open from the start screen (key and touch), PT/EN. The names of the
  obstacles go into `TEXT` like every other text, with a funny line per kind,
  in the tone of the game-over phrases.
- A way to reset it. Nothing leaves the device.
- Counting a run when it ends, not when it starts, so a closed tab does not lose
  or double a run.

## [P3] SEMTR-31: Near-miss bonus

A few points for clearing an obstacle by a hair, with a small sound (SEMTR-13 has
the sound engine) and a "+5" that fades. It rewards risk.

- **Rules for the score first.** The score is `floor(dist / 25)`, the stages
  (night at 700, the car at 1000, the double hop) hang from it, and the server
  checks it against the fastest possible run (`scores.js`). Decide: the bonus is
  kept apart from `score()`, so the stages do not move, and the total is what is
  posted. Then `scores.js` must allow for it: obstacles cannot be closer than
  `speed * 0.85` px apart (see the gap in `spawn()`), so the bonus per second has
  a ceiling, and the server's limit grows by that ceiling. Change `scores.js` and
  `index.html` together, as `CLAUDE.md` says for the speed numbers.
- Define "by a hair" with a number (a margin in px between the boxes of `hit()`
  and the obstacle) and write why that number in a comment. It must be small
  enough that it is not given by accident, and generous enough to be possible at
  1100 px/s.
- The ghost (SEMTR-29) and the daily table compare totals, so they pick up the
  bonus for free; check that a run on the same seed still replays the same course.
- Better with SEMTR-26 (reduced motion): the "+5" must not rely on motion.

## [P4] SEMTR-32: Chair skins

Unlockable looks for the chair, saved locally, unlocked at score milestones.

- The game is line art in one ink colour, so a "skin" is a different drawing,
  not a colour: a sticker, a flag, a banner, a pennant on a stick, a bell. Start
  with 3 or 4.
- Unlocks come from the best score kept on the device (`wheelrun-best`). It can be
  faked by editing `localStorage`, and that is fine: it is only cosmetic.
- A way to choose one (start screen, key and touch), saved under `wheelrun-skin`.
- A skin must never change the collision boxes in `hit()` or the size on screen.
  It must read in both day and night and in high contrast.
- Announce an unlock on the game-over screen (a sound from the engine, a line in
  `TEXT`), like the double hop.

## [P3] SEMTR-33: Daily streak

Days in a row on which you played the daily course.

- Count a day when a daily run is finished (not just opened), by the Lisbon date
  that SEMTR-19 uses. Same day twice counts once. A missed day sets it back to 1.
- Local only, `wheelrun-streak`: the current streak and the longest.
- Shown on the start screen next to the daily choice, PT/EN. Keep the wording
  kind: a broken streak must not scold.
- Watch the time zone edge: the day changes at midnight in Lisbon whatever the
  device's own zone, and the clock changing (summer time) must not drop a day.
- Needs SEMTR-19.

## [P3] SEMTR-34: Visual cues for the sounds

For players who cannot hear, or play with the sound off (people play at work).

- Every sound in the `snd` table gets a matching visual, shown even when muted:
  a short caption or an icon near the cause (the pigeon, the poop, the unlock,
  the crash, the top 10). Decide a list first, one line per sound.
- An option (`wheelrun-cues`) to turn the cues on or off. Default: on when muted,
  off otherwise, which is the case that needs them most.
- Not just colour or flashing: no flashing faster than 3 times a second, and it
  must follow reduced motion (SEMTR-26) and high contrast.
- Captions in `TEXT`, PT/EN (for example "(arrulho)" and "(coo)").

## [P3] SEMTR-35: Gamepad support

- Use the browser Gamepad API: poll in `loop()`. A face button hops (and holding
  it is the higher hop, like holding the key), another does the pause, the
  d-pad and stick enter the initials.
- Go through `press()` and `release()`, so everything that works for the keyboard
  works the same, including the double hop.
- Check that a gamepad press unlocks the audio context (`press()` creates it;
  some browsers do not count a gamepad as a user gesture) and, if not, say so on
  screen once.
- Show on screen that a pad is connected. Do not pause on a disconnect without
  saying it.
- Test on at least one real controller (a standard mapping), and write what was
  and was not tested in the commit body.
- Better after SEMTR-24, which adds a real pause control.

## [P4] SEMTR-36: Weekly special course

A weekly seed with a twist: night all the time, only pigeons, and so on.

- The seed is the ISO week in Lisbon (`2026-W52`) plus a modifier chosen from a
  short list in a fixed order (so everyone gets the same one without a server).
- **A modifier may change the course, not the rate of points.** The server only
  knows the speed numbers and the score per distance (`scores.js`); a modifier
  that speeds the game up or changes the scoring would make real scores look
  impossible. Pool changes (only pigeons, no car) and a fixed night are fine.
- Every modifier must leave every obstacle passable at the speed where it first
  appears and at 1100 (see "Tests" in `CLAUDE.md`). Pigeons start at score 450,
  so "only pigeons" from the first second has to be checked at speed 290.
- Its own top 10 per week, like the daily one (SEMTR-21): the server accepts a
  weekly score only in its own week.
- Needs SEMTR-18, SEMTR-19, SEMTR-21 and SEMTR-22.

## [P2] SEMTR-37: Seasonal theme system

A way to dress the game for a date, without touching the game. Christmas
(SEMTR-38) is the first theme.

- A theme is a set of drawing overrides (chair accessory, background details,
  obstacle looks, an optional sound) chosen by a date range in Lisbon time
  (`Europe/Lisbon`, like the daily course), so everyone sees the same theme on
  the same day.
- `?theme=<name>` forces a theme and `?theme=none` turns it off, for testing and
  for anyone who does not want it. Add a toggle on screen if `?theme` is too
  hidden, saved under `wheelrun-theme`.
- **Cosmetic only.** A theme never changes `hit()`, the sizes in `KINDS`, the
  spawn rules, the score, or the seed: the course and the daily table stay the
  same under any theme. Draw with `Math.random()` only, never the course
  generator from SEMTR-18, or the theme would change the course.
- Must read in day, night and high contrast, and anything that moves (snow)
  follows reduced motion (SEMTR-26).
- Later themes are cheap once this exists (Carnaval, Santos Populares, 25 de
  Abril, Halloween, New Year); not part of this task.
- Needs nothing, but is easier after SEMTR-18 (to check the course is the same
  with and without a theme).

## [P2] SEMTR-38: Christmas theme

The first seasonal theme, on the system from SEMTR-37. Window: 1 December to
6 January.

- A Santa hat on the chair, snow falling and a few flakes on the ground line,
  presents instead of the curbs and bins, a hat on the pigeon. Each keeps the
  size and collision box of what it replaces.
- A short bell jingle on the hop (synthesized in `snd`, no files), quiet like
  the rest: the master gain stays at 0.18.
- The game-over phrases and the title keep their tone; one Christmas line is
  fine ("FELIZ NATAL!" / "MERRY CHRISTMAS!") in `TEXT`, PT/EN.
- Check every obstacle is still passable at 290 and at 1100 (see "Tests" in
  `CLAUDE.md`), and that a run on the same seed has the same obstacles with the
  theme on and off.
- **Timing:** it is 22 December 2026. If it should be live this year, build a
  small version first (hat, snow, jingle) and release it, since only a release
  deploys; otherwise it waits for next December.

## [P2] SEMTR-39: Store more about each score

Today `sem_travoes.scores` has `initials`, `score` and `created_at`, so a strange
score says nothing about where it came from.

- New columns, all allowed to be empty (older rows have none): `country` (two
  letters, from Cloudflare's `CF-IPCountry` header), `ip`, and `duration_s`, the
  seconds between the start of the run and the post, measured by the server.
  `created_at` already is the time of the score.
- Everything comes from the server's side of the request, never from the body.
- **An IP address is personal data (GDPR).** It is there to tell who is behind a
  fake score, so it does not need to last: erase it after 30 days, never send it
  to the browser, never log it, and tell players in a short notice in the game.
- The API answers stay as they are: initials, score and date.
- Only the top 10 is stored, so only those scores get the extra fields.
- Check with `pg-mem`: an old table gets the columns, the fields are filled in,
  and an old address is erased while the score stays.
