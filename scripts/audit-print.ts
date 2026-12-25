// Print Lab audit: plans every lesson many times and checks each puzzle
// (audit-print-payload.ts), the shape of the lessons, the miss-replacement
// rules and the words. Run alone (`bun scripts/audit-print.ts`) or through
// audit-questions.ts.
import { PRINT_BANK } from "../src/content/print/bank";
import { PRINT_UNITS, printParams } from "../src/content/print/units";
import type { StageDef } from "../src/content/types";
import { codeKeys } from "../src/engine/code/grids";
import { generateQuestionSet, questionKeys } from "../src/engine/generators";
import type { GenContext, Question } from "../src/engine/generators/types";
import { kitPayload } from "../src/engine/kit/types";
import { buildStats } from "../src/engine/print/env";
import { knownModels, printsAsIs } from "../src/engine/print/layerShapes";
import { layerOf } from "../src/engine/print/pathPuzzles";
import { PATH_SHAPES } from "../src/engine/print/pathShapes";
import { openCells, solvePath } from "../src/engine/print/pathSolver";
import { planPrintLesson, printSessionParams, type PrintSessionParams } from "../src/engine/print/planner";
import { floorPuzzle, makeSpec, PRINT_TASK_IDS } from "../src/engine/print/puzzles";
import { printPayload, type PrintParams, type PrintTask } from "../src/engine/print/types";
import { mulberry32 } from "../src/engine/rng";
import { PRINT_TASKS } from "../src/strings/print/tasks";
import { BANNED, checkPrintQuestion, EMOJI } from "./audit-print-payload";

const SEEDS = [1, 3, 37, 509, 7777777];
const DIFFICULTIES = [0, 0.5, 1];
const MISS_RUN = 40;

interface Stats {
  lessons: number;
  questions: number;
  replacements: number;
  sources: Record<string, number>;
  picks: number;
  cards: number;
}

const own = (params: PrintParams) => {
  const spec = makeSpec(params);
  return { tasks: spec.tasks, templates: spec.kit.map((template) => template.id) };
};

/** "path", "kit:print-jobs" … */
function sourceOf(q: Question): string {
  const kit = kitPayload(q);
  return kit ? `kit:${kit.template}` : printPayload(q)?.task ?? "?";
}

/** Opens on the first task, ends on the last, everything appears, fair turns, never three alike in a row. */
function checkShape(set: Question[], params: PrintParams, label: string, failures: string[]): void {
  const sources = set.map(sourceOf);
  const { tasks, templates } = own(params);
  if (sources[0] !== tasks[0]) failures.push(`${label}: opens with ${sources[0]}, not ${tasks[0]}`);
  if (sources[sources.length - 1] !== tasks[tasks.length - 1]) failures.push(`${label}: ends on ${sources[sources.length - 1]}`);
  const amount = (source: string) => sources.filter((other) => other === source).length;
  for (const source of [...tasks, ...templates.map((id) => `kit:${id}`)]) if (!amount(source)) failures.push(`${label}: ${source} never appears`);
  const turns = tasks.map(amount);
  if (Math.max(...turns) - Math.min(...turns) > 1) failures.push(`${label}: uneven turns (${sources.join(" ")})`);
  if (tasks.length + templates.length > 1 && sources.some((source, i) => i > 1 && source === sources[i - 1] && source === sources[i - 2])) {
    failures.push(`${label}: three alike in a row (${sources.join(" ")})`);
  }
}

function checkLesson(stage: StageDef, seed: number, ctx: GenContext, failures: string[], stats: Stats): Question[] {
  const params = printParams(stage);
  const label = `${stage.id} seed ${seed} d${ctx.difficulty}${ctx.easier ? " easier" : ""}`;
  const plan = (seen: string[] = []) => generateQuestionSet(stage.generator, stage.params, stage.questions, seed, ctx, seen);
  const set = plan();
  stats.lessons++;
  stats.questions += set.length;
  if (set.length !== stage.questions) failures.push(`${label}: ${set.length}/${stage.questions} questions`);
  if (JSON.stringify(set) !== JSON.stringify(plan(set.flatMap(questionKeys)))) failures.push(`${label}: a replay plans another lesson`);
  const seen = new Set<string>();
  set.forEach((q, index) => {
    if (q.id !== `print-${seed}-${index}`) failures.push(`${label}: id ${q.id}`);
    checkPrintQuestion(q, own(params), `${label} #${index + 1}`, failures);
    if (q.dedupeKey?.includes("#") || questionKeys(q).some((key) => seen.has(key))) failures.push(`${label}: repeated ${q.dedupeKey}`);
    if (JSON.stringify(codeKeys(q)) !== JSON.stringify(questionKeys(q))) failures.push(`${label}: identity keys drifted`);
    questionKeys(q).forEach((key) => seen.add(key));
    stats.sources[sourceOf(q)] = (stats.sources[sourceOf(q)] ?? 0) + 1;
    const kit = kitPayload(q);
    if (kit) stats.cards++;
    if (kit?.tour === "kit-pick") stats.picks++;
  });
  checkShape(set, params, label, failures);
  return set;
}

/** Rule 1: "new values, same skill" — the same source, nothing the session has shown; also for a child who misses many times. */
function checkMisses(stage: StageDef, set: Question[], slot: number, run: number, seed: number, ctx: GenContext, failures: string[], stats: Stats): void {
  const seen = new Set(set.flatMap(questionKeys));
  let missed = set[slot];
  for (let miss = 0; miss < run; miss++) {
    const label = `${stage.id} seed ${seed} d${ctx.difficulty} slot ${slot + 1} miss ${miss + 1}`;
    const pinned = printSessionParams(missed, stage.params);
    const pin = (pinned as unknown as PrintSessionParams).replace;
    if ((pin?.task ?? `kit:${pin?.template}`) !== sourceOf(missed)) failures.push(`${label}: pinned ${JSON.stringify(pin)}`);
    const [fresh] = generateQuestionSet(stage.generator, pinned, 1, seed * 977 + slot * 131 + miss, { ...ctx, easier: ctx.easier || miss % 3 === 2 }, seen);
    stats.replacements++;
    if (!fresh) {
      failures.push(`${label}: no replacement`);
      return;
    }
    checkPrintQuestion(fresh, own(printParams(stage)), label, failures);
    if (sourceOf(fresh) !== sourceOf(missed)) failures.push(`${label}: ${sourceOf(missed)} became ${sourceOf(fresh)}`);
    const repeated = fresh.dedupeKey?.includes("#") || questionKeys(fresh).some((key) => seen.has(key));
    // A card template may run out in a long run; a puzzle may not.
    if (repeated && (printPayload(fresh) || miss < 3)) failures.push(`${label}: repeated ${fresh.dedupeKey}`);
    questionKeys(fresh).forEach((key) => seen.add(key));
    missed = fresh;
  }
}

/** Every line on a puzzle: prompts ≤ 8 words, teaching lines ≤ 16, no emoji, none of the banned words. */
function checkWords(failures: string[]): void {
  const lines: Array<[string, string]> = [];
  const walk = (value: unknown, key: string) => {
    if (typeof value === "string") lines.push([key, value]);
    else Object.entries(value as object).forEach(([name, child]) => walk(child, `${key}.${name}`));
  };
  walk(PRINT_TASKS, "PRINT_TASKS");
  walk(PRINT_BANK.map(({ prompt, explain }) => ({ prompt, explain })), "PRINT_BANK");
  for (const [key, text] of lines) {
    const long = text.trim().split(/\s+/).length;
    const limit = key.startsWith("PRINT_TASKS") && key.endsWith("prompt") ? 8 : 16;
    if (!text.trim() || long > limit) failures.push(`${key}: ${long} words (max ${limit}): "${text}"`);
    if (EMOJI.test(text) || BANNED.test(text)) failures.push(`${key}: emoji or banned word: "${text}"`);
  }
}

/** The last-resort puzzles, the known models and odd lesson params must hold too. */
function checkCorners(failures: string[]): void {
  const rng = mulberry32(2024);
  knownModels().forEach((vox, i) => { if (!printsAsIs(vox)) failures.push(`known model ${i} does not print as it stands`); });
  for (const { name, rows } of PATH_SHAPES) {
    const layer = layerOf(rows);
    if (layer.w > 5 || layer.h > 6 || !openCells(layer).some((start) => solvePath(layer, start, rng))) failures.push(`path shape ${name}: no line fills it`);
  }
  for (const task of PRINT_TASK_IDS) {
    const spec = makeSpec({ tasks: [task], unit: 0 });
    for (let i = 0; i < 6; i++) checkPrintQuestion(floorPuzzle(task, spec, rng, { difficulty: i / 5, easier: i % 2 === 0 }), { tasks: [task], templates: [] }, `floor ${task}`, failures);
  }
  const odd: Array<[string, PrintParams, number]> = [
    ["every task", { tasks: PRINT_TASK_IDS, unit: 8 }, 28], ["one task", { tasks: ["doctor"], unit: 3 }, 16], ["two slots", { tasks: ["path", "drive"], unit: 0 }, 2],
    ["nothing", { tasks: [], unit: 0 }, 6], ["unknown", { tasks: ["dance" as PrintTask, "spin"], unit: 5 }, 8], ["cards only", { tasks: [], unit: 0, kit: PRINT_BANK.slice(0, 2) }, 6],
  ];
  for (const [name, params, count] of odd) for (const seed of SEEDS.slice(0, 4)) {
    const set = planPrintLesson(params, count, seed, { difficulty: 0.5, easier: false });
    const keys = set.flatMap(questionKeys);
    if (set.length !== count || new Set(keys).size !== keys.length) failures.push(`odd lesson "${name}" seed ${seed}: short or repeating`);
    set.forEach((q) => checkPrintQuestion(q, own(params), `odd lesson "${name}" seed ${seed}`, failures));
  }
}

function checkCurriculum(failures: string[]): void {
  const lessons = PRINT_UNITS.flatMap((unit) => unit.lessons);
  if (new Set(lessons.map(({ id }) => id)).size !== lessons.length || lessons.some(({ id }) => !/^print-u\d\d-l\d$/.test(id))) failures.push("Print Lab: stage ids malformed or repeated");
  const used = new Set(lessons.flatMap((lesson) => own(printParams(lesson)).templates));
  PRINT_BANK.filter(({ id }) => !used.has(id)).forEach(({ id }) => failures.push(`Print Lab: template ${id} is never used`));
  if (PRINT_BANK.filter(({ kind }) => kind === "pick").length > 2) failures.push("Print Lab: more than two multiple-choice templates");
  PRINT_UNITS.filter((unit) => unit.blurb.split(/\s+/).length > 8).forEach((unit) => failures.push(`${unit.id}: blurb over 8 words`));
}

function runAudit(): { failures: string[]; stats: Stats } {
  const failures: string[] = [];
  const stats: Stats = { lessons: 0, questions: 0, replacements: 0, sources: {}, picks: 0, cards: 0 };
  checkWords(failures);
  checkCurriculum(failures);
  checkCorners(failures);
  buildStats.clear();
  for (const stage of PRINT_UNITS.flatMap((unit) => unit.lessons)) for (const seed of SEEDS) for (const difficulty of DIFFICULTIES) {
    for (const easier of [false, true]) {
      const ctx = { difficulty, easier };
      const set = checkLesson(stage, seed, ctx, failures, stats);
      const sources = set.map(sourceOf);
      set.forEach((_, slot) => {
        const long = seed === 3 && !easier && sources.indexOf(sources[slot]) === slot;
        checkMisses(stage, set, slot, long ? MISS_RUN : 1, seed, ctx, failures, stats);
      });
    }
  }
  if (stats.picks * 10 > stats.questions) failures.push(`Print Lab: ${stats.picks} of ${stats.questions} questions are multiple choice`);
  return { failures, stats };
}

/** Failure messages (empty = pass). Hooked into scripts/audit-questions.ts. */
export function auditPrint(): string[] {
  return runAudit().failures;
}

if (import.meta.main) {
  const started = performance.now();
  const { failures, stats } = runAudit();
  for (const task of PRINT_TASK_IDS) {
    const { built, tries, floors } = buildStats.get(task) ?? { built: 0, tries: 0, floors: 0 };
    console.log(`  ${task.padEnd(8)} in lessons ${String(stats.sources[task] ?? 0).padStart(5)} · built ${String(built).padStart(6)} · ${(tries / Math.max(1, built)).toFixed(1)} tries each · ${floors} floors`);
  }
  console.log(`  cards ${stats.cards} of ${stats.questions} questions, ${stats.picks} multiple choice`);
  if (failures.length) {
    console.error(failures.slice(0, 60).join("\n"));
    console.error(`${failures.length} Print Lab audit failures`);
    process.exitCode = 1;
  } else {
    console.log(`Print Lab audit passed: ${stats.lessons} lessons, ${stats.questions} questions, ${stats.replacements} replacements (${((performance.now() - started) / 1000).toFixed(1)}s)`);
  }
}
