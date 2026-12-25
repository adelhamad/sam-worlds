// fossil-measure — PLACEHOLDER widget. Exercise (the puzzle), Teach (the solved view on the
// "Almost" sheet) and Demo (the lesson's opening: plays by itself, then lets the child try).
import type { FossilMeasurePayload } from "../../../../engine/mech/fossil-measure";
import { FOSSILMEASURE } from "../../../../strings/mech/fossil-measure";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "../contract";

const SELF: boolean = false;

export function FossilMeasureExercise({ payload, disabled, onDraft, onSubmit }: MechExerciseProps<FossilMeasurePayload>) {
  const go = (value: string) => { onDraft(value); if (SELF) onSubmit(value); };
  return <button type="button" className="ttile" data-testid="fossil-measure-tap" disabled={disabled} onClick={() => go(String(payload.target))}>{FOSSILMEASURE.tap}</button>;
}

export function FossilMeasureTeach({ payload }: MechTeachProps<FossilMeasurePayload>) {
  return <strong>{payload.target}</strong>;
}

export function FossilMeasureDemo({ onPlay }: MechDemoProps) {
  return <button type="button" className="ttile" onClick={onPlay}>{FOSSILMEASURE.tap}</button>;
}
