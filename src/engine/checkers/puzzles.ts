// One entry point for every puzzle generator, plus the lesson facts they share:
// which checker kinds a task can be about, and the build environment of a lesson.
import type { GenContext, Question } from "../generators/types";
import type { RNG } from "../rng";
import { ALL_KINDS, buildWithFallback, clamp, type PuzzleEnv, type Recipe } from "./boards";
import { CHAIN_RECIPES } from "./chainPuzzles";
import { MISSION_RECIPES } from "./missionPuzzles";
import { SPOT_RECIPES } from "./spotPuzzles";
import type { CheckerKind, CheckersParams, CheckersTask } from "./types";

/** Every task, gentlest first: a lesson opens with the first of these it has. */
export const CHECKERS_TASKS: CheckersTask[] = [
  "spot-steps", "spot-jumps", "spot-movers", "stars", "capture", "double", "crown", "clear",
];
/** Tasks played on the board with a move budget — a lesson ends on one. */
export const MISSION_TASKS: CheckersTask[] = ["stars", "capture", "double", "crown", "clear"];
/** Tasks that need an enemy checker to jump (only once jumping is taught). */
export const JUMP_TASKS: CheckersTask[] = ["spot-jumps", "spot-movers", "capture", "double", "clear"];

const RECIPES: Record<CheckersTask, Recipe> = { ...SPOT_RECIPES, ...MISSION_RECIPES, ...CHAIN_RECIPES };

/** The kinds a task can be about (missing = any). */
const HEROES: Partial<Record<CheckersTask, CheckerKind[]>> = {
  "spot-movers": ["M"],
  crown: ["M"],
  clear: ["M"],
};

/** A lesson's params, cleaned up. */
export interface LessonSpec {
  pieces: CheckerKind[];
  tasks: CheckersTask[];
  jumps: boolean;
  chains: boolean;
  mustJump: boolean;
}

export function makeSpec(params: CheckersParams): LessonSpec {
  const given = Array.isArray(params.pieces) ? ALL_KINDS.filter((kind) => params.pieces.includes(kind)) : [];
  const asked = Array.isArray(params.tasks) ? params.tasks.filter((task) => CHECKERS_TASKS.includes(task)) : [];
  const jumps = params.jumps === true || asked.some((task) => JUMP_TASKS.includes(task));
  const tasks = [...new Set(asked)];
  return {
    pieces: given.length ? given : ["M"],
    tasks: tasks.length ? tasks : ["spot-steps"],
    jumps,
    chains: params.chains === true || asked.some((task) => task === "double" || task === "clear"),
    mustJump: params.mustJump === true,
  };
}

export function supports(task: CheckersTask, kind: CheckerKind): boolean {
  return HEROES[task]?.includes(kind) ?? true;
}

/** The lesson's kinds this task can be about; the task's own kind when none fits. */
export function heroesFor(task: CheckersTask, spec: LessonSpec): CheckerKind[] {
  const able = HEROES[task] ?? ALL_KINDS;
  const own = spec.pieces.filter((kind) => able.includes(kind));
  return own.length ? own : [able[0]];
}

export function envFor(spec: LessonSpec, task: CheckersTask, piece: CheckerKind, rng: RNG, ctx: GenContext): PuzzleEnv {
  return {
    rng,
    difficulty: clamp(Number(ctx.difficulty) || 0, 0, 1),
    easier: ctx.easier === true,
    piece,
    jumps: spec.jumps,
    chains: spec.chains,
    mustJump: spec.mustJump || task === "clear",
  };
}

export function buildPuzzle(task: CheckersTask, piece: CheckerKind, spec: LessonSpec, rng: RNG, ctx: GenContext): Question {
  return buildWithFallback(envFor(spec, task, piece, rng, ctx), RECIPES[task]);
}

/** The task's last-resort puzzle (scripts/audit-checkers.ts proves each one is sound). */
export function floorPuzzle(task: CheckersTask, piece: CheckerKind, spec: LessonSpec, rng: RNG, ctx: GenContext): Question {
  return RECIPES[task].floor(envFor(spec, task, piece, rng, ctx));
}
