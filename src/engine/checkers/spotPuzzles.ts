// "Tap every square…" puzzles: where a checker can step, which enemy checkers
// it can jump, and which of your checkers can jump ("you must jump").
import type { Question } from "../generators/types";
import { pick, randInt, shuffle } from "../rng";
import { CHECKERS } from "../../strings/checkers";
import {
  BOARD_SIZE, at, checkersQuestion, emptyBoard, enemySquares, fingerprint, mine, startSquares, theirs,
  type PuzzleEnv, type Recipe,
} from "./boards";
import { spotAnswer, spotSolution } from "./judge";
import { colOf, jumpsOf, rowOf, squareAt } from "./rules";
import type { Board, Checker, CheckersTask, SpotPayload } from "./types";

const S = CHECKERS.engine;

function spotQuestion(task: CheckersTask, payload: Omit<SpotPayload, "tour" | "task">, prompt: string, hint: string): Question {
  const full: SpotPayload = { tour: "checkers-spot", task, ...payload };
  const answer = spotAnswer(spotSolution(full));
  return checkersQuestion(prompt, answer, hint, full, `${fingerprint(full.board)}@${full.focus ?? "all"}`);
}

/** The dark squares touching `sq` diagonally. */
function around(sq: number): number[] {
  const row = rowOf(sq, BOARD_SIZE);
  const col = colOf(sq, BOARD_SIZE);
  return [[-1, -1], [-1, 1], [1, -1], [1, 1]]
    .map(([dr, dc]) => squareAt(row + dr, col + dc, BOARD_SIZE))
    .filter((sq2): sq2 is number => sq2 !== null);
}

function withPiece(board: Board, piece: Checker): Board {
  return { size: board.size, pieces: [...board.pieces, piece] };
}

/** A free square for an extra checker: next to the hero half the time. */
function nearSquare(env: PuzzleEnv, board: Board, hero: number, enemy: boolean): number | null {
  const free = enemy ? enemySquares(board) : startSquares(board, "M");
  const close = around(hero).filter((sq) => free.includes(sq));
  const pool = close.length && env.rng() < 0.6 ? close : free;
  return pool.length ? pick(env.rng, pool) : null;
}

// ---------- where can it step? ----------

function blockerCount(env: PuzzleEnv): number {
  if (env.easier) return 0;
  return env.difficulty < 0.4 ? randInt(env.rng, 0, 1) : randInt(env.rng, 1, 3);
}

function trySteps(env: PuzzleEnv): Question | null {
  const { rng, piece } = env;
  const hero = mine(piece, pick(rng, startSquares(emptyBoard(), piece)));
  let board: Board = { size: BOARD_SIZE, pieces: [hero] };
  for (let i = blockerCount(env); i > 0; i--) {
    const enemy = env.jumps && rng() < 0.5;
    const sq = nearSquare(env, board, hero.sq, enemy);
    if (sq === null) return null;
    board = withPiece(board, enemy ? theirs(sq) : mine("M", sq));
  }
  // Only stepping is asked: a jump on offer would muddle it.
  if (jumpsOf(board, hero).length > 0) return null;
  const right = spotSolution({ ask: "steps", board, focus: hero.sq });
  if (right.length < (piece === "K" ? 2 : 1)) return null;
  return spotQuestion("spot-steps", { piece, ask: "steps", board, focus: hero.sq, guessable: piece === "M" }, S.spotSteps[piece], S.hintStep[piece]);
}

function floorSteps(env: PuzzleEnv): Question {
  const hero = env.piece === "K" ? at(3, 2) : at(4, 1);
  const board: Board = { size: BOARD_SIZE, pieces: [mine(env.piece, hero)] };
  return spotQuestion("spot-steps", { piece: env.piece, ask: "steps", board, focus: hero, guessable: env.piece === "M" }, S.spotSteps[env.piece], S.hintStep[env.piece]);
}

// ---------- which can it jump? ----------

function tryJumps(env: PuzzleEnv): Question | null {
  const { rng, piece } = env;
  const hero = mine(piece, pick(rng, startSquares(emptyBoard(), piece)));
  let board: Board = { size: BOARD_SIZE, pieces: [hero] };
  const most = env.difficulty < 0.4 ? 3 : 4;
  const enemies = env.easier ? 2 : randInt(rng, 2, most);
  for (let i = 0; i < enemies; i++) {
    const sq = nearSquare(env, board, hero.sq, true);
    if (sq === null) return null;
    board = withPiece(board, theirs(sq));
  }
  if (!env.easier && env.difficulty > 0.6 && rng() < 0.5) {
    const sq = nearSquare(env, board, hero.sq, false);
    if (sq !== null) board = withPiece(board, mine("M", sq));
  }
  const right = spotSolution({ ask: "jumps", board, focus: hero.sq });
  if (right.length < 1 || right.length > 2 || right.length >= enemies) return null;
  return spotQuestion("spot-jumps", { piece, ask: "jumps", board, focus: hero.sq, guessable: enemies <= 2 }, S.spotJumps[piece], S.hintJump[piece]);
}

function floorJumps(env: PuzzleEnv): Question {
  const pieces = env.piece === "K"
    ? [mine("K", at(3, 2)), theirs(at(4, 3)), theirs(at(1, 0))]
    : [mine("M", at(4, 1)), theirs(at(3, 2)), theirs(at(3, 0))];
  const board: Board = { size: BOARD_SIZE, pieces };
  return spotQuestion("spot-jumps", { piece: env.piece, ask: "jumps", board, focus: pieces[0].sq, guessable: true }, S.spotJumps[env.piece], S.hintJump[env.piece]);
}

// ---------- which of yours can jump? ----------

function tryMovers(env: PuzzleEnv): Question | null {
  const { rng } = env;
  const most = env.difficulty < 0.5 ? 3 : 4;
  const whites = env.easier ? 2 : randInt(rng, 2, most);
  const blacks = env.easier ? 2 : randInt(rng, 2, 4);
  let board = emptyBoard();
  for (const sq of shuffle(rng, startSquares(board, "M", 2)).slice(0, whites)) {
    board = withPiece(board, mine(!env.easier && env.difficulty > 0.6 && rng() < 0.25 ? "K" : "M", sq));
  }
  const heroes = board.pieces.map((piece) => piece.sq);
  for (let i = 0; i < blacks; i++) {
    const sq = nearSquare(env, board, pick(rng, heroes), true);
    if (sq === null) return null;
    board = withPiece(board, theirs(sq));
  }
  const right = spotSolution({ ask: "movers", board, focus: null });
  if (right.length < 1 || right.length >= whites || right.length > 2) return null;
  return spotQuestion("spot-movers", { piece: "M", ask: "movers", board, focus: null, guessable: whites <= 2 }, S.spotMovers, S.hintMovers);
}

function floorMovers(): Question {
  const board: Board = { size: BOARD_SIZE, pieces: [mine("M", at(5, 0)), mine("M", at(5, 4)), theirs(at(4, 1)), theirs(at(1, 2))] };
  return spotQuestion("spot-movers", { piece: "M", ask: "movers", board, focus: null, guessable: true }, S.spotMovers, S.hintMovers);
}

export const SPOT_RECIPES: Record<"spot-steps" | "spot-jumps" | "spot-movers", Recipe> = {
  "spot-steps": { attempt: trySteps, floor: floorSteps },
  "spot-jumps": { attempt: tryJumps, floor: floorJumps },
  "spot-movers": { attempt: tryMovers, floor: floorMovers },
};
