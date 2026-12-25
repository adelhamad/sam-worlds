// "Fill the layer with one line" — either a shape the child knows or a blob
// grown by a walk that never crosses itself (so a line surely exists).
import type { Question } from "../generators/types";
import { lerp } from "../generators/types";
import { pick, randInt, shuffle } from "../rng";
import { PRINT_TASKS as S } from "../../strings/print/tasks";
import { chance, grow, printQuestion, type PrintEnv, type Recipe } from "./env";
import { PRINT_DONE } from "./judge";
import { PATH_SHAPES } from "./pathShapes";
import { bends, links, luck, mowable, openCells, solvePath, type Layer } from "./pathSolver";
import type { PathPayload } from "./types";

interface Found {
  layer: Layer;
  line: number[];
}

/** Above this level a carefree walk should rarely get there: the child must plan. */
const TRICKY = 0.45;

function pathQuestion({ layer, line }: Found, tricky: boolean): Question {
  const words = tricky ? S.pathTricky : S.path;
  const payload: PathPayload = { tour: "print-path", task: "path", explain: words.explain, ...layer, start: line[0], solution: line };
  return printQuestion(words, PRINT_DONE, payload, `${layer.w}x${layer.h}:${layer.cells}@${line[0]}`);
}

/** Above this level "row by row, turn at the end" never does the job. */
const LAWN = 0.25;

export const layerOf = (rows: string[]): Layer => ({ w: rows[0].length, h: rows.length, cells: rows.join("").replace(/#/g, "1").replace(/\./g, "0") });

function knownShape(env: PrintEnv, room: [number, number]): Found | null {
  const fits = PATH_SHAPES.filter(({ rows }) => {
    const size = openCells(layerOf(rows)).length;
    return size >= room[0] && size <= room[1];
  });
  if (!fits.length) return null;
  const { rows } = pick(env.rng, fits);
  const layer = layerOf(chance(env, 0.5) ? rows : rows.map((row) => Array.from(row).reverse().join("")));
  for (const start of shuffle(env.rng, openCells(layer))) {
    if (env.level > LAWN && mowable(layer, start)) continue;
    const line = solvePath(layer, start, env.rng);
    if (line) return { layer, line };
  }
  return null;
}

/** Cut away empty rows and columns around the walk. */
function crop(w: number, line: number[]): Found {
  const cols = line.map((cell) => cell % w);
  const rows = line.map((cell) => Math.floor(cell / w));
  const [left, top] = [Math.min(...cols), Math.min(...rows)];
  const [wide, high] = [Math.max(...cols) - left + 1, Math.max(...rows) - top + 1];
  const moved = line.map((_, i) => (rows[i] - top) * wide + cols[i] - left);
  const on = new Set(moved);
  const cells = Array.from({ length: wide * high }, (_, i) => (on.has(i) ? "1" : "0")).join("");
  return { layer: { w: wide, h: high, cells }, line: moved };
}

function walkedShape(env: PrintEnv, size: number): Found | null {
  const w = size <= 8 ? 3 : grow(env, 4, 5);
  const h = Math.min(6, Math.max(3, Math.ceil(size / w) + randInt(env.rng, 0, 1)));
  if (size > w * h) return null;
  const near = links({ w, h, cells: "1".repeat(w * h) });
  const line = [randInt(env.rng, 0, w * h - 1)];
  const used = new Set(line);
  const room = (cell: number) => near[cell].filter((next) => !used.has(next)).length;
  while (line.length < size) {
    const free = near[line[line.length - 1]].filter((cell) => !used.has(cell));
    if (!free.length) return null;
    // Hugging what is already there keeps the blob round instead of stringy.
    const next = shuffle(env.rng, free).sort((a, b) => room(a) - room(b))[chance(env, 0.75) ? 0 : free.length - 1];
    line.push(next);
    used.add(next);
  }
  return crop(w, line);
}

function pathAttempt(env: PrintEnv): Question | null {
  const room: [number, number] = env.easier ? [6, 9] : [grow(env, 6, 16), grow(env, 10, 25)];
  const found = chance(env, 0.5) ? knownShape(env, room) : walkedShape(env, randInt(env.rng, room[0], room[1]));
  if (!found) return null;
  const { layer, line } = found;
  if (layer.w < 3 || layer.h < 3 || !layer.cells.includes("0")) return null;
  if (bends(line) < grow(env, 3, 7)) return null;
  const easy = luck(layer, line[0], env.rng);
  if (easy > lerp(0.9, 0.2, env.level)) return null;
  if (env.level > LAWN && mowable(layer, line[0])) return null;
  return pathQuestion(found, !env.easier && env.level > TRICKY);
}

export const PATH_RECIPE: Recipe = {
  attempt: pathAttempt,
  // A ring, entered at any corner.
  floor: (env) => {
    const layer = layerOf(["###", "#.#", "###"]);
    return pathQuestion({ layer, line: solvePath(layer, pick(env.rng, [0, 2, 6, 8]), env.rng) as number[] }, false);
  },
};
