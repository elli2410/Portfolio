/**
 * Floor 3 (the top floor of the main building): roof ledge, white AC, louvre block, segmented sign,
 * the shelf-lined window, the balcony with its planter. Layout follows the original
 * (buildingArt.ts "floor 1" + "first balcony") element for element.
 * Lighting is its own: a late-night mini-mart. The left pane is warm amber shelf light, the right pane is
 * cool-white fluorescent with a glowing fridge, the middle stays dim. Buffer origin = building art px (191, 117).
 */
import { text } from "../px";
import { GLOW, M } from "../proto/materials";
import { PixelBuffer, type Light } from "../proto/rampBuffer";
import * as P from "../proto/parts";
import * as S from "./structureParts";
import * as G from "./groundParts";

export const F3 = { x0: 191, y0: 117, w: 167, h: 99 };

const WIN = { x: 70, y: 31, w: 72, h: 44 };
const INT = { x: WIN.x + 3, y: WIN.y + 3, w: WIN.w - 6, h: WIN.h - 6 };
const BAL = 75; // balcony slab row

export const F3_LIGHTS: Light[] = [
  /* shop interior: warm lamp over the left pane, cool-white fluorescent over the right, dim in the middle */
  { x: 74, y: 37, r: 19, i: 0.78, kind: "warm", rect: { w: 17, h: 2 }, sy: 1.6, dir: [0, 1], cone: 1.1, floor: 0.2, clip: INT },
  { x: 126, y: 37, r: 14, i: 1.0, kind: "cool", rect: { w: 9, h: 2 }, sy: 1.6, dir: [0, 1], cone: 1.3, floor: 0.2, clip: INT },
  /* the glowing fridge and the small cyan "24H" sign */
  { x: 123, y: 38, r: 8, i: 0.7, kind: "cool", rect: { w: 15, h: 34 }, clip: INT },
  { x: 100, y: 38, r: 7, i: 0.5, kind: "cool", rect: { w: 11, h: 5 }, clip: INT },
  /* spill outward: warm from the left half, cool from the right half */
  { x: INT.x, y: INT.y, r: 9, i: 0.2, kind: "warm", rect: { w: 46, h: INT.h }, sy: 1.2 },
  { x: 120, y: INT.y, r: 9, i: 0.22, kind: "cool", rect: { w: 20, h: INT.h }, sy: 1.2 },
  /* the magenta sign throws a faint cool reflection on the wall around it */
  { x: 88, y: 15, r: 8, i: 0.22, kind: "cool", rect: { w: 67, h: 12 } },
  /* AC status LED and the breaker box */
  { x: 50, y: 52, r: 6, i: 0.3, kind: "cool" },
  { x: 38, y: 72, r: 6, i: 0.35, kind: "warm" },
  /* cyan neon edge along the roof ledge */
  { x: 0, y: 1, r: 6, i: 0.36, kind: "cool", rect: { w: 166, h: 1 }, sy: 1.6 },
];

export function drawFloor3(c: CanvasRenderingContext2D) {
  const pb = new PixelBuffer(F3.w, F3.h);

  /* ---- wall surface ---- */
  G.siding(pb, 0, 4, 166, BAL - 4, 31);

  /* ---- roof ledge: lit lip, cyan neon edge, dark body, a sagging cable ---- */
  const lg = pb.newObj(true);
  pb.rect(0, 0, 167, 1, M.Concrete, 6, lg);
  pb.glowRect(0, 1, 167, 1, GLOW.cyan);
  for (let x = 6; x < 167; x += 14) pb.glowRect(x, 1, 3, 1, GLOW.cyanDeep); // slightly dimmer joints in the tube
  pb.rect(0, 2, 167, 3, M.Metal, 1, lg);
  pb.shadow(0, 5, 167, 5, -1);
  P.cable(pb, 3, 4, 162, 5, 3);

  /* ---- left: louvre block, white AC with orange base, conduits ---- */
  const lv = pb.newObj(true);
  pb.rect(5, 16, 21, 27, M.Metal, 1, lv);
  for (let y = 18; y < 41; y += 3) {
    pb.rect(6, y, 19, 1, M.Metal, 3, lv);
    pb.rect(6, y + 1, 19, 1, M.Metal, 0, lv);
  }
  pb.rect(5, 16, 21, 1, M.Metal, 5, lv);
  pb.outline(lv);
  P.pipe(pb, 41, 16, 14, true, 3);
  P.pipe(pb, 41, 16, 28, false, 2);
  P.acUnit(pb, 29, 30, 25, 26, 33);
  for (let yy = 30; yy < 56; yy++) for (let xx = 29; xx < 54; xx++) {
    const k = yy * pb.w + xx;
    if (pb.mat[k] === M.Metal) pb.tone[k] = Math.min(6, pb.tone[k] + 1); // one step lighter so the AC reads as its own object
  }
  const ab = pb.newObj(true);
  pb.rect(29, 56, 25, 3, M.Paint, 4, ab);
  pb.rect(29, 56, 25, 1, M.Paint, 6, ab);
  pb.outline(ab, true);
  P.pipe(pb, 14, 63, 15, false, 2);

  /* ---- segmented sign: magenta tube frame, pale cells (the one strong magenta on the upper building) ---- */
  const sg = pb.newObj(true);
  pb.rect(88, 15, 67, 12, M.Metal, 2, sg);
  pb.glowRect(89, 16, 65, 10, GLOW.magenta);
  pb.glowRect(90, 17, 63, 8, "#14101e");
  for (let i = 0; i < 9; i++) {
    const cx = 92 + i * 7;
    pb.glowRect(cx, 18, 5, 6, i % 3 === 1 ? "#c0407a" : "#e8f0f8");
    pb.glowRect(cx, 18, 5, 1, i % 3 === 1 ? "#f090c0" : "#ffffff");
  }
  pb.outline(sg);

  /* ---- the window: a late-night mini-mart ---- */
  const ix = INT.x, iy = INT.y, iw = INT.w, ih = INT.h;
  const room = pb.newObj();
  pb.rect(ix, iy, iw, ih, M.Plaster, 1, room);
  pb.rect(ix, iy, iw, 3, M.Wood, 0, room); // ceiling
  pb.rect(ix, iy + ih - 4, iw, 4, M.Wood, 0, room); // floor strip
  // shelving: three rows across the left and centre (goods are what you see; lamps decide the colour)
  for (const [sy, sd] of [[50, 1], [59, 2], [67, 3]] as const) {
    P.shelf(pb, 76, sy, 40, 70 + sd);
  }
  // small cyan "24H" sign in the middle of the window
  P.glowFromCanvas(pb, 100, 38, 11, 5, (cc) => text(cc, 0, 0, "24H", GLOW.cyan, 1));
  // glowing fridge on the right
  P.cooler(pb, 123, 38, 15, 34, 74);
  // ceiling lamps: left warm, middle off (dark glass), right cool-white fluorescent
  const lamp = (x: number, on: string | null, edge: string | null) => {
    const l = pb.newObj(true);
    pb.rect(x, 35, 11, 2, M.Metal, 3, l);
    pb.rect(x, 35, 11, 1, M.Metal, 5, l);
    if (on) pb.glowRect(x + 1, 37, 9, 1, on);
    else pb.glowRect(x + 1, 37, 9, 1, "#2a3646");
    if (edge) {
      pb.glow(x, 37, edge);
      pb.glow(x + 10, 37, edge);
    }
    pb.outline(l, true);
  };
  lamp(77, GLOW.amberCore, GLOW.amber);
  lamp(98, null, null);
  lamp(125, GLOW.white, GLOW.cyan);
  pb.shadow(ix, iy, 4, ih, -1);
  pb.shadow(ix + iw - 4, iy, 4, ih, -1);
  P.glassStreaks(pb, ix, iy, iw, ih - 6, 81);
  P.windowFrame(pb, WIN.x, WIN.y, WIN.w, WIN.h, [49]);
  pb.shadow(WIN.x, WIN.y, WIN.w, 3, -1);

  /* ---- right column: louvre wall, bracket with a small lamp, riser pipe (hidden behind balcony rail) ---- */
  const lr = pb.newObj(true);
  for (let y = 6; y < BAL; y++) pb.rect(144, y, 12, 1, M.Metal, y % 3 === 0 ? 3 : y % 3 === 1 ? 1 : 0, lr);
  pb.rect(144, 6, 1, BAL - 6, M.Metal, 4, lr);
  pb.outline(lr, true);
  P.pipe(pb, 157, 6, 90, true, 3);
  const br = pb.newObj(true);
  pb.rect(154, 24, 6, 3, M.Metal, 4, br);
  pb.glowRect(155, 27, 2, 1, GLOW.amber);
  pb.outline(br);

  /* ---- balcony: slab, railing, clutter ---- */
  S.slab(pb, 0, BAL, 166, 4, 43);
  // breaker box (the original's red box), planter, small cabinet
  const bx = pb.newObj(true);
  pb.rect(34, 68, 17, 13, M.Paint, 3, bx);
  pb.rect(34, 68, 17, 1, M.Paint, 6, bx);
  pb.glowRect(37, 72, 11, 2, GLOW.orange);
  pb.glowRect(37, 76, 6, 1, "#c85a2a");
  pb.glow(46, 77, GLOW.cyan);
  pb.outline(bx);
  S.balconyRail(pb, 1, BAL + 5, 164, 16, 45);
  // planter box with leafy plants, in front of the rail
  const pl = pb.newObj(true);
  pb.rect(80, 88, 22, 6, M.Concrete, 3, pl);
  pb.rect(80, 88, 22, 1, M.Concrete, 6, pl);
  pb.rect(80, 93, 22, 1, M.Concrete, 1, pl);
  pb.outline(pl, true);
  for (let k = 0; k < 11; k++) {
    const lx = 81 + k * 2;
    const hgt = 4 + ((k * 7) % 4);
    pb.rect(lx, 88 - hgt, 2, hgt, M.Cloth, 3 + (k % 3), pl);
    pb.set(lx, 88 - hgt, M.Cloth, 6, pl);
  }
  const cb = pb.newObj(true);
  pb.rect(107, 89, 9, 5, M.Metal, 3, cb);
  pb.rect(107, 89, 9, 1, M.Metal, 5, cb);
  pb.outline(cb);

  /* ---- weathering ---- */
  P.waterStains(pb, 0, 4, 166, BAL - 4, 37);
  P.ageMetal(pb, 0, 0, 167, 99, 38, 0.18);
  P.ageMetal(pb, 29, 30, 25, 26, 40, 0.7); // AC unit
  P.ageMetal(pb, 39, 14, 6, 16, 41, 0.6); // pipe stub above it
  P.ageMetal(pb, 155, 6, 6, 90, 42, 0.6); // right-hand pipe
  P.ageMetal(pb, WIN.x, WIN.y, WIN.w, WIN.h, 39, 0.22);

  c.save();
  c.translate(F3.x0, F3.y0);
  pb.render(c, F3_LIGHTS);
  c.restore();
}
