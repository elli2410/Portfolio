/**
 * Legacy pieces copied verbatim from the approved building (buildingArt.ts, which stays untouched):
 * the rooftop planter and the bonsai are approved artwork and are reused pixel-for-pixel, and the terrace
 * canopy reuses the same foliage routines. Helper functions are copies so that nothing in the original changes.
 */
import { K, alphaRect, dot, frame, line, mulberry32, rect, shade, type Ctx } from "../px";
import { vnoise } from "../buildingFx";

const S = 3;
const OX = 30;
const OY = 40;
const fx = (v: number) => Math.round((v - OX) / S);
const fy = (v: number) => Math.round((v - OY) / S);
const fs = (v: number) => Math.max(1, Math.round(v / S));

function R(c: Ctx, x: number, y: number, w: number, h: number, col: string) {
  const x0 = fx(x);
  const y0 = fy(y);
  rect(c, x0, y0, Math.max(1, fx(x + w) - x0), Math.max(1, fy(y + h) - y0), col);
}

function A(c: Ctx, x: number, y: number, w: number, h: number, col: string, a: number) {
  const x0 = fx(x);
  const y0 = fy(y);
  alphaRect(c, x0, y0, Math.max(1, fx(x + w) - x0), Math.max(1, fy(y + h) - y0), col, a);
}

function L(c: Ctx, x0: number, y0: number, x1: number, y1: number, col: string) {
  line(c, fx(x0), fy(y0), fx(x1), fy(y1), col);
}

function brick(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  seed: number,
  mortar = shade(base, -0.55),
  warm?: string,
) {
  const r = mulberry32(seed);
  const x0 = fx(x);
  const y0 = fy(y);
  const w0 = fs(w);
  const h0 = fs(h);
  rect(c, x0, y0, w0, h0, mortar);
  for (let j = 0; j * 4 < h0; j++) {
    const off = j % 2 ? 4 : 0;
    for (let i = -1; i * 8 < w0; i++) {
      const bx = x0 + i * 8 + off;
      const xa = Math.max(bx, x0);
      const xb = Math.min(bx + 7, x0 + w0);
      if (xb <= xa) continue;
      const lit = warm && r() < 0.18;
      const col = lit ? warm! : shade(base, (r() - 0.5) * 0.22);
      const bh = Math.min(3, h0 - j * 4);
      rect(c, xa, y0 + j * 4, xb - xa, bh, col);
      rect(c, xa, y0 + j * 4, xb - xa, 1, shade(col, 0.22));
      if (bh > 2) rect(c, xa, y0 + j * 4 + 2, xb - xa, 1, shade(col, -0.25));
    }
  }
}

export type Leaf = { hi: string; lime: string; light: string; mid: string; deep: string };
export const LEAF: Leaf = { hi: "#d8c85a", lime: "#a8b84a", light: "#6f9a46", mid: "#3f6a3e", deep: "#1a3a2c" };
export const LEAF_DIM: Leaf = { hi: "#c8a840", lime: "#9aa040", light: "#5f8040", mid: "#34583a", deep: "#162e24" };
export const LEAF_DIMT: Leaf = { hi: "#b8b048", lime: "#808c44", light: "#4a6c3e", mid: "#2a4a36", deep: "#122822" };
export const LEAF_BACK: Leaf = { hi: "#7a9040", lime: "#58783c", light: "#3a5c36", mid: "#244632", deep: "#10281e" };
export const LEAF_TEAL: Leaf = { hi: "#c8c050", lime: "#94aa46", light: "#58864a", mid: "#33603e", deep: "#163628" };


export function bush(c: Ctx, cx0: number, cy0: number, rx0: number, ry0: number, seed: number, pal: Leaf = LEAF, ragged = 1) {
  const cx = fx(cx0);
  const cy = fy(cy0);
  const rx = fs(rx0);
  const ry = fs(ry0);
  const inside = (x: number, y: number) => {
    const dx = (x - cx) / rx;
    const dy = (y - cy) / ry;
    const wob = ((vnoise(x * 0.22, y * 0.3, seed) - 0.5) * 0.9 + (vnoise(x * 0.8, y * 0.8, seed + 7) - 0.5) * 0.4) * ragged;
    return dx * dx + dy * dy < 1 + wob;
  };
  for (let y = cy - ry - 3; y <= cy + ry + 3; y++) {
    for (let x = cx - rx - 3; x <= cx + rx + 3; x++) {
      if (!inside(x, y)) continue;
      let d = 0;
      while (d < 7 && inside(x, y - d - 1)) d++;
      const n = vnoise(x * 0.45, y * 0.55, seed + 3);
      let col: string;
      if (d === 0) col = n > 0.35 ? pal.hi : pal.lime;
      else if (d === 1) col = n > 0.5 ? pal.lime : pal.light;
      else if (d <= 3) col = n > 0.55 ? pal.light : pal.mid;
      else col = n > 0.66 ? pal.light : n < 0.32 ? pal.deep : pal.mid;
      if (!inside(x, y + 1)) col = pal.deep;
      else if (!inside(x, y + 2) && d > 1) col = pal.mid;
      dot(c, x, y, col);
    }
  }
}

function limb(c: Ctx, pts: Array<[number, number]>, w0: number, w1: number) {
  for (let sg = 0; sg < pts.length - 1; sg++) {
    const [x0, y0] = pts[sg];
    const [x1, y1] = pts[sg + 1];
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 3));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const T = (sg + t) / (pts.length - 1);
      const w = w0 + (w1 - w0) * T;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      R(c, x - w / 2, y, w, w * 0.9 + 3, "#6a2a2c");
      R(c, x - w / 2, y, Math.max(3, w * 0.32), w * 0.9 + 3, "#b04a3a");
      R(c, x + w / 2 - 3, y, 3, w * 0.9 + 3, "#34141e");
    }
  }
}

export function drawPlanter(c: Ctx) {
  // raised brick planter that carries the bonsai: it rests on the billboard column and the red unit,
  // and a steel pier carries its right end down onto the small grid unit
  R(c, 848, 328, 92, 18, "#1c1630");
  R(c, 848, 328, 92, 3, "#4a4a78");
  R(c, 852, 330, 4, 16, "#3a3a60");
  R(c, 932, 330, 4, 16, "#3a3a60");
  L(c, 856, 332, 930, 344, "#34345a");
  L(c, 930, 332, 858, 344, "#34345a");
  R(c, 728, 296, 214, 32, "#6a2a26");
  brick(c, 728, 298, 214, 30, "#8a3a2c", 77, "#2a1416");
  A(c, 728, 296, 214, 10, "#000000", 0.25);
  A(c, 900, 298, 42, 30, "#000000", 0.28);
  R(c, 722, 291, 226, 7, "#b8683a");
  R(c, 722, 291, 226, 2, "#f0a868");
  R(c, 722, 297, 226, 2, "#5a2418");
  A(c, 728, 328, 214, 8, "#000000", 0.45);
  // soil heaped inside the planter, with a few moss patches along the lip
  R(c, 730, 283, 208, 9, "#3a2418");
  R(c, 734, 281, 196, 4, "#4a3020");
  for (let x = 736; x < 936; x += 14) R(c, x, 283 + (x % 3) * 2, 6, 3, "#5a4030");
  for (let x = 726; x < 940; x += 11) R(c, x, 288 + ((x / 11) % 3) * 2, 6, 5, (x / 11) % 2 ? K.leafD : "#2a4a2c");
}

export function drawBonsai(c: Ctx) {
  // bonsai, rebuilt from the reference: a thick trunk planted in the soil, a bend to the right, thin limbs
  // into a wide canopy of flat horizontal plates (low and trailing on the left, heavier on the right)
  limb(c, [[888, 296], [886, 276], [888, 256], [894, 242]], 22, 12);
  // root flare spreading over the soil, with a root running into it each side
  R(c, 866, 286, 48, 8, "#6a2a2c");
  R(c, 866, 286, 14, 8, "#b04a3a");
  R(c, 856, 290, 16, 5, "#5a2224");
  R(c, 906, 290, 20, 5, "#5a2224");
  A(c, 862, 294, 70, 4, "#000000", 0.4);
  limb(c, [[894, 242], [914, 232], [936, 226]], 10, 6); // bend to the right, under the canopy
  limb(c, [[888, 252], [868, 238], [846, 228], [826, 222]], 9, 4); // left limb into the low plates
  limb(c, [[890, 240], [890, 214], [896, 190]], 8, 4); // limb rising through the canopy
  limb(c, [[882, 272], [848, 264], [818, 252], [806, 246]], 6, 3); // thin bare twig on the left
  // a shaded mass behind the plates gives the canopy depth
  const BACK: Leaf = { hi: "#4a7a38", lime: "#3a6a34", light: "#2c5230", mid: "#1e3e2a", deep: "#12281e" };
  bush(c, 905, 196, 62, 26, 2001, BACK, 1.2);
  bush(c, 835, 210, 36, 16, 2002, BACK, 1.2);
  const PLATE: Leaf = { hi: "#dccc52", lime: "#b2c444", light: "#7aa43a", mid: "#46703a", deep: "#1e3e2a" };
  const PLATE_D: Leaf = { hi: "#bcb64a", lime: "#8ea83e", light: "#5c8a38", mid: "#365e36", deep: "#1a3626" };
  // flat plates, top to bottom so each lower one shades the one above; positions follow the reference
  const plates: Array<[number, number, number, number]> = [
    [928, 151, 62, 13],
    [918, 161, 96, 13],
    [918, 169, 98, 12],
    [848, 177, 72, 14],
    [902, 176, 62, 10],
    [818, 191, 42, 11],
    [918, 191, 146, 13],
    [851, 200, 42, 11],
    [902, 200, 52, 10],
    [968, 200, 50, 11],
    [814, 204, 30, 9],
    [968, 214, 46, 9],
    [836, 218, 50, 12],
    [888, 225, 68, 13],
    [828, 228, 58, 11],
  ];
  plates.forEach(([px, py, pw, ph], i) => bush(c, px, py, pw / 2, ph / 2, 2100 + i * 17, i % 3 === 2 ? PLATE_D : PLATE, 0.75));

}

export { R as legacyR, A as legacyA, L as legacyL, brick as legacyBrick, fx as legacyFx, fy as legacyFy, fs as legacyFs };
void frame; void line; void alphaRect; void K; void shade; void mulberry32; void rect;
