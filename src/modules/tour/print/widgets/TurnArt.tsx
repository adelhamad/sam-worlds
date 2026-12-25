// Drawn parts of "turn": the tipping arrows and the blocks that hang in the air.
import type { Tumble } from "../../../../engine/print/types";
import { SPACE } from "../../../../strings/print/space";
import { IsoBox } from "./spaceIso";

/** The arrow for "right", turned (and flipped) to where each tip goes on screen. */
const POSE: Record<Tumble, string> = {
  right: "rotate(14deg)", left: "rotate(14deg) scaleX(-1)", back: "rotate(-37deg)", front: "rotate(-37deg) scaleX(-1)",
};

/** An arrow that goes over the top, as the block will. */
export function TipArrow({ way, className = "" }: { way: Tumble; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`pl-turn-arrow ${className}`} style={{ transform: POSE[way] }} aria-hidden="true">
      <path d="M7 33C9 11 32 8 38 27" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
      <path d="M27 26.500 39.500 38 45 22z" fill="currentColor" stroke="currentColor" strokeWidth="3.500" strokeLinejoin="round" />
    </svg>
  );
}

const AMBER = ["#ffb454", "#c47a1e", "#ffd79a"] as const;
const SHOWN = 12;

/** "Blocks in the air: 3" as three little blocks and the number. */
export function AirCount({ count }: { count: number }) {
  return (
    <p className={`pl-turn-air ${count ? "" : "is-none"}`} data-testid="pl-air" aria-live="polite">
      <span>{SPACE.turn.air}</span>
      <span className="pl-turn-blocks" aria-hidden="true">
        {Array.from({ length: Math.min(SHOWN, count) }, (_, i) => (
          <svg key={i} viewBox="-3 -57 62 73"><IsoBox a={[0, 0, 0]} size={[1, 1, 1]} paint={AMBER} line={3} /></svg>
        ))}
      </span>
      <b key={count}>{count}</b>
    </p>
  );
}

export function AgainGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d="M5 12a7 7 0 1 0 2.3-5.2M7 3v4.3h4.3" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
