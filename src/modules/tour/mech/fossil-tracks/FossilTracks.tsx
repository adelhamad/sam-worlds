// fossil-tracks — PLACEHOLDER widget. Exercise (the puzzle), Teach (the solved view on the
// "Almost" sheet) and Demo (the lesson's opening: plays by itself, then lets the child try).
import type { FossilTracksPayload } from "../../../../engine/mech/fossil-tracks";
import { FOSSILTRACKS } from "../../../../strings/mech/fossil-tracks";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "../contract";

const SELF: boolean = false;

export function FossilTracksExercise({ payload, disabled, onDraft, onSubmit }: MechExerciseProps<FossilTracksPayload>) {
  const go = (value: string) => { onDraft(value); if (SELF) onSubmit(value); };
  return <button type="button" className="ttile" data-testid="fossil-tracks-tap" disabled={disabled} onClick={() => go(String(payload.target))}>{FOSSILTRACKS.tap}</button>;
}

export function FossilTracksTeach({ payload }: MechTeachProps<FossilTracksPayload>) {
  return <strong>{payload.target}</strong>;
}

export function FossilTracksDemo({ onPlay }: MechDemoProps) {
  return <button type="button" className="ttile" onClick={onPlay}>{FOSSILTRACKS.tap}</button>;
}
