"""Synthesise the soundtrack (no audio from the reference): a slow pad that changes chord with the sections,
a soft kick on every scene change, a riser and sub hit into the 4.00 s reveal, light hats. Writes beat.wav."""
import wave
import numpy as np

SR, DUR = 44100, 49.0
HITS = [4.0, 8.4, 10.85, 14.0, 16.5, 18.4, 20.0, 21.8, 25.0, 26.4, 28.0, 29.4, 31.4, 34.6, 38.3, 41.3, 45.0]
CHORDS = [(0, (220.0, 261.6, 329.6)), (14.0, (196.0, 246.9, 293.7)), (25.0, (174.6, 220.0, 261.6)),
          (31.4, (196.0, 246.9, 329.6)), (41.3, (220.0, 277.2, 329.6))]
t = np.arange(int(SR * DUR)) / SR
out = np.zeros_like(t)
rng = np.random.default_rng(7)


def place(sig, at, gain=1.0):
    i = int(at * SR)
    n = min(len(sig), len(out) - i)
    out[i:i + n] += gain * sig[:n]


k = np.arange(int(SR * 0.6)) / SR
kick = np.sin(2 * np.pi * (42 * k + 80 * (1 - np.exp(-k * 25)) / 25)) * np.exp(-k * 6)
sub = np.sin(2 * np.pi * 38 * k) * np.exp(-k * 3)
hat = np.diff(rng.standard_normal(int(SR * 0.05)) * np.exp(-np.arange(int(SR * 0.05)) / SR * 80), prepend=0)
for h in HITS:
    place(kick, h, 0.8)
for b in np.arange(4.0, 45.0, 0.5):  # 120 bpm off-beat hats once the reveal lands
    place(hat, b + 0.25, 0.05)
place(sub, 4.0, 0.9); place(sub, 16.5, 0.7); place(sub, 41.3, 0.6)

for i, (start, freqs) in enumerate(CHORDS):
    end = CHORDS[i + 1][0] if i + 1 < len(CHORDS) else DUR
    env = np.clip((t - start) / 0.8, 0, 1) * np.clip((end + 0.6 - t) / 0.8, 0, 1)
    out += 0.06 * env * sum(np.sin(2 * np.pi * f * t + j) for j, f in enumerate(freqs)) / 3

rise = (t > 2.6) & (t < 4.0)
out += rise * rng.standard_normal(len(t)) * 0.10 * ((t - 2.6) / 1.4) ** 2
out *= np.clip(t / 0.3, 0, 1) * np.clip((DUR - t) / 1.2, 0, 1)

pcm = (np.clip(out / max(1e-9, np.abs(out).max()) * 0.9, -1, 1) * 32767).astype('<i2')
with wave.open('beat.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(np.repeat(pcm, 2).tobytes())
