# Objective checks on each sound: length, peak, RMS, share of energy below 120 Hz, spectral centroid, DC, level of last 50 ms.
import sys, glob, os, numpy as np, soundfile as sf
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.flac'))):
    x, sr = sf.read(f); m = x.mean(1)
    X = np.abs(np.fft.rfft(m)) ** 2; fr = np.fft.rfftfreq(len(m), 1 / sr)
    low = X[fr < 120].sum() / X.sum(); cen = (X * fr).sum() / X.sum()
    rms = 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12); end = 20 * np.log10(np.abs(x[-int(.05 * sr):]).max() + 1e-12)
    side = np.sqrt(((x[:, 0] - x[:, 1]) ** 2).mean()) / (np.sqrt(((x[:, 0] + x[:, 1]) ** 2).mean()) + 1e-12)
    print(f"{os.path.basename(f)[:-5]:26s} {len(x)/sr:5.2f}s rms {rms:6.1f} low<120 {low*100:5.1f}% cen {cen:6.0f}Hz dc {m.mean():+.4f} end {end:6.1f}dB S/M {side:.2f}")
