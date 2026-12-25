// Lesson planner of the mechanic courses. A whole lesson is planned at once: an
// even rotation through the lesson's mechanics and kit templates (a mechanic
// opens and closes it, never three of a kind in a row) on a gentle difficulty
// ramp. A single question replaces a missed one with the same skill.
import type { GenContext, GeneratorParams, Question } from "../generators/types";
import { kitPayload } from "../kit/types";
import { mulberry32, pick, shuffle, type RNG } from "../rng";
import { freshQuestion, mechKeys, type Source } from "./questions";
import { mechPayload, type MechId, type MechParams } from "./types";

interface MechReplace {
  id?: MechId;
  level?: number;
  template?: string;
  /** A missed kit question's answer — its replacement prefers a different one. */
  answer?: string;
}

/** Stage params plus the pin the miss flow adds for a replacement. */
export type MechSessionParams = MechParams & { replace?: MechReplace };

export function sourcesOf(params: MechParams): Source[] {
  return [
    ...params.tasks.map((slot): Source => ({ kind: "mech", slot })),
    ...(params.kit ?? []).map((template): Source => ({ kind: "kit", template })),
  ];
}

const hasTriple = (row: Source[]) => row.some((source, i) => i >= 2 && source === row[i - 1] && source === row[i - 2]);

/** The source of every slot. Mechanics carry the lesson: kit cards fill at most a third of it. */
export function planSources(sources: Source[], count: number, rng: RNG): Source[] {
  const mechs = sources.filter((source) => source.kind === "mech");
  const kits = shuffle(rng, sources.filter((source) => source.kind === "kit"));
  const cards = mechs.length ? Math.min(kits.length, Math.floor(count / 3)) : count;
  const opener = mechs[0] ?? kits[0];
  const closer = mechs[mechs.length - 1] ?? kits[0];
  const middle: Source[] = kits.slice(0, cards);
  const rota = mechs.length ? mechs : kits;
  const free = Math.max(0, count - 2 - middle.length);
  for (let i = 0; i < free; i++) middle.push(rota[(i + 1) % rota.length]);
  let row = [opener, ...shuffle(rng, middle), closer];
  for (let attempt = 0; attempt < 60 && hasTriple(row); attempt++) row = [opener, ...shuffle(rng, middle), closer];
  return row;
}

function pinnedSource(params: MechSessionParams, rng: RNG): Source {
  const sources = sourcesOf(params);
  const { replace } = params;
  const same = sources.find((source) => (source.kind === "mech"
    ? source.slot.id === replace?.id && source.slot.level === replace?.level
    : source.template.id === replace?.template));
  return same ?? pick(rng, sources);
}

/**
 * `count` questions for a lesson. With `count = 1` it replaces a missed question:
 * the same mechanic and level (`params.replace`), another puzzle, no key in
 * `excluded`. A whole lesson ignores `excluded` (repeatable questions).
 */
export function planMechLesson(params: MechSessionParams, count: number, seed: number, ctx: GenContext, excluded: Iterable<string> = []): Question[] {
  if (count < 1) return [];
  const rng = mulberry32(seed);
  const seen = new Set(count === 1 ? excluded : []);
  const row = count === 1 ? [pinnedSource(params, rng)] : planSources(sourcesOf(params), count, rng);
  return row.map((source, index) => {
    const ramp = count === 1 ? 0 : 0.3 * (index / (count - 1) - 0.5);
    const difficulty = Math.min(1, Math.max(0, ctx.difficulty + ramp));
    const question = freshQuestion(source, rng, { ...ctx, difficulty }, seen, params.replace?.answer);
    mechKeys(question).forEach((key) => seen.add(key));
    return { ...question, id: `${params.course}-${seed}-${index}` };
  });
}

/** Single-question form required by the generator registry. */
export function generateMech(params: MechParams, rng: RNG, ctx: GenContext): Question {
  return planMechLesson(params, 1, Math.floor(rng() * 0x7fffffff), ctx)[0];
}

/** Pin a replacement to the puzzle type that was just missed ("new values, same skill"). */
export function mechSessionParams(question: Question | undefined, params: GeneratorParams): GeneratorParams {
  const mech = mechPayload(question);
  if (mech) return { ...params, replace: { id: mech.tour, level: mech.level } satisfies MechReplace };
  const kit = kitPayload(question);
  if (!kit || !question) return params;
  return { ...params, replace: { template: kit.template, answer: question.answer } satisfies MechReplace };
}
