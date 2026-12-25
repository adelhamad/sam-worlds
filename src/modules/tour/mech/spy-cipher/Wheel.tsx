// The brass code wheel: the outer ring (code letters) stands still, the inner ring
// (real letters) is turned by a finger or by the two hub buttons, one click a letter.
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { ALPHABET } from "../../../../engine/mech/spy-cipher/code";
import { spySfx } from "../../../../engine/feedback/spySfx";
import { SPYCIPHER } from "../../../../strings/mech/spy-cipher";

const STEP = 360 / 26;
const LETTERS = [...ALPHABET];
const OUTER = 126;
const INNER = 97;

/** A point on a ring, measured clockwise from the top. */
function spot(radius: number, degrees: number): [number, number] {
  const rad = ((degrees - 90) * Math.PI) / 180;
  return [Math.round(radius * Math.cos(rad) * 100) / 100, Math.round(radius * Math.sin(rad) * 100) / 100];
}

function sector(from: number, to: number, index: number): string {
  const [a, b] = [(index - 0.5) * STEP, (index + 0.5) * STEP];
  const [[x1, y1], [x2, y2], [x3, y3], [x4, y4]] = [spot(to, a), spot(to, b), spot(from, b), spot(from, a)];
  return `M${x1} ${y1}A${to} ${to} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${from} ${from} 0 0 0 ${x4} ${y4}Z`;
}

const rotate = (degrees: number): CSSProperties => ({ transform: `rotate(${degrees}deg)` });
const shiftBy = ([x, y]: [number, number]) => `translate(${x} ${y})`;

/** Signed clicks away from the start, −12 … 13. */
const clicksOf = (turn: number): number => ((((turn + 12) % 26) + 26) % 26) - 12;

function OuterRing({ lit }: { lit?: string }) {
  return (
    <>
      <circle r="147" className="spy-cipher-rim" />
      {LETTERS.map((letter, i) => (
        <g key={letter} className={lit === letter ? "is-lit" : undefined}>
          <path d={sector(112, 141, i)} className={`spy-cipher-brass${i % 2 ? " is-odd" : ""}`} />
          <path d={`M${spot(141, (i + 0.5) * STEP).join(" ")}L${spot(147, (i + 0.5) * STEP).join(" ")}`} className="spy-cipher-tick" />
          <text transform={shiftBy(spot(OUTER, i * STEP))} dy="0.36em" className="spy-cipher-code-letter">{letter}</text>
        </g>
      ))}
    </>
  );
}

function InnerRing({ degrees, lit }: { degrees: number; lit?: string }) {
  return (
    <g className="spy-cipher-inner" style={rotate(degrees)}>
      {LETTERS.map((letter, i) => (
        <g key={letter} className={lit === letter ? "is-lit" : undefined}>
          <path d={sector(80, 112, i)} className={`spy-cipher-glass${i % 2 ? " is-odd" : ""}`} />
          <g transform={shiftBy(spot(INNER, i * STEP))}>
            <text dy="0.36em" className="spy-cipher-real-letter" style={rotate(-degrees)}>{letter}</text>
          </g>
        </g>
      ))}
    </g>
  );
}

export function TurnArrow({ back = false }: { back?: boolean }) {
  return (
    <svg className="spy-cipher-arrow" viewBox="0 0 24 24" aria-hidden="true">
      <g transform={back ? "matrix(-1 0 0 1 24 0)" : undefined} fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 17A8.5 8.5 0 1 1 19.5 14" /><path d="M14.5 11.5L19.7 15L22.5 9.3" />
      </g>
    </svg>
  );
}

/** Drag the ring: whole clicks go to `onTurn`, the rest of the angle only shows under the finger. */
function useRingDrag(turn: number, disabled: boolean, onTurn: (turn: number) => void) {
  const drag = useRef<{ pointer: number; last: number; angle: number } | null>(null);
  const [loose, setLoose] = useState<number | null>(null);
  const angleOf = (event: PointerEvent<Element>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return (Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180) / Math.PI;
  };
  const stop = (event: PointerEvent<Element>) => {
    if (drag.current?.pointer !== event.pointerId) return;
    drag.current = null;
    setLoose(null);
  };
  return {
    degrees: loose ?? turn * STEP,
    dragging: loose !== null,
    handlers: {
      onPointerDown: (event: PointerEvent<Element>) => {
        if (disabled || drag.current) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { pointer: event.pointerId, last: angleOf(event), angle: turn * STEP };
      },
      onPointerMove: (event: PointerEvent<Element>) => {
        const now = drag.current;
        if (!now || disabled || now.pointer !== event.pointerId) return;
        const at = angleOf(event);
        now.angle += ((at - now.last + 540) % 360) - 180;
        now.last = at;
        setLoose(now.angle);
        const next = Math.round(now.angle / STEP);
        if (next !== turn) { spySfx.click(); onTurn(next); }
      },
      onPointerUp: stop,
      onPointerCancel: stop,
    },
  };
}

interface WheelProps {
  turn: number;
  onTurn: (turn: number) => void;
  disabled?: boolean;
  /** Light up one pair (teach and demo only — never while the child works). */
  lit?: { code: string; plain: string };
}

export function Wheel({ turn, onTurn, disabled = false, lit }: WheelProps) {
  const { degrees, dragging, handlers } = useRingDrag(turn, disabled, onTurn);
  const clicks = clicksOf(turn);
  const click = (by: number) => { if (!disabled) { spySfx.click(); onTurn(turn + by); } };
  return (
    <div className={`spy-cipher-wheel${dragging ? " is-dragging" : ""}`} role="group" aria-label={SPYCIPHER.wheel} data-turn={clicks}>
      <svg viewBox="0 0 300 300" className="spy-cipher-disc" aria-hidden="true" data-testid="spy-cipher-disc" {...handlers}>
        <g transform="translate(150 150)" textAnchor="middle">
          <OuterRing lit={lit?.code} />
          <InnerRing degrees={degrees} lit={lit?.plain} />
          <circle r="80" className="spy-cipher-hub" />
          <path d="M-58 -40A71 71 0 0 1 20 -68" className="spy-cipher-hub-shine" />
        </g>
      </svg>
      <div className="spy-cipher-knobs">
        <output className="spy-cipher-count" aria-label={SPYCIPHER.turned(clicks)}><b key={clicks}>{Math.abs(clicks)}</b></output>
        <button type="button" className="spy-cipher-knob" aria-label={SPYCIPHER.turnLeft} data-testid="spy-cipher-left" disabled={disabled} onClick={() => click(-1)}><TurnArrow back /></button>
        <button type="button" className="spy-cipher-knob" aria-label={SPYCIPHER.turnRight} data-testid="spy-cipher-right" disabled={disabled} onClick={() => click(1)}><TurnArrow /></button>
      </div>
    </div>
  );
}
