// The dig mat: a box of earth. Everything on it is drawn in units of MAT_W across.
import type { ReactNode, SVGAttributes } from "react";
import { MAT_W } from "./scene";


const STONES = [[38, 0.14, 13], [96, 0.07, 7], [618, 0.1, 15], [572, 0.05, 8], [630, 0.52, 9], [24, 0.6, 8], [330, 0.05, 6]];

interface Props extends SVGAttributes<SVGSVGElement> {
  h: number;
  label: string;
  children: ReactNode;
}

export function Mat({ h, label, children, className = "", ...rest }: Props) {
  return (
    <svg viewBox={`0 0 ${MAT_W} ${h}`} className={`fossil-measure-mat ${className}`} role="img" aria-label={label} {...rest}>
      <rect width={MAT_W} height={h} fill="#b8703f" />
      <path d={`M0 0 H${MAT_W} V${h * 0.3} C540 ${h * 0.44} 440 ${h * 0.2} 300 ${h * 0.32} S90 ${h * 0.42} 0 ${h * 0.3}Z`} fill="#c98250" />
      <path d={`M0 ${h} V${h * 0.8} C120 ${h * 0.68} 240 ${h * 0.92} 380 ${h * 0.8} S600 ${h * 0.74} ${MAT_W} ${h * 0.84} V${h}Z`} fill="#a35f34" />
      {STONES.map(([x, y, r]) => (
        <g key={x}>
          <ellipse cx={x} cy={y * h + 3} rx={r} ry={r * 0.7} fill="#7d4323" />
          <ellipse cx={x} cy={y * h} rx={r} ry={r * 0.7} fill="#dca676" />
        </g>
      ))}
      {children}
    </svg>
  );
}

/** Dotted lines from both ends of a thing to the edge of the ruler. */
export function Guides({ x, w, y, to, colour = "#fff7e6" }: { x: number; w: number; y: number; to: number; colour?: string }) {
  return (
    <g fill="none" strokeLinecap="round">
      {[x, x + w].map((at) => (
        <g key={at}>
          <path d={`M${at} ${y} V${to}`} stroke="#16123a" strokeWidth="8" opacity="0.4" strokeDasharray="1 13" />
          <path d={`M${at} ${y} V${to}`} stroke={colour} strokeWidth="5.5" strokeDasharray="1 13" />
        </g>
      ))}
    </g>
  );
}

/** Sand over both ends of a stuck ruler. */
export function SandPiles({ h }: { h: number }) {
  return (
    <g stroke="#16123a" strokeWidth="5" strokeLinejoin="round">
      <path d={`M-10 ${h + 10} V${h - 34} C14 ${h - 40} 30 ${h - 25} 62 ${h - 22} S150 ${h - 24} 186 ${h + 10}Z`} fill="#e3a868" />
      <path d={`M${MAT_W + 10} ${h + 10} V${h - 34} C${MAT_W - 16} ${h - 40} ${MAT_W - 34} ${h - 24} ${MAT_W - 70} ${h - 22} S${MAT_W - 170} ${h - 24} ${MAT_W - 214} ${h + 10}Z`} fill="#e3a868" />
      <g fill="#f7cf97" stroke="none">
        <ellipse cx="22" cy={h - 22} rx="15" ry="5" /><circle cx="74" cy={h - 11} r="4" /><circle cx="118" cy={h - 9} r="3" />
        <ellipse cx={MAT_W - 24} cy={h - 21} rx="15" ry="5" /><circle cx={MAT_W - 84} cy={h - 11} r="4" /><circle cx={MAT_W - 134} cy={h - 9} r="3" />
      </g>
    </g>
  );
}
