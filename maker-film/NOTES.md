# Maker film

A frame-by-frame rebuild of https://www.instagram.com/reel/DfsGefbpaBc/ (1280x720, 30 fps, 201 frames) in original parts.
Output: `maker-film.mp4`, 1920x1080, 60 fps, 402 frames, no sound.

## Scene map (reference frame numbers, 30 fps)

| Frames | Scene | What moves | Hand-over |
|---|---|---|---|
| 0-3 | Spectacles, far | Square of construction lines opens from 136 to 238 px, fast then ever slower | Picture swap |
| 4-7 | Spectacles, open arms seen from the front | Square 260 to 323 px; dashed circle and diagonals follow | Picture swap |
| 8-11 | Spectacles, folded | Red tag at 9, data lines type at 17.5 letters a frame from 10 | Picture swap |
| 12-16 | Three-quarter view | Belt of the picture torn sideways on 12, 13, 14; COGITO pops at 13, behind the frame | Cut |
| 17-18 | Red page, white tiles with plus signs | Tiles follow the picture | Cut |
| 19-20 | Cream page, large red tiles | Everything starts to scale up, 1.3% | Cut |
| 21-25 | Three-quarter view | Zoom speeds up; black window with the blue picture opens at 23: 172, 304, 890 px wide | Window fills the frame |
| 26 | Fly-past | One long exposure of the blue picture, thirty separate exposures as thin even ribs, down and to the left; the blue window holds until 60 fps frame 51 | Cut |
| 27-32 | Hinge macro | 5 clusters of tracked points grow; from 30 two points in three and all orbits are redrawn every frame; Surface_02 at 32 | Points become boxes |
| 33-39 | Crossed boxes | Boxes are redrawn elsewhere every frame, overlay turns a little; Surface_03 at 36 | Fade |
| 40-43 | Four blue crops | 01 at 40, 04 at 42, all drift 1-3 px a frame | Cut |
| 44-45 | Plus signs on every dark spot, 26.7 px grid | still | Cut |
| 46-50 | Relief with red blocks and dashed arcs | Picture jumps each frame: scale 1.12, 1.036, .897, 1.0, shift -66, 0, +92, 0 px, .2 degree turn; some blocks change | Cut |
| 51-55 | White mosaic (dots, red dashes) over the table picture, 40 px cells | Cells spread; four blue crops at 53 | Colours swap |
| 56-63 | Red mosaic on black | Closes over the frame | Last cells join, cut |
| 64-104 | Five part cards | Shared edges slide, tops and bottoms travel in a wave to the right; arcs hang from the first card. Stem blinks out at 99, 100, 102-104 | Cards become letters |
| 105-117 | E R at 105, G at 110, O at 114 | Letters ride the same wave | Cut |
| 118-129 | ERGO SUM, red on black | Letters blink in out of line, drift 1.2 px a frame to the left | Cut to cream |
| 130-132 | Same line, straight | drift | Cut |
| 133-144 | SUM, 306 px capitals | 28.7 px a frame to the left, steady | Cut |
| 145-155 | Two lines and the switch (cap until 146) | COGITO runs left, SUM runs right, both braking; the switch turns 43 to 36 degrees, its stem tipping from right to left | Cut |
| 156-159 | X-ray | Switch turns, circle grows 253 to 261 px, data types | Cut |
| 160-161 | Red icon on paper | still | Cut |
| 162-166 | Switch written in characters on red | Three poses | Cut |
| 167-168 | Icon again, 48 then 33 px cells | Lines still run | Cut |
| 169-177 | Switch torn sideways around a blue window (172) | O and G part at 170; S, U, M fall away at 171, 173, 175 (20, 80, 180 px); F at 174, A at 176 | Cut |
| 178-183 | F, A, C (179), I (180) and the part window | hold | Letters snap into line at 184 |
| 184-192 | FACI + picture square | Picture changes every 2 frames, square grows 310 to 352 px | Camera starts |
| 193-200 | Fall into the square | Scale 1.05, 1.08, 1.29, 1.5, 1.86, 2.29; the drawing takes over at 198 and fills the frame at 200 | End |

## How it is made

- `src/data.js` holds the measured tables; `key()` runs a monotone curve through them, so 60 fps falls between the measured frames without overshoot.
- Letters are Archivo (width 125, weight 510), each fitted to the ink box measured in the reference (`LET` in `src/kit.js`).
- `bake/` is a small path tracer over signed distance fields (C++). Spectacles, keycap, clear housing, stem, spring, gold contact
  and base are modelled there; `bake/bake.sh` writes the stills in `assets/`. Everything else (blue, x-ray, relief, drawing, tiles, characters) is made
  from those stills in `src/filters.js` when the page opens.
- `src/turn.js` turns the switch (147-171): ten bakes from 43 to 25 degrees, each row then moved to the measured place of stem, plate and base.
- Painted on top, in code: `src/glints.js` (light on the cut-out housing, placed in mm with the bake's camera), `src/glass.js` (streaks, coil and splinters
  in the frosted housing), `src/xray.js` (x-ray pieces laid out as measured, then broken up like film), `src/crops.js` (blue details), `src/sketch.js` (hatching).
- `node render.mjs . <out> 60 1` renders every frame, `node render.mjs . <out> frames 22,72` renders stills by reference frame number.

- `bash bake/bake.sh` rebuilds the stills. If a camera there changes, change its `lens(...)` line in `src/assets.js` too.
- Card names bob on a cosine: 13 to 35 px above the card, 14 frames a turn, each card 2.9 frames ahead of the one before.

## Colours (sampled)

Red 233,44,38. Cream 240,236,224. Paper 250,248,244. Drawing page 249,250,244. Blue window 4,29,99. X-ray page 2,3,8.

## Substitutions

- All photographs are original 3D parts of the same kind, pose and colour. No name, maker or logo appears.
- Small type is Manrope with a redrawn y. COGITO ERGO SUM / FACIO is the common Latin phrase.

## What still differs

- The parts are my own models: the stem cross is turned a little differently and narrower, the base of the cut-out switch is plainer and its far lug more solid.
- Clear housing: a slightly squarer pose, an A-shaped front post and more regular coil lines than the photograph.
- Cards: the spring has more turns; the hooked legs under the rim are darker.
- Drawing: the housing hatching runs in straighter strokes, the stem body shows more of its outline.
- X-ray: same pieces and places, simpler inner detail.
- Turning switch: the pink column bows a little at 169-171 because rows are shifted, not modelled.
- Tracked points, orbits, boxes and red blocks (27-50) follow the count and spread of the reference, not each single position.

`maker-film-slow.mp4` is the same film at 80% speed: `node render.mjs . <out> 75 3`, then encode those frames at 60 fps.
