/**
 * The stepped terrace with its TIERED TREE (lower-left). A real tree stands on the lowest terrace: a trunk with
 * roots, branches that fork up through the gaps between the foliage tiers, and four wide, layered canopy pads
 * (one per terrace step, widening towards the street) built from clumped leaf masses that are lit from the top
 * and darker underneath. Same footprint and tier positions as the original canopy. The stone terraces are
 * rendered with the ramp pipeline; foliage is dark green with sparse muted-teal highlights.
 * No vines, hanging strands or shrub rows.
 */
import { mulberry32, type Ctx } from "../px";
import { M } from "../proto/materials";
import * as P from "../proto/parts";
import { RefBuf } from "./ref";
import { legacyR } from "./legacy";

export const F = {
  deep: "#0c2422", d2: "#14352d", mid: "#1e4837", mid2: "#2a5c40", light: "#42804a", lime: "#6c9c4e", hi: "#a2be5a",
  tl: "#2c7a6c", th: "#5cb8a0",
};
export const BARK = { deep: "#140c0c", dark: "#281a16", mid: "#3e2620", lit: "#5e3a2a", hi: "#7a4c34" };

export function dot(c: Ctx, x: number, y: number, col: string, w = 1, h = 1) {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
export function hash(x: number, y: number, s: number) {
  const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
}

/** a tapered bark stroke from (x0,y0) to (x1,y1) */
export function limb(c: Ctx, x0: number, y0: number, x1: number, y1: number, w0: number, w1: number, curve = 0) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * curve;
    const y = y0 + (y1 - y0) * t;
    const w = Math.max(1, Math.round(w0 + (w1 - w0) * t));
    dot(c, x - w / 2, y, BARK.mid, w, 1);
    dot(c, x - w / 2, y, BARK.lit, 1, 1);
    dot(c, x + w / 2 - 1, y, BARK.dark, 1, 1);
    if (hash(i, Math.round(y), 3) > 0.8) dot(c, x - w / 2 + 1, y, BARK.dark);
  }
}

/** one canopy tier: a wide pad of clumped leaf masses, top-lit, dark underside; teal highlights on some clumps */
export function pad(c: Ctx, x0: number, x1: number, bottom: number, thick: number, seed: number, tealChance: number) {
  const r = mulberry32(seed);
  const W = Math.ceil(x1 - x0) + 16, H = thick + 12;
  const ox = Math.floor(x0) - 8, oy = bottom - thick - 8;
  const mask = new Uint8Array(W * H);
  const mid = (x0 + x1) / 2, half = (x1 - x0) / 2;
  for (let bx = x0 - 2; bx <= x1 + 2; bx += 3.2 + r() * 2) {
    const dome = 1 - Math.pow(Math.abs(bx - mid) / half, 2.2);
    const rx = 3.5 + r() * 3.5;
    const ry = (thick * 0.42) * (0.55 + 0.45 * dome) + r() * 1.5;
    const by = bottom - ry - r() * 1.2 - dome * thick * 0.18;
    for (let y = Math.floor(by - ry); y <= Math.ceil(by + ry); y++) for (let x = Math.floor(bx - rx); x <= Math.ceil(bx + rx); x++) {
      const dx = (x - bx) / rx, dy = (y - by) / ry;
      if (dx * dx + dy * dy <= 1) {
        const k = (y - oy) * W + (x - ox);
        if (k >= 0 && k < mask.length && y <= bottom) mask[k] = 1;
      }
    }
  }
  // flat-ish ragged underside
  for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (hash(x, 1, seed) > 0.55) {
    const k = (bottom + 1 - oy) * W + (x - ox);
    if (mask[k - W]) mask[k] = 1;
  }
  const at = (x: number, y: number) => (x < ox || y < oy || x >= ox + W || y >= oy + H ? 0 : mask[(y - oy) * W + (x - ox)]);
  // soft cast shadow under the pad
  for (let x = Math.floor(x0) + 1; x < x1 - 1; x++) {
    let yb = -1;
    for (let y = oy + H - 1; y >= oy; y--) if (at(x, y)) { yb = y; break; }
    if (yb >= 0) { c.fillStyle = "rgba(4,10,16,0.55)"; c.fillRect(x, yb + 1, 1, 2); }
  }
  for (let y = oy; y < oy + H; y++) for (let x = ox; x < ox + W; x++) {
    if (!at(x, y)) continue;
    let du = 0;
    while (du < 7 && at(x, y - du - 1)) du++;
    let dl = 0;
    while (dl < 4 && at(x - dl - 1, y)) dl++;
    const rel = (y - (bottom - thick)) / thick;
    const cell = hash(x >> 1, y >> 1, seed);
    const speck = hash(x, y, seed + 7);
    let col: string;
    if (du === 0) col = dl === 0 ? F.light : cell > 0.45 ? F.lime : F.light;
    else if (du === 1) col = cell > 0.6 ? F.light : F.mid2;
    else if (du <= 3) col = cell > 0.7 ? F.light : cell < 0.25 ? F.mid : F.mid2;
    else col = cell > 0.8 ? F.mid2 : F.mid;
    if (rel > 0.55) col = cell > 0.85 ? F.mid : rel > 0.8 ? F.deep : F.d2;
    // gold-lime highlights on the sunniest top-left edges of some clumps, teal on others
    if (du === 0 && dl <= 1 && speck > 0.5) col = hash(Math.floor(x / 9), 5, seed) < tealChance ? F.th : F.hi;
    else if (du === 1 && speck > 0.82) col = hash(Math.floor(x / 9), 5, seed) < tealChance ? F.tl : F.lime;
    // leaf-clump texture: dark notches between clumps
    if (!(du === 0) && speck < 0.07 && rel < 0.7) col = F.d2;
    dot(c, x, y, col);
  }
  // a few loose leaf pixels breaking the top silhouette
  for (let x = Math.floor(x0); x < x1; x += 3) if (r() < 0.35) {
    let yt = -1;
    for (let y = oy; y < oy + H; y++) if (at(x, y)) { yt = y; break; }
    if (yt > 0) dot(c, x + (r() < 0.5 ? 1 : 0), yt - 1, r() < tealChance ? F.tl : F.lime);
  }
}

export function drawTerraceCanopy(c: Ctx) {
  const terr: Array<[number, number, number]> = [
    [338, 448, 506],
    [282, 430, 538],
    [230, 392, 570],
    [180, 350, 602],
  ];
  /* ---- stone terraces: retaining wall, riser with a lit lip and a shadow underneath (ramp pipeline) ---- */
  terr.forEach(([x0, x1, ly], si) => {
    const rb = new RefBuf(Math.round((x0 - 30) / 3) - 2, Math.round((ly - 40) / 3) - 2, Math.round((x1 - x0) / 3) + 4, Math.round((626 - ly) / 3) + 12);
    const pb = rb.pb;
    const wall = pb.newObj();
    rb.rect(x0, ly + 16, x1 - x0, 626 - (ly + 16), M.Concrete, 0, wall);
    const rise = pb.newObj(true);
    P.brickWall(pb, rb.x(x0), rb.y(ly + 2), rb.w(x0, x1 - x0), rb.h(ly + 2, 13), 600 + si);
    rb.rect(x0, ly, x1 - x0, 3, M.Concrete, 5, rise);
    rb.rect(x0, ly + 13, x1 - x0, 3, M.Concrete, 1, rise);
    rb.shadow(x0, ly + 16, x1 - x0, 8, -1);
    rb.render(c, [
      rb.light(x0 + (x1 - x0) / 2, ly, 90, 0.5, "cool", { rw: 1, rh: 16, sy: 0.8 }),
      rb.light(x0 + 8, ly - 4, 55, 0.5, "warm"),
    ]);
  });

  /* ---- the tree: structure sits UNDER the foliage; only the base of the trunk stays in view ---- */
  const BX = 95;
  const trunk = (yTop: number, yBot: number) => {
    for (let y = yBot; y >= yTop; y--) {
      const t = (194 - y) / 40;
      const cx = BX + (194 - y) * 0.2 + Math.sin(t * 5) * 0.8;
      const w = Math.round(7 - t * 3);
      dot(c, cx - w / 2, y, BARK.dark, w, 1);
      dot(c, cx - w / 2, y, BARK.mid, 2, 1);
      dot(c, cx - w / 2, y, BARK.lit, 1, hash(0, y, 4) > 0.65 ? 1 : 0);
      dot(c, cx + w / 2 - 2, y, BARK.deep, 2, 1);
      if (hash(1, y, 6) > 0.72) dot(c, cx - 1, y, BARK.deep);
    }
  };
  // behind the foliage: full trunk and short, dark branches that disappear into the tiers
  trunk(156, 194);
  limb(c, BX + 3, 186, 118, 172, 4, 3, -2);
  limb(c, BX + 5, 176, 124, 160, 3, 2, -2);
  limb(c, BX - 2, 187, 70, 184, 4, 2, 2);
  limb(c, BX - 2, 178, 76, 174, 3, 2, 2);

  /* ---- canopy tiers, top (back) to bottom (front), same extents as the original plates ---- */
  pad(c, 103, 147, 157, 10, 11, 0.12);
  pad(c, 85, 148, 168, 10, 23, 0.3);
  pad(c, 63, 138, 179, 10, 37, 0.15);
  pad(c, 48, 131, 189, 10, 53, 0.3);

  /* in front: soil, roots and the lower trunk, so the base reads as a real tree */
  dot(c, BX - 12, 192, F.deep, 26, 3);
  dot(c, BX - 9, 191, F.d2, 20, 1);
  for (let x = BX - 10; x < BX + 10; x += 2) if (hash(x, 9, 2) > 0.5) dot(c, x, 190, F.mid);
  limb(c, BX - 3, 188, BX - 10, 194, 3, 1, 0);
  limb(c, BX + 3, 188, BX + 10, 194, 3, 1, 0);
  trunk(186, 194);
  // tufts of foliage wrapping the trunk at the forks
  pad(c, BX + 4, BX + 20, 181, 6, 81, 0.2);
  pad(c, BX - 18, BX - 3, 171, 6, 91, 0.3);
  pad(c, BX + 8, BX + 26, 160, 6, 97, 0.15);
  pad(c, BX - 14, BX + 2, 181, 5, 103, 0.25);

  // small warm lanterns tucked into the tiers (soft amber)
  for (const [lx, ly] of [[236, 566], [320, 534], [404, 502]] as const) {
    legacyR(c, lx, ly, 5, 5, "#b87a34");
    legacyR(c, lx, ly, 5, 2, "#e8b868");
  }
}
