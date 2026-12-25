import type { Scene } from "../types";
import { arabicScene } from "./arabic";
import { checkersScene } from "./checkers";
import { chessScene } from "./chess";
import { codeScene } from "./code";
import { fossilScene } from "./fossil";
import { frenchScene } from "./french";
import { spyScene } from "./spy";
import { tickScene } from "./tick";
import { tourScene } from "./tour";

/** Keyed by course id (src/content/courses.ts). */
const SCENES: Record<string, Scene> = {
  tour: tourScene,
  chess: chessScene,
  checkers: checkersScene,
  code: codeScene,
  tick: tickScene,
  fossil: fossilScene,
  spy: spyScene,
  arabic: arabicScene,
  french: frenchScene,
};

/** The place of a course; one without its own scene gets the open sky of World Tour. */
export function sceneOf(courseId: string): Scene {
  return SCENES[courseId] ?? tourScene;
}
