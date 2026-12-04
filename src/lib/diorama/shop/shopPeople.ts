/**
 * Two pedestrians for the upper street, composited over the finished shop in the live scene (the shop art itself is untouched):
 *  - a walker who strolls along the pavement in front of the shop on a foot-locked 12-frame walk cycle, pausing at each end;
 *  - a smoker who stands against the dark wall at the right with a slow smoking loop: a lazy drag, an exhale, a lit ember and a thin wisp of smoke.
 * Both are drawn from a small skeleton (two-bone legs and arms solved with IK, tapered limbs, a shaped torso) and painted with the
 * bar characters' mask toolkit, then pre-rendered into cached frames and blitted. Faceless like the bar's cast.
 */
import { alphaRect, dot, mix, rect, type Ctx } from "../px";
import { mAdd, mCap, mEll, mPoly, mSub, paint, creases } from "../under/underShapes";

const G = 299;                                   // pavement line (the vending machines stand on it too)
export const WALK = { x0: 268, x1: 398, speed: 24, pause: 2.4 };
export const SMOKER = { x: 517 };
/** world-space boxes the people can occupy (for overlap checks against hit areas) */
export const PEOPLE_BOXES = [
  { id: "walker", x: WALK.x0 - 12, y: G - 56, w: WALK.x1 - WALK.x0 + 26, h: 56 },
  { id: "smoker", x: SMOKER.x - 14, y: G - 56, w: 30, h: 56 },
];

type V = [number, number];
const smooth = (u: number) => u * u * (3 - 2 * u);
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const seg = (t: number, a: number, b: number) => smooth(clamp01((t - a) / (b - a)));
const dk = (c: string, k = 0.34) => mix(c, "#050b16", k);

/** two-bone IK in y-up space: returns the middle joint and the (possibly clamped) end point; bend = +1 puts the joint counter-clockwise of the chain */
function ik(h: V, a: V, l1: number, l2: number, bend: 1 | -1): { mid: V; end: V } {
  let dx = a[0] - h[0], dy = a[1] - h[1];
  let d = Math.hypot(dx, dy);
  const m = l1 + l2 - 0.05;
  if (d > m) { const k = m / d; dx *= k; dy *= k; d = m; }
  if (d < 0.8) d = 0.8;
  const cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const al = Math.acos(Math.max(-1, Math.min(1, cosA)));
  const ang = Math.atan2(dy, dx) + bend * al;
  return { mid: [h[0] + Math.cos(ang) * l1, h[1] + Math.sin(ang) * l1], end: [h[0] + dx, h[1] + dy] };
}

type Pal = {
  skin: [string, string, string]; hair: [string, string, string];
  top: [string, string, string, string]; trim?: string; pants: [string, string, string]; shoe: [string, string, string]; sole: string;
};

type Rig = {
  ox: number; oy: number;                         // canvas position of the pavement point under the hips
  hipUp: number; lean: number;                    // hip height and forward lean of the shoulders
  ankles: [V, V];                                 // [far, near] ankle targets (y-up, relative to ox/oy)
  hands: [V, V];                                  // [far, near] hand targets relative to each shoulder
  jacketHem: number; jacketFlare: number;
  head: { dx: number; dy: number; tilt: number };
  hairStyle: "pony" | "swept";
  breath: number;
  kneeBend: [1 | -1, 1 | -1];
};

function cap(c: Ctx, ox: number, oy: number, a: V, b: V, r0: number, r1: number, base: string, hi: string, lo: string) {
  paint(c, mCap(ox + a[0], oy - a[1], ox + b[0], oy - b[1], r0, r1), base, hi, lo);
}

function leg(c: Ctx, r: Rig, hip: V, ankle: V, far: boolean, pal: Pal, bend: 1 | -1) {
  const { mid, end } = ik(hip, ankle, 11.5, 11.2, bend);
  const [pb, ph, pl] = far ? pal.pants.map((x) => dk(x)) : pal.pants;
  cap(c, r.ox, r.oy, hip, mid, 3.3, 2.5, pb, ph, pl);
  cap(c, r.ox, r.oy, mid, end, 2.4, 1.7, pb, ph, pl);
  // a knee highlight where the cloth stretches
  if (!far) dot(c, Math.round(r.ox + mid[0] + 0.5), Math.round(r.oy - mid[1] - 0.5), ph);
  // shoe: low profile pointing forward, with a sole
  const sb = far ? pal.shoe.map((x) => dk(x)) : pal.shoe;
  const shoe = mPoly([[r.ox + end[0] - 2.6, r.oy - end[1] - 2.2], [r.ox + end[0] + 1.6, r.oy - end[1] - 2.6], [r.ox + end[0] + 4.6, r.oy - end[1] + 0.2], [r.ox + end[0] + 4.8, r.oy - end[1] + 2.4], [r.ox + end[0] - 2.8, r.oy - end[1] + 2.4]]);
  paint(c, shoe, sb[0], sb[1], sb[2]);
  const soleY = Math.round(r.oy - end[1] + 2);
  rect(c, Math.round(r.ox + end[0] - 3), soleY, 8, 1, far ? dk(pal.sole) : pal.sole);
}

function arm(c: Ctx, r: Rig, sh: V, hand: V, far: boolean, pal: Pal, bend: 1 | -1 = -1) {
  const { mid, end } = ik(sh, [sh[0] + hand[0], sh[1] + hand[1]], 8.8, 8.2, bend);
  const [tb, th, tl] = far ? pal.top.slice(0, 3).map((x) => dk(x)) : pal.top;
  cap(c, r.ox, r.oy, sh, mid, 2.5, 2.1, tb, th, tl);
  cap(c, r.ox, r.oy, mid, end, 2.1, 1.7, tb, th, tl);
  // cuff and hand
  const cuff = mCap(r.ox + end[0] - (end[0] - mid[0]) * 0.16, r.oy - end[1] + (end[1] - mid[1]) * 0.16, r.ox + end[0], r.oy - end[1], 1.9, 1.8);
  paint(c, cuff, dk(tb, far ? 0.1 : 0), th, tl);
  paint(c, mEll(r.ox + end[0] + (end[0] - mid[0]) * 0.1, r.oy - end[1] + 0.4, 1.7, 1.8), far ? dk(pal.skin[0]) : pal.skin[0], pal.skin[1], pal.skin[2]);
  return end;
}

function torso(c: Ctx, r: Rig, pal: Pal) {
  const L = r.lean, b = r.breath, hem = r.jacketHem, fl = r.jacketFlare;
  const P = (u: number, v: number): V => [r.ox + u, r.oy - v];
  const pts: V[] = [
    P(-1.7 + L, 44 + b), P(-3.3 + L, 41.8 + b), P(-4.0 + L * 0.7, 37 + b * 0.6), P(-3.4 + L * 0.35, 31), P(-3.8, 25.5), P(-4.2 - fl, hem),
    P(4.0 + fl, hem), P(3.5, 25.5), P(2.6 + L * 0.3, 31), P(4.0 + L * 0.7, 37.5 + b * 0.6), P(3.2 + L, 41.8 + b), P(1.5 + L, 44 + b),
  ];
  const body = mPoly(pts);
  paint(c, body, pal.top[0], pal.top[1], pal.top[2], pal.top[3]);
  // folds that follow the body: from the chest across the waist, and a back crease
  creases(c, body, [P(3.4 + L * 0.7, 36), P(0.5, 31), P(-2.6, 29.5)], pal.top[2]);
  creases(c, body, [P(-3.2 + L * 0.5, 40), P(-2.8, 33)], pal.top[3]);
  // front opening / zip line and a lit chest edge
  creases(c, body, [P(2.2 + L * 0.6, 42), P(2.0, hem + 1)], dk(pal.top[2], 0.2));
  // hem band
  rect(c, Math.round(r.ox - 4.2 - fl), Math.round(r.oy - hem) - 1, Math.round(8.4 + 2 * fl), 1, pal.top[2]);
  if (pal.trim) { creases(c, body, [P(-4.0 + L * 0.5, hem + 2.5), P(4.0, hem + 2.5)], pal.trim); }
  return body;
}

function head(c: Ctx, r: Rig, pal: Pal) {
  const L = r.lean, hx = L + 1.1 + r.head.dx, hy = 49.4 + r.head.dy + r.breath;
  const O = (u: number, v: number): V => [r.ox + u, r.oy - v];
  // neck
  cap(c, r.ox, r.oy, [L + 0.2, 43.2 + r.breath], [hx - 0.4, hy - 3.2], 1.9, 1.7, pal.skin[2], pal.skin[2], pal.skin[2]);
  const skull = mEll(r.ox + hx, r.oy - hy, 3.8, 4.5);
  paint(c, skull, pal.skin[0], pal.skin[1], pal.skin[2]);
  // nose and jaw
  dot(c, Math.round(r.ox + hx + 4), Math.round(r.oy - hy + 0.6), pal.skin[1]);
  dot(c, Math.round(r.ox + hx + 3), Math.round(r.oy - hy + 2.8), pal.skin[2]);
  // ear
  dot(c, Math.round(r.ox + hx - 0.8), Math.round(r.oy - hy + 0.6), pal.skin[2]); dot(c, Math.round(r.ox + hx - 0.8), Math.round(r.oy - hy + 1.6), pal.skin[2]);
  // hair
  const face = mPoly([O(hx + 0.6, hy + 2.2 - r.head.tilt * 0.2), O(hx + 9, hy + 2.2 - r.head.tilt * 0.2), O(hx + 9, hy - 9), O(hx - 0.4, hy - 9), O(hx - 0.4, hy - 1.5)]);
  const cap0 = mEll(r.ox + hx - 0.5, r.oy - hy - 1.1, 4.5, 4.6);
  let h = mSub(cap0, face);
  if (r.hairStyle === "pony") {
    h = mAdd(h, mCap(r.ox + hx - 3.3, r.oy - hy - 0.5, r.ox + hx - 4.6, r.oy - hy + 3.8, 1.9, 1.4));
    h = mAdd(h, mCap(r.ox + hx - 4.4, r.oy - hy + 3.6, r.ox + hx - 5.4 - r.head.tilt, r.oy - hy + 8.4, 1.5, 0.9));   // the ponytail
    paint(c, h, pal.hair[0], pal.hair[1], pal.hair[2]);
    creases(c, h, [O(hx - 2.4, hy + 3.4), O(hx + 2.6, hy + 2.0)], pal.hair[2]);
  } else {
    h = mAdd(h, mCap(r.ox + hx - 3.4, r.oy - hy - 0.2, r.ox + hx - 3.6, r.oy - hy + 2.6, 1.5, 1.2));
    paint(c, h, pal.hair[0], pal.hair[1], pal.hair[2]);
    creases(c, h, [O(hx - 2.2, hy + 3.2), O(hx + 2.8, hy + 2.3)], pal.hair[2]);
    creases(c, h, [O(hx - 3, hy + 1.2), O(hx - 0.5, hy + 3.6)], pal.hair[1]);
  }
}

/* ---------------------------------------------------------------- the walker */

const WALKER: Pal = {
  skin: ["#c58c66", "#dba67e", "#946446"], hair: ["#241c1e", "#43342f", "#130e0f"],
  top: ["#3b6a8c", "#5b91b4", "#254761", "#31607f"], trim: "#4ff3ff",
  pants: ["#262a34", "#3a4254", "#141720"], shoe: ["#dce4ec", "#ffffff", "#8896a6"], sole: "#3a4658",
};
const WSTEP = 26;                                // distance covered by one full walk cycle (two steps): keeps the feet planted on the ground
const NW = 12;

function walkerFrame(c: Ctx, k: number, ox: number, oy: number) {
  const u = k < 0 ? 0 : k / NW;
  const stand = k < 0;
  const S = 6.4, bob = stand ? 0 : (1 + Math.cos(u * 4 * Math.PI)) / 2;
  const hipUp = 24.2 - bob * 1.1;
  const ank = (v: number): V => {
    v = ((v % 1) + 1) % 1;
    if (stand) return [v < 0.5 ? 1.2 : -1.2, 3.2];
    if (v < 0.5) return [S * (1 - 4 * v), 3.2];
    const w = (v - 0.5) * 2; return [S * (-1 + 2 * w), 3.2 + 4.2 * Math.sin(w * Math.PI)];
  };
  const lean = 1.1;
  const rig: Rig = {
    ox, oy, hipUp, lean, ankles: [ank(u + 0.5), ank(u)], hands: [[0, 0], [0, 0]], jacketHem: 23.2, jacketFlare: 0.3,
    head: { dx: 0, dy: 0, tilt: stand ? 0 : Math.sin(u * 4 * Math.PI) * 0.6 }, hairStyle: "pony", breath: 0, kneeBend: [1, 1],
  };
  const th = stand ? 0 : -26 * Math.cos(u * 2 * Math.PI);                  // near arm swings opposite to the near leg
  const swing = (deg: number, near: boolean): V => {
    const a = (deg * Math.PI) / 180, d = 14.2 - Math.max(0, deg) * 0.12;
    return [Math.sin(a) * d + (near ? 0 : 0), -Math.cos(a) * d];
  };
  const hipF: V = [-0.4, hipUp], hipN: V = [0.6, hipUp];
  const shF: V = [lean - 0.2, 40.6], shN: V = [lean + 0.1, 40.8];
  // far side first
  arm(c, rig, shF, swing(-th, false), true, WALKER);
  leg(c, rig, hipF, rig.ankles[0], true, WALKER, 1);
  leg(c, rig, hipN, rig.ankles[1], false, WALKER, 1);
  torso(c, rig, WALKER);
  // messenger bag: strap across the chest and a small satchel at the hip that swings with the stride
  const px = (u2: number, v: number): V => [ox + u2, oy - v];
  const strap = mCap(px(-3.4 + lean * 0.6, 41)[0], px(0, 41)[1], px(3.2, 27)[0], px(0, 27)[1], 0.9, 0.9);
  paint(c, strap, "#7a5a30", "#a88050", "#4a3820");
  const sw = stand ? 0 : Math.round(Math.sin(u * 2 * Math.PI) * 1);
  const bag = mPoly([px(-6.2 + sw, 29), px(0.2 + sw, 29), px(0.2 + sw * 0.5, 21.4), px(-6.2 + sw * 0.5, 21.4)]);
  paint(c, bag, "#8c6a3a", "#c89a52", "#54401f");
  rect(c, Math.round(ox - 6 + sw), Math.round(oy - 28), 6, 2, "#c89a52"); dot(c, Math.round(ox - 3 + sw), Math.round(oy - 26), "#ffb347");
  arm(c, rig, shN, swing(th, true), false, WALKER);
  head(c, rig, WALKER);
}

/* ---------------------------------------------------------------- the smoker */

const SMOKER_PAL: Pal = {
  skin: ["#dfb08a", "#f0caa4", "#b2825c"], hair: ["#b59a68", "#d8c08a", "#6f5a38"],
  top: ["#46666c", "#6a9096", "#2a4348", "#385659"], pants: ["#2a2f3a", "#414a5c", "#171b24"], shoe: ["#1c1f28", "#38404e", "#0d0f15"], sole: "#5a4632",
};
const HANDS: V[] = [[5.2, -19.5], [7.8, -9.5], [8.2, -1.8], [6.4, 2.6], [5.4, 3.6]];   // hand targets relative to the shoulder: lowered, rising, at the mouth

function smokerFrame(c: Ctx, breath: number, ri: number, ox: number, oy: number) {
  const hipUp = 24.6;
  const lean = -1.2;                                                         // leaning back a little, relaxed
  const rig: Rig = {
    ox, oy, hipUp, lean,
    ankles: [[-4.4, 3.2], [3.2, 3.2]],                                       // weight on the back leg, the near leg relaxed forward
    hands: [[0, 0], [0, 0]], jacketHem: 17.2, jacketFlare: 1.0, head: { dx: -0.3, dy: 0, tilt: ri >= 3 ? -0.8 : 0 }, hairStyle: "swept", breath, kneeBend: [1, 1],
  };
  const hipF: V = [-0.5, hipUp - 0.6], hipN: V = [0.7, hipUp + 0.2];
  const shF: V = [lean - 0.3, 40.6 + breath], shN: V = [lean + 0.1, 40.8 + breath];
  // the far hand rests in a pocket: the forearm points down and forward to the front of the hip
  arm(c, rig, shF, [3.4, -15.2], true, SMOKER_PAL, -1);
  leg(c, rig, hipF, rig.ankles[0], true, SMOKER_PAL, 1);
  leg(c, rig, hipN, rig.ankles[1], false, SMOKER_PAL, 1);
  torso(c, rig, SMOKER_PAL);
  // rolled hood behind the neck
  paint(c, mCap(ox + lean - 3.0, oy - 43.6 - breath, ox + lean + 0.6, oy - 44.6 - breath, 2.1, 2.3), SMOKER_PAL.top[3], SMOKER_PAL.top[1], SMOKER_PAL.top[2]);
  // a patch pocket on the parka
  rect(c, Math.round(ox + 0.5), Math.round(oy - 22.5), 4, 3, SMOKER_PAL.top[2]); rect(c, Math.round(ox + 0.5), Math.round(oy - 22.5), 4, 1, SMOKER_PAL.top[1]);
  const end = arm(c, rig, shN, HANDS[ri], false, SMOKER_PAL, -1);
  // the cigarette, held between two fingers and pointing forward and slightly up
  const hx = ox + end[0], hy = oy - end[1];
  const cx1 = Math.round(hx + 1), cy1 = Math.round(hy - 0.5);
  rect(c, cx1, cy1, 5, 1, "#eef2f4"); dot(c, cx1, cy1, "#d89a52");
  head(c, rig, SMOKER_PAL);
  return { ex: ox + end[0] + 6, ey: oy - end[1] - 0.5 };
}

/* ---------------------------------------------------------------- frames, motion and drawing */

const BOX = { w: 44, h: 62, ox: 22, oy: 56 };         // frame canvas: the pavement point is (22, 56); the shadow needs a few rows below
type Frame = { cv: HTMLCanvasElement; ex?: number; ey?: number };
const frames = new Map<string, Frame>();
function build(key: string, fn: (g: Ctx) => { ex: number; ey: number } | void): Frame {
  let f = frames.get(key); if (f) return f;
  const cv = document.createElement("canvas"); cv.width = BOX.w; cv.height = BOX.h;
  const g = cv.getContext("2d")!; g.imageSmoothingEnabled = false;
  const r = fn(g);
  // the street's cool light: a faint blue wash kept inside the figure's own pixels
  g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(8,30,62,0.14)"; g.fillRect(0, 0, BOX.w, BOX.h); g.restore();
  f = { cv, ex: r ? r.ex : undefined, ey: r ? r.ey : undefined }; frames.set(key, f); return f;
}

/** the walker's route: right across the pavement, a pause, back again, a pause */
export function walkerState(t: number): { x: number; dir: 1 | -1; frame: number } {
  // The walker eases out of and into each pause (R seconds at the start and end of a leg, in the standing
  // pose) so the stride never snaps, and the leg is a whole number of strides so the feet land cleanly.
  const R = 0.7, len = WALK.x1 - WALK.x0, dur = len / WALK.speed + R, cyc = 2 * (dur + WALK.pause);
  const m = ((t % cyc) + cyc) % cyc;
  const leg = (u: number) => {
    // distance covered after u seconds of a leg: accelerate, cruise, decelerate
    const v = WALK.speed;
    if (u <= R) return (v * u * u) / (2 * R);
    if (u >= dur - R) { const w = dur - u; return len - (v * w * w) / (2 * R); }
    return (v * R) / 2 + v * (u - R);
  };
  const walking = (u: number, s: number) => (u < R || u > dur - R ? -1 : Math.floor((((s - (v0(R))) / WSTEP) % 1 + 1) % 1 * NW));
  const v0 = (r: number) => (WALK.speed * r) / 2;
  if (m < dur) { const s = leg(m); return { x: WALK.x0 + s, dir: 1, frame: walking(m, s) }; }
  if (m < dur + WALK.pause) return { x: WALK.x1, dir: 1, frame: -1 };
  if (m < 2 * dur + WALK.pause) { const u = m - dur - WALK.pause, s = leg(u); return { x: WALK.x1 - s, dir: -1, frame: walking(u, s) }; }
  return { x: WALK.x0, dir: -1, frame: -1 };
}

const SMOKE = "#a9c9dc";
/** smoker timeline (12 s loop): rest, lift the hand, a drag, lower, rest; an exhale follows the drag */
export function smokerState(t: number) {
  const u = ((t % 12) + 12) % 12;
  const lift = seg(u, 3.6, 4.7) * (1 - seg(u, 6.0, 7.1));        // 0..1, hand to the mouth
  const ri = Math.round(lift * 4);
  const drag = u > 4.7 && u < 6.0 ? 1 : 0;                         // the cigarette glows hardest while it is at the mouth
  const breath = Math.sin((t / 4.6) * Math.PI * 2) > 0.2 ? 1 : 0;
  return { u, ri, drag, breath };
}

function wisps(c: Ctx, ex: number, ey: number, t: number, hot: boolean, u: number, mouthX: number, mouthY: number) {
  // a thin wisp from the ember: small pale pixels that rise, drift left towards the shop and fade
  for (let i = 0; i < 5; i++) {
    const p = (t / 5 + i / 5) % 1;
    const x = Math.round(ex - 2 - 7 * p + Math.sin(p * 9 + i) * 1.4), y = Math.round(ey - 3 - 20 * p);
    const a = 0.3 * Math.pow(1 - p, 1.3) * (hot ? 1.2 : 1), s = p < 0.35 ? 1 : 2;
    alphaRect(c, x, y, s, s, SMOKE, a);
    if (p > 0.3) alphaRect(c, x + 1, y + 1, 1, 1, SMOKE, a * 0.6);
  }
  // the exhale: a slow, slightly larger cloud leaving the mouth after the drag
  const e = (u - 6.0) / 3.6;
  if (e > 0 && e < 1) {
    for (let i = 0; i < 4; i++) {
      const p = clamp01(e - i * 0.08);
      if (p <= 0) continue;
      const x = Math.round(mouthX - 2 - 11 * p + Math.sin(p * 7 + i * 2) * 1.8), y = Math.round(mouthY - 1 - 15 * p - i);
      const a = 0.34 * Math.pow(1 - p, 1.4), s = 1 + Math.floor(p * 3);
      alphaRect(c, x, y, s, s, SMOKE, a); alphaRect(c, x - 1, y + 1, s + 2, Math.max(1, s - 1), SMOKE, a * 0.55);
    }
  }
}

/** blit both pedestrians at time t (seconds) */
export function drawShopPeople(c: Ctx, t: number) {
  // the walker
  const w = walkerState(t);
  const wf = build(`w|${w.frame}`, (g) => { walkerFrame(g, w.frame, BOX.ox, BOX.oy); });
  const wx = Math.round(w.x);
  alphaRect(c, wx - 9, G, 19, 1, "#02060e", 0.4); alphaRect(c, wx - 7, G + 1, 15, 1, "#02060e", 0.22);
  c.save();
  if (w.dir === -1) { c.translate(wx, 0); c.scale(-1, 1); c.drawImage(wf.cv, -BOX.ox, G - BOX.oy); } else c.drawImage(wf.cv, wx - BOX.ox, G - BOX.oy);
  c.restore();
  // the smoker (faces left, towards the shop)
  const s = smokerState(t);
  const sf = build(`s|${s.breath}|${s.ri}`, (g) => smokerFrame(g, s.breath, s.ri, BOX.ox, BOX.oy));
  const sx = SMOKER.x;
  alphaRect(c, sx - 9, G, 19, 1, "#02060e", 0.45); alphaRect(c, sx - 7, G + 1, 15, 1, "#02060e", 0.25);
  c.save(); c.translate(sx, 0); c.scale(-1, 1); c.drawImage(sf.cv, -BOX.ox, G - BOX.oy); c.restore();
  // ember and smoke (mirrored position of the cigarette tip)
  const ex = sx - (sf.ex! - BOX.ox), ey = G - (BOX.oy - sf.ey!);
  const glow = 0.55 + 0.25 * Math.sin(t * 2.1) + (s.drag ? 0.35 : 0);
  alphaRect(c, Math.round(ex) - 1, Math.round(ey) - 1, 3, 3, "#ff7a2a", 0.12 * glow);
  dot(c, Math.round(ex), Math.round(ey), s.drag ? "#ffd27a" : "#ff8a3a");
  c.globalAlpha = 1;
  const mouthX = sx - (BOX.ox + 0 - BOX.ox) - 6, mouthY = G - 45.6;
  wisps(c, ex, ey, t, !!s.drag, s.u, mouthX, mouthY);
}
