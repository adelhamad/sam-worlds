// Spy School's Course Kit templates (docs/COURSE_KIT.md §1.2–1.3): codes, clues,
// noticing and staying safe, mixed into the spy puzzles. Every fact is true and
// checkable. Template ids may change freely; units.ts picks them by key. No emoji.
import type { IconName } from "../iconNames";
import type { KitItem, KitTemplate } from "../../engine/kit/types";

const card = (id: string, label: string, icon?: IconName): KitItem => (icon ? { id, label, art: { kind: "icon", name: icon } } : { id, label });
/** Cards from labels: ids are `<prefix><n>`. */
const cards = (prefix: string, labels: string[]): KitItem[] => labels.map((label, i) => card(`${prefix}${i + 1}`, label));
/** Partners from [left, right] rows. */
const pairs = (prefix: string, rows: Array<[string, string]>) =>
  rows.map(([left, right], i) => ({ left: card(`${prefix}-l${i + 1}`, left), right: card(`${prefix}-r${i + 1}`, right) }));

/** Jumping number rows: up or down by 1, 2, 3, 4, 5 or 10. Enough that a long miss run stays fresh. */
const PATTERNS = [1, 2, 3, 4, 5, 10].flatMap((jump) =>
  [1, 2, 3, 4, 5, 6, 7].flatMap((first) =>
    [jump, -jump].map((step) => {
      const start = step > 0 ? first : first + 4 * jump;
      const id = `p${jump}-${first}-${step > 0 ? "up" : "down"}`;
      return { items: [0, 1, 2, 3].map((n) => card(`${id}-${n}`, String(start + n * step))), answer: start + 4 * step };
    }),
  ),
);

const BANK = {
  morse: {
    kind: "pairs", id: "spy-morse", prompt: "Match the letter to its Morse code",
    explain: "Morse code spells letters with dots and dashes.",
    pairs: pairs("morse", [
      ["E", "dot"],
      ["T", "dash"],
      ["I", "dot dot"],
      ["M", "dash dash"],
      ["A", "dot dash"],
      ["N", "dash dot"],
      ["S", "dot dot dot"],
      ["O", "dash dash dash"],
    ]),
  },
  history: {
    kind: "build", id: "spy-history", prompt: "Build a true secret code fact",
    explain: "People have used codes for thousands of years.",
    sentences: [
      { words: ["Julius", "Caesar", "used", "a", "secret", "code"], decoys: ["banana", "swim"] },
      { words: ["Louis", "Braille", "was", "blind"], decoys: ["loud", "cheese"] },
      { words: ["Braille", "is", "read", "by", "touch"], decoys: ["soup", "sing"] },
      { words: ["SOS", "is", "a", "call", "for", "help"], decoys: ["sock", "jump"] },
      { words: ["Sailors", "can", "talk", "with", "flags"], decoys: ["spoons", "sleep"] },
      { words: ["Lemon", "juice", "makes", "secret", "ink"], decoys: ["shoe", "sing"] },
    ],
  },
  opposites: {
    kind: "pairs", id: "spy-opposites", prompt: "Code words: match the opposites",
    explain: "Opposites are as different as can be.",
    pairs: pairs("opposites", [
      ["Hot", "Cold"],
      ["Up", "Down"],
      ["Open", "Shut"],
      ["Day", "Night"],
      ["Fast", "Slow"],
      ["Loud", "Quiet"],
      ["Full", "Empty"],
      ["Wet", "Dry"],
      ["Early", "Late"],
      ["Push", "Pull"],
    ]),
  },
  compass: {
    kind: "pairs", id: "spy-compass", prompt: "Match the compass and time clues",
    explain: "Spies know their directions and their time.",
    pairs: pairs("compass", [
      ["Sun rises in the", "East"],
      ["Sun sets in the", "West"],
      ["Compass needle points", "North"],
      ["Opposite of north", "South"],
      ["12 in the daytime", "Noon"],
      ["12 at night", "Midnight"],
      ["60 seconds", "One minute"],
      ["60 minutes", "One hour"],
      ["24 hours", "One day"],
      ["7 days", "One week"],
    ]),
  },
  words: {
    kind: "pairs", id: "spy-words", prompt: "Match each detective word",
    explain: "Detectives use special words for their work.",
    pairs: pairs("words", [
      ["Fingerprint", "Mark from a finger"],
      ["Witness", "Someone who saw it"],
      ["Suspect", "Might have done it"],
      ["Clue", "Hint that helps solve it"],
      ["Disguise", "Clothes that hide you"],
      ["Cipher", "A way to write secretly"],
      ["Detective", "Solves mysteries"],
      ["Magnifying glass", "Makes things look bigger"],
    ]),
  },
  feelings: {
    kind: "pairs", id: "spy-feelings", prompt: "How might they be feeling?",
    explain: "Faces and bodies give clues about feelings.",
    pairs: pairs("feelings", [
      ["Big smile", "Happy"],
      ["Crying", "Sad"],
      ["Big yawn", "Sleepy"],
      ["Shivering in snow", "Cold"],
      ["Stamping feet", "Cross"],
      ["Hiding under a blanket", "Scared"],
      ["Scratching their head", "Puzzled"],
      ["Tummy is rumbling", "Hungry"],
    ]),
  },
  senses: {
    kind: "sort", id: "spy-senses", prompt: "See it, hear it, or touch it?",
    explain: "A good spy uses more than just eyes.",
    buckets: [
      {
        bucket: card("senses-b0", "See", "eye"),
        items: cards("senses0-", ["Colour of a hat", "Words in a note", "Shape of a shadow", "Stripes on a sock", "A rainbow"]),
      },
      {
        bucket: card("senses-b1", "Hear", "ear"),
        items: cards("senses1-", ["A dog's bark", "A whisper", "A door's squeak", "A bell's ring", "A loud sneeze"]),
      },
      {
        bucket: card("senses-b2", "Touch", "hand"),
        items: cards("senses2-", ["A warm seat", "A rough rope", "A sticky handle", "A soft glove", "A cold key"]),
      },
    ],
  },
  pattern: {
    kind: "number", id: "spy-pattern", prompt: "Crack the pattern: what comes next?",
    explain: "Find the jump between numbers, then jump again.",
    variants: PATTERNS,
  },
  evens: {
    kind: "sort", id: "spy-evens", prompt: "Even or odd? Sort the dial numbers",
    explain: "Even numbers split into two equal teams.",
    buckets: [
      {
        bucket: card("evens-b0", "Even"),
        items: cards("evens0-", ["2", "4", "6", "8", "10", "12"]),
      },
      {
        bucket: card("evens-b1", "Odd"),
        items: cards("evens1-", ["1", "3", "5", "7", "9", "11"]),
      },
    ],
  },
  quiet: {
    kind: "sort", id: "spy-quiet", prompt: "Quiet or loud?",
    explain: "Sneaky spies move without making much noise.",
    buckets: [
      {
        bucket: card("quiet-b0", "Quiet", "moon"),
        items: cards("quiet0-", ["Tiptoeing", "Whispering", "A falling feather", "Turning a page", "A snail sliding", "A cat walking"]),
      },
      {
        bucket: card("quiet-b1", "Loud", "bell"),
        items: cards("quiet1-", ["Banging a drum", "A fire alarm", "Thunder", "Shouting", "A siren", "Popping a balloon"]),
      },
    ],
  },
  case: {
    kind: "order", id: "spy-case", prompt: "Solve the cake case in order",
    explain: "Hear, look, note, think, then tell.",
    sequences: [
      cards("case0-", ["Hear the cake is gone", "Go to the kitchen", "Find some crumbs", "Follow the crumb trail", "Find who has the cake", "Tell what you found"]),
    ],
  },
  ink: {
    kind: "order", id: "spy-ink", prompt: "Make secret ink, step by step",
    explain: "Warm lemon juice turns brown and shows up.",
    sequences: [
      cards("ink0-", ["Squeeze a lemon", "Dip a brush in the juice", "Write on white paper", "Let the paper dry", "A grown-up warms it", "Read the brown words"]),
    ],
  },
  private: {
    kind: "sort", id: "spy-private", prompt: "Keep private, or fine to share?",
    explain: "Passwords and addresses stay private.",
    buckets: [
      {
        bucket: card("private-b0", "Keep private", "lock"),
        items: cards("private0-", ["Your password", "Your home address", "Your phone number", "Your school's name", "Your full name", "Your door code"]),
      },
      {
        bucket: card("private-b1", "Fine to share", "chat"),
        items: cards("private1-", ["Your favourite colour", "A funny joke", "A dinosaur you like", "Your favourite animal", "A riddle", "A story you made up"]),
      },
    ],
  },
  tell: {
    kind: "sort", id: "spy-tell", prompt: "Tell a grown-up, or carry on?",
    explain: "If something feels odd, tell a grown-up you trust.",
    buckets: [
      {
        bucket: card("tell-b0", "Tell a grown-up", "family"),
        items: cards("tell0-", ["A stranger messages you", "Someone asks where you live", "A scary picture pops up", "Someone is being mean", "A game asks you to pay", "A stranger wants to meet"]),
      },
      {
        bucket: card("tell-b1", "Carry on", "play"),
        items: cards("tell1-", ["You solve a maths puzzle", "You draw a picture", "You read a story", "You finish a level", "You listen to a song", "You build with blocks"]),
      },
    ],
  },
  rules: {
    kind: "build", id: "spy-rules", prompt: "Build a safe agent rule",
    explain: "Safe agents are careful, honest and kind.",
    sentences: [
      { words: ["Keep", "your", "password", "secret"], decoys: ["shout", "sock"] },
      { words: ["Ask", "before", "you", "click"], decoys: ["banana", "sing"] },
      { words: ["Be", "kind", "to", "people", "online"], decoys: ["mean", "soup"] },
      { words: ["Tell", "a", "grown-up", "if", "you", "worry"], decoys: ["hide", "sock"] },
      { words: ["Think", "before", "you", "send"], decoys: ["shout", "banana"] },
      { words: ["Always", "tell", "the", "truth"], decoys: ["never", "sock"] },
    ],
  },
} satisfies Record<string, KitTemplate>;

export function spyKit(...keys: Array<keyof typeof BANK>): KitTemplate[] {
  return keys.map((key) => BANK[key]);
}
