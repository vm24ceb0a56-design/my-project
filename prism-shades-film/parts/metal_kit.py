"""Mesh helpers for the metal parts: extruded outlines with holes, turned profiles, sweeps. Units are mm.
Outlines are drawn as the viewer sees them: face='out' looks at the outside (-Y) face, face='in' at the inside (+Y) face."""
import math
import bpy
from mathutils import Matrix

FACES = {'out': Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0))).to_4x4(),
         'in': Matrix(((-1, 0, 0), (0, 0, 1), (0, 1, 0))).to_4x4(),
         'end': Matrix(((0, 0, 1), (1, 0, 0), (0, 1, 0))).to_4x4()}  # end: drawn in YZ, thickness along X


def link(scene, name, data, parent=None, mat=None):
    ob = bpy.data.objects.new(name, data)
    scene.collection.objects.link(ob)
    ob.parent = parent
    if mat:
        data.materials.append(mat)
    return ob


def empty(scene, name, parent=None):
    ob = link(scene, name, None, parent)
    ob.empty_display_size = 3
    return ob


def smooth(mesh, angle=35):
    mesh.shade_smooth()
    mesh.set_sharp_from_angle(angle=math.radians(angle))


def circle(r, cx=0, cy=0, n=96, start=0):
    return [(cx + r * math.cos(start + math.tau * i / n), cy + r * math.sin(start + math.tau * i / n)) for i in range(n)]


def rounded(points, radii, steps=6):
    """Polygon with rounded corners. radii: one number, or one per corner."""
    if not hasattr(radii, '__len__'):
        radii = [radii] * len(points)
    out = []
    for i, (px, py) in enumerate(points):
        (ax, ay), (bx, by) = points[i - 1], points[(i + 1) % len(points)]
        la, lb = math.hypot(ax - px, ay - py), math.hypot(bx - px, by - py)
        ua, ub = ((ax - px) / la, (ay - py) / la), ((bx - px) / lb, (by - py) / lb)
        half = math.acos(max(-1, min(1, ua[0] * ub[0] + ua[1] * ub[1]))) / 2
        cut = min(radii[i] / math.tan(half), la * .49, lb * .49) if radii[i] else 0
        if not cut:
            out.append((px, py))
            continue
        for k in range(steps + 1):  # quadratic curve through the cut points; close enough to an arc at this size
            t = k / steps
            a, b, c = (1 - t) ** 2, 2 * t * (1 - t), t * t
            out.append((px + a * ua[0] * cut + c * ub[0] * cut, py + a * ua[1] * cut + c * ub[1] * cut))
    return out


def rect(w, h, r=0, cx=0, cy=0):
    x, y = w / 2, h / 2
    return rounded([(cx - x, cy - y), (cx + x, cy - y), (cx + x, cy + y), (cx - x, cy + y)], r)


def plate(scene, name, outlines, near, far, mat, parent=None, face='out', bevel=.12, at=(0, 0, 0)):
    """Solid between depth near and far (local Y for out/in, X for end). First outline is the edge, the others are holes."""
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions, cu.fill_mode = '2D', 'BOTH'
    cu.extrude = max(abs(far - near) / 2 - bevel, .001)
    cu.bevel_depth, cu.bevel_resolution, cu.offset = bevel, 2, -bevel
    for pts in outlines:
        sp = cu.splines.new('POLY')
        sp.points.add(len(pts) - 1)
        for p, (x, y) in zip(sp.points, pts):
            p.co = (x, y, 0, 1)
        sp.use_cyclic_u = True
    tmp = bpy.data.objects.new(name, cu)
    scene.collection.objects.link(tmp)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(tmp)
    bpy.data.curves.remove(cu)
    mid = (near + far) / 2
    shift = (mid, 0, 0) if face == 'end' else (0, mid, 0)
    me.transform(Matrix.Translation(shift) @ FACES[face])
    me.name = name
    smooth(me)
    ob = link(scene, name, me, parent, mat)
    ob.location = at
    return ob


def lathe(scene, name, profile, mat, parent=None, n=128, closed=True, at=(0, 0, 0), axis='Y'):
    """Turns (radius, along) points around an axis."""
    verts, faces, m = [], [], len(profile)
    for i in range(n):
        a = math.tau * i / n
        for r, y in profile:
            c, s = r * math.cos(a), r * math.sin(a)
            verts.append({'Y': (c, y, s), 'Z': (c, s, y), 'X': (y, c, s)}[axis])
    for i in range(n):
        for k in range(m if closed else m - 1):
            a, b, j = i * m + k, i * m + (k + 1) % m, (i + 1) % n
            faces.append((a, b, j * m + (k + 1) % m, j * m + k))
    return mesh(scene, name, verts, faces, mat, parent, at)


def mesh(scene, name, verts, faces, mat, parent=None, at=(0, 0, 0), angle=35):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.validate()
    fix_normals(me)
    smooth(me, angle)
    ob = link(scene, name, me, parent, mat)
    ob.location = at
    return ob


def fix_normals(me):
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()


def rod(scene, name, r, a, b, mat, parent=None, axis='Z', at=(0, 0, 0), bevel=.15, n=40):
    e = min(bevel, r * .5)
    return lathe(scene, name, [(0, a), (r - e, a), (r, a + e), (r, b - e), (r - e, b), (0, b)], mat, parent, n, False, at, axis)


# --- a small stroke alphabet of our own for the engraving (cell .6 wide, 1 high)
R = .16
GLYPHS = {
    'N': [[(0, 0), (0, 1), (.42, 1), (.6, .82), (.6, 0)]], 'I': [[(.1, 0), (.1, 1)]], 'L': [[(0, 1), (0, 0), (.55, 0)]],
    'O': [[(R, 0), (.6 - R, 0), (.6, R), (.6, 1 - R), (.6 - R, 1), (R, 1), (0, 1 - R), (0, R), (R, 0)]],
    'V': [[(0, 1), (0, .45), (.3, 0), (.6, .45), (.6, 1)]], 'A': [[(0, 0), (0, .8), (.2, 1), (.6, 1), (.6, 0)], [(0, .4), (.6, .4)]],
    'R': [[(0, 0), (0, 1), (.45, 1), (.6, .85), (.6, .6), (.45, .46), (0, .46)], [(.36, .46), (.6, 0)]],
    'E': [[(.58, 1), (R, 1), (0, 1 - R), (0, R), (R, 0), (.58, 0)], [(0, .52), (.46, .52)]],
    'C': [[(.58, 1), (R, 1), (0, 1 - R), (0, R), (R, 0), (.58, 0)]], '|': [[(.1, -.2), (.1, 1.2)]], ' ': []}


def strokes(text, size, gap=.24):
    """Polylines for the text and its total length, starting at (0, 0)."""
    lines, x = [], 0
    for ch in text:
        lines += [[((x + px) * size, py * size) for px, py in line] for line in GLYPHS[ch]]
        x += {'I': .2, '|': .2, ' ': .1}.get(ch, .6) + gap
    return lines, (x - gap) * size


def engraving(scene, name, lines, place, width, mat, parent=None):
    """Thin dark strokes; place(x, y) gives the 3D point on the surface."""
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution = '3D', width / 2, 1
    for line in lines:
        sp = cu.splines.new('POLY')
        sp.points.add(len(line) - 1)
        for p, xy in zip(sp.points, line):
            p.co = (*place(*xy), 1)
    return link(scene, name, cu, parent, mat)
