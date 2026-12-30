"""162-198: the inside of the module, arm on the left, a far out-of-focus colour band sinking away in front."""
from parts import materials as M, metal_paint as P, metal_shot as S

FIRST, LAST = 161, 199
FOCAL = 6000
KEYS = {162: (174, 6, 11.2, 690, 340.2, 20.6), 172: (176, 6, 11.4, 703, 338, 20.7), 180: (178, 6, 12.3, 716, 336, 20.95), 190: (180.4, 6, 13.4, 729.5, 335, 21.25),
        199: (182.4, 6, 14.3, 738.5, 331, 21.62)}
BAND = [(-7.4, 'b06a98'), (-6, 'd89cc4'), (-4.4, 'a4648f'), (-2.4, '8a4e80'), (-1.5, 'dcb0d4'), (-.2, 'ecd6ec'), (.9, 'd8acd0'), (1.9, '6d4270'), (3.4, '54335f'), (7.4, '4d315d')]
RIM = [(-8, 'c8a8d8'), (-6, '8a80b8'), (-3, 'd0a0c8'), (0, '8a70a8'), (4, '5a5088'), (8, '5a4878')]
# All measured in the film. Height (pixels) where the blurred band in front is black, at the left edge, middle (as a curve handle) and right edge
FRONT_BAND = {162: (632, 605, 545), 164: (640, 611, 550), 172: (690, 639, 572), 180: (720, 682, 588), 190: (750, 706, 598), 199: (772, 722, 601)}
# how high it still covers what lies behind (1 = up to about 300 pixels): over the arm, at the module's left side, right of the module
HOLD = {162: (.62, 1.08, 1.3), 172: (.45, .82, 1.2), 180: (.33, .58, 1.08), 190: (.2, .34, .95), 199: (.12, .25, .88)}
# upwards from the black line, 300 pixels = 1; the last part of each ramp fades into the picture
COLOURS = [(-.45, '0f1238'), (-.3, '05083a'), (-.12, '010012'), (0, '020004'), (.1, '1e0003'), (.2, '580201'), (.3, '861a05'), (.42, 'ad561f'), (.55, 'c88450'), (.68, 'd29f74'), (.82, 'd6b292'), (1.2, 'd6c4b8')]
RED = [(-.45, '04063c'), (-.2, '010016'), (0, '020003'), (.1, '2b0006'), (.22, '5f0005'), (.35, '7e0a0e'), (.5, '8f1512'), (.8, 'a02a18'), (1.2, 'a83a20')]      # over the arm it stays deep red
PLASTIC = [(-.45, '020008'), (0, '050005'), (.14, '240f18'), (.27, '67575c'), (.42, '988d92'), (.6, 'b5b0b7'), (.9, 'c9c6cb'), (1.2, 'd0cdd2')]      # the clear plastic at the left edge
COVER = [(-.45, 1.0), (.3, 1.0), (.45, .94), (.6, .8), (.75, .6), (.9, .38), (1.05, .17), (1.2, 0.0)]
PALE = {162: 0, 172: .1, 180: .45, 190: .8, 199: .95}         # how much the pale plastic on the left also covers the colour band


def across(n, side, keys):
    """A value keyed at the left edge, middle and right edge, running smoothly between them."""
    at, handles = S.curve(keys), []
    for i in range(3):
        v = n.new('Value').outputs[0]
        S.key_each(v, 'default_value', lambda f, i=i: at(f)[i], FIRST, LAST)
        handles.append(v)
    rest = n.math('SUBTRACT', 1, side)
    shares = (n.math('MULTIPLY', rest, rest), n.math('MULTIPLY', n.math('MULTIPLY', rest, side), 2), n.math('MULTIPLY', side, side))
    parts = [n.math('MULTIPLY', share, v) for share, v in zip(shares, handles)]
    return n.math('ADD', n.math('ADD', parts[0], parts[1]), parts[2])


def hold(n, px):
    """How far up the blur covers, by place: HOLD's three values with soft steps between them."""
    at, values = S.curve(HOLD), []
    for i in range(3):
        v = n.new('Value').outputs[0]
        S.key_each(v, 'default_value', lambda f, i=i: at(f)[i], FIRST, LAST)
        values.append(v)
    toward = lambda a, b, t: n.math('ADD', n.math('MULTIPLY', a, n.math('SUBTRACT', 1, t)), n.math('MULTIPLY', b, t))
    return toward(toward(values[0], values[1], n.step(px, 330, 540)), values[2], n.step(px, 540, 920))


def out_of_focus(n, px, py):
    """Colour band and pale plastic very close to the lens, both far beyond what focus blur could render cleanly."""
    side = n.math('DIVIDE', px, 1280, clamp=True)
    up = n.math('DIVIDE', n.math('SUBTRACT', across(n, side, FRONT_BAND), py), n.math('MULTIPLY_ADD', side, -55, 325))
    ramp = lambda stops, at=up: n.ramp(n.math('MULTIPLY_ADD', at, 1 / 1.65, .45 / 1.65), [((u + .45) / 1.65, v) for u, v in stops])
    thin = n.math('DIVIDE', n.math('MAXIMUM', n.math('SUBTRACT', up, .1), 0), hold(n, px))
    cover = ramp(COVER, n.math('ADD', n.math('MINIMUM', up, .1), thin))
    pale = n.math('MULTIPLY', n.math('MULTIPLY', n.step(px, 270, 0), n.step(py, 200, 430)), .96)
    front = n.new('Value').outputs[0]
    S.key_each(front, 'default_value', S.curve(PALE), FIRST, LAST)
    band = n.mix(n.step(px, 620, 340), ramp(COLOURS), ramp(RED))
    band = n.mix(n.step(px, 250, 20), band, ramp(PLASTIC))
    front = n.math('MULTIPLY', front, n.step(up, -.08, .2))      # below the band it stays black
    share = n.math('MULTIPLY', pale, n.math('MAXIMUM', n.math('SUBTRACT', 1, cover), front))
    return n.mix(share, band, n.mix(n.step(px, 40, 260), M.lin('cbc9cf'), M.lin('9a99a4'))), n.math('MAXIMUM', cover, pale)


def two_knuckles(module):
    """The film's hinge: a short thick knuckle at each end with a slim pin between them."""
    for ob in module['hinge']:
        kind = ob.name.split('.')[0]
        if kind == 'knuckle':
            ob.scale = (1.12, 1.12, 1.1)
        elif kind == 'barrel':
            ob.scale = (.8, .8, 1)


def build(scene):
    stage = S.module_stage(scene)
    S.paint_disc(stage['module']['disc'], S.anodised_glow('disc_glow', BAND, {FIRST: 0, LAST: 0}, FIRST, LAST, .1),
                 S.anodised_glow('rim_glow', RIM, {FIRST: 0, LAST: 0}, FIRST, LAST, .3))
    M.studio(scene, (180, 4.5), 'ebebee', .85, [(-.55, .75, 1, .985, .93, .85), (0, -1, .5, .95, .8, .5)], [(.4, .5, 1, .97, .9, .5), (-1, .2, .6, .96, .85, 1.0)])
    S.blacken_top(stage['module'])
    P.dress_inside(stage['module'])
    two_knuckles(stage['module'])
    P.lens_cap(stage['module']['disc']['cap'])
    P.full_start(stage['arm'])
    P.golden_wire(scene, stage['arm'])
    P.small_print(stage['arm'], .68, 9)
    cam = S.view_camera(scene, (0, 5, 0), FOCAL, KEYS, FIRST, LAST, (0, 5, 0), 5)
    cam.data.clip_start = 255      # the far end of the frame passes the lens; the veil stands in for it
    S.veil(scene, cam, 262, FOCAL, out_of_focus)
    scene.cycles.max_bounces = 10
    scene.cycles.samples = min(scene.cycles.samples, 8)      # enough after denoising, keeps a 1920 frame affordable
