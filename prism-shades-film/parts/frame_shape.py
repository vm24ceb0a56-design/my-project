"""Shape of the front: outlines traced on the front view, a smooth solid field over (u along the frame, z up, n depth, 0 = front surface),
its mesh, bent along PATH, and the lenses. Used by glasses.py."""
import math
import bpy
import numpy as np
from scipy.interpolate import CubicSpline, PchipInterpolator
from scipy.ndimage import gaussian_filter, map_coordinates

END_Y = 35.7               # where the end piece stops
PX, MID, ZERO = 3.23, 640, 346.7   # scale and origin of the outlines below, traced on the front view in pixels
TOP = [(640, 314), (620, 313), (600, 308), (580, 303), (560, 298.5), (540, 294), (520, 290), (500, 286.5), (480, 284.5), (460, 283.5), (440, 284.5),
       (420, 287.5), (400, 293)]
BOTTOM = [(640, 358.5), (631, 360), (624, 365), (620, 371), (615, 381), (610, 394), (605, 405), (600, 416), (594, 425), (585, 434), (574, 442), (560, 449.5),
          (540, 454.5), (520, 453.5), (500, 449.5), (480, 442.5), (460, 434), (440, 424), (420, 412), (400, 399)]
OPENING = [(412, 330), (415, 322), (422, 317), (440, 313), (465, 311.5), (500, 313), (540, 319), (565, 326), (585, 335), (595, 343), (600, 355), (600.5, 370),
           (598, 390), (591, 408), (578, 424), (560, 434), (540, 438.5), (520, 438), (495, 433.5), (470, 424), (450, 411), (433, 394), (421, 373), (414, 350)]
PLAN = [(0, 0), (15, .9), (32, 3.2), (50, 7.2), (62, 10.4), (70, 13.2), (77.2, 17.6), (81.8, 23), (83.8, 29.5), (84, 36), (84, 42)]
STEP = .6
INSET, BAND_DEPTH = 1.0, 2.6   # clear skin over the colour, and how deep the colour goes


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------------------------------------------------------------- the bent path
def make_path():
    p = np.array(PLAN, float)
    p = np.vstack([p[:0:-1] * [-1, 1], p])
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    curve = CubicSpline(d - d[len(PLAN) - 1], p)
    fine = np.linspace(curve.x[0], curve.x[-1], 4000)
    xy = curve(fine)
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(xy, axis=0).T))]
    return CubicSpline(s - s[2000 - 1] / 2 - s[2000] / 2, xy)


PATH = make_path()
_S = np.linspace(0, PATH.x[-1], 2000)
END_U = float(np.interp(END_Y, PATH(_S)[:, 1], _S))


def u_of_x(x):
    return np.sign(x) * np.interp(np.abs(x), PATH(_S)[:, 0], _S)


def bend(u, n, z):
    p, t = PATH(u), PATH(u, 1)
    t = t / np.linalg.norm(t, axis=1)[:, None]
    return np.stack([p[:, 0] - t[:, 1] * n, p[:, 1] + t[:, 0] * n, z], 1)


def bend_radius(u):
    d, e = PATH(u, 1), PATH(u, 2)
    return np.minimum(1 / np.maximum(np.abs(d[..., 0] * e[..., 1] - d[..., 1] * e[..., 0]), 1e-3), 40)


# ---------------------------------------------------------------- flat outlines
def smooth_loop(points, count, closed=True):
    p = np.array(points, float)
    if closed:
        p = np.vstack([p, p[:1]])
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    out = CubicSpline(d, p, bc_type='periodic' if closed else 'natural')(np.linspace(0, d[-1], count, endpoint=not closed))
    return out


def flat(points):
    """Traced pixels (left half) to (u, z) on the right half."""
    p = np.asarray(points, float)
    return np.stack([u_of_x((MID - p[:, 0]) / PX), (ZERO - p[:, 1]) / PX], 1)


def outline():
    end = END_U + 6  # runs past the cut, which is made later and stays sharp
    def edge(px, z_end):
        p = flat(smooth_loop(px, 90, False))
        tail = [(85, z_end * 1.36), (91, z_end * 1.16), (END_U - 2, z_end * 1.02), (END_U, z_end), (end, z_end)]   # flares from the module
        x, y = np.vstack([p, tail]).T
        q = np.linspace(0, end, 160)
        return np.stack([q, PchipInterpolator(x, y)(q)], 1) if np.all(np.diff(x) > 0) else np.stack([x, y], 1)
    right = np.vstack([edge(TOP, 11), edge(BOTTOM, -11)[::-1]])
    return np.vstack([right, right[::-1] * [-1, 1]])


def opening():
    return flat(smooth_loop(OPENING, 140))


def distance(poly, u, z):
    """Signed distance to a closed polygon, positive inside."""
    pts = np.stack([u.ravel(), z.ravel()], 1)
    best, inside = np.full(len(pts), 1e9), np.zeros(len(pts), bool)
    for a, b in zip(poly, np.roll(poly, -1, 0)):
        e = b - a
        l2 = e @ e
        if l2 < 1e-12:
            continue
        w = pts - a
        t = np.clip(w @ e / l2, 0, 1)
        best = np.minimum(best, ((w - t[:, None] * e) ** 2).sum(1))
        cross = (a[1] > pts[:, 1]) != (b[1] > pts[:, 1])
        inside ^= cross & (pts[:, 0] < e[0] * (pts[:, 1] - a[1]) / (e[1] if e[1] else 1e-12) + a[0])
    return (np.sqrt(best) * np.where(inside, 1, -1)).reshape(u.shape)


def skew(u, z):
    """How far the lens rims sit behind PATH: fitted to the lens outlines in 601, 618 and 666 (they are twisted, not a plain bend)."""
    a = np.abs(u)
    p = PATH(np.minimum(a, END_U))
    x, w = p[..., 0], np.clip((z + 8) / 20, -1.2, 1.2)
    t = x / 40 - 1
    rim = 5.7 + 6.69 * t + 4.9 * t * t - 1.1 * w + 2.55 * t * w
    return (rim - p[..., 1]) * step(3, 13, a) * (1 - step(70, 84, x))


def frame_field(slim=False, step_=STEP):
    """Field over (u, z, n), negative inside, its axes, and the field of the coloured body. Few, long features: the plastic is water-worn, without bumps."""
    u = np.arange(0, END_U + 5, step_)
    z, n = np.arange(-38, 25, step_), np.arange(-9, 23, step_)
    uu, zz = np.meshgrid(u, z, indexing='ij')
    outer, lens = distance(outline(), uu, zz), -distance(opening(), uu, zz)
    blur = lambda f, s: gaussian_filter(f, s / step_, mode='nearest')
    front_part = 1 - step(58, 88, uu)             # 1 on the front, 0 on the end piece
    up, down = step(0, 14, zz) * front_part, step(-2, -18, zz) * front_part
    off_nose = step(6, 30, uu)
    lip = step(0, 9, lens)                        # rims swell forward from the lens edge outwards
    front = blur(-3.8 * lip * up * off_nose - 4.6 * lip * down * (.35 + .65 * off_nose), 2.4) + skew(uu, zz)
    neck = 5.6 if slim else 11
    keel = 4.8 * step(30, 56, uu) * front_part * step(3, -16, zz) * np.clip((zz + 33) / 19, 0, 1)   # deep slab at the corner, straight taper to the tip
    edge = step(13, 0, outer)
    thin = edge * (7.5 * up * off_nose + 8.0 * down * (1 - .55 * step(40, 64, uu)))
    thick = np.maximum(blur(11 + (neck - 11) * step(58, 86, uu) + 2 * up + 2 * down + keel - thin, 3), 3)
    nn = n[None, None]
    half, mid = thick[..., None] / 2, front[..., None] + thick[..., None] / 2
    depth = np.abs(nn - mid) - half
    round_out = np.minimum(1.8 + 3.2 * front_part, thick * .49)[..., None]
    a = blur(rounded_corner(-blur(outer, .8)[..., None], depth, round_out), 1.0)
    b = rounded_corner(-blur(lens, .4)[..., None], depth, 1.6)
    # the colour: an inner body that reaches the lens and lies only in the outer layer, so from inside and above the plastic looks clear
    colour = smooth_max(smooth_max(a + INSET, b + .2, 1), nn - front[..., None] - BAND_DEPTH, .4)
    return smooth_max(a, b, 1.2), (u, z, n), colour


def rounded_corner(a, b, r):
    qa, qb = a + r, b + r
    return np.hypot(np.maximum(qa, 0), np.maximum(qb, 0)) + np.minimum(np.maximum(qa, qb), 0) - r


def smooth_max(a, b, k):
    h = np.clip(.5 + .5 * (a - b) / k, 0, 1)
    return b + (a - b) * h + k * h * (1 - h)


def surface(f, axes):
    """Naive surface nets: one point per crossed cell, quads around each crossed edge, points then pulled on to the surface."""
    s = f < 0
    nx, ny, nz = f.shape
    corners = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    cell = lambda a, c: a[c[0]:nx - 1 + c[0], c[1]:ny - 1 + c[1], c[2]:nz - 1 + c[2]]
    count = sum(cell(s, c).astype(int) for c in corners)
    active = (count > 0) & (count < 8)
    ids = np.full(active.shape, -1)
    ids[active] = np.arange(active.sum())
    where = np.argwhere(active).astype(float)
    total, weight = np.zeros_like(where), np.zeros(len(where))
    for c in corners:
        for ax in range(3):
            if c[ax]:
                continue
            d = list(c)
            d[ax] = 1
            fa, fb = cell(f, c)[active], cell(f, d)[active]
            hit = (fa < 0) != (fb < 0)
            p = np.tile(np.array(c, float), (len(fa), 1))
            p[:, ax] = np.where(hit, fa / np.where(hit, fa - fb, 1), 0)
            total[hit] += p[hit]
            weight[hit] += 1
    pts = where + total / weight[:, None]
    grad = np.stack(np.gradient(f), 0)
    for _ in range(3):
        v = map_coordinates(f, pts.T, order=1, mode='nearest')
        g = np.stack([map_coordinates(c, pts.T, order=1, mode='nearest') for c in grad], 1)
        pts -= np.clip(v / np.maximum((g ** 2).sum(1), 1e-3), -.5, .5)[:, None] * g
    faces = []
    for ax in range(3):
        b, c = (ax + 1) % 3, (ax + 2) % 3
        lo, hi = [slice(None)] * 3, [slice(None)] * 3
        lo[ax], hi[ax] = slice(0, -1), slice(1, None)
        sa, sb = s[tuple(lo)], s[tuple(hi)]
        e = np.argwhere(sa != sb)
        e = e[(e[:, b] > 0) & (e[:, c] > 0) & (e[:, b] < f.shape[b] - 1) & (e[:, c] < f.shape[c] - 1)]
        q = []
        for db, dc in ((1, 1), (0, 1), (0, 0), (1, 0)):
            k = e.copy()
            k[:, b] -= db
            k[:, c] -= dc
            q.append(ids[tuple(k.T)])
        q = np.stack(q, 1)
        flip = ~sa[tuple(e.T)]
        q[flip] = q[flip][:, ::-1]
        faces.append(q)
    out = np.stack([ax[0] + p * (ax[1] - ax[0]) for ax, p in zip(axes, pts.T)], 1)
    return out, np.vstack(faces)


def link(scene, name, me, mat, parent=None):
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    ob.parent = parent
    if mat:
        me.materials.append(mat)
    return ob


def mesh(scene, name, verts, faces, mat, parent=None, sharp=40):
    me = bpy.data.meshes.new(name)
    me.from_pydata(np.asarray(verts).tolist(), [], [tuple(map(int, f)) for f in faces])
    me.calc_loop_triangles()
    p = np.asarray(verts)[np.array([t.vertices[:] for t in me.loop_triangles])]
    if np.einsum('ij,ij->', p[:, 0], np.cross(p[:, 1], p[:, 2])) < 0:  # glass needs its normals outwards
        me.flip_normals()
    me.shade_smooth()
    if sharp:
        me.set_sharp_from_angle(angle=math.radians(sharp))
    return link(scene, name, me, mat, parent)


def frame_mesh(scene, name, f, axes, mat, parent, short=0):
    """Meshes the right half of the field and mirrors it; the ends are cut flat for the metal module.
    short: mm by which they end earlier."""
    full = np.concatenate([f[:0:-1], f], 0)
    u = np.r_[-axes[0][:0:-1], axes[0]]
    cut = np.abs(u)[:, None, None] - (END_U - short)
    full = np.maximum(full, cut)
    v, q = surface(full, (u, axes[1], axes[2]))
    return mesh(scene, name, bend(v[:, 0], v[:, 2], v[:, 1]), q, mat, parent, 50)


def build_lens(scene, side, mat, parent):
    ring, rows = opening(), 28
    centre = ring.mean(0)
    verts, faces, m = [], [], len(ring)
    for face in (0, 1):
        for r in range(1, rows + 1):
            p = centre + (ring - centre) * (r / rows) * 1.004
            n = 1.2 + 1.9 * face + skew(p[:, 0], p[:, 1])
            verts.append(bend(side * p[:, 0], n, p[:, 1]))
        for r in range(rows - 1):
            a = (face * rows + r) * m
            faces += [(a + i, a + (i + 1) % m, a + m + (i + 1) % m, a + m + i) for i in range(m)]
        faces.append(tuple(range(face * rows * m, face * rows * m + m)))
    a, b = (rows - 1) * m, (2 * rows - 1) * m
    faces += [(a + i, a + (i + 1) % m, b + (i + 1) % m, b + i) for i in range(m)]
    return mesh(scene, f'lens_{side}', np.vstack(verts), faces, mat, parent)
