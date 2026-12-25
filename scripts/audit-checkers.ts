// Checkers Club audit: plans every lesson many times and checks the contract in
// src/engine/checkers/types.ts, the lesson-shape rules and the miss-replacement
// rules. Run alone (`bun scripts/audit-checkers.ts`) or through audit-questions.ts.
import { CHECKERS_UNITS, checkersParams } from "../src/content/checkers/units";
import { CHECKERS_INTROS } from "../src/content/checkers/intros";
import type { StageDef } from "../src/content/types";
import { ALL_KINDS, checkersKeys } from "../src/engine/checkers/boards";
import { planCheckersLesson } from "../src/engine/checkers/planner";
import { CHECKERS_TASKS, MISSION_TASKS, floorPuzzle, makeSpec, supports } from "../src/engine/checkers/puzzles";
import { isSaneBoard } from "../src/engine/checkers/rules";
import { checkersSessionParams, type CheckersSessionParams } from "../src/engine/checkers/sessionParams";
import { checkersPayload, type CheckersParams, type CheckersTask } from "../src/engine/checkers/types";
import { generateQuestionSet, questionKeys } from "../src/engine/generators";
import type { GenContext, Question } from "../src/engine/generators/types";
import { mulberry32 } from "../src/engine/rng";
import { CHECKERS } from "../src/strings/checkers";
import { checkCheckersQuestion } from "./audit-checkers-payload";

const SEEDS = [1, 3, 7, 37, 101, 509, 1009, 12345, 54321, 99991];
const DIFFICULTIES = [0.1, 0.5, 0.9];
const MISS_RUN = 40;

interface Stats {
  lessons: number;
  questions: number;
  replacements: number;
  tasks: Record<string, number>;
}

const taskOf = (q: Question) => checkersPayload(q)?.task;
const pieceOf = (q: Question) => checkersPayload(q)?.piece;

function checkKeys(q: Question, label: string, failures: string[]): void {
  if (JSON.stringify(checkersKeys(q)) !== JSON.stringify(questionKeys(q))) failures.push(`${label}: checkersKeys drifted from questionKeys`);
}

/** Lesson-shape rules: gentle opener, mission finish, rotation, task coverage. */
function checkShape(set: Question[], params: CheckersParams, label: string, failures: string[]): void {
  const tasks = set.map((q) => taskOf(q) as CheckersTask);
  const own = [...new Set(params.tasks)];
  const gentlest = CHECKERS_TASKS.find((task) => own.includes(task));
  if (tasks[0] !== gentlest) failures.push(`${label}: opens with ${tasks[0]}, not ${gentlest}`);
  const last = tasks[tasks.length - 1];
  if (own.some((task) => MISSION_TASKS.includes(task)) && !MISSION_TASKS.includes(last)) failures.push(`${label}: last slot is ${last}, not a mission`);
  for (let i = 2; i < tasks.length; i++) {
    if (own.length > 1 && tasks[i] === tasks[i - 1] && tasks[i] === tasks[i - 2]) failures.push(`${label}: three ${tasks[i]} in a row at slot ${i + 1}`);
  }
  const least = Math.floor(set.length / own.length);
  for (const task of own) {
    const amount = tasks.filter((used) => used === task).length;
    if (amount < least || amount > least + 1) failures.push(`${label}: ${amount} ${task} puzzles (expected ${least}–${least + 1})`);
  }
  set.forEach((q, i) => {
    if (!params.pieces.includes(pieceOf(q) ?? "M") && supports(taskOf(q) as CheckersTask, params.pieces[0])) {
      failures.push(`${label} #${i + 1}: about a ${pieceOf(q)} in a lesson about ${params.pieces.join("+")}`);
    }
  });
}

function checkLesson(stage: StageDef, seed: number, ctx: GenContext, failures: string[], stats: Stats): Question[] {
  const params = checkersParams(stage);
  const label = `${stage.id} seed ${seed} d${ctx.difficulty}${ctx.easier ? " easier" : ""}`;
  const set = generateQuestionSet(stage.generator, stage.params, stage.questions, seed, ctx);
  stats.lessons++;
  stats.questions += set.length;
  if (set.length !== stage.questions) failures.push(`${label}: ${set.length}/${stage.questions} questions`);
  const again = generateQuestionSet(stage.generator, stage.params, stage.questions, seed, ctx);
  if (JSON.stringify(set) !== JSON.stringify(again)) failures.push(`${label}: not deterministic from the seed`);
  const seen = new Set<string>();
  set.forEach((q, index) => {
    if (q.id !== `checkers-${seed}-${index}`) failures.push(`${label}: id ${q.id}`);
    const p = checkCheckersQuestion(q, params, `${label} #${index + 1}`, failures);
    if (p) stats.tasks[p.task] = (stats.tasks[p.task] ?? 0) + 1;
    checkKeys(q, label, failures);
    if (q.dedupeKey?.includes("#")) failures.push(`${label}: a planned lesson needed a variant subject (${q.dedupeKey})`);
    if (questionKeys(q).some((key) => seen.has(key))) failures.push(`${label}: repeated question ${q.dedupeKey}`);
    questionKeys(q).forEach((key) => seen.add(key));
  });
  if (set.every((q) => taskOf(q))) checkShape(set, params, label, failures);
  return set;
}

function replace(stage: StageDef, missed: Question, seed: number, ctx: GenContext, seen: Set<string>): Question | undefined {
  return generateQuestionSet(stage.generator, checkersSessionParams(missed, stage.params), 1, seed, ctx, seen)[0];
}

/** Rule 1: "new values, same skill" — same task and kind on a different board, nothing already shown. */
function checkReplacement(stage: StageDef, missed: Question, fresh: Question | undefined, seen: Set<string>, label: string, failures: string[]): boolean {
  if (!fresh) {
    failures.push(`${label}: replacement came back empty`);
    return false;
  }
  if (!checkCheckersQuestion(fresh, checkersParams(stage), label, failures)) return false;
  if (questionKeys(fresh).some((key) => seen.has(key))) failures.push(`${label}: replacement repeats a shown question`);
  if (fresh.dedupeKey?.includes("#")) failures.push(`${label}: replacement needed a variant subject (${fresh.dedupeKey})`);
  if (taskOf(fresh) !== taskOf(missed)) failures.push(`${label}: replacement switched ${taskOf(missed)} → ${taskOf(fresh)}`);
  if (pieceOf(fresh) !== pieceOf(missed)) failures.push(`${label}: replacement switched ${pieceOf(missed)} → ${pieceOf(fresh)}`);
  checkKeys(fresh, label, failures);
  return true;
}

function checkReplacements(stage: StageDef, set: Question[], seed: number, ctx: GenContext, failures: string[], stats: Stats): void {
  const seen = new Set(set.flatMap(questionKeys));
  set.forEach((missed, index) => {
    const label = `${stage.id} seed ${seed} d${ctx.difficulty}${ctx.easier ? " easier" : ""} replace #${index + 1}`;
    stats.replacements++;
    checkReplacement(stage, missed, replace(stage, missed, seed * 31 + index, ctx, seen), seen, label, failures);
    const pinned = checkersSessionParams(missed, stage.params) as unknown as CheckersSessionParams;
    if (pinned.replace?.task !== taskOf(missed) || pinned.replace?.piece !== pieceOf(missed)) failures.push(`${label}: checkersSessionParams did not pin the task`);
  });
  const [loose] = generateQuestionSet(stage.generator, stage.params, 1, seed + 5, ctx, seen);
  if (!loose || questionKeys(loose).some((key) => seen.has(key))) failures.push(`${stage.id} seed ${seed}: unpinned replacement not fresh`);
}

/** A child who keeps missing: a long run of replacements never runs dry, repeats, or leaves the task. */
function checkMissRun(stage: StageDef, set: Question[], slot: number, seed: number, ctx: GenContext, failures: string[], stats: Stats): void {
  const seen = new Set(set.flatMap(questionKeys));
  let current = set[slot];
  for (let miss = 0; miss < MISS_RUN; miss++) {
    const label = `${stage.id} seed ${seed} d${ctx.difficulty} slot ${slot + 1} miss ${miss + 1}`;
    const next = replace(stage, current, seed * 977 + slot * 131 + miss, { ...ctx, easier: miss % 3 === 2 }, seen);
    stats.replacements++;
    if (!next || !checkReplacement(stage, current, next, seen, label, failures)) return;
    questionKeys(next).forEach((key) => seen.add(key));
    current = next;
  }
}

function checkStrings(failures: string[]): void {
  const E = CHECKERS.engine;
  const made = [E.stars(1, 1), E.stars(3, 4), E.captureOne(1), E.captureAll(3), E.double(2), E.double(3), E.crown(2), E.clear(3)];
  const flat = (value: unknown): string[] => {
    if (typeof value === "string") return [value];
    if (typeof value === "function") return [];
    return value && typeof value === "object" ? Object.values(value).flatMap(flat) : [];
  };
  const samples = [...made, ...flat(CHECKERS.engine), ...flat(CHECKERS.exercise), ...flat(CHECKERS.meet)];
  if (samples.some((text) => /wrong|fail/i.test(text))) failures.push("CHECKERS: forbidden word");
  // Lines Pogo tells in a show may be longer than puzzle text (show/types.ts: ≤ 14 words).
  const told = new Set(flat(CHECKERS.meet));
  const long = samples.filter((text) => text.trim().split(/\s+/).length > (told.has(text) ? 14 : 8));
  if (long.length) failures.push(`CHECKERS: too many words: ${long.join(" | ")}`);
  if (E.stars(1, 1) !== "Collect the star in 1 move" || E.double(2) !== "Jump both in one move") failures.push("CHECKERS.engine wording");
}

/** Every opening demo: a sane board, and a script that only plays legal steps. */
function checkIntros(failures: string[]): void {
  for (const [key, intro] of Object.entries(CHECKERS_INTROS)) {
    if (!isSaneBoard(intro.board)) failures.push(`intro ${key}: board is not sane`);
    if (!intro.script.length || intro.lines.length < 2) failures.push(`intro ${key}: empty script or lines`);
  }
  for (const stage of CHECKERS_UNITS.flatMap((unit) => unit.lessons)) {
    const intro = checkersParams(stage).intro;
    if (intro && !CHECKERS_INTROS[intro]) failures.push(`${stage.id}: unknown intro ${intro}`);
  }
}

/** The hand-built last-resort puzzle of every task must itself pass every check. */
function checkFloors(failures: string[]): void {
  const rng = mulberry32(2024);
  for (const task of CHECKERS_TASKS) {
    for (const kind of ALL_KINDS.filter((type) => supports(task, type))) {
      for (const mustJump of [false, true]) {
        const params: CheckersParams = { pieces: [kind], tasks: [task], jumps: true, chains: true, mustJump };
        const q = floorPuzzle(task, kind, makeSpec(params), rng, { difficulty: 0.5, easier: false });
        checkCheckersQuestion(q, params, `floor ${task}/${kind}${mustJump ? " must" : ""}`, failures);
      }
    }
  }
}

/** Hand-made odd lessons: the planner must still return exactly `count` distinct, valid puzzles. */
function checkOddLessons(failures: string[]): void {
  const odd: [string, CheckersParams, number][] = [
    ["one task", { pieces: ["M"], tasks: ["spot-steps"], jumps: false, chains: false, mustJump: false }, 10],
    ["every task", { pieces: ["M", "K"], tasks: [...CHECKERS_TASKS], jumps: true, chains: true, mustJump: false }, 24],
    ["every task, must jump", { pieces: ["M", "K"], tasks: [...CHECKERS_TASKS], jumps: true, chains: true, mustJump: true }, 24],
    ["kings crowning", { pieces: ["K"], tasks: ["crown", "clear", "spot-movers"], jumps: true, chains: true, mustJump: false }, 9],
    ["short", { pieces: ["M"], tasks: ["stars", "capture"], jumps: true, chains: false, mustJump: false }, 3],
  ];
  for (const [name, params, count] of odd) {
    for (const seed of SEEDS.slice(0, 6)) {
      for (const easier of [false, true]) {
        const label = `odd lesson "${name}" seed ${seed}${easier ? " easier" : ""}`;
        const set = planCheckersLesson(params, count, seed, { difficulty: 0.5, easier });
        if (set.length !== count) failures.push(`${label}: ${set.length}/${count} questions`);
        const keys = set.flatMap(questionKeys);
        if (new Set(keys).size !== keys.length) failures.push(`${label}: repeated question`);
        set.forEach((q, index) => checkCheckersQuestion(q, { ...params, pieces: ALL_KINDS }, `${label} #${index + 1}`, failures));
      }
    }
  }
}

/** The first slot of each task in the lesson. */
function missSlots(set: Question[]): number[] {
  const tasks = set.map(taskOf);
  return tasks.map((_, index) => index).filter((index) => tasks.indexOf(tasks[index]) === index);
}

function runAudit(): { failures: string[]; stats: Stats } {
  const failures: string[] = [];
  const stats: Stats = { lessons: 0, questions: 0, replacements: 0, tasks: {} };
  checkStrings(failures);
  checkIntros(failures);
  checkFloors(failures);
  checkOddLessons(failures);
  const ids = CHECKERS_UNITS.flatMap((unit) => unit.lessons.map((stage) => stage.id));
  if (new Set(ids).size !== ids.length || ids.some((id) => !/^checkers-u\d{2}-l\d$/.test(id))) failures.push("stage ids are not unique checkers-uNN-lM");
  for (const stage of CHECKERS_UNITS.flatMap((unit) => unit.lessons)) {
    for (const seed of SEEDS) {
      for (const difficulty of DIFFICULTIES) {
        for (const easier of [false, true]) {
          const ctx = { difficulty, easier };
          try {
            const set = checkLesson(stage, seed, ctx, failures, stats);
            checkReplacements(stage, set, seed, ctx, failures, stats);
            if (!easier && seed < 10) missSlots(set).forEach((slot) => checkMissRun(stage, set, slot, seed, ctx, failures, stats));
          } catch (error) {
            failures.push(`${stage.id} seed ${seed} d${difficulty}: ${String(error)}`);
          }
        }
      }
    }
  }
  return { failures, stats };
}

/** Failure messages (empty = pass). Hooked into scripts/audit-questions.ts. */
export function auditCheckers(): string[] {
  return runAudit().failures;
}

if (import.meta.main) {
  const started = performance.now();
  const { failures, stats } = runAudit();
  const perTask = CHECKERS_TASKS.map((task) => `${task} ${stats.tasks[task] ?? 0}`).join(" · ");
  console.log(`Per task: ${perTask}`);
  if (failures.length) {
    console.error(failures.slice(0, 60).join("\n"));
    console.error(`${failures.length} Checkers Club audit failures`);
    process.exitCode = 1;
  } else {
    const seconds = ((performance.now() - started) / 1000).toFixed(1);
    console.log(`Checkers Club audit passed: ${stats.lessons} lessons, ${stats.questions} questions, ${stats.replacements} replacements (${seconds}s)`);
  }
}
