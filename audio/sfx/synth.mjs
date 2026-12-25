// Offline SFX synth: builds clicks, pops, whooshes, impacts, shimmers and granular risers from the
// lookup tables in docs/sound-design/tables. Zero dependencies; Node 18+. Output: Float32Array at SR.
import { readFileSync, writeFileSync } from 'node:fs';

const TABLES = new URL('../../docs/sound-design/tables/', import.meta.url);
const load = (name) => JSON.parse(readFileSync(new URL(name, TABLES), 'utf8'));
export const materials = load('material-dsp.json').materials;
export const motion = load('motion-audio.json');
export const guard = load('mix-guardrails.json');
export const SR = 48000;

const TAU = 2 * Math.PI;
const ms = (x) => Math.round((x / 1000) * SR);
const dbToGain = (db) => 10 ** (db / 20);

// Seeded PRNG (mulberry32) so every render is repeatable.
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// RBJ biquad. Coefficients can change per sample for sweeps (pass a function of i for hz).
function biquad(type, x, hz, q = 0.707) {
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const f = Math.min(typeof hz === 'function' ? hz(i) : hz, SR * 0.45);
    const w = (TAU * f) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q);
    let b0, b1, b2;
    if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; }
    else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; }
    else { b0 = al; b1 = 0; b2 = -al; } // band-pass, 0 dB peak
    const a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
    const out = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = out; y[i] = out;
  }
  return y;
}
export const lowpass = (x, hz, q) => biquad('lp', x, hz, q);
export const highpass = (x, hz, q) => biquad('hp', x, hz, q);
export const bandpass = (x, hz, q) => biquad('bp', x, hz, q);

const noise = (n, r) => Float32Array.from({ length: n }, () => r() * 2 - 1);
const expDecay = (i, decayMs) => Math.exp((-i / SR) * (6.9 / (decayMs / 1000))); // -60 dB at decayMs

function mix(len, ...parts) {
  const out = new Float32Array(len);
  for (const [sig, gain = 1, offset = 0] of parts) {
    for (let i = 0; i < sig.length && i + offset < len; i++) out[i + offset] += sig[i] * gain;
  }
  return out;
}

// Modal bank: parallel decaying sines (Smith, Physical Audio Signal Processing, modal synthesis).
function modes(len, list, pitch = 1) {
  const out = new Float32Array(len);
  for (const [hz, g, dMs] of list) {
    for (let i = 0; i < len; i++) out[i] += g * Math.sin((TAU * hz * pitch * i) / SR) * expDecay(i, dMs);
  }
  return out;
}

// Guardrails: raised-cosine fades, end trimmed back to a zero crossing, peak at the ceiling.
export function finish(x, { peakDb = guard.levels.peakCeilingDbfs } = {}) {
  let top = 0;
  for (const v of x) top = Math.max(top, Math.abs(v));
  let end = x.length;
  while (end > 2 && Math.abs(x[end - 1]) < top * 1e-4) end--; // drop the tail below -80 dB
  for (let i = end - 1; i > end - ms(5) && i > 1; i--) {
    if (Math.sign(x[i]) !== Math.sign(x[i - 1])) { end = i; break; }
  }
  const y = x.slice(0, end);
  const fi = Math.max(1, ms(guard.fades.inMs)), fo = Math.max(1, ms(guard.fades.outMs));
  for (let i = 0; i < Math.min(fi, y.length); i++) y[i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / fi);
  for (let i = 0; i < Math.min(fo, y.length); i++) y[y.length - 1 - i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / fo);
  let peak = 0;
  for (const v of y) peak = Math.max(peak, Math.abs(v));
  const g = peak > 0 ? dbToGain(peakDb) / peak : 0;
  for (let i = 0; i < y.length; i++) y[i] *= g;
  return y;
}

// ---- generators ----------------------------------------------------------------------------

export function click(name = 'matte_card', { seed = 1, pitch = 1 } = {}) {
  const m = materials[name];
  const decayMs = Math.min(m.decayMs, guard.clicks.decayCapMs);
  const len = ms(decayMs);
  const r = rng(seed);
  // Excitation: a sharp transient (impulseMs) plus a quieter noisy tail that fades over decayMs.
  const burst = noise(len, r).map((v, i) => v * (expDecay(i, m.impulseMs * 4) + 0.12 * expDecay(i, decayMs)));
  const body = mix(len, [bandpass(burst, m.noiseBand.hz * pitch, m.noiseBand.q), 1.5], [modes(len, m.modes.map(([f, g, d]) => [f, g, Math.min(d, decayMs)]), pitch), 0.6]);
  return finish(highpass(body, m.highpassHz));
}

export function pop(name = 'liquid_blob', { pitch = 1 } = {}) {
  const m = materials[name];
  const len = ms(m.attackMs + m.decayMs);
  const att = Math.max(1, ms(m.attackMs)), chirp = ms(m.chirpMs);
  const out = new Float32Array(len);
  let phase = 0;
  for (let i = 0; i < len; i++) {
    const k = Math.min(i / chirp, 1);
    phase += (TAU * m.baseHz * pitch * m.chirpRatio ** k) / SR; // exponential upward chirp
    const env = i < att ? i / att : expDecay(i - att, m.decayMs);
    out[i] = Math.sin(phase) * env;
  }
  return finish(highpass(out, m.highpassHz));
}

// Cubic-bezier easing: returns y for x, solved by bisection (CSS-style curve).
export function bezier([x1, y1, x2, y2]) {
  const b = (t, a, c) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * c + t ** 3;
  return (x) => {
    let lo = 0, hi = 1;
    for (let k = 0; k < 40; k++) { const t = (lo + hi) / 2; if (b(t, x1, x2) < x) lo = t; else hi = t; }
    return b((lo + hi) / 2, y1, y2);
  };
}

// Whoosh whose loudness and filter centre follow the easing curve's speed.
export function whoosh(curve = 'ease_out', durMs = 600, { seed = 2, material = 'air' } = {}) {
  const m = materials[material];
  const ease = bezier(motion.curves[curve].bezier);
  const len = ms(durMs), steps = 256;
  const speed = [];
  for (let k = 0; k < steps; k++) speed.push(Math.abs(ease((k + 1) / steps) - ease(k / steps)));
  const peak = Math.max(...speed) || 1;
  const v = (i) => {
    const s = speed[Math.min(steps - 1, Math.floor((i / len) * steps))] / peak;
    return curve === 'linear' ? 0.5 : s;
  };
  const minDb = motion.mapping.gainDb.minDb;
  const hp = Math.max(m.highpassHz, guard.whooshes.highpassMinHz);
  const n = noise(len, rng(seed));
  const swept = bandpass(n, (i) => m.lowHz * (m.highHz / m.lowHz) ** v(i), m.bandQ);
  const shaped = swept.map((x, i) => x * dbToGain(minDb * (1 - v(i))) * Math.min(1, (len - i) / ms(20)));
  return finish(highpass(highpass(shaped, hp), hp));
}

// Three-layer impact: sub thump + mid body + high click (offsets and gains from the guardrails).
export function impact(name = 'bold_type', { seed = 3 } = {}) {
  const m = materials[name], L = guard.impact.layers;
  const len = ms(Math.max(m.sub.decayMs, m.body.decayMs) + 20);
  const sub = new Float32Array(len);
  let ph = 0;
  for (let i = 0; i < len; i++) {
    const hz = m.sub.endHz + (m.sub.startHz - m.sub.endHz) * Math.exp(-i / ms(40));
    ph += (TAU * hz) / SR;
    sub[i] = Math.sin(ph) * expDecay(i, m.sub.decayMs);
  }
  const r = rng(seed);
  const body = bandpass(noise(len, r), m.body.hz, m.body.q).map((x, i) => x * 3 * expDecay(i, m.body.decayMs));
  const tick = bandpass(noise(ms(20), r), m.click.hz, m.click.q).map((x, i) => x * 2 * expDecay(i, m.click.decayMs));
  const out = mix(len,
    [lowpass(sub, L.sub.lowpassHz), L.sub.gain, ms(L.sub.offsetMs)],
    [body, L.body.gain, ms(L.body.offsetMs)],
    [tick, L.click.gain, ms(L.click.offsetMs)]);
  return finish(out);
}

export function shimmer(name = 'glowing_grid', { seed = 4 } = {}) {
  const m = materials[name];
  const len = ms(m.attackMs + m.decayMs), att = ms(m.attackMs), r = rng(seed);
  const out = new Float32Array(len);
  for (const hz of m.partialsHz) {
    const f = hz * 2 ** (((r() * 2 - 1) * m.detuneCents) / 1200), p0 = r() * TAU;
    for (let i = 0; i < len; i++) out[i] += Math.sin(p0 + (TAU * f * i) / SR);
  }
  const shaped = out.map((x, i) => {
    const env = i < att ? i / att : expDecay(i - att, m.decayMs);
    return x * env * (0.75 + 0.25 * Math.sin((TAU * m.tremoloHz * i) / SR));
  });
  return finish(highpass(shaped, m.highpassHz));
}

// Granular riser: Gaussian-windowed sine grains whose rate climbs until they fuse into a tone.
// Pitch steps through a pentatonic scale while grains are still heard separately, then glides.
export function riser(name = 'grain_counter', durMs = 2500, { seed = 5 } = {}) {
  const m = materials[name], len = ms(durMs), g = ms(m.grainMs), r = rng(seed);
  const scale = motion.pitchSteps.counter.semitones;
  const fuseRate = 20;
  const out = new Float32Array(len + g);
  let t = 0, n = 0;
  while (t < len) {
    const k = t / len;
    const rate = m.startRateHz * (m.endRateHz / m.startRateHz) ** k;
    let hz;
    if (rate < fuseRate) {
      const deg = scale[n % scale.length] + 12 * Math.floor(n / scale.length);
      hz = Math.min(m.startHz * 2 ** (deg / 12), m.endHz);
    } else hz = m.endHz;
    const jitter = 1 + (r() * 2 - 1) * 0.004;
    for (let i = 0; i < g; i++) {
      const w = Math.exp(-0.5 * ((i - g / 2) / (g / 6)) ** 2); // Gaussian grain envelope
      out[t + i] += w * Math.sin((TAU * hz * jitter * i) / SR) * (0.4 + 0.6 * k);
    }
    t += Math.max(1, Math.round(SR / rate));
    n++;
  }
  return finish(out);
}

// ---- WAV I/O -------------------------------------------------------------------------------

export function wavBytes(x, sr = SR) {
  const buf = Buffer.alloc(44 + x.length * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + x.length * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 2);
  return buf;
}
export const writeWav = (path, x) => writeFileSync(path, wavBytes(x));
