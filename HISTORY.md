# Building Sem Travões

**Project report · 22 December 2026**

This is not [CHANGELOG.md](CHANGELOG.md): it is the engineering story, grouped
by era.

## Era 1: From the dinosaur game to the first version

*In plain words: the idea of the offline dinosaur game became a playable
wheelchair runner.*

- The game was built and tuned outside this repository, then imported whole in
  its first commit, so the git history starts at the finished first version.
- The name went through several candidates before "Sem Travões".
- Balloons went by too fast to read, even drifting at half speed, so pigeons
  replaced them and the phrases stayed on the game over screen.
- At the speed of the street a pigeon and its poop would reach the player
  together, so every pigeon flies 40% faster.
- The car grows with speed (about a third of it), because a fixed length could
  be cleared with a single hop once the game got fast.
- The test level, the one-off score wipe and the `window.__t` debug hooks were
  removed, so nobody can fake a score from the console before shared high scores.
- Not yet checked: how hard the tall two-line balloons are for real players, and
  play on a phone held sideways.

## Era 2: Hosting

*In plain words: the game gets a web address, served by a small Node server
on Railway.*

- Railway runs a process, so a dependency-free `server.js` serves `index.html`
  at `/` and `/index.html`, answers `/healthz` for Railway's healthcheck, and
  returns 404 elsewhere and 405 for anything but GET and HEAD. Responses are
  `no-cache`, so a redeploy shows at once.
- Railway was chosen over Cloudflare Pages or a Worker because the owner's
  website is already on Railway, and shared high scores (SEMTR-4) will add an
  API and Postgres to this same server.
- Copying the game into the website repository was rejected: two copies and
  coupled deploys.
- Checked locally: `/` returned 200 with 18206 bytes, the same as
  `index.html`, `/healthz` 200, `/x` 404 and a POST 405.
- Not yet done: creating the Railway service, the custom domain
  `sem-travoes.deficientezinho.pt` and its Cloudflare CNAME, which the owner
  does by hand.
- The address became https://jogar.deficientezinho.pt/sem-travoes, served
  through a Cloudflare Worker named `jogar` that forwards each `/<game>` path to
  that game's Railway service.

- The top 10 became shared through a Postgres on Railway. `server.js` serves the
  page and the API, `db.js` holds the only SQL and `scores.js` the rules. Only the
  top 10 is ever stored, so the table cannot grow. A score needs a signed
  single-use run token issued at the start of the run, and must be possible in the
  time since then. That stops invented scores, not someone who plays or waits out
  the real time. Initials are 3 letters or spaces, with a blocklist.
- Rejected: one shared scores table with a game column (games rank differently),
  a database per game (cost), Cloudflare D1 (the owner is on Railway), storing
  every submitted score (growth) and trusting the client.
- The game never waits for the network and keeps its local top 10 as fallback.
- Checked with an in-memory Postgres (pg-mem) and an end-to-end run in jsdom.
  Not yet checked: a real Postgres, a real browser, the Cloudflare Worker
  (`CF-Connecting-IP` and POST bodies through it), and the Railway database and
  variables, which the owner creates by hand.

## Era 3: A face for the game

*In plain words: the game gets a logo and a browser tab icon.*

- The logo is the game's own character, without a word mark; the favicon is just
  his head, with a simpler drawing at 16 px.

## Era 4: Fairer pigeons

*In plain words: only the pigeons that drop a poop, and the high ones that just
pass, fly faster than the street.*

- Every pigeon used to fly at 1.4x the street speed. Now only the high ones keep
  that factor, because the poop mechanic relies on the faster bird leaving the
  poop behind; low and middle pigeons move at street speed.
- The middle pigeon (top at 44, needs y>=42, about 0.45 s in the air, so 496 px
  at the top speed of 1100 against 82 px to clear) stays passable at the top
  speed and at the speed where pigeons first appear (score 450).
- Checked: the script parses. Not yet checked: play in a browser.

## Era 5: Sound

*In plain words: the game, which was silent, gets sound effects and a way to
turn them off.*

- The sound is synthesized with the Web Audio API inside `index.html` (`audio()`,
  `tone()` and a `snd` table) instead of sound files, so the game stays one file
  with nothing to load or host. The `AudioContext` is created in `press()`
  because browsers refuse audio before a gesture. The master gain is 0.18 so it
  is quiet at work.
- The first sound is the hop: a 120 ms square blip sliding from 330 to 660 Hz,
  also played on the automatic re-hop when the key is held at landing.
- Mute is the `M` key and a button under the game (Portuguese and English
  labels), saved under `wheelrun-muted`.
- Rejected: sound files (loading, hosting) and a music loop (it fights with the
  effects and is annoying in an endless runner).
- Checked with a headless harness that stubs the DOM and a recording
  `AudioContext`: the hop makes one oscillator, `M` mutes and saves `1`,
  unmuting plays a blip and saves `0`, and hopping while muted makes none. Not
  yet checked by ear in a real browser.
- SEMTR-13 added the rest of the sounds in the same `snd` table, with a `noise()`
  helper for low-passed noise bursts and `melody()` for note runs: double hop,
  landing (scaled by landing speed, silent below 200 px/s), crash, the unlock
  arpeggio at score 1000, the pigeon coo (when it comes into view, higher and
  quicker for the fast ones), the poop squelch and plop, the initials ticks,
  confirm and refusal buzz, and the top 10 arpeggio. Checked with the same
  headless harness (each sound fires once, in the right order); not yet judged
  by ear in a real browser, so loudness and taste are unchecked.
- SEMTR-14 removed the landing sound again: the owner listened to it and did not
  like it, so the `land` entry and its call are gone and the hop on a held key
  is unchanged. Checked with the same headless harness; not judged by ear.
- SEMTR-15 moved the sound switch from an HTML button under the game onto the
  canvas as a speaker icon in the top left corner (two sound waves when on, an X
  when muted, drawn in the game's ink so it follows night mode). A tap on its
  56 x 40 px area only toggles the sound, in every state; `M` still works. Checked
  with the same headless harness; the look and position are not yet judged by eye.

## Era 6: Seeing the game

*In plain words: a high contrast mode for players with low vision.*

- The `--soft` colour (clouds, ground specks) was only about 2:1 against the
  background, hard to see with low vision.
- The new mode is pure black on white (white on black in the dark theme), with
  `--soft` at 7:1, every line 1.5x thicker and the help text at full opacity.
- The toggle is a half-filled circle icon on the canvas, right of the speaker,
  and the `C` key; it is saved under `wheelrun-contrast`, and with nothing saved
  it follows `prefers-contrast: more`.
- Rejected: a settings button (there are only two toggles) and colour-blind
  palettes (the game has no colour).
- Checked with headless Edge screenshots of the start screen in normal and forced
  contrast mode. Not yet checked: play through an obstacle at top speed.

## Era 7: The big backlog

*In plain words: the ideas session of 22 December gets built.*

- SEMTR-39 added the country, the IP address and the run time to each stored
  score, all taken from the server's side of the request. The address is personal
  data, so it is erased after 30 days, is never in an API answer and is announced
  under the game. Rejected: a hash of the address, which cannot be looked up or
  blocked. Checked with `pg-mem`. Not yet checked: that the `jogar` Worker passes
  `CF-IPCountry` on.
- SEMTR-18 made the course come from a seed: a separate mulberry32 generator,
  three values per obstacle whatever the pool, and obstacles placed by distance
  instead of by the frame they appear in. The first 200 obstacles are identical
  at 30, 60 and 144 fps and on a 390 px phone.
- SEMTR-37 and SEMTR-38 added seasonal themes and the first one, Christmas (1
  December to 6 January, Lisbon time). Cosmetic only. A search over press times
  found a way through every obstacle at the speed it first appears, at 290 and at
  1100; the tightest is the middle pigeon at 290, with 160 ms to press.
- SEMTR-19 to SEMTR-23, SEMTR-33 and SEMTR-36 gave the seed its uses: the daily
  and weekly courses, their own top 10 on the server, links to a course, the
  share button and the streak. The server's clock decides which course is open,
  with 15 minutes after midnight for a run that crosses it. The seed goes in the
  path of the API and not in a query string, because the live Worker was seen
  dropping the query when it redirects to add the final slash. Checked with
  `pg-mem` and by playing in headless Chrome against a stubbed API.
- SEMTR-25 to SEMTR-28 and SEMTR-34 made the game easier to play for more people:
  assist mode, reduced motion, screen reader and keyboard, one-tap hop and chosen
  keys, and captions for the sounds, in an options panel that is a plain
  `<dialog>`. The three icons are still drawn on the canvas, with a real button
  over each. A 2 s night fade for reduced motion was tried and rejected: halfway,
  everything is the same grey and the obstacles disappear, so it stays day.
- SEMTR-24 and SEMTR-35 are built (pause button, count of 3, 2, 1, touch fixes,
  controller support) and checked with emulated touch and a simulated pad. Both
  stay open until someone tries them on a real phone and a real controller.
- SEMTR-29 to SEMTR-32 added the ghost, the statistics, the near-miss bonus and the
  chair decorations. The ghost is one height every 12 px of street instead of
  samples in time: both runs have the same speed at the same point, so it is always
  level with the player. 10 px was chosen for the near miss by measuring: a 40 ms
  window at any speed, 1 random hop in 10 at 1100. The server's limit grew by the
  most the bonus can give (5 points every 0.85 s).
- SEMTR-41 closed the way to practise tomorrow's course by typing its date in the
  link: the obstacles now come from a key the server makes with its secret, and the
  date stays only as the course's name. A random id in the link was rejected,
  because the browser needs whatever builds the course.
- SEMTR-42 closed the way around the `jogar` Worker: the service has a public
  address of its own, where the IP and country headers could be made up and the
  rate limits dodged. The API now asks for a key that only the Worker has.
  Hiding the API from players was not possible: their browser has to call it.
- SEMTR-44 made saving a high score optional: "Don't save", Esc or a controller's
  middle button goes to the table without writing or sending anything, local table
  included, so there is one meaning of saving. Checked in headless Chrome from the
  file. Not checked: the server table, a real controller.
