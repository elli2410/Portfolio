/** A potted cyberpunk plant for the bar's right side: steel-blue and teal fronds, deep navy shadows, a few cyan-lit leaf edges and glowing buds. */
import { alphaDisc, alphaRect, dot, rect, type Ctx } from "../px";
import { mAdd, mCap, mEll, mPoly, paint, creases } from "./underShapes";

export const PLANT = { x: 533, base: 291 };

export function plant(c: Ctx) {
  const { x, base } = PLANT;
  // faint cool bloom behind the leaves (restrained)
  for (let i = 0; i < 3; i++) alphaDisc(c, x, base - 24, 17 - i * 4, "#2ad0ff", 0.035);
  // contact shadow on the floor
  alphaRect(c, x - 10, base, 21, 1, "#020712", 0.5); alphaRect(c, x - 8, base + 1, 17, 1, "#020712", 0.28);
  // fronds: [tip dx, tip dy, base lean, width, tone]
  const fronds: [number, number, number, number, number][] = [
    [-13, -30, -3, 3.0, 0], [-7, -39, -1, 3.2, 1], [1, -43, 0, 3.4, 2], [9, -37, 1, 3.2, 1], [14, -27, 3, 3.0, 0],
    [-15, -19, -4, 2.6, 2], [16, -17, 4, 2.6, 2],
  ];
  const tones = [
    ["#2b5f7c", "#4b93ad", "#17384f"],
    ["#2f6f88", "#58aabd", "#1b4259"],
    ["#245672", "#3f86a2", "#142f45"],
  ];
  fronds.forEach(([dx, dy, lean, w, tn], i) => {
    const [base0, hi, lo] = tones[tn];
    const bx = x + lean, by = base - 10;
    const mx = bx + dx * 0.45, my = by + dy * 0.62 - 2;     // an arching mid point
    const leaf = mAdd(mCap(bx, by, mx, my, 1.1, w), mCap(mx, my, x + dx, base - 10 + dy, w, 0.6));
    paint(c, leaf, base0, hi, lo);
    // midrib
    creases(c, leaf, [[bx, by], [mx, my], [x + dx, base - 10 + dy]], lo);
    // a cyan-lit edge on selected leaves
    if (i % 2 === 0) creases(c, leaf, [[mx + 1, my - 1], [x + dx, base - 10 + dy - 0]], "#6fe9ff");
  });
  // glowing buds
  for (const [dx, dy] of [[-13, -31], [14, -28], [1, -44]] as const) { dot(c, x + dx, base - 10 + dy, "#b4f4ff"); alphaDisc(c, x + dx, base - 10 + dy, 3, "#4ff3ff", 0.18); }
  // pot: tapered, dark navy ceramic with a cyan rim stripe and a lit left edge
  const pot = mPoly([[x - 7, base - 11], [x + 7, base - 11], [x + 5.5, base], [x - 5.5, base]]);
  paint(c, pot, "#1a2c4a", "#2d4a72", "#0e1a30", "#162640");
  rect(c, x - 8, base - 12, 17, 2, "#243d62"); rect(c, x - 8, base - 12, 17, 1, "#3c5f8c");
  rect(c, x - 6, base - 8, 13, 1, "#2ad0ff"); alphaRect(c, x - 6, base - 7, 13, 1, "#2ad0ff", 0.25);
  // soil + a few small leaves overlapping the rim
  paint(c, mEll(x, base - 12, 6, 1.4), "#0b1626", "#16263c", "#070f1c");
}
