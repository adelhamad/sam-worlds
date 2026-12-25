// Towers of cubes on a plan: copy a model (copy), or fit its three shadows (views).
import type { Question } from "../generators/types";
import { randInt } from "../rng";
import { PRINT_TASKS as S } from "../../strings/print/tasks";
import { grow, printQuestion, type PrintEnv, type Recipe } from "./env";
import { PRINT_DONE } from "./judge";
import type { CubesPayload } from "./types";
import { shadowsOf } from "./vox";

/** The towers stand side by side: one printable thing. */
export function oneGroup(towers: number[], size: number): boolean {
  const all = towers.flatMap((tall, i) => (tall > 0 ? [i] : []));
  const seen = new Set(all.slice(0, 1));
  for (const i of seen) {
    const x = i % size;
    for (const next of [i - size, i + size, x > 0 ? i - 1 : -1, x < size - 1 ? i + 1 : -1]) if ((towers[next] ?? 0) > 0) seen.add(next);
  }
  return all.length > 0 && seen.size === all.length;
}

function cubesQuestion(show: CubesPayload["show"], size: number, maxTall: number, towers: number[]): Question {
  const task = show === "model" ? "copy" : "views";
  const payload: CubesPayload = { tour: "print-cubes", task, explain: S[task].explain, show, size, maxTall, towers };
  const { front, side, top } = shadowsOf(towers, size);
  // Two builds with the same shadows are the same puzzle.
  const look = show === "model" ? towers.join("") : `${front.join("")}/${side.join("")}/${top.map(Number).join("")}`;
  return printQuestion(S[task], PRINT_DONE, payload, `${size}:${look}`);
}

const kinds = (numbers: number[]) => new Set(numbers).size;

function cubesAttempt(env: PrintEnv, show: CubesPayload["show"]): Question | null {
  const small = env.easier || env.level < 0.3;
  const size = small ? 2 : 3;
  const maxTall = small ? 3 : grow(env, 3, 4);
  const spots = small ? randInt(env.rng, 3, 4) : grow(env, 4, 7) + randInt(env.rng, -1, 1);
  const spread = Array.from({ length: size * size }, () => env.rng());
  const cut = [...spread].sort((a, b) => a - b)[spots - 1];
  const towers = spread.map((value) => (value <= cut ? randInt(env.rng, 1, maxTall) : 0));
  if (!oneGroup(towers, size) || kinds(towers.filter(Boolean)) < 2) return null;
  if (show === "views") {
    const { front, side } = shadowsOf(towers, size);
    if (kinds(front) < 2 && kinds(side) < 2) return null;
    if (!small && (kinds(front) < 2 || kinds(side) < 2)) return null;
  }
  return cubesQuestion(show, size, maxTall, towers);
}

export const COPY_RECIPE: Recipe = {
  attempt: (env) => cubesAttempt(env, "model"),
  floor: () => cubesQuestion("model", 2, 3, [3, 1, 2, 0]),
};
export const VIEWS_RECIPE: Recipe = {
  attempt: (env) => cubesAttempt(env, "views"),
  floor: () => cubesQuestion("views", 2, 3, [3, 1, 2, 0]),
};
