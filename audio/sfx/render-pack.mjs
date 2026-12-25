// Renders the sample pack into audio/sfx/pack/ plus a preview strip with 400 ms gaps.
// Usage: node audio/sfx/render-pack.mjs
import { mkdirSync } from 'node:fs';
import { click, pop, whoosh, impact, shimmer, riser, writeWav, SR } from './synth.mjs';

const OUT = new URL('./pack/', import.meta.url);
mkdirSync(OUT, { recursive: true });

const pack = {
  UI_Click_Matte_01: click('matte_card'),
  UI_Click_Matte_02: click('matte_card', { seed: 7, pitch: 1.06 }),
  UI_Click_Glass_01: click('glass_panel'),
  UI_Click_Wood_01: click('wood_tap'),
  UI_Click_Metal_01: click('metal_chip'),
  UI_Tick_ThinType_01: click('thin_type'),
  UI_Pop_Dot_01: pop('ui_dot'),
  UI_Pop_LiquidBlob_01: pop('liquid_blob'),
  UI_Pop_LiquidBlob_02: pop('liquid_blob', { pitch: 1.35 }),
  WHOOSH_Air_EaseOut_01: whoosh('ease_out', 600),
  WHOOSH_Air_EaseIn_01: whoosh('ease_in', 700),
  WHOOSH_Air_EaseInOut_01: whoosh('ease_in_out', 800),
  WHOOSH_Air_Overshoot_01: whoosh('overshoot', 450),
  IMPACT_BoldType_01: impact('bold_type'),
  SHIMMER_GlowGrid_01: shimmer('glowing_grid'),
  RISER_GrainCounter_01: riser('grain_counter', 2500),
};

const gap = Math.round(0.4 * SR);
const total = Object.values(pack).reduce((n, x) => n + x.length + gap, 0);
const preview = new Float32Array(total);
let at = 0;
for (const [name, x] of Object.entries(pack)) {
  writeWav(new URL(`${name}.wav`, OUT), x);
  preview.set(x, at);
  at += x.length + gap;
  console.log(`${name}.wav  ${((x.length / SR) * 1000).toFixed(0)} ms`);
}
writeWav(new URL('_preview_all.wav', OUT), preview);
// Phone-friendly copy of the preview (needs ffmpeg on PATH; skipped if missing).
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const wav = fileURLToPath(new URL('_preview_all.wav', OUT));
spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-c:a', 'aac', '-b:a', '192k', wav.replace(/\.wav$/, '.m4a')]);
