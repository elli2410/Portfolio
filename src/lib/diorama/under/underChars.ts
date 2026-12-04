/**
 * The three people, drawn at one consistent scale (a head is about 26 px; a standing bust is ~80 px tall) from joined forms: tapered capsules
 * for limbs, polygons for garments, masks for hair locks. Painting a mask lights its top-left edge and shades its lower-right edge, so each hair
 * lock, sleeve and fold reads as a separate layered shape. Fold lines are clipped to the garment they belong to.
 */
import { alphaRect, dot, rect, type Ctx } from "../px";
import { alphaRect as rawAlpha, dot as rawDot, rect as rawRect } from "../px";
import { creases as rawCreases, mCap as rawCap, mEll as rawEll, mPoly as rawPoly } from "./underShapes";
import { BAR } from "./underLayout";
import { tumbler } from "./underItems";
import { creases, has, mAdd, mAnd, mCap, mEll, mPoly, mSub, paint, shade, type Mask } from "./underShapes";

const mirror = (cx: number, pts: [number, number][]): [number, number][] => pts.map(([x, y]) => [2 * cx - 1 - x, y]);

/* ================================================================ bartender (CHARACTER-V3) */
/** slim adult in a brown knit sweater vest over a white collared shirt, sleeves rolled at the forearm, charcoal trousers, hands on hips.
 *  Messy dark-brown hair in separate locks hides the whole face: no eyes, nose or mouth by design. */
export type BartenderPose = { lift?: number; hx?: number };
export function bartender(c: Ctx, pose: BartenderPose = {}) {
  const cx = BAR.bartender.x + 19;
  const lift = pose.lift ?? 0, hx = pose.hx ?? 0;
  // the whole figure is authored at full size and scaled as one unit about the counter line, so proportions stay exact; shapes scale as masks, pixel details stay one pixel.
  // Idle motion lives in the same transform: breathing lifts the head and shoulders (most at the head, none at the waist); a slow head sway slides the head sideways.
  const S = 0.86, Y0 = 174;
  const T = (x: number, y: number): [number, number] => {
    const wl = Math.max(0, Math.min(1, (166 - y) / 34));
    const wx = y <= 126 ? 1 : y <= 133 ? (133 - y) / 7 : 0;
    return [cx + (x - cx) * S + hx * wx, Y0 + (y - Y0) * S - lift * wl];
  };
  const fy = (y: number) => T(cx, y)[1], fx = (x: number, y: number) => T(x, y)[0];
  const mPoly = (pts: [number, number][]) => rawPoly(pts.map(([x, y]) => T(x, y)));
  const mCap = (x0: number, y0: number, x1: number, y1: number, r0: number, r1 = r0) => { const [a, b] = T(x0, y0), [d, e] = T(x1, y1); return rawCap(a, b, d, e, r0 * S, r1 * S); };
  const mEll = (x: number, y: number, rx: number, ry: number) => { const [a, b] = T(x, y); return rawEll(a, b, rx * S, ry * S); };
  const creases = (cc: Ctx, m: Mask, pts: [number, number][], col: string) => rawCreases(cc, m, pts.map(([x, y]) => T(x, y)), col);
  const dot = (cc: Ctx, x: number, y: number, col: string) => { const [a, b] = T(x + 0.5, y + 0.5); rawDot(cc, Math.round(a - 0.5), Math.round(b - 0.5), col); };
  const box = (x: number, y: number, w: number, h: number) => { const [a, b] = T(x, y), [d, e] = T(x + w, y + h); const x0 = Math.round(a), y0 = Math.round(b); return [x0, y0, Math.max(1, Math.round(d) - x0), Math.max(1, Math.round(e) - y0)] as const; };
  const rect = (cc: Ctx, x: number, y: number, w: number, h: number, col: string) => rawRect(cc, ...box(x, y, w, h), col);
  const alphaRect = (cc: Ctx, x: number, y: number, w: number, h: number, col: string, a: number) => rawAlpha(cc, ...box(x, y, w, h), col, a);
  const SH = "#d8d8e0", SHL = "#f0f0f6", SHM = "#b8bacc", SHD = "#7c809c";
  const SK = "#f0c8a4", SKH = "#fadcc0", SKL = "#c8967a", SKM = "#deb08c";
  const VB = "#8c4c2a", VH = "#b8703e", VL = "#4a2414", VM = "#70391f";
  const TR = "#2a2c34", TRH = "#4a4e5e", TRL = "#121318";
  const interior = (m: Mask, x: number, y: number) => has(m, x - 1, y) && has(m, x + 1, y) && has(m, x, y - 1) && has(m, x, y + 1);
  // trousers (visible just above the counter): straight charcoal, a pleat each side
  const trousers = mPoly([[cx - 12, 160], [cx + 12, 160], [cx + 13, 176], [cx - 13, 176]]);
  paint(c, trousers, TR, TRH, TRL);
  creases(c, trousers, [[cx - 4, 163], [cx - 5, 176]], TRL); creases(c, trousers, [[cx + 4, 163], [cx + 5, 176]], TRL); creases(c, trousers, [[cx - 9, 166], [cx - 7, 172]], "#3a3e4c");
  // white shirt body
  const shirt = mPoly([[cx - 6, 125], [cx + 6, 125], [cx + 15, 131], [cx + 16, 140], [cx + 13, 164], [cx - 13, 164], [cx - 16, 140], [cx - 15, 131]]);
  paint(c, shirt, SH, SHL, SHD, SHM);
  // neck and the V of skin at the open collar
  const neck = mPoly([[cx - 4, 120], [cx + 4, 120], [cx + 5, 129], [cx, 135], [cx - 5, 129]]);
  paint(c, neck, SK, SKH, SKL, SKM); shade(c, neck, (x, y) => (y < Math.round(fy(126)) ? SKL : null));
  // the vest: two knit panels around a V, a ribbed hem, a darker trim along the V and the armholes
  const vFull = mPoly([[cx - 12, 130], [cx + 12, 130], [cx + 13, 138], [cx + 12, 150], [cx + 13, 164], [cx - 13, 164], [cx - 12, 150], [cx - 13, 138]]);
  const vee = mPoly([[cx - 7, 126], [cx + 7, 126], [cx, 149]]);
  const vest = mSub(vFull, vee);
  paint(c, vest, VB, VH, VL, VM);
  shade(c, vest, (x, y) => {
    if (!interior(vest, x, y)) return null;
    if (y >= Math.round(fy(159))) return x % 2 === 0 ? VL : VM;                                      // ribbed hem
    if ((x + 2 * (y % 2)) % 4 === 0) return x < cx ? VH : VM;                         // knit stitches, lighter on the lit side
    return null;
  });
  rect(c, cx - 13, 164, 26, 1, "#2a130a");                                           // hem shadow line
  creases(c, vest, [[cx - 7, 127], [cx, 148]], VL); creases(c, vest, [[cx + 7, 127], [cx, 148]], VL);   // V trim
  creases(c, vest, [[cx - 6, 127], [cx + 1, 147]], "#a8643a"); creases(c, vest, [[cx + 6, 127], [cx - 1, 147]], VM);
  creases(c, vest, [[cx - 12, 142], [cx - 12, 158]], VL); creases(c, vest, [[cx + 12, 142], [cx + 12, 158]], VL);   // side seams
  creases(c, vest, [[cx - 12, 156], [cx - 6, 158]], VL); creases(c, vest, [[cx + 12, 156], [cx + 6, 158]], VL);     // pulled by the hands on the hips
  creases(c, vest, [[cx - 11, 152], [cx - 7, 155]], VM); creases(c, vest, [[cx + 11, 152], [cx + 7, 155]], VM);
  // placket and buttons showing in the V, shadow of the neck on the shirt
  rect(c, cx, 140, 1, 9, SHD); dot(c, cx - 1, 142, SHL); dot(c, cx + 1, 145, SHM);
  paint(c, mPoly([[cx - 4, 130], [cx + 4, 130], [cx, 138]]), SK, SKH, SKL);
  alphaRect(c, cx - 3, 138, 6, 1, "#7a6a70", 0.35);
  // collar: two pointed wings lying over the vest, a stand at the nape
  const wing: [number, number][] = [[cx - 7, 123], [cx - 1, 128], [cx - 5, 137], [cx - 11, 132]];
  paint(c, mPoly(wing), SH, SHL, SHD, SHM); paint(c, mPoly(mirror(cx, wing)), SH, SHL, SHD, SHM);
  creases(c, mPoly(wing), [[cx - 9, 129], [cx - 4, 134]], SHM); creases(c, mPoly(mirror(cx, wing)), [[cx + 8, 129], [cx + 3, 134]], SHM);
  // arms: short white upper sleeve, a rolled cuff just below the elbow, a bare forearm, a hand resting on the hip
  for (const s of [-1, 1] as const) {
    const up = mCap(cx + s * 13.5, 134, cx + s * 19.5, 146, 3.5, 3.2);
    paint(c, up, SH, SHL, SHD, SHM);
    creases(c, up, [[cx + s * 16, 141], [cx + s * 22, 143]], SHD); creases(c, up, [[cx + s * 17, 144], [cx + s * 22, 146]], SHM); creases(c, up, [[cx + s * 13, 136], [cx + s * 15, 142]], SHM);
    const fore = mCap(cx + s * 19, 149, cx + s * 14, 158, 2.6, 2.2);
    paint(c, fore, SK, SKH, SKL, SKM);
    const roll = mCap(cx + s * 16.5, 147.5, cx + s * 22, 151.5, 2.3, 2.3);
    paint(c, roll, SH, SHL, SHD, SHM); creases(c, roll, [[cx + s * 19, 147], [cx + s * 24, 151]], SHM); creases(c, roll, [[cx + s * 18, 150], [cx + s * 22, 153]], SHD);
    paint(c, mEll(cx + s * 13, 161, 3.3, 3), SK, SKH, SKL);
    dot(c, cx + s * 11, 162, SKL); dot(c, cx + s * 12, 164, SKL); dot(c, cx + s * 14, 164, SKL); dot(c, cx + s * 16, 159, SKH);
  }
  // ---- hair, placed from CHARACTER-V3's own pixel grid (u,v in reference cells): a wide, low, angular mop with a notched crown and a dark outline.
  // Layered angular sections with pointed ends; the fringe ends in a ragged edge across the forehead, leaving the right cheek, jaw and the left ear visible.
  const PP = (pts: [number, number][]) => mPoly(pts.map(([u, v]) => [cx + u * 0.95, 98 + v * 0.95] as [number, number]));
  const DEEP = "#140c0a", CH = "#2c1a14", CH2 = "#382218", CH3 = "#241510", MID = "#483020", LITE = "#5c4030", HLC = "#6e5446", LOW = "#0e0807";
  const outline = PP([[-5.5, 0], [-1.5, 0], [-1.5, 1.2], [1.5, 1.2], [1.5, 0], [7, 0], [7.5, 1.2], [9, 2], [10, 3.4], [12, 4.6], [13.5, 6], [14.5, 7.5], [15.5, 9], [17, 9.5], [17, 12.5], [15.5, 12.5], [16.5, 14], [17, 17], [17, 21], [15.5, 21.5], [14.5, 22.5], [15.5, 23.5], [14.5, 25], [12.5, 27], [8.8, 27], [8.3, 25.5], [8.8, 24], [-4, 24], [-4.5, 26.5], [-13, 26.5], [-13, 25], [-16.75, 25], [-16.75, 23], [-15.5, 22.5], [-15.5, 15], [-14, 14], [-14, 12.5], [-16.75, 12.5], [-16.75, 9.5], [-14, 9], [-14, 7.5], [-12.75, 6], [-11, 4.5], [-10, 3], [-8.5, 2], [-8, 1.2], [-5.5, 1.2]]);
  const faceM = PP([[-4.3, 19.8], [0, 19.8], [0.2, 17.2], [2.8, 17.2], [3, 19], [5.5, 19], [5.5, 17], [6.8, 15.6], [8.8, 15.6], [8.8, 22], [7.5, 24], [4, 25.6], [0, 25.6], [-2, 24.5], [-4.3, 23]]);
  const earM = mEll(cx - 10 * 0.95, 98 + 17.5 * 0.95, 1.7, 2.2);
  const hairM = mSub(mSub(outline, faceM), earM);
  // skin: jaw and cheek lit, the part under the fringe in shadow; the ear
  paint(c, faceM, SK, SK, SKM, SK);
  shade(c, faceM, (x, y) => (y < fy(98 + 20.5 * 0.95) ? "#c88e70" : null));
  paint(c, earM, SK, SK, SKL); dot(c, Math.round(cx - 9.6), Math.round(98 + 17.8 * 0.95), SKL);
  // the dark base mass
  paint(c, hairM, CH);
  // layered sections, back to front, each a tapered angular polygon
  const sec = (pts: [number, number][], base: string, hi: string = "#402a1c") => paint(c, mAnd(PP(pts), hairM), base, hi, "#1c100c");
  // sides first: short angular stubs and the lower flicks
  sec([[-17, 9.5], [-13, 9], [-13, 13.5], [-17, 13]], CH2, LITE);
  sec([[-16, 14], [-12, 13.5], [-12, 19.5], [-14, 22], [-16, 21]], CH3);
  sec([[-17, 22], [-13, 21], [-8.5, 24], [-8, 26.5], [-13, 26.5], [-13, 25], [-17, 25]], CH2);
  sec([[13, 8], [17, 9.5], [17, 13.5], [13, 13]], CH2);
  sec([[14, 13], [17, 14], [17, 21], [14, 22], [11, 18], [10, 14]], CH3);
  sec([[14.5, 21], [10, 22], [9, 27], [12.5, 27], [15.5, 24]], CH2);
  // crown: short, compact, overlapping, pointing different ways
  sec([[-12, 7], [-8, 3], [-1.5, 1.2], [0.5, 2.5], [-2, 6.5], [-6.5, 10]], MID, LITE);
  sec([[-2, 1.2], [3, 1.2], [7.5, 3.2], [8.5, 6.5], [3.5, 8.5], [0, 5.5]], CH2);
  sec([[3.5, 3.5], [9, 3.8], [13.5, 8], [11, 10.5], [6, 9.5], [5, 6]], CH);
  sec([[-14.5, 8.5], [-10.5, 5.5], [-6.5, 9.5], [-7.5, 13], [-12.5, 13.5]], MID, LITE);
  // the fringe: diagonal locks with tapered ends, longest on the left, shorter and overlapping toward the right
  sec([[-12.5, 9.5], [-6, 8], [-3, 14], [-4, 20], [-7.5, 19.2], [-9.5, 20.2], [-12, 15]], CH2);
  sec([[-8, 7.5], [-1, 7], [1.5, 13], [0.2, 17.3], [-2, 19.8], [-5.5, 19.5], [-6.5, 13]], CH);
  sec([[-3, 8], [4.5, 8], [7.5, 13], [6.8, 16], [3.8, 19.6], [2.6, 17.2], [-0.6, 15.5]], CH3);
  sec([[0, 9], [6.5, 9], [9.5, 13.5], [6.5, 14], [2, 12.5]], CH2);
  sec([[-9, 8.5], [-3, 9.5], [1.5, 15], [-1, 18.5], [-6.5, 16]], MID, LITE);
  // grey-brown highlight clusters sitting across the forehead band, and a lit patch on the upper left, following the locks
  const hl = (v: number, u0: number, u1: number, col: string) => { const y = Math.round(fy(98 + v * 0.95)); for (let x = Math.round(fx(cx + u0 * 0.95, 98 + v * 0.95)); x <= Math.round(fx(cx + u1 * 0.95, 98 + v * 0.95)); x++) if (has(hairM, x, y)) rawDot(c, x, y, col); };
  hl(11.2, -5.5, -1.5, HLC); hl(12.2, -4.5, -2.5, HLC); hl(11.2, 0.3, 1.8, HLC); hl(12.2, 0.3, 1.2, HLC); hl(11.2, 4.8, 7.8, HLC); hl(12.2, 5.8, 7, HLC); hl(11.6, 8.8, 11.2, "#5a4436");
  hl(6, -11, -8, LITE); hl(7, -11.5, -7.5, LITE); hl(8, -11, -7, LITE); hl(9, -10.5, -8, "#4a3426"); hl(3, -8, -5, "#4a3226"); hl(4, -6.5, -3.5, "#4a3226"); hl(5, -5, -2.5, "#4a3226"); hl(5.5, 10, 12, "#4a3226");
  // dark seams between locks, then the outline
  for (const seam of [[[1.6, 12], [0.2, 17]], [[-9, 12], [-8.6, 19.5]], [[-1.5, 1.6], [-2.5, 6.5]], [[3, 2], [0.5, 6]], [[7, 3.5], [5.5, 9.5]], [[-10.5, 6], [-7, 10]]] as [number, number][][]) creases(c, hairM, [[cx + seam[0][0] * 0.95, 98 + seam[0][1] * 0.95], [cx + seam[1][0] * 0.95, 98 + seam[1][1] * 0.95]], DEEP);
  shade(c, hairM, (x, y) => (has(hairM, x - 1, y) && has(hairM, x + 1, y) && has(hairM, x, y - 1) && has(hairM, x, y + 1) ? null : DEEP));
}

/* ============================================================ hooded regular (seen from behind) */
export type RegularPose = { p?: number; tilt?: number };
/** p: 0 = glass resting on the counter, 1 = glass raised beside the hood; tilt: the head leans back a pixel for a swallow */
export function regular(c: Ctx, pose: RegularPose = {}) {
  const x = BAR.stools[BAR.regularStool];
  const p = pose.p ?? 0, hd = pose.tilt ?? 0;
  const HD = "#3b4778", HDH = "#6a7cbc", HDL = "#222a50", HDM = "#2e3866";
  const JN = "#2a3866", JNH = "#4a5e9c", JNL = "#161e3c", JNM = "#20294f";
  const SK = "#d8a888", SKL = "#a87860";
  // forearms rest on the counter top, going away from us: only their near ends show before the torso hides them
  const fL = mCap(x - 16, 178, x - 9, 171, 3.8, 3.2), fR = mCap(x + 16, 178, x + 9, 171, 3.8, 3.2);
  paint(c, fL, HD, HDH, HDL, HDM); paint(c, fR, HD, HDH, HDL, HDM);
  // calves hang either side of the stool post, boots seen from behind on the foot ring
  for (const s of [-1, 1] as const) {
    const cv = mCap(x + s * 8, 209, x + s * 9, 228, 4.4, 3.6);
    paint(c, cv, JN, JNH, JNL, JNM); creases(c, cv, [[x + s * 5, 216], [x + s * 12, 217]], JNL); creases(c, cv, [[x + s * 6, 222], [x + s * 11, 223]], JNM);
    const boot: [number, number][] = s < 0 ? [[x - 14, 225], [x - 4, 225], [x - 3, 232], [x - 15, 232]] : [[x + 3, 225], [x + 13, 225], [x + 14, 232], [x + 2, 232]];
    paint(c, mPoly(boot), "#17171f", "#3e3e54", "#06060a"); rect(c, s < 0 ? x - 15 : x + 2, 231, 13, 2, "#08080c");
    rect(c, s < 0 ? x - 10 : x + 7, 226, 3, 3, "#2a2a3a"); dot(c, s < 0 ? x - 9 : x + 8, 227, "#9a9ab0");
  }
  // seat region: jeans over the stool
  const seat = mPoly([[x - 13, 201], [x + 13, 201], [x + 14, 209], [x - 14, 209]]);
  paint(c, seat, JN, JNH, JNL, JNM); creases(c, seat, [[x, 204], [x, 209]], JNL);
  // torso from behind: natural shoulders, the spine's seam, a tapering waist and a ribbed hem
  const torso = mPoly([[x - 6, 154], [x + 6, 154], [x + 13, 157], [x + 16, 163], [x + 14, 176], [x + 11, 190], [x + 12, 198], [x + 13, 204], [x - 13, 204], [x - 12, 198], [x - 11, 190], [x - 14, 176], [x - 16, 163], [x - 13, 157]]);
  paint(c, torso, HD, HDH, HDL, HDM);
  creases(c, torso, [[x, 160], [x + 1, 175], [x, 198]], HDL);
  creases(c, torso, [[x - 6, 156], [x - 13, 160]], HDL); creases(c, torso, [[x + 6, 156], [x + 13, 160]], HDL);
  creases(c, torso, [[x - 14, 170], [x - 9, 175], [x - 6, 184]], HDM); creases(c, torso, [[x + 14, 170], [x + 9, 175], [x + 6, 184]], HDM);
  creases(c, torso, [[x - 11, 187], [x - 5, 190], [x - 2, 197]], HDL); creases(c, torso, [[x + 11, 187], [x + 5, 190], [x + 2, 197]], HDL);
  for (let a = 0; a < 16; a++) { const ang = (a / 16) * 6.283; dot(c, x + 6 + Math.round(Math.cos(ang) * 3), 176 + Math.round(Math.sin(ang) * 3), "#4a8aa8"); }
  rect(c, x + 5, 175, 3, 3, "#3a6a88"); dot(c, x + 6, 176, "#8ad8e8");
  paint(c, mPoly([[x - 13, 198], [x + 13, 198], [x + 13, 204], [x - 13, 204]]), "#2a3466", "#4a5a94", HDL);
  for (let i = -12; i <= 12; i += 2) dot(c, x + i, 201, HDL);
  // the glass rides in his right hand: on the counter at rest, tipped toward his face when raised
  const lerp = (u: number, v: number, t: number) => u + (v - u) * t;
  const hand: [number, number] = [lerp(x + 19, x + 12.5, p), lerp(169, 152.5, p)], elbow: [number, number] = [lerp(x + 17, x + 17.5, p), lerp(175.5, 173, p)];
  const G: [number, number] = [hand[0] + lerp(3.2, 1.0, p), hand[1] + lerp(1, -3.5, p)];
  const sm = Math.max(0, Math.min(1, (p - 0.6) / 0.4)), th = -0.8 * sm * sm * (3 - 2 * sm), cs = Math.cos(th), sn = Math.sin(th);
  const rot = (u: number, v: number): [number, number] => [G[0] + u * cs - v * sn, G[1] + u * sn + v * cs];
  const glassM = mPoly([rot(-3, -4), rot(3, -4), rot(2.5, 4), rot(-2.5, 4)]);
  const liquid = mAnd(glassM, mPoly([[x - 60, G[1] + 0.5 + sm * 1.2], [x + 60, G[1] + 0.5 + sm * 1.2], [x + 60, G[1] + 20], [x - 60, G[1] + 20]]));
  // the hood: a rounded head-sized form from behind, a pointed crown, a centre seam, a gathered cowl at the neck and shoulders
  const cowl = mEll(x, 157.5, 13, 5);
  paint(c, cowl, "#44528a", "#8296d4", HDL, "#33406e");
  creases(c, cowl, [[x - 11, 159], [x - 6, 161]], HDL); creases(c, cowl, [[x + 11, 159], [x + 6, 161]], HDL);
  const hood = mAdd(mEll(x, 146 - hd, 10.6, 12), mCap(x + 1, 136 - hd, x + 2, 132 - hd, 4.2, 1.4));
  paint(c, hood, HD, HDH, HDL, HDM);
  creases(c, hood, [[x + 1, 133 - hd], [x + 1, 142 - hd], [x, 154 - hd]], HDL);
  creases(c, hood, [[x - 8, 138 - hd], [x - 5, 147 - hd], [x - 3, 155 - hd]], HDM); creases(c, hood, [[x + 8, 138 - hd], [x + 6, 147 - hd], [x + 4, 155 - hd]], HDM); creases(c, hood, [[x - 5, 136 - hd], [x - 2, 142 - hd]], HDM);
  shade(c, hood, (px, py) => (py < 141 - hd && px < x - 1 && px > x - 7 && (px + py) % 4 === 0 ? HDH : null));
  creases(c, hood, [[x - 9, 150 - hd], [x - 7, 155 - hd]], HDL); creases(c, hood, [[x + 9, 150 - hd], [x + 7, 155 - hd]], HDL);
  // arms: upper arms close to the body, the right forearm carrying the glass up and back
  const uL = mCap(x - 13, 161, x - 17, 176, 4.4, 3.8), uR = mCap(x + 13, 161, elbow[0], elbow[1], 4.4, 3.8);
  paint(c, uL, HD, HDH, HDL, HDM); creases(c, uL, [[x - 20, 168], [x - 15, 171]], HDL);
  const foreR = mCap(elbow[0], elbow[1], hand[0], hand[1], 3.6, 2.9);
  paint(c, foreR, HD, HDH, HDL, HDM); creases(c, foreR, [[elbow[0] - 3, lerp(elbow[1], hand[1], 0.35)], [elbow[0] + 3, lerp(elbow[1], hand[1], 0.35) + 2]], HDL); creases(c, foreR, [[elbow[0] - 3, lerp(elbow[1], hand[1], 0.65)], [elbow[0] + 1, lerp(elbow[1], hand[1], 0.65) + 1]], HDM);
  paint(c, uR, HD, HDH, HDL, HDM); creases(c, uR, [[x + 14, 168], [x + 20, 171]], HDL);
  paint(c, mCap(lerp(hand[0], elbow[0], 0.3), lerp(hand[1], elbow[1], 0.3), lerp(hand[0], elbow[0], 0.1), lerp(hand[1], elbow[1], 0.1), 3.2), "#2e3866", "#4a5a94", HDL);
  paint(c, glassM, "#a8d8f0", "#e8f8ff", "#4a88b0"); paint(c, liquid, "#e8a040", "#ffd070", "#a86a20");
  dot(c, Math.round(rot(-1.5, -3)[0]), Math.round(rot(-1.5, -3)[1]), "#ffffff");
  paint(c, mEll(hand[0], hand[1], 3.1, 2.8), SK, "#f0c4a4", SKL); dot(c, Math.round(hand[0] - 2.5), Math.round(hand[1] - 1.5), "#f0c4a4"); dot(c, Math.round(hand[0] - 2.5), Math.round(hand[1] + 0.5), SK);
}

/* ======================================================== passed-out dweller */
export function dweller(c: Ctx) {
  const sx = BAR.dwellerStool, top = BAR.table.top, foot = BAR.table.foot, tx = BAR.table.cx;
  const J = "#8e6e3e", JH = "#e0c07c", JL = "#4a361c", JM = "#6e5230";
  const P = "#2c364c", PH = "#4c5c7c", PL = "#141a28";
  const SK = "#dcae8c", SKL = "#a87a60";
  // stool under him
  paint(c, mPoly([[sx - 10, 238], [sx + 10, 238], [sx + 11, 241], [sx - 11, 241]]), "#7a3a3a", "#b86a5a", "#3a1618");
  rect(c, sx - 1, 241, 3, foot - 243, "#8aa0b8"); rect(c, sx - 1, 241, 1, foot - 243, "#e8f4fc"); rect(c, sx + 1, 241, 1, foot - 243, "#2e405a");
  rect(c, sx - 10, foot - 2, 21, 3, "#26364e"); rect(c, sx - 10, foot - 2, 21, 1, "#7a94b4");
  // legs: thigh forward under the table, shin down, a worn boot
  const leg = mAdd(mCap(sx + 1, 236, sx + 16, 240, 6.3, 5.5), mCap(sx + 16, 240, sx + 17, 257, 5.5, 4.2));
  paint(c, leg, P, PH, PL); creases(c, leg, [[sx + 13, 246], [sx + 21, 248]], PL); creases(c, leg, [[sx + 13, 252], [sx + 21, 254]], PL);
  paint(c, mPoly([[sx + 11, 255], [sx + 23, 255], [sx + 27, 259], [sx + 27, 263], [sx + 10, 263], [sx + 10, 259]]), "#16141c", "#46424f", "#06060a"); rect(c, sx + 10, 263, 18, 1, "#2a2a34");
  dot(c, sx + 17, 257, "#a8a8b8"); dot(c, sx + 19, 258, "#a8a8b8");
  // back: pelvis on the seat, the spine curving forward, shoulders rounded and dropped low
  const back = mAdd(mCap(sx - 2, 232, sx + 4, 223, 9, 10), mCap(sx + 4, 223, sx + 17, 212, 10, 9.2), mEll(sx + 19, 212, 8.6, 7.6));
  paint(c, back, J, JH, JL, JM);
  for (const pts of [[[sx - 9, 233], [sx - 2, 230], [sx + 8, 231]], [[sx - 8, 226], [sx, 222], [sx + 8, 222]], [[sx - 2, 219], [sx + 6, 215], [sx + 13, 215]], [[sx + 8, 210], [sx + 15, 207]], [[sx - 10, 237], [sx - 5, 239]]] as [number, number][][]) creases(c, back, pts, JL);
  for (const pts of [[[sx - 6, 229], [sx + 1, 226]], [[sx + 2, 217], [sx + 9, 213]], [[sx + 12, 222], [sx + 17, 219]]] as [number, number][][]) creases(c, back, pts, JM);
  for (const hx of [sx - 8, sx - 5, sx - 2, sx + 1, sx + 4]) dot(c, hx, 240, JL);                                                         // frayed hem over the seat
  const patch = mPoly([[sx - 1, 224], [sx + 6, 224], [sx + 6, 231], [sx - 1, 231]]);
  paint(c, patch, "#4a6a58", "#78a090", "#2a4a38"); dot(c, sx, 225, "#2a4a38"); dot(c, sx + 5, 230, "#2a4a38"); creases(c, patch, [[sx, 228], [sx + 5, 226]], "#2a4a38");
  // folded forearms laid across the table, hands under the head
  const farArm = mCap(sx + 20, 216, sx + 50, 219, 4.6, 4.2);
  const nearArm = mCap(sx + 21, 221.5, sx + 51, 222.4, 4.6, 4.4);
  paint(c, farArm, "#6e5230", "#a08050", JL, "#5a4228"); paint(c, nearArm, "#a8844c", "#e0c07c", JL, "#8e6e3e");
  creases(c, mAdd(nearArm, farArm), [[sx + 16, 213], [sx + 17, 227]], "#241808");                                                         // shoulder seam: the sleeve starts here
  for (const fx of [sx + 27, sx + 34, sx + 41]) { creases(c, nearArm, [[fx, 218], [fx + 2, 226]], JL); creases(c, farArm, [[fx + 3, 213], [fx + 4, 221]], JL); }
  paint(c, mPoly([[sx + 44, 218], [sx + 49, 218], [sx + 49, 227], [sx + 44, 227]]), "#6e5230", JM, JL);                                    // cuff
  paint(c, mAdd(mCap(sx + 49, 222, sx + 54, 222.4, 3.4, 3.0), mCap(sx + 51, 219, sx + 55, 220, 2.2)), SK, "#f0c8a8", SKL);
  for (const hy of [221, 223]) dot(c, sx + 53, hy, SKL);                                                                                    // fingers
  alphaRect(c, sx + 30, 217, 16, 2, "#1a1208", 0.4);                                                                                         // the head's weight pressing on the arms
  // head resting sideways on the arms, with a knit beanie, closed eyes and a slack mouth
  const collar = mCap(sx + 24, 211, sx + 31, 210, 6.2, 5.4);
  paint(c, collar, "#d8c898", "#fff0c0", "#9a8a5c"); for (const [dx, dy] of [[22, 210], [26, 213], [28, 208], [24, 207], [30, 212]] as const) dot(c, sx + dx, dy, "#a89868");
  const head = mEll(sx + 37, 208.5, 8.4, 7.9);
  paint(c, head, SK, "#f0c8a8", SKL, "#c89a7c");
  paint(c, mEll(sx + 29.6, 210, 2, 3), SK, "#f0c8a8", SKL);                                                                                // ear
  const beanie = mAnd(mEll(sx + 37, 205, 9.6, 7.8), mPoly([[sx + 26, 190], [sx + 50, 190], [sx + 50, 208], [sx + 26, 208]]));
  paint(c, beanie, "#2a8a9a", "#6ad0de", "#165662");
  shade(c, beanie, (px, py) => (px % 3 === 0 && py < 206 ? "#1c6674" : null));
  paint(c, mPoly([[sx + 28, 206], [sx + 46, 206], [sx + 46, 210], [sx + 28, 210]]), "#1f7686", "#58bccc", "#134854");
  for (let i = 0; i < 9; i++) dot(c, sx + 29 + i * 2, 208, "#134854");
  paint(c, mEll(sx + 36, 196.5, 3.2, 3.2), "#e8c870", "#fff0b0", "#b88a30");
  rect(c, sx + 32, 211, 4, 1, "#2a2030"); rect(c, sx + 40, 211, 4, 1, "#2a2030"); dot(c, sx + 32, 210, "#2a2030"); dot(c, sx + 43, 210, "#2a2030");   // closed, drooping eyes
  rect(c, sx + 31, 208, 4, 1, "#4a3828"); rect(c, sx + 40, 208, 4, 1, "#4a3828");                                                           // brows
  dot(c, sx + 38, 213, "#b88468"); dot(c, sx + 38, 214, "#c8946f"); rect(c, sx + 35, 216, 5, 1, "#7a3a30"); rect(c, sx + 36, 217, 3, 1, "#a8504a"); dot(c, sx + 38, 218, "#8ac0e0");   // nose, slack mouth, a drop of drool
  dot(c, sx + 32, 214, "#e8909a"); dot(c, sx + 33, 214, "#e8909a"); dot(c, sx + 43, 214, "#e8909a");                                         // flushed cheeks
  for (const hx of [sx + 34, sx + 36, sx + 38, sx + 40, sx + 42]) dot(c, hx, 215, "#7a6450");                                                  // stubble
  // a bottle on its side at the far end of the table, a little spilled
  paint(c, mAdd(mCap(tx + 12, top - 3.2, tx + 22, top - 3.2, 3.0, 2.8), mCap(tx + 22, top - 3.2, tx + 26, top - 3.2, 1.7, 1.4)), "#2a6a4a", "#6cc494", "#16402c");
  rect(c, tx + 15, top - 4, 4, 3, "#d8d0b0"); alphaRect(c, tx + 27, top - 1, 7, 1, "#3a8acc", 0.55);
}
/** where the Zzz mark floats once animation begins: above the sleeper's head, drifting up and right (not drawn yet) */
export const ZZZ_ANCHOR = { x: BAR.dwellerStool + 46, y: 184 };
