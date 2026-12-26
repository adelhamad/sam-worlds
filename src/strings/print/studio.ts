// Print Lab — words of the studio "My Chess Set". For a 7-year-old: short, warm
// and true; the grown-up card may use the words of a real slicer. No emoji,
// never "wrong" or "fail".
import type { StudioColor, StudioDesign, StudioFoot } from "../../engine/print/design";
import type { CheckLamp, DesignReport } from "../../engine/print/designCheck";
import type { StudioHead } from "../../engine/print/designHeads";
import type { AskSlot, PieceName } from "../../engine/print/types";
import { persona } from "../../persona.config";

const guide = persona.guide;

const PIECE: Record<PieceName, string> = { pawn: "Pawn", rook: "Rook", bishop: "Bishop", knight: "Knight", queen: "Queen", king: "King" };
const MANY: Record<PieceName, string> = { pawn: "pawns", rook: "rooks", bishop: "bishops", knight: "knights", queen: "queen", king: "king" };

const HEAD: Record<StudioHead, string> = {
  ball: "Ball", hat: "Hat", gem: "Gem", castle: "Castle", roof: "Roof", turret: "Turret", mitre: "Bishop's hat", drop: "Drop", onion: "Onion",
  horse: "Horse", unicorn: "Unicorn", dragon: "Dragon", crown: "Crown", points: "Star", pearls: "Pearls", cross: "Cross", heart: "Heart", orb: "Ball",
};
/** The same heads, described to an AI. */
const HEAD_ASK: Record<StudioHead, string> = {
  ball: "a smooth ball", hat: "a round hat with a wide brim", gem: "a pointed gem with a flat top",
  castle: "a castle wall", roof: "a castle wall with a pointed roof in the middle", turret: "a castle wall with a smaller tower on top",
  mitre: "a pointed bishop's hat with a cut in it", drop: "a drop that ends in a point", onion: "an onion dome with a thin tip",
  horse: "a horse's head", unicorn: "a horse's head with one horn", dragon: "a horse's head with spikes down its back",
  crown: "a crown with 8 points and a small ball in the middle", points: "a crown with 5 tall points", pearls: "a crown with 8 little balls round the rim",
  cross: "a crown with a cross", heart: "a crown with a heart", orb: "a crown with a ball on a short stem",
};

function aboutTime(minutes: number): string {
  if (minutes < 60) return `about ${minutes} minutes`;
  const hours = `about ${Math.floor(minutes / 60)} h`;
  return minutes % 60 ? `${hours} ${minutes % 60} min` : hours;
}

const FOOT: Record<StudioFoot, string> = { step: "Step", bell: "Bell", bowl: "Bowl" };
const FOOT_ASK: Record<StudioFoot, string> = { step: "like a round step", bell: "like a bell", bowl: "round underneath" };

export const STUDIO = {
  title: "My Chess Set",
  piece: PIECE,
  back: "Back",
  close: "Close",

  card: {
    kicker: "Your studio",
    line: "Chess pieces, a Magic Piece and toys. Print them for real!",
    go: "Open my studio",
    fresh: (piece: PieceName) => `New: you can make a ${piece} now!`,
    float: "My Chess Set",
  },

  shelf: {
    hello: "Pick a piece and make it yours!",
    fresh: (piece: PieceName) => `Your ${PIECE[piece]} is ready to design!`,
    allPrinted: "A whole chess set. YOU made it!",
    printed: (count: number) => `${count} of 6 printed`,
    locked: (unit: number) => `Unit ${unit}`,
    lockedLine: (piece: PieceName, unit: number) => `Finish unit ${unit} to open the ${PIECE[piece]}.`,
    open: (name: string) => `Design ${name}`,
    isPrinted: "printed",
    set: "The whole set",
  },

  stations: { design: "Design", check: "Check", print: "Print", save: "Save", ask: "Ask an AI" },

  design: {
    tools: { size: "Height", foot: "Foot", neck: "Neck", rings: "Rings", head: "Top", notches: "Gaps", color: "Colour", own: "Draw" },
    mm: (mm: number) => `${mm} mm`,
    less: "Less",
    more: "More",
    help: {
      size: "How tall? Slide the ruler!",
      foot: "The light square is a real chess square.",
      neck: "Thin is pretty. Thick is strong.",
      rings: "How many rings?",
      head: "What is on top?",
      notches: "How many gaps in the castle wall?",
      color: "Which plastic will you load?",
      own: "Paint the outline. It spins into your piece!",
    },
    feet: FOOT,
    heads: HEAD,
    colors: { violet: "Violet", coral: "Coral", gold: "Gold", mint: "Mint", sky: "Sky", white: "White", night: "Night" } satisfies Record<StudioColor, string>,
    ownOn: "My outline",
    ownOff: "Use the sliders",
    ownStart: "Draw my own",
    ownLocked: "Finish unit 6, Spin a Piece, to draw your own.",
    ownRow: (row: number) => `Outline, row ${row} from the foot`,
    again: "Start again",
    name: "Name your piece",
    nameOk: "That's its name!",
    nameHint: "Give it a name",
    preview: (piece: PieceName) => `Your ${PIECE[piece]} in 3D. Drag to turn it.`,
    square: "chess square: 50 mm",
  },

  check: {
    busy: "The machine is looking…",
    good: "All lamps are green. Ready to print!",
    amber: (count: number) => (count === 1 ? "One lamp is amber. Tap it to see where!" : `${count} lamps are amber. Tap one to see where!`),
    label: { stand: "Stands on a flat foot", neck: "The neck is strong", slope: "Nothing hangs in the air", square: "Fits a chess square", printer: "Fits the printer" } satisfies Record<CheckLamp["id"], string>,
    amberLabel: { stand: "Will it stand?", neck: "The neck is thin", slope: "This part hangs in the air", square: "Too wide for its square", printer: "Too big for the printer" } satisfies Record<CheckLamp["id"], string>,
    advice: {
      round: "A round foot rocks, and it cannot stick. Pick a flat foot.",
      narrow: "Tall on a small foot tips over. Make the foot wider.",
      neck: "Under 4 mm it can snap. Make it thicker.",
      slope: "Plastic cannot lie on air. Make this part slope gently.",
      square: "Its neighbours need room too. Make the foot 37 mm or less.",
      printer: "Make it smaller, so it fits on the plate.",
    } satisfies Record<NonNullable<CheckLamp["why"]>, string>,
    where: "It is here!",
    fine: "This one is fine.",
    fix: "Change it",
    ok: "green",
    notOk: "amber",
  },

  print: {
    start: "Print it!",
    again: "Print again",
    layers: (count: number) => `${count} layers`,
    layer: (now: number, all: number) => `Layer ${now} of ${all}`,
    thin: "Each layer is 0.2 mm thin.",
    time: aboutTime,
    grams: (grams: number) => `about ${grams} ${grams === 1 ? "gram" : "grams"}`,
    guess: "This is our guess for a real printer. Here it goes much faster!",
    inside: "Slide to look at every layer!",
    slider: "Look at a layer",
    view: "Your piece in the printer",
  },

  save: {
    gateTitle: "Bring your grown-up!",
    gate: "A real printer is hot. You two do this part together.",
    gateGo: "We are both here!",
    title: "Save for the real printer",
    file: "Save the file",
    after: { saved: "Saved! Now open it on the computer.", shared: "Sent! Now open it on the computer.", none: "The file could not be saved here. Try another browser." },
    lamps: (count: number) => (count === 1 ? "1 lamp is amber. You can still save it." : `${count} lamps are amber. You can still save it.`),
    look: "Look",
    printed: "We printed it!",
    printedSure: "Is it real? Is it in your hand?",
    yes: "Yes, I am holding it!",
    notYet: "Not yet",
    printedDone: "Printed for real!",
    reward: (dust: number) => `+${dust} Star Dust. You made a real thing!`,
    grownUp: "For the grown-up",
    steps: (report: DesignReport) => [
      "Open the STL file in your printer's slicer: Orca, Flash Studio, Bambu Studio or PrusaSlicer. Units are mm.",
      "PLA plastic, 0.2 mm layers, 15 % infill, standing up as it is.",
      report.tall > report.contact * 2.2 ? "It is tall for its foot: add a brim." : "It should hold without a brim.",
      report.lamps.some((lamp) => lamp.id === "slope" && !lamp.ok) ? "Turn supports ON: the check found a part that hangs in the air." : "Supports: off. The check found nothing that needs them.",
    ],
    set: "Print the whole set",
  },

  set: {
    title: "The whole set",
    why: "One player needs 16 pieces. Print them all again in a second colour, and two can play!",
    times: (count: number) => `${count} ×`,
    many: (piece: PieceName, count: number) => `${count} ${MANY[piece]}`,
    note: "One file for each kind. In the slicer, make as many copies as you need.",
    save: (piece: PieceName) => `Save the ${PIECE[piece]} file`,
    all: "Save all my files",
    more: (count: number) => (count === 1 ? "1 more piece to open on your path." : `${count} more pieces to open on your path.`),
  },

  ask: {
    title: "Ask an AI for more",
    how: "Read it out loud. Then copy it and ask Claude, with your grown-up.",
    words: "The coloured words are the ones you learned. An AI needs every one!",
    copy: "Copy it",
    copied: "Copied! Now paste it to the AI.",
    noCopy: "Copying does not work here. Read it out loud!",
    read: "Read it to me",
    locked: "Finish unit 8, Ask the AI, to open this.",
  },
} as const;

/** One bit of the request; `slot` marks a word he learned in "Ask the AI". */
export interface AskBit {
  text: string;
  slot?: AskSlot;
}

const GAPPY: StudioHead[] = ["castle", "roof", "turret"];

/** His design as a clear request, line by line. */
export function askLines(design: StudioDesign, ownWidths: number[] | null): AskBit[][] {
  const { piece, tall, foot, base, neck, rings, head, notches } = design;
  const lines: AskBit[][] = [
    [{ text: "Please make a 3D model of a chess " }, { text: piece, slot: "piece" }, { text: "." }],
    [{ text: "It is " }, { text: `${tall} mm tall`, slot: "tall" }, { text: " and " }, { text: `${ownWidths ? Math.max(...ownWidths) : foot} mm wide`, slot: "wide" }, { text: "." }],
  ];
  if (ownWidths) {
    lines.push([{ text: "It is round. From the " }, { text: "flat bottom", slot: "base" }, { text: ` to the top it is this wide, in mm: ${ownWidths.join(", ")}. Join them with a smooth line.` }]);
  } else {
    lines.push(
      [{ text: "The foot is " }, { text: FOOT_ASK[base], slot: "base" }, { text: "." }],
      [{ text: "The neck is " }, { text: `${neck} mm thick`, slot: "neck" }, { text: ringWords(rings) }],
      [{ text: `On top is ${HEAD_ASK[head]}` }, ...(GAPPY.includes(head) ? [{ text: " with " }, { text: `${notches} gaps`, slot: "notches" as const }, { text: "." }] : [{ text: "." }])],
    );
  }
  lines.push(
    [{ text: base === "bowl" && !ownWidths ? "Make it one solid piece." : "Make it one solid piece with a flat bottom." }],
    [{ text: "It must print standing up without supports: nothing leans out by more than 45 degrees." }],
    [{ text: "Write it as OpenSCAD code, with the sizes at the top so I can change them." }],
  );
  return lines;
}

function ringWords(rings: number): string {
  if (rings === 0) return ", with no rings.";
  return rings === 1 ? ", with 1 ring round it." : `, with ${rings} rings round it.`;
}

/** Parent Section. */
export const STUDIO_PARENT = {
  heading: "Print Lab: My Chess Set",
  about: `In the studio he designs his own chess pieces and saves STL files (mm, ready to slice) for a real printer. The pawn is open from the start; units 1–5 of Print Lab each open one more piece. ${guide}'s “We printed it!” pays Star Dust once per piece. The Magic Piece (one body, push-on tops) and the Toy Box work the same way; units 1–6 open the rocket, snowman, pot, robot, dinosaur and castle; everything else in the Toy Box is open from the start.`,
  none: "not designed yet",
  open: "open",
  closed: "still locked",
  size: (design: StudioDesign) => [`${design.tall} mm tall`, `foot ${design.foot} mm`, ...(design.name ? [`“${design.name}”`] : [])].join(", "),
  amber: (count: number) => (count === 1 ? "1 amber lamp" : `${count} amber lamps`),
  download: "STL",
  printed: "Printed",
  notPrinted: "Not printed",
  unlock: "All pieces, toys and tools open",
  unlockOn: "On — everything in the studio is open",
  unlockOff: "Off — lessons open them one by one",
  reset: "Reset the studio…",
  resetYes: "Yes, delete all his designs",
  cancel: "Cancel",
  toys: "Magic Piece and Toy Box",
  resetNote: "Resetting deletes every design (toys too), name and printed tick (and the once-only rewards can be earned again). Lessons and Star Dust are kept.",
} as const;
