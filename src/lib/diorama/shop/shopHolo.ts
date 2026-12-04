/**
 * Three holographic fish swimming in the air above the store (blue, yellow, orange). Not in a tank: projected light.
 * Translucent body with scanlines, bright cyan-tinted edges, a sweeping shimmer band, a soft glow and a few drifting light motes.
 * Motion is analytic (a slow Lissajous path), so it is perfectly smooth at any frame rate; the fish turn to face their direction of travel.
 */
import { alphaRect, glow, mix, type Ctx } from "../px";

interface Fish { col: string; cx: number; cy: number; ax: number; ay: number; w: number; ph: number; len: number; hh: number; flip?: boolean }
const FISH: Fish[] = [
  { col: "#3a9cff", cx: 118, cy: 94, ax: 58, ay: 9, w: 0.34, ph: 0.4, len: 13, hh: 3.4 },
  { col: "#ffd84a", cx: 214, cy: 66, ax: 46, ay: 7, w: 0.42, ph: 2.3, len: 11, hh: 3.0 },
  { col: "#ff8a3a", cx: 326, cy: 88, ax: 52, ay: 8, w: 0.30, ph: 4.4, len: 14, hh: 3.6 },
];
const CYAN = "#aef4ff";

/** analytic position and velocity of a fish at time t */
export function holoPos(f: Fish, t: number) {
  const a = f.w * t + f.ph, b = f.w * t * 0.7 + f.ph * 1.7;
  return { x: f.cx + f.ax * Math.sin(a), y: f.cy + f.ay * Math.sin(b), vx: f.ax * f.w * Math.cos(a), vy: f.ay * f.w * 0.7 * Math.cos(b) };
}
export const HOLO_FISH = FISH;

function drawFish(c: Ctx, f: Fish, t: number) {
  const { x, y, vx, vy } = holoPos(f, t);
  const dir = vx >= 0 ? 1 : -1;
  const pitch = Math.max(-0.35, Math.min(0.35, (vy / (Math.abs(vx) + 0.6)) * 0.5)) * dir;
  const hi = mix(f.col, CYAN, 0.55), lo = mix(f.col, "#0a1a3a", 0.35);
  const flick = 0.9 + 0.1 * Math.sin(t * 7 + f.ph) - (Math.sin(t * 0.9 + f.ph * 3) > 0.985 ? 0.35 : 0);   // rare brief dropout
  const glitch = Math.sin(t * 0.7 + f.ph * 5) > 0.97 ? 1 : 0;                                              // rare 1px row slip
  const band = Math.floor(t * 9 + f.ph * 4);
  const px = (u: number, dy: number, color: string, alpha: number, wob: number, rowSlip = 0) => {
    const X = Math.round(x + dir * (f.len / 2 - u) + rowSlip);
    const Y = Math.round(y + dy + wob + (u - f.len / 2) * pitch);
    const shimmer = (Y + band) % 8 === 0 ? 0.22 : 0;
    const scan = Y % 2 === 0 ? 0.78 : 1;
    alphaRect(c, X, Y, 1, 1, shimmer ? CYAN : color, Math.min(1, (alpha * scan + shimmer) * flick));
  };
  glow(c, x, y, 18, f.col, 0.5 * flick);
  const wobAt = (u: number) => Math.sin(t * 5.2 - u * 0.38 + f.ph) * (0.35 + 0.95 * (u / f.len));
  // body: swelling from a rounded nose to the tail base, shaded lighter on top and darker below, bright rim
  for (let u = 0; u <= f.len; u++) {
    const h = f.hh * Math.sin(Math.PI * Math.pow((u + 0.5) / (f.len + 1), 0.72));
    const n = Math.round(h), wob = wobAt(u), slip = glitch && (Math.round(y) + u) % 3 === 0 ? dir : 0;
    for (let dy = -n; dy <= n; dy++) {
      const rim = Math.abs(dy) === n || u === 0;
      const colr = rim ? hi : dy < -n * 0.3 ? mix(f.col, CYAN, 0.2) : dy > n * 0.4 ? lo : f.col;
      px(u, dy, colr, rim ? 0.95 : 0.6, wob, slip);
    }
  }
  // dorsal fin and a small beating pectoral fin
  for (let u = Math.round(f.len * 0.3); u <= Math.round(f.len * 0.62); u++) {
    const k = 1 - Math.abs(u - f.len * 0.46) / (f.len * 0.17);
    const hgt = Math.round(2.6 * Math.max(0, k)), h = Math.round(f.hh * Math.sin(Math.PI * Math.pow((u + 0.5) / (f.len + 1), 0.72)));
    for (let d = 1; d <= hgt; d++) px(u, -h - d, d === hgt ? hi : f.col, 0.4, wobAt(u));
  }
  const flap = Math.sin(t * 6 + f.ph) * 1.2;
  for (let i = 0; i < 3; i++) px(f.len * 0.3 + i, Math.round(f.hh * 0.5) + 1 + Math.round(i * 0.7 + flap * 0.5), i === 2 ? hi : f.col, 0.4, wobAt(f.len * 0.3));
  // forked tail with a swinging beat
  const T = 6, tail = Math.round(f.hh * 1.2) + 2;
  for (let i = 1; i <= T; i++) {
    const u = f.len + i, spread = (i / T) * tail, swing = Math.sin(t * 6.2 - i * 0.35 + f.ph) * 1.9 * (i / T);
    for (let dy = -Math.round(spread); dy <= Math.round(spread); dy++) {
      if (i > T - 2 && Math.abs(dy) < 1) continue;                        // notch in the tail fork
      const rim = Math.abs(dy) >= Math.round(spread) - 0 || i === T;
      px(u, dy, rim ? hi : f.col, rim ? 0.85 : 0.5, wobAt(f.len) + swing);
    }
  }
  // eye
  px(2, -1, "#f2ffff", 0.95, wobAt(2));
  // a few light motes drifting off the tail, like projector dust
  for (let k = 0; k < 4; k++) {
    const age = (t * 0.7 + k * 0.25 + f.ph) % 1;
    alphaRect(c, Math.round(x - dir * (f.len / 2 + 7 + age * 16)), Math.round(y + Math.sin(age * 6 + k * 1.7) * 3 - age * 5), 1, 1, hi, (1 - age) * 0.5 * flick);
  }
}

export function drawHoloFish(c: Ctx, t: number) {
  for (const f of FISH) drawFish(c, f, Math.max(0, t));
}
