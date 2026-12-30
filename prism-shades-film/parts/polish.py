"""Polished plastic for the close-ups (side, rim, lens, arm_a, arm_b, dock): long streaks that run along the rims to their tips.
Opt-in: only the shots that call it change, the shared model and its materials stay as they are."""
from functools import lru_cache
import bpy
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, maximum_filter
from parts import frame_shape as F, glasses as G, materials as M

ROOM = .8   # share of the bend's radius the plastic may fill
WIDTH = 14.0   # mm; where the plastic is wider than a rim the lines keep this spacing from the outer edge
# multiplies the light through the slab, from one line to the next: mostly clear, soft greys, a few thin dark ones
LINES = [(0, .2), (.28, .35), (.35, .85), (.42, 1), (.47, .62), (.51, 1), (.57, .66), (.63, 1), (.7, .75), (1, .92)]


@lru_cache(1)
def places(step=F.STEP):
    """Position of every point of the clear body and of the band along the frame, across it and up (u, n, z): meshes the field once more,
    as nearest points on PATH are not clear at the bend."""
    shell, axes, colour = F.frame_field(True, step)
    out = {}
    for name, field, short in (('shell', shell, 0), ('band', colour, .33)):
        full, u = np.concatenate([field[:0:-1], field], 0), np.r_[-axes[0][:0:-1], axes[0]]
        v = F.surface(np.maximum(full, np.abs(u)[:, None, None] - (F.END_U - short)), (u, axes[1], axes[2]))[0]
        out[name] = v[:, 0], v[:, 2], v[:, 1]
    return out


def inner_radius(a):
    """Radius of the bend at distance a from the middle, evened out along the frame; large where the frame is straight."""
    line = np.linspace(0, F.END_U, 800)
    d, e = F.PATH(line, 1), F.PATH(line, 2)
    turn = (d[:, 0] * e[:, 1] - d[:, 1] * e[:, 0]) / np.hypot(*d.T) ** 3
    return np.interp(a, line, 1 / np.maximum(gaussian_filter(maximum_filter(turn, 60), 25), .01))


def reshape(front, back, nose=0.0, far_brow=1.0, reach=0.0):
    """Moves the back of the lower rims by back = {z: mm} (+ = deeper slab) and the nose side of them forwards by `nose` mm.
    far_brow: share of the height that the brow on the viewer's right keeps above the lens. reach: mm the ends go on towards the metal boxes, the colour right to the end."""
    zs = sorted(back)
    for name in ('shell', 'band'):
        ob = front[name]
        u, n, z = places(front.get('step', F.STEP))[name]
        a = np.abs(u)
        rear = np.clip((n - F.skew(a, z) + 4) / 14, 0, 1.2) * F.step(24, 40, a) * F.step(72, 56, a)
        n = n + rear * np.interp(z, zs, [back[k] for k in zs]) - nose * F.step(30, 16, a) * F.step(-6, -16, z)
        n = -F.smooth_max(-n, -ROOM * inner_radius(a), 1.5)   # the plastic is thicker than the bend is wide: without this its inside folds over
        assert len(u) == len(ob.data.vertices), 'the mesher gave other points'
        z = z - (1 - far_brow) * F.step(14, 34, u) * np.maximum(z - 5, 0)
        if reach:
            u = u + np.sign(u) * (reach + (.33 if name == 'band' else 0)) * F.step(F.END_U - 5, F.END_U - .4, a)
        ob.data.vertices.foreach_set('co', F.bend(u, n, z).astype(np.float32).ravel())
        ob.data.update()


def flow(front, brow):
    """Values per point: across (0 at the outer edge, 1 at the lens; its level lines run along the rim), along (mm / 10)
    and amount (1 on the lower rims, `brow` above)."""
    u, n, z = places(front.get('step', F.STEP))['shell']
    a = np.abs(u)
    gu, gz = np.arange(0, F.END_U + 1, .5), np.arange(-38, 25, .5)
    uu, zz = np.meshgrid(gu, gz, indexing='ij')
    outer, lens = np.maximum(F.distance(F.outline(), uu, zz), 0), np.maximum(-F.distance(F.opening(), uu, zz), 0)
    wide = gaussian_filter(np.clip(outer + lens, 3, WIDTH), 6)
    grid = gaussian_filter(np.clip(outer / wide, 0, 1), 2.5)
    across = map_coordinates(grid, [a / .5, (z + 38) / .5], order=1, mode='nearest') + (n - F.skew(a, z)) / WIDTH   # goes on over the side wall
    for name, value in (('across', across), ('along', u / 10), ('amount', 1 + (brow - 1) * F.step(-2, 6, z))):
        front['shell'].data.attributes.new(name, 'FLOAT', 'POINT').data.foreach_set('value', value.astype(np.float32))


SOFT_LINES = [(0, .5), (.28, .6), (.35, .92), (.42, 1), (.47, .72), (.51, 1), (.57, .78), (.63, 1), (.7, .84), (1, .95)]   # for the pictures from further away


def polish(front, soft=.015, ior=1.18, ridge=2.4, count=3.5, lines=LINES, seed=0.0, brow=.3, brow_ior=1.05, single=False):
    """Own material for the front's clear body. soft: roughness, ridge: height of the ridges in mm, count: ridges across a rim,
    brow: share of all this above the lens, brow_ior: light goes nearly straight through there, which leaves the long lines and no curls,
    single: light crosses one rim only, so the far side of the frame does not show inside the near one."""
    for name in ('lens_r', 'lens_l'):
        front[name].visible_transmission = False   # bent through the slab the lens is a flat grey patch
    shell = front['shell']
    flow(front, brow)
    mat = shell.active_material.copy()
    mat.name = 'polished'
    n, k = mat.node_tree.nodes, mat.node_tree.links
    across, along, amount, place, wave = *[n.new('ShaderNodeAttribute') for _ in range(3)], n.new('ShaderNodeCombineXYZ'), n.new('ShaderNodeTexNoise')
    across.attribute_name, along.attribute_name, amount.attribute_name = 'across', 'along', 'amount'
    scale = n.new('ShaderNodeVectorMath')
    scale.operation, scale.inputs[1].default_value, scale.inputs[2].default_value = 'MULTIPLY_ADD', (count, .16, 0), (seed, seed, 0)
    wave.noise_dimensions = '2D'
    wave.inputs['Scale'].default_value, wave.inputs['Detail'].default_value = 1, .6
    k.new(across.outputs['Fac'], place.inputs[0])
    k.new(along.outputs['Fac'], place.inputs[1])
    k.new(place.outputs[0], scale.inputs[0])
    k.new(scale.outputs[0], wave.inputs['Vector'])
    bump = next(x for x in n if x.type == 'BUMP')
    bump.inputs['Distance'].default_value = ridge
    k.new(amount.outputs['Fac'], bump.inputs['Strength'])
    k.new(wave.outputs['Fac'], bump.inputs['Height'])
    shade, both = M.ramp(n, [(p, (v, v, v * 1.01, 1)) for p, v in lines], 'lines'), n.new('ShaderNodeMix')
    both.data_type, both.blend_type = 'RGBA', 'MULTIPLY'
    k.new(amount.outputs['Fac'], both.inputs[0])
    k.new(wave.outputs['Fac'], shade.inputs[0])
    a, b = [i for i in both.inputs if i.type == 'RGBA']
    k.new(n['grey'].outputs[0], a)
    k.new(shade.outputs[0], b)
    bend = next(x for x in n if x.type == 'BSDF_REFRACTION')
    bend.inputs['Roughness'].default_value = soft
    k.new(next(o for o in both.outputs if o.type == 'RGBA'), bend.inputs['Color'])   # on the way in only, so lines are drawn once
    k.remove(next(x for x in n if x.type == 'BSDF_GLASS').inputs['Normal'].links[0])   # ridges on the way in only: two sets of lines would cross
    dense = n.new('ShaderNodeMapRange')
    for name, v in (('From Min', brow), ('From Max', 1), ('To Min', brow_ior), ('To Max', ior)):
        dense.inputs[name].default_value = v
    k.new(amount.outputs['Fac'], dense.inputs['Value'])
    for node in list(n):
        if 'IOR' in node.inputs:
            k.new(dense.outputs[0], node.inputs['IOR'])
    shell.data.materials[0] = mat
    if single:
        M.see_through(mat, None, 'Transmission Depth', tired=1.5)
    M.see_through(front['band'].active_material, None, 'Transmission Depth', tired=1.5)   # no colours bent through a second rim
    return mat


def direct_only(root, depth=1.5):
    """Things under root are seen straight or through their own plastic, not bent through another part (no ragged colours inside the rims)."""
    own = {}
    for ob in root.children_recursive:
        for slot in ob.material_slots:
            if slot.material and slot.material not in own:
                own[slot.material] = slot.material.copy()
                M.see_through(own[slot.material], None, 'Transmission Depth', tired=depth)
            if slot.material:
                mat = own[slot.material]
                slot.link = 'OBJECT'
                slot.material = mat


def refine(scene, front, step=.3):
    """The same front meshed on a finer grid (the shared one is .6 mm), for close-ups where its edges look ragged. Call it first."""
    shell, axes, colour = F.frame_field(True, step)
    for name, field, short in (('shell', shell, 0), ('band', colour, .33)):
        fine = F.frame_mesh(scene, 'fine', field, axes, front[name].active_material, None, short)
        front[name].data = fine.data
        bpy.data.objects.remove(fine)
    front['step'] = step


def seal(arm, module_end=.5):
    """Closes the seam between a colour-band temple and its metal box: the clear skin and the colour both run `module_end` mm into the box,
    and the colour keeps its full height up to there instead of starting late with pinched corners."""
    for name in ('shell', 'band'):
        ob = arm[name]
        ob.data = ob.data.copy()
        pts = np.array([v.co for v in ob.data.vertices])
        x = pts[:, 0].copy()
        if name == 'band':
            near = x < 4
            off, top, low, _ = G.arm_at(x[near], G.SLIM)
            grow = .86 + .14 * F.step(0, 3.5, x[near])
            pts[near, 1] = off + (pts[near, 1] - off) / grow
            pts[near, 2] = (top + low) / 2 + (pts[near, 2] - (top + low) / 2) / grow
        pts[x < (.75 if name == 'band' else .1), 0] = -module_end
        ob.data.vertices.foreach_set('co', pts.astype(np.float32).ravel())
        ob.data.update()
