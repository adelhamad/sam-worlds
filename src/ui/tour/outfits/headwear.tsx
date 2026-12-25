// What Pogo wears on his head: the crown and
// the goggles. Coordinates are on the 240×240 canvas of
// PogoArt.tsx: the head's top is y=56, the brows start at about y=66 and the eyes
// are centred on (92,110) and (148,110). Hats sit above the brows.
import { Pivot } from "../PogoFace";
import type { PogoMood } from "../pogoPoses";
import { gogglesSpot } from "./eyewearStates";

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

