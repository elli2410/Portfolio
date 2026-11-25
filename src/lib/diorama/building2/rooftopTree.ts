/**
 * The rooftop planter (the brown wall) and the tree it carries, rebuilt in the midnight palette.
 * Planter: dark brick in ramp-lit materials (muted red-brown with blue-grey brick variation, mortar lines, a lit
 * stone cap, damp staining), cool cyan wash from the roof sign on the right and a faint warm spill from the
 * billboard side on the left; steel pier beneath. Tree: a leaning trunk and a bent branch under a domed, layered
 * crown of stacked foliage pads (wide in the middle, trailing low on the left), the same pad technique and dark
 * green / muted-teal foliage as the lower-left tree, with the structure mostly hidden behind the leaves.
 */
import { mulberry32, type Ctx } from "../px";
import { M } from "../proto/materials";
import * as P from "../proto/parts";
import { RefBuf } from "./ref";
import { BARK, F, dot, hash, limb, pad } from "./terraceCanopy";

export function drawPlanterV2(c: Ctx) {
  const rb = new RefBuf(225, 76, 90, 32);
  const pb = rb.pb;
  const r = mulberry32(77);

  /* steel pier under the planter's right end and cross braces between the two feet */
  {
    const id = pb.newObj(true);
    rb.rect(848, 328, 92, 18, M.Metal, 0, id);
    rb.rect(848, 328, 92, 3, M.Metal, 3, id);
    rb.rect(852, 330, 4, 16, M.Metal, 2, id);
    rb.rect(932, 330, 4, 16, M.Metal, 1, id);
    rb.line(856, 332, 930, 344, M.Metal, 2, id);
    rb.line(930, 332, 858, 344, M.Metal, 2, id);
    pb.outline(id, true);
  }

  /* soil heaped in the planter */
  {
    const id = pb.newObj();
    rb.rect(730, 281, 208, 12, M.Wood, 0, id);
    rb.rect(734, 279, 196, 4, M.Wood, 1, id);
    for (let x = 736; x < 936; x += 14) rb.rect(x, 283 + (x % 3) * 2, 6, 3, M.Wood, 2, id);
  }

  /* the brown wall: dark brick, courses of 4px, mixed red-brown / blue-grey bricks, mortar, damp staining */
  {
    const id = pb.newObj(true);
    const x0 = rb.x(728), y0 = rb.y(296), w = rb.w(728, 214), h = rb.h(296, 32);
    pb.rect(x0, y0, w, h, M.Concrete, 0, id);
    for (let row = 0; row * 4 < h; row++) {
      let bx = x0 - (row % 2) * 4 - Math.floor(r() * 3);
      while (bx < x0 + w) {
        const bw = 7 + (r() < 0.2 ? 1 : 0);
        const kind = r();
        const mat = kind < 0.9 ? M.Brick : M.Concrete;
        const t = 1 + (r() < 0.35 ? 1 : 0) + (kind > 0.93 ? 1 : 0) - (r() < 0.15 ? 1 : 0);
        for (let j = 0; j < 3; j++) for (let i = 0; i < bw - 1; i++) {
          const px = bx + i, py = y0 + row * 4 + j;
          if (px < x0 || px >= x0 + w || py >= y0 + h) continue;
          pb.set(px, py, mat, Math.max(0, t + (j === 0 ? 1 : j === 2 ? -1 : 0)), id);
        }
        bx += bw;
      }
    }
    // chipped bricks and spalls
    for (let k = 0; k < 10; k++) pb.set(x0 + Math.floor(r() * w), y0 + Math.floor(r() * h), M.Concrete, 0, id);
    pb.outline(id, true);
    pb.shadow(x0, y0, w, h, -1);
    pb.shadow(x0, y0, w, 4, -1); // under the cap
    P.waterStains(pb, x0, y0, w, h, 31, [M.Concrete, M.Brick]);
    pb.shadow(rb.x(728), rb.y(328), rb.w(728, 214), 3, -1); // contact shadow on the deck
  }
  /* stone cap, lit top edge */
  {
    const id = pb.newObj(true);
    rb.rect(722, 291, 226, 7, M.Brick, 2, id);
    rb.rect(722, 291, 226, 2, M.Brick, 4, id);
    rb.rect(722, 297, 226, 2, M.Concrete, 0, id);
    pb.outline(id, true);
  }

  rb.render(c, [
    rb.light(940, 312, 60, 0.5, "cool", { rw: 10, rh: 40 }), // cyan roof sign
    rb.light(835, 292, 200, 0.18, "cool", { rw: 210, rh: 2, sy: 0.8 }), // city glow from above
    rb.light(730, 312, 60, 0.4, "warm", { rw: 6, rh: 30 }), // billboard side spill
    rb.light(728, 296, 220, 0.37, "warm", { rw: 214, rh: 32 }), // dim rusty warm wash so the brick stays brown, fading toward the cyan sign
  ]);

  /* damp moss along the cap and soil edge (dark green, a few teal) */
  for (let x = 233; x < 305; x += 2) {
    const hh = hash(x, 4, 5);
    if (hh > 0.45) dot(c, x, 84, hh > 0.9 ? F.tl : hh > 0.7 ? F.mid2 : F.mid);
    if (hh > 0.8) dot(c, x, 83, F.d2);
  }
}

export function drawRooftopTree(c: Ctx) {
  /* tree footing: root flare on the soil */
  const BX = 286;
  dot(c, BX - 9, 83, BARK.deep, 20, 2);
  limb(c, BX - 2, 80, BX - 9, 84, 3, 1, 0);
  limb(c, BX + 2, 80, BX + 9, 84, 3, 1, 0);

  /* trunk leans right as it rises, tapering; a bent branch reaches under the crown on the right */
  const trunk = (yTop: number, yBot: number) => {
    for (let y = yBot; y >= yTop; y--) {
      const t = (84 - y) / 26;
      const cx = BX + Math.sin(t * 2.6) * 4 + t * 3;
      const w = Math.round(9 - t * 4);
      dot(c, cx - w / 2, y, BARK.dark, w, 1);
      dot(c, cx - w / 2, y, BARK.mid, 3, 1);
      dot(c, cx - w / 2, y, BARK.lit, 1, hash(0, y, 14) > 0.5 ? 1 : 0);
      dot(c, cx + w / 2 - 2, y, BARK.deep, 2, 1);
      if (hash(1, y, 16) > 0.7) dot(c, cx - 1, y, BARK.deep);
    }
  };
  trunk(58, 83);
  limb(c, 292, 69, 311, 65, 5, 3, -2); // right bend, visible under the crown
  limb(c, 288, 72, 262, 66, 4, 2, 2); // left limb, mostly behind the trailing pads
  limb(c, 291, 62, 296, 48, 4, 2, 0);

  /* domed crown of layered pads, widest in the middle, trailing low to the left, back to front */
  pad(c, 297, 331, 45, 10, 111, 0.15);
  pad(c, 281, 343, 54, 10, 123, 0.28);
  pad(c, 266, 348, 63, 11, 137, 0.18);
  pad(c, 257, 296, 71, 9, 149, 0.3);
  pad(c, 262, 283, 78, 8, 163, 0.22);
  /* a tuft wraps the trunk where the left limb leaves it */
  pad(c, 277, 292, 74, 5, 181, 0.2);
}
