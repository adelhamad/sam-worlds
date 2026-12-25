// The friends on the board: how they look, and which looks a clue can talk about.
// Clues only ever speak about clothes and hair colour, never about skin or being an alien.
import { pick, randInt, type RNG } from "../../rng";

export const HATS = ["top", "cap", "beanie", "party"] as const;
export const HAIRS = ["black", "orange", "yellow", "white"] as const;
export const COATS = ["red", "blue", "green", "yellow"] as const;
export const EXTRAS = ["glasses", "moustache", "scarf", "bag"] as const;

export type Hat = (typeof HATS)[number];
export type Hair = (typeof HAIRS)[number];
export type Coat = (typeof COATS)[number];
export type Extra = (typeof EXTRAS)[number];

export interface Suspect {
  alien: boolean;
  /** Drawing variants a clue never mentions. */
  skin: number;
  style: number;
  hair: Hair;
  coat: Coat;
  hat: Hat | null;
  extras: Extra[];
}

/** Something a clue can name: any hat, one kind of hat, an extra, a hair or coat colour. */
export type Trait = "hat" | `hat:${Hat}` | Extra | `hair:${Hair}` | `coat:${Coat}`;

export const SKINS = 6;
export const ALIEN_SKINS = 3;
export const STYLES = 4;

export function hasTrait(who: Suspect, trait: Trait): boolean {
  if (trait === "hat") return who.hat !== null;
  const [family, value] = trait.split(":");
  if (family === "hat") return who.hat === value;
  if (family === "hair") return who.hair === value;
  if (family === "coat") return who.coat === value;
  return who.extras.includes(trait as Extra);
}

export function traitsOf(who: Suspect): Trait[] {
  const hats: Trait[] = who.hat ? ["hat", `hat:${who.hat}`] : [];
  return [...hats, ...who.extras, `hair:${who.hair}`, `coat:${who.coat}`];
}

/** Everything a clue could say about this friend, as a short code: two friends never share one. */
export function lookCode(who: Suspect): string {
  return [who.hat ?? "-", EXTRAS.map((extra) => (who.extras.includes(extra) ? 1 : 0)).join(""), who.hair[0], who.coat[0]].join("");
}

function randomSuspect(rng: RNG): Suspect {
  const alien = rng() < 0.3;
  return {
    alien, skin: randInt(rng, 0, (alien ? ALIEN_SKINS : SKINS) - 1), style: randInt(rng, 0, STYLES - 1),
    hair: pick(rng, HAIRS), coat: pick(rng, COATS),
    hat: rng() < 0.55 ? pick(rng, HATS) : null,
    extras: EXTRAS.filter(() => rng() < 0.4),
  };
}

/** `count` friends who all look different, nobody overloaded with things. */
export function makeSuspects(rng: RNG, count: number): Suspect[] {
  const people: Suspect[] = [];
  const codes = new Set<string>();
  while (people.length < count) {
    const who = randomSuspect(rng);
    const code = lookCode(who);
    if (who.extras.length > 3 || codes.has(code)) continue;
    codes.add(code);
    people.push(who);
  }
  return people;
}
