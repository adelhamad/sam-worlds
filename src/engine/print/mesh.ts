// Solids → triangles. Pure (no three.js): the 3D viewer draws these very
// triangles and the STL file for the real printer is written from them, so
// what Sam sees is what he prints. Every solid comes out closed (watertight),
// counter-clockwise seen from outside, in mm. x right, y back, z up.
import type { Solid, Vox } from "./types";
import { filled } from "./vox";

type P3 = readonly [number, number, number];
type P2 = readonly [number, number];
type Tri = (a: P3, b: P3, c: P3) => void;

const TAU = Math.PI * 2;
const EPS = 1e-6;
const same = (a: P3, b: P3) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];

/** Steps round a circle: enough to look round, few enough for a phone. */
const stepsFor = (r: number): number => {
  if (r < 1.2) return 16;
  return r < 4 ? 32 : 64;
};

const circle = (steps: number): P2[] => Array.from({ length: steps }, (_, i) => [Math.cos((i / steps) * TAU), Math.sin((i / steps) * TAU)]);

/** Twice the signed area: positive = counter-clockwise. */
function area2(points: P2[]): number {
  return points.reduce((sum, [x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    return sum + x * ny - nx * y;
  }, 0);
}

function spin(profile: P2[], at: P3, tri: Tri) {
  const pts = profile.map(([r, z]): P2 => [r < EPS ? 0 : r, z]).filter((p, i, all) => i === 0 || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 1e-3);
  if (pts[0][0] > 0) pts.unshift([0, pts[0][1]]);
  if (pts[pts.length - 1][0] > 0) pts.push([0, pts[pts.length - 1][1]]);
  // Bottom to top the outline runs up its right-hand side; the other way round it would be inside out.
  if (area2(pts) < 0) pts.reverse();
  const ring = circle(stepsFor(Math.max(...pts.map((p) => p[0]))));
  const on = ([r, z]: P2, i: number): P3 => {
    const [c, s] = ring[i % ring.length];
    return [at[0] + r * c, at[1] + r * s, at[2] + z];
  };
  for (let k = 0; k + 1 < pts.length; k++) {
    const [low, high] = [pts[k], pts[k + 1]];
    if (low[0] === 0 && high[0] === 0) continue;
    for (let i = 0; i < ring.length; i++) {
      if (low[0] > 0) tri(on(low, i), on(low, i + 1), on(high, i + 1));
      if (high[0] > 0) tri(on(low, i), on(high, i + 1), on(high, i));
    }
  }
}

/** A flat outline (counter-clockwise from above) pulled up from z0 to z1; `put` maps it into the room. */
function prism(outline: P2[], z0: number, z1: number, put: (x: number, y: number, z: number) => P3, tri: Tri) {
  const pts = clean(outline);
  if (area2(pts) < 0) pts.reverse();
  for (const [a, b, c] of earcut(pts)) {
    tri(put(...pts[a], z1), put(...pts[b], z1), put(...pts[c], z1));
    tri(put(...pts[a], z0), put(...pts[c], z0), put(...pts[b], z0));
  }
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    tri(put(...p, z0), put(...q, z0), put(...q, z1));
    tri(put(...p, z0), put(...q, z1), put(...p, z1));
  });
}

const cross = (a: P2, b: P2, c: P2) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

/** Without repeated points and points in the middle of a straight side. */
function clean(outline: P2[]): P2[] {
  const apart = outline.filter((p, i) => {
    const before = outline[(i + outline.length - 1) % outline.length];
    return Math.hypot(p[0] - before[0], p[1] - before[1]) > EPS;
  });
  return apart.filter((p, i) => Math.abs(cross(apart[(i + apart.length - 1) % apart.length], p, apart[(i + 1) % apart.length])) > EPS);
}

function inside(p: P2, a: P2, b: P2, c: P2): boolean {
  return cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0;
}

/** Ear clipping: a counter-clockwise outline cut into triangles (indices). */
function earcut(pts: P2[]): Array<[number, number, number]> {
  const left = pts.map((_, i) => i);
  const out: Array<[number, number, number]> = [];
  const isEar = (k: number): boolean => {
    const [a, b, c] = [left[(k + left.length - 1) % left.length], left[k], left[(k + 1) % left.length]];
    if (cross(pts[a], pts[b], pts[c]) <= EPS) return false;
    return left.every((i) => i === a || i === b || i === c || !inside(pts[i], pts[a], pts[b], pts[c]));
  };
  while (left.length > 3) {
    const found = left.findIndex((_, k) => isEar(k));
    const k = Math.max(0, found);
    out.push([left[(k + left.length - 1) % left.length], left[k], left[(k + 1) % left.length]]);
    left.splice(k, 1);
  }
  out.push([left[0], left[1], left[2]]);
  return out;
}

function box(at: P3, size: P3, turn: number, tri: Tri) {
  const [w, d, h] = size;
  const [c, s] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)];
  prism([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]], 0, h,
    (x, y, z) => [at[0] + x * c - y * s, at[1] + x * s + y * c, at[2] + z], tri);
}

function arc(solid: Extract<Solid, { kind: "arc" }>, tri: Tri) {
  const { z, tall, inner, outer, from, to } = solid;
  const sweep = Math.min(360, to - from);
  const full = sweep >= 360;
  const steps = Math.max(3, Math.ceil((stepsFor(outer) * sweep) / 360));
  const ring = Array.from({ length: full ? steps : steps + 1 }, (_, i): P2 => {
    const a = ((from + (sweep * i) / steps) * Math.PI) / 180;
    return [Math.cos(a), Math.sin(a)];
  });
  const on = (r: number, i: number, high: boolean): P3 => {
    const [c, s] = ring[i % ring.length];
    return [r * c, r * s, high ? z + tall : z];
  };
  const quad = (a: P3, b: P3, c: P3, d: P3) => { tri(a, b, c); tri(a, c, d); };
  const hole = inner > EPS ? inner : 0;
  for (let i = 0; i < steps; i++) {
    quad(on(outer, i, false), on(outer, i + 1, false), on(outer, i + 1, true), on(outer, i, true));
    if (hole) quad(on(hole, i + 1, false), on(hole, i, false), on(hole, i, true), on(hole, i + 1, true));
    quad(on(hole, i, true), on(outer, i, true), on(outer, i + 1, true), on(hole, i + 1, true));
    quad(on(hole, i, false), on(hole, i + 1, false), on(outer, i + 1, false), on(outer, i, false));
  }
  if (full) return;
  quad(on(hole, 0, false), on(outer, 0, false), on(outer, 0, true), on(hole, 0, true));
  quad(on(outer, steps, false), on(hole, steps, false), on(hole, steps, true), on(outer, steps, true));
}

function ball(at: P3, r: number, tri: Tri) {
  const rows = r < 1.2 ? 10 : 24;
  spin(Array.from({ length: rows + 1 }, (_, i): P2 => {
    const a = (i / rows) * Math.PI;
    return [i === 0 || i === rows ? 0 : r * Math.sin(a), -r * Math.cos(a)];
  }), at, tri);
}

/** How far (mm) the middle of a shared edge is pulled into its own block. */
const PULL = 0.02;
const FACES: Array<{ out: P3; corners: [P3, P3, P3, P3] }> = [
  { out: [1, 0, 0], corners: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] },
  { out: [-1, 0, 0], corners: [[0, 1, 0], [0, 0, 0], [0, 0, 1], [0, 1, 1]] },
  { out: [0, 1, 0], corners: [[1, 1, 0], [0, 1, 0], [0, 1, 1], [1, 1, 1]] },
  { out: [0, -1, 0], corners: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
  { out: [0, 0, 1], corners: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
  { out: [0, 0, -1], corners: [[0, 1, 0], [1, 1, 0], [1, 0, 0], [0, 0, 0]] },
];

/**
 * Only the outer faces. Where two blocks touch along nothing but an edge, four
 * faces would share it and a slicer could not tell inside from outside; there
 * each block gets its own middle point, a hair (PULL) inside itself.
 */
function blocks(vox: Vox, cell: number, tri: Tri) {
  const has = (p: P3) => filled(vox, p[0], p[1], p[2]);
  const put = (x: number, y: number, z: number): P3 => [(x - vox.w / 2) * cell, (y - vox.d / 2) * cell, z * cell];
  const face = (at: P3, { out, corners }: (typeof FACES)[number]) => {
    const loop: P3[] = [];
    let split = false;
    corners.forEach((corner, i) => {
      const next = corners[(i + 1) % 4];
      loop.push(put(at[0] + corner[0], at[1] + corner[1], at[2] + corner[2]));
      const mid = corner.map((v, k) => (v + next[k]) / 2);
      // The second way out of the block at this edge: not along the face's own direction, not along the edge.
      const side = mid.map((v, k) => (v === 0.5 || out[k] !== 0 ? 0 : v * 2 - 1));
      const beside: P3 = [at[0] + side[0], at[1] + side[1], at[2] + side[2]];
      const across: P3 = [beside[0] + out[0], beside[1] + out[1], beside[2] + out[2]];
      if (has(beside) || !has(across)) return;
      split = true;
      const pull = mid.map((v, k) => at[k] + v - (v === 0.5 ? 0 : (v * 2 - 1) * (PULL / cell)));
      loop.push(put(pull[0], pull[1], pull[2]));
    });
    if (!split) {
      tri(loop[0], loop[1], loop[2]);
      tri(loop[0], loop[2], loop[3]);
      return;
    }
    const mid = [0, 1, 2].map((k) => at[k] + (corners[0][k] + corners[2][k]) / 2);
    const hub = put(mid[0], mid[1], mid[2]);
    loop.forEach((p, i) => tri(hub, p, loop[(i + 1) % loop.length]));
  };
  for (let z = 0; z < vox.h; z++) for (let y = 0; y < vox.d; y++) for (let x = 0; x < vox.w; x++) {
    if (!has([x, y, z])) continue;
    for (const side of FACES) if (!has([x + side.out[0], y + side.out[1], z + side.out[2]])) face([x, y, z], side);
  }
}

/** xyz × 3 per triangle, mm. */
export function solidTriangles(solid: Solid): Float32Array {
  const out: number[] = [];
  const tri: Tri = (a, b, c) => {
    if (!same(a, b) && !same(b, c) && !same(a, c)) out.push(...a, ...b, ...c);
  };
  switch (solid.kind) {
    case "spin": spin(solid.profile, solid.at ?? [0, 0, 0], tri); break;
    case "box": box(solid.at, solid.size, solid.turn ?? 0, tri); break;
    case "arc": arc(solid, tri); break;
    // The outline lies in x–z and is seen from the front (−y), so depth runs backwards.
    case "slab": {
      const { outline, thick, across = false, y: back = 0 } = solid;
      prism(outline, -thick / 2, thick / 2, (x, z, y) => (across ? [y, x + back, z] : [x, back - y, z]), tri);
      break;
    }
    case "ball": ball(solid.at, solid.r, tri); break;
    case "vox": blocks(solid.vox, solid.cell, tri); break;
  }
  return new Float32Array(out);
}

/** All solids of a model in one list (they may overlap; a slicer joins them). */
export function modelTriangles(solids: Solid[]): Float32Array {
  const parts = solids.map(solidTriangles);
  const all = new Float32Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
}

export interface Bounds {
  min: [number, number, number];
  max: [number, number, number];
}

export function trianglesBounds(tris: Float32Array): Bounds {
  const min: Bounds["min"] = [Infinity, Infinity, Infinity];
  const max: Bounds["max"] = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < tris.length; i++) {
    const axis = i % 3;
    if (tris[i] < min[axis]) min[axis] = tris[i];
    if (tris[i] > max[axis]) max[axis] = tris[i];
  }
  return tris.length ? { min, max } : { min: [0, 0, 0], max: [0, 0, 0] };
}

export const modelBounds = (solids: Solid[]): Bounds => trianglesBounds(modelTriangles(solids));
