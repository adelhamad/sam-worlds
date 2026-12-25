// The mission widget's brain: holds the MissionState (engine/chess/judge.ts
// does the rules), turns taps into moves and reports the verdict once — after
// a short beat — when the goal is reached or the moves run out. The widget
// never judges: it submits missionVerdict(payload, moves).
import { useEffect, useRef, useState } from "react";
import {
  missionApply, missionDestinations, missionMovers, missionOpen, missionStart, missionVerdict, type MissionState,
} from "../../../engine/chess/judge";
import { capturedSquare, isPromotion, pieceAt } from "../../../engine/chess/rules";
import type { MissionPayload, Move, PromoType } from "../../../engine/chess/types";
import { playKeys, startKeys, type BoardBurst, type PieceKeys } from "../../../ui/chess/boardTypes";
import { useTimers } from "../exercises/shared";
import { chessSound } from "./chessSound";

/** The piece needs ~300ms to arrive; then the beat the brief asks for. */
const WIN_BEAT_MS = 1000;
const MATE_BEAT_MS = 1200; // a checkmated king needs a moment to topple
const OUT_BEAT_MS = 900;

export type MissionPhase = "play" | "won" | "out";

interface Play {
  state: MissionState;
  moves: Move[];
  keys: PieceKeys;
}

export interface Mission {
  state: MissionState;
  keys: PieceKeys;
  phase: MissionPhase;
  /** The piece in hand (auto-picked when only one piece can move). */
  active: number | null;
  /** True when only one piece can move, so there is nothing to pick. */
  single: boolean;
  /** Pieces to nudge ("pick me") while nothing is in hand. */
  hints: number[];
  dots: number[];
  last: Move | null;
  bursts: BoardBurst[];
  wobble: { sq: number; n: number } | null;
  starsGot: number;
  /** Pieces that can be picked up and carried right now. */
  movable: number[];
  tap: (sq: number) => void;
  /** A piece was pressed (drag and drop): put it in hand. */
  grab: (sq: number) => void;
  /** A carried piece was set down on `to`. */
  drop: (from: number, to: number) => void;
  /** A pawn waiting at the far row for the child to pick what it becomes. */
  pending: Move | null;
  /** Finish the waiting promotion as this piece. */
  promote: (promo: PromoType) => void;
}

interface MoveFx {
  bursts: Array<Omit<BoardBurst, "id">>;
  star: boolean;
}

/** Sound + the effect to draw for one applied move. */
function moveFx(payload: MissionPayload, before: MissionState, next: MissionState, move: Move): MoveFx {
  const mover = pieceAt(before.position, move.from);
  const taken = capturedSquare(before.position, move);
  const victim = taken === null ? undefined : pieceAt(before.position, taken);
  const star = before.starsLeft.includes(move.to);
  const crowned = mover?.type === "P" && pieceAt(next.position, move.to)?.type !== "P";
  if (mover?.type === "N") chessSound.hop();
  else chessSound.slide();
  if (victim) chessSound.capture();
  if (star) chessSound.star(payload.stars.length - next.starsLeft.length);
  if (crowned) chessSound.crown();
  else if (next.won && !star) chessSound.win();

  const bursts: MoveFx["bursts"] = [];
  if (victim && taken !== null) bursts.push({ sq: taken, kind: "puff", piece: { type: victim.type, side: victim.side } });
  if (crowned) bursts.push({ sq: move.to, kind: "crown" });
  else if (star || (next.won && !victim)) bursts.push({ sq: move.to, kind: "sparkle" });
  return { star, bursts };
}

/** The picked piece if it can still move; otherwise the only piece that can. */
function pieceInHand(picked: number | null, movers: number[]): number | null {
  if (picked !== null && movers.includes(picked)) return picked;
  return movers.length === 1 ? movers[0] : null;
}

export function useMission(
  payload: MissionPayload, disabled: boolean, onSubmit: (value: string) => void, onStar: (sq: number) => void,
): Mission {
  const [play, setPlay] = useState<Play>(() => ({
    state: missionStart(payload), moves: [], keys: startKeys(payload.position),
  }));
  const [picked, setPicked] = useState<number | null>(null);
  const [pending, setPending] = useState<Move | null>(null);
  const [bursts, setBursts] = useState<BoardBurst[]>([]);
  const [wobble, setWobble] = useState<{ sq: number; n: number } | null>(null);
  const later = useTimers();
  const submit = useRef(onSubmit);
  useEffect(() => {
    submit.current = onSubmit;
  });

  const { state, moves, keys } = play;
  const movers = missionMovers(payload, state);
  let phase: MissionPhase = "out";
  if (state.won) phase = "won";
  else if (movers.length > 0) phase = "play";

  const single = movers.length === 1;
  const active = phase === "play" ? pieceInHand(picked, movers.map((piece) => piece.sq)) : null;
  const dots = active === null ? [] : missionDestinations(payload, state, active);

  // A puzzle with no possible move at all (never expected): report it instead of hanging.
  const stuck = phase === "out" && moves.length === 0;
  useEffect(() => {
    if (stuck) later(() => submit.current(missionVerdict(payload, [])), OUT_BEAT_MS);
  }, [stuck, later, payload]);

  const go = (move: Move) => {
    // The pawn waits at the top while the child picks its new piece.
    if (payload.choose && !move.promo && isPromotion(state.position, move)) {
      chessSound.pick();
      setPending(move);
      return;
    }
    setPending(null);
    const next = missionApply(payload, state, move);
    if (next === state) return;
    const trail = [...moves, move];
    const fx = moveFx(payload, state, next, move);
    if (fx.bursts.length > 0) setBursts((now) => [...now, ...fx.bursts.map((burst, i) => ({ ...burst, id: now.length + i }))]);
    if (fx.star) onStar(move.to);
    setPlay({ state: next, moves: trail, keys: playKeys(state.position, keys, move) });
    setPicked(move.to); // carry on with the same piece
    const open = missionOpen(payload, next) && missionMovers(payload, next).length > 0;
    if (next.won) later(() => submit.current(missionVerdict(payload, trail)), payload.goal === "mate" ? MATE_BEAT_MS : WIN_BEAT_MS);
    else if (!open) later(() => submit.current(missionVerdict(payload, trail)), OUT_BEAT_MS);
  };

  const tap = (sq: number) => {
    if (disabled || phase !== "play") return;
    if (pending) setPending(null); // tapping the board puts the choice away
    if (active !== null && dots.includes(sq)) {
      go({ from: active, to: sq });
      return;
    }
    if (movers.some((piece) => piece.sq === sq)) {
      chessSound.pick();
      setPicked(sq === picked ? null : sq);
      return;
    }
    setPicked(null);
    if (active !== null) setWobble((now) => ({ sq: active, n: (now?.n ?? 0) + 1 }));
  };

  const movable = disabled || phase !== "play" ? [] : movers.map((piece) => piece.sq);
  const grab = (sq: number) => {
    if (!movable.includes(sq) || sq === active) return;
    chessSound.pick();
    setPicked(sq);
  };
  const drop = (from: number, to: number) => {
    if (movable.includes(from) && missionDestinations(payload, state, from).includes(to)) go({ from, to });
  };
  const promote = (promo: PromoType) => {
    if (pending && !disabled && phase === "play") go({ ...pending, promo });
  };

  return {
    state, keys, phase, active, single, dots, bursts, wobble, tap, movable, grab, drop, promote,
    pending: phase === "play" ? pending : null,
    hints: phase === "play" && active === null ? movers.map((piece) => piece.sq) : [],
    last: moves.length > 0 ? moves[moves.length - 1] : null,
    starsGot: payload.stars.length - state.starsLeft.length,
  };
}
