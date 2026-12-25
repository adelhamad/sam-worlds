// The mission widget's brain: holds the MissionState (engine/checkers/judge.ts
// does the rules), turns taps and drops into steps and reports the verdict once
// — after a short beat — when the goal is reached or the moves run out. The
// widget never judges: it submits missionVerdict(payload, steps).
import { useEffect, useRef, useState } from "react";
import {
  missionApply, missionDestinations, missionMovers, missionOpen, missionStart, missionVerdict, type MissionState,
} from "../../../engine/checkers/judge";
import { jumpedSquare, jumpers, pieceAt } from "../../../engine/checkers/rules";
import type { MissionPayload, Step } from "../../../engine/checkers/types";
import { moveKeys, startKeys, type BoardBurst, type PieceKeys } from "../../../ui/checkers/boardTypes";
import { useTimers } from "../exercises/shared";
import { checkersSound } from "./checkersSound";

const WIN_BEAT_MS = 1000;
const OUT_BEAT_MS = 900;

export type MissionPhase = "play" | "won" | "out";

interface Play {
  state: MissionState;
  steps: Step[];
  keys: PieceKeys;
}

export interface Mission {
  state: MissionState;
  keys: PieceKeys;
  phase: MissionPhase;
  /** The checker in hand (auto-picked when only one can move). */
  active: number | null;
  /** Only one checker can move, so there is nothing to pick. */
  single: boolean;
  /** Checkers to nudge ("pick me") while nothing is in hand. */
  hints: number[];
  dots: number[];
  last: Step | null;
  bursts: BoardBurst[];
  wobble: { sq: number; n: number } | null;
  starsGot: number;
  /** "You must jump" is what limits the choice right now. */
  forced: boolean;
  movable: number[];
  tap: (sq: number) => void;
  grab: (sq: number) => void;
  drop: (from: number, to: number) => void;
}

interface StepFx {
  bursts: Array<Omit<BoardBurst, "id">>;
  star: boolean;
}

/** Sound + the effect to draw for one applied step. */
function stepFx(payload: MissionPayload, before: MissionState, next: MissionState, step: Step): StepFx {
  const size = before.board.size;
  const mover = pieceAt(before.board, step.from);
  const gone = jumpedSquare(step, size);
  const victim = gone === null ? undefined : pieceAt(before.board, gone);
  const star = before.starsLeft.includes(step.to);
  const crowned = mover?.kind === "M" && pieceAt(next.board, step.to)?.kind === "K";
  if (victim) {
    checkersSound.hop();
    checkersSound.capture();
  } else {
    checkersSound.slide();
  }
  if (star) checkersSound.star(payload.stars.length - next.starsLeft.length);
  if (crowned) checkersSound.crown();
  else if (next.won && !star) checkersSound.win();

  const bursts: StepFx["bursts"] = [];
  if (victim && gone !== null) bursts.push({ sq: gone, kind: "puff", piece: { kind: victim.kind, side: victim.side } });
  if (crowned) bursts.push({ sq: step.to, kind: "crown" });
  else if (star || (next.won && !victim)) bursts.push({ sq: step.to, kind: "sparkle" });
  return { star, bursts };
}

function pieceInHand(picked: number | null, movers: number[]): number | null {
  if (picked !== null && movers.includes(picked)) return picked;
  return movers.length === 1 ? movers[0] : null;
}

function phaseOf(state: MissionState, movers: number): MissionPhase {
  if (state.won) return "won";
  return movers > 0 ? "play" : "out";
}

export function useMission(
  payload: MissionPayload, disabled: boolean, onSubmit: (value: string) => void, onStar: (sq: number) => void,
): Mission {
  const [play, setPlay] = useState<Play>(() => ({ state: missionStart(payload), steps: [], keys: startKeys(payload.board) }));
  const [picked, setPicked] = useState<number | null>(null);
  const [bursts, setBursts] = useState<BoardBurst[]>([]);
  const [wobble, setWobble] = useState<{ sq: number; n: number } | null>(null);
  const later = useTimers();
  const submit = useRef(onSubmit);
  useEffect(() => {
    submit.current = onSubmit;
  });

  const { state, steps, keys } = play;
  const movers = missionMovers(payload, state);
  const phase = phaseOf(state, movers.length);
  const single = movers.length === 1;
  const active = phase === "play" ? pieceInHand(picked, movers.map((piece) => piece.sq)) : null;
  const dots = active === null ? [] : missionDestinations(payload, state, active);
  const forced = phase === "play" && state.chain === null && payload.mustJump && jumpers(state.board, "w").length > 0;

  const stuck = phase === "out" && steps.length === 0;
  useEffect(() => {
    if (stuck) later(() => submit.current(missionVerdict(payload, [])), OUT_BEAT_MS);
  }, [stuck, later, payload]);

  const go = (step: Step) => {
    const next = missionApply(payload, state, step);
    if (next === state) return;
    const trail = [...steps, step];
    const fx = stepFx(payload, state, next, step);
    if (fx.bursts.length > 0) setBursts((now) => [...now, ...fx.bursts.map((burst, i) => ({ ...burst, id: now.length + i }))]);
    if (fx.star) onStar(step.to);
    setPlay({ state: next, steps: trail, keys: moveKeys(keys, step, state.board.size) });
    setPicked(step.to); // carry on with the same checker
    const open = missionOpen(payload, next) && missionMovers(payload, next).length > 0;
    if (next.won) later(() => submit.current(missionVerdict(payload, trail)), WIN_BEAT_MS);
    else if (!open) later(() => submit.current(missionVerdict(payload, trail)), OUT_BEAT_MS);
  };

  const tap = (sq: number) => {
    if (disabled || phase !== "play") return;
    if (active !== null && dots.includes(sq)) {
      go({ from: active, to: sq });
      return;
    }
    if (movers.some((piece) => piece.sq === sq)) {
      checkersSound.pick();
      setPicked(sq === picked && state.chain === null ? null : sq);
      return;
    }
    if (state.chain === null) setPicked(null);
    if (active !== null) setWobble((now) => ({ sq: active, n: (now?.n ?? 0) + 1 }));
  };

  const movable = disabled || phase !== "play" ? [] : movers.map((piece) => piece.sq);
  const grab = (sq: number) => {
    if (!movable.includes(sq) || sq === active) return;
    checkersSound.pick();
    setPicked(sq);
  };
  const drop = (from: number, to: number) => {
    if (movable.includes(from) && missionDestinations(payload, state, from).includes(to)) go({ from, to });
  };

  return {
    state, keys, phase, active, single, dots, bursts, wobble, forced, tap, movable, grab, drop,
    hints: phase === "play" && active === null ? movers.map((piece) => piece.sq) : [],
    last: steps.length > 0 ? steps[steps.length - 1] : null,
    starsGot: payload.stars.length - state.starsLeft.length,
  };
}
