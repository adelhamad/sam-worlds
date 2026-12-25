// Code Lab shows — DATA. Each lesson that introduces an idea opens with one of
// these (CodeParams.intro): beat by beat, a small grid and a program that runs,
// is read, gets fixed or is steered by the child. Strings live in
// strings/code.ts (CODE.meet.intros). Grids are 4×4: square = row * 4 + col.
import type { CodeBlock, CodeGrid, CodeIntroKey, Dir } from "../../engine/code/types";
import { CODE } from "../../strings/code";
import { beatsOf, type SceneBeat, type ShowScene } from "../showBeats";

/** What a beat does with its grid and program. */
export type CodeLook =
  | "still" // Pogo stands and the program is only shown
  | "run" // Pogo runs it, over and over
  | "ghost" // a see-through Pogo runs it: reading with your eyes
  | "steer" // the child's arrows move Pogo at once (ask: reach the flag)
  | "mine" // Pogo runs the arrows the child tapped in the "steer" beat
  | "guess" // the child taps the square where the program ends (ask)
  | "fix" // the child turns the bug's arrow, then it runs (ask)
  | "count"; // the child picks how often the loop repeats (ask)

export interface CodeScene {
  look: CodeLook;
  grid: CodeGrid;
  program: CodeBlock[];
  /** The arrow that points another way at first (key "i"), and where it points. */
  bug?: { key: string; dir: Dir };
  /** Ring the bug's arrow. */
  mark?: boolean;
  /** A moth flutters over the program. */
  moth?: boolean;
}

export interface CodeIntro {
  title: string;
  beats: ShowScene<CodeScene>[];
}

const M = CODE.meet.intros;

const show = (key: CodeIntroKey, scenes: SceneBeat<CodeScene>[]): CodeIntro => (
  { title: M[key].title, beats: beatsOf(key, M[key].tell, scenes) }
);

const WALK: CodeGrid = { size: 4, start: 13, goal: 6, walls: [10, 3], stars: [] };
const STAR: CodeGrid = { size: 4, start: 12, goal: 6, walls: [9, 3], stars: [14] };
const READ: CodeGrid = { size: 4, start: 12, goal: -1, walls: [5, 15], stars: [] };
const BUG = {
  grid: { size: 4, start: 12, goal: 6, walls: [9, 2], stars: [] } satisfies CodeGrid,
  program: ["N", "N", "E", "E"] satisfies CodeBlock[],
  bug: { key: "1", dir: "E" as const },
};
const STAIRS: CodeGrid = { size: 4, start: 12, goal: 3, walls: [8, 14], stars: [] };
const DOWN: CodeGrid = { size: 4, start: 15, goal: 0, walls: [7, 13], stars: [] };

export const CODE_INTROS: Record<CodeIntroKey, CodeIntro> = {
  sequence: show("sequence", [
    { id: "beep", look: "still", grid: WALK, program: [], mood: "wave" },
    { id: "steps", look: "run", grid: WALK, program: ["N", "N", "E"] },
    { id: "order", look: "run", grid: WALK, program: ["E", "N", "N"], mood: "oops" },
    { id: "steer", look: "steer", grid: WALK, program: [] },
    { id: "mine", look: "mine", grid: WALK, program: ["N", "N", "E"], mood: "proud" },
  ]),
  stars: show("stars", [
    { id: "shiny", look: "run", grid: STAR, program: ["E", "E"], mood: "wow" },
    { id: "waits", look: "run", grid: STAR, program: ["N", "N", "E", "E"], mood: "think" },
    { id: "first", look: "run", grid: STAR, program: ["E", "E", "N", "N"], mood: "cheer" },
    { id: "steer", look: "steer", grid: { size: 4, start: 15, goal: 1, walls: [10, 0], stars: [12] }, program: [] },
  ]),
  trace: show("trace", [
    { id: "shh", look: "still", grid: READ, program: ["N", "E", "E", "N"], mood: "sneak" },
    { id: "eyes", look: "ghost", grid: READ, program: ["N", "E", "E", "N"] },
    { id: "guess", look: "guess", grid: READ, program: ["E", "E", "N"] },
    { id: "around", look: "guess", grid: READ, program: ["N", "E", "S"] },
    { id: "head", look: "run", grid: READ, program: ["N", "E", "S"], mood: "proud" },
  ]),
  bug: show("bug", [
    { id: "ouch", look: "run", ...BUG, mood: "dizzy" },
    { id: "odd", look: "still", ...BUG, mark: true, mood: "think" },
    { id: "moth", look: "still", ...BUG, moth: true, mood: "wow" },
    { id: "fix", look: "fix", ...BUG },
    { id: "works", look: "run", grid: BUG.grid, program: BUG.program, mood: "cheer" },
  ]),
  loop: show("loop", [
    { id: "many", look: "run", grid: STAIRS, program: ["E", "N", "E", "N", "E", "N"], mood: "worried" },
    { id: "short", look: "run", grid: STAIRS, program: [{ times: 3, body: ["E", "N"] }], mood: "wow" },
    { id: "count", look: "count", grid: DOWN, program: [{ times: 3, body: ["W", "N"] }] },
    { id: "long", look: "run", grid: DOWN, program: [{ times: 3, body: ["W", "N"] }], mood: "cheer" },
  ]),
};
