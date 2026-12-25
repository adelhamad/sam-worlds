// fossil-brush — PLACEHOLDER slice (contract: ../types.ts). To be replaced by the real puzzle.
import { randInt } from "../../rng";
import type { MechBase, Mechanic } from "../types";

export interface FossilBrushPayload extends MechBase {
  tour: "fossil-brush";
  target: number;
}

export const fossilBrush: Mechanic<FossilBrushPayload> = {
  id: "fossil-brush",
  selfSubmit: true,
  build: ({ level, rng }) => {
    const target = randInt(rng, 1, 400);
    return {
      prompt: "Tap the button!", payload: { tour: "fossil-brush", level, target },
      answer: String(target), key: String(target), hint: "Tap it.",
    };
  },
  check: (puzzle) => (puzzle.answer === String(puzzle.payload.target) ? [] : ["answer drifted"]),
};
