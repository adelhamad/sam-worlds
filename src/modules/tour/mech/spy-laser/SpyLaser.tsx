// spy-laser — PLACEHOLDER widget. Exercise (the puzzle), Teach (the solved view on the
// "Almost" sheet) and Demo (the lesson's opening: plays by itself, then lets the child try).
import type { SpyLaserPayload } from "../../../../engine/mech/spy-laser";
import { SPYLASER } from "../../../../strings/mech/spy-laser";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "../contract";

const SELF: boolean = true;

export function SpyLaserExercise({ payload, disabled, onDraft, onSubmit }: MechExerciseProps<SpyLaserPayload>) {
  const go = (value: string) => { onDraft(value); if (SELF) onSubmit(value); };
  return <button type="button" className="ttile" data-testid="spy-laser-tap" disabled={disabled} onClick={() => go(String(payload.target))}>{SPYLASER.tap}</button>;
}

export function SpyLaserTeach({ payload }: MechTeachProps<SpyLaserPayload>) {
  return <strong>{payload.target}</strong>;
}

export function SpyLaserDemo({ onPlay }: MechDemoProps) {
  return <button type="button" className="ttile" onClick={onPlay}>{SPYLASER.tap}</button>;
}
