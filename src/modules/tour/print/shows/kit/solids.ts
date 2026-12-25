// Models for the films, made from the same solids as everything else: slices
// of a model, balls with stair-steps, posts, a piece lying on its side. Pure.
import { pieceSolids } from "../../../../../engine/print/pieces";
import type { PieceName, PieceSpec, Solid } from "../../../../../engine/print/types";

type Pt = [number, number];

export const piece = (name: PieceName, tall: number, wide: number, more: Partial<PieceSpec> = {}): Solid[] =>
  pieceSolids({ piece: name, tall, wide, neck: "thick", base: "flat", ...more });

/** The part of an open outline [r, z] between two heights. */
function clipLine(points: Pt[], z0: number, z1: number): Pt[] {
  const out: Pt[] = [];
  const cross = (a: Pt, b: Pt, z: number): Pt => [a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]), z];
  points.forEach((p, i) => {
    const before = points[i - 1];
    if (before) {
      const cuts = [z0, z1].filter((z) => before[1] < z !== p[1] < z && before[1] !== p[1]);
      if (p[1] < before[1]) cuts.reverse();
      cuts.forEach((z) => out.push(cross(before, p, z)));
    }
    if (p[1] >= z0 && p[1] <= z1) out.push(p);
  });
  return out;
}

/** What is left of a model between two heights, moved down to stand on z = 0. Slabs and blocks are left out (no film cuts them). */
export function between(solids: Solid[], z0: number, z1: number): Solid[] {
  return solids.flatMap((solid): Solid[] => {
    switch (solid.kind) {
      case "spin": {
        const base = solid.at?.[2] ?? 0;
        const profile = clipLine(solid.profile, z0 - base, z1 - base).map(([r, z]): Pt => [r, z + base - z0]);
        return profile.length > 1 && profile[profile.length - 1][1] - profile[0][1] > 0.02
          ? [{ kind: "spin", profile, at: [solid.at?.[0] ?? 0, solid.at?.[1] ?? 0, 0] }] : [];
      }
      case "arc": {
        const [low, high] = [Math.max(z0, solid.z), Math.min(z1, solid.z + solid.tall)];
        return high - low > 0.05 ? [{ ...solid, z: low - z0, tall: high - low }] : [];
      }
      case "box": {
        const [low, high] = [Math.max(z0, solid.at[2]), Math.min(z1, solid.at[2] + solid.size[2])];
        return high - low > 0.05 ? [{ ...solid, at: [solid.at[0], solid.at[1], low - z0], size: [solid.size[0], solid.size[1], high - low] }] : [];
      }
      default: return [];
    }
  });
}

/** A model cut into `n` equal slices, bottom first; each stands on z = 0. */
export function slices(solids: Solid[], tall: number, n: number): Solid[][] {
  return Array.from({ length: n }, (_, i) => between(solids, (tall * i) / n, (tall * (i + 1)) / n));
}

/** Radius of a spun model at a height (0 = nothing there). */
export function radiusAt(solids: Solid[], z: number): number {
  let r = 0;
  for (const solid of solids) {
    if (solid.kind !== "spin" || (solid.at && (solid.at[0] || solid.at[1]))) continue;
    solid.profile.forEach((p, i) => {
      const q = solid.profile[i + 1];
      if (!q || (p[1] <= z) === (q[1] <= z)) return;
      r = Math.max(r, p[0] + ((q[0] - p[0]) * (z - p[1])) / (q[1] - p[1]));
    });
  }
  return r;
}

/** Half a ball, printed in layers of `layer` mm: real steps. `upTo` = how many layers are done. */
export function dome(r: number, layer: number, upTo = Infinity): Solid[] {
  const count = Math.round(r / layer);
  const profile: Pt[] = [];
  for (let i = 0; i < Math.min(count, upTo); i++) {
    const out = Math.sqrt(Math.max(0.5, r * r - (i * layer) ** 2));
    profile.push([out, i * layer], [out, (i + 1) * layer]);
  }
  return profile.length ? [{ kind: "spin", profile }] : [];
}

/** A spun piece lying on its side, its foot to the left: thin slabs side by side stand in for the round body. */
export function lying(solids: Solid[], tall: number): Solid[] {
  const wide = Math.max(...solids.flatMap((s) => (s.kind === "spin" ? s.profile.map(([r]) => r) : [0])));
  const steps = Math.round(tall / 0.5);
  const radii = Array.from({ length: steps + 1 }, (_, i) => radiusAt(solids, Math.min(tall - 0.05, Math.max(0.05, (tall * i) / steps))));
  const out: Solid[] = [];
  const sheets = 12;
  for (let k = 0; k < sheets; k++) {
    const y = wide * Math.sin(((k + 0.5) / sheets) * (Math.PI / 2));
    let run: Array<[number, number]> = [];
    const close = () => {
      if (run.length > 1) out.push({ kind: "slab", thick: y * 2, outline: [...run.map(([x, h]): Pt => [x, wide - h]), ...run.map(([x, h]): Pt => [x, wide + h]).reverse()] });
      run = [];
    };
    radii.forEach((r, i) => {
      if (r > y + 0.02) run.push([(tall * i) / steps - tall / 2, Math.sqrt(r * r - y * y)]);
      else close();
    });
    close();
  }
  for (const solid of solids) {
    if (solid.kind === "slab") out.push({ ...solid, outline: solid.outline.map(([x, z]): Pt => [z - tall / 2, wide - x]) });
  }
  return out;
}

/** A thin helper post of `tall` mm. */
export const post = (tall: number, wide = 3): Solid[] => [
  { kind: "box", at: [0, 0, 0], size: [wide * 2, wide * 2, Math.min(1.2, tall)] },
  { kind: "box", at: [0, 0, 0], size: [wide, wide, tall] },
];

/** A flat spiral from the outside in, the way a nozzle fills a round layer. */
export function spiral(r: number, pitch: number, z = 0, at: Pt = [0, 0]): Array<[number, number, number]> {
  const turns = r / pitch;
  const steps = Math.ceil(turns * 30);
  return Array.from({ length: steps + 1 }, (_, i): [number, number, number] => {
    const a = (i / 30) * Math.PI * 2 - Math.PI / 2;
    const out = r * (1 - i / steps);
    return [at[0] + Math.cos(a) * out, at[1] + Math.sin(a) * out, z];
  });
}
