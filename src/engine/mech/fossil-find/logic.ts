// The reasoning of fossil-find: a sand grid, a bone count per row and column,
// sometimes a square that is already dug. Two ways to solve it, on purpose
// independent: `deduce` thinks like a child (one line at a time, never a guess)
// and `countSolutions` tries everything.

/** A square that is already dug: [cell index, 1 = bone | 0 = empty]. */
export type Given = [cell: number, bone: 0 | 1];

export interface Clues {
  n: number;
  rows: number[];
  cols: number[];
  given: Given[];
}

/** One helpful line: what it settles, and why. */
export interface Step {
  /** 0 … n-1 = rows from the top, n … 2n-1 = columns from the left. */
  line: number;
  /** Squares this line settles, and what they are. */
  cells: number[];
  bone: 0 | 1;
  /** Bones the line still missed before this step. */
  missing: number;
  /** Steps of one round can be seen at the same moment. */
  round: number;
}

/** Cells of line `line` (rows first, then columns). */
export function lineCells(n: number, line: number): number[] {
  return Array.from({ length: n }, (_, i) => (line < n ? line * n + i : i * n + (line - n)));
}

export const clueOf = (clues: Clues, line: number): number => (line < clues.n ? clues.rows[line] : clues.cols[line - clues.n]);

export function countLines(n: number, bones: ArrayLike<number | boolean>): { rows: number[]; cols: number[] } {
  const sum = (line: number) => lineCells(n, line).filter((cell) => bones[cell]).length;
  const all = Array.from({ length: 2 * n }, (_, line) => sum(line));
  return { rows: all.slice(0, n), cols: all.slice(n) };
}

function readLine(clues: Clues, known: number[], line: number, round: number): Step | null {
  const cells = lineCells(clues.n, line);
  const open = cells.filter((cell) => known[cell] < 0);
  if (!open.length) return null;
  const missing = clueOf(clues, line) - cells.filter((cell) => known[cell] === 1).length;
  if (missing !== 0 && missing !== open.length) return null;
  return { line, cells: open, bone: missing === 0 ? 0 : 1, missing, round };
}

export interface Deduction {
  solved: boolean;
  /** 1 = bone, 0 = empty, -1 = logic alone cannot tell. */
  known: number[];
  steps: Step[];
  rounds: number;
}

/**
 * Line logic: "all its bones are found, the rest is empty" and "it needs as
 * many bones as it has squares left". Each round uses only what was known
 * before it, so `rounds` measures how long the chain of thoughts is.
 */
export function deduce(clues: Clues): Deduction {
  const known = Array<number>(clues.n * clues.n).fill(-1);
  for (const [cell, bone] of clues.given) known[cell] = bone;
  const steps: Step[] = [];
  let rounds = 0;
  for (;;) {
    const seen = [...known];
    const found = Array.from({ length: 2 * clues.n }, (_, line) => readLine(clues, seen, line, rounds + 1)).filter((step) => step !== null);
    if (!found.length) break;
    rounds += 1;
    for (const step of found) {
      const fresh = step.cells.filter((cell) => known[cell] < 0);
      fresh.forEach((cell) => { known[cell] = step.bone; });
      if (fresh.length) steps.push(step);
    }
  }
  return { solved: !known.includes(-1), known, steps, rounds };
}

/** Brute force, row by row; stops counting at `limit`. */
export function countSolutions(clues: Clues, limit = 2): number {
  const { n } = clues;
  const left = [...clues.cols];
  const fixed = new Map(clues.given);
  let found = 0;
  const place = (cell: number, need: number): void => {
    if (found >= limit) return;
    if (cell === n * n) {
      if (need === 0 && left.every((count) => count === 0)) found += 1;
      return;
    }
    const col = cell % n;
    const next = (bone: number) => {
      const rest = need - bone;
      const rowEnds = col === n - 1;
      if (rest < 0 || rest > n - 1 - col || left[col] < bone) return;
      left[col] -= bone;
      place(cell + 1, rowEnds && cell + 1 < n * n ? clues.rows[(cell + 1) / n] : rest);
      left[col] += bone;
    };
    const given = fixed.get(cell);
    if (given !== 0) next(1);
    if (given !== 1) next(0);
  };
  place(0, clues.rows[0]);
  return found;
}

/** Lines a child can fill at a glance: 0 bones, or bones everywhere. */
export const easyLines = ({ n, rows, cols }: Clues): number => [...rows, ...cols].filter((count) => count === 0 || count === n).length;
