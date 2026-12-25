// "Set the numbers so the program makes this" (code): one to three stacked
// shapes that add up to a thing — a tower, a pawn, a lamp. Only numbers whose
// effect can be SEEN are open, so exactly one setting gives the model.
import type { Question } from "../generators/types";
import { pick, randInt, shuffle, type RNG } from "../rng";
import { PRINT_TASKS as S } from "../../strings/print/tasks";
import { chance, grow, printQuestion, type PrintEnv, type Recipe } from "./env";
import { codeAnswer, codeSolution, codeWith } from "./judge";
import { sameModel } from "./codeShape";
import type { CodeLine, CodePayload } from "./types";

type Open = CodePayload["open"][number];

const cylinder = (up: number, h: number, r: number): CodeLine => ({ shape: "cylinder", up, nums: { h, r } });
const cube = (up: number, w: number, d: number, h: number): CodeLine => ({ shape: "cube", up, nums: { w, d, h } });
/** A ball with its middle at `up`, so it sinks into what is below it. */
const sphere = (up: number, r: number): CodeLine => ({ shape: "sphere", up, nums: { r } });

type Maker = (n: (low: number, high: number) => number) => CodeLine[];

/** Things by number of shapes. Every one touches all the way up. */
const THINGS: Record<1 | 2 | 3, Maker[]> = {
  1: [
    (n) => [cylinder(0, n(2, 6), n(1, 4))], // tin, coin, pole
    (n) => [cube(0, n(2, 6), n(2, 5), n(1, 6))], // box, brick, tower
  ],
  2: [
    (n) => { const h = n(1, 2); return [cylinder(0, h, n(3, 4)), cylinder(h, n(3, 5), n(1, 2))]; }, // post on a foot
    (n) => { const h = n(2, 4); return [cylinder(0, h, n(1, 2)), cylinder(h, n(1, 2), n(3, 4))]; }, // mushroom, table
    (n) => { const h = n(3, 5); return [cylinder(0, h, 1), sphere(h, n(2, 3))]; }, // lollipop
    (n) => { const h = n(1, 2); const w = n(5, 6); return [cube(0, w, w, h), cylinder(h, n(3, 5), n(1, 2))]; }, // tower on a slab
    (n) => { const h = n(3, 4); return [cube(0, 4, n(2, 4), h), cube(h, 2, 2, n(1, 2))]; }, // robot: body and head
  ],
  3: [
    (n) => { const h = n(1, 2); const up = h + n(3, 4); return [cylinder(0, h, n(3, 4)), cylinder(h, up - h, 1), sphere(up, 2)]; }, // pawn
    (n) => { const up = 1 + n(3, 5); return [cylinder(0, 1, n(2, 3)), cylinder(1, up - 1, 1), cylinder(up, n(2, 3), n(3, 4))]; }, // table lamp
    (n) => { const a = n(1, 2); const b = a + n(3, 4); return [cylinder(0, a, 4), cylinder(a, b - a, n(1, 2)), cylinder(b, n(1, 2), 3)]; }, // rook
    (n) => { const a = n(1, 3); const b = a + n(1, 3); return [cylinder(0, a, 4), cylinder(a, b - a, 3), cylinder(b, n(1, 2), n(1, 2))]; }, // cake
    (n) => { const r = n(2, 3); const up = r * 2 + 1; return [sphere(r, r), sphere(up, 2), sphere(up + 2, 1)]; }, // snowman
    (n) => { const a = n(1, 2); const b = a + n(2, 4); return [cube(0, 6, 6, a), cylinder(a, b - a, 2), cube(b, n(3, 5), n(3, 5), 1)]; }, // little table on a slab
  ],
};

/** A dial for one number: a small range that holds the answer, and another number to begin with. */
function dial(rng: RNG, line: number, key: string, answer: number): Open {
  const low = key === "up" ? 0 : 1;
  const min = Math.max(low, answer - randInt(rng, 1, 3));
  const max = Math.max(min + 4, answer + 1);
  const others = Array.from({ length: max - min + 1 }, (_, i) => min + i).filter((value) => value !== answer);
  return { line, key, min, max, start: pick(rng, others) };
}

/** Exactly one setting of the dials makes the model. */
export function oneSetting(program: Pick<CodePayload, "lines" | "open">): boolean {
  const answer = codeSolution(program).join();
  const tryAll = (values: number[]): boolean => {
    const next = program.open[values.length];
    if (!next) return values.join() === answer || !sameModel(program.lines, codeWith(program, values));
    for (let value = next.min; value <= next.max; value++) if (!tryAll([...values, value])) return false;
    return true;
  };
  return tryAll([]);
}

function codeQuestion(lines: CodeLine[], open: Open[]): Question {
  const payload: CodePayload = { tour: "print-code", task: "code", explain: S.code.explain, lines, open };
  const program = lines.map((line) => `${line.shape}${line.up}:${Object.values(line.nums).join(",")}`).join("/");
  const asked = open.map(({ line, key }) => line + key).join(",");
  return printQuestion(lines.every((line) => line.shape === "cube") ? S.codeBox : S.code, codeAnswer(codeSolution(payload)), payload, `${program}?${asked}`);
}

/** Numbers the child may be asked for: sizes first; "how far up" and depth only once he knows the rest. */
function dials(env: PrintEnv, lines: CodeLine[]): Array<[number, string]> {
  return lines.flatMap((line, i) => {
    const sizes = Object.keys(line.nums).filter((key) => key !== "d" || env.level > 0.5);
    return [...sizes, ...(i > 0 && env.level > 0.3 ? ["up"] : [])].map((key): [number, string] => [i, key]);
  });
}

function codeAttempt(env: PrintEnv): Question | null {
  const shapes = env.easier ? 1 : (Math.min(3, grow(env, 1, 3) + Number(env.level > 0.15 && chance(env, 0.3))) as 1 | 2 | 3);
  const lines = pick(env.rng, THINGS[shapes])((low, high) => randInt(env.rng, low, high));
  const amount = env.easier ? 1 : grow(env, 1, 4);
  const chosen = shuffle(env.rng, dials(env, lines)).slice(0, amount);
  if (chosen.length < Math.min(amount, 2)) return null;
  const open = chosen
    .sort((a, b) => a[0] - b[0] || Number(a[1] !== "up") - Number(b[1] !== "up"))
    .map(([line, key]) => dial(env.rng, line, key, key === "up" ? lines[line].up : lines[line].nums[key]));
  return oneSetting({ lines, open }) ? codeQuestion(lines, open) : null;
}

export const CODE_RECIPE: Recipe = {
  attempt: codeAttempt,
  floor: () => codeQuestion([cylinder(0, 4, 2)], [{ line: 0, key: "h", start: 2, min: 1, max: 6 }]),
};
