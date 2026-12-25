// Parent Section → "Pogo's reminders": the switch, what this device can do, and
// a real test of every feeling. How it works: docs/NOTIFICATIONS.md.
import { useEffect, useState } from "react";
import { FEELINGS, noteIcon, type Feeling } from "../../engine/notify/feelings";
import { reminderWay, testNote, type ReminderWay } from "../../engine/notify/reminders";
import { sampleNote } from "../../engine/notify/schedule";
import { persona } from "../../persona.config";
import { lastLessonDay } from "../../state/questSignals";
import { useGame } from "../../state/store";
import "./parent-reminders.css";

const TEST_DELAY_MS = 8_000;

const WAYS: Record<ReminderWay, string> = {
  push: "This device can get reminders by push: one between 16:00 and 17:00 and one between 18:00 and 19:00 (Dubai time).",
  sync: "This device can get reminders without any setup, but Chrome picks the moment: at most about twice a day, sometimes not at all if the app is rarely opened. For steady hours, set up push once (docs/NOTIFICATIONS.md).",
  none: "Nothing can reach this device while the app is closed yet. On an Android tablet, install the app from Chrome's menu and open it from its icon. On iPad / iPhone, add it to the home screen; it also needs the push setup (docs/NOTIFICATIONS.md).",
};

export function ParentReminders() {
  const on = useGame((s) => s.remindersOn);
  const lastDay = useGame(lastLessonDay);
  const setReminders = useGame((s) => s.setReminders);
  const [way, setWay] = useState<ReminderWay | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    let gone = false;
    void reminderWay().then((found) => { if (!gone) setWay(found); });
    return () => { gone = true; };
  }, []);

  const toggle = async () => {
    setBusy(true);
    const armed = await setReminders(!on);
    setBusy(false);
    setNote(!on && !armed ? "It could not be turned on. Allow notifications for this app, check the note below, then try again." : null);
  };

  const test = async (feeling: Feeling) => {
    const sent = await testNote(feeling, TEST_DELAY_MS);
    setNote(sent
      ? "It comes in 8 seconds. Lock the screen now to see and hear it as he will."
      : "Notifications are not allowed for this app, or the app is not fully loaded yet.");
  };

  return (
    <section className="panel parent-block">
      <h2>Pogo&rsquo;s reminders</h2>
      <p className="dim">
        When {persona.name} has not done a lesson, Pogo misses him: first he waits, then a tear, then he cries.
        One lesson makes him happy and keeps the rest of the day quiet. At most two a day, only between 8:00 and
        19:30. After four days away he sits calmly at his window, once a day.
      </p>
      <div className="parent-row">
        <button type="button" className={`btn ${on ? "btn-primary" : "btn-secondary"}`} aria-pressed={on} disabled={busy} onClick={() => void toggle()}>
          {on ? "Reminders are on" : "Turn reminders on"}
        </button>
      </div>
      {note && <p className="history-redeemed" role="status">{note}</p>}
      <p className="dim">Last lesson: {lastDay ?? "none yet"}. (Resetting the daily quests forgets this day.)</p>
      {way && <p className="dim">{WAYS[way]}</p>}
      <h3>Try one</h3>
      <ul className="parent-notes">
        {FEELINGS.map((feeling) => {
          const { title, body } = sampleNote(feeling);
          return (
            <li key={feeling}>
              <img src={noteIcon(feeling)} alt="" width={56} height={56} />
              <span><b>{title}</b>{body}</span>
              <button type="button" className="btn btn-secondary" aria-label={`Send “${title}”`} onClick={() => void test(feeling)}>Send</button>
            </li>
          );
        })}
      </ul>
      <p className="dim">
        Sound and vibration follow the device. On Android: long-press a reminder, open its settings, choose
        &ldquo;Default&rdquo; (not &ldquo;Silent&rdquo;), then pick a sound and switch vibration on. A web app cannot
        play its own sound there. iPads do not vibrate.
      </p>
      <p className="dim">
        The app icon also shows a small mark when Pogo misses him, or when a quest prize, the quest chest or the
        daily gift is waiting.
      </p>
    </section>
  );
}
