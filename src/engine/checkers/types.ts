// Checkers Club — CONTRACT shared by the puzzle planner (engine), the checkers
// widgets (UI) and the lesson screen. Every checkers question is a normal
// engine `Question` with `inputMode: "tour"` (the lesson-player mode),
// `repeatable: true` and one of the payloads below; the store judges it with
// plain `typed === question.answer`, using the serialisers in ./judge.ts.
import type { Question } from "../generators/types";

/** M = a plain checker ("man"), K = a crowned king. */
export type CheckerKind = "M" | "K";
/** w = the child's checkers (they start at the bottom and move UP), b = the other side. */
export type Side = "w" | "b";

export interface Checker {
  kind: CheckerKind;
  side: Side;
  /** Square index = row * size + col. Row 0 is the TOP (the far row, where white is crowned). */
  sq: number;
}

/** A square board (always 6 wide: every square stays a comfortable tap target). Only dark squares are used. */
export interface Board {
  size: number;
  pieces: Checker[];
}

/** One hop of one checker: a step (one square) or a jump (two squares, over an enemy). */
export interface Step {
  from: number;
  to: number;
}

export type CheckersKind = "checkers-spot" | "checkers-mission";

/** What a lesson may ask. The planner maps each task to a kind. */
export type CheckersTask =
  | "spot-steps" // tap every square the checker can step to
  | "spot-jumps" // tap every enemy checker it can jump
  | "spot-movers" // tap every one of your checkers that can jump
  | "stars" // collect all stars within the move budget
  | "capture" // jump every enemy checker within the move budget
  | "double" // jump every enemy checker in ONE move (a chain of jumps)
  | "crown" // reach the far row (be crowned) within the move budget
  | "clear"; // several of your checkers clear the board, "you must jump" on

/** What the lesson's opening demo teaches (content/checkers/intros.ts). */
export type CheckersIntroKey = "board" | "jump" | "double" | "crown" | "king" | "must";

/** Stage params for a checkers lesson (StageDef.params). */
export interface CheckersParams {
  /** Checker kinds this lesson centres on. */
  pieces: CheckerKind[];
  tasks: CheckersTask[];
  /** The child knows jumping (enemy checkers may stand on the board). */
  jumps: boolean;
  /** The child knows chains of jumps (a mission may need two jumps in one move). */
  chains: boolean;
  /** "If you can jump, you must jump" applies to every mission of the lesson. */
  mustJump: boolean;
  /** Opening demo shown before the first question of a fresh session. */
  intro?: CheckersIntroKey;
}

interface CheckersBase {
  tour: CheckersKind;
  /** The task this question came from (a replacement keeps the same task). */
  task: CheckersTask;
  /** The checker kind the question is mainly about. */
  piece: CheckerKind;
  /** Few possible answers: demand a second correct answer after a miss. */
  guessable?: boolean;
}

/** Tap a set of squares, then CHECK. answer = spotAnswer(squares). */
export interface SpotPayload extends CheckersBase {
  tour: "checkers-spot";
  ask: "steps" | "jumps" | "movers";
  board: Board;
  /** Square of the checker the question is about (null for "movers": it is about all of yours). */
  focus: number | null;
}

export type MissionGoal = "stars" | "capture" | "crown";

/**
 * Move your checkers to reach a goal within `budget` moves. The other side
 * never moves. A move is one step, or a jump followed by every further jump
 * the same checker can make (it must keep jumping; being crowned ends the move).
 * Self-submitting: the widget reports missionVerdict(payload, steps) the moment
 * the goal is reached or the moves run out. answer = MISSION_DONE.
 */
export interface MissionPayload extends CheckersBase {
  tour: "checkers-mission";
  goal: MissionGoal;
  board: Board;
  /** Squares holding a star to collect (goal "stars"); otherwise empty. */
  stars: number[];
  /** Squares of the enemy checkers that must be jumped (goal "capture"); otherwise empty. */
  targets: number[];
  /** "If you can jump, you must jump." */
  mustJump: boolean;
  /** Moves allowed — always the fewest that can do it. */
  budget: number;
  /** One shortest solution, one list of steps per move, for the teach card. */
  solution: Step[][];
}

export type CheckersPayload = SpotPayload | MissionPayload;

/** Narrow a generic question to its checkers payload (null for everything else). */
export function checkersPayload(q: Question | null | undefined): CheckersPayload | null {
  const p = q?.payload as { tour?: unknown } | undefined;
  return q?.inputMode === "tour" && typeof p?.tour === "string" && p.tour.startsWith("checkers-")
    ? (q.payload as unknown as CheckersPayload)
    : null;
}
