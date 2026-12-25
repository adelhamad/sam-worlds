// The payoff: the plate tips over so the layer is seen from the side, the fresh
// layer lifts, slides onto the ones before it, and the thing has grown.
import type { CSSProperties } from "react";
import type { PathPayload } from "../../../../engine/print/types";
import { INK, type Plastic } from "../art2d/ink";
import { beadPoints, linePath } from "./pathLine";

const UNDER = 5;

function Layer({ payload, line, colours, className, nth }: { payload: PathPayload; line: number[]; colours: [string, string]; className: string; nth: number }) {
  const { w, h } = payload;
  const d = linePath(beadPoints(line, w));
  const round = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg className={`pl-path-sheet ${className}`} viewBox={`0 0 ${w * 100} ${h * 100}`} style={{ "--nth": nth } as CSSProperties} aria-hidden="true">
      <path d={d} {...round} stroke={colours[0]} strokeWidth="97" />
      <path d={d} {...round} stroke={colours[1]} strokeWidth="80" />
    </svg>
  );
}

export function PathStack({ payload, line, plastic }: { payload: PathPayload; line: number[]; plastic: Plastic }) {
  const [colour, deep, shine] = plastic;
  return (
    <div className="pl-path-board pl-path-scene">
      <div className="pl-path-tilt">
        <div className="pl-path-floor" style={{ background: INK.plate }} />
        {Array.from({ length: UNDER * 2 }, (_, i) => (
          <Layer key={i} payload={payload} line={line} className="is-under" nth={i} colours={[deep, i % 2 ? colour : deep]} />
        ))}
        <Layer payload={payload} line={line} className="is-top" nth={UNDER * 2} colours={[deep, colour]} />
        <Layer payload={payload} line={line} className="is-top is-shine" nth={UNDER * 2 + 1} colours={[colour, shine]} />
      </div>
    </div>
  );
}
