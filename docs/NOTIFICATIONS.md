# Daily quests, Pogo's feelings, reminders and the app badge

What brings Sam back, and what each device can actually do. Everything here runs on the
device — no server, no accounts (`CLAUDE.md`) — except push reminders, which stay off until
the owner adds the keys (last section). Tone rules from `SAMS_GAME_PLAN.md` §1 apply: no
streaks, no countdowns, nothing is ever lost.

**Pogo misses him (owner's decision, 2026-12-25).** Sam loves cheering up a sad mascot, so
Pogo may miss him, tear up and cry — on the home screen and in notifications. The limits:
it is Pogo's own feeling, every line says how to cheer him up, no line blames Sam, one
lesson always makes Pogo happy for the rest of the day, and after four days away he gets
calmer, not louder.

## What exists

| Piece | Where | What it does |
|---|---|---|
| Daily quests | `src/engine/quests/daily.ts`, `src/state/quests.ts` | Three goals a day, picked from the date. Every world and course feeds the counters. Prizes are collected at home; the quest chest opens once all three are collected. "Quest days" only grows. |
| Pogo's line at home | `src/engine/quests/motivator.ts` (`pogoLine`), strings in `HOME.pogo` | One warm line based on what is true right now. Order: quest chest ready → quests to collect → a unit chest waiting (names the course) → welcome back after 2+ days away → praise for today (or how close the nearest quest is) → 1–2 lessons to a unit chest → the next lesson by name → hello for a brand-new player → time of day (a calm "sleepy" line at night). 3–4 variants each, rotated by `facts.turn`. |
| Quest row after a lesson | `src/modules/tour/lesson/QuestRow.tsx` | Today's quests as pills on "Lesson complete!". Quests this lesson finished pop with "Quest done! Collect it at home!". |
| Pogo's feelings | `src/engine/notify/feelings.ts` | One source for home, notifications and pictures. Played yesterday: he waits, from 17:00 a tear. Two days: a tear, then crying. Three: crying. Four and more: calm at his window. Played today: joy. |
| Notification plan | `schedule.ts`, `plan.ts` | On every visit and after every lesson the app writes the next 14 days as time windows with ready texts into a cache on the device. At most two a day (08:00–17:00 and 17:00–19:30), none on a day with a lesson. His name and next lesson never leave the device. |
| Waking the closed app | `reminders.ts`, `push.ts` | By push when the app was built with a key, else by Chrome's periodic background sync. Never both. Parent switch `remindersOn`. |
| Pictures | `public/notify/`, made by `scripts/build-notify-art.mjs` | A face and a wide scene per feeling, and the white status-bar shape. |
| App-icon badge | `src/engine/notify/badge.ts` | A number on the installed app's icon when something good is waiting: a quest prize to collect, the quest chest, or today's daily gift. A notification also puts a 1 there until the app opens. |
| Signals bridge | `src/state/questSignals.ts` (started in `src/main.tsx`) | Keeps the badge in sync, re-arms reminders with fresh context after each finished lesson and whenever the app goes to the background, and remembers which quests were done when a lesson began (for the quest row). |
| Service worker | `public/notify-sw.js` | Shows the plan's note for the current time window (picture, sound, vibration, a "Cheer up Pogo" button), at most once per window. A tap opens Pogo's home; an open game is only focused. |
| Audit | `scripts/audit-motivators.ts` (run by `scripts/audit-questions.ts`) | Checks every Pogo line (≤ 9 words) and reminder (title ≤ 5, body ≤ 12 words) for banned words, checks the moods, and checks the plan (≤ 2 a day, quiet hours, quiet after a lesson, order of feelings). `audit-notify-sw.ts` runs the real worker file in a fake browser. |

## Which platforms get what

No browser lets a closed web app set its own alarm (the Notification Triggers API was never
shipped), so something has to wake it:

| Platform | No setup (periodic sync) | With push set up | Sound / vibration | App-icon badge |
|---|---|---|---|---|
| Android, Chrome, **installed** app | Yes, but Chrome picks the moment: at least 12 hours apart, rarer if the app is seldom opened, and nothing if it wakes at night | Yes, at the planned hours | The phone's own setting for this app | Yes |
| iPhone / iPad, home-screen app, 16.4+ | No | Yes | System sound; iPads do not vibrate | Yes, once notifications are allowed |
| Desktop Chrome / Edge, installed | Yes, while it runs | Yes, while the browser runs | System sound | Yes |
| Firefox, Safari on macOS | No | Yes | System sound | No / partial |

**Sound and vibration on Android.** The app asks for both (`vibrate`, not silent), but since
Android 8 the system ignores a website's own pattern and uses the app's notification
settings. Long-press one of Pogo's notifications → settings → "Default", choose a sound,
switch vibration on. A web app cannot ship its own notification sound or a home-screen
widget; both would need a real Android app.

**Try it:** Parent Section → "Pogo's reminders" → Send. It arrives 8 seconds later, so the
screen can be locked first.

## Push reminders (built, OFF until you add the keys)

Push is the only thing that reaches Sam while the app is closed, on any platform
(including iPhone / iPad, for a home-screen app). It is in the code but does nothing — no
network call, no subscription — until the four setup steps below are done. This is the one
deliberate exception to the "no server code, no env secrets, no runtime network calls"
rules in `CLAUDE.md`, and it only applies once the owner switches it on.

### What it does when on

- When the parent turns the reminders on, the device asks the browser for a push
  subscription and registers it with `/api/push` (`src/engine/notify/push.ts`).
- Twice a day (`vercel.json`: 12:00 and 14:00 UTC, so 16:00 and 18:00 in Dubai; Vercel's free
  plan runs it at some minute within that hour) `/api/push-send` sends one reminder to each
  device — only between 08:00 and 19:30 in the device's own time zone, never on a day with a
  finished lesson, never twice in the same part of a day. A device that is off gets it later
  the same afternoon or not at all, never at night.
- The device shows its own plan's text and picture; the text in the push is only a fallback.
- Turning reminders off unsubscribes the device and deletes it from the store.

What the server keeps per device: the push subscription (an address at Apple / Google /
Mozilla plus two keys), the time zone, the last day a lesson was finished, and which reminder
was sent last. No name, no progress, no account.

### Turn it on (about 10 minutes, once)

1. **Keys.** `bun run push:setup you@example.com` makes the keys and stores them in the Vercel
   project (sign in first with `bunx vercel login`). It adds `VITE_PUSH_PUBLIC_KEY` (public),
   `VAPID_PRIVATE_KEY` and `CRON_SECRET` (secret) and `VAPID_SUBJECT` (the contact push services
   ask for), and never replaces one that exists.
2. **Store.** In the Vercel project: Storage → add "Upstash for Redis" (free plan). It adds
   `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
3. **Redeploy**, then on Sam's device: Parent Section → "Pogo's reminders" → on, and allow
   notifications. On iPad / iPhone add the app to the home screen first and open it from there.
4. **Check once:** in the daytime, on a day without a lesson, Vercel → Settings → Cron Jobs →
   Run. The reminder should arrive within a minute.

To change the hours, edit `vercel.json` (UTC) and the text in `ParentReminders.tsx`. To turn push
off, remove `VITE_PUSH_PUBLIC_KEY` and redeploy.

### Where the code is

| Piece | Where |
|---|---|
| Device side (subscribe, unsubscribe, "played today") | `src/engine/notify/push.ts`, called from `reminders.ts` |
| Endpoints | `api/push.ts` (POST from the app), `api/push-send.ts` (GET, twice a day) |
| Logic (quiet hours, message of the day, validation) | `api/_lib/pushLogic.ts`, `api/_lib/pushHandlers.ts` |
| Store + sender (Upstash REST, Web Push / VAPID) | `api/_lib/pushEnv.ts` |
| Audits (inside `bun run check`) | `scripts/audit-push.ts`, `audit-push-node.ts`, `audit-notify-sw.ts` |
| Setup | `scripts/push-setup.ts` (`bun run push:setup`) |

### What is and is not verified

Verified here: the handlers, quiet hours and feelings (`audit-push.ts`), that the endpoints
load in plain Node as on Vercel (`audit-push-node.ts`; until 2026-12-25 they crashed there
with a 500), and the worker file in a fake browser. NOT verified: a real push arriving on
a phone or tablet, and how often Chrome really wakes the installed app by itself.
