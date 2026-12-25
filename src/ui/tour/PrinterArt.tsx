// Print Lab — a friendly open-frame 3D printer making a pawn (100×100 canvas,
// same toy style as the other emblems).
import { stack } from "./printStack";

const LINE = "#16123a";
const SHINE = "rgba(255,255,255,0.75)";

export function PrinterArt() {
  return (
    <svg viewBox="0 0 100 100" className="ce-svg" aria-hidden="true" focusable="false">
      <ellipse cx="50" cy="95" rx="42" ry="5" fill="rgba(6,10,38,0.25)" />
      <g stroke={LINE} strokeWidth="4.5" strokeLinejoin="round">
        <rect x="9" y="10" width="13" height="70" rx="4" fill="#c9d5e6" />
        <rect x="78" y="10" width="13" height="70" rx="4" fill="#c9d5e6" />
        <rect x="7" y="4" width="86" height="13" rx="6" fill="#5b6787" />
        <rect x="5" y="75" width="90" height="19" rx="8" fill="#ff9f43" />
      </g>
      {stack({ piece: "P", x: 50, y: 75, color: "teal", h: 2.6, wide: 1.15, upTo: 12, line: 2.2 })}
      <circle cx="50" cy="42" r="10" fill="#ffd166" opacity="0.5" />
      <g stroke={LINE} strokeWidth="4" strokeLinejoin="round">
        <path d="M22 26H78" strokeWidth="6" />
        <rect x="36" y="18" width="28" height="18" rx="6" fill="#6ea8ff" />
        <path d="M43 36H57L50 44Z" fill="#ffd166" strokeWidth="3.5" />
      </g>
      {/* face on the print head */}
      <circle cx="44" cy="26" r="2.8" fill={LINE} />
      <circle cx="56" cy="26" r="2.8" fill={LINE} />
      <path d="M46 30Q50 33.5 54 30" fill="none" stroke={LINE} strokeWidth="2.4" strokeLinecap="round" />
      {/* buttons */}
      <circle cx="18" cy="84.5" r="3.6" fill="#7ff0ff" stroke={LINE} strokeWidth="2.6" />
      <path d="M30 85H44" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
      <path d="M14 20V44M12 79H36" stroke={SHINE} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
