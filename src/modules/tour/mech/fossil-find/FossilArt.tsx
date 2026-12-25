// Drawn pieces of the dig: bones that grow together with their neighbours, the
// "empty" pebble, and the little scoop (spade + flying grains) of one dig.
import type { CSSProperties } from "react";

const INK = "#16123a";
const CREAM = "#fff3d6";
const SHADE = "#e6c58d";

/** Which neighbours hold a bone too. */
export interface Joins {
  up: boolean;
  right: boolean;
  down: boolean;
  left: boolean;
}

const ANGLE = { right: 0, down: 90, left: 180, up: 270 } as const;
type Side = keyof typeof ANGLE;
const SIDES = Object.keys(ANGLE) as Side[];

/** One layer of the bone, `grow` px fatter: first the ink outline, then the cream on top. */
function Layer({ sides, grow, fill }: { sides: Side[]; grow: number; fill: string }) {
  const lobe = 13 + grow;
  // A bone alone, or the end of one, has knobs on its free side.
  const knobs = [[0, 180], sides.map((side) => ANGLE[side] + 180)][sides.length] ?? [];
  const straight = sides.length === 2 && Math.abs(ANGLE[sides[0]] - ANGLE[sides[1]]) === 180;
  return (
    <g fill={fill}>
      {sides.map((side) => (
        <rect key={side} x="48" y={36 - grow} width={grow ? 52 : 54} height={28 + 2 * grow} transform={`rotate(${ANGLE[side]} 50 50)`} />
      ))}
      {knobs.map((angle) => (
        <g key={angle} transform={`rotate(${angle} 50 50)`}>
          <rect x="46" y={36 - grow} width="30" height={28 + 2 * grow} />
          <circle cx="77" cy="37" r={lobe} />
          <circle cx="77" cy="63" r={lobe} />
        </g>
      ))}
      {sides.length > 1 && !straight && <circle cx="50" cy="50" r={20 + grow} />}
    </g>
  );
}

export function BonePiece({ joins }: { joins: Joins }) {
  const sides = SIDES.filter((side) => joins[side]);
  const across = sides.length === 0 || joins.left || joins.right;
  // The shaded underside runs to the neighbour, into the knob, or stops at the joint.
  const end = sides.length < 2 ? 24 : 0;
  const x1 = joins.left ? -2 : 50 - end;
  const x2 = joins.right ? 102 : 50 + end;
  return (
    <svg className="fossil-find-bone" viewBox="0 0 100 100" aria-hidden="true">
      <g transform={sides.length === 0 ? "rotate(-38 50 50)" : undefined}>
        <Layer sides={sides} grow={5} fill={INK} />
        <Layer sides={sides} grow={0} fill={CREAM} />
        {across && <rect x={x1} y="57" width={x2 - x1} height="7" fill={SHADE} />}
        {joins.up && <rect x="58" y="-2" width="6" height="38" fill={SHADE} />}
        {joins.down && <rect x="58" y="64" width="6" height="38" fill={SHADE} />}
        <rect x="40" y="41" width="18" height="5" rx="2.5" fill="#ffffff" />
      </g>
    </svg>
  );
}

/** "Nothing here": a smooth grey pebble on the sand. */
export function Pebble() {
  return (
    <svg className="fossil-find-pebble" viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="51" cy="66" rx="25" ry="8" fill="rgba(90, 52, 14, 0.4)" />
      <path d="M27 55c0-13 10-23 24-23s23 9 23 21-9 16-24 16-23-4-23-14z" fill="#8f9bb8" stroke={INK} strokeWidth="5" />
      <path d="M31 57c3 6 10 8 19 8 11 0 18-3 20-9-2 14-39 14-39 1z" fill="#6b7799" />
      <ellipse cx="44" cy="43" rx="8" ry="4" fill="#dfe6f7" transform="rotate(-18 44 43)" />
    </svg>
  );
}

const GRAINS = [[-26, -34, 7], [-9, -46, 5], [12, -42, 7], [28, -28, 5], [-36, -14, 5], [36, -10, 6]];

/** Plays once when it appears: a spade dips in and throws sand. */
export function Scoop() {
  return (
    <span className="fossil-find-scoop" aria-hidden="true">
      {GRAINS.map(([x, y, size], i) => (
        <i key={i} style={{ "--gx": `${x}px`, "--gy": `${y}px`, width: size, height: size } as CSSProperties} />
      ))}
      <svg viewBox="0 0 60 90">
        <path d="M19 8h22M30 8v40" stroke={INK} strokeWidth="13" strokeLinecap="round" fill="none" />
        <path d="M19 8h22M30 8v40" stroke="#d98a45" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M13 45h34v17c0 13-9 20-17 25-8-5-17-12-17-25z" fill="#b8c6e6" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M21 52v11c0 5 2 8 4 11" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
      </svg>
    </span>
  );
}
