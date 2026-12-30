"""Outside of the temple, module and frame, 124-161: slow slide and turn."""
from parts import glasses as G, materials as M
from parts.polish import SOFT_LINES, polish, refine, reshape, seal
from shots.front import STRIPS

KEYS = {124: (-94, 1.17, 23.67, 471.7, 355.3, 11.07), 126: (-94.9, 1.17, 23.67, 496.1, 342.7, 11.07), 132: (-97.5, 1.2, 23.6, 569.2, 304.8, 11.07), 143: (-101.2, -.4, 23.6, 667, 250.2, 11.1), 159: (-105, -1.1, 23.3, 775.6, 197.9, 10.8), 161: (-105.5, -1.2, 23.25, 789, 191.5, 10.76)}
OPEN = {126: -1.8, 132: -4.7, 143: -8.1, 159: -9.4}
BOXES = [(0, 1, .35, .93, .85, 1.4), (1, .1, -.3, .95, .6, .35)]


def build(scene):
    parts = G.assemble(scene, 0)
    for frame, deg in OPEN.items():
        G.set_open(parts, deg, frame)
    refine(scene, parts['front'])
    reshape(parts['front'], {-36: 0, -28: -2, -18: -5, -6: -6}, reach=1.2)
    polish(parts['front'], count=5, lines=SOFT_LINES, brow=.5)
    M.hide(parts['hinge_r'])   # the far temple would peep out above and below the near one
    seal(parts['arm_l'])
    M.deepen(.7)
    M.plate_card(parts['module_l'], {124: (12, 10), 132: (52, 28), 140: (88, 42), 145: (97, 52), 150: (114, 62), 155: (138, 76), 161: (160, 90)})
    M.lens_card(parts['front']['lens_l'], (-62, 6), 58, {124: (98, 145)})
    M.studio(scene, (-100, 0), 'ececee', 1.0, STRIPS, BOXES, M.CLOSE)
    M.shoot(scene, (-85, 28.2, 11), 4300, KEYS)
