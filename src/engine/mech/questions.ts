// Building and replacing single questions of a mechanic course.
import type { GenContext, Question } from "../generators/types";
import { planKitLesson, type KitSessionParams } from "../kit/planner";
import type { KitTemplate } from "../kit/types";
import type { RNG } from "../rng";
import { mechanicOf } from "./registry";
import type { MechSlot } from "./types";

/** One thing a lesson slot can ask: a mechanic at a level, or a kit template. */
export type Source = { kind: "mech"; slot: MechSlot } | { kind: "kit"; template: KitTemplate };

/** Must match questionKeys in engine/generators/index.ts (the audit checks it). */
export function mechKeys(q: Question): string[] {
  const visible = `visible:${JSON.stringify([q.prompt, q.answer, q.payload ?? null])}`;
  return q.dedupeKey ? [`subject:${q.dedupeKey}`, visible] : [visible];
}

export const isFresh = (q: Question, seen: ReadonlySet<string>) => !mechKeys(q).some((key) => seen.has(key));

/** The same puzzle under a numbered subject, for a session that has truly seen everything. */
function asVariant(q: Question, seen: ReadonlySet<string>): Question {
  let n = 2;
  while (seen.has(`subject:${q.dedupeKey}#${n}`)) n++;
  return { ...q, dedupeKey: `${q.dedupeKey}#${n}` };
}

function buildMech(slot: MechSlot, rng: RNG, ctx: GenContext): Question {
  const puzzle = mechanicOf(slot.id).build({ level: slot.level, rng, difficulty: ctx.difficulty, easier: ctx.easier });
  return {
    id: "", prompt: puzzle.prompt, answer: puzzle.answer, choices: [], hint: puzzle.hint,
    dedupeKey: `${slot.id}:${slot.level}:${puzzle.key}`, repeatable: true, inputMode: "tour",
    payload: puzzle.payload as unknown as Record<string, unknown>,
  };
}

function buildKit(template: KitTemplate, rng: RNG, ctx: GenContext, seen: ReadonlySet<string>, avoid?: string): Question {
  const params: KitSessionParams = { templates: [template], review: [], replace: { template: template.id, answer: avoid } };
  return planKitLesson(params, 1, Math.floor(rng() * 0x7fffffff), ctx, seen)[0];
}

const SAME_LEVEL = 24;
const ANY_DIFFICULTY = 60;

/** A question of `source` the session has not seen: at the asked difficulty, then at any. */
export function freshQuestion(source: Source, rng: RNG, ctx: GenContext, seen: ReadonlySet<string>, avoid?: string): Question {
  const draw = (level: GenContext) => (source.kind === "mech" ? buildMech(source.slot, rng, level) : buildKit(source.template, rng, level, seen, avoid));
  let question = draw(ctx);
  for (let i = 0; i < SAME_LEVEL + ANY_DIFFICULTY && !isFresh(question, seen); i++) {
    question = draw(i < SAME_LEVEL ? ctx : { difficulty: rng(), easier: false });
  }
  return isFresh(question, seen) ? question : asVariant(question, seen);
}
