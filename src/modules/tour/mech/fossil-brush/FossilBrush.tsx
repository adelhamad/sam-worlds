// fossil-brush — PLACEHOLDER widget. Exercise (the puzzle), Teach (the solved view on the
// "Almost" sheet) and Demo (the lesson's opening: plays by itself, then lets the child try).
import type { FossilBrushPayload } from "../../../../engine/mech/fossil-brush";
import { FOSSILBRUSH } from "../../../../strings/mech/fossil-brush";
import type { MechDemoProps, MechExerciseProps, MechTeachProps } from "../contract";

const SELF: boolean = true;

export function FossilBrushExercise({ payload, disabled, onDraft, onSubmit }: MechExerciseProps<FossilBrushPayload>) {
  const go = (value: string) => { onDraft(value); if (SELF) onSubmit(value); };
  return <button type="button" className="ttile" data-testid="fossil-brush-tap" disabled={disabled} onClick={() => go(String(payload.target))}>{FOSSILBRUSH.tap}</button>;
}

export function FossilBrushTeach({ payload }: MechTeachProps<FossilBrushPayload>) {
  return <strong>{payload.target}</strong>;
}

export function FossilBrushDemo({ onPlay }: MechDemoProps) {
  return <button type="button" className="ttile" onClick={onPlay}>{FOSSILBRUSH.tap}</button>;
}
