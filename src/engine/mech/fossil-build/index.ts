// fossil-build — PLACEHOLDER slice (contract: ../types.ts). To be replaced by the real puzzle.
import { randInt } from "../../rng";
import type { MechBase, Mechanic } from "../types";

export interface FossilBuildPayload extends MechBase {
  tour: "fossil-build";
  target: number;
}

export const fossilBuild: Mechanic<FossilBuildPayload> = {
  id: "fossil-build",
  selfSubmit: true,
  build: ({ level, rng }) => {
    const target = randInt(rng, 1, 400);
    return {
      prompt: "Tap the button!", payload: { tour: "fossil-build", level, target },
      answer: String(target), key: String(target), hint: "Tap it.",
    };
  },
  check: (puzzle) => (puzzle.answer === String(puzzle.payload.target) ? [] : ["answer drifted"]),
};
