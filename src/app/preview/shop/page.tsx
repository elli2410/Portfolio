"use client";

import { useEffect, useState } from "react";
import PixelCanvas from "@/components/diorama/PixelCanvas";
import { createShopScene } from "@/lib/diorama/shop/shopScene";

/** Dev-only preview of the rebuilt upper level (convenience store). `?scale=N`, `?t=seconds`. */
const scene = createShopScene();
export default function ShopPreview() {
  const [scale, setScale] = useState(3);
  const [t, setT] = useState<number | null>(null);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const q = Number(p.get("scale"));
    if (q >= 1 && q <= 6) setScale(Math.floor(q));
    setT(p.has("t") ? Number(p.get("t")) || 0 : null);
  }, []);
  return (
    <div style={{ background: "#050a14", minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center", padding: 16 }}>
      <PixelCanvas w={scene.w} h={scene.h} fps={t === null ? 12 : undefined} draw={(c, tt) => scene.draw(c, t ?? tt)} style={{ width: scene.w * scale, height: scene.h * scale, imageRendering: "pixelated" }} />
    </div>
  );
}
