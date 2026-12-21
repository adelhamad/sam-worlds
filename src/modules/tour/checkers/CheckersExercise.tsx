// Checkers Club widgets — the dispatcher. The course dispatcher
// (exercises/TourExercise.tsx) imports exactly `CheckersExercise` and
// `CheckersTeach` from this file.
import "../../../ui/tour/tour-base.css";
import "./checkers.css";
import { checkersPayload } from "../../../engine/checkers/types";
import type { ExerciseProps } from "../exercises/contract";
import { MissionExercise } from "./MissionExercise";
import { SpotExercise } from "./SpotExercise";

export { CheckersTeach } from "./CheckersTeach";

/**
 * Renders the right checkers widget for the question's `payload.tour` kind.
 * Each widget is keyed by the question id, so a fresh puzzle always starts clean.
 */
export function CheckersExercise(props: ExerciseProps) {
  const payload = checkersPayload(props.question);
  if (!payload) return null;
  const key = props.question.id;
  return payload.tour === "checkers-spot"
    ? <SpotExercise key={key} {...props} payload={payload} />
    : <MissionExercise key={key} {...props} payload={payload} />;
}
