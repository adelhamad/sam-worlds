// Pins a Checkers Club replacement puzzle to the skill that was just missed
// (answer-integrity rule 1: "new values, same skill").
import type { GeneratorParams, Question } from "../generators/types";
import { checkersPayload, type CheckerKind, type CheckersParams, type CheckersTask } from "./types";

export interface CheckersReplace {
  /** Task of the missed puzzle — the replacement keeps it. */
  task: CheckersTask;
  piece: CheckerKind;
}

/** Stage params plus the optional pin the miss flow adds for a replacement. */
export type CheckersSessionParams = CheckersParams & { replace?: CheckersReplace };

export function checkersSessionParams(question: Question | undefined, params: GeneratorParams): GeneratorParams {
  const payload = checkersPayload(question);
  if (!payload) return params;
  return { ...params, replace: { task: payload.task, piece: payload.piece } satisfies CheckersReplace };
}
