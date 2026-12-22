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
