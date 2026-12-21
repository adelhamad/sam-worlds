// The "Special Moves" unit: castling, en passant and picking the piece a pawn
// becomes. Castling needs a real back row, so these boards are always 6 wide
// and show ONE half of a real board: the king's side (files c–h: king on the
// third square, rook in the right corner) or the queen's side (files a–f: king
// on the fifth square, rook in the left corner). The king always stands on his
// real e-file square, so both halves look like the matching half of a game.
import type { Question } from "../generators/types";
import { pick, randInt, shuffle } from "../rng";
import { CHESS } from "../../strings/chess";
import {
  aimSquares, allSquares, black, chessQuestion, clamp, fingerprint, freeSquares, white, withPiece,
  type PuzzleEnv, type Recipe,
} from "./boards";
import { spotAnswer, spotSolution } from "./judge";
import { castleMoves, inCheck, isSanePosition, pieceAt, rowOf, squareAt } from "./rules";
import { firstMoves, missionQuestion, solveMission, type MissionBase } from "./solver";
import type { ChessTask, MissionGoal, Piece, PieceType, Position, SpotPayload } from "./types";

const S = CHESS.engine;
/** Every special-move board is this wide (see the note above). */
export const SPECIAL_SIZE = 6;
const BACK = (SPECIAL_SIZE - 1) * SPECIAL_SIZE; // a1-style back row starts here (square 30)
const FRONT = BACK - SPECIAL_SIZE; // the pawn row in front of it (square 24)
const ATTACKERS: PieceType[] = ["R", "B", "Q", "N"];

function baseOf(task: ChessTask & MissionGoal, piece: PieceType, position: Position, targets: number[] = []): MissionBase {
  return { tour: "chess-mission", task, piece, goal: task, position, stars: [], targets };
}

// ---------- the two halves of a back row ----------

interface Wing {
  king: number;
  rook: number;
  /** Squares strictly between king and rook. */
  between: number[];
  /** Columns the king's pawn shelter may use. */
  shelter: number[];
}

const KING_WING: Wing = { king: BACK + 2, rook: BACK + 5, between: [BACK + 3, BACK + 4], shelter: [2, 3, 4, 5] };
const QUEEN_WING: Wing = { king: BACK + 4, rook: BACK, between: [BACK + 1, BACK + 2, BACK + 3], shelter: [0, 1, 2, 3, 4] };

/** King and rook on their home squares, a few pawns in front, the black king far away. */
function castleBoard(env: PuzzleEnv, wing: Wing, pawns: number): Position {
  const { rng } = env;
  const shelter = shuffle(rng, wing.shelter).slice(0, pawns).map((col) => white("P", FRONT + col));
  const top = allSquares(SPECIAL_SIZE).filter((sq) => rowOf(sq, SPECIAL_SIZE) <= 1);
  return {
    size: SPECIAL_SIZE,
    pieces: [white("K", wing.king), white("R", wing.rook), ...shelter, black("K", pick(rng, top))],
    castle: [wing.rook],
  };
}

/**
 * A black piece in rows 0–3. With `aim`, it guards a square the king crosses
 * or lands on, so castling is not allowed until something changes.
 */
function withRaider(env: PuzzleEnv, position: Position, wing: Wing, aim: boolean): Position {
  const type = pick(env.rng, ATTACKERS);
  const dir = Math.sign(wing.rook - wing.king);
  const path = [wing.king + dir, wing.king + 2 * dir];
  const spots = freeSquares(position).filter((sq) => rowOf(sq, SPECIAL_SIZE) <= 3);
  const aimed = spots.filter((sq) => path.some((target) => aimSquares(position, type, target).includes(sq)));
  const raided = withPiece(position, black(type, pick(env.rng, aim && aimed.length ? aimed : spots)));
  return { ...raided, castle: position.castle };
}

function playable(position: Position): boolean {
  return isSanePosition(position) && !inCheck(position, "w");
}

// ---------- spot-castle ----------

function spotCastleQuestion(position: Position, king: number): Question {
  const payload: SpotPayload = { tour: "chess-spot", task: "spot-castle", ask: "castle", piece: "K", position, focus: king };
  return chessQuestion(S.spotCastle, spotAnswer(spotSolution(payload)), S.hintSpotCastle, payload, `${fingerprint(position)}@${king}`);
}

function trySpotCastle(env: PuzzleEnv): Question | null {
  const wing = env.rng() < 0.5 ? KING_WING : QUEEN_WING;
  let position = castleBoard(env, wing, randInt(env.rng, 1, 3));
  // Later on, a black piece may stand guard: then castling is not allowed — look first.
  if (!env.easier && env.difficulty >= 0.35 && env.rng() < 0.7) position = withRaider(env, position, wing, env.rng() < 0.6);
  if (!playable(position)) return null;
  const king = pieceAt(position, wing.king);
  if (!king) return null;
  const right = spotSolution({ ask: "castle", position, focus: wing.king });
  const canCastle = castleMoves(position, king).length > 0;
  // Gentle boards always allow it; a guarded board must really take castling away.
  if ((env.easier || env.difficulty < 0.35) && !canCastle) return null;
  return right.length >= 2 && right.length <= 6 ? spotCastleQuestion(position, wing.king) : null;
}

function floorSpotCastle(): Question {
  const position: Position = {
    size: SPECIAL_SIZE,
    pieces: [white("K", KING_WING.king), white("R", KING_WING.rook), white("P", FRONT + 3), white("P", FRONT + 4), white("P", FRONT + 5), black("K", 1)],
    castle: [KING_WING.rook],
  };
  return spotCastleQuestion(position, KING_WING.king);
}

// ---------- castle ----------

function castleQuestion(position: Position, low: number, high: number): Question | null {
  if (!playable(position)) return null;
  const base = baseOf("castle", "K", position);
  const solution = solveMission(base, high);
  if (!solution || solution.length < low) return null;
  const hint = solution.length > 1 ? S.hintCastleWay : S.hintCastle;
  return missionQuestion(S.castle(solution.length), hint, base, solution);
}

function tryCastle(env: PuzzleEnv): Question | null {
  const { rng } = env;
  const wing = rng() < 0.5 ? KING_WING : QUEEN_WING;
  const position = castleBoard(env, wing, randInt(rng, 1, 3));
  if (env.easier || env.difficulty < 0.35) return castleQuestion(position, 1, 1);
  // A knight or bishop of his own still stands in the way: clear it first.
  if (rng() < 0.65) {
    const blocker = white(pick(rng, ["N", "B"] as const), pick(rng, wing.between));
    return castleQuestion({ ...withPiece(position, blocker), castle: position.castle }, 2, 2);
  }
  // A black piece guards the way: chase it, block it, or castle if it does not matter.
  return castleQuestion(withRaider(env, position, wing, rng() < 0.7), 1, 2);
}

function floorCastle(): Question {
  const position: Position = {
    size: SPECIAL_SIZE,
    pieces: [white("K", KING_WING.king), white("R", KING_WING.rook), white("P", FRONT + 4), white("P", FRONT + 5), black("K", 1)],
    castle: [KING_WING.rook],
  };
  const base = baseOf("castle", "K", position);
  return missionQuestion(S.castle(1), S.hintCastle, base, [{ from: KING_WING.king, to: KING_WING.king + 2 }]);
}

// ---------- en passant ----------

/** White pawn on the third row from the top; a black pawn has just jumped from its home row to stand beside it. */
function passantBoard(env: PuzzleEnv): { position: Position; victim: number } | null {
  const { rng } = env;
  const size = SPECIAL_SIZE;
  const row = 3;
  const col = randInt(rng, 0, size - 1);
  const dir = pick(rng, [-1, 1]);
  const victim = squareAt(row, col + dir, size);
  if (victim === null) return null;
  const pieces: Piece[] = [white("P", row * size + col), black("P", victim)];
  let position: Position = { size, pieces };
  const other = squareAt(row, col - dir, size);
  const snack = squareAt(row - 1, col - dir, size);
  if (!env.easier && env.difficulty >= 0.35) {
    // Something else to tempt the pawn: a piece to take the ordinary way, or a pawn that did NOT just jump.
    if (snack !== null && rng() < 0.5) position = withPiece(position, black(pick(rng, ["N", "B", "R"] as const), snack));
    else if (other !== null) position = withPiece(position, black("P", other));
  }
  if (!env.easier && env.difficulty > 0.6 && rng() < 0.6) {
    const homes = freeSquares(position).filter((sq) => rowOf(sq, size) === size - 1);
    const tops = freeSquares(position).filter((sq) => rowOf(sq, size) === 0);
    position = withPiece(withPiece(position, white("K", pick(rng, homes))), black("K", pick(rng, tops)));
  }
  // The squares the black pawn jumped from and over are empty.
  if (pieceAt(position, victim - 2 * size) || pieceAt(position, victim - size)) return null;
  return { position: { ...position, ep: victim - size }, victim };
}

function tryPassant(env: PuzzleEnv): Question | null {
  const board = passantBoard(env);
  if (!board || !playable(board.position)) return null;
  const base = baseOf("en-passant", "P", board.position, [board.victim]);
  const moves = firstMoves(base);
  const wins = moves.filter((entry) => entry.won);
  // The only way to take the jumper is en passant, onto the square it skipped.
  if (!wins.length || wins.some((entry) => entry.move.to !== board.position.ep) || wins.length === moves.length) return null;
  return missionQuestion(S.enPassant, S.hintPassant, base, [wins[0].move]);
}

function floorPassant(): Question {
  const position: Position = { size: SPECIAL_SIZE, pieces: [white("P", 20), black("P", 21)], ep: 15 };
  return missionQuestion(S.enPassant, S.hintPassant, baseOf("en-passant", "P", position, [21]), [{ from: 20, to: 15 }]);
}

// ---------- promote-pick ----------

function pickQuestion(position: Position, knightOnly: boolean | null): Question | null {
  if (!playable(position)) return null;
  const base: MissionBase = { ...baseOf("promote-pick", "P", position), choose: true };
  const moves = firstMoves(base);
  const wins = moves.filter((entry) => entry.won);
  if (!wins.length) return null;
  const queen = wins.find((entry) => entry.move.promo === "Q");
  // Hard boards: only a knight checks (a queen would not!). Gentle ones: the queen does it.
  if (knightOnly === true && wins.some((entry) => entry.move.promo !== "N")) return null;
  if (knightOnly === false && !queen) return null;
  return missionQuestion(S.promotePick, S.hintPick, base, [(queen ?? wins[0]).move]);
}

function tryPick(env: PuzzleEnv): Question | null {
  const { rng } = env;
  const size = clamp(Math.round(env.size), 5, SPECIAL_SIZE);
  const col = randInt(rng, 0, size - 1);
  let position: Position = { size, pieces: [white("P", size + col)] };
  // Sometimes a piece on the top row can be captured on the way up.
  const corner = squareAt(0, col + pick(rng, [-1, 1]), size);
  if (corner !== null && env.difficulty > 0.5 && rng() < 0.4) position = withPiece(position, black(pick(rng, ["R", "B", "N"] as const), corner));
  const open = freeSquares(position).filter((sq) => rowOf(sq, size) > 0);
  position = withPiece(position, black("K", pick(rng, open)));
  position = withPiece(position, white("K", pick(rng, freeSquares(position).filter((sq) => rowOf(sq, size) >= size - 2))));
  // Hard boards want the knight; the rest either want the queen or take what comes.
  let knightOnly: boolean | null = rng() < 0.5 ? false : null;
  if (!env.easier && env.difficulty >= 0.5 && rng() < 0.7) knightOnly = true;
  return pickQuestion(position, knightOnly);
}

/** Only a knight checks here: the queen would not reach the king. */
function floorPick(): Question {
  const position: Position = { size: SPECIAL_SIZE, pieces: [white("P", 8), black("K", 15), white("K", 33)] };
  const base: MissionBase = { ...baseOf("promote-pick", "P", position), choose: true };
  return missionQuestion(S.promotePick, S.hintPick, base, [{ from: 8, to: 2, promo: "N" }]);
}

export const SPECIAL_RECIPES = {
  "spot-castle": { attempt: trySpotCastle, floor: floorSpotCastle },
  castle: { attempt: tryCastle, floor: floorCastle },
  "en-passant": { attempt: tryPassant, floor: floorPassant },
  "promote-pick": { attempt: tryPick, floor: floorPick, tries: 150 },
} satisfies Record<string, Recipe>;
