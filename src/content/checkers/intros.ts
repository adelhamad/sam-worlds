// Checkers Club — the show a lesson opens with ("Meet the Checkers") as DATA:
// for each beat the board, the steps that play by themselves and what he may
// do. The stage is modules/tour/checkers/CheckersMeet.tsx; the words live in
// strings/checkers.ts.
import type { Board, CheckersIntroKey, Checker, Step } from "../../engine/checkers/types";
import { CHECKERS } from "../../strings/checkers";
import { beatsOf, type BoardScene, type SceneBeat, type ShowScene } from "../showBeats";

/** When a beat with an ask is done: enough steps, the star, a jump, two jumps in one move… */
export type CheckersGoal = "move" | "stars" | "take" | "double" | "crown" | "back";

export type CheckersScene = BoardScene<Board, Step, CheckersGoal>;

export interface CheckersIntro {
  /** Pogo's line. */
  title: string;
  /** The rule in short: 2–3 lines, ≤ 8 simple words each. */
  lines: string[];
  /** The idea itself: a board and the steps that show it (a chain of jumps is several steps). */
  board: Board;
  script: Step[];
  /** The show, beat by beat (the idea's own board and steps are one of its pictures). */
  beats: ShowScene<CheckersScene>[];
  /** He plays by "if you can jump, you must jump". */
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

/** An idea and its show; the scenes get the idea's own board and steps. */
function show(
  key: CheckersIntroKey, idea: Pick<CheckersIntro, "board" | "script"> & Partial<CheckersIntro>,
  scenes: SceneBeat<CheckersScene>[],
): CheckersIntro {
  const { title, lines, tell } = T[key];
  return { mustJump: false, crown: false, ...idea, title, lines, beats: beatsOf(key, tell, scenes) };
}

const ZIGZAG = { board: board(me(5, 2)), script: [step(5, 2, 4, 1), step(4, 1, 3, 2), step(3, 2, 2, 3), step(2, 3, 1, 4)] };
const HOP = { board: board(me(4, 1), them(3, 2), them(2, 5)), script: [step(4, 1, 2, 3)] };
const TWO = { board: board(me(5, 0), them(4, 1), them(2, 3)), script: [step(5, 0, 3, 2), step(3, 2, 1, 4)] };
const RACE = { board: board(me(2, 3)), script: [step(2, 3, 1, 2), step(1, 2, 0, 1)] };
const WALK = {
  board: board(me(3, 2, "K"), them(4, 3)),
  script: [step(3, 2, 2, 1), step(2, 1, 3, 0), step(3, 0, 2, 1), step(2, 1, 3, 2), step(3, 2, 5, 4)],
};
const MUST = { board: board(me(5, 0), me(5, 4), them(4, 1), them(1, 4)), script: [step(5, 0, 3, 2)] };
/** We step in front of the dark checker; it must jump, and then we jump it. */
const TRAP = { board: board(me(5, 0), me(4, 3), them(2, 3)), moves: [step(4, 3, 3, 2), step(2, 3, 4, 1), step(5, 0, 3, 2)] };
const TOP = [sq(0, 1), sq(0, 3), sq(0, 5)];

export const CHECKERS_INTROS: Record<CheckersIntroKey, CheckersIntro> = {
  // A checker zig-zags up the board, one slanted step at a time.
  board: show("board", ZIGZAG, [
    { id: "lava", enter: true, board: board(me(5, 0), me(5, 2), me(5, 4), them(0, 1), them(0, 3), them(0, 5)), mood: "sneak" },
    { id: "slant", board: ZIGZAG.board, moves: ZIGZAG.script },
    { id: "walk", board: board(me(5, 2)), goal: "move", times: 2 },
    { id: "star", board: board(me(5, 2)), goal: "stars", stars: [sq(2, 1)] },
    { id: "zigzag", board: board(me(5, 0), me(5, 4)), moves: [step(5, 0, 4, 1), step(5, 4, 4, 5), step(4, 1, 3, 0), step(4, 5, 3, 4), step(3, 0, 2, 1), step(3, 4, 2, 5)], mood: "cheer" },
  ]),
  // Hop over the other checker onto the empty square behind it.
  jump: show("jump", HOP, [
    { id: "blocked", enter: true, board: HOP.board, mood: "worried" },
    { id: "hop", board: HOP.board, moves: HOP.script, mood: "wow" },
    { id: "you", board: board(me(4, 3), them(3, 2)), goal: "take", only: [sq(2, 1)] },
    { id: "full", board: board(me(4, 1), them(3, 2), them(2, 3)), no: [sq(2, 3)], mood: "think" },
    { id: "pick", board: board(me(4, 3), them(3, 2), them(2, 1), them(3, 4)), goal: "take" },
  ]),
  // One move, two jumps.
  double: show("double", TWO, [
    { id: "row", enter: true, board: TWO.board, mood: "sneak" },
    { id: "twice", board: TWO.board, moves: TWO.script, mood: "wow" },
    { id: "you", board: board(me(5, 4), them(4, 3), them(2, 3)), goal: "double" },
    { id: "choose", board: board(me(5, 2), them(4, 1), them(4, 3), them(2, 3)), goal: "double" },
    { id: "hide", board: board(me(5, 2), them(4, 1), them(4, 3), them(2, 3)), moves: [step(5, 2, 3, 4), step(3, 4, 1, 2)] },
  ]),
  // A step onto the far row: crowned!
  crown: show("crown", { ...RACE, crown: true }, [
    { id: "glow", enter: true, board: board(me(3, 2)), glow: TOP, mood: "think" },
    { id: "king", board: RACE.board, moves: RACE.script, glow: TOP, mood: "wow" },
    { id: "march", board: board(me(3, 2)), goal: "crown", glow: TOP },
    { id: "two", enter: true, board: board(me(2, 3, "K")), crown: sq(2, 3), mood: "proud" },
  ]),
  // A king walks forward and then back down.
  king: show("king", { ...WALK, crown: true }, [
    { id: "stuck", board: board(me(2, 1), me(5, 4)), moves: [step(2, 1, 1, 2), step(5, 4, 4, 5)], mood: "worried" },
    { id: "both", board: board(me(3, 2, "K")), crown: sq(3, 2), moves: WALK.script.slice(0, 4) },
    { id: "walk", board: board(me(2, 3, "K")), goal: "back" },
    { id: "behind", board: board(me(2, 1, "K"), them(3, 2)), goal: "take", only: [sq(4, 3)] },
    { id: "boss", board: WALK.board, moves: WALK.script, mood: "cheer" },
  ]),
  // Two of yours: the one that can jump goes.
  must: show("must", { ...MUST, mustJump: true }, [
    { id: "bossy", enter: true, board: MUST.board, mood: "think" },
    { id: "rule", board: MUST.board, moves: MUST.script },
    { id: "find", board: board(me(5, 2), me(4, 5), them(3, 4), them(1, 0)), goal: "take", seek: true },
    { id: "trap", board: TRAP.board, moves: TRAP.moves, once: true, mood: "sneak" },
    { id: "see", board: TRAP.board, moves: TRAP.moves, mood: "cheer" },
  ]),
};
