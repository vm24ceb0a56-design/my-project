# Fire hurricane

A 9 second toon-fire effect built in code (three.js): a spark pulls in ribbons, swells into a plasma ball, is squashed flat,
shoots up as a thin beam, explodes into a fire hurricane, then collapses. The swirl is flung out as long
curves that cool, thin out and fade, and burning paper flakes drift on in the wind. Four short impact frames mark the hits (it flashes briefly at 2.5, 3.4 and 6.6 s).

```bash
NODE_PATH=$(npm root -g) node .claude/skills/reel-replicate/scripts/render.mjs fire-hurricane /tmp/frames 60 3
ffmpeg -framerate 60 -i /tmp/frames/f_%05d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p -movflags +faststart fire-hurricane/fire-hurricane.mp4
```

- `timeline.js`: every beat in one place (sizes, bend, glow, smoke, shake). Change the timing here.
- `ribbons.js`: every line. `HOOPS` is the burst, `release` the ending. All lines pass through `flow`, which lets their direction change only gradually, so none has a corner.
- `ash.js`: the burning flakes, in three depths (tiny behind, tumbling round the fire, large and soft near the lens).
- `check-curves.mjs`: measures how tightly every line bends in every frame: `node --experimental-default-type=module fire-hurricane/check-curves.mjs`.
- `shaders.js`: the room, smoke and haze, the column, the flakes, the impact frames, the glow.
- `vendor` links to `fashion-fx/vendor` (three.js r188, MIT).

Why it reads: four flat fire tones with hard edges (white, yellow, amber, red), a pure yellow outline, unbroken curves
with pointed tips, haze that separates the fire from the room, and a dull grey room, so the fire is the only loud colour.

Study of a VFX shot by @stylizedstation, seen in a sound-design reel by @blooodyuki. All shapes and code here are rebuilt from scratch; credit them if
you post it.
