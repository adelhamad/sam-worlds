// "Hold to skip": a small quiet control that needs a three-second press while
// a ring fills — a tap only shows how it works. Works with a held key too.
import { useEffect, useRef, useState } from "react";
import { unlockAudio } from "../../../engine/feedback/audio";
import { SHOW } from "../../../strings/show";

export const HOLD_MS = 3000;

export function HoldSkip({ onHeld, disabled }: { onHeld: () => void; disabled: boolean }) {
  const [holding, setHolding] = useState(false);
  const [taps, setTaps] = useState(0);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const press = () => {
    if (disabled || holding) return;
    unlockAudio();
    setHolding(true);
    timer.current = window.setTimeout(() => {
      setHolding(false);
      onHeld();
    }, HOLD_MS);
  };
  const release = () => {
    if (!holding) return;
    window.clearTimeout(timer.current);
    setHolding(false);
    setTaps((n) => n + 1);
  };
  const isKey = (key: string) => key === " " || key === "Enter";

  return (
    <button
      type="button" className={`sh-skip sh-hold ${holding ? "is-holding" : ""}`} disabled={disabled} data-testid="show-skip"
      onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); press(); }}
      onPointerUp={release} onPointerCancel={release} onBlur={release} onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => { if (isKey(event.key)) { event.preventDefault(); if (!event.repeat) press(); } }}
      onKeyUp={(event) => { if (isKey(event.key)) release(); }}
    >
      <svg className="sh-ring" viewBox="0 0 28 28" width="26" height="26" aria-hidden="true">
        <circle className="sh-ring-bed" cx="14" cy="14" r="11" />
        <circle className="sh-ring-fill" cx="14" cy="14" r="11" pathLength="100" style={{ transitionDuration: holding ? `${HOLD_MS}ms` : "250ms" }} />
        <path d="M10.5 9.5v9l5-4.5zM17 9.5v9" fill="currentColor" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <span key={taps} className={taps > 0 ? "is-hint" : ""}>{SHOW.holdSkip}</span>
    </button>
  );
}
