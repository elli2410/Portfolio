/**
 * Reusable pixel-art components for the building prototype. Each part draws one recognisable
 * thing into a PixelBuffer at a position, using materials and ramp steps (not raw colours).
 * Parts know nothing about the scene or about each other; lights are placed by the scene.
 */
import { text, type Ctx } from "../px";
import { GLOW, M } from "./materials";
import type { PixelBuffer } from "./rampBuffer";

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

/** paint with the px.ts helpers on a scratch canvas, then copy the lit pixels into the buffer as glow */
export function glowFromCanvas(pb: PixelBuffer, x: number, y: number, w: number, h: number, paint: (c: Ctx) => void) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d")!;
  paint(c);
  const d = c.getImageData(0, 0, w, h).data;
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const k = (j * w + i) * 4;
      if (d[k + 3] > 120) pb.glow(x + i, y + j, `rgb(${d[k]},${d[k + 1]},${d[k + 2]})`);
    }
  }
}

/** coursed brick with mortar, uneven bricks, chips and rust streaks */
export function brickWall(pb: PixelBuffer, x: number, y: number, w: number, h: number, seed: number) {
  const r = rnd(seed);
  const id = pb.newObj();
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) pb.set(x + i, y + j, M.Concrete, 1, id);
  for (let row = 0; row * 4 < h; row++) {
    let bx = x - (row % 2) * 4 - Math.floor(r() * 3);
    while (bx < x + w) {
      const bw = 7 + (r() < 0.25 ? 1 : 0);
      const t = 2 + (r() < 0.4 ? 1 : 0) - (r() < 0.12 ? 1 : 0);
      for (let j = 0; j < 3; j++) {
        for (let i = 0; i < bw; i++) {
          const px = bx + i;
          const py = y + row * 4 + j;
          if (px < x || px >= x + w || py >= y + h) continue;
          // lit top edge, darker underside, a speck of texture
          const tone = j === 0 ? t + 1 : j === 2 ? t - 1 : t + (r() < 0.12 ? 1 : 0);
          pb.set(px, py, M.Brick, Math.max(0, tone), id);
        }
      }
      bx += bw + 1;
    }
  }
  // weathering streaks running down from fixings (mostly dark runoff, occasional rust)
  for (let k = 0; k < Math.floor(w / 9); k++) {
    const sx = x + 3 + Math.floor(r() * (w - 6));
    const len = 6 + Math.floor(r() * 18);
    const sy = y + Math.floor(r() * (h - len));
    const rusty = r() < 0.14; // only the odd streak under a fixing is rust; the rest is dark damp runoff
    for (let j = 0; j < len; j++) if (r() < 0.8) {
      if (rusty) pb.set(sx + (j % 7 === 0 ? 1 : 0), sy + j, M.Rust, 2 + (j < len / 3 ? 1 : 0), id);
      else pb.set(sx + (j % 7 === 0 ? 1 : 0), sy + j, M.Concrete, j < len / 3 ? 0 : 1, id);
    }
  }
}

/** poured-concrete panel with seams, bolts, hairline cracks and weather stains */
export function concretePanel(pb: PixelBuffer, x: number, y: number, w: number, h: number, seed: number, panelW = 26) {
  const r = rnd(seed);
  const id = pb.newObj();
  pb.rect(x, y, w, h, M.Concrete, 3, id);
  for (let px = x + panelW; px < x + w; px += panelW) {
    pb.rect(px, y, 1, h, M.Concrete, 1, id);
    pb.rect(px + 1, y, 1, h, M.Concrete, 4, id);
    for (let by = y + 3; by < y + h - 2; by += 12) pb.set(px - 2, by, M.Metal, 4, id);
  }
  for (let k = 0; k < w / 6; k++) {
    const sx = x + Math.floor(r() * w);
    const len = 4 + Math.floor(r() * 12);
    const sy = y + Math.floor(r() * (h - len));
    for (let j = 0; j < len; j++) pb.set(sx, sy + j, M.Concrete, 2, id);
  }
  for (let k = 0; k < 3; k++) {
    let cx = x + Math.floor(r() * w);
    let cy = y + Math.floor(r() * (h * 0.5));
    for (let j = 0; j < 8 + Math.floor(r() * 8); j++) {
      pb.set(cx, cy, M.Concrete, 0, id);
      cx += r() < 0.5 ? 1 : 0;
      cy += 1;
    }
  }
}

/** straight pipe, lit on the top/left, shadowed underneath, with flanges and a drip stain */
export function pipe(pb: PixelBuffer, x: number, y: number, len: number, vertical: boolean, th = 3) {
  const id = pb.newObj(true);
  const tones = th === 2 ? [5, 2] : th === 3 ? [4, 5, 2] : [3, 5, 4, 2];
  for (let a = 0; a < len; a++) {
    for (let b = 0; b < th; b++) {
      const t = tones[b];
      if (vertical) pb.set(x + b, y + a, M.Metal, t, id);
      else pb.set(x + a, y + b, M.Metal, t, id);
    }
  }
  for (let a = 8; a < len - 3; a += 18) {
    for (let b = -1; b <= th; b++) {
      const tt = b === -1 || b === th ? 2 : 4;
      if (vertical) {
        pb.set(x + b, y + a, M.Metal, tt, id);
        pb.set(x + b, y + a + 1, M.Metal, 3, id);
      } else {
        pb.set(x + a, y + b, M.Metal, tt, id);
        pb.set(x + a + 1, y + b, M.Metal, 3, id);
      }
    }
  }
  pb.outline(id, true);
}

/** wall AC unit: casing, round fan grille with blades, side slats, status LED, bracket and rust drip */
export function acUnit(pb: PixelBuffer, x: number, y: number, w: number, h: number, seed = 1) {
  const r = rnd(seed);
  const id = pb.newObj(true);
  pb.rect(x, y, w, h, M.Metal, 3, id);
  pb.rect(x, y, w, 1, M.Metal, 5, id); // lit top edge
  pb.rect(x, y, 1, h, M.Metal, 4, id);
  pb.rect(x + w - 1, y, 1, h, M.Metal, 2, id);
  pb.rect(x, y + h - 1, w, 1, M.Metal, 1, id);
  // inset front
  pb.rect(x + 2, y + 2, w - 4, h - 4, M.Metal, 2, id);
  // fan: dark well, five swirled blades, a guard ring, a bolted hub and a lit rim
  const rad = Math.min((w - 4) * 0.42, (h - 4) * 0.48);
  const cx = x + 2 + Math.round((w - 4) * 0.38);
  const cy = y + Math.round(h / 2);
  const ext = Math.ceil(rad);
  for (let j = -ext; j <= ext; j++) {
    for (let i = -ext; i <= ext; i++) {
      const d = Math.sqrt(i * i + j * j);
      if (d > rad) continue;
      let t: number;
      if (d > rad - 1) t = i + j < 0 ? 5 : 2; // rim, lit top-left
      else if (d > rad - 2) t = 0; // shadow well just inside the rim
      else {
        const ang = Math.atan2(j, i) + d * 0.42;
        const k = Math.floor(((ang + Math.PI * 4) / (Math.PI * 2)) * 5) % 5;
        t = k % 2 === 0 ? 4 : 1; // swirled blades, bright and dark alternating
        if (Math.abs(d - rad * 0.58) < 0.55) t = 5; // guard ring over the blades
        if (d < 1.6) t = 3; // hub
      }
      pb.set(cx + i, cy + j, M.Metal, t, id);
    }
  }
  pb.set(cx, cy, M.Metal, 6, id); // hub bolt catches the light
  pb.set(cx - ext - 1, cy, M.Metal, 2, id); // guard cross stubs outside the ring
  pb.set(cx + ext + 1, cy, M.Metal, 2, id);
  // slats on the right
  for (let j = y + 3; j < y + h - 3; j += 2) pb.rect(x + w - 6, j, 4, 1, M.Metal, 1, id);
  pb.glow(x + w - 3, y + h - 3, r() < 0.5 ? GLOW.cyan : GLOW.green);
  // brackets and a rust drip underneath
  pb.rect(x + 2, y + h, 2, 2, M.Metal, 2, id);
  pb.rect(x + w - 4, y + h, 2, 2, M.Metal, 2, id);
  const dx = x + 3 + Math.floor(r() * (w - 6));
  for (let j = 0; j < 7; j++) if (j < 4 || j % 2 === 0) pb.set(dx, y + h + 2 + j, M.Rust, j < 3 ? 3 : 2, id);
  pb.outline(id);
}

/** louvred vent in a frame */
export function vent(pb: PixelBuffer, x: number, y: number, w: number, h: number) {
  const id = pb.newObj(true);
  pb.rect(x, y, w, h, M.Metal, 3, id);
  pb.rect(x, y, w, 1, M.Metal, 5, id);
  pb.rect(x + 1, y + 1, w - 2, h - 2, M.Metal, 1, id);
  for (let j = y + 2; j < y + h - 2; j += 2) {
    pb.rect(x + 1, j, w - 2, 1, M.Metal, 4, id);
    pb.rect(x + 1, j + 1, w - 2, 1, M.Metal, 0, id);
  }
  pb.outline(id);
}

/** wall lamp: bracket, hood and a bulb; returns nothing (the scene lights it) */
export function wallLamp(pb: PixelBuffer, x: number, y: number) {
  const id = pb.newObj(true);
  pb.rect(x - 4, y - 2, 4, 1, M.Metal, 3, id);
  pb.rect(x - 4, y - 3, 1, 5, M.Metal, 3, id);
  pb.rect(x - 1, y - 2, 5, 2, M.Metal, 4, id);
  pb.rect(x, y, 4, 3, M.Metal, 2, id);
  pb.rect(x, y, 4, 1, M.Metal, 5, id);
  pb.glowRect(x + 1, y + 3, 2, 2, GLOW.amberCore);
  pb.glow(x, y + 3, GLOW.amber);
  pb.glow(x + 3, y + 3, GLOW.amber);
  pb.outline(id);
}

/** pendant lamp: cord, conical shade, bulb */
export function pendant(pb: PixelBuffer, x: number, y: number, cord: number, shadeMat: M = M.Metal) {
  const id = pb.newObj(true);
  for (let j = 0; j < cord; j++) pb.set(x, y + j, M.Outline, 0, id);
  const sy = y + cord;
  const rows = [3, 5, 7];
  rows.forEach((wd, j) => {
    for (let i = 0; i < wd; i++) pb.set(x - Math.floor(wd / 2) + i, sy + j, shadeMat, i < wd / 3 ? 5 - Math.min(j, 1) : 3 - (i > wd * 0.7 ? 1 : 0), id);
  });
  pb.glowRect(x - 1, sy + 3, 3, 1, GLOW.amberCore);
  pb.glow(x - 2, sy + 3, GLOW.amber);
  pb.glow(x + 2, sy + 3, GLOW.amber);
  pb.outline(id, true);
}

/** a shelf with bottles, jars and tins in varied colours */
export function shelf(pb: PixelBuffer, x: number, y: number, w: number, seed: number) {
  const r = rnd(seed);
  const id = pb.newObj(true);
  let px = x + 1;
  while (px < x + w - 3) {
    const kind = r();
    if (kind < 0.4) {
      const hh = 5 + Math.floor(r() * 3);
      const amber = r() < 0.4;
      for (let j = 0; j < hh; j++) {
        const neck = j < 2;
        for (let i = neck ? 1 : 0; i < (neck ? 2 : 3); i++) pb.set(px + i, y - hh + j, amber ? M.Rust : M.Glass, i === 0 ? 5 : 3, id);
      }
      pb.set(px + 1, y - hh, M.Metal, 4, id);
      px += 4;
    } else if (kind < 0.75) {
      const hh = 3 + Math.floor(r() * 2);
      pb.rect(px, y - hh, 4, hh, M.Cloth, 3 + (r() < 0.5 ? 1 : 0), id);
      pb.rect(px, y - hh, 4, 1, M.Metal, 5, id);
      px += 5;
    } else {
      pb.rect(px, y - 4, 3, 4, M.Paint, 3, id);
      pb.set(px, y - 4, M.Paint, 5, id);
      px += 4;
    }
  }
  pb.rect(x, y, w, 1, M.Wood, 5, id);
  pb.rect(x, y + 1, w, 1, M.Wood, 3, id);
  pb.rect(x, y + 2, w, 1, M.Wood, 1, id);
  pb.outline(id, true);
}

/** counter: wood front with panel seams, metal kick plate, concrete top, and things on it */
export function counter(pb: PixelBuffer, x: number, y: number, w: number, h: number) {
  const id = pb.newObj(true);
  pb.rect(x, y, w, 3, M.Concrete, 5, id);
  pb.rect(x, y, w, 1, M.Concrete, 6, id);
  pb.rect(x, y + 3, w, h - 3, M.Wood, 3, id);
  for (let px = x + 8; px < x + w - 2; px += 10) {
    pb.rect(px, y + 4, 1, h - 6, M.Wood, 1, id);
    pb.rect(px + 1, y + 4, 1, h - 6, M.Wood, 4, id);
  }
  pb.rect(x, y + h - 2, w, 2, M.Metal, 2, id);
  pb.rect(x, y + 3, w, 1, M.Wood, 1, id);
  pb.outline(id, true);
}

/** things that live on a counter: register, kettle with steam, cups, a small plant */
export function counterTop(pb: PixelBuffer, x: number, y: number) {
  // register
  const reg = pb.newObj(true);
  pb.rect(x, y - 6, 8, 6, M.Metal, 3, reg);
  pb.rect(x, y - 6, 8, 1, M.Metal, 5, reg);
  pb.glowRect(x + 1, y - 5, 5, 2, GLOW.green);
  pb.rect(x + 1, y - 2, 6, 1, M.Metal, 1, reg);
  pb.outline(reg);
  // kettle with steam
  const k = pb.newObj(true);
  pb.rect(x + 12, y - 5, 5, 5, M.Metal, 4, k);
  pb.rect(x + 12, y - 5, 5, 1, M.Metal, 6, k);
  pb.rect(x + 17, y - 4, 2, 1, M.Metal, 4, k);
  pb.rect(x + 11, y - 3, 1, 2, M.Metal, 2, k);
  pb.outline(k);
  pb.glow(x + 14, y - 8, GLOW.white);
  pb.glow(x + 15, y - 10, "#9ab8c8");
  pb.glow(x + 14, y - 12, "#6a8294");
  // cups
  for (let i = 0; i < 2; i++) {
    const cup = pb.newObj(true);
    pb.rect(x + 22 + i * 5, y - 3, 3, 3, M.Concrete, 6, cup);
    pb.set(x + 25 + i * 5, y - 2, M.Concrete, 5, cup);
    pb.outline(cup);
  }
  // plant
  const p = pb.newObj(true);
  pb.rect(x + 34, y - 3, 4, 3, M.Rust, 3, p);
  for (const [dx, dy] of [[0, -6], [1, -8], [2, -6], [3, -7], [-1, -4], [4, -4]]) pb.rect(x + 34 + dx, y + dy, 1, 3, M.Cloth, 5, p);
  pb.outline(p);
}

/** bar stool */
export function stool(pb: PixelBuffer, x: number, y: number) {
  const id = pb.newObj(true);
  pb.rect(x, y, 7, 2, M.Metal, 4, id);
  pb.rect(x, y, 7, 1, M.Metal, 6, id);
  pb.rect(x + 1, y + 2, 1, 7, M.Metal, 3, id);
  pb.rect(x + 5, y + 2, 1, 7, M.Metal, 2, id);
  pb.rect(x + 1, y + 6, 5, 1, M.Metal, 3, id);
  pb.outline(id);
}

/** menu board with lines of lit text and a price column */
export function menuBoard(pb: PixelBuffer, x: number, y: number, w: number, h: number, seed: number) {
  const r = rnd(seed);
  const id = pb.newObj(true);
  pb.rect(x, y, w, h, M.Metal, 1, id);
  pb.rect(x, y, w, 1, M.Metal, 4, id);
  for (let j = 2; j < h - 1; j += 2) {
    const len = 5 + Math.floor(r() * (w - 14));
    pb.glowRect(x + 2, y + j, len, 1, GLOW.amberDeep);
    pb.glowRect(x + w - 6, y + j, 3, 1, GLOW.amber);
  }
  pb.outline(id);
}

/** neon sign with a steel frame, lit tubes and real text drawn with the px font */
export function neonSign(pb: PixelBuffer, x: number, y: number, w: number, h: number, label: string, kanji: string, accent: string) {
  const id = pb.newObj(true);
  pb.rect(x, y, w, h, M.Metal, 2, id);
  pb.rect(x, y, w, 1, M.Metal, 4, id);
  pb.rect(x + 1, y + 1, w - 2, h - 2, M.Glass, 0, id);
  pb.glowRect(x + 2, y + 2, w - 4, 1, GLOW.cyanDeep);
  pb.glowRect(x + 2, y + h - 3, w - 4, 1, GLOW.cyanDeep);
  pb.glowRect(x + 2, y + 2, 1, h - 4, GLOW.cyanDeep);
  pb.glowRect(x + w - 3, y + 2, 1, h - 4, GLOW.cyanDeep);
  glowFromCanvas(pb, x + 6, y + 4, w - 12, h - 8, (c) => {
    text(c, 0, 1, label, GLOW.white, 1);
  });
  // kanji-style glyph block and an accent underline
  glowFromCanvas(pb, x + w - 14, y + 3, 9, 9, (c) => {
    c.fillStyle = accent;
    for (const [i, j] of [[3, 0], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [3, 3], [3, 4], [1, 5], [3, 5], [5, 5], [2, 6], [4, 6]] as const) c.fillRect(i, j, 1, 1);
  });
  pb.outline(id);
}

/** window: steel frame with mullions and sill. Draw the interior first, then call this. */
export function windowFrame(pb: PixelBuffer, x: number, y: number, w: number, h: number, mullions: number[]) {
  const id = pb.newObj(true);
  const fr = (px: number, py: number, pw: number, ph: number, t: number) => pb.rect(px, py, pw, ph, M.Metal, t, id);
  fr(x, y, w, 3, 4);
  fr(x, y, w, 1, 6);
  fr(x, y + h - 3, w, 3, 3);
  fr(x, y, 3, h, 4);
  fr(x + w - 3, y, 3, h, 2);
  for (const mx of mullions) {
    fr(x + mx, y + 3, 2, h - 6, 3);
    pb.rect(x + mx, y + 3, 1, h - 6, M.Metal, 5, id);
  }
  // sill
  pb.rect(x - 2, y + h, w + 4, 2, M.Concrete, 5, id);
  pb.rect(x - 2, y + h, w + 4, 1, M.Concrete, 6, id);
  pb.rect(x - 2, y + h + 2, w + 4, 1, M.Concrete, 1, id);
  pb.outline(id);
}

/** diagonal reflection streaks across glass (lifts the pixels beneath by a ramp step) */
export function glassStreaks(pb: PixelBuffer, x: number, y: number, w: number, h: number, seed: number) {
  const r = rnd(seed);
  for (let k = 0; k < 4; k++) {
    const sx = x + Math.floor(r() * w) - Math.floor(h / 2);
    const wd = 1 + Math.floor(r() * 2);
    const amount = r() < 0.5 ? 1 : 2;
    for (let j = 0; j < h; j++) for (let i = 0; i < wd; i++) {
      const px = sx + Math.floor(j * 0.8) + i;
      if (px >= x && px < x + w) pb.shadow(px, y + j, 1, 1, amount);
    }
  }
}

/** door: frame, painted door with panels and a small window, handle, kick plate, push plate */
export function door(pb: PixelBuffer, x: number, y: number, w: number, h: number) {
  const id = pb.newObj(true);
  pb.rect(x - 3, y - 3, w + 6, h + 3, M.Concrete, 4, id);
  pb.rect(x - 3, y - 3, w + 6, 1, M.Concrete, 6, id);
  pb.rect(x, y, w, h, M.Paint, 3, id);
  // upper window
  pb.rect(x + 4, y + 3, w - 8, 12, M.Metal, 3, id);
  pb.rect(x + 5, y + 4, w - 10, 10, M.Glass, 3, id);
  // panels
  for (const [py, ph] of [[y + 18, 10], [y + 30, h - 38]] as const) {
    pb.rect(x + 4, py, w - 8, ph, M.Paint, 2, id);
    pb.rect(x + 4, py, w - 8, 1, M.Paint, 1, id);
    pb.rect(x + 4, py + ph - 1, w - 8, 1, M.Paint, 5, id);
    pb.rect(x + w - 5, py, 1, ph, M.Paint, 5, id);
  }
  pb.rect(x + 3, y, 1, h, M.Paint, 5, id);
  pb.rect(x + w - 4, y, 1, h, M.Paint, 1, id);
  pb.rect(x, y + h - 5, w, 5, M.Metal, 3, id);
  pb.rect(x, y + h - 5, w, 1, M.Metal, 5, id);
  // handle and push plate
  pb.rect(x + w - 7, y + 19, 2, 5, M.Metal, 6, id);
  pb.glowRect(x + 6, y + 18 + 11, 4, 1, GLOW.amberDeep);
  // thin lit gap along the bottom
  pb.glowRect(x + 2, y + h - 1, w - 4, 1, GLOW.amberDeep);
  pb.outline(id);
}

/** weatherproof electrical cabinet with hazard stripe and status LEDs */
export function cabinet(pb: PixelBuffer, x: number, y: number, w: number, h: number) {
  const id = pb.newObj(true);
  pb.rect(x, y, w, h, M.Metal, 3, id);
  pb.rect(x, y, w, 1, M.Metal, 5, id);
  pb.rect(x + 1, y + 2, w - 2, h - 5, M.Metal, 2, id);
  for (let i = 0; i < w - 2; i += 2) pb.rect(x + 1 + i, y + h - 3, 1, 2, M.Rust, 6, id);
  pb.glow(x + 2, y + 4, GLOW.green);
  pb.glow(x + 4, y + 4, GLOW.red);
  pb.rect(x + w - 4, y + 3, 2, 4, M.Metal, 5, id);
  pb.outline(id);
}

/** surveillance camera on a bracket with a small status LED */
export function camera(pb: PixelBuffer, x: number, y: number) {
  const id = pb.newObj(true);
  pb.rect(x, y, 2, 5, M.Metal, 3, id);
  pb.rect(x - 8, y + 1, 9, 3, M.Metal, 4, id);
  pb.rect(x - 8, y + 1, 9, 1, M.Metal, 6, id);
  pb.rect(x - 9, y + 2, 2, 2, M.Glass, 5, id);
  pb.glow(x - 5, y + 4, GLOW.red);
  pb.outline(id);
}

/** a cable that sags between two points, with small clamps */
export function cable(pb: PixelBuffer, x0: number, y0: number, x1: number, y1: number, sagPx: number) {
  const id = pb.newObj();
  const n = Math.abs(x1 - x0);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const y = Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sagPx);
    pb.set(Math.round(x0 + (x1 - x0) * t), y, M.Outline, 0, id);
    if (i % 17 === 8) pb.set(Math.round(x0 + (x1 - x0) * t), y + 1, M.Metal, 3, id);
  }
}

/** rust bloom: an irregular patch of rust that creeps over whatever is beneath, heaviest at its top */
export function rustPatch(pb: PixelBuffer, x: number, y: number, w: number, h: number, seed: number) {
  const r = rnd(seed);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const edge = Math.min(i, w - 1 - i, j, h - 1 - j) / Math.min(w, h) * 2;
      const dens = 0.75 - (j / h) * 0.35 + edge * 0.3;
      if (r() < dens * (0.55 + 0.45 * Math.sin((i + seed) * 0.7) * Math.cos(j * 0.9)) ) {
        const k = y * 0 + j;
        pb.set(x + i, y + k, M.Rust, 2 + (r() < 0.3 ? 1 : 0) + (j < h / 3 ? 1 : 0), 0);
      }
    }
  }
}

/** a glass-door cooler: steel frame, cool teal interior glow, shelves and bottle silhouettes */
export function cooler(pb: PixelBuffer, x: number, y: number, w: number, h: number, seed: number) {
  const r = rnd(seed);
  const id = pb.newObj(true);
  pb.rect(x, y, w, h, M.Metal, 3, id);
  pb.rect(x, y, w, 1, M.Metal, 5, id);
  pb.rect(x + 1, y + 2, w - 2, h - 4, M.Metal, 1, id);
  pb.glowRect(x + 2, y + 3, w - 4, h - 6, "#16546a");
  for (let sy = y + 3 + 7; sy < y + h - 5; sy += 7) pb.glowRect(x + 2, sy, w - 4, 1, "#0a2a3a");
  for (let sy = y + 3; sy < y + h - 8; sy += 7) {
    for (let bx = x + 3; bx < x + w - 4; bx += 3) {
      const hh = 3 + Math.floor(r() * 2);
      pb.glowRect(bx, sy + 6 - hh, 2, hh, r() < 0.3 ? "#e8a850" : "#4ac0d8");
    }
  }
  pb.glowRect(x + 2, y + 3, w - 4, 1, "#7af0ff");
  pb.outline(id);
}

/** value noise for weathering masks */
function wn(x: number, y: number) {
  const f = (a: number, b: number) => {
    let h = Math.imul(a + 91, 374761393) ^ Math.imul(b + 17, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ix = Math.floor(x), iy = Math.floor(y), tx = x - ix, ty = y - iy;
  const a = f(ix, iy), b = f(ix + 1, iy), c = f(ix, iy + 1), d = f(ix + 1, iy + 1);
  return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
}

/**
 * Ageing for painted metal: gravity-streaked rust that starts at seams and edges and runs down,
 * flaking paint (lighter chips), scratches, and cool verdigris near the bottom. It only repaints pixels
 * that are already Metal, so it follows each part's silhouette. Everything stays in the material ramps.
 */
export function ageMetal(pb: PixelBuffer, x: number, y: number, w: number, h: number, seed: number, amount = 1) {
  const r = rnd(seed);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const xx = x + i, yy = y + j;
      if (xx < 0 || yy < 0 || xx >= pb.w || yy >= pb.h) continue;
      const k = yy * pb.w + xx;
      if (pb.mat[k] !== M.Metal) continue;
      const t = pb.tone[k];
      // streak mask: noise stretched vertically so rust runs down the part
      const n = wn(xx * 0.55 + seed, yy * 0.11 + seed * 0.3) * 0.7 + wn(xx * 1.7, yy * 0.4) * 0.3;
      const nearEdge = pb.obj[k] !== pb.obj[k + 1] || pb.obj[k] !== pb.obj[k - 1] || pb.obj[k] !== pb.obj[k - pb.w] ? 0.12 : 0;
      const low = j / h;
      const rustMask = n + nearEdge + low * 0.12;
      if (rustMask > 0.86 - 0.06 * amount && t <= 5) {
        const deep = rustMask > 0.9;
        pb.mat[k] = M.Rust;
        pb.tone[k] = deep ? 3 : 2 + (t >= 4 ? 1 : 0);
      } else if (rustMask > 0.76 - 0.04 * amount && t <= 5) {
        pb.tone[k] = Math.max(0, t - 1); // dirty, darkened paint just before the rust
      } else if (r() < 0.02 * amount && t >= 2 && t <= 4) {
        pb.tone[k] = t + 1; // flaked paint / bare metal chip
      }
    }
  }
  // a few drip lines from the lowest rust pixels
  for (let i = 0; i < w; i++) {
    for (let j = h - 1; j >= 0; j--) {
      const xx = x + i, yy = y + j;
      if (xx < 0 || yy < 0 || xx >= pb.w || yy + 1 >= pb.h) continue;
      if (pb.mat[yy * pb.w + xx] !== M.Rust) continue;
      if (r() < 0.2 * amount) {
        const len = 2 + Math.floor(r() * 5);
        for (let q = 1; q <= len; q++) {
          const ty = yy + q;
          if (ty >= pb.h) break;
          const kk = ty * pb.w + xx;
          if (pb.mat[kk] === M.None || pb.mat[kk] === M.Outline) break;
          if (pb.mat[kk] === M.Metal) {
            pb.mat[kk] = M.Rust;
            pb.tone[kk] = q < len ? 2 : 1;
          } else if (pb.mat[kk] === M.Brick || pb.mat[kk] === M.Concrete) {
            pb.tone[kk] = Math.max(0, pb.tone[kk] - 1); // runoff on masonry stains it dark, not orange
          }
        }
      }
      break;
    }
  }
}

/** rain stains on concrete / brick: darker vertical streaks that start under ledges, plus a lighter salt edge */
export function waterStains(pb: PixelBuffer, x: number, y: number, w: number, h: number, seed: number, mats: M[] = [M.Concrete, M.Brick]) {
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const xx = x + i, yy = y + j;
      if (xx < 0 || yy < 0 || xx >= pb.w || yy >= pb.h) continue;
      const k = yy * pb.w + xx;
      if (!mats.includes(pb.mat[k])) continue;
      const n = wn(xx * 0.7 + seed, yy * 0.07 + seed);
      const fade = 1 - j / h;
      if (n * (0.55 + fade * 0.6) > 0.7) pb.tone[k] = Math.max(0, pb.tone[k] - 1);
    }
  }
}
