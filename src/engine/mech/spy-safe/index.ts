// spy-safe — PLACEHOLDER slice (contract: ../types.ts). To be replaced by the real puzzle.
import { randInt } from "../../rng";
import type { MechBase, Mechanic } from "../types";

export interface SpySafePayload extends MechBase {
  tour: "spy-safe";
  target: number;
}

export const spySafe: Mechanic<SpySafePayload> = {
  id: "spy-safe",
  selfSubmit: false,
  build: ({ level, rng }) => {
    const target = randInt(rng, 1, 400);
    return {
      prompt: "Tap the button!", payload: { tour: "spy-safe", level, target },
      answer: String(target), key: String(target), hint: "Tap it.",
    };
  },
  check: (puzzle) => (puzzle.answer === String(puzzle.payload.target) ? [] : ["answer drifted"]),
};
