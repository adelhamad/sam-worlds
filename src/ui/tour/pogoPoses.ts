// Pogo's moods as data: which eyes, mouth, brows, antenna and props each one
// draws. The drawing lives in PogoArt.tsx / PogoFace.tsx / PogoProps.tsx, the
// motion in pogo.css, pogo-moods.css, pogo-arc.css, pogo-live.css, pogo-acts.css
// and pogo-missing.css.

export type PogoMood =
  | "idle" // breathing, blinking, antenna sway
  | "happy" // quick joyful hop (correct answer)
  | "cheer" // big celebration loop (lesson complete, combo)
  | "think" // curious head tilt (looking at the worked answer)
  | "wave" // greeting (hub banner, path)
  | "talk" // mouth moving while a speech bubble shows
  | "wow" // amazed (chest opens, new stamp)
  | "sleep" // dozing (locked / resting states)
  | "sad" // a miss: droopy, one tear — soft and short, then back to curious
  | "dizzy" // spiral eyes, stars circling (after a bump)
  | "zoom" // flying on the jet boots, arms forward
  | "splat" // squashed flat against the screen glass
  | "starry" // star-struck (Perfect Run)
  // the miss arc — a mistake registers, then gets fixed (see docs/POGO_COURSES.md)
  | "oops" // the moment of a miss: startled jolt, mittens to cheeks
  | "worried" // a second miss in the same slot: bitten lip, sweat drop, small tremble
  | "focus" // pulls himself together, points down at the worked answer
  | "determined" // the retry: leaning in, tongue tip out, effort marks
  | "relieved" // fixed it: "phew", wipes his brow
  | "proud" // ...then chest out, thumbs up
  | "whoa" // rapid guessing: one mitten raised flat, calm head shake
  // playing along
  | "giggle" // tapped: squeezed-shut eyes, belly laugh
  | "beckon" // the child has been still a while: a small wave down at the puzzle
  | "twirl" // combo of 5: turns all the way round
  | "flip" // combo of 8: a big jump with a flip
  // acting, for the adventure courses (pogo-acts.css)
  | "dig" // bent over the sand, scooping with both mittens
  | "sneak" // on tiptoe, paws up, eyes going sideways
  | "hero" // chest out, one mitten to the sky, cape in the wind
  // he misses Sam (home + notification pictures, pogo-missing.css; see feelings.ts)
  | "hopeful" // looking up with big shiny eyes, mittens together: "will you come?"
  | "teary" // the same eyes brim over: trembling lip, one tear welling up
  | "crying" // a comic fountain from both eyes, wide mouth, a puddle
  | "longing"; // quiet: ears down, gazing out for him, one mitten on the glass

export type Eyes = "open" | "arc" | "shut" | "squeeze" | "dizzy" | "star" | "big" | "cry";
export type MouthKind =
  | "smile" | "open" | "o" | "hmm" | "talk" | "snooze" | "frown" | "grin" | "oof" | "wavy"
  | "flat" | "tongue" | "bite" | "phew" | "smug" | "tremble" | "wail" | "small";
export type AntennaKind = "curve" | "straight" | "curl" | "droop";
export type BrowKind = "soft" | "ask" | "sad" | "high" | "bold" | "level" | "worry" | "firm" | "plead";
/** What the right mitten does beyond swinging: point a finger, a thumbs-up, or
    show its palm ("wait"). */
export type HandKind = "point" | "thumb" | "palm";

export interface Pose {
  eyes: Eyes;
  mouth: MouthKind;
  antenna: AntennaKind;
  brows?: BrowKind;
  sparkles?: boolean;
  party?: boolean;
  zzz?: boolean;
  /** A tear on the left cheek and a watery shine in the eyes. */
  tear?: boolean;
  /** Streams of tears from both eyes and the puddle they make (comic, not sad). */
  fountain?: boolean;
  /** Little stars circling the head. */
  orbit?: boolean;
  /** Jet-boot flames. */
  flames?: boolean;
  /** A sweat drop at the temple (worried; flicked off when relieved). */
  sweat?: boolean;
  /** Little "trying hard" strokes beside the head. */
  effort?: boolean;
  /** A puff of breath (the "phew"). */
  puff?: boolean;
  hand?: HandKind;
  /** A heap of sand at his feet with clods flying off it. */
  dirt?: boolean;
  /** A hero's cape, unless the outfit already has something on his back. */
  cape?: boolean;
}

export const POSES: Record<PogoMood, Pose> = {
  idle: { eyes: "open", mouth: "smile", antenna: "curve", brows: "soft" },
  happy: { eyes: "arc", mouth: "open", antenna: "curve", sparkles: true },
  cheer: { eyes: "arc", mouth: "grin", antenna: "curve", sparkles: true, party: true },
  think: { eyes: "open", mouth: "hmm", antenna: "curl", brows: "ask" },
  wave: { eyes: "open", mouth: "open", antenna: "curve", brows: "soft" },
  talk: { eyes: "open", mouth: "talk", antenna: "curve", brows: "soft" },
  wow: { eyes: "open", mouth: "o", antenna: "straight", brows: "high" },
  sleep: { eyes: "shut", mouth: "snooze", antenna: "droop", zzz: true },
  sad: { eyes: "open", mouth: "frown", antenna: "droop", brows: "sad", tear: true },
  dizzy: { eyes: "dizzy", mouth: "wavy", antenna: "curl", orbit: true },
  zoom: { eyes: "open", mouth: "grin", antenna: "droop", brows: "bold", flames: true },
  splat: { eyes: "squeeze", mouth: "oof", antenna: "curl" },
  starry: { eyes: "star", mouth: "grin", antenna: "straight", brows: "high", sparkles: true, party: true },
  oops: { eyes: "open", mouth: "o", antenna: "straight", brows: "high" },
  worried: { eyes: "open", mouth: "bite", antenna: "droop", brows: "worry", tear: true, sweat: true },
  focus: { eyes: "open", mouth: "flat", antenna: "straight", brows: "level", hand: "point" },
  determined: { eyes: "open", mouth: "tongue", antenna: "curve", brows: "firm", effort: true },
  relieved: { eyes: "shut", mouth: "phew", antenna: "curve", brows: "sad", sweat: true, puff: true },
  proud: { eyes: "open", mouth: "smug", antenna: "straight", brows: "high", sparkles: true, hand: "thumb" },
  whoa: { eyes: "open", mouth: "flat", antenna: "curve", brows: "level", hand: "palm" },
  giggle: { eyes: "squeeze", mouth: "grin", antenna: "curl" },
  beckon: { eyes: "open", mouth: "open", antenna: "curve", brows: "soft" },
  twirl: { eyes: "arc", mouth: "open", antenna: "curve", sparkles: true },
  flip: { eyes: "arc", mouth: "grin", antenna: "straight", sparkles: true, party: true },
  dig: { eyes: "open", mouth: "tongue", antenna: "curve", brows: "firm", dirt: true },
  sneak: { eyes: "open", mouth: "smug", antenna: "curl", brows: "ask" },
  hero: { eyes: "open", mouth: "grin", antenna: "straight", brows: "bold", sparkles: true, cape: true },
  hopeful: { eyes: "big", mouth: "smile", antenna: "curve", brows: "plead" },
  teary: { eyes: "big", mouth: "tremble", antenna: "droop", brows: "plead", tear: true },
  crying: { eyes: "cry", mouth: "wail", antenna: "droop", brows: "plead", fountain: true },
  longing: { eyes: "big", mouth: "small", antenna: "droop", brows: "plead" },
};

/** Stalk path from the head (120,60) and where its bulb ends up. */
export const ANTENNAS: Record<AntennaKind, { d: string; x: number; y: number }> = {
  curve: { d: "M120 60 C119 45 124 33 135 26", x: 139, y: 23 },
  straight: { d: "M120 60 L120 32", x: 120, y: 21 },
  curl: { d: "M120 60 L120 52 C120 41 138 41 138 28 C138 15 121 10 112 19", x: 108, y: 23 },
  droop: { d: "M120 60 C120 42 99 37 85 49", x: 81, y: 53 },
};

/** The same four, starting at the top of a hat (120,41) instead of the head. */
export const HAT_ANTENNAS: Record<AntennaKind, { d: string; x: number; y: number }> = {
  curve: { d: "M120 41 C119 32 124 24 133 18", x: 137, y: 15 },
  straight: { d: "M120 41 L120 23", x: 120, y: 12 },
  curl: { d: "M120 41 C120 31 137 32 137 21 C137 10 121 5 112 13", x: 108, y: 17 },
  droop: { d: "M120 41 C120 24 95 19 79 33", x: 75, y: 38 },
};

export const INK = "#24104f";
export const MOUTH = "#3d1463";
export const TONGUE = "#ff7fa8";
export const LIMB_LINE = "#5b3fd6";
export const STAR_D = "M0 -8 Q1.2 -1.2 8 0 Q1.2 1.2 0 8 Q-1.2 1.2 -8 0 Q-1.2 -1.2 0 -8 Z";
export const EYE_Y = 110;
export const OPEN_MOUTH_D = "M102 139 Q120 135 138 139 Q138 165 120 165 Q102 165 102 139 Z";
export const GRIN_MOUTH_D = "M96 137 Q120 131 144 137 Q144 169 120 169 Q96 169 96 137 Z";
/** The crying mouth: wide, round on top, wobbly below. */
export const WAIL_MOUTH_D = "M95 160 Q91 133 120 132 Q149 133 145 160 Q143 167 134 163 Q120 158 106 163 Q97 167 95 160 Z";
export const BODY_D = "M120 56 C162 56 188 92 192 140 C195 184 170 212 120 212 C70 212 45 184 48 140 C52 92 78 56 120 56 Z";
