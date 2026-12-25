// The dig-site grid: squares, legs of a walk, and the ONE serialiser of a
// square ("C4") that the generator, the widget and the bot all share.
// Columns run left to right, rows bottom to top; both count from 0.

export interface Square {
  col: number;
  row: number;
}

/** Compass directions; level 2 words them as up / right / down / left. */
export type Dir = "n" | "e" | "s" | "w";

export interface Leg {
  dir: Dir;
  n: number;
}

export const LANDMARKS = ["tent", "palm", "rock", "lake"] as const;
export type LandmarkKind = (typeof LANDMARKS)[number];

export interface Landmark extends Square {
  kind: LandmarkKind;
}

export const DELTA: Record<Dir, Square> = {
  n: { col: 0, row: 1 },
  e: { col: 1, row: 0 },
  s: { col: 0, row: -1 },
  w: { col: -1, row: 0 },
};

export const columnLetter = (col: number): string => String.fromCharCode(65 + col);

/** The canonical answer string of a square: letter, then number. */
export const squareName = ({ col, row }: Square): string => `${columnLetter(col)}${row + 1}`;

export const parseSquare = (name: string): Square => ({ col: name.charCodeAt(0) - 65, row: Number(name.slice(1)) - 1 });

export const sameSquare = (a: Square, b: Square): boolean => a.col === b.col && a.row === b.row;

export const inside = ({ col, row }: Square, size: number): boolean => col >= 0 && row >= 0 && col < size && row < size;

export interface Step extends Square {
  /** Which leg this step belongs to, and its count inside that leg (from 1). */
  leg: number;
  count: number;
}

/** Every square stepped on, one by one (without the start). */
export function walk(start: Square, legs: readonly Leg[]): Step[] {
  const steps: Step[] = [];
  let { col, row } = start;
  legs.forEach(({ dir, n }, leg) => {
    for (let count = 1; count <= n; count++) {
      col += DELTA[dir].col;
      row += DELTA[dir].row;
      steps.push({ col, row, leg, count });
    }
  });
  return steps;
}

/** The plain way to a square: sideways first, then up or down. */
export function legsTo(start: Square, goal: Square): Leg[] {
  const across = goal.col - start.col;
  const up = goal.row - start.row;
  const legs: Leg[] = [];
  if (across !== 0) legs.push({ dir: across > 0 ? "e" : "w", n: Math.abs(across) });
  if (up !== 0) legs.push({ dir: up > 0 ? "n" : "s", n: Math.abs(up) });
  return legs;
}
