// Drawn bits of the fossil-brush puzzle: the soft brush and the marks in the stone.
const INK = "#16123a";

/** A chunky dig brush, bristles down; the tip of the bristles is at (32, 96). */
export function BrushArt() {
  return (
    <svg viewBox="0 0 64 100" width="64" height="100">
      <path d="M25 6q7-6 14 0l-1 40H26z" fill="#ff9f6e" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M29.500 10v32" stroke="#ffd9bf" strokeWidth="3.500" strokeLinecap="round" />
      <circle cx="33" cy="11" r="2.600" fill={INK} />
      <path d="M12 46h40q4 0 4 4v11H8V50q0-4 4-4z" fill="#ffd166" stroke={INK} strokeWidth="3.500" strokeLinejoin="round" />
      <path d="M13 51.500h26" stroke="#fff3cf" strokeWidth="3" strokeLinecap="round" />
      <path d="M9 61h46q3 16-2 27-3-3-5 1-3 5-6 2-3 6-7 4-3 4-7 0-4 2-6-3-4 2-6-3-3 1-5-2-5-11-2-26z" fill="#fff0cf" stroke={INK} strokeWidth="3.500" strokeLinejoin="round" />
      <path d="M18 66v14M27 66v19M36 66v19M45 66v13" stroke="#d6ab68" strokeWidth="2.600" strokeLinecap="round" />
    </svg>
  );
}

/** Layers, cracks and a tiny shell in the stone; stretches with it. */
export function StoneMarks() {
  return (
    <svg className="fossil-brush-marks" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-10 38q60-16 120 0t130-6 100 4M-10 160q70 14 150-2t190 6" stroke="#8d6c58" strokeWidth="5" opacity="0.7" />
        <path d="M-10 104q90-12 170 2t180-6" stroke="#553c30" strokeWidth="4" opacity="0.45" />
        <path d="M0 74l22 8 10 16 20 4M320 128l-26 6-8 14-18 4M208 0l-6 16 10 12" stroke="#3a2620" strokeWidth="3" opacity="0.75" />
        <path d="M1 77l21 8 9 15M319 131l-24 6-8 13" stroke="#a98570" strokeWidth="1.500" opacity="0.7" />
        <path d="M34 178a9 9 0 1 1 9-9 6 6 0 0 1-11 3 4 4 0 0 1 6-5" stroke="#b9947c" strokeWidth="3" opacity="0.65" />
      </g>
      <g fill="#3f2b23" opacity="0.5">
        <circle cx="70" cy="22" r="3" /><circle cx="258" cy="60" r="2.400" /><circle cx="120" cy="184" r="3" /><circle cx="292" cy="26" r="3.400" /><circle cx="18" cy="124" r="2.400" />
      </g>
    </svg>
  );
}
