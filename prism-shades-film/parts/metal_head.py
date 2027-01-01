"""The key tool's rounded head: the V-shaped strip runs up one side, turns round like a hairpin and comes back as the other strip.
The turn leaves a drop-shaped hole; the strip's two leaves flare out round it and form the front and the back cup."""
import math
import bpy
import numpy as np
from parts import metal_kit as K

LOOP = [((35.4, None), (38.6, None), (39.6, 2.15), (42.4, 2.15)), ((42.4, 2.15), (44.7, 2.15), (46.28, 1.3), (46.28, 0))]   # elbow line: (distance from the tip, distance from the middle)
HEAD_REACH = 3.3        # how far the leaves stand out at the very end
CUP_SOFT = .55          # how round the V becomes in the cup
CORNER = .17


def bezier(points, t):
    a, b, c, d = [np.array(p, float) for p in points]
    u = 1 - t
    return u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * d


def elbow_line(rest, steps=34):
    """[(distance from tip, distance from the middle, share of the turn 0..1)] for one half, from the tip to the middle of the turn."""
    straight = [(d, rest, 0) for d in np.linspace(0, 35.4, 40)[:-1]]
    halves = []
    for part, points in enumerate(LOOP):
        points = [(d, rest if off is None else off) for d, off in points]
        halves += [(*bezier(points, t), (part + t) / 2) for t in np.linspace(0, 1, steps)[(1 if part else 0):]]
    return straight + halves


def half_surface(section, elbow, normal, across, nu):
    """Middle surface of one strip as an array [along][k] of points in tool space."""
    line = elbow_line(float(elbow @ normal))
    ks = np.linspace(-1, 1, nu + 1)
    flat = np.array([section(k) for k in ks]) - elbow
    out, side = flat @ normal, flat @ across
    top, wide = (out[0] + out[-1]) / 2, (side[-1] - side[0]) / 2
    cup = np.sqrt(ks ** 2 + CUP_SOFT ** 2) - CUP_SOFT
    cup = cup / cup[-1]
    path = np.array([p[:2] for p in line])
    way = np.gradient(path, axis=0)
    way[-1] = (0, -1)
    way /= np.linalg.norm(way, axis=1)[:, None]
    rows = []
    for (d, off, share), (dd, doff) in zip(line, way):
        ease = share * share * (3 - 2 * share)
        reach = (1 - ease) * out + ease * HEAD_REACH * cup
        spread = (1 - ease) * side + ease * wide * ks
        shift = float(elbow @ across) * (1 - ease)
        plane = np.outer(off + reach * dd, normal) + np.outer(shift + spread, across)      # the leaves stand square to the elbow line
        rows.append(np.stack([plane[:, 0], -(d - reach * doff), plane[:, 1]], 1))
    return np.array(rows)


def surface_normals(grid):
    along, over = np.gradient(grid, axis=0), np.gradient(grid, axis=1)
    n = np.cross(along, over)
    return n / np.linalg.norm(n, axis=2)[:, :, None], over / np.linalg.norm(over, axis=2)[:, :, None]


def round_strip(scene, name, mat, parent, section, elbow, wall, nu=48):
    """One half of the hairpin as a thick strip with softly rounded edges. Turned by 180 degrees it is the other half."""
    elbow = np.array(elbow, float)
    a, b = (np.array(section(k)) - elbow for k in (-1, 1))
    normal = a / np.linalg.norm(a) + b / np.linalg.norm(b)
    normal /= np.linalg.norm(normal)
    across = np.array((normal[1], -normal[0]))
    grid = half_surface(section, elbow, normal, across, nu)
    # one more row beyond the middle of the turn, taken from the other half, keeps the light smooth over the joint
    beyond = grid[-2, ::-1] * (-1, 1, -1)
    n, over = surface_normals(np.vstack([grid, beyond[None]]))
    n, over = n[:-1], over[:-1]
    h, r = wall / 2, CORNER
    turns = np.linspace(0, math.pi / 2, 5)[1:]
    ring, lights = [], []
    for i in range(nu + 1):
        ring.append(grid[:, i] + n[:, i] * h), lights.append(n[:, i])
    for edge, way in ((nu, 1), (0, -1)):
        sides = (1, -1) if way == 1 else (-1, 1)
        for sign in sides:
            for t in (turns if sign == sides[0] else turns[::-1]):
                light = n[:, edge] * sign * math.cos(t) + over[:, edge] * way * math.sin(t)
                ring.append(grid[:, edge] + n[:, edge] * sign * (h - r) + light * r), lights.append(light)
        if way == 1:
            for i in range(nu, -1, -1):
                ring.append(grid[:, i] - n[:, i] * h), lights.append(-n[:, i])
    ring, lights = np.stack(ring, 1), np.stack(lights, 1)
    rows, size = ring.shape[:2]
    faces = [(j * size + i, j * size + (i + 1) % size, (j + 1) * size + (i + 1) % size, (j + 1) * size + i) for j in range(rows - 1) for i in range(size)]
    first = len(ring.reshape(-1, 3))
    verts = np.vstack([ring.reshape(-1, 3), ring[0]])
    half = nu + 1
    back = half + 8
    faces += [(first + i, first + i + 1, first + back + nu - i - 1, first + back + nu - i) for i in range(nu)]       # flat end at the tip
    lights = np.vstack([lights.reshape(-1, 3), [(0, 1, 0)] * size])
    corners = [verts[list(f[:3])] for f in faces]
    faces = [f if np.dot(np.cross(p[1] - p[0], p[2] - p[0]), lights[f[0]]) > 0 else f[::-1] for f, p in zip(faces, corners)]
    data = bpy.data.meshes.new(name)
    data.from_pydata([tuple(v) for v in verts], [], faces)
    data.shade_smooth()
    data.normals_split_custom_set_from_vertices([tuple(v) for v in lights])
    return K.link(scene, name, data, parent, mat)
