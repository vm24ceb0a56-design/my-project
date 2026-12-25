# Takes a reference soundtrack apart into events: pitched tones (onset, pitch, glide, length, level, 2nd-harmonic ratio),
# clicks, sub/808 hits (start and settle pitch, decay) and noise bursts (band, length). Prints a table and writes JSON.
#   python3 ref_analyze.py ref.wav out.json
import sys, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, find_peaks, stft
x, sr = sf.read(sys.argv[1]); m = x.mean(1)
hop = 0.01; H = int(hop * sr)
f, t, Z = stft(m, sr, nperseg=4096, noverlap=4096 - H); S = np.abs(Z)
def bandE(lo, hi): k = (f >= lo) & (f < hi); return 20 * np.log10(np.sqrt((S[k] ** 2).sum(0)) + 1e-9)
sub, mid, hi, air = bandE(25, 110), bandE(200, 2600), bandE(3000, 9000), bandE(9000, 18000)
# tonal track: strongest peak 200-2600 Hz with a peak-to-median prominence test
k = (f >= 200) & (f < 2600); Sk = S[k]; fk = f[k]
pk_i = Sk.argmax(0); pk_f = fk[pk_i]; pk_db = 20 * np.log10(Sk.max(0) + 1e-9)
prom = pk_db - 20 * np.log10(np.median(Sk, 0) + 1e-9)
tonal = (prom > 28) & (pk_db > pk_db.max() - 45)
notes = []; i = 0
while i < len(t):
    if tonal[i]:
        j = i
        while j + 1 < len(t) and tonal[j + 1] and abs(np.log2(pk_f[j + 1] / pk_f[j])) < 0.08: j += 1
        if j - i >= 3:
            seg = slice(i, j + 1); fr = pk_f[seg]; lv = pk_db[seg]
            f0 = fr[0]
            h2 = []
            for q in range(i, j + 1):
                b = np.argmin(abs(f - 2 * pk_f[q])); h2.append(20 * np.log10(S[b - 2:b + 3, q].max() + 1e-9) - pk_db[q])
            notes.append(dict(t=round(float(t[i]), 3), dur=round(float(t[j] - t[i] + hop), 3), f_start=round(float(np.median(fr[:3])), 1),
                              f_end=round(float(np.median(fr[-3:])), 1), level=round(float(lv.max()), 1),
                              decay_db_per_s=round(float(np.polyfit(np.arange(len(lv)) * hop, lv, 1)[0]), 1) if len(lv) > 2 else 0,
                              h2_db=round(float(np.median(h2)), 1)))
        i = j + 1
    else: i += 1
def onsets(e, thr, dist=0.06):
    d = np.maximum(np.diff(e, prepend=e[0]), 0); p, _ = find_peaks(d, height=thr, distance=int(dist / hop)); return p
clicks = [dict(t=round(float(t[p]), 3), level=round(float(air[p:p + 3].max()), 1),
               decay_ms=int(10 * np.argmax(air[p:p + 40] < air[p:p + 3].max() - 20)) if p + 40 < len(t) else 0) for p in onsets(air, 8)]
subs = []
for p in onsets(sub, 8, 0.15):
    w = slice(p, min(p + 150, len(t))); lv = sub[w]; pk = lv.max()
    ks = (f >= 25) & (f < 200)
    fstart = f[ks][S[ks, p + 1].argmax()]; fset = f[ks][S[ks, min(p + 15, len(t) - 1)].argmax()]
    dec = np.argmax(lv < pk - 20) * hop if (lv < pk - 20).any() else 1.5
    subs.append(dict(t=round(float(t[p]), 3), level=round(float(pk), 1), f_start=round(float(fstart), 1), f_settle=round(float(fset), 1), decay20_s=round(float(dec), 2)))
noise = []
nz = (hi > hi.max() - 30) & ~tonal
i = 0
while i < len(t):
    if nz[i]:
        j = i
        while j + 1 < len(t) and nz[j + 1]: j += 1
        if j - i >= 6: noise.append(dict(t=round(float(t[i]), 3), dur=round(float((j - i + 1) * hop), 3), level=round(float(hi[i:j + 1].max()), 1)))
        i = j + 1
    else: i += 1
out = dict(notes=notes, clicks=clicks, subs=subs, noise=noise)
json.dump(out, open(sys.argv[2], 'w'), indent=1)
for k in out: print(k, len(out[k]))
