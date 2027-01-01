// Spectacles (x across the face, y up, z to the viewer) and the macro of their hinge corner.
#include "vec.h"
#include <string>
static float poly(float px, float py, const float (*v)[2], int n) {
  float d = (px - v[0][0]) * (px - v[0][0]) + (py - v[0][1]) * (py - v[0][1]), s = 1;
  for (int i = 0, j = n - 1; i < n; j = i++) {
    float ex = v[j][0] - v[i][0], ey = v[j][1] - v[i][1], wx = px - v[i][0], wy = py - v[i][1], k = cl((wx * ex + wy * ey) / (ex * ex + ey * ey)), bx = wx - ex * k, by = wy - ey * k;
    d = std::min(d, bx * bx + by * by); bool a = py >= v[i][1], b = py < v[j][1], c = ex * wy > ey * wx; if ((a && b && c) || (!a && !b && !c)) s = -s;
  }
  return s * std::sqrt(d);
}
static float slab(float d2, float z, float h, float r) { float a = d2 + r, b = std::fabs(z) - h + r; return len2(std::max(a, 0.f), std::max(b, 0.f)) + std::min(std::max(a, b), 0.f) - r; }
// Closed smooth outline (Catmull-Rom through measured points), kept as a signed distance grid so it stays cheap to march.
struct Outline {
  std::vector<float> g; int w, h; float x0, y0, s;
  Outline(std::vector<V> k, float x0_, float y0_, float x1, float y1, float step) : x0(x0_), y0(y0_), s(step) {
    std::vector<V> c; int n = k.size(); const int M = 12;
    for (int i = 0; i < n; i++) for (int j = 0; j < M; j++) { float t = j / (float)M; V a = k[(i + n - 1) % n], b = k[i], d = k[(i + 1) % n], e = k[(i + 2) % n];
      c.push_back((b * 2 + (d - a) * t + (a * 2 - b * 5 + d * 4 - e) * (t * t) + (b * 3 - a - d * 3 + e) * (t * t * t)) * .5f); }
    w = (x1 - x0) / s + 2; h = (y1 - y0) / s + 2; g.resize(w * h); int m = c.size();
#pragma omp parallel for
    for (int j = 0; j < h; j++) for (int i = 0; i < w; i++) { float px = x0 + i * s, py = y0 + j * s, d = 1e12, sg = 1;
      for (int a = 0, b = m - 1; a < m; b = a++) { float ex = c[b].x - c[a].x, ey = c[b].y - c[a].y, wx = px - c[a].x, wy = py - c[a].y, q = cl((wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-9f)), bx = wx - ex * q, by = wy - ey * q; d = std::min(d, bx * bx + by * by);
        bool A = py >= c[a].y, B = py < c[b].y, C = ex * wy > ey * wx; if ((A && B && C) || (!A && !B && !C)) sg = -sg; }
      g[j * w + i] = sg * std::sqrt(d); }
  }
  float operator()(float x, float y) const { float u = (x - x0) / s, v = (y - y0) / s, cu = cl(u, 0, w - 1.001f), cv = cl(v, 0, h - 1.001f); int i = cu, j = cv; float a = cu - i, b = cv - j; const float* q = &g[j * w + i]; return mix(mix(q[0], q[1], a), mix(q[w], q[w + 1], a), b) + len2(u - cu, v - cv) * s * .7f; }
};
static float lens2(float x, float y, float grow) { // outline of one lens, mirrored
  static const Outline o({{9.0f, 5.5f}, {10, 13}, {15, 16.8f}, {24, 18.4f}, {36, 19.2f}, {48, 18.6f}, {57, 16.8f}, {60.8f, 12.5f}, {61.2f, 4}, {60.0f, -6}, {57.6f, -13.6f}, {52, -18.2f}, {44, -19.5f}, {35, -19.8f}, {25.5f, -18.6f}, {18, -14.2f}, {12.4f, -4.5f}}, -4, -30, 80, 32, .2f);
  return o(std::fabs(x), y * 1.02f) * .98f - grow;
}
static float wrap(V p) { return p.z + p.x * p.x * .0011f; }
static float front(V p) {
  float x = std::fabs(p.x), z = wrap(p), in = lens2(x, p.y, 0);
  float out = lens2(x, p.y - 1.5f * cl((p.y + 6) / 22), 1.75f);
  float bridge = poly(x, p.y, (const float[4][2]){{-1, 16.4f}, {14, 18.2f}, {11, 8.f}, {-1, 11.0f}}, 4) - .8f;
  float lug = poly(x, p.y, (const float[4][2]){{50, 19.6f}, {68.6f, 17.6f}, {68.2f, 13.6f}, {60, 9.f}}, 4) - 1.2f;
  float d = smin(smin(out, bridge, 3.2f), lug, 3.f); d = smax(d, -in, .5f);
  float th = 1.9f + .5f * cl((p.y + 5) / 20); float f = slab(d, z, th, .75f);
  float back = box(V(x - 66.6f, p.y - 14.8f, p.z + 8.2f), V(2.0f, 2.9f, 4.2f), .7f);
  return smin(f, back, 1.4f) * .9f;
}
struct Pose { float aL, aR, drop; };
static V toTemple(V p, float side, float a) { p = p - V(side * 66.8f, 14.6f, -9); float c = std::cos(a), s = std::sin(a) * side; return {side * (c * p.x - s * p.z), p.y, -(s * p.x + c * p.z)}; } // local: x outward, z backward
static float arm(V q) { float t = cl(q.z / 80); V r(q.x + 1.2f * t * t, q.y - 1.f * t, q.z - 40); return smin(box(r, V(.45f, 1.05f - .25f * t, 41), .3f), box(V(q.x + .5f, q.y, q.z - 5.5f), V(.75f, 2.3f, 4.5f), .4f), .6f); }
static float tip(V q, float drop) {
  float d = 1e9; V a(-1.2f, -1, 72); const int N = 22; float ra = 1.45f;
  for (int i = 1; i <= N; i++) { float t = i / (float)N, z = 72 + 66 * t, e = cl((t - .28f) / .72f); V b(-1.2f - 3.5f * e * e, -1 - drop * std::pow(e, 1.35f), z); float rb = 1.45f + 1.9f * t * t * t; V s = q; d = smin(d, capsule(V(s.x * 1.25f, s.y, s.z), V(a.x * 1.25f, a.y, a.z), V(b.x * 1.25f, b.y, b.z), ra, rb), .12f); a = b; ra = rb; }
  return d * .8f;
}
static float wire(V p) { p.x = std::fabs(p.x); float d = 1e9; V k[5] = {{11.6f, 3, -2}, {10.3f, 2.5f, -6}, {9.2f, .5f, -8}, {8.6f, -2.5f, -7.5f}, {9.2f, -4.4f, -6.6f}}; for (int i = 0; i < 4; i++) d = smin(d, capsule(p, k[i], k[i + 1], .5f, .5f), .3f); return std::min(d, box(p - k[4], V(.7f, 1.2f, 1.2f), .3f)); }
static float pad(V p) { p.x = std::fabs(p.x); p = rotZ(p - V(10.6f, -5.2f, -6.2f), -.28f); return (len(V(p.x / 1.1f, p.y / 6.4f, p.z / 3.6f)) - 1) * 1.05f; }

static float lensHole(float x, float y) { static const Outline o({{-60, 60}, {-40, 6}, {0, 20.5f}, {25, 30}, {46, 40}, {60, 50.5f}, {69, 64}, {73.4f, 82}, {75, 102}, {75, 140}, {0, 170}}, -30, -10, 110, 130, .4f); return o(x, y); } // image space, y down
static float topEdge(float x, float y) { static const Outline o({{-40, -9}, {-10, 5}, {20, 20.6f}, {50, 35}, {80, 48.6f}, {97, 55.6f}, {102, 56}, {113, 52.6f}, {114.6f, 55}, {114.6f, 65}, {104, 70.6f}, {94, 81}, {88.6f, 106}, {87, 140}, {-40, 150}}, -30, -12, 130, 125, .4f); return o(x, y); }
static Scene macro() {
  Scene s; s.w = 1664; s.h = 936; s.fov = 8; s.at = V(96, -54, 0); s.eye = V(96, -54, 836); s.up = V(0, 1, 0); s.ambient = V(.010f, .010f, .011f);
  auto add = [&](std::function<float(V)> f, V c, V h, Mat m) { s.parts.push_back({f, c, h, m}); };
  Mat ac; ac.color = V(.0008f); ac.rough = .24f; ac.spec = 1.5f; ac.bump = .05f; ac.bumpScale = V(1.3f);
  add([](V p) { float d = smax(topEdge(p.x, -p.y), -lensHole(p.x, -p.y), .8f); return slab(d, p.z, 5, 2.4f); }, V(50, -64, 0), V(76, 70, 5.2f), ac);
  Mat gl; gl.color = V(.088f, .080f, .098f); gl.rough = .7f; gl.spec = .2f; gl.bump = .05f; gl.bumpScale = V(1.4f);
  add([](V p) { return slab(lensHole(p.x, -p.y) - .5f, p.z + 3.2f, .6f, .3f); }, V(30, -70, -3.2f), V(56, 66, .8f), gl);
  Mat st; st.color = V(.66f, .60f, .54f); st.metal = 1; st.rough = .33f; st.bump = .16f; st.bumpScale = V(.05f, 2.2f, 2.2f);
  float an = std::atan2(30.f, 78.f);
  Part bar; bar.m = st; bar.c = V(168, -36, 1); bar.h = V(56, 30, 7);
  bar.d = [=](V p) { V q = rotZ(p - V(114, -57.5f, 1), -an); float o = box(q - V(66, 0, 0), V(65.6f, 7.6f, 5), 3.2f); // rolled upper edge, scratches
    o = smax(o, -(len2(len2(q.x - 26, q.y - 46) - 47.4f, q.z - 5.2f) - .42f), .3f); o = smax(o, -(len2(len2(q.x - 40, q.y + 58) - 60.5f, q.z - 5.1f) - .34f), .3f); o = smax(o, -(len2(len2(q.x + 20, q.y + 6) - 31, q.z - 5.1f) - .26f), .3f);
    return smax(o, -(p.x < 118 ? 114.2f - p.x : -1e3f) * .9f * -1, .2f); };
  bar.d = [f = bar.d](V p) { return std::max(f(p), 114.3f - p.x); }; s.parts.push_back(bar);
  Mat hi = st; hi.bump = .35f; hi.bumpScale = V(.8f, 1.2f, 1); hi.rough = .4f; hi.color = V(.60f, .53f, .45f);
  add([](V p) { V q = p - V(115.5f, -47.6f, 3); q = rotZ(q, -.35f); float d = cylZ(V(q.x * .8f, q.y, q.z), 5.2f, 2.6f, .9f); d = smax(d, -(std::fabs(len2(q.x * .8f, q.y) - 3.6f) - .28f), .3f); V k = rotZ(q, .5f); return smax(d, -box(k - V(0, 0, 2.6f), V(2.6f, .55f, .8f), .1f), .2f) * .8f; }, V(115.5f, -47.6f, 3), V(7.4f, 6.5f, 3.2f), hi);
  Mat du; du.color = V(.42f, .40f, .44f); du.rough = .8f; // dust: one grain in some cells of a grid, denser near the edge
  static std::vector<V> grain(120 * 80, V(0, 0, 1e4)); static std::vector<float> gr(120 * 80, 0);
  for (int X = 0; X < 120; X++) for (int Y = 0; Y < 80; Y++) { float dl = topEdge(X + .5f, Y + .5f), dens = dl > -.6f && dl < 8 ? .62f * std::exp(-dl * .42f) * (.25f + .75f * cl((X - 8) / 55.f)) : 0;
    if (hash3(X, Y, 3) < dens) grain[Y * 120 + X] = V(X + hash3(X, Y, 5), -Y - hash3(X, Y, 7), 1.5f + 3 * hash3(X, Y, 9)), gr[Y * 120 + X] = .05f + .20f * std::pow(hash3(X, Y, 11), 3.f); }
  add([](V p) { float best = 1.2f; int i = std::floor(p.x), j = std::floor(-p.y); for (int a = std::max(0, i - 1); a <= std::min(119, i + 1); a++) for (int b = std::max(0, j - 1); b <= std::min(79, j + 1); b++) best = std::min(best, len(p - grain[b * 120 + a]) - gr[b * 120 + a]); return best * .9f; }, V(55, -30, 3), V(57, 30, 2.2f), du);
  Mat bk; bk.color = V(.0022f, .0025f, .0020f); bk.rough = .95f; bk.spec = .15f; bk.bump = 1.2f; bk.bumpScale = V(.5f);
  add([](V p) { return p.z + 60; }, V(96, -54, -61), V(200, 200, 1.01f), bk);
  auto L = [&](V n, float a, float b, V c, float roll = 0) { s.lights.push_back({norm(n), a, b, roll, c, V(0), V(0)}); };
  L(V(.1f, 1, .18f), 1.2f, .30f, V(7, 7, 7.3f), 0); L(V(-.5f, .75f, 1), .22f, .9f, V(.8f, .75f, .72f), .9f); L(V(.35f, -.2f, 1), .5f, .14f, V(.62f, .58f, .52f), .4f); L(V(-1, -.1f, .7f), .3f, .6f, V(.9f, .85f, 1.1f));
  return s;
}
Scene glassesScene(const std::string& n) {
  if (n == "macro") return macro();
  Scene s; bool table = n == "glasses_table", front_ = n == "glasses_front" || n == "glasses_far", open = n == "glasses_open";
  float aL = front_ ? 1.50f : open ? .10f : -.02f, aR = front_ ? 1.42f : open ? .10f : .17f, drop = front_ ? 25 : open ? 24 : 30;
  auto add = [&](std::function<float(V)> f, V c, V h, Mat m) { s.parts.push_back({f, c, h, m}); };
  Mat ac; ac.color = V(.004f); ac.rough = .22f; ac.spec = 1.2f; Mat st; st.color = V(.62f, .58f, .53f); st.metal = 1; st.rough = .3f; st.bump = .25f; st.bumpScale = V(3, 3, .12f);
  add(front, V(0, 0, -4), V(71.5f, 25.5f, 9), ac);
  for (int i = 0; i < 2; i++) { float sd = i ? 1 : -1, a = i ? aR : aL; float X = sd * (66.8f - std::sin(a) * 70), Z = -9 - std::cos(a) * 70; V h(std::fabs(std::sin(a)) * 72 + 8, 0, std::fabs(std::cos(a)) * 72 + 8); float dz = front_ && i ? -3.5f : 0;
    add([=](V p) { return arm(toTemple(p - V(0, 0, dz), sd, a)); }, V(X, 14, Z + dz), V(h.x, 5, h.z), st);
    add([=](V p) { return tip(toTemple(p - V(0, 0, dz), sd, a), !front_ && !open && i ? 19.f : drop); }, V(X, 14 - drop / 2 - 1, Z + dz), V(h.x, drop / 2 + 5, h.z), ac); }
  add(wire, V(0, -1, -5), V(12.4f, 5, 4.6f), st);
  Mat pd; pd.glass = 1; pd.ior = 1.35f; pd.absorb = V(.02f); if (table) add(pad, V(0, -5, -6), V(13.5f, 8, 5), pd);
  s.up = V(0, 1, 0); auto L = [&](V n, float a, float b, float g, float roll = 0) { s.lights.push_back({norm(n), a, b, roll, V(g, g, g * 1.02f), V(0), V(0)}); };
  auto look = [&](float az, float el, float D, V at, float fov) { s.at = at; s.eye = at + V(std::cos(el) * std::sin(az), std::sin(el), std::cos(el) * std::cos(az)) * D; s.fov = fov; };
  if (table) {
    Mat gl; gl.glass = 1; gl.ior = 1.5f; gl.absorb = V(.03f, .028f, .026f); add([](V p) { return slab(lens2(p.x, p.y, .2f), wrap(p), .7f, .1f) * .9f; }, V(0, 0, -2.4f), V(64, 21, 4.5f), gl);
    Mat tb; tb.color = V(.013f); tb.rough = .34f; tb.spec = .5f; tb.bump = .012f; tb.bumpScale = V(.5f); add([](V p) { return p.y + 23.4f; }, V(0, -24.4f, 0), V(900, 1.02f, 900), tb);
    s.w = 1920; s.h = 1240; look(.662f, .36f, 1338, V(24, -4, -34), 6.4f); s.roll = .034f; s.ambient = V(.028f);
    L(V(-.3f, .45f, -1), 1.1f, .20f, 1.5f); L(V(-.7f, 1, .2f), .35f, .6f, 2.6f); L(V(1, .5f, .15f), .2f, .5f, 1.5f); s.exposure = 1.0f; return s;
  }
  s.ambient = V(.22f); L(V(-.2f, 1, -.25f), .8f, .5f, 3.0f); L(V(-.8f, .55f, .8f), .25f, .8f, 2.0f); L(V(.9f, .1f, .8f), .12f, .6f, 1.4f);
  s.w = 1600; s.h = 1000; look(.662f, .258f, 1338, V(24, -2, -40), 6.0f); s.roll = .034f;
  if (front_ || open) { s.h = 700; look(open ? .06f : -.03f, open ? .10f : .16f, 420, V(0, -1, -4), 11.2f); s.roll = -.045f; if (open) s.eye = s.eye * .9f; }
  if (n == "glasses_far") { s.w = 800; s.h = 400; look(.10f, .20f, 420, V(0, -1, -4), 12.5f); s.roll = -.10f; }
  return s;
}
