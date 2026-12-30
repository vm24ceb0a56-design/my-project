"""Painted metal looks for the close-ups: steel whose light comes from soft sweeps and blurred patches placed by hand, so flat faces do not turn plain grey."""
import math
import bpy
from parts import metal_kit as K, metal_shot as S
from parts.metal_arm import ARM_LENGTH, RIB_PITCH, RIB_WIDTH, SHAPE, arm_section


def facing(n, direction, low=.35, high=.85):
    """1 where the surface looks along `direction` (world), 0 on side walls."""
    x, y, z = n.split(n.new('NewGeometry').outputs['Normal'])
    dot = n.math('ADD', n.math('ADD', n.math('MULTIPLY', x, direction[0]), n.math('MULTIPLY', y, direction[1])), n.math('MULTIPLY', z, direction[2]))
    return n.step(dot, low, high)


def sweep(name, stops, axis, centre=0, width=10, walls='101012', front=(0, 1, 0), cloud=0, gloss=0, tone=1):
    """stops: (0..1, 'hex') along world direction `axis`, over `width` mm round `centre`. walls: colour of side faces, or stops for soft patches. cloud: how much soft patches bend the sweep."""
    m, n, out = S.material(name)
    place = n.new('NewGeometry').outputs['Position']
    x, y, z = n.split(place)
    along = n.math('ADD', n.math('ADD', n.math('MULTIPLY', x, axis[0]), n.math('MULTIPLY', y, axis[1])), n.math('MULTIPLY', z, axis[2]))
    t = n.math('MULTIPLY_ADD', n.math('SUBTRACT', along, centre), 1 / width, .5)
    if cloud:
        noise = n.new('TexNoise')
        n.put(noise.inputs['Vector'], place)
        n.put(noise.inputs['Scale'], .45)
        t = n.math('MULTIPLY_ADD', n.math('SUBTRACT', noise.outputs[0], .5), cloud, t)
    side = S.M.lin(walls) if isinstance(walls, str) else blotches(n, place, walls, .5)
    lit = n.emission(n.mix((facing(n, front) if any(front) else 1), side, n.ramp(t, stops)), tone)
    if gloss:
        shine = n.new('BsdfGlossy')
        n.put(shine.inputs['Color'], (gloss, gloss, gloss, 1))
        n.put(shine.inputs['Roughness'], .15)
        add = n.new('AddShader')
        n.t.links.new(lit, add.inputs[0])
        n.t.links.new(shine.outputs[0], add.inputs[1])
        lit = add.outputs[0]
    n.put(out, lit)
    return m


def blotches(n, place, stops, scale):
    noise = n.new('TexNoise')
    n.put(noise.inputs['Vector'], place)
    n.put(noise.inputs['Scale'], scale)
    n.put(noise.inputs['Detail'], 1)
    return n.ramp(noise.outputs[0], stops)


def patches(name, stops, scale=.3, seed=0, squash=1):
    """Out-of-order machined steel: large blurred light and dark patches."""
    m, n, out = S.material(name)
    x, y, z = n.split(n.new('NewGeometry').outputs['Position'])
    where = n.new('CombineXYZ')
    for socket, v in zip(where.inputs, (n.math('MULTIPLY_ADD', x, squash, seed), n.math('MULTIPLY', y, .6), z)):
        n.put(socket, v)
    noise = n.new('TexNoise')
    n.put(noise.inputs['Vector'], where.outputs[0])
    n.put(noise.inputs['Scale'], scale)
    n.put(noise.inputs['Detail'], 1.2)
    n.put(out, n.emission(n.ramp(noise.outputs[0], stops)))
    return m


def rounded(name, stops, axis):
    """Turned part: colour by where the surface looks along `axis` (-1..1), as on a polished rod."""
    m, n, out = S.material(name)
    parts = n.split(n.new('NewGeometry').outputs['Normal'])
    dot = n.math('ADD', n.math('ADD', n.math('MULTIPLY', parts[0], axis[0]), n.math('MULTIPLY', parts[1], axis[1])), n.math('MULTIPLY', parts[2], axis[2]))
    n.put(out, n.emission(n.ramp(n.math('MULTIPLY_ADD', dot, .5, .5), stops)))
    return m


def paint(obs, mat):
    for ob in obs if isinstance(obs, (list, tuple)) else [obs]:
        ob.data.materials[0] = mat


def dress_inside(module, tone=1):
    """The module's inside as the film lights it: bright frame, dark deep recesses with blurred glints, polished star screws."""
    named = lambda obs, name: [ob for ob in obs if ob.name.split('.')[0] == name]
    works = module['works']
    paint(module['disc']['floor'], sweep('slot_floor', [(0, '8c8a86'), (.4, 'bab7b2'), (.7, '96938f'), (1, 'b4b1ac')], (.8, 0, .6), 0, 12, '3c3a3c', tone=tone))
    paint(module['box'], sweep('box_frame', [(0, 'b4b2b6'), (.3, 'd6d4d8'), (.55, 'c2c0c4'), (.8, 'e2e0e4'), (1, 'bcbabe')], (.6, 0, .8), 0, 26, [(.35, '0e0e10'), (.48, '4c4c4e'), (.58, 'b4b4b2'), (.68, '6a6a6c')], tone=tone))
    paint(named(works, 'works_floor'), patches('recess', [(.3, '08080a'), (.46, '121214'), (.53, '3c3c3e'), (.6, '9a9998'), (.7, 'c6c4c2')], .16, 3))
    paint(named(works, 'block'), patches('recess_block', [(.3, '0a0a0c'), (.45, '1e1e20'), (.55, '6a6a6a'), (.66, 'b8b6b4'), (.8, 'd6d4d2')], .42, 11, .5))
    paint(named(works, 'tube'), patches('recess_tube', [(.3, '0a0a0c'), (.5, '4a4a4c'), (.7, 'a8a6a4')], .3, 5))
    paint(named(works, 'works_rod'), rounded('recess_rod', [(0, '0a0a0c'), (.55, '2a2a2c'), (.8, 'f2f2f2'), (1, '8a8a8a')], (0, .5, .86)))
    paint(module['ring'], sweep('ring_satin', [(0, '8e8c8c'), (.35, 'b2b0ae'), (.6, '98969a'), (1, 'aaa8a6')], (-.7, 0, .7), 0, 17, '6e6c72', tone=tone))
    screws = module['screws'] + module['leaf']
    paint(named(screws, 'screw'), sweep('screw_head', [(0, '7a7476'), (.3, 'b0a8aa'), (.5, 'ece4e6'), (.7, '9a9496'), (1, 'c8c0c2')], (-.8, 0, .6), 0, 3.1, '2c2a2c', cloud=2.2))
    paint(named(screws, 'screw_base'), patches('screw_star', [(.35, 'a49ea0'), (.5, 'f6f0f0'), (.65, 'c8c0c2')], .9, 2))
    paint(named(module['leaf'], 'leaf'), sweep('leaf_satin', [(0, '9c9aa0'), (.4, 'c4c1c8'), (1, 'b0adb4')], (0, 0, 1), 0, 18, '4a494e', tone=tone))
    paint(named(module['leaf'], 'leaf_block') + named(module['hinge'], 'hinge_bed'), sweep('leaf_low', [(0, '55545a'), (1, '86848a')], (0, 0, 1), 0, 18, '2a2a2e'))
    paint(named(module['hinge'], 'knuckle_block'), sweep('knuckle_flat', [(0, '7a787c'), (1, 'a8a6aa')], (0, 0, 1), 0, 18, '3c3b40'))
    turned = [(0, '4a494c'), (.2, '8c8a8e'), (.36, '2c2b2e'), (.5, '9a989c'), (.62, 'f4f4f6'), (.72, 'a4a2a6'), (1, '3a393c')]
    paint(named(module['hinge'], 'knuckle') + named(module['hinge'], 'barrel'), rounded('turned', turned, (1, 0, 0)))


def lens_cap(cap, tone=1):
    """Clear dome in the middle of the disc: pale grey glass, soft window lights high up, a darker lower edge with a thin bright line."""
    m, n, out = S.material('cap_glass')
    x, _, z = n.split(n.new('NewGeometry').outputs['Position'])
    r = n.math('DIVIDE', n.math('SQRT', n.math('ADD', n.math('MULTIPLY', x, x), n.math('MULTIPLY', z, z))), 2.38)
    noise = n.new('TexNoise')
    n.put(noise.inputs['Vector'], n.new('NewGeometry').outputs['Position'])
    n.put(noise.inputs['Scale'], .3)
    n.put(noise.inputs['Detail'], 0)
    body = n.ramp(n.math('ADD', n.math('MULTIPLY', z, .09), noise.outputs[0]), [(.2, '8c8e88'), (.45, 'a0a29c'), (.65, 'bcbeb8'), (.9, 'a8aaa4')])
    low = n.math('MULTIPLY', n.step(r, .62, .95), n.step(n.math('MULTIPLY_ADD', x, .75, z), .4, -1.6))
    c = n.mix(n.math('MULTIPLY', low, .75), body, S.M.lin('2a2b2a'))
    line = n.math('MULTIPLY', n.math('MULTIPLY', n.step(r, .84, .87), n.step(r, .92, .89)), n.step(n.math('MULTIPLY_ADD', x, .75, z), -.6, -1.8))
    n.put(out, n.emission(n.mix(line, c, S.M.lin('eef0ea')), tone))
    paint(cap, m)


def full_start(arm, reach=3.5):
    """Close to the module the arm's colour band is modelled thinner; in the close-ups that leaves white notches, so it is brought back to full size here."""
    for v in arm['band'].data.vertices:
        t = min(1, max(0, v.co.x / reach))
        grow = 1 / (.86 + .14 * t * t * (3 - 2 * t))
        _, _, cy, cz = arm_section(v.co.x)
        v.co.y, v.co.z = cy + (v.co.y - cy) * grow, cz + (v.co.z - cz) * grow


def golden_wire(scene, arm, sleeve=True):
    """Brass-gold core wire in the arm with its thicker sleeve next to the module (replaces the thin copper line in the close-ups)."""
    for key in ('wire', 'stud'):
        arm[key].hide_render = True
    gold = rounded('gold_wire', [(0, '060504'), (.3, '0c0a07'), (.42, '3c2c12'), (.5, 'b89a5a'), (.55, 'fff6dc'), (.6, 'c8a864'), (.72, '6a5222'), (.86, '3a2c10'), (1, '1c1508')], (0, 0, 1))
    for name, r, a, b in (('gold_sleeve', .95 if sleeve else .3, .2, 15.5), ('gold_core', .55 if sleeve else .3, 15.4, 30)):
        steps, sides, verts, faces = 12, 24, [], []
        for i in range(steps + 1):
            x = a + (b - a) * i / steps
            _, t, cy, cz = arm_section(x)
            y = cy + t - r * .3
            verts += [(x, y + r * math.cos(math.tau * k / sides), cz + r * math.sin(math.tau * k / sides)) for k in range(sides)]
        for i in range(steps):
            faces += [(i * sides + k, i * sides + (k + 1) % sides, (i + 1) * sides + (k + 1) % sides, (i + 1) * sides + k) for k in range(sides)]
        faces += [tuple(range(sides)), tuple(steps * sides + k for k in range(sides))]
        K.mesh(scene, name, verts, faces, gold, arm['root'])


def small_print(arm, size, start=11.6):
    """Lettering beside the module, shrunk towards its first letter; bright paper-white that also shows through see-through things."""
    paper = S.M.principled('print_close', Base_Color=(.9, .9, .92, 1), Emission_Color=(.9, .9, .92, 1), Emission_Strength=.8)[0]
    ob = arm['print']
    paint(ob, paper)
    ob.scale, ob.location = (size, 1, size), (start * (1 - size), .75, 0)        # in front of the wire


def rib_place(n):
    """(position across one rib 0..share..1, distance along the arm, height as a share of the arm's half height)."""
    x, _, z = n.split(n.new('TexCoord').outputs['Object'])
    across = n.math('FRACT', n.math('DIVIDE', n.math('SUBTRACT', x, 1.4 - RIB_WIDTH / 2), RIB_PITCH))
    along = n.math('DIVIDE', x, ARM_LENGTH)
    stations = [i / 7 for i in range(8)]
    half = n.ramp(along, [(t, (SHAPE(t * ARM_LENGTH)[1] - SHAPE(t * ARM_LENGTH)[2]) / 24) for t in stations], 'LINEAR')
    middle = n.ramp(along, [(t, (SHAPE(t * ARM_LENGTH)[1] + SHAPE(t * ARM_LENGTH)[2]) / 24 + .2) for t in stations], 'LINEAR')
    height = n.math('DIVIDE', n.math('SUBTRACT', n.math('DIVIDE', z, 12), n.math('SUBTRACT', middle, .2)), half)
    return across, x, height


def rib_black(name, bright):
    """Glossy black ribs. bright(n, across, x, height) -> how much white light sits there, 0..1."""
    m, n, out = S.material(name)
    n.put(out, n.emission(n.mix(bright(n, *rib_place(n)), (.004, .004, .005, 1), (.95, .95, 1, 1))))
    return m
