/**
 * The main building, rebuilt with the ramp-lighting pipeline. The original (buildingArt.ts) stays untouched
 * as the backup and the architectural reference; nothing here draws the original, so none of its old glows
 * or colours leak through. The only reused artwork is the approved bonsai and planter (legacy.ts).
 *
 * Draw order (back to front), same as the original:
 *   crown + roof deck  ->  planter  ->  cyan roof sign  ->  bonsai  ->  main block (floors 3, 2, ground)
 */
import type { Ctx } from "../px";
import { MAIN_BUILDING } from "../buildingArt";
import { drawPlanterV2, drawRooftopTree } from "./rooftopTree";
import { drawCrown, drawCyanSign } from "./crown";
import { drawTowers } from "./towers";
import { drawTerraceCanopy } from "./terraceCanopy";
import { drawLeftComplex } from "./leftComplex";
import { drawCables, drawRightEdge, drawStreet } from "./rightEdge";
import { drawFloor3 } from "./floor3";
import { drawFloor2 } from "./floor2";
import { drawGroundFloor } from "./groundFloor";

export { MAIN_BUILDING };

export function drawMainBuildingV2(c: Ctx) {
  drawTowers(c);
  drawCrown(c);
  drawPlanterV2(c);
  drawCyanSign(c);
  drawRooftopTree(c);
  drawLeftComplex(c);
  drawTerraceCanopy(c);
  drawFloor3(c);
  drawFloor2(c);
  drawGroundFloor(c);
  drawRightEdge(c);
  drawStreet(c);
  drawCables(c);
}
