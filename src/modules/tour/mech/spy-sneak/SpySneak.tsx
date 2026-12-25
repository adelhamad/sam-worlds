// spy-sneak on screen: draw a path through the museum in the dark, press GO and
// watch Pogo tiptoe along it (Exercise), the way that works on a loop (Teach),
// and a small museum that plays by itself until the child draws (Demo).
import { useCallback, useEffect, useMemo, useState } from "react";
import { spySfx } from "../../../../engine/feedback/spySfx";
import { beatOf, sneakAnswer, type Beat, type SneakMap, type SpySneakPayload } from "../../../../engine/mech/spy-sneak/grid";
import { SPYSNEAK } from "../../../../strings/mech/spy-sneak";
import { reducedMotion, useTimers } from "../../exercises/shared";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "../contract";
import { demoMap } from "./demoMaps";
import { SneakBoard } from "./SneakBoard";
import { useSneak } from "./useSneak";
import "./spy-sneak.css";

const PREVIEW_BEATS = 6;
const PREVIEW_MS = 700;

/** Plays the lamps' 1-2-1-2 a few times. */
function useBeatPreview(): { beat: Beat | null; play: () => void } {
  const later = useTimers();
  const [beat, setBeat] = useState<Beat | null>(null);
  const play = () => {
    if (beat !== null) return;
    for (let i = 1; i <= PREVIEW_BEATS; i++) later(() => { setBeat(beatOf(i)); spySfx.tiptoe(i); }, (i - 1) * PREVIEW_MS);
    later(() => setBeat(null), PREVIEW_BEATS * PREVIEW_MS);
    setBeat(1);
  };
  return { beat, play };
}

function Footprint() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.500 C17 2.500 18.500 7 17.500 11 C17 13 15.500 14 12 14 C8.500 14 7 13 6.500 11 C5.500 7 7 2.500 12 2.500 Z M8.500 16 H15.500 C16.500 20 15 22 12 22 C9 22 7.500 20 8.500 16 Z" />
    </svg>
  );
}

function Pips({ budget, used }: { budget: number; used: number }) {
  return (
    <div className="spy-sneak-pips" style={{ gridTemplateColumns: `repeat(${budget > 7 ? Math.ceil(budget / 2) : budget}, auto)` }} role="img" aria-label={SPYSNEAK.pips(budget - used, budget)}>
      {Array.from({ length: budget }, (_, i) => <span key={i} className={i < used ? "is-used" : ""}><Footprint /></span>)}
    </div>
  );
}

function BeatButton({ beat, disabled, onPlay }: { beat: Beat | null; disabled: boolean; onPlay: () => void }) {
  return (
    <button type="button" className="spy-sneak-beat" data-testid="spy-sneak-beat" disabled={disabled} onClick={onPlay} aria-label={SPYSNEAK.beat}>
      <span className={`is-one ${beat === 1 ? "is-now" : ""}`}>1</span>
      <span className={`is-two ${beat === 2 ? "is-now" : ""}`}>2</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500 L19 12 L7 19.500 Z" /></svg>
    </button>
  );
}

export function SpySneakExercise({ payload, disabled, onSubmit }: MechExerciseProps<SpySneakPayload>) {
  const sneak = useSneak(payload);
  const preview = useBeatPreview();
  const beats = payload.level === 4;
  const busy = disabled || sneak.walking || sneak.end !== null;
  const go = () => { if (!busy) sneak.go((path) => onSubmit(sneakAnswer(payload, path))); };
  return (
    <div className="spy-sneak-ex">
      <SneakBoard
        map={payload} path={sneak.path} step={sneak.step} walking={sneak.walking} end={sneak.end} beat={preview.beat}
        disabled={busy} onPoint={sneak.point}
      />
      <div className="spy-sneak-bar">
        <button type="button" className="spy-sneak-undo" data-testid="spy-sneak-undo" aria-label={SPYSNEAK.undo} disabled={busy || sneak.path.length < 2} onClick={sneak.back}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 L4 10 L9 15 M4.500 10 H14 Q20 10 20 15 Q20 19 15 19 H11" /></svg>
        </button>
        <div className="spy-sneak-mid">
          {beats && <BeatButton beat={preview.beat} disabled={busy} onPlay={preview.play} />}
          {payload.budget !== null && <Pips budget={payload.budget} used={sneak.path.length - 1} />}
          {payload.budget === null && !beats && <p className="spy-sneak-help">{sneak.ready ? SPYSNEAK.ready : SPYSNEAK.draw}</p>}
        </div>
        <button type="button" className="tbtn tbtn-go spy-sneak-go" data-testid="spy-sneak-go" disabled={busy || !sneak.ready} onClick={go}>{SPYSNEAK.go}</button>
      </div>
    </div>
  );
}

const TEACH_MS = 560;
const TEACH_HOLD = 4;

/** Walks `way` on a loop: 0, 1, 2 … the door, a rest, again. */
function useLoop(length: number): { step: number; round: number } {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (reducedMotion()) return undefined;
    const id = window.setInterval(() => setTick((n) => n + 1), TEACH_MS);
    return () => window.clearInterval(id);
  }, []);
  const lap = length + TEACH_HOLD;
  return { step: Math.min(length - 1, tick % lap), round: Math.floor(tick / lap) };
}

export function SpySneakTeach({ payload }: MechTeachProps<SpySneakPayload>) {
  const { step, round } = useLoop(payload.solution.length);
  const home = step === payload.solution.length - 1;
  return (
    <SneakBoard
      key={round} className="is-teach" pulse map={payload} path={payload.solution} step={step}
      walking={step > 0 && !home} end={home ? "door" : null}
    />
  );
}

const DRAW_MS = 430;
const IDLE_MS = 6000;

function DemoBoard({ map, way, onPlay }: { map: SneakMap; way: number[]; onPlay: () => void }) {
  const sneak = useSneak(map);
  const [auto, setAuto] = useState(true);
  const { path, walking, end, ready, show, go, reset, point } = sneak;
  const busy = walking || end !== null;
  const again = useCallback(() => reset(), [reset]);

  // The hand: draws the way square by square, lets Pogo go, and starts over.
  // Once the child draws, it only presses GO for them and wakes up when they stop.
  useEffect(() => {
    if (busy) return undefined;
    let act = () => show(way.slice(0, path.length + 1));
    let wait = path.length === 1 ? DRAW_MS * 2 : DRAW_MS;
    if (ready) act = () => go(again, auto);
    else if (!auto) {
      wait = IDLE_MS;
      act = () => { setAuto(true); reset(); };
    }
    const id = window.setTimeout(act, wait);
    return () => window.clearTimeout(id);
  }, [again, auto, busy, go, path, ready, reset, show, way]);

  const touch = (cell: number, drag: boolean) => {
    if (auto) {
      reset();
      setAuto(false);
    }
    if (point(cell, drag)) onPlay();
  };
  return (
    <>
      <SneakBoard
        className="is-demo" map={map} path={path} step={sneak.step} walking={walking} end={end}
        disabled={busy && !auto} onPoint={touch}
      />
      <p className={`spy-sneak-try ${auto ? "" : "is-done"}`}>{SPYSNEAK.tryIt}</p>
    </>
  );
}

export function SpySneakDemo({ level, onPlay }: MechDemoProps) {
  const { map, way } = useMemo(() => demoMap(level), [level]);
  return <DemoBoard key={level} map={map} way={way} onPlay={onPlay} />;
}
