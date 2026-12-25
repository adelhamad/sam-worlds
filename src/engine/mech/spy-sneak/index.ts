// spy-sneak — plan a path through a museum at night: from Pogo to the door,
// one square at a time, never into the light of a sleepy robot lamp.
//   L1 lamps and exhibits · L2 a key first · L3 no step to spare ·
//   L4 lamps that shine on every first or every second step (1, 2, 1, 2 …)
// A layout is thrown at random and kept only if the solver finds it fair and
// worth thinking about; `check` proves the same from the payload alone.
import { pick, randInt, shuffle, type RNG } from "../../rng";
import type { BuildEnv, Mechanic, MechPuzzle } from "../types";
import {
  beamOf, corners, cornerRoutes, SNEAK_DONE, solveSneak, walk,
  type Beat, type Dir, type SneakLamp, type SneakMap, type SpySneakPayload,
} from "./grid";

export * from "./grid";

interface Recipe {
  w: number;
  h: number;
  blocks: number;
  lamps: number;
  key: boolean;
  /** Fewest steps the shortest way must take. */
  steps: number;
}

function recipe({ level, difficulty, easier }: BuildEnv): Recipe {
  const d = easier ? 0 : difficulty;
  const big = d >= 0.5 ? 6 : 5;
  if (level <= 1) return { w: 5, h: 5, blocks: d > 0.6 ? 5 : 4, lamps: 2, key: false, steps: d > 0.6 ? 6 : 5 };
  if (level === 2) return { w: big, h: 5, blocks: d > 0.6 ? 5 : 4, lamps: 2, key: true, steps: 7 };
  if (level === 3) return { w: 6, h: 5, blocks: d > 0.3 && d <= 0.6 ? 4 : 5, lamps: 2, key: d > 0.3, steps: 7 };
  return { w: big, h: 5, blocks: d > 0.6 ? 5 : 4, lamps: d > 0.3 ? 3 : 2, key: d > 0.6, steps: d > 0.6 ? 8 : 6 };
}

const LAMP_THROWS = 30;

/** Put one more lamp where its light is tidy (see `untidy`); null when no throw lands. */
function addLamp(map: SneakMap, free: readonly number[], beat: SneakLamp["beat"], rng: RNG): SneakMap | null {
  for (let i = 0; i < LAMP_THROWS; i++) {
    const lamp: SneakLamp = { at: pick(rng, free), dir: randInt(rng, 0, 3) as Dir, reach: pick(rng, [2, 3, 3, 4]), beat };
    const next = { ...map, lamps: [...map.lamps, lamp] };
    if (!map.lamps.some((other) => other.at === lamp.at) && !untidy(next)) return next;
  }
  return null;
}

/** Throw everything on the floor; many throws are no good. */
function scatter(level: number, plan: Recipe, rng: RNG): SneakMap | null {
  const { w, h } = plan;
  const start = (h - 1) * w + randInt(rng, 0, w - 1);
  const door = randInt(rng, 0, w - 1);
  const free = shuffle(rng, Array.from({ length: w * h }, (_, i) => i).filter((cell) => cell !== start && cell !== door));
  const blocks = free.splice(0, plan.blocks).sort((a, b) => a - b);
  const key = plan.key ? free.splice(0, 1)[0] : null;
  let map: SneakMap | null = { w, h, start, door, blocks, lamps: [], key, budget: null };
  for (let i = 0; i < plan.lamps && map; i++) map = addLamp(map, free, level === 4 ? ((i % 2) + 1) as Beat : 0, rng);
  return map;
}

/** Beams people can read: at least two squares long, never crossing, never on Pogo, the key or the door. */
function untidy(map: SneakMap): string | null {
  const beams = map.lamps.map((lamp) => beamOf(map, lamp));
  if (beams.some((beam) => beam.length < 2)) return "a lamp lights fewer than two squares";
  const lit = beams.flat();
  if (new Set(lit).size !== lit.length) return "two beams cross";
  if (lit.some((cell) => cell === map.start || cell === map.door || cell === map.key)) return "Pogo, the key or the door is in the light";
  return null;
}

/** Another way exists that is longer than the shortest one: the footprints have to be counted. */
function hasLongerWay(map: SneakMap, best: number[]): boolean {
  const open = { ...map, budget: null };
  return best.slice(1, -1).some((without) => without !== map.key && (solveSneak(open, { without })?.length ?? 0) > best.length);
}

/** Why this museum is not worth sneaking through at this level (null = it is). */
function dull(map: SneakMap, best: number[], level: number): string | null {
  if (new Set(best).size !== best.length) return "the shortest way crosses itself";
  if (corners(best) < 2) return "the way has fewer than two corners";
  const careless = solveSneak(map, { lampsOff: true });
  if (!careless || walk({ ...map, budget: null }, careless).end !== "light") return "the lamps do not matter";
  if (cornerRoutes(map).some((route) => walk({ ...map, budget: null }, route).end === "door")) return "a one-corner route works";
  if (map.key !== null && solveSneak(map, { noKey: true })?.includes(map.key)) return "the key lies on the way";
  if (level === 3 && !hasLongerWay(map, best)) return "there is no longer way to avoid";
  if (level === 4 && solveSneak({ ...map, lamps: map.lamps.map((lamp) => ({ ...lamp, beat: 0 })) })) return "the beat does not matter";
  return null;
}

const PROMPTS = ["Draw a dark path to the door!", "Get the key, then find the door!", "Reach the door. Count your steps!", "Same number means light! Sneak to the door."];
const HINTS = [
  "Go around the light, one dark square at a time.",
  "First plan a way to the key, then to the door.",
  "Look for the shortest way in the dark.",
  "Step 1 must miss light 1. Step 2 must miss light 2.",
];
const LAST = PROMPTS.length - 1;
const KEY_PROMPT = "Key first, then the door. Count steps!";

function keyOf(map: SneakMap): string {
  const lamps = map.lamps.map((lamp) => `${lamp.at}.${lamp.dir}.${lamp.reach}.${lamp.beat}`).sort((a, b) => a.localeCompare(b));
  return [`${map.w}x${map.h}`, map.start, map.door, map.blocks.join("."), lamps.join("_"), map.key ?? "", map.budget ?? ""].join("|");
}

function build(env: BuildEnv): MechPuzzle<SpySneakPayload> {
  const { level, rng } = env;
  const plan = recipe(env);
  // Roughly one throw in a few hundred is kept, so this always ends quickly.
  for (;;) {
    const map = scatter(level, plan, rng);
    if (!map) continue;
    const solution = solveSneak(map);
    if (!solution || solution.length - 1 < plan.steps || dull(map, solution, level)) continue;
    if (level === 3) map.budget = solution.length - 1;
    const at = Math.min(level - 1, LAST);
    return {
      prompt: level === 3 && map.key !== null ? KEY_PROMPT : PROMPTS[at],
      payload: { tour: "spy-sneak", level, ...map, solution },
      answer: SNEAK_DONE, key: keyOf(map), hint: HINTS[at],
    };
  }
}

function check({ payload: map, answer, key }: MechPuzzle<SpySneakPayload>, level: number): string[] {
  const out: string[] = [];
  if (answer !== SNEAK_DONE) out.push("answer drifted");
  if (key !== keyOf(map)) out.push("key does not describe the museum");
  const best = solveSneak(map);
  if (!best) return [...out, "no way to the door"];
  if (walk(map, map.solution).end !== "door") out.push("the stored solution does not reach the door");
  if (map.solution.length !== best.length) out.push("the stored solution is not a shortest way");
  if ((map.budget !== null) !== (level === 3)) out.push("budget on the wrong level");
  if (map.budget !== null && map.budget !== best.length - 1) out.push("budget is not the shortest way");
  if (level === 1 && map.key !== null) out.push("a key at level 1");
  if (level === 2 && map.key === null) out.push("no key at level 2");
  if (map.lamps.some((lamp) => (lamp.beat !== 0) !== (level === 4))) out.push("blinking lamps on the wrong level");
  const things = [map.start, map.door, ...map.blocks, ...map.lamps.map((lamp) => lamp.at), ...(map.key === null ? [] : [map.key])];
  if (new Set(things).size !== things.length) out.push("two things on one square");
  const problem = untidy(map) ?? dull(map, best, level);
  if (problem) out.push(problem);
  return out;
}

export const spySneak: Mechanic<SpySneakPayload> = { id: "spy-sneak", selfSubmit: true, build, check };
