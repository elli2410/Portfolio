/**
 * Floor 2 of the main building (the level above the ground-floor shop): striped awning, the diagonal
 * staircase, the lit bar window, the glass door, the louvred wood panel, the lit-brick side panel, and the
 * second balcony + fascia band that connect it to the ground-floor sign below.
 * Layout follows the original (buildingArt.ts "floor 2" + "second balcony + roof bands") element for element.
 * Buffer origin = building art px (191, 213).
 */
import { GLOW, M } from "../proto/materials";
import { PixelBuffer, type Light } from "../proto/rampBuffer";
import * as P from "../proto/parts";
import * as G from "./groundParts";
import * as S from "./structureParts";

export const F2 = { x0: 191, y0: 213, w: 177, h: 97 };

const WIN = { x: 61, y: 31, w: 70, h: 39 };
const INT = { x: WIN.x + 3, y: WIN.y + 3, w: WIN.w - 6, h: WIN.h - 6 };
const DOOR = { x: 140, y: 28, w: 23, h: 42 };
const SLAB2 = 70;

export const F2_LIGHTS: Light[] = [
  /* bar window: the hanging bar lamp lights the room (aimed down) and the underside of the awning */
  { x: 99, y: 28, r: 12, i: 1.0, kind: "warm", rect: { w: 19, h: 2 }, sy: 1.5, dir: [0, 1], cone: 1.6, floor: 0.12, clip: INT },
  { x: 99, y: 24, r: 9, i: 0.5, kind: "warm", rect: { w: 19, h: 4 } },
  /* cool LED strip under the left shelf: a dim cyan pocket so the room is not one colour */
  { x: 66, y: 41, r: 9, i: 0.55, kind: "cool", rect: { w: 17, h: 2 }, clip: INT },
  /* the awning is lit from above and below by the street lights and the bar lamp */
  { x: 100, y: 3, r: 20, i: 0.46, kind: "warm", rect: { w: 40, h: 10 }, sy: 1.0 },
  /* the glowing monitor figure (cool) and the amber lamp on the counter */
  { x: 84, y: 50, r: 9, i: 0.85, kind: "cool", rect: { w: 8, h: 9 }, clip: INT },
  { x: 102, y: 53, r: 6, i: 0.55, kind: "warm", rect: { w: 8, h: 5 }, clip: INT },
  /* window spill onto frame, wood panel, balcony rail and stair */
  { x: INT.x, y: INT.y, r: 9, i: 0.2, kind: "warm", rect: { w: INT.w, h: INT.h }, sy: 1.2 },
  /* door glass: cool light from the hallway */
  { x: 144, y: 40, r: 8, i: 0.6, kind: "cool", rect: { w: 7, h: 14 }, clip: { x: 143, y: 31, w: 17, h: 39 } },
  /* the lit-brick panel: an amber tube down its left edge */
  { x: 163, y: 30, r: 7, i: 0.8, kind: "warm", rect: { w: 1, h: 57 }, clip: { x: 146, y: 28, w: 20, h: 60 } },
  /* small stair-side window: cool lamp inside */
  { x: 12, y: 49, r: 7, i: 0.6, kind: "cool", rect: { w: 15, h: 15 } },
  /* fascia neon strip warms the rail above it a little */
  { x: 0, y: 88, r: 7, i: 0.4, kind: "warm", rect: { w: 166, h: 2 }, sy: 1.2 },
];

export function drawFloor2(c: CanvasRenderingContext2D) {
  const pb = new PixelBuffer(F2.w, F2.h);

  /* ---- walls: siding everywhere, a dark stair void behind the staircase ---- */
  G.siding(pb, 0, 3, 166, SLAB2 - 3, 22);
  const vd = pb.newObj();
  pb.rect(33, 14, 49, SLAB2 - 14, M.Concrete, 0, vd);
  for (let y = 18; y < SLAB2; y += 5) pb.rect(33, y, 49, 1, M.Concrete, 1, vd);
  pb.shadow(33, 14, 49, 3, -1);
  pb.rect(33, 14, 1, SLAB2 - 14, M.Concrete, 2, vd);
  pb.shadow(0, 3, 166, 4, -1); // shadow under the balcony slab above

  /* ---- slab of the balcony above (the structure floors 1/2 share) ---- */
  S.slab(pb, 0, 0, 166, 3, 41);

  /* ---- louvred wood panel between window and door ---- */
  S.woodSlats(pb, 131, 7, 9, SLAB2 - 7);

  /* ---- small stair-side window ---- */
  S.smallWindow(pb, 12, 49, 15, 15, "#356f88", "#6fb2c6");

  /* ---- the bar window ---- */
  const ix = INT.x, iy = INT.y, iw = INT.w, ih = INT.h;
  const room = pb.newObj();
  pb.rect(ix, iy, iw, ih, M.Plaster, 1, room);
  for (let x = ix; x < ix + iw; x += 4) pb.rect(x, iy + 3, 1, ih - 3, M.Plaster, 2, room); // back-wall panels
  pb.rect(ix, iy, iw, 3, M.Wood, 0, room); // ceiling
  pb.rect(ix + 44, iy + 3, 2, ih - 3, M.Wood, 3, room); // beam
  pb.rect(ix, iy + 19, iw, 1, M.Wood, 3, room); // picture rail
  P.shelf(pb, 66, 46, 17, 51);
  P.shelf(pb, 112, 46, 15, 52);
  P.shelf(pb, 66, 40, 17, 53);
  pb.glowRect(66, 41, 17, 1, GLOW.cyan); // LED strip under the upper shelf
  pb.glowRect(114, 36, 11, 5, "#134a62"); // dim blue wall screen top right
  pb.glowRect(114, 36, 11, 1, GLOW.cyanDeep);
  // glowing monitor with a figure silhouette
  const mon = pb.newObj(true);
  pb.rect(84, 50, 8, 9, M.Metal, 2, mon);
  pb.glowRect(85, 51, 6, 7, "#1a6a88");
  pb.glowRect(85, 51, 6, 1, GLOW.cyan);
  pb.glowRect(87, 52, 2, 2, GLOW.white); // head
  pb.glowRect(86, 54, 4, 3, "#9fe8f4"); // shoulders
  pb.outline(mon);
  // amber lamp box on the counter
  const am = pb.newObj(true);
  pb.rect(102, 53, 8, 5, M.Metal, 3, am);
  pb.glowRect(103, 54, 6, 3, GLOW.amberDeep);
  pb.glowRect(103, 54, 6, 1, GLOW.amber);
  pb.outline(am);
  // cups and a plant on the right of the counter
  for (let k = 0; k < 2; k++) {
    const cup = pb.newObj(true);
    pb.rect(115 + k * 4, 56, 3, 3, M.Concrete, 6, cup);
    pb.outline(cup);
  }
  const pl = pb.newObj(true);
  pb.rect(122, 55, 4, 4, M.Rust, 3, pl);
  for (const [dx, dy] of [[0, -5], [1, -7], [2, -5], [3, -6]]) pb.rect(122 + dx, 55 + dy, 1, 3, M.Cloth, 5, pl);
  pb.outline(pl);
  // counter: lit top, dark front with slits
  P.counter(pb, ix, 59, iw, 9);
  pb.shadow(ix, iy, 4, ih, -1);
  pb.shadow(ix + iw - 5, iy, 5, ih, -1);
  P.glassStreaks(pb, ix, iy, iw, ih - 8, 61);
  P.windowFrame(pb, WIN.x, WIN.y, WIN.w, WIN.h, [45]);
  pb.shadow(WIN.x, WIN.y, WIN.w, 3, -1);

  /* ---- the building's long vertical riser: it runs BEHIND the door, as in the original ---- */
  P.pipe(pb, 157, 3, SLAB2 - 3, true, 3);

  /* ---- door: gold-trimmed frame, glass leaf with a lit hallway panel ---- */
  const dr = pb.newObj(true);
  pb.rect(DOOR.x, DOOR.y, DOOR.w, DOOR.h, M.Metal, 4, dr);
  pb.rect(DOOR.x, DOOR.y, DOOR.w, 1, M.Metal, 6, dr);
  pb.rect(DOOR.x + 3, DOOR.y + 3, DOOR.w - 6, DOOR.h - 3, M.Glass, 1, dr);
  pb.glowRect(DOOR.x + 2, DOOR.y + 2, DOOR.w - 4, 1, GLOW.amberDeep); // amber trim inside the frame
  pb.glowRect(DOOR.x + 2, DOOR.y + 2, 1, DOOR.h - 2, GLOW.amberDeep);
  pb.glowRect(DOOR.x + DOOR.w - 3, DOOR.y + 2, 1, DOOR.h - 2, GLOW.amberDeep);
  pb.glowRect(DOOR.x + 6, 40, 7, 14, "#bfe6ee"); // lit hallway panel
  pb.glowRect(DOOR.x + 6, 40, 7, 1, GLOW.white);
  for (let j = 43; j < 54; j += 3) pb.glowRect(DOOR.x + 6, j, 7, 1, "#8cc8dc");
  pb.rect(DOOR.x + 14, 50, 1, 4, M.Metal, 6, dr);
  pb.outline(dr);
  pb.shadow(DOOR.x + 3, DOOR.y + 3, DOOR.w - 6, 4, -1);

  /* ---- lit-brick side panel with an amber tube on its edge ---- */
  const lvc = pb.newObj(true);
  pb.rect(163, 30, 14, 57, M.Metal, 1, lvc);
  pb.outline(lvc, true);
  {
    const tones = ["#b8843a", "#8a5c24", "#c8984a", "#7a5020", "#a87430"];
    let k = 0;
    for (let y = 32; y < 85; y += 3) {
      pb.glowRect(165, y, 11, 1, tones[(k * 3 + (k >> 1)) % tones.length]); // slat, brightness varies slat to slat
      pb.glowRect(165, y + 1, 11, 1, k % 4 === 0 ? "#d8b068" : "#5a3a16"); // lit lip or shadow
      pb.glowRect(165, y + 2, 11, 1, "#20140a"); // dark gap
      k++;
    }
  }
  pb.glowRect(163, 30, 1, 57, GLOW.amber);
  pb.shadow(163, 30, 14, 3, -1);

  /* ---- awning: orange and amber-wood stripes, scalloped, dark underside ---- */
  S.awning(pb, 86, 3, 80, 18, 7, M.Rust, M.Wood);

  /* ---- hanging bar lamp with its long amber tube, under the awning ---- */
  const bl = pb.newObj(true);
  pb.rect(100, 24, 1, 2, M.Outline, 0, bl);
  pb.rect(117, 24, 1, 2, M.Outline, 0, bl);
  pb.rect(99, 25, 19, 2, M.Metal, 4, bl);
  pb.rect(99, 25, 19, 1, M.Metal, 6, bl);
  pb.glowRect(100, 27, 17, 1, GLOW.amberCore);
  pb.glowRect(99, 27, 1, 1, GLOW.amber);
  pb.glowRect(117, 27, 1, 1, GLOW.amber);
  pb.outline(bl, true);
  pb.glowRect(107, 28, 1, 24, GLOW.amberCore);
  pb.glowRect(108, 28, 1, 24, "#e8a040");
  pb.rect(104, 52, 8, 2, M.Metal, 4, bl);
  pb.glowRect(105, 54, 6, 1, GLOW.amber);

  /* ---- second balcony: slab, railing, fascia band with a neon edge (the join to the ground-floor sign) ---- */
  S.slab(pb, 0, SLAB2, 166, 3, 42);
  S.balconyRail(pb, 1, SLAB2 + 4, 164, 13, 44);
  S.roofBand(pb, 0, 87, 166, 10, GLOW.orange, GLOW.amber);

  /* ---- staircase over everything: climbs from the fascia band up to the awning ---- */
  S.stairs(pb, 29, 93, 18, 3.17, 4.67, 13, [85, 4]);

  /* ---- weathering ---- */
  P.waterStains(pb, 0, 3, 166, 67, 33);
  P.ageMetal(pb, 0, 0, 177, 86, 34, 0.18);
  P.ageMetal(pb, 155, 3, 6, SLAB2 - 3, 41, 0.7); // the vertical pipe
  P.ageMetal(pb, WIN.x, WIN.y, WIN.w, WIN.h, 35, 0.25);

  c.save();
  c.translate(F2.x0, F2.y0);
  pb.render(c, F2_LIGHTS);
  c.restore();
}
