// What Pogo's notifications say and when they may show — pure, so it can be
// audited without a browser. Every visit writes the next two weeks as a list of
// time windows (see plan.ts); whoever wakes the closed app (a push, or Chrome's
// periodic sync) finds the window it is in. At most two a day, daytime only,
// and a day with a finished lesson stays quiet. How Pogo feels: feelings.ts.
import { COURSES } from "../../content/courses";
import { HOME } from "../../strings/home";
import { feelingFor, LATE_FROM_MIN, type Feeling } from "./feelings";

export interface Cheer {
  title: string;
  body: string;
}

/** What is knowable when reminders are (re)armed. */
export interface ReminderContext {
  /** Quests not finished yet today. */
  questsOpenToday: number;
  /** Title of the lesson the Continue button would start. */
  nextLesson: string | null;
  /** A unit treasure chest is ready to open on some course path. */
  chestWaiting: boolean;
  /** A lesson was finished today — the rest of today stays quiet. */
  playedToday?: boolean;
  /** Whole days since the last finished lesson (null = never played). */
  daysAway: number | null;
}

export interface NoteSlot extends Cheer {
  /** `<day>-<part>`: a window shows one note, once. */
  id: string;
  /** Epoch ms: the note may show from … until. */
  from: number;
  until: number;
  feeling: Feeling;
}

/** Quiet hours: nothing before 08:00 or after 19:30, device time. */
export const QUIET_BEFORE_MIN = 8 * 60;
export const QUIET_AFTER_MIN = 19 * 60 + 30;
export const NOTE_DAYS = 14;
/** He was just here: nothing for this long. */
export const MIN_LEAD_MS = 45 * 60 * 1000;

const PARTS = [
  { key: "day", from: QUIET_BEFORE_MIN, until: LATE_FROM_MIN },
  { key: "eve", from: LATE_FROM_MIN, until: QUIET_AFTER_MIN },
] as const;

const C = HOME.cheers;
const N = HOME.notes;

/** The friendly invitations of a normal day (one per course, plus general ones). */
export function cheerPool(): Cheer[] {
  const courses = COURSES.map((course, i) => C.course[i % C.course.length](course.title, course.icon));
  return [...N.waiting, C.quests, C.gift, ...courses, ...C.general];
}

/** Every notification text there is (for the audit). `lesson` fills the "next lesson" cheer. */
export function allCheers(lesson: string): Cheer[] {
  return [C.chest, C.next(lesson), ...cheerPool(), ...N.teary, ...N.crying, ...N.window, N.joy];
}

/** The most relevant invitation, if anything specific is waiting. */
export function leadCheer(context: ReminderContext | undefined): Cheer | null {
  if (!context) return null;
  if (context.chestWaiting) return C.chest;
  if (context.nextLesson) return C.next(context.nextLesson);
  return context.questsOpenToday > 0 ? C.quests : null;
}

/** The example the Parent Section shows and sends as a test. */
export function sampleNote(feeling: Feeling): Cheer {
  return feeling === "joy" ? N.joy : N[feeling][0];
}

const pad = (value: number) => String(value).padStart(2, "0");
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayNumber = (d: Date) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);

function textFor(feeling: Feeling, turn: number, lead: Cheer | null): Cheer {
  if (feeling === "waiting") {
    const pool = cheerPool();
    return lead ?? pool[turn % pool.length];
  }
  return feeling === "joy" ? N.joy : N[feeling][turn % N[feeling].length];
}

/** Days when Pogo only waits (never played) or sits at his window get one note, not two. */
const once = (feeling: Feeling) => feeling === "waiting" || feeling === "window";

/** The windows of the next two weeks, as things stand now. */
export function noteSlots(now: number, context?: ReminderContext): NoteSlot[] {
  const start = new Date(now);
  const away = context?.playedToday ? 0 : context?.daysAway ?? null;
  let lead = leadCheer(context);
  const slots: NoteSlot[] = [];
  for (let offset = context?.playedToday ? 1 : 0; offset < NOTE_DAYS; offset++) {
    for (const part of PARTS) {
      const at = (minutes: number) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + offset, 0, minutes);
      const from = Math.max(at(part.from).getTime(), now + MIN_LEAD_MS);
      const until = at(part.until).getTime();
      const feeling = feelingFor(away === null ? null : away + offset, part.from);
      if (from >= until || (part.key === "eve" && once(feeling))) continue;
      const cheer = textFor(feeling, dayNumber(at(part.from)), lead);
      if (cheer === lead) lead = null; // what is waiting now leads once
      slots.push({ id: `${dayKey(at(part.from))}-${part.key}`, from, until, feeling, ...cheer });
    }
  }
  return slots;
}
