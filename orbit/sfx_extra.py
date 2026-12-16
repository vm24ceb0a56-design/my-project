# Extra generated sounds for the Orbit reveal, on top of the skill's synth_sfx.py kit: a tonal pad bed in D,
# marimba-like tonal clicks, a soft swell and a low sub hit. Usage: python3 sfx_extra.py sounds/
import numpy as np, sys, os, wave
SR = 48000
def save(name, l, r, folder):
    s = np.stack([l, r], 1); s = s / (np.abs(s).max() + 1e-9) * 0.9
    w = wave.open(os.path.join(folder, name + '.wav'), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((s * 32767).astype(np.int16).tobytes()); w.close()
def sin(f, t, ph=0): return np.sin(2 * np.pi * f * t + ph)
folder = sys.argv[1]; os.makedirs(folder, exist_ok=True)

t = np.arange(int(9 * SR)) / SR   # pad: D3 A3 E4 F#4, detuned pairs panned apart, slow breathing
notes = [146.83, 220.0, 329.63, 369.99]; l = sum(sin(f * 0.998, t) + 0.3 * sin(f * 2.001, t) for f in notes); r = sum(sin(f * 1.002, t, 1.0) + 0.3 * sin(f * 1.999, t, 2.0) for f in notes)
breath = 0.75 + 0.25 * sin(0.18, t, -1.5); save('Orbit Pad D', l * breath, r * breath, folder)

t = np.arange(int(0.5 * SR)) / SR   # tonal click: fundamental + 4x partial, fast decay (marimba-ish), on D
x = sin(587.33, t) * np.exp(-t / 0.09) + 0.35 * sin(587.33 * 3.98, t) * np.exp(-t / 0.018); x[:24] *= np.linspace(0, 1, 24); save('Orbit Tonal Click', x, x, folder)

t = np.arange(int(1.6 * SR)) / SR   # swell: soft rising chord that blooms then fades
x = sum(sin(f, t) for f in [293.66, 440.0, 587.33, 739.99]) * np.sin(np.pi * np.minimum(t / 1.6, 1)) ** 2; save('Orbit Swell', x, np.roll(x, 240), folder)

t = np.arange(int(1.4 * SR)) / SR   # sub hit: pitched-down sine thump
f = 55 + 60 * np.exp(-t / 0.05); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.35); x[:48] *= np.linspace(0, 1, 48); save('Orbit Sub Hit', x, x, folder)
print('Wrote the Orbit extras to', folder)

rng = np.random.default_rng(5); t = np.arange(int(1.2 * SR)) / SR   # impact: noise crack + pitched-down sub + short metallic ring, for the anime impact frames
crack = rng.standard_normal(len(t)) * np.exp(-t / 0.018); f = 48 + 90 * np.exp(-t / 0.04); sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.4)
ring = sum(sin(fr, t) for fr in [1240, 1987, 2731]) / 3 * np.exp(-t / 0.12); x = 0.6 * crack + sub + 0.25 * ring; x[:16] *= np.linspace(0, 1, 16)
save('Orbit Impact', x, np.roll(x, 90) * 0.97, folder); print('Wrote Orbit Impact')
