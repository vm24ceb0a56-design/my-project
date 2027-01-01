# Ember eye film: shared rules
Reference: 1276x718, 30 fps, 447 frames (0-446), 14.9 s. Our film: 1920x1080, 60 fps, same length, silent for now. Frame numbers below are reference frames (0-based) and may be fractional.
Every scene file exports `scenes = [{ from, to, z, load(), draw(g, f) }]`. `g` is a cleared 2D canvas scaled to reference units. Same f = same picture, in any order (use `hash`, never Math.random or time). Leave transparent what must show the layer below.

| File | Frames | z | Job |
|---|---|---|---|
| light.js | 0-104.99 | 5 | line of light, burning eye, fly through the pupil, light-speed, letter spin, logo, zoom to the dot that becomes the cursor |
| prompt.js | 104 (whole cursor from here; light.js keeps only the leaving "U" at 104) -191 | 3 | cursor, typing, 3D prompt box, orange ring, button, portal |
| wall.js | 183-311 | 1 | curved wall of websites, fast pans, camera tips up, tunnel, dive into the ring |
| laptop.js | 303-377 | 0 | laptop flies up spinning, opens, "All eyes on you.", eclipse on screen, push into white |
| light.js (second scene) | 376-447 | 5 | white, sun horizon, "Build with VYX.", ending |

Joins: prompt.js punches a circular hole at 183-191 (the portal) through which wall.js shows. wall.js leaves the inside of its orange ring transparent for about 301-311 so the laptop scene shows through and takes over; laptop.js draws its own dark red-black background. At 376-377 the frame is plain white.

Names: the studio "VYU" becomes "VYX" (keep the amber dot). Sites: arone -> "arora" (watch in place of the o: ar O ra), sovéa -> "miréa" (yellow v becomes the middle letter behind the bottle), ember, night, bond, still, aura and the burger and dark green map sites: generic words, keep the look. No real brands on objects (watch dial, laptop, car).
Everything drawn in code (canvas, WebGL shaders, three.js in vendor/). Font: Inter Tight (loaded), others only if free (OFL) with licence in fonts/.
Motion blur is a big part of the look: average several sub-frames (0.5 frame shutter) where the reference is blurred.
Light and glow come first: match pixel values, cores near white-yellow, falling to orange, to deep red, to black. No banding: add tiny noise on big gradients.
