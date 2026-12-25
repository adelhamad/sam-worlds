// The taped paper note: earlier tries with every digit marked by colour AND
// shape (check, arrows to both sides, dash), what the marks mean, and the number facts.
import type { SafeClues, SafeMark, SafeTry } from "../../../../engine/mech/spy-safe/clues";
import { SPYSAFE } from "../../../../strings/mech/spy-safe";
import { factText } from "./factText";

const MARK_PATH: Record<SafeMark, string> = {
  hit: "M5 12.5l4.6 4.7L19 7.4",
  near: "M3 12h18M8 6.5L2.5 12 8 17.5M16 6.5l5.5 5.5-5.5 5.5",
  none: "M6 12h12",
};

export function MarkBadge({ mark }: { mark: SafeMark }) {
  return (
    <svg className={`spy-safe-badge is-${mark}`} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" />
      <path d={MARK_PATH[mark]} transform="translate(3.4 3.4) scale(0.72)" />
    </svg>
  );
}

export function TryRow({ item, nth, lit }: { item: SafeTry; nth: number; lit?: number }) {
  const parts = item.digits.map((digit, i) => `${digit} ${SPYSAFE.legend[item.marks[i]].toLowerCase()}`);
  return (
    <span className="spy-safe-try" role="img" aria-label={SPYSAFE.aria.tryRow(nth, parts)}>
      {item.digits.map((digit, i) => (
        <span key={digit} className={`spy-safe-chip is-${item.marks[i]}${lit === i ? " is-lit" : ""}`}>{digit}<MarkBadge mark={item.marks[i]} /></span>
      ))}
    </span>
  );
}

const LEGEND: SafeMark[] = ["hit", "near", "none"];

interface NoteProps {
  clues: SafeClues;
  /** The same digit is on two dials: point at the rule. */
  repeat?: boolean;
  /** The demo talks about this digit of the first try. */
  lit?: number;
}

export function Note({ clues, repeat, lit }: NoteProps) {
  return (
    <section className="spy-safe-note" aria-label={SPYSAFE.aria.note}>
      <i className="spy-safe-tape" /><i className="spy-safe-tape" />
      <div className="spy-safe-tries">
        {clues.tries.map((item, i) => <TryRow key={item.digits.join("-")} item={item} nth={i + 1} lit={lit} />)}
      </div>
      <ul className="spy-safe-legend">
        {LEGEND.map((mark) => <li key={mark}><MarkBadge mark={mark} />{SPYSAFE.legend[mark]}</li>)}
      </ul>
      {clues.facts.length > 0 && (
        <ul className="spy-safe-facts">{clues.facts.map((fact) => <li key={fact.kind}>{factText(fact, clues.dials)}</li>)}</ul>
      )}
      <p className="spy-safe-rule">{SPYSAFE.digits(clues.digits)} <b className={repeat ? "is-lit" : ""}>{SPYSAFE.noRepeat}</b></p>
    </section>
  );
}
