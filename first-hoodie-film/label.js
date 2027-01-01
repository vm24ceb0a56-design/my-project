// The shipping label, printed once and used flat in the card flip and as a texture on the boxes.
import { canvas, hash, on, g, rr, txt, line } from './kit.js';
export const LW = 960, LH = 664; let cv;
const wide = (s, x, y, font, k, align) => { g.save(); g.translate(x, y); g.scale(k, 1); txt(s, 0, 0, font, '#17130f', align); g.restore(); };
export const label = () => (cv ||= (() => {
  const c = canvas(LW, LH); on(c.getContext('2d'), () => {
    const F = '"DM Display"', I = '#17130f'; rr(0, 0, LW, LH, 18); g.fillStyle = '#fae4ca'; g.fill();
    g.save(); g.lineWidth = 3; g.strokeStyle = I; g.lineJoin = 'round'; g.translate(48, 104); g.scale(1.12, 1); g.font = `700 86px ${F}`; g.letterSpacing = '-2px'; g.fillStyle = I; g.fillText('DRY RUN', 0, 0); g.strokeText('DRY RUN', 0, 0); g.letterSpacing = '0px'; g.restore();
    wide('No. 1', 906, 96, `500 46px ${F}`, 1.08, 'right'); line(48, 142, 908, 142, I, 4.5);
    rr(48, 176, 164, 158, 5); g.fillStyle = I; g.fill(); txt('M', 130, 297, `700 116px ${F}`, '#fae4ca', 'center'); // size first, then what it is
    wide('THICK FLEECE HOODIE', 246, 236, `600 50px ${F}`, 1.1); wide('Black, brushed inside', 246, 310, `500 41px ${F}`, 1.08); line(48, 368, 908, 368, I, 4.5);
    g.beginPath(); g.arc(130, 488, 78, 0, 7); g.lineWidth = 7; g.strokeStyle = I; g.stroke(); g.lineWidth = 13; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(130, 530); g.lineTo(130, 446); g.moveTo(94, 482); g.lineTo(130, 446); g.lineTo(166, 482); g.stroke(); // this way up
    let x = 246, i = 0; while (x < 910) { const w = [3, 4, 6, 10, 14][hash(i * 4.3 + 5) * 5 | 0], s = [4, 5, 8, 10, 16][hash(i * 6.1 + 1) ** 1.3 * 5 | 0]; if (x + w > 910) break; g.fillStyle = I; g.fillRect(x, 408, w, 146); x += w + s; i++; }
    wide('LM-K 0374', 246, 616, `500 38px ${F}`, 1.08); wide('Parcel 2093', 908, 616, `500 38px ${F}`, 1.08, 'right');
  }); return c;
})());
