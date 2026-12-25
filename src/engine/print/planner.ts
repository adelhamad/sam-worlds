// STUB — replaced by the engine work.
import type { GenContext, GeneratorParams, Question } from "../generators/types";
import type { RNG } from "../rng";
import type { PrintParams, PrintTask } from "./types";

export type PrintSessionParams = PrintParams & { replace?: { task?: PrintTask; template?: string; answer?: string } };

export function planPrintLesson(_params: PrintSessionParams, _count: number, _seed: number, _ctx: GenContext, _excluded: Iterable<string> = []): Question[] {
  return [];
}
export function generatePrint(params: PrintParams, rng: RNG, ctx: GenContext): Question {
  return planPrintLesson(params, 1, Math.floor(rng() * 0x7fffffff), ctx)[0];
}
export function printSessionParams(_question: Question | undefined, params: GeneratorParams): GeneratorParams {
  return params;
}
