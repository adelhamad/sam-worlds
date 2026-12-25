// A checker as original inline SVG art: a chunky round disc seen a little from
// above, with a ring on its face; a king wears a drawn golden crown. Yours are
// coral red, the other side deep indigo. Decorative: boards carry the labels.
import type { CheckerKind, Side } from "../../engine/checkers/types";
import "./checkerPiece.css";

export interface CheckerPieceProps {
  kind: CheckerKind;
  /** Defaults to yours. */
  side?: Side;
  /** Rendered height in px (the box is square). */
  size?: number;
  /** Fill the parent box instead of using `size` (board squares). */
  fit?: boolean;
  className?: string;
}

/** The crown a king wears (also used on its own in the goal chip). */
export function CrownArt() {
  return (
    <g className="ckr-crown" data-crown="">
      <path className="ckr-crown-body" d="M30 60 L25 33 L39 44 L50 26 L61 44 L75 33 L70 60 Z" />
      <path className="ckr-crown-band" d="M30.5 55 H69.5" />
      <circle className="ckr-crown-gem" cx="50" cy="48" r="5" />
      <circle className="ckr-crown-tip" cx="25" cy="31" r="4" />
      <circle className="ckr-crown-tip" cx="50" cy="24" r="4.5" />
      <circle className="ckr-crown-tip" cx="75" cy="31" r="4" />
    </g>
  );
}

export function CheckerPiece({ kind, side = "w", size = 48, fit = false, className = "" }: CheckerPieceProps) {
  const box = fit ? undefined : { width: size, height: size };
  return (
    <svg
      className={`ckr-piece ckr-piece-${side} ${fit ? "ckr-piece-fit" : ""} ${className}`}
      viewBox="0 0 100 100" style={box} aria-hidden="true" focusable="false" data-checker={kind}
    >
      <ellipse className="ckr-ground" cx="50" cy="84" rx="38" ry="8" />
      <path className="ckr-thick" d="M12 50 V64 A38 22 0 0 0 88 64 V50 Z" />
      <path className="ckr-side" d="M12 46 V59 A38 22 0 0 0 88 59 V46 Z" />
      <path className="ckr-ridge" d="M22 64.5 V74 M34 70 V79.5 M50 72.5 V82 M66 70 V79.5 M78 64.5 V74" />
      <ellipse className="ckr-face" cx="50" cy="46" rx="38" ry="24" />
      <path className="ckr-lit" d="M15.5 46 A34.5 20.5 0 0 1 72 29.5" />
      <ellipse className="ckr-dish" cx="50" cy="46.5" rx="26" ry="15.5" />
      <path className="ckr-dish-lit" d="M25.5 50 A25 14.5 0 0 0 74.5 50" />
      <path className="ckr-shine" d="M22 40 Q28 29 42 26" />
      {kind === "K" && <g transform="translate(15 13) scale(0.7)"><CrownArt /></g>}
    </svg>
  );
}
