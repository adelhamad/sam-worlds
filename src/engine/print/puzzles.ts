// The Print Lab lesson's building blocks: its spec (tasks, kit templates,
// unit), the SOURCES a slot can draw from, and one puzzle of a task.
import type { GenContext, Question } from "../generators/types";
import type { RNG } from "../rng";
import type { KitTemplate } from "../kit/types";
import { ASK_RECIPE, FIX_RECIPE } from "./aiPuzzles";
import { CODE_RECIPE } from "./codePuzzles";
import { COPY_RECIPE, VIEWS_RECIPE } from "./cubePuzzles";
import { DOCTOR_RECIPE } from "./doctorPuzzles";
import { buildWithFallback, type PrintEnv, type Recipe } from "./env";
import { SLICE_RECIPE, STACK_RECIPE } from "./layerPuzzles";
import { DRIVE_RECIPE, PARTS_RECIPE } from "./machinePuzzles";
import { PATH_RECIPE } from "./pathPuzzles";
import { SPIN_RECIPE } from "./spinPuzzles";
import { SUPPORT_RECIPE } from "./supportPuzzles";
import { TURN_RECIPE } from "./turnPuzzles";
import { printPayload, type PrintParams, type PrintTask } from "./types";

const RECIPES: Record<PrintTask, Recipe> = {
  parts: PARTS_RECIPE, drive: DRIVE_RECIPE, path: PATH_RECIPE, stack: STACK_RECIPE, slice: SLICE_RECIPE, support: SUPPORT_RECIPE,
  turn: TURN_RECIPE, doctor: DOCTOR_RECIPE, copy: COPY_RECIPE, views: VIEWS_RECIPE, spin: SPIN_RECIPE, code: CODE_RECIPE,
  ask: ASK_RECIPE, fix: FIX_RECIPE,
};

/** Every task → the unit (0-based) that first teaches it. */
export const TASK_HOME: Record<PrintTask, number> = {
  parts: 0, drive: 0, path: 0, stack: 1, slice: 1, support: 2, turn: 2, doctor: 3, copy: 4, views: 4, spin: 5, code: 6, ask: 7, fix: 7,
};
export const PRINT_TASK_IDS = Object.keys(TASK_HOME) as PrintTask[];

export interface LessonSpec {
  tasks: PrintTask[];
  kit: KitTemplate[];
  unit: number;
}

/** A slot's source: a print task, or a kit template. */
export type Source = { kind: "task"; task: PrintTask } | { kind: "kit"; template: KitTemplate };

/** Well-formed lesson spec from stage params (unknown tasks dropped; never empty). */
export function makeSpec(params: Partial<PrintParams>): LessonSpec {
  const tasks = [...new Set((params.tasks ?? []).filter((task) => PRINT_TASK_IDS.includes(task)))];
  const kit = (params.kit ?? []).filter((template, i, all) => all.findIndex((other) => other.id === template.id) === i);
  return { tasks: tasks.length || kit.length ? tasks : ["path"], kit, unit: Number(params.unit) || 0 };
}

export function lessonSources(spec: LessonSpec): Source[] {
  return [
    ...spec.tasks.map((task): Source => ({ kind: "task", task })),
    ...spec.kit.map((template): Source => ({ kind: "kit", template })),
  ];
}

/** A task that comes back in a later unit starts a little further on. */
export function levelFor(task: PrintTask, unit: number, difficulty: number): number {
  const known = Math.max(0, unit - TASK_HOME[task]);
  return Math.min(1, Math.max(0, difficulty * 0.85 + Math.min(0.3, known * 0.06)));
}

export function envFor(task: PrintTask, spec: LessonSpec, rng: RNG, ctx: GenContext): PrintEnv {
  const level = levelFor(task, spec.unit, ctx.difficulty);
  return { rng, level: ctx.easier ? Math.min(level, 0.15) : level, easier: ctx.easier };
}

/** One puzzle of `task` at this difficulty (never empty: the generators fall back). */
export function buildPuzzle(task: PrintTask, spec: LessonSpec, rng: RNG, ctx: GenContext): Question {
  return buildWithFallback(task, envFor(task, spec, rng, ctx), RECIPES[task]);
}

/** The hand-built last-resort puzzle of `task` (the audit checks every one). */
export function floorPuzzle(task: PrintTask, spec: LessonSpec, rng: RNG, ctx: GenContext): Question {
  return RECIPES[task].floor(envFor(task, spec, rng, ctx));
}

/** What a puzzle is about, so a lesson does not show the same sick print or the same shape twice when it can help it. */
export function flavourOf(question: Question): string | null {
  const p = printPayload(question);
  switch (p?.tour) {
    case "print-doctor": return `doctor:${p.fault}`;
    case "print-fix": return `fix:${p.flaw}`;
    case "print-ask": return `ask:${p.wish.piece}`;
    case "print-code": return `code:${p.lines.map((line) => line.shape).join("+")}:${p.open.length}`;
    case "print-path": return `path:${p.cells}`;
    case "print-parts": return `parts:${[...p.missing].sort().join()}`;
    case "print-turn": return `turn:${Array.from(p.vox.cells).filter((cell) => cell === "1").length}`;
    default: return null;
  }
}
