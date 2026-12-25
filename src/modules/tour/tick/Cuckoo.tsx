// The payoff of every "turn the hands": a little door on top of the clock and a
// bird that pops out of it.
export function Cuckoo() {
  return (
    <span className="tk-cuckoo" aria-hidden="true">
      <svg viewBox="0 0 120 110">
        <g stroke="#16123a" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M14 104V52L60 12l46 40v52Z" fill="#a8653a" />
          <path d="M4 56 60 6l56 50" fill="none" stroke="#ffd166" strokeWidth="11" />
          <path d="M34 104V66a26 26 0 0 1 52 0v38Z" fill="#241640" />
          <g className="tk-bird">
            <path d="M38 78c0-16 10-25 22-25s23 9 23 25-10 24-23 24-22-8-22-24Z" fill="#ff9f43" />
            <path d="M46 88c6 8 20 8 28 0-2 9-8 14-14 14s-12-5-14-14Z" fill="#ffe3b8" strokeWidth="3" />
            <path d="M54 53c0-9 4-11 8-12-1 4 0 5 5 4-2 4-3 6-4 9" fill="#ff9f43" strokeWidth="4" />
            <circle cx="52" cy="70" r="4.6" fill="#16123a" stroke="none" />
            <circle cx="69" cy="70" r="4.6" fill="#16123a" stroke="none" />
            <path className="tk-beak" d="M53 78h15l-7.500 12Z" fill="#ffd166" strokeWidth="4" />
          </g>
        </g>
      </svg>
    </span>
  );
}
