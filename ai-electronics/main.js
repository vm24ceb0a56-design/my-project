// Timeline + compositor. Each scene draws into its own canvas under its own camera; fast moves get true
// motion blur (the mean of sub-frame renders, which leaves the echo trails of the reference); transitions blend two scenes.
import { setCtx, cl, seg, lerp, oCub, ioCub, oBack, hash, flare, spark } from './lib.js';
import { SCENES_A } from './scenes_a.js';
import { SCENES_B } from './scenes_b.js';
import { SCENES_C } from './scenes_c.js';

const SC = [...SCENES_A, ...SCENES_B, ...SCENES_C];
const W = innerWidth || 1920, H = innerHeight || 1080, S = W / 1920;
const START = []; let acc = 0; for (const s of SC) { START.push(acc); acc += s.dur; }
window.DUR = acc;

const out = document.getElementById('c'); out.width = W; out.height = H;
const M = out.getContext('2d');
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const A = mk(), B = mk(), T = mk();
const MB_SAMPLES = 7;

function paint(i, u, cv) {
  const c = cv.getContext('2d'), sc = SC[i]; setCtx(c);
  c.setTransform(S, 0, 0, S, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.globalCompositeOperation = 'source-over';
  c.save();
  const cam = sc.cam ? sc.cam(u) : null;
  if (cam) { c.translate(960, 540); c.rotate(cam.r || 0); c.scale(cam.z || 1, cam.z || 1); c.translate(-(cam.x ?? 960), -(cam.y ?? 540)); }
  sc.draw(u);
  c.restore();
  if (sc.hud) { c.save(); sc.hud(u); c.restore(); }
  return cv;
}
function drawScene(i, u, cv) {
  const span = SC[i].mb ? SC[i].mb(u) : 0;
  if (span < .004) return paint(i, u, cv);
  const c = cv.getContext('2d');
  paint(i, u, cv);
  for (let j = 1; j < MB_SAMPLES; j++) { // running mean of opaque frames
    paint(i, u - span * j / (MB_SAMPLES - 1), T);
    c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.globalAlpha = 1 / (j + 1); c.drawImage(T, 0, 0);
  }
  c.globalAlpha = 1; return cv;
}
function put(cv, { x = 0, y = 0, s = 1, a = 1, blur = 0, filter = '', ox = 960, oy = 540, r = 0 } = {}) {
  if (a <= 0) return;
  M.save(); M.globalAlpha = a; M.filter = ((blur > .3 ? `blur(${blur * S}px) ` : '') + filter) || 'none';
  M.translate((ox + x) * S, (oy + y) * S); M.rotate(r); M.scale(s, s); M.translate(-ox * S, -oy * S); M.drawImage(cv, 0, 0); M.restore();
}
function streaks(k, seed, dir = 1) { // horizontal light streaks over a whip
  for (let j = 0; j < 9; j++) {
    const y = hash(j + seed) * 1080, len = 300 + hash(j * 5 + seed) * 900, x = lerp(-len, 1920, (k * 1.6 + hash(j * 3)) % 1.4 / 1.4);
    const gr = M.createLinearGradient(x * S, 0, (x + len) * S, 0);
    gr.addColorStop(0, 'rgba(167,139,250,0)'); gr.addColorStop(.7, `rgba(221,208,255,${.55 * Math.sin(Math.PI * k)})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
    M.fillStyle = gr; M.fillRect((dir > 0 ? x : 1920 - x - len) * S, y * S, len * S, (2 + hash(j) * 3) * S);
  }
}

function dotGlare(x, y, k) { // a small violet glint in screen space
  if (k <= .01) return;
  setCtx(M); M.save(); M.setTransform(S, 0, 0, S, 0, 0); M.filter = 'none'; M.globalAlpha = 1;
  flare(x, y, k * .85, 300); spark(x, y, k, 9); M.restore();
}
function transition(tr, k, a, b, t) {
  const e = ioCub(k), pk = Math.sin(Math.PI * k);
  switch (tr.type) {
    case 'fade': put(a); put(b, { a: e }); break;
    case 'defocus': // rack focus: the old frame dissolves out of focus, the new one resolves
      put(a, { blur: e * 24, s: lerp(1, 1.05, e) }); put(b, { a: seg(k, .2, .85), blur: (1 - seg(k, .3, 1)) * 20, s: lerp(.96, 1, e) }); break;
    case 'whip': { const d = tr.dir || -1;
      for (let j = -3; j <= 3; j++) { const o = j * pk * 46; put(a, { x: d * e * 1920 + o, a: j ? .15 : 1 }); put(b, { x: -d * (1 - e) * 1920 + o, a: j ? .15 : 1 }); }
      streaks(k, 11, d); break; }
    case 'tiltUp': // the camera tips up: old frame leaves upward with echoes, new frame resolves underneath
      put(b, { a: seg(k, .35, .9), blur: (1 - seg(k, .4, 1)) * 10 });
      for (let j = 3; j >= 0; j--) put(a, { y: -oCub(k) * 760 + j * pk * 50, s: lerp(1, .72, e), r: -.06 * e, a: (j ? .22 : 1) * (1 - seg(k, .45, .85)), blur: e * 6 });
      break;
    case 'zoomThrough': { // fly through the old frame: layered depth copies stretch past the camera
      const [ox, oy] = tr.at || [960, 540];
      for (let j = 5; j >= 0; j--) put(a, { s: lerp(1, 3.4, Math.pow(e, 1.6)) * (1 + j * .1 * pk), ox, oy, a: (j ? .2 : 1) * (1 - seg(k, .35, .7)), blur: e * 8 });
      put(b, { s: lerp(.5, 1, oCub(seg(k, .35, 1))), a: seg(k, .35, .7), blur: (1 - seg(k, .35, 1)) * 14 });
      M.fillStyle = `rgba(235,228,255,${Math.pow(pk, 8) * .3})`; M.fillRect(0, 0, W, H); break; }
    case 'glare': { // overexposure: the old frame burns out to white, the new one comes back from it
      const hi = k < .5 ? oCub(k * 2) : 1 - ioCub((k - .5) * 2);
      put(k < .5 ? a : b, { filter: `brightness(${1 + hi * 3.5}) saturate(${1 - hi * .6})`, s: k < .5 ? lerp(1, 1.04, k * 2) : 1 });
      const r = M.createRadialGradient(W * .5, H * .4, 0, W * .5, H * .4, W * .8);
      r.addColorStop(0, `rgba(248,246,255,${hi * .97})`); r.addColorStop(1, `rgba(220,210,255,${hi * .75})`);
      M.fillStyle = r; M.fillRect(0, 0, W, H); break; }
    case 'glitch': {
      const base = k < .5 ? a : b, i = pk;
      put(base, { x: -16 * i, a: .5 * i, filter: 'hue-rotate(60deg) saturate(2)' }); put(base, { x: 16 * i, a: .5 * i, filter: 'hue-rotate(-90deg) saturate(2)' });
      put(base, { a: 1 - .35 * i });
      const f = Math.floor(t * 60);
      for (let j = 0; j < 16; j++) { if (hash(j + f * 13) > i) continue; const sy = hash(j * 7 + f) * H, sh = (8 + hash(j * 3 + f) * 70) * S; M.drawImage(base, 0, sy, W, sh, (hash(j + 5 + f) - .5) * 200 * S * i, sy, W, sh); }
      break;
    }
    case 'dot': { // a violet dot glints on the old shot, then grows until the new shot fills the frame
      const [ox, oy] = tr.at || [960, 540], x = seg(k, .25, .85), R = lerp(7, 1160, Math.pow(x, 2.4));
      put(a, { blur: x * 8, s: lerp(1, 1.03, x) });
      if (k < .25) { M.fillStyle = '#8B5CF6'; M.beginPath(); M.arc(ox * S, oy * S, 7 * oBack(seg(k, 0, .12), 2) * S, 0, 7); M.fill(); }
      else {
        M.save(); M.beginPath(); M.arc(ox * S, oy * S, R * S, 0, 7); M.clip(); put(b); M.restore();
        M.save(); M.shadowColor = 'rgba(167,139,250,1)'; M.shadowBlur = 40 * S; M.strokeStyle = `rgba(221,208,255,${.9 * (1 - seg(k, .75, .9))})`; M.lineWidth = 5 * S;
        M.beginPath(); M.arc(ox * S, oy * S, R * S, 0, 7); M.stroke(); M.restore();
      }
      dotGlare(ox, oy, Math.sin(Math.PI * seg(k, 0, .4)));
      break; }
    default: put(k < .5 ? a : b);
  }
  if (tr.glint) dotGlare(...tr.glint, Math.pow(Math.sin(Math.PI * k), 2));
}

let VIG = null;
function vignette(a) {
  if (!VIG) { VIG = M.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, W * .72); VIG.addColorStop(0, 'rgba(0,0,0,0)'); VIG.addColorStop(1, 'rgba(0,0,0,1)'); }
  M.save(); M.globalAlpha = a; M.fillStyle = VIG; M.fillRect(0, 0, W, H); M.restore();
}

window.render = (t) => {
  M.setTransform(1, 0, 0, 1, 0, 0); M.filter = 'none'; M.globalAlpha = 1; M.globalCompositeOperation = 'source-over';
  let i = SC.length - 1; while (i > 0 && t < START[i]) i--;
  for (const j of [i, i - 1]) {
    if (j < 0 || j >= SC.length - 1 || !SC[j].trans) continue;
    const b = START[j + 1], h = SC[j].trans.h;
    if (t >= b - h && t < b + h) {
      const k = (t - (b - h)) / (2 * h), a = drawScene(j, t - START[j], A), bb = drawScene(j + 1, t - b, B);
      M.clearRect(0, 0, W, H); transition(SC[j].trans, k, a, bb, t);
      vignette(lerp(SC[j].vig ?? .6, SC[j + 1].vig ?? .6, cl(k))); return;
    }
  }
  put(drawScene(i, t - START[i], A)); vignette(SC[i].vig ?? .6);
};

const TSND = { dot: 'dotgrow', fade: 'swell', defocus: 'swell', whip: 'whip', tiltUp: 'whoosh', zoomThrough: 'tunnel', glare: 'glare', glitch: 'glitch' };
window.EV = SC.flatMap((s, i) => [
  ...s.ev.map(([t, type]) => ({ t: START[i] + t, type, scene: i + 1 })),
  ...(s.trans && TSND[s.trans.type] ? [{ t: START[i + 1] - s.trans.h, type: TSND[s.trans.type], scene: i + 1 }] : []),
  ...(s.trans?.glint ? [{ t: START[i + 1] - .05, type: 'glint', scene: i + 1 }] : []),
  { t: START[i], type: 'section', scene: i + 1 },
]).filter((e) => e.t >= 0 && e.t < window.DUR).sort((a, b) => a.t - b.t);
window.SECTIONS = START.map((t, i) => ({ t, scene: i + 1 }));

window.TEXTS = (t) => {
  const outT = [];
  SC.forEach((s, i) => s.texts.forEach(([id, text, a, b, box, pass]) => {
    if (t >= START[i] + a && t < START[i] + b) outT.push({ id: `${i + 1}.${id}`, text, x0: box[0], y0: box[1], x1: box[2], y1: box[3], pass: !!pass });
  }));
  return outT;
};
