# Fire hurricane

A 7.3 second toon-fire effect built in code (three.js): a spark pulls in ribbons, swells into a plasma ball, is squashed flat,
shoots up as a thin beam, explodes into a fire hurricane, then collapses into a red glow.

```bash
NODE_PATH=$(npm root -g) node .claude/skills/reel-replicate/scripts/render.mjs fire-hurricane /tmp/frames 60 3
ffmpeg -framerate 60 -i /tmp/frames/f_%05d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p -movflags +faststart fire-hurricane/fire-hurricane.mp4
```

- `timeline.js`: every beat in one place (sizes, bend, glow, smoke, shake). Change the timing here.
- `ribbons.js`: ribbons, shock rings, rings that fly past the lens, embers.
- `shaders.js`: the room and smoke, the column, the glow.
- `vendor` links to `fashion-fx/vendor` (three.js r188, MIT).

Why it reads: four flat fire tones with hard edges (white, yellow, amber, red), a pure yellow outline, ribbons that taper and tear
instead of fading, and a dull grey room, so the fire is the only loud colour.

Study of a VFX shot by @stylizedstation, seen in a sound-design reel by @blooodyuki. All shapes and code here are rebuilt from scratch; credit them if
you post it.
