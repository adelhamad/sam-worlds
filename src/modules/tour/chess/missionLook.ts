// What a mission board should SHOW for a given state — pure, so the widget,
// the teach card's replay and the demos all light the board the same way.
import type { MissionState } from "../../../engine/chess/judge";
import { attackersOf, inCheck, kingSquare, pieceAt, pseudoMoves, isAttacked } from "../../../engine/chess/rules";
import type { MissionGoal, Move, Position, Side } from "../../../engine/chess/types";
import { lineBetween, type BoardArrow, type MarkTone, type SquareTint } from "../../../ui/chess/boardTypes";

export interface MissionLook {
  tints: Record<number, SquareTint>;
  /** Pieces to ring: capture targets, or the king to attack. */
  targets: number[];
  /** The two-square pawn jump that can be answered en passant right now. */
  arrows: BoardArrow[];
  /** The checkmated king, who topples over. */
  fallen: number | null;
}

/** An arrow along the pawn jump that opened en passant (none when there is no such jump). */
export function jumpArrows(position: Position): BoardArrow[] {
  const { ep, size } = position;
  if (ep === undefined) return [];
  const down = pieceAt(position, ep + size);
  if (down?.type === "P" && down.side === "b") return [{ from: ep - size, to: ep + size }];
  const up = pieceAt(position, ep - size);
  return up?.type === "P" && up.side === "w" ? [{ from: ep + size, to: ep - size }] : [];
}

/** The squares on each attacker's line to the king of `side` (empty for knights and neighbours). */
export function fireLines(position: Position, side: Side): number[] {
  const king = kingSquare(position, side);
  if (king === null) return [];
  return attackersOf(position, king, side === "w" ? "b" : "w").flatMap((piece) => lineBetween(piece.sq, king, position.size));
}

/** "Cannot step here" crosses on every square next to a checked king that is covered. */
export function trappedMarks(position: Position, side: Side): Record<number, MarkTone> {
  const marks: Record<number, MarkTone> = {};
  const king = kingSquare(position, side);
  const piece = king === null ? undefined : pieceAt(position, king);
  if (!piece || !inCheck(position, side)) return marks;
  const rest: Position = { size: position.size, pieces: position.pieces.filter((other) => other !== piece) };
  for (const sq of pseudoMoves(position, piece)) {
    if (isAttacked(rest, sq, side === "w" ? "b" : "w")) marks[sq] = "no";
  }
  return marks;
}

function fallenKing(goal: MissionGoal, state: MissionState): number | null {
  return goal === "mate" && state.won ? kingSquare(state.position, "b") : null;
}

export function missionLook(goal: MissionGoal, state: MissionState, last: Move | null): MissionLook {
  const { position } = state;
  const tints: Record<number, SquareTint> = {};
  let targets = state.targetsLeft;
  if (last) tints[last.from] = "trail";
  // Only the en passant lesson points at Black's jump (other boards never open one that matters).
  const arrows = goal === "en-passant" ? jumpArrows(position) : [];

  if ((goal === "promote" || goal === "promote-pick") && !state.won) {
    for (let col = 0; col < position.size; col++) if (!pieceAt(position, col)) tints[col] = "goal";
  }
  if (goal === "check" || goal === "mate" || goal === "promote-pick") {
    const king = kingSquare(position, "b");
    if (king !== null && state.won) {
      for (const sq of fireLines(position, "b")) tints[sq] = "hit";
      tints[king] = "danger";
    } else if (king !== null) {
      targets = [king];
    }
  }
  if (goal === "escape") {
    const king = kingSquare(position, "w");
    if (king !== null && inCheck(position, "w")) {
      for (const sq of fireLines(position, "w")) tints[sq] = "fire";
      tints[king] = "danger";
    }
  }
  return { tints, targets, arrows, fallen: fallenKing(goal, state) };
}
