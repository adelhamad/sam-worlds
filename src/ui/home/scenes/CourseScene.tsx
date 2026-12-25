// The living picture at the top of a course card. Decorative only. A course
// without a scene of its own shows its emblem on a small starry stage.
import type { ComponentType } from "react";
import type { Course } from "../../../content/courseTypes";
import { CourseEmblem } from "../../tour/CourseEmblem";
import { ArabicScene, FrenchScene, TourScene } from "./adventureScenes";
import { PrintScene } from "./printScene";
import { CheckersScene, ChessScene, CodeScene, TickScene } from "./puzzleScenes";
import "./scenes.css";

const SCENES: Partial<Record<string, ComponentType>> = {
  tour: TourScene,
  chess: ChessScene,
  checkers: CheckersScene,
  code: CodeScene,
  tick: TickScene,
  arabic: ArabicScene,
  french: FrenchScene,
  print: PrintScene,
};

export function CourseScene({ course }: { course: Course }) {
  const Scene = SCENES[course.id];
  return (
    <span className={`hs hs-is-${Scene ? course.id : "plain"}`} aria-hidden="true">
      <span className="hs-stage">
        {Scene ? <Scene /> : <span className="hs-plain hs-sway"><CourseEmblem course={course} size={88} /></span>}
      </span>
    </span>
  );
}
