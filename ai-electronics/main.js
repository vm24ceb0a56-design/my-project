// Timeline + compositor. Each scene draws into its own canvas under its own camera; fast moves get true
// motion blur (the mean of sub-frame renders, which leaves the echo trails of the reference); transitions blend two scenes.
import { setCtx, g, cl, seg, lerp, oCub, ioCub, oBack, hash, flare, spark } from './lib.js';
import { SC } from './scenes.js'; // each film folder supplies its own scene list
const W = innerWidth || 1920, H = innerHeight || 1080, S = W / 1920;
const START = []; let acc = 0; for (const s of SC) { START.push(acc); acc += s.dur; }
window.DUR = acc;

const out = document.getElementById('c'); out.width = W; out.height = H;
const M = out.getContext('2d');
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const A = mk(), B = mk(), T = mk(), X = mk(); // X: scratch for masked transitions
const lo = () => { const c = document.createElement('canvas'); c.width = Math.ceil(W / 40); c.height = Math.ceil(H / 40); return c; };
const LA = lo(), LB = lo(); // low-res copies for the mosaic transition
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

function onM(fn) { // draw with the lib kit straight onto the output, in 1920×1080 units
  setCtx(M); M.save(); M.setTransform(S, 0, 0, S, 0, 0); M.filter = 'none'; M.globalAlpha = 1; fn(); M.restore();
}
function dotGlare(x, y, k) { // a small violet glint in screen space
  if (k > .01) onM(() => { flare(x, y, k * .85, 300); spark(x, y, k, 9); });
}
function masked(cv, paintMask) { // B through a mask: paintMask(ctx) fills where B shows (alpha = coverage)
  const c = X.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
  c.drawImage(cv, 0, 0); c.globalCompositeOperation = 'destination-in'; paintMask(c); c.globalCompositeOperation = 'source-over';
  M.drawImage(X, 0, 0);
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
    // ---- from the "5.5 is ridiculous at motion" reel ----
    case 'slit': { // ember → laser line across → band swells → overexposed white; B cools back out of it
      const [ox, oy] = tr.at || [960, 540], p2 = oCub(seg(k, .1, .38)), p3 = seg(k, .34, .6), out = seg(k, .6, 1), hot = 1 - out;
      if (k < .6) put(a, { filter: `brightness(${1 - .45 * p2})` });
      else put(b, { filter: `brightness(${1 + 2.4 * hot}) saturate(${lerp(.3, 1, out)})` });
      onM(() => {
        if (k < .14) flare(ox, oy, Math.sin(Math.PI * seg(k, 0, .14)) * (.6 + .4 * hash(Math.floor(t * 30))), 160, false);
        if (p2 <= 0 || hot <= 0) return;
        const hw = lerp(4, 1700, p2), hh = lerp(2, 1000, Math.pow(p3, 1.7));
        g.globalAlpha = hot; g.globalCompositeOperation = 'lighter';
        g.save(); g.translate(ox, oy); g.scale(hw / 100, hh / 100);
        const r = g.createRadialGradient(0, 0, 0, 0, 0, 100);
        r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.55, 'rgba(250,246,255,.95)'); r.addColorStop(.8, 'rgba(176,124,255,.7)'); r.addColorStop(1, 'rgba(139,92,246,0)');
        g.fillStyle = r; g.fillRect(-100, -100, 200, 200); g.restore();
        g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3; g.shadowColor = '#8B5CF6'; g.shadowBlur = 30;
        g.beginPath(); g.moveTo(ox - hw * .9, oy); g.lineTo(ox + hw * .9, oy); g.stroke();
        g.globalCompositeOperation = 'source-over'; g.shadowBlur = 0;
        g.fillStyle = `rgba(250,248,255,${seg(k, .5, .6) * hot})`; g.fillRect(0, 0, 1920, 1080);
      });
      break; }
    case 'ink': { // a soft blob (from a full stop or a dot at `at`) swallows A; B rises out of it
      const [ox, oy] = tr.at || [960, 540], col = tr.col || '#08070F', x = seg(k, 0, .55), R = lerp(4, 1450, Math.pow(x, 2.2));
      put(a, { s: lerp(1, 1.04, x) });
      const gr = M.createRadialGradient(ox * S, oy * S, 0, ox * S, oy * S, R * S);
      gr.addColorStop(0, col); gr.addColorStop(.82, col); gr.addColorStop(1, col + '00');
      M.fillStyle = gr; M.fillRect(0, 0, W, H);
      if (k > .55) { M.fillStyle = col; M.fillRect(0, 0, W, H); put(b, { a: seg(k, .55, 1), blur: (1 - seg(k, .55, 1)) * 10 }); }
      break; }
    case 'smear': { // A drains to grey; B slams in sideways under a heavy horizontal smear
      const d = tr.dir || 1, e1 = seg(k, 0, .45), e2 = oCub(seg(k, .4, 1));
      put(a, { filter: `saturate(${1 - e1}) brightness(${1 - .4 * e1})`, a: 1 - seg(k, .4, .55) });
      if (k > .4) for (let j = 5; j >= 0; j--) put(b, { x: -d * ((1 - e2) * 900 + j * 70 * (1 - e2)), a: j ? .2 * (1 - e2) : seg(k, .4, .5) });
      break; }
    case 'slices': { // datamosh: B assembles from horizontally displaced strips under a cold flash
      const f = Math.floor(t * 24), N = 26, amt = k < .3 ? seg(k, 0, .3) : 1 - oCub(seg(k, .3, .9)), base = k < .3 ? a : b, sh = H / N;
      for (let j = 0; j < N; j++) {
        const off = (hash(j * 7 + f * 3) - .5) * 2 * 1100 * S * amt * (hash(j + 11) > .45 ? 1 : .25);
        M.drawImage(base, 0, j * sh, W, sh, off, j * sh, W, sh);
      }
      M.fillStyle = `rgba(221,240,255,${Math.pow(1 - Math.min(1, Math.abs(k - .3) * 4), 2) * .75})`; M.fillRect(0, 0, W, H);
      break; }
    case 'hue': { // colour drift: A's hue slides while B washes in along a diagonal
      const e = ioCub(k), p = lerp(-.35, 1.35, e);
      put(a, { filter: `hue-rotate(${e * 130}deg) saturate(${1 + e * .5})` });
      masked(b, (c) => {
        const gr = c.createLinearGradient(0, H, W, 0);
        gr.addColorStop(cl(p - .3), 'rgba(0,0,0,1)'); gr.addColorStop(cl(p + .3), 'rgba(0,0,0,0)');
        c.fillStyle = gr; c.fillRect(0, 0, W, H);
      });
      break; }
    case 'flash': { // solid colour plates for a frame or two each between the shots
      const cols = tr.cols || ['#8B5CF6', '#F5F3FF'], i = Math.floor(k * (cols.length + 2)) - 1;
      if (i < 0) put(a); else if (i >= cols.length) put(b); else { M.fillStyle = cols[i]; M.fillRect(0, 0, W, H); }
      break; }
    case 'leak': { // a diagonal light leak sweeps across and burns to white; B comes back out of the white
      const sw = seg(k, 0, .55), hi = k < .5 ? Math.pow(seg(k, .15, .5), 2) : 1 - ioCub(seg(k, .5, 1));
      put(k < .5 ? a : b, { filter: `brightness(${1 + hi * 1.6})` });
      onM(() => {
        if (sw < 1) {
          g.save(); g.globalCompositeOperation = 'lighter'; g.translate(lerp(-700, 2600, sw), 540); g.rotate(-.5);
          const gr = g.createLinearGradient(-420, 0, 420, 0);
          gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.45, 'rgba(255,250,240,.85)'); gr.addColorStop(.6, 'rgba(221,208,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = gr; g.fillRect(-420, -1400, 840, 2800); g.restore();
        }
        g.fillStyle = `rgba(250,248,255,${hi * .97})`; g.fillRect(0, 0, 1920, 1080);
      });
      break; }
    case 'blocks': { // mosaic dissolve: tiles go coarse and flip to B in a ragged left-to-right sweep
      const C = 24, R = 14, tw = W / C, th = H / R, la = LA.getContext('2d'), lb = LB.getContext('2d');
      la.drawImage(a, 0, 0, LA.width, LA.height); lb.drawImage(b, 0, 0, LB.width, LB.height);
      M.imageSmoothingEnabled = false;
      for (let c = 0; c < C; c++) for (let r = 0; r < R; r++) {
        const p = seg(k, c / C * .65 + hash(c * 13 + r * 7) * .2, c / C * .65 + hash(c * 13 + r * 7) * .2 + .15);
        const src = p < .5 ? a : b, low = p < .5 ? LA : LB, x = c * tw, y = r * th;
        if (p <= 0 || p >= 1) M.drawImage(src, x, y, tw, th, x, y, tw, th);
        else M.drawImage(low, x / W * low.width, y / H * low.height, tw / W * low.width, th / H * low.height, x, y, tw, th);
      }
      M.imageSmoothingEnabled = true;
      break; }
    case 'radial': { // burst: rays explode from the centre and B opens in the eye of it
      const [ox, oy] = tr.at || [960, 540], e = seg(k, 0, .8), R = lerp(0, 1250, Math.pow(seg(k, .2, .95), 1.8));
      put(a, { s: lerp(1, 1.12, e), blur: e * 6, ox, oy });
      M.save(); M.beginPath(); M.arc(ox * S, oy * S, R * S, 0, 7); M.clip(); put(b, { s: lerp(1.15, 1, seg(k, .2, 1)), ox, oy }); M.restore();
      onM(() => {
        const fade = 1 - seg(k, .7, 1); if (fade <= 0) return;
        g.lineCap = 'round';
        for (let i = 0; i < 160; i++) {
          const ang = hash(i * 3.3) * Math.PI * 2, r0 = R + 10 + hash(i) * 60 * e, len = (60 + hash(i * 1.7) * 380) * oCub(e) + 10;
          g.strokeStyle = i % 4 ? `rgba(255,255,255,${.85 * fade})` : `rgba(176,124,255,${fade})`; g.lineWidth = 1 + hash(i * 5) * 2.5;
          g.beginPath(); g.moveTo(ox + Math.cos(ang) * r0, oy + Math.sin(ang) * r0); g.lineTo(ox + Math.cos(ang) * (r0 + len), oy + Math.sin(ang) * (r0 + len)); g.stroke();
        }
      });
      break; }
    case 'iris': { // soft iris: B blooms from `at` inside a blurred ring with a pink/blue fringe
      const [ox, oy] = tr.at || [960, 540], R = lerp(0, 1400, Math.pow(seg(k, 0, .9), 1.7)) * S, cx = ox * S, cy = oy * S;
      put(a);
      if (R > 0) {
        masked(b, (c) => { const gr = c.createRadialGradient(cx, cy, 0, cx, cy, R); gr.addColorStop(0, '#000'); gr.addColorStop(.78, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); });
        const fr = M.createRadialGradient(cx, cy, R * .7, cx, cy, R * 1.05), f = 1 - seg(k, .75, 1);
        fr.addColorStop(0, 'rgba(0,0,0,0)'); fr.addColorStop(.55, `rgba(96,165,250,${.45 * f})`); fr.addColorStop(.75, `rgba(244,114,182,${.55 * f})`); fr.addColorStop(.9, `rgba(176,124,255,${.4 * f})`); fr.addColorStop(1, 'rgba(0,0,0,0)');
        M.save(); M.globalCompositeOperation = 'lighter'; M.fillStyle = fr; M.fillRect(0, 0, W, H); M.restore();
      }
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

const TSND = { dot: 'dotgrow', fade: 'swell', defocus: 'swell', whip: 'whip', tiltUp: 'whoosh', zoomThrough: 'tunnel', glare: 'glare', glitch: 'glitch',
  slit: 'glare', ink: 'swell', smear: 'whip', slices: 'glitch', hue: 'swell', flash: 'glitch', leak: 'glare', blocks: 'glitch', radial: 'tunnel', iris: 'dotgrow' };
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
