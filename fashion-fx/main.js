// 14 edit effects on one subject. Times in seconds; every shot is a function (k: 0..1 through the shot, s: seconds into it).
import { T, loadHead, makeFigure, makeWatch, makeLights } from './model.js';
import { W, H, makePost } from './post.js';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, seg = (x, a, b) => cl((x - a) / (b - a));
const io = (k) => (k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2), out = (k) => 1 - (1 - k) ** 3, outX = (k) => (k >= 1 ? 1 : 1 - 2 ** (-10 * k)), ss = (k) => k * k * (3 - 2 * k), mix3 = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
const spring = (s, w = 17, z = .42) => (s <= 0 ? 0 : 1 - Math.exp(-z * w * s) * (Math.cos(w * Math.sqrt(1 - z * z) * s) + z / Math.sqrt(1 - z * z) * Math.sin(w * Math.sqrt(1 - z * z) * s)));
const RED = '#ff3a1c', SUB = 30;
let g, F, L, P, sc, WA;

// one place that poses everything, so shots stay short
function pose({ outfit = 'A', yaw = 0, pitch = 0, tilt = 0, body = 0, x = 0, cam = [0, .55, 3], look = [0, .5, 0], fov = 30, light = {}, show = 'fig', watch } = {}) {
  F.fig.visible = show !== 'watch'; WA.w.visible = show === 'watch'; F.outfit(outfit); F.head.rotation.set(pitch, yaw, tilt, 'YXZ'); F.fig.rotation.y = body; F.fig.position.x = x;
  F.fig.traverse((o) => { if (o.isMesh) o.layers.enable(0); });
  if (watch) { WA.w.position.set(...(watch.at || [0, 0, 0])); WA.w.rotation.set(...(watch.rot || [0, 0, 0])); WA.w.scale.setScalar(watch.s || 1); WA.set(watch.sec ?? 8); }
  sc.cam.fov = fov; sc.cam.updateProjectionMatrix(); sc.cam.position.set(...cam); sc.cam.up.set(0, 1, 0); sc.cam.lookAt(...look); L(light);
}
const show = (tex, o) => g.drawImage(P.grade(tex, o), 0, 0);
const WHITE = { bg0: [6, 6, 6], bg1: [6, 6, 6] }, PAPER = { bg0: [1.7, 1.7, 1.7], bg1: [1.7, 1.7, 1.7] }, CLOSE = { cam: [0, .6, 2.15], look: [0, .55, 0] }, BUST = { cam: [0, .5, 3.1], look: [0, .44, 0] };
const HARD = { key: 5.5, keyAt: [-3, 1.6, 1.4], rimL: 1, rimR: 1.2, env: .22 }, SOFT = { key: 4.2, env: .5 };

const SHOTS = [
  ['Low shutter', 1.5, (k, s) => { // head shakes under an open shutter: bands of face, sharp shoulders
    const yaw = (t) => -.16 + .62 * Math.sin((t - .2) * 9.2) * ss(seg(t, .2, .42)) * (1 - ss(seg(t, 1.12, 1.42))), sh = .24 * ss(seg(s, .16, .4)) * (1 - ss(seg(s, 1.1, 1.36)));
    show(P.expose(0, (q) => pose({ cam: [0, .6, 1.72 - .14 * k], look: [0, .6, 0], yaw: yaw(s + (q - .5) * sh), tilt: -.04 - .14 * yaw(s + (q - .5) * sh), pitch: .05, light: { ...HARD, key: 6.5, keyAt: [-3, 1.5, .9], env: .1 } }), sh > .004 ? { n: SUB, lo: true, w: (q) => .7 + 1.1 * Math.cos(q * 19) ** 2 } : {}), { ...PAPER, con: 1.45, dir: [sh * .04, 0] });
  }],
  ['Inverted', 1.2, (k, s) => { // the whole frame flips on the beat; at most three flashes in any second, the safe limit
    const b = [.22, .5, .72, .94], n = b.filter((x) => s >= x).length;
    show(P.expose(0, () => pose({ ...CLOSE, cam: [lerp(-.3, .25, k), .62, 1.95 - .25 * k - .05 * n], yaw: lerp(-.45, .35, ss(k)), light: HARD })), { ...WHITE, con: 1.3, inv: n % 2 });
  }],
  ['Match cut', 1.5, (k, s) => { // same turn, same place in frame, the outfit changes on the cut
    const n = [.42, .74, .98, 1.14, 1.26].filter((x) => s >= x).length, a = lerp(-.95, .95, io(k) * .7 + k * .3);
    show(P.expose(0, () => pose({ ...BUST, outfit: n % 2 ? 'B' : 'A', body: a * .75, yaw: a * .45, light: SOFT })), { ...WHITE, con: 1.25 });
  }],
  ['Detail shots', 1.6, (k, s) => { // four macros, each with its own slow drift
    const i = Math.min(3, Math.floor(s / .4)), q = s / .4 - i, d = (1 - outX(q)) * .12, cam = [
      { cam: [.16 + d, .22 - q * .03, .62], look: [0, .12 - q * .03, .16], fov: 32, light: { key: 6, keyAt: [-3, 2, 1.6], env: .9 } },
      { cam: [-.62, .86 - d, .72], look: [-.06 + q * .02, .725, .17], fov: 26, yaw: .1, light: { key: 2, env: 1.1 } },
      { outfit: 'B', cam: [-.28 + q * .05, .2 + d, 1.02], look: [-.04 + q * .05, .045, .15], fov: 26, light: { key: 6, keyAt: [2.4, 2.2, 2], env: 1.1 } },
      { show: 'watch', cam: [.55 - q * .1, -.45, 1.35 + d], look: [.12, .05, 0], fov: 34, watch: { rot: [-.15, .1, .25], sec: 8 + s * 2 }, light: { key: 3.4, env: 1.3 } }][i];
    show(P.expose(0, () => pose(cam)), { bg0: i === 2 ? [6, 6, 6] : [.02, .02, .02], bg1: i === 2 ? [6, 6, 6] : [.01, .01, .01], expo: 1.25, con: 1.25 });
  }],
  ['Lens distortion', 1.3, (k, s) => { // the lens bulges into the face and snaps back
    const b = Math.sin(Math.PI * seg(s, .1, 1.2)) ** 1.4, w = spring(s - .1, 13, .8) * (1 - ss(seg(s, .85, 1.2)));
    show(P.expose(0, () => pose({ cam: [0, lerp(.58, .8, w), lerp(2.7, 1.0, w)], look: [0, lerp(.52, .66, w), 0], fov: lerp(26, 74, w), yaw: .12 * Math.sin(s * 5), pitch: .08 * w, light: SOFT })), { ...WHITE, barrel: 1.5 * w, ca: .16 * b, con: 1.25 });
  }],
  ['Object reveal', 1.4, (k, s) => { // a watch crosses the lens; the picture behind it has changed
    const e = (t) => lerp(-2.15, 2.15, io(seg(t, .12, 1.15))), x = e(s), px = W / 2 + x / 1.3 * H, sh = .022;
    show(P.expose(0, () => pose({ ...BUST, outfit: 'A', body: -.35 - k * .1, yaw: -.25, light: SOFT })), { ...WHITE, con: 1.25 });
    if (px > 0) { const c = P.grade(P.expose(1, () => pose({ cam: [0, .62, 2.3 - .2 * k], look: [0, .56, 0], outfit: 'B', body: .5 - .35 * k, yaw: .3 - .2 * k, light: HARD })), { bg0: [.05, .05, .05], bg1: [.01, .01, .01], con: 1.2, expo: 1.3 }); g.save(); g.beginPath(); g.rect(0, 0, px, H); g.clip(); g.drawImage(c, 0, 0); g.restore(); }
    if (Math.abs(x) < 2.1) show(P.expose(2, () => { const X = x; pose({ show: 'watch', cam: [0, 0, 2.43], look: [0, 0, 0], fov: 30, watch: { at: [X, 0, 0], rot: [0, X * -.35, 0], sec: 8 + s * 3, s: 1.25 }, light: { key: 3.4, env: 1 } }); }), { bgA: 0, con: 1.2, expo: 1.2, dir: [.45 * (e(s + sh / 2) - e(s - sh / 2)) / 1.3 * H / W, 0] });
  }],
  ['Object pop', 1.5, (k, s) => { // freeze, drain, and the visor jumps out in colour
    const p = spring(s - .32, 15, .36), z = 1 + .55 * p, st = { ...CLOSE, yaw: -.42, pitch: .04, light: SOFT };
    show(P.expose(0, () => pose({ ...st, cam: [0, .6, 2.15 - .07 * k] })), { ...WHITE, con: 1.2, dir: [0, 0], expo: lerp(1, .55, cl(p)), bg0: Array(3).fill(lerp(6, .55, ss(cl(p)))), bg1: Array(3).fill(lerp(6, .55, ss(cl(p)))) });
    if (s < .32) return; F.M.lens.color.set(RED); F.M.lens.roughness = .16;
    const t = P.expose(1, () => { pose(st); F.fig.traverse((o) => { if (o.isMesh) { let q = o, on = false; while (q) { on ||= q === F.visor; q = q.parent; } o.userData.v = o.visible; o.visible = on && o.visible; } }); }); F.fig.traverse((o) => { if (o.isMesh) o.visible = o.userData.v; }); F.M.lens.color.set('#060607'); F.M.lens.roughness = .09;
    const c = P.grade(t, { bgA: 0, sat: 1, con: 1.15, expo: 1.5, line: .006 * cl(p) + .0001, grain: 0 }); g.save(); g.translate(W / 2, 400); g.rotate(-.09 * p); g.scale(z, z); g.translate(-W / 2, -400); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 50 * p; g.shadowOffsetY = 46 * p; g.drawImage(c, 0, 0); g.restore();
  }],
  ['Directional blur', 1.3, (k, s) => { // whip right, then whip up; the blur follows the speed
    const T0 = .42, T1 = .9, D = .17, pos = (t) => (t < (T0 + T1) / 2 ? io(seg(t, T0 - D, T0 + D)) : 1 + io(seg(t, T1 - D, T1 + D))), p = pos(s), v = (pos(s + .008) - pos(s - .008)) / .016 * .02, i = Math.round(p), a = p - i, vert = p > 1;
    show(P.expose(0, () => pose([{ ...BUST, body: -.5, yaw: -.2, light: SOFT }, { ...CLOSE, outfit: 'B', body: .3, yaw: .35, light: HARD }, { ...CLOSE, body: 0, yaw: -.6 + k * .2, light: SOFT }][i])), { ...PAPER, con: 1.25, off: vert ? [0, a * 1.15] : [-a * 1.15, 0], dir: vert ? [0, v * 1.7] : [v * 1.4, 0] });
  }],
  ['Silhouette shot', 1.5, (k) => { // no front light at all: the shape does the work
    show(P.expose(0, () => pose({ ...BUST, cam: [0, .52, 3 - .25 * k], body: lerp(.35, 1.2, ss(k)), yaw: lerp(.1, .37, ss(k)), outfit: 'A', light: { key: 0, rimL: .7, rimR: .7, env: .004 } })), { bg0: [3.2, 3.2, 3.2], bg1: [.14, .14, .14], bgAt: [.5 + .06 * k, .62, .95], con: 1.2, expo: .8 });
  }],
  ['Flash', 1.4, (k, s) => { // strobe: each flash finds a new pose, then the dark closes in
    const B = [.08, .53, .98], n = B.filter((x) => s >= x).length - 1, q = n < 0 ? 9 : s - B[n], e = Math.exp(-q * 11), l = Math.exp(-q * 4.2);
    const st = [{ ...CLOSE, yaw: 0 }, { ...BUST, outfit: 'B', body: .5, yaw: .4 }, { cam: [0, .72, 1.25], look: [0, .68, 0], yaw: .1 }][Math.max(0, n)];
    show(P.expose(0, () => pose({ ...st, light: { key: 6, keyAt: [.25, .5, 4], rimL: .3, rimR: .3, env: .25 } })), { bg0: [.32, .32, .32], bg1: [.05, .05, .05], bgAt: [.5, .5, 1.1], expo: n < 0 ? 0 : 5 * e + 1.15 * l, con: 1.25, flash: .9 * Math.exp(-q * 30), ca: .02 * e });
  }],
  ['Inverted, in a shape', 1.3, (k, s) => { // the flip lives inside a circle that sweeps over the subject
    const r = 1.25 * io(seg(s, .1, .72)), r2 = 1.25 * io(seg(s, .72, 1.28)), f = r2 > 0;
    show(P.expose(0, () => pose({ ...CLOSE, cam: [0, .6, 2.25 - .2 * k], yaw: lerp(.5, -.3, ss(k)), light: HARD })), { ...WHITE, con: 1.3, inv: f ? 1 : 0, circ: f ? [.57, .58, r2] : [.43, .6, Math.max(r, .0001)] });
  }],
  ['Mask overlay', 1.6, (k, s) => { // one shot plays inside the outline of another
    const f = s > .82, inside = P.expose(1, () => pose(f ? { cam: [-.62, .86, .82 - .1 * k], look: [-.02, .7, .17], fov: 34, light: { key: 2, env: 1 } } : { outfit: 'B', cam: [-.3 + k * .3, .2, 1.25], look: [-.05 + k * .3, .1, .1], fov: 36, light: { key: 6, keyAt: [2.4, 2.2, 2], env: 1.2 } }));
    show(P.expose(0, () => pose({ ...BUST, cam: [0, .5, 2.9 - .2 * k], outfit: 'A', body: lerp(1.25, .5, ss(k)), yaw: .2, light: SOFT })), { mask: f ? 2 : 1, s2: inside, ...(f ? { bg0: [.012, .012, .012], bg1: [.004, .004, .004] } : WHITE), con: 1.25, expo: 1.2 });
  }],
  ['Rotoscope', 1.5, (k, s) => { // cut out by hand at 12 drawings a second: three tones and a boiling line
    const d = Math.floor(s * 12), q = d / 12 / 1.5; g.fillStyle = RED; g.fillRect(0, 0, W, H); const t = P.expose(0, () => pose({ ...BUST, outfit: 'B', cam: [0, .5, 2.75], body: lerp(-.7, .6, q), yaw: lerp(-.3, .3, q), tilt: .05 * Math.sin(d * 2.4), light: { key: 5, env: .5 } }));
    show(t, { bgA: 0, tones: 3, con: 1.35, warp: .006, seed: d, line: .0062, boil: .014, grain: 0 });
    g.save(); g.lineCap = g.lineJoin = 'round'; const h = (n) => { const x = Math.sin(n * 127.1 + d * 311.7) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < 6; i++) { const a = [-2.75, -2.45, -2.15, -1.0, -.7, -.4][i] + (h(i) - .5) * .06, r0 = 470 + h(i + 9) * 26, r1 = r0 + 90 + h(i + 20) * 70, cx = W / 2, cy = 520; if (d % 9 < 1 + (i % 3)) continue; g.strokeStyle = '#fff'; g.lineWidth = 9 + h(i + 4) * 5; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * .92); g.quadraticCurveTo(cx + Math.cos(a + .03) * (r0 + r1) / 2, cy + Math.sin(a + .03) * (r0 + r1) / 2 * .92, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * .92); g.stroke(); } g.restore();
  }],
  ['Low shutter motion', 1.7, (k, s) => { // the whole body crosses the frame: long trails, one crisp exposure at the end of the shutter
    const X = (t) => lerp(-1.35, .0, 1 - (1 - seg(t, 0, 1.45)) ** 2.6), sh = .5 * (1 - ss(seg(s, .95, 1.5)));
    show(P.expose(0, (q) => { const t = s - (1 - q) * sh; pose({ ...BUST, outfit: 'A', x: X(t), body: lerp(1.0, .1, seg(t, 0, 1.45)), yaw: .15 + .12 * Math.sin(t * 9), light: { key: 5, keyAt: [-2.4, 1.6, 2.4], rimL: 5, rimR: 7, env: .3 } }); }, sh > .01 ? { n: SUB + 6, lo: true, w: (q) => (q > .95 ? 9 : .5 + q) } : {}), { bg0: [.012, .012, .012], bg1: [.004, .004, .004], expo: 1.7, con: 1.15, dir: [sh * .022, 0] });
  }],
];
const STARTS = SHOTS.reduce((a, [, d]) => [...a, a.at(-1) + d], [0]), END = STARTS.at(-1), OUTRO = 2.6;
export const DUR = END + OUTRO; const PEAK = [.45, .56, .4, .9, .5, .42, .6, .27, .8, .4, .5, .3, .6, .42];
let tiles = null;
function outro(s) { // the last shot shrinks into its place among all 14
  tiles ||= SHOTS.map(([, d, f], i) => { const c = document.createElement('canvas'); c.width = 576; c.height = 324; const keep = g, b = document.createElement('canvas'); b.width = W; b.height = H; g = b.getContext('2d'); f(i === 13 ? .999 : PEAK[i], (i === 13 ? .999 : PEAK[i]) * d); g = keep; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(b, 0, 0, 576, 324); return i === 13 ? b : c; });
  const cw = 348, ch = 196, gx = 20, gy = 66, x0 = (W - 5 * cw - 4 * gx) / 2, y0 = (H - 3 * ch - 2 * gy - 40) / 2; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const e = io(seg(s, .05, .95)), cell = (i) => [x0 + (i % 5) * (cw + gx), y0 + Math.floor(i / 5) * (ch + gy)];
  SHOTS.forEach(([name], i) => { if (i === 13) return; const q = outX(seg(s, .45 + (13 - i) * .035, 1.15 + (13 - i) * .035)), [x, y] = cell(i); if (q <= 0) return; g.save(); g.globalAlpha = cl(q * 1.4); g.translate(x + cw / 2, y + ch / 2 + (1 - q) * 46); g.drawImage(tiles[i], -cw / 2, -ch / 2, cw, ch); label(name, i, -cw / 2, ch / 2 + 30); g.restore(); });
  const [x, y] = cell(13); g.drawImage(tiles[13], lerp(0, x, e), lerp(0, y, e), lerp(W, cw, e), lerp(H, ch, e)); g.save(); g.globalAlpha = seg(s, .8, 1.1); label(SHOTS[13][0], 13, x, y + ch + 30); g.restore();
  const [tx, ty] = cell(14), q = outX(seg(s, 1.0, 1.7)); g.save(); g.globalAlpha = q; g.fillStyle = '#fff'; g.font = '900 104px Wide'; g.textBaseline = 'alphabetic'; g.fillText('14', tx, ty + 112 + (1 - q) * 30); g.font = '900 33px Wide'; g.fillText('edit effects', tx, ty + 160 + (1 - q) * 30); g.restore();
}
const label = (n, i, x, y) => { g.fillStyle = '#fff'; g.font = '600 18px Wide'; g.textBaseline = 'alphabetic'; g.fillText(`${i + 1}  ${n}`, x, y); };

export async function init() {
  const R = new T.WebGLRenderer({ antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.shadowMap.enabled = true; R.outputColorSpace = T.LinearSRGBColorSpace;
  sc = { s: new T.Scene(), cam: new T.PerspectiveCamera(30, W / H, .05, 40) }; L = makeLights(sc.s, R); F = makeFigure(await loadHead()); WA = makeWatch(F.M); sc.s.add(F.fig, WA.w); P = makePost(R, sc); g = document.getElementById('c').getContext('2d');
  window.DUR = DUR; window.STARTS = STARTS;
  window.render = (t) => {
    const T0 = performance.now(); t = cl(t, 0, DUR - 1e-6); if (t >= END) outro(t - END);
    else { const i = STARTS.findLastIndex((x) => t >= x - 1e-9), [name, d, f] = SHOTS[i], s = t - STARTS[i]; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); f(s / d, s);
      g.save(); const px = g.getImageData(72, H - 170, 300, 110).data; let y = 0, y2 = 0, n = 0; for (let j = 0; j < px.length; j += 52) { const a = (px[j] + px[j + 1] + px[j + 2]) / 765; y += a; y2 += a * a; n++; } y /= n; const split = i === 3 || i === 8 || i === 13 || Math.sqrt(y2 / n - y * y) > .27; if (split) { g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 18; } g.fillStyle = !split && y > .5 ? '#000' : '#fff'; /* white with a dark glow where black and white meet, and all through the shots that go from light to dark behind it */ g.textBaseline = 'alphabetic'; g.font = '900 64px Wide'; g.fillText(String(i + 1), 72, H - 118); g.font = '600 34px Wide'; g.fillText(name, 74, H - 68); g.restore(); }
    window.MS = performance.now() - T0;
  };
}
