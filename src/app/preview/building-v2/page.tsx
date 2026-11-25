"use client";

import { useEffect, useState } from "react";
import PixelCanvas from "@/components/diorama/PixelCanvas";
import { MAIN_BUILDING, drawMainBuildingV2 } from "@/lib/diorama/building2/buildingV2";

/** Dev-only preview of the building being rebuilt floor by floor. `?scale=N` sets the zoom. */
export default function BuildingV2Preview() {
  const [scale, setScale] = useState(3);
  useEffect(() => {
    const q = Number(new URLSearchParams(window.location.search).get("scale"));
    if (q >= 1 && q <= 6) setScale(Math.floor(q));
  }, []);
  return (
    <div style={{ background: "#0e0c22", minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center", padding: 16 }}>
      <PixelCanvas
        w={MAIN_BUILDING.w}
        h={MAIN_BUILDING.h}
        draw={(c) => {
          c.clearRect(0, 0, MAIN_BUILDING.w, MAIN_BUILDING.h);
          drawMainBuildingV2(c);
        }}
        style={{ width: MAIN_BUILDING.w * scale, height: MAIN_BUILDING.h * scale, imageRendering: "pixelated" }}
      />
    </div>
  );
}
