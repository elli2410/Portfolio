/**
 * Composes the surface scene from independent layers. Each layer is drawn once
 * onto its own offscreen canvas and then stacked; only the animated bits
 * (canopy sway, fish, screens, glows) are redrawn per frame. Nothing here draws
 * artwork itself: it only places layers using surfaceConfig.ts.
 */
import { glow, rect, type Ctx } from "../px";
import { MAIN_BUILDING, drawMainBuilding } from "../buildingArt";
import { lightPass, type FxFrame, type Light } from "../buildingFx";
import { AMBIENT, BRIDGE, GROUND, PLACE, TREE_MOTION, VENDO, WORLD } from "./surfaceConfig";
import { drawSky } from "./skylineArt";
import { drawCityLive, drawCityStatic } from "./cityArt";
import { drawStreetFg } from "./streetFgArt";
import { BIKE_H, BIKE_W, drawBicycle } from "./bicycleArt";
import { drawBridgeBody, drawPole, drawRailing } from "./bridgeArt";
import { rockBed } from "./rockArt";
import { ROUND, broadleaf, hangingIvy, ivyMat, roundShrub } from "./vegetationArt";
import { TREE_BASE, TREE_H, TREE_W, drawTreeCanopy, drawTreeTrunk } from "./treeArt";
import {
  VENDO_PROJECTS,
  VENDO_SKILLS,
  drawVendoProjectsBody,
  drawVendoProjectsLive,
  drawVendoSkillsBody,
  drawVendoSkillsLive,
} from "./vendoArt";

function layer(w: number, h: number, paint: (c: Ctx) => void) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d")!;
  c.imageSmoothingEnabled = false;
  paint(c);
  return cv;
}

const worldFrame: FxFrame = { w: WORLD.w, h: WORLD.h, ox: 0, oy: 0, s: 1 };

/** lights the street and trunk pick up from the shop door and the vending machines */
const SURFACE_LIGHTS: Light[] = [
  { x: PLACE.vendoProjects.x + 34, y: GROUND - 30, rx: 80, ry: 50, col: [90, 230, 200], i: 0.9, bias: 0.2 },
  { x: PLACE.vendoSkills.x + 31, y: GROUND - 30, rx: 70, ry: 50, col: [255, 170, 90], i: 0.8, bias: 0.2 },
  { x: 290, y: GROUND + 10, rx: 220, ry: 40, col: [255, 160, 90], i: 0.55, bias: 0.4 },
  { x: 120, y: GROUND + 10, rx: 120, ry: 40, col: [255, 120, 70], i: 0.45, bias: 0.4 },
  // lamps under the deck and the street pole lamp
  { x: 716, y: 392, rx: 90, ry: 70, col: [255, 200, 120], i: 0.7, bias: 0.3 },
  { x: 956, y: 392, rx: 90, ry: 70, col: [255, 200, 120], i: 0.7, bias: 0.3 },
  { x: 576, y: 200, rx: 90, ry: 90, col: [255, 210, 140], i: 0.6 },
];

export type Surface = { draw: (c: Ctx, t: number) => void };

export function createSurface(): Surface {
  const { w, h } = WORLD;
  const treeX = PLACE.tree.x - TREE_BASE.x;
  const treeY = PLACE.tree.base - TREE_BASE.y;

  const backdrop = layer(w, h, (c) => {
    drawSky(c);
    drawCityStatic(c);
  });
  const building = layer(MAIN_BUILDING.w, MAIN_BUILDING.h, (c) => drawMainBuilding(c));
  const canopy = ([0, 1, 2] as const).map((i) => layer(TREE_W, TREE_H, (c) => drawTreeCanopy(c, i)));
  const trunk = layer(TREE_W, TREE_H, drawTreeTrunk);
  const vendoP = layer(VENDO_PROJECTS.w, VENDO_PROJECTS.h, drawVendoProjectsBody);
  const bike = layer(BIKE_W, BIKE_H, drawBicycle);
  const vendoS = layer(VENDO_SKILLS.w, VENDO_SKILLS.h, drawVendoSkillsBody);
  // street, bridge, pole: lit once by the nearby neon and lamps
  const ground = layer(w, h, (c) => {
    drawStreetFg(c);
    drawBridgeBody(c);
    drawPole(c);
  });
  lightPass(ground.getContext("2d")!, worldFrame, SURFACE_LIGHTS);
  // dark shrubs standing under the deck, behind the vending machines
  const underGreen = layer(w, h, (c) => {
    roundShrub(c, 1000, GROUND - 30, 46, 34, 4101);
    roundShrub(c, 1086, GROUND - 36, 40, 40, 4102);
    roundShrub(c, 640, GROUND - 22, 30, 24, 4103);
    roundShrub(c, 950, GROUND - 14, 30, 14, 4104, ROUND);
  });
  // the tree's footing: rock bed on the deck, trunk, ivy over the stones, bushes behind the railing
  const treeBase = layer(w, h, (c) => {
    const tx = PLACE.tree.x;
    const dk = BRIDGE.deckTop;
    // big rear boulders, the trunk rising out of them, then smaller front stones and roots over the deck
    rockBed(c, tx - 130, dk + 4, 260, 74, 5100);
    c.drawImage(trunk, treeX, treeY);
    rockBed(c, tx - 96, dk + 6, 192, 40, 5200);
    ivyMat(c, tx - 120, dk - 58, 240, 40, 5300, 0.28);
    hangingIvy(c, tx - 110, tx + 110, dk - 8, 22, 26, 5310);
    broadleaf(c, 650, dk + 2, 64, 5400);
    broadleaf(c, 726, dk + 2, 46, 5410);
    broadleaf(c, 990, dk + 2, 60, 5420);
    broadleaf(c, 1078, dk + 2, 52, 5430);
    roundShrub(c, 780, dk - 12, 30, 16, 5440);
  });
  const railing = layer(w, h, drawRailing);
  // foreground plants at street level, in front of everything else
  const fgGreen = layer(w, h, (c) => {
    // a slender sapling with forked branches, partly hidden in its own leaves (reference: lower-left tree)
    rect(c, 616, GROUND - 96, 4, 98, "#5a3a24");
    rect(c, 616, GROUND - 96, 1, 98, "#b07a44");
    for (let i = 0; i < 18; i++) rect(c, 616 + Math.floor(i / 2), GROUND - 96 - i, 3, 1, "#5a3a24");
    for (let i = 0; i < 16; i++) rect(c, 612 - Math.floor(i / 2), GROUND - 70 - i, 3, 1, "#5a3a24");
    broadleaf(c, 626, GROUND - 100, 48, 6140);
    broadleaf(c, 602, GROUND - 78, 38, 6141);
    broadleaf(c, 620, GROUND + 6, 62, 6100);
    broadleaf(c, 1076, GROUND + 10, 86, 6120);
    broadleaf(c, 1028, GROUND + 8, 54, 6130);
    // low growth at the foot of the street pole, on the open pavement left of the bridge
    broadleaf(c, 540, GROUND + 4, 40, 6150);
    broadleaf(c, 512, GROUND + 6, 28, 6151);
  });

  const px = PLACE.vendoProjects.x;
  const sx = PLACE.vendoSkills.x;
  const vy = (hh: number) => GROUND - hh + 3;

  return {
    draw(c, t) {
      c.clearRect(0, 0, w, h);
      c.drawImage(backdrop, 0, 0);
      drawCityLive(c, t);
      c.drawImage(canopy[0], treeX, treeY + sway(t, 0, 0.4));
      c.drawImage(building, PLACE.building.x, PLACE.building.y);
      c.drawImage(ground, 0, 0);
      c.drawImage(underGreen, 0, 0);

      // vending machines: static body, live contents, slow screen/sign flicker
      const flick = 1 - AMBIENT.flickerDepth * (0.5 + 0.5 * Math.sin(t * VENDO.signFlickerHz * 6.28));
      c.drawImage(bike, PLACE.bicycle.x, GROUND - BIKE_H + 3);
      c.drawImage(vendoP, px, vy(VENDO_PROJECTS.h));
      c.save();
      c.translate(px, vy(VENDO_PROJECTS.h));
      drawVendoProjectsLive(c, t * VENDO.fishSpeed * 2, flick);
      c.restore();
      c.drawImage(vendoS, sx, vy(VENDO_SKILLS.h));
      c.save();
      c.translate(sx, vy(VENDO_SKILLS.h));
      drawVendoSkillsLive(c, t, flick);
      c.restore();
      glow(c, px + 22, vy(VENDO_PROJECTS.h) + 44, 40, "#5af0d0", 0.35 * flick);
      glow(c, sx + 30, vy(VENDO_SKILLS.h) + 50, 34, "#ffa860", 0.3 * flick);

      c.drawImage(treeBase, 0, 0);
      c.drawImage(railing, 0, 0);
      c.drawImage(canopy[1], treeX + sway(t, 1, 0.7), treeY);
      c.drawImage(canopy[2], treeX + sway(t, 2, 1), treeY + sway(t, 2, 0.3));
      c.drawImage(fgGreen, 0, 0);
    },
  };
}

/** integer pixel drift for a canopy layer; deeper layers move less and out of phase */
function sway(t: number, i: number, k: number) {
  return Math.round(Math.sin((t / TREE_MOTION.period) * Math.PI * 2 + i * 1.3) * TREE_MOTION.sway * k);
}
