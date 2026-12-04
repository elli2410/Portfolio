/**
 * The blue atmosphere: the aquarium is the room's main light. Everything in the room except the aquarium glass itself is graded toward deep blue,
 * and gets brighter and more cyan the closer it is to the aquarium (and, weaker, to the jukebox and the neon sign). Light bands are ordered-dithered so it stays pixel art.
 * Warm and cyan UI pixels (pendant bulbs, the amber drink, screens) keep their colour so they act as accents.
 */
import { BAR } from "./underLayout";
import { LAYER, UH, W } from "./underConfig";

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const clamp = (v: number, a = 0, b = 255) => (v < a ? a : v > b ? b : v);

/** full: structure + bar with the aquarium; noAq: the same without it. Pixels that differ are the visible aquarium and stay untouched. */
export function lightRoom(full: HTMLCanvasElement, noAq: HTMLCanvasElement, noChars: HTMLCanvasElement) {
  const fc = full.getContext("2d")!, nc = noAq.getContext("2d")!;
  const F = fc.getImageData(0, 0, W, UH), N = nc.getImageData(0, 0, W, UH), M = noChars.getContext("2d")!.getImageData(0, 0, W, UH).data;
  const d = F.data, n = N.data, a = BAR.aquarium;
  for (let y = LAYER.room; y < UH; y++) {
    const w = clamp((y - LAYER.room) / 22, 0, 1);
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (d[i] !== n[i] || d[i + 1] !== n[i + 1] || d[i + 2] !== n[i + 2]) continue;     // aquarium pixel
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const person = d[i] !== M[i] || d[i + 1] !== M[i + 1] || d[i + 2] !== M[i + 2];      // the bartender and the regular keep their own colours; the aquarium only rims them
      if ((r > 200 && g > 140 && b < 170) || (b > 200 && g > 200 && r < 140)) continue; // warm accents and cyan lights keep their colour
      const dx = Math.max(a.x - x, 0, x - (a.x + a.w)), dy = Math.max(a.y - y, 0, y - (a.y + a.h));
      let f = Math.exp(-Math.hypot(dx, dy * 0.9) / 62);
      if (x > a.x - 12 && x < a.x + a.w + 12 && y > a.y + a.h) f = Math.max(f, 0.72 * Math.exp(-(y - a.y - a.h) / 52));   // light pouring over the counter and onto the floor
      f = Math.max(f, 0.75 * Math.exp(-Math.hypot(x - 523, (y - 184) * 1.1) / 24), 0.6 * Math.exp(-Math.hypot(x - 520, y - 123) / 20));
      const q = Math.min(1, Math.floor(f * 6 + BAYER[(y & 3) * 4 + (x & 3)] / 16) / 6);
      const Y = (0.3 * r + 0.55 * g + 0.15 * b) / 255;
      const tr = 4 + 100 * Y, tg = 14 + 165 * Y, tb = 42 + 230 * Y;
      const skin = r > 120 && r > g + 14 && g > b ? 0.45 : 1;            // skin and warm wood keep some warmth under the blue light
      const k = (person ? 0.1 : (0.34 + 0.24 * q) * w * skin), br = person ? 0.94 + 0.12 * q : 0.8 + 0.3 * q;
      let R = (r + (tr - r) * k) * br, G = (g + (tg - g) * k) * br, B = (b + (tb - b) * k) * br;
      const add = Math.pow(q, 1.5) * (0.3 + Y * 1.2) * w * (person ? 0.25 : 1);
      R += 12 * add; G += 62 * add; B += 92 * add;
      d[i] = clamp(R); d[i + 1] = clamp(G); d[i + 2] = clamp(B);
    }
  }
  fc.putImageData(F, 0, 0);
}
