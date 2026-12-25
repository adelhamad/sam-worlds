// Small things the films of units 5–9 share: a number to step, code that
// types itself, chat bubbles, a measuring line, and "swipe here".
import type { CSSProperties, ReactNode } from "react";
import { FILMS2 } from "../../../../../strings/print/films2";
import { Finger } from "../kit/art";
import type { Spot } from "../kit/project";
import { bitText, type CodeBit, type Size } from "./tools";
import "./late.css";
import "./lateAi.css";
import "./lateReal.css";

interface StepperProps {
  /** What the number is called: "h", "r", "up", "hole". */
  name: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  /** How the number is written. */
  text?: string;
  onStep: (value: number) => void;
  /** Which button calls for a finger. */
  call?: "up" | "down" | null;
  testId?: string;
}

const PLUS = "M12 4v16M4 12h16";
const MINUS = "M4 12h16";
const Sign = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} stroke="currentColor" strokeWidth="5" strokeLinecap="round" /></svg>;

/** One number between a big minus and a big plus. */
export function Stepper({ name, value, min, max, step = 1, text = String(value), onStep, call = "up", testId = "film-step" }: StepperProps) {
  const go = (way: number) => onStep(Math.min(max, Math.max(min, Math.round((value + way * step) * 100) / 100)));
  return (
    <div className="pl-lt-step" data-testid={testId} data-value={value}>
      <button type="button" className="pl-key" disabled={value <= min} aria-label={FILMS2.less(name)} onClick={() => go(-1)} data-testid={`${testId}-less`}><Sign d={MINUS} /></button>
      <span className="pl-lt-step-num"><i>{name}</i><b key={value}>{text}</b></span>
      <button type="button" className={`pl-key ${call === "up" ? "is-calling" : ""}`} disabled={value >= max} aria-label={FILMS2.more(name)} onClick={() => go(1)} data-testid={`${testId}-more`}><Sign d={PLUS} /></button>
    </div>
  );
}

/** A code window. `typed` = letters written so far (default: all); the rest keeps its room. */
export function CodeCard({ lines, typed = Infinity, busy = false, className = "" }: { lines: CodeBit[][]; typed?: number; busy?: boolean; className?: string }) {
  const before = (i: number, k: number) => lines.slice(0, i).flat().concat(lines[i].slice(0, k)).reduce((n, bit) => n + bitText(bit).length, 0);
  return (
    <div className={`pl-lt-code ${busy ? "is-busy" : ""} ${className}`} aria-hidden="true">
      <span className="pl-lt-code-top"><i /><i /><i /></span>
      {lines.map((line, i) => (
        <span key={i} className="pl-lt-code-line">
          {line.map((bit, k) => <Bit key={k} bit={bit} seen={typed - before(i, k)} busy={busy} />)}
        </span>
      ))}
    </div>
  );
}

/** One word of code; the letters that are still to come hold their place. */
function Bit({ bit, seen, busy }: { bit: CodeBit; seen: number; busy: boolean }) {
  const text = bitText(bit);
  const much = Math.max(0, Math.min(text.length, Math.floor(seen)));
  const here = busy && seen > 0 && seen <= text.length;
  const cls = ["", "is-num", "is-num is-on"][typeof bit === "string" ? 0 : 1 + Number(bit.on ?? false)];
  return (
    <span className={cls}>
      <span key={cls ? text : ""}>{text.slice(0, much)}</span>
      {here && <i className="pl-lt-caret" />}
      <span className="is-hid">{text.slice(much)}</span>
    </span>
  );
}

/** A chat bubble. `mine` = the child's side (right), else the helper's (left). */
export function Bubble({ mine = false, tone = "plain", className = "", children }: { mine?: boolean; tone?: "plain" | "gold" | "amber" | "yes"; className?: string; children: ReactNode }) {
  return <div className={`pl-lt-bubble ${mine ? "is-mine" : "is-helper"} is-${tone} ${className}`}>{children}</div>;
}

/** Three hopping dots: the helper is at work. */
export const Dots = () => <span className="pl-lt-dots" aria-hidden="true"><i /><i /><i /></span>;

/** Full-size drawing in stage pixels. */
export function Sheet({ size, className = "", children }: { size: Size; className?: string; children: ReactNode }) {
  return <svg className={`pl-lt-sheet ${className}`} viewBox={`0 0 ${Math.max(1, size.w)} ${Math.max(1, size.h)}`} aria-hidden="true">{children}</svg>;
}

/** A measuring line with an arrow head at both ends. */
export function Span({ from, to, tone = "gold" }: { from: Spot; to: Spot; tone?: "gold" | "amber" | "yes" }) {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const long = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / long, dy / long];
  const head = ({ x, y }: Spot, way: number) => {
    const a = 11;
    return `M${x + (ux * way - uy * 0.7) * a} ${y + (uy * way + ux * 0.7) * a}L${x} ${y}L${x + (ux * way + uy * 0.7) * a} ${y + (uy * way - ux * 0.7) * a}`;
  };
  return <path className={`pl-lt-span is-${tone}`} d={`M${from.x} ${from.y}L${to.x} ${to.y}${head(from, 1)}${head(to, -1)}`} />;
}

/** A finger that shows how to swipe or pull. */
export function Swipe({ way = "side", className = "", style }: { way?: "side" | "up" | "down" | "right"; className?: string; style?: CSSProperties }) {
  return <span className={`pl-lt-swipe is-${way} ${className}`} style={style} aria-hidden="true"><Finger /></span>;
}
