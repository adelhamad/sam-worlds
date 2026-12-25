// Print Lab on its course card: the printer builds a pawn, layer by layer.
import { reel, stack } from "../../tour/printStack";
import { Layer, LINE, Still } from "./Layer";

const PAWN = { piece: "P", x: 80, y: 78, color: "orange", h: 2.6, wide: 1.1, line: 1.8 } as const;

export function PrintScene() {
  return (
    <>
      <Still>
        {/* a shelf of earlier prints, and the bench */}
        <path d="M-10 42H36M126 34H172" stroke="#8a5a3a" strokeWidth="4" strokeLinecap="round" />
        {stack({ piece: "R", x: 10, y: 40, color: "violet", h: 1.7, wide: 0.7, line: 1.4 })}
        {stack({ piece: "B", x: 26, y: 40, color: "cream", h: 1.6, wide: 0.6, upTo: 11, line: 1.4 })}
        <path d="M-160 84H330V104H-160Z" fill="#a86a3c" />
        <path d="M-160 84H330" stroke={LINE} strokeWidth="3" />
        {/* frame and bed */}
        <g stroke={LINE} strokeWidth="2.8" strokeLinejoin="round">
          <path d="M42 12h8v72h-8zM110 12h8v72h-8z" fill="#c9d5e6" />
          <rect x="39" y="7" width="82" height="9" rx="4" fill="#5b6787" />
          <rect x="56" y="78" width="48" height="6" rx="2" fill="#5b6787" />
          <rect x="34" y="84" width="92" height="12" rx="5" fill="#ff9f43" />
        </g>
        <circle cx="45" cy="90" r="2.4" fill="#7ff0ff" stroke={LINE} strokeWidth="1.6" />
      </Still>
      <Layer box={[128, 56, 30, 30]} cls="hs-reel">{reel(143, 71, 13, "teal", 2.4)}</Layer>
      <Layer box={[55, 36, 50, 42]} cls="hs-print">{stack(PAWN)}</Layer>
      <Layer box={[46, 22, 68, 18]} cls="hs-gantry">
        <path d="M50 31H110" stroke={LINE} strokeWidth="4.4" />
        <g className="hs-head" stroke={LINE} strokeWidth="2.6" strokeLinejoin="round">
          <rect x="70" y="23" width="20" height="13" rx="4" fill="#6ea8ff" />
          <circle cx="80" cy="39" r="5" fill="#ffd166" stroke="none" opacity="0.55" />
          <path d="M75 36h10l-5 4z" fill="#ffd166" strokeWidth="2" />
          <path d="M76 28v2M84 28v2" strokeLinecap="round" />
        </g>
      </Layer>
    </>
  );
}
