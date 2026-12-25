// Print Lab lesson planner — the entry point the course registry calls. A whole
// lesson is planned at once; a single question replaces a missed one
// (lessonPlan.ts). Everything is deterministic from the seed.
import { mulberry32, type RNG } from "../rng";
import type { GenContext, GeneratorParams, Question } from "../generators/types";
import { kitPayload } from "../kit/types";
import { planLesson, planReplacement, type PrintReplace } from "./lessonPlan";
import { makeSpec, PRINT_TASK_IDS } from "./puzzles";
import { printPayload, type PrintParams } from "./types";

/** Stage params plus the optional pin the miss flow adds for a replacement. */
export type PrintSessionParams = PrintParams & { replace?: PrintReplace };

const known = (replace: PrintReplace | undefined): PrintReplace | undefined =>
  (replace?.task && !PRINT_TASK_IDS.includes(replace.task) ? { ...replace, task: undefined } : replace);

/**
 * `count` puzzles for a lesson. With `count = 1`: the replacement of a missed
 * puzzle — same task (`params.replace`), no key in `excluded`. A whole lesson
 * ignores `excluded` (repeatable questions; a replay plans the same lesson).
 */
export function planPrintLesson(
  params: PrintSessionParams, count: number, seed: number, ctx: GenContext, excluded: Iterable<string> = [],
): Question[] {
  if (count < 1) return [];
  const rng = mulberry32(seed);
  const spec = makeSpec(params);
  const questions = count === 1
    ? [planReplacement(spec, rng, ctx, new Set(excluded), known(params.replace))]
    : planLesson(spec, count, rng, ctx);
  return questions.map((question, index) => ({ ...question, id: `print-${seed}-${index}` }));
}

/** Single-question form required by the generator registry. */
export function generatePrint(params: PrintParams, rng: RNG, ctx: GenContext): Question {
  return planPrintLesson(params, 1, Math.floor(rng() * 0x7fffffff), ctx)[0];
}

/** Pin a replacement to the task (or card template) that was just missed ("new values, same skill"). */
export function printSessionParams(question: Question | undefined, params: GeneratorParams): GeneratorParams {
  const print = printPayload(question);
  if (print) return { ...params, replace: { task: print.task } satisfies PrintReplace };
  const kit = kitPayload(question);
  if (!kit || !question) return params;
  return { ...params, replace: { template: kit.template, answer: question.answer } satisfies PrintReplace };
}
