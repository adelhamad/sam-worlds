// fossil-map — PLACEHOLDER slice (contract: ../types.ts). To be replaced by the real puzzle.
import { randInt } from "../../rng";
import type { MechBase, Mechanic } from "../types";

export interface FossilMapPayload extends MechBase {
  tour: "fossil-map";
  target: number;
}

export const fossilMap: Mechanic<FossilMapPayload> = {
  id: "fossil-map",
  selfSubmit: false,
  build: ({ level, rng }) => {
    const target = randInt(rng, 1, 400);
    return {
      prompt: "Tap the button!", payload: { tour: "fossil-map", level, target },
      answer: String(target), key: String(target), hint: "Tap it.",
    };
  },
  check: (puzzle) => (puzzle.answer === String(puzzle.payload.target) ? [] : ["answer drifted"]),
};
