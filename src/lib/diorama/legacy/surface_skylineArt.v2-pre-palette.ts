import { mulberry32, rect, type Ctx } from "../px";
import { SKY, WORLD } from "../surface/surfaceConfig";

function lerpHex(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

/** night sky: banded gradient (no smooth fills, so it stays pixel-art), stars, a low pink glow */
export function drawSky(c: Ctx) {
  const { w, h } = WORLD;
  const bands = 54;
  for (let i = 0; i < bands; i++) {
    const t = i / (bands - 1);
    const col = t < 0.55 ? lerpHex(SKY.top, SKY.mid, t / 0.55) : lerpHex(SKY.mid, SKY.horizon, (t - 0.55) / 0.45);
    rect(c, 0, Math.floor((h * i) / bands), w, Math.ceil(h / bands) + 1, col);
  }
  // soft magenta bloom of the city on the horizon
  for (let i = 0; i < 9; i++) {
    c.globalAlpha = 0.045;
    rect(c, 0, 360 + i * 12, w, 12, SKY.glow);
  }
  c.globalAlpha = 1;
  const r = mulberry32(31);
  for (let i = 0; i < SKY.starCount; i++) {
    const x = Math.floor(r() * w);
    const y = Math.floor(Math.pow(r(), 1.7) * 300);
    c.globalAlpha = 0.3 + r() * 0.6;
    rect(c, x, y, 1, 1, r() < 0.2 ? "#ffd8f0" : "#cfe0ff");
  }
  c.globalAlpha = 1;
}

/**
 * Distant city: three receding layers of towers, each lighter and hazier than the last
 * in front of it, with scattered lit windows, rooftop structures and antennas.
 */
export function drawSkyline(c: Ctx) {
  const { w } = WORLD;
  const layers = [
    { base: 440, minH: 70, maxH: 200, body: "#1a2250", edge: "#2e3a78", win: "#7a8ad0", density: 0.05, seed: 7, gap: 3 },
    { base: 462, minH: 50, maxH: 150, body: "#141a42", edge: "#262f68", win: "#d8a85a", density: 0.07, seed: 13, gap: 2 },
    { base: 470, minH: 34, maxH: 100, body: "#0e1334", edge: "#1e2658", win: "#e8b860", density: 0.09, seed: 29, gap: 2 },
  ];
  for (const L of layers) {
    const r = mulberry32(L.seed);
    let x = -10;
    while (x < w) {
      const bw = 26 + Math.floor(r() * 46);
      const bh = L.minH + Math.floor(r() * (L.maxH - L.minH));
      const top = L.base - bh;
      rect(c, x, top, bw, bh, L.body);
      rect(c, x, top, 2, bh, L.edge);
      rect(c, x, top, bw, 2, L.edge);
      // rooftop structure
      const k = r();
      if (k < 0.3) rect(c, x + 6, top - 6, bw - 14, 6, L.body);
      else if (k < 0.55) {
        rect(c, x + Math.floor(bw / 2), top - 16, 1, 16, L.edge);
        rect(c, x + Math.floor(bw / 2) - 1, top - 17, 3, 1, "#e0507a");
      } else if (k < 0.7) rect(c, x + 4, top - 8, 10, 8, L.edge);
      // windows
      for (let wy = top + 6; wy < L.base - 4; wy += 6) {
        for (let wx = x + 4; wx < x + bw - 4; wx += 5) {
          if (r() < L.density) rect(c, wx, wy, 2, 3, L.win);
        }
      }
      x += bw + L.gap + Math.floor(r() * 6);
    }
    // haze between layers
    c.globalAlpha = 0.18;
    rect(c, 0, L.base - L.maxH - 20, w, L.maxH + 20, "#3a3a8a");
    c.globalAlpha = 1;
  }
}
