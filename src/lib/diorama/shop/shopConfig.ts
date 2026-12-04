/**
 * Upper level rebuilt from SHOP_VENDOS__PLACEMENT_REFERENCE: a low flat-roofed convenience store with a long cyan-striped
 * roof band, open glass front, rooftop units, a tall shelf unit at far left, vending machines in front at the left,
 * glass door + tan door + tall product shelving, a dark annex with boxes at the right, a pole sign top right, foliage behind.
 * Reference px -> art px: x*0.885, ground ref y250 -> 300 (same scale as our machines, which are ~87px tall like the reference's).
 */
import { VENDO_PROJECTS, VENDO_SKILLS } from "../surface/vendoArt";

export const W = 560;
export const H = 300;
export const GROUND = 300;
export const FLOOR = 298;

export const ROOF = { x0: 4, x1: 420, y0: 140, y1: 175 };
export const GLASS = { x0: 6, x1: 417, y0: 176, y1: FLOOR };
/** the entrance: the one stretch of the front with no glass */
export const ENTRANCE = { x0: 311, x1: 354 };
export const ANNEX = { x0: 418, x1: 506 };
export const SIGN = { x: 440, y: 82, w: 58, h: 42, poleX: 496 };

/** the two portfolio machines take the first two machine slots of the reference (left, in front of the glass) */
export const MACHINES = {
  projects: { x: 133, y: GROUND - VENDO_PROJECTS.h, w: VENDO_PROJECTS.w, h: VENDO_PROJECTS.h },
  skills: { x: 191, y: GROUND - VENDO_SKILLS.h, w: VENDO_SKILLS.w, h: VENDO_SKILLS.h },
};
/** narrow umbrella stand tucked between the FIZZ machine and the Projects machine */
export const UMBRELLA = { x: 123, y: GROUND - 50, w: 13, h: 50 };
export const DRINKS = { x: 62, y: GROUND - 87, w: 60, h: 87 };
export const SHOP_HITS = [
  { id: "about", label: "Shop sign (introduction)", x: SIGN.x, y: SIGN.y, w: SIGN.w, h: SIGN.h },
  { id: "projects", label: "Projects vending machine", ...MACHINES.projects },
  { id: "skills", label: "Skills & Tools vending machine", ...MACHINES.skills },
] as const;

export const P = {
  sky0: "#050a1c", sky1: "#081630", sky2: "#0c2040",
  steel0: "#0c1622", steel1: "#16263a", steel2: "#24405a", steel3: "#3e6482", steel4: "#7aa2bc", steel5: "#b8d4e0",
  teal0: "#0a2a30", teal1: "#0f4a50", teal2: "#168080", teal3: "#22b8b0", teal4: "#5fe6d8",
  cream: "#f4ecd0", cream2: "#d8ccaa", warm: "#ffd98a", amber: "#ffb347",
  red: "#d84652", redD: "#8a2434",
  navy0: "#0a1226", navy1: "#10193a", navy2: "#1a2650", navy3: "#2a3a6a",
};
export const PROD = ["#e04a4a", "#f08a3c", "#f0d050", "#8cd24a", "#2ab8b0", "#3a78d0", "#e8eef0", "#e87aa8", "#9a6a44", "#a860c8"];

export function h2(x: number, y: number, s = 0) {
  const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
}
