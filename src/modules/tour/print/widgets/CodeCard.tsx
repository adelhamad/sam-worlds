// The program on its card: real OpenSCAD words, one colour per line — the
// colour of its shape. Open numbers are chunky steppers, the others stay plain.
import { Fragment, type ReactNode } from "react";
import type { CodeLine, CodePayload } from "../../../../engine/print/types";
import { DESIGN } from "../../../../strings/print/design";
import { COLOURS } from "./designTwin";

const S = DESIGN.code;

interface CodeCardProps {
  payload: CodePayload;
  /** The program with his numbers in it. */
  lines: CodeLine[];
  values: number[];
  active: number;
  disabled: boolean;
  onPick: (index: number) => void;
  onStep: (index: number, value: number) => void;
}

const Sign = ({ plus = false }: { plus?: boolean }) => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d={plus ? "M10 3v14M3 10h14" : "M3 10h14"} stroke="currentColor" strokeWidth="4.4" strokeLinecap="round" /></svg>
);

const Mark = ({ children }: { children: ReactNode }) => <span className="pl-code-mark">{children}</span>;
const Name = ({ children }: { children: ReactNode }) => <span className="pl-code-name">{children}</span>;

export function CodeCard({ payload, lines, values, active, disabled, onPick, onStep }: CodeCardProps) {
  const { open } = payload;

  const number = (line: number, key: string, label = false): ReactNode => {
    const at = open.findIndex((dial) => dial.line === line && dial.key === key);
    const value = key === "up" ? lines[line].up : lines[line].nums[key];
    const small = label && <small>{key}</small>;
    if (at < 0) return <span className="pl-code-num">{value}{small}</span>;
    const { min, max } = open[at];
    const name = S.names[key];
    return (
      <span className={`pl-code-dial ${at === active ? "is-active" : ""}`}>
        <button type="button" disabled={disabled || values[at] <= min} data-testid={`pl-num-${at}-down`} aria-label={S.less(name)} onClick={() => onStep(at, values[at] - 1)}><Sign /></button>
        <button type="button" className="pl-code-value" disabled={disabled} data-testid={`pl-num-${at}`} aria-label={`${name}: ${value}`} onClick={() => onPick(at)}><b key={value}>{value}</b>{small}</button>
        <button type="button" disabled={disabled || values[at] >= max} data-testid={`pl-num-${at}-up`} aria-label={S.more(name)} onClick={() => onStep(at, values[at] + 1)}><Sign plus /></button>
      </span>
    );
  };

  /** Bits that never break apart; between them the line may wrap. */
  const bits = ({ shape, up }: CodeLine, i: number): ReactNode[] => {
    const word = <b className="pl-code-shape">{shape}</b>;
    const lifted = up > 0 || open.some((dial) => dial.line === i && dial.key === "up");
    const move = lifted ? [<><b className="pl-code-word">translate</b><Mark>([0, 0, </Mark>{number(i, "up")}<Mark>])</Mark></>] : [];
    if (shape === "cylinder") return [...move, <>{word}<Mark>(</Mark><Name>h = </Name>{number(i, "h")}<Mark>,</Mark></>, <><Name>r = </Name>{number(i, "r")}<Mark>);</Mark></>];
    if (shape === "cube") return [...move, <>{word}<Mark>([</Mark>{number(i, "w", true)}<Mark>,</Mark></>, <>{number(i, "d", true)}<Mark>,</Mark></>, <>{number(i, "h", true)}<Mark>]);</Mark></>];
    return [...move, <>{word}<Mark>(</Mark><Name>r = </Name>{number(i, "r")}<Mark>);</Mark></>];
  };

  return (
    <div className="pl-code-card">
      {lines.map((line, i) => (
        <div key={i} className={`pl-code-line ${open[active]?.line === i ? "is-active" : ""}`} style={{ "--line": COLOURS.lines[i] } as React.CSSProperties}>
          {bits(line, i).map((bit, j) => <Fragment key={j}><span className="pl-code-bit">{bit}</span>{" "}</Fragment>)}
        </div>
      ))}
    </div>
  );
}
