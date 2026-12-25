// The one AudioContext of the app, its mute flag and the unlock rule. Nothing
// here makes a sound: see bus.ts (mixer), cue.ts (one sound) and voices.ts.
import { DEV_QUIET } from "../devQuiet";

let ctx: AudioContext | null = null;
let muted = DEV_QUIET;
const muteListeners = new Set<(muted: boolean) => void>();
const unlockListeners = new Set<() => void>();

export function setMuted(m: boolean): void {
  muted = m || DEV_QUIET;
  muteListeners.forEach((listen) => listen(muted));
}

export function isMuted(): boolean {
  return muted;
}

export function onMuteChange(listen: (muted: boolean) => void): void {
  muteListeners.add(listen);
}

/** Runs each time a gesture (re)opens the audio. */
export function onUnlock(listen: () => void): void {
  unlockListeners.add(listen);
}

/** False only when the browser can tell us that nobody has touched the page yet. */
function gestureSeen(): boolean {
  return navigator.userActivation?.hasBeenActive ?? true;
}

/** Must be called from a user gesture once (tap anywhere). */
export function unlockAudio(): void {
  // A demo that starts by itself also calls this. Without a gesture the context
  // would stay suspended, collect every sound, then play them all at once.
  if (!gestureSeen()) return;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
  }
  // iOS also reports "interrupted" (a phone call, Siri), which is not in the types.
  if (ctx.state !== "running" && ctx.state !== "closed") void ctx.resume();
  unlockListeners.forEach((listen) => listen());
}

export function audioCtx(): AudioContext | null {
  return ctx;
}

/** The context to play into right now, or null when silent (locked or muted). */
export function live(): AudioContext | null {
  return ctx && !muted ? ctx : null;
}

/** Runs `play` with every sound going into `target` (offline checks of the Sound Lab). */
export function playInto(target: OfflineAudioContext, play: () => void): void {
  const before = { ctx, muted };
  ctx = target as unknown as AudioContext;
  muted = false;
  try {
    play();
  } finally {
    ctx = before.ctx;
    muted = before.muted;
  }
}
