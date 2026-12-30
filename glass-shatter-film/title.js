// Title and badge, drawn once at full size (2x the 720x900 reference space). Returns a canvas with premultiplied glow.
export async function drawTitle() {
  const faces = [new FontFace('Mont', 'url(fonts/Montserrat-Black.ttf)'), new FontFace('SourceB', 'url(fonts/SourceSans3-Bold.ttf)')];
  for (const f of faces) document.fonts.add(await f.load());
  const c = Object.assign(document.createElement('canvas'), { width: 1440, height: 1800 }), g = c.getContext('2d'); g.scale(2, 2);
  badge(g);
  word(g, '3D', 252.5, 57); word(g, 'GLASS', 322, 144.5);
  return c;
}
function word(g, text, x, width) {
  g.save(); g.font = '35.5px Mont'; g.lineJoin = 'round'; const m = g.measureText(text), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, sx = (width - .7) / w;
  g.translate(x + .35 + m.actualBoundingBoxLeft * sx, 717.6); g.scale(sx, 1.02);
  g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = .7;
  for (const [blur, alpha] of [[26, .45], [9, .75], [0, 1]]) { g.shadowColor = blur ? `rgba(255,255,255,${alpha})` : 'transparent'; g.shadowBlur = blur; g.fillText(text, 0, 0); g.strokeText(text, 0, 0); }
  g.restore();
}
function badge(g) {
  const box = () => { g.beginPath(); g.roundRect(322, 741, 78, 78, 9.5); };
  g.save(); g.fillStyle = '#0000d8';
  for (const [blur, color] of [[70, 'rgba(0,0,255,.5)'], [34, 'rgba(0,0,235,.55)'], [9, 'rgba(0,0,60,.8)']]) { g.shadowColor = color; g.shadowBlur = blur; box(); g.fill(); }
  g.restore();
  const fill = g.createRadialGradient(361, 792, 6, 361, 782, 60); fill.addColorStop(0, '#0000fc'); fill.addColorStop(.6, '#0000e4'); fill.addColorStop(1, '#0000b4');
  g.fillStyle = fill; box(); g.fill();
  g.save(); g.fillStyle = '#c0c8ff'; g.font = '700 53px SourceB'; const m = g.measureText('Fx'), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  g.shadowColor = 'rgba(0,0,90,.7)'; g.shadowBlur = 5; g.fillText('Fx', 361 - w / 2 + m.actualBoundingBoxLeft, 795.5); g.restore();
}
