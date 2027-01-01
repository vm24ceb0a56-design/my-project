"""Looks used only by the shot 'build': deep polished hole, wet clear skin on the ribbed arm, gold-brown hinge, faded colour band, pale grey lens."""
import math
from parts import metal, metal_kit as K, metal_paint as P, metal_shot as S
from parts.metal_arm import ARM_LENGTH, RIB_PITCH, RIB_WIDTH, arm_section

HOLE_R = metal.HOLE - .03
END = RIB_WIDTH / RIB_PITCH
# the band as light comes through it here: height (mm), colour, how much of it is left
FADED = [(-9.6, 'ffffff', 0), (-8.6, '8fc4d4', .35), (-7.5, '3f7fb8', .7), (-6.2, '4a4fa8', .8), (-4.9, '7d74a4', .72), (-3.6, '6b6a6e', .7), (0, '636365', .7),
         (2.6, '6f6b70', .7), (4.0, '8f6f86', .7), (5.2, 'cf9a94', .55), (6.3, 'e8b98c', .5), (7.3, 'eec878', .45), (8.4, 'f6ecd4', .15), (10.8, 'ffffff', 0)]


def deep_hole(scene, module):
    """Polished round tunnel in the box. Its wall runs from dark at the arm side to light grey at the hinge side, with a thin bright lip and a dark line behind it."""
    for ob in module['works']:
        if ob.name.startswith('tube'):
            ob.hide_render = True
    m, n, out = S.material('tunnel')
    x, y, z = n.split(n.new('TexCoord').outputs['Object'])
    turn = n.math('MULTIPLY_ADD', n.math('ADD', n.math('MULTIPLY', x, -.8), n.math('MULTIPLY', z, -.6)), 1 / (2 * HOLE_R), .5)      # 0 arm side, 1 hinge side
    wall = n.ramp(turn, [(0, '3a3a39'), (.2, '4a4a48'), (.42, '6e6e6b'), (.62, '9b9b98'), (.78, 'b4b4b1'), (.9, '7c7c7a'), (1, '4c4c4b')])
    deep = n.math('DIVIDE', n.math('ADD', y, 5.5), 15)
    wall = n.mix(1, wall, n.ramp(deep, [(0, 'ffffff'), (.35, 'e6e6e6'), (.7, 'a8a8a8'), (1, '6a6a6a')]), 'MULTIPLY')
    lip = n.ramp(deep, [(0, 'ffffff'), (.022, 'ffffff'), (.04, '000000'), (1, '000000')], 'LINEAR')
    line = n.math('MULTIPLY', n.step(y, -5.05, -4.95), n.step(y, -4.5, -4.75))
    c = n.mix(n.math('MULTIPLY', line, .6), n.mix(lip, wall, S.M.lin('d8d8da')), S.M.lin('1c1c1c'))
    n.put(out, n.emission(c))
    tunnel = K.lathe(scene, 'tunnel', [(HOLE_R + .02, -5.52), (HOLE_R + .02, 5.3), (0, 5.3)], m, module['root'], 160, False)
    return tunnel


def over_width(n, x):
    """Place across the arm's thickness, -1 outer side .. 1 inner side."""
    y = n.split(n.new('TexCoord').outputs['Object'])[1]
    at = [i / 9 for i in range(10)]
    table = [arm_section(max(.5, min(ARM_LENGTH - 6, t * ARM_LENGTH))) for t in at]
    along = n.math('DIVIDE', x, ARM_LENGTH)
    low, high = min(c[2] for c in table) - .01, max(c[2] for c in table) + .01
    middle = n.math('MULTIPLY_ADD', n.ramp(along, [(t, (c[2] - low) / (high - low)) for t, c in zip(at, table)], 'LINEAR'), high - low, low)
    half = n.math('MULTIPLY', n.ramp(along, [(t, c[1] / 10) for t, c in zip(at, table)], 'LINEAR'), 10)
    return n.math('DIVIDE', n.math('SUBTRACT', y, middle), half)


def rows_of_light(n, across, x, height):
    """White ticks in wavy rows, one per rib, as clear plastic repeats the ribs: a row under the upper edge, three more over the top."""
    wave = n.math('MULTIPLY_ADD', n.math('SINE', n.math('MULTIPLY', x, .55)), .07, n.math('MULTIPLY', n.math('SINE', n.math('MULTIPLY', x, .19)), .11))
    tick = n.math('MULTIPLY', n.step(across, END * .15, END * .35), n.step(across, END * 1.05, END * .8))
    side = n.ramp(n.math('MULTIPLY_ADD', n.math('ADD', height, wave), .5, .5), [(0, .08), (.05, .2), (.1, .02), (.6, .02), (.69, .02), (.72, .75), (.79, .9), (.82, .02), (.9, .02), (.92, .35), (.95, .4), (1, .02)], 'LINEAR')
    top = n.ramp(n.math('MULTIPLY_ADD', n.math('ADD', over_width(n, x), wave), .5, .5),
                 [(0, .02), (.1, .02), (.13, .95), (.2, 1), (.23, .03), (.33, .02), (.36, .3), (.4, .35), (.43, .03), (.53, .03), (.56, .75), (.61, .8), (.64, .03), (.74, .02), (.77, .22), (.8, .22), (.83, .02), (.92, .02), (.95, .5), (1, .5)], 'LINEAR')
    up = n.split(n.new('TexCoord').outputs['Normal'])[2]
    rows = n.mix(n.step(up, .55, .85), side, top)
    where = n.new('CombineXYZ')
    for socket, v in zip(where.inputs, (n.math('MULTIPLY', x, .11), n.math('MULTIPLY', over_width(n, x), .8), height)):
        n.put(socket, v)
    spots = n.new('TexNoise')
    n.put(spots.inputs['Vector'], where.outputs[0])
    n.put(spots.inputs['Scale'], 2.2)
    n.put(spots.inputs['Detail'], .5)
    return n.math('MULTIPLY', n.math('MULTIPLY', tick, rows), n.math('MULTIPLY_ADD', n.step(spots.outputs[0], .47, .62), .93, .07))


def wet_arm(arm):
    """Ribs near black; over them a dark, glossy clear skin: fine rib lines, rows of ticks, one long soft white streak and a bright contour just inside the dark edge."""
    arm['ribs'].data.materials[0] = P.rib_black('wet_ribs', lambda n, across, x, height: n.math('MULTIPLY', n.step(across, END * .7, END * .9), .06))
    m, n, out = S.material('wet_skin')
    across, x, height = P.rib_place(n)
    clear, view = n.new('BsdfTransparent'), n.new('LayerWeight')
    n.put(clear.inputs[0], (.1, .1, .103, 1))
    facing = view.outputs['Facing']
    ticks = rows_of_light(n, across, x, height)
    streak = n.math('MULTIPLY', n.math('MULTIPLY', n.step(height, -.2, -.13), n.step(height, -.02, -.08)), n.math('MULTIPLY', n.step(x, .5, 3), n.step(x, 40, 16)))
    sheen = n.math('MULTIPLY', n.math('MULTIPLY', n.step(height, -.75, -.4), n.step(height, .1, -.3)), .1)      # broad dull light on the lower flank
    fine = n.math('MULTIPLY', n.math('MULTIPLY', n.step(across, END * .5, END * .7), n.step(across, 1, END)), .09)
    contour = n.math('MULTIPLY', n.math('MULTIPLY', n.step(facing, .7, .8), n.step(facing, .93, .86)), .75)
    light = n.math('MAXIMUM', n.math('MAXIMUM', ticks, n.math('MULTIPLY', streak, .85)), n.math('MAXIMUM', contour, n.math('ADD', sheen, fine)))
    body = n.emission(n.mix(light, (.006, .006, .007, 1), (.93, .93, .95, 1)))
    n.put(out, n.mix_shader(n.math('MAXIMUM', n.math('MULTIPLY_ADD', n.step(light, .02, .3), .25, .75), n.step(facing, .5, .8)), clear.outputs[0], body))
    arm['skin'].data.materials[0] = m


def warm_hinge(module):
    """Box side of the hinge: pale and dark steel. Frame side: lit through the plastic's amber edge, gold running into dull pink-brown."""
    steel = P.patches('hinge_steel', [(.32, '2c2c2d'), (.45, '8a8a8b'), (.55, 'd2d2d3'), (.7, 'efeff0')], .22, 4)
    turned = P.rounded('hinge_turned', [(0, '3a2a1c'), (.35, '8a6a48'), (.55, 'd8b070'), (.68, 'fbf0d4'), (.8, 'a07040'), (1, '4a3018')], (0, .5, .86))
    leaf = P.patches('hinge_leaf', [(.34, '6e4c44'), (.42, 'a07c70'), (.48, 'c99a40'), (.54, 'f6d070'), (.6, 'a8682a'), (.7, '80584c')], .2, 9)
    for ob in module['hinge']:
        P.paint(ob, turned if ob.name.split('.')[0] in ('knuckle', 'barrel') else steel)
    screw = P.patches('hinge_screw', [(.35, '7a6660'), (.55, 'd8c8c0'), (.7, 'a08880')], .8, 1)
    for ob in module['leaf']:
        P.paint(ob, leaf if ob.name.startswith('leaf') else screw)


def faded_band(band, start=73, end=64):
    """The front's colour band for this shot only: pale and partly see-through at the hinge corner, gone further along, with one amber glint on the bend."""
    usual = band.data.materials[0].copy()                       # the far part of the front keeps the film's full colours
    n = S.Nodes(usual.node_tree)
    out = next(node for node in usual.node_tree.nodes if node.type == 'OUTPUT_MATERIAL').inputs['Surface']
    full = out.links[0].from_socket
    x, _, z = n.split(n.new('TexCoord').outputs['Object'])
    lo, hi = FADED[0][0], FADED[-1][0]
    t = n.math('DIVIDE', n.math('SUBTRACT', z, lo), hi - lo)
    colour = n.ramp(t, [((h - lo) / (hi - lo), c) for h, c, _ in FADED])
    cover = n.ramp(t, [((h - lo) / (hi - lo), v) for h, _, v in FADED], 'LINEAR')
    far = n.math('MULTIPLY', x, -1)                             # mm from the nose towards this shot's hinge
    here = n.math('MULTIPLY', cover, n.step(far, end, start))
    glint = n.math('MULTIPLY', n.math('MULTIPLY', n.step(far, 56, 61), n.step(far, 69, 62)), n.step(z, -9, 6))
    amber = n.ramp(n.math('MULTIPLY_ADD', far, 1 / 11, -57 / 11), [(0, 'f4dcb4'), (.22, 'c08434'), (.42, '5a2c12'), (.7, '3a201a'), (1, '4a3c40')])
    share = n.math('MAXIMUM', here, n.math('MULTIPLY', glint, .62))
    c = n.mix(n.math('MULTIPLY', glint, n.math('SUBTRACT', 1, n.step(far, end, start))), colour, amber)
    pale = n.mix_shader(share, n.new('BsdfTransparent').outputs[0], n.emission(c))
    n.put(out, n.mix_shader(n.step(far, 14, 24), full, pale))
    band.data.materials[0] = usual


def pale_lens(front):
    """Lens as on white: even blue-grey, a little lighter towards its lower edge."""
    m, n, out = S.material('lens_pale')
    z = n.split(n.new('NewGeometry').outputs['Position'])[2]
    n.put(out, n.emission(n.ramp(n.math('MULTIPLY_ADD', z, 1 / 50, .5), [(0, 'b0b0b7'), (.5, '9c9ba4'), (1, '8c8b95')])))
    S.M.see_through(m, None, 'Is Transmission Ray', .3)      # fainter where the clear rim lies over it
    for name in front:
        if name.startswith('lens'):
            front[name].data.materials[0] = m
