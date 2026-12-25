// What the course voice is saying right now, for things that move with it: the
// sound waves on a speaker, the glow that runs along a phrase. Only observes:
// useVoice marks the start, and the end is noticed here (the device voice is
// polled because iOS does not always fire `end`; a recording has a known length).
import { useSyncExternalStore } from "react";
import { DEV_QUIET } from "../../../engine/feedback/devQuiet";

export interface Spoken {
  /** Grows with every line, so a repeat of the same words restarts its glow. */
  id: number;
  /** What the voice reads (a card's `say`, or a tile's). */
  text: string;
  /** About how long it takes. */
  ms: number;
}

const POLL_MS = 120;
/** The device voice needs a moment before it reports that it is speaking. */
const GRACE_MS = 400;

let current: Spoken | null = null;
let count = 0;
let timer = 0;
const listeners = new Set<() => void>();

function set(next: Spoken | null): void {
  current = next;
  for (const listener of listeners) listener();
}

/** A guess for the device voice: a short breath, then a steady pace. */
export function guessMs(text: string, rate: number): number {
  return Math.round((320 + text.length * 62) / Math.max(0.3, rate));
}

function deviceBusy(): boolean {
  const synth = window.speechSynthesis;
  return synth.speaking || synth.pending;
}

/** The voice started. `device`: watch the speech engine; otherwise it lasts exactly `ms`. */
export function markSpeaking(text: string, ms: number, device: boolean): void {
  window.clearTimeout(timer);
  count += 1;
  set({ id: count, text, ms });
  const began = performance.now();
  const check = () => {
    const past = performance.now() - began;
    // Quiet development has no real voice to watch: the guess stands in for it.
    const busy = device && !DEV_QUIET ? past < GRACE_MS || (deviceBusy() && past < ms * 2.5 + 1500) : past < ms;
    if (busy) timer = window.setTimeout(check, POLL_MS);
    else set(null);
  };
  timer = window.setTimeout(check, POLL_MS);
}

export function stopSpeaking(): void {
  window.clearTimeout(timer);
  if (current) set(null);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The line being said, if it is `text` (null while anything else, or nothing, is heard). */
export function useSpoken(text: string | null | undefined): Spoken | null {
  return useSyncExternalStore(subscribe, () => (text && current?.text === text ? current : null), () => null);
}
