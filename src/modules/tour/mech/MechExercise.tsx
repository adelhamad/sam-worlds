// Dispatcher of the mechanic courses (Fossil Hunters, Spy School): widget and
// teach card by `payload.tour`, through the registry.
import "../../../ui/tour/tour-base.css";
import "./mech.css";
import { mechPayload } from "../../../engine/mech/types";
import type { ExerciseProps, TeachProps } from "../exercises/contract";
import { MECH_UI } from "./registry";

export function MechExercise(props: ExerciseProps) {
  const payload = mechPayload(props.question);
  if (!payload) return null;
  const { Exercise } = MECH_UI[payload.tour];
  return <Exercise key={props.question.id} {...props} payload={payload} />;
}

export function MechTeach(props: TeachProps) {
  const payload = mechPayload(props.question);
  if (!payload) return null;
  const { Teach } = MECH_UI[payload.tour];
  return (
    <div className="mech-teach" data-testid={`teach-${payload.tour}`}>
      <Teach {...props} payload={payload} />
      <p className="mech-teach-hint">{props.question.hint}</p>
    </div>
  );
}
