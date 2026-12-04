/**
 * Geometry of the street cutaway and the bar. World coordinates match the page (560 wide, street at y=300);
 * the underground canvas uses local y (world y - STREET). The old stair shaft is gone: the slab runs the full width.
 */
export const W = 560;
export const WORLD_H = 612;
export const STREET = 300;
export const UH = WORLD_H - STREET;
/** compact cutaway: the whole street-to-bar transition is ~24px of structure, with the services tucked into the ceiling zone of the room */
export const LAYER = {
  paving: { y: 0, h: 5 },
  base: { y: 5, h: 4 },
  slab: { y: 9, h: 14 },
  soffit: 23,
  room: 24,
  backFloor: 200,
  foundation: 296,
};
/** wall pilasters carrying the slab; moved to the edges of the bar zone (left of the aquarium wall, beside the hidden passage) */
export const PILASTERS = [58, 432];
export const VIEW_H = 330;
export const CAMS = { surface: 0, cutaway: 190, bar: WORLD_H - VIEW_H };
export function revealAt(cam: number) { return Math.max(0, Math.min(1, (cam - 120) / 150)); }
