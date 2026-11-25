"use client";

import { useEffect, useRef, useState } from "react";
import { WORLD } from "@/lib/diorama/surface/surfaceConfig";
import { createSurface } from "@/lib/diorama/surface/surfaceScene";

/** Dev-only preview of the composed surface scene. `?scale=N` integer zoom, `?t=SECONDS` freezes the animation clock. */
export default function SurfacePreview() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const s = Number(q.get("scale"));
    if (s >= 1 && s <= 4) setScale(Math.floor(s));
    const cv = ref.current;
    const c = cv?.getContext("2d");
    if (!cv || !c) return;
    c.imageSmoothingEnabled = false;
    const surf = createSurface();
    const fixed = q.get("t");
    if (fixed !== null) {
      surf.draw(c, Number(fixed));
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      surf.draw(c, (now - t0) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div style={{ background: "#05041a", minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "flex-start" }}>
      <canvas ref={ref} width={WORLD.w} height={WORLD.h} style={{ width: WORLD.w * scale, height: WORLD.h * scale, imageRendering: "pixelated" }} />
    </div>
  );
}
