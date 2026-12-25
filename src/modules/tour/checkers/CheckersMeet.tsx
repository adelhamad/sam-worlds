// The stage of a checkers show ("Meet the Checkers"): a small board where the
// checkers act out Pogo's lines and the child takes over on the ask beats. The
// beats are DATA (content/checkers/intros.ts); the rhythm belongs to ShowPlayer.
import { useState } from "react";
import { paced } from "../../../content/showBeats";
import { CHECKERS_INTROS, type CheckersGoal, type CheckersIntro } from "../../../content/checkers/intros";
import { applyStep, colOf, crownRow, isJump, jumpedSquare, jumpers, jumpsOf, pieceAt, rowOf, stepsOf } from "../../../engine/checkers/rules";
import type { Board, CheckerKind, CheckersIntroKey, Side, Step } from "../../../engine/checkers/types";
import { CheckersBoard } from "../../../ui/checkers/CheckersBoard";
import { moveKeys, type MarkTone, type SquareTint } from "../../../ui/checkers/boardTypes";
import { ShowPlayer } from "../show/ShowPlayer";
import type { OpeningProps, ShowStageProps } from "../show/types";
import { boardMs, useBoardShow, type BoardRules } from "../show/useBoardShow";
import { checkersSound } from "./checkersSound";
import { hasRivals } from "./missionLook";
import "../../../ui/tour/tour-base.css";
import "./checkers.css";
import "./checkersMeet.css";

type Taken = { kind: CheckerKind; side: Side };

function crowns(before: Board, move: Step): boolean {
  const mover = pieceAt(before, move.from);
  return mover?.kind === "M" && rowOf(move.to, before.size) === crownRow(mover.side, before.size);
}

function chains(before: Board, move: Step): boolean {
  if (!isJump(move, before.size) || crowns(before, move)) return false;
  const after = applyStep(before, move);
  const mover = pieceAt(after, move.to);
  return Boolean(mover && jumpsOf(after, mover).length > 0);
}

function reached(goal: CheckersGoal, before: Board, move: Step, _after: Board, nth: number, times: number): boolean {
  const { size } = before;
  switch (goal) {
    case "move": return nth >= times;
    case "take": return isJump(move, size);
    case "double": return nth >= 2 && isJump(move, size); // `lost` resets after a lone first jump
    case "crown": return crowns(before, move);
    case "back": return rowOf(move.to, size) > rowOf(move.from, size);
    case "stars": return false; // counted by useBoardShow
  }
}

/** A plain checker never comes back down: is the star still ahead of one? */
function ahead(board: Board, star: number): boolean {
  const { size } = board;
  return board.pieces.some((piece) => {
    if (piece.side !== "w") return false;
    const up = rowOf(piece.sq, size) - rowOf(star, size);
    return piece.kind === "K" || (up > 0 && Math.abs(colOf(piece.sq, size) - colOf(star, size)) <= up);
  });
}

function rulesOf(mustJump: boolean): BoardRules<Board, Step, CheckersGoal, Taken> {
  return {
    squares: (board) => board.pieces.map((piece) => piece.sq),
    play: (board, keys, move) => {
      const gone = jumpedSquare(move, board.size);
      const victim = gone === null ? undefined : pieceAt(board, gone);
      return {
        board: applyStep(board, move), keys: moveKeys(keys, move, board.size), crowned: crowns(board, move),
        ...(victim && gone !== null ? { puff: { sq: gone, piece: { kind: victim.kind, side: victim.side } } } : {}),
      };
    },
    mine: (board) => board.pieces.filter((piece) => piece.side === "w").map((piece) => piece.sq),
    dests: (board, from, _goal, chain) => {
      const piece = pieceAt(board, from);
      if (!piece) return [];
      const jumps = jumpsOf(board, piece).map((jump) => jump.to);
      if (chain || (mustJump && jumpers(board, "w").length > 0)) return jumps;
      return [...stepsOf(board, piece), ...jumps];
    },
    reached,
    lost: (goal, { board, stars, nth, chain }) => {
      if (goal === "stars") return stars.some((star) => !ahead(board, star));
      return goal === "double" && nth > 0 && chain === null;
    },
    chains,
    sound: (before, move) => {
      if (isJump(move, before.size)) {
        checkersSound.hop();
        checkersSound.capture();
      } else {
        checkersSound.slide();
      }
      if (crowns(before, move)) checkersSound.crown();
    },
  };
}

const FREE = rulesOf(false);
const BOSSY = rulesOf(true);

function BoardStage({ intro, beat, still, onDid }: { intro: CheckersIntro } & ShowStageProps) {
  const scene = intro.beats[beat];
  const demo = useBoardShow({ rules: intro.mustJump ? BOSSY : FREE, scene, beat, still, onDid });
  const [wobble, setWobble] = useState<{ sq: number; n: number } | null>(null);
  const tints: Record<number, SquareTint> = {};
  if (!demo.won) for (const sq of scene.glow ?? []) if (!pieceAt(demo.board, sq)) tints[sq] = "goal";
  if (demo.from !== null) tints[demo.from] = "trail";
  const marks: Record<number, MarkTone> = {};
  for (const sq of scene.no ?? []) marks[sq] = "extra";
  const tap = (sq: number) => {
    // his own checker, but not this one: it shakes its head
    if (demo.turn && pieceAt(demo.board, sq)?.side === "w" && !demo.movable.includes(sq)) setWobble({ sq, n: (wobble?.n ?? 0) + 1 });
    demo.tap(sq);
  };
  return (
    <CheckersBoard
      board={demo.board} pieceKeys={demo.keys} dots={demo.dots} hints={demo.hints} stars={demo.stars} tints={tints} marks={marks} bursts={demo.bursts}
      selected={demo.movable.length > 1 || scene.seek ? demo.held : null} wobble={wobble} onSquare={tap} draggable={demo.movable} onGrab={demo.grab} onDrop={demo.drop}
      tray={intro.beats.some((one) => hasRivals(one.board))} className={`km-board ${scene.enter ? "is-enter" : ""}`}
    />
  );
}

export function CheckersMeet({ intro, ...show }: OpeningProps & { intro: CheckersIntroKey }) {
  const data = CHECKERS_INTROS[intro];
  const [beats] = useState(() => paced(data.beats, boardMs));
  return (
    <ShowPlayer {...show} title={data.title} beats={beats} testId="checkers-meet" stage={(stage) => <BoardStage intro={data} {...stage} />} />
  );
}
