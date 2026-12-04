"use client";

import { useEffect, useRef, useState } from "react";
import "../../diorama.css";
import PixelCanvas from "@/components/diorama/PixelCanvas";
import { applyCamera, type Camera } from "@/lib/diorama/camera";
import { createShopScene } from "@/lib/diorama/shop/shopScene";
import { SHOP_HITS } from "@/lib/diorama/shop/shopConfig";
import { createUnderScene } from "@/lib/diorama/under/underCutaway";
import { BAR_HITS } from "@/lib/diorama/under/underLayout";
import { STREET, WORLD_H, W } from "@/lib/diorama/under/underConfig";

/**
 * Dev-only: the NEW shop + bar stacked in the real page's scroll machinery (same .dio-* CSS,
 * same scale rule, same applyCamera as Diorama.tsx), with the interactive hit areas as outlined boxes.
 */
const shop = createShopScene({ shaftHead: false, wallStrip: true });
const under = createUnderScene();
const SCROLL_K = 1.5, MIN_SCALE = 1.6;
const scaleNow = () => Math.max(document.documentElement.clientWidth / W, MIN_SCALE, (window.innerHeight * 1.3) / WORLD_H);

export default function DollyPreview() {
  const [S, setS] = useState(2.4);
  const outer = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), world = useRef<HTMLDivElement>(null);
  const cam = useRef<Camera>({ k: 1 });
  const m = useRef({ travel: 0 });
  useEffect(() => {
    const measure = () => {
      const s = scaleNow(); setS(s);
      const vh = window.innerHeight, vw = document.documentElement.clientWidth;
      const travel = Math.max(0, WORLD_H * s - vh); m.current.travel = travel;
      if (outer.current) outer.current.style.height = `${vh + travel * SCROLL_K}px`;
      if (stage.current && !stage.current.dataset.centred && W * s > vw) { stage.current.scrollLeft = (W * s - vw) / 2; stage.current.dataset.centred = "1"; }
    };
    const upd = () => {
      const total = m.current.travel * SCROLL_K; const p = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
      if (world.current) applyCamera(cam.current, world.current, stage.current, p, m.current.travel);
      (window as unknown as { __cam?: unknown }).__cam = { p, k: cam.current.k, S: scaleNow() };
    };
    const onR = () => { measure(); upd(); };
    measure(); upd();
    window.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", onR);
    return () => { window.removeEventListener("scroll", upd); window.removeEventListener("resize", onR); };
  }, []);
  const box = (r: { x: number; y: number; w: number; h: number }) => ({ position: "absolute" as const, left: r.x * S, top: r.y * S, width: r.w * S, height: r.h * S });
  const hits = [
    ...SHOP_HITS.map((h) => ({ id: "shop-" + h.id, r: { x: h.x, y: h.y, w: h.w, h: h.h } })),
    ...BAR_HITS.map((h) => ({ id: "bar-" + h.id, r: { x: h.r.x, y: h.r.y + STREET, w: h.r.w, h: h.r.h } })),
  ];
  return (
    <div ref={outer} className="dio-outer" style={{ height: "300vh" }}>
      <div ref={stage} className="dio-stage">
        <div ref={world} className="dio-world" style={{ width: W * S, height: WORLD_H * S }}>
          <PixelCanvas w={W} h={WORLD_H} fps={12} draw={(c, t) => { shop.draw(c, t); c.save(); c.translate(0, STREET); under.draw(c, t, 1, false); c.restore(); }} className="dio-px" style={{ position: "absolute", left: 0, top: 0, width: W * S, height: WORLD_H * S }} />
          {hits.map((h) => <button key={h.id} data-hit={h.id} type="button" aria-label={h.id} style={{ ...box(h.r), zIndex: 20, outline: "1px solid rgba(255,80,160,.7)", background: "transparent" }} />)}
        </div>
      </div>
    </div>
  );
}
