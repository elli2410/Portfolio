/**
 * The rear skyline of the building canvas: the cyan glass tower, the navy tower with its cap and cell columns,
 * the small dim tower, the mid tower behind the rooftop machinery, and the blue slab on the right.
 * Same positions as the original (reference coordinates). Atmospheric depth comes from stepping the whole
 * tower down the ramp (far = darker and lower contrast), not from tinting.
 */
import { mulberry32, type Ctx } from "../px";
import { GLOW, M } from "../proto/materials";
import type { Light } from "../proto/rampBuffer";
import * as P from "../proto/parts";
import { RefBuf } from "./ref";

function windows(
  rb: RefBuf, id: number, x0: number, x1: number, y0: number, y1: number, sx: number, sy: number, ww: number, wh: number,
  lit: number, cols: string[], seed: number, jitter = 0, hi: boolean | number = true,
) {
  const r = mulberry32(seed);
  for (let y = y0; y < y1; y += sy) {
    for (let x = x0; x < x1; x += sx) {
      if (r() < 0.04) continue;
      const jx = jitter ? Math.round((r() - 0.5) * jitter) : 0;
      const jy = jitter ? Math.round((r() - 0.5) * jitter) : 0;
      const on = r() < lit;
      rb.rect(x + jx, y + jy, ww, wh, M.Glass, on ? 2 : 1, id);
      if (on) {
        const col = cols[Math.floor(r() * cols.length)];
        rb.glow(x + jx, y + jy, ww, wh, col);
        const hiOn = hi === true || (typeof hi === "number" && ((x * 7 + y * 13) % 17) / 17 < hi);
        if (hiOn) rb.glow(x + jx, y + jy, ww, Math.max(1, Math.round(wh / 4)), "#e8fbff");
      }
    }
  }
}

/** natural vertical weathering: long dark rain streaks that fade out, a few paler wet streaks, thin seams */
function streaks(rb: RefBuf, id: number, x0: number, x1: number, y0: number, y1: number, seed: number, density = 1) {
  const r = mulberry32(seed);
  for (let x = x0; x < x1; x += (9 + Math.floor(r() * 14)) / density) {
    const len = 90 + r() * 260;
    const y = y0 + r() * Math.max(10, y1 - y0 - len);
    const wdt = 3 + Math.floor(r() * 4);
    rb.rect(x, y, wdt, len, M.Concrete, 0, id);
    rb.rect(x, y + len * 0.7, wdt, len * 0.3, M.Concrete, 1, id); // streak fades out at the bottom
    if (r() < 0.6) rb.rect(x + wdt, y + 20, 3, len * 0.6, M.Concrete, 2, id);
  }
}

export const TOWER_LIGHTS = (rb: RefBuf): Light[] => [
  /* the cyan tower's lit side bleeds a little cool light along its edge */
  rb.light(42, 300, 60, 0.35, "cool", { rw: 20, rh: 460, sy: 1 }),
  /* the navy tower's cap windows */
  rb.light(302, 105, 40, 0.3, "cool", { rw: 134, rh: 66 }),
  /* steel-blue moonlight on the right slab's lit edge and body; cool, low */
  rb.light(1105, 190, 120, 0.42, "cool", { rw: 20, rh: 700, sy: 1 }),
  /* cyan tower's pill base catches its own glow */
  rb.light(54, 640, 70, 0.45, "cool", { rw: 102, rh: 112 }),

];

export function drawTowers(c: Ctx) {
  const rb = new RefBuf(0, 0, 420, 400);
  const pb = rb.pb;
  const r = mulberry32(77);

  /* ---- navy tower with cap windows, cylinders, cell columns (behind everything else) ---- */
  {
    const id = pb.newObj(true);
    rb.rect(330, 40, 4, 70, M.Metal, 3, id); // mast
    rb.rect(326, 100, 12, 6, M.Metal, 3, id);
    rb.rect(302, 105, 134, 66, M.Concrete, 1, id); // cap frame
    rb.rect(302, 105, 134, 4, M.Concrete, 4, id);
    for (let i = 0; i < 5; i++) {
      rb.rect(311 + i * 25, 124, 20, 34, M.Glass, 1, id);
      rb.glow(313 + i * 25, 127, 16, 28, i % 2 ? "#1f7a96" : "#2a90a8");
      rb.glow(313 + i * 25, 127, 16, 4, "#8fe3f0");
    }
    rb.rect(302, 166, 134, 6, M.Concrete, 2, id);
    rb.rect(300, 170, 140, 400, M.Concrete, 0, id); // shaft
    rb.rect(332, 170, 3, 400, M.Concrete, 3, id);
    // left cylinder: banded profile, cool lit side
    const cx = rb.x(265), cw = rb.w(265, 40), cy = rb.y(175), ch = rb.h(175, 395);
    const prof = [0, 1, 2, 3, 4, 3, 2, 1, 1, 0, 0, 0, 0];
    for (let i = 0; i < cw; i++) pb.rect(cx + i, cy, 1, ch, M.Concrete, prof[Math.min(prof.length - 1, Math.floor((i / cw) * 12))], id);
    for (let y = 175; y < 570; y += 30) rb.rect(265, y, 40, 3, M.Concrete, 0, id); // ring seams
    pb.glowRect(cx + 1, cy, 1, ch, GLOW.cyanDeep); // lit seam edge
    // cell columns: dim teal/amber windows
    for (let y = 185; y < 560; y += 30) for (const x of [305, 322]) {
      if (r() < 0.05) continue;
      rb.rect(x, y, 14, 20, M.Glass, 0, id);
      if (r() < 0.55) {
        rb.glow(x + 2, y + 3, 10, 5, r() < 0.5 ? "#7a4a1e" : "#9a5a24");
        rb.glow(x + 2, y + 11, 10, 4, "#3a2a22");
      }
    }
    for (let y = 185; y < 560; y += 50) {
      rb.rect(382, y, 38, 34, M.Metal, 0, id);
      const on = r() < 0.85;
      rb.glow(386, y + 6, 30, 14, on ? "#c8902a" : "#1a2a3a");
      if (on) rb.glow(386, y + 6, 30, 3, "#f0c860");
    }
    rb.rect(355, 175, 14, 355, M.Metal, 1, id); // pipe
    rb.rect(355, 175, 4, 355, M.Metal, 3, id);
    pb.outline(id, true);
    pb.shadow(rb.x(265), rb.y(105), rb.w(265, 175), rb.h(105, 470), -1);
  }
  // small dim tower tucked behind
  {
    const id = pb.newObj(true);
    rb.rect(222, 312, 48, 270, M.Concrete, 0, id);
    rb.rect(222, 312, 6, 270, M.Concrete, 2, id);
    windows(rb, id, 232, 262, 326, 570, 18, 24, 10, 12, 0.4, ["#8a5a20", "#b8802a"], 11, 0, false);
    pb.shadow(rb.x(222), rb.y(312), rb.w(222, 48), rb.h(312, 270), -1);
  }
  // mid tower (grey-blue box behind the rooftop machinery)
  {
    const id = pb.newObj(true);
    rb.rect(450, 330, 162, 380, M.Concrete, 1, id);
    rb.rect(450, 330, 162, 5, M.Concrete, 4, id);
    rb.rect(450, 335, 6, 375, M.Concrete, 3, id);
    for (const px of [462, 522]) {
      rb.rect(px, 345, 52, 78, M.Metal, 0, id);
      rb.rect(px, 345, 52, 3, M.Metal, 3, id);
      rb.rect(px, 345, 3, 78, M.Metal, 3, id);
      rb.rect(px + 49, 345, 3, 78, M.Metal, 1, id);
      for (let y = 358; y < 420; y += 12) rb.rect(px + 4, y, 44, 2, M.Metal, 2, id);
      rb.rect(px + 24, 345, 3, 78, M.Metal, 2, id);
    }
    streaks(rb, id, 462, 604, 440, 700, 78, 0.8);
    windows(rb, id, 462, 600, 440, 690, 30, 26, 24, 18, 0.3, ["#3a6684", "#4a7a98", "#3a6684", "#5a8aa0", "#a8843c"], 21, 5, 0.1);
    for (let i = 0; i < 30; i++) rb.rect(518 + i * 3, 380 + i * 4, 4, 5, M.Rust, i % 2 ? 4 : 5, id); // diagonal copper pipe
    for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) {
      rb.rect(579 + i * 11, 216 + j * 12, 8, 8, M.Glass, 0, id);
      rb.glow(579 + i * 11, 216 + j * 12, 8, 8, j % 2 ? "#a88a2a" : "#6ab890");
    }
    pb.outline(id, true);
    pb.shadow(rb.x(450), rb.y(330), rb.w(450, 162), rb.h(330, 380), -1);
  }

  /* ---- left: cyan glass tower with spire, rounded cap, pill-shaped lower section ---- */
  {
    const id = pb.newObj(true);
    const bx = 42, bw = 126;
    rb.rect(70, 175, 5, 120, M.Metal, 4, id); // spire
    rb.rect(80, 205, 3, 90, M.Metal, 2, id);
    rb.rect(66, 168, 13, 8, M.Metal, 5, id);
    rb.rect(bx + 18, 282, bw - 36, 16, M.Glass, 2, id);
    rb.rect(bx + 8, 292, bw - 16, 14, M.Glass, 2, id);
    rb.rect(bx, 300, bw, 480, M.Glass, 2, id);
    rb.rect(bx + bw - 14, 300, 14, 450, M.Glass, 0, id); // shaded right side
    rb.glow(bx, 300, 14, 480, "#1d8aa6"); // glowing left face
    rb.glow(bx, 300, 5, 480, "#7ae8f8");
    rb.glow(bx + 18, 282, bw - 36, 3, "#5ad0e8");
    windows(rb, id, 62, 152, 318, 640, 16, 15, 11, 10, 0.86, ["#2ab0c8", "#3ad8ec", "#2ab0c8"], 5, 3);
    // pill-shaped lower section
    rb.rect(bx + 12, 640, bw - 24, 112, M.Glass, 2, id);
    rb.rect(bx + 12, 640, 6, 112, M.Glass, 4, id);
    rb.rect(bx + 24, 650, bw - 48, 100, M.Glass, 1, id);
    for (let y = 660; y < 745; y += 14) rb.rect(bx + 30, y, bw - 60, 2, M.Glass, 3, id);
    rb.rect(bx + 28, 650, 3, 96, M.Metal, 3, id);
    const ex = rb.x(bx + bw / 2), ey = rb.y(752);
    for (let j = 0; j < 12; j++) {
      const half = Math.round(Math.sqrt(1 - (j / 12) ** 2) * ((bw - 24) / 6));
      pb.rect(ex - half, ey + j, half * 2 + 1, 1, M.Glass, j > 9 ? 1 : 2, id);
    }
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
      rb.rect(62 + i * 15, 800 + j * 18, 9, 11, M.Glass, 0, id);
      if (r() < 0.7) rb.glow(62 + i * 15, 800 + j * 18, 9, 11, r() < 0.5 ? "#2a5a9a" : "#3a78c0");
    }
    pb.outline(id, true);
    pb.shadow(rb.x(42), rb.y(168), rb.w(42, 126), rb.h(168, 620), -1);
  }

  /* ---- right: blue slab with a lit window grid, cap and chimney ---- */
  {
    const id = pb.newObj(true);
    const rx0 = 1105, rw = 150;
    rb.rect(1140, 146, 3, 46, M.Metal, 3, id);
    rb.rect(1150, 156, 3, 36, M.Metal, 2, id);
    rb.rect(1165, 128, 70, 62, M.Concrete, 1, id);
    rb.rect(1165, 128, 70, 4, M.Concrete, 4, id);
    const cx = rb.x(1180), cw = rb.w(1180, 36);
    for (let i = 0; i < cw; i++) pb.rect(cx + i, rb.y(130), 1, rb.h(130, 40), M.Metal, [3, 5, 6, 5, 4, 3, 2, 1][Math.min(7, Math.floor((i / cw) * 8))], id);
    rb.rect(1176, 168, 44, 8, M.Metal, 2, id);
    rb.rect(rx0, 190, rw, 700, M.Concrete, 1, id);
    rb.rect(rx0, 190, 12, 700, M.Concrete, 3, id);
    rb.rect(rx0, 190, 4, 700, M.Concrete, 5, id);
    rb.rect(rx0 + rw - 14, 190, 14, 700, M.Concrete, 0, id);
    rb.rect(rx0, 255, rw, 20, M.Concrete, 0, id);
    for (let y = 300; y < 880; y += 69) { rb.rect(rx0 + 4, y + 18, rw - 18, 3, M.Concrete, 2, id); rb.rect(rx0 + 4, y + 21, rw - 18, 2, M.Concrete, 0, id); }
    for (const px of [1126, 1181, 1236]) rb.rect(px, 280, 3, 600, M.Concrete, 2, id);
    streaks(rb, id, rx0 + 14, rx0 + rw - 18, 280, 880, 77);
    windows(rb, id, 1122, 1244, 290, 880, 21, 23, 13, 12, 0.42, ["#c8983c", "#c8983c", "#b88a38", "#c8983c", "#c8983c", "#b88a38", "#c8983c", "#9cc4d2", "#4aa8c0"], 9, 3, 0.08);
    pb.outline(id, true);
    pb.shadow(rb.x(1105), rb.y(128), rb.w(1105, 150), rb.h(128, 760), -1);
  }

  rb.render(c, TOWER_LIGHTS(rb));
  void P;
}
