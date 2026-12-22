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

## Era 3: A face for the game

*In plain words: the game gets a logo and a browser tab icon.*

- The logo is the game's own character, without a word mark; the favicon is just
  his head, with a simpler drawing at 16 px.
