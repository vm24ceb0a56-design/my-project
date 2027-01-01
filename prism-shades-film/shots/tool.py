"""286-325: the X-shaped steel key rises and turns in front of a far out-of-focus colour field."""
import math
from mathutils import Matrix
from parts import metal, metal_shot as S
from parts.metal_field import field_card

FIRST, LAST = 286, 325
FOCAL, SCALE, TILT = 5000, 12.6, 24
TIP_Y = {286: 530, 290: 455, 295: 381, 300: 343, 305: 318, 311: 294, 318: 262, 325: 209}    # height of the tip in the picture, pixels
TURN = {286: -134, 290: -98, 295: -57, 300: -33, 308: -4, 318: 11, 325: 23}                  # where the lettered leaf points: 0 = right, 90 = away
LIFT = {286: -.1, 289: .25, 293: .36, 296: -.12, 300: -.22, 306: 0, 318: .02, 325: .1}                                # how far the bright side of the room reaches round
STEEL = [(0, '1c2852'), (.14, '14173e'), (.34, '0c0c1e'), (.42, '181414'), (.55, '56504e'), (.68, '8a8481'), (.84, 'cac8c8'), (.95, 'f6f6f8'), (1, 'ffffff')]


def bar_steel(name='bar_steel'):
    """The bar's light: each leaf shows its own part of the room, by the way it faces and by its place: navy left, brown-grey middle, white right."""
    m, n, out = S.material(name)
    geo = n.new('NewGeometry')
    x, _, z = n.split(geo.outputs['Position'])
    nx, ny, nz = n.split(geo.outputs['Normal'])
    turned = n.math('DIVIDE', n.math('ARCTAN2', nx, n.math('MULTIPLY', ny, -1)), math.pi / 4)      # 0 = towards us, 1 = 45 degrees to the right
    lift = n.new('Value').outputs[0]
    S.key_each(lift, 'default_value', S.curve(LIFT), FIRST, LAST)
    light = n.math('ADD', n.math('MULTIPLY_ADD', turned, .8, .25), n.math('MULTIPLY_ADD', x, .055, lift))
    inner = n.math('MULTIPLY', n.math('MULTIPLY', n.step(x, -4.6, -.8), n.step(x, .3, 0)), n.step(turned, .02, .3))      # dark next to the elbow
    glow = n.math('MULTIPLY', n.math('MULTIPLY', n.step(x, 5, .8), n.step(x, 0, .5)), n.step(n.math('ABSOLUTE', turned), .4, .1))
    light = n.math('ADD', n.math('SUBTRACT', light, n.math('MULTIPLY', inner, .62)), n.math('MULTIPLY', glow, .1))
    face = n.ramp(n.math('MULTIPLY_ADD', light, .7, .22), STEEL)
    low = n.math('MULTIPLY', n.math('MULTIPLY', n.step(z, -9, -30), n.step(light, .75, .3)), .7)
    face = n.mix(low, face, S.M.lin('34100c'))
    early = n.new('Value').outputs[0]                                         # the near right leaf starts very dark brown, then turns navy
    S.key_each(early, 'default_value', S.curve({286: 1, 289: .9, 292: 0, 325: 0}), FIRST, LAST)
    brown = n.math('MULTIPLY', n.math('MULTIPLY', n.step(x, 0, .3), n.step(turned, 0, -.3)), early)
    face = n.mix(brown, face, S.M.lin('1e0c0d'))
    n.put(out, n.emission(n.mix(n.step(nz, .25, .7), face, S.M.lin('c4c4c8'))))
    return m


def edge_lines(ob):
    """Thin bright lines where the bar's rounded edges catch the light."""
    m, n, out = S.material(ob.name + '_edge')
    n.put(out, n.emission(S.M.lin('c9cace')))
    ob.data.materials.append(m)
    ob.modifiers['edge'].material = len(ob.data.materials) - 1


def build(scene):
    tool = metal.build_tool(scene, flared=False)
    # dial space to upright: tip up, seen from above the lettered leaf lies at 54 degrees
    upright = Matrix(((-1, 0, 0), (0, 0, 1), (0, 1, 0))).to_quaternion()
    root, angle = tool['root'], S.curve(TURN)
    root.rotation_mode = 'QUATERNION'
    before = None
    for f in range(FIRST - 1, LAST + 2):
        q = Matrix.Rotation(math.radians(angle(f) - 54), 4, 'Z').to_quaternion() @ upright
        if before and q.dot(before) < 0:
            q.negate()
        before = root.rotation_quaternion = q
        root.keyframe_insert('rotation_quaternion', frame=f)
    height = S.curve(TIP_Y)
    views = {f: (0, TILT, 0, 622, height(f), SCALE) for f in range(FIRST - 1, LAST + 2)}
    cam = S.view_camera(scene, (0, 0, 0), FOCAL, views, FIRST, LAST, (0, -3, 0), 5)
    field_card(scene, cam, 900, FOCAL, FIRST, LAST)
    S.world(scene)
    steel = bar_steel()
    for key in ('strip_a', 'strip_b', 'web'):
        tool[key].data.materials[0] = steel
    for key in ('strip_a', 'strip_b'):
        edge_lines(tool[key])
    scene.cycles.max_bounces = 3
