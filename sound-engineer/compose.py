# "IN BETWEEN" theme: a composed 120 BPM track in E minor with a clear arc.
#   python3 compose.py palette out.wav [bars_json]
# Intro (bars 1-4)  : lead melody alone over a soft pad, beep + tick roll to open
# Build (bars 5-8)  : hats, half-time swish, 808 roots on the downbeats, riser; last beat drops to silence
# Drop  (bars 9-16) : 808 bassline, full groove, melody (second half an octave up), pad underneath
# Break (bar 17)    : bass out, counter ticks climb on the eighths (the 1,500+ reel's trick), water drops
# Outro (bar 18)    : last 808 rings out under the final melody note
# Chords: Em | C | G | D, one per bar. Sounds are synthesized (synth_palette.py) or taken from the palette folder.
import sys, numpy as np
import synth_palette as sp
from mixlib import Mixer

BPM = 120; BEAT = 60 / BPM; BAR = 4 * BEAT
E5 = 659.255
def hz(semi_from_e5): return E5 * 2 ** (semi_from_e5 / 12)
CHORDS = [  # semitones from E5 for pad voicings, and the 808 root as semitones from E1
    ('Em', [-12, -9, -5, 0], 0),
    ('C', [-16, -12, -9, -4], -4),
    ('G', [-9, -5, -2, 3], 3),
    ('D', [-14, -10, -7, -2], -2),
]
# melody, 4 bars, (beat, semitones from E5, length in beats)
MEL = [
    [(0, 3, .5), (.5, 2, .5), (1, 0, 1), (2, -5, .5), (2.5, -2, .5), (3, 0, 1)],          # G F# E . B D E
    [(0, 3, .5), (.5, 0, .5), (1, -2, 1), (2, -4, 2)],                                      # G E D . C
    [(0, -2, .5), (.5, 0, .5), (1, 3, 1), (2, 5, .5), (2.5, 3, .5), (3, 2, 1)],           # D E G . A G F#
    [(0, 2, .5), (.5, 3, .5), (1, 2, .5), (1.5, -2, .5), (2, -2, 2)],                      # F# G F# D . D (held, glides down)
]


# ---------------- instruments ----------------
SR = sp.SR
def lead(freq, beats, glide=0.0):
    dur = beats * BEAT * 0.92
    n = sp.n_of(dur + 0.08); t = sp.tt(n)
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.25) / 0.2, 0, 1)
    f = freq * vib * 2 ** (glide * np.clip((t - dur * 0.55) / (dur * 0.45), 0, 1) / 12)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.12 * np.sin(2 * ph) + 0.08 * np.sin(4 * ph)
    a = np.minimum(t / 0.004, 1) * 10 ** (-11 * t / 20) * np.clip((dur + 0.06 - t) / 0.06, 0, 1)
    clk = sp.pad(sp.hp(sp.noise(sp.n_of(0.003)), 4000) * sp.dec(sp.n_of(0.003), 0.0008), n) * 0.18
    return sp.stereo(x * a + clk, 0.08)


def pad_chord(semis, bars=1.0, bright=1600):
    dur = bars * BAR; n = sp.n_of(dur + 0.8); t = sp.tt(n); out = np.zeros((n, 2))
    for s in semis:
        f0 = hz(s)
        for ch, det in ((0, -0.06), (1, 0.06)):
            f = f0 * 2 ** (det / 12)
            x = sum(np.sin(2 * np.pi * f * k * t + k) / k for k in range(1, 7))
            out[:, ch] += x
    env = np.minimum(t / 0.45, 1) * np.clip((dur + 0.6 - t) / 0.6, 0, 1) ** 1.5
    return sp.lp(out * env[:, None], bright, 2) / len(semis)


def bass808(root_semi, beats, tau=0.5):
    f = 41.2 * 2 ** (root_semi / 12)
    return sp.boom_808(f, max(0.3, beats * BEAT + 0.1), tau)


# ---------------- arrangement ----------------
M = Mixer(sys.argv[1], 18 * BAR + 2.0)
def bar_t(b): return (b - 1) * BAR          # bars are 1-based


def play_melody(b0, octave=0, db=-7, rv=0.3):
    for i, bar in enumerate(MEL):
        for beat, semi, ln in bar:
            glide = -2.0 if (i == 3 and ln >= 2) else 0.0
            M.add(bar_t(b0 + i) + beat * BEAT, lead(hz(semi + 12 * octave), ln, glide), db, rv=rv, why='melody')


def pads(b0, nbars, db=-17):
    for i in range(nbars):
        name, voicing, _ = CHORDS[(b0 - 1 + i) % 4]
        M.add(bar_t(b0 + i), pad_chord(voicing), db, rv=0.35, why=f'pad {name}')


def hats(b0, nbars, eighths=True, db=-17):
    for i in range(nbars):
        for k in range(8 if eighths else 4):
            step = BEAT / 2 if eighths else BEAT
            M.cue(bar_t(b0 + i) + k * step, 'hat_ref', db + (3 if (eighths and k % 2) else 0), bus='groove', why='hats')


def swish(b0, nbars, db=-10):
    for i in range(nbars): M.cue(bar_t(b0 + i) + 2 * BEAT, 'swish_snare', db, bus='groove', why='half-time swish')


def bassline(b0, nbars, full=True):
    for i in range(nbars):
        _, _, root = CHORDS[(b0 - 1 + i) % 4]
        t0 = bar_t(b0 + i)
        if not full:
            M.add(t0, bass808(root, 4, 0.7), -3, bus='groove', why='808 root'); continue
        for beat, ln, semi in ((0, 1.5, 0), (1.5, 1, 0), (2.5, 0.5, 0), (3, 1, 7 if i % 4 == 3 else 0)):
            M.add(t0 + beat * BEAT, bass808(root + semi, ln, 0.35 if ln < 1.5 else 0.5), -3, bus='groove', why='808 bassline')


# Intro
M.cue(0.0, 'beep_tick_roll', -12, align='start', why='opening beep and tick roll')
pads(1, 4, -18)
play_melody(1, 0, -8, 0.45)
hats(4, 1, eighths=False, db=-20)
# Build
pads(5, 4, -19)
play_melody(5, 0, -8, 0.3)
hats(5, 4); swish(5, 3)
bassline(5, 3, full=False)
M.cue(bar_t(9) - BEAT, 'riser_2s', -13, align='end', why='riser into the silence before the drop')
M.cue(bar_t(9), 'swell_reverse_1s', -12, align='end', why='swell into the drop')
M.mute(bar_t(9) - BEAT, bar_t(9) - 0.012)            # one beat of silence before the drop
M.cue(bar_t(9) - BEAT, 'counter_roll', -12, align='end', why='ticks speed up into the silence')
# Drop
M.cue(bar_t(9), 'boom_808_E1_long', -1, bus='hit', rv=0.25, why='the drop')
M.cue(bar_t(9), 'impact_sub_2', -8, bus='hit', why='the drop')
M.cue(bar_t(9), 'water_drop_1', -9, rv=0.4, why='water drop on the drop')
bassline(9, 8)
hats(9, 8); swish(9, 8)
for b in range(9, 17):
    M.cue(bar_t(b) + 3.5 * BEAT, 'knock_low', -15, why='low knock')
pads(9, 8, -20)
play_melody(9, 0, -7, 0.25)
play_melody(13, 1, -9, 0.3)
M.cue(bar_t(13), 'water_drop_3', -11, rv=0.4, why='water drop, octave lift')
# Break
for k, semi in enumerate((-9, -9, -5, -5, -2, -2, 0, 3)):
    M.add(bar_t(17) + k * BEAT / 2, sp.tick(hz(semi + 12)), -9, why='counter ticks climb')
    M.cue(bar_t(17) + k * BEAT / 2, 'hat_ref', -15, why='counter ticks climb')
M.cue(bar_t(17) + 2 * BEAT, 'water_drop_2', -11, rv=0.4, why='water drop')
M.add(bar_t(17), pad_chord(CHORDS[0][1], 1), -20, rv=0.4, why='pad Em')
# Outro
M.cue(bar_t(18), 'boom_808_E1_long', -1, bus='hit', rv=0.3, why='last 808')
M.add(bar_t(18), lead(hz(0), 4, -0.3), -7, rv=0.5, why='last melody note')
M.add(bar_t(18) + 2 * BEAT, lead(hz(-5), 1), -12, rv=0.5, why='answer')
M.add(bar_t(18), pad_chord(CHORDS[0][1], 1.5), -19, rv=0.5, why='pad Em')

M.render(sys.argv[2], ceiling_dbtp=-1.6, title='IN BETWEEN theme (music only)')
