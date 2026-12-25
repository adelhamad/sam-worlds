// spy-recall — Kim's game. The child studies a desk, a shutter closes, and it
// opens on a changed desk. L1 one thing is gone, L2 two are gone, L3 two swapped
// places, L4 one is gone and a new one lies there. The child repairs the desk
// (thing + place) and / or taps the places that changed.
import { pick, shuffle, type RNG } from "../../rng";
import type { BuildEnv, MechBase, Mechanic } from "../types";
import { isRecallThing, RECALL_THINGS, type RecallThing } from "./things";

export type { RecallThing } from "./things";

export const RECALL_COLS = 4;

/** One entry per place on the desk, row by row; null = nothing lies there. */
export type RecallDesk = (RecallThing | null)[];

export interface SpyRecallPayload extends MechBase {
  tour: "spy-recall";
  before: RecallDesk;
  after: RecallDesk;
  /** Things on offer: the missing ones among others that were never there. */
  tray: RecallThing[];
  /** How many things to put back, and how many places to tap. */
  put: number;
  tap: number;
}

export interface Placed {
  place: number;
  thing: RecallThing;
}

/** What changed between the two desks. */
export interface RecallChange {
  /** Gone from the desk, with the place where each one belongs. */
  missing: Placed[];
  /** Places the child has to tap: a new thing, or a thing that swapped. */
  taps: number[];
}

/** The one canonical answer string: tapped places first, then thing + place. */
export function recallAnswer(placed: readonly Placed[], tapped: readonly number[]): string {
  const taps = [...tapped].sort((a, b) => a - b).map((place) => `!${place}`);
  const puts = [...placed].sort((a, b) => a.place - b.place).map(({ place, thing }) => `${place}=${thing}`);
  return [...taps, ...puts].join(",");
}

export function recallChange({ before, after }: Pick<SpyRecallPayload, "before" | "after">): RecallChange {
  const missing: Placed[] = [];
  const taps: number[] = [];
  before.forEach((thing, place) => {
    if (thing && !after.includes(thing)) missing.push({ place, thing });
  });
  after.forEach((thing, place) => {
    if (thing && thing !== before[place]) taps.push(place);
  });
  return { missing, taps };
}

interface LevelSpec {
  things: number;
  gone: number;
  fresh: number;
  swap: boolean;
  tray: number;
  prompt: string;
  hints: string[];
}

const LEVELS: LevelSpec[] = [
  {
    things: 5, gone: 1, fresh: 0, swap: false, tray: 4, prompt: "One thing will vanish. Put it back!",
    hints: ["Say each thing out loud, row by row, before you close.", "Point at each thing and say its name."],
  },
  {
    things: 6, gone: 2, fresh: 0, swap: false, tray: 5, prompt: "Two things will vanish. Put them back!",
    hints: ["Say the top row, then the bottom row, like a song.", "Count the things first. Then name them row by row."],
  },
  {
    things: 6, gone: 0, fresh: 0, swap: true, tray: 0, prompt: "Two things will swap. Tap them both!",
    hints: ["Remember neighbours: who lies next to whom?", "Make a little story along each row."],
  },
  {
    things: 8, gone: 1, fresh: 1, swap: false, tray: 4, prompt: "One will vanish. One will be new!",
    hints: ["Make a little story along each row.", "Name each row out loud. Then look for the stranger."],
  },
];

const specOf = (level: number) => LEVELS[Math.min(LEVELS.length, Math.max(1, level)) - 1];

/** Two rows are enough for up to six things; a third row makes places harder. */
function rowsFor(spec: LevelSpec, { difficulty, easier }: BuildEnv): number {
  if (spec.things > 6) return 3;
  return spec.things === 6 && difficulty > 0.6 && !easier ? 3 : 2;
}

function changeDesk(spec: LevelSpec, before: RecallDesk, spare: RecallThing[], rng: RNG): RecallDesk {
  const after = [...before];
  const used = shuffle(rng, before.flatMap((thing, place) => (thing ? [place] : [])));
  if (spec.swap) {
    const [a, b] = used;
    [after[a], after[b]] = [before[b], before[a]];
    return after;
  }
  used.slice(0, spec.gone).forEach((place) => { after[place] = null; });
  // A new thing never takes the place of a missing one: that place must stay free.
  const free = shuffle(rng, before.flatMap((thing, place) => (thing ? [] : [place])));
  free.slice(0, spec.fresh).forEach((place, i) => { after[place] = spare[i]; });
  return after;
}

function build(env: BuildEnv) {
  const { level, easier, rng } = env;
  const spec = specOf(level);
  const count = spec.things - (easier ? 1 : 0);
  const places = rowsFor(spec, env) * RECALL_COLS;
  const deck = shuffle(rng, RECALL_THINGS);
  const spare = deck.slice(count);
  const spots = shuffle(rng, Array.from({ length: places }, (_, i) => i)).slice(0, count);
  const before: RecallDesk = Array.from({ length: places }, () => null);
  spots.forEach((place, i) => { before[place] = deck[i]; });
  const after = changeDesk(spec, before, spare, rng);
  const { missing, taps } = recallChange({ before, after });
  const decoys = spare.slice(spec.fresh, spec.fresh + spec.tray - spec.gone);
  const tray = spec.tray ? shuffle(rng, [...missing.map(({ thing }) => thing), ...decoys]) : [];
  const payload: SpyRecallPayload = { tour: "spy-recall", level, before, after, tray, put: missing.length, tap: taps.length };
  const text = (desk: RecallDesk) => desk.map((thing) => thing ?? "-").join(".");
  return {
    prompt: spec.prompt,
    payload,
    answer: recallAnswer(missing, taps),
    key: `${text(before)}>${text(after)}`,
    hint: pick(rng, spec.hints),
  };
}

function checkDesk(name: string, desk: RecallDesk): string[] {
  const things = desk.filter((thing) => thing !== null);
  const problems: string[] = [];
  if (things.some((thing) => !isRecallThing(thing))) problems.push(`${name}: unknown thing`);
  if (new Set(things).size !== things.length) problems.push(`${name}: the same thing twice`);
  return problems;
}

function checkTray({ before, after, tray, put }: SpyRecallPayload, missing: Placed[]): string[] {
  const problems: string[] = [];
  if (new Set(tray).size !== tray.length) problems.push("tray: the same thing twice");
  if (missing.some(({ thing }) => !tray.includes(thing))) problems.push("tray: a missing thing is not on offer");
  if (tray.filter((thing) => before.includes(thing)).length !== missing.length) problems.push("tray: offers a thing that is still on the desk");
  if (tray.some((thing) => after.includes(thing))) problems.push("tray: offers a thing that lies on the desk");
  if (put > 0 && after.filter((thing) => thing === null).length < put + 2) problems.push("places: the empty place gives it away");
  return problems;
}

export const spyRecall: Mechanic<SpyRecallPayload> = {
  id: "spy-recall",
  selfSubmit: false,
  build,
  check: ({ payload, answer }, level) => {
    const spec = specOf(level);
    const { before, after, tray, put, tap } = payload;
    const { missing, taps } = recallChange(payload);
    const problems = [...checkDesk("before", before), ...checkDesk("after", after), ...checkTray(payload, missing)];
    if (before.length !== after.length || before.length % RECALL_COLS !== 0) problems.push("the desk changed its size");
    if (missing.length !== spec.gone || missing.length !== put) problems.push(`${missing.length} missing, expected ${spec.gone}`);
    if (taps.length !== (spec.swap ? 2 : spec.fresh) || taps.length !== tap) problems.push(`${taps.length} places to tap`);
    if (missing.some(({ place }) => after[place] !== null)) problems.push("the place of a missing thing is taken");
    if (tray.length !== spec.tray) problems.push(`tray of ${tray.length}, expected ${spec.tray}`);
    if (spec.swap && (after[taps[0]] !== before[taps[1]] || after[taps[1]] !== before[taps[0]])) problems.push("not a clean swap");
    if (recallAnswer(missing, taps) !== answer) problems.push(`answer ${answer} drifted`);
    return problems;
  },
};
