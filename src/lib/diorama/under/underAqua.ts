/**
 * The aquarium: one continuous panoramic glass wall. Layers, back to front: water gradient with light shafts and surface caustics,
 * a hazy far reef, mid-ground rocks and coral, a sandy bed with pebbles and shells, kelp and sea-grass, fish of several species, bubbles.
 * Deterministic (seeded by position) so the cached still and the "without aquarium" diff stay stable.
 */
import { alphaRect, dot, ellipse, mix, rect, type Ctx } from "../px";
import { BAR } from "./underLayout";

const hash = (x: number, s = 0) => { const v = Math.sin(x * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };

type FishKind = { body: string; belly: string; fin: string; stripe?: string; len: number; hgt: number; tall?: boolean; spots?: boolean };
const FISH: Record<string, FishKind> = {
  clown: { body: "#ff8a2a", belly: "#ffc27a", fin: "#e0601a", stripe: "#ffffff", len: 13, hgt: 5 },
  tang: { body: "#2a78e0", belly: "#7ac0ff", fin: "#ffd84a", stripe: "#0a2a6a", len: 15, hgt: 6 },
  angel: { body: "#f0e8a0", belly: "#ffffff", fin: "#ffb84a", stripe: "#3a3a4a", len: 12, hgt: 8, tall: true },
  gold: { body: "#ffa83a", belly: "#ffe0a0", fin: "#ff7a2a", len: 11, hgt: 5, spots: true },
  teal: { body: "#2ab8a8", belly: "#b8f4e8", fin: "#1a8a88", stripe: "#0a4a5a", len: 10, hgt: 4 },
};

function fish(c: Ctx, fx: number, fy: number, kind: string, dir: 1 | -1, ph = 0) {
  const k = FISH[kind], n = k.len, H = k.hgt;
  const X = (i: number) => fx + dir * i;
  /** the body undulates: the tail end swings further than the head, driven by the swim phase */
  const off = (i: number) => Math.round(Math.sin(ph - i * 0.5) * (Math.max(0, i - 2) / n) * 1.5);
  const dark = mix(k.body, "#06204a", 0.45), light = k.belly;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;                                                              // 0 tail .. 1 nose (drawn nose-first below: i=0 is the nose)
    const prof = k.tall ? Math.sin(Math.PI * Math.pow(t, 0.9)) : Math.pow(Math.sin(Math.PI * (0.08 + 0.84 * t)), 0.75);
    const half = Math.max(1, Math.round((H / 2) * prof * (k.tall ? 1.15 : 1)));
    const y0 = fy + off(i);
    for (let j = -half; j <= half; j++) {
      const shade = j < -half + 1 ? dark : j > half - 1 ? light : j >= 0 ? mix(k.body, light, 0.35) : k.body;
      dot(c, X(i), y0 + j, shade);
    }
    if (k.stripe && (i === 3 || i === 7 || (k.tall && i === 5))) for (let j = -half; j <= half; j++) dot(c, X(i), y0 + j, k.stripe);
    if (k.stripe && kind === "clown" && (i === 3 || i === 7)) { dot(c, X(i), y0 - half, "#2a2a3a"); dot(c, X(i), y0 + half, "#2a2a3a"); }
    if (k.stripe && kind === "tang" && i > 3) dot(c, X(i), y0 - 1 + (i % 3), k.stripe);
    if (k.spots && i % 3 === 1) dot(c, X(i), y0 - 1, "#ffe8b0");
    if (i % 4 === 2 && !k.stripe) dot(c, X(i), y0 + 1, mix(k.body, "#ffffff", 0.25));          // scale glint
  }
  // eye with a catch-light
  dot(c, X(2), fy + off(2) - 1, "#0a1020"); dot(c, X(2), fy + off(2) - 2, "#ffffff");
  // dorsal fin along the back, ventral fin, pectoral fin
  const topHalf = (i: number) => Math.max(1, Math.round((H / 2) * (k.tall ? Math.sin(Math.PI * Math.pow((i + 0.5) / n, 0.9)) * 1.15 : 1)));
  for (let i = 4; i < n - 2; i++) rect(c, X(i), fy + off(i) - topHalf(i) - (k.tall ? 3 - Math.abs(i - 7) * 0.5 : 1), 1, k.tall ? 3 : 1, k.fin);
  if (k.tall) for (let i = 4; i < n - 2; i++) rect(c, X(i), fy + off(i) + topHalf(i), 1, 3 - Math.abs(i - 7) * 0.4, k.fin);
  dot(c, X(4), fy + off(4) + 1 + (Math.sin(ph * 1.5) > 0.3 ? 1 : 0), k.fin); dot(c, X(5), fy + off(5) + 2, k.fin);       // pectoral fin flutters
  // forked tail, swinging with the body
  for (let q = 0; q < 4; q++) { const ty = fy + off(n + q); dot(c, X(n + q), ty - q - 1 + (q > 2 ? 1 : 0), k.fin); dot(c, X(n + q), ty + q + 1 - (q > 2 ? 1 : 0), k.fin); if (q < 3) dot(c, X(n + q), ty, mix(k.fin, k.body, 0.5)); }
  dot(c, X(n - 1), fy + off(n - 1) - 1, k.fin); dot(c, X(n - 1), fy + off(n - 1) + 1, k.fin);
}
function jelly(c: Ctx, jx: number, jy: number, col: string, ph = 0) {
  for (let i = -4; i <= 4; i++) { const hh = Math.round(3 * Math.cos(i / 4 * 1.2)); for (let j = 0; j <= hh; j++) alphaRect(c, jx + i, jy - j, 1, 1, col, 0.55 - j * 0.1); }
  for (let i = -4; i <= 4; i++) dot(c, jx + i, jy + 1, mix(col, "#ffffff", 0.5));
  for (const tx of [-3, -1, 1, 3]) for (let j = 2; j < 9; j++) alphaRect(c, jx + tx + Math.round(Math.sin(j * 0.8 + tx - ph) * 1.2), jy + j, 1, 1, col, 0.5 - j * 0.04);
}
function kelp(c: Ctx, bx: number, by: number, h: number, seed: number, dark: string, mid: string, hi: string) {
  let px = bx;
  for (let j = 0; j < h; j++) {
    px = bx + Math.round(Math.sin(j * 0.18 + seed * 2.1) * 3 + Math.sin(j * 0.05 + seed) * 2);
    const thick = j < h * 0.25 ? 2 : 1;
    rect(c, px, by - j, thick, 1, j % 5 < 3 ? mid : dark);
    if (j % 6 === 3 && j > 5 && j < h - 3) {                                                // a broad frond, alternating sides
      const side = (Math.floor(j / 6) + seed) % 2 ? 1 : -1, len = 4 + Math.floor(hash(j, seed) * 3);
      for (let q = 1; q <= len; q++) { dot(c, px + side * q, by - j - Math.round(q * 0.7), q < 2 ? mid : q < len ? hi : mid); if (q > 1 && q < len) dot(c, px + side * q, by - j - Math.round(q * 0.7) + 1, dark); }
    }
  }
  dot(c, px, by - h, hi); dot(c, px, by - h - 1, hi);
}
function grass(c: Ctx, gx: number, by: number, blades: number, seed: number, dark: string, light: string) {
  for (let b = 0; b < blades; b++) {
    const lean = (b - blades / 2) * 0.55 + (hash(b, seed) - 0.5), len = 8 + Math.floor(hash(b, seed + 5) * 10);
    for (let j = 0; j < len; j++) { const t = j / len; dot(c, gx + Math.round(lean * j * 0.5 + Math.sin(j * 0.3 + b) * 1.2 * t), by - j, t > 0.7 ? light : b % 2 ? dark : mix(dark, light, 0.4)); }
  }
}
function coralBranch(c: Ctx, x: number, y: number, h: number, col: string, hi: string, seed: number) {
  rect(c, x, y - h, 2, h, col); rect(c, x, y - h, 1, h, hi);
  for (const [off, len, side] of [[Math.floor(h * 0.4), Math.floor(h * 0.5), -1], [Math.floor(h * 0.6), Math.floor(h * 0.45), 1], [Math.floor(h * 0.8), Math.floor(h * 0.3), -1]] as const) {
    for (let q = 1; q <= 3; q++) dot(c, x + side * q + (side > 0 ? 1 : 0), y - off - q + (seed % 2), col); rect(c, x + side * 3 + (side > 0 ? 1 : 0), y - off - 3 - len / 3 + (seed % 2), 1, len / 3 + 1, col);
  }
  dot(c, x, y - h - 1, hi); dot(c, x + 1, y - h - 1, hi);
}
function brainCoral(c: Ctx, x: number, y: number, r: number, col: string) {
  ellipse(c, x, y - r / 2, r, r / 2 + 1, mix(col, "#000000", 0.35)); ellipse(c, x, y - r / 2 - 1, r - 1, r / 2, col);
  for (let i = -r + 2; i < r - 1; i += 2) for (let j = 0; j < r / 2; j += 2) dot(c, x + i + (j % 4 ? 1 : 0), y - r / 2 - 1 + j - 1, mix(col, "#000000", 0.4));
  dot(c, x - r / 2, y - r, mix(col, "#ffffff", 0.5)); dot(c, x - r / 2 + 1, y - r, mix(col, "#ffffff", 0.35));
}
function fanCoral(c: Ctx, x: number, y: number, h: number, col: string) {
  rect(c, x, y - 3, 2, 3, mix(col, "#000000", 0.4));
  for (let a = -4; a <= 4; a++) for (let j = 0; j < h; j++) { const px = x + 1 + Math.round(a * j * 0.14), py = y - 3 - j; if (j % 3 !== 2 || a % 2 === 0) dot(c, px, py, a % 2 ? col : mix(col, "#ffffff", 0.25)); }
}
function rock(c: Ctx, x: number, by: number, w: number, h: number, base: string) {
  const top = mix(base, "#9ab0c8", 0.35), shadow = mix(base, "#0a1424", 0.55);
  for (let i = 0; i < w; i++) {
    const t = (i + 0.5) / w, hh = Math.round(h * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.9 + 0.2 * hash(i, 4)));
    for (let j = 0; j < hh; j++) {
      let col = j > hh - 3 ? top : base;
      if (i > w * 0.62) col = mix(col, shadow, 0.5 + 0.2 * (i / w)); else if (i < w * 0.22) col = mix(col, top, 0.35);
      if (hash(i * 7 + j, 9) > 0.9) col = mix(col, shadow, 0.5);
      dot(c, x + i, by - j - 1, col);
    }
    if (hash(i, 11) > 0.7) dot(c, x + i, by - hh, "#2a8a6a");                               // moss on top
  }
}

export function aquariumWall(c: Ctx) {   // the static still: water, reef, plants. Everything that moves is drawn live over it.
  const { x, y, w, h } = BAR.aquarium;
  const bot = y + h;
  // glass frame: dark silicone edge with a lit lip
  rect(c, x - 2, y - 3, w + 4, h + 3, "#08121c"); rect(c, x - 2, y - 3, w + 4, 1, "#4a6a8a"); rect(c, x - 2, y - 2, w + 4, 1, "#1a2c40");
  // water: a banded gradient with gentle horizontal noise, brighter near the top and the centre
  for (let j = 0; j < h; j++) {
    const t = j / h, base = mix("#3cb0f8", "#08306e", Math.pow(t, 0.75));
    for (let i = 0; i < w; i += 1) {
      const centre = 1 - Math.abs(i / w - 0.5) * 0.9, lift = (hash(i * 3 + j, 2) > 0.985 ? 0.06 : 0) + (1 - t) * 0.04 * centre;
      dot(c, x + i, y + j, mix(base, "#9ad8ff", lift + 0.0));
    }
  }
  for (let i = 0; i < w; i++) { const side = Math.abs(i / w - 0.5) * 2; if (side > 0.8) for (let j = 0; j < h; j++) alphaRect(c, x + i, y + j, 1, 1, "#04102a", (side - 0.8) * 0.9); }   // darker towards the glass ends
  // light shafts: wide, soft, slanted, with a brighter core
  for (const [sx, sw, sl] of [[36, 26, 0.34], [106, 34, 0.3], [184, 40, 0.32], [262, 30, 0.34], [318, 22, 0.3]] as const) for (let j = 0; j < h - 10; j++) { const o = Math.round(j * sl), f = 1 - j / h; alphaRect(c, x + sx + o, y + 5 + j, sw - Math.round(j * 0.15), 1, "#cdeeff", 0.07 * f); alphaRect(c, x + sx + o + 6, y + 5 + j, Math.max(2, sw / 3), 1, "#e8f8ff", 0.06 * f); }
  // surface: a bright meniscus with caustic ripples
  rect(c, x, y, w, 2, "#e8f8ff"); rect(c, x, y + 2, w, 2, "#7ac8f4"); rect(c, x, y + 4, w, 1, "#3a90cc");
  for (let i = 0; i < w; i += 2) { const o = Math.round(Math.sin(i * 0.22) * 1.5); alphaRect(c, x + i, y + 5 + o, 2, 1, "#bff0ff", 0.4); if (i % 6 === 0) alphaRect(c, x + i, y + 7 + o, 3, 1, "#8ad8ff", 0.2); }
  // far reef silhouettes (hazy)
  for (let i = 0; i < w; i++) { const hh = 8 + Math.floor(hash(Math.floor(i / 11), 41) * 12 + Math.sin(i * 0.05) * 4); for (let j = 0; j < hh; j++) alphaRect(c, x + i, bot - 7 - j, 1, 1, "#0c4a86", 0.45 + 0.4 * (j / hh)); }
  for (let k = 0; k < 20; k++) kelp(c, x + 6 + k * 17 + Math.floor(hash(k, 31) * 8), bot - 8, 14 + Math.floor(hash(k, 33) * 18), k, "#0c3a64", "#10507a", "#1a6a92");   // distant, hazy kelp
  // seabed with pebbles, ripples and shells
  for (let i = 0; i < w; i++) {
    const hh = 5 + Math.floor(hash(Math.floor(i / 6), 2) * 4 + Math.sin(i * 0.09) * 1.5);
    for (let j = 0; j < hh; j++) dot(c, x + i, bot - hh + j, j === 0 ? "#cdb892" : j < 2 ? "#b4a07c" : j < 4 ? "#8a7a5c" : "#5a4c3a");
    if (hash(i, 5) > 0.88) dot(c, x + i, bot - hh - 1, "#9a8a6a");
  }
  for (let i = 0; i < 26; i++) { const px = x + 8 + Math.floor(hash(i, 8) * (w - 16)), py = bot - 5 - Math.floor(hash(i, 9) * 3); rect(c, px, py, 2, 1, hash(i, 10) > 0.5 ? "#6a7a8a" : "#c8b890"); dot(c, px, py - 1, "#a0b0c0"); }
  for (const sx of [58, 142, 236, 330]) { rect(c, x + sx, bot - 7, 4, 2, "#e8dcc8"); dot(c, x + sx + 1, bot - 8, "#ffffff"); dot(c, x + sx + 2, bot - 7, "#d8a8a8"); }  // shells
  // mid-ground rocks and corals
  rock(c, x + 24, bot - 4, 34, 16, "#445468"); rock(c, x + 126, bot - 4, 24, 11, "#3a4a5e"); rock(c, x + 212, bot - 4, 40, 18, "#4a5a70"); rock(c, x + 300, bot - 4, 28, 13, "#3e4e62");
  for (const [cx, hh, k] of [[54, 15, 0], [168, 17, 1], [262, 14, 0], [334, 16, 1]] as const) { coralBranch(c, x + cx, bot - 5, hh, k ? "#e86a8a" : "#f08460", k ? "#ffb0c0" : "#ffc8a0", k); coralBranch(c, x + cx + 6, bot - 5, hh - 5, k ? "#d85a7a" : "#e07450", k ? "#ff98b0" : "#ffb890", k + 1); coralBranch(c, x + cx - 5, bot - 5, hh - 8, k ? "#f0788e" : "#f89a70", "#ffd0b0", k); }
  brainCoral(c, x + 124, bot - 4, 8, "#c8a0e0"); brainCoral(c, x + 192, bot - 4, 6, "#e0b86a"); fanCoral(c, x + 14, bot - 4, 13, "#d070b8"); fanCoral(c, x + 290, bot - 4, 12, "#70b8d0");
  // sea grass and near kelp in clumps
  for (const [gx, n, s] of [[8, 6, 1], [76, 5, 2], [118, 6, 3], [158, 5, 4], [202, 4, 5], [248, 6, 6], [308, 5, 7], [345, 6, 8]] as const) grass(c, x + gx, bot - 5, n, s, "#1a7a52", "#5ad890");
  for (let k = 0; k < 11; k++) kelp(c, x + 14 + k * 30 + Math.floor(hash(k, 1) * 10), bot - 5, 30 + Math.floor(hash(k, 3) * 30), k + 3, "#14644a", "#26946a", "#58d098");
  // anemone and a clownfish home
  for (let i = -5; i <= 5; i++) { rect(c, x + 150 + i, bot - 11 - Math.round(Math.abs(i) * 0.3), 1, 6, i % 2 ? "#e0508a" : "#ff7aa8"); dot(c, x + 150 + i, bot - 12 - Math.round(Math.abs(i) * 0.3), "#ffd0e0"); }
  // (fish, jellyfish, the school and the bubbles are live: see aquariumLive)
  for (let i = 0; i < 60; i++) dot(c, x + 4 + Math.floor(hash(i, 6) * (w - 8)), y + 8 + Math.floor(hash(i, 7) * (h - 26)), hash(i, 12) > 0.5 ? "#bfe8ff" : "#6ab0e0");
  // glass: a few faint diagonal reflections (never vertical bars) and a sharp highlight at the top edge
  for (const [gx, gw] of [[14, 4], [132, 3], [240, 5], [306, 4]] as const) for (let j = 0; j < h - 12; j++) alphaRect(c, x + gx + Math.round(j * 0.32), y + 6 + j, gw, 1, "#ffffff", 0.055);
  rect(c, x, y + 1, w, 1, "#ffffff"); rect(c, x, bot - 1, w, 1, "#1a4a7a");
}

/* ================================================================ live: swimmers, bubbles, light */
type Swimmer = { kind: string; cx: number; rx: number; T: number; ph: number; cy: number; ry: number; Ty: number; phy: number; wag: number };
/** each fish has its own slow ping-pong path (sinusoidal, so it eases at the turns), its own depth wander and its own tail rate; periods are coprime-ish so they never line up */
const SWIMMERS: Swimmer[] = [
  { kind: "clown", cx: 62, rx: 42, T: 47, ph: 0.4, cy: 32, ry: 5, Ty: 19, phy: 1.1, wag: 6.2 },
  { kind: "tang", cx: 112, rx: 62, T: 61, ph: 2.6, cy: 52, ry: 6, Ty: 23, phy: 0.2, wag: 5.0 },
  { kind: "angel", cx: 150, rx: 72, T: 73, ph: 4.4, cy: 28, ry: 4, Ty: 31, phy: 2.4, wag: 3.4 },
  { kind: "gold", cx: 176, rx: 52, T: 53, ph: 1.7, cy: 62, ry: 4, Ty: 17, phy: 3.3, wag: 5.6 },
  { kind: "teal", cx: 272, rx: 52, T: 41, ph: 5.2, cy: 34, ry: 5, Ty: 13, phy: 0.9, wag: 7.4 },
  { kind: "tang", cx: 300, rx: 42, T: 67, ph: 3.1, cy: 54, ry: 5, Ty: 29, phy: 4.1, wag: 4.6 },
  { kind: "clown", cx: 150, rx: 13, T: 29, ph: 0.9, cy: 80, ry: 3, Ty: 11, phy: 2.0, wag: 8.0 },          // lives round the anemone
];
const TAU = Math.PI * 2;
const loop = (t: number, T: number) => t * TAU / T;

function school(c: Ctx, x: number, y: number, t: number) {
  const gx = 224 + 40 * Math.sin(loop(t, 56) + 0.8), gy = 26 + 8 * Math.sin(loop(t, 21) + 2), vx = Math.cos(loop(t, 56) + 0.8);
  const dirR = vx > 0;
  for (let k = 0; k < 7; k++) {
    const sx = x + Math.round(gx + k * 4 + Math.sin(k) * 2 + Math.sin(t * 1.1 + k) * 1.2), sy = y + Math.round(gy + Math.cos(k * 1.7) * 6 + Math.sin(t * 1.7 + k * 2) * 1);
    rect(c, sx, sy, 3, 1, "#cfe8ff");
    if (dirR) { dot(c, sx + 3, sy, "#7ab0d8"); dot(c, sx, sy - 1, "#8ac0e8"); } else { dot(c, sx - 1, sy, "#7ab0d8"); dot(c, sx + 2, sy - 1, "#8ac0e8"); }
  }
}
function bubbles(c: Ctx, x: number, bot: number, h: number, t: number) {
  const cols = [[18, 8, 9.5], [160, 7, 8.2], [292, 8, 10.4], [112, 5, 7.3]] as const;      // x offset, bubbles in the stream, seconds to rise
  for (const [bx, n, P] of cols) for (let k = 0; k < n; k++) {
    const u = (((t / P) + k / n + hash(bx, k) * 0.15) % 1 + 1) % 1;
    const by = Math.round(bot - 16 - u * (h - 26)), bxx = x + bx + Math.round(Math.sin(u * 9 + k * 1.3) * 2.2);
    if (u > 0.94) continue;                                                              // pops at the surface
    if (u < 0.45) dot(c, bxx, by, "#cfeeff");
    else { dot(c, bxx, by, "#e8f8ff"); dot(c, bxx - 1, by, "#7ac0e8"); dot(c, bxx + 1, by, "#7ac0e8"); dot(c, bxx, by - 1, "#7ac0e8"); dot(c, bxx, by + 1, "#4a98c8"); if (k % 3 === 0) dot(c, bxx - 1, by - 1, "#ffffff"); }
  }
}
export function aquariumLive(c: Ctx, t: number) {
  const { x, y, w, h } = BAR.aquarium, bot = y + h;
  c.save(); c.beginPath(); c.rect(x, y + 6, w, h - 8); c.clip();
  // a long shadowy fish far back, drifting very slowly
  const sx = x + 242 + Math.round(60 * Math.sin(loop(t, 97) + 1));
  for (let i = 0; i < 24; i++) rect(c, sx + i, y + 76 + Math.round(Math.sin(i * 0.4 + t * 0.6)), 1, 3 - (i > 18 ? 1 : 0), "#093a64");
  jelly(c, x + 20 + Math.round(7 * Math.sin(loop(t, 41))), y + 24 + Math.round(5 * Math.sin(loop(t, 6.5) + 0.3)), "#c8a0ff", t * 2.2);
  jelly(c, x + 306 + Math.round(6 * Math.sin(loop(t, 53) + 2)), y + 28 + Math.round(5 * Math.sin(loop(t, 7.5) + 2.2)), "#ff9ad8", t * 1.9 + 1);
  school(c, x, y, t);
  for (const f of SWIMMERS) {
    const a = loop(t, f.T) + f.ph, vx = Math.cos(a);
    const nose = x + Math.round(f.cx + f.rx * Math.sin(a)), fy = y + Math.round(f.cy + f.ry * Math.sin(loop(t, f.Ty) + f.phy));
    const dir: 1 | -1 = vx > 0 ? -1 : 1;                       // the nose leads: moving right means the tail trails to the left
    fish(c, nose, fy, f.kind, dir, t * f.wag + f.ph);
  }
  bubbles(c, x, bot, h, t);
  c.restore();
}
let shaftLayers: HTMLCanvasElement[] | null = null;
/** slow variation in the aquarium's light: the shafts breathe out of phase and the surface caustics shimmer */
export function aquariumAmbience(c: Ctx, t: number) {
  const { x, y, w, h } = BAR.aquarium;
  if (!shaftLayers && typeof document !== "undefined") {
    shaftLayers = [[36, 26, 0.34], [106, 34, 0.3], [184, 40, 0.32], [262, 30, 0.34], [318, 22, 0.3]].map(([sx, sw, sl]) => {
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d")!; g.imageSmoothingEnabled = false;
      for (let j = 0; j < h - 10; j++) { const o = Math.round(j * sl), f = 1 - j / h; alphaRect(g, sx + o, 5 + j, sw - Math.round(j * 0.15), 1, "#cdeeff", 0.9 * f); alphaRect(g, sx + o + 6, 5 + j, Math.max(2, sw / 3), 1, "#e8f8ff", 0.6 * f); }
      return cv;
    });
  }
  c.save(); c.beginPath(); c.rect(x, y + 6, w, h - 8); c.clip();
  if (shaftLayers) shaftLayers.forEach((cv, k) => { c.globalAlpha = 0.075 * (0.5 + 0.5 * Math.sin(loop(t, 11 + k * 2.3) + k * 1.9)); c.drawImage(cv, x, y); });
  c.globalAlpha = 1;
  for (let i = 0; i < w; i += 3) { const a = 0.22 * (0.5 + 0.5 * Math.sin(t * 1.5 + i * 0.21 + Math.sin(i * 0.05) * 2)); if (a > 0.06) alphaRect(c, x + i, y + 6 + Math.round(Math.sin(i * 0.22 + t * 0.7) * 1.2), 2, 1, "#d8f6ff", a); }
  c.restore();
}
