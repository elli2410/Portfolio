/**
 * The distant city behind the park: hazy far towers, lit mid towers with rooftop
 * detail, an elevated viaduct with a station and a small tram, and a few big
 * advertisement screens. Static layers (towers, viaduct) are drawn once;
 * `drawCityLive` redraws the ads and tram each frame.
 * Tunable numbers are in surfaceConfig.ts (CITY); tower lists are data below.
 */
import { glyph, mulberry32, rect, text, textW, type Ctx } from "../px";
import { CITY, GROUND, PALETTE, WORLD } from "./surfaceConfig";

const WARM = PALETTE.amber;
const CYAN = PALETTE.cyan;
const MAGENTA = PALETTE.magenta; // rare: one sign and one ad scene
const STEEL = PALETTE.steel[1];
const TEAL = PALETTE.teal[2];
const ORANGE = PALETTE.orange;

function tower(c: Ctx, x: number, top: number, w: number, base: number, body: string, edge: string, shadow: string) {
  rect(c, x, top, w, base - top, body);
  rect(c, x, top, 2, base - top, edge);
  rect(c, x + w - 2, top, 2, base - top, shadow);
  rect(c, x, top, w, 1, edge);
}

function windows(c: Ctx, x: number, y: number, w: number, h: number, r: () => number, lit: number, cols: string[], stepX = 5, stepY = 6) {
  for (let wy = y; wy < y + h - 3; wy += stepY) {
    for (let wx = x; wx < x + w - 2; wx += stepX) {
      if (r() < lit) rect(c, wx, wy, 2, 3, cols[Math.floor(r() * cols.length)]);
    }
  }
}

function haze(c: Ctx, alpha: number, col = "#1c3a5c") {
  c.globalAlpha = alpha;
  rect(c, 0, 0, WORLD.w, WORLD.h, col);
  c.globalAlpha = 1;
}

/** far megatowers: dark blue, hazy, few windows, spires with red beacons, a few glowing crowns */
function drawFar(c: Ctx) {
  const r = mulberry32(2101);
  let x = -12;
  while (x < WORLD.w) {
    const w = 34 + Math.floor(r() * 34);
    const h = 170 + Math.floor(r() * 190);
    const top = 440 - h;
    tower(c, x, top, w, 470, "#0e1a3a", "#1e3460", "#0a1228");
    windows(c, x + 4, top + 8, w - 8, h - 20, r, CITY.windowLit.far, ["#6a90c0", "#5ab0c8", "#a8c8e0"], 6, 8);
    const k = r();
    if (k < 0.35) {
      const sx = x + Math.floor(w / 2);
      rect(c, sx, top - 24, 1, 24, "#1e3460");
      rect(c, sx - 1, top - 25, 3, 1, "#e0507a");
    } else if (k < 0.5) rect(c, x + 6, top - 5, w - 12, 5, "#0e1a3a");
    if (r() < CITY.crownShare) {
      c.globalAlpha = 0.7;
      rect(c, x + 2, top + 1, w - 4, 1, r() < 0.75 ? CYAN : TEAL);
      c.globalAlpha = 1;
    }
    x += w + 2 + Math.floor(r() * 8);
  }
  haze(c, CITY.haze.far);
}

/** one mid-distance tower with rooftop gear and a window grid; returns nothing */
function midTower(c: Ctx, x: number, top: number, w: number, seed: number, accent: string, spire = false) {
  const r = mulberry32(seed);
  tower(c, x, top, w, 470, "#0a1230", "#1e3a62", "#060c20");
  windows(c, x + 4, top + 8, w - 8, 470 - top - 20, r, CITY.windowLit.mid, [WARM, WARM, "#f0c878", CYAN, accent], 5, 6);
  // balcony lines and rooftop gear
  for (let y = top + 22; y < 460; y += 30) rect(c, x + 2, y, w - 4, 1, "#1a3050");
  rect(c, x + 5, top - 6, 10, 6, "#0e1a3a");
  rect(c, x + w - 14, top - 4, 8, 4, "#0e1a3a");
  rect(c, x, top - 1, w, 2, accent);
  if (spire) {
    rect(c, x + Math.floor(w / 2), top - 30, 1, 30, "#2a4a74");
    rect(c, x + Math.floor(w / 2) - 1, top - 31, 3, 1, "#ff4a6a");
  }
}

function drawMid(c: Ctx) {
  midTower(c, 452, 124, 62, 3101, CYAN, true); // carries the tall vertical ad
  midTower(c, 520, 186, 42, 3102, TEAL);
  midTower(c, 566, 150, 56, 3103, STEEL); // carries the horizontal ad
  midTower(c, 628, 206, 38, 3104, ORANGE, true);
  midTower(c, 1054, 150, 70, 3105, CYAN, true); // right edge, magenta strip
  midTower(c, 8, 70, 40, 3106, STEEL); // far left, behind the building's own towers
  // vertical neon column on the right-edge tower: a Japanese-style sign
  rect(c, 1062, 168, 11, 64, "#2a1040");
  rect(c, 1063, 169, 9, 62, "#e060b8");
  rect(c, 1064, 170, 7, 60, "#3a1450");
  ["電", "天", "人", "口"].forEach((g, i) => glyph(c, 1064, 172 + i * 14, g, i % 2 ? "#ffd0f0" : "#ffa0e0"));
  haze(c, CITY.haze.mid);
}

/** the elevated viaduct: deck, rail and catenary posts, piers, a station canopy with the ELLI board */
function drawViaduct(c: Ctx) {
  const y = CITY.viaductY;
  const { w } = WORLD;
  // piers: tapered, with a cap, receding behind the park
  for (let x = 40; x < w; x += 116) {
    rect(c, x, y + 10, 14, 470 - y - 10, "#08122c");
    rect(c, x, y + 10, 2, 470 - y - 10, "#1a3050");
    rect(c, x - 3, y + 9, 20, 4, "#0e1a3a");
  }
  // deck: beam, lit underside strip, parapet
  rect(c, 0, y + 4, w, 8, "#0e1a3a");
  rect(c, 0, y + 4, w, 1, "#3a5c84");
  rect(c, 0, y + 11, w, 2, "#060c1c");
  for (let x = 0; x < w; x += 8) rect(c, x, y + 12, 4, 1, "#3ac8e8");
  rect(c, 0, y, w, 4, "#0a1430");
  rect(c, 0, y, w, 1, "#4a6a8c");
  // catenary posts and wire
  for (let x = 12; x < w; x += 44) {
    rect(c, x, y - 12, 1, 12, "#1a3050");
    rect(c, x - 2, y - 12, 5, 1, "#1a3050");
  }
  rect(c, 0, y - 11, w, 1, "#1a3050");
  // station canopy over the visible stretch, with the board
  const sx = 556;
  rect(c, sx, y - 22, 120, 3, "#0e1a3a");
  rect(c, sx, y - 22, 120, 1, "#4a6a8c");
  for (const px of [sx + 4, sx + 60, sx + 114]) rect(c, px, y - 19, 2, 19, "#0e1a3a");
  // ELLI METRO board: the only readable city-brand mark on the viaduct
  rect(c, sx + 30, y - 18, 56, 11, "#07102a");
  rect(c, sx + 30, y - 18, 56, 1, CYAN);
  rect(c, sx + 30, y - 8, 56, 1, CYAN);
  text(c, sx + 33, y - 15, "ELLI", "#ffffff", 1);
  rect(c, sx + 51, y - 15, 1, 5, ORANGE);
  text(c, sx + 54, y - 15, "METRO", "#7ae8f8", 1);
}

/** every static layer of the city, in back-to-front order */
export function drawCityStatic(c: Ctx) {
  drawFar(c);
  drawMid(c);
  drawViaduct(c);
}

/** the tram: a short, distant two-car train in white with a magenta stripe and tiny E mark */
function drawTram(c: Ctx, x: number) {
  const y = CITY.viaductY - 9;
  rect(c, x, y, 46, 9, "#c8d8e8");
  rect(c, x, y, 46, 1, "#ffffff");
  rect(c, x, y + 6, 46, 2, "#2a8aa8");
  rect(c, x, y + 8, 46, 1, "#1a4a62");
  rect(c, x + 22, y, 2, 9, "#4a6a88"); // coupling gap between the cars
  for (let i = 0; i < 9; i++) if (i !== 4) rect(c, x + 3 + i * 5, y + 2, 3, 3, i % 4 === 2 ? "#ffe8a8" : "#ffd078");
  rect(c, x + 44, y + 2, 2, 3, "#9af0ff");
  rect(c, x + 14, y - 3, 6, 1, "#2a4a74");
  rect(c, x + 16, y - 4, 1, 1, "#2a4a74");
  text(c, x + 28, y + 2, "E", "#1a6a88", 1);
}

/** advertisement scenes (the tall screen cycles through these) */
function bigAd(c: Ctx, x: number, y: number, w: number, h: number, scene: number, t: number) {
  const bg = ["#2a0f34", "#06283a", "#3a1a0a"][scene];
  rect(c, x, y, w, h, "#05081a");
  rect(c, x + 1, y + 1, w - 2, h - 2, bg);
  // soft gradient bands
  const top = ["#e060b8", "#3ac8e8", "#f09848"][scene];
  for (let j = 0; j < h - 2; j += 2) {
    c.globalAlpha = 0.28 * (1 - j / h);
    rect(c, x + 1, y + 1 + j, w - 2, 2, top);
  }
  c.globalAlpha = 1;
  const cx = x + Math.floor(w / 2);
  if (scene === 0) {
    // KOI-TECH: abstract koi mark and a Japanese-style line
    for (let i = 0; i < 12; i++) {
      const fx = cx - 9 + i * 1.5;
      const fy = y + 20 + Math.round(Math.sin(i * 0.5 + t * 1.2) * 4);
      rect(c, Math.round(fx), fy, 3, 5, i < 8 ? "#ffd0f0" : "#ff7ac8");
    }
    rect(c, cx + 8, y + 22, 4, 4, "#ffd0f0");
    text(c, x + Math.floor((w - textW("KOI")) / 2), y + 40, "KOI", "#ffffff", 1);
    text(c, x + Math.floor((w - textW("TECH")) / 2), y + 47, "TECH", "#ff9ad8", 1);
    glyph(c, cx - 3, y + 56, "天", "#ffd0f0");
  } else if (scene === 1) {
    glyph(c, cx - 3, y + 8, "麺", "#aaf4ff");
    text(c, x + Math.floor((w - textW("RAMEN")) / 2), y + 22, "RAMEN", "#ffffff", 1);
    text(c, x + Math.floor((w - textW("24H")) / 2), y + 30, "24H", "#7ae8f8", 1);
    // steaming bowl
    rect(c, cx - 8, y + 44, 16, 6, "#e8f4ff");
    rect(c, cx - 9, y + 44, 18, 1, "#ffffff");
    for (let i = 0; i < 3; i++) rect(c, cx - 5 + i * 5, y + 38 - Math.round(Math.sin(t * 2 + i) * 2), 1, 4, "#aaf4ff");
  } else {
    // ELLI NET: the recurring city brand, shown on one scene only
    text(c, x + Math.floor((w - textW("ELLI")) / 2), y + 18, "ELLI", "#ffffff", 1);
    text(c, x + Math.floor((w - textW("NET")) / 2), y + 26, "NET", "#ffc888", 1);
    for (let i = 0; i < 5; i++) rect(c, x + 6 + i * 6, y + 40 + Math.round(Math.sin(t * 2 + i) * 2), 4, 2 + i, "#ffb060");
    text(c, x + Math.floor((w - textW("FAST")) / 2), y + 54, "FAST", "#f0e0c8", 1);
  }
}

/** wide screen on the mid tower: slow scrolling sign text */
function wideAd(c: Ctx, x: number, y: number, w: number, h: number, t: number) {
  rect(c, x, y, w, h, "#05081a");
  rect(c, x + 1, y + 1, w - 2, h - 2, "#082a3a");
  c.save();
  c.beginPath();
  c.rect(x + 1, y + 1, w - 2, h - 2);
  c.clip();
  const msg = "SAKURA NET";
  const mw = textW(msg) + 14;
  const off = Math.floor((t * 5) % mw);
  for (let k = -1; k < 3; k++) {
    const px = x + 4 + k * mw - off;
    text(c, px, y + 5, msg, "#aaf0ff", 1);
    glyph(c, px + textW(msg) + 3, y + 4, "山", "#ffd078");
  }
  c.restore();
}

/** the moving parts of the city: advertisement screens, tram, antenna beacons */
export function drawCityLive(c: Ctx, t: number) {
  const scene = Math.floor(t / CITY.adSceneSeconds) % 3;
  bigAd(c, 462, 134, 40, 66, scene, t);
  wideAd(c, 574, 160, 40, 15, t);
  const tx = ((CITY.tram.x + t * CITY.tram.speed) % CITY.tram.loop) - 100;
  drawTram(c, tx);
  // beacon blink on the tall spires
  const on = Math.sin(t * 2.4) > 0;
  for (const [bx, by] of [[483, 93], [647, 175]] as const) {
    rect(c, bx, by, 3, 1, on ? "#ff4a6a" : "#5a1a30");
  }
}

export { GROUND };
