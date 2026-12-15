// Timeline + transition compositor. Each scene draws into its own canvas; transitions blend two of them.
import { setCtx, cl, seg, lerp, oCub, ioCub, hash } from './lib.js';
import { SCENES1 } from './scenes1.js';
import { SCENES2 } from './scenes2.js';

const SC = [...SCENES1, ...SCENES2];
const W = innerWidth || 1920, H = innerHeight || 1080, S = W / 1920;
const START = []; let acc = 0; for (const s of SC) { START.push(acc); acc += s.dur; }
window.DUR = acc;

const out = document.getElementById('c'); out.width = W; out.height = H;
const M = out.getContext('2d');
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const A = mk(), B = mk();

function drawScene(i, u, cv) {
  const c = cv.getContext('2d'); setCtx(c);
  c.setTransform(S, 0, 0, S, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.globalCompositeOperation = 'source-over';
  c.save(); SC[i].draw(u); c.restore();
  return cv;
}
function put(cv, { x = 0, y = 0, s = 1, a = 1, blur = 0, filter = '' } = {}) {
  if (a <= 0) return;
  M.save(); M.globalAlpha = a; M.filter = (blur > .3 ? `blur(${blur * S}px) ` : '') + filter || 'none';
  M.translate(W / 2 + x * S, H / 2 + y * S); M.scale(s, s); M.drawImage(cv, -W / 2, -H / 2); M.restore();
}
function rectTo(cv, r, a = 1) { // draw a full frame squeezed into rect r (1920 space)
  M.save(); M.globalAlpha = a; M.drawImage(cv, r[0] * S, r[1] * S, r[2] * S, r[3] * S); M.restore();
}
const lerpRect = (r, e) => [lerp(r[0], 0, e), lerp(r[1], 0, e), lerp(r[2], 1920, e), lerp(r[3], 1080, e)];

function transition(type, k, a, b, tr, t) {
  const e = ioCub(k), pk = Math.sin(Math.PI * k);
  switch (type) {
    case 'zoom': put(a, { s: lerp(1, 1.55, e), a: 1 - seg(k, .25, .7), blur: e * 12 }); put(b, { s: lerp(.82, 1, oCub(seg(k, .3, 1))), a: seg(k, .3, .75), blur: (1 - seg(k, .3, 1)) * 10 }); break;
    case 'whip': for (let j = -3; j <= 3; j++) { const o = j * pk * 26; put(a, { x: -e * 1920 + o, a: j ? .16 : 1 }); put(b, { x: (1 - e) * 1920 + o, a: j ? .16 : 1 }); } break;
    case 'flash': put(k < .5 ? a : b, { s: k < .5 ? lerp(1, 1.06, k * 2) : lerp(1.06, 1, (k - .5) * 2) });
      M.fillStyle = `rgba(250,248,255,${Math.pow(pk, 3) * .95})`; M.fillRect(0, 0, W, H);
      M.fillStyle = `rgba(124,58,237,${Math.pow(pk, 6) * .25})`; M.fillRect(0, 0, W, H); break;
    case 'blur': put(a, { a: 1, blur: e * 18 }); put(b, { a: e, blur: (1 - e) * 18 }); break;
    case 'push': put(a, { y: -e * 320, a: 1 - seg(k, .2, .7), s: lerp(1, .96, e) }); put(b, { y: (1 - e) * 320, a: seg(k, .3, .8), s: lerp(1.04, 1, e) }); break;
    case 'glitch': {
      const base = k < .5 ? a : b, i = pk;
      put(base, { x: -14 * i, a: .5 * i, filter: 'hue-rotate(80deg) saturate(2)' }); put(base, { x: 14 * i, a: .5 * i, filter: 'hue-rotate(-80deg) saturate(2)' });
      put(base, { a: 1 - .35 * i });
      for (let j = 0; j < 14; j++) { const r = hash(j + Math.floor(t * 60) * 13); if (r > i) continue; const sy = hash(j * 7 + Math.floor(t * 60)) * H, sh = 8 + hash(j * 3) * 60 * S; M.drawImage(base, 0, sy, W, sh, (hash(j + 5 + Math.floor(t * 60)) - .5) * 160 * S * i, sy, W, sh); }
      break;
    }
    case 'paper': put(a, { s: lerp(1, .97, e) }); M.fillStyle = `rgba(30,15,60,${.18 * e})`; M.fillRect(0, 0, W, H);
      { const y = (1 - e) * 1080; const sh = M.createLinearGradient(0, (y - 60) * S, 0, y * S); sh.addColorStop(0, 'rgba(30,15,60,0)'); sh.addColorStop(1, 'rgba(30,15,60,.25)'); M.fillStyle = sh; M.fillRect(0, (y - 60) * S, W, 60 * S); put(b, { y: y }); } break;
    case 'paperOut': put(b, { s: lerp(.97, 1, e) }); M.fillStyle = `rgba(30,15,60,${.18 * (1 - e)})`; M.fillRect(0, 0, W, H);
      { const y = e * 1080; put(a, { y }); const sh = M.createLinearGradient(0, (y - 60) * S, 0, y * S); sh.addColorStop(0, 'rgba(30,15,60,0)'); sh.addColorStop(1, 'rgba(30,15,60,.22)'); M.fillStyle = sh; M.fillRect(0, (y - 60) * S, W, 60 * S); } break;
    case 'iris': { put(a, { s: lerp(1, 1.1, e), a: 1 - seg(k, .5, 1) }); const r = lerpRect(tr.rect, e); M.save(); M.beginPath(); M.roundRect(r[0] * S, r[1] * S, r[2] * S, r[3] * S, 14 * (1 - e) * S); M.clip(); rectTo(b, r); M.restore(); break; }
    case 'collapse': { put(b, { s: lerp(1.08, 1, e) }); const r = lerpRect(tr.rect, 1 - e); M.save(); M.beginPath(); M.roundRect(r[0] * S, r[1] * S, r[2] * S, r[3] * S, 14 * e * S); M.clip(); rectTo(a, r, 1 - seg(k, .65, 1)); M.restore(); break; }
    default: put(k < .5 ? a : b);
  }
}

window.render = (t) => {
  M.setTransform(1, 0, 0, 1, 0, 0); M.filter = 'none'; M.globalAlpha = 1; M.globalCompositeOperation = 'source-over';
  let i = SC.length - 1; while (i > 0 && t < START[i]) i--;
  // inside a transition window around a boundary?
  for (const j of [i, i - 1]) {
    if (j < 0 || j >= SC.length - 1 || !SC[j].trans) continue;
    const b = START[j + 1], h = SC[j].trans.h;
    if (t >= b - h && t < b + h) {
      const a = drawScene(j, t - START[j], A), bb = drawScene(j + 1, t - b, B);
      M.clearRect(0, 0, W, H); transition(SC[j].trans.type, (t - (b - h)) / (2 * h), a, bb, SC[j].trans, t); return;
    }
  }
  put(drawScene(i, t - START[i], A));
};

const TSND = { zoom: 'whoosh', whip: 'whip', flash: 'flare', blur: 'swell', push: 'whoosh', glitch: 'glitch', paper: 'paper', paperOut: 'paper', iris: 'whoosh', collapse: 'whoosh' };
window.EV = SC.flatMap((s, i) => [
  ...s.ev.map(([t, type]) => ({ t: START[i] + t, type, scene: i + 1 })),
  ...(s.trans ? [{ t: START[i + 1] - s.trans.h, type: TSND[s.trans.type], scene: i + 1 }] : []),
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
