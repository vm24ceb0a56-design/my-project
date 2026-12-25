---
name: cursor-effects
description: 36 ready-made mouse pointer effects for websites and films - trails, lag rings, elastic and gooey blobs, comet, ink brush, sparkles, confetti, crosshair, spotlight, magnifier, inverted circle, magnetic and snapping buttons, view labels, tooltips, click ripples and bursts, hold to fill, drag and text select, dot fields, tilt cards. One dependency-free call per effect, works on any element, can also be driven by a scripted path so the same effect plays inside a rendered video. Reach for it whenever a site, landing page, portfolio, product demo or UI film has a visible pointer or feels flat under the mouse, and whenever the user says custom cursor, cursor trail, mouse follower, magnetic button, hover effect, "make it interactive" or "make the pointer feel premium", even if they do not name an effect.
---

# Cursor effects

36 things one pointer can do. Live sheet: `demo/index.html` (serve this folder over http). Film: `demo/cursor-effects.mp4`.

The list and the look (cream specimen sheet, ink and one orange) come from https://www.instagram.com/reel/DhUj0QZx38l/.
Only its cover picture could be downloaded, not the video, so **all motion here is our own design**, not a copy.

## Quick start

```js
import { cursor } from './scripts/cursors.js';                      // copy the scripts/ folder; no build step
const stop = cursor(document.querySelector('.buy'), 'magnetic', { color: '#fb4f1e' });
stop();                                                             // removes every trace
cursor(document.body, 'dotRing');                                   // the whole page; grows over links and buttons
cursor('.gallery', 'viewLabel', { target: '.photo', text: 'Open' });
```

In React and friends: call it in an effect hook and return the result. The page needs no extra markup.

| Option | Meaning |
|---|---|
| `color`, `ink`, `paper` | Accent, dark and page colour. `ink` and `paper` are read from the page if left out |
| `size` | 1 suits a normal pointer |
| `target` | Selector or elements the effect works on. Default: the element itself, or the links and buttons in it |
| `idle` | `idle(name)` makes it play by itself until a visitor moves in. For showcases only |
| `motion` | `'auto'` follows the visitor's setting; `'calm'` and `'full'` force one |
| `bleed`, `zIndex`, `layer` | How far it may draw outside the element, how high, and in which parent (use the `<dialog>` as `layer` for a modal) |

Extras: `text` (wordTrail, textRing, viewLabel, tooltip), `radius`, `zoom`, `gap`, `reach`, `power` (magnetic), `time` (holdToFill), `angle` (tiltCard), `format(x, y)` (crosshair), `pin(e)` (rubberBand).
Events: `cursor:hold` when a hold completes, `cursor:select` with `detail.targets` after a drag.

## The 36

S = suits a serious brand, P = playful or creative sites, T = toy: campaign pages and celebrations. * replaces the arrow.

| # | Name | | Use it when |
|---|---|---|---|
| 1 | `dotTrail` | P | A light trace over an empty hero |
| 2 | `lineTrail` | S | Leading the eye in a film or demo |
| 3 | `ghostCopies` | T | Retro, glitch or speed themes |
| 4 | `lagRing` | S | The safest upgrade: arrow stays, a ring follows |
| 5 | `dotRing` * | S | Studio and portfolio sites, whole page |
| 6 | `elasticBlob` * | P | Soft, friendly brands |
| 7 | `gooeyFollow` | P | Drinks, cosmetics, anything liquid |
| 8 | `cometTail` | P | Launch pages, energy, speed |
| 9 | `followChain` | T | Games and children |
| 10 | `wordTrail` | P | One short slogan; it always reads left to right |
| 11 | `sparkles` | T | Beauty, gifts, "new" moments |
| 12 | `confetti` | T | Once, after a success. A click throws more |
| 13 | `inkBrush` | P | Writing, art, craft |
| 14 | `pixelTrail` | P | Developer tools, games |
| 15 | `orbitDots` | P | Something is alive or waiting |
| 16 | `headingArrow` * | P | Maps, travel, navigation |
| 17 | `crosshair` * | S | Measuring, design tools, technical products |
| 18 | `spotlight` | S | Reveal one part of a dim headline or picture |
| 19 | `invertCircle` * | S | Big black type on a plain page |
| 20 | `magnifier` * | S | Fine print, product detail, maps |
| 21 | `hoverGrow` * | S | Text links in a quiet layout |
| 22 | `magnetic` | S | The one main button |
| 23 | `snapToButton` * | S | Toolbars, swatches, icon rows |
| 24 | `viewLabel` * | S | Galleries and case studies: says what a click does |
| 25 | `tooltip` | S | Icons without words |
| 26 | `textRing` | P | "Scroll", "Play" over a hero or video |
| 27 | `clickRipple` | S | Showing clicks in a product film |
| 28 | `clickBurst` | P | Like, save, add to bag |
| 29 | `holdToFill` | S | Confirm something that matters: delete, pay, unlock |
| 30 | `dragSelect` | S | Files, tiles, calendars |
| 31 | `textSelect` * | S | Quote and highlight tools; real text still copies |
| 32 | `repelDots` | P | Hero background, physics feel |
| 33 | `gridBulge` | S | Hero background, data or AI products |
| 34 | `compassField` | S | Hero background, direction and focus |
| 35 | `tiltCard` | S | One product or credit card, not every card |
| 36 | `rubberBand` | T | Connections, pull and release |

**Picking:** at most one effect that follows the pointer everywhere, plus one or two that belong to a thing (button, photo, icon).
A serious site is usually `lagRing` or nothing, with `magnetic` on the main button and `viewLabel` on the gallery.

## In a film

```js
import { film, moves, arrow } from './scripts/cursors.js';
const path = moves({ x: 200, y: 800 }, [{ t: .2, d: 1.2, x: 900, y: 500, bend: -.2 }, { t: 1.3, d: .9, x: 1300, y: 560 }], [[2.4, .14]]);
const fx = film('magnetic', { w: 1920, h: 1080, size: 1.7, targets: [{ x: 1200, y: 510, w: 300, h: 90, r: 45 }], path });
fx.at(t); drawButton(ctx, fx.targets[0]);        // tx, ty, s, rot, rx, ry, hot (0..1), sel: draw your own button with them
fx.draw(ctx, t); arrow(ctx, path(t).x, path(t).y, 1.7 * (1 - fx.hides()), path(t).down, { ink: '#14130f' });
```

- `t` in seconds. The same `t` gives the same picture in any order, so stills and parallel workers are safe.
- `moves` lets moves overlap: start the next one .1 to .2 s before the last ends and the path bends instead of turning a corner. `bend` arcs it.
- Several effects can share one path. Return `inside: t > 3 && t < 5` to switch each one on; it fades by itself.
- `magnifier` takes `scene(g)`, which redraws what is under the glass, sharp. `tilted(ctx, canvas, x, y, w, h, target)` draws a leaning card.
- Pointer size 1.7 to 2 reads well in 1080p. `demo/film.js` is the worked example; `node demo/render.mjs <out> at 1.2,4.6` makes stills.

## Accessibility, already handled

- **Real pointer:** hidden only once its replacement is on screen, back at once in text fields, on leaving, and if an effect throws.
- **Reduced motion:** nothing follows or moves. Buttons get a plain outline; ripple, tooltip, hold and select still work, without springs.
- **Touch:** no follower. Taps still ripple and burst; hold to fill works.
- **Keyboard:** Tab gives `magnetic`, `snapToButton` and `tooltip` their feedback; holding Enter or Space fills `holdToFill`. The browser's focus ring is never removed.
- **Still yours:** give a hold button another way to confirm, never put the only label in a tooltip or view label, and keep contrast (`ink` on `paper`).

## Mistakes to avoid

- A slow follower that *replaces* the arrow: people miss their target. The exact point must sit under the hand; only the decoration lags.
- Trails behind reading text, forms or checkout.
- `invertCircle` and `hoverGrow` over photos or colour: they turn into negatives. Keep them on plain pages.
- A magnetic pull over .4, or on buttons standing close together.
- Forgetting `stop()` when a single-page app swaps views (a removed element cleans up after itself on the next frame).
- `magnifier` copies its element: fine for a paragraph or picture, heavy for a whole page.

## Check

1. Open `demo/index.html`, move over all 36, click, hold, drag. Then Tab through with the mouse still.
2. Turn on reduced motion, then a phone view: nothing may chase or hide.
3. For films, look at 6 consecutive frames at every hand-over, and scan the mp4 for flashes.

Why it feels the same everywhere: a fixed clock of 240 ticks a second runs the springs, whatever the screen or film rate.
Code: `cursors.js` (the calls), `engine.js` (clock, springs), `dom.js` (live page), `paths.js`, `tilt.js`, and the effects in
`trails.js`, `follow.js`, `lens.js`, `targets.js`, `fields.js`. Fonts in the demo are OFL; the lamp pictures were rendered for it.
