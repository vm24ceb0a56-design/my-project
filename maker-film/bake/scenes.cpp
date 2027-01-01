// The keyboard switch: every part modelled as a distance field, plus the cameras and softboxes for each still.
#include "vec.h"
#include <cstdlib>
#include <cstring>
#include <string>
Scene glassesScene(const std::string& n);
static float topHousing(V p) {
  float o = taper(p, 1.7f, 7.0f, 6.9f, 6.9f, 5.55f, 5.35f, .62f);
  o = std::min(o, box(p - V(0, 0, 1.75f), V(7.6f, 7.6f, .66f), .42f));
  V q(std::fabs(p.x), std::fabs(p.y), p.z);
  o = smax(o, -box(q - V(0, 7.1f, 4.9f), V(2.3f, 1.35f, 1.75f), .15f), .12f);          // recess in two faces
  o = smax(o, -box(q - V(7.3f, 0, 4.4f), V(1.2f, 1.5f, 1.3f), .15f), .12f);
  o = smax(o, -taper(p, .5f, 6.1f, 6.1f, 6.1f, 4.75f, 4.5f, .4f), .15f);              // hollow
  o = smax(o, -box(p - V(0, 0, 7), V(3.75f, 3.05f, 1.6f), .12f), .15f);                // opening for the stem
  o = smax(o, -box(p - V(0, 5.7f, 1.6f), V(1.7f, .75f, 1.6f), .1f), .12f);             // lamp slot
  o = std::min(o, box(V(q.x - 3.4f, q.y - 5.0f, p.z - 3.9f), V(.22f, .7f, 1.9f), .06f)); // ribs
  o = std::min(o, box(V(q.x - 5.0f, q.y - 2.1f, p.z - 3.6f), V(.75f, .22f, 1.7f), .06f));
  V l(q.x - 5.1f, q.y - 6.75f, p.z - .1f);                                              // four snap legs with a hook
  o = smin(o, std::min(box(l, V(.95f, .32f, 1.3f), .15f), box(l - V(0, .28f, -.98f), V(.95f, .42f, .34f), .15f)), .2f);
  return o;
}
// thicker, rounder shell for the frosted close-up: heavy corner posts, deep window panels, a wide foot
static float frosted(V p) {
  p.z = p.z > 1.5f ? 1.5f + (p.z - 1.5f) * .82f : p.z; // taller than it was drawn
  float o = taper(p, 1.5f, 6.0f, 6.9f, 6.9f, 5.7f, 5.5f, .9f);
  float edge = len2(std::max(std::fabs(p.x) - 6.0f, 0.f), std::max(std::fabs(p.y) - 6.0f, 0.f)) - 2.0f + .6f, h = std::fabs(p.z - 1.45f) - .85f + .6f;
  o = smin(o, len2(std::max(edge, 0.f), std::max(h, 0.f)) + std::min(std::max(edge, h), 0.f) - .6f, .5f); // foot with round corners
  o = smax(o, -taper(p, -1.f, 5.3f, 5.6f, 5.6f, 4.5f, 4.3f, .8f), .5f); o = smax(o, -box(p - V(0, 0, 6), V(3.7f, 3.4f, 1.6f), .3f), .4f);
  V q(std::fabs(p.x), std::fabs(p.y), p.z);
  o = smax(o, -box(q - V(0, 7.0f, 4.0f), V(3.3f, .95f, 1.5f), .35f), .35f); o = smax(o, -box(q - V(7.0f, 0, 4.0f), V(.95f, 3.0f, 1.5f), .35f), .35f); // window panels
  o = smin(o, taper(V(q.x - 5.4f, q.y - 5.4f, p.z), 1.8f, 5.9f, 1.25f, 1.25f, .45f, .45f, .35f), .5f);       // corner posts
  o = smax(o, -box(p - V(7.1f, 3.4f, 1.9f), V(.55f, 1.6f, .9f), .15f), .15f); o = smax(o, -box(p - V(6.9f, -3.2f, 2.2f), V(.5f, 1.9f, .7f), .15f), .15f);
  return smin(o, box(V(p.x - 4.8f, q.y - 2.6f, p.z - 3.2f), V(.30f, .5f, 1.9f), .2f), .4f) * .95f;
}
static float base(V p) {
  V q(std::fabs(p.x), std::fabs(p.y), p.z);
  float o = taper(p, -5.1f, .5f, 6.3f, 6.3f, 6.95f, 6.95f, .4f);
  o = std::min(o, box(p - V(0, 0, .72f), V(7.85f, 7.85f, .5f), .28f));
  o = smax(o, -box(p - V(0, 0, -.6f), V(5.9f, 5.9f, 3.4f), .3f), .15f);
  o = smax(o, -box(V(q.x - 5.1f, q.y - 7.4f, p.z + .6f), V(1.25f, .75f, 2.5f), .12f), .12f);   // snap windows
  o = smax(o, -box(V(q.x - 7.2f, q.y - 2.2f, p.z + 1.6f), V(.6f, .8f, 2.0f), .15f), .12f);
  o = smin(o, box(V(q.x - 7.2f, p.y, p.z + 1.6f), V(.45f, 1.1f, 1.5f), .2f), .15f);              // plate clips
  o = smin(o, box(V(p.x, q.y - 7.1f, p.z + 2.3f), V(1.9f, .4f, .9f), .2f), .2f);
  o = std::min(o, cylZ(p - V(0, 0, -6.6f), 2.0f, 1.7f, .4f));                                    // centre post
  o = std::min(o, cylZ(V(q.x - 5.1f, p.y, p.z + 5.9f), .85f, .9f, .25f));
  o = std::min(o, smax(cylZ(p - V(0, 0, -2.2f), 2.9f, 2.0f, .1f), -cylZ(p - V(0, 0, -1.8f), 2.45f, 2.4f, .1f), .1f));
  o = std::min(o, box(V(p.x + 3.6f, q.y - 4.0f, p.z + 1.4f), V(.35f, 1.6f, 2.1f), .12f));
  o = std::min(o, box(V(q.x - 6.6f, q.y - 6.6f, p.z - 1.5f), V(.8f, .8f, .45f), .2f));           // corner keys
  return o;
}
static float contact(V p) { // folded gold leaf: plate with a hole, curled lip, upright tab
  p = rotY(p - V(0, 0, 0), -.06f); float bend = .008f * p.x * p.x; V q = p - V(0, 0, bend * .5f);
  float o = box(q, V(4.0f, 2.05f, .09f), .07f);
  o = std::max(o, -(len2(q.x - 1.9f, q.y) - .5f)); o = std::max(o, -(len2(q.x + 2.4f, q.y - .5f) - .42f));
  o = smax(o, -box(q - V(3.5f, 1.5f, 0), V(.9f, .5f, 1), .1f), .1f);
  V c = p - V(-4.1f, 0, .66f); float ring = std::fabs(len2(c.x, c.z) - .52f) - .09f; ring = std::max(ring, std::fabs(c.y) - 1.05f); ring = std::max(ring, -(c.x * .6f + c.z * .8f) - .55f * (c.x > 0) );
  o = smin(o, ring, .12f);
  V t = p - V(3.75f, -.55f, 1.35f); t = rotY(t, .12f); o = smin(o, box(t, V(.09f, .95f, 1.45f), .07f), .25f);
  o = smin(o, box(t - V(.45f, 0, 1.4f), V(.5f, .95f, .08f), .06f), .12f);
  return o;
}
static float stem(V p) { // cross on a stepped plate, open skirt with short legs
  V q(std::fabs(p.x), std::fabs(p.y), p.z);
  float o = std::min(box(p - V(0, 0, 6.1f), V(4.0f, 3.7f, .24f), .10f), box(p - V(0, 0, 6.45f), V(3.65f, 3.35f, .26f), .12f));
  float s = taper(p, 2.6f, 6.0f, 3.35f, 3.05f, 3.4f, 3.1f, .2f);
  s = smax(s, -box(p - V(0, 0, 3.0f), V(2.7f, 2.4f, 2.6f), .1f), .1f);
  s = smax(s, -box(V(p.x, p.y, p.z - 2.4f), V(.62f, 5, 2.4f), .12f), .12f); s = smax(s, -box(V(p.x - .4f, p.y, p.z - 2.2f), V(5, .55f, 2.5f), .12f), .12f);
  s = smax(s, -box(V(q.x - 3.4f, q.y - 1.7f, p.z - 3.9f), V(.35f, .42f, .7f), .08f), .08f);
  o = std::min(o, s); o = std::min(o, cylZ(p - V(0, 0, 3.0f), 1.05f, 2.9f, .2f));
  float x = std::min(box(p - V(0, 0, 8.2f), V(2.15f, .80f, 2.05f), .16f), box(p - V(0, 0, 8.2f), V(.74f, 2.15f, 2.05f), .16f));
  return smin(o, x, .12f);
}
// base of the cut-out switch: lip in pieces, slots with catches, a deep panel on the right, a lug at the far corner
static float catches(V p) {
  float o = taper(p, -4.9f, .6f, 6.35f, 6.35f, 7.0f, 7.0f, .4f);
  float lip = box(p - V(0, 0, .75f), V(7.95f, 7.95f, .55f), .42f); lip = smax(lip, -box(p - V(8.0f, .1f, .8f), V(.95f, 3.3f, 2), .15f), .1f); lip = smax(lip, -box(p - V(-1.2f, 8.0f, .8f), V(4.6f, .95f, 2), .2f), .15f);
  o = smin(o, lip, .12f); o = smin(o, box(p - V(7.35f, 6.1f, -.2f), V(.42f, 1.5f, 1.5f), .3f), .2f);
  for (float y : {-3.35f, -.95f, 1.75f}) o = smax(o, -box(p - V(7.1f, y, -1.0f), V(1.1f, .30f, 1.9f), .1f), .1f);
  for (float y : {-2.4f, .5f}) { V q = p - V(6.95f, y, -1.3f - (y > 0 ? .3f : 0)); o = smin(o, box(rotX(q, .5f), V(.62f, .5f, .5f), .1f), .12f); o = smax(o, -box(q - V(.4f, .1f, 1.55f), V(.8f, .75f, .55f), .15f), .12f); }
  o = smax(o, -box(p - V(1.2f, 7.4f, -1.9f), V(4.1f, 1.3f, 2.5f), .35f), .15f); o = smin(o, box(p - V(1.2f, 6.35f, -1.9f), V(3.0f, .25f, 1.9f), .2f), .2f);
  o = std::min(o, taper(rotX(p - V(-6.0f, 7.5f, 0), -.10f), -3.6f, .3f, .75f, .55f, 1.35f, .85f, .3f)); o = smax(o, -box(p - V(-4.5f, 7.6f, -1.4f), V(.35f, 1.4f, 2.6f), .15f), .12f); o = smax(o, -box(p - V(-6.1f, 8.6f, -1.2f), V(.22f, .5f, 1.9f), .1f), .1f);
  o = std::min(o, smin(cylZ(p - V(.6f, .8f, -6.0f), 1.9f, 2.0f, .5f), box(p - V(1.4f, -.6f, -6.6f), V(1.6f, 3.0f, .5f), .4f), 1.2f));
  return std::min(o, cylZ(p - V(-2.2f, 4.2f, -6.2f), 1.0f, 1.6f, .4f));
}
// loose dark clips round the spring: a rim in pieces, hooks below it, and nothing between them
static float legs(V p) { // hooked legs of clear plastic under the rim
  float o = 1e9f;
  const float G[4][3] = {{-4.6f, 7.9f, 0}, {4.6f, 8.1f, 0}, {8.0f, -5.0f, 1}, {-7.8f, -4.4f, 1}};
  for (auto& t : G) { V l = p - V(t[0], t[1], -2.1f); if (t[2] > 0) l = V(l.y, l.x, l.z); l.y = l.y - .05f * l.z * l.z; o = smin(o, box(l, V(.62f, .17f, 2.0f), .12f), .2f); }
  return o;
}
static float clips(V p) { // what is left of the base: a thin broken rim, thick corner clips, hooked legs, crumbs
  V q(std::fabs(p.x), std::fabs(p.y), p.z); float w = .07f * std::sin(p.x * 1.9f) * std::sin(p.y * 1.7f + 1);
  float r = smax(box(p, V(7.55f + w, 7.55f + w, .28f), .2f), -box(p, V(6.95f + w, 6.95f + w, 2), .3f), .1f);
  auto gap = [&](V c, V h) { r = smax(r, -box(p - c, h, .15f), .12f); };
  gap(V(3.0f, 7.4f, 0), V(.8f, 1.4f, 2)); gap(V(7.4f, .2f, 0), V(1.4f, 1.3f, 2)); gap(V(2.4f, -7.4f, 0), V(.5f, 1.4f, 2));
  float o = r; const float T[7][5] = {{7.2f, 7.2f, 1.0f, 1.1f, .5f}, {-3.9f, 7.4f, 1.5f, .55f, .55f}, {-7.2f, 7.1f, .9f, 1.2f, .5f}, {7.4f, -4.3f, .6f, 1.3f, .55f}, {7.1f, -7.2f, 1.3f, .7f, .5f}, {-7.3f, -3.2f, .7f, 1.0f, .45f}, {-2.6f, -7.3f, 1.2f, .7f, .45f}};
  for (auto& t : T) o = smin(o, box(rotZ(p - V(t[0], t[1], .15f), .12f * t[2] * (t[0] > 0 ? 1 : -1)), V(t[2], t[3], t[4]), .28f), .3f);
  o = smax(o, -box(p - V(-3.9f, 7.9f, .5f), V(.6f, .35f, .4f), .1f), .1f); o = smax(o, -box(p - V(7.9f, -4.3f, .5f), V(.35f, .6f, .4f), .1f), .1f);
  o = std::min(o, smin(capsule(p, V(-.6f, -2.0f, 1.2f), V(-.4f, -1.2f, -1.4f), .2f, .25f), box(p - V(.1f, -1.0f, -1.6f), V(.8f, .35f, .3f), .15f), .3f));
  const float F[7][3] = {{3.0f, 7.6f, -4.4f}, {6.6f, 5.0f, -3.6f}, {7.4f, .6f, -2.6f}, {7.8f, -2.4f, -4.9f}, {1.2f, 8.4f, -2.2f}, {-6.4f, 6.8f, -4.8f}, {5.6f, 7.6f, -6.0f}};
  for (int k = 0; k < 7; k++) o = std::min(o, box(rotY(rotZ(p - V(F[k][0], F[k][1], F[k][2]), .5f + k), .6f * k), V(.55f, .3f, .16f + .06f * (k % 3)), .1f));
  return o;
}
static float keycap(V p) {
  float o = taper(p, 5.4f, 12.7f, 7.9f, 7.9f, 5.7f, 5.9f, 1.05f);
  o = smax(o, -(len(p - V(0, 0, 24.2f)) - 13.2f), .7f);
  return smax(o, -taper(p, 4.f, 10.8f, 7.0f, 7.0f, 5.0f, 5.2f, .5f), .2f);
}
// x-ray view only: what the picture shows of the housing, as solid lit pieces (x down the screen, y across it)
static float brackets(V p) {
  V q(std::fabs(p.x), std::fabs(p.y), p.z);
  float o = smax(box(p - V(0, 0, 1.2f), V(7.8f, 7.6f, .6f), .5f), -box(p - V(0, 0, 1), V(6.5f, 6.6f, 3), .6f), .2f);
  o = smax(o, -box(V(p.x, q.y - 7.6f, p.z - 1), V(4.6f, 1.6f, 2), .2f), .2f);
  o = smax(o, -box(p - V(-7.4f, 1.0f, 1), V(1, 1.9f, 2), .2f), .15f);                                   // broken upper lip
  V c = rotZ(V(q.x - 5.0f, q.y - 4.9f, p.z - 2.6f), -.12f); o = std::min(o, box(rotY(c, .55f), V(.35f, .62f, 1.9f), .12f)); // corner panes
  o = std::min(o, box(V(p.x - 6.2f, p.y, p.z - 3.f), V(.30f, 4.3f, 1.0f), .12f));
  o = std::min(o, box(V(p.x + 4.9f, p.y - .3f, p.z - 3.6f), V(.45f, 4.0f, .9f), .15f));
  o = std::min(o, box(V(p.x, q.y - 4.7f, p.z - 4.2f), V(1.5f, .22f, .5f), .1f));
  return std::min(o, std::max(std::fabs(len2(p.x - 7.4f, p.y) - 1.9f) - .28f, std::max(std::fabs(p.z - 4.8f) - .3f, p.x - 6.9f)));   // arc in front of the stem
}
static Part mk(std::function<float(V)> d, V c, V h, Mat m) { return {d, c, h, m}; }
static V cam(float az, float el, float R) { return V(std::cos(az * RAD) * std::cos(el * RAD), std::sin(az * RAD) * std::cos(el * RAD), std::sin(el * RAD)) * R; }
static Mat red() { Mat m; m.color = V(.40f, .026f, .008f); m.rough = .30f; m.bump = .10f; m.bumpScale = V(3); m.spec = .25f; return m; }
static Mat black(float g, float r) { Mat m; m.color = V(g, g, g * 1.04f); m.rough = r; m.bump = .16f; m.bumpScale = V(5); m.spec = .5f; return m; }
static Mat clear() { Mat m; m.glass = 1; m.ior = 1.49f; m.rough = .09f; m.absorb = V(.030f, .034f, .034f); return m; }
static Mat steel() { Mat m; m.color = V(.58f, .51f, .43f); m.metal = 1; m.rough = .16f; return m; }
static Mat gold() { Mat m; m.color = V(.66f, .40f, .13f); m.metal = 1; m.rough = .36f; m.bump = .10f; m.bumpScale = V(4, 9, 4); return m; }

Scene makeScene(const char* nm) {
  std::string n = nm; if (n.rfind("glasses", 0) == 0 || n == "macro") return glassesScene(n);
  float az = 39; if (n.rfind("cutout", 0) == 0) { if (n.size() > 6) az = std::atof(n.c_str() + 6); n = "cutout"; } // cutout36: the same part seen from 36 degrees round
  Scene s; bool ex = n == "exploded" || n == "leaf", cap = n == "keycap" || n == "cutcap", cut = n == "cutout" || n == "cutcap", top = n == "top";
  float zt = ex ? 33.6f : 0, zs = ex ? 17.f : n == "clear" ? 1.3f : 0, z0 = ex ? 2.6f : -.6f, z1 = ex ? 13.2f : 6.4f, turns = ex ? 11.5f : 8.f;
  float lift = cut ? .7f : 0;
  auto add = [&](std::function<float(V)> f, V c, V h, Mat m) { s.parts.push_back(mk(f, c, h, m)); };
  if (cap) { Mat m = black(.034f, .44f); m.bump = .22f; m.bumpScale = V(7); if (cut) m.color = V(.026f); float k = cut ? .80f : 1; add([=](V p) { return keycap(V(p.x / k, p.y / k, (p.z - 9.5f) / k + 9.05f)) * k; }, V(0, 0, cut ? 9.5f : 9.05f), V(8.f, 8.f, 3.75f) * k, m); }
  if (top) { Mat w = black(.50f, .4f); w.bump = .2f; add(brackets, V(0, 0, 2.6f), V(8.1f, 7.9f, 3.0f), w); add([](V p) { return box(p - V(0, 0, 0), V(6.8f, 6.8f, .3f), .1f); }, V(0, 0, 0), V(6.9f, 6.9f, .4f), black(.002f, .7f)); }
  else if (cut) { Mat k = black(.0004f, .9f); k.spec = 0; k.bump = 0; add([](V p) { return taper(p, 1.0f, 6.3f, 7.0f, 7.0f, 4.0f, 3.6f, .2f); }, V(0, 0, 3.6f), V(7.1f, 7.1f, 2.8f), k); }
  else if (n == "clear") { Mat m = clear(); m.rough = .17f; m.absorb = V(.02f, .022f, .022f); add(frosted, V(0, 0, 3.8f), V(8.1f, 8.1f, 3.9f), m); }
  else add([=](V p) { return topHousing(p - V(0, 0, zt)); }, V(0, 0, zt + 2.3f), V(7.9f, 7.9f, 4.7f), clear());
  add([=](V p) { V r = p - V(0, 0, zs + lift); if (cut) return stem(V(r.x / .88f, r.y / .88f, (r.z - 6.3f) / .95f + 6.3f)) * .87f; if (n == "clear" && r.z > 7.4f) r.z = 7.4f + (r.z - 7.4f) / .74f; return n == "clear" ? std::max(stem(r) * .74f, 5.8f - r.z) : top ? box(p - V(1.7f, 0, 6.0f), V(4.1f, 3.9f, .5f), .22f) : stem(p - V(0, 0, zs + lift)); }, V(top ? 1.7f : 0, 0, zs + lift + 5.0f), V(4.4f, 4.f, 5.1f), top ? black(.34f, .4f)   : [&] { Mat m = red(); if (cut) m.color = V(.62f, .042f, .020f); return m; }());
  if (!top && !cut && n != "leaf") add([=](V p) { return coil(p, ex ? 2.1f : 2.5f, ex ? .12f : .15f, z0, z1, turns); }, V(0, 0, (z0 + z1) / 2), V(2.8f, 2.8f, (z1 - z0) / 2 + .3f), [&] { Mat m = steel(); if (ex) m.color = V(.27f, .235f, .19f); return m; }());
  bool bare = n == "clear" || n == "keycap" || cut || ex; // clear plastic alone: nothing dark behind it
  if (n != "clear" && !top && !cut) add([](V p) { return contact(rotZ(p - V(.6f, 1.6f, -2.3f), 3.14159f)); }, V(.6f, 1.6f, -1.3f), V(5.2f, 2.4f, 2.2f), [&] { Mat m = gold(); if (ex) m.color = V(.150f, .070f, .017f), m.rough = .5f, m.bump = .3f; return m; }());
  if (!bare) add([](V p) { return std::min(box(p - V(2.9f, 3.2f, -6.6f), V(.75f, .12f, 1.9f), .1f), box(p - V(-3.2f, -4.6f, -6.6f), V(.75f, .12f, 1.9f), .1f)); }, V(0, 0, -6.6f), V(3.8f, 4.9f, 2.f), gold());
  if (!bare) add([=](V p) { return top ? std::max(base(p), 5.9f - p.x) : base(p); }, V(0, 0, -3.1f), V(8.2f, 8.2f, 5.3f), [&] { Mat m = black(cut ? .030f : top ? .5f : ex ? .0016f : .0035f, cut ? .42f : .40f); if (!cut) m.spec = .10f; return m; }());
  if (top) add([](V p) { p.x = p.x - 1.9f; return std::min(box(p - V(0, 0, 6.5f), V(2.15f, .52f, .12f), .06f), box(p - V(-.35f, 0, 6.5f), V(.52f, 1.9f, .12f), .06f)); }, V(1.9f, 0, 6.5f), V(2.5f, 2.2f, .2f), black(.012f, .5f)); // cross reads dark in the x-ray
  if (cut) { add(catches, V(0, .4f, -3.2f), V(8.3f, 9.4f, 5.4f), black(.030f, .42f)); add([](V p) { return capsule(p, V(-3.4f, 5.2f, -5.4f), V(-3.4f, 5.2f, -8.3f), .42f, .34f); }, V(-3.4f, 5.2f, -7), V(.6f, .6f, 2.2f), gold()); }
  if (cut) { Mat k = black(.0012f, .5f); k.spec = .1f; add([](V p) { return std::min(box(p - V(1.2f, 6.9f, -1.9f), V(3.9f, .35f, 2.4f), .2f), box(p - V(-4.0f, 6.75f, -1.9f), V(.9f, .4f, 2.4f), .1f)); }, V(-.5f, 6.9f, -1.9f), V(5.8f, .6f, 2.5f), k); }
  if (ex) { Mat g = black(.05f, .22f); g.spec = 1; g.bump = .8f; g.bumpScale = V(1.1f); add([](V p) { return legs(p - V(0, 0, -1.8f)); }, V(0, 0, -4.4f), V(9.2f, 9.4f, 3.0f), g); }
  if (ex) { Mat k = black(.014f, .34f); k.spec = .34f; k.bump = .5f; k.bumpScale = V(1.4f); add([](V p) { return clips(p - V(0, 0, -1.8f)); }, V(0, 0, -4.6f), V(8.9f, 9.2f, 4.0f), k); }
  // cameras: long lens, three-quarter view
  s.fov = 9; s.w = 900; s.h = 900; s.at = V(0, 0, 2.6f); s.eye = s.at + cam(45, 31, 150);
  auto L = [&](V n, float a, float b, float g, float roll = 0) { s.lights.push_back({norm(n), a, b, roll, V(g, g * .975f, g * .95f), V(0), V(0)}); };
  if (cut) { // bright, even light: the part is cut out and set over type
    s.w = 1000; s.h = 1000; s.fov = 9.6f; s.at = V(0, 0, 1.2f); s.eye = s.at + cam(az, 25, 150); s.roll = cap ? -.02f : 0; s.ambient = V(.06f);
    L(V(.9f, -.2f, .75f), .7f, .5f, 4.4f); L(V(.1f, 1, .5f), .35f, .8f, .9f); L(V(-.3f, -.2f, 1), .5f, .5f, 2.6f); s.exposure = 1.15f; if (cap) { s.h = 1200; s.fov = 11.5f; s.at.z = 2.8f; } return s;
  }
  if (top) { s.w = 1000; s.h = 1240; s.fov = 8.4f; s.at = V(0, 0, 0); s.eye = s.at + cam(0, 58, 150); s.ambient = V(.012f);
    L(V(1, .1f, .10f), .5f, .8f, 6); L(V(-.7f, .3f, .9f), .3f, .8f, 3.2f); L(V(.05f, 0, 1), .22f, .22f, 3.5f); L(V(0, 0, -1), 1.2f, 1.2f, .16f); return s; }
  L(V(-.75f, -.75f, .8f), .8f, .42f, 5.0f, 1.57f);   // behind and above: draws the edges
  L(V(-.2f, 1, .45f), .22f, .8f, 4.2f);              // tall strips left and right
  L(V(1, -.35f, .55f), .22f, .8f, 3.6f);
  L(V(.25f, .3f, 1), .30f, .30f, 1.6f);
  s.ambient = V(.012f); L(V(-1, -1, -.05f), 1.4f, .7f, n == "clear" ? .15f : .15f);   // wide dim wall behind: gives the clear plastic a body
  if (ex) { s.w = 900; s.h = 2160; s.fov = 22.8f; s.at = V(0, 0, 17.5f); s.eye = s.at + cam(45, 31, 150); }
  if (n == "keycap") { s.lights[3].L = V(.12f); s.lights[0].L = V(.45f); s.lights[1].L = s.lights[2].L = V(6.5f); s.lights[4].L = V(.10f); s.at = V(0, 0, 4.2f); s.fov = 10.2f; s.w = 900; s.h = 1000; }
  if (n == "clear") { s.lights[0].L = V(.7f); s.lights[1].L = s.lights[2].L = V(3.4f); s.lights[1].a = s.lights[2].a = .12f; s.lights[3].L = V(.35f); s.lights[4].L = V(.22f); s.ambient = V(.02f); s.at = V(0, 0, 3.4f); s.eye = s.at + cam(41, 31, 150); s.fov = 9.4f; s.w = 1000; s.h = 1000; }
  if (n == "leaf") { s.at = V(0, 0, 1.2f); s.eye = s.at + cam(45, 31, 150); s.fov = 7.2f; s.w = 900; s.h = 1240; }
  return s;
}
