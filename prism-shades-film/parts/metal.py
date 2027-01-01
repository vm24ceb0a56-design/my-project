"""Metal parts (mm). Every build_* returns a dict of named objects; 'root' is the empty (or object) to move.
Module space: +X along the temple to the ear, +Z up, -Y outside. For the other side of the head: root.scale.y = -1.
build_module  root, box, plate, dial (dict from build_dial), dial_root, button, disc_root (turn on local Y), ring, screws, leaf_root ...
              leaf_root is the frame's half of the hinge: it turns about local Z at HINGE; keep it with the frame, or leave it at 0.
build_dial    origin: centre of its front face, front looks to -Y, body goes to +Y (4.8 mm). Turn it on local Y.
build_hook    origin: arm end; it runs to -X (into the module, 19.8 mm).
build_tool    origin: docking tip; it runs to -Y (50 mm), so parented to a dial root it stands in the dial's cut-out.
build_ribbed_arm  origin: middle of the front end, runs to +X; same size as the band arm, see arm_section."""
import math
from parts import materials as M
from parts import metal_kit as K
from parts.metal_tool import build_tool  # noqa: F401  (part of this module's interface)
from parts.metal_arm import ARM_LENGTH, arm_section, build_hook, build_ribbed_arm  # noqa: F401

HALF = 11          # box half size along X and Z
THICK = 5.5        # box half thickness along Y
HOLE = 8.25        # round recess in the outside face
DIAL_R = 8.05
DIAL_Y = -5.35     # dial front face inside the module
HINGE = (-12.9, 2.6, 0)
_cache = {}


def mats():
    """Shared metal materials, made once per scene."""
    import bpy
    if 'steel' in _cache:
        try:
            if _cache['steel'].name in bpy.data.materials:
                return _cache
        except ReferenceError:
            pass
        _cache.clear()
    _cache.update(steel=M.metal('steel', 'c9c9cd', .24), polished=M.metal('steel_polished', 'd4d4d8', .1),
                  satin=M.metal('steel_satin', 'bdbdc2', .34), floor=M.metal('steel_floor', 'e6e0d4', .42), bright=M.metal('steel_bright', 'eceae6', .3), dark=M.metal('steel_dark', '77777c', .3), pit=M.metal('steel_pit', '38383c', .16),
                  black=M.principled('black_metal', Base_Color=M.lin('0b0b0d'), Metallic=.6, Roughness=.22)[0],
                  ink=M.principled('engraving', Base_Color=M.lin('09090b'), Roughness=.7)[0], purple=purple())
    return _cache


def purple():
    """Anodised: pink where it faces the viewer, violet-blue where it turns away, brushed in one direction."""
    m, b = M.principled('anodised', Metallic=1, Roughness=.24, Anisotropic=.6)
    n = m.node_tree
    facing, ramp = n.nodes.new('ShaderNodeLayerWeight'), n.nodes.new('ShaderNodeValToRGB')
    facing.inputs['Blend'].default_value = .5
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = .0, M.lin('c07cc0')
    e[1].position, e[1].color = .8, M.lin('6f62c4')
    e.new(.4).color = M.lin('a862b4')
    n.links.new(facing.outputs['Facing'], ramp.inputs[0])
    n.links.new(ramp.outputs[0], b.inputs['Base Color'])
    return m


def mark():
    """Our mark: two bent bars back to back, each with one slim and one broad arm, a cut-off elbow and slanted ends."""
    bar = [(-3.35, 5.05), (-.35, .62), (1.1, .3), (5.35, 2.95), (4.35, 4.65), (.72, 2.35), (-2.15, 5.75)]
    bar = K.rounded(bar, [.12, .5, .7, .15, .15, .3, .12])
    return [bar, [(-x, -y) for x, y in bar]]


def build_dial(scene, parent=None):
    m = mats()
    root = K.empty(scene, 'dial', parent)
    r = DIAL_R
    body = [(0, 1.7), (7.3, 1.7), (7.3, .22), (7.38, .1), (7.5, .02), (7.7, 0), (7.88, .05), (8, .16), (r, .36), (r, 2.68), (r - .08, 2.78),
            (r - .75, 2.8), (r - .75, 3.25), (r - .3, 3.28), (r - .2, 3.38), (r - .2, 4.62), (r - .4, 4.8), (0, 4.8)]
    shell = K.lathe(scene, 'dial_body', body, m['polished'], root, 192, False)
    face = K.plate(scene, 'dial_face', [K.circle(7.2, n=160), *mark()], .1, .95, m['steel'], root, bevel=.06)
    floor = K.plate(scene, 'dial_floor', [K.circle(7.1)], .85, 1.05, m['floor'], root, bevel=.01)
    pin = K.plate(scene, 'dial_pin', [K.rect(1.1, .44, .1)], -.35, .35, m['polished'], root, bevel=.05, at=(0, 3.03, 0))
    pin.rotation_euler, pin.location = (math.pi / 2, 0, 0), (0, 3.03, 7.5)
    return {'root': root, 'body': shell, 'face': face, 'floor': floor, 'pin': pin}


def build_disc(scene, parent=None):
    """Purple disc, front face at local y = 0 looking to +Y (the inside). Turn the root on local Y."""
    m, root = mats(), K.empty(scene, 'disc', parent)
    band, tail, tip = 4.7, math.radians(61), math.radians(139)
    neck = tip - math.radians(20)
    arc = lambda r, a, b, n=16: [(r * math.cos(a + (b - a) * i / n), r * math.sin(a + (b - a) * i / n)) for i in range(n + 1)]
    polar = lambda r, a: (r * math.cos(a), r * math.sin(a))
    arrow = arc(band + .52, tail, neck) + [polar(band + 1.15, neck + .02), polar(band + .1, tip), polar(band - 1.15, neck - .03)] + arc(band - .52, neck, tail)
    triangle = K.rounded([(-1.5, -3.38), (1.5, -3.38), (0, -5.9)], .12)
    parts = {
        'face': K.plate(scene, 'disc_face', [K.circle(6.32, n=160), K.circle(2.42), arrow, triangle], -.75, 0, m['purple'], root, 'in', .07),
        'rim': K.lathe(scene, 'disc_rim', [(6.55, -.9), (6.55, -.1), (6.65, 0), (7.1, 0), (7.36, -.28), (7.36, -.9)], m['purple'], root, 160),
        'groove': K.lathe(scene, 'disc_groove', [(6.2, -.8), (6.7, -.8), (6.7, -.5), (6.2, -.5)], m['dark'], root, 128),
        'floor': K.plate(scene, 'disc_floor', [K.circle(6.3)], -.8, -.6, m['satin'], root, 'in', .01),
        'cap': K.plate(scene, 'disc_cap', [K.circle(2.38)], -.8, -.3, m['satin'], root, 'in', .1)}
    return {'root': root, **parts}


def screw(scene, x, z, y, parent):
    m = mats()
    star = [(r * math.cos(a), r * math.sin(a)) for i in range(12) for r, a in [((.62, .34)[i % 2], math.tau * i / 12 + .2)]]
    head = K.plate(scene, 'screw', [K.circle(1.05, n=48), K.rounded(star, .1, 3)], y - .7, y, m['polished'], parent, 'in', .1, (x, 0, z))
    base = K.plate(scene, 'screw_base', [K.circle(1.0, n=32)], y - 1.2, y - .45, m['dark'], parent, 'in', .05, (x, 0, z))
    post = K.rod(scene, 'screw_post', .85, y - 5, y - 1, m['steel'], parent, 'Y', (x, 0, z))
    return [head, base, post]


def works(scene, parent):
    """What shows behind the inside face: floor, tube around the dial, blocks and rods."""
    m, out = mats(), []
    out.append(K.plate(scene, 'works_floor', [K.rect(21, 21), K.circle(HOLE)], 0, .4, m['pit'], parent, 'in', .02))
    out.append(K.lathe(scene, 'tube', [(HOLE, -5), (HOLE + .3, -5), (HOLE + .3, 3.3), (HOLE, 3.3)], m['steel'], parent, 128))
    for x, z, w, h, top in [(-6.4, 9.2, 3.2, 1.7, 3.8), (4.6, 9.3, 3.4, 1.5, 3.2), (-9.3, 4.6, 1.5, 3.4, 3.6), (9.3, -4.4, 1.6, 4.2, 3.7),
                            (5.4, -9.3, 4.2, 1.5, 3.4), (-9.3, -3.4, 1.5, 3.2, 3), (-4.8, -9.3, 3.2, 1.5, 3.9)]:
        out.append(K.plate(scene, 'block', [K.rect(w, h, .25)], .3, top, m['polished'], parent, 'in', .3, (x, 0, z)))
    out.append(K.rod(scene, 'works_rod', .35, -10, -7.6, m['polished'], parent, 'X', (0, 3.9, 1.6)))
    out.append(K.rod(scene, 'works_rod', .35, 7.6, 10, m['polished'], parent, 'X', (0, 3.9, 2.4)))
    return out


def hinge(scene, parent):
    m, (hx, hy, _) = mats(), HINGE
    fixed = [K.plate(scene, 'hinge_bed', [K.rect(3.9, 17, .3)], 4.6, 5.62, m['dark'], parent, 'in', .05, (hx + .05, 0, 0))]
    for z0, z1 in ((5.6, 8.4), (-8.4, -5.6)):
        fixed.append(K.rod(scene, 'knuckle', 1.55, z0, z1, m['steel'], parent, 'Z', (hx - .2, 5.1, 0)))
        fixed.append(K.plate(scene, 'knuckle_block', [K.rect(2.2, z1 - z0, .1)], hy - 1.5, 6.4, m['steel'], parent, 'in', .12,
                             (hx + 1.0, 0, (z0 + z1) / 2)))
    fixed.append(K.rod(scene, 'barrel', 1.05, -5.7, 5.7, m['polished'], parent, 'Z', (hx - .3, 5.5, 0)))
    root = K.empty(scene, 'hinge_leaf', parent)
    root.location = HINGE
    leaf = K.plate(scene, 'leaf', [K.rounded([(1.5, -8.4), (4.9, -8.4), (4.9, 8.4), (1.5, 8.4)], [.1, .9, .9, .1])], 2.4, 3.5, m['satin'], root, 'in', .15)
    arm = K.plate(scene, 'leaf_block', [K.rect(1.6, 10.8, .2, 1.2)], 2.2, 3.3, m['steel'], root, 'in', .15)
    arm_screw = screw(scene, -18.9, .2, 6.1, parent)
    return fixed, root, [leaf, arm, *arm_screw]


def build_module(scene, parent=None):
    m = mats()
    root = K.empty(scene, 'module', parent)
    square = lambda s=0: K.rect(2 * HALF - s, 2 * HALF - s, .25)
    seam = HALF - .95  # the end strip towards the arm is its own piece
    main = K.rounded([(-HALF, -HALF), (seam - .04, -HALF), (seam - .04, HALF), (-HALF, HALF)], .2)
    strip = K.rounded([(seam + .04, -HALF), (HALF, -HALF), (HALF, HALF), (seam + .04, HALF)], .12)
    bx, bz = 7.75, -7.45
    out = {'root': root,
           'plate': K.plate(scene, 'plate', [main, K.circle(HOLE, n=160), K.circle(1.62, bx, bz, 64)], -THICK, -THICK + 1.6, m['steel'], root, bevel=.16),
           'strip': K.plate(scene, 'strip', [strip], -THICK, -THICK + 1.6, m['steel'], root, bevel=.1),
           'box': K.plate(scene, 'box', [square(.06), K.rect(2 * HALF - 1.9, 2 * HALF - 1.9, .5)], -THICK + 1.5, THICK, m['steel'], root, bevel=.18),
           'button': K.plate(scene, 'button', [K.circle(1.32, n=64)], -5.15, -3.9, m['dark'], root, bevel=.18, at=(bx, 0, bz)),
           'button_ring': K.lathe(scene, 'button_ring', [(1.42, -5.3), (1.5, -5.45), (1.62, -5.4), (1.62, -4), (1.42, -4)], m['polished'], root, 64,
                                  at=(bx, 0, bz)),
           'ring': K.lathe(scene, 'ring', [(7.5, 3.9), (7.5, 5.15), (7.62, 5.27), (8.16, 5.27), (8.3, 5.13), (8.3, 3.9)], m['satin'], root, 160)}
    dial = build_dial(scene, root)
    dial['root'].location.y = DIAL_Y
    disc = build_disc(scene, root)
    disc['root'].location.y = 5.05
    fixed, leaf_root, leaf = hinge(scene, root)
    screws = [ob for x in (-8.1, 8.1) for z in (-8.1, 8.1) for ob in screw(scene, x, z, 5.2, root)]
    pins = [K.rod(scene, 'pin', .32, HALF - .5, HALF + 1.1, m['black'], root, 'X', (0, y, z)) for y, z in ((3, 4), (-1.5, -7))]
    out.update(dial=dial, dial_root=dial['root'], disc=disc, disc_root=disc['root'], screws=screws, pins=pins, hinge=fixed,
               leaf_root=leaf_root, leaf=leaf, works=works(scene, root))
    return out
