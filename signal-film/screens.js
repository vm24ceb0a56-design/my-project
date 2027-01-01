// Web pages shown inside devices: the laptop scroll (176-380) and the phone scroll (1048-1120).
import { g, W, H, SANS, MONO, canvas, on, key, seg, lerp, hash, fill, txt, para, rr, poly, line, lin, rad, alpha, oCub, lockup, cl, at } from './kit.js';
import { wordmark } from './intro.js';
import { rings, core, navbar } from './glass.js';
const SW = 1600, SH = 1035;
export const screen = canvas(SW, SH);
const mark = canvas(W, H); let white = null, city = null, hero = null;
const mk = (w, h, fn) => { const c = canvas(w, h); on(c.getContext('2d'), fn); return c; };
function build() {
  white = mk(SW, SH, () => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, SW, SH); para(['One platform.', 'Five layers.', 'Every circuit.'], 96, 190, 74, `500 64px ${SANS}`, '#131116'); g.fillStyle = '#111'; g.fillRect(96, 390, 300, 66); txt('Explore the kit', 246, 432, `500 24px ${MONO}`, '#fff', 'center');
    para(['Design, test and ship small electronics', 'from one place, with every layer visible.'], 96, 860, 34, `400 24px ${SANS}`, '#9a95a2');
    for (let i = 4; i >= 0; i--) { const c = { x: 1170, y: 210 + i * 152, S: 262 }; rings(c, 0, 'light', 1, 1); core({ ...c, S: i ? 210 : 300 }, .02, i ? 'dark' : 'light', 1, .2, .12); }
  });
  city = mk(SW, SH, () => { // night streets seen from above, all procedural
    g.fillStyle = '#0a0810'; g.fillRect(0, 0, SW, SH); g.lineCap = 'round';
    for (let i = 0; i < 900; i++) { const x = 700 + hash(i) * 950, y = hash(i * 3) * SH, s = 14 + hash(i * 7) * 60; g.fillStyle = `rgba(${40 + hash(i * 5) * 50},${32 + hash(i * 9) * 34},${54 + hash(i * 2) * 50},.5)`; g.save(); g.translate(x, y); g.rotate(.5); g.fillRect(-s / 2, -s / 2, s, s * (.4 + hash(i * 11))); g.restore(); }
    for (let i = 0; i < 17; i++) for (const [w, a] of [[26, .1], [10, .3], [3, .85]]) { const o = i * 62; g.strokeStyle = i % 3 ? `rgba(226,${118 + i * 4},62,${a})` : `rgba(96,140,226,${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(700 + o * 1.1, -40); g.bezierCurveTo(860 + o * .5, 330 + o * .3, 1450 - o * .7, 420, 1050 + o * .75, SH + 40); g.stroke(); }
    for (let i = 0; i < 700; i++) { g.fillStyle = hash(i) > .4 ? 'rgba(255,196,120,.85)' : 'rgba(190,214,255,.8)'; g.fillRect(720 + hash(i * 3.3) * 900, hash(i * 4.7) * SH, 2.5, 2.5); }
    g.fillStyle = lin(0, 0, SW, 0, [0, '#08070c'], [.42, 'rgba(8,7,12,.93)'], [.75, 'rgba(12,9,20,.42)'], [1, 'rgba(12,9,20,.3)']); g.fillRect(0, 0, SW, SH);
    para(['Machines', 'Run on Signals'], 150, 170, 64, `500 54px ${SANS}`, '#fff'); para(['Every sensor is a question.', 'Every pin is an answer.'], 150, 330, 36, `400 25px ${SANS}`, '#a9a3b4');
    ['Sensing', 'Power', 'Motion', 'Memory', 'Radio', 'Control'].forEach((s, i) => txt((i ? '' : '› ') + s, i ? 690 : 662, 160 + i * 108, `400 46px ${SANS}`, i ? 'rgba(255,255,255,.42)' : '#fff'));
  });
  hero = mk(SW, 1180, () => {
    g.fillStyle = lin(0, 0, 0, 1000, [0, '#5f4a72'], [.45, '#3b2a4a'], [1, '#120d17']); g.fillRect(0, 0, SW, 1000); g.strokeStyle = 'rgba(14,9,20,.8)'; g.lineWidth = 4;
    for (let i = -14; i < 34; i++) { g.beginPath(); g.moveTo(i * 86, 0); g.lineTo(i * 86 + 1732, 1000); g.moveTo(i * 86, 0); g.lineTo(i * 86 - 1732, 1000); g.stroke(); }
    g.fillStyle = '#131117'; g.fillRect(0, 1000, SW, 180); ['OHM', 'VOLTLY', 'pinout', 'BREADBOARD', 'Flux Lab', 'SOLDR'].forEach((s, i) => txt(s, 190 + i * 245, 1102, `700 25px ${SANS}`, '#d8d3df', 'center'));
    para(['The Platform', 'Circuits Decide On'], 120, 190, 78, `600 66px ${SANS}`, '#fff'); para(['Wire it once, watch it think.'], 122, 316, 30, `400 24px ${SANS}`, 'rgba(255,255,255,.66)');
  });
}
const NODES = [[290, 470], [500, 640], [640, 690], [780, 640], [990, 470], [1200, 640], [1410, 500]];
function cube(x, y, s, a, b, c2) { const h = s * .577; poly([[x, y - h], [x + s, y], [x, y + h], [x - s, y]]); g.fillStyle = a; g.fill(); poly([[x - s, y], [x, y + h], [x, y + h + s], [x - s, y + s]]); g.fillStyle = b; g.fill(); poly([[x + s, y], [x, y + h], [x, y + h + s], [x + s, y + s]]); g.fillStyle = c2; g.fill(); }
function nodes(f) { // the route draws itself, waking each node it reaches
  const p = key(f, [[284, .25], [300, 1.1], [320, 2.7], [345, 3.9], [380, 5.05]]);
  for (let i = 0; i < NODES.length - 1; i++) { const k = cl(p - i); if (k <= 0) break; const [a, b] = [NODES[i], NODES[i + 1]]; line(a[0], a[1], lerp(a[0], b[0], k), lerp(a[1], b[1], k), '#fff', 5); }
  NODES.forEach(([x, y], i) => { const w = seg(p, i - .1, i + .25), up = 46 * oCub(w); cube(x, y - 12, 46, '#2b2432', '#17131c', '#0e0b12'); if (w > 0) alpha(w, () => { g.fillStyle = rad(x, y, 120, [0, 'rgba(170,70,220,.34)'], [1, 'rgba(196,90,240,0)']); g.fillRect(x - 120, y - 120, 240, 240); core({ x, y: y + 24 - up * .5, S: 150 }, 0, 'dark', 1, .27, .24); }); });
}
export function laptopScreen(f) {
  if (!white) build();
  const o = key(f, [[202, 0], [205, 22], [210, 90], [216, 285], [222, 560], [228, 850], [233, 1000], [239, 1035], [243, 1090], [247, 1340], [251, 1690], [255, 1950], [260, 2055], [266, 2080], [269, 2105], [274, 2450], [280, 2880], [287, 3140], [294, 3225], [300, 3250]]);
  on(screen.getContext('2d'), () => {
    g.fillStyle = '#020104'; g.fillRect(0, 0, SW, SH);
    if (o < SH) { on(mark.getContext('2d'), () => wordmark(f)); g.drawImage(mark, 40, 90, 1520, 855); g.fillStyle = '#020104'; }
    if (o < SH) { const c = canvas(SW, SH); c.getContext('2d').drawImage(screen, 0, 0); g.fillRect(0, 0, SW, SH); g.drawImage(c, 0, o); }
    if (o > 0 && o < SH * 2) g.drawImage(white, 0, o - SH); if (o > SH && o < SH * 3) g.drawImage(city, 0, o - SH * 2);
    if (o > SH * 2) { const y = o - SH * 2 - 1180; g.drawImage(hero, 0, y); at(0, y, 1, () => nodes(f)); }
    if (f > 293) { g.save(); g.translate(0, lerp(-66, 0, oCub(seg(f, 293, 300)))); navbar(SW, 66); g.restore(); }
  }); return screen;
}

export const phone = canvas(520, 1080);
function board(x, y, w, h) { // a little circuit board picture, in place of the reference's crowd photo
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#17231f'; g.fillRect(x, y, w, h); for (let i = 0; i < 70; i++) { const a = x + hash(i) * w, b = y + hash(i * 3) * h, l = 30 + hash(i * 5) * 100; g.strokeStyle = `rgba(${hash(i) > .6 ? '226,176,92' : '92,190,150'},.6)`; g.lineWidth = 2.4; g.beginPath(); g.moveTo(a, b); g.lineTo(a + l, b); g.lineTo(a + l + 24, b + 24); g.stroke(); g.fillStyle = '#e7bd74'; g.beginPath(); g.arc(a, b, 4, 0, 7); g.fill(); }
  for (let i = 0; i < 13; i++) { const a = x + hash(i * 9) * w, b = y + hash(i * 13) * h, s = 24 + hash(i) * 46; g.fillStyle = '#0c0c10'; g.fillRect(a, b, s, s); g.fillStyle = '#c9c6cf'; for (let k = 0; k < 5; k++) { g.fillRect(a - 5, b + 4 + k * s / 5, 5, 3); g.fillRect(a + s, b + 4 + k * s / 5, 5, 3); } } g.restore();
}
export function phoneScreen(f) {
  const s = key(f, [[1070, 0], [1073, 90], [1076, 330], [1079, 600], [1082, 740], [1086, 800], [1094, 830], [1097, 930], [1101, 1130], [1106, 1290], [1112, 1360], [1121, 1380]]), PW = 520, PH = 1080;
  on(phone.getContext('2d'), () => {
    g.clearRect(0, 0, PW, PH); g.save(); rr(0, 0, PW, PH, 74); g.clip(); g.fillStyle = '#0a090c'; g.fillRect(0, 0, PW, PH); g.save(); g.translate(0, -s);
    g.fillStyle = lin(0, 0, 0, 900, [0, '#4a474f'], [.5, '#2d2b31'], [1, '#0f0e12']); g.fillRect(0, 0, PW, 880); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${hash(i) > .5 ? '150,146,158' : '20,19,24'},.3)`; g.fillRect(hash(i * 3) * PW, 90 + hash(i * 7) * 300, 26 + hash(i) * 60, 80 + hash(i * 2) * 330); }
    txt('Build Night', PW / 2, 420, `500 76px ${SANS}`, '#fff', 'center'); txt('2026', PW / 2, 500, `500 76px ${SANS}`, '#fff', 'center'); g.fillStyle = '#2f1be8'; g.fillRect(148, 560, 224, 56); txt('Save a seat', 260, 596, `600 21px ${MONO}`, '#fff', 'center');
    for (const [t, x] of [['Speakers', 40], ['Workshops', 270]]) { g.fillStyle = 'rgba(12,11,15,.75)'; g.fillRect(x, 730, 208, 60); txt(t, x + 104, 768, `500 21px ${MONO}`, '#ddd', 'center'); }
    g.fillStyle = '#2a14f0'; g.fillRect(0, 880, PW, 1900); txt('What is Build Night?', 44, 1010, `500 45px ${SANS}`, '#fff'); [0, 1, 2].forEach((k) => para(['Three hours of making things that blink,', 'beep and move, with people who have', 'done it before and are happy to help.', 'Bring a laptop. We bring the parts.'], 44, 1078 + k * 178, 34, `400 23px ${SANS}`, 'rgba(255,255,255,.78)'));
    txt('Why come?', 44, 1650, `500 48px ${SANS}`, '#fff'); para(['Leave with something that works.'], 44, 1700, 30, `400 23px ${SANS}`, 'rgba(255,255,255,.78)'); g.fillStyle = '#131116'; g.fillRect(44, 1760, PW - 60, 900); txt('Hands-on boards', 76, 1828, `500 34px ${SANS}`, '#fff'); board(76, 1868, PW - 124, 300); para(['Every table has a finished example', 'you can take apart and copy.'], 76, 2220, 34, `400 23px ${SANS}`, '#cbc6d3'); g.restore();
    g.fillStyle = 'rgba(10,9,12,.96)'; g.fillRect(0, 0, PW, 176); txt('9:41', 58, 58, `600 24px ${SANS}`, '#fff'); g.fillStyle = '#fff'; g.fillRect(428, 40, 38, 18); for (let i = 0; i < 4; i++) g.fillRect(376 + i * 9, 56 - i * 4, 6, 4 + i * 4); lockup(36, 136, 36, '#fff'); g.fillStyle = '#fff'; g.fillRect(282, 100, 156, 48); txt('Get started', 360, 131, `600 18px ${MONO}`, '#111', 'center'); for (let i = 0; i < 3; i++) g.fillRect(460, 110 + i * 12, 32, 4);
    g.restore(); g.lineWidth = 16; g.strokeStyle = '#050407'; rr(8, 8, PW - 16, PH - 16, 68); g.stroke(); g.lineWidth = 3; g.strokeStyle = 'rgba(176,164,196,.6)'; rr(1.5, 1.5, PW - 3, PH - 3, 73); g.stroke(); g.fillStyle = '#050407'; rr(PW / 2 - 62, 30, 124, 34, 17); g.fill();
  }); return phone;
}
