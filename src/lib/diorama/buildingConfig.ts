/**
 * One place for every adjustable visual value on the main building.
 * Positions are in REFERENCE pixels (the 1372x1328 reference JPG), like the artwork.
 * Changing a value here affects only the main building's lighting/atmosphere,
 * never its architecture, never the tree, never other scene elements.
 */

import type { Light } from "./buildingFx";

const WARM: [number, number, number] = [240, 150, 86];
const AMBER: [number, number, number] = [240, 178, 100];

/** global lighting behaviour */
export const LIGHTING = {
  /** overall brightness of every light (multiplies each light's `i`) */
  intensityScale: 0.9,
  /** overall size of every light (multiplies each light's rx/ry) */
  radiusScale: 1.3,
  /** how strongly light multiplies the surface colour (texture kept) */
  gain: 2.5,
  /** flat warm lift added on dark surfaces */
  add: 30,
  /** falloff sharpness; higher = tighter pool */
  falloff: 1.8,
  /** unlit shading: fraction of R,G,B removed from non-emissive pixels (cool, moody base) */
  shadowDim: [0.14, 0.1, 0.05] as [number, number, number],
};

/** light bleeding from bright windows/signs onto neighbours and the air */
export const BLOOM = {
  radiusNear: 3,
  radiusFar: 7,
  weightNear: 0.26,
  weightFar: 0.36,
  /** 0 = bloom keeps its source colour, 1 = fully white */
  desaturate: 0.22,
  /** how much bloom is added to surfaces */
  strength: 95,
  /** brightness and tint of the faint halo drawn into transparent sky */
  haloAlpha: 190,
  haloTint: 0.8,
};

/** surface dirt and noise on walls */
export const GRIT = {
  base: 0.9,
  /** large soft blotches */
  slow: 0.2,
  /** fine texture */
  fine: 0.09,
  /** per-pixel speckle */
  speckle: 0.07,
  /** vertical grime streaks: density threshold and darkness */
  streakThreshold: 0.62,
  streakStrength: 0.55,
};

/** atmospheric haze over the rear towers/skyscrapers: [x, y, w, h, colour, alphaTop, alphaBottom] */
export const HAZE = {
  leftSkyscraper: [36, 160, 240, 760, "#223a6a", 0.34, 0.56],
  rightSkyscraper: [1100, 120, 160, 780, "#2a3470", 0.28, 0.5],
  rearTower: [262, 100, 180, 470, "#2a3a74", 0.3, 0.5],
  midTower: [450, 330, 162, 380, "#26346e", 0.24, 0.44],
} as const;

/** every light that falls on the facade. Edit `i` (0..1.2) to dim/brighten; `col` is RGB. */
export const BUILDING_LIGHTS: Light[] = [
  // floor-1 shop window: warms the clapboard, the AC, the balcony rail below
  { x: 925, y: 552, rx: 230, ry: 150, col: WARM, i: 0.74, bias: 0.3 },
  // pink sign
  { x: 968, y: 455, rx: 190, ry: 70, col: [255, 70, 140], i: 0.85 },
  // floor-2 room + hanging lamp
  { x: 890, y: 820, rx: 260, ry: 150, col: WARM, i: 0.74, bias: 0.2 },
  // light pooling under the awning and onto the stairs
  { x: 990, y: 780, rx: 230, ry: 80, col: AMBER, i: 0.55, bias: 0.8 },
  // yellow brick panel
  { x: 1112, y: 850, rx: 120, ry: 150, col: AMBER, i: 0.6 },
  // long red sign across the lintel and the dark roof band above it
  { x: 888, y: 1000, rx: 330, ry: 95, col: [240, 80, 96], i: 0.82, bias: 0.5 },
  // door, pink panel, shop interior, red unit
  { x: 960, y: 1170, rx: 120, ry: 90, col: [255, 50, 40], i: 0.8 },
  { x: 1034, y: 1100, rx: 80, ry: 90, col: [255, 160, 200], i: 0.7 },
  { x: 800, y: 1100, rx: 160, ry: 90, col: [70, 140, 230], i: 0.55 },
  { x: 1240, y: 1190, rx: 100, ry: 70, col: [255, 70, 50], i: 0.7 },
  // lamp post throws warm light onto the annex's left side and the stairs
  { x: 166, y: 890, rx: 230, ry: 170, col: AMBER, i: 1.15, bias: -0.2 },
  // annex ground floor: yellow door, window with the monitor, orange AC
  { x: 262, y: 1136, rx: 130, ry: 110, col: [255, 196, 64], i: 1.0 },
  { x: 400, y: 1116, rx: 150, ry: 90, col: [255, 214, 96], i: 0.9 },
  { x: 252, y: 952, rx: 130, ry: 80, col: [255, 160, 64], i: 0.8 },
  // cool: cyan screen, cyan pipe, roof billboard, rear towers' glass
  { x: 527, y: 968, rx: 130, ry: 64, col: [138, 220, 240], i: 0.75 },
  { x: 580, y: 748, rx: 120, ry: 50, col: [79, 243, 255], i: 0.65 },
  { x: 1012, y: 332, rx: 170, ry: 80, col: [79, 243, 255], i: 0.7, bias: 0.6 },
  // orange billboard lights its supports and the roof boxes
  { x: 652, y: 235, rx: 200, ry: 70, col: [255, 138, 42], i: 0.7, bias: 0.4 },
  // warm bounce onto the first balcony's rail and underside, and cool sky-fill on the right edge
  { x: 820, y: 650, rx: 230, ry: 60, col: WARM, i: 0.5, bias: -0.3 },
  // gold-lit lamps inside the terrace garden
  { x: 330, y: 575, rx: 150, ry: 60, col: [255, 160, 60], i: 0.45 },
];
