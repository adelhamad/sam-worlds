// Plans a whole Print Lab lesson: it opens with the lesson's first task (gentle)
// and ends on its last (a big hands-on puzzle); in between the tasks take turns
// and each card template gets one slot — cards are the side dish here. The
// difficulty climbs over the lesson and no puzzle appears twice.
import type { GenContext, Question } from "../generators/types";
import { asVariant, codeKeys as questionIdentity, isFresh } from "../code/grids";
import { kitQuestion } from "../code/kitSlots";
import { slotDifficulty } from "../code/lessonPlan";
import { pick, shuffle, type RNG } from "../rng";
import { buildPuzzle, flavourOf, lessonSources, type LessonSpec, type Source } from "./puzzles";
import type { PrintTask } from "./types";

/** Builds tried at the slot's difficulty, then at any difficulty, before a numbered variant. */
const TRIES = 14;
const ANY_LEVEL = 24;
/** Of the first tries, this many insist on something the lesson has not shown. */
const NEW_FLAVOUR = 10;

/** Card slots: one per template; more only when a one-task lesson needs breathers (never three alike in a row). */
function kitSlots(spec: LessonSpec, count: number): number {
  const breathers = spec.tasks.length === 1 && spec.kit.length ? Math.ceil((count - 2) / 3) : 0;
  return Math.min(Math.max(spec.kit.length, breathers), count - 1);
}

const sourceId = (source: Source) => (source.kind === "task" ? source.task : `kit:${source.template.id}`);

/** Lower = nicer: three alike in a row is bad, two cards side by side is dull. */
function bumps(sequence: Source[]): number {
  let total = 0;
  for (let i = 1; i < sequence.length; i++) {
    const same = sourceId(sequence[i]) === sourceId(sequence[i - 1]);
    if (same && i > 1 && sourceId(sequence[i]) === sourceId(sequence[i - 2])) total += 20;
    if (sequence[i].kind === "kit" && sequence[i - 1].kind === "kit") total += 1;
    if (same) total += 0.1;
  }
  return total;
}

/** The source of every slot. */
export function planSources(spec: LessonSpec, count: number, rng: RNG): Source[] {
  const all = lessonSources(spec);
  if (count <= 1 || !spec.tasks.length) return Array.from({ length: count }, (_, i) => all[i % all.length]);
  const tasks = all.filter((source) => source.kind === "task");
  const cards = all.filter((source) => source.kind === "kit");
  const [opener, closer] = [tasks[0], tasks[tasks.length - 1]];
  const cardSlots = Math.min(kitSlots(spec, count), count - 2);
  // The first and last slot are dealt already, so the rotation starts after them.
  const order = [...new Set([opener, closer, ...tasks])];
  const taskAt = (i: number) => order[(i + (order.length > 1 ? 2 : 0)) % order.length];
  const middle = Array.from({ length: count - 2 }, (_, i) => (i < cardSlots ? cards[i % cards.length] : taskAt(i - cardSlots)));
  let best = [opener, ...middle, closer];
  let cost = Infinity;
  for (let i = 0; i < 60 && cost > 0; i++) {
    const sequence = [opener, ...shuffle(rng, middle), closer];
    const now = bumps(sequence);
    if (now < cost) [best, cost] = [sequence, now];
  }
  return best;
}

interface Fill {
  spec: LessonSpec;
  rng: RNG;
  /** Identity keys and flavours already used. */
  seen: Set<string>;
}

/** A fresh puzzle of `task`: at the slot's difficulty, then at any, then a numbered variant. */
export function freshPuzzle({ spec, rng, seen }: Fill, task: PrintTask, ctx: GenContext, anyLevel = ANY_LEVEL): Question {
  let fallback: Question | null = null;
  let last = buildPuzzle(task, spec, rng, ctx);
  for (let i = 0; i < TRIES + anyLevel; i++) {
    if (isFresh(last, seen)) {
      const flavour = flavourOf(last);
      if (!flavour || !seen.has(flavour)) return last;
      fallback ??= last;
    }
    if (fallback && i >= NEW_FLAVOUR) return fallback;
    last = buildPuzzle(task, spec, rng, i < TRIES ? ctx : { difficulty: rng(), easier: false });
  }
  return fallback ?? asVariant(last, seen);
}

export function fillSource(fill: Fill, source: Source, ctx: GenContext): Question {
  return source.kind === "kit"
    ? kitQuestion(source.template, fill.rng, ctx, fill.seen, TRIES)
    : freshPuzzle(fill, source.task, ctx);
}

/** Always exactly `count` questions. Ignores the session's seen keys: a replay plans the same lesson. */
export function planLesson(spec: LessonSpec, count: number, rng: RNG, ctx: GenContext): Question[] {
  const fill: Fill = { spec, rng, seen: new Set() };
  return planSources(spec, count, rng).map((source, index) => {
    const question = fillSource(fill, source, { ...ctx, difficulty: slotDifficulty(ctx.difficulty, index, count) });
    questionIdentity(question).forEach((key) => fill.seen.add(key));
    const flavour = flavourOf(question);
    if (flavour) fill.seen.add(flavour);
    return question;
  });
}

/** The miss flow's pin: the missed question's task, or its kit template id. */
export interface PrintReplace {
  task?: PrintTask;
  template?: string;
  /** A missed card question's answer — its replacement prefers a different one. */
  answer?: string;
}

/** Answer-integrity rule 1: the same task (or template) on a DIFFERENT puzzle, none the session has shown. */
export function planReplacement(spec: LessonSpec, rng: RNG, ctx: GenContext, seen: Set<string>, replace?: PrintReplace): Question {
  const template = replace?.template ? spec.kit.find((entry) => entry.id === replace.template) : undefined;
  if (template) return kitQuestion(template, rng, ctx, seen, 30, replace?.answer);
  const pinned: Source | undefined = replace?.task ? { kind: "task", task: replace.task } : undefined;
  const source = pinned ?? pick(rng, lessonSources(spec));
  return source.kind === "kit"
    ? kitQuestion(source.template, rng, ctx, seen, 30)
    : freshPuzzle({ spec, rng, seen }, source.task, ctx, 60);
}
