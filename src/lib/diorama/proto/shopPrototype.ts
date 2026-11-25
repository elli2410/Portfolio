/**
 * PROTOTYPE: the building's ground-floor shop, built with ramp lighting and a parts library.
 * It does not touch buildingArt.ts. Positions are art pixels (1 art px = 3 reference px, the
 * building's density); the footprint matches the shop front in the reference
 * (reference x 560-1010, y 950-1226).
 */
import type { Ctx } from "../px";
import { GLOW, M } from "./materials";
import { PixelBuffer, type Light } from "./rampBuffer";
import * as P from "./parts";

export const SHOP_W = 150;
export const SHOP_H = 92;

/** the interior of the window, in buffer px (also the clip box for lamps that hang inside it) */
const WX = 46, WY = 30, WW = 67, WH = 37;
const INT = { x: WX + 3, y: WY + 3, w: WW - 6, h: WH - 6 };

/**
 * The lights that fall on the shop front. i = strength, r = reach in px.
 * Every light has a job: pendants throw a downward pool, the wall lamp a narrow cone, the window and
 * the sign are rectangular sources, and interior lamps are clipped so they never wash the facade.
 */
export const SHOP_LIGHTS: Light[] = [
  // interior: two pendants over the counter (strong, aimed down, bright core), one dimmer than the other
  { x: 62, y: 40, r: 15, i: 0.95, kind: "warm", sy: 1.35, dir: [0, 1], cone: 1.2, floor: 0.2, clip: INT },
  { x: 88, y: 40, r: 13, i: 0.72, kind: "warm", sy: 1.3, dir: [0, 1], cone: 1.2, floor: 0.2, clip: INT },
  // interior: the glass cooler on the right throws cool teal light onto the wall and counter beside it
  { x: INT.x + 49, y: INT.y + 5, r: 10, i: 0.7, kind: "cool", rect: { w: 11, h: INT.h - 14 }, clip: INT },
  // interior: back-room shelf strip, a dim teal wash on the left
  { x: INT.x + 3, y: INT.y + 10, r: 9, i: 0.3, kind: "cool", rect: { w: 22, h: 22 }, clip: INT },
  // spill from the lit window onto the frame, the riser tiles and the pavement
  { x: INT.x, y: INT.y, r: 8, i: 0.2, kind: "warm", rect: { w: INT.w, h: INT.h }, sy: 0.9 },
  { x: 62, y: 86, r: 30, i: 0.3, kind: "warm", sy: 0.2 },
  // wall lamp on the brick: a narrow downward cone, bright at the shade and falling off cleanly
  { x: 10, y: 49, r: 17, i: 1.3, kind: "warm", sy: 1.1, dir: [0, 1], cone: 1.5, floor: 0.15 },
  // door window: warm light from the hallway beyond
  { x: 126, y: 35, r: 6, i: 0.75, kind: "warm", rect: { w: 14, h: 10 }, clip: { x: 125, y: 34, w: 16, h: 12 } },
  // neon sign: cool light onto the wall band and the window head
  { x: 52, y: 9, r: 12, i: 0.38, kind: "cool", rect: { w: 84, h: 15 }, sy: 1.0 },
  // cool LED glow from the AC unit and the cabinet
  { x: 27, y: 18, r: 8, i: 0.3, kind: "cool" },
  { x: 7, y: 64, r: 7, i: 0.3, kind: "cool" },
];

export function drawShopPrototype(c: Ctx) {
  const pb = new PixelBuffer(SHOP_W, SHOP_H);

  /* ---- structure: slab, brick wing, concrete front, base ---- */
  P.concretePanel(pb, 0, 0, SHOP_W, 7, 11, 30); // underside of the balcony slab above
  pb.shadow(0, 6, SHOP_W, 5, -1);
  P.brickWall(pb, 0, 7, 42, 80, 21);
  P.concretePanel(pb, 42, 7, 108, 24, 12, 27); // wall band behind the sign
  P.concretePanel(pb, 42, 31, 108, 56, 13, 27); // lower front around the window and door
  // stall-riser tiles under the window
  for (let y = 68; y < 86; y += 6) for (let x = 44; x < 116; x += 6) {
    pb.rect(x, y, 5, 5, M.Concrete, 3 + ((x / 6 + y / 6) % 3 === 0 ? 1 : 0), 0);
    pb.rect(x, y, 5, 1, M.Concrete, 5, 0);
    pb.rect(x + 5, y, 1, 6, M.Concrete, 1, 0);
    pb.rect(x, y + 5, 6, 1, M.Concrete, 1, 0);
  }
  pb.shadow(44, 68, 72, 3, -1);

  /* ---- pavement and kerb ---- */
  pb.rect(0, 86, SHOP_W, 6, M.Concrete, 2, 0);
  pb.rect(0, 86, SHOP_W, 1, M.Concrete, 5, 0);
  pb.rect(0, 87, SHOP_W, 1, M.Concrete, 3, 0);
  for (let x = 0; x < SHOP_W; x += 30) pb.rect(x, 88, 1, 4, M.Concrete, 1, 0);

  /* ---- left wing: pipes, AC, lamp, cabinet ---- */
  P.pipe(pb, 39, 7, 79, true, 3);
  P.pipe(pb, 0, 29, 39, false, 3);
  P.pipe(pb, 0, 33, 22, false, 2);
  P.acUnit(pb, 11, 9, 21, 15, 4);
  pb.shadow(11, 25, 22, 3, -1);
  P.wallLamp(pb, 8, 46);
  P.cabinet(pb, 3, 57, 12, 15);
  P.vent(pb, 22, 62, 12, 9);
  P.cable(pb, 32, 22, 46, 33, 4);
  P.cable(pb, 16, 24, 38, 30, 3);

  /* ---- sign band ---- */
  P.neonSign(pb, 52, 9, 84, 15, "OPEN LATE", "麺", GLOW.orange);
  pb.shadow(46, 24, 100, 4, -1);

  /* ---- window with the shop interior ---- */
  const wx = WX, wy = WY, ww = WW, wh = WH;
  const ix = INT.x, iy = INT.y, iw = INT.w, ih = INT.h;
  const room = pb.newObj();
  // base tones are LOW: the lamps do the work, so there are real bright and dark zones
  pb.rect(ix, iy, iw, ih, M.Plaster, 0, room);
  pb.rect(ix + 41, iy + 3, iw - 41, ih - 3, M.Cloth, 0, room); // a different wall panel on the right
  for (let y = iy + 3; y < iy + ih - 13; y += 5) pb.rect(ix + 41, y, iw - 41, 1, M.Cloth, 1, room); // panel seams
  pb.rect(ix, iy, iw, 3, M.Wood, 1, room); // ceiling strip
  for (const bx of [ix + 20, ix + 41]) pb.rect(bx, iy + 3, 2, ih - 3, M.Wood, 2, room); // beams
  pb.rect(ix, iy + ih - 13, iw, 13, M.Wood, 0, room); // wainscot
  pb.rect(ix, iy + ih - 13, iw, 1, M.Wood, 3, room);
  // shelves on the left, menu board in the middle, cooler on the right
  P.shelf(pb, ix + 3, iy + 12, 22, 31);
  P.shelf(pb, ix + 3, iy + 21, 22, 32);
  P.menuBoard(pb, ix + 28, iy + 4, 18, 11, 33);
  P.cooler(pb, ix + 49, iy + 5, 11, ih - 14, 34);
  // pendants
  P.pendant(pb, 62, iy + 3, 2);
  P.pendant(pb, 88, iy + 3, 2);
  // counter along the bottom with things on it, and two stools in front
  P.counter(pb, ix, iy + ih - 10, iw, 10);
  P.counterTop(pb, ix + 20, iy + ih - 10);
  P.stool(pb, ix + 10, iy + ih - 9);
  P.stool(pb, ix + 34, iy + ih - 9);
  // darker corners of the room (occlusion), then the glass reflection
  pb.shadow(ix, iy, 5, ih, -1);
  pb.shadow(ix + iw - 5, iy, 5, ih, -1);
  pb.shadow(ix, iy + ih - 4, iw, 4, -1);
  P.glassStreaks(pb, ix, iy, iw, ih - 8, 41);
  P.windowFrame(pb, wx, wy, ww, wh, [Math.floor(ww / 2) - 1]);

  /* ---- door, magenta side sign, camera, notices ---- */
  P.door(pb, 120, 33, 24, 51);
  pb.glowRect(128, 42, 6, 2, GLOW.orange);
  pb.shadow(117, 30, 30, 3, -1);
  pb.shadow(117, 33, 3, 51, -1);
  // small vertical neon between window and door: the only magenta here
  const ms = pb.newObj(true);
  pb.rect(115, 36, 5, 15, M.Metal, 2, ms);
  pb.rect(116, 37, 3, 13, M.Glass, 0, ms);
  pb.glowRect(117, 38, 1, 11, GLOW.magenta);
  pb.glow(116, 38, GLOW.magenta);
  pb.glow(118, 44, GLOW.magenta);
  pb.outline(ms);
  P.camera(pb, 147, 26);
  P.vent(pb, 50, 73, 14, 8);
  // warning notice
  const wn = pb.newObj(true);
  pb.rect(70, 74, 8, 8, M.Metal, 3, wn);
  pb.glowRect(72, 76, 4, 1, GLOW.orange);
  pb.glowRect(73, 78, 2, 2, GLOW.orange);
  pb.outline(wn);
  P.cable(pb, 112, 28, 148, 26, 5);

  /* ---- weathering: rain stains, then rust and flaking paint on the metal ---- */
  P.waterStains(pb, 0, 7, SHOP_W, 80, 5);
  P.ageMetal(pb, 0, 0, 46, 90, 11, 0.8); // pipes, AC, cabinet, vents on the left wing
  P.ageMetal(pb, 44, 26, 72, 6, 12, 0.3); // window head
  P.ageMetal(pb, 44, 62, 72, 12, 13, 0.7); // sill and riser vents
  P.ageMetal(pb, 44, 30, 4, 38, 14, 0.4);
  P.ageMetal(pb, 111, 30, 4, 38, 15, 0.4);
  P.ageMetal(pb, 116, 24, 34, 64, 16, 0.6); // door and camera

  /* ---- render with ramp lighting ---- */
  pb.render(c, SHOP_LIGHTS);

  /* ---- wet pavement reflections (flat colours, no blur): lit window and sign mirrored below ---- */
  const refl = (x: number, y: number, w: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, 1);
  };
  for (let k = 0; k < 6; k++) refl(52 + k * 9, 89 + (k % 3), 6, k % 2 ? "#7a4a1e" : "#a86a2a");
  for (let k = 0; k < 4; k++) refl(60 + k * 14, 90 + (k % 2), 7, "#1a4a5e");
  refl(122, 89, 14, "#7a4a1e");
}
