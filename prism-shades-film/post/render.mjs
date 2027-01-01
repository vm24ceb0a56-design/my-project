// node post/render.mjs <out-dir> [frames=0-775 | 20,56,84 | 0-122:4] [--fps 25] [--jpg] [--force]
// Writes <out-dir>/<0000>.png, numbered in reference frames at 25 fps. At another --fps the numbers count that rate's frames.
// Finished files are skipped, so a stopped render goes on where it was; --force draws them again.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), need = createRequire(import.meta.url);
const { chromium } = (() => { try { return need('playwright'); } catch { return need(join(execSync('npm root -g').toString().trim(), 'playwright')); } })();
const args = process.argv.slice(2), opt = (n) => args.includes(n), fpsAt = args.indexOf('--fps'), fps = fpsAt < 0 ? 25 : +args[fpsAt + 1], [out, spec = `0-${Math.round(775 * fps / 25)}`] = args.filter((a, i) => !a.startsWith('--') && (fpsAt < 0 || i !== fpsAt + 1));
if (!out || !(fps > 0)) { console.error('usage: node post/render.mjs <out-dir> [frames] [--fps 25] [--jpg] [--force]'); process.exit(2); }
const list = spec.split(',').flatMap((p) => { const [, a, b, s] = p.match(/^(\d+)(?:-(\d+))?(?::(\d+))?$/) || (() => { throw new Error(`bad frames: ${p}`); })(); const r = []; for (let i = +a; i <= +(b ?? a); i += +(s ?? 1)) r.push(i); return r; });
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.png': 'image/png' };
const server = createServer(async (q, r) => { const p = normalize(join(root, decodeURIComponent(q.url.split('?')[0]))); if (!p.startsWith(root + sep)) { r.statusCode = 403; return r.end(); } try { const d = await readFile(p); r.setHeader('content-type', TYPE[extname(p)] || 'application/octet-stream'); r.end(d); } catch { r.statusCode = 404; r.end(); } }).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
mkdirSync(out, { recursive: true });
const browser = await chromium.launch(), page = await browser.newPage(), t0 = Date.now(); let done = 0, failed = 0; const notes = new Set();
try {
  page.on('pageerror', (e) => { failed++; console.error('page error:', e.message); });
  await page.goto(`http://127.0.0.1:${server.address().port}/post/index.html`); await page.waitForFunction(() => window.READY, null, { timeout: 30000 });
  for (const n of list) {
    const path = join(out, `${String(n).padStart(4, '0')}.${opt('--jpg') ? 'jpg' : 'png'}`); if (existsSync(path) && !opt('--force')) continue;
    const url = await page.evaluate(async ([t, type]) => { await window.render(t); return document.getElementById('c').toDataURL(type, .95); }, [n / fps, opt('--jpg') ? 'image/jpeg' : 'image/png']);
    writeFileSync(path + '.part', Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')); renameSync(path + '.part', path); done++; for (const r of await page.evaluate(() => window.takeReport())) notes.add(r);
  }
} catch (e) { failed++; console.error(e.message); } finally { await browser.close(); server.close(); }
if (notes.size) console.log(`plates: ${[...notes].slice(0, 8).join('; ')}${notes.size > 8 ? ` ... ${notes.size} in all` : ''}`);
console.log(`${done} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`); const gaps = [...notes].filter((n) => /^(missing|held)/.test(n)).length;
if (gaps) console.error(`${gaps} plates are missing or held from a neighbour: the film is not complete`);
process.exitCode = failed || gaps ? 1 : 0;
