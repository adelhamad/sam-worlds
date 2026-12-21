// Missions built from chains of jumps: a double (or triple) jump in ONE move,
// and "clear the board", where several of your checkers share the work and
// "if you can jump, you must jump" is on.
import type { Question } from "../generators/types";
import { pick, randInt, shuffle } from "../rng";
import { CHECKERS } from "../../strings/checkers";
import { BOARD_SIZE, at, emptyBoard, enemySquares, mine, startSquares, theirs, type PuzzleEnv, type Recipe } from "./boards";
import { colOf, crownRow, directions, pieceAt, rowOf, squareAt } from "./rules";
import { enemiesOf, missionBase } from "./missionPuzzles";
import { missionQuestion, solveMission } from "./solver";
import type { Board, Checker } from "./types";

const S = CHECKERS.engine;

/**
 * Lay `length` jumps for the checker on `from`: an enemy on every square it
 * hops over, every landing square empty and new. A plain checker is crowned
 * (and stops) on the top row, so only the last jump may land there.
 */
function layChain(env: PuzzleEnv, board: Board, walker: Checker, length: number): Board | null {
  let now = board;
  let cur = walker;
  const visited = new Set([walker.sq]);
  for (let i = 0; i < length; i++) {
    const row = rowOf(cur.sq, now.size);
    const col = colOf(cur.sq, now.size);
    const last = i === length - 1;
    const options = directions(cur).flatMap(([dr, dc]) => {
      const over = squareAt(row + dr, col + dc, now.size);
      const to = squareAt(row + 2 * dr, col + 2 * dc, now.size);
      if (over === null || to === null || pieceAt(now, over) || pieceAt(now, to) || visited.has(to)) return [];
      if (rowOf(over, now.size) === now.size - 1) return [];
      if (cur.kind === "M" && !last && rowOf(to, now.size) === crownRow("w", now.size)) return [];
      return [{ over, to }];
    });
    if (!options.length) return null;
    const jump = pick(env.rng, options);
    now = { size: now.size, pieces: [...now.pieces, theirs(jump.over)] };
    visited.add(jump.to);
    cur = { ...cur, sq: jump.to };
  }
  return now;
}

// ---------- a double jump in one move ----------

function chainLength(env: PuzzleEnv): number {
  // A plain checker only goes forward: on 6 rows it has room for two jumps.
  if (env.piece === "M" || env.easier || env.difficulty < 0.5) return 2;
  return randInt(env.rng, 2, 3);
}

function tryDouble(env: PuzzleEnv): Question | null {
  const { rng, piece } = env;
  const length = chainLength(env);
  const hero = mine(piece, pick(rng, startSquares(emptyBoard(), piece, 4)));
  const laid = layChain(env, { size: BOARD_SIZE, pieces: [hero] }, hero, length);
  if (!laid) return null;
  const targets = enemiesOf(laid);
  let board = laid;
  // Not part of the plan: another enemy (a fork to read) or one of yours standing by.
  if (!env.easier && rng() < (env.difficulty >= 0.5 ? 0.7 : 0.4)) {
    const theirTurn = rng() < 0.5;
    const free = theirTurn ? enemySquares(board) : startSquares(board, "M");
    if (free.length) board = { size: board.size, pieces: [...board.pieces, theirTurn ? theirs(pick(rng, free)) : mine("M", pick(rng, free))] };
  }
  const base = missionBase("double", "capture", piece, board, { targets, mustJump: env.mustJump });
  const solution = solveMission(base, 1);
  if (!solution) return null;
  return missionQuestion(S.double(targets.length), S.hintDouble, base, solution);
}

function floorDouble(env: PuzzleEnv): Question {
  const king = env.piece === "K";
  // King: back over one, then forward over the other. Plain: two jumps up the board.
  const hero = king ? at(2, 1) : at(5, 0);
  const enemies = king ? [at(3, 2), at(3, 4)] : [at(4, 1), at(2, 3)];
  const landings = king ? [at(4, 3), at(2, 5)] : [at(3, 2), at(1, 4)];
  const board: Board = { size: BOARD_SIZE, pieces: [mine(env.piece, hero), ...enemies.map((sq) => theirs(sq))] };
  const base = missionBase("double", "capture", env.piece, board, { targets: [...enemies].sort((a, b) => a - b), mustJump: env.mustJump });
  return missionQuestion(S.double(2), S.hintDouble, base, [[{ from: hero, to: landings[0] }, { from: landings[0], to: landings[1] }]]);
}

// ---------- clear the board ("you must jump") ----------

function tryClear(env: PuzzleEnv): Question | null {
  const { rng } = env;
  const low = env.easier ? 1 : 2;
  const high = env.difficulty > 0.8 ? 4 : 3;
  const whites = env.easier || env.difficulty < 0.6 ? 2 : 3;
  let board = emptyBoard();
  const starts = shuffle(rng, startSquares(board, "M", 3)).slice(0, whites);
  const heroes = starts.map((sq, i): Checker => mine(i === 0 && env.difficulty > 0.6 && rng() < 0.4 ? "K" : "M", sq));
  board = { size: BOARD_SIZE, pieces: heroes };
  for (const hero of heroes) {
    const length = !env.easier && rng() < 0.3 ? 2 : 1;
    const laid = layChain(env, board, hero, length);
    if (laid) board = laid;
  }
  const targets = enemiesOf(board);
  if (targets.length < 2) return null;
  const base = missionBase("clear", "capture", "M", board, { targets, mustJump: true });
  const solution = solveMission(base, high);
  if (!solution || solution.length < low) return null;
  return missionQuestion(S.clear(solution.length), S.hintMust, base, solution);
}

function floorClear(): Question {
  const board: Board = {
    size: BOARD_SIZE,
    pieces: [mine("M", at(5, 0)), mine("M", at(5, 2)), theirs(at(4, 1)), theirs(at(4, 3))],
  };
  const base = missionBase("clear", "capture", "M", board, { targets: [at(4, 1), at(4, 3)], mustJump: true });
  // Each checker jumps the one in front of it: two moves.
  const solution = solveMission(base, 4) ?? [];
  return missionQuestion(S.clear(Math.max(1, solution.length)), S.hintMust, base, solution);
}

export const CHAIN_RECIPES: Record<"double" | "clear", Recipe> = {
  double: { attempt: tryDouble, floor: floorDouble },
  clear: { attempt: tryClear, floor: floorClear, tries: 80 },
};

