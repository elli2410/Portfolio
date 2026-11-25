/**
 * Lighting and atmosphere for the main building: post-processing only.
 * These passes run on the finished facade pixels and never draw architecture.
 * All tunable numbers live in buildingConfig.ts; this file holds only the maths.
 */

import type { Ctx } from "./px";
import { BLOOM, GRIT, LIGHTING } from "./buildingConfig";

/** the building canvas and its reference-px mapping (so lights can be placed in reference px) */
export type FxFrame = { w: number; h: number; ox: number; oy: number; s: number };

export function hash2(ix: number, iy: number, seed: number) {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(seed, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function vnoise(x: number, y: number, seed: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const tx = x - ix;
  const ty = y - iy;
  const u = tx * tx * (3 - 2 * tx);
  const v = ty * ty * (3 - 2 * ty);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c0 = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * u + (c0 - a) * v + (a - b - c0 + d) * u * v;
}

export type Light = {
  /** centre and radii in reference px */
  x: number;
  y: number;
  rx: number;
  ry: number;
  col: [number, number, number];
  /** 0..1.2 */
  i: number;
  /** >0 pushes the light downward (awnings, signs), <0 upward (lamps) */
  bias?: number;
};

/**
 * Per-pixel lighting, run once after the facade is painted. Each light brightens
 * and tints the pixels it reaches, in proportion to how dark and how un-emissive
 * they are: dark brick and siding pick up warm light (keeping their texture),
 * while windows, signs and other emitters are left alone. Intensity is banded
 * into a few steps so the light stays pixel-art, and a slow noise term breaks
 * up the falloff so surfaces do not light evenly.
 */
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export function lightPass(c: Ctx, f: FxFrame, lights: Light[]) {
  const { w: W, h: H, ox: OX, oy: OY, s: S } = f;
  const T = LIGHTING;
  const img = c.getImageData(0, 0, W, H);
  const d = img.data;
  const GAIN = T.gain;
  const ADD = T.add;
  const ls = lights.map((l) => ({
    cx: (l.x - OX) / S,
    cy: (l.y - OY) / S,
    rx: (l.rx * T.radiusScale) / S,
    ry: (l.ry * T.radiusScale) / S,
    col: l.col,
    i: l.i * T.intensityScale,
    bias: l.bias ?? 0,
  }));
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const k = (y * W + x) * 4;
      if (d[k + 3] < 8) continue;
      const r0 = d[k];
      const g0 = d[k + 1];
      const b0 = d[k + 2];
      const luma = 0.3 * r0 + 0.59 * g0 + 0.11 * b0;
      const em = Math.min(1, Math.max(0, (luma - 80) / 100));
      if (em >= 1) continue;
      const m = 1 - em;
      const r = r0 * (1 - T.shadowDim[0] * m);
      const g = g0 * (1 - T.shadowDim[1] * m);
      const b = b0 * (1 - T.shadowDim[2] * m);
      const large = 0.7 + 0.6 * vnoise(x * 0.035, y * 0.035, 5);
      const fine = 0.55 + 0.9 * vnoise(x * 0.13, y * 0.13, 99);
      const bay = BAYER4[(y & 3) * 4 + (x & 3)] / 16 - 0.5;
      let gr = 0;
      let gg = 0;
      let gb = 0;
      for (const l of ls) {
        const dx = (x - l.cx) / l.rx;
        const dy = (y - l.cy) / l.ry;
        const q = dx * dx + dy * dy;
        if (q >= 1) continue;
        // long soft falloff, quantised with an ordered dither so bands melt into each other
        const f = Math.max(0, Math.round(Math.pow(1 - q, T.falloff) * 12 + bay) / 12);
        const vert = Math.max(0, 1 + l.bias * Math.max(-1, Math.min(1, dy)));
        const I = l.i * f * vert * large * fine;
        gr += (I * l.col[0]) / 255;
        gg += (I * l.col[1]) / 255;
        gb += (I * l.col[2]) / 255;
      }
      d[k] = Math.min(255, r + m * (r * gr * GAIN + gr * ADD));
      d[k + 1] = Math.min(255, g + m * (g * gg * GAIN + gg * ADD));
      d[k + 2] = Math.min(255, b + m * (b * gb * GAIN + gb * ADD));
    }
  }
  c.putImageData(img, 0, 0);
}

/** separable box blur of one float channel */
function boxBlur(src: Float32Array, W: number, H: number, rad: number) {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const n = rad * 2 + 1;
  const cl = (v: number, hi: number) => Math.min(hi - 1, Math.max(0, v));
  for (let y = 0; y < H; y++) {
    let acc = 0;
    for (let x = -rad; x <= rad; x++) acc += src[y * W + cl(x, W)];
    for (let x = 0; x < W; x++) {
      tmp[y * W + x] = acc / n;
      acc += src[y * W + cl(x + rad + 1, W)] - src[y * W + cl(x - rad, W)];
    }
  }
  for (let x = 0; x < W; x++) {
    let acc = 0;
    for (let y = -rad; y <= rad; y++) acc += tmp[cl(y, H) * W + x];
    for (let y = 0; y < H; y++) {
      out[y * W + x] = acc / n;
      acc += tmp[cl(y + rad + 1, H) * W + x] - tmp[cl(y - rad, H) * W + x];
    }
  }
  return out;
}

/**
 * Atmospheric bloom and grit, run last.
 * Bloom: saturated, bright pixels (windows, signs, lamps) are blurred at two radii and
 * added back onto the darker surfaces and the air around them, so light melts into the
 * walls instead of stopping at hard edges.
 * Grit: slow and fine noise plus faint vertical grime streaks modulate every non-emissive
 * pixel, so flat walls stop looking mechanically uniform.
 */
export function atmospherePass(c: Ctx, f: FxFrame) {
  const { w: W, h: H } = f;
  const B = BLOOM;
  const G = GRIT;
  const img = c.getImageData(0, 0, W, H);
  const d = img.data;
  const N = W * H;
  const er = new Float32Array(N);
  const eg = new Float32Array(N);
  const eb = new Float32Array(N);
  const emv = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const k = i * 4;
    if (d[k + 3] < 128) continue;
    const r = d[k];
    const g = d[k + 1];
    const b = d[k + 2];
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    const luma = 0.3 * r + 0.59 * g + 0.11 * b;
    const sat = mx ? (mx - mn) / mx : 0;
    const em = Math.min(1, Math.max(0, (luma - 110) / 90)) * Math.min(1, Math.max(0, (sat - 0.22) / 0.3));
    emv[i] = em;
    er[i] = (r / 255) * em;
    eg[i] = (g / 255) * em;
    eb[i] = (b / 255) * em;
  }
  const chans = [er, eg, eb].map((ch) => {
    const a = boxBlur(ch, W, H, B.radiusNear);
    const b = boxBlur(ch, W, H, B.radiusFar);
    const o = new Float32Array(N);
    for (let i = 0; i < N; i++) o[i] = a[i] * B.weightNear + b[i] * B.weightFar;
    return o;
  });
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const k = i * 4;
      const rawL = chans[0][i] * 0.3 + chans[1][i] * 0.59 + chans[2][i] * 0.11;
      const bl0 = chans[0][i] * (1 - B.desaturate) + rawL * B.desaturate;
      const bl1 = chans[1][i] * (1 - B.desaturate) + rawL * B.desaturate;
      const bl2 = chans[2][i] * (1 - B.desaturate) + rawL * B.desaturate;
      if (d[k + 3] < 8) {
        // air around a light: a faint halo
        const lum = bl0 * 0.3 + bl1 * 0.59 + bl2 * 0.11;
        if (lum > 0.03) {
          d[k] = Math.min(255, (bl0 / lum) * 255 * B.haloTint);
          d[k + 1] = Math.min(255, (bl1 / lum) * 255 * B.haloTint);
          d[k + 2] = Math.min(255, (bl2 / lum) * 255 * B.haloTint);
          d[k + 3] = Math.min(255, Math.round(lum * B.haloAlpha));
        }
        continue;
      }
      const m = 1 - emv[i];
      const n1 = vnoise(x * 0.06, y * 0.06, 11);
      const n2 = vnoise(x * 0.3, y * 0.5, 12);
      const gn = hash2(x, y, 13);
      const streak = vnoise(x * 0.9, y * 0.035, 14);
      let f = G.base + G.slow * n1 + G.fine * (n2 - 0.5) + G.speckle * (gn - 0.5);
      if (streak > G.streakThreshold) f -= (streak - G.streakThreshold) * G.streakStrength;
      const gk = 1 + (f - 1) * m;
      d[k] = Math.max(0, Math.min(255, d[k] * gk + bl0 * B.strength * m));
      d[k + 1] = Math.max(0, Math.min(255, d[k + 1] * gk + bl1 * B.strength * m));
      d[k + 2] = Math.max(0, Math.min(255, d[k + 2] * gk + bl2 * B.strength * m));
    }
  }
  c.putImageData(img, 0, 0);
}

