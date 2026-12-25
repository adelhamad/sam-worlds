// spy-laser — PLACEHOLDER slice (contract: ../types.ts). To be replaced by the real puzzle.
import { randInt } from "../../rng";
import type { MechBase, Mechanic } from "../types";

export interface SpyLaserPayload extends MechBase {
  tour: "spy-laser";
  target: number;
}

export const spyLaser: Mechanic<SpyLaserPayload> = {
  id: "spy-laser",
  selfSubmit: true,
  build: ({ level, rng }) => {
    const target = randInt(rng, 1, 400);
    return {
      prompt: "Tap the button!", payload: { tour: "spy-laser", level, target },
      answer: String(target), key: String(target), hint: "Tap it.",
    };
  },
  check: (puzzle) => (puzzle.answer === String(puzzle.payload.target) ? [] : ["answer drifted"]),
};
