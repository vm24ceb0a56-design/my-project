// Path tracer over signed distance fields. g++ -Ofast -march=native -fopenmp trace.cpp scenes.cpp glasses.cpp -o trace
// ./trace <scene> <out.raw> [samples] [scale]   raw = int32 w,h then per pixel: rgb alpha normal depth id (float32)
#include "vec.h"
#include <cstdio>
#include <cstdlib>
struct Rng { uint32_t s; float operator()() { s ^= s << 13; s ^= s >> 17; s ^= s << 5; return (s >> 8) * (1.f / 16777216); } };
static Scene S;
static float bounds(const Part& q, V p) { return ext3(std::fabs(p.x - q.c.x) - q.h.x, std::fabs(p.y - q.c.y) - q.h.y, std::fabs(p.z - q.c.z) - q.h.z, 0); }
struct Hit { float t; int id; };
// march until a surface; `in` is the glass part we are inside of, or -1
static Hit march(V o, V d, int in, float tmax, bool solidOnly = false) {
  float t = 0; int n = S.parts.size();
  for (int s = 0; s < 260 && t < tmax; s++) {
    V p = o + d * t; float best = 1e9; int id = -1;
    for (int i = 0; i < n; i++) {
      const Part& q = S.parts[i]; if (solidOnly && q.m.glass > 0) continue;
      float b = i == in ? -1 : bounds(q, p); if (b > best) continue;
      float v = b > .4f ? b + .02f : q.d(p); if (i == in) v = -v;
      if (v < best) best = v, id = i;
    }
    if (id < 0) return {1e9, -1};
    if (best < .004f + t * 4e-6f) return {t, id};
    t += best * .88f;
  }
  return {1e9, -1};
}
static V normalAt(const Part& q, V p) {
  const float e = .004f; V k[4] = {{1, -1, -1}, {-1, -1, 1}, {-1, 1, -1}, {1, 1, 1}}, n(0); for (V a : k) n = n + a * q.d(p + a * e); return norm(n);
}
static V vmin(V a, float k) { return {std::min(a.x, k), std::min(a.y, k), std::min(a.z, k)}; }
static V env(V d) {
  V c = S.ambient;
  for (auto& l : S.lights) { float k = dot(d, l.n); if (k <= .01f) continue; float x = std::fabs(dot(d, l.u) / k) / l.a, y = std::fabs(dot(d, l.v) / k) / l.b; if (x < 1 && y < 1) c = c + l.L * (cl((1 - x) * 6) * cl((1 - y) * 6)); }
  return c;
}
static void basis(V n, V& u, V& v) { u = norm(std::fabs(n.z) < .9f ? cross(V(0, 0, 1), n) : cross(V(1, 0, 0), n)); v = cross(n, u); }
static float fresnel(float c, float eta) { float g = eta * eta - 1 + c * c; if (g < 0) return 1; g = std::sqrt(g); float a = (g - c) / (g + c), b = (c * (g + c) - 1) / (c * (g - c) + 1); return .5f * a * a * (1 + b * b); }
static V half(V n, V w, float r, Rng& R) { // visible-normal GGX
  V u, v; basis(n, u, v); float a = r * r; V o = norm(V(a * dot(w, u), a * dot(w, v), dot(w, n))); V t1 = o.z < .9999f ? norm(cross(V(0, 0, 1), o)) : V(1, 0, 0), t2 = cross(o, t1);
  float ra = std::sqrt(R()), ph = 6.2831853f * R(), x = ra * std::cos(ph), y = ra * std::sin(ph), s = .5f * (1 + o.z); y = (1 - s) * std::sqrt(1 - x * x) + s * y;
  V h = t1 * x + t2 * y + o * std::sqrt(std::max(0.f, 1 - x * x - y * y)); h = norm(V(a * h.x, a * h.y, std::max(1e-4f, h.z))); return u * h.x + v * h.y + n * h.z;
}
struct Aov { V n; float z; int id; };
static V radiance(V o, V d, Rng& R, Aov& A) {
  V T(1), L(0); int in = -1; bool spec = true, soft = false; A.id = -1; A.n = V(0); A.z = 0;
  for (int b = 0; b < 14; b++) {
    Hit h = march(o, d, in, 2000);
    if (h.id < 0) { L = L + T * (b == 0 ? V(0) : spec ? (soft ? vmin(env(d), .8f) : env(d)) : S.ambient); break; }
    const Part& q = S.parts[h.id]; const Mat& m = q.m; V p = o + d * h.t, n = normalAt(q, p);
    if (b == 0) A = {n, h.t, h.id};
    if (in >= 0) { V a = S.parts[in].m.absorb; T = T * V(std::exp(-a.x * h.t), std::exp(-a.y * h.t), std::exp(-a.z * h.t)); }
    if (m.bump > 0) { V s = p * m.bumpScale; float e = .35f, f = fbm(s); n = norm(n + V(fbm(s + V(e, 0, 0)) - f, fbm(s + V(0, e, 0)) - f, fbm(s + V(0, 0, e)) - f) * m.bump); }
    bool out = h.id == in; if (out) n = n * -1.f; float c = -dot(d, n); if (c < .02f) { n = norm(n + d * (-(.02f - c) - .001f)); c = std::max(.02f, -dot(d, n)); }
    V w = d * -1.f;
    if (m.glass > 0) {
      V hn = m.rough > .01f ? half(n, w, m.rough, R) : n; float ch = std::max(.001f, dot(w, hn)), eta = out ? 1 / m.ior : m.ior, F = fresnel(ch, eta);
      if (R() < F) { d = norm(d + hn * (2 * ch)); o = p + n * .012f; }
      else { float k = 1 / eta, c2 = std::sqrt(std::max(0.f, 1 - k * k * (1 - ch * ch))); d = norm(d * k + hn * (k * ch - c2)); o = p - n * .012f; in = out ? -1 : h.id; }
      spec = true;
    } else {
      V hn = half(n, w, m.rough, R); float ch = std::max(.001f, dot(w, hn)), s5 = std::pow(1 - ch, 5.f); V F0 = mix(V(.045f * m.spec), m.color, m.metal), F = F0 + (V(1) - F0) * (s5 * m.spec);
      float ps = m.metal > .5f ? 1 : cl((F.x + F.y + F.z) / 3 + .15f, .15f, .9f); o = p + n * .012f;
      if (R() < ps) {
        d = norm(d + hn * (2 * ch)); float nl = dot(d, n); if (nl <= 0) break; float a = std::pow(m.rough, 4.f), G = 2 * nl / (nl + std::sqrt(a + (1 - a) * nl * nl)); T = T * F * (G / ps); spec = true;
      } else {
        T = T * m.color * ((1 - (F0.x + F0.y + F0.z) / 3) / (1 - ps)); int nl = S.lights.size();
        if (nl && in < 0) { const Light& l = S.lights[std::min(nl - 1, (int)(R() * nl))]; float x = 2 * R() - 1, y = 2 * R() - 1; V r = l.n + l.u * (x * l.a) + l.v * (y * l.b); float r2 = dot(r, r); r = norm(r); float cs = dot(r, n);
          if (cs > 0 && march(o, r, -1, 400, true).id < 0) L = L + T * l.L * (cl((1 - std::fabs(x)) * 6) * cl((1 - std::fabs(y)) * 6) * cs / 3.14159f * 4 * l.a * l.b / (r2 * std::sqrt(r2)) * nl); }
        V u, v; basis(n, u, v); float r1 = std::sqrt(R()), ph = 6.2831853f * R(); d = norm(u * (r1 * std::cos(ph)) + v * (r1 * std::sin(ph)) + n * std::sqrt(std::max(0.f, 1 - r1 * r1))); spec = in >= 0; soft = true;
      }
    }
    if (b > 4) { float k = std::max(T.x, std::max(T.y, T.z)); if (R() > k) break; T = T * (1 / std::min(1.f, std::max(k, .05f))); }
  }
  float k = std::max(L.x, std::max(L.y, L.z)); return k > 6 ? L * (6 / k) : L;
}
int main(int argc, char** argv) {
  if (argc < 3) { fprintf(stderr, "trace <scene> <out.raw> [samples] [scale]\n"); return 1; }
  S = makeScene(argv[1]); if (S.parts.empty()) { fprintf(stderr, "no scene %s\n", argv[1]); return 1; }
  int spp = argc > 3 ? atoi(argv[3]) : 32; float sc = argc > 4 ? atof(argv[4]) : 1; int w = S.w * sc, h = S.h * sc;
  for (auto& l : S.lights) { l.n = norm(l.n); V u, v; basis(l.n, u, v); l.u = u * std::cos(l.roll) + v * std::sin(l.roll); l.v = v * std::cos(l.roll) - u * std::sin(l.roll); }
  V f = norm(S.at - S.eye), r = norm(cross(f, S.up)), u = cross(r, f); { V a = r * std::cos(S.roll) + u * std::sin(S.roll); u = u * std::cos(S.roll) - r * std::sin(S.roll); r = a; }
  float k = std::tan(S.fov * RAD / 2) * 2 / h; std::vector<float> out((size_t)w * h * 9);
#pragma omp parallel for schedule(dynamic, 4)
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
    Rng R{(uint32_t)(y * 9781 + x * 6271 + 1) * 2654435761u | 1u}; for (int i = 0; i < 4; i++) R(); V c(0), nn(0); float al = 0, z = 0; int id = -1; float* q = &out[((size_t)y * w + x) * 9];
    for (int s = 0; s < spp; s++) {
      if (s == 12 && al == 0) break; // empty pixel
      float px = x + R() - w * (.5f + S.sx), py = y + R() - h * (.5f + S.sy); Aov A; V L = radiance(S.eye, norm(f + r * (px * k) - u * (py * k)), R, A);
      if (A.id >= 0) { c = c + L; al++; nn = nn + A.n; z += A.z; id = A.id; }
    }
    if (al > 0) { float i = 1 / al; q[0] = c.x * i; q[1] = c.y * i; q[2] = c.z * i; q[3] = al / spp; q[4] = nn.x * i; q[5] = nn.y * i; q[6] = nn.z * i; q[7] = z * i; q[8] = id; }
    q[0] *= S.exposure; q[1] *= S.exposure; q[2] *= S.exposure;
  }
  FILE* F = fopen(argv[2], "wb"); if (!F) { perror("out"); return 1; } int hd[2] = {w, h}; fwrite(hd, 4, 2, F); fwrite(out.data(), 4, out.size(), F); fclose(F);
}
