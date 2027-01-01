# Showreel film

Every scene of https://www.instagram.com/reel/DhTd7PZidUb/ (733 frames, 23.976 fps, 1280x720) rebuilt in code at 1920x1080, 60 fps.
Real brands, products and people are replaced by invented ones; the one real mark is Claude's, asked for by the user in place of the original's AI scene.

`main.js` plays the scenes; each file in `scenes/` exports `scenes: [{ from, to, load, draw(g, f) }]`, `f` = the original's frame number (fractions allowed).
`HOLD` in `main.js` lets a stretch last longer than in the original.

    ONLY=title node render.mjs <out> ref 10,50     stills by original frame number
    node render.mjs <out> all 2 100                every frame, 100 seconds at a time
