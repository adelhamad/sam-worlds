// fossil-tracks — a dinosaur crossed the mud in a repeating pattern of steps;
// the child works out where the next (or a washed-away) print belongs.
import { FOSSILTRACKS } from "../../../strings/mech/fossil-tracks";
import { pick, randInt, type RNG } from "../../rng";
import type { BuildEnv, Mechanic, MechPuzzle } from "../types";
import { routes, type Route } from "./routes";
import {
  askedAnimal, askedCount, bridgesGap, fittingPatterns, isJump, solveTracks, solveTrail, tracksAnswer,
  type Animal, type Foot, type FossilTracksPayload, type Move,
} from "./trail";

export type { FossilTracksPayload } from "./trail";

const S = FOSSILTRACKS;
type Plan = Omit<FossilTracksPayload, "tour" | "level" | "guessable">;

export function moveName({ dx, dy }: Move): string {
  const sideways = dx > 0 ? S.side.right : S.side.left;
  const vertical = dy < 0 ? S.side.up : S.side.down;
  if (dx !== 0 && dy !== 0) return S.corner(vertical, sideways);
  const way = dx !== 0 ? sideways : vertical;
  return isJump({ dx, dy }) ? S.jump(way) : way;
}

/** A random walk; every pattern is as likely as any other, however many places it fits. */
function pickRoute(rng: RNG, options: { level: number; length: number; count: number; size: number }, wanted: (pattern: Move[]) => boolean): Route {
  const all = routes(options.level, options.length, options.count, options.size);
  return pick(rng, pick(rng, all.filter((group) => wanted(group[0].pattern))));
}

const anyFoot = (rng: RNG): Foot => (rng() < 0.6 ? "three" : "round");
const isCorner = (move: Move) => move.dx !== 0 && move.dy !== 0;

function planPlain({ level, difficulty, easier, rng }: BuildEnv): Plan {
  const foot = anyFoot(rng);
  const gentle = easier || rng() > 0.25 + difficulty * 0.6;
  let next = 2;
  let shown = randInt(rng, 5, 6);
  let length = 2;
  if (level === 1) {
    next = gentle ? 1 : 2;
    if (next === 2) shown = 5;
  } else if (!gentle) {
    length = 3;
    shown = 7;
  }
  const size = length === 3 ? 6 : 5;
  const { path } = pickRoute(rng, { level, length, count: shown + next, size }, (pattern) => level === 1 || pattern.some(isCorner) || length === 3);
  return { size, animals: [{ foot, trail: path.slice(0, shown) }], ask: foot, next };
}

/** Is every move of the pattern still visible somewhere, once print `gap` is gone? */
const allMovesShown = (length: number, shown: number, gap: number) =>
  Array.from({ length }, (_, phase) => phase).every((phase) => {
    for (let i = phase; i < shown - 1; i += length) if (i !== gap && i !== gap - 1) return true;
    return false;
  });

/** Never doubles back: the easiest kind of trail to read. */
const forward = (pattern: Move[]) => pattern.every((a) => pattern.every((b) => a.dx * b.dx + a.dy * b.dy >= 0));

interface GapKind { length: number; shown: number; next: number; fits: (pattern: Move[]) => boolean }

function gapKind({ difficulty, easier, rng }: BuildEnv): GapKind {
  const mood = easier ? 0 : rng() * 0.6 + difficulty * 0.6;
  if (mood < 0.4) return { length: 2, shown: 5, next: 1, fits: forward };
  if (mood < 0.8) return { length: 2, shown: 6, next: rng() < 0.5 ? 1 : 2, fits: () => true };
  return { length: 3, shown: 7, next: rng() < difficulty ? 2 : 1, fits: () => true };
}

function planGap(env: BuildEnv): Plan {
  const { level, rng } = env;
  const size = 6;
  const { length, shown, next, fits } = gapKind(env);
  for (;;) {
    const foot = anyFoot(rng);
    const { path } = pickRoute(rng, { level, length, count: shown + next, size }, (pattern) => pattern.some(isJump) && fits(pattern));
    const gap = randInt(rng, 2, shown - 3);
    const trail = path.slice(0, shown).map((sq, i) => (i === gap ? null : sq));
    const plan: Plan = { size, animals: [{ foot, trail }], ask: foot, next };
    const payload: FossilTracksPayload = { tour: "fossil-tracks", level, ...plan };
    const bridging = path.filter((sq, i) => i >= shown && bridgesGap(payload, sq));
    if (allMovesShown(length, shown, gap) && bridging.length === 0 && solveTrail(trail, next, size, level)) return plan;
  }
}

/** How tangled two trails are: neighbouring prints of the two animals. */
function closeness(a: readonly number[], b: readonly number[], size: number): number {
  const near = (p: number, q: number) => Math.max(Math.abs((p % size) - (q % size)), Math.abs(Math.floor(p / size) - Math.floor(q / size))) === 1;
  return a.reduce((sum, p) => sum + b.filter((q) => near(p, q)).length, 0);
}

function planTwo({ level, difficulty, easier, rng }: BuildEnv): Plan {
  const size = 6;
  const hard = !easier && rng() < difficulty * 0.7;
  const next = hard || easier || rng() > 0.6 ? 2 : 3;
  const shown = hard ? 7 : 5;
  const ask: Foot = rng() < 0.5 ? "three" : "round";
  // routes of level 2 have no jumps: the tangle of two trails is the new idea here
  const kind = !easier && rng() < difficulty * 0.5 ? level : 2;
  const { path } = pickRoute(rng, { level: kind, length: hard ? 3 : 2, count: shown + next, size }, () => true);
  let best: number[] | null = null;
  let bestScore = -1;
  for (let i = 0; i < 400 && (i < 40 || best === null); i++) {
    const other = pickRoute(rng, { level: 2, length: 2, count: randInt(rng, 4, 6), size }, () => true).path;
    if (other.some((sq) => path.includes(sq))) continue;
    const score = closeness(path, other, size);
    if (score > bestScore) [best, bestScore] = [other, score];
  }
  const animals: Animal[] = [{ foot: ask, trail: path.slice(0, shown) }];
  if (best) animals.push({ foot: ask === "three" ? "round" : "three", trail: best });
  return { size, animals, ask, next };
}

function promptOf(plan: Plan, level: number): string {
  if (level >= 4) return S.prompt.follow(plan.ask, plan.next);
  if (level === 3) return plan.next === 1 ? S.prompt.gapOne : S.prompt.gapMore(plan.next);
  return plan.next === 1 ? S.prompt.one : S.prompt.more(plan.next);
}

function planFor(env: BuildEnv): Plan {
  if (env.level >= 4) return planTwo(env);
  return env.level === 3 ? planGap(env) : planPlain(env);
}

function build(env: BuildEnv): MechPuzzle<FossilTracksPayload> {
  const { level } = env;
  const plan = planFor(env);
  const payload: FossilTracksPayload = { tour: "fossil-tracks", level, ...plan };
  if (askedCount(payload) === 1) payload.guessable = true;
  const { path, asked, pattern } = solveTracks(payload)!;
  return {
    prompt: promptOf(plan, level), payload,
    answer: tracksAnswer(payload, asked.map((i) => path[i])),
    key: `${plan.size}:${plan.animals.map(({ foot, trail }) => foot + trail.map((sq) => sq ?? "x").join("-")).join("+")}:${plan.ask}:${plan.next}`,
    hint: S.hint(pattern.map(moveName)),
  };
}

function checkLook(payload: FossilTracksPayload, level: number): string[] {
  const out: string[] = [];
  const { size, animals, ask, next } = payload;
  const shown = animals.flatMap((animal) => animal.trail).filter((sq): sq is number => sq !== null);
  const gaps = animals.flatMap((animal) => animal.trail).filter((sq) => sq === null).length;
  if (new Set(shown).size !== shown.length) out.push("two prints on one square");
  if (shown.some((sq) => sq < 0 || sq >= size * size)) out.push("a print off the mud");
  if (size > (level === 1 ? 5 : 6)) out.push(`grid ${size} is too big for level ${level}`);
  if (animals.length !== (level >= 4 ? 2 : 1)) out.push(`${animals.length} animals`);
  if (animals.filter((animal) => animal.foot === ask).length !== 1) out.push("the asked dinosaur is not clear");
  if (gaps !== (level === 3 ? 1 : 0)) out.push(`${gaps} gaps`);
  if (next < 1 || next > 3) out.push(`asks for ${next} next prints`);
  return out;
}

function check({ payload, answer }: MechPuzzle<FossilTracksPayload>, level: number): string[] {
  const out = checkLook(payload, level);
  const { trail } = askedAnimal(payload);
  // Every pattern of the level's kinds that fits the shown prints must lead to the same squares.
  const solution = solveTracks(payload);
  if (!solution) return [...out, `${fittingPatterns(trail, payload.size, level).length} patterns fit and do not agree`];
  const squares = solution.asked.map((i) => solution.path[i]);
  const taken = new Set(payload.animals.flatMap((animal) => animal.trail));
  if (squares.some((sq) => taken.has(sq))) out.push("an asked square already has a print");
  if (new Set(squares).size !== squares.length) out.push("an asked square twice");
  if (trail.length - 1 < solution.pattern.length * 2) out.push("the pattern is not shown twice");
  if (tracksAnswer(payload, squares) !== squares.join("-") || answer !== squares.join("-")) out.push("answer drifted");
  // The gap may be filled first or last; both must give the same string.
  if (trail.includes(null) && tracksAnswer(payload, [...squares.slice(1), squares[0]]) !== answer) out.push("the gap must count in any order");
  if ((squares.length === 1) !== (payload.guessable === true)) out.push("guessable flag");
  return out;
}

export const fossilTracks: Mechanic<FossilTracksPayload> = { id: "fossil-tracks", selfSubmit: false, build, check };
