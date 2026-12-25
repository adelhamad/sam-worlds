// fossil-map — the drawn things: landmarks, the dig flag with its sand puff,
// arrows and the compass rose. Toy style: ink outline, flat colour, one shine.
import type { CSSProperties, ReactNode } from "react";
import type { Dir, LandmarkKind } from "../../../../engine/mech/fossil-map/grid";
import { FOSSILMAP } from "../../../../strings/mech/fossil-map";

const INK = "#16123a";
const line = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function Tent() {
  return (
    <g {...line}>
      <path d="M50 22V8" fill="none" />
      <path d="M50 8l17 5-17 6z" fill="#8b6cff" strokeWidth={4} />
      <path d="M50 20L8 84h84z" fill="#ff8a3d" />
      <path d="M50 20L8 84h20z" fill="#ffb067" stroke="none" />
      <path d="M50 20L92 84H72z" fill="#d9611c" stroke="none" />
      <path d="M50 20L8 84h84z" fill="none" />
      <path d="M50 42L33 84h34z" fill="#4a2413" />
      <path d="M50 42L33 84h9z" fill="#ffd9a8" strokeWidth={4} />
    </g>
  );
}

function Palm() {
  return (
    <g {...line}>
      <path d="M46 88c4-18 3-32-2-46l11-3c6 15 7 31 5 49z" fill="#b8713a" />
      <path d="M50 56l8-2M51 70l9-1" fill="none" strokeWidth={4} />
      <path d="M49 40C38 22 20 22 8 36c14-3 26 0 41 4z" fill="#46b35a" />
      <path d="M49 40C60 20 80 22 92 38c-14-4-28-2-43 2z" fill="#46b35a" />
      <path d="M49 40C34 34 18 44 16 62c9-12 20-16 33-22z" fill="#2f9248" />
      <path d="M49 40c16-5 31 6 33 24-9-13-20-18-33-24z" fill="#2f9248" />
      <path d="M49 40C40 26 44 12 56 6c0 12 2 22-7 34z" fill="#6fd06f" />
      <circle cx="43" cy="46" r="6" fill="#7a4420" strokeWidth={4} />
      <circle cx="57" cy="46" r="6" fill="#7a4420" strokeWidth={4} />
    </g>
  );
}

function Rock() {
  return (
    <g {...line}>
      <path d="M10 82c-3-16 4-30 16-36 4-16 20-26 34-20 12 4 16 14 18 24 12 6 16 20 12 32z" fill="#9a94b8" />
      <path d="M26 46c4-16 20-26 34-20-10 4-16 12-18 24-8 0-12 0-16-4z" fill="#c9c4e0" stroke="none" />
      <path d="M78 50c12 6 16 20 12 32H66c10-8 14-20 12-32z" fill="#736c96" stroke="none" />
      <path d="M10 82c-3-16 4-30 16-36 4-16 20-26 34-20 12 4 16 14 18 24 12 6 16 20 12 32z" fill="none" />
      <path d="M56 44l-6 12 9 8-5 12" fill="none" strokeWidth={4} />
    </g>
  );
}

function Lake() {
  return (
    <g {...line}>
      <path d="M8 60c0-18 18-28 38-26 8-8 40-6 46 18 5 22-18 34-42 32C26 86 8 78 8 60z" fill="#3f7fe0" />
      <path d="M20 58c2-10 14-15 26-14 8-6 28-4 34 8-14-6-24-4-34 0-10-2-18 0-26 6z" fill="#86b6ff" stroke="none" />
      <path d="M34 68c5-4 9-4 14 0s9 4 14 0" fill="none" stroke="#dcebff" strokeWidth={5} />
      <path d="M80 50V22M88 54V30" fill="none" stroke={INK} strokeWidth={9} />
      <path d="M80 50V22M88 54V30" fill="none" stroke="#46b35a" strokeWidth={4} />
    </g>
  );
}

const MARKS: Record<LandmarkKind, () => ReactNode> = { tent: Tent, palm: Palm, rock: Rock, lake: Lake };

export function LandmarkArt({ kind }: { kind: LandmarkKind }) {
  const Art = MARKS[kind];
  return (
    <svg className="fossil-map-landmark" viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="52" cy="86" rx="42" ry="8" fill="#8a5418" opacity="0.35" />
      <Art />
    </svg>
  );
}

const PUFFS = [[-38, -12, 13], [-24, -30, 10], [0, -36, 9], [24, -30, 11], [38, -12, 13], [-14, -20, 8], [15, -18, 8]];

/** The child's flag: drops in, squashes, kicks up sand. Remount it (key) to replay. */
export function DigFlag({ delay = 0 }: { delay?: number }) {
  return (
    <svg className="fossil-map-flag" viewBox="0 0 100 100" style={{ "--d": `${delay}s` } as CSSProperties} aria-hidden="true">
      <g className="fossil-map-mound" {...line}>
        <path d="M22 88c2-12 14-17 29-17s26 5 28 17z" fill="#d99a4b" />
        <path d="M33 80c4-4 9-5 15-5" fill="none" stroke="#ffe2a6" strokeWidth={4} />
      </g>
      <g className="fossil-map-pole" {...line}>
        <path d="M46 80V12" stroke={INK} strokeWidth={14} />
        <path d="M46 80V12" stroke="#f7e6c8" strokeWidth={5} />
        <path className="fossil-map-cloth" d="M49 13c12-6 20 6 38 0-5 9-5 17 0 27-18 6-26-6-38 0z" fill="#ff5d57" />
        <path d="M54 19c8-2 14 3 22 2" fill="none" stroke="#ffb3a8" strokeWidth={4} />
      </g>
      {PUFFS.map(([x, y, r]) => (
        <circle key={`${x}:${y}`} className="fossil-map-puff" cx="50" cy="84" r={r} fill="#ffe7b3" style={{ "--px": `${x}px`, "--py": `${y}px` } as CSSProperties} />
      ))}
    </svg>
  );
}

const TURN: Record<Dir, number> = { n: 0, e: 90, s: 180, w: 270 };

export function ArrowArt({ dir }: { dir: Dir }) {
  return (
    <svg className="fossil-map-arrow" viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 8L90 50H66v42H34V50H10z" transform={`rotate(${TURN[dir]} 50 50)`} fill="#fff" {...line} strokeWidth={8} />
    </svg>
  );
}

export function CompassRose() {
  const { n, e, s, w } = FOSSILMAP.rose;
  return (
    <svg className="fossil-map-rose" viewBox="0 0 120 120" role="img" aria-label={FOSSILMAP.roseLabel}>
      <circle cx="60" cy="62" r="55" fill="#a8641f" stroke={INK} strokeWidth="5" />
      <circle cx="60" cy="59" r="54" fill="#fff3d6" stroke={INK} strokeWidth="5" />
      <g stroke={INK} strokeWidth="3.5" strokeLinejoin="round">
        <path d="M60 35l6 18 17 6-17 6-6 18-6-18-17-6 17-6z" fill="#ffd166" />
        <path d="M60 35l7 24H53z" fill="#ff5d57" />
      </g>
      <g fill={INK} fontSize="25" fontWeight="900" textAnchor="middle">
        <text x="60" y="30" fill="#d22f3a">{n}</text>
        <text x="98" y="68">{e}</text>
        <text x="60" y="109">{s}</text>
        <text x="22" y="68">{w}</text>
      </g>
    </svg>
  );
}
