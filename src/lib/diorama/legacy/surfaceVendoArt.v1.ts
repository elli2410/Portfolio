/**
 * The two vending machines, redrawn from VENDOS.gif at the world's pixel density.
 * Projects = aquarium machine (left). Skills & Tools = orange capsule machine (right).
 * Animated parts are drawn on their own so the static body is cached and untouched.
 */
import { mulberry32, rect, ellipse, disc, type Ctx } from "../px";

export const VENDO_PROJECTS = { w: 60, h: 82, tank: { x: 5, y: 26, w: 32, h: 36 }, screen: { x: 40, y: 24, w: 15, h: 42 } };
export const VENDO_SKILLS = { w: 46, h: 78, screen: { x: 9, y: 34, w: 12, h: 9 } };

function px(c: Ctx, x: number, y: number, w: number, h: number, col: string) {
  rect(c, x, y, w, h, col);
}

/** Projects machine, static body (no fish, no screen contents) */
export function drawVendoProjectsBody(c: Ctx) {
  // neon sign above: cyan glyph block with a mint fish
  px(c, 4, 2, 38, 18, "#1a5a6a");
  px(c, 5, 3, 36, 16, "#5ae0f0");
  px(c, 7, 5, 32, 12, "#103848");
  for (const gx of [9, 17, 25, 33]) {
    px(c, gx, 7, 5, 1, "#7af0ff");
    px(c, gx, 7, 1, 8, "#7af0ff");
    px(c, gx + 4, 7, 1, 5, "#7af0ff");
    px(c, gx, 11, 5, 1, "#7af0ff");
  }
  // mint fish mark over the sign
  ellipse(c, 20, 3, 8, 3, "#5af0b0");
  px(c, 26, 1, 5, 4, "#5af0b0");
  px(c, 14, 2, 1, 1, "#103848");
  // roof strip
  px(c, 2, 21, 56, 4, "#0e2a2c");
  for (let x = 4; x < 56; x += 5) px(c, x, 22, 2, 1, "#3a8a7a");
  // cabinet
  px(c, 2, 25, 56, 52, "#123a3a");
  px(c, 2, 25, 3, 52, "#1e5a52");
  px(c, 55, 25, 3, 52, "#081c20");
  // tank frame
  px(c, 4, 25, 34, 38, "#0a2428");
  px(c, 5, 26, 32, 36, "#0e3a44");
  // tank base ledge and under-panel
  px(c, 3, 62, 36, 3, "#0a1e22");
  px(c, 3, 62, 36, 1, "#3ac8b0");
  px(c, 4, 66, 34, 9, "#16322e");
  px(c, 6, 68, 10, 5, "#5a1a2a");
  px(c, 7, 69, 8, 1, "#ff6a7a");
  px(c, 18, 68, 8, 5, "#0a1a1c");
  px(c, 28, 68, 8, 5, "#d8b040");
  px(c, 29, 69, 6, 3, "#6a4a10");
  // right-hand menu panel frame
  px(c, 39, 22, 18, 46, "#1a4a42");
  px(c, 40, 23, 16, 44, "#3aa88a");
  // coin slot, legs
  px(c, 4, 77, 6, 2, "#0a1a1c");
  px(c, 48, 77, 6, 2, "#0a1a1c");
}

/** the lit contents of the Projects machine: water, plants, three fish, menu panel; animated with t */
export function drawVendoProjectsLive(c: Ctx, t: number, on = 1) {
  const { x, y, w, h } = VENDO_PROJECTS.tank;
  // water gradient
  for (let j = 0; j < h; j++) {
    const k = j / h;
    const col = k < 0.35 ? "#1a6a78" : k < 0.7 ? "#14505e" : "#0e3a48";
    px(c, x, y + j, w, 1, col);
  }
  px(c, x, y, w, 2, "#5ac8d0");
  // faint caustic light
  const r = mulberry32(5);
  for (let i = 0; i < 18; i++) {
    c.globalAlpha = 0.25;
    px(c, x + Math.floor(r() * (w - 3)), y + 2 + Math.floor(r() * 14), 3, 1, "#8af0e8");
  }
  c.globalAlpha = 1;
  // gravel and plants
  px(c, x, y + h - 4, w, 4, "#2a5a44");
  for (let i = 0; i < 6; i++) {
    const gx = x + 3 + i * 5;
    const sway = Math.round(Math.sin(t * 1.4 + i) * 1);
    for (let j = 0; j < 7 + (i % 3) * 3; j++) px(c, gx + (j > 4 ? sway : 0), y + h - 5 - j, 1, 1, i % 2 ? "#6ad050" : "#c8d048");
  }
  // three fish, each on its own path and phase
  const fish: Array<[number, number, number, string, string]> = [
    [0.8, 0, 12, "#f8d048", "#c88a20"],
    [0.55, 2.1, 20, "#e8503c", "#a02a2a"],
    [0.4, 4.3, 27, "#f0a050", "#b06028"],
  ];
  fish.forEach(([sp, ph, fy, body, dark], i) => {
    const span = w - 10;
    const u = (t * sp * 0.4 + ph) % 2;
    const pos = u < 1 ? u : 2 - u;
    const dir = u < 1 ? 1 : -1;
    const fx = x + 2 + Math.round(pos * span);
    const yy = y + fy + Math.round(Math.sin(t * 0.9 + i * 2) * 1.5);
    px(c, fx, yy, 6, 3, body);
    px(c, fx + 1, yy + 2, 4, 1, dark);
    px(c, dir > 0 ? fx - 2 : fx + 6, yy, 2, 3, dark);
    px(c, dir > 0 ? fx + 4 : fx + 1, yy, 1, 1, "#05141a");
  });
  // bubbles
  for (let i = 0; i < 3; i++) {
    const by = y + h - 6 - Math.floor(((t * 6 + i * 9) % 26));
    px(c, x + 6 + i * 11, by, 1, 1, "#bff8ff");
  }
  // menu panel: mint screen with a dark disc and three price rows
  const s = VENDO_PROJECTS.screen;
  c.globalAlpha = on;
  px(c, s.x, s.y, s.w, s.h, "#5af0b0");
  c.globalAlpha = 1;
  disc(c, s.x + 7, s.y + 8, 5, "#103a30");
  px(c, s.x + 5, s.y + 7, 5, 1, "#5af0b0");
  px(c, s.x + 6, s.y + 9, 3, 1, "#5af0b0");
  for (let j = 0; j < 3; j++) {
    px(c, s.x + 2, s.y + 16 + j * 8, 8, 1, "#103a30");
    px(c, s.x + 2, s.y + 18 + j * 8, 6, 1, "#1a6a50");
    px(c, s.x + 11, s.y + 15 + j * 8, 3, 3, "#d8e048");
  }
}

/** Skills machine body: orange capsule with a porthole, keypad and stickers */
export function drawVendoSkillsBody(c: Ctx) {
  // antennas
  px(c, 8, 0, 1, 8, "#101028");
  px(c, 36, 2, 1, 7, "#101028");
  px(c, 30, 3, 6, 1, "#e83a3a");
  // capsule body: rounded top, lit left edge, shaded right
  px(c, 8, 8, 34, 4, "#e08a2a");
  px(c, 3, 12, 40, 62, "#c8681a");
  px(c, 5, 10, 36, 4, "#d87a22");
  px(c, 3, 12, 4, 62, "#f0a048");
  px(c, 38, 12, 5, 62, "#8a4412");
  px(c, 41, 12, 2, 62, "#5a2a0c");
  // body panel seams
  px(c, 22, 12, 1, 62, "#a85412");
  // porthole
  disc(c, 12, 22, 9, "#f0a048");
  disc(c, 12, 22, 8, "#8a4412");
  disc(c, 12, 22, 7, "#1e2a40");
  px(c, 8, 17, 4, 1, "#3a4a68");
  // keypad column
  px(c, 24, 24, 15, 34, "#1a1a2a");
  px(c, 25, 26, 13, 3, "#2a2a3a");
  px(c, 26, 26, 2, 2, "#e8c83a");
  px(c, 29, 26, 2, 2, "#e83a3a");
  for (let j = 0; j < 4; j++) px(c, 28, 44 + j * 4, 7, 3, "#d8d8e8");
  // coin slot and dispensing tray
  px(c, 9, 62, 12, 5, "#1a0e08");
  px(c, 9, 62, 12, 1, "#5a3a20");
  // stickers near the bottom
  const stick = ["#4a58c8", "#e83a6a", "#f0f0e8", "#38c870", "#e8d048", "#a85ad8", "#e86a2a", "#6ad8e8"];
  const r = mulberry32(17);
  for (let i = 0; i < 20; i++) px(c, 5 + Math.floor(r() * 34), 62 + Math.floor(r() * 12), 2 + Math.floor(r() * 3), 2 + Math.floor(r() * 2), stick[i % stick.length]);
  // graffiti loops up the right side
  for (let i = 0; i < 26; i++) {
    c.globalAlpha = 0.55;
    px(c, 34 + Math.round(Math.sin(i * 0.7) * 3), 18 + i * 2, 1, 1, i % 2 ? "#a85ad8" : "#e8d048");
  }
  c.globalAlpha = 1;
  // feet
  px(c, 5, 74, 6, 3, "#1a0e08");
  px(c, 34, 74, 6, 3, "#1a0e08");
}

/** the Skills screen: a small pale panel that "breathes" slowly */
export function drawVendoSkillsLive(c: Ctx, t: number, on = 1) {
  const s = VENDO_SKILLS.screen;
  px(c, s.x - 1, s.y - 1, s.w + 2, s.h + 2, "#3a2a18");
  const pulse = 0.82 + 0.18 * Math.sin(t * 1.3);
  c.globalAlpha = pulse * on;
  px(c, s.x, s.y, s.w, s.h, "#e8f0f8");
  c.globalAlpha = 1;
  for (let j = 0; j < 3; j++) px(c, s.x + 1, s.y + 2 + j * 3, s.w - 2 - (j % 2) * 3, 1, "#8aa0b8");
}
