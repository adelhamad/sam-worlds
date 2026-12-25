// Imported into the generated service worker (see vite.config workbox.importScripts).
// Shows Pogo's notifications while the app is closed. Docs: docs/NOTIFICATIONS.md.
// The texts and time windows come from the plan the app left on this device
// (src/engine/notify/plan.ts); nothing here uses the network.

const PLAN_CACHE = "pogo-notes";
const PLAN_KEY = "/pogo-notes/plan.json";
const SHOWN_KEY = "/pogo-notes/shown.json";
const SYNC_TAG = "pogo-note";
const NOTE_TAG = "pogo-note";
const FEELINGS = ["waiting", "teary", "crying", "window", "joy"];
// Two soft taps, a pause, two more: a knock on the door. Android 8 and later
// uses the phone's own setting for this app instead.
const KNOCK = [90, 70, 90, 380, 90, 70, 90];
const FALLBACK = { feeling: "waiting", title: "Pogo is waiting for you", body: "One little lesson makes him happy." };

async function readJson(key) {
  try {
    // `has` first: opening a cache would create it.
    if (!(await caches.has(PLAN_CACHE))) return null;
    const hit = await (await caches.open(PLAN_CACHE)).match(key);
    return hit ? await hit.json() : null;
  } catch {
    return null;
  }
}

function localDay(now) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function showNote(note, silent) {
  const feeling = FEELINGS.includes(note.feeling) ? note.feeling : "waiting";
  const options = {
    body: note.body,
    icon: `notify/pogo-${feeling}.png`,
    image: `notify/scene-${feeling}.png`,
    badge: "notify/badge-96.png",
    tag: NOTE_TAG,
    renotify: !silent,
    silent,
    timestamp: Date.now(),
    data: { url: "./#/hub" },
  };
  // A silent notification must not carry a vibration pattern (the browser refuses it).
  if (!silent) options.vibrate = KNOCK;
  if (note.action) options.actions = [{ action: "play", title: note.action }];
  return self.registration.showNotification(note.title, options);
}

/** A small mark on the app icon too; the app clears it when it opens. */
async function markIcon() {
  try {
    await self.navigator.setAppBadge?.(1);
  } catch {
    // not installed, or not supported
  }
}

const slotNow = (plan, now) => plan?.slots?.find((slot) => slot.from <= now && now < slot.until) ?? null;

/** Chrome woke us (no server): show this window's note, once. Outside a window: nothing. */
async function onSync() {
  const plan = await readJson(PLAN_KEY);
  const slot = slotNow(plan, Date.now());
  if (!slot || (await readJson(SHOWN_KEY)) === slot.id) return;
  await showNote({ ...slot, action: plan.action }, false);
  await (await caches.open(PLAN_CACHE)).put(SHOWN_KEY, new Response(JSON.stringify(slot.id)));
  await markIcon();
}

function readPush(data) {
  try {
    const sent = data?.json();
    return typeof sent?.title === "string" && sent.title && typeof sent.body === "string" ? sent : FALLBACK;
  } catch {
    return FALLBACK;
  }
}

/** A push arrived: it must always show something, or the browser stops the pushes. */
async function onPush(data) {
  const now = new Date();
  const plan = await readJson(PLAN_KEY);
  if (plan && plan.playedDay === localDay(now)) return showNote({ feeling: "joy", ...plan.joy }, true);
  await showNote({ ...(slotNow(plan, now.getTime()) ?? readPush(data)), action: plan?.action }, false);
  return markIcon();
}

/** Focus an open app window, or launch the app at Pogo's home. An open game is never navigated away. */
async function openApp(url) {
  const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  if (wins[0]) return wins[0].focus();
  return self.clients.openWindow(new URL(url, self.registration.scope).href);
}

self.addEventListener("push", (event) => event.waitUntil(onPush(event.data)));

self.addEventListener("periodicsync", (event) => {
  if (event.tag === SYNC_TAG) event.waitUntil(onSync());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(openApp(event.notification.data?.url ?? "./#/hub"));
});

// The parent's "try it": wait here, so the screen can be locked meanwhile.
self.addEventListener("message", (event) => {
  const { type, note, delayMs } = event.data ?? {};
  if (type !== "pogo-test" || !note) return;
  const wait = Math.min(Math.max(Number(delayMs) || 0, 0), 20_000);
  event.waitUntil(new Promise((resolve) => setTimeout(resolve, wait)).then(() => showNote(note, false)));
});
