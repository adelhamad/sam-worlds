// Solvers of the mechanic courses, by puzzle kind.
import { solve as fossilMap } from "./fossil-map.mjs";
import { solve as fossilFind } from "./fossil-find.mjs";
import { solve as fossilBuild } from "./fossil-build.mjs";
import { solve as fossilMeasure } from "./fossil-measure.mjs";
import { solve as fossilTracks } from "./fossil-tracks.mjs";
import { solve as fossilBrush } from "./fossil-brush.mjs";
import { solve as spyCipher } from "./spy-cipher.mjs";
import { solve as spyRecall } from "./spy-recall.mjs";
import { solve as spyLaser } from "./spy-laser.mjs";
import { solve as spySuspect } from "./spy-suspect.mjs";
import { solve as spySafe } from "./spy-safe.mjs";
import { solve as spySneak } from "./spy-sneak.mjs";

export const MECH_SOLVERS = {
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
};

/** Kinds without a CHECK button. */
export const MECH_SELF_SUBMITTING = ["fossil-brush", "fossil-build", "spy-laser", "spy-sneak"];
