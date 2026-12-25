// The studio's chunky controls: a slide rule, a row of dots, a row of choices.
// Every one answers at once in the 3D view.
import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import type { Range } from "../../../../engine/print/design";
import { unlockAudio } from "../../../../engine/feedback/audio";
import { tourSfx } from "../../../../engine/feedback/tourSfx";
import { STUDIO } from "../../../../strings/print/studio";

const clamp = (v: number, { min, max }: Range) => Math.min(max, Math.max(min, v));

interface RuleProps {
  label: string;
  range: Range;
  value: number;
  /** Parts of the rule the print check would light amber for. */
  amber?: Array<[from: number, to: number]>;
  /** Millimetre marks (off for things that are not mm). */
  marks?: boolean;
  say: (value: number) => string;
  onChange: (value: number) => void;
  testId?: string;
}

const MOVES: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 };

/** A ruler with a big handle; the buttons at its ends go one step. */
export function Rule({ label, range, value, amber = [], marks: ruled = true, say, onChange, testId }: RuleProps) {
  const bar = useRef<HTMLDivElement>(null);
  const { min, max, step } = range;
  const part = (v: number) => (clamp(v, range) - min) / (max - min);
  const go = (next: number) => {
    const tidy = clamp(Math.round(next / step) * step, range);
    if (tidy === value) return;
    onChange(tidy);
  };
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const box = bar.current?.getBoundingClientRect();
    if (box) go(min + ((event.clientX - box.left) / box.width) * (max - min));
  };
  const nudge = (by: number) => { unlockAudio(); tourSfx.pop(); go(value + by * step); };
  const keys = (event: KeyboardEvent) => {
    const by = MOVES[event.key];
    if (!by) return;
    event.preventDefault();
    nudge(by);
  };
  const marks = Array.from({ length: ruled ? Math.floor(max / 5) - Math.ceil(min / 5) + 1 : 0 }, (_, i) => (Math.ceil(min / 5) + i) * 5);
  return (
    <div className="pl-st-rule">
      <button type="button" className="pl-st-step" aria-label={STUDIO.design.less} disabled={value <= min} onClick={() => nudge(-1)}><Sign /></button>
      <div
        className="pl-st-bar" role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={say(value)}
        data-testid={testId} style={{ "--at": part(value) } as CSSProperties} onKeyDown={keys}
        onPointerDown={(event) => { unlockAudio(); tourSfx.lift(); event.currentTarget.setPointerCapture(event.pointerId); drag(event); }}
        onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) drag(event); }}
        onPointerUp={() => tourSfx.place()}
      >
        <div className="pl-st-scale" ref={bar}>
          {amber.map(([from, to]) => (part(to) > part(from) ? <span key={from} className="pl-st-warn" style={{ left: `${part(from) * 100}%`, width: `${(part(to) - part(from)) * 100}%` }} /> : null))}
          {marks.map((mark) => <i key={mark} className={mark % 10 ? "" : "is-ten"} style={{ left: `${part(mark) * 100}%` }}>{mark % 10 ? null : <b>{mark}</b>}</i>)}
          <span className="pl-st-thumb"><span>{value}</span></span>
        </div>
      </div>
      <button type="button" className="pl-st-step" aria-label={STUDIO.design.more} disabled={value >= max} onClick={() => nudge(1)}><Sign plus /></button>
    </div>
  );
}

function Sign({ plus = false }: { plus?: boolean }) {
  return <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d={plus ? "M5 12h14M12 5v14" : "M5 12h14"} fill="none" stroke="currentColor" strokeWidth="4.500" strokeLinecap="round" /></svg>;
}

export interface Choice<T extends string | number> {
  id: T;
  label: string;
  art: ReactNode;
}

interface ChoicesProps<T extends string | number> {
  label: string;
  value: T;
  choices: Array<Choice<T>>;
  onChange: (value: T) => void;
  /** Colours are small round pots, all in one row; the rest are cards. */
  look?: "cards" | "pots" | "numbers";
}

export function Choices<T extends string | number>({ label, value, choices, onChange, look = "cards" }: ChoicesProps<T>) {
  return (
    <div className={`pl-st-choices is-${look}`} role="radiogroup" aria-label={label}>
      {choices.map(({ id, label: name, art }) => (
        <button
          key={id} type="button" role="radio" aria-checked={id === value} aria-label={name} className={`pl-st-choice ${id === value ? "is-on" : ""}`} data-testid={`pick-${id}`}
          onClick={() => { unlockAudio(); tourSfx.place(); if (id !== value) onChange(id); }}
        >
          <span className="pl-st-choice-art" aria-hidden="true">{art}</span>
          {look === "cards" && <span className="pl-st-choice-name" aria-hidden="true">{name}</span>}
        </button>
      ))}
    </div>
  );
}
