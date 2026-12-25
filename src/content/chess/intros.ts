// Chess Camp — the show a lesson opens with ("Meet the Rook") as DATA: for each
// beat the position, the moves that play by themselves and what he may do. The
// stage is modules/tour/chess/ChessMeet.tsx; the words live in strings/chess.ts.
import { HOME_ROW } from "../../engine/chess/judge";
import { movePiece } from "../../engine/chess/rules";
import type { ChessIntroKey, Move, PieceType, Position, PromoType } from "../../engine/chess/types";
import { CHESS } from "../../strings/chess";
import { beatsOf, type BoardScene, type SceneBeat, type ShowScene } from "../showBeats";

/** When a beat with an ask is done: enough moves, every star, a capture, check… */
export type ChessGoal = "move" | "stars" | "take" | "crown" | "castle" | "check" | "mate";

/** On his turn he moves White's FIRST piece in `board` (and others of its kind); the rest stand still. */
export interface ChessScene extends BoardScene<Position, Move, ChessGoal> {
  /** Bent arrows drawn on the board (the knight's L). */
  arrows?: Array<{ from: number; to: number; bent?: boolean }>;
  /** The four pieces a pawn may become, on a tray: shown, or to try out on this square. */
  tray?: { sq: number; right: PromoType };
}

/** A story on a small board. */
export interface BoardIntro {
  kind: "board";
  title: string;
  beats: ShowScene<ChessScene>[];
}

/** The pieces lined up with their points, then a seesaw. */
export interface ValuesIntro {
  kind: "values";
  title: string;
  order: PieceType[];
  /** The two sides of the seesaw (left, right). */
  sides: [PieceType[], PieceType[]];
  beats: ShowScene<{ look: "line" | "strongest" | "seesaw" | "tipped" | "king" }>[];
}

/** White's back row going to bed, piece by piece. */
export interface HomeIntro {
  kind: "home";
  title: string;
  row: PieceType[];
  /** Pieces drop onto these squares (a1 = 0 … h1 = 7) in this order; `find` = the square he looks for. */
  beats: ShowScene<{ drop: number[]; have?: number[]; find?: number; pawns?: boolean }>[];
}

export type ChessIntro = BoardIntro | ValuesIntro | HomeIntro;

const T = CHESS.meet.intro;

// 5×5 boards: square = row * 5 + col, row 0 at the top (a5 = 0, e1 = 24).
function board(...pieces: Position["pieces"]): Position {
  return { size: 5, pieces };
}

// The special moves play on 6×6 boards (square = row * 6 + col; the back row is 30–35).
function wide(pieces: Position["pieces"], extra: Omit<Position, "size" | "pieces"> = {}): Position {
  return { size: 6, pieces, ...extra };
}

const w = (type: PieceType, sq: number) => ({ type, side: "w" as const, sq });
const b = (type: PieceType, sq: number) => ({ type, side: "b" as const, sq });

/** One piece walking through squares, back to where it began. */
function trip(from: number, ...stops: number[]): Move[] {
  return stops.map((to, i) => ({ from: i === 0 ? from : stops[i - 1], to }));
}

function story(key: keyof typeof T, scenes: SceneBeat<ChessScene>[]): BoardIntro {
  return { kind: "board", title: T[key].title, beats: beatsOf(key, T[key].tell, scenes) };
}

const FENCE = [w("P", 7), w("P", 11), w("P", 13)];
const CASTLE = [w("K", 32), w("R", 35), w("P", 27), w("P", 28), w("P", 29)];
const RUNNER = wide([w("P", 20), b("P", 9)]);
const JUMP: Move = { from: 9, to: 21 };
const CORNER = board(b("K", 0), w("R", 24), w("K", 11));

export const CHESS_INTROS: Record<ChessIntroKey, ChessIntro> = {
  R: story("R", [
    { id: "hello", enter: true, board: board(w("R", 12)), mood: "wave" },
    { id: "lines", board: board(w("R", 20)), moves: trip(20, 0, 4, 24, 20) },
    { id: "drive", board: board(w("R", 20)), goal: "move", times: 2 },
    { id: "stars", board: board(w("R", 20)), goal: "stars", stars: [2, 14] },
    { id: "bam", board: board(w("R", 20), b("N", 0), b("P", 3)), moves: trip(20, 0, 3), mood: "wow" },
  ]),
  B: story("B", [
    { id: "hello", enter: true, board: board(w("B", 12)), mood: "wave" },
    { id: "slant", board: board(w("B", 22)), moves: trip(22, 10, 2, 14, 22) },
    { id: "drive", board: board(w("B", 22)), goal: "move", times: 2 },
    { id: "stars", board: board(w("B", 22)), goal: "stars", stars: [2, 14] },
    { id: "never", board: board(w("B", 22)), moves: trip(22, 10, 2, 14, 22), stars: [11], mood: "giggle" },
  ]),
  Q: story("Q", [
    { id: "mix", enter: true, board: board(w("R", 11), w("B", 13)), mood: "think" },
    { id: "tada", board: board(w("Q", 12)), crown: 12, moves: trip(12, 2, 14, 10, 22, 12), mood: "wow" },
    { id: "drive", board: board(w("Q", 12)), goal: "move", times: 3 },
    { id: "stars", board: board(w("Q", 22)), goal: "stars", stars: [2, 14, 5] },
    { id: "zap", board: board(w("Q", 22), b("R", 2), b("B", 14), b("N", 10)), moves: trip(22, 2, 14, 10), mood: "cheer" },
  ]),
  K: story("K", [
    { id: "hello", enter: true, board: board(w("K", 12)), crown: 12, mood: "sneak" },
    { id: "slow", board: board(w("K", 12)), moves: trip(12, 7, 13, 17, 11, 12) },
    { id: "walk", board: board(w("K", 12)), goal: "move", times: 3 },
    { id: "star", board: board(w("K", 24)), goal: "stars", stars: [6] },
    { id: "guard", board: board(w("K", 22), w("P", 16), w("P", 17), w("P", 18), b("R", 0)), moves: [...trip(0, 2, 4, 0)], mood: "worried" },
  ]),
  N: story("N", [
    { id: "hello", enter: true, board: board(w("N", 12)), mood: "wave" },
    { id: "ell", board: board(w("N", 22)), arrows: [{ from: 22, to: 11, bent: true }], moves: trip(22, 11) },
    { id: "over", board: board(w("N", 12), ...FENCE), moves: trip(12, 1, 10, 21, 12, 3, 14, 23, 12), mood: "wow" },
    { id: "hop", board: board(w("N", 12), ...FENCE), goal: "move", times: 2 },
    { id: "star", board: board(w("N", 20)), goal: "stars", stars: [2] },
    { id: "ride", board: board(w("N", 12)), moves: trip(12, 1, 10, 21, 12, 3, 14, 23, 12), mood: "cheer" },
  ]),
  P: story("P", [
    { id: "hello", enter: true, board: board(w("P", 17)), mood: "wave" },
    { id: "steps", board: board(w("P", 16), w("P", 18)), moves: [{ from: 16, to: 6 }, { from: 18, to: 13 }] },
    { id: "slant", board: board(w("P", 16), b("N", 12)), goal: "take", only: [12] },
    { id: "march", board: board(w("P", 17)), goal: "crown", glow: [2] },
    { id: "queen", board: board(w("Q", 2)), crown: 2, moves: trip(2, 14, 10, 2), mood: "wow" },
  ]),
  values: {
    kind: "values", title: T.values.title, order: ["P", "N", "B", "R", "Q", "K"], sides: [["R"], ["N", "P"]],
    beats: beatsOf("values", T.values.tell, [
      { id: "line", look: "line" }, { id: "strongest", look: "strongest" }, { id: "seesaw", look: "seesaw" },
      { id: "tipped", look: "tipped", mood: "wow" }, { id: "king", look: "king" },
    ]),
  },
  home: {
    kind: "home", title: T.home.title, row: HOME_ROW,
    beats: beatsOf("home", T.home.tell, [
      { id: "beds", drop: [0, 7, 1, 6, 2, 5, 3, 4], mood: "sleep" },
      { id: "pairs", drop: [0, 7, 1, 6, 2, 5] },
      { id: "queen", drop: [], have: [0, 7, 1, 6, 2, 5], find: 3 },
      { id: "king", drop: [], have: [0, 7, 1, 6, 2, 5, 3], find: 4 },
      { id: "night", drop: [], have: [0, 1, 2, 3, 4, 5, 6, 7], mood: "sleep" },
    ]),
  },
  check: story("check", [
    { id: "quiet", board: board(b("K", 2), w("R", 15), w("K", 24)), moves: trip(2, 3, 2, 1, 2) },
    { id: "check", board: board(b("K", 2), w("R", 15), w("K", 24)), moves: trip(15, 17), once: true, mood: "wow" },
    { id: "flee", board: board(b("K", 2), w("R", 17), w("K", 24)), moves: trip(2, 3) },
    { id: "surprise", board: board(b("K", 13), w("R", 20), w("K", 0)), goal: "check" },
    { id: "warning", board: board(b("K", 13), w("R", 23), w("K", 0)), moves: [{ from: 13, to: 12 }, { from: 23, to: 22 }, { from: 12, to: 13 }] },
  ]),
  mate: story("mate", [
    { id: "corner", board: board(b("K", 0), w("K", 23), w("R", 24)), moves: trip(0, 1, 0, 5, 0), mood: "sneak" },
    { id: "close", board: CORNER, no: [5, 6] },
    { id: "shut", board: CORNER, no: [5, 6], glow: [4], goal: "mate" },
    { id: "mate", board: CORNER, moves: trip(24, 4), once: true, mood: "cheer" },
    { id: "words", board: movePiece(CORNER, { from: 24, to: 4 }) },
  ]),
  // The king's half of a real back row (files c–h).
  castle: story("castle", [
    { id: "corner", enter: true, board: wide(CASTLE, { castle: [35] }), glow: [34], mood: "sneak" },
    { id: "hop", board: wide(CASTLE, { castle: [35] }), moves: trip(32, 34), mood: "wow" },
    { id: "you", board: wide(CASTLE, { castle: [35] }), goal: "castle", only: [34], glow: [34] },
    { id: "blocked", board: wide([...CASTLE, w("B", 33)], { castle: [35] }), no: [34] },
    { id: "moved", board: wide(CASTLE, { castle: [35] }), moves: trip(32, 31, 32), once: true, no: [34] },
  ]),
  // Black's pawn jumps two squares to land beside White's; White catches it on the square it skipped.
  passant: story("passant", [
    { id: "sneaky", board: RUNNER, mood: "sneak" },
    { id: "zip", board: RUNNER, moves: [JUMP], once: true, mood: "wow" },
    { id: "catch", board: RUNNER, moves: [JUMP, { from: 20, to: 15 }] },
    { id: "you", board: RUNNER, moves: [JUMP], goal: "take", only: [15] },
    { id: "name", board: RUNNER, moves: [JUMP, { from: 20, to: 15 }] },
  ]),
  // On the top square only a knight reaches the black king.
  pick: story("pick", [
    { id: "top", board: wide([w("P", 14), w("K", 33)]), moves: trip(14, 8, 2) },
    { id: "four", board: wide([w("P", 2), w("K", 33)]), tray: { sq: 2, right: "N" } },
    { id: "try", board: wide([w("P", 2), b("K", 15), w("K", 33)]), tray: { sq: 2, right: "N" }, goal: "check" },
    { id: "horse", board: wide([w("P", 8), b("K", 15), w("K", 33)]), moves: [{ from: 8, to: 2, promo: "N" }], once: true, mood: "wow" },
  ]),
};
