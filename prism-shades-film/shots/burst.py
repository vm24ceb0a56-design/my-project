"""The pair comes apart, 640-644, on a transparent background. 640-641: left temple stripped to its wire. From 642: lenses, dials, discs and cubes loose."""
import math
import numpy as np
from mathutils import Euler, Matrix, Vector
from parts import glasses as G, materials as M, metal
from shots.front import STRIPS
from shots.turn import BOXES

VIEW, PIVOT, FOCAL = (45.94, 17.55, 16.89, 492.8, 413.8, 3.58), (0, 4.9, -4), 9000
APART = 642
# where things hang in the 1280x720 picture: x, y, mm towards the camera, turn in degrees as the camera sees it
DISCS = [(317, 167, 0, (28, -35, 10)), (347, 251, 0, (32, -30, 0))]
DIALS = [(873, 347, 40, (5, 25, 40)), (416, 467, 60, (10, -20, 45))]
LENSES = {'lens_r': (572, 440, 30, (-14, 24, 16)), 'lens_l': (449, 512, 50, (-24, 48, 2))}
CUBES = {'blue': [(411, 264, 10), (449, 251, 9), (473, 293, 11), (540, 220, 11), (607, 157, 9), (727, 116, 9), (727, 160, 7), (440, 320, 10)],
         'pink': [(493, 240, 11), (560, 260, 13), (600, 191, 14), (673, 171, 15), (453, 313, 9), (528, 262, 9)]}
COLOURS = {'blue': ('3488cc', '84cdf2', 'e2f4fd'), 'pink': ('b8508f', 'f2a8cf', 'fdeaf4')}   # dark, middle and light side of the glass


class Picture:
    """Turns positions in the picture into places in the scene."""
    def __init__(self):
        self.right, self.down, self.away = (Vector(v) for v in M.camera_basis(*VIEW[:3]))
        self.turn = Matrix((self.right, -self.down, -self.away)).transposed().to_4x4()

    def place(self, ob, x, y, near, degrees, middle=Vector()):
        """The local point `middle` of ob lands at (x, y)."""
        spot = Vector(PIVOT) + (self.right * (x - VIEW[3]) + self.down * (y - VIEW[4])) / VIEW[5] - self.away * near
        ob.parent = None
        ob.matrix_world = Matrix.Translation(spot) @ self.turn @ Euler([math.radians(a) for a in degrees]).to_matrix().to_4x4() @ Matrix.Translation(-middle)


def show(ob, first=None, last=None):
    """Visible from frame `first` on, or up to frame `last`."""
    for o in (ob, *ob.children_recursive):
        for frame in (APART - 1, APART):
            o.hide_render = (first is not None and frame < first) or (last is not None and frame > last)
            o.keyframe_insert('hide_render', frame=frame)


def loose_lens(scene, name, side, picture):
    ob = G.build_lens(scene, side, M.shared('lens', M.smoked), None)
    pts = np.array([v.co for v in ob.data.vertices])
    ob.data.transform(Matrix.Translation(-Vector(pts.mean(0))))
    root = G.link(scene, name, None, None)
    ob.parent = root
    M.lens_card(ob, (0, 4), 34, {APART: (30, 78)})
    ob.rotation_euler = (math.radians(-90), 0, 0)   # front of the lens (-Y) to the camera (+Z of the picture)
    x, y, near, turn = LENSES[name]
    picture.place(root, x, y, near, turn)
    show(root, first=APART)


def cube(scene, x, y, size, mat, seed, picture):
    half = size / 2
    corners = [(a * half, b * half, c * half) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
    faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    ob = G.mesh(scene, 'cube', corners, faces, mat, None, 20)
    turn = np.random.default_rng(seed).uniform(-8, 8, 3) + (28, 35, 0)
    picture.place(ob, x, y, 5 * (seed % 4), turn)
    show(ob, first=APART)


def by_side(m, shader, stops, facing=False):
    """Colour picked by where a face looks: from away from the light (0) to towards it (1); facing: from the viewer (0) to edge-on (1)."""
    n, k = m.node_tree.nodes, m.node_tree.links
    r = M.ramp(n, [(p, M.lin(c)) for p, c in stops], 'sides')
    if facing:
        k.new(n.new('ShaderNodeLayerWeight').outputs['Facing'], r.inputs[0])
    else:
        shape, turn, dot, half = [n.new('ShaderNode' + t) for t in ('NewGeometry', 'VectorTransform', 'VectorMath', 'MapRange')]
        turn.vector_type, turn.convert_from, turn.convert_to = 'NORMAL', 'WORLD', 'CAMERA'
        dot.operation, dot.inputs[1].default_value = 'DOT_PRODUCT', (-.75, .62, 0)
        half.inputs['From Min'].default_value = -1
        k.new(shape.outputs['Normal'], turn.inputs[0])
        k.new(turn.outputs[0], dot.inputs[0])
        k.new(dot.outputs['Value'], half.inputs['Value'])
        k.new(half.outputs[0], r.inputs[0])
    k.new(r.outputs[0], shader.inputs['Base Color'])


def glass(name, colours):
    m, b = M.principled(name, Roughness=.02, IOR=1.12, Transmission_Weight=1)
    deep, mid, pale = colours
    by_side(m, b, [(.15, deep), (.45, mid), (.8, pale)])
    return m


def glow(name, colour, share, **more):
    """A surface that keeps `share` of its colour without any light on it."""
    m, b = M.principled(name, Base_Color=M.lin(colour), **more)
    b.inputs['Emission Color'].default_value, b.inputs['Emission Strength'].default_value = M.lin(colour), share
    return m


def polished_silver(name):
    """White towards the viewer, dark where it turns away."""
    m, b = M.principled(name, Metallic=1, Roughness=.12)
    by_side(m, b, [(0, 'fafafc'), (.45, 'e6e6ea'), (.7, '4a4a50'), (.86, 'c8c8ce'), (1, '26262a')], True)
    return m


def bright(part, disc):
    """The film's loose parts: pink face in a silver body, silver dial with a dark mark."""
    silver = M.shared('loose_silver', polished_silver)
    mats = {'face': silver, 'body': silver, 'floor': M.shared('loose_dark', lambda n: M.metal(n, '3a3a40', .2))}
    if disc:
        mats = {'face': M.shared('loose_pink', lambda n: glow(n, 'e694b0', .55, Metallic=.6, Roughness=.3)), 'rim': silver, 'cap': silver, 'groove': silver}
    for name, mat in mats.items():
        slot = part[name].material_slots[0]
        slot.link, slot.material = 'OBJECT', mat


def build(scene):
    scene.render.film_transparent = True
    scene.render.use_motion_blur = False
    parts, picture = G.assemble(scene, 4), Picture()
    M.hide(parts['arm_l']['root'])
    x = np.linspace(0, G.ARM_AT[-1], 60)
    off, top, low, _ = G.arm_at(x, G.SLIM)
    wire = G.tube(scene, 'wire', [np.stack([x + 11, off, (top + low) / 2], 1)], .7, M.shared('steel', M.metal), parts['seat_l'])
    wire.visible_shadow = False
    show(wire, last=APART - 1)
    for name in ('lens_r', 'lens_l'):
        show(parts['front'][name], last=APART - 1)
        loose_lens(scene, name, 1 if name == 'lens_r' else -1, picture)
    show(parts['module_r']['dial_root'], last=APART - 1)
    bright(parts['module_l']['disc'], True)
    bright(parts['module_r']['dial'], False)
    for items, make, tilt in ((DIALS, metal.build_dial, -90), (DISCS, metal.build_disc, 90)):
        for px, py, near, turn in items:
            root = G.link(scene, 'loose', None, None)
            made = make(scene, root)
            bright(made, make is metal.build_disc)
            part = made['root']
            part.rotation_euler = (math.radians(tilt), 0, 0)
            if make is metal.build_disc:   # a loose disc keeps its silver body
                back = metal.build_dial(scene, part)
                bright(back, False)
                back['root'].location.y = -5
            picture.place(root, px, py, near, turn)
            show(root, first=APART)
    seed = 0
    for kind, cubes in CUBES.items():
        for px, py, size in cubes:
            seed += 1
            cube(scene, px, py, size, M.shared('cube_' + kind, lambda n: glass(n, COLOURS[kind])), seed, picture)
            if seed % 3:   # most of them hold a small bright block, as the film's do
                cube(scene, px, py, size * .5, M.shared('core_' + kind, lambda n: glow(n, COLOURS[kind][2], .9, Roughness=.4)), seed, picture)
    M.crisp()
    M.studio(scene, (46, 17), 'f5f5f7', 1.0, STRIPS, [*BOXES, (.1, .3, 1, .9, .3, 1.3)])
    M.shoot(scene, PIVOT, FOCAL, {640: VIEW})
