/**
 * The three people, built from joined body parts (capsules for limbs and torsos, polygons for clothing) instead of stacked rectangles.
 * Every part is a pixel mask that is shaded from its own outline: a lit rim on the top/side edges that face the aquarium, a darker band on the
 * lower edges, and a mid band inside it. Heads are hand-drawn character maps. Proportions follow a small-figure pixel-art style: heads about a
 * quarter of the visible body, broad rounded shoulders, a pear-shaped silhouette.
 */
import { alphaRect, dot, line, mix, rect, type Ctx } from "../px";
import { BAR } from "./underLayout";
import { spr, tumbler, type Pal } from "./underItems";

type Mask = Set<number>;
type Pt = [number, number];
const K = (x: number, y: number) => y * 1024 + x;
const has = (m: Mask, x: number, y: number) => m.has(K(x, y));

/* ----------------------------------------------------------- mask builders */
function poly(pts: Pt[]): Mask {
  const m: Mask = new Set();
  let y0 = Infinity, y1 = -Infinity;
  for (const [, y] of pts) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= y + 0.5 && by > y + 0.5) || (by <= y + 0.5 && ay > y + 0.5)) xs.push(ax + ((y + 0.5 - ay) / (by - ay)) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) m.add(K(x, y));
  }
  return m;
}
/** a limb or torso segment: radius interpolates from ra at a to rb at b */
function cap(a: Pt, b: Pt, ra: number, rb = ra): Mask {
  const m: Mask = new Set();
  const r = Math.max(ra, rb) + 1;
  const x0 = Math.floor(Math.min(a[0], b[0]) - r), x1 = Math.ceil(Math.max(a[0], b[0]) + r), y0 = Math.floor(Math.min(a[1], b[1]) - r), y1 = Math.ceil(Math.max(a[1], b[1]) + r);
  const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2));
    const px = a[0] + dx * t, py = a[1] + dy * t, rr = ra + (rb - ra) * t;
    if ((x - px) * (x - px) + (y - py) * (y - py) <= rr * rr) m.add(K(x, y));
  }
  return m;
}
const union = (...ms: Mask[]): Mask => { const m: Mask = new Set(); for (const q of ms) for (const k of q) m.add(k); return m; };
const minus = (a: Mask, b: Mask): Mask => { const m: Mask = new Set(); for (const k of a) if (!b.has(k)) m.add(k); return m; };

type Shade = { base: string; rim?: string; top?: string; dark?: string; mid?: string };
/** fill a mask and shade it from its own outline */
function paint(c: Ctx, m: Mask, s: Shade) {
  const dark = s.dark ?? mix(s.base, "#000000", 0.45), mid = s.mid ?? mix(s.base, "#000000", 0.22), top = s.top ?? mix(s.base, "#ffffff", 0.3), rim = s.rim ?? top;
  for (const k of m) {
    const x = k % 1024, y = Math.floor(k / 1024);
    const L = has(m, x - 1, y), R = has(m, x + 1, y), U = has(m, x, y - 1), D = has(m, x, y + 1);
    let col = s.base;
    if (!has(m, x + 2, y) || !has(m, x, y + 2)) col = mid;
    if (!R || !D) col = dark;
    if (!U) col = top;
    else if (!L || (!R && !D)) col = col === dark ? dark : rim;
    if (!L && !U) col = top;
    dot(c, x, y, col);
  }
}
const crease = (c: Ctx, pts: Pt[], col: string) => { for (let i = 0; i + 1 < pts.length; i++) line(c, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], col); };

const RIM = "#8ae8ff";
const pad = (rows: string[], w: number) => rows.map((r) => r.padEnd(w, ".").slice(0, w));

/* ================================================================ bartender */
const HEAD = pad([
  "......HHHHH......",
  "....HHHhhhhHH....",
  "...HHhhggggghhH..",
  "..HHhggGGGgghhHH.",
  ".HHhggghhhhhhhhHH",
  ".HhhHggghhhhhhhHH",
  ".HhHHhhggghhSSHhH",
  "HHhHHHhhhhhhSSSHH",
  "HhHHHHHhhhhhSSSSH",
  "HhHHhhhhhhSSSSSsH",
  "HhHHhhhhhkkkkkSsH",
  "HhHeeEeeSeeEeeSSs",
  "HhHkEEEkSkEEEkSSs",
  "HhSSdSSSSnSSSSSSb",
  "HhSSSSSSSnSSSSSSs",
  ".HhSSSSmmmmSSsh..",
  "..hSSSSSSMMSSsh..",
  "...hSSSSSSSSSsh..",
  ".....sSSSSSss....",
], 17);
const HEAD_PAL: Pal = { H: "#171b2e", h: "#2a3250", g: "#4a5784", G: "#7a8ab4", S: "#f2d0c4", s: "#cfa29c", n: "#dcb0a8", k: "#0c0c18", e: "#b4c0de", E: "#5a6890", m: "#b87884", M: "#8a5260", d: "#6a4e58", b: "#2a2a3a" };

export function bartender(c: Ctx) {
  const cx = BAR.bartender.x + 19;
  const SH = { base: "#dde4f2", top: "#ffffff", rim: RIM, dark: "#8e9cc0", mid: "#b9c4de" };
  const VEST = { base: "#1a1f2e", top: "#5a6684", rim: "#2a3a58", dark: "#080a10", mid: "#10141e" };
  const GLOVE = { base: "#f4f6fc", top: "#ffffff", rim: RIM, dark: "#aab6d0", mid: "#d0d8ea" };
  const CUFF = { base: "#10141e", top: "#4a5470", rim: "#2a3a58", dark: "#04060a" };
  const SK = { base: "#dcb0a8", top: "#f2d0c4", dark: "#a8787a" };
  // torso: sloped shoulders (his left shoulder is lifted by the raised arm), a narrow waist
  const torso = poly([[cx - 3, 115], [cx + 3, 115], [cx + 12, 119], [cx + 14, 124], [cx + 12, 146], [cx + 10, 158], [cx + 10, 176], [cx - 10, 176], [cx - 11, 158], [cx - 12, 146], [cx - 14, 123], [cx - 12, 118]]);
  paint(c, torso, SH);
  // arms (sleeves): the viewer's-left arm is raised with the hand behind the head, the right one rests on the bar
  const rUp = union(cap([cx + 11, 123], [cx + 15, 145], 4.2, 3.6), cap([cx + 15, 145], [cx + 14, 164], 3.6, 3));
  paint(c, rUp, SH);
  crease(c, [[cx + 12, 146], [cx + 16, 147]], "#8e9cc0"); crease(c, [[cx + 13, 150], [cx + 16, 152]], "#b9c4de");                          // elbow creases
  paint(c, cap([cx + 14, 164], [cx + 14, 166], 3.3), CUFF);
  paint(c, cap([cx + 14, 170], [cx + 15, 172], 3.4), GLOVE);
  const lUp = cap([cx - 11, 124], [cx - 22, 114], 4.4, 3.8), lFore = cap([cx - 22, 114], [cx - 12, 105], 3.6, 3);
  paint(c, union(lUp, lFore), SH);
  crease(c, [[cx - 20, 118], [cx - 17, 120]], "#8e9cc0"); crease(c, [[cx - 22, 112], [cx - 19, 110]], "#ffffff");
  // vest: two panels with an open V and notched lapels; it stops at the armholes
  const vL = poly([[cx - 12, 119], [cx - 5, 116], [cx - 3, 124], [cx - 1, 152], [cx - 1, 176], [cx - 10, 176], [cx - 11, 158], [cx - 12, 146], [cx - 13, 126]]);
  const vR = poly([[cx + 12, 120], [cx + 5, 116], [cx + 3, 124], [cx + 1, 152], [cx + 1, 176], [cx + 10, 176], [cx + 10, 158], [cx + 12, 146], [cx + 12, 126]]);
  paint(c, vL, VEST); paint(c, vR, VEST);
  crease(c, [[cx - 4, 118], [cx - 5, 124], [cx - 2, 132], [cx - 1, 150]], "#6a7694"); crease(c, [[cx + 4, 118], [cx + 5, 124], [cx + 2, 132], [cx + 1, 150]], "#6a7694");   // lapel edges
  dot(c, cx - 7, 127, "#0a0c14"); dot(c, cx + 7, 127, "#0a0c14"); dot(c, cx - 6, 128, "#3a4560"); dot(c, cx + 6, 128, "#3a4560");                             // lapel notches
  crease(c, [[cx - 9, 160], [cx - 5, 160]], "#04060a"); crease(c, [[cx + 5, 160], [cx + 9, 160]], "#04060a"); rect(c, cx - 8, 159, 3, 1, "#2a3248");   // pocket welts
  for (const by of [160, 168]) { dot(c, cx - 3, by, "#d4a850"); dot(c, cx + 3, by, "#d4a850"); dot(c, cx - 3, by - 1, "#fff0b0"); }                              // gold buttons
  // shirt folds across the chest where the raised arm pulls the fabric
  crease(c, [[cx - 9, 130], [cx - 6, 134], [cx - 4, 134]], "#8e9cc0"); crease(c, [[cx + 4, 136], [cx + 8, 138]], "#b9c4de");
  // collar wings and a long black tie
  paint(c, poly([[cx - 6, 115], [cx - 1, 118], [cx - 2, 122], [cx - 7, 120]]), { base: "#eef2fa", top: "#ffffff", dark: "#98a6c4" });
  paint(c, poly([[cx + 6, 115], [cx + 1, 118], [cx + 2, 122], [cx + 7, 120]]), { base: "#eef2fa", top: "#ffffff", dark: "#98a6c4" });
  paint(c, poly([[cx - 2, 118], [cx + 2, 118], [cx + 2, 122], [cx - 2, 122]]), { base: "#0c0c16", top: "#3a4258", dark: "#04040a" });
  paint(c, poly([[cx - 1.5, 122], [cx + 1.5, 122], [cx + 3, 140], [cx + 3.5, 156], [cx + 0.5, 160], [cx - 2.5, 156], [cx - 2.5, 140]]), { base: "#0c0c16", top: "#2a3248", dark: "#04040a", mid: "#080810" });
  crease(c, [[cx, 124], [cx + 1, 150]], "#2a3248");
  // neck
  paint(c, poly([[cx - 3, 112], [cx + 3, 112], [cx + 3, 117], [cx - 3, 117]]), { base: "#c89c98", top: "#dcb0a8", dark: "#8a5a60" });
  rect(c, cx - 3, 112, 6, 3, "#a8787a");                                                                                                // the shadow the jaw casts on the neck
  // the head, then the pieces that sit on it
  spr(c, cx - 8, 95, HEAD, HEAD_PAL);
  dot(c, cx - 3, 106, "#ffffff"); dot(c, cx + 3, 106, "#ffffff"); dot(c, cx - 5, 105, "#0c0c18"); dot(c, cx - 4, 105, "#0c0c18");                // catch-lights and a lash line under the fringe
  rect(c, cx + 2, 100, 3, 1, "#0c0c18"); dot(c, cx + 5, 101, "#0c0c18");                                                                   // a fringe strand crossing the right brow
  dot(c, cx + 8, 108, "#4a4a5e"); dot(c, cx + 8, 109, "#8a8aa4");                                                                         // earring, a dark stud with a glint
  for (const [dx, dy, col] of [[-3, 96, "#6a7aa8"], [-1, 96, "#7a8ab4"], [2, 97, "#4a5784"], [-6, 99, "#4a5784"], [5, 99, "#4a5784"]] as const) dot(c, cx + dx, dy, col);   // strand highlights
  for (const [dx, dy] of [[-9, 100], [-10, 102], [-9, 108], [-8, 113], [9, 101], [9, 103]] as const) dot(c, cx + dx, dy, "#171b2e");        // stray ends and flicks at the edge of the silhouette
  // the raised glove at the side of the head: fingers pressed into the hair
  paint(c, cap([cx - 10, 106], [cx - 8, 104], 3.2), GLOVE);
  for (const [dx, dy] of [[-6, 103], [-6, 105], [-7, 107]] as const) dot(c, cx + dx, dy, "#f4f6fc");
  paint(c, cap([cx - 12, 108], [cx - 12, 109], 3.2), CUFF);
  // the cigarette: white paper, a faint filter band, a glowing ember and a wisp of smoke
  const my = 110;
  rect(c, cx + 3, my, 5, 1, "#f4f4fa"); rect(c, cx + 8, my + 1, 3, 1, "#f4f4fa"); dot(c, cx + 3, my, "#e0b070"); dot(c, cx + 11, my + 1, "#ff9a3a"); dot(c, cx + 12, my + 1, "#ff5a28");
  alphaRect(c, cx + 12, my - 2, 1, 1, "#cfe8ff", 0.6); alphaRect(c, cx + 13, my - 4, 1, 1, "#cfe8ff", 0.4); alphaRect(c, cx + 12, my - 6, 1, 1, "#cfe8ff", 0.25);
}

/* ============================================ hooded regular (seen from behind) */
export function regular(c: Ctx) {
  const x = BAR.stools[BAR.regularStool];
  const HOOD = { base: "#3e4b82", top: "#8ad8ff", rim: "#6ab8e8", dark: "#1e2646", mid: "#2e3862" };
  const BODY = { base: "#36427a", top: "#7ac8f4", rim: "#5aa0d0", dark: "#1a2244", mid: "#28316a" };
  const JEANS = { base: "#2a3a6a", top: "#5a78b0", rim: "#4a6a9e", dark: "#12183a", mid: "#1e2a54" };
  const SKIN = { base: "#d8a888", top: "#f0c8a8", dark: "#a07058" };
  // lower legs hang from the seat and end in boots hooked on the foot ring
  for (const s of [-1, 1]) {
    paint(c, cap([x + s * 7, 205], [x + s * 6, 226], 4.6, 3.4), JEANS);
    paint(c, poly([[x + s * 6 - 4, 226], [x + s * 6 + 4, 226], [x + s * 6 + 5, 233], [x + s * 6 + 5, 236], [x + s * 6 - 5, 236], [x + s * 6 - 5, 233]]), { base: "#1a1a26", top: "#5a5a78", rim: "#3a3a52", dark: "#06060a" });
    rect(c, x + s * 6 - 5, 235, 11, 1, "#04040a"); dot(c, x + s * 6, 230, "#3a3a50");
    crease(c, [[x + s * 7 - 2, 212], [x + s * 7 + 1, 213]], "#12183a"); crease(c, [[x + s * 6 - 2, 219], [x + s * 6 + 1, 220]], "#12183a");
  }
  // torso seen from behind: round shoulders, a curved back and a hem that spreads over the seat
  const back = poly([[x - 7, 165], [x + 7, 165], [x + 13, 168], [x + 15, 174], [x + 14, 184], [x + 12, 194], [x + 13, 201], [x - 13, 201], [x - 12, 194], [x - 14, 184], [x - 15, 174], [x - 13, 168]]);
  paint(c, back, BODY);
  rect(c, x - 13, 196, 26, 5, "#1e2750"); rect(c, x - 13, 196, 26, 1, "#4a5a98");                                                                // the hoodie's ribbed hem
  for (let i = -12; i <= 12; i += 3) rect(c, x + i, 197, 1, 4, "#14183a");
  crease(c, [[x, 178], [x, 196]], "#1a2244"); crease(c, [[x - 12, 178], [x - 11, 194]], "#232d5e"); crease(c, [[x + 12, 178], [x + 11, 194]], "#232d5e");   // centre and side seams
  crease(c, [[x - 10, 187], [x - 4, 190], [x - 1, 189]], "#1e2750"); crease(c, [[x + 10, 188], [x + 5, 191], [x + 1, 190]], "#1e2750");                 // fabric bunching at the waist
  crease(c, [[x - 9, 172], [x - 5, 175]], "#232d5e"); crease(c, [[x + 9, 172], [x + 5, 175]], "#232d5e");                                              // shoulder seams
  rect(c, x - 4, 181, 9, 7, "#2a3a7a"); rect(c, x - 3, 182, 7, 1, "#8ad8ff"); rect(c, x - 3, 184, 7, 1, "#5a78c8"); rect(c, x - 3, 186, 5, 1, "#8ad8ff");     // a stitched back patch
  // arms: left elbow planted on the bar, right arm lifted with the glass beside the hood
  paint(c, cap([x - 12, 170], [x - 18, 174], 4.4, 3.8), BODY);
  paint(c, cap([x - 19, 175], [x - 14, 176], 3.2), SKIN);                                                                                 // the heel of his left hand on the bar
  const rUp = cap([x + 12, 171], [x + 18, 169], 4.4, 3.8), rFore = cap([x + 18, 169], [x + 16, 162], 3.8, 3.2);
  paint(c, union(rUp, rFore), BODY);
  crease(c, [[x + 15, 172], [x + 18, 173]], "#1a2244");
  paint(c, cap([x + 16, 161], [x + 16, 159], 3), SKIN);
  tumbler(c, x + 12, 162, "#e8a040", true);
  rect(c, x + 12, 159, 1, 3, "#f0c8a8"); rect(c, x + 13, 160, 1, 2, "#f0c8a8");                                                                  // thumb and fingers wrapped round the glass
  // the hood from behind: a rounded dome, a bunched cowl at the neck, a centre seam and a soft fold
  const dome = poly([[x - 6, 150], [x, 147], [x + 6, 150], [x + 9, 156], [x + 9, 163], [x + 7, 168], [x - 7, 168], [x - 9, 163], [x - 9, 156]]);
  const cowl = poly([[x - 11, 164], [x + 11, 164], [x + 13, 170], [x + 9, 175], [x - 9, 175], [x - 13, 170]]);
  paint(c, cowl, { ...HOOD, base: "#34407a" });
  paint(c, dome, HOOD);
  crease(c, [[x, 149], [x + 1, 160], [x, 166]], "#1e2646"); crease(c, [[x - 6, 154], [x - 7, 160]], "#566aa8"); crease(c, [[x + 5, 153], [x + 7, 158]], "#2e3862");
  crease(c, [[x - 9, 170], [x - 4, 173], [x + 4, 173], [x + 9, 170]], "#1e2646");                                                              // where the cowl meets the shoulders
  dot(c, x - 2, 150, "#cfeeff"); dot(c, x - 1, 149, "#cfeeff");                                                                                 // light catching the crown
}

/* ================================================ passed-out street dweller */
export function dweller(c: Ctx) {
  const sx = BAR.dwellerStool, tx = BAR.table.cx, top = BAR.table.top, foot = BAR.table.foot;
  const COAT = { base: "#8a6a3a", top: "#d0a860", rim: "#a88a50", dark: "#4a3418", mid: "#6a4e28" };
  const PANTS = { base: "#2c3650", top: "#5a6a90", rim: "#3e4c70", dark: "#10162a", mid: "#1e2640" };
  const SKIN = { base: "#d8a888", top: "#f0c8a8", dark: "#a07058", mid: "#c09070" };
  // coat tails hanging behind the hips, the thigh forward under the table, a shin and a worn boot
  paint(c, cap([sx - 2, 236], [sx - 5, 248], 4, 3), { ...COAT, base: "#6a4e28", mid: "#4a3418" });
  paint(c, cap([sx + 2, 236], [sx + 17, 239], 5.2, 4.6), PANTS);
  paint(c, cap([sx + 17, 239], [sx + 16, 257], 4.4, 3.4), PANTS);
  crease(c, [[sx + 14, 246], [sx + 18, 247]], "#10162a"); crease(c, [[sx + 14, 251], [sx + 17, 252]], "#10162a");
  paint(c, poly([[sx + 12, 256], [sx + 20, 256], [sx + 25, 259], [sx + 26, 263], [sx + 11, 263], [sx + 11, 259]]), { base: "#2a2230", top: "#7a6a80", rim: "#5a4a62", dark: "#08060c" });
  rect(c, sx + 11, 262, 16, 1, "#04040a"); dot(c, sx + 18, 258, "#a8a8b8"); dot(c, sx + 20, 258, "#a8a8b8");
  // the torso: hips on the seat, a rounded back leaning forward over the table edge, shoulders dropped onto the arms
  const hips = cap([sx + 2, 232], [sx + 9, 226], 8, 8.5);
  const spine = cap([sx + 9, 226], [sx + 19, 218], 8.5, 8);
  const shoulders = cap([sx + 19, 218], [sx + 24, 219], 7, 5.5);
  paint(c, union(hips, spine, shoulders), COAT);
  crease(c, [[sx + 5, 233], [sx + 10, 229], [sx + 11, 224]], "#4a3418"); crease(c, [[sx + 14, 223], [sx + 17, 218], [sx + 20, 212]], "#4a3418"); crease(c, [[sx + 3, 228], [sx + 8, 225]], "#4a3418");   // coat folds following the curve of the back
  crease(c, [[sx + 11, 231], [sx + 16, 226]], "#a88a50");
  rect(c, sx + 11, 225, 6, 5, "#3e5a48"); rect(c, sx + 11, 225, 6, 1, "#6a8a78"); rect(c, sx + 11, 229, 6, 1, "#223a2a"); dot(c, sx + 12, 226, "#223a2a"); dot(c, sx + 16, 228, "#223a2a");   // a sewn-on patch
  // the collar: a thick shearling roll where the neck sinks into the shoulders
  paint(c, cap([sx + 23, 214], [sx + 27, 216], 4.6, 4.2), { base: "#c8b890", top: "#f0e4bc", rim: "#e0d0a0", dark: "#8a7a58", mid: "#aa9a74" });
  for (const [dx, dy] of [[22, 213], [25, 212], [27, 214], [24, 216]] as const) dot(c, sx + dx, dy, "#a89868");
  // folded forearms flat on the tabletop, one over the other, carrying the head
  const fore1 = cap([sx + 25, top - 3], [tx + 11, top - 3], 3.2), fore2 = cap([sx + 27, top - 7], [tx + 8, top - 7], 3);
  paint(c, fore1, { ...COAT, base: "#7a5a30", mid: "#5a4020" }); paint(c, fore2, COAT);
  crease(c, [[sx + 32, top - 9], [sx + 33, top - 5]], "#4a3418"); crease(c, [[sx + 40, top - 9], [sx + 41, top - 5]], "#4a3418");
  paint(c, cap([tx + 8, top - 7], [tx + 13, top - 5], 2.6), SKIN);                                                                         // a hand tucked under the other arm
  for (const k of [0, 1, 2]) dot(c, tx + 10 + k, top - 6, "#a07058");
  // the head rests on the arms, cheek squashed, turned towards us; a knit beanie pulled low
  const head = cap([tx - 3, top - 14], [tx + 1, top - 12], 6.6, 6.2);
  paint(c, head, SKIN);
  rect(c, tx - 8, top - 14, 4, 1, "#2a2030"); rect(c, tx - 1, top - 14, 4, 1, "#2a2030"); dot(c, tx - 8, top - 13, "#2a2030"); dot(c, tx + 2, top - 13, "#2a2030");   // closed, heavy eyelids
  rect(c, tx - 4, top - 12, 2, 2, "#c08868"); rect(c, tx - 5, top - 8, 5, 2, "#8a4a3a"); rect(c, tx - 4, top - 8, 3, 1, "#3a1a1a");                    // nose, slack open mouth
  dot(c, tx - 9, top - 11, "#e8909a"); dot(c, tx + 3, top - 11, "#e8909a");
  for (let k = 0; k < 6; k++) dot(c, tx - 6 + k, top - 6 + (k % 2), "#6a5a48");                                                              // stubble
  const beanie = cap([tx - 3, top - 20], [tx + 1, top - 19], 7.4, 7);
  paint(c, minus(beanie, cap([tx - 3, top - 8], [tx + 1, top - 8], 14, 14)), { base: "#2a8a9a", top: "#6ad8e8", rim: "#4ab8c8", dark: "#144a56", mid: "#1c6674" });
  for (let k = -6; k <= 6; k += 2) crease(c, [[tx - 1 + k, top - 26], [tx - 1 + k, top - 17]], "#1a6270");
  rect(c, tx - 9, top - 17, 14, 2, "#1c6270"); rect(c, tx - 9, top - 17, 14, 1, "#4ab8c8");                                                    // folded cuff
  paint(c, cap([tx - 2, top - 27], [tx - 1, top - 27], 2.4), { base: "#e8c870", top: "#fff0b0", dark: "#b88a30" });                            // the bobble
  // things on the table
  paint(c, cap([tx + 12, top - 3], [tx + 19, top - 3], 2.8), { base: "#2a6a4a", top: "#7ad4a0", rim: "#58b484", dark: "#0e2a1c" });                  // a bottle lying on its side
  rect(c, tx + 20, top - 4, 2, 3, "#1e4a36"); rect(c, tx + 22, top - 4, 1, 3, "#c8c0a0"); rect(c, tx + 15, top - 4, 3, 2, "#d8d0b0");
  alphaRect(c, tx + 23, top - 1, 6, 1, "#3a8acc", 0.5);                                                                                      // a spill
}
