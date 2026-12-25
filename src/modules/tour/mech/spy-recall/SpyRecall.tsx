// spy-recall — PLACEHOLDER widget. Exercise (the puzzle), Teach (the solved view on the
// "Almost" sheet) and Demo (the lesson's opening: plays by itself, then lets the child try).
import type { SpyRecallPayload } from "../../../../engine/mech/spy-recall";
import { SPYRECALL } from "../../../../strings/mech/spy-recall";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "../contract";

const SELF: boolean = false;

export function SpyRecallExercise({ payload, disabled, onDraft, onSubmit }: MechExerciseProps<SpyRecallPayload>) {
  const go = (value: string) => { onDraft(value); if (SELF) onSubmit(value); };
  return <button type="button" className="ttile" data-testid="spy-recall-tap" disabled={disabled} onClick={() => go(String(payload.target))}>{SPYRECALL.tap}</button>;
}

export function SpyRecallTeach({ payload }: MechTeachProps<SpyRecallPayload>) {
  return <strong>{payload.target}</strong>;
}

export function SpyRecallDemo({ onPlay }: MechDemoProps) {
  return <button type="button" className="ttile" onClick={onPlay}>{SPYRECALL.tap}</button>;
}
