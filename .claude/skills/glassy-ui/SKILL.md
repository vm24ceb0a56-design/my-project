---
name: glassy-ui
description: >-
  Build "glassy" app UI: frosted-glass dashboards, admin panels, SaaS apps and product sites with
  layered translucent panels over a lit gradient, and the motion that sells it (blur-in page
  changes, staggered card entrances, counting numbers, growing charts, a sliding nav pill, a
  circular theme reveal). Use whenever the user says glassy UI, glass UI, glassmorphism, frosted,
  "like that reel", or asks for a dashboard/admin/app screen that should feel premium and alive,
  even if they don't say "glass". Ships a working token sheet, motion module and reference
  dashboard to start from. Not for iOS SwiftUI Liquid Glass (liquid-glass-design) or a single
  draggable glass tile on a hero (charles-liquid-glass).
---

# Glassy UI

The look in the reference reels is **not** the blur. It is three things working together:

1. **Tiers of glass over a lit ground.** A dark, saturated gradient ground with soft glows; dark
   glass for chrome (sidebar, top bar); a big light frosted sheet for content; whiter cards on
   the sheet. Each tier is lighter and more opaque than the one under it, so depth reads at once.
2. **Motion that treats the glass as a real material.** Content blurs out and back in; cards land
   one by one; numbers count; bars grow; the active pill slides. Read the reels at 1 fps and almost
   every frame is mid-transition: the motion *is* the look.
3. **Restraint.** One accent (cyan on ocean, black on mono), dark ink on frost, one solid pill for
   the primary action, everything else translucent.

Start from the assets; don't rebuild them:

| File | What it is |
|---|---|
| `assets/glass.css` | Tokens and classes: `.glass-ground`, `.glass-chrome`, `.glass-sheet`, `.glass-card`, `.glass-well`, buttons, nav, pill, chips, segmented control, toast, view transitions, themes `ocean` (default), `mono`, `mono-dark`, fallbacks |
| `assets/motion.js` | `slidePill`, `swapView`, `enterView`, `countUp`, `growData`, `revealTheme`, `toast` (ES module, no dependencies) |
| `assets/demo.html` | Full reference dashboard using both; open it to see every state |
| `references/react.md` | The same system in React + Tailwind + Framer Motion |
| `references/palettes.md` | 60/30/10 palettes for new themes |
| `references/micro-interactions.md` | Specs for 30 control and feedback interactions (toggle, checkbox, like, toast, modal, error, ...) |
| `assets/transitions.js` + `transitions.html` | Ten high-craft transitions: ink-blot dark-mode wipe, number odometer, text decode, drag lift, avatar fan-out, toast stack, swipe actions, checkmark draw, carousel depth, delete collapse |
| `assets/password-sling.js` + `password-sling.html` | Signup password field that slings weak passwords away and turns a strong one into spinner, check and portal |

Serve the demo over HTTP to view it (`python3 -m http.server` in `assets/`): ES modules don't load
from `file://`.

## The material: three tiers

| Tier | Class | Fill | Blur | Text |
|---|---|---|---|---|
| Ground | `.glass-ground` | navy `#061a2c` → ocean `#0d426f`, glows of cyan `#0a86a8`, teal `#1d7a7e`, blue `#2a5fa0` | none | none |
| Chrome | `.glass-chrome` | dark teal-navy at 55-62% | 22px, saturate 150% | light `#e8f4fa` |
| Sheet | `.glass-sheet` | pale ice blue at 46-58% | 30px, saturate 140% | dark `#0f2433` |
| Card | `.glass-card` | white 24-42% | **none** | dark |

Rules that make or break it:

- **Only chrome and the sheet blur.** Cards sit on an already-blurred sheet: give them a tint, a
  1px white line and a top highlight, not another `backdrop-filter`. Stacked blurs look muddy and
  are slow.
- **The lit edge.** Every glass surface gets a 1px white border at 12-55% and
  `inset 0 1px 0 rgba(255,255,255,.55)`: the top edge catching light is what makes it glass and not
  a grey box.
- **The ground must have something to blur.** A flat colour behind glass is just a tint. Keep at
  least two glows, placed so they fall behind the sidebar and behind a corner of the sheet.
- **Dark ink on frost, light ink on chrome.** Never white text on the light sheet (the reel's code
  snippet says `text-white`; its screen shows dark text, and the screen is right). Check 4.5:1 on
  the lightest spot behind each label.
- **Radii step down with depth:** sheet 28, shell 22, card 20, wells 14, controls pill.
- **One solid.** The primary action (`.btn-solid`, near-black pill) and the active segment are the
  only opaque things on the sheet. A second solid kills the hierarchy.

## The motion: five moves

Measured from the reels at 6 fps, re-checked frame by frame at 1 fps. Use `motion.js`; the numbers are already in it.

| Move | Function | Timing | What it looks like |
|---|---|---|---|
| Page change | `swapView(view, render)` | out 280 ms, in ~700 ms | content blurs (14px) and fades out, the empty sheet holds a beat, then the new header and cards rise from blur one by one, ~45-80 ms apart, left to right, row by row |
| Nav | `slidePill(track, item)` | 450 ms | the active pill glides and stretches from the old item to the new one; it never jumps |
| Numbers | `countUp(root)` (`data-count`) | 900 ms ease-out after the card lands | counts from ~75-82% of the value, so it reads as a live update, not a slot machine; on a metric tab switch it re-counts from the **old value to the new** (£152,889 → £227,573), never from zero |
| Charts | `growData(root)` | bars 700 ms, 45 ms wave; donut 900 ms | bars grow from zero left to right; a donut arc draws; on a tab switch inside a page they re-grow. Mono charts: the current bar solid ink, the rest mid grey; a second series as a dashed line |
| Theme | `revealTheme(button, apply)` | 700 ms | a circle grows out of the toggle and uncovers the new theme (View Transitions; instant where unsupported) |

Plus: cards lift 4px on hover with a deeper shadow; buttons press to 0.97; toasts rise from blur.
Animate only `transform`, `opacity` and `filter`. Everything stops under `prefers-reduced-motion`
(values set at once) and the glass turns solid under `prefers-reduced-transparency`.

## Ten transitions worth asking for

From a reel titled "AI won't do these unless you ask", rebuilt in `assets/transitions.js` (demo:
`transitions.html`). Use them where they fit; each one is a finished function.

| Transition | Function | What sells it |
|---|---|---|
| Dark-mode wipe | `inkWipe(toggle, apply, {duration})` | 1.1 s. A bubbly blot (a union of ~26 round lobes) grows from the toggle; droplets land just ahead of the edge, stay put and get swallowed; the far corners go last, like drips. Per-frame canvas mask on the View Transition, with the keep-alive animation |
| Number odometer | `odometer(el, n)` | each digit is a 0-9 strip that rolls, later digits a little slower, slight overshoot |
| Text decode | `decode(el, text)` | monospace; unsettled glyphs scramble in the accent, the line resolves left to right |
| Drag lift | `dragList(ul)` | the card scales 1.03, tilts −1.2°, its shadow deepens, siblings slide aside (FLIP), drop springs back |
| Avatar fan-out | CSS `.avatars:hover` | overlap −16px → +8px with a 25 ms stagger and spring; hovered face rises |
| Toast stack | `pushToast(stack, …)` + CSS | newest in front, older ones 9px up, 5% smaller, fainter; hover expands to a list |
| Swipe actions | `swipeRow(row)` | the row follows the finger with rubber-banding; Archive and Delete widen in behind it |
| Checkmark draw | `drawCheck(svg)` | ring draws 600 ms, then tick 380 ms, then a 6% pop |
| Carousel depth | `depthCarousel(track)` | centre sharp; sides scale .86/.72, blur 2.5/5px, fade |
| Delete collapse | `deleteCollapse(li)` | red flush, slide and blur out, then height folds and the list closes the gap |

## Signature moment: the password sling

From a reel, "This password field throws out weak passwords" (`assets/password-sling.js`, demo
`password-sling.html`, "court" look: deep court blue, lime `#C8F000` action, blurred court photo).
Use it as the one memorable moment of a signup flow:

- **While typing:** live hint ("Weak. Add 2 more words." → "Strong. Long beats clever."); the field
  border turns red or green.
- **Weak submit** `throwOut(input)`: the underline bends into a slingshot (420 ms), the bullets
  slide into the sag, a beat, then it snaps back (damped spring) and flings them off-screen with
  gravity (1.4 s). The field empties: "Thrown out: too common. Try 3 or 4 words."
- **Strong submit** `launch(input, card, next)`: the button spins ("Creating account"), the card
  blurs away, the bullets gather on a green smile curve, wrap into a spinning ring, the ring closes
  and a tick draws, then the circle grows into a portal that reveals the next screen.

The idea to reuse: **let the data itself become the animation** (the password's own dots are the
particles, the spinner and the check). That is what makes it feel crafted rather than decorated.

## Themes

- **`ocean`** (default, reel 1): the cyan frosted dashboard above.
- **`mono`** (reel 2): pale cool grey ground `#eceeed`, near-white cards, black as the only
  accent: the active pill, the hero KPI card (`.is-hero`), the last bar, the primary button.
  Calmer, editorial; same motion. **`mono-dark`** is its night side, reached by the circle reveal.
- **New themes:** pick a palette from `references/palettes.md` and map it onto the tokens: 60% to
  the ground and sheet, 30% to chrome and ink, 10% to `--accent` (pill, data, focus). Keep the tier
  rule (each layer lighter and more opaque than the one below).

## Building a screen

1. Copy `glass.css` and `motion.js` into the project (or follow `references/react.md`).
2. Lay out: `.glass-ground` body → `.glass-chrome` sidebar with a `.nav-track` and `.pill` →
   `.glass-chrome` top bar → `.glass-sheet` main holding one `.view`.
3. Inside the view, put each row (header, stat row, chart row, table) as a direct child so the
   stagger runs row by row. Mark numbers with `data-count`, bars in `.bars`, arcs with
   `.donut-arc` and `pathLength="100"`.
4. Call `enterView(view)` on load, `swapView` on navigation, `slidePill` on nav and on resize.
5. Give it real content: names, amounts, dates, statuses. Glass over lorem ipsum looks like a
   template.
6. Check it: screenshot at 1440 and 390 wide, once mid-entrance (~250 ms) and once settled; the
   mid-entrance shot should look like the reel's in-between frames, the settled one should pass
   contrast. Check the mono and dark themes and reduced motion.

## Don't

- Don't use grey or black drop shadows on the tinted ground. Tint them with the ground's hue, big and soft (see `design-taste-frontend/references/shadows.md`).

- Don't blur cards on the sheet, or put glass on glass on glass.
- Don't use white text on the frosted sheet, or pure black `#000` anywhere.
- Don't animate everything on scroll; motion happens on navigation, data change and hover.
- Don't use more than one accent, or a rainbow of chart colours: data is the accent and its tints.
- Don't ship without the fallbacks: no `backdrop-filter` support or reduced transparency gets
  solid panels in the same colours.
| `assets/age-wheel.html` | Ruler-wheel picker ("How old are you?") from the *Removing AI slop* reel: drag, momentum, snap to the nearest value, blur-swap on the big tabular number, a click/haptic per value, ticks bent on a cylinder with faded edges. Keyboard and screen-reader slider. Use it for any numeric choice instead of a plain slider. |
| `assets/glass-orb.html` | Thick glass AI button: clear glass rim, smoky face, 4-point sparkle (yellow↔red → white → blue), slow wobble faked in 2D (phone-safe), 8 s seamless loop. Deterministic `render(t)`, so it exports to MP4 with `brand-reveal/scripts/render.cjs`. |
| `assets/auth-swap.html` | Sign in ↔ create account card (placeholder "Orbit"): the blue panel is one clip-path shape with two cubic edges. Phase 1 its open edge sweeps across until it covers the card (480 ms), phase 2 the other edge pulls in from the far side with the points lagging, so the edge bends (560 ms); copy fades out first and staggers back in at 55 %. Real forms with validation, SHOW toggle, focus moves to the first field. `?demo` plays both ways. |
| `assets/sonra-promo.html` | Dark glass music-app promo (16:9, 9 s, `render(t)`, `?t=` freezes). Replica of a concept reel's elements and transitions with a placeholder brand. See "Dark glass promo moves" below. |
| `assets/marble-theme.js` + `marble-theme.html` | Marbled-ink dark/light switch: the new theme floods out from the toggle with a swirling ink edge and crisp filaments (View Transition + per-frame `clip-path: path()` traced with marching squares). `marbleTheme(button, apply, {duration})`; call `prepareMarble()` on idle. Demo page "Northfold" is a single file (it inlines a copy of the module between BEGIN/END markers, so it opens straight from a phone; re-copy after editing the `.js`); `?ms=4000` slows it down for review. |
| `assets/liquid-micro.html` | **Smoked optical glass**, 9 liquid micro-interactions from the reel of that name: liquid copy (a chip splits off), hold to delete (ruby front with meniscus and tremor), slide to pay (puck swells mid-track), voice note (chamber bulges at the loudest bar), elastic volume (rubber-band overstretch), share bloom (4 lenses bud out), live search (result bud rises), cart stepper (directional cap kick, rolling number), theme switch (velocity stretch). One shared SDF glass renderer. |

## Thick glass objects (the glass orb)

From a reel of a floating glass AI button. Things that make glass read as *thick* rather than as a frosted sheet:
- **Fake the depth in 2D (phone-safe)**: give each layer a depth (face −40, rim +18, sparkle +26) and shift it by `depth × sin(tilt)`; squash the puck by `scale(cos ry, cos rx)`. The face then slides against the rim like real thick glass. Do NOT stack 20 `preserve-3d` layers: on phones the GPU runs out of layer memory, drops the face and sparkle, and flickers (user-tested failure).
- **Extruded wall**: ONE ring element with ~14 hard `box-shadow`s stepped along the tilt direction (offset = depth × sin tilt, light to dark). It reads as a solid edge crescent at the cost of one layer.
- **Filters stay still**: pre-filter each refraction band in its own static SVG and move it only with `transform`. An `feTurbulence` that re-runs every frame is the other big mobile flicker source.
- **Fixed-size stages on phones**: wrap a 1080 px stage in `#view {position: fixed; inset: 0; overflow: hidden}` and fit it to the view's `clientWidth/Height`. Otherwise the stage widens the page, mobile Chrome zooms out, `innerWidth` reads 1080 and nothing fits.
- **Dispersion**: every refraction band is a dark core with a red copy offset one way and a blue copy the other, through `feTurbulence` + `feDisplacementMap` for the liquid wobble. The rim's rainbow appears only at two narrow conic arcs that follow the light direction.
- **Ring gradients**: use `radial-gradient(circle closest-side, …)`. Plain `circle` measures to the farthest corner, so ring stops land outside the disc and the rim disappears.
- Loop seamlessly by driving every cycle from one phase `ph = t / DURATION · 2π` with integer harmonics.

## Theme switch with a marbled-ink edge

From the "what if dark/light mode had a transition like this" reel (`assets/marble-theme.js`):
- `document.startViewTransition(apply)`, then clip `::view-transition-new(root)` with `clip-path: path(evenodd, "…")`, re-traced every frame by **marching squares** over a 5 px grid (`marbleContour`). Inside = distance from the toggle + domain-warped noise < radius(t).
- **Never use a per-frame image mask on a View Transition** (`mask-image: url(data:…)` from a canvas). It works on desktop but on a slow phone the data URL is encoded and decoded asynchronously, so the snapshot shows blank or uncut: the user saw the page vanish and then pop in clean. A clip-path string is applied synchronously in the same frame. Tested at 6× CPU throttling on a Pixel 7 profile.
- **Compute the noise once**, at half resolution with a bilinear upsample (about 100 ms on desktop, done on idle). Each frame only thresholds it and traces the contour (about 5 ms for a phone-size grid). Recomputing fbm per frame is what makes these wipes stutter.
- **Crisp ink, not grey fog**: behind the front, a band where the coverage (1 → 0) is compared with marbling stripes `0.5 + 0.5·sin(field·k)`. Pixels are mostly 0 or 255 with a ±0.025 anti-alias, so the edge breaks into filaments and islands like ink, not a blur. Clamp outside the band to exactly 0 and 1, or faint vein lines leak over the whole page.
- **Keep the transition alive**: if both snapshots have `animation: none`, the browser ends the transition after the group's default 0.25 s and the wipe gets cut off. Give the new snapshot an empty `@keyframes` lasting the full duration, then call `skipTransition()` at the end.
- On phones, never let the nav push the toggle off screen (user-tested failure): hide the secondary links under 640 px and give the toggle a 40 px target. Until the first switch, show a small "Tap to switch theme" hint, because a plain page gives no clue that the toggle is the show.
- Ease in and out over about 1.8 s so the edge is on screen long enough to read. Under reduced motion, or without View Transitions, apply instantly.

## Liquid glass with signed-distance fields (smoked optical glass)

From the "comment PRISM for all 9" reel (`assets/liquid-micro.html`). Each control is **one SDF**: a pill plus a part that springs out of it, joined with a smooth union so it buds, bulges and pinches off like liquid.
- Primitives: `sdCapsuleH(px,py,cx,cy,w,h)`, `sdCircle`, `sdRoundBox`; join with `smin(a,b,k)` (polynomial). **Animate k**: a large k (34–40) means a fat liquid bridge; dropping it to about 9–10 lets the part snap off (mitosis). That one number is the whole "liquid" effect.
- Drive the shapes with springs (`x, v, target, k, c`, substepped at 240 Hz), never with fixed tweens. Hold-to-confirm fills linearly while held, and the spring only handles the snap back.
- Recipes:
  - Chip split: chipY = lerp(Y, Y−54, inOutCubic) − 34·outBack.
  - Bulging front: a circle of radius r + sin(p·π)·5.8 at the fill edge.
  - Velocity stretch: w + |v|·0.65, h − stretch·0.2.
  - Rubber band: w + |over|·30, h − |over|·9.5, cx + over·18, with `over = tanh(px past the end / 70)`.
  - Directional cap: a circle kicked out at the end you tapped, its radius growing with |nudge|.
- **applyGlass(sdf)** (canvas, per pixel):
  - smoked body graded top to bottom (#191a1f → #08080a);
  - an inner highlight just inside the edge, on the top normal;
  - a hairline rim lit from above, tinted by the fill;
  - the tint fill blended to about 92%;
  - a shadow taken from the SDF shifted down 8 px;
  - an optional tinted halo for "done" states.
  The normal comes from forward differences of the SDF.
- **Speed**:
  - Sample once per 4 px block and skip empty blocks.
  - Skip edge work in deep-interior blocks.
  - Redraw only widgets that are moving or were just touched.
  - Drop the canvas's pixel ratio if a frame stays over 12 ms.
- Text and icons are HTML laid over the canvas, placed by the same numbers as the SDF. Hidden satellites leave the tab order (`tabIndex = -1`, `aria-hidden`).
- Done states collapse to a short tinted pill with a check: violet *Copied*, ruby *Deleted*, emerald *Paid*, crimson *Sent*, blue *Air sent*, teal *3 found*, amber *3 in bag*. Each card has one coloured status line above it (*Clipboard ready*, *68%*, *Listening*, *Max boost*, *Solar Quartz*).

## Dark glass promo moves (`assets/sonra-promo.html`)

Read at 1 fps and then 4 fps from a dark music-app concept reel. Black with slowly drifting green glows (3 radial gradients, blur 70 px), white type, one green.
- **One ring is the protagonist**: the icon drops in blurred, slides left for its wordmark (letters type in tinted, 35 ms apart, the small word set smaller), then slides back **over** its own wordmark, turns into a glass ring (green stroke, faint fill, glow) and drops into the next scene as the **selected avatar's ring**.
- **Selected vs. not**: the selected avatar lights up first with a green ring, and its neighbours fade in at 25 % then brighten. Selection is shown with light, not size.
- **Word swap in a title**: "Global Sound" → "Global Immersion". The shared word stays; only the new letters drop in (−26 px, blur 6 → 0, 30 ms apart).
- **Glass list on a wheel**: rows (white 7 %, 1 px border, backdrop blur) scroll up while each tilts by `rotateX(-d·28°)` from its distance to the centre, with a little sideways jitter and fading at the ends. It reads as a 3D scroller without any 3D engine.
- **Filter chips**: chips pop in one by one (back-out), and **one green pill slides between them** (animate its left and width between the chip boxes). Swap the label colour only when the pill has fully arrived, or the label turns dark over black mid-slide.
- **Zoom-through cut**: push the camera ×4 into the last chip while blurring it, and use the blurred green as the bridge to the next line. Reset the camera after, or every later scene inherits it.
- **Two type moves for statements**: blur 14 → 0 and scale 1.08 → 1, then blur out; or letters with extra tracking that closes up from left to right.
- **End card**: the icon pops (back-out), then slides left while the wordmark is revealed by a growing `clip-path: inset()` so it seems to come out from behind the icon.
