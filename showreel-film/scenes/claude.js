// Frames 303-335: the Claude lockup on white, the mark as a cloud of orange dots over smoldering smoke, then the prompt box.
import { clamp, lerp, seg, smooth, hash, track, layer, font, rr } from '../kit.js';
import { context } from '../lib/smoke/gl.js';
import { Smoke, camera, maskFrom } from '../lib/smoke/smoke.js';
import { Stage } from '../lib/smoke/stage.js';

const ORANGE = '#d97757', DOT = '#ff8a4a', HOT = '#ffb27a', FONT = "'Inter Tight', sans-serif", SERIF = "'Source Serif', serif";
const DOTS = 1500, MARK = 24, TEXT = 'build software that can fix itself...';
let mark, dots, fx;

const drawMark = (g, x, y, size, turn = 0) => { g.save(); g.translate(x, y); g.rotate(turn); g.scale(size / MARK, size / MARK); g.translate(-MARK / 2, -MARK / 2); g.fill(mark); g.restore(); };
const glowAt = (g, x, y, r, color, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); [[0, 1], [.25, .52], [.5, .2], [.75, .05], [1, 0]].forEach(([s, k]) => q.addColorStop(s, `rgba(${color},${a * k})`)); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); };

// Points spread evenly inside the mark, a few straying over the edge like in the original
function scatter() {
  const n = 480, p = layer(n, n); p.fillStyle = '#fff'; drawMark(p, n / 2, n / 2, n * .96); const px = p.getImageData(0, 0, n, n).data, list = [];
  for (let i = 0; list.length < DOTS && i < DOTS * 40; i++) {
    const x = hash(i, 1), y = hash(i, 2); if (px[(Math.floor(y * n) * n + Math.floor(x * n)) * 4 + 3] < 128) continue;
    const a = hash(i, 3) * Math.PI * 2, stray = .004 + .028 * hash(i, 4) ** 3;
    list.push({ x: x - .5 + Math.cos(a) * stray, y: y - .5 + Math.sin(a) * stray, r: 3.6 + 1.5 * hash(i, 5), phase: hash(i, 6) * Math.PI * 2, heat: hash(i, 7) });
  }
  return list;
}

function smolder() {
  const c = Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 }), gl = context(c), stage = new Stage(gl, 1920, 1080), smoke = new Smoke(gl, { width: 864, height: 486, quality: 'normal', seed: 4 });
  smoke.mask(maskFrom((x, w, h) => drawMark(x, w / 2, h / 2, h * .96), 640, 640), [0, 0, 1.02, 1.02]);
  return { c, gl, stage, smoke };
}

async function load() {
  await Promise.all([font('Inter Tight', 'fonts/inter-tight-latin-wght-normal.woff2'), font('Source Serif', 'fonts/SourceSerif4-400.woff2', '400')]);
  const svg = await (await fetch('img/claude.svg')).text(); mark = new Path2D(/ d="([^"]+)"/.exec(svg)[1]);
  dots = scatter(); fx = smolder();
}

function lockup(g, cx, scale, markFill, textFill) {
  const px = 98 * scale, size = 128 * scale, gap = 22 * scale; g.font = `400 ${px}px ${SERIF}`; g.letterSpacing = `${-px * .02}px`; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const x = cx - (size + gap + g.measureText('Claude').width) / 2; g.fillStyle = markFill; drawMark(g, x + size / 2, 357, size); const at = { x: x + size / 2, size };
  g.fillStyle = textFill; g.fillText('Claude', x + size + gap, 357 + px * .335); g.letterSpacing = '0px'; return at;
}

function onWhite(g, f) {
  g.fillStyle = '#fff'; g.fillRect(0, 0, 1280, 720);
  g.save(); g.translate(0, 740); g.scale(1, .62); glowAt(g, 860, 0, 560, '250,200,146', .95); glowAt(g, 430, 0, 500, '222,92,44', 1); g.restore();
  const q = g.createLinearGradient(0, 0, 0, MARK); // in the mark's own units
  q.addColorStop(0, '#f3bb98'); q.addColorStop(.5, ORANGE); q.addColorStop(1, '#c9552f');
  lockup(g, 620, track([[303, 1], [305, .93]], f), q, '#111');
  g.fillStyle = `rgba(0,0,0,${track([[303, 0], [304, .22], [305, .62]], f)})`; g.fillRect(0, 0, 1280, 720);
}

function inDots(g, f) {
  const k = (f - 305) / 13, t = k * 1.85, size = lerp(735, 672, smooth(k) * .35 + k * .65), { c, gl, stage, smoke } = fx, cam = camera({ zoom: lerp(1.06, 1, k), yaw: lerp(-.1, .06, k) });
  const out = smoke.render(t + 2.4, { shape: 'mask', palette: 'ember', light: lerp(-70, 40, k), front: .2, density: 80, swirl: .3, scale: .7, rough: .5, detail: .3, rise: .12, ragged: .45, plump: .03, camera: cam });
  stage.begin({ low: [.0008, .0004, .0003], high: [.006, .002, .001], glow: [1, .3, .08], lamp: [-.32, 0, .5, .05] }); stage.smoke(out, { power: .5 }); stage.onto();
  stage.embers(t + 1, cam, { amount: .9, rise: .42, hot: [2.6, 1.1, .22], cool: [1.1, .12, .01] }); stage.end({ frame: Math.round(f * 2.5) }); gl.finish();
  g.drawImage(c, 0, 0, 1280, 720);
  g.save(); g.globalCompositeOperation = 'lighter'; glowAt(g, 640, 360, 520, '150,52,14', .3);
  const soft = layer(480, 270); soft.scale(.375, .375); soft.fillStyle = DOT;
  const place = dots.map((d) => { const w = 2.4 * Math.sin(t * 1.9 + d.phase), v = 2.4 * Math.cos(t * 1.5 + d.phase * 1.7); return [640 + d.x * size + w, 360 + d.y * size + v, d.r * size / 735, d]; });
  for (const [x, y, r] of place) { soft.beginPath(); soft.arc(x, y, r * 1.3, 0, 7); soft.fill(); }
  g.filter = 'blur(14px)'; g.globalAlpha = .75; g.drawImage(soft.c, 0, 0, 1280, 720); g.restore();
  for (const [x, y, r, d] of place) { const flick = .5 + .5 * Math.sin(t * 3 + d.phase * 3); g.fillStyle = d.heat > .8 ? HOT : d.heat < .22 ? '#ee6a2c' : DOT; g.globalAlpha = .82 + .18 * flick; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.globalAlpha = 1; const scale = lerp(.87, .8, k), dim = g.createRadialGradient(640, 357, 60, 640, 357, 330); dim.addColorStop(0, 'rgba(10,3,1,.66)'); dim.addColorStop(.6, 'rgba(10,3,1,.4)'); dim.addColorStop(1, 'rgba(10,3,1,0)');
  g.save(); g.translate(0, 357); g.scale(1, .42); g.translate(0, -357); g.fillStyle = dim; g.fillRect(300, 0, 680, 720); g.restore();
  g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 26; const at = lockup(g, 640, scale, HOT, '#fff'); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; glowAt(g, at.x, 357, 190, '255,92,26', .55); g.restore(); g.fillStyle = '#ffa365'; drawMark(g, at.x, 357, at.size);
}

function icon(g, kind, x, y, s) {
  g.save(); g.translate(x, y); g.beginPath();
  if (kind === 'plus') { g.moveTo(-s, 0); g.lineTo(s, 0); g.moveTo(0, -s); g.lineTo(0, s); }
  if (kind === 'globe') { g.arc(0, 0, s, 0, 7); g.moveTo(s * .45, 0); g.ellipse(0, 0, s * .45, s, 0, 0, 7); g.moveTo(-s, 0); g.lineTo(s, 0); }
  if (kind === 'bulb') { g.arc(0, -s * .15, s * .6, 2.3, 7.1); g.lineTo(s * .28, s * .75); g.lineTo(-s * .28, s * .75); g.closePath(); for (const a of [-2.75, -2.15, -1.57, -1, -.4]) { g.moveTo(Math.cos(a) * s * .9, Math.sin(a) * s * .9 - s * .15); g.lineTo(Math.cos(a) * s * 1.2, Math.sin(a) * s * 1.2 - s * .15); } }
  if (kind === 'mic') { g.roundRect(-s * .36, -s, s * .72, s * 1.25, s * .36); g.moveTo(-s * .68, -s * .1); g.arc(0, -s * .1, s * .68, Math.PI, 0, true); g.moveTo(0, s * .6); g.lineTo(0, s); g.moveTo(-s * .4, s); g.lineTo(s * .4, s); }
  if (kind === 'up') { g.moveTo(0, s); g.lineTo(0, -s); g.moveTo(-s * .5, -s * .5); g.lineTo(0, -s); g.lineTo(s * .5, -s * .5); }
  g.stroke(); if (kind === 'dots') { g.fillStyle = g.strokeStyle; for (const d of [-1, 0, 1]) { g.beginPath(); g.arc(d * s * .7, 0, s * .16, 0, 7); g.fill(); } } g.restore();
}

// The newest letters are orange light; they cool to white as the cursor moves on
function letters(g, n, head) {
  const count = Math.round(n), widths = (i) => g.measureText(TEXT.slice(0, i)).width; g.save(); g.font = `400 35px ${FONT}`; g.letterSpacing = '-.6px'; g.textBaseline = 'middle';
  for (let i = 0; i < count; i++) {
    const hot = clamp(1 - (n - i - 5) / 5), x = 230 + widths(i); g.shadowColor = `rgba(255,98,28,${hot})`; g.shadowBlur = 24 * hot;
    g.fillStyle = `rgb(255,${lerp(248, 158, hot)},${lerp(244, 96, hot)})`; for (let k = hot > .3 ? 2 : 1; k > 0; k--) g.fillText(TEXT[i], x, 336);
  }
  g.fillStyle = '#ffa05e'; g.shadowColor = '#ff621c'; g.shadowBlur = 22; for (let k = 0; k < 2; k++) g.fillRect(head + 4, 315, 3, 42); g.restore();
}

const LETTERS = [[318, 0], [319, 2], [320, 3], [322, 6], [324, 12], [326, 17], [328, 24], [330, 28], [332, 33], [333, 35], [334, 36], [336, 37]];
function prompt(g, f) {
  const n = track(LETTERS, f), k = seg(f, 318, 336); g.fillStyle = '#000'; g.fillRect(0, 0, 1280, 720); g.font = `400 35px ${FONT}`; g.letterSpacing = '-.6px';
  const head = 230 + g.measureText(TEXT.slice(0, Math.round(n))).width; g.letterSpacing = '0px'; g.save(); g.globalCompositeOperation = 'lighter';
  glowAt(g, 1330, -10, 330, '150,58,14', .8); glowAt(g, 1370, 720, 330, '130,48,10', .62); glowAt(g, -60, -10, 240, '110,42,10', .5); glowAt(g, 640, 360, 470, '30,26,24', .75); glowAt(g, head, 330, 330, '120,52,20', .42); g.restore();
  g.save(); rr(g, 187, 285, 863, 174, 26); const q = g.createLinearGradient(187, 0, 1050, 0); q.addColorStop(0, 'rgba(26,24,23,.55)'); q.addColorStop(1, 'rgba(30,28,27,.8)'); g.fillStyle = q; g.fill(); g.clip(); g.globalCompositeOperation = 'lighter'; glowAt(g, head, 337, 170, '170,70,24', .5); g.restore();
  g.save(); g.strokeStyle = 'rgba(255,255,255,.2)'; g.fillStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1; rr(g, 201, 402, 310, 50, 13); g.fill(); g.stroke();
  for (const [x, w] of [[210, 35], [249, 127], [381, 75], [466, 36]]) { rr(g, x, 410, w, 34, 11); g.fillStyle = 'rgba(255,255,255,.07)'; g.fill(); }
  g.strokeStyle = g.fillStyle = 'rgba(214,208,204,.72)'; g.lineWidth = 1.5; icon(g, 'plus', 227, 427, 7); icon(g, 'globe', 263, 427, 9); icon(g, 'bulb', 398, 427, 8.5); icon(g, 'dots', 484, 427, 9);
  g.fillStyle = 'rgba(214,208,204,.72)'; g.font = `300 18px ${FONT}`; g.textBaseline = 'middle'; g.fillText('Research', 280, 427.5); g.fillText('Think', 411, 427.5);
  for (const [x, kind] of [[908, 'mic'], [981, 'up']]) { g.beginPath(); g.arc(x, 418, 28, 0, 7); g.fillStyle = '#2b2927'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2.1; icon(g, kind, x, 418, 16); } g.restore();
  letters(g, n, head);
  g.fillStyle = `rgba(0,0,0,${.25 * (1 - smooth(clamp(k * 9)))})`; g.fillRect(0, 0, 1280, 720);
}

export const scenes = [{ from: 303, to: 305, load, draw: onWhite }, { from: 305, to: 318, draw: inDots }, { from: 318, to: 336, draw: prompt }];
