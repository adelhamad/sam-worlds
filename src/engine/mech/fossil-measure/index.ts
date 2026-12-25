// fossil-measure — PLACEHOLDER slice (contract: ../types.ts). To be replaced by the real puzzle.
import { randInt } from "../../rng";
import type { MechBase, Mechanic } from "../types";

export interface FossilMeasurePayload extends MechBase {
  tour: "fossil-measure";
  target: number;
}

export const fossilMeasure: Mechanic<FossilMeasurePayload> = {
  id: "fossil-measure",
  selfSubmit: false,
  build: ({ level, rng }) => {
    const target = randInt(rng, 1, 400);
    return {
      prompt: "Tap the button!", payload: { tour: "fossil-measure", level, target },
      answer: String(target), key: String(target), hint: "Tap it.",
    };
  },
  check: (puzzle) => (puzzle.answer === String(puzzle.payload.target) ? [] : ["answer drifted"]),
};
