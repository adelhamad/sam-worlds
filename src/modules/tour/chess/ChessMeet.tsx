// The stage of a chess show ("Meet the Rook"): a small board where pieces act
// out Pogo's lines and the child takes over on the ask beats. The beats are
// DATA (content/chess/intros.ts); the rhythm belongs to ShowPlayer.
import { useState } from "react";
import { paced } from "../../../content/showBeats";
import { CHESS_INTROS, type BoardIntro, type ChessGoal } from "../../../content/chess/intros";
import {
  capturedSquare, castleRookMove, inCheck, isCheckmate, isPromotion, kingSquare, legalMoves, movePiece, pieceAt,
} from "../../../engine/chess/rules";
import type { ChessIntroKey, Move, PieceType, Position, Side } from "../../../engine/chess/types";
import { ChessBoard } from "../../../ui/chess/ChessBoard";
import { playKeys, tintAll, type MarkTone, type SquareTint } from "../../../ui/chess/boardTypes";
import { ShowPlayer } from "../show/ShowPlayer";
import type { OpeningProps, ShowStageProps } from "../show/types";
import { boardMs, useBoardShow, type BoardRules, type BoardShow } from "../show/useBoardShow";
import { chessSound } from "./chessSound";
import { HomeShow } from "./HomeShow";
import { fireLines, jumpArrows } from "./missionLook";
import { PromoTray } from "./PromoTray";
import { ValuesShow } from "./ValuesShow";
import "../../../ui/tour/tour-base.css";
import "./chess.css";
import "./chessMeet.css";

type Taken = { type: PieceType; side: Side };

function reached(goal: ChessGoal, before: Position, move: Move, after: Position, nth: number, times: number): boolean {
  switch (goal) {
    case "move": return nth >= times;
    case "take": return capturedSquare(before, move) !== null;
    case "crown": return isPromotion(before, move);
    case "castle": return castleRookMove(before, move) !== null;
    case "check": return inCheck(after, "b");
    case "mate": return isCheckmate(after, "b");
    case "stars": return false; // counted by useBoardShow
  }
}

function sound(before: Position, move: Move, after: Position): void {
  if (pieceAt(before, move.from)?.type === "N") chessSound.hop();
  else chessSound.slide();
  if (capturedSquare(before, move) !== null) chessSound.capture();
  if (isPromotion(before, move)) chessSound.crown();
  else if (inCheck(after, "b")) chessSound.check();
}

const RULES: BoardRules<Position, Move, ChessGoal, Taken> = {
  squares: (position) => position.pieces.map((piece) => piece.sq),
  play: (position, keys, move) => {
    const taken = capturedSquare(position, move);
    const victim = taken === null ? undefined : pieceAt(position, taken);
    return {
      board: movePiece(position, move), keys: playKeys(position, keys, move), crowned: isPromotion(position, move),
      ...(victim && taken !== null ? { puff: { sq: taken, piece: { type: victim.type, side: victim.side } } } : {}),
    };
  },
  mine: (position) => position.pieces.filter((piece) => piece.side === "w").map((piece) => piece.sq),
  dests: (position, from) => {
    const piece = pieceAt(position, from);
    return piece ? legalMoves(position, piece) : [];
  },
  reached,
  // The other king would have walked off: try the mating move again.
  lost: (goal, { nth }) => goal === "mate" && nth > 0,
  sound,
};

function tintsOf({ board, from, won }: BoardShow<Position, Taken>, glow: number[] = []): Record<number, SquareTint> {
  const tints: Record<number, SquareTint> = won ? {} : tintAll(glow, "goal");
  if (from !== null) tints[from] = "trail";
  const king = kingSquare(board, "b");
  if (king !== null && inCheck(board, "b")) {
    Object.assign(tints, tintAll(fireLines(board, "b"), "fire"));
    tints[king] = "danger";
  }
  return tints;
}

/** He drives the piece the show is about (White's first one), not its friends. */
function rulesFor(board: Position): typeof RULES {
  const hero = board.pieces.find((piece) => piece.side === "w")?.type;
  return { ...RULES, mine: (position) => RULES.mine(position).filter((sq) => pieceAt(position, sq)?.type === hero) };
}

function BoardStage({ intro, beat, still, onDid }: { intro: BoardIntro } & ShowStageProps) {
  const scene = intro.beats[beat];
  const demo = useBoardShow({ rules: rulesFor(scene.board), scene, beat, still, onDid });
  const marks: Record<number, MarkTone> = {};
  if (!demo.won) for (const sq of scene.no ?? []) marks[sq] = "no";
  const king = kingSquare(demo.board, "b");
  if (scene.tray) return <PromoTray key={beat} position={scene.board} sq={scene.tray.sq} right={scene.tray.right} live={Boolean(scene.goal)} onDid={onDid} />;
  return (
    <ChessBoard
      position={demo.board} pieceKeys={demo.keys} stars={demo.stars} bursts={demo.bursts} dots={demo.dots} hints={demo.hints}
      tints={tintsOf(demo, scene.glow)} marks={marks} arrows={[...(scene.arrows ?? []), ...jumpArrows(demo.board)]}
      fallen={king !== null && isCheckmate(demo.board, "b") ? king : null} selected={demo.movable.length > 1 ? demo.held : null}
      onSquare={demo.tap} draggable={demo.movable} onGrab={demo.grab} onDrop={demo.drop} className={`cm-board ${scene.enter ? "is-enter" : ""}`}
    />
  );
}

export function ChessMeet({ intro, ...show }: OpeningProps & { intro: ChessIntroKey }) {
  const data = CHESS_INTROS[intro];
  const [beats] = useState(() => (data.kind === "board" ? paced(data.beats, boardMs) : data.beats));
  return (
    <ShowPlayer
      {...show} title={data.title} beats={beats} testId="chess-meet"
      stage={(stage) => {
        if (data.kind === "values") return <ValuesShow intro={data} {...stage} />;
        if (data.kind === "home") return <HomeShow intro={data} {...stage} />;
        return <BoardStage intro={data} {...stage} />;
      }}
    />
  );
}
