// Every word of the spy-recall puzzle (Kim's game).
import type { RecallThing } from "../../engine/mech/spy-recall/things";

export const SPYRECALL = {
  look: "Look as long as you like.",
  ready: "I remember!",
  again: "Look again",
  /** What to do on the changed desk, by level. */
  task: ["What is gone?", "Which two are gone?", "Tap the two that moved.", "Tap the new one. Put one back."],
  before: "Before",
  after: "After",
  desk: "The desk",
  tray: "Things to put back",
  place: (n: number, what: string) => `Place ${n}: ${what}`,
  empty: "empty",
  taken: (thing: string) => `Take back the ${thing}`,
  names: {
    key: "key", umbrella: "umbrella", apple: "apple", clock: "clock", book: "book", bell: "bell", shoe: "shoe", cup: "cup",
    teddy: "teddy", ball: "ball", hourglass: "hourglass", magnet: "magnet", trophy: "trophy", spyhat: "spy hat", mask: "mask",
    banana: "banana", dice: "dice", crown: "crown", drum: "drum", flask: "flask", pencil: "pencil", robot: "robot", fish: "fish",
    car: "car", telescope: "telescope", lens: "magnifying glass", gem: "gem", shell: "shell", cactus: "cactus", cake: "cake",
    backpack: "backpack", flower: "flower",
  } satisfies Record<RecallThing, string>,
};
