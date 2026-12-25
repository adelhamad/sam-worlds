// One attempt: the path being drawn, then Pogo's walk along it. The walk only
// plays what the engine's `walk` says; the caller hears how it ended.
import { useCallback, useRef, useState } from "react";
import { drawTo, walk, type SneakMap, type WalkEnd } from "../../../../engine/mech/spy-sneak/grid";
import { spySfx } from "../../../../engine/feedback/spySfx";
import { reducedMotion, tourSound, useTimers } from "../../exercises/shared";

const STEP_MS = 330;
const END_MS = 1500;

export interface Sneak {
  path: readonly number[];
  step: number;
  walking: boolean;
  end: WalkEnd | null;
  /** The path has reached the door: Pogo can go. */
  ready: boolean;
  /** Point at a square; true when the path changed. */
  point: (cell: number, drag: boolean) => boolean;
  back: () => void;
  /** Set the path directly (the demo's own hand). */
  show: (path: readonly number[]) => void;
  /** Tiptoe along the path; `done` after the closing animation. */
  go: (done: (path: readonly number[]) => void, quiet?: boolean) => void;
  reset: () => void;
}

export function useSneak(map: SneakMap): Sneak {
  const later = useTimers();
  const [path, setPath] = useState<readonly number[]>([map.start]);
  const [run, setRun] = useState<{ step: number; end: WalkEnd | null } | null>(null);
  // Pointer events can outrun a render, so the hand works on these.
  const live = useRef<readonly number[]>([map.start]);
  const busy = useRef(false);
  const turn = useRef(0);

  const show = useCallback((next: readonly number[]) => {
    live.current = next;
    setPath(next);
  }, []);
  const reset = useCallback(() => {
    turn.current += 1;
    busy.current = false;
    setRun(null);
    show([map.start]);
  }, [map.start, show]);
  const point = useCallback((cell: number, drag: boolean) => {
    if (busy.current) return false;
    const was = live.current;
    const next = drawTo(map, was, cell);
    if (next === was) {
      if (!drag && cell !== was[was.length - 1]) tourSound.nudge();
      return false;
    }
    if (next.length > was.length) spySfx.key(next.length - 2);
    else spySfx.undo();
    show(next);
    return true;
  }, [map, show]);
  const back = useCallback(() => {
    if (busy.current || live.current.length < 2) return;
    spySfx.undo();
    show(live.current.slice(0, -1));
  }, [show]);
  const go = useCallback((done: (path: readonly number[]) => void, quiet = false) => {
    const way = live.current;
    if (busy.current || way[way.length - 1] !== map.door) return;
    busy.current = true;
    const mine = turn.current;
    const when = (ms: number, act: () => void) => later(() => { if (turn.current === mine) act(); }, ms);
    const sound = (play: () => void) => { if (!quiet) play(); };
    const { end, at } = walk(map, way);
    const pace = reducedMotion() ? STEP_MS / 2 : STEP_MS;
    setRun({ step: 0, end: null });
    for (let i = 1; i <= at; i++) {
      when(i * pace, () => {
        setRun({ step: i, end: null });
        sound(() => (way[i] === map.key ? spySfx.gem(1) : spySfx.tiptoe(i)));
      });
    }
    const over = at * pace + 260;
    when(over, () => {
      setRun({ step: at, end });
      if (end === "door") sound(spySfx.unlock);
      else sound(end === "light" ? spySfx.spotted : tourSound.nudge);
    });
    if (end === "door") when(over + 480, () => sound(spySfx.success));
    when(over + END_MS, () => done(way));
  }, [later, map]);

  return {
    path, step: run?.step ?? 0, walking: run !== null && run.end === null, end: run?.end ?? null,
    ready: path[path.length - 1] === map.door, point, back, show, go, reset,
  };
}
