# AI × Electronics: beat-for-beat study, 123.75 s

Goal (from the brief): use every element and transition of the reference reel, with new content (AI in electronics), a white + violet theme, music and effects only, 16:9 at 60 fps.

v2 was rebuilt after studying the reference at 4 frames per second. v1 had been sampled every 3 s, which missed the real transitions.

Theme: the reference's look with orange swapped for violet. Near-black stage (#08070F) with a soft top light and a faint 48 px grid, white type, violet accent (#8B5CF6 / #A78BFA). The FORM pages stay paper-white, as in the reference.

## The grammar, and where it lives in code
| Reference technique | Code |
|---|---|
| Heat reveal: each letter lands hot (accent colour, bloom, colour fringe) and cools to white | `heat()` in lib.js |
| Glowing write head leading typed text | `heat(..., { head: true })`, `flare()` |
| Big extruded words that pop in hot and settle | `slab()` |
| Laser crosshair, laser X, laser rules | `laser()` |
| Panel borders drawn by running light streaks | `drawBox()` |
| Panel glare / overexposure sweep | `glare()` |
| Comet with dotted wake, sparks, bursts | `dotted()`, `comet()`, `spark()`, `burst()` |
| Number scramble (5.4 → 5.5) | `scramble()` |
| Continuous camera per scene (push, pan, follow the write head, pull back) | scene `cam(u)`; 3D `proj()`/`quad()` in scene 8 |
| Motion echo / ghost trails on fast moves | scene `mb(u)` → the compositor averages 7 sub-frame renders |
| Tilt-up, rack-focus defocus, whip with light streaks, zoom-through with depth layers, glitch, glare-to-white | `transition()` in main.js |

## Scene map (reference time → this film)
| # | t (s) | Reference beat | Here | Out |
|---|---|---|---|---|
| 1 | 0.0 | idle spark on a dark player, typed hook + underline | "What if your circuit could learn?" | tilt-up |
| 2 | 5.0 | comet → laser crosshair → MOTION GRAPHICS | "you can build SMART DEVICES" | defocus |
| 3 | 8.15 | "without even opening" + tilted timeline + laser X + "After Effects?" | "without sending a single byte to the cloud?" | whip |
| 4 | 11.95 | "And no —" + node chain + burst; jitter | sensor → cloud ✕ → app | glitch + zoom-through |
| 5 | 16.55 | dotted comet, laser rule, "This is CLAUDE OPUS 5.5" (scramble) | "This is EDGE AI / NPU 4.0 TOPS" | defocus |
| 6 | 20.55 | graph editor in perspective, cursor drag | "Instead of hand-tuning every threshold, by trial and error," | whip |
| 7 | 24.95 | "you basically tell Claude" + prompt box | "you basically show it examples" | defocus |
| 8 | 30.15 | terminal on a 3D floor; camera follows the typing; wire cubes | "Spot a cracked solder joint…" | glitch |
| 9 | 39.75 | ↵ then AND / THIS / WHERE / GETS / CRAZY. on orange | same words, on violet | fade |
| 10 | 42.55 | spark into a crossed node, L-line to "{ code }" | "The data never actually leaves the board." → { npu } | zoom-through (the box flies past) |
| 11 | 47.15 | heading whips in, panels draw with border streaks | "It runs the model itself as math." + model.c | whip |
| 12 | 51.55 | preview close-up, labels, two glares, pull-back + formula | SIGNAL, weights, activations, y = σ(W·x + b) | defocus |
| 13 | 60.95 | outlined word fills, film-strip whip, play button fills | "Then that math is compiled / layer by layer / and flashed onto the chip." | glare |
| 14 | 68.15 | FORM 2-B with a handheld camera following the typing and the strike line; stamp | sensor → cloud → server → reply ⟶ sensor → NPU → action; NO ROUND TRIP | defocus |
| 15 | 78.75 | dictionary entry turns hot | in·fer·ence | defocus |
| 16 | 84.55 | "you can literally tell Claude:" + cards; shape changes colour; loop | four commands, each visibly changing the preview | defocus |
| 17 | 97.75 | keyframe field scans in, a hot one jumps, all fall | 840 if-rules | glare |
| 18 | 102.35 | FORM 9 questionnaire, scroll, checklist | "Does this replace engineers?" Not really. | defocus |
| 19 | 111.35 | spark → ring node, arc to a box, laser rule | sensor → decision, "without writing a single rule." | defocus |
| 20 | 118.15 | PRETTY INSANE. heat-glow | PRETTY SMART. | fade |
| 21 | 120.75 | dark player, corner brackets, spark | end | — |
