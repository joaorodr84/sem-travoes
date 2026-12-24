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
- Sideways (SEMTR-43): with the rotation lock off and on, and from a link opened inside
  Instagram or Facebook. On Android the game should turn by itself with the lock on.
- Initials by touch, and the share button opens the phone's own sheet.

## [P3] SEMTR-35: Gamepad support

Built and checked with a simulated pad: hop, pause, initials, connecting and
disconnecting. **Left: try one real controller**, and see whether a controller
button is enough to start the sound (if not, the game says so once).
