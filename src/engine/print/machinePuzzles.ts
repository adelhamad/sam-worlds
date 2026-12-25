// "Put the parts back" (parts) and "drive the nozzle" (drive).
import type { Question } from "../generators/types";
import { randInt, shuffle } from "../rng";
import { PRINT_TASKS as S } from "../../strings/print/tasks";
import { chance, grow, printQuestion, type PrintEnv, type Recipe } from "./env";
import { driveAnswer, partsAnswer } from "./judge";
import type { DrivePayload, PartId, PartsPayload } from "./types";

export const PARTS: PartId[] = ["nozzle", "bed", "spool", "tube", "rail", "screw", "fan", "screen"];
/** The parts a first look at a printer shows. */
const CORE: PartId[] = ["nozzle", "bed", "spool"];

function partsQuestion(missing: PartId[], extras: PartId[], byJob: boolean, env: PrintEnv): Question {
  const words = byJob ? S.partsByJob : S.parts;
  const payload: PartsPayload = {
    tour: "print-parts", task: "parts", explain: words.explain, byJob, missing, tray: shuffle(env.rng, [...missing, ...extras]),
  };
  const print = `${[...missing].sort().join(",")}+${[...extras].sort().join(",")}${byJob ? ":job" : ""}`;
  return printQuestion(words, partsAnswer(Object.fromEntries(missing.map((part) => [part, part]))), payload, print);
}

function partsAttempt(env: PrintEnv): Question | null {
  const amount = env.easier ? 3 : grow(env, 3, 5);
  const order = shuffle(env.rng, PARTS);
  const missing = order.slice(0, amount);
  if (env.level < 0.2 && missing.filter((part) => CORE.includes(part)).length < 2) return null;
  const extras = order.slice(amount, amount + (env.easier ? 0 : grow(env, 0, 2)));
  return partsQuestion(missing, extras, !env.easier && env.level > 0.5 && chance(env, 0.75), env);
}

export const PARTS_RECIPE: Recipe = {
  attempt: partsAttempt,
  floor: (env) => partsQuestion(shuffle(env.rng, CORE), [], false, env),
};

type Spot = [number, number, number];

function driveQuestion(size: number, start: Spot, goal: Spot, show: DrivePayload["show"]): Question {
  const words = show === "star" ? S.driveStar : S.driveCode;
  const payload: DrivePayload = { tour: "print-drive", task: "drive", explain: words.explain, size, start, goal, show };
  return printQuestion(words, driveAnswer(goal), payload, `${size}:${start.join("")}>${goal.join("")}:${show}`);
}

function driveAttempt(env: PrintEnv): Question | null {
  const size = env.easier ? 3 : grow(env, 3, 5);
  const spot = (): Spot => [randInt(env.rng, 0, size), randInt(env.rng, 0, size), randInt(env.rng, 0, size)];
  const [start, goal] = [spot(), spot()];
  const steps = goal.map((value, axis) => Math.abs(value - start[axis]));
  const axes = steps.filter(Boolean).length;
  const far = steps.reduce((sum, step) => sum + step, 0);
  if (axes < (env.level > 0.35 ? 3 : 2) || far < 3 || far > grow(env, 5, 12)) return null;
  return driveQuestion(size, start, goal, !env.easier && env.level > 0.45 ? "code" : "star");
}

export const DRIVE_RECIPE: Recipe = {
  attempt: driveAttempt,
  floor: () => driveQuestion(3, [0, 0, 0], [2, 1, 1], "star"),
};
