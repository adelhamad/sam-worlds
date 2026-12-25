// What a mission board should SHOW for a given state — pure, so the widget and
// the teach card's replay light the board the same way.
import type { MissionState } from "../../../engine/checkers/judge";
import { crownRow, pieceAt } from "../../../engine/checkers/rules";
import type { Board, MissionPayload } from "../../../engine/checkers/types";
import type { SquareTint } from "../../../ui/checkers/boardTypes";

/** The far row glows while a crown is the goal; the last step's start square is lit. */
export function missionTints(payload: Pick<MissionPayload, "goal">, state: MissionState, from: number | null): Record<number, SquareTint> {
  const tints: Record<number, SquareTint> = {};
  const { board } = state;
  if (from !== null) tints[from] = "trail";
  if (payload.goal === "crown" && !state.won) {
    const row = crownRow("w", board.size);
    for (let col = 0; col < board.size; col++) {
      const sq = row * board.size + col;
      if (!pieceAt(board, sq)) tints[sq] = "goal";
    }
  }
  return tints;
}

/** There are checkers to jump, so the board needs its tray. */
export function hasRivals(board: Board): boolean {
  return board.pieces.some((piece) => piece.side === "b");
}
