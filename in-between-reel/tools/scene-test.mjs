// Render stills of one scene function at local times, without the full film.
// NAPI_CANVAS_DIR=/tmp/ibtools node tools/scene-test.mjs <module.js> <exportName> <t1,t2,...> <outDir> [blur]
//   blur: if "blur", uses the module's exported BLUR list ([[t0,t1,samples]...], local time) for motion blur.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(join(process.env.NAPI_CANVAS_DIR || here, 'x.js'));
const { createCanvas, loadImage, GlobalFonts, Image, Path2D } = req('@napi-rs/canvas');
globalThis.Path2D ??= Path2D; // scenes build Path2D shapes, as in the browser
GlobalFonts.registerFromPath(join(here, 'fonts/ArchivoBlack.ttf'), 'Archivo');
GlobalFonts.registerFromPath(join(here, 'fonts/InstrumentSerif-Italic.ttf'), 'ISerif');
GlobalFonts.registerFromPath(join(here, 'fonts/JetBrainsMono.ttf'), 'Mono');
const lib = await import(pathToFileURL(join(here, 'lib.js')));
lib.setCanvasFactory((w, h) => createCanvas(w, h));
const { ctxData } = await import(pathToFileURL(join(here, 'scenes_a.js')));
const { shutterSamples } = await import(pathToFileURL(join(here, 'motion-kit.mjs')));
ctxData.thumbs = await Promise.all(readdirSync(join(here, 'thumbs')).filter((f) => f.endsWith('.jpg')).sort().map((f) => loadImage(join(here, 'thumbs', f))));
const FOOT = {};
for (const n of readdirSync(join(here, 'footage')).filter((d) => !d.includes('.'))) FOOT[n] = readdirSync(join(here, 'footage', n)).filter((f) => f.endsWith('.jpg')).sort();
const cache = {};
ctxData.footage = (name, i) => { const l = FOOT[name]; if (!l || !l.length) return null; const f = l[Math.min(i, l.length - 1)]; if (cache[name]?.f !== f) { const im = new Image(); im.src = readFileSync(join(here, 'footage', name, f)); cache[name] = { f, im }; } return cache[name].im; };
const [mod, name, list, out = '/tmp/scene-test', blur] = process.argv.slice(2);
const M = await import(pathToFileURL(resolve(mod)));
const fn = M[name]; if (typeof fn !== 'function') throw new Error(`no export ${name}`);
mkdirSync(out, { recursive: true });
const cv = createCanvas(1920, 1080), ctx = cv.getContext('2d');
const acc = createCanvas(1920, 1080), ax = acc.getContext('2d'), tmp = createCanvas(1920, 1080), tx = tmp.getContext('2d');
for (const t of list.split(',').map(Number)) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.fillStyle = '#0b0b0d'; ctx.fillRect(0, 0, 1920, 1080);
  const w = blur && M.BLUR ? M.BLUR.find(([a, b]) => t >= a && t < b) : null;
  if (!w) fn(ctx, t);
  else {
    ax.clearRect(0, 0, 1920, 1080);
    shutterSamples(t, { fps: 60, angle: 180, samples: w[2] }).forEach((ti, i) => { tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalAlpha = 1; tx.fillStyle = '#0b0b0d'; tx.fillRect(0, 0, 1920, 1080); fn(tx, ti); ax.globalAlpha = 1 / (i + 1); ax.drawImage(tmp, 0, 0); });
    ctx.drawImage(acc, 0, 0);
  }
  writeFileSync(join(out, `t_${t.toFixed(3)}.png`), await cv.encode('png'));
}
