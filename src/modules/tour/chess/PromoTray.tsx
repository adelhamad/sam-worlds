// The "pick a new piece" beats: four pieces on a tray under the board. Tapping
// one puts it on the pawn's square; when it gives check, the king lights up.
import { useState } from "react";
import { PROMO_CHOICES } from "../../../engine/chess/judge";
import { inCheck, kingSquare, movePiece } from "../../../engine/chess/rules";
import type { Position, PromoType } from "../../../engine/chess/types";
import { CHESS } from "../../../strings/chess";
import { ChessBoard } from "../../../ui/chess/ChessBoard";
import { ChessPiece } from "../../../ui/chess/ChessPiece";
import { chessSound } from "./chessSound";
import { fireLines } from "./missionLook";
import { tintAll, type SquareTint } from "../../../ui/chess/boardTypes";

interface PromoTrayProps {
  /** The board with the pawn already standing on `sq`. */
  position: Position;
  sq: number;
  right: PromoType;
  /** He may try them (else the tray is only shown). */
  live: boolean;
  onDid: () => void;
}

export function PromoTray({ position, sq, right, live, onDid }: PromoTrayProps) {
  const [tried, setTried] = useState<{ type: PromoType; n: number } | null>(null);
  // The pawn takes its last step and changes: the engine does both in one move.
  const below = sq + position.size;
  const start: Position = { ...position, pieces: position.pieces.map((piece) => (piece.sq === sq ? { ...piece, sq: below } : piece)) };
  const now = tried ? movePiece(start, { from: below, to: sq, promo: tried.type }) : position;
  const check = inCheck(now, "b");
  const king = kingSquare(now, "b");
  const tints: Record<number, SquareTint> = check ? tintAll(fireLines(now, "b"), "fire") : {};
  if (check && king !== null) tints[king] = "danger";

  const pick = (type: PromoType) => {
    if (!live) return;
    setTried({ type, n: (tried?.n ?? 0) + 1 });
    chessSound.place();
    if (type === right) {
      chessSound.check();
      onDid();
    }
  };
  return (
    <div className="cm-pick">
      <ChessBoard
        position={now} pieceKeys={{ [sq]: `new${tried?.type ?? "P"}` }} tints={tints} className="cm-board"
        bursts={tried ? [{ id: tried.n, sq, kind: "crown" }] : []}
      />
      <div className={`cm-tray ${live ? "" : "is-show"}`}>
        {PROMO_CHOICES.map((type, i) => (
          <button
            key={type} type="button" className={`ttile cm-tray-piece ${tried?.type === type ? "is-selected" : ""}`} style={{ "--i": i } as React.CSSProperties}
            disabled={!live} onClick={() => pick(type)} aria-label={CHESS.piece[type]} data-testid={`promo-${type}`}
          >
            <ChessPiece type={type} fit />
          </button>
        ))}
      </div>
    </div>
  );
}
