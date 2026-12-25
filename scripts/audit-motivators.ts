// Audit of everything Pogo says at home (engine/quests/motivator.ts) and every
// reminder notification (engine/notify/schedule.ts): sweeps a grid of facts ×
// turns and checks length, banned words and moods; then checks the reminder
// schedule's cadence, quiet hours and "played today" rule. Run from
// scripts/audit-questions.ts (part of `bun run check`).
import { COURSES } from "../src/content/courses";
import { HOME } from "../src/strings/home";
import { FEELINGS } from "../src/engine/notify/feelings";
import type { QuestKind } from "../src/engine/quests/daily";
import { gladLine, pogoLine, POGO_MOODS, reunionLines, type MotivatorFacts, type NearestQuest } from "../src/engine/quests/motivator";
import {
  allCheers, MIN_LEAD_MS, NOTE_DAYS, noteSlots, QUIET_AFTER_MIN, QUIET_BEFORE_MIN, type NoteSlot, type ReminderContext,
} from "../src/engine/notify/schedule";

const MAX_LINE_WORDS = 9;
const MAX_TITLE_WORDS = 5;
const MAX_BODY_WORDS = 12;
const BANNED_WORDS = [
  "wrong", "fail", "fails", "failed", "miss", "misses", "missed", "missing", "lose", "losing", "lost", "last chance",
  "hurry", "forget", "forgot", "forgotten", "streak",
];
const BANNED = new RegExp(String.raw`\b(${BANNED_WORDS.join("|")})\b`, "i");
/** The one exception: Pogo's own feeling, never what Sam did ("you missed…" stays banned). */
const OWN_FEELING = /\bI missed you\b|\bmisses you\b/gi;

/** Words a child reads (emoji and dashes are not words). */
function words(text: string): number {
  return text.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

function checkText(text: string, max: number, label: string, failures: string[]): void {
  if (!text.trim()) failures.push(`${label}: empty line`);
  if (words(text) > max) failures.push(`${label}: ${words(text)} words (max ${max}) — "${text}"`);
  if (BANNED.test(text.replace(OWN_FEELING, ""))) failures.push(`${label}: banned word — "${text}"`);
}

const LESSONS = COURSES.flatMap((course) => course.world.stages.map((stage) => stage.name));
const LONGEST_LESSON = [...LESSONS].sort((a, b) => words(b) - words(a))[0] ?? "Lesson";
const KINDS: QuestKind[] = ["lessons", "firstTry", "combo", "dust", "perfect"];
const NEAREST: (NearestQuest | null)[] = [
  null,
  ...KINDS.flatMap((kind) => [1, 7].map((left) => ({ kind, left, target: left + 1 }))),
];

const AXES: { [K in keyof Required<MotivatorFacts>]: MotivatorFacts[K][] } = {
  hour: [3, 9, 14, 18, 22],
  daysAway: [null, 3],
  feeling: ["waiting", "window"], // the other feelings: auditReunion
  questsToCollect: [0, 1, 2],
  questsOpen: [0, 2],
  questChestReady: [false, true],
  chestWaitingIn: [null, ...COURSES.map((course) => course.title)],
  lessonsToChest: [null, 1, 2, 3],
  nextLesson: [null, LONGEST_LESSON],
  lessonsToday: [0, 1, 3],
  nearest: NEAREST,
  turn: [-1, 0, 1, 2, 3, 4, 5],
};

/** Every combination of the axes above. */
function* factGrid(): Generator<MotivatorFacts> {
  const keys = Object.keys(AXES) as (keyof MotivatorFacts)[];
  const index = keys.map(() => 0);
  for (;;) {
    yield Object.fromEntries(keys.map((key, i) => [key, AXES[key][index[i]]])) as unknown as MotivatorFacts;
    let axis = keys.length - 1;
    while (axis >= 0 && ++index[axis] === AXES[keys[axis]].length) index[axis--] = 0;
    if (axis < 0) return;
  }
}

function auditPogoLines(failures: string[]): number {
  const seen = new Map<string, string>();
  const take = (facts: MotivatorFacts) => {
    const line = pogoLine(facts);
    if (!POGO_MOODS.includes(line.mood)) failures.push(`pogoLine: mood "${line.mood}" outside the union`);
    if (!seen.has(line.text)) seen.set(line.text, line.mood);
  };
  for (const facts of factGrid()) take(facts);
  // Every lesson name in the "next lesson" lines.
  const base: MotivatorFacts = {
    hour: 10, daysAway: 0, feeling: "joy", questsToCollect: 0, questsOpen: 3, questChestReady: false, chestWaitingIn: null,
    lessonsToChest: null, nextLesson: null, lessonsToday: 0, turn: 0,
  };
  for (const nextLesson of LESSONS) for (let turn = 0; turn < 6; turn++) take({ ...base, nextLesson, turn });
  for (let hour = 0; hour < 24; hour++) for (let turn = 0; turn < 6; turn++) take({ ...base, daysAway: 1, feeling: "waiting", hour, turn });
  for (const text of seen.keys()) checkText(text, MAX_LINE_WORDS, "pogoLine", failures);
  return seen.size;
}

/** Pogo missed Sam: the reunion at home, the offer after it, the thank-you after a lesson. */
function auditReunion(failures: string[]): number {
  const seen = new Set<string>();
  for (const feeling of FEELINGS) {
    const missed = feeling === "teary" || feeling === "crying" || feeling === "window";
    for (let turn = -1; turn < 12; turn++) {
      const scene = reunionLines(feeling, turn);
      if (Boolean(scene) !== missed) failures.push(`reunion: "${feeling}" should ${missed ? "" : "not "}play a scene`);
      if (scene && !(POGO_MOODS.includes(scene.before.mood) && scene.joy.mood === "cheer")) failures.push(`reunion: "${feeling}" has the wrong moods`);
      if (scene) seen.add(scene.before.text).add(scene.joy.text);
      seen.add(gladLine(turn));
      const facts: MotivatorFacts = {
        hour: 18, daysAway: 2, feeling, questsToCollect: 0, questsOpen: 3, questChestReady: false, chestWaitingIn: null,
        lessonsToChest: 1, nextLesson: LONGEST_LESSON, lessonsToday: 0, turn,
      };
      const offer = pogoLine(facts).text;
      if (HOME.missed.together.includes(offer) !== missed) failures.push(`reunion: "${feeling}" is followed by "${offer}"`);
      seen.add(offer);
    }
  }
  for (const text of seen) checkText(text, MAX_LINE_WORDS, "reunion", failures);
  return seen.size;
}

function auditCheerTexts(failures: string[]): number {
  const seen = new Set<string>();
  for (const lesson of LESSONS) {
    for (const cheer of allCheers(lesson)) {
      const key = `${cheer.title}|${cheer.body}`;
      if (seen.has(key)) continue;
      seen.add(key);
      checkText(cheer.title, MAX_TITLE_WORDS, "reminder title", failures);
      checkText(cheer.body, MAX_BODY_WORDS, "reminder body", failures);
    }
  }
  return seen.size;
}

function localDay(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function windowProblem(slot: NoteSlot, after: number, now: number): string | null {
  const [from, until] = [slot.from, slot.until].map((ms) => new Date(ms).getHours() * 60 + new Date(ms).getMinutes());
  if (from < QUIET_BEFORE_MIN || until > QUIET_AFTER_MIN || slot.until <= slot.from) return "window in quiet hours";
  if (localDay(slot.from) !== localDay(slot.until)) return "window over midnight";
  if (slot.from < now + MIN_LEAD_MS) return "too soon after a visit";
  if (slot.from < after) return "windows overlap";
  return slot.feeling === "joy" ? "joy is not an invitation" : null;
}

function checkSchedule(now: number, context: ReminderContext | undefined, failures: string[]): void {
  const slots = noteSlots(now, context);
  const label = `notes @ ${new Date(now).toString().slice(0, 21)}`;
  const perDay = new Map<string, number>();
  if (new Set(slots.map((slot) => slot.id)).size !== slots.length) failures.push(`${label}: duplicate ids`);
  slots.forEach((slot, i) => {
    const problem = windowProblem(slot, i > 0 ? slots[i - 1].until : 0, now);
    if (problem) failures.push(`${label}: ${problem}`);
    perDay.set(localDay(slot.from), (perDay.get(localDay(slot.from)) ?? 0) + 1);
  });
  for (const [day, count] of perDay) if (count > 2) failures.push(`${label}: ${count} notes on ${day}`);
  if (perDay.size < NOTE_DAYS - 1) failures.push(`${label}: notes cover ${perDay.size} days only`);
  if (context?.playedToday && slots.some((slot) => localDay(slot.from) === localDay(now))) failures.push(`${label}: note on a day he already played`);
}

function auditSchedule(failures: string[]): number {
  const base: ReminderContext = { questsOpenToday: 0, nextLesson: null, chestWaiting: false, playedToday: false, daysAway: 1 };
  const contexts: (ReminderContext | undefined)[] = [
    undefined,
    { ...base, questsOpenToday: 3, daysAway: null },
    { ...base, nextLesson: LONGEST_LESSON, playedToday: true, daysAway: 0 },
    { ...base, questsOpenToday: 1, nextLesson: LONGEST_LESSON, chestWaiting: true, daysAway: 6 },
    { ...base, chestWaiting: true },
  ];
  const start = new Date(2026, 10, 15, 0, 0).getTime();
  let runs = 0;
  for (let step = 0; step < 48 * 3; step++) {
    for (const context of contexts) {
      checkSchedule(start + step * 30 * 60_000, context, failures);
      runs++;
    }
  }
  const morning = new Date(2026, 10, 15, 7, 0).getTime();
  if (noteSlots(morning, contexts[4])[0]?.title !== allCheers("x")[0].title) failures.push("notes: a waiting chest does not lead");
  // The story after a lesson today: a quiet day, then two notes a day, then one calm one.
  const story = noteSlots(morning, contexts[2]).slice(0, 8).map((slot) => slot.feeling).join(" ");
  if (story !== "waiting teary teary crying crying crying window window") failures.push(`notes: feelings out of order: ${story}`);
  return runs;
}

export function auditMotivators(): string[] {
  const failures: string[] = [];
  const lines = auditPogoLines(failures) + auditReunion(failures);
  const cheers = auditCheerTexts(failures);
  const runs = auditSchedule(failures);
  if (!failures.length) console.log(`Motivator audit: ${lines} Pogo lines, ${cheers} reminder texts, ${runs} schedules passed.`);
  return failures;
}

if (import.meta.main) {
  const failures = auditMotivators();
  if (failures.length) {
    console.error(failures.slice(0, 60).join("\n"));
    console.error(`${failures.length} motivator audit failures`);
    process.exit(1);
  }
}
