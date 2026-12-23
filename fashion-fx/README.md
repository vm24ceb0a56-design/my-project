# 14 edit effects

A 23 second demo of fourteen fashion-reel edit effects, built entirely in code: no filmed footage and no real person.
To put the effects on your own clips, use the `fashion-edit-fx` skill.

```bash
NODE_PATH=$(npm root -g) node .claude/skills/reel-replicate/scripts/render.mjs fashion-fx /tmp/frames 30 3
ffmpeg -framerate 30 -i /tmp/frames/f_%05d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p -movflags +faststart fashion-fx/fashion-fx.mp4
```

- `main.js`: the list of shots, `[name, seconds, draw]`, and the end card.
- `post.js`: long exposure (`expose`) and the single look pass (`grade`).
- `model.js`: mannequin, two outfits, watch, lights.

Flips and strobes never go over three in any second, the usual limit for photosensitive viewers.

Credits: three.js r188 (MIT, licence in `vendor/`), Archivo Expanded (SIL Open Font License, in `fonts/`). The head is the AI-generated
mannequin from the `charles-3d-explainers` skill (see its `kit/models/NOTICE.md`), with the scalp smoothed.
