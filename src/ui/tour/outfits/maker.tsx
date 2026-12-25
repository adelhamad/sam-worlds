// Print Lab: a work apron (a reel and a caliper in the pocket) and round safety
// glasses pushed up on his forehead, above the brows, so every mood still reads.
import type { PogoPaint } from "../PogoProps";

const CLOTH = "#1f7a80";
const HEM = "#0f4a52";
const STITCH = "#ffc24d";

export function MakerApron({ paint }: { paint: PogoPaint }) {
  return (
    <g className="pgo-apron">
      <g clipPath={paint.bodyClip}>
        {/* straps round the back, then the bib, kept under the widest grin */}
        <path d="M40 140 Q64 160 80 176 M200 140 Q176 160 160 176" fill="none" stroke={HEM} strokeWidth={11} />
        <path d="M74 171 Q120 184 166 171 L184 216 H56 Z" fill={CLOTH} stroke={HEM} strokeWidth={3} strokeLinejoin="round" />
        <path d="M80 177 Q120 189 160 177" fill="none" stroke={STITCH} strokeWidth={2.2} strokeDasharray="5 4" />
      </g>
      {/* caliper and reel stick out of the pocket */}
      <g stroke="#2b2358" strokeWidth={2} strokeLinejoin="round">
        <path d="M134 176 L142 175 L145 205 L137 206 Z" fill="#c9d5e6" />
        <path d="M134 176 L126 170 L127 180 L135 184 Z" fill="#c9d5e6" />
        <circle cx={104} cy={192} r={13} fill="#5b6787" />
        <circle cx={104} cy={192} r={9} fill="#ff9f43" />
        <circle cx={104} cy={192} r={3.6} fill="#fff4dc" />
      </g>
      <g clipPath={paint.bodyClip}>
        <path d="M84 193 H156 L153 214 Q120 222 87 214 Z" fill="#2a949a" stroke={HEM} strokeWidth={2.6} strokeLinejoin="round" />
        <path d="M89 198 H151 M120 198 V213" fill="none" stroke={STITCH} strokeWidth={2.2} strokeDasharray="5 4" />
      </g>
    </g>
  );
}

const LENS_XS = [98, 142] as const;

export function SafetyGlasses() {
  return (
    <g className="pgo-hat">
      <path d="M83 58 Q66 62 57 78 M157 58 Q174 62 183 78" fill="none" stroke="#c96a12" strokeWidth={7} strokeLinecap="round" />
      <path d="M112 53 Q120 48 128 53" fill="none" stroke="#c96a12" strokeWidth={5} strokeLinecap="round" />
      {LENS_XS.map((x) => (
        <g key={x}>
          <circle cx={x} cy={56} r={15} fill="#dff6ff" fillOpacity={0.78} stroke="#8f4d0c" strokeWidth={7} />
          <circle cx={x} cy={56} r={15} fill="none" stroke="#ffb13d" strokeWidth={4} />
          <path d={`M${x - 9} 53 Q${x - 7} 47 ${x - 1} 46`} fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}
