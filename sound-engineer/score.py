# Soundtrack for IN BETWEEN (33.5 s, 60 fps), in the style of the 2 -> 1,500+ counter reel:
# a 120 BPM grid of crisp clicks and pitched ticks (E minor), 808s in E on the big moments,
# bass that drops out under the counter and slams back on the reveal, dead silence on "still.".
#   python3 score.py palette out.wav [--cues cue-sheet.md]
import sys, numpy as np
from mixlib import Mixer
LEN, BAR = 33.5, 2.0          # 120 BPM, 4/4
M = Mixer(sys.argv[1], LEN)
cue = M.cue
LOG = M.log
rng = np.random.default_rng(3)


# ---------------- the spotting, frame by frame (times from SFX-TIMING.md) ----------------
def hitstack(t, why, big=1.0, note='boom_808_E1', tickn='tick_E6'):
    cue(t, note, -1 + (big - 1) * 3, bus='hit', rv=0.25, why=why)
    cue(t, 'impact_sub_2', -7, bus='hit', why=why)
    cue(t, tickn, -9, why=why)
    cue(t, 'hat_click', -9, why=why)


hitstack(0.00, 'CUT: opening hit, loops with the end')
for t, semi, tk in ((0.25, 3, 'tick_G5'), (0.50, 7, 'tick_B5'), (0.75, 10, 'tick_D6')):
    cue(t, 'kick_808_E1_short', -2, semis=semi, bus='hit', why='cut hit (808 climbs E-G-B-D)')
    cue(t, tk, -8, why='cut hit'); cue(t, 'cut_sharp_hi', -8, why='sharp cut')
cue(1.00, 'boom_808_E1', -1, bus='hit', rv=0.35, why='accent square lands')
cue(1.00, 'tick_E6', -7, why='accent square lands'); cue(1.00, 'click_ui_mid', -12, why='accent square lands')
cue(2.85, 'riser_2s', -17, align='end', why='"Every frame" rises into the hand-off')
cue(2.20, 'tick_B5', -11, why='underline draws')
cue(1.50, 'blip_B4', -12, align='start', rv=0.15, why='"Every frame" rises')
cue(2.85, 'cut_zip', -11, why='headline flies to header'); cue(2.85, 'blip_D5', -13, align='start', why='header settles'); cue(2.85, 'hat_click_open', -12, why='headline flies to header')
cue(3.25, 'cut_reverse', -11, align='end', why='carousel whips in'); cue(3.25, 'kick_808_E1_short', -4, bus='hit', why='carousel whips in')
cue(3.25, 'tick_G5', -10, why='carousel whips in')
cue(3.78, 'tick_D6', -10, why='carousel step'); cue(3.78, 'cut_zip', -11, why='carousel step')
cue(4.24, 'tick_E6', -10, why='carousel step'); cue(4.24, 'cut_zip', -11, why='carousel step')
cue(4.90, 'whoosh_long', -14, why='whip pan')
cue(4.98, 'boom_808_E1', 0, bus='hit', rv=0.3, why='pan lands'); cue(4.98, 'impact_sub_1', -7, bus='hit', why='pan lands')
cue(6.00, 'cut_sharp_hi', -9, why='dissolve to "become"'); cue(6.00, 'blip_E5_glide', -11, align='start', rv=0.2, why='become'); cue(6.00, 'tick_E6', -10, why='become')
cue(6.00, 'kick_808_E1_short', -4, semis=-2, bus='hit', why='become')
for i, tk in enumerate(('tick_E5', 'tick_G5', 'tick_B5', 'tick_E6')):
    cue(7.00 + 0.07 * i, tk, -11, pan=-0.3 + 0.2 * i, why=f'colour band {i + 1}')
    cue(7.00 + 0.07 * i, 'cut_sharp_lo', -12, pan=-0.3 + 0.2 * i, why=f'colour band {i + 1} cut')
cue(7.00, 'kick_808_E1_short', -3, bus='hit', why='colour bands')
cue(7.72, 'tick_D6', -12, why='labels'); cue(7.84, 'tick_E6', -13, why='labels')
for i, tk in enumerate(('tick_E6', 'tick_B5', 'tick_G5', 'tick_E5')):
    cue(8.50 + 0.07 * i, tk, -11, pan=0.3 - 0.2 * i, why=f'band {i + 1} slides off')
cue(8.50, 'cut_slice', -11, why='bands slide off')
cue(9.25, 'swell_reverse_1s', -11, align='end', why='"the next" swells into "one."'); cue(9.00, 'blip_G4_long', -12, align='start', rv=0.2, why='"the next"')
cue(9.25, 'boom_808_E1_reverb', -1, bus='hit', why='"one." lands'); cue(9.25, 'tick_E6', -8, why='one.')
cue(11.13, 'riser_2s', -9, align='end', why='zoom-through into the red o')
cue(11.00, 'whoosh_long', -17, why='zoom-through')
cue(11.13, 'impact_cinematic_tail_1', 0, bus='hit', why='red fills the frame')
cue(11.13, 'boom_808_E1_dirty', -3, bus='hit', rv=0.2, why='red fills the frame')
cue(11.57, 'swell_reverse_1s', -13, align='end', why='implode into the accent square')
cue(11.57, 'tick_E6', -8, why='accent lands'); cue(11.57, 'click_ui_hi', -13, why='accent lands')
# counter: bass drops out, ticks on every step, eighth-note clicks between, roll blurs into a tone
for t, tk, why in ((11.75, 'tick_G5', 'counter 2'), (12.25, 'tick_G5', 'counter 4'), (12.75, 'tick_B5', 'counter 16'),
                   (13.25, 'tick_D6', 'counter 64'), (13.75, 'tick_E6', 'counter 256')):
    cue(t, tk, -6, why=why); cue(t, 'hat_click', -9, why=why)
cue(14.25, 'counter_roll', -13, align='end', why='count speeds up and blurs into a tone')
cue(14.25, 'tick_E6', -5, why='counter 514'); cue(14.25, 'drop_bass_hit_1', -1, bus='hit', why='514: bass comes back')
cue(14.65, 'swell_reverse_1s', -12, align='end', why='swell into the mosaic reveal')
cue(14.65, 'boom_808_E1_long', 0, bus='hit', rv=0.3, why='mosaic reveal: the slam')
cue(14.65, 'impact_cinematic_tail_2', -5, bus='hit', why='mosaic reveal')
cue(14.65, 'water_drop_cave', -6, why='water ripple'); cue(14.70, 'tail_reverb_bright', -16, align='start', why='shimmer')
for i, t in enumerate((15.50, 16.00, 16.50, 17.00, 17.50)):
    cue(t, ('tick_B5', 'tick_G5', 'tick_D6', 'tick_E6', 'tick_B5')[i], -10, pan=(-0.25, 0.25)[i % 2], why='wall step')
    cue(t, f'water_drop_{(1, 3, 2, 5, 1)[i]}', -10, pan=(-0.25, 0.25)[i % 2], why='wall step: water drop')
t = 15.78
while t < 17.58:   # caption types on
    cue(t, ('click_ui_hi', 'click_ui_mid')[rng.integers(2)], -21 + rng.uniform(-2, 2), why='typing'); t += rng.uniform(0.06, 0.1)
cue(18.00, 'glitch_stutter', -13, why='tiles scatter'); cue(18.00, 'water_drip_cluster', -11, align='start', why='tiles scatter')
cue(18.02, 'tail_reverb_bright', -17, align='start', why='scatter tail')
cue(18.20, 'tick_E6', -8, why='square pops'); cue(18.20, 'kick_808_E1_short', -5, bus='hit', why='square pops')
cue(19.20, 'swell_reverse_1s', -11, align='end', why='card grows, white bloom')
for t, semi, why in ((19.20, 3, 'card flip 1'), (20.15, 7, 'card flip 2')):
    cue(t, 'kick_808_E1_short', -2, semis=semi, bus='hit', why=why)
    cue(t, 'cut_slice', -10, why=why); cue(t, 'cut_snap_sub', -8, why=why)
cue(20.70, 'cut_reverse', -12, align='end', why='card fills frame')
cue(20.70, 'boom_808_E1', -1, bus='hit', rv=0.25, why='card fills frame'); cue(20.70, 'impact_sub_3', -7, bus='hit', why='card fills frame')
cue(21.15, 'water_drop_bass', -1, bus='hit', rv=0.4, why='dot drops: water drop on an 808'); cue(21.15, 'water_drop_2', -8, rv=0.3, why='dot drops'); cue(21.30, 'water_drip_cluster', -15, align='start', why='ripples')
cue(21.70, 'whoosh_long', -14, why='circle opens')
cue(21.75, 'boom_808_E1_reverb', 0, bus='hit', why='"Nothing"'); cue(21.75, 'impact_sub_2', -6, bus='hit', why='Nothing')
cue(22.55, 'glitch_stutter', -6, align='start', dur=0.2, why='glitch burst'); cue(22.55, 'tick_E6', -12, why='glitch')
cue(23.45, 'cut_slice', -4, why='invert cut'); cue(23.45, 'cut_snap_sub', -4, why='invert cut'); cue(23.45, 'kick_808_E1_short', -2, bus='hit', why='invert cut')
cue(23.45, 'hat_click', -6, why='invert cut')
cue(24.30, 'drop_tape_stop', -7, align='start', why='defocus: tape stop'); cue(24.32, 'tail_reverb_dark', -15, align='start', why='defocus')
cue(24.80, 'cut_reverse', -12, align='end', why='square opens'); cue(24.80, 'boom_808_glide_A1_to_E1', 0, bus='hit', rv=0.2, why='square opens')
for i in range(6):
    cue(24.95 + 0.07 * i, ('tick_E5', 'tick_G5', 'tick_B5', 'tick_D6', 'tick_E6', 'tick_D6')[i], -13, pan=(-0.35, 0.35)[i % 2], why=f'row {i + 1} slides in')
    cue(24.95 + 0.07 * i, 'cut_sharp_hi', -14, pan=(-0.35, 0.35)[i % 2], why=f'row {i + 1} cut')
cue(27.75, 'boom_808_reverse_into', -1, align='peak', bus='hit', why='pull-back sucks into the square')
cue(27.75, 'tick_E6', -8, why='square pops')
cue(28.00, 'boom_808_E1_long', -1, bus='hit', rv=0.3, why='"IN"'); cue(28.00, 'impact_cinematic_tail_1', -7, bus='hit', why='IN')
for i, (tk, semi) in enumerate((('tick_E6', 0), ('tick_E6', 3), ('tick_E6', 7))):
    cue(28.15 + 0.07 * i, tk, -15, semis=semi, rv=0.6, why='"between" shimmer')
cue(28.17, 'tail_reverb_bright', -15, align='start', why='between shimmer'); cue(28.15, 'blip_E6_glide', -14, align='start', rv=0.4, why='"between"')
cue(31.10, 'cut_reverse', -10, align='end', why='title exits'); cue(31.10, 'tick_B5', -12, why='title exits')
cue(32.30, 'riser_2s', -11, align='end', why='colour fill')
cue(33.00, 'swell_reverse_1s', -9, align='end', why='pull-out of the U')
cue(33.00, 'counter_roll', -16, align='end', why='pull-out of the U')
hitstack(33.00, 'CUT lands, loop')

# ---------------- the groove under it (120 BPM) ----------------
BIG = sorted({round(t, 3) for t, f, n, d, w in LOG if n.startswith(('boom_808', 'impact', 'drop_bass', 'kick_808'))})
def near_big(t, w=0.2): return any(abs(t - b) < w for b in BIG)
HATS = [(1.0, 11.1, -19), (11.6, 14.6, -17), (14.65, 23.4, -17), (24.8, 32.9, -17)]
for a, b, lvl in HATS:
    k = int(np.ceil(a / 0.25))
    while k * 0.25 < b:
        t = k * 0.25; off = k % 2 == 1
        if not near_big(t, 0.06):
            name = 'hat_click_open' if (k % 8 == 7) else 'hat_ref'
            cue(t, name, lvl + (3 if off else 0) + rng.uniform(-1.5, 1.5), pan=(-0.15, 0.15)[k % 2], bus='groove', why='eighth-note grid')
        k += 1
BASS = [(7.0, 8.45), (15.0, 18.0), (25.0, 27.3), (28.5, 31.0)]   # out under the counter, back on the reveal
for a, b in BASS:
    bar0 = np.floor(a / BAR) * BAR
    while bar0 < b:
        for off, semi in ((0, 0), (0.75, 0), (1.25, 3), (1.5, -2)):
            t = bar0 + off
            if a <= t < b and not near_big(t, 0.24):
                cue(t, 'kick_808_E1_short', -5, semis=semi, bus='groove', why='808 groove')
        bar0 += BAR


SWISH = [(1.0, 11.1), (14.65, 23.4), (24.8, 32.9)]
for a, b in SWISH:
    t = np.floor(a / BAR) * BAR + 1.0
    while t < b:
        if t >= a and not near_big(t, 0.1): cue(t, 'swish_snare', -11, bus='groove', why='half-time swish')
        t += BAR
M.mute(23.475, 24.29)   # "still." holds dead silent
M.render(sys.argv[2], ceiling_dbtp=-1.6, title='IN BETWEEN soundtrack')
