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
- `render.mjs`: Node renderer using @napi-rs/canvas (no browser needed), 4 parallel processes.
- `renders/in-between.mp4`: final picture, 1920x1080, 60 fps, 33.5 s, no audio (12 MB).
- `renders/contact-sheet.jpg`: one still per scene.
- `renders/frames/<scene>/`: every rendered frame (2010) as JPG q88, one folder per scene.
- `SFX-TIMING.md` and `cues.json`: where each sound effect lands (time, timecode, frame).

## v3 (Dec 25)
Cut to the approved gravity track; see STORYBOARD.md (frame table), BUILD-SPEC.md (rules and element
inventory) and SFX-TIMING.md (picture map against the music). Scene modules: scenes_smolder.js, scenes_words.js,
scenes_devices.js (built by parallel builders), scenes_c.js; main.js holds the timeline (SEGS). v2 timeline is
main_v2.js. Preview with the track: renders/in-between-with-track.mp4.

## Status
See the checklist at the bottom; it is updated as work lands.

## How to continue
1. `npm i @napi-rs/canvas` in a tools folder, then `NAPI_CANVAS_DIR=<that folder> node render.mjs frames` renders
   PNG frames to `frames/` (about 90 s for the whole film). `node render.mjs stills 12.5,20` for single stills,
   `node render.mjs cues` rewrites SFX-TIMING.md. `index.html` previews in a browser (`?t=12.5` for one frame).
2. `ffmpeg -framerate 60 -i frames/f_%05d.png -c:v libx264 -crf 18 -preset slow -tune animation -pix_fmt yuv420p -movflags +faststart in-between.mp4`
3. Check frames for popping, flicker, text outside safe zones; fix and re-render.

## Checklist
- [x] Storyboard
- [x] Source written
- [x] Frames rendered and pushed per scene
- [x] QC pass (two review passes; fixed label overlaps, band gaps, ripple pop, card shading, loop seam)
- [x] MP4, contact sheet, SFX-TIMING.md pushed
- [ ] Sound design: to be added from Meghana's sources, following SFX-TIMING.md
