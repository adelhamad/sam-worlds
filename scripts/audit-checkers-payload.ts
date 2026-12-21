// Per-question invariants for Checkers Club puzzles (used by audit-checkers.ts).
// Spot answers are recomputed straight from the rules; missions are replayed
// move by move through the judge and their budget is proven minimal.
import { MISSION_DONE, missionApply, missionStart, missionVerdict, spotAnswer } from "../src/engine/checkers/judge";
import { isDarkSquare, isSaneBoard, jumpsOf, pieceAt, rowOf, stepsOf } from "../src/engine/checkers/rules";
import { makeSpec } from "../src/engine/checkers/puzzles";
import { solveMission } from "../src/engine/checkers/solver";
import {
  checkersPayload, type Board, type CheckersParams, type CheckersPayload, type MissionPayload, type SpotPayload,
} from "../src/engine/checkers/types";
import type { Question } from "../src/engine/generators/types";

type Report = (message: string) => void;

const KIND_OF: Record<string, CheckersPayload["tour"]> = {
  "spot-steps": "checkers-spot", "spot-jumps": "checkers-spot", "spot-movers": "checkers-spot",
  stars: "checkers-mission", capture: "checkers-mission", double: "checkers-mission", crown: "checkers-mission", clear: "checkers-mission",
};
const ASK_OF: Record<string, SpotPayload["ask"]> = { "spot-steps": "steps", "spot-jumps": "jumps", "spot-movers": "movers" };
const GOAL_OF: Record<string, MissionPayload["goal"]> = { stars: "stars", capture: "capture", double: "capture", crown: "crown", clear: "capture" };
/** Fewest / most moves each mission may ask for. */
const BUDGET: Record<string, [number, number]> = { stars: [1, 4], capture: [1, 3], double: [1, 1], crown: [1, 3], clear: [1, 4] };
const FORBIDDEN = /\b(wrong|fail)/i;

const mine = (board: Board) => board.pieces.filter((piece) => piece.side === "w");
const theirs = (board: Board) => board.pieces.filter((piece) => piece.side === "b");
const words = (text: string) => text.trim().split(/\s+/).length;

function checkText(q: Question, report: Report): void {
  if (!q.prompt.trim() || !q.hint.trim() || !q.answer.trim()) report("blank prompt, hint or answer");
  for (const text of [q.prompt, q.hint]) {
    if (FORBIDDEN.test(text)) report(`forbidden word in "${text}"`);
    if (words(text) > 8) report(`more than 8 words: "${text}"`);
  }
  if (q.inputMode !== "tour" || q.repeatable !== true || q.choices.length) report("not a repeatable tour question");
}

function checkBoard(board: Board, params: CheckersParams, report: Report): void {
  if (board.size !== 6) report(`board size ${board.size}`);
  if (!isSaneBoard(board)) report("board is not sane (light square, shared square, or a checker on its crown row)");
  if (!params.jumps && theirs(board).length) report("enemy checkers before jumping is taught");
  if (board.pieces.length > 8) report(`${board.pieces.length} checkers on a small board`);
}

// ---------- spot ----------

function rightSquares(p: SpotPayload): number[] {
  if (p.ask === "movers") return mine(p.board).filter((piece) => jumpsOf(p.board, piece).length > 0).map((piece) => piece.sq);
  const hero = p.focus === null ? undefined : pieceAt(p.board, p.focus);
  if (!hero) return [];
  return p.ask === "jumps" ? jumpsOf(p.board, hero).map((jump) => jump.over) : stepsOf(p.board, hero);
}

function checkSpot(q: Question, p: SpotPayload, task: string, report: Report): void {
  if (p.ask !== ASK_OF[task]) report(`ask ${p.ask} for ${task}`);
  const right = rightSquares(p);
  if (q.answer !== spotAnswer(right)) report(`answer ${q.answer} differs from the rules (${spotAnswer(right)})`);
  if (!right.length) report("no right square");
  if (p.ask === "movers") {
    if (p.focus !== null) report("movers has a focus");
    if (right.length >= mine(p.board).length) report("every checker can jump");
    return;
  }
  const hero = p.focus === null ? undefined : pieceAt(p.board, p.focus);
  if (!hero || hero.side !== "w" || hero.kind !== p.piece) report("focus is not your checker of the puzzle's kind");
  if (!hero) return;
  if (p.ask === "steps") {
    if (jumpsOf(p.board, hero).length) report("a step drill with a jump on offer");
    if (hero.kind === "K" && right.length < 2) report("a king step drill with fewer than 2 squares");
  } else {
    const enemies = theirs(p.board).length;
    if (right.length > 2 || right.length >= enemies) report(`jumps: ${right.length} of ${enemies} can be jumped`);
  }
}

// ---------- mission ----------

/** Replay the solution move by move: chains are continued exactly while they must be. */
function replay(p: MissionPayload, report: Report): void {
  let state = missionStart(p);
  if (state.won) report("won before any move");
  p.solution.forEach((move, m) => {
    if (state.chain !== null || state.won) report(`move ${m + 1} starts mid-chain or after the win`);
    move.forEach((step, s) => {
      const next = missionApply(p, state, step);
      if (next === state) report(`move ${m + 1} step ${s + 1} is not allowed`);
      state = next;
      const lastStep = s === move.length - 1;
      if (!lastStep && state.chain === null) report(`move ${m + 1} goes on after its chain ended`);
      if (lastStep && state.chain !== null) report(`move ${m + 1} stops while it must keep jumping`);
    });
  });
  if (!state.won) report("the solution does not reach the goal");
  if (state.used !== p.budget) report(`solution uses ${state.used} moves, budget ${p.budget}`);
}

function checkMissionShape(p: MissionPayload, task: string, params: CheckersParams, report: Report): void {
  if (p.goal !== GOAL_OF[task]) report(`goal ${p.goal} for ${task}`);
  const [low, high] = BUDGET[task];
  if (p.budget < low || p.budget > high || p.solution.length !== p.budget) report(`budget ${p.budget} (allowed ${low}–${high})`);
  if (p.mustJump !== (params.mustJump || task === "clear")) report(`mustJump ${p.mustJump} in a lesson with mustJump ${params.mustJump}`);
  const blacks = theirs(p.board).map((piece) => piece.sq);
  if (p.goal === "stars" && !p.stars.length) report("a star mission without stars");
  if (p.goal !== "stars" && p.stars.length) report("stars outside a star mission");
  if (p.stars.some((sq) => pieceAt(p.board, sq) || !isDarkSquare(sq, p.board.size))) report("a star on a taken or light square");
  if (p.goal === "capture" && !p.targets.length) report("a capture mission without targets");
  if (p.targets.some((sq) => !blacks.includes(sq))) report("a target that is not an enemy checker");
  if (task === "double" && p.targets.length < 2) report("a double jump with fewer than 2 targets");
  if (task === "clear" && (p.targets.length !== blacks.length || mine(p.board).length < 2)) report("clear: not every enemy is a target, or fewer than 2 of yours");
  if (p.task === "stars" && p.piece === "K") {
    const hero = mine(p.board)[0];
    if (!hero || !p.stars.some((sq) => rowOf(sq, p.board.size) > rowOf(hero.sq, p.board.size))) report("a king star hunt with no star behind");
  }
}

function checkMission(q: Question, p: MissionPayload, task: string, params: CheckersParams, report: Report): void {
  if (q.answer !== MISSION_DONE) report(`mission answer ${q.answer}`);
  checkMissionShape(p, task, params, report);
  replay(p, report);
  if (missionVerdict(p, p.solution.flat()) !== MISSION_DONE) report("the verdict of the solution is not MISSION_DONE");
  if (missionVerdict(p, []) === MISSION_DONE) report("an empty try counts as done");
  if (!makeSpec(params).chains && p.solution.some((move) => move.length > 1)) report("a chain of jumps before chains are taught");
  if (p.budget > 1 && solveMission(p, p.budget - 1)) report(`solvable in fewer than ${p.budget} moves`);
}

/** Every invariant of one planned question; returns its payload when it parsed. */
export function checkCheckersQuestion(q: Question, params: CheckersParams, label: string, failures: string[]): CheckersPayload | null {
  const report: Report = (message) => failures.push(`${label}: ${message}`);
  const p = checkersPayload(q);
  if (!p) {
    report("not a checkers question");
    return null;
  }
  checkText(q, report);
  const task = p.task;
  if (!params.tasks.includes(task)) report(`task ${task} is not in the lesson`);
  if (p.tour !== KIND_OF[task]) report(`kind ${p.tour} for ${task}`);
  if (!["M", "K"].includes(p.piece)) report(`unknown kind ${p.piece}`);
  checkBoard(p.board, params, report);
  if (p.tour === "checkers-spot") checkSpot(q, p, task, report);
  else checkMission(q, p, task, params, report);
  return p;
}
