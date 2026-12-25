// node --test audio/sfx/
import test from 'node:test';
import assert from 'node:assert/strict';
import { click, pop, whoosh, impact, shimmer, riser, wavBytes, guard, SR } from './synth.mjs';

const peak = (x) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
// Energy at one frequency (Goertzel), normalised by length.
function bandEnergy(x, hz) {
  const k = (2 * Math.cos((2 * Math.PI * hz) / SR));
  let s1 = 0, s2 = 0;
  for (const v of x) { const s = v + k * s1 - s2; s2 = s1; s1 = s; }
  return (s1 * s1 + s2 * s2 - k * s1 * s2) / x.length;
}

test('writes a valid 16-bit mono WAV header with the right length', () => {
  const x = click('matte_card');
  const b = wavBytes(x);
  assert.equal(b.toString('ascii', 0, 4), 'RIFF');
  assert.equal(b.toString('ascii', 8, 12), 'WAVE');
  assert.equal(b.readUInt32LE(24), SR);
  assert.equal(b.readUInt16LE(34), 16);
  assert.equal(b.readUInt32LE(40), x.length * 2);
  assert.equal(b.length, 44 + x.length * 2);
});

test('every click stays under the decay cap, even a ringing material', () => {
  for (const m of ['matte_card', 'glass_panel', 'wood_tap', 'metal_chip', 'thin_type']) {
    const ms = (click(m).length / SR) * 1000;
    assert.ok(ms <= guard.clicks.decayCapMs, `${m} lasts ${ms.toFixed(1)} ms`);
  }
});

test('stems start and end at silence and never clip', () => {
  const ceiling = 10 ** (guard.levels.peakCeilingDbfs / 20) + 1e-6;
  for (const x of [click(), pop(), whoosh('ease_out', 500), impact(), shimmer(), riser('grain_counter', 1500)]) {
    assert.ok(Math.abs(x[0]) < 1e-3, 'first sample not silent');
    assert.ok(Math.abs(x[x.length - 1]) < 1e-3, 'last sample not silent');
    assert.ok(peak(x) <= ceiling, `peak ${peak(x)} above ceiling`);
  }
});

test('renders are deterministic for a seed and differ across seeds', () => {
  assert.deepEqual(click('matte_card', { seed: 9 }), click('matte_card', { seed: 9 }));
  assert.notDeepEqual(click('matte_card', { seed: 9 }), click('matte_card', { seed: 10 }));
});

test('whoosh keeps little energy below its high-pass floor', () => {
  const x = whoosh('ease_in_out', 800);
  assert.ok(bandEnergy(x, 2000) > 20 * bandEnergy(x, 60), 'too much low end in the whoosh');
});

test('ease-out whoosh peaks early and ease-in whoosh peaks late', () => {
  const peakPos = (x) => { let p = 0; x.forEach((v, i) => { if (Math.abs(v) > Math.abs(x[p])) p = i; }); return p / x.length; };
  assert.ok(peakPos(whoosh('ease_out', 600)) < 0.4);
  assert.ok(peakPos(whoosh('ease_in', 600)) > 0.6);
});
