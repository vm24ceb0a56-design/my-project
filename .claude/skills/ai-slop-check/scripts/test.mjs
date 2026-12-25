// The slop page must show all 20 signs, the clean page none, and a reason must turn FOUND into KEPT.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const here = import.meta.dirname, run = (...a) => { const r = spawnSync(process.execPath, [join(here, 'check.mjs'), ...a, '--json'], { encoding: 'utf8' }); if (r.status === 2) throw new Error(r.stderr); return { code: r.status, rows: JSON.parse(r.stdout) }; };
const ex = (f) => join(here, '../examples', f), bad = []; const ok = (c, m) => { if (!c) bad.push(m); };
const slop = run(ex('slop.html')), clean = run(ex('clean.html'));
ok(slop.code === 1, 'slop page must fail'); ok(clean.code === 0, 'clean page must pass');
slop.rows.filter((r) => r.state !== 'FOUND').forEach((r) => ok(false, `missed on the slop page: ${r.sign} ${r.name}`)); clean.rows.filter((r) => r.state !== 'OK').forEach((r) => ok(false, `false alarm on the clean page: ${r.sign} ${r.name}: ${r.hits[0]}`));
run(ex('ordinary.html')).rows.filter((r) => r.state !== 'OK').forEach((r) => ok(false, `false alarm on the ordinary page: ${r.sign} ${r.name}: ${r.hits.join(' | ')}`));
const other = run(ex('other-ways.html')).rows; for (const n of [1, 2, 4, 5, 9, 10, 18]) ok(other[n - 1].state === 'FOUND', `missed when written another way: ${n} ${other[n - 1].name}`);
const exit = (...a) => spawnSync(process.execPath, [join(here, 'check.mjs'), ...a], { encoding: 'utf8' }).status;
const server = spawnSync(process.execPath, ['-e', `const s=require('http').createServer((q,r)=>{r.statusCode=404;r.end('<h1>no</h1>')}).listen(0,'127.0.0.1',()=>{const c=require('child_process').spawn(process.execPath,[process.argv[1],'http://127.0.0.1:'+s.address().port],{stdio:'ignore'});c.on('exit',(k)=>process.exit(k))})`, join(here, 'check.mjs')]).status;
ok(server === 2, 'a 404 page must not count as checked'); ok(exit(join(here, '../examples')) === 2, 'a folder must not count as checked');
const dir = mkdtempSync(join(tmpdir(), 'slop-')); try { writeFileSync(join(dir, 'r.json'), JSON.stringify({ 2: 'The bakery wraps its bread in paper of exactly this colour.', 4: 'nice' })); const k = run(ex('slop.html'), '--reasons', join(dir, 'r.json')).rows; ok(k[1].state === 'KEPT', 'a real reason must keep a sign'); ok(k[3].state === 'FOUND', 'a one-word reason must not'); writeFileSync(join(dir, 'n.json'), 'null'); ok(exit(ex('clean.html'), '--reasons', join(dir, 'n.json')) === 2, 'a broken reasons file must stop the check'); } finally { rmSync(dir, { recursive: true }); }
console.log(bad.length ? bad.join('\n') : 'all checks passed'); process.exitCode = bad.length ? 1 : 0;
