# Carry: shared-element transitions

A 29.5 s silent film (1080x1920, 60 fps) drawn in code. First a tap that cuts and loses the eye, then the same tap where the card, its picture and its name travel to the next page. A blue dot shows where the eye is.

Reference: a reel by "theglidestudio" (720x1280, 30 fps, 885 frames). Copied: layout, timing, curves, headlines. Own: shop name, products, pictures, texts on the page, logo, web address.

## Frames
Reference frame `f` is `t = f / 30`, so it is frame `2f` of this film. All times in the code are reference frames. Positions are in the reference's 720x1280 pixels, drawn at 1.5 times.

## Timeline (reference frames)
| Frames | What happens |
|---|---|
| 0-24 | "Tap." Dot arcs to the card (0.6 to 15), presses at 18 |
| 24-29 | Hard cut, a 4.2 frame dissolve. "Cut." A dashed outline stays where the card was |
| 29-80 | Dot wanders 34.4 to 78 and leaves its trail. "Lost." |
| 80-95 | Rewind: trail runs back 81.6 to 90, page cuts back. "Don't cut." |
| 95-129 | Same tap in slow motion, second cut 124.8 to 129.25 |
| 129-207 | Second trail 130.8 to 165, rest, "Carry." at 196 |
| 207-221 | Rewind |
| 221-272 | Dot goes to the stool card, then back to the lamp card (249 to 268.5) |
| 272-324 | Tap, focus ring, "1. The card becomes the page." |
| 324-378 | Card becomes page (323.4, 39 frames), rest |
| 378-420 | Dot to the back button, "2. Back goes back.", tap at 408 |
| 420-489 | Page becomes card (420, 36 frames), its outline lets go (455 to 471), rest |
| 489-532 | Dot to the menu button, "3. Menus start at their button.", tap at 528 |
| 532-567 | Menu grows out of the button (532.7, 24.2 frames), rest |
| 567-596 | Dot to the close sign, tap at 584, menu goes back (586.8, 18 frames) |
| 596-631 | Phone steps back to 72 % (595.8, 34.7 frames). "A site with a sense of place." |
| 631-766 | The whole loop in small: open 640.8 (24), back 680.4 (22.8), menu 718.7 (17), close 749.3 (15.2) |
| 766-787 | Phone fades, dot flies to the start of the logo. "Send it to your designer." |
| 787-832 | Dot writes the logo in one line |
| 832-885 | Dot hops onto the i, address appears, hold |

## What was measured
- **One curve carries everything:** `cubic-bezier(.65, 0, .35, 1)`. All edges of the card follow the same progress.
- **The hand-over:** the old header fades at progress .065 to .34, the old cards at .06 to .455 while shrinking 8 %. The new page starts at .563 and is full at .945, rising 30 px. Between them only the carried card is on screen.
- **The dot** moves on shallow arcs: control point 16 % of the distance to the side.
- **Menu:** the corner at the button stays put. The patch takes the button's colour and is dark after a fifth of the way. Lines slide in 24 px, one after another, from progress .39.
- **Text:** rises out of an edge on `cubic-bezier(.16, 1, .3, 1)` in 21 frames, leaves in 6.3.
- **How close it is:** on the finished film, the dot is on average 0.65 px from the reference over frames 0 to 766 (largest 3.1 px, on the fast part of the first trail). The top edge of the card stays within 0.6 px during both big card moves.

## Use it on your own screens
`carry.js` has no dependencies. Give it your own rectangles and drawing functions:

```js
import { during, carryCard, growMenu, arc, mix } from './carry.js';
const p = during(seconds, 1.0, 1.3);               // card to page in 1.3 s; for back use 1 - during(...)
carryCard(ctx, p, {
  from: { x: 254, y: 118, w: 219, h: 219, r: 26 }, // the picture on the list
  to:   { x: 0, y: 0, w: 492, h: 362, r: 0 },      // the same picture on the page
  oldPage: [{ fade: [.06, .455], shrink: true, paint: (c) => c.drawImage(listShot, 0, 0) }],
  newPage: [{ fade: [.563, .945], paint: (c) => c.drawImage(pageShot, 0, 0) }],
  picture: (c, r) => c.drawImage(photo, r.x, r.y, r.w, r.h),
  title: (c, p) => { c.font = `600 ${mix(18, 40, p)}px sans-serif`; c.fillText('Name', mix(258, 24, p), mix(362, 420, p)); },
});
```

- Take the carried picture and title out of both screenshots, or they show twice.
- `growMenu` works the same way: the button's rectangle, the panel's rectangle, a list of lines.
- `arc(a, b, during(...))` moves a cursor. `track(curve(points))` draws a line that can grow and run back.
- In a real website use the same curve in CSS: 1.3 s in this film is slow for show, .4 to .5 s suits real use.

## Files
`film.js` timeline, `carry.js` transitions, `shop.js` phone and screens, `things.js` products, `words.js` text, `trails.js` the two lost paths, `logo.js` the pen line, `render.mjs` frame renderer.

Live preview: serve the folder and open `index.html?play`. Frames: `node render.mjs . <out> 60 1`.

Fonts: Instrument Sans and Geist Mono, both OFL, licences in `fonts/`. The 500 and 600 weights are blended from Regular and Bold.

Not copied on purpose: the reference shows a stray white dot for one frame (788).
