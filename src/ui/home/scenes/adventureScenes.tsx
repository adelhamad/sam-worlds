// Scenes: World Tour and the two languages.
import { ArabicArt, FrenchArt, GlobeArt } from "../../tour/EmblemArt";
import { Layer, LINE, Prop, Still } from "./Layer";

const CLOUD = "M4 16a6 6 0 0 1 2-11.5a9 9 0 0 1 16-1.5a7 7 0 0 1 10 6a4 4 0 0 1 0 7Z";

function Cloud({ box, cls }: { box: readonly [number, number, number, number]; cls: string }) {
  return (
    <Layer box={box} cls={cls}>
      <path d={CLOUD} transform={`translate(${box[0] + 1} ${box[1] + 1}) scale(${box[2] / 40})`} fill="#fff" opacity="0.92" />
    </Layer>
  );
}

/** Pogo's globe turns to look around while a paper plane flies past. */
export function TourScene() {
  return (
    <>
      <Cloud box={[8, 14, 40, 22]} cls="hs-drift" />
      <Cloud box={[116, 42, 34, 19]} cls="hs-drift is-back" />
      <Prop box={[44, 14, 72, 82]} cls="hs-sway"><GlobeArt /></Prop>
      <Layer box={[62, 18, 36, 26]} cls="hs-fly">
        <path d="M65 31L95 21L82 41L77 34Z" fill="#fff" stroke={LINE} strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M77 34L95 21L74 32Z" fill="#cfe0ff" stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
      </Layer>
    </>
  );
}


const LETTERS = ["أ", "ب", "س"];

/** A warm evening street; Arabic letters float out of the bubble. */
export function ArabicScene() {
  return (
    <>
      <Still>
        <circle cx="30" cy="34" r="14" fill="#fff0b8" />
        <path d="M-160 100V66H-120V52H-90V66H-60V58A16 16 0 0 1-28 58V74H2V60H12V44H20V60H30V74H48V62A18 18 0 0 1 84 62V74H112V54H138V74H170V60A14 14 0 0 1 198 60V72H230V48H238V72H330V100Z" fill="#c9583f" opacity="0.55" />
        <path d="M-160 88Q80 76 330 88V104H-160Z" fill="#a9432f" />
      </Still>
      {LETTERS.map((letter, i) => (
        <Layer key={letter} box={[14 + i * 52, 30, 26, 30]} cls={`hs-letter is-${i + 1}`}>
          <text x={27 + i * 52} y="52" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff" stroke={LINE} strokeWidth="3" paintOrder="stroke" className="hs-arabic">{letter}</text>
        </Layer>
      ))}
      <Prop box={[42, 14, 76, 80]} cls="hs-talk"><ArabicArt /></Prop>
    </>
  );
}

/** Paris: the tower, a drifting balloon, and a chatty bubble. */
export function FrenchScene() {
  return (
    <>
      <Cloud box={[104, 10, 36, 20]} cls="hs-drift is-back" />
      <Still>
        <path d="M-160 82Q-60 68 40 80T330 76V104H-160Z" fill="#6fdc8a" stroke={LINE} strokeWidth="3" />
        <path d="M32 8V18M27 20H37M29 20L24 48H40L35 20ZM20 48H44M23 48L10 84H22Q32 62 42 84H54L41 48Z" fill="#e8b06a" stroke={LINE} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M18 66H46" stroke={LINE} strokeWidth="3" />
      </Still>
      <Layer box={[126, 28, 26, 38]} cls="hs-balloon">
        <path d="M139 30C147 30 151 36 150 42C149 48 144 51 142 54H136C134 51 129 48 128 42C127 36 131 30 139 30Z" fill="#ff5d73" stroke={LINE} strokeWidth="2.6" />
        <path d="M139 30C143 36 143 46 140 54H138C135 46 135 36 139 30Z" fill="#fff" />
        <path d="M135 58H143V64H135Z" fill="#c27434" stroke={LINE} strokeWidth="2.4" strokeLinejoin="round" />
      </Layer>
      <Prop box={[52, 18, 74, 78]} cls="hs-talk"><FrenchArt /></Prop>
    </>
  );
}
