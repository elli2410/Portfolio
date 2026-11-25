/**
 * Surface scene: world size, where each element sits, and every adjustable
 * visual value. Positions are in art pixels (1 art px = 3 reference px, the
 * same density as the building). Art files draw relative to their own canvas
 * and never read each other; only this file and surfaceScene.ts know where
 * things go.
 */

export const WORLD = { w: 1120, h: 540 };
/** pavement line: where feet, vending machines and the building base sit */
export const GROUND = 470;

/** the raised walkway the tree grows beside: deck, railing and the piers that carry it */
export const BRIDGE = {
  /** left end of the deck (it runs off the right edge of the world) */
  x0: 560,
  deckTop: 330,
  deckH: 34,
  railTop: 298,
  piers: [560, 1040],
  pierW: 40,
  /** street pole and lamp, left of the bridge */
  poleX: 534,
};

export const PLACE = {
  /** top-left of the building canvas; its pavement line (art y 395) lands on GROUND */
  building: { x: 24, y: GROUND - 395 },
  /** the tree trunk's base centre */
  tree: { x: 880, base: BRIDGE.deckTop + 8 },
  /** vending machines stand on the ground, x = left edge */
  vendoProjects: { x: 690 },
  vendoSkills: { x: 782 },
  bicycle: { x: 864 },
  pedestrians: { smoker: 520, reader: 618, walkerA: 470, walkerB: 700 },
};

export const SKY = {
  top: "#0a0c2c",
  mid: "#1c2a66",
  horizon: "#3a3a86",
  glow: "#d06aa8",
  starCount: 90,
};

/** tree animation: how far the canopy layers drift (px) and how fast (seconds per cycle) */
export const TREE_MOTION = { sway: 1.4, period: 7 };

/** vending machine screen and sign behaviour */
export const VENDO = {
  fishSpeed: 0.55,
  signFlickerHz: 0.35,
};

/** neon flicker for the building signs, as a fraction of brightness lost */
export const AMBIENT = {
  flickerDepth: 0.12,
  flickerHz: 0.5,
};

/** lights thrown on the street and props by the shop and vending machines */
export const STREET_LIGHT = {
  intensityScale: 1,
};

/**
 * The distant city: elevated viaduct, tram and the big screens. Colours of the
 * towers and their lit windows live in cityArt.ts; the numbers you are most
 * likely to adjust live here.
 */
export const CITY = {
  /** top of the viaduct deck (world y); the tram rides on it */
  viaductY: 238,
  /** tram: left edge at t = 0, px per second (used by the ambient stage), and loop length */
  tram: { x: 575, speed: 5, loop: 1500 },
  /** seconds each distant advertisement scene stays up */
  adSceneSeconds: 6,
  /** share of towers with a lit crown accent, and of windows lit */
  crownShare: 0.28,
  windowLit: { far: 0.05, mid: 0.2 },
  /** haze laid over each depth layer (alpha) */
  haze: { far: 0.34, mid: 0.2 },
};
