"""The key tool: two bent steel strips back to back. The docking end fits the dial's mark; at the far end the strips turn into each other in a rounded, flared head."""
import math
import bpy
from mathutils import Vector
from parts import metal_kit as K
from parts.metal_head import round_strip

TOOL_LENGTH = 50
WALL = 1.05
SLIM, BROAD = (-2.75, 5.35), (4.85, 3.75)   # leaf ends of the upper strip, in dial XZ; the lower strip is the point mirror
ELBOW = (.25, .69)
HEAD_ELBOW = (.72, -.15)
WEB = [(-.6, -.45), (.45, -.55), (.6, .45), (-.45, .55)]
SLIT = 4.6
FLARE_AT = .71      # share of the length where the straight part ends
NAMES = 'NILO VARREN | ORVIA VALENCIA'


def section(k):
    """Middle line of the upper strip at k = -1 (slim leaf end) .. 0 (elbow) .. 1 (broad leaf end)."""
    end = SLIM if k < 0 else BROAD
    a, soft = abs(k), .16
    bend = max(0, soft - a) ** 2 / soft * .5
    other = BROAD if k < 0 else SLIM
    return [ELBOW[i] + (end[i] - ELBOW[i]) * (a + bend) + (other[i] - ELBOW[i]) * bend for i in (0, 1)]


def paired_section(k):
    """The same four leaves joined the film's way for the tool with the head: broad leaf (k > 0) with the other strip's slim leaf (k < 0).
    Outside, each leaf keeps the plane it has in section(), so the tip still fits the mark; near the elbow it curves over to its new partner."""
    x, z = section(k)
    if k < 0:                                      # the other strip's slim leaf
        x, z = -x, -z
    near = max(0, 1 - abs(k) / .45)
    near = near * near * (3 - 2 * near)
    corner = section(0) if k >= 0 else [-v for v in section(0)]
    return [v + (e - c) * near for v, e, c in zip((x, z), HEAD_ELBOW, corner)]


def strip_point(k, s):
    """Point on the straight strip: s from 0 (tip) to 1 (far end)."""
    x, z = section(k)
    return x, -s * TOOL_LENGTH, z


def strip(scene, name, mat, parent, nu=56, ns=72):
    verts = []
    ks, ss = [-1 + 2 * i / nu for i in range(nu + 1)], [j / ns for j in range(ns + 1)]
    for s in ss:
        verts += [strip_point(k, s) for k in ks]
    faces = [(a, a + 1, a + nu + 2, a + nu + 1) for j in range(ns) for a in range(j * (nu + 1), j * (nu + 1) + nu)]
    ob = K.mesh(scene, name, verts, faces, mat, parent, angle=60)
    solid = ob.modifiers.new('wall', 'SOLIDIFY')
    solid.thickness, solid.offset = WALL, 0
    bevel = ob.modifiers.new('edge', 'BEVEL')
    bevel.width, bevel.segments, bevel.angle_limit = .16, 3, math.radians(50)
    return ob


def build_tool(scene, parent=None, flared=True):
    """flared=False leaves the far end straight (for the shot where only the bar shows)."""
    from parts.metal import mats
    m = mats()
    root = K.empty(scene, 'tool', parent)
    out = {'root': root}
    for name, turn in (('strip_a', 0), ('strip_b', math.pi)):
        ob = round_strip(scene, name, m['steel'], root, paired_section, HEAD_ELBOW, WALL) if flared else strip(scene, name, m['steel'], root)
        ob.rotation_euler.y = turn
        out[name] = ob
        out[name + '_text'] = names(scene, name + '_text', m['ink'], root, turn, flared)
    end = (FLARE_AT if flared else 1) * TOOL_LENGTH      # a web joins the strips; near the tip there is an open slit
    out['web'] = K.plate(scene, 'web', [[(-z, x) for x, z in WEB] if flared else WEB], -end, -SLIT, m['steel'], root, bevel=.1)
    return out


def names(scene, name, mat, parent, turn, flared):
    """The invented names on the outer side of the slim leaf, all on the straight part, reading from the far end to the tip."""
    near, far = 3.5, (FLARE_AT if flared else 1) * TOOL_LENGTH - 1.5
    _, unit = K.strokes(NAMES, 1)
    size = min(1.95, (far - near) / unit)
    lines, length = K.strokes(NAMES, size)
    a, b = Vector(section(-.35)), Vector(section(-1))
    along = (b - a).normalized()
    normal = Vector((-along.y, along.x)) * (WALL / 2 - .03)   # outer side of the bend; letter tops point to the elbow
    base = a + along * ((b - a).length + size) / 2

    def place(x, y):
        q = base - along * y + normal
        return q.x, -near - (length - x), q.y
    ob = K.engraving(scene, name, lines, place, .14 * size, mat, parent)
    ob.rotation_euler.y = turn
    return ob
