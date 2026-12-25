# Handoff: IN BETWEEN reel

Branch: `claude/project-thread-22nryo` (merged from claude/project-thread-qemkxu, -umhnov, -1hk6ns,
vigilant-rubin-17m8on, so motion-craft docs, Sanzo Wada palettes and claude-clips are all here).

## Brief (from Meghana)
One professional "banger" clip using every transition family learned from the 23-reel breakdown, as a
test. Desktop 16:9, 1920x1080, 60 fps. No audio yet: she will gather sound-effect sources; deliver a
timing sheet for hits and whooshes. Push every rendered frame to git as it is made.
Standard agreed: one easing family, spring physics with real overshoot and settle, one light direction,
no flicker or jitter, no chromatic aberration or lens-flare clutter, subtitle safe zone, nothing
imitating other brands.

## Files
- `STORYBOARD.md`: the scene list with times and the transitions each uses (the plan to build).
- `motion-kit.mjs`: copy of docs/motion-craft/motion-kit.mjs (easing, springs, shutter samples).
- `fonts/`: Archivo Black, Instrument Serif Italic, JetBrains Mono, Inter (OFL, licences included).
- `thumbs/`: 42 stills (480x270) cut from the Claude-made clips only, for the carousel and wall.
- `lib.js`, `scenes.js`, `main.js`, `index.html`: the film (Canvas 2D, `window.render(t)`).
- `render.mjs`: Playwright renderer, frames to `frames/`, parallel pages.
- `renders/frames/<scene>/`: rendered frames as JPG, pushed per scene.

## Status
See the checklist at the bottom; it is updated as work lands.

## How to continue
1. `node render.mjs` (or with a frame range) renders PNG frames to `frames/`.
2. `ffmpeg -framerate 60 -i frames/f_%05d.png -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p in-between.mp4`
3. Check frames for popping, flicker, text outside safe zones; fix and re-render.

## Checklist
- [x] Storyboard
- [ ] Source written
- [ ] Frames rendered and pushed per scene
- [ ] QC pass
- [ ] MP4, contact sheet, SFX-TIMING.md pushed
