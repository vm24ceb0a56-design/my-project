// Montage shots 1–4. Each is drawn in landscape space (1920×1080) and the
// timeline turns it 90° clockwise into the portrait frame, as in the reference.
// bg(g, u) paints the backdrop; fg(ctx, u, bgc) paints glass over it (bgc = backdrop).
import { seg, lerp, easeOut, expoOut, backOut, smooth9, rr, glass, text, rand, glowDot, clamp } from './glass.js';

export const LW = 1920, LH = 1080;

// ── 1. AI assistant side panels, deep blue ───────────────────────────────
function particleMesh(g, u, cx, cy, color, n = 900) {
  const r = rand(3);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, b = r() * Math.PI * 2;
    const R = 220 + 90 * Math.cos(b + u * 1.5);
    const x = cx + Math.cos(a + u * 0.4) * R * 1.3, y = cy + Math.sin(a + u * 0.4) * R * 0.7 + Math.sin(b) * 60;
    g.fillStyle = color; g.globalAlpha = 0.25 + r() * 0.6;
    g.fillRect(x, y, 3, 3);
  }
  g.restore();
}

export const blue = {
  bg(g, u) {
    const r = g.createRadialGradient(900, 500, 50, 900, 500, 1200);
    r.addColorStop(0, '#16207a'); r.addColorStop(0.45, '#070b3a'); r.addColorStop(1, '#010210');
    g.fillStyle = r; g.fillRect(0, 0, LW, LH);
    particleMesh(g, u, 250, 980, '#3a7bff');
    glowDot(g, 1150, 160, 700, 'rgba(70,90,255,0.55)');
  },
  fg(ctx, u, bgc) {
    // bars, top to bottom: help (dark), evidence (blue), documentation, diagnostic
    const bars = [
      { t0: 0, y: 70, label: 'How can I help?', kind: 'dark' },
      { t0: 0.22, y: 330, label: 'Evidence-Based Clinical Reference', kind: 'blue' },
      { t0: 0.42, y: 580, label: 'Documentation', kind: 'frost' },
      { t0: 0.62, y: 830, label: 'Diagnostic Support + Treatment Planning', kind: 'frost' },
    ];
    const push = lerp(1.06, 1, easeOut(seg(u, 0, 1)));
    ctx.save(); ctx.translate(LW / 2, LH / 2); ctx.scale(push, push); ctx.translate(-LW / 2, -LH / 2);
    for (const b of [...bars].reverse()) {
      const k = expoOut(seg(u, b.t0, b.t0 + 0.35));
      if (k <= 0) continue;
      // each bar slides out from under the one above it
      const y = lerp(70, b.y, k), x = 110 + (1 - k) * 60, w = 1700, h = 220;
      ctx.save(); ctx.globalAlpha = clamp(k * 2);
      if (b.kind === 'dark') glass(ctx, bgc, x, y, w, h, 46, { tint: 'rgba(6,8,22,0.82)', tint2: 'rgba(12,16,50,0.7)', glow: 'rgba(80,110,255,0.9)', rim: 0.7 });
      if (b.kind === 'blue') glass(ctx, bgc, x, y, w, h, 40, { tint: 'rgba(40,64,255,0.95)', tint2: 'rgba(24,36,210,0.9)', glow: 'rgba(60,80,255,0.8)', rim: 0.6 });
      if (b.kind === 'frost') glass(ctx, bgc, x, y, w, h, 40, { tint: 'rgba(210,220,255,0.42)', tint2: 'rgba(160,170,220,0.22)', rim: 0.8 });
      text(ctx, b.label, x + 90, y + h / 2 + 18, { size: 54, weight: 400, color: b.kind === 'frost' ? 'rgba(20,24,50,0.85)' : '#e8ecff' });
      if (b.kind === 'dark') {
        glass(ctx, null, x + w - 300, y + 55, 250, 110, 32, { tint: 'rgba(40,50,110,0.9)', tint2: 'rgba(20,26,70,0.9)', shadow: 0, rim: 0.6 });
        text(ctx, '✦  Ask AI', x + w - 175, y + 124, { size: 36, align: 'center', weight: 500 });
      }
      ctx.restore();
    }
    ctx.restore();
    // ring button settles in at the end
    const kr = backOut(seg(u, 0.7, 1.0));
    if (kr > 0) {
      ctx.save(); ctx.globalAlpha = clamp(kr);
      ctx.strokeStyle = 'rgba(200,215,255,0.85)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(150, 540, 70 * kr, 0, 7); ctx.stroke();
      ctx.restore();
    }
  },
};

// ── 2. Fanned poster cards, red on white ─────────────────────────────────
const POSTERS = [
  ['CLASSICO', '#1b0b0d'], ['1990', '#e01f35'], ['NOW', '#f6e9ea'], ['Enter The Past', '#c8142a'],
  ['TELL ME', '#7a0a14'], ['BOLLY', '#e8323f'], ['GIRLS NIGHT', '#b30f22'], ['SOLD OUT', '#e01f35'], ['FTW', '#2a0a0e'],
];

function cube(ctx, x, y, s, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  const faces = [
    [[0, -s], [s * 0.87, -s / 2], [0, 0], [-s * 0.87, -s / 2], '#ff4b55'],
    [[-s * 0.87, -s / 2], [0, 0], [0, s], [-s * 0.87, s / 2], '#d3101f'],
    [[0, 0], [s * 0.87, -s / 2], [s * 0.87, s / 2], [0, s], '#a50814'],
  ];
  for (const [p1, p2, p3, p4, c] of faces) {
    ctx.beginPath(); ctx.moveTo(...p1); ctx.lineTo(...p2); ctx.lineTo(...p3); ctx.lineTo(...p4); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
}

export const red = {
  bg(g) {
    const r = g.createRadialGradient(900, 620, 80, 900, 620, 1250);
    r.addColorStop(0, '#ffffff'); r.addColorStop(0.45, '#fbd7da'); r.addColorStop(1, '#e8414f');
    g.fillStyle = r; g.fillRect(0, 0, LW, LH);
  },
  fg(ctx, u, bgc) {
    const spread = lerp(0.11, 0.155, smooth9(seg(u, 0, 1)));
    const spin = lerp(-0.18, 0.05, easeOut(seg(u, 0, 1)));
    ctx.save();
    ctx.translate(150, 1180);
    POSTERS.forEach(([label, col], i) => {
      ctx.save();
      ctx.rotate(-1.45 + spin + i * spread);
      ctx.translate(560 + i * 8, 0);
      ctx.transform(1, 0, -0.25, 1, 0, 0); // a little perspective lean
      const w = 560, h = 380;
      glass(ctx, null, 0, -h / 2, w, h, 26, { tint: col, tint2: 'rgba(120,0,16,0.85)', rim: 0.75, shadow: 0.25 });
      const light = col === '#f6e9ea';
      text(ctx, label, 34, -h / 2 + 110, { size: label.length > 8 ? 64 : 92, weight: 900, color: light ? '#c8142a' : '#fff', alpha: 0.95 });
      for (let k = 0; k < 4; k++) {
        ctx.fillStyle = light ? 'rgba(200,20,42,0.4)' : 'rgba(255,255,255,0.35)';
        ctx.fillRect(34, -h / 2 + 170 + k * 34, 260 - k * 40, 10);
      }
      ctx.restore();
    });
    ctx.restore();
    // floating cubes and a soft white pebble
    cube(ctx, lerp(1560, 1620, u), lerp(220, 180, u), 60, u * 1.2);
    cube(ctx, lerp(1250, 1290, u), 900, 26, 0.6 - u);
    cube(ctx, 160, lerp(260, 230, u), 18, u * 2);
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.shadowColor = 'rgba(160,40,50,0.35)'; ctx.shadowBlur = 40;
    ctx.beginPath(); ctx.ellipse(lerp(1720, 1700, u), 860, 110, 70, -0.4 + u * 0.3, 0, 7); ctx.fill();
    ctx.restore();
  },
};

// ── 3. Green dashboard, warp lines, counter ─────────────────────────────
export const green = {
  bg(g, u) {
    g.fillStyle = '#020503'; g.fillRect(0, 0, LW, LH);
    const r = rand(5);
    g.save(); g.translate(960, 540);
    for (let i = 0; i < 90; i++) {
      const a = r() * Math.PI * 2, s = (r() + u * 1.8) % 1;
      const d0 = 80 + s * s * 1100, d1 = d0 + 40 + s * 260;
      g.strokeStyle = `rgba(200,255,210,${0.08 + s * 0.4})`; g.lineWidth = 1 + s * 2;
      g.beginPath(); g.moveTo(Math.cos(a) * d0, Math.sin(a) * d0); g.lineTo(Math.cos(a) * d1, Math.sin(a) * d1); g.stroke();
    }
    g.restore();
    glowDot(g, 960, 560, 650, 'rgba(40,200,90,0.35)');
  },
  fg(ctx, u, bgc) {
    // ghost dashboards flying past
    const r = rand(9);
    for (let i = 0; i < 9; i++) {
      const s = (r() + u * 0.45) % 1, a = r() * Math.PI * 2;
      const z = 0.4 + s * 1.6, x = 960 + Math.cos(a) * (250 + s * 700), y = 540 + Math.sin(a) * (180 + s * 400);
      ctx.save(); ctx.globalAlpha = Math.sin(s * Math.PI) * 0.7;
      ctx.translate(x, y); ctx.scale(z, z);
      glass(ctx, null, -160, -100, 320, 200, 16, { tint: 'rgba(20,80,40,0.35)', tint2: 'rgba(0,30,10,0.2)', shadow: 0, rim: 0.45 });
      ctx.strokeStyle = 'rgba(90,255,140,0.35)'; ctx.lineWidth = 2; rr(ctx, -160, -100, 320, 200, 16); ctx.stroke();
      ctx.restore();
    }
    // hero card
    const pop = backOut(seg(u, 0, 0.35), 1.2);
    ctx.save(); ctx.translate(960, 560); ctx.rotate(-0.06 + u * 0.05); ctx.scale(1.2 + 0.25 * pop, 1.2 + 0.25 * pop);
    glass(ctx, bgc, -380, -190, 760, 380, 30, { tint: 'rgba(60,220,110,0.45)', tint2: 'rgba(10,90,40,0.55)', glow: 'rgba(60,255,120,0.7)', rim: 0.9 });
    text(ctx, 'Units sold', -320, -100, { size: 38, weight: 500, color: '#eafff0' });
    const n = Math.round(lerp(344156, 432468, smooth9(seg(u, 0.05, 0.95))));
    text(ctx, n.toLocaleString('en-US'), -320, 40, { size: 128, weight: 300, color: '#ffffff', track: -2 });
    // sparkline
    ctx.strokeStyle = 'rgba(140,255,170,0.95)'; ctx.lineWidth = 5; ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const x = -320 + i * 16, k = i / 40;
      const y = 140 - k * 60 * seg(u, 0, 0.9) - Math.sin(i * 0.9) * 14;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
    // coins bubbling out of the card
    const rc = rand(21);
    for (let i = 0; i < 14; i++) {
      const born = rc() * 0.7, life = seg(u, born, born + 0.5);
      if (life <= 0 || life >= 1) continue;
      const x = 960 + 300 + rc() * 150 - life * 260 * (0.5 + rc()), y = 560 - 60 + (rc() - 0.5) * 300 - life * 120;
      const s = 22 + rc() * 22;
      glowDot(ctx, x, y, s * 2.4, 'rgba(120,255,120,0.55)');
      ctx.fillStyle = 'rgba(190,255,160,0.95)'; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
      text(ctx, '$', x, y + s * 0.38, { size: s * 1.1, weight: 700, color: '#1f6b2a', align: 'center' });
    }
  },
};

// ── 4. "New Task" glass window, cyan terrain, "Plan Features" ────────────
function terrain(g, u) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let row = 0; row < 26; row++) {
    const y0 = 820 + row * 12;
    for (let x = 0; x < LW; x += 9) {
      const h = Math.sin(x * 0.011 + row * 0.6 + u * 2) * 50 + Math.sin(x * 0.031 - u * 3 + row) * 28;
      g.fillStyle = `rgba(40,190,255,${0.15 + row / 50})`;
      g.fillRect(x, y0 - Math.abs(h) * (1 - row / 30), 2.5, 2.5);
    }
  }
  g.restore();
}

function halftone(ctx, x, y, w, h, phase) {
  ctx.save(); rr(ctx, x, y, w, h, 30); ctx.clip();
  const g = ctx.createRadialGradient(x + w * 0.2, y + h * 1.4, 50, x + w * 0.2, y + h * 1.4, w);
  g.addColorStop(0, '#d8fbff'); g.addColorStop(0.45, '#2bb5c9'); g.addColorStop(1, 'rgba(10,30,40,0)');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(200,255,255,0.8)';
  for (let yy = y; yy < y + h; yy += 22) for (let xx = x; xx < x + w; xx += 22) {
    const d = Math.hypot(xx - x - w * 0.2, yy - y - h * 1.4) / w - phase;
    const s = clamp(1.2 - Math.abs(d - 0.75) * 4) * 6;
    if (s > 0.4) { ctx.beginPath(); ctx.arc(xx, yy, s, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}

export const plan = {
  bg(g, u) {
    g.fillStyle = '#000'; g.fillRect(0, 0, LW, LH);
    terrain(g, u);
  },
  fg(ctx, u, bgc) {
    // close-up of the panel corner, then a fast pull out to the whole window
    const z = lerp(3.0, 1, expoOut(seg(u, 0.42, 0.62)));
    const x = 180, y = 250, w = 880, h = 560;
    const px = lerp(x + 150, 900, expoOut(seg(u, 0.42, 0.62))), py = lerp(y + 120, 530, expoOut(seg(u, 0.42, 0.62)));
    ctx.save(); ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-px, -py);
    glass(ctx, bgc, x, y, w, h, 30, { tint: 'rgba(40,44,52,0.8)', tint2: 'rgba(20,22,28,0.85)', rim: 0.5 });
    halftone(ctx, x, y + h * 0.35, w, h * 0.65, u * 1.3);
    text(ctx, 'New Task', x + 40, y + 60, { size: 28, weight: 600 });
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x + 20, y + 90, w - 40, 2);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + 40, y + 130 + i * 44, 110, 12);
      ctx.fillStyle = 'rgba(130,200,255,0.55)'; ctx.fillRect(x + 220, y + 130 + i * 44, 420 - i * 30, 10);
      if (i === 2) break; // keep the halftone clear below
    }
    glass(ctx, null, x + 40, y + h - 110, 150, 64, 14, { tint: 'rgba(60,170,255,0.95)', tint2: 'rgba(30,120,240,0.95)', shadow: 0 });
    ctx.restore();
    // caption types in once the window is whole
    const k = seg(u, 0.5, 0.56);
    if (k > 0) {
      text(ctx, 'Plan', 1220, 575, { size: 80, weight: 600, align: 'left', alpha: k });
      const word = 'Features', n = Math.floor(seg(u, 0.58, 0.72) * word.length);
      if (n) {
        ctx.save(); ctx.shadowColor = 'rgba(60,190,255,0.95)'; ctx.shadowBlur = 30;
        text(ctx, word.slice(0, n), 1410, 575, { size: 80, weight: 600, color: '#53d1ff' });
        ctx.restore();
      }
    }
  },
};
