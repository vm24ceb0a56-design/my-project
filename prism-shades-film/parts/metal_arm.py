"""Hook and ribbed temple arm, and the arm shape both temple arms share."""
import math
from parts import metal_kit as K
from parts.metal_shot import curve

ARM_LENGTH = 125
RIB_PITCH, RIB_WIDTH, RIB_DEPTH = 1.75, 1.12, 1.4
# distance: inward bend, top, bottom, half thickness (as in glasses.py, so both arms match)
SHAPE = curve({0: (0, 10.9, -10.9, 5.3), 18: (-2.2, 10, -9.6, 4.9), 40: (-1.5, 6.6, -7.5, 4), 65: (1.8, 4.4, -5, 3), 95: (11.6, 3.8, -3.7, 2.4), 125: (23.4, 3.6, -3.2, 2.1)})


def arm_section(x):
    """(half height, half thickness, centre y, centre z) at distance x from the front end; the same stations as glasses.arm_at."""
    inward, top, bottom, half = SHAPE(max(0, min(ARM_LENGTH, x)))
    return (top - bottom) / 2, half, inward, (top + bottom) / 2


def build_hook(scene, parent=None):
    from parts.metal import mats
    m = mats()
    root = K.empty(scene, 'hook', parent)
    flip = lambda pts: [(-x, z) for x, z in pts]
    block = flip([(0, -2.5), (1.9, -2.5), (1.9, 2.3), (2.7, 2.3), (2.7, 3.4), (0, 3.4)])
    outline = [(0, -2.4), (6.8, -2.4), (8.8, -1.5), (11.2, -1.1), (12.3, .3), (12.3, 2.1), (13, 2.7), (17.7, 2.7), (17.7, 1), (16.8, 1), (16.8, -.3),
               (19.8, -.3), (19.8, 4.8), (10.2, 4.8), (7.9, 3.9), (7, 2), (7, -.2), (6, -.4), (0, -.4)]
    radii = [0, .8, .8, 1.2, 1.2, .5, .4, .1, .1, .1, .2, .5, .4, 2, 1.6, 1, .5, .2, 0]
    bar = K.plate(scene, 'hook_bar', [K.rounded(flip(outline), radii)], -.6, .6, m['black'], root, bevel=.1)
    foot = K.plate(scene, 'hook_block', [K.rounded(block, .15)], -.95, .95, m['steel'], root, bevel=.1)
    return {'root': root, 'bar': bar, 'block': foot}


def rib_outline(half_h, half_t, n=16):
    """Slim arch that follows the arm's inner face (+Y) from its top edge to its bottom edge, with a dent for the core. Points are (y, z)."""
    steps = [2 * i / n - 1 for i in range(n + 1)]
    outer = [(half_t * (1 - abs(s) ** 5) ** .5, half_h * s) for s in steps]
    inner = [(max(y - RIB_DEPTH, -.1) + .55 * max(0, 1 - abs(z) / 1.4), z * .97) for y, z in outer]
    return outer + inner[::-1]


def tail_height(x):
    """The arm ends in a round tail."""
    left = max(0, ARM_LENGTH - x)
    return math.sqrt(max(.02, 1 - (1 - left / 3.4) ** 2)) if left < 3.4 else 1


def ribs(scene, mat, parent):
    verts, faces, x = [], [], 1.4
    while x < ARM_LENGTH - .8:
        h, t, cy, cz = arm_section(x)
        ring, base = rib_outline(h * tail_height(x) - .15, t), len(verts)
        n = len(ring)
        dy = arm_section(x + .5)[2] - arm_section(x - .5)[2]
        for along in (-RIB_WIDTH / 2, RIB_WIDTH / 2):
            verts += [(x + along - y * dy, cy + y + along * dy, cz + z) for y, z in ring]
        faces += [(base + i, base + (i + 1) % n, base + n + (i + 1) % n, base + n + i) for i in range(n)]
        half = n // 2
        for s in (0, n):
            faces += [(base + s + i, base + s + i + 1, base + s + n - 2 - i, base + s + n - 1 - i) for i in range(half - 1)]
        x += RIB_PITCH
    return K.mesh(scene, 'ribs', verts, faces, mat, parent)


def clear_skin(scene, parent, n=28):
    """Thin clear plastic body: see-through in front, dark and glossy along its outline. No refraction, so it costs almost nothing."""
    from parts.metal_shot import material
    m, nodes, out = material('clear_skin')
    facing = nodes.new('LayerWeight')
    facing.inputs[0].default_value = .5
    gloss = nodes.new('BsdfGlossy')
    nodes.put(gloss.inputs['Color'], (.5, .5, .52, 1))
    nodes.put(gloss.inputs['Roughness'], .08)
    clear = nodes.new('BsdfTransparent')
    along, _, _ = nodes.split(nodes.new('TexCoord').outputs['Object'])
    nodes.put(clear.inputs[0], nodes.ramp(nodes.math('DIVIDE', along, ARM_LENGTH), [(0, .62), (.3, .7), (.7, .93), (1, .97)]))
    share = nodes.math('MULTIPLY_ADD', nodes.step(facing.outputs['Facing'], .6, .93), .95, .025)
    nodes.put(out, nodes.mix_shader(share, clear.outputs[0], gloss.outputs[0]))
    stations = [ARM_LENGTH * i / 60 for i in range(57)] + [ARM_LENGTH - d for d in (3, 2.2, 1.4, .8, .35, .08)]
    verts, faces = [], []
    for x in stations:
        h, t, cy, cz = arm_section(x)
        h *= tail_height(x)
        for i in range(n):
            c, s = math.cos(math.tau * i / n), math.sin(math.tau * i / n)
            verts.append((x, cy + (t + .1) * math.copysign(abs(c) ** .5, c), cz + (h + .1) * math.copysign(abs(s) ** .5, s)))
    for k in range(len(stations) - 1):
        faces += [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for i in range(n)]
    faces.append(tuple((len(stations) - 1) * n + i for i in range(n)))
    ob = K.mesh(scene, 'clear_skin', verts, faces, m, parent)
    ob.visible_shadow = False
    return ob


def build_ribbed_arm(scene, parent=None):
    from parts.metal import mats
    m = mats()
    root = K.empty(scene, 'ribbed_arm', parent)
    core = core_wire(scene, 'core', .5, 0, ARM_LENGTH - 1.5, m['polished'], root)
    sleeve = core_wire(scene, 'core_sleeve', 1.5, 0, 24, m['polished'], root)
    collar = core_wire(scene, 'core_collar', 1.05, 24, 34, m['polished'], root)
    h, t, _, _ = arm_section(0)
    end = K.plate(scene, 'end_plate', [K.rect(2 * t, 2 * h, 1.2)], 0, .5, m['steel'], root, 'end', .12)
    return {'root': root, 'ribs': ribs(scene, m['black'], root), 'skin': clear_skin(scene, root), 'core': core, 'sleeve': sleeve, 'collar': collar, 'end': end}


def core_wire(scene, name, r, a, b, mat, parent, n=16):
    """Round wire along the arm's centre line from x = a to b."""
    steps, verts, faces = max(4, int((b - a) / 3)), [], []
    for i in range(steps + 1):
        x = a + (b - a) * i / steps
        _, _, cy, cz = arm_section(x)
        verts += [(x, cy + r * math.cos(math.tau * k / n), cz + r * math.sin(math.tau * k / n)) for k in range(n)]
    for i in range(steps):
        faces += [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)]
    faces += [tuple(range(n)), tuple(steps * n + k for k in range(n))]
    return K.mesh(scene, name, verts, faces, mat, parent)
