// Viazza — renderizador SDF de ilhas em miniatura (estilo diorama "massinha").
// gcc -O3 -march=native -ffast-math -fopenmp island.c -o island -lm
// ./island <cena> <largura> <altura> <ss> <saida.rgba>
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { float x, y, z; } v3;
static inline v3 V(float x, float y, float z) { v3 r = {x, y, z}; return r; }
static inline v3 add(v3 a, v3 b) { return V(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline v3 sub(v3 a, v3 b) { return V(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline v3 mul(v3 a, float s) { return V(a.x * s, a.y * s, a.z * s); }
static inline v3 mulv(v3 a, v3 b) { return V(a.x * b.x, a.y * b.y, a.z * b.z); }
static inline float dot(v3 a, v3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline float len(v3 a) { return sqrtf(dot(a, a)); }
static inline v3 norm(v3 a) { return mul(a, 1.f / len(a)); }
static inline v3 cross(v3 a, v3 b) { return V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline float clampf(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
static inline float mixf(float a, float b, float t) { return a + (b - a) * t; }
static inline v3 mix3(v3 a, v3 b, float t) { return add(a, mul(sub(b, a), t)); }
static inline float smin(float a, float b, float k) { float h = clampf(.5f + .5f * (b - a) / k, 0, 1); return mixf(b, a, h) - k * h * (1 - h); }
static inline float sstep(float a, float b, float x) { float t = clampf((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
static v3 hexc(int h) { float r = ((h >> 16) & 255) / 255.f, g = ((h >> 8) & 255) / 255.f, b = (h & 255) / 255.f; return V(powf(r, 2.2f), powf(g, 2.2f), powf(b, 2.2f)); }

// ---------- ruído ----------
static inline float hash3(float x, float y, float z) { float h = sinf(x * 127.1f + y * 311.7f + z * 74.7f) * 43758.5453f; return h - floorf(h); }
static float noise3(v3 p) {
  float ix = floorf(p.x), iy = floorf(p.y), iz = floorf(p.z);
  float fx = p.x - ix, fy = p.y - iy, fz = p.z - iz;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
  float a = hash3(ix, iy, iz), b = hash3(ix + 1, iy, iz), c = hash3(ix, iy + 1, iz), d = hash3(ix + 1, iy + 1, iz);
  float e = hash3(ix, iy, iz + 1), f = hash3(ix + 1, iy, iz + 1), g = hash3(ix, iy + 1, iz + 1), h = hash3(ix + 1, iy + 1, iz + 1);
  return mixf(mixf(mixf(a, b, fx), mixf(c, d, fx), fy), mixf(mixf(e, f, fx), mixf(g, h, fx), fy), fz);
}
static float fbm(v3 p) { return .55f * noise3(p) + .28f * noise3(mul(p, 2.1f)) + .17f * noise3(mul(p, 4.3f)); }

// ---------- primitivas ----------
static inline float sdSphere(v3 p, float r) { return len(p) - r; }
static inline float sdEll(v3 p, v3 r) { float k0 = len(V(p.x / r.x, p.y / r.y, p.z / r.z)); float k1 = len(V(p.x / (r.x * r.x), p.y / (r.y * r.y), p.z / (r.z * r.z))); return k0 * (k0 - 1) / k1; }
static inline float sdRBox(v3 p, v3 b, float r) { v3 q = V(fabsf(p.x) - b.x + r, fabsf(p.y) - b.y + r, fabsf(p.z) - b.z + r); v3 m = V(fmaxf(q.x, 0), fmaxf(q.y, 0), fmaxf(q.z, 0)); return len(m) + fminf(fmaxf(q.x, fmaxf(q.y, q.z)), 0) - r; }
static inline float sdCapsule(v3 p, v3 a, v3 b, float r) { v3 pa = sub(p, a), ba = sub(b, a); float h = clampf(dot(pa, ba) / dot(ba, ba), 0, 1); return len(sub(pa, mul(ba, h))) - r; }
// cone truncado vertical: base em y=0 raio r1, topo em y=h raio r2
static float sdCCone(v3 p, float h, float r1, float r2) {
  float qx = sqrtf(p.x * p.x + p.z * p.z), qy = p.y - h * .5f; float hh = h * .5f;
  float k1x = r2, k1y = hh, k2x = r2 - r1, k2y = 2 * hh;
  float cax = qx - fminf(qx, (qy < 0) ? r1 : r2), cay = fabsf(qy) - hh;
  float t = clampf(((k1x - qx) * k2x + (k1y - qy) * k2y) / (k2x * k2x + k2y * k2y), 0, 1);
  float cbx = qx - k1x + k2x * t, cby = qy - k1y + k2y * t;
  float s = (cbx < 0 && cay < 0) ? -1.f : 1.f;
  return s * sqrtf(fminf(cax * cax + cay * cay, cbx * cbx + cby * cby));
}
static float sdRoundConeY(v3 p, float r1, float r2, float h) { // esferas na base (y=0) e no topo (y=h)
  float b = (r1 - r2) / h, a = sqrtf(1 - b * b); float qx = sqrtf(p.x * p.x + p.z * p.z), qy = p.y;
  float k = -qx * b + qy * a; // dot(q, vec2(-b,a))
  if (k < 0) return sqrtf(qx * qx + qy * qy) - r1;
  if (k > a * h) return sqrtf(qx * qx + (qy - h) * (qy - h)) - r2;
  return qx * a + qy * b - r1;
}
static inline float sdCylY(v3 p, float r, float h) { float dx = sqrtf(p.x * p.x + p.z * p.z) - r, dy = fabsf(p.y) - h; return fminf(fmaxf(dx, dy), 0) + len(V(fmaxf(dx, 0), fmaxf(dy, 0), 0)); }
static inline float sdCylZ(v3 p, float r, float h) { float dx = sqrtf(p.x * p.x + p.y * p.y) - r, dy = fabsf(p.z) - h; return fminf(fmaxf(dx, dy), 0) + len(V(fmaxf(dx, 0), fmaxf(dy, 0), 0)); }
static inline float sdPrismZ(v3 p, float w, float h, float d) { // telhado: triângulo em xy, extrudado em z
  float q = fmaxf(fabsf(p.x) * h / w + p.y - h, -p.y); return fmaxf(q * .7f, fabsf(p.z) - d);
}
static inline v3 rotY(v3 p, float a) { float c = cosf(a), s = sinf(a); return V(c * p.x - s * p.z, p.y, s * p.x + c * p.z); }

// ---------- cena ----------
enum { M_TOP = 1, M_SIDE, M_ROCK, M_SNOW, M_PINE, M_LEAF, M_TRUNK, M_WATER, M_CAR, M_GLASS, M_TIRE, M_SAND, M_WALL1, M_WALL2, M_WALL3, M_WALL4, M_ROOF, M_WOOD, M_RED, M_WHITE, M_CACTUS, M_VINE, M_PALM, M_STONE, M_BOAT };
static int SCENE = 0; // 0 lagos 1 praia 2 cidade 3 neve 4 deserto 5 campo
static v3 COL[32];

static float topH(float x, float z) {
  float h = .006f * (noise3(V(x * 9, 0, z * 9)) - .5f);
  if (SCENE == 4) h += .045f * sinf(x * 5.5f + z * 2.f) * sstep(-.2f, .5f, -z + .3f) + .03f * sinf(x * 9 - z * 4);
  if (SCENE == 5) h += .06f * expf(-((x + .45f) * (x + .45f) + (z + .2f) * (z + .2f)) * 6) + .05f * expf(-((x - .5f) * (x - .5f) + (z + .25f) * (z + .25f)) * 7);
  if (SCENE == 3) h += .025f * expf(-((x + .3f) * (x + .3f) + (z - .1f) * (z - .1f)) * 10);
  return h;
}
static float islandShape2D(float x, float z) {
  float a = atan2f(z, x);
  float wob = .008f * sinf(5 * a + 2.1f) + .005f * sinf(7 * a + .4f);
  float r = .38f, qx = fabsf(x) - .9f + r, qz = fabsf(z) - .66f + r;
  float d = sqrtf(fmaxf(qx, 0) * fmaxf(qx, 0) + fmaxf(qz, 0) * fmaxf(qz, 0)) + fminf(fmaxf(qx, qz), 0) - r;
  return d - wob;
}
// água: lago (lagos/deserto) ou mar (praia)
static float waterRegion(float x, float z) {
  if (SCENE == 0) { float dx = (x - .28f) / .34f, dz = (z - .12f) / .2f; return (sqrtf(dx * dx + dz * dz) - 1) * .2f; }
  if (SCENE == 4) { float dx = (x - .5f) / .17f, dz = (z - .05f) / .1f; return (sqrtf(dx * dx + dz * dz) - 1) * .1f; }
  if (SCENE == 1) { return (-(x * .8f + z * .35f) + .02f + .04f * sinf(z * 7)) * .9f; }
  if (SCENE == 2) { float dx = (x + .55f) / .14f, dz = (z - .32f) / .08f; return (sqrtf(dx * dx + dz * dz) - 1) * .08f; }
  return 1e3f;
}
static const float BOTTOM = -.34f;

#define OBJ(dist, m) { float _d = (dist); if (_d < d) { d = _d; mat = (m); } }

static float pine(v3 p, float s, int snow, int *m) {
  float d = sdCylY(sub(p, V(0, .02f * s, 0)), .012f * s, .03f * s); int mm = M_TRUNK;
  float c1 = sdCCone(sub(p, V(0, .03f * s, 0)), .11f * s, .065f * s, .01f * s);
  float c2 = sdCCone(sub(p, V(0, .085f * s, 0)), .09f * s, .05f * s, .004f * s);
  float c3 = sdCCone(sub(p, V(0, .13f * s, 0)), .07f * s, .035f * s, .002f * s);
  float c = smin(smin(c1, c2, .01f * s), c3, .01f * s);
  if (c < d) { d = c; mm = M_PINE; if (snow) { float sn = p.y / s - .05f - .03f * noise3(mul(p, 60)); if (sn > .085f || (fmodf(p.y / s, .05f) < .012f && p.y / s > .06f)) mm = M_SNOW; } }
  *m = mm; return d;
}
static float roundTree(v3 p, float s, int *m) {
  float d = sdCapsule(p, V(0, 0, 0), V(0, .07f * s, 0), .012f * s); *m = M_TRUNK;
  v3 q = sub(p, V(0, .1f * s, 0));
  float f = sdSphere(q, .055f * s); f = smin(f, sdSphere(sub(q, V(.035f * s, -.01f * s, .01f * s)), .04f * s), .02f * s); f = smin(f, sdSphere(sub(q, V(-.03f * s, .0f, -.02f * s)), .042f * s), .02f * s);
  f += .006f * s * (noise3(mul(p, 90 / s)) - .5f);
  if (f < d) { d = f; *m = M_LEAF; }
  return d;
}
static float palm(v3 p, float s, float lean, int *m) {
  float d = 1e9f; *m = M_TRUNK; v3 prev = V(0, 0, 0);
  for (int i = 1; i <= 6; i++) { float t = i / 6.f; v3 c = V(lean * t * t * .08f * s, t * .22f * s, 0); float dd = sdCapsule(p, prev, c, (.014f - .004f * t) * s); if (dd < d) d = dd; prev = c; }
  v3 top = prev;
  for (int k = 0; k < 7; k++) {
    float a = k * 6.2832f / 7 + .3f; v3 dir = norm(V(cosf(a), -.25f, sinf(a)));
    v3 c = add(top, mul(dir, .07f * s)); c.y -= .015f * s;
    v3 q = sub(p, c); v3 side = norm(cross(dir, V(0, 1, 0))); v3 up = cross(side, dir);
    v3 l = V(dot(q, dir), dot(q, up), dot(q, side));
    float f = sdEll(l, V(.08f * s, .008f * s, .025f * s));
    if (f < d) { d = f; *m = M_PALM; }
  }
  return d;
}
static float car(v3 p, float ang, int *m) {
  p = mul(rotY(p, ang), 1 / 1.35f); float d0;
  d0 = 0; (void)d0; float d = sdRBox(sub(p, V(0, .035f, 0)), V(.085f, .022f, .045f), .015f); *m = M_CAR;
  float cab = sdRBox(sub(p, V(-.01f, .068f, 0)), V(.05f, .02f, .04f), .014f);
  if (cab < d) { d = cab; *m = (fabsf(p.y - .07f) < .012f && (fabsf(p.z) > .03f || p.x > .02f)) ? M_GLASS : M_CAR; }
  for (int i = 0; i < 4; i++) { float wx = (i & 1) ? .05f : -.05f, wz = (i & 2) ? .045f : -.045f; float w = sdCylZ(sub(p, V(wx, .022f, wz)), .022f, .009f); if (w < d) { d = w; *m = M_TIRE; } }
  return d;
}
static float building(v3 p, v3 b, int mat, int *m) {
  float d = sdRBox(sub(p, V(0, b.y, 0)), b, .008f); *m = mat;
  if (d < .002f) { // janelas
    float wy = fmodf(p.y + 10, .045f), wx = fmodf(fabsf(p.x) + 10, .032f), wz = fmodf(fabsf(p.z) + 10, .032f);
    int onX = fabsf(fabsf(p.x) - b.x) < .004f, onZ = fabsf(fabsf(p.z) - b.z) < .004f;
    if (p.y > .03f && p.y < 2 * b.y - .02f && wy > .016f && wy < .036f && ((onZ && wx > .008f && wx < .022f) || (onX && wz > .008f && wz < .022f))) *m = M_GLASS;
  }
  return d;
}
static float house(v3 p, v3 b, int wall, int roof, int *m) {
  float d = sdRBox(sub(p, V(0, b.y, 0)), b, .005f); *m = wall;
  float r = sdPrismZ(sub(p, V(0, 2 * b.y, 0)), b.x * 1.25f, b.y * 1.1f, b.z * 1.1f) - .004f;
  if (r < d) { d = r; *m = roof; }
  return d;
}

static float map(v3 p, int *matOut) {
  float d = 1e9f; int mat = 0;
  // ilha
  float d2 = islandShape2D(p.x, p.z);
  float h = topH(p.x, p.z);
  float wr = waterRegion(p.x, p.z);
  float top = h; if (wr < 0) top = h - .055f; // rebaixa a área da água
  float dy = fmaxf(p.y - top, BOTTOM - p.y);
  float rr = .035f; float wx = d2 + rr, wy = dy + rr;
  float isl = fminf(fmaxf(wx, wy), 0) + sqrtf(fmaxf(wx, 0) * fmaxf(wx, 0) + fmaxf(wy, 0) * fmaxf(wy, 0)) - rr;
  isl *= .8f;
  OBJ(isl, (p.y > top - .012f && d2 < -.01f) ? M_TOP : M_SIDE);
  if (wr < .03f) { // superfície da água
    float ws = fmaxf(fmaxf(wr, d2 + .02f), fabsf(p.y - (h - .02f)) - .002f);
    OBJ(ws, M_WATER);
  }
  // bounding para objetos
  if (p.y > .9f || d2 > .1f) { if (matOut) *matOut = mat; return d; }
  int m = 0; float o;
  if (SCENE == 0 || SCENE == 3) { // montanhas
    struct { float x, z, hgt, r; } mt[3] = {{-.4f, -.3f, .44f, .3f}, {.02f, -.4f, .6f, .36f}, {.42f, -.28f, .4f, .28f}};
    for (int i = 0; i < 3; i++) {
      v3 q = sub(p, V(mt[i].x, 0, mt[i].z));
      if (len(V(q.x, 0, q.z)) > mt[i].r + .12f) { OBJ(len(V(q.x, 0, q.z)) - mt[i].r - .08f, M_ROCK); continue; }
      float c = sdRoundConeY(add(q, V(0, mt[i].r * .35f, 0)), mt[i].r * .9f, .03f, mt[i].hgt + mt[i].r * .25f);
      float c2 = sdRoundConeY(add(sub(q, V(mt[i].r * .45f, 0, .05f)), V(0, mt[i].r * .3f, 0)), mt[i].r * .55f, .03f, mt[i].hgt * .55f + mt[i].r * .2f);
      c = smin(c, c2, .06f);
      c += .018f * (fbm(mul(p, 6)) - .5f) + .006f * (noise3(mul(p, 24)) - .5f);
      float sl = mt[i].hgt * (SCENE == 3 ? .22f : .62f) + .05f * (noise3(mul(p, 8)) - .5f);
      OBJ(c, q.y > sl ? M_SNOW : M_ROCK);
    }
  }
  switch (SCENE) {
  case 0: {
    float tp[][3] = {{-.62f, .18f, 1}, {-.5f, .3f, .85f}, {-.72f, .02f, .8f}, {-.36f, .1f, .7f}, {.72f, -.05f, 1.05f}, {.78f, .14f, .8f}, {.6f, -.18f, .9f}, {-.18f, .2f, .6f}, {.08f, -.12f, .75f}, {-.8f, .3f, .7f}};
    for (int i = 0; i < 10; i++) { o = pine(sub(p, V(tp[i][0], topH(tp[i][0], tp[i][1]), tp[i][1])), tp[i][2] * 1.35f, 0, &m); OBJ(o, m); }
    o = car(sub(p, V(-.12f, topH(-.12f, .45f), .45f)), .25f, &m); OBJ(o, m);
    float rocks[][4] = {{.05f, .32f, .04f}, {.6f, .38f, .03f}, {-.25f, .42f, .025f}};
    for (int i = 0; i < 3; i++) { o = sdEll(sub(p, V(rocks[i][0], 0, rocks[i][1])), V(rocks[i][2] * 1.3f, rocks[i][2], rocks[i][2])) + .004f * noise3(mul(p, 80)); OBJ(o, M_STONE); }
  } break;
  case 1: {
    o = palm(sub(p, V(-.55f, topH(-.55f, .05f), .05f)), 1.5f, 1.2f, &m); OBJ(o, m);
    o = palm(sub(p, V(-.32f, topH(-.32f, -.3f), -.3f)), 1.3f, -1.f, &m); OBJ(o, m);
    o = palm(sub(p, V(-.72f, topH(-.72f, -.18f), -.18f)), 1.15f, .6f, &m); OBJ(o, m);
    { v3 q = sub(p, V(-.2f, 0, .3f)); float pole = sdCapsule(q, V(0, 0, 0), V(0, .13f, 0), .005f); OBJ(pole, M_WHITE);
      float cn = sdCCone(sub(q, V(0, .11f, 0)), .04f, .09f, .004f) * .8f; float ang = atan2f(q.z, q.x); OBJ(cn, (sinf(ang * 4) > 0) ? M_RED : M_WHITE); }
    o = sdRBox(sub(p, V(-.36f, .006f, .32f)), V(.06f, .003f, .03f), .002f); OBJ(o, M_CAR);
    { v3 q = rotY(sub(p, V(.45f, -.02f, .2f)), .4f); float hull = sdRBox(sub(q, V(0, .015f, 0)), V(.09f, .016f, .03f), .014f); hull = fmaxf(hull, -(q.y - .035f) * 0 - 1); OBJ(hull, M_BOAT);
      float sail = fmaxf(sdPrismZ(rotY(sub(q, V(.0f, .03f, 0)), 1.5708f), .002f, .0f, .0f), -1e9f); (void)sail;
      float mast = sdCapsule(q, V(0, .03f, 0), V(0, .17f, 0), .004f); OBJ(mast, M_WHITE);
      v3 s = sub(q, V(.005f, .04f, 0)); float tri = fmaxf(fmaxf(-s.x, s.x * 1.1f + s.y * .55f - .065f), fmaxf(-s.y, fabsf(s.z) - .002f)); OBJ(tri - .002f, M_CAR); }
    o = sdEll(sub(p, V(-.05f, .0f, -.45f)), V(.05f, .03f, .04f)); OBJ(o, M_STONE);
  } break;
  case 2: {
    struct { float x, z, w, hgt, dpt; int mat; } b[] = {{-.3f, -.28f, .1f, .24f, .09f, M_WALL1}, {-.05f, -.32f, .09f, .4f, .09f, M_WALL2}, {.18f, -.26f, .085f, .2f, .085f, M_WALL3}, {.42f, -.28f, .1f, .32f, .09f, M_WALL4}, {.16f, .04f, .08f, .14f, .075f, M_WALL1}, {-.48f, .0f, .09f, .16f, .08f, M_WALL3}, {.58f, .02f, .075f, .22f, .075f, M_WALL2}};
    for (int i = 0; i < 7; i++) { v3 q = sub(p, V(b[i].x, 0, b[i].z)); if (fabsf(q.x) > b[i].w + .05f || fabsf(q.z) > b[i].dpt + .05f) { float bb = fmaxf(fabsf(q.x) - b[i].w, fabsf(q.z) - b[i].dpt); OBJ(bb, M_WALL1); continue; } o = building(q, V(b[i].w, b[i].hgt * .5f, b[i].dpt), b[i].mat, &m); OBJ(o, m); }
    float tp[][3] = {{-.68f, .3f, 1.1f}, {-.25f, .2f, .9f}, {.72f, .32f, 1}, {.42f, .3f, .85f}, {-.05f, .12f, .8f}, {.78f, -.22f, .8f}};
    for (int i = 0; i < 6; i++) { o = roundTree(sub(p, V(tp[i][0], 0, tp[i][1])), tp[i][2] * 1.45f, &m); OBJ(o, m); }
    o = car(sub(p, V(.12f, 0, .45f)), -.1f, &m); OBJ(o, m);
  } break;
  case 3: {
    float tp[][3] = {{-.62f, .18f, 1}, {-.48f, .32f, .85f}, {-.74f, .0f, .8f}, {.72f, .0f, 1.05f}, {.62f, .25f, .8f}, {.55f, -.15f, .9f}, {.1f, .35f, .7f}, {-.2f, .1f, .65f}};
    for (int i = 0; i < 8; i++) { o = pine(sub(p, V(tp[i][0], topH(tp[i][0], tp[i][1]), tp[i][1])), tp[i][2] * 1.35f, 1, &m); OBJ(o, m); }
    { v3 q = rotY(sub(p, V(.22f, 0, .15f)), -.3f); o = house(q, V(.12f, .06f, .095f), M_WOOD, M_SNOW, &m); OBJ(o, m);
      float win = sdRBox(sub(q, V(.04f, .065f, .095f)), V(.024f, .02f, .004f), .002f); OBJ(win, M_GLASS);
      float ch = sdRBox(sub(q, V(-.05f, .19f, 0)), V(.016f, .04f, .016f), .002f); OBJ(ch, M_STONE); }
    { v3 q = sub(p, V(-.25f, topH(-.25f, .4f), .4f)); float b1 = sdSphere(sub(q, V(0, .03f, 0)), .032f), b2 = sdSphere(sub(q, V(0, .075f, 0)), .022f); OBJ(smin(b1, b2, .01f), M_SNOW);
      float nose = sdCapsule(q, V(0, .075f, .02f), V(0, .075f, .04f), .004f); OBJ(nose, M_RED); }
  } break;
  case 4: {
    o = palm(sub(p, V(.42f, topH(.42f, -.08f), -.08f)), 1.15f, .8f, &m); OBJ(o, m);
    o = palm(sub(p, V(.62f, topH(.62f, -.02f), -.02f)), .95f, -.7f, &m); OBJ(o, m);
    float cs[][3] = {{-.45f, .05f, 1.2f}, {-.15f, -.25f, .9f}, {.15f, .35f, .8f}};
    for (int i = 0; i < 3; i++) { v3 q = sub(p, V(cs[i][0], topH(cs[i][0], cs[i][1]), cs[i][1])); float s = cs[i][2];
      float c = sdCapsule(q, V(0, 0, 0), V(0, .17f * s, 0), .022f * s);
      c = smin(c, sdCapsule(q, V(0, .07f * s, 0), V(.05f * s, .07f * s, 0), .014f * s), .008f);
      c = smin(c, sdCapsule(q, V(.05f * s, .07f * s, 0), V(.05f * s, .12f * s, 0), .014f * s), .008f);
      c = smin(c, sdCapsule(q, V(0, .1f * s, 0), V(-.045f * s, .1f * s, 0), .012f * s), .008f);
      c = smin(c, sdCapsule(q, V(-.045f * s, .1f * s, 0), V(-.045f * s, .14f * s, 0), .012f * s), .008f);
      OBJ(c, M_CACTUS); }
    float rk[][4] = {{-.62f, -.3f, .07f}, {-.5f, -.36f, .05f}, {.0f, -.45f, .09f}, {.65f, .38f, .04f}};
    for (int i = 0; i < 4; i++) { o = sdEll(sub(p, V(rk[i][0], .0f, rk[i][1])), V(rk[i][2] * 1.2f, rk[i][2] * 1.1f, rk[i][2])) + .012f * (fbm(mul(p, 25)) - .5f); OBJ(o, M_RED); }
    o = car(sub(p, V(-.2f, topH(-.2f, .42f), .42f)), .4f, &m); OBJ(o, m);
  } break;
  case 5: {
    for (int r = 0; r < 6; r++) for (int c = 0; c < 7; c++) { float x = .1f + c * .085f, z = -.05f + r * .075f + .01f * c; if (islandShape2D(x, z) > -.06f) continue; v3 q = sub(p, V(x, topH(x, z), z)); if (fabsf(q.x) > .06f || fabsf(q.z) > .06f) continue; float v = sdEll(sub(q, V(0, .025f, 0)), V(.03f, .026f, .022f)) + .006f * (noise3(mul(p, 120)) - .5f); OBJ(v, M_VINE); }
    { v3 q = rotY(sub(p, V(-.45f, topH(-.45f, -.15f), -.15f)), .35f); o = house(q, V(.09f, .055f, .065f), M_RED, M_WOOD, &m); OBJ(o, m);
      float door = sdRBox(sub(q, V(0, .03f, .066f)), V(.025f, .03f, .004f), .002f); OBJ(door, M_WHITE); }
    float tp[][3] = {{-.72f, .15f, 1.2f}, {-.2f, -.4f, 1}, {.7f, -.32f, .9f}, {-.6f, .38f, .8f}};
    for (int i = 0; i < 4; i++) { o = roundTree(sub(p, V(tp[i][0], topH(tp[i][0], tp[i][1]), tp[i][1])), tp[i][2] * 1.3f, &m); OBJ(o, m); }
    o = car(sub(p, V(-.15f, topH(-.15f, .38f), .38f)), .2f, &m); OBJ(o, m);
  } break;
  }
  if (matOut) *matOut = mat;
  return d;
}

static float roadMask(float x, float z) { // estrada curva pintada no topo
  if (SCENE == 1 || SCENE == 4) return 0;
  float best = 1e9f, bt = 0; v3 pts[6] = {{-.9f, 0, .05f}, {-.55f, 0, .32f}, {-.2f, 0, .45f}, {.2f, 0, .48f}, {.55f, 0, .38f}, {.9f, 0, .18f}};
  if (SCENE == 3) return 0;
  for (int i = 0; i < 5; i++) { v3 a = pts[i], b = pts[i + 1]; v3 pa = V(x - a.x, 0, z - a.z), ba = sub(b, a); float h = clampf(dot(pa, ba) / dot(ba, ba), 0, 1); float dd = len(sub(pa, mul(ba, h))); if (dd < best) { best = dd; bt = i + h; } }
  if (best > .04f) return 0;
  if (best < .004f && fmodf(bt * 6, 1.f) < .5f) return 2; // faixa tracejada
  return 1;
}

static v3 calcNormal(v3 p) {
  const float e = .0008f; v3 k1 = V(1, -1, -1), k2 = V(-1, -1, 1), k3 = V(-1, 1, -1), k4 = V(1, 1, 1);
  v3 n = add(add(mul(k1, map(add(p, mul(k1, e)), 0)), mul(k2, map(add(p, mul(k2, e)), 0))), add(mul(k3, map(add(p, mul(k3, e)), 0)), mul(k4, map(add(p, mul(k4, e)), 0))));
  return norm(n);
}
static float softShadow(v3 ro, v3 rd, float k) {
  float res = 1, t = .006f;
  for (int i = 0; i < 64 && t < 3; i++) { float h = map(add(ro, mul(rd, t)), 0); if (h < .0004f) return 0; res = fminf(res, k * h / t); t += clampf(h, .004f, .12f); }
  return clampf(res, 0, 1);
}
static float calcAO(v3 p, v3 n) {
  float occ = 0, sca = 1;
  for (int i = 1; i <= 5; i++) { float hr = .012f + .05f * i; float d = map(add(p, mul(n, hr)), 0); occ += (hr - d) * sca; sca *= .7f; }
  return clampf(1 - 2.2f * occ, 0, 1);
}

static v3 LDIR; static v3 SUNC, SKYC, BOUNCE;

static v3 shade(v3 p, v3 rd, int mat) {
  v3 n = calcNormal(p);
  v3 base = COL[mat]; float spec = .04f, rough = .7f;
  if (mat == M_TOP) {
    float rm = roadMask(p.x, p.z);
    float nn = noise3(mul(p, 30)), nf = noise3(mul(p, 140));
    base = mul(base, .88f + .22f * nn + .1f * (nf - .5f));
    float wr = waterRegion(p.x, p.z);
    if (wr < .02f && wr > -.01f) base = mix3(base, COL[M_SAND], .8f); // margem de areia
    if (rm == 1) base = COL[M_SAND]; else if (rm == 2) base = COL[M_WHITE];
    if (SCENE == 0 || SCENE == 2 || SCENE == 5) { float g = noise3(mul(p, 55)); if (g > .72f && rm == 0) base = mul(base, .8f); }
  } else if (mat == M_SIDE) {
    float y = p.y; float band = sinf(y * 70 + 2 * noise3(mul(p, 12))) * .5f + .5f;
    v3 a = COL[M_SIDE], b = mul(COL[M_SIDE], .78f);
    base = mix3(a, b, band * .5f + clampf(-y * 1.6f, 0, .5f));
    base = mul(base, .9f + .2f * noise3(mul(p, 40)));
    if (y > -.03f) base = mix3(base, COL[M_TOP], sstep(-.03f, -.008f, y)); // borda de grama
  } else if (mat == M_ROCK) { base = mul(base, .82f + .35f * fbm(mul(p, 14))); float g = sstep(.1f, .0f, p.y + .03f * noise3(mul(p, 20))); base = mix3(base, mul(COL[M_TOP], .85f), g); }
  else if (mat == M_WATER) { spec = .35f; rough = .15f; }
  else if (mat == M_CAR || mat == M_BOAT) { spec = .25f; rough = .35f; }
  else if (mat == M_GLASS) { spec = .5f; rough = .1f; }
  else if (mat == M_SNOW) { base = mul(base, .95f + .05f * noise3(mul(p, 60))); }
  else if (mat == M_PINE || mat == M_LEAF || mat == M_PALM || mat == M_VINE || mat == M_CACTUS) { base = mul(base, .85f + .3f * noise3(mul(p, 70))); }

  float dif = clampf(dot(n, LDIR), 0, 1);
  float sh = dif > 0 ? softShadow(add(p, mul(n, .002f)), LDIR, 12) : 0;
  float ao = calcAO(p, n);
  float skyAmt = clampf(.5f + .5f * n.y, 0, 1);
  float bounce = clampf(.5f - .5f * n.y, 0, 1) * .6f;
  v3 h = norm(sub(LDIR, rd)); float sp = powf(clampf(dot(n, h), 0, 1), 2.f / (rough * rough * rough + .01f) + 4) * spec * sh * dif;
  float fres = powf(1 - clampf(dot(n, mul(rd, -1)), 0, 1), 4);
  v3 col = mulv(base, add(add(mul(SUNC, dif * sh), mul(SKYC, skyAmt * ao * .9f)), mul(BOUNCE, bounce * ao)));
  col = add(col, mul(SUNC, sp * 2.5f));
  if (mat == M_WATER) {
    float depth = clampf(-waterRegion(p.x, p.z) * 6, 0, 1);
    v3 deep = COL[M_WATER], shallow = mix3(COL[M_WATER], V(.75f, .95f, .9f), .55f);
    col = mulv(mix3(shallow, deep, depth), add(mul(SKYC, .95f), mul(SUNC, .45f * sh)));
    col = add(col, mul(V(.8f, .9f, 1.f), fres * .35f));
    col = add(col, mul(SUNC, sp * 3.f));
    float rip = noise3(V(p.x * 40, 0, p.z * 90)); if (rip > .78f) col = add(col, V(.06f, .07f, .07f));
  }
  col = add(col, mul(V(1, .95f, .85f), fres * .06f * ao));
  return col;
}

int main(int argc, char **argv) {
  SCENE = argc > 1 ? atoi(argv[1]) : 0; int W = argc > 2 ? atoi(argv[2]) : 360, H = argc > 3 ? atoi(argv[3]) : 250, SS = argc > 4 ? atoi(argv[4]) : 1;
  const char *out = argc > 5 ? argv[5] : "out.rgba";
  LDIR = norm(V(-.55f, .85f, .45f)); SUNC = mul(V(1.f, .9f, .76f), 2.6f); SKYC = V(.42f, .46f, .55f); BOUNCE = V(.32f, .25f, .17f);
  // paletas
  int pal[6][32] = {0};
  for (int s = 0; s < 6; s++) { int *c = pal[s];
    c[M_TOP] = 0x9DB56A; c[M_SIDE] = 0xB58556; c[M_ROCK] = 0x9A958F; c[M_SNOW] = 0xF4F4F2; c[M_PINE] = 0x3E6B45; c[M_LEAF] = 0x6E9A48; c[M_TRUNK] = 0x7A5236;
    c[M_WATER] = 0x2F8FB3; c[M_CAR] = 0x7C8A43; c[M_GLASS] = 0x2B3A44; c[M_TIRE] = 0x2A2A2C; c[M_SAND] = 0xE9D6AE; c[M_WALL1] = 0xD9875F; c[M_WALL2] = 0xEADFC8; c[M_WALL3] = 0xA9B48A; c[M_WALL4] = 0x8FA6B8;
    c[M_ROOF] = 0x9C4A33; c[M_WOOD] = 0x8A5A3C; c[M_RED] = 0xC0503A; c[M_WHITE] = 0xF5F1E8; c[M_CACTUS] = 0x5F8C46; c[M_VINE] = 0x4F7A33; c[M_PALM] = 0x4E8E3A; c[M_STONE] = 0xA39E96; c[M_BOAT] = 0xF5F1E8; }
  pal[1][M_TOP] = 0xEBD3A0; pal[1][M_SIDE] = 0xC9A26A; pal[1][M_WATER] = 0x1FA2C0; pal[1][M_CAR] = 0xE36D4F;
  pal[2][M_TOP] = 0xD9D3C3; pal[2][M_SIDE] = 0xA59A88; pal[2][M_CAR] = 0xC0503A;
  pal[3][M_TOP] = 0xF2F4F5; pal[3][M_SIDE] = 0x9AA9B6; pal[3][M_ROCK] = 0x8E97A3;
  pal[4][M_TOP] = 0xE2B470; pal[4][M_SIDE] = 0xC08A50; pal[4][M_SAND] = 0xEFD3A1; pal[4][M_RED] = 0xB9673F;
  pal[5][M_TOP] = 0x9FC06A; pal[5][M_SIDE] = 0x8E6A46; pal[5][M_CAR] = 0x3E5A8A; pal[5][M_WOOD] = 0x7E2E26;
  for (int i = 0; i < 32; i++) COL[i] = hexc(pal[SCENE][i]);
  // câmera
  v3 ro = V(0, 1.45f, 2.55f), ta = V(0, .0f, 0);
  v3 ww = norm(sub(ta, ro)), uu = norm(cross(ww, V(0, 1, 0))), vv = cross(uu, ww);
  float fov = 2.5f; // distância focal
  unsigned char *img = malloc((size_t)W * H * 4);
#pragma omp parallel for schedule(dynamic, 2)
  for (int y = 0; y < H; y++) {
    for (int x = 0; x < W; x++) {
      v3 acc = V(0, 0, 0); float aacc = 0;
      for (int sy = 0; sy < SS; sy++) for (int sx = 0; sx < SS; sx++) {
        float px = (x + (sx + .5f) / SS) / W * 2 - 1, py = 1 - (y + (sy + .5f) / SS) / H * 2;
        float aspect = (float)W / H; px *= aspect;
        v3 rd = norm(add(add(mul(uu, px * .5f), mul(vv, py * .5f)), mul(ww, fov * .5f)));
        float t = 1.5f; int mat = 0; int hit = 0;
        for (int i = 0; i < 300 && t < 5; i++) { v3 p = add(ro, mul(rd, t)); float d = map(p, 0); if (d < .0005f * t) { hit = 1; break; } t += d * .75f; }
        if (hit) { v3 p = add(ro, mul(rd, t)); map(p, &mat); v3 c = shade(p, rd, mat); acc = add(acc, c); aacc += 1; }
        else { // sombra projetada no "chão" invisível
          float tp = (BOTTOM - .1f - ro.y) / rd.y;
          if (tp > 0) { v3 p = add(ro, mul(rd, tp));
            float k = (BOTTOM - .1f - .2f) / LDIR.y; // desloca a pegada na direção oposta ao sol
            float ds = islandShape2D(p.x + LDIR.x * k * .5f, p.z + LDIR.z * k * .5f);
            float sh = 1 - sstep(-.05f, .22f, ds);
            float dIs = islandShape2D(p.x, p.z); float contact = expf(-fmaxf(dIs, 0) * 14) * .5f;
            float a = clampf(sh * .22f + contact * .4f, 0, .55f);
            acc = add(acc, mul(V(.2f, .15f, .09f), a)); aacc += a; }
        }
      }
      float n = SS * SS; v3 c = mul(acc, 1.f / n); float a = aacc / n;
      // c está pré-multiplicado por alpha; tonemap + gama
      v3 cu = a > 0 ? mul(c, 1.f / a) : V(0, 0, 0);
      cu = V(1 - expf(-cu.x * 1.15f), 1 - expf(-cu.y * 1.15f), 1 - expf(-cu.z * 1.15f));
      cu = V(powf(cu.x, 1 / 2.2f), powf(cu.y, 1 / 2.2f), powf(cu.z, 1 / 2.2f));
      unsigned char *o = img + ((size_t)y * W + x) * 4;
      o[0] = (unsigned char)(clampf(cu.x, 0, 1) * 255); o[1] = (unsigned char)(clampf(cu.y, 0, 1) * 255); o[2] = (unsigned char)(clampf(cu.z, 0, 1) * 255); o[3] = (unsigned char)(clampf(a, 0, 1) * 255);
    }
  }
  FILE *f = fopen(out, "wb"); fwrite(img, 1, (size_t)W * H * 4, f); fclose(f);
  return 0;
}
