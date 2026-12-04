/**
 * The street cutaway, compact: paving, gravel bed and a reinforced slab total 23px, and the services (cable tray, pipe, cyan
 * conduit, junction boxes) are tucked into the ceiling zone of the bar instead of adding more rock. Below it: the bar shell
 * (concrete + exposed brick + dark floor) and the foundation slab. Bar contents come from underBar.ts. Local y: 0 = street line.
 */
import { alphaRect, dot, glow, glowRect, line, mix, mulberry32, rect, bricks, type Ctx } from "../px";
import { BAR } from "./underLayout";
import { drawBar, drawGuides, drawLightFx, type Cast } from "./underBar";
import { drawAnim } from "./underAnim";
import { lightRoom } from "./underLight";
import { LAYER, PILASTERS, UH, W } from "./underConfig";

const CYAN = "#4ff3ff";
const R = LAYER;
const JOINTS = [139, 279, 421];

function speck(c: Ctx, x: number, y: number, w: number, h: number, base: string, seed: number, n: number, hi = "#8aa4be") {
  rect(c, x, y, w, h, base);
  const r = mulberry32(seed);
  for (let i = 0; i < n; i++) dot(c, x + Math.floor(r() * w), y + Math.floor(r() * h), mix(base, r() < 0.55 ? "#000000" : hi, 0.1 + r() * 0.14));
}
const hash = (x: number, s = 0) => { const v = Math.sin(x * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };

function structure(c: Ctx) {
  const so = R.soffit, bf = R.backFloor, top = R.room;
  // ---- bar shell first (everything else overlaps it)
  speck(c, 0, top, W, bf - top, "#121b2a", 23, 700, "#6a86a2");
  for (let x = 56; x < W; x += 56) { rect(c, x, top, 1, bf - top, "#0c1320"); rect(c, x + 1, top, 1, bf - top, "#1c2a3e"); }
  for (let x = 28; x < W; x += 56) for (const y of [48, 76]) { dot(c, x, y, "#070c16"); dot(c, x + 1, y - 1, "#26364e"); }
  const by0 = 92;
  bricks(c, 0, by0, W, bf - by0, "#3a2028", 5, "#160e14");
  for (let x = 0; x < W; x++) {
    const jag = Math.floor(hash(Math.floor(x / 3), 4) * 9);
    for (let y = by0; y < by0 + 9 - jag; y++) dot(c, x, y, hash(x, y) > 0.7 ? "#0e1522" : "#121b2a");
  }
  rect(c, 0, by0 + 9, W, 1, "#0c1320");
  alphaRect(c, 0, by0 + 6, W, 18, "#02050c", 0.25);
  for (let i = 0; i < 90; i++) { const x = Math.floor(hash(i, 8) * W), y = by0 + 12 + Math.floor(hash(i, 9) * (bf - by0 - 20)); alphaRect(c, x, y, 2, 1, hash(i, 3) > 0.5 ? "#7a4a44" : "#2a1820", 0.35); }
  for (let i = 0; i < 70; i++) { const a = 0.45 * (1 - i / 70) ** 2; alphaRect(c, 10 + i, top, 1, bf - top, "#02040a", a); alphaRect(c, W - 11 - i, top, 1, bf - top, "#02040a", a); }
  for (let i = 0; i < 22; i++) alphaRect(c, 0, top + i, W, 1, "#02040a", 0.3 * (1 - i / 22));
  rect(c, 0, bf - 4, W, 4, "#0a0f18"); rect(c, 0, bf - 4, W, 1, "#26364e");
  // floor: large worn industrial tiles, rows get wider toward the viewer
  speck(c, 0, bf, W, R.foundation - bf, "#0d121b", 31, 900, "#5a7692");
  const rows = [0, 14, 34, 60, 90, 96];
  const tileCols = ["#0f1622", "#0c121c", "#111a28", "#0a101a", "#0e1520"];
  for (let i = 0; i < 5; i++) {
    const y0 = bf + rows[i], h = rows[i + 1] - rows[i], step = [34, 48, 68, 92, 120][i];
    let n = 0;
    for (let x = -(i % 2) * (step / 2); x < W; x += step, n++) {
      const col = tileCols[Math.floor(hash(n * 7 + i, 51) * tileCols.length)];
      alphaRect(c, Math.max(0, Math.round(x)), y0, Math.min(step, W - Math.round(x)), h, col, 0.85);
      if (hash(n + i * 13, 52) > 0.55) alphaRect(c, Math.max(0, Math.round(x)) + 2, y0 + 2, step - 4, h - 3, "#24344c", 0.07);   // lighter, more worn tile
    }
    rect(c, 0, y0, W, 1, "#05080e"); alphaRect(c, 0, y0 + 1, W, 1, "#2a3a54", 0.3);
    for (let x = -(i % 2) * (step / 2); x < W; x += step) { rect(c, Math.round(x), y0, 1, h, "#05080e"); alphaRect(c, Math.round(x) + 1, y0, 1, h, "#2a3a54", 0.2); }
  }
  const fr = mulberry32(77);
  // hairline cracks wandering across tiles
  for (let k = 0; k < 14; k++) {
    let x = fr() * W, y = bf + 2 + fr() * 88; const len = 8 + Math.floor(fr() * 22), dir = fr() < 0.5 ? -1 : 1;
    for (let i = 0; i < len; i++) { dot(c, Math.round(x), Math.round(y), "#04070d"); if (i % 3 === 0) alphaRect(c, Math.round(x) + 1, Math.round(y) + 1, 1, 1, "#34506a", 0.25); x += dir * (fr() < 0.7 ? 1 : 0); y += fr() < 0.45 ? 1 : 0; if (fr() < 0.1) y -= 1; }
  }
  // chipped tile edges
  for (let k = 0; k < 40; k++) { const x = Math.floor(fr() * W), y = bf + rows[Math.floor(fr() * 5)]; rect(c, x, y, 2 + Math.floor(fr() * 3), 1, "#03060b"); dot(c, x + 1, y + 1, "#03060b"); alphaRect(c, x, y + 2, 3, 1, "#3a506c", 0.2); }
  // scratches and scuffs
  for (let k = 0; k < 60; k++) { const x = Math.floor(fr() * W), y = bf + 3 + Math.floor(fr() * 88); line(c, x, y, x + 3 + Math.floor(fr() * 7), y + (fr() < 0.5 ? 0 : 1), mix("#0d121b", "#8aa4be", 0.18 + fr() * 0.1)); }
  // stains
  for (let k = 0; k < 14; k++) { const x = Math.floor(fr() * W), y = bf + 6 + Math.floor(fr() * 80), rx = 4 + fr() * 9; for (let j = 0; j < 3; j++) alphaRect(c, Math.round(x - rx + j * 2), y + j, Math.round(rx * 2 - j * 4), 1, fr() < 0.5 ? "#020409" : "#1a1410", 0.4); }
  // repaired patches: slightly lighter concrete, bolted corners
  for (const [px, py, pw, ph] of [[132, 22, 30, 12], [396, 58, 38, 14], [30, 70, 26, 11], [560 - 64, 30, 28, 10]] as const) {
    const y = bf + py; rect(c, px, y, pw, ph, "#161f2e"); rect(c, px, y, pw, 1, "#2a3a54"); rect(c, px, y + ph - 1, pw, 1, "#06090f"); rect(c, px, y, 1, ph, "#2a3a54"); rect(c, px + pw - 1, y, 1, ph, "#06090f");
    for (const [bx, by] of [[2, 2], [pw - 3, 2], [2, ph - 3], [pw - 3, ph - 3]]) { dot(c, px + bx, y + by, "#3a4a60"); dot(c, px + bx, y + by + 1, "#05080e"); }
  }
  // metal floor drains with grates
  for (const [dx, dy, dw] of [[238, 78, 28], [440, 84, 34]] as const) {
    const y = bf + dy - 8; rect(c, dx - 2, y - 1, dw + 4, 10, "#05080e"); rect(c, dx - 2, y - 1, dw + 4, 1, "#3a4a60");
    rect(c, dx, y, dw, 8, "#0b121c");
    for (let x = dx + 1; x < dx + dw - 1; x += 3) { rect(c, x, y + 1, 2, 6, "#020409"); dot(c, x, y + 1, "#46607a"); }
    rect(c, dx, y, dw, 1, "#52708c"); rect(c, dx, y + 7, dw, 1, "#1a2434");
    for (const bx of [dx + 1, dx + dw - 2]) { dot(c, bx, y - 1, "#6a86a2"); dot(c, bx, y + 8, "#6a86a2"); }
    alphaRect(c, dx - 4, y + 10, dw + 8, 2, "#02040a", 0.4);
  }
  // sparse debris: bottle caps, paper scraps, cigarette butts, glass bits
  for (let k = 0; k < 26; k++) {
    const x = Math.floor(fr() * W), y = bf + 8 + Math.floor(fr() * 82), t = fr();
    if (t < 0.25) { dot(c, x, y, "#7a6a3a"); dot(c, x + 1, y, "#3a3018"); }
    else if (t < 0.5) { rect(c, x, y, 2, 1, "#8a94a4"); dot(c, x + 2, y, "#4a3a2a"); }
    else if (t < 0.75) { rect(c, x, y, 3, 2, "#2a3446"); dot(c, x, y, "#46607a"); }
    else { dot(c, x, y, "#9ad8e8"); dot(c, x + 1, y + 1, "#3a6a80"); }
  }
  // foundation slab
  const fy = R.foundation, fh = UH - fy;
  speck(c, 0, fy, W, fh, "#1a2434", 41, 400, "#7f9ab2");
  rect(c, 0, fy, W, 1, "#34506a"); rect(c, 0, fy + 1, W, 1, "#0a1220");
  for (let i = -20; i < W; i += 6) line(c, i, fy + fh, i + fh, fy, "#24344c");
  for (let x = 6; x < W - 4; x += 11) { rect(c, x, fy + 6, 2, 2, "#6a4a36"); dot(c, x, fy + 6, "#a8744a"); }
  // hatched cut walls down both sides
  for (const x0 of [0, W - 10]) {
    rect(c, x0, R.slab.y, 10, UH - R.slab.y, "#1c2840");
    for (let i = -20; i < UH; i += 4) line(c, x0, R.slab.y + i, x0 + 10, R.slab.y + i + 10, "#2e4262");
    rect(c, x0 + (x0 ? 0 : 9), R.slab.y, 1, UH - R.slab.y, "#0a1220");
  }
  // ---- slab: speckled concrete, expansion joints, one rebar row, a few hairline cracks
  speck(c, 10, R.slab.y, W - 20, R.slab.h, "#1a2434", 7, 420, "#7f9ab2");
  for (const x of JOINTS) { rect(c, x, R.slab.y, 2, R.slab.h, "#0a1018"); rect(c, x + 2, R.slab.y, 1, R.slab.h, "#2e405a"); }
  for (let x = 15; x < W - 14; x += 9) {
    if (JOINTS.some((j) => Math.abs(x - j) < 4)) continue;
    rect(c, x, R.slab.y + 6, 2, 2, "#6a4a36"); dot(c, x, R.slab.y + 6, "#a8744a"); dot(c, x + 1, R.slab.y + 7, "#3a2418");
  }
  const rr = mulberry32(19);
  for (let k = 0; k < 5; k++) { let x = 24 + rr() * (W - 48), yy = R.slab.y + 1; for (let i = 0; i < 5 + Math.floor(rr() * 4); i++) { dot(c, Math.round(x), yy, "#0c1220"); yy++; x += rr() < 0.5 ? (rr() < 0.5 ? -1 : 1) : 0; } }
  for (const x of JOINTS) for (let i = 0; i < 12; i++) alphaRect(c, x - 1 - (i % 2), R.slab.y + 3 + i, 1, 1, "#04080f", 0.28 * (1 - i / 14));
  rect(c, 10, so - 1, W - 20, 1, "#33465e"); rect(c, 10, so, W - 20, 1, "#0b111c");
  // ---- road surface: paving tiles and the gravel bed
  speck(c, 0, R.paving.y, W, R.paving.h, "#22364a", 3, 120, "#6a8aa4");
  for (let x = 6; x < W; x += 22) rect(c, x, R.paving.y, 1, R.paving.h - 1, "#101c2c");
  rect(c, 0, R.paving.y, W, 1, "#34506a"); rect(c, 0, R.paving.y + R.paving.h - 1, W, 1, "#0a1220");
  speck(c, 0, R.base.y, W, R.base.h, "#25262e", 5, 120, "#6a5e54");
  const gr = mulberry32(11);
  for (let i = 0; i < 70; i++) rect(c, Math.floor(gr() * W), R.base.y + 1 + Math.floor(gr() * (R.base.h - 2)), 2, 1, gr() < 0.5 ? "#4a4a58" : gr() < 0.5 ? "#35353f" : "#5a4a40");
  rect(c, 0, R.base.y + R.base.h - 1, W, 1, "#0c1018");
  // ---- beams and pilasters
  for (const x of PILASTERS) {
    rect(c, x - 14, so + 1, 40, 5, "#1c2738"); rect(c, x - 14, so + 1, 40, 1, "#33465e"); rect(c, x - 14, so + 5, 40, 1, "#0a1018");
    const pt = so + 6;
    speck(c, x - 6, pt, 24, bf - pt, "#1b2638", x, 420, "#7f9ab2");
    rect(c, x - 6, pt, 2, bf - pt, "#3a4e6c"); rect(c, x + 16, pt, 2, bf - pt, "#0a1018"); rect(c, x - 4, pt, 1, bf - pt, "#2a3a54");
    for (let y = pt + 14; y < bf - 6; y += 28) { dot(c, x + 2, y, "#0c1220"); dot(c, x + 10, y, "#0c1220"); }
    rect(c, x - 9, bf - 8, 30, 8, "#222f44"); rect(c, x - 9, bf - 8, 30, 1, "#4a6082");
    rect(c, x - 16, R.foundation - 6, 44, 6, "#202c40"); rect(c, x - 16, R.foundation - 6, 44, 1, "#3a4e6c");
  }
  // ---- services under the slab: cable tray with bundles, a steel pipe on hangers, junction boxes
  rect(c, 12, so + 2, W - 24, 4, "#141d2c"); rect(c, 12, so + 2, W - 24, 1, "#3a4e6c");
  const cab = ["#a03040", "#2a6ab0", "#d0a030"];
  for (let i = 0; i < 3; i++) for (let x = 14; x < W - 14; x++) if (hash(x, i) > 0.12) dot(c, x, so + 3 + (i === 2 ? 1 : 0) + (i === 1 ? 0 : 0), mix(cab[i], "#000000", x % 8 < 2 ? 0.25 : 0));
  for (const x of [34, 112, 250, 330, 470, 520]) { rect(c, x, so + 6, 1, 4, "#1c2738"); rect(c, x - 1, so + 6, 3, 1, "#3a4e6c"); }
  rect(c, 12, so + 9, W - 24, 5, "#2a3c54"); rect(c, 12, so + 9, W - 24, 1, "#6a8cac"); rect(c, 12, so + 13, W - 24, 1, "#0e1826");
  for (const x of [70, 214, 300, 410, 492]) { rect(c, x, so + 8, 3, 7, "#3a4e6c"); rect(c, x, so + 8, 1, 7, "#8aa8c4"); rect(c, x + 2, so + 8, 1, 7, "#0e1826"); }
}
let stillCache: HTMLCanvasElement | null = null;
function paintStill(): HTMLCanvasElement | null {
  if (stillCache) return stillCache;
  if (typeof document === "undefined") return null;
  const mk = (aquarium: boolean, chars: boolean | Cast = true) => {
    const cv = document.createElement("canvas"); cv.width = W; cv.height = UH;
    const c = cv.getContext("2d")!; c.imageSmoothingEnabled = false;
    structure(c); drawBar(c, aquarium, chars);
    return cv;
  };
  // the bartender and the regular are live (underAnim); only the sleeper is baked, so he is the only 'person' the grade protects
  const full = mk(true, { dweller: true });
  lightRoom(full, mk(false, { dweller: true }), mk(true, false));
  const fc = full.getContext("2d")!; fc.imageSmoothingEnabled = false;
  drawLightFx(fc);
  stillCache = full; return full;
}

/** cyan conduit, LEDs and lamp glows: live, and not dimmed by the room's darkness */
function lights(c: Ctx, t: number) {
  const so = R.soffit, y = so + 14;
  const pulse = 0.85 + 0.15 * Math.sin(t * 1.6);
  rect(c, 12, y, W - 24, 3, "#0a2a34"); rect(c, 12, y, W - 24, 1, "#1a6a78");
  for (let x = 14; x < W - 14; x += 14) { if (x % 56 === 14) { rect(c, x, y - 1, 3, 5, "#26364e"); continue; } rect(c, x, y + 1, 10, 1, CYAN); }
  glowRect(c, 12, y - 1, W - 24, 5, CYAN, 7, 0.5 * pulse);
  for (const x of BAR.pendants) { glow(c, x, BAR.bulbY + 8, 22, "#ffa030", 0.97 + 0.03 * Math.sin(t * 0.8 + x)); }
}

export function createUnderScene() {
  return {
    w: W, h: UH,
    /** reveal 0..1: how much of the room is lit as the camera descends. guides: composition overlay for review */
    draw(c: Ctx, t = 0, reveal = 1, guides = false) {
      c.clearRect(0, 0, W, UH);
      const bg = paintStill(); if (bg) { c.drawImage(bg, 0, 0); drawAnim(c, t); }
      const dark = 1 - Math.max(0, Math.min(1, reveal));
      for (let y = R.room; y < UH; y += 2) alphaRect(c, 0, y, W, 2, "#02040a", Math.min(0.94, dark * (0.65 + 0.3 * ((y - R.room) / (UH - R.room)))));
      lights(c, t);
      if (guides) drawGuides(c);
    },
  };
}
