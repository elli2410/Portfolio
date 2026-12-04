/**
 * Props of the underground bar: the stocked shelves, posters, neon signs, the jukebox and the left-wall utilities.
 * Everything is hand-composed (no random scatter) and drawn from the sprites in underItems.ts.
 */
import { alphaRect, dot, ellipse, glow, mix, rect, text, textW, type Ctx } from "../px";
import { bottle, candle, crate, hangingGlass, jar, martini, mug, plantPot, robot, shaker, tin, tumbler, wineGlass } from "./underItems";

const CYAN = "#4ff3ff";
const COL = { teal: "#1f8a80", blue: "#2a64a8", amber: "#c8842a", green: "#2f7a4e", wine: "#7a2a42", smoke: "#4a5a6a", red: "#b04a3a", steel: "#aab8c8", rose: "#d85a82", gold: "#d8a838", ice: "#9ad8f0" };

/** hand-composed stock for the four shelving units (upper compartments: base y57, lower: base y77) */
export function stockShelves(c: Ctx) {
  const u = 57, l = 77;
  // unit A (80-138): spirits and glassware, with a glass rail under the upper board
  bottle(c, 84, u, "square", COL.teal, { lbl: "#e8d8a0" }); tin(c, 92, u, COL.red, 2); martini(c, 104, u, "#7fe8ff"); crate(c, 118, u, 12, 8, "#7a5a3a");
  tin(c, 85, l, COL.blue); tin(c, 94, l, COL.amber); crate(c, 104, l, 10, 5, "#6a5238"); tin(c, 121, l, COL.steel);
  // unit B (162-238)
  bottle(c, 166, u, "round", COL.wine); bottle(c, 176, u, "square", COL.green, { lbl: "#d8d8e8" }); jar(c, 185, u, CYAN, 7); plantPot(c, 198, u); shaker(c, 208, u); tin(c, 217, u, "#3a5a8a"); candle(c, 227, u);
  bottle(c, 166, l, "wine", COL.teal); bottle(c, 173, l, "spirit", COL.amber, { cap: "#7a3030" }); bottle(c, 181, l, "tall", COL.green); mug(c, 187, l, COL.blue); tumbler(c, 197, l, "#7ad8ff"); crate(c, 207, l, 12, 7, "#8a6a44"); bottle(c, 222, l, "flask", COL.rose);
  // unit C (262-338)
  crate(c, 266, u, 10, 8, "#8a6a44"); crate(c, 268, u - 8, 7, 4, "#6a5a3a"); bottle(c, 281, u, "decanter", COL.amber); robot(c, 291, u); tumbler(c, 300, u, "#e8a040", false); mug(c, 310, u, COL.red); martini(c, 322, u, "#ff9ab0", false);
  bottle(c, 266, l, "spirit", COL.blue); bottle(c, 274, l, "wine", COL.wine, { lbl: "#cfc0a0" }); bottle(c, 282, l, "tall", COL.teal); bottle(c, 287, l, "square", COL.gold); tin(c, 297, l, COL.red, 2); jar(c, 306, l, COL.rose, 7); bottle(c, 315, l, "wine", COL.green); bottle(c, 323, l, "spirit", COL.amber);
  // unit D (362-420), a glass rail as well
  bottle(c, 366, u, "round", COL.blue); mug(c, 376, u, COL.amber); jar(c, 386, u, "#e8a040", 7); martini(c, 396, u, null, false); tin(c, 407, u, COL.steel);
  crate(c, 365, l, 10, 5, "#6a5238"); tin(c, 379, l, COL.teal); tin(c, 388, l, COL.rose); tin(c, 398, l, COL.gold); tin(c, 408, l, COL.red);
  // hanging stemware: clipped upside down to the rails under the upper boards of units A and D
  const kinds = ["martini", "wine", "martini", "wine"] as const;
  for (const [x0, x1, xs] of [[80, 138, [87, 99, 111]], [362, 420, [367, 377, 387, 397]]] as const) {
    rect(c, x0 + 3, 60, x1 - x0 - 6, 1, "#9ab4cc"); rect(c, x0 + 3, 61, x1 - x0 - 6, 1, "#3a4e66");                                   // the rail and its shadow line
    xs.forEach((x, i) => hangingGlass(c, x, 61, kinds[(i + (x0 > 200 ? 1 : 0)) % 4], "#ffcf8a"));
  }
}

/* ------------------------------------------------------------------ posters */
type Art = "fish" | "bands" | "glass" | "waves" | "star" | "moon";
function poster(c: Ctx, x: number, y: number, w: number, h: number, bg: string, art: Art, fg: string, title: string, torn = false) {
  const edge = mix(bg, "#000000", 0.5), hi = mix(bg, "#ffffff", 0.28);
  rect(c, x, y, w, h, edge); rect(c, x + 1, y + 1, w - 2, h - 2, bg);                                                                 // paper with a dark border
  rect(c, x + 1, y + 1, w - 2, 1, hi); rect(c, x + 1, y + 1, 1, h - 2, mix(bg, "#ffffff", 0.12));
  for (let j = 2; j < h - 2; j += 2) alphaRect(c, x + 2, y + j, w - 4, 1, "#000000", 0.06);                                          // faint print lines
  const cx = x + Math.floor(w / 2), mid = y + Math.floor(h / 2) + 1;
  if (textW(title) <= w - 2) text(c, x + Math.floor((w - textW(title)) / 2), y + 3, title, fg);
  if (art === "fish") {
    for (let i = 0; i < 7; i++) { const hh = Math.round(2 * Math.sin((i + 0.5) / 7 * Math.PI)); rect(c, cx - 4 + i, mid - hh, 1, hh * 2 + 1, i % 3 === 0 ? mix(fg, bg, 0.3) : fg); }
    for (let k = 0; k < 3; k++) { dot(c, cx + 3 + k, mid - 1 - k + 0, fg); dot(c, cx + 3 + k, mid + 1 + k - 0, fg); } dot(c, cx - 3, mid - 1, bg);
    for (let i = 2; i < w - 2; i++) dot(c, x + i, y + h - 4 + Math.round(Math.sin(i * 1.1)), mix(fg, bg, 0.45));
  }
  if (art === "bands") { for (let i = 0; i < 3; i++) rect(c, x + 2, mid - 1 + i * 2, w - 4, 1, i === 1 ? fg : mix(fg, bg, 0.5)); for (let k = 0; k < 4; k++) rect(c, x + 3 + k * 3, y + h - 5, 2, 3, k % 2 ? fg : mix(fg, bg, 0.4)); }
  if (art === "glass") {
    for (let r = 0; r < 4; r++) rect(c, cx - 4 + r, mid - 2 + r, 9 - r * 2, 1, fg); rect(c, cx, mid + 2, 1, 3, fg); rect(c, cx - 2, mid + 5, 5, 1, fg); dot(c, cx + 3, mid - 4, "#ff6a7a");
  }
  if (art === "waves") for (let r = 0; r < 3; r++) for (let i = 2; i < w - 2; i++) dot(c, x + i, mid - 2 + r * 3 + Math.round(Math.sin(i * 0.9 + r * 1.3)), r === 1 ? fg : mix(fg, bg, 0.5));
  if (art === "star") { for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [0, 3], [0, -3]] as const) dot(c, cx + dx, mid + dy, fg); for (const [dx, dy] of [[1, 1], [-1, -1], [1, -1], [-1, 1]] as const) dot(c, cx + dx, mid + dy, mix(fg, bg, 0.5)); }
  if (art === "moon") { ellipse(c, cx, mid, 4, 4, fg); ellipse(c, cx + 2, mid - 1, 4, 4, bg); for (const [dx, dy] of [[-5, -3], [4, 3], [5, -4]] as const) dot(c, cx + dx, mid + dy, fg); }
  dot(c, x, y, "#d8d0b8"); dot(c, x + w - 1, y, "#d8d0b8"); dot(c, x + 1, y, "#bcb49c"); dot(c, x + w - 2, y, "#bcb49c");                  // tape at the top corners
  if (torn) { rect(c, x + w - 3, y + h - 3, 3, 3, "#0a121c"); dot(c, x + w - 4, y + h - 3, edge); dot(c, x + w - 3, y + h - 4, edge); }
}

/* -------------------------------------------------------------------- neon */
/** a neon sign: a dark acrylic backing with bright-cored tubes, standoff mounts and a cable */
function neon(c: Ctx, x: number, y: number) {
  const outer = "#1f6ad8", core = "#9ae8ff";
  glow(c, x + 17, y + 11, 30, "#3aa0ff", 0.55);
  alphaRect(c, x - 1, y - 1, 36, 24, "#06101e", 0.75);
  alphaRect(c, x - 2, y - 2, 38, 26, "#3aa0ff", 0.07);
  const tube = (rx: number, ry: number, rw: number, rh: number) => { rect(c, rx, ry, rw, rh, outer); };
  tube(x + 1, y, 32, 1); tube(x + 1, y + 21, 32, 1); tube(x, y + 1, 1, 20); tube(x + 33, y + 1, 1, 20);                                // rounded tube frame
  rect(c, x + 2, y, 30, 1, core); rect(c, x + 2, y + 21, 30, 1, core); rect(c, x, y + 2, 1, 18, core); rect(c, x + 33, y + 2, 1, 18, core);
  for (const [px, py] of [[x + 1, y + 1], [x + 32, y + 1], [x + 1, y + 20], [x + 32, y + 20]] as const) dot(c, px, py, core);
  text(c, x + 10, y + 4, "LAST", "#d8f4ff"); text(c, x + 10, y + 12, "CALL", "#d8f4ff");
  for (const ty of [y + 4, y + 12]) for (let i = 0; i < 15; i++) if (i % 4 === 3) alphaRect(c, x + 10 + i, ty + 5, 1, 1, "#3aa0ff", 0.35);   // the letters' soft halo below
  rect(c, x + 3, y + 10, 5, 1, CYAN); rect(c, x + 26, y + 10, 5, 1, CYAN); dot(c, x + 3, y + 9, "#3aa0ff"); dot(c, x + 30, y + 9, "#3aa0ff");
  for (const mx of [x + 6, x + 27]) { rect(c, mx, y - 4, 1, 4, "#3a4a60"); rect(c, mx - 1, y - 5, 3, 1, "#6a7a90"); }                      // standoff mounts to the wall
  rect(c, x + 33, y + 22, 1, 6, "#0a1018"); rect(c, x + 33, y + 28, 3, 1, "#0a1018");                                                  // power cable
}
function neonFish(c: Ctx, x: number, y: number) {
  const col = "#7af4ff", tube = "#1f8ad8";
  glow(c, x + 12, y + 7, 24, "#3aa0ff", 0.55);
  for (let i = 0; i <= 16; i++) { const h = Math.round(4 * Math.sin(Math.PI * (i + 0.5) / 17)); dot(c, x + 4 + i, y + 7 - h, col); dot(c, x + 4 + i, y + 7 + h, col); if (i % 2) { dot(c, x + 4 + i, y + 7 - h + 1, tube); dot(c, x + 4 + i, y + 7 + h - 1, tube); } }
  for (let k = 0; k <= 4; k++) { dot(c, x + 21 + k, y + 7 - k, col); dot(c, x + 21 + k, y + 7 + k, col); } rect(c, x + 25, y + 3, 1, 9, tube);
  for (let k = 0; k < 3; k++) dot(c, x + 9 + k * 3, y + 6 + (k % 2) * 2, tube);                                                          // scales
  rect(c, x + 6, y + 6, 2, 2, "#ff7ac8");                                                                                              // a tiny pink eye
  dot(c, x + 6, y + 6, "#ffd0ec");
  for (const bx of [x + 8, x + 18]) { rect(c, bx, y - 4, 1, 4, "#3a4a60"); rect(c, bx - 1, y - 5, 3, 1, "#6a7a90"); }
}
function neonWave(c: Ctx, x: number, y: number, w: number) {
  glow(c, x + w / 2, y, 28, "#3aa0ff", 0.4);
  for (let i = 0; i < w; i++) { const yy = y + Math.round(2 * Math.sin(i * 0.45)); dot(c, x + i, yy, "#9ae8ff"); dot(c, x + i, yy + 1, i % 3 ? "#2a9ae8" : "#1f6ad8"); }
  for (const bx of [x + 2, x + w - 3]) { rect(c, bx, y - 5, 1, 3, "#3a4a60"); rect(c, bx - 1, y - 6, 3, 1, "#6a7a90"); }
}

/* ---------------------------------------------------------------- jukebox */
function jukebox(c: Ctx, x0: number, y0: number) {
  glow(c, x0 + 15, y0 + 22, 28, CYAN, 0.45);
  alphaRect(c, x0 - 4, y0 + 59, 38, 4, CYAN, 0.14);                                                                                    // light on the floor
  const body = "#14213a", bodyHi = "#223a5e";
  rect(c, x0, y0 + 10, 30, 48, body);
  for (let r = 0; r <= 10; r++) { const t = (10 - r) / 10, half = Math.round(15 * Math.sqrt(1 - t * t)); rect(c, x0 + 15 - half, y0 + r, half * 2, 1, body); dot(c, x0 + 15 - half, y0 + r, "#8ad8ff"); dot(c, x0 + 14 + half, y0 + r, "#2a8ab0"); }
  rect(c, x0 + 1, y0 + 10, 1, 46, bodyHi);
  rect(c, x0 - 2, y0 + 12, 3, 44, "#7a9ab4"); rect(c, x0 - 2, y0 + 12, 1, 44, "#d8e8f4"); rect(c, x0 + 29, y0 + 12, 3, 44, "#6a8aa4"); rect(c, x0 + 31, y0 + 12, 1, 44, "#3a5a7a");        // chrome fins
  for (let i = 0; i < 6; i++) { dot(c, x0 - 1, y0 + 16 + i * 7, CYAN); dot(c, x0 + 30, y0 + 16 + i * 7, CYAN); }                        // light pips on the fins
  rect(c, x0 + 3, y0 + 5, 24, 32, "#9ab6cc"); rect(c, x0 + 4, y0 + 6, 22, 30, "#04101a");                                              // the window and its chrome frame
  rect(c, x0 + 4, y0 + 6, 22, 1, "#3a6a8a");
  for (let a = 0; a < 40; a++) { const ang = a / 40 * 6.283; dot(c, x0 + 15 + Math.round(Math.cos(ang) * 9), y0 + 18 + Math.round(Math.sin(ang) * 9), a % 5 === 0 ? "#ffffff" : CYAN); }   // glowing ring
  ellipse(c, x0 + 15, y0 + 18, 7, 7, "#0a2432"); ellipse(c, x0 + 15, y0 + 18, 4, 4, "#123a52"); ellipse(c, x0 + 15, y0 + 18, 1, 1, "#9ae8ff");   // the record
  for (let i = 0; i < 4; i++) rect(c, x0 + 7, y0 + 29 + i * 2, 16 - (i % 2) * 5, 1, i === 1 ? CYAN : "#1a6a8a");                        // track list
  rect(c, x0 + 4, y0 + 38, 22, 6, "#0c1626"); rect(c, x0 + 4, y0 + 38, 22, 1, "#3a5a7a");
  for (let i = 0; i < 4; i++) { rect(c, x0 + 6 + i * 4, y0 + 40, 3, 3, ["#3a8aff", "#9ae8ff", "#4ff3ff", "#3a8aff"][i]); dot(c, x0 + 6 + i * 4, y0 + 40, "#ffffff"); }   // selector buttons
  rect(c, x0 + 21, y0 + 39, 4, 4, "#02060c"); rect(c, x0 + 22, y0 + 40, 2, 2, "#8a6a3a");                                              // coin slot
  rect(c, x0 + 4, y0 + 45, 22, 11, "#080e1a");                                                                                         // speaker grille: a punched dot matrix
  for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) dot(c, x0 + 6 + i * 2 + (j % 2), y0 + 47 + j * 2, (i + j) % 3 ? "#1a4a6a" : "#2a6a8a");
  rect(c, x0 + 2, y0 + 56, 26, 2, "#06090f"); rect(c, x0 + 2, y0 + 58, 4, 2, "#06090f"); rect(c, x0 + 24, y0 + 58, 4, 2, "#06090f"); rect(c, x0 + 2, y0 + 56, 26, 1, "#1a2a44");   // plinth and feet
}

/** the customer wall: neon above a jukebox in the corner, three posters of different sizes to its left (kept clear of the table and the dweller) */
export function customerWall(c: Ctx) {
  poster(c, 457, 116, 13, 18, "#2a4a7a", "fish", "#7ad8ff", "SEA");
  poster(c, 474, 106, 17, 12, "#1f3a6a", "bands", "#8ad8ff", "LIVE", true);
  poster(c, 476, 122, 13, 17, "#4a4228", "glass", "#e8c870", "BAR");
  neon(c, 503, 112);
  neonWave(c, 470, 74, 58);
  jukebox(c, 508, 154);
}
export const PROPOSAL = { jukebox: { x: 506, y: 154, w: 34, h: 60 }, posters: { x: 456, y: 106, w: 34, h: 34 }, neon: { x: 503, y: 108, w: 34, h: 26 } };

/** left wall: a neon fish and three different posters, plus the wall's utilities (fuse box, conduit, vent) */
export function leftWallProps(c: Ctx) {
  c.save(); c.translate(3, 0);                   // the whole left-wall group sits 3px further in, so a gentle camera zoom never clips it
  // utilities up high
  rect(c, 14, 44, 20, 14, "#1a2434"); rect(c, 14, 44, 20, 1, "#4a6082"); rect(c, 14, 57, 20, 1, "#0a1018"); rect(c, 14, 44, 1, 14, "#3a4e6c");
  for (let j = 0; j < 4; j++) rect(c, 17, 47 + j * 3, 14, 1, j % 2 ? "#0e1826" : "#26364e");                                             // louvres
  rect(c, 38, 44, 10, 12, "#222c3c"); rect(c, 38, 44, 10, 1, "#5a7092"); rect(c, 40, 47, 6, 4, "#0a1420"); dot(c, 41, 48, "#4ff3ff"); dot(c, 43, 48, "#ffb347"); dot(c, 45, 48, "#4ff3ff"); rect(c, 40, 53, 6, 1, "#3a4e6c");   // fuse box
  rect(c, 42, 56, 1, 40, "#0a1018"); rect(c, 43, 56, 1, 40, "#1a2434"); for (const y of [64, 80, 94]) rect(c, 41, y, 4, 1, "#4a6082");     // conduit running down
  rect(c, 48, 56, 1, 24, "#0a1018"); dot(c, 48, 80, "#0a1018");
  neonFish(c, 15, 108);
  poster(c, 14, 130, 13, 17, "#1f3a6a", "waves", "#7ad8ff", "SEA");
  poster(c, 30, 134, 16, 15, "#2a2f5a", "moon", "#e8e0b0", "NITE");
  poster(c, 18, 154, 12, 13, "#4a3a1f", "star", "#e8c870", "TOP", true);
  c.restore();
}
export function wallNeonExtras(c: Ctx) { neonWave(c, 470, 74, 58); }
