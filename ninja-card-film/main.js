// Timeline. f is the reference frame number (30 fps). Fast moments are averaged over many sub-frames.
import { W, H, S, g, use, canvas, key, at, rect, lin } from './kit.js';
import { T, FRAMES, BLUR, SHUTTER } from './timing.js';
import { hero, buildHero } from './hero.js';
import { logo, buildLogo } from './logo.js';
import { split, buildSplit } from './split.js';
import { panels, buildPanels } from './panels.js';
import { palette, buildPalette } from './palette.js';
import { stage as keynote, buildStage } from './stage.js';
import { specimen, specimenBack, buildType, buildLight } from './type.js';
import { touch, buildCards } from './cards.js';
import { grid, buildGrid } from './grid.js';
import { hud, tint } from './hud.js';
[buildHero, buildLogo, buildSplit, buildPanels, buildPalette, buildStage, buildType, buildLight, buildCards, buildGrid].forEach((b) => b());
const cut = (x, y, w, h, fn, dx = 0, dy = 0) => { if (w <= 0 || h <= 0) return; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(dx, dy); fn(); g.restore(); };
function scene(f) {
  if (f < 49.4) return hero(f);
  if (f < 94.2) return logo(f);
  if (f < 109.5) { const x = key(f, T.p1Edge); rect(0, 0, W, H, '#000819'); cut(0, 0, x, H, () => { logo(f); rect(W - 1, 0, 160, H, '#f0f2f0'); }, x - W + key(f, T.p1Lead)); rect(x, 0, 22, H, lin(x, 0, x + 22, 0, [0, 'rgba(116,159,217,.85)'], [.5, 'rgba(56,96,163,.4)'], [1, 'rgba(8,31,82,0)'])); return cut(x, 0, W - x, H, () => split(f)); }
  if (f < 128.3) return split(f);
  if (f < 142.2) { const up = H - key(f, T.p2Dark); split(f, -up * .34); rect(0, 0, W, H, `rgba(0,3,25,${key(f, T.p2Dim)})`); return panels(f); }
  if (f < 182.6) return panels(f);
  if (f < 204) { panels(f); return palette(f); }
  if (f < 242.2) return palette(f);
  if (f < 253) { palette(f); const v = key(f, T.wipeVeil); if (v > 0) rect(0, 0, W, H, `rgba(21,53,115,${v})`); return cut(0, 0, key(f, T.wipe), H, () => keynote(f)); }
  if (f < 285.6) return keynote(f);
  if (f < 304) { const x = key(f, T.p3Edge); if (x > 0) { rect(0, 0, W, H, '#01040c'); keynote(f, key(f, T.p3Old)); } return cut(x, 0, W, H, () => specimen(f), x); }
  if (f < 321.4) return specimen(f);
  if (f < 336) { const y = key(f, T.p4Top); specimenBack(f); return cut(0, y, W, H, () => touch(f, y)); }
  if (f < 358.4) return touch(f);
  if (f < 374) { const x = key(f, T.p5Edge); if (x > 0) cut(0, 0, x, H, () => touch(f), (x - W) * .985); return cut(x, 0, W, H, () => grid(f), x); }
  return grid(f);
}
const stage = document.getElementById('c').getContext('2d', { willReadFrequently: true }), buf = canvas(W * S, H * S).getContext('2d'), sum = canvas(W * S, H * S).getContext('2d', { colorType: 'float16' });
const draw = (f) => { use(buf); buf.setTransform(1, 0, 0, 1, 0, 0); buf.globalAlpha = 1; buf.globalCompositeOperation = 'source-over'; buf.filter = 'none'; buf.save(); buf.scale(S, S); scene(f); buf.restore(); };
window.DUR = FRAMES / 30;
window.render = (t) => {
  const f = Math.min(t * 30, FRAMES - .01), b = BLUR.find((q) => f >= q[0] && f < q[1]), n = b ? b[2] : 1;
  // running mean in half-float, so many light samples add up without rounding steps
  for (let i = 0; i < n; i++) { draw(b ? f + ((i + .5) / n - .5) * (b[3] || SHUTTER) : f); sum.globalAlpha = 1 / (i + 1); sum.drawImage(buf.canvas, 0, 0); }
  stage.drawImage(sum.canvas, 0, 0); tint(stage, f >= 55 && f < 94 ? Math.max(1 - (f - 55), (f - 88) / 6, 0) : 1); hud(stage, f);
};
