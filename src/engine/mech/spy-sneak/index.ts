// spy-sneak — PLACEHOLDER slice (contract: ../types.ts). To be replaced by the real puzzle.
import { randInt } from "../../rng";
import type { MechBase, Mechanic } from "../types";

export interface SpySneakPayload extends MechBase {
  tour: "spy-sneak";
  target: number;
}

export const spySneak: Mechanic<SpySneakPayload> = {
  id: "spy-sneak",
  selfSubmit: true,
  build: ({ level, rng }) => {
    const target = randInt(rng, 1, 400);
    return {
      prompt: "Tap the button!", payload: { tour: "spy-sneak", level, target },
      answer: String(target), key: String(target), hint: "Tap it.",
    };
  },
  check: (puzzle) => (puzzle.answer === String(puzzle.payload.target) ? [] : ["answer drifted"]),
};
