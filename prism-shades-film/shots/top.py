"""The whole pair seen from under the temples, 199-239: it rises while the camera tilts."""
from parts import glasses as G, materials as M
from shots.front import STRIPS

KEYS = {199: (100.7, -20.5, -90.3, 826, 434, 6.0), 206: (100.7, -20.95, -90.24, 838.6, 413.6, 6.03), 218: (100.35, -23.7, -90.1, 857.5, 379.6, 6.06),
        230: (100.35, -28.5, -90.3, 889, 329.8, 6.06), 239: (100.8, -39, -92.0, 952.2, 220.6, 6.0)}
BOXES = [(0, 1, .35, .93, .85, 1.2), (1, .1, .3, .95, .7, .5)]


def build(scene):
    parts = G.assemble(scene, 0)
    M.tone(parts['module_r']['root'], {199: .3, 230: .4, 239: 1})
    M.lens_card(parts['front']['lens_l'], (0, 0), 50, {199: (62, 66)})
    parts['front']['lens_l'].material_slots[0].material.node_tree.nodes['share'].inputs[1].default_value = .1   # here the film shows it through the rim
    M.plate_card(parts['module_r'], {199: (135, 75), 226: (135, 100), 232: (150, 125), 239: (225, 215)})
    M.streak(parts['module_l']['disc'], {199: -20, 239: 50}, (.08, .7))
    M.studio(scene, (100, -26), 'e9e8ed', 1.0, STRIPS + [(0, .78, .6, .93, .6, .8), (-1, .2, -.1, .97, .6, .5)], BOXES, M.CLOSE)
    M.shoot(scene, (84, 35.8, 11), 5000, KEYS)
