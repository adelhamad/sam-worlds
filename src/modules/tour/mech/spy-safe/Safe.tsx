// The safe: a steel box with treasure inside and a chunky door that carries
// whatever is put on it (dials, or the solved code) next to a brass handle.
import type { ReactNode } from "react";
import { SPYSAFE } from "../../../../strings/mech/spy-safe";

const COINS = [[24, 86], [42, 89], [60, 87], [78, 89], [96, 86], [33, 77], [51, 79], [69, 78], [87, 77], [60, 69]];

function Treasure() {
  return (
    <svg className="spy-safe-treasure" viewBox="0 0 120 96" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <g className="spy-safe-rays">
        {[-60, -36, -12, 12, 36, 60].map((deg) => <path key={deg} d="M60 74L52 -20h16z" transform={`rotate(${deg} 60 74)`} />)}
      </g>
      <g className="spy-safe-coins">
        {COINS.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <ellipse cx={x} cy={y} rx="11" ry="6.5" fill="#c9962b" stroke="#16123a" strokeWidth="2.4" />
            <ellipse cx={x} cy={y - 2.4} rx="11" ry="6.2" fill="#ffd166" stroke="#16123a" strokeWidth="2.4" />
            <ellipse cx={x} cy={y - 2.6} rx="6" ry="3" fill="none" stroke="#fff0b8" strokeWidth="1.8" />
          </g>
        ))}
      </g>
      <g stroke="#16123a" strokeWidth="2.6" strokeLinejoin="round">
        <path d="M47 62l-4-23 10 9 7-14 7 14 10-9-4 23z" fill="#ffd166" />
        <path d="M47 62h26v-5H46z" fill="#ff9f6e" />
        <path d="M22 60l8-8h9l7 8-12 14z" fill="#22d3ee" transform="rotate(-14 34 63)" />
        <path d="M76 62l7-8h9l8 8-12 14z" fill="#b794ff" transform="rotate(12 88 65)" />
      </g>
      <path d="M31 57h8M83 59h8" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.75" />
    </svg>
  );
}

function Handle() {
  return (
    <svg className="spy-safe-handle" viewBox="0 0 44 100" aria-hidden="true">
      <circle cx="22" cy="50" r="19" fill="#3a4672" stroke="#16123a" strokeWidth="3.5" />
      <path d="M9 41a16 16 0 0 1 26 0" fill="none" stroke="#7f8fc4" strokeWidth="3" strokeLinecap="round" />
      <g className="spy-safe-lever">
        <path d="M17 50V15a5 5 0 0 1 10 0v70a5 5 0 0 1-10 0z" fill="#e0a83a" stroke="#16123a" strokeWidth="3.5" />
        <path d="M20.5 18v24M20.5 60v22" stroke="#fff0b8" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="22" cy="12" r="8.5" fill="#ffd166" stroke="#16123a" strokeWidth="3.5" />
        <circle cx="22" cy="88" r="8.5" fill="#ffd166" stroke="#16123a" strokeWidth="3.5" />
        <circle cx="22" cy="50" r="11.5" fill="#ffd166" stroke="#16123a" strokeWidth="3.5" />
        <path d="M16.5 47a7 7 0 0 1 7-4" fill="none" stroke="#fff8dc" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}

interface SafeProps {
  children: ReactNode;
  open?: boolean;
  /** The handle is tried (CHECK was pressed) — whatever the code is. */
  tried?: boolean;
  small?: boolean;
}

export function Safe({ children, open, tried, small }: SafeProps) {
  const looks = `${open ? " is-open" : ""}${tried ? " is-tried" : ""}${small ? " is-small" : ""}`;
  return (
    <div className={`spy-safe-safe${looks}`} role="group" aria-label={SPYSAFE.aria.safe}>
      <div className="spy-safe-inside"><Treasure /></div>
      <div className="spy-safe-door">
        <i className="spy-safe-rivet" /><i className="spy-safe-rivet" /><i className="spy-safe-rivet" /><i className="spy-safe-rivet" />
        {children}
        <Handle />
      </div>
    </div>
  );
}
