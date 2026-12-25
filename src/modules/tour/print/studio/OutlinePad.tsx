// "Draw your own": he paints the side of the piece with a finger, row by row;
// the other half follows like a mirror, and the 3D view spins it at once.
import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import { designSolids, OWN_ROWS, OWN_STEPS, type StudioDesign } from "../../../../engine/print/design";
import { unlockAudio } from "../../../../engine/feedback/audio";
import { tourSfx } from "../../../../engine/feedback/tourSfx";
import { STUDIO } from "../../../../strings/print/studio";
import { PLASTIC } from "../three/api";

/** The paper; the piece on it keeps its true proportions. */
const HALF = 43;
const PAPER = 108;
const EDGE = 5;
/** Never thinner than this: there is always something to print. */
const LEAST = 1;

export function OutlinePad({ design, rows, onChange }: { design: StudioDesign; rows: number[]; onChange: (rows: number[]) => void }) {
  const pad = useRef<SVGSVGElement>(null);
  const last = useRef<{ spot: number; value: number } | null>(null);
  const scale = Math.min(PAPER / design.tall, (HALF - EDGE) / (design.foot / 2));
  const wide = (design.foot / 2) * scale;
  const row = (design.tall * scale) / OWN_ROWS;
  const x = (value: number) => (value / OWN_STEPS) * wide;
  const up = (i: number) => PAPER - i * row;

  const paint = (event: PointerEvent) => {
    const box = pad.current?.getScreenCTM();
    if (!box) return;
    const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(box.inverse());
    const spot = Math.min(OWN_ROWS - 1, Math.max(0, Math.floor((PAPER - at.y) / row)));
    const value = Math.min(OWN_STEPS, Math.max(LEAST, Math.round((Math.abs(at.x) / wide) * OWN_STEPS)));
    const from = last.current ?? { spot, value };
    last.current = { spot, value };
    // A quick finger skips rows: fill in the ones between.
    const next = [...rows];
    const steps = Math.abs(spot - from.spot);
    for (let i = 0; i <= steps; i++) {
      const t = steps ? i / steps : 1;
      next[from.spot + Math.sign(spot - from.spot) * i] = Math.round(from.value + (value - from.value) * t);
    }
    if (next.some((v, i) => v !== rows[i])) onChange(next);
  };

  const keys = (at: number) => (event: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!by) return;
    event.preventDefault();
    onChange(rows.map((v, i) => (i === at ? Math.min(OWN_STEPS, Math.max(LEAST, v + by)) : v)));
  };

  const [spun] = designSolids(design);
  const line = spun.kind === "spin" ? spun.profile.map(([r, z]) => [r * scale, PAPER - z * scale]) : [];
  const outline = [...line, ...line.map(([a, b]) => [-a, b]).reverse()].map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join("L");
  return (
    <svg
      ref={pad} className="pl-st-pad" viewBox={`${-HALF} -2 ${HALF * 2} ${PAPER + 5}`} data-testid="outline-pad"
      onPointerDown={(event) => { unlockAudio(); tourSfx.lift(); last.current = null; event.currentTarget.setPointerCapture(event.pointerId); paint(event); }}
      onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) paint(event); }}
      onPointerUp={() => { last.current = null; tourSfx.place(); }}
    >
      <rect x={-HALF} y="-2" width={HALF * 2} height={PAPER + 5} rx="6" className="pl-st-pad-paper" />
      {rows.map((_, i) => <path key={i} d={`M${-HALF + 4} ${up(i + 1)}H${HALF - 4}`} className="pl-st-pad-line" />)}
      <path d={`M${-HALF + 4} ${PAPER}H${HALF - 4}`} className="pl-st-pad-bed" />
      <path d={`M${outline}Z`} fill={PLASTIC[design.color]} stroke="#070d24" strokeWidth="1.6" strokeLinejoin="round" />
      <path d={`M0 ${up(OWN_ROWS)}V${PAPER}`} className="pl-st-pad-axis" />
      {rows.map((value, i) => (
        <g
          key={i} role="slider" tabIndex={0} aria-label={STUDIO.design.ownRow(i + 1)} aria-valuemin={LEAST} aria-valuemax={OWN_STEPS} aria-valuenow={value} onKeyDown={keys(i)}
          className="pl-st-pad-knob"
        >
          <circle cx={x(value)} cy={up(i + 0.5)} r="2.7" />
          <circle cx={-x(value)} cy={up(i + 0.5)} r="1.5" className="is-mirror" />
        </g>
      ))}
    </svg>
  );
}
