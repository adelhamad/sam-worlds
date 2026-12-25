// The squared paper of `spin`: one row per layer, from the dashed middle line
// out to the edge he sets. Grab an edge and slide it, tap a square, or use the
// two arrows of the row.
import { useRef } from "react";
import { DESIGN } from "../../../../strings/print/design";

const S = DESIGN.spin;

interface SpinGraphProps {
  /** Bottom first. */
  rows: number[];
  maxR: number;
  /** The outline to match, if it may be seen. */
  goal?: number[];
  disabled: boolean;
  onRow: (row: number, r: number) => void;
}

const Arrow = ({ out }: { out: boolean }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
    <path d={out ? "M4 12h13M12 6l6 6-6 6" : "M20 12H7M12 6l-6 6 6 6"} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** The edge as steps, in squares, y down. */
function edgePath(rows: number[]): string {
  const n = rows.length;
  return rows.map((r, i) => `${i ? "L" : "M"}${r} ${n - i}V${n - i - 1}`).join("");
}

export function SpinGraph({ rows, maxR, goal, disabled, onRow }: SpinGraphProps) {
  const grab = useRef<{ row: number; pointer: number; offset: number } | null>(null);
  const n = rows.length;
  const squares = (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return ((e.clientX - box.left) / box.width) * (maxR + 0.5);
  };
  const set = (row: number, r: number) => {
    const next = Math.min(maxR, Math.max(1, r));
    if (next !== rows[row]) onRow(row, next);
  };
  const down = (e: React.PointerEvent<HTMLElement>, row: number) => {
    if (disabled || grab.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const x = squares(e);
    // On the edge itself: hold it. Anywhere else: the edge jumps to that square.
    const r = Math.abs(x - rows[row]) < 0.55 ? rows[row] : Math.min(maxR, Math.max(1, Math.ceil(x)));
    grab.current = { row, pointer: e.pointerId, offset: x - r };
    set(row, r);
  };
  const move = (e: React.PointerEvent<HTMLElement>) => {
    const held = grab.current;
    if (!disabled && held?.pointer === e.pointerId) set(held.row, Math.round(squares(e) - held.offset));
  };
  const up = (e: React.PointerEvent) => {
    if (grab.current?.pointer === e.pointerId) grab.current = null;
  };
  return (
    <div className="pl-spin-graph" style={{ "--n": n, "--r": maxR + 0.5 } as React.CSSProperties}>
      <div className="pl-spin-paper" aria-hidden="true">
        <div className="pl-spin-half">{rows.map((r, i) => <span key={i} style={{ top: `${((n - 1 - i) / n) * 100}%`, width: `${(r / (maxR + 0.5)) * 100}%` }} />)}</div>
        <svg viewBox={`0 0 ${maxR + 0.5} ${n}`} preserveAspectRatio="none">
          {goal && <path className="pl-spin-goal" d={edgePath(goal)} />}
        </svg>
      </div>
      {rows.map((r, i) => (
        <div key={i} className="pl-spin-row" style={{ gridRow: n - i }}>
          <button type="button" className="pl-spin-step" disabled={disabled || r <= 1} data-testid={`pl-row-${i}-down`} aria-label={`${S.thinner(i + 1)}. ${S.row(i + 1, r)}`} onClick={() => set(i, r - 1)}><Arrow out={false} /></button>
          <div className="pl-spin-track" data-testid={`pl-row-${i}`} onPointerDown={(e) => down(e, i)} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <span className="pl-spin-grip" style={{ left: `${(r / (maxR + 0.5)) * 100}%` }} />
          </div>
          <button type="button" className="pl-spin-step" disabled={disabled || r >= maxR} data-testid={`pl-row-${i}-up`} aria-label={`${S.wider(i + 1)}. ${S.row(i + 1, r)}`} onClick={() => set(i, r + 1)}><Arrow out /></button>
        </div>
      ))}
    </div>
  );
}

const U = 10;
/** Teach: the whole outline, the drawn half strong and its spun half pale; `lit` = one row. */
export function SpinPicture({ rows, maxR, lit, colour }: { rows: number[]; maxR: number; lit: number; colour: string }) {
  const n = rows.length;
  const [half, tall] = [(maxR + 0.4) * U, n * U];
  return (
    <svg className="pl-spin-picture" viewBox={`${-half} -3 ${half * 2} ${tall + 6}`} aria-hidden="true">
      {rows.map((r, i) => (
        <g key={i} opacity={i === lit ? 1 : 0.72}>
          <rect x={-r * U} y={(n - 1 - i) * U} width={r * U} height={U} fill={colour} opacity="0.45" />
          <rect x="0" y={(n - 1 - i) * U} width={r * U} height={U} fill={colour} />
        </g>
      ))}
      {Array.from({ length: maxR * 2 + 1 }, (_, i) => i - maxR).map((x) => <path key={x} d={`M${x * U} 0V${tall}`} className={x ? "pl-spin-thin" : "pl-spin-mid"} />)}
      {rows.map((_, i) => <path key={i} d={`M${-maxR * U} ${i * U}H${maxR * U}`} className="pl-spin-thin" />)}
      <rect className="pl-spin-lit" x="0" y={(n - 1 - lit) * U} width={rows[lit] * U} height={U} />
    </svg>
  );
}
