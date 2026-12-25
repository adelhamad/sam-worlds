// Scenes: World Tour, Fossil Hunters, Spy School, and the two languages.
import { ArabicArt, FrenchArt, GlobeArt, SkullShape, SpyArt } from "../../tour/EmblemArt";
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

/** A T. rex skull pops out of the dune, looks around, and a brush tidies the sand. */
export function FossilScene() {
  return (
    <>
      <Still>
        <circle cx="128" cy="26" r="13" fill="#fff0b8" />
        <path d="M-160 66L-90 66L-82 44L-58 44L-50 62L8 62L16 38L46 38L54 60L104 60L112 46L142 46L150 62L250 62L258 42L290 42L330 66V100H-160Z" fill="#d98b52" />
        <path d="M-160 74Q-60 58 30 70T190 66T330 72V100H-160Z" fill="#eab068" />
      </Still>
      <Layer box={[36, 19, 78, 74]} cls="hs-peek"><g transform="translate(36 15) scale(0.78)"><SkullShape /></g></Layer>
      <Still>
        <path d="M-160 84C-110 76-70 86-30 82C10 74 30 70 62 76C92 70 120 76 150 82C200 90 240 78 330 84V104H-160Z" fill="#f7cf8a" stroke={LINE} strokeWidth="3" />
        <path d="M22 86Q34 80 46 84M98 82Q110 79 122 84" fill="none" stroke="#fff0c4" strokeWidth="3" strokeLinecap="round" />
        <path d="M60 92H70M138 93H150M-6 93H2" stroke="#d89a4c" strokeWidth="3" strokeLinecap="round" />
        <g transform="translate(12 82) rotate(-18)" fill="#fff4dc" stroke={LINE} strokeWidth="2.2">
          <path d="M3 3H17A3.4 3.4 0 1 1 21 0A3.4 3.4 0 1 1 21 8A3.4 3.4 0 1 1 17 7H3A3.4 3.4 0 1 1-1 8A3.4 3.4 0 1 1-1 0A3.4 3.4 0 1 1 3 3Z" />
        </g>
      </Still>
      <Layer box={[108, 66, 24, 16]} cls="hs-puff">
        <circle cx="114" cy="76" r="4" fill="#fff0c4" /><circle cx="122" cy="71" r="3" fill="#fff0c4" /><circle cx="127" cy="77" r="2.4" fill="#fff0c4" />
      </Layer>
      <Layer box={[112, 36, 40, 48]} cls="hs-brush">
        <g transform="rotate(24 128 60)" stroke={LINE} strokeWidth="2.8" strokeLinejoin="round">
          <path d="M124 38Q128 34 132 38L131 58H125Z" fill="#ff9f43" />
          <path d="M119 57H137V64H119Z" fill="#c9d5e6" />
          <path d="M119 64H137L139 79Q134 76 131 80Q128 76 125 80Q122 76 117 79Z" fill="#fff0c4" />
        </g>
      </Layer>
    </>
  );
}

const BEAM = ["M18 62L48 16", "M48 16L82 82", "M82 82L112 20"];

/** A laser bounces from mirror to mirror while a small agent ducks and peeks. */
export function SpyScene() {
  return (
    <>
      <Still>
        <path d="M-160 80H330V104H-160Z" fill="#2c3178" />
        <path d="M-160 80H330" stroke={LINE} strokeWidth="3" />
        <path d="M-120 12H-80V50H-120ZM210 12H250V50H210Z" fill="#4a55b4" />
        <path d="M-40 88H20M60 92H96M180 90H240" stroke="#444ca0" strokeWidth="3" strokeLinecap="round" />
        <g strokeLinecap="round" fill="none" stroke="#ff5d73" opacity="0.28" strokeWidth="2.4">{BEAM.map((d) => <path key={d} d={d} />)}</g>
      </Still>
      {BEAM.map((d, i) => (
        <Layer key={d} box={[0, 0, 160, 100]} cls={`hs-beam is-${i + 1}`}>
          <path d={d} stroke="#ff5d73" strokeWidth="8" opacity="0.35" strokeLinecap="round" />
          <path d={d} stroke="#ff6f83" strokeWidth="4" strokeLinecap="round" />
          <path d={d} stroke="#ffe3e8" strokeWidth="1.5" strokeLinecap="round" />
        </Layer>
      ))}
      <Still>
        <g stroke={LINE} strokeWidth="3" strokeLinejoin="round">
          <path d="M6 58L18 50L28 66L16 74Z" fill="#c9d5e6" />
          <path d="M4 74H28L32 84H0Z" fill="#7c88ab" />
          <path d="M34 8H62V15H34Z" fill="#bfe9ff" />
          <path d="M68 83H96V90H68Z" fill="#bfe9ff" />
        </g>
        <path d="M39 11.5H48M73 86.5H82" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      </Still>
      <Layer box={[100, 4, 28, 28]} cls="hs-gem">
        <path d="M114 7L125 16L114 30L103 16Z" fill="#ffd166" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <path d="M109 15L114 11" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      </Layer>
      <Prop box={[102, 40, 58, 66]} cls="hs-duck"><SpyArt /></Prop>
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
