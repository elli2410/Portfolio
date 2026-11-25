/**
 * The left complex: brick terrace roof, louvre window, gable, windows and neon L-pipe, the dark annex storey with
 * its sloped glass, the AC units, the cyan screen panel, the brick band, the yellow-door shopfront with its CRT
 * window, the foot steps, the outer staircase, the satellite dish and the street lamp. Element-for-element from the
 * original's reference coordinates; materials, lighting and palette follow the rebuilt floors.
 * Warm light is concentrated (lamp, door, CRT window); the rest of the complex stays navy and steel with cyan.
 */
import { GLOW, M } from "../proto/materials";
import type { Light } from "../proto/rampBuffer";
import * as P from "../proto/parts";
import * as G from "./groundParts";
import * as S from "./structureParts";
import { RefBuf } from "./ref";
import type { Ctx } from "../px";

/** a framed window: steel frame, glass pane (emissive or dark), optional mullion cross */
function win(rb: RefBuf, rx: number, ry: number, rw: number, rh: number, pane: string | null, paneHi: string | null, cross = true) {
  const pb = rb.pb;
  const id = pb.newObj(true);
  rb.rect(rx, ry, rw, rh, M.Metal, 3, id);
  rb.rect(rx, ry, rw, 3, M.Metal, 5, id);
  const x = rb.x(rx) + 1, y = rb.y(ry) + 1, w = rb.w(rx, rw) - 2, h = rb.h(ry, rh) - 2;
  if (pane) {
    pb.glowRect(x, y, w, h, pane);
    if (paneHi) pb.glowRect(x, y, w, Math.max(1, Math.round(h / 5)), paneHi);
    for (let j = y + 3; j < y + h - 1; j += 3) pb.glowRect(x, j, w, 1, "#22465e"); // blind slats
    pb.glowRect(x + 1, y + h - 3, Math.max(1, Math.floor(w / 3)), 2, "#6a8aa0"); // reflected glow low in the pane
  } else pb.rect(x, y, w, h, M.Glass, 1, id);
  if (cross) {
    pb.rect(x + Math.floor(w / 2), y, 1, h, M.Metal, 3, id);
    pb.rect(x, y + Math.floor(h / 2), w, 1, M.Metal, 3, id);
  }
  pb.outline(id);
}

/** a wall air-conditioner: body, big fan, status LED */
function ac(rb: RefBuf, rx: number, ry: number, rw: number, rh: number, seed: number) {
  const pb = rb.pb;
  const id = pb.newObj(true);
  rb.rect(rx, ry, rw, rh, M.Metal, 3, id);
  rb.rect(rx, ry, rw, 3, M.Metal, 5, id);
  rb.rect(rx, ry, 3, rh, M.Metal, 4, id);
  rb.rect(rx + rw - 3, ry, 3, rh, M.Metal, 1, id);
  rb.rect(rx, ry + rh - 3, rw, 3, M.Metal, 1, id);
  const w = rb.w(rx, rw), h = rb.h(ry, rh), x = rb.x(rx), y = rb.y(ry);
  pb.rect(x + 2, y + 2, w - 4, h - 4, M.Metal, 2, id);
  G.fanDisc(pb, id, x + Math.round(w * 0.4), y + Math.round(h / 2), Math.min((w - 4) * 0.36, (h - 4) * 0.46));
  for (let j = y + 3; j < y + h - 3; j += 2) pb.rect(x + w - 6, j, 4, 1, M.Metal, 1, id);
  pb.glow(x + w - 3, y + h - 3, seed % 2 ? GLOW.cyan : GLOW.green);
  P.ageMetal(pb, x, y, w, h, 300 + seed, 0.55); // AC units are a believable rust source
  pb.outline(id);
}

export const LEFT_LIGHTS = (rb: RefBuf): Light[] => [
  /* street lamp: the strongest warm source in the complex; lights the orange-side AC, the stairs, the pole */
  rb.light(150, 880, 100, 0.62, "warm", { rw: 40, rh: 30, sy: 1.0 }),
  /* the main block's cool spill and the shop's warm leak meet the annex at the seam */
  rb.light(600, 800, 100, 0.34, "cool", { rw: 20, rh: 200 }),
  rb.light(600, 1000, 90, 0.3, "warm", { rw: 20, rh: 200 }),
  rb.light(120, 1140, 60, 0.28, "cool", { rw: 60, rh: 90 }),
  /* lower-left corner: faint cool rim light so the pole, dish and cabinet separate from the dark */
  rb.light(30, 1000, 22, 0.5, "cool", { rw: 6, rh: 230 }),
  rb.light(80, 1075, 36, 0.5, "cool", { rw: 20, rh: 20 }),
  rb.light(132, 1170, 30, 0.45, "cool", { rw: 70, rh: 4 }),
  /* yellow door and the CRT window: warm, local */
  rb.light(224, 1058, 60, 0.5, "warm", { rw: 82, rh: 156 }),
  rb.light(360, 1124, 22, 0.8, "warm", { rw: 8, rh: 6, clip: { x: 342, y: 1082, w: 114, h: 74 } }),
  /* cool: CRT screen, cyan panel, L-pipe, greenhouse, dark door edge, pale windows */
  rb.light(414, 1120, 40, 0.7, "cool", { rw: 32, rh: 26, clip: { x: 342, y: 1082, w: 114, h: 74 } }),
  rb.light(455, 935, 70, 0.7, "cool", { rw: 143, rh: 66 }),
  rb.light(522, 740, 45, 0.55, "cool", { rw: 120, rh: 15 }),
  rb.light(632, 702, 40, 0.5, "cool", { rw: 13, rh: 55 }),
  rb.light(440, 548, 45, 0.5, "cool", { rw: 70, rh: 48 }),
  rb.light(515, 1124, 25, 0.4, "cool", { rw: 3, rh: 76 }),
  rb.light(447, 700, 35, 0.4, "cool", { rw: 66, rh: 64 }),
  rb.light(520, 704, 30, 0.35, "cool", { rw: 44, rh: 60 }),
  /* small warm lamps */
  rb.light(556, 506, 28, 0.55, "warm", { rw: 10, rh: 34 }),
  rb.light(456, 772, 25, 0.5, "warm", { rw: 55, rh: 16 }),
  /* brick band: amber lit tiles; the foot steps */
  rb.light(196, 1010, 30, 0.25, "warm", { rw: 300, rh: 14 }),
  rb.light(440, 1180, 36, 0.3, "warm", { rw: 66, rh: 48 }),
];

export function drawLeftComplex(c: Ctx) {
  const rb = new RefBuf(0, 130, 200, 270);
  const pb = rb.pb;

  /* ---- dark base wall behind the lower shopfronts ---- */
  {
    const id = pb.newObj();
    rb.rect(135, 1046, 485, 182, M.Concrete, 0, id);
    for (let y = 1058; y < 1224; y += 12) rb.rect(135, y, 485, 1, M.Concrete, 1, id);
  }

  /* ---- greenhouse panels peeking from behind the foliage + the cable ---- */
  {
    const id = pb.newObj(true);
    rb.rect(440, 548, 70, 48, M.Metal, 1, id);
    for (let j = 0; j < 4; j++) rb.glow(446, 554 + j * 10, 58, 5, j % 2 ? "#238aa0" : "#4ac0d4");
    pb.outline(id);
    rb.line(380, 545, 440, 520, M.Metal, 4, id);
  }

  /* ---- brick terrace roof: lit courses on top, darker courses below, a ledge ---- */
  {
    const base = pb.newObj();
    rb.rect(160, 625, 360, 170, M.Concrete, 0, base);
    // a proper top course, then the walls below it
    const topY = rb.y(626);
    P.brickWall(pb, rb.x(165), topY, rb.w(165, 355), rb.h(626, 14), 44);
    P.brickWall(pb, rb.x(170), rb.y(640), rb.w(170, 330), rb.h(640, 70), 41);
    pb.shadow(rb.x(170), rb.y(640), rb.w(170, 330), rb.h(640, 70), -1);
    P.brickWall(pb, rb.x(165), rb.y(700), rb.w(165, 360), rb.h(700, 90), 42);
    P.brickWall(pb, rb.x(400), rb.y(630), rb.w(400, 120), rb.h(630, 70), 43);
    pb.shadow(rb.x(400), rb.y(630), rb.w(400, 120), rb.h(630, 70), -1);

    /* brick-by-brick variation: find each brick (a run of brick pixels), give it its own tone, so the coursing reads */
    const x0 = rb.x(160), y0 = topY, ww = rb.w(160, 360), yEnd = rb.y(795);
    const hsh = (a: number, b: number, s: number) => { const v = Math.sin(a * 12.9898 + b * 78.233 + s * 37.719) * 43758.5453; return v - Math.floor(v); };
    const runStart = new Int32Array(pb.w * pb.h).fill(-1);
    const runTop = new Int32Array(pb.w * pb.h).fill(-1);
    for (let Y = y0; Y < yEnd && Y < pb.h; Y++) {
      let X = x0;
      while (X < x0 + ww && X < pb.w) {
        const k0 = Y * pb.w + X;
        if (pb.mat[k0] !== M.Brick) { X++; continue; }
        const sx = X;
        let ex = X;
        while (ex < x0 + ww && ex < pb.w && pb.mat[Y * pb.w + ex] === M.Brick) ex++;
        const above = (Y - 1) * pb.w + sx;
        const top = Y > y0 && runStart[above] === sx ? runTop[above] : Y;
        const h = hsh(sx, top, 3);
        const h2 = hsh(sx, top, 9);
        for (let x = sx; x < ex; x++) {
          const k = Y * pb.w + x;
          runStart[k] = sx;
          runTop[k] = top;
          let d = h < 0.18 ? -1 : h < 0.55 ? 0 : h < 0.82 ? 1 : 2;
          if (hsh(x, Y, 5) > 0.93) d += hsh(x, Y, 6) > 0.5 ? 1 : -1; // a speck of texture inside the brick
          pb.tone[k] = Math.max(0, Math.min(6, pb.tone[k] + d));
          if (h >= 0.93 && h < 0.97) { pb.mat[k] = M.Concrete; pb.tone[k] = Math.max(1, Math.min(4, pb.tone[k] - 1)); } // an odd blue-grey brick
          if (h >= 0.97) pb.tone[k] = 0; // a nearly black, burnt brick
          // top course: selective lit bricks along the top edge
          if (top < topY + 4 && Y < topY + 2 && h2 > 0.55) pb.tone[k] = 6;
        }
        X = ex;
      }
    }
    /* mortar reads as dark lines; leftover rust streaks on the roof become dark damp runoff */
    for (let Y = y0; Y < yEnd && Y < pb.h; Y++) for (let X = x0; X < x0 + ww && X < pb.w; X++) {
      const k = Y * pb.w + X;
      if (pb.mat[k] === M.Rust) { pb.mat[k] = M.Concrete; pb.tone[k] = 0; }
      else if (pb.mat[k] === M.Concrete && runStart[k] < 0 && pb.tone[k] > 0) pb.tone[k] = 0;
      const damp = Math.sin(X * 0.5 + Y * 0.07) * Math.sin(X * 0.11 - Y * 0.3);
      if (damp > 0.82 && Y > y0 + (yEnd - y0) * 0.45 && pb.mat[k] === M.Brick) pb.tone[k] = Math.max(0, pb.tone[k] - 1);
    }
    const ledge = pb.newObj(true);
    rb.rect(160, 780, 460, 12, M.Concrete, 3, ledge);
    rb.rect(160, 780, 460, 3, M.Concrete, 6, ledge);
    rb.shadow(160, 792, 460, 16, -1);
  }

  /* ---- big louvre window up top, lamps, copper conduit ---- */
  {
    const id = pb.newObj(true);
    rb.rect(470, 500, 120, 86, M.Metal, 3, id);
    rb.rect(470, 500, 120, 3, M.Metal, 5, id);
    rb.rect(474, 504, 112, 78, M.Glass, 0, id);
    for (let y = 510; y < 580; y += 9) rb.rect(476, y, 108, 2, M.Metal, 2, id);
    pb.outline(id);
    rb.glow(556, 506, 10, 12, GLOW.amberDeep);
    rb.glow(556, 506, 10, 3, GLOW.amber);
    rb.glow(556, 530, 10, 10, GLOW.orange);
    rb.rect(550, 540, 3, 110, M.Rust, 4, id);
  }
  /* ---- gable cut with dark glass ---- */
  {
    const id = pb.newObj(true);
    rb.rect(525, 650, 60, 50, M.Glass, 0, id);
    rb.line(525, 696, 565, 650, M.Metal, 4, id);
    rb.line(565, 650, 592, 696, M.Metal, 4, id);
    pb.outline(id);
  }
  /* ---- two small windows with lit pale panes, lamps below ---- */
  win(rb, 447, 700, 66, 64, "#3a6a88", "#5fb0c8");
  win(rb, 520, 704, 44, 60, "#2f5a78", "#4a9ab4");
  rb.glow(456, 772, 14, 16, GLOW.amberDeep);
  rb.glow(497, 772, 14, 16, GLOW.orange);
  rb.glow(456, 772, 14, 4, GLOW.amber);
  rb.glow(497, 772, 14, 4, GLOW.amber);
  /* ---- the cyan neon L-pipe (a tube pair, glowing) ---- */
  for (let i = 0; i < 40; i++) {
    rb.glow(522 + i * 3, 740, 4, 8, "#8af0ff");
    rb.glow(522 + i * 3, 748, 4, 7, GLOW.cyanDeep);
    rb.glow(522 + i * 3, 740, 4, 2, "#e8fcff");
  }
  rb.glow(632, 702, 8, 55, "#8af0ff");
  rb.glow(640, 702, 5, 55, GLOW.cyanDeep);
  rb.glow(632, 702, 2, 55, "#e8fcff");

  /* ---- annex upper storey: dark wall, siding at the right, sloped glass window ---- */
  {
    const id = pb.newObj();
    rb.rect(195, 792, 425, 218, M.Concrete, 0, id);
    G.siding(pb, rb.x(400), rb.y(800), rb.w(400, 220), rb.h(800, 200), 44);
    pb.shadow(rb.x(400), rb.y(800), rb.w(400, 220), rb.h(800, 200), -1);
    const w = pb.newObj(true);
    rb.rect(215, 785, 138, 100, M.Metal, 3, w);
    rb.rect(218, 788, 132, 94, M.Glass, 0, w);
    for (let i = 0; i < 40; i++) rb.rect(218 + i * 3, 880 - i * 2, 3, 3, M.Glass, 3, w); // glare diagonal
    for (let i = 0; i < 30; i++) rb.rect(250 + i * 3, 880 - i * 2, 3, 2, M.Glass, 2, w);
    rb.rect(283, 788, 3, 94, M.Metal, 4, w);
    pb.outline(w);
  }
  /* ---- diagonal roof-hip trim: a thin amber neon line, dark steel beneath ---- */
  for (let i = 0; i < 160; i++) {
    rb.rect(540 + i * 0.6, 800 + i * 0.9, 2, 4, M.Metal, 1, 0);
    if (i % 3 !== 2) rb.glow(540 + i * 0.6, 798 + i * 0.9, 2, 3, i % 8 === 0 ? "#e08a3a" : i % 4 === 0 ? "#b86a2c" : "#8a4c24"); // dim copper trim with a few brighter points
  }
  /* ---- AC units ---- */
  ac(rb, 402, 842, 90, 66, 0);
  rb.rect(480, 850, 3, 40, M.Metal, 3, 0);
  ac(rb, 202, 917, 98, 73, 1);
  /* ---- the pale-cyan screen panel with a figure and bars ---- */
  {
    const id = pb.newObj(true);
    rb.rect(455, 935, 143, 66, M.Metal, 4, id);
    pb.outline(id);
    rb.glow(458, 938, 137, 60, "#7aa8bc");
    rb.glow(462, 942, 129, 52, "#2a6e8a");
    rb.glow(462, 942, 129, 6, "#5aa8c0");
    rb.glow(520, 952, 24, 30, "#1c5a74");
    pb.glowRect(rb.x(532) - 1, rb.y(960) - 1, 3, 3, "#d8e8ec");
    for (let k = 0; k < 4; k++) rb.glow(552 + k * 9, 962, 5, 22, "#9ccadc");
    for (let k = 0; k < 6; k++) rb.glow(470 + k * 8, 976, 5, 12 - (k % 3) * 3, "#7ac0d8");
  }

  /* ---- brick band with amber lit tiles ---- */
  {
    P.brickWall(pb, rb.x(192), rb.y(1000), rb.w(192, 410), rb.h(1000, 46), 51);
    for (let k = 0; k < 12; k++) {
      rb.glow(196 + k * 9, 1010, 20, 14, k % 3 ? "#7a4a34" : "#a8683a");
      rb.glow(196 + k * 9, 1010, 20, 3, "#f0c080");
    }
    rb.glow(192, 1000, 410, 4, GLOW.orange);
    rb.shadow(192, 1004, 410, 3, -1);
    rb.shadow(192, 1046, 410, 14, -1);
  }
  /* ---- grey panel, window, dark door with cyan edge ---- */
  {
    const id = pb.newObj(true);
    rb.rect(515, 1050, 66, 150, M.Concrete, 2, id);
    rb.rect(515, 1050, 66, 4, M.Concrete, 4, id);
    pb.outline(id);
    const d = pb.newObj(true);
    rb.rect(515, 1124, 62, 76, M.Glass, 0, d);
    rb.glow(515, 1124, 62, 3, GLOW.cyan);
    rb.glow(515, 1124, 3, 76, GLOW.cyanDeep);
    pb.outline(d);
  }
  {
    const id = pb.newObj(true);
    rb.rect(457, 1075, 56, 105, M.Metal, 2, id);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) {
      const lit = (i + j * 2) % 7 === 0;
      rb.rect(461 + i * 17, 1080 + j * 20, 14, 16, M.Glass, 1, id);
      if (lit) rb.glow(461 + i * 17, 1080 + j * 20, 14, 16, "#2a6a88");
    }
    pb.outline(id);
  }

  /* ---- the yellow door shopfront: steel frame, amber slats with varied brightness, a dark gap, a handle ---- */
  {
    const id = pb.newObj(true);
    rb.rect(224, 1058, 82, 156, M.Metal, 2, id);
    rb.rect(224, 1058, 82, 3, M.Metal, 4, id);
    pb.outline(id);
    rb.glow(230, 1064, 70, 148, "#2a1a0c"); // dark behind the slats
    const tones = ["#a8742c", "#8a5c24", "#b88636", "#6e4a1e", "#9a6c2c", "#7a5222"];
    let k = 0;
    for (let y = 1066; y < 1208; y += 9) {
      const fade = 1 - (y - 1066) / 220; // brighter near the top, darker toward the street
      const col = tones[(k * 5 + (k >> 1)) % tones.length];
      rb.glow(232, y, 66, 6, fade < 0.4 ? col.replace(/^#(..)(..)(..)$/, (_m, a, b, c2) => "#" + [a, b, c2].map((h) => Math.round(parseInt(h, 16) * 0.78).toString(16).padStart(2, "0")).join("")) : col);
      rb.glow(232, y, 66, 1, k % 3 === 0 ? "#d8aa5c" : fade > 0.5 ? "#c09048" : "#9a7438"); // lit lip of each slat
      rb.glow(232, y + 6, 66, 3, "#3a2410"); // shadow gap under the slat
      k++;
    }
    // the gap between the two door leaves, and a handle on each side of it
    rb.glow(262, 1064, 6, 148, "#140c06");
    rb.rect(254, 1130, 5, 26, M.Metal, 5, id);
    rb.rect(270, 1130, 5, 26, M.Metal, 5, id);
    rb.rect(255, 1130, 2, 26, M.Metal, 6, id);
    rb.glow(230, 1064, 70, 3, "#d8b068"); // lit top edge
    rb.glow(210, 1070, 6, 140, GLOW.orange); // vertical neon strip
    P.brickWall(pb, rb.x(306), rb.y(1050), rb.w(306, 36), rb.h(1050, 170), 52);
  }
  /* ---- window: a small room with a shelf, a desk, a lamp, a seated silhouette and a glowing CRT ---- */
  {
    const id = pb.newObj(true);
    rb.rect(336, 1076, 126, 86, M.Rust, 3, id);
    rb.rect(336, 1076, 126, 3, M.Rust, 5, id);
    pb.outline(id);
    const room = pb.newObj();
    rb.rect(342, 1082, 114, 74, M.Plaster, 0, room); // dim back wall
    rb.rect(342, 1140, 114, 16, M.Wood, 1, room); // desk front
    rb.rect(342, 1136, 114, 5, M.Wood, 3, room); // desk top
    // wall shelf with boxes and jars, left
    const sh = pb.newObj(true);
    rb.rect(344, 1104, 34, 3, M.Wood, 4, sh);
    for (const [bx, bw, bh, col] of [[346, 8, 10, M.Cloth], [356, 6, 8, M.Paint], [364, 9, 11, M.Cloth], [374, 4, 7, M.Paint]] as const) rb.rect(bx, 1104 - bh, bw, bh, col, 2, sh);
    rb.rect(344, 1120, 34, 3, M.Wood, 3, sh);
    for (let b = 0; b < 4; b++) rb.rect(347 + b * 8, 1114, 5, 6, M.Glass, 1, sh);
    pb.outline(sh);
    // desk lamp: arm, shade, and the only warm glow in the window
    const lp = pb.newObj(true);
    rb.line(350, 1136, 354, 1124, M.Metal, 4, lp);
    rb.line(354, 1124, 360, 1126, M.Metal, 4, lp);
    rb.rect(357, 1124, 10, 5, M.Metal, 5, lp);
    pb.outline(lp);
    rb.glow(358, 1129, 8, 2, "#f0c060");
    // seated silhouette: head and shoulders turned toward the screen
    const fg = pb.newObj(true);
    const hx = rb.x(388), hy = rb.y(1110);
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= 9) pb.set(hx + i, hy + j, M.Concrete, 0, fg);
    rb.rect(374, 1122, 28, 16, M.Concrete, 0, fg);
    rb.rect(372, 1128, 32, 12, M.Concrete, 0, fg);
    pb.outline(fg);
    // CRT monitor: pale body, dark bezel, cyan screen
    const crt = pb.newObj(true);
    rb.rect(406, 1112, 48, 44, M.Concrete, 4, crt);
    rb.rect(406, 1154, 48, 4, M.Concrete, 2, crt);
    rb.rect(412, 1118, 36, 30, M.Metal, 0, crt);
    rb.glow(414, 1120, 32, 26, "#5aa8c0");
    rb.glow(414, 1120, 32, 4, "#a8dcea");
    rb.glow(420, 1134, 12, 2, "#2f7088");
    rb.glow(420, 1139, 16, 2, "#2f7088");
    pb.outline(crt);
    const cab = pb.newObj(true);
    rb.rect(360, 1175, 36, 50, M.Metal, 1, cab);
    rb.rect(360, 1175, 36, 3, M.Metal, 4, cab);
    rb.rect(360, 1175, 3, 50, M.Metal, 3, cab);
    pb.outline(cab);
  }
  /* ---- foot steps with amber nosings, and the pavement strip ---- */
  for (let i = 0; i < 4; i++) {
    const id = pb.newObj(true);
    rb.rect(440 + i * 10, 1180 + i * 12, 66 - i * 10, 8, M.Metal, 3, id);
    rb.rect(448 + i * 10, 1186 + i * 12, 10, 4, M.Metal, 0, id);
    rb.rect(470 + i * 10, 1186 + i * 12, 10, 4, M.Metal, 0, id);
    rb.glow(440 + i * 10, 1180 + i * 12, 66 - i * 10, 2, GLOW.orange);
    pb.outline(id, true);
  }
  /* ---- dark grey cabinet low-left ---- */
  {
    const id = pb.newObj(true);
    rb.rect(135, 1168, 76, 56, M.Metal, 1, id);
    rb.rect(135, 1168, 76, 3, M.Metal, 5, id);
    rb.rect(135, 1168, 3, 56, M.Metal, 4, id);
    for (let y = 1176; y < 1220; y += 6) {
      rb.rect(140, y, 66, 2, M.Metal, 3, id);
      rb.rect(140, y + 2, 66, 2, M.Metal, 0, id);
    }
    pb.outline(id);
  }
  /* ---- blue lit window block behind the lamp ---- */
  {
    const id = pb.newObj(true);
    rb.rect(72, 885, 48, 66, M.Metal, 0, id);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) {
      rb.rect(78 + i * 13, 892 + j * 12, 9, 8, M.Glass, 1, id);
      rb.glow(78 + i * 13, 892 + j * 12, 9, 8, j === 1 && i === 2 ? "#2a3a70" : "#4a78c0");
    }
    pb.outline(id);
  }
  /* ---- satellite dish ---- */
  {
    const id = pb.newObj(true);
    rb.rect(75, 1070, 62, 66, M.Metal, 0, id);
    const cx = rb.x(104), cy = rb.y(1100), rad = Math.round(30 / 3 * 1.0) + 1;
    for (let j = -rad - 1; j <= rad + 1; j++) for (let i = -rad - 1; i <= rad + 1; i++) {
      const d = Math.hypot(i, j);
      if (d <= rad + 1) pb.set(cx + i, cy + j, M.Metal, d > rad ? (i + j < 0 ? 5 : 2) : d > rad * 0.7 ? 1 : 0, id);
    }
    pb.set(cx + 2, cy + 1, M.Metal, 4, id);
    rb.rect(112, 1132, 14, 82, M.Metal, 1, id);
    pb.outline(id);
  }

  /* ---- outer staircase: steel treads with amber nosings, dark stringer, two painted handrails ---- */
  {
    const id = pb.newObj(true);
    rb.rect(90, 1000, 100, 8, M.Concrete, 2, id);
    for (let i = 0; i < 16; i++) {
      rb.rect(100 + i * 5.5, 1215 - i * 11, 44, 4, M.Metal, 4, id);
      rb.rect(100 + i * 5.5, 1219 - i * 11, 44, 5, M.Metal, 0, id);
      if (i % 3 === 0) rb.glow(100 + i * 5.5, 1215 - i * 11, 44, 1, GLOW.orange);
      else rb.rect(100 + i * 5.5, 1215 - i * 11, 44, 1, M.Metal, 5, id);
    }
    rb.line(112, 1215, 192, 925, M.Metal, 5, id);
    rb.line(116, 1215, 196, 925, M.Metal, 2, id);
    rb.line(140, 1215, 196, 1000, M.Metal, 5, id);
    for (let k = 0; k < 6; k++) rb.rect(126 + k * 11, 1160 - k * 38, 3, 28, M.Metal, 3, id);
    pb.outline(id);
  }
  /* ---- street lamp: base, pole, curved arm, lamp head ---- */
  {
    const id = pb.newObj(true);
    rb.rect(24, 1112, 40, 110, M.Concrete, 2, id);
    rb.rect(24, 1112, 40, 4, M.Concrete, 5, id);
    rb.rect(24, 1112, 6, 110, M.Concrete, 4, id);
    rb.rect(38, 880, 11, 240, M.Metal, 3, id);
    rb.rect(38, 880, 4, 240, M.Metal, 6, id);
    rb.rect(42, 880, 2, 240, M.Metal, 4, id);
    for (let i = 0; i < 40; i++) {
      const t = i / 40;
      rb.rect(44 + t * 108, 874 - Math.sin(t * Math.PI * 0.55) * 46, 4, 6, M.Metal, 3, id);
    }
    rb.rect(140, 865, 52, 52, M.Metal, 2, id);
    rb.rect(136, 862, 60, 5, M.Metal, 4, id);
    pb.outline(id);
    rb.glow(146, 871, 40, 40, "#a06a1c");
    rb.glow(152, 877, 28, 28, "#ffd890");
    rb.glow(158, 883, 16, 16, "#fff4c8");
  }
  P.ageMetal(pb, 0, 0, 200, 270, 123, 0.12);
  P.waterStains(pb, rb.x(135), rb.y(1046), 160, 100, 17);

  rb.render(c, LEFT_LIGHTS(rb));
  void S;
}
