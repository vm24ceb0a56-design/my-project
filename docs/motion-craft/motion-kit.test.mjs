// Run: node --test docs/motion-craft/motion-kit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from './motion-kit.mjs';

const near = (a, b, eps = 1e-3) => assert.ok(Math.abs(a - b) <= eps, `${a} is not within ${eps} of ${b}`);

test('frames rounds seconds to whole frames and never returns 0 for a positive duration', () => {
  assert.equal(M.frames(0.5, 60), 30);
  assert.equal(M.frames(0.5, 24), 12);
  assert.equal(M.frames(0.001, 30), 1);
  assert.equal(M.frames(0, 30), 0);
});

test('every easing starts at 0 and ends at 1', () => {
  for (const name of ['linear', 'inQuad', 'outQuad', 'inOutQuad', 'inCubic', 'outCubic', 'inOutCubic', 'outQuart', 'outQuint', 'outExpo', 'inOutSine', 'outBack', 'inBack']) {
    near(M[name](0), 0, 1e-9); near(M[name](1), 1, 1e-9);
  }
});

test('cubicBezier matches known points', () => {
  const linear = M.cubicBezier(0, 0, 1, 1);
  near(linear(0.3), 0.3, 1e-5);
  const e = M.cubicBezier(0, 0, 1, 0.5); // value from the bezier-easing README: 0.5 -> 0.3125
  near(e(0.5), 0.3125, 1e-4);
  const sym = M.cubicBezier(0.42, 0, 0.58, 1); // ease-in-out is symmetric
  near(sym(0.5), 0.5, 1e-5);
  assert.throws(() => M.cubicBezier(-0.1, 0, 1, 1), RangeError);
});

test('critically damped spring does not overshoot; wobbly does', () => {
  near(M.dampingRatio(M.SPRINGS.default), 0.997, 1e-3);
  assert.ok(M.overshoot({ stiffness: 100, damping: 20 }) < 1e-6);
  assert.ok(M.overshoot(M.SPRINGS.wobbly) > 0.15);
});

test('spring starts at 0, ends at 1, and matches the analytic overshoot', () => {
  for (const cfg of Object.values(M.SPRINGS)) {
    const f = M.spring(cfg);
    near(f(0), 0, 1e-9); near(f(8), 1, 1e-3);
  }
  const cfg = M.SPRINGS.gentle, z = M.dampingRatio(cfg);
  near(M.overshoot(cfg), Math.exp((-z * Math.PI) / Math.sqrt(1 - z * z)), 2e-3);
});

test('stagger orders and totals', () => {
  assert.deepEqual(M.stagger(4, 0.1), [0, 0.1, 0.2, 0.30000000000000004]);
  assert.deepEqual(M.stagger(5, 1, { from: 'center' }), [2, 1, 0, 1, 2]);
  assert.deepEqual(M.stagger(3, 1, { from: 'end' }), [2, 1, 0]);
  const r = M.stagger(6, 1, { from: 'random', seed: 7 });
  assert.deepEqual([...r].sort(), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(r, M.stagger(6, 1, { from: 'random', seed: 7 }));
  near(M.staggerTotal([0, 0.05, 0.1], 0.4), 0.5);
});

test('type scale, leading snap and read time', () => {
  assert.deepEqual(M.typeScale(40, M.RATIOS.perfectFourth, 0, 3), [40, 53, 71, 95]);
  assert.equal(M.snapLeading(36, 1.35, 12), 48);
  assert.equal(M.snapLeading(40, 1.35, 12), 60); // 54 sits halfway, rounds up to the next baseline
  assert.equal(M.readTime('short'), 1.2);
  near(M.readTime('a'.repeat(45)), 3);
});

test('grid fields fit inside the margins', () => {
  const g = M.grid({ width: 1920, height: 1080, cols: 12, rows: 6, gutter: 24 });
  assert.equal(g.marginX, 96); assert.equal(g.marginY, 54);
  near(g.colWidth, 122); near(g.rowHeight, 142);
  const all = g.field(0, 0, 11, 5);
  near(all.x + all.w, 1920 - 96); near(all.y + all.h, 1080 - 54);
});

test('EBU safe areas', () => {
  assert.deepEqual(M.safeArea(1920, 1080), { x: 96, y: 54, w: 1728, h: 972 });
  assert.deepEqual(M.safeArea(1920, 1080, 'action'), { x: 67, y: 38, w: 1786, h: 1004 });
});

test('sRGB transfer functions round-trip and mixLinear is brighter than a gamma mix', () => {
  for (const v of [0, 0.01, 0.2, 0.5, 0.9, 1]) near(M.toSRGB(M.toLinear(v)), v, 1e-9);
  const mid = M.mixLinear([255, 0, 0], [0, 255, 0], 0.5);
  assert.deepEqual(mid, [188, 188, 0]); // a naive sRGB mix gives [128,128,0], visibly darker
});

test('premultiplied over', () => {
  const src = M.premultiply([1, 0, 0, 0.5]), dst = M.premultiply([0, 0, 1, 1]);
  const out = M.unpremultiply(M.over(src, dst));
  assert.deepEqual(out.map((v) => Math.round(v * 100) / 100), [0.5, 0, 0.5, 1]);
});

test('shutter samples are centred on the frame time', () => {
  const s = M.shutterSamples(1, { fps: 60, angle: 180, samples: 3 });
  near(s[0], 1 - 1 / 240, 1e-9); near(s[1], 1, 1e-9); near(s[2], 1 + 1 / 240, 1e-9);
});
