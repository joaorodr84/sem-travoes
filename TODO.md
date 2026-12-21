# sem-travoes TODO

The active backlog. Every item carries a `SEMTR-<n>` ID registered in
[TASKS.md](TASKS.md), and leaves this file in the commit that closes it.
Priorities run from `[P1]` (do next) to `[P4]` (parked).

- **SEMTR-2 [P2] Remove the test level and other test leftovers.** The test
  button, the one-off wipe of saved scores (`wheelrun-reset-1`) and the
  `window.__t` debug hooks. Wait until testing is over. The hooks also let
  anyone fake a score, so this comes before SEMTR-4.
- **SEMTR-3 [P2] Host the game.** Cloudflare was proposed, for example on a
  subdomain of deficientezinho.pt. Not decided.
- **SEMTR-4 [P3] Shared high scores in a database.** Proposed: a Cloudflare
  Worker with D1. Needs basic checks against impossible scores and a filter for
  offensive initials. Store only initials, score and date.
