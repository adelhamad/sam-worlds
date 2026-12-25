// The outfits on Pogo's tiny head (PogoHead.tsx, 40×40, about 34 px on screen):
// one or two bold shapes each. Head: centre (20,24), radii 14×13.
import type { PogoOutfitId } from "./outfitIds";

function MiniHat({ felt, edge, band, tilt = 0 }: { felt: string; edge: string; band: string; tilt?: number }) {
  return (
    <g transform={`rotate(${tilt} 20 14)`} stroke={edge} strokeWidth={0.9} strokeLinejoin="round">
      <path d="M6.5 14.6 Q20 9 33.5 14.6 Q20 18.4 6.5 14.6 Z" fill={felt} />
      <path d="M12.5 13.5 C12.5 7.5 15 6 20 7.6 C25 6 27.5 7.5 27.5 13.5 Q20 16 12.5 13.5 Z" fill={felt} />
      <path d="M12.6 11.6 Q20 14.4 27.4 11.6 V13.6 Q20 16.2 12.6 13.6 Z" fill={band} stroke="none" />
    </g>
  );
}

const MINI_HATS: Partial<Record<PogoOutfitId, () => JSX.Element>> = {
  explorer: () => <MiniHat felt="#c9974f" edge="#7a4f1f" band="#6b3f1d" />,
  spy: () => <MiniHat felt="#56628f" edge="#252c52" band="#ffb13d" tilt={-8} />,
  royal: () => <path d="M12 14.5 L10.8 6.8 L16 10.2 L20 5.6 L24 10.2 L29.2 6.8 L28 14.5 Q20 17 12 14.5 Z" fill="#ffcb3f" stroke="#a8640c" strokeWidth={1} strokeLinejoin="round" />,
  coder: () => (
    <g>
      <path d="M8.6 18 Q10 13 14 11.5 M31.4 18 Q30 13 26 11.5" fill="none" stroke="#4a2f86" strokeWidth={2.4} />
      <g fill="#dff1ff" stroke="#f0962a" strokeWidth={2}><circle cx={15.4} cy={11} r={4} /><circle cx={24.6} cy={11} r={4} /></g>
    </g>
  ),
};

/** Colours of the band at his neck: [main, second (stripes)]. */
const MINI_NECK: Partial<Record<PogoOutfitId, [string, string?]>> = {
  explorer: ["#e5484d"], spy: ["#ecc78e"], royal: ["#fff8ea", "#d8345f"], checkers: ["#fff1e6", "#f0564f"],
  timekeeper: ["#f7f4ff"], traveller: ["#ff8b3d"], vest: ["#9b2242", "#ffc94d"], breton: ["#fbfaff", "#2c3f8f"],
};

export function HeadOutfit({ id }: { id: PogoOutfitId }) {
  const hat = MINI_HATS[id];
  const neck = MINI_NECK[id];
  return (
    <g>
      {neck && (
        <g fill="none" strokeWidth={4}>
          <path d="M10 33 Q20 38.5 30 33" stroke={neck[0]} strokeLinecap="round" />
          {neck[1] && <path d="M10 33 Q20 38.5 30 33" stroke={neck[1]} strokeDasharray="2.6 2.6" />}
        </g>
      )}
      {id === "timekeeper" && <path d="M20 35.4 L14.5 32 V39 Z M20 35.4 L25.5 32 V39 Z" fill="#f2487a" stroke="#8c1d45" strokeWidth={0.8} strokeLinejoin="round" />}
      {hat?.()}
    </g>
  );
}
