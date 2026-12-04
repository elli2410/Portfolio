/**
 * A dark wall covered in countless tiny creeping leaves. No branches, stems, trunks or vines: just small soft leaves (3-5 px) scattered densely with
 * random position, angle and shade, in three overlapping depth layers (dark and small at the back, a little lighter in front), with small irregular gaps
 * where the almost black wall shows. Slow, low-frequency noise varies green vs teal and density so the coverage looks organic, never patterned.
 * Palette: deep green and deep teal only; highlights are rare and restrained.
 */
import { alphaRect, mulberry32, rect, type Ctx, type Rng } from "../px";
import { h2 } from "./shopConfig";
import { tex } from "./shopTex";

const GREEN = ["#03100e", "#061a17", "#0a2620", "#0f3428", "#17492c", "#235f36"];
const TEAL = ["#041418", "#08222a", "#0c3036", "#124246", "#1a5658", "#246a68"];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const col = (k: number, teal: boolean) => (teal ? TEAL : GREEN)[clamp(Math.round(k), 0, 5)];

/** smooth value noise (0..1), feature size ~ `s` px */
function noise(x: number, y: number, s: number, seed: number) {
  const gx = x / s, gy = y / s, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = h2(x0, y0, seed), b = h2(x0 + 1, y0, seed), c2 = h2(x0, y0 + 1, seed), d = h2(x0 + 1, y0 + 1, seed);
  return a + (b - a) * sx + (c2 - a) * sy + (a - b - c2 + d) * sx * sy;
}

/** one tiny leaf: a small soft oval with a tapered tip, one flat colour, with at most a hint of light on the upper-left edge or shade on the lower-right */
function tiny(c: Ctx, x: number, y: number, ang: number, len: number, wid: number, k: number, teal: boolean, shaded: boolean) {
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
  const base = col(k, teal), hi = col(k + 0.9, teal), lo = col(k - 0.9, teal);
  for (let i = 0; i <= len; i += 0.5) {
    const t = i / len, hw = (wid / 2) * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.7), n = Math.floor(hw + 0.5);
    for (let j = -n; j <= n; j += 0.5) {
      const lit = -(nx + ny) * j;
      rect(c, Math.round(x + dx * i + nx * j), Math.round(y + dy * i + ny * j), 1, 1, shaded && Math.abs(j) === n && n > 0 ? (lit > 0 ? hi : lo) : base);
    }
  }
}

/** scatter one layer: jittered grid so coverage is even but never a visible pattern; low-frequency noise opens small gaps and shifts shade/hue */
function layer(c: Ctx, r: Rng, cell: number, kBase: number, size: [number, number], gap: number, seed: number, y1 = 156, y0 = -2) {
  for (let gy = y0; gy < y1; gy += cell) {
    for (let gx = -4; gx < 566; gx += cell) {
      const x = gx + r() * cell, y = gy + r() * cell;
      if (y > y1) continue;
      const gapN = noise(x, y, 14, seed);
      if (gapN < gap) continue;                                  // small irregular opening: the wall shows through
      const tealN = noise(x, y, 46, seed + 7), teal = tealN + (x > 450 ? 0.25 : 0) - (x < 120 ? 0.1 : 0) > 0.62;
      const tone = noise(x, y, 30, seed + 13);                    // slow dark/light drifts, so there are no uniform stripes
      const pocket = Math.max(0, 1 - Math.hypot((x - 330) / 190, (y - 100) / 80)) * 0.55;
      const k = kBase + tone * 0.9 + pocket + (r() - 0.5) * 0.9 - (y < 24 ? 0.5 : 0) - (x < 100 ? 0.3 : 0);
      const len = size[0] + r() * (size[1] - size[0]);
      tiny(c, x, y, r() * Math.PI * 2, len, len * (0.5 + r() * 0.15), k, teal, r() < 0.5);
    }
  }
}

/** occasional tiny flowers: 3x3 plus-shaped blooms with a centre pixel, a few small groups; muted so the leaves stay dominant. Own RNG, so the leaf layers are unchanged. */
function flowers(c: Ctx) {
  const r = mulberry32(2026);
  const hues: [string, string][] = [["#cdc6dc", "#d8b860"], ["#c48aa8", "#e0d090"], ["#d8c27a", "#a8683a"], ["#8aa6dc", "#e0d090"]];
  const placed: [number, number][] = [];
  const bloom = (x: number, y: number, hue: [string, string], big: boolean) => {
    x = Math.round(x); y = Math.round(y);
    const dim = y < 28 ? 0.55 : 0.85;                                          // fainter near the dark top of the wall
    const [pet, cen] = hue;
    alphaRect(c, x - 1, y, 1, 1, pet, dim); alphaRect(c, x + 1, y, 1, 1, pet, dim); alphaRect(c, x, y - 1, 1, 1, pet, dim); alphaRect(c, x, y + 1, 1, 1, pet, dim);
    alphaRect(c, x, y, 1, 1, cen, 1);
    if (big) { alphaRect(c, x - 1, y - 1, 1, 1, pet, dim * 0.4); alphaRect(c, x + 1, y + 1, 1, 1, pet, dim * 0.4); }
  };
  const free = (x: number, y: number, d: number) => placed.every(([px, py]) => Math.hypot(px - x, py - y) > d);
  let singles = 0, tries = 0;
  while (singles < 15 && tries++ < 600) {
    const x = 14 + r() * 530, y = 14 + r() * 122;
    if (x > 432 && x < 504 && y > 74 && y < 130) continue;                    // behind the sign
    if (!free(x, y, 30)) continue;
    placed.push([x, y]); bloom(x, y, hues[Math.floor(r() * hues.length)], r() < 0.5); singles++;
  }
  let groups = 0; tries = 0;
  while (groups < 4 && tries++ < 600) {                                        // a few small groups of two or three, well spaced
    const x = 20 + r() * 520, y = 16 + r() * 118;
    if (x > 432 && x < 504 && y > 74 && y < 130) continue;
    if (!free(x, y, 40)) continue;
    placed.push([x, y]);
    const hue = hues[Math.floor(r() * hues.length)], n = 2 + Math.floor(r() * 2);
    for (let i = 0; i < n; i++) bloom(x + (r() - 0.5) * 9, y + (r() - 0.5) * 7, hue, false);
    groups++;
  }
}

export function foliage(c: Ctx) {
  const r = mulberry32(14);
  // the wall: almost black, faintly blue, with subtle block joints
  tex(c, 0, 0, 560, 152, "#04090d", 3, 0.05, 4);
  for (let y = 6; y < 152; y += 9) { rect(c, 0, y, 560, 1, "#02060a"); for (let x = (y / 9) % 2 ? 0 : 14; x < 560; x += 28) rect(c, x, y + 1, 1, 8, "#02060a"); }
  layer(c, r, 2.6, 0.2, [3, 4.5], 0.26, 21);     // back: tiny, very dark, almost solid
  layer(c, r, 3.4, 1.2, [3.5, 5], 0.36, 22);       // middle
  flowers(c);                                      // a few tiny flowers, tucked between the middle and front layers so front leaves can overlap them
  layer(c, r, 4.6, 2.0, [4, 5.5], 0.44, 23);      // front: a little lighter, more gaps, the dark layers show between
  // quiet vignette: darker at the top and the extreme sides so the night comes through
  for (let y = 0; y < 30; y++) alphaRect(c, 0, y, 560, 1, "#02060c", 0.45 - y * 0.015);
  for (let x = 0; x < 30; x++) alphaRect(c, x, 0, 1, 152, "#02060c", 0.3 - x * 0.01);
}

/** a spill of tiny leaves over the roof edge and around the rooftop units (drawn after the roof) */
export function foliageFront(c: Ctx) {
  const r = mulberry32(77);
  const spill = (x0: number, x1: number, y0: number, y1: number, density: number, k: number) => {
    for (let i = 0; i < density; i++) {
      const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0);
      tiny(c, x, y, r() * Math.PI * 2, 3.5 + r() * 2, 2.5 + r(), k + (r() - 0.5) * 0.9, r() < 0.3, r() < 0.5);
    }
  };
  spill(2, 34, 128, 150, 40, 1.3);
  spill(428, 462, 124, 148, 36, 1.7);
  spill(508, 560, 118, 172, 90, 1.5);
  spill(246, 262, 134, 144, 8, 1.5);
  spill(414, 424, 138, 146, 8, 1.5);
}

/** opt-in (underground preview): the same leaf wall carried down the far right edge, so the strip beside the annex is not a bare patch of sky */
export function foliageStrip(c: Ctx) {
  const x0 = 500, y0 = 140, y1 = 300;
  c.save(); c.beginPath(); c.rect(x0, y0, 560 - x0, y1 - y0); c.clip();
  const r = mulberry32(61);
  tex(c, x0, y0, 560 - x0, y1 - y0, "#04090d", 5, 0.05, 4);
  layer(c, r, 2.6, 0.1, [3, 4.5], 0.26, 31, y1, y0 - 4);
  layer(c, r, 3.4, 0.9, [3.5, 5], 0.36, 32, y1, y0 - 4);
  layer(c, r, 4.6, 1.6, [4, 5.5], 0.44, 33, y1, y0 - 4);
  for (let y = 0; y < 26; y++) alphaRect(c, x0, y0 + y, 560 - x0, 1, "#02060c", 0.3 * (1 - y / 26));      // blends into the wall above
  for (let y = 0; y < 40; y++) alphaRect(c, x0, y1 - 40 + y, 560 - x0, 1, "#02060c", 0.38 * (y / 40));    // settles toward the street
  c.restore();
}
