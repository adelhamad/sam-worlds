// spy-suspect — PLACEHOLDER widget. Exercise (the puzzle), Teach (the solved view on the
// "Almost" sheet) and Demo (the lesson's opening: plays by itself, then lets the child try).
import type { SpySuspectPayload } from "../../../../engine/mech/spy-suspect";
import { SPYSUSPECT } from "../../../../strings/mech/spy-suspect";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "../contract";

const SELF: boolean = false;

export function SpySuspectExercise({ payload, disabled, onDraft, onSubmit }: MechExerciseProps<SpySuspectPayload>) {
  const go = (value: string) => { onDraft(value); if (SELF) onSubmit(value); };
  return <button type="button" className="ttile" data-testid="spy-suspect-tap" disabled={disabled} onClick={() => go(String(payload.target))}>{SPYSUSPECT.tap}</button>;
}

export function SpySuspectTeach({ payload }: MechTeachProps<SpySuspectPayload>) {
  return <strong>{payload.target}</strong>;
}

export function SpySuspectDemo({ onPlay }: MechDemoProps) {
  return <button type="button" className="ttile" onClick={onPlay}>{SPYSUSPECT.tap}</button>;
}
