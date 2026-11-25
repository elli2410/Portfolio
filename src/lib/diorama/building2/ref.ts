/**
 * RefBuf: a PixelBuffer addressed in the ORIGINAL building's reference coordinates (the 1372x1328 JPG),
 * converted with the same 3:1 scale the original uses (art = (ref - 30) / 3 in x, (ref - 40) / 3 in y).
 * Rebuilding a section element-for-element then means reusing the original's coordinates directly,
 * so layout and proportions stay locked to the original.
 */
import type { Ctx } from "../px";
import { M } from "../proto/materials";
import { PixelBuffer, type Light } from "../proto/rampBuffer";

export class RefBuf {
  readonly pb: PixelBuffer;
  constructor(readonly ox: number, readonly oy: number, w: number, h: number) {
    this.pb = new PixelBuffer(w, h);
  }
  x(v: number) { return Math.round((v - 30) / 3) - this.ox; }
  y(v: number) { return Math.round((v - 40) / 3) - this.oy; }
  w(x0: number, w: number) { return Math.max(1, this.x(x0 + w) - this.x(x0)); }
  h(y0: number, h: number) { return Math.max(1, this.y(y0 + h) - this.y(y0)); }
  rect(rx: number, ry: number, rw: number, rh: number, mat: M, tone: number, obj = 0) {
    this.pb.rect(this.x(rx), this.y(ry), this.w(rx, rw), this.h(ry, rh), mat, tone, obj);
  }
  glow(rx: number, ry: number, rw: number, rh: number, col: string) {
    this.pb.glowRect(this.x(rx), this.y(ry), this.w(rx, rw), this.h(ry, rh), col);
  }
  shadow(rx: number, ry: number, rw: number, rh: number, amt: number) {
    this.pb.shadow(this.x(rx), this.y(ry), this.w(rx, rw), this.h(ry, rh), amt);
  }
  /** a thin 1px line between two reference points */
  line(rx0: number, ry0: number, rx1: number, ry1: number, mat: M, tone: number, obj = 0) {
    const x0 = this.x(rx0), y0 = this.y(ry0), x1 = this.x(rx1), y1 = this.y(ry1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.pb.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), mat, tone, obj);
  }
  /** a light in reference coordinates: (rx,ry) = centre or rect top-left, rr = reach, rw/rh = source rect size */
  light(rx: number, ry: number, rr: number, i: number, kind: "warm" | "cool", o: { rw?: number; rh?: number; sy?: number; dir?: [number, number]; cone?: number; floor?: number; clip?: { x: number; y: number; w: number; h: number } } = {}): Light {
    const l: Light = { x: this.x(rx), y: this.y(ry), r: Math.max(2, rr / 3), i, kind, sy: o.sy, dir: o.dir, cone: o.cone, floor: o.floor };
    if (o.rw !== undefined && o.rh !== undefined) l.rect = { w: this.w(rx, o.rw), h: this.h(ry, o.rh) };
    if (o.clip) l.clip = { x: this.x(o.clip.x), y: this.y(o.clip.y), w: this.w(o.clip.x, o.clip.w), h: this.h(o.clip.y, o.clip.h) };
    return l;
  }
  render(c: Ctx, lights: Light[]) {
    c.save();
    c.translate(this.ox, this.oy);
    this.pb.render(c, lights);
    c.restore();
  }
}
