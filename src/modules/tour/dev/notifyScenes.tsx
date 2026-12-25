// DEV-only drawings behind and in front of Pogo in the notification pictures
// (NotifyLab.tsx → scripts/build-notify-art.mjs → public/notify/). Flat colours
// on purpose: they stay readable small and make small files. No words.
import type { CSSProperties, ReactElement, ReactNode } from "react";
import type { Feeling } from "../../../engine/notify/feelings";
import { mulberry32 } from "../../../engine/rng";
import { STAR_D } from "../../../ui/tour/pogoPoses";

const LAYER: CSSProperties = { position: "absolute", inset: 0, display: "block" };

function Icon192({ children }: { children: ReactNode }) {
  return <svg style={LAYER} width={192} height={192} viewBox="0 0 192 192">{children}</svg>;
}

function Wide({ children }: { children: ReactNode }) {
  return <svg style={LAYER} width={720} height={360} viewBox="0 0 720 360">{children}</svg>;
}

/** Slanted rain, the same every time. */
function Rain({ count, width, height, seed, color = "#cfe6ff", long = 16 }: { count: number; width: number; height: number; seed: number; color?: string; long?: number }) {
  const rng = mulberry32(seed);
  return (
    <g stroke={color} strokeWidth={3} strokeLinecap="round" opacity={0.8}>
      {Array.from({ length: count }, (_, i) => {
        const x = Math.round(rng() * width);
        const y = Math.round(rng() * height);
        return <path key={i} d={`M${x} ${y} l${-long / 4} ${long}`} />;
      })}
    </g>
  );
}

/** Sunbeams around (x, y). */
function Rays({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  const point = (turn: number) => `${(x + Math.cos(turn) * r).toFixed(1)} ${(y + Math.sin(turn) * r).toFixed(1)}`;
  return (
    <g fill={color}>
      {Array.from({ length: 12 }, (_, i) => {
        const turn = (i / 12) * Math.PI * 2 + 0.13;
        return <path key={i} d={`M${x} ${y} L${point(turn)} L${point(turn + 0.26)} Z`} />;
      })}
    </g>
  );
}

const HEART_D = "M0 7 C-14 -3 -9 -14 0 -7 C9 -14 14 -3 0 7 Z";

function Floats({ items }: { items: [string, number, number, number, string][] }) {
  return (
    <g>
      {items.map(([d, x, y, scale, fill]) => <path key={`${x}-${y}`} d={d} transform={`translate(${x} ${y}) scale(${scale})`} fill={fill} />)}
    </g>
  );
}

// ------------------------------------------------------------------ icons

const TILES: Record<Feeling, string> = { waiting: "#ffc94d", teary: "#2bb5a0", crying: "#ff7d66", window: "#f7a35c", joy: "#ffd23f" };

export function IconBack({ feeling }: { feeling: Feeling }) {
  return (
    <Icon192>
      <rect width={192} height={192} fill={TILES[feeling]} />
      {feeling === "waiting" && <circle cx={96} cy={100} r={88} fill="#ffdd85" />}
      {feeling === "teary" && <circle cx={96} cy={100} r={88} fill="#4fcdb8" />}
      {feeling === "crying" && <circle cx={96} cy={100} r={88} fill="#ff9c86" />}
      {feeling === "window" && <circle cx={96} cy={100} r={88} fill="#ffc07f" />}
      {feeling === "joy" && <Rays x={96} y={100} r={150} color="#fff0a8" />}
    </Icon192>
  );
}

export function IconFront({ feeling }: { feeling: Feeling }) {
  if (feeling !== "window") return null;
  return (
    <Icon192>
      <Rain count={9} width={192} height={150} seed={8} color="#ffffff" long={18} />
      <rect x={5} y={5} width={182} height={182} rx={38} fill="none" stroke="#7a4a2b" strokeWidth={11} />
      <rect x={0} y={161} width={192} height={31} fill="#8f5a35" />
      <rect x={0} y={161} width={192} height={7} fill="#b67a4c" />
    </Icon192>
  );
}

/** Android's status bar: only the shape counts, so eyes and smile are holes. */
export function BadgeArt() {
  return (
    <svg style={LAYER} width={96} height={96} viewBox="0 0 96 96">
      <mask id="note-badge">
        <g fill="#fff" stroke="#fff">
          <path d="M48 28 C47 18 51 12 58 10" fill="none" strokeWidth={6} strokeLinecap="round" />
          <circle cx={61} cy={9.5} r={6.5} />
          <path d="M20 54 Q4 49 3 30 Q17 32 27 42 Z M76 54 Q92 49 93 30 Q79 32 69 42 Z" strokeWidth={2} strokeLinejoin="round" />
          <path d="M48 24 C70 24 82 42 82 62 C82 82 68 92 48 92 C28 92 14 82 14 62 C14 42 26 24 48 24 Z" />
        </g>
        <g fill="#000">
          <ellipse cx={35} cy={54} rx={8} ry={10} />
          <ellipse cx={61} cy={54} rx={8} ry={10} />
          <path d="M37 72 Q48 83 59 72" fill="none" stroke="#000" strokeWidth={5.5} strokeLinecap="round" />
        </g>
      </mask>
      <rect width={96} height={96} fill="#fff" mask="url(#note-badge)" />
    </svg>
  );
}

// ------------------------------------------------------------------ scenes

/** A room: wall, skirting board, floor. */
function Room({ wall, spot, floor, edge }: { wall: string; spot: string; floor: string; edge: string }) {
  return (
    <g>
      <rect width={720} height={360} fill={wall} />
      <circle cx={360} cy={190} r={186} fill={spot} />
      <rect y={284} width={720} height={76} fill={floor} />
      <rect y={278} width={720} height={9} fill={edge} />
    </g>
  );
}

/** The front door, a little open, warm light coming in. */
function Door({ x, open }: { x: number; open: boolean }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x={-8} y={62} width={126} height={222} rx={8} fill="#8a4f2a" />
      <rect x={2} y={72} width={106} height={212} fill={open ? "#fff2b8" : "#5a3018"} />
      <path d={open ? "M2 72 L74 88 L74 296 L2 284 Z" : "M2 72 H108 V284 H2 Z"} fill="#e2703f" />
      <path d={open ? "M14 94 L62 104 L62 176 L14 170 Z M14 190 L62 196 L62 274 L14 266 Z" : "M16 88 H94 V170 H16 Z M16 188 H94 V270 H16 Z"} fill="#c95a2e" />
      <circle cx={open ? 65 : 98} cy={186} r={5.5} fill="#ffd95e" />
    </g>
  );
}

function Picture() {
  return (
    <g>
      <rect x={112} y={84} width={92} height={76} rx={8} fill="#8a4f2a" />
      <rect x={120} y={92} width={76} height={60} fill="#8fd3ff" />
      <path d="M120 152 V134 Q140 116 160 134 T196 130 V152 Z" fill="#59b86a" />
      <circle cx={180} cy={106} r={8} fill="#ffd95e" />
    </g>
  );
}

const waitingBack = (
  <Wide>
    <Room wall="#ffd98a" spot="#ffe7b3" floor="#c98850" edge="#a86a38" />
    <Picture />
    <Door x={510} open />
    <ellipse cx={360} cy={322} rx={196} ry={24} fill="#e2574c" />
    <ellipse cx={360} cy={320} rx={164} ry={17} fill="#ff8a75" />
  </Wide>
);

/** An open book held in front of him, one mitten on each side. */
const waitingFront = (
  <Wide>
    <g transform="translate(360 262)">
      <path d="M-66 -26 L0 -14 L66 -26 V28 L0 40 L-66 28 Z" fill="#1f8fc4" stroke="#125a85" strokeWidth={4} strokeLinejoin="round" />
      <path d="M0 -14 V40" stroke="#125a85" strokeWidth={4} />
      <path d={STAR_D} transform="translate(34 2) scale(1.7)" fill="#ffd95e" />
      <path d={STAR_D} transform="translate(-34 2) scale(1.7)" fill="#ffd95e" />
      <ellipse cx={-65} cy={6} rx={13} ry={15} fill="#7859ec" stroke="#4a30bd" strokeWidth={2.4} />
      <ellipse cx={65} cy={6} rx={13} ry={15} fill="#7859ec" stroke="#4a30bd" strokeWidth={2.4} />
    </g>
  </Wide>
);

const tearyBack = (
  <Wide>
    <Room wall="#2f9c93" spot="#55bfb2" floor="#23706d" edge="#1a5754" />
    <Picture />
    <Door x={510} open={false} />
    <ellipse cx={360} cy={322} rx={190} ry={22} fill="#f2b04c" />
    <ellipse cx={360} cy={320} rx={158} ry={15} fill="#ffd07f" />
  </Wide>
);

/** The lesson book waits beside him. */
const tearyFront = (
  <Wide>
    <g transform="translate(212 310) rotate(-5)">
      <rect x={-46} y={-13} width={92} height={26} rx={5} fill="#e2574c" stroke="#9c2f2a" strokeWidth={3.5} />
      <rect x={-38} y={-6} width={84} height={12} fill="#fff6e0" />
      <path d="M-46 -8 V8" stroke="#9c2f2a" strokeWidth={6} strokeLinecap="round" />
    </g>
  </Wide>
);

const cryingBack = (
  <Wide>
    <Room wall="#f2745f" spot="#ff9a84" floor="#8c3f56" edge="#6f2d45" />
    <path d="M112 326 Q120 296 190 300 Q270 288 360 292 Q470 286 536 300 Q612 298 610 324 Q600 350 470 348 Q350 360 230 348 Q112 350 112 326 Z" fill="#6cc4f7" stroke="#3f9be8" strokeWidth={4} />
    <path d="M150 324 Q180 312 214 318 M500 334 Q546 334 574 320 M262 340 Q300 344 330 341" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
  </Wide>
);

/** A paper boat and a rubber duck enjoy the puddle: funny, not tragic. */
const cryingFront = (
  <Wide>
    <g transform="translate(176 306) rotate(-4)">
      <path d="M0 -44 L24 -2 H-24 Z" fill="#fff" stroke="#9fb2d8" strokeWidth={3} strokeLinejoin="round" />
      <path d="M-46 -8 L-28 18 H28 L46 -8 L18 -2 H-18 Z" fill="#fff" stroke="#9fb2d8" strokeWidth={3} strokeLinejoin="round" />
    </g>
    <g transform="translate(556 300)">
      <path d="M-30 -2 Q-34 22 0 22 Q36 22 34 -10 Q22 2 8 -4 Z" fill="#ffd23f" stroke="#d1920f" strokeWidth={3} strokeLinejoin="round" />
      <circle cx={-10} cy={-18} r={17} fill="#ffd23f" stroke="#d1920f" strokeWidth={3} />
      <path d="M-26 -18 L-41 -13 L-26 -8 Z" fill="#ff8a2a" />
      <circle cx={-15} cy={-22} r={3} fill="#24104f" />
      <path d="M4 4 Q14 12 22 2" fill="none" stroke="#d1920f" strokeWidth={3} strokeLinecap="round" />
    </g>
  </Wide>
);

/** From outside at dusk: a lit window in a blue wall, Pogo looking out. */
const windowBack = (
  <Wide>
    <rect width={720} height={360} fill="#3c4a86" />
    <g fill="#465697">
      {[0, 1, 2, 3, 4, 5].map((row) => [0, 1, 2, 3, 4].map((col) => (
        <rect key={`${row}-${col}`} x={col * 168 - (row % 2) * 84} y={row * 62 + 6} width={156} height={50} rx={6} />
      )))}
    </g>
    <rect x={190} y={16} width={340} height={300} rx={20} fill="#ffcf7d" />
    <circle cx={360} cy={170} r={132} fill="#ffe0a3" />
    <path d="M190 36 Q190 16 210 16 H268 Q262 120 190 176 Z" fill="#e2574c" />
    <path d="M530 36 Q530 16 510 16 H452 Q458 120 530 176 Z" fill="#e2574c" />
  </Wide>
);

const windowFront = (
  <Wide>
    <rect x={184} y={10} width={352} height={306} rx={22} fill="none" stroke="#fff3df" strokeWidth={16} />
    <rect x={160} y={286} width={400} height={38} rx={9} fill="#fff3df" />
    <rect x={160} y={312} width={400} height={12} rx={6} fill="#d9b98f" />
    <g transform="translate(476 262)">
      <path d="M-20 0 H20 L14 28 H-14 Z" fill="#c9663a" />
      <path d="M0 0 V-22" stroke="#3f9a55" strokeWidth={5} strokeLinecap="round" />
      <path d="M0 -8 Q16 -16 18 -4 Q8 2 0 -8 Z" fill="#3f9a55" />
      <circle cx={0} cy={-30} r={12} fill="#ff86b3" />
      <circle cx={0} cy={-30} r={5} fill="#ffd95e" />
    </g>
    <Rain count={58} width={730} height={330} seed={21} />
  </Wide>
);

const joyBack = (
  <Wide>
    <rect width={720} height={360} fill="#ffc531" />
    <Rays x={360} y={196} r={460} color="#ffde6e" />
    <circle cx={360} cy={196} r={150} fill="#fff0ae" />
    <path d="M0 330 Q180 292 360 304 T720 326 V360 H0 Z" fill="#59b86a" />
  </Wide>
);

const joyFront = (
  <Wide>
    <Floats
      items={[
        [HEART_D, 190, 122, 2.5, "#ff5d8f"], [HEART_D, 536, 104, 2.9, "#ff5d8f"], [HEART_D, 156, 236, 1.6, "#ff86b3"], [HEART_D, 584, 222, 1.8, "#ff86b3"],
        [STAR_D, 232, 60, 2.2, "#ffffff"], [STAR_D, 488, 48, 1.8, "#ffffff"], [STAR_D, 214, 190, 1.5, "#ffffff"], [STAR_D, 516, 184, 1.7, "#ffffff"],
        [STAR_D, 92, 90, 2, "#8b6cff"], [STAR_D, 636, 126, 2.1, "#8b6cff"], [HEART_D, 70, 186, 1.5, "#ff5d8f"], [HEART_D, 660, 252, 1.4, "#ff5d8f"],
      ]}
    />
  </Wide>
);

const BACKS: Record<Feeling, ReactElement> = { waiting: waitingBack, teary: tearyBack, crying: cryingBack, window: windowBack, joy: joyBack };
const FRONTS: Record<Feeling, ReactElement> = { waiting: waitingFront, teary: tearyFront, crying: cryingFront, window: windowFront, joy: joyFront };

export const SceneBack = ({ feeling }: { feeling: Feeling }) => BACKS[feeling];
export const SceneFront = ({ feeling }: { feeling: Feeling }) => FRONTS[feeling];
