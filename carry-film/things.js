// Our own six products, drawn on a 219 x 219 card. Light comes from the top left. Nothing here is copied from a real product.
const C = 109.5;
const dark = (g, x0, y0, x1, y1) => { const f = g.createLinearGradient(x0, y0, x1, y1); f.addColorStop(0, '#444349'); f.addColorStop(.42, '#232227'); f.addColorStop(1, '#0e0d12'); return f; };
const ball = (g, x, y, r) => {
  const f = g.createRadialGradient(x - r * .28, y - r * .4, 0, x - r * .1, y - r * .1, r * 1.12);
  f.addColorStop(0, '#abacb3'); f.addColorStop(.16, '#8a8b92'); f.addColorStop(.42, '#4c4b52'); f.addColorStop(.75, '#302f35'); f.addColorStop(1, '#19181d'); return f;
};
const steel = (g, x0, y0, x1, y1) => { const f = g.createLinearGradient(x0, y0, x1, y1); f.addColorStop(0, '#f1f0f3'); f.addColorStop(.45, '#dcdbdf'); f.addColorStop(1, '#a9aab2'); return f; };
const shade = (g, y, rx, ry, a) => { g.fillStyle = `rgba(20,19,26,${a})`; g.beginPath(); g.ellipse(C, y, rx, ry, 0, 0, 7); g.fill(); };
const pill = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

/** Plum: a round glass vase with a short neck. */
function plum(g) {
  shade(g, 167.5, 44, 5, .15);
  g.fillStyle = dark(g, 88, 60, 130, 84); g.beginPath(); g.moveTo(94, 64); g.quadraticCurveTo(99, 74, 93, 84); g.lineTo(126, 84); g.quadraticCurveTo(120, 74, 125, 64); g.closePath(); g.fill();
  g.fillStyle = '#b4b5bc'; g.beginPath(); g.ellipse(C, 64, 15.6, 3.6, 0, 0, 7); g.fill();
  g.fillStyle = ball(g, C, 121, 45); g.beginPath(); g.ellipse(C, 121, 46.5, 43, 0, 0, 7); g.fill();
}
/** Luna: the product that is carried. A crescent of steel on a foot. */
function luna(g) {
  g.fillStyle = 'rgba(255,255,255,.075)'; g.beginPath(); g.ellipse(C, 167.5, 26, 4.6, 0, 0, 7); g.fill();
  g.fillStyle = '#bdbcc3'; g.fillRect(C - 5.4, 152, 10.8, 11);
  // Two arcs that meet in two points; the thin round-jointed stroke softens the tips.
  const R = 48.6, r = 38.4, dx = 7, dy = -9.6, d = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
  const a = (d * d + R * R - r * r) / (2 * d), out = Math.acos(a / R), inn = Math.acos((a - d) / r);
  g.fillStyle = steel(g, 72, 62, 146, 146); g.strokeStyle = g.fillStyle; g.lineWidth = 2.8; g.lineJoin = 'round';
  g.beginPath(); g.arc(C, 105, R, th + out, th - out + Math.PI * 2);
  g.arc(C + dx, 105 + dy, r, th - inn, th + inn, true); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#d6d5da'; pill(g, C - 23.6, 160.3, 47.2, 6.8, 3.4);
}
/** Flute: a ribbed stone jar with a pale lid. */
function flute(g) {
  shade(g, 166.4, 44, 5, .15);
  g.fillStyle = dark(g, 82, 78, 142, 150);
  g.beginPath(); g.moveTo(81, 72); g.lineTo(138, 72); g.lineTo(134.6, 158); g.quadraticCurveTo(134.4, 163, 130, 163); g.lineTo(89, 163); g.quadraticCurveTo(84.6, 163, 84.4, 158); g.closePath(); g.fill();
  g.lineCap = 'round'; g.lineWidth = 1.5;
  for (let i = 1; i < 7; i++) { const k = i / 7, x = 81 + 57 * k, b = 84.6 + 49.8 * k; g.strokeStyle = `rgba(255,255,255,${.13 - .1 * k})`; g.beginPath(); g.moveTo(x, 82); g.lineTo(b, 157); g.stroke(); }
  g.fillStyle = '#b4b5bc'; g.beginPath(); g.ellipse(C, 71, 29, 8.4, 0, 0, 7); g.fill();
  g.fillStyle = '#8f9098'; g.beginPath(); g.ellipse(C, 69.4, 6, 2.6, 0, 0, 7); g.fill();
}
/** Perch: an oak stool with a pill seat and two curved legs. */
function perch(g) {
  shade(g, 166.4, 45, 5, .15);
  g.fillStyle = dark(g, 66, 80, 146, 122); pill(g, 58, 69, 103, 19, 9.5);
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(C + 22 * d, 84); g.quadraticCurveTo(C + 27 * d, 122, C + 29 * d, 163.4); g.lineTo(C + 47 * d, 163.4); g.quadraticCurveTo(C + 46 * d, 118, C + 42 * d, 84); g.closePath(); g.fill(); }
}
/** Totem: three turned clay parts. */
function totem(g) {
  shade(g, 166.4, 43, 5, .15);
  g.fillStyle = dark(g, 66, 130, 150, 164); g.beginPath(); g.moveTo(67, 134); g.lineTo(152, 134); g.quadraticCurveTo(150, 163.4, 124, 163.4); g.lineTo(95, 163.4); g.quadraticCurveTo(69, 163.4, 67, 134); g.closePath(); g.fill();
  g.fillStyle = dark(g, 78, 100, 142, 130); pill(g, 78, 101, 63, 29, 14.5);
  g.fillStyle = ball(g, C, 80, 19); g.beginPath(); g.ellipse(C, 80.6, 18, 16.6, 0, 0, 7); g.fill();
}
/** Cloche: a brass dome with a knob on a thin plate. */
function cloche(g) {
  shade(g, 166.6, 48, 5, .15);
  g.fillStyle = dark(g, 100, 92, 120, 106); g.beginPath(); g.arc(C, 101.6, 6.4, 0, 7); g.fill();
  g.fillStyle = ball(g, C, 146, 44); g.beginPath(); g.moveTo(65.5, 148.6); g.bezierCurveTo(66, 94, 153, 94, 153.5, 148.6); g.closePath(); g.fill();
  g.fillStyle = '#121116'; pill(g, 57.5, 150.6, 104, 9.8, 4.9);
}
export const THINGS = [
  { name: 'Plum', made: 'Glass', bg: '#e3e2e7', paint: plum }, { name: 'Luna', made: 'Steel', bg: '#131217', paint: luna },
  { name: 'Flute', made: 'Stone', bg: '#eae9ec', paint: flute }, { name: 'Perch', made: 'Oak', bg: '#dad9de', paint: perch },
  { name: 'Totem', made: 'Clay', bg: '#dad9de', paint: totem }, { name: 'Cloche', made: 'Brass', bg: '#e3e2e7', paint: cloche },
];
