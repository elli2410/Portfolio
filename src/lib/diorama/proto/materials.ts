/**
 * Material ramps for the prototype. Every material has a COOL ramp (moonlit / tech light)
 * and a WARM ramp (amber interior light), seven steps each, dark -> light.
 * Lighting never multiplies colours: a light only moves a pixel up or down its material's ramp,
 * and picks the warm or cool ramp by which light dominates there. Colours are all hand-set.
 * Palette direction: charcoal and deep navy surfaces, steel blue and muted teal details,
 * amber and orange only where something warm is lit; no purple.
 */
export type Ramp = readonly [string, string, string, string, string, string, string];
export type Material = { cool: Ramp; warm: Ramp };

export enum M {
  None = 0,
  Brick,
  Concrete,
  Metal,
  Wood,
  Glass,
  Rust,
  Paint,
  Plaster,
  Outline,
  Cloth,
}

const OUT: Ramp = ["#03050c", "#03050c", "#03050c", "#03050c", "#05070f", "#070a14", "#0a0e1a"];

export const MATERIALS: Record<number, Material> = {
  [M.Brick]: {
    cool: ["#070b16", "#0d1424", "#16203a", "#222f4a", "#33425e", "#4a5e7a", "#6e86a0"],
    warm: ["#0e0908", "#1a100d", "#2c1a14", "#44281c", "#643a24", "#8a5430", "#bc7a42"],
  },
  [M.Concrete]: {
    cool: ["#0a0e18", "#121a28", "#1c2736", "#2a384a", "#3c4e62", "#546a80", "#7c94a8"],
    warm: ["#100c0c", "#1c1614", "#2c2420", "#40342c", "#5a4a3c", "#7a6650", "#a08a68"],
  },
  [M.Metal]: {
    cool: ["#060a14", "#0e1624", "#182638", "#27394e", "#3a5470", "#5a7c9a", "#9ac0d8"],
    warm: ["#0c0a0a", "#181210", "#2a2018", "#40301e", "#62482a", "#8c6a3a", "#d0a468"],
  },
  [M.Wood]: {
    cool: ["#080c0e", "#10181a", "#1a2624", "#283632", "#3a4a40", "#546454", "#788a70"],
    warm: ["#0e0806", "#1c100a", "#301a0e", "#4c2c14", "#6e4420", "#966430", "#c89048"],
  },
  [M.Glass]: {
    cool: ["#03080f", "#06121e", "#0a2030", "#103246", "#1a4a62", "#2c7088", "#68b4c8"],
    warm: ["#080806", "#120f0a", "#221a10", "#3a2c18", "#5a4624", "#8a6c34", "#d0a458"],
  },
  [M.Rust]: {
    cool: ["#0c0808", "#1a0e0c", "#2e1812", "#4a2818", "#6c3c1c", "#945626", "#c88038"],
    warm: ["#100806", "#241008", "#401a0c", "#62280e", "#8a3c14", "#b85a1c", "#f09038"],
  },
  [M.Paint]: {
    cool: ["#0a0608", "#1a0c10", "#321418", "#521e20", "#762a28", "#9c3c34", "#c85c48"],
    warm: ["#120806", "#2a1008", "#4c1a0c", "#72280e", "#a03c14", "#d05c20", "#f89040"],
  },
  [M.Plaster]: {
    cool: ["#06101a", "#0c1c2a", "#142c3c", "#20404f", "#32586a", "#4e7a88", "#80aab4"],
    warm: ["#100a08", "#20140c", "#3a2412", "#5a381a", "#80522a", "#aa7440", "#dca468"],
  },
  [M.Cloth]: {
    cool: ["#060c14", "#0c1a24", "#16303a", "#224a52", "#34666a", "#4e8a86", "#7cb4a8"],
    warm: ["#100a06", "#221408", "#3e2210", "#603416", "#88501e", "#b87430", "#e8a850"],
  },
  [M.Outline]: { cool: OUT, warm: OUT },
};

/** direct emissive colours (never lit): lamp cores, neon tubes, screens */
export const GLOW = {
  amberCore: "#fff0c0",
  amber: "#ffc060",
  amberDeep: "#e08a30",
  orange: "#f0782a",
  cyan: "#7af0ff",
  cyanDeep: "#2ab0d0",
  white: "#e8f6ff",
  magenta: "#e8509a",
  green: "#5af0a8",
  red: "#ff4a4a",
};

/** how the light field turns into ramp steps (higher thresholds = tighter pools) */
export const LIGHT = {
  steps: [0.14, 0.28, 0.44, 0.6, 0.78, 0.95],
  /** wobble applied to thresholds so contours follow the surface instead of perfect circles */
  wobble: 0.05,
  /** warm wins over cool when warm >= cool * this */
  warmBias: 0.9,
  /** warm light must reach this strength before a pixel switches to its warm ramp; below it, light spill stays cool */
  warmFrom: 0.36,
};
