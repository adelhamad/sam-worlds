// Drawings of the film "safety".
const line = { strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function Cake() {
  return (
    <svg className="pl-cake" viewBox="0 0 70 60" aria-hidden="true">
      <path d="M8 30h54v20c0 5-54 5-54 0z" fill="#c98a4b" stroke="#8a5a2b" strokeWidth="3" {...line} />
      <path d="M6 28c0-9 58-9 58 0 0 11-7 12-9 5-3 13-11 11-12 1-3 9-11 9-13 0-3 9-10 9-12-1-3 7-12 5-12-5z" fill="#ff8fb1" stroke="#cf5a80" strokeWidth="3" {...line} />
      <path d="M35 21v-9" stroke="#fff" strokeWidth="5" {...line} /><path d="M35 9c-4-3 0-8 0-8s4 5 0 8z" fill="#ffd166" />
    </svg>
  );
}

/** An open hand, like a paint print. */
export function HandPrint() {
  return (
    <svg viewBox="0 0 100 112" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round">
        <path d="M32 56 24 26M46 52 43 14M60 52 63 16M73 57 82 29" /><path d="M30 78 11 62" strokeWidth="17" />
      </g>
      <path d="M26 60c10-9 42-9 52 0 5 18 0 44-26 44S20 80 26 60z" fill="currentColor" />
    </svg>
  );
}

interface Body {
  x: number;
  s: number;
  shirt: string;
  deep: string;
  hair: string;
  skin: string;
  /** Which way the raised arm goes. */
  way: 1 | -1;
}

function Maker({ x, s, shirt, deep, hair, skin, way }: Body) {
  return (
    <g transform={`translate(${x} 214) scale(${s * way} ${s})`}>
      <path d="M-15-34v32M15-34v32" stroke="#33407a" strokeWidth="19" {...line} />
      <path d="M-25-2h15M9-2h16" stroke="#121a3a" strokeWidth="13" {...line} />
      <path d="M-24-84-42-50" stroke={deep} strokeWidth="15" {...line} />
      <path d="M-30-94c0-12 60-12 60 0l4 64c0 8-68 8-68 0z" fill={shirt} />
      <path d="M-16-96v24M16-96v24M-18-72h36v36h-36z" stroke="#ffd166" strokeWidth="6" fill="#ffd166" {...line} />
      <g className="pl-team-arm">
        <path d="M24-86 58-128" stroke={shirt} strokeWidth="16" {...line} />
        <circle cx="63" cy="-134" r="11" fill={skin} />
      </g>
      <circle cx="0" cy="-126" r="30" fill={skin} />
      <path d="M-31-126c-3-46 65-46 62 0-8-14-20-18-32-18-14 0-24 6-30 18z" fill={hair} />
      <circle cx="-8" cy="-122" r="3.6" fill="#121a3a" /><circle cx="13" cy="-122" r="3.6" fill="#121a3a" />
      <path d="M-8-110c5 8 17 8 22 0" fill="none" stroke="#121a3a" strokeWidth="4" {...line} />
    </g>
  );
}

/** A grown-up and a child: high five! */
export function TeamArt() {
  return (
    <svg className="pl-team" viewBox="0 0 320 230" aria-hidden="true">
      <ellipse cx="160" cy="216" rx="150" ry="11" fill="rgba(2,6,18,.4)" />
      <g className="pl-team-left"><Maker x={84} s={1.12} shirt="#ff7a59" deep="#c94d30" hair="#4a3322" skin="#e7a877" way={1} /></g>
      <g className="pl-team-right"><Maker x={222} s={0.98} shirt="#5fd68b" deep="#33a05f" hair="#2c2320" skin="#f0b98a" way={-1} /></g>
      <g className="pl-team-clap" stroke="#ffd166" strokeWidth="6" {...line}>
        <path d="M166 46V24M189 55l15-15M143 55l-15-15" />
      </g>
    </svg>
  );
}
