// Push reminders — the pure part: who gets a reminder now, and what it says.
// No network and no secrets here, so the audit can test it. Imports in api/ end
// in ".js": Vercel runs these files in plain Node (scripts/audit-push-node.ts).
import { feelingFor, LATE_FROM_MIN, type Feeling } from "../../src/engine/notify/feelings.js";

/** What the server keeps per device. No name, no progress — only how to reach the app. */
export interface PushRecord {
  /** The browser's push subscription (endpoint + keys), as the device sent it. */
  subscription: { endpoint: string; keys?: { p256dh?: string; auth?: string } };
  /** IANA time zone of the device, e.g. "Asia/Dubai" — used only for quiet hours. */
  tz: string;
  /** Local day (YYYY-MM-DD) on which a lesson was last finished; that day stays quiet. */
  playedDay?: string;
  /** `<local day>-<day|eve>` of the last reminder sent: never two in one part of a day. */
  sentPart?: string;
}

export interface PushMessage {
  title: string;
  body: string;
  feeling: Feeling;
}

/** Used only when the device has no plan of its own (src/engine/notify/plan.ts): no name in here. */
export const PUSH_MESSAGES: Record<Feeling, Omit<PushMessage, "feeling">> = {
  waiting: { title: "Pogo is waiting for you", body: "He has a lesson ready. Will you come?" },
  teary: { title: "Pogo misses you", body: "One little lesson makes him smile again." },
  crying: { title: "Pogo is crying", body: "Boo hoo! One little lesson dries his tears." },
  window: { title: "Pogo is at the window", body: "He is looking out for you. Come and say hi!" },
  joy: { title: "Pogo is so happy", body: "You played today! He is doing a happy dance." },
};

/** Reminders are only sent between these local times. */
export const QUIET_BEFORE_MIN = 8 * 60;
export const QUIET_AFTER_MIN = 19 * 60 + 30;

/** The local date and minutes-after-midnight in a time zone (falls back to UTC for a bad zone). */
export function localClock(now: Date, tz: string): { day: string; minutes: number } {
  const read = (zone: string) => {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(now);
    const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
    return { day: `${get("year")}-${get("month")}-${get("day")}`, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
  };
  try {
    return read(tz);
  } catch {
    return read("UTC");
  }
}

export interface Due {
  /** Goes into `sentPart`. */
  part: string;
  message: PushMessage;
  /** Seconds a push service may hold it for a device that is off: never into the evening. */
  ttl: number;
}

/** What this device should get now, or null: only in the daytime, once per part of the
 *  day, never on a day the child already finished a lesson. Mirrors noteSlots() in the app. */
export function dueNow(record: PushRecord, now: Date): Due | null {
  const { day, minutes } = localClock(now, record.tz);
  if (minutes < QUIET_BEFORE_MIN || minutes >= QUIET_AFTER_MIN || record.playedDay === day) return null;
  const late = minutes >= LATE_FROM_MIN;
  const part = `${day}-${late ? "eve" : "day"}`;
  if (record.sentPart === part) return null;
  const away = record.playedDay ? Math.round((Date.parse(day) - Date.parse(record.playedDay)) / 86_400_000) : null;
  const feeling = feelingFor(away, minutes);
  // Days when Pogo only waits, or sits at his window, get one reminder.
  if (late && (feeling === "waiting" || feeling === "window")) return null;
  const until = late ? QUIET_AFTER_MIN : LATE_FROM_MIN;
  return { part, message: { ...PUSH_MESSAGES[feeling], feeling }, ttl: (until - minutes) * 60 };
}

/** A push subscription we are willing to store: an https endpoint with both keys, of sane size. */
export function validSubscription(value: unknown): value is PushRecord["subscription"] {
  const sub = value as PushRecord["subscription"] | null;
  if (!sub || typeof sub.endpoint !== "string" || sub.endpoint.length > 1024) return false;
  if (!sub.endpoint.startsWith("https://")) return false;
  const { p256dh, auth } = sub.keys ?? {};
  return typeof p256dh === "string" && typeof auth === "string" && p256dh.length < 256 && auth.length < 128;
}

export function validDay(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}
