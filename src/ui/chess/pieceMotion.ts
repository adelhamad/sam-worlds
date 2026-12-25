// How each chess piece travels: sliders glide, the knight hops in its L (two
// squares, a corner, one square — the same L the solution arrows draw), and a
// castling rook hops over its king. The playing is boardMotion.ts's job.
import type { Piece } from "../../engine/chess/types";
import { useBoardMotion, type BoardMotion, type MovePlan, type Placed } from "./boardMotion";

export interface PlacedPiece {
  key: string;
  piece: Piece;
}

const HOP_MS = 430;

function plan(size: number, was: Placed, now: Placed, forms: string[]): MovePlan {
  const rows = Math.abs(Math.floor(now.sq / size) - Math.floor(was.sq / size));
  const cols = Math.abs((now.sq % size) - (was.sq % size));
  if (was.form === "N") {
    const corner = rows > cols
      ? Math.floor(now.sq / size) * size + (was.sq % size)
      : Math.floor(was.sq / size) * size + (now.sq % size);
    return { path: [was.sq, corner, now.sq], ms: HOP_MS, hop: true, hoof: true };
  }
  if (now.form === "R" && forms.includes("K")) return { path: [was.sq, now.sq], ms: HOP_MS, hop: true };
  return { path: [was.sq, now.sq], ms: Math.min(400, 230 + Math.max(rows, cols) * 45), hop: false };
}

/** `wobble.n` changes to shake the piece on `wobble.sq`. */
export function usePieceMotion(placed: PlacedPiece[], size: number, wobble: { sq: number; n: number } | null): BoardMotion {
  const flat = placed.map(({ key, piece }): Placed => ({ key, sq: piece.sq, form: piece.type }));
  return useBoardMotion(flat, size, wobble, (was, now, forms) => plan(size, was, now, forms));
}
