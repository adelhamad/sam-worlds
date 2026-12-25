// Scenes: Chess Camp, Checkers Club, Code Lab and Tick Tock.
import { CheckerPiece } from "../../checkers/CheckerPiece";
import { ChessPiece } from "../../chess/ChessPiece";
import { TickArt } from "../../tour/EmblemArt";
import { Layer, LINE, Prop, Still } from "./Layer";

/** Two rows of board squares seen from the front, running past both sides. */
function BoardFloor({ light, dark }: { light: string; dark: string }) {
  const cells = Array.from({ length: 14 }, (_, i) => i - 7);
  const near = (i: number) => 80 + i * 36;
  const mid = (i: number) => 80 + i * 31;
  const far = (i: number) => 80 + i * 27;
  return (
    <g stroke={LINE} strokeWidth="1.2">
      {cells.map((i) => (
        <g key={i}>
          <path d={`M${far(i)} 68H${far(i + 1)}L${mid(i + 1)} 82H${mid(i)}Z`} fill={i % 2 ? light : dark} />
          <path d={`M${mid(i)} 82H${mid(i + 1)}L${near(i + 1)} 100H${near(i)}Z`} fill={i % 2 ? dark : light} />
        </g>
      ))}
      <path d="M-160 68H330" strokeWidth="3.4" />
    </g>
  );
}

/** The knight hops across the board; a rook and a pawn look on. */
export function ChessScene() {
  return (
    <>
      <Still>
        <path d="M-160 70V46H-130V38H-122V46H-100V38H-92V46H-60V58H-20V34H-12V26H-4V34H6V26H14V34H22V58H140V34H148V26H156V34H166V26H174V34H182V58H230V46H262V38H270V46H330V70Z" fill="#e39a3c" opacity="0.6" />
        <BoardFloor light="#fff0cc" dark="#a8693a" />
      </Still>
      <Prop box={[114, 36, 36, 42]}><ChessPiece type="R" side="b" fit /></Prop>
      <Layer box={[30, 80, 36, 12]} cls="hs-hop-shadow"><ellipse cx="48" cy="86" rx="14" ry="4" fill="#16123a" opacity="0.35" /></Layer>
      <Prop box={[22, 28, 52, 62]} cls="hs-hop"><ChessPiece type="N" fit /></Prop>
    </>
  );
}

/** A coral checker jumps over the dark one and back again. */
export function CheckersScene() {
  return (
    <>
      <Still><BoardFloor light="#ffe9c4" dark="#3f9d6b" /></Still>
      <Prop box={[60, 42, 50, 50]} cls="hs-squash"><CheckerPiece kind="M" side="b" fit /></Prop>
      <Prop box={[0, 32, 60, 60]} cls="hs-leap"><CheckerPiece kind="K" fit /></Prop>
    </>
  );
}

const STEPS = [0, 1, 2];

/** Three arrow blocks light up one after the other and the robot follows them. */
export function CodeScene() {
  return (
    <>
      <Still>
        <path d="M-160 84H330V104H-160Z" fill="#2f9e62" />
        {[-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <path key={i} d={`M${10 + i * 36} 78h30a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-30a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3Z`} fill={i >= 0 && i <= 3 ? "#d8ffe6" : "#54c586"} stroke={LINE} strokeWidth="2.6" />
        ))}
        {STEPS.map((i) => (
          <g key={i} transform={`translate(${48 + i * 34} 10)`}>
            <path d="M3 0H25a4 4 0 0 1 4 4V16a4 4 0 0 1-4 4H3a4 4 0 0 1-4-4V4A4 4 0 0 1 3 0Z" fill="#3a9d68" stroke={LINE} strokeWidth="2.8" />
            <path d="M7 10H20M15 5L20 10L15 15" fill="none" stroke={LINE} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      </Still>
      {STEPS.map((i) => (
        <Layer key={i} box={[44 + i * 34, 6, 36, 28]} cls={`hs-block is-${i + 1}`}>
          <g transform={`translate(${48 + i * 34} 10)`}>
            <path d="M3 0H25a4 4 0 0 1 4 4V16a4 4 0 0 1-4 4H3a4 4 0 0 1-4-4V4A4 4 0 0 1 3 0Z" fill={["#ffd166", "#ffb454", "#a48bff"][i]} stroke={LINE} strokeWidth="2.8" />
            <path d="M7 10H20M15 5L20 10L15 15" fill="none" stroke={LINE} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </Layer>
      ))}
      <Layer box={[118, 44, 34, 38]} cls="hs-goal">
        <path d="M135 48L139.6 58L150 59.4L142.4 66.8L144.4 77.4L135 72.2L125.6 77.4L127.6 66.8L120 59.4L130.4 58Z" fill="#ffd166" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      </Layer>
      <Layer box={[4, 36, 40, 50]} cls="hs-walk">
        <g stroke={LINE} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
          <path d="M24 46V40" /><circle cx="24" cy="39" r="2.6" fill="#ff5d73" />
          <path d="M16 78V83M32 78V83" strokeWidth="5" />
          <rect x="8" y="46" width="32" height="24" rx="8" fill="#eef4ff" />
          <rect x="13" y="69" width="22" height="11" rx="4" fill="#a48bff" />
        </g>
        <rect x="13" y="51" width="22" height="13" rx="5.5" fill="#22305e" />
        <circle cx="20" cy="57" r="2.8" fill="#7fe0e8" /><circle cx="29" cy="57" r="2.8" fill="#7fe0e8" />
      </Layer>
    </>
  );
}

/** The alarm clock ticks (and rings a little) between the sun and the moon. */
export function TickScene() {
  return (
    <>
      <Still>
        <path d="M-160 88H330V104H-160Z" fill="#c27434" />
        <path d="M-160 88H330" stroke={LINE} strokeWidth="3.4" />
        <path d="M-120 95H-70M-20 96H14M96 95H140M190 96H240" stroke="#8a4a1a" strokeWidth="2.6" strokeLinecap="round" />
      </Still>
      <Layer box={[4, 14, 40, 40]} cls="hs-sun">
        <path d="M24 16V20M24 48V52M6 34H10M38 34H42M11.3 21.3L14 24M34 44L36.7 46.7M36.7 21.3L34 24M14 44L11.3 46.7" stroke="#ff9f43" strokeWidth="3.4" strokeLinecap="round" />
        <circle cx="24" cy="34" r="9.5" fill="#ffb454" stroke={LINE} strokeWidth="2.8" />
      </Layer>
      <Layer box={[118, 16, 36, 36]} cls="hs-moon">
        <path d="M142 20A15 15 0 1 0 151 42A12.5 12.5 0 0 1 142 20Z" fill="#a98bff" stroke={LINE} strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M148 24V30M145 27H151" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      </Layer>
      <Prop box={[41, 12, 78, 80]} cls="hs-ring">
        <TickArt hands={false} />
        <span className="hs-hand is-hour" /><span className="hs-hand is-minute" /><span className="hs-pin" />
      </Prop>
    </>
  );
}
