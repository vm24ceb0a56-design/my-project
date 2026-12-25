# "IN BETWEEN" theme v4, gravity: things fall and land heavy. 138.5 BPM (26 frames a beat at 60 fps), sharp notes,
# bass ONLY in the drops, nothing climbs, no whooshes or noise sweeps.
# Before each drop a pure tone falls like a dropped object (pitch falls with t squared, constant acceleration), then a
# beat of weightless silence, then the landing: 808 + sub impact + a sub that keeps sinking + a long tail.
# Drop basslines sag (each 808 note bends down), melody notes droop at the end, and the break is a bouncing ball:
# hits that come faster and quieter as it settles. E minor, Em | C | G | D.
#   python3 compose.py palette out.wav
# Intro (2 bars) : sharp melody alone, tick roll
# Build (4 bars) : hats, melody, no bass; last bar: falling tone, then one beat of silence
# Drop 1 (8 bars): sagging 808 bassline, clap on 2 and 4, 16th hats, sharp melody + falling 16th arpeggio
# Break (2 bars) : bass out, a bouncing ball settles, then the fall, the silence and the second landing
# Drop 2 (4 bars): everything back
# Outro (1 bar)  : last 808 rings out (v1 at 120 BPM is compose_v1_120bpm.py)
# Chords: Em | C | G | D, one per bar. Sounds are synthesized (synth_palette.py) or taken from the palette folder.
import sys, numpy as np
import synth_palette as sp
from mixlib import Mixer

FPS = 60; BEAT = 26 / FPS; BPM = 60 / BEAT; BAR = 4 * BEAT   # 138.5 BPM: every beat lands on a whole frame (26 frames)
E5 = 659.255
def hz(semi_from_e5): return E5 * 2 ** (semi_from_e5 / 12)
CHORDS = [  # semitones from E5 for pad voicings, and the 808 root as semitones from E1
    ('Em', [-12, -9, -5, 0], 0),
    ('C', [-16, -12, -9, -4], -4),
    ('G', [-9, -5, -2, 3], 3),
    ('D', [-14, -10, -7, -2], -2),
]
# melody, 4 bars, (beat, semitones from E5, length in beats)
MEL = [  # v3: every phrase starts high and falls (no climbing lines), staccato
    [(0, 7, .25), (.5, 3, .25), (1, 2, .25), (1.5, 0, .5), (2, 7, .25), (2.5, 5, .25), (3, 3, .5)],      # B G F# E . B A G
    [(0, 3, .25), (.5, 0, .25), (1, -2, .25), (1.5, -4, .5), (2, 0, .25), (2.5, -2, .25), (3, -4, .5)],  # G E D C . E D C
    [(0, 10, .25), (.5, 7, .25), (1, 5, .25), (1.5, 3, .5), (2, 10, .25), (2.5, 7, .25), (3, 3, .5)],    # D B A G . D B G
    [(0, 5, .25), (.5, 2, .25), (1, 0, .25), (1.5, -2, .25), (2, -2, 1.5)],                               # A F# E D . D (falls away)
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
    droop = -0.35 * np.clip((t - dur * 0.5) / (dur * 0.5 + 0.1), 0, 1) ** 2     # every note sags at its end
    f = freq * 2 ** ((glide * np.clip((t - dur * 0.4) / (dur * 0.6), 0, 1) + droop) / 12)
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


def bass808(root_semi, beats, tau=0.5, sag=-1.5):
    """808 note that sags (bends down) under its own weight."""
    f = 41.2 * 2 ** (root_semi / 12)
    return sp.boom_808_glide(f, f * 2 ** (sag / 12), glide_at=0.08, glide_time=max(0.15, beats * BEAT * 0.8),
                             dur=max(0.3, beats * BEAT + 0.1), tau=tau)


def freefall(beats=3, f0=659.3, fall_semis=36):
    """A pure tone dropped from a height: pitch falls with t squared (constant acceleration), gets a little louder,
    and stops dead where the silence starts. No noise."""
    dur = beats * BEAT; n = sp.n_of(dur); t = sp.tt(n); u = t / dur
    f = f0 * 2 ** (-fall_semis * u ** 2 / 12)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(ph) + 0.15 * np.sin(2 * ph)) * (0.5 + 0.5 * u) * np.minimum(t / 0.01, 1)
    x[-sp.n_of(0.004):] *= np.linspace(1, 0, sp.n_of(0.004))
    return sp.stereo(x)


def bounce_times(t0, first_gap, e=0.72, n=9):
    """A ball settling: each gap is e times the one before (restitution), each hit quieter."""
    out, t, g, amp = [], t0, first_gap, 1.0
    for _ in range(n): out.append((t, amp)); t += g; g *= e; amp *= e
    return out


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
        tones = sorted([hz(s + 12) for s in voicing], reverse=True)   # arpeggio only falls
        for k in range(16):
            M.add(bar_t(b0 + i) + k * BEAT / 4, arp_note(tones[k % 4]), db, pan=(-0.3, 0.3)[k % 2], why='falling arp')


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


def bassline(b0, nbars, full=True):
    for i in range(nbars):
        _, _, root = CHORDS[(b0 - 1 + i) % 4]
        t0 = bar_t(b0 + i)
        if not full:
            M.add(t0, bass808(root, 4, 0.6), -3, bus='groove', why='808 root'); continue
        for beat, ln, semi in ((0, 0.75, 0), (0.75, 0.75, 0), (1.5, 0.5, 0), (2, 0.75, 0), (2.75, 0.5, 0), (3.25, 0.75, 0)):
            M.add(t0 + beat * BEAT, bass808(root + semi, ln, 0.22 if ln < 0.75 else 0.3), -3, bus='groove', why='808 bassline')


def fall_and_land(bd):
    """The gravity moment before drop bar bd: a falling tone, one beat of weightless silence, then the landing."""
    M.add(bar_t(bd) - BAR, freefall(3), -9, bus='sfx', rv=0.2, why='falling tone (object dropped)')
    M.mute(bar_t(bd) - BEAT, bar_t(bd) - 0.003)
    M.cue(bar_t(bd), 'boom_808_E1_long', -1, bus='hit', rv=0.35, why='landing: 808')
    M.cue(bar_t(bd), 'impact_sub_2', -7, bus='hit', rv=0.3, why='landing: sub impact')
    M.cue(bar_t(bd) + 0.02, 'boom_808_glide_E1_to_B0', -9, bus='hit', why='landing: the sub keeps sinking')
    M.cue(bar_t(bd), 'water_drop_1', -11, rv=0.45, why='water drop on the landing')


I, B, D1, BR, D2, O = (START[k] for k in ('intro', 'build', 'drop1', 'break', 'drop2', 'outro'))
# Intro
M.cue(0.0, 'beep_tick_roll', -12, align='start', why='opening beep and tick roll')
melody(I, 2, 0, -7, 0.35)
pads(I, 2, -22)
# Build
melody(B, 4, 0, -7, 0.25)
hats(B, 4, sixteenths=False, db=-19); hats(B + 2, 2, db=-19)
fall_and_land(D1)
# Drop 1
bassline(D1, 8); hats(D1, 8); claps(D1, 8)
melody(D1, 4, 0, -6, 0.2); melody(D1 + 4, 4, 0, -6, 0.2)
arp(D1 + 4, 4, -17)
pads(D1, 8, -23)
# Break: bass out; a bouncing ball settles (hits come faster and quieter, pitch falling), then fall and land again
for k, (t, amp) in enumerate(bounce_times(bar_t(BR), 2 * BEAT, 0.72, 9)):
    M.add(t, sp.tick(hz(7 - k)), -7 + 20 * np.log10(amp), why='bouncing ball')
    M.cue(t, 'knock_low', -11 + 20 * np.log10(amp), why='bouncing ball')
pads(BR, 1, -21)
fall_and_land(D2)
# Drop 2
bassline(D2, 4); hats(D2, 4); claps(D2, 4)
melody(D2, 4, 0, -6, 0.25)
arp(D2, 4, -17)
# Outro
for k, (t, amp) in enumerate(bounce_times(bar_t(O) + 0.3, 1.5 * BEAT, 0.68, 8)):
    M.cue(t, 'water_drop_4', -10 + 20 * np.log10(amp), rv=0.4, why='last drop bounces and settles')
M.add(bar_t(O), lead_sharp(hz(0), 3, -1.0), -7, rv=0.5, why='last note falls')
M.add(bar_t(O), pad_chord(CHORDS[0][1], 1.5), -20, rv=0.4, why='pad Em')
print(f'{BPM:.2f} BPM, {TOTAL_BARS} bars = {TOTAL_BARS * BAR:.1f} s; sections:', {k: round(bar_t(v), 2) for k, v in START.items()})
import json
DROPMAP = dict(bpm=round(BPM, 3), fps=FPS, beat_frames=26, bar_frames=104, sections={k: dict(s=round(bar_t(v), 4), frame=int(round(bar_t(v) * FPS))) for k, v in START.items()},
               drops=[dict(name=n, fall_start_s=round(bar_t(b) - BAR, 4), fall_start_frame=int(round((bar_t(b) - BAR) * FPS)),
                           silence_start_s=round(bar_t(b) - BEAT, 4), silence_start_frame=int(round((bar_t(b) - BEAT) * FPS)),
                           impact_s=round(bar_t(b), 4), impact_frame=int(round(bar_t(b) * FPS))) for n, b in (('drop 1', D1), ('drop 2', D2))],
               length_s=round(TOTAL_BARS * BAR, 4))
json.dump(DROPMAP, open(sys.argv[2].rsplit('.', 1)[0] + '-dropmap.json', 'w'), indent=1)
M.render(sys.argv[2], ceiling_dbtp=-1.6, title='IN BETWEEN theme v4, gravity (music only)')
