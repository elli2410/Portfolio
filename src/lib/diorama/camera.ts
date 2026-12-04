/**
 * Scroll-driven camera dolly.
 *
 * The world is drawn at one global scale S. The upper shop stays at exactly 1.0 of that;
 * as the camera descends into the underground bar the whole world eases to BAR_ZOOM, scaled
 * about its bottom edge so the bottom anchoring is unchanged. The horizontal stage scroll is
 * adjusted in step so the world point at the middle of the viewport stays put.
 */
export const BAR_ZOOM = 1.05;
/** scroll progress (0..1) over which the dolly eases in; flat (zero slope) at both ends. */
export const DOLLY_FROM = 0.45;
export const DOLLY_TO = 0.95;

export function dollyK(p: number): number {
  const u = Math.max(0, Math.min(1, (p - DOLLY_FROM) / (DOLLY_TO - DOLLY_FROM)));
  return 1 + (BAR_ZOOM - 1) * u * u * (3 - 2 * u);
}

export type Camera = { k: number };

/** Positions the world for scroll progress p. `travel` = how far (px) the world scrolls vertically. */
export function applyCamera(cam: Camera, world: HTMLElement, stage: HTMLElement | null, p: number, travel: number) {
  const k = dollyK(p);
  world.style.transformOrigin = "0 100%";
  world.style.transform = `translate3d(0, ${-p * travel}px, 0) scale(${k})`;
  if (stage && k !== cam.k) {
    const half = stage.clientWidth / 2;
    const next = ((stage.scrollLeft + half) * k) / cam.k - half;
    // the transform must be in place before scrollLeft is clamped against the new scroll width
    stage.scrollLeft = Math.max(0, next);
  }
  cam.k = k;
}
