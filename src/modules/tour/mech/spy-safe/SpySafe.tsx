// Crack the safe. Exercise: read the note, turn the dials to the one code that
// fits. Teach: every clue ticked off against the code, then the door swings open.
import { useEffect, useState, type CSSProperties } from "react";
import type { SpySafePayload } from "../../../../engine/mech/spy-safe";
import { hasRepeat, safeAnswer, solutions } from "../../../../engine/mech/spy-safe/clues";
import { SPYSAFE } from "../../../../strings/mech/spy-safe";
import { useDraft } from "../../exercises/shared";
import type { MechExerciseProps, MechTeachProps } from "../contract";
import { Dial } from "./Dial";
import { clickSound, codeAt, turned } from "./dials";
import { factText } from "./factText";
import { Note, TryRow } from "./Note";
import { Safe } from "./Safe";
import "./spy-safe.css";
import "./spy-safe-door.css";

export { SpySafeDemo } from "./SpySafeDemo";

const dialVars = (dials: number) => ({ "--n": dials }) as CSSProperties;

export function SpySafeExercise({ payload, disabled, onDraft }: MechExerciseProps<SpySafePayload>) {
  const { dials, digits } = payload;
  const [turns, setTurns] = useState(() => Array.from({ length: dials }, () => 0));
  const [touched, setTouched] = useState(false);
  const code = codeAt(digits, turns);
  const repeat = hasRepeat(code);
  useDraft(onDraft, repeat ? null : safeAnswer(code));

  const turn = (dial: number, by: number) => {
    if (disabled) return;
    clickSound();
    setTouched(true);
    setTurns((now) => turned(now, dial, by));
  };
  const looks = `${dials > 3 ? " is-wide" : ""}${payload.tries.length + payload.facts.length > 3 ? " is-long" : ""}`;
  return (
    <div className={`spy-safe-ex${looks}`} style={dialVars(dials)}>
      <Note clues={payload} repeat={touched && repeat} />
      <Safe tried={disabled && touched && !repeat}>
        {turns.map((clicks, i) => <Dial key={i} index={i} digits={digits} turns={clicks} disabled={disabled} onTurn={turn} />)}
      </Safe>
    </div>
  );
}

/** Seconds between two ticks on the teach card. */
const TICK_GAP = 0.7;

export function SpySafeTeach({ payload }: MechTeachProps<SpySafePayload>) {
  const [code] = solutions(payload);
  const [open, setOpen] = useState(false);
  const clues = payload.tries.length + payload.facts.length;
  useEffect(() => {
    const timer = window.setTimeout(() => setOpen(true), (0.6 + clues * TICK_GAP) * 1000);
    return () => window.clearTimeout(timer);
  }, [clues]);
  const tick = (nth: number) => (
    <svg className="spy-safe-tick" viewBox="0 0 24 24" aria-hidden="true" style={{ animationDelay: `${0.5 + nth * TICK_GAP}s` }}><path d="M4 13l5.4 5.4L20 6.6" /></svg>
  );
  return (
    <div className="spy-safe-teach" style={dialVars(payload.dials)}>
      <div className="spy-safe-proof">
        <div className="spy-safe-try spy-safe-code" role="img" aria-label={SPYSAFE.aria.code(code)}>
          {code.map((digit) => <span key={digit} className="spy-safe-chip is-code">{digit}</span>)}
        </div>
        {payload.tries.map((item, i) => <div key={item.digits.join("-")} className="spy-safe-proofrow"><TryRow item={item} nth={i + 1} />{tick(i)}</div>)}
        {payload.facts.map((fact, i) => <div key={fact.kind} className="spy-safe-proofrow is-fact">{factText(fact, payload.dials)}{tick(payload.tries.length + i)}</div>)}
      </div>
      <Safe small open={open}><span className="spy-safe-plate" /></Safe>
    </div>
  );
}
