// Frames 399-610: slogan with a lime sweep, colour panels, type specimen, headline.
import { g, W, H, WARM, key, keys, seg, cl, smooth, out3, lerp, full, box, group, alpha, clip, lin, line, txt, fit, font, wipe, mix, below, above, slanted, fillPoly, rgba, affine } from './kit.js';
import * as T from './times.js';
const cam = (f, K, fn) => { const [sx, sy, tx, ty] = keys(f, K); g.save(); g.translate(tx, ty); g.scale(sx, sy); fn(); g.restore(); };
const slab = (x, sl, c, side) => fillPoly([[x + sl * 380, -20], [side * 3000 + 640, -20], [side * 3000 + 640, 740], [x - sl * 380, 740]], c);

export function slogan(f) {
  if (f > 400.8) full('#000');
  const lead = key(f, T.SWEEP_LEAD), tail = key(f, T.SWEEP_TAIL), sweep = f > 419 && f < 438;
  let col = '#fffdfa';
  if (sweep) {
    const q = 22, C = rgba(WARM, 0), n = Math.hypot(1, .6);
    // one lime band between the two edges, painted as a single gradient
    const a = tail - q, b = lead + q, gx = (x) => x + .6 * 360, G = g.createLinearGradient(gx(a) / n / n, gx(a) * .6 / n / n, gx(b) / n / n, gx(b) * .6 / n / n), w = b - a;
    G.addColorStop(0, C); G.addColorStop(cl(2 * q / w, 0, .5), WARM); G.addColorStop(cl(1 - 2 * q / w, .5, 1), WARM); G.addColorStop(1, C); full(G);
    const s = 62; col = slanted([[tail - s - 1, '#fffdfa'], [tail + s, '#16150a'], [Math.max(tail + s + 1, lead - s * 2.2), '#16150a'], [Math.max(tail + s + 2, lead - s * .2), '#fffdfa']], .6);
  } else if (f > 445) {
    const k = key(f, T.SLOGAN_FADE); col = k < .5 ? mix('#fffdfa', '#c79c92', k * 2) : mix('#c79c92', '#000000', (k - .5) * 2);
  }
  if (f < 453) cam(f, T.CAM_SLOGAN, () => {
    below(key(f, T.SLOGAN_1), 373, () => fit('Every spark counts.', 83, 1199, 332, 85, 760, col));
    below(key(f, T.SLOGAN_2), 499, () => fit('We carry them.', 218, 1062, 458, 85, 760, col));
  });
}

const PANEL = [
  { rows: [['HEX', '#ECFF1A'], ['RGB', '236, 255, 26'], ['CMYK', '8, 0, 90, 0']], x: [-20, 51], c: '#6b6400', w: 520 },
  { rows: [['HEX', '#050003'], ['RGB', '5, 0, 3'], ['CMYK', '0, 99, 40, 98']], x: [338, 408], c: '#fff', w: 720 },
  { rows: [['HEX', '#FDFFFE'], ['RGB', '253, 255, 254'], ['CMYK', '1, 0, 0, 0']], x: [808, 880], c: '#8ba3b6', w: 460 }];
function values(i, f) {
  const p = PANEL[i], [a, b] = T.PANEL_VALUES[i];
  p.rows.forEach(([n, v], r) => {
    const k = seg(f, a + r * .8, b - (2 - r) * .5), y = 581 + r * 26.4, dx = -r * 13.4; if (k <= 0) return;
    const s = r === 0 ? v.slice(0, Math.max(1, Math.ceil(k * v.length))) : v.split(', ').map((q) => Math.round(+q * out3(k))).join(', ');
    alpha(smooth(cl(k * 6)), () => { txt(n, p.x[0] + dx, y, font(p.w, 17.4), p.c, 'left', .5); txt(s, p.x[1] + dx, y, font(p.w, 17.4), p.c, 'left', .3); });
  });
}
const paperShade = (warm) => lin(860, 300, 1290, 260, [0, '#ffffff'], [.35, mix('#fdfdfd', '#fff1ec', warm)], [.8, mix('#eeebee', '#f0dcd8', warm)], [1, mix('#dcdbe0', '#d9c6c4', warm)]);
export function panels(f) { // the coloured panels slide in over the fading slogan
  if (f >= 453) full('#000');
  const shift = key(f, T.CAM_PANELS, 3), px = f < 460 ? 0 : shift - 8, warm = 1 - smooth(seg(f, 451, 459)), fade = (i) => 1 - smooth(seg(f, ...T.PANEL_FADE[i]));
  slab(key(f, T.LIME_EDGE) + px, .5, lin(0, 0, 640, 0, [0, '#fbff66'], [.7, WARM]), -1);
  if (f < 524.6) slab(key(f, T.PAPER_EDGE) + px, .5, paperShade(warm), 1);
  if (f > 517.4) { const x = key(f, T.PAPER_PUSH), k = smooth(seg(f, 518, 521.5)); if (f < 524.9) wipe(x - 40 * k, .5, 6, '#b3c6d1', 1); wipe(x, .5, 5, '#ffffff', 1); if (f < 524) alpha(1 - smooth(seg(f, 517.8, 524)), () => slab(x + 6, .5, paperShade(0), 1)); if (f > 521) clip(() => { g.beginPath(); g.moveTo(x + 210, -20); g.lineTo(1300, -20); g.lineTo(1300, 740); g.lineTo(x - 170, 740); g.closePath(); }, () => alpha(seg(f, 521, 527), () => sky(.75))); }
  if (f <= 459 || f >= 523.2) return;
  const names = [[106, 'Voldra Current Lime', -14, 287, 95, 400, '#4d4c10'], [108, 'Coal', 575, 640, 97, 660, '#ffffff'], [107, 'Paper', 1050, 1130, 96, 430, '#33505c']];
  names.forEach(([edge, s, x0, x1, y, w, c], i) => alpha(fade(i), () => group(() => {
    g.translate(shift, 0);
    below((1 - out3(seg(f, ...T.PANEL_NAMES[i]))) * 40, edge, () => fit(s, x0, x1, y, 20.5, w, c)); values(i, f);
  })));
}

// white with a cool shade toward the upper right
export function sky(k) {
  const m = .5, n = 1 + m * m, P = (t) => [t / n, -m * t / n], a = P(330), b = P(1290), s = (t) => (t - 330) / 960;
  box(lin(a[0], a[1], b[0], b[1], [0, '#ffffff'], ...[[480, '#fbfeff'], [620, '#e9f4fb'], [830, '#d7e5ee'], [920, '#cee0e8'], [1000, '#c2d6e0'], [1070, '#bbd1db'], [1290, '#c8d4de']].map(([t, c]) => [s(t), mix('#ffffff', c, k)])), -20, -20, W + 40, H + 40);
}
const LINES = [[200, 18, 862, 180, '#1d3a50', 'Light', 1237], [400, 22, 934, 328, '#131a24', 'Regular', 1200], [540, 22, 962, 477, '#0d1119', 'Medium', 1193], [740, 22, 995, 625, '#070a11', 'Bold', 1233]];
export function type(f) {
  full('#fff'); sky(lerp(.75, 1, smooth(seg(f, 528, 543))));
  if (f < 582) cam(f, T.CAM_TYPE, () => LINES.forEach(([w, a, b, y, c, n, nx], i) => {
    const t = f - T.TYPE_IN[i], u = f - T.TYPE_OUT[i]; if (t < -.6 || u > 6.8) return;
    const up = key(u, T.TYPE_LIFT), dim = 1 - .65 * smooth(seg(u, 2.5, 6.3));
    const draw = () => fit('Voldra Grotesk', a, b, y, 90, w, c);
    alpha(dim, () => (u > 0 ? above(up, y - 116, draw) : below(key(t, T.TYPE_RISE), y + 23, draw)));
    alpha(smooth(seg(t, 2.6, 6)) * (1 - smooth(seg(u, 1.5, 6))), () => txt(n, nx, y - 2 - up * .3, font(440 + i * 40, 20), ['#8b9aa3', '#5a6a74', '#3d4b55', '#2b3640'][i], 'left', .2));
  }));
  if (f > 580.8) headline(f, '#0c0f16');
}
export function headline(f, c) {
  group(() => {
    affine(keys(f, T.HEAD_TURN));
    below(key(f, T.HEAD_1), 315, () => fit('Tuned For', 302, 995, 308, 117, 760, c));
    below(key(f, T.HEAD_2), 452, () => fit('Crowds', 383, 908, 447, 117, 760, c));
  });
}
export function night(f) { // black from the left turns the headline white
  const x = key(f, T.WIPE_NIGHT);
  if (f < 601) { full('#fff'); sky(1); alpha(smooth(seg(f, 594, 598.5)) * .9, () => full(lin(300, 700, 1280, 100, [0, '#fffaf8'], [.5, '#f8e4e0'], [1, '#ecd2d0']))); wipe(x, .66, 95, '#030003', -1); headline(f, slanted([[x - 90, '#ffffff'], [x + 40, '#0c0f16']], .66)); } else { full('#030003'); headline(f, '#fff'); }
}
