# Bass-heavy SFX palette, synthesized from scratch (no samples, nothing downloaded).
#   python3 synth_palette.py <out folder>
# Writes 24-bit 48 kHz stereo FLACs: 808 booms, layered sub impacts, cinematic hits with long reverb tails,
# sharp bass drops / downlifters / tape stops, reverse-reverb swells, risers, high-passed whooshes,
# UI clicks, a whip snap, a glitch stutter and two loopable beds.
import os, sys, subprocess
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
RNG = np.random.default_rng(7)


# ---------- building blocks ----------
def n_of(sec): return int(round(sec * SR))
def tt(n): return np.arange(n) / SR
def noise(n): return RNG.standard_normal(n)
def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low', output='sos'), x, axis=0)
def hp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), 'high', output='sos'), x, axis=0)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], 'band', output='sos'), x, axis=0)
def sat(x, drive): return np.tanh(drive * x) / np.tanh(drive)
def dec(n, tau, att=0.001): t = tt(n); return np.minimum(t / max(att, 1e-5), 1.0) * np.exp(-t / tau)


def sweep(f0, f1, n, curve='exp'):
    u = np.linspace(0, 1, n)
    f = f0 * (f1 / f0) ** u if curve == 'exp' else f0 + (f1 - f0) * u
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def pitch_drop(f_start, f_end, n, drop_time):
    """Fast exponential pitch fall from f_start to f_end over drop_time, then hold (the 808 'knock')."""
    t = tt(n)
    f = f_end + (f_start - f_end) * np.exp(-t / max(drop_time, 1e-4))
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def band_sweep(n, f_lo_path, width=0.6):
    """Noise through a band-pass whose centre follows f_lo_path (array of n centre freqs), done in short overlapping blocks."""
    x = noise(n); out = np.zeros(n); seg = 512; win = np.hanning(seg * 2)
    for i in range(0, n - seg * 2, seg):
        fc = f_lo_path[i + seg]
        lo, hi = max(fc * (1 - width), 30), min(fc * (1 + width), SR / 2 - 200)
        out[i:i + seg * 2] += bp(x[i:i + seg * 2], lo, hi) * win
    return out


def stereo(x, width_ms=0.0, pan=0.0):
    if x.ndim == 2: return x
    d = n_of(width_ms / 1000)
    r = np.concatenate([np.zeros(d), x[:len(x) - d]]) if d else x
    gl, gr = np.sqrt((1 - pan) / 2) * 1.414, np.sqrt((1 + pan) / 2) * 1.414
    return np.stack([x * gl, r * gr], 1)


def mono_low(x, fc=120):
    """Keep everything under fc in the centre (mono), so bass never smears across L/R."""
    lowm = lp(x.mean(1), fc, 4)
    hi = x - lp(x, fc, 4)
    return hi + lowm[:, None]


def make_ir(rt60, predelay=0.02, bright=0.45, size=1.0):
    """Synthetic stereo hall: early taps + decorrelated decaying noise; highs decay faster (rt60*bright)."""
    n = n_of(rt60 * 1.2 + predelay)
    t = tt(n)
    ir = np.zeros((n, 2))
    for ch in range(2):
        z = noise(n)
        low, high = lp(z, 2500), hp(z, 2500)
        tail = low * np.exp(-6.9 * t / rt60) + high * np.exp(-6.9 * t / (rt60 * bright))
        tail *= np.minimum(t / 0.03, 1)  # soft onset of the diffuse tail
        ir[:, ch] = tail
        for k in range(8):  # early reflections
            d = n_of(predelay + RNG.uniform(0.004, 0.06) * size)
            if d < n: ir[d, ch] += RNG.uniform(0.3, 0.8) * (-1) ** k
    pd = n_of(predelay)
    ir[:pd] = 0
    return ir / np.sqrt((ir ** 2).sum(0).mean())


def reverb(x, rt60=3.0, hp_send=180, bright=0.45, predelay=0.02):
    """Wet-only reverb return. The send is high-passed so the tail never muds the sub."""
    x2 = stereo(x)
    send = hp(x2, hp_send)
    ir = make_ir(rt60, predelay, bright)
    wet = np.stack([fftconvolve(send[:, c], ir[:, c]) for c in range(2)], 1)
    return wet


def pad(x, n):
    if len(x) >= n: return x[:n]
    z = np.zeros((n - len(x),) + x.shape[1:])
    return np.concatenate([x, z])


def mixl(*parts):
    n = max(len(p) for p in parts)
    return sum(pad(stereo(p), n) for p in parts)


def fade_out(x, sec):
    k = min(len(x), n_of(sec))
    x = x.copy(); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 2
    return x


def save(name, x, folder, peak_db=-1.0, tail_fade=True):
    x = hp(stereo(np.asarray(x, float)), 18)               # DC / infrasonic block
    x = x / (np.abs(x).max() + 1e-12) * 10 ** (peak_db / 20)
    if tail_fade:                                            # trim dead silence, then a click-free fade
        loud = np.where(np.abs(x).max(1) > 10 ** (-72 / 20))[0]
        x = x[:loud[-1] + 1] if len(loud) else x
        x = fade_out(x, min(0.25, len(x) / SR * 0.15))
    path = os.path.join(folder, name + '.flac')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-',
                    '-c:a', 'flac', '-sample_fmt', 's32', '-bits_per_raw_sample', '24', path],
                   input=x.astype(np.float32).tobytes(), check=True)
    print(f'{name:28s} {len(x) / SR:5.2f} s')


# ---------- sounds ----------
def boom_808(note_hz, dur=1.8, tau=0.55, drive=2.2):
    n = n_of(dur)
    body = pitch_drop(note_hz * 3.2, note_hz, n, 0.035) * dec(n, tau, 0.0008)
    click = bp(noise(n_of(0.004)), 1200, 7000) * dec(n_of(0.004), 0.0012)
    x = sat(body, drive) + pad(click, n) * 0.25
    return mono_low(stereo(lp(x, 7000)))


def sub_impact(base=70, end=34, punch=1.0, dur=2.2):
    n = n_of(dur)
    sub = pitch_drop(base * 2.2, end, n, 0.07) * dec(n, 0.6, 0.0008)
    knock = sweep(190, 85, n_of(0.12)) * dec(n_of(0.12), 0.045)
    mid = bp(noise(n_of(0.15)), 120, 900) * dec(n_of(0.15), 0.05)
    crack = hp(noise(n_of(0.02)), 3000) * dec(n_of(0.02), 0.004)
    low = sat(sub, 1.8) + pad(knock, n) * 0.55 * punch
    hi = stereo(pad(mid, n) * 0.5 * punch, 0.4) + stereo(pad(crack, n) * 0.35 * punch, 0.25)
    return mono_low(stereo(low) + hi)


def cinematic_hit(base=62, rt60=4.5, wet=0.55):
    dry = sub_impact(base, 31, 1.2, 2.6)
    w = reverb(dry, rt60, hp_send=200, bright=0.5, predelay=0.03)
    return mono_low(mixl(dry, w * wet))


def drop_downlifter(dur=1.2, f0=1600, f1=32):
    n = n_of(dur)
    u = np.linspace(0, 1, n)
    tone = sweep(f0, f1, n) * (0.4 + 0.6 * u)          # gets heavier as it falls
    tone = sat(tone, 2.5)
    centre = 6000 * (80 / 6000) ** u
    air = band_sweep(n, centre, 0.5) * (1 - u) ** 0.5 * 0.6
    x = stereo(lp(tone, 5000)) + stereo(air, 0.6)
    tail = boom_808(f1 * 1.3, 1.2, 0.4)
    out = mixl(x, np.zeros((n, 2)))
    out = np.concatenate([out, tail * 0.9])
    return mono_low(fade_out(out, 0.3))


def bass_drop_hit(note=44):
    """The 'bwoom' bass drop: fast 450 -> note Hz glide in 0.18 s straight into a long 808 body."""
    n = n_of(2.2)
    t = tt(n)
    f = note + (450 - note) * np.exp(-t / 0.06)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * dec(n, 0.7, 0.001)
    grit = sat(body, 3.0) * 0.35
    snap = hp(noise(n_of(0.01)), 2500) * dec(n_of(0.01), 0.002)
    x = body + lp(grit, 2500) + pad(snap, n) * 0.3
    return mono_low(stereo(x))


def tape_stop(dur=0.7):
    """A chord + kick loop that slows to a halt: the classic sharp 'power-down' drop."""
    n_src = n_of(2.0)
    t = tt(n_src)
    chord = sum(np.sign(np.sin(2 * np.pi * f * t)) * 0.2 for f in (110, 164.8, 220, 261.6))
    chord = lp(chord, 3000)
    kick = np.zeros(n_src)
    for k in range(0, n_src, n_of(0.25)):
        m = min(n_of(0.2), n_src - k)
        kick[k:k + m] += pitch_drop(150, 48, m, 0.03) * dec(m, 0.08)
    src = chord * 0.6 + kick
    n = n_of(dur)
    rate = (1 - np.linspace(0, 1, n)) ** 1.6           # playback speed falls to 0
    pos = np.cumsum(rate)
    pos = pos / pos[-1] * min(len(src) - 2, n * 0.6)
    i0 = pos.astype(int); fr = pos - i0
    y = src[i0] * (1 - fr) + src[i0 + 1] * fr
    y *= np.linspace(1, 0.6, n) * np.minimum(1, (1 - np.linspace(0, 1, n)) / 0.3)
    return mono_low(stereo(y, 0.3))


def reverse_swell(length=1.5):
    """Reverb of a hit + chord, reversed: swells up and cuts dead on the beat (align: end)."""
    src_n = n_of(0.6)
    t = tt(src_n)
    chord = sum(np.sin(2 * np.pi * f * t) for f in (220, 277.2, 329.6, 440)) * dec(src_n, 0.15)
    burst = bp(noise(src_n), 300, 6000) * dec(src_n, 0.06)
    src = stereo(chord * 0.4 + burst)
    wet = reverb(src, rt60=length * 1.6, hp_send=250, bright=0.6, predelay=0.01)
    wet = wet[::-1]
    k = n_of(length)
    wet = wet[-k:].copy()
    wet *= (np.linspace(0, 1, k) ** 2.2)[:, None]
    sub = sweep(30, 55, k) * np.linspace(0, 1, k) ** 3 * 0.5   # a low swell under it adds weight
    return mono_low(wet / (np.abs(wet).max() + 1e-9) + stereo(sub))


def riser(dur=2.5):
    n = n_of(dur)
    u = np.linspace(0, 1, n)
    centre = 500 * (9000 / 500) ** u
    air = band_sweep(n, centre, 0.45)
    vib = 1 + 0.015 * u * np.sin(2 * np.pi * (4 + 10 * u) * tt(n))
    f = 110 * (880 / 110) ** u * vib
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)
    x = stereo(air * 0.8, 0.5) + stereo(tone * 0.35)
    x *= (u ** 2.4)[:, None]
    w = reverb(x, 1.2, 300, 0.6)[:n] * 0.35
    out = x + w
    out[-n_of(0.004):] *= np.linspace(1, 0, n_of(0.004))[:, None]  # hard stop
    return out


def whoosh(dur, peak_hz, pan_from=-0.7, pan_to=0.7):
    n = n_of(dur)
    u = np.linspace(0, 1, n)
    centre = 400 + (peak_hz - 400) * np.sin(np.pi * u) ** 1.5
    x = band_sweep(n, centre, 0.55)
    x = hp(x, 250, 4)                                  # keep whooshes out of the bass
    x *= np.sin(np.pi * u) ** 2
    pan = pan_from + (pan_to - pan_from) * u
    return np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * 1.414


def click(freq, dur=0.04):
    n = n_of(dur)
    tone = np.sin(2 * np.pi * freq * tt(n)) * dec(n, 0.004, 0.0003)
    tick = bp(noise(n), 3000, 12000) * dec(n, 0.0015, 0.0002)
    return stereo(tone * 0.7 + tick, 0.15)


def whip_snap():
    n = n_of(0.12)
    zip_ = sweep(5000, 700, n) * dec(n, 0.015, 0.0005)
    crack = hp(noise(n), 2000, 4) * dec(n, 0.006, 0.0002)
    return stereo(zip_ * 0.5 + crack, 0.3)


def glitch(dur=0.45):
    n = n_of(dur); x = np.zeros(n); k = 0
    while k < n:
        m = n_of(RNG.uniform(0.015, 0.045))
        f = RNG.choice([180, 360, 720, 1440, 2880])
        seg = np.sign(np.sin(2 * np.pi * f * tt(m))) if RNG.random() < 0.6 else bp(noise(m), 800, 9000)
        if RNG.random() < 0.8: x[k:k + m] = seg[:max(0, min(m, n - k))] * RNG.uniform(0.4, 1)
        k += m + n_of(RNG.uniform(0, 0.02))
    return stereo(hp(x, 150), 0.7)


def bed_sub(dur=8.0, f=41.25):
    n = n_of(dur); t = tt(n)
    x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t) + 0.08 * np.sin(2 * np.pi * 3 * f * t)
    x *= 0.8 + 0.2 * np.sin(2 * np.pi * t / dur * 2)   # slow breathing, loops cleanly
    return stereo(lp(sat(x, 1.3), 220))


def bed_air(dur=8.0):
    n = n_of(dur); x = bp(noise(n + n_of(1)), 1500, 10000)
    k = n_of(1); xf = np.linspace(0, 1, k)
    body = x[:n].copy(); body[:k] = body[:k] * xf + x[n:n + k] * (1 - xf)   # crossfade loop seam
    return stereo(body, 0.9)


def tail_only(rt60, bright):
    src = sub_impact(80, 40, 1.0, 0.8)
    return reverb(src, rt60, hp_send=220, bright=bright, predelay=0.04)


def main(folder):
    os.makedirs(folder, exist_ok=True)
    for name, hz in (('E1', 41.2), ('G1', 49.0), ('A1', 55.0)):
        save(f'boom_808_{name}', boom_808(hz), folder)
    save('impact_sub_1', sub_impact(70, 34, 1.0), folder)
    save('impact_sub_2', sub_impact(60, 30, 1.3), folder)
    save('impact_sub_3', sub_impact(82, 40, 0.8), folder)
    save('impact_cinematic_tail_1', cinematic_hit(62, 4.5, 0.55), folder)
    save('impact_cinematic_tail_2', cinematic_hit(52, 6.0, 0.7), folder)
    save('drop_downlifter_short', drop_downlifter(0.7, 1400, 36), folder)
    save('drop_downlifter_long', drop_downlifter(1.6, 2000, 30), folder)
    save('drop_bass_hit_1', bass_drop_hit(44), folder)
    save('drop_bass_hit_2', bass_drop_hit(38), folder)
    save('drop_tape_stop', tape_stop(0.7), folder)
    save('swell_reverse_1s', reverse_swell(1.0), folder, tail_fade=False)
    save('swell_reverse_2s', reverse_swell(2.0), folder, tail_fade=False)
    save('riser_2s', riser(2.0), folder, tail_fade=False)
    save('riser_4s', riser(4.0), folder, tail_fade=False)
    save('whoosh_short', whoosh(0.35, 5500, -0.5, 0.5), folder)
    save('whoosh_mid', whoosh(0.7, 4000, 0.6, -0.6), folder)
    save('whoosh_long', whoosh(1.2, 3000, -0.8, 0.8), folder)
    save('click_ui_hi', click(2600), folder)
    save('click_ui_mid', click(1700), folder)
    save('click_ui_lo', click(1000, 0.05), folder)
    save('snap_whip', whip_snap(), folder)
    save('glitch_stutter', glitch(), folder)
    save('bed_sub_drone', bed_sub(), folder, tail_fade=False)
    save('bed_air', bed_air(), folder, tail_fade=False)
    save('tail_reverb_dark', tail_only(5.0, 0.3), folder)
    save('tail_reverb_bright', tail_only(3.5, 0.75), folder)


if __name__ == '__main__':
    main(sys.argv[1])
