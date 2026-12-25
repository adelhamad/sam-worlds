// spy-cipher — PLACEHOLDER widget. Exercise (the puzzle), Teach (the solved view on the
// "Almost" sheet) and Demo (the lesson's opening: plays by itself, then lets the child try).
import type { SpyCipherPayload } from "../../../../engine/mech/spy-cipher";
import { SPYCIPHER } from "../../../../strings/mech/spy-cipher";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "../contract";

const SELF: boolean = false;

export function SpyCipherExercise({ payload, disabled, onDraft, onSubmit }: MechExerciseProps<SpyCipherPayload>) {
  const go = (value: string) => { onDraft(value); if (SELF) onSubmit(value); };
  return <button type="button" className="ttile" data-testid="spy-cipher-tap" disabled={disabled} onClick={() => go(String(payload.target))}>{SPYCIPHER.tap}</button>;
}

export function SpyCipherTeach({ payload }: MechTeachProps<SpyCipherPayload>) {
  return <strong>{payload.target}</strong>;
}

export function SpyCipherDemo({ onPlay }: MechDemoProps) {
  return <button type="button" className="ttile" onClick={onPlay}>{SPYCIPHER.tap}</button>;
}
