# Prism shades film: shared brief

A faithful replica, in code, of a 31.04 s product film for sunglasses: 776 frames, 25 fps, 1280x720. Timing, camera, light and
transitions matter most. Names, logos, signature and sound are invented; no picture of the reference goes
into this folder; measured positions and small grids of measured background colours do.

- Reference frames stay outside this folder and are never copied here
- Render one shot: `<python with bpy 5.3 and scipy> render.py <shot> <out> <frames> [width] [samples] [threads]`
- Test small: width 640, 8-16 samples, `threads` 2 (4 cores are shared by three builders). Each command under ~90 s. No full renders.

## World and joints (units: mm)
x = viewer's right in the front view, z = up, the glasses look towards -y (a camera at -y sees the front). Frame front about 146 wide,
centred on x = 0, front surface near y = 0. Temples run back along +y from x = +-68 or so.
Metal module: box 22 (along the temple) x 11 (thick) x 22 (high), its origin at its centre. In its own space: +X runs along the temple
towards the ear, +Z up, -Y is the OUTSIDE face with the black/steel dial, +Y the INSIDE face with the purple disc mechanism.
The temple arm's origin is the middle of its front end (touching the module at local X = +11), it runs along +X.
The frame's end piece meets the module at local X = -11. On the other side of the head everything is mirrored.

## Files
- `parts/materials.py`: shared (owner: glasses builder; others may import, not change)
- `parts/glasses.py` (glasses builder): `build_front(scene)`, `build_arm(scene, side)` (colour-band arm with core wire, print),
  `assemble(scene, open_deg=0)` returning a dict of root empties and parts by name; it uses `parts/metal.py`
- `parts/metal.py` (metal builder): `build_module(scene)` (box, dial, disc, ring, screws, hinge as separate named parts under one empty),
  `build_dial`, `build_hook`, `build_tool`, `build_ribbed_arm`. Deliver a first usable version EARLY: others depend on it
- `shots/<name>.py`: `build(scene)`; Blender frame = reference frame. Set keyframes at least every place the speed changes
- `post/` (graphics builder): the 2D opening, glitch transitions, overlays, logo end, and the page that joins everything

## Shots (first plan; the exact cuts are in `final.sh` and `post/plates.js`)
| shot | frames | what | owner |
|---|---|---|---|
| open | 0-122 | glitch bar grows on grey, cubes burst, becomes a colour beam | graphics |
| side | 123-161 | outside of arm, module and frame, slow push | glasses |
| mech | 162-200 | purple disc mechanism, macro, foreground blur | metal |
| top | 201-240 | folded glasses from above, camera rises | glasses |
| dial | 241-284 | steel dial on ribbed blue panels | metal |
| tool | 285-324 | X-shaped steel tool rises on a blurred colour field | metal |
| dock | 325-352 | tool flies in and docks in the dial | glasses |
| plate | 353-380 | black module face, macro, slow turn | metal |
| disc | 381-410 | purple disc macro, shallow focus | metal |
| pull | 411-438 | arm with print slides off its hook | glasses |
| arms | 439-478 | band arm and ribbed arm on an orange to cyan field | metal |
| build | 479-518 | dial, hook and ribbed arm assemble | metal |
| swap | 519-550 | band arm turns into ribbed arm (two renders: arm_a, arm_b; the graphics builder makes the block glitch between them) | glasses |
| lens | 551-579 | lower frame corner macro | glasses |
| rim | 580-600 | lens and rim slide past | glasses |
| turn | 601-637 | whole glasses, three-quarter, turning | glasses |
| front | 638-688 | front view; glitch burst at the start, colour wipe at the end (graphics) | glasses |
| logo | 689-775 | signature and wordmark on pale grey | graphics |

## Names (all invented)
NILO VARREN, ORVIA VALENCIA, "orvia (O) VALENCIA" with an own ring mark, an own hand-drawn stroke signature "N. Varren",
"SPAIN / CAT 3N", "PRISMA VECTRA", "LIMITED EDITION 1-500".
The dial's cut-out must be our own mark with the same weight and position (two bent bars facing each other), not a trace of the reference.

## Rules
Measure on the reference instead of guessing: positions of 3-4 points per key frame, then fit the camera. Motion blur is on (shutter .5).
Same frame, same picture, in any order (no unseeded randomness). Files under 400 lines. Python: clear names, small functions.
Write only your own files, plus scratch in your folder. No commits, no pushes. No paid tools. Do not stop programs you did not start.
