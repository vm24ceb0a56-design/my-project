"""353-378: the outside face fills the picture; the camera rolls and moves in while the dial turns a little faster than the box."""
import math
from parts import materials as M, metal_paint as P, metal_shot as S

FIRST, LAST = 353, 378
FOCAL = 6000
KEYS = {353: (.6, 0, 14.3, 640.7, 355.7, 24.4), 356: (.6, 0, 10.1, 641.7, 356, 25.8), 360: (.6, 0, 5.6, 641.5, 355.7, 27.35), 366: (.6, 0, .3, 642, 356.2, 29.2),
        370: (.55, 0, -2.7, 642, 356.2, 30.3), 374: (.45, 0, -4.9, 641.3, 356, 31.35), 378: (.35, 0, -7.2, 641.5, 356, 32.5)}
DIAL = {353: -44.4, 356: -30.6, 360: -18.3, 366: -3.2, 370: 6, 374: 14, 378: 21}     # degrees, counter-clockwise on screen, in the box


def painted_face(name, edge):
    """Start of a material whose flat face gets painted light and whose small bevels shine in the grey `edge`."""
    m, n, out = S.material(name)
    x, _, z = n.split(n.new('NewGeometry').outputs['Position'])
    _, ny, nz = n.split(n.new('NewGeometry').outputs['Normal'])
    lit = n.math('MULTIPLY_ADD', nz, .3, .55)                 # upper bevels brighter than lower ones
    shine = n.emission(M.lin(edge), n.math('MULTIPLY', lit, n.step(n.math('ABSOLUTE', ny), .0, .5)))
    front = n.step(n.math('ABSOLUTE', ny), .93, .99)
    return m, n, out, x, z, shine, front


def box_metal():
    m, n, out, x, z, shine, front = painted_face('plate_box', 'dcdce0')
    # lighter to the upper right and lower left, dark along the upper left edge
    a = n.ramp(n.math('MULTIPLY_ADD', z, 1 / 22, .5), [(0, '47444d'), (.3, '4c4951'), (.55, '3a3a3c'), (.8, '434345'), (.93, '383839'), (1, '1b1b1c')])
    side = n.ramp(n.math('MULTIPLY_ADD', x, 1 / 22, .5), [(0, .5), (.12, .82), (.4, 1.0), (.62, 1.12), (.85, .72), (1, .5)])
    face = n.mix_shader(front, shine, n.emission(n.mix(1, a, side, 'MULTIPLY')))
    seam = n.step(n.math('ABSOLUTE', n.math('SUBTRACT', x, 10.08)), .4, .25)
    face = n.mix_shader(seam, face, n.emission(S.M.lin('2a2a2d')))
    chamfer = n.step(n.math('ABSOLUTE', z), 10.2, 10.32)       # the box has broad bright chamfers above and below
    n.put(out, n.mix_shader(chamfer, face, n.emission(n.ramp(n.math('MULTIPLY_ADD', z, 1 / 22, .5), [(0, 'b2b0b8'), (.03, '86858b'), (.5, '86858b'), (.965, '97979b'), (1, 'cfcfd3')]))))
    return m


def dial_metal():
    """Polished black face with one wide soft sweep of light from the lower left to the top; it stays where it is while the dial turns."""
    m, n, out, x, z, shine, front = painted_face('plate_dial', '9c9ca2')
    across = n.math('ADD', n.math('MULTIPLY', x, .86), n.math('MULTIPLY', z, -.5))
    corner = n.math('ADD', n.math('MULTIPLY', x, -.8), n.math('MULTIPLY', z, .6))
    sweep = n.math('MULTIPLY', n.step(across, 2.3, -2.4), n.step(corner, 6.6, 2.6))
    tint = n.ramp(n.math('MULTIPLY_ADD', z, 1 / 15, .5), [(0, '6c6876'), (.35, '66626e'), (.6, '535257'), (1, '4c4c4f')])
    n.put(out, n.mix_shader(front, shine, n.emission(n.mix(sweep, S.M.lin('060607'), tint))))
    return m


def floor_metal():
    m, n, out, x, *_ = painted_face('plate_floor', '808084')
    c = n.ramp(n.math('MULTIPLY_ADD', x, 1 / 14, .5), [(0, '3c3c40'), (.45, '48484b'), (1, '3f3f41')])
    n.put(out, n.emission(c))
    return m


def rim_metal():
    """Raised rim of the dial: dark steel with one thin light line."""
    m, n, out, x, z, shine, front = painted_face('plate_rim', '66666c')
    n.put(out, n.mix_shader(front, shine, n.emission(n.ramp(n.math('MULTIPLY_ADD', z, 1 / 17, .5), [(0, '1e1d22'), (.5, '0c0c0e'), (1, '161618')]))))
    return m


def build(scene):
    stage = S.module_stage(scene)
    module = stage['module']
    P.full_start(stage['arm'])
    turn = S.curve(DIAL)
    S.key_each(module['dial_root'], 'rotation_euler', lambda f: -math.radians(turn(f)), FIRST, LAST, 1)
    box, dial = box_metal(), dial_metal()
    for part in ('plate', 'strip'):
        module[part].data.materials[0] = box
    module['dial']['face'].data.materials[0] = dial
    module['dial']['body'].data.materials[0] = rim_metal()
    module['dial']['floor'].data.materials[0] = floor_metal()
    M.studio(scene, (0, 0), 'f2f2f4', .95, [], [(-.6, .5, .5, .96, .86, .8), (.6, -.5, .5, .96, .86, .8)])
    S.view_camera(scene, (0, -5.5, 0), FOCAL, KEYS, FIRST, LAST, (0, -5.5, 0), 1.6)
    scene.cycles.max_bounces = 10
    scene.cycles.samples = min(scene.cycles.samples, 12)      # enough after denoising, keeps a 1920 frame affordable
