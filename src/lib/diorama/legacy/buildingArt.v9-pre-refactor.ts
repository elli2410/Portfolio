/**
 * The main commercial building, redrawn in pixel code from the approved
 * reference (REFERENCES/MAIN BUILDING.jpg).
 *
 * Shapes are placed in REFERENCE pixels (the JPG is 1372x1328) and converted
 * with a single scale factor, so proportions stay locked to the artwork.
 * Components are drawn back to front; each one carries its own ledges,
 * frames and cast shadows so the facade reads as layered planes.
 */

import {
  K,
  alphaRect,
  disc,
  dot,
  ellipse,
  frame,
  glow,
  line,
  mix,
  mulberry32,
  rect,
  shade,
  type Ctx,
} from "../px";

/** reference px per art px (finer than the old grid: more detail per element) */
const S = 3;
const OX = 30;
const OY = 40;
export const MAIN_BUILDING = {
  w: Math.ceil((1290 - OX) / S),
  h: Math.ceil((1240 - OY) / S),
};

const fx = (v: number) => Math.round((v - OX) / S);
const fy = (v: number) => Math.round((v - OY) / S);
const fs = (v: number) => Math.max(1, Math.round(v / S));

/* ----------------------------------------------------------- primitives */

function R(c: Ctx, x: number, y: number, w: number, h: number, col: string) {
  const x0 = fx(x);
  const y0 = fy(y);
  rect(c, x0, y0, Math.max(1, fx(x + w) - x0), Math.max(1, fy(y + h) - y0), col);
}
function Fr(c: Ctx, x: number, y: number, w: number, h: number, col: string) {
  const x0 = fx(x);
  const y0 = fy(y);
  frame(c, x0, y0, Math.max(2, fx(x + w) - x0), Math.max(2, fy(y + h) - y0), col);
}
/** alpha rectangle in reference px (shadows, light spill) */
function A(c: Ctx, x: number, y: number, w: number, h: number, col: string, a: number) {
  const x0 = fx(x);
  const y0 = fy(y);
  alphaRect(c, x0, y0, Math.max(1, fx(x + w) - x0), Math.max(1, fy(y + h) - y0), col, a);
}
function L(c: Ctx, x0: number, y0: number, x1: number, y1: number, col: string) {
  line(c, fx(x0), fy(y0), fx(x1), fy(y1), col);
}
function G(c: Ctx, x: number, y: number, r: number, col: string, k = 1) {
  glow(c, fx(x), fy(y), fs(r * 0.5), col, k * 0.7);
}
function D(c: Ctx, x: number, y: number, col: string) {
  dot(c, fx(x), fy(y), col);
}

/** a slab with a lit top edge, shaded underside and a cast shadow below */
function slab(c: Ctx, x: number, y: number, w: number, h: number, base: string, top?: string, drop = 10) {
  R(c, x, y, w, h, base);
  R(c, x, y, w, Math.min(3, h), top ?? shade(base, 0.35));
  R(c, x, y + h - 2, w, 2, shade(base, -0.4));
  if (drop) A(c, x, y + h, w, drop, "#000000", 0.45);
}

/** horizontal clapboard siding */
function clap(c: Ctx, x: number, y: number, w: number, h: number, base: string, seed: number) {
  const r = mulberry32(seed);
  const x0 = fx(x);
  const y0 = fy(y);
  const w0 = fs(w);
  const h0 = fs(h);
  for (let j = 0; j < h0; j++) {
    const m = j % 3;
    const col = m === 0 ? shade(base, -0.45) : m === 1 ? shade(base, 0.1) : base;
    rect(c, x0, y0 + j, w0, 1, col);
  }
  // board length variation + vertical seams
  for (let j = 0; j < h0; j += 3) {
    let sx = x0 + Math.floor(r() * 14);
    while (sx < x0 + w0) {
      rect(c, sx, y0 + j, 1, 2, shade(base, -0.5));
      sx += 14 + Math.floor(r() * 24);
    }
  }
}

/** brick wall: each brick has a lit top row and a dark bottom row */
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

/** a window: frame, glass, optional mullions, sill with a shadow under it */
function win(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  frameCol: string,
  glass: string,
  cols = 1,
  rows = 1,
  sill = true,
) {
  R(c, x, y, w, h, frameCol);
  const gx = fx(x) + 1;
  const gy = fy(y) + 1;
  const gw = Math.max(1, fs(w) - 2);
  const gh = Math.max(1, fs(h) - 2);
  rect(c, gx, gy, gw, gh, glass);
  rect(c, gx, gy, gw, 1, shade(glass, -0.3));
  for (let i = 1; i < cols; i++) rect(c, gx + Math.round((gw * i) / cols), gy, 1, gh, frameCol);
  for (let j = 1; j < rows; j++) rect(c, gx, gy + Math.round((gh * j) / rows), gw, 1, frameCol);
  if (sill) {
    rect(c, gx - 1, gy + gh + 1, gw + 2, 1, shade(frameCol, 0.3));
    alphaRect(c, gx - 1, gy + gh + 2, gw + 2, 2, "#000000", 0.4);
  }
}

/** wall air-conditioner: body, rim, fan ring with blades, grille, bracket and drip */
function acUnit(c: Ctx, x: number, y: number, w: number, h: number, body: string, glowCol?: string) {
  const x0 = fx(x);
  const y0 = fy(y);
  const w0 = fs(w);
  const h0 = fs(h);
  if (glowCol) glow(c, x0 + (w0 >> 1), y0 + (h0 >> 1), Math.round(Math.max(w0, h0) * 0.7), glowCol, 0.4);
  rect(c, x0, y0, w0, h0, body);
  rect(c, x0, y0, w0, 1, shade(body, 0.4));
  rect(c, x0, y0, 1, h0, shade(body, 0.2));
  rect(c, x0 + w0 - 1, y0, 1, h0, shade(body, -0.35));
  rect(c, x0, y0 + h0 - 2, w0, 2, shade(body, -0.45));
  const fanR = Math.max(3, Math.floor(Math.min(w0, h0) / 2) - 2);
  const cx = x0 + Math.floor(fanR + 2);
  const cy = y0 + (h0 >> 1) - 1;
  disc(c, cx, cy, fanR, shade(body, -0.6));
  disc(c, cx, cy, Math.max(1, fanR - 2), "#0c0a18");
  line(c, cx - fanR + 2, cy, cx + fanR - 2, cy, shade(body, -0.5));
  line(c, cx, cy - fanR + 2, cx, cy + fanR - 2, shade(body, -0.5));
  dot(c, cx, cy, shade(body, -0.2));
  // grille on the right
  for (let j = 2; j < h0 - 3; j += 2) rect(c, cx + fanR + 2, y0 + j, w0 - (cx - x0) - fanR - 4, 1, shade(body, -0.5));
  // rust/grime drips under the unit
  for (let k = 0; k < 3; k++) {
    const dx = 2 + Math.floor(hash2(x0 + k, y0, 8) * (w0 - 4));
    alphaRect(c, x0 + dx, y0 + h0, 1, 4 + Math.floor(hash2(x0, y0 + k, 9) * 9), "#3a1a10", 0.55);
  }
  // bracket + shadow
  alphaRect(c, x0 + 1, y0 + h0, w0, 3, "#000000", 0.5);
  rect(c, x0 + 1, y0 + h0 + 1, 1, 3, shade(body, -0.5));
  rect(c, x0 + w0 - 2, y0 + h0 + 1, 1, 3, shade(body, -0.5));
}

/** railing: posts, top rail, low rail, shadow */
function rail(c: Ctx, x: number, y: number, w: number, h: number, col: string, gap = 4, backdrop?: string) {
  const x0 = fx(x);
  const y0 = fy(y);
  const w0 = fs(w);
  const h0 = fs(h);
  if (backdrop) rect(c, x0, y0, w0, h0, backdrop);
  for (let i = 0; i < w0; i += gap) {
    const hv = hash2(i, y0, 3);
    if (hv < 0.05) continue; // a missing baluster
    rect(c, x0 + i, y0 + 1, 1, h0 - 2 - (hv < 0.14 ? 1 + (Math.floor(hv * 100) % 3) : 0), col);
  }
  rect(c, x0, y0, w0, 1, shade(col, 0.35));
  rect(c, x0, y0 + h0 - 2, w0, 1, col);
  rect(c, x0, y0 + h0 - 1, w0, 1, shade(col, -0.4));
}

/** straight pipe with a highlight and brackets */
function pipe(c: Ctx, x0: number, y0: number, x1: number, y1: number, col: string, bracketEvery = 0) {
  const ax = fx(x0);
  const ay = fy(y0);
  const bx = fx(x1);
  const by = fy(y1);
  if (ax === bx) {
    rect(c, ax, ay, 2, by - ay, col);
    rect(c, ax, ay, 1, by - ay, shade(col, 0.4));
    if (bracketEvery) for (let y = ay + 3; y < by; y += bracketEvery) rect(c, ax - 1, y, 4, 1, shade(col, -0.4));
  } else {
    rect(c, ax, ay, bx - ax, 2, col);
    rect(c, ax, ay, bx - ax, 1, shade(col, 0.4));
    if (bracketEvery) for (let x = ax + 3; x < bx; x += bracketEvery) rect(c, x, ay - 1, 1, 4, shade(col, -0.4));
  }
}

/** a sagging cable */
function cable(c: Ctx, x0: number, y0: number, x1: number, y1: number, sagPx: number, col: string) {
  const ax = fx(x0);
  const ay = fy(y0);
  const bx = fx(x1);
  const by = fy(y1);
  const n = Math.max(2, Math.abs(bx - ax));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = ax + (bx - ax) * t;
    const y = ay + (by - ay) * t + Math.sin(t * Math.PI) * fs(sagPx);
    dot(c, x, y, col);
  }
}

/** neon tube outline around a lit panel, with bloom */
function neonPanel(c: Ctx, x: number, y: number, w: number, h: number, tube: string, fill: string, bloom = 0.9) {
  G(c, x + w / 2, y + h / 2, Math.max(w, h) * 0.7, tube, bloom * 0.6);
  R(c, x - 3, y - 3, w + 6, h + 6, shade(fill, -0.6));
  R(c, x, y, w, h, fill);
  Fr(c, x, y, w, h, tube);
  Fr(c, x + 3, y + 3, w - 6, h - 6, shade(tube, -0.35));
}

/** pseudo-kanji at a given scale (sign lettering) */
function bigGlyphs(c: Ctx, x: number, y: number, rows: readonly (readonly string[])[], col: string, sc: number, gap = 2) {
  let px = fx(x);
  const py = fy(y);
  for (const g of rows) {
    for (let j = 0; j < g.length; j++)
      for (let i = 0; i < g[j].length; i++)
        if (g[j][i] === "#") {
          rect(c, px + i * sc, py + j * sc, sc, sc, col);
          if (j === 0) rect(c, px + i * sc, py + j * sc, sc, 1, shade(col, 0.45));
        }
    px += g[0].length * sc + gap;
  }
}
const GL: Record<string, readonly string[]> = {
  a: ["..##..", "######", "#..#..", "######", "..#...", "..###.", ".#.#.#"],
  b: ["######", "#....#", "######", "#.##.#", "######", ".#..#.", "#....#"],
  c: ["#.#.#.", "######", "..#...", "######", ".#.#..", "#...##", "......"],
  d: ["######", "#....#", "######", "..##..", ".####.", "..##..", ".#..#."],
  e: [".####.", "#.##.#", "######", "#....#", "######", "..##..", ".#..#."],
  f: ["#.##.#", "######", "#.##.#", "######", "..##..", ".#..#.", "#....#"],
  g: ["#####.", "#...#.", "#####.", "..#...", "######", "..#...", ".##..."],
};


/* ------------------------------------------- noise, foliage, light, haze */

function hash2(ix: number, iy: number, seed: number) {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(seed, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x: number, y: number, seed: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const tx = x - ix;
  const ty = y - iy;
  const u = tx * tx * (3 - 2 * tx);
  const v = ty * ty * (3 - 2 * ty);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c0 = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * u + (c0 - a) * v + (a - b - c0 + d) * u * v;
}

type Leaf = { hi: string; lime: string; light: string; mid: string; deep: string };
const LEAF: Leaf = { hi: "#d8c85a", lime: "#a8b84a", light: "#6f9a46", mid: "#3f6a3e", deep: "#1a3a2c" };
const LEAF_DIM: Leaf = { hi: "#c8a840", lime: "#9aa040", light: "#5f8040", mid: "#34583a", deep: "#162e24" };
const LEAF_DIMT: Leaf = { hi: "#b8b048", lime: "#808c44", light: "#4a6c3e", mid: "#2a4a36", deep: "#122822" };
const LEAF_BACK: Leaf = { hi: "#7a9040", lime: "#58783c", light: "#3a5c36", mid: "#244632", deep: "#10281e" };
const LEAF_TEAL: Leaf = { hi: "#c8c050", lime: "#94aa46", light: "#58864a", mid: "#33603e", deep: "#163628" };

/**
 * One lumpy clump of foliage. The silhouette is an ellipse bent by two octaves
 * of noise; light comes from above, so every pixel is coloured by how far it
 * sits below the clump's own upper edge (gold rim, lime, green, deep shadow).
 * Overlapping clumps drawn back to front give a layered, organic canopy.
 */
function bush(c: Ctx, cx0: number, cy0: number, rx0: number, ry0: number, seed: number, pal: Leaf = LEAF, ragged = 1) {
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

/** atmospheric haze over what is already painted: denser toward the bottom */
function haze(c: Ctx, x: number, y: number, w: number, h: number, col: string, top: number, bottom: number) {
  c.save();
  c.globalCompositeOperation = "source-atop";
  const bands = Math.max(4, Math.round(fs(h) / 4));
  for (let i = 0; i < bands; i++) {
    const t = i / (bands - 1);
    c.globalAlpha = top + (bottom - top) * t;
    const y0 = fy(y) + Math.round((fs(h) * i) / bands);
    const y1 = fy(y) + Math.round((fs(h) * (i + 1)) / bands);
    rect(c, fx(x), y0, fs(w), Math.max(1, y1 - y0), col);
  }
  c.restore();
}

/** a vertical cylinder: bright band left of centre, dark limb, faint cool rim on the right */
function cylinder(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  dark: string,
  light: string,
  rim?: string,
  seamEvery = 0,
) {
  const x0 = fx(x);
  const y0 = fy(y);
  const w0 = fs(w);
  const h0 = fs(h);
  for (let i = 0; i < w0; i++) {
    const t = ((i + 0.5) / w0) * 2 - 1;
    const k = Math.max(0, 1 - Math.pow((t + 0.42) / 1.05, 2));
    let col = mix(dark, light, k);
    if (rim && i >= w0 - 2) col = mix(col, rim, i === w0 - 1 ? 0.55 : 0.25);
    rect(c, x0 + i, y0, 1, h0, col);
  }
  if (seamEvery) {
    for (let j = seamEvery; j < h0; j += seamEvery) {
      for (let i = 0; i < w0; i++) {
        const t = ((i + 0.5) / w0) * 2 - 1;
        const k = Math.max(0, 1 - Math.pow((t + 0.42) / 1.05, 2));
        dot(c, x0 + i, y0 + j, mix(dark, "#000000", 0.45));
        dot(c, x0 + i, y0 + j + 1, mix(mix(dark, light, k), "#ffffff", 0.18));
      }
    }
  }
}


/** a tapered, shaded limb through a polyline (bark with a lit left edge and dark right edge) */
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

type Light = {
  /** centre and radii in reference px */
  x: number;
  y: number;
  rx: number;
  ry: number;
  col: [number, number, number];
  /** 0..1.2 */
  i: number;
  /** >0 pushes the light downward (awnings, signs), <0 upward (lamps) */
  bias?: number;
};

/**
 * Per-pixel lighting, run once after the facade is painted. Each light brightens
 * and tints the pixels it reaches, in proportion to how dark and how un-emissive
 * they are: dark brick and siding pick up warm light (keeping their texture),
 * while windows, signs and other emitters are left alone. Intensity is banded
 * into a few steps so the light stays pixel-art, and a slow noise term breaks
 * up the falloff so surfaces do not light evenly.
 */
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function lightPass(c: Ctx, lights: Light[]) {
  const W = MAIN_BUILDING.w;
  const H = MAIN_BUILDING.h;
  const img = c.getImageData(0, 0, W, H);
  const d = img.data;
  const GAIN = 2.5;
  const ADD = 30;
  const ls = lights.map((l) => ({
    cx: (l.x - OX) / S,
    cy: (l.y - OY) / S,
    rx: (l.rx * 1.3) / S,
    ry: (l.ry * 1.3) / S,
    col: l.col,
    i: l.i * 0.9,
    bias: l.bias ?? 0,
  }));
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const k = (y * W + x) * 4;
      if (d[k + 3] < 8) continue;
      const r0 = d[k];
      const g0 = d[k + 1];
      const b0 = d[k + 2];
      const luma = 0.3 * r0 + 0.59 * g0 + 0.11 * b0;
      const em = Math.min(1, Math.max(0, (luma - 80) / 100));
      if (em >= 1) continue;
      const m = 1 - em;
      const r = r0 * (1 - 0.14 * m);
      const g = g0 * (1 - 0.1 * m);
      const b = b0 * (1 - 0.05 * m);
      const large = 0.7 + 0.6 * vnoise(x * 0.035, y * 0.035, 5);
      const fine = 0.55 + 0.9 * vnoise(x * 0.13, y * 0.13, 99);
      const bay = BAYER4[(y & 3) * 4 + (x & 3)] / 16 - 0.5;
      let gr = 0;
      let gg = 0;
      let gb = 0;
      for (const l of ls) {
        const dx = (x - l.cx) / l.rx;
        const dy = (y - l.cy) / l.ry;
        const q = dx * dx + dy * dy;
        if (q >= 1) continue;
        // long soft falloff, quantised with an ordered dither so bands melt into each other
        const f = Math.max(0, Math.round(Math.pow(1 - q, 1.8) * 12 + bay) / 12);
        const vert = Math.max(0, 1 + l.bias * Math.max(-1, Math.min(1, dy)));
        const I = l.i * f * vert * large * fine;
        gr += (I * l.col[0]) / 255;
        gg += (I * l.col[1]) / 255;
        gb += (I * l.col[2]) / 255;
      }
      d[k] = Math.min(255, r + m * (r * gr * GAIN + gr * ADD));
      d[k + 1] = Math.min(255, g + m * (g * gg * GAIN + gg * ADD));
      d[k + 2] = Math.min(255, b + m * (b * gb * GAIN + gb * ADD));
    }
  }
  c.putImageData(img, 0, 0);
}

/** separable box blur of one float channel */
function boxBlur(src: Float32Array, W: number, H: number, rad: number) {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const n = rad * 2 + 1;
  const cl = (v: number, hi: number) => Math.min(hi - 1, Math.max(0, v));
  for (let y = 0; y < H; y++) {
    let acc = 0;
    for (let x = -rad; x <= rad; x++) acc += src[y * W + cl(x, W)];
    for (let x = 0; x < W; x++) {
      tmp[y * W + x] = acc / n;
      acc += src[y * W + cl(x + rad + 1, W)] - src[y * W + cl(x - rad, W)];
    }
  }
  for (let x = 0; x < W; x++) {
    let acc = 0;
    for (let y = -rad; y <= rad; y++) acc += tmp[cl(y, H) * W + x];
    for (let y = 0; y < H; y++) {
      out[y * W + x] = acc / n;
      acc += tmp[cl(y + rad + 1, H) * W + x] - tmp[cl(y - rad, H) * W + x];
    }
  }
  return out;
}

/**
 * Atmospheric bloom and grit, run last.
 * Bloom: saturated, bright pixels (windows, signs, lamps) are blurred at two radii and
 * added back onto the darker surfaces and the air around them, so light melts into the
 * walls instead of stopping at hard edges.
 * Grit: slow and fine noise plus faint vertical grime streaks modulate every non-emissive
 * pixel, so flat walls stop looking mechanically uniform.
 */
function atmospherePass(c: Ctx) {
  const W = MAIN_BUILDING.w;
  const H = MAIN_BUILDING.h;
  const img = c.getImageData(0, 0, W, H);
  const d = img.data;
  const N = W * H;
  const er = new Float32Array(N);
  const eg = new Float32Array(N);
  const eb = new Float32Array(N);
  const emv = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const k = i * 4;
    if (d[k + 3] < 128) continue;
    const r = d[k];
    const g = d[k + 1];
    const b = d[k + 2];
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    const luma = 0.3 * r + 0.59 * g + 0.11 * b;
    const sat = mx ? (mx - mn) / mx : 0;
    const em = Math.min(1, Math.max(0, (luma - 110) / 90)) * Math.min(1, Math.max(0, (sat - 0.22) / 0.3));
    emv[i] = em;
    er[i] = (r / 255) * em;
    eg[i] = (g / 255) * em;
    eb[i] = (b / 255) * em;
  }
  const chans = [er, eg, eb].map((ch) => {
    const a = boxBlur(ch, W, H, 3);
    const b = boxBlur(ch, W, H, 7);
    const o = new Float32Array(N);
    for (let i = 0; i < N; i++) o[i] = a[i] * 0.26 + b[i] * 0.36;
    return o;
  });
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const k = i * 4;
      const rawL = chans[0][i] * 0.3 + chans[1][i] * 0.59 + chans[2][i] * 0.11;
      const bl0 = chans[0][i] * 0.78 + rawL * 0.22;
      const bl1 = chans[1][i] * 0.78 + rawL * 0.22;
      const bl2 = chans[2][i] * 0.78 + rawL * 0.22;
      if (d[k + 3] < 8) {
        // air around a light: a faint halo
        const lum = bl0 * 0.3 + bl1 * 0.59 + bl2 * 0.11;
        if (lum > 0.03) {
          d[k] = Math.min(255, (bl0 / lum) * 255 * 0.8);
          d[k + 1] = Math.min(255, (bl1 / lum) * 255 * 0.8);
          d[k + 2] = Math.min(255, (bl2 / lum) * 255 * 0.8);
          d[k + 3] = Math.min(255, Math.round(lum * 190));
        }
        continue;
      }
      const m = 1 - emv[i];
      const n1 = vnoise(x * 0.06, y * 0.06, 11);
      const n2 = vnoise(x * 0.3, y * 0.5, 12);
      const gn = hash2(x, y, 13);
      const streak = vnoise(x * 0.9, y * 0.035, 14);
      let f = 0.9 + 0.2 * n1 + 0.09 * (n2 - 0.5) + 0.07 * (gn - 0.5);
      if (streak > 0.62) f -= (streak - 0.62) * 0.55;
      const gk = 1 + (f - 1) * m;
      d[k] = Math.max(0, Math.min(255, d[k] * gk + bl0 * 95 * m));
      d[k + 1] = Math.max(0, Math.min(255, d[k + 1] * gk + bl1 * 95 * m));
      d[k + 2] = Math.max(0, Math.min(255, d[k + 2] * gk + bl2 * 95 * m));
    }
  }
  c.putImageData(img, 0, 0);
}

/** the two big skyscrapers that frame the cluster (drawn first, then hazed back) */
function skyscrapers(c: Ctx, r: () => number) {
  // small dim tower tucked behind the dark tower
  R(c, 222, 312, 48, 270, "#1c2646");
  R(c, 222, 312, 6, 270, "#34406a");
  for (let y = 326; y < 570; y += 24) for (const x of [232, 250]) R(c, x, y, 10, 12, r() < 0.45 ? "#e8b84a" : "#141c38");

  // ---- left: cyan glass tower with a spire, rounded cap and a pill-shaped lower section
  const bx = 42;
  const bw = 126;
  R(c, 70, 175, 5, 120, "#8a9ac0");
  R(c, 80, 205, 3, 90, "#5a6a90");
  R(c, 66, 168, 13, 8, "#c0c8e8");
  R(c, bx + 18, 282, bw - 36, 16, "#173246");
  R(c, bx + 8, 292, bw - 16, 14, "#173246");
  R(c, bx, 300, bw, 480, "#163044");
  R(c, bx, 300, 14, 480, "#22a8c4");
  R(c, bx, 300, 5, 480, "#7ae8f8");
  R(c, bx + 18, 282, bw - 36, 3, "#5ad0e8");
  for (let y = 318; y < 640; y += 15) {
    for (let x = 62; x < 152; x += 16) {
      if (r() < 0.04) continue;
      const lit = r() < 0.86;
      const jx = Math.round((r() - 0.5) * 3);
      const jy = Math.round((r() - 0.5) * 3);
      R(c, x + jx, y + jy, 11, 10, lit ? (r() < 0.2 ? "#2ab0c8" : "#3ad8ec") : "#1a5870");
      if (lit) R(c, x + jx, y + jy, 11, 3, "#9af4ff");
    }
  }
  // pill-shaped lower section with a rounded bottom
  R(c, bx + 12, 640, bw - 24, 112, "#2a3c58");
  ellipse(c, fx(bx + bw / 2), fy(752), fs((bw - 24) / 2), fs(34), "#2a3c58");
  R(c, bx + 12, 640, 6, 112, "#5a7a9a");
  R(c, bx + 24, 650, bw - 48, 100, "#16243a");
  ellipse(c, fx(bx + bw / 2), fy(750), fs((bw - 48) / 2), fs(30), "#16243a");
  R(c, bx + 28, 650, 3, 96, "#3a5a7a");
  R(c, bx + bw - 14, 300, 14, 450, "#0a1a28");
  // base strip of blue windows under the pill
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) R(c, 62 + i * 15, 800 + j * 18, 9, 11, r() < 0.7 ? "#4a6aff" : "#1c2a60");

  // ---- right: blue-grey slab with a dense grid of lit windows, cap and chimney
  const rx0 = 1105;
  const rw = 150;
  R(c, 1140, 146, 3, 46, "#8a90b8");
  R(c, 1150, 156, 3, 36, "#6a70a0");
  R(c, 1165, 128, 70, 62, "#2a2c52");
  R(c, 1165, 128, 70, 4, "#5a5a90");
  cylinder(c, 1180, 130, 36, 40, "#5a5a80", "#d0d0e8", "#8ac8e0", 0);
  R(c, 1176, 168, 44, 8, "#3a3a62");
  R(c, rx0, 190, rw, 700, "#222850");
  R(c, rx0, 190, 12, 700, "#4a4a90");
  R(c, rx0, 190, 4, 700, "#7a78c0");
  R(c, rx0 + rw - 14, 190, 14, 700, "#141a3a");
  R(c, rx0, 255, rw, 20, "#181e42");
  for (let y = 290; y < 880; y += 23) {
    for (let x = 1122; x < 1244; x += 21) {
      const v = r();
      const lit = v < 0.5;
      const col = v < 0.2 ? "#ffd05a" : v < 0.36 ? "#ff9a3a" : "#ffe8a0";
      if (r() < 0.04) continue;
      const jx = Math.round((r() - 0.5) * 3);
      const jy = Math.round((r() - 0.5) * 3);
      R(c, x + jx, y + jy, 13, 12, lit ? col : "#161c3e");
      if (lit) R(c, x + jx, y + jy, 13, 3, "#fff4c0");
    }
  }
  haze(c, 36, 160, 240, 760, "#223a6a", 0.34, 0.56);
  haze(c, 1100, 120, 160, 780, "#2a3470", 0.28, 0.5);
}

/* ---------------------------------------------------------- the building */

const WALL = "#1c1630";
const WALL_B = "#17132a";
const NAVY = "#141d36";
const EDGE = "#3b2f66";

export function drawMainBuilding(c: Ctx) {
  const r = mulberry32(2410);
  skyscrapers(c, mulberry32(77));

  /* =============== REAR: tall tower on the left (cylindrical rim) ======== */
  R(c, 330, 40, 4, 70, "#9aa0c8"); // antenna mast
  R(c, 326, 100, 12, 6, "#3a3f6a");
  // cap frame + cyan-lit windows
  R(c, 302, 105, 134, 66, "#1a1838");
  R(c, 302, 105, 134, 4, "#3b3a6e");
  for (let i = 0; i < 5; i++) {
    win(c, 311 + i * 25, 124, 20, 34, "#2a4a70", i % 2 ? "#6fc9e0" : "#8fe3f0", 2, 3, false);
  }
  R(c, 302, 166, 134, 6, "#2a2858");
  // shaft
  R(c, 300, 170, 140, 400, "#18142d");
  // the lavender cylinder on the left: shaded round, with ring seams
  cylinder(c, 265, 175, 40, 395, "#1e1838", "#8a76c8", "#4ff3ff", 30);
  // the dark shaft is a second, flatter curve with a cool rim light on its right limb
  cylinder(c, 302, 170, 138, 400, "#100c24", "#2a2456", "#5ac8e0", 0);
  R(c, 332, 170, 3, 400, "#0c0a1c");
  // red cells column
  for (let y = 185; y < 560; y += 30) {
    for (const x of [305, 322]) {
      if (r() < 0.05) continue;
      const lit = r() < 0.7;
      R(c, x, y, 14, 20, lit ? "#2a1230" : "#140e24");
      if (lit) {
        R(c, x + 2, y + 3, 10, 5, r() < 0.5 ? "#c8402a" : "#e8683a");
        R(c, x + 2, y + 11, 10, 4, "#7a2a30");
      }
    }
  }
  // yellow cells column
  for (let y = 185; y < 560; y += 50) {
    R(c, 382 + Math.round((r() - 0.5) * 3), y, 38, 34, "#201a40");
    const lit = r() < 0.85;
    R(c, 386, y + 6, 30, 14, lit ? "#f0d040" : "#3a3a60");
    R(c, 386, y + 6, 30, 3, lit ? "#fff0a0" : "#4a4a70");
  }
  pipe(c, 355, 175, 355, 560, "#4a4a80", 14);
  haze(c, 262, 100, 180, 470, "#2a3a74", 0.3, 0.5);

  /* =============== REAR: mid tower (grey-blue box) ======================= */
  R(c, 450, 330, 162, 380, "#1a1d36");
  R(c, 450, 330, 162, 5, "#4d5585");
  R(c, 450, 335, 6, 375, "#2c3258");
  // two tall recessed panels at the top
  for (const px of [462, 522]) {
    R(c, px, 345, 52, 78, "#0f1124");
    Fr(c, px, 345, 52, 78, "#3a4170");
    for (let y = 358; y < 420; y += 12) R(c, px + 4, y, 44, 2, "#232850");
    R(c, px + 24, 345, 3, 78, "#232850");
  }
  // window grid lower down
  for (let y = 440; y < 690; y += 26) {
    for (let x = 462; x < 600; x += 30) {
      if (r() < 0.05) continue;
      const lit = r() < 0.14;
      win(c, x + Math.round((r() - 0.5) * 5), y + Math.round((r() - 0.5) * 5), 24 + Math.round((r() - 0.5) * 4), 18 + Math.round((r() - 0.5) * 4), "#2c3258", lit ? "#7a8ab8" : "#0e1022", 2, 1, false);
    }
  }
  // diagonal orange pipe across the mid tower
  for (let i = 0; i < 30; i++) {
    R(c, 518 + i * 3, 380 + i * 4, 4, 5, i % 2 ? "#ff6a3a" : "#ff8a4a");
  }
  // small lit windows on the thin columns by the billboard base
  for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) win(c, 579 + i * 11, 216 + j * 12, 8, 8, "#202040", j % 2 ? "#d8c04a" : "#9ad8a0", 1, 1, false);

  haze(c, 450, 330, 162, 380, "#26346e", 0.24, 0.44);

  /* =============== ROOF-TOP: billboard tower + boxes ===================== */
  // supports under the billboard
  R(c, 572, 165, 36, 110, "#1b1a38");
  R(c, 572, 165, 4, 110, "#34326a");
  R(c, 672, 165, 66, 160, "#17162e");
  R(c, 672, 165, 4, 160, "#2c2b58");
  for (let y = 190; y < 310; y += 14) for (let x = 690; x < 730; x += 14) win(c, x, y, 8, 8, "#25244a", r() < 0.2 ? "#d8b04a" : "#0c0b1e", 1, 1, false);
  R(c, 550, 150, 3, 100, "#8a90b8");
  R(c, 748, 150, 3, 110, "#8a90b8");
  // boxy rooftop units around it
  R(c, 457, 277, 46, 40, "#1c1f3a");
  Fr(c, 457, 277, 46, 40, "#4a5388");
  for (let y = 285; y < 312; y += 7) R(c, 461, y, 38, 2, "#2c3258");
  R(c, 510, 260, 68, 54, "#26274a");
  Fr(c, 510, 260, 68, 54, "#6a74a8");
  for (let y = 268; y < 308; y += 9) for (let x = 516; x < 574; x += 14) R(c, x, y, 11, 6, "#33385e");
  R(c, 510, 260, 68, 3, "#c8802a");
  R(c, 580, 277, 26, 36, "#202446");
  Fr(c, 580, 277, 26, 36, "#5a6498");
  R(c, 627, 207, 55, 48, "#1a1d3a");
  Fr(c, 627, 207, 55, 48, "#5ab0c8");
  for (let y = 214; y < 250; y += 7) R(c, 632, y, 45, 2, "#2c3a60");
  R(c, 635, 260, 72, 57, "#20203c");
  Fr(c, 635, 260, 72, 57, "#7a78a8");
  for (let y = 268; y < 312; y += 8) R(c, 640, y, 62, 2, "#33335a");
  R(c, 635, 260, 72, 3, "#c8802a");

  // the orange billboard (dark frame, bright tube border, lettering, brackets)
  G(c, 652, 105, 200, "#ff8a2a", 1.1);
  R(c, 510, 40, 284, 126, "#241632");
  R(c, 510, 40, 284, 4, "#3e2a52");
  R(c, 510, 40, 5, 126, "#3e2a52");
  R(c, 520, 62, 254, 96, "#4a2230");
  Fr(c, 520, 62, 254, 96, "#ffc060");
  Fr(c, 524, 66, 246, 88, "#c86a2a");
  R(c, 528, 70, 238, 80, "#5c2a22");
  A(c, 528, 70, 238, 24, "#ff8a2a", 0.18);
  bigGlyphs(c, 540, 84, [GL.a, GL.b, GL.c, GL.d, GL.e, GL.f], "#f0902a", 2, 3);
  bigGlyphs(c, 541, 85, [GL.a, GL.b, GL.c, GL.d, GL.e, GL.f], "#ffd9a0", 2, 3);
  R(c, 524, 150, 246, 3, "#ffc060");
  // brackets under the billboard
  for (const bx of [545, 640, 740]) R(c, bx, 160, 4, 12, "#3a3a60");

  // roof deck: ledge, units, garden
  R(c, 607, 328, 493, 70, WALL_B);
  // orange-framed unit with small round vent
  R(c, 640, 332, 58, 60, "#140f22");
  Fr(c, 640, 332, 58, 60, "#e85a2a");
  Fr(c, 644, 336, 50, 52, "#7a2a22");
  disc(c, fx(669), fy(364), 5, "#2a1410");
  disc(c, fx(669), fy(364), 3, "#f0a02a");
  dot(c, fx(669), fy(364), "#fff0a0");
  // red-orange unit with big fan and a control panel
  R(c, 750, 326, 100, 66, "#2a1018");
  Fr(c, 750, 326, 100, 66, "#ff5a3a");
  Fr(c, 754, 330, 92, 58, "#8a2a2a");
  disc(c, fx(783), fy(359), 9, "#0a0610");
  disc(c, fx(783), fy(359), 7, "#3a1a20");
  L(c, 770, 359, 796, 359, "#c8c8e8");
  R(c, 820, 340, 22, 8, "#c8a0a0");
  R(c, 820, 354, 22, 4, "#ff8a6a");
  R(c, 820, 366, 22, 6, "#401a20");
  // small grid unit
  R(c, 870, 345, 50, 48, "#201a34");
  Fr(c, 870, 345, 50, 48, "#5a4a8a");
  for (let y = 352; y < 390; y += 6) R(c, 874, y, 42, 2, "#33284e");
  // --- rooftop unit detail: seams, rivets, LEDs, stubs, ducting, tank ---
  for (const [ux, uy, uw, uh] of [[640, 332, 58, 60], [750, 326, 100, 66], [870, 345, 50, 48]] as const) {
    R(c, ux + Math.round(uw / 2), uy + 2, 2, uh - 4, "#0a0814");
    for (const [rx_, ry_] of [[3, 3], [uw - 7, 3], [3, uh - 7], [uw - 7, uh - 7]] as const) D(c, ux + rx_, uy + ry_, "#8a8ab8");
    D(c, ux + uw - 8, uy + uh - 10, "#ff3a3a");
    D(c, ux + uw - 14, uy + uh - 10, "#3aff8a");
  }
  // fan guard spokes on the red-orange unit
  for (let a = 0; a < 8; a++) {
    const ang = (a * Math.PI) / 4;
    L(c, 783, 359, 783 + Math.cos(ang) * 28, 359 + Math.sin(ang) * 28, "#6a2a30");
  }
  // hazard stripe along the base of the orange unit
  for (let i = 0; i < 10; i++) R(c, 640 + i * 6, 386, 3, 6, i % 2 ? "#e8c030" : "#1a1020");
  // ducting between the units, with an elbow
  R(c, 698, 372, 52, 8, "#3a3a60");
  R(c, 698, 372, 52, 2, "#6a6aa0");
  R(c, 696, 366, 8, 20, "#4a4a78");
  for (let x = 706; x < 748; x += 10) R(c, x, 372, 1 * 3, 8, "#25254a");
  R(c, 850, 372, 24, 8, "#3a3a60");
  R(c, 850, 372, 24, 2, "#6a6aa0");
  // vent stacks with caps on the mid-tower boxes
  for (const [vx, vy] of [[470, 252], [534, 238], [592, 262]] as const) {
    R(c, vx, vy, 9, 24, "#2c2f54");
    R(c, vx, vy, 3, 24, "#5a5e92");
    R(c, vx - 3, vy - 4, 15, 5, "#3a3e6e");
    R(c, vx - 3, vy - 4, 15, 2, "#7a7ec0");
  }
  // hatch handles + louvre slots on the grid boxes
  R(c, 540, 262, 20, 4, "#c8802a");
  R(c, 650, 262, 22, 4, "#c8802a");
  for (let i = 0; i < 4; i++) R(c, 462, 292 + i * 6, 34, 2, "#10122a");
  // water tank on the deck (cylindrical, rust streaks, ladder)
  cylinder(c, 925, 340, 44, 56, "#1c1624", "#7a4a40", "#4ff3ff", 0);
  R(c, 921, 336, 52, 6, "#3a2c3a");
  R(c, 921, 336, 52, 2, "#8a6a60");
  for (let i = 0; i < 4; i++) R(c, 930 + i * 9, 352, 2, 26 + (i % 2) * 8, "#5a2a22");
  R(c, 976, 340, 3, 56, "#4a4a70");
  for (let y = 346; y < 392; y += 8) R(c, 972, y, 8, 2, "#4a4a70");
  // cable bundle looping along the roof ledge
  cable(c, 700, 396, 870, 398, 14, "#6a5ab0");
  cable(c, 700, 392, 870, 394, 20, "#3a2a68");

  // bolder, normal-scale detail: lit vent, bright indicator LEDs, conduit, beacons
  disc(c, fx(669), fy(364), 8, "#2a1410");
  disc(c, fx(669), fy(364), 6, "#e8702a");
  disc(c, fx(669), fy(364), 4, "#ffc060");
  disc(c, fx(669), fy(364), 2, "#fff4c0");
  for (let k = 0; k < 3; k++) R(c, 646, 340 + k * 6, 14, 3, "#ff9a4a");
  R(c, 820, 372, 7, 7, "#3aff8a");
  R(c, 832, 372, 7, 7, "#ffc03a");
  R(c, 844, 372, 7, 7, "#ff4040");
  R(c, 756, 332, 88, 3, "#ff8a6a");
  R(c, 700, 338, 6, 44, "#c8602a");
  R(c, 700, 338, 2, 44, "#ffa060");
  R(c, 694, 334, 18, 5, "#8a3a22");
  R(c, 872, 349, 46, 4, "#8a6ad0");
  R(c, 878, 372, 8, 8, "#3aff8a");
  R(c, 1002, 182, 9, 9, "#ff3030");
  R(c, 1048, 169, 9, 9, "#ff3030");
  R(c, 548, 147, 9, 7, "#ff3030");
  R(c, 746, 147, 9, 7, "#ff3030");
  for (const ux of [457, 510, 580, 635]) R(c, ux, 258, 40, 3, "#c8802a");
  R(c, 520, 266, 50, 3, "#8ab0e0");
  R(c, 520, 274, 50, 3, "#8ab0e0");

  for (const [sx, sw] of [[640, 58], [750, 100], [870, 50]] as const) A(c, sx, 392, sw, 10, "#000000", 0.5);
  A(c, 455, 316, 150, 8, "#000000", 0.45);
  A(c, 630, 317, 80, 8, "#000000", 0.45);
  // wear: rust patches and a dented panel on the rooftop equipment
  for (const [wx, wy, ww, wh] of [[646, 372, 14, 8], [758, 376, 20, 6], [880, 380, 14, 6], [520, 300, 12, 7], [468, 304, 10, 6]] as const) A(c, wx, wy, ww, wh, "#8a3a1a", 0.6);
  A(c, 806, 336, 10, 24, "#000000", 0.3);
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
  // cyan roof billboard on posts
  G(c, 1012, 330, 120, "#4ff3ff", 0.8);
  R(c, 940, 372, 6, 28, "#3a3a60");
  R(c, 1080, 372, 6, 28, "#3a3a60");
  R(c, 935, 284, 155, 92, "#1a3a4a");
  Fr(c, 935, 284, 155, 92, "#b8f0ff");
  R(c, 941, 290, 143, 80, "#3a7a94");
  A(c, 941, 290, 143, 30, "#b8fbff", 0.14);
  bigGlyphs(c, 956, 312, [GL.g, GL.b, GL.f], "#e8fcff", 2, 4);
  R(c, 1045, 316, 30, 4, "#e8fcff");
  R(c, 1045, 330, 24, 4, "#e8fcff");
  R(c, 960, 352, 110, 4, "#b8f8ff");
  for (const ax of [940, 975, 1015, 1060]) R(c, ax, 276, 4, 8, "#6a9ab0"); // sign-top clips
  // antennas
  L(c, 1010, 285, 1005, 186, "#9aa0c8");
  L(c, 1053, 282, 1056, 172, "#9aa0c8");
  R(c, 1004, 185, 9, 3, "#6a70a0");
  R(c, 1049, 172, 9, 3, "#6a70a0");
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

  /* =============== MAIN RIGHT BLOCK ====================================== */
  // base wall with panel structure
  R(c, 607, 395, 493, 620, WALL);
  // the roof ledge (lit top edge, shaded underside, cast shadow, cable)
  R(c, 604, 392, 500, 5, "#c0a050");
  R(c, 604, 395, 500, 3, "#4aa8b0");
  R(c, 604, 398, 500, 10, "#100c20");
  A(c, 607, 408, 493, 16, "#000000", 0.5);
  cable(c, 612, 405, 1096, 408, 10, "#5a4a98");

  /* ---- floor 1 ---- */
  clap(c, 612, 424, 70, 190, WALL, 11);
  // louvre vent block at left
  R(c, 618, 440, 62, 80, "#161228");
  for (let y = 446; y < 516; y += 7) {
    R(c, 622, y, 54, 3, "#2a2548");
    R(c, 622, y + 3, 54, 1, "#0c0a18");
  }
  clap(c, 690, 424, 120, 190, WALL, 12);
  // white AC with red base and bracket
  acUnit(c, 690, 482, 76, 78, "#c8c0d8");
  R(c, 690, 560, 76, 10, "#d8402a");
  R(c, 690, 560, 76, 3, "#ff7a4a");
  A(c, 690, 570, 76, 10, "#000000", 0.5);
  pipe(c, 726, 440, 726, 482, "#c8402a", 10);
  // red conduit looping from AC to the sign
  L(c, 726, 440, 810, 440, "#7a2a3a");
  L(c, 640, 600, 690, 600, "#7a2a3a");
  // pink segmented sign with red tube border
  G(c, 968, 455, 120, "#ff6a8a", 0.9);
  R(c, 866, 436, 202, 36, "#3a1228");
  Fr(c, 866, 436, 202, 36, "#ff4a6a");
  R(c, 872, 442, 190, 24, "#c8607a");
  for (let i = 0; i < 9; i++) {
    R(c, 876 + i * 21, 446, 15, 16, i % 3 === 1 ? "#a02a4a" : "#f0a0b0");
    R(c, 876 + i * 21, 446, 15, 2, "#ffd8e0");
  }
  // wall between sign and window
  clap(c, 812, 474, 210, 14, WALL, 13);
  // big lit shop window: frame, two panes, shelves, ceiling lamps
  G(c, 925, 550, 150, "#ff8a3a", 1.0);
  R(c, 814, 484, 216, 132, "#7a2a22");
  R(c, 814, 484, 216, 3, "#ff5a3a");
  R(c, 820, 492, 140, 118, "#e07a38");
  R(c, 964, 492, 60, 118, "#e8903a");
  R(c, 960, 492, 5, 118, "#7a2a22");
  A(c, 820, 492, 204, 40, "#ffd060", 0.28);
  // shelf units inside
  for (const [sx, sw] of [[832, 120], [970, 48]] as const) {
    R(c, sx, 540, sw, 4, "#f0b050");
    R(c, sx, 566, sw, 4, "#c86a30");
    R(c, sx, 592, sw, 4, "#a8482a");
    for (let i = 0; i < sw; i += 10) {
      R(c, sx + i, 528, 7, 12, i % 20 ? "#d86a38" : "#a8482a");
      R(c, sx + i, 554, 7, 12, "#b8582a");
    }
  }
  R(c, 860, 520, 30, 20, "#c88a40");
  for (const lx of [850, 912, 996]) {
    G(c, lx, 508, 34, "#ffe090", 0.9);
    R(c, lx - 14, 498, 28, 12, "#ffe8a0");
    R(c, lx - 14, 498, 28, 3, "#fff8d0");
  }
  R(c, 820, 604, 204, 6, "#8a3a2a");
  // dark column right of the window + vertical pipe with brackets and a lamp
  clap(c, 1034, 424, 36, 190, WALL, 14);
  pipe(c, 1078, 410, 1078, 1010, "#43358c", 16);
  R(c, 1070, 466, 14, 8, "#5a4aa8");
  D(c, 1076, 468, "#ffe090");

  /* ---- first balcony ---- */
  slab(c, 607, 615, 493, 12, "#2a1a30", "#e8683a", 14);
  R(c, 607, 627, 493, 3, "#7a2a22");
  rail(c, 614, 632, 482, 50, "#3b2f70", 4, "#120e22");
  // warm spill onto the balcony from the window above
  A(c, 820, 632, 210, 40, "#ff8a3a", 0.1);
  // balcony clutter: red box (breaker), planter, small lit items
  R(c, 715, 596, 52, 40, "#7a1a2a");
  Fr(c, 715, 596, 52, 40, "#ff4a4a");
  R(c, 722, 606, 38, 6, "#c82a3a");
  R(c, 722, 618, 20, 4, "#e85a4a");
  R(c, 835, 660, 70, 16, "#1c3a2a");
  for (let i = 0; i < 9; i++) R(c, 838 + i * 7, 652 + (i % 3) * 3, 6, 10, i % 2 ? K.leaf : K.leafD);
  R(c, 925, 664, 26, 12, "#2a3a60");
  R(c, 925, 664, 26, 3, "#4a6aa0");
  slab(c, 607, 680, 493, 8, "#241628", "#7a3a3a", 10);

  /* ---- floor 2 ---- */
  clap(c, 612, 700, 90, 180, WALL, 21);
  clap(c, 700, 700, 150, 190, WALL, 22);
  // dark stair void behind the stairs
  R(c, 700, 720, 150, 190, "#0e0b1c");
  for (let y = 730; y < 900; y += 14) R(c, 704, y, 142, 2, "#171230");
  // small window top-left of the stair
  win(c, 640, 826, 44, 44, "#7a7ab0", "#d8d8f0", 2, 2, true);
  A(c, 640, 826, 44, 44, "#2a2a60", 0.35);
  // wooden panelled wall around the interior
  clap(c, 990, 700, 36, 180, "#2a1a28", 23);
  // interior: window frame, warm red room, pendant lamp, counter, tiny glowing figure
  G(c, 890, 830, 140, "#ff8a3a", 0.8);
  R(c, 786, 772, 206, 122, "#c8802a");
  R(c, 790, 776, 198, 114, "#8a2a2a");
  R(c, 790, 776, 198, 114, "#a02a2a");
  A(c, 790, 776, 198, 30, "#ffd060", 0.18);
  R(c, 790, 776, 198, 5, "#e8b050");
  R(c, 798, 776, 4, 114, "#c88a3a");
  R(c, 920, 776, 4, 114, "#c88a3a");
  R(c, 928, 750, 4, 80, "#e8c060");
  R(c, 900, 750, 56, 14, "#ffe8a0");
  R(c, 900, 750, 56, 4, "#fff8d8");
  G(c, 930, 800, 50, "#ffd060", 0.9);
  R(c, 856, 830, 24, 26, "#4a3aa0"); // glowing monitor/figure
  R(c, 860, 834, 16, 12, "#b8a8ff");
  R(c, 860, 834, 16, 3, "#e8e0ff");
  R(c, 910, 840, 24, 14, "#e0a050");
  R(c, 788, 856, 202, 6, "#e8c060"); // counter top
  R(c, 788, 862, 202, 28, "#4a1a20");
  for (let x = 796; x < 984; x += 16) R(c, x, 866, 2, 20, "#2a0e14");
  // door at right, with warm frame
  R(c, 1022, 764, 70, 130, "#f0c060");
  R(c, 1028, 770, 58, 124, "#2a1a3a");
  R(c, 1028, 770, 58, 4, "#d8a040");
  A(c, 1028, 770, 58, 124, "#2a2a6a", 0.25);
  R(c, 1034, 800, 20, 40, "#3a2a50");
  R(c, 1074, 830, 4, 8, "#e8c060");
  // yellow brick side panel
  G(c, 1112, 850, 90, "#ffc060", 0.7);
  R(c, 1090, 770, 44, 170, "#c8903a");
  for (let j = 0; j < 17; j++) {
    R(c, 1092 + (j % 2) * 6, 772 + j * 10, 36, 8, j % 3 ? "#e8b450" : "#f0c868");
    R(c, 1092, 779 + j * 10, 40, 2, "#8a5a2a");
  }
  // the scalloped striped awning, with a deep shadow under it
  A(c, 790, 748, 240, 30, "#000000", 0.55);
  for (let i = 0; i < 12; i++) {
    const ax = 860 + i * 20;
    R(c, ax, 690, 20, 52, i % 2 ? "#f0be58" : "#f0963e");
    R(c, ax, 690, 20, 8, i % 2 ? "#f4da88" : "#f2b862"); // lit top
    R(c, ax, 730, 20, 12, i % 2 ? "#f0903a" : "#e0602a"); // shaded lower
    R(c, ax + 3, 742, 14, 6, i % 2 ? "#e07a2a" : "#c0481a"); // scallop
    R(c, ax + 6, 748, 8, 3, "#8a3014");
  }
  R(c, 860, 688, 244, 5, "#ffd070");
  G(c, 980, 720, 130, "#ffb040", 0.7);

  /* ---- second balcony + dark roof bands ---- */
  slab(c, 607, 890, 493, 8, "#3a1824", "#e8483a", 8);
  rail(c, 614, 900, 482, 38, "#4a2a34", 4, "#1a0e1e");
  A(c, 700, 900, 400, 38, "#ff5a3a", 0.12);
  R(c, 607, 944, 493, 5, "#d8402a");
  R(c, 607, 949, 493, 22, "#2a0e22");
  R(c, 607, 955, 493, 3, "#5a1a34");
  R(c, 607, 962, 493, 3, "#4a1428");

  // the red roof edge that runs off to the right (annex eave)
  for (let i = 0; i < 150; i++) {
    R(c, 1125 + i, 935 + Math.floor(i * 0.43), 2, 5, i % 7 ? "#ff3b4f" : "#ff8a8a");
    R(c, 1125 + i, 940 + Math.floor(i * 0.43), 2, 4, "#7a1a34");
  }

  // staircase climbing up to the awning: stringer, steps, handrail
  for (let i = 0; i < 18; i++) {
    const sx = 690 + i * 9.5;
    const sy = 958 - i * 14;
    R(c, sx, sy, 40, 5, i % 2 ? "#5a4a98" : "#6a58a8");
    R(c, sx, sy, 40, 2, "#8a78d0");
    R(c, sx, sy + 5, 40, 7, "#1a1430");
    R(c, sx + 38, sy + 5, 3, 9, "#2a2050");
  }
  for (let i = 0; i < 200; i++) {
    const t = i / 200;
    R(c, 700 + t * 160, 930 - t * 240, 4, 4, "#e8603a");
    R(c, 700 + t * 160, 934 - t * 240, 4, 3, "#7a2a2a");
  }
  for (let i = 0; i < 6; i++) R(c, 716 + i * 26, 918 - i * 40 - 4, 3, 22, "#c8402a");

  /* ---- floor 3 / ground level ---- */
  // dark panelled wall with brick at the left end
  R(c, 604, 1020, 496, 210, "#2c1d30");
  brick(c, 604, 1030, 96, 190, "#3a2638", 31, "#140c1c");
  clap(c, 700, 1030, 400, 190, "#241830", 32);
  // long red neon sign: housing, tube, segmented panels, side panels
  G(c, 888, 1000, 240, "#ff4a5a", 1.0);
  R(c, 690, 968, 404, 62, "#3a0f24");
  R(c, 690, 968, 404, 3, "#a82a3a");
  Fr(c, 700, 978, 330, 44, "#ff5a6a");
  R(c, 704, 982, 322, 36, "#e8c8c8");
  for (let i = 0; i < 18; i++) {
    R(c, 708 + i * 17.6, 986, 11, 28, i % 3 === 1 ? "#d84a5a" : "#f8e4e4");
    R(c, 708 + i * 17.6, 986, 11, 3, "#ffffff");
  }
  R(c, 690, 982, 12, 36, "#ffc0c8");
  for (let j = 0; j < 3; j++) R(c, 1048, 980 + j * 14, 44, 10, j % 2 ? "#ff8a9a" : "#ff5a6a");
  R(c, 690, 1030, 404, 4, "#e8803a"); // lintel highlight
  R(c, 700, 1038, 330, 3, "#a8602a");
  A(c, 690, 1034, 404, 16, "#000000", 0.45);
  // little AC above the window at left
  acUnit(c, 625, 975, 52, 52, "#5a5a86");
  // orange wall sign
  R(c, 610, 1070, 56, 40, "#d85a2a");
  Fr(c, 610, 1070, 56, 40, "#ff9a4a");
  R(c, 618, 1080, 8, 20, "#3a1410");
  R(c, 632, 1078, 26, 4, "#ffc080");
  R(c, 632, 1090, 20, 4, "#ffc080");
  // shop window: frame, night-blue interior with lit shelves, two pendant lamps
  G(c, 800, 1100, 120, "#4a8ae0", 0.35);
  R(c, 806 - 110, 1040, 4, 4, "#000000");
  R(c, 694, 1036, 220, 124, "#e8b868");
  R(c, 700, 1042, 208, 112, "#1c2a50");
  R(c, 700, 1042, 208, 30, "#2a3a68");
  R(c, 760, 1060, 70, 60, "#3a5a98");
  R(c, 770, 1070, 50, 30, "#5a8ad0");
  win(c, 770, 1078, 36, 30, "#7ab8e8", "#c0e0f8", 2, 2, false);
  R(c, 700, 1090, 62, 50, "#8a3a28");
  win(c, 706, 1052, 50, 34, "#e8803a", "#f0c070", 1, 1, false);
  win(c, 706, 1098, 50, 34, "#e8803a", "#f0d070", 1, 1, false);
  for (let i = 0; i < 6; i++) R(c, 840 + i * 10, 1120, 6, 14, i % 2 ? "#e8a050" : "#c86a40");
  for (const lx of [790, 862]) {
    G(c, lx, 1056, 36, "#ffe8a0", 0.8);
    R(c, lx - 18, 1044, 34, 14, "#fff0b8");
    R(c, lx - 18, 1044, 34, 4, "#ffffff");
  }
  R(c, 696, 1148, 218, 12, "#e8b058"); // sill, lit
  R(c, 696, 1158, 218, 4, "#5a3a20");
  // lower panelled apron + mail slot + conduit
  R(c, 694, 1162, 220, 60, "#2a2848");
  for (let x = 700; x < 910; x += 58) {
    Fr(c, x, 1168, 52, 44, "#3a3868");
    R(c, x + 4, 1172, 44, 3, "#4a4880");
  }
  R(c, 790, 1176, 46, 22, "#6a3a6a");
  R(c, 790, 1176, 46, 4, "#ff6aa0");
  R(c, 850, 1150, 32, 16, "#2a2230");
  Fr(c, 850, 1150, 32, 16, "#ffd060");
  R(c, 880, 1170, 3, 50, "#8a8ab0");
  // the red door
  G(c, 960, 1130, 100, "#ff4a3a", 0.5);
  R(c, 908, 1040, 96, 188, "#3a0a1c");
  R(c, 912, 1046, 88, 176, "#e8302a");
  R(c, 912, 1046, 88, 8, "#ff6a4a");
  R(c, 912, 1046, 5, 176, "#ff6a4a");
  R(c, 995, 1046, 5, 176, "#a8142a");
  R(c, 926, 1066, 62, 74, "#f0a060");
  for (let y = 1072; y < 1136; y += 8) R(c, 930, y, 54, 2, "#d87a40");
  Fr(c, 926, 1066, 62, 74, "#7a1a1a");
  R(c, 922, 1150, 76, 4, "#c8201a");
  R(c, 984, 1148, 5, 12, "#ffd060");
  R(c, 912, 1210, 88, 12, "#8a1020");
  // door light spill onto the pavement
  A(c, 908, 1222, 96, 8, "#ff4a3a", 0.35);
  // pink side panel with two lit windows
  G(c, 1034, 1100, 70, "#ffa0c0", 0.7);
  R(c, 1008, 1036, 62, 122, "#c84a7a");
  R(c, 1014, 1042, 50, 110, "#ffd8c0");
  R(c, 1014, 1042, 50, 6, "#fff0e0");
  win(c, 1030, 1056, 22, 26, "#c8607a", "#fff0e8", 1, 2, false);
  win(c, 1030, 1100, 22, 26, "#c8607a", "#fff0e8", 1, 2, false);
  R(c, 1070, 1040, 12, 180, "#3a2a40");
  R(c, 1014, 1160, 50, 60, "#3a2c4a");
  // dark brick/wall extension at the right with railing on top and neon-lit bricks
  R(c, 1090, 1030, 190, 200, "#1a1228");
  R(c, 1090, 1032, 190, 90, "#241530");
  for (let j = 0; j < 7; j++) {
    for (let i = 0; i < 12; i++) {
      const lit = r() < 0.5;
      R(c, 1094 + i * 16 + (j % 2) * 7, 1038 + j * 12, 14, 9, lit ? (j % 2 ? "#c8402a" : "#e8683a") : "#4a1c30");
      R(c, 1094 + i * 16 + (j % 2) * 7, 1038 + j * 12, 14, 2, "#ff9a6a");
    }
  }
  rail(c, 1090, 1010, 190, 30, "#5a2a3a", 5);
  R(c, 1090, 1120, 190, 8, "#2a2238");
  R(c, 1090, 1120, 190, 2, "#5a5a88");
  A(c, 1090, 1128, 190, 12, "#000000", 0.5);
  // teal vent box (louvres, cyan top edge, shadow) and the stacked red unit
  R(c, 1095, 1138, 108, 88, "#1c2c44");
  R(c, 1095, 1130, 108, 8, "#2a9aa8");
  R(c, 1095, 1130, 108, 2, "#8af0ff");
  for (let x = 1103; x < 1196; x += 8) R(c, x, 1142, 5, 80, "#2a4a62");
  R(c, 1095, 1138, 4, 88, "#4ff3ff");
  R(c, 1148, 1138, 3, 88, "#0e1a2a");
  A(c, 1095, 1226, 108, 6, "#000000", 0.5);
  G(c, 1240, 1190, 70, "#ff4a3a", 0.7);
  R(c, 1208, 1148, 76, 80, "#3a0e1e");
  for (let j = 0; j < 5; j++) {
    R(c, 1212, 1152 + j * 15, 68, 11, j % 2 ? "#ff8a4a" : "#e8302a");
    R(c, 1212, 1152 + j * 15, 68, 3, "#ffc080");
  }
  R(c, 1284, 1150, 4, 70, "#ff4a3a");

  /* =============== LOWER-LEFT ANNEX ====================================== */
  // stacked terrace foliage: gold-lit bands over green, with warm lights between
  // stepped rooftop garden: planter steps descend to the left, each with its own irregular planting
  bush(c, 300, 626, 140, 16, 400, LEAF_DIMT); // low dark growth behind the lowest step
  const terr: Array<[number, number, number]> = [
    // x0, x1, ledge y
    [338, 448, 506],
    [282, 430, 538],
    [230, 392, 570],
    [180, 350, 602],
  ];
  terr.forEach(([x0, x1, ly], si) => {
    // retaining wall behind the level, so each step is a solid, readable stone terrace
    R(c, x0, ly + 16, x1 - x0, 626 - (ly + 16), "#1a1226");
    // stone riser with a lit lip and a shadow under it
    R(c, x0, ly, x1 - x0, 16, "#2a1a32");
    brick(c, x0, ly + 2, x1 - x0, 13, "#5a3440", 600 + si, "#140c1c");
    R(c, x0, ly, x1 - x0, 3, "#9a7a6a");
    A(c, x0, ly + 16, x1 - x0, 8, "#000000", 0.5);
    const rr = mulberry32(900 + si * 31);
    const pals = [LEAF_DIM, LEAF_DIMT, LEAF_TEAL];
    // depth: a dark, ragged layer of tall clumps behind everything on this step
    let px = x0 - 12;
    while (px < x1 + 6) {
      const w = 40 + rr() * 50;
      const h = 12 + rr() * 12;
      bush(c, px + w / 2, ly - h / 2 + 5, w / 2, h / 2, 1000 + si * 50 + Math.round(px), LEAF_BACK, 1.9);
      px += w * 0.45 + rr() * 14;
    }
    // main planting: flat, lens-shaped bands stacked in two rows (the reference reads as layered gold-lit
    // plates, not round bushes); uneven widths, a few gaps, no trunks
    const BAND: Leaf = { hi: "#d4bc52", lime: "#a4b040", light: "#6c923c", mid: "#3c6238", deep: "#1a3626" };
    const BAND_D: Leaf = { hi: "#b4a84a", lime: "#869c3c", light: "#58803a", mid: "#34563a", deep: "#1a3626" };
    for (let row = 0; row < 2; row++) {
      px = x0 - 10 + row * 14;
      while (px < x1 - row * 10) {
        if (rr() < 0.18) {
          px += 10 + rr() * 14;
          continue;
        }
        const w = 30 + rr() * 50;
        const h = 8 + rr() * 5;
        const cy = ly + 3 - row * 9 - rr() * 3;
        bush(c, px + w / 2, cy - h / 2, w / 2, h / 2, 800 + si * 40 + row * 7 + Math.round(px), (row + si) % 2 ? BAND_D : BAND, 0.7);
        px += w * (0.4 + rr() * 0.3);
      }
    }
    // a couple of higher bands that break the line, still flat
    for (let k = 0; k < 2; k++) {
      const tx = x0 + 14 + rr() * (x1 - x0 - 28);
      const w = 30 + rr() * 22;
      bush(c, tx, ly - 20 - rr() * 4, w / 2, 5, 1200 + si * 20 + k, BAND, 0.7);
    }
    // hanging plants over the riser: trailing strands with leaf clusters
    for (let k = 0; k < 8; k++) {
      const vx = x0 + 6 + rr() * (x1 - x0 - 14);
      const len = 14 + rr() * 38;
      const pal = pals[Math.floor(rr() * 3)];
      for (let j = 0; j < len; j += 3) {
        const wob = Math.round(Math.sin((vx + j) * 0.06) * 3);
        R(c, vx + wob, ly + 8 + j, 3, 5, j % 6 ? pal.mid : pal.light);
        if (j % 9 === 0) R(c, vx + wob + 3, ly + 10 + j, 4, 3, pal.lime);
      }
      R(c, vx - 3, ly + 8 + len, 7 + Math.round(rr() * 4), 6, pal.light);
      R(c, vx - 3, ly + 8 + len, 7, 2, pal.hi);
    }
  });
  // vines spilling down the brick front of the terrace roof
  {
    const rv = mulberry32(555);
    for (let k = 0; k < 9; k++) {
      const vx = 188 + rv() * 250;
      const len = 14 + rv() * 36;
      for (let j = 0; j < len; j += 3) {
        const wob = Math.round(Math.sin((vx + j) * 0.05) * 3);
        R(c, vx + wob, 624 + j, 3, 5, j % 6 ? LEAF_DIM.mid : LEAF_DIM.light);
      }
      R(c, vx - 2, 624 + len, 8, 5, LEAF_DIM.light);
    }
  }
  for (const [lx, ly] of [[236, 566], [320, 534], [404, 502], [290, 596]] as const) {
    R(c, lx, ly, 6, 6, "#e8802a");
    R(c, lx, ly, 6, 2, "#ffc060");
  }
  // cyan/white lit panels peeking from behind the foliage (rooftop greenhouse)
  R(c, 440, 548, 70, 48, "#1a3a48");
  for (let j = 0; j < 4; j++) R(c, 446, 554 + j * 10, 58, 5, j % 2 ? "#3ab8c8" : "#7ae0f0");
  L(c, 380, 545, 440, 520, "#8a90c8");
  // brick terrace roof (stepped, lit courses at the top)
  R(c, 160, 625, 360, 170, "#2a1830");
  brick(c, 170, 640, 330, 70, "#7a3a38", 41, "#1a0e1e", "#e8683a");
  A(c, 170, 640, 330, 70, "#1a0e30", 0.45);
  brick(c, 165, 700, 360, 90, "#3a2238", 42, "#160c1c");
  A(c, 160, 700, 70, 90, "#ff4a8a", 0.12); // pink bounce light on the left corner
  R(c, 160, 780, 460, 12, "#241228");
  R(c, 160, 780, 460, 3, "#8a4a6a");
  A(c, 160, 792, 460, 16, "#000000", 0.5);
  // right part: brick wall with orange lit courses, slanted gable cut
  brick(c, 400, 630, 120, 70, "#8a3a3a", 43, "#1a0e1e", "#ffa040");
  A(c, 400, 630, 120, 70, "#100a28", 0.35);
  // big louvre window up top, with two red lamps and a red cable
  win(c, 470, 500, 120, 86, "#7a78a8", "#1a1830", 2, 3, true);
  for (let y = 510; y < 580; y += 9) R(c, 476, y, 108, 2, "#2c2a50");
  R(c, 556, 506, 10, 12, "#e8302a");
  R(c, 556, 530, 10, 10, "#ff6a4a");
  R(c, 550, 540, 3, 110, "#c82a3a");
  // gable cut with dark glass
  R(c, 525, 650, 60, 50, "#1c1630");
  L(c, 525, 696, 565, 650, "#5a4a8a");
  L(c, 565, 650, 592, 696, "#5a4a8a");
  // two small windows, red lamps below
  win(c, 447, 700, 66, 64, "#d0d0e8", "#9a98c0", 1, 4, true);
  win(c, 520, 704, 44, 60, "#d8d8f0", "#e8e8f8", 2, 3, true);
  A(c, 447, 700, 66, 64, "#2a2060", 0.35);
  R(c, 456, 772, 14, 16, "#e8302a");
  R(c, 497, 772, 14, 16, "#e8503a");
  // the cyan-white L pipe
  for (let i = 0; i < 40; i++) {
    R(c, 522 + i * 3, 740, 4, 8, "#8af0ff");
    R(c, 522 + i * 3, 748, 4, 7, "#ff5a7a");
    R(c, 522 + i * 3, 740, 4, 2, "#e8fcff");
  }
  R(c, 632, 702, 8, 55, "#8af0ff");
  R(c, 640, 702, 5, 55, "#ff5a7a");
  R(c, 632, 702, 2, 55, "#e8fcff");
  G(c, 580, 748, 60, "#4ff3ff", 0.5);
  // annex upper storey: dark with sloped left glass
  R(c, 195, 792, 425, 218, "#1a1228");
  clap(c, 400, 800, 220, 200, "#1a1228", 44);
  R(c, 215, 785, 138, 100, "#18142a");
  Fr(c, 215, 785, 138, 100, "#4a4a7a");
  R(c, 218, 788, 132, 94, "#241e44");
  for (let i = 0; i < 40; i++) R(c, 218 + i * 3, 880 - i * 2, 3, 3, "#3a3a6a"); // glare diagonal
  for (let i = 0; i < 30; i++) R(c, 250 + i * 3, 880 - i * 2, 3, 2, "#2c2c58");
  R(c, 283, 788, 3, 94, "#4a4a7a");
  // dark roof hip stripe down the right (red edge)
  for (let i = 0; i < 160; i++) R(c, 540 + i * 0.6, 800 + i * 0.9, 2, 4, i % 9 ? "#c82a4a" : "#ff8aa0");
  // the white AC with a big fan ring
  acUnit(c, 402, 842, 90, 66, "#d8d0e0");
  R(c, 480, 850, 3, 40, "#7a7aa0");
  // the orange-lit AC (lamp-lit)
  acUnit(c, 202, 917, 98, 73, "#e8d8b0", "#ffa040");
  R(c, 215, 928, 40, 40, "#ffcc58");
  disc(c, fx(236), fy(948), 6, "#5a2a18");
  disc(c, fx(236), fy(948), 3, "#ffd868");
  // the pale-cyan screen panel (lit)
  G(c, 527, 968, 90, "#8adcf0", 0.7);
  R(c, 455, 935, 143, 66, "#c8e8f4");
  Fr(c, 455, 935, 143, 66, "#e8fcff");
  R(c, 462, 942, 129, 52, "#7ab8d0");
  R(c, 462, 942, 129, 6, "#b8e8f8");
  R(c, 520, 952, 24, 30, "#d8c0b0"); // small round bust/figure
  disc(c, fx(532), fy(960), 6, "#f0d8c0");
  for (let i = 0; i < 4; i++) R(c, 552 + i * 9, 962, 5, 22, "#e8f4f8");
  for (let i = 0; i < 6; i++) R(c, 470 + i * 8, 976, 5, 12 - (i % 3) * 3, "#b0d8e8");
  // small AC + grey panel top right
  win(c, 1210, 1000, 70, 45, "#8a8ab8", "#5a5a88", 2, 2, false);

  // brick band with orange-lit course on its left half
  brick(c, 192, 1000, 410, 46, "#3a2438", 51, "#140c1c");
  for (let i = 0; i < 12; i++) {
    R(c, 196 + i * 8.6 * 3 / 3, 1010, 20, 14, i % 3 ? "#e8683a" : "#ffa850");
    R(c, 196 + i * 9, 1010, 20, 3, "#ffd8a0");
  }
  A(c, 192, 1000, 410, 46, "#000000", 0.15);
  R(c, 192, 1000, 410, 4, "#ff8a3a");
  R(c, 192, 1004, 410, 3, "#7a3a2a");
  A(c, 192, 1046, 410, 14, "#000000", 0.5);
  // grey panel lit at right of the band
  R(c, 515, 1050, 66, 150, "#2c2a4a");
  R(c, 515, 1050, 66, 4, "#4a4a7a");
  win(c, 457, 1075, 56, 105, "#4a5a88", "#2a3460", 3, 5, false);
  // dark door with cyan edge
  R(c, 515, 1124, 62, 76, "#120c20");
  R(c, 515, 1124, 62, 3, "#4ff3ff");
  R(c, 515, 1124, 3, 76, "#2a9aa8");
  // yellow door: orange frame, slatted lit panels, handle, side strip
  G(c, 265, 1140, 100, "#ffc040", 0.9);
  R(c, 224, 1058, 82, 156, "#c8601a");
  R(c, 230, 1064, 70, 148, "#ffe070");
  for (let y = 1068; y < 1206; y += 12) {
    R(c, 232, y, 66, 8, "#fff0a0");
    R(c, 232, y + 8, 66, 2, "#e8b040");
  }
  R(c, 230, 1064, 70, 6, "#ffffff");
  R(c, 284, 1140, 6, 12, "#7a4a1a");
  R(c, 236, 1170, 26, 24, "#e8a040");
  for (let j = 0; j < 3; j++) R(c, 238, 1174 + j * 7, 22, 3, "#ffd060");
  R(c, 210, 1070, 10, 140, "#ff7a2a");
  brick(c, 306, 1050, 36, 170, "#4a2a30", 52, "#140c1c", "#e8683a");
  // window with a CRT monitor and a cabinet
  G(c, 400, 1115, 110, "#ffd060", 0.9);
  R(c, 336, 1076, 126, 86, "#c8601a");
  R(c, 342, 1082, 114, 74, "#ffe060");
  A(c, 342, 1082, 114, 30, "#ffffff", 0.22);
  R(c, 342, 1130, 114, 26, "#f0c040");
  // CRT monitor
  R(c, 380, 1108, 68, 54, "#d8d0b8");
  R(c, 380, 1108, 68, 3, "#fffff0");
  R(c, 380, 1160, 68, 4, "#8a8070");
  R(c, 388, 1116, 52, 38, "#2a2a30");
  R(c, 391, 1119, 46, 32, "#a8e8f0");
  R(c, 391, 1119, 46, 6, "#e8fcff");
  R(c, 400, 1135, 14, 3, "#6ab0c0");
  R(c, 395, 1164, 40, 60, "#4a4868");
  R(c, 395, 1164, 40, 3, "#7a78a0");
  R(c, 360, 1175, 36, 50, "#262438");
  Fr(c, 360, 1175, 36, 50, "#4a4868");
  // orange ramp/steps at the foot
  for (let i = 0; i < 4; i++) {
    R(c, 440 + i * 10, 1180 + i * 12, 66 - i * 10, 8, "#ff7a2a");
    R(c, 440 + i * 10, 1180 + i * 12, 66 - i * 10, 2, "#ffc080");
    R(c, 448 + i * 10, 1186 + i * 12, 10, 4, "#4a1a10");
    R(c, 470 + i * 10, 1186 + i * 12, 10, 4, "#4a1a10");
  }
  R(c, 520, 1214, 90, 4, "#ffb040");
  R(c, 520, 1218, 90, 3, "#7a4a2a");
  // dark grey AC/cabinet low-left
  R(c, 135, 1168, 76, 56, "#262438");
  Fr(c, 135, 1168, 76, 56, "#4a4868");
  for (let y = 1176; y < 1220; y += 6) R(c, 140, y, 66, 2, "#161428");
  // blue lit window block at left, behind the lamp
  R(c, 72, 885, 48, 66, "#12183a");
  for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) R(c, 78 + i * 13, 892 + j * 12, 9, 8, j === 1 && i === 2 ? "#3a4a90" : "#8aa8ff");
  A(c, 60, 880, 80, 90, "#4a6aff", 0.1);
  // satellite dish
  R(c, 75, 1070, 62, 66, "#1a1a2a");
  disc(c, fx(104), fy(1100), fs(30), "#33334a");
  disc(c, fx(110), fy(1104), fs(22), "#1a1a2e");
  R(c, 112, 1132, 14, 82, "#2a2a40");
  // outer stairs: steps with lit nosings, dark stringer, double yellow handrail
  for (let i = 0; i < 16; i++) {
    R(c, 100 + i * 5.5, 1215 - i * 11, 44, 4, "#ff8a3a");
    R(c, 100 + i * 5.5, 1215 - i * 11, 44, 1, "#ffd090");
    R(c, 100 + i * 5.5, 1219 - i * 11, 44, 5, "#1a0e1e");
  }
  R(c, 90, 1000, 100, 8, "#3a1a2a");
  L(c, 112, 1215, 192, 925, "#ffb040");
  L(c, 116, 1215, 196, 925, "#e8802a");
  L(c, 140, 1215, 196, 1000, "#ffb040");
  for (let i = 0; i < 6; i++) R(c, 126 + i * 11, 1160 - i * 38, 3, 28, "#c8601a");
  // lamp post: base, pole, curved arm, lamp head with glow and cage
  R(c, 24, 1112, 40, 110, "#5a3a34");
  R(c, 24, 1112, 40, 4, "#c8683a");
  R(c, 24, 1112, 6, 110, "#8a4a38");
  R(c, 38, 880, 11, 240, "#6a3a4a");
  R(c, 38, 880, 4, 240, "#ff6a5a");
  for (let i = 0; i < 40; i++) {
    const t = i / 40;
    R(c, 44 + t * 108, 874 - Math.sin(t * Math.PI * 0.55) * 46, 4, 6, "#6a3a4a");
  }
  G(c, 166, 890, 90, "#ffb040", 1.2);
  R(c, 140, 865, 52, 52, "#c8681a");
  R(c, 146, 871, 40, 40, "#ffd060");
  R(c, 152, 877, 28, 28, "#fff2a0");
  R(c, 140, 865, 52, 5, "#ff8a2a");
  R(c, 136, 862, 60, 5, "#5a3a34");

  /* =============== LIGHT: per-pixel, onto the actual architecture ======== */
  const WARM: [number, number, number] = [240, 150, 86];
  const AMBER: [number, number, number] = [240, 178, 100];
  lightPass(c, [
    // floor-1 shop window: warms the clapboard, the AC, the balcony rail below
    { x: 925, y: 552, rx: 230, ry: 150, col: WARM, i: 0.74, bias: 0.3 },
    // pink sign
    { x: 968, y: 455, rx: 190, ry: 70, col: [255, 70, 140], i: 0.85 },
    // floor-2 room + hanging lamp
    { x: 890, y: 820, rx: 260, ry: 150, col: WARM, i: 0.74, bias: 0.2 },
    // light pooling under the awning and onto the stairs
    { x: 990, y: 780, rx: 230, ry: 80, col: AMBER, i: 0.55, bias: 0.8 },
    // yellow brick panel
    { x: 1112, y: 850, rx: 120, ry: 150, col: AMBER, i: 0.6 },
    // long red sign across the lintel and the dark roof band above it
    { x: 888, y: 1000, rx: 330, ry: 95, col: [240, 80, 96], i: 0.82, bias: 0.5 },
    // door, pink panel, shop interior, red unit
    { x: 960, y: 1170, rx: 120, ry: 90, col: [255, 50, 40], i: 0.8 },
    { x: 1034, y: 1100, rx: 80, ry: 90, col: [255, 160, 200], i: 0.7 },
    { x: 800, y: 1100, rx: 160, ry: 90, col: [70, 140, 230], i: 0.55 },
    { x: 1240, y: 1190, rx: 100, ry: 70, col: [255, 70, 50], i: 0.7 },
    // lamp post throws warm light onto the annex's left side and the stairs
    { x: 166, y: 890, rx: 230, ry: 170, col: AMBER, i: 1.15, bias: -0.2 },
    // annex ground floor: yellow door, window with the monitor, orange AC
    { x: 262, y: 1136, rx: 130, ry: 110, col: [255, 196, 64], i: 1.0 },
    { x: 400, y: 1116, rx: 150, ry: 90, col: [255, 214, 96], i: 0.9 },
    { x: 252, y: 952, rx: 130, ry: 80, col: [255, 160, 64], i: 0.8 },
    // cool: cyan screen, cyan pipe, roof billboard, rear towers' glass
    { x: 527, y: 968, rx: 130, ry: 64, col: [138, 220, 240], i: 0.75 },
    { x: 580, y: 748, rx: 120, ry: 50, col: [79, 243, 255], i: 0.65 },
    { x: 1012, y: 332, rx: 170, ry: 80, col: [79, 243, 255], i: 0.7, bias: 0.6 },
    // orange billboard lights its supports and the roof boxes
    { x: 652, y: 235, rx: 200, ry: 70, col: [255, 138, 42], i: 0.7, bias: 0.4 },
    // warm bounce onto the first balcony's rail and underside, and cool sky-fill on the right edge
    { x: 820, y: 650, rx: 230, ry: 60, col: WARM, i: 0.5, bias: -0.3 },
    // gold-lit lamps inside the terrace garden
    { x: 330, y: 575, rx: 150, ry: 60, col: [255, 160, 60], i: 0.45 },
  ]);
  atmospherePass(c);

  /* =============== PAVEMENT + LOW CLUTTER ================================ */
  R(c, 0, 1224, 1300, 8, "#ff6a2a");
  R(c, 0, 1224, 1300, 2, "#ffc060");
  R(c, 0, 1232, 1300, 8, "#7a2a22");
  for (let x = 0; x < 1300; x += 96) R(c, x, 1232, 3, 8, "#2a1018");
  A(c, 0, 1190, 1300, 34, "#ff6a2a", 0.07);

  // cables strung across the facade
  cable(c, 520, 700, 612, 690, 6, "#7a6ab8");
  cable(c, 605, 975, 515, 1000, 8, "#7a6ab8");
  cable(c, 200, 780, 192, 700, 0, "#7a6ab8");
  cable(c, 612, 820, 520, 835, 10, "#5a4a98");
  cable(c, 1110, 405, 1096, 640, 0, "#5a4a98");
  void mix;
}
