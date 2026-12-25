// A friend on a card: a head-and-shoulders toy drawn from its `Suspect` look.
// Original parametric SVG, viewBox 0 0 100 100. Hats and extras are exported as
// plain groups so the clue pictures show exactly the same things.
import type { Coat, Extra, Hair, Hat, Suspect } from "../../../../engine/mech/spy-suspect/looks";

const INK = "#16123a";
const LINE = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const SOFT = { fill: "none", stroke: "#fff", strokeWidth: 3, strokeLinecap: "round", opacity: 0.55 } as const;

const COAT_COLOUR: Record<Coat, string> = { red: "#e8455a", blue: "#3f7bf0", green: "#55b948", yellow: "#ffc933" };
const HAIR_COLOUR: Record<Hair, string> = { black: "#332b52", orange: "#f27a2c", yellow: "#ffd84d", white: "#f4f2ff" };
const SKIN = ["#ffdcc0", "#f3c199", "#dfa273", "#c08050", "#9a6240", "#7c4c33"];
const ALIEN_SKIN = ["#b99cff", "#8fe3c4", "#ff9fc4"];

export function HatArt({ hat }: { hat: Hat }) {
  switch (hat) {
    case "top": return (
      <g>
        <path d="M34 27 L31 3 Q50 -2 69 3 L66 27Z" fill="#7a55ea" {...LINE} />
        <path d="M33.4 19 Q50 24 66.6 19 L66 28 H34Z" fill="#ffd166" {...LINE} strokeWidth={2.4} />
        <rect x="20" y="26" width="60" height="8" rx="4" fill="#7a55ea" {...LINE} />
        <path d="M38 7 L39 15" {...SOFT} />
      </g>
    );
    case "cap": return (
      <g>
        <path d="M26 33 C25 5 75 5 74 33 Z" fill="#ff8a3d" {...LINE} />
        <path d="M54 32 C66 24 92 25 97 34 C90 39 68 39 54 36Z" fill="#e0621c" {...LINE} />
        <path d="M50 12 C44 16 42 24 42 33" fill="none" stroke={INK} strokeWidth="2" opacity="0.5" />
        <circle cx="50" cy="11.5" r="3.4" fill="#fff" {...LINE} strokeWidth={2.4} />
        <path d="M32 24 Q34 17 39 14.5" {...SOFT} />
      </g>
    );
    case "beanie": return (
      <g>
        <circle cx="50" cy="8" r="7" fill="#fff" {...LINE} />
        <path d="M26 30 C26 8 74 8 74 30 Z" fill="#ff6fae" {...LINE} />
        <path d="M31 21 Q50 14 69 21" fill="none" stroke="#fff" strokeWidth="4" />
        <rect x="22" y="25" width="56" height="11" rx="5.5" fill="#fff" {...LINE} />
        <path d="M33 26 V35 M44 26 V35 M56 26 V35 M67 26 V35" stroke={INK} strokeWidth="2" opacity="0.45" />
      </g>
    );
    case "party": return (
      <g>
        <path d="M50 3 L70 32 Q50 39 30 32 Z" fill="#5fd06a" {...LINE} />
        <path d="M41.5 16 L62 21 M35.5 25 L67 29" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <path d="M50 3 L70 32 Q50 39 30 32 Z" fill="none" {...LINE} />
        <circle cx="50" cy="4" r="5.5" fill="#ffd166" {...LINE} strokeWidth={2.6} />
      </g>
    );
  }
}

export function GlassesArt() {
  return (
    <g>
      <path d="M22 45 L30 46 M70 46 L78 45" fill="none" {...LINE} strokeWidth={3.6} />
      <circle cx="39.5" cy="47" r="9.5" fill="rgba(255,255,255,0.5)" {...LINE} strokeWidth={4} />
      <circle cx="60.5" cy="47" r="9.5" fill="rgba(255,255,255,0.5)" {...LINE} strokeWidth={4} />
      <path d="M48.5 45 Q50 43 51.5 45" fill="none" {...LINE} strokeWidth={4} />
    </g>
  );
}

export function MoustacheArt() {
  return (
    <path d="M50 57 C45 52 35 55 28 53 C30 62 42 66 50 61 C58 66 70 62 72 53 C65 55 55 52 50 57Z"
      fill="#5b3a2a" stroke="#fff3dc" strokeWidth="4.5" strokeLinejoin="round" paintOrder="stroke" />
  );
}

export function ScarfArt() {
  return (
    <g>
      <path d="M58 76 L73 98 L60 102 L50 80Z" fill="#ff8fc7" {...LINE} />
      <path d="M61 87 L68 84.5" stroke="#fff" strokeWidth="4" />
      <path d="M27 69 Q50 80 73 69 Q78 75 73 81 Q50 92 27 81 Q22 75 27 69Z" fill="#ff8fc7" {...LINE} />
      <path d="M36 74 L34 84 M50 77.5 V87 M64 74 L66 84" stroke="#fff" strokeWidth="5" />
    </g>
  );
}

export function BagArt() {
  return (
    <g>
      <path d="M27 76 Q48 88 74 90" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <path d="M27 76 Q48 88 74 90" fill="none" stroke="#a8683a" strokeWidth="3.6" strokeLinecap="round" />
      <rect x="66" y="77" width="30" height="24" rx="6" fill="#c98550" {...LINE} />
      <path d="M66 83 Q66 77 72 77 H90 Q96 77 96 83 Q88 91 81 91 Q74 91 66 83Z" fill="#a8683a" {...LINE} strokeWidth={2.6} />
      <circle cx="81" cy="90.5" r="3" fill="#ffd166" {...LINE} strokeWidth={2} />
    </g>
  );
}

const EXTRA_ART: Record<Extra, () => React.JSX.Element> = { glasses: GlassesArt, moustache: MoustacheArt, scarf: ScarfArt, bag: BagArt };

export function ExtraArt({ extra }: { extra: Extra }) {
  const Art = EXTRA_ART[extra];
  return <Art />;
}

/** The hair behind the head (seen under every hat) and the fringe in front. */
function HairBack({ style, fill }: { style: number; fill: string }) {
  if (style === 0) return <path d="M25 56 C18 14 82 14 75 56 Z" fill={fill} {...LINE} />;
  if (style === 1) return <path d="M22 74 C12 12 88 12 78 74 Q70 79 64 74 L36 74 Q30 79 22 74Z" fill={fill} {...LINE} />;
  if (style === 2) return (
    <path d="M27 62 A9 9 0 0 1 20 47 A9 9 0 0 1 23 32 A11 11 0 0 1 36 20 A13 12 0 0 1 64 20 A11 11 0 0 1 77 32 A9 9 0 0 1 80 47 A9 9 0 0 1 73 62Z" fill={fill} {...LINE} />
  );
  return (
    <g fill={fill} {...LINE}>
      <circle cx="19" cy="45" r="11" /><circle cx="81" cy="45" r="11" />
      <path d="M26 50 C20 15 80 15 74 50 Z" />
    </g>
  );
}

const FRINGE = [
  "M28 42 C27 22 73 22 72 42 C66 40 60 36 57 32 C50 38 38 41 28 42Z",
  "M28 43 C27 21 73 21 72 43 C70 37 66 35 50 35 C34 35 30 37 28 43Z",
  "M28 41 C26 22 74 22 72 41 Q67 35 62 38 Q56 32 50 37 Q44 32 38 38 Q33 35 28 41Z",
  "M28 43 C26 22 74 22 72 43 C66 40 54 38 50 29 C46 38 34 40 28 43Z",
];

function Face({ alien, moustache }: { alien: boolean; moustache: boolean }) {
  return (
    <g>
      {alien ? (
        <g>
          <circle cx="39.5" cy="47" r="7" fill="#fff" {...LINE} strokeWidth={2.4} />
          <circle cx="60.5" cy="47" r="7" fill="#fff" {...LINE} strokeWidth={2.4} />
          <circle cx="40.5" cy="47.5" r="3.8" fill={INK} /><circle cx="59.5" cy="47.5" r="3.8" fill={INK} />
        </g>
      ) : (
        <g fill={INK}><ellipse cx="40.5" cy="47" rx="3.6" ry="4.6" /><ellipse cx="59.5" cy="47" rx="3.6" ry="4.6" /></g>
      )}
      <circle cx="41.8" cy="45.3" r="1.4" fill="#fff" /><circle cx="60.8" cy="45.3" r="1.4" fill="#fff" />
      <ellipse cx="33" cy="56" rx="4" ry="2.6" fill="#ff6f91" opacity="0.45" /><ellipse cx="67" cy="56" rx="4" ry="2.6" fill="#ff6f91" opacity="0.45" />
      {!moustache && <path d="M42 57 Q50 66 58 57" fill="none" {...LINE} />}
    </g>
  );
}

function Feelers({ skin }: { skin: string }) {
  return (
    <g>
      <path d="M29 42 Q15 40 12 27 M71 42 Q85 40 88 27" fill="none" {...LINE} strokeWidth={7} />
      <path d="M29 42 Q15 40 12 27 M71 42 Q85 40 88 27" fill="none" stroke={skin} strokeWidth="2.6" />
      <circle cx="12" cy="24" r="6" fill="#ffd166" {...LINE} /><circle cx="88" cy="24" r="6" fill="#ffd166" {...LINE} />
    </g>
  );
}

function Coat({ colour }: { colour: string }) {
  return (
    <g>
      <path d="M9 104 C9 82 24 73 50 73 C76 73 91 82 91 104Z" fill={colour} {...LINE} />
      <path d="M38 73 L50 88 L62 73" fill="#fff" {...LINE} strokeWidth={2.6} />
      <path d="M50 88 V102" stroke={INK} strokeWidth="2.4" />
      <path d="M18 92 Q21 84 29 81" {...SOFT} />
    </g>
  );
}

/** Coat alone, for the clue pictures. */
export function CoatArt({ coat }: { coat: Coat }) {
  return (
    <g>
      <path d="M36 20 L14 32 L4 62 L20 68 L26 54 V92 H74 V54 L80 68 L96 62 L86 32 L64 20Z" fill={COAT_COLOUR[coat]} {...LINE} strokeWidth={5} />
      <path d="M36 20 L50 42 L64 20Z" fill="#fff" {...LINE} strokeWidth={4} />
      <path d="M50 42 V92" stroke={INK} strokeWidth="4" />
      <circle cx="58" cy="58" r="3" fill={INK} /><circle cx="58" cy="74" r="3" fill={INK} />
    </g>
  );
}

/** Hair alone, on a plain dummy head. */
export function HairOnly({ hair }: { hair: Hair }) {
  return (
    <g transform="translate(-14 -18) scale(1.28)">
      <HairBack style={1} fill={HAIR_COLOUR[hair]} />
      <ellipse cx="50" cy="47" rx="22" ry="21" fill="#d6dcf5" {...LINE} />
      <path d={FRINGE[1]} fill={HAIR_COLOUR[hair]} {...LINE} />
    </g>
  );
}

export interface FriendProps {
  who: Suspect;
  /** Raises an arm and waves. */
  wave?: boolean;
  className?: string;
}

export function Friend({ who, wave = false, className = "" }: FriendProps) {
  const skin = who.alien ? ALIEN_SKIN[who.skin % ALIEN_SKIN.length] : SKIN[who.skin % SKIN.length];
  const hair = HAIR_COLOUR[who.hair];
  const has = (extra: Extra) => who.extras.includes(extra);
  // Without a hat the hair (curls are tall enough) stands up a little more.
  const puff = who.hat || who.style === 2 ? undefined : "translate(0 -9.5) scale(1 1.17)";
  return (
    <svg viewBox="0 -6 100 106" preserveAspectRatio="xMidYMax meet" className={className} aria-hidden="true" focusable="false">
      <g transform={puff}><HairBack style={who.style} fill={hair} /></g>
      {who.alien && <Feelers skin={skin} />}
      {wave && (
        <g className="spy-suspect-arm">
          <path d="M20 98 L11 74" stroke={INK} strokeWidth="19" strokeLinecap="round" />
          <path d="M20 98 L11 74" stroke={COAT_COLOUR[who.coat]} strokeWidth="13" strokeLinecap="round" />
          <circle cx="10" cy="65" r="8.5" fill={skin} {...LINE} />
        </g>
      )}
      <rect x="42" y="62" width="16" height="16" rx="6" fill={skin} {...LINE} />
      <Coat colour={COAT_COLOUR[who.coat]} />
      {has("bag") && <BagArt />}
      {has("scarf") && <ScarfArt />}
      <ellipse cx="50" cy="48" rx={who.alien ? 24 : 22} ry="21" fill={skin} {...LINE} />
      <Face alien={who.alien} moustache={has("moustache")} />
      <path d={FRINGE[who.style % FRINGE.length]} transform={puff && "translate(0 -10) scale(1 1.22)"} fill={hair} {...LINE} strokeWidth={2.6} />
      {has("moustache") && <MoustacheArt />}
      {has("glasses") && <GlassesArt />}
      {who.hat && <HatArt hat={who.hat} />}
    </svg>
  );
}
