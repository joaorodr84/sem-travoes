# Sem Travões TODO

## Priorities

Every item below carries a `[P1]`–`[P4]` tag:

- **P1 — do next.** A measured cost or a known-broken thing that is
  already diagnosed; the work is scoped and the payoff is immediate.
- **P2 — queued.** Real value or real risk, but needs a decision made
  or a self-contained chunk of work first.
- **P3 — wanted, not urgent.** Features and cleanups worth building
  when there's room; nothing else depends on them.
- **P4 — parked.** Latent, speculative, or large-and-unscoped. Revisit
  when something forces the question.

Every item also carries a `SEMTR-<n>` ID, registered in [TASKS.md](TASKS.md).
The ID is claimed when the item is written and stays with it through the commit
that closes it; the priority changes, the ID never does.

## Backlog

- **[P2] `SEMTR-24`** — Check the touch controls and the pause. Built and checked
  in Chrome's touch emulation: short and long hops, the double hop with two taps,
  a second finger, a finger that slides off or is cancelled, icons of at least
  44 px, rotation in the middle of a run, the pause icon and its count of 3, 2, 1.
  **Left: ten minutes on a real phone**, best an iPhone and an Android:

  - A long press opens no menu and selects nothing; double tap and pinch do not
    zoom; pulling down does not reload the page.
  - The sound works after the first tap, and the options panel scrolls.
  - Sideways (SEMTR-43): with the rotation lock off and on, and from a link opened
    inside Instagram or Facebook. On Android the game should turn by itself with
    the lock on.
  - Initials by touch, and the share button opens the phone's own sheet.

- **[P3] `SEMTR-17`** — Promote the other games on the game-over screen. Instead
  of third-party ads (rejected: GDPR consent banner, a third-party script that can
  stutter a run, ad content next to the character that we do not control),
  cross-promote our own games.

  - On the game-over screen, show one random game from a short hardcoded list in
    `index.html`: name plus a one-line pitch, translated like the rest (PT/EN).
    Never during a run.
  - Links stay relative (`../<game>`, never `/<game>`), because the Worker strips
    the prefix. The paths must match the Worker's `GAMES` list.
  - Minimalist look, and it must work in high contrast mode.
  - Needs from the owner: which games to list, and their public paths
    (freecell-plus and sphinx are candidates, not confirmed).
  - Not in scope: a shared `games.json`; revisit if the list grows past a few
    games.

- **[P3] `SEMTR-35`** — Gamepad support. Built and checked with a simulated pad:
  hop, pause, initials, connecting and disconnecting. **Left: try one real
  controller**, and see whether a controller button is enough to start the sound
  (if not, the game says so once).

- **[P2] `SEMTR-45`** — Help and settings as their own screens, not pop-ups.
  Today the options panel is a `<dialog>` over the game. Find a better design:
  choosing help or settings swaps the whole view for that screen, with a close
  or back button to return to the game.

  - Design first (a sketch or short proposal for the owner to pick from), then build.
  - Keep what the `<dialog>` gave for free: focus moved in and returned on close,
    Escape to go back, screen reader labels. Keep the controls as HTML buttons.
  - Must work sideways (`layout()`, `--vw`/`--vh`, classes `narrow`, `tiny`, `short`),
    in high contrast, with `opt.calm`, and on a gamepad (SEMTR-35).
  - A run in progress should pause when the screen opens (see SEMTR-24).
  - **Follow-up:** find a similar layout for the flipstack game (`C:\Code\flipstack`)
    once the design here is settled. Register it in that project's own `TASKS.md`
    when we get to it.

- **[P2] `SEMTR-46`** — Separate the help information from the settings menu.
  Today both live in the same options panel. Split them into two places: settings
  (toggles and choices) and help (how to play, controls, rules), each reachable on
  its own.

  - Closely tied to SEMTR-45: that one decides how a screen opens and closes, this
    one decides what goes on which screen. Do SEMTR-45's design first, or together.
  - Both texts go in `TEXT`, in both languages.

- **[P3] `SEMTR-47`** — Export and import the player's information. Everything
  lives in this browser's `localStorage` (keys `wheelrun-*`), so a new phone, a
  cleared browser or another browser loses it. Let the player take it with them.
  **Scope still to agree with the owner. Open questions, to answer before building:**

  1. Do the settings (language, skin, contrast, keys, mute, and so on) and the
     saved initials go in, or only the stats and scores?
  2. A file you save and pick again, a code you copy and paste, or both? A file is
     easier to keep; a code is easier on a phone.
  3. On import: replace what is there, merge, or ask each time?

  Starting point:

  - What goes in: the stats (`wheelrun-stats`), streak, personal bests, local
    score tables, ghost runs and seeds played. Open question: the settings
    (language, skin, contrast, keys, mute, and so on) and the saved initials.
  - How: export to a file or a copy-paste code, import by choosing the file or
    pasting. A file is simpler to keep; a code is easier on a phone. Pick one or both.
  - Import must validate before it writes anything: a version field, known keys
    only, sane types and sizes. Ask before replacing existing data (replace or merge).
    Never trust the file: a pasted score table must not reach the shared top 10.
  - The shared top 10 is server side and out of scope; the file is for the
    player's own data, so it can be edited by hand and proves nothing.
  - Contains no IP address or other personal data beyond what the player typed.
  - Lives on the settings screen (SEMTR-45, SEMTR-46); texts in `TEXT`, in both
    languages; controls are HTML buttons.
