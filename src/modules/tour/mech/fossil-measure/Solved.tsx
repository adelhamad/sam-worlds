// The solved mat: the ruler lies right and the length is counted in jumps along it. Used by
// the "Almost" sheet and by the opening demo.
import type { CSSProperties } from "react";
import type { FossilMeasurePayload } from "../../../../engine/mech/fossil-measure";
import { Find } from "./finds";
import { Guides, Mat, SandPiles } from "./Mat";
import { Ruler } from "./Ruler";
import { findHeight, noseHeight, solvedLine, solvedScene, type Jump } from "./scene";

const H = 296;
const RULER_H = 86;
const RULER_Y = H - RULER_H - 14;
/** Free band above the ruler for the jumps and their numbers. */
const JUMPS_H = 66;

function Hop({ jump, unit }: { jump: Jump; unit: number }) {
  const [x0, x1] = [jump.from * unit, jump.to * unit];
  const mid = (x0 + x1) / 2;
  const top = RULER_Y - Math.min(38, 16 + (x1 - x0) * 0.4);
  const arc = `M${x0} ${RULER_Y - 5} Q${mid} ${top * 2 - RULER_Y + 5} ${x1} ${RULER_Y - 5}`;
  return (
    <g className="fossil-measure-hop">
      <rect x={x0} y={RULER_Y} width={x1 - x0} height={12} fill="#7bdc4a" />
      <path d={arc} fill="none" stroke="#16123a" strokeWidth="13" strokeLinecap="round" />
      <path d={arc} fill="none" stroke="#a6f07a" strokeWidth="6" strokeLinecap="round" />
      <text className="fossil-measure-count" x={mid} y={top - 7} textAnchor="middle" fontSize="31" fontWeight="900" fill="#fff" stroke="#16123a" strokeWidth="8" strokeLinejoin="round" paintOrder="stroke">{jump.label}</text>
    </g>
  );
}

interface Props {
  payload: FossilMeasurePayload;
  /** How many jumps are done. */
  shown: number;
  /** Shift of the ruler from its right place, in steps (the demo slides it in). */
  shift?: number;
  dragging?: boolean;
  /** Extra props of the mat (drag handlers). */
  mat?: Record<string, unknown>;
}

export function Solved({ payload, shown, shift = 0, dragging = false, mat = {} }: Props) {
  const { unit, ruler, items, jumps } = solvedScene(payload);
  const stacked = payload.mode === "compare";
  const zone = RULER_Y - JUMPS_H - 12;
  const room = stacked ? zone / 2 - 8 : zone;
  return (
    <Mat h={H} label={solvedLine(payload)} {...mat}>
      {items.map((item, i) => {
        const w = item.len * unit;
        const h = findHeight(item, w, room);
        const single = 10 + zone / 2 + (item.kind === "dino" ? 6 : 0);
        const y = stacked ? 12 + room / 2 + i * (room + 14) : single;
        return (
          <g key={i}>
            <Guides x={item.at * unit} w={w} y={item.kind === "dino" ? y + h / 2 - noseHeight(w, h) : y} to={RULER_Y} />
            <g transform={`translate(${item.at * unit} ${y})`}><Find item={item} w={w} h={h} /></g>
          </g>
        );
      })}
      <g className={`fossil-measure-ruler ${dragging ? "is-held" : ""}`} style={{ transform: `translate(${(ruler.at + shift) * unit}px, ${RULER_Y}px)` } as CSSProperties}>
        <Ruler unit={unit} h={RULER_H} from={ruler.from} to={ruler.to} step={ruler.step} mark={payload.unit} />
      </g>
      {payload.mode === "stuck" && <SandPiles h={H} />}
      {jumps.slice(0, shown).map((jump) => <Hop key={jump.from} jump={jump} unit={unit} />)}
    </Mat>
  );
}
