"""Shared materials and the white studio. The colour band follows object z (mm), see BAND."""
import math
import bpy

# object z (mm), sRGB colour of white light after it has crossed the band once in and once out
# colour against height, measured across the band in frames 140 and 416
BAND = [(-9.6, 'ffffff'), (-8.7, 'a8d0dc'), (-7.7, '1f9fb4'), (-6.7, '1a72b4'), (-5.7, '1446aa'), (-4.7, '101c96'), (-3.7, '0a0a5c'), (-2.6, '06041e'), (-1.4, '000000'),
        (2.4, '000000'), (3.3, '0a0216'), (4.3, '3a0040'), (5.2, '960018'), (6.2, 'cf0008'), (7.1, 'e03c04'), (8.0, 'e89a08'), (8.9, 'ecd018'), (9.8, 'eee6a0'), (10.8, 'ffffff')]
BAND_ARM = [(-12.0, 'a8d0dc'), (-10.7, '2b95ad'), (-9.5, '106ba2'), (-8.5, '0b4a9d'), (-7.5, '0a2c90'), (-6.5, '05066c'), (-5.5, '040034'), (-4.2, '020008'), (-3.0, '000000'),
            (3.4, '000000'), (4.4, '1d0024'), (5.4, '8e0010'), (6.5, 'cc0003'), (7.5, 'e02407'), (8.5, 'e6860a'), (9.5, 'e8c80c'), (10.4, 'eee090'), (11.2, 'ffffff')]
PALE, PIGMENT = ('a8d0dc', 'eee6a0', 'eee090'), .6


def lin(hex_):
    v = [int(hex_[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v) + (1,)


def principled(name, **inputs):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    for k, v in inputs.items():
        b.inputs[k.replace('_', ' ')].default_value = v
    return m, b


def metal(name='steel', color='c8c8cc', rough=.22):
    return principled(name, Base_Color=lin(color), Metallic=1, Roughness=rough)[0]


def clear(name='clear', ior=1.2, mirror=.5, soft=.09, shade=.7, flow=.28):
    """Clear acetate: full refraction, but a weaker outside mirror so the black of the band stays black in a bright studio.
    soft: slightly frosted, which melts fine reflections into broad ones. shade: how grey it gets where the surface turns away.
    flow: long, faint waves along the frame, like water-worn glass."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, k = m.node_tree.nodes, m.node_tree.links
    n.clear()
    bend, shine, inside = n.new('ShaderNodeBsdfRefraction'), n.new('ShaderNodeBsdfAnisotropic'), n.new('ShaderNodeBsdfGlass')
    for node in (bend, shine, inside):
        node.inputs['Color'].default_value, node.inputs['Roughness'].default_value = (1, 1, 1, 1), soft
    inside.inputs['Roughness'].default_value = 0   # frost on the way in is enough, and a third faster
    turned, grey = n.new('ShaderNodeLayerWeight'), ramp(n, [(0, (1, 1, 1, 1)), (.45, (.99, .99, .995, 1)), (1, (shade, shade, shade * 1.02, 1))], 'grey')
    k.new(turned.outputs['Facing'], grey.inputs[0])
    where, stretch, wave, bump = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeMapping'), n.new('ShaderNodeTexNoise'), n.new('ShaderNodeBump')
    stretch.inputs['Scale'].default_value, stretch.inputs['Rotation'].default_value = (.035, .06, .16), (0, .35, 0)
    wave.inputs['Scale'].default_value, wave.inputs['Detail'].default_value, wave.inputs['Distortion'].default_value = 1.0, 0, .8
    bump.inputs['Distance'].default_value, bump.inputs['Strength'].default_value = 3, flow
    k.new(where.outputs['Object'], stretch.inputs[0])
    k.new(stretch.outputs[0], wave.inputs['Vector'])
    k.new(wave.outputs['Fac'], bump.inputs['Height'])
    for node in (bend, inside):
        k.new(grey.outputs[0], node.inputs['Color'])
        k.new(bump.outputs[0], node.inputs['Normal'])
    fresnel, weak, geo = n.new('ShaderNodeFresnel'), n.new('ShaderNodeMath'), n.new('ShaderNodeNewGeometry')
    for node in (bend, inside, fresnel):
        node.inputs['IOR'].default_value = ior
    weak.operation, weak.inputs[1].default_value = 'MULTIPLY', mirror
    outside, both, out = n.new('ShaderNodeMixShader'), n.new('ShaderNodeMixShader'), n.new('ShaderNodeOutputMaterial')
    k.new(fresnel.outputs[0], weak.inputs[0])
    for a, b in ((weak.outputs[0], outside.inputs[0]), (bend.outputs[0], outside.inputs[1]), (shine.outputs[0], outside.inputs[2]),
                 (geo.outputs['Backfacing'], both.inputs[0]), (outside.outputs[0], both.inputs[1]), (inside.outputs[0], both.inputs[2]),
                 (both.outputs[0], out.inputs[0])):
        k.new(a, b)
    see_through(m, None, 'Ray Depth', tired=6)  # light that keeps bouncing inside leaves, else it ends black
    return m


def ramp(nodes, stops, name='ramp'):
    """Colour ramp from (position 0-1, linear rgba) stops."""
    r = nodes.new('ShaderNodeValToRGB')
    r.name = name
    e = r.color_ramp.elements
    while len(e) < len(stops):
        e.new(.5)
    for el, (p, c) in zip(e, stops):
        el.position, el.color = p, c
    return r


def tinted(name, band, bridge=False):
    """Inner body that only colours the light passing through it (no refraction, no noise, cheap).
    bridge: over the nose the colours fold back to black at the top edge."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, k = m.node_tree.nodes, m.node_tree.links
    n.clear()
    pos, xyz, rng = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeMapRange')
    lo, hi = band[0][0], band[-1][0]
    rng.inputs['From Min'].default_value, rng.inputs['From Max'].default_value = lo, hi
    r = ramp(n, [((z - lo) / (hi - lo), tuple(c ** .5 for c in lin(h)[:3]) + (1,)) for z, h in band])
    glass, out = n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeOutputMaterial')
    # part of the colour glows by itself, like pigment in the plastic: it stays vivid in front of dark parts
    own = ramp(n, [((z - lo) / (hi - lo), lin(h)) for z, h in band], 'own')
    body = ramp(n, [((z - lo) / (hi - lo), (v, v, v, 1)) for z, h in band for v in [0 if h == 'ffffff' else .15 if h in PALE else PIGMENT]], 'body')
    glow, both = n.new('ShaderNodeEmission'), n.new('ShaderNodeMixShader')
    # plastic that mirrors inside itself shows the studio, not the band, so the clear rims stay clean
    path, clean, last = n.new('ShaderNodeLightPath'), n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeMixShader')
    last.inputs[0].default_value = 0   # the temple keeps its colour in every ray, else its thin tail turns grainy
    k.new(pos.outputs['Object'], xyz.inputs[0])
    height = xyz.outputs['Z']
    if bridge:
        def math(op, a, b=0.0):
            x = n.new('ShaderNodeMath')
            x.operation = op
            for i, v in enumerate((a, b)):
                if isinstance(v, (int, float)):
                    x.inputs[i].default_value = v
                else:
                    k.new(v, x.inputs[i])
            return x.outputs[0]
        wide = math('MAXIMUM', math('SUBTRACT', math('ABSOLUTE', xyz.outputs['X']), 9.0))
        fold = math('ADD', 6.0, math('MULTIPLY', wide, 1.3))   # colours turn back above this height
        height = math('SUBTRACT', fold, math('ABSOLUTE', math('SUBTRACT', height, fold)))
    k.new(height, rng.inputs['Value'])
    k.new(rng.outputs[0], r.inputs[0])
    mirror = n.new('ShaderNodeMath')   # Cycles calls sharp refraction glossy too, so take that out
    mirror.operation, mirror.use_clamp = 'SUBTRACT', True
    for node in (own, body):
        k.new(rng.outputs[0], node.inputs[0])
    for a, b in ((r.outputs[0], glass.inputs[0]), (own.outputs[0], glow.inputs[0]), (body.outputs[0], both.inputs[0]), (glass.outputs[0], both.inputs[1]),
                 (glow.outputs[0], both.inputs[2]), (path.outputs['Is Glossy Ray'], mirror.inputs[0]), (path.outputs['Is Transmission Ray'], mirror.inputs[1]),
                 *([(mirror.outputs[0], last.inputs[0])] if bridge else []), (both.outputs[0], last.inputs[1]),
                 (clean.outputs[0], last.inputs[2]), (last.outputs[0], out.inputs[0])):
        k.new(a, b)
    return m


def smoked(name='lens'):
    """Dark grey lens: an even blue-grey of its own plus soft reflections."""
    m, b = principled(name, Base_Color=(.012, .013, .018, 1), Roughness=.22, IOR=1.32)
    b.inputs['Emission Color'].default_value, b.inputs['Emission Strength'].default_value = (.019, .023, .034, 1), 1
    see_through(m, b, 'Is Transmission Ray', .85)  # hardly seen through the clear rims, which keeps them clean
    return m


def see_through(m, shader, ray, amount=1.0, tired=0):
    """The material vanishes for one kind of ray (an output name of the Light Path node);
    with `tired` only when that count is above it. shader None: whatever feeds the material now."""
    n, k = m.node_tree.nodes, m.node_tree.links
    path, gone, mix, part = n.new('ShaderNodeLightPath'), n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeMixShader'), n.new('ShaderNodeMath')
    part.name = 'share'
    part.operation, part.use_clamp, part.inputs[1].default_value = 'MULTIPLY', True, amount
    count = path.outputs[ray]
    if tired:
        above = n.new('ShaderNodeMath')
        above.operation, above.inputs[1].default_value = 'GREATER_THAN', tired
        k.new(count, above.inputs[0])
        count = above.outputs[0]
    k.new(count, part.inputs[0])
    k.new(part.outputs[0], mix.inputs[0])
    k.new(shader.outputs[0] if shader else n['Material Output'].inputs[0].links[0].from_socket, mix.inputs[1])
    k.new(gone.outputs[0], mix.inputs[2])
    k.new(mix.outputs[0], n['Material Output'].inputs[0])


def paint(name='print', color='f4f4f6'):
    """White print; it is not seen through the coloured body, so the outside of the temple stays clean."""
    m, b = principled(name, Base_Color=lin(color), Roughness=.6)
    see_through(m, b, 'Transparent Depth')
    b.inputs['Emission Color'].default_value, b.inputs['Emission Strength'].default_value = lin(color), .35
    return m


# brightness of the studio against the angle to the viewing axis: behind the object 1, at the sides, behind the camera
FALLOFF = [(-1, .3), (-.8, .16), (-.35, .1), (0, .1), (.3, .2), (.6, .45), (.82, .74), (.95, .88), (1, .93)]

# close-ups: dark metal towards the camera, lighter sides so the plastic stays bright
CLOSE = [(-1, .01), (-.92, .03), (-.75, .12), (-.4, .24), (0, .42), (.3, .58), (.6, .76), (.85, .88), (1, .93)]


def studio(scene, view=(0, 0), back='f3f3f5', level=1.0, strips=(), boxes=(), falloff=FALLOFF):
    """World: white behind the object, darker towards the camera, so clear plastic gets grey edges and black stays black.
    view = camera azimuth and elevation. strips (dark) and boxes (lights) are (right, up, towards camera, inner cosine, outer cosine, strength)
    as the camera sees them. The camera itself sees the plain colour `back`."""
    b = camera_basis(*view, 0)
    w = bpy.data.worlds.new('studio')
    scene.world = w
    w.use_nodes = True
    n, k = w.node_tree.nodes, w.node_tree.links
    n.clear()
    geo = n.new('ShaderNodeTexCoord')

    def spot(direction, lo, hi, a, z):
        """a at cosine lo, z at cosine hi, soft in between."""
        dot, r = n.new('ShaderNodeVectorMath'), n.new('ShaderNodeMapRange')
        dot.operation, r.interpolation_type = 'DOT_PRODUCT', 'SMOOTHSTEP'
        dot.inputs[1].default_value = direction
        k.new(geo.outputs['Generated'], dot.inputs[0])
        for name, v in (('From Min', lo), ('From Max', hi), ('To Min', a), ('To Max', z)):
            r.inputs[name].default_value = v
        k.new(dot.outputs['Value'], r.inputs['Value'])
        return r.outputs[0]

    def join(op, x, y):
        m = n.new('ShaderNodeMath')
        m.operation = op
        for i, v in enumerate((x, y)):
            if isinstance(v, (int, float)):
                m.inputs[i].default_value = v
            else:
                k.new(v, m.inputs[i])
        return m.outputs[0]

    def aim(right, up, near):
        v = right * b[0] - up * b[1] - near * b[2]
        return v / (v @ v) ** .5

    r = ramp(n, [((c + 1) / 2, (v, v, v, 1)) for c, v in falloff])
    k.new(spot(b[2], -1, 1, 0, 1), r.inputs[0])
    r.inputs[0].links[0].from_node.interpolation_type = 'LINEAR'
    value = r.outputs[0]
    for i, (x, y, z, inner, outer, dark) in enumerate(strips):
        shade = spot(aim(x, y, z), outer, inner, 1, 1 - dark)
        shade.node.name = f'strip_{i}'
        value = join('MULTIPLY', value, shade)
    for i, (x, y, z, inner, outer, power) in enumerate(boxes):
        light = spot(aim(x, y, z), outer, inner, 0, power)
        light.node.name = f'box_{i}'   # so a shot can animate it
        value = join('ADD', value, light)
    light, plain, mix = n.new('ShaderNodeBackground'), n.new('ShaderNodeBackground'), n.new('ShaderNodeMixShader')
    light.inputs[0].default_value, plain.inputs[0].default_value = (.955, .955, .985, 1), lin(back)
    k.new(join('MULTIPLY', value, level), light.inputs[1])
    path, out = n.new('ShaderNodeLightPath'), n.new('ShaderNodeOutputWorld')
    k.new(path.outputs['Is Camera Ray'], mix.inputs[0])
    k.new(light.outputs[0], mix.inputs[1])
    k.new(plain.outputs[0], mix.inputs[2])
    k.new(mix.outputs[0], out.inputs[0])
    return w


def haze(scene, blobs, drift=None):
    """Soft colour patches on the plain background only. blobs: (x, y, radius, hex, strength) in picture widths from the top left.
    drift: {frame: (dx, dy)} moves them all."""
    n, k = scene.world.node_tree.nodes, scene.world.node_tree.links
    plain = next(l.from_node for l in n['World Output'].inputs[0].links[0].from_node.inputs[2].links)
    where, colour = n.new('ShaderNodeTexCoord'), plain.inputs[0].default_value[:]
    for x, y, r, hex_, strength in blobs:
        off, size, fade, mix = n.new('ShaderNodeVectorMath'), n.new('ShaderNodeVectorMath'), n.new('ShaderNodeMapRange'), n.new('ShaderNodeMix')
        off.operation, size.operation, fade.interpolation_type, mix.data_type = 'MULTIPLY_ADD', 'LENGTH', 'SMOOTHERSTEP', 'RGBA'
        off.inputs[1].default_value, off.inputs[2].default_value = (1, 9 / 16, 0), (-x, y - 9 / 16, 0)
        for frame, (dx, dy) in (drift or {}).items():
            off.inputs[2].default_value = (-x - dx, y + dy - 9 / 16, 0)
            off.inputs[2].keyframe_insert('default_value', frame=frame)
        k.new(where.outputs['Window'], off.inputs[0])
        k.new(off.outputs[0], size.inputs[0])
        k.new(size.outputs['Value'], fade.inputs['Value'])
        for name, v in (('From Min', 0), ('From Max', r), ('To Min', strength), ('To Max', 0)):
            fade.inputs[name].default_value = v
        k.new(fade.outputs[0], mix.inputs[0])
        a, b = [i for i in mix.inputs if i.type == 'RGBA']
        b.default_value = lin(hex_)
        if isinstance(colour, tuple) or not hasattr(colour, 'node'):
            a.default_value = colour
        else:
            k.new(colour, a)
        colour = next(o for o in mix.outputs if o.type == 'RGBA')
    k.new(colour, plain.inputs[0])


def camera_basis(az, el, roll):
    """Rows right, down, forward for a camera at azimuth az (0 = front, + = viewer's right), elevation el, roll (degrees)."""
    import numpy as np
    a, e, r = np.radians([az, el, roll])
    fw = -np.array([np.sin(a) * np.cos(e), -np.cos(a) * np.cos(e), np.sin(e)])
    right = np.array([np.cos(a), np.sin(a), 0])
    down = np.cross(fw, right)
    return np.array([np.cos(r) * right + np.sin(r) * down, -np.sin(r) * right + np.cos(r) * down, fw])


def shoot(scene, pivot, focal, keys, name='camera', aperture=0, focus=None):
    """Camera from measured views. keys: {frame: (az, el, roll, x, y, scale)}: the point `pivot` sits at pixel (x, y) of a 1280x720
    picture and one mm there measures `scale` pixels. `focal` is in pixels. Smooth between keys, baked on every frame.
    aperture (mm across) blurs what is not at the depth of the point `focus`."""
    import numpy as np
    from scipy.interpolate import PchipInterpolator
    from mathutils import Matrix, Vector
    scene.cycles.adaptive_threshold, scene.cycles.adaptive_min_samples = .1, 6   # the denoiser does the rest; no visible difference
    cam = bpy.data.objects.new(name, bpy.data.cameras.new(name))
    scene.collection.objects.link(cam)
    scene.camera = cam
    cam.data.lens, cam.data.sensor_width, cam.data.clip_end = focal / 1280 * 36, 36, 1e5
    cam.rotation_mode = 'QUATERNION'
    fr = sorted(keys)
    table = np.array([keys[f] for f in fr], float)
    curve = PchipInterpolator(fr, table) if len(fr) > 1 else lambda f: table[0]
    last = None
    for f in (range(fr[0] - 1, fr[-1] + 2) if len(fr) > 1 else fr):
        az, el, roll, x, y, s = curve(np.clip(f, fr[0], fr[-1]))
        b = camera_basis(az, el, roll)
        loc = np.array(pivot) - b.T @ np.array([(x - 640) / s, (y - 360) / s, focal / s])
        q = Matrix((Vector(b[0]), Vector(-b[1]), Vector(-b[2]))).transposed().to_quaternion()
        if last and q.dot(last) < 0:
            q.negate()
        last = q
        cam.location, cam.rotation_quaternion = loc, q
        cam.keyframe_insert('location', frame=f)
        cam.keyframe_insert('rotation_quaternion', frame=f)
        if aperture:
            depth = float((np.array(focus if focus is not None else pivot) - loc) @ b[2])
            cam.data.dof.use_dof, cam.data.dof.aperture_fstop, cam.data.dof.focus_distance = True, cam.data.lens * 1e-3 / aperture, depth
            cam.data.dof.keyframe_insert('focus_distance', frame=f)
    return cam


def crisp(soft=.02, ior=1.3, shade=.4):
    """Clearer plastic for the wide shots: small on screen, it shows dark contour lines instead of soft slabs."""
    nodes = bpy.data.materials['clear'].node_tree.nodes
    for node in nodes:
        if 'IOR' in node.inputs:
            node.inputs['IOR'].default_value = ior
        if node.type == 'BSDF_REFRACTION':
            node.inputs['Roughness'].default_value = soft
    mid, end = nodes['grey'].color_ramp.elements[1:]
    mid.position, end.color = .3, (shade, shade, shade * 1.03, 1)


def deepen(share, name='band_front'):
    """Darkens the front's band: from outside its colours read about half as bright as from inside, where light comes through."""
    for r in ('ramp', 'own'):
        for el in bpy.data.materials[name].node_tree.nodes[r].color_ramp.elements:
            c = el.color[:3]
            pale = min(1, min(c) * 1.6)   # the clear ends stay clear
            el.color = (*(v * (share + (1 - share) * pale) for v in c), 1)


def tone(root, keys):
    """Own steel and dial for one module, darkened by {frame: share}: the film's plate goes from nearly black to bright as it turns."""
    own = {}
    for old in (bpy.data.materials['steel'], bpy.data.materials['dial_mirror']):
        own[old] = old.copy()
        socket = own[old].node_tree.nodes['Principled BSDF'].inputs['Base Color']
        colour = tuple(socket.default_value)
        for frame, share in keys.items():
            socket.default_value = (*(c * share for c in colour[:3]), 1)
            socket.keyframe_insert('default_value', frame=frame)
    for ob in root.children_recursive:
        for slot in ob.material_slots:
            if slot.material in own:
                mat = own[slot.material]
                slot.link = 'OBJECT'   # the mesh is shared with the other module
                slot.material = mat


def card(ob, slot_name, value):
    """Own copy of a material for ob that glows by `value(nodes, links)`, a socket with a grey level: a soft light card seen in the surface."""
    old = next(s.material for s in ob.material_slots if s.material and s.material.name.startswith(slot_name))
    new = old.copy()
    nodes, links = new.node_tree.nodes, new.node_tree.links
    shader = nodes['Principled BSDF']
    links.new(value(nodes, links), shader.inputs['Emission Color'])
    shader.inputs['Emission Strength'].default_value = 1
    for slot in ob.material_slots:
        if slot.material == old:
            slot.link = 'OBJECT'
            slot.material = new
    return shader


def fade(nodes, links, socket, lo, hi, keys, tint=(1, 1, 1)):
    """Grey level (0-255 as in the picture) running from a at lo to b at hi; keys {frame: (a, b)}."""
    r, colour = nodes.new('ShaderNodeMapRange'), nodes.new('ShaderNodeMix')
    r.interpolation_type, colour.data_type = 'SMOOTHSTEP', 'RGBA'
    r.inputs['From Min'].default_value, r.inputs['From Max'].default_value = lo, hi
    links.new(socket, r.inputs['Value'])
    links.new(r.outputs[0], colour.inputs[0])
    ends = [i for i in colour.inputs if i.type == 'RGBA']
    for frame, levels in keys.items():
        for end, v in zip(ends, levels):
            v = v / 255 / 12.92 if v < 10 else ((v / 255 + .055) / 1.055) ** 2.4
            end.default_value = (*(v * t for t in tint), 1)
            end.keyframe_insert('default_value', frame=frame)
    return next(o for o in colour.outputs if o.type == 'RGBA')


def plate_card(module, keys):
    """Light sweep over a module's plate, {frame: (level at the frame end, level at the temple end)}."""
    def value(nodes, links):
        where, xyz = nodes.new('ShaderNodeTexCoord'), nodes.new('ShaderNodeSeparateXYZ')
        links.new(where.outputs['Object'], xyz.inputs[0])
        return fade(nodes, links, xyz.outputs['X'], -11, 11, keys)
    card(module['plate'], 'steel', value).inputs['Base Color'].default_value = (.05, .05, .055, 1)


def streak(disc, turn, level=(.1, .95)):
    """Brushed disc: a bow-tie of light turns on it, {frame: degrees}; level = grey at the dark and at the bright spokes."""
    def value(nodes, links):
        where, spin, away, xyz, spoke, colour = [nodes.new('ShaderNode' + t) for t in ('TexCoord', 'Mapping', 'VectorMath', 'SeparateXYZ', 'MapRange', 'Mix')]
        for frame, deg in turn.items():
            spin.inputs['Rotation'].default_value = (0, math.radians(deg), 0)
            spin.inputs['Rotation'].keyframe_insert('default_value', frame=frame)
        spin.inputs['Scale'].default_value = (1, 0, 1)
        away.operation, spoke.interpolation_type, colour.data_type = 'NORMALIZE', 'SMOOTHSTEP', 'RGBA'
        links.new(where.outputs['Object'], spin.inputs[0])
        links.new(spin.outputs[0], away.inputs[0])
        links.new(away.outputs[0], xyz.inputs[0])
        size = nodes.new('ShaderNodeMath')
        size.operation = 'ABSOLUTE'
        links.new(xyz.outputs['X'], size.inputs[0])
        spoke.inputs['From Min'].default_value, spoke.inputs['From Max'].default_value = .45, 1
        links.new(size.outputs[0], spoke.inputs['Value'])
        links.new(spoke.outputs[0], colour.inputs[0])
        dark, bright = [i for i in colour.inputs if i.type == 'RGBA']
        dark.default_value, bright.default_value = (*(c * level[0] for c in (.75, .12, .3)), 1), (*(c * level[1] for c in (.72, .42, .66)), 1)
        return next(o for o in colour.outputs if o.type == 'RGBA')
    for part in ('face', 'rim'):
        card(disc[part], 'anodised', value).inputs['Base Color'].default_value = (.1, .03, .08, 1)


def lens_card(lens, centre, radius, keys):
    """A lens that mirrors a dark card: {frame: (level at the centre, level `radius` mm away)}; centre is (x, z) on the lens."""
    def value(nodes, links):
        where, off, size = nodes.new('ShaderNodeTexCoord'), nodes.new('ShaderNodeVectorMath'), nodes.new('ShaderNodeVectorMath')
        off.operation, size.operation = 'MULTIPLY_ADD', 'LENGTH'
        off.inputs[1].default_value, off.inputs[2].default_value = (1, 0, 1), (-centre[0], 0, -centre[1])
        links.new(where.outputs['Object'], off.inputs[0])
        links.new(off.outputs[0], size.inputs[0])
        return fade(nodes, links, size.outputs['Value'], 0, radius, keys, (.94, 1, 1.11))
    shader = card(lens, 'lens', value)
    shader.inputs['Base Color'].default_value, shader.inputs['Specular IOR Level'].default_value = (0, 0, 0, 1), 0


def half(ob, x):
    """Cuts away everything beyond x, for close-ups where the far side would show through."""
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    cut = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(x, 0, 0), plane_no=(1, 0, 0), clear_outer=True)
    bmesh.ops.holes_fill(bm, edges=[e for e in cut['geom_cut'] if isinstance(e, bmesh.types.BMEdge)], sides=0)
    bm.to_mesh(ob.data)
    bm.free()


def hide(ob):
    for o in (ob, *ob.children_recursive):
        o.hide_render = True


def shared(name, make):
    return bpy.data.materials.get(name) or make(name)
