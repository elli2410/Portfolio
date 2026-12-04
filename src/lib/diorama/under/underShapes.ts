/**
 * A tiny shape toolkit for building figures from real forms (capsules, polygons, ellipses) instead of stacked rectangles.
 * A shape is a pixel mask; painting a mask lights its top-left edge, shades its bottom-right edge, and leaves the body one clean colour.
 */
import { dot, type Ctx } from "../px";

export type Mask = Set<number>;
const K = (x: number, y: number) => x * 1024 + y;
const kx = (k: number) => Math.floor(k / 1024);
const ky = (k: number) => k % 1024;

export function mPoly(pts: [number, number][]): Mask {
  const m: Mask = new Set();
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs)), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
    }
    if (inside) m.add(K(x, y));
  }
  return m;
}
/** a tapered limb: radius r0 at (x0,y0) growing to r1 at (x1,y1) */
export function mCap(x0: number, y0: number, x1: number, y1: number, r0: number, r1 = r0): Mask {
  const m: Mask = new Set();
  const R = Math.max(r0, r1) + 1;
  const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
    const px = x + 0.5, py = y + 0.5;
    const t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / len2));
    const r = r0 + (r1 - r0) * t;
    const ex = px - (x0 + dx * t), ey = py - (y0 + dy * t);
    if (ex * ex + ey * ey <= r * r) m.add(K(x, y));
  }
  return m;
}
export function mEll(cx: number, cy: number, rx: number, ry: number): Mask {
  const m: Mask = new Set();
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const ex = (x + 0.5 - cx) / rx, ey = (y + 0.5 - cy) / ry;
    if (ex * ex + ey * ey <= 1) m.add(K(x, y));
  }
  return m;
}
export const mAdd = (...ms: Mask[]): Mask => { const o: Mask = new Set(); for (const m of ms) for (const k of m) o.add(k); return o; };
export const mSub = (a: Mask, b: Mask): Mask => { const o: Mask = new Set(); for (const k of a) if (!b.has(k)) o.add(k); return o; };
export const mAnd = (a: Mask, b: Mask): Mask => { const o: Mask = new Set(); for (const k of a) if (b.has(k)) o.add(k); return o; };

/** fill a mask: base colour, lit top/left edge (hi), shaded bottom/right edge (lo, with a softer mid band two pixels deep) */
export function paint(c: Ctx, m: Mask, base: string, hi?: string, lo?: string, mid?: string) {
  for (const k of m) {
    const x = kx(k), y = ky(k);
    let col = base;
    const topLeft = !m.has(K(x, y - 1)) || !m.has(K(x - 1, y));
    const botRight = !m.has(K(x, y + 1)) || !m.has(K(x + 1, y));
    if (lo && botRight) col = lo;
    else if (hi && topLeft) col = hi;
    else if (mid && (!m.has(K(x, y + 2)) || !m.has(K(x + 2, y)))) col = mid;
    dot(c, x, y, col);
  }
}
/** paint only the pixels of a mask using a per-pixel function (folds, stripes, gradients); return null to skip a pixel */
export function shade(c: Ctx, m: Mask, fn: (x: number, y: number) => string | null) {
  for (const k of m) { const x = kx(k), y = ky(k); const col = fn(x, y); if (col) dot(c, x, y, col); }
}
/** a polyline clipped to a mask: crease and fold lines that follow the body */
export function creases(c: Ctx, m: Mask, pts: [number, number][], col: string) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= n; s++) { const x = Math.round(x0 + ((x1 - x0) * s) / n), y = Math.round(y0 + ((y1 - y0) * s) / n); if (m.has(K(x, y))) dot(c, x, y, col); }
  }
}
export const has = (m: Mask, x: number, y: number) => m.has(K(x, y));
