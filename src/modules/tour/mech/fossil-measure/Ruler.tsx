// The wooden ruler (or the scale of metres), drawn with its first line at x = 0.
import { memo } from "react";

const INK = "#16123a";
/** Wood left and right of the first and the last line. */
export const RULER_PAD = 24;

export interface RulerProps {
  /** Width of one step, and the height of the wood. */
  unit: number;
  h: number;
  from: number;
  to: number;
  /** A number is printed every `step` lines. */
  step: number;
  mark: string;
  /** Lines on the lower edge too (things lie on both sides). */
  both?: boolean;
}

function body(w: number, h: number, broken: boolean): string {
  const right = `H${w - 12} Q${w} 0 ${w} 12 V${h - 12} Q${w} ${h} ${w - 12} ${h}`;
  return broken
    ? `M0 0 ${right} H-4 L5 ${h * 0.78} L-9 ${h * 0.56} L4 ${h * 0.34} L-7 ${h * 0.18}Z`
    : `M12 0 ${right} H12 Q0 ${h} 0 ${h - 12} V12 Q0 0 12 0Z`;
}

export const Ruler = memo(function Ruler({ unit, h, from, to, step, mark, both = false }: RulerProps) {
  const lines = Array.from({ length: to - from + 1 }, (_, i) => i);
  const w = (to - from) * unit + RULER_PAD * 2;
  const long = h * (both ? 0.24 : 0.34);
  const size = step * unit < 56 && step > 1 ? 31 : 36;
  const middle = both ? h * 0.5 : h * 0.64;
  const shape = body(w, h, from > 0);
  return (
    <g>
      <g transform={`translate(${-RULER_PAD} 0)`}>
        <path d={shape} transform="translate(2 12)" fill="#3a1c10" opacity="0.38" />
        <path d={shape} transform="translate(0 5)" fill="#b5732b" stroke={INK} strokeWidth="7" strokeLinejoin="round" />
        <path d={shape} fill="#ffd07a" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
        <g fill="none" stroke="#e5a548" strokeWidth="3" strokeLinecap="round" opacity="0.65">
          <path d={`M20 ${h * 0.8} C${w * 0.2} ${h * 0.72} ${w * 0.3} ${h * 0.94} ${w * 0.52} ${h * 0.84} S${w * 0.86} ${h * 0.78} ${w - 20} ${h * 0.86}`} />
          <path d={`M20 ${h * 0.42} C${w * 0.3} ${h * 0.5} ${w * 0.45} ${h * 0.36} ${w * 0.66} ${h * 0.44} S${w * 0.9} ${h * 0.5} ${w - 20} ${h * 0.4}`} />
        </g>
        <path d={`M16 7 H${w - 16}`} stroke="#fff0c4" strokeWidth="5" strokeLinecap="round" />
      </g>
      <g stroke={INK} strokeLinecap="round">
        {lines.map((i) => {
          const big = (from + i) % step === 0;
          const zero = from + i === 0;
          const reach = big ? long : long * 0.62;
          const look = { stroke: zero ? "#d92f3a" : INK, strokeWidth: (big ? 6 : 4) + (zero ? 2 : 0) };
          return (
            <g key={i} {...look}>
              <path d={`M${i * unit} 3 V${reach}`} />
              {both && <path d={`M${i * unit} ${h - 3} V${h - reach}`} />}
            </g>
          );
        })}
      </g>
      <g textAnchor="middle" fontWeight="900" fontSize={size} fill={INK}>
        {lines.filter((i) => (from + i) % step === 0).map((i) => (
          <text key={i} x={i * unit} y={middle + size * 0.36} letterSpacing={from + i > 9 ? -1.5 : 0} fill={from + i === 0 ? "#d92f3a" : INK}>{from + i}</text>
        ))}
      </g>
      {!both && <text x={(step * unit) / 2} y={h - 9} textAnchor="middle" fontWeight="900" fontSize="20" fill="#8a5419">{mark}</text>}
    </g>
  );
});
