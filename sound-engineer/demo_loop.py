# 16 s style demo of the sounds rebuilt from the 1,500+ counter reel: sine blips (own tune, E minor), hats on every
# eighth, half-time swish, 808 bassline, beep + tick roll, bass drop-out with counter ticks, slam back.
#   python3 demo_loop.py palette out.wav
import sys, numpy as np
from mixlib import Mixer
M = Mixer(sys.argv[1], 16.0); c = M.cue; BAR = 2.0
c(0.0, 'beep_tick_roll', -8, align='start', why='intro beep and tick roll')
c(0.5, 'blip_E6_glide', -9, align='start', why='gliding blip')
c(0.97, 'boom_808_E1', 0, bus='hit', rv=0.25, why='808 boom'); c(0.97, 'blip_B4', -9, align='start')
A = [(0, 'blip_E5_glide'), (0.5, 'blip_D5'), (0.75, 'blip_B4'), (1.25, 'blip_D5'), (1.5, 'blip_G4_long')]
B = [(0, 'blip_A4'), (0.5, 'blip_B4'), (1.0, 'blip_D5'), (1.5, 'blip_E5_glide')]
def bar(t0, mel=True, bass=True, hats=True):
    if mel:
        for off, n in (A if int(t0 / BAR) % 2 == 0 else B): c(t0 + off, n, -9, align='start', rv=0.15, why='blip')
    if bass:
        for off, semi in ((0, 0), (0.75, 0), (1.25, 3), (1.5, -2)): c(t0 + off, 'kick_808_E1_short', -4, semis=semi, bus='groove', why='808 groove')
    if hats:
        for k in range(8): c(t0 + k * 0.25, 'hat_ref', -15 + (3 if k % 2 else 0), bus='groove', why='eighth-note grid')
        c(t0 + 1.0, 'swish_snare', -9, bus='groove', why='half-time swish')
        c(t0 + 1.75, 'knock_low', -12, why='low knock')
for t0 in (2.0, 4.0, 6.0): bar(t0)
for k, n in enumerate(('tick_G5', 'tick_G5', 'tick_B5', 'tick_B5', 'tick_D6', 'tick_D6', 'tick_E6')):
    c(8.0 + k * 0.25, n, -6, why='counter step'); c(8.0 + k * 0.25, 'hat_ref', -12, why='counter step')
c(10.0, 'counter_roll', -12, align='end', why='count blurs into a tone')
c(10.0, 'swell_reverse_1s', -11, align='end', why='swell into the slam')
c(10.0, 'boom_808_E1_long', 0, bus='hit', rv=0.3, why='slam back'); c(10.0, 'impact_cinematic_tail_1', -6, bus='hit', why='slam')
c(10.0, 'water_drop_1', -8, rv=0.4, why='water drop on the slam')
for t0 in (10.0, 12.0): bar(t0)
c(13.0, 'water_drop_3', -10, why='water drop'); c(13.5, 'cut_sharp_hi', -9, why='sharp cut')
c(15.0, 'boom_808_reverse_into', -1, bus='hit', why='reverse 808 into the last hit'); c(15.0, 'blip_E6_glide', -9, align='start')
M.render(sys.argv[2], title='Counter-reel style demo')
