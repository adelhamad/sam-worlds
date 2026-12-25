// One chunky control of the printer's panel: a dial (or a lever) that turns, a
// name with a drawn sign, and a slider thumb over the real numbers.
import type { CSSProperties } from "react";
import { KNOB_LEVELS } from "../../../../engine/print/judge";
import type { KnobId } from "../../../../engine/print/types";
import { FLAT } from "../../../../strings/print/flat";
import { INK } from "../art2d/ink";

const S = FLAT.doctor;
const line = { fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Sign({ id }: { id: KnobId }) {
  switch (id) {
    case "heat": return <path d="M8 3h8v8l-4 5-4-5zM12 19.5v2M6.5 19l-1 1.5M17.5 19l1 1.5" {...line} />;
    case "bed": return <path d="M3 20h18M7 15c-2-3 2-4 0-7M12 15c-2-3 2-4 0-7M17 15c-2-3 2-4 0-7" {...line} />;
    case "gap": return <path d="M8 3h8v4l-4 4-4-4zM3 21h18M12 14v4M10 16.5l2 2 2-2" {...line} />;
    case "speed": return <path d="M4 17a8.5 8.5 0 1 1 16 0M12 15l4-5M8 21h8" {...line} />;
    case "support": return <path d="M4 4h16M8 4v16M16 4v16M8 9l8 5M8 15l8 4M5 20h14" {...line} />;
    default: return <path d="M4 4h16v16H4zM4 12 12 4M4 20 20 4M12 20l8-8M4 12l8 8M4 4l16 16M12 4l8 8" {...line} strokeWidth="1.9" />;
  }
}

/** -1..1 → how far the dial is turned. */
function Dial({ id, turn }: { id: KnobId; turn: number }) {
  if (id === "support") {
    return (
      <svg className="pl-doc-dial" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="4" y="12" width="40" height="24" rx="12" fill={turn > 0 ? "#3d8f2a" : INK.darker} />
        <g className="pl-doc-lever" style={{ transform: `translateX(${turn > 0 ? 16 : 0}px)` }}>
          <circle cx="16" cy="25.5" r="11" fill={INK.metalDeep} /><circle cx="16" cy="23.5" r="11" fill={INK.metal} />
        </g>
      </svg>
    );
  }
  return (
    <svg className="pl-doc-dial" viewBox="0 0 48 48" aria-hidden="true">
      {[-60, 0, 60].map((at) => <path key={at} d="M24 1.5v5" stroke={INK.metalMid} strokeWidth="3" strokeLinecap="round" transform={`rotate(${at} 24 25)`} />)}
      <circle cx="24" cy="28" r="17" fill={INK.hotDeep} />
      <g className="pl-doc-lever" style={{ transform: `rotate(${turn * 60}deg)` }}>
        <circle cx="24" cy="25" r="17" fill={INK.hot} />
        <circle cx="24" cy="25" r="11.5" fill="#ffb769" />
        <path d="M24 11v11" stroke="#5a2c05" strokeWidth="4.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

const turnOf = (id: KnobId, level: number) => (level / (KNOB_LEVELS[id].labels.length - 1)) * 2 - 1;

interface DoctorKnobProps {
  id: KnobId;
  level: number;
  /** The one he turned. */
  changed: boolean;
  disabled: boolean;
  onLevel: (level: number) => void;
}

export function DoctorKnob({ id, level, changed, disabled, onLevel }: DoctorKnobProps) {
  const { labels } = KNOB_LEVELS[id];
  return (
    <div className={`pl-doc-knob ${changed ? "is-changed" : ""}`}>
      <button
        type="button" className="pl-doc-head" disabled={disabled} aria-label={S.next(S.knobs[id])}
        data-testid={`pl-dial-${id}`} onClick={() => onLevel((level + 1) % labels.length)}
      >
        <Dial id={id} turn={turnOf(id, level)} />
        <span>{S.knobs[id]}</span>
        <svg className="pl-doc-sign" viewBox="0 0 24 24" aria-hidden="true"><Sign id={id} /></svg>
      </button>
      <div className="pl-doc-track" style={{ "--n": labels.length, "--at": level } as CSSProperties}>
        <span className="pl-doc-thumb" aria-hidden="true" />
        {labels.map((label, i) => (
          <button
            key={label} type="button" className={i === level ? "is-on" : ""} disabled={disabled} aria-pressed={i === level}
            aria-label={S.set(S.knobs[id], label)} data-testid={`pl-knob-${id}-${i}`} onClick={() => onLevel(i)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** The cure on the teach card: the dial turns from the old number to the new one. */
export function KnobCure({ id, from, to, cured }: { id: KnobId; from: number; to: number; cured: boolean }) {
  const { labels } = KNOB_LEVELS[id];
  return (
    <div className="pl-doc-cure">
      <Dial id={id} turn={turnOf(id, cured ? to : from)} />
      <span>
        {S.knobs[id]}
        <b><em className={cured ? "" : "is-on"}>{labels[from]}</em>
          <svg viewBox="0 0 24 16" width="24" height="16" aria-hidden="true"><path d="M3 8h16M13 2.5 19 8l-6 5.5" {...line} strokeWidth="3" /></svg>
          <em className={cured ? "is-on is-ok" : ""}>{labels[to]}</em></b>
      </span>
    </div>
  );
}
