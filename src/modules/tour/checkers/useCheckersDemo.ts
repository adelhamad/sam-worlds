// Plays a CheckersIntro: the script loops on its own, and the child can pick
// up any of their checkers and carry it to a dot (or tap a dot) — free play by
// the real rules (a jump keeps going while it can). After a few idle seconds
// the loop takes over again.
import { useEffect, useState } from "react";
import type { CheckersIntro } from "../../../content/checkers/intros";
import { applyStep, crownRow, jumpedSquare, jumpers, jumpsOf, pieceAt, rowOf, stepsOf } from "../../../engine/checkers/rules";
import type { Board, Step } from "../../../engine/checkers/types";
import { moveKeys, type BoardBurst, type PieceKeys, type SquareTint } from "../../../ui/checkers/boardTypes";
import { checkersSound } from "./checkersSound";

const STEP_MS = 1150;
const HOLD_MS = 2600; // linger on the last picture before starting over
const IDLE_MS = 7000; // free play pauses the loop this long

interface Demo {
  board: Board;
  keys: PieceKeys;
  /** Index of the next scripted step. */
  step: number;
  /** Bumps on every restart so the checkers re-appear instead of sliding home. */
  gen: number;
  from: number | null;
  /** A checker in the middle of a chain of jumps. */
  chain: number | null;
  bursts: BoardBurst[];
}

function fresh(intro: CheckersIntro, gen: number): Demo {
  const keys: PieceKeys = {};
  intro.board.pieces.forEach((piece, i) => {
    keys[piece.sq] = `g${gen}p${i}`;
  });
  return { board: intro.board, keys, step: 0, gen, from: null, chain: null, bursts: [] };
}

/** Where the checker on `from` may go in free play. */
export function demoDestinations(intro: CheckersIntro, demo: Pick<Demo, "board" | "chain">, from: number): number[] {
  const piece = pieceAt(demo.board, from);
  if (!piece || piece.side !== "w") return [];
  const jumps = jumpsOf(demo.board, piece).map((jump) => jump.to);
  let out = [...stepsOf(demo.board, piece), ...jumps];
  if (demo.chain !== null) out = from === demo.chain ? jumps : [];
  else if (intro.mustJump && jumpers(demo.board, "w").length > 0) out = jumps;
  // Before kings are taught, a plain checker stops short of the crown row.
  return intro.crown || piece.kind === "K" ? out : out.filter((sq) => rowOf(sq, demo.board.size) !== crownRow("w", demo.board.size));
}

function apply(intro: CheckersIntro, demo: Demo, move: Step, step: number): Demo {
  const size = demo.board.size;
  const mover = pieceAt(demo.board, move.from);
  const gone = jumpedSquare(move, size);
  const victim = gone === null ? undefined : pieceAt(demo.board, gone);
  const board = applyStep(demo.board, move, intro.crown);
  const crowned = mover?.kind !== pieceAt(board, move.to)?.kind;
  const id = demo.gen * 100 + demo.bursts.length;
  const bursts = [...demo.bursts];
  if (victim && gone !== null) bursts.push({ id, sq: gone, kind: "puff", piece: { kind: victim.kind, side: victim.side } });
  if (crowned) bursts.push({ id: id + bursts.length - demo.bursts.length, sq: move.to, kind: "crown" });
  const next: Demo = { ...demo, board, keys: moveKeys(demo.keys, move, size), step, from: move.from, chain: null, bursts };
  const more = gone !== null && !crowned && demoDestinations(intro, { board, chain: move.to }, move.to).length > 0;
  return more ? { ...next, chain: move.to } : next;
}

function sound(demo: Demo, move: Step): void {
  if (jumpedSquare(move, demo.board.size) !== null) {
    checkersSound.hop();
    checkersSound.capture();
  } else {
    checkersSound.slide();
  }
}

export interface CheckersDemo {
  board: Board;
  keys: PieceKeys;
  dots: number[];
  tints: Record<number, SquareTint>;
  bursts: BoardBurst[];
  /** Your checkers that can be carried right now. */
  movable: number[];
  selected: number | null;
  played: boolean;
  tap: (sq: number) => void;
  grab: (sq: number) => void;
  drop: (from: number, to: number) => void;
}

export function useCheckersDemo(intro: CheckersIntro): CheckersDemo {
  const [demo, setDemo] = useState(() => fresh(intro, 0));
  const [auto, setAuto] = useState(true);
  const [played, setPlayed] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [grabs, setGrabs] = useState(0); // every pick-up restarts the idle countdown

  const movable = demo.board.pieces
    .filter((piece) => piece.side === "w" && demoDestinations(intro, demo, piece.sq).length > 0)
    .map((piece) => piece.sq);
  let active: number | null = picked !== null && movable.includes(picked) ? picked : null;
  if (active === null && auto) active = intro.script[demo.step]?.from ?? null;
  if (active === null && movable.length === 1) active = movable[0];
  const dots = active === null ? [] : demoDestinations(intro, demo, active);
  const scriptDone = demo.step >= intro.script.length;
  const stuck = movable.length === 0;

  useEffect(() => {
    const restart = () => {
      setDemo((now) => fresh(intro, now.gen + 1));
      setPicked(null);
      setAuto(true);
    };
    let wait = STEP_MS;
    let then = () => setDemo((now) => apply(intro, now, intro.script[now.step], now.step + 1));
    if (!auto) {
      wait = stuck ? HOLD_MS : IDLE_MS;
      then = restart;
    } else if (scriptDone) {
      wait = HOLD_MS;
      then = restart;
    }
    const id = window.setTimeout(then, wait);
    return () => window.clearTimeout(id);
  }, [auto, demo, intro, scriptDone, stuck, grabs]);

  const go = (from: number, to: number) => {
    const move = { from, to };
    sound(demo, move);
    setPlayed(true);
    setAuto(false);
    setPicked(to);
    setDemo(apply(intro, demo, move, demo.step));
  };
  const tap = (sq: number) => {
    if (active !== null && dots.includes(sq)) {
      go(active, sq);
      return;
    }
    if (movable.includes(sq)) {
      checkersSound.pick();
      setAuto(false);
      setGrabs((n) => n + 1);
      setPicked(sq);
    }
  };
  const grab = (sq: number) => {
    if (!movable.includes(sq)) return;
    setAuto(false);
    setGrabs((n) => n + 1);
    setPicked(sq);
  };
  const drop = (from: number, to: number) => {
    if (demoDestinations(intro, demo, from).includes(to)) go(from, to);
  };

  return {
    board: demo.board, keys: demo.keys, dots, bursts: demo.bursts, movable, selected: auto ? null : active, played, tap, grab, drop,
    tints: demo.from === null ? {} : { [demo.from]: "trail" },
  };
}
