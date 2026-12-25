// fossil-map — PLACEHOLDER widget. Exercise (the puzzle), Teach (the solved view on the
// "Almost" sheet) and Demo (the lesson's opening: plays by itself, then lets the child try).
import type { FossilMapPayload } from "../../../../engine/mech/fossil-map";
import { FOSSILMAP } from "../../../../strings/mech/fossil-map";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "../contract";

const SELF: boolean = false;

export function FossilMapExercise({ payload, disabled, onDraft, onSubmit }: MechExerciseProps<FossilMapPayload>) {
  const go = (value: string) => { onDraft(value); if (SELF) onSubmit(value); };
  return <button type="button" className="ttile" data-testid="fossil-map-tap" disabled={disabled} onClick={() => go(String(payload.target))}>{FOSSILMAP.tap}</button>;
}

export function FossilMapTeach({ payload }: MechTeachProps<FossilMapPayload>) {
  return <strong>{payload.target}</strong>;
}

export function FossilMapDemo({ onPlay }: MechDemoProps) {
  return <button type="button" className="ttile" onClick={onPlay}>{FOSSILMAP.tap}</button>;
}
