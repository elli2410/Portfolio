/** A regular soft-drink vending machine (not a portfolio machine): red body, lit display of bottles and cans, selection pad, payment area, dispensing flap. */
import { alphaRect, mix, rect, shade, text, type Ctx } from "../px";
import { PROD } from "./shopConfig";
import { bevel, tex, vgrad } from "./shopTex";
import { spr, type Spr } from "./shopItems";

export const DRINKS_W = 60, DRINKS_H = 87;

export function drawDrinksVendo(c: Ctx, t: number) {
  const body = "#b02a38";
  // cabinet: textured red, lit left edge, dark right side, plinth
  bevel(c, 1, 0, 58, 83, body, 0.3);
  tex(c, 2, 1, 56, 81, body, 31, 0.07, 3);
  rect(c, 0, 2, 1, 80, "#e0505c"); rect(c, 59, 2, 1, 80, "#5a1220"); rect(c, 57, 2, 2, 80, "#8a1c2c");
  rect(c, 3, 83, 54, 4, "#1a1220"); rect(c, 3, 83, 54, 1, "#3a2a34"); for (let i = 6; i < 54; i += 4) rect(c, i, 85, 2, 1, "#2e222c");
  // header light box with the brand
  bevel(c, 3, 2, 54, 10, "#f4f0e4", 0.15); vgrad(c, 4, 3, 52, 8, "#ffffff", "#e8e0d0");
  text(c, 8, 4, "FIZZ", "#c8283a", 1);
  for (let i = 0; i < 7; i++) rect(c, 30 + i * 3, 6 + (i % 2), 2, 2, i % 2 ? "#2a62b0" : "#38b8d0");
  rect(c, 4, 11, 52, 1, "#c8c0b0");
  // display window: dark frame, bright interior, three stocked shelves with price labels
  const wx = 4, wy = 14, ww = 34, wh = 44;
  bevel(c, wx, wy, ww, wh, "#10161e", 0.2);
  vgrad(c, wx + 2, wy + 2, ww - 4, wh - 4, "#f8fcfc", "#bfe8ec");
  const shelves: [Spr[], string[]][] = [[["bottle", "water", "bottle", "water", "bottle"], ["#e04a4a", "#2ab8b0", "#f08a3c", "#8cd24a", "#3a78d0"]], [["can", "can", "slim", "can", "slim", "can"], ["#e04a4a", "#3a78d0", "#f0d050", "#8cd24a", "#a860c8", "#f08a3c"]], [["juice", "pouch", "carton", "juice", "pouch", "carton"], ["#e87aa8", "#f0d050", "#2ab8b0", "#f08a3c", "#a860c8", "#3a78d0"]]];
  shelves.forEach(([kinds, cols], r) => {
    const yb = wy + 14 + r * 13;
    let x = wx + 3;
    kinds.forEach((k, i) => { const w = k === "slim" ? 3 : k === "juice" || k === "can" || k === "bottle" || k === "pouch" ? 4 : 5; if (x + w > wx + ww - 3) return; spr(c, k, x, yb, cols[i % cols.length], PROD[(i * 3 + r) % PROD.length]); x += w + 1; });
    rect(c, wx + 2, yb, ww - 4, 1, "#ffffff"); rect(c, wx + 2, yb + 1, ww - 4, 1, "#8ab0b8");
    for (let i = 0; i < 5; i++) { rect(c, wx + 4 + i * 6, yb + 2, 4, 2, "#f6f6f0"); rect(c, wx + 5 + i * 6, yb + 3, 2, 1, i % 2 ? "#c8404a" : "#2a2a3a"); }
  });
  for (let j = 0; j < wh - 4; j++) alphaRect(c, wx + ww - 14 - Math.floor(j * 0.45), wy + 2 + j, 3, 1, "#ffffff", 0.2);
  // control column: LCD, 3x3 selection pad, coin slot, bill slot with LED, card reader, return button
  const cx = 41, cy = 14, cw = 15;
  bevel(c, cx, cy, cw, 44, "#243044", 0.25);
  bevel(c, cx + 2, cy + 2, cw - 4, 6, "#0a1c28", 0.2); const flick = 0.85 + 0.15 * Math.sin(t * 3);
  text(c, cx + 3, cy + 3, "1.5", mix("#7ae8e8", "#0a1c28", 1 - flick), 1);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    const lit = (i + j * 3) === Math.floor(t) % 9;
    bevel(c, cx + 2 + i * 4, cy + 11 + j * 4, 3, 3, lit ? "#ffb347" : "#c8d0dc", 0.3);
  }
  bevel(c, cx + 2, cy + 25, 5, 8, "#1a2230", 0.2); rect(c, cx + 4, cy + 26, 1, 5, "#050810"); rect(c, cx + 3, cy + 32, 3, 1, "#e0b84a");   // coin slot + return
  bevel(c, cx + 8, cy + 25, 5, 5, "#1a2230", 0.2); rect(c, cx + 9, cy + 27, 3, 1, "#050810"); rect(c, cx + 12, cy + 26, 1, 1, Math.floor(t * 2) % 2 ? "#7af0a0" : "#2a6a40");
  bevel(c, cx + 8, cy + 32, 5, 6, "#0a2a34", 0.25); rect(c, cx + 9, cy + 33, 3, 3, "#38c0c8"); rect(c, cx + 10, cy + 34, 1, 1, "#e8ffff");
  rect(c, cx + 2, cy + 40, 11, 1, "#4a5a70");
  // dispensing flap in a dark recess, lit upper edge
  bevel(c, 6, 63, 32, 16, "#0a0810", 0.2); rect(c, 8, 65, 28, 12, "#16101a"); rect(c, 8, 65, 28, 1, "#6a4a56");
  bevel(c, 10, 67, 24, 8, "#3a1a24", 0.3); rect(c, 12, 69, 20, 1, "#e08a94"); text(c, 15, 71, "PUSH", "#f0c0c8", 1);
  // little stickers and a lower brand stripe
  rect(c, 42, 66, 13, 1, "#f4f0e4"); rect(c, 42, 69, 13, 1, "#f4f0e4"); rect(c, 42, 72, 9, 1, "#f4f0e4");
  rect(c, 3, 60, 54, 2, shade(body, -0.3)); rect(c, 3, 60, 54, 1, "#e0505c");
}

/** convenience-store umbrella stand (13x49): perforated steel tube on a drip tray, folded umbrellas standing in it (canopy bundles with straps, one hooked handle) above the rim */
export function drawUmbrellaStand(c: Ctx) {
  const rimY = 15, top = 16, W = 13;
  const fold = (x: number, w: number, h: number, col: string, hi: string, dk: string, strap: string) => {
    rect(c, x, rimY - h, w, h, col); rect(c, x, rimY - h, 1, h, hi); rect(c, x + w - 1, rimY - h + 1, 1, h - 1, dk);
    rect(c, x + 1, rimY - h - 1, w - 2, 1, col); rect(c, x + Math.floor(w / 2), rimY - h - 2, 1, 1, "#c8d4e0");   // tapered tip
    rect(c, x, rimY - 5, w, 1, strap); rect(c, x, rimY - 4, w, 1, dk);
    for (let j = rimY - h + 2; j < rimY - 6; j += 2) rect(c, x + 1 + (j % 3 === 0 ? 1 : 0), j, 1, 1, dk);        // rib folds
  };
  fold(1, 4, 14, "#1e2c5a", "#3a4c96", "#121a3c", "#c8a040");
  fold(5, 4, 11, "#c83a48", "#f07080", "#6a1a28", "#f4f0e4");
  fold(9, 3, 8, "#e8c030", "#fff080", "#a07820", "#2a3a5a");
  // one black umbrella with a hooked handle standing at the back right
  rect(c, 11, 6, 1, rimY - 6, "#0a0e14"); rect(c, 10, 5, 3, 1, "#202830"); rect(c, 10, 6, 1, 1, "#202830");
  bevel(c, 0, top, W, 30, "#5a7a94", 0.3);
  tex(c, 1, top + 2, W - 2, 27, "#5a7a94", 17, 0.08, 3);
  for (let j = top + 3; j < top + 27; j += 2) for (let i = ((j - top) / 2) % 2 ? 2 : 1; i < W - 1; i += 2) rect(c, i, j, 1, 1, "#14222e");
  rect(c, 0, rimY, W, 2, "#a8c4d8"); rect(c, 0, rimY, W, 1, "#e0f0f8"); rect(c, 0, rimY + 2, W, 1, "#2a4056");
  rect(c, W - 2, top + 1, 2, 29, "#34506a"); rect(c, 0, top + 1, 1, 29, "#9cc0d8");
  for (let j = top + 4; j < top + 26; j += 4) { rect(c, 2, j, 1, 1, "#c83a48"); rect(c, 6, j + 2, 1, 1, "#2a3a7a"); rect(c, 10, j, 1, 1, "#e8c030"); }
  rect(c, 0, top + 25, W, 2, "#34506a"); rect(c, 0, top + 25, W, 1, "#7a9ab4");
  bevel(c, -1, top + 30, W + 2, 3, "#2a3a50", 0.3); rect(c, 2, top + 30, W - 4, 1, "#6ab8d0"); rect(c, 5, top + 30, 3, 1, "#d8f4ff");
  rect(c, 0, top + 33, 2, 1, "#0a1220"); rect(c, W - 2, top + 33, 2, 1, "#0a1220");
}
