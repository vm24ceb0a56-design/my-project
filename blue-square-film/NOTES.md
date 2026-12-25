# Blue square film

A code rebuild of a 31.2 s agency reel (https://www.instagram.com/reel/DgaOSUrxleG/). One blue square carries every transition.
Canvas 2D, 1080x1920, 60 fps, 1872 frames. All positions in the code are in the reference's own units (720x1280), all times are reference frames at 30 fps.

## Files

| File | What it does |
|---|---|
| `square.js` | the reusable square: path, stretch, ring, liquid, dot of an i, full stop, multiply, shutter |
| `data.js` | measured tables: square path, liquid surface, wall travel |
| `copy.js` | every word and where it sits; bends the square's path to fit our words |
| `type.js`, `fonts.js`, `kit.js` | letter by letter type, fonts (all OFL), easing and drawing helpers |
| `intro.js` `clients.js` `carousel.js` `funnel.js` `grid.js` `wall.js` `outro.js` | the scenes, in order |
| `logos.js` | 14 invented client marks |
| `shops.js` | the 17 invented shops: names, colours, words, prices, what they sell. Change a shop here |
| `stores.js`, `cards.js` | eight board arrangements, and the cards they are made of (hero, split, close, duo, row, story, badge, quote, list ...) |
| `products.js`, `goods.js`, `sets.js` | drawn products, and backdrops shaded per pixel (fabric, water, stone, marble, sand, hills, wood, a laid table) |
| `time.js` | the slow cut: one table of speeds |
| `main.js`, `index.html` | which scene owns which frame; shutter; page |

Change the agency name in `copy.js` (`NAME`, `URL`). It is fitted to measured widths, so 6 to 8 letters look best.

## square.js for another film

```js
const sq = createSquare({ keys: [[0, 100, 900, 40], [12, 300, 400, 40], [24, 520, 900, 40]], color: '#224ffe', stretch: .35 });
const expose = shutter(src, dst, 1080, 1920);          // src: 2d context with willReadFrequently, dst: visible context
expose(f, 20, (k) => { drawScene(k); sq.ring(src, k); sq.draw(src, k); });
```

- **Path**: keys are `[frame, x, y, side, stretch]`. A monotone cubic runs through them: it never overshoots a key, and size is interpolated in log so a jump from 30 to 2600 grows evenly.
- **Cut**: write two keys on the same frame. The path ends at the first and starts again at the second; with the shutter, the blended frame then shows two separate squares, as in the reference.
- **Stretch**: here it comes from measured keys (squash on landing up to 1.27 x .79). For new films set `stretch` and it lengthens along the travel, area kept.
- **Blur**: `shutter` averages many drawings over .55 of a reference frame. That length was measured from the smears. Still frames are drawn once.
- **Ring**: a thin circle that repeats the square's place from 3 frames ago, radius 1.7 x its side.
- **Liquid**: `liquid` fills a bowl up to `surface(u)`. `slosh(level, drops)` makes a surface for new films; this film uses the measured one.
- **Words**: `dotOfI(line, letter, baseline, side)` and `fullStop(line, baseline, side)` give the exact place to land. Set the word with a dotless ı.
- **Multiply**: `multiply(f, stages, first, w, h)` doubles the count along x, y or both; copies slide apart with 1 - exp(-1.65 dt).

To use a client's logo: put the logo in place of a mark in `logos.js` and give the point where the square belongs in `REST` (`clients.js`).

## Measured timeline (frames at 30 fps)

| Frames | Scene | Motion and hand-over |
|---|---|---|
| 0-57 | "1,500+", liquid in the last zero | drops appear at 6, 21, 36 (y 163), fall at about 12 units per frame squared, hit at 15, 30, 45; level 614 to 598, 577, 565 |
| 58-69 | camera falls into the zero | zoom about (490, 622.5), log scale .05 to 3.6; blue floods the screen |
| 70-76 | flood closes into the square | side 700, 222, 85, 51, 41.5, then swells to 49.7 at (359, 532) |
| 77-97 | "Hi" | rises 357, 143, 42, 5, 0 under the square, which is its dot and bounces on the stem |
| 98-146 | "Hi, we're / Parapet / Agency" | "Hi" rises and shrinks about its own middle first (98.5-100), then slides left (100-101.5), see `SHRINK`; letters rise .6 frame apart; square ends both lines |
| 147-150 | words let go | letters rise, tilt and fade, .22 frame apart; hard cut at 150 |
| 150-180 | "We design / Premium stores" | "design" drafted as a dotted outline, filled at 156-158; square dots both i's, then ends the line |
| 181-193 | fold into the heading | "stores" slides right first; everything reaches the top by 189; square dives to the first mark |
| 194-288 | 14 client marks | cuts at 194, 217, 224, 232, 239, 247, 255, 258.5, 262, 266, 270, 273.5, 277, 285; the square winds up for up to a frame, then is cut to its new place with the logo (two keys on one frame in `data.js`); its one real arc is 243.5-244.5; guide lines around it |
| 289-303 | square opens as a card | side 59, 223, 322, settles at 290.5 with the name |
| 304-316 | card closes | breathes to 319, then 280, 177, 111, 80; slides to x 400 |
| 317-320 | light to dark | a dark frame grows from behind the square and takes the screen |
| 320-373 | shop boards slide | boards rise; slides at 328.4, 336, 343.9, 351.45, 359, pitch 585; share done .18, .53, .755, .885, .955, 1 at 0, 1, 2, 3, 4, 5.5 frames (`PUSH`); square pulses as the full stop |
| 374-422 | shop boards snap | cuts at 374.3, 381.6, 389.1, 396.7, 404.3, 411.8, 419.5; each larger, 563 to 720 wide |
| 423-431 | board collapses into the square | scale .965, .89, .745, .5, .1; heading leaves upwards |
| 432-472 | "We run the full funnel" | square hops over the letters, ends on the l |
| 473-479 | fold into the heading | the word shoots up; square whips over the top |
| 480-598 | advertise, retain, rank, manage, grow | words enter at 479.9, 509.9, 532.4, 554.8, 576.5; each shrinks into the list as one piece, right end a little behind; square bounces every 8 frames |
| 599-601 | list leaves | upper lines first; square falls to (359, 959) |
| 602-668 | the square multiplies | splits at 608, 616, 623, 631, 638, 646, 653, 661, 669; 2 to 512 |
| 669-720 | "1,500+" field | 2048 cells; rings travel about 50 units a frame from the square's landings; the second is born at 709.5 and grows from .8 to 3.5 units of extra cell side (`FORCE`, `FRONT`) |
| 721-729 | field opens | cells jump to 19.7 at 721, the ring's band is solid, a light patch sits round the square until 723; cells then shrink from the middle outwards and show the wall |
| 730-832 | the wall | 12 degrees; middle column up, outer ones down in short pushes every 15, later 7 frames; two lines of text |
| 833-836 | wall closes | boards shrink in place, one after another |
| 837-893 | the name is typed | letters at 841, 848.5, 856, 863.5, 871, 878.6, 886; square steps along as full stop |
| 894-906 | last lines | square jumps to 35; services at 896, address at 898.3 |
| 907-917 | text sinks and fades | square moves to (491, 622), waits, then floods the screen |
| 918-935 | camera leaves the zero | log scale 4.4 to 0; the liquid's edge is read off the screen, straight above the middle at 918 46, 919 82, 920 308, 921 439, 922 514 (`EDGE`); the last frame meets frame 0, so the film loops |

Colours: light #f0edf3, blue #224ffe, dark #0e0b11, cells #d7d4da.

The shutter draws 20 pictures per frame, 44 where something crosses a large part of the screen (`BUSY` in `main.js`).

## Two speeds

- `index.html`: the reference's own speed, 31.2 s (`blue-square-film.mp4`).
- `index.html?slow`: everything after the opening is slowed so each change can be followed, 65.8 s (`blue-square-film-slow.mp4`).

`time.js` holds the slow cut: `SPEEDS` lists, from which reference frame on, what share of the original speed the film runs at. Change one line to change one scene.
Speed changes are spread over 4 reference frames, so nothing jerks. The shutter and the ring's delay follow the speed, so slow moves are sharp, not smeared.
In the slow cut only, the field's jump to full cells (719.9-721.4) and the liquid coming into view (917.6-919) are eased instead of cut.
`window.timeOf(frame)` gives the second at which a reference frame appears.

| Slow cut, seconds | Scene |
|---|---|
| 0.0-1.9 | "1,500+" fills, original speed |
| 1.9-3.9 | fall into the zero, flood closes into the square |
| 3.9-8.4 | "Hi", first line, name; words let go |
| 8.4-11.2 | "We design premium stores", fold into the heading |
| 11.2-21.0 | 14 client marks |
| 21.0-23.7 | card with the name, closes, light turns to dark |
| 23.7-28.4 | shop boards slide (24.5, 25.2, 25.9, 26.6, 27.3) |
| 28.4-33.3 | shop boards snap (28.4, 29.1, 29.7, 30.4, 31.1, 31.7, 32.4), the last collapses into the square |
| 33.3-36.5 | "We run the full funnel", fold into the heading |
| 36.5-45.4 | advertise, retain, rank, manage, grow; list leaves |
| 45.4-50.4 | the square multiplies |
| 50.4-54.3 | "1,500+" field, rings, field opens |
| 54.3-59.2 | the wall, closes from 58.4 |
| 59.2-63.8 | the name is typed, last lines, text sinks, flood |
| 63.8-65.8 | camera leaves the zero, meets the first frame |

## Render

Any renderer that calls `window.render(t)` after `window.READY` works. In this repo: `.claude/skills/reel-replicate/scripts/render.mjs <this folder> <out> 60 2`, then ffmpeg. Say how the JPEG frames are coded, otherwise every colour lands 2 to 3 codes too dark:

`-vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p" -c:v libx264 -crf 16 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -an`

Flat colours in the file then read Y 221, 86, 27 (reference 222, 88, 28).
