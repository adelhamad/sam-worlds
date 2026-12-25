// Pogo's notifications, device side. The web cannot set an alarm for a closed
// app, so something has to wake the service worker:
//   push  — the daily sender in api/ (exact enough hours, every platform), once
//           the owner has added the keys;
//   sync  — Chrome's periodic background sync, for an installed app on Android /
//           desktop Chromium: no server at all, but Chrome picks the moment (at
//           most about twice a day, and less often if the app is rarely opened).
// Either way the worker shows what the plan on this device says (schedule.ts).
// Platform notes and setup: docs/NOTIFICATIONS.md.
import { dayKey, noteSlots, sampleNote, type ReminderContext } from "./schedule";
import { clearPlan, writePlan } from "./plan";
import { disablePush, enablePush, notePlayedToday, pushReady } from "./push";
import type { Feeling } from "./feelings";
import { HOME } from "../../strings/home";

export type { ReminderContext };

const READY_TIMEOUT_MS = 10_000;
const SYNC_TAG = "pogo-note";
const SYNC_EVERY_MS = 12 * 60 * 60 * 1000;

interface PeriodicSync {
  register: (tag: string, options: { minInterval: number }) => Promise<void>;
  unregister: (tag: string) => Promise<void>;
}
type SyncRegistration = ServiceWorkerRegistration & { periodicSync?: PeriodicSync };

/** How notifications reach this device while the app is closed. */
export type ReminderWay = "push" | "sync" | "none";

// Callers that do not pass a context (App start, the parent switch) get the
// one the quest signals bridge registers, so every re-arm is context-aware.
let contextSource: (() => ReminderContext | undefined) | null = null;

export function setReminderContextSource(source: (() => ReminderContext | undefined) | null): void {
  contextSource = source;
}

function currentContext(): ReminderContext | undefined {
  try {
    return contextSource?.();
  } catch {
    return undefined;
  }
}

export function notificationsSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window && "serviceWorker" in navigator;
}

async function syncAllowed(): Promise<boolean> {
  if (typeof window === "undefined" || !("PeriodicSyncManager" in window)) return false;
  try {
    // Granted by the browser itself, only to an installed app.
    const answer = await navigator.permissions.query({ name: "periodic-background-sync" as PermissionName });
    return answer.state === "granted";
  } catch {
    return false;
  }
}

export async function reminderWay(): Promise<ReminderWay> {
  if (!notificationsSupported()) return "none";
  if (pushReady()) return "push";
  return (await syncAllowed()) ? "sync" : "none";
}

export async function requestReminderPermission(): Promise<NotificationPermission> {
  if (!notificationsSupported()) return "denied";
  return Notification.requestPermission();
}

/** The service worker registration, or null if it never becomes ready (dev, no SW). */
function swReady(): Promise<SyncRegistration | null> {
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), READY_TIMEOUT_MS));
  return Promise.race([navigator.serviceWorker.ready, timeout]);
}

async function setSync(reg: SyncRegistration, on: boolean): Promise<boolean> {
  if (!reg.periodicSync) return false;
  if (!on) await reg.periodicSync.unregister(SYNC_TAG);
  else await reg.periodicSync.register(SYNC_TAG, { minInterval: SYNC_EVERY_MS });
  return on;
}

function lastPlayed(now: number, context: ReminderContext | undefined): string | null {
  const away = context?.playedToday ? 0 : context?.daysAway ?? null;
  if (away === null) return null;
  const day = new Date(now);
  day.setDate(day.getDate() - away);
  return dayKey(day);
}

async function arm(now: number, context: ReminderContext | undefined): Promise<boolean> {
  if (!notificationsSupported() || Notification.permission !== "granted") return false;
  const reg = await swReady();
  if (!reg) return false;
  const playedDay = lastPlayed(now, context);
  await writePlan({ playedDay, slots: noteSlots(now, context), joy: HOME.notes.joy, action: HOME.notes.action });
  const way = await reminderWay();
  // Never both: two wake-ups would mean two notifications.
  if (way !== "sync") await setSync(reg, false).catch(() => false);
  if (way === "none") return false;
  if (way === "sync") return setSync(reg, true);
  const ok = await enablePush();
  if (ok && playedDay) await notePlayedToday(playedDay);
  return ok;
}

// Re-arms run one after another so two callers can never interleave.
let queue: Promise<unknown> = Promise.resolve();

/** Write the plan for the next days and make sure something will wake the app.
 * Returns false when permission isn't granted or nothing can reach the closed
 * app on this device. Never throws. */
export function armReminders(now: number, context?: ReminderContext): Promise<boolean> {
  const run = queue.then(() => arm(now, context ?? currentContext())).catch(() => false);
  queue = run;
  return run;
}

export function disarmReminders(): Promise<void> {
  const run = queue
    .then(async () => {
      if (!notificationsSupported()) return;
      await clearPlan();
      await disablePush();
      const reg = await swReady();
      if (reg) await setSync(reg, false);
    })
    .catch(() => undefined);
  queue = run;
  return run;
}

/** He is here: take Pogo's notifications off the screen. */
export async function clearShownNotes(): Promise<void> {
  if (!notificationsSupported() || Notification.permission !== "granted") return;
  const reg = await navigator.serviceWorker.getRegistration();
  for (const note of (await reg?.getNotifications()) ?? []) note.close();
}

/** Show one of Pogo's notifications after `delayMs` — the worker waits, so the
 * screen can be locked meanwhile. Resolves false when it cannot. */
export async function testNote(feeling: Feeling, delayMs: number): Promise<boolean> {
  if (!notificationsSupported() || (await requestReminderPermission()) !== "granted") return false;
  const reg = await swReady();
  if (!reg?.active) return false;
  reg.active.postMessage({ type: "pogo-test", delayMs, note: { feeling, action: HOME.notes.action, ...sampleNote(feeling) } });
  return true;
}
