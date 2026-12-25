// What Pogo wears on his head: hats (with a hole for the antenna), the crown,
// the goggles and the dark glasses. Coordinates are on the 240×240 canvas of
// PogoArt.tsx: the head's top is y=56, the brows start at about y=66 and the eyes
// are centred on (92,110) and (148,110). Hats sit above the brows.
import { Pivot } from "../PogoFace";
import type { PogoMood } from "../pogoPoses";
import { gogglesSpot, shadesSpot } from "./eyewearStates";

const HAT_CROWN = "M84 60 C84 44 92 33 105 35 Q113 36 120 39 Q127 36 135 35 C148 33 156 44 156 60 Q120 70 84 60 Z";
const HAT_BAND = "M83.6 53 Q120 64 156.4 53 L156 61 Q120 71 84 61 Z";
const HAT_BRIM = "M62 63 Q90 50 120 50 Q150 50 178 63 Q152 71 120 71 Q88 71 62 63 Z";

interface HatPaint {
  felt: string;
  light: string;
  edge: string;
  band: string;
  hole: string;
}

function Hat({ felt, light, edge, band, hole }: HatPaint) {
  return (
    <g strokeLinejoin="round">
      <path d={HAT_BRIM} fill={felt} stroke={edge} strokeWidth={2.4} />
      <path d="M72 61.5 Q96 53 120 53" fill="none" stroke={light} strokeWidth={2.6} strokeLinecap="round" opacity={0.7} />
      <path d={HAT_CROWN} fill={felt} stroke={edge} strokeWidth={2.4} />
      <path d="M91 50 C92 42 97 38.5 104 39.5" fill="none" stroke={light} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      <path d={HAT_BAND} fill={band} />
      {/* the hole his antenna comes out of */}
      <ellipse cx={120} cy={41.5} rx={9} ry={3.8} fill={hole} stroke={light} strokeWidth={1.8} />
    </g>
  );
}

export function ExplorerHat() {
  return (
    <g className="pgo-hat">
      <Hat felt="#c9974f" light="#f0cd8e" edge="#7a4f1f" band="#6b3f1d" hole="#3c2210" />
      {/* a little bone pinned to the band */}
      <g transform="translate(142 59) rotate(-14)" fill="#fff6e0">
        <rect x={-6} y={-1.8} width={12} height={3.6} rx={1.6} />
        <circle cx={-6.4} cy={-2} r={2.4} /><circle cx={-6.4} cy={2} r={2.4} />
        <circle cx={6.4} cy={-2} r={2.4} /><circle cx={6.4} cy={2} r={2.4} />
      </g>
    </g>
  );
}

export function Fedora() {
  return (
    <g className="pgo-hat">
      <g transform="rotate(-8 120 62)">
        <Hat felt="#56628f" light="#94a3d8" edge="#252c52" band="#ffb13d" hole="#1b2040" />
      </g>
    </g>
  );
}

export function SmallCrown() {
  return (
    <g className="pgo-hat" strokeLinejoin="round">
      <path d="M91 61 L87 37 L104 49 L120 39 L136 49 L153 37 L149 61 Q120 71 91 61 Z" fill="#ffcb3f" stroke="#a8640c" strokeWidth={2.4} />
      <path d="M91 54 Q120 64 149 54 L148.6 61 Q120 71 91.4 61 Z" fill="#f59f1e" />
      <path d="M95 50 L93 43" stroke="#fff3c4" strokeWidth={3} strokeLinecap="round" />
      <g stroke="#a8640c" strokeWidth={1.6}>
        <circle cx={87} cy={36} r={4} fill="#ffe28a" />
        <circle cx={120} cy={39} r={4} fill="#ffe28a" />
        <circle cx={153} cy={36} r={4} fill="#ffe28a" />
      </g>
      <circle cx={102} cy={60.5} r={2.8} fill="#ff6b8b" />
      <path d="M120 57 L124.6 62 L120 67 L115.4 62 Z" fill="#6ee7a8" />
      <circle cx={138} cy={60.5} r={2.8} fill="#ff6b8b" />
    </g>
  );
}

const LENS_XS = [92, 148] as const;

export function Goggles({ mood }: { mood: PogoMood }) {
  const spot = gogglesSpot(mood);
  return (
    <Pivot x={120} y={110} className={`pgo-goggles pgo-at-${spot}`}>
      {/* the strap runs back round the head; its ends sit differently up there */}
      <path
        d={spot === "on" ? "M68 108 L53 105 M172 108 L187 105" : "M68 114 Q60 122 57 132 M172 114 Q180 122 183 132"}
        fill="none" stroke="#4a2f86" strokeWidth={11} strokeLinecap="butt"
      />
      <path d="M113 108 Q120 103 127 108" fill="none" stroke="#b96a14" strokeWidth={8} strokeLinecap="round" />
      {LENS_XS.map((x) => (
        <g key={x}>
          <circle cx={x} cy={110} r={25} fill="#dff1ff" fillOpacity={spot === "on" ? 0.16 : 0.72} stroke="#8f4d0c" strokeWidth={9.5} />
          <circle cx={x} cy={110} r={25} fill="none" stroke="#ffb13d" strokeWidth={6} />
          <path d={`M${x - 16} 104 Q${x - 13} 95 ${x - 4} 93`} fill="none" stroke="#fff" strokeWidth={4.4} strokeLinecap="round" opacity={0.9} />
        </g>
      ))}
    </Pivot>
  );
}

export function DarkGlasses({ mood }: { mood: PogoMood }) {
  const spot = shadesSpot(mood);
  // See-through over the eyes; properly dark once they rest on the hat.
  const tint = spot === "on" || spot === "down" ? 0.58 : 0.94;
  return (
    <Pivot x={120} y={110} className={`pgo-shades pgo-at-${spot}`}>
      <path d="M70 101 L55 98 M170 101 L185 98" stroke="#17123a" strokeWidth={5} strokeLinecap="round" />
      <path d="M113 100 Q120 95 127 100" fill="none" stroke="#17123a" strokeWidth={5.5} strokeLinecap="round" />
      {LENS_XS.map((x) => (
        <g key={x}>
          <path
            d={`M${x - 21.5} 94 Q${x} 88 ${x + 21.5} 94 Q${x + 23} 128 ${x} 129 Q${x - 23} 128 ${x - 21.5} 94 Z`}
            fill="#1b1446" fillOpacity={tint} stroke="#17123a" strokeWidth={5} strokeLinejoin="round"
          />
          <path d={`M${x - 15} 99 L${x - 4} 97 L${x - 13} 111 Z`} fill="#fff" opacity={0.5} />
        </g>
      ))}
    </Pivot>
  );
}
