/**
 * The two vending machines, taken from the original VENDOS.gif (see
 * tools/make_vendo_sprites.py) at the world's pixel density. The static bodies
 * are the reference itself, reduced; only the aquarium's fish, bubbles and a
 * couple of screen pulses are animated here.
 * Projects = aquarium machine. Skills & Tools = orange capsule machine.
 */
import { alphaRect, rect, type Ctx } from "../px";
import { VENDO_FRAME_MS, VENDO_REGIONS } from "./vendoFrames";
import {
  FISH_ORANGE_ROWS,
  FISH_RED_ROWS,
  FISH_YELLOW_ROWS,
  VENDO_ALPHABET,
  VENDO_A_ROWS,
  VENDO_B_ROWS,
  VENDO_PALETTE,
} from "./vendoSprites";

export const VENDO_PROJECTS = {
  w: VENDO_A_ROWS[0].length,
  h: VENDO_A_ROWS.length,
  /** water area inside the glass, relative to the sprite */
  tank: { x: 10, y: 23, w: 27, h: 38 },
  /** the neon sign above the machine */
  sign: { x: 12, y: 1, w: 46, h: 14 },
};
export const VENDO_SKILLS = {
  w: VENDO_B_ROWS[0].length,
  h: VENDO_B_ROWS.length,
  /** the pale vented screen */
  screen: { x: 19, y: 44, w: 11, h: 21 },
};

function blit(c: Ctx, rows: readonly string[], x: number, y: number, flip = false) {
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j];
    for (let i = 0; i < row.length; i++) {
      const ch = row[flip ? row.length - 1 - i : i];
      if (ch === ".") continue;
      rect(c, x + i, y + j, 1, 1, VENDO_PALETTE[VENDO_ALPHABET.indexOf(ch)]);
    }
  }
}

/** Projects machine body: the reference, with the water drawn empty */
/** plays one animated region of the original VENDOS.gif (sign, menu panel, round screen, paper screen) on top of the static body */
function play(c: Ctx, name: string, t: number) {
  const r = VENDO_REGIONS[name];
  const n = r.frames.length;
  const i = (((Math.floor((Math.max(0, t) * 1000) / VENDO_FRAME_MS)) % n) + n) % n;
  blit(c, r.frames[i], r.x, r.y);
}

export function drawVendoProjectsBody(c: Ctx) {
  blit(c, VENDO_A_ROWS, 0, 0);
}

type Fish = { rows: readonly string[]; lane: number; speed: number; phase: number; bob: number };
const FISH: Fish[] = [
  { rows: FISH_RED_ROWS, lane: 8, speed: 0.55, phase: 0.1, bob: 1.2 },
  { rows: FISH_YELLOW_ROWS, lane: 17, speed: 0.4, phase: 1.3, bob: 1.5 },
  { rows: FISH_ORANGE_ROWS, lane: 28, speed: 0.33, phase: 0.6, bob: 1 },
];

/** live parts of the Projects machine: fish swimming, bubbles rising, sign shimmer; `on` dims the sign when 0 < on < 1 */
export function drawVendoProjectsLive(c: Ctx, t: number, on = 1) {
  const { x, y, w, h } = VENDO_PROJECTS.tank;
  // each fish crosses the tank, turns at the glass and swims back; its own speed, lane and bobbing
  for (const f of FISH) {
    const span = w - f.rows[0].length - 1;
    const u = (t * f.speed * 0.28 + f.phase) % 2;
    const pos = u < 1 ? u : 2 - u;
    const ease = pos * pos * (3 - 2 * pos) * 0.5 + pos * 0.5;
    const fx = x + 1 + Math.round(ease * span);
    const fy = y + f.lane + Math.round(Math.sin(t * 0.9 + f.phase * 3) * f.bob);
    blit(c, f.rows, fx, fy, u >= 1);
  }
  // bubbles rise from the gravel and wobble sideways
  for (let i = 0; i < 4; i++) {
    const cycle = 24 + i * 5;
    const k = ((t * (5 + i) + i * 9) % cycle) / cycle;
    const bx = x + 4 + i * 6 + Math.round(Math.sin(t * 2 + i) * 1);
    const by = y + h - 4 - Math.round(k * (h - 8));
    rect(c, bx, by, 1, 1, k > 0.85 ? "#d8fff4" : "#8ae8d8");
    if (i % 2 === 0) rect(c, bx + 1, by - 1, 1, 1, "#bff8ee");
  }
  // the neon sign and the green menu panel play the original GIF animation
  play(c, "projectsSign", t);
  play(c, "projectsMenu", t);
  // the neon sign dims with `on`
  const s = VENDO_PROJECTS.sign;
  alphaRect(c, s.x, s.y, s.w, s.h, "#000000", 0.5 * (1 - on) + 0.05 * (0.5 + 0.5 * Math.sin(t * 3.1)));
}

/** Skills machine body: the reference */
export function drawVendoSkillsBody(c: Ctx) {
  blit(c, VENDO_B_ROWS, 0, 0);
}

/** the pale vented screen breathes slowly */
export function drawVendoSkillsLive(c: Ctx, t: number, on = 1) {
  // the round screen (the eye) and the paper screen play the original GIF animation
  play(c, "skillsEye", t);
  play(c, "skillsScreen", t);
  if (on < 1) { const s = VENDO_SKILLS.screen; alphaRect(c, s.x, s.y, s.w, s.h, "#000000", 0.5 * (1 - on)); }
}
