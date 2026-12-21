// Checkers rules (English draughts, simplified for a young child) on a small
// square board. Pure and small: checkers live on the dark squares, a plain
// checker steps one square diagonally FORWARD, a jump hops over an enemy
// checker onto the empty square behind it (and removes it), and a checker that
// reaches the far row is crowned a king, who steps and jumps both ways.
import type { Board, Checker, Side, Step } from "./types";

type Dir = readonly [number, number];

const FORWARD_W: Dir[] = [[-1, -1], [-1, 1]];
const FORWARD_B: Dir[] = [[1, -1], [1, 1]];
const ALL_WAYS: Dir[] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

export function rowOf(sq: number, size: number): number {
  return Math.floor(sq / size);
}

export function colOf(sq: number, size: number): number {
  return sq % size;
}

export function squareAt(row: number, col: number, size: number): number | null {
  return row >= 0 && col >= 0 && row < size && col < size ? row * size + col : null;
}

/** "a1"-style name; rank 1 is the bottom row. */
export function squareName(sq: number, size: number): string {
  return `${String.fromCharCode(97 + colOf(sq, size))}${size - rowOf(sq, size)}`;
}

/** The playable squares. The bottom-left corner is dark, as on a real board. */
export function isDarkSquare(sq: number, size: number): boolean {
  return (colOf(sq, size) + (size - 1 - rowOf(sq, size))) % 2 === 0;
}

export function darkSquares(size: number): number[] {
  return Array.from({ length: size * size }, (_, sq) => sq).filter((sq) => isDarkSquare(sq, size));
}

export function pieceAt(board: Board, sq: number): Checker | undefined {
  return board.pieces.find((piece) => piece.sq === sq);
}

/** The row where a checker of this side is crowned. */
export function crownRow(side: Side, size: number): number {
  return side === "w" ? 0 : size - 1;
}

/** The ways a checker may go: forward only, or every way for a king. */
export function directions(piece: Checker): Dir[] {
  if (piece.kind === "K") return ALL_WAYS;
  return piece.side === "w" ? FORWARD_W : FORWARD_B;
}

/** Empty squares one diagonal step away, in the ways the checker may go. */
export function stepsOf(board: Board, piece: Checker): number[] {
  const row = rowOf(piece.sq, board.size);
  const col = colOf(piece.sq, board.size);
  return directions(piece)
    .map(([dr, dc]) => squareAt(row + dr, col + dc, board.size))
    .filter((sq): sq is number => sq !== null && !pieceAt(board, sq));
}

export interface Jump {
  /** The enemy checker hopped over. */
  over: number;
  /** The empty square the checker lands on. */
  to: number;
}

/** Every jump the checker can make right now. */
export function jumpsOf(board: Board, piece: Checker): Jump[] {
  const row = rowOf(piece.sq, board.size);
  const col = colOf(piece.sq, board.size);
  const out: Jump[] = [];
  for (const [dr, dc] of directions(piece)) {
    const over = squareAt(row + dr, col + dc, board.size);
    const to = squareAt(row + 2 * dr, col + 2 * dc, board.size);
    if (over === null || to === null) continue;
    const victim = pieceAt(board, over);
    if (victim && victim.side !== piece.side && !pieceAt(board, to)) out.push({ over, to });
  }
  return out;
}

/** The pieces of `side` that can jump right now. */
export function jumpers(board: Board, side: Side): Checker[] {
  return board.pieces.filter((piece) => piece.side === side && jumpsOf(board, piece).length > 0);
}

/** A step moves one row, a jump two. */
export function isJump(step: Step, size: number): boolean {
  return Math.abs(rowOf(step.to, size) - rowOf(step.from, size)) === 2;
}

/** The square jumped over (null for a plain step). */
export function jumpedSquare(step: Step, size: number): number | null {
  if (!isJump(step, size)) return null;
  const row = (rowOf(step.from, size) + rowOf(step.to, size)) / 2;
  const col = (colOf(step.from, size) + colOf(step.to, size)) / 2;
  return squareAt(row, col, size);
}

/**
 * The board after one step or jump: a jumped checker is removed; a plain
 * checker landing on its far row is crowned (unless `crown` is false — the
 * first demo shows moving before kings are taught).
 */
export function applyStep(board: Board, step: Step, crown = true): Board {
  const mover = pieceAt(board, step.from);
  if (!mover) return board;
  const gone = jumpedSquare(step, board.size);
  const crowned = crown && mover.kind === "M" && rowOf(step.to, board.size) === crownRow(mover.side, board.size);
  const moved: Checker = { ...mover, sq: step.to, kind: crowned ? "K" : mover.kind };
  return {
    size: board.size,
    pieces: board.pieces.filter((piece) => piece.sq !== step.from && piece.sq !== gone).concat(moved),
  };
}

/** A playable diagram: dark squares only, no two checkers on one square, no plain checker on its own crown row. */
export function isSaneBoard(board: Board): boolean {
  const squares = new Set(board.pieces.map((piece) => piece.sq));
  if (squares.size !== board.pieces.length) return false;
  return board.pieces.every((piece) =>
    piece.sq >= 0 && piece.sq < board.size * board.size && isDarkSquare(piece.sq, board.size) &&
    !(piece.kind === "M" && rowOf(piece.sq, board.size) === crownRow(piece.side, board.size)),
  );
}
