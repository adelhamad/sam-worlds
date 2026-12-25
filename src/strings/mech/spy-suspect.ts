// Every word of the spy-suspect puzzle. Clues: at most 7 words each.
import type { Clue } from "../../engine/mech/spy-suspect/clues";
import type { Suspect, Trait } from "../../engine/mech/spy-suspect/looks";

const TRAITS: Record<Trait, string> = {
  hat: "a hat", "hat:top": "a top hat", "hat:cap": "a cap", "hat:beanie": "a woolly hat", "hat:party": "a party hat",
  glasses: "glasses", moustache: "a moustache", scarf: "a scarf", bag: "a bag",
  "hair:black": "black hair", "hair:orange": "orange hair", "hair:yellow": "yellow hair", "hair:white": "white hair",
  "coat:red": "a red coat", "coat:blue": "a blue coat", "coat:green": "a green coat", "coat:yellow": "a yellow coat",
};

const bare = (trait: Trait) => TRAITS[trait].replace(/^a /, "");
const capital = (text: string) => text[0].toUpperCase() + text.slice(1);

function clue(c: Clue): string {
  switch (c.k) {
    case "has": return `Has ${TRAITS[c.a]}`;
    case "not": return `No ${bare(c.a)}`;
    case "or": return capital(`${TRAITS[c.a]} or ${TRAITS[c.b]}`);
    case "two": return "Has just two of these";
    case "same": return `Same ${c.f} colour as a neighbour`;
    case "next": return `Next to someone with ${TRAITS[c.a]}`;
    case "above": return `Just above someone with ${TRAITS[c.a]}`;
    case "below": return `Just below someone with ${TRAITS[c.a]}`;
    case "row": return `In the ${c.v} row`;
    case "corner": return c.yes ? "In a corner" : "Not in a corner";
  }
}

/** Read aloud: like the text, but names what the picture shows. */
function spoken(c: Clue): string {
  return c.k === "two" ? `${clue(c)}: ${c.of.map((trait) => TRAITS[trait]).join(", ")}.` : `${clue(c)}.`;
}

/** What a friend looks like, for screen readers. */
function describe(who: Suspect): string {
  const things = [who.hat ? TRAITS[`hat:${who.hat}`] : "", ...who.extras.map((extra) => TRAITS[extra])].filter(Boolean);
  return [TRAITS[`hair:${who.hair}`], TRAITS[`coat:${who.coat}`], ...things].join(", ");
}

export const SPYSUSPECT = {
  prompt: "Who is hiding? Flip those who do not fit.",
  hintFirst: "Take one clue at a time. Flip everyone who does not fit.",
  hintNot: "“No” means: flip everyone who has it.",
  hintOr: "“Or” means one of the two is enough.",
  hintTwo: "Count the things: exactly two, not one, not three.",
  hintNeighbours: "Flipped cards still count as neighbours.",
  clue,
  spoken,
  readClue: (text: string) => `Read the clue: ${text}`,
  clues: "Clues",
  board: "The friends",
  card: (nth: number, who: Suspect, down: boolean) => `Friend ${nth}: ${describe(who)}${down ? " (flipped down)" : ""}`,
  left: (n: number) => (n === 0 ? "Turn one back up" : `${n} left`),
  or: "or",
  twoOf: "2",
  found: "Here I am!",
};
