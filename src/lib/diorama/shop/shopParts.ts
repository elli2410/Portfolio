/** The store, part by part, following the reference left to right. Shelves, fridges and the stand are INSIDE the glass. */
import { alphaRect, ellipse, glow, mix, mulberry32, rect, shade, text, textW, type Ctx } from "../px";
import { ANNEX, UMBRELLA, DRINKS, ENTRANCE, FLOOR, GLASS, GROUND, MACHINES, P, PROD, ROOF, SIGN, h2 } from "./shopConfig";
import { fridge, rack, spr, stock } from "./shopItems";
import { bevel, chamfer, hgrad, shadowBelow, tex, vgrad } from "./shopTex";

/* ------------------------------------------------------------------ roof */
function unit(c: Ctx, x: number, y: number, w: number, h: number, fan: boolean) {
  bevel(c, x, y, w, h, "#7a8aa0", 0.3);
  tex(c, x + 1, y + 2, w - 2, h - 3, "#7a8aa0", x, 0.07, 3);
  rect(c, x, y + h - 2, w, 2, "#364660"); rect(c, x + w - 3, y + 1, 3, h - 2, "#566880");
  rect(c, x + 2, y + h, w - 4, 2, "#0a1422");
  if (fan) {
    rect(c, x + 4, y + 5, w - 16, h - 10, "#161e30");
    for (let i = 0; i < Math.floor((w - 20) / 3); i++) rect(c, x + 6 + i * 3, y + 6, 1, h - 12, "#c4d4e4");
    rect(c, x + 4, y + 5, w - 16, 1, "#2a3850");
    rect(c, x + w - 10, y + 5, 6, 3, "#2a3a52"); rect(c, x + w - 9, y + 6, 1, 1, "#f06a5a");
    rect(c, x + w, y + 6, 4, 2, "#566880"); rect(c, x + w + 3, y + 6, 1, 14, "#566880");   // pipe run
  } else {
    for (let i = 0; i < 5; i++) rect(c, x + 5, y + 5 + i * 3, w - 14, 1, "#2a3448");
    rect(c, x + 6, y + h - 8, 6, 3, "#1a2236"); rect(c, x + 7, y + h - 7, 4, 1, "#48e0c8");
  }
}
export function rooftopUnits(c: Ctx) { unit(c, 252, 117, 52, 23, true); unit(c, 389, 108, 40, 32, false); }

export function roofBand(c: Ctx, t: number) {
  const { x0, x1, y0, y1 } = ROOF, w = x1 - x0;
  // fascia: navy parapet with a lit edge and rivets, striped acrylic body, dark lower return
  bevel(c, x0, y0, w, 4, "#1c2a48", 0.3);
  for (let i = x0 + 6; i < x1 - 4; i += 12) rect(c, i, y0 + 1, 1, 1, "#6a84aa");
  const rows: [string, number][] = [["#2a3e5e", 1], ["#2fbfc8", 1], ["#e4feff", 1], ["#27c2ca", 1], ["#198996", 1], ["#17707e", 1], ["#2a4262", 1], ["#34507a", 1], ["#2a8aa0", 1], ["#26b8c4", 1], ["#86ecf0", 1], ["#2cc4cc", 1], ["#1a8a98", 2], ["#2a4a68", 1], ["#34b2be", 1], ["#a8f4f8", 1], ["#26b0bc", 1], ["#0e5a68", 1], ["#143048", 2]];
  let yy = y0 + 4;
  for (const [col, hh] of rows) { tex(c, x0, yy, w, hh, col, yy, 0.05, 3); yy += hh; }
  // panel joints with a lit edge, soft vertical sheen bands
  for (let i = x0 + 40; i < x1 - 10; i += 52) { rect(c, i, y0 + 4, 1, y1 - y0 - 4, "#08202c"); alphaRect(c, i + 1, y0 + 4, 1, y1 - y0 - 4, "#3ad0d8", 0.35); }
  for (let i = 0; i < 4; i++) alphaRect(c, x0 + 60 + i * 96, y0 + 4, 14, y1 - y0 - 4, "#ffffff", 0.05);
  const sx = x0 + ((t * 24) % (w - 40));
  alphaRect(c, sx, y0 + 7, 34, 1, "#ffffff", 0.5); alphaRect(c, sx + 6, y0 + 19, 26, 1, "#ffffff", 0.35);
  // end caps and drip edge
  bevel(c, x0 - 1, y0, 3, y1 - y0, "#12203a", 0.3); bevel(c, x1 - 2, y0, 3, y1 - y0, "#12203a", 0.3);
  rect(c, x0, y1 - 1, w, 1, "#06101e");
  // soffit under the roof: dark underside with a row of tiny downlights, then shadow cast onto the glass
  rect(c, x0, y1, w, 4, "#0a1428"); rect(c, x0, y1, w, 1, "#1e3050");
  for (let i = x0 + 8; i < x1 - 4; i += 14) { rect(c, i, y1 + 2, 3, 1, "#f4feff"); alphaRect(c, i - 3, y1 + 3, 9, 6, "#d8f6f4", 0.12); }
  for (let j = 0; j < 12; j++) alphaRect(c, x0, y1 + 4 + j, w, 1, "#000000", 0.4 * (1 - j / 12));
  glow(c, (x0 + x1) / 2, y1 + 6, 140, "#2fbfc8", 0.22);
}

/* ------------------------------------------------------------------ annex */
export function annex(c: Ctx, t: number) {
  const { x0, x1 } = ANNEX, y0 = ROOF.y0;
  tex(c, x0, y0, x1 - x0, GROUND - y0, "#0e1634", 12, 0.12, 4);
  for (let i = x0 + 16; i < x1; i += 24) { rect(c, i, y0 + 36, 1, GROUND - y0 - 36, "#080e22"); rect(c, i + 1, y0 + 36, 1, GROUND - y0 - 36, "#1c2a54"); }
  for (let j = y0 + 66; j < 262; j += 24) rect(c, x0, j, x1 - x0, 1, "#0a1230");
  bevel(c, x0, y0, x1 - x0, 4, "#1c2a48", 0.3);
  // screens with little faces, vented panel, two vertical signs
  for (const [px, f] of [[422, 0], [446, 1]] as const) {
    bevel(c, px, y0 + 6, 21, 27, "#1e3050", 0.3); rect(c, px + 2, y0 + 8, 17, 23, "#082630");
    vgrad(c, px + 3, y0 + 9, 15, 21, f ? "#2a98a8" : "#44c4cc", f ? "#1a6a7a" : "#2a98a8");
    rect(c, px + 6, y0 + 14, 3, 3, "#06141c"); rect(c, px + 12, y0 + 14, 3, 3, "#06141c"); rect(c, px + 7, y0 + 21, 7, 1, "#06141c"); rect(c, px + 6, y0 + 20, 1, 1, "#06141c"); rect(c, px + 14, y0 + 20, 1, 1, "#06141c");
    alphaRect(c, px + 3, y0 + 9, 15, 4, "#ffffff", 0.12);
  }
  bevel(c, 470, y0 + 6, 15, 27, "#16243a", 0.25); for (let i = 0; i < 5; i++) { rect(c, 472, y0 + 9 + i * 5, 11, 2, i % 2 ? "#3a5a78" : "#7ab0d0"); rect(c, 472, y0 + 11 + i * 5, 11, 1, "#0a1628"); }
  bevel(c, 487, y0 + 8, 9, 22, "#c4503a", 0.3); rect(c, 488, y0 + 10, 7, 6, "#f4d8a8"); rect(c, 489, y0 + 12, 5, 1, "#8a2a24"); rect(c, 489, y0 + 19, 5, 8, "#8a2a24"); rect(c, 490, y0 + 21, 3, 1, "#f0d0a0");
  bevel(c, 497, y0 + 8, 9, 24, "#2a78d8", 0.3); rect(c, 498, y0 + 10, 7, 7, "#f4e468"); rect(c, 499, y0 + 12, 5, 2, "#1a3a8a"); rect(c, 499, y0 + 20, 5, 8, "#1a3a8a"); rect(c, 500, y0 + 22, 3, 3, "#a8d0f8");
  // notice board, small boards, window-like dark panel
  bevel(c, 424, 186, 30, 30, "#2e5a46", 0.3); rect(c, 427, 190, 24, 8, "#3a7a5a"); for (let i = 0; i < 5; i++) rect(c, 428 + i * 5, 201, 3, 6, PROD[(i * 3) % 10]); rect(c, 427, 210, 24, 2, "#8ac8a0");
  bevel(c, 456, 186, 22, 13, "#2a5a78", 0.3); rect(c, 458, 189, 18, 2, "#7ab0d8"); rect(c, 458, 193, 12, 2, "#5a90b8");
  bevel(c, 480, 186, 8, 26, "#3a6a98", 0.3); rect(c, 482, 190, 4, 18, "#a8d0f0");
  bevel(c, 490, 190, 12, 22, "#8a4a88", 0.3); rect(c, 492, 193, 8, 4, "#f4bce4"); rect(c, 492, 200, 8, 8, "#5a2a58");
  // storage window (recessed): shelves of cartons seen in the dim
  bevel(c, 424, 220, 28, 26, "#06081a", 0.2); rect(c, 426, 222, 24, 22, "#0a1226");
  for (const yb of [231, 242]) { stock(c, 427, 449, yb, yb * 3, ["box", "bowl", "carton", "jar"], ["#8a7a68", "#6a7a98", "#a85a5a"], 0.35, false); rect(c, 426, yb, 24, 1, "#4a5a7a"); rect(c, 426, yb + 1, 24, 1, "#0a1020"); }
  alphaRect(c, 426, 222, 24, 4, "#d8f6f4", 0.12);
  // monitor with a face + junction box with tiny status lights
  bevel(c, 456, 226, 30, 20, "#1c2a4a", 0.3); rect(c, 458, 228, 26, 14, "#0a1226");
  rect(c, 462, 232, 4, 4, "#e8f0ff"); rect(c, 472, 232, 4, 4, "#e8f0ff"); rect(c, 466, 239, 8, 1, "#7ab0e0"); rect(c, 463, 233, 1, 1, "#2a4a8a"); rect(c, 473, 233, 1, 1, "#2a4a8a");
  bevel(c, 488, 226, 12, 20, "#566880", 0.3); rect(c, 490, 228, 8, 8, "#2a3448"); rect(c, 491, 238, 2, 2, Math.floor(t * 2) % 2 ? "#7af0a0" : "#2a6a40"); rect(c, 495, 238, 2, 2, "#f06a5a"); rect(c, 491, 242, 6, 1, "#1a2236");
  for (let i = 0; i < 3; i++) rect(c, 490 + i * 3, 230, 2, 4, i % 2 ? "#c8d4e0" : "#7a8aa0");
  // notice board with pinned sheets + two shelves of goods
  bevel(c, 424, 248, 28, 18, "#7a5a3a", 0.3); rect(c, 426, 250, 24, 14, "#b89868");
  for (const [sx, sy, sw, sh, col] of [[427, 251, 7, 8, "#f4f0e4"], [436, 251, 6, 5, "#e87aa8"], [444, 251, 5, 9, "#f0d050"], [436, 257, 7, 6, "#8ad0d8"], [427, 260, 7, 3, "#d84652"]] as const) { rect(c, sx, sy, sw, sh, col); rect(c, sx + Math.floor(sw / 2), sy, 1, 1, "#2a2a3a"); }
  for (const yb of [253, 261]) {
    stock(c, 458, 500, yb, yb * 5, ["can", "sCan", "bowl", "box"], PROD, 0.1, false);
    rect(c, 456, yb, 46, 1, "#d8d0b8"); rect(c, 456, yb + 1, 46, 2, "#8a8268"); rect(c, 456, yb + 3, 46, 1, "#1a1a2e");
  }
  // conduit pipe down the right edge with a bracket and a small lamp
  rect(c, 503, 150, 2, 140, "#2a3a5a"); rect(c, 503, 150, 1, 140, "#4a6a96");
  for (const yy of [170, 210, 250]) rect(c, 502, yy, 4, 2, "#566880");
  rect(c, 498, 180, 5, 3, "#3a4a66"); rect(c, 499, 183, 3, 2, "#ffd98a"); glow(c, 500, 186, 10, P.warm, 0.5);
  // three display boxes with posters and stock, standing on the ground (as in the reference)
  const box = (bx: number, w: number, face: string, frame: string, seed: number) => {
    bevel(c, bx, 268, w, 32, frame, 0.3); rect(c, bx + 2, 270, w - 4, 28, face);
    vgrad(c, bx + 2, 270, w - 4, 28, mix(face, "#ffffff", 0.18), mix(face, "#000000", 0.3));
    stock(c, bx + 3, bx + w - 3, 283, seed, ["box", "chips", "carton"], PROD, 0.05, false);
    stock(c, bx + 3, bx + w - 3, 296, seed + 5, ["can", "jar", "cup"], PROD, 0.05, false);
    rect(c, bx + 3, 284, w - 6, 1, "#40507a"); rect(c, bx + 3, 297, w - 6, 1, "#40507a");
    rect(c, bx + 4, 271, w - 8, 4, mix(face, "#000", 0.45));
  };
  box(420, 33, "#9ab4d0", "#4a3a3a", 51); box(456, 24, "#3a3a7a", "#2a2040", 57); box(482, 23, "#a8a0c8", "#8a2a34", 61);
  void t;
}

/* ------------------------------------------------------------------ sign + pole */
export function pole(c: Ctx) {
  const px = SIGN.poleX;
  rect(c, px, SIGN.y + SIGN.h - 2, 3, ROOF.y0 - SIGN.y - SIGN.h + 4, "#7aa2bc"); rect(c, px, SIGN.y, 1, ROOF.y0 - SIGN.y, "#cfe4f0"); rect(c, px + 2, SIGN.y + SIGN.h, 1, ROOF.y0 - SIGN.y - SIGN.h, "#3a5a76");
  rect(c, px - 4, SIGN.y + SIGN.h + 6, 4, 2, "#566880"); rect(c, px - 4, SIGN.y + SIGN.h + 6, 1, 8, "#566880");
}
export function signBoard(c: Ctx, t: number) {
  const { x, y, w, h } = SIGN;
  glow(c, x + w / 2, y + h / 2, 44, P.teal3, 0.35);
  rect(c, x - 1, y - 1, w + 2, h + 2, "#0a1420");
  bevel(c, x, y, w, h, P.cream, 0.3); rect(c, x, y + h - 2, w, 2, P.cream2);
  tex(c, x + 2, y + 2, w - 4, h - 4, "#0e3a42", 8, 0.06, 3);
  vgrad(c, x + 2, y + 2, w - 4, h - 4, "#14525a", "#0a2c34");
  rect(c, x + 2, y + 2, w - 4, 1, P.teal3);
  for (const [bx, by] of [[x + 1, y + 1], [x + w - 2, y + 1], [x + 1, y + h - 2], [x + w - 2, y + h - 2]] as const) rect(c, bx, by, 1, 1, "#7a6a50");
  const tw = textW("ELLI", 3), tx = x + Math.floor((w - tw) / 2);
  text(c, tx + 1, y + 7, "ELLI", "#04121a", 3); text(c, tx, y + 6, "ELLI", "#f8f0d8", 3); text(c, tx, y + 5, "ELLI", "#ffffff", 3);
  rect(c, x + 5, y + 24, w - 10, 1, P.teal3);
  text(c, x + Math.floor((w - textW("MART 24H")) / 2), y + 28, "MART 24H", P.teal4, 1);
  for (let i = 0; i < 6; i++) rect(c, x + 6 + i * 8, y + h - 8, 5, 2, i === Math.floor(t * 2) % 6 ? "#ffffff" : P.teal2);
}

/* ------------------------------------------------------------------ ground + light integration */
export function machineShadows(c: Ctx) {
  for (const m of [DRINKS, UMBRELLA, MACHINES.projects, MACHINES.skills]) {
    ellipse(c, m.x + m.w / 2, GROUND - 1, m.w / 2 + 4, 3, "#000000");
    alphaRect(c, m.x - 4, GROUND - 5, m.w + 8, 5, "#000000", 0.25);
  }
}
/** after the machines: interior light falls on their upper faces and the pavement in front of them glows */
export function machineLight(c: Ctx) {
  for (const m of [DRINKS, UMBRELLA, MACHINES.projects, MACHINES.skills]) {
    for (let j = 0; j < 30; j++) alphaRect(c, m.x, m.y + j, m.w, 1, "#cfeff0", 0.1 * (1 - j / 30));
    alphaRect(c, m.x, m.y, 1, m.h, "#9fe0e8", 0.12);
  }
}
export function groundStrip(c: Ctx) {
  const { x0, x1 } = GLASS;
  tex(c, 0, GROUND - 4, 560, 4, "#2a4056", 4, 0.08, 3);
  rect(c, 0, GROUND - 4, 560, 1, "#6a8aa4"); rect(c, 0, GROUND - 1, 560, 1, "#101e32");
  for (let i = 6; i < 560; i += 22) rect(c, i, GROUND - 3, 1, 3, "#142438");
  alphaRect(c, x0, GROUND - 4, x1 - x0, 4, "#bfeef0", 0.16);
  // warm wedge of light falling out of the open entrance
  for (let j = 0; j < 4; j++) alphaRect(c, ENTRANCE.x0 - j * 3, GROUND - 4 + j, ENTRANCE.x1 - ENTRANCE.x0 + j * 6, 1, "#ffd98a", 0.3 - j * 0.05);
  // doormat
  bevel(c, ENTRANCE.x0 + 4, FLOOR + 0, ENTRANCE.x1 - ENTRANCE.x0 - 8, 2, "#0c3a40", 0.3);
}
void shade; void shadowBelow; void hgrad; void chamfer;
