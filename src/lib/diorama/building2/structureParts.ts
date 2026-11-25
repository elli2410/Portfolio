/**
 * Shared structural parts: the pieces that make the floors read as ONE building
 * (slabs, balcony rails, roof bands, awnings, stairs, pipes). Every floor uses the same ones,
 * so construction, materials and lighting response stay consistent from top to bottom.
 */
import { GLOW, M } from "../proto/materials";
import type { PixelBuffer } from "../proto/rampBuffer";

function rnd(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** a floor slab: lit lip, concrete body, dark underside, drip stains hanging below */
export function slab(pb: PixelBuffer, x: number, y: number, w: number, h: number, seed: number) {
  const r = rnd(seed);
  const id = pb.newObj(true);
  pb.rect(x, y, w, h, M.Concrete, 3, id);
  pb.rect(x, y, w, 1, M.Concrete, 6, id);
  pb.rect(x, y + h - 1, w, 1, M.Concrete, 0, id);
  if (h > 2) pb.rect(x, y + h - 2, w, 1, M.Concrete, 1, id);
  // seams every so often
  for (let sx = x + 18; sx < x + w; sx += 22 + Math.floor(r() * 12)) pb.rect(sx, y + 1, 1, h - 2, M.Concrete, 1, id);
  pb.shadow(x, y + h, w, 3, -1);
  // rain stains under the slab
  for (let k = 0; k < w / 12; k++) {
    const sx = x + Math.floor(r() * w);
    const len = 2 + Math.floor(r() * 5);
    for (let j = 0; j < len; j++) pb.shadow(sx, y + h + j, 1, 1, -1);
  }
}

/** a balcony railing: dark backdrop, balusters with a lit edge, top rail, low rail, posts, a few missing bars */
export function balconyRail(pb: PixelBuffer, x: number, y: number, w: number, h: number, seed: number) {
  const r = rnd(seed);
  pb.rect(x, y, w, h, M.Concrete, 0, 0);
  const id = pb.newObj(true);
  for (let i = 0; i < w; i += 3) {
    if (r() < 0.05) continue;
    const short = r() < 0.12 ? 1 + Math.floor(r() * 2) : 0;
    pb.rect(x + i, y + 1, 1, h - 3 - short, M.Metal, 3, id);
    pb.set(x + i, y + 1, M.Metal, 5, id);
  }
  for (let i = 0; i < w; i += 28) pb.rect(x + i, y, 2, h - 1, M.Metal, 4, id);
  pb.rect(x, y, w, 1, M.Metal, 5, id);
  pb.rect(x, y + 1, w, 1, M.Metal, 2, id);
  pb.rect(x, y + h - 2, w, 1, M.Metal, 3, id);
  pb.rect(x, y + h - 1, w, 1, M.Metal, 1, id);
}

/** a dark roof/fascia band with a thin neon strip along its top edge */
export function roofBand(pb: PixelBuffer, x: number, y: number, w: number, h: number, neon: string, neonHi: string) {
  const id = pb.newObj(true);
  pb.rect(x, y, w, h, M.Metal, 1, id);
  pb.glowRect(x, y, w, 1, neonHi);
  pb.glowRect(x, y + 1, w, 1, neon);
  pb.rect(x, y + 2, w, 1, M.Metal, 0, id);
  for (let j = 4; j < h - 1; j += 3) pb.rect(x, y + j, w, 1, M.Metal, 2, id);
  pb.shadow(x, y + 2, w, 3, -1);
}

/** horizontal wood slats (a louvred panel) */
export function woodSlats(pb: PixelBuffer, x: number, y: number, w: number, h: number) {
  const id = pb.newObj(true);
  for (let j = 0; j < h; j++) {
    const t = j % 3 === 0 ? 4 : j % 3 === 1 ? 3 : 1;
    pb.rect(x, y + j, w, 1, M.Wood, t, id);
  }
  pb.rect(x, y, 1, h, M.Wood, 5, id);
  pb.rect(x + w - 1, y, 1, h, M.Wood, 0, id);
  pb.outline(id);
}

/** a scalloped striped awning: two materials alternate, lit top, shaded lower band, rounded scallops, dark trim */
export function awning(pb: PixelBuffer, x: number, y: number, w: number, h: number, sw: number, a: M, b: M) {
  const id = pb.newObj(true);
  const n = Math.ceil(w / sw);
  for (let k = 0; k < n; k++) {
    const sx = x + k * sw;
    const mat = k % 2 ? b : a;
    const wd = Math.min(sw, x + w - sx);
    for (let j = 0; j < h; j++) {
      let t = 4;
      if (j < 2) t = 5;
      else if (j >= h - 5) t = 3;
      if (j >= h - 3) t = 2;
      pb.rect(sx, y + j, wd, 1, mat, t, id);
    }
    // scallop below the stripe
    const cx = sx + (wd - 1) / 2;
    for (let j = 0; j < 3; j++) {
      const half = Math.max(0, wd / 2 - 1 - j * 1.3);
      for (let i = 0; i < wd; i++) if (Math.abs(i - (wd - 1) / 2) <= half) pb.set(sx + i, y + h + j, mat, j === 2 ? 1 : 2, id);
    }
    void cx;
    pb.rect(sx, y, 1, h, mat, 2, id); // stripe edge
  }
  pb.rect(x, y, w, 1, M.Metal, 6, id); // lit top trim
  pb.outline(id, true);
  pb.shadow(x, y + h + 3, w, 7, -1); // deep shadow under the awning
}

/** a diagonal steel staircase with a painted handrail and posts, climbing up-right */
export function stairs(pb: PixelBuffer, x0: number, y0: number, steps: number, dx: number, dy: number, tw: number, railTop: [number, number]) {
  const id = pb.newObj(true);
  for (let i = 0; i < steps; i++) {
    const sx = Math.round(x0 + i * dx);
    const sy = Math.round(y0 - i * dy);
    pb.rect(sx, sy, tw, 1, M.Metal, 6, id); // lit tread edge
    pb.rect(sx, sy + 1, tw, 1, M.Metal, 4, id);
    pb.rect(sx, sy + 2, tw, 2, M.Metal, 1, id); // dark riser
    pb.rect(sx + tw - 1, sy + 1, 1, 3, M.Metal, 2, id);
  }
  // handrail from the first step's rail foot to railTop, 2px with a lit side
  const rx0 = x0 + 3;
  const ry0 = y0 - 10;
  const [rx1, ry1] = railTop;
  const len = Math.abs(ry0 - ry1);
  for (let k = 0; k <= len; k++) {
    const t = k / len;
    const px = Math.round(rx0 + (rx1 - rx0) * t);
    const py = Math.round(ry0 + (ry1 - ry0) * t);
    pb.set(px, py, M.Rust, 6, id);
    pb.set(px + 1, py, M.Rust, 3, id);
  }
  // posts every few steps
  for (let i = 0; i < 6; i++) {
    const t = (i + 0.5) / 6;
    const px = Math.round(rx0 + (rx1 - rx0) * t);
    const py = Math.round(ry0 + (ry1 - ry0) * t);
    pb.rect(px, py + 1, 1, 6, M.Rust, 3, id);
  }
  pb.outline(id);
}

/** a small framed window with a lit cool pane grid */
export function smallWindow(pb: PixelBuffer, x: number, y: number, w: number, h: number, pane: string, paneHi: string) {
  const id = pb.newObj(true);
  pb.rect(x, y, w, h, M.Metal, 3, id);
  pb.rect(x, y, w, 1, M.Metal, 5, id);
  pb.glowRect(x + 1, y + 1, w - 2, h - 2, pane);
  pb.glowRect(x + 1, y + 1, w - 2, 2, paneHi);
  pb.rect(x + Math.floor(w / 2), y + 1, 1, h - 2, M.Metal, 3, id);
  pb.rect(x + 1, y + Math.floor(h / 2), w - 2, 1, M.Metal, 3, id);
  pb.rect(x - 1, y + h, w + 2, 1, M.Concrete, 6, id);
  pb.rect(x - 1, y + h + 1, w + 2, 1, M.Concrete, 1, id);
  pb.outline(id);
  void GLOW;
}
