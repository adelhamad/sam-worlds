// "Tip it so nothing droops": a catalogue of block things, each looked at in all
// 24 ways it can lie. A puzzle starts in a bad way that is one or two tips from
// a good one.
import type { Question } from "../generators/types";
import { pick } from "../rng";
import { PRINT_TASKS as S } from "../../strings/print/tasks";
import { chance, grow, printQuestion, type PrintEnv, type Recipe } from "./env";
import { PRINT_DONE } from "./judge";
import { connected } from "./layerShapes";
import type { Tumble, TurnPayload, Vox } from "./types";
import { drooping, makeVox, tumble, voxKey } from "./vox";

/** [x, y, z, width, depth, height] */
type Block = [number, number, number, number, number, number];

function build(blocks: Block[]): Vox {
  const size = [0, 1, 2].map((axis) => Math.max(...blocks.map((block) => block[axis] + block[axis + 3]))) as [number, number, number];
  return makeVox(size, (x, y, z) => blocks.some(([bx, by, bz, w, d, h]) => x >= bx && x < bx + w && y >= by && y < by + d && z >= bz && z < bz + h));
}

const table = (w: number, d: number, tall: number): Block[] => [
  [0, 0, tall, w, d, 1], [0, 0, 0, 1, 1, tall], [w - 1, 0, 0, 1, 1, tall], [0, d - 1, 0, 1, 1, tall], [w - 1, d - 1, 0, 1, 1, tall],
];
const tee = (arms: number, tall: number, deep: number): Block[] => [[0, 0, tall, arms * 2 + 1, deep, 1], [arms, 0, 0, 1, deep, tall]];
const mushroom = (cap: number, stem: number, tall: number): Block[] => [[0, 0, tall, cap, cap, 1], [(cap - stem) / 2, (cap - stem) / 2, 0, stem, stem, tall]];
const gate = (gap: number, tall: number, deep: number): Block[] => [[0, 0, tall, gap + 2, deep, 1], [0, 0, 0, 1, deep, tall], [gap + 1, 0, 0, 1, deep, tall]];

const SHAPES: Array<{ name: string; blocks: Block[] }> = [
  ...[[4, 3, 2], [4, 4, 2], [4, 4, 3], [5, 3, 2], [5, 4, 2], [3, 5, 3]].map(([w, d, h]) => ({ name: "table", blocks: table(w, d, h) })),
  ...[[2, 2, 1], [2, 3, 1], [2, 3, 2], [2, 4, 1], [2, 2, 2]].map(([a, h, d]) => ({ name: "tee", blocks: tee(a, h, d) })),
  ...[[3, 1, 2], [3, 1, 3], [5, 1, 3], [4, 2, 2], [4, 2, 3], [5, 3, 2], [5, 1, 2]].map(([c, s, h]) => ({ name: "mushroom", blocks: mushroom(c, s, h) })),
  ...[[3, 2, 1], [3, 3, 1], [3, 2, 2], [3, 3, 2], [2, 3, 3]].map(([g, h, d]) => ({ name: "gate", blocks: gate(g, h, d) })),
  { name: "chair", blocks: [...table(3, 3, 2), [0, 2, 3, 3, 1, 2]] },
  { name: "chair", blocks: [...table(4, 4, 2), [0, 3, 3, 4, 1, 2]] },
  { name: "stool", blocks: [[0, 0, 2, 3, 3, 1], [1, 1, 1, 1, 1, 1], [0, 0, 0, 3, 3, 1]] },
  { name: "hook", blocks: [[0, 0, 0, 1, 1, 5], [1, 0, 4, 3, 1, 1], [3, 0, 3, 1, 1, 1]] },
  { name: "hook", blocks: [[0, 0, 0, 1, 2, 4], [1, 0, 3, 3, 2, 1], [3, 0, 1, 1, 2, 2]] },
  { name: "effe", blocks: [[0, 0, 0, 1, 1, 5], [1, 0, 4, 3, 1, 1], [1, 0, 2, 2, 1, 1]] },
  { name: "effe", blocks: [[0, 0, 0, 1, 2, 5], [1, 0, 4, 3, 2, 1], [1, 0, 2, 3, 2, 1]] },
  { name: "ell", blocks: [[0, 0, 0, 1, 1, 4], [1, 0, 0, 3, 1, 1]] },
  { name: "ell", blocks: [[0, 0, 0, 1, 2, 3], [1, 0, 0, 4, 2, 1]] },
  { name: "plane", blocks: [[2, 0, 1, 1, 5, 1], [0, 3, 1, 5, 1, 1], [1, 0, 1, 3, 1, 1], [2, 0, 2, 1, 1, 1]] },
  { name: "hammer", blocks: [[1, 0, 0, 1, 1, 4], [0, 0, 4, 4, 1, 1], [0, 0, 5, 2, 1, 1]] },
  { name: "bench", blocks: [[0, 0, 2, 5, 2, 1], [0, 0, 0, 1, 2, 2], [4, 0, 0, 1, 2, 2], [0, 1, 3, 5, 1, 1]] },
  { name: "sofa", blocks: [[0, 0, 0, 5, 2, 1], [0, 2, 0, 5, 1, 3], [0, 0, 1, 1, 2, 1], [4, 0, 1, 1, 2, 1]] },
  { name: "bowl", blocks: [[0, 0, 0, 4, 4, 1], [0, 0, 1, 4, 1, 1], [0, 3, 1, 4, 1, 1], [0, 0, 1, 1, 4, 1], [3, 0, 1, 1, 4, 1]] },
  { name: "crown", blocks: [[0, 0, 0, 5, 3, 1], [0, 0, 1, 1, 3, 2], [2, 0, 1, 1, 3, 2], [4, 0, 1, 1, 3, 2]] },
  { name: "tower", blocks: [[0, 0, 0, 3, 3, 1], [1, 1, 1, 1, 1, 2], [0, 0, 3, 3, 3, 1], [0, 0, 4, 1, 1, 1], [2, 0, 4, 1, 1, 1], [0, 2, 4, 1, 1, 1], [2, 2, 4, 1, 1, 1]] },
  { name: "lamp", blocks: [[1, 1, 0, 2, 2, 1], [1, 1, 1, 1, 1, 2], [0, 0, 3, 4, 4, 1]] },
  { name: "dog", blocks: [[0, 0, 2, 4, 2, 1], [0, 0, 0, 1, 1, 2], [3, 0, 0, 1, 1, 2], [0, 1, 0, 1, 1, 2], [3, 1, 0, 1, 1, 2], [3, 0, 3, 2, 2, 1]] },
];

const WAYS: Tumble[] = ["left", "right", "front", "back"];

interface Lie {
  vox: Vox;
  droop: number;
  /** Fewest tips to a best way. */
  tips: Tumble[];
  /** Every single tip that lands in a best way. */
  oneTip: Tumble[];
}

interface Thing {
  name: string;
  best: number;
  /** Every different way it can lie. */
  lies: Lie[];
}

function study({ name, blocks }: { name: string; blocks: Block[] }): Thing {
  const lies = new Map<string, Vox>();
  const queue = [build(blocks)];
  lies.set(voxKey(queue[0]), queue[0]);
  for (const vox of queue) for (const way of WAYS) {
    const next = tumble(vox, way);
    if (lies.has(voxKey(next))) continue;
    lies.set(voxKey(next), next);
    queue.push(next);
  }
  const droops = new Map([...lies].map(([key, vox]) => [key, drooping(vox).length]));
  const best = Math.min(...droops.values());
  const good = (vox: Vox) => droops.get(voxKey(vox)) === best;
  const tipsFrom = (vox: Vox): Tumble[] => {
    if (good(vox)) return [];
    const one = WAYS.find((way) => good(tumble(vox, way)));
    if (one) return [one];
    for (const first of WAYS) {
      const half = tumble(vox, first);
      const second = WAYS.find((way) => good(tumble(half, way)));
      if (second) return [first, second];
    }
    return [];
  };
  return { name, best, lies: [...lies].map(([key, vox]) => ({ vox, droop: droops.get(key) as number, tips: tipsFrom(vox), oneTip: WAYS.filter((way) => good(tumble(vox, way))) })) };
}

let catalogue: Thing[] | null = null;

/** Things with an (almost) support-free way to print; worked out once. */
export function things(): Thing[] {
  catalogue ??= SHAPES.map(study).filter((thing) => thing.best <= 1 && connected(thing.lies[0].vox));
  return catalogue;
}

function turnQuestion(lie: Lie, best: number, showDroop: boolean, solution = lie.tips): Question {
  const words = best === 0 ? S.turn : S.turnFew;
  const payload: TurnPayload = { tour: "print-turn", task: "turn", explain: words.explain, vox: lie.vox, best, showDroop, solution };
  return printQuestion(words, PRINT_DONE, payload, voxKey(lie.vox));
}

function turnAttempt(env: PrintEnv): Question | null {
  const thing = pick(env.rng, things());
  const bad = thing.lies.filter((lie) => lie.droop >= thing.best + grow(env, 2, 3));
  // Some need two tips. For the others the way is drawn first and must matter: no button is a habit that always works.
  const twice = env.level > 0.25 && chance(env, 0.4);
  const way = pick(env.rng, WAYS);
  const fits = bad.filter(({ tips, oneTip }) => (twice ? tips.length === 2 : oneTip.includes(way) && oneTip.length <= 2));
  const good = thing.lies.filter((lie) => lie.droop === thing.best).length;
  if (!fits.length || (env.level > 0.5 && good * 2 > thing.lies.length)) return null;
  const lie = pick(env.rng, fits);
  return turnQuestion(lie, thing.best, env.level < 0.45, twice ? lie.tips : [way]);
}

export const TURN_RECIPE: Recipe = {
  attempt: turnAttempt,
  floor: () => {
    const thing = things()[0];
    return turnQuestion(thing.lies.filter((lie) => lie.tips.length && lie.droop > thing.best + 1)[0], thing.best, true);
  },
};
