// Tops for the Magic Piece that no chess set has. Like every head they stand on
// z = 0 of their own room and lean out by 45 degrees at most. Seen from the
// front (−y) they look at us. Pure.
import { Lathe, type Pt } from "./outline";
import type { Solid } from "./types";

/** Ids are saved: only append. */
export const FUN_TOPS = ["star", "cat", "ghost", "robot", "rocket", "tree", "mushroom", "snowman"] as const;
export type FunTop = (typeof FUN_TOPS)[number];

export interface TopParts { outline: Pt[]; extras: Solid[] }

export const BOTH = [-1, 1];

/** A ball's outline from its underside (where it leans out by 45 degrees) to its top. */
export function ballLine(r: number, middle: number, from = -Math.PI / 4, to = Math.PI / 2, steps = 16): Pt[] {
  return Array.from({ length: steps + 1 }, (_, i): Pt => {
    const a = from + ((to - from) * i) / steps;
    return [Math.max(0, i === steps && to >= Math.PI / 2 ? 0 : r * Math.cos(a)), middle + r * Math.sin(a)];
  });
}

/** Two eyes on something round of radius `r` round the middle axis, at height z. */
export function eyes(r: number, z: number, size: number, apart = 0.42): Solid[] {
  return BOTH.map((side): Solid => ({ kind: "ball", at: [side * r * apart, -Math.sqrt(1 - apart * apart) * (r - size * 0.45), z], r: size }));
}

export const spike = (at: [number, number, number], r: number, tall: number): Solid => ({ kind: "spin", at, profile: [[r, 0], [r * 0.14, tall * 0.97], [0, tall]] });

/** Standing on two of its points; the plate under it holds both. */
export function starSlab(r: number, z: number, thick: number): Solid {
  const middle = z + r * 0.809;
  const at = (turn: number, far: number): Pt => [Math.cos((turn * Math.PI) / 180) * r * far, middle + Math.sin((turn * Math.PI) / 180) * r * far];
  return { kind: "slab", thick, outline: [at(-54, 1), at(-18, 0.52), at(18, 1), at(54, 0.52), at(90, 1), at(126, 0.52), at(162, 1), at(198, 0.52), at(234, 1)] };
}

function star(half: number, zone: number, neck: number): TopParts {
  const stand = zone * 0.1;
  const r = Math.min(half, (zone - stand + 0.6) / 1.809);
  const plate = Math.max(neck, r * 0.66);
  return {
    outline: [[neck, 0], [plate, Math.max(0.2, plate - neck)], [plate, plate - neck + stand], [0, plate - neck + stand]],
    extras: [starSlab(r, plate - neck + stand - 0.6, Math.max(4, r * 0.5))],
  };
}

function cat(half: number, zone: number): TopParts {
  const r = Math.min(half * 0.86, zone / 1.95);
  const middle = zone - r * 1.25;
  return {
    outline: ballLine(r, middle),
    extras: [
      ...BOTH.map((side) => spike([side * r * 0.48, 0, middle + r * 0.45], r * 0.38, r * 0.8)),
      ...eyes(r, middle + r * 0.14, r * 0.19, 0.4),
      { kind: "ball", at: [0, -r * 0.93, middle - r * 0.14], r: r * 0.12 },
    ],
  };
}

function ghost(half: number, zone: number, neck: number): TopParts {
  const r = Math.max(neck, Math.min(half * 0.72, zone * 0.42));
  return {
    outline: [[neck, 0], [r, r - neck + 0.1], ...ballLine(r, zone - r, 0)],
    extras: [...eyes(r, zone - r * 0.95, r * 0.17, 0.36), { kind: "ball", at: [0, -r * 0.94, zone - r * 1.4], r: r * 0.14 }],
  };
}

function robot(half: number, zone: number, neck: number): TopParts {
  const wide = Math.min(half * 1.36, zone * 0.95);
  const deep = wide * 0.8;
  const r = Math.max(neck, Math.hypot(wide, deep) / 2);
  const from = Math.max(0, r - neck);
  const high = zone * 0.76;
  return {
    outline: [[neck, 0], [r, from + 0.1], [r, from + 1], [0, from + 1]],
    extras: [
      { kind: "box", at: [0, 0, from + 0.6], size: [wide, deep, high - from - 0.6] },
      { kind: "spin", at: [0, 0, high - 0.5], profile: [[1.6, 0], [1.6, zone * 0.08], [2.6, zone * 0.08 + 1], [2.6, zone - high - 0.8], [1.6, zone - high + 0.3], [0, zone - high + 0.5]] },
      ...BOTH.map((side): Solid => ({ kind: "ball", at: [side * wide * 0.23, -deep / 2 + wide * 0.055, from + (high - from) * 0.62], r: wide * 0.1 })),
      ...[-1, 0, 1].map((k): Solid => ({ kind: "ball", at: [k * wide * 0.15, -deep / 2 + 0.4, from + (high - from) * 0.26], r: 1 })),
    ],
  };
}

function rocket(half: number, zone: number, neck: number): TopParts {
  const r = Math.min(neck, half * 0.56);
  const out = Math.min(half, r + zone * 0.24);
  const fin: Pt[] = [[-r * 0.8, 0], [r * 0.8, 0], [r * 0.95, 0.2], [out, out - r + 0.4], [out, out - r + zone * 0.16], [r * 0.8, zone * 0.52], [-r * 0.8, zone * 0.52], [-out, out - r + zone * 0.16], [-out, out - r + 0.4], [-r * 0.95, 0.2]];
  return {
    outline: new Lathe(neck, 0).to(r, 0.1).to(r, zone * 0.45).bend(r * 0.95, zone * 0.8, 0, zone).points,
    extras: [{ kind: "slab", thick: 2, outline: fin }, { kind: "slab", thick: 2, outline: fin, across: true }, { kind: "ball", at: [0, -r * 0.88, zone * 0.5], r: r * 0.28 }],
  };
}

function tree(half: number, zone: number, neck: number): TopParts {
  const wide = Math.max(neck + 1, half * 0.92);
  const line = new Lathe(neck, 0);
  [0, 1, 2].forEach((tier) => {
    const r = wide * (1 - tier * 0.24);
    const z = zone * (0.22 + tier * 0.24);
    line.to(r, z).to(r, z + 0.8).to(r * 0.46, z + zone * 0.22);
  });
  return { outline: line.to(0, zone).points, extras: [] };
}

function mushroom(half: number, zone: number, neck: number): TopParts {
  const r = Math.max(neck + 1, half * 0.94);
  const rim = Math.max(zone * 0.42, r - neck * 0.8);
  const high = zone - rim - 0.6;
  const cap = Array.from({ length: 13 }, (_, i): Pt => [i === 12 ? 0 : r * Math.cos((i / 12) * (Math.PI / 2)), rim + 0.6 + high * Math.sin((i / 12) * (Math.PI / 2))]);
  const dot = (turn: number, up: number, size: number): Solid => {
    const a = (turn * Math.PI) / 180;
    const [out, z] = [r * Math.cos(up), rim + 0.6 + high * Math.sin(up)];
    return { kind: "ball", at: [Math.cos(a) * (out - size * 0.55), Math.sin(a) * (out - size * 0.55), z - size * 0.45], r: size };
  };
  return {
    outline: [[neck, 0], [neck * 0.8, zone * 0.12], [neck * 0.8, rim - (r - neck * 0.8)], [r, rim], ...cap],
    extras: [-90, -18, 54, 126, 198].map((turn) => dot(turn, 0.62, r * 0.2)),
  };
}

/** Balls on top of each other, the biggest below; `radii` bottom first. */
export function snowBalls(radii: number[], from: number): { line: Pt[]; middles: number[]; top: number } {
  const line: Pt[] = [];
  const middles: number[] = [];
  let z = from;
  radii.forEach((r, i) => {
    const middle = z + r * (i ? 0.72 : Math.SQRT1_2);
    middles.push(middle);
    const last = i === radii.length - 1;
    line.push(...ballLine(r, middle, -Math.PI / 4, last ? Math.PI / 2 : Math.PI / 3.6));
    z = middle + r * 0.76;
  });
  return { line, middles, top: middles[radii.length - 1] + radii[radii.length - 1] };
}

function snowman(half: number, zone: number, neck: number): TopParts {
  // Two balls: 0.707 + 0.76 of the big one, 0.72 + 1 of the small one.
  const big = Math.max(neck * 1.02, Math.min(half * 0.9, zone / 2.75));
  const small = (zone - big * 1.467) / 1.72;
  const { line, middles } = snowBalls([big, small], 0);
  return {
    outline: line,
    extras: [
      ...eyes(small, middles[1] + small * 0.2, small * 0.13, 0.36),
      { kind: "ball", at: [0, -small * 0.97, middles[1] - small * 0.08], r: small * 0.13 },
      ...[0.35, -0.1].map((up): Solid => ({ kind: "ball", at: [0, -big * Math.sqrt(1 - up * up) + big * 0.02, middles[0] + up * big], r: big * 0.1 })),
    ],
  };
}

const TOPS: Record<FunTop, (half: number, zone: number, neck: number) => TopParts> = { star, cat, ghost, robot, rocket, tree, mushroom, snowman };

/** `half` = half the width it may take, `zone` = its height, `neck` = the radius of the collar it grows out of. */
export const funTop = (top: FunTop, half: number, zone: number, neck: number): TopParts => TOPS[top](half, zone, neck);
