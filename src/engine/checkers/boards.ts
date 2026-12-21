// Shared pieces of the Checkers Club puzzle generators: the build environment,
// board helpers, the question factory and the question-identity keys.
import type { Question } from "../generators/types";
import type { RNG } from "../rng";
import { darkSquares, rowOf } from "./rules";
import type { Board, Checker, CheckerKind, CheckersPayload } from "./types";

/** Every puzzle is played on a 6 × 6 board: big enough to think, every square ≥ 48 px on a phone. */
export const BOARD_SIZE = 6;

/** Square at row / col of the 6 × 6 board. */
export function at(row: number, col: number): number {
  return row * BOARD_SIZE + col;
}

export const ALL_KINDS: CheckerKind[] = ["M", "K"];

/** Everything one puzzle generator needs. */
export interface PuzzleEnv {
  rng: RNG;
  /** 0..1 — more checkers and longer plans as it grows. */
  difficulty: number;
  /** Set after repeated misses: fewest checkers, one move. */
  easier: boolean;
  /** The checker kind the puzzle is about. */
  piece: CheckerKind;
  /** Enemy checkers may stand on the board (jumping has been taught). */
  jumps: boolean;
  /** A mission may need a chain of jumps (taught in "Double Jumps"). */
  chains: boolean;
  /** "If you can jump, you must jump." */
  mustJump: boolean;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function mine(kind: CheckerKind, sq: number): Checker {
  return { kind, side: "w", sq };
}

export function theirs(sq: number, kind: CheckerKind = "M"): Checker {
  return { kind, side: "b", sq };
}

export function emptyBoard(): Board {
  return { size: BOARD_SIZE, pieces: [] };
}

export function freeDark(board: Board): number[] {
  const taken = new Set(board.pieces.map((piece) => piece.sq));
  return darkSquares(board.size).filter((sq) => !taken.has(sq));
}

/** Where a checker of this kind may stand at the start: a plain one of yours never on the top row. */
export function startSquares(board: Board, kind: CheckerKind, minRow = 1): number[] {
  return freeDark(board).filter((sq) => kind === "K" || rowOf(sq, board.size) >= minRow);
}

/** An enemy checker may stand anywhere but its own crown row (the bottom). */
export function enemySquares(board: Board): number[] {
  return freeDark(board).filter((sq) => rowOf(sq, board.size) < board.size - 1);
}

/** Fewest and most moves a mission of this difficulty may take. */
export function budgetRange(env: PuzzleEnv, top: number): [number, number] {
  if (env.easier) return [1, 1];
  if (env.difficulty < 0.35) return [1, 2];
  return [2, env.difficulty > 0.8 ? top : Math.min(top, 3)];
}

/** Compact identity of a board: every checker (theirs in lower case) with its square. */
export function fingerprint(board: Board): string {
  const marks = board.pieces.map((piece) => `${piece.side === "w" ? piece.kind : piece.kind.toLowerCase()}${piece.sq}`);
  return `${board.size}${marks.sort((a, b) => a.localeCompare(b)).join("")}`;
}

export function checkersQuestion(prompt: string, answer: string, hint: string, payload: CheckersPayload, print: string): Question {
  return {
    id: "",
    prompt,
    answer,
    choices: [],
    hint,
    inputMode: "tour",
    repeatable: true,
    dedupeKey: `checkers:${payload.task}:${payload.piece}:${print}`,
    payload: payload as unknown as Record<string, unknown>,
  };
}

/** How one task's puzzles are made. */
export interface Recipe {
  /** Sample one board; null when it does not pass the task's checks. */
  attempt: (env: PuzzleEnv) => Question | null;
  /** A hand-built puzzle that is always valid — the last resort. */
  floor: (env: PuzzleEnv) => Question;
  /** Boards sampled before falling back. */
  tries?: number;
}

const TRIES = 60;

/**
 * Sample boards until one passes its checks. When the asked difficulty keeps
 * missing, the gentle variant is sampled; after that the recipe's floor is
 * used — so a generator never comes back empty.
 */
export function buildWithFallback(env: PuzzleEnv, recipe: Recipe): Question {
  const tries = recipe.tries ?? TRIES;
  for (let i = 0; i < tries; i++) {
    const question = recipe.attempt(env);
    if (question) return question;
  }
  const gentle: PuzzleEnv = { ...env, difficulty: Math.min(env.difficulty, 0.2), easier: true };
  for (let i = 0; i < tries; i++) {
    const question = recipe.attempt(gentle);
    if (question) return question;
  }
  return recipe.floor(env);
}

// ---------- question identity ----------

export function subjectKey(dedupeKey: string): string {
  return `subject:${dedupeKey}`;
}

function visibleKey(q: Question): string {
  return `visible:${JSON.stringify([q.prompt, q.answer, q.payload ?? null])}`;
}

/**
 * Same identity keys as `questionKeys` in generators/index (which imports the
 * planner, so it cannot be imported back here). scripts/audit-checkers.ts
 * checks the two never drift apart.
 */
export function checkersKeys(q: Question): string[] {
  return q.dedupeKey ? [subjectKey(q.dedupeKey), visibleKey(q)] : [visibleKey(q)];
}

export function isFresh(q: Question, seen: ReadonlySet<string>): boolean {
  return !checkersKeys(q).some((key) => seen.has(key));
}

/** The same puzzle under a numbered subject, for a session that has truly seen everything. */
export function asVariant(q: Question, seen: ReadonlySet<string>): Question {
  let n = 2;
  while (seen.has(subjectKey(`${q.dedupeKey}#${n}`))) n++;
  return { ...q, dedupeKey: `${q.dedupeKey}#${n}` };
}
