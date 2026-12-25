// The skin of a model as big flat triangles, ready to draw: what an STL file
// holds. Corners are pulled together on a coarse grid, so that a child can
// see single triangles.
import { modelTriangles } from "../../../../../engine/print/mesh";
import type { Solid } from "../../../../../engine/print/types";
import type { Projector } from "../kit/project";
import type { Look } from "../../three/api";

type P3 = [number, number, number];

export function coarse(solids: Solid[], grid: number): P3[][] {
  const t = modelTriangles(solids);
  const out = new Map<string, P3[]>();
  const pull = (i: number): P3 => [0, 1, 2].map((k) => Math.round(t[i + k] / grid) * grid) as P3;
  for (let i = 0; i < t.length; i += 9) {
    const corners = [pull(i), pull(i + 3), pull(i + 6)];
    const names = corners.map(String);
    if (new Set(names).size === 3) out.set([...names].sort((a, b) => a.localeCompare(b)).join("|"), corners);
  }
  return [...out.values()];
}

export interface Patch {
  d: string;
  /** 0 = in the dark … 1 = in the light. */
  light: number;
  /** Which of ten steps it appears in (bottom first). */
  step: number;
}

/** The triangles that face us, far ones first. */
export function patches(skin: P3[][], at: Projector, look: Look, tall: number): Patch[] {
  return skin.flatMap((corners): Array<Patch & { near: number }> => {
    const spots = corners.map((p) => at(p, look));
    const [a, b, c] = spots;
    if ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) >= -0.5) return [];
    const [u, v] = [1, 2].map((i) => [0, 1, 2].map((k) => corners[i][k] - corners[0][k]));
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const long = Math.hypot(...n) || 1;
    const light = Math.max(0, (n[0] * -0.35 + n[1] * -0.62 + n[2] * 0.7) / long);
    const middle = (corners[0][2] + corners[1][2] + corners[2][2]) / 3;
    return [{ d: `M${a.x} ${a.y}L${b.x} ${b.y}L${c.x} ${c.y}Z`, light, step: Math.min(9, Math.floor((middle / tall) * 10)), near: a.k + b.k + c.k }];
  }).sort((p, q) => p.near - q.near);
}
