/**
 * The live homepage world built from the approved scenes: the upper convenience shop (world y 0..300)
 * with the underground bar below it (STREET..WORLD_H). Same 560 x 612 world as the legacy diorama, so the
 * scroll / camera code is shared. The legacy artwork is untouched (open the page with `?scene=legacy`).
 */
import type { Interactive } from "./layout";
import type { Ctx } from "./px";
import { createShopScene } from "./shop/shopScene";
import { SHOP_HITS } from "./shop/shopConfig";
import { drawShopPeople } from "./shop/shopPeople";
import { createUnderScene } from "./under/underCutaway";
export { setCommsActive } from "./under/underAnim";
import { BAR_HITS } from "./under/underLayout";
import { STREET, WORLD_H, W } from "./under/underConfig";

export { WORLD_H, W };

export function createLiveScene() {
  const shop = createShopScene({ shaftHead: false, wallStrip: true });
  const under = createUnderScene();
  return {
    w: W,
    h: WORLD_H,
    draw(c: Ctx, t = 0) {
      c.clearRect(0, 0, W, WORLD_H);
      shop.draw(c, t);
      drawShopPeople(c, t);
      c.save();
      c.translate(0, STREET);
      under.draw(c, t, 1, false);
      c.restore();
    },
  };
}

const shopHit = (id: string) => SHOP_HITS.find((h) => h.id === id)!;
const barHit = (id: string) => BAR_HITS.find((h) => h.id === id)!.r;

/** Clickable props of the new scenes, in world coordinates. The shop sign is the introduction; the bartender is About Me. */
export const LIVE_HITS: Interactive[] = [
  {
    id: "hero",
    hit: { x: shopHit("about").x, y: shopHit("about").y, w: shopHit("about").w, h: shopHit("about").h },
    say: "Welcome to ELLI MART! Click the neon sign for a quick intro.",
    label: "Shop sign: introduction",
  },
  {
    id: "projects",
    hit: { x: shopHit("projects").x, y: shopHit("projects").y, w: shopHit("projects").w, h: shopHit("projects").h },
    say: "Pick something from this vending machine to browse all of my projects!",
    label: "Projects vending machine",
  },
  {
    id: "skills",
    hit: { x: shopHit("skills").x, y: shopHit("skills").y, w: shopHit("skills").w, h: shopHit("skills").h },
    say: "Check out the vending machine to see my tech stack!",
    label: "Skills and tools vending machine",
  },
  {
    id: "about",
    hit: { x: barHit("about").x, y: barHit("about").y + STREET, w: barHit("about").w, h: barHit("about").h },
    say: "Ask the bartender, he knows my whole story!",
    label: "Bartender: about me",
  },
  {
    id: "contact",
    hit: { x: barHit("contact").x, y: barHit("contact").y + STREET, w: barHit("contact").w, h: barHit("contact").h },
    say: "Reach me through the comms unit on the counter!",
    label: "Comms unit: contact details",
  },
];

/** Scroll progress each target is reached at (0 = the shop, 1 = the bar). */
export const LIVE_PLACE = { hero: 0, projects: 0, skills: 0, about: 1, contact: 1 } as const;
