---
name: window-cuts
description: Cut hard-edged windows from one shot into another on the beat - day and night, before and after, sketch and product, old and new - from two of the user's own clips or pictures. Use for rhythmic rectangle cuts, day to night edits, before/after reveals, travel or city edits, and beat-synced comparisons.
---

# Window cuts

Two versions of the same view. Rectangles of the second jump around inside the first, quicker and quicker, follow one
subject, then take over the whole frame.

```bash
python3 scripts/window_cuts.py day.mp4 night.mp4 out.mp4 --seconds 8 --focus "0.2,0.5 0.25,0.2" --over-steps 10
```

| Option | Does |
|---|---|
| `--focus "x,y x,y"` | path of the subject from 0 to 1; one window always holds it |
| `--beat 120` | cuts land on half beats of the music |
| `--over-steps 10` | the inner clip moves in 10 steps a second, like a timelapse |
| `--end open` | stop on windows instead of the full change |
| `--size 1080x1920` | upright |
| `--seed` | another arrangement |

Needs Python with numpy and opencv-python, and ffmpeg. The result has no sound: add the music afterwards.

## What makes it work

- Same camera, same place. Lock the camera or line the clips up first: a horizon that jumps kills the trick.
- One loud colour in the whole film, on the subject (an orange moon in teal and navy).
- Hard edges only. No soft masks, borders or shadows.
- Calm start, fastest at two thirds, calm again before the full change.
- **Safe to watch:** one step never switches more than 18% of the frame. Check the result anyway with
  `promo-film-playbook/scripts/check_film.py`, because bright against dark at speed can still flash.

## Demo

`demo/window-cuts.mp4`: our own lake by day, night in the windows, the moon as subject. Rhythm studied from
https://www.instagram.com/reel/DeFuBcizXC9/.
