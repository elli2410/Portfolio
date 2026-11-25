/**
 * The raised walkway beside the tree: concrete deck with hazard-striped edge,
 * stone-faced piers, an underside with pipes and hanging lamps, the rusted
 * railing, and the street pole with cables. Body and railing are separate
 * layers because the tree trunk stands between them.
 */
import { mulberry32, rect, type Ctx } from "../px";
import { BRIDGE, GROUND, WORLD } from "./surfaceConfig";
import { stoneWall } from "./rockArt";
import { hangingIvy, ivyMat } from "./vegetationArt";

const CONC = { top: "#4a4a62", face: "#262636", low: "#181826", under: "#0e0e1a", seam: "#14141f" };

/** deck, underside, piers, pipes, lamps, hanging ivy */
export function drawBridgeBody(c: Ctx) {
  const { w } = WORLD;
  const { x0, deckTop, deckH, piers, pierW } = BRIDGE;
  const r = mulberry32(88);
  // dark recess under the deck, between the piers (street-level backdrop)
  rect(c, x0, deckTop + deckH, w - x0, GROUND - deckTop - deckH, "#0c1028");
  for (let x = x0 + 60; x < w; x += 90) rect(c, x, deckTop + deckH, 2, GROUND - deckTop - deckH, "#10163a");
  // piers: stone-faced bases with concrete above
  for (const px of piers) {
    rect(c, px, deckTop + deckH, pierW, GROUND - deckTop - deckH, CONC.face);
    rect(c, px, deckTop + deckH, 3, GROUND - deckTop - deckH, "#3a3a52");
    stoneWall(c, px - 2, GROUND - 52, pierW + 4, 52, 300 + px);
    rect(c, px - 3, GROUND - 54, pierW + 6, 3, "#6a5a58");
  }
  // deck: hazard edge, concrete face, seams, rust drips, dark underside lip
  rect(c, x0, deckTop, w - x0, 5, "#c89a30");
  for (let x = x0; x < w; x += 12) rect(c, x + (x % 24 ? 0 : 2), deckTop + 1, 6, 3, "#3a2a18");
  rect(c, x0, deckTop, w - x0, 1, "#f0c850");
  rect(c, x0, deckTop + 5, w - x0, deckH - 5, CONC.face);
  rect(c, x0, deckTop + 5, w - x0, 2, CONC.top);
  rect(c, x0, deckTop + deckH - 8, w - x0, 8, CONC.low);
  rect(c, x0, deckTop + deckH - 2, w - x0, 2, CONC.under);
  for (let x = x0 + 50; x < w; x += 96) rect(c, x, deckTop + 6, 1, deckH - 14, CONC.seam);
  for (let i = 0; i < 160; i++) {
    c.globalAlpha = 0.3 + r() * 0.3;
    rect(c, x0 + Math.floor(r() * (w - x0)), deckTop + 7 + Math.floor(r() * (deckH - 12)), 1 + Math.floor(r() * 3), 1, r() < 0.5 ? "#0e0e1a" : "#5a5a74");
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 9; i++) {
    const x = x0 + 70 + Math.floor(r() * (w - x0 - 100));
    for (let j = 0; j < 12 + Math.floor(r() * 12); j++) rect(c, x, deckTop + 8 + j, 1, 1, "#5a3220");
  }
  // pipes and conduit under the deck
  rect(c, x0 + pierW, deckTop + deckH, w - x0 - pierW, 3, "#2a4a58");
  rect(c, x0 + pierW, deckTop + deckH, w - x0 - pierW, 1, "#5ab0c0");
  for (let x = x0 + 100; x < w; x += 120) rect(c, x, deckTop + deckH, 2, 6, "#1a2a34");
  // pierced lamp housings hang from the deck (glow is added by the scene)
  for (const lx of [716, 956]) {
    rect(c, lx, deckTop + deckH + 3, 1, 8, "#1a1a2a");
    rect(c, lx - 4, deckTop + deckH + 11, 9, 4, "#3a3a52");
    rect(c, lx - 3, deckTop + deckH + 15, 7, 2, "#ffd890");
  }
  // ivy: draped over the left pier and the deck lip, hanging strands below
  ivyMat(c, x0 - 4, deckTop + deckH + 4, pierW + 8, 90, 710, 0.5);
  hangingIvy(c, x0 + 40, w, deckTop + deckH - 3, 70, 62, 720);
  hangingIvy(c, x0 - 4, x0 + pierW + 4, deckTop + deckH + 2, 10, 70, 730);
  ivyMat(c, piers[1] - 6, deckTop + deckH + 4, pierW + 10, 100, 740, 0.45);
  // a vertical neon sign on the left pier
  rect(c, x0 + 12, 372, 16, 50, "#6a1a10");
  rect(c, x0 + 13, 373, 14, 48, "#e8502a");
  rect(c, x0 + 15, 375, 10, 44, "#b02a18");
  for (let j = 0; j < 4; j++) {
    rect(c, x0 + 16, 378 + j * 11, 8, 1, "#ffe090");
    rect(c, x0 + 19, 378 + j * 11, 1, 8, "#ffe090");
    rect(c, x0 + 16, 383 + j * 11, 5, 1, "#ffe090");
  }
}

/** the rusted railing along the deck: posts, top rail, mid rail, thin balusters with gaps */
export function drawRailing(c: Ctx) {
  const { w } = WORLD;
  const { x0, deckTop, railTop } = BRIDGE;
  for (let x = x0; x < w; x += 4) {
    rect(c, x, railTop + 4, 1, deckTop - railTop - 4, x % 8 ? "#4a2e1e" : "#6a4428");
  }
  // mid rail and bottom rail
  rect(c, x0, railTop + 10, w - x0, 2, "#7a4a2a");
  rect(c, x0, railTop + 10, w - x0, 1, "#d89a48");
  rect(c, x0, deckTop - 5, w - x0, 2, "#5a3a22");
  // posts
  for (let x = x0 + 4; x < w; x += 44) {
    rect(c, x, railTop - 1, 4, deckTop - railTop + 1, "#6a4428");
    rect(c, x, railTop - 1, 1, deckTop - railTop + 1, "#d89a48");
    rect(c, x - 1, railTop - 3, 6, 2, "#8a5a30");
  }
  // top rail, thick, lit on top
  rect(c, x0, railTop, w - x0, 4, "#7a4a2a");
  rect(c, x0, railTop, w - x0, 1, "#f0b860");
  rect(c, x0, railTop + 3, w - x0, 1, "#3a2216");
}

/** street pole with a curved lamp arm, plus cables to the building and the bridge */
export function drawPole(c: Ctx) {
  const px = BRIDGE.poleX;
  rect(c, px, 196, 4, GROUND - 196, "#2a2036");
  rect(c, px, 196, 1, GROUND - 196, "#6a5a7a");
  rect(c, px - 3, GROUND - 6, 10, 6, "#1a1424");
  // cross arm with insulators
  rect(c, px - 14, 214, 32, 2, "#2a2036");
  for (const dx of [-12, -2, 12]) rect(c, px + dx, 211, 2, 4, "#4a8a9a");
  // curved lamp arm
  for (let i = 0; i < 34; i++) {
    const t = i / 33;
    rect(c, Math.round(px + 2 + t * 34), Math.round(198 - Math.sin(t * Math.PI * 0.6) * 12), 2, 2, "#2a2036");
  }
  rect(c, px + 30, 190, 14, 4, "#5a4a3a");
  rect(c, px + 32, 194, 10, 2, "#ffe0a0");
  // cables sagging to the building, to the bridge and beyond
  const cable = (x0: number, y0: number, x1: number, y1: number, sag: number) => {
    const n = Math.abs(x1 - x0);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      rect(c, Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag), 1, 1, "#241c34");
    }
  };
  cable(px - 12, 212, 446, 262, 18);
  cable(px - 2, 212, 446, 276, 14);
  cable(px + 12, 212, 760, 150, 14);
  cable(px + 12, 215, 1000, 172, 20);
}
