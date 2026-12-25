// Print Lab mesh audit: every solid must be closed and right side out, every
// chess piece exactly as big as asked, in one connected lump and printable
// without helper posts. Run alone: `bun scripts/audit-print-mesh.ts`.
import { modelBounds, solidTriangles, trianglesBounds, type Bounds } from "../src/engine/print/mesh";
import { codeSolids, headSolids, pieceSize, pieceSolids, profilePiece, type Flawed } from "../src/engine/print/pieces";
import type { FlawId, PieceName, PieceSpec, Solid } from "../src/engine/print/types";
import { makeVox } from "../src/engine/print/vox";
import { mulberry32 } from "../src/engine/rng";

const PIECES: PieceName[] = ["pawn", "rook", "bishop", "knight", "queen", "king"];
const FLAWS: FlawId[] = ["floating", "thin-neck", "round-base", "too-tall", "too-wide", "wrong-head"];
const SIZES: Array<[number, number]> = [[45, 24], [30, 20], [40, 30], [80, 32], [25, 16]];

const corner = (t: Float32Array, i: number) => `${t[i]},${t[i + 1]},${t[i + 2]}`;

/** Closed: every edge is walked once each way. */
export function meshProblems(t: Float32Array): string[] {
  const edges = new Map<string, number>();
  let volume = 0;
  for (let i = 0; i < t.length; i += 9) {
    const p = [corner(t, i), corner(t, i + 3), corner(t, i + 6)];
    for (let k = 0; k < 3; k++) {
      const key = `${p[k]}|${p[(k + 1) % 3]}`;
      edges.set(key, (edges.get(key) ?? 0) + 1);
    }
    volume += (t[i] * (t[i + 4] * t[i + 8] - t[i + 5] * t[i + 7])
      - t[i + 1] * (t[i + 3] * t[i + 8] - t[i + 5] * t[i + 6])
      + t[i + 2] * (t[i + 3] * t[i + 7] - t[i + 4] * t[i + 6])) / 6;
  }
  let open = 0;
  for (const [key, count] of edges) {
    const [a, b] = key.split("|");
    if (count !== 1 || edges.get(`${b}|${a}`) !== 1) open++;
  }
  const out: string[] = [];
  if (!t.length) out.push("no triangles");
  if (Array.from(t).some((v) => !Number.isFinite(v))) out.push("a number is not finite");
  if (open) out.push(`${open} open or doubled edges`);
  if (volume <= 0) out.push(`volume ${volume.toFixed(2)}`);
  return out;
}

const boxes = new WeakMap<Float32Array, Bounds>();
function boxOf(t: Float32Array): Bounds {
  const known = boxes.get(t) ?? trianglesBounds(t);
  boxes.set(t, known);
  return known;
}

/** Straight up from the point: an odd number of walls above means inside. */
function holds(t: Float32Array, [x, y, z]: [number, number, number]): boolean {
  const { min, max } = boxOf(t);
  if (x < min[0] || y < min[1] || z < min[2] || x > max[0] || y > max[1] || z > max[2]) return false;
  let walls = 0;
  for (let i = 0; i < t.length; i += 9) {
    const [ax, ay, bx, by, cx, cy] = [t[i], t[i + 1], t[i + 3], t[i + 4], t[i + 6], t[i + 7]];
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-9) continue;
    const u = ((bx - x) * (cy - y) - (by - y) * (cx - x)) / area;
    const v = ((cx - x) * (ay - y) - (cy - y) * (ax - x)) / area;
    const w = 1 - u - v;
    if (u < 0 || v < 0 || w < 0) continue;
    if (u * t[i + 2] + v * t[i + 5] + w * t[i + 8] > z) walls++;
  }
  return walls % 2 === 1;
}

/** mm² of undersides steeper than a printer manages, not on the bed and not buried in another part. */
function droops(parts: Float32Array[]): number {
  let area = 0;
  parts.forEach((t, n) => {
    for (let i = 0; i < t.length; i += 9) {
      const [ux, uy, uz] = [t[i + 3] - t[i], t[i + 4] - t[i + 1], t[i + 5] - t[i + 2]];
      const [vx, vy, vz] = [t[i + 6] - t[i], t[i + 7] - t[i + 1], t[i + 8] - t[i + 2]];
      const [nx, ny, nz] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      const size = Math.hypot(nx, ny, nz);
      if (size < 1e-9 || nz / size > -0.74) continue;
      const mid: [number, number, number] = [(t[i] + t[i + 3] + t[i + 6]) / 3 + 1e-4, (t[i + 1] + t[i + 4] + t[i + 7]) / 3 + 2e-4, (t[i + 2] + t[i + 5] + t[i + 8]) / 3 - 0.05];
      if (mid[2] < 0.6 || parts.some((other, m) => m !== n && holds(other, mid))) continue;
      if (process.env.DEBUG) console.log(n, mid.map((v) => v.toFixed(1)).join(" "), (size / 2).toFixed(2), (nz / size).toFixed(2));
      area += size / 2;
    }
  });
  return area;
}

/** How many separate lumps: parts belong together when a corner of one is inside the other. */
function lumps(parts: Float32Array[]): number {
  const group = parts.map((_, i) => i);
  const touches = (a: Float32Array, b: Float32Array) => {
    for (let i = 0; i < a.length; i += 9) {
      const mid: [number, number, number] = [(a[i] + a[i + 3] + a[i + 6]) / 3 + 1e-4, (a[i + 1] + a[i + 4] + a[i + 7]) / 3 + 2e-4, (a[i + 2] + a[i + 5] + a[i + 8]) / 3];
      if (holds(b, mid)) return true;
    }
    return false;
  };
  parts.forEach((a, i) => parts.forEach((b, j) => {
    if (i >= j || group[i] === group[j] || !(touches(a, b) || touches(b, a))) return;
    const [from, to] = [group[j], group[i]];
    group.forEach((g, k) => { if (g === from) group[k] = to; });
  }));
  return new Set(group).size;
}

function checkSolids(name: string, solids: Solid[]): string[] {
  return solids.flatMap((solid, i) => meshProblems(solidTriangles(solid)).map((what) => `${name} [${i} ${solid.kind}]: ${what}`));
}

function checkPiece(spec: PieceSpec, flaw?: Flawed): string[] {
  const flawName = flaw ? ` ${flaw.flaw} ${flaw.gotHead ?? ""}` : "";
  const name = `${spec.piece} ${spec.tall}x${spec.wide} ${spec.neck} ${spec.base}${flawName}`;
  const solids = pieceSolids(spec, flaw);
  const out = checkSolids(name, solids);
  const { min, max } = modelBounds(solids);
  const size = pieceSize(spec, flaw);
  const off = (a: number, b: number) => Math.abs(a - b) > 0.05;
  if (off(min[2], 0) || off(max[2], size.tall)) out.push(`${name}: stands from ${min[2].toFixed(2)} to ${max[2].toFixed(2)}, not ${size.tall}`);
  if (off(max[0] - min[0], size.wide) || off(max[1] - min[1], size.wide)) out.push(`${name}: ${(max[0] - min[0]).toFixed(2)} wide, not ${size.wide}`);
  const parts = solids.map(solidTriangles);
  const count = lumps(parts);
  if ((count > 1) !== (flaw?.flaw === "floating")) out.push(`${name}: ${count} separate lumps`);
  if (!flaw && spec.base === "flat") {
    const area = droops(parts);
    // Ledges as thin as one plastic line do not matter.
    if (area > spec.wide * 0.25) out.push(`${name}: ${area.toFixed(1)} mm² would droop`);
  }
  return out;
}

const SAMPLES: Array<[string, Solid]> = [
  ["cone", { kind: "spin", profile: [[5, 0], [0, 8]] }],
  ["cylinder upside down", { kind: "spin", profile: [[4, 9], [4, 0]] }],
  ["cup", { kind: "spin", profile: [[4, 0], [6, 10], [5, 10], [3, 2], [0, 2]], at: [3, 4, 5] }],
  ["hourglass", { kind: "spin", profile: [[4, 0], [0, 5], [4, 10]] }],
  ["box", { kind: "box", at: [1, 2, 3], size: [4, 5, 6], turn: 30 }],
  ["arc", { kind: "arc", z: 2, tall: 5, inner: 6, outer: 9, from: 20, to: 75 }],
  ["pie", { kind: "arc", z: 2, tall: 5, inner: 0, outer: 9, from: -20, to: 95 }],
  ["ring", { kind: "arc", z: 0, tall: 5, inner: 6, outer: 9, from: 0, to: 360 }],
  ["slab L", { kind: "slab", thick: 3, outline: [[0, 0], [9, 0], [9, 3], [3, 3], [3, 9], [0, 9]] }],
  ["slab clockwise", { kind: "slab", thick: 3, outline: [[0, 9], [3, 9], [3, 3], [9, 3], [9, 0], [0, 0]] }],
  ["ball", { kind: "ball", at: [1, 1, 7], r: 5 }],
  ["small ball", { kind: "ball", at: [1, 1, 7], r: 0.6 }],
];

export function auditPrintMesh(): string[] {
  const out = SAMPLES.flatMap(([name, solid]) => checkSolids(name, [solid]));
  const rng = mulberry32(7);
  for (let i = 0; i < 120; i++) {
    const vox = makeVox([1 + Math.floor(rng() * 5), 1 + Math.floor(rng() * 5), 1 + Math.floor(rng() * 5)], () => rng() < 0.45);
    if (vox.cells.includes("1")) out.push(...checkSolids(`vox ${vox.w}x${vox.d}x${vox.h}:${vox.cells}`, [{ kind: "vox", vox, cell: 8 }]));
  }
  for (const piece of PIECES) {
    for (const [tall, wide] of SIZES) out.push(...checkPiece({ piece, tall, wide, neck: tall % 2 ? "thin" : "thick", base: "flat" }));
    for (const neck of ["thin", "thick"] as const) for (const base of ["flat", "round"] as const) out.push(...checkPiece({ piece, tall: 50, wide: 28, neck, base }));
    for (const flaw of FLAWS) for (const gotHead of flaw === "wrong-head" ? PIECES.filter((p) => p !== piece) : [undefined]) {
      out.push(...checkPiece({ piece, tall: 45, wide: 26, neck: "thick", base: "flat" }, { flaw, gotHead }));
    }
    out.push(...checkSolids(`${piece} head`, headSolids(piece, 24, 20)));
  }
  for (const notches of [3, 4, 5, 6]) out.push(...checkPiece({ piece: "rook", tall: 50, wide: 28, neck: "thick", base: "flat", notches }));
  for (const rows of [[4, 3, 1, 1, 2, 3, 2], [1], [3, 3, 3], [5, 1, 5, 1], [2, 4, 1, 3, 3]]) out.push(...checkSolids(`spin ${rows.join("")}`, profilePiece(rows, 6)));
  out.push(...checkSolids("code", codeSolids([
    { shape: "cylinder", up: 0, nums: { h: 6, r: 2 } }, { shape: "sphere", up: 7, nums: { r: 2 } }, { shape: "cube", up: 2, nums: { w: 3, d: 4, h: 1 } },
  ], 5)));
  return out;
}

if (import.meta.main) {
  const problems = auditPrintMesh();
  problems.slice(0, 60).forEach((line) => console.log(line));
  console.log(problems.length ? `print mesh: ${problems.length} problems` : "print mesh: ok");
  if (problems.length) process.exitCode = 1;
}
