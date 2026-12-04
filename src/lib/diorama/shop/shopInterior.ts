/** Everything seen through the glass: dense stocked shelves, wall displays, the entrance with its counter, the tall rack; plus the glass itself. */
import { alphaRect, mix, mulberry32, rect, text, type Ctx } from "../px";
import { ENTRANCE, FLOOR, GLASS, P, PROD, h2 } from "./shopConfig";
import { fridge, rack, spr, stock, type Spr } from "./shopItems";
import { bevel, shadowBelow, tex, vgrad } from "./shopTex";

function beam(c: Ctx, x: number, y: number, w: number) {
  rect(c, x, y, w, 1, "#ffffff"); rect(c, x, y + 1, w, 1, "#e8fcfc"); rect(c, x, y + 2, w, 1, "#8ad8e0");
  for (let i = 0; i < 40; i++) alphaRect(c, x - Math.floor(i / 3), y + 3 + i, w + Math.floor(i / 3) * 2, 1, "#d8f6f4", 0.075 * (1 - i / 40));
}
function backWall(c: Ctx, x: number, y: number, w: number, h: number, base: string, seed: number) {
  tex(c, x, y, w, h, base, seed, 0.1, 4);
  for (let j = 0; j < h; j++) alphaRect(c, x, y + j, w, 1, "#000000", 0.25 * (j / h));
}
/** items hanging from a peg rail: hook, then the pack */
function hangRail(c: Ctx, x: number, y: number, w: number, kinds: Spr[], seed: number) {
  rect(c, x, y, w, 1, "#8aa0b8"); rect(c, x, y + 1, w, 1, "#2a3a50");
  let px = x + 2, i = 0;
  while (px < x + w - 5) { const k = kinds[i++ % kinds.length]; rect(c, px + 1, y + 2, 1, 1, "#c8d4e0"); spr(c, k, px, y + 3 + 8, PROD[(seed + i * 3) % 10], PROD[(seed + i * 5 + 2) % 10]); px += 6; }
}
/** small pennant/price flags hanging from the ceiling */
function _wobbler(c: Ctx, x: number, y: number, col: string, s: string) {
  rect(c, x + 3, y, 1, 4, "#6a8aa0"); bevel(c, x, y + 4, 8, 9, col, 0.3); text(c, x + 1, y + 6, s, "#fff", 1);
}


/** the wall above and between the machines. Every fixture is dimmed a little and shadowed from the ceiling so it reads as deep inside the shop. */
function wallStrip(c: Ctx, y0: number) {
  const top = y0 + 8;
  const shelf = (sx: number, sw: number, rows: number[], kinds: Spr[], cols: string[], seed: number) => {
    rect(c, sx - 1, top + 1, 1, 27, "#3a2a22"); rect(c, sx + sw, top + 1, 1, 27, "#3a2a22");
    for (const yb of rows) {
      stock(c, sx, sx + sw, yb, seed + yb, kinds, cols, 0.14, false);
      rect(c, sx - 1, yb, sw + 2, 1, "#e0d4aa"); rect(c, sx - 1, yb + 1, sw + 2, 2, "#7a6a52"); rect(c, sx - 1, yb + 3, sw + 2, 1, "#1a1420");
      for (let px = sx + 2; px < sx + sw - 3; px += 5 + Math.floor(h2(px, yb, 3) * 3)) { rect(c, px, yb + 1, 3, 1, h2(px, yb, 4) < 0.3 ? "#f2d24a" : "#f4f6f4"); if (h2(px, yb, 5) < 0.4) rect(c, px + 1, yb + 2, 1, 1, "#c8404a"); }
      rect(c, sx + 1, yb + 3, 2, 2, "#2a2030"); rect(c, sx + sw - 3, yb + 3, 2, 2, "#2a2030");   // brackets
    }
  };
  // U1: wall shelf with snacks
  shelf(66, 34, [top + 12, top + 24], ["chips", "box", "bread", "cup"], ["#c8b898", "#7a6a8a", "#d8a050", "#a85a5a"], 1);
  // convex security mirror in the ceiling corner
  rect(c, 63, top + 1, 1, 3, "#8aa0b8"); ellipseMirror(c, 64, top + 7);
  // U2: pinboard with notices and a printed menu
  bevel(c, 103, top + 2, 18, 25, "#7a5a3a", 0.3); rect(c, 105, top + 4, 14, 21, "#d8caa0");
  rect(c, 106, top + 5, 6, 8, "#f4f0e4"); for (let i = 0; i < 4; i++) rect(c, 107, top + 6 + i * 2, 4, 1, "#7a7a8a");
  rect(c, 113, top + 5, 5, 6, "#e87aa8"); rect(c, 106, top + 15, 7, 8, "#f0d050"); rect(c, 114, top + 13, 5, 10, "#8ad0d8");
  rect(c, 109, top + 4, 1, 1, "#d84652"); rect(c, 115, top + 4, 1, 1, "#2a62b0");
  // U3: slim banner above the umbrella stand
  bevel(c, 125, top + 2, 8, 40, "#c8402a", 0.3); text(c, 126, top + 4, "24", "#fff0c0", 1); text(c, 126, top + 10, "H", "#fff0c0", 1);
  rect(c, 126, top + 18, 6, 1, "#fff0c0"); rect(c, 126, top + 22, 6, 1, "#fff0c0"); rect(c, 126, top + 26, 6, 1, "#fff0c0");
  // U4: shelf with noodles and jars
  shelf(136, 36, [top + 12, top + 24], ["bowl", "cup", "jar", "yogurt"], ["#d84652", "#c8b898", "#6a8aa0", "#d8c070"], 2);
  // U5: electronic price board
  bevel(c, 176, top + 2, 22, 14, "#0a1020", 0.3);
  const rows = [["1.5", "#7ae8e8"], ["2.0", "#ffb347"], ["0.9", "#8cd24a"]] as const;
  rows.forEach(([s, col], i) => { rect(c, 178, top + 4 + i * 4, 1, 3, PROD[(i * 4) % 10]); text(c, 181, top + 4 + i * 4, s, col, 1); });
  // wall clock
  rect(c, 183, top + 19, 9, 9, "#2a3a50"); rect(c, 184, top + 20, 7, 7, "#f4f0e4"); rect(c, 187, top + 21, 1, 3, "#1a2030"); rect(c, 187, top + 23, 3, 1, "#1a2030"); rect(c, 187, top + 23, 1, 1, "#c8404a");
  // U6: shelf of dairy, tubes and rice balls
  shelf(202, 36, [top + 12, top + 24], ["yogurt", "onigiri", "tube", "bun", "jar"], ["#f2efe4", "#8aa890", "#e87aa8", "#c88a50"], 3);
  // peg rail with hanging goods between the shelf and the poster
  rect(c, 240, top + 2, 1, 4, "#6a8aa0");
  // ceiling-hung price flags between fixtures
  for (const [fx, col] of [[100, "#c8402a"], [172, "#168080"], [199, "#2a62b0"]] as const) { rect(c, fx + 1, top - 2, 1, 4, "#6a8aa0"); rect(c, fx - 1, top + 2, 5, 5, col); rect(c, fx - 1, top + 2, 5, 1, "#ffffff"); }
  // yellow promo poster over the fridge, with product pictures
  bevel(c, 244, top + 1, 22, 24, "#f0c850", 0.25); rect(c, 245, top + 2, 20, 4, "#c8402a"); text(c, 246, top + 2, "COLD", "#fff0c0", 1);
  (["slim", "can", "juice", "sCan", "slim"] as const).forEach((k, i) => spr(c, k, 246 + i * 4, top + 22, PROD[(i * 3) % 10], PROD[(i * 3 + 4) % 10]));
  // depth: ceiling shadow falling on everything, and a soft falloff to the floor
  for (let j = 0; j < 12; j++) alphaRect(c, 62, top + j, 204, 1, "#000000", 0.34 * (1 - j / 12));
}
function ellipseMirror(c: Ctx, cx: number, cy: number) {
  rect(c, cx - 3, cy - 1, 7, 5, "#c8d8e8"); rect(c, cx - 2, cy - 2, 5, 7, "#c8d8e8"); rect(c, cx - 2, cy - 1, 5, 5, "#38506a"); rect(c, cx - 1, cy, 2, 1, "#d8f0f8"); rect(c, cx, cy + 2, 2, 1, "#88a8c0");
}

/** steam rising from the counter warmer: the only animated part of the interior */
export function steam(c: Ctx, t: number) {
  const cy = FLOOR - 34, ex0 = ENTRANCE.x0;
  for (let i = 0; i < 3; i++) { const sx = ex0 + 12 + i * 3, sy = cy - 14 - Math.round((t * 3 + i * 2) % 6); alphaRect(c, sx, sy, 1, 2, "#e8f4f4", 0.35 - ((t * 3 + i * 2) % 6) * 0.05); }
}

export function interior(c: Ctx, _t: number) {
  const { x0, x1, y0 } = GLASS;
  rect(c, x0, y0, x1 - x0, FLOOR - y0, "#08101e");
  tex(c, x0, y0, x1 - x0, 6, "#1c2444", 2, 0.08, 3); rect(c, x0, y0 + 6, x1 - x0, 1, "#080e1c");
  for (let i = x0 + 14; i < x1; i += 38) rect(c, i, y0, 1, 6, "#10182e");

  // ---- back wall behind the machines: dark panelled wall (purple left, sage right) with the whole strip above the machines fitted out
  backWall(c, 62, y0 + 7, 82, 105, "#2c264e", 4);
  backWall(c, 144, y0 + 7, 122, 105, "#41584a", 6);
  for (let x = 62; x < 266; x += 17) rect(c, x, y0 + 7, 1, 105, "#0e1426");          // wall panel joints
  rect(c, 62, y0 + 7, 204, 2, "#6a8a72");
  wallStrip(c, y0);
  // an in-store drinks fridge in the slot that is left behind the Skills machine
  fridge(c, 247, 216, 19, 82, 7, "#1a8a98", "ICE", 0.12);

  // ---- window zone (x266-310): notice board, peg rail of hanging packs, stocked rack, stand
  rect(c, 266, y0 + 7, 44, FLOOR - y0 - 7, "#0e1630");
  bevel(c, 268, y0 + 9, 40, 24, "#8aa090", 0.25);
  rect(c, 271, y0 + 12, 14, 9, "#e87aa8"); rect(c, 271, y0 + 12, 14, 1, "#f8b8d0"); rect(c, 287, y0 + 12, 18, 9, "#f0e8d0");
  spr(c, "bowl", 274, y0 + 20, "#d84652", "#f0d050"); spr(c, "bun", 290, y0 + 20, "#c88a50", "#e8e0c0"); spr(c, "onigiri", 298, y0 + 20, "#f2efe4", "#d84652");
  text(c, 271, y0 + 25, "FRESH", "#e8f4e8", 1); rect(c, 271, y0 + 31, 34, 1, "#2a62b0");
  hangRail(c, 268, y0 + 36, 40, ["slim", "tube", "pouch", "yogurt"], 11);
  rack(c, 268, y0 + 62, 40, 56, { seed: 21, rows: 3, kinds: ["box"], rowKinds: [["bowl", "cup"], ["chips", "box"], ["bread", "jar", "box"]], cols: ["#c8b898", "#d8a050", "#a85a5a"], wood: "#6a4a30" });
  tex(c, 268, FLOOR - 36, 40, 28, "#2a1c1c", 3, 0.08, 3);
  bevel(c, 272, FLOOR - 26, 16, 18, "#c8a070", 0.3); rect(c, 275, FLOOR - 26, 10, 1, "#e8d8a8"); rect(c, 276, FLOOR - 22, 8, 5, "#f2efe4");
  spr(c, "bowl", 292, FLOOR - 9, "#f2efe4", "#d84652"); spr(c, "bowl", 292, FLOOR - 4, "#f2efe4", "#2a62b0"); spr(c, "box", 300, FLOOR - 9, "#c8b898", "#d84652");

  // ---- entrance (x311-354): open, warm; top shelf of fresh food, rack, and a checkout counter with register, warmer and sweets
  const { x0: ex0, x1: ex1 } = ENTRANCE, ew = ex1 - ex0;
  vgrad(c, ex0, y0 + 7, ew, FLOOR - y0 - 7, "#5a4430", "#2a1c18");
  bevel(c, ex0 + 3, y0 + 12, ew - 6, 28, "#c8b878", 0.3);
  stock(c, ex0 + 4, ex1 - 4, y0 + 36, 91, ["onigiri", "bun", "bowl", "pouch", "bread"], ["#e8dcb0", "#c88a50", "#e87aa8", "#8aa890"], 0, true);
  rect(c, ex0 + 3, y0 + 37, ew - 6, 3, "#8a7848"); rect(c, ex0 + 3, y0 + 37, ew - 6, 1, "#f0e4a0");
  rack(c, ex0 + 3, y0 + 44, ew - 6, 44, { seed: 33, rows: 3, kinds: ["box"], rowKinds: [["box", "bowl", "jar"], ["chips", "carton", "box"], ["bread", "yogurt", "tube"]], cols: ["#6a8a78", "#a87858", "#c8c0a0"], wood: "#7a5a3a" });
  // counter
  const cy = FLOOR - 34;
  tex(c, ex0 + 1, cy, ew - 2, 34, "#6a4630", 9, 0.1, 3);
  bevel(c, ex0, cy, ew, 4, "#e8dcb8", 0.2); rect(c, ex0, cy + 4, ew, 1, "#a89870");
  for (let i = 0; i < ew - 4; i += 7) { rect(c, ex0 + 3 + i, cy + 8, 5, 20, "#5a3a26"); rect(c, ex0 + 3 + i, cy + 8, 5, 1, "#8a6444"); }
  // register + receipt, candy display box, warmer with steam
  bevel(c, ex0 + 26, cy - 11, 13, 8, "#10202e", 0.25); rect(c, ex0 + 28, cy - 10, 9, 5, "#1a6a74"); rect(c, ex0 + 29, cy - 9, 5, 1, "#7ae8e8"); rect(c, ex0 + 29, cy - 7, 3, 1, "#3ab8c0");
  rect(c, ex0 + 31, cy - 3, 4, 3, "#10202e"); rect(c, ex0 + 36, cy - 6, 2, 6, "#f0f4f6");
  bevel(c, ex0 + 3, cy - 9, 18, 9, "#10202e", 0.2); rect(c, ex0 + 4, cy - 8, 16, 6, "#2a5a64");
  for (let i = 0; i < 4; i++) { rect(c, ex0 + 5 + i * 4, cy - 7, 3, 4, PROD[(i * 2 + 1) % 10]); rect(c, ex0 + 5 + i * 4, cy - 7, 3, 1, "#ffffff"); }
  rect(c, ex0 + 4, cy - 8, 6, 5, "#ffffff"); // glass glint
  alphaRect(c, ex0 + 4, cy - 8, 6, 5, "#d8f6f4", 0.4);
  rect(c, ex0 + 22, cy - 5, 3, 5, "#e04a4a"); rect(c, ex0 + 22, cy - 6, 3, 1, "#f08a8a"); rect(c, ex0 + 22, cy - 4, 3, 1, "#ffffff");   // pen cup/jar
  // bottom: brown crates under the counter edge
  shadowBelow(c, ex0 + 1, cy + 4, ew - 2, 4, 0.35);

  // ---- tall shelving (x355-416): each row is a category
  rack(c, 356, y0 + 8, 60, FLOOR - y0 - 8 - 22, { seed: 41, rows: 6, kinds: ["box"], rowKinds: [["chips", "box"], ["bowl", "cup"], ["bread", "yogurt", "jar"], ["carton", "box", "juice"], ["tube", "pouch", "slim"], ["can", "sCan", "jar"]], rowCols: [["#d8c8a8", "#e87aa8", "#c8d0d8"], ["#c04a52", "#d8a050", "#4aa8a0"], ["#e8e0c0", "#c8a070", "#8aa890"], ["#6a8aa0", "#e87aa8"], ["#4aa8a0", "#c8d0d8", "#f0d050"], ["#c04a52", "#3a78d0", "#8cd24a"]], cols: ["#d8c8a8"], steel: "#5a4a6a" });
  bevel(c, 390, FLOOR - 24, 26, 24, "#3aa860", 0.35); for (let i = 0; i < 26; i += 5) rect(c, 391 + i, FLOOR - 22, 1, 20, "#1e7a40");
  for (let i = 0; i < 3; i++) spr(c, "bottle", 393 + i * 7, FLOOR - 22 + 0, PROD[(i * 4) % 10], PROD[(i * 4 + 3) % 10]);
  stock(c, 356, 388, FLOOR - 2, 55, ["box", "carton", "pouch", "bread"], ["#c8d0d8", "#e87aa8", "#d8a050"], 0, false);
  bevel(c, 357, FLOOR - 22, 30, 16, "#a8845a", 0.3); rect(c, 357, FLOOR - 16, 30, 2, "#d8c090"); rect(c, 366, FLOOR - 22, 3, 16, "#d8c090"); text(c, 372, FLOOR - 19, "BOX", "#5a3a22", 1);

  // ---- left shelf unit INSIDE the glass (x8-66) with category rows, restock cartons and a striped endcap in front
  rack(c, 8, y0 + 8, 58, FLOOR - y0 - 8, { seed: 5, rows: 5, kinds: ["box"], rowKinds: [["bottle", "water", "bottle"], ["can", "sCan", "slim"], ["box", "bowl"], ["jar", "yogurt", "pouch"], ["chips", "bread", "box"]], rowCols: [[P.teal3, "#2a62b0", "#c8d0d8"], ["#8a3a3a", "#3a78d0", "#f0d050", "#8cd24a"], ["#d8a050", "#c8b898", "#a85a5a"], ["#a860c8", "#f0d050", "#e87aa8"], ["#c04a52", "#d8a050", "#4aa8a0"]], cols: ["#d8c8a8"], wood: "#8a4a30", dim: 0.28 });
  bevel(c, 10, 262, 22, FLOOR - 262, "#a8845a", 0.3); rect(c, 10, 270, 22, 2, "#d8c090"); rect(c, 19, 262, 3, FLOOR - 262, "#d8c090"); text(c, 12, 274, "BOX", "#5a3a22", 1);
  bevel(c, 24, 252, 34, 12, "#1c2a4a", 0.3);
  for (let i = 0; i < 15; i++) rect(c, 26 + i * 2, 255, 1, 4, i % 2 ? "#2a3a6a" : "#f4f8fc");
  text(c, 28, 260, "SALE", "#f2d24a", 1);
  bevel(c, 24, 264, 34, FLOOR - 264, "#26344f", 0.2);
  stock(c, 25, 57, 276, 12, ["chips", "box", "bun", "bread"], ["#c04a52", "#4aa8a0", "#e8dcb0"], 0.05, false);
  stock(c, 25, 57, 290, 13, ["cup", "pouch", "can", "bowl"], ["#4aa8a0", "#c04a52", "#f0d050"], 0.05, false);
  rect(c, 24, 277, 34, 1, "#8aa8c8"); rect(c, 24, 291, 34, 1, "#8aa8c8");

  // ---- floor sheen and ceiling beams with light cones
  for (let y = FLOOR - 9; y < FLOOR; y++) rect(c, x0, y, x1 - x0, 1, mix("#1c2640", "#38445e", (y - (FLOOR - 9)) / 9));
  for (let i = x0; i < x1; i += 14) rect(c, i, FLOOR - 9, 1, 9, "#10182e");
  for (const [bx, bw] of [[10, 44], [84, 46], [178, 54], [290, 44], [352, 30]] as const) { beam(c, bx, y0 + 7, bw); alphaRect(c, bx + 4, FLOOR - 8, bw - 8, 3, "#d8f6f4", 0.16); }
}

/** glass front: tint, reflected foliage, streaks, mullions, top rail, kick plate, window stickers. Skips the entrance. */
export function glassFront(c: Ctx) {
  const { x0, x1, y0 } = GLASS;
  const panes: [number, number][] = [[x0, 66], [68, ENTRANCE.x0 - 2], [ENTRANCE.x1 + 2, x1]];
  const r = mulberry32(9);
  for (const [a, b] of panes) {
    const w = b - a;
    alphaRect(c, a, y0 + 7, w, FLOOR - y0 - 7, "#7ad8e8", 0.05);
    for (let j = 0; j < 46; j++) alphaRect(c, a, y0 + 7 + j, w, 1, "#a8e8f0", 0.13 * (1 - j / 46));
    for (let i = 0; i < w / 4; i++) { const gx = a + r() * w, gy = y0 + 8 + r() * 28; alphaRect(c, gx, gy, 3 + r() * 6, 2 + r() * 3, "#0a3020", 0.25); }
    for (let s = 0; s < Math.ceil(w / 44); s++) for (let j = 0; j < FLOOR - y0 - 9; j++) alphaRect(c, a + 8 + s * 44 + Math.floor(j * 0.45), y0 + 8 + j, 4 - (s % 2) * 2, 1, "#ffffff", 0.055);
    alphaRect(c, a, FLOOR - 12, w, 1, "#d8f6f4", 0.22);
  }
  for (const px of [6, 66, ENTRANCE.x0 - 3, ENTRANCE.x1, x1 - 2]) { bevel(c, px, y0 + 4, 3, FLOOR - y0 - 4, "#1c3050", 0.3); rect(c, px + 1, y0 + 4, 1, FLOOR - y0 - 4, "#4a6a96"); }
  bevel(c, x0, y0 + 4, x1 - x0, 3, "#223a60", 0.3);
  for (const [a, b] of [[x0, ENTRANCE.x0 - 3], [ENTRANCE.x1 + 3, x1]] as const) {
    tex(c, a, FLOOR - 9, b - a, 9, "#2a3a56", 3, 0.1, 3); rect(c, a, FLOOR - 9, b - a, 1, "#8aa8c8"); rect(c, a, FLOOR - 1, b - a, 1, "#0a1020");
    for (let i = a + 6; i < b - 3; i += 18) { rect(c, i, FLOOR - 6, 1, 1, "#aac4dc"); alphaRect(c, i + 2, FLOOR - 8, 9, 1, "#ffffff", 0.14); }
  }
  // window stickers: payment marks and an hours plate on the glass
  rect(c, 270, y0 + 100, 12, 6, "#d84652"); text(c, 271, y0 + 101, "PAY", "#fff", 1);
  rect(c, 286, y0 + 100, 12, 6, "#2a62b0"); text(c, 287, y0 + 101, "ATM", "#fff", 1);
  rect(c, 380, y0 + 10, 30, 8, "#06202a"); rect(c, 380, y0 + 10, 30, 1, P.teal3); text(c, 382, y0 + 12, "OPEN 24", P.teal4, 1);
  // entrance: bright door-leaf edge, lintel
  rect(c, ENTRANCE.x1 - 1, y0 + 8, 2, FLOOR - y0 - 8, "#f4fafc"); rect(c, ENTRANCE.x1, y0 + 8, 1, FLOOR - y0 - 8, "#ffffff");
  bevel(c, ENTRANCE.x0 - 1, y0 + 4, ENTRANCE.x1 - ENTRANCE.x0 + 2, 5, "#223a60", 0.3);
  rect(c, ENTRANCE.x0 + 4, y0 + 5, ENTRANCE.x1 - ENTRANCE.x0 - 8, 2, "#e8fcfc");
}
void _wobbler;
