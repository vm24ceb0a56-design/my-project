"""Synthesise the soundtrack: a riser into the camera tip, then a kick on every
measured cut with off-beat hats. Writes beat.wav (44.1 kHz stereo)."""
import wave
import numpy as np

SR, DUR = 44100, 11.88
CUTS = [4.0, 5.04, 6.0, 7.0, 7.96, 8.92, 9.88, 10.88]
t = np.arange(int(SR * DUR)) / SR
out = np.zeros_like(t)
rng = np.random.default_rng(1)


def place(sig, at, gain=1.0):
    i = int(at * SR)
    n = min(len(sig), len(out) - i)
    out[i:i + n] += gain * sig[:n]


k = np.arange(int(SR * 0.45)) / SR
kick = np.sin(2 * np.pi * (45 * k + 90 * (1 - np.exp(-k * 30)) / 30)) * np.exp(-k * 7)
hat = rng.standard_normal(int(SR * 0.06)) * np.exp(-np.arange(int(SR * 0.06)) / SR * 70)
hat = np.diff(hat, prepend=0)  # crude high-pass
for c in CUTS:
    place(kick, c, 0.9)
    place(hat, c + 0.5, 0.18)
    place(hat, c + 0.25, 0.08)
    place(hat, c + 0.75, 0.08)

# soft chord pad under the intro, riser into the cut
pad = sum(np.sin(2 * np.pi * f * t) for f in (220, 277.2, 329.6)) / 3
out += 0.08 * pad * np.clip(t / 0.4, 0, 1) * np.clip((4.0 - t) / 0.3, 0, 1)
rise = (t > 2.4) & (t < 4.0)
noise = rng.standard_normal(len(t))
out += rise * noise * 0.12 * ((t - 2.4) / 1.6) ** 2
out += rise * np.sin(2 * np.pi * (200 + 600 * ((t - 2.4) / 1.6) ** 2) * t) * 0.06
out *= np.clip((DUR - t) / 0.3, 0, 1)

pcm = (np.clip(out / max(1e-9, np.abs(out).max()) * 0.9, -1, 1) * 32767).astype('<i2')
with wave.open('beat.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(np.repeat(pcm, 2).tobytes())
