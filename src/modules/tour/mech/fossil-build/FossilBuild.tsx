// fossil-build — PLACEHOLDER widget. Exercise (the puzzle), Teach (the solved view on the
// "Almost" sheet) and Demo (the lesson's opening: plays by itself, then lets the child try).
import type { FossilBuildPayload } from "../../../../engine/mech/fossil-build";
import { FOSSILBUILD } from "../../../../strings/mech/fossil-build";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "../contract";

const SELF: boolean = true;

export function FossilBuildExercise({ payload, disabled, onDraft, onSubmit }: MechExerciseProps<FossilBuildPayload>) {
  const go = (value: string) => { onDraft(value); if (SELF) onSubmit(value); };
  return <button type="button" className="ttile" data-testid="fossil-build-tap" disabled={disabled} onClick={() => go(String(payload.target))}>{FOSSILBUILD.tap}</button>;
}

export function FossilBuildTeach({ payload }: MechTeachProps<FossilBuildPayload>) {
  return <strong>{payload.target}</strong>;
}

export function FossilBuildDemo({ onPlay }: MechDemoProps) {
  return <button type="button" className="ttile" onClick={onPlay}>{FOSSILBUILD.tap}</button>;
}
