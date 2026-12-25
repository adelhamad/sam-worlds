// Background music: proven-viral, genuinely catchy Kevin MacLeod tracks
// (incompetech.com) — legal to bundle under CC BY 4.0 (credit on title screen).
//
// Tracks are AUTO-DISCOVERED at build time: drop any .mp3 into
// src/assets/audio/ and it joins the random rotation on the next build.
// Songs are NOT precached (keeps first load light); the service worker
// caches each one the first time it plays (CacheFirst, see vite.config.ts).
import { DEV_QUIET } from "./devQuiet";


export const MUSIC_CREDIT = '♪ Music: Kevin MacLeod (incompetech.com) — CC BY 4.0';

const TRACKS = Object.values(
  import.meta.glob("../../assets/audio/*.mp3", {
    eager: true,
    query: "?url",
    import: "default",
  }),
) as string[];

let el: HTMLAudioElement | null = null;
let playing = false;
let ducked = false;
let lastIndex = -1;
const listeners = new Set<() => void>();

/** Runs whenever the music starts or stops. */
export function onMusicChange(listen: () => void): void {
  listeners.add(listen);
}

function setPlaying(on: boolean): void {
  if (playing === on) return;
  playing = on;
  listeners.forEach((listen) => listen());
}

// Leaving the app (home screen, app switcher, tab switch) must silence the
// music — and coming back resumes it.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    el?.pause();
  } else if (playing && !ducked) {
    el?.play().catch(() => undefined);
  }
});
window.addEventListener("pagehide", () => el?.pause());

/** Silence the music without losing state (ear-training stages). */
export function duckMusic(): void {
  ducked = true;
  el?.pause();
}

export function unduckMusic(): void {
  ducked = false;
  if (playing) el?.play().catch(() => undefined);
}

function nextTrack(): string {
  // random, but never the same track twice in a row
  let i: number;
  do {
    i = Math.floor(Math.random() * TRACKS.length);
  } while (i === lastIndex && TRACKS.length > 1);
  lastIndex = i;
  return TRACKS[i];
}

function playRandom(): void {
  if (!el || TRACKS.length === 0 || ducked) return;
  el.src = nextTrack();
  el.play().catch(() => {
    // Autoplay blocked — a later user gesture will retry via startMusic().
    setPlaying(false);
  });
}

export function startMusic(): void {
  if (playing) return;
  if (!el) {
    el = new Audio();
    el.preload = "auto";
    el.volume = 0.35;
    el.muted = DEV_QUIET;
    el.addEventListener("ended", () => {
      if (playing) playRandom();
    });
  }
  setPlaying(true);
  if (ducked) return; // resumes via unduckMusic()
  if (el.src && !el.ended) {
    el.play().catch(() => {
      setPlaying(false);
    });
  } else {
    playRandom();
  }
}

export function stopMusic(): void {
  setPlaying(false);
  el?.pause();
}

export function musicPlaying(): boolean {
  return playing;
}
