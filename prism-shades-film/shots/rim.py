"""Lens and rim slide past, 579-600: the camera rises around the near lens."""
from parts import glasses as G, materials as M
from parts.polish import direct_only, polish, refine, reshape, seal
from shots.front import STRIPS

KEYS = {579: (-76.6, -4.3, 20.3, 239.5, 345.3, 13.27), 586: (-77.2, -8.45, 18.9, 206.6, 251.9, 13.99), 592: (-77.2, -15.2, 18.66, 169.9, 151, 14.52), 594: (-77.2, -16.1, 18.5, 158, 113, 14.57),
        596: (-76.3, -18.4, 18.4, 145, 74, 14.6), 598: (-74.6, -22.2, 18.2, 108, 16, 14.6)}
OPEN = {579: -6.9, 586: -4.6, 592: 2.0, 598: 5.0}
BOXES = [(0, 1, .35, .93, .85, 1.4), (-1, .1, -.3, .95, .6, .35), (1, .1, -.45, .95, .75, .1)]


def build(scene):
    parts = G.assemble(scene, 0)
    for frame, deg in OPEN.items():
        G.set_open(parts, deg, frame)
    refine(scene, parts['front'])
    reshape(parts['front'], {-36: 0, -28: -2, -18: -5, -6: -6}, far_brow=.3, reach=1.4)
    polish(parts['front'], brow_ior=1.0, single=True)   # bent light would show a grey stub above the lens
    M.half(parts['front']['band'], 26)   # the film shows no colour on the far corner
    direct_only(parts['hinge_r'])
    for key in ('arm_l', 'arm_r'):
        seal(parts[key])
    M.deepen(.88)
    M.plate_card(parts['module_l'], {579: (60, 25), 590: (100, 50), 598: (165, 150)})
    M.lens_card(parts['front']['lens_l'], (-42, -14), 30, {579: (20, 84), 586: (24, 88), 590: (46, 98), 594: (64, 110), 598: (82, 120)})
    M.studio(scene, (-77, -9), 'f4f4f6', 1.0, STRIPS + [(1, -.3, -.1, .995, .8, .9)], BOXES, M.CLOSE)
    M.shoot(scene, (-85, 28.2, 11), 8500, KEYS, aperture=6, focus=(-62, 13, 0))
