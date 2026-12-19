// Reelglass "glow shot" promo, 1080×1920, 49 s. Beat for beat after a 49 s reference reel (an ad for a glow
// plugin), rebuilt with our own copy, our own WebGL light (field.js) and the site's Prism Noir colours:
// glow-palettes Amethyst, Sunset Coral 4 and Arctic Ice 4. Captions sit where the reference's did.
import { createField, W, H } from './field.js';

export const DUR = 49.0;

const P = { p1: '#24103D', p2: '#4B1E7A', p3: '#7038A5', p4: '#A56DE2', p5: '#D6B6F5', p6: '#F3E8FF' };
const CORAL = '#FF806A', ICE = '#4DB6D6';
const INK = 'rgb(14 6 23)';          // shade 1 mixed 38% with black, the site's --ink
const PANEL = 'rgb(24 12 38)';       // shade 1 lifted a touch: an unlit glass panel
const LIGHT = 'rgb(216 205 227)';    // shade 6 mixed 12% toward ink: the light UI ground
const SANS = '"Instrument Sans"', SERIF = '"Instrument Serif"';
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const SPECTRUM = [CORAL, P.p4, P.p5, ICE, P.p3];

let field;

// ── easing and time ──
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const smooth9 = (x) => x ** 5 * (126 - 420 * x + 540 * x ** 2 - 315 * x ** 3 + 70 * x ** 4);
const ease = (t, a, b) => smooth9(seg(t, a, b));
const lerp = (a, b, k) => a + (b - a) * k;
const inOut = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d)); // rises a→b, falls c→d
const rand = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ── drawing helpers ──
function rrect(ctx, cx, cy, w, h, r) {
  ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, r);
}
function text(ctx, str, x, y, { size = 48, weight = 700, family = SANS, color = 'white', alpha = 1, blur = 0, split = 0, align = 'center', italic = false } = {}) {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${family}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.globalAlpha = alpha;
  if (blur > 0.3) ctx.filter = `blur(${blur.toFixed(1)}px)`;
  if (split > 0.3) {          // the prism fringe: coral bleeds left, ice right
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = CORAL; ctx.fillText(str, x - split, y);
    ctx.fillStyle = ICE; ctx.fillText(str, x + split, y);
    ctx.fillStyle = P.p4; ctx.fillText(str, x, y + split * 0.3);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha * (1 - Math.min(1, split / 40));
  }
  ctx.fillStyle = color; ctx.fillText(str, x, y);
  ctx.restore();
}

// captions: [start, end, words], white, centred low like the reference's
const CAPTIONS = [
  [0, 0.95, 'Watch this.'],
  [14.0, 14.9, "It's one"], [14.9, 16.5, 'Reelglass shot.'],
  [16.5, 17.0, 'Meet'], [17.0, 18.4, 'the glow shot.'],
  [18.4, 19.2, 'Flowing'], [19.2, 20.0, 'light,'], [20.0, 21.0, 'waves, organic'], [21.0, 21.8, 'patterns,'],
  [21.8, 22.6, 'and floating'], [22.6, 23.6, 'particles,'], [23.6, 24.9, 'all in one shot style.'],
  [25.0, 25.5, 'Pick'], [25.5, 26.4, 'the colours,'], [26.4, 28.0, 'outer flow,'], [28.0, 29.4, 'inner glow,'],
  [29.4, 30.3, 'echoes,'], [30.3, 31.4, 'and much more.'],
  [31.4, 32.6, 'Turn a plain screenshot'], [32.6, 33.4, 'into a'], [33.4, 34.6, 'launch moment.'],
  [34.6, 35.3, 'Make'], [35.3, 36.2, 'transitions,'], [36.2, 37.2, 'backgrounds,'], [37.2, 38.3, 'and visuals'],
  [38.3, 39.3, 'that are hard'], [39.3, 40.2, 'to make'], [40.2, 41.3, 'by hand.'],
  [41.3, 42.3, 'Now imagine'], [42.3, 43.3, 'your next launch'], [43.3, 44.2, 'with it.'], [44.2, 45.0, 'Save this'],
  [45.0, 45.7, 'for your'], [45.7, 46.6, 'next launch,'], [46.6, 47.5, 'and send it to'], [47.5, 48.2, 'someone who'],
  [48.2, 49.0, 'ships every week.'],
];
function caption(ctx, t) {
  const c = CAPTIONS.find(([a, b]) => t >= a && t < b);
  if (!c) return;
  const k = seg(t, c[0], c[0] + 0.12);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 18;
  const onLight = t >= 31.4 && t < 38.3; // the light UI scene takes dark captions
  if (onLight) ctx.shadowColor = 'transparent';
  text(ctx, c[2], 540, 1520 + (1 - k) * 10, { size: 44, weight: 600, alpha: k, blur: (1 - k) * 8, color: onLight ? P.p1 : 'white' });
  ctx.restore();
}

function cursor(ctx, x, y, press) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1.6 * (1 - 0.15 * press), 1.6 * (1 - 0.15 * press));
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 22); ctx.lineTo(6, 17); ctx.lineTo(10, 26); ctx.lineTo(14, 24); ctx.lineTo(10, 15); ctx.lineTo(17, 15); ctx.closePath();
  ctx.fillStyle = 'white'; ctx.strokeStyle = 'black'; ctx.lineWidth = 1.4; ctx.fill(); ctx.stroke();
  ctx.restore();
}

// particles that heap on a mound, then rise and drift apart (spectral, additive)
function particles(ctx, t, t0, { n = 520, cx = 540, cy = 1330, rx = 230, ry = 70, clip } = {}) {
  const tau = t - t0;
  if (tau < 0) return;
  ctx.save();
  if (clip) { clip(); ctx.clip(); }
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = rand(i) * Math.PI, rr = Math.sqrt(rand(i + 0.3));
    const bx = cx + Math.cos(a * 2) * rx * rr, by = cy - Math.abs(Math.sin(a * 2)) * ry * rr - rand(i + 0.7) * 40;
    const born = rand(i + 0.9) * 0.5, lift = Math.max(0, tau - 0.6 - rand(i + 1.3) * 0.9);
    const vy = 260 + rand(i + 2.1) * 560;
    const x = bx + Math.sin(lift * (1 + rand(i + 3.3) * 2) + i) * 30 * lift + (bx - cx) * 0.4 * lift;
    const y = by - vy * lift - 40 * lift * lift;
    const alpha = seg(tau, born, born + 0.3) * (0.55 + 0.45 * Math.sin(t * 6 + i)) * (1 - seg(y, 400, 120));
    if (alpha <= 0.02 || y < -20) continue;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = SPECTRUM[i % SPECTRUM.length];
    ctx.beginPath(); ctx.arc(x, y, 2 + rand(i + 4.4) * 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// a panel split by a rising line: `before` drawn above it, `after` below it
function beforeAfter(ctx, cx, cy, w, h, r, line, before, after) {
  ctx.save(); rrect(ctx, cx, cy, w, h, r); ctx.clip();
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, line + 20); ctx.clip(); before(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(0, line + 20, W, H); ctx.clip(); after(); ctx.restore();
  ctx.restore();
}
function lilacSide(ctx, cx, cy, w, h, label, sub, k = 1) {
  ctx.fillStyle = P.p6; ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
  text(ctx, label, cx, cy - 70, { size: 96, weight: 400, family: SERIF, color: P.p1, alpha: k });
  text(ctx, sub, cx, cy, { size: 26, weight: 500, color: P.p3, alpha: k });
}
function deepSide(ctx, cx, cy, w, h, label, sub, split) {
  const g = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
  g.addColorStop(0, P.p2); g.addColorStop(1, PANEL);
  ctx.fillStyle = g; ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
  text(ctx, label, cx, cy - 70, { size: 96, weight: 400, family: SERIF, split, blur: split * 0.2 });
  text(ctx, sub, cx, cy, { size: 26, weight: 500, color: P.p5, alpha: 1 - split / 40 });
}

// the UI card in the light scene: loading skeleton, or the loaded "release shipped" card
function card(ctx, cx, cy, s, loaded, spin) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(36,16,61,0.18)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  rrect(ctx, 0, 0, 460, 560, 30); ctx.fillStyle = 'white'; ctx.fill();
  ctx.shadowColor = 'transparent';
  const L = -190;
  if (!loaded) {
    ctx.fillStyle = P.p5; ctx.globalAlpha = 0.45;
    for (const [y, w] of [[-220, 220], [-185, 140], [-110, 260], [-40, 360], [0, 360], [40, 360], [80, 300]]) { ctx.beginPath(); ctx.roundRect(L, y, w, 18, 9); ctx.fill(); }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = P.p3; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 150, 18, spin, spin + 4.2); ctx.stroke();
  } else {
    text(ctx, 'Release shipped', L, -212, { size: 30, weight: 700, color: P.p1, align: 'left' });
    text(ctx, 'Reelglass · v2.4 · just now', L, -176, { size: 19, weight: 500, color: P.p3, align: 'left' });
    text(ctx, '8 / 8', L, -96, { size: 92, weight: 400, family: SERIF, color: P.p3, align: 'left' });
    text(ctx, 'cuts on the beat', L, -40, { size: 20, weight: 500, color: P.p1, align: 'left', alpha: 0.7 });
    [['Length', '12.0 s'], ['Frames', '713'], ['Format', '1080 × 1920']].forEach(([k, v], i) => {
      const y = 12 + i * 44;
      text(ctx, k, L, y, { size: 21, weight: 500, color: P.p1, align: 'left', alpha: 0.6 });
      text(ctx, v, 190, y, { size: 21, weight: 600, color: P.p1, align: 'right' });
    });
    rrect(ctx, 0, 210, 380, 60, 14); ctx.fillStyle = INK; ctx.fill();
    text(ctx, 'View reel', 0, 210, { size: 22, weight: 600 });
  }
  ctx.restore();
}
// a 2D glow band sweeping up a card (the grid cards: four at once is cheaper in 2D than four field passes)
function cardSweep(ctx, cx, cy, s, k) {
  if (k <= 0 || k >= 1) return;
  const h = 560 * s, w = 460 * s, y = cy + h / 2 - k * (h + 200) + 100;
  ctx.save(); rrect(ctx, cx, cy, w, h, 30 * s); ctx.clip();
  ctx.filter = 'blur(18px)'; ctx.globalAlpha = Math.sin(k * Math.PI) * 0.95;
  const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  SPECTRUM.forEach((c, i) => g.addColorStop(i / (SPECTRUM.length - 1), c));
  ctx.fillStyle = g; ctx.fillRect(cx - w / 2 - 40, y - 70, w + 80, 140);
  ctx.restore();
}

// ── scenes: each draws its base layer, returns the field settings and an optional top layer ──
const SCENES = [
  { end: 8.4, run(ctx, t) {           // hook: a dark panel, a flash, then the glow fill lands on the beat at 4.00 s
    const zoom = ease(t, 6.2, 6.8) * (1 - ease(t, 7.4, 8.0));
    const w = lerp(600, 690, zoom), h = lerp(760, 1060, zoom), cx = 540, cy = 860;
    const fade = 1 - ease(t, 8.0, 8.4);
    ctx.globalAlpha = fade * ease(t, 0, 0.3); rrect(ctx, cx, cy, w, h, 44); ctx.fillStyle = PANEL; ctx.fill(); ctx.globalAlpha = 1;
    const fill = ease(t, 3.85, 4.15) * (1 - ease(t, 7.1, 7.7));
    return {
      field: { panel: [cx, cy, w / 2, h / 2], rad: 44, fill: fill * fade,
        inner: (inOut(t, 0.85, 1.25, 1.4, 2.0) * 0.95 + inOut(t, 7.2, 7.6, 7.8, 8.3) * 0.8) * fade,
        rip: t >= 4 && t < 5.6 ? t - 4 : -1, reach: 1.3 },
      top() {
        const load = 1 - ease(t, 3.7, 3.95);
        if (load > 0) {
          ctx.save(); ctx.globalAlpha = load * ease(t, 0.2, 0.5);
          ctx.strokeStyle = P.p5; ctx.lineWidth = 3; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(cx, cy - 190, 18, t * 5, t * 5 + 4.4); ctx.stroke();
          text(ctx, 'Rendering', cx, cy - 150, { size: 18, weight: 500, color: P.p5, alpha: 0.7 });
          ctx.restore();
        }
        const btn = inOut(t, 6.3, 6.5, 7.3, 7.5);
        for (let i = 0; i < 4; i++) {
          ctx.save(); ctx.globalAlpha = btn; ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.strokeStyle = 'rgba(255,255,255,0.6)';
          ctx.beginPath(); ctx.arc(cx + w / 2 - 34, cy + 120 + i * 50, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
        }
        if (t > 5.8 && t < 8.0) {     // the cursor comes in, clicks the last button twice, drifts away
          const k1 = ease(t, 5.8, 6.5), k2 = ease(t, 7.3, 8.0);
          const tx = cx + w / 2 - 34, ty = cy + 120 + 150;
          const x = lerp(lerp(900, tx, k1), 760, k2), y = lerp(lerp(1650, ty, k1), 1480, k2);
          const press = Math.max(inOut(t, 6.6, 6.66, 6.7, 6.8), inOut(t, 7.0, 7.06, 7.1, 7.2));
          cursor(ctx, x - 4, y - 4, press);
        }
      } };
  } },
  { end: 10.75, run(ctx, t) {         // the question
    const out = 1 - ease(t, 10.4, 10.7);
    const lines = [['How long do you', 900], ['think this took to make?', 985]];
    return { top() {
      let i = 0;
      for (const [line, y] of lines) {
        const words = line.split(' ');
        ctx.font = `700 62px ${SANS}`;
        let x = 540 - ctx.measureText(line).width / 2;
        for (const wd of words) {
          const k = ease(t, 8.5 + i * 0.07, 8.85 + i * 0.07);
          const ww = ctx.measureText(wd + ' ').width;
          text(ctx, wd, x, y + (1 - k) * 18, { size: 62, align: 'left', alpha: k * out, blur: (1 - k) * 10 + (1 - out) * 12 });
          x += ww; i++;
        }
      }
    } };
  } },
  { end: 14.0, run(ctx, t) {          // WELL
    const out = ease(t, 13.6, 14.0);
    return { top() {
      const k = ease(t, 10.85, 11.25);
      ctx.save(); ctx.translate(540 - out * 40, 820); ctx.scale(lerp(1.35, 1, k), lerp(1.35, 1, k));
      text(ctx, 'WELL', 0, 0, { size: 200, weight: 700, alpha: k * (1 - out), blur: (1 - k) * 22 + out * 16 });
      ctx.restore();
      ["It's not a", "motion designer's", 'timeline.'].forEach((l, i) => {
        const kk = ease(t, 11.3 + i * 0.15, 11.6 + i * 0.15);
        text(ctx, l, 540 - out * 60, 960 + i * 86, { size: 78, alpha: kk * (1 - out), blur: (1 - kk) * 12 + out * 16 });
      });
    } };
  } },
  { end: 16.5, run(ctx, t) {          // before → after, the wave rising through the panel
    const s = lerp(0.92, 1, ease(t, 14.0, 14.4)), w = 540 * s, h = 900 * s, cx = 540, cy = 880;
    const line = lerp(cy + h / 2 + 40, cy - h / 2 - 90, ease(t, 14.3, 16.0));
    const split = 40 * (1 - ease(t, 15.4, 16.3));
    ctx.save(); ctx.shadowColor = 'rgba(165,109,226,0.35)'; ctx.shadowBlur = 80;
    rrect(ctx, cx, cy, w, h, 48); ctx.fillStyle = PANEL; ctx.fill(); ctx.restore();
    beforeAfter(ctx, cx, cy, w, h, 48, line, () => lilacSide(ctx, cx, cy, w, h, 'Before', 'your screenshot'),
      () => deepSide(ctx, cx, cy, w, h, 'After', 'the glow shot', split));
    return { field: { panel: [cx, cy, w / 2, h / 2], rad: 48, inner: 0.95, outer: 0.35, sweep: line } };
  } },
  { end: 18.4, run(ctx, t) {          // ripple, then the name
    return { field: { panel: [540, 960, 540, 960], rad: 0, reach: 1.6, inner: ease(t, 16.5, 16.9) * 0.95, rip: t - 16.5 },
      top() {
        const k = ease(t, 16.95, 17.6);
        text(ctx, 'Reelglass', 540, 900, { size: 150, weight: 400, family: SERIF, alpha: k, split: (1 - k) * 46 + 2, blur: (1 - k) * 14 });
        text(ctx, 'screenshots → beat reels', 540, 990, { size: 30, weight: 500, color: P.p5, alpha: ease(t, 17.4, 17.8) });
      } };
  } },
  { end: 24.9, run(ctx, t) {          // showcase: flowing light, waves, particles
    if (t < 20.0) return { field: { panel: [540, 900, 260, 380], rad: 260, reach: 6, outer: 1, hue: 0.02 } };
    if (t < 21.8) return { field: { fill: 1, bright: 0.7, rings: 0.35, hue: lerp(0.15, 0.5, seg(t, 20, 21.8)), panel: [540, 960, 560, 980], rad: 0 } };
    return { field: { panel: [540, 960, 540, 960], rad: 0, reach: 1.4, inner: 0.6, bloom: 260 * inOut(t, 21.9, 22.3, 22.6, 23.4), bloomC: [540, 1330] },
      top() { particles(ctx, t, 21.9, { n: 1100 }); } };
  } },
  { end: 29.4, run(ctx, t) {          // controls: colours, outer flow, inner glow
    if (t < 26.4) {
      rrect(ctx, 540, 900, 700, 1120, 60); ctx.fillStyle = PANEL; ctx.fill();
      return { field: { panel: [540, 900, 350, 560], rad: 60, fill: 1, hue: lerp(0.55, 0.0, ease(t, 25.4, 26.2)) } };
    }
    if (t < 28.0) {
      const x = lerp(700, 620, ease(t, 26.4, 28.0));
      rrect(ctx, x, 880, 600, 1000, 56); ctx.fillStyle = PANEL; ctx.fill();
      return { field: { panel: [x, 880, 300, 500], rad: 56, outer: 1, inner: 0.3 } };
    }
    const g = ctx.createLinearGradient(0, 250, 0, 1750);
    g.addColorStop(0, P.p2); g.addColorStop(1, P.p1);
    rrect(ctx, 600, 1000, 900, 1500, 70); ctx.fillStyle = g; ctx.fill();
    return { field: { panel: [600, 1000, 450, 750], rad: 70, inner: 1 },
      top() {
        ctx.save(); rrect(ctx, 600, 1000, 900, 1500, 70); ctx.clip();
        text(ctx, 'Reel', 760 - ease(t, 28.0, 29.4) * 40, 1600, { size: 380, weight: 400, family: SERIF, align: 'left' });
        ctx.restore();
      } };
  } },
  { end: 31.4, run(ctx, t) {          // echoes
    return { field: { panel: [540, 900, 300, 400], rad: 300, rings: 1 - ease(t, 31.0, 31.4), hue: 0.08 + (t - 29.4) * 0.04 } };
  } },
  { end: 38.3, run(ctx, t) {          // the light UI scene: a card loads through the wave, then four at once
    ctx.fillStyle = LIGHT; ctx.fillRect(0, 0, W, H);
    if (t < 34.6) {
      const cx = 540, cy = 940, S = 1.4, w = 460 * S, h = 560 * S;
      const line = lerp(cy + h / 2 + 40, cy - h / 2 - 90, ease(t, 32.4, 33.5));
      beforeAfter(ctx, cx, cy, w, h, 30 * S, line, () => card(ctx, cx, cy, S, false, t * 6), () => card(ctx, cx, cy, S, true, 0));
      return { field: { panel: [cx, cy, w / 2, h / 2], rad: 30 * S, sweep: t > 32.3 && t < 33.8 ? line : -1,
        inner: inOut(t, 32.4, 32.8, 33.6, 34.4) * 0.8 } };
    }
    const spots = [[300, 700], [780, 700], [300, 1240], [780, 1240]];
    const s = lerp(0.9, 0.86, ease(t, 34.6, 35.0));
    return { top() {
      spots.forEach(([x, y], i) => {
        const k = seg(t, 34.8 + i * 0.6, 35.8 + i * 0.6);
        card(ctx, x, y, s, k > 0.55, t * 6);
        cardSweep(ctx, x, y, s, k);
      });
    } };
  } },
  { end: 41.3, run(ctx, t) {          // before → after again, with sparkle in the after layer
    const w = 560, h = 940, cx = 540, cy = 880;
    const line = lerp(cy + h / 2 + 40, cy - h / 2 - 90, ease(t, 38.6, 40.3));
    const fade = 1 - ease(t, 41.0, 41.3);
    ctx.globalAlpha = fade;
    beforeAfter(ctx, cx, cy, w, h, 48, line, () => lilacSide(ctx, cx, cy, w, h, 'Before', 'the layer you start with'),
      () => deepSide(ctx, cx, cy, w, h, 'After', 'the layer the wave brings in', 36 * (1 - ease(t, 39.8, 40.6))));
    ctx.globalAlpha = 1;
    return { field: { panel: [cx, cy, w / 2, h / 2], rad: 48, inner: 0.95 * fade, outer: 0.3 * fade, sweep: t < 40.6 ? line : -1 },
      top() { ctx.globalAlpha = fade; particles(ctx, t, 38.6, { n: 260, cy: cy + 200, rx: 260, ry: 200, clip: () => rrect(ctx, cx, cy, w, h, 48) }); ctx.globalAlpha = 1; } };
  } },
  { end: 45.0, run(ctx, t) {          // a bloom opens into the full flowing field
    const fill = ease(t, 41.9, 42.6);
    return { field: { panel: [540, 960, 560, 980], rad: 0, bloom: lerp(30, 760, ease(t, 41.3, 42.4)) * (1 - fill),
      fill, bright: 1, hue: 0.1 + (t - 41.3) * 0.03 } };
  } },
  { end: DUR, run(ctx, t) {           // end card
    const fill = 1 - ease(t, 45.0, 45.6);
    return { field: { panel: [540, 960, 560, 980], rad: 0, fill, reach: 1.6, inner: ease(t, 45.2, 45.8) * 0.8, hue: 0.2 },
      top() {
        const k = ease(t, 45.1, 45.8);
        text(ctx, 'Reelglass', 540, 900, { size: 150, weight: 400, family: SERIF, alpha: k, split: (1 - k) * 46 + 2, blur: (1 - k) * 14 });
        text(ctx, 'screenshots → beat reels', 540, 990, { size: 30, weight: 500, color: P.p5, alpha: ease(t, 45.6, 46.0) });
        text(ctx, 'A concept product. The example reel is real.', 540, 1800, { size: 20, weight: 500, color: P.p5, alpha: 0.6 * ease(t, 46.0, 46.4) });
      } };
  } },
];

export function draw(ctx, t) {
  field ??= createField([CORAL, P.p4, P.p5, ICE, P.p3].map(rgb));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H);
  const scene = SCENES.find((s) => t < s.end) ?? SCENES[SCENES.length - 1];
  const out = scene.run(ctx, t) ?? {};
  if (out.field && field.draw(t, out.field)) ctx.drawImage(field.canvas, 0, 0, W, H);
  out.top?.();
  caption(ctx, t);
}
