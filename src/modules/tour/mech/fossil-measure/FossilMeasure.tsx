// fossil-measure — a find on the dig mat, a ruler to drag along it, a pad to type the length.
// Draft = the typed digits. Nothing on the mat tells whether the reading is right.
import { useState, useSyncExternalStore, type CSSProperties } from "react";
import { fossilSfx } from "../../../../engine/feedback/fossilSfx";
import type { FossilMeasurePayload } from "../../../../engine/mech/fossil-measure";
import { stopsOf } from "../../../../engine/mech/fossil-measure/ruler";
import { FOSSILMEASURE } from "../../../../strings/mech/fossil-measure";
import { useDraft } from "../../exercises/shared";
import type { MechExerciseProps } from "../contract";
import { Find } from "./finds";
import { Guides, Mat, SandPiles } from "./Mat";
import { NumberControls } from "./Pad";
import { Ruler } from "./Ruler";
import { findHeight, MAT_W, noseHeight } from "./scene";
import { useRuler } from "./useRuler";
import "./fossil-measure.css";

export { FossilMeasureDemo } from "./FossilMeasureDemo";
export { FossilMeasureTeach } from "./FossilMeasureTeach";

/** A phone on its side: the mat is lower, more so when the keys need two rows (same queries as the CSS). */
const LYING = "(max-height: 520px) and (min-width: 600px)";
const LYING_WIDE = "(max-height: 520px) and (min-width: 836px)";
function useMedia(query: string): boolean {
  return useSyncExternalStore((onChange) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, () => window.matchMedia(query).matches, () => false);
}

const GUIDES = { red: "#ffb3a8", blue: "#b9d2ff" };

function Arrow({ dir, disabled, onStep }: { dir: 1 | -1; disabled: boolean; onStep: (dir: 1 | -1) => void }) {
  return (
    <button
      type="button" className="tbtn fossil-measure-arrow" disabled={disabled} onClick={() => onStep(dir)}
      aria-label={dir < 0 ? FOSSILMEASURE.left : FOSSILMEASURE.right} data-testid={`fossil-measure-${dir < 0 ? "left" : "right"}`}
    >
      <svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">
        <path d={dir < 0 ? "M11 4 L3.5 12 L11 20 V15.5 H20.5 V8.5 H11Z" : "M13 4 L20.5 12 L13 20 V15.5 H3.5 V8.5 H13Z"} fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

export function FossilMeasureExercise({ payload, disabled, onDraft }: MechExerciseProps<FossilMeasurePayload>) {
  const [typed, setTyped] = useState("");
  const [tugs, setTugs] = useState(0);
  useDraft(onDraft, typed === "" ? null : typed);
  const { items, ruler, span, mode } = payload;
  const { at, dragging, touched, step, handlers } = useRuler({ start: ruler.at, stops: stopsOf(payload), span, disabled: disabled || ruler.stuck });
  const short = useMedia(LYING);
  const wide = useMedia(LYING_WIDE);

  const unit = MAT_W / span;
  const both = items.some((item) => item.row === "bottom");
  const low = wide ? 250 : 190;
  const h = short ? low : 320;
  const rulerH = short ? 72 : 92;
  const foot = short ? 12 : 16;
  const rulerY = both ? (h - rulerH) / 2 : h - rulerH - foot;
  const room = Math.min(rulerY - (short ? 18 : 26), 190);
  const centre = (row: "top" | "bottom") => (row === "top" ? (rulerY - 4) / 2 : (h + rulerY + rulerH + 6) / 2);
  const idle = ruler.stuck || touched ? "" : "fossil-measure-idle";
  const tug = () => {
    if (disabled) return;
    fossilSfx.misfit();
    setTugs((n) => n + 1);
  };

  return (
    <div className={`fossil-measure-play ${ruler.stuck ? "is-stuck" : ""}`} data-testid="fossil-measure">
      <Mat h={h} label={FOSSILMEASURE.mat} className={ruler.stuck ? "" : "is-drag"} data-testid="fossil-measure-mat" data-at={at} {...(ruler.stuck ? { onClick: tug } : handlers)}>
        {items.map((item, i) => {
          const w = item.len * unit;
          const y = item.kind === "dino" ? rulerY - 14 - room / 2 : centre(item.row);
          const from = item.kind === "dino" ? rulerY - 14 - noseHeight(w, room) : y;
          return (
            <g key={i}>
              <Guides x={item.at * unit} w={w} y={from} to={item.row === "top" ? rulerY - 4 : rulerY + rulerH + 6} colour={item.tone && GUIDES[item.tone]} />
              <g transform={`translate(${item.at * unit} ${y})`}>
                <g className="fossil-measure-find" style={{ "--i": i } as CSSProperties}><Find item={item} w={w} h={findHeight(item, w, room)} /></g>
              </g>
            </g>
          );
        })}
        <g className={`fossil-measure-ruler ${dragging ? "is-held" : ""}`} style={{ transform: `translate(${at * unit}px, ${rulerY}px)` }}>
          <g key={tugs} className={tugs > 0 ? "fossil-measure-tug" : idle}>
            <Ruler unit={unit} h={rulerH} from={ruler.from} to={ruler.to} step={ruler.step} mark={payload.unit} both={both} />
          </g>
        </g>
        {ruler.stuck && mode === "stuck" && <SandPiles h={h} />}
      </Mat>
      <div className="fossil-measure-move">
        {ruler.stuck
          ? <span className="fossil-measure-note">{mode === "dino" ? FOSSILMEASURE.scale : FOSSILMEASURE.stuck}</span>
          : <><Arrow dir={-1} disabled={disabled} onStep={step} /><Arrow dir={1} disabled={disabled} onStep={step} /></>}
      </div>
      <NumberControls typed={typed} unit={payload.unit} disabled={disabled} onType={setTyped} />
    </div>
  );
}
