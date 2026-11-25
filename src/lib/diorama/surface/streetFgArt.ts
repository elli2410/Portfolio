import { hash } from "./util";
import { mulberry32, rect, type Ctx } from "../px";
import { GROUND, WORLD } from "./surfaceConfig";

/** dark wet pavement, kerb, utility covers, drains and a few cables; drawn once */
export function drawStreetFg(c: Ctx) {
  const { w, h } = WORLD;
  // kerb and pavement slabs
  rect(c, 0, GROUND, w, 4, "#1c2a42");
  rect(c, 0, GROUND, w, 1, "#5a7a94");
  rect(c, 0, GROUND + 4, w, h - GROUND - 4, "#0a1226");
  const r = mulberry32(77);
  // slab joints
  for (let x = 0; x < w; x += 56) rect(c, x, GROUND + 5, 1, 18, "#142038");
  rect(c, 0, GROUND + 22, w, 1, "#142038");
  // road surface below the pavement
  rect(c, 0, GROUND + 24, w, h - GROUND - 24, "#060b18");
  rect(c, 0, GROUND + 24, w, 2, "#16243c");
  // grit
  for (let i = 0; i < 700; i++) {
    const x = Math.floor(r() * w);
    const y = GROUND + 6 + Math.floor(r() * (h - GROUND - 6));
    c.globalAlpha = 0.25 + r() * 0.3;
    rect(c, x, y, 1 + Math.floor(r() * 2), 1, r() < 0.5 ? "#16243c" : "#08061a");
  }
  c.globalAlpha = 1;
  // utility covers
  for (const x of [196, 468, 930]) {
    rect(c, x, GROUND + 8, 26, 10, "#18263e");
    rect(c, x, GROUND + 8, 26, 1, "#4a6a88");
    for (let i = 0; i < 5; i++) rect(c, x + 3 + i * 5, GROUND + 11, 3, 1, "#060b18");
  }
  // drain grate at the kerb
  for (const x of [380, 760]) {
    rect(c, x, GROUND + 28, 30, 5, "#040916");
    for (let i = 0; i < 8; i++) rect(c, x + 2 + i * 4, GROUND + 28, 1, 5, "#22364c");
  }
  // cable crossing the pavement
  for (let x = 560; x < 700; x++) {
    const y = GROUND + 15 + Math.round(Math.sin((x - 560) * 0.045) * 2);
    rect(c, x, y, 1, 1, "#142038");
  }
  // cyan / purple wet reflections, patchy
  for (let i = 0; i < 34; i++) {
    const x = Math.floor(hash(i, 3) * w);
    const y = GROUND + 30 + Math.floor(hash(i, 5) * (h - GROUND - 34));
    const len = 10 + Math.floor(hash(i, 7) * 40);
    c.globalAlpha = 0.07 + hash(i, 9) * 0.07;
    rect(c, x, y, len, 1, i % 2 ? "#4ac8e8" : "#38a8d0");
  }
  c.globalAlpha = 1;
}
