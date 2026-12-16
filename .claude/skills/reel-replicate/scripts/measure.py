"""Measure a reference clip frame by frame. Phone screen recordings are variable frame rate, so every
row carries the frame's own pts; never time motion by frame count.

  track: centroid + area of pixels matching an RGB box, per frame
    python3 measure.py track ref.mp4 --crop 720:404:0:540 --t 1.6:4.6 --rgb 150:255,0:80,0:110 > red.csv
  arc:   colour classes along an arc around a point at one time (finds band angles, widths, gaps)
    python3 measure.py arc ref.mp4 --crop 720:404:0:540 --t 4.4 --at 203,324 --r 250
"""
import argparse, math, subprocess, sys
import numpy as np


def frames(path, crop, t0=None, t1=None):
    w, h = (int(v) for v in crop.split(':')[:2])
    pts = [float(x) for x in subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'frame=pts_time',
                                             '-of', 'csv=p=0', path], capture_output=True, text=True, check=True).stdout.split()]
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-fps_mode', 'passthrough', '-vf', f'crop={crop}', '-f', 'rawvideo',
                          '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)
    assert len(fr) == len(pts), f'{len(fr)} frames vs {len(pts)} timestamps'
    for t, f in zip(pts, fr):
        if (t0 is None or t >= t0) and (t1 is None or t <= t1):
            yield t, f.astype(int)


def classify(c):  # tuned on the keyhole reel's crimson/pink/white beams; edit the bands for another palette
    r, g, b = c
    if r > 225 and g > 200: return 'W'
    if r > 200 and g > 120: return 'p'
    if r > 150 and g < 110: return 'R'
    if r > 90 and g < 70 and r > b + 30: return 'r'
    return '.'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('mode', choices=['track', 'arc'])
    ap.add_argument('video'); ap.add_argument('--crop', required=True)
    ap.add_argument('--t', required=True, help='a:b window (track) or one time (arc)')
    ap.add_argument('--rgb', help='rmin:rmax,gmin:gmax,bmin:bmax (track)')
    ap.add_argument('--at', help='x,y centre (arc)'); ap.add_argument('--r', type=float, default=200)
    a = ap.parse_args()
    if a.mode == 'track':
        t0, t1 = (float(v) for v in a.t.split(':'))
        lo, hi = zip(*[(int(p.split(':')[0]), int(p.split(':')[1])) for p in a.rgb.split(',')])
        print('t,area,cx,cy')
        for t, f in frames(a.video, a.crop, t0, t1):
            m = np.all((f >= lo) & (f <= hi), axis=2); n = int(m.sum())
            ys, xs = np.nonzero(m)
            print(f'{t:.4f},{n},' + (f'{xs.mean():.1f},{ys.mean():.1f}' if n else ','))
    else:
        T = float(a.t); cx, cy = (float(v) for v in a.at.split(','))
        t, f = min(frames(a.video, a.crop, T - .1, T + .1), key=lambda p: abs(p[0] - T))
        h, w = f.shape[:2]; s = ''
        for d in range(-90, 1):  # straight up (-90) round to the right (0); y grows downward
            x, y = int(cx + a.r * math.cos(math.radians(d))), int(cy + a.r * math.sin(math.radians(d)))
            s += classify(f[y, x]) if 0 <= x < w and 0 <= y < h else ' '
        print(f't={t:.3f} r={a.r:g}  index 0 = -90 deg, one char per degree\n{s}')


if __name__ == '__main__':
    sys.exit(main())
