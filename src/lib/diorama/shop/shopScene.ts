/** Upper level composed from the reference: foliage -> roof units -> store -> machines in the left slots -> annex -> pole sign. */
import { rect, mix, mulberry32, type Ctx } from "../px";
import { drawShaftHead } from "../streetArt";
import { BOX } from "../layout";
import { drawVendoProjectsBody, drawVendoProjectsLive, drawVendoSkillsBody, drawVendoSkillsLive } from "../surface/vendoArt";
import { UMBRELLA, DRINKS, GROUND, H, MACHINES, P, SHOP_HITS, W } from "./shopConfig";
import { annex, groundStrip, machineLight, machineShadows, pole, roofBand, rooftopUnits, signBoard } from "./shopParts";
import { foliage, foliageFront, foliageStrip } from "./shopFoliage";
import { glassFront, interior, steam } from "./shopInterior";
import { drawHoloFish } from "./shopHolo";
import { drawDrinksVendo, drawUmbrellaStand } from "./shopVendo";

function sky(c: Ctx) {
  const b = [P.sky0, P.sky1, P.sky2];
  for (let y = 0; y < H; y++) { const u = (y / H) * 2, i = Math.min(1, Math.floor(u)); rect(c, 0, y, W, 1, mix(b[i], b[i + 1], u - i)); }
  const r = mulberry32(5);
  for (let i = 0; i < 70; i++) { c.globalAlpha = 0.3 + r() * 0.6; rect(c, Math.floor(r() * W), Math.floor(r() * 120), 1, 1, "#cfe6ff"); }
  c.globalAlpha = 1;
}
function machine(c: Ctx, m: { x: number; y: number }, body: (c: Ctx) => void, live: (c: Ctx, t: number) => void, t: number) {
  c.save(); c.translate(m.x, m.y); body(c); live(c, t); c.restore();
}

export function createShopScene(opts: { shaftHead?: boolean; wallStrip?: boolean } = {}) {
  const shaftHead = opts.shaftHead !== false;   // the old stair-shaft street art; the underground preview turns it off
  // the heavy, never-changing layers (sky, foliage, rooftop units, pole, the stocked interior and glass) are painted once and reused every frame
  let still: HTMLCanvasElement | null = null;
  const paintStill = (): HTMLCanvasElement | null => {
    if (still) return still;
    if (typeof document === "undefined") return null;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const sc = cv.getContext("2d")!; sc.imageSmoothingEnabled = false;
    sky(sc); foliage(sc); if (opts.wallStrip) foliageStrip(sc); rooftopUnits(sc); pole(sc); interior(sc, 0); glassFront(sc);
    still = cv; return cv;
  };
  return {
    w: W, h: H, hits: SHOP_HITS,
    draw(c: Ctx, t = 0) {
      c.clearRect(0, 0, W, H);
      const bg = paintStill();
      if (bg) c.drawImage(bg, 0, 0);
      drawHoloFish(c, t);
      steam(c, t);
      roofBand(c, t);
      annex(c, t);
      signBoard(c, t);
      machineShadows(c);
      c.save(); c.translate(DRINKS.x, DRINKS.y); drawDrinksVendo(c, t); c.restore();
      c.save(); c.translate(UMBRELLA.x, UMBRELLA.y); drawUmbrellaStand(c); c.restore();
      machine(c, MACHINES.projects, drawVendoProjectsBody, drawVendoProjectsLive, t);
      machine(c, MACHINES.skills, drawVendoSkillsBody, drawVendoSkillsLive, t);
      machineLight(c);
      foliageFront(c);
      if (shaftHead) { c.save(); c.translate(BOX.shaftHead.x, BOX.shaftHead.y); drawShaftHead(c); c.restore(); }
      groundStrip(c);
    },
  };
}
