// "Stack the slices" (stack) and "where does the slice look like this?" (slice).
import type { Question } from "../generators/types";
import { pick, randInt, shuffle } from "../rng";
import { PRINT_TASKS as S } from "../../strings/print/tasks";
import { chance, grow, printQuestion, type PrintEnv, type Recipe } from "./env";
import { PRINT_DONE, sliceLayers, sliceLook } from "./judge";
import { knownModel, layeredModel, tidyMasks } from "./layerShapes";
import { chessProfiles } from "./profiles";
import type { SlicePayload, StackPayload, Vox } from "./types";
import { sliceAt, voxKey } from "./vox";

const layersOf = (vox: Vox): string[] => Array.from({ length: vox.h }, (_, z) => sliceAt(vox, z));

/** A slice that fits nowhere, but nearly: it differs from a real one in as few squares as possible. */
function extraSlice(env: PrintEnv, vox: Vox): string {
  const layers = layersOf(vox);
  const apart = (mask: string) => Math.min(...layers.map((layer) => Array.from(layer).filter((cell, i) => cell !== mask[i]).length));
  return shuffle(env.rng, tidyMasks(vox.w, vox.d).filter((mask) => !layers.includes(mask))).sort((a, b) => apart(a) - apart(b))[0];
}

function stackQuestion(env: PrintEnv, vox: Vox, extra: boolean): Question {
  const layers = layersOf(vox);
  const all = extra ? [...layers, extraSlice(env, vox)] : layers;
  let mixed = shuffle(env.rng, all);
  // Already in order (or upside down) would give the game away.
  while (mixed.slice(0, vox.h).join() === layers.join() || [...mixed].reverse().slice(0, vox.h).join() === layers.join()) mixed = shuffle(env.rng, all);
  const words = extra ? S.stackExtra : S.stack;
  const payload: StackPayload = {
    tour: "print-stack", task: "stack", explain: words.explain, vox, cards: mixed.map((cells, i) => ({ id: `s${i + 1}`, cells })),
  };
  return printQuestion(words, PRINT_DONE, payload, `${voxKey(vox)}${extra ? "+1" : ""}`);
}

function footprint(env: PrintEnv): [number, number] {
  if (env.easier || env.level < 0.25) return [3, 3];
  return pick(env.rng, env.level < 0.6 ? [[3, 3], [4, 3], [4, 3]] : [[4, 3], [4, 4], [4, 4]]) as [number, number];
}

/** Now and then a thing he knows, else a tower of tidy layers. */
function model(env: PrintEnv, tall: number, same: number): Vox | null {
  const size: [number, number, number] = [...footprint(env), tall];
  return (chance(env, 0.3) ? knownModel(env.rng, size) : null) ?? layeredModel(env.rng, size, same);
}

function stackAttempt(env: PrintEnv): Question | null {
  const vox = model(env, env.easier ? 4 : grow(env, 4, 6), env.level < 0.5 ? 0 : 1);
  return vox && stackQuestion(env, vox, !env.easier && env.level > 0.6 && chance(env, 0.6));
}

/** Steps: 3, 2 and 1 rows deep with a post at the back. */
const FLOOR_VOX: Vox = { w: 3, d: 3, h: 4, cells: "111111111" + "000111111" + "000000111" + "000000010" };

export const STACK_RECIPE: Recipe = {
  attempt: stackAttempt,
  floor: (env) => stackQuestion(env, FLOOR_VOX, false),
};

function sliceQuestion(model: SlicePayload["model"], target: number): Question {
  const words = model.kind === "round" ? S.sliceRound : S.sliceVox;
  const payload: SlicePayload = { tour: "print-slice", task: "slice", explain: words.explain, model, target };
  const look = model.kind === "round" ? model.radii.join(",") : voxKey(model.vox);
  return printQuestion(words, PRINT_DONE, payload, `${look}@${sliceLook(model, target)}`);
}

/** Layers whose slice is worth looking for: not where the cut starts, and not half the model. */
export function sliceTargets(model: SlicePayload["model"]): number[] {
  const looks = Array.from({ length: sliceLayers(model) }, (_, z) => sliceLook(model, z));
  return looks.flatMap((look, z) => (look !== looks[0] && looks.filter((other) => other === look).length * 2 <= looks.length ? [z] : []));
}

/** A chess outline; harder ones have some half-steps, so circles are close in size. */
function roundModel(env: PrintEnv): SlicePayload["model"] {
  const rows = pick(env.rng, chessProfiles(env.easier ? 5 : grow(env, 5, 7), env.level < 0.4 ? 3 : 4));
  const half = env.level > 0.6;
  return { kind: "round", radii: rows.map((r, i) => (half && i > 0 && r > 1 && chance(env, 0.35) ? r - 0.5 : r)) };
}

function sliceAttempt(env: PrintEnv): Question | null {
  let cutting: SlicePayload["model"] | null = null;
  if (chance(env, 0.45)) cutting = roundModel(env);
  else {
    const vox = model(env, env.easier ? 4 : Math.min(7, grow(env, 4, 6) + randInt(env.rng, 0, 1)), 2);
    if (vox) cutting = { kind: "vox", vox };
  }
  const targets = cutting ? sliceTargets(cutting).filter((z) => env.level < 0.2 || z > 1) : [];
  return cutting && targets.length ? sliceQuestion(cutting, pick(env.rng, targets)) : null;
}

export const SLICE_RECIPE: Recipe = {
  attempt: sliceAttempt,
  floor: () => sliceQuestion({ kind: "vox", vox: FLOOR_VOX }, 2),
};
