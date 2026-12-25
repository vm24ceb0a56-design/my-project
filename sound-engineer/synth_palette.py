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
    """Noise through one smooth band-pass whose centre follows f_lo_path, changed every sample (no grain or zipper)."""
    return svf(noise(n), np.asarray(f_lo_path), q=1 / max(width, 0.05) * 0.6, out='band')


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
    burst = bp(noise(src_n), 200, 2500) * dec(src_n, 0.03)
    src = stereo(chord * 0.8 + burst * 0.3)
    wet = reverb(src, rt60=length * 1.6, hp_send=250, bright=0.6, predelay=0.01)
    wet = wet[::-1]
    k = n_of(length)
    wet = wet[-k:].copy()
    wet *= (np.linspace(0, 1, k) ** 2.2)[:, None]
    sub = sweep(30, 55, k) * np.linspace(0, 1, k) ** 3 * 0.8   # a low swell under it adds weight
    return mono_low(wet / (np.abs(wet).max() + 1e-9) + stereo(sub))


def riser(dur=2.5):
    n = n_of(dur)
    u = np.linspace(0, 1, n)
    centre = 300 * (5000 / 300) ** u
    air = band_sweep(n, centre, 0.5)
    vib = 1 + 0.015 * u * np.sin(2 * np.pi * (4 + 10 * u) * tt(n))
    f = 110 * (880 / 110) ** u * vib
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)
    sub = sweep(35, 70, n) * 0.6
    x = stereo(air * 0.6, 0.5) + stereo(tone * 0.35) + stereo(sub)
    x *= (u ** 2.4)[:, None]
    w = reverb(x, 1.2, 300, 0.6)[:n] * 0.35
    out = x + w
    out[-n_of(0.004):] *= np.linspace(1, 0, n_of(0.004))[:, None]  # hard stop
    return out


def svf(x, cutoff, q=0.9, out='low'):
    """Chamberlin state-variable filter with a cutoff that changes every sample (smooth, no block artifacts)."""
    y = np.zeros_like(x); yb = np.zeros_like(x); low = band = 0.0
    f = 2 * np.sin(np.pi * np.clip(cutoff, 20, SR / 6) / SR); damp = 1 / q
    for i in range(len(x)):
        high = x[i] - low - damp * band
        band += f[i] * high
        low += f[i] * band
        y[i] = low; yb[i] = band
    return yb if out == 'band' else y


def whoosh(dur, peak_hz, pan_from=-0.7, pan_to=0.7, weight=1.0, peak_at=0.62):
    """A body passing the camera: brown-ish noise through one smooth resonant low-pass sweep,
    asymmetric swell (slow in, faster out), a low air push at the pass point and a short room tail."""
    n = n_of(dur)
    u = np.linspace(0, 1, n)
    shape = np.where(u < peak_at, (u / peak_at) ** 2.2, ((1 - u) / (1 - peak_at)) ** 1.4)
    z = np.cumsum(noise(n)); z = hp(z, 40, 2); z /= np.abs(z).max() + 1e-9        # brown noise: full, not hissy
    z = z * 0.8 + bp(noise(n), 800, 6000) * 0.12                                     # a little sheen on top
    cutoff = 120 + (peak_hz - 120) * shape
    body = svf(z, cutoff, 1.4) * shape
    push = sweep(70, 38, n) * np.exp(-((u - peak_at) / 0.12) ** 2) * 0.35 * weight   # the air push you feel
    pan = pan_from + (pan_to - pan_from) * u
    x = np.stack([body * np.sqrt((1 - pan) / 2), body * np.sqrt((1 + pan) / 2)], 1) * 1.414 + stereo(push)
    tail = reverb(x, 1.4, hp_send=300, bright=0.5, predelay=0.015) * 0.28
    return mono_low(mixl(x, tail))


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


def boom_808_glide(note_from, note_to, glide_at=0.25, glide_time=0.3, dur=2.4, tau=0.8, drive=2.2):
    """808 that slides from one note to another after the hit (trap-style glide)."""
    n = n_of(dur); t = tt(n)
    base = note_to + (note_from - note_to) / (1 + np.exp((t - glide_at - glide_time / 2) / (glide_time / 8)))
    f = base + (base * 2.2) * np.exp(-t / 0.035)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * dec(n, tau, 0.0008)
    click = pad(bp(noise(n_of(0.004)), 1200, 7000) * dec(n_of(0.004), 0.0012), n) * 0.25
    return mono_low(stereo(lp(sat(body, drive) + click, 7000)))


def boom_808_reverb(note_hz=41.2, rt60=3.5, wet=0.6):
    dry = boom_808(note_hz, 2.0, 0.6)
    w = reverb(dry, rt60, hp_send=150, bright=0.45, predelay=0.025)
    return mono_low(mixl(dry, w * wet))


def boom_808_pattern(hits, note_hz=41.2, last_tau=0.7):
    """Several 808 hits: hits = [(time s, semitone offset, gain)], the last one rings out."""
    end = hits[-1][0] + 2.0; out = np.zeros((n_of(end), 2))
    for k, (t0, semi, g) in enumerate(hits):
        last = k == len(hits) - 1
        nxt = hits[k + 1][0] if not last else end
        b = boom_808(note_hz * 2 ** (semi / 12), min(2.0, nxt - t0) if not last else 2.0, last_tau if last else 0.35)
        if not last: b = fade_out(b, 0.03)
        st = n_of(t0); out[st:st + len(b)] += b[:len(out) - st] * g
    return out


def boom_808_reverse_into(note_hz=41.2, lead=0.9):
    """Reversed 808 + reverb sucking up into a dry 808 hit. The hit sits exactly `lead` seconds in."""
    wet = boom_808_reverb(note_hz, 3.0, 1.0)[::-1]
    k = n_of(lead); rev = wet[-k:] * (np.linspace(0, 1, k) ** 1.8)[:, None]
    rev = rev / (np.abs(rev).max() + 1e-9) * 0.7
    return mono_low(np.concatenate([rev, boom_808(note_hz, 2.0, 0.6)]))


def tick(freq, tau=0.018, click_amt=0.6):
    """Counter tick from the reference style: a short pitched ping (about 20 ms) on a crisp broadband click."""
    n = n_of(0.12)
    ping = (np.sin(2 * np.pi * freq * tt(n)) + 0.3 * np.sin(2 * np.pi * freq * 3 * tt(n))) * dec(n, tau, 0.0004)
    clk = hp(noise(n), 2500, 2) * dec(n, 0.004, 0.0002)
    return stereo(ping * 0.8 + clk * click_amt, 0.1)


def hat_click(tau=0.02, bright=6000):
    n = n_of(0.1)
    x = hp(noise(n), bright, 4) * dec(n, tau, 0.0003) + bp(noise(n), 1500, 5000) * dec(n, 0.004, 0.0002) * 0.4
    return stereo(x, 0.2)


def counter_roll(dur=1.6, f0=4, f1=45, freq=784, glide_to=1175):
    """Ticks that speed up from f0 to f1 per second until they blur into a tone (granular density sweep)."""
    n = n_of(dur + 0.2); out = np.zeros((n, 2)); t = 0.0
    while t < dur:
        u = t / dur; rate = f0 * (f1 / f0) ** u
        g = tick(freq * (glide_to / freq) ** u, 0.012 + 0.02 * u, 0.5 * (1 - u) + 0.1) * (0.5 + 0.5 * u)
        st = n_of(t); m = min(len(g), n - st); out[st:st + m] += g[:m]; t += 1 / rate
    return out


def bloop(f0=500, f1=1600, dur=0.14):
    n = n_of(dur)
    x = sweep(f0, f1, n) * dec(n, 0.05, 0.002)
    return stereo(x, 0.2)


def water_drop(f0=1100, rise=1.6, tau=0.035, dur=0.25, splash=0.25):
    """Bubble model (Minnaert resonance): a sine whose pitch climbs as it rings out, plus a tiny impact click."""
    n = n_of(dur); t = tt(n)
    f = f0 * (1 + (rise - 1) * (1 - np.exp(-t / (tau * 1.5))))
    ring = np.sin(2 * np.pi * np.cumsum(f) / SR) * dec(n, tau, 0.0015)
    clk = hp(noise(n_of(0.006)), 3000) * dec(n_of(0.006), 0.0012)
    return stereo(ring + pad(clk, n) * splash, 0.08)


def drop_cluster(times, freqs, taus, dur=1.2):
    out = np.zeros((n_of(dur), 2))
    for t0, f, ta in zip(times, freqs, taus):
        d = water_drop(f, 1.5, ta, 0.25) * 0.8; st = n_of(t0); m = min(len(d), len(out) - st); out[st:st + m] += d[:m]
    return out


def cut_sharp(tone_hz=3200):
    n = n_of(0.06)
    burst = hp(noise(n), 2500, 4) * dec(n, 0.003, 0.0001)
    tone = np.sin(2 * np.pi * tone_hz * tt(n)) * dec(n, 0.008, 0.0001)
    return stereo(burst + tone * 0.5, 0.1)


def cut_zip():
    n = n_of(0.05)
    return stereo(sweep(9000, 900, n) * dec(n, 0.012, 0.0002) + hp(noise(n), 4000) * dec(n, 0.002) * 0.6, 0.15)


def cut_slice():
    """A blade: fast rising air that stops dead, then a short metallic ring."""
    n = n_of(0.09); u = np.linspace(0, 1, n)
    air = svf(noise(n), 2000 * (9000 / 2000) ** u, 2.0, 'band') * u ** 1.5
    air[-n_of(0.002):] *= np.linspace(1, 0, n_of(0.002))
    m = n_of(0.12); ring = sum(np.sin(2 * np.pi * f * tt(m)) * a for f, a in ((4200, 1), (6100, .5), (8900, .3))) * dec(m, 0.03, 0.0002)
    return stereo(np.concatenate([air / (np.abs(air).max() + 1e-9), ring * 0.4]), 0.2)


def cut_reverse(dur=0.14):
    n = n_of(dur); x = hp(noise(n), 1500, 2) * np.linspace(0, 1, n) ** 3
    x[-n_of(0.0015):] = 0
    return stereo(x, 0.3)


def cut_snap_sub():
    n = n_of(0.25)
    sub = pitch_drop(160, 55, n, 0.012) * dec(n, 0.06, 0.0003)
    clk = hp(noise(n), 3000, 4) * dec(n, 0.002, 0.0001)
    return mono_low(stereo(sat(sub, 2) + clk * 0.7))


def cut_digital():
    n = n_of(0.03); t = tt(n)
    x = np.sign(np.sin(2 * np.pi * 1400 * t)) * np.round(np.sin(2 * np.pi * 90 * t) * 4) / 4
    return stereo(x * dec(n, 0.012, 0.0002), 0.2)


# ---- sounds rebuilt from the 1,500+ counter reel (measured: see ref_analyze.py) ----
def blip_sine(freq, dur=0.3, glide_semis=0.0, h2_db=-26, decay_db_s=-20, click=0.25):
    """Near-pure sine blip: soft 3 ms attack with a tiny click, gentle decay, optional downward glide, 40 ms release."""
    n = n_of(dur + 0.05); t = tt(n)
    f = freq * 2 ** (glide_semis * np.minimum(t / dur, 1) / 12)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 10 ** (h2_db / 20) * np.sin(2 * ph)
    a = np.minimum(t / 0.003, 1) * 10 ** (decay_db_s * t / 20)
    rel = np.clip((dur + 0.04 - t) / 0.04, 0, 1); x *= a * rel
    clk = hp(noise(n_of(0.003)), 4000) * dec(n_of(0.003), 0.0008)
    return stereo(x + pad(clk, n) * click, 0.05)


def beep_tick_roll(freq=2000, dur=0.35, ticks=6, gap=0.06):
    n = n_of(dur + 0.05); x = np.sin(2 * np.pi * freq * tt(n)) * np.minimum(tt(n) / 0.004, 1) * np.clip((dur - tt(n)) / 0.01, 0, 1) * 0.5
    out = stereo(x, 0.05)
    for k in range(ticks):
        c = hat_ref(0.012) * 0.9; st = n_of(k * gap); m = min(len(c), n - st); out[st:st + m] += c[:m]
    return out


def knock_low(freq=211, dur=0.12):
    n = n_of(dur); t = tt(n)
    ph = 2 * np.pi * np.cumsum(freq * (1 + 0.15 * np.exp(-t / 0.01))) / SR
    x = (np.sin(ph) + 0.32 * np.sin(2 * ph)) * dec(n, 0.03, 0.001)
    return stereo(x + pad(hp(noise(n_of(0.004)), 2000) * dec(n_of(0.004), 0.001), n) * 0.2)


def swish_snare(dur=0.11, peak=0.45, centre=1900):
    """The reel's half-time 'tsh': a rounded noise swish (about 50 ms rise), centred near 2.7 kHz, with a little body."""
    n = n_of(dur); u = np.linspace(0, 1, n)
    shape = np.where(u < peak, np.sin(np.pi / 2 * u / peak) ** 2, np.cos(np.pi / 2 * (u - peak) / (1 - peak)) ** 1.5)
    x = bp(noise(n), centre * 0.45, centre * 2.4, 2) * shape
    body = np.sin(2 * np.pi * 200 * tt(n)) * shape * 0.15
    dry = stereo(x + body)
    tail = reverb(dry, 0.6, 600, 0.5)[:n + n_of(0.25)] * 0.12
    return mixl(dry, tail)


def hat_ref(tau=0.008):
    """Broadband click, about 16 ms to -20 dB with energy centred near 2.6 kHz, like the reel's hats."""
    n = n_of(0.08)
    x = bp(noise(n), 1800, 9000, 2) * dec(n, tau, 0.0003) + hp(noise(n), 1200, 2) * dec(n, 0.004, 0.0002) * 0.5
    return stereo(x)


def main(folder):
    os.makedirs(folder, exist_ok=True)
    for name, hz in (('E1', 41.2), ('G1', 49.0), ('A1', 55.0)):
        save(f'boom_808_{name}', boom_808(hz), folder)
    # the 808 family (Meghana's favourite was boom_808_E1)
    save('boom_808_D1', boom_808(36.7), folder)
    save('boom_808_C2', boom_808(65.4), folder)
    save('boom_808_E1_long', boom_808(41.2, 3.2, 1.1), folder)
    save('boom_808_E1_dirty', lp(boom_808(41.2, 1.8, 0.55, 5.0), 4000), folder)
    save('boom_808_E1_reverb', boom_808_reverb(41.2), folder)
    save('boom_808_glide_A1_to_E1', boom_808_glide(55.0, 41.2), folder)
    save('boom_808_glide_E1_to_B0', boom_808_glide(41.2, 30.9, 0.35, 0.5, 2.8, 1.0), folder)
    save('boom_808_double', boom_808_pattern([(0, 0, 1.0), (0.19, -2, 0.9)]), folder)
    save('boom_808_roll', boom_808_pattern([(0, 0, .7), (0.24, 0, .75), (0.42, 0, .8), (0.54, 3, .85), (0.62, 5, .9), (0.70, 0, 1.0)]), folder)
    save('boom_808_reverse_into', boom_808_reverse_into(41.2, 0.9), folder)
    # reference-style counter kit (E minor: E G B D)
    for nm, f in (('tick_G5', 784.0), ('tick_B5', 987.8), ('tick_D6', 1174.7), ('tick_E6', 1318.5), ('tick_G4', 392.0), ('tick_E5', 659.3)):
        save(nm, tick(f), folder)
    save('hat_click', hat_click(), folder)
    save('hat_click_open', hat_click(0.06, 5000), folder)
    save('counter_roll', counter_roll(), folder)
    save('drop_bloop', bloop(), folder)
    save('kick_808_E1_short', boom_808(41.2, 0.7, 0.22), folder)
    # water drops (bubble model) and sharp cuts
    for i, (f, r, ta, sp) in enumerate(((1400, 1.5, 0.03, .25), (950, 1.7, 0.045, .2), (2100, 1.4, 0.022, .3), (650, 1.9, 0.06, .15), (1700, 1.6, 0.03, .4))):
        save(f'water_drop_{i + 1}', water_drop(f, r, ta, 0.3, sp), folder)
    save('water_plop_low', water_drop(380, 2.2, 0.08, 0.4, 0.1), folder)
    wd = water_drop(1200, 1.6, 0.035, 0.3); save('water_drop_cave', mixl(wd, reverb(wd, 2.5, 300, 0.5) * 0.8), folder)
    save('water_drop_bass', mixl(water_drop(900, 1.7, 0.04, 0.3) * 0.7, boom_808(41.2, 1.6, 0.5)), folder)
    save('water_drip_cluster', drop_cluster([0, .11, .19, .34, .41], [1500, 1100, 1900, 1300, 2300], [.03, .04, .025, .035, .02]), folder)
    save('cut_sharp_hi', cut_sharp(3200), folder)
    save('cut_sharp_lo', cut_sharp(1600), folder)
    save('cut_zip', cut_zip(), folder)
    save('cut_slice', cut_slice(), folder)
    save('cut_reverse', cut_reverse(), folder)
    save('cut_snap_sub', cut_snap_sub(), folder)
    save('cut_digital', cut_digital(), folder)
    # rebuilt from the 1,500+ counter reel (timbres, not its tune)
    for nm, f, d, g in (('blip_E5_glide', 659.3, 0.45, -2.2), ('blip_B4', 493.9, 0.25, 0), ('blip_G4_long', 392.0, 0.7, -0.5),
                        ('blip_D5', 587.3, 0.24, 0), ('blip_E6_glide', 1318.5, 0.4, -2.2), ('blip_A4', 440.0, 0.45, -0.4)):
        save(nm, blip_sine(f, d, g), folder, tail_fade=False)
    save('beep_tick_roll', beep_tick_roll(), folder)
    save('knock_low', knock_low(), folder)
    save('swish_snare', swish_snare(), folder)
    save('hat_ref', hat_ref(), folder)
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
    save('whoosh_short', whoosh(0.4, 2600, -0.5, 0.5, 0.8, 0.55), folder)
    save('whoosh_mid', whoosh(0.75, 2200, 0.6, -0.6, 1.0), folder)
    save('whoosh_long', whoosh(1.3, 1800, -0.8, 0.8, 1.2), folder)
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
