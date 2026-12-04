/** Products as small sprites (bottle, can, carton, chips, noodle cup, box, jar, onigiri, bun, pouch) and the shelves/fridges that hold them. */
import { alphaRect, mix, mulberry32, rect, shade, text, type Ctx } from "../px";
import { P, PROD, h2 } from "./shopConfig";
import { bevel, shadowBelow, tex, vgrad } from "./shopTex";

const S = {
  bottle: [".gg.", ".gg.", ".cb.", "caab", "cwwb", "ckkb", "cwwb", "caab", "caab", ".bb."],
  water: ["..g..", "..g..", ".cab.", "caaab", "cwwwb", "ckkkb", "cwwwb", "caaab", ".bbb."],
  can: ["ssss", "caab", "cwwb", "ckkb", "caab", "sbbs"],
  carton: ["..s..", ".sss.", "cwwwb", "cwkwb", "cwkwb", "cwwwb", "caaab", "caaab", "bbbbb"],
  chips: ["sbsbsb", "caaaab", "cawwab", "cakkab", "cakkab", "caaaab", "caaaab", "sbsbsb"],
  cup: ["wwwwww", "cwwwwb", ".caab.", ".ckkb.", ".caab.", "..bb.."],
  box: ["cwwwb", "caaab", "cakab", "cakab", "cakab", "caaab", "caaab", "bbbbb"],
  jar: ["gggg", "cwwb", "ckkb", "caab", "bbbb"],
  onigiri: ["..w..", ".www.", "wwwww", "nnknn"],
  bun: ["wwwwwww", "caaaaab", "cakkkab", "bbbbbbb"],
  pouch: [".gg.", "cwwb", "ckkb", "ckkb", "caab", "caab", "bbbb"],
  bowl: ["wwwwwww", "cwwwwwb", "cakkkab", ".caaab.", "..bbb.."],
  sCan: ["ssss", "cwwb", "ckkb", "sbbs"],
  slim: ["sss", "cab", "cwb", "ckb", "cab", "cab", "sbs"],
  juice: ["..k.", "cwwb", "ckkb", "caab", "caab", "bbbb"],
  yogurt: ["wwww", "cakb", "caab", ".bb."],
  bread: [".bbbbbb.", "caaaaaab", "cakkkkab", "caaaaaab", "caaaaaab", "bbbbbbbb"],
  tube: ["kkk", "cwb", "cab", "cab", "cwb", "cab", "bbb"],
} as const;
export type Spr = keyof typeof S;
export const SPRW: Record<Spr, number> = Object.fromEntries(Object.entries(S).map(([k, v]) => [k, v[0].length])) as never;
export const SPRH: Record<Spr, number> = Object.fromEntries(Object.entries(S).map(([k, v]) => [k, v.length])) as never;

export function spr(c: Ctx, kind: Spr, x: number, yb: number, main: string, acc: string, dim = 0) {
  const rows = S[kind];
  const col: Record<string, string> = {
    a: main, c: shade(main, 0.38), b: shade(main, -0.42), w: "#f2efe4", k: acc, g: shade(acc, -0.1), s: "#b4c2cc", n: "#142020",
  };
  const y = yb - rows.length;
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
    const ch = rows[j][i]; if (ch === ".") continue;
    let colr = col[ch];
    if (ch === "w" && (j + i) % 4 === 0) colr = "#d8d6cc";
    rect(c, x + i, y + j, 1, 1, dim ? mix(colr, "#050a18", dim) : colr);
  }
}

/** fill a shelf row with runs of the same product; an optional back row sits a little higher and darker so shelves look deep */
export function stock(c: Ctx, x0: number, x1: number, yb: number, seed: number, kinds: Spr[], cols: string[], dim = 0, back = true) {
  const pass = (sd: number, y: number, d: number, startOff: number) => {
    const r = mulberry32(sd);
    let x = x0 + 1 + startOff;
    while (x < x1 - 4) {
      const kind = kinds[Math.floor(r() * kinds.length)];
      const main = cols[Math.floor(r() * cols.length)], acc = PROD[Math.floor(r() * PROD.length)];
      const w = SPRW[kind];
      const n = 2 + Math.floor(r() * 3);
      const stackable = kind === "can" || kind === "sCan" || kind === "jar" || kind === "bowl" || kind === "yogurt";
      const lvl = stackable && r() < 0.6 ? 2 : 1;
      for (let i = 0; i < n && x + w <= x1 - 1; i++) {
        spr(c, kind, x, y, main, acc, d);
        if (lvl === 2 && SPRH[kind] * 2 < 13) spr(c, kind, x, y - SPRH[kind], main, acc, d);
        x += w;
      }
      x += r() < 0.55 ? 1 : 2 + Math.floor(r() * 3);
    }
  };
  if (back) pass(seed * 7 + 3, yb - 3, dim + 0.38, 2);
  pass(seed, yb, dim, 0);
}

export interface RackOpts { rows: number; kinds: Spr[]; rowKinds?: Spr[][]; rowCols?: string[][]; cols: string[]; dim?: number; wood?: string; steel?: string; header?: { label: string; col: string }; seed: number }
/** a stocked shelving unit: patterned back panel, bevelled uprights, planks with a lit lip, shelf shadows, price tags */
export function rack(c: Ctx, x: number, y: number, w: number, h: number, o: RackOpts) {
  const dim = o.dim ?? 0;
  vgrad(c, x, y, w, h, "#16263a", "#0c1626");
  for (let j = 10; j < h; j += 3) for (let i = (j / 3) % 2 ? 1 : 3; i < w; i += 4) rect(c, x + i, y + j, 1, 1, "#1e3448");
  let top = y;
  if (o.header) {
    bevel(c, x, y, w, 9, o.header.col, 0.3);
    text(c, x + Math.max(2, Math.floor((w - o.header.label.length * 4) / 2)), y + 2, o.header.label, "#f6fafc", 1);
    top = y + 9;
  }
  const rh = Math.floor((h - (top - y) - 2) / o.rows);
  const frame = o.wood ?? o.steel ?? P.steel2;
  for (let r = 0; r < o.rows; r++) {
    const yb = top + (r + 1) * rh - 3;
    stock(c, x + 2, x + w - 2, yb, o.seed * 31 + r * 11, o.rowKinds?.[r % o.rowKinds.length] ?? o.kinds, o.rowCols?.[r % o.rowCols.length] ?? o.cols, dim);
    rect(c, x + 2, yb + 1, 3, 2, PROD[(o.seed + r * 3) % PROD.length]);   // category tab at the shelf end
    // plank: lit top edge, front lip, shadow under, price-tag strip
    rect(c, x + 1, yb, w - 2, 1, shade(frame, 0.5)); rect(c, x + 1, yb + 1, w - 2, 2, frame); rect(c, x + 1, yb + 3, w - 2, 1, shade(frame, -0.55));
    for (let px = x + 3; px < x + w - 5; px += 6 + Math.floor(h2(px, r, o.seed) * 3)) {
      rect(c, px, yb + 1, 4, 1, h2(px, r, o.seed + 1) < 0.3 ? "#f2d24a" : "#f4f6f4");
      if (h2(px, r, o.seed + 2) < 0.4) rect(c, px + 1, yb + 2, 2, 1, "#c8404a");
    }
    shadowBelow(c, x + 2, yb + 4, w - 4, 3, 0.3);
  }
  bevel(c, x, y, 2, h, frame, 0.3); bevel(c, x + w - 2, y, 2, h, shade(frame, -0.2), 0.25);
  rect(c, x, y, w, 1, shade(frame, 0.45));
  if (dim) alphaRect(c, x, y, w, h, "#050a18", dim * 0.25);
}

/** a glass-door drinks fridge: lit header box, lit shelves of bottles and cans, frosted glass, handle, vented base */
export function fridge(c: Ctx, x: number, y: number, w: number, h: number, seed: number, tint: string, label: string, dim = 0) {
  bevel(c, x, y, w, h, "#16263a", 0.25);
  bevel(c, x + 1, y + 1, w - 2, 9, tint, 0.35);
  text(c, x + 1 + Math.max(1, Math.floor((w - 2 - label.length * 4) / 2)), y + 3, label, "#f8fcff", 1);
  const gx = x + 2, gy = y + 11, gw = w - 4, gh = h - 19;
  vgrad(c, gx, gy, gw, gh, "#e2f8f8", "#58a8b4");
  const rows = Math.max(3, Math.floor(gh / 15)), rh = Math.floor(gh / rows);
  for (let r = 0; r < rows; r++) {
    const yb = gy + (r + 1) * rh - 2;
    stock(c, gx, gx + gw, yb, seed * 13 + r * 5, ["bottle", "water", "can", "carton", "pouch", "slim", "juice"], PROD, dim, true);
    rect(c, gx, yb, gw, 1, "#f2fcfc"); rect(c, gx, yb + 1, gw, 1, "#6aa4b0");
  }
  for (let i = 0; i < 18; i++) rect(c, gx + Math.floor(h2(i, seed) * gw), gy + Math.floor(h2(i, seed + 3) * gh), 1, 1, "#ffffff");   // frost
  for (let j = 0; j < gh; j++) alphaRect(c, gx + gw - 9 - Math.floor((j * gw) / (gh * 1.7)), gy + j, 3, 1, "#ffffff", 0.16);
  rect(c, x + w - 5, y + Math.floor(h * 0.36), 2, Math.floor(h * 0.28), "#c8dce8"); rect(c, x + w - 5, y + Math.floor(h * 0.36), 1, Math.floor(h * 0.28), "#ffffff");
  rect(c, x + 1, y + h - 8, w - 2, 7, "#0a1624");
  for (let i = x + 3; i < x + w - 3; i += 3) rect(c, i, y + h - 6, 2, 1, "#2a4660");
  if (dim) alphaRect(c, x, y, w, h, "#050a18", dim * 0.25);
}

export { tex };
