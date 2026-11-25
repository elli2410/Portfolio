/**
 * The street tree: a thick trunk with real branches, and a canopy built from
 * many small irregular leaf masses in three depth layers (back, middle, front)
 * so it reads as natural, uneven foliage rather than round blobs.
 * Trunk and the canopy layers are separate canvases so the canopy can sway
 * without touching the trunk. All positions are in the tree canvas (TREE_W x TREE_H).
 */
import { mulberry32, rect, type Ctx } from "../px";
import { hash } from "./util";

export const TREE_W = 440;
export const TREE_H = 480;
/** trunk base centre inside the canvas */
/** the canopy sits this far below where it was first designed, so a short, thick trunk carries it */
export const CANOPY_DROP = 140;
export const TREE_BASE = { x: 228, y: 462 };

type Pal = { hi: string; lime: string; light: string; mid: string; deep: string };
const PAL_FRONT: Pal = { hi: "#cde04e", lime: "#92c03e", light: "#4ea03e", mid: "#237a3c", deep: "#0f4a38" };
const PAL_MID: Pal = { hi: "#b6d84a", lime: "#78b43c", light: "#3c9040", mid: "#1b6a3a", deep: "#0c3e34" };
const PAL_BACK: Pal = { hi: "#6aa844", lime: "#3e8a40", light: "#26703c", mid: "#14502f", deep: "#0a3028" };

function vnoise(x: number, y: number, seed: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const tx = x - ix;
  const ty = y - iy;
  const u = tx * tx * (3 - 2 * tx);
  const v = ty * ty * (3 - 2 * ty);
  const a = hash(ix + seed, iy);
  const b = hash(ix + 1 + seed, iy);
  const c0 = hash(ix + seed, iy + 1);
  const d = hash(ix + 1 + seed, iy + 1);
  return a + (b - a) * u + (c0 - a) * v + (a - b - c0 + d) * u * v;
}

/** one irregular leaf mass, lit from above */
function mass(c: Ctx, cx: number, cy: number, rx: number, ry: number, seed: number, pal: Pal) {
  for (let y = Math.floor(cy - ry - 4); y <= Math.ceil(cy + ry + 4); y++) {
    for (let x = Math.floor(cx - rx - 5); x <= Math.ceil(cx + rx + 5); x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const wob = (vnoise(x * 0.35, y * 0.45, seed) - 0.5) * 0.9 + (vnoise(x * 0.9, y * 0.9, seed + 5) - 0.5) * 0.5;
      const q = dx * dx + dy * dy + wob;
      if (q > 1) continue;
      const depth = (dy + 1) / 2 + (vnoise(x * 0.5, y * 0.6, seed + 9) - 0.5) * 0.35;
      const col = depth < 0.2 ? pal.hi : depth < 0.4 ? pal.lime : depth < 0.62 ? pal.light : depth < 0.82 ? pal.mid : pal.deep;
      rect(c, x, y, 1, 1, col);
    }
  }
}

/** inside the overall canopy envelope? (a few overlapping ellipses with a ragged edge) */
function inEnvelope(x: number, y: number) {
  const parts: Array<[number, number, number, number]> = [
    [232, 112, 168, 92],
    [118, 160, 96, 58],
    [350, 150, 92, 66],
    [236, 60, 108, 50],
    [60, 196, 50, 30],
    [392, 196, 44, 40],
  ];
  for (const [cx, cy, rx, ry] of parts) {
    const dx = (x - cx) / rx;
    const dy = (y - cy) / ry;
    if (dx * dx + dy * dy < 1) return true;
  }
  return false;
}

/** layer 0 = back (dark, mostly behind the trunk), 1 = middle, 2 = front (lit, outermost) */
export function drawTreeCanopy(c: Ctx, layer: 0 | 1 | 2) {
  c.save();
  c.translate(0, CANOPY_DROP);
  const r = mulberry32(500 + layer * 77);
  const pal = layer === 0 ? PAL_BACK : layer === 1 ? PAL_MID : PAL_FRONT;
  const n = layer === 0 ? 95 : layer === 1 ? 150 : 130;
  const placed: Array<[number, number, number, number]> = [];
  let tries = 0;
  while (placed.length < n && tries < 4000) {
    tries++;
    const x = 40 + r() * 360;
    const y = 12 + r() * 230;
    if (!inEnvelope(x, y)) continue;
    // sky gaps: holes in the foliage so light shows through
    if (layer !== 0 && vnoise(x * 0.04, y * 0.05, 40 + layer) > 0.72) continue;
    // front layer favours the outer, upper edge of the canopy
    if (layer === 2 && inEnvelope(x, y + 22) && inEnvelope(x - 20, y) && inEnvelope(x + 20, y) && r() < 0.62) continue;
    const rx = (layer === 0 ? 14 : layer === 1 ? 11 : 9) + r() * 10;
    const ry = rx * (0.42 + r() * 0.22);
    placed.push([x, y, rx, ry]);
  }
  // paint top-down so lower masses overlap the shadow of those above
  placed.sort((a, b) => a[1] - b[1]);
  placed.forEach(([x, y, rx, ry], i) => mass(c, x, y, rx, ry, 900 + layer * 400 + i * 13, pal));
  // leaf sprigs: small diagonal pairs breaking the silhouette
  if (layer === 2) {
    for (let i = 0; i < 90; i++) {
      const x = Math.floor(40 + r() * 360);
      const y = Math.floor(12 + r() * 230);
      if (inEnvelope(x, y) && !inEnvelope(x, y - 14)) {
        rect(c, x, y, 3, 1, pal.hi);
        rect(c, x + 2, y - 1, 2, 1, pal.lime);
        rect(c, x + 1, y + 1, 2, 1, pal.light);
      }
    }
  }
  // dangling ivy / vine strings from the lowest edge
  if (layer === 1) {
    for (let i = 0; i < 18; i++) {
      const x = Math.floor(70 + r() * 300);
      let y = 0;
      for (let t = 0; t < 120; t++) if (inEnvelope(x, t * 2)) y = t * 2;
      const len = 12 + Math.floor(r() * 40);
      for (let j = 0; j < len; j++) rect(c, x + Math.round(Math.sin(j * 0.3 + i) * 1.4), y + j, 1, 1, j % 5 ? PAL_MID.mid : PAL_MID.light);
      rect(c, x - 1, y + len, 3, 2, PAL_MID.lime);
    }
  }
  c.restore();
}

function thick(c: Ctx, pts: Array<[number, number]>, w0: number, w1: number) {
  const segs = pts.length - 1;
  let total = 0;
  for (let i = 0; i < segs; i++) total += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
  let acc = 0;
  for (let i = 0; i < segs; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const len = Math.hypot(x1 - x0, y1 - y0);
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const w = Math.max(2, Math.round(w0 + (w1 - w0) * ((acc + s) / total)));
      const x = Math.round(x0 + (x1 - x0) * t);
      const y = Math.round(y0 + (y1 - y0) * t);
      rect(c, x - Math.floor(w / 2), y, w, 2, "#3a2a2c");
      rect(c, x - Math.floor(w / 2), y, Math.max(1, Math.floor(w / 4)), 2, "#7a5a44");
      rect(c, x + Math.floor(w / 2) - 1, y, 1, 2, "#1a1018");
    }
    acc += len;
  }
}

/** short, thick old trunk with buttress roots, then limbs fanning into the canopy */
export function drawTreeTrunk(c: Ctx) {
  const { x: bx, y: by } = TREE_BASE;
  thick(c, [[bx, by], [bx - 3, 430], [bx + 2, 400], [bx - 1, 372], [bx + 2, 352]], 56, 34);
  thick(c, [[bx - 22, by], [bx - 50, by - 2], [bx - 80, by - 8]], 14, 3);
  thick(c, [[bx + 22, by], [bx + 52, by - 1], [bx + 84, by - 8]], 14, 3);
  thick(c, [[bx - 18, by - 20], [bx - 40, by - 24], [bx - 62, by - 34]], 8, 2);
  // limbs into the canopy
  c.save();
  c.translate(0, CANOPY_DROP);
  thick(c, [[bx + 2, 230], [bx - 30, 196], [bx - 70, 168], [bx - 108, 150]], 20, 5);
  thick(c, [[bx + 2, 226], [bx + 36, 192], [bx + 82, 170], [bx + 124, 156]], 20, 5);
  thick(c, [[bx + 2, 222], [bx + 4, 180], [bx - 4, 140], [bx + 6, 100]], 16, 4);
  thick(c, [[bx - 30, 196], [bx - 44, 170], [bx - 40, 140]], 8, 3);
  thick(c, [[bx + 36, 192], [bx + 50, 168], [bx + 70, 146]], 8, 3);
  thick(c, [[bx - 70, 168], [bx - 92, 186], [bx - 112, 204]], 6, 2);
  c.restore();
  const r = mulberry32(61);
  for (let i = 0; i < 90; i++) {
    const y = 356 + Math.floor(r() * (by - 358));
    const x = bx - 24 + Math.floor(r() * 48);
    rect(c, x, y, 1, 3 + Math.floor(r() * 8), r() < 0.5 ? "#2a1c20" : "#9a7050");
  }
  // lit side
  for (let y = 360; y < by; y += 2) rect(c, bx - 27 + ((y >> 3) & 1), y, 3, 2, "#c89a58");
}
