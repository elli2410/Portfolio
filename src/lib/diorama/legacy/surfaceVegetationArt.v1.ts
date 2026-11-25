/**
 * Plants for the tree area: broad-leaf bushes, dark round-leaf shrubs, ivy that
 * drapes and hangs, and leaf sprigs. Every function draws one plant at a given
 * place with a seed, so plants can be added, moved or removed one at a time.
 */
import { mulberry32, rect, type Ctx } from "../px";
import { hash } from "../surface/util";

export type Pal = { hi: string; lime: string; light: string; mid: string; deep: string };
export const BROAD: Pal = { hi: "#d4ec58", lime: "#98cc3c", light: "#4fae3e", mid: "#1f7438", deep: "#0e4636" };
export const ROUND: Pal = { hi: "#58b060", lime: "#2f9a52", light: "#1e7a46", mid: "#0f5a3c", deep: "#08362e" };
export const IVY = { dark: "#14602e", mid: "#2a9440", lit: "#9cd23e", spark: "#e0e860" };

/** one pointed leaf: a lit half, a shaded half and a midrib, from a base point along an angle */
function leaf(c: Ctx, x: number, y: number, ang: number, len: number, wid: number, pal: Pal, lit: number) {
  const dx = Math.cos(ang);
  const dy = Math.sin(ang);
  const px = -dy;
  const py = dx;
  for (let t = 0; t <= len; t += 0.6) {
    const hw = (wid / 2) * Math.pow(Math.sin((Math.PI * t) / len), 0.75);
    for (let s = -hw; s <= hw; s += 0.6) {
      const ix = Math.round(x + dx * t + px * s);
      const iy = Math.round(y + dy * t + py * s);
      let col: string;
      if (Math.abs(s) < 0.45) col = pal.mid;
      else if (s < 0) col = lit > 0.6 ? pal.hi : lit > 0.3 ? pal.lime : pal.light;
      else col = lit > 0.6 ? pal.light : lit > 0.3 ? pal.mid : pal.deep;
      rect(c, ix, iy, 1, 1, col);
    }
  }
}

/** a broad-leaf bush: many pointed leaves fanning up and out from the base (reference: the big plants beside the trunk) */
export function broadleaf(c: Ctx, cx: number, baseY: number, size: number, seed: number, pal: Pal = BROAD) {
  const r = mulberry32(seed);
  const n = Math.round(size * 1.5);
  const leaves: Array<{ x: number; y: number; ang: number; len: number; wid: number; lit: number }> = [];
  for (let i = 0; i < n; i++) {
    const spread = (r() - 0.5) * 2.6; // radians either side of straight up
    const ang = -Math.PI / 2 + spread;
    const len = size * (0.28 + r() * 0.3);
    const ox = (r() - 0.5) * size * 0.5;
    const oy = -r() * size * 0.5;
    const lit = Math.min(1, 0.25 + (-oy / (size * 0.5)) * 0.5 + r() * 0.3);
    leaves.push({ x: cx + ox, y: baseY + oy, ang, len, wid: len * (0.42 + r() * 0.18), lit });
  }
  // back to front: lower leaves first, upper (lit) leaves last
  leaves.sort((a, b) => b.y - a.y);
  // a few dark stems
  for (let i = 0; i < 5; i++) rect(c, cx - 2 + i, baseY - 6 - (i % 2) * 3, 1, 7, pal.deep);
  for (const l of leaves) leaf(c, l.x, l.y, l.ang, l.len, l.wid, pal, l.lit);
}

/** dark, dense round-leaf shrub / small tree mass made of many tiny dotted leaves (the dark trees under the bridge) */
export function roundShrub(c: Ctx, cx: number, cy: number, rx: number, ry: number, seed: number, pal: Pal = ROUND) {
  const r = mulberry32(seed);
  const n = Math.round(rx * ry * 0.55);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const rr = Math.sqrt(r());
    const wob = 1 + (hash(Math.floor(a * 6), seed) - 0.5) * 0.35;
    const x = Math.round(cx + Math.cos(a) * rx * rr * wob);
    const y = Math.round(cy + Math.sin(a) * ry * rr * wob);
    const d = (y - (cy - ry)) / (2 * ry) + (r() - 0.5) * 0.3;
    const col = d < 0.25 ? pal.hi : d < 0.45 ? pal.lime : d < 0.65 ? pal.light : d < 0.85 ? pal.mid : pal.deep;
    rect(c, x, y, 2, 2, col);
  }
}

/** ivy hanging from a horizontal edge: thin strands with leaf pairs and bright tip clusters */
export function hangingIvy(c: Ctx, x0: number, x1: number, y: number, count: number, maxLen: number, seed: number) {
  const r = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const x = Math.round(x0 + r() * (x1 - x0));
    const len = 8 + Math.round(r() * maxLen);
    const ph = r() * 6;
    for (let j = 0; j < len; j++) {
      const wob = Math.round(Math.sin(j * 0.25 + ph) * 1.2);
      rect(c, x + wob, y + j, 1, 1, j % 6 === 0 ? IVY.mid : IVY.dark);
      if (j % 4 === 1) {
        rect(c, x + wob - 1, y + j, 1, 1, IVY.mid);
        rect(c, x + wob + 1, y + j, 1, 1, IVY.lit);
      }
    }
    rect(c, x - 1, y + len, 3, 2, IVY.lit);
    rect(c, x, y + len + 2, 1, 1, IVY.spark);
  }
}

/** ivy crawling over a surface: a mat of small leaves following an area, thicker toward its top edge */
export function ivyMat(c: Ctx, x: number, y: number, w: number, h: number, seed: number, density = 0.35) {
  const r = mulberry32(seed);
  const n = Math.round(w * h * density * 0.18);
  for (let i = 0; i < n; i++) {
    const px = x + Math.floor(r() * w);
    const t = Math.pow(r(), 1.6);
    const py = y + Math.floor(t * h);
    const k = r();
    rect(c, px, py, 2, 1, k < 0.3 ? IVY.lit : k < 0.7 ? IVY.mid : IVY.dark);
    if (k > 0.85) rect(c, px, py - 1, 1, 1, IVY.spark);
  }
  // a few climbing tendrils
  for (let i = 0; i < Math.round(w / 14); i++) {
    let px = x + Math.floor(r() * w);
    for (let j = 0; j < h * 0.8; j++) {
      px += Math.round((r() - 0.5) * 1.4);
      rect(c, px, y + h - j, 1, 1, IVY.dark);
    }
  }
}

/** drifting leaves, a few bright ones in the air (static positions here; the scene can offset them with time) */
export function drawFallingLeaves(c: Ctx, x0: number, y0: number, w: number, h: number, count: number, seed: number) {
  const r = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const x = x0 + Math.floor(r() * w);
    const y = y0 + Math.floor(r() * h);
    const k = r();
    rect(c, x, y, 3, 1, k < 0.5 ? "#b8e050" : "#e8c850");
    rect(c, x + 1, y + 1, 1, 1, "#4fae3e");
  }
}
