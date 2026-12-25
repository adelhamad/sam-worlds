// The moth of the story (Harvard, 1947: a real one, found in a relay of the
// Mark II computer): it flutters in and sits down on the program.
export function Moth() {
  return (
    <span className="cd-moth" aria-hidden="true">
      <svg viewBox="0 0 100 80">
        <g stroke="#16123a" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
          <g className="cd-wing is-left">
            <path d="M48 38C34 8 8 8 8 26c0 14 16 22 40 18Z" fill="#f3d9a8" />
            <path d="M48 44C30 44 18 54 24 66c8 10 22-2 25-18Z" fill="#dcb27a" />
            <circle cx="25" cy="27" r="6" fill="#8b6cff" />
          </g>
          <g className="cd-wing is-right">
            <path d="M52 38C66 8 92 8 92 26c0 14-16 22-40 18Z" fill="#f3d9a8" />
            <path d="M52 44c18 0 30 10 24 22-8 10-22-2-25-18Z" fill="#dcb27a" />
            <circle cx="75" cy="27" r="6" fill="#8b6cff" />
          </g>
          <path d="M47 24C42 12 36 10 32 12M53 24c5-12 11-14 15-12" fill="none" />
          <rect x="43" y="24" width="14" height="40" rx="7" fill="#7a5a3a" />
        </g>
        <circle cx="47" cy="31" r="2.6" fill="#fff" />
        <circle cx="53" cy="31" r="2.6" fill="#fff" />
      </svg>
    </span>
  );
}
