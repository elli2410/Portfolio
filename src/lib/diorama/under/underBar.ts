/**
 * Stage 2 (revision): one cohesive bar. The aquarium is the whole back wall; shelves above it overlap its rim; the bartender stands in front of
 * the glass behind the counter; stools sit right at the counter with the hooded regular on the second; the contact comms device stands on the counter's
 * right end with the Contact terminal above it; one customer table on the right with the passed-out dweller. Simple shapes only; detail comes in stage 3.
 */
import { alphaDisc, alphaRect, disc, dot, ellipse, frame, mix, rect, text, textW, type Ctx } from "../px";
import { BAR } from "./underLayout";
import { LAYER } from "./underConfig";
import { PROPOSAL, customerWall, leftWallProps, stockShelves } from "./underProps";
import { aquariumWall } from "./underAqua";
import { bartender, dweller, regular } from "./underChars";
import { counter, counterGear, commsDevice, lamps, stool, table } from "./underFurn";
import { plant } from "./underPlant";

const CYAN = "#4ff3ff";
const SKIN = "#c8946a";
const hash = (x: number, s = 0) => { const v = Math.sin(x * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };


function shelves(c: Ctx) {
  // dark industrial back wall, then four built-in shelving units mounted on it
  const wall = BAR.shelfWall;
  rect(c, wall.x, wall.y, wall.w, wall.h, "#0b131e");
  for (let x = wall.x + 24; x < wall.x + wall.w; x += 48) { rect(c, x, wall.y, 1, wall.h, "#060b12"); rect(c, x + 1, wall.y, 1, wall.h, "#16222f"); }
  for (let i = 0; i < 70; i++) dot(c, wall.x + Math.floor(hash(i, 12) * wall.w), wall.y + Math.floor(hash(i, 13) * wall.h), hash(i, 14) > 0.5 ? "#16222f" : "#060b12");
  rect(c, wall.x, wall.y, wall.w, 1, "#26364e"); rect(c, wall.x, wall.y + wall.h, wall.w, 1, "#05080e");
  const top = 41, bot = 81;
  for (const [x0, x1] of BAR.shelfUnits) {
    const w = x1 - x0;
    rect(c, x0 + 2, top + 4, w - 4, bot - top - 6, "#0a111c");                                                                        // backing panel
    for (let x = x0 + 5; x < x1 - 3; x += 6) rect(c, x, top + 4, 1, bot - top - 6, "#0e1826");
    for (let j = 0; j < 4; j++) alphaRect(c, x0 + 2, top + 4 + j, w - 4, 1, "#02050a", 0.5 - j * 0.12);                              // shadow under the header
    rect(c, x0, top, 3, bot - top, "#2a3a50"); rect(c, x0, top, 1, bot - top, "#4a6082"); rect(c, x1 - 3, top, 3, bot - top, "#1a2434"); rect(c, x1 - 1, top, 1, bot - top, "#0e1826");   // side panels
    rect(c, x0 - 1, top, w + 2, 4, "#2e405a"); rect(c, x0 - 1, top, w + 2, 1, "#6a8aa4"); rect(c, x0 - 1, top + 3, w + 2, 1, "#0a1018");                                        // header board
    if (w > 70) rect(c, Math.round((x0 + x1) / 2) - 1, top + 4, 2, bot - top - 8, "#2a3a50");                                       // divider into two compartments
    for (const by of [57, 77]) {
      rect(c, x0, by, w, by === 57 ? 3 : 4, "#3a4e6c"); rect(c, x0, by, w, 1, "#7a9ab8"); rect(c, x0, by + (by === 57 ? 2 : 3), w, 1, "#10182a");   // shelf boards with a lit front edge
    }
    for (const bx of [x0 + 4, x1 - 6]) rect(c, bx, 60, 2, 3, "#1a2434");                                                              // brackets under the upper board
  }
  stockShelves(c);
}

function shadows(c: Ctx) {
  const sh = "#02081a";
  for (let j = 0; j < 20; j++) alphaRect(c, BAR.counter.x - 2, 232 + j, BAR.counter.w + 4, 1, sh, 0.55 * (1 - j / 20));          // the counter's shadow on the floor
  const foot = (x: number, y: number, w: number) => { for (let j = 0; j < 5; j++) alphaRect(c, x - w - 3 + j * 2, y - 2 + j, (w + 3 - j * 2) * 2, 1, sh, 0.6 - j * 0.09); };
  for (const x of BAR.stools) { foot(x, BAR.footY, 12); foot(x - 6, BAR.footY - 3, 6); foot(x + 6, BAR.footY - 3, 6); }          // stool base plus boots
  foot(BAR.dwellerStool, BAR.table.foot, 12); foot(BAR.table.cx, BAR.table.foot, 18); foot(BAR.table.cx - 14, BAR.table.foot - 1, 5); foot(BAR.table.cx + 14, BAR.table.foot - 1, 5);
  foot(523, 212, 22);                                                                                                           // jukebox
  for (let j = 0; j < 12; j++) alphaRect(c, 80, 24 + j, 346, 1, sh, 0.25 * (1 - j / 12));                                       // under the beam
}
function fixtures(c: Ctx) {
  rect(c, 447, 46, 2, 66, "#2a3a50"); rect(c, 447, 46, 1, 66, "#4a6082"); for (const y of [56, 84]) rect(c, 445, y, 6, 2, "#3a4e6c");
  rect(c, 442, 112, 10, 8, "#1a2434"); rect(c, 442, 112, 10, 1, "#4a6082"); rect(c, 444, 115, 6, 3, "#0c1422"); dot(c, 445, 116, "#4ff3ff");
  rect(c, 452, 48, 96, 3, "#26364e"); rect(c, 452, 48, 96, 1, "#46607a"); for (const x of [470, 500, 530]) { rect(c, x, 44, 2, 4, "#3a4e6c"); rect(c, x - 1, 51, 4, 1, "#3a4e6c"); }
}
/** post-grade floor light: aquarium reflections, amber pools under pendants, restrained neon by the jukebox, damp patches */
function floorFx(c: Ctx) {
  const a = BAR.aquarium;
  for (let k = 0; k < 28; k++) { const x = a.x + 8 + Math.floor(hash(k, 61) * (a.w - 16)), y = 250 + Math.floor(hash(k, 62) * 40), w = 3 + Math.floor(hash(k, 63) * 9); alphaRect(c, x, y, w, 1, k % 3 ? "#2a8ac0" : "#4fd8ff", 0.1 + 0.1 * (1 - (y - 250) / 40)); }
  for (const px of BAR.pendants) for (let j = 0; j < 14; j++) { const w = 34 - j * 2; alphaRect(c, px - w / 2, 246 + j * 3, w, 2, "#ffa030", 0.06 * (1 - j / 14)); }
  for (let j = 0; j < 30; j++) alphaRect(c, 536 - j, 270 + (j % 5), 2 + (j % 3), 1, "#ff3aa0", 0.05 * (1 - j / 30));
  for (const [x, y, w, col] of [[184, 262, 26, "#4fd8ff"], [330, 270, 22, "#ffa030"], [420, 256, 30, "#4fd8ff"], [480, 276, 20, "#8ab0ff"]] as const) {
    alphaRect(c, x, y, w, 3, "#050a14", 0.5); alphaRect(c, x + 1, y, w - 2, 1, col, 0.3); alphaRect(c, x + 3, y + 1, w - 8, 1, col, 0.14);
    dot(c, x + 4, y + 1, "#ffffff"); alphaRect(c, x + w / 2, y + 3, 5, 1, col, 0.15);
  }
}
/** light effects applied after the room is blue-graded: cyan bounce on the counter, floor reflections, rim lights on the people and stools */
export function drawLightFx(c: Ctx) {
  { // the passed-out customer: cool rim light from the tank and jukebox along the beanie, the curve of the back and the cheek
    const sx = BAR.dwellerStool;
    alphaRect(c, sx + 31, 198, 10, 1, "#9ae8ff", 0.5); alphaRect(c, sx + 44, 204, 1, 8, CYAN, 0.32);
    for (let x = sx + 11; x <= sx + 27; x++) { const k = (x - (sx + 19)) / 8.6; if (Math.abs(k) < 1) alphaRect(c, x, Math.round(212 - 7.6 * Math.sqrt(1 - k * k)), 1, 1, "#9ae8ff", 0.4); }
  }
  floorFx(c);
  const a = BAR.aquarium, ct = BAR.counter;
  const gx0 = BAR.stools[BAR.regularStool] - 15, gx1 = BAR.stools[BAR.regularStool] + 18;            // the regular sits in front of this stretch of the counter top
  const strip = (y: number, h: number, col: string, a: number) => { alphaRect(c, ct.x - 3, y, gx0 - ct.x + 3, h, col, a); alphaRect(c, gx1, y, ct.x + ct.w + 3 - gx1, h, col, a); };
  strip(ct.y, 1, "#bff4ff", 0.7); strip(ct.y + 1, 2, CYAN, 0.3); strip(ct.y + 3, 3, "#6ad8ff", 0.14);
  for (let i = 0; i < 9; i++) { const sx = ct.x + 8 + i * 37; if (sx + 14 < gx0 || sx > gx1) alphaRect(c, sx, ct.y, 14, 1, "#ffffff", 0.35); }
  strip(ct.y + 7, 1, CYAN, 0.22);
  for (let x = a.x + 4; x < a.x + a.w - 4; x += 3) {
    const n = hash(x, 21), len = 12 + Math.floor(n * 40);
    for (let j = 0; j < len; j++) alphaRect(c, x, 246 + j, 1, 1, CYAN, 0.12 * (1 - j / len) * (0.55 + 0.45 * Math.sin(x * 0.31 + j * 0.6)));
  }
  for (let i = 0; i < 40; i++) alphaRect(c, a.x + 6 + Math.floor(hash(i, 22) * (a.w - 12)), 248 + Math.floor(hash(i, 23) * 40), 2 + (i % 3), 1, "#9ae8ff", 0.2);   // ripples
  for (let y = 100; y < 198; y += 2) for (let x = 452; x < 470; x++) if (hash(x * 3 + y, 24) > 0.8) alphaRect(c, x, y, 1, 1, "#6ad8ff", 0.16 * (1 - (x - 452) / 18));       // light on the brick beside the aquarium
  const rx = BAR.stools[BAR.regularStool];
  for (const x of BAR.stools) if (x !== rx) alphaRect(c, x - 8, BAR.stoolSeat - 1, 16, 1, CYAN, 0.5);
  alphaRect(c, BAR.table.cx - 22, BAR.table.top, 44, 1, "#9ae8ff", 0.45);
}

/** the aquarium dims softly behind the bartender so he reads against it, without making the tank less luminous elsewhere */
function bartenderHalo(c: Ctx) {
  const cx = BAR.bartender.x + 19;
  for (let i = 0; i < 5; i++) alphaDisc(c, cx, 140, 34 - i * 5, "#05204a", 0.08);
}
/** ties the stools to the counter: each throws a soft shadow onto the counter face, and the counter's base sits in a darker toe-kick */
function stoolShade(c: Ctx) {
  const sh = "#02081a", ct = BAR.counter;
  for (let j = 0; j < 10; j++) alphaRect(c, ct.x, 222 + j, ct.w, 1, sh, 0.05 + j * 0.045);
  for (const x of BAR.stools) for (let y = BAR.stoolSeat + 4; y < 224; y++) {
    const t = (y - BAR.stoolSeat) / (224 - BAR.stoolSeat), a = 0.26 * (1 - t * 0.55);
    alphaRect(c, x - 8, y, 17, 1, sh, a); alphaRect(c, x - 10, y, 2, 1, sh, a * 0.45); alphaRect(c, x + 9, y, 2, 1, sh, a * 0.45);
  }
}
/** characters: true = all, false = none, or choose which are baked into the still (the bartender and regular are animated live, so the still leaves them out) */
export type Cast = { bartender?: boolean; regular?: boolean; dweller?: boolean };
export function drawBar(c: Ctx, withAquarium = true, characters: boolean | Cast = true) {
  const ch: Cast = typeof characters === "boolean" ? { bartender: characters, regular: characters, dweller: characters } : characters;
  shadows(c);
  if (withAquarium) { aquariumWall(c); bartenderHalo(c); }
  shelves(c); fixtures(c); customerWall(c); leftWallProps(c);
  if (ch.bartender) bartender(c);
  counter(c); counterGear(c); commsDevice(c); stoolShade(c);
  for (const x of BAR.stools) stool(c, x);
  if (ch.regular) regular(c);
  plant(c);
  table(c); if (ch.dweller) dweller(c);
  lamps(c);
}

/** review overlay: labelled boxes for every element and the interactive areas */
export function drawGuides(c: Ctx, proposal = true) {
  const box = (x: number, y: number, w: number, h: number, label: string, col = "#ffe45a", dy = -7) => {
    c.save(); c.globalAlpha = 0.9; frame(c, x, y, w, h, col);
    if (label) { const lw = textW(label) + 3; rect(c, x, y + dy, lw, 7, "#05060c"); text(c, x + 2, y + dy + 1, label, col); }
    c.restore();
  };
  const a = BAR.aquarium;
  box(a.x, a.y, a.w, a.h, "AQUARIUM WALL", "#7ad8ff", 90);
  box(BAR.shelfWall.x, BAR.shelfWall.y, BAR.shelfWall.w, BAR.shelfWall.h, "SHELF WALL + SHELVES", "#ffe45a", -7);
  box(BAR.leftWall.x, BAR.leftWall.y + 110, BAR.leftWall.w, 66, "WALL", "#9ab0c8", -7);
  box(BAR.customerWall.x, BAR.customerWall.y + 40, BAR.customerWall.w, 100, "CUSTOMER WALL", "#9ab0c8", -7);
  box(BAR.bartender.x, BAR.bartender.y, BAR.bartender.w, BAR.bartender.h, "ABOUT ME", "#ff86e8", 60);
  box(BAR.counter.x, BAR.counter.y, BAR.counter.w, BAR.counter.h, "COUNTER", "#ffe45a", 46);
  box(BAR.comms.x, BAR.comms.y, BAR.comms.w, BAR.comms.h, "CONTACT DEVICE", "#ff86e8", -7);
  c.save(); c.setLineDash([2, 2]); box(BAR.terminal.x, BAR.terminal.y, BAR.terminal.w, BAR.terminal.h, "TERMINAL", "#4ff3ff"); c.restore();
  for (const x of BAR.pendants) box(x - 8, BAR.bulbY - 13, 17, 16, "", "#ffb347");
  text(c, BAR.pendants[0] - 14, BAR.bulbY + 6, "PENDANTS", "#ffb347");
  box(BAR.stools[0] - 10, BAR.stoolSeat, BAR.stools[4] - BAR.stools[0] + 20, BAR.footY - BAR.stoolSeat + 2, "STOOLS", "#ffe45a", BAR.footY - BAR.stoolSeat + 3);
  const rs = BAR.stools[BAR.regularStool];
  box(rs - 26, 128, 54, 116, "REGULAR", "#ff9a3a", -7);
  box(BAR.zzz.x, BAR.zzz.y, BAR.zzz.w, BAR.zzz.h, "ZZZ", "#7ad8ff", -7);
  box(BAR.dwellerStool - 10, BAR.table.top - 14, BAR.table.cx + BAR.table.w / 2 - BAR.dwellerStool + 12, 54, "TABLE: PASSED OUT", "#ffe45a", -7);
  if (proposal) {
    box(PROPOSAL.jukebox.x, PROPOSAL.jukebox.y, PROPOSAL.jukebox.w, PROPOSAL.jukebox.h, "JUKEBOX", "#4ff3ff", -7);
    box(PROPOSAL.posters.x, PROPOSAL.posters.y, PROPOSAL.posters.w, PROPOSAL.posters.h, "POSTERS", "#ffe45a", -7);
    box(PROPOSAL.neon.x, PROPOSAL.neon.y, PROPOSAL.neon.w, PROPOSAL.neon.h, "NEON", "#ff6ad8", 28);
  }
  for (const x of [58, 432]) box(x - 6, LAYER.soffit + 6, 24, LAYER.backFloor - LAYER.soffit - 6, x < 100 ? "PILASTER" : "", "#5a8aff", 30);
}
