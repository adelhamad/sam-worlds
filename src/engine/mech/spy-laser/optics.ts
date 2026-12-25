// spy-laser — the physics: follow the light through the lab. Pure geometry in
// cell units (the centre of cell r,c is x = c + 0.5, y = r + 0.5).
import type { MechBase } from "../types";

/** How a mirror leans. */
export type Slant = "/" | "\\";

/** Up, right, down, left. */
export type Dir = 0 | 1 | 2 | 3;

export interface LaserMirror {
  cell: number;
  slant: Slant;
  /** Screwed to the floor: cannot be turned. */
  bolted?: boolean;
}

/** One lab: a square grid with a laser on its edge. Cells count row by row. */
export interface LaserLayout {
  size: number;
  /** The light enters cell `cell` flying in direction `dir`. */
  laser: { cell: number; dir: Dir };
  mirrors: LaserMirror[];
  crates: number[];
  gems: number[];
  /** A glass cube: light flies straight on AND bounces off its slanted pane. */
  splitter?: { cell: number; slant: Slant };
}

export interface SpyLaserPayload extends MechBase, LaserLayout {
  tour: "spy-laser";
  /** Draw the first straight stretch of the beam as dots while planning. */
  preview?: boolean;
}

export interface BeamLine { x: number; y: number; dir: Dir; len: number; /** Distance flown before this line starts. */ at: number }
export interface BeamStop { x: number; y: number; at: number; /** The crate that was hit; null = a wall. */ crate: number | null }
export interface CellHit { cell: number; at: number }

export interface Beam {
  lines: BeamLine[];
  /** Mirrors and the cube, in the order the light meets them. */
  bounces: CellHit[];
  gems: CellHit[];
  stops: BeamStop[];
  /** Longest way flown. */
  length: number;
}

export const DX = [0, 1, 0, -1] as const;
export const DY = [-1, 0, 1, 0] as const;
/** From the middle of a crate's cell to its face. */
const CRATE_HALF = 0.36;

const BOUNCE: Record<Slant, readonly Dir[]> = { "/": [1, 0, 3, 2], "\\": [3, 2, 1, 0] };
export const bounce = (dir: Dir, slant: Slant): Dir => BOUNCE[slant][dir];
export const otherSlant = (slant: Slant): Slant => (slant === "/" ? "\\" : "/");
export const centre = (cell: number, size: number) => ({ x: (cell % size) + 0.5, y: Math.floor(cell / size) + 0.5 });

/** The next cell in a direction, or null outside the lab. */
export function ahead(cell: number, dir: Dir, size: number): number | null {
  const col = (cell % size) + DX[dir];
  const row = Math.floor(cell / size) + DY[dir];
  return col < 0 || row < 0 || col >= size || row >= size ? null : row * size + col;
}

interface Head { cell: number | null; dir: Dir; x: number; y: number; at: number }

/** Sends the light through the lab with the mirrors leaning as given. */
export function trace(lab: LaserLayout, slants: readonly Slant[]): Beam {
  const { size, laser } = lab;
  const beam: Beam = { lines: [], bounces: [], gems: [], stops: [], length: 0 };
  const start = centre(laser.cell, size);
  const heads: Head[] = [{ cell: laser.cell, dir: laser.dir, x: start.x - DX[laser.dir] / 2, y: start.y - DY[laser.dir] / 2, at: 0 }];
  const flown = new Set<string>();
  const turns = new Map(lab.mirrors.map((mirror, i) => [mirror.cell, slants[i]]));

  /** What light does in `cell`: the directions it leaves in, or null = it flies through. */
  const exits = (cell: number, dir: Dir): Dir[] | null => {
    const slant = turns.get(cell);
    if (slant) return [bounce(dir, slant)];
    return lab.splitter?.cell === cell ? [dir, bounce(dir, lab.splitter.slant)] : null;
  };

  const fly = (head: Head) => {
    let { cell } = head;
    let len = head.at === 0 ? 0.5 : 1;
    const point = (d: number) => ({ x: head.x + DX[head.dir] * d, y: head.y + DY[head.dir] * d, at: head.at + d });
    const finish = (d: number) => beam.lines.push({ x: head.x, y: head.y, dir: head.dir, len: d, at: head.at });
    while (cell !== null && !lab.crates.includes(cell)) {
      const here = cell;
      const at = head.at + len;
      if (lab.gems.includes(here)) beam.gems.push({ cell: here, at });
      const out = exits(here, head.dir);
      if (out) {
        finish(len);
        beam.bounces.push({ cell: here, at });
        for (const dir of out) {
          if (flown.has(`${here}:${dir}`)) continue;
          flown.add(`${here}:${dir}`);
          heads.push({ ...point(len), cell: ahead(here, dir, size), dir });
        }
        return;
      }
      cell = ahead(here, head.dir, size);
      len += 1;
    }
    const end = len - (cell === null ? 0.5 : CRATE_HALF);
    finish(end);
    beam.stops.push({ ...point(end), crate: cell });
  };

  for (let i = 0; i < heads.length; i++) fly(heads[i]);
  beam.bounces.sort((a, b) => a.at - b.at);
  beam.gems.sort((a, b) => a.at - b.at);
  beam.gems = beam.gems.filter((hit, i) => beam.gems.findIndex((other) => other.cell === hit.cell) === i);
  beam.length = Math.max(...beam.lines.map((line) => line.at + line.len));
  return beam;
}

export const allLit = (lab: LaserLayout, beam: Beam) => beam.gems.length === lab.gems.length;
export const startSlants = (lab: LaserLayout): Slant[] => lab.mirrors.map((mirror) => mirror.slant);

/** Every way the mirrors can lean (bolted ones stay). */
export function allSlants(lab: LaserLayout): Slant[][] {
  return lab.mirrors.reduce<Slant[][]>((sets, mirror) => {
    const options: Slant[] = mirror.bolted ? [mirror.slant] : ["/", "\\"];
    return sets.flatMap((set) => options.map((slant) => [...set, slant]));
  }, [[]]);
}

export const solutions = (lab: LaserLayout) => allSlants(lab).filter((set) => allLit(lab, trace(lab, set)));
export const turnsBetween = (a: readonly Slant[], b: readonly Slant[]) => a.filter((slant, i) => slant !== b[i]).length;

/** The solved lab that needs the fewest turns from `from`. */
export function nearestSolution(lab: LaserLayout, from: readonly Slant[]): Slant[] {
  const [first, ...rest] = solutions(lab);
  return rest.reduce((best, set) => (turnsBetween(set, from) < turnsBetween(best, from) ? set : best), first ?? [...from]);
}

/** The one accepted answer: every gem shines. */
export const LIT = "lit";
const MISS = "miss:";

/** What one FIRE reports. */
export const laserVerdict = (lab: LaserLayout, slants: readonly Slant[]) =>
  (allLit(lab, trace(lab, slants)) ? LIT : `${MISS}${slants.join("")}`);

/** How the mirrors leaned in a reported miss (their start when unknown). */
export function slantsOf(lab: LaserLayout, submitted?: string): Slant[] {
  const slants = submitted?.startsWith(MISS) ? [...submitted.slice(MISS.length)] : [];
  return slants.length === lab.mirrors.length ? (slants as Slant[]) : startSlants(lab);
}
