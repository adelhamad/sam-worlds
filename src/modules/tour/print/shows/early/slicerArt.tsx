// Drawings of the film "slicer": the flat slice at a height, the program's
// screen, and the long list of moves.
import type { ReactNode } from "react";
import type { Solid } from "../../../../../engine/print/types";
import { radiusAt } from "../kit/solids";

/** A round wall piece seen from above. */
function arcPath(inner: number, outer: number, from: number, to: number): string {
  const p = (r: number, deg: number) => `${(r * Math.cos((deg * Math.PI) / 180)).toFixed(2)} ${(-r * Math.sin((deg * Math.PI) / 180)).toFixed(2)}`;
  const big = to - from > 180 ? 1 : 0;
  return `M${p(outer, from)}A${outer} ${outer} 0 ${big} 0 ${p(outer, to)}L${p(inner, to)}A${inner} ${inner} 0 ${big} 1 ${p(inner, from)}z`;
}

/** The slice of a spun model at height z, from above, drawn as rings of plastic line. `best` = dashed ring to beat. */
export function SliceFace({ solids, z, best = 0, violet = false }: { solids: Solid[]; z: number; best?: number; violet?: boolean }) {
  const r = radiusAt(solids, z);
  const arcs = solids.flatMap((s) => (s.kind === "arc" && z > s.z && z < s.z + s.tall ? [s] : []));
  const rings = Array.from({ length: Math.max(0, Math.floor(r / 1.6)) }, (_, i) => r - 0.8 - i * 1.6);
  return (
    <svg className="pl-slice-face" viewBox="-17 -17 34 34" aria-hidden="true">
      <path d="M-17 0H17M0-17V17M-17-8.5H17M-17 8.5H17M-8.5-17V17M8.5-17V17" stroke="#2c4a86" strokeWidth="0.3" />
      {r > 0 && <circle r={r} fill={violet ? "#d0c4ff" : "#ffb39e"} />}
      {rings.map((ring) => <circle key={ring.toFixed(2)} r={ring} fill="none" stroke={violet ? "#8b6cff" : "#ff7a59"} strokeWidth="1.15" />)}
      {arcs.map((s) => <path key={s.from} d={arcPath(s.inner, s.outer, s.from, s.to)} fill="#ff7a59" stroke="#c94d30" strokeWidth="0.5" strokeLinejoin="round" />)}
      {best > 0 && <circle r={best} fill="none" stroke="#ffd166" strokeWidth="0.7" strokeDasharray="1.8 1.4" />}
    </svg>
  );
}

/** The printer's screen with a face: it does not understand a rook, but it does understand a slice. */
export function SlicerScreen({ says, children }: { says: "ask" | "yes"; children?: ReactNode }) {
  return (
    <div className={`pl-screen is-${says}`}>
      <div className="pl-screen-in">
        {says === "ask"
          ? <svg viewBox="0 0 100 78" aria-hidden="true"><circle cx="30" cy="32" r="6" /><circle cx="70" cy="32" r="6" /><path d="M36 60c8-8 20-8 28 0" /><path d="M43 14c0-13 17-12 16-1-1 7-8 6-8 12" className="is-q" /></svg>
          : children}
      </div>
      {says === "yes" && <svg className="pl-screen-tick" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#7bdc4a" /><path d="M10 21l7 7 13-15" fill="none" stroke="#0d2b05" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></svg>}
      <i />
    </div>
  );
}

/** Moves like the ones a slicer writes; the same list each time. */
const MOVES = Array.from({ length: 36 }, (_, i) => {
  const a = i * 0.7;
  return `X${(110 + 13 * Math.cos(a)).toFixed(1)}  Y${(110 + 13 * Math.sin(a)).toFixed(1)}`;
});

export function MoveList({ still, label }: { still: boolean; label: string }) {
  return (
    <div className={`pl-moves ${still ? "is-still" : ""}`} aria-hidden="true">
      <b>{label}</b>
      <div><ol>{[...MOVES, ...MOVES].map((move, i) => <li key={i}>{move}</li>)}</ol></div>
    </div>
  );
}
