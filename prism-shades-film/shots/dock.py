"""The key tool flies in and docks on the dial, 326-352."""
from functools import partial
from math import radians
from mathutils import Matrix, Vector
from parts import glasses as G, materials as M, metal, metal_kit as K
from parts.polish import SOFT_LINES, polish, refine, seal
from parts.metal_tool import NAMES, TOOL_LENGTH, WALL, section
from shots.front import STRIPS

KEYS = {326: (-83, -64, 83, 1180, 462, 8.5), 330: (-86.6, -62, 79.5, 954, 434.2, 8.57), 335: (-94, -55.7, 68.3, 811.2, 385, 8.86),
        341: (-98, -49.9, 65.9, 742.9, 365.8, 9.1), 352: (-95, -40.4, 59.9, 733.5, 349.2, 10.76)}
FOCAL = 4300
TOUCH = 341
TIP = {326: (170, -15), 328: (283, 60), 331: (424, 165), 334: (497, 212), 336: (577, 286), 337: (607, 316), TOUCH: (725, 430)}   # tool tip in the picture until it touches
GAP = {TOUCH: 7, 342: 2.5, 343: -2.5, 344: -4.5}   # then mm between tip and dial; it goes through the mark's floor, which closes the gaps at its tip
LIGHT = {326: .05, 331: .08, 336: .7, 341: 1.0}   # share of the light it mirrors: the module turns from dark to bright
BARS = {326: .01, 331: .015, 337: .3, 341: .5, 343: .25, 345: .01}   # the mark in the dial is as dark as the module at first, and dark again behind the docked tool
SHADE = (0, .9, -.4, .9, .45, 0)
TURN = {326: 0, 337: 4, 343: 16, 346: 26, 350: 42, 352: 46}   # degrees the dial turns, with the tool in it
LONGER = 1.5   # the film's tool against the 50 mm one
BOXES = [(0, 1, .35, .93, .85, 2.0), (-1, .1, -.3, .95, .6, .4), (.7, .6, .8, .95, .8, .5), (-.5, -1, .5, .97, .75, .9)]
HAZE = [(.62, .05, .45, 'e6dfe8', .8), (.8, .5, .5, 'dedbdc', .8)]
SHADOW = [(-.3, .36, 1.05, '84848f', 1)]   # the film's left side is grey-violet at first and clears towards the end
CLEARS = {326: (0, 0), 331: (-.13, 0), 337: (-.24, 0), 343: (-.33, 0), 352: (-.52, 0)}
CLOUDS = [(.42, .0, .17, 'eccfe4', 0.41), (.395, .08, .16, 'f0c0ce', 0.34), (.365, .17, .15, 'f3b8c4', 0.41), (.335, .26, .15, 'efb6c6', 0.39), (.305, .35, .14, 'd3bfe6', 0.37),
          (.275, .43, .14, 'bdbaec', 0.34)]
DRIFT = {326: (.04, 0), 331: (-.02, .03), 337: (-.09, .05), 343: (-.11, .04), 352: (-.13, .0)}


def layers(scene, *sets):
    """Several sets of soft patches over each other: M.haze alone starts from the plain colour each time."""
    tree = scene.world.node_tree
    plain = next(x for x in tree.nodes if x.type == 'BACKGROUND' and not x.inputs[1].is_linked)
    for blobs, drift in sets:
        below, before = [l.from_socket for l in plain.inputs[0].links], set(tree.nodes)
        M.haze(scene, blobs, drift)
        first = next(x for x in tree.nodes if x not in before and x.type == 'MIX')
        if below:
            tree.links.new(below[0], next(i for i in first.inputs if i.type == 'RGBA'))


def polished(tool, lower):
    """Polished steel: near-black metal that mirrors its own set of black cards and strip lights (grey levels 0-255, picked by where a face looks
    as the camera sees it, and by the place along the tool), so the light can follow the film without changing the rest of the picture.
    lower: the strip with the names; it is lit until the tool docks, the other one is the black inside of the V."""
    faces = {True: {326: (205, 215), 331: (212, 222), 337: (196, 212), 343: (92, 150), 347: (80, 108), 352: (92, 128)},    # looks down, looks up
             False: {326: (10, 70), 331: (4, 60), 337: (2, 36), 343: (16, 44), 347: (30, 52), 352: (100, 122)}}
    ends = {326: (255, 245), 337: (255, 235), 343: (225, 110), 352: (255, 120)}                             # share at the head and at the tip
    glint = {326: (-20, .1), 331: (-20, .15), 337: (-34, .25), 343: (-17, .5), 347: (-21, .4), 352: (-27, .3)}          # strip light: place along the tool, strength
    edge = [(0, 0), (.35, 0), (.41, .7), (.45, .7), (.49, 0), (1, 0)]                                      # rounded edges and the loop catch a lamp
    cup = [(0, .02), (.3, .04), (.4, .5), (.46, .06), (.54, .02), (.64, .07), (.73, .55), (.82, .1), (1, .03)]

    def light(named, nodes, links):
        def maths(op, a, b=0.0):
            node = nodes.new('ShaderNodeMath')
            node.operation = op
            for i, v in enumerate((a, b)):
                if isinstance(v, (int, float)):
                    node.inputs[i].default_value = v
                else:
                    links.new(v, node.inputs[i])
            return node

        def blend(kind, a, b, factor=1.0):
            mix = nodes.new('ShaderNodeMix')
            mix.data_type, mix.blend_type = 'RGBA', kind
            if isinstance(factor, float):
                mix.inputs[0].default_value = factor
            else:
                links.new(factor, mix.inputs[0])
            for socket, v in zip([i for i in mix.inputs if i.type == 'RGBA'], (a, b)):
                links.new(v, socket)
            return next(o for o in mix.outputs if o.type == 'RGBA')

        def grey(stops, value):
            r = M.ramp(nodes, [(p, (v, v * .99, v * 1.04, 1)) for p, v in stops], 'cards')
            r.color_ramp.interpolation = 'EASE'
            links.new(value, r.inputs[0])
            return r.outputs[0]
        shape, turn, look, where, xyz = [nodes.new('ShaderNode' + t) for t in ('NewGeometry', 'VectorTransform', 'SeparateXYZ', 'TexCoord', 'SeparateXYZ')]
        turn.vector_type, turn.convert_from, turn.convert_to = 'NORMAL', 'WORLD', 'CAMERA'
        links.new(shape.outputs['Normal'], turn.inputs[0])
        links.new(turn.outputs[0], look.inputs[0])
        links.new(where.outputs['Object'], xyz.inputs[0])
        up, along = maths('MULTIPLY_ADD', look.outputs['Y'], .5), xyz.outputs['Y']
        up.inputs[2].default_value = .5
        colour = blend('MULTIPLY', M.fade(nodes, links, look.outputs['Y'], -.38, -.08, faces[named], (1, .985, 1.03)), M.fade(nodes, links, along, -40, -5, ends))
        away = maths('ADD', along, 20.0)
        spot = maths('DIVIDE', maths('ABSOLUTE', away.outputs[0]).outputs[0], 9.0)
        strip = maths('SUBTRACT', 1.0, spot.outputs[0])
        strip.use_clamp = True
        soft = maths('MULTIPLY', maths('POWER', strip.outputs[0], 1.6).outputs[0], .3)
        for frame, (place, power) in glint.items():
            away.inputs[1].default_value, soft.inputs[1].default_value = -place, power
            away.inputs[1].keyframe_insert('default_value', frame=frame)
            soft.inputs[1].keyframe_insert('default_value', frame=frame)
        lamp = nodes.new('ShaderNodeCombineColor')
        for i in range(3):
            links.new(maths('MULTIPLY', soft.outputs[0], 1.0 if named else .12).outputs[0], lamp.inputs[i])
        colour = blend('ADD', colour, lamp.outputs[0])
        loop = nodes.new('ShaderNodeMapRange')
        for name, v in (('From Min', -34), ('From Max', -38), ('To Min', .06)):
            loop.inputs[name].default_value = v
        links.new(along, loop.inputs['Value'])
        colour = blend('ADD', colour, grey(edge, up.outputs[0]), loop.outputs[0])
        head = nodes.new('ShaderNodeMapRange')
        for name, v in (('From Min', -39.5), ('From Max', -43.5)):
            head.inputs[name].default_value = v
        links.new(along, head.inputs['Value'])
        return blend('MIX', colour, grey(cup, up.outputs[0]), head.outputs[0])
    for name in ('strip_a', 'strip_b', 'web'):
        shader = M.card(tool[name], 'steel', partial(light, name == lower))
        shader.inputs['Base Color'].default_value, shader.inputs['Roughness'].default_value = ((.05, .05, .053, 1), .1) if name == lower else ((.012, .012, .013, 1), .4)


def turn_dial(dial):
    """The dial and the tool in it turn together."""
    from scipy.interpolate import PchipInterpolator
    curve, rest = PchipInterpolator(list(TURN), list(TURN.values())), dial.rotation_euler.y
    for frame in range(min(TURN), max(TURN) + 1):
        dial.rotation_euler.y = rest + radians(float(curve(frame)))
        dial.keyframe_insert('rotation_euler', frame=frame)


def label(scene, cam, tool):
    """The invented names on the lower strip, on the face the camera sees, reading from the head to the tip."""
    for name in ('strip_a_text', 'strip_b_text'):
        tool[name].hide_render = True
    scene.frame_set(max(KEYS))
    world = tool['root'].matrix_world
    look = lambda v: (world.to_3x3() @ v).normalized()
    a, b = Vector(section(.22)), Vector(section(1))
    faces = []
    for strip, turn in (('strip_a', 1), ('strip_b', -1)):
        for out in (1, -1):
            along = (b - a).normalized() * turn
            normal = Vector((-along.y, along.x)) * out
            middle = (a + b) / 2 * turn + normal * (WALL / 2 - .02)
            spot = world @ Vector((middle.x, -TOOL_LENGTH * .4, middle.y))
            facing = look(Vector((normal.x, 0, normal.y))).dot((cam.matrix_world.translation - spot).normalized())
            faces.append((facing > .2, -(cam.matrix_world.inverted() @ spot).y, strip, along, normal, middle))
    _, _, strip, along, normal, middle = max((f for f in faces if f[0]), key=lambda f: f[1])
    up = Vector((along.x, 0, along.y))
    if look(Vector((0, 1, 0))).cross(look(up)).dot(look(Vector((normal.x, 0, normal.y)))) < 0:
        along = -along
    lines, length = K.strokes(NAMES, 1.5)
    place = lambda x, y: (middle.x + along.x * (y - .75), -4.5 - (length - x), middle.y + along.y * (y - .75))
    K.engraving(scene, 'label', lines, place, .24, metal.mats()['ink'], tool['root'])
    return strip


def fly(scene, cam, tool, dial):
    """Until TOUCH the tool keeps the angle it docks with, as the camera sees it, and moves across the picture; then it sinks into the dial."""
    from numpy import interp
    size = Matrix.Diagonal((1, LONGER / G.SLIM, -1, 1))   # undoes the flattened and mirrored module
    at = lambda frame: dial.matrix_world @ Matrix.Translation((0, -interp(frame, list(GAP), list(GAP.values())) / G.SLIM, 0)) @ size
    scene.frame_set(TOUCH)
    seen = cam.matrix_world.inverted() @ at(TOUCH)
    depth = -seen.translation.z
    tool.parent, tool.rotation_mode, last = None, 'QUATERNION', None   # Euler angles flip on the way and smear the motion blur
    for frame in range(min(KEYS) - 1, max(KEYS) + 2):
        scene.frame_set(frame)
        pose = at(frame)
        if frame < TOUCH:
            x, y = (interp(frame, list(TIP), [p[i] for p in TIP.values()]) - TIP[TOUCH][i] for i in (0, 1))
            pose = cam.matrix_world @ Matrix.Translation(Vector((x, -y, 0)) * depth / FOCAL) @ seen
        tool.matrix_world = pose
        if last and tool.rotation_quaternion.dot(last) < 0:
            tool.rotation_quaternion.negate()
        last = tool.rotation_quaternion.copy()
        for path in ('location', 'rotation_quaternion', 'scale'):
            tool.keyframe_insert(path, frame=frame)


def build(scene):
    scene.render.motion_blur_shutter = .2
    parts = G.assemble(scene, 0)
    refine(scene, parts['front'])
    polish(parts['front'], count=3, lines=SOFT_LINES, brow=.6)
    seal(parts['arm_l'])
    dial = parts['module_l']['dial_root']
    bars = parts['module_l']['dial']['floor']
    bars.active_material = bars.active_material.copy()
    socket = bars.active_material.node_tree.nodes['Principled BSDF'].inputs['Base Color']
    for frame, level in BARS.items():
        socket.default_value = (level, level, level, 1)
        socket.keyframe_insert('default_value', frame=frame)
    tool = metal.build_tool(scene)
    M.studio(scene, (-94, -50), 'dad8de', 1.0, [SHADE, *STRIPS], BOXES, M.CLOSE)
    layers(scene, (HAZE, None), (SHADOW, CLEARS), (CLOUDS, DRIFT))
    shade = scene.world.node_tree.nodes['strip_0'].inputs['To Max']
    for frame, power in LIGHT.items():
        shade.default_value = power
        shade.keyframe_insert('default_value', frame=frame)
    M.tone(parts['module_l']['root'], {326: .12, 331: .15, 336: .6, 341: .65})
    cam = M.shoot(scene, (-84, 35.8, 11), FOCAL, KEYS)
    turn_dial(dial)
    fly(scene, cam, tool['root'], dial)
    polished(tool, label(scene, cam, tool))
