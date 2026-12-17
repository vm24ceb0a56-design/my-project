# Launch reels learned frame by frame

Beat maps read from real launch reels at 1 fps over the whole length, then 4 fps around each cut. Each has a
replica template that takes `render(t)` (deterministic, `?t=` freezes a frame) so it renders with `scripts/render.mjs`.

## Notes-app launch (`templates/notes-launch.html`, 16:9, 21 s, placeholder brand "Leafnote")

| t | Beat | Recipe |
|---|---|---|
| 0–1.2 | **Cards assemble** | Six note cards (pale note, dark-green text card, white card with a progress ring and pill bars, a side strip, a mint paper, a big rounded **grid card** in front) fly in from scattered off-screen positions with rotateZ + rotateY, expo-out, 80 ms apart. Soft mint radial background, long soft shadows. |
| 0.9–1.6 | **Make room** | The whole stack slides right (−250 → 0) as the statement enters. |
| 1.35–3.4 | **Two-line statement** | "Too many notes. / Too many ideas." from the left with blur 10 → 0, second line in mint. Slow drift on the stack. |
| 3.45–4.95 | **Hard cut to the real world** | Warm desk, lamp, laptop. Enters blurred (18 → 0) and scaled 1.08 → 1. On screen the question types word by word; giant ghost text of the same words sits behind the laptop at 16 % white, drifting. |
| 4.95–5.85 | **Wave words** | "Finding what you need": each word arrives from a different height (−30, 14, 34, 50 px) and settles into one line, then the line blurs out. |
| 6.0–8.0 | **Word by word from the right** | "shouldn't feel like a chore." 0.28 s apart, each from +40 px with blur. Long hold. |
| 8.05–8.55 | **Liquid flood** | A green radial blob rises from the bottom and floods to near-black green. |
| 8.5–10.6 | **Name drop** | "meet" (blur 16 → 0, scale 1.25 → 1), out, then "leafnote." Black-green, tiny type, lots of space. |
| 10.55–11.0 | **Light bloom** | Mint light opens from the top centre into a moving green aurora (3 drifting radial gradients, blurred). |
| 10.8–12.6 | **Glass dashboard from skeleton** | A frosted panel (backdrop blur, white 55 %, 1.5 px white border) arrives blurred 30 → 0. Tiles first show **gradient skeletons** (white → green), then real content crossfades in tile by tile 50 ms apart: big numbers, rings, a ribbon image, stacked rings. |
| 12.6–16.0 | **Swapping word** | "Capture your ___": ideas → thoughts → creativity. Each new word drops from −18 px with blur, holds about 0.5 s and blurs out. The swapped word is mint, the fixed part white. |
| 16.05–17.3 | **Two-part line** | "Everything" then "connected" slides in diagonally in mint. |
| 17.35–18.0 | "All with" | Short beat that sets up the logo. |
| 18.0–21 | **Scramble into the logo** | The letters scramble (random a–z per frame) and lock left to right into the wordmark while the mark pops in with back-out. Hold about 2.5 s. |

Rules from this reel:
- One colour family the whole way (mint, greens, near-black green) and tiny type: the restraint is the premium feel.
- Alternate **object scenes** (cards, laptop, dashboard) with **type-only scenes** on soft backgrounds.
- Every transition is soft (blur in/out, flood, bloom) except the cut to the real desk: one hard cut makes the contrast.
- Show the product UI as a skeleton first, then fill it. It reads as the app "coming alive".

## Hiring reel

See `../reel-transitions/assets/hiring.html`: one arrow carries six scenes, a basket object cut, a difference-blend timeline.

## Illustrated loop: skater on a spinning record (`templates/record-loop.html`, 4:5, seamless 18 s)

Read at 1 fps (18 frames) and 4 fps around a lap start. A flat, isometric illustration: pink record on deep green, a tiny skater that never moves on screen while the record turns under them.
- **Iso without 3D**: draw everything in a unit-circle "record frame" and map it to the screen with `translate · rotate(tilt) · scale(rx, ry)`. Grooves, label and text all squash correctly for free. Thickness = the same ellipse in a darker green, offset down-right.
- **Fixed actor, moving world**: the skater sits at a fixed record angle in *screen* terms. Their track is an arc fixed to the record from `head − len` to `head`, so older parts are carried away behind them by the spin. Get the sign wrong and the trail leads the skater.
- **One lap = one loop unit**: the trail grows for ~2 s, holds, the tail breaks into dashes, and it fades just before the next lap. A burst of speed lines marks each lap start. The total length is a whole number of turns (3 × 6 s), so it loops seamlessly.
- **Flat palette + grain**: 4 colours (pink, deep green, label green, coral) and a one-time paper-grain layer on top of every frame. Small set dressing (cones with long shadows, a capsule, star specks) frames the hero without moving.
