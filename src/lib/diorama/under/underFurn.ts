/** Counter, stools, table, pendant lamps, the contact comms device and the gear on the bar top. */
import { alphaRect, dot, ellipse, mix, rect, text, type Ctx } from "../px";
import { BAR } from "./underLayout";
import { bottle, candle, jar, martini, mug, shaker, tumbler, wineGlass } from "./underItems";

const CYAN = "#4ff3ff";
const hash = (x: number, s = 0) => { const v = Math.sin(x * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };

/** the front of the counter: five different panels (not a repeated pattern) between posts, a kick plate, and a brass-edged worn top */
export function counter(c: Ctx) {
  const { x, y, w, h } = BAR.counter;
  const bodyTop = y + 7, bodyBot = y + h;
  rect(c, x, bodyTop, w, h - 7, "#22171e");                                                                                           // carcass
  const panels: [number, number, string][] = [[79, 129, "doors"], [133, 191, "cooler"], [195, 249, "drawers"], [253, 307, "steel"], [311, 373, "doors"], [377, 417, "plain"]];
  const f = "#3a2a34", fHi = "#5a4254", fLo = "#120a10", inner = "#2a1d26";
  for (const [x0, x1, kind] of panels) {
    const pw = x1 - x0, py = bodyTop + 4, ph = h - 7 - 12;
    rect(c, x0, py, pw, ph, f); rect(c, x0, py, pw, 1, fHi); rect(c, x0, py, 1, ph, fHi); rect(c, x1 - 1, py, 1, ph, fLo); rect(c, x0, py + ph - 1, pw, 1, fLo);     // raised frame
    rect(c, x0 + 3, py + 3, pw - 6, ph - 6, inner); rect(c, x0 + 3, py + 3, pw - 6, 1, fLo); rect(c, x0 + 3, py + 3, 1, ph - 6, fLo); rect(c, x0 + pw - 4, py + 3, 1, ph - 6, "#4a3644"); rect(c, x0 + 3, py + ph - 4, pw - 6, 1, "#4a3644");   // inset moulding
    if (kind === "doors") {
      const mid = x0 + Math.floor(pw / 2); rect(c, mid, py + 3, 1, ph - 6, fLo); rect(c, mid + 1, py + 3, 1, ph - 6, "#4a3644");
      for (const hx of [mid - 5, mid + 4]) { rect(c, hx, py + 9, 1, 8, "#c8a05a"); rect(c, hx, py + 9, 1, 1, "#ffe8a8"); rect(c, hx + 1, py + 10, 1, 6, "#6a4a22"); }
      for (let i = 0; i < 3; i++) dot(c, x0 + 6 + i * 3 + (kind === "doors" && x0 > 300 ? 14 : 0), py + ph - 8, "#2a1a22");               // scuffs at kicking height
    }
    if (kind === "cooler") {                                                                                                            // a glass-front bottle cooler, lit from inside
      rect(c, x0 + 5, py + 5, pw - 10, ph - 10, "#06161e"); rect(c, x0 + 5, py + 5, pw - 10, ph - 10, "#0a2a38");
      alphaRect(c, x0 + 5, py + 5, pw - 10, ph - 10, CYAN, 0.1);
      for (const sy of [py + 15, py + 26]) { rect(c, x0 + 5, sy, pw - 10, 1, "#7ac8e0"); }
      const cols = ["#2a7a6a", "#a8602a", "#2a5aa0", "#7a2a42", "#c8a040", "#3a8a5a", "#5a4aa0"];
      for (let k = 0; k < 6; k++) { const bx = x0 + 7 + k * 8; bottle(c, bx, py + 15, k % 2 ? "wine" : "spirit", cols[k % 7]); }
      for (let k = 0; k < 6; k++) { const bx = x0 + 8 + k * 8; bottle(c, bx, py + 26, k % 3 === 1 ? "square" : "flask", cols[(k + 3) % 7]); }
      rect(c, x0 + 5, py + 5, 1, ph - 10, "#bfeaff"); rect(c, x0 + 6, py + 5, 1, 8, "#e8fbff"); alphaRect(c, x0 + 7, py + 5, 3, ph - 10, "#ffffff", 0.08);   // glass glint
      rect(c, x0 + pw - 6, py + 5, 1, ph - 10, "#2a5a70");
    }
    if (kind === "drawers") {
      for (let k = 0; k < 3; k++) {
        const dy = py + 4 + k * 10; rect(c, x0 + 4, dy, pw - 8, 9, "#34242e"); rect(c, x0 + 4, dy, pw - 8, 1, "#5a4254"); rect(c, x0 + 4, dy + 8, pw - 8, 1, fLo);
        rect(c, x0 + pw / 2 - 6, dy + 3, 12, 2, "#c8a05a"); rect(c, x0 + pw / 2 - 6, dy + 3, 12, 1, "#ffe8a8"); dot(c, x0 + 6, dy + 4, "#8a6a4a"); dot(c, x0 + pw - 7, dy + 4, "#8a6a4a");
      }
    }
    if (kind === "steel") {
      rect(c, x0 + 3, py + 3, pw - 6, ph - 6, "#3a4658"); rect(c, x0 + 3, py + 3, pw - 6, 1, "#7a8aa0"); rect(c, x0 + 3, py + 3, 1, ph - 6, "#6a7a90"); rect(c, x0 + pw - 4, py + 3, 1, ph - 6, "#1a2230");
      for (let j = 0; j < 7; j++) rect(c, x0 + 8, py + 7 + j * 3, pw - 16, 1, j % 2 ? "#26303e" : "#566478");                          // vent slats
      rect(c, x0 + pw / 2 - 7, py + ph - 11, 14, 5, "#c8c0a8"); text(c, x0 + pw / 2 - 5, py + ph - 10, "ICE", "#3a3228"); rect(c, x0 + pw / 2 - 7, py + ph - 11, 14, 1, "#f4ecd0");   // brass plate
      for (const [rx, ry] of [[x0 + 5, py + 5], [x0 + pw - 6, py + 5], [x0 + 5, py + ph - 6], [x0 + pw - 6, py + ph - 6]] as const) { dot(c, rx, ry, "#aab8c8"); }
    }
    if (kind === "plain") { rect(c, x0 + 3, py + 3, pw - 6, ph - 6, "#241922"); }
    for (const [sx, sy] of [[x0 + 1, py + 1], [x1 - 2, py + 1], [x0 + 1, py + ph - 2], [x1 - 2, py + ph - 2]] as const) dot(c, sx, sy, "#8a6a4a");   // frame brass studs
  }
  for (const px of [76, 130, 192, 250, 308, 374, 418]) { rect(c, px, bodyTop, 3, h - 7, "#2e2028"); rect(c, px, bodyTop, 1, h - 7, "#4a3644"); }                              // posts between the panels
  rect(c, x, bodyBot - 7, w, 7, "#0c0609"); rect(c, x, bodyBot - 7, w, 1, "#3a2a34");                                                    // kick plate
  for (let i = 0; i < 20; i++) dot(c, x + 6 + Math.floor(hash(i, 3) * (w - 12)), bodyBot - 5 + Math.floor(hash(i, 4) * 3), "#241820");      // scuffs
  alphaRect(c, x, bodyBot - 6, w, 1, CYAN, 0.5);
  // the top: planked wood with grain, a brass front edge, a bevel, worn patches and glass rings
  rect(c, x - 3, y, w + 6, 7, "#7a5a48");
  for (let i = 0; i < w + 6; i += 5) { const g = hash(i, 8); rect(c, x - 3 + i, y + 1 + Math.floor(g * 3), 3 + Math.floor(g * 6), 1, g > 0.5 ? "#6a4a38" : "#8a6a54"); if (g > 0.7) rect(c, x - 3 + i, y + 4, 6, 1, "#6a4a38"); }
  for (let i = 0; i < w; i += 46) rect(c, x + i, y + 1, 1, 4, "#4a3224");                                                                // plank joints
  rect(c, x - 3, y, w + 6, 1, "#c09a78"); rect(c, x - 3, y + 1, w + 6, 1, "#9a7658");
  rect(c, x - 3, y + 5, w + 6, 1, "#c8a04a"); rect(c, x - 3, y + 5, w + 6, 1, "#b8924a"); for (let i = 0; i < w + 6; i += 9) dot(c, x - 3 + i, y + 5, "#f0d078");   // brass edge strip with glints
  rect(c, x - 3, y + 6, w + 6, 1, "#2e1c12");
  for (const [rx, ry] of [[104, 2], [212, 3], [300, 2], [356, 3]] as const) { dot(c, rx, y + ry, "#5a3e2c"); dot(c, rx + 1, y + ry, "#5a3e2c"); dot(c, rx + 2, y + ry + 1, "#5a3e2c"); }  // rings left by glasses
  for (let i = 0; i < 14; i++) dot(c, x + 5 + Math.floor(hash(i, 5) * (w - 10)), y + 1 + Math.floor(hash(i, 6) * 3), "#a8826a");           // worn light patches
  rect(c, x + 8, 238, w - 16, 2, "#8a6a4a"); rect(c, x + 8, 238, w - 16, 1, "#d8b878"); for (let px = x + 14; px < x + w; px += 52) { rect(c, px, 232, 2, 7, "#6a5238"); dot(c, px, 232, "#a88a58"); }   // brass foot rail
}

/** The Contact device: one small cyberpunk comms unit standing on the countertop at its right end (nothing on the counter's front face). */
export function commsDevice(c: Ctx) {
  const d = BAR.comms;
  const x = d.x + 2, y = 175;                                  // x: left edge of the base plate; y: the countertop line it rests on
  // contact shadow on the counter top and the base plate
  alphaRect(c, x - 1, y, 25, 1, "#02060e", 0.55);
  rect(c, x, y - 3, 23, 3, "#26364e"); rect(c, x, y - 3, 23, 1, "#7a98b4"); rect(c, x, y - 1, 23, 1, "#121c2a");
  for (const fx of [x + 2, x + 19]) rect(c, fx, y - 1, 2, 1, "#0a1018");                                  // rubber feet
  // body: a compact transceiver with chamfered top corners, lit left edge and shaded right edge
  rect(c, x + 2, y - 14, 19, 11, "#1c2a3c");
  rect(c, x + 3, y - 15, 17, 1, "#7a98b4"); rect(c, x + 2, y - 14, 1, 11, "#4a6680"); rect(c, x + 20, y - 14, 1, 11, "#0e1824"); rect(c, x + 2, y - 4, 19, 1, "#0e1824");
  dot(c, x + 2, y - 14, "#1c2a3c"); dot(c, x + 20, y - 14, "#1c2a3c");
  // screen with a few lines of cyan text
  rect(c, x + 4, y - 12, 10, 6, "#02121c"); rect(c, x + 4, y - 12, 10, 1, "#0a2a3a");
  rect(c, x + 5, y - 11, 7, 1, CYAN); rect(c, x + 5, y - 9, 5, 1, "#2a9ab8"); rect(c, x + 5, y - 7, 3, 1, "#1a6a88"); dot(c, x + 12, y - 7, "#ffb347");
  // dial and two status lights
  rect(c, x + 15, y - 12, 5, 5, "#0e1824"); rect(c, x + 16, y - 11, 3, 3, "#566a84"); dot(c, x + 17, y - 10, CYAN); dot(c, x + 16, y - 11, "#a8bccc");
  dot(c, x + 16, y - 6, CYAN); dot(c, x + 18, y - 6, "#ffb347");
  // speaker slots
  for (let i = 0; i < 3; i++) rect(c, x + 5 + i * 2, y - 5, 1, 1, "#0a1018");
  // antenna with an amber tip
  for (let k = 0; k < 11; k++) dot(c, x + 18 + Math.floor(k / 4), y - 15 - k, k % 2 ? "#8aa8c4" : "#566a84");
  dot(c, x + 20, y - 26, "#ffb347"); dot(c, x + 20, y - 27, "#ffd98a");
}

export function stool(c: Ctx, x: number) {
  const s = BAR.stoolSeat, fy = BAR.footY;
  // padded leather seat: domed top, piping, stitched side, chrome rim
  rect(c, x - 7, s, 15, 1, "#d88a7c"); rect(c, x - 9, s + 1, 19, 1, "#b8645c"); rect(c, x - 9, s + 2, 19, 2, "#8e4440"); rect(c, x - 8, s + 4, 17, 1, "#5e2a2e");
  rect(c, x - 9, s + 1, 1, 3, "#c07a6e"); rect(c, x + 9, s + 1, 1, 3, "#5e2a2e"); rect(c, x - 5, s, 4, 1, "#f0b0a0");
  for (let i = -7; i <= 7; i += 2) dot(c, x + i, s + 3, "#c0746a");                                                                    // stitching
  rect(c, x - 9, s + 5, 19, 1, "#a8bccc"); rect(c, x - 9, s + 5, 19, 1, "#cfe0ee"); rect(c, x - 9, s + 6, 19, 1, "#3a4c64");            // chrome rim
  // post with a collar, a spring-like spiral, and the footrest ring with brackets
  rect(c, x - 3, s + 7, 7, 2, "#566a84"); rect(c, x - 3, s + 7, 7, 1, "#a8bccc");
  const top = s + 9, bot = fy - 2;
  rect(c, x - 1, top, 3, bot - top, "#8aa0b8"); rect(c, x - 1, top, 1, bot - top, "#e8f4fc"); rect(c, x + 1, top, 1, bot - top, "#2e405a");
  for (let j = top + 2; j < top + 10; j += 3) { rect(c, x - 1, j, 3, 1, "#566a84"); }
  const ry = fy - 12;
  rect(c, x - 8, ry, 17, 2, "#a8bccc"); rect(c, x - 8, ry, 17, 1, "#e8f4fc"); rect(c, x - 8, ry + 2, 17, 1, "#26364e"); rect(c, x - 8, ry - 1, 1, 4, "#a8bccc"); rect(c, x + 8, ry - 1, 1, 4, "#3a4c64");
  for (const sx of [-1, 1]) for (let q = 1; q <= 4; q++) dot(c, x + sx * q * 2, ry + 3 + Math.floor(q / 2), "#566a84");                    // struts to the ring
  rect(c, x - 9, fy - 2, 19, 3, "#26364e"); rect(c, x - 9, fy - 2, 19, 1, "#7a94b4"); rect(c, x - 7, fy + 1, 15, 1, "#0a1018"); rect(c, x - 3, fy - 3, 7, 1, "#4a6082");   // weighted base
  for (const bx of [x - 8, x + 7]) dot(c, bx, fy + 1, "#02060a");
}

export function table(c: Ctx) {
  const { cx, w, top, foot } = BAR.table;
  const x0 = cx - w / 2;
  rect(c, x0, top, w, 4, "#6a5a6e"); rect(c, x0, top, w, 1, "#b8a8bc"); rect(c, x0, top + 1, w, 1, "#8a7a8e"); rect(c, x0 + 1, top + 4, w - 2, 1, "#2a1e2a"); rect(c, x0 + 3, top + 5, w - 6, 1, "#120c14");
  rect(c, x0, top, 1, 5, "#a898ac"); rect(c, x0 + w - 1, top, 1, 5, "#3a2e3c");
  rect(c, cx - 4, top + 6, 8, 2, "#566a84"); rect(c, cx - 4, top + 6, 8, 1, "#a8bccc");
  rect(c, cx - 1, top + 8, 3, foot - top - 11, "#8aa0b8"); rect(c, cx - 1, top + 8, 1, foot - top - 11, "#e8f4fc"); rect(c, cx + 1, top + 8, 1, foot - top - 11, "#2e405a");
  rect(c, cx - 11, foot - 2, 23, 3, "#26364e"); rect(c, cx - 11, foot - 2, 23, 1, "#7a94b4"); rect(c, cx - 9, foot + 1, 19, 1, "#0a1018");
  dot(c, cx + 5, top + 1, "#4a3a4a"); dot(c, cx + 6, top + 1, "#4a3a4a");                                                               // a ring stain
}

/** three warm amber pendant lamps: a spun-metal dome, a hot inner rim and a bright bulb */
export function lamps(c: Ctx) {
  for (const x of BAR.pendants) {
    rect(c, x, BAR.cordTop, 1, BAR.bulbY - 13 - BAR.cordTop, "#04080e"); rect(c, x - 1, BAR.bulbY - 15, 3, 2, "#3a3a44");               // cord and cap
    const top = BAR.bulbY - 13;
    for (let r = 0; r < 9; r++) {                                                                                                          // dome silhouette
      const half = Math.round(2 + 6 * Math.sin(Math.min(1, (r + 1) / 8) * Math.PI / 2));
      rect(c, x - half, top + r, half * 2 + 1, 1, r < 2 ? "#5a4a3a" : "#2e2418");
      dot(c, x - half, top + r, "#8a6a44"); dot(c, x + half, top + r, "#120c08");
      if (r % 3 === 1) rect(c, x - half + 2, top + r, 2, 1, "#6a5236");                                                                   // highlight arc
    }
    rect(c, x - 8, top + 9, 17, 1, "#a8743a"); rect(c, x - 8, top + 10, 17, 1, "#ffcf70");                                                // lip with the hot inner rim
    rect(c, x - 3, top + 11, 7, 3, "#ffd98a"); rect(c, x - 2, top + 11, 5, 2, "#fff4cc"); dot(c, x, top + 12, "#ffffff"); rect(c, x - 3, top + 14, 7, 1, "#ff9a3a");    // the bulb
  }
}

export function counterGear(c: Ctx) {
  const y = BAR.counter.y;
  // a chrome tap tower with a drip tray and two handles
  rect(c, 334, y - 2, 18, 2, "#46607a"); rect(c, 334, y - 2, 18, 1, "#a8c8e0"); for (let i = 0; i < 5; i++) rect(c, 336 + i * 3, y - 2, 1, 1, "#1a2a3c");
  rect(c, 341, y - 18, 4, 16, "#aab8c8"); rect(c, 341, y - 18, 1, 16, "#f4fafe"); rect(c, 344, y - 18, 1, 16, "#5a6a7a");
  rect(c, 339, y - 21, 8, 3, "#c8d4e0"); rect(c, 339, y - 21, 8, 1, "#ffffff"); rect(c, 338, y - 15, 5, 3, "#7a8a9c"); rect(c, 343, y - 15, 5, 3, "#7a8a9c"); rect(c, 338, y - 15, 5, 1, "#bcc8d4");
  rect(c, 336, y - 26, 2, 8, "#2a6ac0"); rect(c, 336, y - 26, 1, 8, "#6aa8ff"); rect(c, 349, y - 26, 2, 8, "#c8842a"); rect(c, 349, y - 26, 1, 8, "#ffc070");
  rect(c, 339, y - 12, 2, 3, "#566a84"); rect(c, 345, y - 12, 2, 3, "#566a84");
  // ice bucket with a bottle in it
  bottle(c, 194, y - 3, "wine", "#2a7a5a");
  rect(c, 188, y - 9, 14, 9, "#8898a8"); rect(c, 188, y - 9, 14, 2, "#d0dce8"); rect(c, 188, y - 9, 1, 9, "#e8f0f8"); rect(c, 201, y - 9, 1, 9, "#4a5a6a"); rect(c, 188, y - 1, 14, 1, "#3a4858");
  for (let k = 0; k < 4; k++) rect(c, 189 + k * 3, y - 10 - (k % 2), 3, 2, "#e8fbff");
  // bottles, glasses and small things, grouped (not evenly spaced)
  bottle(c, 90, y, "spirit", "#2f7a4e", { cap: "#c84a4a" }); bottle(c, 97, y, "tall", "#c8842a"); bottle(c, 102, y, "square", "#2a64a8");
  jar(c, 113, y, "#9ad868", 5); rect(c, 112, y - 8, 8, 2, "#e8e0c8"); dot(c, 114, y - 9, "#7ad838");                                              // a lime bowl
  tumbler(c, 128, y, "#e8a040", true); martini(c, 140, y, null, false);
  wineGlass(c, 228, y, "#8a2a4a"); tumbler(c, 240, y, "#7ad8ff", true);
  shaker(c, 256, y); mug(c, 264, y, "#2a64a8");
  rect(c, 358, y - 3, 8, 3, "#e8e0c8"); rect(c, 358, y - 3, 8, 1, "#ffffff"); rect(c, 361, y - 6, 3, 3, "#c84a4a");                                       // coasters and a cup
  candle(c, 372, y);
  bottle(c, 314, y, "spirit", "#2f8a5a", { cap: "#c84a4a" }); tumbler(c, 324, y, "#e8a040", true);                                        // the bartender's own bottle and glass
  // contact shadows where things meet the top
  for (const [sx, sw] of [[89, 22], [112, 10], [127, 24], [227, 24], [255, 18], [187, 16], [334, 18]] as const) alphaRect(c, sx, y, sw, 1, "#020810", 0.4);
}
