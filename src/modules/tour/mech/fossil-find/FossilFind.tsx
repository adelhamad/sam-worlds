// fossil-find — PLACEHOLDER widget. Exercise (the puzzle), Teach (the solved view on the
// "Almost" sheet) and Demo (the lesson's opening: plays by itself, then lets the child try).
import type { FossilFindPayload } from "../../../../engine/mech/fossil-find";
import { FOSSILFIND } from "../../../../strings/mech/fossil-find";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "../contract";

const SELF: boolean = false;

export function FossilFindExercise({ payload, disabled, onDraft, onSubmit }: MechExerciseProps<FossilFindPayload>) {
  const go = (value: string) => { onDraft(value); if (SELF) onSubmit(value); };
  return <button type="button" className="ttile" data-testid="fossil-find-tap" disabled={disabled} onClick={() => go(String(payload.target))}>{FOSSILFIND.tap}</button>;
}

export function FossilFindTeach({ payload }: MechTeachProps<FossilFindPayload>) {
  return <strong>{payload.target}</strong>;
}

export function FossilFindDemo({ onPlay }: MechDemoProps) {
  return <button type="button" className="ttile" onClick={onPlay}>{FOSSILFIND.tap}</button>;
}
