// "Every piece has points!": the line-up whose coins pop in (tap the strongest),
// then a seesaw that tips to the side with more points.
import { useState, type CSSProperties } from "react";
import type { ValuesIntro } from "../../../content/chess/intros";
import { PIECE_VALUE } from "../../../engine/chess/judge";
import type { PieceType } from "../../../engine/chess/types";
import { CHESS } from "../../../strings/chess";
import { ChessPiece } from "../../../ui/chess/ChessPiece";
import { StarGlyph } from "../../../ui/chess/Glyphs";
import type { ShowStageProps } from "../show/types";
import { chessSound } from "./chessSound";

const M = CHESS.meet;
const points = (side: PieceType[]) => side.reduce((sum, type) => sum + PIECE_VALUE[type], 0);

function LineUp({ order, look, onDid }: { order: PieceType[]; look: "line" | "strongest" | "king"; onDid: () => void }) {
  const [tapped, setTapped] = useState<{ type: PieceType; n: number } | null>(null);
  const best = order.reduce((a, b) => (PIECE_VALUE[b] > PIECE_VALUE[a] ? b : a));
  const asking = look === "strongest";
  const starred = look === "king" ? "K" : null;
  const tap = (type: PieceType) => {
    setTapped({ type, n: (tapped?.n ?? 0) + 1 });
    if (type === best) {
      chessSound.win();
      onDid();
    } else {
      chessSound.pick();
    }
  };
  const looks = (type: PieceType) => {
    if (starred) return type === starred ? "is-star" : "is-dim";
    if (tapped?.type !== type) return "";
    return type === best ? "is-star" : "is-poked";
  };
  return (
    <div className={`cm-values is-${look}`}>
      {order.map((type, i) => (
        <button
          key={tapped?.type === type ? `${type}.${tapped.n}` : type} type="button" disabled={!asking} onClick={() => tap(type)}
          className={`cm-value ${tapped ? "is-settled" : ""} ${looks(type)}`} style={{ "--i": i } as CSSProperties} data-testid={`meet-value-${type}`}
        >
          <span className="cm-value-piece"><ChessPiece type={type} fit /></span>
          <span className={`cm-value-coin ${type === "K" ? "is-king" : ""}`} aria-label={type === "K" ? M.priceless : M.points(PIECE_VALUE[type])}>
            {type === "K" ? <StarGlyph size={22} /> : PIECE_VALUE[type]}
          </span>
          <span className="cm-value-name">{CHESS.piece[type]}</span>
        </button>
      ))}
    </div>
  );
}

function Seesaw({ sides, tipped, onDid }: { sides: [PieceType[], PieceType[]]; tipped: boolean; onDid: () => void }) {
  const [tapped, setTapped] = useState<number | null>(null);
  const heavy = points(sides[0]) > points(sides[1]) ? 0 : 1;
  const down = tipped || tapped !== null;
  const tap = (side: number) => {
    setTapped(side); // it always tips the true way: he sees which side is heavier
    chessSound.slide();
    if (side !== heavy) return;
    chessSound.win();
    onDid();
  };
  return (
    <div className={down ? `cm-seesaw is-down-${heavy}` : "cm-seesaw"}>
      <div className="cm-plank">
        {sides.map((side, i) => (
          <button key={i} type="button" className={`cm-pan ${down && i === heavy ? "is-star" : ""}`} disabled={tipped} onClick={() => tap(i)} data-testid={`meet-side-${i}`}>
            <span className="cm-pan-pieces">{side.map((type) => <span key={type}><ChessPiece type={type} fit /></span>)}</span>
            {down && <span className="cm-value-coin">{points(side)}</span>}
          </button>
        ))}
      </div>
      <svg className="cm-foot" viewBox="0 0 120 80" aria-hidden="true"><path d="M60 6 106 74H14Z" fill="#8b6cff" stroke="#16123a" strokeWidth="6" strokeLinejoin="round" /></svg>
    </div>
  );
}

export function ValuesShow({ intro, beat, onDid }: { intro: ValuesIntro } & ShowStageProps) {
  const { look } = intro.beats[beat];
  if (look === "seesaw" || look === "tipped") return <Seesaw key={look} sides={intro.sides} tipped={look === "tipped"} onDid={onDid} />;
  return <LineUp key={look} order={intro.order} look={look} onDid={onDid} />;
}
