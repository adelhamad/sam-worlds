// Audit of the mechanic courses (Fossil Hunters, Spy School). Alone:
//   bun scripts/audit-mech.ts                 everything
//   bun scripts/audit-mech.ts fossil-find     one mechanic, all levels
// or through audit-questions.ts. Every mechanic brings its own `check`; this
// file adds what holds for all: determinism, wording, variety, lesson shape,
// replacements.
import { COURSES } from "../src/content/courses";
import { mechParams } from "../src/content/mechCourse";
import type { StageDef } from "../src/content/types";
import { generateQuestionSet, questionKeys } from "../src/engine/generators";
import type { Question } from "../src/engine/generators/types";
import { mechSessionParams } from "../src/engine/mech/planner";
import { mechKeys } from "../src/engine/mech/questions";
import { mechanicOf } from "../src/engine/mech/registry";
import { MAX_LEVEL, MECH_IDS, mechPayload, type MechBase, type MechId, type MechPuzzle } from "../src/engine/mech/types";
import { mulberry32 } from "../src/engine/rng";

const BUILDS = 150;
/** Different puzzles a level must offer (a lesson shows about 4, misses need more). */
const VARIETY = 24;
const SEEDS = [1, 7, 101, 12345];
const DIFFICULTIES = [0.1, 0.5, 0.9];
const MISS_RUN = 12;

const words = (text: string) => text.trim().split(/\s+/).length;
const BANNED = /\b(wrong|fail\w*)\b|\p{Extended_Pictographic}/iu;

function checkWording(puzzle: MechPuzzle, label: string, failures: string[]): void {
  if (words(puzzle.prompt) > 9) failures.push(`${label}: prompt over 9 words: "${puzzle.prompt}"`);
  if (words(puzzle.hint) > 14) failures.push(`${label}: hint over 14 words: "${puzzle.hint}"`);
  if (BANNED.test(`${puzzle.prompt} ${puzzle.hint}`)) failures.push(`${label}: banned word or emoji in "${puzzle.prompt}" / "${puzzle.hint}"`);
}

export function auditMechanic(id: MechId): string[] {
  const failures: string[] = [];
  const mechanic = mechanicOf(id);
  for (let level = 1; level <= MAX_LEVEL; level++) {
    const keys = new Set<string>();
    for (let seed = 1; seed <= BUILDS; seed++) {
      const env = { level, difficulty: (seed % 11) / 10, easier: seed % 7 === 0 };
      const label = `${id} L${level} seed ${seed}`;
      const puzzle = mechanic.build({ ...env, rng: mulberry32(seed) });
      const again = mechanic.build({ ...env, rng: mulberry32(seed) });
      if (JSON.stringify(puzzle) !== JSON.stringify(again)) failures.push(`${label}: not deterministic from the seed`);
      if (puzzle.payload.tour !== id || puzzle.payload.level !== level) failures.push(`${label}: payload does not carry its id and level`);
      if (!puzzle.answer) failures.push(`${label}: empty answer`);
      checkWording(puzzle, label, failures);
      const reloaded = JSON.parse(JSON.stringify(puzzle)) as MechPuzzle<MechBase>;
      failures.push(...mechanic.check(reloaded, level).map((problem) => `${label}: ${problem}`));
      keys.add(puzzle.key);
    }
    if (keys.size < VARIETY) failures.push(`${id} L${level}: only ${keys.size} different puzzles in ${BUILDS} builds`);
  }
  return failures;
}

const sourceOf = (q: Question) => {
  const mech = mechPayload(q);
  return mech ? `${mech.tour}:${mech.level}` : `kit:${String(q.payload?.template)}`;
};

function checkMisses(stage: StageDef, set: Question[], seed: number, failures: string[]): void {
  const seen = new Set(set.flatMap(questionKeys));
  set.forEach((first, slot) => {
    let missed = first;
    // A long run of misses in one slot per seed, a single miss in the others.
    for (let miss = 0; miss < (slot === seed % set.length ? MISS_RUN : 1); miss++) {
      const label = `${stage.id} seed ${seed} slot ${slot + 1} miss ${miss + 1}`;
      const [fresh] = generateQuestionSet(stage.generator, mechSessionParams(missed, stage.params), 1, seed * 31 + slot * 100 + miss, { difficulty: 0.4, easier: miss > 1 }, seen);
      if (!fresh) { failures.push(`${label}: no replacement`); return; }
      if (sourceOf(fresh) !== sourceOf(missed)) failures.push(`${label}: ${sourceOf(missed)} became ${sourceOf(fresh)}`);
      if (questionKeys(fresh).some((key) => seen.has(key))) failures.push(`${label}: repeats a shown question`);
      questionKeys(fresh).forEach((key) => seen.add(key));
      missed = fresh;
    }
  });
}

function checkLesson(stage: StageDef, seed: number, difficulty: number, failures: string[]): Question[] {
  const label = `${stage.id} seed ${seed} d${difficulty}`;
  const params = mechParams(stage);
  const plan = () => generateQuestionSet(stage.generator, stage.params, stage.questions, seed, { difficulty, easier: false });
  const set = plan();
  if (JSON.stringify(set) !== JSON.stringify(plan())) failures.push(`${label}: not deterministic`);
  if (set.length !== stage.questions) failures.push(`${label}: ${set.length}/${stage.questions} questions`);
  const seen = new Set<string>();
  const sources = set.map(sourceOf);
  set.forEach((q) => {
    if (JSON.stringify(mechKeys(q)) !== JSON.stringify(questionKeys(q))) failures.push(`${label}: mechKeys drifted from questionKeys`);
    if (questionKeys(q).some((key) => seen.has(key))) failures.push(`${label}: repeated ${q.dedupeKey}`);
    questionKeys(q).forEach((key) => seen.add(key));
  });
  for (const task of params.tasks) if (!sources.includes(`${task.id}:${task.level}`)) failures.push(`${label}: ${task.id} never shows`);
  if (new Set(sources).size > 1 && sources.some((s, i) => i > 1 && s === sources[i - 1] && s === sources[i - 2])) failures.push(`${label}: three in a row`);
  return set;
}

export function auditMech(only?: MechId): string[] {
  if (only) return auditMechanic(only);
  const failures = MECH_IDS.flatMap((id) => auditMechanic(id));
  let questions = 0;
  let taps = 0;
  for (const stage of COURSES.flatMap((course) => course.world.stages).filter((item) => item.generator === "mech")) {
    for (const seed of SEEDS) for (const difficulty of DIFFICULTIES) {
      const set = checkLesson(stage, seed, difficulty, failures);
      questions += set.length;
      taps += set.filter((q) => q.payload?.tour === "kit-pick").length;
      if (difficulty === 0.5) checkMisses(stage, set, seed, failures);
    }
  }
  if (taps / questions > 0.15) failures.push(`mechanic courses: ${Math.round((100 * taps) / questions)}% "tap one card" (at most 15%)`);
  console.log(`Mechanic audit: ${questions} planned questions, ${Math.round((100 * taps) / questions)}% tap one card`);
  return failures;
}

if (import.meta.main) {
  const problems = auditMech(process.argv[2] as MechId | undefined);
  problems.slice(0, 40).forEach((problem) => console.error(problem));
  console.log(problems.length ? `${problems.length} problems` : "Mechanic audit passed");
  process.exit(problems.length ? 1 : 0);
}
