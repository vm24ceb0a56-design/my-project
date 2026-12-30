"""Inside of the temple, 410-438: the arm slides off the module and shows the hook."""
from parts import glasses as G, materials as M, metal
from parts.polish import seal
from shots.front import STRIPS

KEYS = {410: (-138.885, -10.843, 21.829, 997.1, 117.4, 12.513), 411: (-137.6, -11.4, 21.8, 997, 117.6, 12.47), 420: (-124, -14.3, 21.2, 990.3, 130, 11.66), 428: (-108, -13, 20, 930, 168, 10.1), 437: (-96, -8, 18.6, 891, 191, 8.5)}
SLIDE = {410: 0, 420: 0, 422: 2.2, 424: 4.8, 425: 7, 426: 9.6, 427: 12.2, 428: 14.9, 430: 20.5, 432: 28.5, 434: 37.2, 436: 45.8, 437: 50.3, 438: 55}   # mm off the module
RISE = {410: 0, 420: 0, 424: .4, 426: 1, 428: 1.6, 430: 2.3, 432: 2.8, 434: 3.1, 436: 3.7, 438: 4.3}   # mm it lifts on the way
DISC = {410: ('3c060c', '4a2440', '22060a'), 416: ('4c0810', '6a4668', '280810'), 420: ('5a0c18', '8a6494', '300c18'), 425: ('4c2440', 'a886b8', '3c2438'),
        430: ('8a628e', 'c8a4d0', '604a66'), 438: ('9c78a0', 'd0aed8', '604a66')}   # dark spokes, bright spokes, what it mirrors
BOXES = [(0, 1, .35, .93, .85, 2.0), (-1, .1, -.3, .95, .6, .4), (.6, .5, 1, .97, .85, .5)]


def tint(disc):
    """The disc is dark red at first and turns pink: keys the two colours of its light streak and the colour of its reflections."""
    for part in ('face', 'rim'):
        tree = disc[part].active_material.node_tree
        base = tree.nodes['Principled BSDF'].inputs['Base Color']
        tree.links.remove(base.links[0])
        mix = tree.nodes['Principled BSDF'].inputs['Emission Color'].links[0].from_node
        for socket, tone in zip([*(i for i in mix.inputs if i.type == 'RGBA'), base], zip(*DISC.values())):
            for frame, colour in zip(DISC, tone):
                socket.default_value = M.lin(colour)
                socket.keyframe_insert('default_value', frame=frame)


def build(scene):
    scene.render.motion_blur_shutter = .2
    parts = G.assemble(scene, 0)
    M.hide(parts['hinge_l'])   # the film does not show the near temple
    arm = parts['arm_r']['root']
    metal.build_hook(scene, arm)
    seal(parts['arm_r'], .1)
    for axis, start, keys in ((0, 11, SLIDE), (2, 0, RISE)):
        for frame, way in keys.items():
            arm.location[axis] = start + way
            arm.keyframe_insert('location', index=axis, frame=frame)
    M.streak(parts['module_r']['disc'], {410: -30, 438: 60}, (.05, .48))
    tint(parts['module_r']['disc'])
    M.studio(scene, (-115, -12), 'f1f1f3', 1.0, STRIPS, BOXES, M.CLOSE)
    M.shoot(scene, (78, 35.8, 11), 4300, KEYS)
