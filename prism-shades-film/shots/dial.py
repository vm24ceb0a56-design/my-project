"""241-285: the steel dial leans on ribbed blue panels; the camera swings from floor level to the left panel and rises."""
import math
import bpy
from mathutils import Matrix, Vector
from parts import metal, metal_kit as K, metal_shot as S

FIRST, LAST = 240, 285
FOCAL = 5868.4
CAMS = {240: [16.581, -221.5646, 7.7933, 1.5518, 0.0236, 0.0187],
        246: [50.8913, -209.0065, 24.2431, 1.4753, 0.1363, 0.139],
        250: [64.3506, -201.4095, 30.9298, 1.44, 0.1761, 0.2012],
        254: [75.5992, -194.4608, 37.4803, 1.4062, 0.207, 0.2559],
        256: [80.7675, -191.3725, 39.3278, 1.394, 0.2279, 0.2744],
        266: [95.4998, -187.2903, 46.5593, 1.3539, 0.2741, 0.3237],
        275: [111.4714, -188.1978, 51.5157, 1.3225, 0.3247, 0.3578],
        285: [124.5201, -194.0708, 48.6105, 1.322, 0.3405, 0.4]}
SETTLE = {240: (-2.61, -.21, -1.23), 243: (-1, -.08, -.5), 246: (0, 0, 0), 285: (0, 0, 0)}     # the dial still drops into place, mm
SPIN = {240: -86, 246: -70, 254: -50, 266: -31, 285: -14}      # degrees, about the dial's own axis
TILT, DIAL_DEPTH, GAP, LIFT = math.radians(33.99), 2.19, 4.31, 1.58
JOINT, FAR = 94.8, 186.2                          # where the second wall panel starts, and ends
SHEET, FLOOR, PITCH = 1.0, 1.2, 1.22
LIGHTS_UP = {240: .02, 244: .03, 247: .1, 250: .4, 254: .85, 257: 1, 285: 1}   # the walls start nearly black and catch the light as the camera turns


def ribs(n, across):
    """(thin bright line, soft shade between the ribs), both 0..1."""
    part = n.math('FRACT', n.math('DIVIDE', across, PITCH))
    line = n.math('MULTIPLY', n.step(part, 0, .03), n.step(part, .085, .04))
    shade = n.step(part, .1, 1)
    return line, shade


def lights_up(n):
    v = n.new('Value')
    S.key_each(v.outputs[0], 'default_value', S.curve(LIGHTS_UP), FIRST, LAST)
    return v.outputs[0]


def panel_material(name, axis, colour, gloss, rough, line_gain, dark_line=.6, fades=True, line_white=.35, ior=1.65, contrast=.55, mirror=0):
    """axis: 0 for the floor (ribs repeat along x), 2 for the walls (along z). colour(n, y, z) gives the glow.
    The sheen follows Fresnel, so panels mirror strongly at floor level and turn dark when seen from above."""
    m, n, out = S.material(name)
    x, y, z = n.split(n.new('TexCoord').outputs['Object'])
    line, shade = ribs(n, (x, y, z)[axis])
    if axis == 2:
        line = n.math('MULTIPLY', line, n.step(n.math('ABSOLUTE', z), .35, .9))      # no bright line in the corner itself
    base = n.math('MULTIPLY_ADD', shade, contrast, 1 - contrast)
    if fades:
        base = n.math('MULTIPLY', base, n.math('MAXIMUM', lights_up(n), n.math('MULTIPLY', n.step(y, 60, 20), .55)))
    glow = colour(n, y, z)
    lit = n.emission(n.mix(n.math('MULTIPLY', line, line_white), glow, (.8, .85, 1, 1)), n.math('MULTIPLY_ADD', line, line_gain, base))
    shiny, fresnel, bump = n.new('BsdfGlossy'), n.new('Fresnel'), n.new('Bump')
    n.put(fresnel.inputs['IOR'], ior)
    dim = n.math('SUBTRACT', 1, n.math('MULTIPLY', n.step(shade, .7, 1), dark_line))
    dim = n.math('MULTIPLY', dim, n.step(x, -1.4, -1) if mirror else 1)
    share = mirror if mirror else n.math('MINIMUM', fresnel.outputs[0], .34)
    n.put(shiny.inputs['Color'], n.mix(n.math('MULTIPLY', share, dim), (0, 0, 0, 1), gloss))
    n.put(shiny.inputs['Roughness'], rough)
    n.put(bump.inputs['Height'], n.math('SINE', n.math('MULTIPLY', (x, y, z)[axis], math.tau / PITCH)))
    n.put(bump.inputs['Distance'], .006)
    n.put(shiny.inputs['Normal'], bump.outputs[0])
    add = n.new('AddShader')
    n.t.links.new(lit, add.inputs[0])
    n.t.links.new(shiny.outputs[0], add.inputs[1])
    n.put(out, add.outputs[0])
    return m


def floor_level(n):
    """The floor's mirror image fades as the camera rises."""
    v = n.new('Value').outputs[0]
    S.key_each(v, 'default_value', S.curve({240: 1, 252: 1, 264: .8, 276: .6, 285: .45}), FIRST, LAST)
    return v


def wall_colour(n, y, z):
    """Black-blue at the near foot, then blue, cyan, sand, red and dark plum higher up and farther back; a soft cyan glow lies in the corner with the floor."""
    far = n.math('DIVIDE', n.math('ADD', y, 2.2), n.math('ADD', y, 34))
    seen = n.new('LightPath').outputs['Is Camera Ray']
    cool = n.new('Value').outputs[0]
    S.key_each(cool, 'default_value', S.curve({240: .05, 258: .09, 272: .19, 285: .23}), FIRST, LAST)
    t = n.math('ADD', n.math('MULTIPLY_ADD', far, .9, -.02), n.math('MULTIPLY', z, .0135))
    t = n.math('SUBTRACT', t, n.math('MULTIPLY', n.math('MULTIPLY', seen, n.step(y, 0, 45)), n.math('MULTIPLY', cool, n.step(z, 42, 6))))
    c = n.ramp(t, [(0, '020209'), (.13, '03052c'), (.27, '0720a0'), (.39, '0c5cb6'), (.49, '2896ba'), (.58, '7fbcc0'), (.66, 'c9bfa4'), (.735, 'c98f6c'),
                   (.81, 'a03a4c'), (.9, '551c3c'), (1, '150a1c')])
    foot = n.step(z, 11, -2)                                         # a soft glow in the corner: strongest at the foot, gone 11 mm up
    glow = n.math('MULTIPLY', n.math('MULTIPLY', n.math('MULTIPLY', foot, foot), n.step(y, 8, 60)), .9)
    tint = n.ramp(n.math('DIVIDE', y, JOINT), [(0, '0420a0'), (.4, '0440b8'), (.58, '0088c8'), (.74, '14aacc'), (.88, '78c4cc'), (1, 'd8d4c4')])
    mirrored = n.mix(n.step(z, 2, 38), (.62, .64, .66, 1), (.14, .13, .17, 1))       # the floor gives the wall back darker, most of all towards us
    mirrored = n.mix(1, mirrored, floor_level(n), 'MULTIPLY')
    mirrored = n.mix(glow, mirrored, (1.9, 1.9, 1.9, 1))             # the glow runs on into the floor and fades out there
    return n.mix(1, n.mix(glow, c, tint), n.mix(seen, mirrored, (1, 1, 1, 1)), 'MULTIPLY')


def camera_part(n, axis):
    v, at = n.new('Value').outputs[0], S.curve(CAMS)
    S.key_each(v, 'default_value', lambda f: at(f)[axis], FIRST, LAST)
    return v


def floor_sheen(n, y, z):
    """What the floor mirrors right of the first wall: painted by the place on the floor (white-blue at the joint, navy towards us).
    That place follows from the point hit up here and the camera's position."""
    t = n.math('DIVIDE', z, camera_part(n, 2))
    at = n.math('DIVIDE', n.math('ADD', y, n.math('MULTIPLY', camera_part(n, 1), t)), n.math('ADD', 1, t))
    c = n.ramp(n.math('DIVIDE', at, 100), [(0, '16122e'), (.18, '25214f'), (.42, '3f418c'), (.6, '5f7fc4'), (.76, '9cc9ea'), (.93, 'd2ecf6'), (1, 'b0d4ec')])
    corner = n.step(n.math('ADD', n.math('SUBTRACT', y, JOINT), n.math('MULTIPLY', z, 1.2)), 0, 14)      # stays blue beside the joint
    return n.mix(1, n.mix(corner, n.mix(.55, c, S.M.lin('2b3f98')), c), floor_level(n), 'MULTIPLY')


def second_colour(n, y, z):
    """Seen directly it is a calm navy; the floor mirrors a white-blue glow from it."""
    seen = n.ramp(n.math('MULTIPLY', z, .012), [(0, '1b2464'), (.3, '2c3480'), (.55, '4a4584'), (.8, '7a5062'), (1, 'a05030')])
    seen = n.mix(1, seen, n.math('MULTIPLY_ADD', lights_up(n), .8, .2), 'MULTIPLY')
    return n.mix(n.new('LightPath').outputs['Is Camera Ray'], n.mix(1, floor_sheen(n, y, z), (1.5, 1.5, 1.5, 1), 'MULTIPLY'), seen)


def floor_colour(n, y, z):
    """Right of the wall the floor is a dark mirror. Left of it: navy, teal, pale, sand from front to back, dimmer as the camera rises."""
    x = n.split(n.new('TexCoord').outputs['Object'])[0]
    level = n.new('Value').outputs[0]
    S.key_each(level, 'default_value', S.curve({240: .9, 250: .9, 262: .6, 275: .36, 285: .2}), FIRST, LAST)
    left = n.ramp(n.math('DIVIDE', y, FAR), [(0, '0c0a30'), (.12, '3a3a98'), (.28, '6aaac6'), (.42, 'a6d2d8'), (.55, 'cfd8d8'), (.75, 'd8c8b6'), (1, 'd8b494')])
    return n.mix(n.step(x, -1.2, -.4), n.mix(1, left, level, 'MULTIPLY'), (.001, .001, .004, 1))


def back_floor_colour(n, y, z):
    x = n.split(n.new('TexCoord').outputs['Object'])[0]
    right = n.ramp(n.math('DIVIDE', n.math('SUBTRACT', y, JOINT), FAR - JOINT), [(0, '26389a'), (.5, '3350a8'), (1, '7f98cc')])
    left = n.ramp(n.math('DIVIDE', y, FAR), [(0, '0c0a30'), (.55, 'b9c2be'), (.75, 'd8c8b6'), (1, 'd8b494')])
    level = n.new('Value').outputs[0]
    S.key_each(level, 'default_value', S.curve({240: .9, 250: .9, 262: .6, 275: .36, 285: .2}), FIRST, LAST)
    return n.mix(n.step(x, -1.2, -.4), n.mix(1, left, level, 'MULTIPLY'), right)


def under_colour(n, y, z):
    """Lower wall: nearly black, one narrow deep-blue band just before the joint."""
    fade = n.new('Value').outputs[0]
    S.key_each(fade, 'default_value', S.curve({240: .8, 254: .6, 266: .32, 285: .08}), FIRST, LAST)
    near = n.math('MULTIPLY', n.step(y, JOINT - 13, JOINT - 3), n.step(y, JOINT + 2, JOINT))
    c = n.mix(near, n.ramp(n.math('DIVIDE', y, 300), [(0, '05060f'), (.37, '09091e'), (.4, '0e0e30'), (1, '14143c')]), (.004, .008, .36, 1))
    return n.mix(1, c, fade, 'MULTIPLY')


def edge_material(name, axis, cell, tick, shine):
    """Cut edge of a panel: cells with pale separators."""
    m, n, out = S.material(name)
    co = n.split(n.new('TexCoord').outputs['Object'])
    part = n.math('FRACT', n.math('DIVIDE', co[axis], PITCH))
    line = n.math('MULTIPLY', n.step(part, 0, .06), n.step(part, .15, .08))
    glow = n.new('Value').outputs[0]
    S.key_each(glow, 'default_value', S.curve(shine), FIRST, LAST)
    fade = n.step(co[2], -4, 24) if axis == 2 else 1
    c = n.mix(line, n.mix(fade, (0.001, .001, .004, 1), n.mix(glow, (0, 0, 0, 1), cell)), tick)
    n.put(out, n.emission(c))
    return m


def slab(scene, name, lo, hi, side, edge):
    (a, b, c), (d, e, f) = lo, hi
    v = [(a, b, c), (d, b, c), (d, e, c), (a, e, c), (a, b, f), (d, b, f), (d, e, f), (a, e, f)]
    faces = [(0, 1, 5, 4), (0, 3, 2, 1), (4, 5, 6, 7), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    ob = K.mesh(scene, name, v, faces, side)
    ob.data.materials.append(edge)
    for p in ob.data.polygons:
        p.material_index = 1 if p.normal.y < -.5 else 0
    ob.data.shade_flat()
    return ob


def bracket(scene, at, size=1.0, mirror=1):
    """Small flat steel angle with two screws, in the corner between floor and wall."""
    m, n, out = S.material('bracket_steel')
    up = n.split(n.new('NewGeometry').outputs['Normal'])[2]
    n.put(out, n.emission(n.mix(n.step(up, .4, .95), (.03, .03, .035, 1), (.85, .85, .87, 1))))
    x, y, z = at
    s = size
    box = lambda name, a, b: slab(scene, name, tuple(p + min(u, v) * s for p, u, v in zip(at, a, b)), tuple(p + max(u, v) * s for p, u, v in zip(at, a, b)), m, m)
    box('bracket_foot', (0, 0, 0), (mirror * 1.7, 6.5, .14))
    box('bracket_wall', (0, 0, 0), (mirror * .14, 6.5, 1.15))
    for dy in (1.6, 4.9):
        K.rod(scene, 'bracket_screw', .42 * s, 0, .3 * s, m, None, 'Z', (x + mirror * 1.0 * s, y + dy * s, z + .1 * s))
        K.rod(scene, 'bracket_bolt', .42 * s, 0, .3 * s, m, None, 'X', (x + mirror * .1 * s, y + dy * s, z + .65 * s))


def set_world(scene):
    """The camera sees white that greys towards the ground. Metal and floor see a dim blue room."""
    n, (x, y, z), is_camera, colour = S.world(scene)
    mirrored = n.ramp(z, [(0, '7d9cc8'), (.06, '35548c'), (.2, '1a2448'), (1, '0a0c18')])
    below = n.new('Value').outputs[0]
    S.key_each(below, 'default_value', S.curve({240: 1, 245: .45, 250: .32, 258: .27, 276: .19, 285: .16}), FIRST, LAST)
    seen = n.mix(n.step(z, -.13, -.09), below, (.77, .77, .81, 1))
    n.put(colour, n.mix(is_camera, mirrored, seen))


def darken_front(m):
    """The mirror floor sinks into black towards its front edge, more so once the camera has risen."""
    n = S.Nodes(m.node_tree)
    out = next(node for node in m.node_tree.nodes if node.type == 'OUTPUT_MATERIAL')
    surface = out.inputs['Surface'].links[0].from_socket
    x, y, _ = n.split(n.new('TexCoord').outputs['Object'])
    deep = n.new('Value').outputs[0]
    S.key_each(deep, 'default_value', S.curve({240: .2, 248: .6, 256: .9, 285: .97}), FIRST, LAST)
    near = n.math('MULTIPLY', n.step(n.math('MULTIPLY_ADD', x, .35, y), 62, 6), n.step(x, -1.2, -.4))
    n.put(out.inputs['Surface'], n.mix_shader(n.math('MULTIPLY', near, deep), surface, n.emission((.001, .001, .004, 1))))


def panels(scene):
    wall = panel_material('wall', 2, wall_colour, (.09, .11, .2, 1), .1, 1.3)
    second = panel_material('wall_far', 2, second_colour, (.03, .03, .06, 1), .2, 1, fades=False)
    floor = panel_material('floor', 0, floor_colour, (1, 1, 1, 1), .05, 1.6, .75, False, .1, mirror=.95)
    darken_front(floor)
    back = panel_material('floor_back', 0, back_floor_colour, (.1, .1, .14, 1), .1, 1.4, .5, False, .2)
    sheen, n, out = S.material('sheen')
    _, y, z = n.split(n.new('TexCoord').outputs['Object'])
    n.put(out, n.emission(floor_sheen(n, y, z)))
    under = panel_material('wall_under', 2, under_colour, (0, 0, 0, 1), .3, 2.6, 0, False, .009)
    edge_v = edge_material('edge_v', 2, (.03, .17, .4, 1), (.22, .27, .6, 1), {240: .1, 246: .4, 252: .8, 285: .5})
    edge_u = edge_material('edge_u', 2, (0, 0, .004, 1), (.05, .05, .16, 1), {240: 1, 285: 1})
    edge_h = edge_material('edge_h', 0, (.03, .09, .22, 1), (.03, .03, .09, 1), {240: 1, 243: .3, 247: .02, 285: 0})
    slab(scene, 'wall', (-SHEET, 0, 0), (0, JOINT, 90), wall, edge_v)
    slab(scene, 'wall_far', (-SHEET, JOINT + .6, 0), (0, FAR, 160), second, edge_v)
    slab(scene, 'floor', (-300, 0, -FLOOR), (400, JOINT, 0), floor, edge_h)
    slab(scene, 'floor_far', (-300, JOINT + .6, -FLOOR), (400, FAR, 0), back, edge_h)
    slab(scene, 'wall_under', (.9, .2, -120), (SHEET + .9, JOINT + .6, -FLOOR), under, edge_u)
    slab(scene, 'wall_under_far', (.9, JOINT + .6, -200), (SHEET + .9, FAR, -FLOOR), under, edge_v)
    beyond = slab(scene, 'sheen', (-SHEET, FAR, 0), (0, 3000, 900), sheen, sheen)      # only the floor sees it
    above = slab(scene, 'sheen', (-SHEET, JOINT + .6, 160), (0, FAR, 900), sheen, sheen)
    beyond.visible_camera = above.visible_camera = beyond.visible_shadow = above.visible_shadow = False
    red, n, out = S.material('seam')
    n.put(out, n.emission(S.M.lin('5e2420')))
    slab(scene, 'seam', (0, JOINT + 6, 0), (.6, FAR, .35), red, red)
    bracket(scene, (0, .3, 0), .8)
    bracket(scene, (0, JOINT - 5, 0), 1.0)
    bracket(scene, (1.9, .3, -FLOOR - 1), .55)


def side_steel():
    """Polished steel with the reference's hard black-to-white side: black at both ends, lavender in the middle, a white flash low down."""
    m = metal.mats()['polished'].copy()
    n = S.Nodes(m.node_tree)
    shader = m.node_tree.nodes['Principled BSDF']
    nx, ny, nz = n.split(n.new('NewGeometry').outputs['Normal'])
    turn = n.math('ARCTAN2', n.math('MULTIPLY_ADD', nx, -math.sin(TILT), n.math('MULTIPLY', nz, math.cos(TILT))), n.math('MULTIPLY', ny, -1))
    turn = n.math('DIVIDE', n.math('MULTIPLY_ADD', turn, 180 / math.pi, 90), 180)     # 0 at the bottom of the rim, 1 at the top, seen from the front
    side = n.ramp(turn, [(0, .001), (.21, .003), (.24, .9), (.275, .95), (.29, .02), (.31, .02), (.33, .62), (.38, .5), (.47, .24), (.53, .1), (.56, .003), (1, .001)])
    round_part = n.step(n.math('ABSOLUTE', n.math('MULTIPLY_ADD', nx, math.cos(TILT), n.math('MULTIPLY', nz, math.sin(TILT)))), .5, .1)
    n.put(shader.inputs['Base Color'], n.mix(round_part, (.66, .65, .67, 1), (.02, .02, .03, 1)))
    front = n.mix(n.step(n.split(n.new('TexCoord').outputs['Object'])[1], .3, .5), (.8, .8, .82, 1), (.02, .02, .025, 1))
    n.put(shader.inputs['Emission Color'], n.mix(round_part, front, n.mix(1, side, (.9, .86, 1, 1), 'MULTIPLY')))
    level = n.new('Value').outputs[0]
    S.key_each(level, 'default_value', S.curve({240: .2, 250: .45, 262: 1, 285: 1.15}), FIRST, LAST)
    n.put(shader.inputs['Emission Strength'], n.math('MULTIPLY_ADD', round_part, n.math('SUBTRACT', level, .8), .8))
    return m


def face_steel():
    """Brushed pale face: almost white at first, a soft grey sweep once the camera has risen. Cut edges are dark."""
    m, n, out = S.material('dial_face_lit')
    co = n.new('TexCoord')
    x, _, z = n.split(co.outputs['Object'])
    level = n.new('Value').outputs[0]
    S.key_each(level, 'default_value', S.curve({240: .95, 250: .9, 258: .78, 268: .55, 285: .5}), FIRST, LAST)
    cloud = n.new('TexNoise')
    n.put(cloud.inputs['Scale'], .22)
    sweep = n.math('MULTIPLY_ADD', n.math('SUBTRACT', n.math('ADD', cloud.outputs[0], n.math('MULTIPLY', z, .03)), .5), .55, 1, clamp=True)
    flat = n.step(n.math('ABSOLUTE', n.split(co.outputs['Normal'])[1]), .3, .9)
    n.put(out, n.emission((.98, .97, 1, 1), n.math('MULTIPLY', n.math('MULTIPLY', sweep, level), n.math('MULTIPLY_ADD', flat, .93, .07))))
    return m


def mark_floor():
    """Bottom of the cut mark: dark steel running into a brass-coloured glint."""
    m, n, out = S.material('mark_floor')
    x, _, z = n.split(n.new('TexCoord').outputs['Object'])
    n.put(out, n.emission(n.ramp(n.math('MULTIPLY_ADD', n.math('ADD', x, n.math('MULTIPLY', z, .5)), .08, .5), [(0, '8c8784'), (.25, 'b9b4b0'), (.4, '3a3530'), (.55, '2a2620'), (.75, '8f7c50'), (1, '4a4028')])))
    return m


def put_dial(scene):
    dial = metal.build_dial(scene)
    r = metal.DIAL_R
    nx, nz = math.cos(TILT), math.sin(TILT)
    holder = K.empty(scene, 'dial_holder')
    # local -Y (face) -> (nx, 0, nz); local Z -> up along the face; local X follows
    face, up = (nx, 0, nz), (-nz, 0, nx)
    right = (0, 1, 0)
    holder.matrix_world = Matrix(((right[0], -face[0], up[0], r * nz + GAP + nx * 4.8), (right[1], -face[1], up[1], DIAL_DEPTH),
                                  (right[2], -face[2], up[2], r * nx + nz * 4.8 + LIFT), (0, 0, 0, 1)))
    seat = holder.matrix_world.translation.copy()
    S.key_each(holder, 'location', lambda f, at=S.curve(SETTLE): seat + Vector(at(f)), FIRST, LAST)
    side, front, mark, spin = side_steel(), face_steel(), mark_floor(), S.curve(SPIN)
    twin = metal.build_dial(scene)                          # only the floor sees this one: its reflection touches the dial, as in the film
    twin['root'].location = holder.matrix_world.to_3x3().inverted() @ Vector((-1.5, 9.5, -LIFT + .06))
    for one, for_camera in ((dial, True), (twin, False)):
        one['root'].parent = holder
        one['body'].data.materials[0], one['face'].data.materials[0], one['floor'].data.materials[0] = side, front, mark
        S.key_each(one['root'], 'rotation_euler', lambda f: math.radians(-spin(f)), FIRST, LAST, 1)
        for ob in S.meshes_under(one['root']):
            ob.visible_camera, ob.visible_glossy, ob.visible_shadow = for_camera, not for_camera, False



def build(scene):
    panels(scene)
    put_dial(scene)
    set_world(scene)
    cam = S.camera(scene, CAMS, FOCAL, FIRST, LAST, {FIRST: 224, 254: 212, 268: 215, LAST: 222}, 5.6)
    S.aperture(cam, .45)
    scene.cycles.max_bounces = scene.cycles.glossy_bounces = 3
    scene.cycles.adaptive_threshold = .04
    scene.cycles.samples = min(scene.cycles.samples, 9)      # enough after denoising, keeps a 1920 frame affordable
