// Trails on the mud: moves, patterns, and the solver that reads a trail the way
// the child must — from the shown prints alone.
import type { MechBase } from "../types";

export type Foot = "three" | "round";

/** Squares are numbered row by row from the top left. */
export interface Animal {
  foot: Foot;
  /** The shown prints in walking order; null = a print the rain washed away. */
  trail: (number | null)[];
}

export interface FossilTracksPayload extends MechBase {
  tour: "fossil-tracks";
  size: number;
  animals: Animal[];
  /** Which animal to follow. */
  ask: Foot;
  /** How many prints to place after the last shown one (a gap comes on top). */
  next: number;
}

/** One step: `dx` to the right, `dy` down, in squares. */
export interface Move { dx: number; dy: number }

const SIDES: Move[] = [{ dx: 1, dy: 0 }, { dx: 0, dy: -1 }, { dx: -1, dy: 0 }, { dx: 0, dy: 1 }];
const CORNERS: Move[] = [{ dx: 1, dy: -1 }, { dx: -1, dy: -1 }, { dx: -1, dy: 1 }, { dx: 1, dy: 1 }];
const JUMPS: Move[] = SIDES.map(({ dx, dy }) => ({ dx: dx * 2, dy: dy * 2 }));

/** What a dinosaur may do at a level: which moves, and how many before they repeat. */
export function rulesOf(level: number): { moves: Move[]; longest: number } {
  if (level <= 1) return { moves: SIDES, longest: 2 };
  if (level === 2) return { moves: [...SIDES, ...CORNERS], longest: 3 };
  return { moves: [...SIDES, ...CORNERS, ...JUMPS], longest: 3 };
}

export const isJump = (move: Move) => Math.max(Math.abs(move.dx), Math.abs(move.dy)) === 2;
export const sameMove = (a: Move, b: Move) => a.dx === b.dx && a.dy === b.dy;

/** The square after one move, or null when it leaves the mud. */
export function stepFrom(sq: number, move: Move, size: number): number | null {
  const x = (sq % size) + move.dx;
  const y = Math.floor(sq / size) + move.dy;
  return x < 0 || y < 0 || x >= size || y >= size ? null : y * size + x;
}

export function moveBetween(from: number, to: number, size: number): Move {
  return { dx: (to % size) - (from % size), dy: Math.floor(to / size) - Math.floor(from / size) };
}

/** `count` prints from `start`, repeating `pattern`; null when the trail leaves the mud. */
export function walk(start: number, pattern: readonly Move[], count: number, size: number): number[] | null {
  const out = [start];
  while (out.length < count) {
    const sq = stepFrom(out[out.length - 1], pattern[(out.length - 1) % pattern.length], size);
    if (sq === null) return null;
    out.push(sq);
  }
  return out;
}

/** Every pattern of the level's kinds that fits the shown prints (the trail starts at print 0). */
export function fittingPatterns(trail: readonly (number | null)[], size: number, level: number): Move[][] {
  const { moves, longest } = rulesOf(level);
  const start = trail[0];
  if (start === null || start === undefined) return [];
  const found: Move[][] = [];
  const grow = (pattern: Move[], at: number) => {
    if (pattern.length > 0) {
      const path = walk(start, pattern, trail.length, size);
      if (path?.every((sq, i) => trail[i] === null || trail[i] === sq)) found.push(pattern);
    }
    if (pattern.length === longest) return;
    for (const move of moves) {
      const sq = stepFrom(at, move, size);
      const shown = trail[pattern.length + 1];
      if (sq !== null && (shown === null || shown === undefined || shown === sq)) grow([...pattern, move], sq);
    }
  };
  grow([], start);
  return found;
}

export interface Solution {
  /** The shortest repeating group. */
  pattern: Move[];
  /** The whole trail: shown, washed-away and next prints. */
  path: number[];
  /** Positions in `path` the child has to place. */
  asked: number[];
}

/** The one reading of a trail, or null when the prints allow none or several different answers. */
export function solveTrail(trail: readonly (number | null)[], next: number, size: number, level: number): Solution | null {
  const patterns = fittingPatterns(trail, size, level);
  if (patterns.length === 0) return null;
  const paths = patterns.map((pattern) => walk(trail[0]!, pattern, trail.length + next, size));
  const path = paths[0];
  if (!path || paths.some((other) => other?.join() !== path.join())) return null;
  const asked = path.map((_, i) => i).filter((i) => i >= trail.length || trail[i] === null);
  return { pattern: patterns[0], path, asked };
}

export function askedAnimal(payload: FossilTracksPayload): Animal {
  return payload.animals.find((animal) => animal.foot === payload.ask) ?? payload.animals[0];
}

export const solveTracks = (payload: FossilTracksPayload) => solveTrail(askedAnimal(payload).trail, payload.next, payload.size, payload.level);

/** How many squares the child places. */
export const askedCount = (payload: FossilTracksPayload) => payload.next + askedAnimal(payload).trail.filter((sq) => sq === null).length;

/** Could a print on `sq` bridge the washed-away spot (one legal move in, one legal move out)? */
export function bridgesGap(payload: FossilTracksPayload, sq: number): boolean {
  const { trail } = askedAnimal(payload);
  const gap = trail.indexOf(null);
  if (gap < 1) return false;
  const { moves } = rulesOf(payload.level);
  const legal = (from: number, to: number) => moves.some((move) => sameMove(move, moveBetween(from, to, payload.size)));
  return legal(trail[gap - 1]!, sq) && legal(sq, trail[gap + 1]!);
}

/** Walking order of the tapped squares: a print in the gap comes first, whenever it was tapped. */
export function inWalkingOrder(payload: FossilTracksPayload, squares: readonly number[]): number[] {
  const at = squares.findIndex((sq) => bridgesGap(payload, sq));
  return at < 1 ? [...squares] : [squares[at], ...squares.filter((_, i) => i !== at)];
}

/** The answer string (widget and generator use the same one). */
export const tracksAnswer = (payload: FossilTracksPayload, squares: readonly number[]) => inWalkingOrder(payload, squares).join("-");
