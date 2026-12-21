// Canonical answers for Checkers Club. The planner uses these to set
// `question.answer`; the widgets use the SAME helpers to serialise what the
// child did, so the shared answer engine judges with plain equality. A mission
// has many right move orders, so its verdict is computed here (pure), never in
// a component.
import { applyStep, crownRow, jumpedSquare, jumpers, jumpsOf, pieceAt, rowOf, stepsOf } from "./rules";
import type { Board, Checker, MissionPayload, SpotPayload, Step } from "./types";

/** What a finished mission reports — `question.answer` of every mission. */
export const MISSION_DONE = "goal";

// ---------- spot ----------

/** The squares the child marked, order-independent. */
export function spotAnswer(squares: number[]): string {
  return [...new Set(squares)].sort((a, b) => a - b).join(",");
}

/** The right squares for a spot question (used by the planner and the teach card). */
export function spotSolution(payload: Pick<SpotPayload, "ask" | "board" | "focus">): number[] {
  const { board, focus } = payload;
  if (payload.ask === "movers") return jumpers(board, "w").map((piece) => piece.sq);
  const piece = focus === null ? undefined : pieceAt(board, focus);
  if (!piece) return [];
  if (payload.ask === "jumps") return jumpsOf(board, piece).map((jump) => jump.over);
  return stepsOf(board, piece);
}

// ---------- mission ----------

export interface MissionState {
  board: Board;
  starsLeft: number[];
  targetsLeft: number[];
  /** Moves started so far (a chain of jumps is one move). */
  used: number;
  /** Square of the checker in the middle of a chain of jumps: it must jump again. */
  chain: number | null;
  won: boolean;
}

export function missionStart(payload: MissionPayload): MissionState {
  return {
    board: payload.board, starsLeft: [...payload.stars], targetsLeft: [...payload.targets], used: 0, chain: null, won: false,
  };
}

/** The child can still move: the goal is not reached, and moves remain or a chain is going on. */
export function missionOpen(payload: MissionPayload, state: MissionState): boolean {
  return !state.won && (state.chain !== null || state.used < payload.budget);
}

/** Where the checker on `from` may go right now. */
export function missionDestinations(payload: MissionPayload, state: MissionState, from: number): number[] {
  const piece = pieceAt(state.board, from);
  if (!piece || piece.side !== "w" || !missionOpen(payload, state)) return [];
  const jumps = jumpsOf(state.board, piece).map((jump) => jump.to);
  if (state.chain !== null) return from === state.chain ? jumps : [];
  if (payload.mustJump && jumpers(state.board, "w").length > 0) return jumps;
  return [...stepsOf(state.board, piece), ...jumps];
}

/** Your checkers that can be picked up right now. */
export function missionMovers(payload: MissionPayload, state: MissionState): Checker[] {
  return state.board.pieces.filter((piece) => piece.side === "w" && missionDestinations(payload, state, piece.sq).length > 0);
}

function goalReached(payload: MissionPayload, next: MissionState, crowned: boolean): boolean {
  if (payload.goal === "stars") return next.starsLeft.length === 0;
  if (payload.goal === "capture") return next.targetsLeft.length === 0;
  return crowned;
}

/** Apply one step or jump. Anything not allowed leaves the state untouched. */
export function missionApply(payload: MissionPayload, state: MissionState, step: Step): MissionState {
  const mover = pieceAt(state.board, step.from);
  if (!mover || !missionDestinations(payload, state, step.from).includes(step.to)) return state;
  const size = state.board.size;
  const board = applyStep(state.board, step);
  const gone = jumpedSquare(step, size);
  const crowned = mover.kind === "M" && rowOf(step.to, size) === crownRow("w", size);
  const landed = pieceAt(board, step.to);
  // After a jump the same checker must keep jumping — unless it was just crowned.
  const more = gone !== null && !crowned && landed !== undefined && jumpsOf(board, landed).length > 0;
  const next: MissionState = {
    board,
    starsLeft: state.starsLeft.filter((sq) => sq !== step.to),
    targetsLeft: state.targetsLeft.filter((sq) => sq !== gone),
    used: state.chain === null ? state.used + 1 : state.used,
    chain: more ? step.to : null,
    won: false,
  };
  const won = goalReached(payload, next, crowned);
  return { ...next, won, chain: won ? null : next.chain };
}

/** Replay the child's steps: MISSION_DONE when the goal was reached in budget. */
export function missionVerdict(payload: MissionPayload, steps: Step[]): string {
  let state = missionStart(payload);
  for (const step of steps) state = missionApply(payload, state, step);
  if (state.won) return MISSION_DONE;
  const trail = steps.map((step) => [step.from, step.to].join("-")).join(" ");
  return `miss:${trail}`;
}
