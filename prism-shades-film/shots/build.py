"""478-519: on white, the dial flies into the empty box, hook and ribbed arm follow, then the whole temple swings open."""
import math
import bpy
from mathutils import Matrix
from parts import glasses as G, materials as M, metal, metal_build as W, metal_shot as S
from parts.polish import refine
from shots.front import STRIPS

FIRST, LAST = 478, 519
FOCAL = 8000
# The left module as the camera sees it (metal_shot.view_camera numbers, pivot = middle of the box).
BOX = {478: (202.78, 71.11, -49.53, 719.17, 227.05, 15.77), 486: (193.66, 69.24, -54.35, 704.07, 281, 14.6), 492: (189.74, 68.43, -56.23, 697.81, 314.82, 13.86),
       498: (184.94, 65.93, -58.19, 695.28, 345.11, 12.85), 504: (181.9, 63.89, -58.71, 692.96, 369.29, 11.83), 509: (174.87, 64.39, -62.1, 686.84, 383.56, 11.27),
       514: (164.05, 61.51, -59.16, 674.63, 410.97, 9.87), 519: (148.95, 61.26, -58.34, 666.34, 436.4, 8.38)}
OPEN = {478: -52, 486: -50, 498: -46, 504: -42, 509: -34, 514: -20, 519: -3}     # temple angle, 0 = open
DIAL_OUT = {478: 37.3, 486: 21.5, 492: 10.2, 498: 2.2, 501: .3, 503: 0, 519: 0}   # mm in front of its seat
FACE_LIGHT = {478: .8, 509: .8, 515: .45, 519: .3}                                 # how much of the white room the box face shows
DIAL_LIGHT = {478: .8, 507: .8, 513: .3, 519: .04}
DIAL_TURN = {478: 31, 482: 10, 486: -7, 492: -5, 498: 0, 504: 6, 512: 33, 519: 66}
ARM_OUT = {478: 40, 486: 31, 492: 24.3, 498: 17.4, 504: 10.6, 508: 2, 510: 0, 519: 0}
BOXES = [(-.4, .3, 1, .9, .7, 1.2)]


def hang_on_box(scene, parts, cam):
    """Moves the glasses so that the left box follows BOX while the temple opens."""
    carrier = bpy.data.objects.new('carrier', None)
    scene.collection.objects.link(carrier)
    S.place_by_view(carrier, cam, FOCAL, BOX, FIRST, LAST)
    root, open_at = parts['root'], S.curve(OPEN)
    root.parent, root.rotation_mode = carrier, 'QUATERNION'
    mirror = Matrix.Diagonal((1, -1, 1, 1))
    hinge, seat = parts['hinge_l'], parts['seat_l']
    seat_in_hinge = Matrix.LocRotScale(seat.location, seat.rotation_euler, seat.scale)
    for f in range(FIRST - 1, LAST + 2):
        G.set_open(parts, open_at(f), f)
        turned = Matrix.Translation(hinge.location) @ hinge.rotation_euler.to_matrix().to_4x4()
        root.location, root.rotation_quaternion, _ = (turned @ seat_in_hinge @ mirror).inverted().decompose()
        root.keyframe_insert('location', frame=f)
        root.keyframe_insert('rotation_quaternion', frame=f)


def fly_in(parts):
    module, arm = parts['module_l'], parts['arm_l']['root']
    dial, rest = module['dial_root'], math.radians(56)      # slim bars along the temple; the mark itself is not mirrored
    dial.scale = (-1, 1 / G.SLIM, 1)                           # the dial keeps its full depth, only the box is slim
    out, turn, away = S.curve(DIAL_OUT), S.curve(DIAL_TURN), S.curve(ARM_OUT)
    S.key_each(dial, 'location', lambda f: (0, metal.DIAL_Y - out(f) / G.SLIM, 0), FIRST, LAST)
    S.key_each(dial, 'rotation_euler', lambda f: (0, rest + math.radians(turn(f)), 0), FIRST, LAST)
    S.key_each(arm, 'location', lambda f: (metal.HALF + away(f), 0, 0), FIRST, LAST)


def lit_steel(name, light, tone=.62, pale=.78, walls=1):
    """Satin steel facing a white room: flat pale light by a keyed share, the rest real reflection."""
    m, n, out = S.material(name)
    share = n.new('Value').outputs[0]
    S.key_each(share, 'default_value', S.curve(light), FIRST, LAST)
    gloss = n.new('BsdfGlossy')
    n.put(gloss.inputs['Color'], (tone, tone, tone * 1.03, 1))
    n.put(gloss.inputs['Roughness'], .16)
    flat = n.step(n.math('ABSOLUTE', n.split(n.new('TexCoord').outputs['Normal'])[1]), .3, .8)      # cut edges can be darker than the face
    light = n.emission((pale, pale, pale * 1.02, 1), n.math('MULTIPLY_ADD', flat, 1 - walls, walls))
    n.put(out, n.mix_shader(share, gloss.outputs[0], light))
    return m


def black_top():
    """Upper side of the box: black, fading to grey steel at the hinge."""
    m, n, out = S.material('box_top')
    x, _, _ = n.split(n.new('TexCoord').outputs['Object'])
    n.put(out, n.emission(n.ramp(n.math('MULTIPLY_ADD', x, 1 / 22, .5), [(0, '6c6c6e'), (.12, '48484a'), (.4, '1c1c1e'), (.7, '0c0c0d'), (1, '101011')])))
    return m


def dial_side():
    """The dial's rim: white edge, broad black, white groove, black, then a faint violet to white fall-off below."""
    m, n, out = S.material('dial_side')
    _, y, z = n.split(n.new('TexCoord').outputs['Object'])
    _, _, up = n.split(n.new('NewGeometry').outputs['Normal'])
    along = n.ramp(n.math('DIVIDE', y, 4.8), [(0, '6a6a6c'), (.03, 'dededf'), (.14, '08080a'), (.54, '060608'), (.58, 'c8c8ca'), (.66, '9a9a9c'), (.7, '08080a'), (.93, '0a0a0c'), (1, 'c0c0c2')], 'LINEAR')
    low = n.ramp(n.math('MULTIPLY_ADD', up, -.5, .5), [(0, 'dcdcde'), (.12, '9a9a9c'), (.2, '000000'), (.66, '000000'), (.76, '7a78a8'), (.84, 'd8c8c8'), (.92, 'c8c8ca'), (1, 'e4e4e6')], 'LINEAR')
    n.put(out, n.emission(n.mix(1, along, low, 'LIGHTEN')))
    return m


def dress(scene, parts):
    module = parts['module_l']
    face, dial_face = lit_steel('box_face', FACE_LIGHT, pale=.73, walls=1.3), lit_steel('dial_face', DIAL_LIGHT, .07, walls=.22)
    for key in ('plate', 'strip'):
        module[key].data.materials[0] = face
    module['dial']['face'].active_material = dial_face
    module['dial']['floor'].data.materials[0] = lit_steel('dial_mark', {478: .9, 519: .9}, .5, .24)
    module['dial']['body'].data.materials[0] = dial_side()
    S.blacken_top(module)
    module['box'].data.materials[1] = black_top()
    W.deep_hole(scene, module)
    W.wet_arm(parts['arm_l'])
    W.warm_hinge(module)
    W.faded_band(parts['front']['band'])
    W.pale_lens(parts['front'])
    for ob in (*S.meshes_under(module['disc_root']), module['ring']):
        for frame, hidden in ((FIRST - 1, True), (500, False)):
            ob.hide_render = hidden
            ob.keyframe_insert('hide_render', frame=frame)


def build(scene):
    cam = S.view_camera(scene, (0, 0, 0), FOCAL, {FIRST: (0, 0, 0, 640, 360, 12)}, FIRST, LAST, (0, 0, 0), .01)
    scene.frame_set(FIRST)
    parts = G.assemble(scene, 0, metal.build_ribbed_arm)
    refine(scene, parts['front'])
    metal.build_hook(scene, parts['arm_l']['root'])
    dress(scene, parts)
    fly_in(parts)
    hang_on_box(scene, parts, cam)
    M.studio(scene, (0, 0), 'efeff1', 1.0, STRIPS, BOXES, M.CLOSE)
    scene.render.motion_blur_shutter = .22                  # the film's dial edge stays crisp
    scene.cycles.samples = min(scene.cycles.samples, 16)      # enough after denoising, keeps a 1920 frame affordable
