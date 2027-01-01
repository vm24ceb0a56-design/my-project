"""The sunglasses (mm). x = viewer's right, z = up, looking to -y; bridge front at y = 0.
The shape of the front is in frame_shape.py.
build_front(scene)      clear frame, colour body, two lenses
build_arm(scene, side)  band arm, origin at the middle of its front end, runs to +X; side 1 = viewer's right, -1 = left (other print)
assemble(scene, open_deg)  everything on empties; set_open(parts, deg) swings both temples about their hinges (+ = outwards)."""
import math
from functools import partial
import bpy
import numpy as np
from scipy.interpolate import PchipInterpolator
from parts import materials as M
from parts.frame_shape import build_lens, frame_field, frame_mesh, link, mesh, step

MODULE = (78.5, 46.8, 0)   # centre of the right module
HINGE = (75.9, 33.9, 0)    # its hinge line
ARM_AT = [0, 18, 40, 65, 95, 125]
ARM_IN, ARM_TOP, ARM_BOTTOM = [0, -2.2, -1.5, 1.8, 11.6, 23.4], [10.9, 10, 6.6, 4.4, 3.8, 3.6], [-10.9, -9.6, -7.5, -5, -3.7, -3.2]
ARM_THICK = [5.3, 4.9, 4, 3, 2.4, 2.1]
SLIM = .55   # in the film the modules are about half as thick as the 11 mm box; assemble() flattens them, outer face at the same place


def build_front(scene, parent=None, slim=False):
    """slim: end pieces 5.6 mm thick, as measured in the film, for the flattened modules of assemble(); otherwise 11 mm."""
    root = link(scene, 'front', None, None, parent)
    f, axes, colour = frame_field(slim)
    out = {'root': root, 'shell': frame_mesh(scene, 'frame', f, axes, M.shared('clear', M.clear), root),
           'band': frame_mesh(scene, 'frame_band', colour, axes, M.shared('band_front', lambda n: M.tinted(n, M.BAND, True)), root, .33)}
    for side, name in ((1, 'lens_r'), (-1, 'lens_l')):
        out[name] = build_lens(scene, side, M.shared('lens', M.smoked), root)
        out[name].visible_glossy = False   # no dark patches inside the clear rims
    return out


def arm_at(x, flat=1):
    """Inward offset, top, bottom, half thickness at distance x from the front end; flat thins the front part."""
    off, top, low, half = [PchipInterpolator(ARM_AT, k)(x) for k in (ARM_IN, ARM_TOP, ARM_BOTTOM, ARM_THICK)]
    return off, top, low, half * (flat + (1 - flat) * step(0, 100, x))


def loft(scene, name, inset, mat, parent, flat=1, length=125, n=72):
    xs = np.r_[inset, np.linspace(.4, length - 5, 90), length - np.array([3.6, 2.4, 1.4, .7, .25, .02]) - inset]
    a = np.linspace(0, math.tau, n, endpoint=False)
    c, s = np.cos(a), np.sin(a)
    verts = []
    for x in xs:
        off, top, low, half = arm_at(x, flat)
        tail = math.sqrt(max(.02, 1 - (max(0, x - (length - 5 - inset)) / 5) ** 2))
        e = .32 + .26 * float(step(0, 26, x))      # squarer at the module, rounder further back
        grow = 1 if not inset else .86 + .14 * float(step(0, 3.5, x))   # the colour starts softly behind the module
        y = grow * np.sign(c) * np.abs(c) ** e * max(half - inset, .2) * (.6 + .4 * tail)
        z = (top + low) / 2 + grow * np.sign(s) * np.abs(s) ** e * ((top - low) / 2 - inset) * tail
        verts.append(np.stack([np.full(n, x), off + y, z], 1))
    faces = [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(xs) - 1) for k in range(n)]
    faces += [tuple(range(n))[::-1], tuple((len(xs) - 1) * n + k for k in range(n))]
    return mesh(scene, name, np.vstack(verts), [f[::-1] for f in faces], mat, parent)


def build_arm(scene, side=1, parent=None, flat=1):
    root = link(scene, f'arm_{side}', None, None, parent)
    out = {'root': root, 'shell': loft(scene, 'arm_shell', 0, M.shared('clear', M.clear), root, flat),
           'band': loft(scene, 'arm_band', .7, M.shared('band_arm', lambda n: M.tinted(n, M.BAND_ARM)), root, flat)}
    out.update(build_marks(scene, side, root, flat))
    return out


# our own stroke letters (cell .6 x 1), print on the inner face
_O = [(.16, 0), (.44, 0), (.6, .16), (.6, .84), (.44, 1), (.16, 1), (0, .84), (0, .16), (.16, 0)]
GLYPHS = {'T': [[(0, 1), (.6, 1)], [(.3, 1), (.3, 0)]], 'D': [[(0, 0), (0, 1), (.4, 1), (.6, .8), (.6, .2), (.4, 0), (0, 0)]],
          'M': [[(0, 0), (0, 1), (.62, 1), (.8, .84), (.8, 0)], [(.4, 1), (.4, 0)]], 'P': [[(0, 0), (0, 1), (.44, 1), (.6, .84), (.6, .56), (.44, .42), (0, .42)]],
          'S': [[(.58, 1), (.16, 1), (0, .86), (0, .64), (.14, .52), (.46, .48), (.6, .36), (.6, .14), (.44, 0), (.02, 0)]], '-': [[(.1, .5), (.45, .5)]],
          '1': [[(.0, .8), (.2, 1), (.2, 0)]], '2': [[(0, 1), (.44, 1), (.6, .84), (.6, .62), (0, .2), (0, 0), (.6, 0)]], '4': [[(.45, 0), (.45, 1), (0, .3), (.6, .3)]],
          '3': [[(0, 1), (.44, 1), (.6, .84), (.6, .62), (.44, .5), (.1, .5)], [(.44, .5), (.6, .38), (.6, .16), (.44, 0), (0, 0)]],
          '5': [[(.58, 1), (0, 1), (0, .56), (.44, .56), (.6, .4), (.6, .16), (.44, 0), (0, 0)]], '0': [_O], '#': [[(0, .1), (.7, .1), (.7, .9), (0, .9), (0, .1)]]}
RING = [(.5 + .5 * math.cos(a / 24 * math.tau), .5 + .5 * math.sin(a / 24 * math.tau)) for a in range(25)]
# side: (text, distance of its first letter from the module, baseline z, letter height)
PRINT = {1: [('NILO VARREN | ORVIA VALENCIA', 82, -1.3, 2.7), ('SPAIN', 11.6, .9, 2.3), ('CAT 3N', 10.4, -2.7, 2.3)],
         -1: [('PRISMA', 4, .5, 2.1), ('VECTRA-', 4, -2.4, 2.1), ('LIMITED EDITION 1-500', 26, -1.2, 2.2), ('53#21 141', 93, -1.0, 2.2)]}


def text_lines(text, size):
    from parts.metal_kit import GLYPHS as BASE
    lines, x = [], 0
    for ch in text:
        glyph = GLYPHS.get(ch) or BASE[ch]
        lines += [[((x + a) * size, b * size) for a, b in line] for line in glyph]
        x += max([a for line in glyph for a, _ in line], default=.12) + .22
    return lines


def on_arm(points, side, start, base, lift=.06, flat=1):
    out = []
    for t, h in points:
        x = start - side * t
        off, _, _, half = arm_at(x, flat)
        out.append((x, float(off + half) + lift, base + h))
    return out


def tube(scene, name, lines, r, mat, parent):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = '3D', r, 1, True
    for pts in lines:
        sp = cu.splines.new('POLY')
        sp.points.add(len(pts) - 1)
        for p, co in zip(sp.points, pts):
            p.co = (*map(float, co), 1)
    return link(scene, name, cu, mat, parent)


def build_marks(scene, side, parent, flat=1):
    place = partial(on_arm, flat=flat)
    lines = [place(l, side, start, base) for text, start, base, size in PRINT[side] for l in text_lines(text, size)]
    out = {'print': tube(scene, 'print', lines, .17, M.shared('print', M.paint), parent)}
    if side < 0:
        ring = lambda x, d: place([((a - .5) * d, (b - .5) * d) for a, b in RING], side, x, 0)
        out['ring_mark'] = tube(scene, 'ring_mark', [ring(118.5, 3.6), place([(1.2, -2), (1.7, -2.2)], side, 118.5, 0)], .42, M.shared('print', M.paint), parent)
    wire = lambda a, b: [place([(0, 0)], side, x, 0, -.35)[0] for x in np.linspace(a, b, 24)]
    out['wire'] = tube(scene, 'core_wire', [wire(.5, 22)], .45, M.shared('copper', lambda n: M.metal(n, 'c98a52', .25)), parent)
    head = place([(0, 0)], side, 21 if side > 0 else 22.5, 0, -.1)[0]
    out['stud'] = tube(scene, 'stud', [[(head[0] + 1.0 * math.cos(a), head[1], 1.0 * math.sin(a)) for a in np.linspace(0, math.tau, 24)]], .28,
                       M.shared('steel_mark', lambda n: M.metal(n, 'e8e8ea', .25)), parent)
    return out


def assemble(scene, open_deg=0, arm=build_arm):
    from parts import metal
    root = link(scene, 'glasses', None, None)
    parts = {'root': root, 'front': build_front(scene, root, True)}
    centre = MODULE[0] + 5.5 * (1 - SLIM)
    for side, key in ((1, 'r'), (-1, 'l')):
        hinge = link(scene, 'hinge_' + key, None, None, root)
        hinge.location = (side * HINGE[0], HINGE[1], 0)
        seat = link(scene, 'seat_' + key, None, None, hinge)
        seat.location = (side * (centre - HINGE[0]), MODULE[1] - HINGE[1], 0)
        seat.rotation_euler, seat.scale = (0, 0, math.pi / 2), (1, side, 1)
        module = metal.build_module(scene, seat)
        module['root'].scale.y = SLIM
        module['dial']['face'].active_material = M.shared('dial_mirror', lambda n: M.metal(n, 'c4c4c8', .07))
        module['dial_root'].rotation_euler.y = math.radians(-54)  # bars along and across the temple
        temple = arm(scene, side, seat, SLIM) if arm is build_arm else arm(scene, seat)
        temple['root'].scale.y = 1 if arm is build_arm else SLIM
        temple['root'].location = (11, 0, 0)
        parts.update({'hinge_' + key: hinge, 'seat_' + key: seat, 'module_' + key: module, 'arm_' + key: temple})
    set_open(parts, open_deg)
    return parts


def set_open(parts, deg, frame=None):
    for side, key in ((1, 'r'), (-1, 'l')):
        parts['hinge_' + key].rotation_euler.z = -side * math.radians(deg)
        if frame is not None:
            parts['hinge_' + key].keyframe_insert('rotation_euler', frame=frame)
