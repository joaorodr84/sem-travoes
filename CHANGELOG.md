# Changelog

Notable changes to Sem Travões, newest first. Entries describe what the game
does now, not how it was built.

## [Unreleased]

### Added

- A "Na horizontal" button on phones and tablets held upright. It turns the game on
  its side even when the device's rotation is locked or an app's own browser
  never rotates, and the choice is remembered. On Android the game can also turn
  by itself when the phone does.
- Saving a high score is optional: "Don't save" on the initials screen (also `Esc`, or
  a controller's middle button) leaves it out of the table and sends nothing.

### Changed

- The game is larger on a phone held sideways and on tablets.
- Turning the device in the middle of a run pauses it.

### Fixed

- On small phones held sideways the buttons under the game were cut off.

## [1.4.0] - 2026-12-22

### Changed

- The daily and weekly courses can no longer be worked out in advance: the server
  gives each one out only once it has started, and a link to a future date is
  ignored. Today's and this week's courses are different from before.
- Scores and courses can only be reached through jogar.deficientezinho.pt, not
  through the hosting service's own address.
- Without a connection, or opened as a file, the daily and weekly courses are
  replaced by a free run, and the game says so.

## [1.3.0] - 2026-12-22

### Added

- The version number, at the bottom of the options panel.
- From 1 December to 6 January the game dresses for Christmas: a Santa hat,
  snow, presents instead of curbs and bins, hats on the pigeons and a small bell
  on each hop. The obstacles keep their size, and `?theme=none` at the end of the
  address turns it off.
- A daily course: everybody gets the same obstacles until midnight in Portugal,
  with its own top 10 and the time left until the next one. The buttons under the
  game choose between it, the weekly course and a free run, which is new every
  time and counts for the all-time table, as before.
- A weekly course with a twist (night all the way, only pigeons, road works or a
  shopping day) and its own top 10.
- A streak on the start screen: how many days in a row you finished a daily run.
- A share button on the high score screen. It sends your score and a link to the
  very same course, so a friend can try to beat you.
- A pause button on the screen, for phones, next to the contrast icon.
- An options panel, under the game, with:
  - an assist mode with half the top speed, whose scores stay on the device;
  - a hop that is always high, so nothing has to be held down;
  - less motion: clouds, ground and snow stand still and the screen does not turn
    to night. It starts on if the device asks for reduced motion;
  - captions for the sounds, shown by default when the sound is off;
  - a key of your choice to hop and another to pause;
  - the seasonal theme on or off.
- Screen readers read the menus, the results and the high score screens, and every
  button can be reached with the Tab key.
- The game can be played with a controller.
- Clearing an obstacle by a hair is worth 5 points.
- The ghost of your best run, drawn faintly, on the daily, weekly and shared
  courses, with a small flag where it ended. It can be turned off in the options.
- A statistics panel: runs, distance, best run, days in a row and what ended each
  run. It stays on the device and can be erased.
- Four decorations for the chair, unlocked at 300, 700, 1200 and 2000 m: a bell, a
  pennant, a star on the wheel and a scarf. Choose one in the options.
- An online high score also keeps the country, the length of the run and, for 30
  days, the IP address, to help spot cheating. None of it is shown to anyone in
  the game, and a notice on the initials screen says what is stored.

### Changed

- The start screen opens on the daily course instead of a free run. The game
  remembers the last choice.
- After a pause the game counts 3, 2, 1 before it moves again, so the tap that
  resumes is not a hop into an obstacle.

### Fixed

- Crashing while day turned to night left the screen stuck between the two.
- Letting go of any other key, or lifting a second finger, no longer cuts a high
  hop short.

## [1.2.0] - 2026-12-22

### Added

- The game has sound. The M key or the speaker in the top left corner of the screen mutes it, and the
  choice is remembered. There are sounds for:
  - the hop (including the automatic hop when the key is held down), the double
    hop;
  - crashing, and the double hop becoming available at 1000 m;
  - a pigeon coming into view, a pigeon pooping and the poop landing;
  - typing initials (a tick for each letter, a step when the cursor moves),
    saving them, and a buzz when they are refused;
  - a fanfare for getting into the top 10.
- The game has a high contrast mode: pure black on white (white on black in the
  dark theme), the faint clouds and ground specks become much clearer, every
  line is 1.5 times thicker and the help text is at full opacity. The
  half-filled circle on the screen, to the right of the speaker, or the C key
  switches it on and off, and the choice is remembered. With nothing saved, the
  game follows the device's "more contrast" setting.

### Changed

- Only the high pigeons fly faster than the street. The low and middle ones now
  move at street speed, like the other obstacles.

## [1.1.0] - 2026-12-22

### Added

- The browser tab shows Deficientezinho's head as the game's icon.
- The top 10 is shared by everybody who plays online. Offline, or when the
  server can't be reached, the game keeps showing the table saved in the
  browser.

### Changed

- Initials must be three letters or spaces, and offensive ones are refused.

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
- The game is online at jogar.deficientezinho.pt/sem-travoes, served by a
  small Node server on Railway.
