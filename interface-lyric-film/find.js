// 30-71: the finding screen. A disc swells out of the text, distance falls, the disc turns out to be a tag.
import { W, H, key, keys, seg, cl, lerp, oCub, smooth, alpha, at, disc, rr, sans, tw, txt, swell, soft, layer, put, lin, rad, line } from './kit.js';
import { FIND } from './story.js';
const RW = [[30.2, 0], [31, 46], [32, 126], [33, 146], [34, 153], [35, 144], [36, 131.5], [37, 123], [38, 119], [39, 117.5], [40, 116.5], [44, 115], [53, 114.5], [53.6, 116], [54, 127], [55, 126.5]];
const RO = [[31, 40], [32, 166], [33, 214], [34, 247], [35, 246], [36, 228], [37, 213], [38, 205], [39, 199], [40, 194], [41, 198], [42, 203], [43, 194], [44, 189], [46, 184], [47, 182], [48, 184], [49, 187.5], [50, 187], [51, 178], [52, 158], [53, 137], [53.6, 120]];
const Z = [[31.5, 1.7], [32, 1.42], [33, 1.175], [34, 1.09], [35, 1.055], [36, 1.035], [37, 1.02], [38, 1.012], [40, 1.005], [48, 1], [71, .986]];
const SW = [[32, 21], [33, 15], [34, 11.5], [35, 8.6], [36, 6], [37, 3.8], [38, 2.4], [39, 1.5], [40, .9], [41, .45], [43, 0]];

export function field(g) { g.fillStyle = lin(g, 0, 0, 60, H, [0, '#34692d'], [.28, '#2c5f29'], [.55, '#225325'], [.8, '#184520'], [1, '#113b18']); g.fillRect(0, 0, W, H); }

export function drawFind(g, f) {
  if (f >= 33.8) { g.fillStyle = '#0c0c0b'; g.fillRect(0, 0, W, H); }
  alpha(g, key(f, [[30.6, 0], [31, .04], [32, .45], [33, .68], [34, .8], [35, .89], [36, .95], [38, 1]]), () => field(g));
  const d = key(f, SW), z = key(f, Z), P = (x, y) => [480 + (x - 480) * z, 360 + (y - 360) * z];
  if (f > 31.4) swell(g, d, (q) => corners(q, f, P, z), key(f, [[31.4, 0], [32, .8], [33, .84], [38, 1]]), .22);
  { const [x, y] = P(872, 96), e = d * .8; soft(g, d * .35, (q) => { q.fillStyle = '#050605'; rr(q, x - 17 * z + e, y - 29 * z + e, 34 * z - 2 * e, 58 * z - 2 * e, 17 * z); q.fill(); }, seg(f, 31.6, 33)); }
  if (f < 53.8) {
    const e = key(f, [[31, 4], [34, 3.4], [36, 1.6], [39, .5], [42, 0]]);
    if (f > 31.2) soft(g, e, (q) => disc(q, 480, 360, key(f, RO), `rgba(150,196,150,${key(f, [[31, .25], [32, .45], [34, .52], [36, .52], [40, .58]])})`));
    soft(g, e * .8, (q) => disc(q, 480, 360, key(f, RW), f < 40 ? rad(q, 480, 360, key(f, RW), [0, '#ecece7'], [.8, '#eeeeeb'], [1, `rgb(${[202, 206, 200].map((v) => Math.round(lerp(v, 241, seg(f, 34, 40)))).join()})`]) : rad(q, 480, 360, 120, [0, '#ecece7'], [.6, '#efefec'], [1, '#f1f1f1'])));
  } else tag(g, f);
}

function corners(g, f, P, z) {
  let [x, y] = P(75, 72); txt(g, FIND.label, x, y, sans(400, 11.5 * z), 'rgba(196,220,190,.75)');
  [x, y] = P(75, 92); txt(g, FIND.name, x, y, sans(600, 19.5 * z), '#eef2ea', { track: .1 });
  const F = sans(400, 53.5), pale = 'rgba(186,214,184,.95)';
  if (f < 59.6) {
    const m = f < 36.5 ? '0.5' : f < 41.5 ? '0.4' : f < 46.5 ? '0.3' : f < 51.5 ? '0.2' : f < 55.5 ? '0.1' : '0.0';
    [x, y] = P(70, 601); at(g, x, y, z, 0, () => txt(g, m + ' m', 0, 0, F, '#f2f5ef', { track: 0 }));
    let wx = 70; FIND.words.forEach((w, i) => {
      const t0 = [32, 34.2, 38.2][i], k = seg(f, t0, t0 + 4), dy = i ? 62 * Math.exp(-(f - t0) / 2.3) : 0;
      if (f > t0) { [x, y] = P(wx, 658 + dy); alpha(g, cl(k * 5), () => at(g, x, y, z, 0, () => txt(g, w, 0, 0, F, pale, { track: 0 }))); } wx += tw(w, F, 0) + 13;
    });
  } else {
    const gl = key(f, [[59.6, 1.25], [60, 1], [62, .74], [64, .5], [68, .26], [71, .14]]); [x, y] = P(72, 657);
    const word = (q, c) => at(q, x, y, z, 0, () => txt(q, FIND.end, 0, 0, F, c, { track: 0 }));
    g.globalCompositeOperation = 'lighter'; for (const [b, a] of [[26, .5], [12, .5], [4, .55]]) soft(g, b, (q) => { q.lineWidth = b * .9; q.strokeStyle = b > 20 ? '#4c9345' : '#a9d6a2'; word(q, q.strokeStyle); q.font = F; q.lineJoin = 'round'; q.strokeText(FIND.end, x, y); }, a * gl);
    g.globalCompositeOperation = 'source-over'; word(g, gl > .8 ? '#ffffff' : '#dbeed8');
  }
}

let FACE, BRIGHT;
function face(q, bright) { // the metal side of the tag, 200x200, centre 0,0, radius 100
  disc(q, 0, 0, 100, bright ? lin(q, -100, 0, 100, 0, [0, '#e4e5de'], [.5, '#cfd1c9'], [1, '#e6e6df']) : lin(q, 0, -100, 0, 100, [0, '#717a73'], [.5, '#8b948d'], [1, '#7d867f']));
  const s = '\u2022 FIELD TAG \u2022 made to find its way back \u2022 wide band \u2022 no. 0147 \u2022 one of two ', F = sans(500, 10.6);
  const tot = tw(s, F, .85); let a = -Math.PI / 2 - .34; q.fillStyle = bright ? '#bfc2ba' : '#b4bcb5';
  for (const c of s) { const w = tw(c, F, .85) / tot * Math.PI * 2; q.save(); q.rotate(a + w / 2 + Math.PI / 2); txt(q, c, -tw(c, F, 0) / 2, -83, F); q.restore(); a += w; }
  q.fillStyle = bright ? '#aeb4ac' : '#ccd4cc'; // two leaves and a seed
  for (const k of [-1, 1]) { q.beginPath(); q.moveTo(k * 3, 26); q.bezierCurveTo(k * 40, 22, k * 44, -10, k * 38, -30); q.bezierCurveTo(k * 14, -28, k * 1, -8, k * 3, 26); q.fill(); }
  disc(q, 0, -36, 8.5);
}
function tag(g, f) {
  const back = f < 59.5, R = key(f, [[53.8, 124], [54, 127], [55, 126.5], [57, 118], [59, 114], [60, 113.5], [61, 122], [62, 127], [63, 126], [65, 120.5], [68, 122.5], [71, 122]]);
  const phi = back ? key(f, [[54, 0], [55, .06], [56, .5], [57, .94], [58, 1.17], [59, 1.42], [59.5, 1.52]]) : key(f, [[59.5, 1.52], [60, 1.4], [61, 1.28], [62, 1.13], [63, .99], [64, .85], [65, .75], [66, .61], [67, .47], [68, .34], [69, .22], [70, .12], [71, .06]]);
  const c = Math.cos(phi), sn = Math.sin(phi), t = 14 * sn, w = Math.sqrt((R * c) ** 2 + (13 * sn) ** 2);
  const gl = key(f, [[53.8, .5], [54, 1.15], [55, .92], [57, .7], [59, .42], [61, .16], [64, 0]]);
  if (gl > .01) for (const [b, a, col] of [[74, .42, '#6fae69'], [46, .4, '#bcd9bc'], [24, .62, '#d3e4d4'], [9, .9, '#eef4ee']]) soft(g, b, (q) => { q.beginPath(); q.ellipse(480, 360, w + b * .72, R + b * .72, 0, 0, 7); q.fillStyle = col; q.fill(); }, cl(a * gl));
  if (f > 62) soft(g, 12, (q) => { q.beginPath(); q.ellipse(484, 372, w, R, 0, 0, 7); q.fillStyle = 'rgba(0,20,4,.22)'; q.fill(); });
  const dome = (x, wd) => { g.beginPath(); g.ellipse(x, 360, wd, R, 0, 0, 7); };
  const cx = 480 + (back ? 0 : t * .5);
  const metalX = 480 - (back ? t * .95 : t * 1.05), mr = R * .81;
  if (back && f > 57.2) { g.beginPath(); g.ellipse(metalX, 360, mr * c + 2 * sn, mr, 0, 0, 7); g.fillStyle = lin(g, 0, 260, 0, 460, [0, '#f0f0ee'], [.3, '#dcdcda'], [.32, '#9c9a99'], [.7, '#8a8684'], [.72, '#e6e6e4'], [1, '#d4d4d2']); g.fill(); }
  dome(cx, w); g.fillStyle = back && f < 57 ? rad(g, 480, 360, 126, [0, '#efefec'], [1, '#f2f2f2']) : lin(g, cx - w, 260, cx + w, 460, [0, '#f4f3f6'], [.5, '#ecebee'], [.8, '#e4e2e6'], [1, '#d8d6dc']); g.fill();
  if (back) return;
  // recess, steel rim, metal face
  const rim = lin(g, 0, 360 - mr, 0, 360 + mr, [0, '#e8e8e6'], [.18, '#f6f6f4'], [.3, '#b9b9b7'], [.42, '#5a5a59'], [.55, '#4a4a49'], [.7, '#8d8d8c'], [.82, '#efefed'], [1, '#bdbdbb']);
  g.beginPath(); g.ellipse(cx - t * .35, 360, mr * c * 1.07 + 3, mr * 1.07, 0, 0, 7); g.fillStyle = `rgba(178,182,184,${.35 + .5 * c})`; g.fill();
  g.fillStyle = rim; for (let i = 0; i <= 6; i++) { g.beginPath(); g.ellipse(lerp(metalX + t * .42, metalX, i / 6), 360, mr * c + .6, mr, 0, 0, 7); g.fill(); }
  g.save(); g.beginPath(); g.ellipse(metalX, 360, mr * c, mr, 0, 0, 7); g.clip(); g.translate(metalX, 360); g.scale(mr * c / 100, mr / 100); face(g, false);
  const a = key(f, [[61, 1.05], [62, -.08], [63, -.86], [64, -1.1]]), b = key(f, [[65, 1.1], [66, .06], [67, -.62], [68, -1.1]]); // reflected window sweeping over the metal
  if (b > a) { g.beginPath(); g.moveTo(a * 100, -104); g.quadraticCurveTo(a * 100 + 13, 0, a * 100, 104); g.lineTo(b * 100, 104); g.quadraticCurveTo(b * 100 - 13, 0, b * 100, -104); g.clip(); face(g, true); }
  g.restore();
  g.beginPath(); g.ellipse(metalX, 360, mr * c, mr, 0, 0, 7); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.stroke();
}
