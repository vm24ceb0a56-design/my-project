---
name: glow-and-gloss
description: The soft, expensive look of modern app promos as ready code - furry velvet with ripples travelling through it (olive or any colour), a banded blue-pink-red-orange glow that breathes behind a phone or logo, liquid glass rings that bend a page, photo or text, a near-black 3D phone with a white glare running along its metal edge and keys, a dark card whose border lights up from one corner, giant letters with colour running through them that melt at the foot, and a glass search pill with glowing type. Works on the user's own words, colours, logos, pictures and screen recordings, for film or live web pages. Use for app promos, product launches, hero sections and end cards, and whenever the user asks for "that glow", "the Lovable-ad glow", a fluffy or velvet texture, ripples, a metallic glare round a phone, or a more premium, tactile look, even if they only say the background is flat.
---

# Glow and gloss

Learned frame by frame from a showreel of app promos: https://www.instagram.com/reel/DhTd7PZidUb/ (all code here is our own).
Film: `demo/glow-and-gloss.mp4`, an invented app called "lullow" that uses every part. Source: `demo/main.js`, the best thing to copy from.

## Quick start

Copy `scripts/` into the project. No libraries; needs WebGL 2. Every effect draws one moment onto an ordinary 2D canvas, so they
mix with `drawImage`, text and each other. The same `t` always gives the same picture.

```js
import { velvet, aura, phoneEdge, grain } from './glow-and-gloss.js';
const g = canvas.getContext('2d');
function render(t) {
  g.fillStyle = '#020202'; g.fillRect(0, 0, 1920, 1080);
  aura(g, { t, shape: 'twin', size: 1000, y: 610, grow: Math.min(1, t / 1.5) });
  phoneEdge(g, { screen: videoOrPicture, light: -1.2 + t, tilt: [0, .3, 0], eye: [0, 0, 6] });
  grain(g, Math.round(t * 60));            // last: hides steps in dark glows
}
```

## The parts

| Function | Draws | Turn these |
|---|---|---|
| `velvet(g, {...})` | Short fur, about 65,000 separate strands per tile, with a spiral of waves moving outward | `color` (one `#rrggbb`, or six tones), `gap` between waves, `speed`, `spiral` 0 = closed rings, `zoom`, `fur`, `x`, `y` |
| `aura(g, {...})` | Breathing bands of glow around any outline | `shape`: heart, twin, arch, circle, rounded, phone; or your own name + `draw: fromPicture(logo)`. `stops`: SUNSET, LAGOON, DUSK or yours. `grow` 0..1, `reach`, `to` + `blend` to melt into another shape |
| `ripple(g, picture, {...})` | Liquid rings bending what is under them | `drops: [{x, y, at, power}]`, `bend`, `next` (a second picture opens inside the first ring), `dark: true` over dark pictures |
| `phoneEdge(g, {...})` | A plain near-black phone in 3D | `screen`, `wake` 0..1, `light` -1.. 1 = where the glare sits on the phone, `tilt`, `eye`, `look`, `fov`, `strip`, `wall`, `tint` |
| `edgeCard(g, {...})` | Dark card lit from one spot on its border | `light`: tl, tr, br, bl, or 0..1 to run round the border. `color`, `hot`, `power`. Draw the content on top |
| `letterFlow(g, {...})` | Colour bands running through letters or a logo, melting at the foot | `text` + `font`, or `draw(s)`. `flow` in turns, `melt` 0..1, `foot`, `fall`, `sag`, `stops`: MEADOW, LAKE, EMBER |
| `glassPill`, `typed` | Search pill that blurs what is behind it; newest letters glow | `typed(g, text, n)`: `n` = letters typed so far, fractions allowed |
| `grain(g, frame)` | Fine moving noise over the finished frame | Call it last |
| `live(canvas, draw)` | Runs a drawing on a web page | See below |

**User's own material.** A photo or logo: load it into an `Image` and `await img.decode()`. A screen recording: seek a `<video>` to the time, wait
for `seeked`, then pass it as `screen` (shape 0.456 : 0.974) or draw it into the canvas given to `ripple`. A logo outline for `aura` needs a
transparent background. Give each outline its own `shape` name: it is worked out once and kept under that name.

## Measured in the reference (1280x720, about 24 fps)

| What | Frames | Numbers |
|---|---|---|
| Letter colours | 0-39 | `#beeb3b` `#95df7c` `#b0e4b2` `#4acd2b` `#5bce92` `#75d1c5` `#d7ee63`; the green band climbs from y 472 to 334 in 19 frames, faster and faster |
| Melting foot | 40-91 | `#53b8c5` at y 450 to `#d7eef0` at 710; blur grows downward and to the sides |
| Velvet | 123-164 | half the picture is darker than `#172011`; only 10% is brighter than `#464d29`; tips `#84874f` |
| Border light | 165-187 | a pill grows into a card in 10 frames, then the corner turns from red to white |
| Phone edge | 205-220 | black to near white `#dee6f6`, blue `#9abceb` leaking from the screen |
| Aura | 235-249 | from outside: `#022453` `#1b49a8` `#be6ad9` `#f061c2` `#e5315b` `#e52c0e` orange. It starts as a red ember; pink, then blue unfold after. 730 px wide at frame 236, 1160 at 243 |
| Rings | 397-424 | trough `#b8cffc`, crest `#dde2f3`; soft swells 60-80 px wide, brighter on the right |

## Why it works

- **One light, one side.** Every surface is lit from the upper left. Keep `light`, card corner and picture shading on the same side.
- **Soft next to hard.** Fur and glow need one crisp line beside them: a glass rim, a phone edge, a word.
- **Glare is a reflection.** The phone hangs a strip lamp where the edge mirrors it to the camera. Move `light` slowly; never draw a white line on top.
- **Each shot becomes the next.** The dot of the i falls and opens the velvet; the pill grows into the card; the card turns edge-on and is a phone.

## Mistakes to avoid

- `velvet` full screen at full strength with text straight on it: put text in a `glassPill`, or lower `amount`.
- Rings with `bend` over 30: letters fold over themselves and cannot be read.
- `ripple` over a dark picture without `dark: true`: swells turn grey and look like metal.
- `aura` at full `grow` from the first frame. The opening from ember to blue is the effect.
- Two loud parts at once. Aura or velvet, not both.
- Skipping `grain` on dark shots: compression shows rings.
- Calling an effect twice and keeping the canvas it used: all effects share one hidden canvas and copy to yours.

## Speed

Software rendering, 1920x1080: velvet about 1.4 s a frame, letters and rings about 1 s, phone 0.3-0.8 s, aura (half size by default) and card about 0.5 s.
With other jobs sharing four cores, frames that combine velvet, letters and rings took up to 14 s. A graphics card is far faster. `scale` renders smaller and enlarges: .5 is invisible for `aura`,
.7 is fine for moving velvet, and keep the phone at 1.5 for clean edges.

## Live on a web page

```js
const stop = live(canvas, (g, t, k) => velvet(g, { t, scale: .7 * k }), { still: 1.5 }); // stop() when the component goes away
```

`live` draws only while visible, caps the pixel count, lowers `k` on slow machines, and for visitors who ask for **reduced motion** paints one
still picture (the moment `still`) and stops. Give the element a CSS background close to the effect, so browsers without WebGL 2 still
look right (wrap the first call in `try`), mark a decorative canvas `aria-hidden="true"`, and keep real text in HTML above it. Example: `demo/live.html`.

## Check

Serve this folder and open `demo/index.html` (`python3 -m http.server`). For film: stills at the start, middle and end of every hand-over, then
score key frames with `frame-check`, then scan the mp4 for flashes. Look at the aura at 200% for steps, and at one second of velvet:
the strands must stand still while the waves pass through them.
