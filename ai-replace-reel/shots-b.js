// Montage shots 5–8, same contract as shots-a.js.
import { seg, lerp, easeOut, expoOut, backOut, smooth9, rr, glass, text, rand, glowDot, clamp, font } from './glass.js';
import { LW, LH } from './shots-a.js';

// ── 5. Glass phone, green ribbon, "Faster" ─────────────────────────────
function clover(ctx, s, a) {
  ctx.save(); ctx.rotate(a);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    const g = ctx.createLinearGradient(0, 0, 0, -s);
    g.addColorStop(0, '#16d64a'); g.addColorStop(1, '#7dff6a');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, -s * 0.52, s * 0.42, s * 0.55, 0, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#062010'; ctx.font = font(800, s * 0.5); ctx.textAlign = 'center';
  ctx.fillText('+', 0, s * 0.17);
  ctx.restore();
}

function ribbon(ctx, u) {
  // a fat glossy tube that draws itself on round the phone
  const path = new Path2D('M 1940 210 C 1500 120 1120 140 1010 330 C 900 520 1220 640 1060 800 C 920 940 560 900 380 1100');
  const len = 2600, k = easeOut(seg(u, 0, 0.85));
  ctx.save();
  ctx.lineCap = 'round';
  ctx.setLineDash([len * k, len]);
  const g = ctx.createLinearGradient(380, 1100, 1940, 200);
  g.addColorStop(0, '#0fd45a'); g.addColorStop(0.5, '#4dff8f'); g.addColorStop(1, '#0fbf55');
  ctx.strokeStyle = g; ctx.lineWidth = 92; ctx.stroke(path);
  ctx.strokeStyle = 'rgba(230,255,235,0.55)'; ctx.lineWidth = 16;
  ctx.translate(-10, -18); ctx.stroke(path);
  ctx.restore();
}

export const phone = {
  bg(g, u) {
    g.fillStyle = '#fbfbfa'; g.fillRect(0, 0, LW, LH);
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2;
    rr(g, 1180, 60, 420, 1100, 210); g.stroke();
    g.beginPath(); g.moveTo(0, 520); g.lineTo(LW, 520); g.stroke();
    const d = u * 90;
    g.fillStyle = '#0c0c0c';
    g.font = font(500, 300); g.fillText('ever ever', -120 - d, 1050);
    g.font = font(400, 300); g.fillText('Faster than', 980 + d * 0.6, 380);
  },
  fg(ctx, u, bgc) {
    ctx.save();
    ctx.translate(lerp(960, 930, u), 560);
    ctx.rotate(lerp(-0.08, -0.02, u));
    ctx.transform(1, 0.08, -0.35, 0.78, 0, 0); // lying back in 3D
    glass(ctx, bgc, -330, -300, 660, 600, 70, { tint: 'rgba(14,18,40,0.95)', tint2: 'rgba(6,8,22,0.95)', rim: 0.85, shadow: 0.5 });
    ctx.fillStyle = 'rgba(0,0,0,0.9)'; rr(ctx, -40, -280, 80, 24, 12); ctx.fill();
    const s = lerp(70, 150, backOut(seg(u, 0.05, 0.6)));
    clover(ctx, s, u * 0.9);
    ctx.restore();
    ribbon(ctx, u);
  },
};

// ── 6. Kinetic word rows on lavender ─────────────────────────────────
const WORDS = ['Taken', 'Open to chat', 'Complicated', 'Romantically via', 'Single'];

export const words = {
  bg(g) { g.fillStyle = '#b59be3'; g.fillRect(0, 0, LW, LH); },
  fg(ctx, u, bgc) {
    const step = 0.13, n = u / step, idx = Math.floor(n), f = n - idx;
    const ease = expoOut(clamp(f / 0.55));
    const rowH = 250, off = (idx + ease) * rowH;
    // glass lens across the active row
    glass(ctx, bgc, 40, 400, LW - 80, 260, 120, { tint: 'rgba(255,255,255,0.28)', tint2: 'rgba(255,255,255,0.06)', rim: 0.9, shadow: 0.12 });
    for (let i = -6; i < 8; i++) {
      const w = WORDS[((i + idx) % WORDS.length + WORDS.length) % WORDS.length];
      const y = 615 + (i - 1) * rowH - ease * rowH;
      const active = Math.abs(y - 615) < rowH / 2;
      ctx.save();
      if (active) ctx.filter = 'none';
      text(ctx, w, 120, y, { size: 230, weight: active ? 800 : 700, color: active ? '#0b0b0b' : 'rgba(250,245,255,0.72)', track: -4 });
      ctx.restore();
    }
    // red cursor flick
    const cx = 120 + 820 + Math.sin(u * 20) * 30, cy = 470 + Math.cos(u * 17) * 10;
    ctx.fillStyle = '#e5172d'; rr(ctx, cx, cy, 40, 16, 8); ctx.fill();
    // smear out at the end
    const sm = seg(u, 0.75, 1);
    if (sm > 0) {
      ctx.save(); ctx.globalAlpha = sm; ctx.filter = `blur(${sm * 18}px)`;
      ctx.translate(0, 540); ctx.scale(1, 1 + sm * 3); ctx.translate(0, -540);
      text(ctx, 'Open to chat', 120, 615, { size: 240, weight: 900, color: '#0b0b0b' });
      ctx.filter = 'none';
      ctx.strokeStyle = '#e5172d'; ctx.lineWidth = 30; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(520, 520); ctx.lineTo(520 + 260 * sm, 560); ctx.stroke();
      ctx.restore();
    }
  },
};

// ── 7. Trading app glass sidebar ─────────────────────────────────────
function icon(ctx, kind, x, y, c) {
  ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.lineJoin = 'round';
  if (kind === 'home') {
    ctx.beginPath(); ctx.moveTo(x, y + 25); ctx.lineTo(x + 35, y - 10); ctx.lineTo(x + 70, y + 25);
    ctx.lineTo(x + 70, y + 70); ctx.lineTo(x, y + 70); ctx.closePath(); ctx.stroke();
  } else {
    for (const [dx, h] of [[10, 60], [45, 40]]) {
      ctx.strokeRect(x + dx - 9, y + 35 - h / 2, 18, h);
      ctx.beginPath(); ctx.moveTo(x + dx, y + 35 - h / 2 - 16); ctx.lineTo(x + dx, y + 35 + h / 2 + 16); ctx.stroke();
    }
  }
  ctx.restore();
}

export const trade = {
  bg(g, u) {
    const r = g.createRadialGradient(700, 300, 50, 700, 300, 1500);
    r.addColorStop(0, '#2b1d48'); r.addColorStop(0.5, '#120b20'); r.addColorStop(1, '#050308');
    g.fillStyle = r; g.fillRect(0, 0, LW, LH);
    glowDot(g, 400 + u * 100, 400, 600, 'rgba(150,100,255,0.25)');
  },
  fg(ctx, u, bgc) {
    ctx.save();
    const z = lerp(1.5, 1.66, smooth9(u));
    ctx.translate(960, 540); ctx.rotate(lerp(0.05, 0.02, u)); ctx.scale(z, z); ctx.translate(-600, -470);
    glass(ctx, bgc, 80, 40, 1240, 1080, 60, { tint: 'rgba(60,44,96,0.55)', tint2: 'rgba(16,10,30,0.7)', rim: 0.6 });
    // logo arc
    ctx.strokeStyle = '#eee'; ctx.lineWidth = 9;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(190, 150, 20 + i * 14, Math.PI, 2 * Math.PI); ctx.stroke(); }
    // highlight pill slides from Home to Trade
    const k = expoOut(seg(u, 0.32, 0.55));
    const py = lerp(220, 400, k);
    glass(ctx, null, 130, py, 560, 140, 40, { tint: `rgba(140,110,230,${0.15 + 0.35 * k})`, tint2: 'rgba(80,60,160,0.25)', shadow: 0, rim: 0.7 });
    icon(ctx, 'home', 190, 255, k < 0.5 ? '#fff' : 'rgba(255,255,255,0.7)');
    text(ctx, 'Home', 330, 315, { size: 64, weight: 500, color: k < 0.5 ? '#fff' : 'rgba(255,255,255,0.75)' });
    icon(ctx, 'trade', 190, 435, k > 0.5 ? '#d8c6ff' : 'rgba(255,255,255,0.6)');
    text(ctx, 'Trade', 330, 495, { size: 64, weight: 500, color: k > 0.5 ? '#fff' : 'rgba(255,255,255,0.65)' });
    text(ctx, 'Trade Futures', 190, 680, { size: 56, weight: 400, color: 'rgba(255,255,255,0.75)' });
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(720, 120, 3, 800);
    // market panel on the right
    glass(ctx, bgc, 800, 780, 460, 260, 40, { tint: 'rgba(40,30,66,0.7)', tint2: 'rgba(16,10,30,0.8)', rim: 0.5 });
    ctx.fillStyle = '#f7931a'; ctx.beginPath(); ctx.arc(870, 850, 30, 0, 7); ctx.fill();
    text(ctx, '₿', 870, 864, { size: 38, weight: 800, align: 'center' });
    text(ctx, 'BTC/USD', 920, 845, { size: 32, weight: 600 });
    text(ctx, 'Bitcoin', 920, 880, { size: 26, color: 'rgba(255,255,255,0.6)' });
    text(ctx, 'Market Chart', 840, 950, { size: 30, color: 'rgba(255,255,255,0.75)' });
    text(ctx, '1m      15m', 840, 1010, { size: 30, color: 'rgba(255,255,255,0.6)' });
    ctx.restore();
  },
};

// ── 8. Cloud of clip thumbnails bursting, violet ───────────────────────
const THUMBS = (() => {
  const r = rand(42), list = [];
  for (let i = 0; i < 120; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r());
    list.push({ a, d, out: 380 + r() * 700, hue: Math.floor(r() * 360), spin: (r() - 0.5) * 2, w: 120 + r() * 50 });
  }
  return list;
})();

export const clips = {
  bg(g, u) {
    g.fillStyle = '#5a25e6'; g.fillRect(0, 0, LW, LH);
    g.lineCap = 'round'; g.lineWidth = 60;
    g.strokeStyle = '#ff6fe0';
    g.beginPath(); g.moveTo(-40, 120 + u * 40); g.bezierCurveTo(200, 0, 300, 160, 420, -40); g.stroke();
    g.strokeStyle = '#7ff0a8';
    g.beginPath(); g.moveTo(1500, 1140); g.bezierCurveTo(1650, 900 - u * 60, 1800, 1000, 1980, 820); g.stroke();
  },
  fg(ctx, u, bgc) {
    const burst = expoOut(seg(u, 0.45, 0.85));
    const cx = 1000, cy = 560;
    for (const t of THUMBS) {
      const a = t.a + u * 0.6 * (1 - burst);
      const d = t.d * 190 + burst * t.out * 1.25;
      const x = cx + Math.cos(a) * d * 1.5, y = cy + Math.sin(a) * d * 0.9;
      const w = t.w * (1 - burst * 0.1), h = w * 0.75;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t.spin * 0.1);
      glass(ctx, null, -w / 2, -h / 2, w, h, 8, {
        tint: `hsla(${t.hue},65%,62%,0.95)`, tint2: `hsla(${(t.hue + 40) % 360},55%,30%,0.95)`, rim: 0.9, shadow: 0.2,
      });
      ctx.fillStyle = 'rgba(255,230,210,0.85)';
      ctx.beginPath(); ctx.arc(0, -h * 0.08, h * 0.2, 0, 7); ctx.fill();
      ctx.restore();
    }
    // headline swaps as the cloud bursts
    const a1 = 1 - seg(u, 0.42, 0.55), a2 = seg(u, 0.55, 0.7);
    if (a1 > 0) {
      text(ctx, 'Dozens', 120 - (1 - a1) * 200, 200, { size: 96, weight: 700, alpha: a1 });
      text(ctx, 'of clips', 1350 + (1 - a1) * 200, 1000, { size: 96, weight: 700, alpha: a1 });
    }
    if (a2 > 0) {
      const s = lerp(0.9, 1, easeOut(a2));
      ctx.save(); ctx.translate(960, 540); ctx.scale(s, s);
      glass(ctx, bgc, -620, -150, 1240, 300, 60, { tint: 'rgba(255,255,255,0.22)', tint2: 'rgba(255,255,255,0.06)', rim: 0.9, shadow: 0.2 });
      text(ctx, 'Weeks worth', 0, -15, { size: 110, weight: 800, align: 'center', alpha: a2 });
      text(ctx, 'of content', 0, 100, { size: 90, weight: 600, align: 'center', alpha: a2 });
      ctx.restore();
    }
  },
};
