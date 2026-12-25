// Part C: code screen, report cards, monitors, parts list, glass bubble, photo line, end cards
import { font } from '../kit.js';
const LIST = ['crt', 'reports', 'desk', 'parts', 'bubble', 'photos', 'ends'], found = [];
for (const n of LIST) { try { found.push(...(await import(`./cards-${n}.js`)).scenes); } catch (e) { console.error('cards-' + n, e.message); } }
let ready; const load = () => ready ||= Promise.all([font('Inter Tight', 'fonts/inter-tight-latin-wght-normal.woff2'), font('Source Serif', 'fonts/SourceSerif4-400.woff2', '400'), font('Outfit', 'fonts/outfit-latin-wght-normal.woff2'), font('JetBrains Mono', 'fonts/jetbrains-mono-latin-wght-normal.woff2')]);
export const scenes = found.map((s) => ({ ...s, load: async () => { await load(); await s.load?.(); } }));
