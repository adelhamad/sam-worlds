// Runs the real service worker file (public/notify-sw.js) with a fake browser
// around it: what is shown when a push or a periodic sync wakes it, and when it
// must stay silent. Part of `bun run audit:questions`.
import { existsSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { FEELINGS, NOTE_BADGE, noteIcon, noteScene } from "../src/engine/notify/feelings";
import { PLAN_CACHE, PLAN_KEY, type NotePlan } from "../src/engine/notify/plan";
import { dayKey, noteSlots } from "../src/engine/notify/schedule";

const PUBLIC = resolve(import.meta.dirname, "../public");

interface Shown { title: string; options: Record<string, unknown> }
type Handler = (event: Record<string, unknown>) => void;

async function worker(now: number, plan: NotePlan | null) {
  const stores = new Map<string, Map<string, string>>();
  const caches = {
    has: async (name: string) => stores.has(name),
    open: async (name: string) => {
      const store = stores.get(name) ?? new Map<string, string>();
      stores.set(name, store);
      return {
        match: async (key: string) => (store.has(key) ? new Response(store.get(key)) : undefined),
        put: async (key: string, value: Response) => void store.set(key, await value.text()),
      };
    },
  };
  if (plan) await (await caches.open(PLAN_CACHE)).put(PLAN_KEY, new Response(JSON.stringify(plan)));
  const shown: Shown[] = [];
  const opened: string[] = [];
  const handlers = new Map<string, Handler>();
  const clock = { now };
  class FakeDate extends Date {
    constructor(value?: number) { super(value ?? clock.now); }
    static override now() { return clock.now; }
  }
  const self = {
    addEventListener: (type: string, handler: Handler) => handlers.set(type, handler),
    navigator: { setAppBadge: async () => undefined },
    registration: {
      scope: "https://app.test/",
      showNotification: async (title: string, options: Record<string, unknown>) => {
        // What a real browser throws for.
        if (options.silent && options.vibrate) throw new TypeError("silent with vibrate");
        if (options.renotify && !options.tag) throw new TypeError("renotify without tag");
        shown.push({ title, options });
      },
    },
    clients: { matchAll: async () => [], openWindow: async (url: string) => void opened.push(url) },
  };
  // Our own file from public/, in a dev check.
  // eslint-disable-next-line sonarjs/code-eval
  runInNewContext(await Bun.file(join(PUBLIC, "notify-sw.js")).text(), { self, caches, Response, URL, Date: FakeDate, setTimeout, console });
  const fire = async (type: string, event: Record<string, unknown>) => {
    const waits: Promise<unknown>[] = [];
    handlers.get(type)?.({ ...event, waitUntil: (work: Promise<unknown>) => waits.push(work) });
    await Promise.all(waits);
  };
  return { shown, opened, clock, fire };
}

const at = (hour: number, minute = 0) => new Date(2026, 10, 18, hour, minute).getTime();

export async function auditNotifyWorker(): Promise<string[]> {
  const failures: string[] = [];
  const must = (ok: boolean, what: string) => { if (!ok) failures.push(`notify-sw: ${what}`); };
  const joy = { title: "Joy", body: "Joy" };
  // He played yesterday; the app wrote its plan then.
  const visit = new Date(2026, 10, 17, 15, 0).getTime();
  const plan: NotePlan = {
    playedDay: dayKey(new Date(visit)), joy, action: "Cheer up",
    slots: noteSlots(visit, { questsOpenToday: 0, nextLesson: null, chestWaiting: false, playedToday: true, daysAway: 0 }),
  };
  const sync = { tag: "pogo-note" };

  const home = await worker(at(3), plan);
  await home.fire("periodicsync", sync);
  must(home.shown.length === 0, "shows something at 3 in the night");
  home.clock.now = at(16);
  await home.fire("periodicsync", sync);
  await home.fire("periodicsync", sync);
  must(home.shown.length === 1 && home.shown[0].options.icon === noteIcon("waiting"), "a daytime sync must show one waiting note");
  home.clock.now = at(18);
  await home.fire("periodicsync", sync);
  must(home.shown.length === 2 && home.shown[1].options.image === noteScene("teary"), "the evening note must be the teary one");
  must(home.shown.every(({ options }) => options.silent === false && options.renotify === true && Array.isArray(options.vibrate)), "notes must ring and vibrate");
  await home.fire("notificationclick", { notification: { close: () => undefined, data: home.shown[1]?.options.data } });
  must(home.opened[0] === "https://app.test/#/hub", `a tap must open Pogo's home (got ${home.opened[0]})`);

  const played = await worker(at(16), { ...plan, playedDay: dayKey(new Date(at(9))) });
  await played.fire("push", { data: { json: () => ({ title: "Pogo is crying", body: "x", feeling: "crying" }) } });
  must(played.shown[0]?.title === "Joy" && played.shown[0].options.silent === true, "a push after a lesson must be happy and silent");

  const bare = await worker(at(16), null);
  await bare.fire("periodicsync", sync);
  must(bare.shown.length === 0, "a sync without a plan must stay silent");
  await bare.fire("push", { data: { json: () => ({ title: "Pogo misses you", body: "x", feeling: "teary" }) } });
  await bare.fire("push", { data: { json: () => { throw new Error("not json"); } } });
  await bare.fire("push", { data: null });
  must(bare.shown.length === 3 && bare.shown[0].title === "Pogo misses you", "a push must always show something");

  let bytes = 0;
  for (const file of [NOTE_BADGE, ...FEELINGS.flatMap((feeling) => [noteIcon(feeling), noteScene(feeling)])]) {
    if (existsSync(join(PUBLIC, file))) bytes += statSync(join(PUBLIC, file)).size;
    else failures.push(`notify-sw: public/${file} is missing`);
  }
  if (bytes > 700_000) failures.push(`notify-sw: pictures weigh ${Math.round(bytes / 1000)} kB`);
  return failures;
}

if (import.meta.main) {
  const failures = await auditNotifyWorker();
  console.log(failures.join("\n") || "Notification worker audit passed");
  process.exit(failures.length ? 1 : 0);
}
