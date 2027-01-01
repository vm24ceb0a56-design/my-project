# Wall punch

6.13 s, 1920x1080, 60 fps, with sound. A study of https://www.instagram.com/reel/Df7xZclKaxI/ (sound by mik_gameaudio on an
animation by hexal), matched drawing by drawing: 184 drawings, 30 a second. Every drawing here is our own and no audio of the
reel is in it. The staging follows the original closely, so keep it as a practice piece: do not use it in a client film.

| Frames (30 a second) | What happens |
|---|---|
| 0-39 | stands, leans, coils |
| 39-57 | star in the fist, smolder burst, ink impact drawings, black smolder |
| 57-83 | arm locks, light band, colour streams behind the body, second wind-up |
| 83-93 | the fighter turns into light, white smolder in the beam |
| 93-109 | time stops: burning disc, shock rings |
| 109-133 | the wall dents, cracks, breaks |
| 133-149 | sparks in the dark, white smolder beam, blast |
| 149-184 | smolder blown away, stands up |

| File | What it does |
|---|---|
| `ink.js` | brushes, dry strokes, glints, split-colour light |
| `body.js` | the see-through fighter and its poses; colour goes down first, a few lines are inked again on top |
| `smolder.js`, `smoke/` | baked smoke stills as white light or black ink, for the impact frames (from `smoke-and-slash-fx`) |
| `dust.js` | the dust after the blast: big flat puffs and brush hatching, redrawn every 2 or 3 drawings |
| `scenes-a.js`, `scenes-b.js`, `main.js` | the shots, shakes and extra smolder |
| `cues.json`, `samples/` | the sound: 95 cues from 73 free recordings, sources in `samples/SOURCES.md` |

Changed on purpose: frame 147 is light on black, 149 is not inverted, 49 and 51 hold the drawing before them, 52 is dark smolder and 151 is lighter (the original flashes more than three times a second,
which is not safe for everybody).

Render, from this folder:

```bash
node ../.claude/skills/reel-replicate/scripts/render.mjs . OUT 30 2          # 184 drawings; repeat each twice for 60 fps
python3 ../.claude/skills/layered-sound/scripts/score.py cues.json mix.wav
python3 ../.claude/skills/layered-sound/scripts/follow.py mix.wav REFERENCE.wav wall-punch.wav --start 8.2
```

`wall-punch.wav` is the finished sound, so the reference is not needed to join it to the picture.
