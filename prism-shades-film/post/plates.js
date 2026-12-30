// Finished product pictures: plates/<shot>/<0000>.png. A missing one becomes a marked grey stand-in and is reported.
export const SHOTS = [['side', 124, 161], ['mech', 162, 198], ['top', 199, 239], ['dial', 240, 285], ['tool', 286, 325], ['dock', 326, 352], ['plate', 353, 378], ['disc', 379, 409], ['pull', 410, 438], ['arms', 439, 477], ['build', 478, 519], ['swap', 520, 549], ['lens', 550, 578], ['rim', 579, 598], ['turn', 599, 637], ['front', 638, 686]];
const GROUND = { side: ['#ebebed'], mech: ['#ecebed'], top: ['#e8e7ec'], dial: ['#dfe2ea'], tool: ['#d7d3d6'], dock: ['#bbb9c4', '#dcdade'], plate: ['#eeeef0'], disc: ['#d9d3de'], pull: ['#dfe0e4', '#f1f1f3'], arms: ['#96281a', '#e2b98f', '#dfe2e8', '#bfe4ee'], build: ['#f0f0f2'], swap: ['#e4e3e8', '#f7f7f7'], lens: ['#f2f2f4'], rim: ['#eeeef1'], turn: ['#f3f3f5', '#f6f6f8'], front: ['#f2f2f4', '#f5f5f7'] };
const cache = new Map(), MAX = 40; export const report = new Set();
const bust = Date.now();
async function load(path) {
  if (cache.has(path)) return cache.get(path);
  const job = (async () => { const r = await fetch(`../plates/${path}?${bust}`); if (r.status === 404) return null; if (!r.ok) throw new Error(`plate ${path}: ${r.status}`); return createImageBitmap(await r.blob()); })();
  cache.set(path, job); if (cache.size > MAX) { const k = cache.keys().next().value; (await cache.get(k))?.close?.(); cache.delete(k); }
  return job;
}
export const shotAt = (f) => SHOTS.find(([, a, b]) => f >= a && f < b + 1);
/** The picture for a shot at a frame; up to 3 frames away counts as "held" (cuts in the reference fall a frame or two off the brief). */
export async function plate(shot, f) {
  const n = Math.floor(f + 1e-6);
  for (const d of [0, 1, -1, 2, -2, 3, -3]) { const p = await load(`${shot}/${String(n + d).padStart(4, '0')}.png`); if (p) { if (d) report.add(`held ${shot} ${n} <- ${n + d}`); return p; } }
  report.add(`missing ${shot} ${n}`); return null;
}
export function ground(g, shot) { const c = GROUND[shot.replace(/_.*/, '')] || GROUND[{ arm: 'swap' }[shot.split('_')[0]]] || ['#eee'], q = g.createLinearGradient(0, 720, 1280, 0); c.forEach((v, i) => q.addColorStop(c.length > 1 ? i / (c.length - 1) : 0, v)); g.fillStyle = q; g.fillRect(0, 0, 1280, 720); }
// rough silhouettes so that glitches have something to bite on: [centre x, y, width, height, turn]
const SHAPES = { side: [520, 420, 900, 170, -.36], mech: [660, 330, 1300, 330, -.18], top: [560, 500, 420, 420, 0], dial: [560, 200, 200, 340, -.5], tool: [590, 540, 130, 460, 0], dock: [700, 380, 600, 130, .5], plate: [640, 360, 700, 500, .1], disc: [640, 360, 620, 620, 0], pull: [640, 330, 1300, 170, -.2], arms: [660, 380, 1000, 90, -.45], build: [640, 330, 900, 160, .4], arm: [440, 430, 1050, 190, -.38], lens: [330, 330, 420, 900, -.6], rim: [600, 330, 900, 420, 0], turn: [690, 360, 740, 130, -.1], front: [640, 366, 540, 170, 0] };
export function standIn(g, shot, f) {
  const [x, y, w, h, t] = SHAPES[shot.split('_')[0]] || SHAPES.front; ground(g, shot); g.save(); g.translate(x, y); g.rotate(t); const q = g.createLinearGradient(0, -h / 2, 0, h / 2); [['0', '#c9c9cc'], ['.3', '#8d8d91'], ['.5', '#3f3f43'], ['.75', '#77777b'], ['1', '#d2d2d5']].forEach(([p, c]) => q.addColorStop(+p, c)); g.fillStyle = q; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, Math.min(w, h) * .3); g.fill(); g.restore();
  g.font = '600 20px "JetBrains Mono"'; g.textAlign = 'left'; g.textBaseline = 'top'; const s = `STAND-IN  plates/${shot}/${String(Math.floor(f)).padStart(4, '0')}.png`; g.fillStyle = '#fff'; g.fillRect(20, 16, g.measureText(s).width + 20, 32); g.fillStyle = '#c00050'; g.fillText(s, 30, 21);
}
export async function drawPlate(g, shot, f) { const p = await plate(shot, f); if (p) { ground(g, shot); g.drawImage(p, 0, 0, 1280, 720); } else standIn(g, shot, f); return p; }
