// The museum of spy-sneak as pure logic: which squares a lamp lights on which
// step, what happens to Pogo along a path, and the shortest way in the dark.
// Squares are numbered row by row from the top left: cell = y * w + x.
import type { MechBase } from "../types";

/** 0 = up, 1 = right, 2 = down, 3 = left. */
export type Dir = 0 | 1 | 2 | 3;
/** The two beats of a walk: step 1 is a "1", step 2 a "2", step 3 a "1" again … */
export type Beat = 1 | 2;

export interface SneakLamp {
  /** The square the sleepy robot stands on (nobody can walk there). */
  at: number;
  dir: Dir;
  /** How many squares its light reaches; exhibits and other robots stop it earlier. */
  reach: number;
  /** 0 = always on; 1 or 2 = only on that beat. */
  beat: 0 | Beat;
}

export interface SneakMap {
  w: number;
  h: number;
  start: number;
  door: number;
  /** Squares with an exhibit on them. */
  blocks: number[];
  lamps: SneakLamp[];
  /** Square of the key the door needs; null = the door is open. */
  key: number | null;
  /** Most steps allowed (the footprint pips); null = as many as you like. */
  budget: number | null;
}

export interface SpySneakPayload extends MechBase, SneakMap {
  tour: "spy-sneak";
  /** One shortest way, start and door included (teach card and bot). */
  solution: number[];
}

/** The one accepted answer: Pogo is through the door, by the rules. */
export const SNEAK_DONE = "door";

const STEPS: readonly (readonly [number, number])[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const DIRS: readonly Dir[] = [0, 1, 2, 3];

type Size = Pick<SneakMap, "w" | "h">;

/** The neighbour in a direction, null over the edge. */
export function neighbour({ w, h }: Size, cell: number, dir: Dir): number | null {
  const x = (cell % w) + STEPS[dir][0];
  const y = Math.floor(cell / w) + STEPS[dir][1];
  return x < 0 || y < 0 || x >= w || y >= h ? null : y * w + x;
}

export function touching(size: Size, a: number, b: number): boolean {
  return DIRS.some((dir) => neighbour(size, a, dir) === b);
}

export function isSolid(map: SneakMap, cell: number): boolean {
  return map.blocks.includes(cell) || map.lamps.some((lamp) => lamp.at === cell);
}

/** The squares one lamp lights, nearest first. */
export function beamOf(map: SneakMap, lamp: SneakLamp): number[] {
  const out: number[] = [];
  let cell = neighbour(map, lamp.at, lamp.dir);
  while (cell !== null && out.length < lamp.reach && !isSolid(map, cell)) {
    out.push(cell);
    cell = neighbour(map, cell, lamp.dir);
  }
  return out;
}

export function beatOf(step: number): Beat {
  return step % 2 === 1 ? 1 : 2;
}

/** Is this square in the light when Pogo arrives on it with step number `step`? */
export function isLit(map: SneakMap, cell: number, step: number): boolean {
  return map.lamps.some((lamp) => (lamp.beat === 0 || lamp.beat === beatOf(step)) && beamOf(map, lamp).includes(cell));
}

/** How a walk ends: in the door, in the light, at a locked door, or on the floor somewhere. */
export type WalkEnd = "door" | "light" | "locked" | "floor";

export interface Walk {
  end: WalkEnd;
  /** Index in the path where it ended. */
  at: number;
}

/** Walk a path square by square until something happens. */
export function walk(map: SneakMap, path: readonly number[]): Walk {
  let hasKey = map.key === null;
  if (path[0] !== map.start) return { end: "floor", at: 0 };
  for (let i = 1; i < path.length; i++) {
    const cell = path[i];
    if (!touching(map, path[i - 1], cell) || isSolid(map, cell)) return { end: "floor", at: i - 1 };
    if (map.budget !== null && i > map.budget) return { end: "floor", at: i - 1 };
    if (isLit(map, cell, i)) return { end: "light", at: i };
    if (cell === map.key) hasKey = true;
    if (cell === map.door) return { end: hasKey ? "door" : "locked", at: i };
  }
  return { end: "floor", at: path.length - 1 };
}

/** What the widget submits for a walked path. */
export function sneakAnswer(map: SneakMap, path: readonly number[]): string {
  return walk(map, path).end === "door" ? SNEAK_DONE : `miss:${path.join("-")}`;
}

export interface SolveOptions {
  /** Pretend every lamp is off. */
  lampsOff?: boolean;
  /** Pretend the door needs no key. */
  noKey?: boolean;
  /** One more square nobody may use. */
  without?: number;
}

/** The squares Pogo can step on to from the end of `path`. */
function nextSquares(map: SneakMap, path: readonly number[], { lampsOff = false, without }: SolveOptions): number[] {
  return DIRS.map((dir) => neighbour(map, path[path.length - 1], dir)).filter((cell): cell is number =>
    cell !== null && cell !== without && !isSolid(map, cell) && (lampsOff || !isLit(map, cell, path.length)));
}

/** Breadth-first search over (square, key, beat): a shortest way to the door, or null. */
export function solveSneak(map: SneakMap, options: SolveOptions = {}): number[] | null {
  const startKey = map.key === null || options.noKey === true;
  const id = (cell: number, key: boolean, step: number) => cell * 4 + (key ? 2 : 0) + (step % 2);
  const seen = new Set<number>([id(map.start, startKey, 0)]);
  let front = [{ path: [map.start], key: startKey }];
  while (front.length > 0) {
    const next: typeof front = [];
    for (const { path, key } of front) {
      for (const cell of nextSquares(map, path, options)) {
        const holds = key || cell === map.key;
        if (cell === map.door) {
          if (holds) return [...path, cell];
          continue;
        }
        const state = id(cell, holds, path.length);
        if (seen.has(state)) continue;
        seen.add(state);
        next.push({ path: [...path, cell], key: holds });
      }
    }
    front = next;
  }
  return null;
}

/** The two one-corner routes from start to door (the first idea anybody has). */
export function cornerRoutes(map: SneakMap): number[][] {
  const [sx, sy] = [map.start % map.w, Math.floor(map.start / map.w)];
  const [dx, dy] = [map.door % map.w, Math.floor(map.door / map.w)];
  const line = (from: number, to: number) => {
    const by = Math.sign(to - from);
    return Array.from({ length: Math.abs(to - from) }, (_, i) => from + by * (i + 1));
  };
  const rowFirst = [map.start, ...line(sx, dx).map((x) => sy * map.w + x), ...line(sy, dy).map((y) => y * map.w + dx)];
  const columnFirst = [map.start, ...line(sy, dy).map((y) => y * map.w + sx), ...line(sx, dx).map((x) => dy * map.w + x)];
  return [rowFirst, columnFirst];
}

export function corners(path: readonly number[]): number {
  let count = 0;
  for (let i = 2; i < path.length; i++) if (path[i] - path[i - 1] !== path[i - 1] - path[i - 2]) count += 1;
  return count;
}

/**
 * The path after the child points at `cell`: back to it when it is already on
 * the path, else on to it in a straight line. The same array when neither works
 * (an exhibit in the way, no footprints left, not in line with the end).
 */
export function drawTo(map: SneakMap, path: readonly number[], cell: number): readonly number[] {
  const back = path.indexOf(cell);
  if (back >= 0) return back === path.length - 1 ? path : path.slice(0, back + 1);
  const from = path[path.length - 1];
  for (const dir of DIRS) {
    const out = [...path];
    let next = from === map.door ? null : neighbour(map, from, dir);
    while (next !== null && !isSolid(map, next) && !out.includes(next) && out.length <= (map.budget ?? Infinity)) {
      out.push(next);
      if (next === cell) return out;
      next = next === map.door ? null : neighbour(map, next, dir);
    }
  }
  return path;
}
