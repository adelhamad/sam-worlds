// The rhythm of a show, without any looks: which beat is on, how much of the
// line is told, whether the child has done what the beat asks, and when NEXT
// opens. Time stops while the tab is hidden; leaving hushes the voice.
import { useCallback, useEffect, useRef, useState } from "react";
import { unlockAudio } from "../../../engine/feedback/audio";
import { pogoVoice } from "../../../engine/feedback/pogoVoice";
import { primeSpeech } from "../../../engine/feedback/speech";
import { tourSfx } from "../../../engine/feedback/tourSfx";
import { useGame } from "../../../state/store";
import { SHOW } from "../../../strings/show";
import { lineMs, speakLine } from "./speakLine";
import type { ShowBeat, ShowEnd } from "./types";

const TITLE_MS = 2100;
const TITLE_STILL_MS = 900;
/** Waiting for the child: Pogo beckons after the first, NEXT opens after the second. */
const NUDGE_MS = 8000;
const RESCUE_MS = 25000;
/** From "you did it!" to the next picture. */
const DID_REST_MS = 1700;
const BEAT_MIN_MS = 1800;
const ASIDE_MS = 1700;
const KEPT_MS = 2300;

export type ShowPhase = "title" | "play" | "leaving";

export interface ShowRun {
  phase: ShowPhase;
  beat: number;
  last: boolean;
  /** Words of the line on the bubble so far. */
  words: number;
  /** The line has been said (once is enough). */
  told: boolean;
  did: boolean;
  /** NEXT may be pressed. */
  open: boolean;
  /** How long the NEXT button takes to fill (ms), and a key that restarts it. */
  fillMs: number;
  fillKey: string;
  /** Bumps each time Pogo beckons (the child has been still). */
  nudges: number;
  /** Pogo's tiny line after an early tap. */
  aside: { id: number; text: string } | null;
  raiseCurtain: () => void;
  onDid: () => void;
  next: () => void;
  back: () => void;
  sayAgain: () => void;
  /** Leave now ("skipped"), or with Pogo's promise to keep the film. */
  skip: () => void;
  leave: () => void;
}

/** How long the line is on before NEXT opens: its own length, never less than `beat.ms`. */
export function beatMs(beat: ShowBeat): number {
  return Math.max(BEAT_MIN_MS, beat.ms ?? 0, lineMs(beat.say));
}

function useHidden(): boolean {
  const [hidden, setHidden] = useState(() => document.hidden);
  useEffect(() => {
    const look = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", look);
    return () => document.removeEventListener("visibilitychange", look);
  }, []);
  return hidden;
}

interface BeatState {
  beat: number;
  /** Furthest beat reached: everything before it stays open. */
  far: number;
  told: boolean;
  did: boolean;
  rescued: boolean;
  nudges: number;
  /** Bumps on "say it again" and when the tab comes back. */
  take: number;
  words: number;
}

const start = (beat: number, far: number): BeatState => (
  { beat, far, told: false, did: false, rescued: false, nudges: 0, take: 0, words: 0 }
);

export function useShowRun({ beats, again, still, onEnd }: { beats: ShowBeat[]; again: boolean; still: boolean; onEnd: (how: ShowEnd) => void }): ShowRun {
  const [phase, setPhase] = useState<ShowPhase>("title");
  const [state, setState] = useState<BeatState>(() => start(0, 0));
  const [aside, setAside] = useState<{ id: number; text: string } | null>(null);
  const hidden = useHidden();
  const { beat, far, told, did, take } = state;
  const now = beats[beat];
  const asks = Boolean(now.ask);
  const last = beat === beats.length - 1;
  const live = phase === "play" && !hidden;
  const open = phase === "play" && (again || beat < far || (told && (!asks || did || state.rescued)));

  // ---- ending (once, whatever ends it)
  const end = useRef(onEnd);
  useEffect(() => { end.current = onEnd; });
  const over = useRef(false);
  const finish = useCallback((how: ShowEnd) => {
    if (over.current) return;
    over.current = true;
    end.current(how);
  }, []);

  // The lesson bot (and a hurried developer) ends a show with this event.
  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    const cut = () => finish("seen");
    window.addEventListener("show-end", cut);
    return () => window.removeEventListener("show-end", cut);
  }, [finish]);

  // ---- the title card
  const raiseCurtain = useCallback(() => setPhase((p) => (p === "title" ? "play" : p)), []);
  useEffect(() => {
    if (phase !== "title" || hidden) return undefined;
    const id = window.setTimeout(raiseCurtain, still ? TITLE_STILL_MS : TITLE_MS);
    return () => window.clearTimeout(id);
  }, [phase, hidden, still, raiseCurtain]);

  // ---- telling the line
  const line = now.say;
  const floor = beatMs(now);
  const quietRef = useRef(false); // a finished line is not told again just because the tab came back
  useEffect(() => { quietRef.current = told; }, [told]);
  const lastTake = useRef("");
  useEffect(() => {
    if (!live) return undefined;
    const key = `${beat}.${take}`;
    if (quietRef.current && lastTake.current === key) return undefined;
    lastTake.current = key;
    const telling = speakLine(line, {
      voice: useGame.getState().soundOn,
      onWord: (words) => setState((s) => (s.beat === beat ? { ...s, words } : s)),
    });
    let alive = true;
    const least = new Promise<void>((resolve) => { window.setTimeout(resolve, floor); });
    void Promise.all([telling.done, least]).then(() => {
      if (alive) setState((s) => (s.beat === beat ? { ...s, told: true } : s));
    });
    return () => {
      alive = false;
      telling.stop();
    };
  }, [live, beat, take, line, floor]);

  // ---- waiting for the child
  const waiting = live && told && asks && !did;
  useEffect(() => {
    if (!waiting) return undefined;
    const nudge = window.setInterval(() => {
      tourSfx.hop();
      setState((s) => ({ ...s, nudges: s.nudges + 1 }));
    }, NUDGE_MS);
    const rescue = window.setTimeout(() => setState((s) => ({ ...s, rescued: true })), RESCUE_MS);
    return () => {
      window.clearInterval(nudge);
      window.clearTimeout(rescue);
    };
  }, [waiting, beat]);

  const go = useCallback((to: number) => {
    setAside(null);
    setState((s) => start(to, Math.max(s.far, to)));
  }, []);

  const onDid = useCallback(() => {
    if (!asks) return;
    setState((s) => (s.beat === beat && !s.did ? { ...s, did: true } : s));
  }, [asks, beat]);
  useEffect(() => {
    if (!did) return;
    tourSfx.match();
    pogoVoice.happy(beat);
  }, [did, beat]);
  // Done and told: the film goes on by itself (the last picture waits for the button).
  const rolls = live && did && told && !last;
  useEffect(() => {
    if (!rolls) return undefined;
    const id = window.setTimeout(() => go(beat + 1), DID_REST_MS);
    return () => window.clearTimeout(id);
  }, [rolls, beat, go]);

  // ---- the buttons
  const asideId = aside?.id;
  useEffect(() => {
    if (asideId === undefined) return undefined;
    const id = window.setTimeout(() => setAside(null), ASIDE_MS);
    return () => window.clearTimeout(id);
  }, [asideId]);

  const touched = () => {
    unlockAudio();
    primeSpeech();
  };
  const next = () => {
    touched();
    if (phase !== "play") return;
    if (!open) {
      const lines = told && asks ? SHOW.yourTurn : SHOW.wait;
      const id = (aside?.id ?? state.words + beat) + 1;
      if (!aside) tourSfx.hop();
      setAside({ id, text: lines[id % lines.length] });
      return;
    }
    if (last) {
      tourSfx.cheer();
      finish("seen");
      return;
    }
    tourSfx.whoosh();
    go(beat + 1);
  };
  const back = () => {
    touched();
    if (phase !== "play" || beat === 0) return;
    tourSfx.flip();
    go(beat - 1);
  };
  const sayAgain = () => {
    touched();
    tourSfx.pop();
    setState((s) => ({ ...s, take: s.take + 1, words: 0 }));
  };
  const skip = () => {
    touched();
    finish("skipped");
  };
  const leave = () => {
    tourSfx.whoosh();
    setPhase("leaving");
  };
  const leaving = phase === "leaving";
  useEffect(() => {
    if (!leaving) return undefined;
    const telling = speakLine(SHOW.kept, { voice: useGame.getState().soundOn, onWord: () => undefined });
    const id = window.setTimeout(() => finish("skipped"), KEPT_MS);
    return () => {
      telling.stop();
      window.clearTimeout(id);
    };
  }, [leaving, finish]);

  return {
    phase, beat, last, words: state.words, told, did, open, fillMs: floor, fillKey: `${beat}.${hidden}`, nudges: state.nudges, aside,
    raiseCurtain, onDid, next, back, sayAgain, skip, leave,
  };
}
