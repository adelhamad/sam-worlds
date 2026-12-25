// Mechanic courses (Fossil Hunters, Spy School) — CONTRACT. A mechanic is one
// hands-on puzzle type as a vertical slice: a seeded generator + checker here
// (src/engine/mech/<id>/), a widget + teach card + demo in
// src/modules/tour/mech/<id>/, its words in src/strings/mech/<id>.ts and a bot
// solver in scripts/bot/<id>.mjs. The planner, the lesson player, the audit and
// the lab find it through two registries (./registry.ts and the UI one).
// Every question is a normal engine `Question`: `inputMode: "tour"`,
// `repeatable: true`, `payload.tour` = the mechanic id; the store judges it with
// plain `typed === question.answer`. A widget never judges.
import type { KitSlide, KitTemplate } from "../kit/types";
import type { Question } from "../generators/types";
import type { RNG } from "../rng";

export const MECH_IDS = [
  // Fossil Hunters
  "fossil-map", "fossil-find", "fossil-build", "fossil-measure", "fossil-tracks", "fossil-brush",
  // Spy School
  "spy-cipher", "spy-recall", "spy-laser", "spy-suspect", "spy-safe", "spy-sneak",
] as const;

export type MechId = (typeof MECH_IDS)[number];

/** One puzzle type at one level (1 = first meeting … MAX_LEVEL = champion). */
export interface MechSlot {
  id: MechId;
  level: number;
}

export const MAX_LEVEL = 4;

/** The opening of a lesson: a looping demo of one mechanic, then kit slides if there are any. */
export interface MechIntro {
  /** Which mechanic's `Demo` to play, at which level. */
  demo?: MechSlot;
  /** Pogo's line over the demo (≤ 6 words) and 2–3 rule lines (≤ 8 simple words each). */
  title?: string;
  lines?: string[];
  /** Used when there is no `demo`: ordinary kit slides (facts to learn first). */
  slides?: KitSlide[];
}

/** Stage params of a mechanic lesson (StageDef.params). */
export interface MechParams {
  /** Id prefix of the course; also the prefix of its question ids. */
  course: "fossil" | "spy";
  tasks: MechSlot[];
  /** Course Kit templates mixed in (audited by scripts/audit-kit.ts through this key). */
  kit?: KitTemplate[];
  intro?: MechIntro;
}

/** What every mechanic payload carries. Must be JSON-serialisable (sessions are saved). */
export interface MechBase {
  tour: MechId;
  level: number;
  /** Few possible answers: demand a second correct answer after a miss. */
  guessable?: boolean;
}

export interface BuildEnv {
  /** 1 … MAX_LEVEL: which ideas and sizes the puzzle may use. */
  level: number;
  /** 0..1 fine-tuning inside the level. */
  difficulty: number;
  /** Set after repeated misses: make the gentlest puzzle of this level. */
  easier: boolean;
  rng: RNG;
}

export interface MechPuzzle<P extends MechBase = MechBase> {
  /** What Pogo asks: ≤ 9 simple words. */
  prompt: string;
  payload: P;
  /** Canonical answer; the widget serialises with the SAME helper from the mechanic's engine folder. */
  answer: string;
  /** Identity of the puzzle's content (without the mechanic id): two different puzzles, two different keys. */
  key: string;
  /** One warm teaching line. */
  hint: string;
}

/** The engine half of a mechanic (src/engine/mech/<id>/index.ts). Pure: no React, all randomness from env.rng. */
export interface Mechanic<P extends MechBase = MechBase> {
  id: P["tour"];
  /** True: the widget calls onSubmit by itself (no CHECK button) when the attempt is over. */
  selfSubmit: boolean;
  /** Always returns a valid, solvable puzzle with exactly one accepted answer string. */
  build: (env: BuildEnv) => MechPuzzle<P>;
  /** Audit: everything wrong with a built puzzle (re-solve it from the payload alone!); [] = fine. */
  check: (puzzle: MechPuzzle<P>, level: number) => string[];
}

const IDS = new Set<string>(MECH_IDS);

/** Narrow a generic question to a mechanic payload (null for everything else). */
export function mechPayload(q: Question | null | undefined): MechBase | null {
  const kind = (q?.payload as { tour?: unknown } | undefined)?.tour;
  return q?.inputMode === "tour" && typeof kind === "string" && IDS.has(kind) ? (q.payload as unknown as MechBase) : null;
}
