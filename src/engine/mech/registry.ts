// Every mechanic's engine half, by id. One line per mechanic.
import { fossilMap } from "./fossil-map";
import { fossilFind } from "./fossil-find";
import { fossilBuild } from "./fossil-build";
import { fossilMeasure } from "./fossil-measure";
import { fossilTracks } from "./fossil-tracks";
import { fossilBrush } from "./fossil-brush";
import { spyCipher } from "./spy-cipher";
import { spyRecall } from "./spy-recall";
import { spyLaser } from "./spy-laser";
import { spySuspect } from "./spy-suspect";
import { spySafe } from "./spy-safe";
import { spySneak } from "./spy-sneak";
import type { MechId, Mechanic } from "./types";

// Each entry is typed by its own payload; callers only see the shared shape.
const MECHANICS = {
  "fossil-map": fossilMap,
  "fossil-find": fossilFind,
  "fossil-build": fossilBuild,
  "fossil-measure": fossilMeasure,
  "fossil-tracks": fossilTracks,
  "fossil-brush": fossilBrush,
  "spy-cipher": spyCipher,
  "spy-recall": spyRecall,
  "spy-laser": spyLaser,
  "spy-suspect": spySuspect,
  "spy-safe": spySafe,
  "spy-sneak": spySneak,
} as unknown as Record<MechId, Mechanic>;

export function mechanicOf(id: MechId): Mechanic {
  return MECHANICS[id];
}

/** Puzzles that submit themselves (no CHECK button). */
export function mechSelfSubmits(kind: string): boolean {
  return (MECHANICS as Record<string, Mechanic | undefined>)[kind]?.selfSubmit === true;
}
