// Joins finished films with the transitions of the brand-reel-transitions skill. Only the few transition frames are encoded; the films are copied as they are.
// Usage: NODE_PATH=$(npm root -g) node fx-elements/join-films.mjs <out.mp4> <film.mp4> <transition[@x,y]> <film.mp4> [<transition> <film.mp4> ...]
// Films must be 1920x1080, 60 fps and saved with the same encoder settings (crf 14, as in add-film.sh); the script checks this first.
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');
const KIT = new URL('../.claude/skills/brand-reel-transitions/scripts/transitions.js', import.meta.url);
const [out, ...parts] = process.argv.slice(2), films = parts.filter((_, i) => i % 2 === 0).map((p) => resolve(p)), moves = parts.filter((_, i) => i % 2);
if (films.length < 2 || moves.length !== films.length - 1) { console.error('usage: join-films.mjs <out.mp4> <film> <transition[@x,y]> <film> ...'); process.exit(1); }
const run = (cmd, args) => execFileSync(cmd, args, { maxBuffer: 1 << 28 }).toString(), ffmpeg = (...a) => run('ffmpeg', ['-v', 'error', '-y', ...a]);
const header = (f) => run('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=extradata,width,height,r_frame_rate,time_base', '-show_data', '-of', 'default=nw=1', f]);
const same = (f) => { if (header(f) !== header(films[0])) throw new Error(`${f}: saved with other settings than the first film, so the join would not play everywhere`); };
const T = mkdtempSync(join(tmpdir(), 'join-'));
try {
  films.forEach(same);
  const browser = await chromium.launch(), page = await browser.newPage(); await page.goto('about:blank');
  page.on('pageerror', (e) => { throw e; });
  const uri = (file, type) => `data:${type};base64,${readFileSync(file).toString('base64')}`, list = [films[0]];
  for (const [i, move] of moves.entries()) {
    const [name, spot] = move.split('@'), last = join(T, `z${i}.png`), first = join(T, `a${i}.png`);
    ffmpeg('-sseof', '-0.5', '-i', films[i], '-update', '1', last); ffmpeg('-i', films[i + 1], '-frames:v', '1', first);
    const count = await page.evaluate(async ([kit, name, spot, a, b]) => {
      const { TRANSITIONS, playFine } = await import(kit), t = TRANSITIONS[name]; if (!t) throw new Error(`no transition called ${name}`);
      const load = async (src) => { const im = new Image(); im.src = src; await im.decode(); return im; }, pages = [await load(a), await load(b)];
      const c = Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 }), g = c.getContext('2d'), at = spot ? spot.split(',').map(Number) : [];
      window.shot = (n) => { playFine(g, { ...t, draw: (x, p, q, f) => t.draw(x, p, q, f, ...at) }, ...pages, n / 2); return c.toDataURL('image/png').slice(22); };
      return Math.ceil(t.len * 2) - 1; // 60 fps frames strictly between the two films
    }, [uri(KIT, 'text/javascript'), name, spot, uri(last, 'image/png'), uri(first, 'image/png')]);
    for (let n = 1; n <= count; n++) writeFileSync(join(T, `m${i}_${String(n).padStart(3, '0')}.png`), Buffer.from(await page.evaluate((k) => window.shot(k), n), 'base64'));
    const clip = join(T, `m${i}.mp4`);
    ffmpeg('-framerate', '60', '-i', join(T, `m${i}_%03d.png`), '-vf', 'scale=out_color_matrix=bt601:out_range=tv,format=yuv420p,setsar=1,setparams=range=tv:colorspace=bt470bg:color_primaries=unknown:color_trc=unknown',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-colorspace', 'bt470bg', '-color_range', 'tv', '-chroma_sample_location', 'center', '-video_track_timescale', '15360', clip);
    same(clip); list.push(clip, films[i + 1]); console.log(`${name}: ${count} frames`);
  }
  await browser.close();
  writeFileSync(join(T, 'list.txt'), list.map((f) => `file '${f.replaceAll("'", "'\\''")}'\n`).join(''));
  ffmpeg('-f', 'concat', '-safe', '0', '-i', join(T, 'list.txt'), '-c', 'copy', '-movflags', '+faststart', out);
} finally { rmSync(T, { recursive: true, force: true }); }
