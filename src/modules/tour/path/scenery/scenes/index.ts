import type { Scene } from "../types";
import { arabicScene } from "./arabic";
import { checkersScene } from "./checkers";
import { chessScene } from "./chess";
import { codeScene } from "./code";
import { frenchScene } from "./french";
import { printScene } from "./print";
import { tickScene } from "./tick";
import { tourScene } from "./tour";

/** Keyed by course id (src/content/courses.ts). */
const SCENES: Record<string, Scene> = {
  tour: tourScene,
  chess: chessScene,
  checkers: checkersScene,
  code: codeScene,
  tick: tickScene,
  arabic: arabicScene,
  french: frenchScene,
  print: printScene,
};

/** The place of a course; one without its own scene gets the open sky of World Tour. */
export function sceneOf(courseId: string): Scene {
  return SCENES[courseId] ?? tourScene;
}
