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

Built and checked in Chrome's touch emulation: short and long hops, the double hop
with two taps, a second finger, a finger that slides off or is cancelled, icons of
at least 44 px, rotation in the middle of a run, the pause icon and its count of 3,
2, 1. **Left: ten minutes on a real phone**, best an iPhone and an Android:

- A long press opens no menu and selects nothing; double tap and pinch do not zoom;
  pulling down does not reload the page.
- The sound works after the first tap, and the options panel scrolls.
- Initials by touch, and the share button opens the phone's own sheet.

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

## [P3] SEMTR-35: Gamepad support

Built and checked with a simulated pad: hop, pause, initials, connecting and
disconnecting. **Left: try one real controller**, and see whether a controller
button is enough to start the sound (if not, the game says so once).
