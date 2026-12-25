// One big rotary dial of the safe with an arrow above and below it.
import type { CSSProperties } from "react";
import { SPYSAFE } from "../../../../strings/mech/spy-safe";
import { digitAt } from "./dials";
import { useDial } from "./useDial";

interface DialProps {
  /** 0 = the dial on the left. */
  index: number;
  digits: number[];
  /** Clicks away from the first digit; grows and shrinks without end, so the ring never spins back. */
  turns: number;
  disabled: boolean;
  onTurn: (dial: number, by: number) => void;
  /** The demo's finger presses this arrow. */
  pressed?: boolean;
}

const KNURLS = Array.from({ length: 24 }, (_, i) => i * 15);

function Arrow({ down, label, testid, pressed, disabled, onClick }: { down?: boolean; label: string; testid: string; pressed?: boolean; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`spy-safe-arrow${down ? " is-down" : ""}${pressed ? " is-pressed" : ""}`} aria-label={label} data-testid={testid} disabled={disabled} onClick={onClick}>
      <svg viewBox="0 0 40 28" aria-hidden="true"><path d={down ? "M7 8h26L20 23z" : "M7 20h26L20 5z"} /></svg>
    </button>
  );
}

function DialFace({ digits, turns, lean }: { digits: number[]; turns: number; lean: number | null }) {
  const step = 360 / digits.length;
  const ring: CSSProperties = { transform: `rotate(${-turns * step + (lean ?? 0)}deg)` };
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="53" r="46" className="spy-safe-dial-drop" />
      <circle cx="50" cy="50" r="46.5" className="spy-safe-dial-rim" />
      <g className={`spy-safe-ring${lean === null ? "" : " is-held"}`} style={ring}>
        <circle cx="50" cy="50" r="42" className="spy-safe-dial-band" />
        {KNURLS.map((deg) => <path key={deg} d="M50 4.5v4.5" transform={`rotate(${deg} 50 50)`} className="spy-safe-knurl" />)}
        {digits.map((digit, i) => <text key={digit} x="50" y="24.5" transform={`rotate(${i * step} 50 50)`} className="spy-safe-ring-digit">{digit}</text>)}
      </g>
      <circle cx="50" cy="50" r="23.5" className="spy-safe-hub" />
      <path d="M31 44a20 20 0 0 1 38 0" className="spy-safe-hub-shine" />
      <path d="M42 1.5h16L50 12z" className="spy-safe-marker" />
    </svg>
  );
}

export function Dial({ index, digits, turns, disabled, onTurn, pressed }: DialProps) {
  const { lean, handlers } = useDial(digits.length, disabled, (by) => onTurn(index, by));
  const digit = digitAt(digits, turns);
  const n = index + 1;
  return (
    <div className="spy-safe-dialbox">
      <Arrow label={SPYSAFE.aria.up(n)} testid={`spy-safe-up-${index}`} pressed={pressed} disabled={disabled} onClick={() => onTurn(index, 1)} />
      <div
        className="spy-safe-dial" role="spinbutton" tabIndex={disabled ? -1 : 0} aria-label={SPYSAFE.aria.dial(n)} aria-disabled={disabled}
        aria-valuenow={digit} aria-valuemin={digits[0]} aria-valuemax={digits[digits.length - 1]} data-testid={`spy-safe-dial-${index}`} {...handlers}
      >
        <DialFace digits={digits} turns={turns} lean={lean} />
        <b key={turns} className="spy-safe-digit">{digit}</b>
      </div>
      <Arrow down label={SPYSAFE.aria.down(n)} testid={`spy-safe-down-${index}`} disabled={disabled} onClick={() => onTurn(index, -1)} />
    </div>
  );
}
