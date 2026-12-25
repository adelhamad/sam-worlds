// Print Lab — Course Kit templates mixed into its lessons (docs/COURSE_KIT.md
// §1.2–1.4). Words only, no pictures; no multiple choice — cards are matched,
// ordered, sorted, built or counted. Every line is true of a real FDM printer
// with PLA. Lessons pick templates by id in units.ts.
import type { KitItem, KitTemplate, PairsTemplate } from "../../engine/kit/types";

const card = (id: string, label: string): KitItem => ({ id, label });
/** Cards from labels: ids are `<prefix>-<n>`. */
const cards = (prefix: string, labels: string[]): KitItem[] => labels.map((label, i) => card(`${prefix}-${i + 1}`, label));
/** Pairs from [left, right] labels. */
const pairs = (prefix: string, rows: Array<[string, string]>): PairsTemplate["pairs"] =>
  rows.map(([left, right], i) => ({ left: card(`${prefix}-l${i + 1}`, left), right: card(`${prefix}-r${i + 1}`, right) }));
/** Two word cards above a number pad. */
const sums = (prefix: string, rows: Array<[string, string, number]>) =>
  rows.map(([rule, thing, answer], i) => ({ items: [card(`${prefix}-a${i + 1}`, rule), card(`${prefix}-b${i + 1}`, thing)], answer }));

const MACHINE: KitTemplate[] = [
  {
    id: "print-jobs", kind: "pairs",
    prompt: "Match each part to its job",
    explain: "The spool feeds the tube, the tube feeds the nozzle, and the nozzle draws.",
    pairs: pairs("job", [
      ["Nozzle", "Draws with hot plastic"], ["Bed", "The plate prints stand on"], ["Spool", "Holds the plastic string"],
      ["Tube", "Leads plastic to the nozzle"], ["Fan", "Cools the new plastic"], ["Screen", "Shows how it is going"],
      ["Tall screw", "Turns to go up and down"], ["Rail", "Lets parts slide sideways"],
    ]),
  },
  {
    id: "print-safe", kind: "sort",
    prompt: "Near a real printer: do it or never?",
    explain: "The nozzle and bed are hot and parts move. Look, and wait for cool.",
    buckets: [
      {
        bucket: card("do", "Do this"),
        items: cards("do", [
          "Wait until it cools down", "Ask a grown-up to start it", "Open a window for fresh air", "Watch from a step away",
          "Tell a grown-up if it smells", "Tie long hair back",
        ]),
      },
      {
        bucket: card("never", "Never do this"),
        items: cards("never", [
          "Touch the hot nozzle", "Reach in while it moves", "Touch the hot bed", "Sit beside it for hours",
          "Pull a hot print off", "Start it all by yourself",
        ]),
      },
    ],
  },
];

const LAYERS: KitTemplate[] = [
  {
    id: "print-layer-count", kind: "number",
    prompt: "How many layers does the printer draw?",
    explain: "Count the layers in one millimetre, once for every millimetre.",
    variants: sums("lc", [
      ["5 layers make 1 mm", "The print is 2 mm tall", 10], ["5 layers make 1 mm", "The print is 3 mm tall", 15],
      ["5 layers make 1 mm", "The print is 4 mm tall", 20], ["5 layers make 1 mm", "The print is 5 mm tall", 25],
      ["5 layers make 1 mm", "The print is 6 mm tall", 30], ["5 layers make 1 mm", "The print is 10 mm tall", 50],
      ["10 thin layers make 1 mm", "The print is 2 mm tall", 20], ["10 thin layers make 1 mm", "The print is 3 mm tall", 30],
      ["10 thin layers make 1 mm", "The print is 4 mm tall", 40], ["10 thin layers make 1 mm", "The print is 6 mm tall", 60],
    ]),
  },
  {
    id: "print-steps", kind: "order",
    prompt: "How does a print happen? First to last.",
    explain: "First a model, then slices, then hot plastic from the bottom up.",
    sequences: [cards("st", [
      "Make the 3D model", "Slice it into layers", "Send it to the printer", "The nozzle heats up", "The first layer goes down",
      "The last layer goes on top", "Everything cools down", "Take the print off",
    ])],
  },
  {
    id: "print-stands", kind: "sort",
    prompt: "Which ones need helper posts?",
    explain: "Parts that stick straight out over air need posts under them.",
    buckets: [
      {
        bucket: card("alone", "Prints by itself"),
        items: cards("alone", ["A box", "A pyramid", "A straight wall", "A flat coin", "A cone, point up", "A round tower"]),
      },
      {
        bucket: card("posts", "Needs helper posts"),
        items: cards("posts", [
          "A letter T standing up", "A mushroom on its stem", "An arm held straight out", "A big table on its legs",
          "A shelf sticking out", "A crane with a long arm",
        ]),
      },
    ],
  },
];

const MAKING: KitTemplate[] = [
  {
    id: "print-why", kind: "pairs",
    prompt: "What made this happen? Match them.",
    explain: "A sick print gives clues. Each clue points at one cause.",
    pairs: pairs("why", [
      ["Thin hairs everywhere", "Nozzle too hot"], ["Layers come apart", "Nozzle too cold"], ["Corners curl up", "Bed too cold"],
      ["First layer is scraped", "Nozzle too low"], ["Wavy walls", "Moving too fast"], ["An arm fell down", "No supports"],
      ["The top caved in", "Nothing inside"],
    ]),
  },
  {
    id: "print-mm", kind: "number",
    prompt: "How many millimetres is that?",
    explain: "One centimetre is ten millimetres. Count in tens.",
    variants: sums("mm", [
      ["1 cm is 10 mm", "A coin: 2 cm wide", 20], ["1 cm is 10 mm", "A toy brick: 3 cm long", 30], ["1 cm is 10 mm", "A rook: 4 cm tall", 40],
      ["1 cm is 10 mm", "A chess square: 5 cm wide", 50], ["1 cm is 10 mm", "A bishop: 6 cm tall", 60], ["1 cm is 10 mm", "A queen: 8 cm tall", 80],
      ["1 cm is 10 mm", "A king: 9 cm tall", 90], ["1 cm is 10 mm", "A box: 10 cm long", 100],
    ]),
  },
  {
    id: "print-mm-order", kind: "order",
    prompt: "Order them from smallest to biggest",
    explain: "One layer is thinner than a fingernail. Layers add up to big things.",
    sequences: [cards("size", ["One print layer", "A grain of rice", "A coin", "A chess pawn", "A pencil", "A door", "A bus"])],
  },
  {
    id: "print-strong", kind: "sort",
    prompt: "Strong, or does it snap?",
    explain: "Thick and short is strong. Long and thin snaps between the layers.",
    buckets: [
      {
        bucket: card("strong", "Strong"),
        items: cards("strong", ["A thick neck", "A short, fat post", "Thick walls", "A wide, solid foot", "A chunky handle"]),
      },
      {
        bucket: card("snaps", "Snaps easily"),
        items: cards("snaps", ["A neck like a hair", "A long, skinny arm", "A tiny thin hook", "A sword like a needle", "A thin tail sticking out"]),
      },
    ],
  },
  {
    id: "print-code-words", kind: "pairs",
    prompt: "What does each code word do?",
    explain: "Shape words make things. Other words move, turn or size them.",
    pairs: pairs("cw", [
      ["cylinder", "Makes a round tin"], ["cube", "Makes a box"], ["sphere", "Makes a ball"], ["translate", "Moves the shape"],
      ["rotate", "Turns the shape"], ["difference", "Cuts a piece away"], ["h", "How tall"], ["r", "From the middle to the edge"],
    ]),
  },
];

const AI: KitTemplate[] = [
  {
    id: "print-ai-facts", kind: "sort",
    prompt: "Is it true about AI helpers?",
    explain: "An AI can be clever and still be mistaken. You are the checker.",
    buckets: [
      {
        bucket: card("true", "True"),
        items: cards("true", [
          "AI can make mistakes", "You must check its work", "Clear words help it", "Use it with a grown-up", "You can ask it again",
          "It needs all the details",
        ]),
      },
      {
        bucket: card("not", "Not true"),
        items: cards("not", [
          "AI is always right", "AI knows what you think", "It is fine to tell secrets", "You never need to check it", "AI is a real person",
          "One try is always enough",
        ]),
      },
    ],
  },
  {
    id: "print-ask-build", kind: "build",
    prompt: "Build a clear message for the AI",
    explain: "Say what, how big and which part. Then the AI can do it.",
    sentences: [
      { words: ["Make", "a pawn", "that is", "45 mm", "tall"], decoys: ["were", "of"] },
      { words: ["Give", "the rook", "four", "notches"], decoys: ["eats", "under"] },
      { words: ["The base", "must be", "completely", "flat"], decoys: ["him", "ran"] },
      { words: ["Make", "the neck", "a bit", "thicker"], decoys: ["because", "is"] },
      { words: ["The head", "must not", "float", "in the air"], decoys: ["were", "of"] },
      { words: ["I need", "a bishop", "that is", "60 mm", "tall"], decoys: ["under", "ran"] },
      { words: ["All sizes", "are", "in", "millimetres"], decoys: ["eats", "him"] },
      { words: ["Make", "the base", "5 mm", "wider"], decoys: ["is", "because"] },
      { words: ["The king", "needs", "a small", "cross"], decoys: ["of", "were"] },
    ],
  },
];

const REAL: KitTemplate[] = [
  {
    id: "print-trip", kind: "order",
    prompt: "From idea to chess board: what comes first?",
    explain: "Idea, model, check, slice, print. Checking early saves plastic.",
    sequences: [cards("trip", [
      "Have an idea", "Ask the AI for a model", "Check the model", "Slice it into layers", "Print it", "Let it cool", "Take it off the bed",
      "Put it on the chess board",
    ])],
  },
  {
    id: "print-fit", kind: "sort",
    prompt: "The hole is 10 mm wide. What happens?",
    explain: "A peg needs a tiny gap. The very same size gets stuck.",
    buckets: [
      { bucket: card("slides", "Slides in"), items: cards("slides", ["A 5 mm peg", "A 6 mm peg", "A 7 mm peg", "An 8 mm peg", "A 9 mm peg"]) },
      { bucket: card("stuck", "Gets stuck"), items: cards("stuck", ["A 10 mm peg", "An 11 mm peg", "A 12 mm peg", "A 15 mm peg", "A 20 mm peg"]) },
    ],
  },
  {
    id: "print-day", kind: "sort",
    prompt: "Before, during or after the print?",
    explain: "Get ready first, watch while it prints, and let it cool after.",
    buckets: [
      {
        bucket: card("before", "Before"),
        items: cards("before", ["Clean the empty bed", "Put in a new spool", "Slice the model", "Pick a plastic colour", "Let the nozzle heat up"]),
      },
      {
        bucket: card("during", "While it prints"),
        items: cards("during", ["Watch the first layer", "The nozzle draws lines", "The spool slowly turns", "The model grows taller", "The fan cools new lines"]),
      },
      {
        bucket: card("after", "After"),
        items: cards("after", ["Let the bed cool down", "Lift the print off", "Snap off the supports", "Show the finished piece", "Play with your print"]),
      },
    ],
  },
];

export const PRINT_BANK: KitTemplate[] = [...MACHINE, ...LAYERS, ...MAKING, ...AI, ...REAL];

/** Templates by id. */
export function printKit(...ids: string[]): KitTemplate[] {
  return ids.flatMap((id) => PRINT_BANK.filter((template) => template.id === id));
}
