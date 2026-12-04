/**
 * Hand-drawn bar items. Each item is a small character-map sprite ('.' = empty) with a palette derived from its base colour, so every
 * bottle and glass has a real silhouette (cap, neck, shoulder, body), a lit edge, a shaded edge, a label and a liquid line.
 */
import { dot, mix, rect, type Ctx } from "../px";

export type Pal = Record<string, string>;

export function spr(c: Ctx, x: number, y: number, rows: string[], pal: Pal, flip = false) {
  const r = flip ? [...rows].reverse() : rows;
  for (let j = 0; j < r.length; j++) for (let i = 0; i < r[j].length; i++) { const col = pal[r[j][i]]; if (col) dot(c, x + i, y + j, col); }
}
/** sprite anchored by its bottom-left corner */
export function sprB(c: Ctx, x: number, b: number, rows: string[], pal: Pal, flip = false) { spr(c, x, b - rows.length, rows, pal, flip); }

const WHITE = "#ffffff";
export function glassPal(col: string): Pal {
  return { L: mix(col, WHITE, 0.55), l: mix(col, WHITE, 0.3), M: col, m: mix(col, "#000000", 0.18), D: mix(col, "#000000", 0.5), K: "#1c1c26", k: "#6a6a7a", e: "#e8dcc0", E: "#8a6a4a", w: WHITE, g: "#d4a850", r: "#c84a4a" };
}
const CLEAR = { L: "#f4fcff", l: "#cfeeff", M: "#a8d8f0", m: "#7ab4d8", D: "#4a7ca0", w: WHITE, k: "#8ab0cc" };

/* ---------------------------------------------------------------- bottles */
const WINE = [
  "..kk..", "..lD..", "..lD..", "..lD..", ".LMMD.", "LMMMmD", "LeeeeD", "LeEEeD", "LeeeeD", "LMMMmD", "LMMMmD", "LlMMmD", "LMMMmD", "DDDDDD",
];
const SPIRIT = [
  "..KK..", ".kkkk.", "..lD..", "..lD..", ".LMMD.", "LMMMmD", "LMMMmD", "LeeeeD", "LeEEeD", "LeeeeD", "LMMMmD", "LMMMmD", "LMMMmD", "DDDDDD",
];
const TALL = ["KK.", "kk.", "lD.", "lD.", "lD.", "LMD", "LMD", "LeD", "LMD", "LMD", "LMD", "LmD", "DDD"];
const SQUARE = ["..KK..", ".kkkk.", ".lMMD.", "LMMMMD", "LeeeeD", "LeEEeD", "LeeeeD", "LMMMMD", "LMMMMD", "LlMMmD", "DDDDDD"];
const FLASK = ["..kk..", "..lD..", ".LMMD.", "LMMMmD", "LwMMMD", "LMMMmD", "LlMMmD", "DDDDDD"];
const DECANT = [".kk..", ".lD..", ".lD..", "..lD..", "..LMD.", ".LMMmD", "LMMMMD", "LMMMMD", "LlMMmD", "LMMMmD", ".DDDD."];
const DECANT_W = [
  "...kk...", "...lD...", "...lD...", "..LMMD..", ".LMMMmD.", "LMMMMMmD", "LwMMMMmD", "LMMMMMmD", "LlMMMmmD", "LMMMMMmD", ".DDDDDD.",
];

export type BottleKind = "wine" | "spirit" | "tall" | "square" | "flask" | "decanter" | "round";
export function bottle(c: Ctx, x: number, b: number, kind: BottleKind, col: string, opt: { lbl?: string; cap?: string } = {}) {
  const rows = { wine: WINE, spirit: SPIRIT, tall: TALL, square: SQUARE, flask: FLASK, decanter: DECANT, round: DECANT_W }[kind];
  const p = glassPal(col); if (opt.lbl) p.e = opt.lbl; if (opt.cap) { p.K = opt.cap; p.k = mix(opt.cap, WHITE, 0.4); }
  sprB(c, x, b, rows, p);
  // the liquid line: the lower body reads darker and more saturated than the glass above it
  const h = rows.length, w = rows[0].length;
  if (kind !== "decanter") for (let i = 1; i < w - 1; i++) dot(c, x + i, b - 3, mix(col, "#000000", 0.35));
  dot(c, x + 1, b - h + 6, WHITE);                                                                                              // a small specular highlight
}

/* --------------------------------------------------------------- glassware */
export function martini(c: Ctx, x: number, b: number, liq: string | null = "#7fe8ff", cherry = true) {
  const rows = ["LwlllllD", ".lMMMMD.", "..lMMD..", "...lD...", "...lD...", "...lD...", "..LllD..", ".LlllmD."];
  sprB(c, x, b, rows, CLEAR);
  if (liq) { rect(c, x + 1, b - 8 + 1, 6, 1, liq); rect(c, x + 2, b - 6, 4, 1, mix(liq, "#000000", 0.2)); rect(c, x + 3, b - 5, 2, 1, mix(liq, "#000000", 0.35)); }
  if (cherry) { dot(c, x + 5, b - 10, "#e83a52"); dot(c, x + 5, b - 11, "#ff8a9a"); rect(c, x + 4, b - 10, 1, 4, "#6a5a3a"); }
}
export function wineGlass(c: Ctx, x: number, b: number, liq: string | null = "#8a2a4a") {
  const rows = [".LllllD.", "LlMMMmmD", "LMMMMMmD", "LMMMMMmD", ".lMMMmD.", "..lMmD..", "...lD...", "...lD...", "...lD...", "..LllD..", ".LlllmD."];
  sprB(c, x, b, rows, CLEAR);
  if (liq) { rect(c, x + 1, b - 9, 6, 3, liq); rect(c, x + 2, b - 6, 4, 1, mix(liq, "#000000", 0.3)); rect(c, x + 1, b - 9, 6, 1, mix(liq, WHITE, 0.3)); }
}
export function tumbler(c: Ctx, x: number, b: number, liq: string, ice = true) {
  const rows = ["LwllllmD", "LMMMMMMD", "LMMMMMMD", "LMMMMMMD", "LmMMMMmD", "DDDDDDDD"];
  sprB(c, x, b, rows, CLEAR);
  rect(c, x + 1, b - 5, 6, 4, liq); rect(c, x + 1, b - 5, 6, 1, mix(liq, WHITE, 0.4)); rect(c, x + 1, b - 2, 6, 1, mix(liq, "#000000", 0.3));
  if (ice) { rect(c, x + 2, b - 6, 2, 2, "#e8fbff"); rect(c, x + 5, b - 5, 2, 2, "#cfeeff"); }
}
export function mug(c: Ctx, x: number, b: number, col: string) {
  const p = glassPal(col);
  sprB(c, x, b, ["LwlllmD.", "LMMMMMD.", "LMMMMMDD", "LMMMMMD.", "LMMMMMDD", "LMMMMMD.", "LmMMMmD.", "DDDDDDD."], p);
  rect(c, x + 7, b - 6, 1, 1, p.M); rect(c, x + 7, b - 3, 1, 1, p.M); rect(c, x + 7, b - 5, 1, 2, p.D);
  rect(c, x + 1, b - 7, 5, 1, "#f4ead0");                                                                                            // foam
}
export function shaker(c: Ctx, x: number, b: number) {
  const p: Pal = { L: "#f4fafe", l: "#c8d8e4", M: "#a8bccc", m: "#8498aa", D: "#566878", K: "#3a4858", k: "#7a8c9c" };
  sprB(c, x, b, ["..kk..", ".kkkk.", ".LllD.", "..lD..", ".LllmD", "LlMMMD", "LlMMmD", "LlMMmD", "LlMMmD", "LlMMmD", ".LMmD.", ".DDDD."], p);
}
export function jar(c: Ctx, x: number, b: number, col: string, h = 8, lbl = "#e8dcc0") {
  const rows: string[] = [".KKKK.", "kKKKKk"]; for (let j = 0; j < h - 2; j++) rows.push(j === 2 || j === 3 ? "LeeeeD" : (j === h - 3 ? "DMMMMD" : "LMMMmD"));
  const p: Pal = { ...glassPal(col), L: mix(col, WHITE, 0.5), e: lbl, K: "#6a6a78", k: "#a8a8b8" };
  sprB(c, x, b, rows, p);
}
export function tin(c: Ctx, x: number, b: number, col: string, stack = 1) {
  for (let i = 0; i < stack; i++) {
    const y = b - 5 * (i + 1);
    spr(c, x, y, ["kkkkkkk", "LMMMMMD", "LeEEEeD", "LMMMMMD", "DDDDDDD"], { ...glassPal(col), k: "#b8c4d0" });
  }
}
export function crate(c: Ctx, x: number, b: number, w = 12, h = 8, col = "#8a6a44") {
  rect(c, x, b - h, w, h, col); rect(c, x, b - h, w, 1, mix(col, WHITE, 0.3)); rect(c, x, b - 1, w, 1, mix(col, "#000000", 0.45));
  for (let j = 2; j < h - 1; j += 3) rect(c, x + 1, b - h + j, w - 2, 1, mix(col, "#000000", 0.3));
  rect(c, x, b - h, 1, h, mix(col, "#000000", 0.25)); rect(c, x + w - 1, b - h, 1, h, mix(col, "#000000", 0.45));
  for (const [nx, ny] of [[x + 1, b - h + 1], [x + w - 2, b - h + 1]] as const) dot(c, nx, ny, "#cfa870");
}
export function plantPot(c: Ctx, x: number, b: number) {
  spr(c, x, b - 5, ["kkkkkk", ".LMMmD", ".LMMmD", "..DDD."], { k: "#9a6a52", L: "#b87a62", M: "#8a5040", m: "#6a3a30", D: "#3e2020" });
  for (const [dx, dy, col] of [[2, 6, "#2a8a5a"], [1, 5, "#1f6a48"], [4, 5, "#2a8a5a"], [3, 8, "#3aa870"], [0, 4, "#1f6a48"], [5, 4, "#1f6a48"], [2, 7, "#3aa870"], [3, 6, "#1f6a48"]] as const) rect(c, x + dx, b - 5 - dy + 2, 1, 2, col);
}
export function robot(c: Ctx, x: number, b: number) {
  spr(c, x, b - 10, ["..k...", ".kkkk.", "LMMMMD", "LKccKD", "LMMMMD", ".LMMD.", "LMMMMD", "L.MM.D", ".D..D."], { k: "#8a98a8", L: "#9aa8b8", M: "#56626f", D: "#323c48", K: "#10222c", c: "#4ff3ff" });
}
export function lantern(c: Ctx, x: number, b: number, col: string) {
  rect(c, x + 1, b - 9, 4, 1, "#3a3a46"); rect(c, x, b - 8, 6, 8, mix(col, "#000000", 0.3)); rect(c, x + 1, b - 7, 4, 6, col); rect(c, x + 2, b - 6, 2, 3, mix(col, WHITE, 0.6)); rect(c, x, b - 1, 6, 1, "#3a3a46");
}
export function candle(c: Ctx, x: number, b: number) { rect(c, x, b - 3, 3, 3, "#e8e0c8"); dot(c, x + 1, b - 4, "#ffd070"); dot(c, x + 1, b - 5, "#ff9a3a"); }

/** upside-down stemware clipped to a rail: the foot is at the top, the bowl hangs below */
export function hangingGlass(c: Ctx, x: number, y: number, kind: "martini" | "wine" | "flute", rim: string) {
  rect(c, x + 3, y - 1, 2, 2, "#6a8aa6");                                                                                           // clip
  const rows = kind === "martini"
    ? [".lllllD.", "..lllD..", "...lD...", "...lD...", "...lD...", "..lMD...".replace("...", ".."), ".lMMMmD.", "LlMMMmmD", "LwlllllD"]
    : kind === "wine"
      ? [".lllllD.", "..lllD..", "...lD...", "...lD...", "...lD...", "..lMmD..", ".LMMMmD.", "LlMMMMmD", "LlMMMMmD", ".LlMMmD."]
      : ["..lllD..", "...lD...", "...lD...", "...lD...", "..LMmD..", "..LMmD..", "..LMmD..", "..LMmD..", "..LlmD.."];
  spr(c, x, y + 1, rows.map((r) => r.padEnd(8, ".").slice(0, 8)), CLEAR);
  dot(c, x + 1, y + 1 + rows.length - 2, rim);                                                                                      // faint warm bounce on the rim
}
