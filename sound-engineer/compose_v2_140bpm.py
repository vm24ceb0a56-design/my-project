# "IN BETWEEN" theme v2: fast (140 BPM), sharp staccato notes, long drops. E minor, Em | C | G | D.
#   python3 compose.py palette out.wav
# Intro (2 bars) : sharp melody alone, tick roll
# Build (4 bars) : 16th hats, snare roll that speeds up, 808 roots, then a long downlifter falls into the drop
# Drop 1 (8 bars): 808 bassline, clap on 2 and 4, 16th hats, sharp melody + 16th arpeggio
# Break (2 bars) : bass out, counter ticks climb, a long 808 glide falls away, second long downlifter
# Drop 2 (4 bars): everything back, melody an octave up
# Outro (1 bar)  : last 808 rings out (v1 at 120 BPM is compose_v1_120bpm.py)
# Chords: Em | C | G | D, one per bar. Sounds are synthesized (synth_palette.py) or taken from the palette folder.
import sys, numpy as np
import synth_palette as sp
from mixlib import Mixer

BPM = 140; BEAT = 60 / BPM; BAR = 4 * BEAT
E5 = 659.255
def hz(semi_from_e5): return E5 * 2 ** (semi_from_e5 / 12)
CHORDS = [  # semitones from E5 for pad voicings, and the 808 root as semitones from E1
    ('Em', [-12, -9, -5, 0], 0),
    ('C', [-16, -12, -9, -4], -4),
    ('G', [-9, -5, -2, 3], 3),
    ('D', [-14, -10, -7, -2], -2),
]
# melody, 4 bars, (beat, semitones from E5, length in beats)
MEL = [  # same tune as v1, played staccato with 16th pickups
    [(0, 3, .25), (.5, 2, .25), (1, 0, .5), (1.75, 0, .25), (2, -5, .25), (2.5, -2, .25), (3, 0, .5), (3.75, 2, .25)],
    [(0, 3, .25), (.5, 0, .25), (1, -2, .5), (1.75, -2, .25), (2, -4, .5), (3, -4, .25), (3.5, -2, .25)],
    [(0, -2, .25), (.5, 0, .25), (1, 3, .5), (1.75, 3, .25), (2, 5, .25), (2.5, 3, .25), (3, 2, .5), (3.75, 3, .25)],
    [(0, 2, .25), (.5, 3, .25), (1, 2, .25), (1.5, -2, .25), (2, -2, .25), (2.25, 0, .25), (2.5, -2, 1.5)],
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


def lead_sharp(freq, beats, glide=0.0):
    """Sharp staccato lead: 1 ms attack, fast decay, odd harmonics for bite, the counter-reel click on top."""
    dur = max(beats * BEAT * 0.85, 0.06); n = sp.n_of(dur + 0.25); t = sp.tt(n)
    f = freq * 2 ** (glide * np.clip((t - dur * 0.4) / (dur * 0.6), 0, 1) / 12)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.22 * np.sin(3 * ph) + 0.09 * np.sin(5 * ph) + 0.1 * np.sin(2 * ph)
    tau = 0.09 if beats < 1 else 0.35
    a = np.minimum(t / 0.001, 1) * np.exp(-t / tau) * np.clip((dur + 0.2 - t) / 0.2, 0, 1)
    clk = sp.pad(sp.hp(sp.noise(sp.n_of(0.003)), 3500) * sp.dec(sp.n_of(0.003), 0.0008), n) * 0.3
    return sp.stereo(sp.lp(x * a, 7000) + clk, 0.08)


def arp_note(freq):
    n = sp.n_of(0.18); t = sp.tt(n)
    x = (np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * 2 * freq * t)) * np.minimum(t / 0.001, 1) * np.exp(-t / 0.045)
    return sp.stereo(x, 0.1)


def snare(bright=1.0):
    n = sp.n_of(0.18)
    x = sp.bp(sp.noise(n), 1200, 7000) * sp.dec(n, 0.045 * bright, 0.0005) + np.sin(2 * np.pi * 190 * sp.tt(n)) * sp.dec(n, 0.03, 0.0005) * 0.5
    return sp.stereo(x, 0.15)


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
SECTIONS = [('intro', 2), ('build', 4), ('drop1', 8), ('break', 2), ('drop2', 4), ('outro', 1)]
START = {}; b = 1
for name, nb in SECTIONS: START[name] = b; b += nb
TOTAL_BARS = b - 1
M = Mixer(sys.argv[1], TOTAL_BARS * BAR + 2.0)
def bar_t(b): return (b - 1) * BAR          # bars are 1-based


def melody(b0, nbars=4, octave=0, db=-6, rv=0.2):
    for i in range(nbars):
        for beat, semi, ln in MEL[i % 4]:
            glide = -3.0 if ln >= 1.5 else 0.0
            M.add(bar_t(b0 + i) + beat * BEAT, lead_sharp(hz(semi + 12 * octave), ln, glide), db, rv=rv, why='melody')


def arp(b0, nbars, db=-16):
    for i in range(nbars):
        _, voicing, _ = CHORDS[(b0 - 1 + i) % 4]
        tones = [hz(s + 12) for s in voicing]
        for k in range(16):
            M.add(bar_t(b0 + i) + k * BEAT / 4, arp_note(tones[(k * 3) % 4] * (2 if k % 8 == 7 else 1)), db, pan=(-0.3, 0.3)[k % 2], why='arp')


def pads(b0, nbars, db=-21):
    for i in range(nbars):
        name, voicing, _ = CHORDS[(b0 - 1 + i) % 4]
        M.add(bar_t(b0 + i), pad_chord(voicing), db, rv=0.3, why=f'pad {name}')


def hats(b0, nbars, sixteenths=True, db=-18):
    for i in range(nbars):
        steps = 16 if sixteenths else 8
        for k in range(steps):
            accent = 3 if (k % 4 == 2) else (1 if k % 2 == 0 else -2)
            M.cue(bar_t(b0 + i) + k * BAR / steps, 'hat_ref', db + accent, bus='groove', why='hats')


def claps(b0, nbars, db=-8):
    for i in range(nbars):
        for beat in (1, 3):
            M.add(bar_t(b0 + i) + beat * BEAT, snare(), db, bus='groove', rv=0.15, why='clap on 2 and 4')
            M.cue(bar_t(b0 + i) + beat * BEAT, 'swish_snare', db - 6, bus='groove', why='clap body')


def bassline(b0, nbars, full=True):
    for i in range(nbars):
        _, _, root = CHORDS[(b0 - 1 + i) % 4]
        t0 = bar_t(b0 + i)
        if not full:
            M.add(t0, bass808(root, 4, 0.6), -3, bus='groove', why='808 root'); continue
        for beat, ln, semi in ((0, 0.75, 0), (0.75, 0.75, 0), (1.5, 0.5, 0), (2, 0.75, 0), (2.75, 0.5, 12), (3.25, 0.75, 0)):
            M.add(t0 + beat * BEAT, bass808(root + semi, ln, 0.22 if ln < 0.75 else 0.3), -3, bus='groove', why='808 bassline')


def long_drop_into(bd, db=-6):
    """A long falling downlifter whose built-in 808 lands exactly on the downbeat of bar bd."""
    M.cue(bar_t(bd) - 1.6, 'drop_downlifter_long', db, align='start', bus='hit', why='long drop')


def big_hit(bd):
    M.cue(bar_t(bd), 'boom_808_E1_long', -1, bus='hit', rv=0.25, why='drop hit')
    M.cue(bar_t(bd), 'impact_sub_2', -8, bus='hit', why='drop hit')
    M.cue(bar_t(bd), 'water_drop_1', -10, rv=0.35, why='water drop on the drop')


I, B, D1, BR, D2, O = (START[k] for k in ('intro', 'build', 'drop1', 'break', 'drop2', 'outro'))
# Intro
M.cue(0.0, 'beep_tick_roll', -12, align='start', why='opening beep and tick roll')
melody(I, 2, 0, -7, 0.35)
pads(I, 2, -22)
# Build
melody(B, 4, 0, -7, 0.25)
hats(B, 4, sixteenths=False, db=-19); hats(B + 2, 2, db=-19)
bassline(B, 3, full=False)
k, t = 0, bar_t(B + 2)                              # snare roll that speeds up over the last two bars
while t < bar_t(D1) - 1.6:
    u = (t - bar_t(B + 2)) / (2 * BAR)
    M.add(t, snare(0.7), -16 + 8 * u, bus='groove', why='snare roll')
    t += BEAT / (2 if u < 0.25 else 4 if u < 0.6 else 8)
M.cue(bar_t(D1) - 1.6, 'riser_2s', -14, align='end', why='riser into the long drop')
long_drop_into(D1)
# Drop 1
big_hit(D1)
bassline(D1, 8); hats(D1, 8); claps(D1, 8)
melody(D1, 4, 0, -6, 0.2); melody(D1 + 4, 4, 0, -6, 0.2)
arp(D1 + 4, 4, -17)
pads(D1, 8, -23)
# Break: bass out, counter ticks climb, a long 808 glide falls away, second long drop
M.cue(bar_t(BR), 'boom_808_glide_E1_to_B0', -2, bus='hit', rv=0.3, why='long 808 glide down')
for k, semi in enumerate((-9, -9, -5, -5, -2, -2, 0, 0, 3, 3, 5, 7)):
    M.add(bar_t(BR) + k * BEAT / 2, sp.tick(hz(semi + 12)), -9, why='counter ticks climb')
pads(BR, 2, -21)
long_drop_into(D2)
# Drop 2
big_hit(D2)
bassline(D2, 4); hats(D2, 4); claps(D2, 4)
melody(D2, 4, 1, -8, 0.25)
arp(D2, 4, -17)
# Outro
M.cue(bar_t(O), 'boom_808_E1_long', -1, bus='hit', rv=0.3, why='last 808')
M.add(bar_t(O), lead_sharp(hz(0), 3, -0.5), -7, rv=0.5, why='last note')
M.add(bar_t(O), pad_chord(CHORDS[0][1], 1.5), -20, rv=0.4, why='pad Em')
print(f'{BPM} BPM, {TOTAL_BARS} bars = {TOTAL_BARS * BAR:.1f} s; sections:', {k: round(bar_t(v), 2) for k, v in START.items()})
M.render(sys.argv[2], ceiling_dbtp=-1.6, title='IN BETWEEN theme v2 (music only)')
