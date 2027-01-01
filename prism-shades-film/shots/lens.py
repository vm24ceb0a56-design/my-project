"""Close on the pointed lower corner of the lens, 550-578."""
from parts import glasses as G, materials as M
from parts.polish import polish, refine, reshape
from shots.front import STRIPS

KEYS = {550: (-97.936, -1.571, 25.457, -622.01, -175.96, 29.964), 551: (-97.73, -1.59, 25.37, -609.71, -179.2, 30.04), 578: (-92.17, -2.11, 23.02, -277.69, -266.75, 32.1)}
BOXES = [(0, 1, .35, .93, .85, 2.0), (1, .5, -.3, .97, .8, .25)]


def build(scene):
    parts = G.assemble(scene, -2)
    for far in (parts['hinge_r'], parts['front']['lens_r']):   # the film shows clean plastic here
        M.hide(far)
    refine(scene, parts['front'])
    reshape(parts['front'], {-36: 3, -28: 3, -20: -1, -12: -4, -4: -5}, 2)
    polish(parts['front'], seed=5)
    for body in ('shell', 'band'):
        M.half(parts['front'][body], -2)
    M.lens_card(parts['front']['lens_l'], (-66, -10), 48, {550: (58, 178), 578: (66, 172)})
    M.studio(scene, (-106, -10), 'f1f1f3', 1.0, STRIPS + [(1, -.2, -.2, .97, .6, .6)], BOXES, M.CLOSE)
    M.shoot(scene, (-84, 35.8, 11), 4300, KEYS)
