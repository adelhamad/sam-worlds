// Plans a whole Checkers Club lesson: every slot gets a task (a gentle opener,
// an even rotation, a mission to finish on), a checker kind and a difficulty,
// and no board appears twice.
import type { GenContext, Question } from "../generators/types";
import { pick, shuffle, type RNG } from "../rng";
import { asVariant, checkersKeys, clamp, isFresh } from "./boards";
import { CHECKERS_TASKS, MISSION_TASKS, buildPuzzle, heroesFor, type LessonSpec } from "./puzzles";
import type { CheckerKind, CheckersTask } from "./types";

/** Builds tried for one kind before moving on. */
const TRIES = 10;

const gentleness = (task: CheckersTask) => CHECKERS_TASKS.indexOf(task);

/** The gentlest task opens the lesson; its first mission (or else its hardest task) closes it. */
function bookends(tasks: CheckersTask[]): [CheckersTask, CheckersTask] {
  const byEase = [...tasks].sort((a, b) => gentleness(a) - gentleness(b));
  const opener = byEase[0];
  const closer = tasks.find((task) => task !== opener && MISSION_TASKS.includes(task)) ?? byEase[byEase.length - 1];
  return [opener, closer];
}

function noTriples(sequence: CheckersTask[]): boolean {
  return !sequence.some((task, i) => i >= 2 && task === sequence[i - 1] && task === sequence[i - 2]);
}

/** Fallback arrangement: always the most plentiful task that does not make three in a row. */
function spread(middle: CheckersTask[], opener: CheckersTask, closer: CheckersTask): CheckersTask[] {
  const left = [...middle];
  const out: CheckersTask[] = [opener];
  while (left.length) {
    const amount = (task: CheckersTask) => left.filter((other) => other === task).length;
    const fits = (task: CheckersTask) => noTriples([...out, task, ...(left.length === 1 ? [closer] : [])]);
    const choice = [...left].sort((a, b) => Number(fits(b)) - Number(fits(a)) || amount(b) - amount(a))[0];
    out.push(choice);
    left.splice(left.indexOf(choice), 1);
  }
  return [...out, closer];
}

/** The task of every slot: an even rotation through the lesson's tasks. */
export function planTasks(tasks: CheckersTask[], count: number, rng: RNG): CheckersTask[] {
  if (count <= 1) return [pick(rng, tasks)];
  const [opener, closer] = bookends(tasks);
  // The bookends are dealt first, so a short lesson still has both.
  const order = [...new Set([opener, closer, ...tasks])];
  const middle = Array.from({ length: count - 2 }, (_, i) => order[(i + 2) % order.length]);
  for (let attempt = 0; attempt < 40; attempt++) {
    const sequence = [opener, ...shuffle(rng, middle), closer];
    if (noTriples(sequence)) return sequence;
  }
  return spread(middle, opener, closer);
}

/** Deals each task's kinds in turn, so a lesson about men and kings practises both evenly. */
class Rota {
  private readonly queues = new Map<CheckersTask, CheckerKind[]>();

  constructor(private readonly spec: LessonSpec, private readonly rng: RNG) {}

  next(task: CheckersTask): CheckerKind {
    let queue = this.queues.get(task) ?? [];
    if (!queue.length) queue = shuffle(this.rng, heroesFor(task, this.spec));
    this.queues.set(task, queue.slice(1));
    return queue[0];
  }
}

/** Lessons warm up and then stretch: early slots a little easier, late ones a little harder. */
function slotDifficulty(difficulty: number, index: number, count: number): number {
  return clamp(difficulty + 0.3 * (index / Math.max(1, count - 1) - 0.5), 0, 1);
}

interface Fill {
  spec: LessonSpec;
  rng: RNG;
  seen: Set<string>;
}

function freshPuzzle(fill: Fill, task: CheckersTask, kinds: CheckerKind[], ctx: GenContext, tries: number): Question | null {
  for (const kind of kinds) {
    for (let i = 0; i < tries; i++) {
      const question = buildPuzzle(task, kind, fill.spec, fill.rng, ctx);
      if (isFresh(question, fill.seen)) return question;
    }
  }
  return null;
}

/** The slot's own task and kind when possible; a lesson is never a question short. */
function fillSlot(fill: Fill, task: CheckersTask, kind: CheckerKind, ctx: GenContext): Question {
  const { spec, rng } = fill;
  const own = freshPuzzle(fill, task, [kind], ctx, TRIES);
  if (own) return own;
  // This difficulty has no board left: look across all of them.
  const anyLevel = { difficulty: rng(), easier: false };
  const wider = freshPuzzle(fill, task, heroesFor(task, spec), anyLevel, TRIES * 2);
  if (wider) return wider;
  for (const other of shuffle(rng, spec.tasks.filter((name) => name !== task))) {
    const question = freshPuzzle(fill, other, heroesFor(other, spec), ctx, TRIES);
    if (question) return question;
  }
  return asVariant(buildPuzzle(task, kind, spec, rng, anyLevel), fill.seen);
}

/** `count` puzzles (always exactly `count`), balanced across the lesson's tasks and kinds. */
export function planLesson(spec: LessonSpec, count: number, rng: RNG, ctx: GenContext): Question[] {
  const sequence = planTasks(spec.tasks, count, rng);
  const rota = new Rota(spec, rng);
  const fill: Fill = { spec, rng, seen: new Set() };
  return sequence.map((task, index) => {
    const slotCtx = { ...ctx, difficulty: slotDifficulty(ctx.difficulty, index, count) };
    const question = fillSlot(fill, task, rota.next(task), slotCtx);
    checkersKeys(question).forEach((key) => fill.seen.add(key));
    return question;
  });
}
