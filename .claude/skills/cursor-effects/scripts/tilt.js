// For films: draw a picture as a card leaning in space (rx, ry in radians), the canvas twin of the CSS in dom.js.
export function tilted(g, img, x, y, w, h, { rx = 0, ry = 0, s = 1, far = 3.2 } = {}, nx = 10, ny = 8) {
  const P = Math.max(w, h) * far, cx = x + w / 2, cy = y + h / 2, sx = Math.sin(rx), c1 = Math.cos(rx), sy = Math.sin(ry), c2 = Math.cos(ry);
  const at = (u, v) => { const a = (u - .5) * w * s, b = (v - .5) * h * s, z1 = -a * sy, X = a * c2, Y = b * c1 - z1 * sx, z = b * sx + z1 * c1, m = P / (P - z); return [cx + X * m, cy + Y * m]; };
  const iw = img.width, ih = img.height, m = g.getTransform(), o = 1.3 * iw / (w * Math.hypot(m.a, m.b));   // overlap: 1.3 screen pixels
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = at(i / nx, j / ny), b = at((i + 1) / nx, j / ny), c = at(i / nx, (j + 1) / ny), d = at((i + 1) / nx, (j + 1) / ny), W = iw / nx, H = ih / ny;
    // The middle of the tile is exact; each tile reaches a hair under its neighbours, so no seams show.
    const ax = (b[0] - a[0] + d[0] - c[0]) / 2 / W, ay = (b[1] - a[1] + d[1] - c[1]) / 2 / W, bx = (c[0] - a[0] + d[0] - b[0]) / 2 / H, by = (c[1] - a[1] + d[1] - b[1]) / 2 / H;
    const mx = (a[0] + b[0] + c[0] + d[0]) / 4, my = (a[1] + b[1] + c[1] + d[1]) / 4, L = i ? o : 0, T = j ? o : 0;
    g.save(); g.transform(ax, ay, bx, by, mx, my); g.drawImage(img, i * W - L, j * H - T, W + L, H + T, -W / 2 - L, -H / 2 - T, W + L, H + T); g.restore();
  }
}
