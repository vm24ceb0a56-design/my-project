"""379-409: macro of the purple disc from the arm side; it turns slowly while the light band crosses it. Very shallow focus."""
import math
from parts import materials as M, metal_paint as P, metal_shot as S

FIRST, LAST = 379, 409
FOCAL = 5000
KEYS = {379: (129.5, 5.1, 2.3, 687.2, 335.2, 53.3), 384: (131.4, 5.1, 2.2, 676.5, 336.5, 53.5), 396: (135.3, 5.1, 2.1, 655, 339.7, 53.9), 409: (138.8, 5.2, 2.5, 622.6, 354.3, 55.7)}
TURN = {379: -153, 384: -150, 396: -134, 409: -116}       # degrees, the triangle's way round
BAND = [(-7, '4a1a34'), (-4.6, '6e2c56'), (-2.9, '9a5488'), (-2, 'eac4e2'), (-.9, 'e2b0d4'), (.1, '93518a'), (1.1, '653a6a'), (4.2, '66427a'), (6.2, '64528c'), (9, '5a4c84')]
RIM = [(-9, '3a2a4a'), (-6.6, '9a90c4'), (-5.6, 'b0a0d0'), (-4, 'd0a0c8'), (0, '5e3a62'), (5, '5c3a66'), (6.8, '5e2442'), (9, '4a1c36')]


def build(scene):
    stage = S.module_stage(scene)
    module = stage['module']
    spin = S.curve(TURN)
    S.key_each(module['disc_root'], 'rotation_euler', lambda f: math.radians(spin(f)), FIRST, LAST, 1)
    face = S.anodised_glow('disc_glow', BAND, {379: 5.7, 384: 4.8, 396: 2.3, 409: -.1}, FIRST, LAST, .02)
    rim = S.anodised_glow('rim_glow', RIM, {379: 0, 409: 0}, FIRST, LAST)
    S.paint_disc(module['disc'], face, rim)
    P.dress_inside(module, .62)
    P.lens_cap(module['disc']['cap'], .62)
    P.golden_wire(scene, stage['arm'], sleeve=False)
    P.small_print(stage['arm'], .6, 0)
    M.studio(scene, (136, 8), 'f0f0f4', .9, [(.6, -.3, 1, .95, .85, .5)], [(-1, .3, .6, .96, .85, 1.0), (.7, 1, .2, .95, .8, .8)])
    S.view_camera(scene, (0, 5, 0), FOCAL, KEYS, FIRST, LAST, {379: (-3, 5, -2), 396: (.5, 5, 0), 409: (4.5, 5, 0)}, 8)
    scene.cycles.max_bounces = 8
    scene.cycles.samples = min(scene.cycles.samples, 10)      # enough after denoising, keeps a 1920 frame affordable
