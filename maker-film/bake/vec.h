// Small vector kit and signed distance primitives. Units are millimetres.
#pragma once
#include <cmath>
#include <algorithm>
#include <functional>
#include <vector>
#include <cstdint>
struct V { float x, y, z; V(float a = 0) : x(a), y(a), z(a) {} V(float a, float b) : x(a), y(b), z(0) {} V(float a, float b, float c) : x(a), y(b), z(c) {} };
inline V operator+(V a, V b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
inline V operator-(V a, V b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
inline V operator*(V a, V b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; }
inline V operator*(V a, float k) { return {a.x * k, a.y * k, a.z * k}; }
inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
inline V cross(V a, V b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
inline float len(V a) { return std::sqrt(dot(a, a)); }
inline float len2(float a, float b) { return std::sqrt(a * a + b * b); }
inline V norm(V a) { return a * (1 / len(a)); }
inline float cl(float x, float a = 0, float b = 1) { return std::max(a, std::min(b, x)); }
inline float mix(float a, float b, float t) { return a + (b - a) * t; }
inline V mix(V a, V b, float t) { return a + (b - a) * t; }
inline float smax(float a, float b, float k) { float h = std::max(k - std::fabs(a - b), 0.f) / k; return std::max(a, b) + h * h * k * .25f; }
inline float smin(float a, float b, float k) { return -smax(-a, -b, k); }
inline V rotX(V p, float a) { float c = std::cos(a), s = std::sin(a); return {p.x, c * p.y - s * p.z, s * p.y + c * p.z}; }
inline V rotY(V p, float a) { float c = std::cos(a), s = std::sin(a); return {c * p.x + s * p.z, p.y, -s * p.x + c * p.z}; }
inline V rotZ(V p, float a) { float c = std::cos(a), s = std::sin(a); return {c * p.x - s * p.y, s * p.x + c * p.y, p.z}; }
constexpr float RAD = 3.14159265f / 180;

inline float ext3(float x, float y, float z, float r) { return std::sqrt(std::max(x, 0.f) * std::max(x, 0.f) + std::max(y, 0.f) * std::max(y, 0.f) + std::max(z, 0.f) * std::max(z, 0.f)) + std::min(std::max(x, std::max(y, z)), 0.f) - r; }
inline float box(V p, V b, float r = 0) { return ext3(std::fabs(p.x) - b.x + r, std::fabs(p.y) - b.y + r, std::fabs(p.z) - b.z + r, r); }
inline float cylZ(V p, float R, float h, float r = 0) { float a = len2(p.x, p.y) - R + r, b = std::fabs(p.z) - h + r; return len2(std::max(a, 0.f), std::max(b, 0.f)) + std::min(std::max(a, b), 0.f) - r; }
// square block whose half-sizes run from (a0,b0) at z0 to (a1,b1) at z1
inline float taper(V p, float z0, float z1, float a0, float b0, float a1, float b1, float r) {
  float t = cl((p.z - z0) / (z1 - z0)), h = (z1 - z0) / 2, ca = 1 / std::sqrt(1 + std::pow((a0 - a1) / (2 * h), 2.f)), cb = 1 / std::sqrt(1 + std::pow((b0 - b1) / (2 * h), 2.f));
  return ext3((std::fabs(p.x) - mix(a0, a1, t)) * ca + r, (std::fabs(p.y) - mix(b0, b1, t)) * cb + r, std::fabs(p.z - (z0 + z1) / 2) - h + r, r);
}
inline float capsule(V p, V a, V b, float ra, float rb) { V pa = p - a, ba = b - a; float h = cl(dot(pa, ba) / dot(ba, ba)); return len(pa - ba * h) - mix(ra, rb, h); }
// coil around z from z0 to z1; the two end turns lie flat, as on a ground spring
inline float coil(V p, float R, float wire, float z0, float z1, float turns) {
  float ang = std::atan2(p.y, p.x) / (2 * 3.14159265f), best = 1e9, q = len2(p.x, p.y) - R;
  auto zat = [&](float u) { float k = u / turns, e = .11f; float s = k < e ? k * k / (2 * e) : k > 1 - e ? (1 - e) - (1 - k) * (1 - k) / (2 * e) : k - e / 2; return z0 + (z1 - z0) * s / (1 - e); };
  float guess = (p.z - z0) / (z1 - z0) * turns; int c = (int)std::floor(guess - ang);
  for (int i = c - 1; i <= c + 2; i++) { float u = cl(ang + i, 0, turns); best = std::min(best, len2(q, p.z - zat(u))); }
  if (p.z < z0 + 1.2f) for (int i = 0; i < 3; i++) best = std::min(best, len2(q, p.z - zat(cl(ang + i, 0, turns))));
  if (p.z > z1 - 1.2f) for (int i = (int)turns - 2; i <= (int)turns; i++) best = std::min(best, len2(q, p.z - zat(cl(ang + i, 0, turns))));
  return best - wire;
}
inline float hash3(int x, int y, int z) { uint32_t h = x * 374761393u + y * 668265263u + z * 2147483647u; h = (h ^ (h >> 13)) * 1274126177u; return ((h ^ (h >> 16)) & 0xffffff) / 16777216.f; }
inline float noise(V p) {
  int i = (int)std::floor(p.x), j = (int)std::floor(p.y), k = (int)std::floor(p.z); float x = p.x - i, y = p.y - j, z = p.z - k;
  x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); z = z * z * (3 - 2 * z); auto h = [&](int a, int b, int c) { return hash3(i + a, j + b, k + c); };
  return mix(mix(mix(h(0,0,0), h(1,0,0), x), mix(h(0,1,0), h(1,1,0), x), y), mix(mix(h(0,0,1), h(1,0,1), x), mix(h(0,1,1), h(1,1,1), x), y), z);
}
inline float fbm(V p) { return noise(p) * .5f + noise(p * 2.03f) * .25f + noise(p * 4.1f) * .125f + noise(p * 8.3f) * .0625f; }

// A part: signed distance, bounding box and material
struct Mat { V color; float rough = .3f, metal = 0, glass = 0, bump = 0; V bumpScale = V(1); float ior = 1.5f; V absorb = V(0); float spec = 1; };
struct Part { std::function<float(V)> d; V c, h; Mat m; };
// A softbox at infinity: direction, half sizes (tangent units), roll, colour
struct Light { V n; float a, b, roll; V L; V u, v; };
struct Scene { std::vector<Part> parts; std::vector<Light> lights; V ambient = V(0); V eye, at, up = V(0, 0, 1); float fov = 20, roll = 0, sx = 0, sy = 0; int w = 800, h = 800; float exposure = 1; };
Scene makeScene(const char* name);
