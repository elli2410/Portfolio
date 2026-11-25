/**
 * Stone for the tree area: a heaped rock bed the trunk grows out of, and coursed
 * retaining-wall blocks for the piers. Drawing is shaded from the top-left, with
 * moss on the upward faces.
 */
import { mulberry32, rect, type Ctx } from "../px";
import { hash } from "./util";

const STONE = { hi: "#9a9eb0", light: "#767a90", mid: "#545870", dark: "#363a52", deep: "#1c1e32" };

function vn(x: number, y: number, s: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const tx = x - ix;
  const ty = y - iy;
  const a = hash(ix + s, iy);
  const b = hash(ix + 1 + s, iy);
  const c0 = hash(ix + s, iy + 1);
  const d = hash(ix + 1 + s, iy + 1);
  return a + (b - a) * tx + (c0 - a) * ty + (a - b - c0 + d) * tx * ty;
}

/** one boulder with a ragged outline, light from the top-left, mossy top, cracks */
export function boulder(c: Ctx, cx: number, cy: number, rx: number, ry: number, seed: number, moss = 0.55) {
  for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(cy + ry + 3); y++) {
    for (let x = Math.floor(cx - rx - 3); x <= Math.ceil(cx + rx + 3); x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const wob = (vn(x * 0.3, y * 0.3, seed) - 0.5) * 0.7;
      const q = dx * dx + dy * dy + wob;
      if (q > 1) continue;
      // lighting: top-left bright, bottom-right dark, with a dark rim
      const lit = -dx * 0.55 - dy * 0.75 + (vn(x * 0.5, y * 0.5, seed + 3) - 0.5) * 0.5;
      let col = lit > 0.55 ? STONE.hi : lit > 0.2 ? STONE.light : lit > -0.2 ? STONE.mid : lit > -0.55 ? STONE.dark : STONE.deep;
      if (q > 0.82) col = lit > 0 ? STONE.mid : STONE.deep;
      // moss on upward-facing parts
      if (dy < -0.15 && vn(x * 0.4, y * 0.6, seed + 8) < moss * (0.35 - dy * 0.5)) col = hash(x, y) < 0.4 ? "#6cb44a" : "#2a8040";
      rect(c, x, y, 1, 1, col);
    }
  }
  // a crack
  const r = mulberry32(seed);
  let x = Math.round(cx + (r() - 0.5) * rx);
  let y = Math.round(cy - ry * 0.3);
  for (let i = 0; i < ry * 0.9; i++) {
    x += Math.round((r() - 0.5) * 1.6);
    y += 1;
    rect(c, x, y, 1, 1, STONE.deep);
  }
}

/** a heaped rock bed: big boulders at the back, smaller in front, with gaps of soil between */
export function rockBed(c: Ctx, x: number, baseY: number, w: number, h: number, seed: number) {
  const r = mulberry32(seed);
  // soil under the stones
  rect(c, x + 4, baseY - 6, w - 8, 8, "#14281e");
  const rows = 3;
  for (let row = 0; row < rows; row++) {
    const ry0 = h * (0.34 - row * 0.07);
    let px = x - 4 + row * 6;
    while (px < x + w) {
      const rx = 10 + r() * 14 - row * 2;
      const ry = ry0 * (0.7 + r() * 0.5);
      const cy = baseY - ry - (rows - 1 - row) * (h * 0.22) + 4;
      boulder(c, px + rx, cy, rx, ry, seed + row * 100 + Math.round(px), 0.5 + row * 0.08);
      px += rx * (1.1 + r() * 0.5);
    }
  }
}

/** coursed stone blocks (retaining wall / pier facing), lit courses at the top */
export function stoneWall(c: Ctx, x: number, y: number, w: number, h: number, seed: number) {
  const r = mulberry32(seed);
  rect(c, x, y, w, h, STONE.deep);
  let cy = y;
  let row = 0;
  while (cy < y + h) {
    const bh = 7 + Math.floor(r() * 4);
    let bx = x - (row % 2 ? 7 : 0);
    while (bx < x + w) {
      const bw = 12 + Math.floor(r() * 10);
      const x0 = Math.max(x, bx);
      const x1 = Math.min(x + w, bx + bw);
      if (x1 - x0 > 2) {
        const tone = r();
        const base = tone < 0.3 ? STONE.mid : tone < 0.7 ? STONE.dark : "#46485e";
        rect(c, x0 + 1, cy + 1, x1 - x0 - 1, Math.min(bh, y + h - cy) - 1, base);
        rect(c, x0 + 1, cy + 1, x1 - x0 - 1, 1, STONE.light);
        rect(c, x0 + 1, cy + 1, 1, Math.min(bh, y + h - cy) - 1, STONE.mid);
      }
      bx += bw;
    }
    cy += bh;
    row++;
  }
}
