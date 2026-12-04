"use client";

import { useEffect, useRef, useState } from "react";
import PixelCanvas from "@/components/diorama/PixelCanvas";
import { createShopScene } from "@/lib/diorama/shop/shopScene";
import { createUnderScene } from "@/lib/diorama/under/underCutaway";
import { STREET, VIEW_H, WORLD_H, W, revealAt } from "@/lib/diorama/under/underConfig";

/** Dev-only preview of the street cutaway. `?cam=Y` shows the 330px viewport at that scroll position, `?reveal=0..1`, `?t=sec`, `?scale=N`. */
const shop = createShopScene({ shaftHead: false, wallStrip: true });
const under = createUnderScene();
/** `?view=1440x900&zoom=1.08&x0=30` mimics the real page: the world is as wide as the viewport (scale = vw / 560 * zoom), the camera sits at the bottom of the world.
 *  `&live=1` animates at 12 fps; window.__setT(t) draws one exact frame (for recording). */
function ViewMode({ vw, vh, zoom, x0: x0q, live, bottom, real, pan }: { vw: number; vh: number; zoom: number; x0: number; live: boolean; bottom: number; real: boolean; pan: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  // `real`: the production page's rule, scale = max(vw/W, MIN_SCALE 1.6, vh*1.3/H), times the bar camera's zoom; the stage is centred, `pan` (0..1) scrolls it horizontally when it overflows
  const s = real ? Math.max(vw / W, 1.6, (vh * 1.3) / bottom) * zoom : (vw / W) * zoom;
  const x0 = real ? Math.max(0, W * s - vw) * pan / s + (W * s < vw ? (W * s - vw) / 2 / s : 0) : x0q;
  useEffect(() => {
    const cv = ref.current!; const c = cv.getContext("2d")!; c.imageSmoothingEnabled = false;
    const draw = (tt: number) => { shop.draw(c, tt); c.save(); c.translate(0, STREET); under.draw(c, tt, 1, false); c.restore(); };
    (window as unknown as { __setT?: (t: number) => void }).__setT = (tt) => { c.clearRect(0, 0, W, WORLD_H); draw(tt); };
    draw(0);
    if (!live) return;
    let raf = 0, last = 0; const t0 = performance.now();
    const tick = (now: number) => { if (now - last > 1000 / 12 - 2) { last = now; c.clearRect(0, 0, W, WORLD_H); draw((now - t0) / 1000); } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [live]);
  return (
    <div style={{ position: "fixed", inset: 0, background: "#050a14", overflow: "hidden" }}>
      <div style={{ width: vw, height: vh, overflow: "hidden", position: "relative" }}>
        <canvas ref={ref} width={W} height={WORLD_H} style={{ position: "absolute", left: 0, top: 0, width: W * s, height: WORLD_H * s, imageRendering: "pixelated", transform: `translate(${-x0 * s}px, ${-(bottom * s - vh)}px)` }} />
      </div>
    </div>
  );
}

export default function UnderPreview() {
  const [vm, setVm] = useState<{ vw: number; vh: number; zoom: number; x0: number; live: boolean; real: boolean; pan: number } | null>(null);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search); const v = p.get("view");
    if (v) { const [a, b] = v.split("x").map(Number); setVm({ vw: a, vh: b, zoom: Number(p.get("zoom")) || 1, x0: Number(p.get("x0")) || 0, live: p.get("live") === "1", real: p.get("real") === "1", pan: p.has("pan") ? Number(p.get("pan")) : 0.5 }); }
  }, []);
  if (vm) return <ViewMode vw={vm.vw} vh={vm.vh} zoom={vm.zoom} x0={vm.x0} live={vm.live} bottom={WORLD_H} real={vm.real} pan={vm.pan} />;
  return <UnderPreviewOld />;
}
function UnderPreviewOld() {
  const [q, setQ] = useState({ scale: 3, cam: null as number | null, reveal: null as number | null, guides: false, proposal: false, t: null as number | null });
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const s = Number(p.get("scale"));
    setQ({ scale: s >= 1 && s <= 6 ? Math.floor(s) : 2, cam: p.has("cam") ? Number(p.get("cam")) : null, reveal: p.has("reveal") ? Number(p.get("reveal")) : null, guides: p.get("guides") === "1", proposal: p.get("proposal") === "1", t: p.has("t") ? Number(p.get("t")) || 0 : null });
  }, []);
  // dev hook for recording: window.__renderAt(t) returns the full world frame as a PNG data URL
  useEffect(() => {
    const w = window as unknown as { __renderAt?: (t: number) => string };
    const cv = document.createElement("canvas"); cv.width = W; cv.height = WORLD_H;
    w.__renderAt = (tt: number) => { const c = cv.getContext("2d")!; c.imageSmoothingEnabled = false; c.clearRect(0, 0, W, WORLD_H); shop.draw(c, tt); c.save(); c.translate(0, STREET); under.draw(c, tt, 1, false); c.restore(); return cv.toDataURL("image/png"); };
    (w as unknown as { __bench?: () => number }).__bench = () => { const c = cv.getContext("2d")!; under.draw(c, 0, 1, false); const t0 = performance.now(); for (let i = 0; i < 120; i++) { c.clearRect(0, 0, W, WORLD_H); under.draw(c, 1 + i / 12, 1, false); } return (performance.now() - t0) / 120; };
    return () => { delete w.__renderAt; };
  }, []);
  const { scale, cam, reveal, guides, proposal, t } = q;
  const rv = reveal ?? (cam === null ? 1 : revealAt(cam));
  return (
    <div style={{ background: "#050a14", minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "flex-start", padding: 16 }}>
      <div style={{ width: W * scale, height: (cam === null ? WORLD_H : VIEW_H) * scale, overflow: "hidden" }}>
        <PixelCanvas
          w={W}
          h={WORLD_H}
          fps={t === null ? 12 : undefined}
          draw={(c, tt) => { const T = t ?? tt; shop.draw(c, T); c.save(); c.translate(0, STREET); under.draw(c, T, rv, guides); c.restore(); }}
          style={{ width: W * scale, height: WORLD_H * scale, imageRendering: "pixelated", transform: `translateY(${-(cam ?? 0) * scale}px)` }}
        />
      </div>
    </div>
  );
}
