/**
 * Plants for the tree area: broad-leaf bushes, dark round-leaf shrubs, ivy that
 * drapes and hangs, and leaf sprigs. Every function draws one plant at a given
 * place with a seed, so plants can be added, moved or removed one at a time.
 */
import { mulberry32, rect, type Ctx } from "../px";
import { hash } from "./util";

export type Pal = { hi: string; lime: string; light: string; mid: string; deep: string };
export const BROAD: Pal = { hi: "#c2dc52", lime: "#86b83c", light: "#47a03c", mid: "#1c6a38", deep: "#0c3e34" };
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

function vnz(x: number, y: number, s: number) {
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

/**
 * A layered bush: an irregular, lobed silhouette filled with a dark underlayer,
 * then many small overlapping leaves of different sizes, shapes and greens, lit from
 * above, with dark gaps left between them and sprigs poking out of the edge.
 * `size` is roughly the bush's height in pixels.
 */
export function broadleaf(c: Ctx, cx: number, baseY: number, size: number, seed: number, pal: Pal = BROAD) {
  const r = mulberry32(seed);
  const hw = size * 0.62;
  const H = size * 0.92;
  // lobes give the silhouette its irregular shape: a main dome plus several bumps
  const lobes: Array<{ x: number; y: number; rx: number; ry: number }> = [{ x: cx, y: baseY - H * 0.5, rx: hw * 0.8, ry: H * 0.5 }];
  const nl = 3 + Math.floor(size / 24);
  for (let i = 0; i < nl; i++) {
    const t = (i + r() * 0.6) / nl;
    const lx = cx - hw + t * hw * 2;
    const edge = 1 - Math.abs(t - 0.5) * 1.3;
    lobes.push({ x: lx, y: baseY - H * (0.22 + r() * 0.25) * edge - 3, rx: hw * (0.22 + r() * 0.2), ry: H * (0.2 + r() * 0.28) * edge });
  }
  const inside = (x: number, y: number) => {
    const n = (vnz(x * 0.25, y * 0.25, seed) - 0.5) * 0.5;
    for (const l of lobes) {
      const dx = (x - l.x) / l.rx;
      const dy = (y - l.y) / l.ry;
      if (dx * dx + dy * dy + n < 1) return true;
    }
    return false;
  };
  const top = baseY - H - 3;
  // dark underlayer: deep greens speckled with mid, so gaps between leaves read as shadow
  for (let y = Math.floor(top); y <= baseY; y++) {
    for (let x = Math.floor(cx - hw - 2); x <= Math.ceil(cx + hw + 2); x++) {
      if (!inside(x, y)) continue;
      const k = hash(x, y + seed);
      rect(c, x, y, 1, 1, k < 0.55 ? pal.deep : k < 0.9 ? ROUND.deep : pal.mid);
    }
  }
  // leaves: back to front, so each layer is lit more than the one behind it
  const count = Math.round(hw * H * 0.34);
  type L = { x: number; y: number; z: number };
  const ls: L[] = [];
  let guard = 0;
  while (ls.length < count && guard < count * 8) {
    guard++;
    const x = cx - hw + r() * hw * 2;
    const y = top + r() * (H + 3);
    if (inside(x, y)) ls.push({ x, y, z: r() });
  }
  ls.sort((a, b) => a.z - b.z);
  for (const p of ls) {
    const height = 1 - (p.y - top) / (H + 3);
    // lit by height and by layer; a little random variation so neighbouring leaves differ
    const lit = Math.max(0, Math.min(1, height * 0.55 + p.z * 0.5 + (r() - 0.5) * 0.25 - 0.08));
    const kind = r();
    const ang = -Math.PI / 2 + (r() - 0.5) * 3.4;
    const big = r() < 0.18;
    const len = big ? 6 + r() * 4 : 3 + r() * 3.5;
    const cl: Pal = r() < 0.18 ? ROUND : r() < 0.15 ? { ...pal, lime: "#b4b848", light: "#6aa040" } : pal;
    if (kind < 0.6) leaf(c, p.x, p.y, ang, len, len * (0.5 + r() * 0.2), cl, lit);
    else if (kind < 0.85) {
      const col = lit > 0.7 ? cl.hi : lit > 0.5 ? cl.lime : lit > 0.3 ? cl.light : cl.mid;
      rect(c, Math.round(p.x), Math.round(p.y), 2, 2, col);
      rect(c, Math.round(p.x), Math.round(p.y), 2, 1, lit > 0.4 ? cl.lime : cl.light);
    } else {
      const col = lit > 0.6 ? cl.lime : lit > 0.35 ? cl.light : cl.mid;
      rect(c, Math.round(p.x), Math.round(p.y), 3, 1, col);
      rect(c, Math.round(p.x) + 1, Math.round(p.y) + 1, 2, 1, cl.deep);
    }
  }
  // sprigs poking out beyond the silhouette
  for (let i = 0; i < Math.round(size / 3); i++) {
    const x = cx - hw + r() * hw * 2;
    const y = top + r() * H * 0.8;
    if (inside(x, y) && !inside(x, y - 5)) leaf(c, x, y, -Math.PI / 2 + (r() - 0.5) * 2.4, 4 + r() * 3, 2.6, pal, 0.8);
  }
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

/** ivy hanging from a horizontal edge in curtains: dense clusters of strands that are longest in the middle of each cluster */
export function hangingIvy(c: Ctx, x0: number, x1: number, y: number, count: number, maxLen: number, seed: number) {
  const r = mulberry32(seed);
  const clusters = Math.max(1, Math.round(count / 5));
  const centres = Array.from({ length: clusters }, () => ({ x: x0 + r() * (x1 - x0), spread: 6 + r() * 12, len: 0.4 + r() * 0.6 }));
  for (let i = 0; i < count; i++) {
    const cl = centres[i % clusters];
    const off = (r() - 0.5) * 2 * cl.spread;
    const x = Math.round(Math.max(x0, Math.min(x1, cl.x + off)));
    const near = 1 - Math.abs(off) / cl.spread;
    const len = 6 + Math.round((r() * 0.4 + near * 0.6) * maxLen * cl.len);
    const ph = r() * 6;
    for (let j = 0; j < len; j++) {
      const wob = Math.round(Math.sin(j * 0.22 + ph) * 1.4);
      rect(c, x + wob, y + j, 1, 1, j % 7 === 0 ? IVY.mid : IVY.dark);
      if (j % 3 === 1) {
        rect(c, x + wob - 1, y + j, 1, 1, r() < 0.5 ? IVY.mid : IVY.dark);
        rect(c, x + wob + 1, y + j, 1, 1, r() < 0.4 ? IVY.lit : IVY.mid);
      }
    }
    rect(c, x - 1, y + len, 3, 2, IVY.lit);
    if (r() < 0.6) rect(c, x, y + len + 2, 1, 1, IVY.spark);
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
