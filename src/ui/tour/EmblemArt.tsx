// Original chunky "toy" drawings for the course emblems (100×100 canvas, flat
// fills, one dark outline, white shine strokes — the same style as Pogo and the
// chess pieces). Kept simple enough to read at 32 px.
import { ChessPiece } from "../chess/ChessPiece";

const LINE = "#16123a";
const SHINE = "rgba(255,255,255,0.75)";

/** World Tour — a friendly globe with a little flag on top. */
export function GlobeArt() {
  return (
    <svg viewBox="0 0 100 100" className="ce-svg" aria-hidden="true" focusable="false">
      <ellipse cx="50" cy="93" rx="27" ry="5" fill="rgba(6,10,38,0.25)" />
      {/* flag */}
      <path d="M 62 22 L 62 5" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
      <path d="M 63 5 L 82 9.5 L 63 15 Z" fill="#ff5d73" stroke={LINE} strokeWidth="3.5" strokeLinejoin="round" />
      {/* ocean */}
      <circle cx="50" cy="55" r="35" fill="#3f9bff" stroke={LINE} strokeWidth="5" />
      {/* continents */}
      <path d="M 27 38 C 33 30 44 30 47 36 C 50 42 44 45 45 51 C 46 57 38 60 33 56 C 28 52 22 46 27 38 Z" fill="#6fdc6a" stroke={LINE} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M 57 30 C 64 27 74 32 78 40 C 82 48 77 52 71 50 C 66 48 64 52 60 50 C 55 47 52 34 57 30 Z" fill="#6fdc6a" stroke={LINE} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M 52 64 C 58 60 68 62 70 69 C 72 76 63 83 56 80 C 50 77 47 68 52 64 Z" fill="#6fdc6a" stroke={LINE} strokeWidth="3.5" strokeLinejoin="round" />
      {/* friendly face */}
      <circle cx="41" cy="66" r="3.4" fill={LINE} />
      <circle cx="42.2" cy="64.8" r="1.1" fill="#fff" />
      <path d="M 33 72 Q 38 77 44 73" fill="none" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
      <circle cx="30" cy="66" r="3" fill="#ff9db0" opacity="0.8" />
      {/* shine */}
      <path d="M 26 47 C 27 38 33 30 41 26" fill="none" stroke={SHINE} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** Chess Camp — the knight standing on a little board tile. */
export function ChessArt() {
  return (
    <span className="ce-chess">
      <svg viewBox="0 0 100 100" className="ce-svg" aria-hidden="true" focusable="false">
        <ellipse cx="50" cy="94" rx="36" ry="5" fill="rgba(6,10,38,0.25)" />
        <g transform="translate(0 4)">
          <path d="M 8 66 L 50 46 L 92 66 L 50 86 Z" fill="#7a4a24" stroke={LINE} strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M 29 56 L 50 46 L 71 56 L 50 66 Z" fill="#f6dfb2" />
          <path d="M 29 76 L 50 66 L 71 76 L 50 86 Z" fill="#f6dfb2" />
          <path d="M 8 66 L 50 86 L 92 66 L 92 73 L 50 93 L 8 73 Z" fill="#4e2c12" stroke={LINE} strokeWidth="4.5" strokeLinejoin="round" />
        </g>
      </svg>
      <ChessPiece type="N" className="ce-knight" fit />
    </span>
  );
}

/** Code Lab — arrow blocks snapping together. */
export function BlocksArt() {
  const block = (y: number, x: number, fill: string) =>
    `M ${x} ${y} L ${x + 12} ${y} Q ${x + 14} ${y + 5} ${x + 20} ${y + 5} Q ${x + 26} ${y + 5} ${x + 28} ${y} L ${x + 52} ${y} Q ${x + 58} ${y} ${x + 58} ${y + 6} L ${x + 58} ${y + 20} Q ${x + 58} ${y + 26} ${x + 52} ${y + 26} L ${x + 28} ${y + 26} Q ${x + 26} ${y + 31} ${x + 20} ${y + 31} Q ${x + 14} ${y + 31} ${x + 12} ${y + 26} L ${x} ${y + 26} Q ${x - 6} ${y + 26} ${x - 6} ${y + 20} L ${x - 6} ${y + 6} Q ${x - 6} ${y} ${x} ${y} Z|${fill}`;
  const blocks = [block(8, 22, "#5fd68b"), block(36, 32, "#ffb454"), block(64, 18, "#a48bff")];
  return (
    <svg viewBox="0 0 100 100" className="ce-svg" aria-hidden="true" focusable="false">
      <ellipse cx="50" cy="96" rx="30" ry="4" fill="rgba(6,10,38,0.25)" />
      {blocks.slice().reverse().map((spec) => {
        const [d, fill] = spec.split("|");
        return <path key={fill} d={d} fill={fill} stroke={LINE} strokeWidth="4.5" strokeLinejoin="round" />;
      })}
      {/* arrows: forward, turn, forward */}
      <path d="M 34 21 L 58 21 M 51 14 L 58 21 L 51 28" fill="none" stroke={LINE} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 46 56 L 46 49 Q 46 45 50 45 L 68 45 M 62 39 L 68 45 L 62 51" fill="none" stroke={LINE} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 30 77 L 54 77 M 47 70 L 54 77 L 47 84" fill="none" stroke={LINE} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 20 13 L 30 13" stroke={SHINE} strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

/** AI Makers — a friendly robot head with a spark and a wrench. */
export function RobotArt() {
  return (
    <svg viewBox="0 0 100 100" className="ce-svg" aria-hidden="true" focusable="false">
      <ellipse cx="48" cy="94" rx="30" ry="5" fill="rgba(6,10,38,0.25)" />
      {/* antenna + spark */}
      <path d="M 46 30 L 46 17" stroke={LINE} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M 46 2 L 50 10 L 58 13 L 50 16 L 46 24 L 42 16 L 34 13 L 42 10 Z" fill="#ffd166" stroke={LINE} strokeWidth="3.5" strokeLinejoin="round" />
      {/* ears */}
      <rect x="10" y="48" width="10" height="20" rx="4" fill="#9fb6d6" stroke={LINE} strokeWidth="4" />
      <rect x="72" y="48" width="10" height="20" rx="4" fill="#9fb6d6" stroke={LINE} strokeWidth="4" />
      {/* head */}
      <rect x="17" y="29" width="58" height="52" rx="16" fill="#dfe9f7" stroke={LINE} strokeWidth="5" />
      <rect x="25" y="39" width="42" height="27" rx="11" fill="#22305e" />
      {/* eyes + smile */}
      <circle cx="37" cy="51" r="6" fill="#7fe0e8" />
      <circle cx="55" cy="51" r="6" fill="#7fe0e8" />
      <circle cx="38.5" cy="49.5" r="2" fill="#fff" />
      <circle cx="56.5" cy="49.5" r="2" fill="#fff" />
      <path d="M 40 60 Q 46 64 52 60" fill="none" stroke="#7fe0e8" strokeWidth="3" strokeLinecap="round" />
      <circle cx="29" cy="72" r="3" fill="#ff9db0" />
      <path d="M 25 35 Q 34 32 44 33" fill="none" stroke={SHINE} strokeWidth="3.5" strokeLinecap="round" />
      {/* wrench */}
      <g transform="rotate(-40 76 80)">
        <rect x="72" y="70" width="9" height="26" rx="4" fill="#ffb454" stroke={LINE} strokeWidth="4" />
        <path d="M 66 62 Q 66 54 76.5 54 Q 87 54 87 62 L 87 70 Q 82 74 81 68 L 81 62 L 72 62 L 72 68 Q 71 74 66 70 Z" fill="#c9d5e6" stroke={LINE} strokeWidth="4" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

const BUBBLE = "M 14 20 Q 14 10 24 10 L 76 10 Q 86 10 86 20 L 86 58 Q 86 68 76 68 L 46 68 L 28 84 L 31 68 L 24 68 Q 14 68 14 58 Z";

/** Yalla Arabic — a warm speech bubble holding the letter ع. */
export function ArabicArt() {
  return (
    <svg viewBox="0 0 100 100" className="ce-svg" aria-hidden="true" focusable="false">
      <ellipse cx="50" cy="93" rx="27" ry="5" fill="rgba(6,10,38,0.25)" />
      <path d={BUBBLE} fill="#ff9f6e" stroke={LINE} strokeWidth="5" strokeLinejoin="round" />
      <path d="M 22 22 Q 22 17 28 17 L 50 17" fill="none" stroke={SHINE} strokeWidth="4" strokeLinecap="round" />
      <text
        x="50" y="47" textAnchor="middle" fontSize="38" fontWeight="800" fill="#fff" stroke={LINE} strokeWidth="2.5"
        paintOrder="stroke" style={{ fontFamily: '"Noto Sans Arabic Variable", "Geeza Pro", sans-serif' }}
      >
        ع
      </text>
    </svg>
  );
}

/** Bonjour French — a speech bubble in blue, white and red. */
export function FrenchArt() {
  return (
    <svg viewBox="0 0 100 100" className="ce-svg" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="ce-fr-bubble"><path d={BUBBLE} /></clipPath>
      </defs>
      <ellipse cx="50" cy="93" rx="27" ry="5" fill="rgba(6,10,38,0.25)" />
      <g clipPath="url(#ce-fr-bubble)">
        <rect x="10" y="6" width="28" height="82" fill="#3f6bff" />
        <rect x="38" y="6" width="24" height="82" fill="#f6f8ff" />
        <rect x="62" y="6" width="28" height="82" fill="#ff5d73" />
      </g>
      <path d={BUBBLE} fill="none" stroke={LINE} strokeWidth="5" strokeLinejoin="round" />
      <path d="M 22 22 Q 22 17 28 17 L 34 17" fill="none" stroke={SHINE} strokeWidth="4" strokeLinecap="round" />
      <circle cx="41" cy="36" r="3.6" fill={LINE} />
      <circle cx="59" cy="36" r="3.6" fill={LINE} />
      <path d="M 40 47 Q 50 57 60 47" fill="none" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** The T. rex skull on its own (facing right), so the home scene can move it. */
export function SkullShape() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* lower jaw + teeth */}
      <path d="M 56 70 L 60 62 L 64 70 L 68 62 L 72 69 L 76 62 L 79 68 Z" fill="#fff" stroke={LINE} strokeWidth="3" />
      <path d="M 24 54 C 24 72 38 82 56 81 L 78 78 C 88 76 87 66 79 67 L 56 70 C 46 71 41 66 39 56 Z" fill="#f0dcae" stroke={LINE} strokeWidth="4.5" />
      {/* upper teeth */}
      <path d="M 46 53 L 50 63 L 55 53 L 60 64 L 65 53 L 70 63 L 75 52 L 80 61 L 85 50 Z" fill="#fff" stroke={LINE} strokeWidth="3" />
      {/* skull */}
      <path d="M 13 42 C 11 24 26 11 44 13 C 54 14 57 21 66 21 C 82 20 95 29 94 43 C 94 51 89 54 82 54 L 48 56 C 43 62 34 66 26 63 C 17 60 14 52 13 42 Z" fill="#fff4dc" stroke={LINE} strokeWidth="5" />
      <path d="M 17 50 C 20 60 30 62 38 57 L 48 52 L 84 50 C 89 49 91 46 91 42 C 88 46 84 46 78 46 L 48 48 C 36 54 26 56 17 50 Z" fill="#e8cf98" />
      {/* eye, cheek and nose openings */}
      <circle cx="37" cy="33" r="10" fill={LINE} />
      <circle cx="40" cy="30" r="3.6" fill="#fff" />
      <path d="M 56 33 Q 62 28 67 34 Q 65 42 57 41 Z" fill={LINE} />
      <ellipse cx="82" cy="33" rx="3.8" ry="2.8" fill={LINE} />
      <path d="M 22 28 C 25 21 32 18 40 19" fill="none" stroke="#fff" strokeWidth="4" />
    </g>
  );
}

/** Fossil Hunters — a T. rex skull coming out of the sand. */
export function FossilArt() {
  return (
    <svg viewBox="0 0 100 100" className="ce-svg" aria-hidden="true" focusable="false">
      <ellipse cx="50" cy="95" rx="40" ry="4.5" fill="rgba(6,10,38,0.25)" />
      <g transform="translate(-2 -4)"><SkullShape /></g>
      <path d="M 6 90 C 8 78 20 72 32 75 C 42 66 58 68 66 76 C 78 71 92 78 94 90 Q 94 94 89 94 L 11 94 Q 6 94 6 90 Z" fill="#e9a94f" stroke={LINE} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M 17 83 Q 24 78 31 80 M 48 77 Q 54 75 59 78" fill="none" stroke="#ffd58a" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M 40 87 L 44 87 M 72 86 L 78 86" stroke="#b9772c" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

/** Spy School — a friendly agent: big hat, dark glasses, collar up. */
export function SpyArt() {
  return (
    <svg viewBox="0 0 100 100" className="ce-svg" aria-hidden="true" focusable="false">
      <ellipse cx="50" cy="95" rx="34" ry="4.5" fill="rgba(6,10,38,0.25)" />
      {/* face */}
      <path d="M 25 44 L 75 44 L 75 60 C 75 74 64 82 50 82 C 36 82 25 74 25 60 Z" fill="#9f84ff" stroke={LINE} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M 42 71 Q 51 78 60 69" fill="none" stroke={LINE} strokeWidth="3.8" strokeLinecap="round" />
      {/* coat with the collar up */}
      <path d="M 14 94 C 14 82 16 72 21 64 L 50 88 L 79 64 C 84 72 86 82 86 94 Z" fill="#e2a24a" stroke={LINE} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M 50 88 L 40 94 M 50 88 L 60 94" stroke={LINE} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M 22 74 Q 20 80 20 86" fill="none" stroke="#ffd58a" strokeWidth="3.5" strokeLinecap="round" />
      {/* glasses */}
      <path d="M 27 49 L 73 49 L 72 56 C 71 64 56 65 54 55 L 46 55 C 44 65 29 64 28 56 Z" fill={LINE} stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M 33 57 L 38 52 M 59 57 L 64 52" stroke="#8fd3ff" strokeWidth="3.4" strokeLinecap="round" />
      {/* hat */}
      <path d="M 24 38 C 24 18 30 7 38 7 C 44 7 45 11 50 11 C 55 11 56 7 62 7 C 70 7 76 18 76 38 Z" fill="#3f4bb0" stroke={LINE} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M 25.5 28 L 74.5 28 L 76 39 L 24 39 Z" fill="#ff5d73" />
      <path d="M 6 42 C 16 35 32 37 50 37 C 68 37 84 35 94 42 C 88 51 70 50 50 50 C 30 50 12 51 6 42 Z" fill="#5a68d8" stroke={LINE} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M 32 22 Q 33 15 38 13" fill="none" stroke={SHINE} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** Checkers Club — a crowned checker standing on two others. */
export function CheckersArt() {
  const disc = (y: number, fill: string, side: string, shine: string) => (
    <g>
      <path d={`M 14 ${y} V ${y + 12} A 36 17 0 0 0 86 ${y + 12} V ${y} Z`} fill={side} stroke={LINE} strokeWidth="4.5" strokeLinejoin="round" />
      <ellipse cx="50" cy={y} rx="36" ry="17" fill={fill} stroke={LINE} strokeWidth="4.5" />
      <ellipse cx="50" cy={y} rx="25" ry="10.5" fill="none" stroke={side} strokeWidth="4" />
      <path d={`M 21 ${y + 13} L 21 ${y + 16}`} stroke={shine} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
  return (
    <svg viewBox="0 0 100 100" className="ce-svg" aria-hidden="true" focusable="false">
      <ellipse cx="50" cy="93" rx="40" ry="6" fill="rgba(6,10,38,0.25)" />
      {disc(68, "#fff4dc", "#dcbf87", "#fff")}
      {disc(56, "#5b52b8", "#352e80", "#a9a1ff")}
      {disc(44, "#ff6f5e", "#c93a2c", "#ffd2c4")}
      {/* crown */}
      <path d="M 28 40 L 24 13 L 38 24 L 50 6 L 62 24 L 76 13 L 72 40 Q 50 49 28 40 Z" fill="#ffd166" stroke={LINE} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M 31 36 Q 50 43 69 36" fill="none" stroke="#e0962a" strokeWidth="4" strokeLinecap="round" />
      <circle cx="50" cy="27" r="4.6" fill="#ff5d73" stroke={LINE} strokeWidth="3" />
      <path d="M 31 22 L 32.5 31" stroke={SHINE} strokeWidth="3.6" strokeLinecap="round" />
    </svg>
  );
}

/** Tick Tock — a smiling alarm clock. `hands={false}` leaves the face empty. */
export function TickArt({ hands = true }: { hands?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className="ce-svg" aria-hidden="true" focusable="false">
      <ellipse cx="50" cy="95" rx="30" ry="4.5" fill="rgba(6,10,38,0.25)" />
      <g stroke={LINE} strokeLinejoin="round" strokeLinecap="round">
        {/* feet, bells, handle */}
        <path d="M 28 82 L 20 93 M 72 82 L 80 93" strokeWidth="9" />
        <path d="M 40 13 Q 50 2 60 13" fill="none" strokeWidth="5" />
        <path d="M 14 34 C 8 20 22 8 36 15 Z" fill="#ff7a59" strokeWidth="4.5" />
        <path d="M 86 34 C 92 20 78 8 64 15 Z" fill="#ff7a59" strokeWidth="4.5" />
        <circle cx="50" cy="54" r="37" fill="#3f8cff" strokeWidth="5" />
        <circle cx="50" cy="54" r="27" fill="#fff8ec" strokeWidth="4" />
        <path d="M 50 32 V 35 M 72 54 H 69 M 28 54 H 31" strokeWidth="3.5" />
        <path d="M 41 68 Q 50 75 59 68" fill="none" strokeWidth="3.6" />
      </g>
      <circle cx="37" cy="62" r="3" fill="#ff9db0" />
      <circle cx="63" cy="62" r="3" fill="#ff9db0" />
      {hands && (
        <>
          <path d="M 50 54 L 50 39 M 50 54 L 60 48" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
          <circle cx="50" cy="54" r="4" fill="#ff5d73" stroke={LINE} strokeWidth="2.5" />
        </>
      )}
      <path d="M 18 48 C 20 37 27 29 36 25 M 18 26 C 18 21 22 18 26 18" fill="none" stroke={SHINE} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
