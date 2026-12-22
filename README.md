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
| `P` | Pause |
| `M` | Sound on or off (also the speaker in the top left corner: click or tap it) |
| `C` | High contrast on or off (also the half-filled circle next to the speaker) |

On the initials screen: type, or use the arrows (or tap the triangles), then
`Enter` or **OK**.

Online, the top 10 is shared by everyone. Offline, or opened as a file, the game
keeps a top 10 in the browser instead.

## High contrast

Pure black on white (white on black if the system is dark), with the faint clouds
and ground specks made much easier to see and every line drawn thicker. It starts
on if the system asks for more contrast, and the choice is remembered.

## Sound

Every sound is made in the browser with the Web Audio API, so there are no sound
files. The game is quiet until the first hop, because browsers only allow sound
after a key press or a tap. The choice to mute is remembered.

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

## Language

European Portuguese (default) or English, switched with the button under the
game and remembered in the browser.

## High scores

Top 10 with three initials (a space is allowed), stored in the player's own
browser. Test-level runs are not recorded.
