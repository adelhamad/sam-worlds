// The muddy ground: glossy squares, puddles, ferns, embossed prints. Squares are
// real buttons on top of one drawing.
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { FOSSILTRACKS } from "../../../../strings/mech/fossil-tracks";
import { reducedMotion } from "../../exercises/shared";
import { Footprint } from "./Footprint";
import type { PrintView } from "./prints";

const S = FOSSILTRACKS;
const DROPS = [15, 70, 130, 190, 250, 310];

/** Wet patches: x, y (of the whole ground) and size. */
const WET = [[0.24, 0.2, 4], [0.72, 0.42, 5], [0.3, 0.75, 4.6], [0.86, 0.9, 3.4]];

const center = (sq: number, size: number) => ({ x: (sq % size) * 100 + 50, y: Math.floor(sq / size) * 100 + 50 });

/** The groove a dragging tail leaves between two prints. */
function Groove({ from, to, size }: { from: number; to: number; size: number }) {
  const a = center(from, size);
  const b = center(to, size);
  const at = (t: number) => `${a.x + (b.x - a.x) * t} ${a.y + (b.y - a.y) * t}`;
  const d = `M${at(0.36)} L${at(0.64)}`;
  return <g className="ft-groove"><path d={d} transform="translate(1 4)" className="ft-groove-rim" /><path d={d} /></g>;
}

function Print({ print, size, lit }: { print: PrintView; size: number; lit: boolean }) {
  const { x, y } = center(print.sq, size);
  const mine = print.tone === "mine";
  return (
    <g transform={`translate(${x} ${y})`} className={`ft-print is-${print.tone} ${lit ? "is-lit" : ""}`} style={{ "--step": print.step } as CSSProperties}>
      {(lit || print.tone === "answer") && <rect className="ft-halo" x="-45" y="-45" width="90" height="90" rx="20" />}
      {mine && DROPS.map((turn) => <g key={turn} transform={`rotate(${turn})`}><ellipse className="ft-drop" cx="0" cy="-30" rx="4.5" ry="7" /></g>)}
      <g className="ft-enter"><g className="ft-stamp"><Footprint foot={print.foot} angle={print.angle} side={print.side} /></g></g>
      {print.nth !== undefined && (
        <g className="ft-badge" transform="translate(31 -31)"><circle r="15" /><text y="7" textAnchor="middle">{print.nth}</text></g>
      )}
    </g>
  );
}

const POOL = "M-30 2 C-34 -9 -18 -17 -6 -13 C6 -21 32 -14 30 0 C35 12 14 18 2 13 C-12 20 -30 15 -30 2 Z";

function Puddle({ x, y, r, turn = 0 }: { x: number; y: number; r: number; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${r})`} className="ft-puddle">
      <path d={POOL} className="ft-puddle-edge" transform="scale(1.16 1.24)" />
      <path d={POOL} />
      <path d="M-20 -1 C-16 -8 -8 -8 -3 -8 M6 -11 C10 -12 14 -11 16 -10" className="ft-puddle-shine" />
      <path d="M-6 9 C2 8 10 9 18 5" className="ft-puddle-ripple" />
    </g>
  );
}

function Fern({ corner }: { corner: "tl" | "br" | "bl" }) {
  const frond = "M0 0 C-3 -14 -2 -30 6 -46 C12 -30 11 -12 0 0 Z";
  return (
    <svg className={`ft-fern is-${corner}`} viewBox="-50 -52 100 60" aria-hidden="true">
      {[-64, -34, -4, 26, 56].map((turn, i) => (
        <g key={turn} transform={`rotate(${turn})`}><path d={frond} className={i % 2 ? "is-deep" : ""} /><path d="M1 -6 C0 -18 2 -30 5 -38" className="ft-vein" /></g>
      ))}
    </svg>
  );
}

function Mud({ size }: { size: number }) {
  const full = size * 100;
  return (
    <>
      <defs>
        <linearGradient id="ft-mud" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stopColor="#bd7f50" /><stop offset="0.55" stopColor="#a4683f" /><stop offset="1" stopColor="#8a5331" /></linearGradient>
      </defs>
      <rect width={full} height={full} fill="url(#ft-mud)" />
      {WET.map(([x, y, r]) => <path key={`${x}${y}`} d={POOL} className="ft-wet" transform={`translate(${x * full} ${y * full}) scale(${r})`} />)}
      {Array.from({ length: size * size }, (_, sq) => {
        const { x, y } = center(sq, size);
        const odd = ((sq % size) + Math.floor(sq / size)) % 2 === 1;
        return (
          <g key={sq} transform={`translate(${x - 50} ${y - 50})`}>
            <rect x="4" y="4" width="92" height="92" rx="24" className={`ft-tile ${odd ? "is-odd" : ""}`} />
            <path d={odd ? "M20 24 C22 16 28 13 38 13" : "M24 15 C36 11 52 12 62 13"} className="ft-gloss" />
          </g>
        );
      })}
      <Puddle x={100} y={full - 100} r={0.85} turn={-8} />
      <Puddle x={full - 100} y={200} r={1} />
      <Puddle x={200} y={100} r={0.6} turn={12} />
      <Puddle x={full - 200} y={full - 6} r={1.3} />
    </>
  );
}

export interface TracksBoardProps {
  size: number;
  prints: PrintView[];
  /** Prints of this step glow (walk-through). */
  lit?: number | null;
  /** Tail grooves between following prints. */
  grooves?: [number, number][];
  /** Without it the board is a picture. */
  onSquare?: (sq: number) => void;
  disabled?: boolean;
  /** Bump to shake the ground. */
  shake?: number;
  className?: string;
  children?: ReactNode;
}

const SHAKE: Keyframe[] = [
  { transform: "translate(0, 0)" }, { transform: "translate(0, 4px)" }, { transform: "translate(-2px, -2px)" }, { transform: "translate(1px, 1px)" }, { transform: "translate(0, 0)" },
];

export function TracksBoard({ size, prints, lit = null, grooves = [], onSquare, disabled, shake = 0, className = "", children }: TracksBoardProps) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (shake > 0 && !reducedMotion()) box.current?.animate(SHAKE, { duration: 260, delay: 90, easing: "ease-out" });
  }, [shake]);
  const on = new Map(prints.map((print) => [print.sq, print]));
  const label = (sq: number) => {
    const place = S.square(Math.floor(sq / size) + 1, (sq % size) + 1);
    const print = on.get(sq);
    if (!print) return place;
    return `${place}, ${print.nth !== undefined ? S.mine(print.nth) : S.printOn(print.foot)}`;
  };
  return (
    <div ref={box} className={`fossil-tracks-board ${className}`} style={{ "--n": size } as CSSProperties} role="group" aria-label={S.board}>
      <Fern corner="tl" /><Fern corner="br" /><Fern corner="bl" />
      <div className="ft-ground">
        <svg viewBox={`0 0 ${size * 100} ${size * 100}`} aria-hidden="true">
          <Mud size={size} />
          {grooves.map(([from, to]) => <Groove key={`${from}-${to}`} from={from} to={to} size={size} />)}
          {prints.map((print) => <Print key={print.id} print={print} size={size} lit={lit === print.step && (print.tone === "mud" || print.tone === "answer")} />)}
        </svg>
        {onSquare && (
          <div className="ft-squares">
            {Array.from({ length: size * size }, (_, sq) => (
              <button key={sq} type="button" data-testid={`fossil-tracks-sq-${sq}`} aria-label={label(sq)} aria-disabled={disabled} onClick={() => onSquare(sq)} />
            ))}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
