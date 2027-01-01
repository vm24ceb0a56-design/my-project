"""Shared set-up for the metal shots: cameras from fitted key frames, worlds, light planes, node helpers."""
import math
import bpy
from mathutils import Euler, Matrix, Quaternion, Vector
from parts import materials as M


def curve(keys):
    """Smooth monotone interpolation through {frame: value or list}. Returns f(frame); straight on outside the keys."""
    xs = sorted(keys)
    many = hasattr(keys[xs[0]], '__len__')
    ys = [list(keys[x]) if many else [keys[x]] for x in xs]
    n = len(xs)

    def slopes(c):
        d = [(ys[i + 1][c] - ys[i][c]) / (xs[i + 1] - xs[i]) for i in range(n - 1)]
        if n == 2:
            return [d[0], d[0]]
        m = [d[0]] + [0 if d[i - 1] * d[i] <= 0 else 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]) for i in range(1, n - 1)] + [d[-1]]
        return m
    ms = [slopes(c) for c in range(len(ys[0]))]

    def at(f):
        if f <= xs[0] or f >= xs[-1]:
            i = 0 if f <= xs[0] else n - 1
            v = [ys[i][c] + ms[c][i] * (f - xs[i]) for c in range(len(ms))]
        else:
            i = next(k for k in range(n - 1) if xs[k] <= f <= xs[k + 1])
            h, t = xs[i + 1] - xs[i], (f - xs[i]) / (xs[i + 1] - xs[i])
            a, b = 2 * t ** 3 - 3 * t * t + 1, t ** 3 - 2 * t * t + t
            v = [a * ys[i][c] + b * h * ms[c][i] + (1 - a) * ys[i + 1][c] + (t ** 3 - t * t) * h * ms[c][i + 1] for c in range(len(ms))]
        return v if many else v[0]
    return at


def key_each(owner, path, value_at, first, last, index=-1):
    """Keys every frame (one spare on both sides for motion blur), straight in between."""
    for f in range(first - 1, last + 2):
        v = value_at(f)
        if index >= 0:
            getattr(owner, path)[index] = v
        else:
            setattr(owner, path, v)
        owner.keyframe_insert(path, index=index, frame=f)


def quat(rotvec):
    v = Vector(rotvec)
    return Quaternion(v.normalized(), v.length) if v.length > 1e-9 else Quaternion()


def camera(scene, cams, focal, first, last, focus=None, fstop=None):
    """cams: {frame: [x, y, z, rx, ry, rz]} (rotation vector). focal: px of a 1280 picture, number or {frame: px}.
    focus: {frame: distance}; fstop as on a real lens in mm units."""
    data = bpy.data.cameras.new('camera')
    ob = bpy.data.objects.new('camera', data)
    scene.collection.objects.link(ob)
    scene.camera = ob
    data.sensor_width, data.clip_start, data.clip_end = 36, 1, 20000
    at = curve(cams)
    ob.rotation_mode = 'QUATERNION'
    key_each(ob, 'location', lambda f: at(f)[:3], first, last)
    key_each(ob, 'rotation_quaternion', lambda f: quat(at(f)[3:6]), first, last)
    if isinstance(focal, dict):
        zoom = curve(focal)
        key_each(data, 'lens', lambda f: zoom(f) * 36 / 1280, first, last)
    else:
        data.lens = focal * 36 / 1280
    if focus:
        data.dof.use_dof, data.dof.aperture_fstop = True, fstop
        dist = curve(focus)
        key_each(data.dof, 'focus_distance', dist, first, last)
    return ob


class Nodes:
    """Small wrapper to write shader maths compactly."""

    def __init__(self, tree):
        self.t = tree

    def new(self, kind, **props):
        n = self.t.nodes.new('ShaderNode' + kind)
        for k, v in props.items():
            setattr(n, k, v)
        return n

    def put(self, socket, v):
        if isinstance(v, bpy.types.NodeSocket):
            self.t.links.new(v, socket)
        elif v is not None:
            socket.default_value = v

    def math(self, op, a, b=None, c=None, clamp=False):
        n = self.new('Math', operation=op, use_clamp=clamp)
        for s, v in zip(n.inputs, (a, b, c)):
            self.put(s, v)
        return n.outputs[0]

    def step(self, v, a, b):
        n = self.new('MapRange', interpolation_type='SMOOTHSTEP')
        for s, x in zip(n.inputs, (v, a, b, 0, 1)):
            self.put(s, x)
        return n.outputs[0]

    def ramp(self, v, stops, mode='EASE'):
        """stops: (position, 'hex' or grey number)"""
        n = self.new('ValToRGB')
        r = n.color_ramp
        r.interpolation = mode
        while len(r.elements) < len(stops):
            r.elements.new(.5)
        for e, (p, c) in zip(r.elements, stops):
            e.position = p
        for e, (p, c) in zip(r.elements, stops):
            e.color = M.lin(c) if isinstance(c, str) else (c, c, c, 1)
        self.put(n.inputs[0], v)
        return n.outputs[0]

    def mix(self, fac, a, b, blend='MIX'):
        n = self.new('Mix', data_type='RGBA', blend_type=blend)
        self.put(n.inputs[0], fac)
        self.put(n.inputs[6], a)
        self.put(n.inputs[7], b)
        return n.outputs[2]

    def split(self, v):
        n = self.new('SeparateXYZ')
        self.put(n.inputs[0], v)
        return n.outputs

    def emission(self, color, strength=1):
        n = self.new('Emission')
        self.put(n.inputs[0], color)
        self.put(n.inputs[1], strength)
        return n.outputs[0]

    def mix_shader(self, fac, a, b):
        n = self.new('MixShader')
        self.put(n.inputs[0], fac)
        self.t.links.new(a, n.inputs[1])
        self.t.links.new(b, n.inputs[2])
        return n.outputs[0]


def material(name):
    """Empty node material: returns (material, Nodes, output socket)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.node_tree.nodes.clear()
    n = Nodes(m.node_tree)
    return m, n, n.new('OutputMaterial').inputs[0]


def world(scene):
    """Returns (Nodes, direction outputs x y z, is-camera-ray socket, background colour socket)."""
    w = bpy.data.worlds.new('world')
    scene.world = w
    w.use_nodes = True
    w.node_tree.nodes.clear()
    n = Nodes(w.node_tree)
    bg, out = n.new('Background'), n.new('OutputWorld')
    n.t.links.new(bg.outputs[0], out.inputs[0])
    d = n.split(n.new('TexCoord').outputs['Generated'])
    scene.world.cycles.sampling_method = 'AUTOMATIC'
    return n, d, n.new('LightPath').outputs['Is Camera Ray'], bg.inputs[0]


def glow_plane(scene, name, at, target, w, h, color, strength, soft=.3, camera_sees=False):
    """Soft-edged light panel that metal reflects."""
    m, n, out = material(name)
    uv = n.split(n.new('TexCoord').outputs['Generated'])
    edge = lambda s: n.math('MULTIPLY', n.step(s, 0, soft), n.step(s, 1, 1 - soft))
    n.put(out, n.emission(M.lin(color), n.math('MULTIPLY', n.math('MULTIPLY', edge(uv[0]), edge(uv[1])), strength)))
    me = bpy.data.meshes.new(name)
    me.from_pydata([(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [], [(0, 1, 2, 3)])
    me.materials.append(m)
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    at, target = Vector(at), Vector(target)
    ob.matrix_world = Matrix.Translation(at) @ (at - target).to_track_quat('Z', 'Y').to_matrix().to_4x4()
    ob.visible_camera, ob.visible_shadow = camera_sees, False
    return ob


def module_stage(scene, arm=True, front=True):
    """Glasses round the right-hand module, placed so that world space is that module's own space."""
    from parts import glasses as G, metal
    root = bpy.data.objects.new('stage', None)
    scene.collection.objects.link(root)
    seat = Matrix.Translation((*G.MODULE[:2], 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Z')
    root.matrix_world = seat.inverted()
    out = {'root': root, 'module': metal.build_module(scene)}
    if front:
        out['front'] = G.build_front(scene, root)
    if arm:
        out['arm'] = G.build_arm(scene, 1)
        out['arm']['root'].location = (metal.HALF, 0, 0)
    return out


def anodised_glow(name, stops, shift, first, last, slope=0, gain=1):
    """Purple metal whose light band is painted by position along the module (mm, seen from inside: + is left).
    stops: (mm, 'hex'); shift: {frame: mm} moves the band."""
    m, n, out = material(name)
    x, _, z = n.split(n.new('NewGeometry').outputs['Position'])
    move = n.new('Value').outputs[0]
    key_each(move, 'default_value', curve(shift), first, last)
    lo, hi = stops[0][0], stops[-1][0]
    u = n.math('ADD', n.math('MULTIPLY_ADD', z, slope, n.math('MULTIPLY', x, -1)), move)
    c = n.ramp(n.math('DIVIDE', n.math('SUBTRACT', u, lo), hi - lo), [((p - lo) / (hi - lo), h) for p, h in stops], 'EASE')
    shiny = n.new('BsdfGlossy')
    n.put(shiny.inputs['Color'], M.lin('5a3a62'))
    n.put(shiny.inputs['Roughness'], .3)
    up = n.math('ABSOLUTE', n.split(n.new('NewGeometry').outputs['Normal'])[1])
    n.put(out, n.mix_shader(n.math('MULTIPLY', n.step(up, .55, .9), .88 * gain), shiny.outputs[0], n.emission(c)))
    return m


def paint_disc(disc, mat, rim_mat=None):
    disc['face'].data.materials[0] = mat
    disc['rim'].data.materials[0] = rim_mat or mat


def veil(scene, cam, distance, focal, shader):
    """A card right in front of the camera for things far out of focus. shader(n, px, py) -> (colour, alpha) in 1280x720 pixels, y down."""
    m, n, out = material('veil')
    x, y, _ = n.split(n.new('TexCoord').outputs['Object'])
    k = focal / distance
    colour, alpha = shader(n, n.math('MULTIPLY_ADD', x, k, 640), n.math('MULTIPLY_ADD', y, -k, 360))
    clear = n.new('BsdfTransparent')
    n.put(out, n.mix_shader(alpha, clear.outputs[0], n.emission(colour)))
    w, h = 760 / k, 440 / k
    me = bpy.data.meshes.new('veil')
    me.from_pydata([(-w, -h, 0), (w, -h, 0), (w, h, 0), (-w, h, 0)], [], [(0, 1, 2, 3)])
    me.materials.append(m)
    ob = bpy.data.objects.new('veil', me)
    scene.collection.objects.link(ob)
    ob.parent, ob.location = cam, (0, 0, -distance)
    for ray in ('visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_shadow'):
        setattr(ob, ray, False)
    return ob


def aperture(cam, diameter):
    """Lens opening in mm. The scene counts 1 unit as 1 mm but Cycles works out f-stops in metres, so lens and sensor are scaled up together."""
    d = cam.data
    grow = 1000
    d.sensor_width *= grow
    if d.animation_data and any(c.data_path == 'lens' for c in fcurves(d)):
        raise ValueError('aperture() needs a fixed focal length')
    d.lens *= grow
    d.dof.use_dof, d.dof.aperture_fstop = True, d.lens / 1000 / diameter


def fcurves(owner):
    action = owner.animation_data.action
    return [c for layer in action.layers for strip in layer.strips for bag in strip.channelbags for c in bag.fcurves]


def blacken_top(module, colour='0c0c0e'):
    """Black upper side of the box, as the reference has it."""
    black = M.principled('box_top', Base_Color=M.lin(colour), Metallic=0, Roughness=.5, Specular_IOR_Level=.15)[0]
    me = module['box'].data
    me.materials.append(black)
    for p in me.polygons:
        if p.normal.z > .9 and p.center.z > 10.9:
            p.material_index = 1


def metal_light(scene, parts, at, target, size, level, colour='ffffff', name='metal_light'):
    """Area light that only the given objects see (light linking), so steel can be bright while plastic beside it stays black."""
    light = bpy.data.lights.new(name, 'AREA')
    light.shape, light.size, light.size_y = 'RECTANGLE', *size
    light.energy, light.color = level * math.pi * size[0] * size[1], M.lin(colour)[:3]
    light.normalize = True
    ob = bpy.data.objects.new(name, light)
    scene.collection.objects.link(ob)
    at, target = Vector(at), Vector(target)
    ob.matrix_world = Matrix.Translation(at) @ (at - target).to_track_quat('Z', 'Y').to_matrix().to_4x4()
    group = bpy.data.collections.new(name)
    for part in parts:
        group.objects.link(part)
    ob.light_linking.receiver_collection = group
    ob.visible_camera = False
    return ob


def meshes_under(root):
    return [o for o in root.children_recursive if o.type in ('MESH', 'CURVE')]


def view_pose(pivot, focal, view):
    """Camera place and turn for one view (see view_camera)."""
    az, el, roll = (math.radians(a) for a in view[:3])
    back = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
    right = Vector((math.cos(az), math.sin(az), 0))
    up = back.cross(right)
    r, u = right * math.cos(roll) - up * math.sin(roll), up * math.cos(roll) + right * math.sin(roll)
    x, y, s = view[3:]
    at = Vector(pivot) - r * ((x - 640) / s) + u * ((y - 360) / s) + back * (focal / s)
    return at, Matrix((r, u, back)).transposed().to_quaternion()


def place_by_view(ob, cam, focal, views, first, last):
    """Moves an object so that a still camera sees it as `views` say (same numbers as view_camera, pivot = the object's origin)."""
    still = cam.matrix_world.copy()
    path, before = curve(views), None
    ob.rotation_mode = 'QUATERNION'
    for f in range(first - 1, last + 2):
        at, q = view_pose((0, 0, 0), focal, path(f))
        where, turn, _ = (still @ (Matrix.Translation(at) @ q.to_matrix().to_4x4()).inverted()).decompose()
        if before and turn.dot(before) < 0:
            turn.negate()
        before = turn
        ob.location, ob.rotation_quaternion = where, turn
        ob.keyframe_insert('location', frame=f)
        ob.keyframe_insert('rotation_quaternion', frame=f)


def colour_card(scene, cam, distance, focal, colour_at, margin=1.15, nx=120, ny=68):
    """Far, already blurred colour field behind everything. colour_at(x, y) in 1280x720 pixels gives linear rgb. Only seen directly and through plastic."""
    k, w, h = focal / distance, 1280 * margin, 720 * margin
    spots = [(640 + (i / nx - .5) * w, 360 + (j / ny - .5) * h) for j in range(ny + 1) for i in range(nx + 1)]
    me = bpy.data.meshes.new('colour_card')
    me.from_pydata([((x - 640) / k, (360 - y) / k, 0) for x, y in spots], [],
                   [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)])
    layer = me.color_attributes.new('field', 'FLOAT_COLOR', 'POINT')
    for d, (x, y) in zip(layer.data, spots):
        d.color = (*colour_at(x, y), 1)
    m, n, out = material('colour_card')
    n.put(out, n.emission(n.new('VertexColor', layer_name='field').outputs[0]))
    me.materials.append(m)
    ob = bpy.data.objects.new('colour_card', me)
    scene.collection.objects.link(ob)
    ob.parent, ob.location = cam, (0, 0, -distance)
    ob.visible_glossy = ob.visible_diffuse = ob.visible_shadow = False
    return ob


def profile(stops):
    """Colour along a line: {position: 'hex'} -> function giving linear rgb, held at the ends."""
    at = curve({p: M.lin(h)[:3] for p, h in stops.items()})
    lo, hi = min(stops), max(stops)
    return lambda p: [max(0, c) for c in at(max(lo, min(hi, p)))]


def view_camera(scene, pivot, focal, views, first, last, focus, opening):
    """views: {frame: (azimuth, elevation, roll, x, y, scale)}. The point `pivot` sits at pixel (x, y) of a 1280x720 picture and 1 mm there
    is `scale` pixels. Azimuth 0 looks at the -Y side, 180 at the +Y side. opening: lens opening in mm; focus: point, or {frame: point}."""
    data = bpy.data.cameras.new('camera')
    cam = bpy.data.objects.new('camera', data)
    scene.collection.objects.link(cam)
    scene.camera = cam
    data.sensor_width, data.lens, data.clip_start, data.clip_end = 36, focal * 36 / 1280, 1, 1e5
    aperture(cam, opening)
    cam.rotation_mode = 'QUATERNION'
    path = curve(views) if len(views) > 1 else lambda f: next(iter(views.values()))
    sharp = curve(focus) if isinstance(focus, dict) else lambda f: focus
    before = None
    for f in range(first - 1, last + 2):
        at, q = view_pose(pivot, focal, path(f))
        if before and q.dot(before) < 0:
            q.negate()
        before = q
        cam.location, cam.rotation_quaternion = at, q
        data.dof.focus_distance = (at - Vector(sharp(f))).dot(q @ Vector((0, 0, 1)))
        cam.keyframe_insert('location', frame=f)
        cam.keyframe_insert('rotation_quaternion', frame=f)
        data.dof.keyframe_insert('focus_distance', frame=f)
    return cam
