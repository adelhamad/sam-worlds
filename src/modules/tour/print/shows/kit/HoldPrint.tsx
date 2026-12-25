// "Press and hold to print!" — the print grows while a finger is down, rests
// when it lifts, and goes on from there. The whole picture is the button; the
// big round one only shows where a finger likes to be.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { PrintViewHandle } from "../../three/api";
import { flatSound } from "../../art2d/flatSound";

export interface HoldPrintProps {
  view: PrintViewHandle | null;
  /** Heights (mm) at the start and the end, and how long all of it takes. */
  from?: number;
  to: number;
  ms: number;
  label: string;
  onGrow?: (part: number) => void;
  onDone: () => void;
  /** What holding does. Default: printTo from `from` to `to`. `run` starts at `part`, `rest` stops there. */
  run?: (part: number, msLeft: number) => void;
  rest?: (part: number) => void;
}

export function HoldPrint({ view, from = 0, to, ms, label, onGrow, onDone, run, rest }: HoldPrintProps) {
  const [down, setDown] = useState(false);
  const [part, setPart] = useState(0);
  const grown = useRef(0);
  const over = useRef(false);
  const call = useRef({ onGrow, onDone, run, rest });
  useEffect(() => { call.current = { onGrow, onDone, run, rest }; });

  useEffect(() => {
    if (!down || over.current || !view) return undefined;
    const height = (p: number) => from + (to - from) * p;
    const left = ms * (1 - grown.current);
    if (call.current.run) call.current.run(grown.current, left);
    else void view.printTo(to, left);
    let last = performance.now();
    let hum = 0;
    let raf = 0;
    const frame = (now: number) => {
      const gone = Math.min(120, Math.max(0, now - last));
      last = now;
      hum -= gone;
      if (hum <= 0) {
        flatSound.motor(0.6);
        hum = 600;
      }
      grown.current = Math.min(1, grown.current + gone / ms);
      setPart(grown.current);
      call.current.onGrow?.(grown.current);
      if (grown.current >= 1) {
        over.current = true;
        call.current.onDone();
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      if (over.current) return;
      if (call.current.rest) call.current.rest(grown.current);
      else view.setCut(height(grown.current));
    };
  }, [down, view, from, to, ms]);

  const up = () => setDown(false);
  return (
    <button
      type="button" className={`pl-hold ${down ? "is-down" : ""} ${part >= 1 ? "is-over" : ""}`} aria-label={label} data-testid="film-hold"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setDown(true);
      }}
      onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up} onBlur={up}
      onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") setDown(true); }} onKeyUp={up}
      onContextMenu={(e) => e.preventDefault()}
      style={{ "--part": part } as CSSProperties}
    >
      <span className="pl-hold-knob" aria-hidden="true">
        <svg viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="28" className="pl-hold-ring" />
          <circle cx="32" cy="32" r="28" className="pl-hold-fill" pathLength="1" />
          <path d="M22 16h20v13l-6 8v3h-8v-3l-6-8z" fill="#ffd9a0" stroke="#7a4305" strokeWidth="3" strokeLinejoin="round" />
          <path className="pl-hold-drop" d="M32 43c4 5 4 8 0 9-4-1-4-4 0-9z" fill="#ff7a59" />
        </svg>
      </span>
    </button>
  );
}
