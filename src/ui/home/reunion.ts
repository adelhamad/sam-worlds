// The reunion: when Pogo missed Sam (see engine/notify/feelings.ts) home opens on
// that feeling for about a second, then he notices Sam and bursts into joy, then
// his usual line follows. Once per visit, kept in memory only; the big button
// works the whole time.
import { useEffect, useState, useSyncExternalStore } from "react";
import { pogoVoice } from "../../engine/feedback/pogoVoice";
import type { MotivatorLine, Reunion } from "../../engine/quests/motivator";

const STEP_MS = { before: 1300, joy: 3200 } as const;
/** An installed app stays in memory for days: coming back after this long is a new visit. */
const NEW_VISIT_MS = 30 * 60_000;

let visit = 1;
let playedVisit = 0;
let hiddenAt: number | null = null;
const listeners = new Set<() => void>();

function onVisibility(): void {
  if (document.visibilityState === "hidden") {
    hiddenAt = Date.now();
    return;
  }
  if (hiddenAt !== null && Date.now() - hiddenAt >= NEW_VISIT_MS) {
    visit += 1;
    listeners.forEach((notify) => notify());
  }
  hiddenAt = null;
}
if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVisibility);

function subscribe(notify: () => void): () => void {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

/** The number of this visit (grows when Sam comes back after a while). */
export function useVisit(): number {
  return useSyncExternalStore(subscribe, () => visit);
}

export interface ReunionBeat {
  step: keyof typeof STEP_MS;
  line: MotivatorLine;
}

/** What Pogo is doing in the reunion right now; null before and after it. */
export function useReunion(reunion: Reunion | null): ReunionBeat | null {
  const [step, setStep] = useState<ReunionBeat["step"] | null>(() => (reunion && playedVisit !== visit ? "before" : null));
  useEffect(() => {
    if (!step) return undefined;
    playedVisit = visit;
    if (step === "joy") pogoVoice.yay(); // silent until the first tap unlocks the audio
    const timer = setTimeout(() => setStep(step === "before" ? "joy" : null), STEP_MS[step]);
    return () => clearTimeout(timer);
  }, [step]);
  return step && reunion ? { step, line: reunion[step] } : null;
}
