// What a clue says, and who fits it. Places are read from the grid (`cols` cards per row).
import { hasTrait, type Suspect, type Trait } from "./looks";

export type RowName = "top" | "middle" | "bottom";

export type Clue =
  | { k: "has"; a: Trait }
  | { k: "not"; a: Trait }
  | { k: "or"; a: Trait; b: Trait }
  /** Exactly two of the three. */
  | { k: "two"; of: [Trait, Trait, Trait] }
  /** Same hair or coat colour as a neighbour. */
  | { k: "same"; f: "hair" | "coat" }
  | { k: "next"; a: Trait }
  | { k: "above"; a: Trait }
  | { k: "below"; a: Trait }
  | { k: "row"; v: RowName }
  | { k: "corner"; yes: boolean };

export interface Board {
  suspects: Suspect[];
  cols: number;
}

/** Clues that need the place of a card. */
export const isPlace = (clue: Clue) => ["next", "above", "below", "row", "corner"].includes(clue.k);
/** Clues that look at the cards around: folded cards still count. */
export const usesNeighbours = (clue: Clue) => ["next", "same", "above", "below"].includes(clue.k);

/**
 * Neighbours of a card: left and right. `wide` is the looser way a child may read
 * a clue ("next to" also up and down, "above" anywhere above): every puzzle must
 * give the same friend both ways.
 */
export function neighbours({ suspects, cols }: Board, i: number, wide: boolean): Suspect[] {
  const col = i % cols;
  const around = [col > 0 ? i - 1 : -1, col < cols - 1 ? i + 1 : -1, ...(wide ? [i - cols, i + cols] : [])];
  return around.filter((n) => n >= 0 && n < suspects.length).map((n) => suspects[n]);
}

/** The card straight under (`step` 1) or over (-1) this one; `wide`: all of them that way. */
function column({ suspects, cols }: Board, i: number, step: 1 | -1, wide: boolean): Suspect[] {
  const found: Suspect[] = [];
  for (let n = i + step * cols; n >= 0 && n < suspects.length; n += step * cols) found.push(suspects[n]);
  return wide ? found : found.slice(0, 1);
}

function inRow({ suspects, cols }: Board, i: number, row: RowName): boolean {
  const last = Math.ceil(suspects.length / cols) - 1;
  const at = Math.floor(i / cols);
  if (row === "top") return at === 0;
  return row === "bottom" ? at === last : at > 0 && at < last;
}

function inCorner({ suspects, cols }: Board, i: number): boolean {
  return [0, cols - 1, suspects.length - cols, suspects.length - 1].includes(i);
}

export function fits(board: Board, i: number, clue: Clue, wide = false): boolean {
  const who = board.suspects[i];
  switch (clue.k) {
    case "has": return hasTrait(who, clue.a);
    case "not": return !hasTrait(who, clue.a);
    case "or": return hasTrait(who, clue.a) || hasTrait(who, clue.b);
    case "two": return clue.of.filter((trait) => hasTrait(who, trait)).length === 2;
    case "same": return neighbours(board, i, wide).some((other) => other[clue.f] === who[clue.f]);
    case "next": return neighbours(board, i, wide).some((other) => hasTrait(other, clue.a));
    case "above": return column(board, i, 1, wide).some((other) => hasTrait(other, clue.a));
    case "below": return column(board, i, -1, wide).some((other) => hasTrait(other, clue.a));
    case "row": return inRow(board, i, clue.v);
    case "corner": return inCorner(board, i) === clue.yes;
  }
}

/** Everyone who fits all the clues. */
export function solve(board: Board, clues: Clue[], wide = false): number[] {
  return board.suspects.map((_, i) => i).filter((i) => clues.every((clue) => fits(board, i, clue, wide)));
}

/** Leaving any clue out leaves more than one friend. */
export function everyClueNeeded(board: Board, clues: Clue[]): boolean {
  return clues.every((_, skip) => solve(board, clues.filter((__, i) => i !== skip)).length > 1);
}

/** One friend, the same one however the places are read, and no spare clue. */
export function isFair(board: Board, clues: Clue[], target: number): boolean {
  const only = (found: number[]) => found.length === 1 && found[0] === target;
  return only(solve(board, clues)) && only(solve(board, clues, true)) && everyClueNeeded(board, clues);
}
