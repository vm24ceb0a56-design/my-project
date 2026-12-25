// Node renderer (no browser needed). Needs @napi-rs/canvas: `npm i @napi-rs/canvas` in a tools folder,
// then NAPI_CANVAS_DIR=/that/folder node render.mjs ...
//   node render.mjs frames [first] [last] [outDir] [processes]  -> PNG frames f_00000.png ...
//   node render.mjs stills t1,t2,... [outDir]                    -> PNG stills t_12.340.png
//   node render.mjs cues                                         -> cues.json + SFX-TIMING.md
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const req = createRequire(join(process.env.NAPI_CANVAS_DIR || here, 'x.js'));
const { createCanvas, loadImage, GlobalFonts, Image, Path2D } = req('@napi-rs/canvas');
globalThis.Path2D ??= Path2D; // scenes build Path2D shapes, as in the browser
GlobalFonts.registerFromPath(join(here, 'fonts/ArchivoBlack.ttf'), 'Archivo');
GlobalFonts.registerFromPath(join(here, 'fonts/InstrumentSerif-Italic.ttf'), 'ISerif');
GlobalFonts.registerFromPath(join(here, 'fonts/JetBrainsMono.ttf'), 'Mono');

const { setCanvasFactory } = await import('./lib.js');
setCanvasFactory((w, h) => createCanvas(w, h));
const { setup, renderFrame, DUR, CUES } = await import('./main.js');
const thumbs = await Promise.all(readdirSync(join(here, 'thumbs')).filter((f) => f.endsWith('.jpg')).sort().map((f) => loadImage(join(here, 'thumbs', f))));
// footage: frames from the Claude-made clips, decoded on demand (sync), last frame per clip cached
const FOOT = {}, footCache = {};
for (const n of readdirSync(join(here, 'footage')).filter((d) => !d.includes('.'))) FOOT[n] = readdirSync(join(here, 'footage', n)).filter((f) => f.endsWith('.jpg')).sort();
function footage(name, i) {
  const list = FOOT[name]; if (!list || !list.length) return null;
  const f = list[Math.min(i, list.length - 1)], key = `${name}/${f}`;
  if (footCache[name]?.key !== key) { const im = new Image(); im.src = readFileSync(join(here, 'footage', name, f)); footCache[name] = { key, im }; }
  return footCache[name].im;
}
setup(thumbs, footage);

const FPS = 60, canvas = createCanvas(1920, 1080), ctx = canvas.getContext('2d');
async function shoot(t, path) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  ctx.fillStyle = '#111314'; ctx.fillRect(0, 0, 1920, 1080);
  renderFrame(ctx, t);
  writeFileSync(path, await canvas.encode('png'));
}
const [mode = 'frames', ...rest] = process.argv.slice(2);

if (mode === 'stills') {
  const [list, out = join(here, 'stills')] = rest; mkdirSync(out, { recursive: true });
  for (const t of list.split(',').map(Number)) await shoot(t, join(out, `t_${t.toFixed(3)}.png`));
} else if (mode === 'cues') {
  writeFileSync(join(here, 'cues.json'), JSON.stringify(CUES.map(([t, sound, what]) => ({ t, frame: Math.round(t * FPS), sound, what })), null, 1) + '\n');
  const tc = (t) => { const f = Math.round(t * FPS); return `00:${String(Math.floor(f / FPS)).padStart(2, '0')}:${String(f % FPS).padStart(2, '0')}`; };
  const md = ['# Picture map: IN BETWEEN v3, cut to the approved gravity track', '',
    `Picture: 1920x1080, 60 fps, ${DUR.toFixed(3)} s (2305 frames), cut to in-between-theme-v4-gravity (138.46 BPM, 26 frames a beat, 104 a bar). Timecode is 00:seconds:frames at 60 fps.`, '',
    '| Time (s) | Timecode | Frame | Music | What happens on screen |', '|---|---|---|---|---|',
    ...CUES.map(([t, s, w]) => `| ${t.toFixed(2)} | ${tc(t)} | ${Math.round(t * FPS)} | ${s} | ${w} |`)].join('\n');
  writeFileSync(join(here, 'SFX-TIMING.md'), md + '\n');
} else if (mode === 'chunk') {
  const [a, b, out] = rest;
  for (let f = +a; f <= +b; f++) await shoot(f / FPS, join(out, `f_${String(f).padStart(5, '0')}.png`));
} else {
  const total = Math.round(DUR * FPS);
  const [first = '0', last = String(total - 1), out = join(here, 'frames'), procs = '4'] = rest;
  mkdirSync(out, { recursive: true });
  const a = +first, b = +last, n = +procs, per = Math.ceil((b - a + 1) / n), t0 = Date.now();
  await Promise.all(Array.from({ length: n }, (_, i) => new Promise((res, rej) => {
    const s = a + i * per, e = Math.min(b, s + per - 1);
    if (s > e) return res();
    const p = spawn(process.execPath, [fileURLToPath(import.meta.url), 'chunk', String(s), String(e), out], { stdio: 'inherit', env: process.env });
    p.on('exit', (c) => (c === 0 ? res() : rej(new Error(`chunk ${s}-${e} exited ${c}`))));
  })));
  console.log(`frames ${a}-${b} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
