"""Three-quarter view, 599-637: the camera sinks while the temples swing open."""
from parts import glasses as G, materials as M
from shots.front import STRIPS

KEYS = {599: (49.8, 21.3, 18.2, 461, 428, 3.71), 601: (48.9, 18.97, 16.68, 463.4, 421.2, 3.68), 618: (45.28, 9.92, 8.14, 472, 377.6, 3.51), 637: (45.27, 5.54, 4.26, 461.4, 361.7, 3.67)}
OPEN = {599: -25, 601: -20.8, 618: -4.5, 637: 3.0}
BOXES = [(0, 1, .35, .93, .85, 2.5), (1, -.1, -.35, .95, .6, .55), (-1, -.1, -.45, .95, .75, .45)]


def build(scene):
    parts = G.assemble(scene, 0)
    for frame, deg in OPEN.items():
        G.set_open(parts, deg, frame)
    M.crisp()
    M.studio(scene, (46, 10), 'f5f5f7', 1.0, STRIPS, BOXES)
    M.shoot(scene, (0, 4.9, -4), 9000, KEYS)
