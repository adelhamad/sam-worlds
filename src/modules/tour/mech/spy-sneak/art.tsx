// The museum at night, drawn on a 100 × 100 square: floor, exhibits, sleepy
// robot lamps with their light, the key and the door.
import type { CSSProperties } from "react";
import type { Dir } from "../../../../engine/mech/spy-sneak/grid";

const U = 100;
const INK = "#16123a";
const LINE = { stroke: INK, strokeWidth: 4.5, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** The colour of a light: always on, beat 1, beat 2. */
const BEAT_COLOR = ["#ffd24a", "#ffc23d", "#ff9ccb"] as const;

const place = (cell: number, w: number) => ({ x: (cell % w) * U, y: Math.floor(cell / w) * U });
const at = (cell: number, w: number) => { const { x, y } = place(cell, w); return `translate(${x} ${y})`; };

export function Tile({ cell, w }: { cell: number; w: number }) {
  const { x, y } = place(cell, w);
  const light = ((cell % w) + Math.floor(cell / w)) % 2 === 0;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={1.5} y={1.5} width={97} height={97} rx={9} fill={light ? "#33408c" : "#2a3579"} />
      <path d="M10 5 H90" stroke="#8fa2ff" strokeOpacity={light ? 0.32 : 0.2} strokeWidth={3} strokeLinecap="round" />
      <path d="M10 95.5 H90" stroke="#10163f" strokeOpacity={0.5} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
}

function Plinth() {
  return (
    <>
      <ellipse cx={50} cy={91} rx={36} ry={6} fill="#0b0f30" opacity={0.45} />
      <path d="M26 72 H74 V88 Q74 91 71 91 H29 Q26 91 26 88 Z" fill="#7d86c9" {...LINE} />
      <path d="M20 66 H80 V74 H20 Z" fill="#aab3ee" {...LINE} />
      <path d="M26 69 H60" stroke="#fff" strokeOpacity={0.6} strokeWidth={2.5} strokeLinecap="round" />
    </>
  );
}

const Vase = () => (
  <>
    <Plinth />
    <path d="M40 14 H60 L57 25 Q74 34 70 49 Q67 62 58 66 H42 Q33 62 30 49 Q26 34 43 25 Z" fill="#ff8a5c" {...LINE} />
    <path d="M31 41 L38 35 L45 43 L52 35 L59 43 L69 37 L70 48 H30 Z" fill="#ffe0a3" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M39 30 Q34 36 35 46" fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={4} strokeLinecap="round" />
  </>
);

const Bone = () => (
  <>
    <Plinth />
    <path d="M32 17 Q22 15 22 25 Q22 31 28 32 Q26 41 35 42 Q41 42 43 37 L58 50 Q54 57 61 61 Q69 64 71 56 Q79 57 79 49 Q79 41 69 41 Q65 40 63 43 L48 30 Q51 24 45 20 Q38 14 32 17 Z" fill="#f6eed8" {...LINE} />
    <path d="M29 23 Q33 20 38 23 M50 37 L58 44" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
  </>
);

const Painting = () => (
  <>
    <ellipse cx={50} cy={91} rx={34} ry={6} fill="#0b0f30" opacity={0.45} />
    <path d="M36 58 L26 90 M64 58 L74 90 M50 60 V88" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
    <path d="M36 58 L26 90 M64 58 L74 90 M50 60 V88" fill="none" stroke="#b9793f" strokeWidth={5} strokeLinecap="round" />
    <rect x={14} y={12} width={72} height={54} rx={5} fill="#ffcf5c" {...LINE} />
    <rect x={23} y={21} width={54} height={36} rx={2} fill="#7ed0f5" stroke={INK} strokeWidth={3} />
    <path d="M24.5 55.5 V48 L38 35 L49 46 L57 39 L75.5 55.5 Z" fill="#4fae6a" />
    <circle cx={65} cy={31} r={5} fill="#fff3b8" />
    <path d="M20 16.5 H50" stroke="#fff" strokeOpacity={0.8} strokeWidth={3} strokeLinecap="round" />
  </>
);

const Crown = () => (
  <>
    <Plinth />
    <path d="M31 62 L25 34 L39 44 L50 27 L61 44 L75 34 L69 62 Z" fill="#ffd166" {...LINE} />
    <circle cx={50} cy={53} r={5} fill="#ff6e8a" stroke={INK} strokeWidth={3} />
    <path d="M18 66 V30 Q18 9 50 9 Q82 9 82 30 V66" fill="#cfe4ff" fillOpacity={0.17} stroke="#cfe4ff" strokeOpacity={0.85} strokeWidth={3.5} />
    <path d="M27 44 V31 Q28 21 39 18" fill="none" stroke="#fff" strokeOpacity={0.8} strokeWidth={4} strokeLinecap="round" />
  </>
);

const EXHIBITS = [Vase, Bone, Painting, Crown];

export function Exhibit({ cell, w, nth }: { cell: number; w: number; nth: number }) {
  const Art = EXHIBITS[(cell + nth) % EXHIBITS.length];
  return <g transform={at(cell, w)}><Art /></g>;
}

/** Turned by the lamp's direction around the middle of its square; drawn pointing up. */
function Nozzle({ dir, color }: { dir: Dir; color: string }) {
  return (
    <g transform={`rotate(${dir * 90} 50 52)`}>
      <path d="M40 30 L60 30 L71 9 L29 9 Z" fill="#5566b8" {...LINE} />
      <ellipse cx={50} cy={9} rx={21} ry={6} fill={color} stroke={INK} strokeWidth={4} />
    </g>
  );
}

export function Robot({ cell, w, dir, beat, awake }: { cell: number; w: number; dir: Dir; beat: 0 | 1 | 2; awake: boolean }) {
  const nozzle = <Nozzle dir={dir} color={BEAT_COLOR[beat]} />;
  return (
    <g transform={at(cell, w)}>
      <ellipse cx={50} cy={90} rx={30} ry={6} fill="#0b0f30" opacity={0.45} />
      {dir !== 2 && nozzle}
      <path d="M24 52 Q24 27 50 27 Q76 27 76 52 V76 Q76 87 65 87 H35 Q24 87 24 76 Z" fill="#94a4ec" {...LINE} />
      <path d="M32 48 Q33 36 46 34" fill="none" stroke="#fff" strokeOpacity={0.75} strokeWidth={4.5} strokeLinecap="round" />
      <rect x={28} y={40} width={44} height={25} rx={12.5} fill="#1c2050" />
      <g className="spy-sneak-eyes">
        <Eye x={40} lid={awake ? 0 : 7} />
        {awake ? <path d="M54 54 Q60 47 66 54" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" /> : <Eye x={60} lid={9} />}
      </g>
      <circle cx={31} cy={70} r={4} fill="#ff9fc0" opacity={0.85} />
      <circle cx={69} cy={70} r={4} fill="#ff9fc0" opacity={0.85} />
      {beat === 0 && (awake
        ? <ellipse cx={50} cy={74} rx={5} ry={5.5} fill={INK} />
        : <path d="M44 73 Q50 78 56 73" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />)}
      {dir === 2 && nozzle}
      {beat !== 0 && <Digit x={dir === 2 ? 74 : 50} y={dir === 2 ? 30 : 74} n={beat} r={15} />}
    </g>
  );
}

/** A big round eye, half covered by a heavy lid. */
function Eye({ x, lid }: { x: number; lid: number }) {
  return (
    <g>
      <circle cx={x} cy={52.5} r={8.5} fill="#fff" />
      <circle cx={x} cy={55} r={4.2} fill={INK} />
      {lid > 0 && <path d={`M${x - 9.5} ${44 + lid} V42 H${x + 9.5} V${44 + lid} Z`} fill="#6f80d6" />}
    </g>
  );
}

/** A round "1" or "2" in the colour of that beat. */
export function Digit({ x, y, n, r }: { x: number; y: number; n: 1 | 2; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={BEAT_COLOR[n]} stroke={INK} strokeWidth={3.5} />
      <text x={x} y={y + r * 0.53} textAnchor="middle" fontSize={r * 1.5} fontWeight={900} fill={INK}>{n}</text>
    </g>
  );
}

const ANGLE = [-90, 0, 90, 180];

/** One lamp's light: warm squares and a soft cone. Drawn along the x axis, then turned. */
export function Light({ id, cell, cells, w, dir, beat, state }: {
  id: string; cell: number; cells: number[]; w: number; dir: Dir; beat: 0 | 1 | 2; state: "rest" | "on" | "off";
}) {
  const { x, y } = place(cell, w);
  const color = BEAT_COLOR[beat];
  const end = 50 + cells.length * U;
  return (
    <g className={`spy-sneak-light is-${state}`}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={40} y1={0} x2={end} y2={0}>
          <stop offset="0" stopColor="#fffbe0" stopOpacity={0.95} />
          <stop offset="0.35" stopColor={color} stopOpacity={0.7} />
          <stop offset="1" stopColor={color} stopOpacity={0.28} />
        </linearGradient>
      </defs>
      {cells.map((lit) => <rect key={lit} className="spy-sneak-lit" {...place(lit, w)} width={U} height={U} rx={9} fill={color} fillOpacity={0.58} />)}
      <g transform={`translate(${x + 50} ${y + 50}) rotate(${ANGLE[dir]})`}>
        <path d={`M40 -17 L${end - 4} -45 Q${end + 1} 0 ${end - 4} 45 L40 17 Z`} fill={`url(#${id})`} />
      </g>
      {beat !== 0 && cells.map((lit) => <Digit key={lit} x={place(lit, w).x + 79} y={place(lit, w).y + 21} n={beat} r={16} />)}
    </g>
  );
}

export function KeyArt({ cell, w }: { cell: number; w: number }) {
  return (
    <g transform={at(cell, w)}>
      <ellipse cx={50} cy={84} rx={24} ry={5} fill="#0b0f30" opacity={0.4} />
      <g className="spy-sneak-key">
        <circle cx={50} cy={50} r={38} fill="#ffd166" opacity={0.22} />
        <KeyShape />
      </g>
    </g>
  );
}

export function KeyShape() {
  return (
    <g transform="rotate(-38 50 50)">
      <path d="M46 44 H86 V60 H77 V54 H70 V60 H61 V54 H46 Z" fill="#ffd166" {...LINE} />
      <circle cx={33} cy={49} r={17} fill="#ffd166" {...LINE} />
      <circle cx={33} cy={49} r={6} fill="#2a3579" stroke={INK} strokeWidth={3.5} />
      <path d="M22 44 Q25 37 32 36" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" />
    </g>
  );
}

export function Door({ id, cell, w, open, locked, shake }: { id: string; cell: number; w: number; open: boolean; locked: boolean; shake: boolean }) {
  const swing: CSSProperties = { transform: open ? "scaleX(0.16)" : "none" };
  return (
    <g transform={at(cell, w)}>
      <radialGradient id={id}>
        <stop offset="0.3" stopColor="#ffcf6b" stopOpacity={0.85} />
        <stop offset="1" stopColor="#ffb648" stopOpacity={0} />
      </radialGradient>
      <circle className="spy-sneak-glow" cx={50} cy={56} r={120} fill={`url(#${id})`} opacity={open ? 1 : 0} />
      <path d="M14 95 V42 Q14 6 50 6 Q86 6 86 42 V95 Z" fill="#8a5a3a" {...LINE} />
      <path d="M24 93 V44 Q24 16 50 16 Q76 16 76 44 V93 Z" fill={open ? "#ffe9a8" : "#241a4a"} stroke={INK} strokeWidth={3.5} />
      <g className={shake ? "spy-sneak-shake" : ""}>
        <g className="spy-sneak-leaf" style={swing}>
          <path d="M24 93 V44 Q24 16 50 16 Q76 16 76 44 V93 Z" fill="#e0764a" {...LINE} />
          <path d="M34 52 V45 Q35 27 50 26 Q65 27 66 45 V52 Z M34 62 H66 V84 H34 Z" fill="#c65c37" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          {!locked && <circle cx={67} cy={57} r={4.5} fill="#ffd166" stroke={INK} strokeWidth={3} />}
        </g>
        {locked && !open && (
          <g>
            <path d="M40 54 V46 Q40 36 50 36 Q60 36 60 46 V54" fill="none" stroke={INK} strokeWidth={11} />
            <path d="M40 54 V46 Q40 36 50 36 Q60 36 60 46 V54" fill="none" stroke="#dfe6ff" strokeWidth={5} />
            <rect x={32} y={52} width={36} height={28} rx={6} fill="#ffd166" {...LINE} />
            <path d="M50 62 V70" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          </g>
        )}
      </g>
    </g>
  );
}

/** Pogo's round rug: where the path begins. */
export function Rug({ cell, w }: { cell: number; w: number }) {
  return (
    <g transform={at(cell, w)}>
      <ellipse cx={50} cy={72} rx={42} ry={22} fill="#7a55e0" {...LINE} />
      <ellipse cx={50} cy={72} rx={30} ry={14} fill="none" stroke="#cbb8ff" strokeWidth={3.5} strokeDasharray="7 7" />
    </g>
  );
}

const centre = (cell: number, w: number) => { const { x, y } = place(cell, w); return { cx: x + 50, cy: y + 50 }; };

/** The planned way: a glowing dotted trail; with a beat, every step carries its 1 or 2. */
export function Trail({ path, w, beats }: { path: readonly number[]; w: number; beats: boolean }) {
  const points = path.map((cell) => { const { cx, cy } = centre(cell, w); return `${cx},${cy}`; }).join(" ");
  return (
    <g className="spy-sneak-trail" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {path.length > 1 && <>
        <polyline points={points} stroke="#22d3ee" strokeOpacity={0.34} strokeWidth={34} />
        <polyline points={points} stroke={INK} strokeWidth={15} strokeDasharray="0.1 25" />
        <polyline points={points} stroke="#c9f8ff" strokeWidth={9} strokeDasharray="0.1 25" />
      </>}
      {beats && path.slice(1).map((cell, i) => {
        const { cx, cy } = centre(cell, w);
        return <g key={cell} className="spy-sneak-pop"><Digit x={cx} y={cy} n={i % 2 === 0 ? 1 : 2} r={23} /></g>;
      })}
    </g>
  );
}

/** The ring that says "draw on from here". */
export function Tip({ cell, w }: { cell: number; w: number }) {
  return <circle className="spy-sneak-tip" {...centre(cell, w)} r={41} fill="none" stroke="#22d3ee" strokeWidth={6} />;
}
