"use client";

import { useEffect, useRef, useState } from "react";
import { SHOP_H, SHOP_W, drawShopPrototype } from "@/lib/diorama/proto/shopPrototype";

/** Dev-only: the ground-floor shop prototype (ramp lighting + parts library). `?scale=N` integer zoom. */
export default function ShopProto() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [scale, setScale] = useState(6);
  useEffect(() => {
    const s = Number(new URLSearchParams(window.location.search).get("scale"));
    if (s >= 1 && s <= 12) setScale(Math.floor(s));
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, SHOP_W, SHOP_H);
    drawShopPrototype(c);
  }, []);
  return (
    <div style={{ background: "#070b16", minHeight: "100vh", display: "flex", justifyContent: "center" }}>
      <canvas ref={ref} width={SHOP_W} height={SHOP_H} style={{ width: SHOP_W * scale, height: SHOP_H * scale, imageRendering: "pixelated" }} />
    </div>
  );
}
