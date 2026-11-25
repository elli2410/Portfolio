/**
 * The crown: billboard tower, rooftop machinery on the mid tower, the roof deck units, the water tank and the
 * cyan roof sign. Built element-for-element from the original's reference coordinates (see ref.ts).
 * The approved planter and bonsai are drawn between drawCrown() and drawCyanSign() (legacy.ts), in the same
 * order as the original.
 */
import { GLOW, M } from "../proto/materials";
import type { Light } from "../proto/rampBuffer";
import * as P from "../proto/parts";
import * as G from "./groundParts";
import { RefBuf } from "./ref";
import type { Ctx } from "../px";

const GL: Record<string, readonly string[]> = {
  a: ["..##..", "######", "#..#..", "######", "..#...", "..###.", ".#.#.#"],
  b: ["######", "#....#", "######", "#.##.#", "######", ".#..#.", "#....#"],
  c: ["#.#.#.", "######", "..#...", "######", ".#.#..", "#...##", "......"],
  d: ["######", "#....#", "######", "..##..", ".####.", "..##..", ".#..#."],
  e: [".####.", "#.##.#", "######", "#....#", "######", "..##..", ".#..#."],
  f: ["#.##.#", "######", "#.##.#", "######", "..##..", ".#..#.", "#....#"],
  g: ["#####.", "#...#.", "#####.", "..#...", "######", "..#...", ".##..."],
};

function glyphs(rb: RefBuf, rx: number, ry: number, keys: string[], col: string, hi: string, sc: number, gap: number, shadow?: string) {
  let px = rb.x(rx);
  const py = rb.y(ry);
  for (const k of keys) {
    const g = GL[k];
    for (let j = 0; j < g.length; j++) for (let i = 0; i < g[j].length; i++) {
      if (g[j][i] !== "#") continue;
      for (let a = 0; a < sc; a++) for (let b = 0; b < sc; b++) {
        if (shadow) rb.pb.glow(px + i * sc + a + 1, py + j * sc + b + 1, shadow);
      }
    }
    for (let j = 0; j < g.length; j++) for (let i = 0; i < g[j].length; i++) {
      if (g[j][i] !== "#") continue;
      for (let a = 0; a < sc; a++) for (let b = 0; b < sc; b++) rb.pb.glow(px + i * sc + a, py + j * sc + b, j === 0 && b === 0 ? hi : col);
    }
    px += g[0].length * sc + gap;
  }
}

/** a metal box with a lit top-left edge, louvre slats and optional emissive trim */
function box(rb: RefBuf, rx: number, ry: number, rw: number, rh: number, slats = true) {
  const id = rb.pb.newObj(true);
  rb.rect(rx, ry, rw, rh, M.Metal, 1, id);
  rb.rect(rx, ry, rw, 3, M.Metal, 4, id);
  rb.rect(rx, ry, 3, rh, M.Metal, 3, id);
  rb.rect(rx + rw - 3, ry, 3, rh, M.Metal, 0, id);
  if (slats) for (let y = ry + 8; y < ry + rh - 4; y += 7) {
    rb.rect(rx + 4, y, rw - 8, 2, M.Metal, 3, id);
    rb.rect(rx + 4, y + 2, rw - 8, 2, M.Metal, 0, id);
  }
  rb.pb.outline(id);
  return id;
}

export const CROWN_LIGHTS = (rb: RefBuf): Light[] => [
  /* the billboard throws warm light down onto the rooftop machinery */
  rb.light(520, 62, 120, 0.5, "warm", { rw: 254, rh: 96, sy: 1.0, dir: [0, 1], cone: 0.8, floor: 0.35 }),
  /* the lit round vent on the first deck unit, the big fan unit's control strip */
  rb.light(669, 364, 45, 0.7, "warm"),
  /* the grille and the lit pillar glow warm onto their surroundings, gently */
  rb.light(642, 186, 26, 0.45, "warm", { rw: 64, rh: 40 }),
  rb.light(604, 220, 20, 0.4, "warm", { rw: 4, rh: 100 }),
  rb.light(756, 332, 25, 0.35, "warm", { rw: 88, rh: 3 }),
  /* cool: the light bars on the mid-tower box, the cyan-framed cooling unit */
  rb.light(520, 266, 40, 0.5, "cool", { rw: 50, rh: 12 }),
  rb.light(627, 207, 40, 0.45, "cool", { rw: 55, rh: 48 }),
  /* cool LED on the grid unit */
  rb.light(870, 345, 40, 0.3, "cool", { rw: 50, rh: 8 }),
];

export function drawCrown(c: Ctx) {
  const rb = new RefBuf(140, 0, 222, 122);
  const pb = rb.pb;

  /* ---- roof parapet wall behind the units ---- */
  {
    const id = pb.newObj();
    rb.rect(607, 328, 493, 70, M.Concrete, 1, id);
    rb.rect(607, 328, 493, 3, M.Concrete, 4, id);
    for (let x = 640; x < 1100; x += 78) rb.rect(x, 331, 3, 67, M.Concrete, 0, id);
    for (let x = 643; x < 1100; x += 78) rb.rect(x, 331, 3, 67, M.Concrete, 3, id);
  }

  /* ---- billboard supports and windows ---- */
  {
    const s1 = pb.newObj();
    rb.rect(572, 165, 36, 110, M.Concrete, 1, s1);
    rb.rect(572, 165, 4, 110, M.Concrete, 4, s1);
    const s2 = pb.newObj();
    rb.rect(672, 165, 66, 160, M.Concrete, 0, s2);
    rb.rect(672, 165, 4, 160, M.Concrete, 3, s2);
    for (let y = 190; y < 310; y += 14) for (let x = 690; x < 730; x += 14) {
      const lit = ((x * 7 + y * 3) % 5) === 0;
      rb.rect(x, y, 8, 8, M.Glass, lit ? 0 : 0, s2);
      if (lit) rb.glow(x, y, 8, 8, y % 28 ? GLOW.amberDeep : "#9ad8c8");
    }
    for (const px of [550, 748]) {
      rb.rect(px, 150, 3, px === 550 ? 100 : 110, M.Metal, 4, 0);
    }
    /* illuminated pillar: small lit windows up the column by the billboard base (muted amber / teal) and a warm strip */
    for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) {
      rb.rect(579 + i * 11, 216 + j * 12, 8, 8, M.Glass, 0, s1);
      rb.glow(579 + i * 11, 216 + j * 12, 8, 8, j % 2 ? "#b8903c" : "#5ab0a0");
      rb.glow(579 + i * 11, 216 + j * 12, 8, 2, j % 2 ? "#e0b860" : "#9ad8cc");
    }
    for (let y = 172; y < 270; y += 12) rb.glow(603, y, 3, 8, y % 24 ? "#8a5a22" : "#b87a30");
    /* orange checker grille beneath the billboard, between the two supports */
    const gr = pb.newObj(true);
    rb.rect(610, 166, 64, 40, M.Metal, 1, gr);
    rb.rect(610, 166, 64, 3, M.Metal, 4, gr);
    pb.outline(gr);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 10; i++) {
      const on = (i + j) % 2 === 0;
      rb.glow(614 + i * 6, 170 + j * 6, 6, 6, on ? (j < 2 ? "#c8802a" : "#a8641e") : "#3a1e12");
    }
  }

  /* ---- boxy rooftop units on the mid tower ---- */
  box(rb, 457, 277, 46, 40);
  const b2 = box(rb, 510, 260, 68, 54, false);
  for (let y = 268; y < 308; y += 9) for (let x = 516; x < 574; x += 14) rb.rect(x, y, 11, 6, M.Metal, 2, b2);
  rb.glow(510, 260, 68, 3, GLOW.amberDeep); // amber top lip
  rb.glow(520, 266, 50, 3, "#8ab0e0");
  rb.glow(520, 274, 50, 3, "#8ab0e0");
  rb.rect(540, 262, 20, 4, M.Rust, 4, b2);
  box(rb, 580, 277, 26, 36);
  const cb = box(rb, 627, 207, 55, 48);
  rb.glow(627, 207, 55, 3, GLOW.cyanDeep); // cyan-framed cooling unit
  rb.glow(627, 207, 3, 48, GLOW.cyanDeep);
  rb.glow(679, 207, 3, 48, GLOW.cyanDeep);
  rb.glow(627, 252, 55, 3, GLOW.cyanDeep);
  void cb;
  const b5 = box(rb, 635, 260, 72, 57);
  rb.glow(635, 260, 72, 3, GLOW.amberDeep);
  rb.rect(650, 262, 22, 4, M.Rust, 4, b5);
  // vent stacks with caps
  for (const [vx, vy] of [[470, 252], [534, 238], [592, 262]] as const) {
    const id = pb.newObj(true);
    rb.rect(vx, vy, 9, 24, M.Metal, 2, id);
    rb.rect(vx, vy, 3, 24, M.Metal, 4, id);
    rb.rect(vx - 3, vy - 4, 15, 5, M.Metal, 3, id);
    rb.rect(vx - 3, vy - 4, 15, 2, M.Metal, 5, id);
    pb.outline(id);
  }

  /* ---- the billboard: dark frame, amber tube borders, deep panel, six large glyphs ---- */
  {
    const id = pb.newObj(true);
    rb.rect(510, 40, 284, 126, M.Metal, 1, id);
    rb.rect(510, 40, 284, 4, M.Metal, 3, id);
    rb.rect(510, 40, 5, 126, M.Metal, 3, id);
    rb.rect(789, 40, 5, 126, M.Metal, 0, id);
    pb.outline(id);
    rb.glow(520, 62, 254, 96, GLOW.amber);
    rb.glow(522, 64, 250, 92, "#8a3a1a");
    rb.glow(524, 66, 246, 88, GLOW.amberDeep);
    rb.glow(527, 69, 240, 82, "#241410");
    rb.glow(527, 69, 240, 12, "#3a2214"); // soft lit head of the panel
    glyphs(rb, 536, 84, ["a", "b", "c", "d", "e", "f"], GLOW.amber, GLOW.amberCore, 2, 1, "#8a3a1a");
    rb.glow(524, 150, 246, 3, GLOW.amber);
    for (const bx of [545, 640, 740]) rb.rect(bx, 160, 4, 12, M.Metal, 2, id);
    // aviation beacons
    pb.glowRect(rb.x(548), rb.y(147), 2, 2, GLOW.red);
    pb.glowRect(rb.x(746), rb.y(147), 2, 2, GLOW.red);
  }

  /* ---- roof deck units ---- */
  // unit 1: charcoal housing, copper frame, a round vent that glows amber
  {
    const id = pb.newObj(true);
    rb.rect(640, 332, 58, 60, M.Metal, 1, id);
    rb.rect(640, 332, 58, 4, M.Rust, 3, id);
    rb.rect(640, 332, 4, 60, M.Rust, 3, id);
    rb.rect(694, 332, 4, 60, M.Rust, 1, id);
    rb.rect(640, 388, 58, 4, M.Rust, 1, id);
    pb.outline(id);
    const cx = rb.x(669), cy = rb.y(364);
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
      const d = Math.hypot(i, j);
      if (d > 4.2) continue;
      pb.glow(cx + i, cy + j, d < 1.2 ? GLOW.amberCore : d < 2.4 ? GLOW.amber : d < 3.4 ? GLOW.orange : "#2a1410");
    }
    for (let k = 0; k < 3; k++) rb.glow(646, 340 + k * 6, 14, 3, GLOW.amberDeep);
    for (let i = 0; i < 10; i++) rb.glow(640 + i * 6, 386, 3, 6, i % 2 ? GLOW.amberDeep : "#1a1020"); // hazard stripe
  }
  // unit 2: steel housing, orange trim, big fan, control panel and three LEDs
  {
    const id = pb.newObj(true);
    rb.rect(750, 326, 100, 66, M.Metal, 1, id);
    rb.rect(750, 326, 100, 4, M.Rust, 4, id);
    rb.rect(750, 326, 4, 66, M.Rust, 3, id);
    rb.rect(846, 326, 4, 66, M.Rust, 1, id);
    rb.rect(750, 388, 100, 4, M.Rust, 1, id);
    pb.outline(id);
    G.fanDisc(pb, id, rb.x(783), rb.y(359), 8);
    rb.rect(820, 340, 22, 8, M.Concrete, 5, id);
    rb.glow(820, 354, 22, 4, GLOW.orange);
    rb.rect(820, 366, 22, 6, M.Metal, 0, id);
    rb.glow(756, 332, 88, 3, GLOW.amberDeep);
    rb.glow(820, 372, 7, 7, GLOW.green);
    rb.glow(832, 372, 7, 7, GLOW.amber);
    rb.glow(844, 372, 7, 7, GLOW.red);
  }
  // unit 3: grid unit with a cyan strip and a green LED
  {
    const id = pb.newObj(true);
    rb.rect(870, 345, 50, 48, M.Metal, 1, id);
    rb.rect(870, 345, 50, 3, M.Metal, 4, id);
    rb.rect(870, 345, 3, 48, M.Metal, 3, id);
    for (let y = 352; y < 390; y += 6) {
      rb.rect(874, y, 42, 2, M.Metal, 3, id);
      rb.rect(874, y + 2, 42, 2, M.Metal, 0, id);
    }
    pb.outline(id);
    rb.glow(872, 349, 46, 4, GLOW.cyanDeep);
    rb.glow(878, 372, 8, 8, GLOW.green);
  }
  // ducting between the units and the copper riser
  P.pipe(pb, rb.x(700), rb.y(338), Math.round(44 / 3), true, 2);
  {
    const id = pb.newObj(true);
    rb.rect(698, 372, 52, 8, M.Metal, 3, id);
    rb.rect(698, 372, 52, 2, M.Metal, 5, id);
    for (let x = 706; x < 748; x += 10) rb.rect(x, 372, 3, 8, M.Metal, 1, id);
    rb.rect(850, 372, 24, 8, M.Metal, 3, id);
    rb.rect(850, 372, 24, 2, M.Metal, 5, id);
    pb.outline(id);
  }
  // water tank: a rounded steel cylinder with a cyan rim, rust streaks, a ladder
  {
    const id = pb.newObj(true);
    const tx = rb.x(925), tw = rb.w(925, 44), ty = rb.y(340), th = rb.h(340, 56);
    const prof = [1, 3, 5, 5, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < tw; i++) {
      const t = prof[Math.min(prof.length - 1, Math.floor((i / tw) * 10))];
      pb.rect(tx + i, ty, 1, th, M.Metal, t, id);
    }
    pb.glowRect(tx + tw - 1, ty, 1, th, GLOW.cyanDeep);
    rb.rect(921, 336, 52, 6, M.Metal, 3, id);
    rb.rect(921, 336, 52, 2, M.Metal, 6, id);
    for (let k = 0; k < 4; k++) rb.rect(930 + k * 9, 352, 2, 26 + (k % 2) * 8, M.Rust, 2 + (k % 2), id);
    rb.rect(976, 340, 3, 56, M.Metal, 3, id);
    for (let y = 346; y < 392; y += 8) rb.rect(972, y, 8, 2, M.Metal, 3, id);
    pb.outline(id);
  }
  // cable bundle looping along the ledge
  P.cable(pb, rb.x(700), rb.y(396), rb.x(870), rb.y(398), 5);
  P.cable(pb, rb.x(700), rb.y(392), rb.x(870), rb.y(394), 7);

  /* ---- weathering ---- */
  P.waterStains(pb, 0, rb.y(331), 222, 40, 6);
  P.ageMetal(pb, 0, 0, 222, 122, 91, 0.2);

  rb.render(c, CROWN_LIGHTS(rb));
}

/** the cyan roof sign on posts, with its antennas and beacons: drawn after the planter, before the bonsai */
export function drawCyanSign(c: Ctx) {
  const rb = new RefBuf(280, 40, 90, 85);
  const pb = rb.pb;
  const id = pb.newObj(true);
  for (const px of [940, 1080]) rb.rect(px, 372, 6, 28, M.Metal, 2, id);
  for (const ax of [940, 975, 1015, 1060]) rb.rect(ax, 276, 4, 8, M.Metal, 3, id);
  rb.line(1010, 285, 1007, 246, M.Metal, 4, id);
  rb.line(1053, 282, 1055, 238, M.Metal, 4, id);
  rb.rect(1002, 245, 9, 3, M.Metal, 3, id);
  rb.rect(1050, 237, 9, 3, M.Metal, 3, id);
  pb.outline(id);
  // sign: bright cyan-white tube frame, teal face with a lighter head, white lettering
  rb.rect(935, 284, 155, 92, M.Metal, 1, id);
  rb.glow(935, 284, 155, 92, GLOW.cyan);
  rb.glow(938, 287, 149, 86, GLOW.cyanDeep);
  rb.glow(941, 290, 143, 80, "#1f6a86");
  rb.glow(941, 290, 143, 30, "#2a7e9c");
  glyphs(rb, 956, 312, ["g", "b", "f"], GLOW.white, "#ffffff", 2, 1, "#134a62");
  rb.glow(1045, 316, 30, 4, GLOW.white);
  rb.glow(1045, 330, 24, 4, GLOW.white);
  rb.glow(960, 352, 110, 4, "#b8f8ff");
  pb.glowRect(rb.x(1005), rb.y(242), 2, 2, GLOW.red);
  pb.glowRect(rb.x(1053), rb.y(234), 2, 2, GLOW.red);
  rb.render(c, [rb.light(935, 284, 40, 0.5, "cool", { rw: 155, rh: 92 })]);
  /* controlled stepped halo: three 1px rings that fade out, corners clipped for a rounded, pixel-art look */
  {
    const x0 = rb.x(935) + rb.ox, y0 = rb.y(284) + rb.oy, w = rb.w(935, 155), h = rb.h(284, 92);
    const rings: Array<[number, string]> = [[1, "rgba(90,210,235,0.30)"], [2, "rgba(60,180,215,0.16)"], [3, "rgba(40,150,195,0.08)"]];
    for (const [d, col] of rings) {
      c.fillStyle = col;
      c.fillRect(x0 - d, y0 + 1, 1, h - 2);
      c.fillRect(x0 + w + d - 1, y0 + 1, 1, h - 2);
      c.fillRect(x0 + 1, y0 - d, w - 2, 1);
      c.fillRect(x0 + 1, y0 + h + d - 1, w - 2, 1);
    }
  }
}
