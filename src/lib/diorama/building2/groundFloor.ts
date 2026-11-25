/**
 * Ground floor of the main building, rebuilt with the ramp-lighting pipeline and the parts library.
 * The layout follows the ORIGINAL building (buildingArt.ts, "floor 3 / ground level") element for element:
 * brick wing with AC + orange wall sign, the long segmented sign band, the big shop window, the red door,
 * the pink light box, the lit-brick wall with its vent cabinet and heater stack on the right.
 * Pixels the buffer does not set keep whatever was painted underneath, so it composes over the old art.
 *
 * Buffer origin = building art px (191, 309). 1 art px = 3 reference px: art = (ref - 30)/3 (x), (ref - 40)/3 (y).
 */
import { text, type Ctx } from "../px";
import { GLOW, M } from "../proto/materials";
import { PixelBuffer, type Light } from "../proto/rampBuffer";
import * as P from "../proto/parts";
import * as G from "./groundParts";

export const GF = { x0: 191, y0: 309, w: 229, h: 91 };

/* layout in buffer px (derived from the original's reference coordinates) */
const SIGN = { x: 29, y: 0, w: 135, h: 22 };
const WIN = { x: 30, y: 23, w: 74, h: 41 };
const INT = { x: WIN.x + 3, y: WIN.y + 3, w: WIN.w - 6, h: WIN.h - 6 };
const DOOR = { x: 106, y: 27, w: 26, h: 59 };
const BOX = { x: 136, y: 23, w: 21, h: 41 };
const EXT = { x: 162, y: 22, w: 67 };
const GROUND = 86;

export const GF_LIGHTS: Light[] = [
  /* shop interior: two flat pendants over the counter, the lit back window, amber-lit shelf boxes */
  { x: 62, y: 30, r: 15, i: 0.95, kind: "warm", sy: 1.35, dir: [0, 1], cone: 1.2, floor: 0.2, clip: INT },
  { x: 86, y: 30, r: 13, i: 0.72, kind: "warm", sy: 1.3, dir: [0, 1], cone: 1.2, floor: 0.2, clip: INT },
  { x: 52, y: 31, r: 11, i: 0.8, kind: "cool", rect: { w: 24, h: 20 }, clip: INT },
  { x: 34, y: 29, r: 5, i: 0.6, kind: "warm", rect: { w: 17, h: 11 }, clip: INT },
  { x: 34, y: 44, r: 5, i: 0.5, kind: "warm", rect: { w: 17, h: 11 }, clip: INT },
  /* spill from the lit window onto frame, apron and pavement */
  { x: INT.x, y: INT.y, r: 8, i: 0.2, kind: "warm", rect: { w: INT.w, h: INT.h }, sy: 0.9 },
  { x: 66, y: GROUND, r: 34, i: 0.3, kind: "warm", sy: 0.2 },
  /* door: warm hallway light through the blinds, and a pool on the step */
  { x: 119, y: GROUND, r: 14, i: 0.35, kind: "warm", sy: 0.25 },
  /* long sign: cool light onto the wall and window head; amber side bars warm the housing edge */
  { x: 32, y: 3, r: 12, i: 0.38, kind: "cool", rect: { w: 110, h: 15 }, sy: 1.0 },
  { x: 148, y: 4, r: 9, i: 0.35, kind: "warm", rect: { w: 15, h: 15 } },
  /* pink light box (cool white face) */
  { x: BOX.x + 1, y: BOX.y + 1, r: 8, i: 0.45, kind: "cool", rect: { w: BOX.w - 2, h: BOX.h - 2 } },
  /* orange wall sign on the brick wing */
  { x: 2, y: 34, r: 8, i: 0.55, kind: "warm", rect: { w: 19, h: 14 } },
  /* right: neon strip under the rail warms the top of the brick; heater stack and vent cap glow */
  { x: EXT.x, y: EXT.y, r: 12, i: 0.6, kind: "warm", rect: { w: EXT.w, h: 2 }, sy: 1.2, dir: [0, 1], cone: 1, floor: 0.85 },
  { x: 201, y: 61, r: 6, i: 0.3, kind: "warm", rect: { w: 25, h: 25 } },
  { x: 164, y: 55, r: 6, i: 0.5, kind: "cool", rect: { w: 36, h: 3 } },
  /* AC status LED */
  { x: 22, y: 17, r: 6, i: 0.3, kind: "cool" },
];

export function drawGroundFloor(c: Ctx) {
  const pb = new PixelBuffer(GF.w, GF.h);

  /* ---- wall surfaces ---- */
  G.siding(pb, 30, 22, 132, 64, 7); // behind sign / window / door / light box
  pb.shadow(30, 22, 132, 4, -1);
  P.brickWall(pb, 0, 20, 30, 66, 21); // left brick wing
  pb.rect(0, 20, 30, 1, M.Concrete, 5, 0);
  pb.shadow(0, 21, 30, 2, -1);

  /* ---- left wing: AC above the brick, orange wall sign, pipe, cables ---- */
  P.acUnit(pb, 7, 3, 17, 17, 4);
  P.pipe(pb, 26, 20, 66, true, 3);
  G.notice(pb, 2, 34, 19, 14);
  P.cable(pb, 24, 11, 32, 24, 3);
  P.vent(pb, 5, 66, 12, 8);

  /* ---- sign band: long housing, framed text panel, segmented ticker, amber side bars ---- */
  const sg = pb.newObj(true);
  pb.rect(SIGN.x, SIGN.y, SIGN.w, SIGN.h, M.Metal, 2, sg);
  pb.rect(SIGN.x, SIGN.y, SIGN.w, 1, M.Metal, 5, sg);
  pb.rect(SIGN.x + 1, SIGN.y + 1, SIGN.w - 2, SIGN.h - 2, M.Metal, 1, sg);
  // text panel, tube frame in cyan
  const fx = 32, fy = 3, fw = 112, fh = 16;
  pb.rect(fx, fy, fw, fh, M.Glass, 0, sg);
  pb.glowRect(fx, fy, fw, 1, GLOW.cyanDeep);
  pb.glowRect(fx, fy + fh - 1, fw, 1, GLOW.cyanDeep);
  pb.glowRect(fx, fy, 1, fh, GLOW.cyanDeep);
  pb.glowRect(fx + fw - 1, fy, 1, fh, GLOW.cyanDeep);
  P.glowFromCanvas(pb, fx + 5, fy + 3, 74, 11, (cc) => text(cc, 0, 0, "OPEN LATE", GLOW.white, 2));
  // kanji-style block
  P.glowFromCanvas(pb, fx + 84, fy + 4, 9, 9, (cc) => {
    cc.fillStyle = GLOW.orange;
    for (const [i, j] of [[3, 0], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [3, 3], [3, 4], [1, 5], [3, 5], [5, 5], [2, 6], [4, 6]] as const) cc.fillRect(i, j, 1, 1);
  });
  // segmented ticker at the right end of the panel (the original's cream cells)
  for (let k = 0; k < 4; k++) {
    const sx = fx + 97 + k * 4;
    pb.glowRect(sx, fy + 3, 3, fh - 6, k === 2 ? GLOW.amberDeep : k % 2 ? GLOW.cyan : GLOW.white);
    pb.glowRect(sx, fy + 3, 3, 1, k === 2 ? GLOW.amber : GLOW.white);
  }
  // amber side bars (the original's three pink panels)
  for (let j = 0; j < 3; j++) pb.glowRect(148, 4 + j * 5, 15, 3, j === 1 ? GLOW.amberDeep : GLOW.orange);
  for (let j = 0; j < 3; j++) pb.glowRect(148, 4 + j * 5, 15, 1, GLOW.amber);
  pb.outline(sg);

  /* ---- shop window ---- */
  const ix = INT.x, iy = INT.y, iw = INT.w, ih = INT.h;
  const room = pb.newObj();
  pb.rect(ix, iy, iw, ih, M.Plaster, 0, room);
  pb.rect(ix + 48, iy + 3, iw - 48, ih - 3, M.Cloth, 0, room); // a different wall panel on the right
  for (let y = iy + 3; y < iy + ih - 13; y += 5) pb.rect(ix + 48, y, iw - 48, 1, M.Cloth, 1, room);
  pb.rect(ix, iy, iw, 3, M.Wood, 1, room); // ceiling
  pb.rect(ix, iy + ih - 13, iw, 13, M.Wood, 0, room); // wainscot
  pb.rect(ix, iy + ih - 13, iw, 1, M.Wood, 3, room);
  // centre: the lit back window
  G.backWindow(pb, 52, 31, 24, 20);
  // left: two amber-lit shelf boxes over a wooden cabinet
  const cab = pb.newObj(true);
  pb.rect(ix, iy + 15, 20, ih - 15, M.Wood, 1, cab);
  pb.rect(ix, iy + 15, 20, 1, M.Wood, 4, cab);
  pb.outline(cab, true);
  for (const by of [29, 44]) {
    const bx = pb.newObj(true);
    pb.rect(34, by, 17, 11, M.Wood, 3, bx);
    pb.rect(35, by + 1, 15, 9, M.Wood, 0, bx);
    pb.outline(bx);
    P.shelf(pb, 35, by + 8, 15, 31 + by);
  }
  // pendants
  G.lampDisc(pb, 62, iy + 3);
  G.lampDisc(pb, 86, iy + 3);
  // counter, things on it, stools
  P.counter(pb, ix, iy + ih - 10, iw, 10);
  P.counterTop(pb, ix + 30, iy + ih - 10);
  for (let k = 0; k < 4; k++) pb.glowRect(ix + 3 + k * 4, iy + ih - 15, 2, 5, k % 2 ? GLOW.amberDeep : "#c85a2a");
  P.stool(pb, ix + 12, iy + ih - 9);
  P.stool(pb, ix + 44, iy + ih - 9);
  // darker corners, reflections, frame
  pb.shadow(ix, iy, 4, ih, -1);
  pb.shadow(ix + iw - 5, iy, 5, ih, -1);
  pb.shadow(ix, iy + ih - 4, iw, 4, -1);
  P.glassStreaks(pb, ix, iy, iw, ih - 8, 41);
  P.windowFrame(pb, WIN.x, WIN.y, WIN.w, WIN.h, []);

  /* ---- apron under the window: four recessed panels, magenta mail slot, notice, conduit ---- */
  const ap = pb.newObj();
  pb.rect(WIN.x, 67, WIN.w, GROUND - 67, M.Concrete, 2, ap);
  for (let k = 0; k < 4; k++) {
    const px = WIN.x + 2 + k * 18.5;
    const pxr = Math.round(px);
    pb.rect(pxr, 69, 16, GROUND - 71, M.Concrete, 1, ap);
    pb.rect(pxr, 69, 16, 1, M.Concrete, 0, ap);
    pb.rect(pxr, 69, 1, GROUND - 71, M.Concrete, 0, ap);
    pb.rect(pxr + 15, 70, 1, GROUND - 72, M.Concrete, 4, ap);
    pb.rect(pxr, GROUND - 2, 16, 1, M.Concrete, 4, ap);
  }
  const ms = pb.newObj(true);
  pb.rect(62, 71, 15, 7, M.Metal, 1, ms);
  pb.glowRect(63, 72, 13, 1, GLOW.magenta);
  pb.glowRect(63, 75, 13, 1, "#7a2a58");
  pb.outline(ms);
  G.notice(pb, 82, 59, 11, 7);
  P.pipe(pb, 95, 66, 20, true, 2);

  /* ---- red door ---- */
  P.door(pb, DOOR.x, DOOR.y, DOOR.w, DOOR.h);
  pb.shadow(DOOR.x - 3, DOOR.y - 3, DOOR.w + 6, 3, -1);
  // horizontal blinds in the door window: every other row dims
  for (let j = 0; j < 10; j++) pb.glowRect(DOOR.x + 5, DOOR.y + 4 + j, DOOR.w - 10, 1, j % 2 ? "#b8702e" : j === 0 ? GLOW.amber : "#e8964a");

  /* ---- pink (here magenta-framed) light box, base, pole ---- */
  G.lightBox(pb, BOX.x, BOX.y, BOX.w, BOX.h, GLOW.magenta, "#9fb9c8", "#7898ac");
  const bb = pb.newObj(true);
  pb.rect(BOX.x + 1, BOX.y + BOX.h, BOX.w - 2, GROUND - (BOX.y + BOX.h), M.Metal, 1, bb);
  for (let y = BOX.y + BOX.h + 3; y < GROUND - 1; y += 3) pb.rect(BOX.x + 3, y, BOX.w - 6, 1, M.Metal, 3, bb);
  pb.outline(bb, true);
  P.pipe(pb, 157, 24, 62, true, 3);
  P.cable(pb, 104, 25, 140, 22, 3);

  /* ---- right: lit-brick wall, vent cabinet, heater stack ---- */
  const lw = pb.newObj(true);
  pb.rect(EXT.x, EXT.y, EXT.w, 2, M.Concrete, 5, lw);
  pb.rect(EXT.x, EXT.y + 2, EXT.w, 1, M.Concrete, 1, lw);
  P.brickWall(pb, EXT.x, EXT.y + 3, EXT.w, 28, 61);
  pb.glowRect(EXT.x + 1, EXT.y + 2, EXT.w - 2, 1, GLOW.orange); // neon strip under the rail
  pb.shadow(EXT.x, EXT.y + 3, EXT.w, 3, -1);
  const band = pb.newObj(true);
  pb.rect(EXT.x, 52, EXT.w, 3, M.Concrete, 3, band);
  pb.rect(EXT.x, 52, EXT.w, 1, M.Concrete, 6, band);
  pb.shadow(EXT.x, 55, EXT.w, 3, -1);
  // below the band: dark service wall
  pb.rect(EXT.x, 55, EXT.w, GROUND - 55, M.Concrete, 1, 0);
  G.ventBox(pb, 164, 55, 36, 31);
  G.heaterStack(pb, 201, 61, 25, 25);
  P.cable(pb, 200, 60, 202, 66, 2);

  /* ---- pavement and kerb ---- */
  pb.rect(0, GROUND, GF.w, 5, M.Concrete, 2, 0);
  pb.rect(0, GROUND, GF.w, 1, M.Concrete, 5, 0);
  pb.rect(0, GROUND + 1, GF.w, 1, M.Concrete, 3, 0);
  for (let x = 6; x < GF.w; x += 29) pb.rect(x, GROUND + 2, 1, 3, M.Concrete, 1, 0);

  /* ---- weathering: stains, rust on metal ---- */
  P.waterStains(pb, 0, 20, GF.w, 64, 9);
  P.ageMetal(pb, 0, 0, 30, 90, 11, 0.7);
  P.ageMetal(pb, 26, 20, 4, 66, 12, 0.9);
  P.ageMetal(pb, WIN.x, WIN.y - 1, WIN.w, 6, 13, 0.3);
  P.ageMetal(pb, WIN.x, 56, WIN.w, 12, 14, 0.7);
  P.ageMetal(pb, WIN.x, WIN.y, 4, WIN.h, 15, 0.4);
  P.ageMetal(pb, WIN.x + WIN.w - 4, WIN.y, 4, WIN.h, 16, 0.4);
  P.ageMetal(pb, DOOR.x - 3, DOOR.y - 3, DOOR.w + 6, DOOR.h + 3, 17, 0.6);
  P.ageMetal(pb, 157, 24, 3, 62, 18, 0.9);
  P.ageMetal(pb, 164, 55, 62, 31, 19, 0.5);

  /* ---- render, then wet pavement reflections (flat colours, no blur) ---- */
  c.save();
  c.translate(GF.x0, GF.y0);
  pb.render(c, GF_LIGHTS);
  const refl = (x: number, y: number, w: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, 1);
  };
  for (let k = 0; k < 6; k++) refl(36 + k * 11, GROUND + 3 + (k % 2), 7, k % 2 ? "#7a4a1e" : "#a86a2a");
  for (let k = 0; k < 4; k++) refl(40 + k * 14, GROUND + 4, 8, "#1a4a5e");
  refl(108, GROUND + 3, 18, "#7a4a1e");
  refl(205, GROUND + 3, 16, "#8a3c14");
  refl(168, GROUND + 4, 24, "#1a4a5e");
  c.restore();
}
