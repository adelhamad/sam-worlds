// Checkers Club — the opening demo of a lesson ("Meet the Checkers") as DATA:
// what Pogo says, the demo board and what to play. The screen that plays it is
// modules/tour/checkers/CheckersMeet.tsx; the words live in strings/checkers.ts.
import type { Board, CheckersIntroKey, Checker, Step } from "../../engine/checkers/types";
import { CHECKERS } from "../../strings/checkers";

export interface CheckersIntro {
  /** Pogo's line. */
  title: string;
  /** 2–3 rule lines, ≤ 8 simple words each. */
  lines: string[];
  board: Board;
  /** Steps played on a loop (a chain of jumps is several steps). */
  script: Step[];
  /** Free play follows "if you can jump, you must jump". */
  mustJump: boolean;
  /** Crown a checker that reaches the top row (off in the first demo: kings come later). */
  crown: boolean;
}

const T = CHECKERS.meet.intro;
const SIZE = 6;

// 6 × 6 boards: square = row * 6 + col, row 0 at the top. Dark squares have row + col odd.
const sq = (row: number, col: number) => row * SIZE + col;
const me = (row: number, col: number, kind: Checker["kind"] = "M"): Checker => ({ kind, side: "w", sq: sq(row, col) });
const them = (row: number, col: number): Checker => ({ kind: "M", side: "b", sq: sq(row, col) });
const board = (...pieces: Checker[]): Board => ({ size: SIZE, pieces });
const step = (fr: number, fc: number, tr: number, tc: number): Step => ({ from: sq(fr, fc), to: sq(tr, tc) });

export const CHECKERS_INTROS: Record<CheckersIntroKey, CheckersIntro> = {
  // A checker zig-zags up the board, one slanted step at a time.
  board: {
    ...T.board, board: board(me(5, 2)), mustJump: false, crown: false,
    script: [step(5, 2, 4, 1), step(4, 1, 3, 2), step(3, 2, 2, 3), step(2, 3, 1, 4)],
  },
  // Hop over the other checker onto the empty square behind it.
  jump: {
    ...T.jump, board: board(me(4, 1), them(3, 2), them(2, 5)), mustJump: false, crown: false,
    script: [step(4, 1, 2, 3)],
  },
  // One move, two jumps.
  double: {
    ...T.double, board: board(me(5, 0), them(4, 1), them(2, 3)), mustJump: false, crown: false,
    script: [step(5, 0, 3, 2), step(3, 2, 1, 4)],
  },
  // A step onto the far row: crowned!
  crown: {
    ...T.crown, board: board(me(2, 3)), mustJump: false, crown: true,
    script: [step(2, 3, 1, 2), step(1, 2, 0, 1)],
  },
  // A king walks forward and then back down.
  king: {
    ...T.king, board: board(me(3, 2, "K"), them(4, 3)), mustJump: false, crown: true,
    script: [step(3, 2, 2, 1), step(2, 1, 3, 0), step(3, 0, 2, 1), step(2, 1, 3, 2), step(3, 2, 5, 4)],
  },
  // Two of yours: the one that can jump goes.
  must: {
    ...T.must, board: board(me(5, 0), me(5, 4), them(4, 1), them(1, 4)), mustJump: true, crown: false,
    script: [step(5, 0, 3, 2)],
  },
};
