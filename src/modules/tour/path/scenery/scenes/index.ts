import type { Scene } from "../types";
import { fossilScene } from "./fossil";
import { tourScene } from "./tour";

/** Keyed by course id (src/content/courses.ts). */
const SCENES: Record<string, Scene> = { tour: tourScene, fossil: fossilScene };

/** The place of a course; one without its own scene gets the open sky of World Tour. */
export function sceneOf(courseId: string): Scene {
  return SCENES[courseId] ?? tourScene;
}
