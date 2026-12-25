// The number pad and its display (at most two digits, no leading zero).
import { FOSSILMEASURE } from "../../../../strings/mech/fossil-measure";
import { fossilSfx } from "../../../../engine/feedback/fossilSfx";
import { tourSound } from "../../exercises/shared";
import { useState } from "react";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
const MAX_DIGITS = 2;

interface Props { typed: string; unit: string; disabled: boolean; onType: (next: string) => void }

export function Entry({ typed, unit, disabled, onType, full }: Props & { full: number }) {
  const erase = () => {
    if (disabled || typed === "") return;
    tourSound.pop();
    onType(typed.slice(0, -1));
  };
  return (
    <div className="fossil-measure-entry">
      <output key={full} className={`fossil-measure-display ${typed === "" ? "is-empty" : ""} ${full > 0 ? "is-full" : ""}`} aria-label={FOSSILMEASURE.yourNumber} data-testid="fossil-measure-display">
        <span key={typed} className="fossil-measure-typed">{typed === "" ? "?" : typed}</span><small>{unit}</small>
      </output>
      <button type="button" className="tbtn fossil-measure-erase" disabled={disabled || typed === ""} onClick={erase} aria-label={FOSSILMEASURE.erase} data-testid="num-back">
        <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
          <path d="M9 5.5h10a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H9L3 12Z M11.5 9.5l5 5 M16.5 9.5l-5 5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}

export function NumberControls(props: Props) {
  const { typed, disabled, onType } = props;
  const [full, setFull] = useState(0);
  const press = (digit: string) => {
    if (disabled) return;
    const next = typed === "0" ? digit : typed + digit;
    if (next.length > MAX_DIGITS) {
      fossilSfx.misfit();
      setFull((n) => n + 1); // the display wobbles: it is full
      return;
    }
    tourSound.pop();
    onType(next);
  };
  return (
    <>
      <Entry {...props} full={full} />
      <div className="fossil-measure-pad">
        {KEYS.map((digit) => (
          <button key={digit} type="button" className="tbtn fossil-measure-key" disabled={disabled} onClick={() => press(digit)} data-testid={`num-${digit}`}>{digit}</button>
        ))}
      </div>
    </>
  );
}
