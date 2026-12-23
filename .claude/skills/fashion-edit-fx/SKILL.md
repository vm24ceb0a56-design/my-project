---
name: fashion-edit-fx
description: Fourteen fashion-reel edit effects - low shutter, inverted, match cut, detail shots, lens distortion, object reveal, object pop, directional blur (whip), silhouette, flash, inverted in a shape, mask overlay, rotoscope, low shutter motion - applied to real footage with one tested ffmpeg script, or built from scratch in three.js. Use when the user asks for any of these effects by name, for a "fashion edit", "low shutter", "ghosting head shake", "strobe", "cut-out pop", "whip transition", or wants footage to look like a streetwear or fashion reel.
---

# Fashion edit effects

Demo of all fourteen: `fashion-fx/fashion-fx.mp4` (source in `fashion-fx/`).

## Pick the route

- **The user has footage:** `scripts/fx.py` (ffmpeg only, no other install).
- **No footage, or a product or mannequin shot is enough:** build it in code from `fashion-fx/`.

## Which effect, when

| # | Effect | Script name | What makes it work | Use it for |
|---|---|---|---|---|
| 1 | Low shutter | `low-shutter` | One long exposure (0.1-0.4 s) of a moving head; ends of the move stay sharpest | A shake or turn on the beat |
| 2 | Inverted | `invert` | Whole frame to negative, on and off in hard steps | Drum hits |
| 3 | Match cut | `match-cut` | Same pose, size and position on both sides of the cut | Outfit changes |
| 4 | Detail shots | `detail` | Very close, very short (under half a second each) | Showing fabric, zips, jewellery |
| 5 | Lens distortion | `lens` | Fisheye bulge plus red/blue fringe that grows toward the edge | Attitude, close faces |
| 6 | Object reveal | `object-reveal` | Something crosses close to the lens; the new shot sits behind its trailing edge | Hiding a cut |
| 7 | Object pop | `object-pop` | Subject cut out with a white edge, overshoots in size; the rest goes grey | Selling one item |
| 8 | Directional blur | `directional-blur` | Fast move out, fast move in, same direction, blur along the move | Whip between places |
| 9 | Silhouette | `silhouette` | Bright background, subject almost black, only a thin rim | Opening or tension |
| 10 | Flash | `flash` | One or two frames blown out, then falls darker than normal | Photo-shoot feel |
| 11 | Inverted in a shape | `invert-shape` | Negative only inside a growing circle | A softer version of 2 |
| 12 | Mask overlay | `mask-overlay` | A second clip plays inside the subject's outline | Texture or detail inside a person |
| 13 | Rotoscope | `rotoscope` | 12 drawings a second, three flat tones, white edge, one loud colour | The poster moment |
| 14 | Low shutter motion | `low-shutter-motion` | Trails behind a sharp last exposure | Walking or arm moves |

## On real footage

```bash
python3 .claude/skills/fashion-edit-fx/scripts/fx.py list
python3 .claude/skills/fashion-edit-fx/scripts/fx.py low-shutter in.mp4 out.mp4 --at 1.2 --len 0.8 --amount 0.7
python3 .claude/skills/fashion-edit-fx/scripts/fx.py directional-blur a.mp4 out.mp4 --second b.mp4 --at 1.5 --dir up
python3 .claude/skills/fashion-edit-fx/scripts/fx.py rotoscope in.mp4 out.mp4 --matte matte.mp4
```

- `--amount` (0 to 1) is the strength. `--at` and `--len` (seconds) limit it to a part. `--at` is the cut point for `match-cut`
  and `directional-blur`. The length and the first clip's sound are kept.
- Clip two starts from the same time as clip one, so line it up first (`match-cut`: same pose at the cut).
- `object-pop`, `silhouette`, `mask-overlay` and `rotoscope` need a **matte**: a black and white video, white = subject. Ask the
  user to export one from their editor's background remover (CapCut, After Effects, Resolve), or key a plain backdrop:
  `ffmpeg -i in.mp4 -vf "chromakey=0x00ff00:0.18:0.05,format=yuva420p,alphaextract,format=yuv420p" matte.mp4`. The script can't find a person by itself.
- `object-reveal` slides a soft black bar over the cut. A real object passing the lens looks better: film one.
- Low shutter needs real movement in the shot. On a still face it does nothing.

Only edit footage the user filmed or has the right to use, and don't use these to make a real person appear to do something they didn't.

## Built in code

`fashion-fx/post.js` holds the two parts everything uses:

- `expose(slot, set, {n, w})` renders the scene `n` times inside one frame, moves things with `set(q)` (q from 0 to 1) and
  averages in linear light. Every blur in the film is this, so it is real motion blur. `w` weights the samples: heavy ends give effect 1's double face, a heavy last sample gives effect 14.
- `grade(texture, {...})` is one pass for the rest: barrel, fringe, directional blur, exposure, invert, circle, three tones,
  outline, masks, grain.

`fashion-fx/main.js` is a list of `[name, seconds, draw]`. To reuse one effect, copy its row and give it your scene.

## Edit rules

- 1 to 2 seconds per effect, cut on the beat. Two of the same kind side by side cancel out.
- Mostly black and white; one loud colour once (here red, effects 7 and 13).
- High contrast: white background nearly clipped, clothes nearly black, one hard key light from the side.
- Flash and invert can trigger seizures: never more than three flashes in any second. The script and the demo both keep to that.

## Check before sending

Look at 6 to 8 frames in a row across every cut, not only the middle of a shot. Then count frames with
`ffprobe -count_frames` and compare with length x fps.
