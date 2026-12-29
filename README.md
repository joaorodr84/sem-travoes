# Sem Travões · No Brakes

Deficientezinho rolls down a street that was not built for him, faster and
faster. A one-button endless runner in the style of Chrome's offline dinosaur
game.

**Play:** open `index.html` in a browser. No install, no build step. Online:
https://jogar.deficientezinho.pt/sem-travoes

## Logo and favicon

In [brand/](brand): the logo in four versions (grey on light, inverted, grey and
white on transparent) as SVG and 1024 px PNG, and the favicon. The 16 px favicon
is a simpler drawing. `index.html` carries the 16 and 32 px PNGs inline, so a new
favicon has to be pasted there too.

## Controls

| Input | Action |
| --- | --- |
| `Space` / `↑` / `Enter` / tap | Hop (hold for a higher hop) |
| Same again in mid-air | Second hop, from 1000 m |
| `P`, or the pause icon | Pause; resuming counts 3, 2, 1 |
| `M` | Sound on or off (also the speaker in the top left corner: click or tap it) |
| `C` | High contrast on or off (also the half-filled circle next to the speaker) |

A controller works too: any face button hops, a middle button pauses, and the
d-pad picks the initials.

**Opções / Options**, under the game: assist mode (half the top speed, scores stay
on the device), a hop that is always high, less motion, captions for the sounds,
your own keys and the seasonal theme.

On a phone or tablet the game turns with the screen. If the screen does not rotate
(rotation lock, or a link opened inside another app), **Na horizontal / Sideways**
under the game turns it.

On the initials screen: type, or use the arrows (or tap the triangles), then
`Enter` or **OK**. Saving is optional: **Não guardar / Don't save** under the game,
`Esc` or a controller's middle button leaves the score out of every table and sends nothing.

Online, the top 10 is shared by everyone. Offline, or opened as a file, the game
keeps a top 10 in the browser instead, and the daily and weekly courses are
replaced by free runs.

## High contrast

Pure black on white (white on black if the system is dark), with the faint clouds
and ground specks made much easier to see and every line drawn thicker. It starts
on if the system asks for more contrast, and the choice is remembered.

## Sound

Every sound is made in the browser with the Web Audio API, so there are no sound
files. The game is quiet until the first hop, because browsers only allow sound
after a key press or a tap. The choice to mute is remembered.

With the sound off, captions under the street say what would be heard.

There is a sound for the hop, the double hop, crashing, the double hop
becoming available at 1000 m, a pigeon coming into view, a pigeon pooping (and
the poop landing), typing initials, saving them, and getting into the top 10.

## The run

| From | What happens |
| --- | --- |
| 0 m | Curbs, cones, bins, stairs |
| 150 m | Shopping carts |
| 300 m | Double cones |
| 450 m | Pigeons |
| 700 m | First night; day and night then swap every 300 m |
| 1000 m | Double hop; after 8 more obstacles, the first parked car |

Speed starts at 290 and rises by 7 per second, up to 1100 (800 on narrow
screens).

Pigeons fly 40% faster than the street: about 33% low (hop), 33% in the middle
(hold to hop) and 34% high (stay down). 14% of all pigeons are high ones that
drop a poop: pass under the bird, then hop the poop. The things people say show
up on the game over screen.

Clearing an obstacle with 10 px or less to spare is worth 5 points.

## Extras

- **Ghost:** your best run on the same course, drawn faintly, with a flag where it
  ended.
- **Estatísticas / Statistics:** runs, distance, best run, days in a row and what
  ended each run.
- **Chair decorations:** a bell (300 m), a pennant (700 m), a star on the wheel
  (1200 m) and a scarf (2000 m).

All of it stays in the browser.

## Language

European Portuguese (default) or English, switched with the button under the
game and remembered in the browser.

## Courses

| Button | Course | Table |
| --- | --- | --- |
| Do dia / Daily | The same for everybody until midnight in Portugal | Top 10 of the day |
| Da semana / Weekly | The same for a week, with a twist | Top 10 of the week |
| Livre / Free run | A new one every time | All time |

The daily and weekly courses come from the server, which gives them out only once
they have started, so tomorrow's cannot be practised. Without a connection the
game starts a free run and says so.

`?seed=<text>` at the end of the address (up to 32 letters, digits and `-`) starts
that course; the share button makes such a link. It counts for the all-time table,
unless it is today's or this week's course. A link to a future date is ignored.

## Themes

Christmas, from 1 December to 6 January. `?theme=natal` shows it at any time and
`?theme=none` turns it off.

## High scores

Top 10 with three initials (a space is allowed). A score sent to the server keeps
the initials, score, date, course, country, run time and, for 30 days, the IP
address.
