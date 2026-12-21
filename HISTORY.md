# Building Sem Travões

**Project report · 21 December 2026**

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
