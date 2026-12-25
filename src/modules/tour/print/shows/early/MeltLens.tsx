// A round window into the hot nozzle: the string goes in at the top, turns
// soft and glowing, and comes out as a thin line.
export function MeltLens() {
  return (
    <svg className="pl-melt" viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <clipPath id="pl-melt-glass"><circle cx="100" cy="100" r="92" /></clipPath>
        <linearGradient id="pl-melt-warm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff7a59" /><stop offset="0.45" stopColor="#ff7a59" /><stop offset="0.72" stopColor="#ff9a2e" /><stop offset="1" stopColor="#ffd34d" />
        </linearGradient>
        <radialGradient id="pl-melt-glow"><stop offset="0" stopColor="#ffb84d" stopOpacity="0.85" /><stop offset="1" stopColor="#ff7a1a" stopOpacity="0" /></radialGradient>
      </defs>
      <g clipPath="url(#pl-melt-glass)">
        <rect width="200" height="200" fill="#16244f" />
        <rect y="176" width="200" height="24" fill="#8ea2dd" />
        {/* the metal, cut open */}
        <path d="M46-6h34v112L64 92H46zM154-6h-34v112l16-14h18z" fill="#cfd8f5" stroke="#6675a8" strokeWidth="3" />
        <path d="M34 72h46v36l13 34v12L50 112H34zM166 72h-46v36l-13 34v12l43-42h16z" fill="#f2c14e" stroke="#b98a24" strokeWidth="3" strokeLinejoin="round" />
        <ellipse className="pl-melt-pulse" cx="100" cy="118" rx="62" ry="54" fill="url(#pl-melt-glow)" />
        {/* the string, softening */}
        <path d="M84-8h32v112c0 14-9 22-9 38v18H93v-18c0-16-9-24-9-38z" fill="url(#pl-melt-warm)" />
        <g className="pl-melt-feed" stroke="#ffc3b1" strokeWidth="4" strokeLinecap="round">
          {[-20, 4, 28, 52, 76].map((y) => <path key={y} d={`M91 ${y}l18 7`} />)}
        </g>
        <g className="pl-melt-bubbles" fill="#fff0b8">
          <circle cx="94" cy="112" r="3.5" /><circle cx="107" cy="124" r="3" /><circle cx="99" cy="136" r="2.5" />
        </g>
        {/* the line it leaves */}
        <path className="pl-melt-line" d="M100 168H214" stroke="#ff8c45" strokeWidth="17" strokeLinecap="round" fill="none" />
        <circle cx="100" cy="166" r="9" fill="#ffd34d" />
      </g>
      <circle cx="100" cy="100" r="92" fill="none" stroke="#c9962b" strokeWidth="9" />
      <circle cx="100" cy="98" r="92" fill="none" stroke="#ffd166" strokeWidth="7" />
      <path d="M36 62c8-18 20-28 36-35" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}
