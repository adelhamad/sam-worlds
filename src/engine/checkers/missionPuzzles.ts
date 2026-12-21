// Hands-on missions with a move budget: collect the stars, jump the enemy
// checkers, race to the far row for a crown. The budget is always the fewest
// moves that can do it (solver.ts).
import type { Question } from "../generators/types";
import { pick, randInt, shuffle } from "../rng";
import { CHECKERS } from "../../strings/checkers";
import {
  BOARD_SIZE, at, budgetRange, emptyBoard, enemySquares, mine, startSquares, theirs, type PuzzleEnv, type Recipe,
} from "./boards";
import { colOf, crownRow, directions, pieceAt, rowOf, squareAt, stepsOf } from "./rules";
import { missionQuestion, solveMission, type MissionBase } from "./solver";
import type { Board, Checker, CheckerKind, CheckersTask, MissionGoal } from "./types";

const S = CHECKERS.engine;
const ascending = (a: number, b: number) => a - b;

export function missionBase(
  task: CheckersTask, goal: MissionGoal, piece: CheckerKind, board: Board, extra: { stars?: number[]; targets?: number[]; mustJump: boolean },
): MissionBase {
  return {
    tour: "checkers-mission", task, piece, goal, board,
    stars: extra.stars ?? [], targets: extra.targets ?? [], mustJump: extra.mustJump,
  };
}

/** Squares of every enemy checker, in order. */
export function enemiesOf(board: Board): number[] {
  return board.pieces.filter((piece) => piece.side === "b").map((piece) => piece.sq).sort(ascending);
}

/** Solve and keep only budgets inside [low, high] (and no chain of jumps before chains are taught). */
function solvedIn(env: PuzzleEnv, base: MissionBase, [low, high]: [number, number], prompt: (moves: number) => string, hint: string): Question | null {
  const solution = solveMission(base, high);
  if (!solution || solution.length < low) return null;
  if (!env.chains && solution.some((move) => move.length > 1)) return null;
  return missionQuestion(prompt(solution.length), hint, base, solution);
}

function hintFor(env: PuzzleEnv, own: string): string {
  return env.mustJump ? S.hintMust : own;
}

// ---------- stars ----------

/** Walk the hero over empty squares; the squares it lands on become star candidates. */
function wander(env: PuzzleEnv, board: Board, hero: Checker, steps: number): number[] {
  const landings: number[] = [];
  let walker = hero;
  for (let i = 0; i < steps; i++) {
    const now: Board = { size: board.size, pieces: board.pieces.filter((piece) => piece.sq !== hero.sq).concat(walker) };
    // A plain checker never walks onto the crown row here (crowning is its own lesson).
    const options = stepsOf(now, walker).filter((sq) =>
      sq !== hero.sq && !landings.includes(sq) && (walker.kind === "K" || rowOf(sq, board.size) !== 0));
    if (!options.length) break;
    walker = { ...walker, sq: pick(env.rng, options) };
    landings.push(walker.sq);
  }
  return landings;
}

function rocks(env: PuzzleEnv, board: Board): Board {
  if (!env.jumps || env.easier || env.difficulty < 0.35) return board;
  const squares = shuffle(env.rng, enemySquares(board)).slice(0, randInt(env.rng, 0, 2));
  return { size: board.size, pieces: [...board.pieces, ...squares.map((sq) => theirs(sq))] };
}

function tryStars(env: PuzzleEnv): Question | null {
  const { rng, piece } = env;
  const [low, high] = budgetRange(env, 4);
  const hero = mine(piece, pick(rng, startSquares(emptyBoard(), piece, 2)));
  const board = rocks(env, { size: BOARD_SIZE, pieces: [hero] });
  const landings = wander(env, board, hero, randInt(rng, low, high));
  if (landings.length < low) return null;
  const last = landings[landings.length - 1];
  const extra = shuffle(rng, landings.slice(0, -1)).filter(() => rng() < 0.6).slice(0, 2);
  const stars = [last, ...extra].sort(ascending);
  // Kings are about going BACK: a star behind the start square.
  if (piece === "K" && !stars.some((sq) => rowOf(sq, BOARD_SIZE) > rowOf(hero.sq, BOARD_SIZE))) return null;
  const base = missionBase("stars", "stars", piece, board, { stars, mustJump: env.mustJump });
  return solvedIn(env, base, [low, high], (n) => S.stars(stars.length, n), hintFor(env, S.hintStep[piece]));
}

function floorStars(env: PuzzleEnv): Question {
  const king = env.piece === "K";
  const hero = king ? at(2, 3) : at(4, 1);
  const star = at(3, 2); // behind the king, in front of the plain checker
  const base = missionBase("stars", "stars", env.piece, { size: BOARD_SIZE, pieces: [mine(env.piece, hero)] }, { stars: [star], mustJump: env.mustJump });
  return missionQuestion(S.stars(1, 1), S.hintStep[env.piece], base, [[{ from: hero, to: star }]]);
}

// ---------- capture ----------

/** A jump the walker could make if an enemy stood on `over`. */
function openJumps(board: Board, walker: Checker, last: boolean): Array<{ over: number; to: number }> {
  const row = rowOf(walker.sq, board.size);
  const col = colOf(walker.sq, board.size);
  return directions(walker).flatMap(([dr, dc]) => {
    const over = squareAt(row + dr, col + dc, board.size);
    const to = squareAt(row + 2 * dr, col + 2 * dc, board.size);
    if (over === null || to === null || pieceAt(board, over) || pieceAt(board, to)) return [];
    if (rowOf(over, board.size) === board.size - 1) return []; // an enemy never stands on its crown row
    if (walker.kind === "M" && !last && rowOf(to, board.size) === crownRow("w", board.size)) return [];
    return [{ over, to }];
  });
}

/** Lay a trail of steps and jumps for the hero, placing an enemy for every jump. */
function layTrail(env: PuzzleEnv, hero: Checker, turns: number): Board | null {
  let board: Board = { size: BOARD_SIZE, pieces: [hero] };
  let walker = hero;
  let jumped = 0;
  for (let t = 0; t < turns; t++) {
    const last = t === turns - 1;
    const jumps = openJumps(board, walker, last);
    const wantJump = last ? jumped === 0 || env.rng() < 0.8 : env.rng() < 0.65;
    let to: number;
    if (jumps.length && wantJump) {
      const jump = pick(env.rng, jumps);
      board = { size: board.size, pieces: [...board.pieces, theirs(jump.over)] };
      to = jump.to;
      jumped++;
    } else {
      const steps = stepsOf(board, walker).filter((sq) => walker.kind === "K" || rowOf(sq, board.size) !== 0);
      if (!steps.length) return null;
      to = pick(env.rng, steps);
    }
    walker = { ...walker, sq: to };
  }
  return jumped > 0 ? board : null;
}

function tryCapture(env: PuzzleEnv): Question | null {
  const { rng, piece } = env;
  const [low, high] = budgetRange(env, 3);
  const hero = mine(piece, pick(rng, startSquares(emptyBoard(), piece, 3)));
  const laid = layTrail(env, hero, randInt(rng, low, high));
  if (!laid) return null;
  const targets = enemiesOf(laid);
  // Harder: an enemy that is not a target stands in the way.
  const extra = !env.easier && env.difficulty >= 0.35 && rng() < 0.5 ? enemySquares(laid) : [];
  const board: Board = extra.length ? { size: laid.size, pieces: [...laid.pieces, theirs(pick(rng, extra))] } : laid;
  const base = missionBase("capture", "capture", piece, board, { targets, mustJump: env.mustJump });
  const prompt = (n: number) => (targets.length === 1 ? S.captureOne(n) : S.captureAll(n));
  return solvedIn(env, base, [low, high], prompt, hintFor(env, S.hintJump[piece]));
}

function floorCapture(env: PuzzleEnv): Question {
  const king = env.piece === "K";
  const hero = king ? at(2, 3) : at(4, 1);
  const enemy = at(3, 2);
  const to = king ? at(4, 1) : at(2, 3);
  const board: Board = { size: BOARD_SIZE, pieces: [mine(env.piece, hero), theirs(enemy)] };
  const base = missionBase("capture", "capture", env.piece, board, { targets: [enemy], mustJump: env.mustJump });
  return missionQuestion(S.captureOne(1), S.hintJump[env.piece], base, [[{ from: hero, to }]]);
}

// ---------- crown ----------

function tryCrown(env: PuzzleEnv): Question | null {
  const { rng } = env;
  const [low, high] = budgetRange(env, 3);
  const row = env.easier ? 1 : randInt(rng, Math.max(1, low), Math.min(4, high + 1));
  const hero = mine("M", pick(rng, startSquares(emptyBoard(), "M").filter((sq) => rowOf(sq, BOARD_SIZE) === row)));
  let board: Board = { size: BOARD_SIZE, pieces: [hero] };
  if (env.jumps && !env.easier) {
    const ahead = shuffle(rng, enemySquares(board).filter((sq) => rowOf(sq, BOARD_SIZE) < row));
    const amount = randInt(rng, env.difficulty < 0.4 ? 0 : 1, 3);
    board = { size: BOARD_SIZE, pieces: [hero, ...ahead.slice(0, amount).map((sq) => theirs(sq))] };
  }
  const base = missionBase("crown", "crown", "M", board, { mustJump: env.mustJump });
  return solvedIn(env, base, [low, high], S.crown, hintFor(env, S.hintCrown));
}

function floorCrown(env: PuzzleEnv): Question {
  const hero = at(1, 2);
  const base = missionBase("crown", "crown", "M", { size: BOARD_SIZE, pieces: [mine("M", hero)] }, { mustJump: env.mustJump });
  return missionQuestion(S.crown(1), S.hintCrown, base, [[{ from: hero, to: at(0, 1) }]]);
}

export const MISSION_RECIPES: Record<"stars" | "capture" | "crown", Recipe> = {
  stars: { attempt: tryStars, floor: floorStars },
  capture: { attempt: tryCapture, floor: floorCapture },
  crown: { attempt: tryCrown, floor: floorCrown },
};
