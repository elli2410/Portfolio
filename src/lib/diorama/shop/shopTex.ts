/** Small material helpers: noisy fills, bevels, gradients, chamfered blocks. Everything stays on the pixel grid. */
import { alphaRect, mix, rect, shade, type Ctx } from "../px";
import { h2 } from "./shopConfig";

const toneCache = new Map<string, string[]>();
function tones(base: string, amt: number, n: number) {
  const key = base + amt + n;
  let t = toneCache.get(key);
  if (!t) { t = []; for (let i = 0; i < n; i++) t.push(shade(base, (i / (n - 1) - 0.5) * amt * 2)); toneCache.set(key, t); }
  return t;
}
/** fill with quantised noise so large areas never read as flat colour */
export function tex(c: Ctx, x: number, y: number, w: number, h: number, base: string, seed = 0, amt = 0.1, n = 4) {
  const t = tones(base, amt, n);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) rect(c, x + i, y + j, 1, 1, t[Math.floor(h2(x + i, y + j, seed) * n)]);
}
export function vgrad(c: Ctx, x: number, y: number, w: number, h: number, a: string, b: string) {
  for (let j = 0; j < h; j++) rect(c, x, y + j, w, 1, mix(a, b, h <= 1 ? 0 : j / (h - 1)));
}
export function hgrad(c: Ctx, x: number, y: number, w: number, h: number, a: string, b: string) {
  for (let i = 0; i < w; i++) rect(c, x + i, y, 1, h, mix(a, b, w <= 1 ? 0 : i / (w - 1)));
}
export function bevel(c: Ctx, x: number, y: number, w: number, h: number, base: string, k = 0.28) {
  rect(c, x, y, w, h, base);
  rect(c, x, y, w, 1, shade(base, k)); rect(c, x, y, 1, h, shade(base, k * 0.6));
  rect(c, x, y + h - 1, w, 1, shade(base, -k)); rect(c, x + w - 1, y, 1, h, shade(base, -k * 0.7));
}
/** rectangle with the four corner pixels removed: breaks the cube look */
export function chamfer(c: Ctx, x: number, y: number, w: number, h: number, col: string) {
  rect(c, x + 1, y, w - 2, h, col); rect(c, x, y + 1, w, h - 2, col);
}
export function shadowBelow(c: Ctx, x: number, y: number, w: number, h = 3, a = 0.3) {
  for (let j = 0; j < h; j++) alphaRect(c, x, y + j, w, 1, "#000000", a * (1 - j / h));
}
