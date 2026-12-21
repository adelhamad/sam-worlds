// Types and small pure helpers for <CheckersBoard> (kept out of the .tsx so the
// component file exports components only).
import { jumpedSquare } from "../../engine/checkers/rules";
import type { Board, CheckerKind, Side, Step } from "../../engine/checkers/types";

/**
 * How a marked square is drawn:
 * plain = the child's own pick · good = picked and right · missed = right but
 * not picked · extra = picked but not right.
 */
export type MarkTone = "plain" | "good" | "missed" | "extra";

/** A wash over a square: trail = where the last step started · goal = the far row · hit = a golden flash. */
export type SquareTint = "trail" | "goal" | "hit";

/** A numbered arrow from square to square (a solution). */
export interface BoardArrow {
  from: number;
  to: number;
  label?: string;
}

/** A one-shot effect on a square. Give each a fresh `id`; it plays once. */
export interface BoardBurst {
  id: number;
  sq: number;
  /** puff = a jumped checker pops away · sparkle = a star collected · crown = crowned a king. */
  kind: "puff" | "sparkle" | "crown";
  /** The jumped checker (puff): drawn shrinking away. */
  piece?: { kind: CheckerKind; side: Side };
}

/** Square → a stable identity, so a checker slides when it moves instead of teleporting. */
export type PieceKeys = Record<number, string>;

export function startKeys(board: Board, prefix = "p"): PieceKeys {
  const keys: PieceKeys = {};
  board.pieces.forEach((piece, index) => {
    keys[piece.sq] = `${prefix}${index}`;
  });
  return keys;
}

/** The keys after a step: the mover keeps its key, a jumped checker is gone. */
export function moveKeys(keys: PieceKeys, step: Step, size: number): PieceKeys {
  const next: PieceKeys = { ...keys };
  const mover = next[step.from];
  const gone = jumpedSquare(step, size);
  delete next[step.from];
  if (gone !== null) delete next[gone];
  if (mover) next[step.to] = mover;
  return next;
}
