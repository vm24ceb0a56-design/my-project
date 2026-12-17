---
name: reel-transitions
description: Cinematic transitions for short vertical videos, reels, intros and showreels, built as code — glow write-on text, a glowing dot that is born from a period and wipes one sentence into another, comet tails, pillar/stripe whip-ins with horizontal motion blur, a dot sweep that collapses the stripes, hard cut to a title that drops in behind a hero object (depth sandwich), script word write-on. Use this whenever the user asks for transitions, a reel intro, editor/motion-designer showreel opener, After Effects-style text animation, "smooth transitions like that reel", match cuts, or wants scenes to flow into each other in an HTML/Remotion/Hyperframes video — even if they just say "make the cuts feel premium".
---

# Reel transitions

Learned from a motion designer's 11 s After Effects reel ("Every journey starts somewhere /
Mine starts with an idea / Yours ends with a story"). The lesson: **one tiny element, a glowing dot,
drives every transition**. It is born from a full stop, rewrites a sentence, leaves, comes back, wipes
the stripes away and "hits" the cut. The viewer follows the dot, so every cut feels motivated.

## Beat map (reel → `assets/journey.html`)

| t | Move | Recipe |
|---|---|---|
| 0–1.0 | **Glow write-on** | Glyphs reveal left→right in ~0.9 s; each glyph starts hot (accent colour, blur 9px, glow) and cools to white and sharp in 0.32 s. Small type (≈40px on 1080w), lots of black. **Camera trails the head**: the line slides 70px left as it writes. |
| 1.0–1.4 | **Dot born from the period** | A glowing dot springs (scale 0→1, overshoot) just right of the full stop. Glow = 2 box-shadows (tight 18px + wide 90px). |
| 1.75–2.6 | **Dot rewind swap** | Dot travels back along the baseline (ease-in-out). It is the seam: the old line is clipped to the left of the dot and the new line to its right (`clip-path: inset`). The new line is right-aligned to the old line's end, so the sentence changes in place. Key word of the new line is in the accent colour and italic ("*idea*"). Camera drifts with the dot. |
| 2.6–2.95 | **Comet exit** | Dot accelerates off-screen (t²) with a tail whose length = speed × 0.22, a gradient to transparent, blur 4px. The tail always trails the motion. |
| 2.72–3.2 | **Pillar whip-in** | 4 full-height pillars (accent / black / accent / black) slide in from the right, 70 ms stagger, ease-out expo, with **horizontal-only motion blur** (`feGaussianBlur stdDeviation="X 0"`, X peaks mid-flight). Words run vertically (`writing-mode: vertical-rl`), one per pillar: "Yours / ends / with a / story". Accent pillars are shaded like cylinders (light left edge → darker right + a cast shadow on the next pillar). |
| 3.2–4.3 | Hold | 14px drift only. Let it read. |
| 4.3–4.78 | **Dot sweep collapse** | Dot re-enters from the left, crossing the pillars; each pillar squeezes to a sliver (`scaleX → 0.06`) and its word smears as the dot passes. It stops on the last word. |
| 4.8 | **Hit cut** | Hard cut on the dot's arrival. No dissolve: the motion is the transition. |
| 4.8–6.5 | **Title drop + depth sandwich** | Giant ultra-condensed title (Six Caps style, ~75 % of frame width) drops from above (expo, 1.3 s) and keeps settling slowly. A hero object sits **in front of** the title's lower third: car, product or person cutout. Tracks or trails draw toward the object. |
| 5.7–6.5 | **Script write-on** | Script word ("Edits/Studio") revealed left→right by `clip-path` over the title's top-right corner. |
| 6.0–6.8 | **Roles slide out from under the hero** | 3 small lines, staggered 120 ms, moving *down* from behind the object. |

Palette: black + one hot accent (`#ffc21a` sun yellow, shaded `#ffd04a → #e0900a`) + ink `#1c1206`.
Fonts: Six Caps (title), Allura (script), Nunito Sans/Avenir (body).

## Rules that make it feel expensive

1. **One protagonist element** carries the eye between scenes (dot, line, shape, product). Cuts happen *when it arrives*.
2. **The seam is the element**: wipes are clipped at the element's position, never at an invisible line.
3. **Blur only along the motion axis**, and only while moving: `sin(π·progress)` peak, 0 at rest.
4. **Stagger by order of reading** (left→right for horizontal text, first word first).
5. **Hot → cool**: new things arrive in the accent colour, blurred and glowing, then settle to neutral.
6. **Depth sandwich** for the payoff: background → title → hero object → small text.
7. **Hold after every move** (≥1 s); the reel is 11 s with only ~6 moves.

## One arrow through six scenes (`assets/hiring.html`, 4:5, 13.8 s loop)

Learned frame by frame (10 fps sheets over the whole length) from a studio's "we're hiring" reel. **The arrow is the protagonist**: it points at the title, becomes a ribbon, points at the roles, then stretches and bends into the timeline axis, and its tip curls back into a hook that loops to the start.

| t | Move | Recipe |
|---|---|---|
| 0–0.9 | **Hot type + construction lines** | Letters of "Kaldo is / Hiring ." appear 28 ms apart in the accent colour with ~22 px extra tracking, and cool to white as the tracking closes (expo). Two huge thin grey arcs, a crosshair and a fat gradient arrow (shaft dark red → accent) draw on with `stroke-dashoffset`; its chevron tip lands on a small accent square where the lines cross. |
| 0.2–3 | **Decoding labels** | Role labels with tiny bullets (`·`, `+`, `:`) resolve from random letters left to right, 0.55 s each, at scattered times. Small grey type, lots of black. |
| 3.2–3.58 | **Whip** | The whole frame rotates −34° around the square and scales ×1.9, with blur only mid-whip (`sin(πk)`). Cut on the blur peak. |
| 3.58–4.7 | **Ribbon around the word** | Giant bold word, white → accent gradient fill, with a selection box and square handles. An accent **3D ribbon** (a band of a ring, drawn as quads on two canvases, *behind* and *in front* of the word by depth) swoops around it. Dark glass chips pop in with back-out overshoot; a hand drags one in from the corner. |
| 4.7–6.6 | **Hard cut to an object scene** | Top-down basket (SVG: rim, four perspective walls with slits, floor). Outline wordmark + solid line on the floor, faded chips lying in it, the held chip drops (shrinks, loses highlight). Scale settles 1.07 → 1. |
| 6.15–6.62 | **Light bloom** | A white radial light grows from the floor until the frame is white; the next scene enters from that white with blur 14 → 0. |
| 6.6–10 | **Stepping carousel** | White grid page: statement → short gradient arrow → a role column that steps every 0.58 s (back-out ease, accent colour on the current item, light grey on the others). |
| 9.55–10.7 | **Exit to the arrow** | Everything but the arrow slides or fades out; the arrow slides left and stretches. |
| 10.72–11.25 | **Bend** | One quadratic path `M L,Y Q E,Y E,Y−H`: as H grows the head bends up, the tail swings under, colour goes accent → near black; it ends as a vertical axis with the chevron at the top. |
| 11.35–12.7 | **Band wipe + nodes** | Background = black / dark accent / accent / peach / white stops around one value B that slides down from above. The axis, nodes and labels use `mix-blend-mode: difference` in white, so they read white on black, black on white and **blue inside the orange band**: one element, three colours for free. Nodes arrive spread out (×1.9) and compress onto the axis. |
| 13.05–13.8 | **Hook loop** | The axis top curls 180° to the left (arc points + a chevron along the tangent), the camera punches in ×1.9, fade 0.25 s to black and loop. |

Rules from this reel:
- Give the piece one object that never disappears between scenes; each scene is a new job for it.
- A hard cut is fine when the next frame is a strong object (the basket). Soft transitions (bloom, band wipe) are for colour changes.
- Use `difference` blending when one line has to cross black, colour and white.
- In SVG, a horizontal line with a default `objectBoundingBox` gradient has a zero-height box and renders **nothing**. Use `gradientUnits="userSpaceOnUse"`.

## Files

| File | What |
|---|---|
| `assets/journey.html` | Full 9:16 replica (placeholder name "Rivera"). Edit `COPY` (lines, pillar words/positions, title, script, roles). Swap `#hero` for an `<img>` cutout (PNG with alpha) to put a car or product in the sandwich. `?t=2.2` freezes a frame. |
| `assets/hiring.html` | 4:5 replica of the hiring reel (placeholder studio "Kaldo"): `scene1`…`scene56(t)`, `?t=11.8` freezes a frame. Swap the basket for any top-down object. |
| `references/editorial-effects.md` | 11 editorial effects (guidelines and crosshairs, macro push, pixel-block dissolve, crops on a curved path, glyph mosaic, image-in-a-letter…) and the light countdown-explainer style (kinetic captions with highlight boxes, italic serif numerals, pager, circle wipes, node graphs). |
| `../brand-reveal/scripts/render.cjs` | Renders it to MP4: `node render.cjs journey.html out.mp4 30` (reads `window.SIZE` = 1080×1920). |

Each move is a function of `t` (`writeOn`, `dot`/`dotX`, `rewind`, `pillarScene`, `titleScene`). To reuse one elsewhere, copy the function and its time window. The same deterministic pattern (`render(t)`, no CSS animations) ports directly to Remotion (`useCurrentFrame()/fps` as `t`) or Hyperframes.

Related: `brand-reveal` (logo traces, colour floods, palette cards) and `glassy-ui/assets/transitions.js` (UI-level transitions).

## Don't

- Don't crossfade between scenes; motivate each cut with motion.
- Don't put blur on resting text or blur in both axes for a horizontal move.
- Don't add a second accent colour; the whole reel is black/yellow/ink.
- Don't copy the creator's name, car render or exact title: keep the moves, change the content.
