// The print check of the studio: looks at a design the way a printer would and
// says honestly what it finds, plus a rough guess of time and plastic. Pure.
import { designSolids, reachAt, SQUARE_MM, SQUARE_PART, type StudioDesign } from "./design";
import { solidTriangles, trianglesBounds, type Bounds } from "./mesh";
import type { Solid } from "./types";

export const LAYER_MM = 0.2;
/** Two plastic lines side by side: the skin of a normal print. Also the size of our measuring blocks. */
const SKIN_MM = 0.84;
export const FILL_PART = 0.15;
const PLA_GRAMS_PER_MM3 = 0.00124;
/** Thinner than this and a neck snaps in a game. */
export const NECK_MIN = 4;
/** Undersides flatter than 50 degrees from upright droop. */
const STEEP = -Math.sin((50 * Math.PI) / 180);
/** A ledge as deep as three plastic lines still comes out fine. */
const LEDGE_MM = 1.3;
const PRINTER_MM = 180;

export type CheckId = "stand" | "neck" | "slope" | "square" | "printer";

export interface CheckLamp {
  id: CheckId;
  ok: boolean;
  /** Which advice fits: a round foot needs another one than a narrow foot. */
  why: "round" | "narrow" | "neck" | "slope" | "square" | "printer" | null;
  /** Where on the piece, mm up and mm out. */
  z: number;
  r: number;
}

export interface DesignReport {
  tall: number;
  wide: number;
  /** Width of what touches the plate. */
  contact: number;
  /** The thinnest place that carries something, mm. */
  neck: number;
  layers: number;
  grams: number;
  minutes: number;
  lamps: CheckLamp[];
  /** Separate lumps (1 = one piece). For the audit. */
  lumps: number;
}

type P3 = [number, number, number];

// ------------------------------------------------------------------- blocks

interface Blocks {
  size: [number, number, number];
  cells: Uint8Array;
}

/** Every height at which an upright ray through a block's middle meets the solid, per column. */
function columnHits(t: Float32Array, min: P3, [nx, ny]: P3): Map<number, number[]> {
  // A hair off the round numbers, so no ray runs exactly along an edge.
  const mid = (k: 0 | 1, i: number) => min[k] + (i + 0.5) * SKIN_MM + (k ? 0.00137 : 0.00071);
  const from = (k: 0 | 1, v: number) => Math.max(0, Math.floor((v - min[k]) / SKIN_MM - 0.51));
  const to = (k: 0 | 1, v: number) => Math.min((k ? ny : nx) - 1, Math.ceil((v - min[k]) / SKIN_MM));
  const hits = new Map<number, number[]>();
  for (let i = 0; i < t.length; i += 9) {
    const [ax, ay, bx, by, cx, cy] = [t[i], t[i + 1], t[i + 3], t[i + 4], t[i + 6], t[i + 7]];
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-10) continue;
    const [x0, x1] = [from(0, Math.min(ax, bx, cx)), to(0, Math.max(ax, bx, cx))];
    const [y0, y1] = [from(1, Math.min(ay, by, cy)), to(1, Math.max(ay, by, cy))];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const [px, py] = [mid(0, x), mid(1, y)];
      const u = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area;
      const v = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area;
      if (u < 0 || v < 0 || u + v > 1) continue;
      const z = u * t[i + 2] + v * t[i + 5] + (1 - u - v) * t[i + 8];
      hits.set(y * nx + x, [...(hits.get(y * nx + x) ?? []), z]);
    }
  }
  return hits;
}

/** The union of all solids as little blocks of SKIN_MM (parts may overlap). */
function toBlocks(parts: Float32Array[], { min, max }: Bounds): Blocks {
  const size = [0, 1, 2].map((k) => Math.max(1, Math.ceil((max[k] - min[k]) / SKIN_MM))) as P3;
  const [nx, ny, nz] = size;
  const cells = new Uint8Array(nx * ny * nz);
  for (const t of parts) for (const [key, list] of columnHits(t, min, size)) {
    if (list.length % 2) continue;
    list.sort((a, b) => a - b);
    for (let k = 0; k < list.length; k += 2) {
      const low = Math.max(0, Math.ceil((list[k] - min[2]) / SKIN_MM - 0.5));
      const high = Math.min(nz - 1, Math.floor((list[k + 1] - min[2]) / SKIN_MM - 0.5));
      for (let z = low; z <= high; z++) cells[z * nx * ny + key] = 1;
    }
  }
  return { size, cells };
}

/** Per floor of blocks: how many, and how many of those lie at the skin. */
function floors({ size: [nx, ny, nz], cells }: Blocks): Array<{ all: number; skin: number }> {
  const at = (x: number, y: number, z: number) => x >= 0 && y >= 0 && z >= 0 && x < nx && y < ny && z < nz && cells[(z * ny + y) * nx + x] === 1;
  return Array.from({ length: nz }, (_, z) => {
    let all = 0;
    let skin = 0;
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      if (!at(x, y, z)) continue;
      all++;
      if (!(at(x - 1, y, z) && at(x + 1, y, z) && at(x, y - 1, z) && at(x, y + 1, z) && at(x, y, z - 1) && at(x, y, z + 1))) skin++;
    }
    return { all, skin };
  });
}

/** The 27 steps to a block and everything touching it. */
const NEAR: P3[] = [-1, 0, 1].flatMap((z) => [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((x): P3 => [x, y, z])));

function countLumps({ size: [nx, ny, nz], cells }: Blocks): number {
  const seen = new Uint8Array(cells.length);
  let lumps = 0;
  for (let start = 0; start < cells.length; start++) {
    if (!cells[start] || seen[start]) continue;
    let count = 0;
    const todo = [start];
    seen[start] = 1;
    while (todo.length) {
      const i = todo.pop() ?? 0;
      count++;
      const [x, y, z] = [i % nx, Math.floor(i / nx) % ny, Math.floor(i / (nx * ny))];
      for (const [dx, dy, dz] of NEAR) {
        const [a, b, c] = [x + dx, y + dy, z + dz];
        const next = (c * ny + b) * nx + a;
        const outside = a < 0 || b < 0 || c < 0 || a >= nx || b >= ny || c >= nz;
        if (outside || !cells[next] || seen[next]) continue;
        seen[next] = 1;
        todo.push(next);
      }
    }
    // One stray block is a rounding crumb of a thin tip, not a part.
    if (count > 2) lumps++;
  }
  return lumps;
}

// ------------------------------------------------------------------- slopes

/** Straight up from the point: an odd number of walls above means inside. */
function holds(t: Float32Array, box: Bounds, [x, y, z]: P3): boolean {
  const { min, max } = box;
  if (x < min[0] || y < min[1] || z < min[2] || x > max[0] || y > max[1] || z > max[2]) return false;
  let inside = false;
  for (let i = 0; i < t.length; i += 9) {
    const area = (t[i + 3] - t[i]) * (t[i + 7] - t[i + 1]) - (t[i + 4] - t[i + 1]) * (t[i + 6] - t[i]);
    if (Math.abs(area) < 1e-10) continue;
    const u = ((t[i + 3] - x) * (t[i + 7] - y) - (t[i + 4] - y) * (t[i + 6] - x)) / area;
    const v = ((t[i + 6] - x) * (t[i + 1] - y) - (t[i + 7] - y) * (t[i] - x)) / area;
    if (u < 0 || v < 0 || u + v > 1) continue;
    if (u * t[i + 2] + v * t[i + 5] + (1 - u - v) * t[i + 8] > z) inside = !inside;
  }
  return inside;
}

export interface Ledge {
  /** How far it reaches out over nothing, mm. */
  reach: number;
  z: number;
  r: number;
}

/** The deepest underside a printer could not hang in the air, from the triangles themselves. */
export function worstLedge(parts: Float32Array[]): Ledge {
  const boxes = parts.map(trianglesBounds);
  const bands = new Map<number, { area: number; r: number; sides: Set<number> }>();
  parts.forEach((t, n) => {
    for (let i = 0; i < t.length; i += 9) {
      const [ux, uy, uz] = [t[i + 3] - t[i], t[i + 4] - t[i + 1], t[i + 5] - t[i + 2]];
      const [vx, vy, vz] = [t[i + 6] - t[i], t[i + 7] - t[i + 1], t[i + 8] - t[i + 2]];
      const nz = ux * vy - uy * vx;
      if (nz >= 0) continue;
      const size = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, nz);
      if (size < 1e-9 || nz / size > STEEP) continue;
      const mid: P3 = [(t[i] + t[i + 3] + t[i + 6]) / 3 + 1e-4, (t[i + 1] + t[i + 4] + t[i + 7]) / 3 + 2e-4, (t[i + 2] + t[i + 5] + t[i + 8]) / 3];
      if (mid[2] < LAYER_MM || parts.some((other, m) => m !== n && holds(other, boxes[m], [mid[0], mid[1], mid[2] - 0.05]))) continue;
      const key = Math.round(mid[2] * 2);
      const band = bands.get(key) ?? { area: 0, r: 0, sides: new Set<number>() };
      // Seen from above: that is what hangs in the air.
      const flat = -nz / 2;
      band.area += flat;
      band.r += flat * Math.hypot(mid[0], mid[1]);
      band.sides.add(Math.floor(((Math.atan2(mid[1], mid[0]) / Math.PI + 1) / 2) * 15.999));
      bands.set(key, band);
    }
  });
  let worst: Ledge = { reach: 0, z: 0, r: 0 };
  let run: Ledge = { reach: 0, z: 0, r: 0 };
  let last = -9;
  for (const key of [...bands.keys()].sort((a, b) => a - b)) {
    const { area, r, sides } = bands.get(key) ?? { area: 0, r: 0, sides: new Set<number>() };
    const out = area > 0 ? r / area : 0;
    // As wide as the ring (or the part of a ring) it makes round the middle.
    const reach = area / Math.max(1, 2 * Math.PI * out * (sides.size / 16));
    run = key - last <= 1 ? { reach: run.reach + reach, z: key / 2, r: Math.max(run.r, out) } : { reach, z: key / 2, r: out };
    last = key;
    if (run.reach > worst.reach) worst = run;
  }
  return worst;
}

// -------------------------------------------------------------------- report

/** The thinnest place with something wider below it that still carries a real part of the piece. */
function waist(profile: Array<[number, number]>, tall: number, above: (z: number) => number): { width: number; z: number } {
  let best = { width: Infinity, z: 0 };
  let below = 0;
  const step = 0.25;
  for (let z = step; z < tall; z += step) {
    if (above(z) < 0.08) break;
    const r = reachAt(profile, z);
    if (r > 0 && r < below && r * 2 < best.width) best = { width: r * 2, z };
    below = Math.max(below, r);
  }
  return Number.isFinite(best.width) ? best : { width: below * 2, z: tall / 2 };
}

/** Real printers slow down on small layers so each can cool: that decides the time of a chess piece. */
const COOL_SECONDS = 7;
const MM3_PER_SECOND = 5;
const WARM_UP_MINUTES = 5;

function lampsOf(report: Omit<DesignReport, "lamps" | "lumps">, neckAt: { width: number; z: number }, ledge: Ledge, profile: Array<[number, number]>): CheckLamp[] {
  const { tall, wide, contact } = report;
  const lamp = (id: CheckId, why: CheckLamp["why"], ok: boolean, z: number, r: number): CheckLamp => ({ id, ok, why: ok ? null : why, z, r });
  const rocks = contact < 8 && contact < reachAt(profile, 2) * 2 * 0.7;
  return [
    lamp("stand", rocks ? "round" : "narrow", !rocks && contact >= Math.max(10, tall * 0.28), 0.6, Math.max(contact / 2, reachAt(profile, 1))),
    lamp("neck", "neck", neckAt.width >= NECK_MIN - 0.05, neckAt.z, neckAt.width / 2),
    lamp("slope", "slope", ledge.reach <= LEDGE_MM, ledge.z, ledge.r),
    lamp("square", "square", wide <= SQUARE_MM * SQUARE_PART, 1.5, wide / 2),
    lamp("printer", "printer", Math.max(tall, wide) <= PRINTER_MM, tall, wide / 2),
  ];
}

export function reportOf(solids: Solid[]): DesignReport {
  const parts = solids.map(solidTriangles);
  const boxes = parts.map(trianglesBounds);
  const box = boxes.reduce((all, { min, max }): Bounds => ({
    min: all.min.map((v, k) => Math.min(v, min[k])) as P3, max: all.max.map((v, k) => Math.max(v, max[k])) as P3,
  }));
  const blocks = toBlocks(parts, box);
  const rows = floors(blocks);
  const total = rows.reduce((sum, row) => sum + row.all, 0) || 1;
  const above = (z: number) => rows.slice(Math.floor(z / SKIN_MM)).reduce((sum, row) => sum + row.all, 0) / total;
  const profile = solids[0].kind === "spin" ? solids[0].profile : [];

  const block = SKIN_MM ** 3;
  const plastic = rows.map((row) => (row.skin + (row.all - row.skin) * FILL_PART) * block);
  const perFloor = SKIN_MM / LAYER_MM;
  const seconds = plastic.reduce((sum, mm3) => sum + perFloor * Math.max(COOL_SECONDS, mm3 / perFloor / MM3_PER_SECOND + 2), 0);

  let contact = 0;
  for (const t of parts) for (let i = 0; i < t.length; i += 3) {
    if (t[i + 2] - box.min[2] < 0.05) contact = Math.max(contact, Math.hypot(t[i], t[i + 1]) * 2);
  }
  const tall = box.max[2] - box.min[2];
  const neckAt = waist(profile, tall, above);
  const report = {
    tall, wide: Math.max(box.max[0] - box.min[0], box.max[1] - box.min[1]), contact, neck: neckAt.width,
    layers: Math.ceil(tall / LAYER_MM - 1e-6),
    grams: plastic.reduce((sum, mm3) => sum + mm3, 0) * PLA_GRAMS_PER_MM3,
    minutes: WARM_UP_MINUTES + seconds / 60,
  };
  return { ...report, lamps: lampsOf(report, neckAt, worstLedge(parts), profile), lumps: countLumps(blocks) };
}

let last: { key: string; report: DesignReport } | null = null;

/** The report of a design (remembers the last one: several cards ask for the same). */
export function checkDesign(design: StudioDesign): DesignReport {
  const key = JSON.stringify({ ...design, name: "", color: "" });
  if (last?.key !== key) last = { key, report: reportOf(designSolids(design)) };
  return last.report;
}

/** Said to a child: whole grams, and minutes in fives. */
export const roundGuess = (report: DesignReport) => ({
  grams: Math.max(1, Math.round(report.grams)),
  minutes: Math.max(10, Math.round(report.minutes / 5) * 5),
});
