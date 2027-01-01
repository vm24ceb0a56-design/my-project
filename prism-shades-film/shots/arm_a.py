"""Temple with the colour-band arm, 520-538. arm_b is the same picture with the ribbed arm."""
from parts import glasses as G, materials as M
from parts.polish import SOFT_LINES, polish, refine, reshape, seal
from shots.front import STRIPS

KEYS = {520: (-90.6, .2, 23.25, 502, 299.5, 12.2), 533: (-92.17, .5, 23.15, 523.7, 289.5, 12.18),
        549: (-94.13, .8, 22.99, 594.1, 256.7, 12.11)}
OPEN = {520: 3, 533: 1.5, 549: -2.2}
BOXES = [(0, 1, .35, .93, .85, 1.4), (1, .1, -.3, .95, .6, .1), (.6, .3, 1, .97, .8, .3)]


def build(scene, arm=G.build_arm):
    parts = G.assemble(scene, 0, arm)
    for frame, deg in OPEN.items():
        G.set_open(parts, deg, frame)
    refine(scene, parts['front'])
    reshape(parts['front'], {-36: 0, -28: -2, -18: -5, -6: -6})
    polish(parts['front'], count=3.5, lines=SOFT_LINES, brow=.6)
    M.hide(parts['hinge_r'])   # the far temple would peep out behind the near one
    if arm is G.build_arm:
        seal(parts['arm_l'])
    M.deepen(.7)
    M.plate_card(parts['module_l'], {520: (150, 20), 549: (165, 26)})
    M.lens_card(parts['front']['lens_l'], (-62, 6), 58, {520: (104, 152)})
    M.studio(scene, (-93, 5), 'f3f3f5', 1.0, STRIPS, BOXES, M.CLOSE)
    M.shoot(scene, (-85, 28.2, 11), 4327, KEYS)
