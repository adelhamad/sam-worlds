// The print check: a sheet of light runs up the piece, then five lamps come on
// one by one. Amber is never a stop sign: it says what to change, and where.
import { useEffect, useState } from "react";
import type { CheckLamp, DesignReport } from "../../../../engine/print/designCheck";
import { sfx, unlockAudio } from "../../../../engine/feedback/audio";
import { tourSfx } from "../../../../engine/feedback/tourSfx";
import { STUDIO } from "../../../../strings/print/studio";
import { Pogo } from "../../../../ui/tour/Pogo";
import { prefersReducedMotion } from "../../path/hooks";
import type { PrintViewHandle } from "../three/api";
import type { Spot } from "./Preview";

const S = STUDIO.check;
const LOOK_MS = 1500;
const LAMP_MS = 300;

interface CheckProps {
  report: DesignReport;
  /** The models that hop when all is well. */
  hop?: string[];
  view: PrintViewHandle | null;
  onSpot: (spot: Spot | null) => void;
  /** Off to the tool that cures it. */
  onFix: (lamp: CheckLamp) => void;
}

const PIECE = ["piece"];

export function CheckPanel({ report, hop = PIECE, view, onSpot, onFix }: CheckProps) {
  const { lamps, tall } = report;
  const [lit, setLit] = useState(() => (prefersReducedMotion() ? lamps.length : 0));
  const [picked, setPicked] = useState<CheckLamp["id"] | null>(null);
  const amber = lamps.filter((lamp) => !lamp.ok);
  const done = lit >= lamps.length;

  // The sheet of light, up through the piece.
  useEffect(() => {
    if (!view || prefersReducedMotion()) return undefined;
    let frame = 0;
    const from = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - from) / LOOK_MS);
      view.setPlane(t < 1 ? t * tall : null);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(frame); view.setPlane(null); };
  }, [view, tall]);

  // The lamps, one after the other.
  useEffect(() => {
    if (done) return undefined;
    const timer = setTimeout(() => {
      if (lamps[lit].ok) tourSfx.step(lit);
      else tourSfx.nudge();
      setLit(lit + 1);
      if (lit + 1 === lamps.length && lamps.every((lamp) => lamp.ok)) {
        sfx.correct();
        hop.forEach((id) => view?.hop(id));
        view?.celebrate();
      }
    }, lit ? LAMP_MS : LOOK_MS);
    return () => clearTimeout(timer);
  }, [lit, done, lamps, view, hop]);

  const pick = (lamp: CheckLamp) => {
    unlockAudio();
    tourSfx.pop();
    const next = picked === lamp.id ? null : lamp.id;
    setPicked(next);
    onSpot(next && !lamp.ok ? { z: lamp.z, r: lamp.r } : null);
  };

  const line = amber.length ? S.amber(amber.length) : S.good;
  const mood = amber.length ? "think" : "cheer";
  return (
    <section className="pl-st-panel is-check" data-testid="check" data-amber={done ? amber.map((lamp) => lamp.id).join(",") : "looking"}>
      <div className="pl-st-says" role="status"><Pogo size={54} mood={done ? mood : "idle"} /><p>{done ? line : S.busy}</p></div>
      <ul className="pl-st-lamps">
        {lamps.map((lamp, i) => {
          const on = i < lit;
          const state = lamp.ok ? "is-green" : "is-amber";
          const name = lamp.ok || !on ? S.label[lamp.id] : S.amberLabel[lamp.id];
          const spoken = lamp.ok ? S.ok : S.notOk;
          return (
            <li key={lamp.id} className={`pl-st-lamp ${on ? state : ""} ${picked === lamp.id ? "is-picked" : ""}`}>
              <button type="button" disabled={!on} onClick={() => pick(lamp)} data-testid={`lamp-${lamp.id}`} aria-label={on ? `${name}, ${spoken}` : name}>
                <Bulb />
                <span className="pl-st-lamp-text">
                  <b>{name}</b>
                  {on && lamp.why && <small>{S.advice[lamp.why]}</small>}
                </span>
              </button>
              {on && !lamp.ok && <button type="button" className="tbtn tbtn-almost pl-st-fix" onClick={() => { tourSfx.pop(); onFix(lamp); }} data-testid={`fix-${lamp.id}`}>{S.fix}</button>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Bulb() {
  return (
    <svg className="pl-st-bulb" viewBox="0 0 32 32" width="34" height="34" aria-hidden="true">
      <circle cx="16" cy="16" r="15" className="is-glow" />
      <circle cx="16" cy="16" r="10" className="is-glass" />
      <path d="M11.500 14a5 5 0 0 1 4-3.600" fill="none" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" opacity="0.85" />
    </svg>
  );
}
