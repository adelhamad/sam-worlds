// Bedtime on White's back row: the pieces drop onto their home squares, the
// child finds the queen's and the king's, then the lights go out.
import { useEffect, useState } from "react";
import type { HomeIntro } from "../../../content/chess/intros";
import type { PieceType } from "../../../engine/chess/types";
import { CHESS } from "../../../strings/chess";
import { ChessPiece } from "../../../ui/chess/ChessPiece";
import type { ShowStageProps } from "../show/types";
import { chessSound } from "./chessSound";
import { HomeRow } from "./HomeRow";

const BOUNCE_MS = 1000;

/** One of the two empty squares was tapped: the piece moves in, or hops back out. */
function Finder({ row, have, find, onDid }: { row: PieceType[]; have: number[]; find: number; onDid: () => void }) {
  const [on, setOn] = useState<number | null>(null);
  const home = on === find;
  useEffect(() => {
    if (on === null || home) return undefined;
    const id = window.setTimeout(() => setOn(null), BOUNCE_MS);
    return () => window.clearTimeout(id);
  }, [on, home]);
  const piece = row[find];
  const shown = row.map((type, i) => {
    if (have.includes(i)) return type;
    return i === on ? piece : null;
  });
  const tap = (i: number) => {
    if (home || shown[i]) return;
    setOn(i);
    if (i === find) {
      chessSound.place();
      chessSound.win();
      onDid();
    } else {
      chessSound.hop(); // not this bed: it hops back out
    }
  };
  return (
    <>
      <span className={`cm-waiting ${on === null ? "" : "is-away"}`} aria-label={CHESS.piece[piece]}><ChessPiece type={piece} fit /></span>
      <div className={on !== null && !home ? "cm-hop-out" : ""}>
        <HomeRow row={shown} fixed={row.map((_, i) => have.includes(i))} lit={row.map((_, i) => home && i === find)} ready={!home} onSquare={tap} />
      </div>
    </>
  );
}

function Moon() {
  return (
    <svg className="cm-moon" viewBox="0 0 80 80" aria-hidden="true">
      <path d="M52 8a34 34 0 1 0 20 46A28 28 0 0 1 52 8Z" fill="#ffe9ad" stroke="#16123a" strokeWidth="4" strokeLinejoin="round" />
      <path className="cm-zzz" d="M50 22h9l-9 10h9M64 8h7l-7 8h7" fill="none" stroke="#cbbcff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function HomeShow({ intro, beat, onDid }: { intro: HomeIntro } & ShowStageProps) {
  const { drop, have = [], find } = intro.beats[beat];
  const night = !drop.length && find === undefined;
  return (
    <div className={`cm-home ${night ? "is-night" : ""}`} data-look={beat}>
      {(night || beat === 0) && <Moon />}
      {find === undefined
        ? <HomeRow key={beat} row={intro.row.map((type, i) => (drop.includes(i) || have.includes(i) ? type : null))} dropOrder={drop.length ? intro.row.map((_, i) => drop.indexOf(i)) : undefined} />
        : <Finder key={beat} row={intro.row} have={have} find={find} onDid={onDid} />}
    </div>
  );
}
