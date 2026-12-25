// spy-sneak — PLACEHOLDER widget. Exercise (the puzzle), Teach (the solved view on the
// "Almost" sheet) and Demo (the lesson's opening: plays by itself, then lets the child try).
import type { SpySneakPayload } from "../../../../engine/mech/spy-sneak";
import { SPYSNEAK } from "../../../../strings/mech/spy-sneak";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "../contract";

const SELF: boolean = true;

export function SpySneakExercise({ payload, disabled, onDraft, onSubmit }: MechExerciseProps<SpySneakPayload>) {
  const go = (value: string) => { onDraft(value); if (SELF) onSubmit(value); };
  return <button type="button" className="ttile" data-testid="spy-sneak-tap" disabled={disabled} onClick={() => go(String(payload.target))}>{SPYSNEAK.tap}</button>;
}

export function SpySneakTeach({ payload }: MechTeachProps<SpySneakPayload>) {
  return <strong>{payload.target}</strong>;
}

export function SpySneakDemo({ onPlay }: MechDemoProps) {
  return <button type="button" className="ttile" onClick={onPlay}>{SPYSNEAK.tap}</button>;
}
