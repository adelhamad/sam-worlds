// Every word of the spy-cipher puzzle.
import type { SignId } from "../../engine/mech/spy-cipher/code";

export const SPYCIPHER = {
  message: "Secret message",
  keyCard: "Key card",
  strip: "Number strip",
  pad: "Letters",
  wheel: "Code wheel",
  type: (letter: string) => `Letter ${letter}`,
  erase: "Take back the last letter",
  /** `code` is what stands over the slot (nothing when the message runs backwards). */
  emptySlot: (n: number, code: string) => [`Slot ${n}`, code, "empty"].filter(Boolean).join(", "),
  filledSlot: (n: number, code: string, letter: string) => [`Slot ${n}`, code, `letter ${letter}. Tap to clear.`].filter(Boolean).join(", "),
  keyEntry: (code: string, letter: string) => `${code} is ${letter}`,
  blank: (n: string) => `${n} is a mystery`,
  turnLeft: "Turn the wheel back",
  turnRight: "Turn the wheel on",
  turned: (clicks: number) => `Turned by ${clicks}`,
  orderTurn: (clicks: number) => `Turn by ${clicks}`,
  orderClue: (plain: string, code: string) => `${plain} is hiding as ${code}`,
  turnLabel: "Turn",
  start: "Start",
  signs: {
    eye: "eye", key: "key", hat: "hat", lens: "magnifying glass", moon: "moon", star: "star",
    bolt: "lightning", drop: "drop", gem: "gem", flag: "flag", wave: "wave", print: "paw print",
  } satisfies Record<SignId, string>,
};
