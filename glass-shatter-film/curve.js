// Smooth curve through (T, V) points that never overshoots between them (monotone cubic). V rows may be numbers or arrays.
export function curve(T, V) {
  const n = T.length, arr = Array.isArray(V[0]), dim = arr ? V[0].length : 1, at = (i, d) => (arr ? V[i][d] : V[i]);
  const slopes = Array.from({ length: n }, () => new Float64Array(dim));
  for (let d = 0; d < dim; d++) {
    const step = (i) => (at(i + 1, d) - at(i, d)) / (T[i + 1] - T[i]);
    slopes[0][d] = step(0); slopes[n - 1][d] = step(n - 2);
    for (let i = 1; i < n - 1; i++) {
      const a = step(i - 1), b = step(i), ha = T[i] - T[i - 1], hb = T[i + 1] - T[i];
      slopes[i][d] = a * b <= 0 ? 0 : (3 * (ha + hb)) / ((2 * hb + ha) / a + (hb + 2 * ha) / b);
    }
  }
  return (t) => {
    const x = Math.min(T[n - 1], Math.max(T[0], t)); let i = 0;
    while (i < n - 2 && x > T[i + 1]) i++;
    const h = T[i + 1] - T[i], u = (x - T[i]) / h, u2 = u * u, u3 = u2 * u, out = new Array(dim);
    for (let d = 0; d < dim; d++) out[d] = (2 * u3 - 3 * u2 + 1) * at(i, d) + (u3 - 2 * u2 + u) * h * slopes[i][d] + (3 * u2 - 2 * u3) * at(i + 1, d) + (u3 - u2) * h * slopes[i + 1][d];
    return arr ? out : out[0];
  };
}
