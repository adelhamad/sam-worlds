// The eight parts of the drawn printer, each in the printer's own coordinates
// (viewBox 0 0 400 350), so a part drops into its spot without any maths. The
// tray shows the same drawing through a window cut to the part's box.
import type { ReactNode } from "react";
import type { PartId } from "../../../../engine/print/types";
import { BED_REST, PART_BOX, tubePath } from "./geo2d";
import { INK, PLASTICS } from "./ink";

const [PLASTIC, PLASTIC_DEEP] = PLASTICS[0];

function Nozzle() {
  return (
    <>
      <path d="M161 158h18l-3 8-4 7h-4l-4-7z" fill={INK.brass} stroke={INK.brassDeep} strokeWidth="1.5" strokeLinejoin="round" />
      <rect className="pp-heat" x="152" y="144" width="36" height="16" rx="4" fill={INK.hot} />
      <rect x="142" y="80" width="56" height="66" rx="12" fill={INK.metalDeep} />
      <rect x="142" y="80" width="56" height="60" rx="12" fill={INK.metal} />
      <rect x="163" y="75" width="14" height="9" rx="3" fill={INK.metalDeep} />
      <path d="M151 118h38M151 126h38M151 134h38" stroke={INK.metalMid} strokeWidth="4" strokeLinecap="round" />
      <circle cx="160" cy="100" r="5" fill={INK.dark} />
      <circle cx="180" cy="100" r="5" fill={INK.dark} />
      <circle cx="161.6" cy="98.4" r="1.6" fill="#fff" />
      <circle cx="181.6" cy="98.4" r="1.6" fill="#fff" />
    </>
  );
}

function Bed() {
  return (
    <>
      <path d="M82 266h16l14-6h136l12 6h8" fill="none" stroke={INK.frameDeep} strokeWidth="9" strokeLinejoin="round" />
      <rect x="69" y="256" width="26" height="20" rx="6" fill={INK.brassDeep} />
      <rect x="69" y="254" width="26" height="18" rx="6" fill={INK.brass} />
      <rect x="258" y="256" width="13" height="18" rx="5" fill={INK.metalDeep} />
      <rect className="pp-warm" x="112" y="261" width="136" height="6" rx="3" fill={INK.hot} />
      <rect x="104" y={BED_REST} width="152" height="13" rx="6" fill={INK.metalDeep} />
      <rect x="104" y={BED_REST} width="152" height="8" rx="4" fill={INK.metal} />
    </>
  );
}

function Spool() {
  return (
    <g className="pp-roll">
      <circle cx="350" cy="150" r="46" fill={INK.frameDeep} />
      <circle cx="350" cy="150" r="43" fill={INK.frameLight} />
      <circle cx="350" cy="150" r="36" fill={PLASTIC} />
      <circle cx="350" cy="150" r="31" fill="none" stroke={PLASTIC_DEEP} strokeWidth="2" />
      <circle cx="350" cy="150" r="26" fill="none" stroke={PLASTIC_DEEP} strokeWidth="2" />
      <circle cx="350" cy="150" r="20" fill={INK.frameLight} />
      {[0, 120, 240].map((turn) => (
        <rect key={turn} x="345" y="105" width="10" height="34" rx="5" fill={INK.frameLight} transform={`rotate(${turn} 350 150)`} />
      ))}
      <circle cx="350" cy="150" r="9" fill={INK.dark} />
      <circle cx="350" cy="150" r="4" fill={INK.metal} />
    </g>
  );
}

function Tube({ dx }: { dx: number }) {
  return (
    <>
      <path className="pp-tube" d={tubePath(dx)} fill="none" stroke={INK.metalDeep} strokeWidth="13" strokeLinecap="round" />
      <path className="pp-tube" d={tubePath(dx)} fill="none" stroke="#eef2ff" strokeWidth="9" strokeLinecap="round" />
      <path className="pp-tube pp-feed" d={tubePath(dx)} fill="none" stroke={PLASTIC} strokeWidth="4" strokeLinecap="round" />
    </>
  );
}

function Rail() {
  return (
    <>
      <rect x="60" y="97" width="220" height="15" rx="6" fill={INK.metalDeep} />
      <rect x="60" y="95" width="220" height="12" rx="6" fill={INK.metal} />
      <path d="M72 101h196" stroke={INK.metalMid} strokeWidth="3" strokeDasharray="3 7" strokeLinecap="round" />
      <rect x="58" y="91" width="16" height="24" rx="5" fill={INK.hot} />
      <rect x="266" y="91" width="16" height="24" rx="5" fill={INK.hot} />
    </>
  );
}

function Screw() {
  return (
    <>
      <rect x="75" y="118" width="14" height="172" rx="5" fill={INK.metalMid} />
      <g className="pp-thread">
        {Array.from({ length: 17 }, (_, i) => (
          <path key={i} d={`M74 ${129 + i * 9.4}l16-5`} stroke="#eef2ff" strokeWidth="3.6" strokeLinecap="round" />
        ))}
      </g>
      <rect x="68" y="282" width="28" height="17" rx="5" fill={INK.dark} />
      <rect x="72" y="286" width="20" height="4" rx="2" fill={INK.frameLight} />
    </>
  );
}

function Fan() {
  return (
    <>
      <rect x="200" y="102" width="46" height="47" rx="11" fill={INK.frameDeep} />
      <rect x="200" y="101" width="46" height="44" rx="11" fill={INK.frameLight} />
      <circle cx="223" cy="123" r="18.5" fill={INK.darker} />
      <g className="pp-spin">
        {[0, 90, 180, 270].map((turn) => (
          <path key={turn} d="M223 123c-3-8 1-16 8-15.5 5 .5 5 8 1 11z" fill={INK.metal} transform={`rotate(${turn} 223 123)`} />
        ))}
      </g>
      <circle cx="223" cy="123" r="5" fill={INK.hot} />
    </>
  );
}

function Screen() {
  return (
    <>
      <rect x="118" y="297" width="104" height="42" rx="10" fill={INK.metalDeep} />
      <rect x="118" y="295" width="104" height="40" rx="10" fill={INK.metal} />
      <rect className="pp-glass" x="125" y="301" width="72" height="28" rx="6" fill={INK.darker} />
      <g className="pp-lit">
        <path d="M136 324h10l-2-4c-1-2-1-4 0-6a4 4 0 1 0-6 0c1 2 1 4 0 6z" fill={INK.glow} />
        <rect x="152" y="312" width="38" height="8" rx="4" fill="#35502a" />
        <rect className="pp-bar" x="152" y="312" width="38" height="8" rx="4" fill="#9ff07a" />
      </g>
      <circle cx="209" cy="315" r="7.5" fill={INK.hotDeep} />
      <circle cx="209" cy="313.5" r="7.5" fill={INK.hot} />
    </>
  );
}

/** One part; `is-awake` on any ancestor makes it move, glow or light up. */
export function PartArt({ part, dx = 0 }: { part: PartId; dx?: number }): ReactNode {
  switch (part) {
    case "nozzle": return <Nozzle />;
    case "bed": return <Bed />;
    case "spool": return <Spool />;
    case "tube": return <Tube dx={dx} />;
    case "rail": return <Rail />;
    case "screw": return <Screw />;
    case "fan": return <Fan />;
    default: return <Screen />;
  }
}

/** A part on its own (tray cards, teach rows). */
export function PartPicture({ part, className = "" }: { part: PartId; className?: string }) {
  const [x, y, w, h] = PART_BOX[part];
  return (
    <svg className={`pp-pic ${className}`} viewBox={`${x - 3} ${y - 3} ${w + 6} ${h + 6}`} aria-hidden="true">
      <PartArt part={part} />
    </svg>
  );
}

/** Only the outline of each part: the dashed empty place on the printer. */
const OUTLINE: Record<PartId, string> = {
  nozzle: "M154 80h32a12 12 0 0 1 12 12v42a12 12 0 0 1-9 11v9a4 4 0 0 1-4 4h-6l-3 8-4 7h-4l-4-7-3-8h-6a4 4 0 0 1-4-4v-9a12 12 0 0 1-9-11V92a12 12 0 0 1 12-12z",
  bed: "M110 250h140a6 6 0 0 1 6 6v3a6 6 0 0 1-6 6H110a6 6 0 0 1-6-6v-3a6 6 0 0 1 6-6z",
  spool: "M304 150a46 46 0 1 0 92 0a46 46 0 1 0-92 0zM341 150a9 9 0 1 0 18 0a9 9 0 1 0-18 0z",
  tube: "M164 80C188-4 356 18 355 108M176 80C196 16 344 30 343 108",
  rail: "M66 94h208a6 6 0 0 1 6 6v6a6 6 0 0 1-6 6H66a6 6 0 0 1-6-6v-6a6 6 0 0 1 6-6z",
  screw: "M80 118h4a5 5 0 0 1 5 5v162a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5V123a5 5 0 0 1 5-5z",
  fan: "M211 101h24a11 11 0 0 1 11 11v26a11 11 0 0 1-11 11h-24a11 11 0 0 1-11-11v-26a11 11 0 0 1 11-11zM205 124a18 18 0 1 0 36 0a18 18 0 1 0-36 0z",
  screen: "M128 295h84a10 10 0 0 1 10 10v24a10 10 0 0 1-10 10h-84a10 10 0 0 1-10-10v-24a10 10 0 0 1 10-10z",
};

export function PartGhost({ part }: { part: PartId }) {
  return <path className={`pp-ghost ${part === "tube" ? "is-line" : ""}`} d={OUTLINE[part]} />;
}
