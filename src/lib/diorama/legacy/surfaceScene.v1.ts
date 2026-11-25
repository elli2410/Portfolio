/**
 * Composes the surface scene from independent layers. Each layer is drawn once
 * onto its own offscreen canvas and then stacked; only the animated bits
 * (canopy sway, fish, screens, glows) are redrawn per frame. Nothing here draws
 * artwork itself: it only places layers using surfaceConfig.ts.
 */
import { glow, type Ctx } from "../px";
import { MAIN_BUILDING, drawMainBuilding } from "../buildingArt";
import { lightPass, type FxFrame, type Light } from "../buildingFx";
import { AMBIENT, GROUND, PLACE, TREE_MOTION, VENDO, WORLD } from "../surface/surfaceConfig";
import { drawSky, drawSkyline } from "../surface/skylineArt";
import { drawStreetFg } from "../surface/streetFgArt";
import { TREE_BASE, TREE_H, TREE_W, drawTreeCanopy, drawTreeTrunk } from "../surface/treeArt";
import {
  VENDO_PROJECTS,
  VENDO_SKILLS,
  drawVendoProjectsBody,
  drawVendoProjectsLive,
  drawVendoSkillsBody,
  drawVendoSkillsLive,
} from "../surface/vendoArt";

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
  { x: PLACE.vendoProjects.x + 30, y: GROUND - 20, rx: 80, ry: 50, col: [90, 230, 200], i: 0.9, bias: 0.2 },
  { x: PLACE.vendoSkills.x + 22, y: GROUND - 20, rx: 70, ry: 50, col: [255, 170, 90], i: 0.8, bias: 0.2 },
  { x: 290, y: GROUND + 10, rx: 220, ry: 40, col: [255, 160, 90], i: 0.55, bias: 0.4 },
  { x: 120, y: GROUND + 10, rx: 120, ry: 40, col: [255, 120, 70], i: 0.45, bias: 0.4 },
];

export type Surface = { draw: (c: Ctx, t: number) => void };

export function createSurface(): Surface {
  const { w, h } = WORLD;
  const treeX = PLACE.tree.x - TREE_BASE.x;
  const treeY = PLACE.tree.base - TREE_BASE.y;

  const backdrop = layer(w, h, (c) => {
    drawSky(c);
    drawSkyline(c);
  });
  const building = layer(MAIN_BUILDING.w, MAIN_BUILDING.h, (c) => drawMainBuilding(c));
  const canopy = ([0, 1, 2] as const).map((i) => layer(TREE_W, TREE_H, (c) => drawTreeCanopy(c, i)));
  const trunk = layer(TREE_W, TREE_H, drawTreeTrunk);
  const vendoP = layer(VENDO_PROJECTS.w, VENDO_PROJECTS.h, drawVendoProjectsBody);
  const vendoS = layer(VENDO_SKILLS.w, VENDO_SKILLS.h, drawVendoSkillsBody);
  // street + low props are lit once by the nearby neon
  const ground = layer(w, h, (c) => {
    drawStreetFg(c);
    c.drawImage(trunk, treeX, treeY);
  });
  const gctx = ground.getContext("2d")!;
  lightPass(gctx, worldFrame, SURFACE_LIGHTS);

  const px = PLACE.vendoProjects.x;
  const sx = PLACE.vendoSkills.x;
  const vy = (hh: number) => GROUND - hh + 3;

  return {
    draw(c, t) {
      c.clearRect(0, 0, w, h);
      c.drawImage(backdrop, 0, 0);
      c.drawImage(canopy[0], treeX, treeY + sway(t, 0, 0.4));
      c.drawImage(building, PLACE.building.x, PLACE.building.y);
      c.drawImage(ground, 0, 0);

      // vending machines: static body, live contents, slow screen/sign flicker
      const flick = 1 - AMBIENT.flickerDepth * (0.5 + 0.5 * Math.sin(t * VENDO.signFlickerHz * 6.28));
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
      glow(c, px + 22, vy(VENDO_PROJECTS.h) + 40, 40, "#5af0d0", 0.35 * flick);
      glow(c, sx + 22, vy(VENDO_SKILLS.h) + 40, 34, "#ffa860", 0.3 * flick);

      c.drawImage(canopy[1], treeX + sway(t, 1, 0.7), treeY);
      c.drawImage(canopy[2], treeX + sway(t, 2, 1), treeY + sway(t, 2, 0.3));
    },
  };
}

/** integer pixel drift for a canopy layer; deeper layers move less and out of phase */
function sway(t: number, i: number, k: number) {
  return Math.round(Math.sin((t / TREE_MOTION.period) * Math.PI * 2 + i * 1.3) * TREE_MOTION.sway * k);
}
