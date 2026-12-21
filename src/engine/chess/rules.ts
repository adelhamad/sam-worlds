// Chess rules on a square mini-board. Pure and small: movement, attacks,
// check and checkmate, plus the special moves of the "Special Moves" unit.
// Castling and en passant only exist on boards that say so (Position.castle /
// Position.ep), so every other puzzle plays exactly as before; a pawn that
// reaches the far row becomes a queen unless the move names another piece.
import type { Move, Piece, PieceType, Position, PromoType, Side } from "./types";

type Step = readonly [number, number];

const STRAIGHT: Step[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DIAGONAL: Step[] = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const AROUND: Step[] = [...STRAIGHT, ...DIAGONAL];
const JUMPS: Step[] = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];

const SLIDES: Partial<Record<PieceType, Step[]>> = { R: STRAIGHT, B: DIAGONAL, Q: AROUND };
const HOPS: Partial<Record<PieceType, Step[]>> = { K: AROUND, N: JUMPS };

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

/** True for a light square (bottom-left corner is dark, as on a real board). */
export function isLightSquare(sq: number, size: number): boolean {
  return (colOf(sq, size) + (size - 1 - rowOf(sq, size))) % 2 === 1;
}

export function pieceAt(pos: Position, sq: number): Piece | undefined {
  return pos.pieces.find((piece) => piece.sq === sq);
}

export function other(side: Side): Side {
  return side === "w" ? "b" : "w";
}

/** Row direction a pawn of this side walks in (White goes up the screen). */
function pawnStep(side: Side): number {
  return side === "w" ? -1 : 1;
}

function pawnHomeRow(side: Side, size: number): number {
  return side === "w" ? size - 2 : 1;
}

function slide(pos: Position, piece: Piece, steps: Step[]): number[] {
  const out: number[] = [];
  for (const [dr, dc] of steps) {
    let row = rowOf(piece.sq, pos.size) + dr;
    let col = colOf(piece.sq, pos.size) + dc;
    let sq = squareAt(row, col, pos.size);
    while (sq !== null) {
      out.push(sq);
      if (pieceAt(pos, sq)) break; // the first piece in the way ends the ray
      row += dr;
      col += dc;
      sq = squareAt(row, col, pos.size);
    }
  }
  return out;
}

function hop(pos: Position, piece: Piece, steps: Step[]): number[] {
  const row = rowOf(piece.sq, pos.size);
  const col = colOf(piece.sq, pos.size);
  return steps
    .map(([dr, dc]) => squareAt(row + dr, col + dc, pos.size))
    .filter((sq): sq is number => sq !== null);
}

function pawnDiagonals(pos: Position, piece: Piece): number[] {
  const row = rowOf(piece.sq, pos.size) + pawnStep(piece.side);
  const col = colOf(piece.sq, pos.size);
  return [squareAt(row, col - 1, pos.size), squareAt(row, col + 1, pos.size)].filter((sq): sq is number => sq !== null);
}

/** Every square this piece attacks — including ones holding its own pieces. */
export function attacks(pos: Position, piece: Piece): number[] {
  if (piece.type === "P") return pawnDiagonals(pos, piece);
  const slides = SLIDES[piece.type];
  return slides ? slide(pos, piece, slides) : hop(pos, piece, HOPS[piece.type] ?? []);
}

function pawnMoves(pos: Position, piece: Piece): number[] {
  const out: number[] = [];
  const step = pawnStep(piece.side);
  const row = rowOf(piece.sq, pos.size);
  const col = colOf(piece.sq, pos.size);
  const one = squareAt(row + step, col, pos.size);
  if (one !== null && !pieceAt(pos, one)) {
    out.push(one);
    const two = squareAt(row + 2 * step, col, pos.size);
    if (row === pawnHomeRow(piece.side, pos.size) && two !== null && !pieceAt(pos, two)) out.push(two);
  }
  for (const sq of pawnDiagonals(pos, piece)) {
    const target = pieceAt(pos, sq);
    if ((target && target.side !== piece.side) || passantVictim(pos, piece, sq) !== null) out.push(sq);
  }
  return out;
}

/** The enemy pawn a pawn takes by stepping diagonally onto the en passant square, or null. */
function passantVictim(pos: Position, pawn: Piece, to: number): number | null {
  if (pos.ep !== to || pawn.type !== "P" || pieceAt(pos, to)) return null;
  const victim = to - pawnStep(pawn.side) * pos.size;
  const target = pieceAt(pos, victim);
  return target?.type === "P" && target.side !== pawn.side ? victim : null;
}

/** The square whose piece a move takes (en passant takes beside, not on, the landing square), or null. */
export function capturedSquare(pos: Position, move: Move): number | null {
  const mover = pieceAt(pos, move.from);
  if (!mover) return null;
  const target = pieceAt(pos, move.to);
  if (target) return target.side === mover.side ? null : move.to;
  return passantVictim(pos, mover, move.to);
}

function backRow(side: Side, size: number): number {
  return side === "w" ? size - 1 : 0;
}

/** A rook the king may castle with, as seen from the king. */
interface CastleRook {
  rook: number;
  /** -1 toward the left, +1 toward the right. */
  dir: number;
}

function castleRooks(pos: Position, king: Piece): CastleRook[] {
  if (!pos.castle?.length || king.type !== "K" || rowOf(king.sq, pos.size) !== backRow(king.side, pos.size)) return [];
  return pos.castle.flatMap((rook) => {
    const piece = pieceAt(pos, rook);
    const gap = colOf(rook, pos.size) - colOf(king.sq, pos.size);
    const sameRow = rowOf(rook, pos.size) === rowOf(king.sq, pos.size);
    return piece?.type === "R" && piece.side === king.side && sameRow && Math.abs(gap) >= 3 ? [{ rook, dir: Math.sign(gap) }] : [];
  });
}

/**
 * Where the king lands by castling: two squares toward a rook that may still
 * castle, when every square between them is empty, the king is not in check
 * and neither the square he crosses nor the one he lands on is attacked.
 */
export function castleMoves(pos: Position, king: Piece): number[] {
  const rooks = castleRooks(pos, king);
  if (!rooks.length || inCheck(pos, king.side)) return [];
  const enemy = other(king.side);
  return rooks.flatMap(({ rook, dir }) => {
    const between = Array.from({ length: Math.abs(rook - king.sq) - 1 }, (_, i) => king.sq + dir * (i + 1));
    const cross = king.sq + dir;
    const land = king.sq + 2 * dir;
    const clear = between.every((sq) => !pieceAt(pos, sq));
    return clear && !isAttacked(pos, cross, enemy) && !isAttacked(pos, land, enemy) ? [land] : [];
  });
}

/** The rook's half of a castling move ({from, to}), or null when the move is not castling. */
export function castleRookMove(pos: Position, move: Move): Move | null {
  const king = pieceAt(pos, move.from);
  if (!king || king.type !== "K" || rowOf(move.to, pos.size) !== rowOf(move.from, pos.size)) return null;
  const step = move.to - move.from;
  if (Math.abs(step) !== 2) return null;
  const dir = Math.sign(step);
  const found = castleRooks(pos, king).find((entry) => entry.dir === dir);
  return found ? { from: found.rook, to: move.from + dir } : null;
}

/** Where the piece may go if king safety is ignored. */
export function pseudoMoves(pos: Position, piece: Piece): number[] {
  if (piece.type === "P") return pawnMoves(pos, piece);
  return attacks(pos, piece).filter((sq) => pieceAt(pos, sq)?.side !== piece.side);
}

export function isAttacked(pos: Position, sq: number, by: Side): boolean {
  return pos.pieces.some((piece) => piece.side === by && attacks(pos, piece).includes(sq));
}

/** The pieces of `by` that attack the square. */
export function attackersOf(pos: Position, sq: number, by: Side): Piece[] {
  return pos.pieces.filter((piece) => piece.side === by && attacks(pos, piece).includes(sq));
}

export function kingSquare(pos: Position, side: Side): number | null {
  return pos.pieces.find((piece) => piece.side === side && piece.type === "K")?.sq ?? null;
}

/** False when the side has no king on the board (movement drills). */
export function inCheck(pos: Position, side: Side): boolean {
  const king = kingSquare(pos, side);
  return king !== null && isAttacked(pos, king, other(side));
}

const PROMOS: PromoType[] = ["Q", "R", "B", "N"];

/** True when this move takes a pawn to its far row. */
export function isPromotion(pos: Position, move: Move): boolean {
  const mover = pieceAt(pos, move.from);
  return mover?.type === "P" && rowOf(move.to, pos.size) === backRow(other(mover.side), pos.size);
}

/** Castling rights after a move: a king that moves gives up both, a rook that moves or is taken gives up its own. */
function rightsAfter(pos: Position, mover: Piece, move: Move, taken: number | null): number[] | undefined {
  if (!pos.castle) return undefined;
  return pos.castle.filter((sq) => {
    if (sq === move.from || sq === taken) return false;
    return !(mover.type === "K" && pieceAt(pos, sq)?.side === mover.side);
  });
}

/** A two-square pawn step past an enemy pawn opens en passant for one move. */
function passantAfter(pos: Position, mover: Piece, move: Move): number | null {
  if (mover.type !== "P" || Math.abs(rowOf(move.to, pos.size) - rowOf(move.from, pos.size)) !== 2) return null;
  const row = rowOf(move.to, pos.size);
  const col = colOf(move.to, pos.size);
  const beside = [squareAt(row, col - 1, pos.size), squareAt(row, col + 1, pos.size)];
  const catcher = beside.some((sq) => {
    const piece = sq === null ? undefined : pieceAt(pos, sq);
    return piece?.type === "P" && piece.side !== mover.side;
  });
  return catcher ? (move.from + move.to) / 2 : null;
}

/**
 * The position after a move: captures what stands on `to` (or the pawn taken
 * en passant), moves the rook when the king castles, and turns a pawn on the
 * far row into `move.promo` (a queen by default).
 */
export function movePiece(pos: Position, move: Move): Position {
  const mover = pieceAt(pos, move.from);
  if (!mover) return pos;
  const promo = move.promo && PROMOS.includes(move.promo) ? move.promo : "Q";
  const moved: Piece = { ...mover, sq: move.to, type: isPromotion(pos, move) ? promo : mover.type };
  const taken = capturedSquare(pos, move);
  const rook = castleRookMove(pos, move);
  const pieces = pos.pieces
    .filter((piece) => piece.sq !== move.from && piece.sq !== move.to && piece.sq !== taken)
    .map((piece) => (rook && piece.sq === rook.from ? { ...piece, sq: rook.to } : piece));
  const next: Position = { size: pos.size, pieces: pieces.concat(moved) };
  const castle = rightsAfter(pos, mover, move, taken);
  if (castle) next.castle = castle;
  const ep = passantAfter(pos, mover, move);
  if (ep !== null) next.ep = ep;
  return next;
}

/** Real chess moves: pseudo moves that do not leave the mover's own king attacked (plus castling). */
export function legalMoves(pos: Position, piece: Piece): number[] {
  const moves = pseudoMoves(pos, piece).filter((to) => !inCheck(movePiece(pos, { from: piece.sq, to }), piece.side));
  return piece.type === "K" ? moves.concat(castleMoves(pos, piece)) : moves;
}

export function allLegalMoves(pos: Position, side: Side): Move[] {
  return pos.pieces
    .filter((piece) => piece.side === side)
    .flatMap((piece) => legalMoves(pos, piece).map((to) => ({ from: piece.sq, to })));
}

/** `side` is to move, in check, and has no way out. */
export function isCheckmate(pos: Position, side: Side): boolean {
  return inCheck(pos, side) && allLegalMoves(pos, side).length === 0;
}

/** `side` is to move, NOT in check, and has no legal move. */
export function isStalemate(pos: Position, side: Side): boolean {
  return !inCheck(pos, side) && allLegalMoves(pos, side).length === 0;
}

/** A playable diagram: kings (if any) apart, no pawn on an end row, Black not already in check. */
export function isSanePosition(pos: Position): boolean {
  const squares = new Set(pos.pieces.map((piece) => piece.sq));
  if (squares.size !== pos.pieces.length) return false;
  const lastRows = [0, pos.size - 1];
  if (pos.pieces.some((piece) => piece.type === "P" && lastRows.includes(rowOf(piece.sq, pos.size)))) return false;
  for (const side of ["w", "b"] as const) {
    if (pos.pieces.filter((piece) => piece.side === side && piece.type === "K").length > 1) return false;
  }
  return !inCheck(pos, "b");
}
