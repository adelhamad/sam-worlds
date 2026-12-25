// fossil-find — bones hide under a sand grid; the number at each row and column
// counts them (contract: ../types.ts). Every puzzle has one solution, reachable
// by looking at one line at a time (./logic.ts).
import { FOSSILFIND } from "../../../strings/mech/fossil-find";
import { pick, randInt, shuffle, type RNG } from "../../rng";
import type { BuildEnv, MechBase, Mechanic } from "../types";
import { clueOf, countLines, countSolutions, deduce, easyLines, type Clues, type Given, type Step } from "./logic";

export interface FossilFindPayload extends MechBase, Clues {
  tour: "fossil-find";
}

/** The answer: one digit per square, rows joined by "/" ("0110/1000/…"; 1 = bone). */
export function digAnswer(n: number, isBone: (cell: number) => boolean): string {
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (__, c) => (isBone(r * n + c) ? "1" : "0")).join("")).join("/");
}

export const parseDig = (answer: string): boolean[] => [...answer.replaceAll("/", "")].map((digit) => digit === "1");

interface LevelSpec {
  n: number;
  /** Lines solved at a glance: at least / at most. */
  easy: [min: number, max: number];
  given: [min: number, max: number];
  /** Length of the chain of thoughts. */
  rounds: [min: number, max: number];
  /** Share of squares with a bone. */
  fill: [min: number, max: number];
}

const SPECS: LevelSpec[] = [
  { n: 4, easy: [3, 5], given: [0, 0], rounds: [2, 3], fill: [0.3, 0.7] },
  { n: 5, easy: [2, 4], given: [0, 0], rounds: [3, 4], fill: [0.3, 0.68] },
  { n: 5, easy: [0, 1], given: [1, 2], rounds: [3, 6], fill: [0.32, 0.64] },
  { n: 6, easy: [0, 2], given: [0, 2], rounds: [4, 7], fill: [0.32, 0.62] },
];

const specOf = (level: number) => SPECS[Math.min(SPECS.length, Math.max(1, level)) - 1];
const within = (value: number, [min, max]: [number, number]) => value >= min && value <= max;

/**
 * Bones whose counts alone settle them: every row's bones are a part of the next
 * bigger row's (then the rows are shuffled). `noise` flips some squares: those
 * grids need an already dug square.
 */
function hideBones(n: number, noise: number, rng: RNG): boolean[] {
  const order = shuffle(rng, Array.from({ length: n }, (_, c) => c));
  const sizes = Array.from({ length: n }, () => randInt(rng, 0, n));
  const bones = sizes.flatMap((size) => Array.from({ length: n }, (_, c) => order[c] < size));
  for (let i = 0; i < noise; i++) {
    const cell = randInt(rng, 0, n * n - 1);
    bones[cell] = !bones[cell];
  }
  return bones;
}

/** Dig up squares until logic gets through (null = needs more than `most`). */
function digHelp(clues: Clues, bones: boolean[], most: number, rng: RNG): Clues | null {
  let current = clues;
  for (;;) {
    const { solved, known } = deduce(current);
    if (solved) return current;
    if (current.given.length >= most) return null;
    const cell = pick(rng, known.flatMap((state, i) => (state < 0 ? [i] : [])));
    const given: Given[] = [...current.given, [cell, bones[cell] ? 1 : 0]];
    current = { ...current, given: given.sort((a, b) => a[0] - b[0]) };
  }
}

function problemsOf(clues: Clues, spec: LevelSpec): string[] {
  const { solved, rounds } = deduce(clues);
  const total = clues.rows.reduce((sum, count) => sum + count, 0);
  const out: string[] = [];
  if (!solved) out.push("logic gets stuck");
  if (clues.n !== spec.n) out.push(`size ${clues.n}`);
  if (!within(easyLines(clues), spec.easy)) out.push(`${easyLines(clues)} easy lines`);
  if (!within(clues.given.length, spec.given)) out.push(`${clues.given.length} dug squares`);
  if (!within(rounds, spec.rounds)) out.push(`${rounds} rounds`);
  if (!within(total / clues.n ** 2, spec.fill)) out.push(`${total} bones`);
  return out;
}

/** How long the chain of thoughts should be for this child, right now. */
function wantedRounds([min, max]: [number, number], { difficulty, easier }: BuildEnv): number {
  return easier ? min : min + Math.round(difficulty * (Math.min(max, min + 2) - min));
}

const BACKUP = ["1111/0100/0100/0000", "11111/01110/00100/00100/00000", "11110/10100/01100/00100/00100", "111110/011100/001000/001000/111100/001100"];
const TRIES = 1500;
/** After this many tries any puzzle of the level will do. */
const ENOUGH = 150;

function findClues(env: BuildEnv): Clues {
  const spec = specOf(env.level);
  const wanted = wantedRounds(spec.rounds, env);
  let spare: Clues | null = null;
  for (let attempt = 0; attempt < TRIES; attempt++) {
    const most = spec.given[1];
    const bones = hideBones(spec.n, most ? randInt(env.rng, 1, 5) : 0, env.rng);
    const clues = digHelp({ n: spec.n, ...countLines(spec.n, bones), given: [] }, bones, most, env.rng);
    if (!clues || problemsOf(clues, spec).length) continue;
    const { rounds } = deduce(clues);
    if (rounds === wanted) return clues;
    if (spare && attempt > ENOUGH) return spare;
    // The nearest puzzle of this level, if the wished one is rare.
    if (!spare || Math.abs(rounds - wanted) < Math.abs(deduce(spare).rounds - wanted)) spare = clues;
  }
  if (spare) return spare;
  const bones = parseDig(BACKUP[Math.min(4, Math.max(1, env.level)) - 1]);
  return digHelp({ n: spec.n, ...countLines(spec.n, bones), given: [] }, bones, spec.n ** 2, env.rng) as Clues;
}

/** The line to look at first: one that shows bones, if there is one. */
export function firstStep(clues: Clues): Step {
  const start = deduce(clues).steps.filter((step) => step.round === 1);
  return start.find((step) => step.bone === 1) ?? start[0];
}

function hintOf(clues: Clues): string {
  const { line, bone, missing } = firstStep(clues);
  const clue = clueOf(clues, line);
  const name = line < clues.n ? FOSSILFIND.row(line + 1) : FOSSILFIND.column(line - clues.n + 1);
  if (clue === 0) return FOSSILFIND.hint.none(name);
  if (clue === clues.n) return FOSSILFIND.hint.all(name, clue);
  if (!bone) return FOSSILFIND.hint.done(name, clue);
  return missing === clue ? FOSSILFIND.hint.only(name, clue) : FOSSILFIND.hint.rest(name, missing);
}

export const fossilFind: Mechanic<FossilFindPayload> = {
  id: "fossil-find",
  selfSubmit: false,
  build: (env) => {
    const clues = findClues(env);
    const { known } = deduce(clues);
    const answer = digAnswer(clues.n, (cell) => known[cell] === 1);
    return {
      prompt: FOSSILFIND.prompt,
      payload: { tour: "fossil-find", level: env.level, ...clues },
      answer,
      key: `${answer}:${clues.given.map(([cell]) => cell).join(",")}`,
      hint: hintOf(clues),
    };
  },
  check: ({ payload, answer, hint }, level) => {
    const problems = problemsOf(payload, specOf(level));
    const { known } = deduce(payload);
    if (digAnswer(payload.n, (cell) => known[cell] === 1) !== answer) problems.push("logic finds another answer");
    const solutions = countSolutions(payload);
    if (solutions !== 1) problems.push(`${solutions ? "several" : "no"} solutions`);
    const { rows, cols } = countLines(payload.n, parseDig(answer));
    if (`${rows}|${cols}` !== `${payload.rows}|${payload.cols}`) problems.push("the numbers do not count the bones");
    if (payload.given.length && countSolutions({ ...payload, given: [] }) === 1) problems.push("the dug square is not needed");
    if (hint !== hintOf(payload)) problems.push("hint drifted");
    return problems;
  },
};
