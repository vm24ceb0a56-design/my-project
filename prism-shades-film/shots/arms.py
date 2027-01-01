"""439-477: the colour-band arm and the ribbed arm, each with its hook, turn from their bent top view to their flat side view
on a still orange-to-cyan field. (The two square insets and all lines are drawn by the graphics layer.)"""
import bmesh
from parts import glasses as G, metal, metal_paint as P, metal_shot as S
from parts.metal_arm import RIB_PITCH, RIB_WIDTH, arm_section

FIRST, LAST = 439, 477
FOCAL = 6000
# azimuth, elevation, roll, x and y of the front end's middle, pixels per mm (see metal_shot.view_camera)
BAND = {439: (32.36, 51.55, 225.83, 943.04, 82.27, 6.19), 444: (25.13, 39.21, 218.99, 882.91, 115.34, 5.57), 449: (19.47, 25.2, 214.1, 843.93, 141.47, 5.19),
        454: (15.89, 12.17, 211.62, 820.12, 156.74, 5.02), 459: (14.23, 1.25, 210.34, 801.72, 169.54, 4.92), 465: (13.25, -8.53, 209.32, 786.62, 181.41, 4.84),
        471: (12.63, -16.71, 208.88, 773.3, 192.37, 4.78), 477: (11.86, -24.34, 208.25, 761.98, 203.14, 4.71)}
RIB = {444: (5.9, 203.13, 213.84, 289.75, 650, -5.9), 449: (1.21, 197.7, 213.58, 343.17, 603.02, -5.52), 454: (-2.73, 192.39, 212.26, 377.1, 573.18, -5.35),
       459: (-5.49, 187.97, 211.61, 405.41, 554.85, -5.25), 465: (-8.08, 184.01, 210.47, 430.23, 536.63, -5.15), 471: (-9.93, 180.94, 209.85, 453.26, 526.22, -5.1),
       477: (-11.09, 178.19, 209.12, 471.92, 517.01, -5.04)}

WARM = S.profile({-430: '400005', -256: '730008', -176: '8a030d', -96: 'a21c15', -16: 'b64226', 64: 'c6693a', 144: 'd28b58', 224: 'dba579', 304: 'deb895', 384: 'dfc7ad',
                  464: 'e2d0bc', 544: 'e2d8d3', 624: 'dfdcdc', 784: 'dfe0e4', 1300: 'dce3ea'})
SLANT = S.curve({-60: -90, 6: 0, 180: 152, 360: 232, 540: 340, 712: 420, 780: 452})
CYAN = (.07, .69, .8)


def field(x, y):
    y = max(-60, min(780, y))
    base = WARM(x - SLANT(y))
    away = ((x - 1300) ** 2 + ((y + 30) * 1.25) ** 2) ** .5
    share = 1.0 * 2.718 ** (-(away / 250) ** 1.3)
    return [b * (1 - share) + c * share for b, c in zip(base, CYAN)]


def surroundings(scene):
    """Bright to the right and above, warm to the left, dark in front, so the black ribs get white glints and orange gaps."""
    n, (x, y, z), is_camera, colour = S.world(scene)
    side = n.ramp(n.math('MULTIPLY_ADD', x, .5, .5), [(0, '5a0a04'), (.25, 'b85a30'), (.45, 'c8a890'), (.6, 'd8dade'), (1, 'c4ccd2')])
    front = n.step(y, .15, -.75)
    glint = n.math('MULTIPLY', n.step(z, .25, .6), n.step(z, .95, .7))
    c = n.mix(n.math('MULTIPLY', front, .93), side, (.02, .02, .022, 1))
    n.put(colour, n.mix(glint, c, (.1, .1, .11, 1)))


def other_side(views):
    """The fit cannot tell the two flat sides apart; this is the same outline seen from the side where the core lies open."""
    return {f: (az + 180, el, roll, x, y, -s) for f, (az, el, roll, x, y, s) in views.items()}


def rib_light(n, across, x, height):
    """A thin bright rim on every rib; on the lower half of the picture a whole flank turns white, more so towards the tail and later on."""
    late = n.new('Value').outputs[0]
    S.key_each(late, 'default_value', S.curve({439: .25, 449: .4, 459: .8, 465: 1, 477: 1}), FIRST, LAST)
    end = RIB_WIDTH / RIB_PITCH
    rim = n.math('MULTIPLY', n.step(across, end * .8, end * .88), n.math('MULTIPLY_ADD', n.math('MULTIPLY', n.step(height, .3, .9), n.step(x, 40, 110)), .15, .02))
    flank = n.math('MULTIPLY', n.step(across, end * .46, end * .54), n.step(height, -.08, -.22))
    flank = n.math('MULTIPLY', n.math('MULTIPLY', flank, n.math('MULTIPLY_ADD', n.step(x, 5, 75), .87, .02)), late)
    return n.math('MAXIMUM', rim, flank)


def outline_skin(arm):
    """Fully clear skin with only a dark outline, so the ribs keep their black and white."""
    m, n, out = S.material('outline_skin')
    clear, view = n.new('BsdfTransparent'), n.new('LayerWeight')
    n.put(out, n.mix_shader(n.step(view.outputs['Facing'], .62, .8), clear.outputs[0], n.emission(S.M.lin('0c0c0e'))))
    arm['skin'].data.materials[0] = m


BAND_STOPS = [(0, '2a8c9c'), (.07, '1560a4'), (.17, '05206e'), (.3, '010112'), (.42, '010103'), (.62, '020104'), (.7, '35083a'), (.78, 'b0121c'), (.86, 'e25a18'), (.94, 'ecc21e'), (1, 'd9b860')]
SQUEEZE = {439: .66, 444: .72, 449: .82, 456: .95, 477: 1.02}      # early on the arm is mostly black, the colours keep to its edges


def band_paint():
    """Colour band by height on the arm: blue edge, black, then red to yellow at the other edge, dying out to black towards the tip."""
    m, n, out = S.material('band_paint')
    _, x, height = P.rib_place(n)
    early = n.new('Value').outputs[0]
    S.key_each(early, 'default_value', S.curve(SQUEEZE), FIRST, LAST)
    reach = n.math('MULTIPLY', early, n.ramp(n.math('DIVIDE', x, 125), [(0, 1.2), (.1, 1.06), (.3, .74), (.5, .5), (.7, .36), (1, .3)]))
    colour = n.ramp(n.math('MULTIPLY_ADD', n.math('MULTIPLY', height, .5), reach, .5), BAND_STOPS)
    n.put(out, n.emission(colour))
    return m


def bare_tip(band, shell, start=40):
    """Behind the front end the colour reaches the surface and the clear plastic ends, so no pale outline is left there."""
    band.data.materials[0] = band_paint()
    for v in band.data.vertices:
        h, t, cy, cz = arm_section(v.co.x)
        grow = min(1, max(0, (v.co.x - 8) / (start - 10)))
        v.co.y = cy + (v.co.y - cy) * (1 + grow * .7 / (t - .7))
        v.co.z = cz + (v.co.z - cz) * (1 + grow * .7 / (h - .7))
    mesh = bmesh.new()
    mesh.from_mesh(shell.data)
    bmesh.ops.delete(mesh, geom=[v for v in mesh.verts if v.co.x > start], context='VERTS')
    mesh.to_mesh(shell.data)
    mesh.free()


def build(scene):
    cam = S.view_camera(scene, (0, 0, 0), FOCAL, {FIRST: (0, 0, 0, 640, 360, 5)}, FIRST, LAST, (0, 0, 0), .01)
    scene.frame_set(FIRST)
    band, ribbed = G.build_arm(scene, 1), metal.build_ribbed_arm(scene)
    for arm in (band, ribbed):
        metal.build_hook(scene, arm['root'])
    S.place_by_view(band['root'], cam, FOCAL, BAND, FIRST, LAST)
    S.place_by_view(ribbed['root'], cam, FOCAL, other_side(RIB), FIRST, LAST)
    silver = [ribbed[k] for k in ('core', 'sleeve', 'collar', 'end')]
    S.metal_light(scene, silver, (60, -260, 160), (0, 0, 0), (330, 330), 1.1)
    ribbed['ribs'].data.materials[0] = P.rib_black('glinting_ribs', rib_light)
    outline_skin(ribbed)
    bare_tip(band['band'], band['shell'])
    S.colour_card(scene, cam, 2200, FOCAL, field)
    surroundings(scene)
    scene.cycles.max_bounces = 10
