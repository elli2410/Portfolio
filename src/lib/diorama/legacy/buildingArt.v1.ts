/**
 * The main commercial building, redrawn in pixel code from the approved
 * reference (REFERENCES/MAIN BUILDING.jpg).
 *
 * Every shape below is placed in REFERENCE pixels (the JPG is 1372x1330) and
 * converted with one scale factor, so proportions stay locked to the artwork:
 * move or resize things by editing the reference coordinates, never by eye.
 *
 * Draw order is back to front: rear towers, rooftop billboard, right block,
 * lower-left annex, street furniture.
 */

import {
  K,
  ac,
  art,
  dot,
  disc,
  frame,
  glow,
  glowRect,
  GLYPH,
  line,
  mix,
  mulberry32,
  rect,
  shade,
  type Ctx,
} from "../px";

/** reference px per art px */
const S = 4.9;
const OX = 30;
const OY = 40;
export const MAIN_BUILDING = {
  w: Math.ceil((1290 - OX) / S),
  h: Math.ceil((1236 - OY) / S),
};

const fx = (v: number) => Math.round((v - OX) / S);
const fy = (v: number) => Math.round((v - OY) / S);
const fs = (v: number) => Math.max(1, Math.round(v / S));

/** rectangle in reference pixels */
function R(c: Ctx, x: number, y: number, w: number, h: number, col: string) {
  const x0 = fx(x);
  const y0 = fy(y);
  rect(c, x0, y0, Math.max(1, fx(x + w) - x0), Math.max(1, fy(y + h) - y0), col);
}
function Fr(c: Ctx, x: number, y: number, w: number, h: number, col: string) {
  const x0 = fx(x);
  const y0 = fy(y);
  frame(c, x0, y0, Math.max(2, fx(x + w) - x0), Math.max(2, fy(y + h) - y0), col);
}
function Ln(c: Ctx, x0: number, y0: number, x1: number, y1: number, col: string) {
  line(c, fx(x0), fy(y0), fx(x1), fy(y1), col);
}
function Gl(c: Ctx, x: number, y: number, r: number, col: string, k = 1) {
  glow(c, fx(x), fy(y), fs(r), col, k);
}
function GlR(c: Ctx, x: number, y: number, w: number, h: number, col: string, k = 1) {
  glowRect(c, fx(x), fy(y), fs(w), fs(h), col, 5, k);
}

/** window grid: lit/dark cells with a deterministic pattern */
function windowGrid(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  cw: number,
  ch: number,
  lit: string[],
  dark: string,
  seed: number,
  density = 0.45,
) {
  const r = mulberry32(seed);
  for (let j = y; j + ch <= y + h; j += ch + 2) {
    for (let i = x; i + cw <= x + w; i += cw + 2) {
      R(c, i, j, cw, ch, r() < density ? lit[Math.floor(r() * lit.length)] : dark);
    }
  }
}

/** pseudo-kanji sign text, 8px per glyph */
function signText(c: Ctx, x: number, y: number, chars: string, col: string) {
  let px = fx(x);
  const py = fy(y);
  for (const ch of chars) {
    art(c, GLYPH[ch] ?? GLYPH["口"], { "#": col }, px, py);
    px += 8;
  }
}

function neonBox(c: Ctx, x: number, y: number, w: number, h: number, col: string, fill: string) {
  GlR(c, x, y, w, h, col, 1);
  R(c, x, y, w, h, fill);
  Fr(c, x, y, w, h, col);
}

export function drawMainBuilding(c: Ctx) {
  const r = mulberry32(2410);
  const wallA = "#2a2347";
  const wallB = "#231d3d";
  const brick = "#3a2a3e";
  const brickD = "#2a1d30";

  /* -------------------------------------------- rear towers (behind) */
  // tall dark tower, left of centre
  R(c, 330, 40, 6, 90, "#4a4a78"); // antenna
  R(c, 305, 125, 130, 40, "#2f4f6a");
  R(c, 305, 125, 130, 6, "#4ff3ff");
  windowGrid(c, 312, 133, 118, 26, 18, 14, [K.cyan, K.ice], "#173a52", 5, 0.8);
  R(c, 268, 168, 172, 400, "#26264e");
  R(c, 268, 168, 6, 400, "#3d3d72");
  windowGrid(c, 300, 180, 52, 270, 14, 20, ["#ff6a3d", "#ff3b4f", "#ffb347"], "#1b1a3a", 17, 0.55);
  windowGrid(c, 380, 180, 44, 270, 18, 18, [K.amber, K.warm], "#1b1a3a", 23, 0.6);
  // pipe along the tower side
  R(c, 340, 410, 100, 5, "#4a4a78");

  // mid tower (grey-blue), behind the right block
  R(c, 450, 330, 162, 380, "#2b3050");
  R(c, 450, 330, 162, 5, "#4d5585");
  windowGrid(c, 462, 350, 130, 130, 26, 22, ["#5a6ea0"], "#1d2140", 9, 0.12);
  R(c, 470, 495, 110, 70, "#232845");
  windowGrid(c, 474, 500, 100, 60, 24, 12, ["#3c4673"], "#1a1e38", 31, 0.5);
  // small roof boxes on the mid tower
  for (const [bx, bw] of [[460, 50], [515, 50], [572, 40]] as const) {
    R(c, bx, 262, bw, 60, "#3a4062");
    Fr(c, bx, 262, bw, 60, "#6670a0");
    windowGrid(c, bx + 6, 270, bw - 12, 46, 8, 8, ["#8892c0"], "#2a2f50", bx, 0.5);
  }

  /* ---------------------------------------- rooftop billboard tower */
  R(c, 580, 155, 155, 175, "#1d1b3a");
  R(c, 580, 155, 6, 175, "#32306a");
  R(c, 640, 330, 70, 75, "#252248");
  R(c, 545, 150, 6, 50, "#3a3a60");
  R(c, 750, 150, 6, 55, "#3a3a60");
  // the orange billboard
  GlR(c, 515, 45, 280, 110, K.amber, 1.2);
  R(c, 510, 40, 290, 120, "#2a1612");
  R(c, 515, 48, 280, 104, "#3a1c10");
  Fr(c, 515, 48, 280, 104, K.amber);
  Fr(c, 524, 58, 262, 84, "#c9722a");
  R(c, 524, 58, 262, 84, "#2a120a");
  signText(c, 545, 78, "日火大月人", "#ff9b4a");
  Fr(c, 524, 58, 262, 84, "#ffb347");

  /* -------------------------------------------- right block (main) */
  R(c, 610, 395, 490, 610, wallA);
  // floor separators
  R(c, 604, 392, 500, 16, "#14122c");
  R(c, 604, 392, 500, 3, "#4a3d86");
  R(c, 604, 614, 500, 12, "#17142e");
  R(c, 604, 886, 500, 16, "#17142e");
  // subtle siding rows
  for (let y = 410; y < 1000; y += 22) {
    if ((y > 600 && y < 630) || (y > 880 && y < 905)) continue;
    R(c, 612, y, 486, 2, shade(wallA, -0.25));
  }

  // roof: AC units + rooftop billboard + bonsai + antennas
  R(c, 640, 328, 62, 64, "#16132c");
  Fr(c, 640, 328, 62, 64, "#ff6a3d");
  disc(c, fx(668), fy(360), 6, "#0a0818");
  dot(c, fx(668), fy(360), K.amber);
  R(c, 750, 326, 102, 68, "#2a1620");
  Fr(c, 750, 326, 102, 68, "#ff4a3d");
  disc(c, fx(780), fy(358), 6, "#0a0818");
  R(c, 815, 340, 30, 6, "#5a2a30");
  R(c, 815, 352, 30, 6, "#5a2a30");
  R(c, 1004, 190, 5, 95, "#4a4a70");
  R(c, 1050, 175, 5, 108, "#4a4a70");
  // cyan rooftop billboard
  neonBox(c, 935, 282, 158, 98, "#4ff3ff", "#2a6a84");
  R(c, 944, 292, 140, 78, "#16323f");
  signText(c, 955, 318, "田王口", "#b8fbff");
  R(c, 1040, 318, 38, 6, K.ice);
  R(c, 1040, 332, 30, 6, K.ice);

  // bonsai on the roof (trunk then layered canopy)
  R(c, 878, 238, 12, 62, "#8a3a2a");
  Ln(c, 884, 240, 840, 215, "#8a3a2a");
  Ln(c, 884, 240, 940, 205, "#8a3a2a");
  const pads: Array<[number, number, number, string]> = [
    [810, 188, 150, K.leaf],
    [830, 172, 130, K.leafL],
    [860, 158, 100, K.lime],
    [900, 176, 90, K.leaf],
    [840, 205, 90, K.leafD],
    [915, 195, 70, K.leafL],
  ];
  for (const [px, py, pw, col] of pads) {
    R(c, px, py, pw, 16, col);
    R(c, px + 8, py - 6, pw - 20, 8, shade(col, 0.15));
    R(c, px + 4, py + 14, pw - 10, 6, shade(col, -0.3));
  }
  // rooftop garden strip
  for (let x = 720; x < 940; x += 22) R(c, x, 296 + Math.round(r() * 6), 18, 6, r() > 0.5 ? K.leafD : "#5a3a2a");

  // --- floor 1
  neonBox(c, 870, 440, 195, 30, "#ff86e8", "#4a1c46");
  for (let i = 0; i < 9; i++) R(c, 884 + i * 19, 450, 12, 8, i % 2 ? "#ff9ee8" : "#ffd0f4");
  // glowing window
  GlR(c, 820, 490, 205, 120, K.amber, 0.9);
  R(c, 818, 488, 210, 124, "#5a2a14");
  R(c, 824, 494, 198, 112, "#9a4a14");
  R(c, 824, 494, 198, 112, "#a85a1a");
  R(c, 824, 494, 70, 112, "#c8782a");
  R(c, 940, 494, 6, 112, "#5a2a14");
  R(c, 824, 560, 198, 6, "#6a3216"); // shelf
  R(c, 835, 535, 60, 25, "#d89a4a");
  R(c, 960, 520, 50, 40, "#c8782a");
  for (let i = 0; i < 4; i++) dot(c, fx(835 + i * 14), fy(528), K.warm);
  // AC on the wall
  R(c, 690, 480, 76, 76, "#c8c8dc");
  Fr(c, 690, 480, 76, 76, "#5a5a86");
  disc(c, fx(728), fy(518), 5, "#25253f");
  R(c, 700, 560, 70, 3, "#3a3a5e");
  // pipe on the right edge
  R(c, 1078, 410, 8, 580, "#43358c");
  // balcony + railing
  R(c, 610, 618, 490, 8, "#2b2354");
  for (let x = 614; x < 1100; x += 14) R(c, x, 628, 3, 50, "#3b2f70");
  R(c, 610, 628, 490, 3, "#4a3d86");
  R(c, 610, 676, 490, 3, "#4a3d86");
  R(c, 715, 600, 52, 40, "#a3162f");
  Fr(c, 715, 600, 52, 40, "#ff3b4f");
  R(c, 820, 650, 70, 20, K.leafD);
  R(c, 830, 640, 50, 14, K.leaf);

  // --- floor 2: awning, interior, stairs
  R(c, 610, 750, 490, 140, "#27203f");
  GlR(c, 860, 690, 240, 60, K.amber, 0.8);
  for (let i = 0; i < 12; i++) R(c, 860 + i * 20, 692, 20, 56, i % 2 ? "#ffb347" : "#ff8a2a");
  R(c, 860, 744, 240, 8, "#c8601a");
  // interior window + pendant lamp
  GlR(c, 790, 780, 200, 110, K.amber, 0.9);
  R(c, 788, 778, 204, 114, "#4a2410");
  R(c, 794, 784, 192, 100, "#6a3418");
  R(c, 794, 784, 192, 100, "#8a4a1c");
  R(c, 794, 850, 192, 34, "#4a2810"); // counter
  R(c, 794, 846, 192, 5, "#c8782a");
  R(c, 928, 752, 4, 78, "#c8a050");
  Gl(c, 940, 840, 45, K.warm, 1);
  R(c, 920, 752, 40, 6, K.warm);
  R(c, 846, 818, 22, 26, "#4a3aa0"); // blue-lit item
  R(c, 850, 822, 12, 10, "#8a7aff");
  R(c, 1026, 770, 62, 122, "#2a1d44");
  Fr(c, 1026, 770, 62, 122, "#6a4a9a");
  R(c, 640, 826, 44, 44, "#3a3a5e");
  Fr(c, 640, 826, 44, 44, "#7a7ab0");
  disc(c, fx(662), fy(848), 3, "#15152a");
  // balcony floor 2
  R(c, 610, 888, 490, 8, "#2b2354");
  R(c, 610, 886, 490, 3, "#4a3d86");
  // yellow side panel (right edge)
  GlR(c, 1090, 775, 40, 160, K.warm, 0.6);
  R(c, 1090, 775, 42, 160, "#c8902a");
  for (let y = 785; y < 930; y += 20) R(c, 1096, y, 30, 10, "#e8b84a");

  // dark sloped roof between floors 2 and 3
  for (let i = 0; i < 12; i++) {
    R(c, 700 + i * 28, 896 + i * 4, 440 - i * 28, 8, "#17142e");
  }
  R(c, 600, 900, 500, 70, "#14122c");
  R(c, 600, 900, 500, 3, "#3b2f70");

  // staircase running up the front from the annex to the awning
  for (let i = 0; i < 20; i++) {
    const sx = 700 + i * 8;
    const sy = 940 - i * 12;
    R(c, sx, sy, 36, 5, "#4a3d86");
    R(c, sx, sy + 5, 36, 2, "#14122c");
  }
  Ln(c, 700, 920, 862, 690, "#ff4a3d");
  Ln(c, 704, 920, 866, 690, "#a3162f");
  // dark stair void
  for (let i = 0; i < 10; i++) R(c, 700 + i * 12, 950 - i * 10 + 18, 200 - i * 12, 4, "#0e0c22");

  // --- floor 3 (street level): red sign, shop window, door
  neonBox(c, 690, 975, 400, 50, "#ff3b4f", "#4a0f26");
  for (let i = 0; i < 20; i++) R(c, 706 + i * 18, 990, 11, 20, i % 3 === 0 ? "#ff9ea8" : "#ff5a6a");
  R(c, 696, 982, 12, 36, "#ffd0d8");
  R(c, 1060, 982, 18, 36, "#ff9ea8");
  R(c, 604, 1025, 490, 205, "#2a1d30");
  bricks2(c, 604, 1025, 100, 205, brick, brickD);
  // shop window with pendant lights
  GlR(c, 700, 1040, 200, 110, K.amber, 0.8);
  R(c, 696, 1036, 208, 118, "#4a2410");
  R(c, 702, 1042, 196, 106, "#2a3a6a");
  R(c, 702, 1042, 196, 40, "#3a4a7a");
  R(c, 702, 1110, 196, 38, "#8a4a1c");
  R(c, 702, 1106, 196, 5, "#c8782a");
  R(c, 750, 1062, 60, 40, "#4a6aa0");
  for (const lx of [760, 845]) {
    Gl(c, lx, 1050, 30, K.warm, 1);
    R(c, lx - 14, 1042, 28, 14, K.warm);
  }
  // red door
  GlR(c, 915, 1045, 80, 160, K.red, 0.5);
  R(c, 912, 1042, 90, 168, "#5a0d24");
  R(c, 916, 1048, 82, 160, "#d83a3a");
  R(c, 916, 1048, 82, 160, "#e0402e");
  R(c, 930, 1068, 54, 70, "#f0a070");
  Fr(c, 930, 1068, 54, 70, "#8a1a1a");
  R(c, 972, 1150, 8, 12, K.warm);
  // pink side panel
  GlR(c, 1005, 1040, 55, 115, "#ff86e8", 0.8);
  R(c, 1005, 1040, 56, 116, "#d84a9a");
  R(c, 1011, 1048, 44, 100, "#ffb0d8");
  for (let y = 1058; y < 1140; y += 18) R(c, 1018, y, 30, 6, "#e0509a");
  // dark block and the base line on the right
  R(c, 1090, 1062, 190, 168, "#14122c");
  R(c, 1100, 1140, 96, 86, "#2a5a64");
  Fr(c, 1100, 1140, 96, 86, "#4ff3ff");
  for (let x = 1112; x < 1190; x += 12) R(c, x, 1150, 4, 68, "#1a3a44");
  GlR(c, 1205, 1150, 70, 80, K.red, 0.8);
  R(c, 1205, 1150, 70, 80, "#a3162f");
  R(c, 1215, 1162, 50, 20, "#ff3b4f");
  R(c, 1215, 1192, 50, 8, "#ff8a8a");
  // red roof-edge line that slopes off to the right
  Ln(c, 1130, 935, 1275, 1000, "#ff3b4f");
  Ln(c, 1130, 940, 1275, 1005, "#a3162f");

  /* ------------------------------------------------ lower-left annex */
  // rooftop foliage (layered, yellow-green)
  const foliage: Array<[number, number, number, string]> = [
    [200, 560, 120, K.lime],
    [235, 545, 100, K.leafL],
    [300, 575, 130, K.leaf],
    [190, 600, 110, K.leafD],
    [330, 590, 150, K.lime],
    [250, 625, 140, K.leaf],
    [380, 620, 110, K.leafL],
  ];
  for (const [px, py, pw, col] of foliage) {
    R(c, px, py, pw, 14, col);
    R(c, px + 8, py - 6, pw - 24, 8, shade(col, 0.18));
    R(c, px + 4, py + 12, pw - 12, 6, shade(col, -0.35));
  }
  // annex body: brick
  R(c, 170, 690, 450, 535, "#3a2a3e");
  bricks2(c, 170, 690, 450, 320, "#4a3446", brickD);
  R(c, 160, 682, 470, 12, "#2a1d3e");
  R(c, 160, 682, 470, 3, "#5a4a8a");
  // dark glass block upper-left
  R(c, 215, 785, 135, 95, "#16142a");
  R(c, 215, 785, 135, 95, "#1c1a34");
  Ln(c, 215, 880, 330, 790, "#2a2a4c");
  Ln(c, 245, 880, 350, 800, "#2a2a4c");
  Fr(c, 215, 785, 135, 95, "#4a4a7a");
  // AC units
  R(c, 445, 845, 95, 66, "#d8d8e8");
  Fr(c, 445, 845, 95, 66, "#7a7aa0");
  disc(c, fx(480), fy(878), 6, "#25253f");
  for (let y = 860; y < 900; y += 12) R(c, 510, y, 26, 4, "#8a8ab0");
  GlR(c, 205, 920, 95, 66, K.amber, 0.7);
  R(c, 205, 920, 95, 66, "#f0b04a");
  Fr(c, 205, 920, 95, 66, "#ff8a2a");
  disc(c, fx(235), fy(952), 6, "#3a2010");
  for (let y = 935; y < 975; y += 12) R(c, 265, y, 28, 4, "#c8782a");
  // cyan sign
  GlR(c, 455, 935, 140, 66, "#4ff3ff", 0.9);
  R(c, 455, 935, 140, 66, "#8adcf0");
  Fr(c, 455, 935, 140, 66, "#4ff3ff");
  R(c, 465, 945, 120, 46, "#3a6a90");
  R(c, 475, 960, 40, 8, K.ice);
  disc(c, fx(540), fy(965), 4, K.ice);
  for (let i = 0; i < 5; i++) R(c, 470 + i * 20, 975, 12, 10 - (i % 3) * 2, "#b8fbff");
  // small AC right of the cyan sign
  R(c, 625, 970, 52, 52, "#3a3a5e");
  Fr(c, 625, 970, 52, 52, "#7a7ab0");
  disc(c, fx(651), fy(996), 5, "#15152a");
  // brick band + orange edge
  bricks2(c, 190, 1010, 430, 56, "#5a3a44", brickD);
  R(c, 190, 1006, 430, 6, "#ff8a2a");
  R(c, 190, 1006, 430, 2, "#ffb347");
  // yellow door and window (warm lit)
  GlR(c, 230, 1065, 70, 145, K.amber, 0.9);
  R(c, 224, 1060, 82, 152, "#5a3a10");
  R(c, 230, 1066, 70, 144, "#ffc040");
  R(c, 230, 1066, 70, 144, "#ffcc50");
  R(c, 236, 1072, 58, 132, "#ffd868");
  GlR(c, 345, 1075, 110, 80, K.amber, 0.9);
  R(c, 340, 1070, 120, 90, "#5a3a10");
  R(c, 346, 1076, 108, 78, "#ffb040");
  // monitor on the sill
  R(c, 385, 1110, 62, 50, "#3a3a5e");
  R(c, 391, 1116, 50, 34, "#8adcf0");
  R(c, 391, 1116, 50, 8, "#b8fbff");
  R(c, 405, 1160, 24, 8, "#3a3a5e");
  // dark door and bins
  R(c, 515, 1100, 70, 112, "#1c1a30");
  Fr(c, 515, 1100, 70, 112, "#3a3a60");
  R(c, 360, 1175, 80, 50, "#2a2a44");
  R(c, 625, 1160, 60, 65, "#3a3a5e");
  Fr(c, 625, 1160, 60, 65, "#5a5a86");
  R(c, 435, 1180, 66, 46, "#ff6a2a");
  for (let i = 0; i < 4; i++) R(c, 440 + i * 14, 1186, 8, 36, "#ffb347");
  R(c, 440, 1205, 56, 6, "#c84a1a");
  R(c, 135, 1170, 90, 56, "#2a2a44");

  // outer staircase on the left with glowing orange rail
  for (let i = 0; i < 12; i++) {
    R(c, 100 + i * 7, 1210 - i * 22, 34, 5, "#2a1d3e");
  }
  Ln(c, 108, 1215, 188, 960, "#ff8a2a");
  Ln(c, 112, 1215, 192, 960, "#ffd060");
  Ln(c, 128, 1215, 190, 1010, "#ff8a2a");

  // dish and the small neon window at far left
  R(c, 75, 895, 45, 55, "#2a3a8a");
  windowGrid(c, 80, 900, 35, 45, 8, 8, ["#6a8aff", "#8ab0ff"], "#1c2460", 77, 0.7);
  GlR(c, 75, 895, 45, 55, "#6a8aff", 0.6);
  R(c, 75, 1070, 70, 55, "#1c1c34");
  disc(c, fx(110), fy(1098), fs(30), "#2a2a44");

  // lamp post (left) with a warm lamp
  R(c, 35, 1100, 14, 122, "#3a3a5e");
  R(c, 22, 1110, 40, 112, "#4a4a70");
  R(c, 35, 840, 12, 270, "#3a3a5e");
  Ln(c, 41, 840, 90, 828, "#3a3a5e");
  Ln(c, 90, 828, 150, 850, "#3a3a5e");
  Gl(c, 165, 890, 70, K.amber, 1.2);
  R(c, 140, 865, 50, 50, "#ffb347");
  R(c, 146, 871, 38, 38, "#ffe29a");
  Fr(c, 140, 865, 50, 50, "#c8601a");

  /* ----------------------------------------------- pavement + cables */
  R(c, 0, 1228, 1300, 6, "#ff6a2a");
  R(c, 0, 1231, 1300, 6, "#c8401a");
  // a few cables between roof and annex
  const cx = mix(K.n4, K.n6, 0.4);
  Ln(c, 620, 700, 520, 690, cx);
  Ln(c, 612, 820, 520, 830, cx);
}

/** brick texture with explicit mortar (reference-pixel rectangle) */
function bricks2(c: Ctx, x: number, y: number, w: number, h: number, base: string, mortar: string) {
  const r = mulberry32(x * 31 + y * 7 + w);
  const x0 = fx(x);
  const y0 = fy(y);
  const w0 = fs(w);
  const h0 = fs(h);
  rect(c, x0, y0, w0, h0, mortar);
  for (let j = 0; j * 3 < h0; j++) {
    const off = j % 2 ? 4 : 0;
    for (let i = -1; i * 8 < w0; i++) {
      const bx = x0 + i * 8 + off;
      const xa = Math.max(bx, x0);
      const xb = Math.min(bx + 7, x0 + w0);
      if (xb <= xa) continue;
      rect(c, xa, y0 + j * 3, xb - xa, Math.min(2, h0 - j * 3), shade(base, (r() - 0.5) * 0.16));
    }
  }
}
