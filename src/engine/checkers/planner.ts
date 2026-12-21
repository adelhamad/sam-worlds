// Checkers Club lesson planner — the entry point the generator registry calls.
// A whole lesson is planned at once (lessonPlan.ts); a single puzzle replaces a
// missed one (replacement.ts). Everything is deterministic from the seed.
import { mulberry32, type RNG } from "../rng";
import type { GenContext, Question } from "../generators/types";
import { ALL_KINDS } from "./boards";
import { planLesson } from "./lessonPlan";
import { CHECKERS_TASKS, makeSpec } from "./puzzles";
import { planReplacement } from "./replacement";
import type { CheckersReplace, CheckersSessionParams } from "./sessionParams";
import type { CheckersParams } from "./types";

/** The miss flow's pin, when it is well-formed. */
function replaceOf(params: CheckersSessionParams): CheckersReplace | undefined {
  const replace = params.replace;
  if (!replace || !CHECKERS_TASKS.includes(replace.task) || !ALL_KINDS.includes(replace.piece)) return undefined;
  return replace;
}

/**
 * Plan a whole lesson: `count` puzzles balanced across the lesson's tasks. Also
 * used with `count = 1` to replace a missed puzzle — then it avoids every key in
 * `excluded` (the session's seen keys), so the child gets a different board. A
 * whole lesson ignores `excluded`: checkers puzzles are repeatable and never
 * enter the seen history.
 */
export function planCheckersLesson(
  params: CheckersSessionParams, count: number, seed: number, ctx: GenContext, excluded: Iterable<string> = [],
): Question[] {
  if (count < 1) return [];
  const rng = mulberry32(seed);
  const spec = makeSpec(params);
  const questions = count === 1
    ? [planReplacement(spec, rng, ctx, new Set(excluded), replaceOf(params))]
    : planLesson(spec, count, rng, ctx);
  return questions.map((question, index) => ({ ...question, id: `checkers-${seed}-${index}` }));
}

/** Single-question form required by the generator registry. */
export function generateCheckers(params: CheckersParams, rng: RNG, ctx: GenContext): Question {
  return planCheckersLesson(params, 1, Math.floor(rng() * 0x7fffffff), ctx)[0];
}
