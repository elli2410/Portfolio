/**
 * A parked bicycle seen from the side: two spoked wheels, diamond frame, saddle,
 * handlebars with a basket, a chain guard and a kickstand. Draws in its own
 * canvas (BIKE_W x BIKE_H); the wheels touch the bottom row.
 */
import { rect, type Ctx } from "../px";

export const BIKE_W = 40;
export const BIKE_H = 24;

function ring(c: Ctx, cx: number, cy: number, r: number, col: string) {
  for (let a = 0; a < 360; a += 4) {
    const x = Math.round(cx + Math.cos((a * Math.PI) / 180) * r);
    const y = Math.round(cy + Math.sin((a * Math.PI) / 180) * r);
    rect(c, x, y, 1, 1, col);
  }
}
function seg(c: Ctx, x0: number, y0: number, x1: number, y1: number, col: string, w = 1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= n; i++) {
    const t = n ? i / n : 0;
    rect(c, Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), w, w, col);
  }
}

export function drawBicycle(c: Ctx) {
  const wy = 15; // wheel centre y
  const rw = 8;
  const bx = 9; // rear wheel centre x
  const fx = 31; // front wheel centre x
  // soft contact shadow
  c.globalAlpha = 0.4;
  rect(c, 3, 23, 36, 1, "#000000");
  c.globalAlpha = 1;
  // wheels: dark tyre, pale rim, sparse spokes, hub
  for (const x of [bx, fx]) {
    ring(c, x, wy, rw, "#0c0c18");
    ring(c, x, wy, rw - 1, "#2a2a3c");
    ring(c, x, wy, rw - 2, "#8a94b0");
    for (let a = 0; a < 180; a += 30) {
      const dx = Math.cos((a * Math.PI) / 180) * (rw - 3);
      const dy = Math.sin((a * Math.PI) / 180) * (rw - 3);
      seg(c, Math.round(x - dx), Math.round(wy - dy), Math.round(x + dx), Math.round(wy + dy), "#4a5270");
    }
    rect(c, x - 1, wy - 1, 3, 3, "#c8ccd8");
  }
  // frame: seat tube, top tube, down tube, chain stay, seat stay, fork
  const FR = "#c8402e";
  const FR_L = "#f07a5a";
  const seatTop: [number, number] = [14, 6];
  const head: [number, number] = [27, 7];
  const crank: [number, number] = [17, 16];
  seg(c, bx, wy, crank[0], crank[1], FR); // chain stay
  seg(c, bx, wy, seatTop[0], seatTop[1], FR); // seat stay
  seg(c, crank[0], crank[1], seatTop[0], seatTop[1], FR); // seat tube
  seg(c, seatTop[0], seatTop[1], head[0], head[1], FR); // top tube
  seg(c, crank[0], crank[1], head[0], head[1], FR); // down tube
  seg(c, head[0], head[1], fx, wy, FR); // fork
  seg(c, seatTop[0], seatTop[1] - 0, head[0], head[1], FR_L); // top-tube highlight
  // chain guard and pedal
  rect(c, 15, 15, 5, 3, "#2a2a3c");
  rect(c, 16, 18, 4, 1, "#0c0c18");
  // saddle and post
  seg(c, 14, 6, 13, 3, "#2a2a3c");
  rect(c, 10, 2, 7, 2, "#1a1a28");
  rect(c, 10, 2, 7, 1, "#4a4a62");
  // handlebars, stem and basket
  seg(c, 27, 7, 28, 3, "#2a2a3c");
  rect(c, 27, 2, 5, 1, "#1a1a28");
  rect(c, 31, 3, 2, 2, "#1a1a28");
  rect(c, 30, 8, 8, 5, "#3a2a1e");
  rect(c, 30, 8, 8, 1, "#8a6a40");
  for (let i = 0; i < 4; i++) rect(c, 31 + i * 2, 9, 1, 4, "#6a4a2a");
  // headlamp
  rect(c, 33, 5, 2, 2, "#ffe8a0");
  // kickstand
  seg(c, 13, 17, 11, 23, "#2a2a3c");
}
