// Frames 131-181: the swing tag on red twill, wiped in from the right and pushed out at the top.
import { g, key, key2, seg, lin, rad, rr, hash } from './kit.js';
import { css } from './grade.js';
import { RED } from './meshes.js';
import { meshCanvas, twill, paperGrain, weave } from './cloth.js';
import { curve } from './type.js';
const TAG = [[131, 1900, -60, 1.36, 22], [132, 1790, -30, 1.36, 22], [133, 1640, 10, 1.36, 23], [134, 1372, 58, 1.36, 24], [135, 1130, 110, 1.36, 22.2], [136, 952, 154, 1.38, 20.2], [137, 796, 194, 1.367, 17.6], [138, 658, 228, 1.32, 14.8], [139, 550, 254, 1.29, 11.2], [140, 462, 274, 1.25, 8.6], [141, 392, 288, 1.19, 5.8], [142, 338, 298, 1.14, 3.8], [143, 306, 302, 1.115, 2.9], [144, 286, 304, 1.1, 2.7], [146, 264, 308, 1.065, 3.6], [148, 252, 312, 1.04, 5.1], [151, 248, 314, 1.02, 7], [153, 249, 316, 1.012, 6.9], [155, 254, 318, 1.008, 6.1], [158, 263, 319, 1.002, 3.7], [160, 267, 318, 1, 2.7], [162, 269, 316, 1, 1.8], [164, 270, 314, 1.004, 1.3], [167, 269, 310, 1.018, 1.6], [168, 267, 300, 1.025, 2], [169, 261, 280, 1.032, 2.7], [170, 252, 250, 1.037, 3.6], [171, 242, 200, 1.045, 5.2], [172, 224, 124, 1.055, 7.4], [173, 198, 24, 1.07, 10], [174, 180, -112, 1.08, 13.6], [175, 168, -257, 1.09, 17], [176, 150, -430, 1.1, 20], [177, 130, -640, 1.1, 22]];
const BACK = [[134, 0], [138, 1], [140, 2], [142, 3.6], [144, 6], [148, 8], [151, 4.8], [155, 2.4], [160, 1.9], [167, 2.2], [170, 2.1], [174, .8]];
const cloth = meshCanvas(RED);
export function redCloth(dx = 0, dy = 0, s = 1) {
  g.save(); g.translate(dx, dy); g.scale(s, s); g.imageSmoothingQuality = 'high'; g.drawImage(cloth, -130, -60, 1700, 956); weave(twill(), .55, -130, -60, 1700, 956, .72); g.restore();
}
function cord(ex, ey, off) {
  const P = curve([[0, 2], [-56, -4], [-100, -22 + off * .5], [-150, -58 + off], [-220, -84 + off * 1.3], [-330, -106 + off], [-600, -146 + off * .6], [-1000, -196 + off]], 26).map(([x, y]) => [ex + x, ey + y]);
  const trace = (dx, dy) => { g.beginPath(); P.forEach(([x, y]) => g.lineTo(x + dx, y + dy)); };
  g.lineCap = 'round'; g.save(); g.filter = 'blur(6px)'; trace(8, 20); g.strokeStyle = 'rgba(20,4,2,.42)'; g.lineWidth = 12; g.stroke(); g.restore();
  trace(0, 0); g.strokeStyle = '#1d110d'; g.lineWidth = 9.5; g.stroke();
  let acc = 0; // the two plies of the braid catch the light in turn
  for (let i = 1; i < P.length; i++) {
    const [x0, y0] = P[i - 1], [x1, y1] = P[i], l = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / l, uy = (y1 - y0) / l;
    for (let s = 6 - acc; s < l; s += 6) { const x = x0 + ux * s, y = y0 + uy * s; if (x < -20 || x > 1300) continue; g.beginPath(); g.moveTo(x - uy * 3.6 - ux * 2.4, y + ux * 3.6 - uy * 2.4); g.lineTo(x + uy * 2.4 + ux * 2.4, y - ux * 2.4 + uy * 2.4); g.strokeStyle = hash(i * 3 + s) > .4 ? 'rgba(118,88,72,.85)' : 'rgba(84,60,50,.9)'; g.lineWidth = 1.7; g.stroke(); }
    acc = (acc + l) % 6;
  }
}
const FACE = [-108, -229, 953, 458];
function tag(f) {
  const [x, y, s, r] = key2(f, TAG), a = r * Math.PI / 180, dim = 1 - seg(f, 137.5, 141.5);
  g.save(); g.translate(x, y); g.scale(s, s); // soft shadow on the cloth, then the black second tag, then the printed one
  g.save(); g.rotate(a); g.filter = 'blur(34px)'; g.fillStyle = `rgba(60,4,0,${.12 + .5 * seg(f, 137, 143)})`; rr(FACE[0] - 40, FACE[1] + 90, 960, 440, 40); g.fill(); g.restore();
  g.save(); g.globalAlpha *= seg(f, 137, 139.5); g.rotate(a + key(f, BACK) * Math.PI / 180); g.translate(4, 12); rr(...FACE, 18); g.fillStyle = lin(0, -200, 200, 260, [0, '#1c1412'], [1, '#0b0605']); g.fill(); g.restore();
  g.rotate(a);
  g.save(); g.shadowColor = 'rgba(30,2,0,.6)'; g.shadowBlur = 22; g.shadowOffsetX = -3; g.shadowOffsetY = 9; rr(...FACE, 18); g.fillStyle = lin(-108, 0, 845, 60, [0, '#ddd0c2'], [.12, '#f4ebde'], [.42, '#f2e8db'], [.7, '#e8d9ca'], [.86, '#dcbda5'], [1, '#d8b49a']); g.fill(); g.restore();
  g.save(); rr(...FACE, 18); g.clip();
  g.save(); g.globalAlpha *= .15 + .85 * seg(f, 135.5, 141); g.translate(-70, 230); g.scale(1, .95); g.fillStyle = rad(0, 0, 330, [0, 'rgba(92,80,74,.72)'], [.45, 'rgba(110,98,90,.42)'], [1, 'rgba(120,108,100,0)']); g.fillRect(-400, -420, 900, 700); g.restore();
  g.fillStyle = lin(200, -230, 560, 230, [0, 'rgba(120,90,70,0)'], [.55, 'rgba(150,118,96,.05)'], [1, 'rgba(120,92,76,.16)']); g.fillRect(...FACE);
  if (dim > 0) { const q = key(f, [[136, 120], [138, 260], [140, 620]]); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(222,200,184,${dim * .45})`; g.fillRect(...FACE); g.fillStyle = rad(q, 60, 260, [0, `rgba(150,122,106,${dim * .22})`], [1, 'rgba(120,96,84,0)']); g.fillRect(...FACE); g.globalCompositeOperation = 'source-over'; }
  weave(paperGrain(), .55, ...FACE, .8); g.restore();
  g.save(); g.lineWidth = 1.4; rr(FACE[0] + .7, FACE[1] + .7, FACE[2] - 1.4, FACE[3] - 1.4, 17); g.strokeStyle = 'rgba(255,250,242,.6)'; g.stroke(); g.restore();
  g.font = '98px "Krona One"'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#090a12'; g.fillText('LOAFMOTH', 58, 38);
  // eyelet
  g.beginPath(); g.arc(0, 0, 21, 0, 7); g.fillStyle = '#5a0a02'; g.fill(); g.fillStyle = rad(6, 8, 20, [0, f < 144 ? '#ff4a26' : '#9c1a08'], [1, 'rgba(70,6,0,.9)']); g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill();
  for (const [R, w, c] of [[21, 5, lin(-20, -20, 20, 20, [0, '#fbf6ef'], [.3, '#6d625c'], [.5, '#d8cec6'], [.75, '#3e3632'], [1, '#e9e1da'])], [23.6, 1.2, '#3a312d'], [18.4, 1, '#2c2220']]) { g.beginPath(); g.arc(0, 0, R, 0, 7); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
  g.restore();
  g.save(); g.translate(x, y); g.scale(s, s); if (f > 134.4) { g.globalAlpha *= seg(f, 134.4, 135); cord(0, 0, 14); cord(0, 0, -2); } g.restore();
}
const EXIT = [[168, 730], [170, 716], [171, 688], [172, 652], [173, 606], [174, 552], [175, 490], [176, 412], [177, 320], [178, 241], [179, 158], [180, 90], [181, 34], [182, -8], [183, -30]];
export function tagScene(f, under) { // under() paints what the scene covers
  if (f < 136) under(); else if (f > 168) under();
  g.save();
  if (f < 135.4) { const t = key(f, [[130.4, 1290], [131, 1085], [132, 728], [133, 292], [134, -110], [135.4, -700]]); g.beginPath(); g.moveTo(t, 0); g.lineTo(1400, 0); g.lineTo(1400, 740); g.lineTo(t + 329, 740); g.closePath(); g.clip(); }
  let up = 0;
  if (f > 168) { const y = key(f, EXIT); up = y - 730; g.beginPath(); g.moveTo(-10, -10); g.lineTo(1300, -10); g.lineTo(1300, y - 8); g.lineTo(-10, y + 8); g.closePath(); g.clip(); }
  redCloth(key(f, [[131, 160], [134, 90], [140, 20], [146, 0], [180, -6]]), up * .55);
  const flat = 1 - seg(f, 135, 143); if (flat > 0) { g.save(); g.globalAlpha *= flat * .86; g.fillStyle = css(216, 62, 8); g.fillRect(-10, -10, 1300, 740); g.restore(); }
  tag(f);
  if (f < 135.4) { const t = key(f, [[130.4, 1290], [131, 1085], [132, 728], [133, 292], [134, -110], [135.4, -700]]); g.save(); g.transform(1, 0, .4446, 1, t, 0); g.fillStyle = lin(0, 0, 130, 0, [0, 'rgba(18,2,0,.95)'], [.35, 'rgba(60,6,0,.6)'], [1, 'rgba(120,10,0,0)']); g.fillRect(0, -10, 140, 760); g.restore(); }
  g.restore();
  if (f > 168 && f < 182.6) { const y = key(f, EXIT); g.fillStyle = lin(0, y, 0, y + 16, [0, 'rgba(90,60,50,.35)'], [1, 'rgba(120,90,80,0)']); g.save(); g.transform(1, -.0125, 0, 1, 0, 8); g.fillRect(-10, y, 1310, 16); g.restore(); }
}

