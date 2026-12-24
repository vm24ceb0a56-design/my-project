// Small interface parts shared by the shop, the thread panel and the product page.
import { g, cl, seg, lerp, lin, rr, line } from './kit.js';
import { rgb } from './type.js';
export const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], cl(k)));
// red arrow with a white sticker edge; the tip is at (x, y); r turns it around the tip
export function cursor(x, y, s = 1, r = 0, a = 1) {
  if (a <= .01) return; const P = [[4, 3], [91, 31], [53, 42], [47, 82]];
  const shape = () => { g.beginPath(); P.forEach(([u, v], i) => (i ? g.lineTo(u, v) : g.moveTo(u, v))); g.closePath(); };
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(r); g.scale(s, s); g.lineJoin = 'round';
  const m = g.getTransform(), k = Math.hypot(m.a, m.b);
  g.save(); g.shadowColor = 'rgba(40,10,5,.42)'; g.shadowBlur = 10 * k; g.shadowOffsetX = 3 * k; g.shadowOffsetY = 9 * k; shape(); g.lineWidth = 9; g.strokeStyle = '#fff'; g.stroke(); g.restore();
  shape(); g.strokeStyle = '#efe6e2'; g.lineWidth = 9.6; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 8; g.stroke();
  shape(); g.save(); g.clip(); g.fillStyle = lin(0, 0, 60, 50, [0, '#ff8f78'], [.35, '#f45232'], [1, '#dc1c0a']); g.fillRect(-5, -5, 110, 100);
  g.beginPath(); g.moveTo(2, 0); g.lineTo(95, 30); g.lineTo(53, 42); g.closePath(); g.fillStyle = lin(40, 12, 46, 36, [0, 'rgba(255,150,120,.75)'], [.5, 'rgba(240,70,40,.35)'], [1, 'rgba(190,10,0,.5)']); g.fill();
  g.beginPath(); g.moveTo(0, 0); g.lineTo(47, 86); g.lineTo(53, 42); g.closePath(); g.fillStyle = lin(24, 40, 50, 34, [0, 'rgba(250,80,55,.55)'], [1, 'rgba(180,8,0,.35)']); g.fill(); g.restore();
  g.restore();
}
export function ring(x, y, f, f0, c = [232, 82, 40], R = 48) { // click ring with little ticks, opens over 4 frames
  const u = f - f0; if (u < 0 || u > 4.6) return; const r = lerp(R * .25, R, 1 - (1 - cl(u / 4)) ** 2), a = 1 - seg(u, 1.4, 4.4);
  g.strokeStyle = rgb(c, a); g.lineWidth = lerp(3.4, 1.2, cl(u / 4)); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
  for (let i = 0; i < 3; i++) { const q = Math.PI * (1 + i * .25) - .1, b = r + 5, e = r + 5 + 12 * (1 - u / 5); line(x + Math.cos(q) * b, y + Math.sin(q) * b, x + Math.cos(q) * e, y + Math.sin(q) * e, rgb(c, a), 2.4); }
}
export function check(x, y, s, c = '#fff', w = .13, k = 1) { if (s <= 0 || k <= 0) return; g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-.42, .04); const q = cl(k / .35); g.lineTo(lerp(-.42, -.12, q), lerp(.04, .32, q)); if (k > .35) { const p = (k - .35) / .65; g.lineTo(lerp(-.12, .44, p), lerp(.32, -.32, p)); } g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = c; g.stroke(); g.restore(); }
export function plus(x, y, s, c, w = 1.8, r = 0) { g.save(); g.translate(x, y); g.rotate(r); line(-s, 0, s, 0, c, w); line(0, -s, 0, s, c, w); g.restore(); }
// a small shop seen from the front: striped awning with a scalloped edge over a door; unit height, centred
export function storefront(x, y, s, c = '#1a1a1c', { awning = c, hole = '#fbfaf8' } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = c; rr(-.4, -.12, .8, .6, .05); g.fill();
  g.fillStyle = hole; rr(-.13, .13, .26, .36, .04); g.fill();
  g.beginPath(); g.moveTo(-.37, -.48); g.lineTo(.37, -.48); g.lineTo(.5, -.1); for (let i = 0; i < 4; i++) g.arc(.375 - i * .25, -.1, .125, 0, Math.PI); g.closePath(); g.fillStyle = awning; g.fill();
  g.lineWidth = .045; g.strokeStyle = hole; g.lineJoin = 'round'; g.stroke(); for (const k of [-1, 0, 1]) line(k * .185, -.46, k * .25, -.1, hole, .045); g.restore();
}
const TH = { white: [250, 249, 243], orange: [240, 74, 14], blue: [36, 50, 120], green: [142, 206, 104] };
export function spool(name, x, y, s = 1, r = 0) { // (x, y) = middle of the foot; 82 wide, about 130 high at s = 1
  if (s <= .02) return; const h = name === 'white' ? 126 : 112, c = TH[name], w = 41;
  g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s);
  g.save(); g.filter = 'blur(7px)'; g.fillStyle = 'rgba(60,55,50,.42)'; g.beginPath(); g.ellipse(2, 12, 42, 11, 0, 0, 7); g.fill(); g.restore();
  g.beginPath(); g.moveTo(-45, 4); g.quadraticCurveTo(-46, -4, -40, -8); g.quadraticCurveTo(0, -22, 40, -8); g.quadraticCurveTo(46, -4, 45, 4); g.quadraticCurveTo(0, -12, -45, 4); g.fillStyle = lin(-45, 0, 45, 0, [0, '#cfccc6'], [.25, '#fff'], [.7, '#f1efeb'], [1, '#b7b3ac']); g.fill();
  const body = () => { g.beginPath(); g.moveTo(-w, -6); g.lineTo(-w, -h + 6); g.quadraticCurveTo(0, -h - 7, w, -h + 6); g.lineTo(w, -6); g.quadraticCurveTo(0, -19, -w, -6); g.closePath(); };
  body(); g.fillStyle = rgb(c); g.fill(); g.save(); body(); g.clip();
  for (let v = -h - 6; v < 0; v += 2.6) { g.beginPath(); g.moveTo(-w, v + 6); g.quadraticCurveTo(0, v - 7, w, v + 6); g.strokeStyle = name === 'white' ? 'rgba(150,145,130,.28)' : 'rgba(0,0,0,.1)'; g.lineWidth = .8; g.stroke(); }
  g.fillStyle = lin(-w, 0, w, 0, [0, name === 'white' ? 'rgba(90,85,70,.3)' : 'rgba(0,0,0,.34)'], [.1, name === 'white' ? 'rgba(90,85,70,.06)' : 'rgba(0,0,0,.1)'], [.3, 'rgba(255,255,255,.1)'], [.55, 'rgba(255,255,255,0)'], [.84, name === 'white' ? 'rgba(90,85,70,.12)' : 'rgba(0,0,0,.08)'], [.9, 'rgba(255,255,255,.42)'], [.94, 'rgba(0,0,0,.25)'], [1, name === 'white' ? 'rgba(80,76,60,.42)' : 'rgba(0,0,0,.5)']); g.fillRect(-50, -h - 10, 100, h + 10); g.restore();
  g.beginPath(); g.moveTo(-43, -h + 9); g.lineTo(-44, -h + 1); g.quadraticCurveTo(0, -h - 14, 44, -h + 1); g.lineTo(43, -h + 9); g.quadraticCurveTo(0, -h - 6, -43, -h + 9); g.fillStyle = 'rgba(244,242,238,.96)'; g.fill(); g.strokeStyle = 'rgba(170,165,158,.55)'; g.lineWidth = .8; g.stroke();
  g.restore();
}
export const pill = (cx, cy, w, h, c) => { rr(cx - w / 2, cy - h / 2, w, h, Math.min(w, h) / 2); g.fillStyle = c; g.fill(); };
export const soft = (blur, y, a, fn) => { const m = g.getTransform(), k = Math.hypot(m.a, m.b); g.save(); g.shadowColor = `rgba(50,42,38,${a})`; g.shadowBlur = blur * k; g.shadowOffsetY = y * k; fn(); g.restore(); };
