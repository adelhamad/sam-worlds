// The note plan: what the service worker (public/notify-sw.js) shows when
// something wakes it while the app is closed. The app writes it on every visit
// and after every lesson; it stays on the device, so notifications can use his
// name and next lesson without any server knowing them.
import type { NoteSlot } from "./schedule";

export const PLAN_CACHE = "pogo-notes";
export const PLAN_KEY = "/pogo-notes/plan.json";

export interface NotePlan {
  /** Local day (YYYY-MM-DD) of the last finished lesson. */
  playedDay: string | null;
  slots: NoteSlot[];
  /** Shown instead of an invitation if a push arrives after he already played. */
  joy: { title: string; body: string };
  /** The button inside the notification. */
  action: string;
}

export async function writePlan(plan: NotePlan): Promise<boolean> {
  if (typeof caches === "undefined") return false;
  const cache = await caches.open(PLAN_CACHE);
  await cache.put(PLAN_KEY, new Response(JSON.stringify(plan), { headers: { "content-type": "application/json" } }));
  return true;
}

export async function clearPlan(): Promise<void> {
  if (typeof caches !== "undefined") await caches.delete(PLAN_CACHE);
}
