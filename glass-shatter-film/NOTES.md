# 3D glass shatter

1440x1800, 60 fps, 4.3 s, silent. Space in the code is the reference's 720x900; its pictures change about 12 times a second, ours move smoothly through the same poses.

| Reference frames (30 fps, first = 1) | Time | What happens |
|---|---|---|
| 1 | - | black, skipped |
| 2-19 | 0.03-0.60 | panel turns from -53 to about 60 degrees; a wedge of light grows into a bar, two bars plus a round light at 0.43 |
| 20-21 | 0.63 | almost edge-on, bright frame |
| 22-30 | 0.70-0.97 | swings on to the back face (195 degrees), bars at the top left |
| 31-46 | 1.0-1.5 | peak 197 degrees, slow drift back; bars at 45 degrees; cracks start at 1.23 |
| 47-79 | 1.53-2.6 | bars steepen and slide right, round light swells in; panel moves back 63 px, then forward; cracks meet at 2.5 |
| 80 | 2.633 | breaks in one frame into 19 pieces |
| 81-130 | 2.67-4.3 | pieces drift and tilt 30-55 degrees, exponential slow-down, almost still by 4.1 |

- `data-panel.js`, `data-shards.js`: numbers measured by fitting a camera, a box and 19 slabs to the reference frames.
- `panel.js`, `shards.js`: geometry per time. `shaders.js`: lights, glow, shadow, grain. `title.js`: text and badge.
- Lights are three shapes in the plane of the mirror image, with their own measured motion. One fixed light room does not explain the reference (the same angle shows different reflections at 0.5 s and 1.0 s).
- The reference cuts the slab sides at x 77 and 642; kept on purpose.
- Fonts: Montserrat Black and Source Sans 3 Bold, both OFL. three.js: MIT.

Render: `NODE_PATH=$(npm root -g) node render.mjs <out> all 3 90` (repeat until 0 left), then
`ffmpeg -framerate 60 -i <out>/f_%04d.png -vf "scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p" -c:v libx264 -preset medium -crf 15 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart -an glass-shatter-film.mp4`
