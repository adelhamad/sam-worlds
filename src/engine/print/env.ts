// Shared pieces of the Print Lab puzzle generators: the build environment, the
// question factory and the sample-then-fall-back loop.
import type { Question } from "../generators/types";
import type { RNG } from "../rng";
import type { TaskWords } from "../../strings/print/tasks";
import type { PrintPayload, PrintTask } from "./types";

/** Everything one puzzle generator needs. */
export interface PrintEnv {
  rng: RNG;
  /** 0..1 — how big and tricky the puzzle may be (session difficulty plus how long ago the task was first taught). */
  level: number;
  /** Set after repeated misses: the smallest, clearest puzzle. */
  easier: boolean;
}

/** Whole number growing with the level: `low` at 0, `high` at 1. */
export function grow(env: PrintEnv, low: number, high: number): number {
  return Math.round(low + (high - low) * env.level);
}

export const chance = (env: PrintEnv, p: number): boolean => env.rng() < p;

/** `print` = identity of the puzzle: two questions with the same one are the same puzzle. */
export function printQuestion(words: Pick<TaskWords, "prompt" | "hint">, answer: string, payload: PrintPayload, print: string): Question {
  return {
    id: "",
    prompt: words.prompt,
    answer,
    choices: [],
    hint: words.hint,
    inputMode: "tour",
    repeatable: true,
    dedupeKey: `print:${payload.task}:${print}`,
    payload: payload as unknown as Record<string, unknown>,
  };
}

/** How one task's puzzles are made. */
export interface Recipe {
  /** Sample one puzzle; null when it does not pass the task's checks. */
  attempt: (env: PrintEnv) => Question | null;
  /** A hand-built puzzle that is always valid — the last resort. */
  floor: (env: PrintEnv) => Question;
}

export interface BuildStats {
  built: number;
  tries: number;
  floors: number;
}

/** Diagnostics only (scripts/audit-print.ts prints them): how hard each generator had to work. */
export const buildStats = new Map<PrintTask, BuildStats>();

const TRIES = 80;

/** Sample at the asked level, then gentler and gentler, then the floor: never comes back empty. */
export function buildWithFallback(task: PrintTask, env: PrintEnv, recipe: Recipe): Question {
  const stats = buildStats.get(task) ?? { built: 0, tries: 0, floors: 0 };
  buildStats.set(task, stats);
  stats.built++;
  for (let i = 0; i < TRIES * 2; i++) {
    stats.tries++;
    const level = i < TRIES ? env.level : env.level * (1 - (i - TRIES) / TRIES);
    const question = recipe.attempt({ ...env, level });
    if (question) return question;
  }
  stats.floors++;
  return recipe.floor(env);
}
