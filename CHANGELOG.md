# Changelog

Notable changes to Sem Travões, newest first. Entries describe what the game
does now, not how it was built.

## [Unreleased]

Open work is listed in [TODO.md](TODO.md).

## 2026-12-21

### Changed

- The whole game is in European Portuguese by default, with a button to switch
  to English.
- At 1000 m a notice at the top of the screen says, in Portuguese, that the
  double hop is now available.
- The up arrow and Enter also hop, besides Space and tap.
- Pigeons replace the flying speech balloons, which went by too fast to read.
  All fly 40% faster than the street,
  and some high ones drop a poop to hop after passing under them. The phrases now
  appear only on the game over screen.

### Added

- First playable version: a one-button runner with Deficientezinho in a
  wheelchair, hopping curbs, cones, bins, stairs, shopping carts and parked
  cars, with a double hop from 1000 m.
- A phrase people say, shown on each game over.
- Day and night, first at 700 m and then every 300 m.
- A top 10 with three initials, kept in the browser.
- The game gets an online address, sem-travoes.deficientezinho.pt, served by a
  small Node server meant to run on Railway. The service and the domain are not
  set up yet, so the address does not work for now.
