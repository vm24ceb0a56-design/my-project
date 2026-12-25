# Shared mixing engine: place cues on buses, then mix (reverb send, side-chain ducking, mute regions,
# mono bass, glue compression, -14 LUFS, true-peak limit) and master to a 24-bit WAV.
import os, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
from scipy.ndimage import minimum_filter1d, uniform_filter1d
SR = 48000


def env(x): e = np.abs(x).max(1); w = int(0.004 * SR); return np.convolve(e, np.ones(w) / w, 'same')
def lp(x, f, o=4): return sosfilt(butter(o, f / (SR / 2), 'low', output='sos'), x, axis=0)
def hp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), 'high', output='sos'), x, axis=0)


def repitch(x, semis):
    if not semis: return x
    k = 2 ** (semis / 12); n = int(len(x) / k); idx = np.arange(n) * k
    i0 = np.floor(idx).astype(int); fr = (idx - i0)[:, None]; i1 = np.minimum(i0 + 1, len(x) - 1)
    return x[i0] * (1 - fr) + x[i1] * fr


class Mixer:
    def __init__(self, lib, length, fps=60):
        self.lib, self.L, self.fps = lib, length, fps
        self.N = int((length + 6) * SR); self.cache = {}; self.log = []; self.mutes = []
        self.bus = {b: np.zeros((self.N, 2)) for b in ('hit', 'sfx', 'groove', 'send')}

    def load(self, name):
        if name not in self.cache:
            x, sr = sf.read(os.path.join(self.lib, name + '.flac'), always_2d=True); assert sr == SR; self.cache[name] = x
        return self.cache[name]

    def cue(self, t, name, db=0.0, align='peak', semis=0, pan=0.0, bus='sfx', rv=0.0, dur=None, why=''):
        """Place a sound so its peak / start / end lands on time t (seconds)."""
        self.add(t, repitch(self.load(name), semis), db, align, pan, bus, rv, dur, why, name)

    def add(self, t, s, db=0.0, align='start', pan=0.0, bus='sfx', rv=0.0, dur=None, why='', name='synth'):
        """Place a generated stereo array (n, 2)."""
        s = np.asarray(s, float)
        if s.ndim == 1: s = np.stack([s, s], 1)
        if dur: s = s[:int(dur * SR)].copy(); f = min(len(s), int(0.01 * SR)); s[-f:] *= np.linspace(1, 0, f)[:, None]
        s = s * 10 ** (db / 20)
        if pan: s = s * np.array([np.sqrt(1 - pan), np.sqrt(1 + pan)])
        ref = {'peak': int(np.argmax(env(s))), 'start': 0, 'end': len(s) - 1}[align]
        st = int(round(t * SR)) - ref
        if st < 0: s = s[-st:]; st = 0
        m = min(len(s), self.N - st)
        self.bus[bus][st:st + m] += s[:m]
        if rv: self.bus['send'][st:st + m] += s[:m] * rv
        self.log.append((t, int(round(t * self.fps)), name, db, why))

    def mute(self, a, b): self.mutes.append((a, b))

    def render(self, out, lufs=-14.0, ceiling_dbtp=-1.2, cue_md=None, title=''):
        N, B = self.N, self.bus

        # hall reverb return (send high-passed, so tails never mud the sub)
        t_ir = np.arange(int(3.2 * SR)) / SR; r2 = np.random.default_rng(11)
        ir = np.stack([lp(r2.standard_normal(len(t_ir)), 6000) * np.exp(-6.9 * t_ir / 2.8) for _ in range(2)], 1)
        ir[:int(0.025 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0).mean())
        send = hp(B['send'], 220)
        ret = np.stack([fftconvolve(send[:, c], ir[:, c])[:N] for c in range(2)], 1) * 0.35

        # side-chain style ducking: hits push the groove and the reverb down so bass never stacks into mud
        key = env(lp(B['hit'], 150)); key = key / (key.max() + 1e-9)
        duck_db = -9 * np.clip(key * 1.6, 0, 1)
        g = np.empty_like(duck_db); cur = 0.0; att, rel = np.exp(-1 / (0.003 * SR)), np.exp(-1 / (0.18 * SR))
        for i, d in enumerate(duck_db):
            cur = att * cur + (1 - att) * d if d < cur else rel * cur + (1 - rel) * d; g[i] = cur
        gain = 10 ** (g / 20)[:, None]
        mix = B['hit'] + B['sfx'] + B['groove'] * gain + ret * np.sqrt(gain)

        # mute regions (dead silence, e.g. a held still frame)
        mute = np.ones(N); f = int(0.004 * SR)
        for ta, tb in self.mutes:
            a, b = int(ta * SR), int(tb * SR); mute[a:b] = 0; mute[a - f:a] = np.linspace(1, 0, f); mute[b:b + f] = np.linspace(0, 1, f)
        mix *= mute[:, None]

        mix = mix[:int(self.L * SR)]
        fo = int(0.4 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 0.5

        # bass in the centre
        low = lp(mix.mean(1), 120)[:, None]; mix = mix - lp(mix, 120) + low

        # glue compressor (2:1 above -16 dBFS RMS, 10 ms / 150 ms)
        lvl = np.sqrt(np.convolve((mix ** 2).mean(1), np.ones(480) / 480, 'same')) + 1e-9
        over = np.maximum(20 * np.log10(lvl) - (-16), 0); gr = -over * (1 - 1 / 2)
        sm = np.empty_like(gr); cur = 0.0; att, rel = np.exp(-1 / (0.01 * SR)), np.exp(-1 / (0.15 * SR))
        for i, d in enumerate(gr):
            cur = att * cur + (1 - att) * d if d < cur else rel * cur + (1 - rel) * d; sm[i] = cur
        mix *= 10 ** (sm / 20)[:, None]

        # loudness to -14 LUFS, then a look-ahead true-peak limiter at -1.2 dBTP (4x oversampled detection)
        meter = pyln.Meter(SR)
        CEIL = 10 ** (ceiling_dbtp / 20)
        for _ in range(4):
            L = meter.integrated_loudness(mix); mix *= 10 ** ((lufs - L) / 20)
            up = resample_poly(mix, 4, 1, axis=0); pk = np.abs(up).max(1)[:4 * len(mix)].reshape(-1, 4).max(1)
            need = np.minimum(1, CEIL * 0.98 / (pk + 1e-12))
            w = int(0.004 * SR)
            g = uniform_filter1d(minimum_filter1d(need, size=2 * w + 1, mode='nearest'), size=w, mode='nearest')
            g = np.minimum(g, minimum_filter1d(need, size=w + 1, mode='nearest'))   # never above what a peak needs
            lim = np.empty_like(g); cur = 1.0; r = np.exp(-1 / (0.08 * SR))
            for i, v in enumerate(g):
                cur = v if v < cur else r * cur + (1 - r) * v; lim[i] = cur
            mix *= lim[:, None]
        sf.write(out, mix.astype(np.float32), SR, subtype='PCM_24')

        up = resample_poly(mix, 4, 1, axis=0)
        print(f'LUFS {meter.integrated_loudness(mix):.1f}  true peak {20 * np.log10(np.abs(up).max()):.2f} dBTP  '
              f'mono loss {meter.integrated_loudness(mix) - meter.integrated_loudness(np.repeat(mix.mean(1, keepdims=True), 2, 1)):.2f} LU  '
              f'L/R corr {np.corrcoef(mix[:, 0], mix[:, 1])[0, 1]:.2f}')
        with open(cue_md or os.path.splitext(out)[0] + '-cues.md', 'w') as fh:
            fh.write(f'# Cue sheet: {title}\n\nThe 120 BPM grid (hats on every eighth, swish on beat 3, 808 groove) is not listed line by line.\n\n'
                     '| Time (s) | Frame | Sound | Level (dB) | Reason |\n|---|---|---|---|---|\n')
            for t, fr, n, d, w in sorted(self.log):
                if w in ('eighth-note grid', '808 groove', 'typing', 'half-time swish'): continue
                fh.write(f'| {t:.2f} | {fr} | {n} | {d:+.0f} | {w} |\n')
        print('cues', len(self.log))
