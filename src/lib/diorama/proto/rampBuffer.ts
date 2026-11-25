/**
 * An indexed pixel buffer: every pixel remembers WHICH MATERIAL it is, which ramp STEP it starts
 * on, and which object it belongs to. Lights are applied afterwards by shifting the step, and
 * rim lights / outlines come from object boundaries. Output is always flat, crisp ramp colours:
 * no blur, no multiplied colours, no dithering.
 */
import type { Ctx } from "../px";
import { LIGHT, MATERIALS, M } from "./materials";

export type Light = {
  x: number;
  y: number;
  r: number;
  i: number;
  kind: "warm" | "cool";
  /** squash vertical reach */
  sy?: number;
  /** the source is a rectangle (x,y = its top-left) rather than a point: windows, signs, cabinets */
  rect?: { w: number; h: number };
  /** only light pixels inside this box (keeps interior lamps off the facade) */
  clip?: { x: number; y: number; w: number; h: number };
  /** aim the light: a lamp shade throws a pool, not a disc. cone = how tight, floor = share that leaks sideways */
  dir?: [number, number];
  cone?: number;
  floor?: number;
};

function hash2(x: number, y: number) {
  let h = Math.imul(x + 1, 374761393) ^ Math.imul(y + 7, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const tx = x - ix;
  const ty = y - iy;
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
}

export class PixelBuffer {
  readonly w: number;
  readonly h: number;
  mat: Uint8Array;
  tone: Int8Array;
  shade: Int8Array;
  obj: Uint16Array;
  emit: Array<string | null>;
  rimObjs = new Set<number>();
  private nextObj = 1;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.mat = new Uint8Array(w * h);
    this.tone = new Int8Array(w * h);
    this.shade = new Int8Array(w * h);
    this.obj = new Uint16Array(w * h);
    this.emit = new Array(w * h).fill(null);
  }

  /** a new object id (for outlines and rim light); `rim` objects catch edge light */
  newObj(rim = false) {
    const id = this.nextObj++;
    if (rim) this.rimObjs.add(id);
    return id;
  }

  set(x: number, y: number, mat: M, tone: number, obj = 0) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x;
    this.mat[i] = mat;
    this.tone[i] = tone;
    this.obj[i] = obj;
    this.emit[i] = null;
  }

  rect(x: number, y: number, w: number, h: number, mat: M, tone: number, obj = 0) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, mat, tone, obj);
  }

  glow(x: number, y: number, col: string) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x;
    this.emit[i] = col;
    if (!this.mat[i]) this.mat[i] = M.Outline;
  }

  glowRect(x: number, y: number, w: number, h: number, col: string) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.glow(x + i, y + j, col);
  }

  /** darken (negative) or lift (positive) a region by whole ramp steps: cast shadows and occlusion */
  shadow(x: number, y: number, w: number, h: number, amount: number) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const xx = x + i;
        const yy = y + j;
        if (xx < 0 || yy < 0 || xx >= this.w || yy >= this.h) continue;
        this.shade[yy * this.w + xx] += amount;
      }
    }
  }

  /** a 1px dark outline around the pixels of an object, drawn on the empty/other side of its edge */
  outline(id: number, onlyBelowRight = false) {
    const { w, h } = this;
    const marks: number[] = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (this.obj[y * w + x] !== id) continue;
        const nb: Array<[number, number]> = onlyBelowRight ? [[x + 1, y], [x, y + 1]] : [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]];
        for (const [nx, ny] of nb) {
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          if (this.obj[ny * w + nx] !== id) marks.push(ny * w + nx);
        }
      }
    }
    for (const m of marks) {
      this.mat[m] = M.Outline;
      this.tone[m] = 0;
      this.obj[m] = id;
      this.emit[m] = null;
    }
  }

  /** the light field at every pixel, as (warm, cool) strengths */
  private field(lights: Light[]) {
    const { w, h } = this;
    const warm = new Float32Array(w * h);
    const cool = new Float32Array(w * h);
    const add = (l: Light) => {
      const sy = l.sy ?? 1;
      const rw = l.rect?.w ?? 0;
      const rh = l.rect?.h ?? 0;
      const x0 = Math.max(0, Math.floor(l.x - l.r)), x1 = Math.min(w - 1, Math.ceil(l.x + rw + l.r));
      const y0 = Math.max(0, Math.floor(l.y - l.r * sy)), y1 = Math.min(h - 1, Math.ceil(l.y + rh + l.r * sy));
      const dl = l.dir ? Math.hypot(l.dir[0], l.dir[1]) || 1 : 0;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (l.clip && (x < l.clip.x || y < l.clip.y || x >= l.clip.x + l.clip.w || y >= l.clip.y + l.clip.h)) continue;
          const ex = Math.max(l.x - x, 0, x - (l.x + rw));
          const ey = Math.max(l.y - y, 0, y - (l.y + rh));
          const dx = ex / l.r;
          const dy = ey / (l.r * sy);
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d >= 1) continue;
          let f = Math.pow(1 - d, 1.6) * l.i;
          if (l.dir) {
            const vx = x - (l.x + rw / 2);
            const vy = y - (l.y + rh / 2);
            const len = Math.hypot(vx, vy);
            const cos = len < 0.5 ? 1 : (vx * l.dir[0] + vy * l.dir[1]) / (len * dl);
            const fl = l.floor ?? 0.25;
            f *= fl + (1 - fl) * Math.pow(Math.max(0, cos), l.cone ?? 2);
          }
          (l.kind === "warm" ? warm : cool)[y * w + x] += f;
        }
      }
    };
    for (const l of lights) add(l);
    // every emissive pixel also leaks a faint, short halo of its own colour (a stepped glow, not a blur)
    const hw = new Float32Array(w * h);
    const hc = new Float32Array(w * h);
    const R = 3;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const e = this.emit[y * w + x];
        if (!e) continue;
        const r = parseInt(e.slice(1, 3), 16), g = parseInt(e.slice(3, 5), 16), b = parseInt(e.slice(5, 7), 16);
        if (r > g + 80 && b > g + 40) continue; // magenta stays crisp
        const isWarm = r > b;
        const tgt = isWarm ? hw : hc;
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
          const xx = x + i, yy = y + j;
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          const d = Math.hypot(i, j) / (R + 0.5);
          if (d >= 1) continue;
          const f = (1 - d) * 0.15;
          if (f > tgt[yy * w + xx]) tgt[yy * w + xx] = f;
        }
      }
    }
    for (let i = 0; i < w * h; i++) { warm[i] += hw[i]; cool[i] += hc[i]; }
    return { warm, cool };
  }

  /** resolve to flat ramp colours on a canvas (1 buffer pixel = 1 canvas pixel) */
  render(c: Ctx, lights: Light[]) {
    const { w, h } = this;
    const { warm, cool } = this.field(lights);
    const stepOf = (v: number, x: number, y: number) => {
      const wob = (vnoise(x * 0.18, y * 0.18) - 0.5) * 2 * LIGHT.wobble;
      let s = 0;
      for (const t of LIGHT.steps) if (v > t + wob) s++;
      return s;
    };
    const idx = new Int8Array(w * h);
    const useWarm = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const m = this.mat[i];
        if (!m) continue;
        const wv = warm[i];
        const cv = cool[i];
        const isW = wv >= LIGHT.warmFrom && wv >= cv * LIGHT.warmBias;
        useWarm[i] = isW ? 1 : 0;
        const lift = stepOf(isW ? wv + cv * 0.5 : cv + wv * 0.8, x, y);
        idx[i] = Math.max(0, Math.min(6, this.tone[i] + this.shade[i] + lift));
      }
    }
    // rim light: object edges facing the light (top / left, or toward a bright neighbour) catch a step
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const o = this.obj[i];
        if (!o || !this.rimObjs.has(o) || this.mat[i] === M.Outline || this.emit[i]) continue;
        const up = y > 0 ? this.obj[i - w] : 0;
        const lf = x > 0 ? this.obj[i - 1] : 0;
        if ((up !== o || lf !== o) && Math.max(warm[i], cool[i]) > 0.1) idx[i] = Math.min(6, idx[i] + 1);
      }
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const m = this.mat[i];
        if (!m) continue;
        const e = this.emit[i];
        let col: string;
        if (e) col = e;
        else col = MATERIALS[m][useWarm[i] ? "warm" : "cool"][idx[i]];
        c.fillStyle = col;
        c.fillRect(x, y, 1, 1);
      }
    }
  }
}
