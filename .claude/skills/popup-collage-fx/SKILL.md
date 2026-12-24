---
name: popup-collage-fx
description: Turn the user's OWN pictures and clips into the fast pop-up collage look - x-ray heads, heat-camera hands, cut-out products popping dead centre, technical drawings traced from the picture, smear hand-overs, light tunnels, lightning, torn black and white collage, a word written in light - one command per effect, or a whole beat-timed edit from a simple cut list with fixed captions and grain. Use it whenever someone sends clips or photos and wants "those popup effects", "sick animations", a hype edit, moodboard reel, collage edit, x-ray or thermal look, product pops, a blueprint of their product, or a rapid-cut teaser, even if they only say "make my footage look like that reel". Local Python, no AI generator, no paid service.
---

# Pop-up collage effects

Learned frame by frame (all 733) from https://www.instagram.com/reel/Dc_iT1AqlyB/. Nothing from the reel is included. Proof: `demo/popup-collage-fx.mp4`, made by `demo/cut.json` from the pictures and clips in `demo/media/`.

## Quick start

```bash
cd .claude/skills/popup-collage-fx
pip install -r scripts/requirements.txt          # ffmpeg must be installed too
python3 scripts/popfx.py list                    # every effect and what it needs
python3 scripts/popfx.py pop shoe.jpg out.mp4 --len 1 --back dark
python3 scripts/popfx.py xray me.jpg look.png    # .png or .jpg out = one still, for a quick look
python3 scripts/popfx.py tunnel city.jpg out.mp4 --more me_running.mp4 --then thermal
python3 scripts/popfx.py cut list.txt out.mp4 --media my_folder --music song.mp3
python3 scripts/popfx.py check out.mp4           # flashes per second
```

`<effect> --help` shows its options. All take `--len --start --more --then a,b --w --h --fps --seed --grain --cutout --keep-shadow`.

**Cut list**, one shot a line: `file effect[+effect] length options`. Length `12f` (at 30 a second), `1b` (beats) or `0.4` (seconds).

```
@bpm 128
@tl YOUR NAME|DEC 2026
@tr TITLE
me.jpg     xray     12f  back=halo out=smear
me2.jpg    xray     9f   in=smear tint=#12a51c
shoe.jpg   drawing  5f   draw=0 title="THE SHOE" labels="Sole@.5,.95;Laces@.6,.3" width="280 mm"
shoe.jpg   pop      4f   size=.56
street.mp4 plain    1b   in=leak
me_run.mp4 writing  45f  text=YOURS
```

JSON does the same, see `demo/cut.json`. With `--music` each cut moves to the nearest hit. Work with `--scale .5 --fps 30`, or `--stills folder` for one picture per shot; render full size once.

## The effects

| Effect | Source it needs | When to use it |
|---|---|---|
| `pop` | one object, plain backdrop, or a cut-out PNG | product after product, same box; `--copies 3` multiplies it |
| `drawing` | one object, plain backdrop; you give the labels and sizes | explain a product, then cut hard into `pop` of it |
| `xray` | person or object, best from the side | the idea inside; the hero look |
| `thermal` | any clear subject | heat, hands; after another effect it recolours that |
| `smear` | anything with an edge near the middle | hand-over between two shots (`out=smear`, `in=smear`) |
| `parade` | a backdrop, plus 3 or more cut-outs in `--more` | a crowd that fills the frame, one pop a frame |
| `patches` | person or scene with real detail | close-ups stuck on the dark wide shot |
| `collage` | face or figure with light and shade | attitude: cut paper, tape, stitches |
| `tunnel` | picture with lights; `--more` a figure | speed, falling, jump to the next idea |
| `lightning` | any picture, best dark; `tunnel+lightning` | the biggest hit |
| `horizon` | figure with a clear outline | arrival; `--floor .4` floods the ground |
| `writing` | a word; a figure if you have one | the emotional line, held long |
| `stack` | figure below; `--more` round object, tiny figure | closing shot, long fade |
| `slats` | simple bright shape | person behind reeded glass |
| `tiles` | face or product in the middle | builds from squares, or `--mode break` |
| `ghosts` | face or figure | crowded edges, dark middle for a caption |
| `filmframe` | any clip | quiet insert in a film window |
| `duotone` | wide shot with empty space | a breath, light going down |
| `crt` | dark picture, one subject | old screen, surveillance |
| `invert` | anything | a hit of 1-2 frames, added after another effect |
| `plain` | anything | the clip as it is, with a slow push |

Joins: `smear`, and `in=leak` (pushed in behind a burning red film edge).

## Why the reel works

- **Bursts, then a breath.** 287 picture changes in 24.4 s. 202 pictures last one frame, 46 last two; then one shot holds 24, 37, 60 or 99 frames. Without the long holds it is only noise.
- **Match on shape.** Drawing, negative and photo sit in the same box. Keep `size` and `width` equal across pops.
- **One subject, dead centre**, on black, one colour or paper. The eye never has to search.
- **Things land, they do not slide in.** Full size on the first frame, a small settle after.
- **Captions never move.** Tiny lines in the same corners hold it together; they outlast the last picture.

What was in it, by frame (30 a second):

| Frames | What happens | Effect |
|---|---|---|
| 0-13, 25-26, 228-232, 258-261, 362-369 | x-ray head with halo, or in a green, red or magenta disc | `xray` |
| 5-9, 221 | everything right of a line pulled to stripes, new subject unwinds in 3-4 frames | `smear` |
| 14-19, 233-249, 349-361, 385-447, 545-580 | light tunnel, tiny figure; colours scroll, one loop in about 24 frames | `tunnel`, `thermal` |
| 20-24, 194-212, 285-317 | technical drawing 1-3 frames, negative, then the photo in the same place | `drawing`, `invert`, `pop` |
| 29-41 | torn threshold wall, one new figure a frame, flips to red | `parade` |
| 42-92 | glowing figure, line of light, orb; the floor floods at 68-72 and holds 24 | `horizon` |
| 93-112, 373-384, 534-544 | hands, grey to heat colours | `thermal` |
| 113-131, 170-186, 288-300 | jewellery pops; a ring goes 1, 2, 3; coins pile up | `pop --copies` |
| 132-153 | water drop in a blue film window, last frame negative | `filmframe` |
| 187-193 | street photos pushed in with a burning edge | `in=leak` |
| 213-221 | portrait with stitches, eye rings and tape | `collage` |
| 250-253; 270-282; 323-325; 343-348 | green screen; ghosts; loose tiles; slats | `crt` `ghosts` `tiles` `slats` |
| 331-342 | close-ups land on a dark wide shot, white for one frame, one every 2 | `patches` |
| 448-473 | bolt grows in 2 frames, thin tail for 20 | `lightning` |
| 474-533 | a word in soft light on a night field | `writing` |
| 581-617 | blue dusk, light goes down | `duotone` |
| 634-732 | dark disc above, head below, one tiny line, fade | `stack` |

Not rebuilt: skull (27-28), blurred hand (154-169), ribcage (318-322), gauge (326-330), waves (618-633). Use your own clips with `plain`, `pop` or `invert`.

## Flashing

The reel flips the whole frame between light and dark up to **18 times in one second**. That can trigger seizures. This tool allows **3 a second** by default, over the whole frame, quarters and ninths. In a cut list it turns a shot to its negative or holds the light back, and tells you which. Fast cuts between pictures of similar brightness are free: that keeps the pace. Do not raise `--flash-limit` for anything people will watch.

## How the subject is found

`--cutout auto`: transparency in the file if there is any; else U2-Netp, a 4.6 MB model (Apache-2.0) that runs on your own machine. It is downloaded once to `~/.cache/popfx` (set `POPFX_MODELS` to move it) and checked by its hash. Your pictures never leave the machine. If the model cannot be had it falls back to GrabCut and says so. In tests ISNet was 5 times slower and lost a white radio; GrabCut lost grey parts on a grey backdrop. Cast shadows are taken off; if that nibbles a grey subject use `--keep-shadow`. Look first: `popfx.py cutout in.jpg out.png`.

## Mistakes to avoid

- Overexposed white on white: no method finds that edge. Use another photo or your own cut-out PNG.
- Pops of different sizes: the match is gone. One box for the whole run.
- Every shot 3 frames long. Give every burst a hold of 20 frames or more.
- Drawings that draw themselves at this pace. In a burst use `draw=0`; only draw on when it is held.
- `xray` draws a brain and spine: not an anatomy picture. For objects use `--inside detail`.
- Invented sizes on a drawing. Labels and dimensions come from the user.
- A full-size render before the stills are right: 15 s at 1080p60 took 15 minutes here on a busy 4-core machine.
- Grain makes big files. Over a size limit, encode again with `-crf 20` to `22`; do not remove the grain.
- People, logos or footage the user has no right to use.

## How to check

1. `cut ... --stills folder`: is every cut-out clean, every subject centred?
2. Half-size preview, then look at each frame on a contact sheet: pace, joins, captions readable on light and dark.
3. `popfx.py check out.mp4` must say OK, on the final file and not only on the preview.
4. Score the three longest holds with the `frame-check` skill. Under 4 is not finished.

The demo's own pictures were rendered by `demo/source/` (three.js; it takes its mannequin from `fashion-fx/`). You need that only to remake them.
