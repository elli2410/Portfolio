/**
 * Live motion for the bar, composited over the static still:
 *  - the bartender's idle (breathing, a slow head sway) and the regular's drinking loop are pre-rendered into small frame canvases
 *    (a handful of quantised poses each) and blitted; frames are already occluded by the counter and its gear, so z-order matches the still;
 *  - the sleeper's floating Zzz, floor shimmer and other ambient light are drawn live (a few alpha rects).
 * Every loop is a pure function of time with a fixed period, so it repeats seamlessly.
 */
import { alphaRect, dot, type Ctx } from "../px";
import { BAR } from "./underLayout";
import { bartender, regular, type BartenderPose, type RegularPose } from "./underChars";
import { counter, counterGear, commsDevice } from "./underFurn";
import { aquariumAmbience, aquariumLive } from "./underAqua";

const CYAN = "#4ff3ff";
const hash = (x: number, s = 0) => { const v = Math.sin(x * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (u: number) => u * u * (3 - 2 * u);
const seg = (t: number, a: number, b: number) => smooth(clamp01((t - a) / (b - a)));
const TAU = Math.PI * 2;

type Region = { x: number; y: number; w: number; h: number };
type Frame = { cv: HTMLCanvasElement; r: Region };

const BR: Region = { x: BAR.bartender.x + 19 - 32, y: 100, w: 64, h: 80 };
const RG: Region = { x: BAR.stools[BAR.regularStool] - 32, y: 126, w: 64, h: 112 };

let frontMask: HTMLCanvasElement | null = null;
/** everything drawn after the bartender in the still (the counter, its gear, the comms device): its opaque pixels hide his lower body */
function front(): HTMLCanvasElement {
  if (frontMask) return frontMask;
  const cv = document.createElement("canvas"); cv.width = BR.w; cv.height = BR.h;
  const g = cv.getContext("2d")!; g.imageSmoothingEnabled = false; g.translate(-BR.x, -BR.y);
  counter(g); counterGear(g); commsDevice(g);
  return (frontMask = cv);
}
function canvasFor(r: Region) {
  const cv = document.createElement("canvas"); cv.width = r.w; cv.height = r.h;
  const g = cv.getContext("2d")!; g.imageSmoothingEnabled = false; g.translate(-r.x, -r.y);
  return { cv, g };
}
/** run draw() with the lines in rim() clipped to the sprite's own pixels (source-atop), so the cool tank light follows the moving figure */
function withRim(g: Ctx, draw: () => void, rim: () => void) {
  draw();
  g.save(); g.globalCompositeOperation = "source-atop"; rim(); g.restore();
}

const bFrames = new Map<string, Frame>();
function bartenderFrame(pose: BartenderPose): Frame {
  const key = `${pose.lift}|${pose.hx}`;
  let f = bFrames.get(key); if (f) return f;
  const { cv, g } = canvasFor(BR), bx = BAR.bartender.x + 19;
  withRim(g, () => bartender(g, pose), () => { const y = 137 - Math.round(pose.lift ?? 0); alphaRect(g, bx - 12, y, 6, 1, "#9ae8ff", 0.3); alphaRect(g, bx + 6, y, 6, 1, "#9ae8ff", 0.26); });
  const k = cv.getContext("2d")!; k.save(); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = "destination-out"; k.drawImage(front(), 0, 0); k.restore();
  f = { cv, r: BR }; bFrames.set(key, f); return f;
}
const rFrames = new Map<string, Frame>();
function regularFrame(pose: RegularPose): Frame {
  const key = `${pose.p}|${pose.tilt}`;
  let f = rFrames.get(key); if (f) return f;
  const { cv, g } = canvasFor(RG), rx = BAR.stools[BAR.regularStool], hd = pose.tilt ?? 0;
  withRim(g, () => regular(g, pose), () => {
    alphaRect(g, rx - 4, 133 - hd, 7, 1, "#bff4ff", 0.6); alphaRect(g, rx - 9, 138 - hd, 3, 1, CYAN, 0.4); alphaRect(g, rx + 6, 138 - hd, 3, 1, CYAN, 0.35);
    for (let y = 140; y <= 154; y++) { alphaRect(g, rx - 11, y - hd, 1, 1, CYAN, 0.4); alphaRect(g, rx + 11, y - hd, 1, 1, CYAN, 0.32); }
    alphaRect(g, rx - 12, 157, 24, 1, "#8ae8ff", 0.4); alphaRect(g, rx - 17, 166, 1, 10, CYAN, 0.28); alphaRect(g, rx + 16, 166, 1, 10, CYAN, 0.24);
  });
  f = { cv, r: RG }; rFrames.set(key, f); return f;
}

/* ---- timelines (seconds) */
export const BARTENDER_PERIOD = 4.8 * 29;                     // breathing 4.8 s and head sway 29 s only realign every 139 s
export function bartenderPose(t: number): BartenderPose {
  const breath = 0.5 - 0.5 * Math.cos(TAU * t / 4.8);
  return { lift: Math.round(breath * 4) / 4, hx: Math.round(0.9 * Math.sin(TAU * t / 29)) };
}
/** two sips per 21 s loop: a quick one, then a long one with the head tipped back */
export const REGULAR_PERIOD = 21;
export function regularPose(t: number): RegularPose {
  const tt = ((t % REGULAR_PERIOD) + REGULAR_PERIOD) % REGULAR_PERIOD;
  const p = seg(tt, 3, 4.3) - seg(tt, 5.6, 6.9) + seg(tt, 13, 14.5) - seg(tt, 17.2, 18.7);
  return { p: Math.round(clamp01(p) * 8) / 8, tilt: p > 0.95 ? 1 : 0 };
}

function blit(c: Ctx, f: Frame) { c.drawImage(f.cv, f.r.x, f.r.y); }

/* ---- the sleeper's Zzz: three letters float up and to the left, over the dark brick (the jukebox screen is too busy behind them), grow, fade, and repeat */
const ZP = 4.4;
function zGlyph(c: Ctx, x: number, y: number, s: number, col: string, a: number) {
  const draw = (ox: number, oy: number, colr: string, al: number) => {
    alphaRect(c, x + ox, y + oy, s, 1, colr, al); alphaRect(c, x + ox, y + oy + s - 1, s, 1, colr, al);
    for (let i = 1; i < s - 1; i++) alphaRect(c, x + ox + (s - 1 - i), y + oy + i, 1, 1, colr, al);
  };
  draw(1, 1, "#04163a", a * 0.55); draw(0, 0, col, a);
}
function zzz(c: Ctx, t: number) {
  for (let i = 0; i < 3; i++) {
    const u = (((t / ZP) + i / 3) % 1 + 1) % 1;
    const s = u < 0.34 ? 4 : u < 0.68 ? 5 : 6;
    const a = Math.min(1, u * 5) * Math.min(1, (1 - u) * 2.4) * 0.95;
    if (a < 0.05) continue;
    zGlyph(c, Math.round(BAR.dwellerStool + 33 - 9 * u + Math.sin(u * TAU + i * 2) * 1.6), Math.round(188 - 30 * u), s, "#b4f4ff", a);
  }
}

/* ---- restrained ambient light: a few cyan glints on the floor that breathe, nothing flashes */
function floorShimmer(c: Ctx, t: number) {
  const a = BAR.aquarium;
  for (let k = 0; k < 14; k++) {
    const x = a.x + 12 + Math.floor(hash(k, 71) * (a.w - 24)), y = 250 + Math.floor(hash(k, 72) * 40), w = 3 + Math.floor(hash(k, 73) * 8);
    const al = 0.16 * (0.5 + 0.5 * Math.sin(TAU * t / (5 + hash(k, 74) * 6) + k * 2.1));
    if (al > 0.02) alphaRect(c, x, y, w, 1, k % 3 ? "#4fd8ff" : "#9ae8ff", al);
  }
}

/** everything that moves, drawn over the still and before the room's darkness overlay (so it dims with the room) */
/* ---- the Contact comms device: wakes up (brighter screen, a faint holo beam rising from it) while the Contact panel is open ---- */
const COMMS_MS = { on: 380, off: 320 };
let cState = { target: 0, from: 0, at: 0 };
function commsAmount(): number {
  const ms = cState.target ? COMMS_MS.on : COMMS_MS.off;
  const u = clamp01((performance.now() - cState.at) / ms);
  return cState.from + (cState.target - cState.from) * smooth(u);
}
/** wake (true) or idle (false) the comms device; continues from wherever it currently is */
export function setCommsActive(on: boolean) {
  const target = on ? 1 : 0;
  if (target === cState.target) return;
  cState = { target, from: commsAmount(), at: performance.now() };
}
function commsGlow(c: Ctx, amt: number, t: number) {
  const d = BAR.comms, x = d.x + 2, y = 175;
  // idle: the amber antenna tip breathes slowly
  const tip = 0.5 + 0.5 * Math.sin(t * 1.7);
  alphaRect(c, x + 19, y - 28, 3, 3, "#ffb347", 0.1 + 0.12 * tip);
  if (amt < 0.03) return;
  // screen lit up
  alphaRect(c, x + 4, y - 12, 10, 6, CYAN, 0.22 * amt);
  alphaRect(c, x + 3, y - 13, 12, 8, CYAN, 0.08 * amt);
  // a faint holo beam rising from the top of the unit (the panel above grows out of it)
  const cx = x + 10, top = y - 15;
  for (let k = 0; k < 22; k++) {
    const half = 3 + Math.floor(k * 0.55), a = 0.2 * amt * (1 - k / 22);
    if (k % 2 === 0) alphaRect(c, cx - half, top - k, half * 2 + 1, 1, CYAN, a);
    alphaRect(c, cx - half, top - k, 1, 1, "#bff4ff", a * 1.4); alphaRect(c, cx + half, top - k, 1, 1, "#bff4ff", a * 1.4);
  }
}

export function drawAnim(c: Ctx, t: number) {
  aquariumLive(c, t);
  aquariumAmbience(c, t);
  blit(c, bartenderFrame(bartenderPose(t)));
  blit(c, regularFrame(regularPose(t)));
  zzz(c, t);
  floorShimmer(c, t);
  commsGlow(c, commsAmount(), t);
}
