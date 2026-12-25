// Drawings of the film "line".
import { FILMS1 } from "../../../../../strings/print/films1";
import { Tag } from "../kit/art";

const T = FILMS1.line;

/** A grain of rice (2 mm thick) and a printed line (0.4 mm), to scale. */
export function RiceAndLine() {
  return (
    <div className="pl-rice">
      <svg viewBox="0 0 300 210" aria-hidden="true">
        <defs>
          <linearGradient id="pl-rice-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffdf4" /><stop offset="1" stopColor="#d9cba6" /></linearGradient>
        </defs>
        <g className="pl-rice-grain">
          <path d="M34 78c10-34 60-46 118-46 62 0 108 14 116 42 4 14-6 22-16 28-28 18-66 22-104 22-60 0-124-12-114-46z" fill="url(#pl-rice-skin)" stroke="#b6a57c" strokeWidth="3" />
          <path d="M60 66c26-14 78-20 130-14" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
          <path d="M70 98c40 10 110 10 158-4" fill="none" stroke="#c6b88f" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g className="pl-rice-line">
          <path d="M22 172H278" stroke="#5b3fd6" strokeWidth="18.4" strokeLinecap="round" />
          <path d="M22 171H278" stroke="#8b6cff" strokeWidth="15" strokeLinecap="round" />
          <path d="M22 167H276" stroke="#c9bbff" strokeWidth="3.6" strokeLinecap="round" />
        </g>
        <g className="pl-rice-size" stroke="#ffd166" strokeWidth="4" strokeLinecap="round" fill="none">
          <path d="M288 32v92M280 32h16M280 124h16" /><path d="M292 162v18" strokeWidth="6" />
        </g>
      </svg>
      <span className="pl-rice-a"><Tag>{T.rice}</Tag></span>
      <span className="pl-rice-b"><Tag>{T.plastic}</Tag></span>
    </div>
  );
}

/** The cooling fan: tap it and it blows. */
export function FanKey({ on, done, onTap, label }: { on: boolean; done: boolean; onTap: () => void; label: string }) {
  return (
    <button type="button" className={`pl-fan ${on ? "is-on" : ""} ${done ? "is-done" : ""}`} aria-label={label} data-testid="film-fan" onClick={onTap}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <rect x="6" y="10" width="108" height="108" rx="26" fill="#0e8fa6" />
        <rect x="6" y="4" width="108" height="106" rx="26" fill="#22d3ee" />
        <circle cx="60" cy="57" r="44" fill="#0f1a3c" />
        <g className="pl-fan-blades">
          {[0, 72, 144, 216, 288].map((a) => <path key={a} d="M60 57c-3-14-1-30 12-38 9 9 8 26-4 40z" fill="#dfe6fb" transform={`rotate(${a} 60 57)`} />)}
        </g>
        <circle cx="60" cy="57" r="10" fill="#ff9f43" />
      </svg>
      <svg className="pl-fan-wind" viewBox="0 0 160 90" aria-hidden="true">
        {[["M150 18H50c-18 0-18-16-4-14", 0], ["M156 44H14", 1], ["M150 70H60c-18 0-18 16-4 14", 2]].map(([d, i]) => (
          <path key={i} d={d as string} pathLength="1" style={{ animationDelay: `${Number(i) * 0.12}s` }} />
        ))}
      </svg>
    </button>
  );
}
