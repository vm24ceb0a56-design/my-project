// Page transitions measured frame by frame from a brand-reveal reel. Canvas 2D, 1920x1080, no dependencies.
// Every transition is { len, blur, draw(g, a, b, f) }: a and b are pages (canvas or image), f counts 30 fps frames from its start.
// Draw before f = 0 shows a, after f = len shows b. Use play() so fast moves get motion blur.
export const W = 1920, H = 1080;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), seg = (f, a, b) => clamp((f - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;

// Smooth curve through measured keys [[frame, value], ...]; it never overshoots them.
export function key(f, K) {
  const n = K.length; if (f <= K[0][0]) return K[0][1]; if (f >= K[n - 1][0]) return K[n - 1][1];
  let i = 0; while (f > K[i + 1][0]) i++;
  const slope = (j) => (K[j + 1][1] - K[j][1]) / (K[j + 1][0] - K[j][0]);
  const tangent = (j) => { if (j === 0) return slope(0); if (j === n - 1) return slope(n - 2); const p = slope(j - 1), q = slope(j); return p * q <= 0 ? 0 : 2 * p * q / (p + q); };
  const h = K[i + 1][0] - K[i][0], t = (f - K[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * K[i][1] + (t3 - 2 * t2 + t) * h * tangent(i) + (3 * t2 - 2 * t3) * K[i + 1][1] + (t3 - t2) * h * tangent(i + 1);
}
const keys = (f, K) => K[0].slice(1).map((_, i) => key(f, K.map((k) => [k[0], k[i + 1]])));

const canvas = () => Object.assign(document.createElement('canvas'), { width: W, height: H });
const scratch = {}; // one reusable canvas per job
function sheet(name, fn) { const c = (scratch[name] ||= canvas()), x = c.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); fn(x); x.restore(); return c; }
const put = (g, page, x = 0, y = 0, s = 1) => g.drawImage(page, W / 2 - W * s / 2 + x, H / 2 - H * s / 2 + y, W * s, H * s);
const masked = (page, paint) => sheet('mask', (x) => { x.drawImage(page, 0, 0, W, H); x.globalCompositeOperation = 'destination-in'; paint(x); });
const stops = (q, list) => { list.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
const faded = (g, alpha, fn) => { if (alpha <= .003) return; g.save(); g.globalAlpha *= clamp(alpha); fn(); g.restore(); };

// A soft edge sweeps from the bottom-left corner to the top right.
const WIPE = [[0, -200], [1, 240], [2, 964], [3, 1536], [4, 1830], [5, 2080], [6, 2500]];
function wipe(g, a, b, f, soft = 420) {
  put(g, a); const p = key(f, WIPE), nx = .84, ny = -.54; if (p < -150) return;
  g.drawImage(masked(b, (x) => { x.fillStyle = stops(x.createLinearGradient(nx * (p - soft / 2), H + ny * (p - soft / 2), nx * (p + soft / 2), H + ny * (p + soft / 2)), [[0, '#000'], [.25, 'rgba(0,0,0,.9)'], [.5, 'rgba(0,0,0,.5)'], [.75, 'rgba(0,0,0,.1)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, W, H); }), 0, 0);
}

// The new page slides over; the old one gives way by only a few percent and catches a shadow on the shared edge. k = distance left, 1 to 0.
const PUSH = [[0, 1], [.6, .961], [1.6, .698], [2.6, .448], [3.6, .198], [4.6, .077], [5.6, .022], [6.6, .003], [7.6, 0]];
const push = (dx, dy) => (g, a, b, f) => {
  const k = key(f, PUSH), give = .085 * (1 - k); put(g, a, -dx * give * W, -dy * give * H); if (k >= 1) return; const x = dx * k * W, y = dy * k * H;
  g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 70 * Math.min(1, k * 8); g.fillRect(x, y, W, H); g.restore(); put(g, b, x, y);
};

// The camera whips sideways: slow lift-off, one very fast frame, soft landing.
const WHIP = [[0, 1], [.6, .996], [1.6, .927], [2.6, .719], [3.6, .271], [4.6, .052], [5.6, .006], [6.6, 0]];
const whip = (dir) => (g, a, b, f) => { const k = key(f, WHIP); put(g, a, -dir * (1 - k) * W); put(g, b, dir * k * W); };

// The new page comes up from below faster than the old one leaves, so it overtakes it.
const RISE = [[0, 1080], [.6, 1068], [1.6, 900], [2.6, 472], [3.6, 155], [4.6, 40], [5.6, 6], [6.6, 0]], LIFT = [[0, 0], [.6, 7], [1.6, 52], [2.6, 180], [3.6, 400], [4.6, 530], [5.6, 640]];
function overtake(g, a, b, f) { put(g, a, 0, -key(f, LIFT)); put(g, b, 0, key(f, RISE)); }

// The lights of the new page arrive first, its darks follow, while it grows the last 8 percent. night: for two dark pages.
const GROW = [[0, .9], [1, .917], [2, .952], [3, .985], [4, 1]], DAY = [[0, 0, 0], [1, .5, .2], [2, .88, .5], [3, .97, .93], [4, 1, 1]], NIGHT = [[0, 0, 0], [1, .34, .04], [2, .72, .34], [3, .95, .8], [4, 1, 1]];
const dissolve = (K) => (g, a, b, f) => {
  put(g, a); const [light, dark] = keys(f, K), s = key(f, GROW);
  faded(g, light, () => { g.globalCompositeOperation = 'lighten'; put(g, b, 0, 0, s); }); faded(g, dark, () => put(g, b, 0, 0, s));
};

// The old page's right edge swings to the viewer; the next page lands left edge first. Rows: left x, its top and bottom, right x, its top and bottom.
const TURN_OUT = [[0, 0, 0, 1080, 1920, 0, 1080], [.4, 2, 4, 1077, 1914, -3, 1083], [1.4, 38, 42, 1040, 1834, -10, 1086], [2.4, 203, 120, 947, 1547, 20, 1043], [3.15, 420, 200, 868, 1290, 74, 1000]];
const TURN_IN = [[2.9, 600, 50, 1035, 1560, 150, 910], [3.4, 415, 20, 1073, 1750, 92, 966], [4.4, 100, -10, 1090, 1892, 20, 1054], [5.4, 16, -4, 1084, 1914, 3, 1076], [6.4, 0, 0, 1080, 1920, 0, 1080]];
function hinged(g, page, [xl, tl, bl, xr, tr, br], n = 240) { // vertical slices, with the perspective share of the width
  const hl = bl - tl, hr = br - tr, s = (u) => u * hl / ((1 - u) * hr + u * hl);
  for (let i = 0; i < n; i++) { const p = s(i / n), q = s((i + 1) / n), m = (p + q) / 2, w = (xr - xl) * (q - p); g.drawImage(page, i * page.width / n, 0, page.width / n, page.height, xl + (xr - xl) * p, tl + (tr - tl) * m, w + (i < n - 1 ? .8 : 0), hl + (hr - hl) * m); }
}
const floor = (g, c = '#39383a') => { g.fillStyle = c; g.fillRect(0, 0, W, H); };
function turn(g, a, b, f) { if (f <= 0) return put(g, a); floor(g); if (f < 3.14) hinged(g, a, keys(f, TURN_OUT)); else hinged(g, b, keys(f, TURN_IN)); }

// Two faces of a block roll upward. Rows in frame heights and widths: old top, shared edge, new bottom, width at each.
const ROLL = [[0, 0, 1, 1.02, 1, 1, 1], [.6, 0, .945, .945, 1, .985, .97], [1.6, -.067, .675, .9, .96, .84, .74], [2.6, -.3, .2, 1.01, .9, 1, .94], [3.6, -.4, .078, 1.015, .9, 1.005, .975], [4.6, -.5, .012, 1.004, .9, 1.002, .996], [5.6, -.5, 0, 1, 1, 1, 1]];
function face(g, page, y0, y1, w0, w1, n = 180) { for (let i = 0; i < n; i++) { const k = i / n, w = lerp(w0, w1, k) * W; g.drawImage(page, 0, k * page.height, page.width, page.height / n, W / 2 - w / 2, lerp(y0, y1, k) * H, w, (y1 - y0) * H / n + 1); } }
function roll(g, a, b, f) { if (f <= 0) return put(g, a); const [top, edge, bottom, wt, we, wb] = keys(f, ROLL); floor(g); if (edge > .02 && f < 2.4) face(g, a, top, edge, wt, we); if (bottom > edge + .01) { g.save(); g.beginPath(); g.rect(0, edge * H - 1, W, H); g.clip(); face(g, b, edge, bottom, we, wb); g.restore(); } }

// A soft circle opens: nothing much for three frames, then all at once.
const IRIS = [[0, 0], [.4, 8], [1.4, 28], [2.4, 92], [3.4, 320], [4.4, 760], [5.4, 1200], [6.4, 1700]];
function iris(g, a, b, f, cx = 952, cy = 544) { put(g, a); const r = key(f, IRIS); if (r <= 0) return; g.drawImage(masked(b, (x) => { x.fillStyle = stops(x.createRadialGradient(cx, cy, 0, cx, cy, r * 1.15), [[0, '#000'], [.7, '#000'], [.87, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, W, H); }), 0, 0); }

// A dot bursts: a hot rim runs ahead and the new page fills the inside.
const BURST = [[0, 0], [.7, 46], [1.7, 222], [2.7, 600], [3.6, 1500], [4.6, 2600]];
function burst(g, a, b, f, cx = 1064, cy = 597) {
  put(g, a); const r = key(f, BURST), q = r * 1.1; if (r <= 0) return;
  g.fillStyle = stops(g.createRadialGradient(cx, cy, 0, cx, cy, q), [[0, '#ff6a24'], [.82, '#ff6422'], [.91, 'rgba(255,84,30,.96)'], [.96, 'rgba(246,90,50,.6)'], [1, 'rgba(230,120,100,0)']]); g.fillRect(0, 0, W, H);
  g.drawImage(masked(b, (x) => { x.fillStyle = stops(x.createRadialGradient(cx, cy, 0, cx, cy, r), [[0, '#000'], [.7, '#000'], [.8, 'rgba(0,0,0,.55)'], [.9, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, W, H); }), 0, 0);
}

// Any shape (a logo) grows into a window on the new page. shape(x) traces it at size 1 around 0,0; pin is a point INSIDE its solid part, which stays put.
const WINDOW = [[0, 60], [.4, 62], [1.4, 80], [2.4, 134], [3.4, 250], [4.4, 520], [5.4, 1240], [6.4, 3100], [7.4, 6200], [8, 9000]];
const disc = (x) => { x.beginPath(); x.arc(0, 0, 1, 0, 7); };
const windowIn = (shape = disc, pin = [0, 0], cx = 960, cy = 540) => (g, a, b, f) => { put(g, a); if (f <= 0) return; const h = key(f, WINDOW); g.drawImage(masked(b, (x) => { x.translate(cx - pin[0] * (h - 60), cy - pin[1] * (h - 60)); x.scale(h, h); shape(x); x.fill(); }), 0, 0); };

// Whip zoom from a tilted wall of tiles into the middle one, which becomes the page. The tilt unwinds while the scale runs away.
const WALL_SCALE = [[-40, .2], [-14, .181], [-6, .178], [0, .178], [2, .185], [3, .194], [4, .21], [5, .237], [6, .27], [7, .345], [8, .47], [9, .617], [10, .745], [11, .822], [12, .9], [13, .952], [14, .983], [15, 1]], WALL_TILT = [[0, -7.05], [2, -6.84], [3, -6.64], [4, -6.31], [5, -5.86], [6, -5.31], [7, -4.37], [8, -3.12], [9, -1.98], [10, -.97], [11, -.55], [12, -.32], [13, -.11], [15, 0]], WALL_SLIDE = [[-40, .5], [-8, -.29], [-4, -.2], [0, 0]];
export const WALL = { from: -40, len: 15, blur: .35 };
export function wall(g, tiles, b, f) { // f = 0 is the start of the zoom; from -40 the wall drifts, its columns sliding against each other
  const s = key(f, WALL_SCALE), slide = key(f, WALL_SLIDE), reach = .62 / s; floor(g, '#555856'); g.save(); g.translate(W / 2, H / 2); g.rotate(key(f, WALL_TILT) * Math.PI / 180); g.scale(s, s);
  for (let c = -4; c <= 4; c++) for (let r = -6; r <= 6; r++) { const main = c === 0 && r === 0, x = c * 1.055, y = r * .6125 + (c % 2 ? .18 + slide * .6125 : 0) + (c && !(c % 2) ? .12 - slide * .3 : 0); if (Math.abs(x) - .5 > reach || Math.abs(y) - .3 > reach) continue; g.drawImage(main ? b : tiles[(((c * 5 + r * 3) % tiles.length) + tiles.length) % tiles.length], (x - .5) * W, y * W - H / 2, W, H); }
  g.restore();
}

export const TRANSITIONS = {
  wipe: { len: 6, blur: 0, draw: wipe },
  pushLeft: { len: 7.6, blur: .22, draw: push(1, 0) }, pushUp: { len: 7.6, blur: .22, draw: push(0, 1) }, pushRight: { len: 7.6, blur: .2, draw: push(-1, 0) },
  whipLeft: { len: 6.6, blur: .32, draw: whip(1) }, whipRight: { len: 6.6, blur: .32, draw: whip(-1) },
  overtake: { len: 6.6, blur: .4, draw: overtake },
  dissolve: { len: 4, blur: 0, draw: dissolve(DAY) }, dissolveNight: { len: 4, blur: 0, draw: dissolve(NIGHT) },
  turn: { len: 6.4, blur: .46, draw: turn }, roll: { len: 5.6, blur: .3, draw: roll },
  iris: { len: 6.4, blur: 0, draw: iris }, burst: { len: 4.6, blur: .3, draw: burst },
  window: { len: 8, blur: .25, draw: windowIn() },
};
export { windowIn };

// Draw a transition with motion blur: the average of sub-frames while the shutter is open (blur is in 30 fps frames).
export function play(g, { len, blur, draw }, a, b, f, samples = 16) {
  if (f <= 0) return put(g, a); if (f >= len) return put(g, b);
  blurred(g, (x, q) => draw(x, a, b, q), f, shutter(f, len, blur), samples);
}
const shutter = (f, len, blur) => blur * Math.min(1, f / .6, (len - f) / .6); // eases open and shut, so the blur never pops

// Same picture for final renders: many sub-frames summed exactly, so fast type smears smoothly instead of showing stepped copies. Slow (about 2 s a frame).
export function playFine(g, { len, blur, draw }, a, b, f, samples = 160) {
  const open = f > 0 && f < len ? shutter(f, len, blur) : 0; if (open <= .01) return play(g, { len, blur, draw }, a, b, f);
  const sum = new Float32Array(W * H * 4), out = new ImageData(W, H);
  for (let i = 0; i < samples; i++) { const d = sheet('fine', (x) => draw(x, a, b, f + ((i + .5) / samples - .5) * open)).getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data; for (let j = 0; j < sum.length; j++) sum[j] += d[j]; }
  for (let j = 0; j < sum.length; j++) out.data[j] = sum[j] / samples; // clamps and rounds
  g.putImageData(out, 0, 0);
}
export function blurred(g, draw, f, open, samples = 16) { const n = open > .01 ? samples : 1; for (let i = 0; i < n; i++) { const one = sheet('blur', (x) => draw(x, f + ((i + .5) / n - .5) * open)); g.save(); g.globalAlpha = 1 / (i + 1); g.drawImage(one, 0, 0); g.restore(); } }

// ---- type
const measure = (g, s) => g.measureText(s).width;
// Words rise out of an invisible line, one frame apart. style: { font, color, size }.
const WORD_UP = [[-.5, 1.03], [0, .67], [1, .24], [2, .1], [3, .05], [4, .02], [5.5, 0]];
export function riseWords(g, text, x, y, f, { font, color = '#fff', size = 126, gap = 1 }) {
  g.save(); g.font = font; g.fillStyle = color; g.beginPath(); g.rect(0, y - size * 1.2, W, size * 1.53); g.clip(); let done = '';
  text.split(' ').forEach((w, i) => { const o = f - i * gap; if (o > -.5) g.fillText(w, x + measure(g, done), y + key(o, WORD_UP) * size); done += w + ' '; }); g.restore();
}
// One word falls out of line, keeps rocking, then snaps straight. snapAt is the frame it starts to straighten.
// Rows: start frame, offset x and y, tilt; then the rocking: x size and phase, y size and phase, tilt size and phase (sizes in px at 126 px type, degrees; phase in frames).
const LETTERS = [[0, -64, 34, 25, 6, 1, 6.5, 8, 8, 13], [.9, 50, 24, -36, 5, 9, 7, 13.5, 8, 0], [2, 32, -40, 12, 5, 9.5, 7, 13, 7, 11], [2.3, 48, 58, 24, 9, 0, 9.5, 11, 9, 4.5], [3.1, 18, -46, 24, 8, 11, 8, 4.5, 7, 11], [4.4, 68, 56, 0, 6, 2, 4, 10, 0, 0]];
const SNAP = [[0, 0], [.8, .3], [1.8, .84], [2.8, .985], [3.8, 1]], SWING = 14;
export function jumble(g, word, x, y, f, snapAt, { font, color = '#fff', size = 126 }) {
  const u = size / 126, k = key(f - snapAt, SNAP), swing = (amount, phase) => amount * Math.cos(2 * Math.PI * (f - phase) / SWING) * (1 - k); g.save(); g.font = font; g.fillStyle = color;
  [...word].forEach((c, i) => {
    const [row, late] = [LETTERS[i % LETTERS.length], Math.floor(i / LETTERS.length) * 5], [f0, dx, dy, tilt, ax, px, ay, py, ar, pr] = row, o = f - f0 - late; if (o <= 0) return;
    const w = measure(g, c), left = x + measure(g, word.slice(0, i)), land = 1 - (1 - seg(o, 0, 11)) ** 2.4;
    g.save(); g.globalAlpha *= seg(o, 0, 2.4); g.translate(left + w / 2 + (dx * lerp(.93, 1, land) * (1 - k) + swing(ax, px)) * u, y - size * .27 + (dy * lerp(.93, 1, land) * (1 - k) + swing(ay, py)) * u);
    g.rotate((tilt * lerp(.4, 1, land) * (1 - k) + swing(ar, pr)) * Math.PI / 180); g.fillText(c, -w / 2, size * .27); g.restore();
  }); g.restore();
}
