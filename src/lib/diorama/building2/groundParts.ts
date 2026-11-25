/**
 * Extra parts for the ground floor of the rebuilt building. They follow the proto parts library:
 * every part writes materials + ramp steps (or emissive pixels) into a PixelBuffer, never raw lit colours.
 */
import { GLOW, M } from "../proto/materials";
import type { PixelBuffer } from "../proto/rampBuffer";

/** horizontal clapboard siding: lit top edge, body, shadow line, staggered board ends */
export function siding(pb: PixelBuffer, x: number, y: number, w: number, h: number, seed: number) {
  const id = pb.newObj();
  let s = seed >>> 0;
  const r = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const tones = [4, 3, 2, 1];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) pb.set(x + i, y + j, M.Concrete, tones[j % 4], id);
  for (let row = 0; row * 4 < h; row++) {
    let bx = x + Math.floor(r() * 18);
    while (bx < x + w) {
      for (let j = 0; j < 3; j++) if (y + row * 4 + j < y + h) pb.set(bx, y + row * 4 + j, M.Concrete, 1, id);
      bx += 14 + Math.floor(r() * 22);
    }
  }
}

/** a vertical light box: neon frame, pale face with bands, two small lit windows (the building's pink sign) */
export function lightBox(pb: PixelBuffer, x: number, y: number, w: number, h: number, frame: string, face: string, band: string) {
  const id = pb.newObj(true);
  pb.rect(x, y, w, h, M.Metal, 2, id);
  pb.glowRect(x + 1, y + 1, w - 2, h - 2, frame);
  pb.glowRect(x + 2, y + 2, w - 4, h - 4, face);
  for (let j = 4; j < h - 4; j += 6) pb.glowRect(x + 2, y + j, w - 4, 1, band);
  for (const wy of [y + 7, y + h - 17]) {
    pb.rect(x + 6, wy, w - 12, 9, M.Metal, 1, id);
    pb.glowRect(x + 7, wy + 1, w - 14, 7, "#1a2c44");
    pb.glowRect(x + 8, wy + 2, w - 16, 3, GLOW.amberDeep);
    pb.glowRect(x + 8, wy + 2, w - 16, 1, GLOW.amber);
  }
  pb.outline(id);
}

/** louvred vent cabinet with a cyan-lit cap and a cyan edge strip */
export function ventBox(pb: PixelBuffer, x: number, y: number, w: number, h: number) {
  const id = pb.newObj(true);
  pb.rect(x, y, w, h, M.Metal, 1, id);
  pb.rect(x, y + 2, w, 2, M.Metal, 3, id);
  for (let i = 4; i < w - 3; i += 3) {
    pb.rect(x + i, y + 5, 1, h - 6, M.Metal, 3, id);
    pb.rect(x + i + 1, y + 5, 1, h - 6, M.Metal, 0, id);
  }
  pb.rect(x + w - 3, y + 2, 3, h - 2, M.Metal, 0, id);
  pb.glowRect(x, y, w, 1, GLOW.cyan);
  pb.glowRect(x, y + 1, w, 1, GLOW.cyanDeep);
  pb.glowRect(x, y + 2, 1, h - 2, GLOW.cyanDeep);
  pb.outline(id);
}

/** the stacked heater / radiator unit: dark housing, glowing slats */
export function heaterStack(pb: PixelBuffer, x: number, y: number, w: number, h: number) {
  const id = pb.newObj(true);
  pb.rect(x, y, w, h, M.Metal, 1, id);
  pb.rect(x, y, w, 1, M.Metal, 4, id);
  pb.rect(x, y, 1, h, M.Metal, 3, id);
  const n = Math.floor((h - 4) / 5);
  const slat = ["#c27a2c", "#a8641e", "#b86f26", "#94561a", "#b06a24"]; // one step down from full orange, varied slat to slat
  for (let k = 0; k < n; k++) {
    const sy = y + 3 + k * 5;
    const dim = 1 - (k / Math.max(1, n - 1)) * 0.22; // slightly darker toward the bottom
    const base = slat[(k * 2 + (k >> 1)) % slat.length];
    const col = base.replace(/^#(..)(..)(..)$/, (_m, a: string, b: string, c: string) => "#" + [a, b, c].map((hx) => Math.round(parseInt(hx, 16) * dim).toString(16).padStart(2, "0")).join(""));
    pb.glowRect(x + 2, sy, w - 4, 3, col);
    pb.glowRect(x + 2, sy, w - 4, 1, k % 3 === 0 ? "#e0a455" : "#c88a3c"); // lit lip, brighter on some slats
    pb.glowRect(x + 2, sy + 2, w - 4, 1, "#5a3014"); // shaded lower edge of each slat
    pb.glowRect(x + 2, sy + 3, w - 4, 1, "#1c1008"); // dark gap between slats
  }
  pb.glowRect(x + w - 1, y + 2, 1, h - 4, "#b86a24");
  pb.outline(id);
}

/** a flat shop pendant: cord, three-row metal shade, glowing underside */
export function lampDisc(pb: PixelBuffer, x: number, y: number) {
  const id = pb.newObj(true);
  pb.rect(x, y - 3, 1, 3, M.Outline, 0, id);
  [5, 9, 11].forEach((wd, j) => {
    for (let i = 0; i < wd; i++) pb.set(x - Math.floor(wd / 2) + i, y + j, M.Metal, i < wd / 3 ? 5 - (j > 0 ? 1 : 0) : 3 - (i > wd * 0.7 ? 1 : 0), id);
  });
  pb.glowRect(x - 3, y + 3, 7, 1, GLOW.amberCore);
  pb.glowRect(x - 4, y + 3, 1, 1, GLOW.amber);
  pb.glowRect(x + 4, y + 3, 1, 1, GLOW.amber);
  pb.outline(id, true);
}

/** a lit back window with mullions, seen from inside: deep cyan glow with a brighter pane grid */
export function backWindow(pb: PixelBuffer, x: number, y: number, w: number, h: number) {
  const id = pb.newObj(true);
  pb.rect(x, y, w, h, M.Metal, 2, id);
  pb.glowRect(x + 1, y + 1, w - 2, h - 2, "#175678");
  pb.glowRect(x + 1, y + 1, w - 2, Math.floor(h / 3), "#2a86a8");
  pb.glowRect(x + 1, y + 1 + Math.floor(h / 3), w - 2, Math.floor(h / 3), "#1f6e92");
  const cols = 3, rows = 2;
  const pw = Math.floor((w - 4) / cols), ph = Math.floor((h - 4) / rows);
  for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) {
    pb.glowRect(x + 2 + a * pw, y + 2 + b * ph, pw - 1, ph - 1, (a + b) % 2 ? "#5ac0dc" : "#8ae0f0");
    pb.glowRect(x + 2 + a * pw, y + 2 + b * ph, pw - 1, 1, "#d8f6ff");
  }
  pb.outline(id);
}

/** a wall-mounted lit notice: dark plate, amber frame, small glyph */
export function notice(pb: PixelBuffer, x: number, y: number, w: number, h: number) {
  const id = pb.newObj(true);
  pb.rect(x, y, w, h, M.Metal, 2, id);
  pb.rect(x, y, w, 1, M.Metal, 5, id);
  pb.glowRect(x + 1, y + 1, w - 2, h - 2, GLOW.orange);
  pb.glowRect(x + 2, y + 2, w - 4, h - 4, "#3a1a0a");
  pb.glowRect(x + 3, y + 3, w - 6, 1, GLOW.amberCore);
  pb.glowRect(x + 3, y + 5, Math.max(2, w - 9), 1, GLOW.amber);
  pb.glowRect(x + 3, y + 7, Math.max(2, w - 12), 1, GLOW.amber);
  pb.outline(id);
}

/** a big fan seen from the front: dark well, swirled blades, guard ring, bolted hub, lit rim */
export function fanDisc(pb: PixelBuffer, id: number, cx: number, cy: number, rad: number) {
  const ext = Math.ceil(rad);
  for (let j = -ext; j <= ext; j++) {
    for (let i = -ext; i <= ext; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d > rad) continue;
      let t: number;
      if (d > rad - 1) t = i + j < 0 ? 5 : 2;
      else if (d > rad - 2) t = 0;
      else {
        const ang = Math.atan2(j, i) + d * 0.42;
        const k = Math.floor(((ang + Math.PI * 4) / (Math.PI * 2)) * 5) % 5;
        t = k % 2 === 0 ? 4 : 1;
        if (Math.abs(d - rad * 0.58) < 0.55) t = 5;
        if (d < 1.6) t = 3;
      }
      pb.set(cx + i, cy + j, M.Metal, t, id);
    }
  }
  pb.set(cx, cy, M.Metal, 6, id);
}
