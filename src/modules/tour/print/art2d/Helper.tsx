// The AI helper: a small floating robot with a screen for a face. It is quick,
// kind and very sure of itself — and it only knows the words it is told. Used
// by the puzzles `ask` and `fix` and by the shows of the unit "Ask the AI".
import { useId, type ReactNode } from "react";
import "./helper.css";

export type HelperMood =
  | "idle" // floats and blinks
  | "listen" // a hand behind the ear, looking up
  | "think" // dots run over its face
  | "build" // busy with its pen, looking down
  | "proud" // ta-da!
  | "puzzled" // a word is missing
  | "happy"; // hops

interface HelperProps {
  mood?: HelperMood;
  /** Width in px, or any CSS length; it is as tall as it is wide. */
  size?: number | string;
  className?: string;
  /** What it is, for screen readers; without it the drawing is decoration. */
  label?: string;
}

const LIGHT = "#a8f7c9";
type Spot = readonly [number, number, number?];
/** Where the two hands float: x, y, turn. */
const HANDS: Record<HelperMood, readonly [Spot, Spot]> = {
  idle: [[21, 88], [99, 88]],
  listen: [[24, 90], [106, 48, -20]],
  think: [[22, 92], [76, 84, 10]],
  build: [[42, 100], [82, 101]],
  proud: [[10, 74, -20], [110, 74, 20]],
  puzzled: [[18, 78, -10], [102, 78, 10]],
  happy: [[14, 56, -14], [106, 56, 14]],
};

const Pill = ({ x, y, tall = 17 }: { x: number; y: number; tall?: number }) => (
  <rect x={x - 5} y={y - tall / 2} width="10" height={tall} rx="5" fill={LIGHT} />
);
const line = { fill: "none", stroke: LIGHT, strokeWidth: 4.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const FACES: Record<HelperMood, () => ReactNode> = {
  idle: () => <><g className="pl-helper-blink"><Pill x={47} y={43} /><Pill x={73} y={43} /></g><path d="M53 57q7 6 14 0" {...line} /></>,
  listen: () => <><g className="pl-helper-blink"><Pill x={50} y={39} /><Pill x={76} y={39} /></g><path d="M59 57q5 4 10 0" {...line} /></>,
  think: () => <>{[44, 60, 76].map((x, i) => <circle key={x} className="pl-helper-dot" style={{ animationDelay: `${i * 0.16}s` }} cx={x} cy="47" r="5" fill={LIGHT} />)}</>,
  build: () => <><g className="pl-helper-blink"><Pill x={48} y={50} tall={13} /><Pill x={72} y={50} tall={13} /></g><path d="M56 61h8" {...line} /></>,
  proud: () => <><path d="M41 45q6-9 12 0M67 45q6-9 12 0" {...line} /><path d="M50 53h20q-2 10-10 10t-10-10z" fill={LIGHT} /></>,
  puzzled: () => <><Pill x={47} y={44} tall={12} /><Pill x={73} y={41} tall={20} /><path d="M52 59q4-5 8 0t8 0" {...line} /></>,
  happy: () => <><path d="M41 45q6-9 12 0M67 45q6-9 12 0" {...line} /><path d="M51 54q9 9 18 0" {...line} /></>,
};

function Hand({ at, side, pen }: { at: Spot; side: "l" | "r"; pen: boolean }) {
  const [x, y, turn = 0] = at;
  return (
    <g className="pl-helper-place" style={{ transform: `translate(${x}px, ${y}px) rotate(${turn}deg)` }}>
      <g className={`pl-helper-hand is-${side}`}>
        {pen && <path d="M-3-17h7v22l-3.5 8-3.5-8z" fill="#ff9f43" stroke="#b9661a" strokeWidth="1.5" strokeLinejoin="round" />}
        <circle r="9" fill="#cfd6ee" cy="1.5" />
        <circle r="9" fill="#fff8ea" />
        <path d={side === "l" ? "M5-6q5 2 3 7" : "M-5-6q-5 2-3 7"} fill="none" stroke="#cfd6ee" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </g>
  );
}

export function Helper({ mood = "idle", size = 96, className = "", label }: HelperProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [left, right] = HANDS[mood];
  return (
    <svg
      className={`pl-helper is-${mood} ${className}`.trim()} viewBox="0 0 120 124" style={{ width: size, height: size }}
      role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}
    >
      <defs>
        <linearGradient id={`hb${uid}`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#fffaf0" /><stop offset="0.6" stopColor="#f3e9d6" /><stop offset="1" stopColor="#d9cdb8" />
        </linearGradient>
        <linearGradient id={`hs${uid}`} x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0" stopColor="#24346a" /><stop offset="1" stopColor="#121b40" />
        </linearGradient>
      </defs>
      <ellipse className="pl-helper-shade" cx="60" cy="118" rx="24" ry="4.5" fill="#040a1c" opacity="0.45" />
      <g className="pl-helper-float">
        {/* body: a little bell with a light that shows it is busy */}
        <path d="M40 78h40l-5 22q-2 9-15 9t-15-9z" fill={`url(#hb${uid})`} />
        <path d="M43.5 94h33l-1.5 6q-2 9-15 9t-15-9z" fill="#5fd68b" />
        <circle cx="60" cy="86.5" r="5.5" fill="#e2d6c0" /><circle className="pl-helper-light" cx="60" cy="86.5" r="3.8" fill="#ffc34d" />
        <g className="pl-helper-head">
          {/* a tuft of little blocks: it likes to build */}
          <path d="M52 15v-6h8V3h8v12z" fill="#5fd68b" stroke="#36a868" strokeWidth="2" strokeLinejoin="round" />
          <rect x="11" y="34" width="14" height="25" rx="7" fill="#5fd68b" /><rect x="95" y="34" width="14" height="25" rx="7" fill="#36a868" />
          <rect x="18" y="12" width="84" height="68" rx="29" fill={`url(#hb${uid})`} />
          <path d="M31 27q7-9 19-10" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <rect x="28" y="25" width="64" height="44" rx="19" fill={`url(#hs${uid})`} />
          {FACES[mood]()}
          <circle cx="35.5" cy="57" r="3.6" fill="#ff8fb1" opacity="0.75" /><circle cx="84.5" cy="57" r="3.6" fill="#ff8fb1" opacity="0.75" />
        </g>
        <Hand at={left} side="l" pen={false} />
        <Hand at={right} side="r" pen={mood === "build"} />
      </g>
      {mood === "puzzled" && <QuestionMark x={106} y={20} />}
    </svg>
  );
}

/** A drawn question mark in a gold drop. */
function QuestionMark({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="pl-helper-ask">
        <circle r="13" fill="#ffd166" /><path d="M-4.5-3a4.5 4.5 0 1 1 6.5 4q-2 1-2 3" fill="none" stroke="#3b2a08" strokeWidth="3.6" strokeLinecap="round" />
        <circle cy="8" r="2.2" fill="#3b2a08" />
      </g>
    </g>
  );
}
