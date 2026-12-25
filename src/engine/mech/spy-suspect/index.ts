// spy-suspect — PLACEHOLDER slice (contract: ../types.ts). To be replaced by the real puzzle.
import { randInt } from "../../rng";
import type { MechBase, Mechanic } from "../types";

export interface SpySuspectPayload extends MechBase {
  tour: "spy-suspect";
  target: number;
}

export const spySuspect: Mechanic<SpySuspectPayload> = {
  id: "spy-suspect",
  selfSubmit: false,
  build: ({ level, rng }) => {
    const target = randInt(rng, 1, 400);
    return {
      prompt: "Tap the button!", payload: { tour: "spy-suspect", level, target },
      answer: String(target), key: String(target), hint: "Tap it.",
    };
  },
  check: (puzzle) => (puzzle.answer === String(puzzle.payload.target) ? [] : ["answer drifted"]),
};
