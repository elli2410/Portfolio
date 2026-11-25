/**
 * Right edge + street: the diagonal eave (the original's red roof edge, now a thin amber neon line over a dark
 * steel underside), the rail on the right extension, the small AC and grey panel, the pavement strip left of the
 * shopfront, and the cables strung across the facade.
 */
import { GLOW, M } from "../proto/materials";
import type { Light } from "../proto/rampBuffer";
import * as G from "./groundParts";
import * as S from "./structureParts";
import { RefBuf } from "./ref";
import type { Ctx } from "../px";

export function drawRightEdge(c: Ctx) {
  const rb = new RefBuf(330, 290, 90, 60);
  const pb = rb.pb;
  /* eave: dark steel beam, lit top lip, orange neon thread, soft shadow below */
  for (let i = 0; i < 150; i++) {
    const rx = 1125 + i, ry = 935 + i * 0.43;
    rb.rect(rx, ry, 2, 14, M.Metal, 1, 0);
    rb.rect(rx, ry, 2, 3, M.Metal, 4, 0);
    rb.rect(rx, ry + 14, 2, 4, M.Concrete, 0, 0);
    if (i % 4 !== 3) rb.glow(rx, ry + 6, 2, 3, i % 13 < 2 ? GLOW.amber : GLOW.orange);
  }
  /* rail on the right extension */
  S.balconyRail(pb, rb.x(1090), rb.y(1010), rb.w(1090, 190), rb.h(1010, 30), 61);
  /* small AC and grey panel, top right */
  {
    const id = pb.newObj(true);
    rb.rect(1210, 1000, 70, 45, M.Metal, 1, id);
    rb.rect(1210, 1000, 70, 3, M.Metal, 3, id);
    G.fanDisc(pb, id, rb.x(1235), rb.y(1022), 5);
    pb.glow(rb.x(1270), rb.y(1040), GLOW.cyan);
    pb.outline(id);
  }
  const lights: Light[] = [
    rb.light(1125, 935, 60, 0.55, "warm", { rw: 150, rh: 64 }),
    rb.light(1210, 1000, 30, 0.14, "cool", { rw: 70, rh: 45 }),
  ];
  rb.render(c, lights);
}

export function drawStreet(c: Ctx) {
  const rb = new RefBuf(0, 390, 192, 12);
  const pb = rb.pb;
  const id = pb.newObj();
  rb.rect(0, 1224, 620, 40, M.Concrete, 1, id);
  rb.rect(0, 1224, 620, 3, M.Concrete, 4, id);
  rb.rect(0, 1233, 620, 2, M.Concrete, 0, id);
  for (let x = 20; x < 620; x += 54) rb.rect(x, 1227, 2, 6, M.Concrete, 0, id);
  rb.glow(40, 1229, 70, 3, "#c8861c");
  rb.render(c, [
    rb.light(150, 1224, 130, 0.8, "warm", { rw: 50, rh: 10, sy: 1 }),
    rb.light(300, 1224, 80, 0.4, "cool", { rw: 150, rh: 10 }),
  ]);
}

/** thin catenary cables between the listed reference points */
export function drawCables(c: Ctx) {
  const rb = new RefBuf(0, 0, 420, 400);
  const pb = rb.pb;
  const cab: [number, number, number, number, number][] = [
    [520, 700, 612, 690, 6], [605, 975, 515, 1000, 5], [200, 780, 192, 700, 4], [612, 820, 520, 835, 5], [1110, 405, 1096, 640, 4],
  ];
  for (const [x0, y0, x1, y1, sag] of cab) {
    const X0 = rb.x(x0), Y0 = rb.y(y0), X1 = rb.x(x1), Y1 = rb.y(y1);
    const n = Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0), 1);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pb.set(Math.round(X0 + (X1 - X0) * t), Math.round(Y0 + (Y1 - Y0) * t + Math.sin(t * Math.PI) * (sag / 3)), M.Metal, 1, 0);
    }
  }
  rb.render(c, []);
}
