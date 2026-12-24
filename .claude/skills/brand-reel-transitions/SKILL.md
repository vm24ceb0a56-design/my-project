---
name: brand-reel-transitions
description: Ready-made page transitions and type moves measured frame by frame from a brand-reveal reel - diagonal wipe, card push, whip pan, overtaking push, lights-first dissolve, page turn, block roll, iris, dot burst, logo window, tile-wall zoom, words rising from a line, and a word whose letters fall out of place, rock and snap straight. Canvas 2D, one small file, no dependencies. Use when building a brand reveal, logo film, mockup showcase, slideshow or product video in code, or when the user asks for "those transitions", "like the orange film", a whip pan, page turn, iris, push or jumbled letters.
---

# Brand reel transitions

Learned from the orange film (`brand-reveal-film/`), whose transitions the user approved ("you nailed almost all the transitions").
Code: `scripts/transitions.js`. Test page showing all of them: `demo/index.html` (serve this folder over http; `?t=2.5` holds one moment).

## Use

```js
import { TRANSITIONS, play, blurred, wall, WALL, windowIn, riseWords, jumble } from './transitions.js';
// a and b: pages as 1920x1080 canvases or images. f: 30 fps frames since the transition began (fractions are fine at 60 fps).
play(ctx, TRANSITIONS.whipLeft, a, b, f);
```

For the final render use `playFine` instead of `play`: 16 sub-frames show stepped copies of small type in a whip pan, 160 smear it
smoothly. It takes a second or two per frame, only during the transition.

Copy `transitions.js` into the project. If a page moves by itself, draw its current moment into a canvas and pass that, so
nothing freezes during the hand-over. For a logo-shaped window: `{ len: 8, blur: .25, draw: windowIn(traceLogo, [px, py]) }`,
where the pin is a point inside the logo's solid part.

## Which one, when

| Name | Frames | What makes it work | Use it for |
|---|---|---|---|
| `wipe` | 6 | Soft slanted edge, bottom left to top right, fastest in the middle | Changing subject |
| `pushLeft`, `pushUp`, `pushRight` | 8 | New card slides over; the old one gives way only 8% | Colour cards, lists. Change direction each time |
| `whipLeft`, `whipRight` | 7 | Slow lift-off, one very fast frame, soft landing, blur along the move | Two mockups in the same mood |
| `overtake` | 7 | New page rises faster than the old one leaves | Phone to monitor |
| `dissolve`, `dissolveNight` | 4 | Lights arrive before darks, while the page grows the last 8% | Photos. `Night` between two dark pages |
| `turn` | 6 | Old page swings at the viewer, next lands left edge first | One surprise per film |
| `roll` | 6 | Two faces of a block roll upward | One surprise per film |
| `iris` | 6 | Three frames of almost nothing, then all at once | From a detail to a clean layout |
| `burst` | 5 | A hot rim runs ahead of the new page | Slogan into colour |
| `window` | 8 | The logo itself grows into the next scene | Pattern into the first mockup |
| `wall` | 15 | A tilted wall drifts, then one tile takes over while the tilt unwinds | Into the end card |
| `riseWords` | 6 per word | Words rise out of an invisible line, one frame apart | Headlines |
| `jumble` | your choice | Letters land crooked and **keep rocking** until they snap straight in 4 frames | One word that means mess |

## Rules

1. **Fast in the middle, long soft landing.** Half the distance goes by in one or two frames; the last 5% takes three.
2. **Nothing rests.** Pages drift slowly between transitions, and anything held out of place keeps moving. The first version of
   the crooked letters froze after landing and the user noticed: they swing about 14 frames per loop, 5-9 px and 7-9 degrees,
   each letter at a different point in its swing.
3. **Blur fades in and out.** Never open or close the shutter between two frames. `play` handles this.
4. **Do not repeat a transition back to back.** Alternate directions, and keep `turn`, `roll` and `burst` rare.
5. **Hold 24-26 frames** on a mockup, less on a colour card.
6. **Tilted screens are not rotated rectangles.** Measure all four corners in the reference and draw into that shape. A small
   rotation looked wrong next to the reel, whose screen sides ran about 25 degrees off vertical.

## Check

Tile the frames of each transition (one row each) and look for a jump, a blur that pops, or an uncovered edge. Compare with
the reference on consecutive frames, not only at the start and end. At most three bright flashes in any second.
