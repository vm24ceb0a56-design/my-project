---
name: brand-reveal
description: Build a brand identity reveal video or animated brand guidelines page as code — logo drawn by glowing light traces, outline-then-fill mark, wordmark blur-in, app icon into a dock, kinetic type that "breaks then fixes" a word, a colour dot that floods into full-screen colour cards, palette strip, type specimen, mockup montage, final lockup. Use this whenever the user wants a logo reveal, logo animation, brand launch / rebrand video, "branding reel", identity showcase, brand book in motion, colour palette reveal, or says "like that branding reel" — even if they only say "animate my logo" or "show off the new brand". Ships a deterministic HTML timeline that plays in a browser and renders to MP4.
---

# Brand reveal

Learned from a branding reel (a startup identity case study filmed off a laptop, ~38 s, music only).
What makes it feel premium is not any single effect: it is **one idea per beat, every beat
handing off to the next through a shared shape or colour**, and a palette that is visible in every frame.

## The beat map (reel timing → our template timing)

| Reel | Template | Beat | Hand-off into next beat |
|---|---|---|---|
| 0–5 s | — | Hook: selfie + one bold line of text ("I could literally KISS the designer…") | cut |
| 5–8 s | 0–3 s | **Light traces**: one bright comet with an orange hot head draws a circuit line with rounded corners; 2–3 more follow, overlapping. Lines persist faintly | the last trace ends where the mark will be |
| 8 s | 3–5.7 s | **Mark outline** draws (thin, cool white), then **copper fill rises from the bottom** inside it; outline fades | mark is the subject |
| 8.5 s | 6–7.5 s | Mark **shrinks & slides left**, wordmark letters **blur-in** with a 70 ms stagger | lockup holds ~1 s |
| 9 s | 9–10.9 s | Black. **App icon springs** up from 15 % → dock slides up → icon drops into its slot | cut to type |
| 10–12 s | 10.9–13.7 s | **Kinetic type**: "Your business is not m e s s y." — letters of *messy* lie scattered and rotated; line 2 "It is missing **structure**." rises (accent colour). Then *messy* **snaps** into place (spring) | the dot |
| 12 s | 13.9–15 s | An accent **dot pops onto a letter** of *structure*, then **floods the frame** | the flood IS colour card 1 |
| 12–15 s | 15–19.6 s | **Colour cards**: full-bleed, name huge bottom-left (Manrope 500, tight tracking), HEX/RGB small above. Each new card arrives a different way: smear in from the right → drop from the top → smear from the left | last card = page colour of the strip |
| 15 s | 19.6–21 s | **Palette strip**: inset rounded card, bars rise from the bottom one by one (100 ms stagger), tiny labels top-left | fade to ground |
| 15 s | (extend) | **Type specimen**: white card, "Manrope" huge left, weights list right (Bold/Medium/Regular/Light) | cut |
| 16 s | (extend) | **Alphabet ticker**: two rows of A–Z / a–z sliding sideways in opposite directions, cropped by the frame edges | cut |
| 17 s | (extend) | **Logo pattern**: the mark tiled as a low-contrast texture on near-black | cut |
| 18 s | (extend) | Website hero mockup reusing the kinetic line ("Your business is not messy…") + portrait: copy recurs across applications | cut |
| 19–20 s | (extend) | Section label ("Brand Billboard") top-left, then the slide **pushes left** to the billboard image | push |
| 21–27 s | (extend) | **Mockup montage, one per second, hard cuts on the beat**: interior wall, stage screen ("Connect the dots"), phone on dark, monitor, scooter dashboard, business card into a pocket, card front/back split | cut on beat |
| 28–29 s | (extend) | Branded tee: changes through a **blur** (out of focus → sharp), the only soft transition in the montage, used to reset the pace | blur |
| 30–32 s | (extend) | Merch (cup + glove), "Creatives" social-post grid, split (portrait + cap) | cut |
| 33–34 s | (extend) | **Zoom-out mosaic** of every application (the "system" proof) | push into lockup |
| 35–38 s | 21–24 s | Final lockup back on the warm ground, traces still, blur-in, then a slow **push-in** (lockup grows ~1.4× over 2 s) | end |

Rules that carry the look:
- **Continuity over cuts.** Trace → mark, dot → card, last card colour → strip background. Use hard cuts only where the scene changes completely (logo → black → type).
- **Motion blur where speed is.** Blur peaks mid-move (`blur = sin(π·progress)·18px`) and is zero at rest. Letters blur *in*, never out.
- **Springs only on "arrival" moments** (icon, snap-to-place, dot pop). Everything else is ease-out expo / cubic.
- **Warm ground**: near-black chestnut with a lamp glow from the top-left; on-ground lines at ~16 % white. The orange glow lives only on the moving head.
- **Palette = 4 tones** (accent, secondary warm, near-black, off-white). Endosia-style example: `#FF5024 #CC7240 #262422 #F4F3EF` — more four-tone sets in `glassy-ui/references/palettes.md`.
- **Pace**: 1 idea per second through the montage, with exactly one soft (blur) transition to break the rhythm, then the slowest shot (the lockup) last.
- Type: one geometric grotesk (Manrope/Inter) at 500–600, letter-spacing −0.02 to −0.035em.

## Files

| File | What |
|---|---|
| `assets/brand-reveal.html` | The template. Fictional brand "kovara". Edit `BRAND`, `COLOURS`, the `#mk` symbol (your mark as stroked paths) and the copy in `k1`/`k2`. Open it to watch it loop; `?t=6.4` freezes one frame. |
| `scripts/render.cjs` | `node render.cjs page.html out.mp4 [fps] [from] [to]` — steps `window.render(t)` frame by frame with Playwright and pipes PNGs to ffmpeg (H.264, yuv420p). |

## How the template is built (so you can extend it)

- **Deterministic**: `render(t)` derives every style from `t` alone — no CSS animations, no timers. That is what makes seeking, screenshots and frame-exact MP4 export possible. Keep it that way when adding scenes: add a function `myScene(t)`, give it a time window in `render`, and show/hide its layer.
- **Helpers**: `p(t,a,b)` window progress, `eo` ease-out cubic, `expo`, `eio`, `spring` (overshoot ~8 %).
- **Comet trace**: base path drawn with `dashoffset = L·(1−k)`; a second path with `dasharray "160 L+160"` and `dashoffset = 160 − L·k` is the bright tail; a glowing circle sits at `getPointAtLength(L·k)`.
- **Outline of a thick stroke**: an SVG mask of the stroke at width w in white minus the same stroke at w−2 in black, then animate `stroke-dashoffset` on both mask strokes together → the outline "draws".
- **Fill rising**: clip-path rect whose `y` goes 110 → −10.
- **Scattered word**: per-letter `[dx, dy, rotation]` table, multiplied by `(1 − spring(k))`.
- **Flood**: a 2 px circle scaled to `22 → 2300` — scale, not width, so it stays on the compositor.

To add the reel's later beats: the type specimen is one big word plus a `translateX` alphabet row;
the mockup montage is image layers with a 1 s cut each and a slow 1.00→1.04 scale; the mosaic is
a CSS grid scaled 3 → 1 with `expo`.

## Don't

- Don't reuse the real client's name or mark from a reference reel — build with the user's brand or a placeholder.
- Don't animate every element at once; one thing moves at a time, the rest holds.
- Don't use more than one accent colour in the motion beats; the palette cards are where all four appear.
- Don't fade between full-bleed colour cards — slide/smear/drop them, fades look like slideware.
