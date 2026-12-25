// Pogo's two mittens held out as a bowl (lang-give), drawn on his own 240×240
// canvas so they sit exactly where his arms end. give-fx.css opens them as the
// thing comes near and closes them around it. In front of the gift, so it
// really rests in his hands.
import { STAR } from "./sparks";

function Mitt({ side }: { side: "l" | "r" }) {
  return (
    <g transform={side === "r" ? "translate(240 0) scale(-1 1)" : undefined}>
      <g className="lxg-mitt">
        <circle cx="85" cy="170" r="8.5" fill="#7d5ff5" stroke="#16123a" strokeWidth="3" />
        <path d="M80 178 C78 166 92 164 98 172 C104 180 114 182 121 182 C123 192 116 200 104 200 C90 200 81 192 80 178 Z" fill="#7d5ff5" stroke="#16123a" strokeWidth="3" strokeLinejoin="round" />
        <path d="M88 178 C92 174 97 181 103 185 C107 188 111 189 115 189" fill="none" stroke="#c9b8ff" strokeWidth="5" strokeLinecap="round" />
      </g>
    </g>
  );
}

export function PogoMitts() {
  return (
    <svg className="lxg-mitts" viewBox="0 0 240 240" aria-hidden="true" focusable="false">
      <Mitt side="l" />
      <Mitt side="r" />
    </svg>
  );
}

/** The gift lands: a ring and a crown of drops and stars. The same whatever was given. */
export function GiveSplash() {
  return (
    <span className="lxg-splash" aria-hidden="true">
      <b />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <svg key={i} viewBox="-8 -8 16 16" style={{ "--k": i } as React.CSSProperties}>
          {i % 2 ? <circle r="3.6" fill="#fff" stroke="#16123a" strokeWidth="1.2" /> : <path d={STAR} fill="#ffd166" stroke="#16123a" strokeWidth="1" strokeLinejoin="round" />}
        </svg>
      ))}
    </span>
  );
}
