// spy-safe — PLACEHOLDER widget. Exercise (the puzzle), Teach (the solved view on the
// "Almost" sheet) and Demo (the lesson's opening: plays by itself, then lets the child try).
import type { SpySafePayload } from "../../../../engine/mech/spy-safe";
import { SPYSAFE } from "../../../../strings/mech/spy-safe";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "../contract";

const SELF: boolean = false;

export function SpySafeExercise({ payload, disabled, onDraft, onSubmit }: MechExerciseProps<SpySafePayload>) {
  const go = (value: string) => { onDraft(value); if (SELF) onSubmit(value); };
  return <button type="button" className="ttile" data-testid="spy-safe-tap" disabled={disabled} onClick={() => go(String(payload.target))}>{SPYSAFE.tap}</button>;
}

export function SpySafeTeach({ payload }: MechTeachProps<SpySafePayload>) {
  return <strong>{payload.target}</strong>;
}

export function SpySafeDemo({ onPlay }: MechDemoProps) {
  return <button type="button" className="ttile" onClick={onPlay}>{SPYSAFE.tap}</button>;
}
