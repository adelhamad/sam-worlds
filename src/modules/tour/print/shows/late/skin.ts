// The skin of a model as big flat triangles, ready to draw: what an STL file
// holds — only fewer and bigger ones, so that a child can see each of them.
import { modelTriangles } from "../../../../../engine/print/mesh";
import type { Solid } from "../../../../../engine/print/types";
import type { Projector } from "../kit/project";
import type { Look } from "../../three/api";

type P3 = [number, number, number];

/** Drops the points of a closed outline that hardly bend it. */
function plain(outline: Array<[number, number]>, slack: number): Array<[number, number]> {
  const thin = (line: Array<[number, number]>): Array<[number, number]> => {
    const [a, b] = [line[0], line[line.length - 1]];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const off = line.map(([x, z]) => Math.abs((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / long);
    const far = off.indexOf(Math.max(...off));
    return off[far] <= slack ? [a, b] : [...thin(line.slice(0, far + 1)).slice(0, -1), ...thin(line.slice(far))];
  };
  const half = Math.floor(outline.length / 2);
  return [...thin(outline.slice(0, half + 1)).slice(0, -1), ...thin([...outline.slice(half), outline[0]]).slice(0, -1)];
}

const spun = (rings: Array<[number, number]>, sides: number, [x, y, z]: P3): P3[][] => {
  const at = ([r, h]: [number, number], i: number): P3 => [x + r * Math.cos((2 * Math.PI * i) / sides), y + r * Math.sin((2 * Math.PI * i) / sides), z + h];
  return rings.slice(1).flatMap((up, k) => Array.from({ length: sides }, (_, i) => {
    const [a, b, c, d] = [at(rings[k], i), at(rings[k], i + 1), at(up, i + 1), at(up, i)];
    return [[a, b, c], [a, c, d]];
  }).flat());
};

/** A knight of few, big triangles: round parts get a dozen sides, the head keeps only its corners. */
export function coarse(solids: Solid[], tall: number): P3[][] {
  const out: P3[][] = [];
  const heads = solids.filter((s) => s.kind === "slab").filter((_, i) => i % 3 === 1);
  for (const solid of [...solids.filter((s) => s.kind === "spin"), ...heads]) {
    if (solid.kind === "spin") {
      const { profile, at = [0, 0, 0] } = solid;
      const body = !solid.at;
      const steps = body ? 7 : 1;
      const rings = Array.from({ length: steps + 1 }, (_, i) => profile[Math.round((i * (profile.length - 1)) / steps)]);
      out.push(...spun(rings, body ? 12 : 5, at));
    } else if (solid.kind === "slab") {
      const t = modelTriangles([{ ...solid, outline: plain(solid.outline, tall * 0.02) }]);
      for (let i = 0; i < t.length; i += 9) out.push([0, 3, 6].map((k): P3 => [t[i + k], t[i + k + 1], t[i + k + 2]]));
    }
  }
  return out;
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
